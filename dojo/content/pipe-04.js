// Bagian 5, bab 4: Transformasi dengan dbt (tiket L04, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta dbt dicek ke docs.getdbt.com (versi 1.x) pada 27 Nov 2026; catatan sumber: docs/riset/2026-11-27-sumber-pipe-04.md.
// Contoh keluaran perintah disusun dari format pesan di kode sumber dbt-core 1.12 (repo resmi dbt-labs); angka TokoKita dihitung dengan query.

// View staging seperti hasil `dbt run`, supaya SQL hasil kompilasi bisa dijalankan di mesin latihan.
const STG = `create schema dbt_dev;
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

export default {
  id: "pipe-04",
  part: "pipeline",
  title: "Transformasi dengan dbt",
  minutes: 90,
  goals: [
    "Menjelaskan peran dbt sebagai langkah T dalam ELT: model berupa SELECT yang dibangun dbt menjadi view atau tabel.",
    "Memasang dbt Core dan adapter dbt-postgres di lingkungan virtual Python, lalu menghubungkannya ke PostgreSQL TokoKita di Docker.",
    "Menyusun proyek dbt: <code>dbt_project.yml</code>, <code>profiles.yml</code>, folder <code>models</code>, serta lapisan staging, intermediate, dan marts.",
    "Memakai <code>source()</code> dan <code>ref()</code> supaya dbt menyusun DAG ketergantungan antarmodel.",
    "Memilih materialisasi view, table, ephemeral, atau incremental, dan menulis filter <code>is_incremental()</code>.",
    "Menulis uji bawaan (unique, not_null, accepted_values, relationships), menjalankan <code>dbt test</code> dan <code>dbt build</code>, serta membuat dokumentasi dengan <code>dbt docs generate</code>.",
  ],
  terms: [
    { term: "model dbt", def: "Satu berkas <code>.sql</code> di folder <code>models</code> yang berisi satu SELECT. Nama model sama dengan nama berkasnya, dan dbt membangunnya menjadi view atau tabel di database." },
    { term: "source dbt", def: "Tabel yang dimuat ke database oleh proses lain, didaftarkan di berkas YAML di bawah kunci <code>sources:</code>, lalu dibaca model dengan <code>{{ source('nama_source', 'nama_tabel') }}</code>." },
    { term: "materialisasi", def: "Cara dbt menyimpan hasil model di database. Bawaan dbt: view, table, incremental, ephemeral, dan materialized view. Kalau tidak diatur, model menjadi view." },
    { term: "model incremental", def: "Model yang dibangun sebagai tabel. Run pertama memproses semua baris; run berikutnya hanya memproses baris yang lolos filter di dalam <code>is_incremental()</code>, lalu memasukkannya ke tabel yang sudah ada." },
    { term: "model ephemeral", def: "Model yang tidak dibuat di database. dbt menyisipkan kodenya sebagai CTE ke model yang memakainya." },
    { term: "jinja", def: "Bahasa templat yang dipakai dbt di dalam SQL. Bagian di antara <code>{{ }}</code> diganti nilai, dan bagian di antara <code>{% %}</code> berisi perintah seperti <code>if</code>." },
    { term: "lingkungan virtual", def: "<i>Virtual environment</i>: folder berisi Python dan paket-paket yang terpisah dari Python utama di laptop, sehingga paket satu proyek tidak bercampur dengan proyek lain. Dibuat dengan modul <code>venv</code>." },
    { term: "adapter dbt", def: "Paket tambahan yang membuat dbt bisa berbicara dengan satu jenis database, misalnya <code>dbt-postgres</code> untuk PostgreSQL atau <code>dbt-fabric</code> untuk Fabric Warehouse." },
    { term: "profiles.yml", def: "Berkas pengaturan koneksi dbt: alamat server, port, pengguna, password, database, dan skema tujuan. Berkas ini disimpan di luar repo karena berisi rahasia." },
    { term: "target dbt", def: "Satu set pengaturan koneksi di dalam profiles.yml, misalnya <code>dev</code> untuk pengembangan. Skema di target adalah tempat dbt membangun model." },
  ],
  introduces: [],
  sections: [
    {
      title: "Apa itu dbt",
      html: `<p><b>dbt</b> adalah alat untuk langkah <i>transform</i> (T) dalam ELT. Data sudah dimuat ke gudang data; dbt mengubahnya dengan SQL langsung di database, tanpa memindahkan data ke tempat lain. Dokumentasi dbt menyebutnya "the 'T' in ELT".</p>
