// Soal bab sql-13. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const BESAR = `create schema latihan;
create table latihan.pesanan_besar (
  order_id int primary key,
  customer_id int not null,
  order_ts timestamp not null,
  channel text not null,
  status text not null,
  total_amount numeric(12,2) not null,
  email text not null
);
insert into latihan.pesanan_besar
select g,
       1 + (g * 7919) % 25000,
       timestamp '2024-01-01' + g * interval '576 seconds',
       case g % 3 when 0 then 'web' when 1 then 'android' else 'ios' end,
       case when g % 50 = 0 then 'cancelled'
            when g % 20 = 0 then 'returned'
            when g % 7 = 0 then 'processing'
            else 'completed' end,
       50000 + (g * 37 % 950) * 1000,
       'Pelanggan' || (1 + (g * 7919) % 25000) || '@mail.example'
from generate_series(1, 100000) as g;
analyze latihan.pesanan_besar;`;

// Tabel besar + index pada order_ts.
const BESAR_TS = `${BESAR}
create index pesanan_besar_order_ts_idx on latihan.pesanan_besar (order_ts);`;

// Fungsi bantu pemeriksa: menjalankan EXPLAIN (tanpa angka biaya) untuk sebuah query dan mengembalikan teks rencananya.
// Hanya dipakai di verify. Rencana dianggap memakai index kalau ada baris yang memuat kata "Index"
// (Index Scan, Index Only Scan, atau Bitmap Index Scan). Sudah diuji stabil dengan data BESAR.
const RENCANA = `create function latihan.rencana(q text) returns setof text language plpgsql as $f$
begin
  return query execute 'explain (costs off) ' || q;
end
$f$;`;

// View laporan.order_totals: satu baris per pesanan dengan nilai barangnya.
export const VIEW_TOTALS = `create schema laporan;
create view laporan.order_totals as
select o.order_id, o.customer_id, o.order_ts, o.status,
       sum(oi.qty * oi.unit_price - oi.discount) as items_amount
