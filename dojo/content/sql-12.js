// Membuat skema dan tabel: tipe data, constraint, INSERT, dan ALTER TABLE. Lanjutannya di sql-20.
import { drills } from "./soal/sql-12.js";

// Daftar harga pemasok beserta aturannya, berisi satu baris.
const TABEL_HARGA = "create schema latihan;\ncreate table latihan.harga_pemasok (\n  baris_berkas  integer primary key,\n  sku           text not null references app.products (sku),\n  harga         numeric(12,2) check (harga > 0),\n  berlaku_mulai date not null,\n  dimuat_pada   timestamptz not null default now(),\n  unique (sku, berlaku_mulai)\n);\ninsert into latihan.harga_pemasok (baris_berkas, sku, harga, berlaku_mulai)\nvalues (1, 'TK-10931', 63900, '2025-09-29');";

const SALINAN_PRODUK = "create schema latihan;\ncreate table latihan.produk as\nselect product_id, sku, product_name, brand, list_price, is_active from app.products;";

const FOTO = (aturan) => `create schema latihan;
create table latihan.retur (return_id integer primary key, alasan text);
create table latihan.foto (
  foto_id   integer primary key,
  return_id integer references latihan.retur (return_id)${aturan}
);
insert into latihan.retur values (900125, 'rusak'), (900126, 'rusak');
insert into latihan.foto values (1, 900125), (2, 900126), (3, 900126);`;

