// Bagian Fabric, dibuat dari bab persiapan ujian DP-700 yang faktanya diperiksa ke dokumentasi resmi pada 28 Des 2026. Daftar halaman resminya ada di sumber.
import { drills } from "./soal/fabric-01.js";

export default {
  id: "fabric-01",
  part: "fabric",
  title: "Mengenal Microsoft Fabric",
  topik: "Microsoft Fabric, SaaS, item, dan workload, Tenant, Microsoft Entra ID, dan tenant setting, Capacity, SKU, dan capacity unit (CU), Trial capacity, pay-as-you-go, reservation, dan jeda, Lisensi Fabric (Free), Power BI Pro, dan Premium Per User, Workspace, My workspace, folder, dan memilih capacity",
  lead: "Pesan Bayu masuk pukul delapan pagi: “Aksesmu ke Fabric sudah aktif. Selamat mencoba.” Kamu membukanya, dan layar penuh dengan nama yang belum pernah kamu dengar.",
  pembuka: `<p>Pesan Bayu masuk pukul delapan pagi: “Aksesmu ke Fabric sudah aktif. Selamat mencoba.” Kamu membukanya, dan layar penuh dengan nama yang belum pernah kamu dengar. Di hari yang sama Bu Ratna menitipkan satu permintaan: sebuah layar yang ia buka tiap pagi, berisi total pesanan yang sudah dibayar per kota.</p>
<p>Bab ini mengikuti minggu pertamamu mengejar permintaan itu. Setiap nama baru muncul saat kamu membutuhkannya: tempat menyimpan berkas kurir, alat yang mengatur urutan proses malam, sampai layar Bu Ratna sendiri. Di akhir bab, kamu mengikuti satu pesanan dari aplikasi sampai layar itu.</p>
<p>Jangan coba menghafal semuanya. Cukup ingat kejadiannya. Bab-bab sesudah ini akan memakai nama-nama yang sama berulang kali.</p>`,
  minutes: 85,
  goals: [
    "Menjelaskan apa itu Microsoft Fabric, dan siapa yang mengurus akun, pengaturan, dan lisensinya",
    "Menghitung jatah capacity, memilih cara membayarnya, dan menentukan lisensi yang dibutuhkan tiap orang",
    "Membuat workspace di capacity yang tepat dan memilih peran terkecil yang cukup",
    "Membaca dan menulis alamat berkas di OneLake",
    "Memilih tempat simpan: Lakehouse, Warehouse, SQL database, atau Eventhouse",
    "Memilih alat untuk memindahkan, mengolah, dan mengatur urutan kerja",
    "Menjelaskan kenapa angka di report belum berubah: Import mode, DirectQuery, atau Direct Lake",
    "Mengenali PySpark, Spark SQL, T-SQL, KQL, dan Power Query M dari bentuk kodenya",
  ],
  terms: [
    { term: "Microsoft Fabric", def: "Layanan data dari Microsoft yang menyatukan alat pemindah, penyimpanan, pengolah, dan pembuat laporan di satu tempat, dengan satu penyimpanan bersama." },
    { term: "SaaS", def: "Perangkat lunak yang dipakai sebagai layanan lewat browser. Server dan pembaruannya diurus penyedianya." },
    { term: "workspace", def: "Ruang kerja di Fabric tempat sebuah tim menyimpan dan mengerjakan item bersama. Setiap workspace ditempatkan di satu capacity." },
    { term: "OneLake", def: "Satu tempat penyimpanan data untuk seluruh perusahaan di Fabric. Ada tepat satu per tenant, dan semua mesin Fabric membaca dari sana." },
    { term: "Power BI", def: "Alat pembuat laporan milik Microsoft yang menjadi bagian dari Fabric." },
    { term: "item", def: "Apa pun yang kamu buat di dalam workspace, misalnya Lakehouse, Notebook, atau report." },
    { term: "workload", def: "Kelompok item untuk satu jenis pekerjaan, misalnya Data Factory untuk memindahkan data." },
    { term: "Real-Time Intelligence", def: "Workload untuk mengolah event yang terus mengalir. Isinya antara lain Eventstream, Eventhouse, Real-Time Dashboard, dan Activator." },
    { term: "tenant", def: "Wadah satu perusahaan di layanan cloud Microsoft, berisi akun, data, dan pengaturannya, terpisah dari perusahaan lain." },
    { term: "Microsoft Entra ID", def: "Layanan identitas Microsoft yang mencatat akun dan grup, dan memeriksa orang setiap kali masuk." },
    { term: "Fabric administrator", def: "Orang yang mengatur Fabric untuk seluruh tenant: menyalakan fitur, melihat pemakaian, dan membuat domain." },
    { term: "admin portal", def: "Halaman pengaturan Fabric untuk seluruh tenant. Pintunya sedang dipindahkan ke tab Govern di OneLake catalog." },
    { term: "tenant setting", def: "Satu saklar fitur di admin portal yang berlaku untuk seluruh tenant. Bisa dibatasi ke grup tertentu, dan sebagian bisa didelegasikan." },
    { term: "capacity", def: "Jatah tenaga komputer yang dibeli untuk Fabric dan dipakai bersama oleh semua workspace yang ditempatkan di sana." },
    { term: "capacity unit", def: "Satuan ukuran tenaga sebuah capacity. Capacity 4 CU yang menyala 24 jam memberi jatah 96 CU-jam." },
    { term: "SKU", def: "Kode ukuran yang dijual. Untuk Fabric, huruf F diikuti jumlah CU, misalnya F64 untuk 64 CU." },
    { term: "trial capacity", def: "Capacity Fabric gratis selama 60 hari untuk mencoba, bukan untuk pekerjaan produksi." },
    { term: "pay-as-you-go", def: "Cara bayar tanpa kontrak: ditagih per detik selama capacity menyala, dan bisa dijeda." },
    { term: "reservation", def: "Memesan sejumlah CU di muka untuk jangka panjang dengan harga lebih murah. Jatah yang tidak terpakai pada suatu jam hangus." },
    { term: "My workspace", def: "Ruang kerja pribadi yang otomatis dimiliki setiap pengguna Fabric dan tidak bisa dimasuki orang lain." },
    { term: "workspace role", def: "Tingkat hak seseorang atau sebuah grup di satu workspace: Viewer, Contributor, Member, atau Admin." },
    { term: "Viewer", def: "Peran workspace untuk melihat isi item dan membaca tabel lewat SQL, tanpa mengubah atau menjalankan apa pun." },
    { term: "Contributor", def: "Peran workspace untuk membuat, mengubah, menghapus, dan menjalankan item, tanpa hak mengatur orang." },
    { term: "Member", def: "Peran workspace dengan semua hak Contributor, ditambah boleh menambahkan orang dengan peran Member ke bawah." },
    { term: "Admin", def: "Peran workspace tertinggi: mengatur semua orang, mengubah pengaturan, dan menghapus workspace." },
    { term: "ABFS path", def: "Alamat lengkap berkas di OneLake yang dipakai kode: abfss://, nama workspace, @onelake.dfs.fabric.microsoft.com, nama dan jenis item, folder, lalu nama berkas." },
    { term: "OneLake file explorer", def: "Aplikasi Windows untuk membuka isi OneLake seperti folder biasa." },
    { term: "item Lakehouse", def: "Tempat simpan di Fabric untuk berkas apa adanya dan tabel Delta sekaligus, diolah dengan Spark. Setiap Lakehouse otomatis punya SQL analytics endpoint." },
    { term: "Apache Spark", def: "Mesin pengolah data yang membagi pekerjaan besar ke beberapa komputer sekaligus." },
    { term: "SQL analytics endpoint", def: "Pintu untuk membaca tabel Delta milik Lakehouse dan item lain dengan T-SQL. Dibuat otomatis, dan tidak bisa dipakai mengubah data." },
    { term: "T-SQL", def: "SQL versi Microsoft, dipakai di Warehouse, SQL analytics endpoint, dan SQL database." },
    { term: "Warehouse", def: "Tempat simpan untuk analisis yang dibaca dan ditulis dengan T-SQL. Beberapa tabel bisa berubah sebagai satu kesatuan." },
    { term: "SQL database", def: "Database di Fabric untuk aplikasi dengan banyak perubahan kecil. Isinya otomatis disalin ke OneLake untuk dianalisis." },
    { term: "Eventhouse", def: "Tempat simpan untuk data yang datang terus-menerus dan ditanya menurut waktu, misalnya klik dan angka sensor." },
    { term: "KQL", def: "Bahasa untuk bertanya pada data di Eventhouse. Langkahnya dirangkai dengan garis tegak." },
    { term: "KQL database", def: "Database di dalam Eventhouse tempat tabelnya berada, ditanya dengan KQL." },
    { term: "Notebook", def: "Halaman di browser berisi sel-sel kode dan catatan, dengan hasil di bawah tiap sel. Paling sering dipakai untuk kode Spark." },
    { term: "PySpark", def: "Cara memberi perintah ke Spark dengan bahasa Python." },
    { term: "Spark SQL", def: "SQL yang dijalankan oleh Spark, biasanya di dalam Notebook." },
    { term: "Spark job definition", def: "Item untuk menjalankan berkas kode Spark yang sudah jadi, tanpa halaman interaktif. Butuh minimal satu Lakehouse." },
    { term: "Environment", def: "Item yang menyimpan versi Spark, paket tambahan, dan ukuran komputer, supaya beberapa Notebook memakai susunan yang sama." },
    { term: "Dataflow Gen2", def: "Item untuk mengambil, merapikan, dan menyimpan data dengan mengklik di layar Power Query, tanpa menulis kode." },
    { term: "Power Query", def: "Layar pengolah data berbasis klik yang dipakai di Dataflow Gen2, Power BI, dan Excel." },
    { term: "Power Query M", def: "Bahasa yang mencatat langkah-langkah Power Query di balik layar. Diawali let dan diakhiri in." },
    { term: "KQL queryset", def: "Item untuk menulis, menjalankan, menyimpan, dan membagikan kueri KQL." },
    { term: "item Pipeline", def: "Item yang menjalankan beberapa langkah berurutan. Langkah berikutnya bisa dibuat menunggu langkah sebelumnya berhasil." },
    { term: "Copy job", def: "Item untuk menyalin data dari banyak sumber ke banyak tujuan tanpa membuat Pipeline. Bisa menyalin hanya yang berubah dan mengingat batas terakhirnya sendiri." },
    { term: "Apache Airflow job", def: "Item untuk menjalankan rangkaian kerja yang ditulis dalam Python, dengan server yang diurus Fabric." },
    { term: "Mirroring", def: "Fitur yang terus mengikuti perubahan di database luar dan menerapkannya di sebuah salinan di OneLake, hampir seketika." },
    { term: "mirrored database", def: "Item hasil Mirroring: salinan tabel dalam format Delta, lengkap dengan SQL analytics endpoint." },
    { term: "shortcut", def: "Penunjuk yang membuat data di tempat lain tampak seperti folder di item-mu, tanpa menyalin datanya." },
    { term: "Real-Time hub", def: "Satu halaman yang mendaftar semua data mengalir yang boleh kamu akses di tenant." },
    { term: "Eventstream", def: "Item untuk mengambil event dari sumbernya, mengubahnya di jalan, dan mengirimnya ke satu atau beberapa tujuan, tanpa kode." },
    { term: "Real-Time Dashboard", def: "Layar pemantauan yang kotak-kotaknya diisi kueri KQL dan bisa menyegarkan diri otomatis." },
    { term: "Activator", def: "Item yang memantau data terus-menerus lalu bertindak saat syaratnya terpenuhi, misalnya mengirim pesan Teams." },
    { term: "semantic model", def: "Satu tempat berisi tabel, hubungan antartabel, dan rumus ukuran yang dipakai bersama oleh banyak report." },
    { term: "report", def: "Satu atau beberapa halaman grafik dan tabel Power BI yang mengambil angkanya dari satu semantic model." },
    { term: "Import mode", def: "Semantic model menyimpan salinan data sendiri. Yang tampil adalah keadaan saat refresh terakhir." },
    { term: "DirectQuery", def: "Semantic model tidak menyimpan data dan bertanya ke sumber setiap kali grafik dibuka." },
    { term: "Direct Lake", def: "Semantic model memuat kolom langsung dari tabel Delta di OneLake ke memori, tanpa menyalin seluruh data lebih dulu. Butuh capacity Fabric." },
    { term: "Monitor hub", def: "Halaman daftar pekerjaan yang sedang dan sudah berjalan, lengkap dengan status berhasil atau gagal." },
    { term: "Capacity Metrics app", def: "Laporan pemakaian CU per workspace dan item, dipasang oleh pengurus capacity." },
    { term: "domain", def: "Pengelompokan workspace menurut bidang usaha, misalnya Keuangan. Tidak mengubah siapa yang boleh membuka isinya." },
  ],
  introduces: [],
  sections: [
    {
      title: "Layar pertama: tidak ada yang perlu dipasang",
      topik: "Microsoft Fabric, SaaS, item, dan workload",
      isi: [
        `<p>Kamu sudah menyisihkan setengah hari untuk memasang program. Ternyata tidak ada yang dipasang. Kamu membuka <code>app.fabric.microsoft.com</code> di browser, masuk dengan akun kantor, dan layarnya langsung siap dipakai.</p>
<p>Padahal permintaan Bu Ratna butuh banyak alat. Ini coretan di kertasmu:</p>
<div class="tw"><table class="t"><thead><tr><th>Yang harus dikerjakan</th><th>Alat yang dibutuhkan</th></tr></thead><tbody>
<tr><td>Mengambil pesanan dari database aplikasi dan berkas dari kurir</td><td>Alat pemindah data</td></tr>
<tr><td>Menyimpan semuanya di satu tempat</td><td>Penyimpanan yang besar</td></tr>
<tr><td>Membersihkan dan menggabungkannya</td><td>Mesin pengolah data</td></tr>
<tr><td>Mengulanginya setiap malam</td><td>Pengatur jadwal dan urutan</td></tr>
<tr><td>Menampilkan total per kota</td><td>Alat pembuat laporan</td></tr>
</tbody></table></div>
<p>Kalau kelimanya dibeli dari lima tempat, kamu mengurus lima akun, lima tagihan, dan empat sambungan antaralat yang bisa putus. <dfn>Microsoft Fabric</dfn> mengumpulkan kelimanya dalam satu layanan: satu alamat, satu akun, dan satu penyimpanan bersama.</p>
<p>Servernya juga bukan urusanmu. Microsoft yang menyalakan komputernya dan memperbarui programnya. Kamu tinggal memakainya lewat browser, seperti membuka email di web. Layanan jadi seperti ini disebut <dfn>SaaS</dfn> (<i>software as a service</i>, perangkat lunak yang dipakai sebagai layanan). Yang tetap jadi urusanmu: datanya benar atau tidak, dan siapa yang boleh melihatnya.</p>
<h3>Keliling layar sebentar</h3>
<p>Bayu duduk di sebelahmu dan menunjuknya satu per satu:</p>
<div class="tw"><table class="t"><thead><tr><th>Bagian layar</th><th>Isinya</th></tr></thead><tbody>
<tr><td>Panel kiri, <b>Home</b></td><td>Halaman depan: yang terakhir kamu buka, dan bahan belajar untuk pemula.</td></tr>
<tr><td>Panel kiri, <b>Workspaces</b></td><td>Daftar ruang kerja. Satu ruang tempat sebuah tim menyimpan pekerjaannya disebut <dfn>workspace</dfn>.</td></tr>
<tr><td>Panel kiri, <dfn>OneLake</dfn></td><td>Daftar data yang boleh kamu buka. OneLake sendiri adalah satu tempat penyimpanan yang dipakai bersama oleh semua alat di Fabric.</td></tr>
<tr><td>Panel kiri, <b>Monitor</b></td><td>Daftar pekerjaan yang sedang dan sudah berjalan, termasuk yang gagal.</td></tr>
<tr><td>Bar atas</td><td>Kotak pencarian, bantuan (tanda tanya), pemberitahuan, pengaturan (gambar roda gigi), dan foto akunmu.</td></tr>
<tr><td>Kiri bawah</td><td>Tombol pindah tampilan antara Fabric dan <dfn>Power BI</dfn>, alat pembuat laporan milik Microsoft yang sekarang menjadi bagian dari Fabric.</td></tr>
</tbody></table></div>
<h3>Semua yang kamu buat disebut item</h3>
<p>Tombol <b>New item</b> membuka puluhan pilihan. Apa pun yang kamu buat dari sana, entah tempat simpan, halaman kode, atau laporan, tersimpan sebagai satu <dfn>item</dfn> di dalam workspace. Supaya tidak bingung, item dikelompokkan menurut jenis pekerjaannya. Satu kelompok disebut <dfn>workload</dfn>:</p>
<div class="tw"><table class="t"><thead><tr><th>Workload</th><th>Pekerjaan yang diselesaikan</th><th>Contohnya di TokoKita</th></tr></thead><tbody>
<tr><td>Data Factory</td><td>Memindahkan data dan mengatur urutan kerja</td><td>Mengambil berkas kurir tiap malam</td></tr>
<tr><td>Data Engineering</td><td>Menyimpan dan mengolah data besar dengan kode</td><td>Membersihkan pesanan dan catatan klik</td></tr>
<tr><td>Data Warehouse</td><td>Menyimpan tabel rapi yang diolah dengan SQL</td><td>Tabel penjualan untuk Dimas</td></tr>
<tr><td>Databases</td><td>Menjalankan database untuk aplikasi</td><td>Aplikasi kecil pencatat barang retur</td></tr>
<tr><td><dfn>Real-Time Intelligence</dfn></td><td>Mengolah event yang terus mengalir</td><td>Klik “tambah ke keranjang” saat promo</td></tr>
<tr><td>Power BI</td><td>Membuat laporan dan grafik</td><td>Layar yang dibuka Bu Ratna tiap pagi</td></tr>
</tbody></table></div>
<p>Masih ada beberapa lagi: Data Science untuk membuat model prediksi, Industry Solutions untuk bidang usaha tertentu, dan Fabric IQ (preview per Desember 2026). <i>Preview</i> berarti fiturnya sudah boleh dicoba, tapi Microsoft belum menyatakannya selesai. Ketiganya tidak ada di daftar keterampilan DP-700, jadi cukup tahu namanya.</p>
<p>Tidak ada yang perlu dihafal dari tabel ini. Item-item di dalamnya akan muncul satu per satu, tepat saat kamu membutuhkannya.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Study guide DP-700 punya enam butir yang diawali kata <i>Choose</i>: pilih tempat simpan, pilih alat, pilih mesin. Jadi setiap bertemu nama baru di bab ini, ikat ke kata kerjanya: memindahkan (<i>copy</i>, <i>ingest</i>), menyimpan (<i>store</i>), mengubah (<i>transform</i>), mengatur urutan (<i>orchestrate</i>), atau menampilkan (<i>visualize</i>).</p></aside>
<details class="lanjut"><summary>Siapa saja dan data apa yang dipakai di bagian Fabric</summary>
<p>TokoKita di bagian ini menjual kopi, teh, dan bahan minuman. Datanya sengaja kecil supaya setiap angka bisa kamu hitung sendiri, jadi berbeda dengan database TokoKita yang kamu query di bab-bab SQL. Kode di bagian ini dibaca, bukan dijalankan di halaman, karena butuh Fabric.</p>
<ul><li><b>Bu Ratna</b>: pemilik toko, bertanya soal angka penjualan.</li><li><b>Dimas</b>: analis yang membuat laporan.</li><li><b>Sinta</b>: mengurus aplikasi toko dan databasenya.</li><li><b>Bayu</b>: admin Fabric di kantor.</li></ul>
<div class="tw"><table class="t"><tr><th>order_id</th><th>customer_id</th><th>order_date</th><th>status</th><th class="num">total_amount</th></tr>
<tr><td>1001</td><td>C01</td><td>2026-11-02</td><td>paid</td><td class="num">170.000</td></tr><tr><td>1002</td><td>C02</td><td>2026-11-02</td><td>paid</td><td class="num">30.000</td></tr><tr><td>1003</td><td>C01</td><td>2026-11-03</td><td>cancelled</td><td class="num">45.000</td></tr><tr><td>1004</td><td>C03</td><td>2026-11-03</td><td>paid</td><td class="num">255.000</td></tr><tr><td>1005</td><td>C02</td><td>2026-11-03</td><td>pending</td><td class="num">85.000</td></tr></table></div>
<p>Pelanggan: C01 Andi (Bandung), C02 Budi (Surabaya), C03 Citra (Medan). Produk: K01 Kopi Gayo 85.000, K02 Teh Melati 30.000, K03 Gula Aren 45.000.</p></details>`,
      ],
      cek: { q: "Sinta bertanya, “Server apa yang harus saya siapkan supaya tim bisa mulai memakai Fabric?” Apa jawabanmu?", opsi: [
        { t: "Dua server: satu untuk menyimpan data, satu lagi untuk menjalankan laporan supaya tidak saling mengganggu.", kenapa: "Itu cara lama, saat tiap alat dipasang sendiri. Fabric adalah SaaS, jadi penyimpanan dan laporannya sudah berjalan di komputer milik Microsoft." },
        { t: "Tidak ada. Cukup browser dan akun kantor, karena servernya diurus Microsoft.", benar: true, kenapa: "Betul. Pembaruan program dan perawatan servernya juga bukan urusan timmu. Yang kalian urus adalah data dan izinnya." },
        { t: "Satu komputer kantor yang menyala 24 jam, supaya proses malam tetap jalan saat semua orang pulang.", kenapa: "Masuk akal kalau prosesnya berjalan di kantor. Di Fabric, proses malam berjalan di komputer Microsoft, jadi laptopmu boleh mati." },
      ] },
      latihan: ["fabric-01-01"],
    },
    {
      title: "Dimas bisa membuat item, kamu ditolak",
      topik: "Tenant, Microsoft Entra ID, dan tenant setting",
      isi: [
        `<p>Dimas menunjukkan caranya: klik <b>New item</b>, pilih satu, beri nama. Di layarnya langsung jadi. Kamu mengikuti langkah yang persis sama dan ditolak. Akun kalian sama-sama akun kantor. Apa bedanya?</p>
<p>Bayu membuka halaman pengaturannya dan menemukan dua baris ini:</p>
<div class="tw"><table class="t"><thead><tr><th>Yang tercatat</th><th>Isinya</th></tr></thead><tbody>
<tr><td>Siapa yang boleh membuat item Fabric</td><td>Hanya anggota grup Tim Data</td></tr>
<tr><td>Anggota grup Tim Data</td><td>Dimas, Sinta</td></tr>
</tbody></table></div>
<p>Kamu baru masuk hari ini, jadi namamu belum ada di grup itu. Bayu menambahkanmu, dan masalahnya selesai. Kejadian sekecil ini sudah melibatkan lima hal yang selalu ada di belakang layar Fabric.</p>
<h3>Lima nama di balik penolakan tadi</h3>
<ul>
<li>Semua akun, data, dan pengaturan Fabric milik TokoKita berada dalam satu wadah perusahaan, terpisah dari perusahaan lain. Wadah itu disebut <dfn>tenant</dfn>.</li>
<li>Siapa saja yang punya akun, dan grup apa saja yang diikutinya, dicatat di <dfn>Microsoft Entra ID</dfn>, layanan identitas milik Microsoft. Layanan inilah yang memeriksa akunmu setiap kali kamu masuk. Kantor yang sudah memakai Microsoft 365 atau Azure otomatis sudah punya.</li>
<li>Orang yang mengatur Fabric untuk seluruh tenant disebut <dfn>Fabric administrator</dfn>. Di TokoKita, itu Bayu.</li>
<li>Halaman tempat Bayu mengaturnya disebut <dfn>admin portal</dfn>.</li>
<li>Satu saklar di halaman itu disebut <dfn>tenant setting</dfn>, karena berlaku untuk seluruh tenant. Yang tadi menolakmu bernama <i>Users can create Fabric items</i>.</li>
</ul>
<p>Pintu masuk ke halaman itu sedang dipindahkan. Per Desember 2026, sebagian wilayah sudah memakai <b>OneLake catalog</b>, halaman yang mendaftar semua data dan item di tenant, lewat tab <b>Govern</b>. Wilayah yang belum mendapatkannya masih memakai <b>Settings</b> (gambar roda gigi), lalu <b>Admin portal</b>.</p>
<h3>Satu saklar, lima posisi</h3>
<p>Tenant setting tidak cuma nyala atau mati. Untuk pengaturan yang bisa dibatasi ke grup, posisinya ada lima:</p>
<div class="tw"><table class="t"><thead><tr><th>Posisi</th><th>Akibatnya kalau dipakai Bayu</th></tr></thead><tbody>
<tr><td>Mati untuk semua orang</td><td>Tidak ada yang bisa membuat item Fabric.</td></tr>
<tr><td>Nyala untuk semua orang</td><td>Staf gudang pun bisa membuat item.</td></tr>
<tr><td>Nyala untuk semua orang, kecuali grup tertentu</td><td>Semua pegawai bisa, kecuali grup Magang.</td></tr>
<tr><td>Nyala untuk grup tertentu saja</td><td>Hanya grup Tim Data yang bisa. Ini posisi yang dipakai Bayu sekarang.</td></tr>
<tr><td>Nyala untuk grup tertentu, kecuali grup lain</td><td>Grup Tim Data bisa. Orang yang juga anggota grup Magang tetap tidak bisa, karena aturan yang lebih ketat menang.</td></tr>
</tbody></table></div>
<p>Setelah Bayu mengubah sebuah tenant setting, tunggu sampai 15 menit. Perubahannya tidak selalu berlaku seketika untuk semua orang.</p>
<p>Di perusahaan besar, Bayu juga tidak harus memutuskan semuanya sendiri. Wewenang atas sebagian setting bisa dititipkan ke pengurus bagian yang lebih kecil, supaya bagian itu boleh punya aturan berbeda. Dokumentasi menyebutnya <i>delegate</i>, mendelegasikan.</p>
<h3>Siapa mengurus apa</h3>
<div class="tw"><table class="t"><thead><tr><th>Peran</th><th>Yang bisa dilakukan</th></tr></thead><tbody>
<tr><td>Fabric administrator, atau Power Platform administrator</td><td>Menyalakan dan mematikan fitur Fabric, melihat laporan pemakaian, dan meninjau catatan aktivitas. Tidak mengurus lisensi, yaitu hak pakai per orang.</td></tr>
<tr><td>Billing administrator</td><td>Membeli lisensi dan mengelola langganan.</td></tr>
<tr><td>License administrator</td><td>Memberikan lisensi ke pengguna dan mencabutnya.</td></tr>
<tr><td>User administrator</td><td>Membuat akun dan grup, serta mengatur ulang kata sandi.</td></tr>
<tr><td>Global administrator</td><td>Semua hal di atas, untuk seluruh layanan Microsoft di perusahaan.</td></tr>
</tbody></table></div>
<p>Peran-peran ini diberikan lewat pusat admin Microsoft 365 atau lewat PowerShell, alat perintah teks milik Microsoft.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira data sudah aman karena sebuah tenant setting dimatikan. Tenant setting hanya menentukan fitur apa yang boleh dipakai. Siapa yang boleh membaca datanya tetap diatur lewat izin pada data itu sendiri.</p></aside>`,
      ],
      cek: { q: "Bayu ingin hanya Tim Data yang bisa membuat item Fabric. Dua anak magang juga anggota Tim Data, tapi mereka belum boleh. Posisi mana yang ia pilih?", opsi: [
        { t: "Nyala untuk grup Tim Data, kecuali grup Magang.", benar: true, kenapa: "Betul. Anak magang ada di dua grup sekaligus, dan aturan yang lebih ketat menang." },
        { t: "Nyala untuk semua orang di tenant, kecuali grup Magang.", kenapa: "Anak magangnya memang tertahan, tapi semua pegawai di luar Tim Data jadi ikut bisa membuat item." },
        { t: "Mati untuk semua orang, lalu Dimas yang membuatkan item kalau ada yang minta.", kenapa: "Dimas juga kehilangan izinnya, karena posisi ini berlaku untuk semua orang tanpa kecuali." },
      ] },
      latihan: ["fabric-01-02"],
    },
    {
      title: "Laporan Dimas melambat gara-gara percobaanmu",
      topik: "Capacity, SKU, dan capacity unit (CU)",
      isi: [
        `<p>Siang ini kamu mencoba mengolah jutaan baris klik. Setengah jam kemudian Dimas bertanya kenapa laporannya lambat. Kamu tidak menyentuh laporannya sama sekali.</p>
<p>Penyebabnya, kalian memakai tenaga dari sumber yang sama. Mengolah data, menjalankan kueri, dan membuka laporan semuanya butuh komputer yang bekerja. Di Fabric, tenaga komputer itu dibeli sebagai satu jatah untuk dipakai bersama. Jatah itu disebut <dfn>capacity</dfn>, dan ukurannya dihitung dalam <dfn>capacity unit</dfn>, disingkat CU. Makin banyak CU, makin banyak pekerjaan yang tertampung.</p>
<h3>Hitung jatah sehari</h3>
<p>Capacity TokoKita punya 4 CU. Dalam sehari jatahnya 4 × 24 jam = 96 <i>CU-jam</i>. Dokumentasi Microsoft mengibaratkan CU sebagai kecepatan, dan CU-jam sebagai bahan bakar yang terpakai. Hari ini bahan bakarnya habis untuk apa saja?</p>
<div class="tw"><table class="t"><thead><tr><th>Pekerjaan</th><th>Pemakaian sehari</th></tr></thead><tbody>
<tr><td>Pengolahan data tiap malam</td><td>12 CU-jam</td></tr>
<tr><td>Laporan yang dibuka tim sepanjang hari</td><td>20 CU-jam</td></tr>
<tr><td>Percobaanmu dengan data klik</td><td>40 CU-jam</td></tr>
</tbody></table></div>
<p>Totalnya 72 dari 96 CU-jam, atau 75%. Sekarang Dimas mau menambah pekerjaan yang butuh 30 CU-jam sehari. Masih muat?</p>
<details><summary>Lihat hitungannya</summary><p>72 + 30 = 102 CU-jam, sedangkan jatahnya 96. Tidak muat. Pilihannya: pindahkan percobaanmu ke capacity lain, kurangi pemakaiannya, atau naikkan ukurannya menjadi 8 CU, yang memberi 192 CU-jam sehari.</p></details>
<p>Fabric menghitung pemakaian per 30 detik. Kelebihan sesaat tidak langsung jadi masalah, karena Fabric meminjam dulu jatah waktu berikutnya. Contohnya F4, yang jatahnya 4 CU-jam setiap jam. Kalau kelebihannya 1 CU-jam, berarti kamu meminjam jatah seperempat jam, atau 15 menit ke depan. Akibatnya tergantung seberapa jauh pinjamannya:</p>
<ul>
<li><b>Sampai 10 menit ke depan:</b> tidak terasa apa-apa.</li>
<li><b>Lebih dari 10 menit:</b> permintaan baru dari orang, misalnya membuka laporan, ditunda 20 detik.</li>
<li><b>Lebih dari 60 menit:</b> permintaan baru dari orang ditolak. Pekerjaan latar belakang, misalnya yang jalan menurut jadwal, masih bisa mulai.</li>
<li><b>Lebih dari 24 jam:</b> semua permintaan baru ditolak, termasuk yang terjadwal, sampai pinjamannya lunas.</li>
</ul>
<h3>Ukuran yang bisa dibeli</h3>
<p>Capacity dijual dalam ukuran baku. Kode ukurannya disebut <dfn>SKU</dfn> (<i>stock keeping unit</i>, kode barang yang dijual). Untuk Fabric, kodenya huruf F diikuti jumlah CU. Jadi F4 berarti 4 CU, dan tiap ukuran dua kali lipat ukuran sebelumnya.</p>
<div class="tw"><table class="t"><thead><tr><th>SKU</th><th>CU</th><th>Jatah per 30 detik</th><th>Setara SKU P lama</th></tr></thead><tbody>
<tr><td>F2</td><td>2</td><td>60 CU-detik</td><td>tidak ada</td></tr>
<tr><td>F4</td><td>4</td><td>120 CU-detik</td><td>tidak ada</td></tr>
<tr><td>F8</td><td>8</td><td>240 CU-detik</td><td>tidak ada</td></tr>
<tr><td>F16</td><td>16</td><td>480 CU-detik</td><td>tidak ada</td></tr>
<tr><td>F32</td><td>32</td><td>960 CU-detik</td><td>tidak ada</td></tr>
<tr><td>F64</td><td>64</td><td>1.920 CU-detik</td><td>P1</td></tr>
<tr><td>F128</td><td>128</td><td>3.840 CU-detik</td><td>P2</td></tr>
<tr><td>F256</td><td>256</td><td>7.680 CU-detik</td><td>P3</td></tr>
<tr><td>F512</td><td>512</td><td>15.360 CU-detik</td><td>P4</td></tr>
<tr><td>F1024</td><td>1.024</td><td>30.720 CU-detik</td><td>P5</td></tr>
<tr><td>F2048</td><td>2.048</td><td>61.440 CU-detik</td><td>tidak ada</td></tr>
<tr><td>F4096</td><td>4.096</td><td>122.880 CU-detik</td><td>tidak ada</td></tr>
<tr><td>F8192</td><td>8.192</td><td>245.760 CU-detik</td><td>tidak ada</td></tr>
</tbody></table></div>
<p>Kolom ketiga tinggal CU dikali 30 detik. SKU P di kolom terakhir adalah ukuran Power BI Premium, produk lama yang sedang dipensiunkan. Kamu masih akan menemukannya di dokumentasi.</p>
<h3>Yang perlu kamu tahu saat memilih</h3>
<ul>
<li>Satu tenant boleh punya beberapa capacity. TokoKita bisa memakai satu untuk percobaan dan satu untuk laporan Bu Ratna, supaya keduanya tidak berebut.</li>
<li>Setiap workspace ditempatkan di satu capacity, dan semua pekerjaan di dalamnya memakai jatah capacity itu.</li>
<li>Tiap capacity punya <i>capacity administrator</i>, orang yang menempatkan workspace di sana dan mengatur siapa yang boleh memakainya.</li>
<li>SKU F dibeli di portal Azure. Ukurannya bisa dinaikkan atau diturunkan kapan saja oleh capacity administrator yang juga punya izin di Azure.</li>
<li>Ruang simpan di OneLake ditagih terpisah, per GB per bulan, di luar CU.</li>
</ul>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira tiap workspace punya jatah CU sendiri. Semua workspace di capacity yang sama berbagi satu jatah, jadi satu pekerjaan berat bisa terasa oleh semua orang.</p></aside>`,
      ],
      cek: { q: "Percobaan tim data sering memperlambat laporan Bu Ratna. Keduanya ada di workspace berbeda, tapi di capacity yang sama. Mana yang menyelesaikan masalahnya?", opsi: [
        { t: "Buat workspace ketiga khusus percobaan, tetap di capacity yang sama, supaya bebannya terpisah.", kenapa: "Workspace memisahkan isi dan izin, bukan tenaga. Selama capacity-nya sama, jatahnya tetap diperebutkan." },
        { t: "Hapus berkas lama yang tidak dipakai, supaya penyimpanannya lega dan laporannya kembali cepat.", kenapa: "Ruang simpan ditagih terpisah dan tidak mengembalikan CU. Laporannya tetap lambat." },
        { t: "Tempatkan workspace percobaan di capacity lain, supaya jatah CU-nya terpisah.", benar: true, kenapa: "Betul. Beban yang berlebihan di satu capacity tidak memakan jatah capacity lain." },
      ] },
      latihan: ["fabric-01-03"],
    },
    {
      title: "Anggaran belum turun. Bisa coba dulu?",
      topik: "Trial capacity, pay-as-you-go, reservation, dan jeda",
      isi: [
        `<p>Bu Ratna suka idenya, tapi belum mau mengeluarkan uang. “Tunjukkan dulu hasilnya, baru kita bicara biaya.” Untungnya, Fabric punya masa coba gratis.</p>
<p>Kamu mengklik foto akunmu di kanan atas, memilih <b>Start trial</b>, memilih <i>region</i> (wilayah pusat data tempat datamu disimpan), lalu <b>Activate</b>. Beberapa saat kemudian kamu punya satu capacity gratis untuk 60 hari, dan otomatis menjadi capacity administrator-nya. Inilah <dfn>trial capacity</dfn>.</p>
<p>Kamu memulainya tanggal 2 November 2026. Kapan paling lambat harus ada keputusan?</p>
<details><summary>Lihat hitungannya</summary><p>60 hari setelah 2 November jatuh pada 1 Januari 2027. Sesudah itu isinya masih disimpan 14 hari lagi, sampai 15 Januari. Kalau dalam 14 hari itu workspace-nya dipindahkan ke capacity berbayar, pekerjaanmu bisa dilanjutkan. Lewat dari itu, item selain Power BI bisa dihapus.</p></details>
<div class="tw"><table class="t"><thead><tr><th>Soal trial</th><th>Rinciannya</th></tr></thead><tbody>
<tr><td>Ukuran</td><td>Halaman trial menyebut 4 CU atau 64 CU, tergantung yang kamu dapat. Halaman lisensi hanya menyebut 64 CU. Jadi lihat ukuran sebenarnya di pengaturan capacity-mu. Yang mendapat 4 CU mungkin bisa menaikkannya ke 64, tanpa tambahan hari.</td></tr>
<tr><td>Ruang simpan</td><td>Sampai 1 TB di OneLake.</td></tr>
<tr><td>Syarat memulai</td><td>Akunmu punya lisensi Fabric, minimal yang gratis, dan Bayu tidak mematikan tenant setting <i>Users can try Microsoft Fabric paid features</i>.</td></tr>
<tr><td>Yang tidak disertakan</td><td>Copilot (asisten AI milik Microsoft), fitur AI lain, dan beberapa fitur jaringan privat (sambungan tertutup yang tidak lewat internet umum). Database aplikasi di dalamnya juga dibatasi tiga buah.</td></tr>
<tr><td>Yang tidak dijamin</td><td>Microsoft bisa menolak permintaan trial, misalnya untuk tenant yang baru dibuat. Perpanjangan harus diminta ke bagian penjualan Microsoft. Trial juga tidak dimaksudkan untuk pekerjaan produksi, yaitu yang dipakai sungguhan setiap hari.</td></tr>
<tr><td>Setelah habis</td><td>Item Power BI tetap ada. Item lainnya tidak bisa dibuka, dan bisa dihapus setelah 14 hari kalau workspace-nya tidak dipindahkan ke capacity berbayar.</td></tr>
</tbody></table></div>
<p>Permintaan trial-mu ditolak, padahal kamu butuh tempat latihan untuk ujian? Dokumentasinya menyarankan akun gratis Azure (atau Azure for Students untuk pelajar), lalu capacity F kecil yang dijeda setiap selesai belajar.</p>
<h3>Setelah masa coba: dua cara bayar</h3>
<p>Bu Ratna akhirnya setuju. Sekarang pertanyaannya, capacity-nya menyala terus atau tidak?</p>
<ul>
<li><dfn>pay-as-you-go</dfn>: bayar selama capacity menyala, dihitung per detik dengan minimum satu menit. Tidak ada kontrak. Kalau sedang tidak dipakai, capacity bisa dijeda (<i>pause</i>) lalu dinyalakan lagi (<i>resume</i>) di portal Azure.</li>
<li><dfn>reservation</dfn>: kamu memesan sejumlah CU di muka untuk jangka panjang, mulai dari satu tahun, dan mendapat harga lebih murah. Jatah yang tidak terpakai pada suatu jam hangus. Tidak bisa ditabung untuk jam berikutnya.</li>
</ul>
<p>Capacity percobaan TokoKita berukuran F4 dan hanya dipakai pada hari kerja, pukul 08.00–18.00. Bandingkan pemakaiannya dalam satu bulan:</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Menyala terus</th><th>Dijeda di luar jam kerja</th></tr></thead><tbody>
<tr><td>Jam menyala</td><td>24 jam × 30 hari = 720 jam</td><td>10 jam × 22 hari = 220 jam</td></tr>
<tr><td>CU-jam yang ditagih</td><td>720 × 4 = 2.880</td><td>220 × 4 = 880</td></tr>
</tbody></table></div>
<p>Dengan dijeda, CU-jam yang ditagih tidak sampai sepertiganya. Capacity untuk laporan Bu Ratna lain cerita. Ia harus menyala siang dan malam sepanjang tahun, jadi reservation lebih masuk akal di sana.</p>
<p>Ada juga pilihan baru bernama F0 (preview per Desember 2026). Ukurannya nol CU, jadi tidak ada jatah yang dibayar di muka. Yang ditagih hanya tenaga yang benar-benar dipakai, dan kamu boleh pindah ke SKU biasa kapan saja.</p>
<h3>Kalau kebutuhannya begini, pilih itu</h3>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pilihan</th></tr></thead><tbody>
<tr><td>Mau menilai Fabric, belum ada anggaran</td><td>Trial capacity</td></tr>
<tr><td>Pekerjaannya jarang dan waktunya tidak menentu</td><td>F0 (preview), atau SKU F kecil yang dijeda saat menganggur</td></tr>
<tr><td>Percobaan yang hanya berjalan di jam kerja</td><td>Pay-as-you-go, dijeda malam dan akhir pekan</td></tr>
<tr><td>Dipakai siang malam sepanjang tahun</td><td>Reservation</td></tr>
<tr><td>Pemakaian tetap yang kadang melonjak</td><td>Reservation untuk bagian yang tetap, pay-as-you-go untuk lonjakannya</td></tr>
</tbody></table></div>
<aside class="jebak"><p><b>Yang sering salah.</b> Menjeda capacity yang masih dipakai orang lain. Selama dijeda, isi semua workspace di capacity itu tidak bisa dibuka. Ruang simpannya juga tetap ditagih, dan kelebihan pemakaian yang belum lunas langsung masuk tagihan.</p></aside>`,
      ],
      cek: { q: "Capacity percobaan hanya dipakai Senin sampai Jumat, pukul 08.00–18.00. Bu Ratna minta tagihannya sekecil mungkin, tapi isinya tidak boleh hilang. Apa yang kamu pilih?", opsi: [
        { t: "Reservation satu tahun, karena harga per CU-nya lebih murah daripada pay-as-you-go.", kenapa: "Per CU memang lebih murah, tapi kamu membayar 24 jam sehari. Jatah malam dan akhir pekan hangus begitu saja." },
        { t: "Pay-as-you-go, dan capacity-nya dijeda di luar jam kerja.", benar: true, kenapa: "Betul. Tenaga olahnya hanya ditagih selama menyala, dan isi workspace tetap tersimpan." },
        { t: "Pay-as-you-go, dan workspace-nya dihapus tiap sore lalu dibuat lagi tiap pagi.", kenapa: "Yang ditagih itu capacity yang menyala, bukan workspace. Tagihannya tetap jalan, dan isi workspace malah ikut terhapus." },
      ] },
      latihan: ["fabric-01-04"],
    },
    {
      title: "Laporannya sudah jadi, Bu Ratna tidak bisa membukanya",
      topik: "Lisensi Fabric (Free), Power BI Pro, dan Premium Per User",
      isi: [
        `<p>Laporan percobaan pertama selesai, disimpan di workspace yang memakai capacity F4. Dimas membuka tautannya: tampil. Bu Ratna membuka tautan yang sama dan malah diminta menaikkan lisensi. Padahal capacity-nya sudah dibayar. Apa yang kurang?</p>
<p>Ada dua hal yang dibayar terpisah. Capacity membayar <b>tenaganya</b>. Lisensi membayar <b>hak orangnya</b>. Seperti di gedung kantor: listriknya sudah lunas, tapi tiap orang tetap butuh kartu masuk. Bu Ratna belum punya kartu yang cocok.</p>
<h3>Tiga lisensi per orang</h3>
<div class="tw"><table class="t"><thead><tr><th>Lisensi</th><th>Yang bisa dilakukan</th><th>Yang tidak bisa</th></tr></thead><tbody>
<tr><td><b>Fabric (Free)</b>. Gratis, dan otomatis didapat saat pertama kali masuk ke Fabric.</td><td>Membuat dan membagikan item Fabric selain Power BI, di workspace yang memakai capacity F atau trial.</td><td>Membuat laporan Power BI di workspace tim. Melihat laporan orang lain juga belum bisa kalau capacity-nya kecil.</td></tr>
<tr><td><b>Power BI Pro</b></td><td>Semua yang di atas, ditambah membuat, membagikan, dan melihat laporan Power BI bersama tim.</td><td>Memberi tenaga olah. Item Fabric tetap butuh capacity.</td></tr>
<tr><td><b>Power BI Premium Per User</b> (PPU)</td><td>Semua hak Pro, ditambah sebagian besar fitur Power BI Premium untuk orang itu.</td><td>Memberi capacity Fabric. Dengan PPU saja kamu belum bisa membuat tempat simpan atau halaman kode di Fabric.</td></tr>
</tbody></table></div>
<h3>Angka yang perlu diingat: F64</h3>
<p>Orang yang <b>hanya melihat</b> laporan punya jalan khusus. Kalau workspace-nya memakai capacity F64 atau lebih besar, lisensi Free sudah cukup, asalkan di workspace itu ia diberi hak melihat saja. Di bawah F64, setiap orang yang melihat laporan harus punya Pro atau PPU. Trial capacity diperlakukan seperti F64 untuk urusan melihat ini.</p>
<div class="tw"><table class="t"><thead><tr><th>Orang</th><th>Yang dikerjakan</th><th>Di capacity F4</th><th>Di capacity F64</th></tr></thead><tbody>
<tr><td>Kamu</td><td>Membuat item pengolah data, bukan laporan</td><td>Free cukup</td><td>Free cukup</td></tr>
<tr><td>Dimas</td><td>Membuat dan membagikan laporan Power BI</td><td>Pro atau PPU</td><td>Pro atau PPU</td></tr>
<tr><td>Bu Ratna</td><td>Hanya melihat laporan</td><td>Pro atau PPU</td><td>Free cukup</td></tr>
</tbody></table></div>
<p>Di TokoKita yang hanya melihat laporan cuma tiga orang: Bu Ratna dan dua kepala bagian. Kamu bisa membeli tiga lisensi Pro, atau menaikkan capacity dari F4 ke F64. Pilihan kedua berarti membayar 64 ÷ 4 = 16 kali lebih banyak CU demi tiga orang. Jadi Bayu memilih tiga lisensi.</p>
<p>Di perusahaan yang pembaca laporannya ratusan orang, hitungannya bisa terbalik. Di sana, harga ratusan lisensi perlu dibandingkan dengan harga satu capacity F64.</p>
<h3>Rincian kecil yang sering terlewat</h3>
<ul>
<li>Perusahaan yang memakai Power BI di Fabric butuh paling sedikit satu lisensi Pro atau PPU, berapa pun besar capacity-nya.</li>
<li>PPU lebih hemat daripada capacity Premium kalau pemakainya kurang dari 250 orang. Ini soal fitur Power BI saja, bukan soal item Fabric lain.</li>
<li>Ada masa coba Power BI untuk perorangan. Selama masih berlaku, pemiliknya bisa melihat dan membuat laporan seperti pemegang Pro.</li>
<li>Lisensi diberikan oleh license administrator, bukan oleh Fabric administrator.</li>
</ul>
<aside class="soal"><p><b>Di soal ujian.</b> Kalau soal bicara tentang siapa yang bisa melihat laporan, cari dua hal: ukuran SKU-nya, dan apakah orang itu hanya melihat. F32 dengan lisensi Free belum cukup. F64 ke atas dengan lisensi Free cukup, selama haknya memang hanya melihat.</p></aside>`,
      ],
      cek: { q: "Capacity TokoKita dinaikkan ke F32. Kepala gudang berlisensi Free dan hanya ingin melihat laporan stok di capacity itu. Bisakah?", opsi: [
        { t: "Bisa, karena ia hanya melihat dan tidak mengubah apa pun di laporan itu.", kenapa: "Hanya melihat baru separuh syaratnya. Lisensi Free baru cukup kalau capacity-nya F64 ke atas, atau trial." },
        { t: "Bisa, asalkan Dimas yang punya lisensi Pro membagikan tautan laporannya lebih dulu.", kenapa: "Lisensi Pro milik Dimas berlaku untuk Dimas saja. Setiap orang yang melihat butuh haknya sendiri." },
        { t: "Belum bisa. F32 masih di bawah F64, jadi ia butuh lisensi Pro atau PPU.", benar: true, kenapa: "Betul. Pilihan lainnya menaikkan capacity ke F64, tapi untuk satu orang itu terlalu mahal." },
      ] },
      latihan: ["fabric-01-05"],
    },
    {
      title: "Sudah kerja dua jam, tapi Dimas tidak bisa melihatnya",
      topik: "Workspace, My workspace, folder, dan memilih capacity",
      isi: [
        `<p>Dua jam kamu menyusun item percobaan. Kamu memanggil Dimas, “Coba lihat hasilnya.” Dimas mencari di semua workspace yang ia punya. Tidak ada apa-apa.</p>
<p>Hasil kerjamu tidak hilang. Hanya saja, sejak pagi kamu belum membuka workspace mana pun, dan Fabric menaruh item baru di workspace yang sedang aktif. Kalau belum ada yang dibuka, yang aktif adalah <dfn>My workspace</dfn>, ruang pribadi yang otomatis dimiliki setiap pengguna. Dimas tidak bisa masuk ke ruang pribadimu, sama seperti kamu tidak bisa masuk ke miliknya.</p>
<p>My workspace cocok untuk corat-coret sendiri. Begitu ada orang kedua yang ikut mengerjakan, pakai workspace tim.</p>
<h3>Membuat workspace pertama untuk tim</h3>
<ol>
<li>Di panel kiri pilih <b>Workspaces</b>, lalu <b>New workspace</b> di bagian bawah.</li>
<li>Isi namanya, misalnya <code>TokoKita-Dev</code>. Nama wajib diisi dan harus unik di seluruh perusahaan. Deskripsi boleh kosong.</li>
<li>Buka bagian <b>Advanced</b>. Di <b>Workspace type</b>, pilih <b>Fabric</b> atau <b>Fabric Trial</b>, lalu tentukan capacity-nya.</li>
<li>Pilih <b>Apply</b>. Setelah itu buka workspace-nya, baru klik <b>New item</b>.</li>
</ol>
<p>Langkah ketiga paling sering terlewat. Kalau dibiarkan, workspace biasanya ditempatkan di <i>shared capacity</i>, tenaga bersama yang disediakan Microsoft untuk Power BI. Laporan bisa dibuat di sana, tapi item Fabric lainnya butuh capacity F atau trial.</p>
<p>Salah pilih? Tidak perlu mulai dari nol. Buka <b>Workspace settings</b>, pilih <b>Workspace type</b>, lalu <b>Edit</b>. Yang boleh melakukannya adalah admin workspace itu dan orang yang mengurus capacity tujuannya. Tapi hati-hati kalau capacity barunya ada di region lain: item Fabric di dalam workspace harus dihapus dulu sebelum bisa pindah.</p>
<h3>Isi workspace mulai berantakan</h3>
<p>Setelah seminggu, workspace itu berisi 40 item bercampur. Kamu bisa merapikannya dengan folder, misalnya <code>01 Ambil</code>, <code>02 Bersihkan</code>, dan <code>03 Laporan</code>.</p>
<div class="tw"><table class="t"><thead><tr><th>Soal folder</th><th>Aturannya</th></tr></thead><tbody>
<tr><td>Kedalaman</td><td>Folder di dalam folder boleh sampai 10 tingkat.</td></tr>
<tr><td>Nama</td><td>Paling panjang 255 karakter.</td></tr>
<tr><td>Izin</td><td>Mengikuti workspace. Folder hanya untuk merapikan, bukan untuk menyembunyikan item dari orang tertentu.</td></tr>
<tr><td>Menghapus</td><td>Hanya folder kosong yang bisa dihapus.</td></tr>
<tr><td>Letak item baru</td><td>Item yang dibuat dari halaman depan masuk ke tingkat teratas workspace, bukan ke folder.</td></tr>
</tbody></table></div>
<h3>Batas dan cara menghapus</h3>
<ul>
<li>Satu workspace menampung paling banyak 1.000 item, dan satu orang bisa menjadi anggota paling banyak 1.000 workspace.</li>
<li>Menghapus workspace ikut menghapus semua isinya, untuk semua anggota. Letaknya di <b>Workspace settings</b>, <b>Other</b>, <b>Remove this workspace</b>.</li>
<li>Item yang terhapus bisa masuk keranjang sampah dulu (preview per Desember 2026). Lama simpannya antara 3 dan 90 hari, sesuai pengaturan admin, dan belum semua jenis item didukung.</li>
</ul>
<aside class="jebak"><p><b>Yang sering salah.</b> Memakai folder untuk membatasi akses, misalnya folder <code>Rahasia</code>. Siapa pun yang boleh melihat isi workspace juga melihat isi folder itu. Data yang aksesnya berbeda butuh workspace yang berbeda.</p></aside>`,
      ],
      cek: { q: "Kamu sudah dua jam membuat item di My workspace, dan sekarang Dimas harus ikut mengerjakannya. Apa langkah yang tepat?", opsi: [
        { t: "Kirim tautan My workspace ke Dimas, lalu minta ia masuk dengan akun kantornya sendiri.", kenapa: "Tautannya terbuka di akun Dimas sebagai My workspace miliknya sendiri. Ruang pribadimu tetap tidak bisa ia masuki." },
        { t: "Minta Bayu menyalakan tenant setting, supaya semua orang bisa membuka My workspace orang lain.", kenapa: "Tenant setting mengatur fitur yang boleh dipakai, bukan membuka ruang pribadi seseorang." },
        { t: "Buat workspace tim di capacity yang ada, tambahkan Dimas, lalu lanjutkan pekerjaannya di sana.", benar: true, kenapa: "Betul. Workspace memang dibuat untuk bekerja bersama, dan capacity-nya kamu pilih saat membuatnya." },
      ] },
      latihan: ["fabric-01-06"],
    },
    {
      title: "Laporan stok hilang, dan tidak ada yang merasa menghapus",
      topik: "Peran workspace: Admin, Member, Contributor, Viewer",
      isi: [
        `<p>Senin pagi, kepala gudang tidak menemukan laporan stoknya. Setelah ditelusuri, seorang anak magang menekan <b>Delete</b>. Ia mengira laporan itu hanya hilang dari layarnya sendiri. Ia tidak ceroboh. Ia cuma punya hak yang tidak ia butuhkan.</p>
<p>Waktu workspace dibuat, semua orang ditambahkan dengan hak yang sama supaya cepat. Padahal kebutuhannya berbeda-beda. Coba tentukan sendiri siapa yang butuh menghapus item:</p>
<ul>
<li>Bu Ratna cuma melihat angka.</li>
<li>Kamu membuat dan memperbaiki item setiap hari.</li>
<li>Dimas juga membuat item, dan sering menambahkan rekan untuk ikut memeriksa laporan.</li>
<li>Bayu mengurus workspace-nya sendiri, termasuk mengeluarkan orang.</li>
</ul>
<p>Ada empat tingkat kebutuhan, dan Fabric menyediakan tepat empat tingkat hak. Hak seseorang di sebuah workspace disebut <dfn>workspace role</dfn>, atau peran workspace.</p>
<div class="tw"><table class="t"><thead><tr><th>Peran</th><th>Artinya dalam satu kalimat</th><th>Di TokoKita-Dev</th></tr></thead><tbody>
<tr><td><dfn>Viewer</dfn></td><td>Melihat isi item dan hasil kerjanya, tanpa bisa mengubah atau menjalankan apa pun.</td><td>Kepala gudang, anak magang</td></tr>
<tr><td><dfn>Contributor</dfn></td><td>Membuat, mengubah, menghapus, dan menjalankan item, tapi tidak mengatur orang.</td><td>Kamu</td></tr>
<tr><td><dfn>Member</dfn></td><td>Semua hak Contributor, ditambah boleh menambahkan orang dengan peran Member ke bawah.</td><td>Dimas</td></tr>
<tr><td><dfn>Admin</dfn></td><td>Semua hak, termasuk mengeluarkan orang, mengubah pengaturan, dan menghapus workspace.</td><td>Bayu</td></tr>
</tbody></table></div>
<h3>Siapa boleh apa</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang ingin dilakukan</th><th>Viewer</th><th>Contributor</th><th>Member</th><th>Admin</th></tr></thead><tbody>
<tr><td>Melihat isi item dan hasil prosesnya</td><td>Ya</td><td>Ya</td><td>Ya</td><td>Ya</td></tr>
<tr><td>Membaca tabel dengan SQL</td><td>Ya</td><td>Ya</td><td>Ya</td><td>Ya</td></tr>
<tr><td>Membaca tabel dan berkas langsung dari OneLake, misalnya lewat program</td><td>Tidak</td><td>Ya</td><td>Ya</td><td>Ya</td></tr>
<tr><td>Membuat, mengubah, dan menghapus item</td><td>Tidak</td><td>Ya</td><td>Ya</td><td>Ya</td></tr>
<tr><td>Menjalankan pekerjaan, membatalkannya, dan mengatur jadwalnya</td><td>Tidak</td><td>Ya</td><td>Ya</td><td>Ya</td></tr>
<tr><td>Menambahkan Member, Contributor, atau Viewer</td><td>Tidak</td><td>Tidak</td><td>Ya</td><td>Ya</td></tr>
<tr><td>Mengizinkan orang lain membagikan item lagi</td><td>Tidak</td><td>Tidak</td><td>Ya</td><td>Ya</td></tr>
<tr><td>Mengangkat Admin baru dan mengeluarkan orang</td><td>Tidak</td><td>Tidak</td><td>Tidak</td><td>Ya</td></tr>
<tr><td>Mengubah atau menghapus workspace</td><td>Tidak</td><td>Tidak</td><td>Tidak</td><td>Ya</td></tr>
</tbody></table></div>
<p>Baris kedua dan ketiga sering mengecoh. Viewer <b>tetap bisa membaca data</b> di tabel lewat SQL. Yang tidak bisa ia lakukan adalah membuka berkas dan tabelnya langsung di OneLake.</p>
<p>Peran bisa diberikan ke satu orang atau ke satu grup sekaligus. Kalau seseorang ada di dua grup dengan peran berbeda, yang berlaku adalah peran <b>tertinggi</b>. Anak magang yang juga anggota grup Tim Data dengan peran Contributor akan tetap bisa menghapus laporan, walaupun grup Magang hanya diberi Viewer.</p>
<h3>Kenapa TokoKita punya tiga workspace</h3>
<p>Kejadian laporan stok tadi punya pelajaran kedua. Percobaan dan laporan sungguhan seharusnya tidak berada di ruang yang sama. Jadi Bayu membuat tiga:</p>
<div class="tw"><table class="t"><thead><tr><th>Workspace</th><th>Gunanya</th><th>Peranmu</th><th>Peran Bu Ratna</th></tr></thead><tbody>
<tr><td>TokoKita-Dev</td><td>Tempat mencoba. Boleh salah, boleh berantakan.</td><td>Contributor</td><td>tidak ditambahkan</td></tr>
<tr><td>TokoKita-Test</td><td>Tempat memeriksa hasil jadi dengan data yang mirip aslinya.</td><td>Contributor</td><td>tidak ditambahkan</td></tr>
<tr><td>TokoKita-Prod</td><td>Yang dipakai sungguhan setiap hari.</td><td>Viewer</td><td>Viewer</td></tr>
</tbody></table></div>
<p>Dev singkatan dari <i>development</i> (pengembangan), Test untuk pengujian, dan Prod dari <i>production</i> (dipakai sungguhan). Dengan pembagian ini, salah hapus di Dev tidak terasa oleh Bu Ratna. Tiap workspace juga bisa ditempatkan di capacity yang berbeda, jadi percobaanmu tidak memperlambat laporannya.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Kalau soal minta hak yang paling kecil tapi cukup, cari kata kerjanya. Hanya melihat atau membaca lewat SQL: Viewer. Membuat dan menjalankan item: Contributor. Menambahkan rekan: Member. Mengeluarkan orang atau menghapus workspace: Admin.</p></aside>`,
      ],
      cek: { q: "Anak magang sekarang harus ikut membuat dan menjalankan item di TokoKita-Dev, tapi tidak boleh menambahkan orang. Peran terkecil mana yang cukup?", opsi: [
        { t: "Viewer", kenapa: "Viewer bisa membuka item dan melihat hasilnya, tapi tidak bisa membuat atau menjalankannya." },
        { t: "Contributor", benar: true, kenapa: "Betul. Ia bisa membuat, mengubah, dan menjalankan item, tanpa hak mengatur orang." },
        { t: "Member", kenapa: "Semua pekerjaannya memang bisa dilakukan, tapi Member juga boleh menambahkan orang. Itu yang justru dilarang." },
        { t: "Admin", kenapa: "Terlalu besar. Admin bahkan bisa mengeluarkan orang dan menghapus seluruh workspace." },
      ] },
      latihan: ["fabric-01-07"],
    },
    {
      title: "Satu pesanan batal, tapi gudang tetap membungkusnya",
      topik: "OneLake: satu salinan data untuk banyak mesin",
      isi: [
        `<p>Pesanan 1003 dibatalkan tanggal 3 November pukul 15.00. Besok paginya, gudang tetap membungkus gula arennya. Kepala gudang tidak salah baca. Datanya memang masih bilang begitu.</p>
<p>Dulu, setiap tim menyimpan salinan pesanan di tempatnya sendiri, dan jam mengambilnya berbeda-beda:</p>
<div class="tw"><table class="t"><thead><tr><th>Tim</th><th>Salinan diambil</th><th>Status 1003 di salinannya</th></tr></thead><tbody>
<tr><td>Analis</td><td>4 November, 01.00</td><td>cancelled</td></tr>
<tr><td>Pemasaran</td><td>3 November, 18.00</td><td>cancelled</td></tr>
<tr><td>Gudang</td><td>3 November, 12.00</td><td>pending</td></tr>
<tr><td>Keuangan</td><td>3 November, 09.00</td><td>pending</td></tr>
</tbody></table></div>
<p>Dari empat salinan, dua sudah basi. Setiap ada perubahan, harus ada yang ingat memperbarui keempatnya.</p>
<p>Idenya sederhana: simpan pesanan <b>satu kali saja</b>, lalu semua tim membaca dari tempat yang sama. Di Fabric, tempat itu OneLake, yang tadi kamu lihat di panel kiri. Dokumentasinya menyebut gagasan ini <i>one copy of data</i>, satu salinan data.</p>
<h3>Satu salinan, banyak mesin</h3>
<p>Kenapa dulu setiap tim menyalin? Karena alatnya berbeda-beda, dan tiap alat maunya format sendiri. OneLake mengatasinya dengan satu format terbuka untuk semua tabel: berkas Parquet ditambah catatan perubahan Delta Lake (ingat transaction log di <a href="#fabric-00">Bab 1</a>). Dokumentasi menyebutnya <i>Delta Parquet</i>.</p>
<p>Mesin SQL, mesin pengolah kode, dan Power BI semuanya bisa membaca format itu. Jadi kamu membersihkan tabel pesanan dengan kode, Dimas menghitungnya dengan SQL, dan layar Bu Ratna menampilkannya, tanpa ada yang menyalin. Begitu 1003 dicatat batal di tabel itu, ketiganya membaca status yang sama.</p>
<h3>Susunannya seperti folder biasa</h3>
<pre class="file"><code>tenant TokoKita
├─ TokoKita-Dev                  workspace
│  ├─ lh_bronze                  item
│  │  └─ Files/shipments/        folder
│  │     ├─ shipments_20261103.csv
│  │     └─ shipments_20261104.csv
│  └─ wh_gold                    item
└─ TokoKita-Prod                 workspace
   └─ lh_bronze                  item, namanya boleh sama</code></pre>
<p>Urutannya selalu tenant, workspace, item, lalu folder. Hafalkan urutan ini. Alamat berkas di bagian berikutnya memakainya.</p>
<h3>Rincian yang perlu kamu tahu</h3>
<div class="tw"><table class="t"><thead><tr><th>Hal</th><th>Aturannya</th></tr></thead><tbody>
<tr><td>Jumlah</td><td>Tepat satu OneLake per tenant. Sudah ada sejak awal, tidak bisa dihapus, dan tidak bisa dibuat yang kedua.</td></tr>
<tr><td>Dasarnya</td><td>Dibangun di atas Azure Data Lake Storage (ADLS Gen2), layanan penyimpanan berkas di Azure. Karena itu, alat yang bisa membaca ADLS Gen2 biasanya juga bisa membaca OneLake.</td></tr>
<tr><td>Isinya</td><td>Berkas apa saja, dari CSV sampai foto. Untuk tabel, format bawaannya Delta Parquet. Format tabel terbuka lain, Iceberg, juga bisa dibaca.</td></tr>
<tr><td>Lokasi fisik</td><td>Mengikuti region capacity yang dipakai workspace. Satu OneLake bisa tersebar di beberapa wilayah, tapi tetap terlihat sebagai satu.</td></tr>
<tr><td>Izin</td><td>Mengikuti workspace dan item. Satu tempat bukan berarti semua orang boleh melihat semuanya.</td></tr>
<tr><td>Tagihan</td><td>Per GB per bulan, terpisah dari CU.</td></tr>
</tbody></table></div>
<p>Satu salinan juga bukan berarti hanya satu tabel. Tabel bronze, silver, dan gold tetap tiga tabel, karena isinya memang berbeda. Yang ingin dihindari adalah dua tabel yang isinya seharusnya sama.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira setiap workspace atau setiap departemen punya OneLake sendiri. Yang dipisah adalah workspace dan izinnya. OneLake-nya tetap satu untuk seluruh perusahaan.</p></aside>`,
      ],
      cek: { q: "Tim pemasaran minta OneLake sendiri supaya datanya tidak tercampur dengan data keuangan. Apa jawabanmu?", opsi: [
        { t: "Buatkan workspace sendiri untuk pemasaran di OneLake yang sama, lalu atur siapa yang boleh masuk ke sana.", benar: true, kenapa: "Betul. Satu tenant hanya punya satu OneLake, dan pemisahannya dilakukan lewat workspace dan izin." },
        { t: "Minta Bayu membuat OneLake kedua lewat admin portal, supaya kedua tim benar-benar terpisah.", kenapa: "Tidak ada pilihan seperti itu. OneLake dibuat otomatis, dan jumlahnya tepat satu per tenant." },
        { t: "Salin semua tabel ke workspace pemasaran tiap malam, supaya tiap tim memegang datanya sendiri.", kenapa: "Ini mengulang masalah gudang tadi. Begitu ada yang berubah siang hari, salinannya langsung basi." },
      ] },
      latihan: ["fabric-01-09"],
    },
    {
      title: "“Tolong kirim alamat berkasnya, yang lengkap”",
      topik: "ABFS path, alamat https, GUID, dan OneLake file explorer",
      isi: [
        `<p>Sinta mau memeriksa berkas kurir tanggal 4 November dari programnya sendiri. Kamu menjawab, “Ada di lh_bronze.” Sinta balik bertanya, “lh_bronze yang mana? Yang di Dev atau yang di Prod?”</p>
<p>Pertanyaan yang bagus. Nama item boleh sama di workspace yang berbeda, jadi nama saja tidak cukup. Yang dibutuhkan Sinta adalah alamat lengkap, dari workspace sampai nama berkasnya:</p>
<pre class="file"><code>abfss://TokoKita-Dev@onelake.dfs.fabric.microsoft.com/lh_bronze.Lakehouse/Files/shipments/shipments_20261104.csv</code></pre>
<p>Panjang, tapi isinya cuma urutan di bagian sebelumnya: workspace, item, folder, berkas. Potong satu per satu:</p>
<div class="tw"><table class="t"><thead><tr><th>Potongan</th><th>Artinya</th></tr></thead><tbody>
<tr><td><code>abfss://</code></td><td>Cara mengambilnya. Huruf s terakhir berarti datanya diacak selama perjalanan, supaya tidak bisa dibaca orang lain di tengah jalan.</td></tr>
<tr><td><code>TokoKita-Dev</code></td><td>Nama workspace. Letaknya sebelum tanda @.</td></tr>
<tr><td><code>@onelake.dfs.fabric.microsoft.com</code></td><td>Alamat OneLake. Selalu sama untuk semua perusahaan.</td></tr>
<tr><td><code>/lh_bronze.Lakehouse</code></td><td>Nama item, titik, lalu jenis item-nya.</td></tr>
<tr><td><code>/Files/shipments</code></td><td>Folder di dalam item itu. <code>Files</code> tempat berkas apa adanya, <code>Tables</code> tempat tabel.</td></tr>
<tr><td><code>/shipments_20261104.csv</code></td><td>Nama berkasnya.</td></tr>
</tbody></table></div>
<p>Alamat seperti ini disebut <dfn>ABFS path</dfn>. ABFS singkatan dari <i>Azure Blob File System</i>, cara program data membuka penyimpanan berkas di Azure.</p>
<p>Sekarang coba tulis sendiri: berkas kurir tanggal 5 November, di workspace Prod.</p>
<details><summary>Lihat jawabannya</summary><pre class="file"><code>abfss://TokoKita-Prod@onelake.dfs.fabric.microsoft.com/lh_bronze.Lakehouse/Files/shipments/shipments_20261105.csv</code></pre><p>Hanya dua bagian yang berubah: nama workspace dan nama berkas.</p></details>
<h3>Kenapa jenis item harus ditulis</h3>
<p>Di satu workspace boleh ada dua item bernama <code>penjualan</code>, asalkan jenisnya berbeda. Tanpa akhiran <code>.Lakehouse</code>, Fabric tidak tahu yang mana. Jadi alamat yang memakai nama selalu butuh jenis item.</p>
<h3>Kalau namanya berubah</h3>
<p>Bulan depan Bayu mengganti nama workspace menjadi <code>TokoKita Dev</code>, pakai spasi. Dua masalah muncul sekaligus. Semua alamat lama putus, dan nama workspace yang berisi spasi atau karakter khusus tidak diterima di ABFS path.</p>
<p>Jalan keluarnya, pakai nomor identitas. Setiap workspace dan item punya GUID, deretan huruf dan angka panjang yang tidak ikut berubah saat namanya diganti. GUID terlihat di alamat browser waktu kamu membuka item itu.</p>
<pre class="file"><code>abfss://&lt;workspaceGUID&gt;@onelake.dfs.fabric.microsoft.com/&lt;itemGUID&gt;/Files/shipments/shipments_20261104.csv</code></pre>
<p>Aturannya: workspace <b>dan</b> item harus sama-sama memakai GUID, dan jenis item tidak perlu ditulis lagi.</p>
<h3>Pilih cara membukanya</h3>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pakai</th></tr></thead><tbody>
<tr><td>Kode pengolah data membaca berkas di workspace lain</td><td>ABFS path</td></tr>
<tr><td>Alat yang meminta alamat web biasa</td><td>Bentuk https: <code>https://onelake.dfs.fabric.microsoft.com/TokoKita-Dev/lh_bronze.Lakehouse/Files/…</code>. Workspace-nya pindah ke belakang garis miring.</td></tr>
<tr><td>Nama bisa berubah, atau berisi spasi</td><td>GUID untuk workspace dan item</td></tr>
<tr><td>Orang yang ingin membukanya seperti folder di Windows</td><td><dfn>OneLake file explorer</dfn>, aplikasi untuk Windows 10 dan 11</td></tr>
</tbody></table></div>
<p>Kamu jarang perlu mengetik alamatnya sendiri. Di halaman tempat berkas itu tersimpan, klik kanan berkasnya, lalu pilih <b>Copy ABFS path</b>.</p>
<p>Beberapa kebiasaan OneLake file explorer yang perlu diketahui:</p>
<ul>
<li>Berkas awalnya cuma penanda bergambar awan. Isinya baru diunduh saat kamu membukanya.</li>
<li>Perubahan dari laptopmu terkirim otomatis. Perubahan dari orang lain harus kamu tarik: klik kanan, <b>OneLake</b>, lalu <b>Sync from OneLake</b>.</li>
<li>OneLake membedakan huruf besar dan kecil, sedangkan Windows tidak. Hindari dua berkas yang namanya hanya beda di huruf besar.</li>
</ul>
<aside class="jebak"><p><b>Yang sering salah.</b> Mencampur nama dan GUID, misalnya GUID untuk workspace tapi nama untuk item. Pilih salah satu cara untuk keduanya.</p></aside>`,
      ],
      cek: { q: `Dimas minta alamat berkas <code>harga.csv</code> di folder <code>Files/produk</code>, item <code>lh_silver</code> (jenisnya Lakehouse), workspace TokoKita-Prod. Mana yang benar?`, opsi: [
        { t: `<code>abfss://lh_silver.Lakehouse@onelake.dfs.fabric.microsoft.com/TokoKita-Prod/Files/produk/harga.csv</code>`, kenapa: "Workspace dan item tertukar. Yang ditulis sebelum tanda @ adalah nama workspace." },
        { t: `<code>abfss://TokoKita-Prod@onelake.dfs.fabric.microsoft.com/lh_silver.Lakehouse/Files/produk/harga.csv</code>`, benar: true, kenapa: "Betul. Workspace sebelum @, lalu item beserta jenisnya, lalu folder dan nama berkas." },
        { t: `<code>abfss://TokoKita-Prod@onelake.dfs.fabric.microsoft.com/lh_silver/Files/produk/harga.csv</code>`, kenapa: `Hampir benar, tapi jenis item-nya hilang. Alamat yang memakai nama harus menyebut <code>.Lakehouse</code>.` },
      ] },
      latihan: ["fabric-01-10"],
    },
    {
      title: "Berkas kurir, klik JSON, dan Dimas yang cuma bisa SQL",
      topik: "Item Lakehouse dan SQL analytics endpoint",
      cakup: ["2.4"],
      isi: [
        `<p>Di mejamu ada tiga macam data: berkas CSV dari kurir, catatan klik dalam bentuk JSON, dan tabel pesanan. Kamu mau mengolahnya dengan kode. Dimas cuma bisa SQL. Di mana semua ini disimpan supaya kalian berdua bisa bekerja?</p>
<p>Di <a href="#fabric-00">Bab 1</a> kamu sudah mengenal gagasannya: berkas apa adanya dan tabel rapi, di satu tempat. Fabric punya item yang memang dibuat untuk itu, namanya <dfn>item Lakehouse</dfn>. Begitu dibuka, isinya terbagi dua:</p>
<div class="tw"><table class="t"><thead><tr><th>Bagian</th><th>Isinya</th><th>Contoh di lh_bronze</th></tr></thead><tbody>
<tr><td><code>Files</code></td><td>Berkas apa saja, disimpan persis seperti aslinya.</td><td><code>shipments_20261104.csv</code>, catatan klik JSON, foto produk</td></tr>
<tr><td><code>Tables</code></td><td>Tabel Delta Lake, lengkap dengan kolom dan tipenya.</td><td><code>orders</code>, <code>customers</code></td></tr>
</tbody></table></div>
<h3>Pintu untukmu: kode</h3>
<p>Kamu mengisi dan mengubah tabel di Lakehouse dengan <dfn>Apache Spark</dfn>, mesin yang membagi pekerjaan besar ke beberapa komputer sekaligus. Untuk hal sederhana, kode tidak wajib. Berkas CSV atau Parquet bisa dijadikan tabel lewat menu di samping nama berkasnya, tanpa mengetik apa pun.</p>
<h3>Pintu untuk Dimas: SQL</h3>
<p>Setiap kali kamu membuat Lakehouse, Fabric otomatis membuatkan satu item pendamping dengan nama yang sama. Lewat item ini, tabel-tabel tadi bisa ditanya dengan SQL. Tidak ada yang perlu disiapkan. Namanya <dfn>SQL analytics endpoint</dfn>.</p>
<p>SQL yang dipakai di sini adalah <dfn>T-SQL</dfn> (Transact-SQL), SQL versi Microsoft yang juga dipakai di SQL Server. Dimas langsung mencobanya:</p>
<pre class="sql"><code>SELECT COUNT(*) AS jumlah
FROM orders
WHERE status = 'paid';</code></pre>
<p>Baris kedua menyebut tabelnya. Baris ketiga menyaring pesanan yang sudah dibayar. Dari lima pesanan (1001 sampai 1005), yang berstatus paid adalah 1001, 1002, dan 1004. Jadi hasilnya 3.</p>
<p>Lalu Dimas melihat pesanan 1005 masih <code>pending</code>, padahal pembayarannya baru masuk. Ia ingin membetulkannya sendiri:</p>
<pre class="sql"><code>UPDATE orders
SET status = 'paid'
WHERE order_id = 1005;</code></pre>
<p>Perintah itu ditolak. SQL analytics endpoint hanya untuk membaca:</p>
<div class="tw"><table class="t"><thead><tr><th>Lewat SQL analytics endpoint</th><th>Boleh?</th></tr></thead><tbody>
<tr><td>Membaca dan menghitung isi tabel dengan <code>SELECT</code></td><td>Boleh</td></tr>
<tr><td>Menyimpan kueri yang sering dipakai, supaya bisa dipanggil dengan namanya</td><td>Boleh</td></tr>
<tr><td>Mengatur siapa yang boleh membaca tabel tertentu</td><td>Boleh</td></tr>
<tr><td>Menambah, mengubah, atau menghapus baris (<code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code>)</td><td>Tidak. Ubah lewat Spark di Lakehouse-nya.</td></tr>
<tr><td>Memanggil berkas CSV di <code>Files</code> dengan namanya, seperti memanggil tabel</td><td>Tidak. Yang tampil sebagai tabel hanya tabel Delta di bagian <code>Tables</code>.</td></tr>
</tbody></table></div>
<aside class="tips"><p>Untuk baris terakhir, dua halaman Microsoft berbeda bunyi (dibaca 28 Desember 2026). Halaman tentang lakehouse menulis bahwa CSV dan Parquet tidak bisa ditanya lewat pintu ini. Halaman tentang T-SQL memperlihatkan satu fungsi khusus yang bisa membaca isi berkas lewat alamatnya. Keduanya sepakat untuk tabel Delta. Jadi kalau ragu, jadikan tabel dulu.</p></aside>
<h3>Kapan Lakehouse cocok, kapan tidak</h3>
<ul>
<li><b>Cocok</b> untuk data campuran: ada tabel, ada berkas JSON, ada gambar. Cocok juga saat timnya campuran, sebagian menulis kode dan sebagian hanya membaca dengan SQL.</li>
<li><b>Cocok</b> sebagai tempat pertama data mendarat, lapisan bronze dan silver di <a href="#fabric-00">Bab 1</a>.</li>
<li><b>Kurang cocok</b> kalau yang menulis data hanya bisa SQL, karena pintu SQL-nya tidak bisa dipakai menulis.</li>
<li><b>Kurang cocok</b> kalau beberapa tabel harus berubah bersamaan, semua berhasil atau semua batal. Di Lakehouse, jaminan ACID berlaku untuk tiap tabel sendiri-sendiri.</li>
</ul>
<aside class="jebak"><p><b>Yang sering salah.</b> Mencari berkas CSV di SQL analytics endpoint, lalu menyimpulkan datanya hilang. Berkasnya ada di bagian <code>Files</code>. Muat dulu menjadi tabel, baru ia muncul di sana.</p></aside>`,
      ],
      cek: { q: "Dimas tersambung ke SQL analytics endpoint milik lh_silver dan ingin mengubah status pesanan 1005. Apa yang terjadi?", opsi: [
        { t: `Berhasil, karena T-SQL punya perintah <code>UPDATE</code> dan Dimas sudah tersambung ke tabelnya.`, kenapa: `T-SQL memang punya <code>UPDATE</code>. Tapi pintu yang ini hanya membuka jalan untuk membaca.` },
        { t: "Berhasil, asalkan peran Dimas di workspace itu Contributor atau lebih tinggi.", kenapa: "Peran Contributor memberinya hak mengubah tabel, tapi lewat Spark. Di SQL analytics endpoint, peran setinggi apa pun tetap hanya bisa membaca." },
        { t: "Ditolak, karena endpoint ini hanya untuk membaca. Ubah datanya lewat Spark.", benar: true, kenapa: "Betul. Setelah kamu mengubahnya lewat Spark, Dimas akan melihat status yang baru di endpoint yang sama." },
      ] },
      latihan: ["fabric-01-11"],
    },
    {
      title: "Kenapa tidak semuanya masuk Lakehouse saja?",
      topik: "Warehouse dan SQL database di Fabric",
      cakup: ["2.4"],
      isi: [
        `<p>Tiap malam Dimas memperbarui tiga tabel laporan dengan skrip SQL buatannya. Semalam prosesnya berhenti di tengah jalan. Pagi ini tabelnya begini:</p>
<div class="tw"><table class="t"><thead><tr><th>Tabel</th><th>Sudah berisi data sampai</th></tr></thead><tbody>
<tr><td><code>fact_sales</code></td><td>4 November</td></tr>
<tr><td><code>dim_customer</code></td><td>3 November</td></tr>
<tr><td><code>dim_product</code></td><td>3 November</td></tr>
</tbody></table></div>
<p>Penjualan tanggal 4 sudah masuk, tapi pelanggan yang baru mendaftar hari itu belum ada di <code>dim_customer</code>. Akibatnya sebagian penjualan muncul tanpa kota. Lebih baik ketiganya tetap di tanggal 3 daripada setengah-setengah.</p>
<p>Jadi Dimas punya dua kebutuhan: <b>menulis</b> dengan T-SQL, dan <b>beberapa tabel berubah sebagai satu kesatuan</b>. Kalau satu gagal, semuanya kembali seperti semula. Lakehouse tidak memenuhi keduanya. Yang memenuhi adalah item <dfn>Warehouse</dfn>, data warehouse di Fabric yang bisa dibaca dan ditulis dengan T-SQL. TokoKita menamainya <code>wh_gold</code>, dan di sanalah star schema dari <a href="#fabric-00">Bab 1</a> disimpan.</p>
<p>Datanya tetap berada di OneLake dalam format Delta. Jadi tabel di <code>wh_gold</code> bisa juga dibaca dengan Spark tanpa disalin.</p>
<h3>Lalu datang permintaan dari gudang</h3>
<p>Kepala gudang butuh aplikasi kecil untuk mencatat barang retur. Dua puluh orang akan memakainya bersamaan. Masing-masing menambah atau mengubah satu baris, dan hasilnya harus langsung tersimpan.</p>
<p>Ini pola yang berbeda. Warehouse dibuat untuk menghitung jutaan baris sekaligus. Aplikasi butuh sebaliknya: banyak perubahan kecil dengan jawaban cepat, yaitu pekerjaan OLTP di <a href="#fabric-00">Bab 1</a>. Untuk itu Fabric punya <dfn>SQL database</dfn>, database untuk aplikasi yang dibangun dari Azure SQL Database.</p>
<p>Ada bonusnya. Isi SQL database otomatis disalin ke OneLake hampir seketika. Dimas bisa menganalisis barang retur tanpa membebani aplikasinya.</p>
<h3>Bandingkan ketiganya</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Lakehouse</th><th>Warehouse</th><th>SQL database</th></tr></thead><tbody>
<tr><td>Dibuat untuk</td><td>Mengolah data besar dan data campuran</td><td>Laporan dan analisis dengan tabel rapi</td><td>Aplikasi dengan banyak perubahan kecil</td></tr>
<tr><td>Menulis dengan</td><td>Spark, atau alat tanpa kode</td><td>T-SQL, atau alat tanpa kode</td><td>T-SQL</td></tr>
<tr><td>Menyimpan berkas apa adanya (JSON, foto)</td><td>Bisa</td><td>Tidak, isinya hanya tabel</td><td>Tidak, isinya hanya tabel</td></tr>
<tr><td>Beberapa tabel berubah sebagai satu kesatuan</td><td>Tidak, hanya per tabel</td><td>Bisa</td><td>Bisa</td></tr>
<tr><td>Contoh di TokoKita</td><td>Berkas kurir dan catatan klik</td><td><code>fact_sales</code> dan tabel dimensinya</td><td>Aplikasi retur gudang</td></tr>
</tbody></table></div>
<h3>Tiga nama yang sama-sama memakai T-SQL</h3>
<p>Nama-namanya mirip, dan ini sering menjebak. Bedakan dari apa yang boleh dilakukan:</p>
<ul>
<li><b>SQL analytics endpoint</b>: pintu untuk <b>membaca</b> tabel milik item lain, misalnya Lakehouse.</li>
<li><b>Warehouse</b>: tempat simpan untuk analisis, bisa <b>dibaca dan ditulis</b>.</li>
<li><b>SQL database</b>: tempat simpan untuk <b>aplikasi</b>, bisa dibaca dan ditulis, satu dua baris setiap kali.</li>
</ul>
<p>Ada batas jumlahnya juga. Satu workspace menampung paling banyak 150 Warehouse dan SQL analytics endpoint, dihitung bersama.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Kata petunjuk untuk Warehouse: <i>multi-table transactions</i> (beberapa tabel berubah sebagai satu kesatuan), <i>T-SQL developers</i>, <i>star schema</i>. Untuk SQL database: <i>operational</i> (dipakai aplikasi sehari-hari), <i>OLTP</i>. Untuk Lakehouse: <i>Spark</i>, <i>unstructured</i>, <i>raw files</i> (berkas apa adanya).</p></aside>`,
      ],
      cek: { q: "Aplikasi retur gudang dipakai 20 orang bersamaan. Masing-masing menyimpan satu baris, dan hasilnya harus langsung terlihat oleh yang lain. Item mana yang paling cocok?", opsi: [
        { t: "SQL database, karena dibuat untuk aplikasi dengan banyak perubahan kecil.", benar: true, kenapa: "Betul. Isinya juga otomatis tersalin ke OneLake, jadi Dimas tetap bisa menganalisisnya." },
        { t: "Warehouse, karena bisa ditulis dengan T-SQL dan beberapa tabel bisa berubah sebagai satu kesatuan.", kenapa: "Dua hal itu benar. Tapi Warehouse dibuat untuk menghitung banyak baris sekaligus, bukan melayani puluhan orang yang menyimpan satu baris." },
        { t: "Lakehouse, karena bisa menampung data retur sekaligus foto barang yang rusak.", kenapa: "Fotonya memang bisa disimpan di sana. Tapi aplikasi yang terus menambah satu baris bukan pekerjaan untuk Lakehouse." },
      ] },
      latihan: ["fabric-01-12"],
    },
    {
      title: "Dua juta klik, padahal yang ditanya cuma lima menit terakhir",
      topik: "Eventhouse, KQL database, dan memilih tempat simpan",
      cakup: ["2.4"],
      isi: [
        `<p>Hari promo. Situs TokoKita menghasilkan dua juta klik dalam sehari. Bu Ratna menelepon, “Dalam lima menit terakhir, berapa orang yang memasukkan barang ke keranjang?”</p>
<p>Hitung dulu seberapa kecil yang ditanya. Sehari ada 1.440 menit, jadi rata-rata 2.000.000 ÷ 1.440 ≈ 1.389 klik per menit. Lima menit berarti sekitar 6.900 klik, atau 0,35% dari data hari itu. Sayang sekali kalau dua juta baris harus dibaca hanya untuk itu.</p>
<p>Supaya cepat, simpan klik menurut waktu datangnya. Yang terbaru ada di ujung, jadi mesin cukup membuka potongan terakhir. Di Fabric, tempat simpan yang bekerja seperti ini bernama <dfn>Eventhouse</dfn>.</p>
<p>Bahasa untuk bertanya padanya adalah <dfn>KQL</dfn> (<i>Kusto Query Language</i>), yang dirancang untuk data yang terus mengalir. Sebuah Eventhouse berisi satu atau beberapa <dfn>KQL database</dfn>, dan di dalam database itulah tabelnya berada. TokoKita punya eventhouse <code>eh_tokokita</code> dengan KQL database <code>kqldb_web</code> untuk catatan klik. Pertanyaan Bu Ratna tadi, dalam KQL:</p>
<pre class="kql"><code>web_events
| where event_time &gt; ago(5m)
| where event_type == "add_to_cart"
| count</code></pre>
<p>Bacanya dari atas ke bawah. Ambil tabel <code>web_events</code>. Sisakan yang terjadi dalam lima menit terakhir. Sisakan yang memasukkan barang ke keranjang. Lalu hitung barisnya. Bentuk ini belum perlu dihafal.</p>
<h3>Yang perlu kamu tahu tentang Eventhouse</h3>
<ul>
<li>Cocok untuk data yang datang terus dan punya waktu kejadian: klik, catatan aplikasi, angka dari sensor.</li>
<li>Bisa menampung miliaran baris, dan tetap cepat untuk pertanyaan yang dibatasi waktu.</li>
<li>Selain KQL, sebagian perintah T-SQL juga bisa dipakai untuk membaca.</li>
<li>Datanya <b>tidak otomatis</b> bisa dibaca mesin lain lewat OneLake. Ada pengaturan yang harus dinyalakan sendiri. Di Lakehouse dan Warehouse, ini terjadi dengan sendirinya.</li>
<li>Kalau lama tidak dipakai, ia berhenti sendiri untuk menghemat CU. Saat dibuka lagi, tunggu beberapa detik sampai ia bangun.</li>
<li>Bukan untuk aplikasi yang sering mengubah baris lama, dan bukan untuk menyimpan berkas apa adanya.</li>
</ul>
<h3>Kalau kebutuhannya begini, pilih itu</h3>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pilih</th><th>Alasannya</th></tr></thead><tbody>
<tr><td>Berkas CSV, JSON, dan gambar. Yang mengolah menulis kode Spark.</td><td>Lakehouse</td><td>Menampung segala bentuk data dan diolah dengan Spark.</td></tr>
<tr><td>Analis hanya perlu membaca tabel Lakehouse dengan T-SQL.</td><td>SQL analytics endpoint</td><td>Sudah ada sejak Lakehouse dibuat. Tidak perlu menyalin data.</td></tr>
<tr><td>Tim SQL menulis star schema, dan beberapa tabel harus berubah sebagai satu kesatuan.</td><td>Warehouse</td><td>T-SQL penuh, dengan jaminan ACID lintas tabel.</td></tr>
<tr><td>Aplikasi dengan banyak pemakai, tiap orang mengubah sedikit baris.</td><td>SQL database</td><td>Dibuat untuk OLTP.</td></tr>
<tr><td>Miliaran klik atau angka sensor, ditanya menurut waktu, dijawab dalam hitungan detik.</td><td>Eventhouse</td><td>Data disimpan menurut waktu datangnya.</td></tr>
<tr><td>Aplikasi menyimpan dokumen JSON yang bentuknya berbeda-beda.</td><td>Cosmos DB versi Fabric</td><td>Database untuk dokumen, bukan untuk tabel berkolom tetap.</td></tr>
</tbody></table></div>
<p>Baris terakhir cukup kamu kenali namanya. Lima baris lainnya akan terus kamu pakai.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Soal pemilihan tempat simpan biasanya memberi dua atau tiga petunjuk sekaligus. Cari dulu <b>siapa yang menulis dan dengan bahasa apa</b>. Lalu <b>bentuk datanya</b>. Terakhir <b>seberapa cepat jawabannya dibutuhkan</b>. Satu petunjuk saja sering cocok dengan dua tempat simpan.</p></aside>`,
      ],
      cek: { q: "Sensor suhu di gudang kopi mengirim angka setiap detik. Kepala gudang ingin tahu rata-rata 10 menit terakhir, kapan saja, dengan jawaban cepat. Di mana datanya disimpan?", opsi: [
        { t: "Warehouse, karena rata-rata mudah dihitung dengan T-SQL dan hasilnya langsung bisa dipakai laporan.", kenapa: "Menghitungnya memang bisa. Tapi Warehouse tidak dirancang untuk data yang masuk tiap detik dan ditanya per menit." },
        { t: "Eventhouse, karena angkanya mengalir terus dan ditanya berdasarkan waktu.", benar: true, kenapa: "Betul. Data yang datang terus dan pertanyaan seperti “10 menit terakhir” adalah tanda khas Eventhouse." },
        { t: "SQL database, karena sensornya menyimpan satu baris kecil setiap kali, persis seperti aplikasi.", kenapa: "Menulisnya memang mirip aplikasi. Bedanya di cara bertanya: yang dibutuhkan ringkasan menurut waktu dari baris yang terus bertambah." },
      ] },
      latihan: ["fabric-01-15"],
    },
    {
      title: "Empat puluh juta baris, delapan komputer",
      topik: "Notebook, PySpark, Spark SQL, Spark job definition, dan Environment",
      isi: [
        `<p>Bu Ratna ingin tahu produk mana yang paling sering dilihat selama setahun. Catatan kliknya 40 juta baris. Laptopmu sanggup mengolah kira-kira satu juta baris per menit, jadi hasilnya baru keluar 40 menit lagi.</p>
<p>Sekarang bagi pekerjaannya ke delapan komputer. Masing-masing kebagian berapa baris, dan berapa lama?</p>
<details><summary>Lihat hitungannya</summary><p>40 juta ÷ 8 = 5 juta baris per komputer, jadi sekitar 5 menit. Tambahkan sedikit waktu untuk membagi pekerjaan dan menggabungkan hasilnya.</p></details>
<p>Itulah cara kerja Apache Spark yang tadi kamu temui di Lakehouse. Kamu menulis satu perintah, Spark yang mengurus pembagiannya. Untuk data kecil keuntungannya hampir tidak terasa, karena menyalakan dan membagi pekerjaan juga butuh waktu.</p>
<h3>Tempat menulisnya</h3>
<p>Kodenya kamu tulis di <dfn>Notebook</dfn>, halaman di browser yang tersusun dari kotak-kotak. Satu kotak disebut sel. Sel bisa berisi kode atau catatan, dan hasilnya muncul tepat di bawahnya. Jadi kamu bisa menjalankan satu langkah, melihat hasilnya, lalu menulis langkah berikutnya.</p>
<p>Dua bahasa yang paling sering dipakai di sana:</p>
<ul>
<li><dfn>PySpark</dfn>: Python untuk memberi perintah ke Spark. Enak untuk langkah yang panjang dan bercabang.</li>
<li><dfn>Spark SQL</dfn>: SQL yang dijalankan oleh Spark. Enak kalau kamu sudah terbiasa dengan SQL.</li>
</ul>
<p>Dua bahasa lain, Scala dan R, juga bisa. Dalam satu Notebook, sel yang satu boleh memakai PySpark dan sel berikutnya Spark SQL. Perubahannya tersimpan otomatis, dan beberapa orang bisa menyuntingnya bersamaan. Kamu bisa menjalankannya sendiri, memasang jadwal, atau memanggilnya sebagai bagian dari rangkaian kerja yang lebih besar.</p>
<h3>Setelah kodenya matang</h3>
<p>Dua masalah biasanya muncul belakangan. Yang pertama: kode pembersih klik sudah stabil, dan tidak ada lagi yang perlu melihat hasil sel demi sel. Kamu cuma ingin mengirim berkas kodenya ke Spark untuk dijalankan. Item untuk itu bernama <dfn>Spark job definition</dfn>. Kamu mengunggah satu berkas kode utama dan menghubungkannya dengan minimal satu Lakehouse.</p>
<p>Yang kedua: Notebook-mu jalan, tapi milik Dimas gagal. Ternyata kodemu memakai paket tambahan pembaca barcode, dan di tempat Dimas paket itu belum ada. Simpan daftar perlengkapannya di satu tempat supaya semua orang memakai susunan yang sama. Item itu bernama <dfn>Environment</dfn>. Isinya:</p>
<ul>
<li>versi Spark yang dipakai,</li>
<li>paket kode tambahan beserta versinya,</li>
<li>ukuran dan jumlah komputer yang diminta,</li>
<li>berkas kecil pendukung, misalnya daftar kode kota.</li>
</ul>
<p>Setelah mengubah paket atau ukuran komputernya, pilih <b>Save</b> lalu <b>Publish</b>. Sebelum di-<i>publish</i>, perubahannya belum dipakai. Berkas pendukung berbeda: begitu diunggah, langsung berlaku.</p>
<h3>Kalau kebutuhannya begini, pilih itu</h3>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pilih</th></tr></thead><tbody>
<tr><td>Mencoba-coba, melihat hasil tiap langkah, atau mengolah data besar dengan kode</td><td>Notebook dengan Spark</td></tr>
<tr><td>Datanya kecil dan cukup satu komputer</td><td>Notebook Python tanpa Spark. Mulainya lebih cepat dan CU-nya lebih hemat, tapi Environment tidak bisa dipasang di sana.</td></tr>
<tr><td>Menulis T-SQL untuk Warehouse, tapi ingin catatan dan kodenya di satu halaman</td><td>Notebook T-SQL</td></tr>
<tr><td>Kode sudah jadi dalam bentuk berkas, tinggal dijalankan</td><td>Spark job definition</td></tr>
<tr><td>Beberapa Notebook harus memakai paket dan versi yang sama</td><td>Environment</td></tr>
</tbody></table></div>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira Notebook adalah tempat menyimpan data. Notebook hanya menyimpan kode dan tampilan hasilnya. Datanya tetap di Lakehouse atau tempat simpan lain.</p></aside>`,
      ],
      cek: { q: "Tiga Notebook memakai paket pembaca barcode. Minggu lalu satu di antaranya gagal, karena versi paketnya berbeda dari yang lain. Apa perbaikan yang paling rapi?", opsi: [
        { t: "Tulis perintah pemasangan paket di sel pertama setiap Notebook, supaya masing-masing memasangnya sendiri.", kenapa: "Ini bisa jalan, tapi versinya ditulis di tiga tempat. Cukup satu yang lupa diubah, masalahnya terulang." },
        { t: "Buat satu Environment berisi paket dan versinya, lalu pasang di ketiga Notebook itu.", benar: true, kenapa: "Betul. Versinya diatur di satu tempat, dan ketiganya memakai susunan yang sama." },
        { t: "Ubah ketiganya menjadi Spark job definition, supaya paketnya ikut tersimpan bersama kodenya.", kenapa: "Spark job definition mengubah cara menjalankan kode. Paket tambahan dan versinya tetap harus diatur di Environment." },
      ] },
      latihan: ["fabric-01-17"],
    },
    {
      title: "“bandung” dan “ Bandung” dihitung sebagai dua kota",
      topik: "Dataflow Gen2, Power Query, dan KQL queryset",
      isi: [
        `<p>Dimas menghitung jumlah paket per kota dari berkas kurir. Hasilnya aneh, karena kurir menulis nama kota sesuka hati:</p>
<div class="tw"><table class="t"><thead><tr><th>shipment_id</th><th>kota_tujuan</th></tr></thead><tbody>
<tr><td>S-9001</td><td>bandung</td></tr>
<tr><td>S-9002</td><td>Surabaya</td></tr>
<tr><td>S-9003</td><td>MEDAN</td></tr>
<tr><td>S-9004</td><td>“ Bandung” (ada spasi di depan)</td></tr>
</tbody></table></div>
<p>Menurut komputer ada empat kota, masing-masing satu paket. Menurut manusia ada tiga kota, dan Bandung punya dua paket. Tulisannya harus dirapikan dulu, tapi Dimas tidak menulis kode Spark.</p>
<p>Ia tidak perlu. Item bernama <dfn>Dataflow Gen2</dfn> dibuat untuk ini. Dimas memilih sumbernya, lalu merapikan kolom dengan mengklik: buang spasi di awal dan akhir, samakan besar kecil huruf, hapus baris kosong. Setiap klik tercatat sebagai satu langkah di sisi layar. Langkah yang keliru tinggal dihapus. Terakhir, ia memilih ke mana hasilnya disimpan.</p>
<div class="tw"><table class="t"><thead><tr><th>kota_tujuan</th><th>jumlah paket</th></tr></thead><tbody>
<tr><td>Bandung</td><td>2</td></tr>
<tr><td>Surabaya</td><td>1</td></tr>
<tr><td>Medan</td><td>1</td></tr>
</tbody></table></div>
<p>Layar klik-klik itu bernama <dfn>Power Query</dfn>. Mungkin kamu pernah melihatnya di Excel atau Power BI, karena memang alat yang sama. Di balik layar, setiap langkah ditulis sebagai kode dalam bahasa <dfn>Power Query M</dfn>. Kamu bisa membuka dan menyunting kodenya, tapi tidak wajib.</p>
<div class="tw"><table class="t"><thead><tr><th>Soal Dataflow Gen2</th><th>Rinciannya</th></tr></thead><tbody>
<tr><td>Sumber</td><td>Ratusan jenis, dari berkas CSV sampai database. Angka di halaman Microsoft tidak sama: ada yang menulis lebih dari 150, ada yang lebih dari 200.</td></tr>
<tr><td>Pengolahan</td><td>Lebih dari 300 jenis perubahan yang tinggal dipilih.</td></tr>
<tr><td>Tujuan</td><td>Antara lain Lakehouse, Warehouse, KQL database, dan SQL database.</td></tr>
<tr><td>Menjalankannya</td><td>Sendiri, menurut jadwal, atau dipanggil dari rangkaian kerja.</td></tr>
<tr><td>Kurang cocok untuk</td><td>Aturan yang sangat rumit. Di situ Notebook lebih leluasa. Soal ukuran data, panduan Microsoft menulis Dataflow Gen2 bisa dari kecil sampai besar.</td></tr>
</tbody></table></div>
<h3>Tempat menyimpan pertanyaan KQL</h3>
<p>Untuk catatan klik di Eventhouse, pertanyaannya ditulis dengan KQL. Dimas menulis pertanyaan yang sama setiap pagi dan setiap kali mengetik ulang. <dfn>KQL queryset</dfn> menyimpannya. Item ini berisi beberapa tab. Tiap tab memuat kueri KQL dan bisa tersambung ke database yang berbeda. Hasilnya langsung tampil, dan item-nya bisa dibagikan ke rekan. Selain KQL database di Fabric, ia juga bisa bertanya ke dua layanan Azure yang memakai KQL, yaitu Azure Data Explorer dan Azure Monitor.</p>
<h3>Pilih alat pengolah dari orang dan datanya</h3>
<div class="tw"><table class="t"><thead><tr><th>Keadaannya</th><th>Pilih</th><th>Bahasanya</th></tr></thead><tbody>
<tr><td>Yang mengerjakan tidak menulis kode, dan perubahannya wajar: rapikan, saring, gabungkan</td><td>Dataflow Gen2</td><td>Klik di Power Query</td></tr>
<tr><td>Datanya besar atau aturannya rumit, dan timnya bisa Python</td><td>Notebook</td><td>PySpark, Spark SQL</td></tr>
<tr><td>Datanya sudah di Warehouse, dan timnya ahli SQL</td><td>T-SQL langsung di Warehouse</td><td>T-SQL</td></tr>
<tr><td>Datanya klik atau catatan aplikasi di Eventhouse</td><td>KQL queryset</td><td>KQL</td></tr>
</tbody></table></div>
<aside class="soal"><p><b>Di soal ujian.</b> Kalau soal menulis <i>minimize development effort</i> (sesedikit mungkin usaha membuatnya) atau <i>no-code</i> (tanpa kode) dan datanya perlu dirapikan, pertimbangkan Dataflow Gen2 lebih dulu. Kalau soal menulis <i>Python</i>, atau <i>complex logic</i> (aturan yang rumit), lihat Notebook.</p></aside>`,
      ],
      cek: { q: "Analis pemasaran terbiasa dengan Power Query di Excel. Ia harus membersihkan daftar pelanggan ukuran sedang tiap minggu dan menyimpannya ke Lakehouse, tanpa menulis kode. Alat mana yang cocok?", opsi: [
        { t: "Notebook, karena bisa menyimpan hasil ke Lakehouse dan bisa dijadwalkan setiap minggu.", kenapa: "Dua hal itu benar, tapi Notebook meminta kode. Padahal syaratnya tanpa menulis kode." },
        { t: "KQL queryset, karena kuerinya tersimpan dan tinggal dijalankan lagi minggu depan.", kenapa: "KQL queryset untuk bertanya ke KQL database, dan tetap harus menulis kueri. Ia bukan alat pembersih yang menyimpan ke Lakehouse." },
        { t: "Dataflow Gen2, karena layarnya Power Query dan hasilnya bisa disimpan ke Lakehouse.", benar: true, kenapa: "Betul. Ia memakai kebiasaan yang sudah dimilikinya, dan jalannya bisa dijadwalkan tiap minggu." },
      ] },
      latihan: ["fabric-01-18"],
    },
    {
      title: "Pembersihnya mulai sebelum berkasnya selesai datang",
      topik: "Item Pipeline, Copy job, dan Apache Airflow job",
      isi: [
        `<p>Pagi ini laporan pengiriman kosong untuk tanggal 4 November. Tidak ada pesan gagal sama sekali. Kamu memeriksa jam jalannya tiga pekerjaan malam:</p>
<div class="tw"><table class="t"><thead><tr><th>Pekerjaan</th><th>Jadwal mulai</th><th>Biasanya selesai</th><th>Semalam selesai</th></tr></thead><tbody>
<tr><td>Menyalin berkas kurir</td><td>01.00</td><td>01.05</td><td>01.15</td></tr>
<tr><td>Membersihkan dengan Notebook</td><td>01.10</td><td>01.20</td><td>01.20</td></tr>
<tr><td>Memperbarui <code>wh_gold</code></td><td>01.30</td><td>01.40</td><td>01.40</td></tr>
</tbody></table></div>
<p>Ketemu. Berkas semalam lebih besar dari biasanya, jadi penyalinannya baru selesai pukul 01.15. Pembersihnya mulai pukul 01.10, melihat berkas tanggal 4 belum ada, lalu melanjutkan tanpa data itu. Ketiganya berhasil, tapi hasilnya salah.</p>
<p>Memundurkan jam hanya menunda masalah. Yang dibutuhkan adalah urutan: langkah kedua baru mulai <b>setelah langkah pertama berhasil</b>, jam berapa pun itu. Di <a href="#fabric-00">Bab 1</a> kamu mengenalnya sebagai orchestration. Item Fabric yang mengerjakannya bernama <dfn>item Pipeline</dfn>:</p>
<ol class="alur"><li>Salin berkas kurir</li><li>Jalankan Notebook</li><li>Perbarui wh_gold</li><li>Kirim email kalau gagal</li></ol>
<p>Setiap kotak adalah satu langkah. Langkahnya bisa menyalin data, menjalankan Notebook atau Dataflow Gen2, menjalankan skrip T-SQL, atau mengirim email. Kamu menyusunnya di layar dengan menarik garis dari satu kotak ke kotak lain. Pipeline bisa dijalankan sekarang juga, menurut jadwal, atau saat sesuatu terjadi, misalnya berkas baru datang.</p>
<h3>Kalau yang dibutuhkan cuma menyalin</h3>
<p>Dimas minta tabel <code>products</code> disalin dari database aplikasi setiap jam. Tidak ada langkah lain. Membuat rangkaian untuk satu pekerjaan terasa berlebihan. <dfn>Copy job</dfn> lebih ringkas: pilih sumber, pilih tujuan, pilih jadwal, selesai.</p>
<p>Ia punya dua cara menyalin, persis seperti full load dan incremental load di <a href="#fabric-00">Bab 1</a>. <i>Full copy</i> menyalin semuanya setiap kali. <i>Incremental copy</i> menyalin semuanya sekali di awal, lalu hanya yang baru atau berubah. Batas terakhirnya diingat sendiri oleh Copy job, jadi kamu tidak perlu mencatatnya. Kalau satu kali gagal, berikutnya ia melanjutkan dari jalan terakhir yang berhasil.</p>
<h3>Kalau timmu sudah punya rangkaian dalam Python</h3>
<p>Sebagian tim menulis rangkaian kerjanya sebagai kode Python dengan alat sumber terbuka bernama Airflow. Kalau mereka pindah ke Fabric, kodenya tidak perlu dibuang. <dfn>Apache Airflow job</dfn> menjalankannya, dan Fabric yang mengurus servernya. Untuk yang tidak ingin menulis kode, item Pipeline tetap lebih mudah.</p>
<h3>Kalau kebutuhannya begini, pilih itu</h3>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pilih</th><th>Alasannya</th></tr></thead><tbody>
<tr><td>Menyalin data dari banyak sumber, dengan jadwal, tanpa langkah lain</td><td>Copy job</td><td>Paling sedikit pengaturannya, dan mengingat sendiri batas terakhir.</td></tr>
<tr><td>Beberapa langkah berbeda yang harus berurutan, lengkap dengan tindakan saat gagal</td><td>Pipeline</td><td>Setiap langkah menunggu hasil langkah sebelumnya.</td></tr>
<tr><td>Rangkaian yang sudah ditulis dalam Python, atau tim yang lebih suka kode</td><td>Apache Airflow job</td><td>Kode yang ada bisa dipakai lagi.</td></tr>
<tr><td>Datanya perlu dirapikan tanpa kode sambil dipindahkan</td><td>Dataflow Gen2</td><td>Penyalinan di Copy job dan Pipeline hanya mendukung perubahan ringan, misalnya mengganti tipe kolom atau mencocokkan nama kolom.</td></tr>
</tbody></table></div>
<p>Keempatnya bisa saling melengkapi. Sebuah Pipeline boleh memanggil Copy job sebagai langkah pertama, lalu Dataflow Gen2 sebagai langkah kedua.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira Pipeline yang mengolah datanya. Pipeline mengatur urutan. Yang membersihkan data adalah Notebook, Dataflow Gen2, atau skrip SQL yang ia panggil.</p></aside>`,
      ],
      cek: { q: "Setiap malam: salin tiga tabel, jalankan Notebook, lalu perbarui Warehouse. Kalau Notebook gagal, Warehouse tidak boleh disentuh. Apa yang kamu pakai?", opsi: [
        { t: "Pipeline, supaya langkah berikutnya hanya jalan kalau langkah sebelumnya berhasil.", benar: true, kenapa: "Betul. Syarat “jangan disentuh kalau gagal” itu soal urutan, dan itulah tugas Pipeline." },
        { t: "Tiga jadwal terpisah yang diberi jarak satu jam, supaya masing-masing pasti sudah selesai.", kenapa: "Jadwal terpisah tidak saling tahu. Notebook yang gagal tetap diikuti pembaruan Warehouse satu jam kemudian." },
        { t: "Copy job dengan incremental copy, supaya hanya baris yang berubah yang masuk ke Warehouse.", kenapa: "Copy job menyalin data saja. Ia tidak menjalankan Notebook dan tidak menahan langkah berikutnya." },
      ] },
      latihan: ["fabric-01-19"],
    },
    {
      title: "Bisakah pesanan muncul tanpa menunggu proses malam?",
      topik: "Mirroring, mirrored database, dan shortcut",
      isi: [
        `<p>Pesanan 1006 dibayar tanggal 4 November pukul 10.00. Bu Ratna baru melihatnya besok pagi, karena database aplikasi hanya disalin pukul 01.00. Berapa lama pesanan itu “tidak kelihatan”?</p>
<details><summary>Lihat hitungannya</summary><p>Dari pukul 10.00 sampai 01.00 malam harinya: 15 jam. Itu pun belum termasuk waktu mengolahnya.</p></details>
<p>Menyalin lebih sering bisa membantu, tapi kamu jadi mengurus jadwal, batas terakhir, dan kegagalan. Ada cara lain untuk database: biarkan Fabric <b>terus mengikuti perubahan</b> di database asal dan menerapkannya di sebuah salinan. Kamu cukup menyambungkannya sekali dan memilih tabelnya. Fitur ini bernama <dfn>Mirroring</dfn>, dan item yang dihasilkannya disebut <dfn>mirrored database</dfn>.</p>
<div class="tw"><table class="t"><thead><tr><th>Cara</th><th>Pesanan 1006 terlihat di Fabric</th></tr></thead><tbody>
<tr><td>Disalin tiap malam pukul 01.00</td><td>15 jam kemudian</td></tr>
<tr><td>Mirroring</td><td>Hampir seketika. Perubahan bisa masuk secepat 15 detik, tergantung jumlah perubahan dan jaringannya.</td></tr>
</tbody></table></div>
<p>Salinannya berupa tabel Delta di OneLake, jadi Notebook dan Power BI bisa langsung memakainya. SQL analytics endpoint juga dibuatkan otomatis. Kalau ada pesanan yang salah, perbaiki di database aplikasinya. Salinannya akan ikut.</p>
<h3>Rincian Mirroring</h3>
<ul>
<li><b>Sumbernya tertentu saja.</b> Antara lain Azure SQL Database, Azure SQL Managed Instance, SQL Server, Azure Cosmos DB, Azure Database for PostgreSQL, Oracle, SAP, Snowflake, Google BigQuery, dan Azure Databricks. Azure Database for MySQL dan SharePoint List masih preview per Desember 2026. Untuk sebagian sumber, misalnya Azure Databricks, yang diikuti hanya daftar tabelnya. Datanya sendiri tetap di sana dan dibaca lewat penunjuk.</li>
<li><b>SQL database di Fabric</b> sudah memakainya sejak dibuat. Itu sebabnya isi aplikasi retur gudang otomatis muncul di OneLake.</li>
<li><b>Biayanya ringan</b> di SKU F2 ke atas. Proses penyalinannya tidak memakan CU, dan tiap CU mendapat 1 TB ruang simpan gratis khusus untuk salinan ini. Capacity F4 berarti 4 TB. Bertanya ke salinannya tetap memakai CU.</li>
<li><b>Capacity harus menyala.</b> Selama dijeda, penyalinannya berhenti, dan ruang simpan yang tadinya gratis ikut ditagih.</li>
</ul>
<h3>Kalau datanya tidak perlu disalin sama sekali</h3>
<p>Kurir menyimpan foto bukti kirim di Amazon S3, penyimpanan berkas di cloud milik Amazon. Ukurannya 2 TB dan bertambah tiap hari. Kamu cuma perlu membacanya sesekali. Untuk ini ada <dfn>shortcut</dfn>: penunjuk yang membuat data di tempat lain tampak seperti folder di Lakehouse-mu, padahal isinya tetap di tempat asalnya.</p>
<p>Shortcut bisa menunjuk ke workspace lain di OneLake, atau ke luar Fabric seperti Amazon S3, Google Cloud Storage, dan penyimpanan Azure. Menghapus shortcut tidak menghapus data aslinya. Menghapus berkas <b>di dalam</b> folder shortcut lain cerita: kalau kamu punya izin di tempat asalnya, berkas aslinya ikut terhapus. Sebaliknya, kalau data aslinya dipindah, diganti namanya, atau dihapus, shortcut-nya bisa putus.</p>
<h3>Kalau kebutuhannya begini, pilih itu</h3>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pilih</th><th>Datanya disalin?</th></tr></thead><tbody>
<tr><td>Isi database aplikasi harus ikut berubah hampir seketika, tanpa membuat proses sendiri</td><td>Mirroring</td><td>Ya, terus-menerus</td></tr>
<tr><td>Berkas besar di tempat lain, cukup dibaca</td><td>shortcut</td><td>Tidak</td></tr>
<tr><td>Tim lain butuh tabelmu di workspace mereka</td><td>shortcut</td><td>Tidak</td></tr>
<tr><td>Cukup sekali sehari, atau sumbernya tidak didukung Mirroring</td><td>Copy job atau Pipeline</td><td>Ya, menurut jadwal</td></tr>
</tbody></table></div>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk Mirroring: <i>operational database</i> (database aplikasi), <i>near real-time</i>, <i>without building pipelines</i> (tanpa membuat rangkaian sendiri). Petunjuk shortcut: <i>without copying</i> (tanpa menyalin), <i>data must remain in the source</i> (data harus tetap di tempat asalnya).</p></aside>`,
      ],
      cek: { q: `Tim keuangan butuh tabel <code>fact_sales</code> milik TokoKita di workspace mereka sendiri. Isinya harus selalu sama, dan Bayu tidak mau ada salinan kedua. Apa yang kamu pakai?`, opsi: [
        { t: "Mirroring, karena salinannya terus mengikuti perubahan sehingga isinya selalu sama.", kenapa: "Isinya memang selalu mengikuti, tapi Mirroring tetap membuat salinan. Lagi pula gunanya untuk membawa database dari luar, bukan membagi tabel antar-workspace." },
        { t: "shortcut ke tabel itu, karena yang dibuat cuma penunjuk ke data aslinya.", benar: true, kenapa: "Betul. Tim keuangan melihatnya di workspace mereka, dan datanya tetap satu." },
        { t: "Copy job tiap jam dengan incremental copy, supaya hanya baris baru yang dipindahkan.", kenapa: "Ini tetap menghasilkan salinan kedua, dan isinya bisa tertinggal sampai satu jam." },
      ] },
      latihan: ["fabric-01-21"],
    },
    {
      title: "Keranjang penuh, tapi tidak ada yang membayar",
      topik: "Real-Time hub, Eventstream, Real-Time Dashboard, dan Activator",
      isi: [
        `<p>Promo dimulai pukul 12.00. Lima menit kemudian datanya begini:</p>
<div class="tw"><table class="t"><thead><tr><th>Dalam 5 menit</th><th>Biasanya</th><th>Sekarang</th></tr></thead><tbody>
<tr><td><code>add_to_cart</code> (barang masuk keranjang)</td><td>120</td><td>120</td></tr>
<tr><td><code>purchase</code> (pembelian selesai)</td><td>12</td><td>2</td></tr>
</tbody></table></div>
<p>Biasanya satu dari sepuluh orang jadi membeli. Sekarang satu dari enam puluh. Ada yang rusak di halaman pembayaran. Kalau tim baru tahu dari laporan besok pagi, promonya sudah lewat.</p>
<p>Untuk kejadian seperti ini, klik harus diolah selagi mengalir. Ada empat pekerjaan: menemukan alirannya, membawanya masuk, menampilkannya, dan bertindak kalau ada yang aneh.</p>
<h3>Menemukan alirannya</h3>
<p>Aplikasi Sinta sudah mengirim klik ke Azure Event Hubs, seperti yang kamu lihat di <a href="#fabric-00">Bab 1</a>. Di Fabric, semua data mengalir yang boleh kamu akses terkumpul di satu halaman bernama <dfn>Real-Time hub</dfn>. Halaman ini sudah ada tanpa perlu dibuat, satu untuk seluruh tenant. Dari sini kamu bisa memilih sebuah aliran, lalu mengolahnya atau memantaunya.</p>
<h3>Membawanya masuk</h3>
<p>Yang mengantar klik dari Azure Event Hubs ke dalam Fabric bernama <dfn>Eventstream</dfn>. Ia mengambil event dari sumber, mengubahnya di jalan kalau perlu, lalu mengirimnya ke tujuan. Semuanya disusun di layar tanpa kode. Misalnya, kamu membuang klik dari alamat kantor sendiri sebelum datanya disimpan. Satu Eventstream boleh mengirim ke beberapa tujuan sekaligus, misalnya Eventhouse untuk dianalisis dan Lakehouse untuk disimpan lama.</p>
<h3>Menampilkannya</h3>
<p>Setelah klik tersimpan di Eventhouse, Dimas membuat <dfn>Real-Time Dashboard</dfn>. Isinya kotak-kotak grafik, dan tiap kotak diisi oleh satu kueri KQL. Layarnya bisa menyegarkan diri otomatis, jadi angka 120 dan 2 tadi langsung kelihatan.</p>
<h3>Bertindak tanpa ada yang menonton</h3>
<p>Masalahnya, tidak ada yang menatap layar terus-menerus. Penjaganya bernama <dfn>Activator</dfn>. Kamu mengatur syarat dan tindakannya: kalau dalam lima menit pembelian kurang dari 5, kirim pesan ke Sinta lewat Teams, aplikasi obrolan kantor dari Microsoft. Tindakannya bisa berupa email, pesan Teams, atau menjalankan item Fabric lain seperti Pipeline dan Notebook.</p>
<p>Dirangkai dari awal sampai akhir:</p>
<ol class="alur"><li>Klik di aplikasi</li><li>Azure Event Hubs</li><li>Eventstream</li><li>Eventhouse</li><li>Real-Time Dashboard</li><li>Activator</li></ol>
<h3>Rincian yang perlu diingat</h3>
<div class="tw"><table class="t"><thead><tr><th>Item</th><th>Gunanya</th><th>Yang perlu diingat</th></tr></thead><tbody>
<tr><td>Real-Time hub</td><td>Menemukan data yang mengalir</td><td>Otomatis ada, satu per tenant. Yang tampil hanya aliran yang boleh kamu akses.</td></tr>
<tr><td>Eventstream</td><td>Mengambil, mengubah ringan, dan mengirim event</td><td>Lebih dari 35 jenis sumber. Event dijamin sampai <b>minimal sekali</b>, jadi bisa ada yang datang dua kali. Event disimpan paling lama 90 hari.</td></tr>
<tr><td>Eventhouse</td><td>Menyimpan event dan menjawab pertanyaan</td><td>Ditanya dengan KQL.</td></tr>
<tr><td>Real-Time Dashboard</td><td>Menampilkan keadaan terkini</td><td>Setiap kotak adalah kueri KQL. Orang harus melihatnya sendiri.</td></tr>
<tr><td>Activator</td><td>Bertindak saat syaratnya terpenuhi</td><td>Tanpa kode. Bisa memantau Eventstream, Real-Time Dashboard, laporan Power BI, dan kejadian di Fabric.</td></tr>
</tbody></table></div>
<p>Baris kedua penting. Karena event bisa datang dua kali, tabel tujuanmu harus siap membuang yang kembar, seperti masalah duplicate di <a href="#fabric-00">Bab 1</a>.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Kata petunjuknya cukup jelas. <i>Discover streams</i> (menemukan aliran) berarti Real-Time hub. <i>Route events to multiple destinations</i> (mengirim event ke beberapa tujuan) berarti Eventstream. <i>Notify</i> (memberi tahu) atau <i>automatically start</i> (menjalankan sendiri) berarti Activator.</p></aside>`,
      ],
      cek: { q: "Kamu ingin Sinta langsung menerima pesan Teams kalau pembelian anjlok, termasuk saat tidak ada yang membuka layar. Apa yang kamu pasang?", opsi: [
        { t: "Real-Time Dashboard yang menyegarkan diri tiap 30 detik, supaya angkanya selalu yang terbaru.", kenapa: "Angkanya memang terbaru, tapi dashboard hanya menampilkan. Kalau tidak ada yang melihat, tidak ada yang tahu." },
        { t: "Activator dengan syarat jumlah pembelian dan tindakan mengirim pesan Teams.", benar: true, kenapa: "Betul. Activator memantau sendiri dan bertindak begitu syaratnya terpenuhi." },
        { t: "Eventstream dengan dua tujuan, supaya salah satunya khusus untuk memantau jumlah pembelian.", kenapa: "Eventstream mengantar event ke tujuan. Yang menilai syarat lalu mengirim pesan adalah Activator, yang bisa menjadi salah satu tujuannya." },
      ] },
      latihan: ["fabric-01-23"],
    },
    {
      title: "Rumusnya diperbaiki di empat laporan. Yang kelima lupa.",
      topik: "Semantic model dan report Power BI",
      isi: [
        `<p>Minggu lalu Dimas sadar rumus penjualannya kurang tepat: pesanan yang belum dibayar ikut terhitung. Ia memperbaikinya. Tapi rumus itu ditulis terpisah di lima laporan, dan pagi ini hasilnya begini:</p>
<div class="tw"><table class="t"><thead><tr><th>Laporan</th><th>Penjualan 1–3 November</th></tr></thead><tbody>
<tr><td>Harian</td><td>Rp455.000</td></tr>
<tr><td>Per kota</td><td>Rp455.000</td></tr>
<tr><td>Per produk</td><td>Rp455.000</td></tr>
<tr><td>Per pelanggan</td><td>Rp455.000</td></tr>
<tr><td>Target bulanan</td><td>Rp540.000</td></tr>
</tbody></table></div>
<p>Total kelima pesanan Rp585.000. Coba cari sendiri: pesanan apa yang masih ikut terhitung di laporan terakhir?</p>
<details><summary>Lihat jawabannya</summary><p>540.000 − 455.000 = 85.000, dan itu pesanan 1005 yang masih <code>pending</code>. Rumus di laporan Target hanya membuang yang batal (585.000 − 45.000 = 540.000), belum membuang yang belum dibayar.</p></details>
<p>Memperbaiki lima tempat setiap kali ada perubahan hanya menunggu lupa berikutnya. Lebih aman kalau rumusnya ditulis <b>sekali</b>, di satu tempat yang dipakai semua laporan. Tempat itu bernama <dfn>semantic model</dfn>. Isinya:</p>
<ul>
<li>tabel yang dipakai, biasanya star schema dari lapisan gold,</li>
<li>hubungan antartabel, misalnya <code>fact_sales</code> dengan <code>dim_customer</code>,</li>
<li>rumus ukuran seperti “penjualan yang sudah dibayar”, yang di Power BI disebut <i>measure</i>,</li>
<li>nama kolom yang ramah dibaca, misalnya “Kota” dan bukan <code>city</code>.</li>
</ul>
<p>Halaman grafik dan tabel yang dilihat Bu Ratna disebut <dfn>report</dfn>. Satu report bisa terdiri dari beberapa halaman, dan setiap report mengambil angkanya dari satu semantic model. Jadi lima report tadi cukup memakai satu semantic model yang sama. Begitu rumusnya diperbaiki, kelimanya ikut benar.</p>
<h3>Bikin baru, atau pakai yang sudah ada?</h3>
<p>Report tidak harus satu workspace dengan semantic model-nya. Tim keuangan boleh membuat report di workspace mereka sendiri memakai semantic model penjualan milik Dimas, asalkan diberi izin. Orang yang membuka report itu juga butuh akses ke semantic model-nya. Tanpa akses, report-nya tidak terbuka.</p>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhannya</th><th>Pilih</th></tr></thead><tbody>
<tr><td>Report baru dengan ukuran yang sama, misalnya penjualan per minggu</td><td>Pakai semantic model yang ada</td></tr>
<tr><td>Ada satu rumus atau kolom yang kurang</td><td>Tambahkan ke semantic model yang ada, supaya report lain ikut bisa memakainya</td></tr>
<tr><td>Bidangnya memang lain, misalnya stok gudang</td><td>Buat semantic model baru</td></tr>
</tbody></table></div>
<h3>Tiga layar yang namanya mirip</h3>
<div class="tw"><table class="t"><thead><tr><th>Nama</th><th>Isinya</th><th>Datanya dari</th></tr></thead><tbody>
<tr><td>report (Power BI)</td><td>Satu atau beberapa halaman grafik yang bisa disaring dan diklik.</td><td>Satu semantic model</td></tr>
<tr><td>dashboard (Power BI)</td><td>Satu halaman ringkasan. Kotaknya bisa diambil dari beberapa report.</td><td>Satu atau beberapa report dan semantic model</td></tr>
<tr><td>Real-Time Dashboard</td><td>Kotak-kotak yang memantau keadaan terkini.</td><td>Kueri KQL ke Eventhouse</td></tr>
</tbody></table></div>
<h3>Bagianmu dan bagian Dimas</h3>
<p>Sebagai data engineer, kamu menyiapkan tabel gold yang rapi. Dimas membuat semantic model dan report di atasnya. Kalau tabelmu punya pesanan kembar, semantic model sebaik apa pun akan menampilkan angka yang salah.</p>
<p>Satu perubahan perlu kamu tahu, karena banyak tutorial lama masih menyebutnya. Dulu setiap Lakehouse dan Warehouse baru otomatis dibuatkan semantic model bawaan. <b>Sejak 5 September 2025 tidak lagi.</b> Kamu membuatnya sendiri dan memilih tabel mana yang dimasukkan.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Memperbaiki angka di report saat yang salah sebenarnya rumus di semantic model. Report yang satu jadi benar, sedangkan report lain yang memakai model yang sama tetap salah.</p></aside>`,
      ],
      cek: { q: "Dimas punya sembilan report penjualan. Bu Ratna minta ongkos kirim tidak lagi dihitung sebagai penjualan. Di mana rumusnya sebaiknya diubah?", opsi: [
        { t: "Di setiap report satu per satu, supaya pemilik tiap report bisa memeriksa hasilnya sendiri.", kenapa: "Sembilan perubahan berarti sembilan kesempatan untuk lupa. Inilah yang terjadi pada laporan Target tadi." },
        { t: "Di dashboard Power BI, supaya kotak ringkasan yang dilihat Bu Ratna langsung menampilkan angka baru.", kenapa: "Kotak di dashboard mengambil isinya dari report. Rumusnya tidak disimpan di sana." },
        { t: "Di semantic model yang dipakai kesembilan report itu, cukup satu kali.", benar: true, kenapa: "Betul. Semua report membaca rumus yang sama, jadi satu perubahan berlaku untuk semuanya." },
      ] },
      latihan: ["fabric-01-25"],
    },
    {
      title: "Sudah dibayar pukul 10.00, kok layar Bu Ratna belum berubah?",
      topik: "Import mode, DirectQuery, dan Direct Lake",
      isi: [
        `<p>Hari ini kamu memperbarui <code>wh_gold</code> di siang hari. Pesanan 1006 senilai Rp145.000 dibayar pukul 10.00 dan sudah masuk <code>wh_gold</code> pukul 10.05. Pukul 10.10 Bu Ratna membuka tiga report dengan rumus yang sama. Angkanya tidak kompak:</p>
<div class="tw"><table class="t"><thead><tr><th>Report</th><th>Angka pukul 10.10</th></tr></thead><tbody>
<tr><td>A</td><td>Rp455.000</td></tr>
<tr><td>B</td><td>Rp600.000</td></tr>
<tr><td>C</td><td>Rp600.000</td></tr>
</tbody></table></div>
<p>Rumusnya sama, tabelnya sama. Bedanya ada pada <b>cara semantic model mengambil data</b> dari tabel itu.</p>
<h3>Report A menyalin dulu</h3>
<p>Semantic model A menyimpan salinan datanya sendiri di memori, ruang kerja komputer yang paling cepat dibaca. Salinan itu diperbarui pukul 06.00, saat 1006 belum ada. Sampai pembaruan berikutnya, angkanya tetap Rp455.000. Cara ini disebut <dfn>Import mode</dfn>. Memperbarui salinannya disebut <i>refresh</i>.</p>
<h3>Report B bertanya setiap kali</h3>
<p>Semantic model B tidak menyimpan data. Setiap grafik dibuka, ia mengirim pertanyaan ke <code>wh_gold</code> dan menunggu jawabannya. Pukul 10.10 tabelnya sudah berisi 1006, jadi hasilnya 455.000 + 145.000 = Rp600.000. Cara ini disebut <dfn>DirectQuery</dfn>. Angkanya paling baru, tapi setiap klik membebani sumbernya, dan cepat lambatnya tergantung sumber itu.</p>
<h3>Report C membaca tabel di OneLake langsung</h3>
<p>Semantic model C juga tidak menyimpan salinan. Bedanya, ia memuat kolom yang dibutuhkan langsung dari berkas tabel Delta di OneLake ke memori. Begitu tabelnya berubah, ia cukup diberi tahu berkas mana yang terbaru, dan itu biasanya selesai dalam hitungan detik. Cara ini disebut <dfn>Direct Lake</dfn>, dan hanya ada kalau kamu punya capacity Fabric.</p>
<h3>Bandingkan</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Import mode</th><th>DirectQuery</th><th>Direct Lake</th></tr></thead><tbody>
<tr><td>Datanya di mana</td><td>Salinan di dalam semantic model</td><td>Tetap di sumber</td><td>Tetap di OneLake, dimuat ke memori saat perlu</td></tr>
<tr><td>Kapan angka baru muncul</td><td>Setelah refresh</td><td>Saat grafik dibuka</td><td>Tidak lama setelah tabel Delta-nya berubah</td></tr>
<tr><td>Kecepatan membuka</td><td>Cepat</td><td>Tergantung sumbernya</td><td>Mendekati Import</td></tr>
<tr><td>Sumber yang didukung</td><td>Hampir semua</td><td>Yang mendukung DirectQuery</td><td>Tabel Delta di OneLake</td></tr>
<tr><td>Cocok untuk</td><td>Data tidak terlalu besar, cukup diperbarui beberapa kali sehari</td><td>Angka harus selalu terbaru, dan sumbernya kuat</td><td>Tabel besar di Lakehouse atau Warehouse</td></tr>
</tbody></table></div>
<p>Rincian yang perlu diingat:</p>
<ul>
<li>Refresh terjadwal untuk Import dibatasi <b>8 kali sehari</b> dengan lisensi Pro di shared capacity, dan <b>48 kali sehari</b> di capacity Fabric, Premium, atau dengan PPU. Menekan <b>Refresh now</b> sendiri tidak ikut dihitung.</li>
<li>Direct Lake punya pengaturan <i>Keep your Direct Lake data up to date</i> yang menyala sejak awal. Matikan kalau kamu ingin angka baru tampil hanya setelah semua tabel selesai diperbarui.</li>
<li>Direct Lake tidak bisa dibuat di My workspace.</li>
</ul>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira DirectQuery atau Direct Lake selalu menampilkan keadaan di aplikasi. Angkanya tidak akan lebih baru daripada isi tabel yang dibaca. Kalau <code>wh_gold</code> diisi pukul 01.00, pesanan pukul 10.00 belum ada di mode mana pun.</p></aside>`,
      ],
      cek: { q: `Besoknya <code>wh_gold</code> kembali diisi hanya sekali, pukul 01.00. Satu pesanan dibayar pukul 10.00. Pukul 10.10 Bu Ratna membuka report DirectQuery. Apakah pesanan itu terlihat?`, opsi: [
        { t: "Ya, karena DirectQuery bertanya langsung ke sumbernya setiap kali grafik dibuka.", kenapa: `Benar bahwa ia bertanya setiap kali. Tapi sumbernya adalah <code>wh_gold</code>, bukan database aplikasi, dan <code>wh_gold</code> belum berisi pesanan itu.` },
        { t: "Belum, karena DirectQuery harus menunggu jadwal refresh berikutnya seperti Import.", kenapa: "Kesimpulannya benar, alasannya tidak. DirectQuery tidak menunggu jadwal refresh. Yang belum baru adalah tabelnya." },
        { t: `Belum, karena tabel di <code>wh_gold</code> sendiri baru berisi data sampai pukul 01.00.`, benar: true, kenapa: "Betul. Mode laporan tidak bisa menampilkan sesuatu yang belum ada di tabelnya." },
      ] },
      latihan: ["fabric-01-26"],
    },
    {
      title: "Satu pertanyaan Bu Ratna, dua gaya menulis",
      topik: "Bentuk T-SQL, Spark SQL, dan PySpark",
      isi: [
        `<p>“Berapa total pesanan yang sudah dibayar, per kota?” Itu permintaan pertama Bu Ratna, dan layarnya akan kamu bangun dari sini. Jawab dulu dengan tangan. Ini datanya:</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>customer_id</th><th>status</th><th>total_amount</th></tr></thead><tbody>
<tr><td>1001</td><td>C01</td><td>paid</td><td>170000</td></tr>
<tr><td>1002</td><td>C02</td><td>paid</td><td>30000</td></tr>
<tr><td>1003</td><td>C01</td><td>cancelled</td><td>45000</td></tr>
<tr><td>1004</td><td>C03</td><td>paid</td><td>255000</td></tr>
<tr><td>1005</td><td>C02</td><td>pending</td><td>85000</td></tr>
</tbody></table></div>
<div class="tw"><table class="t"><thead><tr><th>customer_id</th><th>name</th><th>city</th></tr></thead><tbody>
<tr><td>C01</td><td>Andi</td><td>Bandung</td></tr>
<tr><td>C02</td><td>Budi</td><td>Surabaya</td></tr>
<tr><td>C03</td><td>Citra</td><td>Medan</td></tr>
</tbody></table></div>
<p>Tanpa sadar kamu melakukan empat langkah: membuang yang belum dibayar, mencari kota tiap pelanggan, mengelompokkan per kota, lalu menjumlahkan. Hasilnya:</p>
<div class="tw"><table class="t"><thead><tr><th>city</th><th>total</th></tr></thead><tbody>
<tr><td>Bandung</td><td>170000</td></tr>
<tr><td>Surabaya</td><td>30000</td></tr>
<tr><td>Medan</td><td>255000</td></tr>
</tbody></table></div>
<p>Semua bahasa di Fabric melakukan empat langkah yang sama. Hanya cara menulisnya yang berbeda. <b>Kamu belum perlu menghafal satu pun.</b> Cukup kenali bentuknya.</p>
<h3>Gaya pertama: SQL</h3>
<pre class="sql"><code>SELECT c.city, SUM(o.total_amount) AS total
FROM orders AS o
JOIN customers AS c ON c.customer_id = o.customer_id
WHERE o.status = 'paid'
GROUP BY c.city;</code></pre>
<p>Baca mulai dari baris kedua:</p>
<ul>
<li><code>FROM orders AS o</code>: mulai dari tabel pesanan, disingkat <code>o</code>.</li>
<li><code>JOIN customers …</code>: pasangkan tiap pesanan dengan pelanggannya, supaya kotanya ketahuan.</li>
<li><code>WHERE o.status = 'paid'</code>: sisakan yang sudah dibayar.</li>
<li><code>GROUP BY c.city</code>: kumpulkan per kota.</li>
<li><code>SELECT … SUM(…)</code>: tampilkan kota dan jumlah uangnya. Baris ini ditulis paling atas, tapi dibaca belakangan.</li>
</ul>
<p>Kode yang sama persis bisa dikerjakan dua mesin. Di Warehouse, SQL analytics endpoint, dan SQL database, ia dibaca sebagai T-SQL. Di Notebook, dalam sel yang bahasanya diatur ke Spark SQL, ia dikerjakan oleh Spark. Untuk pertanyaan sederhana seperti ini tulisannya sama. Perbedaannya baru terasa di hal-hal kecil. Untuk mengambil 10 baris saja, T-SQL menulis <code>SELECT TOP (10)</code> di awal, sedangkan Spark SQL menulis <code>LIMIT 10</code> di akhir.</p>
<h3>Gaya kedua: PySpark</h3>
<pre class="py"><code>from pyspark.sql import functions as F
orders = spark.read.table("orders")
customers = spark.read.table("customers")
hasil = (
    orders.filter(orders.status == "paid")
    .join(customers, "customer_id")
    .groupBy("city")
    .agg(F.sum("total_amount").alias("total"))
)
display(hasil)</code></pre>
<p>Perhatikan titik di awal baris. Setiap titik berarti “lalu”: ambil pesanan, <i>lalu</i> gabungkan, <i>lalu</i> kelompokkan, <i>lalu</i> jumlahkan. Urutan tulisannya sama dengan urutan yang kamu lakukan dengan tangan tadi.</p>
<div class="tw"><table class="t"><thead><tr><th>Langkah</th><th>Di SQL</th><th>Di PySpark</th></tr></thead><tbody>
<tr><td>Buang yang belum dibayar</td><td><code>WHERE o.status = 'paid'</code></td><td><code>.filter(orders.status == "paid")</code></td></tr>
<tr><td>Cari kotanya</td><td><code>JOIN customers … ON …</code></td><td><code>.join(customers, "customer_id")</code></td></tr>
<tr><td>Kelompokkan</td><td><code>GROUP BY c.city</code></td><td><code>.groupBy("city")</code></td></tr>
<tr><td>Jumlahkan</td><td><code>SUM(o.total_amount) AS total</code></td><td><code>.agg(F.sum("total_amount").alias("total"))</code></td></tr>
</tbody></table></div>
<p>Dua hal kecil yang sering bikin bingung. PySpark memakai dua tanda sama dengan (<code>==</code>) untuk membandingkan, SQL cukup satu. Dan <code>spark</code> tidak perlu disiapkan, karena Notebook sudah menyediakannya sejak dibuka.</p>
<p>Mana yang lebih baik? Hasilnya sama, dan di Notebook keduanya dikerjakan oleh Spark. Pilih yang lebih mudah dibaca oleh timmu.</p>
<h3>Sekarang datanya bertambah</h3>
<p>Pesanan 1006 masuk: pelanggan C01, status paid, nilainya 145000. Kodenya tidak diubah sama sekali. Baris hasil mana yang berubah, dan jadi berapa?</p>
<details><summary>Lihat hitungannya</summary><p>Hanya Bandung, karena C01 adalah Andi: 170.000 + 145.000 = 315.000. Surabaya dan Medan tetap. Kodenya tidak perlu disentuh, karena yang kamu tulis adalah aturannya, bukan angkanya.</p></details>`,
      ],
      cek: { q: `Kalau baris <code>WHERE o.status = 'paid'</code> dihapus dari kode SQL tadi, berapa angka untuk Bandung?`, opsi: [
        { t: "Rp170.000, karena pesanan yang batal tidak punya nilai.", kenapa: `Pesanan 1003 berstatus batal, tapi kolom <code>total_amount</code>-nya tetap berisi 45.000. Komputer tidak tahu itu tidak boleh dihitung.` },
        { t: "Rp215.000, karena pesanan 1003 yang batal ikut dijumlahkan.", benar: true, kenapa: "Betul. 1001 (170.000) ditambah 1003 (45.000). Tanpa saringan, semua pesanan Andi dihitung." },
        { t: `Kodenya gagal, karena <code>GROUP BY</code> butuh <code>WHERE</code> di atasnya.`, kenapa: `<code>WHERE</code> boleh tidak ada. Kodenya tetap jalan, dan justru itu bahayanya: angkanya keluar, tapi salah.` },
      ] },
      latihan: ["fabric-01-28"],
    },
    {
      title: "Dimas mengirim potongan kode. Bahasa apa ini?",
      topik: "Bentuk KQL dan Power Query M, dan cara mengenali kelima bahasa",
      isi: [
        `<p>Dimas mengirim dua potong kode lewat pesan, tanpa keterangan. “Ini menghitung total per kota juga, tapi aku lupa yang mana dijalankan di mana.” Pertanyaannya sama dengan bagian sebelumnya. Yang pertama:</p>
<pre class="kql"><code>orders
| where status == "paid"
| join kind=inner customers on customer_id
| summarize total = sum(total_amount) by city</code></pre>
<p>Ini KQL. Cirinya garis tegak <code>|</code> di awal baris. Baris pertama biasanya nama tabel. Setiap garis tegak berarti “hasil di atas diteruskan ke langkah ini”. Jadi: ambil <code>orders</code>, sisakan yang sudah dibayar, pasangkan dengan <code>customers</code>, lalu jumlahkan per kota. Hasilnya sama: Bandung 170.000, Surabaya 30.000, Medan 255.000.</p>
<aside class="tips"><p>Tulisan <code>kind=inner</code> di baris ketiga jangan dibuang. Tanpa itu, KQL lebih dulu membuang baris kembar di tabel kiri menurut kolom penghubungnya. Kalau pesanan 1006 sudah masuk, Andi punya dua pesanan yang sudah dibayar, dan salah satunya akan hilang dari hitungan.</p></aside>
<p>Yang kedua:</p>
<pre class="file"><code>let
    Paid = Table.SelectRows(orders, each [status] = "paid"),
    Joined = Table.NestedJoin(Paid, {"customer_id"}, customers, {"customer_id"}, "c", JoinKind.Inner),
    WithCity = Table.ExpandTableColumn(Joined, "c", {"city"}),
    Result = Table.Group(WithCity, {"city"}, {{"total", each List.Sum([total_amount]), type number}})
in
    Result</code></pre>
<p>Ini Power Query M, bahasa di balik Dataflow Gen2. Cirinya diawali <code>let</code> dan diakhiri <code>in</code>. Setiap baris di antaranya satu langkah yang diberi nama, dan langkah berikutnya memakai nama itu:</p>
<ul>
<li><code>Paid</code>: pesanan yang sudah dibayar.</li>
<li><code>Joined</code>: <code>Paid</code> dipasangkan dengan <code>customers</code>. Hasil pasangannya ditaruh di satu kolom bernama <code>c</code>.</li>
<li><code>WithCity</code>: kolom <code>c</code> dibuka, lalu diambil <code>city</code>-nya saja.</li>
<li><code>Result</code>: dikelompokkan per kota dan dijumlahkan.</li>
</ul>
<p>Kelihatannya paling rumit, tapi Dimas tidak mengetiknya. Setiap baris muncul sendiri setelah ia mengklik satu perintah di layar Power Query.</p>
<p>Langkahnya tetap sama dengan yang kamu kerjakan dengan tangan. Di kedua bahasa ini, mengelompokkan dan menjumlahkan kebetulan jadi satu perintah:</p>
<div class="tw"><table class="t"><thead><tr><th>Langkah</th><th>KQL</th><th>Power Query M</th></tr></thead><tbody>
<tr><td>Buang yang belum dibayar</td><td><code>| where status == "paid"</code></td><td><code>Table.SelectRows(…)</code></td></tr>
<tr><td>Cari kotanya</td><td><code>| join kind=inner customers …</code></td><td><code>Table.NestedJoin(…)</code>, lalu <code>Table.ExpandTableColumn(…)</code></td></tr>
<tr><td>Kelompokkan dan jumlahkan</td><td><code>| summarize … by city</code></td><td><code>Table.Group(…)</code> dengan <code>List.Sum</code></td></tr>
</tbody></table></div>
<p>Dua sifat yang perlu diingat. Pertama, KQL dan Power Query M sama-sama membedakan huruf besar dan kecil, jadi <code>Orders</code> dan <code>orders</code> dianggap dua nama berbeda. Kedua, kueri KQL hanya membaca. Menjalankannya berkali-kali tidak mengubah isi tabel.</p>
<h3>Kenali dari bentuknya</h3>
<div class="tw"><table class="t"><thead><tr><th>Kalau kamu melihat</th><th>Itu bahasa</th><th>Biasanya dijalankan di</th></tr></thead><tbody>
<tr><td><code>SELECT … FROM … GROUP BY</code>, dengan <code>TOP (10)</code></td><td>T-SQL</td><td>Warehouse, SQL analytics endpoint, SQL database</td></tr>
<tr><td><code>SELECT … FROM … GROUP BY</code>, dengan <code>LIMIT 10</code></td><td>Spark SQL</td><td>Notebook</td></tr>
<tr><td>Titik berantai: <code>.filter(…).groupBy(…)</code></td><td>PySpark</td><td>Notebook, Spark job definition</td></tr>
<tr><td>Garis tegak di awal baris: <code>| where … | summarize …</code></td><td>KQL</td><td>KQL queryset, Real-Time Dashboard</td></tr>
<tr><td><code>let … in</code>, dengan <code>Table.SelectRows</code></td><td>Power Query M</td><td>Dataflow Gen2</td></tr>
</tbody></table></div>
<p>Tabel ini berguna juga saat membaca soal. Kode di soal menunjukkan mesinnya, dan mesinnya menunjukkan tempat simpannya. Kalau kodenya berisi garis tegak, datanya hampir pasti ada di Eventhouse.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Menyalin kueri T-SQL dengan <code>TOP</code> ke sel Spark SQL, atau sebaliknya, lalu mengira datanya yang bermasalah. Keduanya sama-sama SQL, tapi tidak semua katanya sama.</p></aside>`,
      ],
      cek: { q: `Kamu menemukan kode <code>web_events | where event_type == "purchase" | summarize total = count() by product_id</code>. Di mana kode ini dijalankan?`, opsi: [
        { t: "Di sel Notebook, karena memakai dua tanda sama dengan seperti PySpark.", kenapa: "Dua tanda sama dengan memang ada di PySpark juga. Pembedanya garis tegak: PySpark merangkai langkah dengan titik." },
        { t: "Di Dataflow Gen2, karena langkahnya berurutan dari atas ke bawah.", kenapa: `Langkah Power Query M ditulis di antara <code>let</code> dan <code>in</code>, dan tiap langkah punya nama.` },
        { t: "Di KQL queryset, karena langkahnya dirangkai dengan garis tegak.", benar: true, kenapa: "Betul. Diawali nama tabel lalu garis tegak adalah ciri khas KQL." },
      ] },
      latihan: ["fabric-01-30"],
    },
    {
      title: "“Fabric-nya bermasalah,” kata tiga orang sekaligus",
      topik: "Monitor hub, Capacity Metrics app, dan domain",
      isi: [
        `<p>Kamis pagi Bayu menerima tiga pesan dalam sepuluh menit:</p>
<ul>
<li>Kamu: “Proses semalam jalan atau tidak, ya?”</li>
<li>Dimas: “Semua laporan lambat sejak pukul 10.”</li>
<li>Bu Ratna: “Kita punya 60 workspace. Yang mana milik keuangan?”</li>
</ul>
<p>Ketiganya terdengar seperti satu masalah. Sebenarnya tiga, dan masing-masing punya tempat sendiri untuk dijawab.</p>
<h3>“Prosesnya jalan atau tidak?”</h3>
<p>Pertanyaanmu dijawab oleh <dfn>Monitor hub</dfn>, daftar pekerjaan yang sedang dan sudah berjalan: Pipeline, Notebook, Dataflow Gen2, Copy job, refresh semantic model, dan lainnya. Kamu membukanya lewat <b>Monitor</b> di panel kiri. Setiap baris punya status, misalnya <i>In progress</i>, <i>Succeeded</i>, atau <i>Failed</i>, dan daftarnya bisa disaring menurut waktu, jenis item, status, dan workspace. Semua pengguna boleh membukanya, tapi yang terlihat hanya pekerjaan dari item yang boleh ia lihat. Daftarnya tidak memperbarui diri, jadi klik <b>Reload</b> dulu sebelum menyimpulkan. Per Desember 2026 tampilan barunya masih preview. Tampilan baru itu juga punya halaman <b>Capacities</b> untuk pengurus, isinya kesehatan capacity secara keseluruhan. Untuk tahu item mana yang paling boros, tetap pakai alat di bawah ini.</p>
<h3>“Kenapa semuanya lambat?”</h3>
<p>Monitor hub bilang semua pekerjaan berhasil, tapi laporannya tetap lambat. Berarti yang perlu dilihat adalah pemakaian CU. <dfn>Capacity Metrics app</dfn> menampilkannya: item mana yang paling banyak memakan jatah, dan pada jam berapa. Bentuknya laporan Power BI yang dipasang sendiri oleh pengurus capacity, dan pemasangnya butuh lisensi Pro, PPU, atau masa coba Power BI. Halaman tenaga olahnya memuat 14 hari terakhir, halaman ruang simpannya 30 hari. Datanya terlambat sekitar 10 sampai 15 menit, jadi kejadian lima menit lalu belum tampak.</p>
<h3>“Yang mana milik keuangan?”</h3>
<p>Workspace bisa dikelompokkan menurut bidang usahanya: Penjualan, Keuangan, Gudang. Satu kelompok disebut <dfn>domain</dfn>. Begitu sebuah workspace dimasukkan ke domain Keuangan, semua item di dalamnya ikut bertanda Keuangan, dan orang bisa menyaringnya di OneLake catalog. Hanya Fabric administrator yang bisa membuat domain baru.</p>
<p>Ada satu salah paham yang sering terjadi. <b>Domain tidak mengubah siapa yang boleh membuka apa.</b> Memasukkan workspace ke domain Keuangan tidak menyembunyikannya dari tim lain, dan tidak memberi tim keuangan akses baru. Itu tetap urusan peran workspace dan izin.</p>
<h3>Domain juga bisa punya aturan sendiri</h3>
<p>Ingat tenant setting yang bisa didelegasikan? Domain adalah salah satu penerimanya. Bayu bisa menunjuk pengurus untuk domain Keuangan, lalu mengizinkannya mengganti sebagian setting khusus untuk domain itu. Sebagian setting lain bisa dititipkan ke pengurus capacity.</p>
<div class="tw"><table class="t"><thead><tr><th>Pertanyaannya</th><th>Buka</th><th>Yang tidak dijawab di sana</th></tr></thead><tbody>
<tr><td>Pekerjaan mana yang gagal, dan kapan?</td><td>Monitor hub</td><td>Berapa banyak CU yang dihabiskan tiap item</td></tr>
<tr><td>Siapa yang menghabiskan jatah CU?</td><td>Capacity Metrics app</td><td>Kenapa sebuah Notebook gagal</td></tr>
<tr><td>Data ini milik bidang apa?</td><td>domain</td><td>Siapa saja yang boleh membukanya</td></tr>
</tbody></table></div>
<aside class="soal"><p><b>Di soal ujian.</b> Soal suka menukar ketiganya. <i>Which run failed</i> (jalan mana yang gagal) mengarah ke Monitor hub. <i>Which item consumes the most CUs</i> (item mana yang paling banyak memakai CU) mengarah ke Capacity Metrics app. <i>Group workspaces by department</i> (kelompokkan workspace per departemen) mengarah ke domain.</p></aside>`,
      ],
      cek: { q: "Bayu memasukkan workspace Gaji ke domain Keuangan dan berharap tim lain tidak bisa lagi membukanya. Berhasilkah?", opsi: [
        { t: "Berhasil, karena hanya anggota domain Keuangan yang bisa melihat isi domain itu.", kenapa: "Kedengarannya masuk akal, tapi domain hanya pengelompokan. Orang yang sudah punya peran di workspace Gaji tetap bisa masuk." },
        { t: "Belum. Domain hanya mengelompokkan, aksesnya tetap diatur lewat peran workspace.", benar: true, kenapa: "Betul. Untuk membatasi, Bayu harus mengeluarkan orang yang tidak berhak dari workspace itu." },
        { t: "Berhasil, asalkan capacity-nya juga dipindahkan ke capacity khusus keuangan.", kenapa: "Capacity memisahkan tenaga dan tagihan. Sama seperti domain, ia tidak menentukan siapa yang boleh membuka workspace." },
      ] },
      latihan: ["fabric-01-32"],
    },
    {
      title: "Mengikuti pesanan 1006 sampai ke layar Bu Ratna",
      topik: "Rangkaian lengkap dari database aplikasi sampai report",
      cakup: ["2.4"],
      isi: [
        `<p>Jumat pagi. Layar yang diminta Bu Ratna di hari pertama sudah jadi. Total penjualannya naik dari Rp455.000 kemarin menjadi Rp600.000 hari ini. “Yang Rp145.000 ini dari mana?” tanyanya. Kamu bisa menjawabnya dengan mengikuti satu pesanan.</p>
<ol class="alur"><li>Database aplikasi</li><li>mirrored database</li><li>lh_silver</li><li>wh_gold</li><li>semantic model</li><li>report</li></ol>
<ol>
<li><b>4 November, 10.00.</b> Andi di Bandung membayar pesanan 1006: satu Kopi Gayo dan dua Teh Melati, Rp145.000. Barisnya tersimpan di database aplikasi.</li>
<li><b>Beberapa saat kemudian.</b> Mirroring menangkap baris itu dan menerapkannya di mirrored database. Belum ada yang mengolahnya.</li>
<li><b>5 November, 01.00.</b> Pipeline malam mulai. Langkah pertamanya menjalankan Notebook. Spark membaca mirrored database, membersihkan datanya, dan menulis ke <code>lh_silver</code>.</li>
<li><b>01.10.</b> Notebook berhasil, jadi langkah kedua boleh jalan. Skrip T-SQL memperbarui <code>fact_sales</code> dan tabel dimensi di <code>wh_gold</code> sebagai satu kesatuan.</li>
<li><b>Sesaat setelahnya.</b> Semantic model memakai Direct Lake. Ia mengenali berkas terbaru di OneLake tanpa menyalin ulang.</li>
<li><b>06.00.</b> Bu Ratna membuka report. Angkanya sudah termasuk 1006.</li>
</ol>
<div class="tw"><table class="t"><thead><tr><th>Kota</th><th>Kemarin</th><th>Hari ini</th></tr></thead><tbody>
<tr><td>Bandung</td><td>Rp170.000</td><td>Rp315.000</td></tr>
<tr><td>Surabaya</td><td>Rp30.000</td><td>Rp30.000</td></tr>
<tr><td>Medan</td><td>Rp255.000</td><td>Rp255.000</td></tr>
<tr><td><b>Total</b></td><td><b>Rp455.000</b></td><td><b>Rp600.000</b></td></tr>
</tbody></table></div>
<p>Hanya Bandung yang berubah, 170.000 + 145.000 = 315.000. Itu jawaban untuk Bu Ratna.</p>
<p>Klik Andi di aplikasi menempuh jalan lain pada saat yang sama: Azure Event Hubs, Eventstream, Eventhouse, lalu Real-Time Dashboard. Satu pembeli, dua jalur, karena kebutuhannya berbeda. Laporan penjualan cukup tiap pagi. Pemantauan promo tidak bisa menunggu.</p>
<h3>Kalau angkanya salah, mundur satu per satu</h3>
<p>Peta ini juga alat mencari kesalahan. Mulai dari layar, lalu mundur sampai ketemu tempat terakhir yang masih benar:</p>
<div class="tw"><table class="t"><thead><tr><th>Periksa</th><th>Kalau di sini sudah benar, masalahnya ada di</th></tr></thead><tbody>
<tr><td>Rumus di semantic model</td><td>Saringan yang sedang dipakai di report</td></tr>
<tr><td>Tabel di <code>wh_gold</code></td><td>Semantic model atau pembaruannya</td></tr>
<tr><td>Tabel di <code>lh_silver</code></td><td>Skrip T-SQL yang mengisi <code>wh_gold</code></td></tr>
<tr><td>mirrored database</td><td>Notebook pembersih, atau Pipeline yang tidak jalan. Cek di Monitor hub.</td></tr>
<tr><td>Database aplikasi</td><td>Mirroring. Cek apakah capacity-nya sedang dijeda.</td></tr>
</tbody></table></div>
<h3>Semua item, menurut pekerjaannya</h3>
<div class="tw"><table class="t"><thead><tr><th>Pekerjaan</th><th>Item</th><th>Cara memakainya</th></tr></thead><tbody>
<tr><td>Memindahkan</td><td>Copy job, Mirroring, shortcut</td><td>Diatur di layar, tanpa kode</td></tr>
<tr><td>Menyimpan</td><td>Lakehouse, Warehouse, SQL database, Eventhouse</td><td>Spark, T-SQL, T-SQL, KQL</td></tr>
<tr><td>Mengolah</td><td>Notebook, Spark job definition, Dataflow Gen2, KQL queryset</td><td>Kode Spark, berkas kode, klik di Power Query, KQL</td></tr>
<tr><td>Mengatur urutan</td><td>Pipeline, Apache Airflow job</td><td>Disusun di layar, ditulis dalam Python</td></tr>
<tr><td>Menangani data yang mengalir</td><td>Real-Time hub, Eventstream, Real-Time Dashboard, Activator</td><td>Hampir semuanya tanpa kode. Dashboard-nya memakai KQL.</td></tr>
<tr><td>Menampilkan</td><td>semantic model, report</td><td>Power BI</td></tr>
</tbody></table></div>
<p>Kalau suatu nama masih terasa kabur, ingat kejadiannya, bukan definisinya. Eventhouse: dua juta klik dan lima menit terakhir. Warehouse: tiga tabel yang harus berubah bersama. Pipeline: pembersih yang mulai terlalu cepat.</p>`,
      ],
      cek: { q: "Tanggal 5 November Pipeline berhenti karena Notebook-nya gagal. Sampai di mana pesanan 1006 pagi itu?", opsi: [
        { t: `Sampai <code>wh_gold</code>, karena langkah T-SQL punya jam mulainya sendiri pukul 01.10.`, kenapa: "Jam 01.10 hanya catatan kapan langkah itu kebetulan mulai. Ia menunggu Notebook berhasil, dan malam itu Notebook gagal." },
        { t: "Baru di database aplikasi, karena tanpa Pipeline tidak ada data yang masuk ke Fabric.", kenapa: "Mirroring tidak menunggu Pipeline. Ia terus mengikuti perubahan di database aplikasi selama capacity menyala." },
        { t: "Sampai mirrored database, karena Mirroring berjalan sendiri di luar Pipeline.", benar: true, kenapa: "Betul. Setelah Notebook diperbaiki, jalankan lagi Pipeline-nya, dan 1006 akan mengalir sampai report." },
      ] },
      latihan: ["fabric-01-35"],
    },
  ],
  perintah: [
    { kelompok: "Alamat di OneLake", bentuk: "abfss://<workspace>@onelake.dfs.fabric.microsoft.com/<item>.<JenisItem>/Files/<folder>/<berkas>", arti: "Alamat lengkap sebuah berkas, dengan nama. Dipakai di kode Spark." },
    { bentuk: "abfss://<GUID workspace>@onelake.dfs.fabric.microsoft.com/<GUID item>/Files/…", arti: "Bentuk yang sama dengan nomor pengenal. Tidak putus kalau namanya diganti." },
    { bentuk: "https://onelake.dfs.fabric.microsoft.com/<workspace>/<item>.<JenisItem>/Files/…", arti: "Alamat yang sama untuk alat yang berbicara lewat HTTPS." },
  ],
  tsql: [],
  summary: [
    "Fabric adalah SaaS: tidak ada server yang kamu pasang. Yang tetap jadi urusanmu adalah data dan siapa yang boleh melihatnya.",
    "Tenant setting mengatur fitur yang boleh dipakai dan bisa dibatasi ke grup. Ia bukan pengaman data, dan perubahannya bisa butuh sampai 15 menit.",
    "Angka di belakang F adalah jumlah CU. F4 yang menyala sehari penuh memberi 4 × 24 = 96 CU-jam, dibagi semua workspace di capacity itu.",
    "Trial capacity berlaku 60 hari. Isinya masih disimpan 14 hari setelah habis, dan bisa diselamatkan dengan memindahkan workspace ke capacity berbayar.",
    "Capacity membayar tenaga, lisensi membayar hak orang. Orang berlisensi Free baru bisa melihat laporan Power BI kalau capacity-nya F64 ke atas (atau trial) dan perannya Viewer.",
    "Viewer melihat dan membaca lewat SQL, Contributor membuat dan menjalankan, Member menambahkan orang, Admin mengeluarkan orang dan menghapus workspace.",
    "OneLake ada tepat satu per tenant. Tabelnya tersimpan dalam format Delta Parquet, jadi banyak mesin membaca satu salinan yang sama.",
    "Bentuk ABFS path: abfss://workspace@onelake.dfs.fabric.microsoft.com/item.JenisItem/folder/berkas. Kalau memakai GUID, workspace dan item harus sama-sama GUID.",
    "Lakehouse untuk data campuran dan Spark. Warehouse untuk T-SQL dan beberapa tabel yang berubah sebagai satu kesatuan. SQL database untuk aplikasi. Eventhouse untuk data yang mengalir dan ditanya menurut waktu.",
    "SQL analytics endpoint dibuat otomatis untuk setiap Lakehouse dan hanya bisa dipakai membaca.",
    "Copy job menyalin, Pipeline mengatur urutan, Dataflow Gen2 merapikan tanpa kode, Notebook mengolah dengan kode Spark.",
    "Mirroring terus mengikuti isi database luar. Shortcut hanya menunjuk ke data di tempat lain dan tidak menyalin apa pun.",
    "Eventstream mengantar event, Eventhouse menyimpannya, Real-Time Dashboard menampilkannya, dan Activator bertindak saat syaratnya terpenuhi.",
    "Import mode menampilkan keadaan saat refresh terakhir. DirectQuery bertanya ke sumber setiap kali. Direct Lake membaca tabel Delta langsung dari OneLake.",
    "Garis tegak di awal baris berarti KQL, titik berantai berarti PySpark, let dan in berarti Power Query M.",
    "Pekerjaan gagal dicek di Monitor hub, pemakaian CU di Capacity Metrics app. Domain hanya mengelompokkan workspace.",
  ],
  jebakan: [
    "Menganggap tiap workspace punya jatah CU sendiri. Semua workspace di capacity yang sama berebut satu jatah.",
    "Menganggap PPU memberi capacity Fabric. PPU hanya memberi fitur Power BI untuk satu orang. Lakehouse dan Notebook tetap butuh capacity F atau trial.",
    "Memakai folder atau domain untuk membatasi akses. Keduanya hanya mengelompokkan. Akses diatur lewat peran dan izin.",
    "Mengira Viewer tidak bisa membaca data. Ia bisa membaca tabel lewat SQL. Yang tidak bisa adalah membaca langsung dari OneLake atau lewat Spark.",
    "Menjalankan UPDATE lewat SQL analytics endpoint milik Lakehouse. Pintu itu hanya untuk membaca. Ubah datanya lewat Spark.",
    "Menulis ABFS path tanpa jenis item, atau mencampur nama dengan GUID.",
    "Memilih SQL database untuk laporan besar, atau Warehouse untuk aplikasi. SQL database melayani banyak perubahan kecil, Warehouse menghitung banyak baris sekaligus.",
    "Mengira data di Eventhouse otomatis bisa dibaca mesin lain lewat OneLake. Untuk Eventhouse, itu harus dinyalakan sendiri.",
    "Mengira DirectQuery dan Direct Lake selalu menampilkan keadaan di aplikasi. Angkanya tidak akan lebih baru daripada isi tabel yang dibaca.",
    "Menjeda capacity tanpa memberi tahu tim. Isinya tidak bisa dibuka, dan penyalinan Mirroring ikut berhenti.",
  ],
  lanjut: [
    { judul: "Introduction to end-to-end analytics using Microsoft Fabric", url: "https://learn.microsoft.com/en-us/training/modules/introduction-end-analytics-use-microsoft-fabric/", menit: 22 },
    { judul: "Discover and connect to data in OneLake", url: "https://microsoftlearning.github.io/mslearn-fabric/Instructions/Labs/25-discover-onelake.html", ket: "Butuh capacity Fabric berbayar atau trial. ±30 menit." },
    { judul: "Create a Microsoft Fabric Lakehouse", url: "https://microsoftlearning.github.io/mslearn-fabric/Instructions/Labs/01-lakehouse.html", ket: "Butuh capacity Fabric berbayar atau trial. ±30 menit." },
  ],
  sumber: [
    { judul: "What is Microsoft Fabric", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/microsoft-fabric-overview" },
    { judul: "About tenant settings", url: "https://learn.microsoft.com/en-us/fabric/admin/about-tenant-settings" },
    { judul: "Understand Microsoft Fabric licenses and capacity", url: "https://learn.microsoft.com/en-us/fabric/enterprise/licenses" },
    { judul: "Plan your capacity size", url: "https://learn.microsoft.com/en-us/fabric/enterprise/plan-capacity" },
    { judul: "Understand capacity throttling and smoothing", url: "https://learn.microsoft.com/en-us/fabric/enterprise/throttling" },
    { judul: "Fabric trial capacity", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/fabric-trial" },
    { judul: "Pause and resume your Fabric capacity", url: "https://learn.microsoft.com/en-us/fabric/enterprise/pause-resume" },
    { judul: "On-Demand Billing overview (preview)", url: "https://learn.microsoft.com/en-us/fabric/enterprise/on-demand-billing" },
    { judul: "Workspaces in Microsoft Fabric and Power BI", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/workspaces" },
    { judul: "Create a workspace", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/create-workspaces" },
    { judul: "Roles in workspaces in Microsoft Fabric", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/roles-workspaces" },
    { judul: "OneLake, the unified data lake", url: "https://learn.microsoft.com/en-us/fabric/onelake/onelake-overview" },
    { judul: "How do I connect to OneLake?", url: "https://learn.microsoft.com/en-us/fabric/onelake/onelake-access-api" },
    { judul: "What is a lakehouse?", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-overview" },
    { judul: "What is the SQL analytics endpoint for a lakehouse?", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-sql-analytics-endpoint" },
    { judul: "Fabric decision guide: choose a data store", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-data-store" },
    { judul: "Warehouse and Lakehouse: A Decision Guide", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-lakehouse-warehouse" },
    { judul: "SQL database Overview", url: "https://learn.microsoft.com/en-us/fabric/database/sql/overview" },
    { judul: "Eventhouse overview", url: "https://learn.microsoft.com/en-us/fabric/real-time-intelligence/eventhouse" },
    { judul: "Fabric decision guide: copy activity, dataflow, Eventstream, or Spark", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-pipeline-dataflow-spark" },
    { judul: "Apache Spark job definition", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/spark-job-definition" },
    { judul: "Pipeline Overview", url: "https://learn.microsoft.com/en-us/fabric/data-factory/pipeline-overview" },
    { judul: "What is Copy job in Data Factory", url: "https://learn.microsoft.com/en-us/fabric/data-factory/what-is-copy-job" },
    { judul: "Mirroring", url: "https://learn.microsoft.com/en-us/fabric/mirroring/overview" },
    { judul: "Unify Data Sources With OneLake Shortcuts", url: "https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts" },
    { judul: "What Is Real-Time Intelligence in Microsoft Fabric?", url: "https://learn.microsoft.com/en-us/fabric/real-time-intelligence/overview" },
    { judul: "Microsoft Fabric Eventstreams Overview", url: "https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/overview" },
    { judul: "What is Fabric Activator?", url: "https://learn.microsoft.com/en-us/fabric/real-time-intelligence/data-activator/activator-introduction" },
    { judul: "Power BI Semantic Models", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/semantic-models" },
    { judul: "Semantic model modes in the Power BI service", url: "https://learn.microsoft.com/en-us/power-bi/connect-data/service-dataset-modes-understand" },
    { judul: "Direct Lake overview", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/direct-lake-overview" },
    { judul: "Data refresh in Power BI", url: "https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-data" },
    { judul: "What Is Monitor Hub in Microsoft Fabric?", url: "https://learn.microsoft.com/en-us/fabric/admin/monitoring-hub" },
    { judul: "What is the Microsoft Fabric Capacity Metrics app?", url: "https://learn.microsoft.com/en-us/fabric/enterprise/metrics-app" },
    { judul: "Domains", url: "https://learn.microsoft.com/en-us/fabric/governance/domains" },
  ],
  drills,
};
