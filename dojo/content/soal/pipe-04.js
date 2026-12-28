// Soal bab pipe-04. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const STG = `create schema dbt_dev;
create view dbt_dev.stg_app__orders as
select order_id, customer_id, order_ts, order_ts::date as order_date,
       lower(trim(channel)) as channel, lower(trim(status)) as status,
       shipping_fee, voucher_code, updated_at
from app.orders;
create view dbt_dev.stg_app__order_items as
select order_id, line_no, product_id, qty, unit_price, discount,
       qty * unit_price as gross_amount,
       qty * unit_price - discount as net_amount
from app.order_items;`;

const FCT = `${STG}
create table dbt_dev.fct_orders as
with totals as (
  select order_id, count(*) as line_count, sum(qty) as item_qty, sum(net_amount) as net_amount
  from dbt_dev.stg_app__order_items
  group by order_id
)
select o.order_id, o.customer_id, o.order_date, o.channel, o.status,
       t.line_count, t.item_qty, t.net_amount, o.shipping_fee
from dbt_dev.stg_app__orders o
left join totals t on t.order_id = o.order_id;`;

// Keadaan sesudah run pertama orders_latest, lalu ekstrak susulan dimuat ke tabel pendaratan.
const LANDING = `create schema dbt_dev;
create table raw.orders_landing as
select order_id, customer_id, order_ts, channel, status, shipping_fee, voucher_code, updated_at
from app.orders;
create view dbt_dev.stg_raw__orders_landing as
select order_id, customer_id, order_ts, order_ts::date as order_date,
       lower(trim(channel)) as channel, lower(trim(status)) as status,
       shipping_fee, voucher_code, updated_at
from raw.orders_landing;
create table dbt_dev.orders_latest as
select order_id, customer_id, order_date, channel, status, updated_at
from dbt_dev.stg_raw__orders_landing;
insert into raw.orders_landing
select order_id, customer_id, order_ts, channel, status, shipping_fee, voucher_code, updated_at
from raw.orders_batch2;`;

export const drills = [
    {
      id: "pipe-04-01", kind: "choice",
      prompt: "Kamu ingin memakai dbt dengan PostgreSQL di laptop. Perintah mana yang dipakai di lingkungan virtual yang sudah aktif?",
      options: [
        "<code>python -m pip install dbt</code>",
        "<code>python -m pip install dbt-postgres</code>",
        "<code>python -m pip install postgres</code>",
        "Tidak perlu memasang apa pun; dbt sudah ada di image <code>postgres:18</code>",
      ],
      answer: 1,
      why: "Menurut dokumentasi dbt, memasang adapter dbt-postgres otomatis ikut memasang dbt-core. Paket dbt memasang dbt v2, yang daftar platformnya belum memuat Postgres, dan tidak boleh dipasang di lingkungan yang sama dengan dbt Core. Image postgres:18 hanya berisi server PostgreSQL dan psql.",
      hint: "Untuk dbt Core, yang dipasang adalah adapter untuk database tujuanmu.",
    },
    {
      id: "pipe-04-02", kind: "paste",
      prompt: "Buat folder proyek dan lingkungan virtual, pasang dbt-postgres, lalu tempel keluaran <code>dbt --version</code>.",
      command: String.raw`mkdir $HOME\tokokita_dbt
cd $HOME\tokokita_dbt
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install dbt-postgres
dbt --version`,
      expect: String.raw`installed:\s*1\.\d+\.\d+[\s\S]*postgres:\s*1\.\d+`,
      sampleOutput: `Core:
  - installed: 1.12.7
  - latest:    1.12.7 - Up to date!

Plugins:
  - postgres: 1.11.0 - Up to date!`,
      why: "Bagian Core menampilkan versi dbt Core yang terpasang (1.x berarti v1), dan bagian Plugins menampilkan adapter postgres. Nomor versimu bisa lebih baru. Kalau yang tampil hanya satu baris seperti dbt 2.0.1, yang terpasang adalah dbt v2: hapus folder .venv lalu ulangi dengan dbt-postgres.",
      hint: "Kalau Activate.ps1 ditolak, jalankan Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser sekali, lalu ulangi. Kalau pip gagal di Python 3.14, buat .venv dengan py -V:3.13 -m venv .venv.",
    },
    {
      id: "pipe-04-03", kind: "paste",
      prompt: "Simpan <code>dbt_project.yml</code> di folder proyek dan <code>profiles.yml</code> di <code>$HOME\\.dbt</code> seperti contoh bab. Nyalakan container, isi password, lalu tempel keluaran <code>dbt debug</code>.",
      command: String.raw`docker start pg18
