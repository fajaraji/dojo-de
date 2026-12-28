// Capstone B: spesifikasi proyek portofolio end-to-end di laptop (Windows 11 + PowerShell + Docker).
// Bab ini tidak mengajarkan alat baru. Isinya spesifikasi, tahapan kerja, rubrik, dan latihan untuk bagian
// logika yang bisa diuji di browser. Hal yang sudah diajarkan dirujuk ke babnya.
import { drills, DAG, CI } from "./soal/career-01.js";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ---------------------------------------------------------------- gambar dan struktur */
const DIAGRAM = `database tokokita (sistem sumber)   data/inbox/*.csv        GitHub REST API
  app.orders, app.order_items, ...    orders_batch2.csv       /actions/runs
        | per data interval               | sidik berkas          | watermark created_at
        v                                 v                       v
data/raw/...  berkas mentah apa adanya (CSV dan JSON), ditimpa per tanggal
        |  pandas: tabel bantu, lalu upsert (yang lebih baru menang)
        v
database gudang
  raw.*                    salinan sumber, tanpa perubahan isi
  staging (view dbt)       rapikan teks, hitung kolom turunan
  marts (tabel dbt)        dim_date, dim_product, dim_customer (SCD tipe 2),
                           fct_order_line, fct_payment, fct_orders, mart_sales_monthly
  ops.pipeline_runs        satu baris per task per run: status, jumlah baris, waktu

Airflow (DAG tokokita_harian) menjalankan semuanya setiap hari; GitHub Actions menguji setiap push.`;

const TREE = `tokokita-pipeline/
  README.md                  Problem, Architecture, How to run, Results
  docker-compose.yaml        berkas resmi Airflow 3.4.0 + layanan gudang
  Dockerfile                 image Airflow + requirements.txt
  requirements.txt
  .env.example               nama variabel tanpa nilai rahasia (.env tidak di-commit)
  .gitignore                 .env, data/, logs/, .venv/, dbt/target/, dbt/logs/, infra/.terraform/
  pytest.ini                 pythonpath = dags
  scripts/siapkan_sumber.py  unduh dan muat data TokoKita, buat database gudang
  dags/
    tokokita_harian.py       DAG
    tokokita/                kode pipeline (paket Python), bisa diuji tanpa Airflow
      __init__.py  koneksi.py  ingest.py  api.py  kualitas.py  monitor.py  muat_awal.py
  sql/ops.sql                skema ops dan tabel pipeline_runs
  dbt/                       dbt_project.yml, profiles.yml (pakai env_var), models/, tests/
  tests/                     test_*.py untuk fungsi di dags/tokokita
  infra/                     main.tf (data lake Azure, untuk versi cloud), .terraform.lock.hcl
  docs/keputusan-desain.md   juga docs/menjalankan.md (berkas inbox, muatan awal, backfill, dbt)
  .github/workflows/ci.yml
  data/                      tidak di-commit: inbox/, raw/, sumber/
  logs/ config/ plugins/     folder Airflow`;

const README_CONTOH = `# tokokita-pipeline

![CI](https://github.com/nama-akun/tokokita-pipeline/actions/workflows/ci.yml/badge.svg)

A daily pipeline that turns the data of a fictional online shop into a tested
star schema. Practice project.

## Problem
The shop needs one trusted monthly sales number. Order statuses can change days
after the order was placed, so yesterday's numbers may be wrong today.

## Architecture
\`\`\`mermaid
graph LR;
    DB[App database] --> RAW[Raw files];
    CSV[Inbox CSV] --> RAW;
    API[GitHub API] --> RAW;
    RAW --> WH[PostgreSQL: raw];
    WH --> MART[dbt: staging and marts];
\`\`\`
Airflow runs it every day. GitHub Actions tests every push.

## How to run
1. Install Docker Desktop and Python. Clone this repository.
2. Copy \`.env.example\` to \`.env\` and set \`GUDANG_PASSWORD\`.
   Set the same value in your shell: \`$env:GUDANG_PASSWORD = "..."\`
3. \`docker compose up airflow-init\`, then \`docker compose up -d --build\`
4. In a virtual environment: \`pip install -r requirements.txt\`,
   then \`python scripts/siapkan_sumber.py\`
5. Follow [the run guide](docs/menjalankan.md): inbox file, first load,
   backfill, dbt.

## Results
- 12,297 orders and 28,495 order lines loaded.
- Line total matches the source: Rp 5,782,717,000.
- Known gap: 290 orders from the late file have no order lines. A dbt test warns.

## Design decisions
See [docs/keputusan-desain.md](docs/keputusan-desain.md).

## Data
All data is made up for this course. No real people.
`;

/* ---------------------------------------------------------------- berkas contoh */
const COMPOSE_CHANGES = `# 1) Di blok x-airflow-common: pakai image buatan sendiri
  # image: \${AIRFLOW_IMAGE_NAME:-apache/airflow:3.4.0}
  build: .

# 2) Masih di x-airflow-common, tambahkan di bawah environment:
    AIRFLOW__CORE__LOAD_EXAMPLES: 'false'
    GUDANG_HOST: gudang
    GUDANG_PORT: '5432'
    TOKOKITA_DATA: /opt/airflow/data

# 3) Masih di x-airflow-common, tambahkan di bawah volumes:
    - \${AIRFLOW_PROJ_DIR:-.}/dbt:/opt/airflow/dbt
    - \${AIRFLOW_PROJ_DIR:-.}/data:/opt/airflow/data

# 4) Di bawah services:, layanan baru (sejajar dengan postgres dan redis)
  gudang:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: \${GUDANG_PASSWORD:?isi GUDANG_PASSWORD di .env}
    ports:
      - "127.0.0.1:5433:5432"
    volumes:
      - gudang-data:/var/lib/postgresql
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "postgres"]
      interval: 10s
      retries: 5
    restart: always

# 5) Di blok volumes: paling bawah, sejajar dengan postgres-db-volume:
  gudang-data:`;

const PROFILES = `tokokita_pipeline:
  target: dev
  outputs:
    dev:
      type: postgres
      host: "{{ env_var('GUDANG_HOST', 'localhost') }}"
      port: "{{ env_var('GUDANG_PORT', '5433') | as_number }}"
      user: postgres
      password: "{{ env_var('GUDANG_PASSWORD') }}"
      dbname: gudang
      schema: analytics
      threads: 4`;

const DOCKERFILE = `FROM apache/airflow:3.4.0
ADD requirements.txt .
RUN pip install apache-airflow==\${AIRFLOW_VERSION} -r requirements.txt`;

const REQUIREMENTS = `pandas
pyarrow
sqlalchemy
psycopg[binary]
requests
pytest
dbt-postgres`;

const ENV_EXAMPLE = `AIRFLOW_UID=50000
GUDANG_PASSWORD=
GITHUB_REPO=nama-akun/tokokita-pipeline
GITHUB_TOKEN=`;

const SIAPKAN = `"""Menyiapkan sistem sumber: unduh data TokoKita, buat database tokokita dan gudang, muat data ke tokokita."""
import os
import urllib.request
from pathlib import Path

import psycopg

URL = "https://dojo-de.pages.dev/data/tokokita-postgres.sql"
BERKAS = Path("data/sumber/tokokita-postgres.sql")


def alamat(dbname):
    host = os.environ.get("GUDANG_HOST", "localhost")
    port = os.environ.get("GUDANG_PORT", "5433")
    return f"host={host} port={port} user=postgres password={os.environ['GUDANG_PASSWORD']} dbname={dbname}"


def unduh():
    if BERKAS.exists():
        return
    BERKAS.parent.mkdir(parents=True, exist_ok=True)
    with urllib.request.urlopen(URL, timeout=120) as respons:
        BERKAS.write_bytes(respons.read())
    print("unduh:", BERKAS, BERKAS.stat().st_size, "byte")


def buat_database():
    with psycopg.connect(alamat("postgres"), autocommit=True) as con:
        for nama in ["tokokita", "gudang"]:
            if con.execute("select 1 from pg_database where datname = %s", (nama,)).fetchone() is None:
                con.execute(f"create database {nama}")
                print("database dibuat:", nama)


def muat_sumber():
    with psycopg.connect(alamat("tokokita")) as con:
        if con.execute("select 1 from pg_namespace where nspname = 'app'").fetchone() is not None:
            print("sumber sudah dimuat, dilewati")
            return
        con.execute(BERKAS.read_text(encoding="utf-8"))
        jumlah = con.execute("select count(*) from app.orders").fetchone()[0]
    print("sumber dimuat:", jumlah, "pesanan di app.orders")


if __name__ == "__main__":
    unduh()
    buat_database()
    muat_sumber()`;

