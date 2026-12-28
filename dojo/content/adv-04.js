// Bagian 7, bab 4: keamanan, tata kelola, dan monitoring data (tiket K04, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta alat dicek ke situs resmi dengan WebFetch (Context7 tidak dipakai, kuota habis; disetujui pemilik kursus 27 Nov 2026).
// Catatan sumber: docs/riset/2026-11-27-sumber-adv-04.md. Angka data dihitung dengan tools/query.mjs dan Pyodide.
// CREATE ROLE, GRANT, SET ROLE, dan CREATE POLICY sudah diuji berjalan di PGlite (PostgreSQL 18.6) di dalam transaksi yang dibatalkan.

// Catatan run pipeline buatan untuk latihan monitoring. Jumlah baris (rows_loaded) sama dengan jumlah baris
// app.orders dan raw.web_events pada tanggal itu; waktu, status, dan nama pipeline adalah contoh buatan.
import { drills, RUNS, BERKAS_TELAT } from "./soal/adv-04.js";

// Keadaan awal: akun magang diberi hak baca atas semua tabel app. Ditulis sama persis di tiap contoh supaya halaman melipatnya.
const SETUP_MAGANG = `create role magang;
grant usage on schema app to magang;
grant select on all tables in schema app to magang;`;
const SETUP_VIEW = SETUP_MAGANG + `
revoke select on all tables in schema app from magang;
create view app.v_pelanggan_analitik as
select customer_id, city_id, segment, signup_date
from app.customers;
grant select on app.v_pelanggan_analitik to magang;`;
const SETUP_KOLOM = SETUP_MAGANG + `
revoke select on all tables in schema app from magang;
grant select (customer_id, city_id, segment) on app.customers to magang;
grant select on app.cities to magang;`;