<p>Unit kerja dbt adalah <b>model</b>: satu berkas <code>.sql</code> berisi satu SELECT. Saat <code>dbt run</code>, dbt membungkus SELECT itu dengan <code>create view as</code> atau <code>create table as</code>. dbt juga menentukan urutan pembangunan, menjalankan uji, dan menyusun dokumentasi.</p>
<p><b>Versi dbt.</b> Dokumentasi dbt kini membagi dbt menjadi dua generasi. <b>v2</b> ditulis dengan bahasa Rust dan menjadi bawaan kalau kamu memasang paket <code>dbt</code>. <b>v1</b>, yang juga disebut <b>dbt Core</b>, ditulis dengan Python dan dipasang lewat pip bersama satu <b>adapter</b> (paket penghubung ke satu jenis database). Halaman PostgreSQL di dokumentasi dbt berjudul "Connect Postgres to dbt v1", dan daftar platform dbt v2 di halaman <i>Supported data platforms</i> belum memuat Postgres (dicek 27 November 2026). Karena itu bab ini memakai dbt Core 1.12, versi v1 terbaru berstatus aktif menurut halaman versi dbt, dengan adapter <code>dbt-postgres</code>. Bahasa proyeknya (model, YAML, <code>ref</code>, uji) sama di kedua generasi.</p>`,
    },
    {
      title: "Memasang dbt Core dan dbt-postgres",
      html: `<p>dbt Core adalah paket Python. Pasang di <b>lingkungan virtual</b> (<i>virtual environment</i>): folder berisi Python dan paket-paket milik satu proyek, terpisah dari Python utama di laptop. Dokumentasi Python menamai folder ini <code>.venv</code> di dalam folder proyek, dan menyebut folder itu tidak dimasukkan ke Git karena bisa dihapus lalu dibuat ulang kapan saja.</p>
<ul><li><code>py -m venv .venv</code> membuat lingkungan virtual. Perintah ini sama dengan panduan Windows di dokumentasi dbt.</li>
<li><code>.venv\\Scripts\\Activate.ps1</code> mengaktifkannya di PowerShell. Setelah aktif, <code>python</code> menunjuk ke Python di dalam <code>.venv</code>. Kalau PowerShell menolak menjalankan skrip itu, dokumentasi Python memberi perintah <code>Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser</code>. <code>deactivate</code> mematikannya.</li>
<li><code>python -m pip install dbt-postgres</code> memasang adapter. Menurut dokumentasi dbt, memasang adapter otomatis ikut memasang <code>dbt-core</code>.</li></ul>
<p>Tabel kecocokan Python di dokumentasi dbt menyebut dbt 1.12 mendukung Python 3.14, versi yang kamu pasang di bab Python. Dokumentasi yang sama mengingatkan bahwa adapter dan pustaka pendukungnya tidak selalu cocok dengan Python terbaru. Kalau pemasangan gagal, buat lingkungan virtual dengan Python 3.13: <code>py install 3.13</code>, lalu <code>py -V:3.13 -m venv .venv</code>.</p>
<p>Kesalahan umum: <code>pip install dbt</code>. Perintah itu memasang dbt v2, bukan dbt Core. Dokumentasi dbt juga melarang memasang paket v2 dan dbt Core di lingkungan yang sama karena keduanya memakai perintah <code>dbt</code> yang sama.</p>`,
      examples: [
        { lang: "shell", code: String.raw`mkdir $HOME\tokokita_dbt
cd $HOME\tokokita_dbt
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install dbt-postgres
dbt --version`, note: "Setelah Activate.ps1, prompt PowerShell diawali (.venv). dbt --version menampilkan versi dbt Core di bagian Core dan versi adapter di bagian Plugins. Setiap kali membuka PowerShell baru, masuk ke folder proyek dan jalankan Activate.ps1 lagi." },
      ],
    },
    {
      title: "Proyek dbt dan dbt_project.yml",
      html: `<p><b>Proyek dbt</b> adalah folder yang berisi berkas <code>dbt_project.yml</code>. Menurut dokumentasinya, dari berkas inilah dbt tahu sebuah folder adalah proyek dbt. dbt mencarinya di folder kerja saat ini dan folder-folder di atasnya, jadi jalankan perintah dbt dari dalam folder proyek.</p>
<p>Isi terpenting:</p>
<ul><li><code>name</code>: nama proyek, huruf kecil dan garis bawah.</li>
<li><code>profile</code>: nama profil koneksi di <code>profiles.yml</code> (bagian berikutnya).</li>
<li><code>models:</code>: pengaturan model. Kunci di bawah nama proyek mengikuti nama subfolder di <code>models</code>, dan tanda <code>+</code> menandai pengaturan, misalnya <code>+materialized: table</code>. Pengaturan subfolder menimpa pengaturan di atasnya.</li></ul>
<p>Perintah <code>dbt init</code> bisa membuat kerangka proyek sambil menanyakan detail koneksi. Bab ini membuat berkasnya sendiri supaya setiap baris jelas asalnya.</p>
<pre>tokokita_dbt/
  dbt_project.yml
  .gitignore
  models/
    staging/        _sources.yml, _staging.yml, stg_app__orders.sql, stg_app__order_items.sql
    intermediate/   int_order_items_summed_to_orders.sql
    marts/          _marts.yml, fct_orders.sql
  target/           hasil kompilasi dan dokumentasi, dibuat dbt
  logs/             catatan jalannya dbt</pre>`,
      examples: [
        { lang: "file", filename: "dbt_project.yml", code: `name: tokokita_dbt
version: "1.0.0"
config-version: 2
profile: tokokita

model-paths: ["models"]

models:
  tokokita_dbt:
    staging:
      +materialized: view
    intermediate:
      +materialized: ephemeral
    marts:
      +materialized: table`, note: "Simpan di folder tokokita_dbt dengan editor teks, misalnya VS Code. Bentuk materialisasi per folder dijelaskan di bagian Materialisasi." },
        { lang: "file", filename: ".gitignore", code: `target/