$env:DBT_PG_PASSWORD = "contoh-pg-laptop"
cd $HOME\tokokita_dbt
dbt debug`,
      expect: String.raw`Connection test: \[OK connection ok\][\s\S]*All checks passed!`,
      sampleOutput: String.raw`pg18
10:12:01  Running with dbt=1.12.7
10:12:01  dbt version: 1.12.7
10:12:01  python version: 3.14.0
10:12:01  python path: C:\Users\kamu\tokokita_dbt\.venv\Scripts\python.exe
10:12:01  os info: Windows-11-10.0.26200-SP0
10:12:01  Using profiles dir at C:\Users\kamu\.dbt
10:12:01  Using profiles.yml file at C:\Users\kamu\.dbt\profiles.yml
10:12:01  Using dbt_project.yml file at C:\Users\kamu\tokokita_dbt\dbt_project.yml
10:12:01  adapter type: postgres
10:12:01  adapter version: 1.11.0
10:12:02  Configuration:
10:12:02    profiles.yml file [OK found and valid]
10:12:02    dbt_project.yml file [OK found and valid]
10:12:02  Required dependencies:
10:12:02   - git [OK found]

10:12:02  Connection:
10:12:02    host: localhost
10:12:02    port: 5432
10:12:02    user: postgres
10:12:02    database: tokokita
10:12:02    schema: dbt_dev
10:12:02    connect_timeout: 10
10:12:02  Registered adapter: postgres=1.11.0
10:12:02    Connection test: [OK connection ok]

10:12:02  All checks passed!`,
      why: "dbt debug memeriksa kedua berkas YAML (OK found and valid), program git, lalu mencoba terhubung ke database dengan target dev. OK connection ok berarti host, port, pengguna, password, dan nama database benar.",
      hint: "Kalau profiles.yml ERROR not found, periksa lokasinya dengan Get-ChildItem $HOME\\.dbt. Kalau koneksi gagal karena password, isi lagi $env:DBT_PG_PASSWORD di jendela PowerShell yang sama.",
    },
    {
      id: "pipe-04-04", kind: "sql",
      prompt: "Model <code>stg_app__orders</code> setelah <code>source()</code> diganti nama tabelnya: tulis SELECT dari <code>app.orders</code> dengan kolom <code>order_id</code>, <code>customer_id</code>, <code>order_ts</code>, <code>order_date</code> (tanggal dari <code>order_ts</code>), <code>channel</code> dan <code>status</code> (huruf kecil, tanpa spasi di ujung), <code>shipping_fee</code>, <code>voucher_code</code>, <code>updated_at</code>.",
      start: "select order_id,\n       \nfrom app.orders",
      solution: "select order_id,\n       customer_id,\n       order_ts,\n       order_ts::date as order_date,\n       lower(trim(channel)) as channel,\n       lower(trim(status)) as status,\n       shipping_fee,\n       voucher_code,\n       updated_at\nfrom app.orders",
      checkNames: true,
      why: "Model staging hanya memilih, mengganti nama, mengubah tipe, dan merapikan kolom dari satu tabel sumber, tanpa join dan agregasi. Hasilnya tetap 12.007 baris, satu per pesanan.",
      hint: "order_ts::date mengubah timestamp menjadi date. Bungkus trim dengan lower.",
    },
    {
      id: "pipe-04-05", kind: "sql",
      prompt: "Model <code>stg_app__order_items</code>: tulis SELECT dari <code>app.order_items</code> dengan kolom <code>order_id</code>, <code>line_no</code>, <code>product_id</code>, <code>qty</code>, <code>unit_price</code>, <code>discount</code>, <code>gross_amount</code> (qty × unit_price), dan <code>net_amount</code> (gross_amount dikurangi discount).",
      start: "select order_id, line_no, product_id, qty, unit_price, discount\nfrom app.order_items",
      solution: "select order_id, line_no, product_id, qty, unit_price, discount,\n       qty * unit_price as gross_amount,\n       qty * unit_price - discount as net_amount\nfrom app.order_items",
      checkNames: true,
      why: "Kolom turunan dihitung sekali di staging, sehingga semua model sesudahnya memakai rumus yang sama. Alias kolom yang dihitung tidak bisa dipakai lagi di SELECT yang sama, jadi net_amount menulis ulang qty * unit_price.",
      hint: "discount sudah dalam rupiah, bukan persen.",
    },
    {
      id: "pipe-04-06", kind: "sql",
      prompt: "Mesin latihan sudah menyiapkan view <code>dbt_dev.stg_app__order_items</code>. Tulis SELECT model <code>int_order_items_summed_to_orders</code>: satu baris per pesanan dengan kolom <code>order_id</code>, <code>line_count</code> (jumlah baris), <code>item_qty</code> (jumlah qty), dan <code>net_amount</code> (jumlah net_amount).",
      setup: STG,
      start: "select order_id\nfrom dbt_dev.stg_app__order_items",
      solution: "select order_id,\n       count(*) as line_count,\n       sum(qty) as item_qty,\n       sum(net_amount) as net_amount\nfrom dbt_dev.stg_app__order_items\ngroup by order_id",
      checkNames: true,
      why: "Model intermediate mengubah grain dari baris pesanan menjadi pesanan, sehingga fct_orders cukup melakukan satu join. Hasilnya 12.007 baris, sama dengan jumlah pesanan.",
      hint: "Kelompokkan per order_id.",
    },
    {
      id: "pipe-04-07", kind: "paste",
      prompt: "Simpan berkas source, kedua model staging, model intermediate, dan <code>fct_orders</code>. Jalankan <code>dbt run</code>, lalu hitung baris <code>dbt_dev.fct_orders</code>. Tempel seluruh keluarannya.",
      command: `dbt run
