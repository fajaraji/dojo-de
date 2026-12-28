// Bagian 6, bab 2: Microsoft Fabric: OneLake, Lakehouse, Warehouse.
// Fakta Fabric dicek di situs resmi learn.microsoft.com/fabric (27 Nov 2026); sumber per klaim: docs/riset/2026-11-27-sumber-cloud-02.md.
import { drills } from "./soal/cloud-02.js";

export default {
  id: "cloud-02",
  part: "cloud",
  title: "Microsoft Fabric: OneLake, Lakehouse, Warehouse",
  topik: "OneLake, kapasitas, workspace, Lakehouse, Warehouse, Eventhouse, shortcut, mirroring, Direct Lake",
  lead: "TokoKita pindah ke Microsoft Fabric, dan kamu yang menentukan setiap data disimpan di mana. Di akhir bab kamu bisa memilih tempatnya dan menjelaskan alasannya.",
  minutes: 85,
  goals: [
    "Menyebutkan susunan Fabric dari tenant, kapasitas, workspace, sampai item, dan membedakan lisensi dengan kapasitas.",
    "Menjelaskan kenapa satu tabel di OneLake bisa dibaca T-SQL, Spark, dan Power BI tanpa disalin.",
    "Menaruh berkas di folder Files atau Tables, dan tahu mana yang terlihat dari SQL.",
    "Memilih Lakehouse, Warehouse, atau Eventhouse dari satu paragraf kebutuhan.",
    "Membaca query KQL sederhana dan menyebut padanan SQL-nya.",
    "Memilih antara Copy activity, Copy job, Dataflow Gen2, dan notebook untuk memindahkan data.",
    "Memilih antara shortcut dan mirroring untuk data yang ada di luar Fabric.",
    "Memulai trial Fabric gratis dan menjalankan query pertama di sana.",
  ],
  terms: [
    { term: "onelake", def: "Satu data lake logis untuk seluruh organisasi di Microsoft Fabric. Setiap tenant Fabric otomatis punya tepat satu OneLake; semua item Fabric menyimpan datanya di sana, dengan tabel dalam format terbuka Delta Parquet." },
    { term: "lisensi", def: "Izin memakai sebuah perangkat lunak. Di Fabric dan Power BI, izinnya per orang, misalnya Free, Pro, atau Premium Per User. Terpisah dari kapasitas, yaitu tenaga komputasinya." },
    { term: "shortcut", def: "Objek di OneLake yang menunjuk ke lokasi data lain, di dalam OneLake atau di luar (misalnya ADLS Gen2 atau Amazon S3), sehingga data itu bisa dipakai tanpa disalin. Menghapus shortcut tidak menghapus data tujuannya." },
    { term: "microsoft fabric", def: "Platform analitik dari Microsoft yang disediakan sebagai SaaS. Isinya beberapa beban kerja (Data Factory, Data Engineering, Data Warehouse, Real-Time Intelligence, Data Science, Databases, Power BI) yang memakai penyimpanan bersama, OneLake." },
    { term: "saas", def: "Software as a service: perangkat lunak yang dipakai lewat internet sebagai layanan, sedangkan server, penyimpanan, dan pemeliharaannya diurus penyedia." },
    { term: "tenant", def: "Satu organisasi di Microsoft Entra ID, dengan satu domain utama (misalnya domain email perusahaan). Fabric berjalan di dalam tenant; akar OneLake adalah tenant." },
    { term: "kapasitas fabric", def: "Kumpulan sumber daya komputasi Fabric di dalam tenant. Ukurannya dinyatakan dalam capacity unit (CU), misalnya F2 berisi 2 CU dan F64 berisi 64 CU. Setiap workspace yang memakai item Fabric dipasangkan ke satu kapasitas." },
    { term: "workspace", def: "Ruang kerja di Fabric tempat tim membuat dan berbagi item. Akses diatur lewat peran Admin, Member, Contributor, dan Viewer. Di OneLake, workspace tampil seperti folder (container)." },
    { term: "item fabric", def: "Satu objek di dalam workspace, misalnya lakehouse, warehouse, notebook, pipeline, eventhouse, model semantik, atau laporan." },
    { term: "sql analytics endpoint", def: "Permukaan T-SQL yang dibuat otomatis untuk setiap lakehouse (dan beberapa item lain). Bisa menjalankan SELECT serta membuat view, fungsi, dan prosedur, tetapi tidak bisa mengubah data (tanpa INSERT, UPDATE, DELETE)." },
    { term: "warehouse fabric", def: "Gudang data relasional di Fabric yang dikembangkan dengan T-SQL: DDL dan DML penuh serta transaksi ACID lintas tabel. Datanya disimpan sebagai tabel Delta di OneLake." },
    { term: "eventhouse", def: "Item Fabric untuk menyimpan dan menganalisis data peristiwa berbasis waktu, seperti log, telemetri, dan data sensor. Berisi satu atau beberapa database KQL." },
    { term: "delta lake", def: "Lapisan yang mencatat perubahan di atas berkas Parquet sehingga kumpulan berkas berperilaku seperti tabel. Fabric memakainya untuk tabel di lakehouse dan warehouse." },
    { term: "copy job", def: "Item Fabric untuk menyalin data dengan panduan langkah, penuh atau incremental, tanpa membangun pipeline sendiri." },
    { term: "dataflow gen2", def: "Alat Fabric untuk mengambil dan merapikan data tanpa kode, memakai Power Query." },
    { term: "mirroring", def: "Fitur Fabric yang terus-menerus mereplikasi database atau katalog dari luar ke OneLake, sehingga datanya bisa dianalisis di Fabric tanpa membangun pipeline sendiri." },
    { term: "direct lake", def: "Mode penyimpanan tabel di model semantik Power BI yang memuat tabel Delta dari OneLake langsung ke memori. Refresh-nya hanya menyalin metadata (framing), bukan seluruh data." },
  ],
  introduces: [],
  sections: [
    {
      title: "Enam data, satu tempat penyimpanan",
      isi: [
        `<p>Data TokoKita tersebar di mana-mana, dan direktur setuju semuanya dikumpulkan di Microsoft Fabric. Kamu mendapat daftar ini. Kolom terakhirnya masih kosong, dan mengisinya adalah pekerjaanmu di bab ini.</p>
<div class="tw"><table class="t"><tr><th>Data</th><th>Keadaannya sekarang</th><th>Tempatnya di Fabric</th></tr>
<tr><td>Aktivitas pengunjung web dan foto produk</td><td>Berkas mentah, belum rapi</td><td>?</td></tr>
<tr><td>Penjualan dan pelanggan</td><td>Tabel rapi, dikerjakan tim yang memakai T-SQL</td><td>?</td></tr>
<tr><td>Log aplikasi</td><td>Catatan kejadian yang masuk terus-menerus</td><td>?</td></tr>
<tr><td>Pengiriman dari partner logistik</td><td>Berkas di Amazon S3 milik partner</td><td>?</td></tr>
<tr><td>Database pesanan</td><td>Azure SQL Database yang sedang dipakai aplikasi</td><td>?</td></tr>
<tr><td>Laporan penjualan</td><td>Power BI</td><td>?</td></tr></table></div>
<p><b>Microsoft Fabric</b> adalah satu paket alat data yang dibuka lewat browser. Kamu tidak memasang server, karena Microsoft yang mengurusnya (SaaS, seperti di bab konsep cloud). Isinya beberapa alat, yang disebut <i>workload</i>:</p>
<div class="tw"><table class="t"><tr><th>Workload</th><th>Dipakai untuk</th></tr>
<tr><td>Data Factory</td><td>Memasukkan dan menyiapkan data, dengan pipeline dan lebih dari 200 konektor</td></tr>
<tr><td>Data Engineering</td><td>Mengolah data besar dengan Apache Spark di notebook (Spark membagi satu pekerjaan ke banyak komputer)</td></tr>
<tr><td>Data Warehouse</td><td>Gudang data yang dikerjakan dengan T-SQL</td></tr>
<tr><td>Real-Time Intelligence</td><td>Menganalisis data saat data itu datang, misalnya log atau sensor</td></tr>
<tr><td>Power BI</td><td>Laporan</td></tr>
<tr><td>Data Science, Databases</td><td>Model prediksi, dan database untuk aplikasi</td></tr></table></div>
<h3>Tiga tim, satu salinan</h3>
<p>Tabel pesanan dibutuhkan analis (T-SQL), data engineer (Spark), dan pembuat laporan (Power BI). Kalau alatnya terpisah, tabel itu disalin tiga kali. Seminggu kemudian ketiga salinannya berbeda, dan tidak ada yang tahu mana yang benar.</p>
<p>Semua alat Fabric menyimpan data di satu tempat bernama <b>OneLake</b>. Tabelnya disimpan dalam format terbuka, Delta Parquet, yang bisa dibaca semua mesin itu. Jadi tabel yang ditulis analis dengan T-SQL bisa langsung dibuka data engineer di notebook. Tidak ada ekspor, tidak ada salinan kedua.</p>
<p>Mesin T-SQL, Spark, dan Analysis Services (mesin di balik Power BI) sama-sama menyimpan tabelnya sebagai Delta Parquet. Delta adalah cara mencatat tabel di atas berkas Parquet yang dikelola <b>Delta Lake</b>.</p>
<p>OneLake dibuat otomatis, tepat satu untuk setiap organisasi. Kamu tidak bisa menghapusnya, dan tidak bisa membuat yang kedua.</p>
<details class="lanjut"><summary>OneLake dilihat dari luar Fabric</summary><p>OneLake dibangun di atas Azure Data Lake Storage Gen2 (ADLS Gen2) dan menerima perintah yang sama. Program yang sudah bisa membuka ADLS Gen2 bisa membuka OneLake, dengan alamat seperti <code>https://onelake.dfs.fabric.microsoft.com/NamaWorkspace/NamaLakehouse/Files/...</code>. Di Windows ada aplikasi OneLake file explorer untuk melihat isinya seperti folder biasa. Di alamat itu, setiap workspace tampil sebagai <i>container</i> (wadah teratas) dan setiap item sebagai folder di dalamnya. Selain Delta Parquet, OneLake juga menerima tabel Apache Iceberg, format terbuka lain.</p></details>`,
      ],
      cek: {
        q: "Tim data science menulis tabel hasil olahan dengan Spark. Analis ingin membacanya dengan T-SQL. Apa yang harus kamu siapkan?",
        opsi: [
          { t: "Ekspor harian ke CSV, lalu muat ke gudang data", kenapa: "Itu kebiasaan dari zaman alatnya terpisah. Kamu malah membuat salinan kedua yang besok bisa berbeda isinya." },
          { t: "Tidak ada, keduanya membaca tabel yang sama", benar: true, kenapa: "Format tabelnya terbuka, jadi mesin T-SQL dan Spark membaca berkas yang sama." },
          { t: "OneLake kedua khusus untuk analis", kenapa: "Satu organisasi hanya punya satu OneLake. Data dan akses antartim dipisahkan dengan cara lain, yaitu workspace." },
        ],
      },
      latihan: ["cloud-02-01"],
    },
    {
      title: "Sebelum membuat apa pun: di workspace mana?",
      isi: [
        `<p>Kamu masuk ke Fabric dan ingin membuat tempat untuk data pertama. Fabric langsung bertanya: di workspace mana? Supaya pertanyaan itu masuk akal, lihat susunannya dari luar ke dalam.</p>
<ol class="alur"><li>Tenant <small>satu organisasi: TokoKita</small></li><li>Kapasitas <small>tenaga komputasi yang dibayar</small></li><li>Workspace <small>ruang kerja satu tim</small></li><li>Item <small>lakehouse, warehouse, laporan</small></li></ol>
<p>Bayangkan sebuah gedung kantor. <b>Tenant</b> adalah perusahaan yang menempatinya, terdaftar di Microsoft Entra ID. <b>Workspace</b> adalah ruangan tim. Benda di dalam ruangan disebut <b>item Fabric</b>: lakehouse, warehouse, notebook, pipeline, eventhouse, model semantik, laporan. Aturan yang dipasang di tingkat tenant berlaku untuk semua data di dalamnya. Dan <b>kapasitas Fabric</b> adalah daya listriknya.</p>
<p>Besarnya daya ditulis dengan huruf F dan angka. F2 berisi 2 <i>capacity unit</i> (CU), F64 berisi 64 CU, dan yang terbesar F8192. Kapasitas dibeli lewat Azure, ditagih per detik, dan berada di satu region. Satu perusahaan boleh punya beberapa.</p>
<p>Ruangan yang tidak tersambung ke listrik tetap bisa dimasuki, tetapi mesinnya tidak menyala. Begitu juga workspace. Lakehouse, warehouse, dan notebook hanya bisa dibuat di workspace yang tersambung ke kapasitas Fabric. Siapa boleh melakukan apa di dalamnya diatur dengan empat peran: Admin, Member, Contributor, dan Viewer.</p>
<h3>Lisensi itu kartu masuk, bukan listrik</h3>
<p>Dua hal ini gampang tertukar. Lisensi diberikan ke orang. Kapasitas dipasang ke workspace.</p>
<div class="tw"><table class="t"><tr><th></th><th>Diberikan ke</th><th>Memberi tenaga untuk lakehouse?</th></tr>
<tr><td>Lisensi Fabric (Free)</td><td>Orang, otomatis saat pertama masuk</td><td>Tidak. Tetapi cukup untuk membuat lakehouse kalau workspace-nya sudah punya kapasitas</td></tr>
<tr><td>Power BI Pro, Premium Per User (PPU)</td><td>Orang</td><td>Tidak</td></tr>
<tr><td>Kapasitas F atau trial</td><td>Workspace</td><td>Ya</td></tr></table></div>
<h3>Mencoba tanpa membeli</h3>
<p>Fabric punya trial gratis selama 60 hari, berupa kapasitas F4 atau F64 dengan penyimpanan sampai 1 TB di OneLake. Buka <code>app.fabric.microsoft.com</code>, klik foto profil di kanan atas, pilih <b>Start trial</b> atau <b>Free trial</b>, pilih region, lalu <b>Activate</b>. Pastikan workspace latihanmu bertipe <b>Fabric Trial</b>.</p>
<p>Kalau kamu belum punya lisensi PPU, kamu juga mendapat trial Power BI untuk dirimu sendiri. Semua workload bisa dicoba, kecuali Copilot (asisten AI Microsoft) dan beberapa fitur AI lain. Trial dibuat untuk mencoba, bukan untuk pekerjaan produksi. Setelah 60 hari, lakehouse dan notebook di dalamnya berhenti bisa dipakai, dan isinya disimpan 14 hari lagi. Kalau dalam waktu itu workspace-nya dipindahkan ke kapasitas berbayar, semuanya aktif kembali. Sesudahnya isinya bisa terhapus.</p>
<details class="lanjut"><summary>Tidak punya akun kerja?</summary><p>Trial biasanya memakai akun kerja, dan perusahaanmu bisa saja mematikannya atau membatasi jumlahnya. Microsoft punya panduan resmi untuk email pribadi: buat akun Azure dengan email itu (mungkin diminta nomor telepon dan metode pembayaran untuk verifikasi, tanpa tagihan kecuali kamu beralih ke langganan berbayar), buat pengguna baru di Microsoft Entra ID, lalu masuk ke Fabric dengan pengguna itu.</p></details>`,
      ],
      cek: {
        q: "Rekanmu hanya punya lisensi Fabric (Free). Ia berperan Contributor di workspace yang tersambung ke kapasitas F64. Bisakah ia membuat lakehouse di sana?",
        opsi: [
          { t: "Tidak, lisensi Free hanya untuk melihat laporan", kenapa: "Lisensi Free cukup untuk membuat lakehouse. Yang menentukan adalah kapasitas di workspace-nya." },
          { t: "Bisa, karena workspace-nya punya kapasitas Fabric", benar: true, kenapa: "Kartu masuknya ada, listriknya ada. Lakehouse memakai tenaga dari kapasitas, bukan dari lisensi orangnya." },
          { t: "Baru bisa setelah ia membeli Power BI Pro", kenapa: "Pro adalah lisensi untuk Power BI. Pro tidak menambah kapasitas dan tidak dibutuhkan untuk membuat lakehouse." },
        ],
      },
      latihan: ["cloud-02-02", "cloud-02-12"],
    },
    {
      title: "CSV sudah diunggah, tabelnya mana?",
      isi: [
        `<p>Lakehouse pertamamu jadi. Kamu mengunggah berkas CSV berisi delapan pesanan, lalu membuka sisi SQL-nya untuk melihat tabelnya. Kosong. Ikuti apa yang sebenarnya terjadi:</p>`,
        { judul: "Dari berkas menjadi tabel", langkah: [
          { t: "<p>Berkas <code>pesanan_contoh.csv</code> masuk ke folder <b>Files</b>. Isinya teks biasa, satu baris untuk setiap pesanan.</p>",
            tabel: "select order_id, channel, status, shipping_fee from app.orders where order_id between 100001 and 100008 order by order_id" },
          { t: "<p>Kamu membuka sisi SQL lakehouse itu, dan daftar tabelnya kosong. Fabric tidak mencari tabel di folder Files, karena folder ini boleh berisi apa saja: CSV, JSON, foto, bahkan Parquet biasa.</p>" },
          { t: "<p>Kamu memilih menu <b>Load to tables</b>. Fabric membaca CSV itu dan menuliskannya sebagai tabel Delta di folder <b>Tables</b>.</p>" },
          { t: "<p>Tabelnya muncul dan sudah bisa ditanya dengan SQL. Contoh di atas memakai <code>app.orders</code> di database halaman ini, yang isinya sama dengan CSV tadi.</p>",
            sql: "select channel, count(*) as pesanan\nfrom app.orders\nwhere order_id between 100001 and 100008\ngroup by channel\norder by channel;" },
        ] },
        `<p>Tempat yang bisa menampung berkas mentah dan tabel sekaligus seperti ini disebut <b>lakehouse</b>. Ia menampung data terstruktur dan tidak terstruktur, mengelola tabelnya dengan Delta Lake, dan bisa dianalisis dengan Spark maupun SQL. Dua foldernya punya aturan yang berbeda:</p>
<div class="tw"><table class="t"><tr><th></th><th>Files</th><th>Tables</th></tr>
<tr><td>Isinya</td><td>Berkas apa pun</td><td>Tabel Delta</td></tr>
<tr><td>Terlihat dari SQL</td><td>Tidak</td><td>Ya. Folder Delta di sini dikenali sebagai tabel tanpa CREATE TABLE</td></tr>
<tr><td>Cocok untuk</td><td>Data mentah yang baru datang</td><td>Data yang sudah rapi</td></tr></table></div>
<p>Dokumentasi menyebut Tables area terkelola (<i>managed</i>) dan Files area tidak terkelola. Untuk tabel baru dari Load to tables, namanya hanya boleh berisi huruf kecil, angka, dan garis bawah.</p>
<p>Ekspor aktivitas web TokoKita (<code>raw.web_events</code>, 23.559 baris dari 1 September sampai 30 Oktober 2025) sebaiknya mendarat di Files dulu, apa adanya. Itu lapisan bronze dari bab model untuk BI. Kalau besok aturan pembersihannya ternyata salah, kamu masih punya aslinya untuk diolah ulang.</p>
<p>Selain diunggah dari portal, data bisa dimasukkan lewat notebook, pipeline, atau Dataflow Gen2, alat visual untuk menyiapkan data tanpa menulis kode.</p>`,
      ],
      cek: {
        q: "Tim data science mengirim ribuan foto produk (JPG) untuk diolah dengan Python. Di mana kamu menaruhnya?",
        opsi: [
          { t: "Di Files", benar: true, kenapa: "Files menerima berkas apa pun, dan notebook bisa membacanya. Fotonya memang tidak terlihat dari SQL, tetapi tidak ada yang akan mencarinya dari sana." },
          { t: "Di Tables, supaya bisa dicari dengan SQL", kenapa: "Folder Tables untuk tabel Delta. Foto tidak punya baris dan kolom." },
          { t: "Di luar lakehouse, karena lakehouse hanya untuk tabel", kenapa: "Lakehouse memang dibuat untuk data terstruktur dan tidak terstruktur sekaligus. Itu sebabnya ada dua folder." },
        ],
      },
      latihan: ["cloud-02-16"],
    },
    {
      title: "Analis ingin memakai SQL biasa",
      isi: [
        `<p>"Aku tidak bisa Spark," kata analis di timmu. "Tabelnya bisa kubuka dengan SQL, kan?" Bisa, dan kamu tidak perlu menyiapkan apa pun. Setiap kali sebuah lakehouse dibuat, Fabric membuatkan pintu SQL untuknya, bernama <b>SQL analytics endpoint</b>. Mesinnya sama dengan mesin Fabric Warehouse. Query laporan yang kamu tulis di PostgreSQL jalan di sana hampir tanpa perubahan:</p>`,
        { sql: "select channel, count(*) as jumlah_pesanan, sum(shipping_fee) as total_ongkir\nfrom app.orders\ngroup by channel\norder by channel;",
          note: "Hasilnya tiga channel dengan total 12.007 pesanan. Tidak ada yang khas PostgreSQL di sini (tanpa LIMIT, tanpa <code>::</code>). Kalau tabelnya dimuat ke lakehouse, tinggal ganti <code>app.orders</code> menjadi <code>dbo.orders</code>. <code>dbo</code> adalah skema bawaannya." },
        `<p>Siangnya ia kembali. Ia mencoba membetulkan satu status pesanan dengan UPDATE, dan perintahnya ditolak. Pintu ini memang hanya untuk membaca:</p>
<div class="tw"><table class="t"><tr><th>Perintah di SQL analytics endpoint</th><th>Boleh?</th></tr>
<tr><td>SELECT</td><td>Ya</td></tr>
<tr><td>Membuat view, fungsi, dan prosedur tersimpan (<i>stored procedure</i>, kumpulan perintah SQL yang diberi nama)</td><td>Ya. Yang disimpan hanya perintahnya, tidak ada data yang berubah</td></tr>
<tr><td>INSERT, UPDATE, DELETE</td><td>Tidak</td></tr>
<tr><td>CREATE TABLE</td><td>Tidak</td></tr></table></div>
<p>Data di lakehouse diubah lewat Spark di notebook. Setelah tabelnya berubah, endpoint ikut diperbarui otomatis.</p>
<aside class="tips"><p><b>Huruf besar dan kecil dibedakan.</b> Di endpoint ini <code>'Completed'</code> tidak sama dengan <code>'completed'</code>, seperti di PostgreSQL. Aturan membandingkan teks semacam ini disebut <i>collation</i>. Yang dipakai di sini bernama <code>Latin1_General_100_BIN2_UTF8</code>.</p></aside>`,
      ],
      cek: {
        q: "Lima analis menghitung ringkasan yang sama dengan query yang sedikit berbeda-beda, dan hasilnya tidak pernah cocok. Mereka hanya punya akses ke SQL analytics endpoint. Apa yang bisa kamu buatkan di sana?",
        opsi: [
          { t: "Tabel ringkasan yang diisi setiap pagi", kenapa: "Endpoint tidak bisa membuat tabel atau mengisi data. Itu harus dikerjakan dari sisi lakehouse." },
          { t: "View berisi query ringkasan yang disepakati", benar: true, kenapa: "View hanya menyimpan query, jadi boleh dibuat di sini. Semua analis membaca hitungan yang sama." },
          { t: "Tidak ada, endpoint hanya mengenal SELECT", kenapa: "Datanya memang tidak bisa diubah, tetapi view, fungsi, dan prosedur tersimpan tetap boleh dibuat." },
        ],
      },
      latihan: ["cloud-02-13", "cloud-02-14", "cloud-02-15"],
    },
    {
      title: "Dua tabel harus berubah bersama",
      isi: [
        `<p>Setiap malam sebuah proses memperbarui dua tabel: fakta penjualan dan dimensi pelanggan. Suatu malam prosesnya mati tepat di tengah. Penjualan sudah berubah, segmen pelanggan belum, dan paginya laporan per segmen tidak cocok dengan totalnya.</p>
<p>Kamu sudah tahu obatnya dari bab mengubah data dengan aman, yaitu transaksi: semua perubahan berhasil, atau semuanya batal. Di Fabric, transaksi yang mencakup beberapa tabel tersedia di <b>Warehouse</b>. Jaminannya disebut ACID: semua atau tidak sama sekali, aturan data tetap dipatuhi, transaksi tidak saling mengintip hasil setengah jadi, dan yang sudah di-commit tidak hilang.</p>
<pre>BEGIN TRAN;
UPDATE dbo.fact_order_line SET net_amount = net_amount - 1000 WHERE order_id = 100002;
UPDATE dbo.dim_customer SET segment = 'Gold' WHERE customer_id = 42;
COMMIT TRAN;</pre>
<p>Kalau prosesnya mati sebelum <code>COMMIT TRAN</code>, kedua UPDATE dianggap tidak pernah terjadi.</p>
<p>Warehouse Fabric adalah gudang data yang seluruhnya dikerjakan dengan T-SQL. Semua yang ditolak SQL analytics endpoint bisa dilakukan di sini: CREATE TABLE, INSERT, UPDATE, DELETE, MERGE, TRUNCATE. Datanya tetap berupa tabel Delta di OneLake. Dokumentasi menyebut star schema, snowflake schema, dan data mart perusahaan sebagai kasus terbaiknya.</p>
<p>Data dimuat dengan <code>COPY INTO</code> dari berkas, INSERT, <code>CREATE TABLE AS SELECT</code> (CTAS), pipeline, atau dataflow. Tabel lakehouse di workspace yang sama juga bisa langsung dibaca dengan nama tiga bagian, misalnya <code>tokokita_lh.dbo.orders</code>.</p>
<h3>Yang mengejutkan kalau kamu datang dari PostgreSQL</h3>
<ul><li><b>Primary key tidak menolak data dobel.</b> PRIMARY KEY, UNIQUE, dan FOREIGN KEY hanya boleh ditulis dengan <code>NOT ENFORCED</code>: tercatat, tetapi tidak diperiksa. Uji data dobel dari bab kualitas data tetap kamu butuhkan.</li>
<li><b>Dua proses di tabel yang sama bisa bentrok, walau barisnya berbeda.</b> Kuncinya dipasang per tabel. Yang commit belakangan dibatalkan dan harus diulang.</li>
<li><b>Transaksi melihat data seperti saat ia dimulai.</b> Ini disebut <i>snapshot isolation</i>, dan tidak bisa diganti. <i>Savepoint</i> (titik simpan di tengah transaksi) dan transaksi yang mencakup beberapa server tidak didukung.</li></ul>`,
      ],
      cek: {
        q: "Tabel di Warehouse punya <code>PRIMARY KEY … NOT ENFORCED</code> di kolom <code>order_id</code>. Tanpa sengaja, berkas pesanan hari ini dimuat dua kali. Apa yang terjadi?",
        opsi: [
          { t: "Pemuatan kedua ditolak dengan error", kenapa: "Itu yang terjadi di PostgreSQL. Di Fabric Warehouse, aturan ini dicatat tetapi tidak diperiksa." },
          { t: "Pesanan hari ini tersimpan dua kali", benar: true, kenapa: "<code>NOT ENFORCED</code> berarti tidak diperiksa. Kamu baru tahu dari uji kualitas data, atau dari angka penjualan yang jadi dua kali lipat." },
          { t: "Baris dobelnya digabung otomatis", kenapa: "Tidak ada penggabungan otomatis. Kamu menulisnya sendiri, misalnya dengan MERGE." },
        ],
      },
      latihan: ["cloud-02-17"],
    },
    {
      title: "Lakehouse, Warehouse, atau Eventhouse?",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Head of Data, email</b><p>Suppliers send us spreadsheets and product photos. Our engineers clean them in Spark notebooks. Analysts only need to read the results with SQL. Where should we store this?</p></blockquote>
<p>Banyak orang melihat kata SQL lalu menjawab Warehouse. Baca lagi. <i>Clean them in Spark notebooks</i> menjelaskan cara kerja timnya, dan <i>only need to read</i> berarti analis tidak mengubah apa pun. Untuk membaca, SQL analytics endpoint sudah cukup. Jawabannya Lakehouse.</p>
<p>Microsoft menerbitkan panduan keputusan resmi untuk pilihan ini. Isinya tiga pertanyaan:</p>
<div class="tw"><table class="t"><tr><th>Tanyakan</th><th>Lakehouse</th><th>Warehouse</th></tr>
<tr><td>Timnya menulis apa?</td><td>Spark: Python, Scala, Spark SQL, R</td><td>T-SQL</td></tr>
<tr><td>Beberapa tabel harus berubah dalam satu transaksi?</td><td>Tidak</td><td>Ya</td></tr>
<tr><td>Bentuk datanya?</td><td>Campuran, atau belum yakin</td><td>Hanya tabel</td></tr></table></div>
<p>Ada satu jenis data yang tidak cocok dengan keduanya: catatan kejadian yang masuk terus-menerus dan sangat rinci, seperti log, telemetri (ukuran yang dikirim otomatis oleh aplikasi atau alat), dan sensor. Untuk itu ada <b>Eventhouse</b>. Isinya database KQL, dan bahasanya KQL (Kusto Query Language).</p>
<p>Untuk data dalam jumlah besar, termasuk untuk <i>machine learning</i> (melatih model prediksi) dan data tidak terstruktur, panduan itu mengarah ke Lakehouse; untuk gudang data perusahaan dan laporan berbasis SQL, ke Warehouse.</p>
<p>Kalau yang dibutuhkan database untuk aplikasi, yang mencatat transaksi satu per satu (OLTP), pilihannya SQL database di Fabric.</p>
<h3>Boleh dipakai bersama</h3>
<p>Lakehouse dan Warehouse sering muncul dalam satu proyek. Data mendarat dan dibersihkan di lakehouse dengan Spark, lalu tabel akhirnya disusun di warehouse untuk laporan. Keduanya membaca OneLake yang sama, jadi tidak ada data yang perlu diekspor.</p>`,
      ],
      cek: {
        q: "Tim mana yang paling membutuhkan Lakehouse dan Warehouse sekaligus?",
        opsi: [
          { t: "Semua orang memakai T-SQL, dan semua datanya sudah berbentuk tabel", kenapa: "Warehouse saja cukup. Menambah lakehouse hanya menambah tempat yang harus dirawat." },
          { t: "Data engineer memakai notebook, analis hanya membaca hasilnya dengan SQL", kenapa: "Lakehouse saja cukup. SQL analytics endpoint sudah melayani analis yang hanya membaca." },
          { t: "JSON dibersihkan dengan Spark, lalu beberapa tabel diubah T-SQL dalam satu transaksi", benar: true, kenapa: "Paruh pertama butuh Spark dan berkas mentah, paruh kedua butuh transaksi lintas tabel. Masing-masing ada di tempat yang berbeda." },
        ],
      },
      latihan: ["cloud-02-06", "cloud-02-07"],
    },
    {
      title: "Log aplikasi ditanya pakai bahasa apa?",
      isi: [
        `<p>Tim aplikasi bertanya: "Kemarin berapa kejadian tiap jenis?" Log mereka sudah diputuskan masuk Eventhouse. Wadah itu bisa berisi beberapa database KQL, menyusun datanya otomatis menurut waktu datang, dan cocok untuk log, telemetri, serta data sensor.</p>
<p>Di KQL, query dibaca dari atas ke bawah: mulai dari nama tabel, lalu setiap langkah disambung tanda <code>|</code> (pipa). Hasil satu langkah menjadi masukan langkah berikutnya. Query KQL hanya membaca, tidak pernah menulis data. Bentuk dasarnya (dibaca di sini, dijalankan di Eventhouse):</p>
<pre>web_events
| where event_ts &gt; ago(1d)
| summarize jumlah = count() by event_type</pre>
<p><code>ago(1d)</code> berarti "sekarang dikurangi satu hari". <code>summarize … by</code> mengelompokkan lalu menghitung, seperti GROUP BY. Nama tabel, kolom, dan perintah di KQL membedakan huruf besar dan kecil.</p>
<p>Di halaman ini, hitungan yang setara dijalankan dengan SQL untuk tanggal 30 Oktober 2025, hari penuh terakhir di data aktivitas web:</p>`,
        { sql: "select event_type, count(*) as jumlah\nfrom raw.web_events\nwhere event_ts >= '2025-10-30' and event_ts < '2025-10-31'\ngroup by event_type\norder by jumlah desc;",
          note: "Ada lima jenis kejadian. <code>view</code> paling banyak (231), <code>purchase</code> paling sedikit (9)." },
        `<div class="tw"><table class="t"><tr><th>Di SQL</th><th>Di KQL</th></tr>
<tr><td><code>FROM tabel</code></td><td>nama tabel di baris pertama</td></tr>
<tr><td><code>WHERE syarat</code></td><td><code>| where syarat</code></td></tr>
<tr><td><code>SELECT k, count(*) … GROUP BY k</code></td><td><code>| summarize count() by k</code></td></tr>
<tr><td>Membulatkan waktu per jam</td><td><code>bin(event_ts, 1h)</code> di dalam <code>by</code></td></tr></table></div>
<aside class="jebak"><p><code>ago()</code> dihitung dari waktu sekarang. Kalau datanya berhenti sebulan lalu, <code>ago(1d)</code> mengembalikan nol baris walaupun tabelnya penuh. Saat memeriksa data lama, saring dengan tanggal yang jelas.</p></aside>`,
      ],
      cek: {
        q: "Query <code>web_events | where event_ts &gt; ago(1d) | count</code> mengembalikan 0, padahal tabelnya berisi data sampai dua minggu lalu. Penyebabnya?",
        opsi: [
          { t: "Saringannya 24 jam terakhir, dan di rentang itu tidak ada data", benar: true, kenapa: "ago(1d) dihitung dari jam sekarang, bukan dari data terbaru." },
          { t: "Query KQL harus diawali kata SELECT supaya mengembalikan baris", kenapa: "KQL dimulai dari nama tabel. Tidak ada SELECT di awal." },
          { t: "Tanda pipa hanya boleh dipakai satu kali dalam satu query", kenapa: "Pipa boleh dirangkai sebanyak langkah yang dibutuhkan." },
        ],
      },
      latihan: ["cloud-02-20"],
    },
    {
      title: "Datanya ada di tempat lain. Harus disalin?",
      isi: [
        `<p>Tidak semua data di daftarmu perlu dipindahkan. Cara lama selalu sama: buat pipeline, salin setiap malam, lalu jaga supaya tidak gagal. Fabric punya dua jalan yang lebih pendek. Klik untuk membandingkannya dengan cara lama:</p>`,
        { judul: "Tiga cara memakai data dari tempat lain", banding: [
          { nama: "Pipeline", t: "<p>Data disalin sesuai jadwal. Kamu yang membangun, menjadwalkan, dan membetulkannya kalau gagal. Di antara dua jadwal, salinannya ketinggalan dari sumbernya.</p>" },
          { nama: "Shortcut", t: "<p>Tidak ada yang disalin. <b>Shortcut</b> hanya menunjuk ke lokasi data, mirip pintasan di layar Windows: ikonnya di depanmu, berkasnya di tempat lain. Di lakehouse ia tampil seperti folder biasa. Kalau sumbernya berubah, kamu langsung melihat perubahannya.</p><p>Cocok untuk berkas atau tabel yang sudah ada di penyimpanan lain.</p>" },
          { nama: "Mirroring", t: "<p>Fabric terus-menerus menyalin isi database dari luar ke OneLake, hampir seketika, tanpa pipeline buatanmu. Hasilnya tabel Delta yang bisa dibaca lewat SQL analytics endpoint.</p><p>Cocok untuk database yang sedang dipakai aplikasi. Laporan membaca salinannya, jadi aplikasinya tidak ikut melambat.</p>" },
        ] },
        `<p>Jadi tanyakan dulu: sumbernya <b>berkas di penyimpanan</b>, atau <b>database yang sedang dipakai</b>? Yang pertama mengarah ke shortcut, yang kedua ke mirroring.</p>
<aside class="jebak"><p><b>Hati-hati saat menghapus.</b> Menghapus shortcut-nya aman, karena data tujuannya tetap ada. Tetapi kalau kamu masuk ke dalam shortcut dan menghapus berkas di sana, berkas aslinya ikut terhapus, asalkan kamu punya izin tulis di sumbernya.</p></aside>
<p>Di folder Tables, shortcut hanya boleh dibuat di tingkat teratas. Kalau tujuannya tabel Delta, ia langsung dikenali sebagai tabel. Di folder Files, shortcut boleh di tingkat mana pun.</p>
<details class="lanjut"><summary>Daftar sumber yang didukung</summary>
<p><b>Shortcut internal</b> menunjuk ke item Fabric lain: lakehouse, warehouse, atau database KQL, di workspace yang sama atau berbeda. Biasanya akses diperiksa dengan identitas orang yang membaca. Ada pengecualian: lewat laporan Power BI yang memakai Direct Lake lewat SQL, atau mesin T-SQL yang diatur memakai identitas pemilik, yang diperiksa adalah pemilik itemnya. Pembaca lalu bisa melihat data yang tidak boleh ia buka langsung, jadi periksa siapa yang kamu beri akses. <b>Shortcut eksternal</b> menunjuk ke ADLS Gen2, Azure Blob Storage, Amazon S3 dan penyimpanan yang kompatibel dengannya, Google Cloud Storage, Dataverse, tabel Iceberg, OneDrive, dan SharePoint. Cara masuk ke sumbernya disimpan di sebuah <i>connection</i>. Penyimpanan di jaringan kantor dijangkau lewat on-premises data gateway, program penghubung yang dipasang di jaringan itu.</p>
<p>Mirroring ada tiga jenis. <b>Database mirroring</b> menyalin tabel dari Azure SQL Database, SQL Server, Azure Database for PostgreSQL, Snowflake, Oracle, Google BigQuery, dan lainnya; Azure Database for MySQL masih pratinjau (preview). <b>Metadata mirroring</b> hanya menyamakan daftar skema dan tabelnya, lalu membaca datanya lewat shortcut, misalnya untuk Azure Databricks. <b>Open mirroring</b> menerima perubahan data yang ditulis aplikasi buatanmu sendiri, lalu Fabric menggabungkannya ke tabel Delta.</p>
<p>Biaya mirroring: komputasi untuk menyalin tidak memakai kapasitasmu, dan setiap CU yang dibeli memberi 1 TB penyimpanan mirroring gratis (F64 berarti 64 TB). Query ke hasilnya tetap ditagih seperti biasa, dan kapasitasnya harus sedang menyala.</p></details>`,
      ],
      cek: {
        q: "Tim keuangan menyimpan tabel anggaran (Delta) di workspace mereka sendiri. Kamu ingin memakainya di lakehouse-mu, dan selalu dalam versi terbaru. Apa yang kamu buat?",
        opsi: [
          { t: "Pipeline yang menyalinnya setiap pagi", kenapa: "Jalan, tetapi kamu menambah salinan yang harus dijaga, dan sepanjang hari isinya bisa ketinggalan." },
          { t: "Shortcut ke tabel itu", benar: true, kenapa: "Datanya sudah berupa tabel Delta di OneLake, jadi cukup ditunjuk. Shortcut boleh menunjuk ke workspace lain, asalkan pembacanya punya akses." },
          { t: "Mirroring untuk tabel itu", kenapa: "Mirroring dibuat untuk database atau katalog di luar Fabric. Tabel ini sudah ada di OneLake." },
        ],
      },
      latihan: ["cloud-02-08", "cloud-02-09", "cloud-02-10"],
    },
    {
      title: "Tempatnya sudah dipilih. Siapa yang memindahkan datanya?",
      isi: [
        `<p>Shortcut dan mirroring tidak menyalin lewat tangan kamu. Tetapi ekspor harian dari sistem gudang tetap harus diangkut masuk dan dibersihkan. Fabric punya beberapa alat untuk itu, dan memilihnya muncul terus di pekerjaan:</p>
<div class="tw"><table class="t"><tr><th>Alat</th><th>Cara kerjanya</th><th>Pakai saat</th></tr>
<tr><td><b>Copy activity</b> di <b>pipeline</b> (rangkaian langkah yang dijalankan berurutan atau terjadwal)</td><td>Memindahkan data dengan sedikit atau tanpa kode, dari banyak jenis sumber</td><td>Menyalin data dalam jumlah besar dengan perubahan ringan</td></tr>
<tr><td><b>Copy job</b></td><td>Alat salin dengan panduan langkah, bisa incremental (hanya yang baru atau berubah) dan replikasi</td><td>Butuh salinan berkala tanpa membangun pipeline sendiri</td></tr>
<tr><td><b>Dataflow Gen2</b></td><td>Tanpa kode, memakai Power Query (alat ubah data yang juga ada di Excel dan Power BI)</td><td>Membersihkan dan menerapkan aturan bisnis, volume kecil sampai sedang</td></tr>
<tr><td><b>Notebook</b> Spark</td><td>Kode Python, Scala, Spark SQL, atau R</td><td>Data besar, logika rumit, atau tim yang lancar menulis kode</td></tr></table></div>
<p>Alat-alat itu sering digabung: pipeline menjalankan Copy activity untuk memasukkan berkas, lalu menjalankan notebook untuk membersihkannya. Pipeline yang mengatur urutannya, bukan menggantikan alat lain.</p>`,
      ],
      cek: {
        q: "Analis yang tidak menulis kode harus merapikan puluhan ribu baris dari Excel setiap minggu dan menaruhnya di lakehouse. Alat mana yang paling cocok?",
        opsi: [
          { t: "Dataflow Gen2", benar: true, kenapa: "Tanpa kode, memakai Power Query yang sudah dikenal dari Excel, dan volumenya kecil." },
          { t: "Notebook Spark", kenapa: "Bisa, tetapi analis harus menulis dan merawat kode untuk pekerjaan sekecil itu." },
          { t: "Shortcut ke folder Excel", kenapa: "Shortcut hanya menunjuk data. Ia tidak merapikan apa pun." },
        ],
      },
      latihan: ["cloud-02-21"],
    },
    {
      title: "Laporan Power BI tanpa menunggu salinan",
      isi: [
        `<p>Tinggal satu baris di daftarmu: laporan penjualan. Pembuat laporan mengeluh. Kalau datanya disalin ke Power BI, refresh-nya lama. Kalau tidak disalin, laporannya lambat dibuka. Lihat dulu dua cara lama itu, lalu cara ketiga:</p>`,
        { judul: "Dari mana visual mengambil angkanya?", banding: [
          { nama: "Import", t: "<p>Saat refresh, seluruh data disalin ke dalam model. Laporan cepat dibuka, tetapi refresh data besar memakan waktu, dan angkanya setua refresh terakhir.</p>" },
          { nama: "DirectQuery", t: "<p>Tidak ada salinan. Setiap visual mengirim query ke database sumber, jadi angkanya mengikuti sumbernya. Menurut dokumentasi, cara ini biasanya lebih lambat daripada dua yang lain.</p>" },
          { nama: "Direct Lake", t: "<p>Tabel Delta dimuat langsung dari OneLake ke memori, lalu diolah mesin yang sama dengan Import (VertiPaq). Refresh-nya hanya memperbarui catatan tentang versi tabel terbaru, tanpa menyalin isinya. Langkah itu disebut <i>framing</i> dan bisa selesai dalam beberapa detik.</p>" },
        ] },
        `<p><b>Direct Lake</b> butuh kapasitas Fabric. Dokumentasi menyebutnya pilihan ideal untuk lapisan gold, tabel akhir yang siap dibaca laporan. Ada dua jenis, dan namanya mirip sekali:</p>
<div class="tw"><table class="t"><tr><th></th><th>Direct Lake on OneLake</th><th>Direct Lake on SQL</th></tr>
<tr><td>Membaca dari</td><td>Tabel Delta di satu atau beberapa item</td><td>SQL analytics endpoint satu item</td></tr>
<tr><td>Beralih ke DirectQuery?</td><td>Tidak pernah</td><td>Ya, kalau tabelnya tidak bisa dibaca langsung, misalnya karena sumbernya view</td></tr></table></div>
<h3>Daftarmu sekarang lengkap</h3>
<div class="tw"><table class="t"><tr><th>Data</th><th>Tempatnya</th><th>Alasannya</th></tr>
<tr><td>Aktivitas web dan foto produk</td><td>Lakehouse</td><td>Berkas mentah campuran, diolah dengan Spark</td></tr>
<tr><td>Penjualan dan pelanggan</td><td>Warehouse</td><td>Tim T-SQL, dua tabel berubah dalam satu transaksi</td></tr>
<tr><td>Log aplikasi</td><td>Eventhouse</td><td>Kejadian yang masuk terus-menerus, dicari dengan KQL</td></tr>
<tr><td>Pengiriman partner</td><td>Shortcut</td><td>Berkasnya sudah ada di Amazon S3</td></tr>
<tr><td>Database pesanan</td><td>Mirroring</td><td>Database yang sedang dipakai aplikasi</td></tr>
<tr><td>Laporan penjualan</td><td>Direct Lake</td><td>Membaca tabel Delta tanpa menyalinnya</td></tr></table></div>
<p>Di wawancara, kolom alasan itulah yang dinilai. Coba tutup dua kolom terakhir dan isi lagi dari ingatan sebelum lanjut ke latihan campuran.</p>`,
      ],
      cek: {
        q: "Laporan dengan Direct Lake on SQL tiba-tiba terasa lambat, sejak seseorang mengganti sumbernya dari tabel menjadi view. Kenapa?",
        opsi: [
          { t: "Refresh-nya kembali menyalin seluruh data", kenapa: "Itu cara kerja Import. Refresh Direct Lake hanya memperbarui catatan versi tabel." },
          { t: "Setiap visual beralih ke DirectQuery", benar: true, kenapa: "Direct Lake on SQL beralih ke DirectQuery kalau sumbernya view. Sejak itu, setiap visual mengirim query lagi." },
          { t: "Kapasitasnya otomatis mengecil", kenapa: "Ukuran kapasitas tidak berubah karena jenis sumber data. Yang berubah adalah cara visual mengambil datanya." },
        ],
      },
      latihan: ["cloud-02-11"],
    },
  ],
  perintah: [],
  tsql: [
    { pg: "select … from app.orders", tsql: "SELECT … FROM tokokita_lh.dbo.orders", note: "Di Fabric, tabel lakehouse dan warehouse di workspace yang sama bisa dirujuk dengan nama tiga bagian database.skema.tabel, lalu di-JOIN dalam satu query. Skema bawaan adalah dbo." },
    { pg: "begin; update …; update …; commit;", tsql: "BEGIN TRAN; UPDATE …; UPDATE …; COMMIT TRAN;", note: "Hanya di Warehouse; SQL analytics endpoint tidak bisa mengubah data. Warehouse selalu memakai snapshot isolation (perintah mengganti isolation level diabaikan), mengunci per tabel, dan tidak mendukung savepoint maupun transaksi bernama. Mesin Dojo sendiri membungkus setiap jawaban dalam transaksi, jadi BEGIN/COMMIT tidak bisa dijalankan di sini." },
    { pg: "create table t (id int primary key, …)", tsql: "CREATE TABLE dbo.t (id int NOT NULL, …);\nALTER TABLE dbo.t ADD CONSTRAINT pk_t PRIMARY KEY NONCLUSTERED (id) NOT ENFORCED;", note: "PostgreSQL menolak nilai dobel di primary key. Fabric Warehouse hanya menerima PRIMARY KEY dan UNIQUE dengan NONCLUSTERED dan NOT ENFORCED, FOREIGN KEY dengan NOT ENFORCED, dan semuanya ditambahkan lewat ALTER TABLE, tidak di dalam CREATE TABLE. Nilai dobel tidak ditolak." },
    { pg: "create table gold.t as select …", tsql: "CREATE TABLE dbo.t AS SELECT …", note: "Fabric Warehouse mendukung CREATE TABLE AS SELECT (CTAS): tabel baru diisi hasil SELECT, dengan kolom dan tipe mengikuti hasil SELECT itu." },
    { pg: "text, timestamp", tsql: "varchar, datetime2", note: "Tabel di Fabric Warehouse tidak mendukung nvarchar, nchar, datetime, money, dan tinyint. Dokumentasi menyarankan varchar, char, datetime2, decimal, dan smallint sebagai gantinya. Presisi datetime2 dibatasi 6 digit pecahan detik." },
    { pg: "with recursive …", tsql: "(tidak didukung)", note: "Daftar batasan T-SQL Fabric Warehouse memuat recursive queries, juga trigger dan sinonim. Hierarki seperti atasan karyawan (bab CTE rekursif) harus dikerjakan dengan cara lain." },
    { pg: "where status = 'completed'", tsql: "WHERE status = 'completed'", note: "Collation bawaan warehouse dan kolom teks SQL analytics endpoint lakehouse adalah Latin1_General_100_BIN2_UTF8, yang membedakan huruf besar dan kecil, sama seperti perbandingan = di PostgreSQL." },
  ],
  summary: [
    "Fabric adalah platform analitik SaaS. Susunannya: tenant → kapasitas (ukuran dalam CU, misalnya F64) → workspace → item.",
    "Setiap tenant punya tepat satu OneLake. Tabel disimpan dalam format terbuka Delta Parquet, sehingga satu salinan data bisa dibaca T-SQL, Spark, dan Power BI.",
    "Lakehouse: folder Tables berisi tabel Delta terkelola, folder Files berisi berkas mentah apa pun. Hanya tabel Delta di Tables yang terlihat dari SQL.",
    "SQL analytics endpoint dibuat otomatis untuk setiap lakehouse dan hanya membaca: SELECT, view, fungsi, prosedur, tanpa INSERT/UPDATE/DELETE.",
    "Warehouse mendukung T-SQL penuh dan transaksi ACID lintas tabel, dengan snapshot isolation dan constraint NOT ENFORCED.",
    "Panduan resmi: Spark atau data tidak terstruktur → Lakehouse; T-SQL dan transaksi lintas tabel → Warehouse; data peristiwa berbasis waktu dengan KQL → Eventhouse.",
    "Shortcut menunjuk data tanpa menyalin. Mirroring mereplikasi database luar ke OneLake sebagai tabel Delta.",
    "Eventhouse ditanya dengan KQL: dimulai dari nama tabel, langkahnya disambung tanda pipa, dan hanya membaca.",
    "Data dipindahkan dengan Copy activity atau Copy job, dirapikan dengan Dataflow Gen2 atau notebook, dan pipeline mengatur urutannya.",
    "Direct Lake memuat tabel Delta langsung ke model semantik; refresh-nya hanya framing metadata.",
    "Trial Fabric gratis 60 hari (F4 atau F64, sampai 1 TB OneLake), untuk evaluasi, tanpa Copilot.",
  ],
  drills,
};
