// Bagian 7, bab 4: keamanan, tata kelola, dan monitoring data (tiket K04, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta alat dicek ke situs resmi dengan WebFetch (Context7 tidak dipakai, kuota habis; disetujui pemilik kursus 27 Nov 2026).
// Catatan sumber: docs/riset/2026-11-27-sumber-adv-04.md. Angka data dihitung dengan tools/query.mjs dan Pyodide.
// CREATE ROLE, GRANT, SET ROLE, dan CREATE POLICY sudah diuji berjalan di PGlite (PostgreSQL 18.6) di dalam transaksi yang dibatalkan.

// Catatan run pipeline buatan untuk latihan monitoring. Jumlah baris (rows_loaded) sama dengan jumlah baris
// app.orders dan raw.web_events pada tanggal itu; waktu, status, dan nama pipeline adalah contoh buatan.
const RUNS = `create schema ops;
create table ops.pipeline_runs (
  run_id int primary key, pipeline text not null, run_date date not null,
  started_at timestamp not null, finished_at timestamp, status text not null, rows_loaded int);
insert into ops.pipeline_runs values
(1, 'muat_orders',     '2025-10-29', '2025-10-29 23:00', '2025-10-29 23:09', 'success', 18),
(2, 'muat_web_events', '2025-10-29', '2025-10-29 23:10', '2025-10-29 23:24', 'success', 430),
(3, 'muat_orders',     '2025-10-30', '2025-10-30 23:00', '2025-10-30 23:08', 'success', 18),
(4, 'muat_web_events', '2025-10-30', '2025-10-30 23:10', '2025-10-30 23:22', 'success', 365),
(5, 'muat_orders',     '2025-10-31', '2025-10-31 23:00', '2025-10-31 23:03', 'failed',  null),
(6, 'muat_web_events', '2025-10-31', '2025-10-31 23:10', '2025-10-31 23:12', 'success', 0),
(7, 'muat_orders',     '2025-10-31', '2025-10-31 23:50', '2025-10-31 23:58', 'success', 17);`;

