// Bagian 6, bab 6: peta layanan data Azure/Fabric, AWS, dan Google Cloud (tiket C06, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Setiap klaim tentang layanan dicek ke halaman resmi pemiliknya (learn.microsoft.com, docs.aws.amazon.com, aws.amazon.com,
// docs.cloud.google.com, azure.microsoft.com) dengan WebFetch pada 27 Nov 2026. Daftar klaim dan URL: docs/riset/2026-11-27-sumber-cloud-06.md.
// Angka TokoKita dihitung dengan tools/query.mjs.
import { drills } from "./soal/cloud-06.js";

export default {
  id: "cloud-06",
  part: "cloud",
  title: "Peta AWS dan GCP untuk data engineer",
  minutes: 75,
  goals: [
    "Memetakan setiap kebutuhan data (penyimpanan objek, gudang data, Spark, orkestrasi, aliran peristiwa, katalog, hak akses) ke layanan Azure/Fabric, AWS, dan Google Cloud.",
    "Memakai halaman perbandingan resmi Microsoft dan Google, dan tahu bahwa padanan di sana bukan pengganti satu lawan satu.",
    "Menulis ulang query dari dialek BigQuery, Redshift, dan T-SQL Fabric Warehouse ke PostgreSQL, dan sebaliknya.",
    "Membedakan hak akses di Entra ID dan Azure RBAC, IAM AWS, dan IAM Google Cloud.",
    "Memilih akun gratis untuk berlatih, termasuk BigQuery sandbox yang tidak meminta kartu kredit.",
  ],
  terms: [
    { term: "layanan terkelola", def: "Layanan cloud yang mesin, pemasangan, pembaruan, dan penambahan kapasitasnya diurus penyedia cloud. Kamu tinggal memakai dan mengatur layanannya." },
    { term: "serverless", def: "Cara memakai layanan tanpa menyiapkan atau mengurus server sendiri. Dokumentasi AWS Glue menjelaskannya sebagai tidak ada infrastruktur yang perlu dikelola." },
    { term: "bucket", def: "Wadah objek (berkas beserta keterangannya) di Amazon S3 dan Google Cloud Storage. Nama dan lokasinya dipilih saat bucket dibuat." },
    { term: "padanan layanan", def: "Layanan di cloud lain yang memenuhi kebutuhan yang sama. Halaman perbandingan resmi menegaskan padanan tidak selalu punya fitur yang sama persis." },
    { term: "free tier", def: "Program pemakaian gratis dari penyedia cloud, biasanya berupa kredit untuk waktu terbatas dan jatah gratis bulanan untuk layanan tertentu." },
    { term: "bigquery sandbox", def: "Cara memakai BigQuery tanpa kartu kredit dan tanpa akun penagihan, dengan batas penyimpanan, batas query bulanan, dan tabel yang otomatis terhapus setelah 60 hari." },
  ],
  introduces: [],
  sections: [
    {
      title: "Satu kebutuhan, tiga nama layanan",
      html: `<p>Banyak perusahaan memakai <b>Amazon Web Services</b> (AWS) atau <b>Google Cloud</b> (disingkat GCP di judul bab ini). Kebutuhannya sama: menyimpan berkas, gudang data, Spark, penjadwalan pipeline, data yang datang terus-menerus, katalog data, dan hak akses. Yang berbeda nama dan detail layanannya.</p>
<p>Hampir semua layanan di bab ini adalah <b>layanan terkelola</b> (<i>managed service</i>): penyedia cloud mengurus mesin, pemasangan, dan pembaruannya; kamu tinggal mengatur dan memakainya.</p>
<p>Peta di bab ini disusun dari halaman perbandingan resmi Microsoft (<i>Azure for AWS professionals</i>, <i>Compare AWS and Azure analytics services</i>, <i>Google Cloud to Azure services comparison</i>) dan Google (<i>Compare AWS and Azure services to Google Cloud</i>), dicek 27 November 2026. Microsoft menulis bahwa tidak setiap pasangan layanan punya fitur yang sama persis, dan bahwa pemindahan platform analitik tidak boleh dikerjakan sebagai daftar penggantian satu lawan satu. Jadi peta ini titik awal, bukan jawaban akhir.</p>
<p>Satuan wadahnya berbeda. AWS memakai <b>akun AWS</b>; menurut Microsoft, Azure memakai <b>subscription</b> yang mirip dengan akun AWS; Google Cloud memakai <b>project</b>, yang bisa dikelompokkan dalam folder dan organisasi. Di Fabric, item berada di <b>workspace</b>, dan setiap workspace memakai kapasitas yang terikat ke satu <i>region</i> (lokasi pusat data).</p>`,
      examples: [],
    },
    {
      title: "Penyimpanan objek: S3, Cloud Storage, ADLS, dan OneLake",
      html: `<p>Ketiga cloud punya <i>object storage</i> (penyimpanan objek) untuk data lake.</p>
<ul><li><b>Amazon S3</b> (<i>Simple Storage Service</i>). Menurut dokumentasi AWS, <i>object</i> adalah berkas beserta metadata yang menjelaskannya, dan <b><i>bucket</i></b> adalah wadah objek. Setiap objek punya <i>key</i> (kunci), yaitu nama unik objek di dalam bucket. Saat membuat bucket, kamu memilih nama dan <i>Region</i>; keduanya tidak bisa diubah sesudahnya. Bucket biasa berstruktur datar; bagian depan key seperti <code>raw/orders/</code> disebut <i>prefix</i> dan tampil seperti folder.</li>
<li><b>Google Cloud Storage</b>: layanan penyimpanan terkelola yang menyimpan data sebagai objek di dalam bucket. Setiap bucket milik satu project.</li>
<li><b>Azure Data Lake Storage</b> (ADLS; dokumentasi lama dan nama API-nya memakai sebutan Gen2): kemampuan analitik di atas Azure Blob Storage yang diaktifkan lewat <i>hierarchical namespace</i> (susunan folder bertingkat sungguhan), sehingga mengganti nama satu folder cukup satu operasi.</li>
<li><b>OneLake</b>: data lake bawaan setiap <i>tenant</i> (lingkungan satu organisasi) Fabric, dibangun di atas ADLS dan bisa diakses dengan API ADLS Gen2. Shortcut OneLake bisa menunjuk data di S3 dan Google Cloud Storage tanpa menyalinnya.</li></ul>
<p>Microsoft memasangkan S3 dengan Blob Storage atau ADLS, dan menulis bahwa OneLake bukan pengganti umum untuk setiap pemakaian S3.</p>`,
      examples: [],
    },
    {
      title: "Gudang data: Fabric Warehouse, Redshift, dan BigQuery",
      html: `<ul><li><b>Fabric Data Warehouse</b>: gudang data relasional di atas data lake. Datanya disimpan sebagai tabel Delta di OneLake, query-nya ditulis dengan <b>T-SQL</b>, dan penyimpanan terpisah dari komputasi.</li>
<li><b>Amazon Redshift</b>: gudang data terkelola untuk data sampai skala petabyte. Bisa dipakai sebagai <i>Redshift Serverless</i> (tidak ditagih saat menganggur) atau <i>provisioned cluster</i> (server yang kamu pilih ukurannya). Menurut AWS, Redshift berbasis PostgreSQL, tetapi menyimpan data per kolom dan tidak punya sebagian fitur PostgreSQL untuk OLTP, misalnya index sekunder.</li>
<li><b>BigQuery</b>: menurut Google, platform data terkelola yang juga disebut gudang data <b>serverless</b> (tanpa server yang perlu kamu siapkan). Arsitekturnya terdiri dari lapisan penyimpanan dan lapisan komputasi yang bisa bekerja terpisah. Dialek SQL-nya bernama <b>GoogleSQL</b>.</li></ul>
<p><b>Azure Synapse Analytics</b> adalah layanan analitik Azure yang lebih lama, berisi SQL, Spark, dan pipeline. Halaman Google masih memasangkan Redshift dan BigQuery dengan Synapse, sedangkan halaman analitik Microsoft (September 2026) memasangkan Redshift dengan Fabric Data Warehouse.</p>`,
      examples: [],
    },
    {
      title: "Satu query di empat dialek",
      html: `<p>Pindah gudang data berarti pindah dialek SQL. Contoh: jumlah pesanan <code>completed</code> per bulan. Versi PostgreSQL ada di contoh di bawah; padanannya di tiga gudang data lain (nama tabel hanya contoh):</p>
<pre>-- BigQuery (GoogleSQL)
SELECT DATE_TRUNC(order_ts, MONTH) AS bulan, COUNT(*) AS jumlah
FROM \`proyek.tokokita.orders\`
WHERE status = 'completed'
GROUP BY bulan
ORDER BY bulan;

-- Amazon Redshift
SELECT DATE_TRUNC('month', order_ts) AS bulan, COUNT(*) AS jumlah
FROM tokokita.orders
WHERE status = 'completed'
GROUP BY bulan
ORDER BY bulan;

-- Fabric Data Warehouse (T-SQL)
SELECT DATETRUNC(month, order_ts) AS bulan, COUNT(*) AS jumlah
FROM tokokita.orders
WHERE status = 'completed'
GROUP BY DATETRUNC(month, order_ts)
ORDER BY bulan;</pre>
<p>Perbedaannya, menurut dokumentasi resmi masing-masing:</p>
<ul><li><b>BigQuery</b>: <code>DATE_TRUNC(nilai, MONTH)</code>. Urutan argumen terbalik dari PostgreSQL, satuan waktu tanpa kutip, dan menerima DATE, DATETIME, maupun TIMESTAMP. Nama tabel lengkapnya <code>proyek.dataset.tabel</code>, dan nama berkutip ditulis dengan tanda <i>backtick</i> (<code>\`</code>).</li>
<li><b>Redshift</b>: <code>DATE_TRUNC('month', nilai)</code>, sama seperti PostgreSQL. Hasilnya bertipe TIMESTAMP.</li>
<li><b>T-SQL</b>: <code>DATETRUNC(month, nilai)</code>, tanpa garis bawah dan tanpa kutip; berlaku di SQL Server 2022 ke atas dan Fabric Warehouse. <code>GROUP BY</code> di T-SQL tidak boleh memakai alias dari <code>SELECT</code>, sedangkan PostgreSQL dan BigQuery boleh.</li></ul>
<p>Kesalahan umum: menyalin query antargudang data tanpa mengecek urutan argumen fungsi tanggal.</p>`,
      examples: [
        { sql: `select date_trunc('month', order_ts) as bulan, count(*) as jumlah
from app.orders
where status = 'completed'
group by bulan
order by bulan`, note: "22 baris, satu per bulan dari Januari 2024 sampai Oktober 2025. Bulan dengan pesanan completed terbanyak adalah Maret 2025 (673). Query yang sama persis jalan di Redshift; di BigQuery dan T-SQL fungsi tanggalnya harus diganti." },
      ],
    },
    {
      title: "Spark terkelola",
      html: `<ul><li><b>Fabric Data Engineering</b>: lakehouse, notebook, dan <i>Spark job definition</i> (pengaturan untuk menjalankan program Spark), terhubung langsung ke OneLake.</li>
<li><b>Azure Databricks</b>: platform analitik data dan AI; menurut Microsoft, Spark dan Delta Lake awalnya dibuat karyawan Databricks.</li>
<li><b>Amazon EMR</b> (dulu bernama Amazon Elastic MapReduce): platform klaster terkelola untuk menjalankan Apache Hadoop (kerangka kerja open source untuk data besar) dan Apache Spark.</li>
<li><b>AWS Glue</b>: layanan integrasi data <b>serverless</b>. Pekerjaan ETL-nya berjalan di mesin Spark serverless, dan <i>crawler</i>-nya membaca berkas di S3 untuk menebak skemanya lalu mencatatnya di Glue Data Catalog.</li>
<li><b>Managed Service for Apache Spark</b>: nama baru Dataproc di Google Cloud. Menurut catatan rilis Google, Dataproc dan Google Cloud Serverless for Apache Spark disatukan dengan merek ini pada April 2026.</li></ul>
<p>Microsoft memasangkan EMR dengan Azure Databricks dan Fabric Data Engineering, dengan catatan Fabric bukan pengganti langsung untuk setiap klaster EMR.</p>`,
      examples: [],
    },
    {
      title: "Orkestrasi: Data Factory, MWAA, Step Functions",
      html: `<ul><li><b>Data Factory di Fabric</b>: menurut Microsoft, generasi berikutnya dari Azure Data Factory. Isinya pipeline terjadwal atau dipicu peristiwa, serta <i>Copy job</i> dan <i>Dataflow Gen2</i> untuk memindahkan dan mengubah data.</li>
<li><b>Apache Airflow job</b> di Fabric: Airflow terkelola untuk DAG yang ditulis dengan Python, generasi berikutnya dari <i>Workflow Orchestration Manager</i> di Azure Data Factory.</li>
<li><b>Amazon MWAA</b> (<i>Managed Workflows for Apache Airflow</i>): Airflow terkelola di AWS.</li>
<li><b>AWS Step Functions</b>: alur kerja berbentuk <i>state machine</i>; setiap langkahnya (<i>state</i>) bisa memanggil AWS Glue atau layanan lain. Microsoft memasangkannya dengan Azure Logic Apps, bukan Data Factory.</li>
<li><b>Managed Service for Apache Airflow</b>: nama baru Cloud Composer sejak April 2026, dibangun di atas proyek open source Apache Airflow.</li></ul>
<p>Jadi DAG Airflow bisa dijalankan di ketiga cloud. Cek versi Airflow yang didukung: dokumentasi Fabric saat ini menyebut 2.10.5.</p>`,
      examples: [],
    },
    {
      title: "Aliran peristiwa: Eventstreams, Kinesis, Pub/Sub",
      html: `<p>Tabel <code>raw.web_events</code> berisi 23.559 aktivitas pelanggan (1 September sampai 30 Oktober 2025) yang diterima sekaligus. Kalau setiap klik dikirim saat itu juga dan diolah beberapa detik kemudian, datanya disebut <i>streaming</i> (aliran peristiwa): data datang terus-menerus per peristiwa, bukan dikumpulkan lalu diolah per jadwal. Bagian 7 membahasnya, termasuk <b>Apache Kafka</b>, platform open source untuk sistem data waktu nyata.</p>
<ul><li><b>Amazon Kinesis Data Streams</b>: mengumpulkan dan mengolah aliran catatan data secara waktu nyata. Menurut AWS, catatan biasanya bisa dibaca kurang dari satu detik setelah ditulis.</li>
<li><b>Amazon MSK</b> (<i>Managed Streaming for Apache Kafka</i>): menjalankan Apache Kafka versi open source.</li>
<li><b>Azure Event Hubs</b>: platform aliran peristiwa terkelola yang menerima protokol Kafka. Menurut Microsoft, Event Hubs menyediakan <i>endpoint</i> (alamat sambungan) yang kompatibel dengan Kafka, tetapi bukan klaster Apache Kafka.</li>
<li><b>Fabric Eventstreams</b>: memasukkan peristiwa ke Fabric, mengubahnya tanpa kode, lalu mengirimnya misalnya ke lakehouse. Sumbernya bisa Event Hubs, Kinesis, Pub/Sub, atau MSK.</li>
<li><b>Pub/Sub</b>: layanan pesan di Google Cloud. Pengirim disebut <i>publisher</i> dan penerima <i>subscriber</i>. Google juga punya <b>Managed Service for Apache Kafka</b>.</li>
<li><b>Dataflow</b>: pengolahan data streaming dan batch di Google Cloud, dibangun di atas proyek open source Apache Beam.</li></ul>
<p>Saran Microsoft: saat membandingkan, pisahkan penerimaan peristiwa dari pengolahannya.</p>`,
      examples: [],
    },
    {
      title: "Katalog dan tata kelola data",
      html: `<p><b>Katalog data</b> adalah daftar data beserta metadatanya: tabel, kolom, pemilik, dan asal-usul. <b>Tata kelola data</b> adalah aturan dan alat untuk mengatur siapa boleh melihat apa, menandai data sensitif, dan mencatat akses (dibahas di Bagian 7).</p>
<ul><li><b>Microsoft Purview</b>: kumpulan solusi untuk mengatur dan melindungi data, termasuk Data Map dan Unified Catalog. Fabric punya <b>OneLake catalog</b>, dan peran keamanan OneLake bisa membatasi akses sampai baris dan kolom.</li>
<li><b>AWS Glue Data Catalog</b>: tempat metadata pusat yang diisi crawler. <b>AWS Lake Formation</b> mengatur hak akses data lake di S3 sampai tingkat database, tabel, kolom, baris, dan sel.</li>
<li><b>Knowledge Catalog</b>: nama baru Dataplex Universal Catalog di Google Cloud sejak 10 April 2026.</li></ul>
<p>Di bagian ini halaman perbandingan tidak seragam: Google memasangkan Knowledge Catalog dengan Amazon DataZone dan Azure Purview. Microsoft menulis bahwa AWS biasanya menggabungkan beberapa layanan, dan menyarankan kebutuhan tata kelola dipetakan satu per satu, bukan mencari satu padanan.</p>`,
      examples: [],
    },
    {
      title: "Hak akses: Entra ID, IAM AWS, IAM Google Cloud",
      html: `<p>Hak akses menjawab <b>siapa kamu</b> (autentikasi) dan <b>apa yang boleh kamu lakukan</b> (otorisasi).</p>
<ul><li><b>Azure dan Fabric.</b> <b>Microsoft Entra ID</b> adalah layanan identitas di cloud (akun pengguna, grup, aplikasi). <b>Azure RBAC</b> (<i>role-based access control</i>, hak akses berdasarkan peran) memberi akses lewat <i>role assignment</i>: <i>security principal</i> (pengguna, grup, atau aplikasi) + <i>role definition</i> (kumpulan izin) + <i>scope</i> (cakupan: management group, subscription, resource group, atau satu sumber daya). Izin dari beberapa peran dijumlahkan. Di Fabric, akses workspace diatur dengan empat peran: Admin, Member, Contributor, dan Viewer. Viewer bisa membaca data lewat T-SQL, tetapi tidak lewat Spark.</li>
<li><b>AWS.</b> <b>IAM</b> (<i>Identity and Access Management</i>) mengatur siapa yang masuk dan izin apa yang dimilikinya. Akun AWS baru dimulai dengan <i>root user</i> yang punya akses penuh; AWS sangat menyarankan root user tidak dipakai untuk pekerjaan sehari-hari. Izin ditulis sebagai <i>policy</i> berformat JSON.</li>
<li><b>Google Cloud.</b> <b>IAM</b> memberi izin kepada <i>principal</i> (orang atau sistem). <i>Role</i> adalah kumpulan izin, dan <i>allow policy</i> yang menempel pada sumber daya menentukan principal mana memegang role apa. Sumber daya tersusun bertingkat: organisasi, folder, lalu project.</li></ul>
<p>Saran untuk ketiganya: beri setiap orang dan pipeline izin sekecil yang dibutuhkan, lewat grup.</p>`,
      examples: [],
    },
    {
      title: "Peta ringkas",
      html: `<div class="tw"><table class="t"><tr><th>Kebutuhan</th><th>Azure / Fabric</th><th>AWS</th><th>Google Cloud</th></tr>
<tr><td>Penyimpanan objek</td><td>OneLake, Azure Data Lake Storage, Blob Storage</td><td>Amazon S3</td><td>Cloud Storage</td></tr>
<tr><td>Gudang data</td><td>Fabric Data Warehouse (dulu sering Azure Synapse Analytics)</td><td>Amazon Redshift</td><td>BigQuery</td></tr>
<tr><td>Spark terkelola</td><td>Fabric Data Engineering, Azure Databricks</td><td>Amazon EMR, AWS Glue</td><td>Managed Service for Apache Spark (dulu Dataproc)</td></tr>
<tr><td>Integrasi dan orkestrasi</td><td>Data Factory (pipeline), Apache Airflow job</td><td>AWS Glue, Amazon MWAA, AWS Step Functions</td><td>Managed Service for Apache Airflow (dulu Cloud Composer)</td></tr>
<tr><td>Aliran peristiwa</td><td>Fabric Eventstreams, Azure Event Hubs</td><td>Kinesis Data Streams, Amazon MSK</td><td>Pub/Sub, Dataflow, Managed Service for Apache Kafka</td></tr>
<tr><td>Katalog dan tata kelola</td><td>Microsoft Purview, OneLake catalog</td><td>AWS Glue Data Catalog, AWS Lake Formation</td><td>Knowledge Catalog (dulu Dataplex Universal Catalog)</td></tr>
<tr><td>Identitas dan hak akses</td><td>Microsoft Entra ID, Azure RBAC, peran workspace Fabric</td><td>AWS IAM</td><td>IAM Google Cloud</td></tr></table></div>
<p>Cari kebutuhannya dulu, baru nama layanannya. Kalau lowongan meminta Redshift dan kamu terbiasa dengan Fabric Warehouse, star schema dan SQL-mu tetap berlaku; yang baru hanya dialek dan cara pakainya.</p>`,
      examples: [],
    },
    {
      title: "Akun gratis untuk berlatih",
      html: `<p>Ketiga penyedia punya <b><i>free tier</i></b> (program pemakaian gratis). Syarat di bawah dicek di halaman resmi pada 27 November 2026 dan bisa berubah; baca lagi sebelum mendaftar.</p>
<ul><li><b>AWS Free Tier</b>: kredit 100 dolar AS untuk akun baru, ditambah sampai 100 dolar lagi lewat aktivitas tertentu. Paket gratis (<i>Free account plan</i>) berakhir setelah enam bulan atau saat kredit habis, dan tidak menagih biaya kecuali kamu pindah ke paket berbayar. Lebih dari 30 layanan punya jatah gratis bulanan. Pendaftaran jalur <i>advanced</i> tidak bisa dilanjutkan tanpa metode pembayaran yang sah.</li>
<li><b>Azure free account</b>: kredit 200 dolar AS untuk 30 hari, jatah gratis bulanan lebih dari 20 layanan populer selama 12 bulan, dan lebih dari 65 layanan yang selalu gratis. Pendaftaran meminta nomor telepon, kartu kredit atau debit (bukan prabayar), dan akun Microsoft atau GitHub.</li>
<li><b>Fabric trial</b>: kapasitas Fabric gratis selama 60 hari, berukuran F4 atau F64, dengan penyimpanan OneLake sampai 1 TB. Cocok untuk latihan DP-700.</li>
<li><b>Google Cloud Free Trial</b>: kredit 300 dolar AS yang berlaku 90 hari. Pendaftaran meminta kartu kredit atau metode pembayaran lain. BigQuery juga punya jatah gratis bulanan: query sampai 1 TiB dan penyimpanan 10 GiB.</li></ul>
<p>Saran: pelajari cara melihat tagihan di konsol, dan hapus sumber daya setelah latihan.</p>`,
      examples: [],
    },
    {
      title: "BigQuery sandbox: berlatih tanpa kartu kredit",
      html: `<p><b>BigQuery sandbox</b> adalah cara memakai BigQuery tanpa kartu kredit dan tanpa akun penagihan (<i>billing account</i>). Batasnya menurut dokumentasi Google:</p>
<ul><li>penyimpanan 10 GiB seumur akun (tidak kembali walau data dihapus);</li>
<li>query sampai 1 TiB data per bulan, sama dengan jatah gratis BigQuery;</li>
<li>tabel, view, dan partisi otomatis terhapus setelah 60 hari;</li>
<li>perintah DML (misalnya <code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code>), data streaming, dan BigQuery Data Transfer Service tidak didukung.</li></ul>
<p>Langkah membuka sandbox, dari dokumentasi Google:</p>
<ol><li>Buka <code>https://console.cloud.google.com/bigquery</code> dan masuk dengan akun Google.</li>
<li>Di halaman sambutan, pilih negara, setujui ketentuan layanan, lalu lanjutkan.</li>
<li>Pilih <b>Create project</b>, beri nama project, pilih <i>No organization</i> kalau ditanya, lalu <b>Create</b>.</li>
<li>Klik <b>SQL query</b>, tulis query, lalu <b>Run</b>. Hasilnya muncul di tab <b>Results</b>.</li></ol>
<p>Pemberitahuan sandbox di halaman BigQuery menawarkan <i>upgrade</i> (beralih ke akun berbayar); tawaran itu tidak perlu diklik.</p>`,
      examples: [],
    },
  ],
  tsql: [
    { pg: "date_trunc('month', order_ts)", tsql: "DATETRUNC(month, order_ts)", note: "Satuan waktu ditulis tanpa tanda kutip. DATETRUNC tersedia mulai SQL Server 2022, juga di Azure SQL Database, Fabric Warehouse, dan SQL analytics endpoint Fabric. Hasilnya bertipe sama dengan masukannya." },
    { pg: "group by bulan (alias dari SELECT)", tsql: "GROUP BY DATETRUNC(month, order_ts)", note: "Dokumentasi T-SQL: ekspresi GROUP BY tidak boleh memuat alias kolom yang dibuat di SELECT. PostgreSQL dan BigQuery menerimanya." },
    { pg: "order by jumlah desc limit 3", tsql: "SELECT TOP 3 ... ORDER BY jumlah DESC", note: "TOP ditulis di awal SELECT. ORDER BY di T-SQL boleh memakai alias dari SELECT." },
  ],
  summary: [
    "Kebutuhan data engineer sama di setiap cloud; yang berbeda nama dan detail layanannya. Cari kebutuhannya dulu, baru padanan layanannya.",
    "Penyimpanan objek: OneLake/ADLS, Amazon S3, Cloud Storage. Gudang data: Fabric Data Warehouse, Redshift, BigQuery.",
    "Spark: Fabric Data Engineering/Databricks, EMR/Glue, Managed Service for Apache Spark (dulu Dataproc).",
    "Orkestrasi: Data Factory dan Apache Airflow job, MWAA dan Step Functions, Managed Service for Apache Airflow (dulu Cloud Composer).",
    "Aliran peristiwa: Eventstreams/Event Hubs, Kinesis/MSK, Pub/Sub/Dataflow. Event Hubs menerima klien Kafka tetapi bukan klaster Kafka.",
    "Katalog dan tata kelola: Purview, Glue Data Catalog dan Lake Formation, Knowledge Catalog (dulu Dataplex).",
    "Hak akses: Entra ID dan Azure RBAC (principal, peran, cakupan), IAM AWS (jangan pakai root user sehari-hari), IAM Google Cloud (principal, role, allow policy).",
    "Dialek: BigQuery DATE_TRUNC(nilai, MONTH), Redshift sama dengan PostgreSQL, T-SQL DATETRUNC(month, nilai) tanpa alias di GROUP BY.",
    "Halaman perbandingan resmi adalah titik awal, bukan daftar penggantian satu lawan satu.",
    "BigQuery sandbox bisa dipakai tanpa kartu kredit; free tier AWS, Azure, dan Google Cloud meminta metode pembayaran.",
  ],
  drills,
};
