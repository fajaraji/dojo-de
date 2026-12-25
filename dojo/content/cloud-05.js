// Bagian 6, bab 5: Fabric untuk DP-700 (tiket C05, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Disusun mengikuti study guide resmi DP-700 (diambil 27 Nov 2026). Setiap klaim tentang Fabric dicek ke learn.microsoft.com;
// catatan sumber: docs/riset/2026-11-27-sumber-cloud-05.md. Angka TokoKita dihitung dengan tools/query.mjs.
import { drills, WILAYAH, RLS_SUMATERA, WATERMARK } from "./soal/cloud-05.js";

// Dua analis dengan aturan baris masing-masing, di atas tabel latihan satu baris per pesanan.
const DUA_ANALIS = `${RLS_SUMATERA}
create role analis_jawa;
grant usage on schema latihan to analis_jawa;
grant select on latihan.pesanan_wilayah to analis_jawa;
create policy hanya_jawa on latihan.pesanan_wilayah
  for select to analis_jawa
  using (island = 'Jawa');
alter table latihan.pesanan_wilayah enable row level security;`;

const DELAPAN = "select order_id, island, status\nfrom latihan.pesanan_wilayah\nwhere order_id between 104487 and 104494\norder by order_id;";

const TIM_CS = "create role tim_cs;\ngrant usage on schema app to tim_cs;\ngrant select (customer_id, full_name, segment) on app.customers to tim_cs;";