const OPS_SQL = `create schema if not exists ops;

create table if not exists ops.pipeline_runs (
  run_id bigint generated always as identity primary key,
  tugas text not null,
  tanggal_data date not null,
  started_at timestamptz not null,
  finished_at timestamptz,
  status text not null,
  rows_loaded integer,
  pesan text
);`;

const INGEST = `import logging
import os
from pathlib import Path

import pandas as pd
from sqlalchemy import create_engine, text

log = logging.getLogger(__name__)
DATA = Path(os.environ.get("TOKOKITA_DATA", "data"))
KOLOM = "order_id, customer_id, order_ts, channel, status, shipping_fee, voucher_code, updated_at"

UPSERT_ORDERS = f"""
insert into raw.orders ({KOLOM})
select {KOLOM} from raw.orders_masuk
on conflict (order_id) do update
set customer_id = excluded.customer_id, order_ts = excluded.order_ts, channel = excluded.channel,
    status = excluded.status, shipping_fee = excluded.shipping_fee,
    voucher_code = excluded.voucher_code, updated_at = excluded.updated_at
where raw.orders.updated_at < excluded.updated_at
"""


def engine(db):
    host = os.environ.get("GUDANG_HOST", "localhost")
    port = os.environ.get("GUDANG_PORT", "5433")
    return create_engine(f"postgresql+psycopg://postgres:{os.environ['GUDANG_PASSWORD']}@{host}:{port}/{db}")


def muat_orders(mulai, selesai, ds):
    """Pesanan yang berubah dalam data interval [mulai, selesai), teks 'YYYY-MM-DD HH:MM:SS' (UTC)."""
    q = text(f"select {KOLOM} from app.orders where updated_at >= :mulai and updated_at < :selesai")
    df = pd.read_sql(q, engine("tokokita"), params={"mulai": mulai, "selesai": selesai})
    berkas = DATA / "raw" / "app_orders" / f"tanggal={ds}" / "orders.csv"
    berkas.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(berkas, index=False)
    if df.empty:
        log.info("muat_orders %s: tidak ada perubahan", ds)
        return 0
    with engine("gudang").begin() as con:
        df.to_sql("orders_masuk", con, schema="raw", if_exists="replace", index=False)
        con.execute(text(UPSERT_ORDERS))
    log.info("muat_orders %s: %s baris, berkas %s", ds, len(df), berkas)
    return len(df)`;

/* Tiga pesanan yang diikuti sepanjang proyek: diambil dari database sumber dan dari berkas susulan. */
const TIGA = `create schema latihan;
create table latihan.pesanan (order_id integer primary key, status text, updated_at timestamp);
insert into latihan.pesanan
select order_id, status, updated_at from raw.orders_batch2
where order_id in (111962, 111964, 111965);`;
const DARI_SUMBER = `insert into latihan.pesanan
select order_id, status, updated_at from app.orders
where order_id in (111962, 111964, 111965)
on conflict (order_id) do update
set status = excluded.status, updated_at = excluded.updated_at`;

