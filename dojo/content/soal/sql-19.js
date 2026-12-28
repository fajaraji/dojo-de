// Soal bab sql-19. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.

// 200.000 baris penjualan buatan (bukan data TokoKita), 1 Januari 2023 sampai 31 Oktober 2025, dalam satu tabel biasa.
export const DASAR = `create schema latihan;
create table latihan.penjualan_lama (
  sale_id int, sold_at timestamp not null, customer_id int not null,
  channel text not null, status text not null, amount numeric(12,2) not null
);
insert into latihan.penjualan_lama
select g,
       timestamp '2023-01-01' + g * interval '447 seconds',
       1 + (g * 7919) % 5000,
       case g % 3 when 0 then 'web' when 1 then 'android' else 'ios' end,
       case when g % 50 = 0 then 'cancelled' when g % 20 = 0 then 'returned' else 'completed' end,
       50000 + (g * 37 % 950) * 1000
from generate_series(1, 200000) as g;
analyze latihan.penjualan_lama;`;

// Data yang sama dalam tabel berpartisi per bulan (34 partisi), ditambah salinan tabel biasa di atas.
export const PARTISI = `${DASAR}
create table latihan.penjualan (like latihan.penjualan_lama) partition by range (sold_at);
do $$
begin
  for i in 0..33 loop
    execute format('create table latihan.penjualan_%s partition of latihan.penjualan for values from (%L) to (%L)',
      to_char(date '2023-01-01' + make_interval(months => i), 'YYYY_MM'),
      date '2023-01-01' + make_interval(months => i),
      date '2023-01-01' + make_interval(months => i + 1));
  end loop;
end $$;
insert into latihan.penjualan select * from latihan.penjualan_lama;
analyze latihan.penjualan;`;

// Satu tabel dengan index pada customer_id, untuk membaca rencana join.
export const JOINAN = `${DASAR}
create index penjualan_lama_cust_idx on latihan.penjualan_lama (customer_id);
create table latihan.pembeli (customer_id int primary key, nama text not null, segmen text not null);
insert into latihan.pembeli
select g, 'Pembeli ' || g, case when g % 100 = 0 then 'gold' else 'biasa' end
from generate_series(1, 5000) as g;
analyze latihan.pembeli;`;

// Tabel kecil untuk soal membuat partisi: hanya dua bulan.
const DUA_BULAN = `create schema latihan;
create table latihan.kunjungan (id int, waktu timestamp not null) partition by range (waktu);
create table latihan.kunjungan_2025_09 partition of latihan.kunjungan for values from ('2025-09-01') to ('2025-10-01');
create table latihan.kunjungan_2025_10 partition of latihan.kunjungan for values from ('2025-10-01') to ('2025-11-01');
insert into latihan.kunjungan values (1, '2025-09-15 10:00'), (2, '2025-10-20 11:00'), (3, '2025-10-31 23:59');`;

const RENCANA = `create function latihan.rencana(q text) returns setof text language plpgsql as $f$
begin return query execute 'explain (costs off) ' || q; end $f$;`;

