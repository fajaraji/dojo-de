// Soal bab adv-04. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const RUNS = `create schema ops;
create table ops.pipeline_runs (
  run_id int primary key, pipeline text not null, run_date date not null,
  started_at timestamp not null, finished_at timestamp, status text not null, rows_loaded int);
insert into ops.pipeline_runs values
(1, 'muat_orders',     '2025-10-29', '2025-10-30 00:00', '2025-10-30 00:09', 'success', 18),
(2, 'muat_web_events', '2025-10-29', '2025-10-30 00:10', '2025-10-30 00:24', 'success', 430),
(3, 'muat_orders',     '2025-10-30', '2025-10-31 00:00', '2025-10-31 00:08', 'success', 18),
(4, 'muat_web_events', '2025-10-30', '2025-10-31 00:10', '2025-10-31 00:22', 'success', 365),
(5, 'muat_orders',     '2025-10-31', '2025-11-01 00:00', '2025-11-01 00:03', 'failed',  null),
(6, 'muat_web_events', '2025-10-31', '2025-11-01 00:10', '2025-11-01 00:12', 'success', 0),
(7, 'muat_orders',     '2025-10-31', '2025-11-01 00:50', '2025-11-01 00:58', 'success', 17);`;

// Berkas aktivitas web 31 Oktober yang terlambat tiba, sudah dibaca ke tabel landing. Isinya buatan: aktivitas 30 Oktober digeser sehari.
export const BERKAS_TELAT = `create schema landing;
create table landing.web_events_20251031 as
select event_id + 365 as event_id, customer_id, event_ts + interval '1 day' as event_ts, event_type, page
from raw.web_events
where event_ts >= timestamp '2025-10-30';`;

export const drills = [
    {
      id: "adv-04-01", kind: "choice",
      prompt: "Mana kolom TokoKita yang <b>bukan</b> data pribadi?",
      options: ["<code>app.customers.email</code>", "<code>app.orders.customer_id</code>", "<code>app.products.list_price</code>", "<code>raw.customer_snapshot.full_name</code>"],
      answer: 2,
      why: "Harga produk tidak berkaitan dengan orang tertentu. customer_id di app.orders tetap data pribadi karena bisa digabung ke app.customers untuk menemukan nama dan email pemesannya.",
      hint: "Data pribadi mencakup data yang bisa mengidentifikasi orang secara tidak langsung, lewat data lain.",
    },
    {
      id: "adv-04-02", kind: "choice",
      prompt: "Tim analitik ingin menghitung jumlah pesanan per pelanggan dan menggabung app.orders dengan raw.web_events, tanpa tahu siapa pelanggannya. Cara mana yang paling tepat?",
      options: [
        "Masking email menjadi <code>si***@mail.example</code>",
        "Hash customer_id dengan garam rahasia",
        "Hash email tanpa garam",
        "Menghapus customer_id dari kedua tabel",
      ],
      answer: 1,
      why: "Ini pseudonimisasi: hash bergaram, dengan garam disimpan di luar kode. Kode samaran dari customer_id selalu sama untuk pelanggan yang sama, jadi bisa dipakai untuk menghitung dan menggabung. Masking email tidak unik dan berubah kalau email berganti. Hash tanpa garam bisa dicocokkan siapa pun yang punya daftar email. Menghapus customer_id membuat penggabungan mustahil.",
      hint: "Butuh kode yang sama untuk orang yang sama, tetapi tidak bisa dibuat ulang oleh orang luar.",
    },
    {
      id: "adv-04-03", kind: "build",
      prompt: "Buat role <code>analis_laporan</code> yang boleh membaca <code>app.orders</code> dan <code>app.order_items</code> saja (ingat hak pada skema <code>app</code>). Jangan beri hak pada tabel lain. Pemeriksa akan menampilkan hak role itu pada skema dan pada empat tabel, termasuk dua yang harus tetap tertutup.",
      start: "create role analis_laporan;\n",
      solution: `create role analis_laporan;
grant usage on schema app to analis_laporan;
grant select on app.orders, app.order_items to analis_laporan;`,
      verify: `select 'schema app' as objek, has_schema_privilege('analis_laporan', 'app', 'USAGE') as boleh
