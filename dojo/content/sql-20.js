// Mengubah dan memuat data: UPDATE, DELETE, COPY, upsert, MERGE, TRUNCATE, DROP, dan transaksi. Lanjutan dari sql-12.
import { drills } from "./soal/sql-20.js";

// Rumus perapian berkas pemasok dari bab 4.
const SKU = "'TK-' || substring(replace(upper(trim(sku_text)), '-', '') from 3)";
const HARGA = "nullif(replace(replace(replace(replace(case when price_text like '%,00' then left(price_text, length(price_text) - 3) else price_text end, 'Rp', ''), ' ', ''), '.', ''), ',', ''), '')::numeric";
const TANGGAL = "case when effective_date_text like '__/__/____' then to_date(effective_date_text, 'DD/MM/YYYY') else to_date(effective_date_text, 'YYYY-MM-DD') end";

// Buku catatan retur versi beraturan, berisi tiga retur pertama.
const BUKU = "create schema latihan;\ncreate table latihan.catatan_retur (\n  return_id integer primary key,\n  order_id  integer not null,\n  line_no   integer not null,\n  qty       integer not null check (qty > 0),\n  alasan    text not null,\n  status    text not null default 'diterima',\n  unique (order_id, line_no),\n  foreign key (order_id, line_no) references app.order_items (order_id, line_no)\n);\ninsert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)\nvalues (900121, 104438, 1, 1, 'rusak'),\n       (900125, 104488, 1, 3, 'rusak'),\n       (900126, 104494, 1, 1, 'rusak');";

const SALINAN_PRODUK = "create schema latihan;\ncreate table latihan.produk as\nselect product_id, sku, product_name, brand, list_price, is_active from app.products;";

const HARGA_BARU = `${SALINAN_PRODUK}
create table latihan.harga_baru (sku text, harga numeric(12,2));
insert into latihan.harga_baru values ('TK-10021', 109900), ('TK-10035', 99900), ('TK-99000', 49900);`;

const SALINAN_UPLOAD = "create schema latihan;\ncreate table latihan.upload as\nselect * from raw.supplier_price_upload;";

const DAFTAR_AKTIF = `create table latihan.kiriman (return_id integer, order_id integer, line_no integer, qty integer, alasan text, status text);
insert into latihan.kiriman values
  (900125, 104488, 1, 3, 'rusak', 'uang dikembalikan'),
  (900122, 104455, 1, 1, 'berubah pikiran', 'diterima');`;

