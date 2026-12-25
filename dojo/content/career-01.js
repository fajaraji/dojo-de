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
  docs/keputusan-desain.md
  .github/workflows/ci.yml
  data/                      tidak di-commit: inbox/, raw/, sumber/
  logs/ config/ plugins/     folder Airflow`;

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
    with engine("gudang").begin() as con:
        df.to_sql("orders_masuk", con, schema="raw", if_exists="replace", index=False)
        con.execute(text(UPSERT_ORDERS))
    log.info("muat_orders %s: %s baris, berkas %s", ds, len(df), berkas)
    return len(df)`;

export default {
  id: "career-01",
  part: "career",
  title: "Capstone B: proyek portofolio end-to-end",
  minutes: 600,
  goals: [
    "Merancang dan membangun satu repo GitHub berisi pipeline data end-to-end TokoKita: ingest dari database, berkas, dan API, sampai model bintang yang teruji.",
    "Memenuhi tujuh unsur repo portofolio dari riset kursus, ditambah load bertahap yang aman diulang, backfill, dan monitoring, dan menunjukkan bukti tiap unsur.",
    "Mengerjakan proyek per milestone dengan definisi selesai yang bisa diperiksa sendiri.",
    "Menilai proyek sendiri dengan rubrik: kriteria, bukti yang diperiksa, dan skor.",
  ],
  terms: [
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
      title: "Dari Capstone A ke Capstone B",
      html: `<p>Capstone A membangun gudang data TokoKita dengan SQL di mesin latihan. Capstone B memindahkan pekerjaan itu ke laptopmu dan membuatnya <b>end-to-end</b>: mencakup seluruh jalur data, dari sumber sampai tabel siap pakai, termasuk penjadwalan, pengujian, dan pemantauannya. Hasilnya satu repo GitHub publik bernama <code>tokokita-pipeline</code> yang bisa dijalankan orang lain.</p>
<p>Tidak ada alat baru di bab ini. Setiap bagian memakai alat dari bab sebelumnya, dan bab itu disebut supaya kamu bisa membacanya lagi. Model bintangnya sama dengan Capstone A. Yang baru adalah cara data sampai ke sana: diambil dari tiga sumber, disimpan mentah, dimuat bertahap, dijadwalkan Airflow, dan diuji otomatis di GitHub.</p>
<p>Bab ini berisi spesifikasi, bukan kode lengkap. Contoh berkas di bawah adalah kerangka yang kamu lengkapi sendiri. Perkiraan waktunya sekitar 10 jam kerja (asumsi saya, belum diukur); kerjakan per <b>milestone</b>, yaitu tahap kerja dengan hasil yang jelas, berurutan.</p>`,
    },
    {
      title: "Tujuh unsur dan di mana dipenuhi",
      html: `<p>Riset kursus terhadap 52 repo proyek data engineering menemukan bahwa tidak satu pun memiliki ketujuh unsur di bawah. Yang paling sering tidak ada adalah IaC (48 repo), pemodelan data (39 repo), dan CI (37 repo). Riset itu hanya memeriksa keberadaan berkas. Karena itu penilaian di akhir bab ini meminta bukti bahwa setiap unsur benar-benar berjalan.</p>
<div class="tw"><table class="t"><tr><th>Unsur</th><th>Dipenuhi oleh</th><th>Milestone</th><th>Bab</th></tr>
<tr><td>Orkestrasi</td><td><code>dags/tokokita_harian.py</code>, backfill Oktober 2025</td><td>M6</td><td>Airflow</td></tr>
<tr><td>Docker</td><td><code>docker-compose.yaml</code> + <code>Dockerfile</code>: Airflow dan database gudang dengan satu perintah</td><td>M1</td><td>Docker</td></tr>
<tr><td>Pemodelan</td><td><code>dbt/models</code>: staging, dimensi, fakta, mart</td><td>M4</td><td>model untuk BI, dbt</td></tr>
<tr><td>Tes</td><td><code>tests/test_*.py</code>, tes dbt, pemeriksaan data mentah</td><td>M5</td><td>pytest, uji kualitas</td></tr>
<tr><td>CI</td><td><code>.github/workflows/ci.yml</code>: pytest, dbt build, pemeriksaan Terraform</td><td>M8</td><td>GitHub Actions</td></tr>
<tr><td>IaC</td><td><code>infra/main.tf</code>: data lake Azure untuk versi cloud, diperiksa di CI</td><td>M8</td><td>Terraform</td></tr>
<tr><td>Dokumentasi</td><td>README, <code>docs/keputusan-desain.md</code>, description di dbt</td><td>M9</td><td>Capstone A, dbt</td></tr></table></div>
<p>Riset itu juga menyarankan tiga praktik tambahan: <b>load bertahap yang aman diulang</b> (M3), <b>backfill</b> (M6), dan <b>monitoring</b> (M7).</p>`,
    },
    {
      title: "Arsitektur",
      html: `<pre class="sql"><code>${esc(DIAGRAM)}</code></pre>
<p>Satu container PostgreSQL 18 bernama <code>gudang</code> berisi dua database. <code>tokokita</code> berperan sebagai <b>sistem sumber</b>: sistem tempat data pertama kali dicatat, yang hanya dibaca pipeline. <code>gudang</code> adalah tujuan. Menurut dokumentasi PostgreSQL, satu koneksi hanya bisa mengakses satu database. Akibatnya, query tidak bisa membaca <code>tokokita</code> dan menulis <code>gudang</code> sekaligus. Data harus benar-benar diambil lalu dimuat oleh Python, seperti pipeline sungguhan.</p>
<p>Setiap lapisan mengikuti bab sebelumnya: berkas mentah dan tabel bantu dari bab pipeline Python, lapisan staging dan marts dari bab dbt, isi model dari Capstone A, dan <code>ops.pipeline_runs</code> dari bab monitoring.</p>`,
    },
    {
      title: "Tiga sumber data",
      html: `<p><b>1. Database aplikasi.</b> <code>scripts/siapkan_sumber.py</code> mengunduh <code>tokokita-postgres.sql</code> (berkas yang sama dengan bab PostgreSQL di laptop) dan memuatnya ke database <code>tokokita</code> dengan psycopg, driver PostgreSQL dari bab pipeline Python.</p>
<p>Pipeline harian mengambil pesanan dengan <code>updated_at</code> di dalam data interval, bukan menurut <code>order_ts</code>. Run 30 Oktober 2025 mengambil 32 pesanan, dan 29 di antaranya dipesan sebelum tanggal itu: yang berubah adalah statusnya. Isi pesanan ikut diambil untuk setiap pesanan itu. Pembayaran diambil menurut <code>paid_ts</code>. Kamus data tidak menyebut kolom waktu perubahan di <code>app.payments</code>, jadi perubahan status pembayaran sesudah <code>paid_ts</code> tidak tertangkap. Catat ini di dokumen keputusan desain. Tabel master (pelanggan, produk, kategori, kota, potret pelanggan) kecil, jadi dimuat ulang penuh setiap run.</p>
<p><b>Muatan awal</b> adalah pemuatan pertama yang mengambil seluruh data lama sekaligus. <code>muat_awal.py</code> memuat pesanan dengan <code>updated_at</code> sebelum 1 Oktober 2025: 11.359 pesanan dan 27.011 baris isi pesanan. Oktober (648 pesanan, 1.484 baris isi pesanan) masuk lewat backfill di M6, sehingga jumlahnya genap 12.007 dan 28.495.</p>
<p><b>2. Berkas.</b> Ekstrak susulan <code>orders_batch2.csv</code> dibuat dari tabel <code>raw.orders_batch2</code> dengan <code>\\copy</code>, perintah psql yang menurut dokumentasinya menjalankan COPY tetapi berkasnya dibaca atau ditulis oleh psql, bukan oleh server. Berkas itu diletakkan di <code>data/inbox/</code> (kotak masuk, folder tempat berkas kiriman diletakkan) seolah dikirim tim aplikasi. Selanjutnya pipeline hanya membaca berkas itu, bukan tabelnya. Isinya 365 baris: 290 pesanan baru dan 75 koreksi status untuk pesanan yang berubah di Oktober. Setelah backfill Oktober selesai, <code>raw.orders</code> berisi 12.297 pesanan.</p>
<p><b>3. API.</b> Endpoint <i>List workflow runs for a repository</i> di API REST GitHub (bab API) berisi riwayat run CI repomu sendiri. Menurut dokumentasi GitHub, siapa pun yang punya hak baca repo bisa memakainya. <code>per_page</code> paling banyak 100, dan respons berisi <code>total_count</code> serta list <code>workflow_runs</code> dengan <code>id</code>, <code>status</code>, <code>conclusion</code>, dan <code>created_at</code>. Pilihan <code>created</code> memakai format tanggal pencarian GitHub, misalnya <code>&gt;=2026-11-20</code>. Dengan filter, endpoint ini mengembalikan paling banyak 1.000 hasil. Watermark-nya <code>created_at</code> terbesar yang sudah dimuat, disimpan di gudang. Kamu juga boleh memilih endpoint publik lain dari bab API, asal paginasi, retry, dan penyimpanan mentahnya tetap ada.</p>`,
      examples: [
        { lang: "file", filename: "scripts/siapkan_sumber.py", code: SIAPKAN, note: "Aman dijalankan berulang: berkas yang sudah diunduh, database yang sudah ada, dan sumber yang sudah dimuat dilewati. Password dibaca dari variabel lingkungan GUDANG_PASSWORD. Menurut dokumentasi psycopg, blok <code>with psycopg.connect(...)</code> melakukan commit di akhir blok dan rollback kalau ada error, dan tanpa parameter banyak perintah boleh dikirim dalam satu <code>execute()</code>. Pengecualiannya <code>CREATE DATABASE</code>, yang harus dijalankan sendiri, sehingga koneksinya memakai <code>autocommit=True</code>. <code>%s</code> adalah tempat parameter yang diisi psycopg." },
        { lang: "shell", code: `docker compose exec gudang psql -U postgres -d tokokita -c "\\copy raw.orders_batch2 to '/tmp/orders_batch2.csv' with (format csv, header)"
New-Item -ItemType Directory -Path data\\inbox -Force
docker compose cp gudang:/tmp/orders_batch2.csv data\\inbox\\orders_batch2.csv
(Get-Content data\\inbox\\orders_batch2.csv).Count`, note: "psql mencetak <code>COPY 365</code>. Berkas ditulis di dalam container, lalu disalin ke laptop dengan <code>docker compose cp</code>, yang menurut dokumentasi Docker menyalin berkas antara container layanan dan sistem berkas lokal. Cara ini menghindari operator <code>&gt;</code> PowerShell 5.1 yang menulis UTF-16. Baris terakhir menghitung 366 baris: satu judul kolom dan 365 data." },
      ],
    },
    {
      title: "Struktur repo dan lingkungan Docker",
      html: `<pre class="sql"><code>${esc(TREE)}</code></pre>
<p>Kode pipeline diletakkan sebagai paket di folder <code>dags</code>. Menurut dokumentasi Airflow, folder <code>dags</code>, <code>config</code>, dan <code>plugins</code> otomatis ditambahkan ke <code>sys.path</code> (daftar folder tempat Python mencari modul), dan contoh susunan paketnya memang di dalam <code>dags</code>. Di laptop dan CI, <code>pythonpath = dags</code> di <code>pytest.ini</code> membuat pytest menemukan paket yang sama. Menurut dokumentasi pytest, folder di opsi ini ditambahkan ke awal <code>sys.path</code>.</p>
<p>Mulai dari <code>docker-compose.yaml</code> resmi Airflow 3.4.0 (bab Airflow), lalu ubah lima bagian seperti di bawah. Untuk menambah paket, dokumentasi Airflow menyarankan image sendiri dengan <code>Dockerfile</code>, bukan <code>_PIP_ADDITIONAL_REQUIREMENTS</code> yang menurut komentar di berkas itu hanya untuk pemeriksaan cepat. Container Airflow menghubungi database di <code>gudang:5432</code>, karena menurut dokumentasi Docker layanan dalam satu proyek Compose saling terhubung lewat nama layanan dan port container. Dari laptop, alamatnya <code>localhost:5433</code>.</p>
<p>Berkas resmi itu meneruskan isi <code>.env</code> ke container Airflow, sehingga task bisa membaca <code>GUDANG_PASSWORD</code>. Tulisan <code>\${GUDANG_PASSWORD:?…}</code> membuat Compose berhenti dengan pesan itu kalau variabelnya kosong.</p>`,
      examples: [
        { lang: "file", filename: "docker-compose.yaml (perubahan)", code: COMPOSE_CHANGES, note: "Bukan berkas utuh: lima perubahan pada berkas resmi. Port 5433 di laptop dipakai supaya tidak bentrok dengan container pg18 dari bab PostgreSQL di laptop. Container tf-pg dari bab Terraform juga memakai port 5433, jadi hapus dulu dengan <code>terraform destroy</code> di folder latihannya kalau masih berjalan. Healthcheck mengikuti pola layanan postgres di berkas resmi itu." },
        { lang: "file", filename: "Dockerfile", code: DOCKERFILE, note: "Isi sesuai dokumentasi Airflow. <code>apache-airflow</code> dipasang dengan versi yang sama dengan image, supaya pip tidak menaikkan atau menurunkan versi Airflow saat memasang paket lain. Bangun dengan <code>docker compose build</code>, atau tambahkan <code>--build</code> ke <code>docker compose up</code>." },
        { lang: "file", filename: "requirements.txt", code: REQUIREMENTS, note: "Dipakai image Airflow, laptop, dan CI. Menurut dokumentasi dbt, adapter PostgreSQL untuk dbt v1 dipasang dengan paket dbt-postgres." },
        { lang: "file", filename: ".env.example", code: ENV_EXAMPLE, note: "Salin menjadi <code>.env</code> lalu isi nilainya. Yang di-commit hanya <code>.env.example</code>." },
      ],
    },
    {
      title: "Aturan pipeline",
      html: `<p>Kode pipeline kamu tulis sendiri di <code>dags/tokokita/</code>. Delapan aturan ini yang diperiksa rubrik:</p>
<ol><li><b>Data interval setengah terbuka.</b> Task membaca <code>data_interval_start &lt;= updated_at &lt; data_interval_end</code>, bukan jam sekarang (bab Airflow). Waktu dikirim sebagai teks <code>YYYY-MM-DD HH:MM:SS</code>. Kolom waktu TokoKita tidak punya zona waktu, dan proyek ini menganggapnya UTC. Itu keputusan desain, tulis di dokumen.</li>
<li><b>Simpan mentah dulu.</b> Hasil ekstrak ditulis apa adanya ke <code>data/raw/&lt;sumber&gt;/tanggal=&lt;ds&gt;/</code> sebelum dimuat. Menjalankan ulang tanggal yang sama menimpa berkas yang sama.</li>
<li><b>Tabel bantu, lalu upsert.</b> pandas menulis ke tabel bantu dengan <code>if_exists="replace"</code>, lalu SQL upsert ke tabel raw di dalam satu transaksi <code>engine.begin()</code>. Jangan memakai <code>replace</code> pada tabel raw: dbt membuat view di atasnya.</li>
<li><b>Versi yang lebih baru menang.</b> Upsert pesanan memakai <code>where raw.orders.updated_at &lt; excluded.updated_at</code> (bab load bertahap). Tanpa syarat ini, backfill Oktober akan mengembalikan 75 pesanan yang sudah dikoreksi berkas susulan ke versi lamanya.</li>
<li><b>Sidik berkas.</b> Berkas inbox yang isinya sudah pernah diproses dilewati, walaupun namanya berbeda.</li>
<li><b>Watermark disimpan setelah data tertulis</b>, tidak pernah sebelumnya (bab pipeline Python).</li>
<li><b>Satu baris catatan per task per run</b> di <code>ops.pipeline_runs</code>, termasuk run yang gagal, ditambah log ke berkas dengan modul <code>logging</code> (bab kode yang rapi).</li>
<li><b>Berhenti kalau data buruk.</b> <code>uji_raw</code> melempar exception kalau pemeriksaan gagal, sehingga <code>dbt_build</code> tidak jalan (bab uji kualitas).</li></ol>`,
      examples: [
        { lang: "file", filename: "dags/tokokita/ingest.py (sebagian)", code: INGEST, note: "Contoh aturan 1–4 untuk pesanan. Menurut dokumentasi pandas, <code>params</code> lebih dianjurkan daripada menyambung teks query, dan <code>to_sql</code> menerima koneksi SQLAlchemy yang sedang berada dalam transaksi tanpa melakukan commit sendiri. Menurut dokumentasi SQLAlchemy, <code>engine.begin()</code> melakukan commit di akhir blok dan rollback kalau ada error. <code>muat_pesanan</code> memanggil fungsi ini, lalu fungsi serupa untuk isi pesanan (delete-insert per <code>order_id</code>) dan pembayaran (upsert per <code>payment_id</code>)." },
        { lang: "file", filename: "sql/ops.sql", code: OPS_SQL, note: "Jalankan sekali di database gudang. Fungsi <code>monitor.jalankan</code> buatanmu mencatat waktu mulai, memanggil fungsi task, lalu menulis status success dan jumlah baris, atau status failed dan pesan error lalu melempar ulang error-nya." },
        { lang: "file", filename: "dags/tokokita_harian.py", code: DAG, note: "Logika ada di paket <code>tokokita</code>, sehingga bisa diuji pytest tanpa Airflow. <code>max_active_runs=1</code> membuat backfill berjalan satu tanggal demi satu tanggal. Bentuk <code>[a, b] &gt;&gt; c</code> tercantum di dokumentasi dependensi task Airflow." },
      ],
    },
    {
      title: "Model bintang dengan dbt",
      html: `<p>Ubah setiap langkah Capstone A menjadi model dbt di database <code>gudang</code>: <code>source('raw', …)</code> di staging, lalu <code>dim_date</code>, <code>dim_product</code> (SCD tipe 1), <code>dim_customer</code> (SCD tipe 2 dari potret pelanggan), <code>fct_order_line</code>, <code>fct_payment</code>, dan <code>mart_sales_monthly</code>. Tambahkan <code>fct_orders</code> dari bab dbt, satu baris per pesanan dengan status terbaru, supaya koreksi dari berkas susulan terlihat.</p>
<p>Tes minimal: <code>unique</code> dan <code>not_null</code> pada setiap kunci, <code>accepted_values</code> untuk status, channel, dan cara bayar menurut kamus data, <code>relationships</code> dari fakta ke dimensi, serta tes rekonsiliasi: total <code>net_amount</code> fakta harus sama dengan total di <code>raw.order_items</code>. Sesudah berkas susulan masuk, 290 pesanan baru belum punya isi pesanan. Tulis tes singular untuk itu dengan <code>{{ config(severity = 'warn') }}</code>. Menurut dokumentasi dbt, tes seperti ini hanya memberi peringatan, tidak menggagalkan run. Jelaskan temuan ini di README.</p>
<p>Simpan <code>profiles.yml</code> di folder <code>dbt</code>, tanpa password, dan jalankan <code>dbt build --profiles-dir .</code>.</p>`,
      examples: [
        { lang: "file", filename: "dbt/profiles.yml", code: PROFILES, note: "Menurut dokumentasi dbt, <code>--profiles-dir</code> ada di urutan pertama pencarian <code>profiles.yml</code>. Argumen kedua <code>env_var</code> adalah nilai bawaan, seluruh teks Jinja harus diberi tanda kutip, dan nilai variabel lingkungan selalu teks, sehingga port diubah menjadi angka dengan <code>as_number</code>. Di container Airflow nilainya <code>gudang</code> dan 5432; di laptop dan CI <code>localhost</code> dan 5433." },
      ],
    },
    {
      title: "CI dan IaC",
      html: `<p>Workflow CI menjalankan tiga hal di setiap push. Pertama, unit test. Kedua, <code>dbt build</code> pada data TokoKita sungguhan di service container (bab GitHub Actions): skrip yang sama dengan di laptop menyiapkan sumber, lalu <code>muat_awal.py --sampai 2025-11-01</code> memuat semua pesanan. Ketiga, pemeriksaan Terraform.</p>
<p>Untuk IaC, salin contoh akun penyimpanan Azure dengan hierarchical namespace dari bab Terraform ke <code>infra/</code>. Itulah data lake untuk versi cloud proyekmu. CI hanya menjalankan <code>terraform fmt -check</code>, <code>terraform init -backend=false</code>, dan <code>terraform validate</code>. Menurut dokumentasi Terraform, validate memeriksa apakah konfigurasi sah dan konsisten tanpa menghubungi layanan jarak jauh, jadi tidak butuh akun Azure. <code>terraform apply</code> tidak wajib, karena butuh langganan Azure dan bisa menimbulkan biaya. Kalau kamu menjalankannya, simpan keluaran <code>plan</code> sebagai bukti dan jalankan <code>destroy</code> sesudahnya.</p>`,
      examples: [
        { lang: "file", filename: ".github/workflows/ci.yml", code: CI, note: "Buat secret GUDANG_PASSWORD di Settings repo. Versi action untuk checkout dan setup-python mengikuti bab GitHub Actions. <code>hashicorp/setup-terraform@v4</code> mengikuti README repo action milik HashiCorp. <code>working-directory</code> menentukan folder tempat perintah dijalankan, dan <code>env</code> di tingkat job berlaku untuk semua langkah." },
      ],
    },
    {
      title: "Milestone dan definisi selesai",
      html: `<p><b>Definisi selesai</b> adalah daftar bukti yang harus ada sebelum satu tahap dianggap selesai. Commit setiap milestone dengan pesan berbahasa Inggris (bab Git), lalu kerjakan soal <code>paste</code>-nya.</p>
<div class="tw"><table class="t"><tr><th>Milestone</th><th>Isi</th><th>Selesai kalau</th></tr>
<tr><td>M0 Repo</td><td>struktur folder, <code>.gitignore</code>, <code>.env.example</code>, README kerangka</td><td><code>git ls-files</code> (daftar berkas yang dicatat Git) memuat <code>.env.example</code>, tidak memuat <code>.env</code></td></tr>
<tr><td>M1 Docker</td><td>perubahan compose, Dockerfile, <code>siapkan_sumber.py</code></td><td>layanan gudang dan Airflow <code>(healthy)</code>; <code>app.orders</code> di database tokokita 12.007</td></tr>
<tr><td>M2 Berkas inbox</td><td>ekspor <code>\\copy</code> ke <code>data/inbox</code></td><td><code>COPY 365</code>, berkas 366 baris</td></tr>
<tr><td>M3 Ingest</td><td><code>ingest.py</code>, <code>api.py</code>, <code>muat_awal.py</code>, <code>ops.sql</code></td><td>muatan awal 11.359 pesanan; inbox menambah 365 baris; menjalankan ulang tidak mengubah jumlah</td></tr>
<tr><td>M4 dbt</td><td>model bintang dan tes</td><td><code>dbt build</code>: ERROR=0, SKIP=0; total fakta sama dengan sumber</td></tr>
<tr><td>M5 Tes Python</td><td>unit test untuk sidik, upsert, watermark, pemeriksaan</td><td><code>py -m pytest -q</code> lulus semua</td></tr>
<tr><td>M6 Airflow</td><td>DAG, lalu backfill 1–31 Oktober 2025</td><td>31 tanggal punya run success; <code>raw.orders</code> 12.297; backfill kedua tidak mengubah jumlah</td></tr>
<tr><td>M7 Monitoring</td><td>query gagal, kosong, terlambat dan tanggal tanpa run dari <code>ops.pipeline_runs</code></td><td>query menampilkan run yang sengaja kamu gagalkan</td></tr>
<tr><td>M8 CI dan IaC</td><td><code>ci.yml</code>, <code>infra/</code></td><td>run terakhir di tab Actions hijau untuk commit terbaru</td></tr>
<tr><td>M9 Dokumentasi</td><td>README, keputusan desain, <code>dbt docs generate</code></td><td>orang lain bisa menjalankan proyek hanya dari README</td></tr></table></div>`,
    },
    {
      title: "Rubrik penilaian mandiri",
      html: `<p><b>Rubrik</b> adalah daftar kriteria penilaian beserta bukti yang diperiksa dan skor untuk setiap tingkat hasil. Skor 0 berarti tidak ada, 1 berarti ada tetapi buktinya belum lengkap, dan 2 berarti buktinya lengkap.</p>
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
<p>Skor maksimal 22. Saran saya: tunjukkan repo ke perekrut kalau skornya minimal 18 dan tidak ada kriteria bernilai 0.</p>`,
    },
    {
      title: "README dan keputusan desain",
      html: `<p>README memakai empat bagian berbahasa Inggris, karena repo ini dibaca perekrut luar negeri: <b>Problem</b> (masalah bisnis TokoKita, dua atau tiga kalimat), <b>Architecture</b> (diagram seperti di atas dan alat di setiap lapisan), <b>How to run</b> (perintah dari <code>git clone</code> sampai <code>dbt build</code>), dan <b>Results</b> (jumlah baris, hasil tes, backfill, dan temuan 290 pesanan tanpa isi). Tambahkan tabel tujuh unsur dengan tautan ke berkas buktinya.</p>
<p>Dokumen keputusan desain memakai format Capstone A: pilihan, alternatif, alasan, dan bukti. Minimal tulis: dua database dalam satu container, ekstrak menurut <code>updated_at</code>, zona waktu UTC, batas pembayaran tanpa kolom waktu perubahan, syarat "yang lebih baru menang", master dimuat penuh, dan Terraform yang hanya divalidasi.</p>`,
    },
    {
      title: "Opsi lanjutan: versi Microsoft Fabric",
      html: `<p>Kalau Capstone B sudah selesai, buat versi kedua di trial Fabric (bab Fabric untuk DP-700) untuk melatih materi ujian. Petanya:</p>
<ul><li>Berkas mentah ke folder <b>Files</b> di Lakehouse, tabel raw dan hasil ke <b>Tables</b> (bab Microsoft Fabric).</li>
<li>Ingest dan transformasi dengan notebook (pandas atau PySpark, bab Spark) atau Copy job dengan mode incremental copy.</li>
<li>Penjadwalan dengan pipeline Fabric, menggantikan Airflow.</li>
<li>dbt ke Warehouse dengan adapter dbt-fabric (bab dbt), atau T-SQL di Warehouse.</li>
<li>Workspace dihubungkan ke repo GitHub lewat Git integration, sehingga definisi item ikut tercatat.</li></ul>
<p>Tulis perbandingan kedua versi di README. Memilih antara pipeline dan notebook termasuk materi panduan ujian DP-700.</p>`,
    },
  ],
  tsql: [],
  summary: [
    "Capstone B adalah repo <code>tokokita-pipeline</code>: tiga sumber (database, berkas, API) → berkas mentah → raw di database gudang → model bintang dbt, dijadwalkan Airflow, diuji pytest dan dbt, dan diperiksa GitHub Actions.",
    "Ketujuh unsur riset (orkestrasi, Docker, pemodelan, tes, CI, IaC, dokumentasi) masing-masing punya berkas dan bukti yang berjalan, ditambah load bertahap yang aman diulang, backfill, dan monitoring.",
    "Ekstrak memakai data interval setengah terbuka atas <code>updated_at</code>. Hasilnya disimpan mentah, dimuat lewat tabel bantu, lalu di-upsert dengan syarat versi yang lebih baru menang.",
    "Muatan awal (11.359 pesanan) ditambah backfill Oktober (648) memberi 12.007 pesanan. Berkas susulan menambah 290 dan mengoreksi 75, sehingga hasilnya 12.297.",
    "Kerjakan per milestone M0–M9 dengan definisi selesai, lalu nilai dengan rubrik 11 kriteria (skor 0–2).",
  ],
  drills,
};