union all
select t.tabel, has_table_privilege('analis_laporan', t.tabel, 'SELECT')
from (values ('app.orders'), ('app.order_items'), ('app.customers'), ('app.payments')) as t(tabel);`,
      why: "USAGE pada skema membuat role bisa mencari objek di app, lalu SELECT diberikan per tabel. Memberi SELECT ON ALL TABLES IN SCHEMA app memang lebih singkat, tetapi ikut membuka app.customers yang berisi data pribadi, jadi melanggar hak akses minimum.",
      hint: "Dua perintah GRANT: satu untuk skema (USAGE), satu untuk dua tabel (SELECT).",
    },
    {
      id: "adv-04-04", kind: "build",
      prompt: "Role <code>analis_crm</code> sudah dibuat dan punya USAGE pada skema app. Buat view <code>app.v_pelanggan_analitik</code> berisi <code>customer_id</code>, <code>city_id</code>, <code>segment</code>, dan <code>signup_date</code> dari app.customers, lalu beri <code>analis_crm</code> hak membaca view itu saja. Pemeriksa menampilkan: hak pada tabel asli, hak pada view, jumlah kolom pribadi di view, dan jumlah baris view.",
      setup: "create role analis_crm;\ngrant usage on schema app to analis_crm;",
      start: "create view app.v_pelanggan_analitik as\nselect *\nfrom app.customers;\n",
      solution: `create view app.v_pelanggan_analitik as
select customer_id, city_id, segment, signup_date
from app.customers;
grant select on app.v_pelanggan_analitik to analis_crm;`,
      verify: `select has_table_privilege('analis_crm', 'app.customers', 'SELECT') as tabel_asli,
       has_table_privilege('analis_crm', 'app.v_pelanggan_analitik', 'SELECT') as view_aman,
       (select count(*) from information_schema.columns
        where table_schema = 'app' and table_name = 'v_pelanggan_analitik'
          and column_name in ('full_name', 'email', 'phone')) as kolom_pribadi,
       (select count(*) from app.v_pelanggan_analitik) as baris;`,
      why: "Hasil yang benar: false, true, 0, 1500. Kode awal memakai select *, sehingga nama, email, dan telepon ikut masuk view. Akses ke tabel di balik view diperiksa dengan hak pemilik view, jadi analis_crm tidak perlu, dan tidak boleh, punya hak atas app.customers.",
      hint: "Tulis daftar kolom satu per satu di view, lalu GRANT SELECT ON app.v_pelanggan_analitik TO analis_crm.",
    },
    {
      id: "adv-04-05", kind: "build",
      prompt: "Role <code>tim_sumatera</code> sudah punya USAGE pada skema app dan SELECT pada app.customers dan app.cities. Nyalakan row-level security di <code>app.customers</code> dan buat policy <code>pelanggan_sumatera</code> supaya <code>tim_sumatera</code> hanya melihat pelanggan yang kotanya di pulau <code>Sumatera</code>. Pemeriksa menjalankan query sebagai tim_sumatera dan menampilkan jumlah baris yang terlihat dan jumlah baris di luar Sumatera.",
      setup: "create role tim_sumatera;\ngrant usage on schema app to tim_sumatera;\ngrant select on app.customers, app.cities to tim_sumatera;",
      start: "create policy pelanggan_sumatera on app.customers\n  for select to tim_sumatera\n  using (city_id in (select city_id from app.cities where island = 'Sumatera'));\n",
      solution: `alter table app.customers enable row level security;
create policy pelanggan_sumatera on app.customers
  for select to tim_sumatera
  using (city_id in (select city_id from app.cities where island = 'Sumatera'));`,
      verify: `reset role;
set role tim_sumatera;
select count(*) as terlihat,
       count(*) filter (where city_id not in (select city_id from app.cities where island = 'Sumatera')) as di_luar_sumatera
