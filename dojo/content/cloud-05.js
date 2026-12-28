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
  minutes: 120,
  goals: [
    "Menyebut tiga domain ujian DP-700 beserta bobotnya, persis seperti di study guide resmi.",
    "Memilih alat pengatur akses yang tepat: peran workspace, izin item, row-level security, column-level security, dynamic data masking, dan sensitivity label.",
    "Membedakan Git integration dan deployment pipeline untuk mengelola perubahan dari pengembangan sampai produksi.",
    "Memilih antara pipeline, copy job, Dataflow Gen2, notebook, dan T-SQL untuk memuat dan mengubah data, termasuk pola load bertahap dengan watermark.",
    "Membuat satu pipeline untuk banyak tabel dengan parameter, dan memilih antara jadwal dan pemicu peristiwa.",
    "Memilih alat untuk data yang datang terus-menerus: Eventstream, Spark Structured Streaming, eventhouse, atau Activator.",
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
    { term: "smoothing", def: "Cara Fabric membagi rata pemakaian satu pekerjaan berat ke waktu sesudahnya, supaya lonjakan pendek tidak langsung ditolak." },
    { term: "ekspresi dinamis", def: "Rumus di pipeline Fabric yang diawali @ dan dihitung saat pipeline berjalan, misalnya untuk mengambil nama tabel dari parameter." },
    { term: "activator", def: "Item Fabric yang mengawasi data atau peristiwa, lalu mengirim pesan atau menjalankan sesuatu saat syaratnya terpenuhi." },
    { term: "checkpoint", def: "Folder tempat program streaming mencatat sampai mana ia sudah membaca, supaya bisa melanjutkan sesudah mati." },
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
<aside class="jebak"><p><b>DDM bukan kunci.</b> Orang yang boleh query bisa menebak nilai asli dengan WHERE berulang, misalnya mencoba rentang gaji. Untuk benar-benar menutup, pakai CLS atau RLS.</p></aside>`,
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
      title: "Tabel mana yang rahasia, dan mana yang boleh dipercaya?",
      topik: "Sensitivity label dan endorsement",
      isi: [
        `<p>Izin sudah rapi. Lalu datang dua pertanyaan yang tidak terjawab oleh izin. Tim legal: "Dari mana orang tahu bahwa lakehouse pelanggan ini berisi data pribadi, seperti nama, email, dan nomor telepon?" Analis baru: "Ada tiga tabel bernama produk. Yang mana yang resmi?"</p>
<p>Pertanyaan tim legal dijawab dengan <b>sensitivity label</b>, tanda kerahasiaan yang ditempel ke item, misalnya Umum, Internal, atau Rahasia. Daftar labelnya dibuat organisasi di Microsoft Purview Information Protection, lalu kamu memasangnya dari judul item atau dari pengaturannya. Syaratnya kamu punya lisensi (hak pakai berbayar per orang) Power BI Pro atau Premium Per User, dan izin Edit pada item. Label yang tidak bisa dipilih berarti kamu belum diberi izin memakainya.</p>
<p>Labelnya juga menurun. Kalau lakehouse berlabel Rahasia dipakai sebuah semantic model, model itu bisa ikut berlabel Rahasia, supaya tandanya tidak hilang di tengah jalan. Ini disebut <i>downstream inheritance</i> (pewarisan ke hilir). Dari item Fabric ke item Power BI pewarisan ini didukung, tetapi dari item Power BI ke item Fabric tidak.</p>
<p>Pertanyaan analis baru dijawab dengan <b>endorsement</b>, lencana mutu di item. Ada tiga, dan bedanya terletak pada siapa yang boleh memasangnya:</p>
<div class="tw"><table class="t"><tr><th>Lencana</th><th>Artinya</th><th>Yang boleh memasang</th></tr>
<tr><td><i>Promoted</i></td><td>Pembuatnya merasa item ini layak dipakai orang lain</td><td>Pemilik item dan siapa pun yang punya izin tulis</td></tr>
<tr><td><i>Certified</i></td><td>Sudah diperiksa dan memenuhi standar organisasi</td><td>Hanya peninjau yang ditunjuk Fabric admin</td></tr>
<tr><td><i>Master data</i></td><td>Data acuan satu-satunya, misalnya daftar kode produk</td><td>Hanya orang yang ditunjuk Fabric admin</td></tr></table></div>
<p>Jadi tabel produk yang resmi diberi lencana Master data, dan lakehouse pelanggan diberi label Rahasia. Label dan lencana memberi tahu orang. Yang membuka dan menutup akses tetap peran, izin item, RLS, dan CLS.</p>`,
      ],
      cek: {
        q: "Kamu ingin memasang lencana Certified di laporan buatanmu sendiri, tetapi pilihannya tidak bisa diklik. Kenapa?",
        opsi: [
          { t: "Certified hanya dipasang peninjau yang ditunjuk", benar: true, kenapa: "Fabric admin menentukan siapa peninjaunya. Kamu bisa memasang Promoted sendiri, lalu meminta sertifikasi lewat prosedur organisasimu." },
          { t: "Laporannya harus diberi sensitivity label dulu", kenapa: "Label dan lencana diatur terpisah. Yang satu soal kerahasiaan, yang lain soal mutu." },
          { t: "Lencana hanya bisa dipasang di lakehouse", kenapa: "Laporan juga bisa diberi lencana. Yang membatasi adalah siapa yang boleh memasangnya." },
        ],
      },
      latihan: ["cloud-05-21"],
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
<p>Untuk warehouse ada jalan tambahan yang disebut <b><i>database project</i></b>: tabel, view, dan prosedur disimpan sebagai berkas <code>.sql</code> dalam proyek <code>.sqlproj</code> di Visual Studio Code. Proyek itu di-<i>build</i> (diperiksa dan dirakit menjadi berkas <code>.dacpac</code>), lalu di-<i>publish</i>, dan alatnya membuat skrip yang menyamakan warehouse dengan proyek. Untuk warehouse Fabric fitur ini masih <i>preview</i> (masa uji coba).</p>`,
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
      title: "Workspace Test baru dibuat. Apa yang harus diatur dulu?",
      topik: "Workspace settings: Spark, domain, OneLake, dan data workflow",
      isi: [
        `<p>Workspace Test tadi masih kosong. Rekanmu mencoba notebook pertamanya dan bertanya: "Kenapa di sini mulainya tiga menit, padahal di Development cuma beberapa detik?" Jawabannya ada di <b>Workspace settings</b>, halaman pengaturan yang berlaku untuk semua isi satu workspace. Ada empat kelompok yang disebut study guide DP-700.</p>
<h3>Spark: mesin untuk notebook</h3>
<p>Kumpulan mesin Spark yang siap menjalankan notebook disebut <i>pool</i>. Workspace baru memakai <i>starter pool</i>, yang mesinnya sudah menyala, sehingga sesi mulai sekitar 5–10 detik. Ukurannya terbatas. Kalau butuh mesin yang lebih besar, buat <i>custom pool</i>: ukurannya kamu tentukan, tetapi mesinnya baru dinyalakan saat diminta, sekitar 3 menit. Itulah yang terjadi di workspace Test: orang yang membuatnya sudah mengganti pool bawaan dengan custom pool.</p>
<p>Di halaman yang sama ada <i>environment</i> bawaan (versi Spark dan pustaka yang dipasang untuk semua notebook), mode <i>high concurrency</i> (beberapa notebook berbagi satu sesi), dan batas waktu sesi menganggur, bawaannya 20 menit. Hanya Admin workspace yang bisa mengubahnya.</p>
<h3>Tiga pengaturan lain</h3>
<div class="tw"><table class="t"><tr><th>Pengaturan</th><th>Gunanya</th><th>Yang perlu diingat</th></tr>
<tr><td>Domain</td><td>Mengelompokkan workspace menurut bagian bisnis, misalnya Keuangan, supaya orang mudah mencari data</td><td>Domain dibuat Fabric admin. Admin workspace yang diberi peran <i>domain contributor</i> boleh memasukkan workspace-nya. Hak akses tidak berubah</td></tr>
<tr><td>OneLake</td><td>Misalnya <i>cache</i> (salinan sementara) untuk shortcut ke Amazon S3 atau Google Cloud Storage, supaya berkas yang sering dibaca tidak diambil ulang dari luar</td><td>Salinannya disimpan 1–28 hari</td></tr>
<tr><td>Data workflow</td><td>Mesin untuk Apache Airflow, alat pengatur jadwal dari <a href="#pipe-03">bab Airflow</a></td><td>Starter pool mati sendiri setelah 20 menit menganggur, cocok untuk pengembangan. Custom pool selalu menyala, untuk produksi</td></tr></table></div>`,
      ],
      cek: {
        q: "Workspace penjualan dimasukkan ke domain Penjualan. Siapa saja yang sekarang bisa membuka isinya?",
        opsi: [
          { t: "Sama seperti sebelumnya", benar: true, kenapa: "Domain hanya mengelompokkan. Akses tetap ditentukan peran workspace dan izin item." },
          { t: "Semua orang di bagian Penjualan", kenapa: "Domain tidak memberi akses. Orang tetap harus diberi peran atau izin item." },
          { t: "Hanya Fabric admin", kenapa: "Memasukkan workspace ke domain tidak mencabut akses siapa pun." },
        ],
      },
      latihan: ["cloud-05-22"],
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
      title: "Data sudah tersalin. Siapa yang mengolahnya?",
      topik: "Pipeline, Dataflow Gen2, notebook, dan T-SQL",
      isi: [
        `<p>Data pesanan sudah tersalin. Masih ada yang harus membersihkannya dan menyusun tabel laporan, dengan urutan yang benar. Fabric punya beberapa alat yang mirip, jadi pilih dari kebutuhannya:</p>
<div class="tw"><table class="t"><tr><th>Kebutuhan</th><th>Pilihan</th><th>Kenapa</th></tr>
<tr><td>Mengatur urutan beberapa langkah</td><td><b>Pipeline</b></td><td>Merangkai aktivitas seperti Copy data, Notebook, dan Dataflow dengan sedikit atau tanpa kode</td></tr>
<tr><td>Menyalin antar penyimpanan dengan perubahan ringan</td><td>Copy activity di pipeline</td><td>Jadi bagian dari urutan itu</td></tr>
<tr><td>Membersihkan data tanpa kode</td><td><b>Dataflow Gen2</b></td><td>Power Query Online (penyunting yang sama gayanya dengan Power Query di Excel), 300+ fungsi</td></tr>
<tr><td>Data besar, logika rumit</td><td>Notebook PySpark atau Spark SQL</td><td>Kode penuh. Satu notebook bisa memanggil yang lain dengan <code>notebookutils.notebook.run()</code>, atau beberapa sekaligus dengan <code>runMultiple()</code></td></tr>
<tr><td>Memuat dan mengubah di warehouse</td><td>T-SQL</td><td><code>COPY INTO</code> untuk berkas (paling cepat menurut dokumentasi), <code>INSERT ... SELECT</code> dan <code>CREATE TABLE AS SELECT</code> dari warehouse atau lakehouse di workspace yang sama, serta <code>MERGE</code> (sudah rilis resmi)</td></tr></table></div>
<p>Tempat menyimpannya tetap seperti di bab Fabric sebelumnya: lakehouse untuk data apa pun dengan Spark, warehouse untuk star schema dan T-SQL, eventhouse untuk peristiwa yang datang terus-menerus.</p>
<p>Contoh susunan untuk TokoKita: pipeline bernama Muat malam menjalankan Copy activity untuk pesanan yang berubah, lalu notebook yang membersihkannya dan menulis tabel fakta, lalu aktivitas <i>Semantic model refresh</i> yang memperbarui model yang dibaca laporan. Setiap langkah baru jalan kalau langkah sebelumnya berhasil.</p>`,
      ],
      cek: {
        q: "Setiap malam: salin pesanan, lalu jalankan notebook transformasi, dan kirim kabar kalau gagal. Alat apa yang menjadi pengatur urutannya?",
        opsi: [
          { t: "Pipeline", benar: true, kenapa: "Pipeline merangkai aktivitas salin dan notebook, bisa dijadwalkan, dan bisa mengirim email saat gagal." },
          { t: "Deployment pipeline", kenapa: "Itu untuk memindahkan item antar workspace, bukan untuk menjalankan pekerjaan data tiap malam." },
          { t: "Dataflow Gen2", kenapa: "Dataflow mengubah data. Ia cocok sebagai salah satu langkah, bukan pengatur seluruh urutan." },
        ],
      },
      latihan: ["cloud-05-04", "cloud-05-24"],
    },
    {
      title: "Dua puluh tabel. Dua puluh pipeline?",
      topik: "Jadwal, pemicu peristiwa, parameter, dan ekspresi dinamis",
      isi: [
        `<p>Pipeline untuk pesanan sudah jalan. Sekarang tim gudang minta sembilan belas tabel lain disalin dengan cara yang sama. Menyalin pipeline-nya sembilan belas kali berarti sembilan belas tempat yang harus diperbaiki saat ada perubahan.</p>
<p>Buat satu pipeline yang nama tabelnya bisa diganti. Nilai yang dikirim dari luar ini disebut <b>parameter</b>. Di dalam pipeline, nilainya dipanggil dengan <b>ekspresi dinamis</b>, yaitu rumus yang diawali <code>@</code> dan dihitung saat pipeline berjalan:</p>
<div class="tw"><table class="t"><tr><th>Ekspresi</th><th>Hasilnya</th></tr>
<tr><td><code>@pipeline().parameters.nama_tabel</code></td><td>Isi parameter <code>nama_tabel</code>, misalnya <code>orders</code></td></tr>
<tr><td><code>@utcNow()</code></td><td>Waktu sekarang sebagai teks, menurut jam UTC</td></tr>
<tr><td><code>@concat('raw/', pipeline().parameters.nama_tabel, '.csv')</code></td><td>Teks yang disambung, misalnya <code>raw/orders.csv</code></td></tr></table></div>
<p>Untuk kedua puluh tabelnya, pakai aktivitas <b>ForEach</b>: ia menerima sebuah daftar, lalu menjalankan isi yang sama untuk setiap barang di daftar itu. Bawaannya beberapa barang dikerjakan bersamaan. Batasi jumlahnya dengan <i>Batch count</i>, atau nyalakan <i>Sequential</i> supaya satu per satu.</p>
<p>Notebook juga bisa menerima parameter. Tandai satu sel dengan <i>Toggle parameter cell</i>, lalu pipeline mengisinya lewat <b>Base parameters</b> di aktivitas Notebook.</p>
<h3>Kapan pipeline-nya jalan?</h3>
<p>Ada tiga cara. Manual, saat kamu menekan Run. Menurut <b>jadwal</b>: wajib ada tanggal mulai dan selesai, frekuensi, dan zona waktu, dengan paling banyak 20 jadwal per pipeline. Atau oleh <b>pemicu peristiwa</b>, misalnya saat sebuah berkas tiba di OneLake atau Azure Blob Storage. Pemicu dibuat dengan tombol Trigger dan memakai Activator, pendeteksi peristiwa di Fabric.</p>
<aside class="jebak"><p><b>utcNow() bukan jam Jakarta.</b> UTC tertinggal 7 jam dari WIB. Pipeline yang jalan pukul 05.00 WIB tanggal 31 masih membaca tanggal 30. Kalau nama berkas harus mengikuti tanggal Jakarta, ubah dulu zonanya: <code>@convertFromUtc(utcNow(), 'SE Asia Standard Time', 'yyyy-MM-dd')</code>. SE Asia Standard Time adalah nama zona UTC+7 di Windows.</p></aside>`,
      ],
      cek: {
        q: "Pemasok mengirim berkas kapan saja, kadang tiga kali sehari, kadang tidak sama sekali. Pipeline harus jalan begitu berkasnya tiba. Pakai apa?",
        opsi: [
          { t: "Jadwal setiap lima menit sepanjang hari", kenapa: "Bisa, tetapi hampir semua jalannya sia-sia dan tetap memakai kapasitas. Berkas juga menunggu sampai lima menit." },
          { t: "Pemicu peristiwa saat berkas dibuat", benar: true, kenapa: "Pipeline baru jalan kalau ada berkas, dan langsung jalan begitu berkasnya tiba." },
          { t: "Parameter berisi jam kedatangan berkas", kenapa: "Parameter mengisi nilai di dalam pipeline. Ia tidak menjalankan pipeline." },
        ],
      },
      latihan: ["cloud-05-05", "cloud-05-23"],
    },
    {
      title: "Klik pelanggan tidak menunggu malam",
      topik: "Eventstream, Spark Structured Streaming, dan jendela waktu",
      isi: [
        `<p>Setiap kali pengunjung mengeklik sesuatu di aplikasi TokoKita, satu catatan baru lahir. Tim aplikasi ingin tahu dalam hitungan menit kalau tombol bayar berhenti dipakai orang. Pipeline malam terlalu lambat untuk itu.</p>
<p>Data yang datang terus seperti ini tidak punya akhir, jadi tidak ada saat yang tepat untuk menghitung "semuanya". Jalan keluarnya: potong waktunya menjadi jendela yang sama lebar, lalu hitung setiap jendela begitu selesai. Jendela yang berjejer tanpa tumpang tindih disebut <i>tumbling window</i>, seperti di <a href="#adv-01">bab streaming</a>. Dengan data yang sudah tersimpan, hitungannya sama dengan ini:</p>`,
        { sql: "select date_trunc('hour', event_ts) as jam, count(*) as kejadian\nfrom raw.web_events\nwhere event_ts >= '2025-10-30 08:00' and event_ts < '2025-10-30 14:00'\ngroup by 1\norder by 1;", note: "Enam jendela, masing-masing satu jam. Pukul 10.00 dan 11.00 hanya ada 5 dan 3 kejadian, sedangkan empat jam lainnya 20 sampai 23. Itu belum tentu gangguan: tanggal 29 Oktober pukul 16.00 juga hanya ada 2. Bedanya, dengan hitungan per jam tim aplikasi bisa memeriksanya pukul 11.00, begitu jendela pukul 10.00 ditutup, bukan besok pagi." },
        `<p>Di Fabric ada beberapa alat yang bekerja pada data seperti ini:</p>
<div class="tw"><table class="t"><tr><th>Alat</th><th>Cara kerjanya</th><th>Pakai saat</th></tr>
<tr><td><b>Eventstream</b></td><td>Menerima peristiwa (misalnya dari Azure Event Hubs atau Apache Kafka), menyaring atau menjumlahnya per jendela waktu lewat kotak yang disambung, lalu mengirimnya ke tujuan</td><td>Mengalirkan data tanpa menulis kode</td></tr>
<tr><td><b>Spark Structured Streaming</b></td><td>Kode PySpark yang membaca aliran dengan <code>readStream</code> dan menulis tabel Delta dengan <code>writeStream</code></td><td>Logikanya rumit, atau timmu sudah memakai Spark</td></tr>
<tr><td><b>Eventhouse</b></td><td>Menyimpan peristiwa menurut waktu datangnya, lalu ditanya dengan KQL</td><td>Orang ingin bertanya macam-macam ke data yang baru masuk</td></tr>
<tr><td><b>Activator</b></td><td>Mengawasi nilainya, lalu mengirim pesan atau menjalankan sesuatu saat syaratnya terpenuhi</td><td>Harus ada yang diberi tahu</td></tr></table></div>
<p>Alat-alat ini sering dipakai bersama. Eventstream menerima klik, mengirimnya ke eventhouse untuk ditanya dan ke lakehouse untuk disimpan lama, sementara Activator mengawasi jumlah pembayaran.</p>
<p>Untuk Structured Streaming ada satu setelan yang wajib: <code>checkpointLocation</code>, folder tempat Spark mencatat sudah sampai mana ia membaca. Dengan catatan itu, program yang mati bisa melanjutkan, bukan mengulang dari awal:</p>
<pre>(events.writeStream
    .format("delta")
    .outputMode("append")
    .option("checkpointLocation", "Files/checkpoints/web-events")
    .toTable("web_events_mentah"))</pre>
<p>Setiap program punya folder catatannya sendiri. Dua program yang berbagi satu folder akan saling merusak catatan.</p>`,
      ],
      cek: {
        q: "Tim aplikasi ingin menerima pesan saat tidak ada satu pun pembayaran selama satu jam. Alat mana yang mengirim pesannya?",
        opsi: [
          { t: "Eventhouse", kenapa: "Eventhouse menyimpan datanya dan menjawab pertanyaan. Harus ada orang atau alat lain yang bertanya." },
          { t: "Activator", benar: true, kenapa: "Activator punya syarat bernama <i>No presence of data</i> (tidak ada data) dengan lama waktu yang kamu pilih, lalu mengirim pesan saat syarat itu terpenuhi." },
          { t: "Dataflow Gen2", kenapa: "Dataflow Gen2 mengolah sekumpulan data saat dijalankan. Ia tidak mengawasi aliran." },
        ],
      },
      latihan: ["cloud-05-25", "cloud-05-26"],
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
      title: "Kamis pagi: pipeline-nya gagal. Di mana putusnya?",
      topik: "Monitor hub dan membaca pesan error",
      isi: [
        `<p>Kamis pagi ada email: pipeline terjadwal gagal. Email pemberitahuan gagal ini baru dikirim kalau kamu menyalakannya di menu Schedule milik pipeline itu. Jangan langsung menjalankan ulang. Cari dulu di mana putusnya.</p>`,
        { judul: "Menelusuri satu kegagalan", langkah: [
          { t: "<p>Buka <b>Monitor hub</b>, satu tempat berisi riwayat <i>job run</i> (setiap kali sebuah item dijalankan), peringatan, dan pemakaian kapasitas. Yang tampil hanya item yang boleh kamu buka. Waktu bab ini ditulis, versi baru Monitor hub masih berlabel preview (belum rilis resmi).</p>" },
          { t: "<p>Buka run yang gagal lewat tab <b>Output</b> di pipeline atau <b>View run history</b>. Setiap aktivitas punya status, pesan error, serta masukan dan keluarannya.</p>" },
          { t: "<p>Cari aktivitas <b>pertama</b> yang gagal. Yang sesudahnya sering hanya ikut gagal atau tidak jalan.</p>" },
          { t: "<p>Baca pesan aslinya. Misalnya Msg 230, <code>The SELECT permission was denied on the column</code>: akun yang menjalankan langkah itu tidak diberi izin kolom yang dibacanya. Dugaan pertama yang layak dicek: ada yang baru memasang CLS.</p>" },
        ] },
        `<p>Perbaikannya lalu jelas: beri akun itu izin kolom yang memang dibutuhkan, atau hapus kolom itu dari query kalau tidak dibutuhkan. Mengangkat akun itu menjadi Admin memang membuat errornya hilang, tetapi sekaligus membuka hal lain yang tidak perlu.</p>
<aside class="kerja"><p>Di catatan gangguan, tulis tiga hal: aktivitas yang gagal, pesan errornya apa adanya, dan apa yang kamu ubah. Orang berikutnya yang kena error sama akan mencarinya dengan teks pesan itu.</p></aside>`,
      ],
      cek: {
        q: "Lima aktivitas berurutan. Yang kedua berstatus Failed, yang ketiga sampai kelima tidak jalan. Pesan error mana yang dibaca lebih dulu?",
        opsi: [
          { t: "Milik aktivitas kelima, karena paling akhir", kenapa: "Aktivitas kelima tidak pernah jalan, jadi ia tidak punya pesan error sendiri." },
          { t: "Milik aktivitas kedua", benar: true, kenapa: "Di sanalah rangkaiannya putus. Yang sesudahnya hanya ikut berhenti." },
          { t: "Tidak perlu, langsung jalankan ulang semuanya", kenapa: "Kalau sebabnya izin atau data yang salah, putaran berikutnya gagal di tempat yang sama." },
        ],
      },
      latihan: ["cloud-05-32"],
    },
    {
      title: "Setiap pukul delapan semua laporan melambat",
      topik: "Capacity unit, smoothing, throttling, dan Capacity Metrics app",
      isi: [
        `<p>Pipeline-nya sudah beres. Belum sempat minum kopi, tim penjualan menulis:</p>
<blockquote class="tiket" lang="en"><b>Sales team, email</b><p>Every morning around eight, reports are slow and some requests are rejected across the whole capacity. Where can we see what is using it up?</p></blockquote>
<p>Kata penentunya <i>whole capacity</i> dan <i>rejected</i>. Ini bukan satu query yang lambat. Tenaga komputasi yang dipakai bersama sedang kehabisan jatah.</p>
<p>Daya kapasitas Fabric diukur dalam <b>capacity unit</b> (CU): F4 punya 4, F64 punya 64. Pemakaian dihitung dalam CU-detik, yaitu CU dikali lamanya. Kapasitas F4 menyediakan 4 × 60 = 240 CU-detik setiap menit.</p>
<p>Satu pekerjaan berat bisa memakai lebih dari jatah semenit. Fabric tidak langsung menolaknya. Pemakaiannya dibagi rata ke waktu sesudahnya, dan ini disebut <i>smoothing</i>. Ibaratnya kamu berutang jatah ke menit-menit berikutnya. Yang menentukan hukumannya adalah sejauh mana jatah ke depan sudah terpakai:</p>
<div class="tw"><table class="t"><tr><th>Jatah ke depan yang sudah habis</th><th>Yang dirasakan orang</th></tr>
<tr><td>Sampai 10 menit</td><td>Tidak terasa apa-apa</td></tr>
<tr><td>Lebih dari 10 menit sampai 60 menit</td><td>Permintaan interaktif, seperti membuka laporan, ditunda 20 detik</td></tr>
<tr><td>Lebih dari 60 menit sampai 24 jam</td><td>Permintaan interaktif ditolak. Pekerjaan latar, seperti pipeline terjadwal, masih jalan</td></tr>
<tr><td>Lebih dari 24 jam</td><td>Semua permintaan ditolak</td></tr></table></div>
<p>Memperlambat dan menolak seperti ini disebut <b>throttling</b>. Jadi <i>some requests are rejected</i> di email tadi berarti jatah lebih dari satu jam ke depan sudah habis. Kemungkinan besar ada pekerjaan berat yang berjalan sebelum pukul delapan.</p>
<p>Tempat melihat pelakunya bergantung pada pertanyaanmu:</p>
<div class="tw"><table class="t"><tr><th>Pertanyaanmu</th><th>Lihat di</th><th>Isinya</th></tr>
<tr><td>Kapasitasnya habis? Sejak kapan? Item mana yang paling banyak memakai?</td><td><b>Capacity Metrics app</b></td><td>Pemakaian CU dan kejadian throttling, tampilan 14 hari</td></tr>
<tr><td>Query warehouse mana yang lama?</td><td><b>Query insights</b></td><td>View di skema <code>queryinsights</code>, misalnya <code>exec_requests_history</code> dan <code>long_running_queries</code>, riwayat 30 hari</td></tr>
<tr><td>Job mana yang jalan dan gagal?</td><td>Monitor hub</td><td>Riwayat run per item</td></tr></table></div>`,
      ],
      cek: {
        q: "Hanya satu laporan yang lambat, dan hanya sejak query-nya diubah. Kapasitas terlihat longgar. Ke mana kamu melihat lebih dulu?",
        opsi: [
          { t: "Capacity Metrics app, lalu membeli kapasitas yang lebih besar", kenapa: "Kapasitasnya longgar, jadi menambahnya membayar lebih tanpa menyentuh penyebabnya." },
          { t: "Query insights, untuk melihat riwayat query itu", benar: true, kenapa: "Masalahnya di satu query. Query insights mencatat riwayat query warehouse, termasuk yang lama." },
          { t: "Git integration, untuk mematikan laporannya", kenapa: "Git integration mencatat versi item. Ia tidak mengukur kinerja query." },
        ],
      },
      latihan: ["cloud-05-08", "cloud-05-27"],
    },
    {
      title: "Pelakunya ketemu. Sekarang diapakan?",
      topik: "Optimasi dasar: tabel, warehouse, pipeline, dan Spark",
      isi: [
        `<p>Capacity Metrics menunjuk tiga item: pipeline yang menulis pesanan satu per satu ke warehouse, notebook yang membaca tabel berisi ribuan berkas kecil, dan copy activity yang berjalan dua jam. Menambah kapasitas akan menyembunyikan ketiganya, dan tagihannya naik setiap bulan. Perbaiki dulu cara kerjanya.</p>
<div class="tw"><table class="t"><tr><th>Yang lambat</th><th>Perbaikan dasar</th></tr>
<tr><td>Tabel lakehouse</td><td>Buka menu Maintenance di Lakehouse explorer. Isinya memadatkan berkas kecil, V-Order (susunan berkas yang mempercepat pembacaan), dan VACUUM (menghapus berkas lama yang tidak dipakai, batas bawaannya 7 hari)</td></tr>
<tr><td>Warehouse</td><td>Jangan banyak INSERT, UPDATE, atau DELETE kecil. Muat per kelompok besar dengan COPY INTO atau CTAS (CREATE TABLE AS SELECT). Pakai <code>varchar(n)</code>, bukan <code>char(n)</code>, kecuali panjangnya memang tetap. Hindari <code>SELECT *</code>. Statistik dan pemadatan data berjalan otomatis</td></tr>
<tr><td>Pipeline</td><td>Di copy activity, atur <i>Degree of copy parallelism</i> (jumlah salinan yang berjalan bersamaan) dan <i>Intelligent throughput optimization</i> (tenaga yang diberikan untuk satu copy activity)</td></tr>
<tr><td>Spark</td><td>Starter pool supaya sesi cepat mulai, <i>high concurrency</i> supaya beberapa notebook (bawaannya sampai lima) berbagi satu sesi, dan <i>native execution engine</i> (mesin yang mempercepat query Spark tanpa mengubah kodenya), dinyalakan di environment, di tab Acceleration</td></tr></table></div>
<p>Untuk tiga item tadi: penulisan satu per satu diganti COPY INTO, tabel berkas kecil dipadatkan, dan copy activity diberi salinan paralel lebih banyak. Kalau sesudah itu pukul delapan masih penuh, geser pekerjaan berat ke jam yang sepi. Menambah ukuran kapasitas adalah pilihan terakhir, dan sekarang kamu punya angka untuk membuktikan perlunya.</p>
<aside class="kerja"><p>Ubah satu hal, ukur, baru ubah yang berikutnya. Kalau tiga perbaikan dipasang sekaligus dan laporannya cepat, kamu tidak tahu mana yang bekerja, dan mana yang boleh dicabut.</p></aside>`,
      ],
      cek: {
        q: "Tabel lakehouse diisi setiap lima menit selama sebulan. Membacanya makin lama makin lambat, padahal barisnya tidak seberapa. Apa yang dicoba dulu?",
        opsi: [
          { t: "Membeli kapasitas dua kali lebih besar", kenapa: "Mesinnya jadi lebih kuat, tetapi tetap harus membuka ribuan berkas kecil. Bulan depan lambat lagi." },
          { t: "Memadatkan berkas kecilnya lewat Maintenance", benar: true, kenapa: "Setiap pengisian menambah berkas. Membuka ribuan berkas kecil lebih lama daripada membuka beberapa berkas besar." },
          { t: "Mengganti semua kolom varchar menjadi char", kenapa: "Itu nasihat untuk warehouse, dan arahnya terbalik: varchar yang dianjurkan." },
        ],
      },
      latihan: ["cloud-05-07", "cloud-05-28"],
    },
    {
      title: "Jumat sore: bisakah kamu lulus DP-700?",
      isi: [
        `<p>Data engineer senior melihat seminggumu dan bertanya, "Kenapa tidak sekalian ambil ujiannya?" Yang dimaksud <b>DP-700</b>, ujian Microsoft untuk sertifikasi <i>Fabric Data Engineer Associate</i>. Isinya ditentukan <b>study guide</b> (panduan belajar resmi) di learn.microsoft.com. Tiga domain (kelompok keterampilan) bobotnya sama, dan minggu ini kamu sudah menyentuh ketiganya. Bab ini hanya peta singkatnya. Setiap butir study guide dibahas satu per satu, lengkap dengan soal latihannya, di <a href="#fabric-00">bagian Fabric untuk DP-700</a> yang terbit bertahap di kursus ini.</p>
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
  perintah: [
    { kelompok: "Akses di Fabric Warehouse (T-SQL)", bentuk: "GRANT SELECT ON skema.tabel(kolom1, kolom2) TO [pengguna@domain]", arti: "Column-level security: orang itu hanya boleh membaca kolom yang disebut.", lain: true },
    { bentuk: "CREATE FUNCTION skema.fn(@nilai AS varchar(50)) RETURNS TABLE WITH SCHEMABINDING AS RETURN SELECT 1 AS hasil WHERE syarat", arti: "Fungsi yang mengembalikan satu baris kalau baris data boleh dilihat. Dipakai row-level security.", lain: true },
    { bentuk: "CREATE SECURITY POLICY nama ADD FILTER PREDICATE skema.fn(kolom) ON skema.tabel WITH (STATE = ON)", arti: "Memasang fungsi itu sebagai penyaring baris di sebuah tabel.", lain: true },
    { bentuk: "ALTER TABLE skema.tabel ALTER COLUMN kolom ADD MASKED WITH (FUNCTION = 'email()')", arti: "Dynamic data masking. Fungsi lain: default(), random(awal, akhir), partial(awal, 'teks', akhir).", lain: true },
    { bentuk: "GRANT UNMASK TO [pengguna@domain]", arti: "Mengizinkan orang itu melihat nilai asli di kolom yang disamarkan.", lain: true },
    { kelompok: "Row-level security di PostgreSQL", bentuk: "create policy nama on tabel for select to peran using (syarat)", arti: "Aturan baris mana yang boleh dibaca sebuah peran." },
    { bentuk: "alter table tabel enable row level security", arti: "Menyalakan aturan itu. Tanpa ini, policy tidak berlaku." },
    { bentuk: "set role peran", arti: "Menjalankan perintah berikutnya sebagai peran itu, untuk menguji aturannya." },
    { kelompok: "Ekspresi pipeline Fabric", bentuk: "@pipeline().parameters.nama", arti: "Isi sebuah parameter pipeline.", lain: true },
    { bentuk: "@activity('Nama aktivitas').output.value", arti: "Keluaran aktivitas sebelumnya, misalnya daftar untuk ForEach.", lain: true },
    { bentuk: "@concat('teks', ekspresi, 'teks')", arti: "Menyambung teks.", lain: true },
    { bentuk: "@formatDateTime(utcNow(), 'yyyy-MM-dd')", arti: "Tanggal sekarang menurut jam UTC, dalam bentuk yang ditentukan.", lain: true },
    { bentuk: "@convertFromUtc(utcNow(), 'SE Asia Standard Time', 'yyyy-MM-dd')", arti: "Tanggal sekarang menurut jam Jakarta (UTC+7).", lain: true },
    { kelompok: "KQL di eventhouse", bentuk: "tabel | where kolom == \"nilai\"", arti: "Menyaring baris.", lain: true },
    { bentuk: "| where waktu > ago(1d)", arti: "Hanya kejadian 24 jam terakhir. Satuan lain: 5m, 1h.", lain: true },
    { bentuk: "| project kolom1, kolom2", arti: "Memilih kolom.", lain: true },
    { bentuk: "| extend kolom_baru = hitungan", arti: "Menambah kolom hitungan.", lain: true },
    { bentuk: "| summarize jumlah = count() by kolom, bin(waktu, 1h)", arti: "Mengelompokkan dan menghitung, juga per jendela waktu.", lain: true },
    { bentuk: "| top 10 by kolom desc", arti: "Sepuluh baris dengan nilai terbesar.", lain: true },
    { bentuk: "count_distinct(kolom) / dcount(kolom)", arti: "Jumlah nilai berbeda: yang pertama persis, yang kedua perkiraan yang lebih cepat.", lain: true },
    { kelompok: "Spark Structured Streaming", bentuk: "spark.readStream.format(\"delta\").table(\"nama\")", arti: "Membaca tabel sebagai aliran.", lain: true },
    { bentuk: "df.writeStream.format(\"delta\").outputMode(\"append\").option(\"checkpointLocation\", \"Files/…\").toTable(\"nama\")", arti: "Menulis aliran ke tabel Delta. Folder checkpoint harus berbeda untuk setiap program.", lain: true },
    { bentuk: ".trigger(availableNow=True)", arti: "Mengolah semua yang sudah ada, lalu berhenti. Cocok untuk dijadwalkan.", lain: true },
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
    "Sensitivity label menandai kerahasiaan, endorsement menandai mutu. Keduanya memberi tahu orang, tidak membuka atau menutup akses.",
    "Satu pipeline bisa melayani banyak tabel lewat parameter dan ForEach. Ia jalan manual, menurut jadwal, atau karena peristiwa. <code>utcNow()</code> memakai jam UTC.",
    "Data yang datang terus dihitung per jendela waktu. Eventstream tanpa kode, Structured Streaming dengan PySpark dan checkpoint, eventhouse untuk ditanya, Activator untuk memberi tahu.",
    "Throttling mengikuti jatah ke depan yang sudah habis: lebih dari 10 menit ditunda, lebih dari 60 menit yang interaktif ditolak, lebih dari 24 jam semuanya ditolak.",
    "Monitor hub untuk riwayat run, Capacity Metrics app untuk CU dan throttling, query insights untuk riwayat query warehouse.",
    "Belajar dari sumber resmi: learning path DP-700T00, practice assessment gratis, exam sandbox, dan trial Fabric 60 hari.",
  ],
  drills,
};