from app.orders o
join app.order_items oi on oi.order_id = o.order_id
group by o.order_id, o.customer_id, o.order_ts, o.status;`;

// Materialized view per channel, lalu 3 pesanan web baru masuk sesudahnya (isi materialized view jadi tertinggal).
const MV_CHANNEL = `create schema laporan;
create materialized view laporan.pesanan_per_channel as
select channel, count(*) as jumlah_pesanan
from app.orders
group by channel;
insert into app.orders (order_id, customer_id, order_ts, channel, status, shipping_fee, voucher_code, handled_by, updated_at) values
  (112008, 151, timestamp '2025-10-31 19:00:00', 'web', 'processing', 15000, null, null, timestamp '2025-10-31 19:00:00'),
  (112009, 322, timestamp '2025-10-31 20:00:00', 'web', 'processing', 15000, null, null, timestamp '2025-10-31 20:00:00'),
  (112010, 151, timestamp '2025-10-31 21:00:00', 'web', 'processing', 15000, null, null, timestamp '2025-10-31 21:00:00');`;

export const drills = [
    { id: "sql-13-01", kind: "choice", prompt: "Kamu membuat view <code>laporan.v1</code> dan materialized view <code>laporan.m1</code> dengan query yang sama atas <code>app.orders</code>. Setelah itu 10 pesanan baru masuk. Tanpa perintah tambahan apa pun, mana yang langsung memuat 10 pesanan baru itu?",
      options: ["Hanya laporan.v1", "Hanya laporan.m1", "Keduanya", "Tidak keduanya"], answer: 0,
      why: "View menjalankan ulang query-nya setiap kali dipakai, jadi selalu terbaru. Materialized view menyimpan hasil saat dibuat, dan baru berubah setelah REFRESH MATERIALIZED VIEW.", hint: "Mana yang menyimpan hasil, dan mana yang hanya menyimpan query?" },
    { id: "sql-13-02", kind: "choice", prompt: "Tabel punya index pada kolom <code>order_ts</code>. Syarat mana yang bisa memakai index itu untuk mencari pesanan tanggal 3 Maret 2025?",
      options: ["<code>where order_ts::date = date '2025-03-03'</code>", "<code>where date_trunc('day', order_ts) = timestamp '2025-03-03'</code>", "<code>where order_ts &gt;= timestamp '2025-03-03' and order_ts &lt; timestamp '2025-03-04'</code>", "<code>where extract(day from order_ts) = 3 and extract(month from order_ts) = 3</code>"], answer: 2,
      why: "Hanya syarat dengan &gt;= dan &lt; yang membiarkan order_ts berdiri sendiri (SARGable). Tiga syarat lainnya membungkus kolom itu dengan fungsi atau mengubah tipenya, sehingga index pada order_ts tidak bisa dipakai.", hint: "Index menyimpan nilai order_ts apa adanya." },
    { id: "sql-13-03", kind: "sql", prompt: "Dari katalog <code>pg_indexes</code>, tampilkan <code>indexname</code> semua index milik tabel <code>app.order_items</code>.",
      solution: "select indexname from pg_indexes where schemaname = 'app' and tablename = 'order_items'",
      why: "Hasilnya satu index, order_items_pkey, yang otomatis dibuat dari primary key gabungan (order_id, line_no).", hint: "Saring dengan schemaname dan tablename." },
    { id: "sql-13-04", kind: "sql", prompt: "Tampilkan <code>tablename</code> dan jumlah index setiap tabel di skema <code>app</code>, menurut katalog <code>pg_indexes</code>. Urutkan menurut <code>tablename</code>.",
      solution: "select tablename, count(*) as jumlah_index from pg_indexes where schemaname = 'app' group by tablename order by tablename", ordered: true,
      why: "Setiap tabel punya satu index dari primary key-nya; app.products punya dua karena sku juga UNIQUE. Tidak ada satu pun yang dibuat dengan CREATE INDEX.", hint: "group by tablename, lalu count(*)." },
    { id: "sql-13-05", kind: "sql", setup: VIEW_TOTALS, prompt: "View <code>laporan.order_totals</code> sudah dibuat otomatis untuk soal ini (sama dengan contoh di bagian pertama bab ini: <code>order_id</code>, <code>customer_id</code>, <code>order_ts</code>, <code>status</code>, <code>items_amount</code>). Tampilkan <code>order_id</code> dan <code>items_amount</code> untuk 5 pesanan dengan nilai barang terbesar, urut dari yang terbesar.",
      solution: "select order_id, items_amount from laporan.order_totals order by items_amount desc limit 5", ordered: true,
      why: "View dipakai di FROM persis seperti tabel. ORDER BY ... DESC lalu LIMIT 5.", hint: "order by items_amount desc limit 5" },
    { id: "sql-13-06", kind: "sql", level: "menengah", setup: VIEW_TOTALS, prompt: "Dengan view <code>laporan.order_totals</code> (sudah dibuat otomatis) dan tabel <code>app.customers</code>, tampilkan <code>segment</code> dan total <code>items_amount</code> semua pesanan untuk setiap segment pelanggan.",
      solution: "select c.segment, sum(t.items_amount) as total_items from laporan.order_totals t join app.customers c on c.customer_id = t.customer_id group by c.segment",
      why: "View bisa di-JOIN dengan tabel lain seperti tabel biasa.", hint: "JOIN view dengan app.customers lewat customer_id, lalu GROUP BY segment." },
    { id: "sql-13-07", kind: "sql", setup: BESAR, prompt: "Hitung selektivitas setiap status di <code>latihan.pesanan_besar</code>: tampilkan <code>status</code>, jumlah baris, dan persentasenya terhadap seluruh baris (dibulatkan 2 desimal). Urutkan dari jumlah terbanyak.",
      solution: "select status, count(*) as jumlah, round(100.0 * count(*) / (select count(*) from latihan.pesanan_besar), 2) as persen from latihan.pesanan_besar group by status order by jumlah desc", ordered: true,
      why: "completed 80,57%, processing 13,43%, returned 4%, cancelled 2%. Index pada status hanya layak dipakai untuk nilai yang selektif seperti cancelled.", hint: "Bagi count(*) per status dengan jumlah seluruh baris; pakai 100.0 supaya tidak terjadi pembagian bilangan bulat." },
    { id: "sql-13-08", kind: "build", setup: "create schema laporan;", prompt: "Skema <code>laporan</code> sudah ada. Buat view <code>laporan.pelanggan_pesanan</code> dengan dua kolom: <code>customer_id</code> dan <code>jumlah_pesanan</code> (jumlah pesanan pelanggan itu di <code>app.orders</code>). Pemeriksa akan membaca seluruh isi view-mu.",
      solution: "create view laporan.pelanggan_pesanan as select customer_id, count(*) as jumlah_pesanan from app.orders group by customer_id;",
      verify: "select customer_id, jumlah_pesanan from laporan.pelanggan_pesanan order by customer_id",
      why: "CREATE VIEW nama AS diikuti query SELECT biasa. Nama kolom view diambil dari nama kolom (atau alias) di SELECT.", hint: "create view laporan.pelanggan_pesanan as select … group by customer_id;" },
    { id: "sql-13-09", kind: "build", setup: VIEW_TOTALS, prompt: "View <code>laporan.order_totals</code> sudah ada (kolom <code>order_id</code>, <code>customer_id</code>, <code>order_ts</code>, <code>status</code>, <code>items_amount</code>, dari <code>app.orders</code> JOIN <code>app.order_items</code>). Dengan <code>CREATE OR REPLACE VIEW</code>, tambahkan kolom <code>line_count</code> (jumlah baris di <code>app.order_items</code> untuk pesanan itu) tanpa mengubah kolom yang sudah ada.",
      solution: "create or replace view laporan.order_totals as select o.order_id, o.customer_id, o.order_ts, o.status, sum(oi.qty * oi.unit_price - oi.discount) as items_amount, count(*) as line_count from app.orders o join app.order_items oi on oi.order_id = o.order_id group by o.order_id, o.customer_id, o.order_ts, o.status;",
      verify: "select order_id, status, items_amount, line_count from laporan.order_totals where order_id between 100001 and 100020 order by order_id",
      why: "Kolom baru harus diletakkan di akhir. Kalau line_count ditaruh di tengah, PostgreSQL menolak karena nama atau urutan kolom lama berubah.", hint: "Salin query view lama, tambahkan count(*) as line_count sebagai kolom terakhir." },
    { id: "sql-13-10", kind: "build", setup: "create schema laporan;", prompt: "Skema <code>laporan</code> sudah ada. Buat <b>materialized view</b> <code>laporan.pesanan_per_channel</code> dengan kolom <code>channel</code> dan <code>jumlah_pesanan</code> (jumlah pesanan per channel di <code>app.orders</code>). Pemeriksa membaca isinya dan memastikan objeknya benar-benar materialized view.",
      solution: "create materialized view laporan.pesanan_per_channel as select channel, count(*) as jumlah_pesanan from app.orders group by channel;",
      verify: "select m.channel, m.jumlah_pesanan, (select relkind::text from pg_class where oid = 'laporan.pesanan_per_channel'::regclass) as jenis_objek from laporan.pesanan_per_channel m order by m.channel",
      why: "CREATE MATERIALIZED VIEW menjalankan query-nya saat itu juga dan menyimpan hasilnya: android 5.426, ios 2.361, web 4.220.", hint: "create materialized view … as select channel, count(*) … group by channel;" },
    { id: "sql-13-11", kind: "fix", setup: MV_CHANNEL, prompt: "Materialized view <code>laporan.pesanan_per_channel</code> (kolom <code>channel</code>, <code>jumlah_pesanan</code>) dibuat dari <code>app.orders</code>. Sesudah itu, 3 pesanan baru lewat web masuk ke <code>app.orders</code>. Query laporan di bawah masih menunjukkan web 4.220. Perbaiki supaya laporannya memuat pesanan baru, tetap dengan membaca dari materialized view itu.",
      start: "select channel, jumlah_pesanan\nfrom laporan.pesanan_per_channel\norder by channel;",
      solution: "refresh materialized view laporan.pesanan_per_channel;\nselect channel, jumlah_pesanan from laporan.pesanan_per_channel order by channel;",
      why: "Materialized view tidak ikut berubah saat tabel asal berubah. REFRESH MATERIALIZED VIEW menjalankan ulang query-nya, sehingga web menjadi 4.223.", hint: "Isi materialized view perlu diperbarui sebelum dibaca." },
    { id: "sql-13-12", kind: "build", setup: BESAR, prompt: "Tabel <code>latihan.pesanan_besar</code> (100.000 baris, tabel latihan di bab ini) sudah ada dan hanya punya index primary key. Query <code>select * from latihan.pesanan_besar where customer_id = 4242</code> masih memakai Seq Scan. Buat index yang membuat query itu bisa memakai index. Nama index bebas.",
      solution: "create index pesanan_besar_customer_idx on latihan.pesanan_besar (customer_id);",
      verify: "select coalesce(bool_or(indexdef ~ ' USING [a-z]+ \\(customer_id[ ,)]'), false) as ada_index_customer_id from pg_indexes where schemaname = 'latihan' and tablename = 'pesanan_besar'",
      why: "CREATE INDEX … ON latihan.pesanan_besar (customer_id) membuat index B-tree pada customer_id. Index komposit yang kolom pertamanya customer_id, misalnya (customer_id, order_ts), juga bisa dipakai query ini dan diterima. Pemeriksa membaca katalog pg_indexes (apakah ada index yang kolom pertamanya customer_id), bukan waktu query, karena waktu berbeda di setiap komputer.", hint: "create index nama on tabel (kolom);" },
    { id: "sql-13-13", kind: "build", level: "wawancara", setup: BESAR_TS, prompt: "Tabel <code>latihan.pesanan_besar</code> sudah punya index pada <code>order_ts</code>. Buat view <code>latihan.pesanan_3_maret</code> berisi semua kolom pesanan yang dibuat tanggal 3 Maret 2025 (pukul berapa pun), dengan syarat WHERE yang bisa memakai index itu. Pemeriksa menghitung baris view-mu dan menjalankan EXPLAIN untuk memastikan rencananya memakai index.",
      solution: "create view latihan.pesanan_3_maret as select * from latihan.pesanan_besar where order_ts >= timestamp '2025-03-03' and order_ts < timestamp '2025-03-04';",
      verify: `${RENCANA}\nselect (select count(*) from latihan.pesanan_3_maret) as jumlah_baris,\n       (select bool_or(p like '%Index%') from latihan.rencana('select * from latihan.pesanan_3_maret') as p) as pakai_index;`,
      why: "Rentang setengah terbuka membiarkan order_ts berdiri sendiri, jadi index bisa dipakai (150 baris). date_trunc('day', order_ts) atau order_ts::date memberi baris yang sama, tetapi rencananya Seq Scan.", hint: "Hindari fungsi pada order_ts. Pakai >= awal hari dan < awal hari berikutnya." },
    { id: "sql-13-14", kind: "build", setup: BESAR, prompt: "Aplikasi mencari pesanan berdasarkan email tanpa membedakan huruf besar dan kecil: <code>select * from latihan.pesanan_besar where lower(email) = 'pelanggan4242@mail.example'</code>. Tabelnya hanya punya index primary key. Buat index yang membuat query itu (tanpa diubah) bisa memakai index. Pemeriksa menjalankan EXPLAIN untuk query itu.",
      solution: "create index pesanan_besar_email_lower_idx on latihan.pesanan_besar (lower(email));",
      verify: `${RENCANA}\nselect (select count(*) from latihan.pesanan_besar where lower(email) = 'pelanggan4242@mail.example') as jumlah_baris,\n       (select bool_or(p like '%Index%') from latihan.rencana($q$select * from latihan.pesanan_besar where lower(email) = 'pelanggan4242@mail.example'$q$) as p) as pakai_index;`,
      why: "Index pada email menyimpan email apa adanya, bukan lower(email), jadi tidak bisa dipakai. Index pada ekspresi lower(email) cocok dengan syarat query.", hint: "Ekspresi di dalam index harus sama dengan ekspresi di WHERE." },
    { id: "sql-13-15", kind: "number", setup: BESAR, prompt: "Tabel <code>latihan.pesanan_besar</code> belum punya index pada <code>status</code>. Kalau kamu menjalankan <code>explain analyze select * from latihan.pesanan_besar where status = 'cancelled'</code>, berapa angka di baris <code>Rows Removed by Filter</code>?",
      answerSql: "select count(*) from latihan.pesanan_besar where status <> 'cancelled'",
      why: "Seq Scan membaca 100.000 baris dan hanya 2.000 yang berstatus cancelled, jadi 98.000 baris dibuang oleh Filter. Bisa dihitung langsung: select count(*) from latihan.pesanan_besar where status <> 'cancelled'.", hint: "Seq Scan membaca semua baris. Jumlah baris per status sudah kamu lihat saat tabel latihan diperkenalkan." },
    { id: "sql-13-16", kind: "explain", level: "wawancara", prompt: "Rekanmu bilang: \"Query laporan ini lambat, padahal kolom <code>order_ts</code> sudah di-index: <code>select … from app.orders where date_trunc('month', order_ts) = '2025-10-01'</code>.\" Jelaskan kenapa index-nya tidak menolong, bagaimana kamu membuktikannya, dan dua cara memperbaikinya.",
      model: "Index pada order_ts menyimpan nilai order_ts apa adanya, sedangkan WHERE membandingkan hasil date_trunc('month', order_ts). Karena kolomnya dibungkus fungsi, syaratnya tidak SARGable dan PostgreSQL harus menghitung date_trunc untuk setiap baris dengan Seq Scan. Buktinya: jalankan EXPLAIN (atau EXPLAIN ANALYZE) dan lihat Seq Scan dengan Filter date_trunc, bukan Index Scan atau Bitmap Index Scan. Perbaikan pertama: tulis ulang sebagai rentang order_ts >= '2025-10-01' and order_ts < '2025-11-01', sehingga index yang ada bisa dipakai. Perbaikan kedua: kalau ekspresi itu memang selalu dipakai, buat index pada ekspresinya, create index … (date_trunc('month', order_ts)). Setelah itu cek lagi dengan EXPLAIN, dan pastikan statistiknya baru dengan ANALYZE. Kalau syaratnya meloloskan sebagian besar baris tabel, Seq Scan memang bisa jadi pilihan terbaik.",
      hint: "Apa yang disimpan index, dan apa yang dibandingkan WHERE?" },
    { id: "sql-13-17", kind: "build", setup: "create schema latihan;\ncreate table latihan.produk as select sku, brand, list_price from app.products;",
      prompt: "Buat view <code>latihan.produk_mekar</code> yang menampilkan <code>sku</code>, <code>brand</code>, dan <code>list_price</code> produk merek <code>Mekar</code> dari <code>latihan.produk</code>, dan yang menolak perubahan yang membuat baris keluar dari view.",
      verify: "select table_name, check_option <> 'NONE' as dijaga, (select count(*) from latihan.produk_mekar) as baris from information_schema.views where table_schema = 'latihan'",
      solution: "create view latihan.produk_mekar as\nselect sku, brand, list_price\nfrom latihan.produk\nwhere brand = 'Mekar'\nwith check option;",
      why: "WITH CHECK OPTION memeriksa setiap baris yang masuk atau berubah lewat view terhadap WHERE-nya.", hint: "Tambahannya ditulis paling akhir, sesudah WHERE." },
    { id: "sql-13-18", kind: "multi", prompt: "View mana yang bisa langsung menerima <code>UPDATE</code>? Pilih semua yang benar.",
      options: ["<code>select sku, list_price from app.products where is_active</code>", "<code>select brand, count(*) from app.products group by brand</code>", "<code>select distinct brand from app.products</code>", "<code>select sku, brand from app.products</code>"],
      answer: [0, 3], why: "View atas satu tabel tanpa GROUP BY, DISTINCT, atau agregat bisa diubah. Pada dua yang lain, satu baris view mewakili banyak baris tabel.", hint: "Apakah satu baris view menunjuk tepat satu baris tabel?" },
    { id: "sql-13-19", kind: "build", level: "menengah",
      setup: "create schema latihan;\ncreate table latihan.voucher (kode text, aktif boolean);\ninsert into latihan.voucher values ('HEMAT10', true), ('HEMAT10', false);",
      prompt: "Di <code>latihan.voucher</code>, satu <code>kode</code> hanya boleh punya satu voucher yang <code>aktif</code>, sedangkan voucher tidak aktif boleh berulang. Buat index bernama <code>voucher_kode_aktif</code> yang menegakkannya.",
      verify: "select indexdef like 'CREATE UNIQUE INDEX%' as unik, indexdef like '%WHERE%' as parsial, indexdef like '%(kode)%' as pada_kode from pg_indexes where indexname = 'voucher_kode_aktif'",
      solution: "create unique index voucher_kode_aktif\n  on latihan.voucher (kode)\n  where aktif;",
      why: "Index unik parsial hanya menjaga baris yang lolos WHERE.", hint: "create unique index … where …" },
    { id: "sql-13-20", kind: "yesno", prompt: "Nilai setiap pernyataan tentang <code>CREATE INDEX CONCURRENTLY</code>.",
      statements: ["INSERT ke tabel tetap bisa berjalan selama index dibangun", "Perintahnya boleh dijalankan di dalam transaksi", "Kalau gagal, bisa tertinggal index INVALID yang perlu dibuang"],
      answer: [true, false, true], why: "CONCURRENTLY tidak menahan penulisan, tidak boleh di dalam transaksi, dan kegagalannya meninggalkan index INVALID.", hint: "Ingat harga yang dibayar untuk tidak menahan penulisan." },
    { id: "sql-13-21", kind: "choice", prompt: "Skrip harian harus membuang materialized view <code>laporan.ringkas</code> kalau ada, tanpa error kalau belum ada. Perintah mana?",
      options: ["<code>drop materialized view if exists laporan.ringkas</code>", "<code>drop view if exists laporan.ringkas</code>", "<code>drop materialized view laporan.ringkas</code>", "<code>refresh materialized view laporan.ringkas with no data</code>"],
      answer: 0, why: "Materialized view dibuang dengan DROP MATERIALIZED VIEW. IF EXISTS membuatnya tidak gagal kalau belum ada. WITH NO DATA hanya mengosongkan.", hint: "Jenis objeknya harus disebut lengkap." },
  ];