from app.customers;`,
      why: "Hasil yang benar: 209 dan 0. Kode awal membuat policy tetapi lupa ALTER TABLE ... ENABLE ROW LEVEL SECURITY; menurut dokumentasi PostgreSQL, policy baru diterapkan kalau RLS sudah menyala, jadi tim_sumatera masih melihat 1.500 baris.",
      hint: "Policy saja tidak cukup. Ada satu perintah ALTER TABLE yang harus dijalankan.",
    },
    {
      id: "adv-04-06", kind: "number",
      prompt: "Row-level security sudah dipasang: role <code>tim_bali</code> hanya melihat pelanggan yang kotanya di pulau <code>Bali</code>. Berapa baris app.customers yang terlihat oleh tim_bali?",
      setup: `create role tim_bali;
grant usage on schema app to tim_bali;
grant select on app.customers, app.cities to tim_bali;
alter table app.customers enable row level security;
create policy pelanggan_bali on app.customers for select to tim_bali
  using (city_id in (select city_id from app.cities where island = 'Bali'));`,
      answerSql: "set role tim_bali;\nselect count(*) from app.customers;",
      why: "59 pelanggan. Kamu bisa menghitungnya langsung dengan set role tim_bali lalu count(*), atau sebagai postgres dengan JOIN ke app.cities dan where island = 'Bali'. Kedua cara harus sama; kalau tidak, policy-nya salah.",
      hint: "Jalankan set role tim_bali; lalu count(*) dari app.customers.",
    },
    {
      id: "adv-04-07", kind: "sql",
      prompt: "Tampilkan data pelanggan dengan customer_id 1 sampai 6 untuk tim layanan pelanggan, dengan kolom <code>customer_id</code>, <code>email_samaran</code> (2 karakter pertama email + <code>***@</code> + domain, misalnya <code>si***@surel.example</code>), dan <code>telepon_samaran</code> (8 bintang + 4 angka terakhir telepon, atau teks <code>tidak diisi</code> kalau telepon NULL). Urutkan menurut customer_id.",
      start: "select customer_id, email, phone\nfrom app.customers\nwhere customer_id <= 6\norder by customer_id;",
      solution: `select customer_id,
       left(email, 2) || '***@' || split_part(email, '@', 2) as email_samaran,
       coalesce('********' || right(phone, 4), 'tidak diisi') as telepon_samaran
from app.customers
where customer_id <= 6
order by customer_id;`,
      ordered: true, checkNames: true,
      why: "left mengambil awal, split_part(email, '@', 2) mengambil domain, right mengambil 4 angka terakhir. Karena NULL digabung apa pun tetap NULL, COALESCE menangkap pelanggan 4 yang tidak mengisi telepon.",
      hint: "Pakai left, split_part, right, ||, dan coalesce.",
    },
    {
      id: "adv-04-08", kind: "sql",
      prompt: "Buat versi tersamar pesanan 100001 sampai 100005: kolom <code>order_id</code>, <code>kode_pelanggan</code> (16 karakter pertama hash SHA-256 heksadesimal dari teks <code>'garam-latihan' || customer_id</code>), dan <code>status</code>. Urutkan menurut order_id.",
      start: "select order_id, customer_id, status\nfrom app.orders\nwhere order_id between 100001 and 100005\norder by order_id;",
      solution: `select order_id,
       left(encode(sha256(convert_to('garam-latihan' || customer_id::text, 'UTF8')), 'hex'), 16) as kode_pelanggan,
       status
from app.orders
where order_id between 100001 and 100005
order by order_id;`,
      ordered: true,
      why: "Analis tetap bisa menghitung pesanan per kode_pelanggan dan menggabung tabel lain yang disamarkan dengan garam yang sama, tetapi tidak tahu siapa orangnya. Garam yang sama menghasilkan kode yang sama dengan contoh pelanggan di app.customers.",
      hint: "Urutannya dari dalam ke luar: convert_to(..., 'UTF8'), lalu sha256(...), lalu encode(..., 'hex'), lalu left(..., 16).",
    },
    {
      id: "adv-04-09", kind: "sql",
      prompt: "Tulis pemeriksaan freshness dalam jam untuk <code>app.orders</code> (kolom <code>order_ts</code>) dan <code>raw.web_events</code> (kolom <code>event_ts</code>). Tampilkan <code>tabel</code>, <code>data_terakhir</code>, dan <code>umur_jam</code>: selisih jam antara data terakhir dan akhir 31 Oktober (<code>timestamp '2025-11-01 00:00'</code>), dibulatkan 2 desimal. Urutkan menurut umur_jam dari terkecil.",
      start: "select 'app.orders' as tabel, max(order_ts) as data_terakhir\nfrom app.orders;",
      solution: `select tabel, data_terakhir,
       round(extract(epoch from timestamp '2025-11-01 00:00' - data_terakhir) / 3600, 2) as umur_jam
