// Bagian 6, bab 1: konsep cloud (tiket C01, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta tentang Azure, Microsoft Fabric, Microsoft Entra, AWS, GCP, dan pyarrow dicek ke situs dokumentasi resmi
// dengan WebFetch (27 Nov 2026). Daftar klaim dan URL: docs/riset/2026-11-27-sumber-cloud-01.md.
// Angka data TokoKita dihitung dengan tools/query.mjs dan dengan menjalankan kode di Pyodide.
import { drills } from "./soal/cloud-01.js";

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
  drills,
};