dbt_packages/
logs/
.venv/`, note: "Pola yang sama dengan .gitignore buatan dbt init: hasil kompilasi, paket unduhan, dan log tidak masuk repo. Folder .venv juga dibuang dari repo." },
      ],
    },
    {
      title: "Lapisan staging, intermediate, dan marts",
      html: `<p>Panduan resmi dbt <i>How we structure our dbt projects</i> menganjurkan tiga lapisan di folder <code>models</code>, sebagai anjuran, bukan aturan yang dipaksakan alat:</p>
<ul><li><b>Staging</b>: satu model untuk setiap tabel sumber, dan hanya di lapisan inilah <code>source()</code> dipakai. Isinya mengganti nama kolom, mengubah tipe, perhitungan dasar, dan merapikan nilai. Panduan itu melarang join dan agregasi di sini, dan menganjurkan materialisasi view. Nama berkasnya <code>stg_[sumber]__[entitas]s</code>, dengan dua garis bawah di antara nama sumber dan entitas.</li>
<li><b>Intermediate</b>: langkah antara dengan tujuan jelas, misalnya mengubah grain atau menggabungkan beberapa model. Namanya memakai kata kerja, misalnya <code>int_orders_summed_to_customer</code>. Panduan itu menyebut ephemeral sebagai titik awal yang paling sederhana.</li>
<li><b>Marts</b>: entitas bisnis siap pakai pada grain yang jelas, misalnya satu baris per pesanan, dibangun sebagai tabel atau incremental.</li></ul>
<p>Pembagian ini mirip lapisan raw, staging, core, dan mart dari bab gudang data: staging dbt sama dengan staging, intermediate dan marts mengisi peran core dan mart.</p>`,
    },
    {
      title: "profiles.yml: koneksi ke PostgreSQL TokoKita",
      html: `<p><b>profiles.yml</b> menyimpan detail koneksi. Dokumentasi dbt menganjurkan lokasi <code>~/.dbt/profiles.yml</code> (di Windows <code>$HOME\\.dbt\\profiles.yml</code>), di luar folder proyek, supaya password tidak ikut ke repo. dbt Core juga mencari di folder kerja saat ini sebelum <code>~/.dbt/</code>.</p>
<p>Satu profil berisi satu atau beberapa <b>target</b>, misalnya <code>dev</code>. Nama profil harus sama dengan <code>profile</code> di <code>dbt_project.yml</code>. Isinya mengikuti container <code>pg18</code> dari bab PostgreSQL di laptop: host <code>localhost</code>, port 5432, pengguna <code>postgres</code>, database <code>tokokita</code>. <code>schema</code> adalah skema tempat dbt membangun semua model, di sini <code>dbt_dev</code>; dbt membuatnya kalau belum ada. <code>threads</code> adalah jumlah model yang boleh dibangun bersamaan.</p>
<p>Password tidak ditulis di berkas. Fungsi <code>env_var('DBT_PG_PASSWORD')</code> membaca variabel lingkungan; dokumentasi dbt meminta seluruh teks Jinja itu diberi tanda kutip. <b>Jinja</b> adalah bahasa templat dbt: <code>{{ }}</code> diganti nilai, dan <code>{% %}</code> berisi perintah seperti <code>if</code>.</p>
<p><code>dbt debug</code> memeriksa pemasangan, kedua berkas YAML, dan koneksi ke database. Baris <code>Connection test: [OK connection ok]</code> dan <code>All checks passed!</code> berarti dbt siap.</p>`,
      examples: [
        { lang: "file", filename: "profiles.yml", code: `tokokita:
  target: dev
  outputs:
    dev:
      type: postgres
      host: localhost
      port: 5432
      user: postgres
      password: "{{ env_var('DBT_PG_PASSWORD') }}"
      dbname: tokokita
      schema: dbt_dev
      threads: 4`, note: "Simpan di folder .dbt di folder pengguna Windows-mu, bukan di folder proyek. Folder itu dibuat dengan perintah di contoh berikut." },
        { lang: "shell", code: String.raw`docker start pg18
mkdir $HOME\.dbt
$env:DBT_PG_PASSWORD = "contoh-pg-laptop"
cd $HOME\tokokita_dbt
dbt debug`, note: "Password contoh dari bab PostgreSQL di laptop. Variabel $env: hanya berlaku di jendela PowerShell ini, jadi isi lagi setiap kali membuka PowerShell baru. Kalau mkdir melapor folder sudah ada, lanjutkan saja." },
      ],
    },
    {
      title: "source(): mendaftarkan tabel sumber",
      html: `<p><b>Source</b> adalah tabel yang dimuat proses lain, di sini skema <code>app</code>. Source didaftarkan di berkas YAML di bawah kunci <code>sources:</code>. Kalau <code>schema</code> tidak ditulis, dokumentasi dbt menyebut nama skemanya sama dengan <code>name</code>.</p>