from (
  select 'app.orders' as tabel, max(order_ts) as data_terakhir from app.orders
  union all
  select 'raw.web_events', max(event_ts) from raw.web_events
) as t
order by umur_jam;`,
      ordered: true,
      why: "Pesanan terakhir 31 Oktober 22:57:41 (umur 1,04 jam), aktivitas web terakhir 30 Oktober 20:46:27 (umur 27,23 jam). extract(epoch from interval) memberi selisih dalam detik, lalu dibagi 3600. Dalam jam, keterlambatan web_events lebih terlihat daripada dalam hari.",
      hint: "Gabungkan dua max() dengan UNION ALL di subquery, lalu hitung selisihnya dengan extract(epoch from ...).",
    },
    {
      id: "adv-04-10", kind: "fix",
      prompt: "Query ini seharusnya menampilkan semua run tanggal 31 Oktober 2025 yang perlu diperiksa: yang gagal <b>atau</b> yang memuat 0 baris. Run yang gagal tidak muncul. Perbaiki. Tampilkan run_id, pipeline, status, dan rows_loaded, urut menurut run_id.",
      setup: RUNS,
      start: `select run_id, pipeline, status, rows_loaded
from ops.pipeline_runs
where run_date = date '2025-10-31'
  and rows_loaded < 1
order by run_id;`,
      solution: `select run_id, pipeline, status, rows_loaded
from ops.pipeline_runs
where run_date = date '2025-10-31'
  and (status <> 'success' or rows_loaded = 0)
order by run_id;`,
      ordered: true,
      why: "Run gagal (run_id 5) punya rows_loaded NULL. NULL < 1 hasilnya tidak diketahui, sehingga WHERE membuangnya: monitoring diam saat pipeline gagal. Periksa status lebih dulu, dan beri tanda kurung supaya OR tidak lepas dari syarat tanggal.",
      hint: "Ingat logika tiga nilai: apa hasil perbandingan dengan NULL?",
    },
    {
      id: "adv-04-11", kind: "sql", level: "wawancara",
      prompt: "Pertanyaan wawancara: \"Buat ringkasan kesehatan pipeline dari tabel catatan run.\" Dari <code>ops.pipeline_runs</code>, tampilkan per pipeline: <code>pipeline</code>, <code>sukses_terakhir</code> (finished_at terbaru dari run berstatus success), <code>jumlah_gagal</code>, dan <code>baris_terakhir</code> (rows_loaded dari run sukses terakhir). Urutkan menurut pipeline.",
      setup: RUNS,
      start: "select pipeline, max(finished_at) as sukses_terakhir\nfrom ops.pipeline_runs\ngroup by pipeline\norder by pipeline;",
      solution: `select pipeline,
       max(finished_at) filter (where status = 'success') as sukses_terakhir,
       count(*) filter (where status <> 'success') as jumlah_gagal,
       max(case when urutan_sukses = 1 then rows_loaded end) as baris_terakhir
