// Bab 19 (bagian lanjutan): partisi, index penutup dan jenis index lain, cara join, parameter sniffing, VACUUM, mencari query lambat, dan menghapus data lama.
import { drills, DASAR, PARTISI, JOINAN } from "./soal/sql-19.js";

const SIAP_DASAR = "tabel <code>latihan.penjualan_lama</code> (200.000 baris)";
const SIAP_PARTISI = "<code>latihan.penjualan</code> (34 partisi bulanan) dan <code>latihan.penjualan_lama</code>";

const LAPORAN_LAMA = `explain (analyze, buffers)
select sum(amount)
from latihan.penjualan_lama
where sold_at >= '2025-09-01' and sold_at < '2025-10-01';`;

const LAPORAN_PARTISI = `explain (analyze, buffers)
select sum(amount)
from latihan.penjualan
where sold_at >= '2025-09-01' and sold_at < '2025-10-01';`;

const DUA_LACI = `create schema latihan;
create table latihan.kiriman (id int, tanggal date not null)
  partition by range (tanggal);

create table latihan.kiriman_2025_09 partition of latihan.kiriman
  for values from ('2025-09-01') to ('2025-10-01');
create table latihan.kiriman_2025_10 partition of latihan.kiriman
  for values from ('2025-10-01') to ('2025-11-01');`;