<p>Model membaca source dengan <code>{{ source('app', 'orders') }}</code>. dbt mengganti teks itu dengan nama tabel lengkap, dan mencatat bahwa model ini bergantung pada tabel sumber tersebut.</p>
<p>Model staging di bawah meniru pola di panduan dbt: CTE pertama hanya mengambil source, CTE kedua merapikannya. <code>order_date</code>, <code>gross_amount</code>, dan <code>net_amount</code> dihitung sekali di sini, sama seperti di capstone. Saat ini <code>lower(trim(...))</code> tidak mengubah satu baris pun, karena semua <code>channel</code> dan <code>status</code> sudah huruf kecil tanpa spasi (hitungan: 0 dari 12.007 pesanan berbeda). Perapian tetap ditulis supaya kelompok baru tidak muncul kalau sumber berubah.</p>`,
      examples: [
        { lang: "file", filename: "models/staging/_sources.yml", code: `sources:
  - name: app
    description: Tabel aplikasi TokoKita yang dimuat ke skema app.
    tables:
      - name: orders
      - name: order_items`, note: "Nama berkas boleh apa saja asal berakhiran .yml dan berada di folder models. Garis bawah di depan membuatnya tampil paling atas di daftar berkas." },
        { lang: "file", filename: "models/staging/stg_app__orders.sql", code: `with source as (
    select * from {{ source('app', 'orders') }}
),

renamed as (
    select
        order_id,
        customer_id,
        order_ts,
        order_ts::date as order_date,
        lower(trim(channel)) as channel,
        lower(trim(status)) as status,
        shipping_fee,
        voucher_code,
        updated_at
    from source
)

select * from renamed`, note: "Tanpa titik koma di akhir: dbt membungkus SELECT ini sendiri." },
        { lang: "file", filename: "models/staging/stg_app__order_items.sql", code: `select
    order_id,
    line_no,
    product_id,
    qty,
    unit_price,
    discount,
    qty * unit_price as gross_amount,
    qty * unit_price - discount as net_amount
from {{ source('app', 'order_items') }}`, note: "Satu model staging untuk satu tabel sumber, tanpa join dan tanpa agregasi." },
        { sql: "select order_id, line_no, qty, unit_price, discount,\n       qty * unit_price as gross_amount,\n       qty * unit_price - discount as net_amount\nfrom app.order_items\nwhere order_id = 100001\norder by line_no;", note: "SELECT yang sama setelah source() diganti nama tabelnya. Pesanan 100001 punya dua baris tanpa potongan, jadi net_amount sama dengan gross_amount: 31.900 dan 296.900." },
      ],
    },
    {
      title: "ref() dan DAG ketergantungan",
      html: `<p>Model yang membaca model lain memakai <code>{{ ref('nama_model') }}</code>, bukan nama tabel. Menurut dokumentasi dbt, <code>ref</code> punya dua fungsi:</p>
<ul><li><b>Urutan.</b> Dari semua <code>ref</code> dan <code>source</code>, dbt menyusun DAG, graf ketergantungan berarah tanpa putaran yang kamu kenal dari bab Airflow. Model dibangun setelah semua model yang dibacanya selesai.</li>
<li><b>Lingkungan.</b> <code>ref</code> diganti nama objek di skema target yang sedang dipakai. Dengan target <code>dev</code>, <code>ref('stg_app__orders')</code> menjadi objek <code>stg_app__orders</code> di skema <code>dbt_dev</code>; dengan target produksi, di skema produksi.</li></ul>
<p>Kesalahan umum: menulis <code>from dbt_dev.stg_app__orders</code> langsung. Query tetap jalan, tetapi dbt tidak tahu ketergantungannya, sehingga urutan pembangunan bisa salah dan kode terkunci ke satu skema.</p>
<pre>source app.orders      → stg_app__orders ─────────────────────────────┐
source app.order_items → stg_app__order_items → int_order_items_summed_to_orders → fct_orders</pre>
<p><code>dbt compile</code> menulis SQL hasil penggantian ke folder <code>target/compiled</code> tanpa mengubah database. Buka berkas di sana untuk melihat SQL yang benar-benar dikirim.</p>`,
      examples: [
        { lang: "file", filename: "models/intermediate/int_order_items_summed_to_orders.sql", code: `select
    order_id,
    count(*) as line_count,
    sum(qty) as item_qty,
    sum(net_amount) as net_amount
from {{ ref('stg_app__order_items') }}
group by order_id`, note: "Mengubah grain dari satu baris per produk dalam pesanan menjadi satu baris per pesanan." },
        { lang: "file", filename: "models/marts/fct_orders.sql", code: `with orders as (
    select * from {{ ref('stg_app__orders') }}
),

order_totals as (
    select * from {{ ref('int_order_items_summed_to_orders') }}
)

select
    orders.order_id,
    orders.customer_id,
    orders.order_date,
    orders.channel,
    orders.status,
    order_totals.line_count,
    order_totals.item_qty,
    order_totals.net_amount,
    orders.shipping_fee
from orders
left join order_totals on order_totals.order_id = orders.order_id`, note: "Satu baris per pesanan. Semua 12.007 pesanan punya isi pesanan, jadi left join tidak menghasilkan baris tanpa total." },
        { setup: STG, sql: "with __dbt__cte__int_order_items_summed_to_orders as (\n    select order_id, count(*) as line_count, sum(qty) as item_qty, sum(net_amount) as net_amount\n    from dbt_dev.stg_app__order_items\n    group by order_id\n), orders as (\n    select * from dbt_dev.stg_app__orders\n), order_totals as (\n    select * from __dbt__cte__int_order_items_summed_to_orders\n)\nselect orders.order_id, orders.order_date, orders.channel, orders.status,\n       order_totals.line_count, order_totals.item_qty, order_totals.net_amount, orders.shipping_fee\nfrom orders\nleft join order_totals on order_totals.order_id = orders.order_id\norder by orders.order_id\nlimit 3;", note: "Kira-kira seperti ini SQL fct_orders setelah dikompilasi. Mesin latihan sudah menyiapkan view dbt_dev.stg_app__orders dan dbt_dev.stg_app__order_items. Model intermediate yang ephemeral disisipkan sebagai CTE berawalan __dbt__cte__. Pesanan 100001: 2 baris, net 328.800." },
      ],
    },
    {
      title: "Materialisasi",
      html: `<p><b>Materialisasi</b> adalah cara dbt menyimpan hasil model. Kalau tidak diatur, model menjadi view. Pengaturannya bisa di <code>dbt_project.yml</code> per folder, atau di model sendiri dengan blok <code>{{ config(materialized='table') }}</code> di baris pertama.</p>