from (
  select r.*,
         case when status = 'success'
              then row_number() over (partition by pipeline, status order by finished_at desc) end as urutan_sukses
  from ops.pipeline_runs as r
) as t
group by pipeline
order by pipeline;`,
      ordered: true,
      why: "muat_orders: sukses terakhir 1 Nov 00:58, 1 gagal, 17 baris. muat_web_events: 1 Nov 00:12, 0 gagal, 0 baris. Ringkasan ini memperlihatkan bahwa pipeline tanpa kegagalan pun bisa bermasalah: muat_web_events tidak pernah gagal, tetapi run terakhirnya kosong. Di wawancara, sebutkan bahwa status saja tidak cukup; jumlah baris dan freshness juga dipantau.",
      hint: "FILTER untuk sukses_terakhir dan jumlah_gagal. Untuk baris_terakhir, beri nomor urut run sukses per pipeline dengan ROW_NUMBER di subquery.",
    },
    {
      id: "adv-04-12", kind: "py",
      prompt: "Variabel <code>GARAM</code> sudah diisi <code>\"garam-latihan\"</code>. Lengkapi fungsi <code>kode_samaran(nilai)</code> supaya mengembalikan 16 karakter pertama hash SHA-256 heksadesimal dari <code>GARAM + str(nilai)</code> (di-encode UTF-8). Lalu baca <code>/data/app/customers.csv</code> dan cetak dua baris: kode pelanggan dengan customer_id 1, lalu jumlah kode berbeda untuk semua pelanggan.",
      setup: `GARAM = "garam-latihan"`,
      start: `import csv
import hashlib

def kode_samaran(nilai):
    return str(nilai)

kode = []
with open("/data/app/customers.csv", encoding="utf-8", newline="") as f:
    for baris in csv.DictReader(f):
        kode.append(kode_samaran(baris["customer_id"]))
print(kode[0])
print(len(set(kode)))`,
      solution: `import csv
import hashlib

def kode_samaran(nilai):
    teks = GARAM + str(nilai)
    return hashlib.sha256(teks.encode("utf-8")).hexdigest()[:16]

kode = []
with open("/data/app/customers.csv", encoding="utf-8", newline="") as f:
    for baris in csv.DictReader(f):
        kode.append(kode_samaran(baris["customer_id"]))
print(kode[0])
print(len(set(kode)))`,
      why: "hashlib bekerja dengan byte, jadi teks di-encode dulu. Kode pelanggan 1 adalah cf6013db11f6363e, sama dengan hasil SQL, dan ada 1.500 kode berbeda untuk 1.500 pelanggan, jadi tidak ada dua pelanggan dengan kode sama.",
      hint: "hashlib.sha256(teks.encode(\"utf-8\")).hexdigest() lalu ambil [:16].",
    },
    {
      id: "adv-04-13", kind: "py",
      prompt: "Buat fungsi <code>samarkan_email(email)</code> yang mengembalikan 2 karakter pertama email, lalu <code>***@</code>, lalu domainnya (bagian setelah <code>@</code>). Baca <code>/data/app/customers.csv</code> dan cetak email tersamar untuk 3 pelanggan pertama di berkas, satu per baris.",
      start: `import csv

def samarkan_email(email):
    return email

with open("/data/app/customers.csv", encoding="utf-8", newline="") as f:
    for nomor, baris in enumerate(csv.DictReader(f)):
        if nomor < 3:
            print(samarkan_email(baris["email"]))`,
      solution: `import csv

def samarkan_email(email):
    nama, domain = email.split("@")
    return nama[:2] + "***@" + domain

