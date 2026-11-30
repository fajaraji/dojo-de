// Bagian 6, bab 2: Microsoft Fabric: OneLake, Lakehouse, Warehouse (tiket C02, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta Fabric dicek di situs resmi learn.microsoft.com/fabric dengan WebFetch (27 Nov 2026); Context7 tidak dipakai (kuota habis, disetujui pemilik kursus).
// Catatan sumber per klaim: docs/riset/2026-11-27-sumber-cloud-02.md. Angka TokoKita dihitung dengan tools/query.mjs.
export default {
  id: "cloud-02",
  part: "cloud",
  title: "Microsoft Fabric: OneLake, Lakehouse, Warehouse",
  minutes: 75,
  goals: [
    "Menjelaskan Fabric sebagai platform SaaS beserta susunan tenant, kapasitas, workspace, dan item.",
    "Menjelaskan OneLake: satu data lake per tenant, tabel dalam format terbuka Delta Parquet, satu salinan untuk banyak mesin.",
    "Membedakan folder Files dan Tables di lakehouse, serta SQL analytics endpoint yang hanya bisa dibaca dengan Warehouse yang mendukung T-SQL penuh.",
    "Memilih Lakehouse, Warehouse, atau Eventhouse dengan panduan keputusan resmi Microsoft.",
    "Menjelaskan kapan memakai shortcut, mirroring, dan Direct Lake di Power BI.",
    "Memulai trial Fabric gratis dan menjalankan query pertama di lakehouse dan warehouse.",
  ],
  terms: [
    { term: "onelake", def: "Satu data lake logis untuk seluruh organisasi di Microsoft Fabric. Setiap tenant Fabric otomatis punya tepat satu OneLake; semua item Fabric menyimpan datanya di sana, dengan tabel dalam format terbuka Delta Parquet." },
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
    { term: "mirroring", def: "Fitur Fabric yang terus-menerus mereplikasi database atau katalog dari luar ke OneLake, sehingga datanya bisa dianalisis di Fabric tanpa membangun pipeline sendiri." },
    { term: "direct lake", def: "Mode penyimpanan tabel di model semantik Power BI yang memuat tabel Delta dari OneLake langsung ke memori. Refresh-nya hanya menyalin metadata (framing), bukan seluruh data." },
  ],
  introduces: [],
  sections: [
    {
      title: "Fabric: satu platform SaaS",
      html: `<p><b>Microsoft Fabric</b> adalah platform analitik dari Microsoft untuk seluruh alur kerja data: memasukkan data, mengolahnya, menganalisisnya, sampai membuat laporan. Menurut dokumentasi Microsoft, Fabric disediakan sebagai <b>SaaS</b> (<i>software as a service</i>, perangkat lunak yang dipakai sebagai layanan lewat internet). Kamu tidak memasang server atau mengatur penyimpanan sendiri; Microsoft yang mengurusnya.</p>
<p>Fabric terdiri dari beberapa <i>workload</i> (beban kerja, kumpulan alat untuk satu jenis pekerjaan):</p>
<ul><li><b>Data Factory</b>: memasukkan dan menyiapkan data, dengan pipeline dan lebih dari 200 konektor.</li>
<li><b>Data Engineering</b>: mengolah data besar dengan Apache Spark (mesin pengolah data terdistribusi, dibahas di bab berikutnya) lewat notebook.</li>
<li><b>Data Warehouse</b>: gudang data yang dikerjakan dengan T-SQL.</li>
<li><b>Real-Time Intelligence</b>: menganalisis data saat data itu datang, misalnya data sensor atau log aplikasi.</li>
<li><b>Data Science</b>, <b>Databases</b>, dan <b>Power BI</b>.</li></ul>
<p>Semua workload itu bekerja di atas satu penyimpanan bersama, OneLake. Ujian DP-700 menguji keputusan di bab ini secara langsung: di domain "Ingest and transform data" ada butir memilih tempat penyimpanan data yang tepat, membuat dan mengelola shortcut, serta menerapkan mirroring.</p>`,
    },
    {
      title: "Tenant, kapasitas, workspace, dan item",
      html: `<p>Empat lapis ini muncul di hampir setiap soal Fabric:</p>
<ul><li><b>Tenant</b>: satu organisasi di Microsoft Entra ID, layanan identitas Microsoft. Fabric berjalan di dalam tenant, dan aturan tingkat tenant berlaku untuk semua data di dalamnya.</li>
<li><b>Kapasitas</b>: kumpulan sumber daya komputasi di dalam tenant. Ukurannya dinyatakan dalam <i>capacity unit</i> (CU) dengan kode F: F2 berisi 2 CU, F64 berisi 64 CU, sampai F8192. Kapasitas F dibeli lewat Azure dan ditagih per detik. Satu tenant boleh punya banyak kapasitas.</li>
<li><b>Workspace</b>: ruang kerja tim. Workspace dipasangkan ke satu kapasitas, dan kapasitas terikat ke satu region (lokasi pusat data). Akses diatur dengan empat peran: Admin, Member, Contributor, dan Viewer.</li>
<li><b>Item</b>: isi workspace, misalnya lakehouse, warehouse, notebook, pipeline, eventhouse, model semantik, dan laporan.</li></ul>
<p>Hal yang sering keliru: lisensi per pengguna tidak sama dengan kapasitas. Lisensi Fabric (Free) diberikan otomatis saat pertama masuk ke Fabric, dan sudah cukup untuk membuat lakehouse atau warehouse, asalkan workspace-nya berjalan di kapasitas F atau kapasitas trial. Lisensi Power BI Pro atau Premium Per User (PPU) tidak menyediakan kapasitas Fabric, jadi tidak bisa menjalankan item seperti lakehouse.</p>`,
    },
    {
      title: "OneLake: satu data lake untuk seluruh organisasi",
      html: `<p><b>OneLake</b> adalah data lake bawaan Fabric. Menurut dokumentasi, setiap tenant Fabric otomatis punya tepat satu OneLake. OneLake tidak bisa dihapus dan tidak bisa dibuat lebih dari satu. OneLake dibangun di atas Azure Data Lake Storage Gen2 (ADLS Gen2, layanan penyimpanan data lake di Azure).</p>
<p>Tiga sifat yang perlu diingat:</p>
<ul><li><b>Format terbuka.</b> OneLake menyimpan tabel dalam format Delta Parquet atau Apache Iceberg (format tabel terbuka lain), yang bisa dibaca alat apa pun. Mesin T-SQL, Spark, dan Analysis Services di Fabric semuanya menyimpan tabel sebagai Delta Parquet.</li>
<li><b>Satu salinan.</b> Tabel yang ditulis mesin T-SQL di warehouse bisa langsung dibaca notebook Spark, tanpa ekspor dan tanpa salinan kedua.</li>
<li><b>Bisa dibuka seperti ADLS Gen2.</b> OneLake mendukung API ADLS Gen2. Setiap workspace tampil sebagai container (wadah teratas) dan setiap item sebagai folder di dalamnya, misalnya <code>https://onelake.dfs.fabric.microsoft.com/NamaWorkspace/NamaLakehouse/Files/...</code>. Di Windows ada juga aplikasi OneLake file explorer untuk membuka isinya seperti folder biasa.</li></ul>`,
    },
    {
      title: "Lakehouse: folder Files dan Tables",
      html: `<p>Lakehouse di Fabric menyimpan data terstruktur dan tidak terstruktur di satu tempat, mengelolanya dengan Delta Lake, dan bisa dianalisis dengan Spark maupun SQL. Setiap lakehouse punya dua folder teratas:</p>
<ul><li><b>Tables</b>: area terkelola (<i>managed</i>) berisi tabel Delta. Folder Delta yang diletakkan di sini otomatis dikenali dan didaftarkan sebagai tabel, tanpa perlu menulis CREATE TABLE.</li>
<li><b>Files</b>: area tidak terkelola untuk data mentah dalam format apa pun: CSV, JSON, gambar, Parquet biasa. Fabric tidak mencari tabel di sini.</li></ul>
<p>Data dimasukkan ke lakehouse lewat notebook, pipeline, Dataflow Gen2 (alat visual untuk menyiapkan data tanpa menulis kode), unggah berkas dari portal, atau shortcut. Di portal, menu <b>Load to tables</b> mengubah berkas CSV atau Parquet di Files menjadi tabel Delta. Nama tabel baru hanya boleh berisi huruf kecil, angka, dan garis bawah.</p>
<p>Untuk TokoKita, berkas mentah seperti ekspor <code>raw.web_events</code> (23.559 aktivitas, 1 Sep sampai 30 Okt 2025) cocok mendarat di Files lebih dulu sebagai lapisan bronze, lalu dibersihkan menjadi tabel Delta di Tables.</p>
<p>Kesalahan umum: mengunggah CSV ke Files, lalu bingung kenapa tabelnya tidak muncul di SQL. Hanya tabel Delta di folder Tables yang terlihat dari SQL.</p>`,
    },
    {
      title: "SQL analytics endpoint: T-SQL yang hanya membaca",
      html: `<p>Saat lakehouse dibuat, Fabric otomatis membuat <b>SQL analytics endpoint</b>: permukaan T-SQL di atas tabel Delta lakehouse itu. Mesinnya sama dengan Fabric Warehouse. Kamu bisa menjalankan SELECT, serta membuat view, fungsi, dan prosedur tersimpan (<i>stored procedure</i>, kumpulan perintah SQL bernama yang disimpan di database).</p>
<p>Batas utamanya: endpoint ini <b>hanya membaca</b>. INSERT, UPDATE, dan DELETE tidak bisa; dokumentasi menyarankan beralih ke lakehouse dan memakai Spark untuk mengubah data. Endpoint juga tidak membuat tabel. Kalau tabel Delta di lakehouse berubah, metadata endpoint diperbarui otomatis.</p>
<p>Query laporan biasa ditulis sama di PostgreSQL dan T-SQL. Contoh di bawah jalan di Dojo; kalau <code>app.orders</code> dimuat sebagai tabel <code>orders</code> di lakehouse, query yang sama tinggal diganti nama tabelnya menjadi <code>dbo.orders</code> (<code>dbo</code> adalah skema bawaan).</p>
<p>Satu perbedaan: kolom teks di endpoint lakehouse memakai collation (aturan membandingkan teks) <code>Latin1_General_100_BIN2_UTF8</code>, yang membandingkan menurut kode Unicode setiap karakter. Jadi <code>'Completed'</code> tidak sama dengan <code>'completed'</code>, sama seperti di PostgreSQL.</p>`,
      examples: [{ sql: "select channel, count(*) as jumlah_pesanan, sum(shipping_fee) as total_ongkir\nfrom app.orders\ngroup by channel\norder by channel;", note: "Tiga baris: android 5.426 pesanan, ios 2.361, web 4.220, jumlahnya 12.007. Query ini tidak memakai fitur khusus PostgreSQL (tanpa LIMIT, tanpa ::), jadi bisa dijalankan apa adanya di SQL analytics endpoint." }],
    },
    {
      title: "Warehouse: T-SQL penuh dan transaksi",
      html: `<p><b>Fabric Warehouse</b> adalah gudang data relasional yang dikerjakan dengan T-SQL. Berbeda dengan SQL analytics endpoint, warehouse mendukung DDL dan DML penuh (CREATE TABLE, INSERT, UPDATE, DELETE, MERGE, TRUNCATE) dan <b>transaksi ACID lintas tabel</b>. Datanya tetap disimpan sebagai tabel Delta di OneLake. Dokumentasi menyebut kasus terbaiknya adalah star schema atau snowflake schema dan data mart perusahaan.</p>
<p>Cara memuat data: <code>COPY INTO</code> dari berkas, INSERT, CREATE TABLE AS SELECT (CTAS), pipeline, dan dataflow. Warehouse juga bisa membaca tabel lakehouse di workspace yang sama dengan nama tiga bagian <code>database.skema.tabel</code>.</p>
<pre>BEGIN TRAN;
UPDATE dbo.fact_order_line SET net_amount = net_amount - 1000 WHERE order_id = 100002;
UPDATE dbo.dim_customer SET segment = 'Gold' WHERE customer_id = 42;
COMMIT TRAN;</pre>
<p>Kedua UPDATE berhasil bersama atau batal bersama. Perilaku yang perlu diketahui:</p>
<ul><li>Semua transaksi memakai <i>snapshot isolation</i>: transaksi melihat data seperti saat ia dimulai.</li>
<li>Kunci (<i>lock</i>) dipasang per tabel. Dua transaksi yang mengubah baris berbeda di tabel yang sama tetap bisa bentrok; yang commit belakangan dibatalkan dan harus diulang.</li>
<li>Savepoint dan transaksi terdistribusi tidak didukung.</li>
<li>PRIMARY KEY, UNIQUE, dan FOREIGN KEY hanya boleh ditambahkan dengan <code>NOT ENFORCED</code>, artinya tidak diperiksa. Duplikat tidak ditolak, jadi pemeriksaan kualitas data tetap tugasmu.</li></ul>`,
    },
    {
      title: "Memilih Lakehouse, Warehouse, atau Eventhouse",
      html: `<p>Microsoft punya panduan keputusan resmi (<i>decision guide</i>). Untuk lakehouse lawan warehouse, panduannya berisi tiga pertanyaan:</p>
<ol><li><b>Cara mengembangkan:</b> Spark (Python, Scala, Spark SQL, R) → Lakehouse. T-SQL → Warehouse.</li>
<li><b>Butuh transaksi lintas tabel?</b> Ya → Warehouse. Tidak → Lakehouse.</li>
<li><b>Jenis data:</b> terstruktur dan tidak terstruktur, atau belum yakin → Lakehouse. Hanya terstruktur → Warehouse.</li></ol>
<p>Panduan pemilihan tempat penyimpanan data menambah pilihan lain:</p>
<div class="tw"><table class="t"><tr><th>Kebutuhan</th><th>Pilihan</th></tr>
<tr><td>Data peristiwa yang terus berdatangan dan sangat rinci (log, telemetri, sensor) untuk analisis interaktif</td><td>Eventhouse</td></tr>
<tr><td>Database operasional OLTP</td><td>SQL database di Fabric</td></tr>
<tr><td>Gudang data perusahaan, BI berbasis SQL, transaksi SQL penuh</td><td>Warehouse</td></tr>
<tr><td>Data besar dan machine learning (model prediksi), data tidak terstruktur sampai terstruktur, data engineering</td><td>Lakehouse</td></tr></table></div>
<p><b>Eventhouse</b> berisi database KQL. KQL (Kusto Query Language) adalah bahasa query yang dipakai di Eventhouse.</p>
<p>Keduanya juga bisa dipakai bersama: data mendarat dan dibersihkan di lakehouse dengan Spark, lalu tabel akhir disajikan di warehouse untuk laporan SQL. Untuk TokoKita, tim yang terbiasa T-SQL dan perlu memperbarui tabel fakta dan dimensi dalam satu transaksi memilih Warehouse.</p>`,
    },
    {
      title: "Shortcut: memakai data tanpa menyalin",
      html: `<p><b>Shortcut</b> adalah objek di OneLake yang menunjuk ke lokasi penyimpanan lain. Dokumentasi menyamakannya dengan <i>symbolic link</i> (tautan simbolik): shortcut tampil sebagai folder, tetapi datanya tetap di tempat asal. Kalau data sumber berubah, perubahannya langsung terlihat lewat shortcut.</p>
<ul><li><b>Shortcut internal</b> menunjuk ke item Fabric lain, misalnya lakehouse, warehouse, atau database KQL, di workspace yang sama atau berbeda. Akses diperiksa dengan identitas pengguna yang membaca.</li>
<li><b>Shortcut eksternal</b> menunjuk ke ADLS Gen2, Azure Blob Storage, Amazon S3, penyimpanan yang kompatibel dengan S3, Google Cloud Storage, Dataverse, tabel Iceberg, OneDrive dan SharePoint. Lokasi di jaringan kantor bisa dijangkau lewat on-premises data gateway (program penghubung yang dipasang di jaringan itu). Shortcut ADLS dan S3 memakai <i>connection</i> (koneksi tersimpan berisi cara masuk ke sumber).</li></ul>
<p>Aturan di lakehouse: di folder Tables, shortcut hanya boleh di tingkat teratas, dan kalau tujuannya tabel Delta, shortcut itu dikenali sebagai tabel. Di folder Files, shortcut boleh di tingkat mana pun.</p>
<p>Kesalahan umum: menghapus berkas <b>di dalam</b> shortcut. Menghapus shortcut-nya aman, data tujuan tetap ada. Tetapi menghapus berkas atau folder di dalam shortcut, kalau kamu punya izin tulis di sumber, ikut menghapus data di sumber.</p>`,
    },
    {
      title: "Mirroring: replika database di OneLake",
      html: `<p><b>Mirroring</b> terus-menerus mereplikasi data dari database di luar Fabric ke OneLake, hampir seketika, tanpa kamu membangun pipeline. Ada tiga jenis:</p>
<ul><li><b>Database mirroring</b>: menyalin database atau tabel ke OneLake sebagai tabel Delta. Sumbernya antara lain Azure SQL Database, SQL Server, Azure Database for PostgreSQL, Snowflake, Oracle, dan Google BigQuery. Azure Database for MySQL masih <b>pratinjau (preview)</b>.</li>
<li><b>Metadata mirroring</b>: hanya menyinkronkan katalog (nama skema dan tabel), lalu membaca datanya lewat shortcut tanpa menyalin, misalnya untuk Azure Databricks.</li>
<li><b>Open mirroring</b>: aplikasi buatanmu menulis perubahan data ke zona pendaratan, dan Fabric menggabungkannya ke tabel Delta.</li></ul>
<p>Database hasil mirroring mendapat SQL analytics endpoint yang hanya membaca. Biayanya: komputasi untuk mereplikasi tidak memakai kapasitas, dan ada penyimpanan mirroring gratis 1 TB untuk setiap CU yang dibeli (F64 berarti 64 TB). Query ke data hasil mirroring tetap ditagih seperti biasa, dan mirroring butuh kapasitas yang sedang berjalan.</p>
<p>Bedanya dengan shortcut: shortcut tidak menyalin apa pun, cocok untuk berkas yang sudah ada di data lake lain. Database mirroring membuat salinan Delta dari database operasional, sehingga query analitik tidak membebani database aslinya.</p>`,
    },
    {
      title: "Direct Lake di Power BI",
      html: `<p>Di bab model untuk BI, model semantik Power BI dibaca oleh visual. <b>Direct Lake</b> adalah mode penyimpanan tabel di model semantik yang memuat tabel Delta dari OneLake langsung ke memori. Bandingkan tiga mode:</p>
<ul><li><b>Import</b>: menyalin seluruh data ke model saat refresh. Cepat dibaca, tetapi refresh lama untuk data besar.</li>
<li><b>DirectQuery</b>: setiap query visual diterjemahkan dan dijalankan di database sumber. Menurut dokumentasi, biasanya lebih lambat daripada Import dan Direct Lake.</li>
<li><b>Direct Lake</b>: query diproses mesin yang sama dengan Import (VertiPaq), tetapi refresh hanya menyalin metadata versi terbaru tabel Delta. Proses ini disebut <i>framing</i> dan bisa selesai dalam beberapa detik.</li></ul>
<p>Ada dua pilihan Direct Lake. <b>Direct Lake on OneLake</b> membaca tabel Delta dari satu atau beberapa item dan tidak pernah beralih ke DirectQuery. <b>Direct Lake on SQL</b> memakai SQL analytics endpoint satu item, dan beralih ke DirectQuery kalau tabel tidak bisa dibaca langsung, misalnya kalau sumbernya view SQL. Direct Lake butuh kapasitas Fabric (F), dan dokumentasi menyebutnya pilihan ideal untuk lapisan gold di arsitektur medallion.</p>`,
    },
    {
      title: "Mencoba Fabric: trial gratis 60 hari",
      html: `<p>Menurut halaman resmi trial Fabric:</p>
<ul><li>Trial gratis selama <b>60 hari</b>, berupa kapasitas F4 (4 CU) atau F64 (64 CU), dengan penyimpanan sampai 1 TB di OneLake. Kalau kamu belum punya lisensi PPU, kamu juga mendapat trial individu Power BI.</li>
<li>Semua workload bisa dipakai, tetapi Copilot (asisten AI Microsoft) dan beberapa fitur AI lain tidak tersedia.</li>
<li>Cara memulai: masuk ke <code>app.fabric.microsoft.com</code>, klik foto profil di kanan atas, pilih <b>Start trial</b> atau <b>Free trial</b>, pilih region, lalu <b>Activate</b>. Pastikan workspace latihanmu memakai tipe <b>Fabric Trial</b>.</li>
<li>Setelah 60 hari, item non-Power BI seperti lakehouse dan notebook tidak bisa dipakai lagi. Isinya disimpan 7 hari dan bisa diaktifkan lagi dengan memindahkan workspace ke kapasitas berbayar.</li>
<li>Trial ditujukan untuk evaluasi, bukan produksi. Bisa tidaknya kamu memulai trial bergantung pada pengaturan tenant dan batas jumlah trial per tenant.</li></ul>
<p>Jalur biasa memakai akun kerja. Kalau kamu tidak punya akun kerja, Microsoft punya panduan resmi untuk email pribadi: buat akun Azure dengan email pribadimu (mungkin diminta nomor telepon dan metode pembayaran untuk verifikasi, tanpa tagihan kecuali kamu meningkatkan ke langganan berbayar), buat pengguna baru di Microsoft Entra ID, lalu masuk ke Fabric dengan pengguna itu dan aktifkan trial. Karena trial hanya 60 hari, mulailah saat kamu siap berlatih rutin menjelang DP-700.</p>`,
    },
  ],
  tsql: [
    { pg: "select … from app.orders", tsql: "SELECT … FROM tokokita_lh.dbo.orders", note: "Di Fabric, tabel lakehouse dan warehouse di workspace yang sama bisa dirujuk dengan nama tiga bagian database.skema.tabel, lalu di-JOIN dalam satu query. Skema bawaan adalah dbo." },
    { pg: "begin; update …; update …; commit;", tsql: "BEGIN TRAN; UPDATE …; UPDATE …; COMMIT TRAN;", note: "Hanya di Warehouse; SQL analytics endpoint tidak bisa mengubah data. Warehouse selalu memakai snapshot isolation (perintah mengganti isolation level diabaikan), mengunci per tabel, dan tidak mendukung savepoint maupun transaksi bernama. Mesin Dojo sendiri membungkus setiap jawaban dalam transaksi, jadi BEGIN/COMMIT tidak bisa dijalankan di sini." },
    { pg: "create table t (id int primary key, …)", tsql: "CREATE TABLE dbo.t (id int NOT NULL, …);\nALTER TABLE dbo.t ADD CONSTRAINT pk_t PRIMARY KEY NONCLUSTERED (id) NOT ENFORCED;", note: "PostgreSQL menolak nilai dobel di primary key. Fabric Warehouse hanya menerima PRIMARY KEY dan UNIQUE dengan NONCLUSTERED dan NOT ENFORCED, FOREIGN KEY dengan NOT ENFORCED, dan semuanya ditambahkan lewat ALTER TABLE, tidak di dalam CREATE TABLE. Nilai dobel tidak ditolak." },
    { pg: "create table gold.t as select …", tsql: "CREATE TABLE dbo.t AS SELECT …", note: "Fabric Warehouse mendukung CREATE TABLE AS SELECT (CTAS): tabel baru diisi hasil SELECT, dengan kolom dan tipe mengikuti hasil SELECT itu." },
    { pg: "text, timestamp", tsql: "varchar, datetime2", note: "Tabel di Fabric Warehouse tidak mendukung nvarchar, nchar, datetime, money, dan tinyint. Dokumentasi menyarankan varchar, char, datetime2, decimal, dan smallint sebagai gantinya. Presisi datetime2 dibatasi 6 digit pecahan detik." },
    { pg: "with recursive …", tsql: "(tidak didukung)", note: "Daftar batasan T-SQL Fabric Warehouse memuat recursive queries, juga trigger dan sinonim. Hirarki seperti atasan karyawan (bab CTE rekursif) harus dikerjakan dengan cara lain." },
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
    "Direct Lake memuat tabel Delta langsung ke model semantik; refresh-nya hanya framing metadata.",
    "Trial Fabric gratis 60 hari (F4 atau F64, sampai 1 TB OneLake), untuk evaluasi, tanpa Copilot.",
  ],
  drills: [
    {
      id: "cloud-02-01", kind: "choice",
      prompt: "Tim penjualan dan tim gudang TokoKita masing-masing ingin \"OneLake sendiri\" di tenant perusahaan. Apa yang benar menurut dokumentasi Fabric?",
      options: [
        "Bisa, setiap workspace mendapat OneLake terpisah",
        "Tidak bisa. Setiap tenant punya tepat satu OneLake; tim memisahkan data dan akses dengan workspace (dan domain)",
        "Bisa, asalkan setiap tim membeli kapasitas sendiri",
        "Tidak perlu, karena OneLake hanya untuk Power BI",
      ],
      answer: 1,
      why: "OneLake dibuat otomatis satu per tenant, tidak bisa dihapus, dan tidak bisa dibuat lebih dari satu. Pemisahan kepemilikan dan akses dilakukan dengan workspace, masing-masing dengan admin dan perannya sendiri.",
      hint: "Ingat akar OneLake: tenant.",
    },
    {
      id: "cloud-02-02", kind: "choice",
      prompt: "Kamu punya lisensi Power BI Pro, tetapi tombol untuk membuat lakehouse tidak bisa dipakai di workspace-mu. Apa penyebab paling mungkin?",
      options: [
        "Lisensi Pro terlalu mahal untuk lakehouse",
        "Workspace belum dipasangkan ke kapasitas Fabric (F) atau kapasitas trial; Pro tidak menyediakan kapasitas Fabric",
        "Lakehouse hanya bisa dibuat lewat Azure Portal",
        "Lakehouse hanya bisa dibuat di My workspace",
      ],
      answer: 1,
      why: "Item non-Power BI seperti lakehouse, warehouse, dan notebook butuh workspace di kapasitas F atau trial. Lisensi Pro dan PPU adalah lisensi per pengguna untuk Power BI, bukan kapasitas.",
      hint: "Bedakan lisensi per pengguna dan kapasitas.",
    },
    {
      id: "cloud-02-03", kind: "choice",
      prompt: "Kamu mengunggah <code>orders.csv</code> ke folder <b>Files</b> sebuah lakehouse. Di SQL analytics endpoint, tabelnya tidak muncul. Langkah apa yang benar?",
      options: [
        "Tunggu satu jam; metadata endpoint selalu terlambat",
        "Jalankan CREATE TABLE di SQL analytics endpoint",
        "Ubah berkas itu menjadi tabel Delta di folder Tables, misalnya dengan Load to tables",
        "Ganti nama berkas menjadi orders.parquet",
      ],
      answer: 2,
      why: "SQL analytics endpoint hanya menampilkan tabel Delta di folder Tables; berkas di Files tidak pernah tampil. Load to tables mengubah CSV atau Parquet menjadi tabel Delta. CREATE TABLE tidak bisa dijalankan di endpoint, dan Parquet biasa di Files juga tidak tampil.",
      hint: "Folder mana yang dikenali sebagai tabel?",
    },
    {
      id: "cloud-02-04", kind: "choice",
      prompt: "Analis menjalankan <code>UPDATE dbo.orders SET status = 'returned' WHERE order_id = 100005</code> di SQL analytics endpoint sebuah lakehouse, dan perintahnya gagal. Kenapa, dan apa jalan keluarnya?",
      options: [
        "Salah ketik; T-SQL memakai UPDATE TABLE",
        "SQL analytics endpoint hanya membaca. Ubah data lewat Spark (notebook) di lakehouse, atau simpan tabelnya di Warehouse kalau timnya bekerja dengan T-SQL",
        "Tabel lakehouse harus di-refresh dulu",
        "UPDATE hanya bisa dijalankan oleh Admin workspace",
      ],
      answer: 1,
      why: "Endpoint ini tidak mendukung INSERT, UPDATE, atau DELETE. Dokumentasi menyarankan beralih ke lakehouse dan memakai Spark untuk mengubah data. Warehouse adalah pilihan untuk DML T-SQL.",
      hint: "Apa arti \"read-only\"?",
    },
    {
      id: "cloud-02-05", kind: "choice", level: "wawancara",
      prompt: "Gaya DP-700: tim data TokoKita terbiasa T-SQL. Setiap malam mereka memperbarui <code>fact_order_line</code> dan <code>dim_customer</code>, dan kedua tabel harus berubah bersama atau tidak sama sekali. Tempat penyimpanan apa yang dipilih?",
      options: ["Lakehouse", "Warehouse", "Eventhouse", "Folder Files dengan shortcut"],
      answer: 1,
      why: "Panduan keputusan resmi: pengembangan dengan T-SQL → Warehouse, dan butuh transaksi lintas tabel → Warehouse. Lakehouse tidak mendukung transaksi lintas tabel.",
      hint: "Dua pertanyaan pertama di panduan keputusan: cara mengembangkan dan transaksi.",
    },
    {
      id: "cloud-02-06", kind: "choice",
      prompt: "Gaya DP-700: tim data science TokoKita mengolah berkas JSON aktivitas pengguna, foto produk, dan CSV dari pemasok. Mereka menulis PySpark (Spark dengan bahasa Python) di notebook. Tempat penyimpanan apa yang dipilih?",
      options: ["Warehouse", "SQL database di Fabric", "Lakehouse", "Model semantik Power BI"],
      answer: 2,
      why: "Data tidak terstruktur dan semi-terstruktur bercampur, dan pengembangannya dengan Spark: panduan resmi mengarah ke Lakehouse.",
      hint: "Lihat pertanyaan tentang cara mengembangkan dan jenis data.",
    },
    {
      id: "cloud-02-07", kind: "choice",
      prompt: "Gaya DP-700: aplikasi TokoKita mengirim jutaan catatan log per jam. Tim operasional ingin mencari pola dalam hitungan detik dan menganalisis deret waktu dengan KQL. Tempat penyimpanan apa yang dipilih?",
      options: ["Warehouse", "Eventhouse", "Lakehouse dengan folder Files", "SQL analytics endpoint"],
      answer: 1,
      why: "Panduan pemilihan tempat penyimpanan: data peristiwa yang terus berdatangan dan sangat rinci untuk analisis interaktif → Eventhouse, dengan bahasa query KQL. Dokumentasi Eventhouse menyebut telemetri, log, deret waktu, dan data sensor.",
      hint: "Item mana yang berisi database KQL?",
    },
    {
      id: "cloud-02-08", kind: "choice",
      prompt: "Partner logistik menyimpan data pengiriman di bucket Amazon S3 miliknya dan terus memperbaruinya. TokoKita ingin memakainya di lakehouse tanpa menyalin dan tanpa membangun pipeline. Fitur apa yang dipakai?",
      options: ["Mirroring", "Shortcut Amazon S3", "Load to tables", "Copy activity di pipeline"],
      answer: 1,
      why: "Shortcut menunjuk ke lokasi data lain tanpa menyalin, dan perubahan di sumber langsung terlihat. Amazon S3 termasuk sumber shortcut eksternal. Pipeline dan Load to tables menyalin data.",
      hint: "Fitur mana yang berperilaku seperti symbolic link?",
    },
    {
      id: "cloud-02-09", kind: "choice",
      prompt: "Database pesanan TokoKita berjalan di Azure SQL Database. Tim analitik ingin salinan yang hampir seketika di OneLake sebagai tabel Delta, tanpa membangun pipeline, supaya query laporan tidak membebani database aplikasi. Fitur apa yang dipakai?",
      options: ["Shortcut ADLS Gen2", "Database mirroring", "Direct Lake", "Ekspor CSV harian ke Files"],
      answer: 1,
      why: "Database mirroring terus-menerus mereplikasi database seperti Azure SQL Database ke OneLake sebagai tabel Delta. Database aplikasi tidak menerima query laporan, karena query diarahkan ke salinan di OneLake.",
      hint: "Kata kuncinya: salinan, hampir seketika, dari database.",
    },
    {
      id: "cloud-02-10", kind: "choice",
      prompt: "Di lakehouse ada shortcut <code>Files/pengiriman</code> yang menunjuk ke akun ADLS Gen2 partner, dan kamu punya izin tulis di sana. Mana tindakan yang <b>tidak</b> menghapus data di akun partner?",
      options: [
        "Menghapus folder Files/pengiriman/2025-10 di dalam shortcut",
        "Menghapus berkas Files/pengiriman/2025-10/data.csv",
        "Menghapus shortcut Files/pengiriman itu sendiri",
        "Ketiganya sama-sama menghapus data di akun partner",
      ],
      answer: 2,
      why: "Shortcut adalah objek terpisah dari tujuannya. Menghapus shortcut hanya menghapus objek shortcut. Menghapus berkas atau folder di dalam shortcut, kalau kamu punya izin tulis, ikut menghapus data di sumber.",
      hint: "Bedakan menghapus penunjuknya dan menghapus isi yang ditunjuk.",
    },
    {
      id: "cloud-02-11", kind: "choice",
      prompt: "Apa yang dikerjakan refresh pada model semantik Direct Lake?",
      options: [
        "Menyalin seluruh isi tabel Delta ke model, seperti Import",
        "Menyalin metadata versi terbaru tabel Delta (framing), sehingga biasanya selesai dalam beberapa detik",
        "Meneruskan setiap query visual ke database sumber",
        "Mengubah tabel Delta menjadi CSV",
      ],
      answer: 1,
      why: "Refresh Direct Lake hanya menganalisis metadata versi terbaru tabel Delta dan memperbarui rujukan ke berkasnya di OneLake. Import menyalin seluruh data; DirectQuery meneruskan query ke sumber.",
      hint: "Ingat istilah framing.",
    },
    {
      id: "cloud-02-12", kind: "choice",
      prompt: "Mana pernyataan yang benar tentang trial Fabric gratis menurut halaman resmi?",
      options: [
        "Berlaku 30 hari dan termasuk Copilot",
        "Berlaku 60 hari, berupa kapasitas F4 atau F64, penyimpanan sampai 1 TB di OneLake, dan tidak termasuk Copilot",
        "Berlaku selamanya selama datanya di bawah 1 TB",
        "Bisa langsung dipakai untuk beban kerja produksi",
      ],
      answer: 1,
      why: "Trial berlaku 60 hari, berupa kapasitas F4 (4 CU) atau F64 (64 CU), dengan penyimpanan sampai 1 TB di OneLake. Copilot tidak tersedia, dan dokumentasi menyebut trial untuk evaluasi, bukan produksi.",
      hint: "Baca lagi bagian trial.",
    },
    {
      id: "cloud-02-13", kind: "sql",
      prompt: "Laporan ini nanti dijalankan di SQL analytics endpoint, jadi tulis tanpa fitur khusus PostgreSQL. Dari <code>app.orders</code>, tampilkan <code>channel</code>, jumlah pesanan berstatus <code>completed</code>, dan jumlah <code>shipping_fee</code>-nya per channel.",
      start: "select channel\nfrom app.orders\n",
      solution: "select channel, count(*) as jumlah_selesai, sum(shipping_fee) as ongkir_selesai\nfrom app.orders\nwhere status = 'completed'\ngroup by channel",
      why: "WHERE, GROUP BY, COUNT, dan SUM ditulis sama di PostgreSQL dan T-SQL. Hasilnya android 4.904 pesanan, ios 2.137, web 3.838. Di lakehouse, tabelnya tinggal dirujuk sebagai dbo.orders.",
      hint: "Saring status dengan WHERE, lalu GROUP BY channel.",
    },
    {
      id: "cloud-02-14", kind: "fix",
      prompt: "Analis menyalin query ini dari laporan lama. Di PostgreSQL, dan juga di warehouse Fabric dengan collation bawaannya, hasilnya kosong. Perbaiki supaya menghitung pesanan selesai per channel.",
      start: "select channel, count(*) as jumlah_selesai\nfrom app.orders\nwhere status = 'Completed'\ngroup by channel",
      solution: "select channel, count(*) as jumlah_selesai\nfrom app.orders\nwhere status = 'completed'\ngroup by channel",
      why: "Nilai status di app.orders ditulis huruf kecil, dan ada 0 pesanan dengan status 'Completed'. PostgreSQL dan collation bawaan Fabric (Latin1_General_100_BIN2_UTF8) sama-sama membedakan huruf besar dan kecil.",
      hint: "Periksa penulisan nilai status di kamus data.",
    },
    {
      id: "cloud-02-15", kind: "build",
      prompt: "Di SQL analytics endpoint kamu tidak bisa membuat tabel, tetapi bisa membuat view. Buat skema <code>gold</code> dan view <code>gold.v_pesanan_per_status</code> berisi kolom <code>status</code>, <code>jumlah_pesanan</code>, dan <code>total_ongkir</code> (jumlah <code>shipping_fee</code>) dari <code>app.orders</code>, satu baris per status.",
      start: "create schema gold;\ncreate view gold.v_pesanan_per_status as\nselect …;",
      solution: "create schema gold;\ncreate view gold.v_pesanan_per_status as\nselect status, count(*) as jumlah_pesanan, sum(shipping_fee) as total_ongkir\nfrom app.orders\ngroup by status;",
      verify: "select status, jumlah_pesanan, total_ongkir from gold.v_pesanan_per_status order by status;",
      why: "View hanya menyimpan definisi query, jadi boleh dibuat di endpoint yang hanya membaca. Isinya lima baris; terbanyak completed dengan 10.879 pesanan. Di T-SQL, CREATE VIEW harus menjadi perintah pertama di batch-nya (kelompok perintah yang dikirim sekaligus), jadi CREATE SCHEMA dijalankan terpisah lebih dulu.",
      hint: "create view … as select status, count(*), sum(shipping_fee) … group by status",
    },
    {
      id: "cloud-02-16", kind: "paste",
      prompt: "Opsional, butuh trial Fabric. (1) Jalankan perintah PowerShell di bawah untuk membuat <code>pesanan_contoh.csv</code> berisi 8 pesanan pertama TokoKita. (2) Di workspace bertipe Fabric Trial, buat lakehouse <code>tokokita_lh</code>, unggah berkas itu ke folder Files, lalu pilih <b>Load to tables</b> → <b>New table</b> dengan nama <code>pesanan_contoh</code> (biarkan header dicentang, pemisah koma). (3) Buka <b>Analyze data with</b> → <b>SQL analytics endpoint</b>, buat <b>New SQL query</b>, jalankan <code>SELECT status, COUNT(*) AS jumlah, SUM(CAST(shipping_fee AS int)) AS ongkir FROM pesanan_contoh GROUP BY status ORDER BY status;</code>, lalu salin baris hasilnya ke sini.",
      command: `Set-Content -Encoding ascii "$HOME\\Downloads\\pesanan_contoh.csv" "order_id,channel,status,shipping_fee", "100001,web,completed,15000", "100002,web,completed,18000", "100003,android,completed,15000", "100004,ios,completed,12000", "100005,android,cancelled,18000", "100006,android,completed,12000", "100007,web,completed,12000", "100008,ios,completed,12000"`,
      expect: String.raw`(?=[\s\S]*cancelled\D+1\D+18[.,]?000\b)(?=[\s\S]*completed\D+7\D+96[.,]?000\b)`,
      sampleOutput: "status\tjumlah\tongkir\ncancelled\t1\t18000\ncompleted\t7\t96000",
      why: "Load to tables mengubah CSV di Files menjadi tabel Delta di Tables, dan tabel itu langsung muncul di SQL analytics endpoint. Angkanya sama dengan 8 pesanan pertama di app.orders: 1 cancelled dengan ongkir 18.000 dan 7 completed dengan ongkir 96.000. CAST dipakai supaya query tetap jalan apa pun tipe kolom yang ditebak Load to tables.",
      hint: "Kalau tabel belum muncul, tunggu sebentar lalu muat ulang halaman; metadata endpoint diperbarui otomatis. Nama tabel hanya boleh huruf kecil, angka, dan garis bawah. -Encoding ascii mencegah PowerShell menulis penanda BOM di awal berkas.",
    },
    {
      id: "cloud-02-17", kind: "paste",
      prompt: "Opsional, butuh trial Fabric. Di workspace yang sama, buat warehouse <code>tokokita_wh</code>, buka <b>New SQL query</b>, jalankan seluruh perintah T-SQL di bawah sekaligus, lalu salin baris hasil SELECT terakhir ke sini.",
      command: `CREATE TABLE dbo.pesanan_contoh (order_id int NOT NULL, channel varchar(10) NOT NULL, status varchar(20) NOT NULL, shipping_fee decimal(12,2) NOT NULL);
INSERT INTO dbo.pesanan_contoh VALUES (100001, 'web', 'completed', 15000);
INSERT INTO dbo.pesanan_contoh VALUES (100002, 'web', 'completed', 18000);
INSERT INTO dbo.pesanan_contoh VALUES (100003, 'android', 'completed', 15000);
INSERT INTO dbo.pesanan_contoh VALUES (100004, 'ios', 'completed', 12000);
INSERT INTO dbo.pesanan_contoh VALUES (100005, 'android', 'cancelled', 18000);
BEGIN TRAN;
UPDATE dbo.pesanan_contoh SET status = 'returned' WHERE order_id = 100002;
ROLLBACK TRAN;
SELECT status, COUNT(*) AS jumlah FROM dbo.pesanan_contoh GROUP BY status ORDER BY status;`,
      expect: String.raw`(?![\s\S]*returned)(?=[\s\S]*cancelled\D+1\b)(?=[\s\S]*completed\D+4\b)`,
      sampleOutput: "status\tjumlah\ncancelled\t1\ncompleted\t4",
      why: "Warehouse menerima CREATE TABLE, INSERT, dan UPDATE, yang semuanya ditolak SQL analytics endpoint. UPDATE di dalam transaksi dibatalkan oleh ROLLBACK TRAN, jadi pesanan 100002 tetap completed dan tidak ada baris returned. Tipe varchar dan decimal dipakai karena tabel warehouse tidak mendukung nvarchar dan money.",
      hint: "Kalau CREATE TABLE gagal karena tabel sudah ada, jalankan dulu DROP TABLE dbo.pesanan_contoh. Kalau hasilnya memuat returned, periksa apakah baris ROLLBACK TRAN ikut dijalankan.",
    },
    {
      id: "cloud-02-18", kind: "explain",
      prompt: "Jelaskan dengan kalimatmu sendiri perbedaan shortcut dan database mirroring di Fabric, dan beri satu contoh kapan TokoKita memakai masing-masing.",
      model: "Shortcut hanya menunjuk ke data yang sudah ada di tempat lain, di OneLake atau di penyimpanan luar seperti ADLS Gen2 dan Amazon S3. Tidak ada data yang disalin; perubahan di sumber langsung terlihat, dan menghapus shortcut tidak menghapus sumbernya. TokoKita memakai shortcut untuk membaca berkas pengiriman partner di bucket S3, atau tabel gold milik tim lain di workspace berbeda. Database mirroring menyalin isi database operasional, misalnya Azure SQL Database pesanan, secara terus-menerus ke OneLake sebagai tabel Delta. Salinan itu punya SQL analytics endpoint, sehingga laporan membaca salinan dan tidak membebani database aplikasi. Komputasi replikasinya tidak memakai kapasitas, dan ada penyimpanan mirroring gratis sesuai ukuran kapasitas.",
      hint: "Pertanyaan kuncinya: apakah datanya disalin, dan dari jenis sumber apa?",
    },
    {
      id: "cloud-02-19", kind: "explain", level: "wawancara",
      prompt: "Pewawancara bertanya: \"Di Fabric, kapan kamu memakai Lakehouse dan kapan Warehouse? Bisakah keduanya dipakai bersama?\"",
      model: "Keduanya menyimpan data sebagai tabel Delta di OneLake dan memakai mesin SQL yang sama, jadi pilihannya bergantung pada cara kerja tim, kebutuhan transaksi, dan jenis data. Saya memilih Lakehouse kalau tim mengembangkan dengan Spark di notebook, datanya bercampur antara terstruktur dan tidak terstruktur, atau untuk lapisan bronze dan silver. Lakehouse otomatis punya SQL analytics endpoint, tetapi endpoint itu hanya membaca. Saya memilih Warehouse kalau tim bekerja dengan T-SQL, butuh INSERT, UPDATE, DELETE, dan MERGE dengan T-SQL, atau butuh transaksi ACID lintas tabel, misalnya memperbarui tabel fakta dan dimensi sekaligus. Keduanya bisa dipakai bersama: data mendarat dan dibersihkan di lakehouse, lalu warehouse membaca tabel lakehouse di workspace yang sama dengan nama tiga bagian dan membangun star schema untuk Power BI. Saya juga ingat bahwa constraint di Warehouse NOT ENFORCED, jadi uji kualitas data tetap diperlukan.",
      hint: "Pakai tiga pertanyaan di panduan keputusan resmi, lalu jelaskan pola gabungannya.",
    },
  ],
};