export default {
  id: "adv-04",
  part: "advanced",
  title: "Keamanan, tata kelola, dan monitoring data",
  topik: "data pribadi, GRANT, view, row-level security, masking, hash bergaram, katalog data, audit log, monitoring, insiden",
  lead: "Anak magang ternyata bisa membaca nomor telepon semua pelanggan. Kamu menutup aksesnya tanpa menghentikan pekerjaannya, mencatat siapa pemilik datanya, lalu menangani satu insiden: laporan kosong di Sabtu pagi.",
  minutes: 120,
  goals: [
    "Menunjuk kolom data pribadi di TokoKita dan memberi setiap kolom kelas klasifikasi.",
    "Memberi hak akses minimum di PostgreSQL dengan <code>CREATE ROLE</code>, <code>GRANT</code>, dan <code>REVOKE</code>, lalu mengujinya dengan <code>SET ROLE</code>.",
    "Membatasi kolom dengan view dan membatasi baris dengan row-level security (<code>CREATE POLICY</code>).",
    "Menyamarkan data dengan masking (tampilkan sebagian) dan pseudonimisasi (hash bergaram) di SQL maupun Python.",
    "Menjelaskan katalog data, pemilik data, glosarium bisnis, dan lineage, termasuk padanannya di Microsoft Fabric.",
    "Memantau pipeline dari catatan run: gagal, sukses tapi kosong, dan terlambat dari SLA, lalu menjelaskan alert dan audit log.",
    "Menjelaskan enkripsi saat disimpan dan dikirim, rotasi rahasia, serta beda ISO 27001, SOC 2, dan Cyber Essentials.",
    "Menangani satu insiden sampai selesai: balas, ukur dampak, baca log, isi ulang datanya tanpa baris dobel, lalu tulis kabarnya dalam bahasa Inggris.",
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
    { term: "SLA", def: "<i>Service level agreement</i>: kesepakatan tertulis tentang layanan, misalnya \"data pesanan satu hari siap paling lambat pukul 00:45 esoknya\". Monitoring memeriksa apakah kesepakatan itu dipenuhi." },
    { term: "insiden", def: "Kejadian yang mengganggu pemakai data dan perlu segera ditangani, misalnya laporan yang kosong. Dalam bahasa Inggris: <i>incident</i>." },
    { term: "postmortem", def: "Catatan tertulis sesudah insiden: apa yang terjadi, dampaknya, tindakan yang diambil, penyebabnya, dan tindak lanjutnya, tanpa menyalahkan orang." },
    { term: "audit log", def: "Catatan tentang siapa melakukan apa, kapan, dan terhadap data mana, yang disimpan supaya bisa diperiksa kemudian." },
    { term: "enkripsi", def: "Mengubah data menjadi teks acak yang hanya bisa dibuka dengan kunci, saat disimpan atau saat dikirim." },
    { term: "tls", def: "Transport Layer Security: protokol yang mengenkripsi sambungan jaringan dan, kalau diperiksa, memastikan server yang dituju asli." },
    { term: "rotasi rahasia", def: "Mengganti password, token, atau kunci secara berkala dan saat bocor." },
    { term: "iso 27001", def: "Standar internasional untuk sistem pengelolaan keamanan informasi; perusahaan bisa disertifikasi." },
    { term: "cyber essentials", def: "Skema sertifikasi keamanan siber dasar dari pemerintah Inggris dengan lima pengendalian teknis." },
  ],
  introduces: ["RIGHT()"],
  sections: [
    {
      title: "Anak magang bisa melihat nomor telepon semua pelanggan",
      isi: [
        `<p>Kemarin seseorang membuatkan akun untuk anak magang di tim pemasaran, dengan cara paling cepat: boleh membaca semua tabel di skema <code>app</code>. Pagi ini pesan masuk:</p>
<blockquote class="tiket" lang="en"><b>Security, chat</b><p>Our marketing intern can see every customer's phone number. Can you lock that down without blocking their segment report?</p></blockquote>
<p><i>Lock down</i> berarti tutup aksesnya. <i>Without blocking</i> berarti laporan segmen si magang harus tetap bisa dibuat. Mencabut semua akses memenuhi separuh permintaan saja.</p>
<p>Periksa dulu apakah keluhannya benar. Kita tiru akunnya dengan nama <code>magang</code>. Query di bawah hanya menghitung, jadi tidak ada nomor yang tampil:</p>`,
        { sql: SETUP_MAGANG + `

set role magang;
select count(*) as baris_pelanggan, count(phone) as telepon_terbaca
from app.customers;`, note: "Benar: akun magang membaca 1.500 baris pelanggan, 1.435 di antaranya berisi nomor telepon. Sisanya, 65 pelanggan, tidak mengisi. <code>set role magang</code> membuat query sesudahnya dijalankan dengan hak si magang." },
        `<p>Nomor telepon adalah <b>data pribadi</b>: informasi tentang orang yang teridentifikasi atau bisa diidentifikasi, langsung maupun lewat data lain. Singkatan Inggrisnya PII (<i>personally identifiable information</i>). UK GDPR, aturan perlindungan data di Inggris yang berlaku untuk perusahaan UK tempat kamu mungkin bekerja, menyebut contohnya: nama, nomor identitas, data lokasi, dan pengenal daring. Di Indonesia aturannya Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi, berlaku sejak 17 Oktober 2022. Bab ini mengajarkan cara teknis, bukan nasihat hukum. Kewajiban hukum ditanyakan ke tim hukum atau petugas perlindungan data perusahaan.</p>
<p>Telepon bukan satu-satunya. Cari nama kolom lain yang jelas pribadi:</p>`,
        { sql: `select table_schema as skema, table_name as tabel, column_name as kolom
from information_schema.columns
where table_schema in ('app', 'raw')
  and column_name in ('full_name', 'email', 'phone')
order by table_schema, table_name, column_name;`, note: "Enam kolom di tiga tabel. <code>app.staff</code> berisi nama 25 karyawan, dan <code>raw.customer_snapshot</code> menyimpan nama serta email pelanggan per akhir bulan." },
        `<p>Pencarian nama kolom hanya titik awal. <code>customer_id</code> di <code>app.orders</code> dan <code>raw.web_events</code> tidak tertangkap, padahal bisa digabung ke <code>app.customers</code> untuk menemukan orangnya. Karena itu kamus data tetap dibaca.</p>
<p>Supaya aturannya tidak diputuskan satu per satu kolom, setiap kolom diberi kelas menurut tingkat kerahasiaannya. Ini <b>klasifikasi data</b>. Nama kelasnya ditentukan setiap organisasi. Contoh untuk TokoKita (dibuat untuk bab ini, bukan standar resmi):</p>
<div class="tw"><table class="t"><tr><th>Kelas</th><th>Contoh kolom</th><th>Siapa boleh melihat</th></tr>
<tr><td>Publik</td><td><code>app.products.product_name</code>, <code>list_price</code></td><td>siapa saja, karena tampil di situs</td></tr>
<tr><td>Internal</td><td><code>app.orders.status</code>, <code>shipping_fee</code></td><td>karyawan</td></tr>
<tr><td>Rahasia</td><td><code>raw.finance_monthly.gross_sales</code></td><td>tim keuangan dan yang disetujui</td></tr>
<tr><td>Data pribadi</td><td><code>full_name</code>, <code>email</code>, <code>phone</code></td><td>hanya yang tugasnya butuh, sisanya lewat versi tersamar</td></tr></table></div>`,
      ],
      cek: { q: "Laporan kiriman untuk agensi luar berisi <code>customer_id</code> dan total belanja, tanpa nama, email, dan telepon. Bolehkah dianggap bebas data pribadi?", opsi: [
        { t: "Boleh, karena tidak ada nama atau kontak", kenapa: "Orangnya masih bisa ditemukan dengan menggabung customer_id ke tabel pelanggan." },
        { t: "Tidak, karena customer_id menunjuk ke orangnya", benar: true, kenapa: "Data yang bisa mengidentifikasi orang lewat data lain tetap data pribadi." },
        { t: "Boleh, asal angkanya dibulatkan", kenapa: "Pembulatan tidak memutus hubungan antara customer_id dan orangnya." },
      ] },
      latihan: ["adv-04-01"],
    },
    {
      title: "Cabut dulu, lalu beri seperlunya",
      isi: [
        `<p>Akun buatan kemarin melanggar satu aturan dasar: setiap orang atau program hanya mendapat hak yang dibutuhkan tugasnya. Ini <b>hak akses minimum</b> (<i>least privilege</i>). Kalau akun magang bocor, kerusakannya sebatas apa yang memang boleh ia baca.</p>
<p>Di PostgreSQL, hak diberikan ke <b>role</b>, yaitu identitas yang bisa dipakai sebagai pengguna atau sebagai kelompok. <code>CREATE ROLE</code> membuatnya, secara bawaan tidak bisa login (<code>NOLOGIN</code>), dan berlaku untuk semua database di satu server. Tiga perintah lain yang kamu butuhkan:</p>
<ul><li><code>GRANT USAGE ON SCHEMA app TO magang</code> mengizinkan ia mencari objek di skema <code>app</code>. Tanpa ini, hak atas tabelnya tidak bisa dipakai.</li>
<li><code>GRANT SELECT ON app.orders TO magang</code> mengizinkan membaca tabel. Hak lain misalnya <code>INSERT</code>, <code>UPDATE</code>, dan <code>DELETE</code>.</li>
<li><code>REVOKE SELECT ON … FROM magang</code> mencabutnya.</li></ul>
<p>Cabut semua hak bacanya, beri kembali hanya pesanan, lalu periksa dengan <code>has_table_privilege</code>, fungsi yang menjawab "boleh atau tidak" tanpa menimbulkan error:</p>`,
        { sql: SETUP_MAGANG + `
revoke select on all tables in schema app from magang;
grant select on app.orders, app.order_items to magang;

select t.tabel, has_table_privilege('magang', t.tabel, 'SELECT') as boleh_baca
from (values ('app.orders'), ('app.order_items'), ('app.customers')) as t(tabel);`, note: "Pesanan masih boleh dibaca, pelanggan tidak lagi." },
        { sql: SETUP_MAGANG + `
revoke select on all tables in schema app from magang;
grant select on app.orders, app.order_items to magang;

set role magang;
select current_user as sedang_bertanya, count(*) as jumlah_pesanan
from app.orders;`, note: "Sebagai magang, 12.007 pesanan tetap terbaca." },
        `<p>Sekarang coba yang tadi berhasil, membaca kolom telepon:</p>`,
        { sql: SETUP_MAGANG + `
revoke select on all tables in schema app from magang;
grant select on app.orders, app.order_items to magang;

set role magang;
select count(phone) as telepon_terbaca from app.customers;`, galat: "42501" },
        `<p>Ditolak: <code>permission denied for table customers</code>. Kalau yang lupa diberikan <code>USAGE</code>, pesannya <code>permission denied for schema app</code>.</p>
<aside class="jebak"><p>Di mesin latihan kamu masuk sebagai <code>postgres</code>, seorang <i>superuser</i> (pengguna dengan semua hak). Superuser melewati semua pemeriksaan hak kecuali hak login, jadi query-mu sendiri selalu berhasil. Uji hak dengan <code>SET ROLE</code>, dan kembali dengan <code>RESET ROLE</code>. Role yang dibuat di contoh hilang begitu query-nya selesai, karena halaman ini membatalkan semua perubahan.</p></aside>
<p><code>TO PUBLIC</code> memberi hak ke semua role sekaligus. Jangan dipakai untuk data yang tidak publik. Tabel, view, dan skema yang baru dibuat hanya bisa dipakai pemiliknya (pembuatnya) atau superuser sampai kamu memberikan haknya. Fungsi berbeda: begitu dibuat, semua role boleh menjalankannya. Untuk fungsi yang menyentuh data pribadi, cabut dulu dengan <code>REVOKE EXECUTE ON FUNCTION nama FROM PUBLIC</code>.</p>`,
      ],
      cek: { q: "Kamu sudah menjalankan <code>grant select on app.orders to magang</code>, tetapi ia tetap mendapat <code>permission denied for schema app</code>. Apa yang kurang?", opsi: [
        { t: "Hak <code>USAGE</code> pada skema <code>app</code>", benar: true, kenapa: "Tanpa USAGE, role tidak bisa mencari objek di skema, walau tabelnya sudah diberi SELECT." },
        { t: "Hak <code>SELECT</code> pada semua tabel di skema", kenapa: "Itu membuka tabel pelanggan lagi, dan pesannya menunjuk skema, bukan tabel." },
        { t: "Atribut <code>LOGIN</code> pada role itu", kenapa: "Tanpa LOGIN ia tidak bisa menyambung sama sekali. Pesan ini muncul saat query, bukan saat menyambung." },
      ] },
      latihan: ["adv-04-03"],
    },
    {
      title: "Ia tetap butuh segmen pelanggan",
      isi: [
        `<p>Laporan si magang menghitung pelanggan per segmen dan kota. Sekarang ia tidak bisa membaca <code>app.customers</code> sama sekali. Yang ia perlukan hanya sebagian kolom: nomor pelanggan, kota, segmen, tanggal daftar.</p>
<p>Buat <b>view</b> yang hanya memuat kolom itu, lalu beri hak pada view-nya. Secara bawaan PostgreSQL memeriksa akses ke tabel di balik view dengan hak <b>pemilik view</b>, bukan hak orang yang bertanya. Jadi si magang tidak perlu hak apa pun atas tabel aslinya. (Pengaturan <code>security_invoker</code> membalik aturan itu.)</p>`,
        { sql: SETUP_VIEW + `

set role magang;
select * from app.v_pelanggan_analitik
where customer_id <= 4
order by customer_id;`, note: "Empat pelanggan pertama, tanpa nama, email, dan telepon. Keempatnya akan kita ikuti sampai akhir: pelanggan 1 sampai 4." },
        `<p>Laporannya sendiri juga jalan:</p>`,
        { sql: SETUP_VIEW + `

set role magang;
select segment, count(*) as jumlah
from app.v_pelanggan_analitik
group by segment
order by segment;`, note: "Gold 144, Reguler 841, Silver 515. Totalnya 1.500." },
        `<p>Cara kedua tanpa view: hak <b>per kolom</b>, <code>GRANT SELECT (customer_id, city_id, segment) ON app.customers TO magang</code>. Query yang menyebut kolom lain ditolak. Termasuk <code>select *</code>, karena bintang berarti semua kolom:</p>`,
        { sql: SETUP_MAGANG + `
revoke select on all tables in schema app from magang;
grant select (customer_id, city_id, segment) on app.customers to magang;

set role magang;
select * from app.customers where customer_id <= 4;`, galat: "42501" },
        `<p>View biasanya lebih enak dipakai: <code>select *</code> berjalan tanpa error, dan view bisa sekaligus berisi kolom yang sudah disamarkan.</p>`,
      ],
      cek: { q: "Seorang rekan membuat view untuk si magang dengan <code>select * from app.customers</code>, lalu memberi hak pada view itu saja. Apa akibatnya?", opsi: [
        { t: "Aman, karena tabel aslinya tetap tertutup", kenapa: "View itu sendiri memuat telepon, dan si magang boleh membacanya." },
        { t: "Telepon tetap terbaca lewat view", benar: true, kenapa: "Yang membatasi adalah daftar kolom di view. Bintang membawa semuanya." },
        { t: "Ditolak, karena ia tidak punya hak di tabel", kenapa: "Akses lewat view diperiksa dengan hak pemilik view, jadi query-nya berhasil." },
      ] },
      latihan: ["adv-04-04"],
    },
    {
      title: "Bulan depan ia hanya boleh melihat pulau Jawa",
      isi: [
        `<p>Si magang dipindah membantu kampanye wilayah Jawa. Sekarang yang perlu dibatasi bukan kolom, tetapi <b>baris</b>. Dari empat pelanggan tadi, nomor 1, 2, dan 3 tinggal di Jawa. Nomor 4 tinggal di luar Jawa:</p>`,
        { tabel: "select c.customer_id, t.city_name, t.island from app.customers as c join app.cities as t using (city_id) where c.customer_id <= 4 order by c.customer_id", judul: "Di mana keempat pelanggan tinggal", kolom: ["Pelanggan", "Kota", "Pulau"], sorot: [4] },
        `<p><b>Row-level security</b> (RLS) membatasi baris. Ada dua langkah: nyalakan di tabel dengan <code>ALTER TABLE … ENABLE ROW LEVEL SECURITY</code>, lalu buat aturannya dengan <code>CREATE POLICY nama ON tabel FOR SELECT TO role USING (syarat)</code>. Baris yang syarat <code>USING</code>-nya bernilai benar terlihat. Sisanya disembunyikan tanpa error. <code>GRANT SELECT</code> tetap dibutuhkan: GRANT menentukan boleh membaca atau tidak, policy menentukan baris mana.</p>`,
        { judul: "Tiga keadaan yang sama sekali berbeda", banding: [
          { nama: "Tanpa RLS", sql: SETUP_KOLOM + `

set role magang;
select count(*) as terlihat,
       count(*) filter (where customer_id <= 4) as dari_empat_contoh
from app.customers;`, t: "<p>Semua 1.500 pelanggan, dan keempat contoh.</p>" },
          { nama: "RLS menyala, tanpa policy", sql: SETUP_KOLOM + `
alter table app.customers enable row level security;

set role magang;
select count(*) as terlihat,
       count(*) filter (where customer_id <= 4) as dari_empat_contoh
from app.customers;`, t: "<p>Nol, dan tanpa error. Kalau tidak ada policy untuk role itu, berlaku <i>default deny</i>: semua ditolak.</p>" },
          { nama: "Dengan policy Jawa", sql: SETUP_KOLOM + `
alter table app.customers enable row level security;
create policy pelanggan_jawa on app.customers
  for select to magang
  using (city_id in (select city_id from app.cities where island = 'Jawa'));

set role magang;
select count(*) as terlihat,
       count(*) filter (where customer_id <= 4) as dari_empat_contoh
from app.customers;`, t: "<p>1.030 pelanggan, sama dengan jumlah pelanggan yang kotanya di pulau Jawa. Dari empat contoh tinggal tiga. Query-nya tidak menyebut pulau sama sekali.</p>" },
        ] },
        `<p>Dua pengecualian yang sering menjebak. Superuser dan role yang diberi pilihan <code>BYPASSRLS</code> (boleh melewati RLS) tidak pernah tersaring. Pemilik tabel biasanya juga, kecuali tabelnya diberi <code>FORCE ROW LEVEL SECURITY</code>. Lalu policy tanpa <code>TO</code> berlaku untuk semua role.</p>
<p>Pengecualian pertama punya akibat yang tidak terduga. View dari bagian sebelumnya dimiliki <code>postgres</code>, dan view memakai hak pemiliknya:</p>`,
        { sql: SETUP_VIEW + `
grant select (customer_id, city_id, segment) on app.customers to magang;
grant select on app.cities to magang;
alter table app.customers enable row level security;
create policy pelanggan_jawa on app.customers
  for select to magang
  using (city_id in (select city_id from app.cities where island = 'Jawa'));

set role magang;
select (select count(*) from app.customers) as lewat_tabel,
       (select count(*) from app.v_pelanggan_analitik) as lewat_view;`, note: "Lewat tabel 1.030, lewat view 1.500. View itu melewati policy. Cabut hak pada view-nya, atau buat view dengan <code>security_invoker</code> supaya hak dan policy si penanya yang dipakai." },
      ],
      cek: { q: "RLS sudah dinyalakan di sebuah tabel, lalu kamu menguji dengan akun <code>postgres</code> dan semua baris tetap tampil. Apa kesimpulanmu?", opsi: [
        { t: "Policy-nya salah tulis dan harus diperbaiki", kenapa: "Belum tentu. Superuser melewati RLS, jadi hasil ini tidak menguji apa pun." },
        { t: "Pengujiannya belum sah, ulangi dengan SET ROLE", benar: true, kenapa: "Policy baru terlihat kerjanya kalau yang bertanya role yang dibatasi." },
        { t: "RLS tidak bekerja pada tabel yang berisi data", kenapa: "RLS bekerja pada tabel berisi data. Yang melewatinya adalah superuser." },
      ] },
      latihan: ["adv-04-05", "adv-04-06"],
    },
    {
      title: "Ada telepon masuk: ini benar pelanggannya?",
      isi: [
        `<p>Layanan pelanggan kekurangan orang, dan si magang ikut mengangkat telepon. Untuk mencocokkan penelepon, ia cukup melihat awal email dan empat angka terakhir telepon. Menampilkan data sensitif hanya sebagian disebut <b>masking</b>.</p>
<p>Fungsinya sudah kamu kenal, ditambah satu: <code>right(teks, n)</code> mengambil <code>n</code> karakter terakhir, kebalikan <code>left</code>. Telepon yang NULL tetap NULL setelah digabung dengan <code>||</code>, jadi COALESCE memberi kalimat penggantinya.</p>`,
        { sql: `select customer_id,
       left(email, 2) || '***@' || split_part(email, '@', 2) as email_samaran,
       coalesce('********' || right(phone, 4), 'tidak diisi') as telepon_samaran
from app.customers
where customer_id <= 4
order by customer_id;`, note: "Pelanggan 4 tidak mengisi telepon, jadi tampil \"tidak diisi\". Semua telepon TokoKita 12 digit, sehingga 8 bintang ditambah 4 angka menjaga panjangnya." },
        `<p>Query di atas dijalankan oleh kamu. Supaya si magang hanya bisa melihat hasil tersamarnya, taruh di view dan beri hak pada view itu saja:</p>`,
        { sql: SETUP_MAGANG + `
revoke select on all tables in schema app from magang;
create view app.v_pelanggan_layanan as
select customer_id,
       left(email, 2) || '***@' || split_part(email, '@', 2) as email_samaran,
       coalesce('********' || right(phone, 4), 'tidak diisi') as telepon_samaran
from app.customers;
grant select on app.v_pelanggan_layanan to magang;

set role magang;
select * from app.v_pelanggan_layanan
where customer_id <= 4
order by customer_id;`, note: "Ia mendapat cukup untuk mencocokkan penelepon, tanpa bisa membaca kolom <code>email</code> dan <code>phone</code> yang asli." },
        `<aside class="jebak"><p>Masking yang hanya ditulis di query tidak melindungi apa pun kalau orangnya masih boleh membaca tabel asli: ia tinggal menulis <code>select phone</code>. Masking di tingkat kolom milik SQL Server (<i>dynamic data masking</i>) pun begitu. Dokumentasi Microsoft menegaskan bahwa ia mencegah data terlihat tanpa sengaja, tetapi pengguna yang boleh menulis query bebas bisa menebak nilai aslinya lewat syarat WHERE. Masking selalu dipasangkan dengan hak akses minimum.</p></aside>`,
      ],
      cek: { q: "Analis punya <code>SELECT</code> pada <code>app.customers</code>. Kamu memberinya query yang menyamarkan email dan memintanya selalu memakai query itu. Apa yang terlindungi?", opsi: [
        { t: "Email, selama ia menuruti permintaanmu", kenapa: "Itu bergantung pada kebiasaan orang, bukan pada aturan database." },
        { t: "Tidak ada, ia bisa membaca kolom aslinya", benar: true, kenapa: "Hak aksesnya yang menentukan. Cabut SELECT pada tabel dan beri view tersamar." },
        { t: "Email, karena hasil query sudah tersamar", kenapa: "Hanya hasil query itu yang tersamar. Query lain menampilkan email utuh." },
      ] },
      latihan: ["adv-04-07", "adv-04-13"],
    },
    {
      title: "Berapa pesanan per orang, tanpa tahu orangnya?",
      isi: [
        `<p>Permintaan berikutnya datang dari tim analitik: hitung pesanan per pelanggan, tetapi jangan tunjukkan siapa. Masking tidak cocok, karena dua orang bisa punya samaran yang sama.</p>
<p>Yang dibutuhkan kode yang selalu sama untuk orang yang sama. Fungsi <i>hash</i> mengubah teks apa pun menjadi kode berpanjang tetap, dan teks yang sama selalu menghasilkan kode yang sama. Coba hash nomor pelanggan 1 sampai 4, lalu lihat apakah orang lain bisa membongkarnya:</p>`,
        { sql: `with tersamar as (
  select left(encode(sha256(convert_to(customer_id::text, 'UTF8')), 'hex'), 16) as kode
  from app.customers
  where customer_id <= 4
),
tebakan as (
  select n, left(encode(sha256(convert_to(n::text, 'UTF8')), 'hex'), 16) as kode
  from generate_series(1, 1500) as n
)
select t.kode, g.n as ternyata_pelanggan
from tersamar as t
join tebakan as g on g.kode = t.kode
order by g.n;`, note: "Keempatnya terbongkar. Penyerang cukup meng-hash semua nomor dari 1 sampai 1.500 lalu mencocokkan. Daftar email bisa diserang dengan cara yang sama." },
        `<p>Penangkalnya <b>garam</b> (<i>salt</i>): teks rahasia yang digabung ke nilai sebelum di-hash, disimpan di luar kode, misalnya di variabel lingkungan. Tanpa garamnya, tebakan tadi tidak cocok. Mengganti pengenal orang dengan kode samaran seperti ini disebut <b>pseudonimisasi</b>.</p>
<p>Bacakan dari dalam: <code>convert_to(…, 'UTF8')</code> mengubah teks menjadi byte, <code>sha256</code> menghitung hash SHA-256, <code>encode(…, 'hex')</code> menuliskannya sebagai 64 karakter heksadesimal (0–9 dan a–f), dan <code>left</code> mengambil 16 pertama supaya ringkas.</p>`,
        { sql: `select c.customer_id,
       left(encode(sha256(convert_to('garam-latihan' || c.customer_id::text, 'UTF8')), 'hex'), 16) as kode_pelanggan,
       count(*) as jumlah_pesanan
from app.customers as c
join app.orders as o on o.customer_id = c.customer_id
where c.customer_id <= 4
group by c.customer_id
order by c.customer_id;`, note: "Analis menerima dua kolom terakhir: kode dan jumlah pesanan (3, 5, 21, dan 3). Kolom nomor di sini hanya supaya kamu bisa memeriksa. Garam 'garam-latihan' hanya untuk latihan. Di pekerjaan nyata garam tidak pernah ditulis di query yang disimpan di Git." },
        `<p>Di Python, <code>hashlib</code> memberi kode yang sama untuk byte yang sama:</p>`,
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

print(kode[:4])
print("pelanggan:", len(kode), "kode berbeda:", len(set(kode)))
print("garam lain:", hashlib.sha256(("garam-lain" + "1").encode("utf-8")).hexdigest()[:16])`, note: "Empat kode pertama sama persis dengan hasil SQL. Semua 1.500 kode berbeda. Dengan garam lain, kode pelanggan 1 berubah total." },
        `<p>Pilih nilai yang tidak pernah berubah untuk di-hash. Di <code>raw.customer_snapshot</code>, 46 pelanggan berganti email antara Januari dan Oktober 2025. Kalau emailnya yang di-hash, kode mereka ikut berganti dan riwayatnya terputus. <code>customer_id</code> tidak berubah, jadi itu yang dipakai di atas.</p>
<p>Menurut definisi UK GDPR, data hasil pseudonimisasi tidak bisa lagi dikaitkan ke orangnya <b>tanpa informasi tambahan</b>, dan informasi tambahan itu harus disimpan terpisah serta dilindungi. Artinya pemegang garam masih bisa mengaitkannya kembali, jadi data ini tetap dijaga. Untuk <b>kata sandi</b>, hash SHA-256 bergaram tidak cocok, menurut dokumentasi Python. Untuk itu ada fungsi khusus yang sengaja lambat, misalnya <code>hashlib.scrypt</code>.</p>`,
      ],
      cek: { q: "Garam pipeline ditulis langsung di berkas <code>.py</code> yang tersimpan di repo tim. Apa masalahnya?", opsi: [
        { t: "Semua pembaca repo bisa membongkar kodenya", benar: true, kenapa: "Dengan garamnya, siapa pun bisa meng-hash daftar nomor lalu mencocokkan." },
        { t: "Hasil hash berubah setiap kali berkas disimpan", kenapa: "Garam yang tertulis tetap sama, jadi kodenya juga tetap sama." },
        { t: "Python tidak bisa meng-hash teks dari berkas sendiri", kenapa: "Python meng-hash teks itu tanpa masalah. Persoalannya siapa yang bisa membaca garamnya." },
      ] },
      latihan: ["adv-04-08", "adv-04-12", "adv-04-02"],
    },
{
      title: "Laptop hilang atau kabel disadap: datanya masih aman?",
      topik: "enkripsi saat disimpan, TLS",
      isi: [
        `<p>Hak akses hanya berlaku kalau orang masuk lewat database. Orang yang mencuri disk, atau yang menyadap jaringan antara aplikasi dan database, tidak bertanya lewat GRANT. Penangkalnya <b>enkripsi</b>: mengubah data menjadi teks acak yang hanya bisa dibuka dengan kunci.</p>
<div class="tw"><table class="t"><tr><th>Keadaan data</th><th>Yang dilindungi</th><th>Contoh</th></tr>
<tr><td><b>Saat disimpan</b> (<i>at rest</i>)</td><td>Disk atau cadangan yang dicuri</td><td>Enkripsi disk (LUKS di Linux), enkripsi bawaan penyimpanan cloud</td></tr>
<tr><td><b>Saat dikirim</b> (<i>in transit</i>)</td><td>Data yang lewat jaringan</td><td>TLS</td></tr></table></div>
<p>Azure Storage mengenkripsi semua akun secara bawaan dengan AES-256 (standar enkripsi yang umum), dan tidak bisa dimatikan. Kuncinya diurus Microsoft, atau kamu bisa memakai kunci sendiri di Key Vault (<i>customer-managed key</i>). Caranya berlapis: data dikunci dengan kunci data, lalu kunci data itu dikunci lagi dengan kunci induk. Cara ini disebut <i>envelope encryption</i>. Enkripsi disk tidak melindungi apa pun selagi server menyala dan orang masuk dengan akun yang sah.</p>
<h3>TLS: sambungan yang terkunci</h3>
<p><b>TLS</b> (<i>Transport Layer Security</i>, dulu sering disebut SSL) mengenkripsi sambungan, sehingga password, query, dan hasilnya tidak terbaca di jalan. Di PostgreSQL, program memilih seberapa ketat lewat <code>sslmode</code>:</p>
<div class="tw"><table class="t"><tr><th>sslmode</th><th>Terenkripsi?</th><th>Server dipastikan asli?</th></tr>
<tr><td><code>disable</code></td><td>Tidak</td><td>Tidak</td></tr>
<tr><td><code>prefer</code> (bawaan)</td><td>Mungkin</td><td>Tidak</td></tr>
<tr><td><code>require</code></td><td>Ya</td><td>Tidak</td></tr>
<tr><td><code>verify-full</code></td><td>Ya</td><td>Ya, sertifikat dan nama server dicocokkan</td></tr></table></div>
<p>Bawaan <code>prefer</code> tidak disarankan untuk sambungan yang harus aman: kalau server menolak TLS, sambungan tetap jalan tanpa enkripsi. Untuk data pelanggan, pakai <code>verify-full</code>, supaya penyerang yang menyamar sebagai server ketahuan.</p>`,
        { lang: "file", filename: "koneksi.txt", code: `postgresql://analis@db.tokokita.example:5432/tokokita?sslmode=verify-full&sslrootcert=ca.pem`, note: "Hanya dibaca. <code>sslrootcert</code> menunjuk sertifikat penerbit yang kamu percaya." },
        `<p>Di sisi server, baris <code>hostssl</code> di <code>pg_hba.conf</code> (berkas aturan masuk PostgreSQL) memaksa klien memakai TLS. View <code>pg_stat_ssl</code> menunjukkan sambungan mana yang terenkripsi. Di mesin latihan, TLS mati karena tidak ada jaringan:</p>`,
        { sql: `select name as pengaturan, setting as nilai
from pg_settings
where name in ('ssl', 'password_encryption')
order by name`, note: "<code>ssl</code> off. <code>password_encryption</code> menunjukkan cara password disimpan, di sini scram-sha-256: yang disimpan hasil hash, bukan passwordnya." },
      ],
      cek: {
        q: "Aplikasi tersambung dengan <code>sslmode=require</code>. Apa yang belum dijamin?",
        opsi: [
          { t: "Server yang dituju benar-benar asli", benar: true, kenapa: "require mengenkripsi, tetapi tidak memeriksa sertifikat dan nama server." },
          { t: "Sambungannya terenkripsi", kenapa: "Itu justru dijamin oleh require." },
          { t: "Disk server terenkripsi", kenapa: "Itu urusan enkripsi saat disimpan, bukan pengaturan sambungan." },
        ],
      },
      latihan: ["adv-04-20"],
    },
    {
      title: "Password database ikut ter-commit ke Git. Cukup dihapus?",
      topik: "penyimpanan rahasia, rotasi",
      isi: [
        `<p>Seorang rekan menaruh password di <code>config.py</code>, mendorongnya ke GitHub, lalu menghapusnya di commit berikutnya. Password itu masih ada di riwayat Git, dan mungkin sudah disalin orang.</p>
<p>Urutan yang benar: <b>ganti dulu rahasianya</b> (cabut yang lama). Sesudah yang lama tidak berlaku, riwayat biasanya tidak perlu ditulis ulang. Menulis ulang riwayat tidak menarik salinan yang sudah diambil orang lain. GitHub punya <i>secret scanning</i> yang mencari kunci bocor di riwayat repositori.</p>
<p>Mencegahnya: simpan <b>rahasia</b> (<i>secret</i>: password, token, kunci) di tempat khusus, bukan di kode.</p>
<div class="tw"><table class="t"><tr><th>Tempat</th><th>Kapan dipakai</th></tr>
<tr><td>Variabel lingkungan, berkas <code>.env</code> yang di-<code>.gitignore</code></td><td>Latihan di laptop</td></tr>
<tr><td>Penyimpanan rahasia di layanan CI, misalnya GitHub Actions secrets</td><td>Pipeline otomatis</td></tr>
<tr><td>Layanan seperti Azure Key Vault</td><td>Produksi: akses diatur dan dicatat</td></tr>
<tr><td>Identitas terkelola (program dikenali platform tanpa password)</td><td>Kalau tersedia, pilihan terbaik karena tidak ada rahasia yang disimpan</td></tr></table></div>
<p><b>Rotasi rahasia</b> berarti mengganti rahasia secara berkala, bukan hanya saat bocor. Dokumentasi Azure tidak menetapkan satu jangka: ikuti kebijakan perusahaan, dengan contoh 60 sampai 90 hari. Periksa sendiri mana yang sudah lewat 90 hari:</p>`,
        { lang: "py", code: `import datetime as dt

hari_ini = dt.date(2025, 10, 31)
rahasia = [("password_db", "2025-06-01"), ("token_api", "2025-09-15"), ("kunci_storage", "2025-07-20")]
for nama, terakhir in rahasia:
    umur = (hari_ini - dt.date.fromisoformat(terakhir)).days
    print(nama, umur, "hari", "GANTI" if umur > 90 else "aman")`, note: "Daftar ini contoh buatan. Password dan kunci penyimpanan sudah lewat 90 hari." },
        `<p>Supaya rotasi tidak mematikan aplikasi, banyak layanan memberi dua kunci. Akun penyimpanan Azure punya <code>key1</code> dan <code>key2</code>: pindahkan aplikasi ke kunci kedua, buat ulang kunci pertama, pindahkan kembali, lalu buat ulang kunci kedua. Token berbagi (<i>SAS</i>) yang ditandatangani kunci lama ikut tidak berlaku.</p>`,
      ],
      cek: {
        q: "Token API bocor di commit yang sudah didorong. Langkah pertama?",
        opsi: [
          { t: "Cabut token itu dan buat yang baru", benar: true, kenapa: "Yang sudah bocor harus dianggap diketahui orang; hanya pencabutan yang menghentikannya." },
          { t: "Tulis ulang riwayat Git lebih dulu", kenapa: "Lama, dan salinan yang sudah diambil tetap ada." },
          { t: "Hapus di commit baru", kenapa: "Token masih ada di riwayat." },
        ],
      },
      latihan: ["adv-04-21", "adv-04-22"],
    },
    {
      title: "Auditor bertanya: data ini milik siapa?",
      isi: [
        `<p>Setelah aksesnya rapi, datang pertanyaan yang tidak bisa dijawab dengan GRANT: apa arti kolom ini, siapa yang menyetujui orang membacanya, dan siapa saja yang sudah membacanya? Aturan, peran, dan proses untuk itu disebut <b>data governance</b>, atau tata kelola data. Empat alat utamanya:</p>
<ul><li><b>Katalog data</b>: daftar aset data yang bisa dicari, lengkap dengan keterangan, kelas, dan pemilik. Kamus data TokoKita adalah katalog kecil.</li>
<li><b>Pemilik data</b>: orang atau tim bisnis yang menentukan arti data dan menyetujui akses. Kamu menjalankan pipeline-nya, tetapi tim CRM (pengelola hubungan pelanggan), misalnya, yang memutuskan siapa boleh membaca email.</li>
<li><b>Glosarium bisnis</b>: definisi resmi istilah. Di bab uji kualitas data, <code>gross_sales</code> milik keuangan ternyata berbeda arti dengan <code>gross_amount</code> di mart.</li>
<li><b>Lineage</b>: asal-usul data. Kalau <code>raw.web_events</code> berhenti datang, lineage menunjukkan laporan mana yang ikut terdampak.</li></ul>
<p>Kelas tadi bisa dicatat di database dengan <code>COMMENT ON</code>:</p>`,
        { sql: `comment on column app.customers.phone is 'Kelas: data pribadi. NULL kalau tidak diisi.';
comment on column app.customers.segment is 'Kelas: internal.';

select column_name as kolom,
       col_description('app.customers'::regclass, ordinal_position::integer) as keterangan
from information_schema.columns
where table_schema = 'app' and table_name = 'customers'
order by ordinal_position;`, note: "Kolom yang belum diberi kelas tampil NULL, jadi mudah dicari. Komentar bisa dibaca semua pengguna yang tersambung ke database, jadi jangan menaruh rahasia di dalamnya." },
        `<p>Siapa membaca apa dicatat di <b>audit log</b>: siapa melakukan apa, kapan, terhadap data mana. Di PostgreSQL, <code>log_statement</code> bernilai <code>none</code> (bawaan), <code>ddl</code> (CREATE, ALTER, DROP), <code>mod</code> (ditambah INSERT, UPDATE, DELETE, dan sejenisnya), atau <code>all</code>. <code>log_connections</code> mencatat sambungan masuk. Perintah yang dicatat bisa berisi data sensitif, bahkan kata sandi, jadi berkas log juga dijaga. Periksa keadaannya:</p>`,
        { sql: `select name as pengaturan, setting as nilai
from pg_settings
where name in ('log_statement', 'log_connections', 'log_disconnections')
order by name;`, note: "pg_settings berisi semua pengaturan server. Di halaman ini ketiga pencatatan itu mati: log_connections kosong, log_disconnections off, log_statement none. Di server kantor, nilai ini diatur admin database." },
        `<p>SQL Server memakai <i>SQL Server Audit</i>: spesifikasi audit tingkat server dan tingkat database, dengan hasil ke berkas atau event log Windows.</p>
<p>Kalau timmu memakai Microsoft Fabric, padanan alatnya seperti ini:</p>
<ul><li><i>Sensitivity label</i> dari Microsoft Purview Information Protection untuk klasifikasi. Dipasang pada item (lakehouse, laporan, dan lainnya) dan secara bawaan menurun ke item yang bergantung padanya.</li>
<li><i>Lineage view</i> tersedia otomatis di setiap workspace: hubungan semua item di dalamnya, ditambah item di luar workspace yang berada satu langkah di hulunya.</li>
<li><i>Endorsement</i>, lencana kepercayaan: <b>Promoted</b> (dipasang siapa pun yang punya hak tulis), <b>Certified</b> (diperiksa peninjau yang ditunjuk admin), <b>Master data</b> (sumber utama; hanya pengguna yang ditunjuk admin).</li></ul>
<p>Microsoft Purview Unified Catalog punya <i>governance domain</i> (data per bidang bisnis), <i>data product</i> (kumpulan data untuk satu kebutuhan), dan <i>glossary term</i> (istilah bisnis beserta artinya). Menurut halaman Microsoft Learn-nya, tata kelola data Purview sedang dihentikan dan dipindah ke Fabric; yang sudah ada dirawat sampai 12 November 2027. Fitur keamanan dan kepatuhan Purview, termasuk sensitivity label, tidak ikut dihentikan.</p>`,
      ],
      cek: { q: "Analis pemasaran minta akses ke email pelanggan. Kamu yang mengelola pipeline-nya. Siapa yang memutuskan boleh atau tidak?", opsi: [
        { t: "Kamu, karena kamu yang menjalankan GRANT", kenapa: "Kamu menjalankan perintahnya, tetapi persetujuan datang dari yang bertanggung jawab atas datanya." },
        { t: "Pemilik data, misalnya tim CRM", benar: true, kenapa: "Pemilik data menentukan arti data dan menyetujui siapa yang boleh memakainya." },
        { t: "Atasan si analis, karena ia yang memberi tugas", kenapa: "Atasan bisa menjelaskan kebutuhannya, tetapi bukan penanggung jawab data pelanggan." },
      ] },
    },
{
      title: "Klien Inggris bertanya: apakah kalian punya sertifikat keamanan?",
      topik: "ISO 27001, SOC 2, Cyber Essentials",
      isi: [
        `<p>Calon klien mengirim kuesioner: <i>Are you ISO 27001 certified, do you have a SOC 2 report, or Cyber Essentials?</i> Ketiganya cara pihak luar memeriksa apakah perusahaan menjaga data dengan baik. Kamu tidak mengurusnya sendiri, tetapi pekerjaanmu (hak akses, audit log, enkripsi) menjadi bukti yang diperiksa.</p>
<div class="tw"><table class="t"><tr><th></th><th>Apa itu</th><th>Hasilnya</th></tr>
<tr><td><b>ISO 27001</b></td><td>Standar internasional untuk ISMS (<i>Information Security Management System</i>), yaitu sistem pengelolaan keamanan informasi: risiko, aturan, dan peninjauannya</td><td>Sertifikat dari badan sertifikasi terakreditasi, diaudit berkala</td></tr>
<tr><td><b>SOC 2</b></td><td>Laporan menurut kriteria AICPA (ikatan akuntan publik Amerika): keamanan, ketersediaan, ketepatan pemrosesan, kerahasiaan, dan privasi</td><td>Laporan berisi pendapat auditor independen, bukan sertifikat</td></tr>
<tr><td><b>Cyber Essentials</b></td><td>Skema pemerintah Inggris (NCSC, pusat keamanan siber nasionalnya) dengan lima pengendalian teknis</td><td>Sertifikat; versi <b>Plus</b> diuji teknis oleh pihak independen</td></tr></table></div>
<p>Laporan SOC 2 punya dua jenis. <i>Type 1</i> tidak menilai kinerja selama suatu periode. <i>Type 2</i> menilai apakah pengendalian benar-benar berjalan selama periode tertentu, sehingga lebih meyakinkan.</p>
<p>Lima pengendalian Cyber Essentials: <i>firewall</i> (penyaring lalu lintas jaringan), pengaturan yang aman, pembaruan keamanan, pengendalian akses pengguna, dan perlindungan dari program jahat. Cyber Essentials dasar berupa penilaian diri yang diperiksa penilai.</p>
<p>Untuk kamu, artinya sehari-hari: hak akses minimum ditinjau berkala, audit log disimpan, perubahan lewat pull request, dan insiden dicatat. Auditor meminta bukti, bukan janji. Sertifikat satu layanan cloud juga tidak otomatis berlaku untuk caramu memakainya.</p>`,
      ],
      cek: {
        q: "Vendor mengirim laporan SOC 2 Type 1. Klien ingin tahu apakah pengendaliannya berjalan konsisten setahun ini. Apa jawabanmu?",
        opsi: [
          { t: "Minta laporan Type 2", benar: true, kenapa: "Type 2 menilai jalannya pengendalian selama suatu periode." },
          { t: "Type 1 sudah cukup", kenapa: "Type 1 tidak melihat kinerja selama periode waktu." },
          { t: "Minta sertifikat SOC 2", kenapa: "SOC 2 berupa laporan auditor, bukan sertifikat." },
        ],
      },
      latihan: ["adv-04-23", "adv-04-24"],
    },
    {
      title: "Pipeline berwarna hijau, datanya kosong",
      isi: [
        `<p>Akses sudah beres. Lalu suatu pagi laporan aktivitas web untuk kemarin kosong, padahal tidak ada error. Pemeriksaan otomatis bahwa pipeline berjalan, datanya datang tepat waktu, dan jumlahnya wajar disebut <b>monitoring</b>. Uji freshness dan volume dari bab uji kualitas data sudah termasuk. Sumber tambahannya <b>catatan run</b>: satu baris setiap kali pipeline dijalankan (sekali jalan disebut <i>run</i>).</p>
<p>Tabel <code>ops.pipeline_runs</code> di bawah adalah catatan buatan. Jumlah barisnya sama dengan data asli per tanggal:</p>`,
        { setup: RUNS, tabel: `select run_id, pipeline, to_char(run_date, 'DD/MM') as tanggal, to_char(finished_at, 'DD/MM HH24:MI') as selesai, status, rows_loaded from ops.pipeline_runs order by run_id`, judul: "Catatan run 29 sampai 31 Oktober 2025", kolom: ["Run", "Pipeline", "Tanggal data", "Selesai", "Status", "Baris dimuat"], sorot: [5, 6, 7] },
        `<p>Pemuatannya sengaja jalan sesudah tengah malam. Kalau jalan pukul 23:00, pesanan jam terakhir tidak ikut: 30 Oktober, misalnya, punya pesanan pukul 23:15.</p>
<p>Kesepakatan tertulisnya, disebut <b>SLA</b> (<i>service level agreement</i>): data satu hari siap paling lambat pukul 00:45 esoknya. Baris 5 sampai 7 menunjukkan tiga keadaan yang harus tertangkap:</p>
<ul><li><b>Gagal</b>: run 5 berstatus failed.</li>
<li><b>Sukses tapi kosong</b>: run 6 success dengan 0 baris. Monitoring yang hanya melihat status akan hijau.</li>
<li><b>Terlambat</b>: run 7 mengulang run yang gagal dan selesai 00:58. Datanya lengkap, SLA terlewati.</li></ul>
<p>Query berikut mengambil run terakhir tiap pipeline pada 31 Oktober dengan ROW_NUMBER, lalu memberi label dengan CASE. CASE memakai syarat pertama yang cocok, jadi urutannya penting. Status diperiksa paling dulu. Kalau tidak, run yang gagal sesudah batas waktu, misalnya pukul 00:52, akan diberi label "terlambat" dan kegagalannya tidak terlihat.</p>`,
        { setup: RUNS, sql: `select pipeline, status, finished_at, rows_loaded,
       case when status <> 'success' then 'gagal'
            when rows_loaded = 0 then 'sukses tapi kosong'
            when finished_at > run_date + interval '1 day 45 minutes' then 'terlambat dari SLA'
            else 'aman' end as kondisi
from (
  select r.*, row_number() over (partition by pipeline order by started_at desc) as urutan
  from ops.pipeline_runs as r
  where run_date = date '2025-10-31'
) as t
where urutan = 1
order by pipeline;`, note: "Dua baris, keduanya perlu tindakan: muat_orders terlambat dari SLA, muat_web_events sukses tapi kosong." },
        `<p>Terlambat berapa lama? Dua timestamp yang dikurangkan memberi interval. Supaya bisa dibandingkan dengan sebuah angka batas, ubah interval itu menjadi jumlah detik dengan <code>extract(epoch from …)</code>, lalu bagi 60 untuk menit atau 3600 untuk jam:</p>`,
        { setup: RUNS, sql: `select run_id, finished_at, selisih,
       round(extract(epoch from selisih) / 60) as menit_terlambat
from (
  select run_id, finished_at,
         finished_at - timestamp '2025-11-01 00:45' as selisih
  from ops.pipeline_runs
  where run_id = 7
) as t;`, note: "Selesai 13 menit sesudah batas. Kolom <code>selisih</code> enak dibaca orang, kolom <code>menit_terlambat</code> bisa dipakai di syarat, misalnya kirim pemberitahuan kalau lebih dari 10." },
        `<p>Hasil pemeriksaan tidak berguna kalau tidak ada yang membacanya. <b>Alert</b> mengirim pemberitahuan otomatis ke orang yang bertugas saat pemeriksaan gagal. Saran praktisnya (bukan aturan resmi): kirim hanya untuk hal yang butuh tindakan, sebut pipeline, pemeriksaan, nilai dibanding batasnya, dan tautan ke catatan run, serta tentukan penerimanya.</p>
<p>Di Fabric, <i>Monitor hub</i> (masih <i>preview</i>, versi uji) mengumpulkan riwayat <i>job</i> (satu pekerjaan yang dijalankan, misalnya sekali jalan sebuah pipeline) dari semua item yang boleh kamu lihat. Halaman <i>Alerts</i>-nya mengatur siapa yang diberi tahu saat job gagal.</p>`,
      ],
      cek: { q: "Pemeriksaan monitoring-mu hanya <code>status &lt;&gt; 'success'</code>. Dari pilihan ini, masalah tanggal 31 mana yang lolos tanpa alert?", opsi: [
        { t: "Run yang gagal pukul 00:03", kenapa: "Statusnya failed, jadi justru tertangkap syarat itu." },
        { t: "Run web yang sukses dengan 0 baris", benar: true, kenapa: "Statusnya success. Hanya pemeriksaan jumlah baris yang menangkapnya." },
        { t: "Tidak ada, semua masalah berstatus gagal", kenapa: "Run kosong dan run terlambat sama-sama berstatus success." },
      ] },
      latihan: ["adv-04-09", "adv-04-10"],
    },
    {
      title: "Sabtu pagi ada pesan masuk. Apa yang dikerjakan lebih dulu?",
      isi: [
        `<p>Alert-nya belum sempat dipasang, jadi yang pertama tahu justru pemakai laporan. Sabtu 1 November pukul 08:10, minggu ini kamu yang bertugas:</p>
<blockquote class="tiket" lang="en"><b>Marketing lead, chat</b><p>Morning! The web activity dashboard shows nothing for yesterday. Orders look fine. Is something broken?</p></blockquote>
<p>Artinya: <i>dashboard</i> aktivitas web kosong untuk kemarin, sedangkan pesanan terlihat normal. Dashboard adalah halaman berisi angka dan grafik ringkas.</p>
<p>Kejadian yang mengganggu pemakai dan perlu segera ditangani disebut <b>insiden</b> (<i>incident</i>). Jangan langsung menjalankan ulang semuanya: tanpa tahu sebabnya, kamu bisa menambah baris dobel. Urutan yang lebih aman:</p>
<ol class="alur"><li>Balas <small>sedang diperiksa</small></li><li>Ukur dampaknya <small>tabel mana, sejak kapan</small></li><li>Cari sebabnya <small>catatan run, lalu log</small></li><li>Pulihkan <small>lalu buka dashboard-nya</small></li><li>Kabari dan cegah <small>apa yang diubah</small></li></ol>
<h3>Balas dulu, walaupun belum tahu sebabnya</h3>
<blockquote class="tiket" lang="en"><b>Kamu, chat</b><p>Thanks for flagging this. I'm looking into it and will update you by 08:40.</p></blockquote>
<p><i>Flagging</i> di sini berarti memberi tahu ada masalah. Yang ditunggu orang adalah jam kabar berikutnya. Tepati jam itu, walaupun isinya baru "masih dicari".</p>
<h3>Ukur dampaknya</h3>
<p>Benarkah hanya kemarin, dan hanya aktivitas web? Hitung keduanya berdampingan:</p>`,
        { sql: `select hari::date as tanggal,
       (select count(*) from raw.web_events as e
        where e.event_ts >= hari and e.event_ts < hari + interval '1 day') as aktivitas_web,
       (select count(*) from app.orders as o
        where o.order_ts >= hari and o.order_ts < hari + interval '1 day') as pesanan
from generate_series(timestamp '2025-10-28', timestamp '2025-10-31', interval '1 day') as hari
order by tanggal;`, note: "Hanya aktivitas web tanggal 31 yang hilang. Hari itu ada 17 pesanan, jadi toko buka dan 0 aktivitas tidak masuk akal. <code>generate_series</code> membuat daftar harinya, supaya hari tanpa baris tetap tampil sebagai 0." },
        `<h3>Cari sebabnya</h3>
<p>Catatan run tadi berkata <code>muat_web_events</code> sukses dengan 0 baris. Kenapa 0? Jawabannya ada di <b>log</b>, catatan yang ditulis program selama berjalan. Ini log untuk run itu (buatan, untuk latihan):</p>`,
        { lang: "file", filename: "muat_web_events.log", code: `2025-11-01 00:10:02 INFO    start run_date=2025-10-31
2025-11-01 00:10:03 INFO    looking for /landing/web_events/2025-10-31.csv
2025-11-01 00:10:03 WARNING file not found, nothing to load
2025-11-01 00:12:00 INFO    finished status=success rows_loaded=0` },
        `<p>Pukul 00:10 berkasnya belum ada, dan program menganggap itu sama dengan "tidak ada aktivitas". Di folder <code>/landing/web_events</code>, berkas itu tercatat tiba pukul 00:21. Terlambat sebelas menit, dan tidak ada yang mencoba lagi.</p>`,
      ],
      cek: { q: "Dari log dan jam tibanya berkas, kenapa run itu memuat 0 baris?", opsi: [
        { t: "Program mencari berkasnya sebelum berkas itu tiba, lalu selesai tanpa error", benar: true, kenapa: "Dicari pukul 00:10, tiba pukul 00:21. Log mencatat <code>file not found</code>, tetapi hanya sebagai WARNING, jadi run-nya tetap sukses." },
        { t: "Tidak ada pelanggan yang membuka toko hari itu", kenapa: "Ada 17 pesanan di hari yang sama, dan orang yang memesan pasti membuka halaman toko." },
        { t: "Database menolak barisnya karena nomornya dobel", kenapa: "Tidak ada pesan penolakan di log. Program bahkan belum pernah membaca berkasnya." },
      ] },
      latihan: ["adv-04-18"],
    },
    {
      title: "Sebabnya ketemu. Bagaimana mengisi datanya lagi dengan aman?",
      isi: [
        `<p>Mengisi ulang hari yang terlewat namanya <i>backfill</i>, sudah kamu temui di <a href="#pipe-03">bab 36</a>. Berkas yang terlambat itu sudah dibaca ke tabel <code>landing.web_events_20251031</code>. Skema <code>landing</code> adalah tempat data mendarat sebelum masuk <code>raw</code>. Tinggal memindahkannya, dengan cara yang aman kalau tidak sengaja dijalankan dua kali:</p>`,
        { setup: BERKAS_TELAT, sql: `insert into raw.web_events (event_id, customer_id, event_ts, event_type, page)
select event_id, customer_id, event_ts, event_type, page
from landing.web_events_20251031 as baru
where not exists (
  select 1 from raw.web_events as lama
  where lama.event_id = baru.event_id
);

select count(*) as aktivitas_31_oktober,
       count(distinct event_id) as nomor_berbeda
from raw.web_events
where event_ts >= timestamp '2025-10-31'
  and event_ts < timestamp '2025-11-01';`, note: "365 baris, dan nomornya 365 yang berbeda, jadi tidak ada yang dobel. Buktikan sendiri: tekan <b>Ubah</b> di atas kode, salin perintah insert dan tempel sekali lagi tepat di bawahnya, lalu tekan <b>Jalankan</b>. Angkanya tetap 365, karena <code>not exists</code> melewati nomor yang sudah ada. Isi berkas ini buatan: aktivitas 30 Oktober disalin, tanggalnya dimajukan sehari, dan setiap baris diberi nomor baru." },
        `<h3>Jangan bilang beres dulu</h3>
<p>Yang baru terisi adalah tabel mentah. Dashboard pemasaran membaca tabel ringkasan yang dibangun darinya, jadi langkah pipeline yang membuat ringkasan itu juga harus dijalankan ulang. Sesudah itu, buka sendiri dashboard-nya. Kalau 31 Oktober sudah menampilkan 365, barulah kabar "sudah beres" itu benar.</p>
<h3>Kabari, lalu cegah</h3>
<p>Pukul 08:40, kabar kedua menjawab empat hal: apa yang terjadi, apa yang terdampak, apa yang sudah dibetulkan, dan apa yang berubah sesudah ini.</p>
<blockquote class="tiket" lang="en"><b>Kamu, chat</b><p>Yesterday's web activity is back on the dashboard. The source file arrived 11 minutes late, so our load found nothing and finished with zero rows. Only web activity for 31 October was affected; orders were correct. I've loaded the file (365 rows), rebuilt the summary, and checked the dashboard. Next, we'll make the load wait for the file, and alert us if it never arrives.</p></blockquote>
<p>Sesudahnya, banyak tim menulis <b>postmortem</b>: catatan tertulis tentang insiden, dampaknya, tindakan yang diambil, penyebabnya, dan tindak lanjutnya. Buku <i>Site Reliability Engineering</i> dari Google menyarankan isinya mencari penyebab tanpa menyalahkan orang. Jadi tulis "program menganggap berkas yang belum datang sama dengan tidak ada aktivitas", bukan "Rani lupa memeriksa". Kalimat pertama bisa diperbaiki di kode.</p>`,
      ],
      cek: { q: "Log berkata <code>file not found</code>, tetapi run-nya tetap sukses. Perubahan mana yang membuat timmu tahu sebelum pemakai laporan?", opsi: [
        { t: "Coba lagi tiga kali, lalu tetap selesai dengan status sukses", kenapa: "Mencoba lagi menolong kalau berkasnya terlambat sebentar. Kalau tidak pernah datang, run tetap hijau dan tidak ada yang diberi tahu." },
        { t: "Tunggu sampai batas waktu, lalu gagal dan kirim alert", benar: true, kenapa: "Berkas yang terlambat 11 menit masih tertunggu. Kalau tidak pernah datang, run-nya gagal, dan alert sampai ke orang yang bertugas malam itu juga." },
        { t: "Pindahkan jadwalnya ke pukul 00:40", kenapa: "Dua malam sebelumnya pemuatan ini butuh 12 dan 14 menit, jadi SLA 00:45 terlewati. Kalau berkasnya terlambat lagi, hasilnya tetap 0 dan tetap sukses." },
      ] },
      latihan: ["adv-04-17", "adv-04-19"],
    },
  ],
  perintah: [
{ kelompok: "Hak akses", bentuk: "CREATE ROLE nama", arti: "Membuat role. Bawaannya tidak bisa login." },
    { bentuk: "GRANT USAGE ON SCHEMA skema TO nama", arti: "Tanpa ini hak atas tabel di skema tidak bisa dipakai." },
    { bentuk: "GRANT SELECT ON tabel TO nama", arti: "Memberi hak baca. TO PUBLIC memberi ke semua role." },
    { bentuk: "GRANT SELECT (kolom1, kolom2) ON tabel TO nama", arti: "Hak per kolom; select * lalu ditolak." },
    { bentuk: "REVOKE SELECT ON tabel FROM nama", arti: "Mencabut hak." },
    { bentuk: "SET ROLE nama\nRESET ROLE", arti: "Menguji hak sebagai role itu. Superuser melewati pemeriksaan, jadi jangan menguji dengan akunmu sendiri." },
    { bentuk: "has_table_privilege('nama', 'skema.tabel', 'SELECT')", arti: "Menjawab boleh atau tidak tanpa error." },
    { kelompok: "Membatasi kolom dan baris", bentuk: "CREATE VIEW nama AS SELECT kolom FROM tabel", arti: "View tanpa kolom pribadi. Bawaannya memakai hak pemilik view." },
    { bentuk: "ALTER TABLE tabel ENABLE ROW LEVEL SECURITY", arti: "Menyalakan pembatasan baris. Tanpa policy, tidak ada baris terlihat." },
    { bentuk: "CREATE POLICY nama ON tabel FOR SELECT TO role USING (syarat)", arti: "Baris yang syaratnya benar terlihat. Pemilik tabel dan superuser melewatinya." },
    { kelompok: "Menyamarkan", bentuk: "right(teks, n)", arti: "n karakter terakhir, untuk masking. Masking tanpa pembatasan hak tidak melindungi." },
    { bentuk: "encode(sha256(convert_to(garam || nilai, 'UTF8')), 'hex')", arti: "Kode samaran. convert_to mengubah teks menjadi byte; tanpa garam bisa ditebak." },
    { bentuk: "hashlib.sha256(byte).hexdigest()", arti: "Padanan di Python. Bukan untuk menyimpan password.", lain: true },
    { kelompok: "Mencatat dan memeriksa", bentuk: "COMMENT ON COLUMN skema.tabel.kolom IS 'teks'", arti: "Mencatat kelas data. Komentar terbaca semua pengguna." },
    { bentuk: "log_statement = none | ddl | mod | all", arti: "Audit perintah di PostgreSQL. Log bisa berisi data sensitif.", lain: true },
    { kelompok: "Sambungan aman", bentuk: "sslmode=verify-full", arti: "Enkripsi TLS dan pemeriksaan sertifikat serta nama server. Bawaan prefer tidak memeriksa.", lain: true },
    { bentuk: "hostssl database user alamat metode", arti: "Baris pg_hba.conf yang mewajibkan TLS.", lain: true },
  ],
  tsql: [
    { pg: "create role analis_laporan;", tsql: "CREATE ROLE analis_laporan;\nCREATE USER budi WITHOUT LOGIN;\nALTER ROLE analis_laporan ADD MEMBER budi;", note: "Di SQL Server, CREATE ROLE membuat role database (kelompok) di database aktif saja. Login (tingkat server) dan user (tingkat database) adalah dua hal terpisah; anggota ditambahkan dengan ALTER ROLE ... ADD MEMBER." },
    { pg: "grant usage on schema app to r;\ngrant select on app.orders to r;", tsql: "GRANT SELECT ON OBJECT::app.orders TO r;\n-- atau seluruh skema:\nGRANT SELECT ON SCHEMA::app TO r;", note: "SQL Server tidak punya hak USAGE pada skema. Kata OBJECT:: boleh dihapus kalau nama skema ditulis." },
    { pg: "revoke select on app.orders from r;", tsql: "REVOKE SELECT ON OBJECT::app.orders FROM r;", note: "SQL Server juga punya DENY untuk melarang secara tegas. Dokumentasinya mencatat pengecualian: DENY di tingkat tabel tidak mengalahkan GRANT di tingkat kolom." },
    { pg: "grant select (customer_id, city_id, segment) on app.customers to r;", tsql: "GRANT SELECT ON app.customers (customer_id, city_id, segment) TO r;", note: "Hak per kolom di SQL Server hanya untuk SELECT, REFERENCES, UPDATE, dan UNMASK." },
    { pg: "set role tim_jawa;\n...\nreset role;", tsql: "EXECUTE AS USER = 'budi';\n...\nREVERT;", note: "EXECUTE AS butuh user, bukan role: nama yang dipakai tidak boleh grup atau role. Uji dengan user anggota role itu." },
    { pg: "alter table app.customers enable row level security;\ncreate policy pelanggan_jawa on app.customers\n  for select to tim_jawa using (...);", tsql: "CREATE FUNCTION keamanan.fn_jawa(@city_id int)\n  RETURNS TABLE WITH SCHEMABINDING\nAS RETURN SELECT 1 AS boleh FROM app.cities\n  WHERE city_id = @city_id AND island = 'Jawa' AND USER_NAME() = 'budi';\nGO\nCREATE SECURITY POLICY keamanan.filter_jawa\n  ADD FILTER PREDICATE keamanan.fn_jawa(city_id) ON app.customers\n  WITH (STATE = ON);", note: "Syaratnya ditulis sebagai inline table-valued function (fungsi yang mengembalikan tabel), lalu dipasang dengan CREATE SECURITY POLICY. Bedanya dengan PostgreSQL: policy SQL Server berlaku untuk semua pengguna, termasuk pemilik database (dbo) dan pemilik tabel. Fabric Warehouse hanya mendukung filter predicate." },
    { pg: "extract(epoch from selesai - batas) / 60", tsql: "DATEDIFF(second, batas, selesai) / 60.0", note: "DATEDIFF menghitung batas satuan yang dilewati, jadi DATEDIFF(minute, …) dari 00:45:59 ke 00:46:00 sudah memberi 1. Hitung dalam detik dulu, lalu bagi." },
    { pg: "right(phone, 4)", tsql: "RIGHT(phone, 4)", note: "Sama. SQL Server juga punya dynamic data masking yang dipasang di kolom: ALTER TABLE app.customers ALTER COLUMN email ADD MASKED WITH (FUNCTION = 'email()'); tampil seperti aXXX@XXXX.com untuk pengguna tanpa hak UNMASK. Data yang tersimpan tidak berubah." },
    { pg: "encode(sha256(convert_to('garam' || x, 'UTF8')), 'hex')", tsql: "HASHBYTES('SHA2_256', CONCAT('garam', x))", note: "CONCAT mengubah angka menjadi teks. Dengan tanda +, SQL Server malah mencoba mengubah 'garam' menjadi angka dan gagal. HASHBYTES mengembalikan varbinary (deretan byte), bukan teks heksadesimal. MD2, MD4, MD5, SHA, dan SHA1 sudah usang sejak SQL Server 2016; pakai SHA2_256 atau SHA2_512." },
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
    "Saat insiden: balas dulu dan sebut jam kabar berikutnya, ukur dampaknya, cari sebabnya di catatan run dan log, pulihkan dengan perintah yang aman diulang, buka dashboard-nya, lalu kabari dan tulis postmortem.",
    "Audit log mencatat siapa melakukan apa dan kapan: log_statement dan log_connections di PostgreSQL, SQL Server Audit di SQL Server.",
  ],
  drills,
};