with open("/data/app/customers.csv", encoding="utf-8", newline="") as f:
    for nomor, baris in enumerate(csv.DictReader(f)):
        if nomor < 3:
            print(samarkan_email(baris["email"]))`,
      why: "Hasilnya si***@surel.example, nu***@mail.example, dan ci***@mail.example, sama dengan versi SQL. Masking seperti ini cocok untuk tampilan, tetapi kodenya tidak unik dan berubah kalau email berganti, jadi tidak dipakai untuk menggabung data.",
      hint: "email.split(\"@\") memberi dua bagian; slicing [:2] mengambil 2 karakter pertama.",
    },
    {
      id: "adv-04-14", kind: "choice", level: "wawancara",
      prompt: "Pewawancara bertanya: \"Pipeline harian kami selalu berstatus sukses, tetapi pagi ini dashboard aktivitas web kosong untuk kemarin. Pemeriksaan apa yang kurang?\"",
      options: [
        "Tidak ada; kalau status sukses, datanya pasti benar.",
        "Pemeriksaan jumlah baris yang dimuat dan umur data terakhir.",
        "Menambah jumlah percobaan ulang (retry) pipeline.",
        "Memberi semua analis hak baca ke tabel mentah supaya mereka mengecek sendiri.",
      ],
      answer: 1,
      why: "Status sukses hanya berarti pipeline berjalan tanpa error. Run muat_web_events tanggal 31 Oktober sukses dengan 0 baris. Pemeriksaan volume membandingkan jumlah baris dengan biasanya (0 dibanding ratusan), dan freshness membandingkan umur data terakhir (27 jam) dengan batasnya. Retry tidak menolong karena tidak ada error, dan membuka tabel mentah melanggar hak akses minimum.",
      hint: "Ingat keadaan \"sukses tapi kosong\".",
    },
    {
      id: "adv-04-15", kind: "explain",
      prompt: "Jelaskan dengan kalimatmu sendiri perbedaan masking dan pseudonimisasi, dan kenapa garam untuk pseudonimisasi tidak boleh ditulis di kode.",
      model: "Masking menampilkan sebagian nilai, misalnya si***@surel.example, supaya orang bisa mengenali data tanpa melihat nilai lengkapnya. Hasilnya tidak unik, jadi tidak bisa dipakai untuk menggabung atau menghitung per orang, dan masking hanya mengubah tampilan sehingga tetap butuh hak akses yang ketat. Pseudonimisasi mengganti pengenal dengan kode samaran yang selalu sama untuk orang yang sama, misalnya hash bergaram dari customer_id, sehingga analis tetap bisa menghitung dan menggabung tanpa tahu siapa orangnya. Garam harus rahasia karena siapa pun yang tahu garamnya bisa meng-hash daftar nomor pelanggan atau email lalu mencocokkan kodenya, sehingga samarannya terbuka. Kalau garam ditulis di kode, garam itu ikut tersimpan di Git dan bisa dibaca siapa saja yang punya akses ke repo, jadi garam disimpan di variabel lingkungan atau tempat penyimpanan rahasia.",
      hint: "Bandingkan dari dua sisi: apakah hasilnya bisa dipakai untuk menggabung data, dan apa yang terjadi kalau garamnya bocor.",
    },
    {
      id: "adv-04-16", kind: "explain", level: "wawancara",
      prompt: "Pewawancara bertanya: \"Seorang analis pemasaran meminta akses ke tabel pelanggan untuk menganalisis segmen per kota. Bagaimana kamu memberikan aksesnya?\"",
      model: "Pertama saya tanyakan kolom apa yang benar-benar dibutuhkan, lalu meminta persetujuan pemilik data, misalnya tim CRM. Untuk segmen per kota, nama, email, dan telepon tidak dibutuhkan, jadi saya tidak memberi akses ke tabel asli. Saya membuat view berisi customer_id (atau kode samarannya), city_id, segment, dan signup_date, lalu memberi GRANT SELECT pada view itu ke role kelompok analis, bukan ke orangnya langsung, sehingga hak mudah dicabut kalau ia pindah tim. Kalau analis hanya boleh melihat wilayah tertentu, saya tambahkan row-level security. Saya menguji haknya dengan SET ROLE, mencatat permintaan dan persetujuannya, dan memastikan aksesnya tercatat di audit log. Itu penerapan hak akses minimum: ia mendapat persis yang dibutuhkan untuk tugasnya.",
      hint: "Pikirkan urutannya: kebutuhan, persetujuan, cara membatasi kolom dan baris, cara menguji, dan pencatatan.",
    },
    {
      id: "adv-04-17", kind: "build",
      prompt: "Rekanmu memuat berkas <code>landing.web_events_20251031</code> dengan skrip yang bekerja per kelompok 120 baris, dan skripnya terputus sesudah kelompok pertama. Jadi baru 120 dari 365 baris yang ada di <code>raw.web_events</code>. Kalau perintah di bawah dijalankan, 120 baris itu menjadi dobel. Perbaiki supaya tanggal 31 Oktober berisi 365 baris, masing-masing sekali.",
      setup: `${BERKAS_TELAT}
insert into raw.web_events (event_id, customer_id, event_ts, event_type, page)
select event_id, customer_id, event_ts, event_type, page
from landing.web_events_20251031
order by event_id
limit 120;`,
      start: `insert into raw.web_events (event_id, customer_id, event_ts, event_type, page)
