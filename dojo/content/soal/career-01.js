// Soal bab career-01. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.

export const DAG = `import pendulum
from airflow.providers.standard.operators.bash import BashOperator
from airflow.sdk import CronDataIntervalTimetable, dag, task

from tokokita import api, ingest, kualitas, monitor


def jam(t):
    return t.strftime("%Y-%m-%d %H:%M:%S")


@dag(
    dag_id="tokokita_harian",
    schedule=CronDataIntervalTimetable("0 0 * * *"),
    start_date=pendulum.datetime(2025, 10, 1, tz="UTC"),
    catchup=False,
    max_active_runs=1,
    default_args={"retries": 2},
    tags=["tokokita"],
)
def tokokita_harian():
    @task()
    def muat_master(ds=None):
        return monitor.jalankan("muat_master", ds, ingest.muat_master)

    @task()
    def muat_pesanan(data_interval_start=None, data_interval_end=None, ds=None):
        return monitor.jalankan("muat_pesanan", ds, ingest.muat_pesanan,
                                jam(data_interval_start), jam(data_interval_end), ds)

    @task()
    def muat_inbox(ds=None):
        return monitor.jalankan("muat_inbox", ds, ingest.muat_inbox)

    @task()
    def muat_ci_runs(ds=None):
        return monitor.jalankan("muat_ci_runs", ds, api.muat_ci_runs)

    @task()
    def uji_raw(ds=None):
        return monitor.jalankan("uji_raw", ds, kualitas.uji_raw)

    dbt_build = BashOperator(task_id="dbt_build", bash_command="cd /opt/airflow/dbt && dbt build --profiles-dir .")

    uji = uji_raw()
    [muat_master(), muat_pesanan(), muat_inbox(), muat_ci_runs()] >> uji
    uji >> dbt_build


tokokita_harian()`;

export const CI = `name: CI

on: [push, pull_request]

jobs:
  uji:
    runs-on: ubuntu-latest
    services:
      gudang:
        image: postgres:18
        env:
          POSTGRES_PASSWORD: \${{ secrets.GUDANG_PASSWORD }}
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5433:5432
    env:
      GUDANG_HOST: localhost
      GUDANG_PORT: "5433"
      GUDANG_PASSWORD: \${{ secrets.GUDANG_PASSWORD }}
      PYTHONPATH: dags
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-python@v5
        with:
          python-version: "3.13"
      - run: pip install -r requirements.txt
      - name: Unit test
        run: pytest -q
      - name: Siapkan sumber dan muat ke gudang
        run: |
          python scripts/siapkan_sumber.py
          python -m tokokita.muat_awal --sampai 2025-11-01
      - name: dbt build
        working-directory: dbt
        run: dbt build --profiles-dir .
      - uses: hashicorp/setup-terraform@v4
      - name: Periksa Terraform
        working-directory: infra
        run: |
          terraform fmt -check
          terraform init -backend=false
          terraform validate`;

/* ---------------------------------------------------------------- setup soal SQL */
const KOLOM_O = "order_id, customer_id, order_ts, channel, status, shipping_fee, voucher_code, updated_at";

const GRAW = `create schema gudang_raw;
create table gudang_raw.orders (
  order_id integer primary key,
  customer_id integer not null,
  order_ts timestamp not null,
  channel text not null,
  status text not null,
  shipping_fee numeric(12,2) not null,
  voucher_code text,
  updated_at timestamp not null
);
insert into gudang_raw.orders select ${KOLOM_O} from app.orders;
create table gudang_raw.masuk_berkas as select ${KOLOM_O} from raw.orders_batch2;
create table gudang_raw.masuk_ulang as
select ${KOLOM_O} from app.orders
where updated_at >= '2025-10-31' and updated_at < '2025-11-01';`;

// run 31 Oktober gagal: pesanan yang terakhir berubah hari itu belum ada di gudang
const GRAW_BOLONG = `${GRAW}
delete from gudang_raw.orders where updated_at >= '2025-10-31' and updated_at < '2025-11-01';`;

const upsertFrom = (src) => `insert into gudang_raw.orders (${KOLOM_O})
select ${KOLOM_O} from gudang_raw.${src}
on conflict (order_id) do update
set customer_id = excluded.customer_id,
    order_ts = excluded.order_ts,
    channel = excluded.channel,
    status = excluded.status,
    shipping_fee = excluded.shipping_fee,
    voucher_code = excluded.voucher_code,
    updated_at = excluded.updated_at
where gudang_raw.orders.updated_at < excluded.updated_at;`;

const UPSERT_SOLUTION = `${upsertFrom("masuk_berkas")}\n\n${upsertFrom("masuk_ulang")}`;

const UPSERT_START = UPSERT_SOLUTION.replace(/\nwhere gudang_raw\.orders\.updated_at < excluded\.updated_at;/g, ";");

const VERIFY_UPSERT = `select count(*) as pesanan,
       count(*) filter (where status = 'returned') as returned,
       count(*) filter (where exists (select 1 from raw.orders_batch2 as b
                                      where b.order_id = o.order_id and b.updated_at = o.updated_at
                                        and b.status = o.status)) as versi_berkas,
       max(updated_at) as updated_terakhir
from gudang_raw.orders as o;`;