<div class="tw"><table class="t"><tr><th>Materialisasi</th><th>Yang dibuat dbt</th><th>Anjuran dokumentasi dbt</th></tr>
<tr><td><code>view</code></td><td><code>create view as</code> di setiap run</td><td>Mulai dari sini. Cocok untuk perubahan ringan seperti mengganti nama atau tipe kolom.</td></tr>
<tr><td><code>table</code></td><td><code>create table as</code> di setiap run</td><td>Untuk model yang dibaca alat BI dan transformasi lambat yang dipakai banyak model.</td></tr>
<tr><td><code>incremental</code></td><td>tabel yang hanya ditambah baris baru atau berubah</td><td>Untuk data berbentuk kejadian, dan baru dipakai kalau run sudah terlalu lama.</td></tr>
<tr><td><code>ephemeral</code></td><td>tidak ada; kodenya disisipkan sebagai CTE</td><td>Untuk logika ringan yang dipakai satu atau dua model dan tidak perlu di-query langsung.</td></tr></table></div>
<p>Dokumentasi dbt juga menyebut materialisasi kelima, <code>materialized_view</code>, untuk materialized view dari bab view dan index.</p>
<p>Ingat: isi tabel baru berubah di <code>dbt run</code> berikutnya, dan model ephemeral tidak bisa di-query langsung.</p>`,
    },
    {
      title: "dbt run",
      html: `<p><code>dbt run</code> membangun semua model sesuai DAG. Contoh di dokumentasi dbt (untuk Redshift) menunjukkan caranya mengganti tabel lama: membangun tabel dengan nama sementara, mengganti nama, lalu menghapus cadangan lama, di dalam transaksi, sehingga pembaca tidak melihat objek setengah jadi.</p>
<p>Keluaran <code>dbt run</code> memuat satu baris <code>OK created</code> per model, diikuti jenis materialisasi dan nama lengkapnya, misalnya <code>sql view model dbt_dev.stg_app__orders</code>. Di dalam kurung siku ada balasan database: <code>CREATE VIEW</code> untuk view, dan <code>SELECT 12007</code> untuk tabel berisi 12.007 baris. Model ephemeral tidak muncul karena tidak dibuat. Baris terakhir <code>Done. PASS=3 ... ERROR=0</code> merangkum hasilnya.</p>
<p><code>--select</code> membatasi model yang dibangun, misalnya <code>dbt run --select fct_orders</code>.</p>`,
      examples: [
        { lang: "shell", code: String.raw`dbt run
docker exec pg18 psql -U postgres -d tokokita -c "\dt dbt_dev.*"
docker exec pg18 psql -U postgres -d tokokita -c "select count(*) from dbt_dev.fct_orders"`, note: "\\dt dbt_dev.* hanya menampilkan tabel fct_orders. Kedua model staging adalah view, jadi tidak tampil di \\dt (lihat dengan \\dv dbt_dev.*). Jumlah barisnya 12007." },
      ],
    },
    {
      title: "Uji data: tes bawaan dan dbt test",
      html: `<p>Di bab uji kualitas data kamu menulis uji sebagai query yang mencari baris pelanggar. dbt memakai pola yang sama. Menurut dokumentasinya, setiap uji adalah SELECT yang mengambil baris gagal, dan uji lulus kalau hasilnya nol baris. Empat uji bawaan dbt, yang dipasang di kolom lewat kunci <code>data_tests:</code> di berkas YAML:</p>