select event_id, customer_id, event_ts, event_type, page
from landing.web_events_20251031 as baru;`,
      verify: `select count(*) as baris, count(distinct event_id) as nomor_berbeda,
       min(event_id) as nomor_pertama, max(event_id) as nomor_terakhir
from raw.web_events
where event_ts >= timestamp '2025-10-31' and event_ts < timestamp '2025-11-01'`,
      solution: `insert into raw.web_events (event_id, customer_id, event_ts, event_type, page)
select event_id, customer_id, event_ts, event_type, page
from landing.web_events_20251031 as baru
where not exists (
  select 1 from raw.web_events as lama
  where lama.event_id = baru.event_id
);`,
      why: "NOT EXISTS melewati 120 nomor yang sudah masuk, jadi hanya 245 baris yang ditambahkan. Cara lain yang juga benar: hapus dulu semua baris tanggal 31 Oktober, lalu masukkan seluruh isi berkas, keduanya dalam satu transaksi. Dengan dua cara itu, perintahnya aman diulang kapan pun terputus.",
      hint: "Masukkan hanya baris yang event_id-nya belum ada di raw.web_events.",
    },
    {
      id: "adv-04-18", kind: "sql", level: "menengah",
      prompt: "Pemeriksaan ini seharusnya berbunyi Sabtu dini hari, begitu pemuatannya selesai. Untuk tanggal 8 sampai 31 Oktober 2025, bandingkan jumlah aktivitas web dengan rata-rata tujuh hari <b>sebelumnya</b>. Tampilkan hari yang jumlahnya kurang dari separuh rata-rata itu: <code>tanggal</code>, <code>aktivitas</code>, dan <code>rata_7_hari</code> (dibulatkan 1 desimal), urut menurut tanggal. Hitungan per hari sudah disiapkan di CTE <code>harian</code>.",
      start: `with harian as (
  select hari::date as tanggal,
         (select count(*) from raw.web_events as e
          where e.event_ts >= hari and e.event_ts < hari + interval '1 day') as aktivitas
  from generate_series(timestamp '2025-10-01', timestamp '2025-10-31', interval '1 day') as hari
)
select tanggal, aktivitas
from harian
order by tanggal;`,
      solution: `with harian as (
  select hari::date as tanggal,
         (select count(*) from raw.web_events as e
          where e.event_ts >= hari and e.event_ts < hari + interval '1 day') as aktivitas
  from generate_series(timestamp '2025-10-01', timestamp '2025-10-31', interval '1 day') as hari
),
banding as (
  select tanggal, aktivitas,
         round(avg(aktivitas) over (order by tanggal rows between 7 preceding and 1 preceding), 1) as rata_7_hari
  from harian
)
select tanggal, aktivitas, rata_7_hari
from banding
where tanggal >= date '2025-10-08'
  and aktivitas < rata_7_hari / 2
order by tanggal;`,
      ordered: true,
      why: "Hanya 31 Oktober yang tertangkap: 0 aktivitas, padahal rata-rata tujuh hari sebelumnya 417,4. Frame <code>7 preceding and 1 preceding</code> tidak memasukkan hari itu sendiri, supaya angka 0 tidak ikut menurunkan pembandingnya. Hasil window function tidak bisa disaring di WHERE pada tingkat yang sama, jadi dihitung dulu di CTE kedua.",
      hint: "AVG(aktivitas) OVER (ORDER BY tanggal ROWS BETWEEN 7 PRECEDING AND 1 PRECEDING) di CTE kedua, lalu saring di SELECT terluar.",
    },
    {
      id: "adv-04-19", kind: "explain",
      prompt: "Malam yang sama, <code>muat_orders</code> juga bermasalah: run pertama gagal pukul 00:03, diulang pukul 00:50, dan selesai pukul 00:58. Datanya lengkap (17 pesanan), tetapi SLA 00:45 terlewati. Tulis kabar untuk tim keuangan <b>dalam bahasa Inggris</b>, tiga atau empat kalimat pendek: apa yang terjadi, apakah angkanya bisa dipakai, dan apa langkah berikutnya.",
      model: "Last night's order load finished at 00:58, 13 minutes after the agreed 00:45. The first run failed at 00:03, so we ran it again. All 17 orders for 31 October are in the report now, so you can use the numbers. We're checking why the first run failed and will share what we find on Monday. (Kalimat ketiga paling ditunggu tim keuangan: angkanya boleh dipakai. Kalau penyebabnya belum diketahui, tulis begitu dan sebut kapan kabar berikutnya, jangan menebak.)",
      hint: "Mulai dari akibatnya bagi mereka, bukan dari nama program yang gagal.",
    },
    {
      id: "adv-04-20", kind: "choice",
      prompt: "Laptop berisi salinan database dicuri dalam keadaan mati. Pelindung mana yang paling berperan?",
      options: ["Enkripsi disk (saat disimpan)", "TLS di sambungan", "Row-level security", "Audit log di server"],
      answer: 0,
      why: "Data yang dicuri berupa berkas di disk. TLS hanya melindungi data di jaringan, RLS dan audit hanya berlaku lewat database yang berjalan.",
      hint: "Datanya sedang dikirim atau sedang tersimpan?",
    },
    {
      id: "adv-04-21", kind: "py",
      prompt: "Hari ini 31 Oktober 2025. Dari daftar rahasia di kode, cetak nama yang umurnya lebih dari 90 hari, satu per baris, urut abjad.",
      start: `import datetime as dt