docker exec pg18 psql -U postgres -d tokokita -c "select count(*) from dbt_dev.fct_orders"`,
      expect: String.raw`(?=[\s\S]*OK created sql table model dbt_dev\.fct_orders)(?=[\s\S]*ERROR=0)(?=[\s\S]*^\s*12007\s*$)`,
      sampleOutput: `10:20:11  Running with dbt=1.12.7
10:20:11  Registered adapter: postgres=1.11.0
10:20:12  Found 4 models, 2 sources, 433 macros
10:20:12
10:20:12  Concurrency: 4 threads (target='dev')
10:20:12
10:20:12  1 of 3 START sql view model dbt_dev.stg_app__order_items ................. [RUN]
10:20:12  2 of 3 START sql view model dbt_dev.stg_app__orders ...................... [RUN]
10:20:12  1 of 3 OK created sql view model dbt_dev.stg_app__order_items ............ [CREATE VIEW in 0.09s]
10:20:12  2 of 3 OK created sql view model dbt_dev.stg_app__orders ................. [CREATE VIEW in 0.09s]
10:20:12  3 of 3 START sql table model dbt_dev.fct_orders .......................... [RUN]
10:20:13  3 of 3 OK created sql table model dbt_dev.fct_orders ..................... [SELECT 12007 in 0.31s]
10:20:13
10:20:13  Finished running 1 table model, 2 view models in 0 hours 0 minutes and 0.61 seconds (0.61s).
10:20:13
10:20:13  Completed successfully
10:20:13
10:20:13  Done. PASS=3 WARN=0 ERROR=0 SKIP=0 NO-OP=0 REUSED=0 TOTAL=3
 count
-------
 12007
(1 row)`,
      why: "dbt membangun kedua view staging dulu, baru fct_orders, karena fct_orders membaca keduanya lewat ref(). Model ephemeral int_order_items_summed_to_orders terhitung di Found 4 models tetapi tidak dibangun, jadi yang dijalankan 3. SELECT 12007 adalah balasan PostgreSQL untuk create table as.",
      hint: "Kalau muncul Compilation Error tentang model yang tidak ditemukan, periksa ejaan nama di ref() dan nama berkasnya, termasuk dua garis bawah.",
    },
    {
      id: "pipe-04-08", kind: "choice",
      prompt: "Mengikuti anjuran panduan struktur proyek dbt, materialisasi mana yang paling cocok untuk <code>int_order_items_summed_to_orders</code>, model yang hanya dibaca <code>fct_orders</code> dan tidak perlu di-query langsung?",
      options: ["table", "incremental", "ephemeral", "materialized_view"],
      answer: 2,
      why: "Dokumentasi dbt menganjurkan ephemeral untuk logika ringan di awal DAG yang dipakai satu atau dua model dan tidak perlu di-query langsung, dan panduan struktur menyebut ephemeral sebagai titik awal untuk model intermediate. Kodenya disisipkan sebagai CTE ke fct_orders, sehingga tidak ada objek tambahan di database.",
      hint: "Model mana yang tidak dibuat di database sama sekali?",
    },
    {
      id: "pipe-04-09", kind: "sql",
      prompt: "Seseorang memasang uji <code>not_null</code> di kolom <code>voucher_code</code> model <code>stg_app__orders</code>. Tulis SELECT yang dijalankan dbt untuk uji itu: semua kolom dari <code>dbt_dev.stg_app__orders</code> yang <code>voucher_code</code>-nya NULL.",
      setup: STG,
      start: "select *\nfrom dbt_dev.stg_app__orders",
      solution: "select *\nfrom dbt_dev.stg_app__orders\nwhere voucher_code is null",
      why: "Uji mengembalikan 9.967 baris, jadi dbt test melaporkan FAIL 9967. Kamus data menyebut voucher_code NULL kalau pesanan tidak memakai voucher, jadi yang salah adalah ujinya, bukan datanya. Pilih uji dari aturan di kamus data.",
      hint: "Uji not_null mencari baris pelanggar, yaitu baris yang kolomnya kosong.",
    },
    {
      id: "pipe-04-10", kind: "paste",
      prompt: "Simpan <code>_staging.yml</code> dan <code>_marts.yml</code> seperti di bagian ini, lalu jalankan semua uji. Tempel keluarannya.",
      command: "dbt test",
      expect: String.raw`PASS=8\s+WARN=0\s+ERROR=0`,
      sampleOutput: `10:25:40  Running with dbt=1.12.7
