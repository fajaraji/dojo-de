// Fakta produk dibaca 28 Des 2026 di docs.databricks.com. Daftar klaim: docs/riset/2026-12-28-sumber-cloud-09.md
import { drills } from "./soal/cloud-09.js";

const SIAP_UC = `create schema uc;
create table uc.orders as
select order_id, customer_id, order_ts, status from app.orders;
create role analis;`;

export default {
  id: "cloud-09",
  part: "cloud",
  title: "Databricks",
  topik: "workspace, compute, Unity Catalog, GRANT, lineage, Auto Loader, COPY INTO, pipeline, Lakeflow Jobs, Asset Bundles, liquid clustering, Delta Sharing, MLflow, DBU",
  lead: "Spark yang sudah kamu kenal, dibungkus menjadi satu layanan. Di bab ini kamu melihat bagian mana yang Spark biasa, mana yang tambahan Databricks, dan bagaimana mencobanya gratis.",
  pembuka: "<p>Databricks tidak bisa dijalankan di halaman ini. Kode yang hanya hidup di Databricks ditampilkan untuk dibaca, lalu gagasannya kamu jalankan dengan SQL atau Python atas data TokoKita. Nama menu dan produk di bab ini dibaca dari dokumentasi Databricks untuk AWS pada 28 Desember 2026. Databricks sering mengganti nama, jadi cek lagi kalau layarmu berbeda.</p>",
  minutes: 120,
  goals: [
    "Menjelaskan beda Databricks, Spark biasa, dan Microsoft Fabric.",
    "Memilih jenis compute untuk eksplorasi, job terjadwal, dan query analis.",
    "Menata data dan izin di Unity Catalog.",
    "Memilih cara memuat berkas: COPY INTO, Auto Loader, atau pipeline.",
    "Menghitung perkiraan biaya dari DBU.",
  ],
  terms: [
    { term: "workspace", def: "Ruang kerja Databricks di satu region cloud: tempat notebook, job, dashboard, dan pengaturan aksesnya." },
    { term: "compute", def: "Mesin yang menjalankan kode atau query. Disimpan terpisah dari datanya." },
    { term: "Unity Catalog", def: "Lapisan Databricks yang mendaftar semua tabel dan berkas, mengatur siapa boleh apa, dan mencatat alur data." },
    { term: "metastore", def: "Wadah paling atas di Unity Catalog. Satu metastore untuk satu region." },
    { term: "volume", def: "Folder di Unity Catalog untuk berkas apa saja, misalnya CSV atau JSON mentah." },
    { term: "lineage", def: "Catatan tabel atau kolom mana dibuat dari tabel atau kolom mana." },
    { term: "streaming table", def: "Tabel yang diisi dengan hanya mengolah data yang baru datang." },
    { term: "materialized view", def: "Hasil query yang disimpan sebagai data dan diperbarui lewat refresh." },
    { term: "expectation", def: "Aturan mutu data yang ditempel pada tabel di pipeline, dengan tindakan kalau dilanggar." },
    { term: "DBU", def: "Databricks Unit, satuan pemakaian compute yang menjadi dasar tagihan Databricks." },
  ],
  introduces: [],
  sections: [
    {
      title: "Lowongan meminta Databricks. Bukankah itu Spark?",
      topik: "workspace, lakehouse, Databricks dan Fabric",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Job ad: Data Engineer (Databricks)</b><p>You will build pipelines on Databricks, govern data with Unity Catalog, and keep compute costs under control.</p></blockquote>
<p>Tiga kata kerja di situ memberi peta bab ini: <b>build</b> (membuat alur data), <b>govern</b> (mengatur siapa boleh apa), dan <b>keep costs under control</b> (menjaga biaya). Hanya yang pertama yang bisa dikerjakan dengan Spark saja.</p>
<p><a href="#cloud-03">Spark</a> adalah mesin olah data. Kalau kamu memasangnya sendiri, kamu juga harus menyediakan server, penyimpanan, daftar tabel, izin, penjadwal, dan pemantauan. Databricks menjual semua itu sebagai satu layanan di atas AWS, Azure, atau Google Cloud. Datanya disimpan sebagai tabel <a href="#cloud-04">Delta</a> atau Iceberg di penyimpanan cloud, gaya yang disebut lakehouse: berkas terbuka yang diperlakukan seperti tabel database.</p>`,
        `<div class="tw"><table class="t"><tr><th></th><th>Spark pasang sendiri</th><th>Databricks</th><th>Microsoft Fabric</th></tr>
<tr><td>Mesin</td><td>Kamu pasang dan rawat</td><td>Disediakan, berbasis Spark ditambah Photon</td><td>Spark, SQL, dan mesin lain di satu produk</td></tr>
<tr><td>Izin dan katalog</td><td>Kamu rakit sendiri</td><td>Unity Catalog</td><td>Peran workspace dan keamanan di OneLake</td></tr>
<tr><td>Cloud</td><td>Di mana saja</td><td>AWS, Azure, Google Cloud</td><td>Layanan Microsoft</td></tr>
<tr><td>Cara bayar</td><td>Server yang kamu sewa</td><td>DBU per pemakaian</td><td>Kapasitas yang kamu beli atau sewa</td></tr></table></div>`,
        `<p>Satu istilah yang langsung kamu temui: <b>workspace</b>. Itu ruang kerja di satu region, berisi notebook, job, dashboard, dan pengaturan akses. Data yang awet tidak tinggal di dalamnya, melainkan di penyimpanan cloud. Workspace bisa dibuat sebagai serverless workspace (sudah berisi compute dan penyimpanan bawaan) atau classic workspace (mesin dan penyimpanannya dibuat di akun cloud milikmu).</p>`,
      ],
      cek: {
        q: "Temanmu berkata, 'Kami sudah punya Spark, jadi Databricks tidak menambah apa-apa.' Tanggapan mana yang paling tepat?",
        opsi: [
          { t: "Ia menambah katalog, izin, job, dan pengelolaan mesin", benar: true, kenapa: "Spark adalah mesin olahnya. Yang dijual Databricks adalah semua hal di sekitar mesin itu." },
          { t: "Ia mengganti Spark dengan mesin yang sama sekali lain", kenapa: "Databricks tetap memakai Spark. Photon mempercepat sebagian kerja tanpa mengubah kode Spark." },
          { t: "Ia hanya menambah tampilan notebook di peramban", kenapa: "Notebook hanya salah satu bagian. Unity Catalog dan pengelolaan compute jauh lebih berarti." },
        ],
      },
      latihan: ["cloud-09-01"],
    },
    {
      title: "Mau mencoba tanpa kartu kredit kantor?",
      topik: "Free Edition",
      isi: [
        `<p>Kamu ingin mencoba sebelum wawancara. Databricks punya <b>Free Edition</b> untuk pelajar, pengajar, dan orang yang belajar sendiri. Ia menggantikan Community Edition yang sudah dihentikan pada 2025, jadi tutorial lama yang menyuruhmu membuat cluster di Community Edition tidak berlaku lagi.</p>`,
        { judul: "Dari nol sampai query pertama", langkah: [
          { t: "<p>Buka halaman pendaftaran Free Edition dari dokumentasi resmi (tautannya ada di bagian sumber). Pilih cara daftar: kode lewat email, akun Google, atau akun Microsoft.</p>" },
          { t: "<p>Databricks membuat satu workspace untukmu, lengkap dengan compute serverless dan penyimpanan bawaan. Kamu tidak memasang apa pun.</p>" },
          { t: "<p>Siapkan berkas CSV kecil. Di panel samping, pilih <b>New</b>, lalu <b>Add or upload data</b>, lalu <b>Upload files to a volume</b>. Pilih volume tujuan, atau buat volume baru di skema yang kamu pilih.</p>" },
          { t: "<p>Buat notebook baru, lalu baca berkas itu dengan jalur volume, misalnya <code>spark.read.csv(\"/Volumes/katalog/skema/volume/orders.csv\", header=True)</code>. Panel Catalog menunjukkan nama katalog dan skema yang kamu punya.</p>" },
          { t: "<p>Simpan sebagai tabel dengan <code>df.write.saveAsTable(\"katalog.skema.orders\")</code>, lalu tanyai dengan SQL dari notebook atau dari SQL editor.</p>" },
        ] },
        `<p>Batasnya penting diketahui supaya kamu tidak heran:</p>
<div class="tw"><table class="t"><tr><th>Bagian</th><th>Batas Free Edition</th></tr>
<tr><td>Compute</td><td>Hanya serverless, ukurannya dibatasi. R dan Scala tidak tersedia.</td></tr>
<tr><td>SQL warehouse</td><td>Satu, ukuran 2X-Small</td></tr>
<tr><td>Job</td><td>Paling banyak 5 task berjalan bersamaan per akun</td></tr>
<tr><td>Pipeline</td><td>Satu pipeline aktif untuk setiap jenis pipeline</td></tr>
<tr><td>Kuota</td><td>Kalau terlampaui, compute mati sampai besok (kasus berat: sampai akhir bulan). Data tidak dihapus.</td></tr>
<tr><td>Pemakaian</td><td>Tidak boleh untuk tujuan komersial, tanpa jaminan layanan, akun yang lama tidak aktif bisa dihapus</td></tr></table></div>
<p>Jadi: jangan taruh data kantor di sana. Untuk portofolio, simpan kodenya di Git, karena akun yang lama tidak dipakai bisa hilang.</p>`,
      ],
      cek: {
        q: "Kamu ingin belajar membaca Spark UI dan mengatur jumlah worker cluster sendiri. Apakah Free Edition cukup?",
        opsi: [
          { t: "Tidak, karena hanya ada compute serverless", benar: true, kenapa: "Compute yang bisa kamu atur sendiri tidak tersedia di sana, dan serverless tidak punya Spark UI." },
          { t: "Ya, semua fitur ada tetapi datanya kecil", kenapa: "Bukan hanya ukuran data yang dibatasi. Beberapa fitur memang tidak ada." },
          { t: "Ya, asal akun sudah diverifikasi lewat LinkedIn", kenapa: "Verifikasi menaikkan sebagian batas, bukan membuka semua fitur." },
        ],
      },
      latihan: ["cloud-09-02"],
    },
    {
      title: "Empat tombol compute. Yang mana untuk apa?",
      topik: "all-purpose compute, jobs compute, serverless, SQL warehouse",
      isi: [
        `<p>Di hari pertama kamu diminta menjalankan tiga hal: mencoba-coba data di notebook, menjadwalkan job malam, dan melayani query analis. Ketiganya butuh mesin, dan salah pilih berarti tagihan yang tidak perlu.</p>
<p><b>Compute</b> adalah mesin yang menjalankan kode. Yang klasik terdiri dari mesin virtual di akun cloud-mu:</p>
<ul><li><b>All-purpose compute</b>: kamu buat, matikan, dan nyalakan lagi sendiri. Bisa dipakai beberapa orang. Cocok untuk eksplorasi.</li>
<li><b>Jobs compute</b>: dibuat oleh penjadwal saat job jalan, dimatikan saat job selesai, dan tidak bisa dinyalakan ulang. Tarifnya berbeda dari all-purpose.</li></ul>
<p>Lalu ada dua pilihan lain:</p>
<ul><li><b>Serverless compute</b>: mesinnya dikelola Databricks. Kamu tidak memilih ukuran server, dan ada untuk notebook, job, dan pipeline. Batasannya: tidak ada Spark UI. <code>checkpoint()</code>, yang menyimpan hasil antara sebuah DataFrame ke penyimpanan, tidak didukung. Streaming hanya bisa dengan <code>availableNow</code> (olah semua yang ada, lalu berhenti) atau <code>once</code> yang sudah usang.</li>
<li><b>SQL warehouse</b>: compute khusus untuk query SQL, dashboard, dan alat BI. Ada tiga jenis: serverless, pro, dan classic. Dokumentasi menyarankan serverless kalau tersedia.</li></ul>`,
        `<div class="tw"><table class="t"><tr><th>Kebutuhan</th><th>Pilihan</th><th>Kenapa</th></tr>
<tr><td>Mencoba kode sambil berpikir</td><td>All-purpose atau serverless notebook</td><td>Hidup selama dipakai, hasil langsung terlihat</td></tr>
<tr><td>Job tiap malam</td><td>Jobs compute atau serverless jobs</td><td>Mati sendiri saat selesai, biayanya bisa dilacak per job</td></tr>
<tr><td>Analis dan dashboard</td><td>SQL warehouse</td><td>Dibuat untuk banyak query SQL bersamaan</td></tr></table></div>
<p>All-purpose compute punya pengaturan <b>auto termination</b>: mati sendiri setelah diam sekian menit. Selama menunggu, biaya tetap berjalan. Menjalankan job terjadwal di all-purpose compute tidak disarankan: tarifnya lain, mesinnya berebut dengan orang lain, dan biaya per job sulit dipisahkan.</p>`,
      ],
      cek: {
        q: "Job malam 20 menit dijadwalkan di all-purpose compute yang dipakai tim seharian. Saran pertamamu?",
        opsi: [
          { t: "Pindahkan ke jobs compute atau serverless", benar: true, kenapa: "Mesinnya milik job itu sendiri, mati saat selesai, dan biayanya bisa dipisahkan." },
          { t: "Perbesar all-purpose compute supaya lebih cepat", kenapa: "Itu menambah biaya sepanjang hari dan tidak menghilangkan rebutan mesin." },
          { t: "Matikan auto termination supaya selalu siap", kenapa: "Mesin yang tidak pernah mati ditagih terus, juga saat tidak ada kerja." },
        ],
      },
      latihan: ["cloud-09-03", "cloud-09-04"],
    },
    {
      title: "Kode yang sama, versi mesin yang berbeda",
      topik: "Databricks Runtime, Photon, dbutils",
      isi: [
        `<p>Rekanmu berkata kodenya jalan di cluster-nya tetapi gagal di cluster-mu. Sebelum menyalahkan kode, bandingkan <b>Databricks Runtime</b> keduanya. Itu paket berisi Spark dan pustaka lain dengan nomor versi. Setiap compute klasik memakai satu versi Databricks Runtime yang dipilih saat dibuat. Versi bertanda <b>LTS</b> (dukungan jangka panjang) didukung tiga tahun.</p>
<div class="tw"><table class="t"><tr><th>Runtime (28 Des 2026)</th><th>Spark di dalamnya</th><th>Catatan</th></tr>
<tr><td>19</td><td>4.3.0</td><td>Terbaru, belum LTS</td></tr>
<tr><td>18 LTS</td><td>4.1.0</td><td>LTS terbaru</td></tr>
<tr><td>17.3 LTS</td><td>4.0.0</td><td></td></tr>
<tr><td>16.4 LTS</td><td>3.5.2</td><td></td></tr></table></div>
<p>Untuk produksi, pilih versi LTS dan tulis versinya di konfigurasi, supaya perilaku tidak berubah diam-diam.</p>
<p><b>Photon</b> adalah mesin query buatan Databricks yang mengolah data berkelompok per kolom. Kode tidak perlu diubah. Ia aktif di serverless dan SQL warehouse, dan secara bawaan menyala di compute klasik. Photon memakai tarif DBU yang berbeda, dan tidak membantu semua hal: UDF, RDD, Dataset, dan streaming yang menyimpan keadaan tidak didukung, dan query yang sudah di bawah dua detik tidak banyak terasa bedanya.</p>`,
        `<p>Di notebook Databricks ada alat bantu bernama <b>dbutils</b>. Bukan bagian Spark, jadi tidak ada di laptopmu.</p>`,
        { lang: "file", filename: "notebook.py", code: `# lihat isi volume, salin, dan tulis berkas
dbutils.fs.ls("/Volumes/main/default/landing/")
dbutils.fs.cp("/Volumes/main/default/landing/a.csv", "/Volumes/main/default/landing/a_salinan.csv")

# parameter yang bisa diisi dari job
dbutils.widgets.text("tanggal", "2025-10-31", "Tanggal olah")
tanggal = dbutils.widgets.get("tanggal")

# kata sandi diambil dari penyimpanan rahasia, tidak ditulis di kode
kunci = dbutils.secrets.get(scope="toko", key="api_pemasok")

# jalankan notebook lain
dbutils.notebook.run("bersihkan_pesanan", 600, {"tanggal": tanggal})`, note: "Contoh untuk dibaca. <code>dbutils.help()</code> menampilkan daftar modulnya. Nilai dari <code>secrets</code> disamarkan di keluaran notebook." },
        `<p>Parameter lewat widget membuat notebook yang sama bisa dipakai untuk tanggal mana pun. Berikut bentuk logikanya dengan Python biasa:</p>`,
        { lang: "py", code: `import pandas as pd

parameter = {"tanggal": "2025-10-31"}

o = pd.read_csv("/data/app/orders.csv")
hari = o[o["order_ts"].str.startswith(parameter["tanggal"])]
print("tanggal:", parameter["tanggal"])
print("pesanan:", len(hari))
print("selesai:", (hari["status"] == "completed").sum())`, note: "Angka selesai 0 karena 31 Oktober adalah hari terakhir di data: pesanannya masih diproses, dikirim, atau dibatalkan. Job yang tanggalnya tertulis di kode hanya bisa mengolah satu hari. Job yang tanggalnya parameter bisa diulang untuk hari yang gagal." },
      ],
      cek: {
        q: "Kode jalan di satu cluster dan gagal di cluster lain dengan error fungsi tidak dikenal. Apa yang kamu bandingkan dulu?",
        opsi: [
          { t: "Versi Databricks Runtime keduanya", benar: true, kenapa: "Fungsi baru Spark hanya ada di runtime yang membawa versi Spark yang cukup baru." },
          { t: "Jumlah worker di masing-masing cluster", kenapa: "Jumlah worker mengubah kecepatan, bukan daftar fungsi yang dikenal." },
          { t: "Isi tabel yang dibaca keduanya", kenapa: "Error nama fungsi muncul sebelum data dibaca." },
        ],
      },
      latihan: ["cloud-09-05"],
    },
    {
      title: "Tabel orders yang mana?",
      topik: "Unity Catalog, metastore, catalog.schema.table, managed table",
      isi: [
        `<p>Tiga tim punya tabel bernama <code>orders</code>: hasil mentah, hasil bersih, dan salinan untuk percobaan. <b>Unity Catalog</b> menyelesaikannya dengan nama tiga bagian, <code>catalog.schema.table</code>.</p>
<div class="tw"><table class="t"><tr><th>Tingkat</th><th>Contoh TokoKita</th><th>Kegunaan</th></tr>
<tr><td>metastore</td><td>satu per region</td><td>Wadah paling atas; workspace ditempelkan ke metastore di regionnya</td></tr>
<tr><td>catalog</td><td><code>prod</code>, <code>dev</code></td><td>Pemisah besar, sering menurut lingkungan atau divisi</td></tr>
<tr><td>schema</td><td><code>bersih</code></td><td>Kelompok di dalam katalog</td></tr>
<tr><td>table, view, volume</td><td><code>orders</code></td><td>Isinya</td></tr></table></div>`,
        { lang: "file", filename: "buat.sql", code: `CREATE CATALOG IF NOT EXISTS prod;
CREATE SCHEMA IF NOT EXISTS prod.bersih;
CREATE TABLE prod.bersih.orders (order_id BIGINT, status STRING);
SELECT * FROM prod.bersih.orders;`, note: "Contoh untuk dibaca. Tabel tanpa <code>LOCATION</code> adalah <b>managed table</b>: Unity Catalog yang menentukan tempat berkasnya. Tabel dengan <code>LOCATION</code> adalah <b>external table</b>: tempatnya kamu tentukan." },
        `<p>Bedanya terasa saat tabel dihapus. Menghapus managed table membuat datanya ikut dihapus permanen setelah masa pemulihan (bawaannya 7 hari; sebelum itu bisa dikembalikan dengan <code>UNDROP TABLE</code>). Menghapus external table tidak menghapus berkasnya.</p>
<p>PostgreSQL di halaman ini tidak punya tingkat katalog seperti itu, tetapi pasangan skema dan tabel bisa kamu rasakan: dua tabel bernama sama di dua skema.</p>`,
        { sql: `select 'mentah' as skema, count(*) as baris from mentah.orders
union all
select 'bersih', count(*) from bersih.orders
order by skema`, setup: `create schema mentah; create schema bersih;
create table mentah.orders as select * from app.orders;
create table bersih.orders as select * from app.orders where status = 'completed';`, note: "Nama tabel sama, isinya berbeda, dan nama skemanya yang membedakan. Di Unity Catalog ada satu tingkat lagi di atasnya." },
      ],
      cek: {
        q: "Rekanmu menghapus sebuah external table. Apa yang terjadi pada berkas datanya?",
        opsi: [
          { t: "Berkasnya tetap ada di penyimpanan", benar: true, kenapa: "Unity Catalog hanya menghapus pendaftarannya. Berkas external table dikelola olehmu." },
          { t: "Berkasnya langsung dihapus permanen", kenapa: "Itu juga bukan perilaku managed table, yang menunggu masa pemulihan dulu." },
          { t: "Berkasnya dihapus setelah 7 hari", kenapa: "Itu perilaku managed table, bukan external table." },
        ],
      },
      latihan: ["cloud-09-06"],
    },
    {
      title: "CSV pemasok bukan tabel. Ditaruh di mana?",
      topik: "volume, external location, storage credential",
      isi: [
        `<p>Pemasok mengirim CSV dan foto produk. Itu bukan tabel, tetapi tetap perlu izin dan pencatatan. Tempatnya adalah <b>volume</b>: folder yang terdaftar di Unity Catalog, dengan jalur <code>/Volumes/&lt;catalog&gt;/&lt;schema&gt;/&lt;volume&gt;/&lt;berkas&gt;</code>.</p>
<p>Ada <b>managed volume</b> (tempatnya diurus Unity Catalog) dan <b>external volume</b> (menunjuk folder cloud yang sudah ada, dan berkasnya tetap di sana kalau volume dihapus). Volume tidak bisa didaftarkan sebagai tabel: baca berkasnya, lalu tulis hasilnya ke tabel.</p>
<p>Untuk menunjuk folder cloud milikmu sendiri, Unity Catalog memisahkan dua hal. <b>Storage credential</b> menyimpan cara masuk (di AWS berupa peran IAM). <b>External location</b> menggabungkan jalur penyimpanan dengan credential itu. Dengan begitu kata sandi cloud tidak beredar di notebook, dan izin diberikan pada lokasinya.</p>`,
        { lang: "file", filename: "lokasi.sql", code: `CREATE EXTERNAL LOCATION IF NOT EXISTS landing_tokokita
  URL 's3://tokokita-landing'
  WITH (STORAGE CREDENTIAL cred_landing);

CREATE EXTERNAL VOLUME prod.mentah.pemasok
  LOCATION 's3://tokokita-landing/pemasok';

CREATE VOLUME prod.mentah.unggahan;`, note: "Contoh untuk dibaca. External volume menunjuk folder di dalam external location, di sini <code>pemasok</code>. Storage credential dibuat lebih dulu oleh admin. Volume tanpa kata <code>EXTERNAL</code> adalah managed volume." },
        `<p>Jalur volume selalu berbentuk sama, jadi mudah dirakit dari parameter job:</p>`,
        { lang: "py", code: `katalog, skema, volume = "prod", "mentah", "pemasok"
tanggal = "2025-10-31"

jalur = f"/Volumes/{katalog}/{skema}/{volume}/harga_{tanggal}.csv"
print(jalur)
print(jalur.split("/")[1:5])`, note: "Ganti <code>prod</code> menjadi <code>dev</code> dan kode yang sama membaca data percobaan. Karena itu nama katalog sebaiknya parameter." },
      ],
      cek: {
        q: "Tim perlu memberi akses baca ke folder S3 lama tanpa memindahkan isinya dan tanpa membagi kunci AWS. Rancangan mana yang cocok?",
        opsi: [
          { t: "External location lalu external volume", benar: true, kenapa: "Credential tersimpan di Unity Catalog, berkas tetap di tempatnya, dan izin diberikan pada volume." },
          { t: "Managed volume lalu salin semua berkas", kenapa: "Isinya dipindahkan, padahal permintaannya tanpa memindahkan." },
          { t: "Simpan kunci AWS di dalam notebook tim", kenapa: "Kunci di kode bisa terbaca siapa saja yang membuka notebook." },
        ],
      },
      latihan: ["cloud-09-07"],
    },
    {
      title: "Analis sudah diberi SELECT, tetapi tetap ditolak",
      topik: "GRANT, USE CATALOG, USE SCHEMA",
      isi: [
        `<p>Kamu menjalankan <code>GRANT SELECT</code> pada tabel, lalu analis mengirim tangkapan layar error. Di Unity Catalog, membaca tabel butuh tiga izin sekaligus: <code>USE CATALOG</code> pada katalognya, <code>USE SCHEMA</code> pada skemanya, dan <code>SELECT</code> pada tabelnya. Bentuk perintahnya:</p>`,
        { lang: "file", filename: "izin.sql", code: `GRANT USE CATALOG ON CATALOG prod TO \`tim-analis\`;
GRANT USE SCHEMA ON SCHEMA prod.bersih TO \`tim-analis\`;
GRANT SELECT ON TABLE prod.bersih.orders TO \`tim-analis\`;

SHOW GRANTS ON SCHEMA prod.bersih;
REVOKE SELECT ON TABLE prod.bersih.orders FROM \`tim-analis\`;`, note: "Contoh untuk dibaca." },
        `<p>PostgreSQL punya aturan yang mirip, sehingga kamu bisa melihat kegagalannya sungguhan: izin pada tabel tanpa izin memakai skema tidak cukup.</p>`,
        { sql: `grant select on uc.orders to analis;
set local role analis;
select count(*) from uc.orders`, setup: SIAP_UC, galat: "42501" },
        { sql: `grant usage on schema uc to analis;
grant select on uc.orders to analis;
set local role analis;
select count(*) as baris from uc.orders`, setup: SIAP_UC, note: "<code>usage</code> pada skema di PostgreSQL berperan seperti <code>USE SCHEMA</code>. Unity Catalog menambah satu tingkat lagi, <code>USE CATALOG</code>." },
        `<p>Izin di Unity Catalog <b>diwariskan ke bawah</b>: izin pada katalog berlaku untuk semua skema dan objek di dalamnya, juga yang dibuat kemudian. Karena itu <code>GRANT SELECT ON CATALOG prod</code> jauh lebih luas daripada kelihatannya. Yang boleh memberi izin: pemilik objek, pemilik katalog atau skema yang memuatnya, pemegang hak <code>MANAGE</code> pada objek itu, dan admin metastore. Beri izin kepada grup, bukan orang satu per satu.</p>`,
      ],
      cek: {
        q: "Analis punya SELECT pada prod.bersih.orders tetapi query-nya ditolak. Apa yang paling mungkin kurang?",
        opsi: [
          { t: "USE CATALOG atau USE SCHEMA", benar: true, kenapa: "Tanpa keduanya, izin SELECT pada tabel tidak cukup untuk membacanya." },
          { t: "MODIFY pada tabel yang sama", kenapa: "MODIFY untuk mengubah isi, bukan untuk membaca." },
          { t: "Izin untuk membuat cluster baru", kenapa: "Izin data dan izin compute terpisah, dan error izin tabel tidak datang dari compute." },
        ],
      },
      latihan: ["cloud-09-08", "cloud-09-09"],
    },
    {
      title: "Kolom ini mau diubah. Siapa yang akan terkena?",
      topik: "lineage",
      isi: [
        `<p>Kamu diminta mengganti arti kolom <code>status</code>. Sebelum menyentuhnya, kamu perlu tahu tabel, job, dan dashboard mana yang membacanya. <b>Lineage</b> Unity Catalog mencatat hal itu otomatis, sampai tingkat kolom, untuk query yang dijalankan di Databricks lewat DataFrame atau SQL.</p>
<p>Cara melihatnya: buka Catalog Explorer, pilih tabel, buka tab <b>Lineage</b>, lalu <b>See Lineage Graph</b>. Klik sebuah kolom untuk melihat asal dan pemakainya. Data yang sama ada di tabel sistem <code>system.access.table_lineage</code> dan <code>system.access.column_lineage</code> (bawaannya menyimpan 395 hari terakhir).</p>
<p>Ada batasnya, dan batas ini penting saat menilai "tidak ada yang memakai": RDD tidak tercatat, lineage UDF hanya sampai tingkat tabel, dan pemakai di luar Databricks yang membaca berkas langsung tidak ikut terlihat.</p>`,
        `<p>Gagasannya sama dengan melihat view mana bergantung pada tabel mana. PostgreSQL menyimpannya di katalog sistem:</p>`,
        { sql: `select view_schema || '.' || view_name as hasil,
       table_schema || '.' || table_name as dibuat_dari
from information_schema.view_table_usage
where view_schema = 'gold'
order by hasil, dibuat_dari`, setup: `create schema gold;
create view gold.penjualan_harian as
  select order_ts::date as tgl, count(*) as pesanan
  from app.orders where status = 'completed' group by 1;
create view gold.penjualan_bulanan as
  select date_trunc('month', tgl) as bulan, sum(pesanan) as pesanan
  from gold.penjualan_harian group by 1;`, note: "Ikuti dari sumbernya: <code>app.orders</code> dipakai membuat <code>penjualan_harian</code>, lalu <code>penjualan_harian</code> dipakai membuat <code>penjualan_bulanan</code>. Mengubah <code>status</code> di <code>app.orders</code> akan terasa sampai laporan bulanan." },
      ],
      cek: {
        q: "Lineage tidak menunjukkan satu pun pemakai sebuah tabel. Bolehkah langsung kamu hapus?",
        opsi: [
          { t: "Belum, pastikan dulu pemakai di luar catatan itu", benar: true, kenapa: "Lineage punya batas: pemakai di luar Databricks dan RDD tidak tercatat. Tanya pemiliknya dan cek log akses." },
          { t: "Boleh, karena lineage mencatat semua pemakai", kenapa: "Ia mencatat query yang berjalan lewat Databricks, bukan semua akses yang mungkin." },
          { t: "Boleh, asalkan tabelnya berjenis managed", kenapa: "Jenis tabel tidak berkaitan dengan siapa yang memakainya." },
        ],
      },
      latihan: ["cloud-09-10"],
    },
    {
      title: "Berkas yang sama jangan dimuat dua kali",
      topik: "COPY INTO, idempoten",
      isi: [
        `<p>Job pemuat harus berjalan ulang tanpa menggandakan data. Sifat itu disebut <b>idempoten</b>: dijalankan sekali atau tiga kali, hasilnya sama. <b>COPY INTO</b> adalah perintah SQL yang mengingat berkas mana yang sudah dimuat dan melewatinya.</p>`,
        { lang: "file", filename: "muat.sql", code: `COPY INTO prod.mentah.pesanan
FROM '/Volumes/prod/mentah/landing/pesanan'
FILEFORMAT = CSV
FORMAT_OPTIONS ('header' = 'true')
COPY_OPTIONS ('mergeSchema' = 'true');`, note: "Contoh untuk dibaca. Tabelnya sudah ada lebih dulu. <code>mergeSchema</code> mengizinkan kolom baru ditambahkan. Format lain yang didukung: JSON, XML, Avro, ORC, Parquet, text, dan binary." },
        `<p>Gagasan di baliknya sederhana: simpan daftar berkas yang sudah diproses. Perhatikan pemanggilan kedua dan ketiga.</p>`,
        { lang: "py", code: `berkas = {"hari1.csv": 120, "hari2.csv": 95}
sudah = set()
total = 0

def muat():
    global total
    baru = [n for n in berkas if n not in sudah]
    for n in baru:
        total += berkas[n]
        sudah.add(n)
    print("dimuat:", baru, "| total baris:", total)

muat()
muat()
berkas["hari3.csv"] = 110
muat()`, note: "Pemuatan kedua tidak melakukan apa-apa. Yang ketiga hanya memuat berkas baru." },
        `<p>Kapan memakai COPY INTO? Dokumentasi memberi ancar-ancar: ribuan berkas sepanjang waktu masih cocok, sedangkan jutaan berkas sebaiknya memakai Auto Loader. Memuat ulang sebagian berkas yang diunggah ulang lebih mudah dengan COPY INTO. Untuk pengguna SQL, dokumentasi menyarankan streaming table kalau ingin pemuatan yang lebih tahan dan bisa berkembang.</p>`,
      ],
      cek: {
        q: "Job COPY INTO mati di tengah jalan lalu dijalankan lagi dengan perintah yang sama. Apa yang terjadi pada berkas yang sudah selesai dimuat?",
        opsi: [
          { t: "Dilewati, karena sudah tercatat", benar: true, kenapa: "COPY INTO bisa diulang dengan aman: berkas yang sudah dimuat tidak dimuat lagi." },
          { t: "Dimuat ulang sehingga barisnya ganda", kenapa: "Itu yang terjadi kalau memakai INSERT biasa atas seluruh folder." },
          { t: "Perintahnya ditolak karena tabel sudah berisi", kenapa: "Tabel berisi tidak membuat COPY INTO ditolak." },
        ],
      },
      latihan: ["cloud-09-11"],
    },
    {
      title: "Berkas datang terus, dan kolomnya berubah",
      topik: "Auto Loader, cloudFiles, schema evolution",
      isi: [
        `<p>Folder pemasok sekarang menerima ribuan berkas kecil per hari, dan suatu hari muncul kolom baru. <b>Auto Loader</b> adalah sumber Structured Streaming bernama <code>cloudFiles</code>. Ia menemukan berkas baru, mengingat yang sudah diolah di checkpoint, dan bisa menebak serta menyimpan skema.</p>`,
        { lang: "file", filename: "autoloader.py", code: `(spark.readStream.format("cloudFiles")
    .option("cloudFiles.format", "json")
    .option("cloudFiles.schemaLocation", "/Volumes/prod/mentah/cek/skema")
    .load("/Volumes/prod/mentah/landing/pesanan")
    .writeStream
    .option("checkpointLocation", "/Volumes/prod/mentah/cek/pesanan")
    .trigger(availableNow=True)
    .toTable("prod.mentah.pesanan"))`, note: "Contoh untuk dibaca. <code>schemaLocation</code> menyimpan skema yang ditemukan beserta perubahannya. <code>availableNow</code> mengolah semua yang ada lalu berhenti, cocok untuk penjadwal. Urutan berkas yang diproses tidak dijamin." },
        `<p>Apa yang terjadi saat ada kolom baru diatur oleh <code>cloudFiles.schemaEvolutionMode</code>:</p>
<div class="tw"><table class="t"><tr><th>Mode</th><th>Yang terjadi</th></tr>
<tr><td><code>addNewColumns</code> (bawaan tanpa skema tulisanmu)</td><td>Stream berhenti dengan error setelah kolom ditambahkan ke skema; jalankan lagi, ia lanjut</td></tr>
<tr><td><code>rescue</code></td><td>Skema tidak berubah; kolom baru masuk ke kolom penyelamat</td></tr>
<tr><td><code>failOnNewColumns</code></td><td>Stream berhenti sampai kamu memperbarui skema atau menyingkirkan berkasnya</td></tr>
<tr><td><code>none</code> (bawaan kalau skema kamu tulis)</td><td>Kolom baru diabaikan</td></tr></table></div>
<p>Saat skema ditebak, ada kolom <code>_rescued_data</code> yang menampung nilai yang tidak cocok sebagai teks JSON beserta jalur berkas asalnya.</p>`,
        { lang: "py", code: `skema = ["order_id", "status"]
baris = [{"order_id": 1, "status": "completed"},
         {"order_id": 2, "status": "shipped", "kurir": "JNE"}]

for b in baris:
    utama = {k: b.get(k) for k in skema}
    selamat = {k: v for k, v in b.items() if k not in skema}
    print(utama, "| _rescued_data:", selamat or None)`, note: "Meniru mode <code>rescue</code>: tidak ada data yang hilang, dan kamu bisa memutuskan belakangan apakah <code>kurir</code> jadi kolom resmi." },
      ],
      cek: {
        q: "Stream Auto Loader berhenti dengan error tepat setelah pemasok menambah kolom; mode-nya bawaan tanpa skema tulisanmu. Langkah yang wajar?",
        opsi: [
          { t: "Jalankan lagi; skemanya sudah diperbarui", benar: true, kenapa: "addNewColumns menambah kolom ke skema lalu menghentikan stream. Jalan berikutnya melanjutkan, jadi job perlu diatur mencoba ulang." },
          { t: "Hapus checkpoint lalu muat semua dari awal", kenapa: "Itu membuat semua berkas diolah lagi dan bisa menggandakan data." },
          { t: "Buang berkas yang punya kolom baru itu", kenapa: "Datanya sah. Membuangnya berarti kehilangan pesanan." },
        ],
      },
      latihan: ["cloud-09-12"],
    },
    {
      title: "Laporan yang selalu baru tanpa menulis job sendiri",
      topik: "streaming table, materialized view",
      isi: [
        `<p>Dua tabel di alurmu punya sifat berbeda. Data mentah hanya bertambah dan tidak perlu diolah ulang. Ringkasan harus benar walaupun data lama berubah. Databricks menyediakan dua jenis objek untuk itu:</p>
<ul><li><b>Streaming table</b>: setiap refresh hanya mengolah data yang baru datang sejak sebelumnya. Cocok untuk memuat berkas atau antrean pesan.</li>
<li><b>Materialized view</b>: hasil query yang disimpan. Refresh membuatnya sama dengan hasil query atas data sekarang, termasuk perubahan pada baris lama.</li></ul>`,
        { lang: "file", filename: "alur.sql", code: `CREATE OR REFRESH STREAMING TABLE pesanan_mentah
AS SELECT * FROM STREAM read_files(
  '/Volumes/prod/mentah/landing/pesanan', format => 'csv', header => 'true');

CREATE OR REFRESH MATERIALIZED VIEW penjualan_status
AS SELECT status, count(*) AS pesanan
FROM pesanan_mentah
GROUP BY status;`, note: "Contoh untuk dibaca. <code>STREAM</code> berarti baca yang baru saja. <code>read_files</code> memakai Auto Loader di balik layar." },
        `<p>PostgreSQL juga punya materialized view, dan sifat terpentingnya bisa kamu lihat: isinya tidak berubah sampai di-refresh.</p>`,
        { sql: `insert into uc.orders values (999999, 1, '2025-10-31 23:00', 'completed');

select (select sum(n) from uc.ringkas) as di_ringkasan,
       (select count(*) from uc.orders) as di_tabel`, setup: `${SIAP_UC}
create materialized view uc.ringkas as
select status, count(*) as n from uc.orders group by status;`, note: "Selisih satu baris: itu yang belum di-refresh. Tambahkan <code>refresh materialized view uc.ringkas;</code> sebelum <code>select</code>, dan keduanya sama." },
        `<p>Di Databricks, refresh bisa dijadwalkan, misalnya <code>SCHEDULE EVERY 1 HOUR</code>. Kalau analis melihat angka lama, pertanyaan pertama: kapan terakhir di-refresh?</p>`,
      ],
      cek: {
        q: "Status pesanan lama bisa berubah, dan ringkasan per status harus mengikuti. Objek mana yang cocok untuk ringkasan itu?",
        opsi: [
          { t: "Materialized view atas tabel pesanan", benar: true, kenapa: "Refresh membuat hasilnya sama dengan query atas data sekarang, termasuk baris lama yang berubah." },
          { t: "Streaming table yang menambah hitungan", kenapa: "Streaming table mengolah data baru yang ditambahkan. Perubahan pada baris lama bukan hal yang ditanganinya secara polos." },
          { t: "Berkas CSV yang diekspor sekali sebulan", kenapa: "Ekspor sebulan sekali tidak mengikuti koreksi data sampai ekspor berikutnya." },
        ],
      },
      latihan: ["cloud-09-13"],
    },
    {
      title: "Baris harga kosong lolos sampai dashboard",
      topik: "expectation: warn, drop, fail",
      isi: [
        `<p>Harga berbentuk teks <code>Rp 63.900</code> lolos ke tabel bersih, dan laporan margin jadi aneh. Di pipeline Databricks, aturan mutu ditulis sebagai <b>expectation</b> pada tabelnya. Setiap aturan punya nama, syarat, dan tindakan kalau dilanggar.</p>`,
        { lang: "file", filename: "mutu.sql", code: `CREATE OR REFRESH STREAMING TABLE harga_bersih(
  CONSTRAINT sku_ada   EXPECT (sku_text IS NOT NULL) ON VIOLATION FAIL UPDATE,
  CONSTRAINT harga_angka EXPECT (price_text RLIKE '^[0-9]+$') ON VIOLATION DROP ROW,
  CONSTRAINT ada_pemasok EXPECT (supplier IS NOT NULL)
)
AS SELECT * FROM STREAM(prod.mentah.harga_pemasok);`, note: "Contoh untuk dibaca." },
        `<div class="tw"><table class="t"><tr><th>Tindakan</th><th>Baris yang melanggar</th><th>Kapan dipakai</th></tr>
<tr><td>Tanpa <code>ON VIOLATION</code> (warn, bawaan)</td><td>Tetap ditulis, jumlahnya dicatat</td><td>Ingin memantau dulu</td></tr>
<tr><td><code>DROP ROW</code></td><td>Dibuang, jumlahnya dicatat</td><td>Baris rusak tidak boleh sampai hilir, tetapi job tetap jalan</td></tr>
<tr><td><code>FAIL UPDATE</code></td><td>Pembaruan gagal dan dibatalkan</td><td>Aturan yang kalau dilanggar berarti sumbernya rusak</td></tr></table></div>
<p>Expectation hanya untuk streaming table, materialized view, dan view sementara di pipeline. Syaratnya tidak boleh memanggil fungsi Python buatanmu atau layanan luar. Di Python bentuknya <code>@dp.expect</code>, <code>@dp.expect_or_drop</code>, dan <code>@dp.expect_or_fail</code>.</p>
<p>Sebelum memasang <code>DROP ROW</code>, hitung dulu berapa yang akan terbuang:</p>`,
        { sql: `select count(*) as semua,
       count(*) filter (where price_text ~ '^[0-9]+$') as lolos,
       count(*) filter (where price_text !~ '^[0-9]+$') as dibuang
from raw.supplier_price_upload`, note: "Dari 61 baris, 51 akan dibuang. Itu tanda aturannya terlalu ketat untuk berkas ini: teks <code>Rp 63.900</code> sah dan hanya perlu dibersihkan sebelum diperiksa." },
      ],
      cek: {
        q: "Aturan 'order_id tidak boleh NULL' dilanggar berarti berkas sumber salah total. Tindakan mana yang tepat?",
        opsi: [
          { t: "FAIL UPDATE supaya pembaruan berhenti", benar: true, kenapa: "Data hilir tidak terisi dari sumber yang rusak, dan kegagalannya memberi tahu ada yang harus diperbaiki." },
          { t: "Warn saja supaya job tidak terganggu", kenapa: "Baris tanpa kunci akan masuk ke tabel bersih." },
          { t: "DROP ROW supaya barisnya hilang diam-diam", kenapa: "Masalah di sumber tersembunyi, dan bisa saja seluruh isi berkas terbuang." },
        ],
      },
      latihan: ["cloud-09-14"],
    },
    {
      title: "Lima langkah yang harus berurutan setiap malam",
      topik: "Lakeflow Jobs, Lakeflow pipelines",
      isi: [
        `<p>Muat, bersihkan, hitung, periksa, kirim. Kalau pembersihan gagal, hitung tidak boleh jalan. Databricks punya dua alat bernama mirip, keduanya di bawah nama <b>Lakeflow</b>:</p>
<div class="tw"><table class="t"><tr><th></th><th>Lakeflow pipelines</th><th>Lakeflow Jobs</th></tr>
<tr><td>Nama lama</td><td>Delta Live Tables (DLT)</td><td>Workflows</td></tr>
<tr><td>Yang kamu tulis</td><td>Definisi tabel: query dan expectation</td><td>Daftar task dan urutannya</td></tr>
<tr><td>Yang diurus alat</td><td>Urutan tabel, refresh bertahap, percobaan ulang</td><td>Jadwal, pemicu, ketergantungan, percobaan ulang</td></tr></table></div>
<p>Pipeline bisa dijalankan <b>triggered</b> (olah yang ada lalu berhenti) atau <b>continuous</b> (terus mengolah). Sebuah job bisa memuat task notebook, task pipeline, skrip Python, dan lain-lain, tersusun sebagai grafik tanpa lingkaran. Pemicu job: jadwal, tabel yang diperbarui, berkas yang tiba, model yang berubah, job lain yang selesai, atau terus-menerus.</p>`,
        { lang: "py", code: `from graphlib import TopologicalSorter

butuh = {"muat": [], "bersihkan": ["muat"], "hitung": ["bersihkan"],
         "periksa": ["hitung"], "kirim": ["periksa"], "arsip": ["muat"]}

gagal = {"bersihkan"}
status = {}
for t in TopologicalSorter(butuh).static_order():
    if any(status[d] != "ok" for d in butuh[t]):
        status[t] = "dilewati"
    else:
        status[t] = "gagal" if t in gagal else "ok"
    print(f"{t:10} {status[t]}")`, note: "<code>TopologicalSorter</code>, dari modul bawaan <code>graphlib</code>, mengurutkan task supaya yang dibutuhkan selalu dikerjakan lebih dulu. <code>arsip</code> tetap jalan karena hanya butuh <code>muat</code>. Setelah penyebabnya dibetulkan, jalankan <b>repair run</b>: hanya task yang gagal dan turunannya yang diulang." },
        `<p>Satu peringatan dari dokumentasi: repair run mengulang task dari awal, dan Lakeflow Jobs tidak membuat task-mu idempoten. Kalau task sempat menulis sebagian lalu gagal, mengulang <code>append</code> menggandakan data. Pakai MERGE atau overwrite per tanggal.</p>`,
      ],
      cek: {
        q: "Task memakai append, sempat menulis setengah, lalu gagal. Apa risiko repair run?",
        opsi: [
          { t: "Baris yang sudah tertulis menjadi ganda", benar: true, kenapa: "Task diulang dari awal. Append tidak tahu apa yang sudah pernah ditulis." },
          { t: "Seluruh job sebelumnya ikut diulang", kenapa: "Repair hanya mengulang task yang gagal dan yang bergantung padanya." },
          { t: "Jadwal job berikutnya otomatis dihapus", kenapa: "Repair run hanya menjalankan ulang task. Jadwal job tetap seperti semula." },
        ],
      },
      latihan: ["cloud-09-15"],
    },
    {
      title: "Job dibuat dengan klik. Bagaimana memindahkannya ke prod?",
      topik: "Asset Bundles, databricks.yml",
      isi: [
        `<p>Job di workspace percobaan dibuat lewat klik. Di produksi kamu harus mengulangi semua klik itu, dan selisihnya baru ketahuan saat gagal. Jawabannya: tulis job sebagai berkas di Git.</p>
<p>Alatnya <b>Declarative Automation Bundles</b>, yang dulu bernama <b>Databricks Asset Bundles</b>. Nama lama, Asset Bundles, masih akan kamu temui di lowongan dan artikel. Intinya berkas <code>databricks.yml</code> yang berisi sumber daya (job, pipeline) dan <b>target</b> (dev, prod).</p>`,
        { lang: "file", filename: "databricks.yml", code: `bundle:
  name: tokokita-malam

resources:
  jobs:
    olah_malam:
      name: olah-malam
      tasks:
        - task_key: bersihkan
          notebook_task:
            notebook_path: ./notebooks/bersihkan.py

targets:
  dev:
    default: true
  prod:
    workspace:
      host: https://<alamat-workspace-prod>`, note: "Contoh untuk dibaca. Compute job bisa ditambahkan di task; tanpa itu, workspace yang mendukungnya memakai serverless." },
        { lang: "file", filename: "terminal.sh", code: `databricks bundle validate
databricks bundle deploy -t dev
databricks bundle run -t dev olah_malam
databricks bundle deploy -t prod`, note: "Contoh untuk dibaca. <code>validate</code> memeriksa berkas, <code>deploy</code> membuat atau memperbarui sumber daya di target, <code>run</code> menjalankannya. Butuh Databricks CLI 0.218.0 atau lebih baru." },
        `<p>Di tim, urutannya: ubah berkas di cabang Git, buat permintaan gabung (pull request), jalankan tes dan <code>validate</code> otomatis, lalu deploy ke prod dari cabang utama. Yang di prod tidak diubah lewat klik, supaya Git tetap menjadi sumber yang benar.</p>`,
      ],
      cek: {
        q: "Apa manfaat utama menulis job sebagai bundle, dibanding membuatnya dengan klik?",
        opsi: [
          { t: "Perubahannya tercatat dan bisa diulang di prod", benar: true, kenapa: "Berkas di Git bisa diperiksa, dibandingkan, dan dideploy ulang dengan hasil yang sama." },
          { t: "Job-nya berjalan jauh lebih cepat di cluster", kenapa: "Bundle hanya cara mendefinisikan dan mengirim. Kecepatan tidak berubah." },
          { t: "Data prod otomatis disalin ke workspace dev", kenapa: "Bundle mengirim definisi, bukan data." },
        ],
      },
      latihan: ["cloud-09-16"],
    },
    {
      title: "Query kemarin 8 detik, hari ini 2 menit",
      topik: "OPTIMIZE, liquid clustering, ZORDER, VACUUM, predictive optimization",
      isi: [
        `<p>Stream menulis setiap menit, sehingga tabel berisi ribuan berkas kecil. Membuka berkas itu memakan waktu. Perintah-perintahnya sudah kamu temui di <a href="#cloud-04">bab Parquet dan Delta</a>. Di sini kamu melihat saran Databricks untuk tabel Unity Catalog.</p>
<div class="tw"><table class="t"><tr><th>Alat</th><th>Yang dikerjakan</th></tr>
<tr><td><code>OPTIMIZE tabel</code></td><td>Menggabungkan berkas kecil (sasaran bawaan sampai 1 GB)</td></tr>
<tr><td><code>CLUSTER BY (kolom)</code> (liquid clustering)</td><td>Menata data menurut kolom yang sering disaring, paling banyak empat kolom. Disarankan untuk semua tabel baru</td></tr>
<tr><td><code>OPTIMIZE ... ZORDER BY (kolom)</code></td><td>Cara lama menata; tidak bisa dipakai pada tabel liquid clustering</td></tr>
<tr><td><code>VACUUM tabel</code></td><td>Menghapus berkas yang tidak dipakai lagi dan lebih tua dari masa simpan (bawaan 7 hari)</td></tr>
<tr><td>Predictive optimization</td><td>Menjalankan OPTIMIZE, VACUUM, dan ANALYZE otomatis pada tabel managed</td></tr></table></div>`,
        { lang: "file", filename: "rawat.sql", code: `CREATE TABLE prod.bersih.klik (customer_id BIGINT, event_ts TIMESTAMP, page STRING)
CLUSTER BY (customer_id);

ALTER TABLE prod.bersih.klik CLUSTER BY (customer_id, event_ts);
OPTIMIZE prod.bersih.klik;
VACUUM prod.bersih.klik DRY RUN;`, note: "Contoh untuk dibaca. <code>DRY RUN</code> hanya mendaftar berkas yang akan dihapus." },
        `<p>Liquid clustering tidak bisa digabung dengan partisi atau ZORDER, dan kunci clustering bisa diubah belakangan tanpa mendesain ulang tabel. Predictive optimization aktif secara bawaan untuk akun yang memenuhi syarat (paket Premium ke atas di region yang didukung) dan tidak menjalankan ZORDER. Jangan memperpendek masa simpan VACUUM tanpa alasan: pembaca yang masih memakai berkas lama akan gagal, dan kamu kehilangan kemampuan melihat versi lama tabel.</p>
<p>Kenapa menata membantu? Setiap berkas mencatat nilai terkecil dan terbesar tiap kolom, sehingga berkas yang rentangnya tidak cocok dilewati:</p>`,
        { lang: "py", code: `import pandas as pd

e = pd.read_csv("/data/raw/web_events.csv")

def berkas_dibaca(t, ukuran=1000, pelanggan=100):
    dibaca = 0
    for i in range(0, len(t), ukuran):
        k = t["customer_id"].iloc[i:i + ukuran]
        dibaca += int(k.min() <= pelanggan <= k.max())
    return dibaca

print("jumlah berkas:", -(-len(e) // 1000))
print("urut waktu:", berkas_dibaca(e.sort_values("event_ts")))
print("urut pelanggan:", berkas_dibaca(e.sort_values("customer_id")))`, note: "Isi tabel dan query-nya sama. Yang berbeda hanya susunan data, dan itu mengubah jumlah berkas yang harus dibuka." },
      ],
      cek: {
        q: "Tabel baru akan sering disaring menurut customer_id yang nilainya sangat banyak. Saran pertama?",
        opsi: [
          { t: "CLUSTER BY (customer_id)", benar: true, kenapa: "Liquid clustering menangani kolom dengan banyak nilai tanpa membuat satu folder per nilai." },
          { t: "Partisi menurut customer_id", kenapa: "Ribuan partisi kecil menghasilkan banyak berkas kecil." },
          { t: "VACUUM setiap jam sekali", kenapa: "VACUUM membersihkan berkas lama, bukan menata data." },
        ],
      },
      latihan: ["cloud-09-17"],
    },
    {
      title: "Mitra memakai alat lain tetapi butuh datamu",
      topik: "Delta Sharing, share dan recipient, Iceberg",
      isi: [
        `<p>Mitra logistik ingin membaca data pengiriman. Mengirim CSV tiap pagi membuat salinan yang basi dan sulit dicabut. <b>Delta Sharing</b> memberi akses baca ke data yang tetap di tempatmu. Di dokumentasi Databricks per 28 Desember 2026 namanya <b>OpenSharing</b>; lowongan dan artikel lama masih menulis Delta Sharing.</p>
<p>Ada dua pihak. <b>Provider</b> membuat <b>share</b>, kumpulan baca saja berisi tabel dan objek lain. <b>Recipient</b> adalah penerimanya. Kalau recipient punya workspace Databricks dengan Unity Catalog, tidak perlu token. Kalau tidak, dipakai berbagi terbuka (open sharing) dengan token atau federasi OIDC, dan mereka boleh memakai alat lain.</p>`,
        { lang: "file", filename: "bagikan.sql", code: `CREATE SHARE IF NOT EXISTS kiriman_mitra;
ALTER SHARE kiriman_mitra ADD TABLE prod.bersih.shipments;
CREATE RECIPIENT IF NOT EXISTS mitra_logistik;
GRANT SELECT ON SHARE kiriman_mitra TO RECIPIENT mitra_logistik;`, note: "Contoh untuk dibaca. <code>SELECT</code> satu-satunya izin yang bisa diberikan atas sebuah share." },
        `<p>Cabut akses cukup dengan <code>REVOKE</code>. Yang perlu kamu pikirkan sebelum membagi: kolom apa saja yang ikut (bagikan view yang sudah disaring kalau ada data pribadi), dan biaya lalu lintas data antar-region.</p>
<p>Soal format: tabel Databricks bawaan adalah Delta. Databricks juga mendukung <b>Iceberg</b>, format tabel terbuka lain, dalam dua cara: <b>managed Iceberg table</b> yang dibuat di Unity Catalog, atau <b>Iceberg reads</b> pada tabel Delta, sehingga alat yang hanya mengerti Iceberg bisa membacanya:</p>`,
        { lang: "file", filename: "iceberg.sql", code: `ALTER TABLE prod.bersih.orders SET TBLPROPERTIES(
  'delta.columnMapping.mode' = 'name',
  'delta.enableIcebergCompatV2' = 'true',
  'delta.universalFormat.enabledFormats' = 'iceberg');`, note: "Contoh untuk dibaca. Satu salinan data Parquet, dengan catatan tambahan bergaya Iceberg. Perintah ini tidak bisa dipakai selama tabelnya menyalakan deletion vectors; untuk tabel seperti itu Databricks menyuruh menjalankan <code>REORG TABLE prod.bersih.orders APPLY (UPGRADE UNIFORM(ICEBERG_COMPAT_VERSION=2))</code>, yang menulis ulang berkas datanya. Iceberg reads dulu dikenal sebagai bagian dari fitur UniForm." },
      ],
      cek: {
        q: "Mitra tidak punya Databricks dan butuh data yang selalu terbaru tanpa salinan harian. Apa yang cocok?",
        opsi: [
          { t: "Delta Sharing terbuka dengan token", benar: true, kenapa: "Recipient tidak perlu Databricks, datanya tetap di tempatmu, dan aksesnya bisa dicabut." },
          { t: "Akun admin workspace untuk mitra", kenapa: "Itu memberi jauh lebih banyak dari yang dibutuhkan." },
          { t: "Ekspor CSV lewat email setiap pagi", kenapa: "Itu salinan yang basi, tidak bisa dicabut, dan mudah tersebar." },
        ],
      },
      latihan: ["cloud-09-18"],
    },
    {
      title: "Model perkiraan permintaan: versi mana yang dipakai?",
      topik: "MLflow tracking dan model registry",
      isi: [
        `<p>Analis mencoba sepuluh model perkiraan penjualan, dan seminggu kemudian tidak ada yang ingat pengaturan mana yang terbaik. <b>MLflow</b> adalah alat terbuka yang tertanam di Databricks. Sebagai data engineer kamu cukup mengenal tiga gagasannya:</p>
<ul><li><b>Tracking</b>: setiap percobaan disimpan sebagai run berisi parameter, ukuran hasil (metrik), dan berkas hasil.</li>
<li><b>Model</b>: bentuk baku untuk membungkus model.</li>
<li><b>Model registry</b> di Unity Catalog: model diberi nama tiga bagian, punya versi, izin, dan lineage. <b>Alias</b> seperti <code>Champion</code> menandai versi yang sedang dipakai.</li></ul>`,
        { lang: "file", filename: "latih.py", code: `import mlflow

with mlflow.start_run():
    mlflow.log_param("jendela_hari", 7)
    mlflow.log_metric("mae", 3.2)
    info = mlflow.sklearn.log_model(model, name="model", input_example=contoh)

mlflow.register_model(info.model_uri, "prod.ml.permintaan")`, note: "Contoh untuk dibaca. <code>model</code> adalah model scikit-learn yang sudah dilatih, dan <code>contoh</code> beberapa baris masukannya, dipakai MLflow untuk mencatat bentuk masukan. <code>mae</code> di sini angka contoh, bukan hasil hitungan." },
        `<p>Gagasan tracking bisa ditiru dengan sederhana. Jumlah pesanan selesai besok ditebak dari rata-rata beberapa hari sebelumnya. Tiga panjang jendela (1, 7, dan 28 hari) diuji pada Oktober 2025:</p>`,
        { lang: "py", code: `import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
o = o[o["status"] == "completed"]
harian = o.groupby(o["order_ts"].str[:10]).size()

run = []
for jendela in (1, 7, 28):
    tebakan = harian.shift(1).rolling(jendela).mean()
    salah = (harian - tebakan).abs().loc["2025-10-01":]
    run.append({"jendela_hari": jendela, "mae": round(float(salah.mean()), 2)})

for r in run:
    print(r)
print("terbaik:", min(run, key=lambda r: r["mae"]))`, note: "<b>MAE</b> (mean absolute error) adalah rata-rata selisih antara tebakan dan kenyataan, dalam satuan pesanan. Karena parameter dan hasilnya tercatat bersama, pemilihannya bisa dibuktikan belakangan." },
        `<p>Tugas data engineer di sekitarnya: menyediakan data latih yang tetap (versi tabel Delta), menjadwalkan penilaian ulang lewat job, dan memastikan job memuat model lewat alias, bukan nomor versi yang ditulis mati.</p>`,
      ],
      cek: {
        q: "Job harian harus selalu memakai model yang sedang disetujui tanpa mengubah kode saat versinya naik. Bagaimana menunjuk modelnya?",
        opsi: [
          { t: "Lewat alias seperti Champion", benar: true, kenapa: "Alias dipindahkan ke versi baru, dan job tetap memanggil nama yang sama." },
          { t: "Lewat nomor versi yang ditulis mati", kenapa: "Kode harus diubah setiap kali versi naik." },
          { t: "Lewat berkas terbaru di folder unduhan", kenapa: "Tidak ada jaminan berkas terbaru adalah yang sudah disetujui." },
        ],
      },
      latihan: ["cloud-09-19"],
    },
    {
      title: "Atasan bertanya: job ini berapa biayanya?",
      topik: "DBU, system.billing.usage",
      isi: [
        `<p>Tagihan Databricks berbasis <b>DBU</b> (Databricks Unit), satuan pemakaian daya olah. Jumlah DBU tergantung jenis dan ukuran compute serta lamanya, dan harga per DBU tergantung jenis pekerjaan, paket, cloud, dan region. Penagihannya per detik. Harga berubah, jadi ambil angkanya dari <a href="https://www.databricks.com/product/pricing">halaman harga resmi</a>.</p>
<p>Untuk compute klasik, ada dua tagihan: DBU ke Databricks, dan mesin virtual serta penyimpanan ke penyedia cloud. Untuk serverless, mesinnya tidak dibuat di akun cloud-mu, jadi cara tagihnya berbeda: baca rinciannya di halaman harga untuk cloud yang kamu pakai. Penyimpanan dan jaringan tetap terpisah.</p>
<p>Rumus perkiraan untuk compute klasik:</p>
<p><b>biaya Databricks = DBU per node per jam × jumlah node × jam × harga per DBU</b></p>
<p>Contoh di bawah memakai angka karangan, bukan harga resmi:</p>`,
        { lang: "py", code: `dbu_per_node_jam = 2.0
node = 4            # 1 driver dan 3 worker
jam = 0.5
harga_dbu = 0.20    # angka contoh, bukan harga resmi
jalan_per_bulan = 30

dbu = dbu_per_node_jam * node * jam
print("DBU sekali jalan:", dbu)
print("biaya sekali jalan:", round(dbu * harga_dbu, 2))
print("biaya sebulan:", round(dbu * harga_dbu * jalan_per_bulan, 2))`, note: "Biaya mesin virtual dari cloud belum termasuk. Kalau job dibuat dua kali lebih cepat dengan mesin yang sama, DBU-nya ikut separuh." },
        `<p>Untuk angka sungguhan, Databricks menyimpan pemakaian di tabel sistem:</p>`,
        { lang: "file", filename: "biaya.sql", code: `SELECT usage_date, sku_name, SUM(usage_quantity) AS dbu
FROM system.billing.usage
WHERE usage_date >= current_date() - INTERVAL 30 DAYS
GROUP BY usage_date, sku_name
ORDER BY usage_date DESC;`, note: "Contoh untuk dibaca. <code>sku_name</code> adalah jenis pemakaian. Harga daftar ada di <code>system.billing.list_prices</code>." },
        `<p>Cara menekan biaya, dari yang paling murah dikerjakan: matikan compute yang menganggur, pindahkan job dari all-purpose ke jobs compute, percepat job yang boros (skew dan berkas kecil), baru tawar komitmen pemakaian untuk diskon.</p>`,
      ],
      cek: {
        q: "Di compute klasik, atasanmu menjumlahkan tagihan Databricks saja sebagai biaya job. Apa yang terlewat?",
        opsi: [
          { t: "Tagihan mesin virtual dari penyedia cloud", benar: true, kenapa: "Pada compute klasik mesinnya milik akun cloud-mu dan ditagih terpisah dari DBU." },
          { t: "Biaya membaca dokumentasi Databricks", kenapa: "Membaca dokumentasi bukan pemakaian compute, jadi tidak masuk tagihan mana pun." },
          { t: "Biaya DBU sekali lagi untuk setiap baris data", kenapa: "DBU dihitung dari jenis, ukuran, dan lama compute dipakai, bukan dari jumlah baris." },
        ],
      },
      latihan: ["cloud-09-20"],
    },
    {
      title: "Di kantor memakai Fabric, lowongan menulis Databricks",
      topik: "padanan istilah Databricks dan Fabric",
      isi: [
        `<p>Kamu sudah mengenal <a href="#cloud-02">Fabric</a>, dan pewawancara bertanya apa padanannya. Tabel ini padanan fungsi, bukan kesamaan persis. Menyebut bedanya justru nilai tambah.</p>
<div class="tw"><table class="t"><tr><th>Databricks</th><th>Fabric</th><th>Bedanya yang perlu disebut</th></tr>
<tr><td>Workspace</td><td>Workspace</td><td>Namanya sama, isinya tidak sama persis</td></tr>
<tr><td>Unity Catalog</td><td>OneLake catalog, peran workspace, dan keamanan OneLake</td><td>Di Databricks satu katalog dengan nama tiga bagian</td></tr>
<tr><td>Managed table</td><td>Tabel di bagian Tables sebuah Lakehouse</td><td>Keduanya Delta</td></tr>
<tr><td>Volume</td><td>Bagian Files sebuah Lakehouse</td><td>Volume diberi izin di Unity Catalog</td></tr>
<tr><td>SQL warehouse</td><td>Warehouse dan SQL analytics endpoint</td><td>Di Databricks ia compute; di Fabric ia item data</td></tr>
<tr><td>Jobs compute, serverless</td><td>Spark di kapasitas Fabric</td><td>Fabric membagi satu kapasitas</td></tr>
<tr><td>Lakeflow Jobs</td><td>Pipeline (Data Factory)</td><td></td></tr>
<tr><td>Lakeflow pipelines</td><td>Materialized lake view</td><td>Keduanya menyatakan tabel sebagai query dengan aturan mutu</td></tr>
<tr><td>Photon</td><td>Native execution engine untuk Spark</td><td>Mesinnya berbeda, tujuannya sama</td></tr>
<tr><td>Delta Sharing</td><td>External data sharing</td><td>Di Fabric untuk tenant lain</td></tr>
<tr><td>Declarative Automation Bundles</td><td>Git integration dan deployment pipeline</td><td>Bundle berupa berkas YAML</td></tr>
<tr><td>DBU</td><td>Capacity Unit (CU)</td><td>DBU dibayar per pemakaian; CU datang dari kapasitas</td></tr></table></div>
<p>Keduanya juga bisa dipakai bersama. Azure Databricks punya dua cara menampilkan tabel Unity Catalog di Fabric tanpa menyalin data: Fabric membuat <b>Mirrored Azure Databricks catalog</b>, atau Databricks menerbitkan katalognya ke OneLake (masih public preview, artinya belum resmi dirilis penuh). Pada cara pertama, aturan akses Unity Catalog tidak ikut diterapkan kepada pengguna Fabric, jadi izin di sisi Fabric harus diatur sendiri.</p>`,
      ],
      cek: {
        q: "Tabel Unity Catalog ditampilkan di Fabric lewat mirrored catalog. Apa yang harus diperhatikan soal izin?",
        opsi: [
          { t: "Izin untuk pengguna Fabric harus diatur di Fabric", benar: true, kenapa: "Aturan akses Unity Catalog tidak diterapkan kepada pengguna Fabric pada cara ini." },
          { t: "Izin Unity Catalog otomatis ikut ke semua pengguna", kenapa: "Justru itu yang tidak terjadi, dan bisa melanggar aturan keamanan kantor." },
          { t: "Data disalin dulu, jadi izinnya tidak penting", kenapa: "Data tidak disalin, dan izin tetap penting." },
        ],
      },
      latihan: ["cloud-09-21"],
    },
  ],
  perintah: [
    { kelompok: "Unity Catalog", bentuk: "catalog.schema.table", arti: "Nama tiga bagian setiap tabel.", lain: true },
    { bentuk: "GRANT USE CATALOG | USE SCHEMA | SELECT ON ... TO grup", arti: "Tiga izin yang dibutuhkan untuk membaca tabel.", lain: true },
    { bentuk: "CREATE [EXTERNAL] VOLUME c.s.v [LOCATION '...']", arti: "Folder berkas yang diatur Unity Catalog.", lain: true },
    { bentuk: "CREATE EXTERNAL LOCATION n URL '...' WITH (STORAGE CREDENTIAL k)", arti: "Menggabungkan jalur cloud dengan cara masuknya.", lain: true },
    { kelompok: "Memuat data", bentuk: "COPY INTO t FROM '...' FILEFORMAT = CSV", arti: "Memuat berkas yang belum pernah dimuat.", lain: true },
    { bentuk: 'spark.readStream.format("cloudFiles").option("cloudFiles.format", "json")', arti: "Auto Loader.", lain: true },
    { bentuk: "CREATE OR REFRESH STREAMING TABLE t AS SELECT * FROM STREAM read_files(...)", arti: "Tabel yang mengolah data baru saja.", lain: true },
    { bentuk: "CREATE OR REFRESH MATERIALIZED VIEW v AS SELECT ...", arti: "Hasil query tersimpan.", lain: true },
    { bentuk: "CONSTRAINT nama EXPECT (syarat) [ON VIOLATION DROP ROW | FAIL UPDATE]", arti: "Aturan mutu di pipeline.", lain: true },
    { kelompok: "Merawat dan mengirim", bentuk: "CREATE TABLE ... CLUSTER BY (kolom)", arti: "Liquid clustering.", lain: true },
    { bentuk: "OPTIMIZE t [ZORDER BY (kolom)]  /  VACUUM t", arti: "Gabung berkas; hapus berkas lama.", lain: true },
    { bentuk: "databricks bundle validate | deploy -t dev | run -t dev job", arti: "Mengirim definisi job dari berkas.", lain: true },
    { bentuk: "GRANT SELECT ON SHARE s TO RECIPIENT r", arti: "Memberi akses baca ke pihak lain.", lain: true },
  ],
  tsql: [],
  drills,
  summary: [
    "Databricks adalah Spark ditambah pengelolaan mesin, Unity Catalog, penjadwal, dan pengiriman kode.",
    "Eksplorasi di all-purpose atau serverless, job di jobs compute atau serverless, query analis di SQL warehouse.",
    "Membaca tabel butuh USE CATALOG, USE SCHEMA, dan SELECT.",
    "COPY INTO untuk ribuan berkas, Auto Loader untuk jutaan berkas dan skema yang berubah.",
    "Streaming table untuk data baru, materialized view untuk ringkasan, expectation untuk mutu.",
    "Untuk tabel baru pakai liquid clustering; biarkan predictive optimization merawat tabel managed.",
    "Biaya klasik = DBU ke Databricks ditambah mesin ke cloud.",
  ],
  sumber: [
    { judul: "Databricks: Free Edition", url: "https://docs.databricks.com/aws/en/getting-started/free-edition" },
    { judul: "Databricks: batasan Free Edition", url: "https://docs.databricks.com/aws/en/getting-started/free-edition-limitations" },
    { judul: "Databricks: compute", url: "https://docs.databricks.com/aws/en/compute/" },
    { judul: "Databricks: Unity Catalog", url: "https://docs.databricks.com/aws/en/data-governance/unity-catalog/" },
    { judul: "Databricks: Auto Loader", url: "https://docs.databricks.com/aws/en/ingestion/cloud-object-storage/auto-loader/" },
    { judul: "Databricks: COPY INTO", url: "https://docs.databricks.com/aws/en/ingestion/cloud-object-storage/copy-into/" },
    { judul: "Databricks: Lakeflow pipelines", url: "https://docs.databricks.com/aws/en/ldp/" },
    { judul: "Databricks: Declarative Automation Bundles", url: "https://docs.databricks.com/aws/en/dev-tools/bundles/" },
    { judul: "Databricks: liquid clustering", url: "https://docs.databricks.com/aws/en/delta/clustering" },
    { judul: "Databricks: harga", url: "https://www.databricks.com/product/pricing" },
    { judul: "Microsoft: Fabric dan Azure Databricks", url: "https://learn.microsoft.com/en-us/azure/databricks/partners/bi/fabric" },
  ],
};
