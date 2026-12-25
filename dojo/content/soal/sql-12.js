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
      options: ["Ditolak, karena NULL tidak lebih dari 0", "Diterima, karena CHECK meloloskan syarat yang hasilnya NULL", "Harga otomatis diganti 0", "Ditolak, karena semua kolom wajib diisi"], answer: 1,
      why: "NULL &gt; 0 hasilnya NULL (tidak diketahui), dan CHECK hanya menolak syarat yang hasilnya salah. Supaya harga wajib diisi, tambahkan NOT NULL.", hint: "Ingat logika tiga nilai: benar, salah, tidak diketahui." },
    { id: "sql-12-03", kind: "choice", prompt: "Di skrip SQL Server, apa arti baris <code>GO</code>?",
      options: ["Perintah T-SQL untuk menyimpan transaksi, sama dengan COMMIT", "Tanda pemisah kelompok perintah (batch) yang dikenali alat seperti SSMS dan sqlcmd, bukan perintah T-SQL", "Perintah untuk menjalankan MERGE", "Pengganti titik koma di akhir setiap perintah"], answer: 1,
      why: "GO tidak pernah dikirim ke server. Alat seperti SSMS dan sqlcmd memakainya untuk memotong skrip menjadi batch yang dikirim satu per satu. GO tidak menyimpan transaksi.", hint: "Lihat baris terakhir tabel Di SQL Server." },
    { id: "sql-12-04", kind: "build", prompt: "Buat skema <code>latihan</code> dan tabel <code>latihan.kategori_induk</code> dengan kolom <code>category_id</code> (integer, PRIMARY KEY) dan <code>category_name</code> (text, NOT NULL, UNIQUE). Lalu isi tabel itu dengan semua kategori paling atas dari <code>app.categories</code> (yang <code>parent_id</code>-nya NULL).",
      verify: "select k.category_id, k.category_name,\n  (select count(*) from information_schema.table_constraints c\n   where c.table_schema = 'latihan' and c.table_name = 'kategori_induk' and c.constraint_type in ('PRIMARY KEY', 'UNIQUE')) as jumlah_constraint\nfrom latihan.kategori_induk k",
      solution: "create schema latihan;\ncreate table latihan.kategori_induk (\n  category_id integer primary key,\n  category_name text not null unique\n);\ninsert into latihan.kategori_induk (category_id, category_name)\nselect category_id, category_name from app.categories where parent_id is null;",
      why: "CREATE SCHEMA dulu, lalu CREATE TABLE dengan constraint di setiap kolom, lalu INSERT … SELECT. Ada 5 kategori paling atas. Pemeriksa juga menghitung constraint PRIMARY KEY dan UNIQUE di tabelmu.", hint: "Tiga perintah: create schema, create table (… primary key, … not null unique), insert into … select … where parent_id is null." },
    { id: "sql-12-05", kind: "build", setup: "create schema latihan;\ncreate table latihan.voucher (\n  kode text primary key,\n  potongan_persen integer not null check (potongan_persen between 1 and 50),\n  aktif boolean not null default true\n);",
      prompt: "Tabel <code>latihan.voucher</code> sudah dibuat otomatis dengan kolom <code>kode</code>, <code>potongan_persen</code>, dan <code>aktif</code> (bawaannya true). Tambahkan dua voucher dalam satu perintah: <code>HEMAT10</code> dengan potongan 10 persen dan <code>HEMAT25</code> dengan potongan 25 persen. Jangan isi kolom <code>aktif</code>; biarkan DEFAULT yang mengisinya.",
      verify: "select kode, potongan_persen, aktif from latihan.voucher",
      solution: "insert into latihan.voucher (kode, potongan_persen)\nvalues ('HEMAT10', 10), ('HEMAT25', 25);",
      why: "Kolom aktif tidak disebut di daftar kolom, jadi diisi nilai bawaannya, true. Dua baris ditulis dalam satu VALUES, dipisah koma.", hint: "insert into latihan.voucher (kode, potongan_persen) values (…), (…);" },
    { id: "sql-12-06", kind: "build", setup: PRODUK,
      prompt: "Tabel <code>latihan.produk</code> (salinan <code>app.products</code>, dibuat otomatis) punya kolom <code>product_id</code>, <code>sku</code>, <code>product_name</code>, <code>brand</code>, <code>list_price</code>, dan <code>is_active</code>. Pemasok merek Kirana menaikkan harga 10% untuk produk yang <b>masih aktif</b>. Ubah <code>list_price</code> produk itu menjadi harga lama dikali 1,1, dibulatkan ke rupiah utuh. Produk lain tidak boleh berubah.",
      verify: "select brand, is_active, count(*) as jumlah, sum(list_price) as total_harga\nfrom latihan.produk\ngroup by brand, is_active",
      solution: "update latihan.produk\nset list_price = round(list_price * 1.1)\nwhere brand = 'Kirana' and is_active;",
      why: "WHERE memilih 18 produk Kirana yang aktif; 3 produk Kirana yang tidak aktif dan semua merek lain tidak tersentuh. Pemeriksa membandingkan jumlah dan total harga setiap merek, jadi UPDATE tanpa syarat yang lengkap akan ketahuan.", hint: "Dua syarat digabung dengan AND. round(x) membulatkan ke bilangan bulat." },
    { id: "sql-12-07", kind: "sql", setup: UPLOAD,
      prompt: "Tabel <code>latihan.upload</code> adalah salinan <code>raw.supplier_price_upload</code> (dibuat otomatis). Hapus baris yang kode produknya, setelah dirapikan ke bentuk <code>TK-12345</code>, tidak ada di kolom <code>sku</code> tabel <code>app.products</code>. Tampilkan <code>row_no</code> dan <code>sku_text</code> baris yang terhapus dengan RETURNING.",
      solution: "delete from latihan.upload u\nwhere not exists (\n  select 1 from app.products p\n  where p.sku = 'TK-' || substring(replace(upper(trim(u.sku_text)), '-', '') from 3)\n)\nreturning row_no, sku_text;",
      why: "NOT EXISTS mencari baris yang tidak punya pasangan di app.products. Hasilnya 4 baris: 51 sampai 54 (TK-99000, TK-99013, TK-99026, TK-99039). Baris-baris ini yang akan ditolak foreign key kalau dimuat ke tabel dengan REFERENCES app.products (sku).", hint: "delete from … where not exists (select 1 from app.products p where p.sku = …) returning …" },
    { id: "sql-12-08", kind: "build", level: "menengah", setup: UPLOAD,
      prompt: "Tabel <code>latihan.upload</code> adalah salinan <code>raw.supplier_price_upload</code> (dibuat otomatis). Hapus baris dobel: baris yang kode produknya (setelah dirapikan ke bentuk <code>TK-12345</code>), <code>price_text</code>, dan <code>effective_date_text</code>-nya sama dengan baris lain yang <code>row_no</code>-nya lebih kecil. Baris dengan <code>row_no</code> terkecil disimpan.",
      verify: "select row_no from latihan.upload",
      solution: "delete from latihan.upload u\nwhere exists (\n  select 1 from latihan.upload lain\n  where 'TK-' || substring(replace(upper(trim(lain.sku_text)), '-', '') from 3)\n      = 'TK-' || substring(replace(upper(trim(u.sku_text)), '-', '') from 3)\n    and lain.price_text = u.price_text\n    and lain.effective_date_text = u.effective_date_text\n    and lain.row_no < u.row_no\n);",
      why: "EXISTS memeriksa apakah ada baris lain yang sama dengan nomor lebih kecil. Kalau ada, baris ini salinan dan dihapus. Tujuh baris terhapus (55 sampai 61), tersisa 54.", hint: "Lihat contoh di bagian DELETE. Bandingkan tabel dengan dirinya sendiri memakai dua alias." },
    { id: "sql-12-09", kind: "build", setup: PRODUK,
      prompt: "Tabel <code>latihan.produk</code> (salinan <code>app.products</code>, dibuat otomatis) belum punya constraint. Dengan ALTER TABLE: pasang PRIMARY KEY di <code>product_id</code>, tambahkan kolom <code>catatan</code> (text) dengan nilai bawaan <code>'belum dicek'</code>, dan pasang CHECK supaya <code>list_price</code> harus lebih dari 0.",
      verify: "select\n  (select count(*) from pg_constraint where conrelid = 'latihan.produk'::regclass and contype = 'p') as jumlah_pk,\n  (select count(*) from pg_constraint where conrelid = 'latihan.produk'::regclass and contype = 'c') as jumlah_check,\n  count(*) filter (where catatan = 'belum dicek') as baris_bercatatan\nfrom latihan.produk",
      solution: "alter table latihan.produk add primary key (product_id);\nalter table latihan.produk add column catatan text default 'belum dicek';\nalter table latihan.produk add check (list_price > 0);",
      why: "Tiga ALTER TABLE terpisah (atau satu ALTER TABLE dengan tiga bagian dipisah koma). Semua 150 baris lama mendapat catatan 'belum dicek' dari DEFAULT. Pemeriksa menghitung PRIMARY KEY dan CHECK di tabel sistem PostgreSQL yang mencatat semua constraint (pg_constraint).", hint: "alter table … add primary key (…); alter table … add column … default …; alter table … add check (…);" },
    { id: "sql-12-10", kind: "build", level: "menengah",
      setup: "create schema latihan;\ncreate table latihan.harga_terbaru (sku text primary key, harga numeric(12,2) not null, berlaku_mulai date not null);\ninsert into latihan.harga_terbaru values ('TK-10007', 50000, '2025-08-01'), ('TK-10014', 75000, '2025-08-01'), ('TK-10021', 99000, '2025-08-01');\ncreate table latihan.harga_baru (sku text, harga numeric(12,2), berlaku_mulai date);\ninsert into latihan.harga_baru values ('TK-10014', 79000, '2025-10-01'), ('TK-10021', 95000, '2025-10-01'), ('TK-10028', 120000, '2025-10-01');",
      prompt: "Tabel <code>latihan.harga_terbaru</code> (PRIMARY KEY di <code>sku</code>) berisi 3 produk. Tabel <code>latihan.harga_baru</code> berisi kiriman harga baru untuk 3 produk, dua di antaranya sudah ada di <code>harga_terbaru</code>. Masukkan semua baris <code>harga_baru</code> ke <code>harga_terbaru</code> dengan satu INSERT. Kalau <code>sku</code>-nya sudah ada, ganti <code>harga</code> dan <code>berlaku_mulai</code> dengan nilai baru.",
      verify: "select sku, harga, berlaku_mulai from latihan.harga_terbaru",
      solution: "insert into latihan.harga_terbaru (sku, harga, berlaku_mulai)\nselect sku, harga, berlaku_mulai from latihan.harga_baru\non conflict (sku) do update\n  set harga = excluded.harga, berlaku_mulai = excluded.berlaku_mulai;",
      why: "TK-10014 dan TK-10021 bentrok dengan primary key, jadi diubah memakai nilai dari excluded. TK-10028 belum ada, jadi ditambahkan. Hasilnya 4 baris.", hint: "insert into … select … on conflict (sku) do update set harga = excluded.harga, …" },
    { id: "sql-12-11", kind: "build", level: "wawancara",
      setup: "create schema latihan;\ncreate table latihan.kota_jawa (city_id integer primary key, city_name text not null, province text not null);",
      prompt: "Pertanyaan wawancara: tulis perintah yang menyalin semua kota di pulau Jawa (<code>island = 'Jawa'</code>) dari <code>app.cities</code> ke <code>latihan.kota_jawa</code> (sudah dibuat otomatis, PRIMARY KEY di <code>city_id</code>), dengan kolom <code>city_id</code>, <code>city_name</code>, dan <code>province</code>. Perintahnya harus idempoten. Buktikan: tulis perintah yang sama <b>dua kali</b> berturut-turut di jawabanmu. Hasil akhirnya harus sama dengan kalau dijalankan sekali.",
      verify: "select count(*) as jumlah_kota, sum(city_id) as total_id from latihan.kota_jawa",
      solution: "insert into latihan.kota_jawa (city_id, city_name, province)\nselect city_id, city_name, province from app.cities where island = 'Jawa'\non conflict (city_id) do nothing;\n\ninsert into latihan.kota_jawa (city_id, city_name, province)\nselect city_id, city_name, province from app.cities where island = 'Jawa'\non conflict (city_id) do nothing;",
      why: "INSERT biasa yang dijalankan dua kali ditolak primary key di perintah kedua. Dengan ON CONFLICT DO NOTHING, perintah kedua melewati 11 kota yang sudah ada, jadi isi tabel tetap 11 kota. Kalau datanya bisa berubah di sumber, pakai DO UPDATE supaya perubahan ikut terbawa.", hint: "INSERT … SELECT … ON CONFLICT (city_id) DO NOTHING, ditulis dua kali." },
    { id: "sql-12-12", kind: "build", level: "menengah", setup: PESANAN,
      prompt: "Tabel <code>latihan.pesanan</code> (dibuat otomatis, PRIMARY KEY di <code>order_id</code>) berisi <code>order_id</code>, <code>status</code>, dan <code>updated_at</code> semua pesanan di <code>app.orders</code>. Dengan satu MERGE dari <code>raw.orders_batch2</code>: kalau <code>order_id</code> sudah ada, ganti <code>status</code> dan <code>updated_at</code> dengan nilai dari batch2; kalau belum ada, tambahkan barisnya dengan tiga kolom itu.",
      verify: "select status, count(*) as jumlah from latihan.pesanan group by status",
      solution: "merge into latihan.pesanan t\nusing raw.orders_batch2 s on t.order_id = s.order_id\nwhen matched then\n  update set status = s.status, updated_at = s.updated_at\nwhen not matched then\n  insert (order_id, status, updated_at) values (s.order_id, s.status, s.updated_at);",
      why: "WHEN MATCHED mengubah 75 pesanan lama, WHEN NOT MATCHED menambah 290 pesanan baru. Pemeriksa menghitung jumlah pesanan per status setelah MERGE.", hint: "merge into … t using … s on t.order_id = s.order_id when matched then update set … when not matched then insert (…) values (…)" },
    { id: "sql-12-13", kind: "fix", setup: PRODUK,
      prompt: "Perintah ini seharusnya menonaktifkan (<code>is_active = false</code>) produk merek Mekar saja di <code>latihan.produk</code> (salinan <code>app.products</code>, dibuat otomatis), lalu menampilkan jumlah produk aktif per merek. Ternyata semua merek jumlah produk aktifnya menjadi 0. Perbaiki.",
      start: "update latihan.produk\nset is_active = false;\n\nselect brand, count(*) filter (where is_active) as aktif\nfrom latihan.produk\ngroup by brand\norder by brand;",
      solution: "update latihan.produk\nset is_active = false\nwhere brand = 'Mekar';\n\nselect brand, count(*) filter (where is_active) as aktif\nfrom latihan.produk\ngroup by brand\norder by brand;",
      why: "UPDATE tanpa WHERE mengubah semua 150 produk. Dengan where brand = 'Mekar', hanya 12 produk Mekar yang berubah, dan merek lain tetap seperti semula. Biasakan menjalankan SELECT dengan WHERE yang sama sebelum UPDATE.", hint: "Apa yang membatasi baris yang diubah UPDATE?" },
    { id: "sql-12-14", kind: "number", prompt: "Kalau MERGE di bagian MERGE dijalankan, berapa pesanan dari <code>raw.orders_batch2</code> yang <b>ditambahkan</b> sebagai baris baru (nomornya belum ada di <code>app.orders</code>)?",
      answerSql: "select count(*) from raw.orders_batch2 b where not exists (select 1 from app.orders o where o.order_id = b.order_id)",
      why: "select count(*) from raw.orders_batch2 b where not exists (select 1 from app.orders o where o.order_id = b.order_id). Baris inilah yang masuk ke WHEN NOT MATCHED.", hint: "Hitung baris batch2 yang tidak punya pasangan di app.orders dengan NOT EXISTS." },
    { id: "sql-12-15", kind: "explain", level: "wawancara", prompt: "Pertanyaan wawancara: proses muat harian ke tabel pesanan gagal di tengah jalan, lalu dijalankan ulang. Jelaskan apa itu idempoten, kenapa INSERT biasa berbahaya di situasi ini, dan dua cara membuat proses muat itu aman diulang.",
      model: "Idempoten berarti dijalankan sekali atau berkali-kali, hasil akhirnya sama. INSERT biasa tidak idempoten: kalau sebagian baris sudah masuk sebelum proses gagal, menjalankannya ulang membuat baris dobel, atau gagal karena primary key. Cara pertama: upsert, yaitu INSERT … ON CONFLICT (kunci) DO NOTHING atau DO UPDATE, atau MERGE, sehingga baris yang sudah ada dilewati atau diperbarui. Syaratnya tabel punya PRIMARY KEY atau UNIQUE di kuncinya. Cara kedua: jalankan semua langkah di satu transaksi, misalnya hapus dulu data periode yang sama lalu masukkan ulang, lalu COMMIT. Kalau gagal di tengah, ROLLBACK membatalkan semuanya, sehingga tidak ada data setengah jadi.",
      hint: "Pikirkan apa yang sudah masuk sebelum proses gagal, dan bagaimana constraint serta transaksi membantu." },
  ];