10:25:40  Registered adapter: postgres=1.11.0
10:25:41  Found 4 models, 8 data tests, 2 sources, 433 macros
10:25:41
10:25:41  Concurrency: 4 threads (target='dev')
10:25:41
10:25:41  1 of 8 START test accepted_values_stg_app__orders_channel__web__android__ios .... [RUN]
10:25:41  2 of 8 START test accepted_values_stg_app__orders_status__processing__shipped__completed__cancelled__returned  [RUN]
10:25:41  3 of 8 START test not_null_fct_orders_order_id .................................. [RUN]
10:25:41  4 of 8 START test not_null_stg_app__order_items_order_id ........................ [RUN]
10:25:41  1 of 8 PASS accepted_values_stg_app__orders_channel__web__android__ios .......... [PASS in 0.08s]
10:25:41  3 of 8 PASS not_null_fct_orders_order_id ........................................ [PASS in 0.07s]
10:25:41  5 of 8 START test not_null_stg_app__orders_order_id ............................. [RUN]
10:25:41  2 of 8 PASS accepted_values_stg_app__orders_status__processing__shipped__completed__cancelled__returned  [PASS in 0.09s]
10:25:41  6 of 8 START test relationships_stg_app__order_items_order_id__order_id__ref_stg_app__orders_  [RUN]
10:25:41  4 of 8 PASS not_null_stg_app__order_items_order_id .............................. [PASS in 0.09s]
10:25:41  7 of 8 START test unique_fct_orders_order_id .................................... [RUN]
10:25:41  5 of 8 PASS not_null_stg_app__orders_order_id ................................... [PASS in 0.06s]
10:25:41  8 of 8 START test unique_stg_app__orders_order_id ............................... [RUN]
10:25:41  7 of 8 PASS unique_fct_orders_order_id .......................................... [PASS in 0.06s]
10:25:41  6 of 8 PASS relationships_stg_app__order_items_order_id__order_id__ref_stg_app__orders_  [PASS in 0.11s]
10:25:41  8 of 8 PASS unique_stg_app__orders_order_id ..................................... [PASS in 0.07s]
10:25:41
10:25:41  Finished running 8 data tests in 0 hours 0 minutes and 0.42 seconds (0.42s).
10:25:41
10:25:41  Completed successfully
10:25:41
10:25:41  Done. PASS=8 WARN=0 ERROR=0 SKIP=0 NO-OP=0 REUSED=0 TOTAL=8`,
      why: "Delapan uji lulus: dua di order_id stg_app__orders, dua accepted_values, dua di order_id stg_app__order_items (not_null dan relationships), dan dua di fct_orders. Setiap uji adalah SELECT yang mencari baris pelanggar dan mengembalikan nol baris.",
      hint: "Kalau dbt melapor kesalahan YAML, periksa indentasi: setiap tingkat masuk dua spasi, dan tanda - sejajar dengan kunci di atasnya.",
    },
    {
      id: "pipe-04-11", kind: "choice",
      prompt: "Kapan <code>is_incremental()</code> bernilai benar?",
      options: [
        "Setiap kali model dijalankan dengan <code>dbt run</code>",
        "Hanya saat run pertama, ketika tabelnya belum ada",
        "Kalau tabelnya sudah ada dan perintahnya tanpa <code>--full-refresh</code>",
        "Kalau model memakai <code>unique_key</code> di pengaturannya",
      ],
      answer: 2,
      why: "Dokumentasi dbt menyebut tiga syarat: tabel model sudah ada di database, model diatur materialized='incremental', dan perintah tidak memakai --full-refresh. Di run pertama tabelnya belum ada, dan dengan --full-refresh dbt membangun ulang model seperti table, jadi filter di dalam is_incremental() tidak dipakai dan semua baris diproses. unique_key mengatur cara baris dimasukkan, bukan nilai is_incremental().",
      hint: "Bayangkan run pertama: tabel apa yang bisa dibaca {{ this }}?",
    },
    {
      id: "pipe-04-12", kind: "sql", level: "wawancara",
      prompt: "Keadaan sesudah run pertama <code>orders_latest</code> dan setelah ekstrak susulan dimuat ke <code>raw.orders_landing</code> sudah disiapkan mesin latihan. Tulis SELECT yang dijalankan dbt pada run incremental berikutnya, yaitu isi <code>orders_latest.sql</code> setelah <code>ref</code> dan <code>this</code> diganti: kolom <code>order_id</code>, <code>customer_id</code>, <code>order_date</code>, <code>channel</code>, <code>status</code>, <code>updated_at</code> dari <code>dbt_dev.stg_raw__orders_landing</code>, hanya baris dengan <code>updated_at</code> paling sedikit sama dengan nilai terbesar <code>updated_at</code> di <code>dbt_dev.orders_latest</code>.",
      setup: LANDING,
      start: "select order_id, customer_id, order_date, channel, status, updated_at\nfrom dbt_dev.stg_raw__orders_landing",
      solution: "select order_id, customer_id, order_date, channel, status, updated_at\nfrom dbt_dev.stg_raw__orders_landing\nwhere updated_at >= (select coalesce(max(updated_at), '1900-01-01') from dbt_dev.orders_latest)",
      why: "Watermark-nya 2025-10-31 23:20:33, waktu perubahan terbesar di tabel hasil run pertama. Hasilnya 366 baris: 365 baris ekstrak susulan ditambah 1 pesanan lama (112006) yang waktunya sama dengan watermark karena dipakai >=. Baris itu diganti dengan isi yang sama berkat unique_key, jadi tidak dobel.",
      hint: "Bagian di dalam {% if is_incremental() %} menjadi WHERE dengan subquery max(updated_at) dari tabel model itu sendiri.",
    },
    {
      id: "pipe-04-13", kind: "number",
      prompt: "<code>orders_latest</code> sudah dibangun sekali, lalu 365 baris ekstrak susulan dimuat ke <code>raw.orders_landing</code>. Keadaan itu sudah disiapkan. Model ini memakai <code>unique_key='order_id'</code> dan cara bawaan dbt-postgres <code>delete+insert</code>: baris lama yang <code>order_id</code>-nya ada di hasil SELECT incremental dihapus, lalu semua baris hasil SELECT dimasukkan. Berapa baris lama yang <b>dihapus</b> pada run kedua?",
      setup: LANDING,
      answerSql: "with baru as (\n  select order_id\n  from dbt_dev.stg_raw__orders_landing\n  where updated_at >= (select max(updated_at) from dbt_dev.orders_latest)\n)\nselect count(*) from dbt_dev.orders_latest where order_id in (select order_id from baru)",
      why: "Yang dihapus 76 baris: 75 pesanan yang statusnya berubah di ekstrak susulan, ditambah pesanan 112006 yang updated_at-nya tepat sama dengan watermark, karena syaratnya >=. Sesudah itu 366 baris dimasukkan, sehingga isinya 12.007 − 76 + 366 = 12.297, sama dengan jumlah order_id berbeda di tabel pendaratan.",
      hint: "Tulis dulu SELECT incremental-nya, lalu hitung baris orders_latest yang order_id-nya ada di hasil itu.",
    },
    {
      id: "pipe-04-14", kind: "paste",
      prompt: "Buat tabel pendaratan, tambahkan source <code>raw</code>, <code>stg_raw__orders_landing.sql</code>, dan <code>orders_latest.sql</code>. Jalankan run pertama, muat ekstrak susulan, jalankan run kedua untuk <code>orders_latest</code> saja, lalu hitung barisnya. Tempel keluaran dua perintah terakhir.",
      command: `docker exec pg18 psql -U postgres -d tokokita -c "create table raw.orders_landing as select order_id, customer_id, order_ts, channel, status, shipping_fee, voucher_code, updated_at from app.orders"
