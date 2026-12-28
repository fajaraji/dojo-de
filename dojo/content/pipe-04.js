// Bagian 5, bab 4: Transformasi dengan dbt (tiket L04, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta dbt dicek ke docs.getdbt.com (versi 1.x) pada 27 Nov 2026; catatan sumber: docs/riset/2026-11-27-sumber-pipe-04.md.
// Contoh keluaran perintah disusun dari format pesan di kode sumber dbt-core 1.12 (repo resmi dbt-labs); angka TokoKita dihitung dengan query.

// Tambahan 28 Des: catatan sumber 2026-12-28-sumber-pipe-04.md.
// View staging seperti hasil `dbt run`, supaya SQL hasil kompilasi bisa dijalankan di mesin latihan.
import { drills, STG } from "./soal/pipe-04.js";

export default {
  id: "pipe-04",
  part: "pipeline",
  title: "Transformasi dengan dbt",
  topik: "dbt Core, source(), ref(), materialisasi, is_incremental(), seed, snapshot, macro Jinja, uji generic dan singular, source freshness, --select, dbt build, dbt docs",
  lead: "Laporan penjualan TokoKita dibangun dari 20 berkas SQL, dan urutan menjalankannya hanya dihafal satu orang yang sedang cuti. Di akhir bab kamu bisa menyusunnya sebagai proyek dbt yang tahu urutannya sendiri dan menguji hasilnya.",
  minutes: 160,
  goals: [
    "Menjelaskan peran dbt sebagai langkah T dalam ELT: model berupa SELECT yang dibangun dbt menjadi view atau tabel.",
    "Memasang dbt Core dan adapter dbt-postgres di lingkungan virtual Python, lalu menghubungkannya ke PostgreSQL TokoKita di Docker.",
    "Menyusun proyek dbt: <code>dbt_project.yml</code>, <code>profiles.yml</code>, folder <code>models</code>, serta lapisan staging, intermediate, dan marts.",
    "Memakai <code>source()</code> dan <code>ref()</code> supaya dbt menyusun DAG ketergantungan antarmodel.",
    "Memilih materialisasi view, table, ephemeral, atau incremental, dan menulis filter <code>is_incremental()</code>.",
    "Menulis uji bawaan (unique, not_null, accepted_values, relationships), menjalankan <code>dbt test</code> dan <code>dbt build</code>, serta membuat dokumentasi dengan <code>dbt docs generate</code>.",
    "Memuat daftar kecil dengan seed, menyimpan riwayat dengan snapshot, dan memakai ulang SQL dengan macro.",
    "Menulis uji sendiri, memeriksa kesegaran source, dan menjalankan hanya bagian yang perlu dengan <code>--select</code>.",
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
    { term: "seed", def: "Berkas CSV kecil di folder <code>seeds</code> yang dimuat dbt menjadi tabel dengan <code>dbt seed</code>." },
    { term: "uji singular", def: "Uji dbt berupa satu berkas SQL di folder <code>tests</code> yang mencari baris pelanggar." },
    { term: "uji generic", def: "Uji dbt yang ditulis sekali dengan parameter, lalu dipasang di banyak kolom lewat YAML." },
    { term: "source freshness", def: "Pemeriksaan dbt atas umur data terbaru di tabel source." },
    { term: "snapshot", def: "Fitur dbt yang menyimpan riwayat perubahan baris, dengan kolom <code>dbt_valid_from</code> dan <code>dbt_valid_to</code>." },
    { term: "macro", def: "Potongan SQL bernama yang ditulis dengan Jinja dan dipakai ulang di banyak model." },
    { term: "lineage", def: "Jejak asal data: dari tabel sumber, lewat model, sampai tabel laporan." },
  ],
  introduces: [],
  sections: [
    {
      title: "Dua puluh berkas SQL, dan yang hafal urutannya sedang cuti",
      isi: [
        `<p>Laporan penjualan TokoKita dibangun dari 20 berkas SQL. Berkas-berkas itu harus dijalankan satu per satu dengan urutan tertentu, dan yang hafal urutannya cuma data engineer senior. Pagi ini ia cuti.</p>
<blockquote class="tiket" lang="en"><b>Finance team, chat</b><p>Can you rebuild the sales table from scratch this morning? Nobody else knows which of the 20 SQL files runs first.</p></blockquote>
<p><i>From scratch</i> berarti dari nol, mulai dari tabel aplikasi. <i>Which runs first</i> adalah masalah sebenarnya: SQL-nya ada, tetapi urutannya hanya tersimpan di kepala satu orang. Kita kerjakan versi kecilnya. Ini hasil yang diminta untuk delapan pesanan Sabtu 21 September 2024, satu baris per pesanan:</p>`,
        { tabel: "select o.order_id, o.channel, o.status, count(*) as line_count, sum(i.qty * i.unit_price - i.discount)::int as net_amount, o.shipping_fee::int as shipping_fee from app.orders o join app.order_items i on i.order_id = o.order_id where o.order_id between 104487 and 104494 group by o.order_id, o.channel, o.status, o.shipping_fee order by o.order_id",
          judul: "Tujuan akhirnya, untuk delapan pesanan", kolom: ["Nomor", "Channel", "Status", "Baris isi", "Nilai barang", "Ongkir"] },
        `<p><b>dbt</b> adalah alat yang dibuat untuk pekerjaan ini. Data sudah dimuat ke database, dan dbt mengubahnya dengan SQL langsung di sana. Itu langkah T (<i>transform</i>) dalam ELT, dan dokumentasi dbt menyebut dirinya "the 'T' in ELT". Kamu menulis setiap tabel laporan sebagai satu berkas <code>.sql</code> berisi satu SELECT. Berkas seperti itu disebut <b>model dbt</b>. dbt yang membungkusnya dengan <code>create view as</code> atau <code>create table as</code>, mencari urutannya, mengujinya, dan menyusun dokumentasinya.</p>
<h3>Pasang di laptop</h3>
<p>dbt punya dua generasi. <b>v2</b> ditulis dengan bahasa Rust dan menjadi bawaan kalau kamu memasang paket <code>dbt</code>. <b>v1</b>, disebut juga <b>dbt Core</b>, ditulis dengan Python. Dokumentasi dbt menulis halaman PostgreSQL-nya dengan judul "Connect Postgres to dbt v1", dan daftar platform v2 di halaman <i>Supported data platforms</i> belum memuat Postgres (dicek 27 November 2026). Jadi bab ini memakai dbt Core 1.12. Bahasa proyeknya sama di kedua generasi.</p>
<p>Supaya dbt bisa berbicara dengan satu jenis database, ia butuh paket penghubung bernama <b>adapter dbt</b>. Untuk PostgreSQL namanya <code>dbt-postgres</code>, dan memasangnya otomatis ikut memasang <code>dbt-core</code>. Pasang di <b>lingkungan virtual</b>: folder berisi Python dan paket milik satu proyek saja, terpisah dari Python utama laptop. Folder itu biasa dinamai <code>.venv</code>.</p>`,
        { lang: "shell", code: String.raw`mkdir $HOME\tokokita_dbt
cd $HOME\tokokita_dbt
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install dbt-postgres
dbt --version`,
          note: "py -m venv .venv membuat lingkungan virtual, lalu Activate.ps1 mengaktifkannya. Prompt PowerShell jadi diawali (.venv), dan python menunjuk ke Python di dalamnya. Yang dicari di keluaran: Core 1.x dan adapter postgres di Plugins. Contoh keluaran disusun dari format pesan dbt, nomor versimu bisa lebih baru.",
          keluaran: String.raw`Core:
  - installed: 1.12.7
  - latest:    1.12.7 - Up to date!

Plugins:
  - postgres: 1.11.0 - Up to date!` },
        `<p>Setiap membuka PowerShell baru, masuk ke folder proyek dan jalankan <code>Activate.ps1</code> lagi. <code>deactivate</code> mematikannya. Kalau PowerShell menolak menjalankan skrip itu, jalankan sekali <code>Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser</code>.</p>
<p>PostgreSQL latihanmu ada di codespace (<a href="#tools-03/4">bab 25</a>)? Pasang dbt di sana juga, supaya keduanya bisa terhubung. Buat folder dengan <code>mkdir -p ~/tokokita_dbt</code>, masuk dengan <code>cd ~/tokokita_dbt</code>, jalankan <code>python -m venv .venv</code> dan <code>source .venv/bin/activate</code>, lalu lanjutkan dengan baris <code>pip install</code> yang sama.</p>
<p>dbt 1.12 mendukung Python 3.14, tetapi adapter dan pustaka pendukungnya tidak selalu cocok dengan Python terbaru. Kalau pemasangan gagal, pakai 3.13: <code>py install 3.13</code>, lalu <code>py -V:3.13 -m venv .venv</code>.</p>
<aside class="jebak"><p><code>pip install dbt</code> memasang v2, bukan dbt Core. Keduanya sama-sama memakai perintah <code>dbt</code>, jadi jangan dipasang di satu lingkungan.</p></aside>`,
      ],
      cek: {
        q: "Rekanmu memasang dbt, dan <code>dbt --version</code> hanya mencetak satu baris berisi <code>dbt 2.0.1</code>. Apa yang terjadi?",
        opsi: [
          { t: "Ia memasang paket <code>dbt</code>, jadi yang ada dbt v2", benar: true, kenapa: "Hapus folder .venv, buat lagi, lalu pasang dbt-postgres supaya dapat dbt Core." },
          { t: "Ia lupa menjalankan <code>Activate.ps1</code> lebih dulu", kenapa: "Kalau lingkungan belum aktif, hasilnya perintah tidak ditemukan atau dbt dari tempat lain, bukan penjelasan untuk versi 2." },
          { t: "Adapter postgres-nya sudah versi 2.0.1", kenapa: "Versi adapter tampil di bagian Plugins. Baris itu adalah versi dbt sendiri." },
        ],
      },
      latihan: ["pipe-04-01", "pipe-04-02"],
    },
    {
      title: "Bagaimana dbt tahu harus menyambung ke mana?",
      isi: [
        `<p>dbt sudah terpasang, tetapi ia belum tahu apa-apa tentang TokoKita: folder mana proyeknya, dan database mana tujuannya. Dua hal itu ditulis di dua berkas. Bagian ini butuh container <code>pg18</code> dari <a href="#tools-04">bab 26</a>, di laptop atau di codespace. Kalau belum ada, cukup baca isinya.</p>
<h3>Berkas pertama menandai proyek</h3>
<p><b>Proyek dbt</b> adalah folder yang berisi <code>dbt_project.yml</code>. dbt mencari berkas itu di folder kerja dan folder di atasnya, jadi jalankan perintah dbt dari dalam folder proyek. Perintah <code>dbt init</code> bisa membuat kerangkanya sambil menanyakan detail koneksi. Di sini berkasnya ditulis sendiri supaya setiap baris jelas asalnya. Susunan yang akan kita isi:</p>
<pre>tokokita_dbt/
  dbt_project.yml
  .gitignore
  models/
    staging/        _sources.yml, _staging.yml, stg_app__orders.sql, stg_app__order_items.sql
    intermediate/   int_order_items_summed_to_orders.sql
    marts/          _marts.yml, fct_orders.sql
  target/           hasil kompilasi dan dokumentasi, dibuat dbt
  logs/             catatan jalannya dbt</pre>`,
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
      +materialized: table`,
          note: "Simpan di folder tokokita_dbt dengan editor teks, misalnya VS Code. name adalah nama proyek, profile menunjuk ke pengaturan koneksi, dan di bawah models ada pengaturan per subfolder. Tanda + menandai sebuah pengaturan. Arti view, ephemeral, dan table dibahas sebentar lagi." },
        { lang: "file", filename: ".gitignore", code: `target/
dbt_packages/
logs/
.venv/`,
          note: "Hasil kompilasi, paket unduhan, log, dan .venv tidak masuk repo. Semuanya bisa dibuat ulang." },
        `<h3>Berkas kedua berisi koneksi</h3>
<p><b>profiles.yml</b> menyimpan alamat, pengguna, password, dan database. Tempat yang dianjurkan adalah <code>$HOME\\.dbt\\profiles.yml</code> (di dokumentasi ditulis <code>~/.dbt/profiles.yml</code>), di luar folder proyek, supaya tidak ikut ke repo. dbt Core juga mencarinya di folder kerja sebelum di sana.</p>
<p>Satu profil bisa punya beberapa <b>target dbt</b>, yaitu satu set pengaturan koneksi, misalnya <code>dev</code> untuk percobaan. <code>schema</code> di target adalah tempat dbt membangun semua model, di sini <code>dbt_dev</code>, dan dibuat kalau belum ada. <code>threads</code> adalah jumlah model yang boleh dibangun bersamaan.</p>`,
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
      threads: 4`,
          note: "Nama paling atas (tokokita) harus sama dengan profile di dbt_project.yml. Password tidak ditulis: env_var membacanya dari variabel lingkungan, dan seluruh teksnya diapit tanda kutip." },
        `<p>Tanda <code>{{ }}</code> di baris password adalah <b>Jinja</b>, bahasa templat yang dipakai dbt: isi <code>{{ }}</code> diganti dengan sebuah nilai, dan isi <code>{% %}</code> berupa perintah seperti <code>if</code>. Sekarang coba sambungannya dengan <code>dbt debug</code>, yang memeriksa pemasangan, kedua berkas, dan koneksi:</p>`,
        { lang: "shell", code: String.raw`docker start pg18
mkdir $HOME\.dbt
$env:DBT_PG_PASSWORD = "contoh-pg-laptop"
cd $HOME\tokokita_dbt
dbt debug`,
          note: "Password contoh dari bab PostgreSQL di laptop. Variabel $env: hanya berlaku di jendela PowerShell ini. Kalau mkdir melapor folder sudah ada, lanjutkan saja. Dua baris yang dicari ada di keluaran (dipotong, disusun dari format pesan dbt). Di codespace, baris kedua sampai keempat menjadi <code>mkdir -p ~/.dbt</code>, <code>export DBT_PG_PASSWORD=\"contoh-pg-laptop\"</code>, dan <code>cd ~/tokokita_dbt</code>.",
          keluaran: String.raw`  Connection test: [OK connection ok]

All checks passed!` },
      ],
      cek: {
        q: "Rekanmu menaruh <code>profiles.yml</code> di folder proyek, menulis password langsung di dalamnya, lalu commit. Apa masalah utamanya?",
        opsi: [
          { t: "Password-nya ikut tersimpan di riwayat repo", benar: true, kenapa: "Siapa pun yang bisa membaca repo bisa membacanya. Simpan di folder .dbt dan pakai env_var." },
          { t: "dbt tidak bisa membaca berkas di folder proyek", kenapa: "dbt Core justru juga mencarinya di folder kerja, jadi koneksinya tetap jalan." },
          { t: "Target <code>dev</code> hanya berlaku dari folder <code>.dbt</code>", kenapa: "Letak berkas tidak mengubah arti target. Yang berubah hanya siapa yang bisa melihat isinya." },
        ],
      },
      latihan: ["pipe-04-03"],
    },
    {
      title: "Tabel mentahnya dibaca dari mana?",
      isi: [
        `<p>Berkas pertama dari 20 berkas itu pasti membaca tabel aplikasi, di sini <code>app.orders</code> dan <code>app.order_items</code>. dbt tidak memuat tabel itu. Proses lain yang memuatnya, dan dbt perlu diberi tahu bahwa keduanya ada. Tabel semacam ini disebut <b>source dbt</b>, didaftarkan di berkas YAML (format teks yang sama dengan <code>compose.yaml</code>) di bawah kunci <code>sources</code>:</p>`,
        { lang: "file", filename: "models/staging/_sources.yml", code: `sources:
  - name: app
    description: Tabel aplikasi TokoKita yang dimuat ke skema app.
    tables:
      - name: orders
      - name: order_items`,
          note: "Kalau schema tidak ditulis, nama skema dianggap sama dengan name, jadi ini berarti app.orders dan app.order_items. Nama berkasnya bebas asal .yml; garis bawah di depan membuatnya tampil paling atas." },
        `<p>Model tidak menulis <code>app.orders</code> langsung. Ia menulis <code>{{ source('app', 'orders') }}</code>. dbt menggantinya dengan nama tabel lengkap, dan sekaligus mencatat bahwa model ini bergantung pada tabel itu.</p>
<p>Model pertama hanya merapikan: memilih kolom, mengambil tanggal dari waktu pesan, dan menyeragamkan teks.</p>`,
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

select * from renamed`,
          note: "Baca dari atas: CTE source mengambil tabelnya, CTE renamed merapikannya. Tanpa titik koma, karena dbt membungkus SELECT ini sendiri." },
        { lang: "file", filename: "models/staging/stg_app__order_items.sql", code: `select
    order_id,
    line_no,
    product_id,
    qty,
    unit_price,
    discount,
    qty * unit_price as gross_amount,
    qty * unit_price - discount as net_amount
from {{ source('app', 'order_items') }}`,
          note: "Satu model untuk satu tabel sumber, tanpa join dan tanpa agregasi. Nilai kotor (gross_amount) dan bersih (net_amount) dihitung sekali di sini." },
        `<p>Ganti <code>{{ source(...) }}</code> dengan nama tabelnya, dan SELECT itu bisa kamu jalankan di sini:</p>`,
        { sql: "select order_id, line_no, qty, unit_price, discount,\n       qty * unit_price as gross_amount,\n       qty * unit_price - discount as net_amount\nfrom app.order_items\nwhere order_id = 104493\norder by line_no;",
          note: "Pesanan 104493 punya dua baris. Baris pertama mendapat potongan 27.400, jadi net_amount-nya 520.400, bukan 547.800. Baris kedua tanpa potongan, jadi kedua kolomnya sama: 206.700." },
        `<p>Bandingkan dengan pesanan 100001 yang tidak punya potongan sama sekali:</p>`,
        { sql: "select order_id, line_no, gross_amount, net_amount, sum(net_amount) over () as total\nfrom (select order_id, line_no, qty * unit_price as gross_amount, qty * unit_price - discount as net_amount\n      from app.order_items where order_id = 100001) t\norder by line_no;",
          note: "Dua barisnya 31.900 dan 296.900, masing-masing gross_amount sama dengan net_amount, dan jumlahnya 328.800. <code>sum(...) over ()</code> menempelkan total ke setiap baris." },
        `<h3>Tiga lapisan</h3>
<p>Model seperti ini disebut model <b>staging</b>. Panduan resmi dbt <i>How we structure our dbt projects</i> menganjurkan tiga lapisan di folder <code>models</code>. Ini anjuran, dbt tidak memaksanya.</p>
<div class="tw"><table class="t"><tr><th>Lapisan</th><th>Isinya</th><th>Nama berkas</th></tr>
<tr><td>staging</td><td>satu model per tabel sumber; hanya di sini <code>source()</code> dipakai; tanpa join dan agregasi; dibuat sebagai view</td><td><code>stg_[sumber]__[entitas]s</code>, dua garis bawah</td></tr>
<tr><td>intermediate</td><td>langkah antara, misalnya mengubah grain</td><td>memakai kata kerja, misalnya <code>int_orders_summed_to_customer</code></td></tr>
<tr><td>marts</td><td>tabel siap pakai pada grain yang jelas, misalnya satu baris per pesanan</td><td>nama bendanya, misalnya <code>fct_orders</code></td></tr></table></div>
<p>Kamu sudah mengenal pola ini sebagai lapisan raw, staging, core, dan mart di bab gudang data: intermediate dan marts mengisi peran core dan mart.</p>
<details class="lanjut"><summary>Apakah perapian teksnya berguna sekarang?</summary><p>Belum. Dari 12.007 pesanan, 0 yang <code>channel</code> atau <code>status</code>-nya berubah oleh <code>lower(trim(...))</code>. Perapian tetap ditulis supaya kelompok baru tidak muncul kalau sumber berubah.</p></details>`,
      ],
      cek: {
        q: "Tim meminta kolom nama produk ikut di <code>stg_app__order_items</code> dengan join ke tabel produk. Menurut panduan dbt, apa saranmu?",
        opsi: [
          { t: "Staging tetap satu tabel, join-nya di lapisan sesudahnya", benar: true, kenapa: "Panduan itu melarang join di staging, supaya setiap model staging mewakili satu tabel sumber apa adanya." },
          { t: "Tambahkan join-nya di staging supaya cukup dihitung sekali", kenapa: "Staging jadi campuran dua sumber, dan orang tidak tahu lagi model mana yang mewakili tabel mana." },
          { t: "Join langsung di alat laporan, dbt tidak bisa melakukan join", kenapa: "dbt menjalankan SELECT apa pun yang dipahami database, termasuk join. Soalnya hanya di lapisan mana." },
        ],
      },
      latihan: ["pipe-04-04", "pipe-04-05"],
    },
    {
      title: "Siapa yang harus jalan duluan?",
      isi: [
        `<p>Sekarang pertanyaan yang membuat tim bergantung pada satu orang. Tabel laporan <code>fct_orders</code> butuh total per pesanan, total itu butuh isi pesanan yang sudah dirapikan. Di dbt, model yang membaca model lain tidak menulis nama tabel. Ia menulis <code>{{ ref('nama_model') }}</code>.</p>`,
        { lang: "file", filename: "models/intermediate/int_order_items_summed_to_orders.sql", code: `select
    order_id,
    count(*) as line_count,
    sum(qty) as item_qty,
    sum(net_amount) as net_amount
from {{ ref('stg_app__order_items') }}
group by order_id`,
          note: "Dari satu baris per produk menjadi satu baris per pesanan. ref menunjuk ke model staging." },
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
left join order_totals on order_totals.order_id = orders.order_id`,
          note: "ref dipakai dua kali: ke model staging pesanan dan ke model intermediate. left join menjaga setiap pesanan tetap ada; semua 12.007 pesanan punya isi, jadi tidak ada baris tanpa total." },
        { judul: "Bagaimana dbt menyusun urutan", langkah: [
          { t: "<p>dbt membaca semua berkas dan mencari <code>source()</code>. Dua model staging hanya bergantung pada tabel aplikasi, jadi keduanya boleh jalan paling dulu.</p>",
            tabel: "select * from (values ('stg_app__orders', 'app.orders'), ('stg_app__order_items', 'app.order_items')) t(model, membaca)" },
          { t: "<p>Model intermediate menyebut <code>ref('stg_app__order_items')</code>, jadi ia menunggu model itu.</p>",
            tabel: "select * from (values ('int_order_items_summed_to_orders', 'stg_app__order_items')) t(model, membaca)" },
          { t: "<p><code>fct_orders</code> menyebut dua <code>ref</code>, jadi ia paling akhir. Urutan yang dulu dihafal orang sekarang terbaca dari kodenya.</p>",
            tabel: "select * from (values ('fct_orders', 'stg_app__orders, int_order_items_summed_to_orders')) t(model, membaca)" },
        ] },
        `<pre>source app.orders      → stg_app__orders ─────────────────────────────┐
source app.order_items → stg_app__order_items → int_order_items_summed_to_orders → fct_orders</pre>
<p>Gambar ketergantungan ini adalah DAG, sama seperti yang kamu kenal dari bab Airflow. <code>ref</code> juga punya tugas kedua: ia diganti dengan nama objek di skema target yang sedang dipakai. Dengan target <code>dev</code>, <code>ref('stg_app__orders')</code> menjadi objek di skema <code>dbt_dev</code>. Dengan target produksi, di skema produksi.</p>
<p>Mau melihat hasil penggantiannya? <code>dbt compile</code> menulisnya ke folder <code>target/compiled</code> tanpa mengubah database. Untuk <code>fct_orders</code> isinya seperti ini. Di sini ditambah satu <code>where</code>, supaya yang tampil hanya delapan pesanan kita:</p>`,
        { setup: STG, sql: "with __dbt__cte__int_order_items_summed_to_orders as (\n    select order_id, count(*) as line_count, sum(qty) as item_qty, sum(net_amount) as net_amount\n    from dbt_dev.stg_app__order_items\n    group by order_id\n), orders as (\n    select * from dbt_dev.stg_app__orders\n), order_totals as (\n    select * from __dbt__cte__int_order_items_summed_to_orders\n)\nselect orders.order_id, orders.customer_id, orders.order_date, orders.channel, orders.status,\n       order_totals.line_count, order_totals.item_qty, order_totals.net_amount, orders.shipping_fee\nfrom orders\nleft join order_totals on order_totals.order_id = orders.order_id\nwhere orders.order_id between 104487 and 104494\norder by orders.order_id;",
          note: "Delapan pesanan kita muncul dengan totalnya; 104490 bernilai 1.234.500 dari 3 baris. Model intermediate tidak jadi objek di database: kodenya disisipkan sebagai CTE berawalan __dbt__cte__." },
      ],
      cek: {
        q: "Rekanmu menambah model baru yang membaca <code>fct_orders</code>. Bagaimana dbt tahu model itu harus dibangun sesudahnya?",
        opsi: [
          { t: "Dari <code>ref('fct_orders')</code> yang ditulis di model itu", benar: true, kenapa: "Setiap ref adalah satu garis di DAG, jadi urutannya ikut berubah tanpa ada daftar yang diedit." },
          { t: "Dari urutan abjad nama berkas di folder <code>marts</code>", kenapa: "Nama berkas tidak menentukan urutan. Yang dibaca dbt adalah ref dan source di dalamnya." },
          { t: "Dari daftar urutan yang ditambahkan di <code>dbt_project.yml</code>", kenapa: "Berkas itu mengatur cara model dibuat per folder, bukan daftar urutan." },
        ],
      },
      latihan: ["pipe-04-06", "pipe-04-20"],
    },
    {
      title: "View, tabel, atau tidak dibuat sama sekali?",
      isi: [
        `<p>Urutan sudah beres. Tinggal satu keputusan per model: setelah dijalankan, hasilnya disimpan sebagai apa? Laporan keuangan membuka <code>fct_orders</code> berkali-kali sehari, sedangkan model intermediate tidak pernah dibuka siapa pun. Cara menyimpan hasil ini disebut <b>materialisasi</b>. Kalau tidak diatur, model menjadi view.</p>
<div class="tw"><table class="t"><tr><th>Materialisasi</th><th>Yang dibuat dbt</th><th>Kapan cocok, menurut dokumentasi dbt</th></tr>
<tr><td><code>view</code></td><td><code>create view as</code> di setiap run</td><td>titik awal; perubahan ringan seperti mengganti nama atau tipe kolom</td></tr>
<tr><td><code>table</code></td><td><code>create table as</code> di setiap run</td><td>dibaca alat laporan seperti Power BI, atau transformasi lambat yang dipakai banyak model</td></tr>
<tr><td><code>ephemeral</code></td><td>tidak ada; disisipkan sebagai CTE</td><td>logika ringan yang dipakai satu atau dua model dan tidak perlu di-query</td></tr>
<tr><td><code>incremental</code></td><td>tabel yang hanya ditambah baris baru atau berubah</td><td>data berbentuk kejadian, kalau run sudah terlalu lama</td></tr></table></div>
<p>Ada juga <code>materialized_view</code>, untuk materialized view dari bab view dan index. Model yang berupa <code>ephemeral</code> disebut <b>model ephemeral</b>. Pengaturannya sudah kamu tulis per folder di <code>dbt_project.yml</code>. Satu model bisa menimpanya dengan <code>{{ config(materialized='table') }}</code> di baris pertama.</p>
<h3>Jalankan</h3>
<p><code>dbt run</code> membangun semua model menurut DAG. Saat mengganti tabel lama, dbt membangun yang baru dengan nama sementara lalu menukarnya dalam satu transaksi, sehingga pembaca tidak melihat tabel setengah jadi.</p>`,
        { lang: "shell", code: String.raw`dbt run
docker exec pg18 psql -U postgres -d tokokita -c "\dt dbt_dev.*"
docker exec pg18 psql -U postgres -d tokokita -c "select count(*) from dbt_dev.fct_orders"`,
          note: "\\dt dbt_dev.* hanya menampilkan fct_orders, karena kedua model staging adalah view (lihat dengan \\dv dbt_dev.*). Jumlah barisnya 12007. Potongan keluaran dbt run di atas disusun dari format pesan dbt.",
          keluaran: String.raw`1 of 3 OK created sql view model dbt_dev.stg_app__order_items ............ [CREATE VIEW in 0.09s]
2 of 3 OK created sql view model dbt_dev.stg_app__orders ................. [CREATE VIEW in 0.09s]
3 of 3 OK created sql table model dbt_dev.fct_orders ..................... [SELECT 12007 in 0.31s]

Done. PASS=3 WARN=0 ERROR=0 SKIP=0 NO-OP=0 REUSED=0 TOTAL=3` },
        `<p>Ada 4 model, tetapi hanya 3 yang jalan: yang ephemeral tidak dibuat. Di dalam kurung siku ada balasan database, <code>CREATE VIEW</code> atau <code>SELECT 12007</code> (tabel berisi 12.007 baris). Untuk menjalankan satu model saja, pakai <code>dbt run --select fct_orders</code>. Baris terakhir keluaran, <code>Done. PASS=3 ... ERROR=0</code>, merangkum hasilnya.</p>`,
      ],
      cek: {
        q: "Sore ini ada pesanan baru masuk ke <code>app.orders</code>, dan <code>dbt run</code> terakhir tadi pagi. Di mana pesanan itu sudah terlihat?",
        opsi: [
          { t: "Di view <code>stg_app__orders</code>, belum di <code>fct_orders</code>", benar: true, kenapa: "View membaca tabel sumber setiap kali di-query, sedangkan isi tabel baru berubah di dbt run berikutnya." },
          { t: "Di <code>fct_orders</code> dan view staging, keduanya otomatis", kenapa: "fct_orders adalah tabel berisi salinan hasil tadi pagi. Ia tidak berubah sendiri." },
          { t: "Di mana pun belum, sampai <code>dbt run</code> dijalankan lagi", kenapa: "View tidak menyimpan salinan, jadi tidak perlu dibangun ulang untuk melihat baris baru." },
        ],
      },
      latihan: ["pipe-04-07", "pipe-04-08", "pipe-04-16"],
    },
    {
      title: "Di data cuma tertulis ios. Nama tampilannya dari mana?",
      isi: [
        `<p>Tim penjualan minta laporan menulis "Aplikasi iOS", bukan <code>ios</code>. Daftar nama tampilan itu tidak ada di database, hanya tiga baris, dan jarang berubah. Untuk daftar kecil seperti ini dbt punya <b>seed</b>: berkas CSV di folder <code>seeds</code> yang dimuat dbt menjadi tabel dengan perintah <code>dbt seed</code>.</p>`,
        { lang: "file", filename: "seeds/channel_names.csv", code: `channel,channel_name
web,Situs web
android,Aplikasi Android
ios,Aplikasi iOS`, note: "Berkas ini ikut masuk Git, jadi perubahan nama terlihat di pull request." },
        { lang: "shell", code: String.raw`dbt seed`, note: "Membuat tabel dbt_dev.channel_names dari CSV. Nama tabelnya sama dengan nama berkas." },
        `<p>Model mana pun membacanya dengan <code>ref('channel_names')</code>, sama seperti membaca model. SELECT di bawah adalah isi yang dihasilkan dbt, dengan tabel seed disiapkan lebih dulu:</p>`,
        { setup: STG + "\ncreate table dbt_dev.channel_names (channel text, channel_name text);\ninsert into dbt_dev.channel_names values ('web','Situs web'),('android','Aplikasi Android'),('ios','Aplikasi iOS');", sql: "select n.channel_name, count(*) as order_count\nfrom dbt_dev.stg_app__orders o\njoin dbt_dev.channel_names n on n.channel = o.channel\ngroup by n.channel_name\norder by order_count desc;", note: "Tiga baris: Android 5.426 pesanan, web 4.220, iOS 2.361. Di berkas model, barisnya ditulis <code>join {{ ref('channel_names') }} n</code>." },
        `<p>Kalau kolom CSV berubah, jalankan <code>dbt seed --full-refresh</code> supaya tabelnya dibuat ulang. Seed cocok untuk daftar kecil yang dirawat tangan (kode negara, nama channel). Bukan untuk ekspor data besar, dan jangan pernah untuk password atau data pribadi.</p>`,
      ],
      cek: {
        q: "Mana yang paling cocok dijadikan seed?",
        opsi: [
          { t: "Daftar kode provinsi dan namanya", benar: true, kenapa: "Kecil, jarang berubah, dan dirawat manusia." },
          { t: "Ekspor seluruh transaksi bulan ini", kenapa: "Data besar dimuat oleh proses load, bukan disimpan di repo." },
          { t: "Daftar pengguna beserta password", kenapa: "Rahasia tidak boleh masuk repo." },
        ],
      },
      latihan: ["pipe-04-21"],
    },
    {
      title: "Tabelnya jadi. Isinya benar?",
      isi: [
        `<p><code>ERROR=0</code> hanya berarti database mau menjalankan SQL-mu. Kalau ada pesanan dobel atau status salah ketik, <code>dbt run</code> tetap hijau. Di bab uji kualitas data kamu menulis query yang mencari baris pelanggar. dbt memakai pola yang sama: satu uji adalah SELECT yang mengambil baris gagal, dan lulus kalau hasilnya nol baris.</p>
<p>Uji bawaannya ada empat, dipasang di kolom lewat kunci <code>data_tests</code>:</p>
<ul><li><code>unique</code>: tidak ada nilai dobel.</li>
<li><code>not_null</code>: tidak ada NULL.</li>
<li><code>accepted_values</code>: hanya nilai di daftar <code>values</code>.</li>
<li><code>relationships</code>: setiap nilai ada di kolom <code>field</code> model lain (<code>to</code>), pemeriksaan orphan.</li></ul>`,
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
                field: order_id`,
          note: "Enam uji. Daftar nilai diambil dari kamus data: lima status, tiga channel. Sejak dbt 1.10.5, isian uji seperti values dan to ditulis di bawah arguments. Nama kunci yang lama, tests, masih diterima. description dipakai untuk dokumentasi." },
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
        description: Jumlah qty x unit_price dikurangi discount untuk semua baris pesanan, dalam rupiah, tanpa ongkos kirim.`,
          note: "Dua uji lagi, jadi totalnya 8." },
        `<p>Di balik layar, uji <code>unique</code> pada <code>order_id</code> hanyalah query ini:</p>`,
        { setup: STG, expectEmpty: true, sql: "select *\nfrom (\n    select order_id\n    from dbt_dev.stg_app__orders\n    where order_id is not null\n    group by order_id\n    having count(*) > 1\n) validation_errors;",
          note: "Nol baris, jadi lulus. Kalau ada nomor pesanan dobel, ia muncul di sini dan dbt melaporkannya sebagai gagal." },
        { lang: "shell", code: String.raw`dbt test`,
          note: "Nama uji dibentuk dari jenis uji, model, dan kolom. Uji yang gagal ditandai FAIL diikuti jumlah barisnya. Dua baris keluaran di atas dipotong dari contoh yang disusun dari format pesan dbt.",
          keluaran: String.raw`8 of 8 PASS unique_stg_app__orders_order_id ..................................... [PASS in 0.07s]

Done. PASS=8 WARN=0 ERROR=0 SKIP=0 NO-OP=0 REUSED=0 TOTAL=8` },
        `<p>Uji juga bisa dipasang di source. Pilih uji dari aturan datanya. Kamus data menyebut <code>voucher_code</code> NULL kalau pesanan tanpa voucher, jadi <code>not_null</code> di kolom itu gagal dengan 9.967 baris padahal datanya benar.</p>`,
      ],
      cek: {
        q: "Uji <code>accepted_values</code> untuk <code>status</code> tiba-tiba <code>FAIL 12</code>. Sumbernya baru menambah status baru yang sah. Apa yang kamu lakukan?",
        opsi: [
          { t: "Pastikan artinya, lalu tambahkan ke daftar <code>values</code>", benar: true, kenapa: "Ujinya bekerja: ada nilai di luar aturan. Kalau aturannya memang berubah, daftar di YAML ikut diubah." },
          { t: "Hapus uji itu supaya run berikutnya kembali hijau", kenapa: "Status salah ketik besok juga akan lolos tanpa ada yang tahu." },
          { t: "Hapus 12 baris itu dari model staging dengan <code>where</code>", kenapa: "Pesanan sah hilang dari laporan, dan angkanya jadi terlalu kecil." },
        ],
      },
      latihan: ["pipe-04-09", "pipe-04-10"],
    },
    {
      title: "Aturan milik TokoKita tidak ada di empat uji bawaan",
      isi: [
        `<p>Tim keuangan punya aturan: nilai bersih pesanan tidak boleh negatif. Itu tidak ada di empat uji bawaan. Ada dua cara menulis uji sendiri. Yang pertama <b>uji singular</b>: satu berkas <code>.sql</code> di folder <code>tests</code> berisi SELECT yang mencari baris pelanggar. Nol baris berarti lulus. Berkas seperti ini tidak diberi titik koma.</p>`,
        { lang: "file", filename: "tests/assert_net_amount_tidak_negatif.sql", code: `select *
from {{ ref('fct_orders') }}
where net_amount < 0`, note: "Nama uji sama dengan nama berkasnya. Jalankan dengan <code>dbt test</code>, sama seperti uji lain." },
        { setup: STG + "\ncreate view dbt_dev.fct_orders as select order_id, sum(net_amount) as net_amount from dbt_dev.stg_app__order_items group by order_id;", expectEmpty: true, sql: "select *\nfrom dbt_dev.fct_orders\nwhere net_amount < 0;", note: "Tidak ada baris, jadi lulus. Potongan tidak pernah melebihi nilai barang." },
        `<p>Cara kedua: <b>uji generic</b> buatan sendiri, supaya satu aturan bisa dipasang di banyak kolom. Ia ditulis sekali dengan <code>{% test %}</code> di <code>tests/generic</code> (atau <code>macros</code>):</p>`,
        { lang: "file", filename: "tests/generic/positif.sql", code: `{% test positif(model, column_name) %}
select *
from {{ model }}
where {{ column_name }} <= 0
{% endtest %}`, note: "<code>model</code> dan <code>column_name</code> diisi dbt dari tempat uji dipasang." },
        { lang: "file", filename: "models/staging/_staging.yml (potongan)", code: `      - name: qty
        data_tests:
          - positif:
              config:
                severity: warn`, note: "Ditambahkan di kolom stg_app__order_items. <code>severity: warn</code> membuat kegagalan hanya berupa peringatan. Bawaannya <code>error</code>." },
      ],
      cek: {
        q: "Aturan \"harga tidak boleh nol\" perlu dipasang di lima kolom berbeda. Apa yang kamu tulis?",
        opsi: [
          { t: "Satu uji generic, lalu dipasang di YAML", benar: true, kenapa: "Ditulis sekali, dipakai di lima kolom." },
          { t: "Lima berkas uji singular yang hampir sama", kenapa: "Bisa, tetapi setiap perubahan aturan harus diubah lima kali." },
          { t: "Uji accepted_values dengan daftar harga", kenapa: "Harga bukan daftar pilihan yang bisa ditulis habis." },
        ],
      },
      latihan: ["pipe-04-22"],
    },
    {
      title: "Tabelnya ada, tetapi kapan terakhir diisi?",
      isi: [
        `<p>Semua uji hijau, laporan tetap basi, karena pemuatan data berhenti sejak kemarin. Uji kolom tidak melihat itu. <b>Source freshness</b> memeriksa umur data terbaru di tabel source: dbt membaca nilai waktu terbesar dari satu kolom, lalu membandingkannya dengan jam sekarang. Kalau selisihnya melewati batas yang kamu tulis, dbt memberi tahu.</p>`,
        { lang: "file", filename: "models/staging/_sources.yml (tambahan)", code: `sources:
  - name: app
    tables:
      - name: orders
        config:
          loaded_at_field: updated_at
          freshness:
            warn_after: {count: 12, period: hour}
            error_after: {count: 24, period: hour}`, note: "<code>loaded_at_field</code> adalah kolom waktunya. Idealnya kolom waktu data dimuat; di sini dipakai <code>updated_at</code>. <code>period</code> bisa <code>minute</code>, <code>hour</code>, atau <code>day</code>. dbt menganggap waktu tanpa zona sebagai UTC. Kalau kolommu mencatat WIB, tulis <code>\"updated_at at time zone 'Asia/Jakarta'\"</code>, supaya umurnya tidak terhitung 7 jam lebih muda." },
        { lang: "shell", code: String.raw`dbt source freshness`, note: "Hanya memeriksa source. Lewat batas <code>warn_after</code> jadi peringatan, lewat <code>error_after</code> jadi gagal. <code>dbt build</code> tidak menjalankan pemeriksaan ini, jadi panggil sendiri, misalnya sebelum build di jadwalmu." },
        { sql: "select max(updated_at) as terbaru,\n       round(extract(epoch from (timestamp '2025-11-01 12:00' - max(updated_at))) / 3600, 1) as umur_jam\nfrom app.orders;", note: "Ini hitungan yang sama dengan jam dianggap 1 November 2025 pukul 12:00. Umurnya lebih dari 12 jam tetapi belum 24, jadi hasilnya peringatan." },
      ],
      cek: {
        q: "Batas <code>warn_after</code> 6 jam, <code>error_after</code> 12 jam. Data terbaru berumur 9 jam. Hasilnya?",
        opsi: [
          { t: "Peringatan", benar: true, kenapa: "Lewat batas peringatan, belum lewat batas gagal." },
          { t: "Gagal", kenapa: "Batas gagalnya 12 jam, belum terlewati." },
          { t: "Lulus tanpa catatan", kenapa: "Umur data sudah melewati batas 6 jam." },
        ],
      },
      latihan: ["pipe-04-23"],
    },
    {
      title: "Besok datang 365 baris. Bangun semuanya lagi?",
      isi: [
        `<p>Ekstrak susulan datang: <code>raw.orders_batch2</code>, 365 baris. Membangun ulang 12.007 pesanan untuk itu masih cepat, tetapi tidak selamanya. <b>Model incremental</b> dibangun sebagai tabel: run pertama memproses semua baris, run berikutnya hanya yang kamu saring. Ini load bertahap dengan watermark yang sudah kamu kenal, ditulis sebagai satu SELECT.</p>
<p>Supaya data asli tidak berubah, latihannya memakai tabel pendaratan <code>raw.orders_landing</code>, salinan <code>app.orders</code>:</p>`,
        { lang: "shell", code: String.raw`docker exec pg18 psql -U postgres -d tokokita -c "create table raw.orders_landing as select order_id, customer_id, order_ts, channel, status, shipping_fee, voucher_code, updated_at from app.orders"`,
          note: "Membuat tabel pendaratan berisi 12007 baris. Jalankan sekali saja." },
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
from {{ source('raw', 'orders_landing') }}`,
          note: "Tambahkan juga source baru di _sources.yml: blok - name: raw dengan tables: - name: orders_landing, sejajar dengan source app." },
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
{% endif %}`,
          note: "Satu baris per pesanan dengan status terbaru. config() menimpa +materialized: table dari folder marts. Blok {% if is_incremental() %} hanya ikut di run kedua dan seterusnya." },
        `<ul><li><code>is_incremental()</code> benar kalau tiga syarat terpenuhi: tabelnya sudah ada, model diatur <code>materialized='incremental'</code>, dan perintah tidak memakai <code>--full-refresh</code>. SQL harus benar dalam kedua keadaan.</li>
<li><code>{{ this }}</code> adalah tabel model ini sendiri. <code>max(updated_at)</code>-nya menjadi watermark.</li>
<li><code>unique_key</code> adalah kolom grain. Baris yang kuncinya sudah ada diganti. dbt-postgres memakai cara <code>delete+insert</code> kalau kunci diisi, dan <code>append</code> (hanya menambah) kalau tidak. Kolom kunci tidak boleh NULL.</li></ul>`,
        { judul: "Run kedua, diikuti untuk tiga pesanan", langkah: [
          { t: "<p>Sesudah run pertama, watermark-nya 2025-10-31 23:20:33, milik pesanan 112006. Pesanan 112008 belum ada.</p>",
            tabel: "select order_id, status, updated_at from app.orders where order_id in (111445, 112006, 112008) order by order_id" },
          { t: "<p>Ekstrak susulan dimuat. Ia membawa status baru 111445 dan pesanan baru 112008.</p>",
            tabel: "select order_id, status, updated_at from raw.orders_batch2 where order_id in (111445, 112008) order by order_id" },
          { t: "<p>SELECT mengambil baris dengan <code>updated_at</code> mulai dari watermark. 112006 ikut karena memakai <code>&gt;=</code>.</p>",
            tabel: "select order_id, status, updated_at from (select order_id, status, updated_at from app.orders union all select order_id, status, updated_at from raw.orders_batch2) t where order_id in (111445, 112006, 112008) and updated_at >= timestamp '2025-10-31 23:20:33' order by order_id" },
          { t: "<p>Nomor yang sudah ada dihapus dulu, lalu ketiga baris dimasukkan. Tidak ada yang dobel: 111445 sekarang <code>returned</code>.</p>",
            tabel: "select * from (values (111445, 'diganti'), (112006, 'diganti dengan isi yang sama'), (112008, 'ditambah')) t(order_id, nasibnya)" },
        ] },
        { lang: "shell", code: String.raw`dbt run
docker exec pg18 psql -U postgres -d tokokita -c "insert into raw.orders_landing select * from raw.orders_batch2"
dbt run --select orders_latest
docker exec pg18 psql -U postgres -d tokokita -c "select count(*) from dbt_dev.orders_latest"`,
          note: "Run pertama membangun 12007 baris. Run kedua hanya memproses 366: 365 susulan ditambah 112006. Potongan baris keluaran run kedua disusun dari format pesan dbt.",
          keluaran: String.raw`1 of 1 OK created sql incremental model dbt_dev.orders_latest ............ [INSERT 0 366 in 0.18s]` },
        `<p>Dari 365 baris susulan, 75 adalah pesanan lama yang diganti dan 290 pesanan baru, sehingga isinya menjadi 12.297 baris.</p>
<h3>Kalau harus dibangun ulang dari nol</h3>
<p>Saat logika model berubah, tabelnya dibangun ulang dengan <code>dbt run --full-refresh --select orders_latest</code>. Perintah itu membaca seluruh tabel pendaratan sekaligus, dan di sana 75 pesanan punya dua versi. <code>unique_key</code> hanya mengganti baris yang sudah ada di tabel tujuan, jadi kedua versi masuk dan uji <code>unique</code> gagal. Karena itu sisakan dulu versi terbaru per pesanan:</p>`,
        { lang: "file", filename: "models/marts/orders_latest.sql (aman dibangun ulang)", code: `{{ config(materialized='incremental', unique_key='order_id') }}

with baru as (
    select *,
        row_number() over (partition by order_id order by updated_at desc) as urutan
    from {{ ref('stg_raw__orders_landing') }}
    {% if is_incremental() %}
    where updated_at >= (select coalesce(max(updated_at), '1900-01-01') from {{ this }})
    {% endif %}
)

select order_id, customer_id, order_date, channel, status, updated_at
from baru
where urutan = 1`, note: "Tanpa <code>urutan = 1</code>, membangun ulang menghasilkan 12.372 baris untuk 12.297 pesanan." },
      ],
      cek: {
        q: "Model incremental-mu lupa diberi <code>unique_key</code>. Apa yang terjadi pada run kedua dengan data susulan yang sama?",
        opsi: [
          { t: "Pesanan yang berubah muncul dua kali", benar: true, kenapa: "Tanpa kunci, dbt-postgres hanya menambah baris, jadi versi lama dan baru sama-sama tinggal di tabel." },
          { t: "Run kedua ditolak karena kuncinya tidak ada", kenapa: "Tidak ada error. Itu yang membuat kesalahan ini sering baru ketahuan dari angka laporan." },
          { t: "Semua baris diproses ulang seperti run pertama", kenapa: "Filter is_incremental() tetap dipakai. Yang berubah hanya cara baris dimasukkan." },
        ],
      },
      latihan: ["pipe-04-11", "pipe-04-14", "pipe-04-13"],
    },
    {
      title: "Status kemarin sudah tertimpa. Bagaimana melihatnya lagi?",
      isi: [
        `<p>Pesanan 111445 dulu <code>completed</code>, sekarang <code>returned</code>. Model incremental tadi hanya menyimpan status terbaru, jadi status lama hilang. <b>Snapshot</b> menyimpan riwayatnya: setiap kali sebuah baris berubah, versi lama ditutup dan versi baru ditambahkan. Ini pola SCD tipe 2 yang sudah kamu kenal dari bab pemodelan data.</p>`,
        { lang: "file", filename: "snapshots/orders_snapshot.yml", code: `snapshots:
  - name: orders_snapshot
    relation: ref('orders_latest')
    config:
      schema: snapshots
      unique_key: order_id
      strategy: timestamp
      updated_at: updated_at`, note: "<code>unique_key</code> menandai baris yang sama. Sumbernya harus satu baris per kunci, dan dbt tidak memeriksanya. Karena itu yang dipotret <code>orders_latest</code>, bukan tabel pendaratan yang berisi dua versi untuk 75 pesanan. Strategi <code>timestamp</code> mengenali perubahan dari kolom <code>updated_at</code>. Strategi <code>check</code> membandingkan kolom di <code>check_cols</code>, untuk sumber tanpa kolom waktu yang bisa dipercaya." },
        { lang: "shell", code: String.raw`dbt snapshot`, note: "Jalankan terjadwal. Perubahan yang terjadi dan tertimpa di antara dua pemanggilan tidak ikut terekam. Snapshot tidak bisa dibangun ulang dari nol: riwayat yang hilang tidak bisa dihitung lagi." },
        `<p>dbt menambah kolom <code>dbt_valid_from</code> dan <code>dbt_valid_to</code> (kosong untuk versi yang masih berlaku), juga <code>dbt_scd_id</code> dan <code>dbt_updated_at</code>. Andaikan snapshot sudah jalan sekali sebelum ekstrak susulan dimuat, lalu sekali lagi sesudahnya. Isinya untuk pesanan itu seperti tiruan berikut:</p>`,
        { sql: "with v as (\n  select order_id, status, updated_at from app.orders where order_id = 111445\n  union all\n  select order_id, status, updated_at from raw.orders_batch2 where order_id = 111445\n)\nselect order_id, status, updated_at as dbt_valid_from,\n       lead(updated_at) over (partition by order_id order by updated_at) as dbt_valid_to\nfrom v\norder by dbt_valid_from;", note: "Dua baris: <code>completed</code> berlaku sampai saat <code>returned</code> mulai berlaku, dan <code>returned</code> masih berlaku (kosong). Query ini meniru hasilnya, bukan perintah dbt. Kalau snapshot baru dipasang sesudah susulan dimuat, versi <code>completed</code> sudah tertimpa dan tidak pernah terekam, jadi pasang sejak awal." },
      ],
      cek: {
        q: "Di tabel snapshot, bagaimana kamu mengambil versi yang berlaku sekarang?",
        opsi: [
          { t: "Saring <code>dbt_valid_to is null</code>", benar: true, kenapa: "Versi yang masih berlaku belum punya waktu tutup." },
          { t: "Saring <code>dbt_valid_from is null</code>", kenapa: "Setiap versi punya waktu mulai." },
          { t: "Ambil baris pertama saja", kenapa: "Urutan baris tidak dijamin, dan yang pertama bisa versi lama." },
        ],
      },
      latihan: ["pipe-04-24"],
    },
    {
      title: "Baris yang sama ditulis di sepuluh model",
      isi: [
        `<p>Perapian teks <code>lower(trim(...))</code> sudah muncul di dua model, dan akan muncul lagi. <b>Macro</b> adalah potongan SQL bernama yang dipakai ulang, ditulis dengan Jinja di folder <code>macros</code>. Ia mirip fungsi, tetapi hasilnya <b>teks SQL</b> yang disisipkan sebelum database menjalankannya.</p>`,
        { lang: "file", filename: "macros/rapikan.sql", code: `{% macro rapikan(kolom) %}
lower(trim({{ kolom }}))
{% endmacro %}`, note: "Dipanggil di model sebagai <code>{{ rapikan('channel') }} as channel</code>. Teks harus diberi tanda kutip di dalam panggilan." },
        `<p>Jinja juga punya perulangan. Contoh ini membuat tiga kolom hitungan tanpa menulisnya satu per satu:</p>`,
        { lang: "file", filename: "models/marts/jumlah_per_channel.sql", code: `{% set channels = ['web', 'android', 'ios'] %}

select
    order_date,
    {% for c in channels %}
    count(*) filter (where channel = '{{ c }}') as {{ c }}_count{% if not loop.last %},{% endif %}
    {% endfor %}
from {{ ref('stg_app__orders') }}
group by order_date`, note: "<code>{% set %}</code> membuat daftar, <code>{% for %}</code> mengulang, dan <code>loop.last</code> benar pada putaran terakhir supaya koma tidak berlebih." },
        `<p>Untuk melihat SQL jadinya, pakai <code>dbt compile</code>. Hasil file di atas setara dengan ini:</p>`,
        { setup: STG, sql: "select order_date,\n       count(*) filter (where channel = 'web') as web_count,\n       count(*) filter (where channel = 'android') as android_count,\n       count(*) filter (where channel = 'ios') as ios_count\nfrom dbt_dev.stg_app__orders\nwhere order_date between '2024-09-21' and '2024-09-23'\ngroup by order_date\norder by order_date;", note: "Satu baris per tanggal dengan tiga kolom. <code>where</code> tanggal hanya ditambahkan di sini supaya tabelnya pendek." },
        `<aside class="jebak"><p>Macro yang terlalu pintar membuat SQL sulit dibaca. Pakai kalau potongannya benar-benar berulang.</p></aside>`,
      ],
      cek: {
        q: "Apa yang dihasilkan <code>{{ rapikan('status') }}</code> dengan macro di atas?",
        opsi: [
          { t: "Teks <code>lower(trim(status))</code>", benar: true, kenapa: "Macro menyisipkan teks SQL, lalu database yang menghitungnya." },
          { t: "Nilai status yang sudah huruf kecil", kenapa: "Saat kompilasi belum ada data yang dibaca." },
          { t: "Sebuah view bernama rapikan", kenapa: "Macro tidak membuat objek di database." },
        ],
      },
      latihan: ["pipe-04-25"],
    },
    {
      title: "Satu perintah, dan catatan untuk orang berikutnya",
      isi: [
        `<p>Jawaban untuk tim keuangan sekarang tinggal satu baris di terminal. <code>dbt build</code> menjalankan model dan uji dalam urutan DAG, dan setiap model diuji tepat setelah dibangun. Kalau ujinya gagal, model yang bergantung padanya ditandai <code>SKIP</code>, sehingga angka yang salah tidak menjalar ke laporan. Uji yang cukup memberi peringatan diatur dengan <code>severity: warn</code>.</p>
<p>Lengkapi dulu uji untuk <code>orders_latest</code>:</p>`,
        { lang: "file", filename: "models/marts/_marts.yml (tambahan)", code: `  - name: orders_latest
    description: Satu baris per pesanan dengan status terbaru, diperbarui secara incremental.
    columns:
      - name: order_id
        data_tests:
          - unique
          - not_null`,
          note: "Tambahkan di bawah fct_orders di _marts.yml, dengan indentasi yang sama. Total uji menjadi 10." },
        { lang: "shell", code: String.raw`dbt build`,
          note: "Tanpa tambahan dari halaman seed, uji buatan sendiri, snapshot, dan macro: 5 model dibangun (yang ephemeral tidak) dan 10 uji dijalankan, jadi PASS=15. Tiap tambahan itu ikut dihitung oleh dbt build, jadi angkamu bisa lebih besar. Baris terakhir disusun dari format pesan dbt.",
          keluaran: String.raw`Done. PASS=15 WARN=0 ERROR=0 SKIP=0 NO-OP=0 REUSED=0 TOTAL=15` },
        `<h3>Supaya tidak bergantung pada ingatan lagi</h3>
<p>Urutan sudah ada di kode. Arti tabel dan kolom ditulis di kunci <code>description</code>, di YAML yang sama dengan uji: grain model, dan kolom yang tidak jelas dari namanya seperti <code>net_amount</code>.</p>
<p><code>dbt docs generate</code> menyalin <code>index.html</code>, menulis <code>manifest.json</code> (isi proyek), dan bertanya ke katalog database untuk membuat <code>catalog.json</code> (kolom dan tipe). <code>dbt docs serve</code> membuka situsnya di port 8080, lengkap dengan diagram DAG.</p>
<p>Diagram itu disebut <b>lineage</b>: jejak asal data, dari source sampai tabel laporan. Orang baru bisa mengklik <code>fct_orders</code> dan melihat dari tabel mana angkanya datang. Untuk penjelasan panjang yang dipakai di beberapa tempat, tulis satu <i>doc block</i> di berkas <code>.md</code> dengan <code>{% docs nama %}</code> sampai <code>{% enddocs %}</code>, lalu rujuk dari YAML dengan <code>description: '{{ doc("nama") }}'</code>.</p>`,
        { lang: "shell", code: String.raw`dbt docs generate
dbt docs serve`,
          note: "Jalankan generate dulu, karena serve membaca berkas yang dibuatnya. Ctrl+C menghentikan server." },
        `<p>Proyek dbt hanyalah berkas teks, jadi disimpan di Git: perubahan lewat branch dan pull request, dan rekan membaca perubahan SQL-nya (diff). <code>profiles.yml</code> dan <code>.venv</code> tidak ikut.</p>
<aside class="kerja"><p>Microsoft Fabric punya panduan memakai dbt dengan Fabric Warehouse lewat adapter <code>dbt-fabric</code>, dipasang dengan pip. Pindah database berarti pasang adapter baru, ganti <code>type</code> di <code>profiles.yml</code>, lalu bangun ulang. SQL khusus satu dialek, seperti <code>::date</code>, tetap perlu ditulis ulang.</p></aside>`,
      ],
      cek: {
        q: "Uji <code>unique</code> di <code>stg_app__orders</code> gagal saat <code>dbt build</code> malam. Apa isi <code>fct_orders</code> keesokan paginya?",
        opsi: [
          { t: "Masih isi dari build sebelumnya", benar: true, kenapa: "fct_orders bergantung pada model yang ujinya gagal, jadi dilewati dan tabel lamanya tidak disentuh." },
          { t: "Isi baru, termasuk baris yang dobel", kenapa: "Itu yang terjadi dengan dbt run lalu dbt test: tabel sudah dibangun sebelum uji dijalankan." },
          { t: "Kosong, karena dbt menghapusnya dulu", kenapa: "SKIP berarti dbt tidak melakukan apa pun pada model itu, termasuk menghapus." },
        ],
      },
      latihan: ["pipe-04-15", "pipe-04-17", "pipe-04-18"],
    },
    {
      title: "Ubah satu model, jangan jalankan semuanya",
      isi: [
        `<p>Kamu memperbaiki <code>stg_app__order_items</code>. Menjalankan seluruh proyek untuk satu perbaikan membuang waktu. Pilihan <code>--select</code> (singkatnya <code>-s</code>) menentukan bagian yang dijalankan, dan berlaku untuk <code>run</code>, <code>test</code>, <code>build</code>, <code>seed</code>, <code>snapshot</code>, <code>compile</code>, dan <code>ls</code>.</p>
<div class="tw"><table class="t"><tr><th>Pilihan</th><th>Yang ikut</th></tr>
<tr><td><code>--select fct_orders</code></td><td>model itu saja</td></tr>
<tr><td><code>--select stg_app__order_items+</code></td><td>model itu dan semua yang bergantung padanya (hilir)</td></tr>
<tr><td><code>--select +fct_orders</code></td><td>model itu dan semua yang dibutuhkannya (hulu)</td></tr>
<tr><td><code>--select marts</code></td><td>semua model di folder <code>marts</code></td></tr>
<tr><td><code>--select source:app+</code></td><td>semua yang bergantung pada source <code>app</code></td></tr>
<tr><td><code>--exclude nama</code></td><td>membuang dari pilihan</td></tr></table></div>`,
        { lang: "shell", code: String.raw`dbt ls --select stg_app__order_items+
dbt build --select stg_app__order_items+`, note: "<code>dbt ls</code> hanya menampilkan daftar yang terpilih, tanpa menjalankan apa pun. Periksa dulu di sana, baru bangun." },
        { judul: "Apa yang ikut dari stg_app__order_items+", langkah: [
          { t: "<p>Model itu sendiri dibangun.</p>", tabel: "select * from (values ('stg_app__order_items', 'dipilih')) t(model, alasan)" },
          { t: "<p>Lalu hilirnya, menurut DAG.</p>", tabel: "select * from (values ('int_order_items_summed_to_orders', 'membaca stg_app__order_items'), ('fct_orders', 'membaca model intermediate')) t(model, alasan)" },
        ] },
      ],
      cek: {
        q: "Kamu ingin membangun <code>fct_orders</code> beserta semua yang dibutuhkannya. Pilihan yang benar?",
        opsi: [
          { t: "<code>--select +fct_orders</code>", benar: true, kenapa: "Tanda + di depan berarti hulunya ikut." },
          { t: "<code>--select fct_orders+</code>", kenapa: "Itu memilih model tersebut beserta hilirnya." },
          { t: "<code>--exclude fct_orders</code>", kenapa: "Itu justru membuang model tersebut dari pilihan." },
        ],
      },
      latihan: ["pipe-04-26"],
    },
  ],
  perintah: [
    { kelompok: "Menyiapkan", bentuk: "py -m venv .venv\npython -m pip install dbt-postgres\ndbt --version\ndbt debug", arti: "Memasang dbt Core dan memeriksa sambungan.", lain: true },
    { kelompok: "Berkas proyek", bentuk: "dbt_project.yml\nprofiles.yml\nmodels/staging/, models/intermediate/, models/marts/\nseeds/, snapshots/, macros/, tests/", arti: "Struktur proyek dan isinya per folder.", lain: true },
    { kelompok: "Menulis model", bentuk: "{{ source('app', 'orders') }}\n{{ ref('nama_model') }}\n{{ config(materialized='table') }}", arti: "Membaca source dan model lain, mengatur cara disimpan (view, table, ephemeral, incremental).", lain: true },
    { bentuk: "{% if is_incremental() %}\n  where updated_at >= (select max(updated_at) from {{ this }})\n{% endif %}", arti: "Menyaring hanya baris baru pada run incremental.", lain: true },
    { kelompok: "Jinja dan macro", bentuk: "{% macro nama(argumen) %} ... {% endmacro %}\n{% set x = [...] %}\n{% for a in x %} ... {% endfor %}", arti: "Potongan SQL yang dipakai ulang.", lain: true },
    { kelompok: "Menguji", bentuk: "data_tests: unique, not_null, accepted_values, relationships\n{% test nama(model, column_name) %}\nconfig: severity: warn\ntests/nama.sql", arti: "Uji bawaan, uji generic buatan sendiri, tingkat keparahan, dan uji singular.", lain: true },
    { bentuk: "loaded_at_field: updated_at\nfreshness: warn_after / error_after\ndbt source freshness", arti: "Memeriksa umur data di source.", lain: true },
    { kelompok: "Data tambahan", bentuk: "dbt seed\ndbt seed --full-refresh\ndbt snapshot\nstrategy: timestamp / check\ndbt_valid_from, dbt_valid_to", arti: "Memuat CSV kecil, dan menyimpan riwayat perubahan baris.", lain: true },
    { kelompok: "Menjalankan", bentuk: "dbt run\ndbt test\ndbt build\ndbt compile\ndbt run --full-refresh --select nama", arti: "Membangun, menguji, atau keduanya sesuai urutan DAG.", lain: true },
    { bentuk: "--select nama\n--select nama+\n--select +nama\n--exclude nama\ndbt ls --select ...", arti: "Memilih bagian proyek yang dijalankan.", lain: true },
    { kelompok: "Dokumentasi", bentuk: "description:\n{% docs nama %} ... {% enddocs %}\ndbt docs generate\ndbt docs serve", arti: "Menulis arti data dan melihat lineage.", lain: true },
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
    "Model incremental: filter di dalam is_incremental() memakai max dari {{ this }}; unique_key mengganti baris lama; --full-refresh membangun ulang dari nol, jadi sisakan dulu satu versi per kunci.",
    "Uji bawaan unique, not_null, accepted_values, relationships ditulis di YAML; uji lulus kalau SELECT-nya mengembalikan nol baris.",
    "Seed memuat CSV kecil; snapshot menyimpan riwayat baris; macro memakai ulang potongan SQL.",
    "Uji sendiri berupa uji singular atau uji generic; dbt source freshness memeriksa umur data dan tidak ikut dbt build.",
    "--select nama+ memilih model dan hilirnya, +nama beserta hulunya.",
    "dbt build menjalankan model dan uji sesuai DAG dan melewati model sesudah uji yang gagal; dbt docs generate dan dbt docs serve menampilkan dokumentasi.",
  ],
  drills,
};
