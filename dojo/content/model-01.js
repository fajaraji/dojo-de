// Bab 1 Data Modeling & Warehouse: OLTP dan OLAP, normalisasi, diagram ER, gudang data, lapisan data, ETL dan ELT.

// SETUP_LEBAR (di berkas soal) membuat tabel lebar tiruan: setiap pesanan pelanggan 1–10 membawa salinan nama, kota,
// dan provinsi pelanggan. Lalu dibuat dua kesalahan pembaruan: pelanggan 3 hanya diubah kotanya di pesanan sejak
// 1 Juni 2025, dan satu pesanan pelanggan 9 diubah kotanya tanpa mengubah provinsinya.
import { drills, SETUP_LEBAR } from "./soal/model-01.js";

// Lembar pesanan tiruan yang diketik tangan: empat pesanan Wulan Kusuma, kotanya ditulis tiga macam.
const LEMBAR_ADMIN = `select * from (values
  (103511, '2024-07-26', 'Wulan Kusuma', 'Denpasar'),
  (103754, '2024-08-10', 'Wulan Kusuma', 'Kota Denpasar'),
  (104490, '2024-09-21', 'Wulan Kusuma', 'DPS'),
  (106912, '2025-01-30', 'Wulan Kusuma', 'Denpasar')
) as t(order_id, tanggal, pelanggan, kota)`;
const SETUP_ADMIN = `create schema latihan;
create table latihan.lembar_admin as ${LEMBAR_ADMIN};`;

// Tabel tiruan penugasan agen (BCNF): satu agen hanya menangani satu kategori keluhan.
const AGEN = `select * from (values
  ('Putri', 'retur', 'Rina'),
  ('Putri', 'pengiriman', 'Doni'),
  ('Hendra', 'retur', 'Rina'),
  ('Hendra', 'pembayaran', 'Sari'),
  ('Wulan', 'retur', 'Bima'),
  ('Wulan', 'pengiriman', 'Doni')
) as t(pelanggan, kategori, agen)`;
const SETUP_AGEN = `create schema latihan;
create table latihan.penugasan as ${AGEN};`;

// Tabel tiruan yang melanggar 1NF: semua kode produk satu pesanan ditulis dalam satu sel.
const SETUP_DAFTAR = `create schema latihan;
create table latihan.pesanan_daftar as
select i.order_id, string_agg(p.sku, ', ' order by i.line_no) as daftar_sku
from app.order_items i
join app.products p on p.product_id = i.product_id
where i.order_id between 100001 and 100015
group by i.order_id;`;

// Tabel lebar untuk laporan (denormalisasi): provinsi sudah disalin ke setiap pesanan.
const SETUP_LAPORAN = `create schema latihan;
create table latihan.laporan_pesanan as
select o.order_id, o.order_ts::date as tanggal, ci.city_name as kota, ci.province as provinsi
from app.orders o
join app.customers c on c.customer_id = o.customer_id
join app.cities ci on ci.city_id = c.city_id;`;

// Lembar kecil untuk 1NF, 2NF, 3NF: dua pesanan dari Sabtu 21 September 2024. Nama barang disingkat.
const RUSAK = `select * from (values
  (104490, '21 Sep 2024', 'Wulan Kusuma', 'Denpasar', 'Bali', 'Earphone x1, Wajan x1, Toples x3'),
  (104493, '21 Sep 2024', 'Tono Tanjung', 'Medan', 'Sumatera Utara', 'Earphone x2, Matras x3')
) as t(order_id, tanggal, pelanggan, kota, provinsi, barang) order by order_id`;
const SATU_NILAI = `select * from (values
  (104490, 1, 'Earphone', 1, '21 Sep 2024', 'Wulan Kusuma', 'Denpasar', 'Bali'),
  (104490, 2, 'Wajan', 1, '21 Sep 2024', 'Wulan Kusuma', 'Denpasar', 'Bali'),
  (104490, 3, 'Toples', 3, '21 Sep 2024', 'Wulan Kusuma', 'Denpasar', 'Bali'),
  (104493, 1, 'Earphone', 2, '21 Sep 2024', 'Tono Tanjung', 'Medan', 'Sumatera Utara'),
  (104493, 2, 'Matras', 3, '21 Sep 2024', 'Tono Tanjung', 'Medan', 'Sumatera Utara')
) as t(order_id, line_no, barang, qty, tanggal, pelanggan, kota, provinsi) order by order_id, line_no`;
const ISI = `select * from (values
  (104490, 1, 'Earphone', 1), (104490, 2, 'Wajan', 1), (104490, 3, 'Toples', 3),
  (104493, 1, 'Earphone', 2), (104493, 2, 'Matras', 3)
) as t(order_id, line_no, barang, qty) order by order_id, line_no`;
const KEPALA = `select * from (values
  (104490, '21 Sep 2024', 'Wulan Kusuma', 'Denpasar', 'Bali'),
  (104493, '21 Sep 2024', 'Tono Tanjung', 'Medan', 'Sumatera Utara')
) as t(order_id, tanggal, pelanggan, kota, provinsi) order by order_id`;