const GRAW_FINAL = `${GRAW}\n\n${UPSERT_SOLUTION}\n\ncreate table gudang_raw.order_items as select * from app.order_items;`;

const OPS_SETUP = `create schema ops;
create table ops.pipeline_runs (
  run_id integer generated always as identity primary key,
  tugas text not null,
  tanggal_data date not null,
  started_at timestamp not null,
  finished_at timestamp,
  status text not null,
  rows_loaded integer
);
insert into ops.pipeline_runs (tugas, tanggal_data, started_at, finished_at, status, rows_loaded)
select 'muat_pesanan', d::date, d + interval '1 day 5 minutes', d + interval '1 day 7 minutes',
       case when d::date in (date '2025-10-12', date '2025-10-20') then 'failed' else 'success' end,
       case when d::date in (date '2025-10-12', date '2025-10-20') then null
            else (select count(*) from app.orders as o where o.updated_at >= d and o.updated_at < d + interval '1 day') end
from generate_series(timestamp '2025-10-01', timestamp '2025-10-31', interval '1 day') as d
where d::date <> date '2025-10-25';
insert into ops.pipeline_runs (tugas, tanggal_data, started_at, finished_at, status, rows_loaded)
select 'muat_pesanan', date '2025-10-20', timestamp '2025-10-21 00:15:00', timestamp '2025-10-21 00:17:00', 'success',
       (select count(*) from app.orders where updated_at >= '2025-10-20' and updated_at < '2025-10-21');`;

const GAP_SOLUTION = `select d::date as tanggal_data,
       case when exists (select 1 from ops.pipeline_runs as r
                         where r.tugas = 'muat_pesanan' and r.tanggal_data = d::date)
            then 'gagal' else 'tidak ada run' end as keterangan
from generate_series(date '2025-10-01', date '2025-10-31', interval '1 day') as d
where not exists (select 1 from ops.pipeline_runs as r
                  where r.tugas = 'muat_pesanan' and r.tanggal_data = d::date and r.status = 'success')
order by tanggal_data;`;

/* ---------------------------------------------------------------- setup soal Python */
const INBOX_SETUP = `from pathlib import Path
Path("/kerja/inbox").mkdir(parents=True, exist_ok=True)
Path("/kerja/inbox/orders_batch2.csv").write_bytes(Path("/data/raw/orders_batch2.csv").read_bytes())`;

const INBOX_START = `import json
from pathlib import Path

import pandas as pd

STATE = Path("/kerja/_state/inbox.json")


def proses_inbox(folder):
    hasil = []
    for path in sorted(Path(folder).glob("*.csv")):
        df = pd.read_csv(path)
        hasil.append(f"{path.name}: {len(df)} baris")
    return hasil`;

const INBOX_SOLUTION = `import hashlib
import json
from pathlib import Path

import pandas as pd

STATE = Path("/kerja/_state/inbox.json")


def sidik(path):
    with open(path, "rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def proses_inbox(folder):
    state = {"berkas_diproses": []}
    if STATE.exists():
        with open(STATE, encoding="utf-8") as f:
            state = json.load(f)
    hasil = []
    for path in sorted(Path(folder).glob("*.csv")):
        kode = sidik(path)
        if kode in state["berkas_diproses"]:
            hasil.append(f"{path.name}: dilewati")
            continue
        df = pd.read_csv(path)
        hasil.append(f"{path.name}: {len(df)} baris")
        state["berkas_diproses"].append(kode)
        STATE.parent.mkdir(parents=True, exist_ok=True)
        with open(STATE, "w", encoding="utf-8") as f:
            json.dump(state, f)
    return hasil`;

const INBOX_CHECK = `from pathlib import Path
print(proses_inbox("/kerja/inbox"))
Path("/kerja/inbox/orders_batch2_kirim_ulang.csv").write_bytes(Path("/kerja/inbox/orders_batch2.csv").read_bytes())
print(proses_inbox("/kerja/inbox"))`;

const API_SETUP = `import json
from pathlib import Path

folder = Path("/kerja/raw/ci_runs/2026-11-30")
folder.mkdir(parents=True, exist_ok=True)
halaman_1 = {"total_count": 5, "workflow_runs": [
    {"id": 105, "name": "CI", "status": "completed", "conclusion": "success", "created_at": "2026-11-29T09:10:00Z"},
    {"id": 104, "name": "CI", "status": "completed", "conclusion": "failure", "created_at": "2026-11-28T14:02:11Z"},
    {"id": 103, "name": "CI", "status": "completed", "conclusion": "success", "created_at": "2026-11-27T08:30:45Z"},
]}
halaman_2 = {"total_count": 5, "workflow_runs": [
    {"id": 103, "name": "CI", "status": "completed", "conclusion": "success", "created_at": "2026-11-27T08:30:45Z"},
    {"id": 102, "name": "CI", "status": "completed", "conclusion": "success", "created_at": "2026-11-20T00:00:00Z"},
    {"id": 101, "name": "CI", "status": "completed", "conclusion": "success", "created_at": "2026-11-19T23:59:59Z"},
]}
for nomor, isi in [(1, halaman_1), (2, halaman_2)]:
    with open(folder / f"page_{nomor}.json", "w", encoding="utf-8") as f:
        json.dump(isi, f)`;