export const drills = [
  { id: "sql-19-01", kind: "number", setup: PARTISI,
    prompt: "Tabel berpartisi <code>latihan.penjualan</code> (34 partisi bulanan) sudah ada. Berapa baris tabel <code>latihan.penjualan_2025_09</code> (partisi September 2025)?",
    answerSql: "select count(*) from latihan.penjualan_2025_09",
    why: "Partisi adalah tabel biasa, jadi bisa dibaca langsung. Cara yang sama lewat induknya: <code>where sold_at &gt;= '2025-09-01' and sold_at &lt; '2025-10-01'</code>.",
    hint: "Partisi punya namanya sendiri dan bisa di-SELECT seperti tabel." },
  { id: "sql-19-02", kind: "build", setup: DUA_BULAN,
    prompt: "Tabel <code>latihan.kunjungan</code> berpartisi per bulan menurut <code>waktu</code>, tetapi baru ada partisi September dan Oktober 2025. Buat partisi untuk November 2025 bernama <code>latihan.kunjungan_2025_11</code>.",
    start: "create table latihan.kunjungan_2025_11 partition of latihan.kunjungan\n",
    solution: "create table latihan.kunjungan_2025_11 partition of latihan.kunjungan for values from ('2025-11-01') to ('2025-12-01');",
    verify: "insert into latihan.kunjungan values (90, '2025-11-01 00:00'), (91, '2025-11-30 23:59');\nselect tableoid::regclass::text as partisi, id from latihan.kunjungan where id >= 90 order by id",
    why: "Batas bawah ikut masuk, batas atas tidak. Jadi November ditulis dari 1 November sampai 1 Desember.",
    hint: "for values from (awal) to (awal bulan berikutnya)." },
  { id: "sql-19-03", kind: "choice",
    prompt: "Tabel <code>latihan.penjualan</code> berpartisi per bulan menurut <code>sold_at</code>. Syarat mana yang membuat PostgreSQL hanya membaca partisi Oktober 2025?",
    options: ["sold_at >= '2025-10-01' and sold_at < '2025-11-01'", "date_trunc('month', sold_at) = '2025-10-01'", "extract(month from sold_at) = 10", "to_char(sold_at, 'YYYY-MM') = '2025-10'"],
    answer: 0,
    why: "Pruning membandingkan syarat dengan batas partisi pada kolom kuncinya. Kalau kolom dibungkus fungsi, database tidak bisa membuktikan partisi mana yang kosong dan membaca semuanya.",
    hint: "Kolom kunci harus berdiri sendiri." },
  { id: "sql-19-04", kind: "match",
    prompt: "Pasangkan kebutuhan dengan cara mempartisi.",
    rows: ["Penjualan disaring per bulan dan data lama dibuang tiap bulan", "Toko dipisah menurut wilayah yang daftarnya tetap", "Beban tulis ingin disebar rata ke empat bagian menurut nomor pelanggan"],
    choices: ["PARTITION BY RANGE", "PARTITION BY LIST", "PARTITION BY HASH"], answer: [0, 1, 2],
    why: "RANGE untuk rentang (tanggal), LIST untuk daftar nilai yang disebut satu per satu, HASH untuk membagi rata tanpa arti bisnis.",
    hint: "Rentang, daftar, atau sisa bagi." },
  { id: "sql-19-05", kind: "sql", setup: PARTISI,
    prompt: "Tampilkan jumlah baris (<code>jumlah</code>) dan total <code>amount</code> (<code>total</code>) untuk September 2025 dari <code>latihan.penjualan</code>, dengan syarat yang membiarkan database membuang partisi lain.",
    solution: "select count(*) as jumlah, sum(amount) as total from latihan.penjualan where sold_at >= '2025-09-01' and sold_at < '2025-10-01'",
    why: "Rentang setengah terbuka pada kolom kunci membuat hanya partisi September yang dibaca.",
    hint: "where sold_at >= '2025-09-01' and sold_at < '2025-10-01'" },
  { id: "sql-19-06", kind: "build", setup: `${DASAR}\ncreate index penjualan_lama_cust_idx on latihan.penjualan_lama (customer_id);`,
    prompt: "Query <code>select sold_at, amount from latihan.penjualan_lama where customer_id = 42</code> sering dijalankan. Buang index lama dan buat index penutup bernama <code>penjualan_cust_penutup</code> pada <code>customer_id</code> yang juga membawa <code>sold_at</code> dan <code>amount</code> sebagai kolom tambahan (bukan kolom kunci).",
    start: "drop index latihan.penjualan_lama_cust_idx;\ncreate index penjualan_cust_penutup on latihan.penjualan_lama (customer_id)\n",
    solution: "drop index latihan.penjualan_lama_cust_idx; create index penjualan_cust_penutup on latihan.penjualan_lama (customer_id) include (sold_at, amount);",
    verify: "select i.indnkeyatts as kolom_kunci, i.indnatts as semua_kolom, (to_regclass('latihan.penjualan_lama_cust_idx') is null) as index_lama_dibuang from pg_index i where i.indexrelid = 'latihan.penjualan_cust_penutup'::regclass",
    why: "Kolom di INCLUDE disimpan di daun index tetapi tidak ikut menentukan urutan. Query yang hanya butuh tiga kolom itu bisa dijawab dari index.",
    hint: "… on tabel (customer_id) include (sold_at, amount)" },
  { id: "sql-19-07", kind: "number", setup: `${DASAR}\nanalyze latihan.penjualan_lama;`,
    prompt: "Dari <code>latihan.penjualan_lama</code>, berapa nilai <code>customer_id</code> yang berbeda? (Ini kardinalitas kolom itu.)",
    answerSql: "select count(distinct customer_id) from latihan.penjualan_lama",
    why: "Kolom dengan banyak nilai berbeda (5.000) cocok untuk B-tree karena satu nilai hanya cocok dengan sedikit baris. Kolom <code>status</code> hanya punya 3 nilai.",
    hint: "count(distinct …)" },
  { id: "sql-19-08", kind: "choice",
    prompt: "Sebuah join menghubungkan 3 baris pelanggan dengan tabel penjualan 200.000 baris yang punya index pada <code>customer_id</code>. Join mana yang paling masuk akal dipilih database?",
    options: ["Nested loop: tiap pelanggan dicari lewat index", "Hash join: tabel penjualan dibuat tabel hash dulu", "Merge join: kedua tabel diurutkan dulu", "Nested loop: seluruh penjualan dibaca tiga kali"],
    answer: 0,
    why: "Sisi luar sangat kecil dan sisi dalam punya index, jadi tiga pencarian lewat index jauh lebih murah daripada membaca 200.000 baris untuk membangun hash atau mengurutkan.",
    hint: "Lihat mana yang sedikit dan apa yang punya index." },
  { id: "sql-19-09", kind: "match",
    prompt: "Pasangkan cara join dengan gambaran kerjanya.",
    rows: ["Tiap baris kiri, cari pasangannya di kanan satu per satu", "Susun kanan jadi tabel pencari di memori, lalu cocokkan kiri", "Dua sisi terurut menurut kunci, disisir bersamaan"],
    choices: ["Nested loop", "Hash join", "Merge join"], answer: [0, 1, 2],
    why: "Ini tiga strategi join yang disebut dokumentasi PostgreSQL.", hint: "Satu per satu, tabel pencari, atau dua daftar terurut." },
  { id: "sql-19-10", kind: "choice",
    prompt: "Kolom <code>sold_at</code> di tabel log bertambah terus sesuai urutan masuk, tabelnya ratusan juta baris, dan query selalu menyaring rentang waktu. Index apa yang paling hemat tempat dan masih berguna?",
    options: ["BRIN pada sold_at", "GIN pada sold_at", "Index parsial per baris", "B-tree pada setiap kolom"], answer: 0,
    why: "BRIN hanya menyimpan ringkasan min dan max per blok halaman. Ia kecil dan cocok saat nilai kolom sejalan dengan letak fisik baris. GIN dipakai untuk nilai yang berisi banyak elemen.",
    hint: "Ringkasan per blok." },
  { id: "sql-19-11", kind: "build", setup: `create schema latihan;
create table latihan.produk_tag as
select g as id, array['tag' || (g % 500), case when g % 2 = 0 then 'baru' else 'lama' end] as tags
from generate_series(1, 20000) as g;
analyze latihan.produk_tag;
${RENCANA}`,
    prompt: "Query <code>select count(*) from latihan.produk_tag where tags @&gt; array['tag7']</code> (artinya: larik <code>tags</code> memuat 'tag7') membaca seluruh tabel. Buat index yang membuatnya bisa memakai index.",
    start: "create index on latihan.produk_tag (tags);",
    solution: "create index on latihan.produk_tag using gin (tags);",
    verify: "select (select count(*) from latihan.produk_tag where tags @> array['tag7']) as jumlah, (select bool_or(p like '%Bitmap Index Scan%') from latihan.rencana($q$select count(*) from latihan.produk_tag where tags @> array['tag7']$q$) as p) as pakai_index",
    why: "GIN menyimpan setiap elemen larik beserta baris yang memuatnya. Index B-tree biasa pada kolom larik tidak bisa menjawab operator <code>@&gt;</code>.",
    hint: "create index … using gin (tags)" },
  { id: "sql-19-12", kind: "choice",
    prompt: "Data lama perlu dibuang dari tabel raksasa yang sudah berpartisi per bulan. Cara mana yang paling ringan bagi server?",
    options: ["Lepas partisi lama, lalu DROP tabelnya", "DELETE semua baris bulan lama sekaligus", "TRUNCATE tabel induknya", "Ubah statusnya menjadi arsip"], answer: 0,
    why: "Melepas dan membuang partisi tidak menghapus baris satu per satu, jadi tidak meninggalkan baris mati yang harus dibersihkan VACUUM. TRUNCATE pada induk mengosongkan semua partisi.",
    hint: "Partisi adalah tabel, dan tabel bisa dibuang utuh." },
  { id: "sql-19-13", kind: "sql", setup: DASAR,
    prompt: "Tulis satu perintah DELETE yang menghapus paling banyak 5.000 baris dari <code>latihan.penjualan_lama</code> yang <code>sold_at</code>-nya sebelum 1 Juli 2023, dipilih dari <code>sale_id</code> terkecil. Lalu tambahkan <code>returning sale_id</code> agar terlihat baris yang dihapus.",
    solution: "delete from latihan.penjualan_lama where sale_id in (select sale_id from latihan.penjualan_lama where sold_at < '2023-07-01' order by sale_id limit 5000) returning sale_id",
    why: "DELETE tidak punya LIMIT, jadi batasnya ditaruh di subquery yang memilih kunci. Ulangi sampai tidak ada baris yang terhapus.",
    hint: "where sale_id in (select sale_id … order by sale_id limit 5000)" },
  { id: "sql-19-14", kind: "choice", level: "wawancara",
    prompt: "Laporan bulanan lambat di PostgreSQL. Apa langkah pertama yang paling masuk akal?",
    options: ["Menangkap query yang paling banyak memakan waktu, lalu membaca rencananya", "Menambah index pada setiap kolom yang ada di WHERE query itu", "Menambah memori server supaya semua data muat di memori", "Mempartisi semua tabel besar menurut tanggal"],
    answer: 0,
    why: "Sebelum mengubah apa pun, ukur: query mana, seberapa sering, berapa lama, dan bagaimana rencananya. Perbaikan tanpa bukti bisa memperlambat hal lain.",
    hint: "Ukur dulu." },
  { id: "sql-19-15", kind: "order", level: "wawancara",
    prompt: "Urutkan langkah mencari dan memperbaiki query lambat.",
    options: ["Catat gejala: query mana, sejak kapan, seberapa sering", "Ambil EXPLAIN (ANALYZE, BUFFERS) sebelum perubahan", "Ubah satu hal", "Bandingkan rencana dan waktu sesudah perubahan", "Restart database supaya cache kosong sebelum membaca gejala"],
    answer: [0, 1, 2, 3],
    why: "Bukti sebelum dan sesudah hanya bisa dibandingkan kalau yang diubah satu hal. Restart menghapus petunjuk dan mengganggu pengguna.",
    hint: "Gejala, bukti awal, satu perubahan, bukti akhir." },
  { id: "sql-19-16", kind: "multi",
    prompt: "Mana yang benar tentang <code>VACUUM</code> di PostgreSQL? Pilih semua yang benar.",
    options: ["Membuat ruang baris mati bisa dipakai lagi", "VACUUM biasa boleh berjalan saat tabel dipakai", "VACUUM biasa selalu mengecilkan berkas tabel di disk", "VACUUM FULL mengunci tabel dengan sangat ketat"],
    answer: [0, 1, 3],
    why: "VACUUM biasa umumnya tidak mengembalikan ruang ke sistem operasi. Hanya VACUUM FULL yang menulis ulang tabel, dengan lock ACCESS EXCLUSIVE.",
    hint: "Ada satu pernyataan yang terlalu berani." },
  { id: "sql-19-17", kind: "choice",
    prompt: "Di SQL Server, apa yang dimaksud heap?",
    options: ["Tabel tanpa clustered index", "Tabel yang punya banyak nonclustered index", "Tabel yang dipartisi per bulan", "Tabel yang disimpan per kolom"], answer: 0,
    why: "Clustered index menentukan urutan penyimpanan baris. Tanpa itu, barisnya tidak punya urutan dan disebut heap.",
    hint: "Ingat lawan dari clustered." },
  { id: "sql-19-18", kind: "yesno",
    prompt: "Nilai setiap pernyataan tentang parameter sniffing.",
    statements: ["Rencana disusun memakai nilai parameter yang pertama kali dilihat", "Satu rencana yang sama selalu paling cepat untuk semua nilai parameter", "OPTION (RECOMPILE) membuat rencana baru setiap query dijalankan"],
    answer: [true, false, true],
    why: "Parameter sniffing menimbulkan masalah saat sebaran nilai tidak rata: rencana yang baik untuk nilai langka bisa buruk untuk nilai umum.",
    hint: "Ingat pelanggan cancelled yang hanya 2%." },
  { id: "sql-19-19", kind: "choice", level: "wawancara",
    prompt: "Query yang sering dipakai selalu menyaring <code>status = 'cancelled'</code> (2% baris) dan rentang <code>sold_at</code>. Index mana yang paling pas?",
    options: ["Index parsial pada sold_at dengan WHERE status = 'cancelled'", "Index penuh pada status saja", "Index penuh pada amount", "GIN pada channel"],
    answer: 0,
    why: "Index parsial hanya memuat baris yang batal, sehingga jauh lebih kecil, dan urutannya menurut sold_at menjawab rentang tanggalnya.",
    hint: "Hanya sebagian baris yang dibutuhkan." },
  { id: "sql-19-21", kind: "number", setup: DASAR,
    prompt: "Jalankan <code>explain analyze select sum(amount) from latihan.penjualan_lama where sold_at &gt;= '2025-09-01' and sold_at &lt; '2025-10-01'</code>. Berapa baris yang lolos (actual rows pada Seq Scan)? Tulis angka bulatnya.",
    answerSql: "select count(*) from latihan.penjualan_lama where sold_at >= '2025-09-01' and sold_at < '2025-10-01'",
    why: "Baris lolos adalah baris September. Sisanya, hampir semua tabel, muncul sebagai Rows Removed by Filter.",
    hint: "Angkanya sama dengan count(*) untuk September." },
  { id: "sql-19-22", kind: "build", setup: `${DASAR}\n${RENCANA}`,
    prompt: "Query <code>select * from latihan.penjualan_lama where status = 'cancelled' and sold_at &gt;= '2025-09-01'</code> dipakai terus. Buat index sebagian bernama <code>penjualan_batal_idx</code> pada <code>sold_at</code> yang hanya memuat baris <code>cancelled</code>.",
    start: "create index penjualan_batal_idx on latihan.penjualan_lama (sold_at)\n",
    solution: "create index penjualan_batal_idx on latihan.penjualan_lama (sold_at) where status = 'cancelled';",
    verify: "select (i.indpred is not null) as sebagian, (select bool_or(p like '%penjualan_batal_idx%') from latihan.rencana($q$select * from latihan.penjualan_lama where status = 'cancelled' and sold_at >= '2025-09-01'$q$) as p) as dipakai from pg_index i where i.indexrelid = 'latihan.penjualan_batal_idx'::regclass",
    why: "WHERE di akhir CREATE INDEX membuat index hanya berisi baris batal, jadi kecil dan pas untuk query itu.",
    hint: "… (sold_at) where status = 'cancelled'" },
  { id: "sql-19-23", kind: "choice",
    prompt: "Kamu ingin tahu query mana yang paling banyak menghabiskan waktu total di PostgreSQL. Urutkan hasil <code>pg_stat_statements</code> menurut kolom mana?",
    options: ["total_exec_time", "mean_exec_time", "rows", "calls"], answer: 0,
    why: "Total waktu adalah jumlah seluruh panggilan. mean_exec_time menunjukkan yang lambat sekali jalan, calls yang sering dipanggil.",
    hint: "Beban total, bukan rata-rata." },
  { id: "sql-19-24", kind: "choice",
    prompt: "Di SQL Server, benda apa yang menentukan batas tiap potongan tabel berpartisi?",
    options: ["Partition function", "Partition scheme", "Filegroup", "Clustered index"], answer: 0,
    why: "Function menyimpan nilai batas. Scheme memetakan potongan ke filegroup. Tabel dibuat di atas scheme.",
    hint: "Fungsi menghitung masuk potongan mana." },
  { id: "sql-19-25", kind: "multi",
    prompt: "Rencana <code>explain (analyze, buffers)</code> menunjukkan tanda-tanda. Mana yang pantas diselidiki? Pilih semua yang benar.",
    options: ["rows= jauh berbeda dari actual rows=", "Seq Scan pada tabel 9 baris", "Semua partisi disentuh padahal hanya sebulan", "Rows Removed by Filter hampir sebesar tabel"],
    answer: [0, 2, 3],
    why: "Tabel 9 baris memang paling murah dibaca seluruhnya. Tiga yang lain menunjukkan statistik basi, pruning gagal, atau index yang kurang.",
    hint: "Ada satu yang wajar." },
  { id: "sql-19-20", kind: "explain", level: "wawancara",
    prompt: "Pewawancara: <i>\"A monthly report scans three years of data. How would you find out why, and what would you change?\"</i> (Artinya: Laporan bulanan membaca data tiga tahun. Bagaimana kamu mencari penyebabnya, dan apa yang kamu ubah?) Jawab dalam bahasa Indonesia atau Inggris.",
    model: "Pertama kumpulkan bukti: EXPLAIN (ANALYZE, BUFFERS) pada query itu dan lihat berapa baris dibuang oleh Filter serta berapa halaman disentuh. Kedua periksa penyebabnya: apakah tabel tidak dipartisi, syaratnya tidak pada kolom partisi atau kolomnya dibungkus fungsi, atau index pada tanggal tidak ada. Ketiga perbaiki satu hal: tulis syarat sebagai rentang pada kolom tanggal, pasang index (B-tree, atau BRIN kalau tabelnya sangat besar dan berurut waktu), atau partisi per bulan menurut tanggal supaya partition pruning hanya membaca bulan yang diminta. Keempat bandingkan rencana, Buffers, dan waktu sebelum dan sesudah, lalu awasi lewat pg_stat_statements atau Query Store. Sebutkan juga biayanya: partisi menambah perawatan (membuat partisi baru, unique key harus memuat kolom partisi).",
    hint: "Bukti, penyebab, satu perbaikan, bukti lagi." },
];