dbt run
docker exec pg18 psql -U postgres -d tokokita -c "insert into raw.orders_landing select * from raw.orders_batch2"
dbt run --select orders_latest
docker exec pg18 psql -U postgres -d tokokita -c "select count(*) from dbt_dev.orders_latest"`,
      expect: String.raw`(?=[\s\S]*OK created sql incremental model dbt_dev\.orders_latest)(?=[\s\S]*^\s*12297\s*$)`,
      sampleOutput: `10:41:05  Running with dbt=1.12.7
10:41:05  Registered adapter: postgres=1.11.0
10:41:06  Found 6 models, 8 data tests, 3 sources, 433 macros
10:41:06
10:41:06  Concurrency: 4 threads (target='dev')
10:41:06
10:41:06  1 of 1 START sql incremental model dbt_dev.orders_latest ................. [RUN]
10:41:06  1 of 1 OK created sql incremental model dbt_dev.orders_latest ............ [INSERT 0 366 in 0.18s]
10:41:06
10:41:06  Finished running 1 incremental model in 0 hours 0 minutes and 0.29 seconds (0.29s).
10:41:06
10:41:06  Completed successfully
10:41:06
10:41:06  Done. PASS=1 WARN=0 ERROR=0 SKIP=0 NO-OP=0 REUSED=0 TOTAL=1
 count