export default {
  id: "career-01",
  part: "career",
  title: "Capstone B: proyek portofolio end-to-end",
  topik: "Proyek utuh di laptop: tiga sumber, Docker, muat bertahap, dbt, tes, Airflow, CI, Terraform, dan cara menceritakannya",
  lead: "Data engineer senior memberimu dua minggu untuk membuat pipeline TokoKita berjalan sendiri di laptop, dalam satu repo yang bisa dijalankan orang lain. Kamu memutuskan urutannya, menentukan kapan setiap tahap selesai, dan menyiapkan cara menceritakannya.",
  minutes: 660,
  goals: [
    "Merancang dan membangun satu repo GitHub berisi pipeline data end-to-end TokoKita: ingest dari database, berkas, dan API, sampai model bintang yang teruji.",
    "Memenuhi tujuh unsur repo portofolio dari riset kursus, ditambah load bertahap yang aman diulang, backfill, dan monitoring, dan menunjukkan bukti tiap unsur.",
    "Mengerjakan proyek per milestone dengan definisi selesai yang bisa diperiksa sendiri.",
    "Menilai proyek sendiri dengan rubrik: kriteria, bukti yang diperiksa, dan skor.",
    "Menulis README yang bisa diikuti orang lain, memperlihatkan hasil tanpa laptopmu, dan menulis poin CV dari angka yang bisa dibuktikan.",
  ],
  terms: [
    { term: "tautan relatif", def: "Tautan yang ditulis menurut letak berkas di repo, misalnya <code>docs/menjalankan.md</code>, bukan alamat lengkap." },
    { term: "Mermaid", def: "Cara menggambar diagram dengan teks di berkas Markdown. GitHub menggambarnya otomatis." },
    { term: "badge", def: "Gambar kecil di README yang menunjukkan status, misalnya workflow CI lulus atau gagal." },
    { term: "situs statis", def: "Situs berisi berkas yang dikirim apa adanya ke browser, tanpa program atau database yang berjalan di server." },
    { term: "end-to-end", def: "Mencakup seluruh jalur data, dari sumber sampai tabel siap pakai, termasuk penjadwalan, pengujian, dan pemantauannya." },
    { term: "sistem sumber", def: "Sistem tempat data pertama kali dicatat, misalnya database aplikasi toko. Pipeline hanya membacanya, tidak pernah mengubahnya." },
    { term: "muatan awal", def: "Pemuatan pertama yang mengambil seluruh data lama sekaligus, sebelum pipeline harian mengambil perubahan per hari." },
    { term: "milestone", def: "Tahap kerja dengan hasil yang jelas, dikerjakan berurutan; tahap berikutnya dibangun di atas hasil tahap sebelumnya." },
    { term: "definisi selesai", def: "Daftar bukti yang harus ada sebelum satu tahap dianggap selesai, misalnya keluaran perintah atau hasil query." },
    { term: "rubrik", def: "Daftar kriteria penilaian beserta bukti yang diperiksa dan skor untuk setiap tingkat hasil." },
  ],
  introduces: [],
  sections: [
    {
      title: "Dua minggu, satu repo yang jalan sendiri",
      isi: [
        `<p>Capstone A sudah membangun gudang data TokoKita dengan SQL di mesin latihan. Lalu data engineer senior mengirim pesan:</p>
<blockquote class="tiket" lang="en"><b>Senior data engineer, chat</b><p>In two weeks, I want to see it run end to end on your laptop, without you clicking anything. Put it in one repo that I can clone and run.</p></blockquote>
<p><i>End to end</i> berarti <b>end-to-end</b>: seluruh jalur data, dari sumber sampai tabel siap pakai, termasuk penjadwalan, pengujian, dan pemantauannya. <i>Without you clicking anything</i> berarti ada jadwal yang menjalankannya. <i>Clone and run</i> berarti orang lain bisa menyalin repo-mu dan menjalankannya tanpa bertanya.</p>
<p>Hasilnya repo GitHub publik bernama <code>tokokita-pipeline</code>. Model bintangnya sama dengan Capstone A. Yang baru adalah cara data sampai ke sana:</p>
<pre class="sql"><code>${esc(DIAGRAM)}</code></pre>
<p>Tidak ada alat baru. Setiap bagian memakai alat dari bab sebelumnya: berkas mentah dan tabel bantu dari bab pipeline Python, lapisan staging dan marts dari bab dbt, isi model dari Capstone A, dan <code>ops.pipeline_runs</code> dari bab monitoring. Bab ini berisi spesifikasi, bukan kode lengkap: contoh berkasnya kerangka yang kamu lengkapi sendiri. Pekerjaannya dibagi menjadi sepuluh tahap, M0 sampai M9, jadi dalam dua minggu ada lebih dari satu hari untuk setiap tahap.</p>
<p>Supaya ada yang bisa kamu lacak, pegang tiga pesanan ini. Ketiganya dipesan 29 Oktober 2025. Di database aplikasi statusnya masih <code>shipped</code>. Lalu ada berkas kiriman susulan yang menyebut mereka sudah <code>completed</code>:</p>`,
        { tabel: "select o.order_id, o.status, to_char(o.updated_at, 'DD/MM HH24:MI'), b.status, to_char(b.updated_at, 'DD/MM HH24:MI') from app.orders as o join raw.orders_batch2 as b using (order_id) where o.order_id in (111962, 111964, 111965) order by o.order_id", judul: "Tiga pesanan, dua versi", kolom: ["Nomor", "Status di aplikasi", "Diubah", "Status di berkas susulan", "Diubah"] },
        `<p>Di akhir proyek, gudangmu harus menyimpan versi yang benar untuk ketiganya, berapa kali pun pipeline dijalankan.</p>`,
      ],
      cek: { q: "Rekanmu mulai dengan menulis DAG Airflow, padahal belum ada database sumber dan belum ada tabel tujuan. Apa masalah utamanya?", opsi: [
        { t: "Ia tidak punya apa pun untuk memeriksa hasil DAG", benar: true, kenapa: "Proyek dibangun dari bawah: sumber dan tujuan dulu, baru dijadwalkan." },
        { t: "Airflow hanya boleh dipasang sesudah CI hijau", kenapa: "Tidak ada aturan seperti itu. CI menguji kode yang sudah ada." },
        { t: "DAG harus ditulis dalam SQL, bukan Python", kenapa: "DAG Airflow ditulis dalam Python, seperti di bab Airflow." },
      ] },
    },
    {
      title: "Kapan proyek ini boleh disebut selesai?",
      isi: [
        `<p>"Sudah jadi" tidak bisa diperiksa. Riset kursus terhadap 52 repo proyek data engineering menemukan bahwa tidak satu pun memiliki ketujuh unsur di bawah. Yang paling sering tidak ada adalah IaC (infrastruktur sebagai kode, di 48 repo), pemodelan data (39 repo), dan CI (37 repo).</p>
<div class="tw"><table class="t"><tr><th>Unsur</th><th>Dipenuhi oleh</th><th>Tahap</th><th>Bab</th></tr>
<tr><td>Orkestrasi</td><td><code>dags/tokokita_harian.py</code>, backfill Oktober 2025</td><td>M6</td><td>Airflow</td></tr>
<tr><td>Docker</td><td><code>docker-compose.yaml</code> + <code>Dockerfile</code>: Airflow dan database gudang dengan satu perintah</td><td>M1</td><td>Docker</td></tr>
<tr><td>Pemodelan</td><td><code>dbt/models</code>: staging, dimensi, fakta, mart</td><td>M4</td><td>model untuk BI, dbt</td></tr>
<tr><td>Tes</td><td><code>tests/test_*.py</code>, tes dbt, pemeriksaan data mentah</td><td>M5</td><td>pytest, uji kualitas</td></tr>
<tr><td>CI</td><td><code>.github/workflows/ci.yml</code></td><td>M8</td><td>GitHub Actions</td></tr>
<tr><td>IaC</td><td><code>infra/main.tf</code>: data lake Azure untuk versi cloud</td><td>M8</td><td>Terraform</td></tr>
<tr><td>Dokumentasi</td><td>README, <code>docs/keputusan-desain.md</code>, description di dbt</td><td>M9</td><td>Capstone A, dbt</td></tr></table></div>
<p>Riset itu juga menyarankan tiga praktik: <b>load bertahap yang aman diulang</b>, <b>backfill</b>, dan <b>monitoring</b>. Ia hanya memeriksa keberadaan berkas. Berkas yang ada belum tentu berjalan, jadi setiap tahap kerjamu ditutup dengan bukti.</p>
<p>Tahap kerja dengan hasil yang jelas, dikerjakan berurutan, disebut <b>milestone</b>. Daftar bukti yang harus ada sebelum satu tahap dianggap selesai disebut <b>definisi selesai</b>. Commit setiap milestone dengan pesan berbahasa Inggris, lalu kerjakan soal <code>paste</code>-nya.</p>
<div class="tw"><table class="t"><tr><th>Milestone</th><th>Isi</th><th>Selesai kalau</th></tr>
<tr><td>M0 Repo</td><td>struktur folder, <code>.gitignore</code>, <code>.env.example</code>, README kerangka</td><td><code>git ls-files</code> (daftar berkas yang dicatat Git) memuat <code>.env.example</code>, tidak memuat <code>.env</code></td></tr>
<tr><td>M1 Docker</td><td>perubahan compose, Dockerfile, <code>siapkan_sumber.py</code></td><td>layanan gudang dan Airflow <code>(healthy)</code>; <code>app.orders</code> di database tokokita 12.007</td></tr>
<tr><td>M2 Berkas inbox</td><td>ekspor <code>\\copy</code> ke <code>data/inbox</code></td><td><code>COPY 365</code>, berkas 366 baris</td></tr>
<tr><td>M3 Ingest</td><td><code>ingest.py</code>, <code>api.py</code>, <code>muat_awal.py</code>, <code>ops.sql</code></td><td>muatan awal 11.359 pesanan; inbox menambah 365 baris; menjalankan ulang tidak mengubah jumlah</td></tr>
<tr><td>M4 dbt</td><td>model bintang dan tes</td><td><code>dbt build</code>: ERROR=0, SKIP=0; total fakta sama dengan sumber</td></tr>
<tr><td>M5 Tes Python</td><td>unit test untuk sidik, upsert, watermark, pemeriksaan</td><td><code>py -m pytest -q</code> lulus semua</td></tr>
<tr><td>M6 Airflow</td><td>DAG, lalu backfill 1–31 Oktober 2025</td><td>31 tanggal punya run success; <code>raw.orders</code> 12.297; backfill kedua tidak mengubah jumlah</td></tr>
<tr><td>M7 Monitoring</td><td>query gagal, kosong, terlambat, dan tanggal tanpa run</td><td>query menampilkan run yang sengaja kamu gagalkan</td></tr>
<tr><td>M8 CI dan IaC</td><td><code>ci.yml</code>, <code>infra/</code></td><td>run terakhir di tab Actions hijau untuk commit terbaru</td></tr>
<tr><td>M9 Dokumentasi</td><td>README, keputusan desain, <code>dbt docs generate</code></td><td>orang lain bisa menjalankan proyek hanya dari README</td></tr></table></div>`,
      ],
      cek: { q: "Waktumu habis dan hanya cukup untuk satu dari dua pekerjaan: merapikan diagram README, atau membuktikan backfill kedua tidak mengubah jumlah. Mana yang didahulukan?", opsi: [
        { t: "Bukti backfill kedua", benar: true, kenapa: "Itu definisi selesai M6. Tanpa bukti, klaim aman diulang tidak bisa diperiksa." },
        { t: "Diagram di README", kenapa: "Diagram membantu pembaca, tetapi tidak membuktikan pipeline berjalan benar." },
        { t: "Tambah satu sumber data lagi", kenapa: "Sumber baru menambah pekerjaan, padahal yang lama belum terbukti." },
      ] },
      latihan: ["career-01-01"],
    },
    {
      title: "Hari pertama: repo kosong, lalu satu perintah menyalakan semuanya",
      isi: [
        `<p>Tidak ada Docker di laptop? Kerjakan seluruh proyek di codespace yang dibuat dari repo proyekmu, dengan padanan perintah di <a href="#tools-03/4">bab 25</a>. Mesin 2 inti memenuhi memori minimal Airflow. Kalau terasa lambat, pilih mesin yang lebih besar lewat <b>New with options</b> di tab Codespaces, dan jatah jamnya habis lebih cepat.</p>
<p>M0 dimulai dari struktur folder. Ini peta yang kamu isi sampai M9:</p>
<pre class="sql"><code>${esc(TREE)}</code></pre>
<p>Tulis <code>.env</code> di <code>.gitignore</code> sebelum commit pertama. Yang di-commit hanya <code>.env.example</code>, berisi nama variabel tanpa nilai rahasia:</p>`,
        { lang: "file", filename: ".env.example", code: ENV_EXAMPLE, note: "Salin menjadi <code>.env</code> lalu isi nilainya. Di codespace, <code>AIRFLOW_UID</code> diisi angka dari perintah <code>id -u</code>." },
        `<p>M1: mulai dari <code>docker-compose.yaml</code> resmi Airflow 3.4.0, lalu ubah lima bagian. Database baru bernama <code>gudang</code> berupa satu container PostgreSQL 18. Container Airflow menghubunginya di <code>gudang:5432</code>, karena menurut dokumentasi Docker layanan dalam satu proyek Compose saling terhubung lewat nama layanan dan port container. Dari laptop alamatnya <code>localhost:5433</code>.</p>`,
        { lang: "file", filename: "docker-compose.yaml (perubahan)", code: COMPOSE_CHANGES, note: "Bukan berkas utuh: lima perubahan pada berkas resmi. Port 5433 dipakai supaya tidak bentrok dengan container pg18 dari bab PostgreSQL di laptop. Container tf-pg dari bab Terraform juga memakai 5433, jadi hapus dulu dengan <code>terraform destroy</code> di folder latihannya kalau masih berjalan. Healthcheck mengikuti pola layanan postgres di berkas resmi itu." },
        `<p>Berkas resmi itu meneruskan isi <code>.env</code> ke container Airflow, sehingga task bisa membaca <code>GUDANG_PASSWORD</code>. Tulisan <code>\${GUDANG_PASSWORD:?…}</code> membuat Compose berhenti dengan pesan itu kalau variabelnya kosong. Untuk menambah paket, dokumentasi Airflow menyarankan image sendiri dengan <code>Dockerfile</code>, bukan <code>_PIP_ADDITIONAL_REQUIREMENTS</code>, yang menurut komentar di berkas itu hanya untuk pemeriksaan cepat.</p>`,
        { lang: "file", filename: "Dockerfile", code: DOCKERFILE, note: "<code>apache-airflow</code> dipasang dengan versi yang sama dengan image, supaya pip tidak menaikkan atau menurunkannya saat memasang paket lain. Bangun dengan <code>docker compose build</code>, atau tambahkan <code>--build</code> ke <code>docker compose up</code>." },
        { lang: "file", filename: "requirements.txt", code: REQUIREMENTS, note: "Dipakai image Airflow, laptop, dan CI. Menurut dokumentasi dbt, adapter PostgreSQL untuk dbt v1 dipasang dengan paket dbt-postgres." },
        `<p>Di container <code>gudang</code> ada dua database. <code>tokokita</code> berperan sebagai <b>sistem sumber</b>: tempat data pertama kali dicatat, yang hanya dibaca pipeline. <code>gudang</code> adalah tujuan. Menurut dokumentasi PostgreSQL, satu koneksi hanya bisa mengakses satu database. Jadi satu query tidak bisa membaca yang satu dan menulis yang lain. Data harus diambil dan dimuat oleh Python, seperti pipeline sungguhan. Skrip ini menyiapkan keduanya:</p>`,
        { lang: "file", filename: "scripts/siapkan_sumber.py", code: SIAPKAN, note: "Aman dijalankan berulang: unduhan, database, dan data yang sudah ada dilewati. Menurut dokumentasi psycopg, blok <code>with psycopg.connect(...)</code> melakukan commit di akhir dan rollback kalau ada error, dan satu <code>execute()</code> boleh berisi banyak perintah asalkan tidak memakai parameter. <code>CREATE DATABASE</code> tidak boleh dijalankan di dalam transaksi, karena itu koneksinya memakai <code>autocommit=True</code> (setiap perintah langsung disimpan). <code>%s</code> adalah tempat parameter." },
      ],
      cek: { q: "Di DAG, alamat database gudang ditulis <code>localhost:5433</code>. Task gagal tersambung, padahal dari laptop alamat itu bisa. Kenapa?", opsi: [
        { t: "Di dalam container, localhost berarti container itu sendiri", benar: true, kenapa: "Antarlayanan Compose pakai nama layanan dan port container: gudang:5432." },
        { t: "PostgreSQL hanya menerima satu koneksi pada satu waktu", kenapa: "PostgreSQL menerima banyak koneksi. Yang salah alamatnya." },
        { t: "Port 5433 sudah dipakai oleh Airflow sendiri", kenapa: "Airflow memakai port lain. Masalahnya localhost di dalam container." },
      ] },
      latihan: ["career-01-02", "career-01-03", "career-01-04"],
    },
    {
      title: "Pesanan lama yang baru berubah, ikut terambil?",
      isi: [
        `<p>Ketiga pesanan tadi dipesan 29 Oktober, tetapi diubah 31 Oktober. Kalau pipeline harian mengambil menurut waktu pesan, perubahan itu tidak pernah terbawa. Karena itu ekstraknya memakai <code>updated_at</code>. Contohnya, run untuk 30 Oktober 2025 mengambil 32 pesanan, dan 29 di antaranya dipesan sebelum tanggal itu.</p>
<p>Keputusan lain di tahap ini:</p>
<ul><li>Isi pesanan diambil ulang untuk setiap pesanan yang terambil.</li>
<li>Pembayaran diambil menurut <code>paid_ts</code>. Kamus data tidak menyebut kolom waktu perubahan di <code>app.payments</code>, jadi perubahan status sesudah <code>paid_ts</code> tidak tertangkap. Catat di dokumen keputusan desain.</li>
<li>Tabel master (pelanggan, produk, kategori, kota, potret pelanggan) kecil, jadi dimuat penuh setiap run.</li></ul>
<p>Lalu data lama. <b>Muatan awal</b> adalah pemuatan pertama yang mengambil seluruh data lama sekaligus. <code>muat_awal.py</code> memuat pesanan dengan <code>updated_at</code> sebelum 1 Oktober 2025: 11.359 pesanan dan 27.011 baris isi pesanan. Oktober (648 pesanan, 1.484 baris isi) masuk lewat backfill di M6, sehingga jumlahnya genap 12.007 dan 28.495.</p>
<p>Sumber kedua adalah berkas, dan ini M2. Ekstrak susulan <code>orders_batch2.csv</code> dibuat dari tabel <code>raw.orders_batch2</code> di database <code>tokokita</code> dengan <code>\\copy</code>, perintah psql untuk memindahkan isi tabel ke berkas atau sebaliknya. Berkasnya ditulis di tempat psql berjalan, bukan di server database. Berkas itu diletakkan di <code>data/inbox/</code> (kotak masuk berkas kiriman), seolah dikirim tim aplikasi. Sesudahnya pipeline hanya membaca berkas itu, bukan tabelnya.</p>`,
        { lang: "shell", code: `docker compose exec gudang psql -U postgres -d tokokita -c "\\copy raw.orders_batch2 to '/tmp/orders_batch2.csv' with (format csv, header)"
New-Item -ItemType Directory -Path data\\inbox -Force
docker compose cp gudang:/tmp/orders_batch2.csv data\\inbox\\orders_batch2.csv
(Get-Content data\\inbox\\orders_batch2.csv).Count`, note: "psql mencetak <code>COPY 365</code>, dan baris terakhir menghitung 366: satu judul kolom dan 365 data. Berkas ditulis di dalam container lalu disalin dengan <code>docker compose cp</code>. Cara ini menghindari operator <code>&gt;</code>: di PowerShell 5.1 ia menulis berkas dengan format teks UTF-16, yang gagal dibaca sebagai UTF-8. Di codespace, baris kedua menjadi <code>mkdir -p data/inbox</code>, tujuan salinannya <code>data/inbox/orders_batch2.csv</code>, dan hitungannya <code>wc -l &lt; data/inbox/orders_batch2.csv</code>." },
        `<p>Isinya 290 pesanan baru dan 75 koreksi status untuk pesanan yang berubah di Oktober. Tiga pesanan kita termasuk koreksi itu.</p>`,
      ],
      cek: { q: "Kamu mengubah ekstrak harian menjadi <code>where order_ts</code> di dalam data interval. Apa yang hilang?", opsi: [
        { t: "Perubahan status pada pesanan hari sebelumnya", benar: true, kenapa: "Pesanan lama tidak punya order_ts di interval itu, jadi tidak diambil lagi." },
        { t: "Pesanan baru yang dibuat pada hari itu", kenapa: "Pesanan baru punya order_ts di interval, jadi tetap terambil." },
        { t: "Tidak ada, kedua kolom hasilnya sama", kenapa: "Untuk 30 Oktober, 29 dari 32 pesanan yang berubah dipesan lebih awal." },
      ] },
      latihan: ["career-01-05", "career-01-06", "career-01-07"],
    },
    {
      title: "Backfill membawa versi lama. Siapa yang menang?",
      isi: [
        `<p>Urutan kerjamu menyimpan bahaya yang mudah terlewat. Di M3, berkas susulan menulis <code>completed</code> untuk tiga pesanan itu. Di M6, backfill 31 Oktober mengambil versi aplikasi yang masih <code>shipped</code>, sesudahnya. Coba pada salinan kecil ketiga pesanan:</p>`,
        { judul: "Versi aplikasi dimuat sesudah berkas", banding: [
          { nama: "Tanpa syarat", sql: TIGA + "\n\n" + DARI_SUMBER + ";\n\nselect * from latihan.pesanan order by order_id;", t: "<p>Ketiganya mundur menjadi <code>shipped</code>. Tidak ada error.</p>" },
          { nama: "Yang lebih baru menang", sql: TIGA + "\n\n" + DARI_SUMBER + "\nwhere latihan.pesanan.updated_at < excluded.updated_at;\n\nselect * from latihan.pesanan order by order_id;", t: "<p>Tetap <code>completed</code>: versi yang masuk lebih tua, jadi dilewati.</p>" },
        ] },
        `<p>Di proyek penuh, tanpa syarat itu backfill Oktober mengembalikan 75 pesanan yang sudah dikoreksi ke versi lamanya. Itu aturan keempat dari delapan aturan yang diperiksa rubrik. Kode pipelinenya kamu tulis sendiri di <code>dags/tokokita/</code>:</p>
<ol><li><b>Data interval setengah terbuka.</b> Baca <code>data_interval_start &lt;= updated_at &lt; data_interval_end</code>, bukan jam sekarang. Waktu dikirim sebagai teks <code>YYYY-MM-DD HH:MM:SS</code>. Kolom waktu TokoKita tidak punya zona waktu, dan proyek ini menganggapnya UTC. Tulis keputusan itu.</li>
<li><b>Simpan mentah dulu</b> ke <code>data/raw/&lt;sumber&gt;/tanggal=&lt;ds&gt;/</code>. Menjalankan ulang tanggal yang sama menimpa berkas yang sama.</li>
<li><b>Tabel bantu, lalu upsert</b> dalam satu transaksi <code>engine.begin()</code>. pandas menulis tabel bantu dengan <code>if_exists="replace"</code>. Jangan memakai <code>replace</code> pada tabel raw, karena dbt membuat view di atasnya.</li>
<li><b>Versi yang lebih baru menang:</b> <code>where raw.orders.updated_at &lt; excluded.updated_at</code>.</li>
<li><b>Sidik berkas:</b> isi yang sudah pernah diproses dilewati, walau namanya berbeda.</li>
<li><b>Watermark disimpan setelah data tertulis</b>, tidak pernah sebelumnya.</li>
<li><b>Satu baris catatan per task per run</b> di <code>ops.pipeline_runs</code>, termasuk yang gagal, ditambah log ke berkas dengan <code>logging</code>.</li>
<li><b>Berhenti kalau data buruk:</b> <code>uji_raw</code> melempar exception, sehingga <code>dbt_build</code> tidak jalan.</li></ol>`,
        { lang: "file", filename: "dags/tokokita/ingest.py (sebagian)", code: INGEST, note: "Aturan 1–4 untuk pesanan. <code>if df.empty</code> penting: di hari tanpa perubahan, pandas membuat tabel bantu yang semua kolomnya teks, lalu PostgreSQL menolak upsert-nya. Pakai pemeriksaan yang sama untuk isi pesanan dan pembayaran. Menurut dokumentasi pandas, <code>params</code> lebih dianjurkan daripada menyambung teks query, dan <code>to_sql</code> menerima koneksi SQLAlchemy dalam transaksi tanpa commit sendiri. Menurut dokumentasi SQLAlchemy, <code>engine.begin()</code> melakukan commit di akhir blok dan rollback kalau ada error. <code>muat_pesanan</code> memanggil fungsi ini, lalu fungsi serupa untuk isi pesanan (delete-insert per <code>order_id</code>) dan pembayaran (upsert per <code>payment_id</code>)." },
        { lang: "file", filename: "sql/ops.sql", code: OPS_SQL, note: "Jalankan sekali di database gudang. Fungsi <code>monitor.jalankan</code> buatanmu mencatat waktu mulai, memanggil fungsi task, lalu menulis success dan jumlah baris, atau failed dan pesan error, lalu melempar ulang error-nya." },
        `<p>Sumber ketiga adalah API: endpoint <i>List workflow runs for a repository</i> di API REST GitHub, berisi riwayat run CI repo-mu. Menurut dokumentasi GitHub, siapa pun yang punya hak baca repo bisa memakainya. <code>per_page</code> paling banyak 100. Respons berisi <code>total_count</code> dan list <code>workflow_runs</code> dengan <code>id</code>, <code>status</code>, <code>conclusion</code>, dan <code>created_at</code>. Pilihan <code>created</code> menyaring menurut tanggal, misalnya <code>&gt;=2026-11-20</code>. Kalau penyaring itu dipakai, GitHub memberi paling banyak 1.000 run. Watermark-nya <code>created_at</code> terbesar yang sudah dimuat. Endpoint publik lain boleh, asal paginasi, retry, dan penyimpanan mentahnya ada.</p>`,
      ],
      cek: { q: "Berkas susulan yang sama dikirim lagi dengan nama <code>orders_batch2_v2.csv</code>. Bagaimana pipeline-mu sebaiknya mengenalinya?", opsi: [
        { t: "Dari sidik isinya", benar: true, kenapa: "Isi yang sama menghasilkan sidik yang sama, apa pun nama berkasnya." },
        { t: "Dari nama berkasnya", kenapa: "Namanya berbeda, jadi berkas itu dianggap baru dan diproses lagi." },
        { t: "Dari tanggal berkasnya", kenapa: "Menyalin atau mengirim ulang mengubah tanggal tanpa mengubah isi." },
      ] },
      latihan: ["career-01-08", "career-01-10", "career-01-11"],
    },
    {
      title: "Angkanya cocok? Buktikan dengan dbt dan pytest",
      isi: [
        `<p>Data sudah masuk ke <code>raw</code>. Di M4 kamu memindahkan setiap langkah Capstone A menjadi model dbt di database <code>gudang</code>: <code>source('raw', …)</code> di staging, lalu <code>dim_date</code>, <code>dim_product</code> (SCD tipe 1), <code>dim_customer</code> (SCD tipe 2 dari potret pelanggan), <code>fct_order_line</code>, <code>fct_payment</code>, dan <code>mart_sales_monthly</code>. Tambahkan <code>fct_orders</code>, satu baris per pesanan dengan status terbaru, supaya koreksi pada tiga pesanan kita terlihat.</p>
<p>Tes minimal: <code>unique</code> dan <code>not_null</code> pada setiap kunci, <code>accepted_values</code> untuk status, channel, dan cara bayar menurut kamus data, <code>relationships</code> dari fakta ke dimensi, serta rekonsiliasi: total <code>net_amount</code> fakta harus sama dengan total di <code>raw.order_items</code>.</p>
<p>Ada satu temuan yang pasti muncul. 290 pesanan baru dari berkas susulan tidak punya isi pesanan, karena berkasnya tidak membawanya. Tulis <i>singular test</i> untuk itu (satu berkas SQL di folder <code>tests</code>, seperti di <a href="#pipe-05">bab 38</a>), dengan <code>{{ config(severity = 'warn') }}</code> di baris pertamanya. Menurut dokumentasi dbt, tes seperti ini memberi peringatan tanpa menggagalkan run. Jelaskan temuan ini di README.</p>
<p>Simpan <code>profiles.yml</code> di folder <code>dbt</code>, tanpa password. Dari folder itu, jalankan <code>dbt build --profiles-dir .</code> (titik berarti folder ini).</p>`,
        { lang: "file", filename: "dbt/profiles.yml", code: PROFILES, note: "Menurut dokumentasi dbt, <code>--profiles-dir</code> ada di urutan pertama pencarian <code>profiles.yml</code>. Argumen kedua <code>env_var</code> adalah nilai yang dipakai kalau variabelnya belum diatur. Bagian <code>{{ … }}</code> harus diapit tanda kutip. Isi variabel lingkungan selalu teks, jadi port diubah menjadi angka dengan <code>as_number</code>. Di container Airflow nilainya <code>gudang</code> dan 5432; di laptop dan CI <code>localhost</code> dan 5433." },
        `<p>M5 adalah unit test untuk sidik, upsert, watermark, dan pemeriksaan data. Menurut dokumentasi Airflow, folder <code>dags</code>, <code>config</code>, dan <code>plugins</code> otomatis masuk <code>sys.path</code> (daftar folder tempat Python mencari modul), dan contoh susunan paketnya memang di dalam <code>dags</code>. Di laptop dan CI, <code>pythonpath = dags</code> di <code>pytest.ini</code> membuat pytest menemukan paket yang sama.</p>`,
      ],
      cek: { q: "Tes pesanan tanpa isi mengembalikan 290 baris. Keputusan mana yang tepat?", opsi: [
        { t: "Beri peringatan dan tulis di README", benar: true, kenapa: "Datanya memang belum lengkap dari pengirim, dan pembaca angka perlu tahu." },
        { t: "Hapus 290 pesanan itu dari raw", kenapa: "raw adalah salinan sumber. Menghapusnya menyembunyikan temuan." },
        { t: "Hapus tesnya supaya keluaran bersih", kenapa: "Masalahnya tetap ada, hanya tidak ada lagi yang memberi tahu." },
      ] },
      latihan: ["career-01-09", "career-01-13", "career-01-14"],
    },
    {
      title: "Bisakah ia jalan tanpa kamu?",
      isi: [
        `<p>Permintaan awalnya berbunyi tanpa mengeklik apa pun. M6 menyerahkan semua langkah ke Airflow, lalu kamu menjalankan backfill 1 sampai 31 Oktober 2025.</p>`,
        { lang: "file", filename: "dags/tokokita_harian.py", code: DAG, note: "Logika ada di paket <code>tokokita</code>, sehingga bisa diuji pytest tanpa Airflow. <code>max_active_runs=1</code> membuat backfill berjalan satu tanggal demi satu tanggal. Bentuk <code>[a, b] &gt;&gt; c</code> tercantum di dokumentasi dependensi task Airflow." },
        `<p>Selesai backfill, <code>raw.orders</code> harus berisi 12.297 pesanan, dan tiga pesanan kita tetap <code>completed</code>.</p>
<p>M7: tulis query atas <code>ops.pipeline_runs</code> untuk empat keadaan, yaitu gagal, sukses tapi kosong, terlambat, dan tanggal tanpa run sama sekali. Yang terakhir tidak punya baris, jadi query-nya mulai dari daftar tanggal. Buktikan query itu bekerja dengan menggagalkan satu run dengan sengaja.</p>
<p>M8: CI menjalankan tiga hal di setiap push. Unit test, lalu <code>dbt build</code> pada data TokoKita di service container, lalu pemeriksaan Terraform. Di CI, skrip yang sama menyiapkan sumber, dan <code>muat_awal.py --sampai 2025-11-01</code> memuat semua pesanan.</p>
<p>Untuk IaC, salin contoh akun penyimpanan Azure dengan hierarchical namespace dari bab Terraform ke <code>infra/</code>. CI hanya menjalankan <code>terraform fmt -check</code>, <code>terraform init -backend=false</code>, dan <code>terraform validate</code>. Menurut dokumentasi Terraform, validate memeriksa konfigurasi tanpa menghubungi layanan jarak jauh, jadi tidak butuh akun Azure. <code>terraform apply</code> tidak wajib, karena butuh langganan Azure dan bisa menimbulkan biaya. Kalau kamu menjalankannya, simpan keluaran <code>plan</code> sebagai bukti, lalu <code>destroy</code>.</p>`,
        { lang: "file", filename: ".github/workflows/ci.yml", code: CI, note: "Buat secret GUDANG_PASSWORD di Settings repo. Versi action checkout dan setup-python mengikuti bab GitHub Actions. <code>hashicorp/setup-terraform@v4</code> mengikuti README action milik HashiCorp. <code>working-directory</code> menentukan folder tempat perintah dijalankan, dan <code>env</code> di tingkat job berlaku untuk semua langkah." },
      ],
      cek: { q: "Workflow <code>ci.yml</code> sudah ada di repo, tetapi run terakhirnya merah. Apakah M8 selesai?", opsi: [
        { t: "Belum, buktinya run hijau untuk commit terbaru", benar: true, kenapa: "Berkas yang ada belum membuktikan apa pun sampai ia berjalan dan lulus." },
        { t: "Sudah, karena berkas workflow-nya ada", kenapa: "Itu hanya memeriksa keberadaan berkas, keterbatasan riset tadi." },
        { t: "Sudah, asal pytest lulus di laptopmu", kenapa: "Tes di laptop bukan CI, dan orang lain tidak bisa memeriksanya." },
      ] },
      latihan: ["career-01-15", "career-01-16"],
    },
    {
      title: "Perekrut membuka repo-mu. Apa yang ia lihat lebih dulu?",
      topik: "isi repo proyek",
      isi: [
        `<p>Repo-mu sudah jalan. Sekarang bayangkan orang yang menyaring lamaran (perekrut) atau seorang data engineer di tim yang melamarmu membukanya. Ia belum tentu menjalankan apa pun. Coba buka repo-mu di jendela penyamaran (tanpa login) dan lihat dengan matanya.</p>
<p>Daftar ini saran penulis, bukan aturan dari perusahaan mana pun:</p>
<div class="tw"><table class="t"><tr><th>Yang dilihat</th><th>Pertanyaan di kepalanya</th><th>Buktinya di repo</th></tr>
<tr><td>Halaman depan dan README</td><td>Ini proyek apa, dan untuk siapa?</td><td>Dua atau tiga kalimat masalah di paling atas</td></tr>
<tr><td>Susunan folder</td><td>Bisakah saya menemukan sesuatu?</td><td>Nama folder yang menjelaskan isinya: <code>dags</code>, <code>dbt</code>, <code>tests</code></td></tr>
<tr><td>Satu berkas kode</td><td>Bisakah orang ini menulis kode yang terbaca?</td><td><code>ingest.py</code>: fungsi pendek dengan nama jelas</td></tr>
<tr><td>Tes dan tanda CI</td><td>Apakah benar jalan?</td><td>Run hijau untuk commit terbaru</td></tr>
<tr><td>Riwayat commit</td><td>Bagaimana ia bekerja?</td><td>Commit kecil dengan pesan yang menyebut perubahannya</td></tr>
<tr><td>Catatan keputusan</td><td>Apakah ia tahu kenapa, bukan hanya cara?</td><td><code>docs/keputusan-desain.md</code></td></tr></table></div>
<p>Dua hal merusak kesan lebih cepat daripada kekurangan fitur: rahasia (password atau token) yang ikut ter-commit, dan README yang menjanjikan hal yang tidak ada. Kalau sebuah bagian belum selesai, tulis "belum dikerjakan" di bawah judul <i>Next steps</i> (langkah berikutnya).</p>`,
      ],
      cek: { q: "README-mu menulis \"real-time pipeline\", padahal jadwalnya sekali sehari. Apa risikonya?", opsi: [
        { t: "Pembaca meragukan klaim lain di repo", benar: true, kenapa: "Satu klaim yang tidak cocok dengan kode membuat angka dan klaim lain ikut dicurigai." },
        { t: "CI akan gagal karena kata itu", kenapa: "CI menjalankan kode, bukan membaca klaim di README." },
        { t: "Repo tidak bisa di-clone orang lain", kenapa: "Isi README tidak memengaruhi git clone." },
      ] },
      latihan: ["career-01-20"],
    },
    {
      title: "README seperti apa yang bisa dibaca dalam dua menit?",
      topik: "README, tautan relatif, Mermaid, badge",
      isi: [
        `<p>Orang yang membuka repo-mu mungkin hanya punya dua menit, dan yang pertama tampil adalah berkas README. Di bawah ini contoh isinya, lengkap, dalam bahasa Inggris. Angkanya milik proyek TokoKita di bab ini. Di repo-mu, tulis hanya angka yang kamu lihat di keluaranmu sendiri.</p>`,
        { lang: "file", filename: "README.md", code: README_CONTOH, note: "Urutannya dari yang paling ingin diketahui pembaca: apa masalahnya, bagaimana alurnya, cara menjalankan, hasil. <i>Known gap</i> berarti kekurangan yang sudah diketahui. Menulisnya sendiri lebih baik daripada membiarkan orang lain menemukannya." },
        `<p>Tiga hal dari dokumentasi GitHub yang dipakai contoh itu:</p>
<ul><li><b>Tautan relatif</b>, yaitu tautan yang ditulis menurut letak berkas di repo (<code>docs/keputusan-desain.md</code>), bukan alamat lengkap. GitHub menyarankannya, karena alamat lengkap bisa tidak berfungsi di salinan repo.</li>
<li><b>Mermaid</b> adalah cara menggambar diagram dengan teks. Blok kode yang diberi nama <code>mermaid</code> digambar GitHub sebagai diagram. <code>graph LR</code> menyusun kotak dari kiri ke kanan, dan <code>--&gt;</code> berarti panah. Karena berbentuk teks, perubahan diagram ikut terlihat di riwayat commit.</li>
<li><b>Badge</b> (lencana status) adalah gambar kecil yang menunjukkan run workflow terakhir lulus atau gagal. Alamatnya <code>https://github.com/AKUN/REPO/actions/workflows/BERKAS/badge.svg</code>. Untuk repo privat, gambarnya tidak bisa dilihat orang luar.</li></ul>
<p>Uji README-mu: salin repo ke folder baru, lalu ikuti langkah <i>How to run</i> huruf demi huruf. Setiap langkah yang kamu lakukan tanpa tertulis di sana adalah lubang di README.</p>`,
      ],
      cek: { q: "Temanmu mengikuti README-mu dan berhenti di <code>docker compose up</code> dengan pesan GUDANG_PASSWORD kosong. Apa yang perlu dibetulkan?", opsi: [
        { t: "Tambahkan langkah menyalin dan mengisi .env", benar: true, kenapa: "Langkah yang kamu lakukan di luar kepala harus tertulis, termasuk nama variabelnya." },
        { t: "Commit berkas .env supaya langsung jalan", kenapa: "Itu membocorkan password ke siapa pun yang membuka repo dan riwayatnya." },
        { t: "Tulis password di README sebagai contoh", kenapa: "Password di README sama bocornya dengan di .env." },
      ] },
      latihan: ["career-01-21"],
    },
    {
      title: "Datanya ikut di-commit? Dan bagaimana orang percaya hasilnya?",
      topik: "data contoh, batas ukuran berkas, diagram data, bukti pengujian",
      isi: [
        `<p>Kamu ingin orang bisa menjalankan proyek tanpa mencari data sendiri. Godaannya: masukkan semua berkas data ke repo.</p>
<p>GitHub memberi batas. Menurut dokumentasinya, berkas di atas 50 MiB memunculkan peringatan, dan berkas di atas 100 MiB ditolak (MiB adalah satuan ukuran berkas, kira-kira sejuta byte). Repo disarankan tetap kecil, idealnya di bawah 1 GB. Sebelum membagikan data apa pun, jawab tiga pertanyaan:</p>
<div class="tw"><table class="t"><tr><th>Pertanyaan</th><th>Untuk TokoKita</th></tr>
<tr><td>Boleh dibagikan?</td><td>Datanya karangan untuk kursus, tanpa orang sungguhan. Data dari tempat kerja atau pelanggan sungguhan tidak pernah masuk.</td></tr>
<tr><td>Bisa dibuat ulang?</td><td>Ya. <code>siapkan_sumber.py</code> mengunduhnya, jadi folder <code>data/</code> tidak di-commit.</td></tr>
<tr><td>Cukup kecil untuk tes?</td><td>Kalau tes butuh contoh, commit beberapa baris saja di <code>tests/</code>.</td></tr></table></div>
<p>Gambarkan juga bentuk datanya, bukan hanya alur alatnya. Satu diagram kecil model bintang (tabel fakta di tengah, dimensi di sekelilingnya) membuat pembaca langsung tahu grain-nya, yaitu arti satu baris fakta. Contoh angka yang layak disebut di dekat diagram, dihitung dari sumbernya:</p>`,
        { tabel: "select 'pesanan' as isi, count(*) as jumlah_baris from app.orders union all select 'baris isi pesanan', count(*) from app.order_items order by 2", judul: "Ukuran data sumber" },
        `<p>Lalu <b>bukti pengujian</b>. "Sudah dites" hanya kalimat. Yang bisa diperiksa orang lain:</p>
<ul><li>Workflow CI yang hijau di tab <b>Actions</b>, beserta lognya.</li>
<li>Keluaran <code>py -m pytest -q</code> dan baris ringkasan <code>dbt build</code> (ERROR=0, SKIP=0), disalin ke bagian <i>Results</i> dengan tanggalnya.</li>
<li>Satu kegagalan yang sengaja dibuat: ubah satu baris supaya tes gagal, simpan tangkapan log merahnya, lalu kembalikan. Ini membuktikan tesnya benar-benar bisa menangkap sesuatu.</li></ul>`,
      ],
      cek: { q: "Kenapa satu kegagalan yang sengaja dibuat berguna sebagai bukti pengujian?", opsi: [
        { t: "Menunjukkan tes itu bisa gagal saat data salah", benar: true, kenapa: "Tes yang selalu hijau belum tentu memeriksa apa pun." },
        { t: "Membuat jumlah run di tab Actions lebih banyak", kenapa: "Jumlah run tidak membuktikan mutu tes." },
        { t: "Menggantikan keharusan menulis tes unit", kenapa: "Ia menguji tes yang sudah ada, bukan menggantinya." },
      ] },
      latihan: ["career-01-22"],
    },
    {
      title: "Orang tidak akan menjalankan Docker-mu. Apa yang bisa ia lihat?",
      topik: "deploy hasil: dbt docs, GitHub Pages",
      isi: [
        `<p>Sebagian pembaca hanya punya lima menit dan tidak akan menjalankan apa pun. Kamu bisa menaruh hasilnya di tempat yang cukup diklik. Menaruh sesuatu di server supaya bisa dipakai orang lain disebut <b>deploy</b>.</p>
<p><b>GitHub Pages</b> adalah layanan GitHub untuk situs <b>statis</b>: halaman yang cukup dikirim apa adanya (HTML, CSS, JavaScript), tanpa program atau database yang berjalan di server. Jadi ia tidak bisa menjalankan Airflow atau PostgreSQL-mu. Yang bisa ditaruh di sana adalah hasil berupa berkas, misalnya dokumentasi dbt.</p>`,
        { lang: "shell", code: `cd dbt
dbt docs generate --profiles-dir .`, note: "Menurut <a href=\"#pipe-04\">bab dbt</a>, perintah ini menyalin <code>index.html</code> dan menulis <code>manifest.json</code> serta <code>catalog.json</code> di folder <code>target</code>. Salin ketiganya ke tempat yang diterbitkan Pages, lalu taruh alamatnya di README. Alamat situs proyek berbentuk <code>https://AKUN.github.io/NAMA-REPO</code>." },
        `<div class="tw"><table class="t"><tr><th>Yang diperlihatkan</th><th>Cara paling murah</th><th>Hati-hati</th></tr>
<tr><td>Arti tabel dan kolom, garis asal-usul data</td><td>Dokumentasi dbt di Pages</td><td>Situs itu publik; periksa tidak ada rahasia</td></tr>
<tr><td>Hasil pipeline</td><td>Tabel ringkas atau gambar grafik di README</td><td>Sebut tanggal datanya</td></tr>
<tr><td>Pipeline berjalan</td><td>Run CI yang hijau, gambar grid Airflow sesudah backfill</td><td>Gambar bisa usang; perbarui setelah mengubah DAG</td></tr></table></div>
<p>Menyewa server supaya Airflow menyala terus tidak perlu untuk portofolio, dan bisa menimbulkan biaya. Tulis saja cara menjalankannya.</p>`,
      ],
      cek: { q: "Temanmu ingin memasang database PostgreSQL proyeknya di GitHub Pages. Kenapa tidak bisa?", opsi: [
        { t: "Pages hanya mengirim berkas statis", benar: true, kenapa: "Database adalah program yang harus berjalan dan menjawab query. Pages tidak menjalankannya." },
        { t: "Pages hanya menerima repo privat", kenapa: "Bukan itu sebabnya. Intinya Pages tidak menjalankan program server." },
        { t: "PostgreSQL tidak boleh dipakai di portofolio", kenapa: "Boleh. Jalankan lewat Docker dan jelaskan di README." },
      ] },
      latihan: ["career-01-23"],
    },
    {
      title: "Proyek ini ditulis bagaimana di CV?",
      topik: "poin CV dari proyek",
      isi: [
        `<p>Di daftar riwayat hidup (CV), proyek biasanya hanya dapat dua atau tiga baris. Rumusnya (saran penulis): <b>kata kerja</b> (apa yang kamu lakukan) + <b>apa yang dibuat</b> (dengan alat apa) + <b>hasil yang bisa diukur</b>. Hasil yang bisa diukur adalah angka yang bisa ditunjukkan lewat query atau keluaran program.</p>
<div class="tw"><table class="t"><tr><th>Lemah</th><th>Lebih kuat</th><th>Yang berubah</th></tr>
<tr><td lang="en">Worked on a data pipeline.</td><td lang="en">Built a daily Airflow pipeline that ingests a database, a CSV file and an API, and loads 12,297 orders.</td><td>Ada aksi (<i>built</i>), alat, dan ukuran</td></tr>
<tr><td lang="en">Used dbt for testing.</td><td lang="en">Modelled 28,495 order lines in dbt with tests that match the source total.</td><td>Hasil tes dijelaskan</td></tr>
<tr><td lang="en">Improved data quality.</td><td lang="en">Flagged 290 orders that arrived without order lines, using a dbt test.</td><td>Masalah nyata dan cara menangkapnya</td></tr></table></div>
<p>Jangan menulis "cut runtime by 80%" kalau kamu tidak mengukur waktunya sebelum dan sesudah. Jangan menulis "for a company" untuk proyek latihan. Tambahkan <i>practice project</i> supaya jelas.</p>
<p>Angkanya diambil dari keluaranmu sendiri. Kalau pipeline-mu memuat jumlah yang berbeda, tulis jumlahmu dan cari tahu sebabnya.</p>`,
      ],
      cek: { q: "Kamu belum pernah mengukur seberapa cepat pipeline-mu. Poin mana yang aman ditulis?", opsi: [
        { t: "Loaded three sources, safe to rerun", benar: true, kenapa: "Keduanya bisa kamu buktikan dengan run ulang dan jumlah baris." },
        { t: "Made loading 5x faster than before", kenapa: "Tidak ada pengukuran sebelumnya, jadi angkanya karangan." },
        { t: "Handled millions of rows each day", kenapa: "Data proyek ini belasan ribu pesanan, bukan jutaan per hari." },
      ] },
      latihan: ["career-01-24"],
    },
    {
      title: "\"Ceritakan proyekmu.\" Apa yang kamu jawab?",
      isi: [
        `<p>Repo yang jalan masih perlu dibaca orang. M9 mulai dari README, dalam bahasa Inggris karena pembacanya perekrut luar negeri, dengan empat bagian: <b>Problem</b> (masalah bisnis TokoKita, dua atau tiga kalimat), <b>Architecture</b> (diagram dan alat di setiap lapisan), <b>How to run</b> (dari <code>git clone</code> sampai <code>dbt build</code>), dan <b>Results</b> (jumlah baris, hasil tes, backfill, dan temuan 290 pesanan tanpa isi). Tambahkan tabel tujuh unsur dengan tautan ke berkas buktinya.</p>
<p>Dokumen keputusan desain memakai format Capstone A: pilihan, alternatif, alasan, bukti. Minimal: dua database dalam satu container, ekstrak menurut <code>updated_at</code>, zona waktu UTC, batas pembayaran tanpa kolom waktu perubahan, "yang lebih baru menang", master dimuat penuh, dan Terraform yang hanya divalidasi.</p>
<p>Saat bercerita, satu keputusan lebih kuat daripada daftar alat. Misalnya tiga pesanan tadi: apa bahayanya, apa yang kamu pilih, dan bagaimana kamu memeriksanya. Sebut hanya angka yang sudah kamu lihat sendiri di keluaranmu.</p>
<p>Terakhir, nilai repo-mu dengan <b>rubrik</b>: daftar kriteria, bukti yang diperiksa, dan skor. Skor 0 berarti tidak ada, 1 ada tetapi buktinya belum lengkap, 2 buktinya lengkap.</p>
<div class="tw"><table class="t"><tr><th>Kriteria</th><th>Bukti yang diperiksa untuk skor 2</th></tr>
<tr><td>Bisa dijalankan orang lain</td><td>clone di folder baru, ikuti README, <code>docker compose up</code> dan <code>siapkan_sumber.py</code> berhasil tanpa langkah yang tidak tertulis</td></tr>
<tr><td>Ingest tiga sumber</td><td>berkas mentah per tanggal untuk database, inbox, dan API; respons API disimpan sebelum diubah</td></tr>
<tr><td>Aman diulang</td><td>jumlah baris dan total sebelum dan sesudah run ulang sama, berkas kiriman ulang dilewati</td></tr>
<tr><td>Backfill</td><td>31 tanggal Oktober berstatus success di <code>ops.pipeline_runs</code></td></tr>
<tr><td>Model dan rekonsiliasi</td><td>grain unik, <code>fct_order_line</code> 28.495 baris dan Rp 5.782.717.000, sama dengan sumber</td></tr>
<tr><td>Tes</td><td>pytest dan dbt build lulus; satu kegagalan yang sengaja dibuat pernah tertangkap</td></tr>
<tr><td>CI</td><td>run hijau di tab Actions untuk commit terbaru, berisi pytest, dbt build, dan Terraform</td></tr>
<tr><td>IaC</td><td><code>terraform validate</code> lulus di CI; <code>.terraform.lock.hcl</code> di-commit, state tidak</td></tr>
<tr><td>Monitoring</td><td>catatan run, log berkas, query gagal, kosong, dan terlambat</td></tr>
<tr><td>Dokumentasi</td><td>README empat bagian, keputusan desain dengan alternatif dan bukti, description di dbt</td></tr>
<tr><td>Kebersihan repo</td><td>tidak ada rahasia di riwayat Git, pesan commit jelas, tanpa folder <code>data/</code></td></tr></table></div>
<p>Skor maksimal 22. Sebagai patokan, tunjukkan repo ke perekrut kalau skornya minimal 18 dan tidak ada kriteria bernilai 0.</p>
<details class="lanjut"><summary>Opsi lanjutan: versi Microsoft Fabric</summary><p>Sesudah selesai, buat versi kedua di trial Fabric. Berkas mentah ke folder <b>Files</b> di Lakehouse, tabel raw dan hasil ke <b>Tables</b>. Ingest dan transformasi dengan notebook (pandas atau PySpark) atau Copy job dengan mode incremental copy. Penjadwalan dengan pipeline Fabric, menggantikan Airflow. dbt ke Warehouse dengan adapter dbt-fabric, atau T-SQL di Warehouse. Workspace dihubungkan ke repo GitHub lewat Git integration. Tulis perbandingan kedua versi di README.</p></details>`,
      ],
      cek: { q: "Di wawancara kamu hanya punya satu menit. Mana pembukaan yang paling memberi bahan untuk dinilai?", opsi: [
        { t: "Satu masalah, keputusanmu, dan buktinya", benar: true, kenapa: "Pewawancara bisa menggali cara berpikirmu dan memeriksa buktinya di repo." },
        { t: "Daftar semua alat yang dipakai di repo", kenapa: "Nama alat tidak menunjukkan kamu tahu kenapa dan kapan memakainya." },
        { t: "Janji bahwa pipeline-mu tidak pernah gagal", kenapa: "Itu tidak bisa dibuktikan. Ceritakan bagaimana kegagalan tertangkap." },
      ] },
      latihan: ["career-01-18"],
    },
  ],
  perintah: [
    { kelompok: "Menjalankan proyek", bentuk: "docker compose up airflow-init\ndocker compose up -d --build", arti: "Menyiapkan Airflow sekali, lalu menyalakan semua layanan. Tanpa --build, perubahan Dockerfile tidak ikut.", lain: true },
    { bentuk: "docker compose ps", arti: "Melihat status layanan. Tunggu sampai (healthy) sebelum menjalankan yang lain.", lain: true },
    { bentuk: "docker compose exec layanan psql -U user -d database -c \"perintah\"", arti: "Menjalankan satu perintah SQL di dalam container.", lain: true },
    { kelompok: "Berkas dan sumber", bentuk: "\\copy tabel to 'berkas' with (format csv, header)", arti: "Menulis isi tabel ke CSV dari sisi psql, bukan dari server.", lain: true },
    { bentuk: "docker compose cp layanan:/jalur jalur_laptop", arti: "Menyalin berkas dari container ke laptop.", lain: true },
    { bentuk: "python scripts\\siapkan_sumber.py", arti: "Menyiapkan database sumber dan gudang. Aman diulang.", lain: true },
    { kelompok: "Menguji", bentuk: "py -m pytest -q", arti: "Menjalankan semua tes Python dengan keluaran ringkas.", lain: true },
    { bentuk: "dbt build --profiles-dir .", arti: "Membangun dan menguji semua model; profiles.yml dibaca dari folder ini.", lain: true },
    { bentuk: "terraform fmt -check\nterraform init -backend=false\nterraform validate", arti: "Memeriksa konfigurasi tanpa akun cloud.", lain: true },
    { kelompok: "Memperlihatkan hasil", bentuk: "git ls-files", arti: "Melihat berkas yang dicatat Git. .env tidak boleh ada di daftar.", lain: true },
    { bentuk: "dbt docs generate", arti: "Membuat berkas situs dokumentasi di folder target.", lain: true },
    { bentuk: "![CI](https://github.com/AKUN/REPO/actions/workflows/BERKAS/badge.svg)", arti: "Lencana status workflow di README.", lain: true },
  ],
  tsql: [],
  summary: [
    "Capstone B adalah repo <code>tokokita-pipeline</code>: tiga sumber (database, berkas, API) → berkas mentah → raw di database gudang → model bintang dbt, dijadwalkan Airflow, diuji pytest dan dbt, dan diperiksa GitHub Actions.",
    "Ketujuh unsur riset (orkestrasi, Docker, pemodelan, tes, CI, IaC, dokumentasi) masing-masing punya berkas dan bukti yang berjalan, ditambah load bertahap yang aman diulang, backfill, dan monitoring.",
    "Ekstrak memakai data interval setengah terbuka atas <code>updated_at</code>. Hasilnya disimpan mentah, dimuat lewat tabel bantu, lalu di-upsert dengan syarat versi yang lebih baru menang.",
    "Muatan awal (11.359 pesanan) ditambah backfill Oktober (648) memberi 12.007 pesanan. Berkas susulan menambah 290 dan mengoreksi 75, sehingga hasilnya 12.297.",
    "Kerjakan per milestone M0–M9 dengan definisi selesai, lalu nilai dengan rubrik 11 kriteria (skor 0–2).",
    "README: masalah, alur, cara menjalankan, hasil, dan kekurangan yang diketahui. Data besar dan rahasia tidak di-commit.",
    "Tunjukkan bukti yang bisa diperiksa (run CI, keluaran tes, dokumentasi dbt), dan tulis poin CV dengan kata kerja, apa yang dibuat, dan hasil terukur.",
  ],
  sumber: [
    { judul: "GitHub: About READMEs", url: "https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes" },
    { judul: "GitHub: diagram Mermaid", url: "https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams" },
    { judul: "GitHub: lencana status workflow", url: "https://docs.github.com/en/actions/how-tos/monitor-workflows/add-a-status-badge" },
    { judul: "GitHub: berkas besar", url: "https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github" },
    { judul: "GitHub Pages", url: "https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages" },
  ],
  drills,
};