export default {
  id: "model-01",
  part: "model",
  title: "Dari aplikasi ke gudang data",
  topik: "OLTP dan OLAP, normalisasi sampai BCNF, denormalisasi, kardinalitas dan ERD, gudang data, data lake, ETL dan ELT",
  lead: "Laporan direktur membuat aplikasi toko melambat, dan kota pelanggan di spreadsheet pesanan tertulis tiga macam. Di bab ini kamu mencari tahu kenapa dua hal itu terjadi, lalu menyusun tabel dan tempat penyimpanan yang mencegahnya.",
  minutes: 110,
  goals: [
    "Membedakan database untuk menjalankan aplikasi (OLTP) dan database untuk analisis (OLAP).",
    "Membaca diagram ER tabel <code>app.*</code> dan membuktikan relasinya dengan query.",
    "Mengenali pelanggaran bentuk normal pertama, kedua, dan ketiga, serta anomali yang ditimbulkannya.",
    "Menjelaskan gudang data, data mart, lapisan raw/staging/core/mart, dan padanannya di arsitektur medallion.",
    "Menemukan ketergantungan antar kolom, dan memecah tabel sampai BCNF.",
    "Memutuskan kapan denormalisasi layak dipakai.",
    "Membaca kardinalitas di diagram ERD, termasuk relasi banyak-ke-banyak.",
    "Membedakan database aplikasi, gudang data, data mart, data lake, dan lakehouse.",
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
    { term: "ketergantungan fungsional", def: "Hubungan antar kolom: kalau nilai kolom A diketahui, nilai kolom B sudah pasti. Ditulis A → B." },
    { term: "bcnf", def: "<i>Boyce-Codd Normal Form</i>: setiap kolom (atau gabungan kolom) yang menentukan kolom lain harus bisa membedakan baris. Sedikit lebih ketat daripada 3NF." },
    { term: "denormalisasi", def: "Sengaja menyalin fakta ke tabel lain supaya lebih mudah atau lebih cepat dibaca, dengan risiko salinannya basi." },
    { term: "kardinalitas", def: "Berapa banyak baris di satu tabel yang boleh berpasangan dengan satu baris di tabel lain: satu-ke-satu, satu-ke-banyak, atau banyak-ke-banyak." },
    { term: "data lake", def: "Tempat menyimpan berkas dalam bentuk aslinya, apa pun jenisnya. Bentuk tabelnya diterapkan saat dibaca." },
    { term: "lakehouse", def: "Data lake yang diberi lapisan tabel, sehingga berkasnya bisa di-query dengan SQL seperti gudang data." },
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
      title: "Kenapa aplikasi melambat saat laporan jalan?",
      isi: [
        `<p>Direktur meminta laporan penjualan setiap jam 12 siang, dan tim aplikasi mengeluh: pada jam itu toko terasa lambat. Lalu masuk email ini:</p>
<blockquote class="tiket" lang="en"><b>Director, email</b><p>I need the monthly sales report at noon, straight from the live database. The app team says checkout slows down whenever it runs. Can you look into it?</p></blockquote>
<p><i>Live database</i> berarti database yang sedang dipakai aplikasi, dan <i>whenever it runs</i> berarti setiap kali laporan itu jalan. Jadi keluhannya bukan soal satu hari yang sial.</p>
<p>Bandingkan dua pekerjaan yang dikerjakan database yang sama. Pertama, pelanggan membuka rincian pesanan 104490:</p>`,
        { sql: "select o.order_id, i.line_no, i.product_id, i.qty, i.unit_price\nfrom app.orders o\njoin app.order_items i on i.order_id = o.order_id\nwhere o.order_id = 104490\norder by i.line_no;",
          note: "Tiga baris. Database mencari satu pesanan lewat nomornya, dan selesai." },
        `<p>Kedua, laporan direktur: pesanan per bulan di setiap <i>channel</i> (tempat pesanan dibuat: web, android, atau ios).</p>`,
        { sql: "select date_trunc('month', order_ts)::date as bulan, channel, count(*) as pesanan\nfrom app.orders\nwhere order_ts >= '2025-01-01'\ngroup by date_trunc('month', order_ts), channel\norder by bulan, channel;",
          note: "Untuk menghasilkan tabel ini, database harus meringkas 5.620 pesanan sejak 1 Januari 2025." },
        `<p>Pekerjaan pertama disebut <b>OLTP</b> (<i>Online Transaction Processing</i>, pengolahan transaksi saat itu juga). Yang kedua disebut <b>OLAP</b> (<i>Online Analytical Processing</i>, pengolahan untuk analisis).</p>
<div class="tw"><table class="t"><tr><th></th><th>OLTP</th><th>OLAP</th></tr>
<tr><td>Pemakai</td><td>aplikasi, pelanggan, petugas</td><td>analis, laporan, tim data</td></tr>
<tr><td>Bentuk perintah</td><td>menambah, mengubah, membaca sedikit baris</td><td>membaca dan meringkas banyak baris</td></tr>
<tr><td>Data yang disimpan</td><td>keadaan terbaru</td><td>riwayat, sering bertahun-tahun</td></tr>
<tr><td>Susunan tabel</td><td>setiap fakta disimpan sekali (dibahas di halaman berikutnya)</td><td>disusun supaya mudah dibaca dan diringkas</td></tr></table></div>
<p>Aplikasi menjalankan banyak perintah kecil dan pelanggan menunggu setiap jawabannya. Query besar yang berjalan di database yang sama ikut memakai tenaga mesin itu, sehingga perintah kecil bisa tertahan. Karena itu laporan berat sebaiknya dijalankan di salinan data yang terpisah. Soal keadaan terbaru: kalau pelanggan pindah kota, nilai lama di <code>app.customers</code> ditimpa.</p>`,
      ],
      cek: {
        q: "Tim data diminta membuat grafik penjualan dua tahun terakhir yang diperbarui setiap jam. Apa usulan yang paling masuk akal?",
        opsi: [
          { t: "Jalankan query-nya di database aplikasi, karena datanya paling baru", kenapa: "Setiap jam database aplikasi meringkas dua tahun pesanan, tepat saat pelanggan sedang belanja." },
          { t: "Salin datanya ke database analisis, lalu hitung grafik di sana", benar: true, kenapa: "Query berat tidak lagi berebut tenaga dengan aplikasi. Bayarannya, grafik tertinggal selama jarak antar penyalinan." },
          { t: "Hapus pesanan lama dari aplikasi supaya query-nya ringan", kenapa: "Aplikasi dan pelanggan bisa jadi masih butuh riwayat pesanan itu, dan grafik dua tahun kehilangan datanya." },
        ],
      },
      latihan: ["model-01-17"],
    },
    {
      title: "Wulan tinggal di Denpasar, DPS, atau Kota Denpasar?",
      isi: [
        `<p>Sambil menyiapkan laporan itu, kamu membuka spreadsheet pesanan yang diketik admin. Empat pesanan Wulan Kusuma, dan kotanya begini:</p>`,
        { tabel: LEMBAR_ADMIN, judul: "Lembar pesanan admin", kolom: ["Pesanan", "Tanggal", "Pelanggan", "Kota"], sorot: [2, 3] },
        `<p>Orangnya satu, kotanya satu, tetapi karena diketik ulang di setiap pesanan, tulisannya berbeda. DPS pun maksudnya Denpasar. Laporan per kota membaca tiga kota:</p>`,
        { setup: SETUP_ADMIN, sql: "select kota, count(*) as pesanan\nfrom latihan.lembar_admin\ngroup by kota\norder by kota;",
          note: "Denpasar 2, DPS 1, Kota Denpasar 1. Baris \"Sudah disiapkan\" di atas kode berarti halaman ini membuatkan tabelnya dulu sebelum contohnya jalan, lalu menghapusnya lagi. Klik baris itu untuk melihat perintahnya." },
        `<p>Obatnya: simpan kota Wulan <b>sekali saja</b>, di data pelanggan, lalu biarkan pesanan menunjuk ke pelanggannya. Menyusun tabel supaya setiap fakta disimpan tepat di satu tempat disebut <b>normalisasi</b>. Begitulah <code>app.orders</code> bekerja: yang dicatat <code>customer_id</code>, bukan nama kota.</p>
<p>Di tabel yang lebih besar, gejalanya lebih halus. Contoh berikut memakai <code>latihan.pesanan_lebar</code>: 87 pesanan milik pelanggan nomor 1 sampai 10, setiap baris membawa salinan nama, kota, dan provinsi. Tabel yang menumpuk data dari banyak tabel seperti ini disebut tabel lebar atau <i>denormal</i>. Lalu dua kesalahan disimulasikan. Pelanggan nomor 3 pindah ke Malang, tetapi hanya 6 pesanannya sejak 1 Juni 2025 yang diubah, sedangkan 15 lainnya masih Surabaya. Satu pesanan pelanggan nomor 9 diubah kotanya menjadi Medan, provinsinya tetap Sumatera Selatan.</p>`,
        { setup: SETUP_LEBAR, sql: "select customer_id, nama_pelanggan, count(*) as baris, count(distinct kota) as jumlah_kota\nfrom latihan.pesanan_lebar\ngroup by customer_id, nama_pelanggan\nhaving count(distinct kota) > 1\norder by customer_id;",
          note: "Pelanggan 3 dan 9 punya dua kota. Pertanyaan \"di mana pelanggan 3 tinggal?\" punya dua jawaban." },
        `<p>Satu fakta di banyak baris, lalu hanya sebagian yang diubah: itu <b>anomali update</b> (anomali berarti kejanggalan). Tabel lebar juga bermasalah saat menambah dan menghapus. Pelanggan baru yang belum memesan tidak bisa dicatat, karena setiap baris harus berupa pesanan. Pelanggan nomor 5 hanya punya 1 pesanan; kalau pesanan itu dihapus, nama dan kotanya ikut hilang.</p>`,
      ],
      cek: {
        q: "Di tabel lebar, seorang pelanggan dengan 25 pesanan ganti nomor telepon. Admin mengubah baris pesanan terbarunya saja. Apa akibatnya?",
        opsi: [
          { t: "Tidak ada, database otomatis menyamakan 24 baris lainnya", kenapa: "Database tidak tahu 25 baris itu seharusnya berisi nomor yang sama. Hanya baris yang diubah yang berubah." },
          { t: "Pelanggan itu kini tercatat dengan dua nomor yang berbeda", benar: true, kenapa: "Satu baris memakai nomor baru dan 24 baris nomor lama. Tidak ada yang tahu mana yang benar dari tabelnya saja." },
          { t: "Database menolak perubahan karena datanya jadi tidak sama", kenapa: "Tabel lebar tidak punya aturan semacam itu, jadi perubahannya diterima tanpa pesan apa pun." },
        ],
      },
      latihan: ["model-01-13", "model-01-12"],
    },
    {
      title: "Berapa toples yang dibeli Wulan?",
      isi: [
        `<p>Data engineer senior meminjam dua pesanan dari Sabtu itu, 104490 dan 104493, lalu mengetiknya seperti admin. "Berapa toples yang dibeli Wulan? Jawab dengan query," katanya. Klik langkahnya:</p>`,
        { judul: "Satu sel, satu nilai", langkah: [
          { t: "<p>Kolom <code>barang</code> berisi daftar. Menjumlah toples berarti memotong-motong teks dulu, dan urutan atau ejaannya bisa berbeda di setiap baris.</p>", tabel: RUSAK },
          { t: "<p>Setiap barang diberi baris sendiri. Sekarang <code>qty</code> (jumlah barang) adalah angka biasa: toples 3.</p>", tabel: SATU_NILAI },
        ] },
        `<p>Susunan sesudah dibetulkan memenuhi <b>1NF</b> (bentuk normal pertama). Syaratnya tiga:</p>
<ul><li>Setiap sel berisi satu nilai, bukan daftar.</li>
<li>Tidak ada kolom berulang seperti <code>produk_1</code>, <code>produk_2</code>, <code>produk_3</code>. Di TokoKita satu pesanan berisi sampai 5 produk. Kolom berulang harus disiapkan sebanyak kemungkinan terbanyak, dan produk keenam tidak akan muat.</li>
<li>Setiap baris bisa dibedakan dengan <b>kunci</b>. Di lembar ini <code>order_id</code> saja tidak cukup, karena 104490 muncul tiga kali. Yang unik adalah pasangan <code>order_id</code> dan <code>line_no</code> (nomor baris di dalam pesanan).</li></ul>
<p>Kunci utama yang terdiri dari lebih dari satu kolom disebut <b>kunci gabungan</b>. <code>app.order_items</code> memakai gabungan yang sama.</p>
<p>"Daftar di satu sel masih bisa dicari, kok," kata seorang rekan. Coba dengan <code>latihan.pesanan_daftar</code>, tabel tiruan yang kolom <code>daftar_sku</code>-nya berisi semua kode produk satu pesanan, dipisah koma:</p>`,
        { setup: SETUP_DAFTAR, sql: "select order_id, daftar_sku\nfrom latihan.pesanan_daftar\nwhere daftar_sku like '%TK-10469%'\norder by order_id;",
          note: "Pesanan 100003, 100006, dan 100011 berisi TK-10469. Tapi berapa barangnya dan berapa harganya tidak ada di tabel ini." },
        `<p>Di <code>app.order_items</code> setiap produk punya baris sendiri, jadi pertanyaan yang sama terjawab lengkap:</p>`,
        { sql: "select i.order_id, i.line_no, i.qty, i.unit_price, p.product_name\nfrom app.order_items i\njoin app.products p on p.product_id = i.product_id\nwhere p.sku = 'TK-10469'\n  and i.order_id between 100001 and 100015\norder by i.order_id;",
          note: "Pesanan yang sama, sekarang dengan jumlah, harga, dan nama produk." },
        `
<p>Godaannya adalah memakai nama sebagai pembeda pelanggan. Di <code>app.customers</code>, 396 nama dipakai lebih dari satu pelanggan, mencakup 927 pelanggan. Nomor 6 dan 10 sama-sama bernama Indah Pane. Karena itu kuncinya <code>customer_id</code>.</p>`,
      ],
      cek: {
        q: "Sebuah tabel pelanggan punya kolom <code>telepon_1</code>, <code>telepon_2</code>, <code>telepon_3</code>. Pelanggan datang dengan nomor keempat. Perbaikan mana yang menyelesaikan masalahnya?",
        opsi: [
          { t: "Tambah kolom <code>telepon_4</code>", kenapa: "Pelanggan berikutnya punya lima nomor, dan setiap pencarian nomor harus memeriksa semua kolom itu." },
          { t: "Gabungkan semua nomor di satu kolom, dipisah koma", kenapa: "Satu sel berisi daftar, sehingga 1NF tetap dilanggar dan mencari satu nomor berarti memotong teks." },
          { t: "Tabel telepon terpisah, satu baris per nomor", benar: true, kenapa: "Jumlah nomor bebas, setiap sel berisi satu nilai, dan barisnya tinggal digabung lewat nomor pelanggan." },
        ],
      },
      latihan: ["model-01-01"],
    },
    {
      title: "Kolom ini ditentukan oleh apa?",
      isi: [
        `<p>Sebelum memecah tabel lagi, data engineer senior memberi satu alat. "Untuk setiap kolom, tanyakan: kalau aku tahu nilai kolom A, apakah nilai kolom B sudah pasti?" Kalau ya, B <b>bergantung</b> pada A. Hubungan begini disebut <b>ketergantungan fungsional</b>, ditulis <code>A → B</code> dan dibaca "A menentukan B".</p>
<p>Contohnya, tahu <code>city_id</code> berarti tahu nama provinsinya, jadi <code>city_id → province</code>. Sebaliknya tidak berlaku: satu provinsi bisa punya beberapa kota.</p>
<p>Lalu tebak: apakah nomor produk menentukan harga di baris pesanan?</p>`,
        { sql: "select product_id, count(distinct unit_price) as ragam_harga\nfrom app.order_items\ngroup by product_id\nhaving count(distinct unit_price) > 1\norder by ragam_harga desc, product_id\nlimit 5;",
          tebak: "Akankah ada produk yang muncul dengan lebih dari satu harga?",
          note: "Ada, dan seluruhnya 42 produk punya lebih dari satu harga di baris pesanan. Jadi product_id tidak menentukan unit_price." },
        `<p>Harga di baris pesanan adalah harga saat pesanan dibuat, dan harga produk berubah dari waktu ke waktu. Yang menentukan <code>unit_price</code> di tabel itu adalah barisnya sendiri: <code>(order_id, line_no)</code>.</p>
<aside class="jebak"><p>Query seperti di atas hanya bisa <i>membantah</i> ketergantungan. Kalau hasilnya kosong, artinya data yang ada sekarang belum melanggarnya. Aturan yang sebenarnya ditanyakan ke orang yang paham bisnisnya.</p></aside>`,
      ],
      cek: {
        q: "Di sebuah tabel, setiap nomor induk karyawan selalu muncul bersama nama yang sama, tetapi dua nomor berbeda bisa bernama sama. Mana yang benar?",
        opsi: [
          { t: "<code>nomor_induk → nama</code>, tidak sebaliknya", benar: true, kenapa: "Tahu nomornya, namanya pasti. Tahu namanya, nomornya bisa lebih dari satu." },
          { t: "<code>nama → nomor_induk</code>, tidak sebaliknya", kenapa: "Dua orang bernama sama punya nomor berbeda, jadi nama tidak menentukan nomor." },
          { t: "Keduanya saling menentukan", kenapa: "Itu hanya benar kalau tidak ada nama kembar, padahal soal ini menyebut ada." },
        ],
      },
      latihan: ["model-01-18", "model-01-19"],
    },
    {
      title: "Kenapa tanggal pesanan tertulis tiga kali?",
      isi: [
        `<p>Lihat lagi hasil 1NF tadi. Toples sudah bisa dihitung, tetapi "21 Sep 2024" dan "Wulan Kusuma" tertulis tiga kali. Kalau tanggalnya salah ketik dan kamu hanya membetulkan satu baris, pesanan 104490 punya dua tanggal.</p>
<p>Cari tahu setiap kolom bergantung pada apa. <code>barang</code> dan <code>qty</code> berbeda di setiap baris, jadi butuh pasangan <code>order_id</code> dan <code>line_no</code>. Tanggal dan pelanggan cukup diketahui dari <code>order_id</code>, yaitu sebagian dari kunci gabungan itu. Pisahkan:</p>`,
        { judul: "Memisahkan kepala pesanan dari isinya", langkah: [
          { t: "<p>Keadaan 1NF: 5 baris, data pesanan ikut tersalin.</p>", tabel: SATU_NILAI },
          { t: "<p>Isi pesanan menyimpan hanya hal yang bergantung pada seluruh kunci.</p>", tabel: ISI },
          { t: "<p>Data pesanan pindah ke tabelnya sendiri, satu baris per pesanan. Tanggal 104490 sekarang tertulis sekali.</p>", tabel: KEPALA },
        ] },
        `<p>Aturan ini disebut <b>2NF</b> (bentuk normal kedua): sudah 1NF, dan setiap kolom yang bukan kunci bergantung pada <i>seluruh</i> kunci. Ia baru berarti kalau kuncinya gabungan. Tabel berkunci satu kolom tidak punya "sebagian kunci".</p>
<p>TokoKita membagi tabelnya persis seperti ini: <code>order_ts</code> (waktu pesanan), <code>customer_id</code>, dan <code>status</code> ada di <code>app.orders</code>; isi pesanan ada di <code>app.order_items</code>.</p>`,
        { sql: "select count(*) as baris_isi_pesanan, count(distinct order_id) as pesanan\nfrom app.order_items;",
          note: "28.495 baris isi untuk 12.007 pesanan. Kalau order_ts ditaruh di app.order_items, waktu pesanan tersimpan 28.495 kali, bukan 12.007 kali." },
      ],
      cek: {
        q: "Tabel nilai ujian berkunci gabungan <code>(siswa_id, mapel_id)</code> berisi <code>nilai</code> dan <code>nama_siswa</code>. Kolom mana yang harus dipindahkan, dan kenapa?",
        opsi: [
          { t: "<code>nilai</code>, karena berbeda di setiap baris", kenapa: "Berbeda di setiap baris itu wajar. Nilai memang butuh siswa dan mata pelajaran sekaligus." },
          { t: "<code>nama_siswa</code>, karena cukup ditentukan oleh siswa_id", benar: true, kenapa: "siswa_id hanya sebagian kunci. Nama tersalin di setiap mata pelajaran, jadi tempatnya di tabel siswa." },
          { t: "Tidak ada, karena setiap sel sudah berisi satu nilai", kenapa: "Itu baru memenuhi 1NF. Salinan nama di banyak baris tetap bisa saling berbeda." },
        ],
      },
      latihan: ["model-01-02"],
    },
    {
      title: "Medan ada di provinsi mana?",
      isi: [
        `<p>Di <code>latihan.pesanan_lebar</code> tadi, satu pesanan mencatat Medan di Sumatera Selatan. Tabel acuan <code>app.cities</code> mencatat Medan di Sumatera Utara:</p>`,
        { setup: SETUP_LEBAR, sql: "select p.order_id, p.customer_id, p.kota, p.provinsi, ci.province as provinsi_menurut_app\nfrom latihan.pesanan_lebar p\njoin app.cities ci on ci.city_name = p.kota\nwhere p.provinsi <> ci.province;",
          note: "Satu baris, pesanan 110744. Kombinasi kota dan provinsi yang mustahil bisa masuk karena keduanya diketik per baris." },
        `<p>Tabel kepala pesanan yang baru kamu buat masih punya penyakit yang sama. Kota ditentukan oleh siapa pelanggannya, bukan oleh nomor pesanan. Provinsi ditentukan oleh kota. Keduanya bergantung pada kolom yang bukan kunci. Lanjutkan pemisahannya:</p>`,
        { judul: "Dari kepala pesanan ke tiga tabel", langkah: [
          { t: "<p>Sebelum: kota dan provinsi menumpang di setiap pesanan.</p>", tabel: KEPALA },
          { t: "<p>Pesanan cukup menyimpan tanggal dan nomor pelanggan.</p>", tabel: "select order_id, order_ts::date as tanggal, customer_id from app.orders where order_id in (104490,104493) order by order_id" },
          { t: "<p>Pelanggan menyimpan nama dan nomor kota.</p>", tabel: "select customer_id, full_name, city_id from app.customers where customer_id in (778,784) order by customer_id" },
          { t: "<p>Kota menyimpan nama dan provinsinya, sekali saja.</p>", tabel: "select city_id, city_name, province from app.cities where city_id in (select city_id from app.customers where customer_id in (778,784)) order by city_id" },
        ] },
        `<p>Hasilnya memenuhi <b>3NF</b> (bentuk normal ketiga): sudah 2NF, dan tidak ada kolom bukan kunci yang ditentukan oleh kolom bukan kunci lain. 1.500 pelanggan TokoKita cukup menunjuk ke 24 kota, dan ejaan "Denpasar" hanya ada di satu baris.</p>
<aside class="tips"><p>Cara mengingat tiga aturan itu: satu nilai per sel (1NF), bergantung pada seluruh kunci (2NF), dan tidak bergantung pada kolom bukan kunci lain (3NF).</p></aside>`,
      ],
      cek: {
        q: "Tabel produk berkunci <code>product_id</code> berisi <code>category_id</code> dan <code>category_name</code>. Sebuah kategori berganti nama. Apa masalahnya?",
        opsi: [
          { t: "Nama baru harus ditulis di setiap produk kategori itu", benar: true, kenapa: "Nama kategori ditentukan oleh category_id, bukan oleh produk, sehingga tersalin di banyak baris dan bisa terlewat sebagian." },
          { t: "Tidak ada, karena setiap produk hanya punya satu kategori", kenapa: "Satu kategori dipakai banyak produk, jadi satu nama tetap tersimpan berulang kali." },
          { t: "product_id tidak lagi unik karena nama kategorinya berubah", kenapa: "Kunci tidak terpengaruh oleh isi kolom lain. Yang rusak adalah keseragaman nama kategori." },
        ],
      },
      latihan: ["model-01-03", "model-01-07", "model-01-11"],
    },
    {
      title: "Sudah 3NF, kenapa masih ada salinan?",
      isi: [
        `<p>Layanan pelanggan punya lembar penugasan. Aturannya dua: setiap agen hanya menangani satu kategori keluhan, dan seorang pelanggan punya satu agen untuk setiap kategori. Ini data tiruan untuk latihan:</p>`,
        { tabel: AGEN, judul: "Lembar penugasan agen", kolom: ["Pelanggan", "Kategori", "Agen"], sorot: [1, 3],
          catatan: "Rina → retur tertulis dua kali." },
        `<p>Kuncinya <code>(pelanggan, kategori)</code>: pasangan itu menentukan agen. Aturan 3NF hanya mengurus kolom bukan kunci, sedangkan <code>kategori</code> bagian dari kunci, jadi tabel ini lulus 3NF. Tetapi <code>agen → kategori</code> juga berlaku, padahal agen sendirian tidak bisa membedakan baris.</p>`,
        { setup: SETUP_AGEN, sql: "select agen, count(*) as baris, count(distinct kategori) as ragam_kategori\nfrom latihan.penugasan\ngroup by agen\norder by agen;",
          note: "Setiap agen selalu satu kategori, tetapi Rina dan Doni tercatat dua baris. Kalau Rina pindah ke bagian pembayaran dan hanya satu baris diubah, ia punya dua kategori." },
        `<p><b>BCNF</b> (<i>Boyce-Codd Normal Form</i>, bentuk normal Boyce-Codd, dua nama penemunya) lebih ketat: setiap kolom yang menentukan kolom lain harus bisa membedakan baris, seperti kunci. <code>agen</code> melanggarnya. Pecah:</p>`,
        { judul: "Memecah penugasan", langkah: [
          { t: "<p>Sebelum: kategori agen ikut tersalin di setiap pelanggan.</p>", tabel: AGEN },
          { t: "<p>Fakta <code>agen → kategori</code> pindah ke tabelnya sendiri, satu baris per agen.</p>", tabel: "select distinct agen, kategori from (" + AGEN + ") x order by agen" },
          { t: "<p>Sisanya cukup pasangan pelanggan dan agen. Kategorinya diambil lewat JOIN pada <code>agen</code>.</p>", tabel: "select pelanggan, agen from (" + AGEN + ") x order by pelanggan, agen" },
        ] },
        `<p>Ada harganya. Aturan "satu agen per kategori untuk setiap pelanggan" tadi dijaga oleh kunci <code>(pelanggan, kategori)</code>, dan sesudah dipecah dua kolom itu tidak lagi ada di satu tabel. Aturannya harus diperiksa dengan cara lain, misalnya query pemeriksaan rutin. Karena itu banyak tim berhenti di 3NF dan memakai BCNF hanya kalau salinannya sungguh bermasalah. Kasus seperti ini jarang: biasanya tabel yang sudah 3NF juga sudah BCNF.</p>`,
      ],
      cek: {
        q: "Jadwal les: setiap guru hanya mengajar satu mata pelajaran, dan setiap murid punya satu guru per mata pelajaran. Tabel <code>(murid, mapel, guru)</code> melanggar apa?",
        opsi: [
          { t: "1NF, karena guru muncul berkali-kali", kenapa: "1NF soal satu nilai per sel. Nilai yang berulang di banyak baris tidak melanggarnya." },
          { t: "BCNF, karena guru menentukan mapel tetapi bukan kunci", benar: true, kenapa: "Guru menentukan mapel, sementara satu guru bisa punya banyak baris. Pecah menjadi (guru, mapel) dan (murid, guru)." },
          { t: "2NF, karena mapel bergantung pada murid saja", kenapa: "Murid tidak menentukan mapel: satu murid ikut beberapa mapel." },
        ],
      },
      latihan: ["model-01-20", "model-01-21"],
    },
    {
      title: "Kapan salinan justru disengaja?",
      isi: [
        `<p>Tim pemasaran membuka laporan pesanan per provinsi puluhan kali sehari. Di tabel yang ternormalisasi, setiap kali mereka menggabungkan tiga tabel:</p>`,
        { sql: "select ci.province, count(*) as pesanan\nfrom app.orders o\njoin app.customers c on c.customer_id = o.customer_id\njoin app.cities ci on ci.city_id = c.city_id\ngroup by ci.province\norder by pesanan desc, ci.province\nlimit 3;" },
        `<p>Di gudang data kamu boleh membuat tabel yang sudah menyimpan provinsi di setiap pesanan. Menyalin fakta dengan sengaja supaya lebih mudah atau lebih cepat dibaca disebut <b>denormalisasi</b>:</p>`,
        { setup: SETUP_LAPORAN, sql: "select provinsi, count(*) as pesanan\nfrom latihan.laporan_pesanan\ngroup by provinsi\norder by pesanan desc, provinsi\nlimit 3;",
          note: "Angkanya sama dengan query tiga tabel di atas, tanpa satu JOIN pun." },
        `<div class="tw"><table class="t"><tr><th>Denormalisasi cocok kalau</th><th>Jangan kalau</th></tr>
<tr><td>tabel jauh lebih sering dibaca daripada diubah</td><td>nilainya sering diubah satu per satu</td></tr>
<tr><td>salinannya bisa dibangun ulang dari tabel sumber</td><td>salinan itu satu-satunya tempat faktanya</td></tr>
<tr><td>query gabungannya terbukti lambat atau sering salah ditulis</td><td>hanya supaya query terlihat pendek sekali ini</td></tr></table></div>
<p>Bayarannya dua. Ruang simpan bertambah, dan kalau sumber berubah, salinannya basi sampai dibangun ulang. Karena itu tabel seperti ini diisi oleh proses terjadwal, bukan diketik.</p>
<aside class="jebak"><p><code>app.order_items.unit_price</code> terlihat seperti salinan harga produk, padahal ia fakta lain: harga <i>saat dipesan</i>. Menghapusnya demi normalisasi membuat nilai pesanan lama ikut berubah setiap kali harga naik.</p></aside>`,
      ],
      cek: {
        q: "Rekanmu ingin menyalin nomor telepon pelanggan ke setiap baris pesanan di database aplikasi, supaya kurir tidak perlu JOIN. Telepon sering diganti. Apa saranmu?",
        opsi: [
          { t: "Setuju, karena JOIN selalu membuat aplikasi lambat", kenapa: "JOIN lewat kunci untuk satu pesanan adalah pekerjaan kecil. Salinannya akan sering basi." },
          { t: "Tolak, ambil lewat JOIN dari tabel pelanggan", benar: true, kenapa: "Nilai yang sering berubah disimpan sekali. Kalau disalin, setiap pergantian harus menyentuh semua pesanan lamanya." },
          { t: "Setuju, lalu minta pelanggan tidak ganti nomor", kenapa: "Aturan data tidak bisa bergantung pada kebiasaan orang." },
        ],
      },
      latihan: ["model-01-22", "model-01-23"],
    },
    {
      title: "Sesudah dipisah, bagaimana tabelnya terhubung?",
      isi: [
        `<p>Rekan baru membuka skema <code>app</code>, melihat banyak tabel, dan bertanya mana menempel ke mana. Gambar yang menjawabnya disebut <b>diagram ER</b> (<i>Entity-Relationship</i>, entitas dan relasi): tabel beserta garis penghubungnya. Setiap garis berarti satu kolom (<i>foreign key</i>) merujuk ke kunci tabel lain. Tanda <code>1 ──&lt;</code> berarti satu baris di kiri berpasangan dengan banyak baris di kanan. Susunannya diambil dari <a href="#kamus">Kamus data</a>.</p>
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
<p>Gambar hanyalah klaim. Buktikan dengan data. Contohnya pengiriman: kalau ada pesanan yang dikirim dua kali, jumlah baris akan lebih besar daripada jumlah nomor pesanan yang berbeda.</p>`,
        { sql: "select count(*) as baris, count(distinct order_id) as pesanan\nfrom app.shipments;",
          note: "Dua-duanya 11.247, jadi satu pesanan paling banyak punya satu pengiriman." },
        `<p>Pembayaran berbeda: 11.261 pesanan punya satu pembayaran, 227 punya dua, dan 519 tidak punya sama sekali. Relasinya satu-ke-banyak, dan "banyak" itu boleh nol.</p>
<aside class="jebak"><p>Jangan menganggap setiap pesanan pasti punya pasangan. Ada 760 pesanan tanpa baris di <code>app.shipments</code> (747 cancelled dan 13 processing). JOIN biasa akan membuang mereka tanpa pesan apa pun.</p></aside>`,
      ],
      cek: {
        q: "Kamu ingin tahu apakah satu pelanggan bisa punya lebih dari satu baris di tabel alamat. Pemeriksaan mana yang menjawabnya?",
        opsi: [
          { t: "Lihat lima baris pertama tabelnya", kenapa: "Lima baris bisa kebetulan milik lima pelanggan berbeda. Satu contoh kembar di baris lain tidak terlihat." },
          { t: "Bandingkan count(*) dengan count(distinct customer_id)", benar: true, kenapa: "Kalau jumlah baris lebih besar, ada pelanggan yang punya lebih dari satu alamat, dan ini memeriksa seluruh tabel." },
          { t: "Hitung berapa kolom yang dimiliki tabel alamat", kenapa: "Jumlah kolom tidak mengatakan apa pun tentang berapa baris yang dimiliki satu pelanggan." },
        ],
      },
      latihan: ["model-01-06", "model-01-08", "model-01-09"],
    },
    {
      title: "Satu produk di banyak pesanan: relasi macam apa?",
      isi: [
        `<p>Rekan baru tadi punya pertanyaan lanjutan: "Di diagram, tanda <code>1 ──&lt;</code> itu maksudnya berapa?" Jumlah pasangan yang boleh dimiliki satu baris di tabel lain disebut <b>kardinalitas</b>. Ada tiga bentuk dasar:</p>
<div class="tw"><table class="t"><tr><th>Bentuk</th><th>Artinya</th><th>Di TokoKita</th></tr>
<tr><td>satu-ke-satu</td><td>satu baris berpasangan dengan paling banyak satu baris</td><td>pesanan dan pengirimannya</td></tr>
<tr><td>satu-ke-banyak</td><td>satu di kiri, banyak di kanan</td><td>pelanggan dan pesanannya</td></tr>
<tr><td>banyak-ke-banyak</td><td>banyak di dua arah</td><td>pesanan dan produk</td></tr></table></div>
<p>Lihat satu-ke-banyak dulu. Pelanggan yang tidak pernah memesan ikut tampil karena memakai LEFT JOIN:</p>`,
        { sql: "select c.customer_id, c.full_name, count(o.order_id) as jumlah_pesanan\nfrom app.customers c\nleft join app.orders o on o.customer_id = c.customer_id\ngroup by c.customer_id, c.full_name\norder by jumlah_pesanan desc, c.customer_id\nlimit 3;",
          note: "Pelanggan nomor 655 punya 35 pesanan. Setiap pesanan hanya punya satu pelanggan." },
        `<p>Banyak-ke-banyak tidak bisa disimpan dengan satu kolom <i>foreign key</i>: satu pesanan berisi 1 sampai 5 produk, dan satu produk ada di 18 sampai 3.429 pesanan. Jalan keluarnya <b>tabel penghubung</b> di tengah, yaitu <code>app.order_items</code>. Satu relasi banyak-ke-banyak menjadi dua relasi satu-ke-banyak, dan hal yang hanya ada pada pasangannya (jumlah barang, harga saat dipesan) disimpan di sana.</p>
<p>Kardinalitas perlu kamu ketahui sebelum menulis JOIN. Kalau kardinalitas sebuah sisi "banyak", baris di sisi lain akan terulang di hasil, dan angka yang menempel padanya (misalnya ongkos kirim) terjumlah berkali-kali.</p>
<h3>Membaca gambar ERD</h3>
<p>Diagram ER sering disingkat <b>ERD</b>. Alat gambar umumnya menandai ujung garis dengan bentuk seperti kaki burung (<i>crow's foot</i>). Setiap ujung punya dua tanda: paling sedikit dan paling banyak. Dalam tulisan Mermaid, alat menggambar diagram dari teks, bentuknya begini:</p>
<div class="tw"><table class="t"><tr><th>Ujung kanan</th><th>Ujung kiri</th><th>Arti</th></tr>
<tr><td><code>||</code></td><td><code>||</code></td><td>tepat satu</td></tr>
<tr><td><code>o|</code></td><td><code>|o</code></td><td>nol atau satu</td></tr>
<tr><td><code>|{</code></td><td><code>}|</code></td><td>satu atau lebih</td></tr>
<tr><td><code>o{</code></td><td><code>}o</code></td><td>nol atau lebih</td></tr></table></div>
<pre><code>customers ||--o{ orders       satu pelanggan: nol atau lebih pesanan
orders    ||--|{ order_items  satu pesanan: satu atau lebih baris isi
orders    ||--o| shipments    satu pesanan: nol atau satu pengiriman
products  ||--o{ order_items  satu produk: nol atau lebih baris isi</code></pre>
<p>Baca dua arah: dari kiri ("satu pelanggan punya berapa pesanan?") lalu dari kanan ("satu pesanan punya berapa pelanggan?", jawabannya tepat satu). Gambar menyatakan aturan, sedangkan data menunjukkan keadaan sekarang. Semua 150 produk sudah pernah terjual, tetapi produk baru boleh belum punya baris isi, jadi ujungnya tetap "nol atau lebih".</p>`,
      ],
      cek: {
        q: "Satu mahasiswa mengambil banyak mata kuliah, dan satu mata kuliah diambil banyak mahasiswa. Nilai disimpan di mana?",
        opsi: [
          { t: "Di tabel mahasiswa", kenapa: "Satu mahasiswa punya banyak nilai, jadi butuh banyak kolom atau daftar di satu sel." },
          { t: "Di tabel penghubung mahasiswa dan mata kuliah", benar: true, kenapa: "Nilai hanya ada untuk pasangan mahasiswa dan mata kuliah, satu baris per pasangan." },
          { t: "Di tabel mata kuliah", kenapa: "Satu mata kuliah punya banyak nilai dari banyak mahasiswa." },
        ],
      },
      latihan: ["model-01-24", "model-01-25"],
    },
    {
      title: "Di mana laporan direktur sebaiknya jalan?",
      isi: [
        `<p>Tabelnya rapi, tetapi email tadi belum terjawab. Jawabanmu untuk direktur: laporan dijalankan di database lain, khusus untuk analisis. Database itu disebut <b>gudang data</b> (<i>data warehouse</i>). Isinya disalin dari banyak sumber: database aplikasi, berkas pemasok, catatan aktivitas di situs, dan laporan tim lain.</p>
<p>Gudang data bukan fotokopi aplikasi. Datanya dirapikan, sumber yang berbeda disatukan, dan riwayatnya disimpan. Soal riwayat, coba pelanggan nomor 17. <code>app.customers</code> mencatat ia tinggal di Yogyakarta. Tabel <code>raw.customer_snapshot</code>, potret data pelanggan setiap akhir bulan sepanjang Januari sampai Oktober 2025, bercerita lebih banyak:</p>`,
        { sql: "select s.snapshot_date, ci.city_name\nfrom raw.customer_snapshot s\njoin app.cities ci on ci.city_id = s.city_id\nwhere s.customer_id = 17\norder by s.snapshot_date;",
          note: "Bekasi dari Januari sampai Juni, Yogyakarta mulai Juli. app.customers hanya menyimpan yang terakhir." },
        `<p>Ada 149 pelanggan yang tercatat di lebih dari satu kota dalam potret itu. Tanpa riwayat, penjualan bulan Maret per kota tidak bisa dihitung menurut tempat tinggal pelanggan saat itu. Aplikasi menimpa nilai lama, gudang data menyimpannya.</p>
<p>Direktur tidak perlu melihat seluruh isi gudang. Bagian gudang data yang disiapkan untuk satu tim atau satu topik disebut <b>data mart</b>, misalnya ringkasan penjualan per bulan untuk tim keuangan. Itulah yang dibuka laporan jam 12.</p>
<aside class="kerja"><p>Saat ditanya kenapa butuh gudang data, sebut tiga alasan: aplikasi tidak boleh terganggu, data dari banyak sumber harus disatukan, dan riwayat yang ditimpa aplikasi harus tetap ada.</p></aside>`,
      ],
      cek: {
        q: "Tim pemasaran minta jumlah pelanggan per kota seperti keadaan Maret 2025. Data mana yang bisa menjawabnya?",
        opsi: [
          { t: "<code>app.customers</code>, disaring yang mendaftar sebelum April", kenapa: "Daftar orangnya mungkin mirip, tetapi kotanya adalah kota terbaru. Yang pindah sesudah Maret terhitung di kota yang salah." },
          { t: "Potret akhir Maret di <code>raw.customer_snapshot</code>", benar: true, kenapa: "Potret itu menyimpan kota pelanggan seperti yang tercatat pada akhir Maret." },
          { t: "Alamat pengiriman pesanan bulan Maret", kenapa: "Pelanggan yang tidak memesan di Maret hilang dari hitungan." },
        ],
      },
      latihan: ["model-01-16"],
    },
    {
      title: "Foto produk dan catatan klik mau ditaruh di mana?",
      isi: [
        `<p>Tim pemasaran datang dengan permintaan baru: foto produk, rekaman suara layanan pelanggan, dan catatan klik di situs ingin disimpan untuk dianalisis suatu hari. Sebagian tidak berbentuk tabel, dan belum jelas pertanyaan apa yang akan diajukan.</p>
<p>Untuk itu ada <b>data lake</b> (danau data): tempat menyimpan banyak berkas dalam bentuk aslinya, apa pun jenisnya. Bentuk tabelnya baru diterapkan saat data dibaca (<i>schema-on-read</i>). Gudang data kebalikannya: bentuk tabel ditetapkan sebelum data masuk (<i>schema-on-write</i>).</p>
<p>Tanpa daftar isi, penanggung jawab, dan pemeriksaan mutu, data lake berubah menjadi <i>data swamp</i> (rawa data): datanya ada, tetapi tidak ada yang bisa menemukannya atau memercayainya.</p>
<p><b>Lakehouse</b> (gabungan kata <i>lake</i> dan <i>warehouse</i>) berusaha mengambil dua kelebihan itu: berkas disimpan seperti di data lake, lalu di atasnya ada lapisan tabel yang bisa di-query dengan SQL dan menjaga perubahan tetap utuh.</p>
<div class="tw"><table class="t"><tr><th>Tempat</th><th>Isinya</th><th>Dipakai untuk</th></tr>
<tr><td>Database aplikasi</td><td>tabel keadaan terbaru</td><td>melayani pelanggan</td></tr>
<tr><td>Gudang data</td><td>tabel rapi beserta riwayat</td><td>laporan dan analisis</td></tr>
<tr><td>Data mart</td><td>bagian gudang untuk satu tim</td><td>laporan tim itu</td></tr>
<tr><td>Data lake</td><td>berkas mentah segala bentuk</td><td>eksplorasi, ilmu data, sumber untuk gudang</td></tr>
<tr><td>Lakehouse</td><td>berkas ditambah lapisan tabel</td><td>keduanya dalam satu tempat</td></tr></table></div>
<p>Untuk kasus ini: foto dan catatan klik mentah masuk data lake atau lakehouse, sedangkan laporan penjualan direktur tetap dibaca dari tabel rapi di gudang data.</p>`,
      ],
      cek: {
        q: "Tim keuangan butuh angka penjualan bulanan yang sama setiap kali dibuka. Sumber mana yang paling tepat?",
        opsi: [
          { t: "Berkas mentah di data lake", kenapa: "Setiap pembaca harus membersihkan sendiri, dan hasilnya bisa berbeda-beda." },
          { t: "Tabel yang sudah dirapikan di gudang data", benar: true, kenapa: "Aturan pembersihan diterapkan sekali sebelum data dipakai, jadi semua laporan membaca angka yang sama." },
          { t: "Database aplikasi langsung", kenapa: "Query berat memperlambat toko, dan nilai lama di sana ditimpa." },
        ],
      },
      latihan: ["model-01-26", "model-01-27"],
    },
    {
      title: "Satu pemasok ditulis lima cara",
      isi: [
        `<p>Berkas harga kiriman pemasok baru masuk ke gudang data. Nama pemasoknya diketik tangan, dan ada lima tulisan berbeda. Di mana kamu boleh membetulkannya? Jawabannya ada di urutan lapisan gudang data, disebut <b>lapisan raw/staging/core/mart</b>:</p>
<ol class="alur"><li>Raw <small>disalin apa adanya</small></li><li>Staging <small>dirapikan per sumber</small></li><li>Core <small>disatukan antar sumber</small></li><li>Mart <small>siap dipakai satu tim</small></li></ol>`,
        { sql: "select supplier, upper(trim(supplier)) as pemasok_rapi, count(*) as baris\nfrom raw.supplier_price_upload\ngroup by supplier, upper(trim(supplier))\norder by pemasok_rapi, supplier;",
          note: "Kolom supplier isi lapisan raw, termasuk <code>'CV MEKAR ABADI '</code> yang membawa spasi di akhir. Kolom pemasok_rapi hasil staging: lima tulisan menjadi tiga nama." },
        `<p>Di core, data dari sumber berbeda dipertemukan. Kode produk di berkas itu dirapikan lalu dicocokkan dengan <code>app.products</code>:</p>`,
        { sql: "select count(*) as baris_berkas, count(p.product_id) as cocok\nfrom raw.supplier_price_upload u\nleft join app.products p\n  on p.sku = 'TK-' || substring(replace(upper(trim(u.sku_text)), '-', '') from 3);",
          note: "57 dari 61 baris menemukan produknya. Empat sisanya, baris 51 sampai 54, berkode TK-99000, TK-99013, TK-99026, dan TK-99039, yang tidak ada di app.products." },
        `<p>Lapisan raw tidak pernah ditimpa. Kalau aturan pembersihanmu ternyata salah, staging dan seterusnya bisa dibangun ulang dari sana. Mart adalah ujungnya, misalnya pesanan per bulan per channel untuk direktur.</p>
<p>Microsoft Fabric (layanan analisis data milik Microsoft) memakai pembagian serupa bernama <b>medallion</b> (medali). Menurut dokumentasinya, <i>bronze</i> (perunggu) menyimpan data persis seperti saat datang dan menjadi acuan utama, <i>silver</i> (perak) memperbaiki kesalahan, menyeragamkan format, dan membuang duplikat, lalu <i>gold</i> (emas) menyusun data untuk laporan. Kira-kira bronze sama dengan raw, silver mencakup staging dan core, dan gold sama dengan mart.</p>
<h3>Ubah dulu atau muat dulu?</h3>
<p>Memindahkan data punya tiga langkah: <i>extract</i> (mengambil), <i>transform</i> (mengubah dan membersihkan), <i>load</i> (memuat). Di <b>ETL</b>, data dibersihkan sebelum dimuat, misalnya dengan program Python atau alat khusus. Di <b>ELT</b>, data mentah dimuat dulu, lalu dibersihkan di tempatnya disimpan dengan SQL. Latihan TokoKita memakai ELT: berkas pemasok dan kiriman data susulan <code>raw.orders_batch2</code> (pesanan baru dan yang berubah status, diterima awal November 2025) dimuat apa adanya, lalu kamu yang merapikan. Keduanya sah, dan dokumentasi Fabric menyebut bisa digabung dalam satu solusi.</p>`,
      ],
      cek: {
        q: "Kamu menemukan aturan pembersihan nama pemasok di staging ternyata menggabungkan dua perusahaan berbeda. Apa yang membuat ini masih bisa diperbaiki?",
        opsi: [
          { t: "Data mart menyimpan ringkasan bulanan", kenapa: "Ringkasan dibuat dari data yang sudah tergabung, jadi tulisan aslinya tidak ada di sana." },
          { t: "Lapisan raw masih menyimpan tulisan aslinya", benar: true, kenapa: "Aturannya dibetulkan, lalu lapisan sesudah raw dibangun ulang dari data yang tidak pernah diubah." },
          { t: "Staging bisa diubah balik dengan UPDATE ke nama lama", kenapa: "Sesudah dua tulisan menjadi sama, baris di staging tidak lagi memberi tahu mana yang dulu berbeda." },
        ],
      },
      latihan: ["model-01-10", "model-01-05", "model-01-04"],
    },
  ],
  perintah: [
    { kelompok: "Memeriksa relasi dan kunci", bentuk: "SELECT COUNT(*), COUNT(DISTINCT kolom)\nFROM skema.tabel", arti: "Kalau jumlah baris lebih besar daripada jumlah nilai berbeda, kolom itu berulang dan bukan kunci. COUNT(DISTINCT) tidak menghitung NULL." },
    { bentuk: "SELECT kolom, COUNT(*)\nFROM skema.tabel\nGROUP BY kolom\nHAVING COUNT(*) > 1", arti: "Mendaftar nilai yang muncul lebih dari sekali, yaitu sisi 'banyak' dari sebuah relasi." },
    { bentuk: "SELECT a, COUNT(DISTINCT b)\nFROM skema.tabel\nGROUP BY a\nHAVING COUNT(DISTINCT b) > 1", arti: "Membantah dugaan bahwa a menentukan b. Hasil kosong belum membuktikan aturannya." },
  ],
  tsql: [
    { pg: "Skema bawaan: public", tsql: "Skema bawaan: dbo", note: "Di PostgreSQL, tabel yang dibuat tanpa nama skema masuk ke skema pertama yang ada di search_path (daftar skema yang dicari); dengan pengaturan bawaan, biasanya skema public. Di SQL Server, nama tanpa skema dicari dulu di skema bawaan pengguna, lalu di dbo; pengguna yang skema bawaannya tidak bisa ditentukan memakai dbo. Tulis selalu nama skemanya, di kedua database." },
    { pg: "app.orders (hanya di database yang sedang tersambung)", tsql: "NamaDatabase.app.orders", note: "SQL Server menerima nama tiga bagian (database.skema.tabel) untuk database lain di server yang sama, sehingga lapisan bisa dipisah per database dan tetap di-query bersama. Di PostgreSQL, satu sambungan hanya bisa membaca satu database, jadi lapisan dipisah per skema, seperti app dan raw." },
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
    "Ketergantungan fungsional A → B: nilai A memastikan nilai B. BCNF meminta setiap penentu bisa membedakan baris.",
    "Denormalisasi adalah salinan yang disengaja, cocok untuk tabel baca yang bisa dibangun ulang dari sumber.",
    "Kardinalitas: satu-ke-satu, satu-ke-banyak, banyak-ke-banyak. Banyak-ke-banyak disimpan lewat tabel penghubung.",
    "Data lake menyimpan berkas mentah; lakehouse menambahkan lapisan tabel di atasnya; gudang data menyimpan tabel yang sudah rapi.",
    "Gudang data mengumpulkan, merapikan, dan menyimpan riwayat data dari banyak sumber. Data mart adalah bagiannya untuk satu tim atau topik.",
    "Lapisan raw → staging → core → mart, kira-kira sepadan dengan bronze → silver → gold. Lapisan raw tidak pernah ditimpa.",
    "ETL membersihkan sebelum memuat; ELT memuat data mentah dulu, lalu membersihkannya di gudang data, misalnya dengan SQL.",
  ],
  drills,
};
