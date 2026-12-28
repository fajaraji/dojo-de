// Bagian 6, bab 6: peta layanan data Azure/Fabric, AWS, dan Google Cloud (tiket C06, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Setiap klaim tentang layanan dicek ke halaman resmi pemiliknya (learn.microsoft.com, docs.aws.amazon.com, aws.amazon.com,
// docs.cloud.google.com, azure.microsoft.com) dengan WebFetch pada 27 Nov 2026. Daftar klaim dan URL: docs/riset/2026-11-27-sumber-cloud-06.md.
// Angka TokoKita dihitung dengan tools/query.mjs.
import { drills } from "./soal/cloud-06.js";

export default {
  id: "cloud-06",
  part: "cloud",
  title: "Peta AWS dan GCP untuk data engineer",
  topik: "S3, Cloud Storage, Redshift, BigQuery, Athena, database dan CDC, Spark terkelola, Airflow terkelola, Kinesis, Pub/Sub, IAM, BigQuery sandbox",
  lead: "Lowongan yang kamu incar menyebut AWS atau Google Cloud, padahal kamu belajar di Azure dan Fabric. Di akhir bab kamu bisa menerjemahkan satu pipeline TokoKita ke tiga cloud, dan tahu apa yang harus dicek sebelum menyebut dua layanan sepadan.",
  minutes: 90,
  goals: [
    "Memetakan setiap kebutuhan data (penyimpanan objek, gudang data, Spark, orkestrasi, aliran peristiwa, katalog, hak akses) ke layanan Azure/Fabric, AWS, dan Google Cloud.",
    "Memakai halaman perbandingan resmi Microsoft dan Google, dan tahu bahwa padanan di sana bukan pengganti satu lawan satu.",
    "Menjalankan SQL langsung di atas berkas (Athena, external table) dan tahu batasnya.",
    "Menyebut padanan database aplikasi, NoSQL, CDC, fungsi serverless, rahasia, pemantauan, dan laporan di tiga cloud.",
    "Menulis ulang query dari dialek BigQuery, Redshift, dan T-SQL Fabric Warehouse ke PostgreSQL, dan sebaliknya.",
    "Membedakan hak akses di Entra ID dan Azure RBAC, IAM AWS, dan IAM Google Cloud.",
    "Memilih akun gratis untuk berlatih, termasuk BigQuery sandbox yang tidak meminta kartu kredit.",
  ],
  terms: [
    { term: "layanan terkelola", def: "Layanan cloud yang mesin, pemasangan, pembaruan, dan penambahan kapasitasnya diurus penyedia cloud. Kamu tinggal memakai dan mengatur layanannya." },
    { term: "serverless", def: "Cara memakai layanan tanpa menyiapkan atau mengurus server sendiri. Dokumentasi AWS Glue menjelaskannya sebagai tidak ada infrastruktur yang perlu dikelola." },
    { term: "bucket", def: "Wadah objek (berkas beserta keterangannya) di Amazon S3 dan Google Cloud Storage. Nama dan lokasinya dipilih saat bucket dibuat." },
    { term: "padanan layanan", def: "Layanan di cloud lain yang memenuhi kebutuhan yang sama. Halaman perbandingan resmi menegaskan padanan tidak selalu punya fitur yang sama persis." },
    { term: "external table", def: "Tabel yang datanya tetap berada di berkas luar gudang data. Query membacanya di tempat, tanpa memuatnya." },
    { term: "cdc", def: "Change data capture: mengambil hanya baris yang ditambah, diubah, atau dihapus di database sumber." },
    { term: "free tier", def: "Program pemakaian gratis dari penyedia cloud, biasanya berupa kredit untuk waktu terbatas dan jatah gratis bulanan untuk layanan tertentu." },
    { term: "bigquery sandbox", def: "Cara memakai BigQuery tanpa kartu kredit dan tanpa akun penagihan, dengan batas penyimpanan, batas query bulanan, dan tabel yang otomatis terhapus setelah 60 hari." },
  ],
  introduces: [],
  sections: [
    {
      title: "Lowongannya minta AWS. Kamu belajarnya Fabric.",
      isi: [
        `<p>Kamu menemukan lowongan kerja jarak jauh yang cocok, sampai membaca baris teknologinya. Contohnya seperti ini:</p>
<blockquote class="tiket" lang="en"><b>Job ad (example), data engineer, remote UK</b><p>You will build and run our daily order pipeline on AWS or GCP. Experience with similar tools on another cloud is welcome.</p></blockquote>
<p><i>Daily order pipeline</i> adalah pekerjaan yang sudah kamu kenal. <i>Similar tools on another cloud is welcome</i> berarti kamu boleh datang dari Azure, asalkan bisa menjelaskan apa padanannya. AWS adalah <b>Amazon Web Services</b>, GCP adalah <b>Google Cloud</b>.</p>
<p>Jadi ambil satu pekerjaan TokoKita yang utuh: setiap malam ekspor pesanan masuk, dibersihkan, dimuat ke gudang data, lalu direktur melihat jumlah pesanan <code>completed</code> (selesai) per bulan. Peta ini yang akan kamu isi:</p>
<div class="tw"><table class="t"><tr><th>Kebutuhan</th><th>Di Azure / Fabric</th><th>AWS</th><th>Google Cloud</th></tr>
<tr><td>Menampung berkas mentah</td><td>OneLake</td><td>?</td><td>?</td></tr>
<tr><td>Membersihkan dengan Spark</td><td>Notebook Fabric</td><td>?</td><td>?</td></tr>
<tr><td>Menjadwalkan tiap malam</td><td>Pipeline Data Factory</td><td>?</td><td>?</td></tr>
<tr><td>Gudang data untuk laporan</td><td>Fabric Data Warehouse</td><td>?</td><td>?</td></tr>
<tr><td>Mengatur siapa boleh melihat</td><td>Peran workspace, Entra ID</td><td>?</td><td>?</td></tr></table></div>
<p>Isian tiap kotak disebut <b>padanan layanan</b>: layanan di cloud lain yang memenuhi kebutuhan yang sama. Sebagian besar adalah <b>layanan terkelola</b>, artinya penyedia mengurus mesin, pemasangan, dan pembaruannya.</p>
<p>Microsoft dan Google menerbitkan halaman perbandingan resmi, dan bab ini disusun dari sana (dicek 27 November 2026). Microsoft mengingatkan bahwa pasangan di halaman itu tidak selalu punya fitur yang sama persis. Jadi peta ini titik awal.</p>
<p>Yang pertama berbeda adalah wadah terluarnya, tempat semua layanan yang kamu sewa dikumpulkan dan ditagih. AWS memakai <b>akun AWS</b>. Azure memakai <b>subscription</b>, yang menurut Microsoft mirip akun AWS. Google Cloud memakai <b>project</b>, yang bisa dikelompokkan dalam folder dan organisasi. Di Fabric, item berada di <i>workspace</i>, dan setiap workspace memakai kapasitas yang terikat ke satu region (lokasi pusat data).</p>`,
      ],
      cek: {
        q: "Pewawancara bertanya apakah kamu pernah memakai layanan AWS untuk pipeline harian. Kamu hanya pernah memakai Fabric. Jawaban mana yang paling berguna?",
        opsi: [
          { t: "Sebut kebutuhannya, alatmu di Fabric, dan calon padanannya di AWS", benar: true, kenapa: "Kamu menunjukkan paham pekerjaannya dan tahu di mana harus mencari, tanpa mengaku pernah memakai yang belum." },
          { t: "Katakan semua cloud sama saja, hanya beda nama layanan", kenapa: "Fiturnya tidak selalu sama persis. Klaim ini cepat runtuh pada pertanyaan lanjutan tentang perbedaannya." },
          { t: "Katakan belum pernah, lalu menunggu pertanyaan berikutnya", kenapa: "Jujur, tetapi pengalamanmu yang relevan tidak terlihat sama sekali oleh pewawancara." },
        ],
      },
    },
    {
      title: "Berkas pesanan malam ini mendarat di mana?",
      isi: [
        `<p>Langkah pertama pipeline: ekspor pesanan hari itu ditaruh apa adanya. Malam 21 September 2024, berkasnya berisi 19 pesanan. Delapan di antaranya:</p>`,
        { tabel: "select order_id, order_ts::time(0) as jam, channel, status from app.orders where order_id between 104487 and 104494 order by order_id",
          judul: "Delapan dari pesanan hari itu", kolom: ["Nomor", "Jam", "Channel", "Status"] },
        `<p>Di ketiga cloud, berkas seperti ini masuk ke penyimpanan objek.</p>
<div class="tw"><table class="t"><tr><th>Layanan</th><th>Yang perlu kamu tahu</th></tr>
<tr><td><b>Amazon S3</b> (<i>Simple Storage Service</i>)</td><td>Objek (berkas beserta keterangannya) ada di dalam <b>bucket</b>. Setiap objek punya <i>key</i>, nama uniknya di bucket itu. Nama bucket dan Region-nya dipilih saat dibuat dan tidak bisa diubah</td></tr>
<tr><td><b>Google Cloud Storage</b></td><td>Juga objek di dalam bucket. Setiap bucket milik satu project</td></tr>
<tr><td><b>Azure Data Lake Storage</b> (ADLS, di nama API-nya masih Gen2)</td><td>Blob Storage dengan <i>hierarchical namespace</i>: folder sungguhan, ganti nama folder cukup satu operasi</td></tr>
<tr><td><b>OneLake</b></td><td>Penyimpanan bawaan setiap <i>tenant</i> (satu organisasi) Fabric, dibangun di atas ADLS</td></tr></table></div>
<p>Di S3 bucket biasa berstruktur datar. Bagian depan key seperti <code>raw/orders/</code> disebut <i>prefix</i> dan hanya tampil seperti folder.</p>
<p>Ada satu pasangan yang sering disalahpahami. Microsoft memasangkan S3 dengan Blob Storage atau ADLS, dan menulis bahwa OneLake bukan pengganti umum untuk setiap pemakaian S3. Kalau berkas partner sudah ada di S3 atau Cloud Storage, shortcut OneLake bisa menunjuknya tanpa menyalin.</p>`,
      ],
      cek: {
        q: "Aplikasi TokoKita di AWS menulis ekspor ke <code>raw/orders/</code> di sebuah bucket biasa. Rekanmu bilang folder itu harus dibuat dan diberi izin seperti folder di laptop. Apa sebenarnya <code>raw/orders/</code> itu?",
        opsi: [
          { t: "Bagian depan nama objek, disebut prefix", benar: true, kenapa: "Bucket biasa berstruktur datar. Garis miring hanya bagian dari key, lalu ditampilkan seperti folder." },
          { t: "Bucket kedua yang ada di dalam bucket pertama", kenapa: "Bucket berisi objek, bukan bucket lain. Tidak ada wadah bertingkat di sini." },
          { t: "Folder sungguhan yang dicatat terpisah dari objek", kenapa: "Itu gambaran hierarchical namespace di Azure. Bucket S3 biasa tidak menyimpan folder terpisah." },
        ],
      },
      latihan: ["cloud-06-01"],
    },
    {
      title: "Siapa membersihkannya, dan siapa membangunkannya tiap malam?",
      isi: [
        `<p>Berkasnya sudah mendarat. Sekarang ada dua pekerjaan: mesin yang membersihkan data dengan Spark, dan sesuatu yang menekan tombol "mulai" setiap malam, lalu tahu urutannya.</p>
<h3>Spark yang disiapkan penyedia</h3>
<div class="tw"><table class="t"><tr><th>Layanan</th><th>Isinya</th></tr>
<tr><td><b>Fabric Data Engineering</b></td><td>Lakehouse, notebook, dan <i>Spark job definition</i> (pengaturan untuk menjalankan program Spark), tersambung ke OneLake</td></tr>
<tr><td><b>Azure Databricks</b></td><td>Platform data dan AI. Spark dan Delta Lake awalnya dibuat karyawan Databricks</td></tr>
<tr><td><b>Amazon EMR</b> (dulu Amazon Elastic MapReduce)</td><td>Cluster terkelola untuk Spark dan Apache Hadoop (kerangka open source untuk data besar)</td></tr>
<tr><td><b>AWS Glue</b></td><td>Pekerjaan ETL di Spark yang <b>serverless</b> (tidak ada server yang kamu urus). <i>Crawler</i>-nya membaca berkas di S3, menebak kolomnya, dan mencatatnya di Glue Data Catalog</td></tr>
<tr><td><b>Managed Service for Apache Spark</b></td><td>Nama baru Dataproc di Google Cloud sejak April 2026, menyatukan Dataproc dan Serverless for Apache Spark</td></tr></table></div>
<p>Microsoft memasangkan EMR dengan Azure Databricks dan Fabric Data Engineering, dengan catatan Fabric bukan pengganti langsung setiap cluster EMR.</p>
<h3>Penjadwal</h3>
<p>Di Fabric, <b>Data Factory</b> (generasi berikutnya dari Azure Data Factory) menjalankan pipeline sesuai jadwal atau peristiwa, dan punya <i>Copy job</i> serta <i>Dataflow Gen2</i> untuk memindahkan dan mengubah data. Kalau timmu menulis DAG Airflow, ketiga cloud punya Airflow terkelola:</p>
<div class="tw"><table class="t"><tr><th>Cloud</th><th>Airflow terkelola</th></tr>
<tr><td>Fabric</td><td><b>Apache Airflow job</b>. Versi yang didukung menurut dokumentasi saat dicek: 2.10.5</td></tr>
<tr><td>AWS</td><td><b>Amazon MWAA</b> (<i>Managed Workflows for Apache Airflow</i>)</td></tr>
<tr><td>Google Cloud</td><td><b>Managed Service for Apache Airflow</b>, nama baru Cloud Composer sejak April 2026</td></tr></table></div>
<p>AWS juga punya <b>Step Functions</b>: alur berbentuk <i>state machine</i> (daftar langkah dan perpindahan antarlangkah) yang bisa memanggil Glue. Itu bukan Airflow, dan Microsoft memasangkannya dengan Azure Logic Apps.</p>`,
      ],
      cek: {
        q: "Tim TokoKita sudah punya DAG Airflow berisi tiga task dan ingin memindahkannya ke AWS dengan perubahan sesedikit mungkin. Layanan mana yang dipilih?",
        opsi: [
          { t: "AWS Step Functions", kenapa: "Step Functions punya bentuk alurnya sendiri, jadi DAG harus ditulis ulang." },
          { t: "Amazon MWAA", benar: true, kenapa: "MWAA adalah Airflow terkelola, jadi DAG Python tetap dipakai. Versi Airflow dan koneksinya tetap perlu dicek." },
          { t: "Glue Data Catalog", kenapa: "Itu catatan tentang tabel dan kolom, tidak menjadwalkan apa pun." },
        ],
      },
      latihan: ["cloud-06-02"],
    },
    {
      title: "Laporan direktur dibaca dari gudang data yang mana?",
      isi: [
        `<p>Data yang sudah bersih harus masuk ke tempat yang enak di-query dengan SQL. Di Fabric itu warehouse. Padanannya:</p>
<div class="tw"><table class="t"><tr><th>Gudang data</th><th>Cara kerjanya</th><th>Dialek SQL</th></tr>
<tr><td><b>Fabric Data Warehouse</b></td><td>Relasional di atas data lake, tabel Delta di OneLake, penyimpanan terpisah dari komputasi</td><td>Terutama T-SQL</td></tr>
<tr><td><b>Amazon Redshift</b></td><td>Gudang data terkelola sampai skala petabyte (sejuta gigabyte). <i>Redshift Serverless</i> tidak ditagih saat menganggur, <i>provisioned cluster</i> berupa server yang kamu pilih ukurannya</td><td>Berbasis PostgreSQL</td></tr>
<tr><td><b>BigQuery</b></td><td>Gudang data serverless. Lapisan penyimpanan dan komputasinya bisa bekerja terpisah</td><td>GoogleSQL</td></tr></table></div>
<p>"Berbasis PostgreSQL" jangan dibaca "sama dengan PostgreSQL". Menurut AWS, Redshift menyimpan data per kolom dan tidak punya sebagian fitur PostgreSQL untuk OLTP (database transaksi harian), misalnya index sekunder.</p>
<p>Di lowongan atau proyek lama kamu juga akan bertemu <b>Azure Synapse Analytics</b>, layanan analitik Azure yang lebih lama berisi SQL, Spark, dan pipeline. Halaman Google masih memasangkan Redshift dan BigQuery dengan Synapse. Halaman analitik Microsoft (September 2026) sudah memasangkan Redshift dengan Fabric Data Warehouse.</p>
<p>Star schema yang kamu rancang untuk warehouse tetap berlaku di ketiganya. Yang berubah: cara menulis beberapa bagian SQL-nya.</p>`,
      ],
      cek: {
        q: "Tim memindahkan laporan dari PostgreSQL ke Redshift. Rekanmu yakin semua skrip akan jalan tanpa diubah, termasuk pembuatan index. Apa yang kamu sarankan?",
        opsi: [
          { t: "Uji skripnya, karena sebagian fitur PostgreSQL tidak ada", benar: true, kenapa: "Redshift berasal dari PostgreSQL tetapi dirancang untuk analitik per kolom, dan index sekunder termasuk yang dihilangkan." },
          { t: "Biarkan, karena Redshift pada dasarnya adalah PostgreSQL", kenapa: "Berbasis tidak berarti identik. Skrip yang membuat index adalah contoh yang perlu ditinjau." },
          { t: "Tulis ulang semuanya ke T-SQL sebelum dipindahkan", kenapa: "T-SQL adalah dialek Microsoft. Redshift lebih dekat ke PostgreSQL daripada ke T-SQL." },
        ],
      },
      latihan: ["cloud-06-03"],
    },
    {
      title: "Query laporannya dipindahkan. Kenapa fungsi tanggalnya ditolak?",
      isi: [
        `<p>Laporan direktur: jumlah pesanan <code>completed</code> per bulan. Dari delapan pesanan tadi, lima berstatus completed, semuanya September 2024. Untuk seluruh tabel, di PostgreSQL:</p>`,
        { sql: `select date_trunc('month', order_ts) as bulan, count(*) as jumlah
from app.orders
where status = 'completed'
group by bulan
order by bulan`, note: "22 baris, satu per bulan dari Januari 2024 sampai Oktober 2025. Bulan terbanyak Maret 2025 (673). Baris September 2024 sudah memuat lima pesanan completed yang tadi." },
        `<p>Sekarang pekerjaan yang sama di tiga gudang data (nama tabelnya contoh, dan ketiganya tidak bisa dijalankan di Dojo):</p>
<pre>-- Amazon Redshift
SELECT DATE_TRUNC('month', order_ts) AS bulan, COUNT(*) AS jumlah
FROM tokokita.orders
WHERE status = 'completed'
GROUP BY bulan
ORDER BY bulan;

-- BigQuery (GoogleSQL)
SELECT DATE_TRUNC(order_ts, MONTH) AS bulan, COUNT(*) AS jumlah
FROM \`proyek.tokokita.orders\`
WHERE status = 'completed'
GROUP BY bulan
ORDER BY bulan;

-- Fabric Data Warehouse (T-SQL)
SELECT DATETRUNC(month, order_ts) AS bulan, COUNT(*) AS jumlah
FROM tokokita.orders
WHERE status = 'completed'
GROUP BY DATETRUNC(month, order_ts)
ORDER BY bulan;</pre>
<p>Ketiganya memotong waktu pesanan ke awal bulan. Bedanya:</p>
<ul><li><b>Redshift</b> menulisnya persis seperti PostgreSQL, dan hasilnya bertipe TIMESTAMP (tanggal beserta jam).</li>
<li><b>BigQuery</b> membalik urutan argumen: nilainya dulu, lalu <code>MONTH</code> tanpa kutip. Menerima DATE, DATETIME, maupun TIMESTAMP. Nama tabel lengkapnya <code>proyek.dataset.tabel</code>, ditulis di antara <i>backtick</i>.</li>
<li><b>T-SQL</b> menulis <code>DATETRUNC</code> tanpa garis bawah dan tanpa kutip (SQL Server 2022 ke atas dan Fabric Warehouse). Ia juga tidak mengizinkan alias dari <code>SELECT</code> dipakai di <code>GROUP BY</code>.</li></ul>
<aside class="jebak"><p>Menyalin query antargudang data tanpa mengecek urutan argumen fungsi tanggal adalah kesalahan yang gampang terjadi. Cari nama fungsinya di dokumentasi tujuan sebelum menjalankan.</p></aside>`,
      ],
      cek: {
        q: "Query BigQuery <code>DATE_TRUNC(order_ts, MONTH)</code> akan dipindahkan ke Redshift. Bagaimana bentuknya?",
        opsi: [
          { t: "DATE_TRUNC('month', order_ts)", benar: true, kenapa: "Redshift sama seperti PostgreSQL: satuan waktu dulu dalam kutip, lalu nilainya." },
          { t: "DATETRUNC(month, order_ts)", kenapa: "Itu bentuk T-SQL, yang dipakai di Fabric Warehouse." },
          { t: "DATE_TRUNC(order_ts, 'month')", kenapa: "Kutipnya ditambahkan tetapi urutan argumennya masih urutan BigQuery." },
        ],
      },
      latihan: ["cloud-06-04", "cloud-06-05", "cloud-06-06"],
    },
    {
      title: "Berkasnya sudah ada. Harus dimuat dulu untuk ditanya?",
      isi: [
        `<p>Partner menaruh berkas pengiriman di penyimpanan objek, dan analis hanya ingin satu angka darinya. Membuat pipeline untuk memuatnya ke gudang data terasa berlebihan. Ketiga cloud bisa menjalankan SQL langsung di atas berkas:</p>
<div class="tw"><table class="t"><tr><th>Cloud</th><th>Caranya</th><th>Yang perlu kamu tahu</th></tr>
<tr><td>AWS</td><td><b>Amazon Athena</b></td><td>Query SQL interaktif atas data di S3, tanpa server. Kamu membayar query yang dijalankan. Daftar tabelnya bisa berasal dari Glue Data Catalog</td></tr>
<tr><td>Google Cloud</td><td><b>External table</b> di BigQuery</td><td>Membaca Cloud Storage, Bigtable, atau Google Drive tanpa memuatnya. Hanya bisa dibaca, tidak bisa diubah dengan DML</td></tr>
<tr><td>Azure / Fabric</td><td>SQL analytics endpoint lakehouse, ditambah shortcut</td><td>Shortcut menunjuk berkas di tempat lain, dan tabel Delta-nya ditanya dengan T-SQL. Endpoint hanya membaca</td></tr></table></div>
<p>Contoh di TokoKita: analis menaruh berkas partner di S3, mencatat tabelnya di katalog, lalu menanyakannya lewat Athena dengan SQL biasa. Athena pas untuk pertanyaan sesekali dan penjelajahan data baru. Untuk laporan yang dibuka banyak orang setiap hari, gudang data seperti Redshift lebih cocok.</p>
<p>Kenapa tidak selalu begitu saja? Biaya query biasanya mengikuti banyaknya data yang dibaca, dan berkas mentah seperti CSV dibaca utuh. Untuk data yang ditanya berulang-ulang, simpan sebagai Parquet berpartisi atau muat ke gudang data.</p>
<aside class="jebak"><p>External table tidak menyalin data. Kalau berkas di penyimpanan dihapus atau diganti, hasil query ikut berubah, tanpa peringatan.</p></aside>`,
      ],
      cek: {
        q: "Analis di AWS butuh satu kali hitungan dari beberapa berkas Parquet di S3, tanpa menyiapkan server. Layanan mana?",
        opsi: [
          { t: "Amazon Athena", benar: true, kenapa: "Query SQL langsung atas S3, tanpa server, dan dibayar per query." },
          { t: "Amazon MSK", kenapa: "MSK menjalankan Kafka untuk aliran peristiwa, bukan bertanya pada berkas." },
          { t: "AWS Step Functions", kenapa: "Itu pengatur alur langkah, bukan mesin query." },
        ],
      },
      latihan: ["cloud-06-16"],
    },
    {
      title: "Bagaimana kalau tiap klik harus sampai saat itu juga?",
      isi: [
        `<p>Tim pemasaran melihat laporan harian dan minta lebih: aktivitas pengunjung web terlihat beberapa detik setelah terjadi. Selama ini <code>raw.web_events</code>, berisi 23.559 aktivitas dari 1 September sampai 30 Oktober 2025, diterima sekaligus.</p>
<p>Data yang datang terus-menerus, satu peristiwa demi satu peristiwa, disebut <i>streaming</i> atau aliran peristiwa. Jadwal malam tidak cukup. Kamu butuh dua peran: yang <b>menerima</b> peristiwa, dan yang <b>mengolahnya</b>. Saran Microsoft: saat membandingkan layanan, pisahkan keduanya.</p>
<p><b>Apache Kafka</b> adalah platform open source untuk sistem data waktu nyata.</p>
<div class="tw"><table class="t"><tr><th>Layanan</th><th>Perannya</th></tr>
<tr><td><b>Amazon Kinesis Data Streams</b></td><td>Menerima dan mengolah aliran catatan. Catatan biasanya bisa dibaca kurang dari satu detik setelah ditulis</td></tr>
<tr><td><b>Amazon MSK</b> (<i>Managed Streaming for Apache Kafka</i>)</td><td>Menjalankan Apache Kafka open source</td></tr>
<tr><td><b>Azure Event Hubs</b></td><td>Penerima peristiwa terkelola. Punya <i>endpoint</i> (alamat sambungan) yang cocok dengan Kafka, tetapi bukan cluster Apache Kafka</td></tr>
<tr><td><b>Fabric Eventstreams</b></td><td>Memasukkan peristiwa ke Fabric, mengubahnya tanpa kode, mengirimnya misalnya ke lakehouse. Sumbernya bisa Event Hubs, Kinesis, Pub/Sub, atau MSK</td></tr>
<tr><td><b>Pub/Sub</b> (Google Cloud)</td><td>Layanan pesan: pengirim disebut <i>publisher</i>, penerima <i>subscriber</i></td></tr>
<tr><td><b>Dataflow</b> (Google Cloud)</td><td>Mengolah data streaming dan batch (kumpulan sekaligus), dibangun di atas Apache Beam, proyek open source</td></tr></table></div>
<p>Google juga punya <b>Managed Service for Apache Kafka</b> kalau timnya memang ingin Kafka.</p>`,
      ],
      cek: {
        q: "Program pengirim TokoKita memakai pustaka Kafka. Tim ingin pindah ke Azure Event Hubs. Apa langkah yang tepat sebelum berjanji bisa?",
        opsi: [
          { t: "Cek fitur Kafka yang dipakai, lalu uji lewat endpoint-nya", benar: true, kenapa: "Endpoint-nya cocok dengan Kafka, tetapi Event Hubs bukan Kafka, jadi fitur tertentu bisa berbeda." },
          { t: "Langsung pindahkan, karena Event Hubs adalah Kafka terkelola", kenapa: "Event Hubs bukan cluster Apache Kafka. Anggapan ini baru ketahuan salah setelah ada fitur yang tidak jalan." },
          { t: "Batalkan, karena Event Hubs tidak mengenal Kafka sama sekali", kenapa: "Event Hubs menyediakan endpoint yang cocok dengan Kafka, jadi layak diuji." },
        ],
      },
      latihan: ["cloud-06-07", "cloud-06-08"],
    },
    {
      title: "Analis boleh lihat pesanan, tetapi tidak nomor telepon. Diatur di mana?",
      isi: [
        `<p>Pipeline-nya jalan. Lalu seorang analis minta akses, dan data pelanggan memuat <code>phone</code>. Ada dua urusan yang di cloud lain juga terpisah: siapa orangnya dan apa izinnya, lalu aturan tentang datanya.</p>
<h3>Orang dan izin</h3>
<div class="tw"><table class="t"><tr><th>Cloud</th><th>Cara memberi izin</th></tr>
<tr><td>Azure dan Fabric</td><td>Akun di <b>Microsoft Entra ID</b>. <b>Azure RBAC</b> memberi peran (kumpulan izin) kepada siapa, di cakupan mana, dan izin dari beberapa peran dijumlahkan. Fabric punya peran workspace: Admin, Member, Contributor, Viewer. Viewer bisa membaca lewat T-SQL, tetapi tidak lewat Spark</td></tr>
<tr><td>AWS</td><td><b>IAM</b> (<i>Identity and Access Management</i>). Izin ditulis sebagai <i>policy</i> berbentuk JSON. Akun baru punya <i>root user</i> berakses penuh, yang sangat tidak disarankan untuk kerja harian</td></tr>
<tr><td>Google Cloud</td><td><b>IAM</b> memberi <i>role</i> kepada <i>principal</i> (orang atau sistem) lewat <i>allow policy</i>, yaitu daftar siapa mendapat role apa. Daftar itu menempel di sumber daya: organisasi, folder, atau project</td></tr></table></div>
<p>Di ketiganya: izin sekecil yang dibutuhkan, lewat grup.</p>
<h3>Aturan tentang datanya</h3>
<p><b>Katalog data</b> adalah daftar data beserta keterangannya: tabel, kolom, pemilik, asal. <b>Tata kelola data</b> adalah aturan dan alat untuk mengatur siapa boleh melihat apa, menandai data sensitif, dan mencatat akses.</p>
<div class="tw"><table class="t"><tr><th>Cloud</th><th>Layanan</th></tr>
<tr><td>Azure / Fabric</td><td><b>Microsoft Purview</b> (termasuk Data Map dan Unified Catalog) dan <b>OneLake catalog</b>. Peran keamanan OneLake bisa membatasi sampai baris dan kolom</td></tr>
<tr><td>AWS</td><td><b>Glue Data Catalog</b> menyimpan keterangan tabel. <b>Lake Formation</b> mengatur izin data lake di S3 sampai database, tabel, kolom, baris, dan sel</td></tr>
<tr><td>Google Cloud</td><td><b>Knowledge Catalog</b>, nama baru Dataplex Universal Catalog sejak 10 April 2026</td></tr></table></div>
<p>Di baris ini halaman perbandingan tidak seragam. Google memasangkan Knowledge Catalog dengan Amazon DataZone (layanan AWS lain lagi) dan Azure Purview, sedangkan Microsoft menyarankan memetakan kebutuhan tata kelola satu per satu.</p>
<h3>Petamu sekarang</h3>
<div class="tw"><table class="t"><tr><th>Kebutuhan</th><th>Azure / Fabric</th><th>AWS</th><th>Google Cloud</th></tr>
<tr><td>Berkas mentah</td><td>OneLake, ADLS, Blob Storage</td><td>S3</td><td>Cloud Storage</td></tr>
<tr><td>Spark</td><td>Fabric Data Engineering, Databricks</td><td>EMR, Glue</td><td>Managed Service for Apache Spark</td></tr>
<tr><td>Jadwal</td><td>Data Factory, Airflow job</td><td>MWAA, Step Functions, Glue</td><td>Managed Service for Apache Airflow</td></tr>
<tr><td>Gudang data</td><td>Fabric Data Warehouse</td><td>Redshift</td><td>BigQuery</td></tr>
<tr><td>SQL langsung di berkas</td><td>SQL analytics endpoint + shortcut</td><td>Athena</td><td>External table BigQuery</td></tr>
<tr><td>Aliran peristiwa</td><td>Eventstreams, Event Hubs</td><td>Kinesis, MSK</td><td>Pub/Sub, Dataflow</td></tr>
<tr><td>Katalog dan tata kelola</td><td>Purview, OneLake catalog</td><td>Glue Data Catalog, Lake Formation</td><td>Knowledge Catalog</td></tr>
<tr><td>Izin</td><td>Entra ID, RBAC, peran workspace</td><td>IAM</td><td>IAM</td></tr></table></div>`,
      ],
      cek: {
        q: "Rekan baru di akun AWS masih memakai root user untuk kerja sehari-hari karena semuanya langsung jalan. Apa saranmu?",
        opsi: [
          { t: "Buat identitas di IAM dengan izin secukupnya untuk kerjanya", benar: true, kenapa: "Root user punya akses penuh, jadi satu kebocoran membuka seluruh akun. AWS sangat menyarankan tidak memakainya sehari-hari." },
          { t: "Tetap pakai root, asalkan kata sandinya panjang dan dirahasiakan", kenapa: "Kata sandi kuat tidak mengecilkan izinnya. Salah perintah tetap bisa mengenai apa saja." },
          { t: "Bagikan root ke satu tim supaya tanggung jawabnya bersama", kenapa: "Semakin banyak pemegangnya, semakin besar peluang bocor, dan tidak ketahuan siapa melakukan apa." },
        ],
      },
      latihan: ["cloud-06-09", "cloud-06-10", "cloud-06-13"],
    },
    {
      title: "Lowongan menyebut RDS, Lambda, DMS. Masuk kotak mana?",
      isi: [
        `<p>Lowongan jarang hanya menyebut gudang data. Ada juga database aplikasi, tempat rahasia, pemantauan, dan laporan. Kenali kebutuhannya dulu, lalu namanya:</p>
<div class="tw"><table class="t"><tr><th>Kebutuhan</th><th>Azure / Fabric</th><th>AWS</th><th>Google Cloud</th></tr>
<tr><td>Database relasional untuk aplikasi</td><td>Azure SQL Database</td><td>RDS</td><td>Cloud SQL</td></tr>
<tr><td>Database NoSQL (bukan tabel relasional, misalnya dokumen atau pasangan kunci dan nilai)</td><td>Azure Cosmos DB</td><td>DynamoDB</td><td>Firestore</td></tr>
<tr><td>Menyalin perubahan database (CDC)</td><td>Mirroring di Fabric</td><td>DMS</td><td>Datastream</td></tr>
<tr><td>Kode pendek tanpa server</td><td>Azure Functions</td><td>Lambda</td><td>Cloud Run functions</td></tr>
<tr><td>Menyimpan rahasia</td><td>Key Vault</td><td>Secrets Manager</td><td>Secret Manager</td></tr>
<tr><td>Memantau dan memberi peringatan</td><td>Azure Monitor</td><td>CloudWatch</td><td>Cloud Monitoring</td></tr>
<tr><td>Laporan</td><td>Power BI</td><td>Amazon Quick Sight</td><td>Looker</td></tr></table></div>
<p><b>CDC</b> (<i>change data capture</i>) artinya mengambil hanya perubahan (tambah, ubah, hapus) dari database sumber, bukan menyalin seluruh tabel tiap malam. Nama yang sering berubah: layanan laporan AWS dulu bernama Amazon QuickSight dan sekarang Amazon Quick Sight, bagian dari AWS Quick. Dokumentasi Google sekarang juga menyebut Airflow terkelolanya <i>Managed Airflow</i>.</p>
<aside class="kerja"><p>Saat ditanya soal layanan yang belum pernah kamu pakai, sebut kotaknya dan alat yang kamu kenal di kotak itu: "Belum pernah DMS, tetapi saya pernah memakai mirroring untuk menyalin perubahan database."</p></aside>`,
      ],
      cek: {
        q: "Tim di AWS perlu mengalirkan perubahan dari database pesanan ke penyimpanan data, tanpa menyalin seluruh tabel tiap malam. Layanan mana yang paling langsung?",
        opsi: [
          { t: "AWS DMS", benar: true, kenapa: "Memindahkan database sekali atau mereplikasi perubahannya terus-menerus." },
          { t: "AWS Secrets Manager", kenapa: "Ia menyimpan rahasia seperti kata sandi database, tidak memindahkan data." },
          { t: "Amazon CloudWatch", kenapa: "Ia memantau dan memberi peringatan, bukan menyalin data." },
        ],
      },
      latihan: ["cloud-06-17"],
    },
    {
      title: "Bisa dicoba tanpa kartu kredit?",
      isi: [
        `<p>Di wawancara, "aku sudah pernah mencoba" jauh lebih meyakinkan daripada "aku sudah membaca". Ketiga penyedia punya <b>free tier</b> (program pemakaian gratis). Syarat di bawah dicek di halaman resmi pada 27 November 2026 dan bisa berubah, jadi baca lagi sebelum mendaftar.</p>
<div class="tw"><table class="t"><tr><th>Program</th><th>Isinya</th><th>Saat mendaftar</th></tr>
<tr><td><b>AWS Free Tier</b></td><td>Kredit 100 dolar AS, bisa ditambah sampai 100 dolar lewat aktivitas tertentu. <i>Free account plan</i> berakhir setelah enam bulan atau saat kredit habis, tanpa tagihan kecuali kamu pindah ke paket berbayar. Lebih dari 30 layanan punya jatah gratis bulanan</td><td>Jalur <i>advanced</i> butuh metode pembayaran yang sah</td></tr>
<tr><td><b>Azure free account</b></td><td>Kredit 200 dolar AS untuk 30 hari, lebih dari 20 layanan gratis bulanan selama 12 bulan, lebih dari 65 layanan selalu gratis</td><td>Telepon, kartu kredit atau debit (bukan prabayar), akun Microsoft atau GitHub</td></tr>
<tr><td><b>Fabric trial</b></td><td>Kapasitas F4 atau F64 selama 60 hari, OneLake sampai 1 TB</td><td>Seperti di bab Fabric. Cocok untuk latihan DP-700</td></tr>
<tr><td><b>Google Cloud Free Trial</b></td><td>Kredit 300 dolar AS selama 90 hari. BigQuery juga punya jatah bulanan: query sampai 1 TiB (sedikit lebih besar dari 1 TB) dan simpan 10 GiB</td><td>Kartu kredit atau metode pembayaran lain</td></tr></table></div>
<h3>Jalan tanpa kartu: BigQuery sandbox</h3>
<p><b>BigQuery sandbox</b> memakai BigQuery tanpa kartu kredit dan tanpa <i>billing account</i> (akun penagihan). Batasnya:</p>
<ul><li>penyimpanan 10 GiB seumur akun, tidak kembali walau data dihapus;</li>
<li>query sampai 1 TiB data per bulan;</li>
<li>tabel, view, dan partisi terhapus otomatis setelah 60 hari;</li>
<li><code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code> (perintah pengubah isi, disebut DML), data streaming, dan BigQuery Data Transfer Service tidak didukung.</li></ul>
<p>Cara membukanya:</p>
<ol><li>Buka <code>https://console.cloud.google.com/bigquery</code> dan masuk dengan akun Google.</li>
<li>Di halaman sambutan, pilih negara, setujui ketentuan layanan, lalu lanjutkan.</li>
<li>Pilih <b>Create project</b>, beri nama, pilih <i>No organization</i> kalau ditanya, lalu <b>Create</b>.</li>
<li>Klik <b>SQL query</b>, tulis query, lalu <b>Run</b>. Hasilnya muncul di tab <b>Results</b>.</li></ol>
<p>Halaman itu akan menawarkan <i>upgrade</i> ke akun berbayar. Tawaran itu tidak perlu diklik. Di layanan lain yang meminta kartu, biasakan melihat halaman tagihan dan menghapus yang sudah selesai dipakai.</p>`,
      ],
      cek: {
        q: "Kamu membuat tabel latihan di BigQuery sandbox untuk portofolio, lalu akan menunjukkannya di wawancara tiga bulan lagi. Apa yang harus kamu siapkan?",
        opsi: [
          { t: "Simpan query dan datanya di repo, karena tabelnya akan terhapus", benar: true, kenapa: "Di sandbox tabel kedaluwarsa setelah 60 hari, sedangkan wawancaramu 90 hari lagi." },
          { t: "Tidak ada, tabel di gudang data cloud disimpan selamanya", kenapa: "Sandbox punya batas waktu 60 hari untuk tabel, view, dan partisi." },
          { t: "Perbarui isinya dengan UPDATE tiap bulan supaya tetap hidup", kenapa: "Sandbox tidak mendukung UPDATE, jadi cara itu tidak bisa dijalankan." },
        ],
      },
      latihan: ["cloud-06-11", "cloud-06-12"],
    },
  ],
  perintah: [
    { kelompok: "Memotong tanggal per bulan", bentuk: "SELECT DATE_TRUNC('month', nilai) AS bulan ...", arti: "PostgreSQL dan Redshift: satuan waktu dulu, dalam kutip.", lain: true },
    { bentuk: "SELECT DATE_TRUNC(nilai, MONTH) AS bulan FROM `proyek.dataset.tabel`", arti: "BigQuery: nilai dulu, satuan tanpa kutip; nama lengkap diapit backtick.", lain: true },
    { bentuk: "SELECT DATETRUNC(month, nilai) AS bulan ... GROUP BY DATETRUNC(month, nilai)", arti: "T-SQL (SQL Server 2022 ke atas, Fabric): tanpa kutip, dan GROUP BY tidak menerima alias.", lain: true },
    { bentuk: "SELECT TOP 3 ... ORDER BY jumlah DESC", arti: "T-SQL mengambil beberapa baris teratas.", lain: true },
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
    "SQL langsung di berkas: Athena, external table BigQuery, SQL analytics endpoint dengan shortcut. Tanpa menyalin, tetapi membayar data yang dibaca.",
    "Database, CDC, fungsi, rahasia, pemantauan, dan laporan punya padanan di ketiga cloud; cari kebutuhannya dulu.",
    "Halaman perbandingan resmi adalah titik awal, bukan daftar penggantian satu lawan satu.",
    "BigQuery sandbox bisa dipakai tanpa kartu kredit; free tier AWS, Azure, dan Google Cloud meminta metode pembayaran.",
  ],
  drills,
};