export default {
  id: "sql-19",
  part: "lanjut",
  title: "Tabel besar: partisi, index penutup, dan query lambat",
  topik: "partisi, partition pruning, INCLUDE, BRIN, GIN, cara join, VACUUM, pg_stat_statements, Query Store",
  lead: "Laporan satu bulan ternyata membaca data tiga tahun. Di bab ini kamu membelah tabel besar menjadi potongan yang bisa dilewati, memilih index yang pas, membaca cara database menggabungkan tabel, dan mencari query lambat dari gejala sampai bukti perbaikannya.",
  minutes: 190,
  goals: [
    "Membuat tabel berpartisi menurut rentang, daftar, atau hash dengan <code>PARTITION BY</code> dan <code>PARTITION OF</code>, lalu membuktikan partition pruning lewat <code>EXPLAIN</code>.",
    "Membuat index penutup dengan <code>INCLUDE</code>, index sebagian, index pada ekspresi, BRIN, dan GIN, dan memilih yang cocok.",
    "Membaca rencana yang memakai nested loop, hash join, dan merge join, serta mengaitkannya dengan jumlah baris.",
    "Menjelaskan parameter sniffing, peran statistik, dan kapan memakai <code>VACUUM</code> dan <code>REINDEX</code>.",
    "Mencari query lambat dengan <code>pg_stat_statements</code> atau Query Store dan membuktikan perbaikannya.",
    "Menghapus data lama tanpa mengunci tabel lama-lama, dengan melepas partisi atau menghapus bertahap.",
    "Menyebut padanannya di SQL Server: clustered index, heap, partition function dan scheme, SWITCH, columnstore, filtered index.",
  ],
  terms: [
    { term: "partisi tabel", def: "Potongan sebuah tabel besar yang secara fisik terpisah, tetapi dibaca sebagai satu tabel. Berbeda dengan partisi pada window function, yang hanya kelompok baris untuk hitungan." },
    { term: "tabel induk", def: "Tabel berpartisi yang kamu query. Ia tidak menyimpan baris sendiri; barisnya ada di partisi-partisinya." },
    { term: "kunci partisi", def: "Kolom yang menentukan ke partisi mana sebuah baris masuk, misalnya tanggal penjualan." },
    { term: "partition pruning", def: "Database melewati partisi yang dari batasnya pasti tidak memuat baris yang dicari." },
    { term: "index penutup", def: "Index yang memuat semua kolom yang dibutuhkan sebuah query, sehingga tabel tidak perlu dibaca. Disebut juga covering index." },
    { term: "index sebagian", def: "Index yang hanya memuat baris yang memenuhi syarat WHERE-nya (partial index)." },
    { term: "BRIN", def: "Index yang hanya menyimpan ringkasan (nilai terkecil dan terbesar) untuk setiap kelompok halaman tabel." },
    { term: "GIN", def: "Index untuk nilai yang berisi banyak elemen, misalnya larik atau jsonb: tiap elemen menunjuk baris yang memuatnya." },
    { term: "nested loop", def: "Cara join: untuk setiap baris sisi luar, cari pasangannya di sisi dalam." },
    { term: "hash join", def: "Cara join: satu sisi disusun menjadi tabel pencari di memori, lalu sisi lain dicocokkan." },
    { term: "merge join", def: "Cara join: dua sisi yang terurut menurut kunci disisir bersamaan." },
    { term: "parameter sniffing", def: "Database menyusun rencana dengan melihat nilai parameter saat rencana dibuat, lalu memakai rencana itu juga untuk nilai lain." },
    { term: "bloat", def: "Ruang tabel atau index yang membengkak karena berisi baris mati atau ruang kosong." },
    { term: "heap", def: "Di SQL Server: tabel tanpa clustered index. Di PostgreSQL kata ini dipakai untuk berkas tabel tempat baris disimpan." },
  ],
  introduces: ["PARTITION BY RANGE", "PARTITION BY LIST", "PARTITION BY HASH", "PARTITION OF", "INCLUDE", "VACUUM"],
  sections: [
    {
      title: "Laporan September ikut membaca tiga tahun",
      topik: "EXPLAIN (ANALYZE, BUFFERS)",
      isi: [
        `<p>Pesan ini masuk ke kanal tim data:</p>
<blockquote class="tiket" lang="en"><b>Finance team, chat</b><p>The September sales report takes forever, and it only needs one month. Can you find out why it reads everything?</p></blockquote>
<p>Isinya: laporan penjualan September lama sekali, padahal yang dibutuhkan hanya satu bulan, dan kamu diminta mencari kenapa semuanya ikut dibaca. <i>Only needs one month</i> adalah kuncinya: database diduga bekerja jauh lebih banyak daripada yang diminta. Sebelum menebak, ukur.</p>
<p>Tabel contoh bab ini <code>latihan.penjualan_lama</code>: 200.000 penjualan buatan (bukan data TokoKita) dari Januari 2023 sampai 31 Oktober 2025. Kamu sudah kenal <code>EXPLAIN</code> dari <a href="#sql-13">bab view dan index</a>. Bentuk dengan kurung <code>explain (analyze, buffers)</code> menjalankan query dan mencatat <b>halaman</b> (blok 8 kB tempat baris disimpan) yang disentuh:</p>`,
        { sql: LAPORAN_LAMA, setup: DASAR, siap: SIAP_DASAR, note: "Lihat <code>Rows Removed by Filter</code> dan <code>Buffers</code>. Angka waktunya berubah setiap dijalankan." },
        `<p>Database membaca semua 200.000 baris, membuang lebih dari 194.000, dan hanya memakai sekitar 5.800 baris September. <code>shared hit</code> berarti halaman ditemukan di memori PostgreSQL, <code>read</code> berarti diambil dari penyimpanan. Angka <code>Buffers</code> lebih stabil daripada waktu, jadi itu yang kita pakai untuk membandingkan sebelum dan sesudah.</p>`,
      ],
      cek: {
        q: "Rencana menunjukkan <code>Rows Removed by Filter: 194202</code> dengan 5.798 baris hasil. Apa artinya?",
        opsi: [
          { t: "Sebagian besar baris dibaca lalu dibuang", benar: true, kenapa: "Filter dijalankan sesudah baris dibaca, jadi pekerjaan membaca tetap terjadi." },
          { t: "Baris itu dihapus dari tabel", kenapa: "EXPLAIN hanya membaca. Tidak ada baris yang dihapus." },
          { t: "Index sudah membuang baris itu lebih dulu", kenapa: "Kalau index yang menyaring, rencananya menunjukkan Index Cond, bukan Filter." },
        ],
      },
      latihan: ["sql-19-21"],
    },
    {
      title: "Bagaimana kalau tabelnya dipotong per bulan?",
      topik: "PARTITION BY RANGE, PARTITION OF",
      isi: [
        `<p>Bayangkan arsip nota yang disimpan dalam satu lemari tanpa sekat. Mencari nota September berarti membuka semua tumpukan. Kalau setiap bulan punya laci sendiri, kamu cukup membuka satu.</p>
<p>Di database, lacinya disebut <b>partisi tabel</b>. Kamu membuat satu <b>tabel induk</b> dengan <code>PARTITION BY RANGE (kolom)</code>, lalu partisinya dengan <code>PARTITION OF</code> beserta batasnya. Kolom yang menentukan laci disebut <b>kunci partisi</b>. Ini bukan <code>PARTITION BY</code> di window function: di sana hanya pengelompokan untuk hitungan, di sini penyimpanan yang benar-benar dipisah.</p>`,
        { sql: `${DUA_LACI}

insert into latihan.kiriman values
  (1, '2025-09-30'), (2, '2025-10-01'), (3, '2025-10-31');

select tableoid::regclass::text as partisi, id, tanggal
from latihan.kiriman
order by id;`, note: "<code>tableoid::regclass</code> menunjukkan di partisi mana tiap baris berada. Kamu menyisipkan ke induk, database yang memilihkan." },
        `<p>Batas bawah (<code>from</code>) ikut masuk, batas atas (<code>to</code>) tidak. Karena itu 1 Oktober masuk partisi Oktober, dan tidak ada baris yang bisa masuk dua partisi. Tanggal yang tidak punya laci ditolak:</p>`,
        { sql: `insert into latihan.kiriman values (4, '2025-11-01');`, setup: DUA_LACI, siap: "tabel <code>latihan.kiriman</code> dengan partisi September dan Oktober", galat: "23514", note: "Di kerja nyata, partisi bulan berikutnya dibuat sebelum bulan itu datang, biasanya oleh program terjadwal. Kalau lupa, muatan data gagal tepat pada tanggal 1." },
        `<p>Partisi adalah tabel biasa: bisa di-SELECT, punya index sendiri, dan bisa dibuang sendiri. Index yang dibuat di induk otomatis dibuat juga di setiap partisi.</p>`,
      ],
      cek: {
        q: "Partisi September dibuat <code>from ('2025-09-01') to ('2025-10-01')</code>. Baris tanggal 1 Oktober masuk ke mana?",
        opsi: [
          { t: "Ke partisi Oktober, bukan September", benar: true, kenapa: "Batas atas tidak ikut, sehingga 1 Oktober adalah batas bawah Oktober." },
          { t: "Ke partisi September", kenapa: "Itu berlaku kalau batas atas ikut masuk. Di PostgreSQL batas atas tidak termasuk." },
          { t: "Ke keduanya sekaligus", kenapa: "Partisi tidak boleh tumpang tindih, jadi satu baris hanya punya satu tempat." },
        ],
      },
      latihan: ["sql-19-02"],
    },
    {
      title: "Apakah sekarang hanya September yang dibaca?",
      topik: "partition pruning",
      isi: [
        `<p>Sekarang data yang sama dimasukkan ke tabel berpartisi <code>latihan.penjualan</code>: 34 partisi, dari <code>penjualan_2023_01</code> sampai <code>penjualan_2025_10</code>. Query-nya tidak berubah sedikit pun selain nama tabel:</p>`,
        { judul: "Laporan yang sama, dua cara menyimpan", banding: [
          { nama: "Tabel biasa", sql: LAPORAN_LAMA, setup: PARTISI, siap: SIAP_PARTISI, t: "<p>Satu tabel: seluruh halaman dibaca.</p>" },
          { nama: "Tabel berpartisi", sql: LAPORAN_PARTISI, setup: PARTISI, siap: SIAP_PARTISI, t: "<p>Hanya <code>penjualan_2025_09</code> yang muncul di rencana.</p>" },
        ] },
        `<p>Bandingkan <code>Buffers</code>: ribuan halaman pada tabel biasa menjadi puluhan pada tabel berpartisi. Database membaca batas setiap partisi, melihat bahwa 33 di antaranya pasti tidak memuat September, lalu melewatinya sama sekali. Ini disebut <b>partition pruning</b> (memangkas partisi).</p>
<p>Pruning bekerja dari batas partisi, bukan dari index. Ia bisa terjadi saat rencana disusun, atau saat query dijalankan kalau nilai pembanding baru diketahui saat itu (misalnya parameter atau baris dari tabel lain dalam join). Bisa dimatikan dengan pengaturan <code>enable_partition_pruning</code>, yang bawaannya menyala.</p>
<p>Kapan partisi layak? Dokumentasi PostgreSQL memberi patokan: ketika tabel lebih besar daripada memori fisik server. Tabel 200.000 baris di sini sengaja kecil supaya cepat. Di server sungguhan, angka jutaan sampai miliaran yang membuat beda terasa.</p>`,
      ],
      cek: {
        q: "Tabel dipartisi per bulan menurut <code>sold_at</code>. Laporan meminta Januari sampai Maret 2025. Berapa partisi yang dibaca?",
        opsi: [
          { t: "Tiga partisi", benar: true, kenapa: "Batas Januari, Februari, dan Maret berpotongan dengan rentang yang diminta, sisanya dipangkas." },
          { t: "Satu partisi gabungan", kenapa: "Partisi tidak digabung otomatis. Tiap bulan tetap satu partisi." },
          { t: "Semua 34 partisi", kenapa: "Batas partisi sudah cukup untuk membuang yang lain, asalkan syaratnya pada kunci partisi." },
        ],
      },
      latihan: ["sql-19-01", "sql-19-05"],
    },
    {
      title: "Kenapa kadang semua partisi tetap dibaca?",
      topik: "partition pruning, kunci partisi",
      isi: [
        `<p>Rekanmu menulis syarat bulan dengan <code>date_trunc</code>, yang kelihatannya sama saja. Lihat rencananya:</p>`,
        { sql: `explain
select sum(amount)
from latihan.penjualan
where date_trunc('month', sold_at) = '2025-09-01';`, setup: PARTISI, siap: SIAP_PARTISI, note: "Yang tampil hanya beberapa baris pertama dari rencana yang panjang: ada satu <code>Seq Scan</code> untuk setiap partisi, 34 buah." },
        `<p>Kolom kunci dibungkus fungsi, sehingga database tidak bisa membandingkan hasilnya dengan batas partisi. Ini aturan <b>SARGable</b> yang sama dari bab index. Tulis sebagai rentang pada kolomnya.</p>
<p>Hal yang sama terjadi kalau syaratnya pada kolom lain. <code>where customer_id = 42</code> tidak menyebut tanggal, jadi 34 partisi harus diperiksa satu per satu. Partisi menolong query yang menyaring kunci partisinya. Untuk query lain, ia hanya menambah jumlah benda yang harus dibuka.</p>
<h3>Primary key harus memuat kunci partisi</h3>
<p>Ini sering mengejutkan orang. Keunikan hanya bisa dijaga per partisi, jadi database menolak <code>primary key</code> yang tidak memuat kunci partisi:</p>`,
        { sql: `create schema latihan;
create table latihan.p (sale_id int, sold_at date not null, primary key (sale_id))
  partition by range (sold_at);`, galat: "0A000", note: "Perbaikannya <code>primary key (sale_id, sold_at)</code>. Akibatnya database tidak lagi menjamin <code>sale_id</code> unik di seluruh tabel." },
        `<p>Itu biaya nyata partisi: kunci unik berubah, ada puluhan objek yang harus dirawat, dan partisi masa depan harus disiapkan. Jumlah partisi yang terlalu banyak juga membebani penyusunan rencana. Menurut dokumentasi, perencana PostgreSQL menangani beberapa ribu partisi dengan cukup baik kalau pruning menyisakan sedikit, tetapi informasi setiap partisi dimuat ke memori tiap koneksi.</p>`,
      ],
      cek: {
        q: "Laporan paling sering dipakai menyaring <code>customer_id</code> saja. Apakah partisi per bulan menurut <code>sold_at</code> membantu laporan itu?",
        opsi: [
          { t: "Tidak, semua partisi tetap diperiksa", benar: true, kenapa: "Pruning butuh syarat pada kunci partisi. Index pada customer_id yang lebih menolong." },
          { t: "Ya, karena tabelnya jadi lebih kecil", kenapa: "Totalnya sama, hanya terbagi. Semua potongan tetap harus dibuka." },
          { t: "Ya, database memilih partisi dari customer_id", kenapa: "Batas partisi hanya tentang tanggal, jadi tidak ada petunjuk dari nomor pelanggan." },
        ],
      },
      latihan: ["sql-19-03"],
    },
    {
      title: "Potongan menurut wilayah, atau disebar rata?",
      topik: "PARTITION BY LIST, PARTITION BY HASH",
      isi: [
        `<p>Tidak semua tabel dibagi menurut tanggal. Data toko bisa dibagi menurut channel yang daftarnya sudah diketahui. Itu <b>LIST</b>: setiap partisi menyebut nilainya.</p>`,
        { sql: `create schema latihan;
create table latihan.pesan (id int, channel text not null)
  partition by list (channel);
create table latihan.pesan_web partition of latihan.pesan for values in ('web');
create table latihan.pesan_hp partition of latihan.pesan for values in ('android', 'ios');
create table latihan.pesan_lain partition of latihan.pesan default;

insert into latihan.pesan values (1,'web'), (2,'ios'), (3,'telepon');

select tableoid::regclass::text as partisi, id, channel
from latihan.pesan order by id;`, note: "<code>default</code> menampung nilai yang tidak disebut partisi lain, sehingga <code>telepon</code> tidak ditolak." },
        `<p><b>HASH</b> membagi baris menurut sisa bagi dari hasil hitungan atas kuncinya. Tujuannya menyebar beban sama rata, bukan memberi arti bisnis:</p>`,
        { sql: `create schema latihan;
create table latihan.akun (customer_id int not null)
  partition by hash (customer_id);
create table latihan.akun_0 partition of latihan.akun for values with (modulus 4, remainder 0);
create table latihan.akun_1 partition of latihan.akun for values with (modulus 4, remainder 1);
create table latihan.akun_2 partition of latihan.akun for values with (modulus 4, remainder 2);
create table latihan.akun_3 partition of latihan.akun for values with (modulus 4, remainder 3);

insert into latihan.akun select generate_series(1, 1000);

select tableoid::regclass::text as partisi, count(*) as jumlah
from latihan.akun group by 1 order by 1;`, note: "Jumlahnya berdekatan, tetapi tidak persis sama." },
        `<div class="tw"><table class="t"><tr><th>Cara</th><th>Cocok kalau</th><th>Hati-hati</th></tr>
<tr><td>RANGE</td><td>disaring menurut tanggal, data lama dibuang berkala</td><td>partisi depan harus disiapkan</td></tr>
<tr><td>LIST</td><td>nilai tetap dan sedikit: wilayah, channel</td><td>nilai baru gagal dimuat tanpa default</td></tr>
<tr><td>HASH</td><td>tidak ada rentang alami, ingin beban rata</td><td>tidak membantu rentang tanggal</td></tr></table></div>
<p>Partisi default punya harga: menambah partisi baru memaksa database memeriksa partisi default dengan lock yang ketat, kecuali sudah ada aturan CHECK yang membuktikan barisnya tidak termasuk rentang baru.</p>`,
      ],
      cek: {
        q: "Tabel dipartisi LIST menurut channel tanpa partisi default, lalu muncul channel baru <code>marketplace</code>. Apa yang terjadi saat datanya dimuat?",
        opsi: [
          { t: "Sisipannya ditolak dengan error", benar: true, kenapa: "Tidak ada partisi untuk nilai itu dan tidak ada default, sama seperti tanggal tanpa laci." },
          { t: "Barisnya masuk ke partisi web", kenapa: "Database tidak pernah menebak partisi yang mirip." },
          { t: "Database membuat partisi baru sendiri", kenapa: "PostgreSQL tidak membuat partisi otomatis. Itu tugasmu atau program terjadwal." },
        ],
      },
      latihan: ["sql-19-04"],
    },
    {
      title: "Bisakah query dijawab tanpa membuka tabel?",
      topik: "covering index, INCLUDE",
      isi: [
        `<p>Layanan pelanggan hanya ingin tanggal dan ongkir pesanan satu pelanggan. Index pada <code>customer_id</code> sudah membantu menemukan barisnya, tetapi database tetap membuka halaman tabel untuk mengambil kedua kolom itu.</p>
<p>Kalau index sendiri membawa kolom itu, tabel tidak perlu disentuh. Itulah <b>index penutup</b> (covering index). <code>INCLUDE</code> menambahkan kolom yang hanya diangkut, tidak ikut menentukan urutan:</p>`,
        { judul: "Satu pelanggan, dua index", banding: [
          { nama: "Index biasa", sql: `create index orders_cust_idx on app.orders (customer_id);

explain (analyze, buffers)
select order_ts, shipping_fee from app.orders where customer_id = 151;`, t: "<p><code>Heap Blocks</code> menunjukkan halaman tabel yang tetap dibuka.</p>" },
          { nama: "Dengan INCLUDE", sql: `create index orders_cust_cov_idx on app.orders (customer_id)
  include (order_ts, shipping_fee);

explain (analyze, buffers)
select order_ts, shipping_fee from app.orders where customer_id = 151;`, t: "<p><code>Index Only Scan</code> dengan <code>Heap Fetches: 0</code>: tabel tidak dibuka sama sekali.</p>" },
        ] },
        `<p><b>Heap Fetches</b> adalah berapa kali database tetap membuka tabel. Ia tidak selalu 0. Database hanya boleh percaya pada index kalau halaman tabelnya sudah ditandai "semua baris di sini terlihat oleh semua orang" di <b>visibility map</b> (peta keterlihatan). Tanda itu dipasang oleh <code>VACUUM</code> (dibahas di bab ini). Tabel yang baru dimuat atau sering berubah membuat Index Only Scan tetap membuka tabel.</p>
<p>Jangan memasukkan semua kolom ke <code>INCLUDE</code>. Index jadi gemuk, dan dokumentasi menyarankan hati-hati terutama untuk kolom lebar. Pakai untuk query yang sering, sedikit kolomnya, pada tabel yang tidak terus berubah. Pada index unik, kolom <code>INCLUDE</code> tidak ikut dijaga keunikannya. Di PostgreSQL, yang mendukungnya hanya index B-tree (jenis yang biasa kamu buat) serta GiST dan SP-GiST (jenis khusus, misalnya untuk lokasi dan rentang), dan isinya harus kolom, bukan ekspresi.</p>`,
      ],
      cek: {
        q: "Rencana menunjukkan <code>Index Only Scan</code> tetapi <code>Heap Fetches: 40</code>. Penjelasan paling masuk akal?",
        opsi: [
          { t: "Halaman tabel belum ditandai di visibility map", benar: true, kenapa: "Database harus membuka tabel untuk memastikan baris itu terlihat. VACUUM memperbarui tandanya." },
          { t: "Kolom yang dipakai tidak ada di index", kenapa: "Kalau ada kolom di luar index, rencananya bukan Index Only Scan sama sekali." },
          { t: "Index-nya rusak dan harus dibuat ulang", kenapa: "Heap Fetches adalah hal normal pada tabel yang belum di-VACUUM, bukan tanda kerusakan." },
        ],
      },
      latihan: ["sql-19-06"],
    },
    {
      title: "Haruskah index memuat semua baris?",
      topik: "partial index, index pada ekspresi",
      isi: [
        `<p>Tim keuangan hanya mengejar penjualan yang dibatalkan, sekitar 2% dari tabel. Index pada semua baris mengurus 98% yang tidak pernah dicari. <b>Index sebagian</b> (partial index) punya <code>WHERE</code> sendiri dan hanya memuat baris yang lolos:</p>`,
        { sql: `create index penjualan_status_idx on latihan.penjualan_lama (status);
create index penjualan_batal_idx on latihan.penjualan_lama (sold_at)
  where status = 'cancelled';

select relname as index_nya,
       pg_size_pretty(pg_relation_size(oid)) as ukuran
from pg_class
where relname in ('penjualan_status_idx', 'penjualan_batal_idx')
order by relname;`, setup: DASAR, siap: SIAP_DASAR, note: "Index sebagian jauh lebih kecil, sehingga lebih murah dirawat saat data masuk." },
        { sql: `create index penjualan_batal_idx on latihan.penjualan_lama (sold_at)
  where status = 'cancelled';

explain
select * from latihan.penjualan_lama
where status = 'cancelled' and sold_at >= '2025-09-01';`, setup: DASAR, siap: SIAP_DASAR, note: "Syarat <code>status</code> tidak muncul di Index Cond karena index-nya sudah menjaminnya." },
        `<p>Syarat query harus membuat database yakin barisnya ada di index. Kalau kamu lupa <code>status = 'cancelled'</code> di query, index ini tidak dipakai. Index sebagian juga pasangan yang baik untuk antrean, misalnya hanya pesanan yang belum diproses.</p>
<h3>Index pada ekspresi</h3>
<p>Kamu sudah melihat <code>lower(email)</code> di bab index: yang disimpan hasil hitungannya, bukan kolomnya. Kegunaannya sama untuk tabel besar. Kalau laporan selalu menyaring per hari dengan <code>sold_at::date</code> dan kamu tidak bisa mengubah query-nya, index-nya dibuat pada ekspresi itu:</p>`,
        { sql: `create index penjualan_hari_idx on latihan.penjualan_lama ((sold_at::date));

explain
select sum(amount) from latihan.penjualan_lama
where sold_at::date = date '2025-09-15';`, setup: DASAR, siap: SIAP_DASAR, note: "Kurung ganda wajib untuk ekspresi. Query harus memakai ekspresi yang persis sama." },
        `<p>Index pada ekspresi dihitung ulang tiap baris masuk atau berubah, jadi lebih mahal dirawat. Ia juga bisa digabung dengan index sebagian, misalnya <code>create index … on akun (lower(email)) where status = 'aktif'</code>.</p>`,
      ],
      cek: {
        q: "Index dibuat <code>on t (sold_at) where status = 'cancelled'</code>. Query mana yang bisa memakainya?",
        opsi: [
          { t: "Yang menyaring cancelled dan sold_at", benar: true, kenapa: "Query menjamin barisnya termasuk yang di-index, dan urutan sold_at menjawab rentangnya." },
          { t: "Yang hanya menyaring sold_at", kenapa: "Query bisa mencakup baris yang tidak ada di index, jadi database tidak bisa memakainya." },
          { t: "Yang menyaring status = 'returned'", kenapa: "Baris returned tidak disimpan di index itu." },
        ],
      },
      latihan: ["sql-19-22"],
    },
    {
      title: "Apa jenis index selain B-tree?",
      topik: "BRIN, GIN",
      isi: [
        `<p>Tabel log bertambah sesuai waktu: baris baru selalu di ujung. Menyimpan satu entri index untuk setiap baris terasa mubazir. <b>BRIN</b> (Block Range Index) hanya menyimpan nilai terkecil dan terbesar untuk setiap kelompok halaman (bawaannya 128 halaman, pengaturan <code>pages_per_range</code>).</p>`,
        { sql: `create index penjualan_brin on latihan.penjualan_lama using brin (sold_at);
create index penjualan_btree on latihan.penjualan_lama (sold_at);

select relname as index_nya,
       pg_size_pretty(pg_relation_size(oid)) as ukuran
from pg_class where relname in ('penjualan_brin', 'penjualan_btree')
order by relname;`, setup: DASAR, siap: SIAP_DASAR, note: "Dua index pada kolom yang sama di tabel yang sama. BRIN jauh lebih kecil, karena menyimpan satu ringkasan per kelompok halaman, sedangkan B-tree menyimpan satu entri per baris." },
        { sql: `create index penjualan_brin on latihan.penjualan_lama using brin (sold_at);

explain (analyze, buffers, costs off, summary off)
select sum(amount) from latihan.penjualan_lama
where sold_at >= '2025-09-01' and sold_at < '2025-10-01';`, setup: DASAR, siap: SIAP_DASAR, note: "<code>costs off</code> dan <code>summary off</code> memendekkan tampilan. <code>lossy</code> dan <code>Rows Removed by Index Recheck</code>: BRIN hanya tahu halaman mana yang mungkin cocok, jadi baris diperiksa ulang." },
        `<p>BRIN hanya berguna kalau nilai kolom sejalan dengan letak baris di tabel. Untuk <code>customer_id</code> yang acak, setiap kelompok halaman memuat hampir semua nomor, sehingga tidak ada yang bisa dilewati. BRIN juga tidak otomatis merangkum halaman baru: itu dikerjakan VACUUM, fungsi <code>brin_summarize_new_values</code>, atau pilihan autosummarize yang bawaannya mati.</p>
<p><b>GIN</b> (Generalized Inverted Index, index terbalik: dari isi menuju baris) untuk nilai yang berisi banyak elemen: larik, <code>jsonb</code> (kolom berisi dokumen JSON), atau teks yang dicari per kata. Ia menyimpan setiap elemen beserta baris yang memuatnya, seperti daftar kata di belakang buku:</p>`,
        { judul: "Mencari satu label di 100.000 baris", banding: [
          { nama: "Tanpa GIN", sql: `explain (analyze, buffers, costs off, summary off)
select count(*) from latihan.produk_tag where tags @> array['tag7'];`, setup: `create schema latihan;
create table latihan.produk_tag as
select g as id, array['tag' || (g % 500), case when g % 2 = 0 then 'baru' else 'lama' end] as tags
from generate_series(1, 100000) as g;
analyze latihan.produk_tag;`, siap: "tabel <code>latihan.produk_tag</code> (100.000 baris, kolom larik tags)", t: "<p><code>@&gt;</code> berarti larik di kiri memuat semua elemen di kanan. Tanpa index, seluruh tabel dibaca.</p>" },
          { nama: "Dengan GIN", sql: `create index on latihan.produk_tag using gin (tags);

explain (analyze, buffers, costs off, summary off)
select count(*) from latihan.produk_tag where tags @> array['tag7'];`, setup: `create schema latihan;
create table latihan.produk_tag as
select g as id, array['tag' || (g % 500), case when g % 2 = 0 then 'baru' else 'lama' end] as tags
from generate_series(1, 100000) as g;
analyze latihan.produk_tag;`, siap: "tabel <code>latihan.produk_tag</code>", t: "<p>Halaman yang disentuh turun banyak.</p>" },
        ] },
        `<p>GIN lebih mahal saat data ditulis. Ia menampung tambahan di daftar tunggu (<code>fastupdate</code>) lalu memindahkannya ke index saat daftar itu terlalu besar atau saat VACUUM. Daftar yang panjang memperlambat pencarian. GIN tidak bisa melakukan Index Only Scan.</p>`,
      ],
      cek: {
        q: "Kamu memasang BRIN pada <code>customer_id</code> yang nilainya tersebar acak di seluruh tabel. Hasilnya?",
        opsi: [
          { t: "Hampir tidak ada halaman yang bisa dilewati", benar: true, kenapa: "Rentang min sampai maks tiap kelompok halaman menutupi hampir semua nilai." },
          { t: "Pencarian menjadi secepat B-tree", kenapa: "BRIN tidak menyimpan letak tiap baris, hanya ringkasan per kelompok halaman." },
          { t: "Database menolak membuat index-nya", kenapa: "Index-nya boleh dibuat, hanya saja tidak berguna untuk data seperti ini." },
        ],
      },
      latihan: ["sql-19-10", "sql-19-11"],
    },
    {
      title: "Dari mana database menebak jumlah baris?",
      topik: "kardinalitas",
      isi: [
        `<p>Setiap rencana dibuat dari tebakan: berapa baris yang akan keluar dari tiap langkah. Tebakan itu yang tertulis sebagai <code>rows=</code>. Jumlah baris atau jumlah nilai berbeda ini sering disebut <b>kardinalitas</b>. (Di pemodelan data, kata yang sama berarti hubungan satu-ke-banyak antar tabel.)</p>
<p>Kolom <code>status</code> punya 3 nilai berbeda, kardinalitasnya rendah. <code>customer_id</code> punya ribuan, kardinalitasnya tinggi. Statistik yang dikumpulkan <code>ANALYZE</code> menyimpannya:</p>`,
        { sql: `select attname as kolom, n_distinct as nilai_berbeda
from pg_stats
where schemaname = 'latihan' and tablename = 'penjualan_lama'
  and attname in ('channel', 'status', 'customer_id', 'sale_id')
order by attname;`, setup: DASAR, siap: SIAP_DASAR, note: "Angka negatif berarti perbandingan terhadap jumlah baris: -1 artinya semua nilai berbeda. Angkanya perkiraan dari contoh baris yang dibaca ANALYZE, jadi bisa meleset sedikit: kalau dihitung dengan <code>COUNT(DISTINCT customer_id)</code>, jumlah sebenarnya 5.000." },
        `<p>Angka kardinalitas tinggi membuat satu nilai hanya cocok dengan sedikit baris, sehingga index berguna. Kardinalitas rendah membuat satu nilai cocok dengan ribuan baris, sehingga sering lebih murah membaca tabel.</p>
<p>Saat tebakan meleset jauh (bandingkan <code>rows=</code> dengan <code>actual rows=</code>), rencana yang dipilih bisa salah. Penyebab biasanya statistik basi sesudah muatan besar, atau dua kolom yang saling berkaitan yang dianggap terpisah. Untuk yang pertama, jalankan <code>ANALYZE</code>. Untuk yang kedua, PostgreSQL punya <code>CREATE STATISTICS</code> (statistik atas beberapa kolom sekaligus), yang dibahas di dokumentasi dan bisa dicoba di laptop.</p>`,
      ],
      cek: {
        q: "Rencana menebak <code>rows=50</code> tetapi nyatanya <code>actual rows=900000</code>, sesudah muatan besar semalam. Langkah pertama?",
        opsi: [
          { t: "Jalankan ANALYZE pada tabelnya", benar: true, kenapa: "Statistik masih menggambarkan keadaan sebelum muatan. Memperbaruinya sering cukup." },
          { t: "Tambah index di semua kolom", kenapa: "Tebakan jumlah baris berasal dari statistik, bukan dari jumlah index." },
          { t: "Restart server database", kenapa: "Restart tidak memperbarui statistik tabel." },
        ],
      },
      latihan: ["sql-19-07"],
    },
    {
      title: "Tiga pelanggan atau semuanya: join yang berbeda",
      topik: "nested loop, hash join",
      isi: [
        `<p>Kamu punya daftar undangan dan buku tamu setebal ribuan halaman. Kalau yang dicari cuma 3 orang, kamu membuka buku tamu per nama lewat daftar di belakang buku. Kalau yang dicari seribuan orang, lebih cepat menulis semua nama undangan di selembar kertas, lalu membaca buku tamu sekali dari awal sambil mencocokkan.</p>
<p>Cara pertama bernama <b>nested loop</b>, cara kedua <b>hash join</b> (kertas pencari itu disebut tabel hash). Database memilih sendiri dari tebakan jumlah barisnya:</p>`,
        { judul: "Tiga pembeli, lalu semuanya", banding: [
          { nama: "3 pembeli", sql: `explain
select p.nama, j.amount
from latihan.pembeli p
join latihan.penjualan_lama j on j.customer_id = p.customer_id
where p.customer_id in (1, 2, 3);`, setup: JOINAN, siap: "tabel pembeli dan penjualan, dengan index pada customer_id", t: "<p><code>Nested Loop</code>: sisi luar (atas) hanya 3 baris, sisi dalam dicari lewat index untuk tiap baris.</p>" },
          { nama: "Semua pembeli", sql: `explain
select p.segmen, sum(j.amount)
from latihan.pembeli p
join latihan.penjualan_lama j on j.customer_id = p.customer_id
group by p.segmen;`, setup: JOINAN, siap: "tabel pembeli dan penjualan, dengan index pada customer_id", t: "<p><code>Hash Join</code>: tabel kecil (pembeli) disusun menjadi tabel hash, lalu 200.000 penjualan dicocokkan sekali jalan.</p>" },
        ] },
        `<p>Baca rencana mulai dari baris yang paling menjorok ke dalam. Nested loop punya dua anak yang menjoroknya sama. Anak pertama adalah <b>sisi luar</b>, dibaca sekali. Anak kedua adalah <b>sisi dalam</b>, diulang untuk setiap baris sisi luar. Di <code>EXPLAIN ANALYZE</code>, <code>loops=</code> menunjukkan berapa kali ia diulang. Pada hash join, anak yang bertanda <code>Hash</code> adalah yang disusun di memori, biasanya sisi yang lebih kecil.</p>
<p>Nested loop jadi bencana kalau database menebak sisi luar berisi 3 baris, padahal 300.000, karena sisi dalam diulang 300.000 kali. Hash join butuh memori (pengaturan <code>work_mem</code>). Kalau tidak muat, ia menumpahkan sebagian ke disk dan melambat.</p>`,
      ],
      cek: {
        q: "Join dipilih sebagai nested loop dengan tebakan 3 baris luar, tetapi nyatanya 300.000. Akibat yang paling mungkin?",
        opsi: [
          { t: "Sisi dalam dicari ratusan ribu kali", benar: true, kenapa: "Nested loop mengulang pencarian untuk setiap baris luar. Statistik yang salah membuat pilihan ini keliru." },
          { t: "Hasil query menjadi salah", kenapa: "Cara join hanya memengaruhi kecepatan, bukan hasilnya." },
          { t: "Database otomatis pindah ke hash join", kenapa: "Rencana disusun sebelum berjalan dan tidak diganti di tengah jalan di PostgreSQL." },
        ],
      },
      latihan: ["sql-19-08"],
    },
    {
      title: "Dua daftar yang sudah terurut",
      topik: "merge join",
      isi: [
        `<p>Dua guru punya daftar nilai, keduanya sudah diurutkan menurut nomor induk. Mereka tidak perlu mencari satu per satu: cukup menyisir keduanya bersamaan, maju di daftar yang nomornya lebih kecil. Itu <b>merge join</b>.</p>
<p>Ia dipilih kalau kedua sisi sudah terurut menurut kunci join (lewat index) atau pengurutan memang perlu:</p>`,
        { sql: `explain
select p.nama, j.amount
from latihan.pembeli p
join latihan.penjualan_lama j on j.customer_id = p.customer_id
order by p.customer_id;`, setup: JOINAN, siap: "tabel pembeli dan penjualan, dengan index pada customer_id", note: "<code>Merge Cond</code> adalah syaratnya. Kedua anaknya dibaca lewat index, jadi tidak perlu langkah <code>Sort</code>." },
        `<div class="tw"><table class="t"><tr><th>Cara</th><th>Gambaran</th><th>Enak kalau</th><th>Lambat kalau</th></tr>
<tr><td>Nested loop</td><td>cari satu per satu</td><td>sisi luar sedikit, sisi dalam ber-index</td><td>sisi luar ternyata besar</td></tr>
<tr><td>Hash join</td><td>tabel pencari di memori</td><td>dua sisi besar, syarat sama dengan (=)</td><td>memori kurang</td></tr>
<tr><td>Merge join</td><td>sisir dua daftar terurut</td><td>data sudah terurut, hasil perlu urut</td><td>harus mengurutkan data besar lebih dulu</td></tr></table></div>
<p>Saat rencana terlihat salah, jangan memaksa cara join dengan pengaturan <code>enable_nestloop</code> dan kawan-kawan di server produksi. Itu alat untuk bereksperimen. Perbaiki sebabnya: statistik, index, atau bentuk query.</p>`,
      ],
      cek: {
        q: "Kedua sisi join punya index pada kunci join dan hasilnya harus terurut menurut kunci itu. Cara mana yang paling diuntungkan?",
        opsi: [
          { t: "Merge join", benar: true, kenapa: "Kedua sisi sudah terurut, jadi tinggal disisir bersama dan urutannya sekalian keluar." },
          { t: "Hash join", kenapa: "Hash tidak menjaga urutan, jadi hasilnya masih perlu diurutkan." },
          { t: "Nested loop tanpa index", kenapa: "Tanpa index sisi dalam dibaca berulang, paling mahal di antara semuanya." },
        ],
      },
      latihan: ["sql-19-09"],
    },
    {
      title: "Query yang sama, cepat untuk satu nilai, lambat untuk nilai lain",
      topik: "parameter sniffing",
      isi: [
        `<p>Aplikasi mengirim query dengan parameter: <code>where status = ?</code>. Supaya tidak menyusun rencana berulang kali, database menyimpan rencananya dan memakainya lagi. Masalahnya muncul saat sebaran nilai timpang: rencana yang bagus untuk status yang langka bisa buruk untuk status yang umum.</p>
<p>Di SQL Server ini disebut <b>parameter sniffing</b> ("mengendus parameter"): rencana disusun melihat nilai yang datang saat itu. PostgreSQL punya pilihan serupa. Pada <code>PREPARE</code> (query bernama dengan parameter <code>$1</code>), lima kali pertama memakai rencana khusus untuk nilai yang diberikan, lalu ia boleh pindah ke rencana umum kalau biayanya tidak jauh berbeda. Pengaturan <code>plan_cache_mode</code> bisa memaksa salah satunya:</p>`,
        { judul: "Rencana umum dan rencana khusus", banding: [
          { nama: "Rencana umum", sql: `set local plan_cache_mode = force_generic_plan;
prepare cari(text) as select * from latihan.a where status = $1;
explain execute cari('cancelled');
deallocate cari;`, setup: `create schema latihan;
create table latihan.a as
select g as id, case when g % 50 = 0 then 'cancelled' else 'completed' end as status
from generate_series(1, 100000) as g;
create index on latihan.a (status);
analyze latihan.a;`, siap: "tabel <code>latihan.a</code>, 100.000 baris, 2% cancelled, dengan index pada status", t: "<p>Database tidak tahu nilainya, jadi menebak rata-rata: 50.000 baris. Kenyataannya 2.000.</p>" },
          { nama: "Rencana khusus", sql: `set local plan_cache_mode = force_custom_plan;
prepare cari(text) as select * from latihan.a where status = $1;
explain execute cari('cancelled');
deallocate cari;`, setup: `create schema latihan;
create table latihan.a as
select g as id, case when g % 50 = 0 then 'cancelled' else 'completed' end as status
from generate_series(1, 100000) as g;
create index on latihan.a (status);
analyze latihan.a;`, siap: "tabel <code>latihan.a</code>", t: "<p>Nilainya diketahui, tebakan sekitar 2.000 baris.</p>" },
        ] },
        `<p>Di SQL Server, obat yang biasa dipakai:</p>
<div class="tw"><table class="t"><tr><th>Pilihan</th><th>Artinya</th></tr>
<tr><td><code>OPTION (RECOMPILE)</code></td><td>Rencana baru tiap eksekusi lalu dibuang. Boros CPU kalau query sangat sering.</td></tr>
<tr><td><code>OPTION (OPTIMIZE FOR (@status = 'completed'))</code></td><td>Rencana disusun seakan nilainya itu; nilai nyata tetap dipakai saat berjalan.</td></tr>
<tr><td><code>OPTION (OPTIMIZE FOR UNKNOWN)</code></td><td>Pakai sebaran rata-rata, abaikan nilai yang diberikan.</td></tr></table></div>
<p>SQL Server 2022 dengan compatibility level 160 punya Parameter Sensitive Plan optimization, yang bisa menyimpan beberapa rencana untuk satu query. Dokumentasinya menyebut hanya syarat kesamaan (<code>=</code>) yang didukung.</p>`,
      ],
      cek: {
        q: "Query berparameter biasanya cepat, tetapi sesekali sangat lambat untuk pelanggan terbesar. Dugaan yang perlu diperiksa?",
        opsi: [
          { t: "Rencana tersimpan tidak cocok untuk nilai besar", benar: true, kenapa: "Rencana disusun untuk nilai lain, lalu dipakai ulang untuk nilai yang sebarannya berbeda." },
          { t: "Index terhapus setiap kali query dijalankan", kenapa: "Query baca tidak menghapus index." },
          { t: "Tabelnya kehabisan baris", kenapa: "Jumlah baris bukan sebabnya; yang perlu dilihat rencana dan sebaran nilai." },
        ],
      },
      latihan: ["sql-19-18"],
    },
    {
      title: "Tabel membesar padahal jumlah barisnya tetap",
      topik: "VACUUM, autovacuum, bloat, REINDEX",
      isi: [
        `<p>Sesudah semua jumlah stok diperbarui sekali, ukuran tabel hampir dua kali lipat. Barisnya tetap 100.000. Kenapa?</p>`,
        { sql: `create schema latihan;
create table latihan.stok as
select g as id, g as jumlah from generate_series(1, 100000) as g;

create table latihan.awal as
select pg_relation_size('latihan.stok') as byte_awal;

update latihan.stok set jumlah = jumlah + 1;

select (select count(*) from latihan.stok) as baris,
       pg_size_pretty(byte_awal) as sebelum,
       pg_size_pretty(pg_relation_size('latihan.stok')) as sesudah
from latihan.awal;`, note: "Jumlah barisnya tetap 100.000, ukuran berkasnya sekitar dua kali lipat." },
        `<p>PostgreSQL tidak menimpa baris di tempat. <code>UPDATE</code> menulis versi baru dan menandai versi lama sebagai mati, supaya transaksi lain yang sedang membaca tetap melihat versi lama. <code>DELETE</code> juga hanya menandai. Ruang yang terisi baris mati dan ruang kosong yang menggembung disebut <b>bloat</b>. Tabel yang bloat membuat Seq Scan membaca lebih banyak halaman untuk baris yang sama, dan memakan disk serta cadangan.</p>
<p>Untuk memeriksanya di server, lihat <code>n_dead_tup</code> (perkiraan jumlah baris mati) di <code>pg_stat_user_tables</code>.</p>
<p><code>VACUUM</code> membersihkan baris mati sehingga ruangnya bisa dipakai lagi, dan memperbarui visibility map. Ia tidak bisa jalan di dalam transaksi, jadi halaman ini tidak bisa menjalankannya. Perintahnya untuk dibaca dan dicoba di laptop:</p>
<pre>vacuum (verbose, analyze) latihan.stok;
vacuum full latihan.stok;</pre>
<p>Dua itu berbeda jauh. VACUUM biasa berjalan sambil tabel tetap dipakai dan umumnya tidak mengecilkan berkas. <code>VACUUM FULL</code> menulis ulang tabel dan mengecilkannya, tetapi memegang lock <code>ACCESS EXCLUSIVE</code> yang menahan semua pembaca dan penulis. Dokumentasi menyarankan VACUUM biasa sesering perlu dan menghindari VACUUM FULL.</p>
<h3>autovacuum</h3>
<p><b>autovacuum</b> adalah proses latar yang menjalankan VACUUM dan ANALYZE sendiri. Bawaannya di PostgreSQL 18 ini: VACUUM dipicu saat baris mati melewati 50 + 20% jumlah baris, dan paling lambat saat mencapai 100 juta baris mati, sebesar apa pun tabelnya. ANALYZE dipicu saat perubahan melewati 50 + 10%. Autovacuum tidak meng-ANALYZE tabel induk partisi, jadi sesudah memuat data jalankan <code>ANALYZE</code> pada induknya sendiri.</p>
<h3>Index juga membengkak</h3>
<p><code>REINDEX</code> membangun ulang index. Bentuk biasa menahan penulisan ke tabel. <code>REINDEX INDEX CONCURRENTLY nama</code> tidak menahan penulisan, tetapi lebih lama dan tidak boleh di dalam transaksi. Kalau gagal, tertinggal index berstatus tidak sah dengan akhiran <code>_ccnew</code>: buang lalu ulangi.</p>`,
      ],
      cek: {
        q: "Tabel 40 GB ternyata 30 GB-nya ruang kosong, dan aplikasi harus tetap melayani. Mana yang kamu hindari di jam sibuk?",
        opsi: [
          { t: "VACUUM FULL pada tabel itu", benar: true, kenapa: "Ia mengunci tabel sepenuhnya selama menulis ulang, sehingga aplikasi tertahan." },
          { t: "VACUUM biasa", kenapa: "Ini aman berjalan bersama aplikasi, hanya tidak mengecilkan berkasnya." },
          { t: "Memeriksa pg_stat_user_tables", kenapa: "Membaca statistik tidak mengunci apa pun yang penting." },
        ],
      },
      latihan: ["sql-19-16"],
    },
    {
      title: "Query mana yang menghabiskan waktu server?",
      topik: "pg_stat_statements, Query Store",
      isi: [
        `<p>Laporan yang dikeluhkan belum tentu yang paling membebani. Query kecil yang jalan sejuta kali sehari bisa lebih mahal daripada laporan sekali sehari. Kamu butuh catatan semua query.</p>
<p>PostgreSQL: ekstensi <b>pg_stat_statements</b>. Halaman ini tidak punya server yang bisa di-restart, jadi ini untuk dibaca. Pasang dengan menambahkannya ke <code>shared_preload_libraries</code> (perlu restart server), pastikan <code>compute_query_id</code> menyala, lalu <code>CREATE EXTENSION pg_stat_statements</code> di database yang ingin dilihat.</p>
<pre>select calls, total_exec_time, mean_exec_time, rows, query
from pg_stat_statements
order by total_exec_time desc
limit 10;</pre>
<p>Waktu dalam milidetik. Urutkan menurut <code>total_exec_time</code> untuk mencari beban total, menurut <code>mean_exec_time</code> untuk mencari yang lambat sekali jalan. Teks query orang lain hanya terlihat oleh superuser atau pemegang role <code>pg_read_all_stats</code> (role: kumpulan hak akses). Kosongkan dengan <code>pg_stat_statements_reset()</code> sebelum mengukur, supaya angkanya bukan campuran sebulan.</p>
<h3>Query Store di SQL Server</h3>
<p><b>Query Store</b> menyimpan riwayat query, beberapa rencana untuk satu query, dan statistik waktunya, sehingga kamu bisa melihat kapan rencananya berubah. Ia aktif secara bawaan pada database baru sejak SQL Server 2022, dan pada Azure SQL Database. Di versi lebih lama aktifkan sendiri:</p>
<pre>alter database namadb set query_store = on (operation_mode = read_write);</pre>
<p>Di SQL Server Management Studio (SSMS, program untuk mengelola SQL Server), folder <i>Query Store</i> menampilkan laporan seperti query paling boros. Kalau sebuah query tiba-tiba lambat karena rencananya berganti, rencana lama yang baik bisa dipaksakan lagi dengan prosedur <code>sp_query_store_force_plan</code>. Itu pertolongan pertama, bukan perbaikan akhir.</p>`,
      ],
      cek: {
        q: "Laporan 30 detik jalan sekali sehari. Query 20 milidetik jalan dua juta kali sehari. Mana yang paling banyak memakai waktu server?",
        opsi: [
          { t: "Query 20 milidetik itu", benar: true, kenapa: "Dua juta kali 20 ms adalah 40.000 detik, jauh di atas 30 detik." },
          { t: "Laporan 30 detik itu", kenapa: "Lama per jalan besar, tetapi hanya sekali. Total waktunya kecil." },
          { t: "Sama, tidak bisa dibandingkan", kenapa: "Bisa: kalikan waktu rata-rata dengan jumlah panggilan." },
        ],
      },
      latihan: ["sql-19-23"],
    },
    {
      title: "Bagaimana SQL Server menyimpan tabel?",
      topik: "clustered index, nonclustered, heap, filtered index, columnstore",
      isi: [
        `<p>Kalau tempat kerjamu memakai SQL Server, kata-katanya berbeda. Intinya pada <b>di mana baris disimpan</b>.</p>
<p><b>Clustered index</b> menyimpan baris tabel itu sendiri, terurut menurut kuncinya. Karena barisnya hanya bisa punya satu urutan, hanya boleh satu per tabel. <b>Nonclustered index</b> adalah struktur terpisah yang menunjuk baris, seperti index PostgreSQL. <b>Heap</b> adalah tabel tanpa clustered index: barisnya tidak punya urutan dan ditunjuk lewat nomor letak (RID). PostgreSQL selalu menyimpan tabel sebagai heap.</p>`,
        `<div class="tw"><table class="t"><tr><th>Di SQL Server</th><th>Contoh</th><th>Gunanya</th></tr>
<tr><td>Clustered index</td><td><code>create clustered index ix on jual (sold_at);</code></td><td>rentang tanggal cepat, tabel tertata</td></tr>
<tr><td>Nonclustered dengan kolom tambahan</td><td><code>create index ix on jual (customer_id) include (amount);</code></td><td>index penutup</td></tr>
<tr><td>Filtered index</td><td><code>create nonclustered index ix on jual (sold_at) where status = 'cancelled';</code></td><td>sama dengan index sebagian</td></tr>
<tr><td>Columnstore</td><td><code>create clustered columnstore index cci on fakta;</code></td><td>analisis atas banyak baris</td></tr></table></div>
<p>Hal yang perlu diingat: <code>PRIMARY KEY</code> di SQL Server membuat clustered index secara bawaan, sedangkan <code>UNIQUE</code> membuat nonclustered. Filtered index hanya boleh memakai perbandingan sederhana (tanpa <code>LIKE</code>), tidak bisa dibuat pada view, dan hanya dipakai kalau syarat query berada di dalam syaratnya.</p>
<p>Heap cocok untuk tabel penampung sementara yang dikosongkan lalu diisi ulang. Untuk tabel yang sering di-update hindari: baris yang membesar ditinggali penunjuk (<i>forwarded record</i>) yang menambah pembacaan.</p>
<h3>Columnstore</h3>
<p><b>Columnstore index</b> menyimpan data per kolom, bukan per baris, dalam kelompok berisi paling banyak 1.048.576 baris (rowgroup) yang dikompres. Query yang menjumlah beberapa kolom atas jutaan baris cukup membaca kolom itu. Dokumentasinya menyebut peningkatan kinerja sampai sekitar 10 kali pada analisis gudang data. Untuk mencari satu atau sedikit baris, index baris biasa (rowstore) lebih baik. Baris yang datang dalam kelompok kecil, di bawah 102.400, ditampung dulu di penampung sementara (deltastore). PostgreSQL bawaan tidak punya columnstore.</p>
<p>Fabric Data Warehouse, produk lain yang juga memakai T-SQL, tidak sama dengan SQL Server. Menurut halaman resminya, <code>PRIMARY KEY</code> dan <code>UNIQUE</code> di sana hanya boleh ditulis dengan <code>NOT ENFORCED</code> (dicatat, tidak dijaga), dan materialized view serta trigger (kode yang jalan otomatis saat data berubah) tidak didukung. Jangan menganggap semua isi bagian ini berlaku di sana.</p>`,
      ],
      cek: {
        q: "Tabel fakta penjualan ratusan juta baris, hampir selalu dijumlah per bulan dan per produk. Penyimpanan mana yang paling wajar dicoba di SQL Server?",
        opsi: [
          { t: "Clustered columnstore index", benar: true, kenapa: "Analisis atas banyak baris dan sedikit kolom adalah kekuatannya, dengan kompresi tinggi." },
          { t: "Heap tanpa index apa pun", kenapa: "Setiap laporan membaca semuanya tanpa kompresi atau penyaringan." },
          { t: "Nonclustered index di tiap kolom", kenapa: "Banyak index memperlambat muatan dan tetap tidak cocok untuk menjumlah jutaan baris." },
        ],
      },
      latihan: ["sql-19-17"],
    },
    {
      title: "Partisi di SQL Server: fungsi, skema, dan SWITCH",
      topik: "partition function, partition scheme, SWITCH",
      isi: [
        `<p>Di SQL Server partisi dirakit dari tiga benda, bukan satu kalimat. <b>Partition function</b> menentukan batas, <b>partition scheme</b> menentukan di filegroup (kumpulan berkas penyimpanan) mana tiap potongan diletakkan, lalu tabel dibuat <i>di atas</i> skema itu.</p>`,
        { lang: "file", filename: "partisi.sql", code: `create partition function pf_bulan (datetime2)
  as range right for values ('2025-09-01', '2025-10-01', '2025-11-01');

create partition scheme ps_bulan
  as partition pf_bulan all to ([primary]);

create table dbo.penjualan (
  sale_id int not null,
  sold_at datetime2 not null,
  amount  decimal(12,2) not null
) on ps_bulan (sold_at);`, note: "Kode T-SQL untuk dibaca. Jalankan di SQL Server Developer Edition atau layanan gratis Azure SQL kalau ingin mencoba." },
        `<p><code>range right</code> berarti nilai batas menjadi awal potongan sebelah kanannya: 1 September masuk potongan September. <code>range left</code> (bawaan) sebaliknya. Tiga batas membuat empat potongan. Satu tabel boleh sampai 15.000 potongan.</p>
<p><b>SWITCH</b> memindahkan satu potongan ke tabel lain hampir seketika karena yang diubah hanya catatan tentang letaknya, bukan barisnya:</p>
<pre>alter table dbo.penjualan switch partition 1 to dbo.penjualan_arsip;</pre>
<p>Syarat yang tertulis di dokumentasi: tabel tujuan ada dan kosong, keduanya di filegroup yang sama, susunan kolomnya sama (nama, urutan, tipe, boleh-tidaknya NULL), dan index-nya selaras dengan tabel. Kalau tabel biasa dimasukkan sebagai potongan, ia harus punya aturan <code>CHECK</code> yang menjamin isinya masuk rentang potongan itu.</p>
<p>Menambah atau menggabung batas memakai <code>alter partition function pf_bulan() split range (…)</code> dan <code>merge range (…)</code>. Dokumentasinya memperingatkan: jangan memecah atau menggabung potongan yang berisi data, karena itu memindahkan baris, menulis banyak log, dan mengunci. Siapkan potongan kosong di kedua ujung.</p>
<div class="tw"><table class="t"><tr><th>PostgreSQL</th><th>SQL Server</th></tr>
<tr><td><code>PARTITION BY RANGE</code></td><td>partition function + scheme</td></tr>
<tr><td><code>DETACH PARTITION</code></td><td><code>SWITCH</code> ke tabel kosong</td></tr>
<tr><td><code>ATTACH PARTITION</code></td><td><code>SWITCH</code> tabel berisi ke potongan kosong</td></tr></table></div>
<p>Padanan lain yang dipakai harian: <code>UPDATE STATISTICS tabel</code> adalah kembaran <code>ANALYZE</code>. SQL Server memperbarui statistik otomatis, tetapi sesudah muatan besar kadang perlu dipaksa, misalnya <code>update statistics dbo.penjualan with fullscan;</code> (membaca semua baris, bukan contoh).</p>`,
      ],
      cek: {
        q: "Kamu mau memindahkan data Januari yang besar ke tabel arsip tanpa memindahkan baris satu per satu. Di SQL Server apa yang dipakai?",
        opsi: [
          { t: "SWITCH partisi ke tabel arsip kosong", benar: true, kenapa: "Hanya catatan tentang letaknya yang berubah, jadi hampir seketika." },
          { t: "INSERT SELECT lalu DELETE", kenapa: "Itu menyalin dan menghapus baris satu per satu, lama dan menulis banyak log." },
          { t: "MERGE RANGE pada partisi Januari", kenapa: "Itu menggabungkan potongan, bukan mengeluarkannya ke tabel lain." },
        ],
      },
      latihan: ["sql-19-24"],
    },
    {
      title: "Urutan kerja saat diminta mempercepat query",
      topik: "urutan kerja query lambat",
      isi: [
        `<p>Laporan September tadi selesai karena urutannya benar, bukan karena tahu trik. Ikuti urutan ini untuk query mana pun:</p>`,
        { judul: "Dari gejala sampai bukti", langkah: [
          { t: "<p><b>Catat gejalanya.</b> Query mana, sejak kapan, seberapa sering, berapa lama, untuk nilai apa. Apakah dulu cepat? Ada perubahan data atau kode?</p>" },
          { t: "<p><b>Cari yang paling mahal.</b> <code>pg_stat_statements</code> atau Query Store menunjukkan apakah query yang dikeluhkan memang sumber bebannya.</p>" },
          { t: "<p><b>Ambil bukti awal.</b> <code>explain (analyze, buffers)</code> dengan nilai yang sama seperti keluhan. Simpan rencananya, <code>Buffers</code>, dan waktunya.</p>" },
          { t: "<p><b>Baca tandanya.</b> <code>rows=</code> jauh dari <code>actual rows=</code> berarti statistik. <code>Rows Removed by Filter</code> besar berarti index atau partisi. Semua partisi disentuh berarti pruning gagal. <code>loops</code> ribuan berarti nested loop yang salah pilih.</p>" },
          { t: "<p><b>Ubah satu hal.</b> Syarat ditulis ulang, <code>ANALYZE</code>, index, atau partisi. Satu hal saja supaya tahu mana yang menolong.</p>" },
          { t: "<p><b>Buktikan.</b> Ulangi langkah 3 dan bandingkan. Jangan lupa memastikan hasil query tidak berubah.</p>" },
          { t: "<p><b>Hitung biayanya dan awasi.</b> Index memperlambat muatan dan memakan tempat. Catat di tiket, lalu periksa lagi seminggu kemudian.</p>" },
        ] },
        `<p>Balasan yang bagus untuk tiket tadi, dalam bahasa Inggris: <i>"The report scanned the whole 3-year table because it wasn't partitioned and had no usable index. With monthly partitions it reads only September; buffers dropped from about 1,850 to about 50 pages. I'll keep an eye on it next week."</i></p>`,
      ],
      cek: {
        q: "Kamu mengubah query, menambah dua index, dan menjalankan ANALYZE sekaligus. Query jadi cepat. Apa masalahnya?",
        opsi: [
          { t: "Tidak tahu perubahan mana yang menolong", benar: true, kenapa: "Index yang tidak perlu tetap tinggal dan membebani penulisan." },
          { t: "Query jadi cepat, jadi tidak ada masalah", kenapa: "Cepat itu bagus, tetapi biaya perubahan yang tidak perlu tetap dibayar." },
          { t: "ANALYZE menghapus data lama", kenapa: "ANALYZE hanya mengumpulkan statistik, tidak menyentuh data." },
        ],
      },
      latihan: ["sql-19-25"],
    },
    {
      title: "Bagaimana membuang data lama tanpa mengunci tabel?",
      topik: "DETACH PARTITION, hapus bertahap",
      isi: [
        `<p>Data Januari 2023 sudah lewat masa simpan. Satu <code>DELETE</code> besar menahan baris-baris itu selama transaksinya berjalan, menulis banyak log, dan meninggalkan baris mati yang harus dibersihkan VACUUM. Ada dua cara yang lebih ramah.</p>
<h3>Kalau tabel berpartisi: lepas lacinya</h3>`,
        { sql: `alter table latihan.penjualan detach partition latihan.penjualan_2023_01;

select count(*) as sisa_di_induk,
       (select count(*) from latihan.penjualan_2023_01) as masih_utuh_di_potongan
from latihan.penjualan;`, setup: PARTISI, siap: SIAP_PARTISI, note: "Datanya tidak terhapus. Partisinya sekarang tabel biasa yang bisa diarsipkan lalu di-<code>DROP TABLE</code>." },
        `<p><b>DETACH PARTITION</b> biasa memegang lock <code>ACCESS EXCLUSIVE</code> pada induk (sebentar, tetapi semua pembaca menunggu). <code>DETACH PARTITION … CONCURRENTLY</code> memakai lock yang lebih ringan. Menurut dokumentasi ia tidak boleh di dalam transaksi dan tidak boleh ada partisi default. <code>DROP TABLE</code> pada sebuah partisi juga mengunci induknya, jadi lepas dulu baru buang.</p>
<p>Untuk memasang partisi yang sudah terisi, pakai <code>ATTACH PARTITION</code>. Beri dulu aturan <code>CHECK</code> yang sama dengan batasnya supaya database tidak perlu memindai seluruh tabel sambil mengunci.</p>
<h3>Kalau tabel biasa: hapus bertahap</h3>
<p><b>Hapus bertahap</b> berarti memecah satu penghapusan raksasa menjadi banyak penghapusan kecil.</p>
<p>Buang sedikit demi sedikit, tiap potongan di transaksinya sendiri, sehingga lock dan log tetap kecil:</p>`,
        { sql: `delete from latihan.penjualan_lama
where sale_id in (
  select sale_id from latihan.penjualan_lama
  where sold_at < '2023-07-01'
  order by sale_id
  limit 5000
);

select count(*) as sisa_yang_harus_dihapus
from latihan.penjualan_lama
where sold_at < '2023-07-01';`, setup: DASAR, siap: SIAP_DASAR, note: "Ulangi sampai DELETE menghapus 0 baris. Di server asli beri jeda sebentar di antara potongan, dan pastikan ada index yang membantu mencari kuncinya." },
        `<p>Dua perintah yang <b>tidak</b> menggantikan ini: <code>TRUNCATE</code> mengosongkan seluruh tabel (atau satu partisi kalau disebut namanya), bukan sebagian; dan <code>delete from tabel</code> sekali jalan untuk ratusan juta baris justru yang mau dihindari.</p>
<p>Di SQL Server, bentuk bertahapnya <code>delete top (5000) from dbo.penjualan where sold_at &lt; '2023-07-01';</code> diulang dalam loop, atau <code>SWITCH</code> kalau tabelnya berpartisi.</p>`,
      ],
      cek: {
        q: "Tabel tanpa partisi berisi 500 juta baris dan separuhnya harus dihapus saat aplikasi berjalan. Pendekatan mana yang paling aman?",
        opsi: [
          { t: "Hapus potongan kecil berulang, commit tiap potongan", benar: true, kenapa: "Lock dan log tetap kecil, dan bisa dihentikan lalu dilanjutkan." },
          { t: "Satu DELETE besar dalam satu transaksi", kenapa: "Lock dan log menumpuk berjam-jam, dan pembatalan di tengah jalan sama lamanya." },
          { t: "TRUNCATE tabelnya", kenapa: "Itu mengosongkan semua baris, termasuk yang harus disimpan." },
        ],
      },
      latihan: ["sql-19-12", "sql-19-13"],
    },
  ],
  perintah: [
    { kelompok: "Partisi", bentuk: "CREATE TABLE induk (…) PARTITION BY RANGE (kolom)", arti: "Tabel berpartisi menurut rentang. Primary key harus memuat kolom itu." },
    { bentuk: "CREATE TABLE anak PARTITION OF induk FOR VALUES FROM (awal) TO (akhir)", arti: "Satu partisi. Batas atas tidak ikut." },
    { bentuk: "CREATE TABLE induk (…) PARTITION BY LIST (kolom)\nCREATE TABLE anak PARTITION OF induk FOR VALUES IN ('a', 'b')", arti: "Partisi menurut daftar nilai." },
    { bentuk: "CREATE TABLE induk (…) PARTITION BY HASH (kolom)\nCREATE TABLE anak PARTITION OF induk FOR VALUES WITH (MODULUS 4, REMAINDER 0)", arti: "Menyebar baris rata. Tidak membantu rentang tanggal." },
    { bentuk: "CREATE TABLE anak PARTITION OF induk DEFAULT", arti: "Penampung nilai yang tidak punya partisi." },
    { bentuk: "ALTER TABLE induk DETACH PARTITION anak [CONCURRENTLY]", arti: "Melepas partisi menjadi tabel biasa. CONCURRENTLY tidak boleh di transaksi." },
    { kelompok: "Index", bentuk: "CREATE INDEX nama ON tabel (kunci) INCLUDE (kolom)", arti: "Index penutup: kolom tambahan diangkut tanpa memengaruhi urutan." },
    { bentuk: "CREATE INDEX nama ON tabel (kolom) WHERE syarat", arti: "Index sebagian. Query harus memuat syarat yang sama atau lebih ketat." },
    { bentuk: "CREATE INDEX nama ON tabel USING brin (kolom)", arti: "Ringkasan per kelompok halaman. Cocok kalau nilai sejalan dengan letak baris." },
    { bentuk: "CREATE INDEX nama ON tabel USING gin (kolom)", arti: "Untuk larik, jsonb, dan pencarian kata." },
    { kelompok: "Memeriksa dan merawat", bentuk: "EXPLAIN (ANALYZE, BUFFERS) SELECT …", arti: "Menjalankan query dan menampilkan halaman yang disentuh." },
    { bentuk: "VACUUM (VERBOSE, ANALYZE) tabel", arti: "Membersihkan baris mati. Tidak bisa di dalam transaksi." },
    { bentuk: "REINDEX INDEX CONCURRENTLY nama", arti: "Membangun ulang index tanpa menahan penulisan.", lain: true },
    { bentuk: "SELECT calls, total_exec_time, query FROM pg_stat_statements ORDER BY total_exec_time DESC", arti: "Query yang paling banyak memakan waktu. Perlu ekstensi dipasang.", lain: true },
    { kelompok: "SQL Server", bentuk: "CREATE [CLUSTERED | NONCLUSTERED] INDEX nama ON tabel (kolom) [INCLUDE (kolom)] [WHERE syarat]", arti: "Clustered menyimpan baris terurut (satu per tabel). WHERE membuat filtered index.", lain: true },
    { bentuk: "CREATE CLUSTERED COLUMNSTORE INDEX nama ON tabel", arti: "Penyimpanan per kolom untuk analisis.", lain: true },
    { bentuk: "CREATE PARTITION FUNCTION pf (tipe) AS RANGE RIGHT FOR VALUES (…)\nCREATE PARTITION SCHEME ps AS PARTITION pf ALL TO ([PRIMARY])", arti: "Batas partisi dan tempat penyimpanannya.", lain: true },
    { bentuk: "ALTER TABLE tabel SWITCH PARTITION n TO tujuan", arti: "Memindahkan satu potongan tanpa memindahkan baris. Tujuan harus kosong.", lain: true },
    { bentuk: "UPDATE STATISTICS tabel WITH FULLSCAN", arti: "Memperbarui statistik, padanan ANALYZE.", lain: true },
  ],
  tsql: [
    { pg: "create table t (…) partition by range (sold_at)", tsql: "create partition function … ; create partition scheme … ; create table t (…) on ps (sold_at);", note: "SQL Server memisahkan batas (function) dan tempat (scheme)." },
    { pg: "alter table t detach partition t_2023_01", tsql: "alter table t switch partition 1 to t_arsip;", note: "Tujuan SWITCH harus kosong dan di filegroup yang sama." },
    { pg: "create index … include (a) where status = 'x'", tsql: "create nonclustered index … include (a) where status = 'x';", note: "Di SQL Server disebut filtered index." },
    { pg: "explain (analyze, buffers)", tsql: "set statistics io on; lalu Include Actual Execution Plan di SSMS", note: "Logical reads adalah halaman yang dibaca dari memori." },
    { pg: "analyze t", tsql: "update statistics t", note: "SQL Server juga memperbarui statistik otomatis." },
    { pg: "pg_stat_statements", tsql: "Query Store", note: "Query Store juga menyimpan riwayat rencana." },
  ],
  summary: [
    "Partisi membelah tabel menurut kunci partisi. Pruning hanya bekerja kalau WHERE menyaring kunci itu dengan kolom yang tidak dibungkus fungsi.",
    "RANGE untuk tanggal, LIST untuk daftar nilai, HASH untuk menyebar rata. Primary key dan unique harus memuat kunci partisi.",
    "INCLUDE membuat index penutup, tetapi Index Only Scan baru bebas tabel kalau visibility map diperbarui VACUUM.",
    "Index sebagian hanya memuat baris yang lolos syarat. BRIN untuk data terurut fisik, GIN untuk nilai berisi banyak elemen.",
    "Nested loop untuk sedikit baris, hash join untuk dua sisi besar, merge join untuk data yang sudah terurut.",
    "Tebakan rows yang meleset menunjuk statistik basi atau parameter sniffing.",
    "UPDATE dan DELETE meninggalkan baris mati; VACUUM mendaur ulangnya, VACUUM FULL mengunci tabel.",
    "Cari query lambat dengan bukti: ukur, baca rencana, ubah satu hal, ukur lagi.",
    "Buang data lama dengan melepas partisi, atau DELETE bertahap dalam potongan kecil.",
  ],
  drills,
};
