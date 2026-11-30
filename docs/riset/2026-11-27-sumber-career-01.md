# Catatan sumber: career-01 (Capstone B: proyek portofolio end-to-end)

Dicek 30 November 2026. Context7 tidak dipakai (kuota habis; pemilik kursus menyetujui situs resmi). Situs airflow.apache.org menolak sambungan dari mesin penulis (ECONNREFUSED / timeout) selama penulisan, jadi dokumentasi Airflow dibaca dari sumber dokumentasinya di repo resmi Apache Airflow pada tag 3.4.0 (`raw.githubusercontent.com/apache/airflow/3.4.0/...`), yaitu teks yang sama yang diterbitkan di situs itu. Angka data TokoKita dihitung dengan `node tools/query.mjs` dan dengan menjalankan solusi soal di PGlite/Pyodide.

## Klaim tentang alat

| Klaim (ringkas) | URL resmi | Status |
|---|---|---|
| Satu koneksi PostgreSQL hanya bisa mengakses satu database; klien bisa membuka beberapa koneksi | https://www.postgresql.org/docs/18/manage-ag-overview.html | cocok |
| `\copy` menjalankan COPY tetapi berkas dibaca/ditulis psql, bukan server; sintaks `\copy (tabel) to 'berkas' with (...)`; seluruh sisa baris adalah argumen `\copy` (satu baris) | https://www.postgresql.org/docs/18/app-psql.html | cocok |
| psql mencetak `COPY 365` | dibuktikan dari jumlah baris `raw.orders_batch2` (365) dan bentuk tag COPY di https://www.postgresql.org/docs/18/sql-copy.html (Outputs: `COPY count`) | cocok |
| psycopg: blok `with connect()` commit di akhir, rollback kalau error, koneksi ditutup; `Connection.execute`; conninfo `key=value`; `%s` parameter; `fetchone()` | https://www.psycopg.org/psycopg3/docs/basic/usage.html | cocok |
| psycopg: banyak perintah dalam satu `execute()` boleh kalau tanpa parameter; `CREATE DATABASE` tidak bisa dalam batch dengan perintah lain | https://www.psycopg.org/psycopg3/docs/basic/from_pg2.html | cocok |
| GitHub REST "List workflow runs for a repository": siapa pun yang punya hak baca repo bisa memakai; `per_page` bawaan 30 maks 100; `page`; `created`; respons `total_count`, `workflow_runs` dengan `id`, `name`, `status`, `conclusion`, `created_at`, `updated_at`; maksimal 1.000 hasil per pencarian dengan filter | https://docs.github.com/en/rest/actions/workflow-runs?apiVersion=2022-11-28 | cocok |
| Halaman endpoint tidak menyebut pemakaian tanpa autentikasi secara eksplisit | (halaman yang sama) | ditulis ulang: bab menulis "siapa pun yang punya hak baca repo", bukan "tanpa token" |
| Format tanggal pencarian `>=YYYY-MM-DD`, ISO8601 | https://docs.github.com/en/search-github/getting-started-with-searching-on-github/understanding-the-search-syntax | cocok |
| `jobs.<job_id>.env` berlaku untuk semua langkah job; `steps[*].working-directory` menentukan folder perintah | https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax | cocok |
| Service container di localhost, checkout@v6 dan setup-python@v5, secrets | dari bab pipe-05 (catatan `2026-11-27-sumber-pipe-05.md`) | dirujuk |
| `hashicorp/setup-terraform@v4` (rilis terbaru v4.0.1, 12 Mei 2026) | https://github.com/hashicorp/setup-terraform (README dan halaman rilis, repo milik HashiCorp) | cocok |
| Tutorial HashiCorp "Automate Terraform with GitHub Actions" tidak memakai setup-terraform (memakai HCP Terraform) | https://developer.hashicorp.com/terraform/tutorials/automation/github-actions | tidak dipakai sebagai sumber langkah |
| `terraform validate` memeriksa konfigurasi sah dan konsisten, tidak menghubungi layanan jarak jauh, butuh folder yang sudah di-init, `terraform init -backend=false`, aman dijalankan otomatis di CI | https://developer.hashicorp.com/terraform/cli/commands/validate | cocok |
| `terraform fmt`, `.terraform.lock.hcl` di-commit, state tidak di-commit, keluaran `Success! The configuration is valid.`, contoh akun penyimpanan Azure dengan hierarchical namespace | dari bab adv-03 (catatan `2026-11-27-sumber-adv-03.md`) | dirujuk |
| Airflow Docker: menambah paket lewat image sendiri: komentari `image:`, buka komentar `build: .`, Dockerfile `FROM apache/airflow:<versi>` + `ADD requirements.txt .` + `RUN pip install apache-airflow==${AIRFLOW_VERSION} -r requirements.txt`; pasang versi Airflow yang sama supaya pip tidak menaikkan/menurunkan; `docker compose build` atau `--build` | https://airflow.apache.org/docs/apache-airflow/3.4.0/howto/docker-compose/index.html (dibaca dari https://raw.githubusercontent.com/apache/airflow/3.4.0/airflow-core/docs/howto/docker-compose/index.rst) | cocok |
| Berkas compose resmi: `_PIP_ADDITIONAL_REQUIREMENTS` hanya untuk pemeriksaan cepat; `env_file: ${ENV_FILE_PATH:-.env}` meneruskan .env ke container; volume dags/logs/config/plugins dengan `${AIRFLOW_PROJ_DIR:-.}`; `AIRFLOW__CORE__LOAD_EXAMPLES`; healthcheck postgres `pg_isready`; volume `postgres-db-volume` | https://raw.githubusercontent.com/apache/airflow/3.4.0/airflow-core/docs/howto/docker-compose/docker-compose.yaml | cocok |
| Airflow menambahkan folder dags, config, plugins ke `sys.path`; contoh susunan paket di folder dags; berkas `.py` di plugins diimpor otomatis (alasan tidak menaruh paket di plugins) | https://raw.githubusercontent.com/apache/airflow/3.4.0/airflow-core/docs/administration-and-deployment/modules_management.rst | cocok |
| Dependensi task `>>`; bentuk `[op1, op2] >> op3` tercantum di dokumentasi | https://raw.githubusercontent.com/apache/airflow/3.4.0/airflow-core/docs/core-concepts/dags.rst | cocok |
| `CronDataIntervalTimetable`, `max_active_runs`, `airflow backfill create`, `--reprocess-behavior`, `--dry-run`, BashOperator dari providers.standard | dari bab pipe-03 (catatan `2026-11-27-sumber-pipe-03.md`) | dirujuk |
| pytest ini option `pythonpath`: folder ditambahkan ke awal `sys.path`, relatif ke rootdir | https://docs.pytest.org/en/stable/reference/reference.html (bagian ini options) | cocok |
| Compose: satu jaringan bawaan; container saling terhubung lewat nama layanan; komunikasi antarlayanan memakai port container | https://docs.docker.com/compose/how-tos/networking/ | cocok |
| Compose membaca `.env` di folder proyek untuk interpolasi; `${VAR:?error}` berhenti dengan pesan kalau kosong | https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/ | cocok |
| `docker compose cp` menyalin berkas antara container layanan dan sistem berkas lokal | https://docs.docker.com/reference/cli/docker/compose/cp/ | cocok |
| Operator `>` PowerShell 5.1 menulis UTF-16LE | dari bab adv-03 | dirujuk |
| dbt v1: adapter Postgres dipasang dengan `python -m pip install dbt-postgres` | https://docs.getdbt.com/docs/core/connect-data-platform/postgres-setup | cocok |
| Halaman pemasangan pip dbt sekarang memuat `python -m pip install dbt` yang memasang dbt v2 | https://docs.getdbt.com/docs/core/pip-install | dipakai untuk keputusan: bab tidak menulis perintah pemasangan, hanya `dbt-postgres` di requirements.txt |
| dbt v1 mencari profiles.yml: `--profiles-dir`, `DBT_ENGINE_PROFILES_DIR`, `DBT_PROFILES_DIR`, folder kerja, `~/.dbt/` | https://docs.getdbt.com/docs/core/connect-data-platform/connection-profiles | cocok |
| `env_var` argumen kedua = nilai bawaan; nilai selalu teks; `as_number` untuk port; seluruh teks Jinja diberi tanda kutip | https://docs.getdbt.com/reference/dbt-jinja-functions/env_var | cocok |
| Tes singular dengan `{{ config(severity = 'warn') }}` hanya memberi peringatan, tidak error | https://docs.getdbt.com/reference/resource-configs/severity | cocok (halaman memakai sintaks config yang sama di contoh makro) |
| pandas `read_sql` `params` dianjurkan dibanding menyambung teks; contoh `text()` dengan `:nama`; `con` SQLAlchemy | https://pandas.pydata.org/docs/reference/api/pandas.read_sql.html | cocok (dokumen pandas 3.1.1) |
| pandas `to_sql` `schema`; koneksi SQLAlchemy yang sudah dalam transaksi tidak di-commit oleh to_sql; contoh `with engine.begin()` | https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_sql.html | cocok |
| SQLAlchemy `engine.begin()` commit di akhir blok, rollback kalau exception; `text()` | https://docs.sqlalchemy.org/en/20/core/connections.html | cocok |
| Image postgres: skrip `/docker-entrypoint-initdb.d` hanya jalan kalau data kosong | https://github.com/docker-library/docs/blob/master/postgres/content.md | dicek, tidak dipakai (database dibuat oleh skrip Python supaya sama di laptop dan CI) |
| Fabric: Lakehouse Files/Tables, Copy job incremental, pipeline vs notebook di study guide, dbt-fabric, Git integration dengan GitHub, trial | dari bab cloud-02, cloud-05, pipe-04 (catatan `sumber-cloud-02.md`, `sumber-cloud-05.md`, `sumber-pipe-04.md`; antara lain https://learn.microsoft.com/en-us/fabric/cicd/git-integration/intro-to-git-integration, https://learn.microsoft.com/en-us/fabric/data-warehouse/tutorial-setup-dbt) | dirujuk |
| Berkas `https://dojo-de.pages.dev/data/tokokita-postgres.sql` tersedia | dicek dengan curl: HTTP 200, 6.071.307 byte | cocok |

## Angka dari data TokoKita (dihitung)

| Angka | Cara hitung |
|---|---|
| 11.359 pesanan `updated_at` < 2025-10-01; 648 di Oktober; 0 sesudahnya; total 12.007; max 2025-10-31 23:20:33 | `count(*) filter (...)` di `app.orders` |
| Setiap tanggal 1–31 Oktober punya minimal satu pesanan berubah | generate_series + count, 0 tanggal kosong |
| 27.011 / 1.484 baris isi pesanan (pesanan lama / Oktober menurut updated_at pesanan), total 28.495 | join `app.order_items` ke `app.orders` |
| Run 30 Okt: 32 pesanan, 29 dipesan sebelum 30 Okt | `app.orders` interval 2025-10-30 |
| Run 31 Okt: 56 pesanan, 137 baris isi pesanan | interval 2025-10-31 |
| orders_batch2: 365 baris, 290 baru (order_id mulai 112008, semuanya tanpa isi pesanan), 75 koreksi (semuanya diubah di Oktober, 30 di antaranya pada 31 Oktober), semua updated_at ≥ watermark | query ke `raw.orders_batch2` |
| Setelah upsert: 12.297 pesanan, 334 returned, 290 tanpa isi | DISTINCT ON + verify soal build |
| Fakta: 28.495 baris, Rp 5.782.717.000 | dari Capstone A (dihitung ulang di bab itu) |
| Soal backfill: 12 Okt gagal, 25 Okt tidak ada run (data `ops.pipeline_runs` buatan; `rows_loaded` dihitung dari `app.orders`) | solusi soal 12 |

## Ditulis ulang / dihapus

- "Endpoint workflow runs bisa dipakai tanpa token": ditulis ulang menjadi "siapa pun yang punya hak baca repo bisa memakainya" (kalimat halaman resmi). Batas 60 permintaan/jam tanpa token tetap dirujuk ke bab API.
- Perintah pemasangan dbt tidak ditulis di bab (halaman pemasangan dbt berubah ke v2); requirements.txt memakai `dbt-postgres` sesuai halaman adapter v1.
- Perkiraan waktu 10 jam dan ambang skor 18 ditulis sebagai asumsi/saran penulis.
- Rencana awal memakai `host.docker.internal` untuk menghubungi database di laptop dari Airflow dihapus; dokumentasi Airflow menyebut konfigurasinya berbeda per platform. Diganti layanan `gudang` di proyek Compose yang sama.