<ul><li><code>unique</code>: tidak ada nilai dobel.</li>
<li><code>not_null</code>: tidak ada NULL.</li>
<li><code>accepted_values</code>: hanya nilai di daftar <code>values</code>.</li>
<li><code>relationships</code>: setiap nilai ada di kolom <code>field</code> model lain (<code>to</code>), yaitu pemeriksaan orphan.</li></ul>
<p>Mulai dbt 1.10.5, nilai tambahan uji ditulis di bawah <code>arguments:</code>, seperti contoh. Dokumentasi juga menyebut kunci lama <code>tests:</code> masih diterima sebagai nama lain <code>data_tests:</code>.</p>
<p>Daftar nilai diambil dari kamus data: lima status dan tiga channel. Jangan memasang <code>not_null</code> di kolom yang memang boleh kosong. Kamus data menyebut <code>voucher_code</code> NULL kalau pesanan tanpa voucher; uji itu akan gagal dengan 9.967 baris.</p>
<p><code>dbt test</code> menjalankan semua uji. Nama uji dibentuk dari jenis uji, model, dan kolom, misalnya <code>unique_stg_app__orders_order_id</code>. Uji yang gagal ditandai <code>FAIL</code> diikuti jumlah baris gagalnya. Uji juga bisa dipasang di source.</p>`,
      examples: [
        { lang: "file", filename: "models/staging/_staging.yml", code: `models:
  - name: stg_app__orders
    description: Satu baris per pesanan dari app.orders, teks kode sudah dirapikan.
    columns:
      - name: order_id
        description: Nomor unik pesanan.
        data_tests:
          - unique
          - not_null
      - name: status
        description: Status terakhir pesanan.
        data_tests:
          - accepted_values:
              arguments:
                values: ['processing', 'shipped', 'completed', 'cancelled', 'returned']
      - name: channel
        data_tests:
          - accepted_values:
              arguments:
                values: ['web', 'android', 'ios']

  - name: stg_app__order_items
    description: Satu baris per produk di dalam satu pesanan, dengan gross_amount dan net_amount.
    columns:
      - name: order_id
        data_tests:
          - not_null
          - relationships:
              arguments:
                to: ref('stg_app__orders')
                field: order_id`, note: "Enam uji. Keterangan description dipakai di dokumentasi (bagian terakhir bab)." },
        { lang: "file", filename: "models/marts/_marts.yml", code: `models:
  - name: fct_orders
    description: Satu baris per pesanan dengan total isi pesanan. Dibaca laporan penjualan.
    columns:
      - name: order_id
        description: Nomor unik pesanan.
        data_tests:
          - unique
          - not_null
      - name: net_amount
        description: Jumlah qty x unit_price dikurangi discount untuk semua baris pesanan, dalam rupiah, tanpa ongkos kirim.`, note: "Dua uji lagi, jadi dbt test menjalankan 8 uji." },
        { setup: STG, expectEmpty: true, sql: "select *\nfrom (\n    select order_id\n    from dbt_dev.stg_app__orders\n    where order_id is not null\n    group by order_id\n    having count(*) > 1\n) validation_errors;", note: "Bentuk SQL uji unique seperti di dokumentasi dbt. Nol baris berarti lulus." },
      ],
    },
    {
      title: "Model incremental dan is_incremental()",
      html: `<p><b>Model incremental</b> dibangun sebagai tabel. Run pertama memproses semua baris. Run berikutnya hanya memproses baris yang kamu saring, lalu memasukkannya ke tabel yang sudah ada. Ini load bertahap dengan watermark dari bab load bertahap, ditulis sebagai satu SELECT.</p>
<ul><li><code>is_incremental()</code> bernilai benar hanya kalau tiga syarat terpenuhi: tabelnya sudah ada, model diatur <code>materialized='incremental'</code>, dan perintah tidak memakai <code>--full-refresh</code>. SQL harus tetap benar dalam kedua keadaan.</li>
<li><code>{{ this }}</code> adalah tabel model ini sendiri di database. <code>max(updated_at)</code> dari tabel itu menjadi watermark.</li>
<li><code>unique_key</code> menentukan grain. Dengan kunci ini, baris yang nomornya sudah ada diganti, bukan ditambah. Di dbt-postgres cara bawaannya <code>delete+insert</code> kalau <code>unique_key</code> diisi, dan <code>append</code> (hanya menambah) kalau tidak. Kolom kunci tidak boleh NULL.</li></ul>
<p>Contoh dokumentasi dbt memakai <code>&gt;=</code>: baris dengan waktu sama dengan watermark diproses ulang, dan <code>unique_key</code> mencegahnya menjadi dobel.</p>
<p>Latihannya memakai tabel pendaratan baru <code>raw.orders_landing</code>, salinan <code>app.orders</code>, supaya data asli tidak berubah. Run pertama membangun 12.007 baris. Lalu ekstrak susulan <code>raw.orders_batch2</code> (365 baris) dimuat ke tabel pendaratan. Run kedua memproses 366 baris: 365 baris baru ditambah 1 baris lama pada watermark 2025-10-31 23:20:33. Sebanyak 75 pesanan lama diganti dan 290 pesanan baru ditambah, sehingga hasilnya 12.297 baris.</p>
<p>Kalau logika model berubah, bangun ulang dari nol dengan <code>dbt run --full-refresh --select orders_latest</code>. Menurut dokumentasi, dbt lalu memperlakukan model incremental seperti table.</p>`,
      examples: [
        { lang: "shell", code: `docker exec pg18 psql -U postgres -d tokokita -c "create table raw.orders_landing as select order_id, customer_id, order_ts, channel, status, shipping_fee, voucher_code, updated_at from app.orders"`, note: "Membuat tabel pendaratan berisi 12007 baris. Jalankan sekali saja." },
        { lang: "file", filename: "models/staging/stg_raw__orders_landing.sql", code: `select
    order_id,
    customer_id,
    order_ts,
    order_ts::date as order_date,
    lower(trim(channel)) as channel,
    lower(trim(status)) as status,
    shipping_fee,
    voucher_code,
    updated_at
from {{ source('raw', 'orders_landing') }}`, note: "Tambahkan juga source baru di _sources.yml: blok - name: raw dengan tables: - name: orders_landing, sejajar dengan source app." },
        { lang: "file", filename: "models/marts/orders_latest.sql", code: `{{
    config(
        materialized='incremental',
        unique_key='order_id'
    )
}}

select
    order_id,
    customer_id,
    order_date,
    channel,
    status,
    updated_at
