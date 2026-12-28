// Soal bab model-10 (arsitektur data dan membaca model orang lain). Id soal dipakai untuk menyimpan progres: jangan diubah.
// Skema warisan adalah salinan 11 tabel app tanpa constraint apa pun: "database kantor baru" tanpa dokumentasi.

export const TABEL = ["categories", "cities", "customers", "order_items", "orders", "payments", "product_price_history", "products", "returns", "shipments", "staff"];
export const WARISAN = `create schema warisan;\n${TABEL.map(t => `create table warisan.${t} as select * from app.${t};`).join("\n")}`;

export const PEMAKAI = `create view warisan.v_penjualan_harian as
select o.order_ts::date as tanggal, count(*) as pesanan
from warisan.orders as o
where o.status = 'completed'
group by o.order_ts::date;
create view warisan.v_retur_bulanan as
select date_trunc('month', order_ts)::date as bulan, count(*) as pesanan_retur
from warisan.orders
where status = 'returned'
group by date_trunc('month', order_ts);
create function warisan.jumlah_batal() returns bigint language sql
as 'select count(*) from warisan.orders where status = ''cancelled''';`;

export const PELANGGAN_SUMBER = `create schema latihan;
create table latihan.pelanggan_sumber (
  sumber text, id_sumber text, nama text, email text, telepon text, kota text, diperbarui date
);
insert into latihan.pelanggan_sumber values
  ('aplikasi', '1305', 'Eko Harahap', 'eko.harahap1305@mail.example', '083050358111', 'Banjarmasin', '2025-09-30'),
  ('toko_fisik', 'TF-019', 'EKO HARAHAP', null, '+62 830-5035-8111', 'Banjarmasin', '2025-10-12'),
  ('layanan', 'CS-77', 'Bpk. Eko H.', 'eko.h@surel.example', '0830 5035 8111', null, '2025-10-20'),
  ('aplikasi', '784', 'Wulan Kusuma', 'wulan.kusuma784@mail.example', '087119681976', 'Denpasar', '2025-09-30'),
  ('toko_fisik', 'TF-204', 'Wulan K', null, '62 87119681976', null, '2025-08-02'),
  ('toko_fisik', 'TF-311', 'Eko Harahap', null, '081200000311', 'Medan', '2025-07-19');`;

export const NOMOR = `regexp_replace(regexp_replace(telepon, '[^0-9]', '', 'g'), '^62', '0')`;

export const GOLDEN = `with bersih as (
  select *, ${NOMOR} as nomor
  from latihan.pelanggan_sumber
)
select nomor,
       (array_agg(nama order by (sumber = 'aplikasi') desc, diperbarui desc))[1] as nama,
       (array_agg(email order by diperbarui desc) filter (where email is not null))[1] as email,
       (array_agg(kota order by (sumber = 'aplikasi') desc, diperbarui desc) filter (where kota is not null))[1] as kota,
       count(*) as sumber_digabung
from bersih
group by nomor
order by nomor;`;

