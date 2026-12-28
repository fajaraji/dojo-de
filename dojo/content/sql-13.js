// Bab 13 SQL: view, materialized view, index, rencana eksekusi (EXPLAIN), statistik tabel, dan performa.

// Tabel latihan besar (100.000 baris, data buatan) untuk melihat efek index. Dibuat ulang setiap contoh/soal.
// Setiap pelanggan (1–25.000) punya tepat 4 pesanan karena 7919 dan 25000 tidak punya faktor bersama.
import { drills, BESAR, VIEW_TOTALS } from "./soal/sql-13.js";

const BULANAN = `select date_trunc('month', order_ts)::date as bulan, count(*) as jumlah_pesanan
from app.orders
group by date_trunc('month', order_ts)::date`;

const DELAPAN = `select *
from laporan.order_totals
where order_id between 104487 and 104494
order by order_id;`;

const PESANAN_BARU = `create schema laporan;
create view laporan.pesanan_bulanan_v as
${BULANAN};
create materialized view laporan.pesanan_bulanan_m as
${BULANAN};

insert into app.orders (order_id, customer_id, order_ts, channel, status, shipping_fee, voucher_code, handled_by, updated_at)
values (112008, 151, timestamp '2025-10-31 20:00:00', 'web', 'processing', 15000, null, null, timestamp '2025-10-31 20:00:00');
`;

const BANDING_BULAN = `select v.bulan, v.jumlah_pesanan as dari_view, m.jumlah_pesanan as dari_materialized_view
from laporan.pesanan_bulanan_v v
join laporan.pesanan_bulanan_m m on m.bulan = v.bulan
where v.bulan = date '2025-10-01';`;

const CARI_4242 = `select *
from latihan.pesanan_besar
where customer_id = 4242;`;

const IDX_PELANGGAN = `create index pesanan_besar_customer_idx
  on latihan.pesanan_besar (customer_id);
`;

const IDX_STATUS = `create index pesanan_besar_status_idx
  on latihan.pesanan_besar (status);
`;

const IDX_WAKTU = `create index pesanan_besar_order_ts_idx
  on latihan.pesanan_besar (order_ts);
`;

const IDX_KOMPOSIT = `create index pesanan_besar_cust_ts_idx
  on latihan.pesanan_besar (customer_id, order_ts);
`;

const IDX_EMAIL = `create index pesanan_besar_email_idx
  on latihan.pesanan_besar (email);
`;

const MASUK_20000 = `explain analyze
insert into latihan.pesanan_besar
select 100000 + g, 1 + (g * 7919) % 25000,
       timestamp '2025-10-29' + g * interval '4 seconds',
       'web', 'processing', 100000,
       'Pelanggan' || (1 + (g * 7919) % 25000) || '@mail.example'
from generate_series(1, 20000) as g;`;

const UKURAN = `select relname, relpages
from pg_class
where relname in ('pesanan_besar', 'pesanan_besar_pkey')
order by relname;`;

// Salinan daftar produk untuk halaman view yang bisa diubah dan index unik.
const PRODUK = `create schema latihan;
create table latihan.produk as
select product_id, sku, product_name, brand, list_price, is_active from app.products;
`;

const VIEW_PRIMA = `create view latihan.produk_prima as
select product_id, sku, brand, list_price
from latihan.produk
where brand = 'Prima'`;

const AKUN = `create schema latihan;
create table latihan.akun (akun_id integer primary key, email text, status text);
insert into latihan.akun values
  (1, 'dewi@mail.example', 'aktif'),
  (2, 'budi@mail.example', 'ditutup');
`;

