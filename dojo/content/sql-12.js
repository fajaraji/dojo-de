// Bab 12 SQL: membuat skema dan tabel, constraint, INSERT/UPDATE/DELETE, upsert, MERGE, dan transaksi.
import { drills } from "./soal/sql-12.js";

export default {
  id: "sql-12",
  part: "sql",
  title: "Mengubah data dengan aman",
  topik: "CREATE TABLE, constraint, INSERT, UPDATE, DELETE, upsert, MERGE, transaksi",
  lead: "Selama ini kamu hanya membaca data. Di bab ini layanan pelanggan memintamu membuat buku catatan retur sendiri dan merawatnya: mengisi, menolak isian yang salah, membetulkan, dan memuat ulang tanpa membuat data dobel.",
  minutes: 90,
  goals: [
    "Membedakan perintah DDL (mengubah struktur) dan DML (mengubah isi).",
    "Membuat skema dan tabel dengan <code>CREATE SCHEMA</code> dan <code>CREATE TABLE</code>, lalu mengisinya dengan <code>INSERT … VALUES</code> dan <code>INSERT … SELECT</code>.",
    "Memasang constraint (<code>NOT NULL</code>, <code>UNIQUE</code>, <code>PRIMARY KEY</code>, <code>REFERENCES</code>, <code>CHECK</code>) dan nilai bawaan <code>DEFAULT</code>, lalu membaca pesan error saat data ditolak.",
    "Mengubah dan menghapus baris dengan <code>UPDATE</code>, <code>DELETE</code>, dan <code>TRUNCATE</code> secara aman: periksa dulu dengan SELECT, lalu lihat hasilnya dengan <code>RETURNING</code>.",
    "Mengubah struktur tabel dengan <code>ALTER TABLE</code> dan menghapusnya dengan <code>DROP</code>.",
    "Membuat proses muat yang idempoten dengan <code>INSERT … ON CONFLICT</code> dan <code>MERGE</code>.",
    "Menjelaskan transaksi, dan kenapa data latihan di Dojo selalu kembali utuh.",
  ],
  terms: [
    { term: "DDL", def: "<i>Data Definition Language</i>: perintah yang membuat, mengubah, atau menghapus struktur database, misalnya <code>CREATE TABLE</code>, <code>ALTER TABLE</code>, dan <code>DROP TABLE</code>." },
    { term: "DML", def: "<i>Data Manipulation Language</i>: perintah yang menambah, mengubah, atau menghapus isi tabel (barisnya), misalnya <code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code>, dan <code>MERGE</code>." },
    { term: "constraint", def: "Aturan yang dipasang di tabel dan dijaga oleh database. Baris yang melanggar aturan ditolak dengan pesan error, misalnya harga harus lebih dari 0." },
    { term: "transaksi", def: "Sekelompok perintah yang diperlakukan sebagai satu kesatuan: semuanya berhasil disimpan, atau semuanya dibatalkan." },
    { term: "idempoten", def: "Sifat perintah yang aman diulang: dijalankan sekali atau dua kali, hasil akhirnya sama." },
    { term: "upsert", def: "Gabungan <i>update</i> dan <i>insert</i>: tambahkan baris kalau belum ada, ubah kalau sudah ada." },
  ],
  introduces: ["CREATE SCHEMA", "CREATE TABLE", "PRIMARY KEY", "FOREIGN KEY", "REFERENCES", "UNIQUE", "CHECK", "DEFAULT", "INSERT INTO", "INSERT", "VALUES",
    "UPDATE", "SET", "DELETE FROM", "DELETE", "RETURNING", "TRUNCATE", "DROP TABLE", "DROP", "ALTER TABLE", "ON CONFLICT", "DO UPDATE", "DO NOTHING",
    "MERGE", "WHEN MATCHED", "WHEN NOT MATCHED"],
  sections: [
    {
      title: "Layanan pelanggan minta buku catatan retur",
      isi: [
        `<p>Selama ini query-mu hanya membaca. Hari ini layanan pelanggan minta sesuatu yang menulis.</p>
<blockquote class="tiket" lang="en"><b>Customer support, chat</b><p>Can you set up our own return log table and keep it up to date? Don't touch the live data.</p></blockquote>
<p><i>Our own</i> berarti tabel baru, bukan tabel yang sudah ada. <i>Keep it up to date</i> berarti pekerjaanmu tidak selesai setelah tabel dibuat: isinya harus ditambah, dibetulkan, dan dibersihkan. <i>Don't touch the live data</i> berarti data asli TokoKita di <code>app</code> tidak boleh diubah. Semua buatanmu masuk ke skema (kelompok tabel) baru bernama <code>latihan</code>.</p>`,
        { sql: "create schema latihan;\ncreate table latihan.catatan_retur (\n  return_id integer,\n  order_id  integer,\n  line_no   integer,\n  qty       integer,\n  alasan    text,\n  status    text default 'diterima'\n);\n\nselect * from latihan.catatan_retur order by return_id;", expectEmpty: true, note: "Tiga perintah, dipisah titik koma dan dijalankan berurutan. Yang tampil hasil perintah terakhir: judul kolom tanpa satu baris pun. Bukunya sudah ada, isinya belum." },
        `<p><code>CREATE SCHEMA latihan</code> membuat skemanya. <code>CREATE TABLE latihan.catatan_retur (…)</code> membuat tabel kosong: setiap kolom ditulis dengan nama dan tipe datanya. <code>default 'diterima'</code> berarti kolom <code>status</code> otomatis berisi "diterima" kalau tidak kamu isi.</p>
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
      title: "Jumlahnya 30, seharusnya 3",
      isi: [
        `<p>Constraint tidak menangkap semua salah. Retur matras terketik 30 buah, padahal yang dibeli hanya 3. Angka 30 lebih dari 0, jadi lolos. Mengubah isi baris dilakukan dengan <code>UPDATE … SET … WHERE</code>. Beberapa kolom bisa diubah sekaligus, dipisah koma, dan nilai barunya boleh dihitung dari nilai lama, misalnya <code>set qty = qty - 27, status = 'diperiksa'</code>.</p>`,
        { judul: "Membetulkan jumlahnya", banding: [
          { nama: "Lupa WHERE", sql: "create schema latihan;\ncreate table latihan.catatan_retur (\n  return_id integer primary key,\n  order_id  integer not null,\n  line_no   integer not null,\n  qty       integer not null check (qty > 0),\n  alasan    text not null,\n  status    text not null default 'diterima',\n  unique (order_id, line_no),\n  foreign key (order_id, line_no) references app.order_items (order_id, line_no)\n);\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nvalues (900121, 104438, 1, 1, 'rusak'),\n       (900125, 104488, 1, 30, 'rusak'),\n       (900126, 104494, 1, 1, 'rusak');\n\nupdate latihan.catatan_retur set qty = 3;\n\nselect * from latihan.catatan_retur order by return_id;", t: "<p><b>Ketiga baris</b> menjadi 3. Retur yang tadinya 1 buah ikut rusak. PostgreSQL tidak bertanya \"yakin?\".</p>" },
          { nama: "Dengan WHERE", sql: "create schema latihan;\ncreate table latihan.catatan_retur (\n  return_id integer primary key,\n  order_id  integer not null,\n  line_no   integer not null,\n  qty       integer not null check (qty > 0),\n  alasan    text not null,\n  status    text not null default 'diterima',\n  unique (order_id, line_no),\n  foreign key (order_id, line_no) references app.order_items (order_id, line_no)\n);\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nvalues (900121, 104438, 1, 1, 'rusak'),\n       (900125, 104488, 1, 30, 'rusak'),\n       (900126, 104494, 1, 1, 'rusak');\n\nupdate latihan.catatan_retur set qty = 3 where return_id = 900125;\n\nselect * from latihan.catatan_retur order by return_id;", t: "<p>Hanya retur 900125 yang berubah.</p>" },
        ] },
        `<p>Kebiasaan yang menyelamatkan: jalankan dulu <code>select … where</code> dengan syarat yang sama dan hitung barisnya, baru ganti menjadi UPDATE. Tambahkan <code>RETURNING</code> untuk memastikan jumlahnya cocok. Di PostgreSQL 18, <code>old.kolom</code> berisi nilai sebelum diubah dan <code>new.kolom</code> sesudahnya.</p>`,
        { setup: "create schema latihan;\ncreate table latihan.catatan_retur (\n  return_id integer primary key,\n  order_id  integer not null,\n  line_no   integer not null,\n  qty       integer not null check (qty > 0),\n  alasan    text not null,\n  status    text not null default 'diterima',\n  unique (order_id, line_no),\n  foreign key (order_id, line_no) references app.order_items (order_id, line_no)\n);\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nvalues (900121, 104438, 1, 1, 'rusak'),\n       (900125, 104488, 1, 30, 'rusak'),\n       (900126, 104494, 1, 1, 'rusak');", sql: "update latihan.catatan_retur\nset qty = 3\nwhere return_id = 900125\nreturning return_id, old.qty as sebelum, new.qty as sesudah;", note: "Satu baris kembali, dari 30 menjadi 3. Kalau yang kembali tiga baris, syaratmu kurang." },
        `<h3>Retur yang batal</h3>
<p>Pelanggan tali skipping ternyata tidak jadi mengirim barangnya, jadi catatannya dibuang dengan <code>DELETE FROM … WHERE</code>. Kebiasaannya sama: tanpa WHERE, semua baris hilang.</p>`,
        { setup: "create schema latihan;\ncreate table latihan.catatan_retur (\n  return_id integer primary key,\n  order_id  integer not null,\n  line_no   integer not null,\n  qty       integer not null check (qty > 0),\n  alasan    text not null,\n  status    text not null default 'diterima',\n  unique (order_id, line_no),\n  foreign key (order_id, line_no) references app.order_items (order_id, line_no)\n);\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nvalues (900121, 104438, 1, 1, 'rusak'),\n       (900125, 104488, 1, 3, 'rusak'),\n       (900126, 104494, 1, 1, 'rusak');", sql: "delete from latihan.catatan_retur\nwhere return_id = 900126\nreturning *;", note: "Satu baris terhapus dan ditampilkan untuk terakhir kali. Syarat di WHERE boleh memakai subquery dan EXISTS." },
      ],
      cek: { q: "Kamu akan menghapus retur berstatus 'batal'. <code>select</code> dengan syarat itu mengembalikan 4 baris. Setelah <code>delete … returning *</code>, yang kembali 40 baris. Apa yang paling mungkin terjadi?", opsi: [
        { t: "Syarat di DELETE tidak sama dengan syarat di SELECT, atau hilang", benar: true, kenapa: "Jumlah yang tidak cocok adalah tanda untuk berhenti. Di database sungguhan, batalkan transaksinya sebelum disimpan." },
        { t: "RETURNING menghitung setiap kolom sebagai satu baris", kenapa: "RETURNING mengembalikan satu baris untuk setiap baris yang terhapus, sama seperti SELECT." },
        { t: "Ini wajar, DELETE selalu mengembalikan lebih banyak baris", kenapa: "DELETE hanya menghapus baris yang memenuhi syaratnya." },
      ] },
      latihan: ["sql-12-06", "sql-12-13", "sql-12-07"],
    },
    {
      title: "Berkasnya termuat dua kali",
      isi: [
        `<p>Catatan retur sekarang dimuat dari sistem setiap sore. Suatu hari prosesnya macet, kamu menjalankannya ulang, dan ternyata percobaan pertama sebenarnya sudah berhasil. Di tabel tanpa aturan:</p>`,
        { setup: "create schema latihan;\ncreate table latihan.catatan_retur (\n  return_id integer,\n  order_id  integer,\n  line_no   integer,\n  qty       integer,\n  alasan    text,\n  status    text default 'diterima'\n);", sql: "insert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nselect return_id, order_id, line_no, qty, reason\nfrom app.returns\nwhere return_id in (900121, 900125, 900126);\n\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nselect return_id, order_id, line_no, qty, reason\nfrom app.returns\nwhere return_id in (900121, 900125, 900126);\n\nselect return_id, count(*) as jumlah_baris\nfrom latihan.catatan_retur\ngroup by return_id\norder by return_id;", note: "Setiap retur tercatat dua kali. Di tabel ber-PRIMARY KEY, perintah kedua ditolak dan kamu mendapat error." },
        `<p>Perintah yang hasil akhirnya sama, dijalankan sekali atau dua kali, disebut <b>idempoten</b>. Proses muat data harus begitu. <code>INSERT … ON CONFLICT</code> menentukan apa yang terjadi kalau baris baru bentrok dengan baris lama di kolom PRIMARY KEY atau UNIQUE:</p>
<ul><li><code>do nothing</code>: baris yang bentrok dilewati.</li>
<li><code>do update set …</code>: baris lama diubah. <code>excluded</code> adalah nama khusus untuk baris yang tadinya mau dimasukkan.</li></ul>
<p>"Tambahkan kalau belum ada, ubah kalau sudah ada" disebut <b>upsert</b>. Kiriman sore ini berisi dua retur: matras (900125) yang uangnya sudah dikembalikan, dan satu retur baru (900122). Perintahnya sengaja ditulis dua kali.</p>`,
        { setup: "create schema latihan;\ncreate table latihan.catatan_retur (\n  return_id integer primary key,\n  order_id  integer not null,\n  line_no   integer not null,\n  qty       integer not null check (qty > 0),\n  alasan    text not null,\n  status    text not null default 'diterima',\n  unique (order_id, line_no),\n  foreign key (order_id, line_no) references app.order_items (order_id, line_no)\n);\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nvalues (900121, 104438, 1, 1, 'rusak'),\n       (900125, 104488, 1, 3, 'rusak'),\n       (900126, 104494, 1, 1, 'rusak');", sql: "create table latihan.kiriman (return_id integer, order_id integer, line_no integer, qty integer, alasan text, status text);\ninsert into latihan.kiriman values\n  (900125, 104488, 1, 3, 'rusak', 'uang dikembalikan'),\n  (900122, 104455, 1, 1, 'berubah pikiran', 'diterima');\n\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan, status)\nselect return_id, order_id, line_no, qty, alasan, status\nfrom latihan.kiriman\non conflict (return_id) do update\n  set status = excluded.status;\n\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan, status)\nselect return_id, order_id, line_no, qty, alasan, status\nfrom latihan.kiriman\non conflict (return_id) do update\n  set status = excluded.status;\n\nselect * from latihan.catatan_retur order by return_id;", note: "Empat retur, tidak ada yang dobel. 900125 berstatus uang dikembalikan, 900122 ditambahkan sekali. Jalankan kedua kalinya hanya menimpa nilai yang sama." },
        `<aside class="jebak"><p>Tanpa PRIMARY KEY atau UNIQUE, tidak ada yang bisa bentrok, dan <code>on conflict do nothing</code> tetap menghasilkan baris dobel. Selain itu, kalau satu perintah DO UPDATE membawa dua baris berkunci sama, muncul <code>ON CONFLICT DO UPDATE command cannot affect row a second time</code>. Buang dulu yang dobel, misalnya dengan DISTINCT.</p></aside>
<p>Tabel yang sudah telanjur dobel dibersihkan dengan <code>delete … where exists (…)</code>: simpan baris bernomor terkecil dari setiap kembaran, hapus sisanya.</p>`,
      ],
      cek: { q: "Proses muatmu memakai <code>on conflict (return_id) do nothing</code>. Besoknya status retur 900125 berubah di sumber, lalu dimuat lagi. Apa isi tabelmu?", opsi: [
        { t: "Status baru, karena baris itu dikirim lagi", kenapa: "DO NOTHING melewati baris yang bentrok, termasuk semua perubahannya." },
        { t: "Status lama, karena baris yang bentrok dilewati", benar: true, kenapa: "Kalau perubahan harus ikut terbawa, pakai DO UPDATE." },
        { t: "Dua baris 900125, satu lama dan satu baru", kenapa: "PRIMARY KEY tidak mengizinkan dua baris bernomor sama." },
      ] },
      latihan: ["sql-12-10", "sql-12-11", "sql-12-08"],
    },
    {
      title: "Satu perintah untuk ubah, tambah, dan hapus",
      isi: [
        `<p>Kiriman yang sama bisa diolah dengan cara lain. <code>MERGE</code> membandingkan tabel tujuan dengan sumber, lalu kamu menentukan tindakan untuk baris yang punya pasangan dan yang belum.</p>`,
        { setup: "create schema latihan;\ncreate table latihan.catatan_retur (\n  return_id integer primary key,\n  order_id  integer not null,\n  line_no   integer not null,\n  qty       integer not null check (qty > 0),\n  alasan    text not null,\n  status    text not null default 'diterima',\n  unique (order_id, line_no),\n  foreign key (order_id, line_no) references app.order_items (order_id, line_no)\n);\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nvalues (900121, 104438, 1, 1, 'rusak'),\n       (900125, 104488, 1, 3, 'rusak'),\n       (900126, 104494, 1, 1, 'rusak');", sql: "create table latihan.kiriman (return_id integer, order_id integer, line_no integer, qty integer, alasan text, status text);\ninsert into latihan.kiriman values\n  (900125, 104488, 1, 3, 'rusak', 'uang dikembalikan'),\n  (900122, 104455, 1, 1, 'berubah pikiran', 'diterima');\n\nmerge into latihan.catatan_retur as t\nusing latihan.kiriman as s on t.return_id = s.return_id\nwhen matched then\n  update set status = s.status\nwhen not matched then\n  insert (return_id, order_id, line_no, qty, alasan, status)\n  values (s.return_id, s.order_id, s.line_no, s.qty, s.alasan, s.status);\n\nselect * from latihan.catatan_retur order by return_id;", note: "Bacanya: cocokkan menurut nomor retur. Ada pasangannya (<code>when matched</code>), ubah statusnya. Belum ada (<code>when not matched</code>), tambahkan. Hasilnya sama dengan upsert tadi." },
        `<p>MERGE bisa melakukan lebih: <code>delete</code> atau <code>do nothing</code> di cabang <code>matched</code>, syarat tambahan seperti <code>when matched and …</code>, dan <code>when not matched by source</code> untuk baris tujuan yang tidak ada di sumber. Cabang diperiksa dari atas, dan hanya yang pertama cocok yang dijalankan. Satu baris tujuan hanya boleh cocok dengan satu baris sumber, kalau tidak muncul <code>MERGE command cannot affect row a second time</code>.</p>
<p>Polanya sama untuk data besar. <code>raw.orders_batch2</code> adalah kiriman susulan berisi pesanan baru dan pesanan lama yang statusnya berubah. <code>merge_action()</code> menyebut tindakan untuk setiap baris, dan CTE dipakai untuk menghitungnya:</p>`,
        { setup: "create schema latihan;\ncreate table latihan.pesanan as\nselect order_id, status, updated_at from app.orders;\nalter table latihan.pesanan add primary key (order_id);", sql: "with hasil as (\n  merge into latihan.pesanan t\n  using raw.orders_batch2 s on t.order_id = s.order_id\n  when matched then\n    update set status = s.status, updated_at = s.updated_at\n  when not matched then\n    insert (order_id, status, updated_at) values (s.order_id, s.status, s.updated_at)\n  returning merge_action() as tindakan\n)\nselect tindakan, count(*) as jumlah_baris\nfrom hasil\ngroup by tindakan\norder by tindakan;", note: "Dari 12.007 pesanan di salinan itu, 75 diubah statusnya, dan 290 pesanan baru (nomor 112008 sampai 112297) ditambahkan." },
        `<p>Kapan pakai yang mana? Pakai ON CONFLICT kalau proses lain bisa memasukkan kunci yang sama pada saat bersamaan, karena ia tetap mengubah barisnya dan tidak gagal. Pakai MERGE kalau kamu juga perlu menghapus baris, atau butuh syarat berbeda untuk setiap tindakan. Menurut dokumentasi PostgreSQL, keduanya tidak bisa saling menggantikan.</p>`,
      ],
      cek: { q: "Sumber membawa daftar retur yang dibatalkan, dan baris pasangannya di buku catatanmu harus <b>dihapus</b>. Mana yang cocok?", opsi: [
        { t: "<code>insert … on conflict do update</code>", kenapa: "ON CONFLICT hanya bisa melewati atau mengubah baris yang bentrok, tidak menghapusnya." },
        { t: "<code>merge … when matched then delete</code>", benar: true, kenapa: "MERGE bisa menghapus baris yang punya pasangan di sumber." },
        { t: "<code>insert … on conflict do nothing</code>", kenapa: "Baris yang bentrok dibiarkan apa adanya, jadi tidak ada yang terhapus." },
      ] },
      latihan: ["sql-12-12", "sql-12-14"],
    },
    {
      title: "Bolehkah menambah kolom petugas?",
      isi: [
        `<p>Layanan pelanggan ingin tahu siapa yang mencatat setiap retur. Isi tabel tidak perlu dibuang: struktur tabel yang sudah ada diubah dengan <code>ALTER TABLE</code>.</p>`,
        { setup: "create schema latihan;\ncreate table latihan.catatan_retur (\n  return_id integer primary key,\n  order_id  integer not null,\n  line_no   integer not null,\n  qty       integer not null check (qty > 0),\n  alasan    text not null,\n  status    text not null default 'diterima',\n  unique (order_id, line_no),\n  foreign key (order_id, line_no) references app.order_items (order_id, line_no)\n);\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nvalues (900121, 104438, 1, 1, 'rusak'),\n       (900125, 104488, 1, 3, 'rusak'),\n       (900126, 104494, 1, 1, 'rusak');", sql: "alter table latihan.catatan_retur add column petugas text default 'belum dicatat';\nalter table latihan.catatan_retur rename column alasan to alasan_retur;\n\nselect * from latihan.catatan_retur order by return_id;", note: "Tiga baris lama langsung berisi 'belum dicatat' dari DEFAULT. Tanpa DEFAULT, isinya NULL. <code>rename column</code> hanya mengganti nama, isinya tetap." },
        `<p>Bentuk lainnya: <code>drop column</code> (kolom beserta isinya hilang), serta <code>add primary key</code>, <code>add unique</code>, dan <code>add check</code>. Saat constraint dipasang belakangan, PostgreSQL memeriksa semua baris lama dulu. Misalnya memasang primary key di tabel yang sudah dobel:</p>`,
        { setup: "create schema latihan;\ncreate table latihan.catatan_retur (\n  return_id integer,\n  order_id  integer,\n  line_no   integer,\n  qty       integer,\n  alasan    text,\n  status    text default 'diterima'\n);\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nvalues (900121, 104438, 1, 1, 'rusak'),\n       (900125, 104488, 1, 3, 'rusak'),\n       (900126, 104494, 1, 1, 'rusak');\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nvalues (900121, 104438, 1, 1, 'rusak'),\n       (900125, 104488, 1, 3, 'rusak'),\n       (900126, 104494, 1, 1, 'rusak');", sql: "alter table latihan.catatan_retur add primary key (return_id);", galat: "23505" },
        `<p>Bersihkan dulu datanya, baru pasang aturannya. CHECK yang dilanggar baris lama juga ditolak, dengan pesan berakhiran <code>is violated by some row</code>.</p>
<h3>Mengosongkan dan membuang</h3>
<p><code>TRUNCATE tabel</code> mengosongkan seluruh tabel: hasilnya seperti DELETE tanpa WHERE, lebih cepat karena tidak membaca isinya, dan tidak bisa diberi syarat. Tabelnya tetap ada. <code>DROP TABLE</code> menghapus tabel beserta isinya, dan <code>if exists</code> membuatnya tidak error kalau tabelnya memang tidak ada. <code>drop schema latihan cascade</code> menghapus skema beserta semua isinya. Tidak satu pun dari ini meminta konfirmasi.</p>
<p>Tabel yang dirujuk foreign key tabel lain dilindungi:</p>
<pre class="sql"><code>ERROR: cannot truncate a table referenced in a foreign key constraint
ERROR: cannot drop table latihan.p because other objects depend on it</code></pre>
<p><code>CASCADE</code> menerobos perlindungan itu: TRUNCATE ikut mengosongkan tabel yang merujuk, DROP ikut membuang aturan yang bergantung. Pakai hanya kalau kamu tahu persis apa yang ikut kena.</p>`,
      ],
      cek: { q: "Kamu perlu mengosongkan buku catatan untuk diisi ulang dari nol, strukturnya tetap. Mana yang tepat?", opsi: [
        { t: "<code>drop table latihan.catatan_retur</code>", kenapa: "Tabelnya ikut hilang, beserta semua constraint. Kamu harus membuatnya lagi." },
        { t: "<code>truncate latihan.catatan_retur</code>", benar: true, kenapa: "Isinya kosong, kolom dan aturannya tetap." },
        { t: "<code>alter table latihan.catatan_retur drop column return_id</code>", kenapa: "Itu membuang satu kolom, bukan mengosongkan baris." },
      ] },
      latihan: ["sql-12-09"],
    },
    {
      title: "Dua perubahan yang harus jalan bersama",
      isi: [
        `<p>Retur matras disetujui. Dua hal harus berubah: status di buku catatan menjadi "uang dikembalikan", dan uang yang dikembalikan harus dicatat oleh bagian keuangan. Kalau komputermu mati di antara keduanya, buku catatan dan keuangan saling bertentangan.</p>
<p><b>Transaksi</b> mengikat beberapa perintah menjadi satu kesatuan: semuanya disimpan, atau semuanya dibatalkan. Contoh ini memakai tabel rekaan <code>latihan.pengembalian</code> dan hanya untuk dibaca:</p>
<pre class="sql"><code>begin;                                    -- mulai transaksi
update latihan.catatan_retur set status = 'uang dikembalikan' where return_id = 900125;
insert into latihan.pengembalian (return_id, jumlah) values (900125, 194700);
commit;                                   -- simpan keduanya

-- atau, kalau ada yang salah sebelum commit:
rollback;                                 -- batalkan semuanya</code></pre>
<p>Tanpa <code>begin</code>, setiap perintah adalah transaksi sendiri dan langsung disimpan kalau berhasil. Di dalam transaksi, satu perintah yang gagal membuat perintah berikutnya ditolak dengan <code>current transaction is aborted, commands ignored until end of transaction block</code>, sampai kamu menutupnya dengan <code>rollback</code>.</p>
<p>Sekarang kamu tahu cara kerja Dojo. Di PostgreSQL, DDL seperti CREATE TABLE juga ikut transaksi dan bisa dibatalkan. Dojo menjalankan setiap jawaban di antara BEGIN dan ROLLBACK yang ditambahkan otomatis. Itu sebabnya skema <code>latihan</code> hilang setelah hasil tampil, data TokoKita selalu utuh, dan <code>create schema latihan</code> bisa diulang tanpa error. Karena transaksinya sudah diatur Dojo, BEGIN, COMMIT, dan ROLLBACK di jawabanmu akan ditolak. Kalau satu perintah gagal, seluruh jawaban gagal.</p>
<aside class="kerja"><p>Di database sungguhan, UPDATE atau DELETE yang berisiko dibuka dengan <code>begin</code>. Cek jumlah barisnya, baru <code>commit</code>.</p></aside>`,
      ],
      cek: { q: "Di dalam transaksi, UPDATE pertama berhasil, INSERT kedua gagal, lalu kamu mengetik <code>rollback</code>. Bagaimana nasib UPDATE pertama?", opsi: [
        { t: "Tetap tersimpan, karena sudah berhasil", kenapa: "Berhasil di dalam transaksi belum berarti tersimpan. Itu baru terjadi saat COMMIT." },
        { t: "Ikut dibatalkan", benar: true, kenapa: "ROLLBACK membatalkan semua perubahan sejak BEGIN." },
        { t: "Tersimpan setengah, hanya di kolom yang berubah", kenapa: "Transaksi tidak mengenal setengah. Semua disimpan, atau semua dibatalkan." },
      ] },
    },
  ],
  tsql: [
    { pg: "category_name text unique (beberapa baris boleh NULL)", tsql: "category_name nvarchar(100) unique (hanya satu NULL)", note: "Dokumentasi SQL Server menyatakan constraint UNIQUE mengizinkan NULL, tetapi hanya satu NULL per kolom. Di PostgreSQL, NULL tidak dianggap kembar, jadi banyak baris boleh sama-sama NULL. Kalau ingin PostgreSQL menolak NULL kedua, tulis <code>unique nulls not distinct</code>." },
    { pg: "id integer generated always as identity", tsql: "id int identity(1,1)", note: "Keduanya membuat nomor urut otomatis. Di PostgreSQL, ALWAYS menolak nilai yang diisi sendiri kecuali dengan OVERRIDING SYSTEM VALUE; di SQL Server, mengisi nilai sendiri butuh SET IDENTITY_INSERT ON. IDENTITY di SQL Server tidak menjamin nilainya unik atau tanpa lompatan; pasang PRIMARY KEY atau UNIQUE. PostgreSQL juga punya tipe <code>serial</code>, cara khas PostgreSQL untuk hal yang sama; identity adalah cara standar SQL." },
    { pg: "insert … returning *", tsql: "insert … output inserted.* values …", note: "OUTPUT ditulis sebelum VALUES (di UPDATE sebelum WHERE). Awalan <code>inserted.</code> berisi nilai baru dan <code>deleted.</code> berisi nilai lama, mirip <code>new.</code> dan <code>old.</code> di PostgreSQL 18." },
    { pg: "delete … returning *", tsql: "delete from t output deleted.* where …", note: "" },
    { pg: "insert … on conflict (k) do update set …", tsql: "merge …; atau if not exists (select …) insert …", note: "Panduan migrasi Microsoft dari PostgreSQL mengganti ON CONFLICT dengan MERGE. Pakai MERGE, atau periksa dulu dengan IF NOT EXISTS (subquery-nya wajib di dalam tanda kurung)." },
    { pg: "merge into t using s on … when matched then …", tsql: "merge t using s on … when matched then …;", note: "Bentuknya mirip. MERGE di SQL Server <b>wajib</b> diakhiri titik koma; tanpa itu muncul error 10713. RETURNING merge_action() di PostgreSQL berpadanan dengan OUTPUT $action." },
    { pg: "truncate latihan.upload", tsql: "truncate table latihan.upload", note: "Kata TABLE wajib di SQL Server, tidak wajib di PostgreSQL. SQL Server mengembalikan nomor IDENTITY ke awal setelah TRUNCATE; PostgreSQL tidak, kecuali ditulis RESTART IDENTITY. SQL Server tidak bisa TRUNCATE tabel yang dirujuk foreign key; PostgreSQL bisa dengan CASCADE. Di keduanya, TRUNCATE di dalam transaksi bisa dibatalkan." },
    { pg: "alter table t add column c text", tsql: "alter table t add c nvarchar(100)", note: "SQL Server tidak memakai kata COLUMN setelah ADD, tapi memakainya di DROP COLUMN." },
    { pg: "alter table t rename column a to b", tsql: "exec sp_rename 'skema.t.a', 'b', 'COLUMN'", note: "Di SQL Server, nama kolom diganti dengan prosedur sistem sp_rename, bukan ALTER TABLE." },
    { pg: "drop table if exists t", tsql: "drop table if exists t", note: "IF EXISTS ada sejak SQL Server 2016. Menurut dokumentasi SQL Server, DROP TABLE tidak bisa menghapus tabel yang dirujuk foreign key; foreign key atau tabel yang merujuk harus dihapus dulu." },
    { pg: "begin; … commit;", tsql: "begin transaction; … commit;", note: "Di keduanya, perintah yang ditulis tanpa BEGIN langsung tersimpan begitu selesai. SQL Server menyebutnya <i>autocommit</i>." },
    { pg: "(tidak ada)", tsql: "go", note: "GO bukan perintah T-SQL. GO adalah tanda pemisah <i>batch</i> (kelompok perintah yang dikirim bersama ke server) yang dikenali alat seperti SSMS (SQL Server Management Studio, aplikasi untuk menulis dan menjalankan query) dan sqlcmd (alat baris perintah). GO harus di baris sendiri. CREATE SCHEMA di SQL Server harus dijalankan sebagai batch tersendiri, jadi biasanya ditulis <code>create schema latihan;</code> lalu <code>go</code> di baris berikutnya." },
  ],
  summary: [
    "DDL (CREATE, ALTER, DROP) mengubah struktur; DML (INSERT, UPDATE, DELETE, MERGE) mengubah isi.",
    "<code>INSERT</code> memasangkan nilai ke kolom menurut urutan, bukan nama. Selalu tulis daftar kolomnya.",
    "Constraint (<code>NOT NULL</code>, <code>UNIQUE</code>, <code>PRIMARY KEY</code>, <code>REFERENCES</code>, <code>CHECK</code>) menolak data yang salah. CHECK meloloskan NULL. <code>DEFAULT</code> mengisi kolom yang tidak disebut.",
    "UPDATE dan DELETE tanpa WHERE mengenai semua baris. Jalankan SELECT dengan WHERE yang sama dulu, lalu pakai <code>RETURNING</code> untuk melihat baris yang berubah.",
    "<code>TRUNCATE</code> mengosongkan seluruh tabel; <code>DROP</code> menghapus tabelnya. Keduanya tanpa konfirmasi.",
    "Perintah idempoten aman diulang. <code>ON CONFLICT</code> butuh PRIMARY KEY atau UNIQUE; <code>MERGE</code> menangani baris yang cocok dan yang belum ada dalam satu perintah.",
    "Transaksi menyatukan beberapa perintah: semua disimpan (COMMIT) atau semua dibatalkan (ROLLBACK). Dojo membatalkan setiap jawaban secara otomatis.",
  ],
  drills,
};