export const drills = [
  { id: "model-10-01", kind: "sql", setup: WARISAN, prompt: "Di database warisan, tampilkan <code>table_name</code> dan jumlah kolomnya (<code>count(*)</code>) dari <code>information_schema.columns</code> untuk skema <code>warisan</code>, satu baris per tabel.",
    solution: "select table_name, count(*) as jumlah_kolom from information_schema.columns where table_schema = 'warisan' group by table_name",
    why: "information_schema.columns berisi satu baris per kolom, jadi COUNT per tabel memberi jumlah kolom.", hint: "where table_schema = 'warisan', group by table_name." },
  { id: "model-10-02", kind: "number", setup: WARISAN, prompt: "Berapa baris di <code>information_schema.table_constraints</code> untuk skema <code>warisan</code>?",
    answerSql: "select count(*) from information_schema.table_constraints where table_schema = 'warisan'",
    why: "Tabel hasil CREATE TABLE AS tidak membawa PRIMARY KEY, foreign key, maupun NOT NULL.", hint: "Tabel ini dibuat dengan CREATE TABLE ... AS SELECT." },
  { id: "model-10-03", kind: "choice", prompt: "Kamu menemukan <code>count(*)</code> dan <code>count(distinct kolom)</code> sama di satu tabel. Apa kesimpulan paling tepat?",
    options: ["Calon kunci, cek NULL dan maknanya", "Pasti primary key, tanpa cek apa pun lagi", "Pasti foreign key ke tabel yang lain", "Tidak ada baris dobel di semua kolomnya"], answer: 0,
    why: "Unik pada data saat ini belum menjamin selamanya, dan COUNT(DISTINCT) mengabaikan NULL.", hint: "Unik hari ini belum tentu aturan." },
  { id: "model-10-04", kind: "sql", level: "menengah", setup: WARISAN, prompt: "Periksa dugaan bahwa <code>warisan.payments.order_id</code> merujuk ke <code>warisan.orders</code>: hitung baris pembayaran yang pesanannya tidak ada (kolom <code>yatim</code>).",
    solution: "select count(*) as yatim from warisan.payments as p where not exists (select 1 from warisan.orders as o where o.order_id = p.order_id)",
    why: "Nol yatim mendukung dugaan relasi.", hint: "Anti-join dengan NOT EXISTS." },
  { id: "model-10-05", kind: "choice", prompt: "Semua nilai <code>handled_by</code> ternyata ada di <code>products.product_id</code> dan juga di <code>staff.staff_id</code>. Apa yang harus kamu lakukan?",
    options: ["Pakai makna kolom untuk memilih", "Anggap merujuk ke dua tabel sekaligus", "Pilih tabel dengan baris paling banyak", "Anggap tidak merujuk ke tabel mana pun"], answer: 0,
    why: "Nilai kecil berurutan cocok dengan banyak tabel. Bukti tambahan (nama kolom, peran staf, tanya pemilik) yang memutuskan.", hint: "Nilai kecil berurutan ada di mana-mana." },
  { id: "model-10-06", kind: "match", prompt: "Pasangkan tanda crow's foot dengan artinya (baca ujung dekat tabel yang dibicarakan).",
    rows: ["||", "o{", "|{", "o|"], choices: ["tepat satu", "nol atau banyak", "satu atau banyak", "nol atau satu"], answer: [0, 1, 2, 3],
    why: "Tanda luar menyatakan paling banyak, tanda dalam paling sedikit.", hint: "o artinya nol, garis tegak artinya satu, kaki burung artinya banyak." },
  { id: "model-10-07", kind: "yesno", setup: WARISAN, prompt: "Berdasarkan yang kamu temukan di data warisan:", statements: ["Ada pelanggan tanpa pesanan sama sekali.", "Ada pesanan dengan dua baris pembayaran.", "Setiap pesanan punya pengiriman."], answer: [true, true, false],
    why: "90 pelanggan tanpa pesanan, 227 pesanan punya dua pembayaran, dan 760 pesanan tidak punya pengiriman.", hint: "Kardinalitas harus diperiksa dengan data, bukan ditebak dari nama." },
  { id: "model-10-08", kind: "choice", prompt: "Di source-to-target mapping, apa isi kolom aturan untuk <code>nilai_bersih</code>?",
    options: ["qty x unit_price - discount dari order_items", "Tipe datanya numeric", "Nama orang yang meminta laporan", "Jadwal pipeline setiap malam"], answer: 0,
    why: "Mapping mencatat asal dan cara mengubah setiap kolom tujuan.", hint: "Mapping menjawab: dari mana dan diapakan." },
  { id: "model-10-09", kind: "build", level: "menengah", setup: WARISAN,
    prompt: "Simpan keterangan ke database: beri komentar pada kolom <code>warisan.orders.handled_by</code> dengan teks persis <code>Staf agen yang membantu pesanan; kosong berarti tanpa bantuan</code>.",
    start: "comment on column warisan.orders.handled_by is …;",
    solution: "comment on column warisan.orders.handled_by is 'Staf agen yang membantu pesanan; kosong berarti tanpa bantuan';",
    verify: "select col_description('warisan.orders'::regclass, a.attnum) as keterangan from pg_attribute as a where a.attrelid = 'warisan.orders'::regclass and a.attname = 'handled_by'",
    why: "COMMENT ON menyimpan keterangan di katalog, sehingga ikut terbaca alat lain.", hint: "comment on column skema.tabel.kolom is 'teks';" },
  { id: "model-10-10", kind: "choice", prompt: "Data mentah disimpan apa adanya di berkas, lalu dirapikan bertahap, dan tiap lapisan bisa dibangun ulang dari lapisan sebelumnya. Pola mana ini?",
    options: ["Medallion", "Lambda", "Data mesh", "Golden record"], answer: 0,
    why: "Medallion membagi bronze, silver, gold.", hint: "Tiga lapisan dengan nama medali." },
  { id: "model-10-11", kind: "match", prompt: "Pasangkan gambaran dengan namanya.",
    rows: ["Jalur batch dan jalur cepat, digabung saat dibaca", "Satu jalur aliran; hitung ulang dengan memutar ulang", "Gudang pusat memberi makan data mart per tim"],
    choices: ["Kappa", "Lambda", "Hub-and-spoke"], answer: [1, 0, 2],
    why: "Lambda punya dua jalur, Kappa satu, hub-and-spoke berpusat.", hint: "Hitung jumlah jalurnya." },
  { id: "model-10-12", kind: "sql", level: "menengah", setup: WARISAN, prompt: "Tiru lapisan penyaji Lambda: dari <code>warisan.orders</code> dan <code>warisan.order_items</code>, tampilkan <code>jalur</code> ('batch' untuk pesanan sebelum 31 Oktober 2025, 'speed' untuk 31 Oktober) dan jumlah <code>nilai</code> (qty x unit_price - discount).",
    solution: "select case when o.order_ts < date '2025-10-31' then 'batch' else 'speed' end as jalur, sum(i.qty * i.unit_price - i.discount) as nilai from warisan.orders as o join warisan.order_items as i on i.order_id = o.order_id group by 1",
    why: "Jumlah kedua jalur sama dengan total semua pesanan.", hint: "CASE pada order_ts, lalu group by." },
  { id: "model-10-13", kind: "yesno", prompt: "Tentang data mesh.", statements: ["Tim domain memiliki data analitiknya sendiri.", "Setiap tim bebas tanpa aturan bersama.", "Data diperlakukan sebagai produk bagi pemakainya."], answer: [true, false, true],
    why: "Ada prinsip tata kelola federatif: aturan bersama yang diterapkan lewat platform.", hint: "Empat prinsipnya salah satunya tata kelola." },
  { id: "model-10-14", kind: "choice", prompt: "Apa beda <i>data fabric</i> dan <i>Microsoft Fabric</i>?",
    options: ["Gagasan rancangan dan nama produk", "Keduanya nama untuk satu produk yang sama", "Data fabric versi lama dari Microsoft Fabric", "Microsoft Fabric sebutan lain untuk data lake"], answer: 0,
    why: "Data fabric adalah gagasan rancangan yang tidak terikat vendor.", hint: "Satu nama dagang, satu gagasan." },
  { id: "model-10-15", kind: "multi", prompt: "Mana yang termasuk <b>reference data</b> di TokoKita?",
    options: ["Daftar kota beserta provinsi dan pulau", "Daftar nilai status pesanan yang sah", "Satu baris pesanan 104490", "Riwayat klik pelanggan"], answer: [0, 1],
    why: "Reference data adalah daftar nilai yang dipakai untuk mengelompokkan data lain dan jarang berubah.", hint: "Daftar pilihan, bukan kejadian." },
  { id: "model-10-16", kind: "build", level: "wawancara", setup: PELANGGAN_SUMBER,
    prompt: "Buat tabel <code>latihan.golden</code> berkolom <code>nomor</code>, <code>nama</code>, <code>email</code>: satu baris per nomor telepon yang sudah dirapikan (hanya angka, awalan 62 diganti 0), nama dari baris <code>aplikasi</code> bila ada (kalau tidak, yang terbaru), dan email terbaru yang tidak kosong.",
    start: "create table latihan.golden as\nselect …\nfrom latihan.pelanggan_sumber;",
    solution: `create table latihan.golden as\nselect ${NOMOR} as nomor,\n       (array_agg(nama order by (sumber = 'aplikasi') desc, diperbarui desc))[1] as nama,\n       (array_agg(email order by diperbarui desc) filter (where email is not null))[1] as email\nfrom latihan.pelanggan_sumber\ngroup by 1;`,
    verify: "select nomor, nama, email from latihan.golden",
    why: "Nomor yang sudah dirapikan menjadi kunci pencocokan; setiap kolom punya aturan pemenang sendiri.", hint: "Rapikan telepon dengan regexp_replace dua kali, lalu GROUP BY dan array_agg dengan ORDER BY." },
  { id: "model-10-17", kind: "order", prompt: "Susun langkah saat tim minta mengganti nama kolom <code>status</code>. Tidak semua dipakai.",
    options: ["Cari semua view, function, pipeline, dan laporan yang memakainya", "Beri tahu pemiliknya dan sepakati jadwal perpindahan", "Sediakan kolom baru berdampingan sampai pemakai pindah", "Langsung ganti nama lalu tunggu keluhan"], answer: [0, 1, 2],
    why: "Cari pemakai dulu, beri tahu, baru ubah dengan masa transisi.", hint: "Cari dampaknya dulu." },
  { id: "model-10-18", kind: "sql", level: "menengah", setup: `${WARISAN}\n${PEMAKAI}`, prompt: "View di skema <code>warisan</code> sudah dibuat. Tampilkan <code>view_name</code> yang memakai kolom <code>status</code> tabel <code>warisan.orders</code>, dari <code>information_schema.view_column_usage</code>.",
    solution: "select view_name from information_schema.view_column_usage where table_schema = 'warisan' and table_name = 'orders' and column_name = 'status'",
    why: "view_column_usage mencatat kolom yang dipakai view. Isi function berbentuk teks tidak tercatat di sana.", hint: "where table_schema = 'warisan' and column_name = 'status'." },
  { id: "model-10-19", kind: "choice", prompt: "Function bertubuh teks memakai <code>orders.status</code>. Kenapa ia tidak muncul di daftar ketergantungan katalog?",
    options: ["Isi teksnya tidak diperiksa", "Function tidak boleh membaca tabel", "Katalog hanya mencatat tabel, bukan kolom", "Function itu harus dijalankan dulu sekali"], answer: 0,
    why: "Hanya tubuh gaya BEGIN ATOMIC yang ketergantungannya dicatat. Cari juga di pg_proc.prosrc.", hint: "Bagi database, isi tubuhnya hanya sebuah teks." },
  { id: "model-10-20", kind: "explain", level: "wawancara", prompt: "Pewawancara bertanya: \"Hari pertama kamu mendapat database tanpa dokumentasi. Apa yang kamu lakukan?\"",
    model: "Saya mulai dengan daftar tabel dan kolom dari information_schema dan katalog, lalu constraint yang sudah dideklarasikan dan view yang ada. Untuk setiap tabel saya hitung baris dan cari calon kunci (unik dan tidak NULL), lalu menduga relasi dari nama dan tipe kolom dan membuktikannya dengan query baris yatim, sambil waspada pada nilai kecil yang cocok ke banyak tabel. Temuan saya gambar sebagai ERD crow's foot, dengan kardinalitas dari data, dan saya tulis di kamus data lewat COMMENT ON dan mapping sumber ke tujuan. Dugaan yang tidak bisa dibuktikan saya tandai dan saya tanyakan ke pemilik aplikasi.",
    hint: "Urutkan: daftar, kunci, relasi, bukti, tulis, tanya." },
  { id: "model-10-21", kind: "explain", level: "wawancara", prompt: "Pewawancara bertanya: \"Apa isi data contract yang baik, dan apa bedanya dengan dokumentasi biasa?\"",
    model: "Data contract menuliskan pemilik data, skema dan tipe kolom, aturan mutu, tingkat layanan seperti kapan data siap, dan cara menghubungi tim, dalam berkas yang bisa dibaca mesin, misalnya YAML. Bedanya, ia disepakati produsen dan pemakai, dan diperiksa otomatis: kalau data melanggar, pipeline gagal atau memberi peringatan. Dokumentasi biasa hanya menjelaskan. Perubahan yang merusak harus diumumkan dan dibuat versi baru.",
    hint: "Sebut isinya, siapa yang sepakat, dan siapa yang memeriksa." },
  { id: "model-10-22", kind: "match", prompt: "Pasangkan kebutuhan dengan dokumennya.",
    rows: ["Mengapa memilih star schema, dengan pilihan yang ditolak", "Kolom tujuan berasal dari kolom sumber mana dan diapakan", "Arti setiap kolom dan nilai yang sah"],
    choices: ["ADR", "Source-to-target mapping", "Kamus data"], answer: [0, 1, 2],
    why: "ADR mencatat keputusan, mapping mencatat asal, kamus data mencatat arti.", hint: "Keputusan, asal, atau arti?" },
  { id: "model-10-23", kind: "choice", level: "wawancara", prompt: "Direktur ingin satu angka \"penjualan bersih\" yang sama di semua laporan. Mana yang paling menjawab?",
    options: ["Metrik di semantic layer", "Setiap tim menulis rumusnya sendiri", "Satu salinan tabel fakta per tim", "Data lake penyimpan berkas mentah"], answer: 0,
    why: "Semantic layer menaruh definisi metrik di satu tempat.", hint: "Di mana rumus disimpan sekali?" },
];