const API_SOLUTION = `import json
from pathlib import Path

watermark = "2026-11-20T00:00:00Z"
runs = {}
for path in sorted(Path("/kerja/raw/ci_runs/2026-11-30").glob("page_*.json")):
    with open(path, encoding="utf-8") as f:
        for run in json.load(f)["workflow_runs"]:
            if run["created_at"] >= watermark:
                runs[run["id"]] = run

hitung = {}
for run in runs.values():
    hitung[run["conclusion"]] = hitung.get(run["conclusion"], 0) + 1

print("run:", len(runs))
for kesimpulan in sorted(hitung):
    print(kesimpulan, hitung[kesimpulan])
print("watermark baru:", max(run["created_at"] for run in runs.values()))`;

export const drills = [
    { id: "career-01-01", kind: "choice",
      prompt: "Riset kursus menilai repo hanya dari keberadaan berkas. Untuk rubrik Capstone B, bukti mana yang paling kuat bahwa unsur CI benar-benar dipenuhi?",
      options: ["Ada berkas <code>.github/workflows/ci.yml</code>", "README menulis \"proyek ini memakai CI\"", "Run hijau commit terbaru di tab Actions", "pytest lulus di laptop"], answer: 2,
      why: "Run itu harus berhasil untuk commit terbaru, dan log-nya menunjukkan pytest dan dbt build berjalan. Berkas workflow bisa ada tanpa pernah berjalan, atau selalu gagal. README hanya klaim. pytest di laptop bukan CI. Bukti yang bisa diperiksa orang lain adalah hasil run di GitHub untuk commit terbaru beserta log langkahnya.",
      hint: "Riset itu sendiri menyebut keterbatasannya: yang dicek hanya keberadaan berkas." },
    { id: "career-01-02", kind: "paste",
      prompt: "M0. Buat repo <code>tokokita-pipeline</code> dengan struktur folder, <code>.gitignore</code>, <code>.env.example</code>, <code>.env</code> berisi password contoh, dan README kerangka. Commit dengan pesan <code>Add project skeleton</code>. Tempel keluaran kedua perintah di bawah.",
      command: `git ls-files
git log --oneline`,
      expect: String.raw`(?<![\s\S])(?=[\s\S]*^\.env\.example\s*$)(?![\s\S]*^\.env\s*$)(?=[\s\S]*^[0-9a-f]{7,40} (\([^)]*\) )?Add project skeleton\s*$)`,
      sampleOutput: `.env.example
.gitignore
README.md
pytest.ini
requirements.txt
a3f9c21 (HEAD -> main) Add project skeleton`,
      why: "<code>git ls-files</code> menampilkan berkas yang dicatat Git. <code>.env.example</code> ada, <code>.env</code> tidak, berarti .gitignore bekerja sejak commit pertama. Rahasia yang terlanjur masuk riwayat sulit dibersihkan.",
      hint: "Tulis .env di .gitignore sebelum git add. Kalau .env muncul di daftar, keluarkan dengan git rm --cached .env lalu commit lagi." },
    { id: "career-01-03", kind: "paste",
      prompt: "M1. Terapkan perubahan <code>docker-compose.yaml</code>, buat <code>Dockerfile</code> dan <code>.env</code>, jalankan <code>docker compose up airflow-init</code> sekali, lalu nyalakan semuanya dengan <code>docker compose up -d --build</code>. Setelah satu sampai dua menit, tempel keluaran perintah di bawah.",
      command: "docker compose ps",
      expect: String.raw`(?=[\s\S]*\bgudang\b.*\(healthy\))(?=[\s\S]*airflow-scheduler.*\(healthy\))`,
      sampleOutput: `NAME                                    IMAGE                                COMMAND                  SERVICE             CREATED         STATUS                   PORTS
tokokita-pipeline-airflow-apiserver-1   tokokita-pipeline-airflow-apiserver  "/usr/bin/dumb-init …"   airflow-apiserver   2 minutes ago   Up 2 minutes (healthy)   0.0.0.0:8080->8080/tcp
tokokita-pipeline-airflow-scheduler-1   tokokita-pipeline-airflow-scheduler  "/usr/bin/dumb-init …"   airflow-scheduler   2 minutes ago   Up 2 minutes (healthy)   8080/tcp
tokokita-pipeline-gudang-1              postgres:18                          "docker-entrypoint.s…"   gudang              2 minutes ago   Up 2 minutes (healthy)   127.0.0.1:5433->5432/tcp
tokokita-pipeline-postgres-1            postgres:16                          "docker-entrypoint.s…"   postgres            2 minutes ago   Up 2 minutes (healthy)   5432/tcp`,
      why: "Status (healthy) pada gudang berasal dari healthcheck pg_isready yang kamu tambahkan; pada scheduler dari healthcheck berkas resmi Airflow. Port 127.0.0.1:5433 berarti gudang hanya bisa dibuka dari laptopmu.",
      hint: "Kalau Compose berhenti dengan pesan GUDANG_PASSWORD, isi variabel itu di .env. Kalau gudang tidak muncul, periksa indentasinya: harus sejajar dengan postgres dan redis di bawah services." },
    { id: "career-01-04", kind: "paste",
      prompt: "M1. Siapkan sistem sumber dengan <code>scripts/siapkan_sumber.py</code> (lingkungan virtual aktif, paket dari <code>requirements.txt</code> terpasang), lalu hitung pesanan di database <code>tokokita</code>. Tempel seluruh keluarannya.",
      command: `$env:GUDANG_PASSWORD = "isi-sama-dengan-.env"
python scripts\\siapkan_sumber.py
docker compose exec gudang psql -U postgres -d tokokita -c "select count(*) from app.orders"`,
      expect: String.raw`^\s*12007\s*$`,
      sampleOutput: `unduh: data\\sumber\\tokokita-postgres.sql 6071307 byte
database dibuat: tokokita
database dibuat: gudang
sumber dimuat: 12007 pesanan di app.orders
 count
-------
 12007
(1 row)`,
      why: "12.007 sama dengan app.orders di mesin latihan, jadi sumber dimuat utuh. Jalankan skripnya sekali lagi: kali ini semua langkah dilewati, karena skrip itu aman diulang.",
      hint: "Kalau koneksi ditolak, pastikan layanan gudang sudah (healthy) dan port-nya 5433. Kalau GUDANG_PASSWORD tidak dikenali, isi variabel itu di jendela PowerShell yang sama." },
    { id: "career-01-05", kind: "paste",
      prompt: "M2. Buat berkas inbox <code>orders_batch2.csv</code> dengan <code>\\copy</code>, salin ke laptop, lalu hitung barisnya. Tempel seluruh keluarannya.",
      command: `docker compose exec gudang psql -U postgres -d tokokita -c "\\copy raw.orders_batch2 to '/tmp/orders_batch2.csv' with (format csv, header)"
New-Item -ItemType Directory -Path data\\inbox -Force
docker compose cp gudang:/tmp/orders_batch2.csv data\\inbox\\orders_batch2.csv
(Get-Content data\\inbox\\orders_batch2.csv).Count`,
      expect: String.raw`COPY 365[\s\S]*^\s*366\s*$`,
      sampleOutput: `COPY 365

    Directory: C:\\Users\\kamu\\tokokita-pipeline\\data

Mode                 LastWriteTime         Length Name
----                 -------------         ------ ----
d-----        30/11/2026     10:12                inbox

366`,
      why: "COPY 365 adalah jumlah baris yang ditulis psql. Berkas berisi 366 baris: satu baris judul kolom dari opsi header, dan 365 baris data. Sejak sekarang pipeline hanya membaca berkas ini, tidak membaca raw.orders_batch2.",
      hint: "Seluruh perintah \\copy harus di satu baris; menurut dokumentasi psql, sisa baris itu dianggap argumen \\copy." },
    { id: "career-01-06", kind: "sql",
      prompt: "Tulis query ekstrak task <code>muat_pesanan</code> untuk run dengan logical date 2025-10-30 (data interval 2025-10-30 00:00 sampai 2025-10-31 00:00): semua kolom <code>order_id</code>, <code>customer_id</code>, <code>order_ts</code>, <code>channel</code>, <code>status</code>, <code>shipping_fee</code>, <code>voucher_code</code>, <code>updated_at</code> dari <code>app.orders</code> yang berubah di interval itu, urut menurut <code>order_id</code>.",
      solution: `select ${KOLOM_O}
from app.orders
where updated_at >= '2025-10-30 00:00:00'
  and updated_at < '2025-10-31 00:00:00'
order by order_id;`, ordered: true,
      why: "Interval setengah terbuka atas updated_at memberi 32 pesanan; 29 di antaranya dipesan sebelum 30 Oktober, jadi yang berubah statusnya. Kalau memakai order_ts, perubahan status itu tidak pernah terambil.",
      hint: "where updated_at >= awal interval and updated_at < akhir interval" },
    { id: "career-01-07", kind: "number",
      prompt: "Run dengan logical date 2025-10-31 juga mengambil ulang isi pesanan (<code>app.order_items</code>) untuk setiap pesanan yang <code>updated_at</code>-nya di interval 31 Oktober 2025. Berapa baris isi pesanan yang diambil?",
      answerSql: "select count(*) from app.order_items as i join app.orders as o on o.order_id = i.order_id where o.updated_at >= '2025-10-31' and o.updated_at < '2025-11-01'",
      why: "56 pesanan berubah pada 31 Oktober, dengan total 137 baris isi pesanan. Isi pesanan diganti per order_id (delete-insert), sehingga pesanan lama yang berubah status tidak membuat baris dobel.",
      hint: "JOIN app.order_items ke app.orders, saring updated_at pesanan di interval itu, lalu hitung barisnya." },
    { id: "career-01-08", kind: "build", level: "menengah", setup: GRAW_BOLONG,
      prompt: "Tabel <code>gudang_raw.orders</code> (meniru <code>raw.orders</code> di database gudang; kunci utama <code>order_id</code>) baru berisi 11.951 pesanan, karena run 31 Oktober gagal. Ada dua tabel bantu: <code>gudang_raw.masuk_berkas</code> berisi 365 baris berkas <code>orders_batch2.csv</code>, dan <code>gudang_raw.masuk_ulang</code> berisi 56 baris hasil backfill 31 Oktober dari database sumber. Kode awal memuat keduanya berurutan, tetapi backfill menimpa koreksi dari berkas dengan versi yang lebih lama. Perbaiki kedua upsert: semua kolom diperbarui, tetapi hanya kalau <code>updated_at</code> yang masuk lebih baru dari yang tersimpan.",
      start: UPSERT_START, solution: UPSERT_SOLUTION, verify: VERIFY_UPSERT,
      why: "Backfill menambah 26 pesanan yang belum ada, dan melewati 30 pesanan yang sudah punya versi lebih baru dari berkas. Tanpa syarat where, 30 pesanan itu kembali ke versi lamanya, sehingga hanya 335 baris yang masih sama dengan versi berkas. Dengan syarat itu hasilnya 12.297 pesanan, 334 returned, dan 365 baris persis sama dengan versi berkas. Urutan muat tidak lagi menentukan hasil.",
      hint: "on conflict (order_id) do update set … where gudang_raw.orders.updated_at < excluded.updated_at" },
    { id: "career-01-09", kind: "sql", setup: GRAW_FINAL,
      prompt: "Tabel <code>gudang_raw.orders</code> sudah berisi hasil upsert soal sebelumnya, dan <code>gudang_raw.order_items</code> berisi isi pesanan. Tulis query untuk <i>singular test</i> yang mengembalikan baris gagal: pesanan yang tidak punya satu pun baris isi pesanan. Kolom: <code>order_id</code>, <code>order_date</code> (tanggal dari <code>order_ts</code>), <code>status</code>, urut menurut <code>order_id</code>.",
      solution: `select o.order_id, o.order_ts::date as order_date, o.status
from gudang_raw.orders as o
where not exists (select 1 from gudang_raw.order_items as i where i.order_id = o.order_id)
order by o.order_id;`, ordered: true,
      why: "Hasilnya 290 baris: semua pesanan baru dari berkas susulan, mulai order_id 112008. Berkas itu tidak membawa isi pesanan. Ini temuan yang ditulis di README, dan tesnya diberi severity warn karena datanya memang belum lengkap, bukan salah muat.",
      hint: "where not exists (select 1 from gudang_raw.order_items as i where i.order_id = o.order_id)" },
    { id: "career-01-10", kind: "py", setup: INBOX_SETUP,
      prompt: "Lengkapi <code>proses_inbox(folder)</code>: untuk setiap berkas <code>*.csv</code> di folder (urut nama), hitung sidik SHA-256 isinya. Kalau sidik itu sudah ada di daftar <code>berkas_diproses</code> pada <code>/kerja/_state/inbox.json</code>, tambahkan <code>&lt;nama&gt;: dilewati</code> ke hasil. Kalau belum, baca dengan pandas, tambahkan <code>&lt;nama&gt;: &lt;jumlah&gt; baris</code>, lalu tambahkan sidiknya ke daftar dan simpan state saat itu juga. Kalau berkas state belum ada, mulai dari daftar kosong. Fungsi mengembalikan list hasil. Kode pemeriksa memanggilnya, menyalin berkas dengan nama lain, memanggilnya lagi, dan mencetak kedua list.",
      start: INBOX_START, solution: INBOX_SOLUTION, check: INBOX_CHECK,
      why: "Panggilan pertama memproses 365 baris. Panggilan kedua melewati kedua berkas: berkas lama sudah tercatat, dan salinan bernama lain punya sidik yang sama. State disimpan setelah setiap berkas selesai, jadi kalau berkas berikutnya gagal, berkas yang sudah selesai tidak diproses ulang.",
      hint: "hashlib.file_digest(f, \"sha256\").hexdigest() dengan berkas dibuka \"rb\"; baca state dengan json.load kalau STATE.exists()." },
    { id: "career-01-11", kind: "py", setup: API_SETUP,
      prompt: "Folder <code>/kerja/raw/ci_runs/2026-11-30</code> berisi dua halaman respons mentah berbentuk respons endpoint workflow runs GitHub (data contoh buatan). Run baru masuk saat halaman diambil, sehingga satu run muncul di dua halaman. Watermark tersimpan <code>2026-11-20T00:00:00Z</code>. Baca kedua halaman (urut nama berkas), ambil run dengan <code>created_at</code> paling sedikit sama dengan watermark, dan simpan satu run per <code>id</code>. Cetak <code>run: N</code>, lalu jumlah per <code>conclusion</code> dengan format <code>conclusion jumlah</code> urut abjad, lalu <code>watermark baru: &lt;created_at terbesar&gt;</code>.",
      solution: API_SOLUTION,
      why: "Ada 6 entri di dua halaman. Run 103 muncul dua kali dan disimpan sekali karena dict berkunci id. Run 101 dibuat sebelum watermark. Hasilnya 4 run: 1 failure, 3 success, dan watermark baru 2026-11-29T09:10:00Z. Teks waktu berformat sama panjang, jadi perbandingan teks sama dengan urutan waktu. Run 102 tepat sama dengan watermark tetap diambil, seperti aturan >= di bab pipeline Python.",
      hint: "Kumpulkan ke dict runs[run[\"id\"]] = run; hitung conclusion dengan dict; watermark baru = max(...) dari created_at." },
    { id: "career-01-12", kind: "sql", level: "wawancara", setup: OPS_SETUP,
      prompt: "Pertanyaan wawancara: \"Backfill Oktober sudah selesai. Bagaimana kamu membuktikan tidak ada tanggal yang terlewat?\" Tabel <code>ops.pipeline_runs</code> (kolom <code>tugas</code>, <code>tanggal_data</code>, <code>status</code>, dan lainnya) sudah dibuat. Tampilkan setiap tanggal 1–31 Oktober 2025 yang tidak punya satu pun run <code>success</code> untuk tugas <code>muat_pesanan</code>, dengan kolom <code>tanggal_data</code> dan <code>keterangan</code>: <code>'gagal'</code> kalau ada run untuk tanggal itu, <code>'tidak ada run'</code> kalau tidak ada sama sekali. Urut menurut tanggal.",
      solution: GAP_SOLUTION, ordered: true,
      why: "Daftar tanggal dibuat dengan generate_series, lalu NOT EXISTS mencari tanggal tanpa run success. Hasilnya 12 Oktober (gagal, belum diulang) dan 25 Oktober (tidak ada run sama sekali). 20 Oktober tidak muncul karena run keduanya success. Query yang hanya membaca isi tabel tidak akan menemukan 25 Oktober, karena tanggal itu tidak punya baris.",
      hint: "from generate_series(date '2025-10-01', date '2025-10-31', interval '1 day') as d where not exists (… status = 'success'); keterangan dengan case when exists (…)." },
    { id: "career-01-13", kind: "paste",
      prompt: "M4. Setelah muatan awal dan berkas inbox dimuat ke database gudang, jalankan seluruh proyek dbt dari folder <code>dbt</code>. Tempel baris-baris terakhir keluarannya.",
      command: `cd dbt
dbt build --profiles-dir .`,
      expect: String.raw`Done\. PASS=\d+\s+WARN=\d+\s+ERROR=0\s+SKIP=0`,
      sampleOutput: `21:40:12  Finished running 8 table models, 9 view models, 41 data tests in 0 hours 0 minutes and 9.84 seconds (9.84s).
21:40:12
21:40:12  Completed with 1 warning:
21:40:12
21:40:12  Warning in test pesanan_tanpa_isi (tests/pesanan_tanpa_isi.sql)
21:40:12  Got 290 results, configured to warn if != 0
21:40:12
21:40:12  Done. PASS=57 WARN=1 ERROR=0 SKIP=0 NO-OP=0 TOTAL=58`,
      why: "ERROR=0 dan SKIP=0 berarti semua model terbangun dan tidak ada tes yang menghentikan model sesudahnya. WARN=1 adalah tes pesanan tanpa isi: 290 pesanan dari berkas susulan, sesuai temuan di soal tes singular.",
      hint: "Kalau dbt tidak menemukan profil, pastikan profiles.yml ada di folder dbt dan nama profile-nya sama dengan profile di dbt_project.yml." },
    { id: "career-01-14", kind: "paste",
      prompt: "M5. Jalankan unit test di laptop dari folder utama repo. Tempel keluarannya.",
      command: "py -m pytest -q",
      expect: String.raw`(?<![\s\S])(?![\s\S]*\bfailed\b)[\s\S]*\b\d+ passed\b`,
      sampleOutput: `............                                                             [100%]
12 passed in 1.73s`,
      why: "Semua tes lulus dan tidak ada kata failed. Tes ini menguji fungsi di dags/tokokita tanpa Airflow, berkat pythonpath = dags di pytest.ini.",
      hint: "Kalau muncul ModuleNotFoundError: No module named 'tokokita', periksa pytest.ini dan berkas __init__.py di dags/tokokita." },
    { id: "career-01-15", kind: "paste",
      prompt: "M6. Jalankan backfill 1–31 Oktober 2025 untuk <code>tokokita_harian</code> (periksa dulu daftar run-nya dengan <code>--dry-run</code>, bab Airflow). Setelah semua run selesai, tempel keluaran kedua query di bawah.",
      command: `docker compose exec gudang psql -U postgres -d gudang -c "select count(distinct tanggal_data) as hari, count(*) filter (where status = 'success') as run_sukses, count(*) filter (where status <> 'success') as run_gagal from ops.pipeline_runs where tugas = 'muat_pesanan' and tanggal_data between '2025-10-01' and '2025-10-31'"
docker compose exec gudang psql -U postgres -d gudang -c "select count(*) from raw.orders"`,
      expect: String.raw`^\s*31\s*\|\s*\d+\s*\|\s*\d+\s*$[\s\S]*^\s*12297\s*$`,
      sampleOutput: ` hari | run_sukses | run_gagal
------+------------+-----------
   31 |         31 |         0
(1 row)

 count
-------
 12297
(1 row)`,
      why: "31 tanggal tercatat, dan raw.orders berisi 12.297 pesanan: 11.359 dari muatan awal, 648 dari backfill Oktober, dan 290 pesanan baru dari berkas susulan. Jalankan backfill kedua dengan --reprocess-behavior completed: run_sukses bertambah, tetapi jumlah pesanan tetap 12.297.",
      hint: "Kalau hari kurang dari 31, cari tanggal yang hilang dengan query soal wawancara backfill di bab ini." },
    { id: "career-01-16", kind: "paste",
      prompt: "M8. Push repo ke GitHub, buka tab Actions, buka run terbaru workflow CI, lalu salin baris terakhir log langkah <code>dbt build</code> dan log langkah <code>Periksa Terraform</code>. Tempel keduanya.",
      command: "(tidak ada perintah: salin log dari tab Actions)",
      expect: String.raw`(?=[\s\S]*Done\. PASS=\d+\s+WARN=\d+\s+ERROR=0\s+SKIP=0)(?=[\s\S]*Success! The configuration is valid\.)`,
      sampleOutput: `Done. PASS=58 WARN=0 ERROR=0 SKIP=0 NO-OP=0 TOTAL=58
Initializing provider plugins...
Terraform has been successfully initialized!
Success! The configuration is valid.`,
      why: "Log ini membuktikan CI menjalankan dbt build pada data TokoKita di service container dan memeriksa konfigurasi Terraform tanpa akun Azure. Di CI tidak ada berkas inbox, sehingga tes pesanan tanpa isi tidak memberi peringatan.",
      hint: "Kalau langkah dbt build gagal tersambung, periksa secret GUDANG_PASSWORD dan port 5433 di bagian services dan env." },
    { id: "career-01-17", kind: "choice", level: "wawancara",
      prompt: "Pewawancara bertanya: \"Kamu menjalankan ulang backfill 1–31 Oktober dengan <code>--reprocess-behavior completed</code>. Kalau pipeline-mu idempoten, apa yang berubah dan apa yang tetap?\"",
      options: ["Semua tabel bertambah barisnya, karena setiap run memuat data lagi", "Isi data tetap; catatan run bertambah", "Tidak ada yang berubah sama sekali, termasuk ops.pipeline_runs", "Airflow menolak menjalankan tanggal yang sudah sukses"], answer: 1,
      why: "Idempoten berarti isi data sama setelah diulang: upsert dengan syarat versi lebih baru dan delete-insert per pesanan tidak membuat baris dobel. Jumlah baris raw.orders dan total fakta tetap. Catatan run di ops.pipeline_runs memang harus bertambah, 31 baris per task, karena setiap run benar-benar terjadi. Dengan reprocess-behavior completed, tanggal yang sudah sukses dijalankan lagi.",
      hint: "Bedakan data bisnis dengan catatan tentang jalannya pipeline." },
    { id: "career-01-18", kind: "explain",
      prompt: "Tulis bagian <b>Architecture</b> README Capstone B-mu dalam bahasa Indonesia (nanti bisa diterjemahkan): alur data dari ketiga sumber sampai mart, alat di setiap langkah, dan di mana bukti tiap unsur bisa ditemukan.",
      model: "Data berasal dari tiga sumber: database aplikasi TokoKita (PostgreSQL, database tokokita), berkas ekstrak susulan di data/inbox, dan API REST GitHub (riwayat run CI repo ini). Paket Python di dags/tokokita mengambil perubahan per hari menurut updated_at, menyimpan hasilnya mentah ke data/raw per tanggal, lalu memuatnya ke skema raw di database gudang lewat tabel bantu dan upsert yang hanya menerima versi lebih baru. Berkas inbox dikenali dari sidik SHA-256, dan API diambil sejak watermark created_at. dbt membangun staging sebagai view, lalu star schema: dim_date, dim_product, dim_customer (SCD tipe 2), fct_order_line, fct_payment, fct_orders, dan mart_sales_monthly, dengan tes unique, not_null, accepted_values, relationships, dan rekonsiliasi total. Airflow menjalankan DAG tokokita_harian setiap hari; setiap task mencatat satu baris di ops.pipeline_runs. Semua layanan berjalan dengan docker compose. GitHub Actions menjalankan pytest, dbt build pada data TokoKita, dan terraform validate untuk infra/. Bukti: tab Actions, folder dbt/models, dags/, infra/, dan bagian Results.",
      hint: "Ikuti diagram arsitektur dari atas ke bawah, lalu sebutkan alat dan berkas bukti di setiap lapisan." },
    { id: "career-01-19", kind: "explain", level: "wawancara",
      prompt: "Pertanyaan wawancara: \"Walk me through your end-to-end pipeline project.\" (Ceritakan proyek pipeline end-to-end-mu.) Tulis jawaban 6–8 kalimat: tujuan, sumber, lapisan, cara kamu membuat pipeline aman diulang dan di-backfill, cara menguji dan memantaunya, dan satu temuan dari data. Pakai angka dari proyekmu.",
      model: "Saya membangun pipeline harian untuk toko online fiktif TokoKita yang bisa dijalankan siapa saja dengan docker compose. Sumbernya database aplikasi PostgreSQL, berkas ekstrak susulan, dan API GitHub. Setiap task Airflow mengambil perubahan dalam data interval-nya menurut updated_at, menyimpan berkas mentah per tanggal, lalu memuat ke gudang dengan tabel bantu dan upsert yang hanya menerima versi lebih baru, sehingga menjalankan ulang tanggal mana pun tidak membuat baris dobel atau mengembalikan data lama. Muatan awal memuat 11.359 pesanan, dan backfill Oktober menambah 648, sehingga hasilnya sama dengan sumber, 12.007; saya buktikan dengan menjalankan backfill dua kali tanpa perubahan jumlah. dbt membangun star schema dari staging, dan tes rekonsiliasinya memastikan fakta berisi 28.495 baris dengan nilai bersih Rp 5,78 miliar, sama dengan sumber. Setiap task mencatat status dan jumlah baris di tabel ops, dan saya punya query yang menemukan run gagal, run sukses tapi kosong, dan tanggal yang tidak punya run. GitHub Actions menjalankan pytest, dbt build pada data sungguhan di service container, dan terraform validate di setiap push. Temuan yang menarik: berkas susulan membawa 290 pesanan baru tanpa isi pesanan, jadi saya menandainya dengan tes peringatan dan menuliskannya di README, bukan menyembunyikannya.",
      hint: "Urutkan: masalah, sumber, cara memuat, idempoten dan backfill, tes dan CI, monitoring, temuan. Setiap angka harus bisa kamu tunjukkan query-nya." },
    { id: "career-01-20", kind: "multi",
      prompt: "Perekrut membuka repo-mu tanpa menjalankannya. Mana yang bisa ia periksa langsung di halaman GitHub?",
      options: ["Run CI untuk commit terbaru", "Pesan di riwayat commit", "Isi tabel di database laptopmu", "Catatan keputusan desain", "Kecepatan komputermu"], answer: [0, 1, 3],
      why: "Run CI, riwayat commit, dan dokumen keputusan tersimpan di GitHub. Database di laptop dan kecepatan komputer tidak bisa dilihat orang lain.",
      hint: "Pikirkan apa saja yang ikut ter-push." },
    { id: "career-01-21", kind: "order",
      prompt: "Susun bagian README dalam urutan yang dipakai contoh di bab ini. Ada satu butir yang tidak boleh ada di README sama sekali.",
      options: ["Cara menjalankan", "Masalah yang diselesaikan", "Password database untuk mencoba", "Hasil dan kekurangan yang diketahui", "Alur data (diagram)"], answer: [1, 4, 0, 3],
      why: "Pembaca ingin tahu masalahnya dulu, lalu alurnya, cara menjalankan, dan hasilnya. Password tidak pernah ditulis di repo.",
      hint: "Problem, Architecture, lalu dua judul berikutnya." },
    { id: "career-01-22", kind: "yesno",
      prompt: "Repo portofolio TokoKita. Benar atau salah?",
      statements: ["Berkas data 150 MiB ditolak oleh GitHub.", "Folder data/ perlu di-commit walaupun skripnya bisa mengunduh ulang.", "Data pelanggan sungguhan dari tempat kerja boleh dipakai kalau reponya untuk belajar."], answer: [true, false, false],
      why: "GitHub menolak berkas di atas 100 MiB. Data yang bisa dibuat ulang tidak perlu di-commit. Data sungguhan dari tempat kerja tidak pernah masuk repo pribadi.",
      hint: "Ingat tiga pertanyaan sebelum membagikan data." },
    { id: "career-01-23", kind: "choice",
      prompt: "Mana yang cocok diterbitkan di GitHub Pages?",
      options: ["Dokumentasi dbt yang sudah dibuat", "Scheduler Airflow yang berjalan", "Database PostgreSQL gudang", "Skrip Python yang menunggu permintaan"], answer: 0,
      why: "Pages mengirim berkas statis. Scheduler, database, dan program yang menunggu permintaan harus berjalan di server.",
      hint: "Cari yang berupa berkas saja." },
    { id: "career-01-24", kind: "number",
      prompt: "Kamu ingin menulis di CV jumlah pesanan yang terkena aturan \"yang lebih baru menang\" di berkas susulan: baris <code>raw.orders_batch2</code> yang <code>order_id</code>-nya sudah ada di <code>app.orders</code>. Berapa?",
      answerSql: "select count(*) from raw.orders_batch2 as b where exists (select 1 from app.orders as o where o.order_id = b.order_id)",
      why: "75 baris adalah koreksi atas pesanan yang sudah ada; 290 sisanya pesanan baru. Angka di CV harus bisa kamu hasilkan lagi dengan query seperti ini.",
      hint: "Gabungkan kedua tabel menurut order_id, atau pakai EXISTS." },
  ];