-------
 12297
(1 row)`,
      why: "Run kedua hanya memproses baris sejak watermark (366 baris), bukan 12.372 baris tabel pendaratan. delete+insert mengganti 76 baris lama, sehingga jumlahnya 12.297, sama dengan hasil MERGE di bab PostgreSQL di laptop. Kalau angkanya 12.373, unique_key belum diisi dan dbt hanya menambah baris (append).",
      hint: "Jalankan create table hanya sekali. Kalau insert dijalankan dua kali, tabel pendaratan berisi ekstrak susulan dobel; hapus dengan drop table raw.orders_landing lalu ulangi dari awal dengan dbt run --full-refresh.",
    },
    {
      id: "pipe-04-15", kind: "paste",
      prompt: "Tambahkan uji <code>orders_latest</code> ke <code>_marts.yml</code>, lalu jalankan seluruh proyek dengan <code>dbt build</code>. Tempel baris-baris terakhir keluarannya.",
      command: "dbt build",
      expect: String.raw`PASS=15\s+WARN=0\s+ERROR=0\s+SKIP=0`,
      sampleOutput: `10:50:31  Finished running 1 incremental model, 1 table model, 10 data tests, 3 view models in 0 hours 0 minutes and 1.12 seconds (1.12s).
10:50:31
10:50:31  Completed successfully
10:50:31
10:50:31  Done. PASS=15 WARN=0 ERROR=0 SKIP=0 NO-OP=0 REUSED=0 TOTAL=15`,
      why: "dbt build membangun 5 model (3 view, 1 table, 1 incremental; model ephemeral tidak dibangun) dan menjalankan 10 uji, masing-masing tepat setelah modelnya selesai. Tidak ada yang gagal, jadi tidak ada model yang di-SKIP.",
      hint: "Kalau total uji bukan 10, periksa apakah blok orders_latest sudah masuk _marts.yml dengan indentasi yang sama dengan fct_orders.",
    },
    {
      id: "pipe-04-16", kind: "sql",
      prompt: "Mesin latihan sudah menyiapkan tabel <code>dbt_dev.fct_orders</code> hasil <code>dbt run</code>. Tulis query laporan dari mart itu: per <code>channel</code>, jumlah pesanan berstatus <code>completed</code> sebagai <code>pesanan</code> dan jumlah <code>net_amount</code>-nya sebagai <code>net_amount</code>. Urutkan menurut <code>channel</code> (abjad).",
      setup: FCT,
      start: "select channel\nfrom dbt_dev.fct_orders",
      solution: "select channel,\n       count(*) as pesanan,\n       sum(net_amount) as net_amount\nfrom dbt_dev.fct_orders\nwhere status = 'completed'\ngroup by channel\norder by channel",
      ordered: true, checkNames: true,
      why: "Mart fct_orders sudah berisi satu baris per pesanan dengan total isi pesanannya, jadi laporan cukup membaca satu tabel tanpa join ke order_items. Ini alasan marts dibangun sebagai tabel: alat laporan membacanya berulang kali.",
      hint: "Saring status dulu, lalu kelompokkan per channel.",
    },
    {
      id: "pipe-04-17", kind: "paste",
      prompt: "Jalankan dua perintah di bawah. Yang pertama membuat dokumentasi proyek, yang kedua menampilkan nama berkas JSON di folder <code>target</code>. Tempel keluaran perintah kedua.",
      command: `dbt docs generate