export default {
  id: "sql-20",
  part: "sql",
  title: "Mengubah dan memuat data dengan aman",
  topik: "UPDATE, DELETE, COPY, upsert, MERGE, TRUNCATE, DROP, transaksi",
  lead: "Buku catatan retur dari bab sebelumnya mulai dipakai, dan isinya harus dibetulkan, dibersihkan, dan dimuat ulang setiap hari. Di akhir bab kamu bisa melakukannya tanpa merusak baris lain dan tanpa membuat data dobel.",
  minutes: 110,
  goals: [
    "Mengubah dan menghapus baris dengan <code>UPDATE</code>, <code>DELETE</code>, dan <code>TRUNCATE</code> secara aman: periksa dulu dengan SELECT, lalu lihat hasilnya dengan <code>RETURNING</code>.",
    "Mengubah atau menghapus baris berdasarkan tabel lain, dan memuat berkas CSV.",
    "Membuat proses muat yang idempoten dengan <code>INSERT … ON CONFLICT</code> dan <code>MERGE</code>.",
    "Menjelaskan transaksi, dan kenapa data latihan di Dojo selalu kembali utuh.",
    "Membatalkan sebagian transaksi dengan <code>SAVEPOINT</code>.",
  ],
  terms: [
    { term: "transaksi", def: "Sekelompok perintah yang diperlakukan sebagai satu kesatuan: semuanya berhasil disimpan, atau semuanya dibatalkan." },
    { term: "idempoten", def: "Sifat perintah yang aman diulang: dijalankan sekali atau dua kali, hasil akhirnya sama." },
    { term: "savepoint", def: "Penanda di tengah transaksi, sehingga pekerjaan sesudahnya bisa dibatalkan tanpa membuang yang sebelumnya." },
    { term: "upsert", def: "Gabungan <i>update</i> dan <i>insert</i>: tambahkan baris kalau belum ada, ubah kalau sudah ada." },
  ],
  introduces: ["UPDATE", "DELETE", "TRUNCATE", "DROP TABLE", "ON CONFLICT", "DO UPDATE", "DO NOTHING", "MERGE", "WHEN MATCHED", "WHEN NOT MATCHED", "NOT MATCHED BY SOURCE"],
  sections: [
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
      latihan: ["sql-12-13"],
    },
    {
      title: "Harga merek Prima naik 5%",
      isi: [
        `<p>Tim pemasaran mengabari harga merek Prima naik 5%. Nilai baru boleh dihitung dari nilai lama, misalnya <code>set list_price = list_price * 1.05</code>. Beberapa kolom diubah sekaligus dengan koma, misalnya <code>set harga = 70000, pemasok = 'CV Mekar Abadi'</code>.</p>
<p>Lakukan dalam tiga langkah. Pertama, lihat dulu barisnya dengan SELECT yang syaratnya sama:</p>`,
        { setup: SALINAN_PRODUK, sql: "select product_id, sku, list_price\nfrom latihan.produk\nwhere brand = 'Prima'\norder by product_id;", note: "latihan.produk adalah salinan app.products. Ada 8 produk Prima. Inilah yang akan berubah." },
        "<p>Kedua, ubah, dan minta database mengembalikan harga sebelum dan sesudahnya:</p>",
        { setup: SALINAN_PRODUK, sql: "update latihan.produk\nset list_price = round(list_price * 1.05)\nwhere brand = 'Prima'\nreturning product_id, old.list_price as harga_lama, new.list_price as harga_baru;", note: "8 baris kembali, sama dengan langkah pertama. Di RETURNING, nama kolom tanpa awalan old atau new berisi nilai baru." },
        `<p>Ketiga, di database sungguhan, kerjakan di dalam transaksi (halaman tentang dua perubahan di akhir bab), supaya bisa dibatalkan kalau jumlahnya tidak cocok.</p>
<p>Kalau <code>where</code>-nya tertinggal, <code>update latihan.produk set list_price = list_price + 1</code> mengubah semua 150 produk, dan tidak ada pertanyaan "yakin?".</p>`,
      ],
      cek: { q: "SELECT dengan syaratmu mengembalikan 8 baris, tetapi UPDATE melaporkan 150 baris berubah. Apa yang kamu lakukan?", opsi: [
        { t: "Batalkan transaksinya, lalu periksa syarat UPDATE", benar: true, kenapa: "150 adalah seluruh produk. Syaratnya hilang atau berbeda dari SELECT." },
        { t: "Simpan saja, lalu perbaiki yang salah satu per satu", kenapa: "Harga lama 142 produk sudah tertimpa dan sulit dikembalikan." },
        { t: "Jalankan UPDATE sekali lagi dengan WHERE", kenapa: "Produk Prima naik dua kali, dan 142 produk lain tetap salah." },
      ] },
      latihan: ["sql-12-06", "sql-12-27"],
    },
    {
      title: "Harga barunya ada di tabel lain",
      isi: [
        `<p>Pemasok mengirim daftar harga baru, dan isinya sudah masuk ke <code>latihan.harga_baru</code>:</p>`,
        { setup: HARGA_BARU, tabel: "select sku, harga from latihan.harga_baru order by sku", judul: "latihan.harga_baru", kolom: ["Kode produk", "Harga baru"], catatan: "TK-99000 tidak ada di daftar produk." },
        `<p>Mengetik satu UPDATE per produk tidak masuk akal. <code>UPDATE … SET … FROM tabel_lain WHERE …</code> mengambil nilai baru dari tabel lain. <code>WHERE</code> di sini memasangkan baris, persis seperti syarat ON di JOIN:</p>`,
        { setup: HARGA_BARU, sql: "update latihan.produk as p\nset list_price = h.harga\nfrom latihan.harga_baru as h\nwhere h.sku = p.sku\nreturning p.sku, old.list_price as sebelum, new.list_price as sesudah;", note: "Hanya 2 baris berubah. TK-99000 tidak punya pasangan, jadi tidak mengubah apa-apa dan tidak memunculkan error." },
        "<p>Lihat apa yang terjadi kalau syarat pasangannya lupa ditulis:</p>",
        { setup: HARGA_BARU, sql: "with hasil as (\n  update latihan.produk as p\n  set list_price = h.harga\n  from latihan.harga_baru as h\n  returning p.product_id\n)\nselect count(*) as produk_berubah from hasil;", note: "150 produk: semuanya, masing-masing diberi salah satu harga dari daftar." },
        `<aside class="jebak"><p>Kalau satu produk punya dua baris di tabel sumber, PostgreSQL memakai salah satunya, tanpa error, dan yang mana tidak bisa dipastikan. Sebelum UPDATE … FROM, pastikan kuncinya unik di sumber dengan <code>group by sku having count(*) &gt; 1</code>.</p></aside>`,
      ],
      cek: { q: "Tabel sumber punya dua harga berbeda untuk TK-10021. Kamu menjalankan UPDATE … FROM. Apa hasilnya?", opsi: [
        { t: "Salah satu harga dipakai, tanpa error", benar: true, kenapa: "Mana yang dipakai tidak bisa dipastikan. Bereskan sumbernya dulu." },
        { t: "Query ditolak karena pasangannya dua", kenapa: "UPDATE … FROM tidak memeriksanya. MERGE yang menolak kasus seperti ini." },
        { t: "Harga terakhir di tabel yang selalu dipakai", kenapa: "Tabel tidak punya urutan bawaan, jadi tidak ada yang namanya terakhir." },
      ] },
      latihan: ["sql-12-22"],
    },
    {
      title: "Berkas pemasok penuh baris dobel",
      isi: [
        `<p>Salinan berkas pemasok, <code>latihan.upload</code>, berisi 61 baris, dan sebagian terketik dua kali. Di sini "dobel" berarti kode produk (setelah dirapikan), teks harga, dan teks tanggalnya sama. Baris bernomor terkecil disimpan, sisanya dibuang. Nama pemasok sengaja tidak dibandingkan, karena ejaannya bisa berbeda: baris 44 ditulis PT Sumber Elektronik, salinannya di baris 61 ditulis PT Rumah Sejahtera.</p>
<p>Ada dua cara. <code>DELETE FROM … USING tabel_lain WHERE …</code> memasangkan baris yang dihapus dengan baris lain, mirip <code>UPDATE … FROM</code>. <code>WHERE EXISTS</code> menanyakan "apakah ada kembaran yang lebih awal?".</p>`,
        { judul: "Membuang salinan", banding: [
          { nama: "USING", sql: `${SALINAN_UPLOAD}\n\nwith hapus as (\n  delete from latihan.upload u\n  using latihan.upload lain\n  where 'TK-' || substring(replace(upper(trim(lain.sku_text)), '-', '') from 3)\n      = 'TK-' || substring(replace(upper(trim(u.sku_text)), '-', '') from 3)\n    and lain.price_text = u.price_text\n    and lain.effective_date_text = u.effective_date_text\n    and lain.row_no < u.row_no\n  returning u.row_no, u.sku_text, u.supplier\n)\nselect * from hapus order by row_no;`, t: "<p>Tujuh baris terhapus, nomor 55 sampai 61. Dari 61 baris tersisa 54.</p>" },
          { nama: "EXISTS", sql: `${SALINAN_UPLOAD}\n\nwith hapus as (\n  delete from latihan.upload u\n  where exists (\n    select 1 from latihan.upload lain\n    where 'TK-' || substring(replace(upper(trim(lain.sku_text)), '-', '') from 3)\n        = 'TK-' || substring(replace(upper(trim(u.sku_text)), '-', '') from 3)\n      and lain.price_text = u.price_text\n      and lain.effective_date_text = u.effective_date_text\n      and lain.row_no < u.row_no\n  )\n  returning row_no, sku_text, supplier\n)\nselect * from hapus order by row_no;`, t: "<p>Tujuh baris yang sama.</p>" },
        ] },
        `<p>Pilih <code>EXISTS</code> kalau kamu hanya perlu tahu ada atau tidaknya pasangan. Pilih <code>USING</code> kalau kolom tabel pasangan juga mau ditampilkan atau dipakai. Kebiasaan amannya sama: jalankan SELECT dengan syarat yang sama dulu, dan hitung barisnya.</p>`,
      ],
      cek: { q: "Kamu lupa menulis <code>lain.row_no &lt; u.row_no</code>. Apa yang terhapus?", opsi: [
        { t: "Semua baris, karena tiap baris cocok dengan dirinya", benar: true, kenapa: "Tanpa syarat nomor, baris selalu menemukan pasangan, yaitu dirinya sendiri." },
        { t: "Hanya baris yang punya kembaran, keduanya", kenapa: "Baris tanpa kembaran pun cocok dengan dirinya sendiri." },
        { t: "Tidak ada, karena syaratnya kurang lengkap", kenapa: "Syarat yang dikurangi justru meloloskan lebih banyak baris." },
      ] },
      latihan: ["sql-12-07", "sql-12-08", "sql-12-28"],
    },
    {
      title: "Berkas CSV-nya masuk lewat mana?",
      isi: [
        `<p>Selama ini tabel <code>raw.supplier_price_upload</code> sudah terisi. Di pekerjaan, kamu yang memasukkan berkasnya. Untuk ribuan baris, mengetik INSERT tidak mungkin. PostgreSQL punya <code>COPY</code>, yang membaca berkas CSV (teks dengan kolom dipisah koma) langsung ke tabel:</p>
<pre class="sql"><code>copy latihan.upload (row_no, sku_text, price_text, effective_date_text, supplier)
from '/data/harga_pemasok.csv'
with (format csv, header true);</code></pre>
<p><code>format csv</code> memberi tahu bentuk berkasnya, <code>header true</code> melewati baris judul. Baris ditambahkan ke isi tabel yang sudah ada, tidak menggantikannya. Kalau satu nilai tidak cocok dengan tipe kolomnya, seluruh perintah gagal. Sejak PostgreSQL 17, <code>on_error ignore</code> membuang baris yang gagal diubah tipenya lalu meneruskan. Itu tidak menolong untuk pelanggaran constraint.</p>
<p>Perhatikan di komputer mana berkasnya berada:</p>
<div class="tw"><table class="t"><tr><th>Perintah</th><th>Berkas dibaca dari</th><th>Catatan</th></tr>
<tr><td><code>COPY</code></td><td>komputer server database</td><td>butuh hak khusus untuk membaca berkas di server</td></tr>
<tr><td><code>\\copy</code></td><td>komputermu</td><td>perintah milik psql (program baris perintah PostgreSQL), ditulis dalam satu baris</td></tr></table></div>
<pre class="sql"><code>\\copy latihan.upload from 'harga_pemasok.csv' with (format csv, header true)</code></pre>
<p>Di SQL Server padanannya <code>BULK INSERT</code>. Berkasnya juga dibaca dari sisi server:</p>
<pre class="sql"><code>bulk insert latihan.upload
from 'C:\\data\\harga_pemasok.csv'
with (format = 'CSV', firstrow = 2);</code></pre>
<p>Kotak-kotak di atas hanya untuk dibaca, karena halaman ini tidak punya berkas maupun server.</p>
<h3>Dari raw ke tabel rapi</h3>
<p>Berkas mentah dimuat apa adanya dulu, semua sebagai teks. Sesudah itu baru dirapikan dengan <code>INSERT … SELECT</code>. Rumusnya dari <a href="#sql-04">bab 4</a>:</p>`,
        { sql: `create schema latihan;\ncreate table latihan.harga_bersih (row_no integer, sku text, harga numeric(12,2), berlaku_mulai date);\n\ninsert into latihan.harga_bersih\nselect row_no,\n       ${SKU},\n       ${HARGA},\n       ${TANGGAL}\nfrom raw.supplier_price_upload;\n\nselect * from latihan.harga_bersih\nwhere row_no in (1, 2, 11, 51, 59)\norder by row_no;`, note: "Semua 61 baris masuk, termasuk yang bermasalah: baris 2 harganya kosong, baris 51 memakai kode yang tidak ada di daftar produk, dan baris 59 salinan baris 11. Tabel tanpa aturan menerima apa saja." },
        `<p>Di seluruh berkas ada 1 baris tanpa harga, 4 baris berkode tidak dikenal (nomor 51 sampai 54), dan 7 salinan (nomor 55 sampai 61).</p>`,
      ],
      cek: { q: "Berkas CSV ada di laptopmu, database-nya di server kantor. Mana yang kamu pakai dari psql?", opsi: [
        { t: "<code>\\copy</code>", benar: true, kenapa: "psql membaca berkas di laptopmu lalu mengirim isinya ke server." },
        { t: "<code>copy … from</code> dengan alamat di laptop", kenapa: "Server mencari alamat itu di dirinya sendiri, jadi berkasnya tidak ketemu." },
        { t: "<code>insert … select</code> dari nama berkas", kenapa: "SELECT membaca tabel, bukan berkas di laptop." },
      ] },
      latihan: ["sql-12-23"],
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
      latihan: ["sql-12-10", "sql-12-11"],
    },
    {
      title: "Daftar harga terbaru dari berkas yang sama",
      isi: [
        `<p>Berkas pemasok yang sudah dirapikan (<code>latihan.harga_bersih</code>) akan dimuat ke daftar harga terbaru, satu baris per kode produk. Bentuk umumnya dua:</p>
<pre class="sql"><code>insert into tabel (…) values (…) on conflict (kolom) do nothing;
insert into tabel (…) values (…) on conflict (kolom) do update set kolom = excluded.kolom;</code></pre>
<p>Berkasnya punya baris dobel. Satu perintah <code>do update</code> tidak boleh membawa dua baris berkunci sama, jadi salinannya dibuang dulu dengan DISTINCT. Perintahnya sengaja ditulis dua kali:</p>`,
        { setup: `create schema latihan;\ncreate table latihan.harga_bersih as\nselect row_no, ${SKU} as sku, ${HARGA} as harga, ${TANGGAL} as berlaku_mulai\nfrom raw.supplier_price_upload;`, sql: "create table latihan.harga_terbaru (\n  sku           text primary key,\n  harga         numeric(12,2),\n  berlaku_mulai date not null\n);\n\ninsert into latihan.harga_terbaru (sku, harga, berlaku_mulai)\nselect distinct sku, harga, berlaku_mulai from latihan.harga_bersih\non conflict (sku) do update\n  set harga = excluded.harga, berlaku_mulai = excluded.berlaku_mulai;\n\ninsert into latihan.harga_terbaru (sku, harga, berlaku_mulai)\nselect distinct sku, harga, berlaku_mulai from latihan.harga_bersih\non conflict (sku) do update\n  set harga = excluded.harga, berlaku_mulai = excluded.berlaku_mulai;\n\nselect count(*) as jumlah_kode from latihan.harga_terbaru;", note: "54 kode produk, baik sesudah sekali maupun dua kali. Empat di antaranya tidak ada di <code>app.products</code>. DISTINCT membuang 7 baris dobel dari 61." },
        "<p>Sekarang tabel tanpa PRIMARY KEY dan tanpa UNIQUE. <code>on conflict do nothing</code> tanpa menyebut kolom tetap boleh ditulis, tetapi lihat hasilnya:</p>",
        { sql: "create schema latihan;\ncreate table latihan.bebas (id integer, isi text);\n\ninsert into latihan.bebas values (1, 'a') on conflict do nothing;\ninsert into latihan.bebas values (1, 'a') on conflict do nothing;\n\nselect * from latihan.bebas;", note: "Dua baris kembar. Tidak ada aturan yang bisa bentrok, jadi tidak ada yang dilewati." },
      ],
      cek: { q: "Perintah <code>on conflict (sku) do update</code> gagal dengan pesan <code>cannot affect row a second time</code>. Penyebabnya?", opsi: [
        { t: "Sumbernya membawa dua baris dengan sku yang sama", benar: true, kenapa: "Buang atau pilih salah satunya di SELECT sebelum dimuat." },
        { t: "Perintah itu sudah pernah dijalankan kemarin", kenapa: "Menjalankan ulang justru aman. Masalahnya ada di dalam satu kiriman." },
        { t: "Tabel tujuannya belum punya primary key", kenapa: "Tanpa kunci, pesannya berbeda: tidak ada aturan yang cocok dengan ON CONFLICT." },
      ] },
      latihan: ["sql-12-29"],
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
      title: "Retur yang tidak ada lagi di daftar",
      isi: [
        `<p>Sistem pusat sekarang mengirim daftar <b>lengkap</b> retur yang masih berlaku: matras (900125) dan satu retur baru (900122). Retur 900121 dan 900126 tidak disebut. <code>WHEN NOT MATCHED</code> tidak menangkapnya, karena itu untuk baris sumber yang belum ada di tujuan. Kebalikannya adalah <code>WHEN NOT MATCHED BY SOURCE</code>: baris <b>tujuan</b> yang tidak punya pasangan di sumber. Tindakannya boleh <code>update</code>, <code>delete</code>, atau <code>do nothing</code>. Tersedia sejak PostgreSQL 17.</p>`,
        { setup: BUKU, sql: `${DAFTAR_AKTIF}\n\nmerge into latihan.catatan_retur as t\nusing latihan.kiriman as s on t.return_id = s.return_id\nwhen matched then\n  update set status = s.status\nwhen not matched then\n  insert (return_id, order_id, line_no, qty, alasan, status)\n  values (s.return_id, s.order_id, s.line_no, s.qty, s.alasan, s.status)\nwhen not matched by source then\n  update set status = 'tidak ada di sistem';\n\nselect return_id, qty, status from latihan.catatan_retur order by return_id;`, note: "900121 dan 900126 ditandai, 900125 diubah, 900122 ditambahkan. Di cabang ini tidak ada baris sumber, jadi nilai dari s tidak bisa dipakai." },
        `<p>Menandai lebih aman daripada menghapus. Kalau cabang itu berisi <code>delete</code> dan kiriman sore itu hanya berisi <b>perubahan hari ini</b>, bukan daftar lengkap, semua retur lama ikut terhapus. Kalau sebagian baris tujuan memang tidak boleh disentuh, beri syarat: <code>when not matched by source and t.status = 'diterima' then …</code>.</p>
<aside class="jebak"><p>Sebelum memakai cabang ini, tanyakan ke pemilik sumber: kiriman ini daftar lengkap atau hanya perubahan? Periksa juga bahwa kirimannya tidak kosong.</p></aside>`,
      ],
      cek: { q: "Berkas harian hanya berisi pesanan yang berubah hari itu. Kamu menambahkan <code>when not matched by source then delete</code>. Apa akibatnya?", opsi: [
        { t: "Semua pesanan yang tidak berubah hari itu terhapus", benar: true, kenapa: "Bagi MERGE, baris yang tidak disebut sumber adalah baris tanpa pasangan." },
        { t: "Hanya pesanan yang dibatalkan yang terhapus", kenapa: "MERGE tidak tahu alasan sebuah baris tidak ada di kiriman." },
        { t: "Tidak ada, karena sumbernya tidak menyebut pesanan lain", kenapa: "Justru karena tidak disebut, baris itu masuk cabang ini." },
      ] },
      latihan: ["sql-12-24"],
    },
    {
      title: "Mengosongkan, atau membuang?",
      isi: [
        `<p>Salinan berkas pemasok akan diisi ulang dengan berkas bulan depan. <code>TRUNCATE tabel</code> mengosongkan seluruh tabel sekaligus. Kolom dan aturannya tetap ada.</p>`,
        { setup: SALINAN_UPLOAD, sql: "truncate latihan.upload;\n\nselect count(*) as sisa_baris from latihan.upload;", note: "Semua 61 baris hilang, tabelnya tinggal kosong." },
        `<div class="tw"><table class="t"><tr><th></th><th>DELETE</th><th>TRUNCATE</th></tr>
<tr><td>Bisa pakai WHERE</td><td>ya</td><td>tidak, selalu semua baris</td></tr>
<tr><td>Cara kerja</td><td>mencari lalu menandai baris satu per satu</td><td>tidak membaca isinya, jadi jauh lebih cepat</td></tr>
<tr><td>Ruang di disk</td><td>belum langsung kembali</td><td>langsung kembali</td></tr>
<tr><td>Selama berjalan</td><td>orang lain masih bisa membaca</td><td>orang lain menunggu, termasuk yang hanya membaca</td></tr>
<tr><td>Di dalam transaksi</td><td>bisa dibatalkan</td><td>bisa dibatalkan</td></tr></table></div>
<p>Pakai TRUNCATE untuk mengosongkan tabel penampung sebelum diisi ulang. Pakai DELETE kalau hanya sebagian baris, atau orang lain harus tetap bisa membaca.</p>
<h3>DROP: tabelnya ikut hilang</h3>
<p><code>DROP TABLE nama</code> menghapus tabel beserta isinya. Skrip pemuat sering diawali dengan membuang hasil kemarin. Pada hari pertama tabelnya belum ada, dan DROP biasa gagal:</p>`,
        { sql: "create schema latihan;\ndrop table latihan.salinan;", galat: "42P01" },
        "<p><code>DROP TABLE IF EXISTS</code> membuang tabelnya kalau ada, dan diam saja kalau tidak ada:</p>",
        { sql: "create schema latihan;\ndrop table if exists latihan.salinan;\ncreate table latihan.salinan as select * from raw.supplier_price_upload;\n\nselect count(*) as jumlah_baris from latihan.salinan;", note: "Skrip ini bisa dijalankan hari pertama maupun hari berikutnya." },
        `<p><code>drop schema latihan cascade</code> menghapus skema beserta semua isinya. Tidak satu pun dari perintah ini meminta konfirmasi, jadi baca ulang nama skema dan tabelnya.</p>
<p>Tabel yang dirujuk foreign key tabel lain dilindungi:</p>
<pre class="sql"><code>ERROR: cannot truncate a table referenced in a foreign key constraint
HINT: Truncate table "c" at the same time, or use TRUNCATE ... CASCADE.
ERROR: cannot drop table latihan.p because other objects depend on it
HINT: Use DROP ... CASCADE to drop the dependent objects too.</code></pre>
<p><code>CASCADE</code> menerobos perlindungan itu: TRUNCATE ikut mengosongkan tabel yang merujuk, DROP ikut membuang aturan yang bergantung. Pakai hanya kalau kamu tahu persis apa yang ikut kena.</p>`,
      ],
      cek: { q: "Kamu perlu mengosongkan buku catatan untuk diisi ulang dari nol, strukturnya tetap. Mana yang tepat?", opsi: [
        { t: "<code>drop table latihan.catatan_retur</code>", kenapa: "Tabelnya ikut hilang, beserta semua constraint. Kamu harus membuatnya lagi." },
        { t: "<code>truncate latihan.catatan_retur</code>", benar: true, kenapa: "Isinya kosong, kolom dan aturannya tetap." },
        { t: "<code>alter table latihan.catatan_retur drop column return_id</code>", kenapa: "Itu membuang satu kolom, bukan mengosongkan baris." },
      ] },
      latihan: ["sql-12-25"],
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
    {
      title: "Membatalkan sebagian saja",
      isi: [
        `<p>Kamu memasukkan dua retur dalam satu transaksi. Yang pertama benar, yang kedua ternyata salah ketik. <code>ROLLBACK</code> membuang keduanya. <code>SAVEPOINT nama</code> memasang penanda di tengah transaksi, dan <code>ROLLBACK TO SAVEPOINT nama</code> hanya membatalkan pekerjaan sesudah penanda itu:</p>
<pre class="sql"><code>begin;
insert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)
values (900122, 104455, 1, 1, 'berubah pikiran');

savepoint sebelum_kedua;          -- penanda
insert into latihan.catatan_retur (return_id, order_id, line_no, qty, alasan)
values (900127, 104488, 9, 1, 'rusak');   -- gagal: baris barang tidak ada

rollback to savepoint sebelum_kedua;      -- buang yang sesudah penanda saja
commit;                                   -- retur 900122 tersimpan</code></pre>
<p>Ingat bahwa sesudah satu perintah gagal, transaksi PostgreSQL menolak perintah lain. <code>ROLLBACK TO SAVEPOINT</code> memulihkannya, sehingga transaksinya bisa diteruskan. Penanda itu sendiri tetap ada dan bisa dipakai lagi. <code>RELEASE SAVEPOINT nama</code> membuang penanda tanpa membatalkan apa pun. Tidak ada yang tersimpan permanen sebelum <code>commit</code>.</p>
<p>Program pemuat data memakainya untuk mencoba satu kelompok baris, mencatat yang gagal, lalu meneruskan tanpa mengulang dari awal. Seperti transaksi, SAVEPOINT tidak bisa dicoba di halaman ini.</p>`,
      ],
      cek: { q: "Urutannya: <code>begin</code>, INSERT A, <code>savepoint s</code>, INSERT B, <code>rollback to savepoint s</code>, INSERT C, <code>commit</code>. Apa yang tersimpan?", opsi: [
        { t: "A dan C", benar: true, kenapa: "Hanya pekerjaan antara penanda dan ROLLBACK TO yang dibuang." },
        { t: "Hanya C", kenapa: "A dikerjakan sebelum penanda, jadi tidak ikut dibatalkan." },
        { t: "A, B, dan C", kenapa: "B dikerjakan sesudah penanda dan sudah dibatalkan." },
      ] },
      latihan: ["sql-12-26"],
    },
  ],
  perintah: [
    { kelompok: "Mengubah dan menghapus baris", bentuk: "UPDATE tabel SET kolom1 = nilai, kolom2 = nilai\nWHERE syarat", arti: "Mengubah baris yang memenuhi syarat. Tanpa WHERE, semua baris berubah." },
    { bentuk: "UPDATE tabel AS t SET kolom = s.kolom\nFROM sumber AS s\nWHERE s.kunci = t.kunci", arti: "Mengambil nilai baru dari tabel lain. Kunci harus unik di sumber." },
    { bentuk: "UPDATE … RETURNING old.kolom, new.kolom", arti: "Nilai sebelum dan sesudah diubah (PostgreSQL 18)." },
    { bentuk: "DELETE FROM tabel WHERE syarat", arti: "Menghapus baris yang memenuhi syarat. Tanpa WHERE, semua baris hilang." },
    { bentuk: "DELETE FROM tabel AS t\nUSING lain AS s\nWHERE s.kunci = t.kunci AND syarat", arti: "Menghapus dengan memasangkan ke tabel lain." },
    { bentuk: "DELETE FROM tabel AS t\nWHERE EXISTS (SELECT 1 FROM lain AS s WHERE s.kunci = t.kunci)", arti: "Menghapus baris yang punya pasangan. NOT EXISTS untuk yang tidak punya." },
    { bentuk: "TRUNCATE tabel", arti: "Mengosongkan seluruh tabel dengan cepat. Tidak bisa diberi WHERE." },
    { bentuk: "TRUNCATE tabel CASCADE", arti: "Ikut mengosongkan tabel yang merujuknya." },
    { kelompok: "Membuang tabel", bentuk: "DROP TABLE nama", arti: "Menghapus tabel dan isinya. Gagal kalau tabelnya tidak ada." },
    { bentuk: "DROP TABLE IF EXISTS nama", arti: "Sama, tetapi tidak gagal kalau tabelnya tidak ada." },
    { bentuk: "DROP SCHEMA nama CASCADE", arti: "Menghapus skema beserta semua isinya, tanpa konfirmasi." },
    { kelompok: "Memuat ulang dengan aman", bentuk: "INSERT … ON CONFLICT (kolom) DO NOTHING", arti: "Baris yang bentrok dengan kunci dilewati. Butuh PRIMARY KEY atau UNIQUE." },
    { bentuk: "INSERT … ON CONFLICT (kolom) DO UPDATE\nSET kolom = excluded.kolom", arti: "Upsert: baris yang bentrok diubah. excluded adalah baris yang mau masuk." },
    { bentuk: "MERGE INTO tujuan AS t\nUSING sumber AS s ON t.kunci = s.kunci\nWHEN MATCHED THEN UPDATE SET kolom = s.kolom\nWHEN NOT MATCHED THEN INSERT (kolom) VALUES (s.kolom)", arti: "Ubah yang cocok dan tambahkan yang belum ada dalam satu perintah." },
    { bentuk: "WHEN MATCHED AND syarat THEN DELETE", arti: "Cabang MERGE yang menghapus. Cabang diperiksa dari atas." },
    { bentuk: "WHEN NOT MATCHED BY SOURCE THEN UPDATE SET kolom = nilai", arti: "Untuk baris tujuan yang tidak ada di sumber. Bahaya kalau sumbernya bukan daftar lengkap." },
    { bentuk: "MERGE … RETURNING merge_action()", arti: "Menyebut tindakan untuk setiap baris: INSERT, UPDATE, atau DELETE." },
    { kelompok: "Transaksi dan memuat berkas", bentuk: "BEGIN", arti: "Memulai transaksi.", lain: true },
    { bentuk: "COMMIT", arti: "Menyimpan semua perubahan transaksi.", lain: true },
    { bentuk: "ROLLBACK", arti: "Membatalkan semua perubahan transaksi.", lain: true },
    { bentuk: "SAVEPOINT nama", arti: "Memasang penanda di dalam transaksi.", lain: true },
    { bentuk: "ROLLBACK TO SAVEPOINT nama", arti: "Membatalkan pekerjaan sesudah penanda saja.", lain: true },
    { bentuk: "RELEASE SAVEPOINT nama", arti: "Membuang penanda tanpa membatalkan apa pun.", lain: true },
    { bentuk: "COPY tabel (kolom) FROM '/alamat/berkas.csv'\nWITH (FORMAT csv, HEADER true)", arti: "Memuat berkas yang ada di komputer server.", lain: true },
    { bentuk: "\\copy tabel from 'berkas.csv' with (format csv, header true)", arti: "Perintah psql: memuat berkas dari komputermu.", lain: true },
    { bentuk: "BULK INSERT tabel FROM 'berkas.csv'\nWITH (FORMAT = 'CSV', FIRSTROW = 2)", arti: "Padanan COPY di SQL Server.", lain: true },
  ],
  tsql: [
    { pg: "update t as p set c = h.c from h where h.k = p.k", tsql: "update p set c = h.c from t as p join h on h.k = p.k", note: "Di SQL Server, sesudah UPDATE disebut aliasnya, lalu pasangannya ditulis dengan JOIN." },
    { pg: "delete from t using h where …", tsql: "delete t from t join h on …", note: "" },
    { pg: "copy t from '…' with (format csv, header true)", tsql: "bulk insert t from '…' with (format = 'CSV', firstrow = 2)", note: "FORMAT CSV ada sejak SQL Server 2017. Tanpa MAXERRORS, batas baris gagal bawaannya 10. BULK INSERT tidak memeriksa CHECK dan FOREIGN KEY, kecuali ditambah CHECK_CONSTRAINTS. COPY selalu memeriksanya." },
    { pg: "when not matched by source then …", tsql: "when not matched by source then …;", note: "Bentuknya sama. SQL Server membolehkan UPDATE atau DELETE di cabang ini." },
    { pg: "savepoint s; rollback to savepoint s;", tsql: "save transaction s; rollback transaction s;", note: "Nama savepoint di SQL Server paling panjang 32 karakter." },
    { pg: "delete … returning *", tsql: "delete from t output deleted.* where …", note: "" },
    { pg: "insert … on conflict (k) do update set …", tsql: "merge …; atau update …; lalu insert … where not exists (…)", note: "Panduan migrasi Microsoft dari PostgreSQL mengganti ON CONFLICT dengan MERGE. IF NOT EXISTS (…) INSERT saja hanya sepadan dengan DO NOTHING: baris yang sudah ada tidak diubah." },
    { pg: "merge into t using s on … when matched then …", tsql: "merge t using s on … when matched then …;", note: "Bentuknya mirip. MERGE di SQL Server <b>wajib</b> diakhiri titik koma; tanpa itu muncul error 10713. RETURNING merge_action() di PostgreSQL berpadanan dengan OUTPUT $action." },
    { pg: "truncate latihan.upload", tsql: "truncate table latihan.upload", note: "Kata TABLE wajib di SQL Server, tidak wajib di PostgreSQL. SQL Server mengembalikan nomor IDENTITY ke awal setelah TRUNCATE; PostgreSQL tidak, kecuali ditulis RESTART IDENTITY. SQL Server tidak bisa TRUNCATE tabel yang dirujuk foreign key; PostgreSQL bisa dengan CASCADE. Di keduanya, TRUNCATE di dalam transaksi bisa dibatalkan." },
    { pg: "drop table if exists t", tsql: "drop table if exists t", note: "IF EXISTS ada sejak SQL Server 2016. Menurut dokumentasi SQL Server, DROP TABLE tidak bisa menghapus tabel yang dirujuk foreign key; foreign key atau tabel yang merujuk harus dihapus dulu." },
    { pg: "begin; … commit;", tsql: "begin transaction; … commit;", note: "Di keduanya, perintah yang ditulis tanpa BEGIN langsung tersimpan begitu selesai. SQL Server menyebutnya <i>autocommit</i>. Bedanya saat ada yang gagal: PostgreSQL menolak semua perintah sesudahnya, sedangkan SQL Server sering hanya membatalkan perintah itu, sehingga COMMIT menyimpan sisanya. Tulis <code>SET XACT_ABORT ON</code> supaya seluruh transaksi dibatalkan." },
  ],
  summary: [
    "UPDATE dan DELETE tanpa WHERE mengenai semua baris. Jalankan SELECT dengan WHERE yang sama dulu, lalu pakai <code>RETURNING</code> untuk melihat baris yang berubah.",
    "<code>TRUNCATE</code> mengosongkan seluruh tabel; <code>DROP</code> menghapus tabelnya. Keduanya tanpa konfirmasi.",
    "Perintah idempoten aman diulang. <code>ON CONFLICT</code> butuh PRIMARY KEY atau UNIQUE; <code>MERGE</code> menangani baris yang cocok dan yang belum ada dalam satu perintah.",
    "<code>UPDATE … FROM</code> dan <code>DELETE … USING</code> memakai tabel lain. <code>COPY</code> memuat berkas di server, <code>\\copy</code> dari komputermu.",
    "<code>SAVEPOINT</code> memungkinkan membatalkan sebagian transaksi.",
    "Transaksi menyatukan beberapa perintah: semua disimpan (COMMIT) atau semua dibatalkan (ROLLBACK). Dojo membatalkan setiap jawaban secara otomatis.",
  ],
  drills,
};
