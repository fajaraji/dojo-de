// Bagian 6, bab 1: konsep cloud (tiket C01, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta tentang Azure, Microsoft Fabric, Microsoft Entra, AWS, GCP, dan pyarrow dicek ke situs dokumentasi resmi
// dengan WebFetch (27 Nov 2026). Daftar klaim dan URL: docs/riset/2026-11-27-sumber-cloud-01.md.
// Angka data TokoKita dihitung dengan tools/query.mjs dan dengan menjalankan kode di Pyodide.
import { drills } from "./soal/cloud-01.js";

export default {
  id: "cloud-01",
  part: "cloud",
  title: "Konsep cloud: penyimpanan, komputasi, hak akses, biaya",
  topik: "cloud, IaaS/PaaS/SaaS, hybrid dan multicloud, region dan zona, redundansi, penyimpanan objek, komputasi, scale up/out, hak akses, biaya, tag",
  lead: "Disk laptop TokoKita penuh, tim pindah ke cloud, dan tagihan pertamanya lebih besar dari dugaan. Di akhir bab kamu bisa memutuskan apa yang disewa, siapa yang boleh membukanya, dan bagian mana dari tagihan yang bisa dipangkas.",
  minutes: 90,
  goals: [
    "Menjelaskan arti cloud, model layanan IaaS, PaaS, dan SaaS, serta posisi Microsoft Fabric di antaranya.",
    "Memilih region dengan mempertimbangkan jarak ke pengguna, aturan lokasi data, dan biaya pindah data.",
    "Membedakan penyimpanan objek (Azure Blob Storage, Azure Data Lake Storage, Amazon S3, Google Cloud Storage) dari disk dan database.",
    "Menjelaskan pemisahan penyimpanan dan komputasi, serta perbedaan VM, serverless, dan cluster.",
    "Merancang hak akses dengan Microsoft Entra ID, RBAC, prinsip hak akses minimum, managed identity, dan Key Vault.",
    "Membedakan public, private, hybrid cloud, dan multicloud.",
    "Memilih redundansi penyimpanan menurut kejadian yang ingin ditahan, dan menjelaskan kenapa itu bukan cadangan.",
    "Memilih antara scale up, scale out, dan Spot VM untuk satu pekerjaan.",
    "Menaksir biaya dari daftar tarif, menandai sumber daya dengan tag, dan memasang peringatan anggaran.",
    "Menyebut apa saja yang menimbulkan biaya cloud, cara kerja kapasitas Fabric, dan kebiasaan menghemat, lalu menghitung perkiraan biaya dari tabel tarif.",
  ],
  terms: [
    { term: "cloud", def: "Layanan komputasi (mesin virtual, penyimpanan, database, jaringan, dan lainnya) yang disewa lewat internet dari penyedia seperti Microsoft Azure, AWS, atau Google Cloud, dan dibayar sesuai pemakaian." },
    { term: "object storage", def: "Penyimpanan objek: layanan cloud yang menyimpan berkas apa pun sebagai objek (isi berkas + metadata) di dalam wadah (container atau bucket), dan diakses lewat HTTPS. Contohnya Azure Blob Storage, Amazon S3, dan Google Cloud Storage." },
    { term: "kredensial", def: "Bukti untuk masuk ke sebuah sistem, misalnya nama akun dengan kata sandinya, sebuah kunci, atau sertifikat digital. Bahasa Inggrisnya credential." },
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
    { term: "hybrid cloud", def: "Susunan yang menyambungkan lingkungan milik sendiri (private cloud atau server di kantor) dengan public cloud, sehingga keduanya bekerja bersama." },
    { term: "multicloud", def: "Memakai lebih dari satu penyedia public cloud, misalnya Azure dan AWS." },
    { term: "availability zone", def: "Zona ketersediaan: kelompok satu atau beberapa pusat data yang terpisah secara fisik di dalam satu region, supaya gangguan di satu zona tidak menjalar ke zona lain." },
    { term: "redundansi", def: "Menyimpan beberapa salinan data di tempat berbeda supaya kerusakan satu perangkat, zona, atau region tidak menghilangkannya. Bukan pengganti cadangan: penghapusan ikut diterapkan ke semua salinan." },
    { term: "scale up", def: "Menambah ukuran: mengganti mesin dengan yang CPU dan memorinya lebih besar. Kebalikannya scale down." },
    { term: "scale out", def: "Menambah jumlah: memakai lebih banyak mesin yang membagi pekerjaan. Kebalikannya scale in." },
    { term: "spot vm", def: "Mesin virtual dari kapasitas menganggur dengan potongan harga, yang bisa diambil kembali oleh penyedia dengan pemberitahuan singkat." },
    { term: "tag", def: "Pasangan nama dan nilai yang ditempelkan ke sumber daya cloud, misalnya untuk mengelompokkan tagihan per proyek." },
    { term: "partisi data", def: "Membagi berkas sebuah tabel ke folder-folder menurut nilai kolom, misalnya satu folder per bulan, supaya query yang menyaring kolom itu hanya membaca folder yang perlu." },
    { term: "latency", def: "Waktu tunggu antara mengirim permintaan dan menerima jawabannya, misalnya karena jarak jaringan yang jauh." },
  ],
  introduces: [],
  sections: [
    {
      title: "Laptopnya penuh. Beli komputer baru, atau menyewa?",
      isi: [
        `<p>Setiap malam TokoKita menyimpan ekspor pesanan hari itu sebagai satu berkas CSV di sebuah laptop kantor. Pagi ini disk laptop itu penuh. Direktur bertanya kepadamu: beli komputer yang lebih besar, atau pindah ke cloud?</p>
<p>Membeli artinya server milik sendiri, di ruangan sendiri. Sebutannya <b>on-premises</b>. Kamu harus menebak ukurannya sekarang: kebesaran berarti uang menganggur, kekecilan berarti bulan depan penuh lagi.</p>
<p>Menyewa artinya memakai komputer dan penyimpanan milik penyedia lewat internet, dan membayar sesuai yang dipakai. Inilah <b>cloud</b>. Penyedia terbesarnya Microsoft Azure, Amazon Web Services (AWS), dan Google Cloud. Bagi data engineer, di sanalah data mentah disimpan, pipeline (rangkaian langkah pengolah data) dijalankan, dan gudang data dibangun. Bab ini memakai Azure dulu, karena Microsoft Fabric (paket alat data Microsoft) berjalan di atasnya.</p>
<h3>Seberapa banyak yang ikut disewa?</h3>
<p>Menyewa rumah kosong beda dengan menginap di hotel: yang kamu urus sendiri tidak sama. Layanan cloud juga dibagi tiga menurut itu.</p>
<div class="tw"><table class="t"><tr><th>Model</th><th>Contoh</th><th>Yang kamu urus</th></tr>
<tr><td><b>IaaS</b> (<i>infrastructure as a service</i>)</td><td>Mesin virtual Azure, yaitu komputer sewaan</td><td>Sistem operasi, jaringannya, semua program yang dipasang, data, akses</td></tr>
<tr><td><b>PaaS</b> (<i>platform as a service</i>)</td><td>Azure SQL Database, database yang sudah disiapkan</td><td>Kode, data, akses</td></tr>
<tr><td><b>SaaS</b> (<i>software as a service</i>)</td><td>Email, Microsoft Fabric</td><td>Data, pengguna, akses</td></tr></table></div>
<p>Kalau kamu memasang PostgreSQL di mesin virtual, memasang <i>patch</i> (perbaikan keamanan) PostgreSQL itu tugasmu. Kalau memakai Azure SQL Database, dokumentasinya menyebut pembaruan, <i>patch</i>, cadangan, dan pemantauan diurus Azure.</p>
<p><b>Microsoft Fabric</b> adalah SaaS. Kamu tidak memasang server. Kamu membuat <i>workspace</i> (ruang kerja tim) berisi tempat data dan laporan. Menurut dokumentasinya, memakai Fabric tidak butuh akun Azure, tetapi kapasitas berbayarnya (daya komputasi yang dibeli) dibeli lewat Azure.</p>
<p>Menyewa tidak berarti semua risiko pindah ke penyedia. Pembagian tugasnya disebut <b>model tanggung jawab bersama</b>. Di model mana pun, tiga hal tetap tanggunganmu: data yang disimpan, perangkat yang boleh terhubung, serta akun dan identitas.</p>`,
      ],
      cek: {
        q: "Berkas pelanggan TokoKita di cloud bisa dibuka semua karyawan, termasuk yang tidak berkepentingan. Tanggung jawab siapa?",
        opsi: [
          { t: "TokoKita, karena akun dan data urusan penyewa", benar: true, kenapa: "Penyedia menjaga gedung dan servernya. Siapa yang diberi izin membuka berkas diputuskan penyewa, di model apa pun." },
          { t: "Penyedia cloud, karena berkasnya ada di server mereka", kenapa: "Lokasi berkas tidak memindahkan tanggung jawab. Penyedia tidak memilih siapa di perusahaanmu yang boleh membacanya." },
          { t: "Penyedia cloud, asalkan yang dipakai layanan SaaS", kenapa: "Di SaaS penyedia mengurus paling banyak, tetapi data, pengguna, dan hak akses tetap diurus penyewa." },
        ],
      },
      latihan: ["cloud-01-01", "cloud-01-02"],
    },
    {
      title: "Server lama di kantor masih dipakai. Harus pindah semua?",
      isi: [
        `<p>Direktur setuju menyewa, lalu teringat sesuatu: di ruang belakang masih ada server kasir yang baru dibeli, dan pemasok TokoKita sudah memakai AWS. Apakah semuanya harus dipindah ke satu tempat?</p>
<p>Tidak harus. Ada empat susunan, dibedakan menurut siapa pemilik mesinnya:</p>
<div class="tw"><table class="t"><tr><th>Susunan</th><th>Artinya</th><th>Contoh di TokoKita</th></tr>
<tr><td><b>Public cloud</b></td><td>Cloud milik penyedia, disewakan ke banyak pelanggan</td><td>Menyewa penyimpanan di Azure</td></tr>
<tr><td><b>Private cloud</b></td><td>Lingkungan cloud yang dipakai satu organisasi saja</td><td>Server sendiri yang diatur seperti cloud, dipakai hanya oleh TokoKita</td></tr>
<tr><td><b>Hybrid cloud</b></td><td>Private dan public cloud yang saling tersambung</td><td>Server kasir tetap di kantor, berkas malamnya dikirim ke Azure</td></tr>
<tr><td><b>Multicloud</b></td><td>Memakai lebih dari satu penyedia public cloud</td><td>Data TokoKita di Azure, data pemasok diambil dari AWS</td></tr></table></div>
<p><b>Hybrid</b> sering muncul saat pindah bertahap, atau saat ada data yang menurut aturan harus tetap di gedung sendiri. <b>Multicloud</b> sering terjadi tanpa direncanakan: satu tim sudah memakai penyedia lain, atau perusahaan yang diakuisisi memakai yang berbeda.</p>
<p>Keduanya ada harganya. Tim harus mengurus dua cara masuk, dua susunan hak akses, dan dua tagihan. Data yang menyeberang dari satu penyedia ke penyedia lain juga keluar dari region asalnya, jadi masuk biaya data keluar. Azure punya <b>Azure Arc</b>, sekumpulan teknologi untuk membantu mengelola lingkungan cloud dari satu tempat.</p>
<aside class="kerja"><p>Di lowongan kerja, "hybrid environment" biasanya berarti: sebagian data ada di server perusahaan, sebagian di cloud, dan pipeline-mu harus menjembatani keduanya.</p></aside>`,
      ],
      cek: {
        q: "Database kasir TokoKita tetap di server kantor, sementara laporan dibuat di Azure dari salinan yang dikirim setiap malam. Susunan apa ini?",
        opsi: [
          { t: "Hybrid cloud", benar: true, kenapa: "Server milik sendiri dan public cloud tersambung dan bekerja bersama." },
          { t: "Multicloud", kenapa: "Multicloud berarti lebih dari satu penyedia public cloud. Di sini penyedianya hanya Azure." },
          { t: "Public cloud murni", kenapa: "Database kasirnya masih di server kantor, jadi tidak semuanya ada di cloud." },
        ],
      },
      latihan: ["cloud-01-16"],
    },
    {
      title: "Di kota mana datanya disimpan?",
      isi: [
        `<p>Kamu membuat akun Azure dan mulai menyiapkan tempat penyimpanan. Sebelum apa pun jadi, ada isian wajib bernama <b>Region</b>, berisi daftar nama wilayah.</p>
<p>Cloud tetap berupa komputer sungguhan di gedung sungguhan. Kumpulan pusat data di satu wilayah, yang dihubungkan jaringan cepat, disebut <b>region</b>. Menurut dokumentasi Azure, ada lebih dari 70 region, dan setiap region masuk ke satu <i>geography</i> (kawasan seperti Amerika Serikat atau Eropa). Hampir setiap yang kamu sewa dibuat di region tertentu: penyimpanan, mesin virtual, kapasitas Fabric.</p>
<p>Empat pertanyaan untuk memilihnya:</p>
<div class="tw"><table class="t"><tr><th>Pertanyaan</th><th>Kenapa penting</th></tr>
<tr><td>Di mana orang yang memakainya?</td><td>Region yang dekat memberi waktu tunggu jaringan (<i>latency</i>) lebih kecil.</td></tr>
<tr><td>Bolehkah datanya keluar wilayah?</td><td>Ada aturan yang mewajibkan data tetap di wilayah tertentu (<i>data residency</i>). Pilih region di geography itu.</td></tr>
<tr><td>Layanannya ada di sana, dan berapa harganya?</td><td>Tidak semua layanan ada di setiap region, dan harga kapasitas Fabric berbeda per region.</td></tr>
<tr><td>Di mana mesin yang akan membacanya?</td><td>Data yang berpindah antarregion ditagih.</td></tr></table></div>
<p>Pertanyaan terakhir gampang terlewat. Kalau berkas pesanan disimpan di satu region lalu mesin pengolahnya disewa di region lain, setiap malam berkas itu menyeberang, dan setiap penyeberangan masuk tagihan.</p>
<aside class="tips"><p>Tentukan region sebelum mengunggah berkas. Di AWS, region sebuah bucket S3 (wadah berkas) dipilih saat dibuat dan tidak bisa diganti.</p></aside>`,
      ],
      cek: {
        q: "Penyimpanan TokoKita sudah ada di satu region. Rekanmu ingin menyewa mesin pengolah di region lain karena tarif mesinnya lebih murah. Apa yang harus dihitung dulu?",
        opsi: [
          { t: "Biaya data yang berpindah antarregion setiap kali mesin membaca", benar: true, kenapa: "Penghematan tarif mesin bisa habis, atau berbalik rugi, oleh tagihan pindah data yang muncul setiap malam." },
          { t: "Tidak ada, asalkan kedua region itu masih milik penyedia yang sama", kenapa: "Satu penyedia tidak berarti gratis. Menurut halaman harga Azure, data antarregion tetap ditagih." },
          { t: "Berapa kali berkas harus diubah formatnya supaya bisa dibaca", kenapa: "Format berkas tidak bergantung pada region. Mesin di region mana pun membaca CSV yang sama." },
        ],
      },
    },
    {
      title: "Satu gedung mati listrik. Berkasnya ikut hilang?",
      isi: [
        `<p>Data engineer senior membaca rencanamu dan bertanya: "Kalau gedung tempat berkas itu disimpan kebakaran, apa yang terjadi?" Region sudah kamu pilih, tetapi region bukan satu gedung.</p>
<p>Di banyak region Azure ada beberapa <b>availability zone</b> (zona ketersediaan): kelompok satu atau beberapa pusat data yang terpisah secara fisik di dalam satu region. Jaraknya biasanya beberapa kilometer, umumnya masih dalam 100 kilometer, supaya gangguan di satu zona (listrik, pendingin, jaringan) tidak menjalar ke zona lain. Kebanyakan region yang punya zona memiliki tiga.</p>
<p>Di Azure, sumber daya bisa dipasang dengan dua cara. <b>Zonal</b>: kamu pilih satu zona, dan kalau zona itu mati, sumber dayanya ikut mati. <b>Zone-redundant</b>: layanannya menyebarkan salinan ke beberapa zona. Data yang berpindah antarzona dalam satu region tidak ditagih Azure.</p>
<h3>Berapa salinan, dan di mana?</h3>
<p>Menyimpan beberapa salinan supaya satu kerusakan tidak menghilangkan data disebut <b>redundansi</b>. Di akun penyimpanan Azure kamu memilihnya. LRS, ZRS, GRS, dan GZRS adalah singkatan untuk "lokal", "zona", "geografis", dan "geografis plus zona". <i>Sinkron</i> artinya tulisan dianggap selesai setelah salinannya jadi; <i>asinkron</i> artinya disalin menyusul.</p>
<div class="tw"><table class="t"><tr><th>Pilihan</th><th>Salinannya</th><th>Tahan terhadap</th></tr>
<tr><td><b>LRS</b></td><td>Di satu pusat data</td><td>Kerusakan disk, server, atau rak</td></tr>
<tr><td><b>ZRS</b></td><td>Sinkron ke tiga zona atau lebih di satu region</td><td>Satu zona mati</td></tr>
<tr><td><b>GRS</b></td><td>LRS di region utama, lalu disalin asinkron ke region kedua yang jauh</td><td>Bencana satu region</td></tr>
<tr><td><b>GZRS</b></td><td>ZRS di region utama, lalu disalin asinkron ke region kedua</td><td>Zona mati dan bencana region</td></tr></table></div>
<p>Di GRS dan GZRS, salinan di region kedua tidak bisa dibaca sebelum dialihkan (<i>failover</i>). Kalau ingin bisa dibaca kapan saja, pilih versi berawalan RA (<i>read access</i>): RA-GRS atau RA-GZRS. Karena penyalinannya asinkron, tulisan yang paling baru bisa belum sampai ke region kedua saat bencana terjadi.</p>
<aside class="jebak"><p>Redundansi bukan cadangan. Ia melindungi dari perangkat yang rusak, bukan dari perintah hapus. Kalau skripmu menghapus folder <code>raw/</code>, penghapusan itu diterapkan ke semua salinan sekaligus. Untuk itu perlu cadangan atau versi lama yang disimpan terpisah.</p></aside>`,
      ],
      cek: {
        q: "Akun penyimpanan TokoKita memakai ZRS. Skrip yang keliru menghapus semua berkas Agustus. Apa yang terjadi pada salinan di zona lain?",
        opsi: [
          { t: "Ikut terhapus, karena perubahan diterapkan ke semua salinan", benar: true, kenapa: "Redundansi menyamakan salinan. Yang bisa mengembalikan berkas adalah cadangan atau fitur penyimpan versi lama." },
          { t: "Tetap utuh, karena zona lain terpisah secara fisik", kenapa: "Terpisah secara fisik melindungi dari listrik mati atau kebakaran, bukan dari perintah hapus yang sah." },
          { t: "Tetap utuh selama 100 kilometer jaraknya terpenuhi", kenapa: "Jarak antarzona tidak ada hubungannya dengan penghapusan. Semua salinan menerima perintah yang sama." },
        ],
      },
      latihan: ["cloud-01-17", "cloud-01-18"],
    },
    {
      title: "Berkas pesanan harian ditaruh di mana?",
      isi: [
        `<p>Ini isi laptop yang penuh tadi: satu berkas per hari. Berkas 21 September 2024 memuat 19 pesanan, termasuk delapan pesanan 104487 sampai 104494 yang kamu kenal.</p>`,
        { tabel: "select 'raw/orders/' || order_ts::date || '.csv' as nama, count(*) as pesanan from app.orders where order_ts >= '2024-09-20' and order_ts < '2024-09-23' group by order_ts::date order by 1",
          judul: "Tiga berkas harian", kolom: ["Nama berkas", "Isi (pesanan)"], sorot: [2] },
        `<p>Untuk tumpukan berkas seperti ini, cloud punya <b>penyimpanan objek</b> (<i>object storage</i>). Setiap berkas disimpan sebagai satu <b>objek</b>: isinya ditambah keterangan seperti tanggal diubah. Siapa pun yang punya izin bisa mengambilnya lewat HTTPS, jalur yang sama dengan membuka situs web.</p>
<div class="tw"><table class="t"><tr><th>Layanan</th><th>Wadahnya</th></tr>
<tr><td>Azure Blob Storage</td><td>Akun penyimpanan (<i>storage account</i>) berisi <i>container</i>, container berisi <i>blob</i> (objek). Alamatnya <code>https://akun.blob.core.windows.net/container/nama-blob</code></td></tr>
<tr><td>Amazon S3</td><td><i>Bucket</i> berisi objek. Nama objek disebut <i>key</i>, misalnya <code>raw/orders/2025-10-31.csv</code>. Privat sampai kamu memberi izin</td></tr>
<tr><td>Google Cloud Storage</td><td><i>Bucket</i> berisi objek. Objek tidak bisa diubah sebagian, hanya diganti utuh</td></tr></table></div>
<h3>Folder yang sebenarnya tidak ada</h3>
<p>Di penyimpanan objek biasa, <code>raw/orders/</code> bukan folder. Itu hanya huruf-huruf di awal nama objek, dan aplikasi menampilkannya seperti folder. Akibatnya terasa saat seseorang minta "ganti nama folder <code>raw</code>".</p>`,
        { lang: "py", code: `import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
tanggal = sorted(o["order_ts"].str[:10].unique())
objek = [f"raw/orders/{t}.csv" for t in tanggal]
print("jumlah objek:", len(objek))
print(objek[0], "...", objek[-1])

september = [k for k in objek if k.startswith("raw/orders/2024-09")]
print('objek berawalan "raw/orders/2024-09":', len(september))

baru = [k.replace("raw/", "mentah/", 1) for k in objek]
print("ganti nama folder raw/ menjadi mentah/ =", len(baru), "kali salin + hapus")`,
          note: "Pesanan TokoKita tersebar di 670 tanggal, jadi ada 670 objek. \"Folder\" September 2024 hanyalah 30 objek yang namanya berawalan sama. Mengganti nama <code>raw/</code> berarti setiap objek disalin ke nama baru lalu yang lama dihapus: 670 kali." },
        `<p>Azure punya pengaturan bernama <b>hierarchical namespace</b>. Kalau dinyalakan, akun penyimpanan itu menjadi <b>Azure Data Lake Storage</b> (kadang ditulis ADLS Gen2). Foldernya sungguhan, sehingga ganti nama atau hapus folder cukup satu operasi, dan izin bisa diatur per folder dan per berkas. Dokumentasi Azure menyarankannya untuk pekerjaan analitik. Sekali dinyalakan, tidak bisa dimatikan. Penyimpanan Fabric dibangun di atas layanan ini.</p>
<p>Dua tempat lain yang sering disangka cocok: <b>disk</b> (<i>managed disk</i> di Azure), yaitu hard disk virtual yang dipasang ke satu mesin virtual, cocok untuk sistem operasi dan program, bukan untuk berbagi data; dan <b>database</b>, yang menyimpan tabel, menjalankan SQL, dan menjaga transaksi, cocok untuk data aplikasi yang berubah baris demi baris, bukan untuk tumpukan berkas mentah.</p>
<details class="lanjut"><summary>Berkas lama yang jarang dibuka</summary><p>Blob Storage punya tingkat akses (<i>access tier</i>): <i>hot</i> untuk yang sering dibaca, <i>cool</i> dan <i>cold</i> untuk yang jarang, <i>archive</i> untuk arsip yang harus dipulihkan dulu, sampai 15 jam. Makin dingin, makin murah menyimpannya dan makin mahal membacanya. Cool, cold, dan archive punya masa simpan minimum 30, 90, dan 180 hari.</p></details>`,
      ],
      cek: {
        q: "Akun penyimpananmu belum memakai hierarchical namespace. Kamu diminta mengganti nama folder <code>2024/</code> yang berisi ribuan berkas. Apa yang terjadi di baliknya?",
        opsi: [
          { t: "Satu catatan folder diubah, selesai seketika", kenapa: "Itu perilaku dengan hierarchical namespace. Tanpa itu tidak ada catatan folder yang bisa diubah." },
          { t: "Setiap berkas disalin ke nama baru, lalu yang lama dihapus", benar: true, kenapa: "Folder hanyalah awalan nama, jadi pekerjaannya sebanyak jumlah berkasnya, dan bisa berhenti di tengah." },
          { t: "Ditolak, karena nama folder tidak pernah bisa diganti", kenapa: "Bisa dilakukan, hanya mahal dan lambat karena dikerjakan per berkas." },
        ],
      },
      latihan: ["cloud-01-03", "cloud-01-04"],
    },
    {
      title: "Berkasnya sudah di cloud. Skripnya jalan di mana?",
      isi: [
        `<p>Dulu berkas dan skrip pembersihnya tinggal di laptop yang sama. Sekarang berkasnya ada di penyimpanan objek, yang hanya menyimpan. Untuk menjalankan skrip kamu menyewa tenaga hitungnya secara terpisah. Tenaga hitung itu disebut <b>komputasi</b>.</p>
<p>Susunan ini disebut <b>pemisahan penyimpanan dan komputasi</b>. Mesinnya boleh mati semalaman, berkas 21 September tetap ada. Berkas boleh menumpuk tanpa memaksa mesinnya diperbesar. Beberapa alat (SQL, Python, Power BI) bisa membaca berkas yang sama tanpa menyalinnya. Fabric Data Warehouse (gudang data di Fabric) juga memakai susunan ini, dan menyimpan datanya dalam format Delta Lake, format tabel berbasis berkas. Biayanya pun terpisah: penyimpanan dihitung per GB, komputasi per lama menyala.</p>
<p>Tiga bentuk komputasi yang akan kamu temui:</p>
<div class="tw"><table class="t"><tr><th>Bentuk</th><th>Cara kerjanya</th><th>Cocok untuk</th></tr>
<tr><td><b>Mesin virtual</b> (<i>virtual machine</i>, <b>VM</b>)</td><td>Komputer sewaan: kamu pilih ukurannya (CPU, memori), lalu mengatur sendiri dari sistem operasi ke atas</td><td>Program yang butuh dipasang dan diatur sesukamu</td></tr>
<tr><td><b>Serverless</b>, misalnya Azure Functions</td><td>Kamu menyerahkan kode. Azure menjalankannya saat ada pemicu, misalnya berkas baru, atau sesuai jadwal. Paket Flex Consumption ditagih sesuai pemakaian</td><td>Skrip pendek yang jalan sesekali</td></tr>
<tr><td><b>Cluster</b>, misalnya lewat Azure Batch</td><td>Banyak mesin yang membagi satu pekerjaan besar. Batch gratis, mesin dan penyimpanannya yang dibayar</td><td>Pekerjaan yang terlalu besar untuk satu mesin</td></tr></table></div>
<p>Di Fabric kamu tidak memilih mesin satu per satu. Semua pekerjaan memakai satu kapasitas bersama.</p>
<h3>"Sudah kumatikan, kok"</h3>
<p>Rekanmu menyewa VM untuk skrip malam, dan setiap selesai ia menekan Shut down di dalam Windows-nya. VM ditagih per jam menurut ukuran dan sistem operasinya. Kalau jamnya tidak penuh, yang ditagih hanya menit yang terpakai. Apakah tagihannya berhenti?</p>
<div class="tw"><table class="t"><tr><th>Status VM</th><th>Cara sampai ke situ</th><th>Komputasi ditagih?</th></tr>
<tr><td>Running</td><td>VM menyala</td><td>Ya</td></tr>
<tr><td>Stopped</td><td>Shut down dari dalam Windows</td><td><b>Ya</b>, perangkat kerasnya masih dipesan untukmu</td></tr>
<tr><td>Stopped (deallocated)</td><td>Dihentikan dari Azure sampai perangkat kerasnya dilepas</td><td>Tidak. Disk dan alamat jaringan tetap ditagih</td></tr></table></div>
<p>Skripnya mungkin hanya butuh satu jam semalam, yaitu 30 jam sebulan. VM yang tertinggal di status Stopped ditagih 24 jam × 30 hari = 720 jam.</p>`,
      ],
      cek: {
        q: "Skrip pembersih perlu jalan hanya saat berkas harian baru masuk, sekitar satu menit. Bentuk komputasi mana yang paling pas?",
        opsi: [
          { t: "VM yang dibiarkan menyala untuk menunggu berkas", kenapa: "Kamu membayar seharian penuh untuk pekerjaan satu menit, dan harus merawat sistem operasinya." },
          { t: "Cluster berisi beberapa mesin supaya cepat selesai", kenapa: "Satu berkas berisi belasan pesanan tidak perlu dibagi. Mesin tambahan hanya menambah tagihan." },
          { t: "Serverless yang dipicu oleh berkas baru", benar: true, kenapa: "Kodenya jalan saat berkas datang, dan tidak ada mesin yang harus kamu nyalakan atau matikan sendiri." },
        ],
      },
      latihan: ["cloud-01-05", "cloud-01-13"],
    },
    {
      title: "Mesinnya kewalahan. Diganti yang besar atau ditambah?",
      isi: [
        `<p>Tiga bulan kemudian pesanan bertambah, dan skrip malam baru selesai jam 6 pagi. Laporan tim gudang ditunggu jam 7. Ada dua cara memberi tenaga lebih:</p>
<div class="tw"><table class="t"><tr><th>Cara</th><th>Yang dilakukan</th><th>Perhatikan</th></tr>
<tr><td><b>Scale up</b> (menambah ukuran)</td><td>Ganti mesin dengan yang CPU dan memorinya lebih besar. Kebalikannya <i>scale down</i></td><td>Mengganti ukuran VM yang menyala membuatnya <b>restart</b>, kadang harus dimatikan dulu sampai deallocated. Ada ukuran terbesar, tidak bisa diperbesar terus</td></tr>
<tr><td><b>Scale out</b> (menambah jumlah)</td><td>Tambah mesin, lalu bagi pekerjaannya. Kebalikannya <i>scale in</i></td><td>Programnya harus bisa dibagi. Skrip yang berjalan berurutan di satu proses tidak jadi lebih cepat hanya karena ada mesin kedua</td></tr></table></div>
<p>Scale out bisa otomatis. Di Azure, <i>Virtual Machine Scale Sets</i> (sekelompok VM yang dikelola bersama) menambah atau mengurangi jumlah mesin menurut beban atau jadwal. Ini disebut <b>autoscale</b>.</p>
<p>Untuk skrip malam TokoKita yang berupa satu program pandas, scale up paling sederhana. Kalau besok datanya tidak muat di mesin terbesar, pekerjaannya harus ditulis ulang supaya bisa dibagi ke banyak mesin.</p>
<h3>Mesin murah yang bisa diambil kembali</h3>
<p>Penyedia cloud sering punya mesin menganggur, dan menyewakannya dengan potongan harga besar. Di Azure namanya <b>Spot VM</b>. Syaratnya: Azure boleh mengambilnya kembali (<i>eviction</i>) dengan pemberitahuan sekitar 30 detik, dan tidak ada jaminan layanan (SLA) maupun ketersediaan. Secara bawaan VM yang diambil dipindah ke status deallocated, sehingga disknya tetap ditagih; bisa juga diatur supaya langsung dihapus.</p>
<p>Spot cocok untuk pekerjaan yang boleh diulang dari tengah jalan, misalnya mengolah ulang data setahun, satu bulan demi satu bulan, atau lingkungan uji coba. Tidak cocok untuk database yang harus selalu hidup.</p>`,
      ],
      cek: {
        q: "Pekerjaan mana yang paling aman dijalankan di Spot VM?",
        opsi: [
          { t: "Mengolah ulang data lama per bulan, hasil tiap bulan disimpan", benar: true, kenapa: "Kalau mesinnya diambil, cukup lanjutkan dari bulan yang belum selesai." },
          { t: "Database kasir yang melayani pembayaran sepanjang hari", kenapa: "Mesin bisa hilang dengan pemberitahuan 30 detik, dan kasir berhenti bersamanya." },
          { t: "Laporan direktur yang harus jadi tepat sebelum rapat pagi", kenapa: "Tidak ada jaminan mesinnya tersedia saat dibutuhkan, padahal tenggatnya pasti." },
        ],
      },
      latihan: ["cloud-01-19", "cloud-01-20"],
    },
    {
      title: "Siapa boleh membuka berkas itu?",
      isi: [
        `<p>Seorang analis baru minta akses: "Aku cuma perlu membaca berkas pesanan." Cara tercepat adalah memberinya akses penuh ke semua yang kamu sewa. Ia senang, dan sekarang ia juga bisa menghapus semuanya.</p>
<p>Cloud memeriksa setiap permintaan dua kali. <b>Autentikasi</b>: siapa kamu? <b>Otorisasi</b>: apa yang boleh kamu lakukan? Di Azure dan Fabric, pemeriksaan pertama diurus <b>Microsoft Entra ID</b>, layanan akun milik Microsoft. Di tutorial lama namanya masih Azure Active Directory (Azure AD).</p>
<p>Pemeriksaan kedua di Azure memakai <b>RBAC</b> (<i>role-based access control</i>): izin diberikan lewat peran. Satu pemberian peran (<i>role assignment</i>) menjawab tiga hal:</p>
<div class="tw"><table class="t"><tr><th>Bagian</th><th>Untuk analis tadi</th></tr>
<tr><td><b>Siapa</b>. Sebutannya <b>security principal</b>: pengguna, grup, atau identitas milik program</td><td>Grup "analis", yang berisi dia</td></tr>
<tr><td><b>Peran apa</b>, yaitu sekumpulan izin</td><td><code>Storage Blob Data Reader</code>: membaca container dan blob. Peran <code>Storage Blob Data Contributor</code> juga bisa menulis dan menghapus</td></tr>
<tr><td><b>Di mana</b>. Sebutannya <i>scope</i> (cakupan)</td><td>Satu container <code>raw</code></td></tr></table></div>
<p>Cakupan bertingkat, dari yang terluas: <i>management group</i> (kumpulan langganan), <i>subscription</i> (langganan, tempat tagihan), <i>resource group</i> (kelompok barang sewaan), lalu satu barang saja. Peran di tingkat atas berlaku untuk semua yang ada di bawahnya.</p>
<p>Aturan memilihnya disebut <b>prinsip hak akses minimum</b> (<i>least privilege</i>): izin sekecil yang dibutuhkan, di cakupan sesempit mungkin. Kalau akunnya dibobol, hanya itu yang terancam. Beri peran ke grup, supaya saat orangnya pindah tim kamu cukup mengeluarkannya dari grup.</p>
<p>Fabric punya empat peran workspace sendiri: Admin, Member, Contributor, dan Viewer. Viewer bisa membaca data lewat SQL tetapi tidak bisa mengubah isi workspace. Contributor bisa membuat dan mengubah isinya serta menjalankan pipeline, tetapi tidak bisa menambah orang.</p>`,
      ],
      cek: {
        q: "Tim pemasaran (lima orang) perlu membaca berkas di satu container. Orangnya sering berganti. Cara mana yang paling mudah dirawat dan tetap sempit?",
        opsi: [
          { t: "Peran baca di container itu untuk satu grup pemasaran", benar: true, kenapa: "Izinnya hanya baca, hanya di satu container, dan pergantian orang cukup diurus di daftar anggota grup." },
          { t: "Peran baca di tingkat subscription untuk satu grup pemasaran", kenapa: "Grupnya sudah tepat, tetapi cakupannya membuat mereka bisa membaca semua penyimpanan di langganan itu." },
          { t: "Peran tulis di container itu untuk tiap orang satu per satu", kenapa: "Mereka hanya perlu membaca, dan izin per orang mudah tertinggal saat seseorang pindah tim." },
        ],
      },
      latihan: ["cloud-01-06"],
    },
    {
      title: "Jam 2 pagi tidak ada orang. Skripnya masuk pakai akun siapa?",
      isi: [
        `<p>Skrip pembersih sekarang berjalan terjadwal. Ia juga harus membuktikan siapa dirinya. Jalan pintas yang sering terjadi: menulis email dan kata sandimu di dalam kode. Begitu kamu ganti kata sandi, skripnya mati, dan siapa pun yang membaca repo bisa masuk sebagai kamu.</p>
<p>Program perlu identitas sendiri. Ada dua macam:</p>
<div class="tw"><table class="t"><tr><th>Identitas</th><th>Cara membuktikan diri</th><th>Dipakai saat</th></tr>
<tr><td><b>Service principal</b>: akun untuk aplikasi di Entra ID</td><td>Dengan <i>client secret</i> (semacam kata sandi aplikasi) atau sertifikat, yang harus kamu simpan dengan aman</td><td>Programnya perlu akun yang kamu kelola sendiri, misalnya GitHub Actions yang mengakses Azure</td></tr>
<tr><td><b>Managed identity</b>: service principal yang dikelola Azure</td><td>Azure mengurus kredensialnya (kata sandi atau kunci untuk masuk). Kamu bahkan tidak bisa melihatnya, dan tidak ada biaya tambahan</td><td>Programnya berjalan di sumber daya Azure, misalnya VM atau Azure Functions</td></tr></table></div>
<p>Masih ada satu masalah. Skripmu juga mengambil daftar harga dari database pemasok di luar Azure, yang hanya mengenal kata sandi. Di bab Git kamu menjauhkan berkas <code>.env</code> dari repo, dan di bab Python kamu membaca konfigurasi lewat <code>os.environ</code>. Di cloud, rahasia seperti itu disimpan di <b>Azure Key Vault</b>: brankas untuk kata sandi, token, kunci API, dan sertifikat. Izin membukanya diatur dengan Entra ID dan RBAC, dan setiap pembukaan bisa dicatat.</p>
<ol class="alur"><li>Skrip bangun <small>jam 2 pagi</small></li><li>Managed identity <small>tanpa kata sandi</small></li><li>Key Vault <small>ambil kata sandi pemasok</small></li><li>Database pemasok <small>ambil harga</small></li></ol>
<p>Jadi urutan memilihnya: kalau layanan yang dituju menerima login Entra ID, pakai managed identity, dan tidak ada rahasia sama sekali. Kalau tetap butuh kata sandi, taruh di Key Vault dan biarkan managed identity yang membacanya.</p>`,
      ],
      cek: {
        q: "Azure Functions milikmu hanya perlu membaca berkas di penyimpanan Azure. Apa yang kamu siapkan?",
        opsi: [
          { t: "Kata sandi akunmu, disimpan di Key Vault", kenapa: "Skrip jadi bertindak sebagai kamu, dengan semua izinmu, dan berhenti begitu kata sandimu berubah." },
          { t: "Managed identity dengan peran baca", benar: true, kenapa: "Tujuannya mendukung Entra ID, jadi tidak perlu rahasia apa pun. Izinnya cukup baca." },
          { t: "Client secret yang ditulis di kode", kenapa: "Rahasia di kode ikut masuk riwayat Git, dan harus diganti sendiri kalau bocor atau kedaluwarsa." },
        ],
      },
      latihan: ["cloud-01-07"],
    },
    {
      title: "Tagihan pertama datang. Kenapa sebesar ini?",
      isi: [
        `<p>Sebulan berjalan. Tagihannya lebih besar dari yang direktur bayangkan, dan tim keuangan mengirim email:</p>
<blockquote class="tiket" lang="en"><b>Finance team, email</b><p>Our first cloud bill is much higher than expected. Can you find out what we are paying for and cut it before next month?</p></blockquote>
<p><i>What we are paying for</i> berarti mereka ingin rincian per jenis biaya, bukan hanya totalnya. <i>Cut it before next month</i> berarti ada yang harus berubah dalam bulan ini.</p>
<p>Cloud memakai harga <i>pay-as-you-go</i>: tanpa biaya awal, tetapi setiap yang menyala atau tersimpan menambah tagihan. Harga berbeda per region dan berubah, jadi lihat halaman harga resmi. Yang perlu kamu hafal adalah <b>apa</b> yang dihitung:</p>
<div class="tw"><table class="t"><tr><th>Jenis biaya</th><th>Dihitung dari</th><th>Kejadian di TokoKita</th></tr>
<tr><td>Penyimpanan</td><td>GB per bulan, tergantung tingkat akses</td><td>Berkas harian menumpuk</td></tr>
<tr><td>Operasi</td><td>Jumlah baca, tulis, dan daftar objek, per sekian ribu operasi</td><td>Skrip membuka semua berkas setiap malam</td></tr>
<tr><td>Komputasi</td><td>Lama menyala, menurut ukuran mesin</td><td>VM tertinggal di status Stopped</td></tr>
<tr><td><b>Egress</b> (data keluar)</td><td>GB yang keluar dari region, misalnya diunduh ke internet</td><td>Seseorang mengunduh seluruh arsip ke laptopnya</td></tr></table></div>
<p>Menurut halaman harga Azure, data yang masuk gratis, yang keluar ditagih per GB, dan yang berpindah antarregion juga ditagih.</p>
<h3>Kalau yang disewa kapasitas Fabric</h3>
<p><b>Kapasitas Fabric</b> dijual dalam ukuran (SKU) F2 sampai F8192. Angkanya adalah jumlah <b>capacity unit</b> (CU), satuan daya komputasi: F2 punya 2 CU, F64 punya 64 CU. Ditagih per detik, minimal satu menit, tanpa kontrak. Penyimpanannya ditagih terpisah per GB.</p>
<p>Kapasitas bisa dijeda (<i>pause</i>). Selama dijeda tagihan kapasitas berhenti, isi workspace-nya tidak bisa dipakai, dan penyimpanan tetap ditagih. Satu hal yang sering mengejutkan: Fabric membagi pemakaian CU yang besar ke jam-jam sesudahnya (<i>smoothing</i>, perataan). Begitu kapasitas dijeda, bagian yang belum sempat dibagi dijumlah dan ditagih sekaligus.</p>
<aside class="jebak"><p>Azure Cost Management bisa memasang <b>anggaran</b> (<i>budget</i>) yang mengirim email saat pengeluaran melewati batas. Anggaran tidak mematikan apa pun, dan data biayanya baru muncul sekitar 8–24 jam kemudian.</p></aside>`,
      ],
      cek: {
        q: "Direktur berkata, \"Sudah kupasang budget, jadi tagihannya tidak mungkin lewat.\" Apa jawabanmu?",
        opsi: [
          { t: "Benar, Azure mematikan semua sumber daya di batas itu", kenapa: "Anggaran tidak menghentikan apa pun. VM yang tertinggal akan terus ditagih." },
          { t: "Budget hanya memberi tahu, yang mematikan tetap kita", benar: true, kenapa: "Emailnya peringatan, bisa datang berjam-jam setelah biayanya terjadi. Harus ada orang atau jadwal yang bertindak." },
          { t: "Budget hanya berlaku untuk biaya penyimpanan", kenapa: "Anggaran melihat pengeluaran, bukan satu jenis layanan. Masalahnya ia tidak bertindak." },
        ],
      },
      latihan: ["cloud-01-08", "cloud-01-09", "cloud-01-10"],
    },
    {
      title: "Berapa kira-kira sebulan? Cara membaca daftar harga",
      isi: [
        `<p>Sebelum menyewa apa pun lagi, direktur minta perkiraan. Halaman harga penyedia terlihat seperti daftar panjang, tetapi setiap baris selalu punya tiga bagian: <b>apa</b> yang dijual, <b>satuan</b>-nya, dan <b>region</b>-nya. Kesalahan yang paling sering adalah salah membaca satuan.</p>
<div class="tw"><table class="t"><tr><th>Yang dibeli</th><th>Satuan yang lazim</th><th>Yang perlu kamu perkirakan</th></tr>
<tr><td>Komputasi</td><td>per jam (ditagih lebih halus, per detik atau menit)</td><td>Berapa jam mesin itu menyala, bukan berapa lama skripnya bekerja</td></tr>
<tr><td>Penyimpanan</td><td>per GB per bulan</td><td>Rata-rata GB yang tersimpan sebulan</td></tr>
<tr><td>Operasi</td><td>per sekian ribu operasi</td><td>Berapa kali berkas ditulis, dibaca, dan didaftar</td></tr>
<tr><td>Data keluar</td><td>per GB</td><td>Berapa GB dikirim ke luar region</td></tr></table></div>
<p>Contoh berikut memakai <b>tarif karangan</b>, bukan harga Azure, supaya kamu melihat cara menghitungnya. Untuk angka asli, buka halaman harga resmi, pilih region dan mata uang, atau pakai <i>Azure Pricing Calculator</i>, formulir penaksir biaya dari Microsoft.</p>`,
        { lang: "py", code: `tarif_vm_per_jam = 0.20
tarif_simpan_per_gb = 0.02
tarif_keluar_per_gb = 0.08

gb_disimpan = 200
gb_keluar = 50

for nama, jam_nyala in [("deallocated sesudah skrip", 30), ("tertinggal Stopped", 720)]:
    komputasi = jam_nyala * tarif_vm_per_jam
    simpan = gb_disimpan * tarif_simpan_per_gb
    keluar = gb_keluar * tarif_keluar_per_gb
    total = komputasi + simpan + keluar
    print(f"{nama}: komputasi {komputasi:.2f} + simpan {simpan:.2f} + keluar {keluar:.2f} = {total:.2f}")`,
          note: "Penyimpanan dan data keluar sama di kedua baris. Selisih 152,00 dan 14,00 seluruhnya datang dari jam mesin menyala. Cari dulu angka terbesar sebelum menghemat yang kecil." },
      ],
      cek: {
        q: "Harga penyimpanan tertulis \"per GB per bulan\". Berkas 300 GB disimpan sebulan penuh, lalu dihapus. Apa yang kamu kalikan?",
        opsi: [
          { t: "300 GB dengan tarif, sekali untuk satu bulan itu", benar: true, kenapa: "Satuannya GB per bulan: banyaknya data kali lamanya disimpan." },
          { t: "300 GB dengan tarif, lalu dikali 30 hari", kenapa: "Tarifnya sudah untuk sebulan. Mengalikan lagi dengan hari membuat taksiran 30 kali terlalu besar." },
          { t: "Jumlah berkas dengan tarif, berapa pun ukurannya", kenapa: "Itu cara menghitung biaya operasi, bukan penyimpanan." },
        ],
      },
      latihan: ["cloud-01-21"],
    },
    {
      title: "Tagihan ini punya siapa? Tag dan peringatan anggaran",
      isi: [
        `<p>Tim bertambah. Tagihan sekarang berisi puluhan baris, dan tim keuangan bertanya: "Yang ini punya pipeline gudang atau percobaanmu?" Nama sumber daya seperti <code>vm2-test-baru</code> tidak membantu.</p>
<p><b>Tag</b> adalah pasangan nama dan nilai yang ditempelkan ke sumber daya, misalnya <code>proyek = gudang</code> atau <code>lingkungan = uji</code>. Setiap sumber daya Azure boleh punya paling banyak 50 tag (beberapa jenis hanya 15). Di analisis biaya Azure Cost Management, tagihan bisa dikelompokkan menurut tag.</p>`,
        { lang: "py", code: `import pandas as pd

biaya = pd.DataFrame([
    ("vm-skrip-malam", 6.00, "gudang"),
    ("akun-penyimpanan", 4.00, "gudang"),
    ("vm2-test-baru", 144.00, None),
    ("fabric-laporan", 40.00, "laporan"),
], columns=["sumber_daya", "biaya", "tag_proyek"])

biaya["tag_proyek"] = biaya["tag_proyek"].fillna("belum diberi tag")
print(biaya.groupby("tag_proyek")["biaya"].sum().sort_values(ascending=False))`,
          note: "Angka biayanya karangan. Baris terbesar justru yang belum diberi tag: tidak ada yang merasa memilikinya." },
        `<p>Tiga hal yang sering membuat tag mengecewakan:</p>
<ul><li>Sumber daya <b>tidak mewarisi</b> tag milik <i>resource group</i> atau <i>subscription</i>-nya. Di Cost Management ada pengaturan <i>tag inheritance</i> yang menempelkan tag induk ke catatan pemakaian, bukan ke sumber dayanya.</li>
<li>Tag disimpan sebagai teks biasa. Jangan menaruh kata sandi atau data pribadi di dalamnya.</li>
<li>Nilai tag membedakan huruf besar dan kecil: <code>Gudang</code> dan <code>gudang</code> bisa jadi dua kelompok. Sepakati ejaannya sejak awal.</li></ul>
<h3>Supaya tahu sebelum tagihan datang</h3>
<p>Anggaran di Cost Management punya sampai lima ambang, dan tiap ambang bisa memantau salah satu dari dua angka:</p>
<div class="tw"><table class="t"><tr><th>Jenis peringatan</th><th>Menyala saat</th></tr>
<tr><td><b>Actual</b></td><td>Biaya yang sudah terjadi melewati ambang, misalnya 80% anggaran</td></tr>
<tr><td><b>Forecasted</b></td><td>Perkiraan biaya sampai akhir periode melewati ambang, walau uangnya belum keluar</td></tr></table></div>
<p>Pasang keduanya: <i>forecasted</i> memberimu waktu untuk bertindak, <i>actual</i> memastikan kamu tidak melewatkannya. Anggaran dievaluasi setiap 24 jam, jadi mesin mahal yang baru dinyalakan bisa berjalan seharian sebelum ada email.</p>`,
      ],
      cek: {
        q: "Kamu memberi tag <code>proyek = gudang</code> pada satu resource group. Di analisis biaya, VM di dalamnya tampil tanpa tag. Kenapa?",
        opsi: [
          { t: "Tag induk tidak otomatis turun ke sumber daya di dalamnya", benar: true, kenapa: "Beri tag di VM-nya, atau nyalakan tag inheritance di Cost Management untuk catatan biayanya." },
          { t: "VM tidak bisa diberi tag, hanya kelompoknya yang bisa", kenapa: "Sumber daya, resource group, dan subscription semuanya bisa diberi tag." },
          { t: "Tag baru berlaku setelah VM dihentikan dan dinyalakan", kenapa: "Status VM tidak mengatur tag. Masalahnya tag itu tidak pernah ditempelkan ke VM." },
        ],
      },
      latihan: ["cloud-01-22", "cloud-01-23"],
    },
    {
      title: "Bulan depan bisa lebih kecil?",
      isi: [
        `<p>Balasan untuk tim keuangan berisi tiga kebiasaan. Yang pertama paling cepat terasa: <b>matikan yang tidak dipakai</b>. VM sampai status deallocated, kapasitas Fabric dijeda di luar jam kerja (bisa dijadwalkan), dan berkas lama dipindah ke tingkat akses yang lebih dingin. Dokumentasi Azure Data Lake Storage menyebut komputasi bisa lebih dari 85% total biaya di banyak pekerjaan, jadi periksa mesinnya dulu.</p>
<p>Yang kedua: <b>simpan dalam format kolom</b>. Parquet, yang kamu kenal dari bab pandas, lebih kecil dari CSV dan bisa dibaca sebagian kolomnya saja. Dokumentasi Amazon Athena menyebut format kolom menghemat ruang simpan dan mengurangi data yang dibaca saat query:</p>`,
        { lang: "py", code: `import os
import pandas as pd

for nama in ["app/orders", "app/order_items", "raw/web_events"]:
    df = pd.read_csv(f"/data/{nama}.csv")
    tujuan = "/kerja/" + nama.split("/")[1] + ".parquet"
    df.to_parquet(tujuan, index=False)
    csv = os.path.getsize(f"/data/{nama}.csv")
    pq_ = os.path.getsize(tujuan)
    print(f"{nama}: {len(df)} baris | CSV {csv} byte | Parquet {pq_} byte | {round(pq_ / csv * 100)}%")`,
          note: "Angka persen di ujung baris adalah ukuran Parquet dibanding CSV-nya: 39% untuk pesanan, 29% untuk isi pesanan, 35% untuk aktivitas web. Berkas lebih kecil berarti lebih sedikit GB yang disimpan dan dibaca." },
        `<p>Yang ketiga: <b>partisi data</b>, yaitu membagi berkas sebuah tabel ke folder menurut nilai kolom, misalnya <code>bulan=2024-09/</code>. Pertanyaan tentang September cukup membuka satu folder. Bentuk <code>kolom=nilai</code> ini disebut gaya Hive, dari Apache Hive, sistem gudang data yang menamai foldernya seperti itu. Dokumentasi Amazon Athena dan BigQuery (layanan query data di AWS dan Google) menyebut partisi mengurangi data yang dibaca, sehingga lebih cepat dan lebih murah.</p>
<p>Di kode berikut, <code>pq.write_to_dataset(..., partition_cols=[...])</code> dari pyarrow menulis folder per bulan. Lalu <code>pq.read_table</code> dengan <code>filters</code> membaca satu bulan. <code>.rglob("*.parquet")</code> mencari berkas di semua subfolder.</p>`,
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
sep = sum(f.stat().st_size for f in Path("/kerja/orders_part/bulan=2024-09").rglob("*.parquet"))
print("semua berkas:", semua, "byte | bulan=2024-09:", sep, "byte")

hasil = pq.read_table("/kerja/orders_part", filters=[("bulan", "=", "2024-09")])
print("baris September 2024:", hasil.num_rows)`,
          note: "Ada 22 folder, dari <code>bulan=2024-01</code> sampai <code>bulan=2025-10</code>. Query September 2024 hanya membuka satu folder: 22.193 byte dari 505.808 byte (sekitar 4%), berisi 516 pesanan. Totalnya lebih besar dari satu berkas pesanan tanpa partisi di contoh sebelumnya (352.799 byte), karena 22 berkas masing-masing membawa metadatanya sendiri." },
        `<aside class="jebak"><p>Jangan membagi terlalu halus. Setiap berkas Parquet membawa keterangan tentang dirinya sendiri (metadata), jadi banyak berkas kecil memakan tempat lebih besar dan menambah operasi baca.</p></aside>`,
      ],
      cek: {
        q: "Laporan TokoKita hampir selalu meminta satu bulan. Berkas pesanan sebaiknya dibagi menurut apa?",
        opsi: [
          { t: "Bulan pesanan", benar: true, kenapa: "Saringan laporannya per bulan, jadi satu folder dibuka dan sisanya dilewati." },
          { t: "Nomor pesanan", kenapa: "Setiap nomor unik, jadi hasilnya satu folder per pesanan: ribuan berkas sangat kecil." },
          { t: "Status pesanan", kenapa: "Laporan per bulan tetap harus membuka semua folder status, lalu menyaring tanggalnya." },
        ],
      },
      latihan: ["cloud-01-11", "cloud-01-12"],
    },
  ],
  perintah: [
    { kelompok: "Partisi berkas dengan pyarrow", bentuk: "pq.write_to_dataset(tabel, folder, partition_cols=[kolom])", arti: "Menulis tabel ke folder per nilai kolom (kolom=nilai). Kolom yang nilainya hampir selalu unik menghasilkan banyak berkas kecil.", lain: true },
    { bentuk: "pq.read_table(folder, filters=[(kolom, \"=\", nilai)])", arti: "Membaca hanya folder partisi yang cocok. Saringan pada kolom lain tidak membuat folder dilewati.", lain: true },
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
    "Hybrid cloud menyambungkan server sendiri dengan public cloud; multicloud memakai lebih dari satu penyedia.",
    "Availability zone adalah pusat data terpisah dalam satu region. LRS, ZRS, GRS, dan GZRS menentukan di mana salinan disimpan, dan tidak melindungi dari penghapusan.",
    "Scale up mengganti mesin dengan yang lebih besar (VM restart), scale out menambah jumlahnya. Spot VM murah tetapi bisa diambil kembali.",
    "Baca tarif dari satuannya, tandai sumber daya dengan tag, dan pasang peringatan anggaran actual dan forecasted.",
    "Hemat dengan mematikan yang tidak dipakai, menyimpan sebagai Parquet, dan mempartisi menurut kolom yang sering disaring.",
  ],
  drills,
};