export default {
  id: "sql-13",
  part: "sql",
  title: "View, index, dan performa",
  topik: "CREATE VIEW, materialized view, EXPLAIN, CREATE INDEX, ANALYZE",
  lead: "Laporan tim keuangan lambat, rumusnya disalin di mana-mana, dan rekanmu mengusulkan memasang index di semua kolom. Di bab ini kamu merapikan rumusnya, membaca apa yang sebenarnya dikerjakan database, lalu mempercepat hanya yang memang bisa dipercepat.",
  minutes: 140,
  goals: [
    "Membuat, mengganti, dan menghapus view dengan <code>CREATE VIEW</code>, <code>CREATE OR REPLACE VIEW</code>, dan <code>DROP VIEW</code>.",
    "Membedakan view dan materialized view, lalu memperbarui materialized view dengan <code>REFRESH MATERIALIZED VIEW</code>.",
    "Membaca rencana eksekusi dari <code>EXPLAIN</code> dan <code>EXPLAIN ANALYZE</code>: Seq Scan, Index Scan, Bitmap Heap Scan, cost, rows, dan waktu nyata.",
    "Membuat index dengan <code>CREATE INDEX</code>, termasuk index komposit dan index pada ekspresi seperti <code>lower(email)</code>.",
    "Menjelaskan kapan index dipakai dan kapan tidak: selektivitas, statistik tabel (<code>ANALYZE</code>), dan syarat WHERE yang SARGable.",
    "Menimbang biaya index untuk INSERT dan UPDATE.",
    "Mengubah data lewat view dengan aman, memakai <code>WITH CHECK OPTION</code>.",
    "Menjaga keunikan dengan index unik, dan memasang index di server yang sedang dipakai.",
  ],
  terms: [
    { term: "view", def: "Query SELECT yang disimpan dengan sebuah nama dan bisa dipakai seperti tabel. View tidak menyimpan data; query-nya dijalankan ulang setiap kali view dipakai." },
    { term: "materialized view", def: "View yang hasil query-nya disimpan seperti tabel. Isinya tidak ikut berubah saat tabel asal berubah, sampai dijalankan <code>REFRESH MATERIALIZED VIEW</code>." },
    { term: "katalog", def: "Tabel dan view bawaan PostgreSQL yang berisi keterangan tentang objek di database, misalnya <code>pg_views</code>, <code>pg_matviews</code>, <code>pg_indexes</code>, dan <code>pg_stats</code>." },
    { term: "index", def: "Struktur data terpisah dari tabel yang menyimpan nilai satu kolom atau lebih beserta letak barisnya di tabel, sehingga baris bisa ditemukan tanpa membaca seluruh tabel. Jenis bawaannya, B-tree, menyimpan nilai itu dalam keadaan terurut." },
    { term: "b-tree", def: "Jenis index bawaan PostgreSQL. Bisa dipakai untuk syarat <code>=</code>, <code>&lt;</code>, <code>&lt;=</code>, <code>&gt;</code>, <code>&gt;=</code>, BETWEEN, IN, IS NULL, dan LIKE dengan awalan tetap." },
    { term: "rencana eksekusi", def: "Langkah-langkah yang dipilih PostgreSQL untuk menjalankan sebuah query (bahasa Inggris: <i>execution plan</i>). Ditampilkan dengan <code>EXPLAIN</code>." },
    { term: "planner", def: "Bagian PostgreSQL yang menyusun rencana eksekusi: membandingkan beberapa cara mengambil data dan memilih yang perkiraan biayanya paling kecil." },
    { term: "seq scan", def: "<i>Sequential scan</i>: membaca seluruh tabel dari awal sampai akhir, lalu menyaring baris dengan syarat WHERE." },
    { term: "index scan", def: "Mencari letak baris lewat index, lalu mengambil hanya baris itu dari tabel. Di rencana eksekusi muncul sebagai Index Scan atau Bitmap Index Scan + Bitmap Heap Scan." },
    { term: "statistik tabel", def: "Ringkasan isi tabel yang dikumpulkan <code>ANALYZE</code>: jumlah baris, jumlah halaman, dan per kolom proporsi NULL, jumlah nilai berbeda, serta nilai yang paling sering muncul." },
    { term: "selektivitas", def: "Proporsi baris yang lolos sebuah syarat WHERE. Syarat yang meloloskan sedikit baris disebut selektif." },
    { term: "sargable", def: "Sifat syarat WHERE yang bisa memakai index, yaitu kolomnya berdiri sendiri di satu sisi perbandingan, tidak dibungkus fungsi atau diubah tipenya." },
    { term: "view yang bisa diubah", def: "View sederhana atas satu tabel yang menerima INSERT, UPDATE, dan DELETE, lalu meneruskannya ke tabel asal." },
    { term: "index unik", def: "Index yang sekaligus menolak nilai kembar." },
    { term: "index parsial", def: "Index yang hanya memuat baris yang memenuhi syarat <code>WHERE</code>-nya." },
    { term: "index komposit", def: "Index atas beberapa kolom sekaligus, diurutkan menurut kolom pertama, lalu kolom kedua, dan seterusnya." },
  ],
  introduces: ["CREATE VIEW", "DROP VIEW", "CREATE MATERIALIZED VIEW", "REFRESH MATERIALIZED VIEW", "CREATE INDEX", "EXPLAIN", "EXPLAIN ANALYZE", "ANALYZE", "MATERIALIZED", "CREATE UNIQUE INDEX"],
  sections: [
    {
      title: "Satu rumus, disalin di setiap laporan",
      isi: [
        `<p>Pesan ini masuk ke kanal tim data:</p>
<blockquote class="tiket" lang="en"><b>Finance team, chat</b><p>Our order report is slow, and each of us calculates the order value differently. Can we have one trusted source?</p></blockquote>
<p>Ada dua keluhan. <i>One trusted source</i> berarti satu sumber yang dipercaya semua orang, dengan satu rumus. <i>Slow</i> berarti lambat. Bereskan rumusnya dulu, karena laporan yang cepat tetapi angkanya beda-beda tidak berguna.</p>
<p>Rumus nilai barang adalah jumlah × harga satuan − potongan, dijumlahkan per pesanan. Ini baris barang untuk tiga dari delapan pesanan Sabtu itu:</p>`,
        { tabel: "select order_id, line_no, qty, unit_price, discount from app.order_items where order_id in (104487,104488,104489) order by order_id, line_no",
          judul: "app.order_items, tiga pesanan", kolom: ["Nomor pesanan", "Baris", "Jumlah", "Harga satuan", "Potongan"],
          catatan: "104488 punya dua baris, jadi nilainya harus dijumlahkan." },
        `<p>Daripada setiap orang menulis rumus itu sendiri, simpan query-nya di database dengan sebuah nama. Itulah <b>view</b>. Perintahnya <code>CREATE VIEW nama AS SELECT …</code>, dan sesudahnya view dipakai di FROM seperti tabel. Contoh ini membuat skema <code>laporan</code>, lalu view <code>laporan.order_totals</code> (setiap contoh dijalankan dalam transaksi yang dibatalkan, jadi view-nya dibuat ulang di setiap contoh):</p>`,
        { sql: `${VIEW_TOTALS}\n\n${DELAPAN}`, note: "Delapan baris, satu per pesanan. Kolom items_amount adalah nilai barang. Jumlah kedelapannya 3.061.200." },
        `<p>View tidak menyimpan data. Setiap kali dipakai, query di dalamnya dijalankan ulang terhadap tabel asal. Buktinya, batalkan pesanan 104487 lalu baca view-nya:</p>`,
        { sql: `${VIEW_TOTALS}\n\nupdate app.orders set status = 'cancelled' where order_id = 104487;\n\nselect order_id, status, items_amount\nfrom laporan.order_totals\nwhere order_id = 104487;`, note: "Status di view langsung cancelled, tanpa perintah tambahan." },
        `<h3>Keuangan minta satu kolom lagi</h3>
<p>Mereka ingin jumlah baris barang. <code>CREATE OR REPLACE VIEW</code> mengganti query view yang sudah ada, atau membuatnya kalau belum ada. Syaratnya, kolom lama tetap sama (nama, urutan, tipe data), dan kolom baru hanya boleh di akhir:</p>`,
        { sql: `${VIEW_TOTALS}\n\ncreate or replace view laporan.order_totals as\nselect o.order_id, o.customer_id, o.order_ts, o.status,\n       sum(oi.qty * oi.unit_price - oi.discount) as items_amount,\n       count(*) as line_count\nfrom app.orders o\njoin app.order_items oi on oi.order_id = o.order_id\ngroup by o.order_id, o.customer_id, o.order_ts, o.status;\n\n${DELAPAN}`, note: "Kolom line_count muncul paling kanan." },
        `<p>Kalau urutan kolom diubah, PostgreSQL menolak dengan pesan seperti <code>cannot change name of view column "order_id" to "status"</code>. Untuk perubahan seperti itu, hapus dulu dengan <code>DROP VIEW nama</code>, lalu buat lagi. Data di tabel asal tidak tersentuh. <code>DROP VIEW IF EXISTS</code> tidak error walaupun view-nya belum ada, cocok untuk skrip yang dijalankan berulang.</p>
<p>Sebaliknya, tabel yang masih dipakai view tidak bisa dihapus begitu saja: <code>cannot drop table … because other objects depend on it</code>.</p>
<p>Daftar view bisa dilihat di <code>pg_views</code>. Ini bagian dari <b>katalog</b>, yaitu tabel dan view bawaan PostgreSQL yang berisi keterangan tentang isi database. Kolom <code>definition</code> menyimpan query setiap view.</p>`,
        { sql: `${VIEW_TOTALS}\n\ndrop view laporan.order_totals;\n\nselect count(*) as jumlah_view\nfrom pg_views\nwhere schemaname = 'laporan';`, note: "0: sesudah DROP VIEW, skema laporan tidak punya view lagi." },
      ],
      cek: {
        q: "Rumus potongan berubah. Lima laporan membaca view <code>laporan.order_totals</code>. Apa yang perlu kamu kerjakan?",
        opsi: [
          { t: "Ganti query view-nya saja", benar: true, kenapa: "Kelima laporan menjalankan query view setiap kali dibuka, jadi semuanya langsung memakai rumus baru." },
          { t: "Ubah rumus di kelima laporan", kenapa: "Rumusnya ada di view, bukan di laporan. Menulisnya lagi di laporan mengembalikan masalah rumus yang berbeda-beda." },
          { t: "Ganti view, lalu salin ulang datanya", kenapa: "View tidak menyimpan data, jadi tidak ada salinan yang perlu diisi ulang." },
        ],
      },
      latihan: ["sql-13-08", "sql-13-09", "sql-13-05"],
    },
    {
      title: "Bisakah view dipakai untuk mengubah data?",
      isi: [
        `<p>Tim merek Prima hanya boleh mengurus produk Prima. Kamu memberi mereka view yang menyaring <code>brand = 'Prima'</code>. View yang sederhana bisa menerima <code>UPDATE</code>, <code>INSERT</code>, dan <code>DELETE</code>: perubahannya diteruskan ke tabel asal. Ini disebut <b>view yang bisa diubah</b> (<i>updatable view</i>).</p>`,
        { sql: `${PRODUK}\n${VIEW_PRIMA};\n\nupdate latihan.produk_prima set list_price = list_price + 1000;\n\nselect count(*) as baris_prima, min(list_price) as harga_termurah\nfrom latihan.produk\nwhere brand = 'Prima';`, note: "UPDATE ditulis ke view, tetapi yang dibaca di sini tabel asalnya. Delapan produk Prima berubah." },
        `<p>Syaratnya, view membaca tepat satu tabel atau view yang bisa diubah, tanpa <code>DISTINCT</code>, <code>GROUP BY</code>, <code>HAVING</code>, <code>LIMIT</code>, fungsi agregat, window function, <code>WITH</code>, atau <code>UNION</code>. <code>laporan.order_totals</code> tidak memenuhinya, karena satu barisnya mewakili banyak baris barang. Begitu juga view <code>laporan.per_merek</code>, yang menghitung jumlah produk tiap merek dengan <code>GROUP BY</code>:</p>`,
        { setup: "create schema laporan;\ncreate view laporan.per_merek as\nselect brand, count(*) as jumlah from app.products group by brand;", sql: "update laporan.per_merek set jumlah = 0 where brand = 'Prima';", galat: "55000" },
        `<h3>Baris yang hilang dari view</h3>
<p>Lewat view tadi, orang tim Prima masih bisa mengganti <code>brand</code> menjadi merek lain. Barisnya lalu lenyap dari view mereka. <code>WITH CHECK OPTION</code> di akhir definisi menolak setiap baris baru atau baris hasil ubahan yang tidak memenuhi WHERE view:</p>`,
        { setup: PRODUK + VIEW_PRIMA + "\nwith check option;", sql: "update latihan.produk_prima set brand = 'Kirana';", galat: "44000" },
        `<p>Ada dua pilihan kalau view dibangun di atas view lain. <code>WITH CASCADED CHECK OPTION</code> (bawaan) memeriksa syarat semua view di bawahnya juga, sedangkan <code>WITH LOCAL CHECK OPTION</code> memeriksa syarat view itu sendiri, ditambah view di bawahnya yang punya check option.</p>`,
      ],
      cek: { q: "Sebuah view dibuat dengan <code>where status = 'aktif'</code> tanpa check option. Pengguna mengubah status sebuah baris menjadi 'tutup' lewat view. Apa yang terjadi?", opsi: [
        { t: "Berhasil, lalu barisnya tidak terlihat lagi di view", benar: true, kenapa: "Tanpa check option, hasil ubahan tidak diperiksa terhadap WHERE view." },
        { t: "Ditolak karena barisnya akan keluar dari view", kenapa: "Penolakan itu hanya terjadi kalau view dibuat WITH CHECK OPTION." },
        { t: "View berubah, tetapi tabel asalnya tidak berubah", kenapa: "View tidak menyimpan data. Yang berubah selalu tabel asalnya." },
      ] },
      latihan: ["sql-13-17", "sql-13-18"],
    },
    {
      title: "Rumusnya sudah satu, kenapa masih lambat?",
      isi: [
        `<p>Keuangan membuka ringkasan jumlah pesanan per bulan berkali-kali sehari. View tidak menolong soal kecepatan: setiap kali dibuka, semua pesanan dihitung lagi.</p>
<p>Untuk kasus ini ada <b>materialized view</b> (<i>materialized</i> berarti diwujudkan). Query-nya dijalankan saat dibuat, lalu hasilnya disimpan seperti tabel. Membacanya cepat karena tidak dihitung ulang. Kekurangannya terlihat begitu ada pesanan baru. Di bawah ini view dan materialized view memakai query yang sama, lalu satu pesanan Oktober 2025 dimasukkan:</p>`,
        { judul: "Satu pesanan baru sudah masuk", banding: [
          { nama: "Langsung dibaca", sql: `${PESANAN_BARU}\n${BANDING_BULAN}`,
            t: "<p>View menunjukkan 591, materialized view masih 590. Ia menyimpan angka dari saat dibuat.</p>" },
          { nama: "Sesudah REFRESH", sql: `${PESANAN_BARU}\nrefresh materialized view laporan.pesanan_bulanan_m;\n\n${BANDING_BULAN}`,
            t: "<p>Keduanya 591. <code>REFRESH MATERIALIZED VIEW</code> membuang seluruh isi lama dan menggantinya dengan hasil query yang baru.</p>" },
        ] },
        `<p>Pilih view kalau data harus selalu terbaru dan query-nya cukup cepat. Pilih materialized view kalau query-nya berat, dibaca berkali-kali, dan data yang sedikit tertinggal masih diterima, misalnya ringkasan penjualan yang di-REFRESH setiap malam oleh program penjadwal.</p>
<details class="lanjut"><summary>Aturan lain materialized view</summary><ul><li><code>WITH NO DATA</code> di akhir CREATE MATERIALIZED VIEW membuatnya tanpa isi. Selama REFRESH belum dijalankan, membacanya gagal dengan pesan <code>has not been populated</code> (belum terisi).</li>
<li>INSERT dan UPDATE tidak bisa dipakai padanya. Isinya hanya berasal dari query-nya.</li>
<li>Selama REFRESH biasa berjalan, query yang membacanya bisa tertahan. <code>REFRESH MATERIALIZED VIEW CONCURRENTLY</code> tidak menahan pembaca, dengan dua syarat: ia sudah terisi, dan punya index <code>UNIQUE</code> (penjaga keunikan, seperti di bab mengubah data) untuk semua barisnya, pada kolomnya langsung: bukan pada ekspresi seperti <code>lower(email)</code>, dan tanpa <code>WHERE</code>.</li>
<li>Menghapusnya dengan <code>DROP MATERIALIZED VIEW</code>, bukan DROP VIEW.</li></ul></details>`,
      ],
      cek: {
        q: "Dashboard (halaman ringkasan angka) untuk stok gudang harus menunjukkan angka saat ini. Query-nya selesai dalam sekejap. Mana yang kamu pakai?",
        opsi: [
          { t: "View biasa", benar: true, kenapa: "Angkanya selalu terbaru, dan query-nya sudah cukup cepat sehingga tidak perlu disimpan." },
          { t: "Materialized view, REFRESH tiap malam", kenapa: "Sepanjang hari gudang akan melihat angka tadi malam." },
          { t: "Materialized view tanpa REFRESH", kenapa: "Isinya berhenti di saat ia dibuat dan tidak pernah berubah lagi." },
        ],
      },
      latihan: ["sql-13-01", "sql-13-10", "sql-13-11"],
    },
    {
      title: "Satu pelanggan, empat pesanan: apa yang dikerjakan database?",
      isi: [
        `<p>Layanan pelanggan juga mengeluh: membuka riwayat satu pelanggan butuh waktu. Tabel TokoKita yang terbesar, <code>app.order_items</code>, hanya 28.495 baris, terlalu kecil untuk memperlihatkan masalahnya. Data engineer senior memberimu tabel <code>latihan.pesanan_besar</code>: 100.000 pesanan buatan, bukan data TokoKita. Yang dicari hanya empat baris ini, milik pelanggan 4242:</p>`,
        { setup: BESAR, tabel: "select order_id, order_ts, status, total_amount from latihan.pesanan_besar where customer_id = 4242 order by order_ts",
          judul: "latihan.pesanan_besar, pelanggan 4242", kolom: ["Nomor pesanan", "Waktu", "Status", "Nilai"] },
        `<p>Isi seluruh tabelnya: 25.000 pelanggan, masing-masing tepat 4 pesanan. Satu pesanan setiap 9 menit 36 detik dari 1 Januari 2024 00:09:36 sampai 28 Oktober 2025 16:00:00, jadi sekitar 150 sehari. Statusnya tidak rata:</p>`,
        { setup: BESAR, sql: "select status, count(*) as jumlah\nfrom latihan.pesanan_besar\ngroup by status\norder by jumlah desc;", note: "Dari 100.000 baris, sekitar 81% completed dan hanya 2% cancelled. Perbedaan sebesar ini nanti menentukan apakah database mau memakai index." },
        `<details class="lanjut"><summary>Cara tabel ini dibuat</summary><pre class="sql"><code>create table latihan.pesanan_besar (
  order_id int primary key, customer_id int not null, order_ts timestamp not null,
  channel text not null, status text not null, total_amount numeric(12,2) not null, email text not null
);
insert into latihan.pesanan_besar
select g,
       1 + (g * 7919) % 25000,                                    -- customer_id
       timestamp '2024-01-01' + g * interval '576 seconds',       -- order_ts
       case g % 3 when 0 then 'web' when 1 then 'android' else 'ios' end,
       case when g % 50 = 0 then 'cancelled' when g % 20 = 0 then 'returned'
            when g % 7 = 0 then 'processing' else 'completed' end,
       50000 + (g * 37 % 950) * 1000,                             -- total_amount
       'Pelanggan' || (1 + (g * 7919) % 25000) || '@mail.example' -- email
from generate_series(1, 100000) as g;
analyze latihan.pesanan_besar;</code></pre></details>
<p>Sebelum menjalankan query, PostgreSQL menyusun <b>rencana eksekusi</b>: urutan langkah untuk mengambil datanya. Penyusunnya disebut <b>planner</b>. Ia membandingkan beberapa cara dan memilih yang perkiraan biayanya paling kecil. Tulis <code>EXPLAIN</code> di depan query untuk melihat rencananya tanpa menjalankannya:</p>`,
        { setup: BESAR, sql: `explain\n${CARI_4242}` },
        { judul: "Baca rencananya baris demi baris", langkah: [
          { t: "<p><code>Seq Scan on pesanan_besar</code>. <b>Seq scan</b> (<i>sequential scan</i>) berarti membaca seluruh tabel dari awal sampai akhir.</p>" },
          { t: "<p><code>Filter: (customer_id = 4242)</code>. Baris ini menjorok, milik langkah di atasnya. Syarat WHERE dicek pada setiap baris yang dibaca, dan hanya yang lolos diteruskan.</p>" },
          { t: "<p><code>rows=4</code> adalah perkiraan jumlah baris hasil. <code>width</code> adalah perkiraan lebar satu baris dalam byte.</p>" },
          { t: "<p><code>cost=awal..akhir</code> adalah perkiraan biaya: sampai baris pertama keluar, lalu sampai semua selesai. Satuannya bebas, <b>bukan</b> milidetik. Gunanya untuk membandingkan satu rencana dengan rencana lain.</p>" },
        ] },
        `<p>Angka di EXPLAIN semuanya perkiraan. Untuk angka nyata, pakai <code>EXPLAIN ANALYZE</code>, yang benar-benar menjalankan query:</p>`,
        { setup: BESAR, sql: `explain analyze\n${CARI_4242}`, note: "Rows Removed by Filter: 99996. Seratus ribu baris dibaca untuk mendapat 4." },
        `<p>Yang tambahan di situ:</p>
<ul><li><code>actual time=awal..akhir</code> dalam milidetik (sampai baris pertama, lalu sampai baris terakhir), <code>rows</code> yang benar-benar keluar (PostgreSQL 18 menulisnya 4.00), dan <code>loops</code>, berapa kali langkah dijalankan.</li>
<li><code>Buffers: shared hit=…</code>: berapa <b>halaman</b> (blok berukuran tetap tempat baris disimpan) yang disentuh. <code>hit</code> ditemukan di memori PostgreSQL, <code>read</code> diambil dari penyimpanan. Sejak PostgreSQL 18 baris ini muncul otomatis.</li>
<li><code>Planning Time</code> untuk menyusun rencana, <code>Execution Time</code> untuk menjalankannya. Waktunya berubah di setiap percobaan.</li></ul>
<aside class="jebak"><p>EXPLAIN ANALYZE pada INSERT, UPDATE, atau DELETE sungguh mengubah data. Di server asli, bungkus dalam transaksi lalu batalkan. Di halaman ini tidak perlu, karena setiap query dibatalkan otomatis.</p></aside>
<pre class="sql"><code>begin;
explain analyze update app.orders set status = 'cancelled' where order_id = 100001;
rollback;</code></pre>`,
      ],
      cek: {
        q: "Rencana menunjukkan <code>cost=0.00..2455.00</code>. Rekanmu menyimpulkan query itu butuh 2455 milidetik. Benarkah?",
        opsi: [
          { t: "Tidak, cost bukan satuan waktu", benar: true, kenapa: "Cost hanya angka pembanding antar rencana. Waktu nyata ada di Execution Time milik EXPLAIN ANALYZE." },
          { t: "Benar, cost ditulis dalam milidetik", kenapa: "Yang dalam milidetik adalah actual time dan Execution Time, dan keduanya hanya muncul di EXPLAIN ANALYZE." },
          { t: "Benar, asalkan statistiknya masih baru", kenapa: "Statistik baru memperbaiki perkiraan, tetapi cost tetap bukan waktu." },
        ],
      },
      latihan: ["sql-13-15"],
    },
    {
      title: "Daftar di belakang buku",
      isi: [
        `<p>Coba cari satu kata di buku tebal yang tidak punya daftar di belakangnya. Kamu terpaksa membalik semua halaman, persis yang baru saja dilakukan database. Obatnya juga sama: <b>index</b>, struktur terpisah dari tabel yang menyimpan nilai satu kolom (atau lebih) beserta letak barisnya.</p>
<p>Perintahnya <code>CREATE INDEX nama ON tabel (kolom)</code>. Jenis bawaannya <b>B-tree</b>, yang menyimpan nilai dalam keadaan terurut, jadi 4242 bisa langsung dituju. Jalankan query yang sama, sebelum dan sesudah:</p>`,
        { judul: "Riwayat pelanggan 4242", banding: [
          { nama: "Tanpa index", setup: BESAR, sql: `explain analyze\n${CARI_4242}`, t: "<p>Seq Scan. Lihat <code>Rows Removed by Filter</code> dan <code>Buffers</code>: seluruh tabel disentuh.</p>" },
          { nama: "Dengan index", setup: BESAR, sql: `${IDX_PELANGGAN}\nexplain analyze\n${CARI_4242}`, t: "<p>Hasilnya tetap 4 baris, tetapi halaman yang disentuh dan Execution Time jauh lebih kecil. Perkiraan cost turun dari ribuan menjadi puluhan.</p>" },
        ] },
        `<p>Rencananya sekarang dua lapis. Baca yang paling dalam, yang bertanda <code>-&gt;</code>:</p>
<ol><li><code>Bitmap Index Scan</code> mencatat letak semua baris yang cocok dari index. <code>Index Cond</code> adalah syarat yang dikerjakan lewat index.</li>
<li><code>Bitmap Heap Scan</code> mengurutkan letak itu menurut posisinya di tabel, lalu mengambil halamannya sekali jalan. <code>Recheck Cond</code> adalah syarat yang dicek ulang pada baris yang diambil.</li></ol>
<p>Kalau yang dicari sangat sedikit, misalnya satu baris, yang muncul biasanya <b>Index Scan</b>: telusuri index, lalu ambil baris satu per satu. Di bab ini istilah <b>index scan</b> mencakup Index Scan maupun pasangan Bitmap, karena keduanya memakai index.</p>
<h3>Sebagian index sudah ada</h3>
<p>PRIMARY KEY dan UNIQUE otomatis membuat index unik, yang menolak nilai kembar sekaligus mempercepat pencarian. Jadi mencari lewat <code>order_id</code> sudah cepat tanpa kamu berbuat apa-apa:</p>`,
        { setup: BESAR, sql: "explain\nselect *\nfrom latihan.pesanan_besar\nwhere order_id = 54321;", note: "Index Scan memakai pesanan_besar_pkey, index dari primary key." },
        `<p>Daftar index ada di katalog <code>pg_indexes</code>, dengan nama (<code>indexname</code>) dan perintah pembuatnya (<code>indexdef</code>):</p>`,
        { sql: "select indexname, indexdef\nfrom pg_indexes\nwhere schemaname = 'app' and tablename = 'products';", note: "products_pkey dari primary key product_id, products_sku_key dari UNIQUE pada sku. Tidak ada yang dibuat dengan CREATE INDEX." },
        `<p>Setiap tabel di skema <code>app</code> punya index dari primary key-nya. Tabel di skema <code>raw</code> tidak punya primary key, jadi tidak punya index sama sekali.</p>
<aside class="kerja"><p>Di tabel besar, membuat index bisa lama. Selama CREATE INDEX biasa berjalan, tabel tetap bisa dibaca, tetapi INSERT, UPDATE, dan DELETE ditahan sampai selesai. Jadwalkan di jam sepi. Kalau nama index tidak ditulis, PostgreSQL membuatnya sendiri, misalnya <code>pesanan_besar_customer_id_idx</code>.</p></aside>`,
      ],
      cek: {
        q: "Tabel punya <code>order_id</code> sebagai PRIMARY KEY. Rekanmu mau menambah <code>CREATE INDEX</code> pada <code>order_id</code> supaya pencarian lebih cepat. Jawabanmu?",
        opsi: [
          { t: "Tidak perlu, index-nya sudah ada", benar: true, kenapa: "PRIMARY KEY otomatis membuat index unik. Index kedua hanya menambah ruang dan pekerjaan saat data berubah." },
          { t: "Perlu, primary key hanya menjaga keunikan", kenapa: "Penjagaan keunikan itu justru dikerjakan dengan index, yang juga dipakai untuk mencari." },
          { t: "Perlu, supaya Seq Scan hilang", kenapa: "Pencarian lewat order_id sudah memakai Index Scan tanpa index tambahan." },
        ],
      },
      latihan: ["sql-13-12", "sql-13-03", "sql-13-04"],
    },
    {
      title: "Satu email, satu akun",
      isi: [
        `<p>Pendaftaran akun tidak boleh memakai email yang sudah ada. <code>CREATE UNIQUE INDEX</code> membuat index yang sekaligus menolak nilai kembar. Kalau kembarannya sudah ada di tabel, index-nya gagal dibuat:</p>`,
        { setup: AKUN + "insert into latihan.akun values (3, 'dewi@mail.example', 'aktif');", sql: "create unique index akun_email_unik on latihan.akun (email);", galat: "23505" },
        `<p>Sesudah datanya bersih, index melindungi setiap baris baru:</p>`,
        { setup: AKUN + "create unique index akun_email_unik on latihan.akun (email);", sql: "insert into latihan.akun values (3, 'dewi@mail.example', 'aktif');", galat: "23505" },
        `<p>Constraint <code>UNIQUE</code> di <a href="#sql-12">bab 12</a> juga memakai index unik di belakang layar. Bedanya, index unik bisa dibuat pada ekspresi dan pada sebagian baris, yang tidak bisa dilakukan constraint UNIQUE. <code>lower(email)</code> membuat huruf besar dan kecil dianggap sama. Index dengan <code>WHERE</code> disebut <b>index parsial</b>: hanya baris yang lolos syarat yang masuk index.</p>`,
        { sql: AKUN + "\ncreate unique index akun_email_aktif\n  on latihan.akun (lower(email))\n  where status = 'aktif';\n\ninsert into latihan.akun values (3, 'Budi@mail.example', 'aktif');\n\nselect * from latihan.akun order by akun_id;", note: "Akun 2 sudah ditutup, jadi email yang sama boleh dipakai lagi oleh akun aktif. Index parsial juga lebih kecil, karena baris lain tidak disimpan." },
        `<aside class="jebak"><p>NULL dianggap berbeda dari NULL lain, jadi banyak baris tanpa email tetap diterima. Sejak PostgreSQL 15 kamu bisa menulis <code>NULLS NOT DISTINCT</code> sesudah daftar kolom supaya NULL kedua ditolak.</p></aside>`,
      ],
      cek: { q: "Email harus unik tanpa membedakan huruf besar dan kecil. Apa yang kamu buat?", opsi: [
        { t: "Index unik pada <code>lower(email)</code>", benar: true, kenapa: "Yang dibandingkan adalah hasil lower, jadi Dewi@ dan dewi@ bentrok." },
        { t: "Constraint <code>unique (email)</code>", kenapa: "Perbandingannya membedakan huruf besar dan kecil." },
        { t: "Index biasa pada <code>lower(email)</code>", kenapa: "Index biasa hanya mempercepat pencarian, tidak menolak nilai kembar." },
      ] },
      latihan: ["sql-13-19"],
    },
    {
      title: "Index dipasang, tetapi tidak dipakai",
      isi: [
        `<p>Senang dengan hasilnya, kamu memasang index pada <code>status</code> juga. Untuk satu status ia dipakai, untuk status lain database mengabaikannya:</p>`,
        { judul: "Index yang sama, dua status", banding: [
          { nama: "cancelled", setup: BESAR, sql: `${IDX_STATUS}\nexplain\nselect *\nfrom latihan.pesanan_besar\nwhere status = 'cancelled';`, t: "<p>2% baris. Planner memakai index (Bitmap Index Scan).</p>" },
          { nama: "completed", setup: BESAR, sql: `${IDX_STATUS}\nexplain\nselect *\nfrom latihan.pesanan_besar\nwhere status = 'completed';`, t: "<p>Sekitar 80% baris. Planner memilih Seq Scan.</p>" },
        ] },
        `<p>Kalau 8 dari 10 baris harus diambil, lewat index berarti melompat ke hampir semua halaman tabel, ditambah membaca index-nya. Membaca tabel lurus dari awal lebih murah. Index tidak dipakai bukan berarti index-nya rusak.</p>
<p>Proporsi baris yang lolos sebuah syarat WHERE disebut <b>selektivitas</b>. Syarat yang meloloskan sedikit baris disebut selektif, dan di situlah index berguna.</p>
<h3>Dari mana planner tahu 2% atau 80%?</h3>
<p>Dari <b>statistik tabel</b>, ringkasan isi tabel yang dikumpulkan perintah <code>ANALYZE</code>. Jumlah baris dan halaman tersimpan di katalog <code>pg_class</code> (<code>reltuples</code>, <code>relpages</code>). Keterangan per kolom ada di <code>pg_stats</code>:</p>`,
        { setup: BESAR, sql: "select attname, n_distinct, most_common_vals, most_common_freqs\nfrom pg_stats\nwhere schemaname = 'latihan' and tablename = 'pesanan_besar'\n  and attname in ('status', 'channel');", note: "most_common_vals berisi nilai yang paling sering, most_common_freqs proporsinya, n_distinct jumlah nilai berbeda." },
        `<p>Angka di <code>most_common_freqs</code> mendekati proporsi asli (0,81; 0,13; 0,04; 0,02) tetapi tidak persis, dan bisa berubah setiap dijalankan, karena ANALYZE hanya membaca contoh acak dari tabel besar. Ada juga <code>null_frac</code> (proporsi NULL). Kalau <code>n_distinct</code> negatif, artinya perbandingan terhadap jumlah baris: -1 berarti semua nilai berbeda.</p>
<aside class="kerja"><p>Di server biasa, proses latar bernama autovacuum menjalankan ANALYZE otomatis. Sesudah memuat banyak data sekaligus, jalankan sendiri. Dengan statistik lama, planner bisa memilih rencana yang buruk.</p></aside>`,
      ],
      cek: {
        q: "Sesudah memuat jutaan baris, query yang tadinya cepat jadi lambat, dan perkiraan <code>rows</code> di EXPLAIN jauh meleset. Apa yang pertama kamu coba?",
        opsi: [
          { t: "Jalankan <code>ANALYZE</code> pada tabelnya", benar: true, kenapa: "Perkiraan rows berasal dari statistik. Statistik lama menggambarkan isi tabel sebelum dimuat." },
          { t: "Hapus semua index-nya lalu buat lagi", kenapa: "Perkiraan yang meleset menunjuk ke statistik, bukan ke index yang rusak." },
          { t: "Pasang index di setiap kolom tabel", kenapa: "Planner tetap menebak dari statistik lama, dan setiap index memperlambat pemuatan berikutnya." },
        ],
      },
      latihan: ["sql-13-07"],
    },
    {
      title: "Pesanan 3 Maret tetap dibaca semuanya",
      isi: [
        `<p>Tim gudang minta daftar pesanan 3 Maret 2025. Kamu membuat index pada <code>order_ts</code>, menulis syarat yang terlihat wajar, dan rencananya tetap Seq Scan:</p>`,
        { judul: "Dua cara menulis satu tanggal", banding: [
          { nama: "date_trunc", setup: BESAR, sql: `${IDX_WAKTU}\nexplain\nselect *\nfrom latihan.pesanan_besar\nwhere date_trunc('day', order_ts) = timestamp '2025-03-03';`, t: "<p>Seq Scan. Perkiraan <code>rows=500</code> juga jauh dari kenyataan (150), karena statistik ada untuk <code>order_ts</code>, bukan untuk hasil <code>date_trunc</code>.</p>" },
          { nama: "Rentang", setup: BESAR, sql: `${IDX_WAKTU}\nexplain\nselect *\nfrom latihan.pesanan_besar\nwhere order_ts >= timestamp '2025-03-03'\n  and order_ts <  timestamp '2025-03-04';`, t: "<p>Index Scan memakai <code>pesanan_besar_order_ts_idx</code>, dan perkiraan rows mendekati 150.</p>" },
        ] },
        `<p>Kedua query meminta baris yang sama. Bedanya, syarat <code>order_ts &gt;= '2025-03-03' and order_ts &lt; '2025-03-04'</code> membiarkan kolomnya utuh.</p>
<p>Index menyimpan <code>order_ts</code> apa adanya. Ia tidak menyimpan hasil <code>date_trunc('day', order_ts)</code> atau <code>order_ts::date</code>. Kalau kolomnya dibungkus fungsi atau diubah tipenya, database harus menghitung itu untuk setiap baris.</p>
<p>Syarat yang bisa memakai index disebut <b>SARGable</b>: kolomnya berdiri sendiri di satu sisi perbandingan.</p>
<h3>Kalau fungsinya memang dibutuhkan</h3>
<p>Aplikasi mencari email tanpa membedakan huruf besar dan kecil, dengan <code>lower(email) = '…'</code>. Kali ini buat index pada ekspresinya:</p>`,
        { setup: BESAR, sql: "create index pesanan_besar_email_lower_idx\n  on latihan.pesanan_besar (lower(email));\n\nexplain\nselect *\nfrom latihan.pesanan_besar\nwhere lower(email) = 'pelanggan4242@mail.example';", note: "Index Cond memuat lower(email), jadi index dipakai. Email aslinya ditulis dengan P besar." },
        `<p>Panggilan fungsi cukup ditulis di dalam kurung daftar kolom. Ekspresi lain perlu kurungnya sendiri, misalnya <code>((city_name || ', ' || province))</code>. Index ekspresi lebih mahal dirawat, karena dihitung ulang setiap baris masuk atau berubah.</p>
<h3>LIKE: tergantung letak %</h3>`,
        { judul: "Mencari email dengan LIKE", banding: [
          { nama: "Awalan tetap", setup: BESAR, sql: `${IDX_EMAIL}\nexplain\nselect *\nfrom latihan.pesanan_besar\nwhere email like 'Pelanggan4242@%';`, t: "<p>Index Scan. Lihat <code>Index Cond</code>: LIKE diubah menjadi rentang dari <code>Pelanggan4242@</code> sampai sebelum <code>Pelanggan4242A</code>, karena semua nilai berawalan itu berdekatan di index.</p>" },
          { nama: "Diawali %", setup: BESAR, sql: `${IDX_EMAIL}\nexplain\nselect *\nfrom latihan.pesanan_besar\nwhere email like '%4242@mail.example';`, t: "<p>Seq Scan. Tanpa awalan, database tidak tahu harus mulai di mana.</p>" },
        ] },
        `<details class="lanjut"><summary>LIKE di server sungguhan</summary><p>Database di halaman ini mengurutkan teks menurut kode hurufnya saja (aturan bernama "C"), jadi index biasa cukup untuk LIKE berawalan tetap. Server lain bisa mengurutkan menurut aturan bahasa. Di sana, buat index-nya dengan <code>(email text_pattern_ops)</code>, pilihan khusus untuk mencocokkan awalan teks.</p></details>`,
      ],
      cek: {
        q: "Kolom <code>order_ts</code> sudah di-index. Kamu mau semua pesanan bulan Maret 2025 memakai index itu. Syarat mana?",
        opsi: [
          { t: "<code>order_ts &gt;= '2025-03-01' and order_ts &lt; '2025-04-01'</code>", benar: true, kenapa: "Kolomnya berdiri sendiri, dan rentangnya mencakup seluruh 31 Maret." },
          { t: "<code>date_trunc('month', order_ts) = '2025-03-01'</code>", kenapa: "Hasilnya benar, tetapi kolomnya terbungkus fungsi sehingga index pada order_ts tidak terpakai." },
          { t: "<code>order_ts::date between '2025-03-01' and '2025-03-31'</code>", kenapa: "Mengubah tipe kolom sama saja dengan membungkusnya, jadi index pada order_ts tidak terpakai." },
        ],
      },
      latihan: ["sql-13-02", "sql-13-14"],
    },
    {
      title: "Pelanggan 4242, hanya sejak 2025",
      isi: [
        `<p>Layanan pelanggan kembali: riwayatnya cukup mulai 1 Januari 2025. Dua kolom disaring sekaligus, jadi satu index bisa memuat keduanya, misalnya <code>(customer_id, order_ts)</code>. Ini disebut <b>index komposit</b>. Isinya diurutkan menurut kolom pertama, lalu di dalam nilai yang sama menurut kolom kedua. Kira-kira begini potongannya:</p>`,
        { setup: BESAR, tabel: "select customer_id, order_ts from latihan.pesanan_besar where customer_id in (4241,4242,4243) order by customer_id, order_ts",
          judul: "Urutan isi index (customer_id, order_ts)", kolom: ["Nomor pelanggan", "Waktu pesanan"], sorot: [5, 6, 7, 8],
          catatan: "Baris 4242 berkumpul. Waktu pesanan hanya urut di dalam tiap pelanggan." },
        { judul: "Syarat mana yang tertolong?", banding: [
          { nama: "Pelanggan dan waktu", setup: BESAR, sql: `${IDX_KOMPOSIT}\nexplain\nselect *\nfrom latihan.pesanan_besar\nwhere customer_id = 4242\n  and order_ts >= timestamp '2025-01-01';`, t: "<p>Kedua syarat masuk <code>Index Cond</code>: langsung ke 4242, lalu ke waktu mulai 1 Januari 2025.</p>" },
          { nama: "Waktu saja", setup: BESAR, sql: `${IDX_KOMPOSIT}\nexplain\nselect *\nfrom latihan.pesanan_besar\nwhere order_ts >= timestamp '2025-03-03'\n  and order_ts <  timestamp '2025-03-04';`, t: "<p>Seq Scan. Tanggal 3 Maret tersebar di seluruh index, sedikit di setiap pelanggan. Index pada <code>order_ts</code> saja yang cocok untuk query ini.</p>" },
        ] },
        `<p>Index komposit paling berguna kalau WHERE membatasi kolom paling kiri: <code>=</code> pada kolom depan, lalu rentang pada kolom berikutnya. Taruh di depan kolom yang paling sering dipakai dengan <code>=</code>.</p>
<p>Sejak PostgreSQL 18 ada <i>skip scan</i>: index komposit tetap bisa dipakai walaupun WHERE tidak menyebut kolom pertamanya, tetapi biasanya hanya kalau kolom pertama punya sedikit nilai berbeda. Dokumentasi PostgreSQL menyarankan index komposit dipakai seperlunya, dan lebih dari tiga kolom jarang membantu.</p>`,
      ],
      cek: {
        q: "Laporan selalu menyaring <code>status = …</code> dan rentang <code>order_ts</code>. Urutan kolom mana yang lebih masuk akal?",
        opsi: [
          { t: "<code>(status, order_ts)</code>", benar: true, kenapa: "Kolom yang dipakai dengan = di depan, sehingga rentang waktunya berkumpul di dalam satu status." },
          { t: "<code>(order_ts, status)</code>", kenapa: "Rentang waktu di depan membuat baris dengan status yang dicari tersebar di sepanjang rentang itu." },
          { t: "Urutannya tidak berpengaruh", kenapa: "Isi index diurutkan mulai dari kolom pertama, jadi urutan menentukan baris mana yang letaknya berdekatan." },
        ],
      },
    },
    {
      title: "Kenapa tidak di-index saja semuanya?",
      isi: [
        `<p>Rekanmu melihat hasilmu dan bertanya persis itu. Jawabannya ada di <b>biaya index</b>: setiap index harus ikut diperbarui setiap kali ada baris masuk, dan juga saat baris diubah. Index memperlambat INSERT, UPDATE, dan DELETE demi mempercepat pencarian. Masukkan 20.000 pesanan baru, sekali dengan satu index dan sekali dengan empat:</p>`,
        { judul: "Memasukkan 20.000 pesanan", banding: [
          { nama: "Primary key saja", setup: BESAR, sql: MASUK_20000, t: "<p>Hanya satu index yang diperbarui. Catat <code>Execution Time</code> dan <code>Buffers</code>. Di sana ada dua angka baru: <code>dirtied</code>, halaman yang isinya diubah, dan <code>written</code>, halaman yang ditulis ke disk.</p>" },
          { nama: "Tambah tiga index", setup: BESAR, sql: `create index on latihan.pesanan_besar (customer_id);\ncreate index on latihan.pesanan_besar (order_ts);\ncreate index on latihan.pesanan_besar (lower(email));\n\n${MASUK_20000}`, t: "<p>Baris yang masuk sama banyaknya, tetapi halaman yang disentuh dan waktunya jauh lebih besar.</p>" },
        ] },
        `<p>Index juga makan tempat. Bandingkan jumlah halaman tabel dengan satu index-nya:</p>`,
        { setup: BESAR, sql: UKURAN, note: "Index primary key saja 276 halaman, tabelnya 1.205 halaman." },
        `<p>Jadi balasanmu untuk rekanmu:</p>
<ul><li>Buat index untuk query yang sering dan penting, lalu buktikan dengan EXPLAIN bahwa index itu dipakai. Index yang tidak dipakai hanya memperlambat perubahan data.</li>
<li>Saat mengisi tabel baru dengan banyak data, isi dulu, baru buat index, lalu jalankan ANALYZE.</li>
<li>Kalau query lambat padahal ada index, periksa: syaratnya SARGable? Cukup selektif? Statistiknya baru?</li></ul>`,
      ],
      cek: {
        q: "Tabel log menerima ribuan baris per menit dan hanya sesekali dibaca. Ada delapan index, lima tidak pernah dipakai query mana pun. Apa yang kamu usulkan?",
        opsi: [
          { t: "Hapus index yang tidak dipakai", benar: true, kenapa: "Setiap baris baru ikut memperbarui semuanya. Index yang tidak dipakai hanya menambah biaya itu dan memakan ruang." },
          { t: "Biarkan, siapa tahu nanti dibutuhkan", kenapa: "Biayanya dibayar pada setiap baris yang masuk, sekarang juga, tanpa manfaat." },
          { t: "Tambah index komposit untuk mengimbanginya", kenapa: "Index tambahan memperlambat pemasukan data lebih jauh." },
        ],
      },
    },
    {
      title: "Memasang index saat toko sedang buka",
      isi: [
        `<p>Index untuk <code>app.orders</code> mau dipasang di server yang sedang menerima pesanan. <code>CREATE INDEX</code> biasa tetap membiarkan orang membaca, tetapi menahan INSERT, UPDATE, dan DELETE sampai index selesai. Pada tabel besar itu berarti pembelian pelanggan tertahan.</p>
<p><code>CREATE INDEX CONCURRENTLY</code> membangun index tanpa menahan penulisan:</p>
<pre class="sql"><code>create index concurrently pesanan_pelanggan_idx
  on app.orders (customer_id);</code></pre>
<p>Harganya: prosesnya lebih lama dan lebih berat, dan tidak bisa dijalankan di dalam transaksi. Halaman ini membungkus setiap query dalam transaksi, jadi perintah itu hanya untuk dibaca.</p>
<p>Kalau prosesnya gagal di tengah jalan, misalnya karena nilai kembar pada index unik, tertinggal index berstatus <b>INVALID</b>. Index itu tidak dipakai untuk mencari, tetapi tetap ikut diperbarui. Cari, buang, lalu ulangi:</p>
<pre class="sql"><code>select indexrelid::regclass as nama_index
from pg_index
where not indisvalid;

drop index concurrently if exists pesanan_pelanggan_idx;</code></pre>
<p>Di SQL Server padanannya pilihan <code>ONLINE = ON</code>, yang tidak tersedia di semua edisi:</p>
<pre class="sql"><code>create index pesanan_pelanggan_idx
on app.orders (customer_id) with (online = on);</code></pre>`,
      ],
      cek: { q: "<code>create index concurrently</code> gagal di tengah jalan. Apa yang kamu lakukan?", opsi: [
        { t: "Buang index INVALID-nya, bereskan sebabnya, lalu ulangi", benar: true, kenapa: "Index setengah jadi tidak membantu pencarian, tetapi tetap membebani penulisan." },
        { t: "Biarkan, karena PostgreSQL akan menyelesaikannya sendiri", kenapa: "Index INVALID tidak dilanjutkan otomatis." },
        { t: "Jalankan ulang di dalam <code>begin … commit</code>", kenapa: "CONCURRENTLY tidak boleh dijalankan di dalam transaksi." },
      ] },
      latihan: ["sql-13-20"],
    },
    {
      title: "Membuang view dan index yang tidak dipakai lagi",
      isi: [
        `<p>Laporan lama sudah pensiun. Setiap jenis objek punya perintah buangnya sendiri: <code>DROP VIEW</code>, <code>DROP MATERIALIZED VIEW</code>, dan <code>DROP INDEX</code>. Ketiganya menerima <code>IF EXISTS</code>, sehingga skrip bisa dijalankan berulang. Membuang view atau index tidak menghapus data tabel.</p>`,
        { sql: "create schema laporan;\ncreate view laporan.produk_aktif as\nselect sku, list_price from app.products where is_active;\ncreate view laporan.produk_mahal as\nselect sku from laporan.produk_aktif where list_price > 200000;\n\ndrop view laporan.produk_aktif;", galat: "2BP01" },
        `<p>View yang masih dipakai view lain tidak bisa dibuang sendirian. <code>CASCADE</code> ikut membuang semua yang bergantung padanya. Bawaannya <code>RESTRICT</code>, yang menolak.</p>`,
        { sql: "create schema laporan;\ncreate view laporan.produk_aktif as\nselect sku, list_price from app.products where is_active;\ncreate view laporan.produk_mahal as\nselect sku from laporan.produk_aktif where list_price > 200000;\n\ndrop view laporan.produk_aktif cascade;\ndrop view if exists laporan.produk_mahal;\n\nselect count(*) as sisa_view from pg_views where schemaname = 'laporan';", note: "CASCADE sudah membuang produk_mahal. DROP VIEW IF EXISTS sesudahnya tidak error." },
        `<p><code>REFRESH</code> materialized view juga punya bentuk lengkap. <code>WITH NO DATA</code> mengosongkan isinya sampai di-refresh lagi, dan tidak bisa digabung dengan <code>CONCURRENTLY</code>:</p>`,
        { setup: "create schema laporan;\ncreate materialized view laporan.ringkas as\nselect brand, count(*) as jumlah from app.products group by brand;\nrefresh materialized view laporan.ringkas with no data;", sql: "select * from laporan.ringkas;", galat: "55000" },
        `<p>Sebelum membuang index, pastikan memang tidak dipakai. Di server yang sudah lama berjalan, <code>pg_stat_user_indexes.idx_scan</code> menunjukkan berapa kali setiap index dipakai. Index milik PRIMARY KEY atau UNIQUE tidak bisa dibuang dengan DROP INDEX. Yang dibuang constraint-nya, dengan ALTER TABLE.</p>`,
      ],
      cek: { q: "<code>drop view</code> ditolak karena ada view lain yang bergantung. Apa yang sebaiknya kamu lakukan dulu?", opsi: [
        { t: "Cek view mana yang bergantung dan siapa pemakainya", benar: true, kenapa: "CASCADE membuang semuanya tanpa bertanya, termasuk laporan yang masih dipakai." },
        { t: "Langsung ulangi dengan <code>cascade</code>", kenapa: "Kamu bisa membuang laporan orang lain tanpa sadar." },
        { t: "Buang tabel asalnya lebih dulu", kenapa: "Itu menghapus data, dan tabelnya pun dilindungi oleh view." },
      ] },
      latihan: ["sql-13-21"],
    },
  ],
  perintah: [
    { kelompok: "View", bentuk: "CREATE VIEW skema.nama AS SELECT …", arti: "Menyimpan query dengan nama. Datanya tidak disimpan, dihitung setiap dibaca." },
    { bentuk: "CREATE OR REPLACE VIEW nama AS SELECT …", arti: "Mengganti query view. Kolom lama harus tetap, kolom baru hanya di akhir." },
    { bentuk: "CREATE VIEW nama AS SELECT … WHERE syarat\nWITH [LOCAL | CASCADED] CHECK OPTION", arti: "Menolak baris yang lewat view tidak memenuhi syarat view." },
    { bentuk: "DROP VIEW [IF EXISTS] nama [, …] [CASCADE | RESTRICT]", arti: "Membuang view. CASCADE ikut membuang yang bergantung. RESTRICT (bawaan) menolak." },
    { kelompok: "Materialized view", bentuk: "CREATE MATERIALIZED VIEW nama AS SELECT …\n[WITH NO DATA]", arti: "Menyimpan hasil query. Isinya tidak ikut berubah sendiri." },
    { bentuk: "REFRESH MATERIALIZED VIEW nama [WITH [NO] DATA]", arti: "Mengisi ulang seluruh isinya. WITH NO DATA mengosongkannya." },
    { bentuk: "REFRESH MATERIALIZED VIEW CONCURRENTLY nama", arti: "Mengisi ulang tanpa menahan pembaca. Butuh isi dan index unik pada kolomnya." },
    { bentuk: "DROP MATERIALIZED VIEW [IF EXISTS] nama [CASCADE]", arti: "Membuang materialized view. DROP VIEW tidak bisa dipakai untuk ini." },
    { kelompok: "Index", bentuk: "CREATE INDEX nama ON tabel (kolom)", arti: "Index B-tree. Selama dibuat, penulisan ke tabel ditahan." },
    { bentuk: "CREATE INDEX nama ON tabel (kolom1, kolom2)", arti: "Index komposit. Urutan kolom menentukan syarat mana yang tertolong." },
    { bentuk: "CREATE INDEX nama ON tabel (lower(kolom))", arti: "Index pada ekspresi. WHERE harus memakai ekspresi yang sama." },
    { bentuk: "CREATE INDEX nama ON tabel (kolom text_pattern_ops)", arti: "Untuk LIKE berawalan tetap kalau urutan teks database bukan C." },
    { bentuk: "CREATE UNIQUE INDEX nama ON tabel (kolom) [NULLS NOT DISTINCT]", arti: "Mempercepat pencarian sekaligus menolak nilai kembar." },
    { bentuk: "CREATE UNIQUE INDEX nama ON tabel (kolom) WHERE syarat", arti: "Index parsial: hanya baris yang lolos syarat yang dijaga dan disimpan." },
    { bentuk: "CREATE INDEX CONCURRENTLY nama ON tabel (kolom)", arti: "Tidak menahan penulisan. Tidak bisa di dalam transaksi.", lain: true },
    { bentuk: "DROP INDEX [CONCURRENTLY] [IF EXISTS] nama", arti: "Membuang index. Index milik constraint dibuang lewat ALTER TABLE.", lain: true },
    { kelompok: "Membaca rencana dan statistik", bentuk: "EXPLAIN SELECT …", arti: "Menampilkan rencana tanpa menjalankan query. Angkanya perkiraan." },
    { bentuk: "EXPLAIN ANALYZE SELECT …", arti: "Menjalankan query dan menampilkan angka nyata. Pada UPDATE atau DELETE, data sungguh berubah." },
    { bentuk: "ANALYZE tabel", arti: "Memperbarui statistik tabel yang dipakai planner." },
    { bentuk: "SELECT indexname, indexdef FROM pg_indexes WHERE tablename = 'tabel'", arti: "Daftar index milik satu tabel." },
    { bentuk: "SELECT viewname, definition FROM pg_views WHERE schemaname = 'skema'", arti: "Daftar view beserta query-nya." },
    { bentuk: "SELECT attname, n_distinct, most_common_vals, most_common_freqs\nFROM pg_stats WHERE tablename = 'tabel'", arti: "Melihat statistik per kolom." },
    { kelompok: "SQL Server", bentuk: "CREATE OR ALTER VIEW nama AS SELECT …", arti: "Membuat atau mengganti view.", lain: true },
    { bentuk: "CREATE INDEX nama ON tabel (kolom) WITH (ONLINE = ON)", arti: "Membangun index tanpa menahan penulisan. Tidak ada di semua edisi.", lain: true },
  ],
  tsql: [
    { pg: "create view laporan.v as select …", tsql: "create view laporan.v as select …", note: "Di SQL Server, CREATE VIEW harus menjadi perintah pertama dalam satu <i>batch</i> (kelompok perintah yang dikirim sekaligus; pisahkan dengan GO). ORDER BY tidak boleh ada di dalam view kecuali bersama TOP." },
    { pg: "create or replace view laporan.v as …", tsql: "create or alter view laporan.v as …", note: "CREATE OR ALTER tersedia sejak SQL Server 2016 SP1. Di PostgreSQL, CREATE OR REPLACE hanya boleh menambah kolom di akhir." },
    { pg: "drop view if exists laporan.v", tsql: "drop view if exists laporan.v", note: "IF EXISTS tersedia sejak SQL Server 2016. SQL Server tidak menolak walaupun view itu dipakai view lain, dan tidak mengenal CASCADE. View yang memakainya baru error saat dibuka, jadi cari pemakainya dulu. Pengecualiannya kalau view pemakai dibuat WITH SCHEMABINDING." },
    { pg: "create materialized view laporan.m as select …", tsql: "create view laporan.m with schemabinding as select …, count_big(*) as n … group by …;\ncreate unique clustered index ix_m on laporan.m (…);", note: "Di SQL Server, materialized view dibuat sebagai <i>indexed view</i> (dokumentasi SQL Server menyebut indexed view sebagai materialized view): view WITH SCHEMABINDING yang diberi unique clustered index, sehingga hasilnya disimpan. Syaratnya banyak, antara lain nama tabel dua bagian (skema.tabel) dan COUNT_BIG(*) kalau ada GROUP BY. Indexed view ikut diperbarui otomatis setiap kali tabel asalnya berubah, sehingga perubahan data bisa jauh lebih lambat. Di edisi Standard, query harus memakai petunjuk WITH (NOEXPAND) untuk membaca indexed view secara langsung." },
    { pg: "refresh materialized view laporan.m", tsql: "(tidak ada)", note: "Tidak diperlukan, karena indexed view diperbarui otomatis bersama tabel asalnya." },
    { pg: "create index ix on t (kolom)", tsql: "create [nonclustered] index ix on t (kolom)", note: "Tanpa kata CLUSTERED, SQL Server membuat <i>nonclustered index</i>: struktur terpisah dengan penunjuk ke baris tabel, seperti index PostgreSQL di bab ini. <i>Clustered index</i> menentukan urutan penyimpanan baris tabel itu sendiri, jadi hanya boleh satu per tabel. Tabel tanpa clustered index disebut <i>heap</i>." },
    { pg: "primary key, unique", tsql: "primary key, unique", note: "PRIMARY KEY otomatis membuat clustered index, kecuali tabel sudah punya clustered index (maka dibuat nonclustered). UNIQUE otomatis membuat nonclustered index, dan hanya menerima satu baris NULL. Kalau banyak baris boleh kosong, pakai unique index dengan <code>where kolom is not null</code>." },
    { pg: "create index … (lower(email))", tsql: "alter table t add email_lower as lower(email);\ncreate index ix on t (email_lower);", note: "Tata bahasa CREATE INDEX di SQL Server hanya menerima nama kolom, bukan ekspresi; buat dulu <i>computed column</i> (kolom hitungan) lalu index kolom itu. Perbandingan teks di SQL Server biasanya sudah tidak membedakan huruf besar/kecil (tergantung collation, lihat <a href=\"#sql-02\">bab 2</a>), jadi LOWER sering tidak diperlukan." },
    { pg: "explain select …", tsql: "Query → Display Estimated Execution Plan (SSMS), atau set showplan_xml on", note: "Query tidak dijalankan. Rencana tampil sebagai gambar di tab Execution Plan. Nama langkahnya berbeda: Table Scan (heap) atau Clustered Index Scan untuk membaca seluruh tabel, Index Seek atau Clustered Index Seek untuk mencari lewat index, Key Lookup atau RID Lookup untuk mengambil baris tabel." },
    { pg: "explain analyze select …", tsql: "Query → Include Actual Execution Plan (SSMS), atau set statistics xml on", note: "Query dijalankan, lalu rencana nyata ditampilkan setelah selesai." },
    { pg: "Buffers dan Execution Time di EXPLAIN ANALYZE", tsql: "set statistics io on; set statistics time on;", note: "STATISTICS IO menampilkan <i>logical reads</i> (halaman dibaca dari memori) dan <i>physical reads</i> (dari disk) per tabel. STATISTICS TIME menampilkan milidetik untuk parse, compile, dan eksekusi." },
    { pg: "analyze t", tsql: "update statistics t", note: "SQL Server memperbarui statistik secara otomatis sesuai kebutuhan; UPDATE STATISTICS atau sp_updatestats dipakai kalau perlu lebih sering." },
    { pg: "select * from pg_indexes where tablename = 't'", tsql: "exec sp_helpindex 't'", note: "Keduanya menampilkan daftar index milik satu tabel." },
  ],
  summary: [
    "View atas satu tabel tanpa pengelompokan bisa diubah. <code>WITH CHECK OPTION</code> mencegah baris keluar dari view.",
    "Index unik menolak nilai kembar. Bisa pada ekspresi, dan bisa parsial dengan <code>WHERE</code>.",
    "<code>CREATE INDEX CONCURRENTLY</code> tidak menahan penulisan, tetapi tidak bisa di dalam transaksi dan bisa meninggalkan index INVALID.",
    "View adalah query bernama yang dijalankan ulang setiap kali dipakai; view tidak menyimpan data, jadi selalu terbaru.",
    "<code>CREATE OR REPLACE VIEW</code> hanya boleh menambah kolom di akhir; untuk perubahan lain, <code>DROP VIEW</code> lalu buat lagi.",
    "Materialized view menyimpan hasil query. Cepat dibaca, tetapi isinya tertinggal sampai dijalankan <code>REFRESH MATERIALIZED VIEW</code>.",
    "<code>EXPLAIN</code> menampilkan rencana eksekusi tanpa menjalankan query; cost dan rows adalah perkiraan, cost bukan milidetik.",
    "<code>EXPLAIN ANALYZE</code> menjalankan query dan menampilkan waktu nyata, baris nyata, dan halaman yang dibaca (Buffers).",
    "Index B-tree mempercepat pencarian dengan <code>=</code>, rentang, IN, IS NULL, dan LIKE berawalan tetap. PRIMARY KEY dan UNIQUE otomatis membuat index.",
    "Planner memakai index kalau syaratnya selektif. Syarat yang meloloskan sebagian besar baris lebih murah dikerjakan dengan Seq Scan.",
    "Jangan bungkus kolom ber-index dengan fungsi di WHERE. Tulis ulang sebagai rentang, atau buat index pada ekspresinya.",
    "Index komposit paling berguna kalau WHERE membatasi kolom paling kiri.",
    "Setiap index memperlambat INSERT dan UPDATE serta memakan ruang. Jalankan <code>ANALYZE</code> setelah memuat banyak data.",
  ],
  drills,
};