export default {
  id: "adv-04",
  part: "advanced",
  title: "Keamanan, tata kelola, dan monitoring data",
  minutes: 75,
  goals: [
    "Menunjuk kolom data pribadi di TokoKita dan memberi setiap kolom kelas klasifikasi.",
    "Memberi hak akses minimum di PostgreSQL dengan <code>CREATE ROLE</code>, <code>GRANT</code>, dan <code>REVOKE</code>, lalu mengujinya dengan <code>SET ROLE</code>.",
    "Membatasi kolom dengan view dan membatasi baris dengan row-level security (<code>CREATE POLICY</code>).",
    "Menyamarkan data dengan masking (tampilkan sebagian) dan pseudonimisasi (hash bergaram) di SQL maupun Python.",
    "Menjelaskan katalog data, pemilik data, glosarium bisnis, dan lineage, termasuk padanannya di Microsoft Fabric.",
    "Memantau pipeline dari catatan run: gagal, sukses tapi kosong, dan terlambat dari SLA, lalu menjelaskan alert dan audit log.",
  ],
  terms: [
    { term: "data governance", def: "Tata kelola data: aturan, peran, dan proses yang menentukan siapa bertanggung jawab atas suatu data, apa artinya, siapa boleh memakainya, dan bagaimana mutunya dijaga." },
    { term: "data pribadi", def: "Informasi tentang orang yang teridentifikasi atau bisa diidentifikasi, langsung maupun lewat data lain, misalnya nama, email, nomor telepon, lokasi, atau nomor pelanggan. Dalam bahasa Inggris sering disebut PII (<i>personally identifiable information</i>)." },
    { term: "klasifikasi data", def: "Pengelompokan data menurut tingkat kerahasiaannya, misalnya publik, internal, rahasia, dan data pribadi, supaya setiap kelompok mendapat aturan akses yang sesuai." },
    { term: "hak akses minimum", def: "Prinsip memberi setiap orang atau program hanya hak yang benar-benar dibutuhkan untuk tugasnya, tidak lebih. Dalam bahasa Inggris: <i>least privilege</i>." },
    { term: "role", def: "Di PostgreSQL, identitas yang bisa memiliki objek dan menerima hak akses. Role bisa dipakai sebagai pengguna (kalau punya atribut LOGIN) atau sebagai kelompok." },
    { term: "row-level security", def: "Pembatasan di tingkat baris: database hanya menampilkan baris yang lolos aturan (policy) untuk role yang sedang bertanya. Disingkat RLS." },
    { term: "masking", def: "Menampilkan data sensitif hanya sebagian, misalnya <code>si***@mail.example</code>, supaya orang bisa bekerja dengan datanya tanpa melihat nilai lengkapnya." },
    { term: "pseudonimisasi", def: "Mengganti pengenal orang dengan kode samaran, sehingga data tidak bisa dikaitkan ke orangnya tanpa informasi tambahan yang disimpan terpisah." },
    { term: "garam", def: "Teks rahasia yang ditambahkan ke nilai sebelum di-hash (bahasa Inggris: <i>salt</i>), supaya orang yang tidak tahu garamnya tidak bisa membuat kode samaran yang sama dari daftar email atau nomor pelanggan." },
    { term: "katalog data", def: "Daftar aset data sebuah organisasi (tabel, berkas, laporan) beserta keterangan, pemilik, klasifikasi, dan asal-usulnya, yang bisa dicari pengguna." },
    { term: "pemilik data", def: "Orang atau tim bisnis yang bertanggung jawab atas suatu data: menentukan artinya, menyetujui siapa boleh memakainya, dan menjadi tempat bertanya kalau datanya aneh." },
    { term: "glosarium bisnis", def: "Daftar istilah bisnis beserta definisi resminya, misalnya \"pelanggan aktif\" atau \"pendapatan bersih\", supaya semua tim memakai arti yang sama." },
    { term: "lineage", def: "Asal-usul data: dari sumber mana sebuah tabel atau laporan dibuat dan lewat langkah apa saja, serta objek apa saja yang bergantung padanya." },
    { term: "monitoring", def: "Pemeriksaan rutin dan otomatis bahwa pipeline berjalan, datanya datang tepat waktu, dan jumlahnya wajar." },
    { term: "alert", def: "Pemberitahuan otomatis ke orang yang bertugas (lewat email, chat, dan sejenisnya) saat sebuah pemeriksaan monitoring gagal." },
    { term: "SLA", def: "<i>Service level agreement</i>: kesepakatan tertulis tentang layanan, misalnya \"data pesanan hari ini siap paling lambat pukul 23:45\". Monitoring memeriksa apakah kesepakatan itu dipenuhi." },
    { term: "audit log", def: "Catatan tentang siapa melakukan apa, kapan, dan terhadap data mana, yang disimpan supaya bisa diperiksa kemudian." },
  ],
  introduces: ["RIGHT()"],
  sections: [
    {
      title: "Tiga pertanyaan: siapa, apa, dan kapan",
      html: `<p>Data engineer tidak hanya memindahkan data. Ia juga ikut menjawab tiga pertanyaan:</p>
<ul><li><b>Keamanan</b>: siapa boleh melihat data apa? Analis pemasaran butuh jumlah pelanggan per kota, bukan nomor telepon mereka.</li>
<li><b>Tata kelola</b> (<i>data governance</i>): apa arti data ini, siapa yang bertanggung jawab, dan dari mana asalnya?</li>
<li><b>Monitoring</b>: apakah data hari ini sudah datang, lengkap, dan tepat waktu?</li></ul>
<p>Ketiganya muncul di ujian DP-700. Panduan ujiannya memuat bagian <i>Configure security and governance</i> (akses tingkat workspace, item, baris, kolom, objek, dan berkas, dynamic data masking, sensitivity label, endorsement) dan <i>Monitor Fabric items</i> (memantau ingest, transformasi, refresh model semantik, dan mengatur alert). Bab Fabric di Bagian 6 sudah membahas hak akses di tingkat workspace dan item. Bab ini turun ke tingkat database dan pipeline, dengan latihan PostgreSQL sungguhan.</p>`,
      examples: [],
    },
    {
      title: "Data pribadi di TokoKita",
      html: `<p><b>Data pribadi</b> adalah informasi tentang orang yang teridentifikasi atau bisa diidentifikasi. UK GDPR (aturan perlindungan data di Inggris, yang berlaku untuk perusahaan UK tempat kamu mungkin bekerja) menyebut contohnya: nama, nomor identitas, data lokasi, dan pengenal daring. "Bisa diidentifikasi" mencakup cara tidak langsung, yaitu lewat data lain. Di Indonesia, aturannya adalah Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi, yang berlaku sejak 17 Oktober 2022. Bab ini menjelaskan cara teknis, bukan nasihat hukum; kewajiban hukum ditanyakan ke tim hukum atau petugas perlindungan data perusahaan.</p>
<p>Menurut kamus data, kolom pribadi TokoKita adalah:</p>
<ul><li><code>app.customers</code>: <code>full_name</code>, <code>email</code>, <code>phone</code>. Lokasi hanya disimpan sampai tingkat kota (<code>city_id</code>); TokoKita tidak menyimpan alamat jalan.</li>
<li><code>raw.customer_snapshot</code>: <code>full_name</code> dan <code>email</code> per akhir bulan.</li>
<li><code>app.staff</code>: <code>full_name</code> 25 karyawan.</li></ul>
<p><code>customer_id</code> di <code>app.orders</code> dan <code>raw.web_events</code> juga termasuk, karena bisa digabung ke <code>app.customers</code> untuk menemukan orangnya. Dari 1.500 pelanggan, 1.435 mengisi telepon dan 65 tidak; semua 1.500 email berbeda.</p>
<p>Contoh di bawah mencari kolom bernama <code>full_name</code>, <code>email</code>, atau <code>phone</code> lewat <code>information_schema.columns</code>, yang kamu pakai di Capstone A. Pencarian nama kolom hanya titik awal: kolom pribadi bisa saja bernama lain, jadi kamus data tetap dibaca.</p>`,
      examples: [{ sql: `select table_schema, table_name, column_name
from information_schema.columns
where table_schema in ('app', 'raw')
  and column_name in ('full_name', 'email', 'phone')
order by table_schema, table_name, column_name;`, note: "Enam kolom di tiga tabel. customer_id tidak tertangkap pencarian ini, padahal termasuk data pribadi; itu alasan kamus data tetap harus dibaca." }],
    },
    {
      title: "Klasifikasi data",
      html: `<p><b>Klasifikasi data</b> mengelompokkan data menurut tingkat kerahasiaannya, supaya aturan aksesnya tidak diputuskan satu per satu. Nama dan jumlah kelas ditetapkan setiap organisasi. Contoh pembagian untuk TokoKita (asumsi saya, bukan standar resmi):</p>
<div class="tw"><table class="t"><tr><th>Kelas</th><th>Contoh kolom</th><th>Siapa boleh melihat</th></tr>
<tr><td>Publik</td><td><code>app.products.product_name</code>, <code>list_price</code></td><td>siapa saja, karena tampil di situs</td></tr>
<tr><td>Internal</td><td><code>app.orders.status</code>, <code>shipping_fee</code></td><td>karyawan</td></tr>
<tr><td>Rahasia</td><td><code>raw.finance_monthly.gross_sales</code></td><td>tim keuangan dan yang disetujui</td></tr>
<tr><td>Data pribadi</td><td><code>full_name</code>, <code>email</code>, <code>phone</code></td><td>hanya yang tugasnya butuh, sisanya lewat versi tersamar</td></tr></table></div>
<p>Kelasnya bisa dicatat dengan <code>COMMENT ON</code> supaya ikut terbaca di kamus data. Dokumentasi PostgreSQL mengingatkan bahwa komentar bisa dibaca semua pengguna yang tersambung ke database, jadi jangan menaruh rahasia di dalamnya.</p>
<p>Di Microsoft Fabric, klasifikasi dipasang sebagai <i>sensitivity label</i> dari Microsoft Purview Information Protection. Label dipasang pada item Fabric (lakehouse, laporan, dan lainnya) dan secara bawaan menurun ke item yang bergantung padanya.</p>`,
      examples: [{ sql: `comment on column app.customers.full_name is 'Kelas: data pribadi.';
comment on column app.customers.email is 'Kelas: data pribadi.';
comment on column app.customers.phone is 'Kelas: data pribadi. NULL kalau tidak diisi.';
comment on column app.customers.segment is 'Kelas: internal.';

select column_name,
       col_description('app.customers'::regclass, ordinal_position::integer) as keterangan
from information_schema.columns
where table_schema = 'app' and table_name = 'customers'
order by ordinal_position;`, note: "Kolom yang belum diberi kelas tampil NULL, sehingga mudah dicari. Komentar ini ikut dibatalkan bersama transaksi latihan." }],
    },
    {
      title: "Hak akses minimum: role, GRANT, dan REVOKE",
      html: `<p><b>Hak akses minimum</b> berarti setiap orang atau program hanya mendapat hak yang dibutuhkan tugasnya. Kalau akun analis bocor, kerusakannya terbatas pada apa yang memang boleh ia baca.</p>
<p>Di PostgreSQL, hak diberikan ke <b>role</b>. Role bisa berperan sebagai pengguna atau sebagai kelompok. <code>CREATE ROLE nama</code> membuat role yang secara bawaan tidak bisa login (<code>NOLOGIN</code>), cocok sebagai kelompok. Role berlaku untuk semua database di satu server.</p>
<ul><li>Objek baru dimiliki role yang membuatnya, dan awalnya hanya pemilik (atau superuser) yang bisa memakainya.</li>
<li><code>GRANT USAGE ON SCHEMA app TO r</code> mengizinkan role mencari objek di skema <code>app</code>. Tanpa ini, hak atas tabelnya tidak bisa dipakai.</li>
<li><code>GRANT SELECT ON app.orders TO r</code> mengizinkan membaca tabel. Hak lain: <code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code>, dan seterusnya.</li>
<li><code>REVOKE SELECT ON app.orders FROM r</code> mencabutnya.</li>
<li><code>TO PUBLIC</code> memberi hak ke semua role. Hindari untuk data yang tidak publik.</li></ul>
<p>Untuk menguji, <code>SET ROLE r</code> membuat pemeriksaan hak berjalan seolah-olah <code>r</code> yang login, dan <code>RESET ROLE</code> mengembalikannya. Di mesin latihan kamu masuk sebagai <code>postgres</code>, seorang <i>superuser</i> (pengguna dengan semua hak); dokumentasi PostgreSQL menyebut superuser melewati semua pemeriksaan hak kecuali hak login. Jadi uji hak selalu dengan <code>SET ROLE</code>. Role yang kamu buat ikut hilang saat transaksi latihan dibatalkan, begitu juga efek <code>SET ROLE</code>.</p>
<p>Kalau role <code>analis_laporan</code> di contoh menjalankan <code>select count(*) from app.customers</code>, PostgreSQL menolak dengan <code>permission denied for table customers</code>. Fungsi <code>has_table_privilege(role, tabel, 'SELECT')</code> memeriksa hak itu tanpa membuat error.</p>`,
      examples: [
        { sql: `create role analis_laporan;
grant usage on schema app to analis_laporan;
grant select on app.orders, app.order_items to analis_laporan;

set role analis_laporan;
select current_user, count(*) as jumlah_pesanan
from app.orders;`, note: "current_user menampilkan analis_laporan, dan query membaca 12.007 pesanan. Role ini boleh membaca pesanan, tetapi tidak tahu siapa pemesannya." },
        { sql: `create role analis_laporan;
grant usage on schema app to analis_laporan;
grant select on app.orders to analis_laporan;
revoke select on app.orders from analis_laporan;
grant select on app.order_items to analis_laporan;

select t.tabel, has_table_privilege('analis_laporan', t.tabel, 'SELECT') as boleh_baca
from (values ('app.orders'), ('app.order_items'), ('app.customers')) as t(tabel);`, note: "Setelah REVOKE, app.orders kembali false. Hanya app.order_items yang true." },
      ],
    },
    {
      title: "Membatasi kolom: view dan GRANT per kolom",
      html: `<p>Analis CRM butuh segmen dan kota pelanggan, tetapi tidak butuh nama, email, dan telepon. Ada dua cara:</p>
<ul><li><b>View tanpa kolom pribadi.</b> Menurut dokumentasi PostgreSQL, secara bawaan akses ke tabel di balik view diperiksa dengan hak <b>pemilik view</b>. Jadi cukup beri <code>GRANT SELECT</code> pada view; role tidak perlu hak atas <code>app.customers</code>. (Opsi <code>security_invoker</code> membalik aturan ini: hak orang yang bertanya yang diperiksa.)</li>
<li><b>GRANT per kolom</b>: <code>GRANT SELECT (customer_id, city_id, segment) ON app.customers TO r</code>. Query yang menyebut <code>email</code> ditolak, termasuk <code>select *</code>.</li></ul>
<p>View lebih mudah dipakai: analis menulis <code>select *</code> tanpa error, dan view bisa sekaligus berisi kolom yang sudah disamarkan.</p>`,
      examples: [{ sql: `create view app.v_pelanggan_analitik as
select customer_id, city_id, segment, signup_date
from app.customers;

create role analis_crm;
grant usage on schema app to analis_crm;
grant select on app.v_pelanggan_analitik to analis_crm;

set role analis_crm;
select segment, count(*) as jumlah
from app.v_pelanggan_analitik
group by segment
order by segment;`, note: "Gold 144, Reguler 841, Silver 515. Role analis_crm membaca lewat view tanpa punya hak atas app.customers." }],
    },
    {
      title: "Membatasi baris: row-level security",
      html: `<p><b>Row-level security</b> (RLS) membatasi baris. Misalnya tim wilayah Jawa hanya boleh melihat pelanggan di Jawa. Dua langkahnya:</p>
<ol><li><code>ALTER TABLE app.customers ENABLE ROW LEVEL SECURITY</code> menyalakan RLS di tabel.</li>
<li><code>CREATE POLICY nama ON tabel FOR SELECT TO role USING (syarat)</code> membuat aturan: baris yang syaratnya bernilai true terlihat, sisanya disembunyikan tanpa error.</li></ol>
<p>Tiga hal dari dokumentasi PostgreSQL yang sering menjebak:</p>
<ul><li>Kalau RLS menyala tetapi tidak ada policy untuk role itu, berlaku <i>default deny</i>: tidak ada baris yang terlihat sama sekali.</li>
<li>Superuser dan role beratribut <code>BYPASSRLS</code> selalu melewati RLS. Pemilik tabel biasanya juga, kecuali tabelnya diberi <code>FORCE ROW LEVEL SECURITY</code>.</li>
<li>Policy tanpa <code>TO</code> berlaku untuk semua role.</li></ul>
<p>RLS tetap butuh <code>GRANT SELECT</code>: GRANT menentukan boleh membaca tabel atau tidak, policy menentukan baris mana.</p>`,
      examples: [{ sql: `create role tim_jawa;
grant usage on schema app to tim_jawa;
grant select on app.customers, app.cities to tim_jawa;

alter table app.customers enable row level security;
create policy pelanggan_jawa on app.customers
  for select to tim_jawa
  using (city_id in (select city_id from app.cities where island = 'Jawa'));

set role tim_jawa;
select current_user, count(*) as pelanggan_terlihat
from app.customers;`, note: "tim_jawa melihat 1.030 dari 1.500 pelanggan, sama dengan jumlah pelanggan yang kotanya di pulau Jawa. Query-nya sama sekali tidak menyebut syarat pulau; database yang menambahkannya." }],
    },
    {
      title: "Masking: menampilkan sebagian",
      html: `<p><b>Masking</b> menampilkan nilai sensitif hanya sebagian. Petugas layanan pelanggan cukup melihat <code>si***@surel.example</code> dan empat angka terakhir telepon untuk mencocokkan penelepon.</p>
<p>Fungsinya sudah kamu kenal, ditambah satu: <code>right(teks, n)</code> mengambil <code>n</code> karakter terakhir, kebalikan <code>left</code>. Telepon NULL tetap NULL setelah digabung dengan <code>||</code>, jadi COALESCE memberi kalimat penggantinya.</p>
<p>Masking di query atau view hanya menyembunyikan tampilan. Dokumentasi Microsoft tentang dynamic data masking SQL Server menegaskan hal yang sama: masking mencegah data terlihat tanpa sengaja, tetapi pengguna yang boleh menulis query bebas bisa menebak nilai aslinya lewat syarat WHERE. Masking selalu dipasangkan dengan hak akses minimum.</p>`,
      examples: [{ sql: `select customer_id,
       left(email, 2) || '***@' || split_part(email, '@', 2) as email_samaran,
       coalesce('********' || right(phone, 4), 'tidak diisi') as telepon_samaran
from app.customers
where customer_id <= 5
order by customer_id;`, note: "Pelanggan 4 tidak mengisi telepon, sehingga tampil \"tidak diisi\". Semua telepon TokoKita 12 digit, jadi 8 bintang ditambah 4 angka menjaga panjangnya." }],
    },
    {
      title: "Pseudonimisasi dengan hash bergaram",
      html: `<p><b>Pseudonimisasi</b> mengganti pengenal orang dengan kode samaran. Menurut definisi UK GDPR, datanya tidak bisa lagi dikaitkan ke orangnya <b>tanpa informasi tambahan</b>, dan informasi tambahan itu harus disimpan terpisah serta dilindungi. Artinya data tersamar masih bisa dikaitkan kembali oleh yang memegang kuncinya, jadi tetap dijaga. Bedanya dengan masking: kode samaran selalu sama untuk orang yang sama, sehingga analis tetap bisa menghitung pesanan per pelanggan dan menggabung tabel.</p>
<p>Caranya dengan fungsi <i>hash</i>: fungsi yang mengubah teks apa pun menjadi kode berpanjang tetap; teks sama selalu menghasilkan kode sama. Hash tanpa tambahan tidak cukup, karena siapa pun yang punya daftar email bisa menghitung hash setiap email lalu mencocokkannya. Karena itu ditambahkan <b>garam</b>: teks rahasia yang digabung ke nilai sebelum di-hash dan disimpan di luar kode, misalnya di variabel lingkungan.</p>
<p>Pilih nilai yang tidak berubah. Di <code>raw.customer_snapshot</code>, 46 pelanggan berganti email antara Januari dan Oktober 2025; hash email mereka ikut berganti dan riwayatnya terputus. <code>customer_id</code> tidak berubah, jadi lebih cocok di-hash.</p>
<p>Di PostgreSQL: <code>convert_to(teks, 'UTF8')</code> mengubah teks menjadi byte, <code>sha256()</code> menghitung hash SHA-256 dari byte itu, dan <code>encode(..., 'hex')</code> menuliskannya sebagai 64 karakter heksadesimal (0–9 dan a–f). Contoh mengambil 16 karakter pertama supaya ringkas. Di Python, <code>hashlib.sha256(byte).hexdigest()</code> memberi kode yang sama untuk byte yang sama.</p>
<p>Dokumentasi Python mengingatkan: hash SHA-256 bergaram tidak cocok untuk menyimpan <b>kata sandi</b>; untuk itu ada fungsi khusus yang sengaja lambat. Bab ini memakai hash untuk kode samaran, bukan kata sandi.</p>`,
      examples: [
        { sql: `select customer_id,
       left(encode(sha256(convert_to('garam-latihan' || customer_id::text, 'UTF8')), 'hex'), 16) as kode_pelanggan,
       segment
from app.customers
where customer_id <= 3
order by customer_id;`, note: "Garam 'garam-latihan' hanya untuk latihan. Di pekerjaan nyata, garam tidak pernah ditulis di query yang disimpan di Git." },
        { lang: "py", code: `import csv
import hashlib
import os

GARAM = os.environ.get("TOKOKITA_GARAM", "garam-latihan")

def kode_samaran(nilai):
    teks = GARAM + str(nilai)
    return hashlib.sha256(teks.encode("utf-8")).hexdigest()[:16]

kode = []
with open("/data/app/customers.csv", encoding="utf-8", newline="") as f:
    for baris in csv.DictReader(f):
        kode.append(kode_samaran(baris["customer_id"]))

print(kode[:3])
print("pelanggan:", len(kode), "kode berbeda:", len(set(kode)))
print("garam lain:", hashlib.sha256(("garam-lain" + "1").encode("utf-8")).hexdigest()[:16])`, note: "Tiga kode pertama sama persis dengan hasil SQL di atas, karena byte yang di-hash sama. Semua 1.500 kode berbeda. Dengan garam lain, kode pelanggan 1 berubah total, jadi tanpa garamnya orang luar tidak bisa membuat kode yang cocok." },
      ],
    },
    {
      title: "Tata kelola: katalog, pemilik, glosarium, lineage",
      html: `<p>Keamanan menjawab "siapa boleh". Tata kelola menjawab "apa ini dan siapa yang bertanggung jawab". Empat alat utamanya:</p>
<ul><li><b>Katalog data</b>: daftar aset data yang bisa dicari, dengan keterangan, kelas, dan pemiliknya. Kamus data TokoKita dan komentar <code>COMMENT ON</code> adalah katalog kecil.</li>
<li><b>Pemilik data</b>: orang atau tim bisnis yang menentukan arti data dan menyetujui akses. Data engineer menjalankan pipeline-nya, tetapi tim CRM, misalnya, yang memutuskan siapa boleh membaca email pelanggan.</li>
<li><b>Glosarium bisnis</b>: definisi resmi istilah. Di bab uji kualitas data kamu melihat <code>gross_sales</code> keuangan ternyata berbeda arti dengan <code>gross_amount</code> mart. Glosarium mencegah kebingungan itu.</li>
<li><b>Lineage</b>: asal-usul data. Saat <code>raw.web_events</code> berhenti datang, lineage menunjukkan laporan mana yang ikut terdampak.</li></ul>
<p>Di Microsoft Fabric (relevan untuk DP-700):</p>
<ul><li><i>Lineage view</i> tersedia otomatis di setiap workspace: menampilkan hubungan semua item di workspace itu, ditambah item di luar workspace yang berada satu langkah di hulunya.</li>
<li><i>Endorsement</i> memberi lencana: <b>Promoted</b> (pembuat menganggap item siap dipakai ulang; bisa dipasang siapa pun yang punya hak tulis), <b>Certified</b> (diperiksa peninjau yang ditunjuk admin), dan <b>Master data</b> (sumber utama, misalnya daftar pelanggan; hanya pengguna yang ditunjuk admin).</li>
<li><i>Sensitivity label</i> untuk klasifikasi, seperti di bagian sebelumnya.</li></ul>
<p>Microsoft Purview Unified Catalog menyediakan <i>governance domain</i> (pengelompokan data per bidang bisnis), <i>data product</i> (kumpulan aset data untuk satu kebutuhan), dan <i>glossary term</i> (istilah glosarium). Menurut halaman Microsoft Learn-nya, kemampuan tata kelola data Purview sedang dihentikan dan dipindahkan ke Microsoft Fabric; yang sudah ada tetap dirawat sampai 12 November 2027. Fitur keamanan dan kepatuhan Purview, termasuk sensitivity label, tidak ikut dihentikan.</p>`,
      examples: [],
    },
    {
      title: "Monitoring pipeline: gagal, kosong, terlambat",
      html: `<p><b>Monitoring</b> adalah pemeriksaan otomatis setelah setiap run pipeline. Uji freshness dan volume dari bab uji kualitas data adalah bagian dari monitoring. Bagian ini menambahkan sumber ketiga: <b>catatan run</b>, yaitu tabel berisi satu baris per run (waktu mulai, waktu selesai, status, jumlah baris yang dimuat).</p>
<p>Tabel <code>ops.pipeline_runs</code> di contoh adalah catatan buatan. Jumlah barisnya sama dengan data asli: 18, 18, dan 17 pesanan pada 29–31 Oktober; 430 dan 365 aktivitas web pada 29–30 Oktober, dan 0 pada 31 Oktober. Kesepakatannya, atau <b>SLA</b>: data hari itu siap paling lambat pukul 23:45.</p>
<p>Ada tiga keadaan yang harus tertangkap:</p>
<ul><li><b>Gagal</b>: <code>status</code> bukan success.</li>
<li><b>Sukses tapi kosong</b>: status success tetapi 0 baris. Inilah yang terjadi pada <code>muat_web_events</code>: pipeline berjalan tanpa error, padahal tidak ada data yang datang. Monitoring yang hanya melihat status akan menampilkan warna hijau.</li>
<li><b>Terlambat</b>: run pertama <code>muat_orders</code> gagal pukul 23:03, diulang, lalu selesai 23:58. Datanya lengkap, tetapi SLA 23:45 terlewati.</li></ul>
<p>Query mengambil run terakhir setiap pipeline dengan ROW_NUMBER, lalu memberi label dengan CASE. Urutan WHEN penting: status diperiksa dulu, karena run gagal punya <code>rows_loaded</code> NULL.</p>`,
      examples: [{ setup: RUNS, sql: `select pipeline, status, finished_at, rows_loaded,
       case when status <> 'success' then 'gagal'
            when rows_loaded = 0 then 'sukses tapi kosong'
            when finished_at > run_date + interval '23 hours 45 minutes' then 'terlambat dari SLA'
            else 'aman' end as kondisi
from (
  select r.*, row_number() over (partition by pipeline order by started_at desc) as urutan
  from ops.pipeline_runs as r
  where run_date = date '2025-10-31'
) as t
where urutan = 1
order by pipeline;`, note: "Dua baris, keduanya perlu tindakan: muat_orders terlambat dari SLA, muat_web_events sukses tapi kosong. Tidak ada yang aman hari ini." }],
    },
    {
      title: "Alert dan SLA",
      html: `<p>Hasil monitoring tidak berguna kalau tidak ada yang membacanya. <b>Alert</b> mengirim pemberitahuan otomatis ke orang yang bertugas saat pemeriksaan gagal. Beberapa saran praktis (pendapat saya, bukan aturan resmi):</p>
<ul><li>Alert hanya untuk hal yang butuh tindakan. Alert yang terlalu sering diabaikan orang.</li>
<li>Isinya menjawab "apa, sejak kapan, seberapa parah": nama pipeline, pemeriksaan yang gagal, nilai yang terlihat dibanding batasnya, dan tautan ke catatan run.</li>
<li>Setiap alert punya penerima yang jelas, dan data penting punya <b>SLA</b> tertulis yang disepakati dengan pemilik data, supaya "terlambat" punya arti yang sama bagi semua orang.</li></ul>
<p>Di Fabric, <i>Monitor hub</i> (saat ini masih <i>preview</i>, yaitu versi uji) mengumpulkan riwayat run job dari semua item yang boleh kamu lihat, dan punya halaman <i>Alerts</i> untuk mengatur siapa yang menerima pemberitahuan saat job gagal.</p>`,
      examples: [],
    },
    {
      title: "Audit log",
      html: `<p><b>Audit log</b> mencatat siapa melakukan apa, kapan, dan terhadap data mana. Gunanya untuk menyelidiki kebocoran dan membuktikan bahwa aturan akses dijalankan.</p>
<ul><li>PostgreSQL punya pengaturan <code>log_statement</code> dengan nilai <code>none</code> (bawaan), <code>ddl</code> (perintah CREATE, ALTER, DROP), <code>mod</code> (ditambah INSERT, UPDATE, DELETE, dan sejenisnya), dan <code>all</code>. <code>log_connections</code> mencatat sambungan yang masuk. Dokumentasinya mengingatkan bahwa perintah yang dicatat bisa berisi data sensitif, bahkan kata sandi, jadi berkas log sendiri harus dijaga.</li>
<li>SQL Server punya <i>SQL Server Audit</i>: sebuah audit berisi <i>server audit specification</i> untuk kejadian tingkat server dan <i>database audit specification</i> untuk kejadian tingkat database. Hasilnya ditulis ke berkas atau ke event log Windows.</li></ul>
<p>Pengaturan server dibaca dari view <code>pg_settings</code>. Di mesin latihan, <code>log_statement</code> bernilai <code>none</code> dan <code>log_connections</code> kosong, artinya keduanya mati. Di server kantor, nilai ini diatur admin database, bukan lewat query latihan.</p>`,
      examples: [{ sql: `select name, setting
from pg_settings
where name in ('log_statement', 'log_connections', 'log_disconnections')
order by name;`, note: "log_connections kosong dan log_disconnections off: tidak ada sambungan yang dicatat. log_statement none: tidak ada perintah yang dicatat." }],
    },
  ],
  tsql: [
    { pg: "create role analis_laporan;", tsql: "CREATE ROLE analis_laporan;\nCREATE USER budi WITHOUT LOGIN;\nALTER ROLE analis_laporan ADD MEMBER budi;", note: "Di SQL Server, CREATE ROLE membuat role database (kelompok) di database aktif saja. Login (tingkat server) dan user (tingkat database) adalah dua hal terpisah; anggota ditambahkan dengan ALTER ROLE ... ADD MEMBER." },
    { pg: "grant usage on schema app to r;\ngrant select on app.orders to r;", tsql: "GRANT SELECT ON OBJECT::app.orders TO r;\n-- atau seluruh skema:\nGRANT SELECT ON SCHEMA::app TO r;", note: "SQL Server tidak punya hak USAGE pada skema. Kata OBJECT:: boleh dihapus kalau nama skema ditulis." },
    { pg: "revoke select on app.orders from r;", tsql: "REVOKE SELECT ON OBJECT::app.orders FROM r;", note: "SQL Server juga punya DENY untuk melarang secara tegas. Dokumentasinya mencatat pengecualian: DENY di tingkat tabel tidak mengalahkan GRANT di tingkat kolom." },
    { pg: "grant select (customer_id, city_id, segment) on app.customers to r;", tsql: "GRANT SELECT ON app.customers (customer_id, city_id, segment) TO r;", note: "Hak per kolom di SQL Server hanya untuk SELECT, REFERENCES, UPDATE, dan UNMASK." },
    { pg: "set role tim_jawa;\n...\nreset role;", tsql: "EXECUTE AS USER = 'budi';\n...\nREVERT;", note: "EXECUTE AS butuh user, bukan role: nama yang dipakai tidak boleh grup atau role. Uji dengan user anggota role itu." },
    { pg: "alter table app.customers enable row level security;\ncreate policy pelanggan_jawa on app.customers\n  for select to tim_jawa using (...);", tsql: "CREATE FUNCTION keamanan.fn_jawa(@city_id int)\n  RETURNS TABLE WITH SCHEMABINDING\nAS RETURN SELECT 1 AS boleh FROM app.cities\n  WHERE city_id = @city_id AND island = 'Jawa' AND USER_NAME() = 'budi';\nGO\nCREATE SECURITY POLICY keamanan.filter_jawa\n  ADD FILTER PREDICATE keamanan.fn_jawa(city_id) ON app.customers\n  WITH (STATE = ON);", note: "Syaratnya ditulis sebagai inline table-valued function (fungsi yang mengembalikan tabel), lalu dipasang dengan CREATE SECURITY POLICY. Bedanya dengan PostgreSQL: policy SQL Server berlaku untuk semua pengguna, termasuk pemilik database (dbo) dan pemilik tabel. Fabric Warehouse hanya mendukung filter predicate." },
    { pg: "right(phone, 4)", tsql: "RIGHT(phone, 4)", note: "Sama. SQL Server juga punya dynamic data masking yang dipasang di kolom: ALTER TABLE app.customers ALTER COLUMN email ADD MASKED WITH (FUNCTION = 'email()'); tampil seperti aXXX@XXXX.com untuk pengguna tanpa hak UNMASK. Data yang tersimpan tidak berubah." },
    { pg: "encode(sha256(convert_to('garam' || x, 'UTF8')), 'hex')", tsql: "HASHBYTES('SHA2_256', 'garam' + x)", note: "HASHBYTES mengembalikan varbinary (deretan byte), bukan teks heksadesimal. MD2, MD4, MD5, SHA, dan SHA1 sudah usang sejak SQL Server 2016; pakai SHA2_256 atau SHA2_512." },
    { pg: "log_statement = 'ddl'", tsql: "CREATE SERVER AUDIT ...;\nCREATE DATABASE AUDIT SPECIFICATION ...;", note: "SQL Server Audit menulis ke berkas, Windows Security log, atau Windows Application log. Audit dibuat dalam keadaan mati dan harus dinyalakan." },
  ],
  summary: [
    "Data pribadi TokoKita: full_name, email, phone (app.customers), full_name dan email (raw.customer_snapshot), full_name (app.staff), serta customer_id yang bisa digabung ke orangnya.",
    "Klasifikasi data memberi setiap kolom kelas (misalnya publik, internal, rahasia, data pribadi) supaya aturan aksesnya konsisten; di Fabric dipasang sebagai sensitivity label.",
    "Hak akses minimum: CREATE ROLE, GRANT USAGE ON SCHEMA, GRANT SELECT hanya pada objek yang dibutuhkan, REVOKE untuk mencabut. Uji dengan SET ROLE, karena superuser melewati semua pemeriksaan hak.",
    "View tanpa kolom pribadi atau GRANT per kolom membatasi kolom; row-level security (ENABLE ROW LEVEL SECURITY + CREATE POLICY) membatasi baris. RLS tanpa policy berarti tidak ada baris yang terlihat.",
    "Masking menampilkan sebagian (left, right, split_part) dan tidak cukup sendirian. Pseudonimisasi memakai hash bergaram atas nilai yang tidak berubah, dengan garam disimpan di luar kode.",
    "Tata kelola: katalog data, pemilik data, glosarium bisnis, dan lineage. Di Fabric: lineage view, endorsement (Promoted, Certified, Master data), dan sensitivity label.",
    "Monitoring memeriksa run gagal, sukses tapi kosong, dan terlambat dari SLA, ditambah freshness dan volume. Alert dikirim hanya untuk hal yang butuh tindakan.",
    "Audit log mencatat siapa melakukan apa dan kapan: log_statement dan log_connections di PostgreSQL, SQL Server Audit di SQL Server.",
  ],
  drills: [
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
        "Pseudonimisasi customer_id dengan hash bergaram, garamnya disimpan di luar kode",
        "Hash email tanpa garam",
        "Menghapus customer_id dari kedua tabel",
      ],
      answer: 1,
      why: "Kode samaran dari customer_id selalu sama untuk pelanggan yang sama, jadi bisa dipakai untuk menghitung dan menggabung. Masking email tidak unik dan berubah kalau email berganti. Hash tanpa garam bisa dicocokkan siapa pun yang punya daftar email. Menghapus customer_id membuat penggabungan mustahil.",
      hint: "Butuh kode yang sama untuk orang yang sama, tetapi tidak bisa dibuat ulang oleh orang luar.",
    },
    {
      id: "adv-04-03", kind: "build",
      prompt: "Buat role <code>analis_laporan</code> yang boleh membaca <code>app.orders</code> dan <code>app.order_items</code> saja (ingat hak pada skema <code>app</code>). Jangan beri hak pada tabel lain. Pemeriksa akan menampilkan hak role itu pada skema dan empat tabel.",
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
      prompt: "Tulis pemeriksaan freshness dalam jam untuk <code>app.orders</code> (kolom <code>order_ts</code>) dan <code>raw.web_events</code> (kolom <code>event_ts</code>). Tampilkan <code>tabel</code>, <code>data_terakhir</code>, dan <code>umur_jam</code>: selisih jam antara data terakhir dan akhir hari ini (<code>timestamp '2025-11-01 00:00'</code>), dibulatkan 2 desimal. Urutkan menurut umur_jam dari terkecil.",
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
      why: "muat_orders: sukses terakhir 31 Okt 23:58, 1 gagal, 17 baris. muat_web_events: 31 Okt 23:12, 0 gagal, 0 baris. Ringkasan ini memperlihatkan bahwa pipeline tanpa kegagalan pun bisa bermasalah: muat_web_events tidak pernah gagal, tetapi run terakhirnya kosong. Di wawancara, sebutkan bahwa status saja tidak cukup; jumlah baris dan freshness juga dipantau.",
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
        "Pemeriksaan volume dan freshness: jumlah baris yang dimuat dibanding biasanya, dan umur data terakhir dibanding batasnya.",
        "Menambah jumlah percobaan ulang (retry) pipeline.",
        "Memberi semua analis hak baca ke tabel mentah supaya mereka mengecek sendiri.",
      ],
      answer: 1,
      why: "Status sukses hanya berarti pipeline berjalan tanpa error. Run muat_web_events tanggal 31 Oktober sukses dengan 0 baris. Pemeriksaan volume menangkap 0 dibanding ratusan baris biasanya, dan freshness menangkap data terakhir yang berumur 27 jam. Retry tidak menolong karena tidak ada error, dan membuka tabel mentah melanggar hak akses minimum.",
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
  ],
};