export default {
  id: "sql-12",
  part: "sql",
  title: "Membuat tabel: tipe data dan aturan",
  topik: "CREATE TABLE, tipe data, PRIMARY KEY, FOREIGN KEY, CHECK, DEFAULT, INSERT, ALTER TABLE",
  lead: "Selama ini kamu hanya membaca data. Di bab ini layanan pelanggan memintamu membuat buku catatan retur sendiri: memilih tipe setiap kolom, mengisinya, dan memasang aturan yang menolak isian ngawur.",
  minutes: 90,
  goals: [
    "Membedakan perintah DDL (mengubah struktur) dan DML (mengubah isi).",
    "Memilih tipe data untuk angka, teks, waktu, benar/salah, dan pengenal unik.",
    "Menentukan nasib baris yang merujuk saat induknya dihapus, dan membuat kolom terhitung.",
    "Membuat skema dan tabel dengan <code>CREATE SCHEMA</code> dan <code>CREATE TABLE</code>, lalu mengisinya dengan <code>INSERT … VALUES</code> dan <code>INSERT … SELECT</code>.",
    "Memasang constraint (<code>NOT NULL</code>, <code>UNIQUE</code>, <code>PRIMARY KEY</code>, <code>REFERENCES</code>, <code>CHECK</code>) dan nilai bawaan <code>DEFAULT</code>, lalu membaca pesan error saat data ditolak.",
    "Mengubah struktur tabel dengan <code>ALTER TABLE</code> dan menghapusnya dengan <code>DROP</code>.",
  ],
  terms: [
    { term: "DDL", def: "<i>Data Definition Language</i>: perintah yang membuat, mengubah, atau menghapus struktur database, misalnya <code>CREATE TABLE</code>, <code>ALTER TABLE</code>, dan <code>DROP TABLE</code>." },
    { term: "DML", def: "<i>Data Manipulation Language</i>: perintah yang menambah, mengubah, atau menghapus isi tabel (barisnya), misalnya <code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code>, dan <code>MERGE</code>." },
    { term: "constraint", def: "Aturan yang dipasang di tabel dan dijaga oleh database. Baris yang melanggar aturan ditolak dengan pesan error, misalnya harga harus lebih dari 0." },
    { term: "tipe data", def: "Jenis nilai yang boleh disimpan sebuah kolom, misalnya bilangan bulat, teks, atau tanggal." },
    { term: "UUID", def: "<i>Universally unique identifier</i>: pengenal sepanjang 36 karakter yang praktis tidak pernah sama walaupun dibuat di komputer berbeda." },
    { term: "kolom terhitung", def: "Kolom yang isinya dihitung database dari kolom lain di baris yang sama (<i>generated column</i>)." },
  ],
  introduces: ["CREATE SCHEMA", "CREATE TABLE", "PRIMARY KEY", "FOREIGN KEY", "REFERENCES", "UNIQUE", "CHECK", "DEFAULT", "INSERT INTO", "INSERT", "VALUES", "RETURNING", "UPDATE", "SET",
    "DELETE FROM", "DROP", "ALTER TABLE", "ON DELETE", "CASCADE", "GENERATED ALWAYS", "GEN_RANDOM_UUID()"],
  sections: [
    {
      title: "Layanan pelanggan minta buku catatan retur",
      isi: [
        `<p>Selama ini query-mu hanya membaca. Hari ini layanan pelanggan minta sesuatu yang menulis.</p>
<blockquote class="tiket" lang="en"><b>Customer support, chat</b><p>Can you set up our own return log table and keep it up to date? Don't touch the live data.</p></blockquote>
<p><i>Our own</i> berarti tabel baru, bukan tabel yang sudah ada. <i>Keep it up to date</i> berarti pekerjaanmu tidak selesai setelah tabel dibuat: isinya harus ditambah, dibetulkan, dan dibersihkan. <i>Don't touch the live data</i> berarti data asli TokoKita di <code>app</code> tidak boleh diubah. Semua buatanmu masuk ke skema (kelompok tabel) baru bernama <code>latihan</code>.</p>`,
        { sql: "create schema latihan;\ncreate table latihan.catatan_retur (\n  return_id integer,\n  order_id  integer,\n  line_no   integer,\n  qty       integer,\n  alasan    text,\n  status    text default 'diterima'\n);\n\nselect * from latihan.catatan_retur order by return_id;", expectEmpty: true, note: "Tiga perintah, dipisah titik koma dan dijalankan berurutan. Yang tampil hasil perintah terakhir: judul kolom tanpa satu baris pun. Bukunya sudah ada, isinya belum." },
        `<p><code>CREATE SCHEMA latihan</code> membuat skemanya. <code>CREATE TABLE latihan.catatan_retur (…)</code> membuat tabel kosong: setiap kolom ditulis dengan nama dan tipe datanya. <code>default 'diterima'</code> berarti kolom <code>status</code> otomatis berisi "diterima" kalau tidak kamu isi.</p>
<p>Di database sungguhan, perintah yang mengubah data dan sudah tersimpan tidak punya tombol urungkan. Satu syarat yang salah bisa merusak ribuan baris. Karena itu bab ini juga mengajarkan kebiasaan kerja yang aman.</p>
<p>Perintah yang membuat, mengubah, atau menghapus struktur seperti ini disebut <b>DDL</b> (<i>Data Definition Language</i>, bahasa untuk mendefinisikan struktur). Perintah yang menambah, mengubah, atau menghapus baris disebut <b>DML</b> (<i>Data Manipulation Language</i>, bahasa untuk mengolah isi).</p>
<p>Di SQL Server, <code>CREATE SCHEMA</code> harus dikirim terpisah dari perintah lain. Karena itu skrip SQL Server (berkas berisi deretan perintah) sering memuat baris <code>GO</code>. SSMS dan sqlcmd, dua alat untuk menjalankan query di SQL Server, memotong skrip di baris itu dan mengirim potongannya satu per satu. Satu potongan disebut <i>batch</i>.</p>
<aside class="jebak"><p>Lupa menulis <code>latihan.</code> di depan nama tabel membuat tabelnya masuk ke skema bawaan, <code>public</code>. Dan kalau skema atau tabelnya sudah ada, PostgreSQL menolak dengan pesan seperti <code>schema "latihan" already exists</code>. Tulis <code>create schema if not exists latihan</code> kalau perintahnya boleh diulang.</p></aside>
<h3>Di Dojo, semuanya kembali seperti semula</h3>
<p>Setelah hasil tampil, semua perubahan <b>dibatalkan</b>. Setiap contoh dan setiap soal mulai lagi dari data awal, jadi tabel buatanmu tidak terbawa ke contoh berikutnya. Kalau sebuah contoh butuh tabel dari contoh sebelumnya, halaman ini membuatkannya dulu dan menyebutnya di baris "Sudah disiapkan" di atas kode. Klik baris itu untuk melihat perintahnya.</p>`,
      ],
      cek: { q: "Kamu menjalankan <code>create table retur (nomor integer)</code> tanpa nama skema. Di mana tabelnya?", opsi: [
        { t: "Di skema <code>latihan</code>, karena itu skema terakhir yang dibuat", kenapa: "PostgreSQL tidak mengingat skema yang baru kamu buat sebagai tujuan otomatis. Nama skemanya harus ditulis." },
        { t: "Di skema bawaan, <code>public</code>", benar: true, kenapa: "Tanpa awalan skema, tabel masuk ke skema bawaan. Itu sebabnya nama skema selalu ditulis." },
        { t: "Tidak dibuat, karena nama skema wajib ditulis", kenapa: "Perintahnya berhasil tanpa keluhan. Justru karena itu kesalahan ini mudah terlewat." },
      ] },
      latihan: ["sql-12-01"],
    },
    {
      title: "Uangnya disimpan sebagai tipe apa?",
      isi: [
        `<p>Buku retur akan bertambah kolom: uang yang dikembalikan, kode produk, dan catatan petugas. Setiap kolom harus punya <b>tipe data</b>, yaitu jenis nilai yang boleh masuk ke situ. Tipe yang tepat membuat database menolak isian yang tidak masuk akal sebelum kamu sempat melihatnya.</p>
<div class="tw"><table class="t"><tr><th>Tipe</th><th>Isinya</th><th>Pakai untuk</th></tr>
<tr><td><code>integer</code></td><td>bilangan bulat, sampai sekitar 2,1 miliar</td><td>jumlah barang, nomor retur</td></tr>
<tr><td><code>bigint</code></td><td>bilangan bulat yang jauh lebih besar</td><td>nomor yang bisa melewati batas integer</td></tr>
<tr><td><code>numeric(12,2)</code></td><td>angka persis: 12 digit seluruhnya, 2 di belakang koma</td><td>uang</td></tr>
<tr><td><code>double precision</code></td><td>angka pecahan perkiraan</td><td>hasil ukur, bukan uang</td></tr>
<tr><td><code>text</code></td><td>teks sepanjang apa pun</td><td>nama, catatan</td></tr>
<tr><td><code>varchar(n)</code></td><td>teks paling panjang n huruf</td><td>teks yang panjangnya memang dibatasi aturan</td></tr></table></div>
<p>Masukkan nilai yang punya tiga angka di belakang koma:</p>`,
        { sql: "create schema latihan;\ncreate table latihan.contoh (uang numeric(12,2), kode varchar(8));\n\ninsert into latihan.contoh values (194700.555, 'TK-10826')\nreturning *;", note: "Database membulatkannya menjadi dua angka di belakang koma, tanpa error. Kode TK-10826 panjangnya tepat 8, jadi muat." },
        `<p>Teks yang lebih panjang dari batas <code>varchar</code> tidak dipotong diam-diam. Database menolaknya:</p>`,
        { sql: "create schema latihan;\ncreate table latihan.contoh (kode varchar(8));\n\ninsert into latihan.contoh values ('TK-10826-A');", galat: "22001" },
        `<p>Di PostgreSQL, <code>varchar(n)</code> tidak lebih cepat daripada <code>text</code>. Pakai <code>varchar(n)</code> hanya kalau batas panjangnya memang aturan bisnis. Kalau tidak, batas yang ditebak terlalu pendek akan menggagalkan pemuatan data suatu hari nanti. Hati-hati juga dengan <code>'TK-10826-A'::varchar(8)</code>: saat kamu sendiri yang mengubah tipe dengan <code>::</code>, teksnya <b>dipotong</b> tanpa error.</p>
<p>Angka yang melewati batasnya juga ditolak. <code>numeric(12,2)</code> menyisakan 10 digit di depan koma, dan <code>integer</code> berhenti di 2.147.483.647.</p>
<h3>Kenapa uang tidak disimpan sebagai double precision?</h3>`,
        { judul: "0,1 ditambah 0,2", banding: [
          { nama: "numeric", sql: "select 0.1::numeric + 0.2::numeric as jumlah;", t: "<p>Tepat 0.3.</p>" },
          { nama: "double precision", sql: "select 0.1::double precision + 0.2::double precision as jumlah;", t: "<p>Ada sisa kecil di ujungnya. Tipe ini menyimpan banyak pecahan hanya sebagai nilai yang mendekati. Di laporan keuangan, sisa seperti ini membuat total tidak cocok dan perbandingan <code>=</code> gagal.</p>" },
        ] },
      ],
      cek: { q: "Kolom harga beli akan dijumlahkan jutaan kali untuk laporan keuangan. Tipe mana yang kamu pilih?", opsi: [
        { t: "<code>numeric(12,2)</code>", benar: true, kenapa: "Angkanya disimpan persis, jadi totalnya cocok sampai sen terakhir." },
        { t: "<code>double precision</code>", kenapa: "Nilainya hanya perkiraan. Sisa kecil menumpuk di total." },
        { t: "<code>text</code>", kenapa: "Teks tidak bisa dijumlahkan, dan isian seperti 'gratis' akan diterima." },
      ] },
      latihan: ["sql-12-16", "sql-12-17"],
    },
    {
      title: "Jam delapan malam, menurut siapa?",
      isi: [
        `<p>Gudang TokoKita mencatat retur masuk pukul 20.00. Kalau nanti ada gudang di Jayapura yang jamnya dua jam lebih maju, "20.00" saja tidak cukup. Ada tiga tipe untuk waktu:</p>
<ul><li><code>date</code>: tanggal saja, misalnya tanggal berlaku harga.</li>
<li><code>timestamp</code>: tanggal dan jam, tanpa keterangan zona waktu.</li>
<li><code>timestamptz</code> (nama panjangnya <code>timestamp with time zone</code>): satu titik waktu yang pasti. Database menyimpannya dalam UTC (waktu acuan dunia), lalu menampilkannya menurut zona waktu yang sedang dipakai.</li></ul>
<p>Masukkan jam yang sama, lengkap dengan <code>+07</code> (WIB), ke dua jenis kolom. <code>set timezone</code> memilih zona tampilan:</p>`,
        { judul: "Dibaca dari dua tempat", banding: [
          { nama: "Zona Jakarta", sql: "create schema latihan;\ncreate table latihan.waktu (tanpa_zona timestamp, dengan_zona timestamptz);\ninsert into latihan.waktu values ('2025-10-31 20:00:00+07', '2025-10-31 20:00:00+07');\nset timezone = 'Asia/Jakarta';\nselect * from latihan.waktu;", t: "<p>Keduanya menunjukkan pukul 20.00.</p>" },
          { nama: "Zona Jayapura", sql: "create schema latihan;\ncreate table latihan.waktu (tanpa_zona timestamp, dengan_zona timestamptz);\ninsert into latihan.waktu values ('2025-10-31 20:00:00+07', '2025-10-31 20:00:00+07');\nset timezone = 'Asia/Jayapura';\nselect * from latihan.waktu;", t: "<p><code>dengan_zona</code> menjadi pukul 22.00, saat yang sama dilihat dari Jayapura. <code>tanpa_zona</code> tetap 20.00, karena <code>+07</code>-nya sudah dibuang saat disimpan, tanpa peringatan.</p>" },
        ] },
        `<h3>Ya/tidak, dan nomor yang tidak bisa ditebak</h3>
<p><code>boolean</code> hanya menyimpan benar, salah, atau NULL. Kamu bisa menulis <code>true</code> dan <code>false</code>, dan beberapa ejaan Inggris seperti <code>'yes'</code> dan <code>'no'</code> diterima. Kata <code>'ya'</code> ditolak:</p>`,
        { sql: "create schema latihan;\ncreate table latihan.contoh (sudah_dicek boolean);\n\ninsert into latihan.contoh values ('ya');", galat: "22P02" },
        `<p><b>UUID</b> adalah pengenal sepanjang 36 karakter (32 angka dan huruf, ditambah tanda sambung) yang praktis tidak pernah sama walaupun dibuat di komputer berbeda. <code>gen_random_uuid()</code> membuat satu yang acak. Pakai kalau banyak sistem membuat nomor sendiri-sendiri lalu datanya digabung. Nomornya tidak urut, jadi tidak enak dibacakan lewat telepon.</p>`,
        { sql: "create schema latihan;\ncreate table latihan.tiket (\n  tiket_id  uuid primary key default gen_random_uuid(),\n  return_id integer\n);\ninsert into latihan.tiket (return_id) values (900125), (900126);\n\nselect count(distinct tiket_id) as pengenal_berbeda,\n       max(length(tiket_id::text)) as panjang\nfrom latihan.tiket;", note: "Kolom tiket_id tidak disebut di INSERT, jadi diisi DEFAULT. Nilai acaknya berubah setiap dijalankan, karena itu yang ditampilkan hanya jumlah dan panjangnya." },
        `<aside class="jebak"><p>Jangan menyimpan tanggal atau angka sebagai <code>text</code> di tabel rapi. Tanggal mustahil seperti <code>'2025-02-30'</code> ditolak oleh kolom <code>date</code>, tetapi diterima oleh kolom <code>text</code>.</p></aside>`,
      ],
      cek: { q: "Aplikasi dipakai di Jakarta dan Jayapura. Kamu perlu tahu kejadian mana yang lebih dulu. Tipe kolom waktunya?", opsi: [
        { t: "<code>timestamptz</code>", benar: true, kenapa: "Setiap nilai menunjuk satu saat yang pasti, jadi bisa diurutkan dengan benar." },
        { t: "<code>timestamp</code>", kenapa: "Jam setempat dari dua kota tercampur, dan urutannya bisa terbalik." },
        { t: "<code>date</code>", kenapa: "Jamnya hilang, jadi kejadian di hari yang sama tidak bisa diurutkan." },
      ] },
      latihan: ["sql-12-18"],
    },
    {
      title: "Mengisi tiga retur pertama",
      isi: [
        `<p>Layanan pelanggan menyerahkan tiga retur dari akhir September 2024: nomor retur 900121, 900125, dan 900126. Dua yang terakhir sudah kamu kenal, yaitu matras yoga di pesanan 104488 dan tali skipping di pesanan 104494.</p>
<p>Baris ditambahkan dengan <code>INSERT INTO</code>. Setiap pasang kurung sesudah <code>VALUES</code> adalah satu baris. Teks ditulis di antara tanda kutip tunggal, angka tanpa kutip.</p>`,
        { sql: "create schema latihan;\ncreate table latihan.catatan_retur (\n  return_id integer,\n  order_id  integer,\n  line_no   integer,\n  qty       integer,\n  alasan    text,\n  status    text default 'diterima'\n);\n\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nvalues (900121, 104438, 1, 1, 'rusak'),\n       (900125, 104488, 1, 3, 'rusak'),\n       (900126, 104494, 1, 1, 'rusak')\nreturning *;", note: "Tiga baris masuk. <code>line_no</code> adalah nomor baris barang di dalam pesanan. Kolom <code>status</code> tidak disebut, jadi diisi nilai bawaannya. <code>RETURNING *</code> menampilkan baris yang baru saja masuk, ditulis seperti daftar kolom di SELECT." },
        `<p>Nilai dipasangkan ke kolom menurut <b>urutannya</b>: nilai pertama ke kolom pertama di daftar, dan seterusnya. Karena itu tulis selalu daftar kolomnya. Kolom yang tidak disebut diisi DEFAULT, atau NULL kalau tidak punya.</p>
<h3>Mengisi dari query</h3>
<p>Retur yang sudah tercatat di sistem tidak perlu diketik ulang. Ganti <code>VALUES</code> dengan SELECT, dan semua baris hasilnya masuk. Ini <code>INSERT … SELECT</code>. Lihat apa yang terjadi kalau dua kolom di SELECT tertukar:</p>`,
        { judul: "Urutan kolom di SELECT", banding: [
          { nama: "Urutan benar", sql: "create schema latihan;\ncreate table latihan.catatan_retur (\n  return_id integer,\n  order_id  integer,\n  line_no   integer,\n  qty       integer,\n  alasan    text,\n  status    text default 'diterima'\n);\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nselect return_id, order_id, line_no, qty, reason\nfrom app.returns\nwhere return_id in (900121, 900125, 900126);\nselect * from latihan.catatan_retur order by return_id;", t: "<p>Setiap nilai mendarat di kolom yang tepat.</p>" },
          { nama: "qty dan line_no tertukar", sql: "create schema latihan;\ncreate table latihan.catatan_retur (\n  return_id integer,\n  order_id  integer,\n  line_no   integer,\n  qty       integer,\n  alasan    text,\n  status    text default 'diterima'\n);\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nselect return_id, order_id, qty, line_no, reason\nfrom app.returns\nwhere return_id in (900121, 900125, 900126);\nselect * from latihan.catatan_retur order by return_id;", t: "<p>Tidak ada error, karena keduanya angka. Retur matras sekarang tercatat sebagai baris barang ke-3 sebanyak 1 buah. Nama kolom atau alias di SELECT tidak ikut dipakai untuk memasangkan.</p>" },
        ] },
        `<p>Ada juga bentuk singkat <code>CREATE TABLE skema.nama AS SELECT …</code>, yang membuat tabel sekaligus mengisinya. Nama dan tipe kolomnya mengikuti hasil SELECT, tetapi aturan yang terpasang di tabel sumber tidak ikut tersalin.</p>`,
      ],
      cek: { q: "Perintahmu <code>insert into t (kota, pelanggan) select nama_pelanggan, nama_kota from s</code>. Kedua kolom bertipe teks. Apa yang terjadi?", opsi: [
        { t: "PostgreSQL mencocokkan sendiri berdasarkan nama kolom", kenapa: "Nama tidak dipakai sama sekali. Hanya urutan yang menentukan." },
        { t: "Ditolak, karena urutan kolomnya tidak sama", kenapa: "Tipenya sama-sama teks, jadi tidak ada yang bisa dianggap salah oleh database." },
        { t: "Nama pelanggan masuk ke kolom kota, tanpa error", benar: true, kenapa: "Nilai dipasangkan menurut urutan. Karena tipenya cocok, kesalahannya diam-diam tersimpan." },
      ] },
      latihan: ["sql-12-05"],
    },
    {
      title: "Isian ngawur diterima begitu saja",
      isi: [
        `<p>Besoknya ada isian dari petugas yang sedang buru-buru: nomor retur yang sama dengan matras, jumlah 0, alasannya kosong. Tabelnya sudah berisi tiga retur tadi:</p>`,
        { setup: "create schema latihan;\ncreate table latihan.catatan_retur (\n  return_id integer,\n  order_id  integer,\n  line_no   integer,\n  qty       integer,\n  alasan    text,\n  status    text default 'diterima'\n);\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nvalues (900121, 104438, 1, 1, 'rusak'),\n       (900125, 104488, 1, 3, 'rusak'),\n       (900126, 104494, 1, 1, 'rusak');", sql: "insert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nvalues (900125, 104488, 9, 0, null);\n\nselect * from latihan.catatan_retur order by return_id;", note: "Semua diterima. Sekarang ada dua retur bernomor 900125, dengan jumlah 0, tanpa alasan, untuk baris barang ke-9 yang tidak ada di pesanan itu." },
        `<p>Tabel tanpa aturan menerima apa saja. Aturan yang dipasang di tabel dan dijaga database disebut <b>constraint</b>. Baris yang melanggar ditolak.</p>
<div class="tw"><table class="t"><tr><th>Constraint</th><th>Artinya</th></tr>
<tr><td><code>NOT NULL</code></td><td>wajib diisi</td></tr>
<tr><td><code>UNIQUE (…)</code></td><td>tidak boleh kembar. NULL tidak dianggap kembar.</td></tr>
<tr><td><code>PRIMARY KEY</code></td><td>UNIQUE sekaligus NOT NULL</td></tr>
<tr><td><code>REFERENCES</code> / <code>FOREIGN KEY</code></td><td>nilainya harus ada di tabel lain, di kolom yang PRIMARY KEY atau UNIQUE</td></tr>
<tr><td><code>CHECK (syarat)</code></td><td>syaratnya tidak boleh salah</td></tr></table></div>
<p>Ini buku catatan versi kedua. <code>unique (order_id, line_no)</code> berarti satu baris barang hanya dicatat sekali, dan <code>foreign key</code> memastikan baris barang itu memang ada. Di contoh berikut tiga retur tadi sudah terisi, lalu kita coba masukkan jumlah 0.</p>`,
        { sql: "create schema latihan;\ncreate table latihan.catatan_retur (\n  return_id integer primary key,\n  order_id  integer not null,\n  line_no   integer not null,\n  qty       integer not null check (qty > 0),\n  alasan    text not null,\n  status    text not null default 'diterima',\n  unique (order_id, line_no),\n  foreign key (order_id, line_no) references app.order_items (order_id, line_no)\n);\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nvalues (900121, 104438, 1, 1, 'rusak'),\n       (900125, 104488, 1, 3, 'rusak'),\n       (900126, 104494, 1, 1, 'rusak');\n\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nvalues (900127, 104501, 1, 0, 'rusak');", galat: "23514" },
        "<p>Berikutnya, baris barang ke-9 di pesanan 104488, yang tidak pernah ada:</p>",
        { setup: "create schema latihan;\ncreate table latihan.catatan_retur (\n  return_id integer primary key,\n  order_id  integer not null,\n  line_no   integer not null,\n  qty       integer not null check (qty > 0),\n  alasan    text not null,\n  status    text not null default 'diterima',\n  unique (order_id, line_no),\n  foreign key (order_id, line_no) references app.order_items (order_id, line_no)\n);\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nvalues (900121, 104438, 1, 1, 'rusak'),\n       (900125, 104488, 1, 3, 'rusak'),\n       (900126, 104494, 1, 1, 'rusak');", sql: "insert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nvalues (900127, 104488, 9, 1, 'rusak');", galat: "23503" },
        "<p>Lalu nomor retur yang sudah terpakai:</p>",
        { setup: "create schema latihan;\ncreate table latihan.catatan_retur (\n  return_id integer primary key,\n  order_id  integer not null,\n  line_no   integer not null,\n  qty       integer not null check (qty > 0),\n  alasan    text not null,\n  status    text not null default 'diterima',\n  unique (order_id, line_no),\n  foreign key (order_id, line_no) references app.order_items (order_id, line_no)\n);\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nvalues (900121, 104438, 1, 1, 'rusak'),\n       (900125, 104488, 1, 3, 'rusak'),\n       (900126, 104494, 1, 1, 'rusak');", sql: "insert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nvalues (900125, 104501, 1, 1, 'rusak');", galat: "23505" },
        `<p>Baca pesan aslinya: nama constraint di situ menunjukkan aturan yang dilanggar, misalnya <code>catatan_retur_qty_check</code>. Kalau tidak kamu beri nama, PostgreSQL membuatnya dari nama tabel dan kolom. Alasan yang dikosongkan ditolak oleh NOT NULL.</p>
<aside class="jebak"><p><code>check (qty &gt; 0)</code> tanpa NOT NULL meloloskan qty NULL. Syarat yang hasilnya "tidak diketahui" tidak dianggap salah.</p></aside>
<p>Foreign key menjaga dua arah. Menghapus produk yang masih punya riwayat harga ikut ditolak:</p>
<pre class="sql"><code>delete from app.products where sku = 'TK-10931';
ERROR: update or delete on table "products" violates foreign key constraint
       "product_price_history_product_id_fkey" on table "product_price_history"
DETAIL: Key (product_id)=(133) is still referenced from table "product_price_history".</code></pre>`,
      ],
      cek: { q: "Kolom <code>ongkos_retur</code> diberi <code>check (ongkos_retur &gt;= 0)</code> saja. Seseorang menyimpan baris tanpa mengisinya, dan kolom itu tidak punya DEFAULT. Apa hasilnya?", opsi: [
        { t: "Ditolak, karena NULL tidak memenuhi syarat", kenapa: "CHECK hanya menolak syarat yang hasilnya salah. NULL &gt;= 0 hasilnya tidak diketahui." },
        { t: "Tersimpan dengan nilai NULL", benar: true, kenapa: "CHECK meloloskannya. Tambahkan NOT NULL kalau kolom itu wajib diisi." },
        { t: "Tersimpan dengan nilai 0", kenapa: "Tidak ada yang mengisi 0. Itu tugas DEFAULT, yang di sini tidak ditulis." },
      ] },
      latihan: ["sql-12-02", "sql-12-04"],
    },
    {
      title: "Aturan yang sama untuk daftar harga pemasok",
      isi: [
        `<p>Pola tadi berlaku untuk tabel apa pun. Contoh kedua: daftar harga dari pemasok. Aturan yang hanya menyangkut satu kolom boleh ditulis langsung di belakang kolomnya, termasuk <code>references app.products (sku)</code>. Bentuk <code>foreign key (…) references …</code> di akhir daftar dipakai kalau kuncinya lebih dari satu kolom, dan boleh juga untuk satu kolom.</p>
<p><code>default now()</code> mencatat waktu baris dimuat. <code>DEFAULT</code> bukan aturan penolak. Ia hanya mengisi kolom yang tidak disebut.</p>`,
        { sql: `${TABEL_HARGA}\n\nselect baris_berkas, sku, harga, dimuat_pada is not null as waktu_terisi\nfrom latihan.harga_pemasok;`, note: "Satu baris lolos semua aturan: sku TK-10931 ada di app.products, harganya lebih dari 0, dan dimuat_pada terisi sendiri." },
        "<p>Sekarang kode produknya kosong:</p>",
        { setup: TABEL_HARGA, sql: "insert into latihan.harga_pemasok (baris_berkas, sku, harga, berlaku_mulai)\nvalues (2, null, 63900, '2025-09-29');", galat: "23502" },
        "<p>Harga nol:</p>",
        { setup: TABEL_HARGA, sql: "insert into latihan.harga_pemasok (baris_berkas, sku, harga, berlaku_mulai)\nvalues (2, 'TK-10280', 0, '2025-09-16');", galat: "23514" },
        "<p>Produk yang sama dengan tanggal berlaku yang sama:</p>",
        { setup: TABEL_HARGA, sql: "insert into latihan.harga_pemasok (baris_berkas, sku, harga, berlaku_mulai)\nvalues (2, 'TK-10931', 70000, '2025-09-29');", galat: "23505" },
        `<p>Baca pesan error dari nama aturannya, lalu baris rinciannya yang menunjukkan nilainya. Nama otomatis seperti <code>harga_pemasok_harga_check</code> berasal dari nama tabel dan kolom. Kamu bisa memberi nama sendiri dengan <code>constraint harga_wajib_positif check (harga &gt; 0)</code>, supaya pesannya langsung berbicara dan aturannya gampang dibuang nanti.</p>
<aside class="kerja"><p>Constraint adalah pertahanan terakhir. Query pemuat boleh salah, data yang melanggar tetap tidak bisa masuk.</p></aside>`,
      ],
      cek: { q: "Muatanmu gagal dengan nama aturan <code>harga_pemasok_sku_berlaku_mulai_key</code>. Apa yang terjadi?", opsi: [
        { t: "Ada produk dan tanggal berlaku yang dikirim dua kali", benar: true, kenapa: "Nama itu dibuat dari aturan UNIQUE di kolom sku dan berlaku_mulai." },
        { t: "Ada kode produk yang tidak dikenal", kenapa: "Itu pelanggaran foreign key, yang namanya berakhiran fkey." },
        { t: "Ada harga yang nol atau negatif", kenapa: "Itu pelanggaran CHECK, yang namanya berakhiran check." },
      ] },
      latihan: ["sql-12-19"],
    },
    {
      title: "Returnya dihapus, fotonya bagaimana?",
      isi: [
        `<p>Setiap retur punya foto barang di tabel sendiri, <code>latihan.foto</code>, yang merujuk ke nomor retur. Retur 900126 dibatalkan dan mau dihapus, padahal ia punya dua foto. Baris dihapus dengan <code>DELETE FROM tabel WHERE syarat</code>. Cara memakainya dengan aman dibahas di <a href="#sql-20">bab 15</a>. Tanpa pengaturan tambahan, foreign key menolak:</p>`,
        { setup: FOTO(""), sql: "delete from latihan.retur where return_id = 900126;", galat: "23503" },
        `<p>Kalau kamu menulis <code>ON DELETE …</code> di belakang <code>references</code>, kamu menentukan sendiri nasib baris yang merujuk:</p>
<div class="tw"><table class="t"><tr><th>Aturan</th><th>Saat baris induk dihapus</th><th>Cocok untuk</th></tr>
<tr><td>(tidak ditulis)</td><td>ditolak</td><td>bawaan yang aman</td></tr>
<tr><td><code>on delete restrict</code></td><td>ditolak</td><td>sama, tetapi niatnya tertulis jelas</td></tr>
<tr><td><code>on delete cascade</code></td><td>baris yang merujuk ikut dihapus</td><td>rincian yang tidak berarti tanpa induknya</td></tr>
<tr><td><code>on delete set null</code></td><td>kolom yang merujuk dikosongkan</td><td>baris yang tetap berguna tanpa induknya</td></tr></table></div>
<p>Jalankan penghapusan yang sama dengan dua aturan:</p>`,
        { judul: "Retur 900126 dihapus", banding: [
          { nama: "CASCADE", sql: `${FOTO(" on delete cascade")}\n\ndelete from latihan.retur where return_id = 900126;\nselect * from latihan.foto order by foto_id;`, t: "<p>Foto 2 dan 3 ikut terhapus. Kamu tidak menyebut tabel foto sama sekali.</p>" },
          { nama: "SET NULL", sql: `${FOTO(" on delete set null")}\n\ndelete from latihan.retur where return_id = 900126;\nselect * from latihan.foto order by foto_id;`, t: "<p>Ketiga foto masih ada. Foto 2 dan 3 kehilangan nomor returnya.</p>" },
        ] },
        "<p>Dengan <code>restrict</code>, pesannya menyebut aturan itu:</p>",
        { setup: FOTO(" on delete restrict"), sql: "delete from latihan.retur where return_id = 900126;", galat: "23001" },
        `<aside class="jebak"><p><code>cascade</code> bisa berantai: foto merujuk retur, tabel lain merujuk foto, dan seterusnya. Satu DELETE kecil bisa menghapus banyak baris di tabel yang tidak kamu sebut. <code>returning</code> hanya menampilkan baris induk yang kamu hapus.</p></aside>`,
      ],
      cek: { q: "Catatan pembayaran merujuk ke pesanan. Tim keuangan tidak mau catatan uang hilang karena orang menghapus pesanan. Aturan mana?", opsi: [
        { t: "<code>on delete restrict</code>", benar: true, kenapa: "Penghapusan pesanan ditolak selama masih ada catatan pembayarannya." },
        { t: "<code>on delete cascade</code>", kenapa: "Catatan uangnya ikut terhapus, persis yang tidak diinginkan." },
        { t: "<code>on delete set null</code>", kenapa: "Catatannya tetap ada, tetapi tidak ada yang tahu itu uang pesanan mana." },
      ] },
      latihan: ["sql-12-20"],
    },
    {
      title: "Nilai retur yang menghitung dirinya sendiri",
      isi: [
        `<p>Tim keuangan minta kolom nilai retur: jumlah dikali harga satuan. Matras di pesanan 104488 dibeli 3 buah seharga 64.900. Kalau kolom itu diisi tangan, suatu hari jumlahnya dibetulkan dan nilainya lupa diubah.</p>
<p><b>Kolom terhitung</b> (<i>generated column</i>) diisi database dari kolom lain di baris yang sama. Bentuknya <code>tipe GENERATED ALWAYS AS (rumus) STORED</code>. <i>Generated always</i> berarti selalu dibuat database, dan <i>stored</i> berarti hasilnya disimpan.</p>`,
        { sql: "create schema latihan;\ncreate table latihan.nilai_retur (\n  return_id    integer primary key,\n  qty          integer,\n  harga_satuan numeric(12,2),\n  nilai        numeric(14,2) generated always as (qty * harga_satuan) stored\n);\ninsert into latihan.nilai_retur (return_id, qty, harga_satuan)\nvalues (900125, 3, 64900);\n\nselect * from latihan.nilai_retur;", note: "Kolom nilai tidak disebut di INSERT, tetapi berisi 194700." },
        '<p>Isi baris diubah dengan <code>UPDATE tabel SET kolom = nilai WHERE syarat</code>. Cara memakainya dengan aman dibahas di <a href="#sql-20">bab 15</a>. Ubah jumlahnya, dan nilainya ikut berubah:</p>',
        { setup: "create schema latihan;\ncreate table latihan.nilai_retur (\n  return_id    integer primary key,\n  qty          integer,\n  harga_satuan numeric(12,2),\n  nilai        numeric(14,2) generated always as (qty * harga_satuan) stored\n);\ninsert into latihan.nilai_retur (return_id, qty, harga_satuan)\nvalues (900125, 3, 64900);", sql: "update latihan.nilai_retur set qty = 2 where return_id = 900125\nreturning *;", note: "qty 2, nilai 129800. Tidak ada yang bisa lupa." },
        "<p>Mengisinya sendiri ditolak:</p>",
        { setup: "create schema latihan;\ncreate table latihan.nilai_retur (\n  return_id    integer primary key,\n  qty          integer,\n  harga_satuan numeric(12,2),\n  nilai        numeric(14,2) generated always as (qty * harga_satuan) stored\n);", sql: "insert into latihan.nilai_retur (return_id, qty, harga_satuan, nilai)\nvalues (900125, 3, 64900, 1);", galat: "428C9" },
        `<p>Rumusnya hanya boleh memakai kolom di baris itu dan fungsi yang hasilnya selalu sama untuk masukan yang sama. Jadi tidak bisa memakai <code>now()</code>, tidak bisa membaca tabel lain, dan tidak bisa merujuk kolom terhitung lain. Di PostgreSQL 18 ada juga <code>VIRTUAL</code>, yang menghitung saat dibaca tanpa menyimpan. Kalau kamu tidak menulis keduanya, hasilnya virtual, jadi tulis <code>stored</code> atau <code>virtual</code> supaya jelas.</p>`,
      ],
      cek: { q: "Kamu ingin kolom <code>umur_retur_hari</code> yang selalu dihitung dari waktu sekarang. Bisakah dibuat sebagai kolom terhitung?", opsi: [
        { t: "Tidak, rumusnya bergantung pada waktu sekarang", benar: true, kenapa: "Hitung di query saat dibaca. Hasil now() berubah terus." },
        { t: "Bisa, pakai <code>stored</code>", kenapa: "Database menolak rumus yang hasilnya bisa berubah tanpa barisnya berubah." },
        { t: "Bisa, pakai <code>default now()</code>", kenapa: "DEFAULT mengisi sekali saat baris masuk, lalu tidak berubah lagi." },
      ] },
      latihan: ["sql-12-21"],
    },
    {
      title: "Bolehkah menambah kolom petugas?",
      isi: [
        `<p>Layanan pelanggan ingin tahu siapa yang mencatat setiap retur. Isi tabel tidak perlu dibuang: struktur tabel yang sudah ada diubah dengan <code>ALTER TABLE</code>.</p>`,
        { setup: "create schema latihan;\ncreate table latihan.catatan_retur (\n  return_id integer primary key,\n  order_id  integer not null,\n  line_no   integer not null,\n  qty       integer not null check (qty > 0),\n  alasan    text not null,\n  status    text not null default 'diterima',\n  unique (order_id, line_no),\n  foreign key (order_id, line_no) references app.order_items (order_id, line_no)\n);\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nvalues (900121, 104438, 1, 1, 'rusak'),\n       (900125, 104488, 1, 3, 'rusak'),\n       (900126, 104494, 1, 1, 'rusak');", sql: "alter table latihan.catatan_retur add column petugas text default 'belum dicatat';\nalter table latihan.catatan_retur rename column alasan to alasan_retur;\n\nselect * from latihan.catatan_retur order by return_id;", note: "Tiga baris lama langsung berisi 'belum dicatat' dari DEFAULT. Tanpa DEFAULT, isinya NULL. <code>rename column</code> hanya mengganti nama, isinya tetap." },
        `<p>Bentuk lainnya: <code>drop column</code> (kolom beserta isinya hilang), serta <code>add primary key</code>, <code>add unique</code>, dan <code>add check</code>. Saat constraint dipasang belakangan, PostgreSQL memeriksa semua baris lama dulu. Misalnya memasang primary key di tabel yang sudah dobel:</p>`,
        { setup: "create schema latihan;\ncreate table latihan.catatan_retur (\n  return_id integer,\n  order_id  integer,\n  line_no   integer,\n  qty       integer,\n  alasan    text,\n  status    text default 'diterima'\n);\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nvalues (900121, 104438, 1, 1, 'rusak'),\n       (900125, 104488, 1, 3, 'rusak'),\n       (900126, 104494, 1, 1, 'rusak');\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nvalues (900121, 104438, 1, 1, 'rusak'),\n       (900125, 104488, 1, 3, 'rusak'),\n       (900126, 104494, 1, 1, 'rusak');", sql: "alter table latihan.catatan_retur add primary key (return_id);", galat: "23505" },
        `<p>Bersihkan dulu datanya, baru pasang aturannya. CHECK yang dilanggar baris lama juga ditolak, dengan pesan berakhiran <code>is violated by some row</code>.</p>`,
        `<p>Bentuk yang sering dipakai selain menambah dan mengganti nama kolom:</p>
<pre class="sql"><code>alter table t drop column nama;                 -- kolom beserta isinya hilang
alter table t alter column qty type bigint;     -- ganti tipe
alter table t alter column catatan set default 'belum dicek';
alter table t alter column catatan drop default;
alter table t alter column catatan set not null;
alter table t alter column catatan drop not null;
alter table t add primary key (kolom);
alter table t add unique (kolom);
alter table t add constraint nama check (syarat);
alter table t drop constraint nama;
alter table t rename to nama_baru;              -- ganti nama tabel</code></pre>
<p>Contoh pada salinan daftar produk, yang dibuat dengan <code>CREATE TABLE … AS</code> sehingga belum punya aturan apa pun. Beberapa perubahan boleh berurutan:</p>`,
        { setup: SALINAN_PRODUK, sql: "alter table latihan.produk add primary key (product_id);\nalter table latihan.produk add column catatan text default 'belum dicek';\nalter table latihan.produk add constraint harga_positif check (list_price > 0);\nalter table latihan.produk rename column list_price to harga_jual;\nalter table latihan.produk drop column product_name;\nalter table latihan.produk rename to daftar_produk;\n\nselect * from latihan.daftar_produk\norder by product_id\nlimit 3;", note: "Semua 150 baris lama mendapat catatan dari DEFAULT, dan semua harga lolos CHECK. Ubah tipe kolom bisa gagal kalau isinya tidak bisa diubah otomatis. Tambahkan using rumus, misalnya using kolom::integer." },
      ],
      cek: { q: "Kamu memasang CHECK pada tabel lama dengan ALTER TABLE, lalu muncul <code>is violated by some row</code>. Apa artinya?", opsi: [
        { t: "Ada baris lama yang melanggar, jadi aturannya belum terpasang", benar: true, kenapa: "Cari dan bereskan barisnya dulu, lalu jalankan ALTER TABLE lagi." },
        { t: "Aturannya terpasang, dan baris yang melanggar dihapus", kenapa: "ALTER TABLE tidak pernah menghapus baris untuk memenuhi aturan." },
        { t: "Aturannya terpasang hanya untuk baris baru", kenapa: "Perintahnya gagal seluruhnya, jadi tidak ada yang terpasang." },
      ] },
      latihan: ["sql-12-09"],
    },
  ],
  perintah: [
    { kelompok: "Skema dan tabel", bentuk: "CREATE SCHEMA nama", arti: "Membuat skema, yaitu kelompok tabel. Ditolak kalau namanya sudah ada." },
    { bentuk: "CREATE SCHEMA IF NOT EXISTS nama", arti: "Sama, tetapi diam saja kalau skemanya sudah ada." },
    { bentuk: "CREATE TABLE skema.nama (\n  kolom1 tipe,\n  kolom2 tipe\n)", arti: "Membuat tabel kosong. Lupa nama skema membuat tabelnya masuk ke public." },
    { bentuk: "CREATE TABLE skema.nama AS SELECT …", arti: "Membuat tabel sekaligus mengisinya. Constraint tabel sumber tidak ikut." },
    { kelompok: "Tipe data", bentuk: "integer, bigint", arti: "Bilangan bulat. integer berhenti di sekitar 2,1 miliar." },
    { bentuk: "numeric(p,s)", arti: "Angka persis, p digit dengan s di belakang koma. Untuk uang." },
    { bentuk: "double precision", arti: "Pecahan perkiraan. Jangan untuk uang." },
    { bentuk: "text, varchar(n)", arti: "Teks. varchar(n) menolak teks yang lebih panjang dari n." },
    { bentuk: "date, timestamp, timestamptz", arti: "Tanggal, waktu tanpa zona, dan titik waktu pasti." },
    { bentuk: "boolean, uuid", arti: "Benar/salah, dan pengenal unik sepanjang 36 karakter." },
    { bentuk: "gen_random_uuid()", arti: "Membuat satu UUID acak." },
    { bentuk: "SET timezone = 'Asia/Jakarta'", arti: "Memilih zona untuk menampilkan timestamptz. Nilai tersimpannya tidak berubah." },
    { kelompok: "Aturan di CREATE TABLE", bentuk: "kolom tipe NOT NULL", arti: "Kolom wajib diisi." },
    { bentuk: "kolom tipe PRIMARY KEY", arti: "Kunci utama: unik dan wajib diisi." },
    { bentuk: "UNIQUE (kolom1, kolom2)", arti: "Gabungan nilainya tidak boleh kembar. NULL tidak dianggap kembar." },
    { bentuk: "kolom tipe REFERENCES tabel (kolom)", arti: "Nilainya harus ada di tabel yang dirujuk." },
    { bentuk: "FOREIGN KEY (kolom1, kolom2) REFERENCES tabel (kolom1, kolom2)", arti: "Foreign key yang ditulis di akhir daftar kolom, untuk kunci gabungan." },
    { bentuk: "kolom tipe CHECK (syarat)", arti: "Menolak baris yang syaratnya salah. NULL tetap lolos." },
    { bentuk: "CONSTRAINT nama CHECK (syarat)", arti: "Memberi nama sendiri pada aturan, supaya pesannya jelas." },
    { bentuk: "kolom tipe DEFAULT nilai", arti: "Mengisi kolom yang tidak disebut di INSERT, misalnya DEFAULT now()." },
    { bentuk: "kolom tipe GENERATED ALWAYS AS (rumus) STORED", arti: "Kolom terhitung yang disimpan. Tidak bisa diisi sendiri. Di PostgreSQL 18, tanpa STORED hasilnya VIRTUAL." },
    { bentuk: "REFERENCES tabel (kolom) ON DELETE CASCADE", arti: "Baris yang merujuk ikut terhapus. Bisa berantai." },
    { bentuk: "REFERENCES tabel (kolom) ON DELETE RESTRICT", arti: "Penghapusan induk ditolak selama masih dirujuk." },
    { bentuk: "REFERENCES tabel (kolom) ON DELETE SET NULL", arti: "Kolom yang merujuk dikosongkan. Kolom itu tidak boleh NOT NULL." },
    { kelompok: "Mengisi, mengubah, dan menghapus baris", bentuk: "INSERT INTO tabel (kolom1, kolom2)\nVALUES (nilai1, nilai2), (nilai1, nilai2)", arti: "Menambah baris. Nilai dipasangkan menurut urutan kolom." },
    { bentuk: "INSERT INTO tabel (kolom1, kolom2)\nSELECT …", arti: "Memasukkan hasil query. Nama kolom SELECT tidak dipakai untuk memasangkan." },
    { bentuk: "INSERT … RETURNING *", arti: "Menampilkan baris yang baru masuk. Juga bisa dipakai di UPDATE dan DELETE." },
    { bentuk: "UPDATE tabel SET kolom = nilai WHERE syarat", arti: "Mengubah baris yang memenuhi syarat. Tanpa WHERE, semua baris berubah." },
    { bentuk: "DELETE FROM tabel WHERE syarat", arti: "Menghapus baris yang memenuhi syarat. Tanpa WHERE, semua baris hilang." },
    { kelompok: "Mengubah struktur", bentuk: "ALTER TABLE t ADD COLUMN nama tipe DEFAULT nilai", arti: "Menambah kolom. Tanpa DEFAULT, baris lama berisi NULL." },
    { bentuk: "ALTER TABLE t DROP COLUMN nama", arti: "Membuang kolom beserta isinya." },
    { bentuk: "ALTER TABLE t RENAME COLUMN lama TO baru", arti: "Mengganti nama kolom. Isinya tetap." },
    { bentuk: "ALTER TABLE t RENAME TO nama_baru", arti: "Mengganti nama tabel." },
    { bentuk: "ALTER TABLE t ALTER COLUMN nama TYPE tipe USING rumus", arti: "Mengganti tipe. USING menjelaskan cara mengubah nilai lama." },
    { bentuk: "ALTER TABLE t ALTER COLUMN nama SET NOT NULL", arti: "Mewajibkan kolom. Ditolak kalau sudah ada NULL. DROP NOT NULL mencabutnya." },
    { bentuk: "ALTER TABLE t ALTER COLUMN nama SET DEFAULT nilai", arti: "Nilai bawaan baru, hanya untuk baris berikutnya. DROP DEFAULT mencabutnya." },
    { bentuk: "ALTER TABLE t ADD PRIMARY KEY (kolom)", arti: "Memasang kunci utama. Ditolak kalau data lama dobel atau NULL." },
    { bentuk: "ALTER TABLE t ADD UNIQUE (kolom)", arti: "Memasang aturan unik." },
    { bentuk: "ALTER TABLE t ADD CONSTRAINT nama CHECK (syarat)", arti: "Memasang CHECK. Semua baris lama diperiksa dulu." },
    { bentuk: "ALTER TABLE t DROP CONSTRAINT nama", arti: "Mencabut satu aturan menurut namanya." },
  ],
  tsql: [
    { pg: "text, boolean, uuid", tsql: "nvarchar(max), bit, uniqueidentifier", note: "UUID acak di SQL Server dibuat dengan NEWID()." },
    { pg: "timestamp, timestamptz", tsql: "datetime2, datetimeoffset", note: "Hati-hati: <code>timestamp</code> di SQL Server bukan waktu sama sekali. Itu nama lain <code>rowversion</code>, angka yang naik setiap baris berubah. datetimeoffset menyimpan selisih zonanya." },
    { pg: "nilai numeric(14,2) generated always as (rumus) stored", tsql: "nilai as (rumus) persisted", note: "Disebut computed column. Tanpa PERSISTED, nilainya tidak disimpan." },
    { pg: "on delete restrict", tsql: "on delete no action", note: "SQL Server mengenal NO ACTION, CASCADE, SET NULL, dan SET DEFAULT. Bawaannya NO ACTION, yang menolak." },
    { pg: "category_name text unique (beberapa baris boleh NULL)", tsql: "category_name nvarchar(100) unique (hanya satu NULL)", note: "Dokumentasi SQL Server menyatakan constraint UNIQUE mengizinkan NULL, tetapi hanya satu NULL per kolom. Di PostgreSQL, NULL tidak dianggap kembar, jadi banyak baris boleh sama-sama NULL. Kalau ingin PostgreSQL menolak NULL kedua, tulis <code>unique nulls not distinct</code>." },
    { pg: "id integer generated always as identity", tsql: "id int identity(1,1)", note: "Keduanya membuat nomor urut otomatis. Di PostgreSQL, ALWAYS menolak nilai yang diisi sendiri kecuali dengan OVERRIDING SYSTEM VALUE; di SQL Server, mengisi nilai sendiri butuh SET IDENTITY_INSERT ON. IDENTITY di SQL Server tidak menjamin nilainya unik atau tanpa lompatan; pasang PRIMARY KEY atau UNIQUE. PostgreSQL juga punya tipe <code>serial</code>, cara khas PostgreSQL untuk hal yang sama; identity adalah cara standar SQL." },
    { pg: "insert … returning *", tsql: "insert … output inserted.* values …", note: "OUTPUT ditulis sebelum VALUES (di UPDATE sebelum WHERE). Awalan <code>inserted.</code> berisi nilai baru dan <code>deleted.</code> berisi nilai lama, mirip <code>new.</code> dan <code>old.</code> di PostgreSQL 18." },
    { pg: "alter table t add column c text", tsql: "alter table t add c nvarchar(100)", note: "SQL Server tidak memakai kata COLUMN setelah ADD, tapi memakainya di DROP COLUMN." },
    { pg: "alter table t rename column a to b", tsql: "exec sp_rename 'skema.t.a', 'b', 'COLUMN'", note: "Di SQL Server, nama kolom diganti dengan prosedur sistem sp_rename, bukan ALTER TABLE." },
    { pg: "(tidak ada)", tsql: "go", note: "GO bukan perintah T-SQL. GO adalah tanda pemisah <i>batch</i> (kelompok perintah yang dikirim bersama ke server) yang dikenali alat seperti SSMS (SQL Server Management Studio, aplikasi untuk menulis dan menjalankan query) dan sqlcmd (alat baris perintah). GO harus di baris sendiri. CREATE SCHEMA di SQL Server harus dijalankan sebagai batch tersendiri, jadi biasanya ditulis <code>create schema latihan;</code> lalu <code>go</code> di baris berikutnya." },
  ],
  summary: [
    "DDL (CREATE, ALTER, DROP) mengubah struktur; DML (INSERT, UPDATE, DELETE, MERGE) mengubah isi.",
    "<code>INSERT</code> memasangkan nilai ke kolom menurut urutan, bukan nama. Selalu tulis daftar kolomnya.",
    "Constraint (<code>NOT NULL</code>, <code>UNIQUE</code>, <code>PRIMARY KEY</code>, <code>REFERENCES</code>, <code>CHECK</code>) menolak data yang salah. CHECK meloloskan NULL. <code>DEFAULT</code> mengisi kolom yang tidak disebut.",
    "Pilih tipe yang sempit: <code>numeric</code> untuk uang, <code>timestamptz</code> untuk saat yang pasti, <code>date</code> untuk tanggal.",
    "<code>ON DELETE CASCADE</code>, <code>RESTRICT</code>, dan <code>SET NULL</code> menentukan nasib baris yang merujuk. Kolom terhitung diisi database sendiri.",
  ],
  drills,
};
