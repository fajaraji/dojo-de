// Bagian 6, bab 5: Fabric untuk DP-700 (tiket C05, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Disusun mengikuti study guide resmi DP-700 (diambil 27 Nov 2026). Setiap klaim tentang Fabric dicek ke learn.microsoft.com;
// catatan sumber: docs/riset/2026-11-27-sumber-cloud-05.md. Angka TokoKita dihitung dengan tools/query.mjs.

// Tabel latihan untuk keamanan baris: satu baris per pesanan, dengan pulau tempat tinggal pelanggan saat ini.
const WILAYAH = `create schema latihan;
create table latihan.pesanan_wilayah as
select o.order_id, ci.island, o.status, o.order_ts
from app.orders as o
join app.customers as cu on cu.customer_id = o.customer_id
join app.cities as ci on ci.city_id = cu.city_id;`;

const RLS_SUMATERA = `${WILAYAH}
create role analis_sumatera;
grant usage on schema latihan to analis_sumatera;
grant select on latihan.pesanan_wilayah to analis_sumatera;
create policy hanya_sumatera on latihan.pesanan_wilayah
  for select to analis_sumatera
  using (island = 'Sumatera');`;

const WATERMARK = `create schema etl;
create table etl.load_watermark (table_name text primary key, last_loaded_at timestamp not null);
insert into etl.load_watermark values ('dw.fact_order', timestamp '2025-11-03 00:00:00');`;