Get-ChildItem target -Filter *.json -Name`,
      expect: String.raw`(?=[\s\S]*^catalog\.json\s*$)(?=[\s\S]*^manifest\.json\s*$)`,
      sampleOutput: `catalog.json
graph_summary.json
manifest.json
run_results.json
semantic_manifest.json`,
      why: "catalog.json berisi data dari katalog database (kolom dan tipe setiap tabel dan view), hasil query dbt docs generate ke database. manifest.json berisi seluruh proyek: model, uji, keterangan, dan SQL hasil kompilasi. dbt docs serve membaca keduanya untuk menampilkan situs dokumentasi di port 8080.",
      hint: "-Name membuat Get-ChildItem hanya mencetak nama berkas. Jalankan dari folder proyek.",
    },
    {
      id: "pipe-04-18", kind: "explain",
      prompt: "Jelaskan dengan kalimatmu sendiri perbedaan <code>dbt run</code>, <code>dbt test</code>, dan <code>dbt build</code>, dan kapan kamu memakai <code>dbt build</code>.",
      model: "dbt run hanya membangun model, sesuai urutan DAG dari ref() dan source(); uji tidak dijalankan. dbt test hanya menjalankan uji terhadap model dan source yang sudah ada di database, jadi model harus sudah dibangun sebelumnya. dbt build menggabungkan keduanya dalam urutan DAG: setiap model dibangun lalu langsung diuji, dan kalau ujinya gagal, model yang bergantung padanya dilewati (SKIP). Saya memakai dbt build untuk menjalankan seluruh proyek, misalnya jadwal harian, supaya data yang gagal uji di staging tidak ikut masuk ke marts. dbt run dan dbt test terpisah berguna saat mengembangkan satu model.",
      hint: "Pikirkan apa yang terjadi pada fct_orders kalau uji unique di stg_app__orders gagal, untuk masing-masing perintah.",
    },
    {
      id: "pipe-04-19", kind: "explain", level: "wawancara",
      prompt: "Pewawancara bertanya: \"Tabel incremental <code>orders_latest</code> tiba-tiba berisi pesanan dobel. Apa yang kamu periksa, dan bagaimana mencegahnya terulang?\"",
      model: "Pertama saya memastikan dobelnya dengan query group by order_id having count(*) > 1, dan melihat kapan baris dobel itu masuk dari updated_at. Lalu saya periksa konfigurasi model: apakah unique_key='order_id' diisi, karena tanpa unique_key dbt-postgres memakai append dan hanya menambah baris. Kalau unique_key ada, saya periksa apakah kolom kunci berisi NULL, dan apakah hasil SELECT incremental sendiri berisi order_id yang sama lebih dari sekali, misalnya ekstrak dimuat dua kali ke tabel pendaratan; dokumentasi dbt menyebut kunci yang tidak unik di data baru atau lama bisa membuat incremental gagal atau dobel. Saya juga periksa filter is_incremental(): watermark harus dari {{ this }}. Setelah sebabnya diperbaiki, saya bangun ulang dengan dbt run --full-refresh --select orders_latest. Untuk mencegahnya, saya pasang uji unique dan not_null di order_id dan menjalankan proyek dengan dbt build, sehingga dobel tertangkap sebelum model sesudahnya dibangun.",
      hint: "Mulai dari bukti di data, lalu konfigurasi unique_key, isi data baru, filter, perbaikan, dan uji pencegah.",
    },
    {
      id: "pipe-04-20", kind: "choice",
      prompt: "Di <code>fct_orders.sql</code>, rekanmu menulis <code>from dbt_dev.stg_app__orders</code>, bukan <code>{{ ref('stg_app__orders') }}</code>. Apa akibatnya?",
      options: [
        "Tidak ada bedanya; ref() hanya gaya penulisan",
        "Urutan pembangunannya bisa salah, dan modelnya terkunci ke skema dbt_dev",
        "dbt menolak semua model yang tidak memakai ref()",
        "fct_orders otomatis menjadi model ephemeral",
      ],
      answer: 1,
      why: "Menurut dokumentasi dbt, ref() dipakai untuk menyusun DAG yang menentukan urutan pembangunan, dan diganti nama objek di skema target yang sedang dipakai. Nama yang ditulis langsung tetap jalan, tetapi dbt tidak tahu fct_orders bergantung pada stg_app__orders, dan modelnya selalu membaca dbt_dev walaupun dijalankan dengan target lain.",
      hint: "Ingat dua fungsi ref() di bab ini.",
    },
    { id: "pipe-04-21", kind: "choice", prompt: "Daftar tiga nama channel disimpan di <code>seeds/channel_names.csv</code>. Perintah mana yang memuatnya menjadi tabel?",
      options: ["<code>dbt seed</code>", "<code>dbt run</code>", "<code>dbt test</code>", "<code>dbt compile</code>"], answer: 0,
      why: "dbt seed memuat berkas CSV. dbt run hanya membangun model, dbt test hanya menguji, dan dbt compile hanya menulis SQL jadi.",
      hint: "Nama perintahnya sama dengan nama fiturnya." },
    { id: "pipe-04-22", kind: "sql", prompt: "Tulis isi uji singular untuk aturan: tidak ada baris <code>app.order_items</code> yang <code>qty</code>-nya nol atau negatif. Uji lulus kalau hasilnya nol baris. Tampilkan <code>order_id</code> dan <code>line_no</code>.",
      expectEmpty: true,
      solution: "select order_id, line_no\nfrom app.order_items\nwhere qty <= 0",
      why: "Uji mencari pelanggar, jadi syaratnya kebalikan dari aturan. Di dbt, nama tabel diganti ref() atau source().",
      hint: "Pakai <code>where qty &lt;= 0</code>." },
    { id: "pipe-04-23", kind: "number", prompt: "Pemuatan data belum juga diperbaiki. Sekarang 2 November 2025 pukul 06:00, dan <code>max(updated_at)</code> di <code>app.orders</code> masih 31 Oktober 2025 pukul 23:20:33. Berapa umur data itu dalam jam, dibulatkan ke bawah?",
      answerSql: "select floor(extract(epoch from (timestamp '2025-11-02 06:00' - max(updated_at))) / 3600)::int from app.orders",
      why: "Dari 31 Oktober 23:20:33 sampai 2 November 06:00 ada 30 jam 39 menit. Batas error_after di halaman ini 24 jam, jadi <code>dbt source freshness</code> sekarang gagal, bukan lagi memberi peringatan.",
      hint: "Sampai 1 November pukul 23:20:33 sudah 24 jam. Tinggal sisanya sampai pukul 06:00." },
    { id: "pipe-04-24", kind: "choice", prompt: "Sumber tidak punya kolom waktu perubahan yang bisa dipercaya. Strategi snapshot mana yang dipakai?",
      options: ["<code>check</code>, dengan daftar <code>check_cols</code>", "<code>timestamp</code>, dengan kolom <code>updated_at</code>", "<code>append</code>, tanpa kunci unik", "Tidak perlu snapshot, cukup model view"], answer: 0,
      why: "Strategi check membandingkan isi kolom yang kamu sebutkan. timestamp butuh kolom waktu yang benar. View hanya membaca keadaan sekarang.",
      hint: "Apa yang dibandingkan kalau waktunya tidak bisa dipercaya?" },
    { id: "pipe-04-25", kind: "choice", prompt: "Di mana berkas <code>{% macro %}</code> disimpan secara bawaan?",
      options: ["Folder <code>macros</code>", "Folder <code>models</code>", "Folder <code>seeds</code>", "Folder <code>target</code>"], answer: 0,
      why: "dbt mencari macro di folder macros. models berisi SELECT, seeds berisi CSV, dan target berisi hasil kompilasi.",
      hint: "Namanya sama dengan fiturnya." },
    { id: "pipe-04-26", kind: "choice", prompt: "Perintah mana yang membangun <code>stg_app__orders</code> beserta semua model hilirnya, sekaligus mengujinya?",
      options: ["<code>dbt build --select stg_app__orders+</code>", "<code>dbt run --select +stg_app__orders</code>", "<code>dbt test --select stg_app__orders</code>", "<code>dbt compile --select stg_app__orders+</code>"], answer: 0,
      why: "Tanda + di belakang mengambil hilir, dan build menjalankan model serta ujinya. run tidak menguji, test tidak membangun, compile tidak menjalankan.",
      hint: "Tanda + di belakang berarti hilir." },
  ];
