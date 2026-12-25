// Bab 1 Data Modeling & Warehouse: OLTP dan OLAP, diagram ER, normalisasi, gudang data, lapisan data, ETL dan ELT.

// Tabel lebar tiruan: setiap pesanan pelanggan 1–10 membawa salinan nama, kota, dan provinsi pelanggan.
// Lalu dibuat dua kesalahan pembaruan: pelanggan 3 hanya diubah kotanya di pesanan sejak 1 Juni 2025,
// dan satu pesanan pelanggan 9 diubah kotanya tanpa mengubah provinsinya.
import { drills, SETUP_LEBAR } from "./soal/model-01.js";


// Tabel tiruan yang melanggar 1NF: semua kode produk satu pesanan ditulis dalam satu sel.
const SETUP_DAFTAR = `create schema latihan;
create table latihan.pesanan_daftar as
select i.order_id, string_agg(p.sku, ', ' order by i.line_no) as daftar_sku
from app.order_items i
join app.products p on p.product_id = i.product_id
where i.order_id between 100001 and 100015
group by i.order_id;`;

export default {
  id: "model-01",
  part: "model",
  title: "Dari aplikasi ke gudang data",
  minutes: 75,
  goals: [
    "Membedakan database untuk menjalankan aplikasi (OLTP) dan database untuk analisis (OLAP).",
    "Membaca diagram ER tabel <code>app.*</code> dan membuktikan relasinya dengan query.",
    "Mengenali pelanggaran bentuk normal pertama, kedua, dan ketiga, serta anomali yang ditimbulkannya.",
    "Menjelaskan gudang data, data mart, lapisan raw/staging/core/mart, dan padanannya di arsitektur medallion.",
    "Membedakan ETL dan ELT.",
  ],
  terms: [
    { term: "oltp", def: "<i>Online Transaction Processing</i>: database yang melayani aplikasi sehari-hari. Setiap perintahnya kecil dan cepat, misalnya mencatat satu pesanan atau mengubah status satu pesanan. Di TokoKita, skema <code>app</code>." },
    { term: "olap", def: "<i>Online Analytical Processing</i>: pemakaian database untuk analisis, yaitu query yang membaca dan meringkas banyak baris sekaligus, misalnya penjualan per bulan." },
    { term: "diagram er", def: "Diagram <i>Entity-Relationship</i> (entitas dan relasi): gambar tabel-tabel beserta garis yang menunjukkan kolom mana merujuk ke tabel mana, dan apakah relasinya satu-ke-satu atau satu-ke-banyak." },
    { term: "kunci gabungan", def: "Kunci utama yang terdiri dari lebih dari satu kolom, misalnya <code>(order_id, line_no)</code> di <code>app.order_items</code>." },
    { term: "normalisasi", def: "Cara menyusun tabel supaya setiap fakta disimpan tepat di satu tempat. Hasilnya diukur dengan bentuk normal (1NF, 2NF, 3NF)." },
    { term: "1nf", def: "Bentuk normal pertama: setiap sel berisi satu nilai, tidak ada kolom berulang seperti produk_1, produk_2, dan setiap baris bisa dibedakan dengan kunci." },
    { term: "2nf", def: "Bentuk normal kedua: sudah 1NF, dan setiap kolom yang bukan kunci bergantung pada seluruh kunci, bukan hanya sebagian kunci gabungan." },
    { term: "3nf", def: "Bentuk normal ketiga: sudah 2NF, dan tidak ada kolom bukan kunci yang ditentukan oleh kolom bukan kunci lain (misalnya provinsi ditentukan oleh kota)." },
    { term: "anomali update", def: "Data menjadi tidak konsisten karena satu fakta disimpan di banyak baris, lalu hanya sebagian baris yang diubah. Tabel seperti itu juga bermasalah saat menambah dan menghapus data, seperti contoh di bab ini." },
    { term: "gudang data", def: "<i>Data warehouse</i>: database khusus analisis yang mengumpulkan data dari banyak sumber, merapikannya, dan menyimpan riwayatnya." },
    { term: "data mart", def: "Bagian gudang data yang disiapkan untuk satu tim atau satu topik, misalnya ringkasan penjualan untuk tim keuangan." },
    { term: "lapisan raw/staging/core/mart", def: "Urutan tempat data di gudang data: raw (mentah, apa adanya), staging (sudah dirapikan per sumber), core (sudah digabung dan konsisten antar sumber), mart (siap dipakai tim tertentu)." },
    { term: "medallion", def: "Pembagian lapisan data yang memakai nama medali: bronze (perunggu, data mentah yang disimpan persis seperti saat datang), silver (perak, data yang sudah diperbaiki dan diseragamkan), gold (emas, data yang disusun untuk laporan)." },
    { term: "etl", def: "<i>Extract, Transform, Load</i>: data diambil dari sumber, diubah dan dibersihkan sebelum dimuat, lalu dimuat ke gudang data dalam keadaan sudah rapi." },
    { term: "elt", def: "<i>Extract, Load, Transform</i>: data diambil dari sumber dan dimuat apa adanya ke gudang data, lalu diubah di tempat data itu disimpan, misalnya dengan SQL di dalam gudang data." },
  ],
  introduces: [],
  sections: [
    {
      title: "OLTP: database untuk menjalankan aplikasi",
      html: `<p>Skema <code>app</code> adalah database milik aplikasi TokoKita. Setiap kali pelanggan memesan, aplikasi menambah satu baris di <code>app.orders</code> dan beberapa baris di <code>app.order_items</code>. Setiap kali kurir menyerahkan paket, aplikasi mengubah status satu pesanan.</p>
<p>Pemakaian seperti ini disebut <b>OLTP</b> (<i>Online Transaction Processing</i>, pengolahan transaksi saat itu juga). Ciri-cirinya:</p>
<ul><li>Setiap perintah hanya menyentuh sedikit baris, biasanya dicari lewat kunci utama seperti <code>order_id</code>.</li>
<li>Perintahnya sangat banyak dan harus cepat, karena pelanggan sedang menunggu.</li>
<li>Yang disimpan adalah keadaan terbaru. Kamus data menulis bahwa kalau pelanggan pindah kota, nilai lama di <code>app.customers</code> ditimpa.</li></ul>`,
      examples: [{ sql: "select o.order_id, o.status, i.line_no, i.product_id, i.qty, i.unit_price\nfrom app.orders o\njoin app.order_items i on i.order_id = o.order_id\nwhere o.order_id = 100001;", note: "Query khas aplikasi: satu pesanan beserta isinya. Hanya beberapa baris yang dibaca." }],
    },
    {
      title: "OLAP: database untuk analisis",
      html: `<p>Tim bisnis punya pertanyaan lain: berapa pesanan per bulan di setiap channel (tempat pesanan dibuat: web, android, atau ios)? Untuk menjawabnya, query harus membaca ribuan baris lalu meringkasnya. Pemakaian seperti ini disebut <b>OLAP</b> (<i>Online Analytical Processing</i>, pengolahan untuk analisis).</p>
<div class="tw"><table class="t"><tr><th></th><th>OLTP</th><th>OLAP</th></tr>
<tr><td>Pemakai</td><td>aplikasi, pelanggan, petugas</td><td>analis, laporan, tim data</td></tr>
<tr><td>Bentuk perintah</td><td>menambah, mengubah, membaca sedikit baris</td><td>membaca dan meringkas banyak baris</td></tr>
<tr><td>Data yang disimpan</td><td>keadaan terbaru</td><td>riwayat, sering bertahun-tahun</td></tr>
<tr><td>Susunan tabel</td><td>ternormalisasi (dibahas di bawah)</td><td>disusun supaya mudah dibaca dan diringkas</td></tr></table></div>
<p>Query analisis yang berat sebaiknya tidak dijalankan langsung di database aplikasi, karena bisa memperlambat aplikasi yang sedang melayani pelanggan. Itu salah satu alasan data disalin ke database terpisah untuk analisis.</p>`,
      examples: [{ sql: "select date_trunc('month', order_ts)::date as bulan, channel, count(*) as pesanan\nfrom app.orders\nwhere order_ts >= '2025-01-01'\ngroup by date_trunc('month', order_ts), channel\norder by bulan, channel;", note: "Query khas analisis: membaca semua 5.620 pesanan sejak 1 Januari 2025, lalu meringkasnya menjadi satu baris per bulan per channel." }],
    },
    {
      title: "Diagram ER: peta relasi tabel app",
      html: `<p><b>Diagram ER</b> (<i>Entity-Relationship</i>, entitas dan relasi) adalah gambar tabel beserta garis relasinya. Setiap garis berarti satu kolom (<i>foreign key</i>) merujuk ke kunci utama tabel lain. Berikut relasi tabel <code>app</code>, disusun dari struktur tabel di <a href="#kamus">Kamus data</a>. Tanda <code>1 ──&lt;</code> berarti satu baris di kiri berpasangan dengan banyak baris di kanan (relasi satu-ke-banyak).</p>
<pre><code>app.cities      1 ──&lt; app.customers        (customers.city_id)
app.customers   1 ──&lt; app.orders           (orders.customer_id)
app.staff       1 ──&lt; app.orders           (orders.handled_by, boleh kosong)
app.orders      1 ──&lt; app.order_items      (order_items.order_id)
app.products    1 ──&lt; app.order_items      (order_items.product_id)
app.categories  1 ──&lt; app.products         (products.category_id)
app.products    1 ──&lt; app.product_price_history
app.orders      1 ──&lt; app.payments         (payments.order_id)
app.orders      1 ─── 0 atau 1 app.shipments (shipments.order_id juga kunci utamanya)
app.order_items 1 ──&lt; app.returns          (returns.order_id + returns.line_no)
app.categories.parent_id  merujuk ke app.categories (kategori induk)
app.staff.manager_id      merujuk ke app.staff      (atasan langsung)</code></pre>
<p>Relasi di diagram perlu dibuktikan dengan data. Hitungan lengkap di <code>app.payments</code>: 11.261 pesanan punya satu pembayaran, 227 pesanan punya dua, dan 519 pesanan tidak punya pembayaran sama sekali. Jadi relasi pesanan ke pembayaran memang satu-ke-banyak. Sebaliknya, <code>app.shipments</code> punya 11.247 baris dengan 11.247 <code>order_id</code> berbeda, sehingga tidak ada pesanan yang dikirim dua kali.</p>
<p>Kesalahan umum: menganggap setiap pesanan pasti punya pasangan di tabel lain. Ada 760 pesanan tanpa baris di <code>app.shipments</code> (747 berstatus cancelled dan 13 berstatus processing), sesuai kamus data yang menyebut pesanan dibatalkan atau belum dikirim tidak punya baris di sana.</p>`,
      examples: [
        { sql: "select c.customer_id, c.full_name, count(o.order_id) as jumlah_pesanan\nfrom app.customers c\nleft join app.orders o on o.customer_id = c.customer_id\ngroup by c.customer_id, c.full_name\norder by jumlah_pesanan desc\nlimit 5;", note: "Satu pelanggan bisa punya banyak pesanan; pelanggan nomor 655 punya 35. Dengan LEFT JOIN, pelanggan tanpa pesanan tetap ikut dengan jumlah 0." },
        { sql: "select count(*) as baris, count(distinct order_id) as pesanan\nfrom app.shipments;", note: "Dua angka sama, jadi setiap pesanan paling banyak punya satu pengiriman." },
      ],
    },
    {
      title: "Normalisasi dan anomali update",
      html: `<p><b>Normalisasi</b> adalah cara menyusun tabel supaya setiap fakta disimpan tepat di satu tempat. Contohnya, kota tempat tinggal pelanggan hanya disimpan sekali di <code>app.customers</code>, bukan disalin ke setiap pesanannya.</p>
<p>Untuk melihat kenapa ini penting, contoh di bawah memakai tabel tiruan <code>latihan.pesanan_lebar</code>. Tabel ini dibuat oleh bagian <code>setup</code> (perintah persiapan yang dijalankan sebelum query, lalu dibatalkan bersama query). Isinya 87 pesanan milik pelanggan nomor 1 sampai 10, dan setiap barisnya membawa salinan nama, kota, dan provinsi pelanggan. Tabel yang menyalin data dari banyak tabel ke satu tabel seperti ini disebut tabel lebar atau tabel <i>denormal</i> (tidak ternormalisasi).</p>
<p>Lalu disimulasikan dua kesalahan yang biasa terjadi. Pelanggan nomor 3 pindah ke Malang, tapi kotanya hanya diubah di 6 pesanan sejak 1 Juni 2025; 15 pesanan lainnya masih Surabaya. Satu pesanan pelanggan nomor 9 diubah kotanya menjadi Medan, tapi provinsinya tetap Sumatera Selatan. Kesalahan seperti ini disebut <b>anomali update</b>: satu fakta disimpan di banyak baris, lalu hanya sebagian yang diubah. Akibatnya, pertanyaan "pelanggan 3 tinggal di mana?" punya dua jawaban.</p>
<p>Tabel ini juga bermasalah saat menambah dan menghapus data. Saat menambah: pelanggan baru yang belum memesan tidak bisa dicatat, karena setiap baris harus berupa pesanan. Saat menghapus: pelanggan nomor 5 hanya punya 1 pesanan; kalau pesanan itu dihapus, nama dan kotanya ikut hilang.</p>`,
      examples: [{ setup: SETUP_LEBAR, sql: "select customer_id, nama_pelanggan, count(*) as baris, count(distinct kota) as jumlah_kota\nfrom latihan.pesanan_lebar\ngroup by customer_id, nama_pelanggan\norder by customer_id;", note: "Pelanggan nomor 3 dan 9 punya dua kota. Di app.customers, setiap pelanggan hanya punya satu city_id, jadi anomali ini tidak mungkin terjadi di sana." }],
    },
    {
      title: "Bentuk normal pertama (1NF)",
      html: `<p>Tabel memenuhi <b>1NF</b> (bentuk normal pertama) kalau:</p>
<ul><li>Setiap sel berisi satu nilai, bukan daftar.</li>
<li>Tidak ada kolom berulang seperti <code>produk_1</code>, <code>produk_2</code>, <code>produk_3</code>. Di TokoKita, satu pesanan berisi sampai 5 produk; kolom berulang harus disiapkan sebanyak kemungkinan terbanyak, dan pesanan ke-6 tidak akan muat.</li>
<li>Setiap baris bisa dibedakan dengan kunci.</li></ul>
<p>Tabel tiruan <code>latihan.pesanan_daftar</code> melanggar aturan pertama: kolom <code>daftar_sku</code> berisi semua kode produk satu pesanan, dipisah koma. Mencari pesanan yang berisi satu produk masih bisa dengan LIKE, tapi jumlah barang, harga, dan nama produknya tidak bisa diambil tanpa memotong teks lebih dulu. Di <code>app.order_items</code>, setiap produk punya baris sendiri, sehingga bisa langsung digabung dengan <code>app.products</code>.</p>
<p>Soal kunci: nama tidak bisa dipakai untuk membedakan pelanggan. Hitungan lengkap di <code>app.customers</code>: 396 nama dipakai lebih dari satu pelanggan, dengan total 927 pelanggan. Pelanggan nomor 6 dan 10 sama-sama bernama Indah Pane. Karena itu kuncinya <code>customer_id</code>.</p>`,
      examples: [
        { setup: SETUP_DAFTAR, sql: "select order_id, daftar_sku\nfrom latihan.pesanan_daftar\nwhere daftar_sku like '%TK-10469%'\norder by order_id;", note: "Pesanan 100003, 100006, dan 100011 berisi TK-10469. Tapi berapa barangnya dan berapa harganya tidak ada di tabel ini." },
        { sql: "select i.order_id, i.line_no, i.qty, i.unit_price, p.product_name\nfrom app.order_items i\njoin app.products p on p.product_id = i.product_id\nwhere p.sku = 'TK-10469'\n  and i.order_id between 100001 and 100015\norder by i.order_id;", note: "Pesanan yang sama, tapi sekarang lengkap dengan jumlah, harga, dan nama produk." },
      ],
    },
    {
      title: "Bentuk normal kedua (2NF)",
      html: `<p>Tabel memenuhi <b>2NF</b> kalau sudah 1NF, dan setiap kolom yang bukan kunci bergantung pada <i>seluruh</i> kunci. Aturan ini baru berarti kalau kuncinya gabungan. <b>Kunci gabungan</b> adalah kunci utama yang terdiri dari lebih dari satu kolom. Kunci <code>app.order_items</code> adalah gabungan <code>(order_id, line_no)</code>.</p>
<p>Bayangkan kolom <code>order_ts</code> (waktu pesanan) ditaruh di <code>app.order_items</code>. Waktu pesanan hanya ditentukan oleh <code>order_id</code>, yaitu sebagian kunci. Itu pelanggaran 2NF. Akibatnya, waktu satu pesanan disalin ke setiap barisnya, dan bisa berbeda antar baris kalau ada yang salah ubah. Itulah sebabnya <code>order_ts</code>, <code>customer_id</code>, dan <code>status</code> disimpan di <code>app.orders</code>, satu baris per pesanan.</p>`,
      examples: [{ sql: "select count(*) as baris_isi_pesanan, count(distinct order_id) as pesanan\nfrom app.order_items;", note: "Ada 28.495 baris isi pesanan untuk 12.007 pesanan. Kalau order_ts ditaruh di app.order_items, waktu pesanan akan tersimpan 28.495 kali, bukan 12.007 kali." }],
    },
    {
      title: "Bentuk normal ketiga (3NF)",
      html: `<p>Tabel memenuhi <b>3NF</b> kalau sudah 2NF, dan tidak ada kolom bukan kunci yang ditentukan oleh kolom bukan kunci lain. Contohnya, kalau <code>app.customers</code> menyimpan <code>city_name</code> dan <code>province</code>, provinsi sebenarnya ditentukan oleh kota, bukan oleh <code>customer_id</code>. Karena itu TokoKita hanya menyimpan <code>city_id</code> di <code>app.customers</code>; nama kota dan provinsi disimpan sekali di <code>app.cities</code>. 1.500 pelanggan cukup merujuk ke 24 kota.</p>
<p>Pesanan pelanggan 9 di tabel lebar adalah contoh akibat pelanggaran 3NF: kota Medan tercatat di provinsi Sumatera Selatan, padahal <code>app.cities</code> mencatat Medan di Sumatera Utara. Kombinasi yang salah seperti ini bisa dicari dengan membandingkan tabel lebar dengan tabel acuannya.</p>`,
      examples: [{ setup: SETUP_LEBAR, sql: "select p.order_id, p.customer_id, p.kota, p.provinsi, ci.province as provinsi_menurut_app\nfrom latihan.pesanan_lebar p\njoin app.cities ci on ci.city_name = p.kota\nwhere p.provinsi <> ci.province;", note: "Satu baris: pesanan 110744. Di tabel yang ternormalisasi, provinsi tidak bisa salah pasang karena hanya disimpan di app.cities." }],
    },
    {
      title: "Gudang data dan data mart",
      html: `<p><b>Gudang data</b> (<i>data warehouse</i>) adalah database khusus analisis. Isinya disalin dari banyak sumber: database aplikasi, berkas pemasok, catatan aktivitas di situs, dan laporan tim lain. Tiga hal membedakannya dari database aplikasi: datanya sudah dirapikan, sumber yang berbeda sudah disatukan, dan riwayatnya disimpan.</p>
<p>Contoh riwayat dari data TokoKita: <code>app.customers</code> mencatat pelanggan nomor 17 tinggal di Yogyakarta. Itu keadaan terbaru. Tabel <code>raw.customer_snapshot</code> (potret data pelanggan setiap akhir bulan, Januari–Oktober 2025) menunjukkan pelanggan yang sama tinggal di Bekasi sampai Juni 2025. Hitungan lengkapnya, 149 pelanggan tercatat di lebih dari satu kota dalam potret itu. Tanpa gudang data yang menyimpan riwayat, penjualan bulan Maret tidak bisa dihitung per kota tempat tinggal pelanggan saat itu.</p>
<p><b>Data mart</b> adalah bagian gudang data yang disiapkan untuk satu tim atau satu topik, misalnya data mart penjualan untuk tim keuangan. Isinya biasanya ringkasan yang langsung dipakai laporan.</p>`,
      examples: [{ sql: "select s.snapshot_date, s.city_id, ci.city_name\nfrom raw.customer_snapshot s\njoin app.cities ci on ci.city_id = s.city_id\nwhere s.customer_id = 17\norder by s.snapshot_date;", note: "Bekasi dari Januari sampai Juni, Yogyakarta dari Juli sampai Oktober. app.customers hanya menyimpan Yogyakarta." }],
    },
    {
      title: "Lapisan raw, staging, core, dan mart",
      html: `<p>Di dalam gudang data, data biasanya melewati beberapa lapisan. Setiap lapisan adalah kelompok tabel, sering dipisah per skema:</p>
<ol><li><b>Raw</b> (mentah): data disalin apa adanya dari sumber, tanpa diubah. Di TokoKita, skema <code>raw</code>. Contohnya <code>raw.supplier_price_upload</code>: kamus data menyebut kolom <code>supplier</code> berisi nama pemasok "seperti yang diketik". Hasilnya, ada lima tulisan berbeda, termasuk <code>'CV MEKAR ABADI '</code> (dengan spasi di akhir) dan <code>'CV Mekar Abadi'</code>.</li>
<li><b>Staging</b> (tahap persiapan): data dari satu sumber dirapikan. Spasi dibuang, huruf diseragamkan, teks diubah ke tipe yang benar. Setelah TRIM dan UPPER, lima tulisan nama pemasok tadi menjadi tiga.</li>
<li><b>Core</b> (inti): data dari berbagai sumber disatukan dan dibuat konsisten. Contohnya, kode produk dari berkas pemasok dicocokkan dengan <code>app.products</code>. Dari 61 baris berkas, 57 cocok dengan produk di <code>app.products</code>; 4 baris berkode TK-99000, TK-99013, TK-99026, dan TK-99039 tidak ada di sana.</li>
<li><b>Mart</b>: tabel siap pakai untuk satu tim, misalnya jumlah pesanan per bulan per channel seperti contoh di bagian OLAP.</li></ol>
<p>Pembagian yang mirip dikenal dengan nama arsitektur <b>medallion</b> (medali), yang dipakai antara lain di Microsoft Fabric (layanan analisis data milik Microsoft). Menurut dokumentasi Fabric, lapisannya tiga: <i>bronze</i> (perunggu) menyimpan data persis seperti saat datang, tanpa diubah; <i>silver</i> (perak) memperbaiki kesalahan, menyeragamkan format, dan membuang duplikat; <i>gold</i> (emas) menyusun data untuk laporan. Kira-kira, bronze sama dengan raw, silver mencakup staging dan core, dan gold sama dengan mart. Kata "kira-kira" penting: kedua pembagian ini mirip, tetapi tidak persis sama.</p>
<p>Aturan terpenting tetap sama dengan bab membersihkan data mentah: lapisan raw tidak pernah ditimpa. Dokumentasi Fabric menulis hal yang sama untuk bronze: salinan aslinya disimpan sebagai acuan utama. Kalau aturan pembersihan ternyata salah, lapisan berikutnya bisa dibangun ulang dari raw.</p>`,
      examples: [
        { sql: "select supplier, upper(trim(supplier)) as pemasok_rapi, count(*) as baris\nfrom raw.supplier_price_upload\ngroup by supplier, upper(trim(supplier))\norder by pemasok_rapi, supplier;", note: "Kolom pertama isi lapisan raw, kolom kedua hasil perapian di lapisan staging." },
        { sql: "select u.row_no, upper(trim(u.supplier)) as pemasok,\n       'TK-' || substring(replace(upper(trim(u.sku_text)), '-', '') from 3) as sku,\n       p.product_id, p.product_name\nfrom raw.supplier_price_upload u\nleft join app.products p\n  on p.sku = 'TK-' || substring(replace(upper(trim(u.sku_text)), '-', '') from 3)\norder by u.row_no;", note: "Langkah ke lapisan core: kode yang sudah dirapikan dicocokkan dengan app.products. Baris 51 sampai 54 tidak menemukan pasangan, sehingga product_id-nya NULL." },
      ],
    },
    {
      title: "ETL dan ELT",
      html: `<p>Proses memindahkan data dari sumber ke gudang data punya tiga langkah: <i>extract</i> (mengambil data dari sumber), <i>transform</i> (mengubah dan membersihkan), dan <i>load</i> (memuat ke gudang data). Urutannya ada dua:</p>
<ul><li><b>ETL</b> (<i>Extract, Transform, Load</i>): data diubah sebelum dimuat, misalnya dengan program Python (bahasa pemrograman) atau alat khusus, lalu dimuat dalam keadaan sudah rapi. Yang masuk ke gudang data adalah hasil yang sudah diubah.</li>
<li><b>ELT</b> (<i>Extract, Load, Transform</i>): data dimuat apa adanya ke lapisan raw, lalu diubah di tempat data itu disimpan, misalnya dengan SQL di dalam gudang data. Versi mentahnya tetap tersimpan, sehingga pembersihan bisa diulang kapan saja.</li></ul>
<p>Data latihan TokoKita disusun dengan pola ELT: berkas pemasok dan ekstrak susulan <code>raw.orders_batch2</code> (pesanan baru dan pesanan yang berubah status, diterima awal November 2025) sudah dimuat apa adanya ke skema <code>raw</code>, dan kamu merapikannya dengan query seperti di bab ini. ETL tetap dipakai, misalnya kalau data perlu dibersihkan atau diseragamkan selagi dipindahkan. Dokumentasi Microsoft Fabric menyebut kedua cara bisa dipakai, bahkan digabung dalam satu solusi.</p>`,
    },
  ],
  tsql: [
    { pg: "Skema bawaan: public", tsql: "Skema bawaan: dbo", note: "Di PostgreSQL, tabel yang dibuat tanpa nama skema masuk ke skema pertama yang ada di search_path (daftar skema yang dicari); dengan pengaturan bawaan, biasanya skema public. Di SQL Server, nama tanpa skema dicari dulu di skema bawaan pengguna, lalu di dbo; pengguna yang skema bawaannya tidak bisa ditentukan memakai dbo. Tulis selalu nama skemanya, di kedua database." },
    { pg: "app.orders (hanya di database yang sedang tersambung)", tsql: "NamaDatabase.app.orders", note: "SQL Server menerima nama tiga bagian (database.skema.tabel) untuk database lain di server yang sama, sehingga lapisan bisa dipisah per database dan tetap di-query bersama. PostgreSQL hanya menerima nama database yang sama dengan database yang sedang tersambung, jadi lapisan dipisah per skema, seperti app dan raw." },
    { pg: "text", tsql: "varchar(max) atau nvarchar(max)", note: "SQL Server juga punya tipe bernama text, tapi tipe itu akan dihapus di versi mendatang. Jangan dipakai untuk tabel baru." },
    { pg: "numeric(12,2)", tsql: "decimal(12,2) atau numeric(12,2)", note: "Di SQL Server, decimal dan numeric adalah dua nama untuk tipe yang sama." },
    { pg: "boolean", tsql: "bit", note: "bit berisi 1, 0, atau NULL. Teks 'TRUE' dan 'FALSE' diubah menjadi 1 dan 0." },
    { pg: "timestamp", tsql: "datetime2", note: "Hati-hati: timestamp di SQL Server adalah nama lain rowversion, yaitu nomor urut perubahan baris, bukan tanggal dan jam. Untuk tanggal dan jam, pakai datetime2." },
    { pg: "ETL atau ELT dengan SQL biasa", tsql: "SQL biasa, atau SSIS (SQL Server Integration Services)", note: "SSIS adalah alat Microsoft untuk mengambil, mengubah, dan memuat data, termasuk memuat gudang data. Di Windows, SSIS dipasang lewat program instalasi SQL Server; alat untuk merancang alur SSIS tidak ikut terpasang dan dipasang terpisah." },
  ],
  summary: [
    "OLTP melayani aplikasi: banyak perintah kecil, menyimpan keadaan terbaru. OLAP melayani analisis: query yang membaca dan meringkas banyak baris, memakai riwayat.",
    "Diagram ER menunjukkan relasi antar tabel. Buktikan relasinya dengan data: <code>count(*)</code> lawan <code>count(distinct …)</code>, dan GROUP BY dengan HAVING.",
    "Normalisasi menyimpan setiap fakta di satu tempat. 1NF: satu nilai per sel. 2NF: tidak bergantung pada sebagian kunci gabungan. 3NF: tidak ada kolom yang ditentukan kolom bukan kunci lain.",
    "Tabel lebar menyalin fakta ke banyak baris, sehingga rawan anomali update dan bermasalah saat menambah atau menghapus data.",
    "Gudang data mengumpulkan, merapikan, dan menyimpan riwayat data dari banyak sumber. Data mart adalah bagiannya untuk satu tim atau topik.",
    "Lapisan raw → staging → core → mart, kira-kira sepadan dengan bronze → silver → gold. Lapisan raw tidak pernah ditimpa.",
    "ETL membersihkan sebelum memuat; ELT memuat data mentah dulu, lalu membersihkannya di gudang data, misalnya dengan SQL.",
  ],
  drills,
};