from {{ ref('stg_raw__orders_landing') }}

{% if is_incremental() %}
where updated_at >= (select coalesce(max(updated_at), '1900-01-01') from {{ this }})
{% endif %}`, note: "Satu baris per pesanan dengan status terbaru. config() di dalam model menimpa +materialized: table dari folder marts." },
        { lang: "shell", code: `dbt run
docker exec pg18 psql -U postgres -d tokokita -c "insert into raw.orders_landing select * from raw.orders_batch2"
dbt run --select orders_latest
docker exec pg18 psql -U postgres -d tokokita -c "select count(*) from dbt_dev.orders_latest"`, note: "Run pertama: orders_latest dibangun dengan SELECT 12007. Setelah INSERT 0 365, run kedua hanya memproses baris sejak watermark. Jumlah akhirnya 12297." },
      ],
    },
    {
      title: "dbt build",
      html: `<p><code>dbt build</code> menjalankan model, uji, dan jenis sumber daya lain dalam urutan DAG. Bedanya dengan <code>dbt run</code> lalu <code>dbt test</code>: uji sebuah model dijalankan tepat setelah model itu dibangun. Kalau uji gagal, model yang bergantung padanya ditandai <code>SKIP</code> dan tidak dibangun. Data yang salah tidak menjalar ke lapisan berikutnya.</p>
<p>Uji yang cukup diberi peringatan, tanpa menghentikan model sesudahnya, diatur dengan <code>severity: warn</code>. Untuk proyek bab ini, <code>dbt build</code> membangun 5 model dan menjalankan 10 uji, jadi ringkasannya <code>PASS=15</code>.</p>`,
      examples: [
        { lang: "file", filename: "models/marts/_marts.yml (tambahan)", code: `  - name: orders_latest
    description: Satu baris per pesanan dengan status terbaru, diperbarui secara incremental.
    columns:
      - name: order_id
        data_tests:
          - unique
          - not_null`, note: "Tambahkan di bawah fct_orders di berkas _marts.yml yang sama, dengan indentasi yang sama. Total uji menjadi 10." },
        { lang: "shell", code: "dbt build", note: "Urutan baris keluarannya mengikuti DAG: model staging, ujinya, lalu model marts beserta ujinya." },
      ],
    },
    {
      title: "Dokumentasi dengan description dan dbt docs",
      html: `<p>Kunci <code>description</code> di berkas YAML yang sama dengan uji menjadi keterangan model dan kolom. Tulis grain dan arti kolom yang tidak jelas dari namanya, seperti <code>net_amount</code> di contoh.</p>
<p><code>dbt docs generate</code> menyusun bahan situs dokumentasi di folder <code>target/</code>. Menurut dokumentasi dbt, perintah ini menyalin <code>index.html</code>, menulis hasil kompilasi ke <code>manifest.json</code>, dan menjalankan query ke katalog database untuk membuat <code>catalog.json</code> berisi kolom dan tipe setiap tabel dan view.</p>
<p><code>dbt docs serve</code> menyalakan server web di port 8080 dan membuka situs itu di browser. Isinya keterangan, uji setiap kolom, kode SQL, dan diagram DAG. Tekan Ctrl+C di PowerShell untuk menghentikan server.</p>`,
      examples: [
        { lang: "shell", code: "dbt docs generate\ndbt docs serve", note: "Jalankan generate dulu, karena serve membaca catalog.json yang dibuatnya." },
      ],
    },
    {
      title: "dbt di tempat kerja dan di Microsoft Fabric",
      html: `<p>Proyek dbt adalah kumpulan berkas teks, jadi disimpan di Git seperti kode lain: perubahan model lewat branch dan pull request, dan rekan membaca diff SQL-nya. <code>profiles.yml</code> dan <code>.venv</code> tidak masuk repo.</p>
