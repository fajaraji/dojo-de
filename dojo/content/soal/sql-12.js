// Soal bab sql-12. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.

// Salinan app.products tanpa constraint (CREATE TABLE … AS tidak menyalin constraint).
export const PRODUK = `create schema latihan;
create table latihan.produk as
select product_id, sku, product_name, brand, list_price, is_active from app.products;`;

// Salinan berkas pemasok apa adanya.
export const UPLOAD = `create schema latihan;
create table latihan.upload as
select * from raw.supplier_price_upload;`;

// Salinan status pesanan, dengan primary key.
export const PESANAN = `create schema latihan;
create table latihan.pesanan as
select order_id, status, updated_at from app.orders;
alter table latihan.pesanan add primary key (order_id);`;

export const drills = [
    { id: "sql-12-01", kind: "choice", prompt: "Perintah mana yang termasuk DML?",
      options: ["<code>CREATE TABLE latihan.voucher (…)</code>", "<code>ALTER TABLE latihan.voucher ADD COLUMN aktif boolean</code>", "<code>UPDATE latihan.voucher SET aktif = false WHERE kode = 'HEMAT10'</code>", "<code>DROP TABLE latihan.voucher</code>"], answer: 2,
      why: "UPDATE mengubah isi baris, jadi termasuk DML. CREATE, ALTER, dan DROP mengubah struktur tabel, jadi termasuk DDL.", hint: "DML mengolah isi (baris), DDL mengolah wadahnya." },
    { id: "sql-12-02", kind: "choice", prompt: "Kolom <code>harga</code> punya constraint <code>check (harga &gt; 0)</code> dan tidak punya NOT NULL. Apa yang terjadi kalau kamu memasukkan baris dengan harga NULL?",
      options: ["Ditolak, karena NULL tidak lebih dari 0", "Diterima, karena syaratnya menghasilkan NULL", "Harga otomatis diganti 0", "Ditolak, karena semua kolom wajib diisi"], answer: 1,
      why: "NULL &gt; 0 hasilnya NULL (tidak diketahui), dan CHECK hanya menolak syarat yang hasilnya salah. Supaya harga wajib diisi, tambahkan NOT NULL.", hint: "Ingat logika tiga nilai: benar, salah, tidak diketahui." },
    { id: "sql-12-03", kind: "choice", prompt: "Di skrip SQL Server, apa arti baris <code>GO</code>?",
      options: ["Perintah T-SQL untuk menyimpan transaksi, sama dengan COMMIT", "Tanda pemisah batch yang dikenali SSMS dan sqlcmd", "Perintah untuk menjalankan MERGE", "Pengganti titik koma di akhir setiap perintah"], answer: 1,
      why: "GO tidak pernah dikirim ke server. Alat seperti SSMS dan sqlcmd memakainya untuk memotong skrip menjadi batch yang dikirim satu per satu. GO tidak menyimpan transaksi.", hint: "Ingat bagian pertama bab ini: GO dibaca oleh SSMS dan sqlcmd, bukan oleh server." },
    { id: "sql-12-04", kind: "build", prompt: "Buat skema <code>latihan</code> dan tabel <code>latihan.kategori_induk</code> dengan kolom <code>category_id</code> (integer, PRIMARY KEY) dan <code>category_name</code> (text, NOT NULL, UNIQUE). Lalu isi tabel itu dengan semua kategori paling atas dari <code>app.categories</code> (yang <code>parent_id</code>-nya NULL).",
      verify: "select k.category_id, k.category_name,\n  (select count(*) from information_schema.table_constraints c\n   where c.table_schema = 'latihan' and c.table_name = 'kategori_induk' and c.constraint_type in ('PRIMARY KEY', 'UNIQUE')) as jumlah_constraint\nfrom latihan.kategori_induk k",
      solution: "create schema latihan;\ncreate table latihan.kategori_induk (\n  category_id integer primary key,\n  category_name text not null unique\n);\ninsert into latihan.kategori_induk (category_id, category_name)\nselect category_id, category_name from app.categories where parent_id is null;",
      why: "CREATE SCHEMA dulu, lalu CREATE TABLE dengan constraint di setiap kolom, lalu INSERT … SELECT. Ada 5 kategori paling atas. Pemeriksa juga menghitung constraint PRIMARY KEY dan UNIQUE di tabelmu.", hint: "Tiga perintah: create schema, create table (… primary key, … not null unique), insert into … select … where parent_id is null." },
    { id: "sql-12-05", kind: "build", setup: "create schema latihan;\ncreate table latihan.voucher (\n  kode text primary key,\n  potongan_persen integer not null check (potongan_persen between 1 and 50),\n  aktif boolean not null default true\n);",
      prompt: "Tabel <code>latihan.voucher</code> sudah dibuat otomatis dengan kolom <code>kode</code>, <code>potongan_persen</code>, dan <code>aktif</code> (bawaannya true). Tambahkan dua voucher dalam satu perintah: <code>HEMAT10</code> dengan potongan 10 persen dan <code>HEMAT25</code> dengan potongan 25 persen. Jangan isi kolom <code>aktif</code>; biarkan DEFAULT yang mengisinya.",
      verify: "select kode, potongan_persen, aktif from latihan.voucher",
      solution: "insert into latihan.voucher (kode, potongan_persen)\nvalues ('HEMAT10', 10), ('HEMAT25', 25);",
      why: "Kolom aktif tidak disebut di daftar kolom, jadi diisi nilai bawaannya, true. Dua baris ditulis dalam satu VALUES, dipisah koma.", hint: "insert into latihan.voucher (kode, potongan_persen) values (…), (…);" },
    { id: "sql-12-09", kind: "build", setup: PRODUK,
      prompt: "Tabel <code>latihan.produk</code> (salinan <code>app.products</code>, dibuat otomatis) belum punya constraint. Dengan ALTER TABLE: pasang PRIMARY KEY di <code>product_id</code>, tambahkan kolom <code>catatan</code> (text) dengan nilai bawaan <code>'belum dicek'</code>, dan pasang CHECK supaya <code>list_price</code> harus lebih dari 0.",
      verify: "select\n  (select count(*) from pg_constraint where conrelid = 'latihan.produk'::regclass and contype = 'p') as jumlah_pk,\n  (select count(*) from pg_constraint where conrelid = 'latihan.produk'::regclass and contype = 'c') as jumlah_check,\n  count(*) filter (where catatan = 'belum dicek') as baris_bercatatan\nfrom latihan.produk",
      solution: "alter table latihan.produk add primary key (product_id);\nalter table latihan.produk add column catatan text default 'belum dicek';\nalter table latihan.produk add check (list_price > 0);",
      why: "Tiga ALTER TABLE terpisah (atau satu ALTER TABLE dengan tiga bagian dipisah koma). Semua 150 baris lama mendapat catatan 'belum dicek' dari DEFAULT. Pemeriksa menghitung PRIMARY KEY dan CHECK di tabel sistem PostgreSQL yang mencatat semua constraint (pg_constraint).", hint: "alter table … add primary key (…); alter table … add column … default …; alter table … add check (…);" },
    { id: "sql-12-16", kind: "choice", prompt: "Kolom <code>kode</code> bertipe <code>varchar(8)</code>. Apa yang terjadi kalau kamu menyimpan <code>'TK-10826-A'</code> (10 karakter) lewat INSERT?",
      options: ["Ditolak dengan error", "Disimpan terpotong menjadi 8 karakter", "Disimpan utuh 10 karakter", "Kolomnya otomatis diperlebar"], answer: 0,
      why: "INSERT ke varchar(n) menolak teks yang terlalu panjang. Teks dipotong diam-diam hanya kalau kamu sendiri mengubah tipenya dengan ::varchar(8).", hint: "Batas varchar(n) adalah aturan, seperti constraint." },
    { id: "sql-12-17", kind: "build", setup: "create schema latihan;",
      prompt: "Buat tabel <code>latihan.pengembalian</code> dengan kolom <code>return_id</code> (integer) dan <code>jumlah</code> (angka persis, 12 digit dengan 2 di belakang koma). Isi satu baris: retur 900125 sebesar 194700.",
      verify: "select p.return_id, p.jumlah, (select data_type || ' ' || numeric_precision || ',' || numeric_scale from information_schema.columns where table_schema = 'latihan' and table_name = 'pengembalian' and column_name = 'jumlah') as tipe\nfrom latihan.pengembalian p",
      solution: "create table latihan.pengembalian (\n  return_id integer,\n  jumlah numeric(12,2)\n);\ninsert into latihan.pengembalian (return_id, jumlah) values (900125, 194700);",
      why: "Uang disimpan sebagai numeric(12,2), bukan double precision, supaya totalnya persis.", hint: "numeric(presisi, angka di belakang koma)" },
    { id: "sql-12-18", kind: "match", prompt: "Pilih tipe data untuk setiap kolom.",
      rows: ["Tanggal mulai berlaku harga", "Saat pesanan dibuat, dari pengguna di beberapa zona waktu", "Apakah produk masih dijual", "Pengenal yang dibuat sendiri-sendiri oleh banyak sistem"],
      choices: ["date", "timestamptz", "boolean", "uuid"], answer: [0, 1, 2, 3],
      why: "Tanggal tanpa jam: date. Satu saat yang pasti lintas zona: timestamptz. Ya atau tidak: boolean. Pengenal yang tidak bertabrakan antar sistem: uuid.", hint: "Perhatikan apakah jamnya penting, dan apakah zonanya berbeda." },
    { id: "sql-12-19", kind: "build", setup: "create schema latihan;",
      prompt: "Buat tabel <code>latihan.harga</code> dengan kolom <code>sku</code> (text, wajib, harus ada di <code>app.products (sku)</code>), <code>harga</code> (numeric(12,2), harus lebih dari 0), dan <code>dimuat_pada</code> (timestamptz, wajib, bawaannya <code>now()</code>). Lalu isi satu baris: sku <code>TK-10931</code> dengan harga 63900.",
      verify: "select h.sku, h.harga,\n  h.dimuat_pada is not null as terisi,\n  (select count(*) from pg_constraint where conrelid = 'latihan.harga'::regclass and contype = 'f') as jumlah_fk,\n  (select count(*) from pg_constraint where conrelid = 'latihan.harga'::regclass and contype = 'c') as jumlah_check\nfrom latihan.harga h",
      solution: "create table latihan.harga (\n  sku text not null references app.products (sku),\n  harga numeric(12,2) check (harga > 0),\n  dimuat_pada timestamptz not null default now()\n);\ninsert into latihan.harga (sku, harga) values ('TK-10931', 63900);",
      why: "Aturan satu kolom ditulis di belakang kolomnya. dimuat_pada tidak disebut di INSERT, jadi diisi DEFAULT.", hint: "references, check, dan default ditulis sesudah tipe kolom." },
    { id: "sql-12-20", kind: "choice", prompt: "Tabel <code>foto</code> punya <code>return_id integer references retur (return_id) on delete cascade</code>. Kamu menghapus satu retur yang punya tiga foto. Apa yang terjadi?",
      options: ["Retur dan ketiga fotonya terhapus", "Penghapusan ditolak", "Retur terhapus, foto dikosongkan nomornya", "Retur terhapus, foto tidak berubah"], answer: 0,
      why: "CASCADE ikut menghapus baris yang merujuk. Tanpa aturan atau dengan RESTRICT penghapusan ditolak; SET NULL yang mengosongkan nomornya.", hint: "Cascade berarti mengalir turun." },
    { id: "sql-12-21", kind: "build", setup: "create schema latihan;",
      prompt: "Buat tabel <code>latihan.baris</code> dengan <code>qty</code> (integer), <code>harga_satuan</code> (numeric(12,2)), dan kolom terhitung <code>nilai</code> (numeric(14,2)) yang disimpan, berisi <code>qty * harga_satuan</code>. Lalu isi satu baris: qty 3, harga satuan 64900.",
      verify: "select b.qty, b.harga_satuan, b.nilai, (select is_generated from information_schema.columns where table_schema = 'latihan' and table_name = 'baris' and column_name = 'nilai') as terhitung\nfrom latihan.baris b",
      solution: "create table latihan.baris (\n  qty integer,\n  harga_satuan numeric(12,2),\n  nilai numeric(14,2) generated always as (qty * harga_satuan) stored\n);\ninsert into latihan.baris (qty, harga_satuan) values (3, 64900);",
      why: "Database mengisi nilai dari dua kolom lain, jadi tidak disebut di INSERT.", hint: "tipe generated always as (rumus) stored" },
  ];
