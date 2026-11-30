// Bagian 6, bab 1: konsep cloud (tiket C01, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta tentang Azure, Microsoft Fabric, Microsoft Entra, AWS, GCP, dan pyarrow dicek ke situs dokumentasi resmi
// dengan WebFetch (27 Nov 2026). Daftar klaim dan URL: docs/riset/2026-11-27-sumber-cloud-01.md.
// Angka data TokoKita dihitung dengan tools/query.mjs dan dengan menjalankan kode di Pyodide.
export default {
  id: "cloud-01",
  part: "cloud",
  title: "Konsep cloud: penyimpanan, komputasi, hak akses, biaya",
  minutes: 60,
  goals: [
    "Menjelaskan arti cloud, model layanan IaaS, PaaS, dan SaaS, serta posisi Microsoft Fabric di antaranya.",
    "Memilih region dengan mempertimbangkan jarak ke pengguna, aturan lokasi data, dan biaya pindah data.",
    "Membedakan penyimpanan objek (Azure Blob Storage, Azure Data Lake Storage, Amazon S3, Google Cloud Storage) dari disk dan database.",
    "Menjelaskan pemisahan penyimpanan dan komputasi, serta perbedaan VM, serverless, dan cluster.",
    "Merancang hak akses dengan Microsoft Entra ID, RBAC, prinsip hak akses minimum, managed identity, dan Key Vault.",
    "Menyebut apa saja yang menimbulkan biaya cloud, cara kerja kapasitas Fabric, dan kebiasaan menghemat, lalu menghitung perkiraan biaya dari tabel tarif.",
  ],
  terms: [
    { term: "cloud", def: "Layanan komputasi (mesin virtual, penyimpanan, database, jaringan, dan lainnya) yang disewa lewat internet dari penyedia seperti Microsoft Azure, AWS, atau Google Cloud, dan dibayar sesuai pemakaian." },
    { term: "object storage", def: "Penyimpanan objek: layanan cloud yang menyimpan berkas apa pun sebagai objek (isi berkas + metadata) di dalam wadah (container atau bucket), dan diakses lewat HTTPS. Contohnya Azure Blob Storage, Amazon S3, dan Google Cloud Storage." },
    { term: "on-premises", def: "Server dan pusat data milik perusahaan sendiri, yang dibeli, dipasang, dan dirawat sendiri." },
    { term: "iaas", def: "<i>Infrastructure as a service</i>: menyewa perangkat keras di pusat data penyedia, misalnya mesin virtual. Sistem operasi, perangkat lunak, dan konfigurasinya diurus penyewa." },
    { term: "paas", def: "<i>Platform as a service</i>: penyedia juga mengurus sistem operasi dan perangkat lunak platformnya (misalnya mesin database). Penyewa mengurus kode, data, dan hak akses." },
    { term: "saas", def: "<i>Software as a service</i>: menyewa aplikasi yang sudah jadi. Penyedia mengurus hampir semuanya; penyewa mengurus data, pengguna, dan hak aksesnya. Microsoft Fabric termasuk SaaS." },
    { term: "model tanggung jawab bersama", def: "Pembagian tugas antara penyedia cloud dan penyewa. Penyedia selalu mengurus gedung, jaringan fisik, dan server fisik; penyewa selalu bertanggung jawab atas data, perangkat, serta akun dan identitas di lingkungannya." },
    { term: "region", def: "Kumpulan pusat data penyedia cloud di satu wilayah geografis. Setiap sumber daya cloud (penyimpanan, mesin, kapasitas Fabric) dibuat di region tertentu." },
    { term: "hierarchical namespace", def: "Pengaturan di akun penyimpanan Azure yang mengubah penyimpanan objek menjadi sistem folder sungguhan. Inilah yang membuat akun itu menjadi Azure Data Lake Storage. Mengganti nama atau menghapus folder menjadi satu operasi." },
    { term: "pemisahan penyimpanan dan komputasi", def: "Rancangan yang menyimpan data di penyimpanan terpisah dari mesin yang mengolahnya, sehingga keduanya bisa diperbesar, diperkecil, atau dimatikan sendiri-sendiri." },
    { term: "vm", def: "<i>Virtual machine</i> (mesin virtual): komputer tiruan yang berjalan di server fisik penyedia. Ditagih selama dialokasikan untukmu, dan sistem operasinya kamu rawat sendiri." },
    { term: "serverless", def: "Cara menjalankan kode tanpa menyiapkan atau merawat server. Penyedia menyalakan mesin saat ada pemicu, misalnya berkas baru di penyimpanan, dan menagih sesuai pemakaian." },
    { term: "cluster", def: "Sekumpulan mesin (sering disebut node) yang dikelola bersama untuk mengerjakan satu pekerjaan besar secara paralel." },
    { term: "microsoft entra id", def: "Layanan identitas dan akses berbasis cloud milik Microsoft, dulu bernama Azure Active Directory. Mengurus proses masuk dan pemeriksaan hak akses pengguna, grup, dan aplikasi." },
    { term: "security principal", def: "Pihak yang meminta akses: pengguna, grup, service principal, atau managed identity." },
    { term: "rbac", def: "<i>Role-based access control</i>: hak akses diberikan lewat peran (role). Satu pemberian peran terdiri dari tiga bagian: siapa (security principal), peran apa (kumpulan izin), dan di cakupan mana (scope)." },
    { term: "prinsip hak akses minimum", def: "Dalam bahasa Inggris <i>least privilege</i>: beri setiap pengguna atau aplikasi hanya izin yang ia butuhkan, di cakupan sesempit mungkin." },
    { term: "service principal", def: "Identitas untuk aplikasi (bukan manusia) di Microsoft Entra ID, supaya aplikasi bisa masuk dan diberi hak akses." },
    { term: "managed identity", def: "Jenis service principal khusus yang dikelola Azure untuk sumber daya Azure. Aplikasi memakainya untuk mendapat token akses tanpa menyimpan kata sandi atau kunci apa pun." },
    { term: "key vault", def: "Layanan Azure untuk menyimpan rahasia (kata sandi, token, kunci API, sertifikat) di satu tempat dengan hak akses yang ketat, sehingga rahasia tidak perlu ditulis di kode." },
    { term: "egress", def: "Data yang keluar dari region penyedia cloud, misalnya diunduh ke internet. Di Azure, data masuk gratis, sedangkan data keluar ditagih per GB." },
    { term: "kapasitas fabric", def: "Kumpulan daya komputasi yang dibeli untuk Microsoft Fabric. Ukurannya disebut SKU, misalnya F2 atau F64, dan dinyatakan dalam capacity unit (CU)." },
    { term: "partisi data", def: "Membagi berkas sebuah tabel ke folder-folder menurut nilai kolom, misalnya satu folder per bulan, supaya query yang menyaring kolom itu hanya membaca folder yang perlu." },
  ],
  introduces: [],
  sections: [
    {
      title: "Apa itu cloud",
      html: `<p>Menurut Microsoft, <b><i>cloud computing</i></b> adalah penyediaan layanan komputasi lewat internet: mesin virtual, penyimpanan, database, jaringan, dan layanan lain. Penyedia terbesarnya Microsoft Azure, Amazon Web Services (AWS), dan Google Cloud. Bab ini mendahulukan Azure karena Microsoft Fabric, platform ujian DP-700, berjalan di atas Azure.</p>
<p>Lawan cloud adalah <b><i>on-premises</i></b>: server di pusat data milik perusahaan sendiri. Perusahaan harus membeli server berbulan-bulan sebelum dipakai. Kalau perkiraannya terlalu besar, server menganggur; kalau terlalu kecil, aplikasi lambat. Di cloud, mesin ditambah saat butuh dan dilepas saat tidak dipakai. Microsoft menyebutnya model berbasis pemakaian (<i>consumption-based</i>): kamu membayar sumber daya yang dipakai, tidak lebih.</p>
<p>Bagi data engineer, cloud adalah tempat data mentah disimpan, pipeline dijalankan, dan gudang data dibangun.</p>`,
      examples: [],
    },
    {
      title: "IaaS, PaaS, SaaS, dan posisi Microsoft Fabric",
      html: `<p>Layanan cloud dibagi tiga model menurut seberapa banyak yang diurus penyedia:</p>
<ul><li><b>IaaS</b> (<i>infrastructure as a service</i>). Kamu menyewa perangkat keras. Penyedia mengurus gedung, listrik, jaringan fisik, dan server fisik. Kamu mengurus sisanya: memasang dan memperbarui sistem operasi, mengatur jaringan, memasang database. Contoh: mesin virtual Azure. Kalau kamu memasang PostgreSQL di mesin virtual, pembaruan PostgreSQL juga tugasmu.</li>
<li><b>PaaS</b> (<i>platform as a service</i>). Penyedia juga mengurus sistem operasi dan perangkat lunak platform. Kamu mengurus kode, data, dan hak akses. Contoh: Azure SQL Database, yang menurut dokumentasinya mengurus pembaruan, <i>patch</i> (perbaikan perangkat lunak), cadangan, dan pemantauan tanpa campur tanganmu.</li>
<li><b>SaaS</b> (<i>software as a service</i>). Kamu memakai aplikasi yang sudah jadi, misalnya email. Kamu mengurus data, pengguna, dan hak aksesnya.</li></ul>
<p>Pembagian ini disebut <b>model tanggung jawab bersama</b> (<i>shared responsibility model</i>). Di model apa pun, tiga hal selalu tanggung jawab penyewa: data yang disimpan, perangkat yang boleh terhubung, serta akun dan identitas di lingkungannya. Data yang bocor karena hak akses terlalu longgar tetap kesalahan penyewa.</p>
<p><b>Microsoft Fabric</b> disebut di dokumentasinya sebagai platform analitik yang disediakan sebagai <b>SaaS</b>. Kamu tidak memasang server; kamu membuat workspace (ruang kerja tim) dan item seperti lakehouse dan warehouse. Menurut dokumentasi Fabric, kamu tidak butuh akun Azure untuk memakai Fabric, tetapi kapasitas berbayarnya dibeli lewat Azure.</p>`,
      examples: [],
    },
    {
      title: "Region: di mana data disimpan",
      html: `<p><b>Region</b> adalah kumpulan pusat data di satu wilayah, dihubungkan jaringan cepat. Menurut dokumentasi Azure, Azure punya lebih dari 70 region. Setiap region termasuk ke satu <i>geography</i> (geografi), misalnya Amerika Serikat atau Eropa. Geografi ini adalah batas lokasi data (<i>data residency</i>). Hampir setiap sumber daya dibuat di region tertentu: akun penyimpanan, mesin virtual, kapasitas Fabric.</p>
<p>Pertimbangan saat memilih region:</p>
<ul><li><b>Jarak ke pengguna:</b> region dekat memberi waktu tunggu jaringan (<i>latency</i>) lebih kecil.</li>
<li><b>Aturan lokasi data:</b> kalau data wajib tetap di satu wilayah, pilih region di geografi itu.</li>
<li><b>Layanan dan harga:</b> tidak semua layanan ada di setiap region, dan harga kapasitas Fabric berbeda per region.</li>
<li><b>Satu region untuk data dan mesinnya:</b> data yang berpindah antarregion ditagih.</li></ul>
<p>Di AWS, region bucket S3 (wadah berkas) dipilih saat dibuat dan tidak bisa diganti.</p>`,
      examples: [],
    },
    {
      title: "Penyimpanan objek",
      html: `<p><b>Penyimpanan objek</b> (<i>object storage</i>) menyimpan berkas apa pun, misalnya CSV, JSON, Parquet, atau gambar, sebagai <b>objek</b>: isi berkas ditambah metadata (keterangan seperti tanggal diubah dan jenis isi). Objek diakses lewat HTTPS oleh siapa pun yang punya hak akses. Di sinilah data lake biasanya disimpan.</p>
<p>Susunannya mirip di ketiga penyedia:</p>
<ul><li><b>Azure Blob Storage</b>: akun penyimpanan (<i>storage account</i>) berisi <i>container</i> (wadah), dan container berisi <i>blob</i> (objek). Alamat blob berbentuk <code>https://akun.blob.core.windows.net/container/nama-blob</code>.</li>
<li><b>Amazon S3</b>: <i>bucket</i> berisi objek. Setiap objek punya <i>key</i> (nama unik di dalam bucket), misalnya <code>raw/orders/2025-10-31.csv</code>. Bucket dan objeknya privat sampai kamu memberi izin.</li>
<li><b>Google Cloud Storage</b>: <i>bucket</i> berisi objek. Menurut dokumentasi Google, objek tidak bisa diubah sebagian setelah diunggah; yang bisa dilakukan adalah menggantinya utuh.</li></ul>
<p>Di penyimpanan objek biasa, folder sebenarnya tidak ada. Garis miring hanyalah bagian dari nama objek, dan aplikasi menampilkannya seperti folder. Akibatnya, mengganti nama satu "folder" berarti menyalin lalu menghapus setiap objek di bawahnya, seperti di contoh.</p>
<p>Azure punya jalan keluar: <b>hierarchical namespace</b>. Kalau pengaturan ini dinyalakan di akun penyimpanan, akun itu menjadi <b>Azure Data Lake Storage</b> (di sebagian dokumentasi disebut ADLS Gen2). Folder menjadi sungguhan, sehingga mengganti nama atau menghapus folder cukup satu operasi metadata. Hak akses juga bisa diatur per folder dan per berkas. Dokumentasi Azure menyarankannya untuk semua beban kerja analitik, dan pengaturan ini tidak bisa dimatikan lagi setelah dinyalakan. Menurut dokumentasi Fabric, penyimpanan Fabric dibangun di atas Azure Data Lake Storage.</p>
<p>Bandingkan dengan dua jenis penyimpanan lain. <b>Disk</b> (di Azure: <i>managed disk</i>) adalah hard disk virtual yang dipasang ke satu mesin virtual, cocok untuk sistem operasi dan program, bukan untuk berbagi data. <b>Database</b> menyimpan tabel, menjalankan SQL, dan menjaga transaksi, cocok untuk data aplikasi yang berubah baris per baris, bukan untuk tumpukan berkas mentah.</p>
<p>Blob Storage punya tingkat akses (<i>access tier</i>): <i>hot</i> untuk data yang sering dibaca, <i>cool</i> dan <i>cold</i> untuk yang jarang, dan <i>archive</i> untuk arsip yang harus dipulihkan dulu, sampai 15 jam, sebelum bisa dibaca. Makin dingin, makin murah biaya simpannya tetapi makin mahal biaya bacanya. Cool, cold, dan archive punya masa simpan minimum 30, 90, dan 180 hari.</p>`,
      examples: [
        { lang: "py", code: `import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
tanggal = sorted(o["order_ts"].str[:10].unique())
objek = [f"raw/orders/{t}.csv" for t in tanggal]
print("jumlah objek:", len(objek))
print(objek[0], "...", objek[-1])

oktober = [k for k in objek if k.startswith("raw/orders/2025-10")]
print('objek berawalan "raw/orders/2025-10":', len(oktober))

baru = [k.replace("raw/", "mentah/", 1) for k in objek]
print("ganti nama folder raw/ menjadi mentah/ =", len(baru), "kali salin + hapus")`,
          note: "Pesanan TokoKita tersebar di 670 tanggal, jadi ada 670 objek. \"Folder\" Oktober 2025 hanyalah 31 objek yang namanya berawalan sama. Di penyimpanan objek biasa, mengganti nama folder <code>raw/</code> berarti 670 kali salin dan 670 kali hapus. Dengan hierarchical namespace, cukup satu operasi pada folder induknya. Nama objek di sini buatan untuk contoh." },
      ],
    },
    {
      title: "Pemisahan penyimpanan dan komputasi",
      html: `<p>Di database di laptopmu, data dan mesin pengolahnya ada di satu komputer. Platform data cloud biasanya memisahkan keduanya: data disimpan sebagai berkas di penyimpanan objek, dan mesin pengolah (komputasi) dinyalakan hanya saat ada pekerjaan.</p>
<p>Dokumentasi Fabric menyebut Fabric Data Warehouse memisahkan komputasi dari penyimpanan, sehingga keduanya bisa diperbesar sendiri-sendiri, dan menyimpan datanya dalam format Delta Lake. Akibatnya:</p>
<ul><li>Data tetap ada walaupun mesin pengolah mati.</li>
<li>Penyimpanan tumbuh tanpa harus membeli mesin lebih besar, dan sebaliknya.</li>
<li>Beberapa mesin (SQL, Python, Power BI) bisa membaca berkas yang sama tanpa menyalinnya.</li>
<li>Biaya dihitung terpisah: penyimpanan per GB, komputasi per waktu jalan.</li></ul>
<p>Dokumentasi Azure Data Lake Storage menyebut komputasi bisa lebih dari 85% total biaya di banyak beban kerja. Jadi penghematan terbesar biasanya datang dari komputasi yang tidak terpakai dan data yang dibaca percuma.</p>`,
      examples: [],
    },
    {
      title: "Komputasi: VM, serverless, cluster",
      html: `<p>Ada tiga bentuk komputasi yang paling sering ditemui data engineer:</p>
<ul><li><b>Mesin virtual</b> (<i>virtual machine</i>, VM). Komputer tiruan yang kamu atur sendiri: pilih ukuran (CPU, memori), pasang Python atau Docker, jalankan skrip. Ini IaaS, jadi <i>patch</i> sistem operasi tugasmu. Azure menagih VM per jam menurut ukuran dan sistem operasinya, per menit untuk jam yang tidak penuh; disk ditagih terpisah.</li>
<li><b>Serverless</b>. Kamu menulis kode, penyedia menjalankannya saat ada pemicu. Contohnya Azure Functions: menjalankan kode saat berkas diunggah ke Blob Storage, atau sesuai jadwal, dan paket Flex Consumption-nya ditagih sesuai pemakaian.</li>
<li><b>Cluster</b>. Sekumpulan mesin (<i>node</i>) yang dikelola bersama untuk mengerjakan satu pekerjaan besar secara paralel. Contohnya Azure Batch, yang mengelola kumpulan node berupa VM dan membagi tugas ke node itu. Batch sendiri gratis; kamu membayar VM, penyimpanan, dan jaringannya.</li></ul>
<p>Kesalahan umum yang mahal: mematikan VM dari dalam Windows (menu Shut down). Menurut dokumentasi Azure, VM itu masuk status <i>Stopped</i>, masih menempati perangkat keras, dan <b>masih ditagih</b>. Tagihan komputasi berhenti hanya di status <i>Stopped (deallocated)</i>, yaitu saat VM melepas perangkat kerasnya. Disk dan alamat jaringan tetap ditagih.</p>
<p>Di Fabric, kamu tidak memilih VM atau cluster satu per satu; semua pekerjaan memakai daya dari satu kapasitas bersama.</p>`,
      examples: [],
    },
    {
      title: "Identitas dan hak akses",
      html: `<p>Setiap permintaan ke cloud melewati dua pemeriksaan. <b>Autentikasi</b> memastikan siapa yang meminta. <b>Otorisasi</b> menentukan apa yang boleh ia lakukan. Di Azure dan Fabric, autentikasi diurus <b>Microsoft Entra ID</b>, layanan identitas Microsoft yang dulu bernama Azure Active Directory (Azure AD). Nama lama ini masih sering muncul di tutorial.</p>
<p>Otorisasi di Azure memakai <b>RBAC</b> (<i>role-based access control</i>, hak akses berbasis peran). Satu pemberian peran (<i>role assignment</i>) terdiri dari tiga bagian:</p>
<ul><li><b>Siapa</b>: <i>security principal</i>, yaitu pengguna, grup, service principal, atau managed identity.</li>
<li><b>Peran apa</b>: kumpulan izin. Contoh peran bawaan: <code>Storage Blob Data Reader</code> boleh membaca container dan blob; <code>Storage Blob Data Contributor</code> boleh membaca, menulis, dan menghapus.</li>
<li><b>Di mana</b>: <i>scope</i> (cakupan), dari yang terluas: management group, subscription (langganan), resource group (kelompok sumber daya), sampai satu sumber daya. Peran di cakupan luas berlaku juga untuk semua yang ada di bawahnya.</li></ul>
<p>Dokumentasi RBAC menganjurkan <b>prinsip hak akses minimum</b> (<i>least privilege</i>): izin sekecil yang dibutuhkan, di cakupan sesempit mungkin, supaya kalau akun itu dibobol, hanya cakupan itu yang terancam. Beri peran ke grup, bukan ke orang satu per satu.</p>
<p>Fabric punya peran workspace sendiri: Admin, Member, Contributor, dan Viewer. Viewer bisa membaca data lewat SQL tetapi tidak bisa mengubah item. Contributor bisa membuat dan mengubah item serta menjalankan pipeline, tetapi tidak bisa menambah orang. Hak akses tingkat workspace dan item termasuk materi DP-700.</p>`,
      examples: [],
    },
    {
      title: "Identitas untuk program dan penyimpanan rahasia",
      html: `<p>Pipeline yang berjalan terjadwal tidak boleh memakai akun pribadimu. Program butuh identitasnya sendiri:</p>
<ul><li><b>Service principal</b>: identitas aplikasi di Entra ID. Aplikasi masuk dengan rahasia (<i>client secret</i>) atau sertifikat. Rahasia ini harus disimpan dengan aman. Contoh dari dokumentasi Entra: GitHub Actions butuh identitas seperti ini untuk mengakses langganan Azure.</li>
<li><b>Managed identity</b>: service principal khusus yang dikelola Azure untuk sumber daya Azure, misalnya VM atau Azure Functions. Kode di sumber daya itu meminta token akses tanpa kata sandi apa pun; menurut dokumentasinya, kredensialnya bahkan tidak bisa kamu lihat, dan fitur ini tanpa biaya tambahan.</li></ul>
<p>Di bab Git dan GitHub kamu menjauhkan berkas <code>.env</code> dari repo, dan di bab Berkas kamu membaca konfigurasi dengan <code>os.environ</code>. Di cloud, langkah berikutnya adalah <b>Azure Key Vault</b>: tempat menyimpan kata sandi, token, kunci API, dan sertifikat, misalnya alamat koneksi database, alih-alih menulisnya di kode. Akses ke Key Vault diautentikasi dengan Entra ID, diotorisasi dengan RBAC, dan bisa dicatat.</p>
<p>Urutan yang aman: kalau layanan tujuan mendukung Entra ID, pakai managed identity, sehingga tidak ada rahasia sama sekali. Kalau tetap butuh kata sandi (misalnya database di luar Azure), simpan di Key Vault dan biarkan managed identity yang membacanya.</p>`,
      examples: [],
    },
    {
      title: "Biaya: apa yang ditagih",
      html: `<p>Cloud memakai harga bayar sesuai pemakaian (<i>pay-as-you-go</i>): tanpa biaya awal, tetapi setiap sumber daya yang menyala menambah tagihan. Bab ini tidak menulis harga, karena harga berbeda per region dan berubah; lihat halaman harga resmi saat merancang. Yang perlu kamu hafal adalah <b>apa</b> yang ditagih:</p>
<ul><li><b>Penyimpanan</b>: per GB per bulan, tergantung tingkat akses.</li>
<li><b>Operasi</b>: setiap baca, tulis, dan daftar objek ditagih per sekian ribu operasi.</li>
<li><b>Komputasi</b>: per waktu menyala, menurut ukuran mesin.</li>
<li><b>Data keluar</b> (<i>egress</i>). Menurut halaman harga Azure, data masuk ke Azure gratis, data yang keluar ditagih per GB, dan data yang berpindah antarregion juga ditagih.</li></ul>
<p><b>Kapasitas Fabric.</b> Daya komputasi Fabric dibeli sebagai kapasitas. Ukurannya disebut SKU, dari F2 sampai F8192. Angka di belakang huruf F adalah jumlah <b>capacity unit</b> (CU), satuan daya komputasi: F2 punya 2 CU, F64 punya 64 CU. Kapasitas F dibeli lewat Azure dan ditagih per detik, minimal satu menit, tanpa kontrak. Penyimpanan data Fabric ditagih terpisah per GB dan tidak memakai CU.</p>
<p>Kapasitas F bisa dijeda (<i>pause</i>). Selama dijeda, tagihan kapasitas berhenti, tetapi konten di workspace kapasitas itu tidak bisa dipakai, dan penyimpanan tetap ditagih. Fabric juga meratakan pemakaian CU ke waktu sesudahnya (<i>smoothing</i>), jadi saat dijeda, sisa pemakaian yang belum ditagih langsung dimasukkan ke tagihan Azure.</p>
<p>Pasang <b>anggaran</b> (<i>budget</i>) di Azure Cost Management. Anggaran mengirim email saat pengeluaran melewati batas, tetapi tidak menghentikan sumber daya apa pun, dan data biaya baru muncul sekitar 8–24 jam kemudian.</p>`,
      examples: [],
    },
    {
      title: "Kebiasaan menghemat: matikan, format kolom, partisi",
      html: `<p>Tiga kebiasaan yang paling besar pengaruhnya:</p>
<ol><li><b>Matikan yang tidak dipakai.</b> VM sampai status deallocated, kapasitas Fabric dijeda di luar jam kerja (bisa dijadwalkan), dan data lama dipindah ke tingkat akses yang lebih dingin.</li>
<li><b>Simpan dalam format kolom.</b> Parquet (bab pandas 2) lebih kecil dari CSV dan bisa dibaca per kolom. Dokumentasi Amazon Athena (layanan query SQL di AWS) menyebut format kolom menghemat ruang simpan dan mengurangi data yang dibaca saat query.</li>
<li><b>Partisi data.</b> Simpan berkas satu tabel di folder per nilai kolom, misalnya <code>bulan=2025-10/</code>. Dokumentasi Athena dan BigQuery (layanan gudang data Google) menyebut partisi membatasi data yang dibaca setiap query, sehingga lebih cepat dan lebih murah. Pola folder <code>kolom=nilai</code> disebut gaya Hive dan dipakai banyak alat.</li></ol>
<p>Contoh pertama mengukur tiga tabel TokoKita dalam CSV dan Parquet. Contoh kedua menulis pesanan dengan partisi per bulan memakai <code>pq.write_to_dataset(tabel, folder, partition_cols=[...])</code> dari pyarrow, lalu membaca satu bulan dengan argumen <code>filters</code> di <code>pq.read_table</code>. Menurut dokumentasi pyarrow, folder partisi yang tidak cocok dengan filter tidak dibaca sama sekali.</p>
<p>Kesalahan umum: partisi terlalu halus. Setiap berkas Parquet membawa metadatanya sendiri, jadi banyak berkas kecil memakan ruang lebih besar dan menambah operasi baca.</p>`,
      examples: [
        { lang: "py", code: `import os
import pandas as pd

for nama in ["app/orders", "app/order_items", "raw/web_events"]:
    df = pd.read_csv(f"/data/{nama}.csv")
    tujuan = "/kerja/" + nama.split("/")[1] + ".parquet"
    df.to_parquet(tujuan, index=False)
    csv = os.path.getsize(f"/data/{nama}.csv")
    pq_ = os.path.getsize(tujuan)
    print(f"{nama}: {len(df)} baris | CSV {csv} byte | Parquet {pq_} byte | {round(pq_ / csv * 100)}%")`,
          note: "Di mesin Dojo, Parquet berukuran 39% (pesanan), 29% (isi pesanan), dan 35% (aktivitas web) dari CSV-nya. Kalau penyimpanan dan data yang dibaca ditagih per GB, angka ini langsung menjadi penghematan." },
        { lang: "py", code: `from pathlib import Path
import pandas as pd
import pyarrow as pa
import pyarrow.parquet as pq

o = pd.read_csv("/data/app/orders.csv")
o["bulan"] = o["order_ts"].str[:7]
pq.write_to_dataset(pa.Table.from_pandas(o, preserve_index=False), "/kerja/orders_part", partition_cols=["bulan"])

folder = sorted(p.name for p in Path("/kerja/orders_part").iterdir())
print(len(folder), "folder:", folder[0], "...", folder[-1])

semua = sum(f.stat().st_size for f in Path("/kerja/orders_part").rglob("*.parquet"))
okt = sum(f.stat().st_size for f in Path("/kerja/orders_part/bulan=2025-10").rglob("*.parquet"))
print("semua berkas:", semua, "byte | bulan=2025-10:", okt, "byte")

hasil = pq.read_table("/kerja/orders_part", filters=[("bulan", "=", "2025-10")])
print("baris Oktober 2025:", hasil.num_rows)`,
          note: "Ada 22 folder, dari <code>bulan=2024-01</code> sampai <code>bulan=2025-10</code>. Query Oktober 2025 hanya membaca folder itu: 24.363 byte dari 505.808 byte (sekitar 5%), dan mengembalikan 590 pesanan, sama dengan <code>select count(*) from app.orders where order_ts &gt;= '2025-10-01'</code>. Perhatikan juga: 22 berkas kecil ini totalnya lebih besar dari satu berkas Parquet tanpa partisi (352.799 byte di contoh sebelumnya), karena setiap berkas membawa metadatanya sendiri. <code>.rglob(\"*.parquet\")</code> mencari berkas di folder dan semua subfoldernya." },
      ],
    },
  ],
  tsql: [],
  summary: [
    "Cloud adalah layanan komputasi yang disewa lewat internet dan dibayar sesuai pemakaian; lawannya on-premises.",
    "IaaS (misalnya VM): kamu mengurus sistem operasi ke atas. PaaS (misalnya Azure SQL Database): kamu mengurus kode, data, dan akses. SaaS: kamu mengurus data dan pengguna. Microsoft Fabric adalah SaaS.",
    "Di model apa pun, data, perangkat, serta akun dan identitas tetap tanggung jawab penyewa.",
    "Pilih region dekat pengguna, sesuai aturan lokasi data, dan sama dengan region datanya, karena data antarregion dan data keluar ditagih.",
    "Penyimpanan objek (Blob Storage, S3, Cloud Storage) menyimpan berkas sebagai objek dalam container atau bucket. Hierarchical namespace menjadikannya Azure Data Lake Storage dengan folder sungguhan.",
    "Penyimpanan dan komputasi dipisah: data tetap ada saat mesin mati, dan biaya keduanya dihitung terpisah. Komputasi biasanya bagian biaya terbesar.",
    "VM ditagih selama dialokasikan; mematikan dari dalam Windows belum menghentikan tagihan, harus sampai deallocated.",
    "Hak akses Azure: Entra ID untuk autentikasi, RBAC (siapa + peran + cakupan) untuk otorisasi, dengan prinsip hak akses minimum.",
    "Program memakai managed identity atau service principal; rahasia disimpan di Key Vault, tidak pernah di kode.",
    "Kapasitas Fabric (F2–F8192, dalam CU) ditagih per detik dan bisa dijeda; penyimpanannya ditagih terpisah dan tetap ditagih saat dijeda.",
    "Hemat dengan mematikan yang tidak dipakai, menyimpan sebagai Parquet, dan mempartisi menurut kolom yang sering disaring.",
  ],
  drills: [
    {
      id: "cloud-01-01", kind: "choice",
      prompt: "Tim TokoKita memakai Microsoft Fabric untuk gudang datanya. Masuk model layanan apa Fabric, dan apa yang tetap menjadi tanggung jawab tim?",
      options: [
        "IaaS; tim memasang dan memperbarui sistem operasi server Fabric",
        "PaaS; tim memasang mesin database, Microsoft mengurus datanya",
        "SaaS; Microsoft mengurus infrastruktur dan aplikasinya, tim tetap bertanggung jawab atas data, pengguna, dan hak aksesnya",
        "SaaS; Microsoft bertanggung jawab atas semuanya, termasuk siapa yang boleh melihat data",
      ],
      answer: 2,
      why: "Dokumentasi Fabric menyebutnya platform SaaS. Menurut model tanggung jawab bersama, di model apa pun penyewa tetap bertanggung jawab atas data serta akun dan identitas di lingkungannya. Pilihan terakhir salah karena hak akses selalu urusan penyewa.",
      hint: "Ingat tiga hal yang selalu tanggung jawab penyewa.",
    },
    {
      id: "cloud-01-02", kind: "choice",
      prompt: "Kamu memasang PostgreSQL sendiri di sebuah mesin virtual Azure. Siapa yang bertanggung jawab memasang patch keamanan PostgreSQL dan sistem operasinya?",
      options: ["Microsoft, karena servernya ada di pusat data Microsoft", "Kamu, karena mesin virtual adalah IaaS", "Tidak ada; PostgreSQL di cloud diperbarui otomatis", "Microsoft untuk sistem operasi, kamu untuk PostgreSQL"],
      answer: 1,
      why: "Di IaaS, penyedia mengurus perangkat keras, jaringan fisik, dan keamanan fisik. Sistem operasi dan perangkat lunak yang kamu pasang di mesin virtual adalah tugasmu. Kalau tidak mau mengurusnya, pakai layanan database PaaS.",
      hint: "Siapa yang memasang PostgreSQL di mesin itu?",
    },
    {
      id: "cloud-01-03", kind: "choice",
      prompt: "Setiap malam, aplikasi kasir, aplikasi Android, dan sistem gudang TokoKita mengirim berkas CSV dan JSON yang nantinya dibaca beberapa mesin pengolah. Tempat penyimpanan apa yang paling cocok untuk berkas mentah itu?",
      options: [
        "Disk yang dipasang ke satu mesin virtual",
        "Penyimpanan objek, misalnya Azure Data Lake Storage (Blob Storage dengan hierarchical namespace)",
        "Tabel di database aplikasi, satu kolom teks per berkas",
        "Laptop data engineer, lalu dibagikan lewat email",
      ],
      answer: 1,
      why: "Penyimpanan objek menyimpan berkas apa pun dalam jumlah besar dan bisa diakses lewat HTTPS oleh banyak mesin sekaligus. Hierarchical namespace menambahkan folder sungguhan yang dianjurkan untuk analitik. Disk hanya terpasang ke satu mesin, dan database bukan tempat untuk berkas mentah besar.",
      hint: "Berkasnya harus bisa dibaca beberapa mesin sekaligus.",
    },
    {
      id: "cloud-01-04", kind: "choice",
      prompt: "Pekerjaan pengolahan data menulis hasil ke folder sementara, lalu mengganti nama folder itu menjadi folder akhir. Kenapa langkah ganti nama ini jauh lebih cepat di Azure Data Lake Storage daripada di Blob Storage tanpa hierarchical namespace?",
      options: [
        "Karena Azure Data Lake Storage memakai disk yang lebih cepat",
        "Karena tanpa hierarchical namespace, folder hanyalah awalan nama, jadi setiap objek di dalamnya harus disalin dan dihapus satu per satu; dengan hierarchical namespace cukup satu operasi pada folder",
        "Karena Azure Data Lake Storage tidak menyimpan metadata",
        "Tidak ada bedanya; keduanya sama cepat",
      ],
      answer: 1,
      why: "Dokumentasi Azure menjelaskan bahwa penyimpanan objek biasa hanya meniru folder dengan garis miring di nama objek, sehingga operasi folder harus memproses setiap blob. Hierarchical namespace menjadikan ganti nama atau hapus folder satu operasi metadata.",
      hint: "Ingat contoh 670 objek pesanan dan folder raw/.",
    },
    {
      id: "cloud-01-05", kind: "choice",
      prompt: "Setelah selesai menjalankan skrip, kamu menekan Shut down di Windows yang berjalan di sebuah VM Azure. Bagaimana tagihan komputasinya?",
      options: [
        "Berhenti, karena mesinnya sudah mati",
        "Tetap berjalan, karena VM masuk status Stopped dan masih menempati perangkat keras; tagihan komputasi baru berhenti di status Stopped (deallocated)",
        "Berhenti, tetapi disk ikut terhapus",
        "Tagihan menjadi dua kali lipat sampai VM dinyalakan lagi",
      ],
      answer: 1,
      why: "Menurut dokumentasi status VM Azure, shutdown dari dalam sistem operasi menghasilkan status Stopped yang masih ditagih. Status Deallocated melepas perangkat keras dan tidak ditagih untuk komputasi, walaupun disk dan jaringan tetap ditagih.",
      hint: "Bedakan Stopped dan Stopped (deallocated).",
    },
    {
      id: "cloud-01-06", kind: "choice",
      prompt: "Pipeline harian hanya perlu <b>membaca</b> berkas di container <code>raw</code> satu akun penyimpanan. Pemberian peran mana yang sesuai prinsip hak akses minimum?",
      options: [
        "Owner di tingkat subscription, supaya pipeline tidak pernah gagal karena izin",
        "Storage Blob Data Contributor di tingkat resource group",
        "Storage Blob Data Reader di container <code>raw</code>, diberikan ke managed identity pipeline",
        "Storage Blob Data Reader di tingkat management group",
      ],
      answer: 2,
      why: "Prinsip hak akses minimum: izin sekecil mungkin (hanya baca) di cakupan sesempit mungkin (satu container). Peran di cakupan luas berlaku juga untuk semua sumber daya di bawahnya, jadi kalau identitas pipeline dibobol, kerusakannya ikut meluas.",
      hint: "Dua hal yang dikecilkan: perannya dan cakupannya.",
    },
    {
      id: "cloud-01-07", kind: "choice",
      prompt: "Skrip Python di Azure Functions perlu kata sandi database pemasok yang berada di luar Azure. Cara mana yang paling aman?",
      options: [
        "Tulis kata sandinya di kode, lalu jadikan repo privat",
        "Simpan di berkas .env lalu commit, karena repo hanya dibaca tim",
        "Simpan kata sandinya di Azure Key Vault, lalu beri managed identity milik Functions izin membaca rahasia itu",
        "Kirim kata sandinya ke setiap anggota tim lewat chat supaya bisa dimasukkan saat dibutuhkan",
      ],
      answer: 2,
      why: "Key Vault menyimpan rahasia di satu tempat dengan akses yang diautentikasi Entra ID dan diotorisasi RBAC, sehingga rahasia tidak ada di kode atau repo. Managed identity membuat Functions bisa membaca rahasia itu tanpa menyimpan kredensial lain.",
      hint: "Rahasia tidak boleh ada di kode atau di riwayat Git.",
    },
    {
      id: "cloud-01-08", kind: "choice",
      prompt: "Tim menjeda (pause) kapasitas Fabric F8 setiap Jumat malam sampai Senin pagi. Apa yang masih ditagih selama akhir pekan?",
      options: [
        "Tidak ada sama sekali",
        "Kapasitas F8 tetap ditagih penuh, hanya kontennya yang tidak bisa dipakai",
        "Penyimpanan data Fabric (per GB); tagihan kapasitas berhenti sampai kapasitas dilanjutkan",
        "Hanya laporan Power BI yang dibuka pengguna",
      ],
      answer: 2,
      why: "Menurut dokumentasi Fabric, melanjutkan (resume) kapasitas juga melanjutkan tagihannya, dan data yang tersimpan tetap ditagih per GB selama kapasitas dijeda. Sisa pemakaian CU yang sudah diratakan (smoothing) ditagih saat penjedaan.",
      hint: "Penyimpanan dan komputasi ditagih terpisah.",
    },
    {
      id: "cloud-01-09", kind: "py",
      prompt: "Hitung perkiraan biaya bulanan dengan <b>tabel tarif buatan</b> di kode awal (angka contoh, bukan harga Azure). Pemakaian: 800 GB disimpan, VM menyala 10 jam per hari selama 22 hari kerja, 50 GB data keluar, 120 GB data masuk. Cetak lima baris dengan format <code>nama biaya</code>, urut: <code>penyimpanan</code>, <code>komputasi</code>, <code>keluar</code>, <code>masuk</code>, <code>total</code>. Biaya berupa bilangan bulat rupiah, misalnya <code>penyimpanan 320000</code>.",
      start: `tarif = {"simpan_per_gb": 400, "vm_per_jam": 3000, "keluar_per_gb": 1500, "masuk_per_gb": 0}

penyimpanan = 800 * tarif["simpan_per_gb"]
komputasi = 10 * tarif["vm_per_jam"]
keluar = 0
masuk = 120 * tarif["masuk_per_gb"]

print("penyimpanan", penyimpanan)
print("komputasi", komputasi)
print("keluar", keluar)
print("masuk", masuk)`,
      solution: `tarif = {"simpan_per_gb": 400, "vm_per_jam": 3000, "keluar_per_gb": 1500, "masuk_per_gb": 0}

penyimpanan = 800 * tarif["simpan_per_gb"]
komputasi = 10 * 22 * tarif["vm_per_jam"]
keluar = 50 * tarif["keluar_per_gb"]
masuk = 120 * tarif["masuk_per_gb"]

print("penyimpanan", penyimpanan)
print("komputasi", komputasi)
print("keluar", keluar)
print("masuk", masuk)
print("total", penyimpanan + komputasi + keluar + masuk)`,
      why: "Komputasi dihitung dari jam menyala: 10 × 22 = 220 jam × 3.000 = 660.000. Data keluar 50 × 1.500 = 75.000, data masuk 0 karena (seperti di Azure) data masuk gratis. Totalnya 1.055.000. Komputasi menjadi bagian terbesar, sesuai pola di banyak beban kerja.",
      hint: "Kode awal lupa mengalikan jumlah hari, belum menghitung data keluar, dan belum mencetak total.",
    },
    {
      id: "cloud-01-10", kind: "number",
      prompt: "Pakai tarif buatan yang sama (VM Rp 3.000 per jam). Seseorang lupa men-deallocate VM tadi, sehingga VM menyala 24 jam selama 30 hari, bukan 10 jam selama 22 hari kerja. Berapa rupiah <b>tambahan</b> biaya komputasi bulan itu?",
      answerPy: `print((24 * 30 - 10 * 22) * 3000)`,
      why: "24 × 30 = 720 jam, dibanding 220 jam yang dibutuhkan. Selisih 500 jam × 3.000 = 1.500.000 rupiah, lebih besar dari seluruh tagihan yang direncanakan. Karena itu anggaran dengan email peringatan dan jadwal mematikan mesin penting.",
      hint: "Hitung selisih jam, lalu kalikan tarif per jam.",
    },
    {
      id: "cloud-01-11", kind: "py",
      prompt: "Simpan <code>/data/raw/web_events.csv</code> sebagai <code>/kerja/web_events.parquet</code> (tanpa index). Cetak satu baris dengan format <code>CSV x byte, Parquet y byte, z%</code>, dengan z = ukuran Parquet dibagi ukuran CSV × 100, dibulatkan dengan <code>round()</code> ke bilangan bulat.",
      start: `import os
import pandas as pd

df = pd.read_csv("/data/raw/web_events.csv")
`,
      solution: `import os
import pandas as pd

df = pd.read_csv("/data/raw/web_events.csv")
df.to_parquet("/kerja/web_events.parquet", index=False)
csv = os.path.getsize("/data/raw/web_events.csv")
pq_ = os.path.getsize("/kerja/web_events.parquet")
print(f"CSV {csv} byte, Parquet {pq_} byte, {round(pq_ / csv * 100)}%")`,
      why: "<code>os.path.getsize</code> memberi ukuran berkas dalam byte. Di mesin Dojo hasilnya CSV 1136007 byte, Parquet 396163 byte, 35%. Berkas Parquet-nya sekitar dua pertiga lebih kecil, jadi biaya simpan per GB ikut turun.",
      hint: "Tulis dulu dengan <code>df.to_parquet(..., index=False)</code>, lalu ukur kedua berkas.",
    },
    {
      id: "cloud-01-12", kind: "py",
      prompt: "Kode awal menulis pesanan dengan partisi per bulan, tetapi membaca semua folder. Perbaiki supaya pembacaan hanya mengambil folder <code>bulan=2025-10</code> dengan argumen <code>filters</code>. Keluarannya satu baris: jumlah folder partisi dan jumlah baris yang dibaca, dipisah spasi.",
      start: `from pathlib import Path
import pandas as pd
import pyarrow as pa
import pyarrow.parquet as pq

o = pd.read_csv("/data/app/orders.csv")
o["bulan"] = o["order_ts"].str[:7]
pq.write_to_dataset(pa.Table.from_pandas(o, preserve_index=False), "/kerja/orders_part", partition_cols=["bulan"])

jumlah_folder = len(list(Path("/kerja/orders_part").iterdir()))
hasil = pq.read_table("/kerja/orders_part")
print(jumlah_folder, hasil.num_rows)`,
      solution: `from pathlib import Path
import pandas as pd
import pyarrow as pa
import pyarrow.parquet as pq

o = pd.read_csv("/data/app/orders.csv")
o["bulan"] = o["order_ts"].str[:7]
pq.write_to_dataset(pa.Table.from_pandas(o, preserve_index=False), "/kerja/orders_part", partition_cols=["bulan"])

jumlah_folder = len(list(Path("/kerja/orders_part").iterdir()))
hasil = pq.read_table("/kerja/orders_part", filters=[("bulan", "=", "2025-10")])
print(jumlah_folder, hasil.num_rows)`,
      why: "Hasilnya 22 590: ada 22 folder bulan, dan hanya 590 pesanan Oktober 2025 yang dibaca, bukan 12.007. Menurut dokumentasi pyarrow, folder partisi yang tidak cocok dengan filter tidak dibaca sama sekali. Athena dan BigQuery memakai prinsip yang sama untuk mengurangi data yang dibaca.",
      hint: "<code>filters</code> berisi list tuple <code>(kolom, operator, nilai)</code>.",
    },
    {
      id: "cloud-01-13", kind: "explain",
      prompt: "Jelaskan dengan kalimatmu sendiri apa arti pemisahan penyimpanan dan komputasi, dan dua keuntungannya bagi tim data TokoKita.",
      model: "Data disimpan sebagai berkas di penyimpanan objek, terpisah dari mesin yang mengolahnya. Mesin pengolah hanya dinyalakan saat ada pekerjaan. Keuntungan pertama: biaya. Penyimpanan dibayar per GB, dan komputasi, yang biasanya bagian terbesar, hanya dibayar saat menyala, jadi mesin bisa dimatikan di malam hari tanpa kehilangan data. Keuntungan kedua: fleksibel. Data yang terus bertambah tidak memaksa tim membeli mesin lebih besar, dan beberapa mesin seperti SQL, Python, dan Power BI bisa membaca berkas yang sama tanpa menyalinnya.",
      hint: "Pikirkan apa yang terjadi pada data saat mesin pengolahnya dimatikan.",
    },
    {
      id: "cloud-01-14", kind: "explain", level: "wawancara",
      prompt: "Pewawancara bertanya: \"Tagihan cloud tim data naik hampir dua kali lipat bulan ini. Apa yang kamu periksa, dan perubahan apa yang mungkin kamu usulkan?\"",
      model: "Pertama saya buka analisis biaya dan mengelompokkan tagihan per layanan dan per sumber daya, supaya tahu kenaikannya dari komputasi, penyimpanan, operasi, atau data keluar. Untuk komputasi, saya cari mesin yang menyala di luar jadwal, misalnya VM yang hanya dimatikan dari dalam sistem operasi sehingga belum deallocated, atau kapasitas yang tidak pernah dijeda. Untuk penyimpanan, saya cek data lama yang masih di tingkat hot dan bisa dipindah ke cool atau archive. Untuk data keluar, saya cek apakah ada mesin di region lain yang membaca data, atau ekspor ke luar cloud. Saya juga cek query yang membaca seluruh data karena berkasnya CSV atau tidak dipartisi. Usulan saya: matikan dan jadwalkan sumber daya yang menganggur, pindahkan komputasi ke region yang sama dengan data, simpan sebagai Parquet dengan partisi per tanggal, dan pasang anggaran dengan peringatan email. Saya juga akan menjelaskan bahwa anggaran hanya memberi peringatan, tidak menghentikan sumber daya.",
      hint: "Kelompokkan dulu menurut apa yang ditagih: penyimpanan, operasi, komputasi, data keluar.",
    },
    {
      id: "cloud-01-15", kind: "explain", level: "wawancara",
      prompt: "Pewawancara bertanya: \"Pipeline harian membaca berkas mentah dari Azure Data Lake Storage dan menulis hasilnya ke container lain. Bagaimana kamu mengatur identitas dan hak aksesnya?\"",
      model: "Pipeline tidak memakai akun pribadi siapa pun. Kalau pipeline berjalan di layanan Azure, saya beri managed identity, supaya tidak ada kata sandi atau kunci yang perlu disimpan. Identitas itu saya beri peran RBAC sesuai prinsip hak akses minimum: Storage Blob Data Reader hanya di container data mentah, dan Storage Blob Data Contributor hanya di container hasil, bukan Owner di subscription. Kalau pipeline butuh rahasia yang tidak bisa diganti identitas, misalnya kata sandi database di luar Azure, rahasia itu saya simpan di Key Vault dan hanya identitas pipeline yang boleh membacanya. Peran untuk manusia saya beri ke grup, bukan ke orang satu per satu, dan tidak ada rahasia di kode atau repo.",
      hint: "Jawab tiga hal: identitas apa, peran apa di cakupan mana, dan di mana rahasia disimpan.",
    },
  ],
};