hari_ini = dt.date(2025, 10, 31)
rahasia = {"token_crm": "2025-10-01", "kunci_lake": "2025-05-10", "password_dwh": "2025-07-15", "token_bi": "2025-08-30"}
for nama in sorted(rahasia):
    print(nama)`,
      solution: `import datetime as dt

hari_ini = dt.date(2025, 10, 31)
rahasia = {"token_crm": "2025-10-01", "kunci_lake": "2025-05-10", "password_dwh": "2025-07-15", "token_bi": "2025-08-30"}
for nama in sorted(rahasia):
    if (hari_ini - dt.date.fromisoformat(rahasia[nama])).days > 90:
        print(nama)`,
      why: "kunci_lake (174 hari) dan password_dwh (108 hari) lewat 90 hari. token_bi berumur 62 hari dan token_crm 30 hari.",
      hint: "Kurangkan dua tanggal, lalu baca <code>.days</code>.",
    },
    {
      id: "adv-04-22", kind: "explain",
      prompt: "Jelaskan kenapa menghapus password di commit baru tidak cukup, dan apa urutan yang benar.",
      model: "Password lama tetap ada di riwayat Git dan mungkin sudah disalin, diklon, atau dipindai. Langkah pertama mencabut dan mengganti password itu, lalu memperbarui program yang memakainya, memeriksa log apakah sudah dipakai orang lain, dan memindahkan rahasia ke penyimpanan rahasia. Menulis ulang riwayat hanya perlu untuk data yang tidak bisa dicabut.",
      hint: "Apa yang terjadi pada salinan repositori yang sudah ada?",
    },
    {
      id: "adv-04-23", kind: "choice",
      prompt: "Mana yang termasuk lima pengendalian teknis Cyber Essentials?",
      options: ["Pembaruan keamanan", "Pemodelan data", "Uji beban server", "Analisis biaya cloud"],
      answer: 0,
      why: "Lima pengendaliannya: firewall, pengaturan aman, pembaruan keamanan, pengendalian akses pengguna, dan perlindungan dari program jahat.",
      hint: "Cari yang menutup celah pada perangkat lunak.",
    },
    {
      id: "adv-04-24", kind: "explain", level: "wawancara",
      prompt: "Pertanyaan wawancara: \"Perusahaan kami sedang mengejar ISO 27001. Sebagai data engineer, bukti apa yang bisa kamu siapkan?\"",
      model: "Daftar role dan hak akses dengan tinjauan berkala, catatan persetujuan akses dari pemilik data, audit log, bukti enkripsi saat disimpan dan dikirim, rotasi rahasia, riwayat pull request untuk perubahan pipeline, catatan insiden dan tindak lanjutnya, serta klasifikasi data. Intinya bukti bahwa aturan benar-benar dijalankan, bukan hanya tertulis.",
      hint: "Auditor meminta bukti yang bisa diperiksa.",
    },
  ];