export default {
  id: "cloud-05",
  part: "cloud",
  title: "Fabric untuk DP-700: ingest, transformasi, keamanan, monitoring",
  topik: "peran workspace, RLS, CLS, masking, Git integration, deployment pipeline, copy job, monitoring",
  lead: "Mulai Senin kamu memegang workspace produksi TokoKita di Fabric. Dalam seminggu ada yang minta akses, ada perubahan yang harus naik ke produksi, pipeline malam gagal, dan laporan melambat. Kejadian seperti itu juga yang ditanyakan ujian DP-700.",
  minutes: 75,
  goals: [
    "Menyebut tiga domain ujian DP-700 beserta bobotnya, persis seperti di study guide resmi.",
    "Memilih alat pengatur akses yang tepat: peran workspace, izin item, row-level security, column-level security, dynamic data masking, dan sensitivity label.",
    "Membedakan Git integration dan deployment pipeline untuk mengelola perubahan dari pengembangan sampai produksi.",
    "Memilih antara pipeline, copy job, Dataflow Gen2, notebook, dan T-SQL untuk memuat dan mengubah data, termasuk pola load bertahap dengan watermark.",
    "Tahu di mana melihat kegagalan dan pemakaian kapasitas (Monitor hub, Capacity Metrics app, query insights), serta langkah optimasi dasar.",
    "Menyusun rencana belajar dengan sumber resmi: learning path, practice assessment gratis, exam sandbox, dan trial Fabric.",
  ],
  terms: [
    { term: "dp-700", def: "Kode ujian Microsoft \"Implementing Data Engineering Solutions Using Microsoft Fabric\". Lulus ujian ini memberi sertifikasi Microsoft Certified: Fabric Data Engineer Associate." },
    { term: "study guide", def: "Halaman resmi Microsoft yang mendaftar keterampilan yang diuji di sebuah ujian beserta bobot persennya." },
    { term: "peran workspace", def: "Salah satu dari empat tingkat akses di workspace Fabric (Admin, Member, Contributor, Viewer). Peran berlaku untuk semua item di workspace itu." },
    { term: "izin item", def: "Akses ke satu item saja (misalnya satu warehouse), diberikan dengan tombol Share, untuk orang yang tidak perlu akses ke seluruh workspace." },
    { term: "row-level security", def: "Aturan di database yang membatasi baris mana yang boleh dibaca seseorang, misalnya hanya pesanan dari pulau tertentu. Disingkat RLS." },
    { term: "column-level security", def: "Aturan yang membatasi kolom mana yang boleh dibaca seseorang. Di Fabric Warehouse dibuat dengan GRANT SELECT pada daftar kolom. Disingkat CLS." },
    { term: "dynamic data masking", def: "Fitur yang menyamarkan isi kolom di hasil query untuk pengguna tanpa hak khusus, tanpa mengubah data yang tersimpan." },
    { term: "sensitivity label", def: "Label kerahasiaan dari Microsoft Purview Information Protection (misalnya Rahasia) yang ditempel ke item Fabric." },
    { term: "endorsement", def: "Lencana mutu pada item Fabric: Promoted, Certified, atau Master data." },
    { term: "git integration", def: "Fitur Fabric yang menghubungkan satu workspace ke satu branch repo Git (Azure DevOps, GitHub, atau GitHub Enterprise) supaya definisi item tercatat versinya." },
    { term: "deployment pipeline", def: "Alat Fabric untuk menyalin item dari satu tahap ke tahap berikutnya, misalnya Development ke Test ke Production. Setiap tahap adalah satu workspace." },
    { term: "copy job", def: "Item Fabric untuk memindahkan data dari sumber ke tujuan tanpa membuat pipeline, dengan mode salin penuh atau salin bertahap." },
    { term: "dataflow gen2", def: "Item Fabric untuk mengambil dan mengubah data lewat Power Query Online, tampilan tanpa kode, lalu menulis hasilnya ke tujuan seperti lakehouse atau warehouse." },
    { term: "eventstream", def: "Item Fabric yang menerima peristiwa yang datang terus-menerus, mengubahnya tanpa kode, lalu mengirimnya ke tujuan seperti eventhouse." },
    { term: "kql", def: "Kusto Query Language: bahasa query hanya-baca untuk eventhouse, yang merangkai langkah dengan tanda pipa |." },
    { term: "capacity unit", def: "Satuan daya komputasi kapasitas Fabric (CU). Kapasitas F4 punya 4 CU, F64 punya 64 CU." },
    { term: "throttling", def: "Keadaan saat Fabric memperlambat atau menolak operasi karena pemakaian CU melebihi yang diizinkan ukuran kapasitas." },
  ],
  introduces: [],
  sections: [
    {
      title: "Rekan baru minta akses. Diberi apa?",
      isi: [
        `<p>Hari pertamamu, seorang analis keuangan yang baru bergabung mengirim pesan:</p>
<blockquote class="tiket" lang="en"><b>New analyst, chat</b><p>I only need to read the sales warehouse with SQL for my monthly report. I should not be able to change or run anything.</p></blockquote>
<p>Tiga potongan menentukan jawabannya. <i>Only need to read</i>: cukup hak baca. <i>The sales warehouse</i>: satu benda saja, bukan seluruh isi workspace. <i>Should not be able to change or run</i>: jangan beri hak yang lebih tinggi "supaya praktis".</p>
<p>Di Fabric ada dua cara memberi akses. Cara pertama memasukkan orangnya ke workspace dengan salah satu dari empat <b>peran workspace</b>. Peran itu berlaku untuk semua item di dalamnya.</p>
<div class="tw"><table class="t"><tr><th>Peran</th><th>Boleh apa</th></tr>
<tr><td>Admin</td><td>Semuanya, termasuk menghapus workspace, menambah atau mengeluarkan orang, dan menghubungkan workspace ke Git (tempat menyimpan versi kode)</td></tr>
<tr><td>Member</td><td>Membuat dan mengubah item, serta menambah orang dengan peran Member atau lebih rendah</td></tr>
<tr><td>Contributor</td><td>Membuat, mengubah, dan menjalankan item seperti notebook dan pipeline</td></tr>
<tr><td>Viewer</td><td>Membaca isi item. Data lakehouse dan warehouse bisa dibaca lewat T-SQL, tetapi tidak lewat Spark atau OneLake API (jalur untuk membuka berkasnya langsung)</td></tr></table></div>
<p>Cara kedua lebih sempit. Buka warehouse-nya, tekan <b>Share</b>, dan ia mendapat <b>izin item</b>: akses ke item itu saja. Izin Read selalu ikut. Izin tambahannya tergantung jenis item, misalnya <i>Read all with SQL analytics endpoint</i> (membaca data lewat T-SQL), <i>Read all with Apache Spark</i> (membaca lewat Spark dan OneLake), <i>Build</i> (membuat laporan dari semantic model, yaitu model data yang dipakai Power BI), dan <i>Share</i> (meneruskan akses).</p>
<div class="tw"><table class="t"><tr><th>Kebutuhan</th><th>Pilihan</th><th>Kenapa</th></tr>
<tr><td>Membaca satu warehouse</td><td>Izin item</td><td>Item lain di workspace tetap tertutup</td></tr>
<tr><td>Membaca semua item di workspace</td><td>Viewer</td><td>Peran paling rendah yang mencakup semuanya</td></tr>
<tr><td>Membuat dan menjalankan notebook</td><td>Contributor</td><td>Viewer tidak bisa menjalankan</td></tr></table></div>
<p>Kebiasaan memberi hak paling kecil yang cukup ini disebut <i>least privilege</i>.</p>`,
      ],
      cek: {
        q: "Data engineer baru akan menulis dan menjalankan notebook di workspace Development, tetapi tidak perlu mengatur siapa yang boleh masuk. Peran apa yang kamu berikan?",
        opsi: [
          { t: "Admin, supaya ia tidak perlu minta izin lagi", kenapa: "Admin bisa menghapus workspace dan mengeluarkan orang. Hak sebesar itu tidak dibutuhkan untuk menulis notebook." },
          { t: "Contributor", benar: true, kenapa: "Contributor bisa membuat, mengubah, dan menjalankan item, tanpa hak mengelola anggota." },
          { t: "Viewer, ditambah Share untuk setiap notebook", kenapa: "Viewer hanya membaca, dan notebook yang belum dibuat tidak bisa dibagikan. Ia tetap tidak bisa mulai bekerja." },
        ],
      },
      latihan: ["cloud-05-02"],
    },
    {
      title: "Analis Sumatera hanya boleh melihat Sumatera",
      isi: [
        `<p>Permintaan berikutnya datang dari direktur: analis wilayah Sumatera dan analis wilayah Jawa memakai tabel pesanan yang sama, tetapi masing-masing hanya boleh melihat pesanan pelanggan di pulaunya. Membuat dua salinan tabel berarti dua pipeline dan dua angka yang bisa berbeda.</p>
<p>Yang lebih rapi: satu tabel, dan database sendiri yang menyaring barisnya menurut siapa yang bertanya. Ini namanya <b>row-level security</b> (RLS). Aturannya disimpan di database, jadi berlaku dari aplikasi mana pun, termasuk Power BI.</p>
<p>PostgreSQL punya fitur yang sama, jadi kamu bisa melihatnya di sini. Tabel <code>latihan.pesanan_wilayah</code> berisi satu baris per pesanan beserta pulau tempat tinggal pelanggannya. Dua akun database (<b>role</b>) disiapkan, masing-masing dengan satu aturan (<b>policy</b>). Klik nama kedua analis di bawah bergantian. Query-nya sama persis, hanya orangnya yang berbeda.</p>`,
        { judul: "Delapan pesanan yang sama, dilihat dua orang", banding: [
          { nama: "Analis Sumatera", setup: DUA_ANALIS, sql: `set role analis_sumatera;\n\n${DELAPAN}`, t: "<p>Dua baris: 104489 (Oki) dan 104493 (Tono), keduanya dari Medan. Enam pesanan lain tidak muncul, tanpa pesan apa pun.</p>" },
          { nama: "Analis Jawa", setup: DUA_ANALIS, sql: `set role analis_jawa;\n\n${DELAPAN}`, t: "<p>Empat baris: 104488, 104491, 104492, dan 104494. Pesanan dari Banjarmasin (104487) dan Denpasar (104490) tidak terlihat oleh keduanya.</p>" },
        ] },
        `<p><code>set role</code> artinya "jalankan sisanya sebagai orang ini". Aturannya sendiri ditulis sekali oleh pemilik tabel:</p>
<pre>create policy hanya_sumatera on latihan.pesanan_wilayah
  for select to analis_sumatera
  using (island = 'Sumatera');

alter table latihan.pesanan_wilayah enable row level security;</pre>
<p>Baris <code>alter table</code> itu sakelarnya. Tanpa dinyalakan, policy tidak berlaku dan semua baris terlihat. Untuk seluruh tabel, analis Sumatera mendapat 1.624 dari 12.007 pesanan.</p>
<p>Di Fabric Warehouse dan SQL analytics endpoint (pintu SQL milik lakehouse), bentuknya lain: kamu menulis fungsi yang mengembalikan satu baris kalau baris data boleh dilihat, lalu memasangnya dengan <code>CREATE SECURITY POLICY</code> sebagai <i>filter predicate</i> (syarat penyaring). Contoh T-SQL-nya ada di tabel padanan di halaman Rangkuman. Baris yang tersaring hilang diam-diam dari SELECT, UPDATE, dan DELETE, dan aturannya juga berlaku untuk pemilik database. Di PostgreSQL, akun serba bisa (<i>superuser</i>) selalu melewati RLS, itu sebabnya contoh di atas memakai <code>set role</code>.</p>`,
      ],
      cek: {
        q: "Policy untuk analis Jawa sudah dibuat dan izin SELECT sudah diberikan, tetapi ia masih melihat pesanan dari semua pulau. Apa yang paling mungkin terlewat?",
        opsi: [
          { t: "RLS belum dinyalakan di tabel dengan ALTER TABLE", benar: true, kenapa: "Policy tanpa sakelar tidak berbuat apa-apa. Izin SELECT saja membuat seluruh baris terbaca." },
          { t: "Analis harus menulis WHERE di setiap query", kenapa: "Kalau penyaringan bergantung pada query analis, itu bukan keamanan. Ia tinggal menghapus WHERE." },
          { t: "Tabelnya harus disalin dulu per pulau", kenapa: "RLS dibuat justru supaya satu tabel cukup. Menyalin hanya menambah tempat yang harus dijaga." },
        ],
      },
      latihan: ["cloud-05-13", "cloud-05-12"],
    },
    {
      title: "Layanan pelanggan boleh lihat nama, jangan email",
      isi: [
        `<p>RLS memilih baris. Tim layanan pelanggan butuh yang lain: semua pelanggan boleh mereka lihat, tetapi tidak semua kolom. Membatasi kolom disebut <b>column-level security</b> (CLS), dan caranya cukup dengan menyebut nama kolom saat memberi izin. Di Fabric Warehouse bentuknya <code>GRANT SELECT ON tabel(kolom1, kolom2) TO [pengguna]</code>. Di PostgreSQL daftar kolomnya ditulis setelah kata SELECT, seperti <code>grant select (customer_id, full_name, segment)</code>.</p>`,
        { setup: TIM_CS, sql: "set role tim_cs;\n\nselect customer_id, full_name, segment\nfrom app.customers\nwhere customer_id in (129, 778, 784)\norder by customer_id;", note: "Tiga kolom yang diizinkan bisa dibaca: Budi, Tono, dan Wulan dari delapan pesanan tadi." },
        `<p>Sekarang seseorang di tim itu iseng menambahkan <code>email</code>:</p>`,
        { setup: TIM_CS, sql: "set role tim_cs;\n\nselect customer_id, full_name, email\nfrom app.customers\nwhere customer_id = 129;", galat: "42501" },
        `<p>Di PostgreSQL pesannya <code>permission denied for table customers</code>. Di Fabric Warehouse, query semacam itu gagal dengan Msg 230, <code>The SELECT permission was denied on the column</code>.</p>
<p>Ada kebutuhan yang lebih lunak: emailnya boleh tampak sebagian, asal tidak utuh. Itu <b>dynamic data masking</b> (DDM). Data tersimpan tidak berubah, hanya hasil query yang disamarkan. Fungsinya empat: <code>default()</code> (samar penuh), <code>email()</code> (bentuk <code>aXXX@XXXX.com</code>), <code>random()</code> (angka acak untuk kolom angka), dan <code>partial()</code> (awal dan akhir tetap terlihat). Admin, Member, dan Contributor workspace punya izin CONTROL (kendali penuh), jadi tetap melihat data asli. Orang lain butuh izin <code>UNMASK</code> untuk itu.</p>
<div class="tw"><table class="t"><tr><th>Kebutuhan</th><th>Pilihan</th><th>Yang dialami pengguna</th></tr>
<tr><td>Hanya baris wilayahnya</td><td>RLS</td><td>Baris lain hilang diam-diam</td></tr>
<tr><td>Kolom tertentu tertutup</td><td>CLS</td><td>Query ditolak</td></tr>
<tr><td>Satu tabel, view, atau skema tertutup</td><td><i>Object-level security</i>: GRANT, DENY, REVOKE</td><td>Objeknya tidak bisa dibuka</td></tr>
<tr><td>Folder atau tabel lakehouse tertentu</td><td>OneLake security</td><td>Hanya yang ada di role-nya yang terbuka</td></tr>
<tr><td>Jangan sampai terlihat tidak sengaja</td><td>DDM</td><td>Nilainya tersamar</td></tr></table></div>
<p>Dua rincian Fabric: <code>CREATE USER</code> tidak bisa dijalankan di Warehouse, karena pengguna dibuat otomatis saat kamu GRANT atau DENY. Di OneLake security kamu membuat role berisi tabel atau folder dengan izin Read atau ReadWrite. Kalau perlu, role itu bisa dipersempit lagi sampai baris dan kolom tertentu. Izin folder berlaku ke isinya, sedangkan Admin, Member, dan Contributor tetap masuk lewat hak tulis mereka.</p>
<aside class="jebak"><p><b>DDM bukan kunci.</b> Orang yang boleh query bisa menebak nilai asli dengan WHERE berulang, misalnya mencoba rentang gaji. Untuk benar-benar menutup, pakai CLS atau RLS.</p></aside>
<h3>Label dan lencana</h3>
<p>Tabel pelanggan itu juga perlu ditandai. <b>Sensitivity label</b>, misalnya Rahasia, berasal dari Microsoft Purview Information Protection dan dipasang dari judul item atau pengaturannya. Syaratnya lisensi Power BI Pro atau Premium Per User dan izin Edit pada item. Label yang tidak bisa dipilih berarti kamu belum diberi izin memakainya.</p>
<p>Lencana mutu disebut <b>endorsement</b>. <i>Promoted</i>: pembuatnya menganggap item siap dipakai ulang, dan siapa pun dengan izin tulis bisa memasangnya. <i>Certified</i>: peninjau yang ditunjuk Fabric admin menyatakan item memenuhi standar organisasi. <i>Master data</i>: data acuan seperti daftar produk, hanya dipasang pengguna yang ditunjuk Fabric admin.</p>`,
      ],
      cek: {
        q: "Kolom email sudah diberi mask. Seorang analis berperan Viewer menjalankan <code>SELECT COUNT(*) FROM app.customers WHERE email LIKE 'budi%'</code>. Apa risikonya?",
        opsi: [
          { t: "Tidak ada, karena WHERE bekerja pada teks samaran", kenapa: "Mask hanya mengubah tampilan hasil. Syarat di WHERE tetap membandingkan nilai asli." },
          { t: "Ia bisa menebak isi email sedikit demi sedikit", benar: true, kenapa: "Jumlah baris yang cocok membocorkan isinya. Kalau email harus benar-benar tertutup, pakai CLS." },
          { t: "Query ditolak karena kolom bermasker tidak boleh dipakai di WHERE", kenapa: "Penolakan seperti itu terjadi pada CLS, bukan pada masking." },
        ],
      },
      latihan: ["cloud-05-11", "cloud-05-14"],
    },
    {
      title: "Perubahanmu harus lewat dev, test, lalu prod",
      isi: [
        `<p>Rabu pagi, data engineer senior menegurmu: "Jangan mengedit notebook langsung di produksi." Ada tiga workspace: Development untuk mencoba, Test untuk menguji, dan Production yang dibaca orang. Perubahanmu berjalan seperti ini:</p>`,
        { judul: "Perjalanan satu perbaikan notebook", langkah: [
          { t: "<p>Workspace Development dihubungkan ke satu <i>branch</i> repo Git. Ini <b>Git integration</b>, dan hanya Admin workspace yang bisa menghubungkannya. Repo-nya boleh di Azure DevOps, GitHub, atau GitHub Enterprise (yang berbasis cloud saja).</p>" },
          { t: "<p>Kamu memperbaiki notebook, lalu <i>commit</i>. Yang tercatat adalah definisi item (notebook, pipeline, lakehouse, warehouse, Dataflow Gen2), bukan isi datanya.</p>" },
          { t: "<p>Rekanmu meninjau perubahan itu lewat pull request. Kalau ternyata salah, versi lama masih bisa diambil kembali.</p>" },
          { t: "<p><b>Deployment pipeline</b> menyalin item dari Development ke Test. Bawaannya tiga tahap (Development, Test, Production), bisa diatur 2 sampai 10, dan setiap tahap adalah satu workspace.</p>" },
          { t: "<p>Sesudah diuji, salin lagi dari Test ke Production. Menyalin ke tahap berikutnya seperti ini disebut <i>deploy</i>. Item yang <i>paired</i> (dipasangkan dengan item di tahap sebelumnya) ditimpa. Item yang tidak berpasangan dibuat sebagai salinan baru.</p>" },
        ] },
        `<p>Jadi Git integration menjawab "apa yang berubah dan siapa yang mengubah", deployment pipeline menjawab "bagaimana versi itu sampai ke produksi".</p>
<p>Untuk warehouse ada jalan tambahan yang disebut <b><i>database project</i></b>: tabel, view, dan prosedur disimpan sebagai berkas <code>.sql</code> dalam proyek <code>.sqlproj</code> di Visual Studio Code. Proyek itu di-<i>build</i> (diperiksa dan dirakit menjadi berkas <code>.dacpac</code>), lalu di-<i>publish</i>, dan alatnya membuat skrip yang menyamakan warehouse dengan proyek. Untuk warehouse Fabric fitur ini masih <i>preview</i> (masa uji coba).</p>
<h3>Selagi membuka pengaturan workspace</h3>
<p>Saat menyiapkan workspace baru, buka <b>Workspace settings</b>. Study guide menyebut empat kelompok:</p>
<div class="tw"><table class="t"><tr><th>Pengaturan</th><th>Yang diatur</th></tr>
<tr><td>Spark</td><td><i>Pool</i> (kumpulan mesin Spark) bawaan. <i>Starter pool</i> sudah menyala sehingga sesi mulai sekitar 5–10 detik, <i>custom pool</i> bisa diatur ukurannya tetapi mulainya sekitar 3 menit. Juga <i>environment</i> bawaan (versi Spark dan pustaka), mode <i>high concurrency</i> (beberapa notebook berbagi satu sesi), dan batas waktu sesi, bawaannya 20 menit. Hanya Admin yang bisa mengubah</td></tr>
<tr><td>Domain</td><td>Pengelompokan workspace menurut bagian bisnis, misalnya Keuangan. Fabric admin membuat domain. Admin workspace yang diberi peran <i>domain contributor</i> boleh memasukkan workspace-nya ke domain itu. Hak akses tidak berubah</td></tr>
<tr><td>OneLake</td><td>Misalnya <i>cache</i> (salinan sementara) untuk shortcut ke Amazon S3, Google Cloud Storage, dan sejenisnya, disimpan 1–28 hari</td></tr>
<tr><td>Data workflow</td><td>Untuk Apache Airflow (alat pengatur jadwal pekerjaan). Starter pool mati sendiri setelah 20 menit menganggur dan disarankan untuk pengembangan, custom pool selalu menyala untuk produksi</td></tr></table></div>`,
      ],
      cek: {
        q: "Notebook di Production menghasilkan angka salah sejak deploy kemarin. Kamu ingin tahu baris kode mana yang berubah. Ke mana kamu melihat?",
        opsi: [
          { t: "Riwayat Git dari branch yang terhubung ke Development", benar: true, kenapa: "Git menyimpan setiap versi definisi notebook beserta pengubahnya, jadi selisih barisnya bisa dibandingkan." },
          { t: "Daftar tahap di deployment pipeline", kenapa: "Deployment pipeline memindahkan item antartahap. Ia bukan tempat menyimpan riwayat baris kode." },
          { t: "Sensitivity label di notebook itu", kenapa: "Label menandai kerahasiaan item, tidak mencatat perubahan isinya." },
        ],
      },
      latihan: ["cloud-05-06", "cloud-05-15"],
    },
    {
      title: "Salin semua pesanan lagi, atau yang berubah saja?",
      isi: [
        `<p>Pipeline pertama yang kamu urus menyalin pesanan dari database aplikasi. Menyalin seluruh tabel setiap kali (<b>penuh</b>) itu mudah, tetapi makin lama makin berat. Yang <b>bertahap</b> hanya mengambil baris baru atau berubah sejak putaran terakhir, dengan penanda batas yang disebut <i>watermark</i>, seperti di bab load bertahap.</p>
<p>Misalkan watermark-nya 3 November 2025 pukul 00:00. Ini enam perubahan yang menunggu di <code>raw.orders_batch2</code>:</p>`,
        { tabel: "select b.order_id, to_char(b.order_ts, 'DD/MM HH24.MI') as dipesan, to_char(b.updated_at, 'DD/MM HH24.MI') as diubah, o.status as di_tujuan, b.status as kiriman_baru from raw.orders_batch2 as b left join app.orders as o on o.order_id = b.order_id where b.order_id in (111941, 111978, 111983, 112053, 112118, 112129) order by b.order_id",
          judul: "Enam baris kiriman dan isi tabel tujuan", kolom: ["Nomor", "Dipesan", "Diubah", "Status di tujuan", "Status di kiriman"], sorot: [1, 2, 3] },
        `<p>Tiga baris yang disorot dipesan pada akhir Oktober, sebelum watermark, tetapi statusnya baru berubah pada 3 November. Kalau watermark dipasang di <code>order_ts</code>, ketiganya terlewat. Karena itu yang dipakai <code>updated_at</code>.</p>
<p>Keputusan kedua: cara menulisnya. Ketiga pesanan itu sudah ada di tujuan. Kalau kiriman sekadar ditempel di bawah (<b>append</b>), masing-masing tercatat dua kali. Dengan <b>merge</b>, baris bernomor sama diperbarui dan sisanya ditambahkan. Contoh di bawah menghitungnya untuk satu putaran penuh, dengan <code>app.orders</code> sebagai tujuan:</p>`,
        { setup: WATERMARK, sql: "select case when o.order_id is null then 'tambah' else 'perbarui' end as aksi_merge,\n       count(*) as baris\nfrom raw.orders_batch2 as b\nleft join app.orders as o on o.order_id = b.order_id\nwhere b.updated_at >= (select last_loaded_at from etl.load_watermark\n                       where table_name = 'dw.fact_order')\ngroup by 1\norder by 1;", note: "Terbaca 203 baris: 21 memperbarui pesanan yang sudah ada, 182 pesanan baru. Kolom kuncinya order_id." },
        `<p>Di Fabric, item bernama <b>copy job</b> melakukan ini tanpa kamu menulis kode dan tanpa membuat pipeline. Pilihannya:</p>
<ul><li><i>Full copy</i>: semua data disalin setiap kali jalan.</li>
<li><i>Incremental copy</i>: putaran pertama menyalin semua, sesudahnya hanya yang baru atau berubah. Penandanya kolom watermark (tanggal-waktu, tanggal, bilangan bulat, atau ROWVERSION, penanda versi baris), atau <b>CDC</b> (catatan perubahan milik database sumber).</li>
<li>Cara tulis: <i>append</i> (bawaan), <i>merge</i> berdasarkan kolom kunci, <i>overwrite</i> (timpa), atau SCD tipe 2 (versi lama disimpan sebagai baris sendiri).</li></ul>`,
      ],
      cek: {
        q: "Tabel sumber hanya pernah ditambah, tidak pernah diubah atau dihapus, dan punya nomor urut yang selalu naik. Pengaturan copy job mana yang cukup?",
        opsi: [
          { t: "Full copy dengan overwrite setiap jam", kenapa: "Hasilnya benar, tetapi seluruh tabel disalin lagi setiap jam dan bebannya terus membesar." },
          { t: "Incremental copy, watermark di nomor urut, cara tulis append", benar: true, kenapa: "Tidak ada baris lama yang berubah, jadi menambahkan yang nomornya lebih besar sudah cukup." },
          { t: "Incremental copy dengan watermark di kolom nama pelanggan", kenapa: "Watermark harus naik seiring waktu. Urutan nama tidak menunjukkan mana yang baru." },
        ],
      },
      latihan: ["cloud-05-09", "cloud-05-10", "cloud-05-03"],
    },
    {
      title: "Siapa yang mengerjakan, dan kapan jalan?",
      isi: [
        `<p>Data pesanan sudah tersalin. Masih ada yang harus membersihkannya, menyusun tabel laporan, dan menekan tombol jalan setiap malam. Fabric punya beberapa alat yang mirip, jadi pilih dari kebutuhannya:</p>
<div class="tw"><table class="t"><tr><th>Kebutuhan</th><th>Pilihan</th><th>Kenapa</th></tr>
<tr><td>Mengatur urutan beberapa langkah</td><td><b>Pipeline</b></td><td>Merangkai aktivitas seperti Copy data, Notebook, dan Dataflow dengan sedikit atau tanpa kode</td></tr>
<tr><td>Menyalin antar penyimpanan dengan perubahan ringan</td><td>Copy activity di pipeline</td><td>Jadi bagian dari urutan itu</td></tr>
<tr><td>Membersihkan data tanpa kode</td><td><b>Dataflow Gen2</b></td><td>Power Query Online (penyunting yang sama gayanya dengan Power Query di Excel), 300+ fungsi</td></tr>
<tr><td>Data besar, logika rumit</td><td>Notebook PySpark atau Spark SQL</td><td>Kode penuh. Satu notebook bisa memanggil yang lain dengan <code>notebookutils.notebook.run()</code>, atau beberapa sekaligus dengan <code>runMultiple()</code></td></tr>
<tr><td>Memuat dan mengubah di warehouse</td><td>T-SQL</td><td><code>COPY INTO</code> untuk berkas (paling cepat menurut dokumentasi), <code>INSERT ... SELECT</code> dan <code>CREATE TABLE AS SELECT</code> dari warehouse atau lakehouse di workspace yang sama, serta <code>MERGE</code> (sudah rilis resmi)</td></tr></table></div>
<p>Tempat menyimpannya tetap seperti di bab Fabric sebelumnya: lakehouse untuk data apa pun dengan Spark, warehouse untuk star schema dan T-SQL, eventhouse untuk peristiwa yang datang terus-menerus.</p>
<h3>Menjalankannya</h3>
<p>Pipeline bisa dijalankan manual, menurut <b>jadwal</b> (wajib ada tanggal mulai dan selesai, frekuensi, zona waktu, dan paling banyak 20 jadwal per pipeline), atau oleh <b>pemicu peristiwa</b>, misalnya saat berkas tiba di OneLake atau Azure Blob Storage. Pemicu dibuat dengan tombol Trigger dan memakai Activator, pendeteksi peristiwa Fabric.</p>
<p>Supaya satu pipeline bisa dipakai untuk banyak tabel, kirim nilainya sebagai <b>parameter</b>. Nilai yang dihitung saat berjalan disebut ekspresi dinamis dan diawali <code>@</code>, misalnya <code>@pipeline().parameters.nama_tabel</code> atau <code>@utcNow()</code> (waktu sekarang sebagai teks). Yang ini menyusun nama berkas harian:</p>
<pre>@concat('raw/orders/', formatDateTime(utcNow(), 'yyyy-MM-dd'), '.csv')</pre>
<p>Notebook menerima parameter lewat sel yang ditandai <i>Toggle parameter cell</i>, dan pipeline mengisinya lewat <b>Base parameters</b> di aktivitas Notebook.</p>
<h3>Kalau datanya tidak pernah berhenti</h3>
<p>Berikutnya data yang tidak pernah berhenti: setiap kali pengunjung mengeklik sesuatu di aplikasi TokoKita, satu catatan baru masuk. Untuk itu ada <b>Eventstream</b>: menerima peristiwa (misalnya dari Azure Event Hubs atau Apache Kafka), menyaring atau menjumlahnya per jendela waktu tanpa kode, lalu mengirimnya ke eventhouse, lakehouse, atau Activator. Eventhouse ditanya dengan <b>KQL</b>, bahasa yang hanya membaca dan merangkai langkah dengan tanda pipa, seperti pipa di PowerShell. <code>summarize</code> mirip GROUP BY, <code>bin()</code> membulatkan waktu ke bawah:</p>
<pre>web_events
| summarize aktivitas = count() by event_type, jam = bin(event_ts, 1h)</pre>
<p>Artinya: hitung aktivitas per jenis untuk setiap jam. Bagian berikutnya membedahnya langkah demi langkah.</p>`,
      ],
      cek: {
        q: "Setiap malam: salin pesanan, lalu jalankan notebook transformasi, dan kirim kabar kalau gagal. Alat apa yang menjadi pengatur urutannya?",
        opsi: [
          { t: "Pipeline", benar: true, kenapa: "Pipeline merangkai aktivitas salin dan notebook, bisa dijadwalkan, dan bisa mengirim email saat gagal." },
          { t: "Deployment pipeline", kenapa: "Itu untuk memindahkan item antar workspace, bukan untuk menjalankan pekerjaan data tiap malam." },
          { t: "Dataflow Gen2", kenapa: "Dataflow mengubah data. Ia cocok sebagai salah satu langkah, bukan pengatur seluruh urutan." },
        ],
      },
      latihan: ["cloud-05-04", "cloud-05-05"],
    },
    {
      title: "Belum pernah menulis KQL. Bisakah kamu membacanya?",
      isi: [
        `<p>Potongan KQL bisa muncul di soal ujian, dan kamu membutuhkannya untuk menanyai eventhouse. Coba baca yang ini dari atas ke bawah:</p>
<pre>web_events
| where event_type == "view"
| where event_ts >= datetime(2025-10-30)
| summarize dibuka = count() by page
| top 3 by dibuka desc</pre>
<p>Baris pertama adalah nama tabelnya. Setiap tanda <code>|</code> menyerahkan hasilnya ke langkah berikut, jadi urutan menulisnya sama dengan urutan mengerjakannya. Ikuti satu per satu dengan data TokoKita:</p>`,
        { judul: "Satu tanda pipa, satu langkah", langkah: [
          { t: "<pre>web_events</pre><p>Mulai dari seluruh isi tabel: 23.559 aktivitas. Ini empat baris pertama dari 30 Oktober.</p>", tabel: "select customer_id, to_char(event_ts, 'DD/MM HH24:MI') as waktu, event_type, page from raw.web_events where event_ts >= timestamp '2025-10-30' order by event_ts, event_id limit 4", kolom: ["Pelanggan", "Waktu", "Jenis", "Halaman"] },
          { t: "<pre>| where event_type == \"view\"\n| where event_ts >= datetime(2025-10-30)</pre><p>Dua saringan. Tersisa 231 baris. Semuanya dari 30 Oktober, karena data aktivitas TokoKita berhenti di hari itu. Empat yang pertama:</p>", tabel: "select customer_id, to_char(event_ts, 'DD/MM HH24:MI') as waktu, event_type, page from raw.web_events where event_type = 'view' and event_ts >= timestamp '2025-10-30' order by event_ts, event_id limit 4", kolom: ["Pelanggan", "Waktu", "Jenis", "Halaman"] },
          { t: "<pre>| summarize dibuka = count() by page</pre><p>Sama dengan GROUP BY. 231 baris menjadi 79, satu untuk setiap halaman. Empat di antaranya:</p>", tabel: "select page, count(*) as dibuka from raw.web_events where event_type = 'view' and event_ts >= timestamp '2025-10-30' group by page order by page limit 4", kolom: ["Halaman", "Dibuka"] },
          { t: "<pre>| top 3 by dibuka desc</pre><p>Urutkan dari yang terbesar, lalu ambil tiga.</p>", tabel: "select page, count(*) as dibuka from raw.web_events where event_type = 'view' and event_ts >= timestamp '2025-10-30' group by page order by dibuka desc limit 3", kolom: ["Halaman", "Dibuka"] },
        ] },
        `<p>Pertanyaan yang sama dalam SQL, dan yang ini bisa dijalankan:</p>`,
        { sql: `select page, count(*) as dibuka
from raw.web_events
where event_type = 'view'
  and event_ts >= timestamp '2025-10-30'
group by page
order by dibuka desc
limit 3;`, note: "Hasilnya sama dengan langkah terakhir. Halaman <code>/</code> adalah halaman depan. Di SQL kamu menulis SELECT dulu, padahal dikerjakan belakangan. KQL menulisnya sesuai urutan kerja." },
        `<h3>Kalau di SQL begini, di KQL begitu</h3>
<div class="tw"><table class="t"><tr><th>Yang kamu inginkan</th><th>SQL Server</th><th>KQL</th></tr>
<tr><td>Memilih kolom</td><td><code>SELECT page, event_ts</code></td><td><code>project page, event_ts</code></td></tr>
<tr><td>Menambah kolom hitungan</td><td><code>qty * harga AS total</code></td><td><code>extend total = qty * harga</code></td></tr>
<tr><td>Menyaring</td><td><code>WHERE event_type = 'view'</code></td><td><code>where event_type == "view"</code></td></tr>
<tr><td>Sehari terakhir</td><td><code>event_ts &gt; DATEADD(day, -1, GETDATE())</code></td><td><code>event_ts &gt; ago(1d)</code></td></tr>
<tr><td>Menghitung per halaman</td><td><code>COUNT(*) ... GROUP BY page</code></td><td><code>summarize count() by page</code></td></tr>
<tr><td>Menyaring hasil hitungan</td><td><code>HAVING COUNT(*) &gt; 10</code></td><td><code>where dibuka &gt; 10</code>, sesudah <code>summarize</code></td></tr>
<tr><td>Membulatkan waktu ke jam</td><td><code>DATETRUNC(hour, event_ts)</code></td><td><code>bin(event_ts, 1h)</code></td></tr>
<tr><td>Nilai yang berbeda</td><td><code>COUNT(DISTINCT customer_id)</code></td><td><code>count_distinct(customer_id)</code></td></tr></table></div>
<aside class="jebak"><p>KQL membedakan huruf besar dan kecil di nama tabel, kolom, dan perintah. Untuk isi teks tergantung operatornya: <code>==</code> membedakan, <code>=~</code> dan <code>contains</code> tidak. <code>sort by dibuka</code> tanpa arah berarti dari besar ke kecil, kebalikan ORDER BY. <code>take 10</code> mengambil sepuluh baris mana saja, jadi untuk yang terbesar pakai <code>top</code>. Dan <code>dcount()</code> hanya memberi perkiraan; bentuk yang menghitung satu per satu adalah <code>count_distinct()</code>.</p></aside>`,
      ],
      cek: {
        q: "Kamu hanya ingin halaman yang dibuka lebih dari 10 kali. Apa yang ditambahkan ke query KQL tadi?",
        opsi: [
          { t: "<code>| where dibuka &gt; 10</code> tepat sesudah baris <code>summarize</code>", benar: true, kenapa: "Sesudah <code>summarize</code>, kolom <code>dibuka</code> sudah ada, jadi bisa disaring seperti kolom biasa." },
          { t: "<code>| where dibuka &gt; 10</code> tepat sebelum baris <code>summarize</code>", kenapa: "Di titik itu kolom <code>dibuka</code> belum ada. Setiap langkah hanya melihat hasil langkah sebelumnya." },
          { t: "<code>| having dibuka &gt; 10</code> di baris terakhir", kenapa: "Itu kebiasaan SQL. Di KQL, hasil hitungan disaring dengan <code>where</code> yang ditulis sesudah <code>summarize</code>." },
        ],
      },
      latihan: ["cloud-05-18", "cloud-05-19", "cloud-05-20"],
    },
    {
      title: "Kamis pagi: pipeline gagal, lalu laporan melambat",
      isi: [
        `<p>Kamis pagi ada email: pipeline terjadwal gagal. Email pemberitahuan gagal ini baru dikirim kalau kamu menyalakannya di menu Schedule milik pipeline itu. Jangan langsung menjalankan ulang. Cari dulu di mana putusnya.</p>`,
        { judul: "Menelusuri satu kegagalan", langkah: [
          { t: "<p>Buka <b>Monitor hub</b>, satu tempat berisi riwayat <i>job run</i> (setiap kali sebuah item dijalankan), peringatan, dan pemakaian kapasitas. Yang tampil hanya item yang boleh kamu buka. Waktu bab ini ditulis, versi baru Monitor hub masih berlabel preview (belum rilis resmi).</p>" },
          { t: "<p>Buka run yang gagal lewat tab <b>Output</b> di pipeline atau <b>View run history</b>. Setiap aktivitas punya status, pesan error, serta masukan dan keluarannya.</p>" },
          { t: "<p>Cari aktivitas <b>pertama</b> yang gagal. Yang sesudahnya sering hanya ikut gagal atau tidak jalan.</p>" },
          { t: "<p>Baca pesan aslinya. Misalnya Msg 230, <code>The SELECT permission was denied on the column</code>: akun yang menjalankan langkah itu tidak diberi izin kolom yang dibacanya. Dugaan pertama yang layak dicek: ada yang baru memasang CLS.</p>" },
        ] },
        `<p>Perbaikannya lalu jelas: beri akun itu izin kolom yang memang dibutuhkan, atau hapus kolom itu dari query kalau tidak dibutuhkan. Mengangkat akun itu menjadi Admin memang membuat errornya hilang, tetapi sekaligus membuka hal lain yang tidak perlu.</p>
<aside class="kerja"><p>Di laporan insiden, tulis tiga hal: aktivitas yang gagal, pesan errornya apa adanya, dan apa yang kamu ubah. Orang berikutnya yang kena error sama akan mencarinya dengan teks pesan itu.</p></aside>`,
        `<h3>Pukul 08:00: semuanya melambat</h3>
<p>Belum sempat minum kopi, tim penjualan menulis:</p>
<blockquote class="tiket" lang="en"><b>Sales team, email</b><p>Every morning around eight, reports are slow and some requests are rejected across the whole capacity. Where can we see what is using it up?</p></blockquote>
<p>Kata penentunya <i>whole capacity</i> dan <i>rejected</i>. Ini bukan satu query yang lambat. Tenaga komputasi yang dipakai bersama sedang kehabisan jatah.</p>
<p>Daya kapasitas Fabric diukur dalam <b>capacity unit</b> (CU): F4 punya 4, F64 punya 64. Kalau operasi memakai lebih banyak CU-detik (CU dikali lamanya) daripada yang diizinkan, Fabric memperlambat atau menolaknya. Itu disebut <b>throttling</b>. Sebelum sampai ke sana Fabric melakukan <i>smoothing</i>: pemakaian satu operasi dirata-ratakan ke waktu sesudahnya, sehingga lonjakan pendek tidak langsung kena hukuman.</p>
<div class="tw"><table class="t"><tr><th>Pertanyaanmu</th><th>Lihat di</th><th>Isinya</th></tr>
<tr><td>Kapasitasnya habis? Sejak kapan?</td><td><b>Capacity Metrics app</b></td><td>Pemakaian CU dan kejadian throttling, tampilan 14 hari</td></tr>
<tr><td>Query warehouse mana yang lama?</td><td><b>Query insights</b></td><td>View di skema <code>queryinsights</code>, misalnya <code>exec_requests_history</code> dan <code>long_running_queries</code>, riwayat 30 hari</td></tr>
<tr><td>Job mana yang jalan dan gagal?</td><td>Monitor hub</td><td>Riwayat run per item</td></tr></table></div>
<h3>Sesudah tahu pelakunya</h3>
<div class="tw"><table class="t"><tr><th>Yang lambat</th><th>Perbaikan dasar</th></tr>
<tr><td>Tabel lakehouse</td><td>Menu Maintenance di Lakehouse explorer: memadatkan berkas kecil, V-Order (susunan berkas yang mempercepat pembacaan), dan VACUUM (menghapus berkas lama, batas bawaannya 7 hari)</td></tr>
<tr><td>Warehouse</td><td>Jangan banyak INSERT, UPDATE, atau DELETE kecil. Muat per kelompok besar dengan COPY INTO atau CTAS (CREATE TABLE AS SELECT). Pakai <code>varchar(n)</code>, bukan <code>char(n)</code>, kecuali panjangnya memang tetap. Hindari <code>SELECT *</code>. Statistik dan pemadatan data berjalan otomatis</td></tr>
<tr><td>Pipeline</td><td>Di copy activity: pengaturan <i>Degree of copy parallelism</i> (jumlah salinan paralel) dan <i>Intelligent throughput optimization</i></td></tr>
<tr><td>Spark</td><td>Starter pool supaya sesi cepat mulai, <i>high concurrency</i> supaya beberapa notebook (bawaannya sampai lima) berbagi satu sesi, dan <i>native execution engine</i> (mesin yang mempercepat query Spark tanpa mengubah kodenya), dinyalakan di environment, di tab Acceleration</td></tr></table></div>`,
      ],
      cek: {
        q: "Hanya satu laporan yang lambat, dan hanya sejak query-nya diubah. Kapasitas terlihat longgar. Ke mana kamu melihat lebih dulu?",
        opsi: [
          { t: "Capacity Metrics app, lalu membeli kapasitas yang lebih besar", kenapa: "Kapasitasnya longgar, jadi menambahnya membayar lebih tanpa menyentuh penyebabnya." },
          { t: "Query insights, untuk melihat riwayat query itu", benar: true, kenapa: "Masalahnya di satu query. Query insights mencatat riwayat query warehouse, termasuk yang lama." },
          { t: "Git integration, untuk mematikan laporannya", kenapa: "Git integration mencatat versi item. Ia tidak mengukur kinerja query." },
        ],
      },
      latihan: ["cloud-05-08", "cloud-05-07"],
    },
    {
      title: "Jumat sore: bisakah kamu lulus DP-700?",
      isi: [
        `<p>Data engineer senior melihat seminggumu dan bertanya, "Kenapa tidak sekalian ambil ujiannya?" Yang dimaksud <b>DP-700</b>, ujian Microsoft untuk sertifikasi <i>Fabric Data Engineer Associate</i>. Isinya ditentukan <b>study guide</b> (panduan belajar resmi) di learn.microsoft.com. Tiga domain (kelompok keterampilan) bobotnya sama, dan minggu ini kamu sudah menyentuh ketiganya:</p>
<div class="tw"><table class="t"><tr><th>Domain</th><th>Bobot</th><th>Kejadian minggu ini</th></tr>
<tr><td>Implement and manage an analytics solution</td><td>30–35%</td><td>Akses, pengaturan workspace, jalur dev ke prod, orkestrasi (mengatur urutan dan jadwal)</td></tr>
<tr><td>Ingest and transform data</td><td>30–35%</td><td>Penuh atau bertahap, pilihan alat. Termasuk data <i>batch</i> (sekumpulan sekaligus) dan yang datang terus-menerus, dengan eventstream, Spark structured streaming (fitur Spark untuk mengolah data begitu datang), KQL, dan <i>windowing function</i> (perhitungan per jendela waktu)</td></tr>
<tr><td>Monitor and optimize an analytics solution</td><td>30–35%</td><td>Pipeline gagal dan laporan lambat</td></tr></table></div>
<p>Nilai lulus minimal 700, waktunya 100 menit, dan kandidat diharapkan mahir SQL, PySpark, serta KQL. Kebanyakan soal tentang fitur yang sudah <i>general availability</i> (rilis resmi), tetapi fitur preview yang sering dipakai bisa muncul. Angka di sini dibaca dari study guide pada 27 November 2026 (pembaruan halamannya 5 November 2026). Buka lagi halamannya sebelum ujian, karena Microsoft bisa mengubahnya.</p>
<h3>Cara belajar dari sumber resmi</h3>
<ol><li><b>Practice assessment</b> (ujian latihan) gratis dan boleh diulang, untuk mencari domain terlemahmu. Versi baru ada di AI Skills Navigator (perlu masuk akun, <code>aka.ms/DP700-PA</code>). Versi lama di Microsoft Learn (<code>aka.ms/DP700-LearnPA</code>) tidak diperbarui lagi. Soalnya berbeda dengan soal ujian.</li>
<li><b>Learning path</b> (rangkaian modul gratis) dari kursus DP-700T00: <i>Ingest data with Microsoft Fabric</i>, <i>Implement a Lakehouse with Microsoft Fabric</i>, <i>Implement Real-Time Intelligence with Microsoft Fabric</i>, <i>Implement a data warehouse with Microsoft Fabric</i>, dan <i>Manage a Microsoft Fabric environment</i>.</li>
<li><b>Trial Fabric</b> untuk praktik: gratis 60 hari, kapasitas F4 atau F64, OneLake sampai 1 TB. Mulai dari foto profil di app.fabric.microsoft.com, lalu Start trial. Admin organisasi bisa mematikannya, dan jumlah trial per organisasi dibatasi.</li>
<li><b>Exam sandbox</b> (<code>aka.ms/examdemo</code>) untuk mencoba tampilan ujian, lalu ulangi practice assessment.</li></ol>`,
      ],
      cek: {
        q: "Kamu lancar memuat data tetapi belum pernah membuka alat pemantauan. Waktu belajarmu terbatas. Apa yang masuk akal?",
        opsi: [
          { t: "Lewati pemantauan, karena bobotnya paling kecil", kenapa: "Ketiga domain sama-sama 30–35%. Melewati satu berarti melepas sekitar sepertiga ujian." },
          { t: "Kerjakan practice assessment, lalu utamakan domain pemantauan", benar: true, kenapa: "Hasil latihan memberi bukti di mana lemahnya, dan domain itu bobotnya sebesar yang lain." },
          { t: "Hafalkan soal practice assessment sampai nilainya penuh", kenapa: "Soal ujian berbeda dengan soal latihan, jadi hafalan tidak terbawa." },
        ],
      },
      latihan: ["cloud-05-01"],
    },
  ],
  tsql: [
    { pg: "alter table latihan.pesanan_wilayah enable row level security;\ncreate policy hanya_sumatera on latihan.pesanan_wilayah\n  for select to analis_sumatera using (island = 'Sumatera');", tsql: "CREATE FUNCTION Security.fn_wilayah(@island AS varchar(50))\n    RETURNS TABLE\nWITH SCHEMABINDING\nAS\n    RETURN SELECT 1 AS hasil\n    WHERE @island = 'Sumatera' AND USER_NAME() = 'analis@tokokita.id';\nGO\nCREATE SECURITY POLICY FilterWilayah\nADD FILTER PREDICATE Security.fn_wilayah(island)\nON latihan.pesanan_wilayah\nWITH (STATE = ON);", note: "Di Fabric Warehouse, syaratnya ditulis sebagai fungsi yang mengembalikan satu baris kalau baris data boleh dilihat. USER_NAME() memberi nama pengguna yang sedang query. Kebijakan berlaku juga untuk dbo; di PostgreSQL, superuser selalu melewati RLS, dan pemilik tabel juga melewatinya kecuali dipaksa dengan FORCE ROW LEVEL SECURITY. Untuk mengubah fungsinya, kebijakan harus di-DROP dulu." },
    { pg: "grant select (customer_id, full_name, segment) on app.customers to tim_cs;", tsql: "GRANT SELECT ON app.customers(customer_id, full_name, segment) TO [cs@tokokita.id];", note: "Letak daftar kolom berbeda: PostgreSQL menulisnya setelah SELECT, T-SQL setelah nama tabel. Di Fabric hanya autentikasi Microsoft Entra yang didukung." },
    { pg: "select left(email, 1) || 'XXX@XXXX.com' as email_samaran\nfrom app.customers;", tsql: "ALTER TABLE app.customers\nALTER COLUMN email ADD MASKED WITH (FUNCTION = 'email()');", note: "Dokumentasi ALTER TABLE PostgreSQL 18 tidak memuat klausa MASKED WITH, jadi di PostgreSQL penyamaran ditiru dengan ekspresi di query atau view. Di Fabric, mask dipasang di kolom dan berlaku otomatis untuk pengguna tanpa izin UNMASK." },
    { pg: "insert into ... on conflict (order_id) do update set ...", tsql: "MERGE dw.fact_order AS t\nUSING stg.orders AS s ON t.order_id = s.order_id\nWHEN MATCHED THEN UPDATE SET ...\nWHEN NOT MATCHED THEN INSERT ...;", note: "Menurut halaman T-SQL surface area, MERGE di Fabric Warehouse sudah rilis resmi. Hindari memuat baris satu per satu dengan INSERT tunggal." },
  ],
  summary: [
    "Study guide DP-700: tiga domain, masing-masing 30–35%: Implement and manage an analytics solution, Ingest and transform data, Monitor and optimize an analytics solution.",
    "Peran workspace (Admin, Member, Contributor, Viewer) berlaku untuk semua item; izin item lewat Share untuk satu item saja.",
    "RLS membatasi baris, CLS membatasi kolom, object-level security memakai GRANT/DENY/REVOKE, OneLake security mengatur tabel dan folder lakehouse. DDM hanya menyamarkan tampilan dan bisa ditebak.",
    "Git integration mencatat versi definisi item; deployment pipeline memindahkan item dari Development ke Test ke Production.",
    "Copy job incremental copy = watermark atau CDC, dengan cara tulis append, merge, overwrite, atau SCD tipe 2.",
    "Pipeline mengatur urutan dan jadwal; notebook untuk logika PySpark; Dataflow Gen2 untuk Power Query tanpa kode; T-SQL untuk warehouse.",
    "Monitor hub untuk riwayat run, Capacity Metrics app untuk CU dan throttling, query insights untuk riwayat query warehouse.",
    "Belajar dari sumber resmi: learning path DP-700T00, practice assessment gratis, exam sandbox, dan trial Fabric 60 hari.",
  ],
  drills,
};