<p>Kaitannya dengan DP-700: dokumentasi Microsoft Fabric punya panduan memakai dbt dengan Fabric Warehouse lewat adapter <code>dbt-fabric</code>, dipasang dengan pip. Panduan itu menyebut proyek dbt bisa dipindah ke database lain dengan tiga langkah: pasang adapter baru, ganti <code>type</code> di <code>profiles.yml</code>, lalu bangun ulang. Model yang memakai fungsi khusus satu dialek, seperti <code>::date</code> di PostgreSQL, tetap perlu ditulis ulang.</p>`,
    },
  ],
  tsql: [
    { pg: "order_ts::date", tsql: "CAST(order_ts AS date)", note: "Operator :: hanya ada di PostgreSQL. CAST ada di kedua dialek; dokumentasi T-SQL menyebut bagian jam dibuang saat datetime diubah ke date. Model yang ditulis dengan CAST lebih mudah dipindah adapter." },
    { pg: "lower(trim(status))", tsql: "LOWER(TRIM(status))", note: "TRIM ada di SQL Server 2017 ke atas dan di Fabric Warehouse, dan membuang spasi di kedua ujung teks." },
    { pg: "dbt-postgres: create view as / create table as", tsql: "dbt-fabric: CREATE TABLE AS SELECT (CTAS) di Fabric Warehouse", note: "Dokumentasi Fabric menyebut dbt-fabric memakai CTAS, DROP, dan CREATE untuk menjalankan beberapa perintah T-SQL yang tidak didukung langsung di Fabric Warehouse." },
  ],
  summary: [
    "dbt mengerjakan T dalam ELT: model berupa satu SELECT di berkas .sql, dibangun dbt menjadi view atau tabel di database.",
    "Untuk PostgreSQL dipakai dbt Core (v1) dengan adapter dbt-postgres, dipasang dengan python -m pip install dbt-postgres di lingkungan virtual. pip install dbt memasang dbt v2.",
    "dbt_project.yml menandai proyek dan mengatur model per folder; profiles.yml (di $HOME\\.dbt) berisi koneksi, dengan password dari env_var.",
    "source() hanya di model staging; ref() menghubungkan model, menyusun DAG, dan diganti nama objek di skema target.",
    "Materialisasi: view (bawaan), table, incremental, ephemeral. Anjuran dbt: staging view, intermediate ephemeral, marts table atau incremental.",
    "Model incremental: filter di dalam is_incremental() memakai max dari {{ this }}; unique_key mencegah baris dobel; --full-refresh membangun ulang dari nol.",
    "Uji bawaan unique, not_null, accepted_values, relationships ditulis di YAML; uji lulus kalau SELECT-nya mengembalikan nol baris.",
    "dbt build menjalankan model dan uji sesuai DAG dan melewati model sesudah uji yang gagal; dbt docs generate dan dbt docs serve menampilkan dokumentasi.",
  ],
  drills: [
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
      prompt: "Seseorang memasang uji <code>not_null</code> di kolom <code>voucher_code</code> model <code>stg_app__orders</code>. Tulis SELECT yang dijalankan dbt untuk uji itu, dengan bentuk dari dokumentasi dbt: semua kolom dari <code>dbt_dev.stg_app__orders</code> yang <code>voucher_code</code>-nya NULL.",
      setup: STG,
      start: "select *\nfrom dbt_dev.stg_app__orders",
      solution: "select *\nfrom dbt_dev.stg_app__orders\nwhere voucher_code is null",
      why: "Uji mengembalikan 9.967 baris, jadi dbt test melaporkan FAIL 9967. Kamus data menyebut voucher_code NULL kalau pesanan tidak memakai voucher, jadi yang salah adalah ujinya, bukan datanya. Pilih uji dari aturan di kamus data.",
      hint: "Uji not_null mencari baris pelanggar, yaitu baris yang kolomnya kosong.",
    },
    {
      id: "pipe-04-10", kind: "paste",
      prompt: "Simpan <code>_staging.yml</code> dan <code>_marts.yml</code> (tanpa bagian orders_latest), lalu jalankan semua uji. Tempel keluarannya.",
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
        "Kalau tabel model sudah ada di database, model diatur <code>materialized='incremental'</code>, dan perintah tidak memakai <code>--full-refresh</code>",
        "Kalau model memakai <code>unique_key</code>",
      ],
      answer: 2,
      why: "Dokumentasi dbt menyebut tiga syarat itu. Di run pertama tabelnya belum ada, dan dengan --full-refresh dbt membangun ulang model seperti table, jadi filter di dalam is_incremental() tidak dipakai dan semua baris diproses. unique_key mengatur cara baris dimasukkan, bukan nilai is_incremental().",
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
      prompt: "Dengan keadaan yang sama seperti soal sebelumnya, <code>orders_latest</code> memakai <code>unique_key='order_id'</code> dan cara bawaan dbt-postgres <code>delete+insert</code>: baris lama yang <code>order_id</code>-nya ada di hasil SELECT incremental dihapus, lalu semua baris hasil SELECT dimasukkan. Berapa baris <code>dbt_dev.orders_latest</code> sesudah run kedua?",
      setup: LANDING,
      answerSql: "with baru as (\n  select order_id\n  from dbt_dev.stg_raw__orders_landing\n  where updated_at >= (select max(updated_at) from dbt_dev.orders_latest)\n)\nselect (select count(*) from dbt_dev.orders_latest where order_id not in (select order_id from baru))\n     + (select count(*) from baru)",
      why: "Dari 12.007 baris lama, 76 dihapus (75 pesanan yang statusnya berubah di ekstrak susulan, ditambah pesanan 112006 pada watermark). Lalu 366 baris dimasukkan. 12.007 − 76 + 366 = 12.297, sama dengan jumlah order_id berbeda di tabel pendaratan.",
      hint: "Hitung baris lama yang tidak tersentuh, lalu tambahkan semua baris hasil SELECT incremental.",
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
      prompt: "Buat dokumentasi proyek, lalu tampilkan berkas JSON di folder <code>target</code>. Tempel keluaran perintah kedua.",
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
        "dbt tidak tahu fct_orders bergantung pada stg_app__orders, sehingga urutan pembangunan dan diagram DAG bisa salah, dan model selalu membaca skema dbt_dev walaupun dijalankan dengan target lain",
        "dbt menolak semua model yang tidak memakai ref()",
        "fct_orders otomatis menjadi model ephemeral",
      ],
      answer: 1,
      why: "Menurut dokumentasi dbt, ref() dipakai untuk menyusun DAG yang menentukan urutan pembangunan, dan diganti nama objek di skema target yang sedang dipakai. Nama yang ditulis langsung tetap jalan, tetapi dbt tidak mencatat ketergantungannya, dan kodenya terkunci ke satu skema.",
      hint: "Ingat dua fungsi ref() di bab ini.",
    },
  ],
};