export default {
  id: "cloud-05",
  part: "cloud",
  title: "Fabric untuk DP-700: ingest, transformasi, keamanan, monitoring",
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
      title: "Peta ujian DP-700",
      html: `<p><b>DP-700</b> adalah ujian Microsoft untuk sertifikasi <i>Fabric Data Engineer Associate</i>. Isinya ditentukan oleh <b><i>study guide</i></b> (panduan belajar resmi) di learn.microsoft.com, dan bab ini mengikuti urutannya.</p>
<p>Study guide mencantumkan tiga domain (kelompok keterampilan) dengan bobot yang sama:</p>
<ul><li><b>Implement and manage an analytics solution (30–35%)</b>: pengaturan workspace, pengelolaan perubahan, keamanan, dan orkestrasi.</li>
<li><b>Ingest and transform data (30–35%)</b>: pola memuat data, memuat dan mengubah data <i>batch</i> (sekumpulan data sekaligus), dan data yang datang terus-menerus.</li>
<li><b>Monitor and optimize an analytics solution (30–35%)</b>: memantau item, menemukan dan memperbaiki error, dan mempercepat kinerja.</li></ul>
<p>Badan halaman study guide (dibaca 27 November 2026) tidak menulis tanggal "berlaku sejak". Data halamannya mencatat pembaruan terakhir 5 November 2026, dan halaman sertifikasinya menulis <i>Last Updated</i> 19 Oktober 2026. Periksa lagi sebelum ujian.</p>
<p>Nilai lulus minimal 700 dan waktu ujian 100 menit. Kandidat diharapkan mahir dengan SQL, PySpark, dan KQL. Kebanyakan soal membahas fitur yang sudah <i>general availability</i> (rilis resmi), tetapi fitur <i>preview</i> (masa uji coba) yang sering dipakai bisa muncul.</p>`,
      examples: [],
    },
    {
      title: "Pengaturan workspace",
      html: `<p>Study guide menyebut empat kelompok pengaturan workspace. Semuanya ada di menu <b>Workspace settings</b>:</p>
<ul><li><b>Spark</b> (menu Data Engineering/Science): <i>pool</i> bawaan (kumpulan mesin Spark). <i>Starter pool</i> sudah menyala sehingga sesi mulai sekitar 5–10 detik; <i>custom pool</i> bisa diatur ukuran dan jumlah mesinnya, tetapi mulainya sekitar 3 menit. Di sini juga ada <i>environment</i> bawaan (versi Spark dan pustaka), mode <i>high concurrency</i>, dan batas waktu sesi (bawaannya 20 menit). Hanya Admin workspace yang bisa mengubah pengaturan Spark.</li>
<li><b>Domain</b>: <i>domain</i> mengelompokkan workspace menurut bagian bisnis, misalnya Keuangan. Fabric admin membuat domain; Admin workspace yang menjadi <i>domain contributor</i> bisa memasukkan workspace-nya. Domain tidak mengubah hak akses.</li>
<li><b>OneLake</b>: tab OneLake, misalnya untuk menyalakan <i>cache</i> (salinan sementara) shortcut ke Amazon S3, Google Cloud Storage, dan sejenisnya, dengan masa simpan 1–28 hari.</li>
<li><b>Data workflow</b> (Apache Airflow Runtime Settings): starter pool Airflow mati sendiri setelah 20 menit tanpa aktivitas dan disarankan untuk pengembangan; custom pool selalu menyala dan disarankan untuk produksi.</li></ul>`,
      examples: [],
    },
    {
      title: "Mengelola perubahan: Git integration dan deployment pipeline",
      html: `<p>Dua alat yang sering tertukar:</p>
<ul><li><b>Git integration</b> menghubungkan satu workspace ke satu branch repo Git di Azure DevOps, GitHub, atau GitHub Enterprise (yang berbasis cloud saja). Definisi item seperti notebook, pipeline, lakehouse, warehouse, dan Dataflow Gen2 bisa di-commit dan diambil kembali. Yang tercatat adalah definisinya, bukan isi data. Hanya Admin workspace yang bisa menghubungkan workspace ke repo.</li>
<li><b>Deployment pipeline</b> menyalin item dari satu tahap ke tahap berikutnya. Bawaannya tiga tahap (Development, Test, Production) dan bisa diatur 2–10 tahap; setiap tahap adalah satu workspace. Item yang <i>paired</i> (dipasangkan) di tahap tujuan ditimpa; item yang tidak dipasangkan dibuat sebagai salinan baru.</li></ul>
<p>Pola umumnya: workspace Development terhubung ke Git, perubahan ditinjau lewat pull request, lalu dipindahkan ke Test dan Production dengan deployment pipeline.</p>
<p>Study guide juga menyebut <b><i>database project</i></b>: skema warehouse (tabel, view, prosedur) disimpan sebagai berkas <code>.sql</code> dalam proyek <code>.sqlproj</code> di Visual Studio Code, di-<i>build</i> (diperiksa dan dirakit menjadi berkas <code>.dacpac</code>), lalu di-<i>publish</i> ke warehouse. Saat publish, alat itu membuat skrip yang menyamakan warehouse dengan proyek. Untuk warehouse Fabric, fitur ini masih preview.</p>`,
      examples: [],
    },
    {
      title: "Akses: peran workspace dan izin item",
      html: `<p>Lapisan pertama keamanan Fabric adalah <b>peran workspace</b>. Ada empat:</p>
<ul><li><b>Admin</b>: semua hak, termasuk menghapus workspace, menambah atau mengeluarkan orang, dan menghubungkan workspace ke Git.</li>
<li><b>Member</b>: membuat dan mengubah item, serta menambah orang dengan peran Member atau lebih rendah.</li>
<li><b>Contributor</b>: membuat, mengubah, dan menjalankan item seperti notebook dan pipeline.</li>
<li><b>Viewer</b>: membaca isi item. Viewer bisa membaca data lakehouse dan warehouse lewat T-SQL, tetapi tidak lewat Spark atau OneLake API.</li></ul>
<p>Kalau seseorang hanya butuh satu item, pakai <b>izin item</b> lewat tombol <b>Share</b>. Izin Read selalu diberikan saat berbagi. Izin tambahannya bergantung pada jenis item, misalnya <i>Read all with SQL analytics endpoint</i> (membaca data lewat T-SQL), <i>Read all with Apache Spark</i> (membaca lewat Spark dan OneLake), <i>Build</i> (membuat laporan dari semantic model), dan <i>Share</i> (meneruskan akses).</p>
<p>Prinsipnya <i>least privilege</i> (hak paling kecil yang cukup): analis yang hanya membaca cukup diberi Viewer atau izin item.</p>`,
      examples: [],
    },
    {
      title: "Row-level security",
      html: `<p><b>Row-level security</b> (RLS) membatasi baris yang boleh dibaca seseorang. Aturannya disimpan di database, jadi berlaku dari aplikasi mana pun, termasuk Power BI.</p>
<p>Di Fabric Warehouse dan SQL analytics endpoint, RLS dibuat dengan fungsi yang mengembalikan satu baris kalau baris data boleh dilihat, lalu <code>CREATE SECURITY POLICY</code> yang memasangnya sebagai <i>filter predicate</i> (syarat penyaring). Kodenya ada di bagian SQL Server. Baris yang tersaring hilang diam-diam dari SELECT, UPDATE, dan DELETE. Kebijakan ini juga berlaku untuk pemilik database.</p>
<p>PostgreSQL punya fitur yang sama. Contoh di bawah memakai tabel <code>latihan.pesanan_wilayah</code> (satu baris per pesanan, dengan pulau tempat tinggal pelanggan saat ini) yang dibuat di <i>setup</i>, beserta:</p>
<ul><li><code>CREATE ROLE analis_sumatera</code>: membuat <i>role</i> (akun database) untuk analis wilayah Sumatera.</li>
<li><code>GRANT</code>: memberi izin memakai skema dan membaca tabel.</li>
<li><code>CREATE POLICY ... USING (island = 'Sumatera')</code>: aturan baris untuk role itu.</li>
<li><code>ALTER TABLE ... ENABLE ROW LEVEL SECURITY</code>: menyalakan RLS di tabel. Tanpa perintah ini, policy tidak berlaku.</li></ul>
<p><code>SET ROLE</code> menjalankan sisa query sebagai role itu. Ini perlu karena akun latihan adalah <i>superuser</i> (akun dengan semua hak), yang selalu melewati RLS. Hasilnya hanya Sumatera: 1.624 dari 12.007 pesanan.</p>`,
      examples: [
        { setup: `${RLS_SUMATERA}\nalter table latihan.pesanan_wilayah enable row level security;`, sql: "set role analis_sumatera;\n\nselect island, count(*) as pesanan\nfrom latihan.pesanan_wilayah\ngroup by island;", note: "Query tidak menulis WHERE apa pun, tetapi hanya baris Sumatera yang kembali. Penyaringnya dipasang oleh policy, bukan oleh query." },
      ],
    },
    {
      title: "Kolom, objek, file, dan penyamaran data",
      html: `<p>Selain baris, study guide menyebut tiga lapisan lain:</p>
<ul><li><b>Column-level security</b> (CLS): <code>GRANT SELECT ON tabel(kolom1, kolom2) TO [pengguna]</code>. Query yang menyebut kolom lain ditolak. Di contoh PostgreSQL di bawah, tim layanan pelanggan hanya boleh membaca tiga kolom <code>app.customers</code>; <code>select email</code> ditolak dengan <code>permission denied for table customers</code>.</li>
<li><b>Object-level security</b>: <code>GRANT</code>, <code>DENY</code>, dan <code>REVOKE</code> pada tabel, view, atau skema. Di Fabric Warehouse, <code>CREATE USER</code> tidak bisa dijalankan; pengguna database dibuat otomatis saat GRANT atau DENY.</li>
<li><b>File-level</b>: OneLake security membuat role berisi tabel atau folder lakehouse dengan izin Read atau ReadWrite. Izin di folder berlaku ke isinya. Admin, Member, dan Contributor tetap punya akses lewat hak tulis mereka.</li></ul>
<p><b>Dynamic data masking</b> (DDM) menyamarkan kolom di hasil query tanpa mengubah data tersimpan. Ada empat fungsi: <code>default()</code> (samaran penuh), <code>email()</code> (bentuk <code>aXXX@XXXX.com</code>), <code>random()</code> (angka acak untuk kolom angka), dan <code>partial()</code> (awalan dan akhiran tetap terlihat).</p>
<ul><li>Admin, Member, dan Contributor workspace punya izin CONTROL, jadi melihat data asli. Pengguna lain butuh izin <code>UNMASK</code>.</li>
<li>Dokumentasi memperingatkan bahwa DDM bisa ditebak dengan WHERE berulang, misalnya mencari rentang gaji. DDM mencegah data terlihat tidak sengaja, bukan pengganti RLS dan CLS.</li></ul>`,
      examples: [
        { setup: "create role tim_cs;\ngrant usage on schema app to tim_cs;\ngrant select (customer_id, full_name, segment) on app.customers to tim_cs;", sql: "set role tim_cs;\n\nselect customer_id, full_name, segment\nfrom app.customers\norder by customer_id\nlimit 3;", note: "Tiga kolom yang diizinkan bisa dibaca. Ganti salah satunya dengan email dan jalankan lagi: query ditolak." },
      ],
    },
    {
      title: "Sensitivity label dan endorsement",
      html: `<p><b>Sensitivity label</b> berasal dari Microsoft Purview Information Protection. Label dipasang lewat menu di judul item atau di pengaturan item. Syaratnya lisensi Power BI Pro atau Premium Per User dan izin Edit pada item. Label yang tidak bisa dipilih berarti kamu belum diberi izin memakainya.</p>
<p><b>Endorsement</b> menandai mutu item dengan lencana:</p>
<ul><li><b>Promoted</b>: pembuat menganggap item siap dipakai ulang. Siapa pun yang punya izin tulis bisa memasangnya.</li>
<li><b>Certified</b>: peninjau yang ditunjuk Fabric admin menyatakan item memenuhi standar organisasi.</li>
<li><b>Master data</b>: item berisi data inti yang dijadikan acuan, misalnya daftar produk. Hanya pengguna yang ditunjuk Fabric admin yang bisa memasangnya.</li></ul>`,
      examples: [],
    },
    {
      title: "Orkestrasi: pipeline, notebook, jadwal, dan pemicu",
      html: `<p>Study guide meminta kamu bisa memilih antara pipeline dan notebook:</p>
<ul><li><b>Pipeline</b> merangkai aktivitas dengan sedikit atau tanpa kode, misalnya Copy data, Notebook, dan Dataflow. Cocok sebagai pengatur urutan.</li>
<li><b>Notebook</b> berisi kode PySpark atau Spark SQL. Cocok untuk transformasi rumit. Satu notebook bisa menjalankan notebook lain dengan <code>notebookutils.notebook.run()</code>, atau beberapa sekaligus dengan <code>runMultiple()</code>.</li></ul>
<p>Pipeline bisa dijalankan dengan tiga cara: manual, <b>jadwal</b> (tanggal mulai dan selesai wajib diisi, plus frekuensi dan zona waktu, sampai 20 jadwal per pipeline), dan <b>pemicu peristiwa</b>, misalnya saat berkas baru tiba di OneLake atau Azure Blob Storage. Pemicu dibuat lewat tombol Trigger dan memakai Activator (pendeteksi peristiwa Fabric).</p>
<p><b>Parameter</b> mengirim nilai dari luar ke pipeline, misalnya nama tabel. <b>Ekspresi dinamis</b> dihitung saat pipeline berjalan dan diawali <code>@</code>, misalnya <code>@pipeline().parameters.nama_tabel</code> atau <code>@utcNow()</code> (waktu sekarang sebagai teks). Notebook menerima parameter lewat sel yang ditandai <i>Toggle parameter cell</i>; aktivitas Notebook di pipeline mengisinya lewat <b>Base parameters</b>.</p>
<pre>@concat('raw/orders/', formatDateTime(utcNow(), 'yyyy-MM-dd'), '.csv')</pre>`,
      examples: [],
    },
    {
      title: "Memuat data: penuh, bertahap, dan alat yang dipilih",
      html: `<p>Load penuh dan load bertahap dengan watermark sudah dibahas di bab load bertahap. Di Fabric, polanya sama; yang berbeda alatnya:</p>
<ul><li><b>Copy activity</b> di pipeline: menyalin data antar penyimpanan dengan transformasi ringan.</li>
<li><b>Copy job</b>: menyalin tanpa membuat pipeline. Mode <i>full copy</i> menyalin semua data setiap kali jalan. Mode <i>incremental copy</i> menyalin semuanya di putaran pertama, lalu hanya data baru atau berubah, berdasarkan kolom watermark (tanggal-waktu, tanggal, bilangan bulat, ROWVERSION) atau CDC (pencatatan perubahan di database sumber). Cara menulis ke tujuan: <i>append</i> (tambah, bawaan), <i>merge</i> (perbarui berdasarkan kolom kunci), <i>overwrite</i> (timpa), atau SCD tipe 2.</li>
<li><b>Dataflow Gen2</b>: Power Query Online (penyunting transformasi tanpa kode) dengan 300+ fungsi.</li>
<li><b>Notebook</b>: PySpark untuk data besar dan logika rumit.</li>
<li><b>T-SQL di Warehouse</b>: <code>COPY INTO</code> untuk memuat berkas (paling cepat menurut dokumentasi), serta <code>INSERT ... SELECT</code> dan <code>CREATE TABLE AS SELECT</code> dari warehouse atau lakehouse lain di workspace yang sama. <code>MERGE</code> sudah rilis resmi.</li></ul>
<p>Pilihan penyimpanan: <b>lakehouse</b> untuk data apa pun dengan Spark; <b>warehouse</b> untuk star schema dan T-SQL; <b>eventhouse</b> untuk peristiwa yang datang terus-menerus.</p>
<p>Contoh di bawah meniru satu putaran incremental copy dengan watermark <code>updated_at</code> 3 November 2025 pukul 00:00 dan cara tulis merge: dari 203 baris terbaca, 21 diperbarui dan 182 ditambahkan.</p>`,
      examples: [
        { setup: WATERMARK, sql: "select case when o.order_id is null then 'tambah' else 'perbarui' end as aksi_merge,\n       count(*) as baris\nfrom raw.orders_batch2 as b\nleft join app.orders as o on o.order_id = b.order_id\nwhere b.updated_at >= (select last_loaded_at from etl.load_watermark\n                       where table_name = 'dw.fact_order')\ngroup by 1\norder by 1;", note: "app.orders berperan sebagai tabel tujuan. Merge memakai order_id sebagai kolom kunci: nomor yang sudah ada diperbarui, nomor baru ditambahkan." },
      ],
    },
    {
      title: "Data yang datang terus-menerus, sekilas",
      html: `<p>Sebagian data datang per peristiwa, misalnya klik di aplikasi TokoKita:</p>
<ul><li><b>Eventstream</b> menerima peristiwa (misalnya dari Azure Event Hubs atau Apache Kafka), mengubahnya tanpa kode (menyaring, menjumlah dalam jendela waktu), lalu mengirimnya ke eventhouse, lakehouse, atau Activator.</li>
<li><b>Eventhouse</b> adalah database untuk peristiwa berbasis waktu seperti log dan telemetri, yang di-query dengan <b>KQL</b>.</li></ul>
<p>Query KQL hanya membaca. Langkahnya dirangkai dengan tanda pipa <code>|</code>, seperti pipa di PowerShell. <code>summarize</code> mirip GROUP BY, dan <code>bin()</code> membulatkan waktu ke bawah ke kelipatan tertentu. Query di bawah (tidak bisa dijalankan di sini) menghitung aktivitas per jam:</p>
<pre>web_events
| summarize aktivitas = count() by event_type, jam = bin(event_ts, 1h)</pre>
<p>Study guide juga menyebut Spark structured streaming dan <i>windowing function</i> (penghitungan per jendela waktu).</p>`,
      examples: [],
    },
    {
      title: "Monitoring dan memperbaiki error",
      html: `<ul><li><b>Monitor hub</b>: satu tempat untuk riwayat <i>job run</i> (setiap kali item dijalankan), peringatan, dan pemakaian kapasitas. Kamu hanya melihat item yang boleh kamu buka. Saat dibaca, versi barunya masih berlabel preview.</li>
<li><b>Riwayat pipeline</b>: tab Output atau <i>View run history</i>. Detail run menampilkan status, error, dan input-output setiap aktivitas. Pipeline terjadwal bisa mengirim email saat gagal (menu Schedule).</li>
<li><b>Capacity Metrics app</b>: aplikasi untuk memantau pemakaian <b><i>capacity unit</i></b> (CU, satuan daya komputasi) kapasitas Fabric, dengan tampilan 14 hari. Di sini kamu melihat <b><i>throttling</i></b>, yaitu saat operasi memakai lebih banyak CU-detik daripada yang diizinkan ukuran kapasitas. Fabric lebih dulu melakukan <i>smoothing</i>: pemakaian satu operasi dirata-ratakan ke waktu sesudahnya.</li>
<li><b>Query insights</b> di Warehouse: view di skema <code>queryinsights</code>, misalnya <code>exec_requests_history</code> dan <code>long_running_queries</code>, berisi riwayat query 30 hari.</li></ul>
<p>Saat ada yang gagal, cari aktivitas pertama yang gagal dan baca pesan aslinya. Contohnya, query ke kolom yang dilarang CLS gagal dengan Msg 230 <code>The SELECT permission was denied on the column</code>.</p>`,
      examples: [],
    },
    {
      title: "Optimasi",
      html: `<ul><li><b>Tabel lakehouse</b>: menu Maintenance di Lakehouse explorer menjalankan pemadatan berkas kecil, V-Order, dan VACUUM (menghapus berkas lama; batas bawah bawaannya 7 hari), seperti di bab Delta Lake.</li>
<li><b>Warehouse</b>: hindari banyak INSERT, UPDATE, atau DELETE kecil; muat data per kelompok besar dengan COPY INTO atau CTAS. Pakai <code>varchar(n)</code>, bukan <code>char(n)</code>, kecuali panjangnya memang tetap. Hindari <code>SELECT *</code>. Statistik dan pemadatan data berjalan otomatis.</li>
<li><b>Pipeline</b>: copy activity punya pengaturan <i>Degree of copy parallelism</i> (jumlah salinan paralel) dan <i>Intelligent throughput optimization</i>.</li>
<li><b>Spark</b>: starter pool mempercepat mulai sesi; <i>high concurrency</i> membuat beberapa notebook (bawaannya sampai lima) berbagi satu sesi Spark; <i>native execution engine</i> dinyalakan di environment (Acceleration).</li></ul>
`,
      examples: [],
    },
    {
      title: "Cara belajar resmi",
      html: `<ul><li><b>Learning path</b> (rangkaian modul belajar gratis) dari kursus resmi DP-700T00: <i>Ingest data with Microsoft Fabric</i>, <i>Implement a Lakehouse with Microsoft Fabric</i>, <i>Implement Real-Time Intelligence with Microsoft Fabric</i>, <i>Implement a data warehouse with Microsoft Fabric</i>, dan <i>Manage a Microsoft Fabric environment</i>.</li>
<li><b>Practice assessment</b> (ujian latihan) gratis dan boleh diulang. Versi barunya ada di AI Skills Navigator (perlu masuk akun, tautan <code>aka.ms/DP700-PA</code>); versi lama di Microsoft Learn (<code>aka.ms/DP700-LearnPA</code>) tidak diperbarui lagi. Soalnya berbeda dengan soal ujian.</li>
<li><b>Exam sandbox</b> (<code>aka.ms/examdemo</code>): mencoba tampilan ujian sebelum hari-H.</li>
<li><b>Trial Fabric</b>: gratis 60 hari, kapasitas F4 atau F64, dan OneLake sampai 1 TB. Mulai dari foto profil di app.fabric.microsoft.com, lalu Start trial. Admin organisasi bisa mematikan trial, dan jumlah trial per organisasi dibatasi.</li></ul>
<p>Saran: kerjakan practice assessment dulu untuk mencari domain terlemah, pelajari learning path-nya, praktikkan di trial, lalu ulangi practice assessment.</p>`,
      examples: [],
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
  drills: [
    {
      id: "cloud-05-01", kind: "choice",
      prompt: "Menurut study guide DP-700, bagaimana bobot ketiga domain ujiannya?",
      options: [
        "Ingest and transform data 50%, dua domain lain masing-masing 25%",
        "Ketiga domain masing-masing 30–35%",
        "Implement and manage 40–45%, dua domain lain masing-masing 25–30%",
        "Bobot tidak diumumkan",
      ],
      answer: 1,
      why: "Bagian Skills at a glance di study guide menulis ketiga domain dengan bobot 30–35%. Jadi tidak ada domain yang boleh dilewati.",
      hint: "Baca lagi daftar di bagian Peta ujian DP-700.",
    },
    {
      id: "cloud-05-02", kind: "choice",
      prompt: "Analis keuangan TokoKita perlu membaca tabel di warehouse lewat T-SQL untuk laporan, tanpa mengubah notebook atau pipeline apa pun di workspace. Peran workspace mana yang paling sesuai?",
      options: ["Admin", "Member", "Contributor", "Viewer"],
      answer: 3,
      why: "Viewer bisa terhubung ke warehouse dan membaca datanya lewat T-SQL, tetapi tidak bisa menulis atau menjalankan item. Contributor ke atas memberi hak mengubah yang tidak dibutuhkan, melanggar prinsip hak paling kecil.",
      hint: "Cari peran terendah yang masih bisa membaca data lewat T-SQL.",
    },
    {
      id: "cloud-05-03", kind: "choice",
      prompt: "Tabel pesanan di database sumber TokoKita punya kolom <code>updated_at</code> yang diperbarui setiap kali status berubah. Kamu ingin menyalinnya ke lakehouse setiap jam, tanpa menulis kode dan tanpa menggandakan pesanan yang statusnya berubah. Pilihan mana yang paling tepat?",
      options: [
        "Copy job mode full copy dengan cara tulis append",
        "Copy job mode incremental copy dengan watermark <code>updated_at</code> dan cara tulis merge berkunci <code>order_id</code>",
        "Copy job mode incremental copy dengan watermark <code>order_ts</code> dan cara tulis append",
        "Dataflow Gen2 yang membaca seluruh tabel setiap jam lalu menambahkannya",
      ],
      answer: 1,
      why: "Incremental copy hanya mengambil baris baru atau berubah sejak putaran terakhir. updated_at ikut berubah saat status berubah, sedangkan order_ts tidak. Merge dengan kunci order_id memperbarui pesanan yang sudah ada, sedangkan append akan menambah baris kembar.",
      hint: "Dua keputusan: kolom watermark mana yang berubah saat status berubah, dan cara tulis mana yang tidak menggandakan baris.",
    },
    {
      id: "cloud-05-04", kind: "choice",
      prompt: "Tim pemasaran TokoKita terbiasa dengan Power Query di Excel. Mereka ingin membersihkan data kampanye berukuran kecil sampai sedang lalu menulisnya ke lakehouse, tanpa kode. Alat mana yang paling cocok?",
      options: ["Notebook PySpark", "Dataflow Gen2", "Eventstream", "Database project di Visual Studio Code"],
      answer: 1,
      why: "Dataflow Gen2 memakai Power Query Online tanpa kode dengan 300+ fungsi transformasi, dan bisa menulis ke lakehouse. Notebook butuh kode, eventstream untuk peristiwa yang datang terus-menerus, dan database project untuk skema warehouse.",
      hint: "Alat mana yang memakai tampilan yang sama dengan Power Query?",
    },
    {
      id: "cloud-05-05", kind: "choice",
      prompt: "Pemasok mengunggah berkas harga ke folder OneLake pada waktu yang tidak tentu. Pipeline pemuat harga harus jalan segera setelah berkas tiba. Apa yang dipasang?",
      options: [
        "Jadwal setiap menit sampai tahun 2099",
        "Pemicu peristiwa (event trigger) untuk berkas baru di OneLake",
        "Deployment pipeline",
        "Starter pool Spark",
      ],
      answer: 1,
      why: "Pemicu peristiwa menjalankan pipeline saat peristiwa terjadi, misalnya berkas dibuat di OneLake. Nama berkasnya bisa dibaca di pipeline lewat @pipeline()?.TriggerEvent?.FileName. Jadwal berjalan pada waktu tetap, bukan saat berkas tiba, sehingga bisa jalan tanpa berkas baru atau terlambat setelah berkas tiba.",
      hint: "Ada tiga cara menjalankan pipeline: manual, jadwal, dan satu lagi.",
    },
    {
      id: "cloud-05-06", kind: "choice",
      prompt: "Notebook dan pipeline TokoKita sudah diuji di workspace Development. Sekarang versi itu harus dipindahkan ke workspace Test, lalu ke Production. Alat apa yang dipakai untuk memindahkannya?",
      options: ["Git integration", "Deployment pipeline", "Sensitivity label", "Shortcut OneLake"],
      answer: 1,
      why: "Deployment pipeline menyalin item dari satu tahap (workspace) ke tahap berikutnya. Git integration mencatat versi definisi item di satu workspace yang terhubung ke satu branch; keduanya sering dipakai bersama, tetapi yang memindahkan antartahap adalah deployment pipeline.",
      hint: "Alat mana yang punya tahap Development, Test, dan Production?",
    },
    {
      id: "cloud-05-07", kind: "choice",
      prompt: "Sebuah skrip memuat pesanan ke Fabric Warehouse dengan satu perintah INSERT per pesanan, ribuan kali setiap malam. Prosesnya lambat dan query sesudahnya juga lambat. Perbaikan mana yang sesuai panduan resmi?",
      options: [
        "Tambahkan lebih banyak INSERT paralel, satu baris per perintah",
        "Muat per kelompok besar, misalnya dari berkas dengan COPY INTO atau dari tabel staging dengan INSERT ... SELECT / CTAS",
        "Ganti semua kolom varchar menjadi char",
        "Matikan statistik otomatis",
      ],
      answer: 1,
      why: "Panduan Warehouse meminta menghindari banyak INSERT, UPDATE, dan DELETE kecil karena merusak susunan berkas dan kinerja query. COPY INTO memberi kecepatan muat tertinggi. Panduan yang sama menyarankan varchar daripada char, dan statistik dikelola otomatis.",
      hint: "Masalahnya ada pada banyaknya perintah kecil.",
    },
    {
      id: "cloud-05-08", kind: "choice",
      prompt: "Setiap pukul 08:00 laporan TokoKita terasa lambat dan beberapa operasi ditolak. Kamu curiga kapasitas Fabric kehabisan daya. Di mana kamu memeriksa pemakaian CU dan kejadian throttling kapasitas itu?",
      options: ["Capacity Metrics app", "Query insights", "Lakehouse explorer", "Git integration"],
      answer: 0,
      why: "Capacity Metrics app menampilkan pemakaian CU, tren utilisasi, dan kejadian throttling kapasitas, dengan tampilan 14 hari. Query insights hanya berisi riwayat query di satu warehouse atau SQL analytics endpoint.",
      hint: "Masalahnya di tingkat kapasitas, bukan satu query.",
    },
    {
      id: "cloud-05-09", kind: "sql",
      setup: WATERMARK,
      prompt: "Tabel <code>etl.load_watermark</code> (dibuat otomatis) menyimpan watermark terakhir untuk <code>dw.fact_order</code>. Tiru satu putaran incremental copy: dari <code>raw.orders_batch2</code>, hitung baris yang <code>updated_at</code>-nya tidak lebih awal dari watermark itu, dan watermark baru (nilai <code>updated_at</code> terbesar dari baris yang terbaca). Tampilkan dua kolom: <code>baris_dibaca</code> dan <code>watermark_baru</code>. Ambil watermark dengan subquery, jangan ketik tanggalnya.",
      start: "select count(*) as baris_dibaca,\n       max(updated_at) as watermark_baru\nfrom raw.orders_batch2\nwhere ",
      solution: "select count(*) as baris_dibaca,\n       max(updated_at) as watermark_baru\nfrom raw.orders_batch2\nwhere updated_at >= (select last_loaded_at\n                     from etl.load_watermark\n                     where table_name = 'dw.fact_order');",
      checkNames: true,
      why: "Watermark 3 November 2025 pukul 00:00 meloloskan 203 baris, dan watermark baru menjadi 8 November 2025 pukul 00:02. Syarat >= membaca ulang baris yang waktunya sama dengan watermark; itu aman karena cara tulisnya merge.",
      hint: "Subquery skalar: (select last_loaded_at from etl.load_watermark where table_name = 'dw.fact_order').",
    },
    {
      id: "cloud-05-10", kind: "sql",
      setup: WATERMARK,
      prompt: "Masih dengan watermark yang sama, perkirakan apa yang dilakukan cara tulis merge berkunci <code>order_id</code> kalau tabel tujuannya <code>app.orders</code>. Untuk setiap baris batch2 yang lolos watermark, beri label <code>'perbarui'</code> kalau nomor pesanannya sudah ada di <code>app.orders</code> dan <code>'tambah'</code> kalau belum. Tampilkan <code>aksi</code> dan <code>baris</code> (jumlah baris), urut menurut <code>aksi</code> dari A ke Z.",
      solution: "select case when o.order_id is null then 'tambah' else 'perbarui' end as aksi,\n       count(*) as baris\nfrom raw.orders_batch2 as b\nleft join app.orders as o on o.order_id = b.order_id\nwhere b.updated_at >= (select last_loaded_at from etl.load_watermark\n                       where table_name = 'dw.fact_order')\ngroup by 1\norder by 1;",
      ordered: true,
      why: "21 baris punya nomor yang sudah ada sehingga diperbarui, dan 182 baris adalah pesanan baru sehingga ditambahkan. Dengan append, 21 pesanan itu akan muncul dua kali di tujuan.",
      hint: "LEFT JOIN ke app.orders; kalau o.order_id NULL, pesanannya belum ada.",
    },
    {
      id: "cloud-05-11", kind: "sql",
      prompt: "Tiru hasil fungsi masking <code>email()</code> Fabric untuk lima pelanggan dengan <code>customer_id</code> terkecil: huruf pertama email diikuti teks <code>XXX@XXXX.com</code>. Tampilkan <code>customer_id</code> dan <code>email_samaran</code>, urut menurut <code>customer_id</code>.",
      solution: "select customer_id,\n       left(email, 1) || 'XXX@XXXX.com' as email_samaran\nfrom app.customers\norder by customer_id\nlimit 5;",
      ordered: true, checkNames: true,
      why: "Fungsi email() menampilkan huruf pertama dan akhiran tetap .com, misalnya aXXX@XXXX.com. Bedanya, di Fabric penyamaran dipasang di kolom dan berlaku otomatis, sedangkan di sini kamu menulisnya di query.",
      hint: "LEFT(teks, 1) mengambil huruf pertama, || menyambung teks.",
    },
    {
      id: "cloud-05-12", kind: "sql",
      setup: `${WILAYAH}\ncreate role analis_jawa;\ngrant usage on schema latihan to analis_jawa;\ngrant select on latihan.pesanan_wilayah to analis_jawa;\nalter table latihan.pesanan_wilayah enable row level security;`,
      prompt: "Tabel <code>latihan.pesanan_wilayah</code> dan role <code>analis_jawa</code> sudah dibuat, izin baca sudah diberikan, dan RLS sudah dinyalakan, tetapi belum ada policy. Buat policy untuk SELECT oleh <code>analis_jawa</code> yang hanya meloloskan <code>island = 'Jawa'</code>. Lalu jalankan <code>set role analis_jawa;</code> dan tampilkan <code>island</code> dan <code>pesanan</code> (jumlah baris) per pulau.",
      start: "create policy hanya_jawa on latihan.pesanan_wilayah\n  for select to analis_jawa\n  using ( );\n\nset role analis_jawa;\n\nselect island, count(*) as pesanan\nfrom latihan.pesanan_wilayah\ngroup by island;",
      solution: "create policy hanya_jawa on latihan.pesanan_wilayah\n  for select to analis_jawa\n  using (island = 'Jawa');\n\nset role analis_jawa;\n\nselect island, count(*) as pesanan\nfrom latihan.pesanan_wilayah\ngroup by island;",
      why: "Analis Jawa hanya melihat 8.137 pesanan dari pulau Jawa. Tanpa policy sama sekali, tabel ber-RLS tidak menampilkan baris apa pun untuk role itu, karena PostgreSQL memakai aturan tolak bawaan.",
      hint: "Isi USING dengan syarat yang sama seperti di WHERE.",
    },
    {
      id: "cloud-05-13", kind: "fix",
      setup: RLS_SUMATERA,
      prompt: "Policy <code>hanya_sumatera</code> sudah dibuat di setup, tetapi analis Sumatera masih melihat semua pulau. Perbaiki supaya query di bawah hanya mengembalikan pulau Sumatera. Tampilkan <code>island</code> dan <code>pesanan</code>.",
      start: "set role analis_sumatera;\n\nselect island, count(*) as pesanan\nfrom latihan.pesanan_wilayah\ngroup by island;",
      solution: "alter table latihan.pesanan_wilayah enable row level security;\n\nset role analis_sumatera;\n\nselect island, count(*) as pesanan\nfrom latihan.pesanan_wilayah\ngroup by island;",
      why: "Policy baru berlaku setelah RLS dinyalakan di tabel dengan ALTER TABLE ... ENABLE ROW LEVEL SECURITY. Perintah itu dijalankan sebelum SET ROLE, oleh akun pemilik tabel. Hasilnya satu baris: Sumatera, 1.624 pesanan.",
      hint: "Ada satu perintah ALTER TABLE yang wajib ada selain CREATE POLICY.",
    },
    {
      id: "cloud-05-14", kind: "explain",
      prompt: "Jelaskan dengan kalimatmu sendiri perbedaan row-level security, column-level security, dan dynamic data masking, lalu kenapa dynamic data masking saja tidak cukup untuk melindungi email pelanggan TokoKita.",
      model: "Row-level security menyaring baris: misalnya analis Sumatera hanya melihat pesanan pelanggan Sumatera, dan baris lain hilang diam-diam dari hasil. Column-level security menolak akses ke kolom tertentu: kalau tim layanan pelanggan tidak diberi izin kolom email, query yang menyebut email gagal dengan error izin. Dynamic data masking tidak menolak dan tidak menyaring; ia hanya menampilkan kolom dalam bentuk samaran, misalnya aXXX@XXXX.com, sementara data tersimpan tetap utuh. Karena kolomnya masih bisa dipakai di WHERE, orang yang boleh query bisa menebak isi aslinya dengan syarat berulang, misalnya mencari email yang diawali huruf tertentu dan berakhiran domain tertentu. Selain itu, Admin, Member, dan Contributor workspace tetap melihat data asli. Jadi DDM cocok untuk mencegah data terlihat tidak sengaja, sedangkan perlindungan sungguhan butuh CLS atau RLS dan pemberian hak sekecil mungkin.",
      hint: "Untuk tiap fitur, tanyakan: barisnya hilang, query-nya ditolak, atau hanya tampilannya yang diubah?",
    },
    {
      id: "cloud-05-15", kind: "explain",
      prompt: "Jelaskan dengan kalimatmu sendiri beda Git integration dan deployment pipeline di Fabric, dan bagaimana keduanya dipakai bersama.",
      model: "Git integration menghubungkan satu workspace ke satu branch repo Git, sehingga definisi item seperti notebook, pipeline, dan warehouse tercatat versinya, bisa ditinjau lewat pull request, dan bisa dikembalikan ke versi lama. Datanya sendiri tidak masuk Git. Deployment pipeline memindahkan item antartahap, misalnya dari workspace Development ke Test lalu ke Production, dengan menimpa item yang sudah dipasangkan di tahap tujuan. Polanya: tim bekerja di workspace Development yang terhubung ke Git, perubahan ditinjau dan digabung di repo, lalu deployment pipeline membawa versi yang sudah diuji ke Test dan Production.",
      hint: "Satu alat menjawab \"versi mana dan siapa yang mengubah\", satu lagi menjawab \"bagaimana pindah dari Test ke Production\".",
    },
    {
      id: "cloud-05-16", kind: "choice", level: "wawancara",
      prompt: "Pewawancara bertanya: \"Kolom email di warehouse sudah diberi mask <code>email()</code>. Tetapi kepala tim layanan pelanggan, yang perannya Contributor di workspace, tetap melihat email lengkap. Kenapa, dan apa yang kamu lakukan?\" Jawaban mana yang paling tepat?",
      options: [
        "Mask-nya rusak; hapus lalu pasang ulang.",
        "Admin, Member, dan Contributor punya izin CONTROL di warehouse, sehingga melihat data asli. Kalau ia tidak perlu mengubah item, turunkan ke Viewer atau beri izin item saja, lalu jangan beri UNMASK.",
        "Email hanya bisa disamarkan dengan sensitivity label.",
        "DDM hanya berlaku di lakehouse, bukan warehouse.",
      ],
      answer: 1,
      why: "Dokumentasi DDM Fabric menyebut pengguna di peran Admin, Member, atau Contributor punya CONTROL pada database sehingga melihat data tanpa samaran. Perbaikannya adalah hak paling kecil: peran yang cukup untuk membaca, tanpa UNMASK.",
      hint: "Siapa saja yang menurut dokumentasi melihat data asli secara bawaan?",
    },
    {
      id: "cloud-05-17", kind: "explain", level: "wawancara",
      prompt: "Pewawancara meminta: \"Rancang pemuatan harian pesanan TokoKita dari PostgreSQL ke Fabric, sampai siap dipakai laporan. Sebutkan alat, pola load, keamanan, dan cara kamu tahu kalau ada yang gagal.\"",
      model: "Saya memakai copy job dengan incremental copy dari tabel pesanan ke lakehouse lapisan mentah, dengan watermark updated_at karena kolom itu berubah setiap kali status berubah, dan cara tulis merge berkunci order_id supaya koreksi status tidak menggandakan pesanan. Pipeline harian lalu menjalankan copy job itu, diikuti notebook PySpark atau prosedur T-SQL yang membangun tabel fakta dan dimensi di warehouse. Pipeline dijadwalkan setiap pagi, dengan parameter tanggal untuk backfill dan email pemberitahuan kegagalan. Untuk keamanan, analis mendapat peran Viewer atau izin item saja, RLS membatasi baris per wilayah, CLS atau DDM menutup email dan telepon, dan tabel inti diberi sensitivity label. Definisi item disimpan lewat Git integration dan dipindahkan dari Development ke Production dengan deployment pipeline. Untuk pemantauan, saya memeriksa riwayat run di Monitor hub, pemakaian CU di Capacity Metrics app, dan query lambat lewat query insights. Saya juga menambahkan uji jumlah baris setelah muat, supaya selisih dengan sumber langsung terlihat.",
      hint: "Urutkan jawabanmu: ambil data, ubah data, jadwal, keamanan, perpindahan antartahap, pemantauan.",
    },
  ],
};
