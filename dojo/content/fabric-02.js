// Bagian Fabric, dibuat dari bab persiapan ujian DP-700 yang faktanya diperiksa ke dokumentasi resmi pada 28 Des 2026. Daftar halaman resminya ada di sumber.
import { drills } from "./soal/fabric-02.js";

export default {
  id: "fabric-02",
  part: "fabric",
  title: "Lakehouse dan mesin Spark",
  topik: "Folder Tables, folder Files, dan tabel Delta, Load to Tables dan cara lain memasukkan data, Managed table, external table, dan DROP TABLE, Lakehouse schema: mengelompokkan tabel, SQL analytics endpoint yang hanya-baca, Cara kerja Spark: driver, executor, node, cluster, dan task",
  lead: "Kamu sudah tahu Fabric itu apa dan isinya apa saja. Sekarang kita mulai bekerja di dalamnya.",
  pembuka: `<p>Kamu sudah tahu Fabric itu apa dan isinya apa saja. Sekarang kita mulai bekerja di dalamnya. Berkas kurir pertama sudah datang, Dimas menunggu tabelnya, dan kamu belum pernah menulis satu baris kode Spark pun. Tidak apa-apa, kita mulai dari situ.</p>
<p>Di paruh pertama, kamu mengubah berkas menjadi tabel, melihat bagaimana beberapa komputer membagi satu hitungan, lalu membaca kode pertamamu bersama-sama. Di paruh kedua, kita mengurus mesinnya: kenapa sebuah notebook lama dimulai, berapa tenaga yang boleh dipakai, siapa yang boleh mengubahnya, dan apa yang terjadi kalau semua orang bekerja pada saat yang sama. Ada banyak angka di sana. Tenang, sebagian besar bisa kamu hitung sendiri.</p>`,
  minutes: 115,
  goals: [
    "Membedakan folder Tables dan folder Files, lalu mengubah berkas CSV menjadi tabel yang bisa dikueri.",
    "Menebak dengan tepat apa yang hilang dan apa yang tersisa setelah DROP TABLE.",
    "Menjelaskan cara Spark membagi pekerjaan, dan membaca kode PySpark pendek sambil tahu kapan datanya mulai diolah.",
    "Memilih pool yang cocok berdasarkan waktu mulai, ukuran komputer, dan jumlah komputernya.",
    "Menghitung batas node dan jumlah job yang muat di sebuah SKU.",
    "Menentukan job mana yang antre dan job mana yang ditolak saat capacity penuh.",
    "Menyiapkan library lewat environment, dan memilih cara publish yang tepat.",
    "Menunjuk tab dan peran yang benar untuk setiap pengaturan Spark di workspace dan di capacity.",
  ],
  terms: [
    { term: "Files folder", def: "Folder di lakehouse untuk berkas apa saja dalam format aslinya. Isinya tidak dianggap tabel." },
    { term: "Tables folder", def: "Folder di lakehouse yang khusus untuk tabel Delta. Tabel yang ditulis ke sini terdaftar otomatis dan bisa langsung dikueri." },
    { term: "Delta table", def: "Tabel yang disimpan sebagai berkas Parquet ditambah transaction log. Hanya bentuk ini yang diakui sebagai tabel di lakehouse." },
    { term: "Load to Tables", def: "Menu di Lakehouse explorer yang mengubah berkas CSV atau Parquet menjadi tabel Delta tanpa menulis kode." },
    { term: "managed table", def: "Tabel yang keterangan dan berkas datanya diurus penuh oleh lakehouse. Menghapus tabelnya ikut menghapus datanya." },
    { term: "external table", def: "Tabel yang letak datanya ditunjuk sendiri dengan LOCATION. Menghapus tabelnya hanya menghapus pendaftarannya, datanya tetap ada." },
    { term: "lakehouse schema", def: "Kelompok tabel di dalam lakehouse, misalnya sales atau kurir. Kelompok bawaannya bernama dbo." },
    { term: "node", def: "Satu komputer di dalam cluster. Di Fabric berupa mesin virtual dengan jumlah vCore dan memori tertentu." },
    { term: "cluster", def: "Sekumpulan node yang bekerja bersama untuk satu pekerjaan." },
    { term: "driver", def: "Program yang membaca kodemu, membagi pekerjaan, dan mengumpulkan hasilnya. Memakai satu node khusus." },
    { term: "executor", def: "Program yang mengerjakan hitungan. Di Fabric, tiap node selain node driver berisi satu executor." },
    { term: "task", def: "Satu potongan pekerjaan yang dikerjakan satu executor, misalnya menjumlahkan sebagian baris." },
    { term: "magic command", def: "Perintah berawalan %% di baris pertama sel notebook, misalnya %%sql, yang mengubah cara sel itu dibaca." },
    { term: "Spark session", def: "Sambungan kerja antara notebook dan cluster. Variabel hidup di dalamnya, dan sesi interaktif berakhir setelah 20 menit menganggur kalau batasnya tidak diubah." },
    { term: "Spark pool", def: "Catatan pilihan tentang cluster yang diminta: ukuran komputernya, paling sedikit berapa, dan paling banyak berapa." },
    { term: "Spark settings", def: "Halaman pengaturan Spark untuk satu workspace, di Workspace settings bagian Data Engineering/Science. Hanya Admin workspace yang bisa mengubahnya." },
    { term: "default lakehouse", def: "Lakehouse bertanda pin di sebuah notebook. Nama tabel dan alamat yang pendek selalu dicari di sini." },
    { term: "notebookutils", def: "Kotak perkakas bawaan notebook Fabric untuk mengurus berkas, menjalankan notebook lain, dan mengambil rahasia dari Azure Key Vault." },
    { term: "starter pool", def: "Kumpulan cluster siaga dari Microsoft dengan node Medium. Sesi biasanya mulai dalam 5–10 detik, tapi tidak dijamin." },
    { term: "custom Spark pool", def: "Pool yang dibuat Admin workspace dengan ukuran dan jumlah node pilihan sendiri. Sesinya mulai dalam sekitar 3 menit." },
    { term: "library", def: "Paket kode buatan orang lain yang tinggal dipakai, misalnya untuk membuat grafik." },
    { term: "autoscale", def: "Kemampuan pool menambah dan mengurangi jumlah node sendiri, di antara batas paling sedikit dan paling banyak." },
    { term: "dynamic allocation", def: "Kemampuan Spark menambah dan melepas executor untuk satu pekerjaan. Di layar tertulis Dynamically allocate executors." },
    { term: "vCore", def: "Satuan tenaga hitung, kira-kira satu inti prosesor. Untuk Spark di Fabric, 1 CU sama dengan 2 vCore." },
    { term: "optimistic job admission", def: "Cara bawaan Fabric menerima job: job boleh mulai selama kebutuhan paling sedikitnya tersedia." },
    { term: "Spark runtime", def: "Satu paket versi yang sudah dicocokkan: Spark, Delta Lake, Python, Java, Scala, dan library bawaan." },
    { term: "Quick mode", def: "Cara publish library yang selesai dalam sekitar 5 detik. Library-nya baru dipasang saat sesi berjalan, dan hanya untuk notebook." },
    { term: "Full mode", def: "Cara publish library yang butuh 3–6 menit dan membuat salinan tetap. Cocok untuk produksi, Pipeline, dan Spark job definition." },
    { term: "custom live pool", def: "Custom Spark pool yang cluster-nya dipanaskan lebih dulu menurut jadwal, jadi sesi notebook mulai dalam sekitar 5 detik." },
    { term: "high concurrency mode", def: "Beberapa notebook milik orang yang sama memakai satu Spark session bersama. Bawaannya paling banyak lima notebook." },
    { term: "capacity pool", def: "Pool yang dibuat admin capacity dan muncul sebagai pilihan di semua workspace pada capacity itu." },
  ],
  introduces: [],
  sections: [
    {
      title: "Berkasnya sudah diunggah, kok tabelnya tidak ada?",
      topik: "Folder Tables, folder Files, dan tabel Delta",
      cakup: ["2.9"],
      isi: [
        `<p>Pagi ini kamu mengunggah berkas kurir <code>shipments_20261104.csv</code> ke lakehouse <code>lh_bronze</code>. Berkasnya jelas terlihat di layar. Tapi waktu Dimas mengetik <code>SELECT * FROM shipments</code>, jawabannya: tabel tidak ditemukan.</p>
<p>Unggahanmu tidak gagal. Coba lihat susunan isi lakehouse-nya:</p>
<pre class="file"><code>lh_bronze
  Tables/
    (masih kosong)
  Files/
    shipments/
      shipments_20261104.csv</code></pre>
<p>Setiap lakehouse punya dua folder teratas, dan Fabric memperlakukan keduanya dengan cara berbeda. Dimas mencari di folder pertama, sedangkan berkasmu ada di folder kedua.</p>
<ul>
<li><dfn>Files folder</dfn>, tertulis <b>Files</b> di layar, menerima berkas apa saja: CSV, JSON, Parquet, gambar, PDF. Isinya disimpan apa adanya dan tidak dianggap tabel.</li>
<li><dfn>Tables folder</dfn>, tertulis <b>Tables</b> di layar, khusus untuk tabel. Yang ada di sini bisa langsung dikueri Dimas.</li>
</ul>
<h3>Syarat masuk folder Tables</h3>
<p>Ingat Delta Lake di <a href="#fabric-00">Bab 1</a>: berkas Parquet berisi data, ditambah transaction log yang mencatat setiap perubahan. Tabel yang disimpan dengan cara itu disebut <dfn>Delta table</dfn>, atau tabel Delta. Di lakehouse, hanya bentuk inilah yang diakui sebagai tabel. Karena punya transaction log, tabelnya juga mendapat jaminan yang kamu kenal dari <a href="#fabric-00">Bab 1</a>: perubahan yang ACID dan riwayat versi.</p>
<p>Setiap kali ada yang menulis ke folder Tables, Fabric memeriksa isinya. Kalau bentuknya tabel Delta, Fabric membaca keterangannya (nama kolom, tipe, letak berkas), lalu mendaftarkannya sebagai tabel. Semua otomatis. Kamu tidak perlu menjalankan perintah <code>CREATE TABLE</code> terpisah.</p>
<p>Jadi inilah yang kurang dari berkas kurirmu:</p>
<ol class="alur"><li>shipments_20261104.csv di folder Files</li><li>Isinya dibaca, lalu ditulis ulang sebagai tabel Delta</li><li>Tabel shipments terdaftar di folder Tables</li><li>Dimas bisa menjalankan SELECT</li></ol>
<p>Berkas CSV aslinya tetap tinggal di Files. Itu bagus, karena kamu masih punya salinan mentah kalau suatu hari harus mengulang.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Files</th><th>Tables</th></tr></thead><tbody>
<tr><td>Isinya</td><td>Berkas apa saja dalam format aslinya.</td><td>Hanya tabel Delta.</td></tr>
<tr><td>Terdaftar sebagai tabel?</td><td>Tidak, walaupun berkasnya CSV yang rapi atau Parquet.</td><td>Ya, otomatis begitu tabel Delta ditulis ke sana.</td></tr>
<tr><td>Muncul sebagai tabel di SQL analytics endpoint?</td><td>Tidak.</td><td>Ya, dan bisa dipanggil dengan namanya.</td></tr>
<tr><td>Dipakai untuk</td><td>Data mentah yang baru datang, dan berkas yang memang bukan tabel.</td><td>Data yang sudah siap dibaca sebagai baris dan kolom.</td></tr>
</tbody></table></div>
<h3>Kalau ada yang nyasar ke Tables</h3>
<p>Kalau sebuah program menaruh berkas biasa langsung ke Tables, Fabric tidak mengenalinya sebagai tabel. Berkas itu muncul di area bernama <b>Unidentified</b> (artinya tidak dikenali), tepat di bawah Tables. Isinya biasanya salah satu dari tiga hal ini:</p>
<ul>
<li>berkas atau folder yang bentuknya bukan tabel Delta;</li>
<li>folder bertingkat yang susunannya tidak mengikuti tabel Delta;</li>
<li>shortcut yang rusak karena tujuannya sudah tidak ada. Begitu tujuannya benar lagi, shortcut itu kembali normal.</li>
</ul>
<p>Dari area itu kamu bisa menghapusnya, atau memindahkannya ke Files.</p>
<h3>Yang kamu lihat di layar</h3>
<p>Layar untuk menjelajahi isi lakehouse disebut <b>Lakehouse explorer</b>. Beberapa tombolnya akan sering kamu pakai:</p>
<ul>
<li><b>Table view</b> menampilkan isi tabel sebagai baris dan kolom, lengkap dengan urutan dan saringan. <b>File view</b> menampilkan berkas Parquet dan Delta di balik tabel yang sama.</li>
<li><b>New SparkSQL Query</b> membuka kotak kueri Spark SQL tanpa membuat notebook.</li>
<li><b>Analyze data with</b> membuka lakehouse yang sama di alat lain: SQL analytics endpoint untuk T-SQL, Eventhouse endpoint untuk KQL, atau Notebook untuk Spark.</li>
</ul>
<aside class="jebak"><p><b>Yang sering salah.</b> Berkas CSV di Files juga bisa dipratinjau sebagai baris dan kolom di layar ini. Tampilannya mirip tabel, padahal belum terdaftar sebagai tabel. Tandanya gampang: lihat apakah namanya muncul di bawah Tables.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk di soal: “a CSV file in the Files section” disusul “query by using the SQL analytics endpoint”. Berkas itu belum punya nama tabel yang bisa dipanggil, jadi perlu satu langkah tambahan: jadikan tabel Delta dulu.</p></aside>
<details class="lanjut"><summary>Siapa saja dan data apa yang dipakai di bagian Fabric</summary>
<p>TokoKita di bagian ini menjual kopi, teh, dan bahan minuman. Datanya sengaja kecil supaya setiap angka bisa kamu hitung sendiri, jadi berbeda dengan database TokoKita yang kamu query di bab-bab SQL. Kode di bagian ini dibaca, bukan dijalankan di halaman, karena butuh Fabric.</p>
<ul><li><b>Bu Ratna</b>: pemilik toko, bertanya soal angka penjualan.</li><li><b>Dimas</b>: analis yang membuat laporan.</li><li><b>Sinta</b>: mengurus aplikasi toko dan databasenya.</li><li><b>Bayu</b>: admin Fabric di kantor.</li></ul>
<div class="tw"><table class="t"><tr><th>order_id</th><th>customer_id</th><th>order_date</th><th>status</th><th class="num">total_amount</th></tr>
<tr><td>1001</td><td>C01</td><td>2026-11-02</td><td>paid</td><td class="num">170.000</td></tr><tr><td>1002</td><td>C02</td><td>2026-11-02</td><td>paid</td><td class="num">30.000</td></tr><tr><td>1003</td><td>C01</td><td>2026-11-03</td><td>cancelled</td><td class="num">45.000</td></tr><tr><td>1004</td><td>C03</td><td>2026-11-03</td><td>paid</td><td class="num">255.000</td></tr><tr><td>1005</td><td>C02</td><td>2026-11-03</td><td>pending</td><td class="num">85.000</td></tr></table></div>
<p>Pelanggan: C01 Andi (Bandung), C02 Budi (Surabaya), C03 Citra (Medan). Produk: K01 Kopi Gayo 85.000, K02 Teh Melati 30.000, K03 Gula Aren 45.000.</p></details>`,
      ],
      cek: { q: "Sinta menaruh harga_kurir.parquet di folder Files. Dimas menjalankan SELECT * FROM harga_kurir lewat SQL analytics endpoint, dan tabelnya tidak ditemukan. Kenapa?", opsi: [
        { t: "Karena lakehouse hanya menerima berkas CSV, jadi berkas Parquet harus diubah ke CSV sebelum bisa dibaca.", kenapa: "Folder Files menerima format apa saja, termasuk Parquet. Mengubahnya ke CSV juga tidak membantu, karena CSV di Files sama-sama belum menjadi tabel." },
        { t: "Karena berkas di folder Files belum menjadi tabel Delta, sedangkan endpoint hanya mendaftar tabel Delta.", benar: true, kenapa: "Betul. Parquet memang bahan dasar tabel Delta, tapi tanpa transaction log ia cuma berkas biasa. Tulis dulu sebagai tabel Delta di folder Tables." },
        { t: "Karena Dimas bukan Admin di workspace itu, padahal hanya Admin yang boleh menjalankan kueri lewat endpoint.", kenapa: "Kalau masalahnya hak akses, Dimas juga tidak bisa membaca tabel lain. Yang jadi soal di sini letak dan bentuk datanya." },
      ] },
    },
    {
      title: "Dari berkas kurir jadi tabel sebelum rapat pukul sepuluh",
      topik: "Load to Tables dan cara lain memasukkan data",
      cakup: ["2.9"],
      isi: [
        `<p>Dimas butuh tabel <code>shipments</code> untuk rapat pukul sepuluh. Sekarang setengah sepuluh, dan kamu belum pernah menulis kode Spark. Tenang, untuk berkas yang sudah rapi ada jalan yang cukup diklik.</p>
<p>Ini isi berkasnya:</p>
<pre class="file"><code>shipment_id,order_id,courier,status,event_time
S-9001,1001,KurirSatu,DELIVERED,2026-11-04 14:02:11
S-9002,1002,KurirDua,IN_TRANSIT,2026-11-04 14:05:40
S-9003,1004,KurirSatu,DELIVERED,2026-11-04 15:20:05</code></pre>
<p>Buka Lakehouse explorer, cari berkas itu di Files, lalu buka menu titik tiga di sampingnya. Di sana ada pilihan <dfn>Load to Tables</dfn>. Fabric membaca berkasnya, menulis isinya sebagai tabel Delta, dan mendaftarkannya. Langkahnya:</p>
<ol>
<li>Pilih tujuannya: tabel baru, atau tabel yang sudah ada.</li>
<li>Untuk tabel baru, isi namanya, misalnya <code>shipments</code>. Pilih juga kelompok tabelnya di kotak <b>Schema</b>. Kalau belum pernah membuat kelompok sendiri, pakai yang bawaan, <code>dbo</code>.</li>
<li>Untuk CSV, beri tahu apakah baris pertama berisi judul kolom (<b>Column header</b>) dan karakter apa pemisah nilainya (<b>Separator</b>).</li>
<li>Klik <b>Load</b>.</li>
</ol>
<p>Hasilnya tabel <code>shipments</code> dengan 3 baris dan 5 kolom. Rapat selamat.</p>
<h3>Besok datang berkas baru</h3>
<p>Berkas besok berisi 2 pengiriman. Kali ini tujuannya tabel yang sudah ada, dan Fabric menanyakan satu hal: <b>Append</b> atau <b>Overwrite</b>? Append berarti menambahkan baris di bawah yang lama. Overwrite berarti mengganti seluruh isi lama.</p>
<p>Coba tebak dulu: berapa baris isi tabel setelah masing-masing pilihan?</p>
<details><summary>Lihat hitungannya</summary><p>Append: 3 + 2 = 5 baris. Overwrite: tinggal 2 baris, karena tiga baris kemarin dibuang. Untuk catatan pengiriman yang harus terkumpul dari hari ke hari, Append yang benar. Overwrite cocok untuk berkas yang setiap kali datang sudah berisi data lengkap, misalnya daftar harga terbaru.</p></details>
<h3>Aturan Load to Tables</h3>
<div class="tw"><table class="t"><thead><tr><th>Bagian</th><th>Aturannya</th></tr></thead><tbody>
<tr><td>Sumber</td><td>Satu berkas, atau satu folder sekaligus. Kalau folder, semua berkas di dalamnya harus berjenis sama dengan <b>File type</b> yang kamu pilih.</td></tr>
<tr><td>Format</td><td>CSV atau Parquet. Berkas jenis lain, misalnya JSON, diolah lewat notebook.</td></tr>
<tr><td>Nama tabel baru</td><td>Hanya huruf kecil, angka, dan garis bawah, paling panjang 256 karakter. Tanda hubung dan spasi ditolak.</td></tr>
<tr><td>Append atau Overwrite</td><td>Hanya muncul kalau tujuannya tabel yang sudah ada.</td></tr>
<tr><td>Column header</td><td>Kalau dicentang, baris pertama dipakai sebagai nama kolom. Kalau tidak, kolomnya diberi nama <code>_c0</code>, <code>_c1</code>, <code>_c2</code>, dan seterusnya.</td></tr>
<tr><td>Separator</td><td>Tidak boleh kosong, paling panjang 8 karakter, dan tidak boleh berisi kurung, tanda kutip, atau spasi.</td></tr>
<tr><td>Nama kolom</td><td>Paling panjang 128 karakter. Karakter yang tidak diizinkan diganti garis bawah. Kalau nama yang sah tetap tidak bisa dibuat, prosesnya gagal.</td></tr>
<tr><td>Tipe kolom</td><td>Tidak bisa kamu tentukan di sini. Kalau setiap kolom harus punya tipe yang pasti, pakai notebook.</td></tr>
</tbody></table></div>
<h3>Jalan lain memasukkan data</h3>
<p>Load to Tables cuma satu dari beberapa pintu masuk. Semua alat di tabel ini sudah kamu kenal dari <a href="#fabric-01">Bab 2</a>. Yang perlu dilatih adalah memilihnya:</p>
<div class="tw"><table class="t"><thead><tr><th>Kalau kebutuhannya begini</th><th>Pilih</th></tr></thead><tbody>
<tr><td>Berkas kecil di laptop, tidak perlu diubah.</td><td>Unggah lewat Lakehouse explorer.</td></tr>
<tr><td>Berkas CSV atau Parquet sudah ada di Files dan ingin cepat jadi tabel.</td><td>Load to Tables.</td></tr>
<tr><td>Datanya sudah ada di lakehouse lain atau di penyimpanan cloud lain, dan tidak mau disalin.</td><td>Shortcut.</td></tr>
<tr><td>Data kecil sampai sedang, dibersihkan dengan klik, bukan kode.</td><td>Dataflow Gen2, yang punya ratusan penghubung ke sumber data. Angka di halaman Microsoft tidak sama: ada yang menulis lebih dari 150, ada yang lebih dari 200.</td></tr>
<tr><td>Data besar disalin rutin, misalnya tiap malam.</td><td>Pipeline.</td></tr>
<tr><td>Perubahannya rumit, atau sumbernya tidak didukung alat lain.</td><td>Kode di Notebook.</td></tr>
<tr><td>Event yang mengalir terus, seperti klik situs.</td><td>Eventstream.</td></tr>
</tbody></table></div>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk di soal: “without writing code” dan “a CSV file in the Files section” mengarah ke Load to Tables. Kalau ditambah syarat “specify the data type of each column”, pilihan itu gugur dan jawabannya bergeser ke notebook.</p></aside>`,
      ],
      cek: { q: "Setiap minggu pemasok mengirim daftar harga lengkap semua produk. Tabel harga hanya boleh berisi daftar terbaru. Kamu memakai Load to Tables. Pilihan mana yang tepat?", opsi: [
        { t: "Tabel yang sudah ada dengan Append, supaya harga baru ditambahkan di bawah harga lama dan tidak ada data yang hilang.", kenapa: "Setelah empat minggu, setiap produk muncul empat kali dengan harga berbeda. Append cocok untuk catatan yang memang bertambah, seperti pengiriman harian." },
        { t: "Tabel yang sudah ada dengan Overwrite, supaya isi lama diganti seluruhnya oleh daftar terbaru.", benar: true, kenapa: "Betul. Berkasnya sudah lengkap setiap kali datang, jadi isi lama memang boleh dibuang." },
        { t: "Tabel baru setiap minggu dengan nama berisi tanggal, supaya laporan tinggal memilih tabel yang paling baru.", kenapa: "Bisa jalan, tapi setiap laporan harus diubah tiap minggu untuk menunjuk tabel baru. Kebutuhannya satu tabel dengan isi terbaru." },
      ] },
      latihan: ["fabric-02-06"],
    },
    {
      title: "Tabelnya dihapus. Datanya ikut hilang?",
      topik: "Managed table, external table, dan DROP TABLE",
      cakup: ["2.9"],
      isi: [
        `<p>Kamu sedang beres-beres <code>lh_silver</code>. Dua tabel percobaan kamu hapus dengan perintah yang sama, <code>DROP TABLE</code>. Dua-duanya lenyap dari daftar tabel. Tapi waktu kamu memeriksa berkasnya di OneLake, data tabel pertama sudah tidak ada, sedangkan data tabel kedua masih utuh.</p>
<p>Bedanya dimulai di hari tabel itu dibuat. Perhatikan baris terakhir perintah kedua:</p>
<pre class="sql"><code>-- tabel pertama: letak datanya tidak disebut
CREATE TABLE coba_orders (order_id INT, total_amount INT) USING DELTA;
-- tabel kedua: letak datanya ditunjuk sendiri
CREATE TABLE coba_shipments USING DELTA
LOCATION 'Files/luar/shipments';</code></pre>
<p>Di perintah pertama, kamu tidak bilang datanya ditaruh di mana. Fabric memilihkan tempat di folder Tables, lalu mengurus dua hal sekaligus: keterangan tabelnya dan berkas datanya. Tabel seperti ini disebut <dfn>managed table</dfn>, artinya tabel yang diurus penuh. Karena berkasnya juga urusan Fabric, menghapus tabel berarti membuang semuanya.</p>
<p>Di perintah kedua, kamu menunjuk sendiri letak datanya dengan <code>LOCATION</code>. Fabric hanya mencatat “tabel <code>coba_shipments</code> datanya ada di sana”. Kalau catatannya dihapus, datanya tidak tersentuh. Mirip menghapus kontak di ponsel: nomornya hilang dari daftar, orangnya baik-baik saja. Tabel seperti ini disebut <dfn>external table</dfn>, atau dengan nama lain <dfn>unmanaged table</dfn>.</p>
<h3>Akibat DROP TABLE, satu per satu</h3>
<div class="tw"><table class="t"><thead><tr><th>Jenis tabel</th><th>Cara membuatnya</th><th>Setelah DROP TABLE</th></tr></thead><tbody>
<tr><td>Managed table</td><td>Tanpa <code>LOCATION</code>.</td><td>Hilang dari daftar tabel, dan semua berkas datanya ikut terhapus dari OneLake, termasuk transaction log-nya.</td></tr>
<tr><td>External table</td><td>Dengan <code>LOCATION</code>.</td><td>Hanya hilang dari daftar. Berkas datanya tetap di tempat semula dan bisa didaftarkan lagi.</td></tr>
<tr><td>Tabel dari shortcut</td><td>Shortcut ke lakehouse atau penyimpanan lain.</td><td>Hanya hilang dari daftar di lakehouse ini. Data di tempat asalnya tidak tersentuh.</td></tr>
</tbody></table></div>
<h3>Telanjur terhapus, masih bisa kembali?</h3>
<p>Untuk external table, gampang. Jalankan lagi perintah pendaftarannya, dan tabelnya muncul dengan isi yang sama:</p>
<pre class="sql"><code>CREATE TABLE coba_shipments USING DELTA
LOCATION 'Files/luar/shipments';</code></pre>
<p>Untuk managed table, pilihannya sangat terbatas, karena berkasnya memang sudah dibuang. Biasanya kamu harus membuat ulang tabelnya dari data mentah. Ini satu lagi alasan bagus untuk menyimpan berkas asli di folder Files.</p>
<h3>Kebiasaan yang menyelamatkan</h3>
<ul>
<li>Pakai <code>DROP TABLE IF EXISTS nama_tabel</code> di proses otomatis. Kalau tabelnya sudah tidak ada, perintahnya dilewati dan proses tidak gagal.</li>
<li>Sebelum menghapus, cek siapa yang masih memakai tabel itu: notebook, laporan, atau semantic model.</li>
<li>Catat tabel apa saja yang dihapus, apalagi kalau penghapusannya berulang untuk banyak tabel.</li>
<li>Pisahkan langkah menghapus dari langkah mengisi data, supaya proses bisa diulang dengan aman.</li>
</ul>
<aside class="tips"><p>Dokumentasi Microsoft belum satu suara soal membuat external table di lakehouse. Halaman tentang <code>DROP TABLE</code> menjelaskan tabel yang dibuat dengan <code>LOCATION</code>. Halaman pemecahan masalah lakehouse menulis bahwa lakehouse hanya mendukung managed table, dan menyarankan shortcut untuk data di luar. Keduanya dibaca 28 Desember 2026. Untuk pekerjaan baru, shortcut pilihan yang paling aman. Akibat <code>DROP TABLE</code> di tabel tadi tidak diperdebatkan.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Cari kata <code>LOCATION</code> di soal. Kalau ada, tabelnya external dan datanya selamat dari <code>DROP TABLE</code>. Kalau tidak ada, tabelnya managed dan datanya ikut hilang.</p></aside>`,
      ],
      cek: { q: "Tabel stok di lh_silver sebenarnya shortcut ke lakehouse milik tim gudang. Kamu menjalankan DROP TABLE stok. Apa yang terjadi pada data tim gudang?", opsi: [
        { t: "Datanya tetap utuh. Yang hilang cuma tabel stok dari daftar di lh_silver.", benar: true, kenapa: "Betul. Shortcut hanya penunjuk. Menghapus penunjuk tidak menghapus barang yang ditunjuk." },
        { t: "Datanya ikut terhapus, karena tabel di folder Tables selalu diurus penuh oleh lakehouse tempat tabel itu terlihat.", kenapa: "Itu perilaku managed table, yang berkasnya memang disimpan di lakehouse itu sendiri. Berkas tabel stok ada di lakehouse tim gudang." },
        { t: "Datanya tetap ada, tapi tim gudang tidak bisa membacanya sampai kamu membuat ulang shortcut-nya.", kenapa: "Tim gudang membaca langsung dari lakehouse mereka, tanpa lewat shortcut-mu. Mereka bahkan tidak akan sadar ada yang berubah." },
      ] },
      latihan: ["fabric-02-05"],
    },
    {
      title: "“Tabel rekap ini punya siapa?”",
      topik: "Lakehouse schema: mengelompokkan tabel",
      cakup: ["2.9"],
      isi: [
        `<p>Enam bulan berjalan, <code>lh_silver</code> sudah berisi puluhan tabel. Tabel kurir, tabel penjualan, dan tabel percobaan bercampur dalam satu daftar panjang. Dimas menunjuk satu nama di layar. “Tabel <code>rekap</code> ini punya siapa?”</p>
<p>Di laptop, kamu tinggal membuat folder. Di lakehouse juga begitu. Folder Tables bisa dibagi menjadi beberapa kelompok:</p>
<pre class="file"><code>lh_silver/Tables/
  dbo/      orders   order_items   customers   products
  kurir/    shipments   rekap
  sales/    rekap</code></pre>
<p>Sekarang ada dua tabel bernama <code>rekap</code>, dan tidak ada yang bingung. Yang satu <code>kurir.rekap</code>, yang lain <code>sales.rekap</code>. Folder pengelompok tabel ini disebut <dfn>lakehouse schema</dfn>.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Kata <i>schema</i> punya dua arti. Di <a href="#fabric-00">Bab 1</a>, schema berarti daftar kolom dan tipenya. Di sini artinya kelompok tabel. Lihat kalimatnya: “add a column to the schema” bicara soal kolom, sedangkan “create a schema named sales” bicara soal kelompok tabel.</p></aside>
<h3>Aturan mainnya</h3>
<ul>
<li><b>Sudah menyala dari awal.</b> Saat kamu membuat lakehouse di portal, kotak <b>Lakehouse schemas</b> sudah tercentang. Kalau lakehouse dibuat oleh program lewat REST API (pintu perintah untuk program, tanpa layar), schema harus dinyalakan sendiri dengan <code>"enableSchemas": true</code>.</li>
<li><b>Selalu ada <code>dbo</code>.</b> Schema bawaan ini tidak bisa diganti nama dan tidak bisa dihapus. Tabel yang kamu tulis tanpa menyebut schema masuk ke sini.</li>
<li><b>Namanya terbatas.</b> Hanya huruf, angka, dan garis bawah.</li>
<li><b>Membuat schema baru:</b> arahkan kursor ke Tables, klik titik tiga, pilih <b>New schema</b>, isi nama, lalu <b>Create</b>.</li>
<li><b>Memindahkan tabel:</b> seret saja ke schema lain di explorer. Tapi kode, dataflow, dan kueri yang memakai nama lama harus kamu perbarui sendiri.</li>
<li><b>Hak akses</b> bisa diberikan per schema, jadi tim kurir cukup melihat kelompok <code>kurir</code>.</li>
<li><b>Schema shortcut</b> membuat satu schema yang isinya langsung banyak tabel Delta dari lakehouse lain, atau dari folder di Azure Data Lake Storage Gen2 (layanan penyimpanan berkas di Azure). Menunya <b>New schema shortcut</b>.</li>
</ul>
<h3>Menyebut tabel dengan nama yang pas</h3>
<p>Makin jauh letak tabelnya, makin panjang nama yang harus ditulis. Bagian yang tidak kamu tulis diisi dengan bawaannya:</p>
<div class="tw"><table class="t"><thead><tr><th>Yang kamu tulis</th><th>Yang dicari Spark</th></tr></thead><tbody>
<tr><td><code>orders</code></td><td>Tabel <code>orders</code> di schema <code>dbo</code>.</td></tr>
<tr><td><code>sales.rekap</code></td><td>Tabel <code>rekap</code> di schema <code>sales</code>.</td></tr>
<tr><td><code>lh_silver.sales.rekap</code></td><td>Sama, dengan lakehouse-nya disebut.</td></tr>
<tr><td><code>workspace.lakehouse.schema.tabel</code></td><td>Nama lengkap empat bagian. Dengan nama ini, satu kueri Spark SQL bisa membaca tabel dari beberapa workspace, asalkan kamu punya izin membacanya.</td></tr>
</tbody></table></div>
<p>Alamat foldernya juga mengikuti. Di lakehouse yang memakai schema, tabel <code>orders</code> ada di <code>Tables/dbo/orders</code>. Di lakehouse tanpa schema, tidak ada tingkat <code>dbo</code>, jadi alamatnya <code>Tables/orders</code>. Perbedaan satu kata ini sering bikin kode gagal waktu dipindah ke lakehouse lain.</p>
<h3>Lakehouse lama tanpa schema</h3>
<p>Lakehouse yang dibuat sebelum fitur ini ada tetap didukung. Tabelnya dipanggil dengan <code>lakehouse.tabel</code>, atau <code>workspace.lakehouse.tabel</code> dari workspace lain. Lakehouse dengan schema dan tanpa schema boleh dipakai dalam satu kueri. Yang belum ada per Desember 2026 adalah alat untuk mengubah lakehouse lama menjadi lakehouse berschema tanpa memindahkan data.</p>
<h3>Menghapus satu kelompok sekaligus</h3>
<p><code>DROP SCHEMA percobaan</code> akan gagal kalau di dalamnya masih ada tabel. Itu pengaman, supaya tidak ada tabel yang ikut terhapus tanpa sengaja. Kalau memang ingin menghapus schema beserta seluruh isinya, tambahkan <code>CASCADE</code>:</p>
<pre class="sql"><code>DROP SCHEMA IF EXISTS percobaan CASCADE;</code></pre>
<p>Hati-hati, managed table di dalamnya kehilangan datanya secara permanen. External table hanya hilang dari daftar, sama seperti waktu dihapus satu per satu.</p>`,
      ],
      cek: { q: "Kamu memindahkan tabel shipments dari dbo ke schema kurir. Malamnya, notebook yang berisi SELECT * FROM shipments gagal. Kenapa?", opsi: [
        { t: "Karena memindahkan tabel antar-schema menghapus datanya, jadi tabel shipments harus dimuat ulang dari berkas asli.", kenapa: "Memindahkan tabel tidak menghapus isinya. Coba buka schema kurir di explorer, datanya masih ada di sana." },
        { t: "Karena nama tanpa schema dicari di dbo. Tabelnya sekarang harus dipanggil kurir.shipments.", benar: true, kenapa: "Betul. Fabric tidak memperbarui kode yang menyebut nama lama. Itu tugasmu setelah memindahkan tabel." },
        { t: "Karena Spark hanya bisa membaca tabel di schema dbo, sedangkan schema lain khusus untuk SQL analytics endpoint.", kenapa: "Spark bisa membaca semua schema, asalkan nama schema-nya ditulis. Yang istimewa dari dbo cuma perannya sebagai bawaan." },
      ] },
      latihan: ["fabric-02-32"],
    },
    {
      title: "Dimas bisa membaca. Kenapa tidak bisa memperbaiki?",
      topik: "SQL analytics endpoint yang hanya-baca",
      cakup: ["2.9"],
      isi: [
        `<p>Dimas menemukan satu baris yang ketinggalan. Pesanan 1005 sudah dibayar tadi sore, tapi statusnya di tabel <code>orders</code> masih <code>pending</code>. Ia membuka SQL analytics endpoint milik <code>lh_silver</code> dan mengetik:</p>
<pre class="sql"><code>UPDATE orders
SET status = 'paid'
WHERE order_id = 1005;</code></pre>
<p>Ditolak. Padahal <code>SELECT</code> dari tabel yang sama lancar-lancar saja.</p>
<p>Kalimat SQL-nya benar. Pintunya yang salah. Kamu sudah tahu dari <a href="#fabric-01">Bab 2</a> bahwa setiap lakehouse otomatis punya SQL analytics endpoint. Mesinnya sama dengan mesin Warehouse, dan tidak ada yang perlu disiapkan. Tapi untuk lakehouse, pintu ini hanya untuk <b>membaca</b>. Isi tabel lakehouse diubah lewat Spark.</p>
<p>Jadi kamu menyalin perintah yang sama persis ke notebook dan menjalankannya sebagai Spark SQL. Berhasil. Total pesanan yang sudah dibayar dari lima pesanan pertama naik dari Rp455.000 menjadi 455.000 + 85.000 = Rp540.000. Tak lama kemudian, <code>SELECT</code> milik Dimas di endpoint menampilkan angka barunya, karena Spark dan endpoint membaca tabel Delta yang sama di OneLake.</p>
<h3>Apa saja yang bisa lewat pintu ini</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang ingin dilakukan</th><th>Bisa?</th><th>Keterangan</th></tr></thead><tbody>
<tr><td>Membaca tabel Delta dengan <code>SELECT</code></td><td>Bisa</td><td>Termasuk tabel Delta yang masuk lewat shortcut.</td></tr>
<tr><td>Menambah, mengubah, atau menghapus baris</td><td>Tidak</td><td>Pindah ke notebook dan pakai Spark.</td></tr>
<tr><td>Menyimpan kueri, fungsi, dan prosedur T-SQL untuk dipakai ulang</td><td>Bisa</td><td>Yang tersimpan hanya perintahnya. Isi tabel tidak berubah.</td></tr>
<tr><td>Menjadi sumber laporan Power BI</td><td>Bisa</td><td>Semantic model bisa tersambung ke endpoint ini.</td></tr>
<tr><td>Memanggil berkas CSV, JSON, atau Parquet di Files sebagai tabel</td><td>Tidak</td><td>Jadikan tabel Delta dulu, misalnya dengan Load to Tables.</td></tr>
<tr><td>Membaca external table buatan Spark</td><td>Tidak terlihat</td><td>Buat shortcut di bagian Tables yang menunjuk ke datanya.</td></tr>
<tr><td>Membaca tabel Delta yang disimpan di luar folder Tables</td><td>Tidak terlihat</td><td>Pindahkan datanya ke Tables.</td></tr>
</tbody></table></div>
<aside class="tips"><p>Soal berkas di Files, dua halaman Microsoft berbeda bunyi (dibaca 28 Desember 2026). Halaman tentang lakehouse menulis bahwa CSV dan Parquet tidak bisa dikueri lewat endpoint ini. Halaman tentang T-SQL memperlihatkan satu fungsi khusus yang bisa mengintip isi berkas CSV, Parquet, dan JSONL (JSON yang satu barisnya satu data) lewat alamatnya. Untuk berkas di OneLake, satu halaman Microsoft menandai cara itu masih preview (uji coba), sedangkan halaman yang memperlihatkan caranya tidak menyebut status apa pun. Dua-duanya sejalan di satu hal: berkas di Files tidak muncul sebagai tabel. Kalau Dimas membutuhkannya setiap hari, jadikan tabel Delta.</p></aside>
<h3>Tabel baru muncul sendiri</h3>
<p>Setiap kali Spark membuat atau mengubah tabel Delta, endpoint mendeteksinya dan memperbarui daftar tabel serta kolomnya sendiri. Tidak ada langkah impor. Kalau ada kolom yang tidak ikut muncul, periksa tipenya: mesin SQL di endpoint tidak mengenal semua tipe data milik Spark.</p>
<h3>Satu hal soal keamanan</h3>
<p>Aturan akses yang dibuat di endpoint, misalnya “Dimas tidak boleh melihat kolom email”, hanya berlaku untuk orang yang masuk lewat endpoint. Orang yang membaca tabel yang sama lewat Spark tidak melewati pintu itu, jadi aturannya tidak ikut berlaku. Untuk membatasi mereka, atur hak aksesnya di lakehouse atau workspace.</p>
<h3>Jadi, pilih yang mana?</h3>
<div class="tw"><table class="t"><thead><tr><th>Kalau kebutuhannya begini</th><th>Pilih</th></tr></thead><tbody>
<tr><td>Analis hanya membaca tabel lakehouse dengan T-SQL.</td><td>SQL analytics endpoint.</td></tr>
<tr><td>Isi tabel lakehouse harus ditambah atau diperbaiki.</td><td>Notebook dengan PySpark atau Spark SQL.</td></tr>
<tr><td>Tim SQL harus menulis dan mengubah data dengan T-SQL setiap hari.</td><td>Warehouse, karena di sana T-SQL bisa membaca dan menulis.</td></tr>
</tbody></table></div>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk di soal: “update rows by using T-SQL” ditambah “lakehouse” adalah kombinasi yang tidak jalan. Kalau syaratnya wajib T-SQL, datanya harus pindah ke Warehouse. Kalau datanya wajib tetap di lakehouse, perintahnya harus pindah ke Spark.</p></aside>`,
      ],
      cek: { q: "Tim Dimas mau memperbaiki alamat pelanggan di tabel customers milik lh_silver, dan tabelnya harus tetap di lakehouse. Lewat mana mereka mengubahnya?", opsi: [
        { t: "Lewat SQL analytics endpoint dengan perintah UPDATE, karena mesinnya sama dengan mesin Warehouse yang bisa menulis.", kenapa: "Mesinnya memang sama, tapi untuk lakehouse pintunya dibuka hanya untuk membaca. UPDATE lewat endpoint ditolak." },
        { t: "Lewat laporan Power BI yang tersambung ke endpoint, karena laporan itu membaca tabel yang sama.", kenapa: "Laporan membaca lewat endpoint yang sama, yang memang hanya-baca. Perubahan di layar laporan tidak pernah sampai ke tabel." },
        { t: "Lewat notebook dengan Spark SQL atau PySpark, karena isi tabel lakehouse ditulis oleh Spark.", benar: true, kenapa: "Betul. Setelah Spark selesai menulis, endpoint mendeteksi perubahannya sendiri, tanpa langkah impor." },
      ] },
      latihan: ["fabric-02-18"],
    },
    {
      title: "Enam pesanan, tiga komputer, satu jawaban",
      topik: "Cara kerja Spark: driver, executor, node, cluster, dan task",
      cakup: ["2.9"],
      isi: [
        `<p>“Enam pesanan ini totalnya berapa?” tanya Bu Ratna. Gampang, tinggal dijumlahkan:</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>total_amount</th></tr></thead><tbody>
<tr><td>1001</td><td>170.000</td></tr>
<tr><td>1002</td><td>30.000</td></tr>
<tr><td>1003</td><td>45.000</td></tr>
<tr><td>1004</td><td>255.000</td></tr>
<tr><td>1005</td><td>85.000</td></tr>
<tr><td>1006</td><td>145.000</td></tr>
</tbody></table></div>
<p>Hasilnya Rp730.000. Lalu Bu Ratna bercanda, “Kalau pesanannya enam ratus juta?” Satu komputer masih bisa, tapi lama. Jadi kita pakai akal yang sama seperti menghitung setumpuk nota bersama teman: tumpukannya dibagi.</p>
<h3>Bagi ke tiga komputer</h3>
<p>Supaya bisa dihitung sendiri, kita tetap pakai enam pesanan tadi. Setiap komputer kebagian dua:</p>
<div class="tw"><table class="t"><thead><tr><th>Komputer</th><th>Kebagian pesanan</th><th>Hasil hitungannya</th></tr></thead><tbody>
<tr><td>A</td><td>1001 dan 1002</td><td>170.000 + 30.000 = 200.000</td></tr>
<tr><td>B</td><td>1003 dan 1004</td><td>45.000 + 255.000 = 300.000</td></tr>
<tr><td>C</td><td>1005 dan 1006</td><td>85.000 + 145.000 = 230.000</td></tr>
</tbody></table></div>
<p>Terakhir, ada yang mengumpulkan tiga angka itu: 200.000 + 300.000 + 230.000 = 730.000. Jawabannya sama. Bedanya, ketiga komputer menghitung pada saat yang bersamaan. Untuk enam baris tidak terasa. Untuk enam ratus juta baris, selisihnya besar sekali.</p>
<p>Sekarang perhatikan, sebenarnya ada dua jenis pekerjaan di cerita tadi. Ada yang <b>membagi tumpukan dan mengumpulkan hasil</b>, dan ada yang <b>menghitung</b>. Yang membagi cukup satu. Yang menghitung boleh banyak.</p>
<h3>Itulah Spark, dan ini nama-namanya</h3>
<p>Apache Spark bekerja persis seperti itu. Tinggal kita pasang nama resminya:</p>
<ul>
<li>Satu komputer disebut <dfn>node</dfn>. Di Fabric wujudnya mesin virtual, yaitu komputer sewaan di cloud.</li>
<li>Sekumpulan node yang bekerja bersama disebut <dfn>cluster</dfn>.</li>
<li>Program yang membaca kodemu, membagi pekerjaan, lalu mengumpulkan hasilnya disebut <dfn>driver</dfn>.</li>
<li>Program yang mengerjakan hitungannya disebut <dfn>executor</dfn>.</li>
<li>Satu potongan pekerjaan disebut <dfn>task</dfn>. Contohnya “jumlahkan pesanan 1001 dan 1002”.</li>
</ul>
<ol class="alur"><li>Kodemu</li><li>Driver memecahnya menjadi task</li><li>Executor mengerjakan task bersamaan</li><li>Driver mengumpulkan hasil</li></ol>
<h3>Siapa duduk di mana</h3>
<p>Aturan di Fabric tegas. Satu node dipakai khusus untuk driver. Setiap node lainnya diisi <b>tepat satu</b> executor. Jadi cerita tadi sebenarnya butuh empat node: satu untuk driver, tiga untuk executor A, B, dan C.</p>
<p>Coba hitung: kalau cluster-nya berisi 10 node, ada berapa executor?</p>
<details><summary>Lihat hitungannya</summary><p>10 node dikurangi 1 node untuk driver, jadi 9 executor.</p></details>
<p>Ada satu pengecualian. Cluster boleh hanya berisi satu node. Dalam keadaan itu driver dan executor tinggal bersama di node yang sama, dan tenaganya dibagi dua. Cocok untuk pekerjaan kecil.</p>
<h3>Kapan Spark membantu, kapan tidak</h3>
<div class="tw"><table class="t"><thead><tr><th>Pekerjaannya</th><th>Cocok untuk Spark?</th></tr></thead><tbody>
<tr><td>Meringkas dua tahun <code>order_items</code>, ratusan juta baris.</td><td>Cocok. Datanya bisa dipecah dan dihitung bersamaan.</td></tr>
<tr><td>Membersihkan ribuan berkas kurir sekaligus.</td><td>Cocok. Tiap berkas bisa dikerjakan executor yang berbeda.</td></tr>
<tr><td>Mengubah status satu pesanan saat pelanggan membayar.</td><td>Tidak. Itu pekerjaan OLTP, tempatnya di database aplikasi.</td></tr>
<tr><td>Menjumlahkan enam baris.</td><td>Bisa, tapi rugi. Waktu untuk menyiapkan komputer dan membagi tugas lebih lama daripada hitungannya sendiri.</td></tr>
</tbody></table></div>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira menambah node selalu mempercepat. Node tambahan hanya berguna kalau pekerjaannya masih bisa dipecah. Kalau task-nya cuma tiga, executor keempat menganggur.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Tiga kata ini akan sering kamu temui, baik di layar pengaturan maupun di soal tentang memori. “Driver” berarti tempat hasil dikumpulkan. “Executors” berarti pekerja yang memproses potongan data bersamaan. “Nodes” berarti komputernya.</p></aside>`,
      ],
      cek: { q: "Sebuah cluster di Fabric berisi 5 node. Berapa executor yang bisa bekerja bersamaan?", opsi: [
        { t: "5 executor, karena setiap node di dalam cluster diisi satu executor.", kenapa: "Hampir. Aturan satu node satu executor memang benar, tapi satu node sudah dipakai driver." },
        { t: "4 executor, karena satu node dipakai khusus untuk driver.", benar: true, kenapa: "Betul. Lima node dikurangi satu untuk driver, sisanya masing-masing berisi satu executor." },
        { t: "1 executor, karena driver membagi pekerjaan lalu mengirimkannya satu per satu secara bergiliran.", kenapa: "Kalau bergiliran, tidak ada gunanya punya banyak komputer. Driver justru membagi supaya semuanya dikerjakan bersamaan." },
      ] },
      latihan: ["fabric-02-12"],
    },
    {
      title: "Kamu suka SQL, Sinta mengirim Python. Harus pilih satu?",
      topik: "Notebook: sel, bahasa, magic command, dan display()",
      cakup: ["2.9"],
      isi: [
        `<p>Kamu paling nyaman dengan SQL. Pagi ini Sinta mengirim potongan kode Python yang ingin kamu pakai juga. Apakah harus membuat dua notebook?</p>
<p>Tidak perlu. Notebook tersusun dari kotak-kotak yang disebut <i>sel</i>, dan setiap sel boleh memakai bahasanya sendiri. Ini notebook kecil berisi tiga sel:</p>
<pre class="file"><code>[sel 1, teks]      Cek pesanan yang belum dibayar
[sel 2, kode]      orders = spark.read.table("orders")
                   display(orders)
[sel 3, kode]      %%sql
                   SELECT order_id, status, total_amount
                   FROM orders
                   WHERE status = 'pending'</code></pre>
<ul>
<li><b>Sel 1</b> berisi catatan untuk manusia. Jenisnya disebut sel Markdown (Markdown adalah cara menulis teks berformat dengan tanda sederhana).</li>
<li><b>Sel 2</b> berisi kode dalam bahasa utama notebook, di sini PySpark. Bahasa utama dipilih dari daftar di bagian atas notebook.</li>
<li><b>Sel 3</b> diawali <code>%%sql</code>. Baris itu memberi tahu Fabric: “khusus sel ini, baca isinya sebagai Spark SQL.”</li>
</ul>
<p>Dari lima pesanan pertama, sel 3 menampilkan satu baris: pesanan 1005, <code>pending</code>, 85.000.</p>
<p>Perintah berawalan <code>%%</code> di baris pertama sel disebut <dfn>magic command</dfn>. Pengaruhnya hanya untuk sel itu. Sel berikutnya kembali ke bahasa utama. Ini daftarnya:</p>
<div class="tw"><table class="t"><thead><tr><th>Baris pertama sel</th><th>Isi sel dibaca sebagai</th></tr></thead><tbody>
<tr><td><code>%%pyspark</code></td><td>PySpark, yaitu Python untuk Spark.</td></tr>
<tr><td><code>%%sql</code></td><td>Spark SQL.</td></tr>
<tr><td><code>%%spark</code></td><td>Scala, bahasa yang dipakai untuk membangun Spark sendiri.</td></tr>
<tr><td><code>%%sparkr</code></td><td>SparkR, yaitu bahasa R untuk Spark.</td></tr>
<tr><td><code>%%html</code></td><td>HTML, untuk menampilkan isi seperti halaman web.</td></tr>
</tbody></table></div>
<p>Ada juga perintah dengan satu tanda persen, misalnya <code>%pip</code>, yang bekerja untuk satu baris saja. Kita bertemu lagi dengannya waktu memasang paket kode tambahan.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Di sel 2 ada variabel bernama <code>orders</code>, dan di sel 3 ada <code>FROM orders</code>. Namanya sama, tapi bukan benda yang sama. Sel SQL membaca <b>tabel</b> <code>orders</code> di lakehouse. Variabel Python tidak otomatis dikenal di sel SQL.</p></aside>
<h3>Menjalankan sel</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang kamu inginkan</th><th>Caranya</th></tr></thead><tbody>
<tr><td>Menjalankan satu sel</td><td>Tombol <b>Run cell</b> atau Ctrl+Enter</td></tr>
<tr><td>Menjalankan satu sel lalu pindah ke sel berikutnya</td><td>Shift+Enter</td></tr>
<tr><td>Menjalankan satu sel lalu menambah sel baru</td><td>Alt+Enter</td></tr>
<tr><td>Menjalankan beberapa baris yang disorot saja</td><td><b>Run selected code</b> atau Ctrl+Shift+Enter</td></tr>
<tr><td>Menjalankan semua sel dari atas ke bawah</td><td><b>Run all</b></td></tr>
<tr><td>Menjalankan sel di atas atau di bawah sel ini</td><td><b>Run cells above</b> atau <b>Run cells below</b></td></tr>
<tr><td>Menghentikan semua sel yang sedang jalan atau menunggu</td><td><b>Cancel all</b></td></tr>
</tbody></table></div>
<p>Satu kebiasaan yang perlu dijaga: sel berjalan sesuai urutan kamu menekannya, bukan urutan di layar. Kalau sel 5 memakai sesuatu yang dibuat di sel 2, jalankan sel 2 dulu. Kalau ragu, klik <b>Run all</b>.</p>
<h3>Melihat hasil dengan display()</h3>
<p>Baris <code>display(orders)</code> di sel 2 menampilkan data sebagai tabel yang bisa diklik: diurutkan, disaring, atau diubah menjadi grafik tanpa kode tambahan. Yang bisa kamu lakukan di sana:</p>
<ul>
<li>Bawaannya menampilkan 1.000 baris pertama. Jumlahnya bisa dinaikkan sampai 10.000.</li>
<li>Satu tampilan bisa berisi sampai lima grafik, lewat tombol <b>New Chart</b>.</li>
<li>Tombol <b>Inspect</b> memperlihatkan sebaran dan ringkasan setiap kolom.</li>
<li><code>display(orders, summary=True)</code> langsung menampilkan ringkasan per kolom: tipe, jumlah nilai unik, dan jumlah nilai yang hilang. Berguna sekali saat pertama kali berkenalan dengan tabel baru.</li>
<li>Hasil sel <code>%%sql</code> otomatis memakai tampilan yang sama.</li>
<li>Untuk menampilkan HTML buatanmu sendiri, ada <code>displayHTML()</code>.</li>
</ul>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk di soal: notebook-nya PySpark, tapi satu bagian harus ditulis dalam SQL atau R “without creating another notebook”. Cari magic command yang cocok di baris pertama sel.</p></aside>`,
      ],
      cek: { q: "Notebook-mu memakai PySpark sebagai bahasa utama. Satu sel harus berisi kode R buatan tim statistik, dan sel lain tidak boleh terganggu. Apa yang kamu lakukan?", opsi: [
        { t: "Mengganti bahasa utama notebook menjadi SparkR, supaya kode R itu dikenali tanpa perlu menambah baris apa pun di selnya.", kenapa: "Kode R-nya memang akan dikenali, tapi sel lain yang isinya PySpark dan tidak diberi tanda ikut dibaca sebagai R." },
        { t: "Menulis %%sparkr di baris pertama sel itu, supaya hanya sel itu yang dibaca sebagai R.", benar: true, kenapa: "Betul. Magic command hanya berlaku untuk satu sel, jadi sel lain tetap PySpark." },
        { t: "Menulis %%spark di baris pertama sel itu, supaya Spark mengenali sendiri bahasa yang dipakai.", kenapa: "Terkecoh namanya, ya? %%spark khusus untuk Scala. Spark tidak menebak bahasa dari isi sel." },
      ] },
      latihan: ["fabric-02-07"],
    },
    {
      title: "Baris yang kelihatannya berat malah selesai sekejap",
      topik: "Membaca kode PySpark pertama: filter, show, dan collect",
      cakup: ["2.9"],
      isi: [
        `<p>Kamu mencoba tiga baris kode kiriman Sinta di tabel <code>orders</code> yang besar. Dua baris pertama selesai dalam sekejap, padahal katanya di situlah tabel dibaca dan disaring. Baris ketiga, yang cuma “tampilkan”, malah lama. Kok terbalik?</p>
<pre class="py"><code>orders = spark.read.table("orders")
paid = orders.filter(orders.status == "paid")
paid.show()</code></pre>
<p>Kita baca dulu artinya, satu per satu.</p>
<ul>
<li><b>Baris pertama:</b> ambil tabel <code>orders</code>, lalu sebut hasilnya <code>orders</code>. Kata <code>spark</code> di depan adalah pintu ke Spark. Di notebook Fabric, pintu itu sudah disediakan, jadi tinggal dipakai.</li>
<li><b>Baris kedua:</b> dari <code>orders</code>, ambil hanya yang statusnya sama dengan <code>paid</code>, lalu sebut hasilnya <code>paid</code>. Perhatikan tanda sama dengannya. Satu tanda (<code>=</code>) berarti memberi nama. Dua tanda (<code>==</code>) berarti membandingkan.</li>
<li><b>Baris ketiga:</b> tampilkan isi <code>paid</code>.</li>
</ul>
<p>Kalau tabelnya berisi lima pesanan pertama TokoKita, yang tampil tiga baris ini (beberapa kolom tidak ditulis di sini supaya ringkas):</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>order_date</th><th>status</th><th>total_amount</th></tr></thead><tbody>
<tr><td>1001</td><td>2026-11-02</td><td>paid</td><td>170000</td></tr>
<tr><td>1002</td><td>2026-11-02</td><td>paid</td><td>30000</td></tr>
<tr><td>1004</td><td>2026-11-03</td><td>paid</td><td>255000</td></tr>
</tbody></table></div>
<h3>Kapan Spark benar-benar bekerja?</h3>
<p>Waktu baris pertama dan kedua dijalankan, Spark belum menyentuh satu baris data pun. Ia baru <b>mencatat rencana</b>: “nanti baca tabel ini, nanti saring yang <code>paid</code>.” Begitu kamu meminta hasil di baris ketiga, barulah driver membagi rencana itu menjadi task dan executor mulai bekerja. Karena itu baris ketiga yang terasa lama.</p>
<p>Kebiasaan menunda ini ada untungnya. Dengan melihat seluruh rencana lebih dulu, Spark bisa memilih jalan yang paling hemat. Ia tahu dari awal bahwa kamu cuma butuh pesanan <code>paid</code>, jadi pesanan lain bisa disisihkan sejak data dibaca.</p>
<p>Cara membedakannya: apakah barisnya <b>menyusun langkah</b>, atau <b>meminta hasil</b>?</p>
<div class="tw"><table class="t"><thead><tr><th>Baris kode</th><th>Jenisnya</th><th>Spark mulai mengolah data?</th></tr></thead><tbody>
<tr><td><code>orders.filter(...)</code>, <code>orders.select(...)</code></td><td>Menyusun langkah</td><td>Belum, baru dicatat.</td></tr>
<tr><td><code>paid.show()</code>, <code>paid.count()</code>, <code>paid.collect()</code></td><td>Meminta hasil</td><td>Ya.</td></tr>
<tr><td>Menulis hasilnya ke sebuah tabel</td><td>Meminta hasil</td><td>Ya.</td></tr>
</tbody></table></div>
<h3>Empat cara melihat hasil, satu yang berbahaya</h3>
<div class="tw"><table class="t"><thead><tr><th>Perintah</th><th>Yang terjadi</th><th>Kapan dipakai</th></tr></thead><tbody>
<tr><td><code>paid.show()</code></td><td>Mencetak 20 baris pertama sebagai teks. <code>show(5)</code> mencetak 5 baris. Teks yang lebih dari 20 karakter dipotong.</td><td>Mengintip isinya dengan cepat.</td></tr>
<tr><td><code>display(paid)</code></td><td>Menampilkan tabel yang bisa diklik, bawaannya 1.000 baris.</td><td>Menjelajah data dan membuat grafik.</td></tr>
<tr><td><code>paid.count()</code></td><td>Menghitung jumlah barisnya. Untuk contoh tadi, 3.</td><td>Memastikan jumlahnya masuk akal.</td></tr>
<tr><td><code>paid.collect()</code></td><td>Menarik <b>semua</b> baris dari executor ke driver.</td><td>Hanya untuk hasil yang sudah pasti kecil.</td></tr>
</tbody></table></div>
<p>Kenapa yang terakhir berbahaya? Coba hitung. Kalau satu baris kira-kira 100 byte, seratus juta baris berarti sekitar 10 GB. Selama data tersebar di banyak executor, beban itu terbagi. Begitu kamu memanggil <code>collect()</code>, semuanya dijejalkan ke memori satu program, yaitu driver. Driver kehabisan memori, dan notebook-mu gagal.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Memakai <code>collect()</code> untuk “sekadar melihat” data besar. Untuk melihat, pakai <code>show()</code> atau <code>display()</code>. Untuk menyimpan, tulis hasilnya ke tabel. Saat menulis, tiap executor menyimpan bagiannya masing-masing, jadi driver tidak perlu menampung semuanya.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Kalau soal bercerita tentang driver yang kehabisan memori, periksa dulu apakah kodenya memanggil <code>collect()</code>. Kalau soal bertanya kapan data mulai diproses, cari baris pertama yang meminta hasil.</p></aside>`,
      ],
      cek: { q: "Kamu punya 80 juta baris klik dan ingin melihat beberapa contoh isinya di notebook. Mana yang kamu pakai?", opsi: [
        { t: "clicks.collect(), supaya semua baris terkumpul dulu di satu tempat dan bisa digulir sampai ketemu contohnya.", kenapa: "Semua 80 juta baris ditarik ke driver, padahal kamu cuma butuh beberapa. Ini cara tercepat membuat driver kehabisan memori." },
        { t: "clicks.filter(...), supaya Spark langsung menampilkan baris yang cocok begitu selnya dijalankan.", kenapa: "filter baru menyusun langkah. Belum ada data yang diolah, dan tidak ada isi tabel yang tampil." },
        { t: "clicks.show(5), supaya Spark hanya mengirim lima baris pertama untuk ditampilkan.", benar: true, kenapa: "Betul. Hasilnya kecil, jadi aman untuk driver. display(clicks) juga boleh kalau kamu mau tabel yang bisa diklik." },
      ] },
      latihan: ["fabric-02-30"],
    },
    {
      title: "Ditinggal makan siang, variabelnya hilang semua",
      topik: "Spark session, Spark pool, dan biaya sesi",
      cakup: ["1.1","2.9"],
      isi: [
        `<p>Kamu menjalankan tiga sel, lalu pergi makan siang. Empat puluh menit kemudian, sel keempat gagal:</p>
<pre class="file"><code>NameError: name 'paid' is not defined</code></pre>
<p>Padahal <code>paid</code> jelas-jelas dibuat di sel kedua, dan selnya masih ada di layar. Ke mana perginya? Coba runut jamnya:</p>
<div class="tw"><table class="t"><thead><tr><th>Jam</th><th>Yang terjadi</th></tr></thead><tbody>
<tr><td>11.50</td><td>Kamu menjalankan sel pertama. Fabric meminjamkan sebuah cluster dan menyambungkannya ke notebook-mu.</td></tr>
<tr><td>12.00</td><td>Sel ketiga selesai. Variabel seperti <code>paid</code> tersimpan di memori cluster itu. Kamu pergi makan.</td></tr>
<tr><td>12.20</td><td>Sudah 20 menit tidak ada yang dijalankan. Fabric memutus sambungannya, dan isi memorinya ikut hilang.</td></tr>
<tr><td>12.22</td><td>Dua menit kemudian cluster-nya dilepas.</td></tr>
<tr><td>12.40</td><td>Kamu kembali dan menjalankan sel keempat. Fabric membuat sambungan baru, dan memorinya masih kosong.</td></tr>
</tbody></table></div>
<p>Sambungan kerja antara notebook dan cluster ini disebut <dfn>Spark session</dfn>, atau sesi Spark. Sesi dimulai saat kode pertama dijalankan. Sesi berakhir kalau kamu menghentikannya, atau kalau terlalu lama menganggur. Batas bawaannya 20 menit.</p>
<p>Yang hilang hanya isi memori: variabel, dan paket yang kamu pasang di tengah sesi. Tabel dan berkas di lakehouse aman, karena tersimpan di OneLake. Jadi obatnya sederhana: jalankan ulang sel-sel di atasnya dengan <b>Run cells above</b>.</p>
<h3>Cluster-nya datang dari mana?</h3>
<p>Fabric harus tahu cluster seperti apa yang diminta: seberapa besar komputernya, paling sedikit berapa, paling banyak berapa. Catatan berisi pilihan itu disebut <dfn>Spark pool</dfn>. Pool lebih mirip resep daripada komputer. Selama tidak ada yang memakai, tidak ada komputer yang menyala untukmu, dan membuat pool memang gratis.</p>
<h3>Mengatur berapa lama sesi menunggu</h3>
<div class="tw"><table class="t"><thead><tr><th>Berlaku untuk</th><th>Tempat mengaturnya</th><th>Siapa yang mengatur</th></tr></thead><tbody>
<tr><td>Sesi yang sedang berjalan di satu notebook</td><td>Klik status sesi di pojok kiri bawah notebook, lalu atur ulang batas waktunya.</td><td>Orang yang menjalankan notebook itu.</td></tr>
<tr><td>Satu notebook, ditulis di kodenya</td><td>Perintah <code>%%configure</code> di sel paling atas.</td><td>Orang yang boleh mengubah notebook itu.</td></tr>
<tr><td>Semua sesi interaktif di workspace</td><td><b>Spark session timeout</b> di pengaturan Spark workspace.</td><td>Admin workspace.</td></tr>
</tbody></table></div>
<p>Baris terakhir ada di halaman bernama <dfn>Spark settings</dfn>, yaitu halaman pengaturan Spark untuk satu workspace. Letaknya di <b>Workspace settings</b>, bagian <b>Data Engineering/Science</b>. Hanya Admin workspace yang bisa mengubah isinya. Hampir semua pengaturan di sisa bab ini ada di sana.</p>
<p>Contoh <code>%%configure</code> yang membuat sesi menunggu sampai satu jam (3.600 detik):</p>
<pre class="file"><code>%%configure
{
    "sessionTimeoutInSeconds": 3600
}</code></pre>
<p>Taruh sel ini paling atas, karena isinya dibaca saat sesi dibuat. Untuk notebook yang dijalankan lewat Pipeline, aturannya lebih keras: kalau <code>%%configure</code> bukan sel kode pertama, prosesnya gagal. Dengan perintah yang sama kamu juga bisa mengatur memori driver dan executor, atau memilih pool untuk satu sesi.</p>
<h3>Siapa yang membayar waktu menganggur?</h3>
<div class="tw"><table class="t"><thead><tr><th>Waktunya</th><th>Memakai jatah capacity?</th></tr></thead><tbody>
<tr><td>Sesi aktif, dari kodemu mulai jalan sampai sesi dihentikan atau habis waktunya</td><td>Ya</td></tr>
<tr><td>Cluster siaga yang belum dipakai siapa pun</td><td>Tidak</td></tr>
<tr><td>Waktu menyalakan cluster dan menyiapkan sesi</td><td>Tidak</td></tr>
<tr><td>Waktu melepas cluster setelah selesai</td><td>Tidak</td></tr>
</tbody></table></div>
<p>Perhatikan baris pertama. Sesi yang kamu tinggal makan siang masih dihitung sampai batas waktunya habis. Kalau sudah selesai bekerja, klik <b>Stop session</b>. Batas waktu yang panjang memang nyaman, tapi capacity terpakai lebih lama. Batas yang pendek lebih hemat, tapi orang jadi sering menunggu sesi baru.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk di soal: “idle interactive sessions end after 20 minutes” menunjuk ke Spark session timeout. Kata “for all the notebooks in the workspace” berarti diubah di Spark settings, bukan di tiap notebook.</p></aside>`,
      ],
      cek: { q: "Sebelum pulang kamu menulis hasil hitungan ke tabel daily_sales, tapi lupa menghentikan sesi. Besok pagi sesinya sudah berakhir. Apa yang masih ada?", opsi: [
        { t: "Tabel daily_sales masih ada, karena tersimpan di lakehouse. Variabelnya harus dibuat ulang.", benar: true, kenapa: "Betul. Tabel tinggal di OneLake dan tidak ikut hilang bersama sesi." },
        { t: "Tabel daily_sales dan semua variabel masih ada, karena notebook menyimpan isi setiap sel yang pernah dijalankan.", kenapa: "Notebook menyimpan tulisan kodenya, dan kadang hasil yang pernah tampil. Isi variabel hanya ada di memori sesi." },
        { t: "Dua-duanya hilang, karena semua yang dibuat selama sesi disimpan di memori cluster yang sudah dilepas.", kenapa: "Benar untuk variabel, tidak untuk tabel. Begitu ditulis, tabel sudah tersimpan di OneLake." },
      ] },
      latihan: ["fabric-02-15"],
    },
    {
      title: "Kode yang sama kemarin jalan, hari ini tabelnya tidak ditemukan",
      topik: "Default lakehouse dan alamat data di kode",
      cakup: ["2.9"],
      isi: [
        `<p>Baris ini kemarin jalan mulus. Hari ini kamu menyalinnya ke notebook baru, dan muncul pesan bahwa tabel <code>orders</code> tidak ditemukan:</p>
<pre class="py"><code>orders = spark.read.table("orders")</code></pre>
<p>Kodenya sama persis sampai ke titiknya. Yang berbeda ada di panel kiri notebook. Notebook kemarin tersambung ke <code>lh_silver</code>, yang baru tersambung ke <code>lh_bronze</code>. Tabel <code>orders</code> hanya ada di <code>lh_silver</code>.</p>
<p>Nama <code>orders</code> itu ibarat “rumah nomor 5” tanpa nama jalan. Spark harus menebak jalannya, dan tebakannya selalu sama: lakehouse yang diberi tanda pin di panel kiri notebook. Lakehouse itu disebut <dfn>default lakehouse</dfn>.</p>
<h3>Apa saja yang bergantung padanya</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang kamu tulis di kode</th><th>Dicari di mana</th></tr></thead><tbody>
<tr><td><code>orders</code></td><td>Default lakehouse, schema <code>dbo</code>.</td></tr>
<tr><td><code>kurir.shipments</code></td><td>Default lakehouse, schema <code>kurir</code>.</td></tr>
<tr><td><code>Files/shipments/</code></td><td>Folder Files di default lakehouse. Alamat pendek seperti ini disebut alamat relatif.</td></tr>
<tr><td><code>Tables/dbo/orders</code></td><td>Folder tabelnya di default lakehouse. Bentuk ini hanya berlaku kalau lakehouse-nya memakai schema. Tanpa schema, tulis <code>Tables/orders</code>.</td></tr>
<tr><td><code>lh_bronze.kurir.shipments</code></td><td>Lakehouse <code>lh_bronze</code>, walaupun default-nya lakehouse lain.</td></tr>
<tr><td>Alamat lengkap (ABFS path)</td><td>Persis di tempat yang tertulis. Tidak peduli default lakehouse-nya apa.</td></tr>
</tbody></table></div>
<p>ABFS path sudah kamu kenal di <a href="#fabric-01">Bab 2</a>. Untuk folder kurir di <code>lh_bronze</code>, bentuknya begini:</p>
<pre class="file"><code>abfss://TokoKita-Dev@onelake.dfs.fabric.microsoft.com/lh_bronze.Lakehouse/Files/shipments/</code></pre>
<p>Tidak usah mengetiknya sendiri. Klik kanan berkas atau folder di explorer, lalu pilih <b>Copy ABFS path</b> untuk alamat lengkap, atau <b>Copy relative path for Spark</b> untuk alamat pendek.</p>
<h3>Aturan yang sering terlewat</h3>
<ul>
<li>Satu notebook boleh tersambung ke beberapa lakehouse, tapi hanya satu yang menjadi default.</li>
<li>Untuk menggantinya, pindahkan tanda pin, lalu <b>mulai ulang sesi</b>. Selama sesi lama masih hidup, Spark masih memakai pilihan lama. Hal yang sama berlaku kalau default lakehouse berganti nama.</li>
<li>Ikon <b>X</b> di samping nama lakehouse hanya melepasnya dari notebook. Lakehouse-nya tetap ada di workspace.</li>
<li>Untuk memakai nama schema di kode, default lakehouse harus memakai schema. Pilihan lainnya, notebook tidak punya default lakehouse sama sekali.</li>
<li>Kalau beberapa lakehouse dipasang dan kamu memakai Spark SQL dengan nama pendek, pastikan lakehouse tujuannya satu workspace dengan default lakehouse. Untuk membaca lintas workspace, tulis nama lengkap <code>workspace.lakehouse.schema.tabel</code>.</li>
</ul>
<h3>Alamat pendek atau alamat lengkap?</h3>
<p>Dua-duanya benar. Yang menentukan adalah apa yang ingin kamu lakukan nanti:</p>
<div class="tw"><table class="t"><thead><tr><th>Kalau kebutuhannya begini</th><th>Pilih</th></tr></thead><tbody>
<tr><td>Notebook yang sama dipakai di lakehouse Dev, lalu di lakehouse Prod.</td><td>Alamat pendek. Kodenya tidak berubah, cukup ganti default lakehouse.</td></tr>
<tr><td>Satu notebook membaca dari <code>lh_bronze</code> dan menulis ke <code>lh_silver</code>.</td><td>Jadikan salah satunya default, dan pakai nama lengkap atau ABFS path untuk yang lain.</td></tr>
<tr><td>Kode harus selalu menunjuk tempat yang sama, siapa pun yang membukanya.</td><td>Alamat lengkap.</td></tr>
</tbody></table></div>
<aside class="jebak"><p><b>Yang sering salah.</b> Memindahkan pin lalu langsung menjalankan sel berikutnya. Sesi lama belum tahu pin-nya pindah, jadi kamu bisa membaca atau menulis di lakehouse yang salah tanpa pesan error. Mulai ulang sesinya dulu.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk di soal: kode memakai <code>Files/…</code> atau nama tabel tanpa awalan, lalu soal menyebut dua lakehouse. Cari tahu dulu mana yang menjadi default lakehouse. Jawabannya bergantung ke situ.</p></aside>`,
      ],
      cek: { q: "Notebook punya default lakehouse lh_silver. Kamu perlu membaca berkas di folder Files milik lh_bronze tanpa mengubah default-nya. Alamat mana yang dipakai?", opsi: [
        { t: "Files/shipments/, karena Spark mencari folder itu di semua lakehouse yang dipasang di notebook.", kenapa: "Alamat pendek hanya dicari di default lakehouse, yaitu lh_silver. Spark tidak berkeliling ke lakehouse lain." },
        { t: "Alamat ABFS lengkap yang menyebut lh_bronze, karena alamat itu tidak bergantung pada default lakehouse.", benar: true, kenapa: "Betul. Alamat lengkap menunjuk langsung ke tempatnya, jadi pin boleh tetap di lh_silver." },
        { t: "dbo.shipments, karena semua berkas di folder Files bisa dipanggil lewat schema bawaan milik lakehouse.", kenapa: "Nama schema dan tabel hanya untuk tabel di folder Tables. Lagi pula, nama itu tetap dicari di lh_silver." },
      ] },
      latihan: ["fabric-02-09"],
    },
    {
      title: "Sebelum dihitung, berkasnya sudah datang belum?",
      topik: "notebookutils: mengurus berkas, notebook, dan rahasia",
      cakup: ["2.9"],
      isi: [
        `<p>Pukul enam pagi, notebook-mu memuat berkas kurir tanggal 4. Hasilnya nol baris. Setelah dicari-cari, ternyata mitra kurir terlambat mengirim. Berkasnya memang belum ada.</p>
<p>Seharusnya sebelum mengolah isinya, kamu bertanya hal yang lebih sederhana dulu: berkas apa saja yang sudah datang? Itu bukan soal menghitung data, jadi bukan pekerjaan untuk <code>filter</code>. Fabric menyediakan kotak perkakas untuk urusan seperti ini:</p>
<pre class="py"><code>notebookutils.fs.ls("Files/shipments")</code></pre>
<p><code>fs</code> singkatan dari <i>file system</i>, dan <code>ls</code> singkatan dari <i>list</i>. Artinya: “sebutkan isi folder <code>Files/shipments</code> di default lakehouse.” Untuk tiap isi folder, kamu mendapat nama, alamat, ukuran, dan keterangan apakah itu berkas atau folder. Pagi tadi jawabannya kira-kira begini:</p>
<div class="tw"><table class="t"><thead><tr><th>name</th><th>isFile</th></tr></thead><tbody>
<tr><td>shipments_20261102.csv</td><td>True</td></tr>
<tr><td>shipments_20261103.csv</td><td>True</td></tr>
</tbody></table></div>
<p>Tanggal 4 tidak ada di daftar. Dengan satu baris tambahan, notebook-mu bisa memeriksanya sendiri:</p>
<pre class="py"><code>notebookutils.fs.exists("Files/shipments/shipments_20261104.csv")</code></pre>
<p>Jawabannya <code>False</code>, dan notebook bisa berhenti baik-baik sebelum menghasilkan laporan kosong. Kotak perkakas bawaan ini bernama <dfn>notebookutils</dfn>. Tidak perlu dipasang, langsung tersedia di notebook Fabric.</p>
<h3>Laci pertama: berkas dan folder</h3>
<div class="tw"><table class="t"><thead><tr><th>Perintah <code>notebookutils.fs</code></th><th>Gunanya</th></tr></thead><tbody>
<tr><td><code>ls</code></td><td>Menyebutkan isi folder.</td></tr>
<tr><td><code>exists</code></td><td>Memeriksa apakah sebuah berkas atau folder ada.</td></tr>
<tr><td><code>mkdirs</code></td><td>Membuat folder, sekalian folder di atasnya kalau belum ada.</td></tr>
<tr><td><code>cp</code></td><td>Menyalin berkas. Untuk menyalin folder beserta isinya, tambahkan <code>True</code> di akhir, karena bawaannya tidak ikut.</td></tr>
<tr><td><code>fastcp</code></td><td>Menyalin data besar dengan lebih cepat. Isi folder otomatis ikut.</td></tr>
<tr><td><code>mv</code></td><td>Memindahkan atau mengganti nama berkas dan folder.</td></tr>
<tr><td><code>put</code> dan <code>append</code></td><td>Menulis teks ke berkas, atau menambah teks di akhir berkas. Jangan dipakai oleh beberapa proses sekaligus pada berkas yang sama, karena hasilnya bisa rusak.</td></tr>
<tr><td><code>head</code></td><td>Mengintip bagian awal berkas teks, bawaannya sampai 100 KB.</td></tr>
<tr><td><code>rm</code></td><td>Menghapus berkas. Untuk folder yang berisi, tambahkan <code>True</code> di akhir.</td></tr>
</tbody></table></div>
<p>Alamat pendek seperti <code>Files/…</code> selalu dicari di default lakehouse. Untuk lakehouse lain, pakai ABFS path.</p>
<h3>Laci lainnya</h3>
<div class="tw"><table class="t"><thead><tr><th>Bagian</th><th>Gunanya</th></tr></thead><tbody>
<tr><td><code>notebookutils.notebook</code></td><td>Menjalankan notebook lain dari notebook ini, dan membuat atau menghapus notebook lewat kode.</td></tr>
<tr><td><code>notebookutils.credentials</code></td><td>Mengambil token akses (tiket masuk sementara ke layanan lain), atau mengambil kata sandi dari Azure Key Vault (layanan Azure untuk menyimpan kata sandi dan kunci). Dengan ini, rahasia tidak perlu ditulis di kode.</td></tr>
<tr><td><code>notebookutils.lakehouse</code></td><td>Membuat, mengubah, dan menghapus lakehouse lewat kode.</td></tr>
<tr><td><code>notebookutils.runtime</code></td><td>Membaca keterangan sesi yang sedang berjalan, misalnya nama notebook dan workspace-nya.</td></tr>
<tr><td><code>notebookutils.session</code></td><td>Menghentikan sesi atau memulai ulang Python dari kode.</td></tr>
<tr><td><code>notebookutils.variableLibrary</code></td><td>Membaca nilai pengaturan yang disimpan terpusat di workspace.</td></tr>
<tr><td><code>notebookutils.powerquery</code></td><td>Menjalankan kueri Power Query dari notebook (preview per Desember 2026).</td></tr>
</tbody></table></div>
<p>Masih ada beberapa bagian lain, misalnya untuk memanggil fungsi buatan tim dan mengirim kejadian bisnis. Tidak perlu dihafal. Daftar lengkapnya muncul kalau kamu menjalankan <code>notebookutils.help()</code>, dan rincian satu bagian muncul dengan <code>notebookutils.fs.help()</code>.</p>
<aside class="tips"><p>Di kode lama kamu akan menemukan nama <code>mssparkutils</code>. Itu nama lamanya. Kodenya masih jalan, tapi nama itu akan dihentikan suatu saat nanti, jadi pakai <code>notebookutils</code> untuk kode baru. Modul ini dirancang untuk Spark 3.4 ke atas.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk di soal: “list the files”, “copy files”, atau “retrieve a secret from Azure Key Vault” di dalam notebook mengarah ke notebookutils. Kalau yang diminta mengolah baris data, itu pekerjaan PySpark atau Spark SQL.</p></aside>`,
      ],
      cek: { q: "Notebook-mu harus masuk ke layanan pihak ketiga dengan kata sandi. Tim keamanan melarang kata sandi ditulis di kode. Apa yang kamu pakai?", opsi: [
        { t: "notebookutils.fs.put, supaya kata sandi disimpan sebagai berkas teks di folder Files lalu dibaca tiap kali notebook jalan.", kenapa: "Kata sandinya memang tidak lagi di kode, tapi sekarang tergeletak di lakehouse dan bisa dibaca siapa pun yang punya akses ke Files." },
        { t: "notebookutils.credentials, supaya kata sandi diambil dari Azure Key Vault saat notebook jalan.", benar: true, kenapa: "Betul. Rahasianya tetap di Key Vault. Kode hanya menyebut nama rahasianya." },
        { t: "notebookutils.runtime, supaya kata sandi dibaca dari keterangan sesi yang sedang berjalan.", kenapa: "Bagian runtime hanya memberi keterangan seperti nama notebook dan workspace. Tidak ada rahasia di sana." },
      ] },
      latihan: ["fabric-02-10"],
    },
    {
      title: "Kenapa notebook yang satu siap 8 detik, yang lain 3 menit?",
      topik: "Starter pool dan custom Spark pool",
      cakup: ["1.1"],
      isi: [
        `<p>Pagi ini kamu membuka dua notebook. Yang pertama siap dalam 8 detik. Yang kedua baru mulai setelah hampir 3 menit. Padahal isinya sama-sama menjumlahkan lima baris pesanan, dan hasilnya sama-sama Rp585.000.</p>
<p>Hitungannya sendiri selesai sekejap. Yang makan waktu adalah menunggu komputernya. Fabric sudah menyalakan sejumlah cluster lebih dulu dan membiarkannya siaga. Notebook pertama tinggal memakai salah satunya, seperti naik taksi yang sudah menunggu di depan hotel. Kumpulan cluster siaga ini disebut <dfn>starter pool</dfn>. Setiap workspace langsung mendapatkannya tanpa menyiapkan apa pun.</p>
<p>Notebook kedua dijalankan di workspace yang pool-nya dibuat sendiri oleh Admin, dengan ukuran komputer pilihannya. Pool seperti ini disebut <dfn>custom Spark pool</dfn>. Komputernya belum menyala waktu kamu datang. Fabric harus memesannya dulu dari Azure, dan itulah tiga menitmu.</p>
<h3>Bandingkan keduanya</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Starter pool</th><th>Custom Spark pool</th></tr></thead><tbody>
<tr><td>Siapa yang menyiapkan</td><td>Microsoft. Sudah ada di setiap workspace.</td><td>Admin workspace, asalkan admin capacity mengizinkan pembuatan pool sendiri.</td></tr>
<tr><td>Waktu mulai</td><td>Biasanya 5–10 detik.</td><td>Sekitar 3 menit, karena komputernya dinyalakan dulu.</td></tr>
<tr><td>Ukuran komputer</td><td>Selalu Medium. Tidak ada pilihan lain.</td><td>Bisa dipilih: Small, Medium, Large, X-Large, atau XX-Large.</td></tr>
<tr><td>Jumlah komputer</td><td>Bisa naik turun sendiri. Batas atasnya tergantung ukuran capacity.</td><td>Diatur sendiri, paling banyak 200.</td></tr>
<tr><td>Berapa buah</td><td>Satu untuk tiap workspace.</td><td>Boleh membuat beberapa. Salah satunya bisa dijadikan pool bawaan.</td></tr>
<tr><td>Biaya</td><td>Dihitung selama sesi aktif.</td><td>Sama. Membuat pool tidak dikenai biaya.</td></tr>
</tbody></table></div>
<h3>Cepat, tapi tidak dijanjikan</h3>
<p>Baca lagi kata “biasanya” di tabel tadi. Cluster siaga itu jumlahnya terbatas. Kalau pengguna lain di region yang sama (lokasi pusat data tempat capacity-mu berada) sedang ramai, bisa jadi tidak ada yang tersisa. Fabric lalu menyalakan cluster baru untukmu, dan kamu menunggu sekitar 2–5 menit.</p>
<p>Microsoft menyebutnya <i>best effort</i>, artinya diusahakan, tapi tidak dijamin untuk setiap kali jalan. Jadi, jangan menyusun jadwal kerja yang baru aman kalau notebook selalu mulai dalam 10 detik.</p>
<h3>Mengganti pool bawaan</h3>
<p>Setiap workspace punya satu pool bawaan, yaitu pool yang dipakai notebook kalau tidak ada pilihan lain. Letaknya di Spark settings, tab <b>Pool</b>, kotak <b>Default pool for workspace</b>. Di situ Admin workspace bisa memilih starter pool atau salah satu custom Spark pool.</p>
<p>Pikirkan akibatnya sebelum mengganti. Begitu pool bawaan pindah ke custom Spark pool, <b>semua</b> notebook di workspace itu ikut menunggu sekitar 3 menit setiap kali memulai sesi. Dimas yang cuma ingin mengintip sepuluh baris pun ikut menunggu.</p>
<h3>Kapan memilih yang mana?</h3>
<div class="tw"><table class="t"><thead><tr><th>Kalau kebutuhannya begini</th><th>Pilih</th></tr></thead><tbody>
<tr><td>Analis sering membuka notebook singkat, dan komputer Medium sudah cukup.</td><td>Starter pool.</td></tr>
<tr><td>Satu pekerjaan butuh komputer dengan memori lebih besar.</td><td>Custom Spark pool dengan ukuran yang sesuai.</td></tr>
<tr><td>Pekerjaannya ringan sekali, dan kamu ingin komputer yang lebih kecil supaya hemat.</td><td>Custom Spark pool berukuran Small.</td></tr>
<tr><td>Kamu cuma ingin sesi mulai lebih cepat.</td><td>Starter pool. Custom Spark pool biasa malah lebih lambat mulainya.</td></tr>
</tbody></table></div>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira custom Spark pool pasti “lebih bagus” karena bisa diatur. Ukuran yang lebih besar mempercepat hitungan, bukan mempercepat mulainya.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk di soal: “start within seconds” dan “minimize administrative effort” mengarah ke starter pool. “A specific node size”, misalnya Large, mengarah ke custom Spark pool. Kalau dua-duanya diminta, baca lagi soalnya, karena starter pool hanya punya Medium.</p></aside>`,
      ],
      cek: { q: "Tim analis mengeluh notebook mereka selalu lama mulai, sekitar 3 menit. Pool bawaan workspace adalah custom Spark pool berukuran Medium. Hitungan mereka ringan. Apa yang sebaiknya diubah?", opsi: [
        { t: "Ukuran node di custom pool dinaikkan ke Large, supaya komputernya lebih kuat dan menyala lebih cepat.", kenapa: "Ukuran besar mempercepat hitungan yang berat. Waktu menyalakan komputernya tidak ikut hilang, dan hitungan mereka toh ringan." },
        { t: "Dibuat satu custom pool untuk tiap analis, supaya mereka tidak saling menunggu komputer setiap pagi.", kenapa: "Mereka tidak sedang berebut. Setiap custom pool tetap harus menyalakan komputernya dulu, jadi semua orang masih menunggu." },
        { t: "Pool bawaan dikembalikan ke starter pool, supaya notebook memakai cluster yang sudah siaga.", benar: true, kenapa: "Betul. Ukurannya sama-sama Medium, jadi yang berubah hanya waktu tunggunya: biasanya jadi 5–10 detik." },
      ] },
      latihan: ["fabric-02-03"],
    },
    {
      title: "Kemarin 8 detik, hari ini 6 menit",
      topik: "Apa saja yang membuat sesi Spark lama dimulai",
      cakup: ["1.1"],
      isi: [
        `<p>Kemarin notebook-mu siap dalam 8 detik. Hari ini 6 menit. Pool-nya masih starter pool, kodenya tidak berubah satu huruf pun.</p>
<p>Kamu bertanya ke Bayu, dan ternyata ada dua hal yang terjadi bersamaan. Kemarin sore Dimas menambahkan dua paket kode untuk membuat grafik. Lalu pagi ini region-nya sedang ramai, jadi cluster siaga habis. Hitungannya begini:</p>
<ul>
<li>menyalakan cluster baru: 3 menit;</li>
<li>memasang paket tambahan: 3 menit;</li>
<li>total: 6 menit.</li>
</ul>
<p>Paket kode buatan orang lain yang tinggal dipakai, seperti milik Dimas tadi, disebut <dfn>library</dfn>. Fabric sudah membawa banyak library umum. Yang memakan waktu adalah library tambahan di luar bawaan.</p>
<h3>Dua bagian waktu tunggu</h3>
<p>Setiap sesi melewati dua langkah sebelum kode pertamamu jalan:</p>
<ol class="alur"><li>1. Mendapatkan cluster</li><li>2. Menyesuaikannya: memasang library dan pengaturan tambahan</li><li>Sel pertama jalan</li></ol>
<p>Kalau kamu tahu lamanya tiap langkah, total waktunya tinggal dijumlahkan:</p>
<div class="tw"><table class="t"><thead><tr><th>Keadaan</th><th>Langkah 1</th><th>Langkah 2</th><th>Total</th></tr></thead><tbody>
<tr><td>Starter pool, tanpa tambahan apa pun</td><td>5–10 detik</td><td>Tidak ada</td><td>5–10 detik</td></tr>
<tr><td>Starter pool dengan library tambahan</td><td>5–10 detik</td><td>30 detik–5 menit</td><td>Sekitar 35 detik sampai 5 menit lebih</td></tr>
<tr><td>Region sedang ramai, tanpa library tambahan</td><td>2–5 menit</td><td>Tidak ada</td><td>2–5 menit</td></tr>
<tr><td>Region sedang ramai, dengan library tambahan</td><td>2–5 menit</td><td>30 detik–5 menit</td><td>2,5–10 menit</td></tr>
<tr><td>Workspace memakai jaringan privat, tanpa library tambahan</td><td>2–5 menit</td><td>Tidak ada</td><td>2–5 menit</td></tr>
<tr><td>Workspace memakai jaringan privat, dengan library tambahan</td><td>2–5 menit</td><td>30 detik–5 menit</td><td>2,5–10 menit</td></tr>
<tr><td>Ukuran node bukan Medium, atau pengaturan komputernya diubah</td><td>2–5 menit</td><td>Tergantung library</td><td>Mulai dari 2–5 menit</td></tr>
<tr><td>Custom Spark pool</td><td>Sekitar 3 menit</td><td>Tergantung library</td><td>Mulai dari sekitar 3 menit</td></tr>
</tbody></table></div>
<p>Langkah kedua juga muncul kalau kamu menambahkan <b>Spark properties</b>, yaitu pengaturan rinci Spark berupa pasangan nama dan nilai. Jadi, tanpa library pun, starter pool hanya cepat kalau dipakai apa adanya.</p>
<h3>Jaringan privat: tidak ada cluster siaga</h3>
<p>Dua fitur jaringan membuat starter pool tidak bisa dipakai sama sekali:</p>
<ul>
<li><b>Private Link</b>, yaitu jalur masuk ke Fabric lewat jaringan pribadi perusahaan, tanpa melewati internet umum;</li>
<li><b>Managed VNet</b> (managed virtual network), yaitu jaringan tertutup yang dibuatkan dan diurus Fabric untuk sebuah workspace.</li>
</ul>
<p>Begitu salah satunya aktif, setiap sesi harus menyalakan cluster baru, jadi 2–5 menit adalah hal yang normal. Khusus pekerjaan Spark pertama setelah Private Link dinyalakan, tunggunya bisa 10–15 menit, karena Fabric menyiapkan jaringannya dulu.</p>
<h3>Mencari penyebabnya</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang kamu lihat</th><th>Kemungkinan penyebab</th><th>Yang bisa dilakukan</th></tr></thead><tbody>
<tr><td>Lambat sejak ada library baru, dan semua orang merasakannya.</td><td>Library dipasang setiap kali sesi mulai.</td><td>Buang yang tidak dipakai, atau ganti cara memasangnya. Caranya dibahas nanti di bab ini.</td></tr>
<tr><td>Lambat hanya sesekali di jam ramai, tanpa ada yang mengubah apa pun.</td><td>Cluster siaga di region sedang habis.</td><td>Tidak ada yang rusak. Kalau harus selalu cepat di jam tertentu, ada pool yang bisa dipanaskan menurut jadwal. Ini juga dibahas nanti.</td></tr>
<tr><td>Selalu 2–5 menit, siang dan malam, sejak jaringan privat dinyalakan.</td><td>Starter pool tidak didukung di jaringan privat.</td><td>Masukkan waktu tunggu itu ke jadwal kerja.</td></tr>
<tr><td>Selalu sekitar 3 menit sejak pool bawaan diganti.</td><td>Workspace sekarang memakai custom Spark pool.</td><td>Kembali ke starter pool kalau ukuran Medium cukup.</td></tr>
</tbody></table></div>
<aside class="tips"><p>Angka custom Spark pool tidak sama di semua halaman Microsoft. Halaman Spark compute dan halaman pengaturan workspace menulis sekitar 3 menit, sedangkan satu halaman lain menulis sekitar 1 menit (dibaca 28 Desember 2026). Yang konsisten di semuanya: lebih lama daripada starter pool.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Kalau soal menyebut “managed virtual network” atau “private link” lalu mengeluh sesi butuh beberapa menit, jangan sibuk mengubah ukuran pool. Penyebabnya starter pool tidak didukung di sana.</p></aside>`,
      ],
      cek: { q: "Workspace memakai starter pool tanpa library tambahan. Sejak Senin lalu, setiap sesi butuh 2–5 menit untuk mulai, siang maupun malam. Penyebab mana yang paling cocok?", opsi: [
        { t: "Jaringan privat dinyalakan di workspace itu, sehingga starter pool tidak bisa dipakai lagi.", benar: true, kenapa: "Betul. Lambatnya menetap dan mulai di hari tertentu. Itu ciri perubahan pengaturan, bukan keramaian sesaat." },
        { t: "Region sedang ramai, sehingga cluster siaga kebetulan selalu habis setiap kali ada notebook yang dijalankan sejak Senin.", kenapa: "Keramaian datang dan pergi, dan kasusnya jarang. Kalau siang malam selama berhari-hari sama lambatnya, cari penyebab yang menetap." },
        { t: "Batas waktu sesi dipendekkan, sehingga setiap sesi butuh waktu lebih lama untuk dinyalakan kembali.", kenapa: "Batas waktu yang pendek membuat sesi lebih sering dimulai ulang. Tiap mulainya tetap 5–10 detik kalau starter pool tersedia." },
      ] },
      latihan: ["fabric-02-20"],
    },
    {
      title: "Satu node di pagi hari, sepuluh saat ramai",
      topik: "Autoscale dan dynamic allocation",
      cakup: ["1.1"],
      isi: [
        `<p>Bayu memperlihatkan catatan pemakaian starter pool kemarin:</p>
<div class="tw"><table class="t"><thead><tr><th>Jam</th><th>Pekerjaannya</th><th>Node yang dipakai</th></tr></thead><tbody>
<tr><td>07.00</td><td>Dimas mengintip beberapa baris pesanan.</td><td>1</td></tr>
<tr><td>13.00</td><td>Kamu meringkas dua tahun data klik.</td><td>10</td></tr>
<tr><td>13.40</td><td>Ringkasan selesai, tinggal kueri kecil.</td><td>2</td></tr>
</tbody></table></div>
<p>Tidak ada yang mengklik apa pun untuk mengubah jumlahnya. Pool menambah node waktu kerjaan menumpuk, lalu melepasnya waktu sepi. Kemampuan ini disebut <dfn>autoscale</dfn>. Yang kamu tentukan cuma dua angka: paling sedikit berapa node, dan paling banyak berapa.</p>
<h3>Ada satu pengatur lagi</h3>
<p>Autoscale mengurus jumlah komputer. Tapi ingat, yang bekerja adalah executor. Misalkan pekerjaanmu punya 200 task, sedangkan executor-nya baru dua. Spark bisa meminta executor tambahan untuk pekerjaan itu, lalu mengembalikannya setelah selesai atau saat menganggur. Ini disebut <dfn>dynamic allocation</dfn>. Di layar tulisannya <b>Dynamically allocate executors</b>.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Autoscale</th><th>Dynamic allocation</th></tr></thead><tbody>
<tr><td>Yang naik turun</td><td>Jumlah node di dalam pool.</td><td>Jumlah executor yang dipegang satu pekerjaan.</td></tr>
<tr><td>Pertanyaan yang dijawab</td><td>“Perlu berapa komputer?”</td><td>“Pekerjaan ini perlu berapa pekerja?”</td></tr>
<tr><td>Yang kamu atur</td><td>Node paling sedikit dan paling banyak.</td><td>Executor paling sedikit dan paling banyak.</td></tr>
<tr><td>Di starter pool</td><td>Menyala dari awal.</td><td>Menyala dari awal.</td></tr>
</tbody></table></div>
<p>Karena satu node berisi satu executor, keduanya biasanya bergerak bersama: pekerjaan minta executor lagi, lalu pool menambah node untuk menampungnya.</p>
<h3>Mengubah batasnya</h3>
<p>Kenapa jam 13.00 tadi berhenti di 10? Karena itu batas bawaan starter pool di F64. Batas itu masih bisa digeser. Di F64, paling jauh sampai 16. Langkahnya:</p>
<ol>
<li>Buka <b>Workspace settings</b> &gt; <b>Data Engineering/Science</b> &gt; <b>Spark settings</b>.</li>
<li>Di kotak <b>Default pool for workspace</b>, pilih <b>StarterPool</b>.</li>
<li>Klik <b>ikon pensil</b> di bagian <b>Pool details</b>.</li>
<li>Geser batas di <b>Autoscale</b> dan <b>Dynamically allocate executors</b>.</li>
<li>Klik <b>Save</b>. Untuk membatalkan perubahan, klik <b>Discard</b>.</li>
</ol>
<p>Yang boleh melakukannya hanya Admin workspace.</p>
<h3>Angka paling sedikit juga penting</h3>
<p>Saat sebuah pekerjaan dikirim, Fabric langsung menyisihkan tenaga sebesar jumlah node paling sedikit. Jadi angka itu punya dua sisi:</p>
<ul>
<li><b>Dibuat kecil:</b> pekerjaan mulai dengan tenaga kecil, dan lebih banyak pekerjaan bisa jalan bersamaan.</li>
<li><b>Dibuat besar:</b> pekerjaan langsung bertenaga sejak awal, tapi lebih sedikit pekerjaan yang muat.</li>
</ul>
<h3>Kapan autoscale dimatikan?</h3>
<p>Kalau dimatikan, jumlah node menjadi tetap. Ini berguna untuk pekerjaan malam yang harus selesai dalam waktu yang bisa ditebak: tenaganya selalu sama, jadi lama jalannya juga mirip setiap malam. Untuk pemakaian yang naik turun sepanjang hari, biarkan menyala.</p>
<p>Ada satu Spark property yang berhubungan: <code>spark.yarn.executor.decommission.enabled</code>. Nilai bawaannya <code>true</code>, artinya node yang jarang terpakai otomatis dilepas. Kalau menurutmu Spark terlalu cepat melepas node, ubah menjadi <code>false</code>.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Menaikkan batas paling banyak, lalu berharap semua notebook jadi lebih cepat. Angka itu cuma batas atas. Notebook kecil Dimas tetap memakai satu node, karena task-nya memang sedikit.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk di soal: “automatically add or remove nodes” menunjuk ke Autoscale. “Request more executors for a running job” menunjuk ke Dynamically allocate executors. “A fixed number of nodes” berarti autoscale dimatikan.</p></aside>`,
      ],
      cek: { q: "Capacity F64 dengan starter pool berpengaturan bawaan. Pekerjaan malam sebenarnya bisa memakai 14 node, tapi selalu berhenti di 10. Apa yang dilakukan?", opsi: [
        { t: "Memindahkan workspace ke SKU yang lebih besar, karena 10 node adalah batas tertinggi starter pool di F64 dan tidak bisa digeser.", kenapa: "Angka 10 hanya batas bawaan. Di F64, batas itu masih bisa digeser sampai 16 tanpa membayar capacity lebih besar." },
        { t: "Meminta Admin workspace menaikkan batas node starter pool lewat ikon pensil di Pool details.", benar: true, kenapa: "Betul. Di F64 batasnya bisa sampai 16, jadi 14 masih muat." },
        { t: "Mematikan autoscale, karena tanpa autoscale starter pool memakai semua node yang tersedia di capacity.", kenapa: "Kebalikannya. Tanpa autoscale jumlah node menjadi tetap, dan batas atasnya tetap berlaku." },
      ] },
      latihan: ["fabric-02-33"],
    },
    {
      title: "Butuh komputer yang lebih besar, bukan lebih banyak",
      topik: "Ukuran node dan cara membuat custom Spark pool",
      cakup: ["1.1"],
      isi: [
        `<p>Pekerjaan yang meringkas data klik gagal karena kehabisan memori. Kamu menambah node dari 4 menjadi 8. Gagal lagi, di tempat yang sama.</p>
<p>Penyebabnya baru kelihatan setelah kamu tahu ukuran potongannya. Ada satu potongan data yang butuh sekitar 90 GB memori saat diolah, sedangkan satu node Medium hanya punya 64 GB. Menambah node berarti menambah jumlah pekerja, tapi potongan besar itu tetap harus muat di <b>satu</b> pekerja. Seperti lemari yang tidak muat di mobil: memanggil tiga mobil lagi tidak menolong, yang dibutuhkan satu truk.</p>
<h3>Lima ukuran</h3>
<p>Kekuatan sebuah node ditentukan oleh dua hal. Yang pertama memori. Yang kedua <dfn>vCore</dfn>, yaitu satuan tenaga hitung, kira-kira setara satu inti prosesor. Makin banyak vCore di satu node, makin banyak task yang bisa dikerjakan bersamaan di sana.</p>
<div class="tw"><table class="t"><thead><tr><th>Ukuran</th><th>vCore</th><th>Memori</th><th>Cocok untuk</th><th>Paling banyak di F64</th></tr></thead><tbody>
<tr><td>Small</td><td>4</td><td>32 GB</td><td>Mencoba kode dan pekerjaan ringan.</td><td>96 node</td></tr>
<tr><td>Medium</td><td>8</td><td>64 GB</td><td>Pekerjaan umum. Ini juga ukuran starter pool.</td><td>48 node</td></tr>
<tr><td>Large</td><td>16</td><td>128 GB</td><td>Data besar atau pekerjaan yang rakus memori.</td><td>24 node</td></tr>
<tr><td>X-Large</td><td>32</td><td>256 GB</td><td>Pekerjaan yang sangat berat.</td><td>12 node</td></tr>
<tr><td>XX-Large</td><td>64</td><td>512 GB</td><td>Pekerjaan terbesar.</td><td>6 node</td></tr>
</tbody></table></div>
<p>Polanya enak diingat: naik satu ukuran, vCore dan memorinya jadi dua kali lipat. Potongan 90 GB tadi butuh minimal Large.</p>
<h3>Dari mana angka 48 dan 24?</h3>
<p>Kolom terakhir bisa kamu hitung sendiri, asal tahu dua aturan:</p>
<ul>
<li>1 CU (satuan ukuran capacity) sama dengan 2 vCore Spark. Jadi F64 punya 64 × 2 = 128 vCore.</li>
<li>Untuk sementara, Spark boleh memakai tenaga melebihi jatah itu. Di F64 sampai tiga kali lipatnya: 128 × 3 = 384 vCore.</li>
</ul>
<p>Sekarang bagi 384 dengan ukuran node. Untuk Medium: 384 ÷ 8 = 48 node. Untuk Large?</p>
<details><summary>Lihat hitungannya</summary><p>384 ÷ 16 = 24 node. Total tenaganya sama saja. Bedanya, tenaga itu dibagi ke 24 komputer besar, bukan 48 komputer sedang.</p></details>
<p>Itu batas menurut tenaga capacity. Ada batas lain yang berlaku untuk semua: satu custom Spark pool paling banyak berisi <b>200 node</b>, sebesar apa pun capacity-nya.</p>
<h3>Menambah node atau memperbesar node?</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang terjadi</th><th>Yang diubah</th></tr></thead><tbody>
<tr><td>Banyak task kecil menunggu giliran, tapi tidak ada yang gagal.</td><td>Tambah jumlah node.</td></tr>
<tr><td>Satu potongan data tidak muat di memori satu executor.</td><td>Pilih ukuran node yang lebih besar.</td></tr>
<tr><td>Driver kehabisan memori setelah <code>collect()</code>.</td><td>Perbaiki kodenya dulu. Ukuran node cuma menunda masalahnya.</td></tr>
<tr><td>Cluster sering menganggur dan pekerjaannya ringan.</td><td>Pilih Small, atau kurangi jumlah node.</td></tr>
</tbody></table></div>
<h3>Membuat pool dengan ukuran sendiri</h3>
<ol>
<li>Buka <b>Workspace settings</b> &gt; <b>Data Engineering/Science</b> &gt; <b>Spark settings</b>.</li>
<li>Di tab <b>Pool</b>, buka kotak <b>Default pool for workspace</b>, lalu pilih <b>New Pool</b>.</li>
<li>Isi namanya, misalnya <code>pool-klik-large</code>.</li>
<li>Pilih <b>Node family</b> (keluarga node). Pilihannya <b>Memory optimized</b>, yaitu node yang memorinya besar untuk setiap vCore.</li>
<li>Pilih <b>Node size</b>, lalu atur Autoscale dan Dynamically allocate executors.</li>
<li>Klik <b>Create</b>.</li>
</ol>
<p>Dua syarat harus terpenuhi. Kamu harus <b>Admin workspace</b>. Lalu, admin capacity harus mengizinkan pembuatan pool lewat pengaturan <b>Customized workspace pools</b>, yang bawaannya memang menyala. Kalau pilihan New Pool tidak bisa dipakai padahal kamu Admin workspace, tanyakan pengaturan itu ke admin capacity.</p>
<p>Ukuran node boleh diubah setelah pool jadi. Tapi sesi yang sedang berjalan masih memakai ukuran lama, jadi mulai ulang sesinya.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Memilih X-Large atau XX-Large di capacity trial. Dua ukuran itu hanya tersedia di capacity berbayar.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk di soal: “memory-intensive” atau “each node must have at least 128 GB of memory” meminta ukuran node. Karena starter pool selalu Medium, jawabannya pasti custom Spark pool.</p></aside>`,
      ],
      cek: { q: "Sebuah pekerjaan butuh executor dengan memori minimal 200 GB. Capacity-nya F64 berbayar. Pilihan mana yang memenuhi?", opsi: [
        { t: "Starter pool dengan batas node dinaikkan ke 16, karena 16 node × 64 GB sudah lebih dari 1.000 GB memori.", kenapa: "Totalnya memang besar, tapi terbagi ke 16 executor. Tiap executor tetap berada di node Medium yang hanya punya 64 GB." },
        { t: "Custom Spark pool berukuran Large, karena vCore dan memorinya dua kali lipat ukuran Medium.", kenapa: "Dua kali 64 GB baru 128 GB. Masih kurang dari 200 GB." },
        { t: "Custom Spark pool berukuran X-Large, karena tiap node-nya punya 256 GB memori.", benar: true, kenapa: "Betul. X-Large adalah ukuran terkecil yang melewati 200 GB, dan F64 berbayar boleh memakainya." },
      ] },
      latihan: ["fabric-02-31"],
    },
    {
      title: "“Naikkan saja ke 20 node.” Bisa?",
      topik: "Batas node starter pool untuk setiap SKU",
      cakup: ["1.1"],
      isi: [
        `<p>Laporan mingguan makin lama. Dimas punya ide: “Starter pool-nya naikkan saja ke 20 node.” Bayu menggeleng. “Capacity kita F32. Mentok di 8.”</p>
<p>Batas atas starter pool memang tidak bebas. Angkanya mengikuti SKU, yaitu ukuran capacity yang dibeli. Ada dua angka yang harus dibedakan. <b>Node bawaan</b> adalah batas yang terpasang kalau tidak ada yang mengubah apa pun. <b>Node maksimum</b> adalah batas terjauh yang bisa kamu geser.</p>
<div class="tw"><table class="t"><thead><tr><th>SKU</th><th>vCore Spark</th><th>Node bawaan</th><th>Node maksimum</th></tr></thead><tbody>
<tr><td>F2</td><td>4</td><td>1</td><td>1</td></tr>
<tr><td>F4</td><td>8</td><td>1</td><td>1</td></tr>
<tr><td>F8</td><td>16</td><td>2</td><td>2</td></tr>
<tr><td>F16</td><td>32</td><td>3</td><td>4</td></tr>
<tr><td>F32</td><td>64</td><td>8</td><td>8</td></tr>
<tr><td>F64</td><td>128</td><td>10</td><td>16</td></tr>
<tr><td>Trial</td><td>128</td><td>10</td><td>16</td></tr>
<tr><td>F128</td><td>256</td><td>10</td><td>32</td></tr>
<tr><td>F256</td><td>512</td><td>10</td><td>64</td></tr>
<tr><td>F512</td><td>1.024</td><td>10</td><td>128</td></tr>
<tr><td>F1024</td><td>2.048</td><td>10</td><td>200</td></tr>
<tr><td>F2048</td><td>4.096</td><td>10</td><td>200</td></tr>
<tr><td>F4096</td><td>8.192</td><td>10</td><td>200</td></tr>
<tr><td>F8192</td><td>16.384</td><td>10</td><td>200</td></tr>
</tbody></table></div>
<p>Semua node di tabel ini berukuran Medium, karena starter pool memang tidak punya ukuran lain.</p>
<h3>Tidak perlu dihafal semuanya</h3>
<p>Kolom node maksimum punya pola. Coba dengan F64:</p>
<ol>
<li>64 CU × 2 = 128 vCore Spark.</li>
<li>Satu node Medium memakai 8 vCore.</li>
<li>128 ÷ 8 = 16 node. Cocok dengan tabel.</li>
</ol>
<p>Sekarang coba sendiri untuk F128.</p>
<details><summary>Lihat hitungannya</summary><p>128 × 2 = 256 vCore. Lalu 256 ÷ 8 = 32 node. Cocok juga.</p></details>
<p>Pengecualiannya hanya di dua ujung:</p>
<ul>
<li><b>F2</b> punya 4 vCore, yang sebenarnya cuma setengah node Medium. Fabric tetap memberinya 1 node.</li>
<li><b>F1024 ke atas</b> dibatasi 200 node, walaupun hitungannya lebih. Untuk F1024, 2.048 ÷ 8 = 256, tapi yang boleh dipakai tetap 200.</li>
</ul>
<p>Untuk kolom node bawaan, cukup ingat bahwa <b>mulai F64 selalu 10</b>. Jadi makin besar capacity-mu, makin besar jarak antara bawaan dan maksimum. Capacity F512 yang belum pernah diatur tetap berhenti di 10 node, padahal bisa sampai 128. Banyak orang membayar capacity besar tanpa sadar pool-nya masih di angka bawaan.</p>
<h3>Kok beda dengan tabel ukuran node?</h3>
<p>Di bagian sebelumnya, F64 bisa memakai sampai 48 node Medium. Di sini cuma 16. Dua-duanya benar, karena yang dihitung berbeda. Angka 48 untuk custom Spark pool, dihitung dari tenaga sementara yang tiga kali lipat (384 vCore). Angka 16 adalah batas geser starter pool, dihitung dari jatah aslinya (128 vCore).</p>
<h3>Kalau 8 node tidak cukup</h3>
<p>Urutan yang masuk akal untuk TokoKita di F32:</p>
<div class="tw"><table class="t"><thead><tr><th>Langkah</th><th>Siapa yang bisa</th><th>Hasil di F32</th></tr></thead><tbody>
<tr><td>1. Periksa apakah batas starter pool sudah di angka maksimum.</td><td>Admin workspace</td><td>Bawaannya sudah 8 dari 8, jadi tidak bisa digeser lagi.</td></tr>
<tr><td>2. Buat custom Spark pool dengan batas lebih tinggi.</td><td>Admin workspace, kalau diizinkan admin capacity</td><td>192 ÷ 8 = 24 node Medium, selama tenaganya sedang tidak dipakai pekerjaan lain.</td></tr>
<tr><td>3. Pindah ke SKU yang lebih besar.</td><td>Admin capacity yang juga punya izin di Azure untuk mengubah capacity itu</td><td>F64 menaikkan batas starter pool menjadi 16. Biayanya ikut naik.</td></tr>
</tbody></table></div>
<p>Untuk 20 node yang diminta Dimas, langkah kedua sudah cukup. Tapi waktu mulainya berubah, karena custom Spark pool harus menyalakan komputernya dulu.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Soal bisa menyebut SKU dan jumlah node, lalu bertanya kenapa pekerjaan berhenti di angka tertentu. Kalau berhentinya persis di 10 dan SKU-nya F64 atau lebih, curigai batas bawaan yang belum pernah digeser.</p></aside>`,
      ],
      cek: { q: "Berapa node Medium paling banyak yang bisa diatur untuk starter pool di capacity F256?", opsi: [
        { t: "32 node, karena 256 CU dibagi 8 vCore per node.", kenapa: "Ada satu langkah terlewat. Ubah dulu CU menjadi vCore: 1 CU sama dengan 2 vCore." },
        { t: "64 node, karena 512 vCore dibagi 8 vCore per node.", benar: true, kenapa: "Betul. 256 CU × 2 = 512 vCore, lalu 512 ÷ 8 = 64 node." },
        { t: "10 node, karena mulai F64 starter pool selalu berhenti di angka bawaannya dan tidak bisa digeser lagi.", kenapa: "Sepuluh memang angka bawaannya, tapi Admin workspace bisa menaikkannya sampai batas maksimum SKU itu." },
        { t: "200 node, karena semua SKU di atas F64 memakai batas yang sama.", kenapa: "Batas 200 baru tercapai mulai F1024. Di F256, tenaganya hanya cukup untuk jumlah yang lebih kecil." },
      ] },
      latihan: ["fabric-02-21"],
    },
    {
      title: "Tiga job atau 24 job? Tergantung cara memesannya",
      topik: "Optimistic job admission dan Reserve maximum cores",
      cakup: ["1.1"],
      isi: [
        `<p>Pukul 01.00, TokoKita punya 24 notebook terjadwal yang harus jalan. Capacity-nya F32. Muat tidak?</p>
<p>Hitung tenaganya dulu. F32 punya 64 vCore, dan untuk sementara boleh memakai sampai tiga kali lipat, yaitu 192 vCore. Setiap job memakai starter pool: paling sedikit 1 node (8 vCore), paling banyak 8 node (64 vCore). Istilah <i>job</i> di sini berarti satu pekerjaan Spark yang dikirim untuk dijalankan, misalnya satu kali jalan sebuah notebook.</p>
<p>Jawabannya tergantung satu pertanyaan: saat sebuah job datang, berapa tenaga yang langsung disisihkan untuknya?</p>
<div class="tw"><table class="t"><thead><tr><th>Cara menyisihkan</th><th>Tiap job memegang</th><th>Job yang muat bersamaan</th></tr></thead><tbody>
<tr><td>Sesuai kebutuhan paling banyak</td><td>64 vCore</td><td>192 ÷ 64 = 3 job</td></tr>
<tr><td>Sesuai kebutuhan paling sedikit</td><td>8 vCore</td><td>192 ÷ 8 = 24 job</td></tr>
</tbody></table></div>
<p>Dari 3 menjadi 24, dengan capacity yang sama. Bedanya cuma cara memesan.</p>
<p>Fabric memakai cara kedua sebagai bawaan. Job diterima selama kebutuhan paling sedikitnya tersedia, dengan harapan tidak semua job butuh tenaga penuh pada saat yang sama. Cara ini disebut <dfn>optimistic job admission</dfn>. Kata <i>optimistic</i> memang dipakai karena harapan itu.</p>
<h3>Lalu kalau semuanya mendadak butuh lebih?</h3>
<p>Di sinilah risikonya. Setelah jalan, sebuah job boleh minta tambahan node sampai batas maksimumnya. Fabric memeriksa sisa tenaga:</p>
<ul>
<li><b>Masih ada sisa:</b> permintaan dikabulkan, job bertambah kuat.</li>
<li><b>Sudah habis:</b> permintaan ditolak. Job <b>tidak gagal</b>. Ia lanjut dengan tenaga yang sudah dipegang, hanya lebih lambat, sampai ada job lain yang selesai.</li>
</ul>
<p>Jadi 24 notebook tadi semuanya bisa mulai pukul 01.00. Tapi kalau semuanya berat, masing-masing hanya memegang 1 node, dan selesainya lama.</p>
<h3>Kalau satu job harus pasti bertenaga penuh</h3>
<p>Misalkan ada job penutupan bulan yang wajib mendapat tenaga penuh, dan boleh ada job lain yang menunggu. Untuk itu ada pilihan <b>Reserve maximum cores for active Spark jobs</b>. <i>Cores</i> di sini maksudnya vCore. Begitu dinyalakan, setiap job langsung menyisihkan kebutuhan paling banyaknya sejak awal.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Optimistic job admission (bawaan)</th><th>Reserve maximum cores</th></tr></thead><tbody>
<tr><td>Yang disisihkan di awal</td><td>Sebesar node paling sedikit.</td><td>Sebesar node paling banyak.</td></tr>
<tr><td>Jumlah job bersamaan</td><td>Lebih banyak.</td><td>Lebih sedikit.</td></tr>
<tr><td>Kepastian tenaga</td><td>Tidak pasti. Tambahan bisa ditolak kalau capacity penuh.</td><td>Pasti. Job bisa naik sampai maksimum kapan saja.</td></tr>
<tr><td>Cocok untuk</td><td>Banyak job kecil dan notebook yang dipakai bergantian.</td><td>Sedikit job penting yang tenaganya tidak boleh kurang.</td></tr>
</tbody></table></div>
<p>Pilihannya ada di <b>Spark settings</b>, tab <b>Jobs</b>. Hanya Admin workspace yang bisa mengubahnya, dan berlaku untuk semua job di workspace itu.</p>
<p>Ada cara lain kalau yang kamu mau adalah tenaga yang selalu sama: matikan autoscale di pool, lalu tetapkan jumlah node-nya. Karena paling sedikit dan paling banyak sekarang sama, tidak ada permintaan tambahan yang bisa ditolak di tengah jalan.</p>
<h3>Kalau yang paling sedikit pun tidak tersedia</h3>
<p>Kalau 192 vCore itu sudah terpakai semua, job ke-25 tidak bisa mulai. Apakah ia ditolak atau menunggu giliran? Itu tergantung siapa yang mengirimnya, dan kita bahas di bagian berikutnya.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Menyalakan Reserve maximum cores supaya “semuanya lebih cepat”. Tiap job memang bertenaga penuh, tapi yang muat cuma sedikit. Sisanya antre, dan pekerjaan semalam bisa selesai lebih siang.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk di soal: “maximize the number of concurrent Spark jobs” mengarah ke cara bawaan, optimistic job admission. “Ensure that each job can always scale to its maximum” mengarah ke Reserve maximum cores for active Spark jobs.</p></aside>`,
      ],
      cek: { q: "Capacity F64 boleh memakai sampai 384 vCore untuk sementara. Tiap job memakai starter pool bawaan: paling sedikit 1 node (8 vCore), paling banyak 10 node (80 vCore). Dengan pengaturan bawaan, 20 job dikirim bersamaan. Berapa yang langsung diterima?", opsi: [
        { t: "4 job, karena tiap job menyisihkan 80 vCore sejak awal, dan 384 dibagi 80 cuma cukup untuk empat job penuh.", kenapa: "Hitungan itu benar kalau Reserve maximum cores dinyalakan. Bawaannya, job hanya menyisihkan kebutuhan paling sedikit." },
        { t: "16 job, karena F64 punya 128 vCore dan tiap job menyisihkan 8 vCore.", kenapa: "Kamu memakai jatah asli F64. Untuk sementara Spark boleh sampai 384 vCore, jadi tempatnya lebih luas." },
        { t: "Semua 20 job, karena tiap job baru menyisihkan 8 vCore dan totalnya 160.", benar: true, kenapa: "Betul. 20 × 8 = 160 vCore, masih jauh di bawah 384." },
      ] },
      latihan: ["fabric-02-23"],
    },
    {
      title: "Satu job ditolak, satu job menunggu giliran",
      topik: "Antrean job Spark saat capacity penuh (kode 430)",
      cakup: ["1.1"],
      isi: [
        `<p>Pukul 20.00 capacity sedang penuh. Dua hal terjadi hampir bersamaan.</p>
<p>Kamu menekan <b>Run</b> di notebook-mu, dan langsung mendapat pesan ini:</p>
<pre class="file"><code>[TooManyRequestsForCapacity] HTTP Response code 430: This Spark job can't be run
because you have hit a Spark compute or API rate limit. To run this Spark job,
cancel an active Spark job through the Monitoring hub, or choose a larger
capacity SKU or try again later.</code></pre>
<p>Pada menit yang sama, notebook terjadwal milik Sinta juga mulai. Tidak ada pesan apa pun. Di Monitor hub statusnya <b>Not started</b>. Dua belas menit kemudian berubah sendiri menjadi <b>In progress</b>.</p>
<p>Capacity-nya sama, penuhnya sama. Kenapa nasibnya beda? Karena Fabric melihat siapa yang mengirim. Kalau ada orang yang menunggu di depan layar, Fabric langsung bilang “tidak bisa sekarang”, supaya orang itu bisa memutuskan. Kalau yang mengirim jadwal, tidak ada orang yang menunggu, jadi pekerjaannya dimasukkan ke antrean.</p>
<h3>Siapa yang antre, siapa yang ditolak</h3>
<div class="tw"><table class="t"><thead><tr><th>Job dikirim lewat</th><th>Kalau capacity penuh</th></tr></thead><tbody>
<tr><td>Notebook yang dijalankan Pipeline</td><td>Masuk antrean.</td></tr>
<tr><td>Notebook yang dijalankan jadwal</td><td>Masuk antrean.</td></tr>
<tr><td>Spark job definition yang dijalankan Pipeline atau jadwal</td><td>Masuk antrean.</td></tr>
<tr><td>Notebook yang kamu jalankan sendiri di layar</td><td>Ditolak dengan kode 430.</td></tr>
<tr><td>Operasi lakehouse dari layar, misalnya Load to Tables</td><td>Ditolak dengan kode 430.</td></tr>
<tr><td>Notebook yang dipanggil program lain lewat public API (pintu perintah untuk program)</td><td>Ditolak dengan kode 430.</td></tr>
</tbody></table></div>
<h3>Aturan antreannya</h3>
<ul>
<li><b>Masuk duluan, jalan duluan.</b> Istilahnya FIFO, singkatan dari <i>first in, first out</i>.</li>
<li><b>Dicoba lagi otomatis.</b> Begitu ada tenaga yang lepas, job terdepan dijalankan. Kamu tidak perlu menekan apa pun.</li>
<li><b>Kedaluwarsa setelah 24 jam.</b> Kalau sampai saat itu belum kebagian giliran, job dikeluarkan dari antrean dan harus dikirim ulang secara manual.</li>
<li><b>Panjangnya terbatas.</b> Kalau antrean sudah penuh, job berikutnya ditolak dengan kode 430, walaupun dikirim oleh jadwal.</li>
<li><b>Tidak berlaku saat capacity sedang dibatasi.</b> Kalau pemakaian beberapa waktu terakhir terlalu tinggi, Fabric bisa membatasi capacity itu untuk sementara. Selama dibatasi, job baru langsung ditolak, bukan diantrekan.</li>
</ul>
<h3>Berapa panjang antreannya?</h3>
<div class="tw"><table class="t"><thead><tr><th>SKU</th><th>vCore Spark</th><th>vCore paling banyak untuk sementara</th><th>Batas antrean</th></tr></thead><tbody>
<tr><td>F2</td><td>4</td><td>20</td><td>4 job</td></tr>
<tr><td>F4</td><td>8</td><td>24</td><td>4 job</td></tr>
<tr><td>F8</td><td>16</td><td>48</td><td>8 job</td></tr>
<tr><td>F16</td><td>32</td><td>96</td><td>16 job</td></tr>
<tr><td>F32</td><td>64</td><td>192</td><td>32 job</td></tr>
<tr><td>F64</td><td>128</td><td>384</td><td>64 job</td></tr>
<tr><td>F128</td><td>256</td><td>768</td><td>128 job</td></tr>
<tr><td>F256</td><td>512</td><td>1.536</td><td>256 job</td></tr>
<tr><td>F512</td><td>1.024</td><td>3.072</td><td>512 job</td></tr>
<tr><td>F1024</td><td>2.048</td><td>6.144</td><td>1.024 job</td></tr>
<tr><td>F2048</td><td>4.096</td><td>12.288</td><td>2.048 job</td></tr>
<tr><td>F4096</td><td>8.192</td><td>24.576</td><td>4.096 job</td></tr>
<tr><td>F8192</td><td>16.384</td><td>49.152</td><td>8.192 job</td></tr>
<tr><td>Trial</td><td>128</td><td>128</td><td>Tidak punya antrean</td></tr>
</tbody></table></div>
<p>Cara mengingatnya: batas antrean sama dengan angka di nama SKU-nya. F32 menampung 32 job, F64 menampung 64. Satu-satunya yang tidak ikut pola adalah F2, yang tetap mendapat 4. Tenaga sementaranya juga tiga kali jatah, kecuali F2 yang lebih longgar (20, bukan 12).</p>
<p>Perhatikan baris Trial. Tenaganya setara F64, tapi tidak ada antrean dan tidak ada tambahan tenaga sementara. Kalau kamu berlatih di trial dan job terjadwalmu ditolak saat penuh, itu sebabnya. Dokumentasi juga mencantumkan capacity percobaan yang lebih kecil bernama FTL4: 8 vCore, sementara sampai 16, dengan batas antrean 16.</p>
<h3>Kalau kamu yang ditolak</h3>
<ol>
<li>Buka Monitor hub dan lihat job apa yang sedang jalan. Hentikan yang tidak perlu, termasuk sesi notebook-mu sendiri yang menganggur.</li>
<li>Tunggu sebentar, lalu coba lagi.</li>
<li>Kalau pekerjaannya tidak harus ditunggui, jalankan lewat jadwal atau Pipeline supaya bisa antre.</li>
<li>Kalau penuh setiap hari, bicarakan ukuran capacity dengan Bayu.</li>
</ol>
<aside class="soal"><p><b>Di soal ujian.</b> Baca siapa yang menjalankan job-nya. “A user runs a notebook interactively” berarti ditolak saat penuh. “A scheduled notebook” atau “a pipeline runs a notebook” berarti antre. Lalu periksa dua pengecualian: capacity trial, dan antrean yang sudah penuh.</p></aside>`,
      ],
      cek: { q: "Capacity F16 sedang penuh dan antreannya baru berisi 5 job. Sebuah Pipeline menjalankan notebook. Apa yang terjadi pada notebook itu?", opsi: [
        { t: "Ditolak dengan kode 430, karena antrean hanya disediakan untuk notebook yang dijalankan orang secara langsung di layar.", kenapa: "Terbalik. Yang dijalankan langsung di layar justru ditolak, sedangkan kiriman Pipeline boleh antre." },
        { t: "Masuk antrean sebagai job keenam, lalu jalan otomatis begitu gilirannya tiba.", benar: true, kenapa: "Betul. Batas antrean F16 adalah 16 job, jadi masih ada tempat. Kalau dalam 24 jam belum kebagian, barulah harus dikirim ulang." },
        { t: "Langsung jalan dengan tenaga paling kecil, karena kiriman Pipeline selalu didahulukan daripada job lain.", kenapa: "Tidak ada jalur khusus. Antreannya masuk duluan, jalan duluan, dan saat capacity penuh tenaga paling kecil pun tidak tersedia." },
      ] },
      latihan: ["fabric-02-22"],
    },
    {
      title: "Versinya diganti, satu berkas .jar berhenti bekerja",
      topik: "Spark runtime: isi, pilihan versi, dan cara menggantinya",
      cakup: ["1.1"],
      isi: [
        `<p>Senin pagi Bayu mengganti satu pilihan di pengaturan TokoKita-Dev: dari Runtime 1.3 ke Runtime 2.0. Notebook Dimas tetap jalan. Notebook ongkos kirim, yang memakai berkas <code>ongkir.jar</code> buatan perusahaan lain, langsung gagal.</p>
<p>Untuk tahu sebabnya, lihat dulu apa yang sebenarnya diganti. Spark tidak berjalan sendirian. Ia butuh Python untuk kode PySpark, Java dan Scala untuk mesinnya, Delta Lake untuk menulis tabel, dan banyak library. Kalau versinya dipilih satu-satu, gampang sekali bentrok. Jadi Fabric menyediakannya sebagai satu paket yang sudah dicocokkan. Paket itu disebut <dfn>Spark runtime</dfn>, di layar tertulis Runtime.</p>
<div class="tw"><table class="t"><thead><tr><th>Isi paket</th><th>Runtime 1.3</th><th>Runtime 2.0</th></tr></thead><tbody>
<tr><td>Apache Spark</td><td>3.5</td><td>4.1</td></tr>
<tr><td>Delta Lake</td><td>3.2</td><td>4.2</td></tr>
<tr><td>Python</td><td>3.11</td><td>3.13</td></tr>
<tr><td>Java</td><td>11</td><td>21</td></tr>
<tr><td>Scala</td><td>2.12</td><td>2.13</td></tr>
<tr><td>Status per Desember 2026</td><td>Menuju akhir dukungan. Dukungan perpanjangannya sampai Maret 2027.</td><td>Siap untuk produksi, didukung sampai 31 Agustus 2028.</td></tr>
</tbody></table></div>
<p>Sekarang penyebabnya kelihatan. Berkas <code>.jar</code> berisi kode Java atau Scala yang dibuat untuk versi tertentu. <code>ongkir.jar</code> dibuat untuk Scala 2.12, sedangkan paket barunya memakai 2.13.</p>
<h3>Mana yang dipakai kalau kamu tidak memilih?</h3>
<p>Workspace dan environment yang baru dibuat otomatis memakai <b>Runtime 2.0</b>. Saran Microsoft untuk produksi juga begitu: pakai versi terbaru yang berstatus <b>GA</b> (<i>generally available</i>, artinya sudah resmi dirilis untuk semua orang). Versi yang masih preview hanya untuk mencoba.</p>
<h3>Cara menggantinya</h3>
<div class="tw"><table class="t"><thead><tr><th>Berlaku untuk</th><th>Langkahnya</th><th>Siapa</th></tr></thead><tbody>
<tr><td>Seluruh workspace</td><td><b>Workspace settings</b> &gt; <b>Data Engineering/Science</b> &gt; <b>Spark settings</b> &gt; tab <b>Environment</b>, pilih versinya, lalu <b>Save</b>.</td><td>Admin workspace.</td></tr>
<tr><td>Notebook yang memakai sebuah environment</td><td>Buka environment itu, pilih versinya di kotak <b>Runtime</b>, klik <b>Save</b>, lalu <b>Publish</b>.</td><td>Orang yang boleh mengubah environment itu.</td></tr>
</tbody></table></div>
<p>Perubahan di workspace berlaku untuk notebook, Spark job definition, dan operasi lakehouse, <b>mulai sesi berikutnya</b>. Sesi yang sedang berjalan tidak terganggu, dan tetap memakai versi lama sampai berakhir. Jadi kalau kamu mengganti versi pukul 10.00, notebook yang sesinya dimulai pukul 09.30 belum berubah. Hentikan sesinya, lalu mulai lagi.</p>
<h3>Apa yang bisa rusak</h3>
<ul>
<li><b>Pengaturan Spark</b> ikut dipindahkan. Yang tidak cocok dengan versi baru diberi peringatan dan tidak diterapkan.</li>
<li><b>Library Python dan R</b> ikut dipindahkan, dan aman kalau versi Python atau R-nya sama. Dari 1.3 ke 2.0 versi Python-nya berubah, jadi tetap perlu diuji.</li>
<li><b>Berkas <code>.jar</code></b> paling sering bermasalah, karena bergantung pada versi Java, Scala, dan Spark. Minta versi baru dari pembuatnya.</li>
<li><b>Environment</b> yang library-nya bentrok gagal di-publish. Catatan error-nya menyebutkan library mana yang bentrok.</li>
<li><b>Tabel Delta lama</b> tetap bisa dibaca versi baru. Kebalikannya belum tentu: kalau kamu menyalakan fitur baru Delta di sebuah tabel, alat dengan versi lama bisa gagal membacanya, dan perubahan itu tidak bisa dibatalkan.</li>
</ul>
<p>Karena itu, jangan mencoba di tempat semua orang bekerja. Buat satu environment dengan versi baru, pasangkan ke salinan notebook di TokoKita-Dev, dan jalankan. Kalau aman, baru ganti pengaturan workspace.</p>
<h3>Setiap versi punya umur</h3>
<div class="tw"><table class="t"><thead><tr><th>Tahap</th><th>Artinya buat kamu</th><th>Biasanya selama</th></tr></thead><tbody>
<tr><td>Experimental public preview</td><td>Rilis paling awal, hanya untuk mencoba.</td><td>2–3 bulan</td></tr>
<tr><td>Public preview</td><td>Lebih matang, tapi belum untuk produksi.</td><td>3 bulan</td></tr>
<tr><td>GA</td><td>Siap untuk produksi.</td><td>24 bulan</td></tr>
<tr><td>End of support date announced (EOSA)</td><td>Tanggal akhir dukungannya sudah diumumkan. Mulai rencanakan pindah.</td><td>Pemberitahuan sekitar 6 bulan</td></tr>
<tr><td>Long Term Support (LTS)</td><td>Dukungan perpanjangan. Tidak semua versi mendapatkannya.</td><td>Umumnya setahun. Untuk 1.3 hanya enam bulan.</td></tr>
<tr><td>Tidak didukung lagi</td><td>Hilang dari pilihan di workspace dan environment.</td><td>Setelah tanggal akhir dukungan</td></tr>
</tbody></table></div>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk di soal: “the default runtime for the workspace” dijawab dengan tab Environment di Spark settings. Kalau soal bertanya kenapa notebook masih memakai versi lama sesudah diganti, sesinya belum dimulai ulang.</p></aside>`,
      ],
      cek: { q: "Pukul 10.00 Admin mengganti runtime workspace dari 1.3 ke 2.0. Sesi notebook-mu sudah berjalan sejak 09.30. Pukul 10.15 kamu menjalankan satu sel lagi. Versi mana yang dipakai?", opsi: [
        { t: "Runtime 2.0, karena pengaturan workspace langsung berlaku untuk semua sesi yang sedang hidup.", kenapa: "Sesi yang sudah berjalan tidak diganti di tengah jalan. Kalau begitu, pekerjaan orang lain bisa rusak mendadak." },
        { t: "Runtime 1.3, karena versi baru berlaku mulai sesi berikutnya.", benar: true, kenapa: "Betul. Hentikan sesinya dan mulai lagi kalau kamu ingin memakai 2.0." },
        { t: "Runtime 1.3, karena versi hanya bisa diganti lewat environment dan pengaturan di workspace cuma dipakai untuk lakehouse.", kenapa: "Versinya benar, alasannya tidak. Pengaturan workspace juga berlaku untuk notebook dan Spark job definition, tapi mulai sesi berikutnya." },
      ] },
      latihan: ["fabric-02-27"],
    },
    {
      title: "Sepuluh notebook, library yang sama, dipasang sepuluh kali",
      topik: "Environment: library, compute, dan Resources",
      cakup: ["1.1"],
      isi: [
        `<p>Tim punya sepuluh notebook, dan semuanya butuh library yang sama. Dimas menulis baris ini di atas setiap notebook:</p>
<pre class="py"><code>%pip install altair</code></pre>
<p>Altair adalah library untuk membuat grafik. Kalau tiap pemasangan makan satu menit, sepuluh notebook berarti sepuluh menit. Besok pagi terulang lagi, karena library yang dipasang dengan cara ini hanya hidup selama sesi itu. Dan kalau suatu hari versi barunya terbit, sebagian notebook memakai versi lama, sebagian versi baru.</p>
<p>Di <a href="#fabric-01">Bab 2</a> kamu sudah berkenalan dengan Environment: satu item yang menyimpan setelan Spark untuk dipakai bersama. Sekarang saatnya membuka isinya.</p>
<h3>Isi sebuah environment</h3>
<div class="tw"><table class="t"><thead><tr><th>Bagian</th><th>Yang diatur</th><th>Perlu Publish?</th></tr></thead><tbody>
<tr><td>Spark compute</td><td>Versi runtime, pool yang dipakai, jumlah core dan memori untuk driver dan executor, dan Spark properties.</td><td>Ya</td></tr>
<tr><td>Libraries</td><td>Library publik, dan library buatan tim sendiri.</td><td>Ya</td></tr>
<tr><td>Resources</td><td>Berkas kecil yang dipakai bersama, misalnya daftar kode kurir. Seluruhnya paling banyak 500 MB, dan paling banyak 100 berkas atau folder.</td><td>Tidak, langsung berlaku</td></tr>
</tbody></table></div>
<p>Batas untuk satu berkas di Resources ditulis berbeda: 100 MB di dua halaman Microsoft, 50 MB di satu halaman lain (dibaca 28 Desember 2026). Kalau berkasmu di bawah 50 MB, kamu aman menurut semuanya.</p>
<h3>Membuat dan memasangnya</h3>
<ol>
<li>Di workspace, klik <b>+ New item</b>, cari <b>Environment</b>, lalu beri nama, misalnya <code>env-toko</code>.</li>
<li>Tambahkan library, dan atur compute kalau perlu.</li>
<li>Klik <b>Save</b>, lalu <b>Publish</b> dan <b>Publish all</b>.</li>
<li>Buka notebook, klik kotak <b>Environment</b> di bagian atas, pilih <b>Change environment</b>, lalu pilih <code>env-toko</code>.</li>
</ol>
<p>Langkah 3 paling sering terlewat. <b>Save</b> hanya menyimpan draf. Yang membuat perubahan berlaku adalah <b>Publish</b>. Selama Publish berjalan, isi Libraries dan Spark compute tidak bisa diubah. Kalau salah tekan, buka <b>View progress</b> dan batalkan dari sana.</p>
<p>Kalau environment diganti saat sesi sedang berjalan, yang baru dipakai mulai sesi berikutnya. Aturan yang sama dengan runtime.</p>
<h3>Bawaan untuk seluruh workspace</h3>
<p>Notebook yang tidak memilih environment memakai <b>Workspace default</b>. Isinya tergantung sebuah tombol di Spark settings, tab <b>Environment</b>, bernama <b>Set default environment</b>:</p>
<ul>
<li><b>Off</b> (bawaannya begini): notebook memakai pengaturan Spark milik workspace.</li>
<li><b>On</b>: Admin memilih satu environment, dan semua notebook yang memakai Workspace default ikut mendapat library dan compute-nya.</li>
</ul>
<p>Ada akibat yang sering mengejutkan: setelah sebuah environment dijadikan bawaan, <b>hanya Admin workspace</b> yang bisa mengubah isinya.</p>
<h3>Aturan lain yang perlu kamu tahu</h3>
<ul>
<li>Orang yang menerima environment lewat <b>Share</b> otomatis mendapat izin baca, jadi ia bisa memakainya di notebook. Kalau kamu membagikan notebook, bagikan juga environment-nya.</li>
<li>Environment dari workspace lain boleh dipakai, asalkan capacity dan pengaturan keamanan jaringannya sama. Kalau beda, sesinya gagal mulai. Bagian compute-nya juga diabaikan. Yang dipakai tetap pool workspace-mu.</li>
<li>Bagian compute di environment baru bisa diatur Member dan Contributor kalau Admin menyalakan <b>Customize compute configuration for items</b> di tab Pool. Kalau dimatikan, semua orang memakai pool bawaan workspace.</li>
</ul>
<h3>Jadi, %pip tidak boleh dipakai?</h3>
<p>Boleh, untuk mencoba-coba. Memasang library langsung dari sel disebut <i>inline installation</i>. Sifat-sifatnya:</p>
<ul>
<li>Hanya berlaku untuk sesi itu.</li>
<li>Python dimulai ulang setelah pemasangan, jadi semua variabel hilang. Taruh di sel paling atas.</li>
<li>Lewat Pipeline, perintah ini dimatikan. Bisa dinyalakan dengan nilai <code>_inlineInstallationEnabled</code>, tapi tidak disarankan, karena hasil pemasangannya bisa berbeda dari satu kali jalan ke berikutnya.</li>
<li>Pakai <code>%pip</code>, bukan <code>!pip</code>. Yang memakai tanda seru hanya memasang di driver, jadi executor tidak mengenal library-nya.</li>
<li><code>%conda install</code> lebih lama, tapi memeriksa kecocokan antar-library dengan lebih teliti.</li>
</ul>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk di soal: “the same libraries across multiple notebooks” atau “scheduled runs” mengarah ke environment. “Only in the current session” mengarah ke <code>%pip install</code>.</p></aside>`,
      ],
      cek: { q: "Sinta menambah library di env-toko lalu menekan Save. Ia memulai sesi baru di notebook yang memakai env-toko, tapi library-nya tetap tidak ditemukan. Kenapa?", opsi: [
        { t: "Karena library dari environment hanya bisa dipakai kalau notebook juga menjalankan %pip install di sel paling atas.", kenapa: "Justru environment ada supaya baris itu tidak perlu ditulis di setiap notebook." },
        { t: "Karena perubahannya baru disimpan sebagai draf dan belum di-publish.", benar: true, kenapa: "Betul. Save menyimpan, Publish memberlakukan. Setelah publish selesai, mulai sesi baru." },
        { t: "Karena library baru dikenal setelah Admin menjadikan env-toko sebagai environment bawaan workspace.", kenapa: "Menjadikannya bawaan hanya memengaruhi notebook yang memakai Workspace default. Notebook Sinta sudah memilih env-toko langsung." },
      ] },
      latihan: ["fabric-02-13"],
    },
    {
      title: "Publish 5 detik atau 6 menit?",
      topik: "Quick mode dan Full mode saat publish library",
      cakup: ["1.1"],
      isi: [
        `<p>Sinta dan kamu menambahkan library yang sama ke environment masing-masing. Publish punya Sinta selesai dalam 5 detik. Punyamu 5 menit lebih. Sinta tersenyum menang. Lalu kalian sama-sama membuka notebook, dan kali ini Sinta yang menunggu lebih lama di sel pertama.</p>
<p>Memasang library memang butuh waktu, dan waktu itu tidak bisa dihilangkan, cuma bisa dipindah. Kamu membayarnya saat publish. Sinta membayarnya setiap kali sesi mulai.</p>
<p>Waktu menambahkan library, Fabric menanyakan cara mana yang kamu mau:</p>
<ul>
<li><dfn>Quick mode</dfn> hanya mencatat daftar library-nya saat publish. Pemasangannya baru terjadi di dalam sesi, ketika sel pertama dalam bahasa itu dijalankan.</li>
<li><dfn>Full mode</dfn> mencari semua yang dibutuhkan library itu, memeriksa apakah ada yang bentrok, lalu membuat salinan jadi yang tinggal dipakai. Setiap sesi memakai salinan yang sama persis.</li>
</ul>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Quick mode</th><th>Full mode</th></tr></thead><tbody>
<tr><td>Lama publish</td><td>Sekitar 5 detik.</td><td>Biasanya 3–6 menit.</td></tr>
<tr><td>Tambahan waktu saat sesi mulai</td><td>30 detik sampai 5 menit, tergantung jumlah dan ukuran library.</td><td>1–3 menit untuk menaruh salinannya di cluster.</td></tr>
<tr><td>Pemeriksaan bentrok</td><td>Tidak dilakukan saat publish.</td><td>Dilakukan. Kalau bentrok, publish gagal dan kamu tahu lebih awal.</td></tr>
<tr><td>Hasil dari waktu ke waktu</td><td>Bisa berbeda, karena dipasang ulang tiap sesi.</td><td>Selalu sama sampai di-publish lagi.</td></tr>
<tr><td>Bisa dipakai oleh</td><td>Notebook saja.</td><td>Notebook dan Spark job definition.</td></tr>
</tbody></table></div>
<h3>Hitung untungnya</h3>
<p>Misalkan pemasangan library makan 4 menit per sesi dengan Quick mode. Dengan Full mode, publish makan 5 menit sekali saja, dan tiap sesi menambah 2 menit. Sebuah notebook dijalankan 24 kali sehari. Berapa total waktu tunggunya sehari?</p>
<details><summary>Lihat hitungannya</summary><p>Quick mode: 24 × 4 = 96 menit. Full mode: 5 + (24 × 2) = 53 menit. Kalau notebook-nya cuma dijalankan sekali untuk mencoba, Quick mode lebih cepat: 4 menit dibanding 7 menit.</p></details>
<h3>Kapan memilih yang mana?</h3>
<div class="tw"><table class="t"><thead><tr><th>Kalau kebutuhannya begini</th><th>Pilih</th></tr></thead><tbody>
<tr><td>Sedang mencoba-coba, library-nya sedikit dan sering diganti.</td><td>Quick mode</td></tr>
<tr><td>Dipakai Pipeline, jadwal, atau produksi.</td><td>Full mode</td></tr>
<tr><td>Library-nya banyak, misalnya lebih dari 10.</td><td>Full mode</td></tr>
<tr><td>Dijalankan sebagai Spark job definition.</td><td>Full mode, karena Quick mode tidak didukung di sana.</td></tr>
</tbody></table></div>
<h3>Tidak semua sumber punya dua pilihan</h3>
<div class="tw"><table class="t"><thead><tr><th>Sumber library</th><th>Full mode</th><th>Quick mode</th></tr></thead><tbody>
<tr><td>Repositori publik: PyPI dan Conda (gudang library Python di internet)</td><td>Bisa</td><td>Bisa</td></tr>
<tr><td>Repositori privat dengan pip atau conda</td><td>Bisa</td><td>Tidak</td></tr>
<tr><td>Azure Artifact Feed (preview per Desember 2026). Halaman Microsoft menulis dukungannya untuk Spark 3.5, yaitu Runtime 1.3.</td><td>Bisa</td><td>Tidak</td></tr>
<tr><td>JFrog Artifactory (preview per Desember 2026). Butuh Runtime 2.0 (Spark 4.1) ke atas.</td><td>Bisa</td><td>Tidak</td></tr>
<tr><td>Berkas <code>.whl</code> dan <code>.py</code> untuk Python, <code>.tar.gz</code> untuk R</td><td>Bisa</td><td>Bisa</td></tr>
<tr><td>Berkas <code>.jar</code></td><td>Bisa</td><td>Tidak</td></tr>
<tr><td>Maven (gudang library Java di internet), lewat berkas <code>pom.xml</code> yang berisi daftar library-nya. Butuh Spark 4.0 ke atas.</td><td>Bisa</td><td>Tidak</td></tr>
</tbody></table></div>
<p>Azure Artifact Feed dan JFrog Artifactory adalah gudang library milik perusahaan sendiri. Dua-duanya tidak didukung di workspace yang memakai Private Link (jalur jaringan privat) atau pembatasan akses keluar. Library R dari gudang publik CRAN tidak bisa dipasang lewat environment, jadi pasang langsung dari sel notebook.</p>
<h3>Memakai dua-duanya</h3>
<p>Satu environment boleh berisi campuran. Salinan Full mode ditaruh lebih dulu, lalu library Quick mode dipasang di atasnya. Kalau namanya sama, versi Quick mode yang menang, tapi hanya untuk sesi itu. Pola yang umum: mencoba dengan Quick mode, lalu memindahkan yang sudah terbukti ke Full mode. Untuk berkas buatan sendiri, pindahnya manual: unduh berkasnya, hapus dari mode lama, lalu unggah di mode baru.</p>
<aside class="tips"><p>Kalau workspace memakai Managed VNet atau pembatasan akses keluar, PyPI dan gudang publik lain terblokir. Library-nya harus diunggah sebagai berkas.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk di soal: “a pipeline runs the notebook in production”, “reproducible”, atau “a .jar file” mengarah ke Full mode. “Quickly test a package during development” mengarah ke Quick mode.</p></aside>`,
      ],
      cek: { q: "Notebook produksi dijalankan Pipeline setiap jam dan memakai 14 library Python. Hasilnya harus selalu memakai versi library yang sama. Mode publish mana yang dipilih?", opsi: [
        { t: "Quick mode, karena publish-nya cuma 5 detik sehingga notebook yang jalan setiap jam tidak ikut tertunda.", kenapa: "Yang tertunda bukan publish, tapi sesinya: library dipasang ulang tiap jam, dan versinya bisa berubah di tengah jalan." },
        { t: "Full mode, karena salinannya dibuat sekali dan dipakai sama persis di setiap sesi.", benar: true, kenapa: "Betul. Lebih dari 10 library, produksi, dan harus konsisten. Tiga alasan itu semuanya menunjuk ke Full mode." },
        { t: "Bebas, karena kedua mode menghasilkan salinan yang sama dan hanya berbeda lama publish-nya.", kenapa: "Hanya Full mode yang membuat salinan tetap. Quick mode memasang ulang di setiap sesi." },
      ] },
      latihan: ["fabric-02-24"],
    },
    {
      title: "Siap 5 detik, dengan ukuran pilihan sendiri",
      topik: "Custom live pool: cluster yang dipanaskan menurut jadwal",
      cakup: ["1.1"],
      isi: [
        `<p>Setiap pukul 08.00, lima analis membuka notebook mereka. Mereka butuh node Large dan 12 library, jadi starter pool tidak cocok. Dengan custom Spark pool, tiap orang menunggu sekitar 3 menit untuk komputernya, ditambah 2 menit untuk library-nya. Lima orang kali 5 menit, 25 menit hilang setiap pagi.</p>
<p>Bayu punya ide: “Kita sudah tahu mereka datang jam delapan. Kenapa komputernya tidak dinyalakan dari jam tujuh?”</p>
<p>Itulah <dfn>custom live pool</dfn>. Kamu memilih ukuran dan library sendiri, lalu memberi jadwal. Begitu jadwalnya mulai, Fabric menyalakan cluster-nya dan memasang library-nya. Itu butuh waktu, jadi jadwalnya dibuat mulai lebih awal daripada jam orang datang. Waktu analis datang, sesinya siap dalam sekitar 5 detik.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Starter pool</th><th>Custom Spark pool</th><th>Custom live pool</th></tr></thead><tbody>
<tr><td>Waktu mulai</td><td>5–10 detik, tidak dijamin</td><td>Sekitar 3 menit</td><td>Sekitar 5 detik, setelah selesai dipanaskan</td></tr>
<tr><td>Ukuran node</td><td>Medium saja</td><td>Bebas</td><td>Bebas</td></tr>
<tr><td>Library sendiri sudah terpasang sebelum sesi</td><td>Tidak</td><td>Tidak</td><td>Ya, kalau memakai Full mode</td></tr>
<tr><td>Perlu jadwal</td><td>Tidak</td><td>Tidak</td><td>Wajib</td></tr>
<tr><td>Bisa untuk Spark job definition</td><td>Ya</td><td>Ya</td><td>Tidak, hanya notebook</td></tr>
</tbody></table></div>
<h3>Yang wajib ada</h3>
<ul>
<li><b>Custom Spark pool</b> yang sudah dibuat. Starter pool tidak bisa dijadikan live pool.</li>
<li><b>Environment</b> yang sudah di-publish. Di sanalah live pool diatur, bukan di pengaturan workspace.</li>
<li><b>Jadwal.</b> Tanpa jadwal, environment-nya tidak bisa di-publish.</li>
<li><b>Jumlah cluster paling banyak</b> (Max cluster count). Fabric tidak menambah sendiri melewati angka ini.</li>
<li><b>Capacity berbayar.</b> Trial tidak didukung.</li>
</ul>
<h3>Menyiapkannya</h3>
<ol>
<li>Admin workspace membuat custom Spark pool, misalnya <code>pool-klik-large</code>.</li>
<li>Buka environment, masuk ke bagian <b>Compute</b>, lalu pilih pool itu.</li>
<li>Nyalakan pilihan di <b>Live pool</b>.</li>
<li>Isi <b>Live pool schedule</b>: berulang atau tidak, jam mulai dan selesai, serta zona waktunya.</li>
<li>Klik <b>Save</b>, lalu <b>Publish</b>.</li>
</ol>
<p>Selain jadwal, ada tiga angka yang bisa diatur: <b>Cluster size</b> (1–16 executor untuk tiap sesi), <b>Max cluster count</b> (berapa cluster yang dijaga tetap panas), dan <b>Idle timeout</b> (berapa lama cluster menganggur sebelum dilepas).</p>
<h3>Tiga kejadian di jam delapan</h3>
<p>Misalkan Max cluster count diisi 4. Apa yang dialami lima analis itu?</p>
<details><summary>Lihat jawabannya</summary><p>Empat orang pertama mulai dalam sekitar 5 detik. Orang kelima tidak kebagian cluster panas, jadi cluster-nya dinyalakan dari nol dan ia menunggu sekitar 3–5 menit atau lebih. Kalau kelimanya selalu datang bersamaan, isi angkanya 5.</p></details>
<ul>
<li><b>Jadwalnya mulai tepat pukul 08.00?</b> Terlambat. Memanaskan cluster butuh waktu. Microsoft menyarankan mulai 60–90 menit lebih awal, jadi 06.30 atau 07.00.</li>
<li><b>Ada yang membuka notebook pukul 21.00?</b> Di luar jadwal, sesinya memakai cara biasa dan menunggu lebih lama.</li>
<li><b>Library-nya ditambah?</b> Publish ulang environment-nya. Cluster yang sudah panas tidak ikut berubah sampai pemanasan berikutnya, atau sampai kamu menyegarkannya sendiri.</li>
</ul>
<h3>Siapa yang boleh, dan berapa biayanya</h3>
<div class="tw"><table class="t"><thead><tr><th>Peran di workspace</th><th>Yang boleh dilakukan</th></tr></thead><tbody>
<tr><td>Viewer dan Contributor</td><td>Melihat status dan pengaturannya.</td></tr>
<tr><td>Member</td><td>Membuat dan mengubah live pool dari custom Spark pool yang sudah ada, asalkan Admin menyalakan <b>Customize compute configuration for items</b>.</td></tr>
<tr><td>Admin</td><td>Semuanya, termasuk membuat custom Spark pool-nya.</td></tr>
</tbody></table></div>
<p>Biayanya dihitung <b>selama cluster dinyalakan</b>, walaupun belum ada yang memakai. Ini berbeda dari starter pool. Jadi jadwalkan hanya jam sibuk. Statusnya bisa dilihat di Monitor hub: cari environment-nya, klik titik tiga, <b>View details</b>, lalu buka <b>Live pool status</b>. Di sana terlihat berapa cluster yang siap (Available clusters) dan berapa yang sedang dipakai (Busy clusters).</p>
<aside class="tips"><p>Per Desember 2026, live pool hanya bisa diatur lewat layar portal, belum lewat REST API atau alat rilis otomatis. Halaman starter pool menyarankan live pool untuk Spark job definition terjadwal, padahal halaman live pool sendiri menulis jenis itu belum didukung. Ikuti halaman live pool.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk di soal: “consistent startup of about 5 seconds during business hours” ditambah “custom libraries” atau ukuran node tertentu mengarah ke custom live pool. Lalu periksa syaratnya: notebook, capacity berbayar, dan ada jadwal.</p></aside>`,
      ],
      cek: { q: "Live pool dijadwalkan pukul 07.00–17.00 dengan Max cluster count 2. Pukul 09.00 dua cluster-nya sedang dipakai, lalu kamu menjalankan notebook ketiga. Apa yang terjadi?", opsi: [
        { t: "Fabric menyalakan cluster panas ketiga secara otomatis, karena jam sembilan masih di dalam jadwal yang ditentukan.", kenapa: "Jumlahnya berhenti di angka Max cluster count. Fabric tidak menambah sendiri, walaupun masih di dalam jadwal." },
        { t: "Notebook-mu tetap jalan, tapi cluster-nya dinyalakan dari nol sehingga mulainya lebih lama.", benar: true, kenapa: "Betul. Sesi yang tidak kebagian cluster panas memakai cara biasa, sekitar 3–5 menit atau lebih." },
        { t: "Notebook-mu ditolak sampai salah satu dari dua notebook lain selesai, karena live pool-nya sudah penuh.", kenapa: "Live pool yang habis tidak membuat sesi ditolak. Kamu cuma kehilangan mulai cepatnya." },
      ] },
      latihan: ["fabric-02-25"],
    },
    {
      title: "Lima notebook, satu sesi",
      topik: "High concurrency mode untuk notebook",
      cakup: ["1.1"],
      isi: [
        `<p>Untuk menyiapkan laporan bulanan, kamu membuka lima notebook bergantian: pesanan, pelanggan, produk, pengiriman, dan ringkasan. Workspace-nya memakai custom Spark pool, jadi setiap notebook minta sesi sendiri dan menunggu 3 menit. Lima notebook, 15 menit terbuang hanya untuk menunggu. Capacity-nya juga menanggung lima sesi yang sebagian besar menganggur.</p>
<p>Padahal yang memakai cuma satu orang, dan yang aktif cuma satu notebook pada satu waktu. Kenapa tidak memakai satu sesi saja bersama-sama?</p>
<p>Bisa. Fitur ini disebut <dfn>high concurrency mode</dfn>. Notebook pertama memulai sesi seperti biasa. Notebook kedua sampai kelima tinggal menumpang, dan langsung siap karena sesinya sudah hidup. Tunggunya jadi 3 menit saja. Menurut Microsoft, untuk custom Spark pool mulai sesinya bisa sampai 36 kali lebih cepat.</p>
<h3>Variabelnya tidak tercampur?</h3>
<p>Tidak. Setiap notebook punya ruang variabel sendiri. Kalau notebook pesanan dan notebook ringkasan sama-sama punya variabel <code>paid</code>, isinya tidak saling menimpa.</p>
<p>Yang dibagi adalah tenaganya. Spark menggilir executor supaya setiap notebook kebagian. Akibatnya, satu notebook yang berat bisa membuat empat lainnya terasa lambat.</p>
<h3>Syarat untuk berbagi</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang harus sama</th><th>Penjelasannya</th></tr></thead><tbody>
<tr><td>Orangnya</td><td>Sesi hanya bisa dibagi antar-notebook yang dijalankan orang yang sama. Kamu tidak bisa menumpang ke sesi Dimas.</td></tr>
<tr><td>Workspace-nya</td><td>Semua notebook berada di workspace yang sama.</td></tr>
<tr><td>Default lakehouse-nya</td><td>Harus sama. Notebook tanpa default lakehouse bisa berbagi dengan notebook lain yang juga tidak punya.</td></tr>
<tr><td>Pengaturan compute-nya</td><td>Pool, serta core dan memori driver dan executor.</td></tr>
<tr><td>Library-nya</td><td>Library dari environment harus sama. Library yang dipasang langsung dengan <code>%pip</code> boleh berbeda.</td></tr>
</tbody></table></div>
<p>Kalau satu saja tidak terpenuhi, notebook itu memulai sesinya sendiri.</p>
<h3>Cara memakainya</h3>
<ol>
<li>Buka notebook pertama, masuk ke menu <b>Run</b>, lalu klik pilihan jenis sesi. Bawaannya <b>Standard</b>.</li>
<li>Pilih <b>New high concurrency session</b>.</li>
<li>Buka notebook kedua. Di menu yang sama, sesi tadi sekarang muncul dalam daftar. Pilih sesi itu.</li>
<li>Kalau suatu saat notebook-nya butuh tenaga sendiri, lepaskan dari sesi bersama lewat menu yang sama. Notebook itu kembali memakai sesi biasa.</li>
</ol>
<p>Fitur ini sudah menyala di semua workspace. Admin workspace bisa mematikannya di Spark settings, tab <b>High concurrency</b>, pilihan <b>For notebooks</b>.</p>
<h3>Berapa notebook dalam satu sesi?</h3>
<p>Bawaannya paling banyak <b>5</b>. Batas ini bisa dinaikkan sampai <b>50</b> lewat Spark property di environment yang dipakai notebook-notebook itu:</p>
<pre class="file"><code>spark.highConcurrency.max = 20</code></pre>
<p>Nilainya antara 2 dan 50. Setelah mengisinya, Save dan Publish environment-nya. Kalau yang kamu butuhkan justru pemisahan yang ketat antar-pekerjaan, biarkan 5 atau kecilkan.</p>
<h3>Siapa yang ditagih?</h3>
<p>Hanya notebook yang <b>memulai</b> sesi. Notebook kedua sampai kelima tidak ditagih terpisah. Di aplikasi Capacity Metrics (laporan pemakaian capacity), seluruh pemakaian tercatat atas nama notebook pertama. Jadi jangan heran kalau notebook pesanan terlihat boros sekali padahal isinya ringan.</p>
<h3>Kapan jangan dipakai?</h3>
<ul>
<li>Pekerjaannya sangat berat dan butuh semua tenaga sesi untuk dirinya sendiri.</li>
<li>Notebook-notebook itu dijalankan orang yang berbeda.</li>
<li>Kodenya memakai <code>%conda install</code>, karena perintah itu tidak didukung di sini.</li>
</ul>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira high concurrency mode berarti “banyak orang memakai satu sesi”. Yang banyak adalah notebook-nya. Orangnya tetap satu.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk di soal: “the notebooks must share a single Spark session” atau “reduce session start time for multiple notebooks”. Lalu periksa kalimat tentang pengguna dan default lakehouse. Di sanalah jebakannya biasanya ada.</p></aside>`,
      ],
      cek: { q: "Kamu dan Dimas memakai workspace, environment, dan default lakehouse yang sama. Sesi high concurrency-mu sedang berjalan. Bisakah Dimas memasang notebook-nya ke sesi itu?", opsi: [
        { t: "Bisa, asalkan jumlah notebook yang menumpang di sesi itu belum mencapai lima.", kenapa: "Batas lima memang ada, tapi ada syarat yang lebih dulu gugur: semua notebook harus dijalankan orang yang sama." },
        { t: "Bisa, asalkan Admin workspace menyalakan pilihan For notebooks di tab High concurrency supaya sesi terbuka untuk satu tim.", kenapa: "Pilihan itu menyalakan fiturnya, bukan membuka sesimu untuk orang lain." },
        { t: "Tidak bisa, karena sesi hanya dibagi antar-notebook yang dijalankan orang yang sama.", benar: true, kenapa: "Betul. Dimas perlu memulai sesinya sendiri, lalu notebook-notebook miliknya bisa berbagi di sana." },
      ] },
      latihan: ["fabric-02-04"],
    },
    {
      title: "Delapan notebook jadi dua sesi",
      topik: "High concurrency mode untuk notebook di Pipeline",
      cakup: ["1.1"],
      isi: [
        `<p>Setiap malam, Pipeline TokoKita menjalankan 8 notebook. Tiap notebook memulai sesinya sendiri, jadi ada 8 kali menyalakan cluster. Kalau jalannya berurutan dan tiap sesi butuh 3 menit, 24 menit habis untuk menunggu saja.</p>
<p>Idenya sama seperti tadi: biarkan mereka berbagi sesi. Hanya saja, di Pipeline tidak ada orang yang memilih menu Run. Jadi aturannya dipasang lebih dulu.</p>
<h3>Dua hal yang disiapkan</h3>
<ol>
<li><b>Admin workspace menyalakan izinnya.</b> Di Spark settings, tab <b>High concurrency</b>, nyalakan <b>For pipeline running multiple notebooks</b>. Sejak itu, notebook yang dijalankan Pipeline otomatis dikumpulkan ke sesi bersama.</li>
<li><b>Kamu memberi tanda yang sama</b> di langkah-langkah notebook yang ingin disatukan. Tandanya berupa teks bebas. Letaknya di pengaturan lanjutan langkah itu:</li>
</ol>
<pre class="file"><code>Langkah notebook di Pipeline
  Settings
    Advanced settings
      Session tag:  tutup-hari</code></pre>
<p>Notebook dengan tanda yang sama akan dikumpulkan bersama. Tanpa tanda pun Fabric mengumpulkan notebook ke sesi yang sedang hidup. Tandanya berguna supaya kamu yang menentukan kelompoknya. Misalnya, notebook pesanan memakai tanda <code>tutup-hari</code>, sedangkan notebook klik yang berat memakai tanda lain supaya tidak saling mengganggu.</p>
<h3>Delapan notebook, berapa sesi?</h3>
<p>Kedelapan notebook tadi memakai tanda yang sama. Satu sesi paling banyak menampung 5. Yang keenam sampai kedelapan tidak ditolak. Fabric otomatis membuat sesi baru untuk mereka:</p>
<div class="tw"><table class="t"><thead><tr><th>Sesi</th><th>Isinya</th><th>Jumlah</th></tr></thead><tbody>
<tr><td>Pertama</td><td>Notebook 1 sampai 5</td><td>5</td></tr>
<tr><td>Kedua</td><td>Notebook 6 sampai 8</td><td>3</td></tr>
</tbody></table></div>
<p>Dari 8 kali menyalakan cluster menjadi 2 kali. Tunggunya turun dari 24 menit menjadi sekitar 6 menit. Kalau ada 12 notebook, berapa sesi yang terbentuk?</p>
<details><summary>Lihat hitungannya</summary><p>5 + 5 + 2, jadi 3 sesi.</p></details>
<p>Batas 5 itu mengikuti <code>spark.highConcurrency.max</code> di environment. Kalau Pipeline-mu punya puluhan notebook kecil, naikkan nilainya supaya sesinya tidak terpecah-pecah.</p>
<h3>Syaratnya tetap sama</h3>
<p>Orang, workspace, default lakehouse, pengaturan compute, dan library harus sama. “Orang” di sini adalah identitas yang menjalankan notebook. Untuk Pipeline, itu orang yang terakhir mengubah Pipeline-nya, jadi semua notebook di satu Pipeline memakai identitas yang sama. Yang lebih sering jadi masalah adalah default lakehouse. Kalau 7 notebook memakai <code>lh_silver</code> dan satu memakai <code>lh_bronze</code>, yang satu itu mendapat sesi sendiri walaupun tandanya sama.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang berubah</th><th>Tanpa berbagi sesi</th><th>Dengan berbagi sesi</th></tr></thead><tbody>
<tr><td>Jumlah sesi untuk 8 notebook</td><td>8</td><td>2</td></tr>
<tr><td>Yang ditagih</td><td>Semua sesi, masing-masing.</td><td>Hanya notebook yang memulai tiap sesi.</td></tr>
<tr><td>Kalau satu notebook sangat berat</td><td>Tidak mengganggu yang lain.</td><td>Yang lain di sesi yang sama ikut melambat.</td></tr>
</tbody></table></div>
<h3>Kalau ada yang gagal, notebook yang mana?</h3>
<p>Lima notebook dalam satu sesi berarti catatannya juga terkumpul di satu tempat. Untuk memilahnya:</p>
<ol>
<li>Buka notebook, lalu menu <b>Run</b> &gt; <b>All Runs</b>.</li>
<li>Pilih sesi yang ingin diperiksa.</li>
<li>Buka tab <b>Related notebook</b>. Di sana terlihat pekerjaan Spark mana yang berasal dari notebook mana, beserta catatannya.</li>
</ol>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk di soal: “a pipeline runs multiple notebooks” ditambah “minimize the number of Spark sessions”. Jawabannya dua bagian: pilihan <b>For pipeline running multiple notebooks</b> di pengaturan workspace, dan tanda yang sama di setiap langkah notebook.</p></aside>`,
      ],
      cek: { q: "Pipeline menjalankan 11 notebook dengan tanda yang sama. Semua syarat berbagi terpenuhi dan batas notebook per sesi masih bawaan. Berapa sesi yang terbentuk?", opsi: [
        { t: "1 sesi, karena tandanya sama sehingga semua notebook dikumpulkan di satu tempat.", kenapa: "Tanda yang sama menentukan kelompoknya, tapi tiap sesi tetap punya batas bawaan 5 notebook." },
        { t: "3 sesi, karena satu sesi menampung 5 notebook: 5 + 5 + 1.", benar: true, kenapa: "Betul. Begitu satu sesi penuh, Fabric otomatis membuat sesi berikutnya." },
        { t: "1 sesi berisi 5 notebook, sedangkan 6 notebook sisanya ditolak dan harus dijalankan ulang secara manual.", kenapa: "Tidak ada yang ditolak. Notebook berikutnya mendapat sesi baru secara otomatis." },
      ] },
      latihan: ["fabric-02-17"],
    },
    {
      title: "Lima permintaan dalam sehari. Bukanya tab mana?",
      topik: "Peta lengkap Spark settings di workspace",
      cakup: ["1.1"],
      isi: [
        `<p>Bayu cuti, dan kamu diangkat jadi Admin workspace sementara. Belum sampai makan siang, sudah ada lima pesan masuk:</p>
<ol>
<li>“Sesi notebook-ku putus terus waktu rapat. Bisa dibuat satu jam?”</li>
<li>“Pool Large yang kemarin dibuat, jadikan bawaan dong.”</li>
<li>“Workspace Dev mau coba Runtime 2.0.”</li>
<li>“Notebook di Pipeline malam bisa berbagi sesi, kan?”</li>
<li>“Job pentingku harus selalu dapat tenaga penuh.”</li>
</ol>
<p>Semuanya diatur di satu halaman: <b>Workspace settings</b> &gt; <b>Data Engineering/Science</b> &gt; <b>Spark settings</b>. Kamu sudah mengenal isinya satu per satu di bagian-bagian sebelumnya. Sekarang kita susun petanya, supaya kamu langsung tahu harus membuka tab yang mana.</p>
<div class="tw"><table class="t"><thead><tr><th>Tab</th><th>Isinya</th><th>Bawaannya</th></tr></thead><tbody>
<tr><td><b>Pool</b></td><td>Default pool for workspace: pilih starter pool atau pool lain, dan membuat pool baru lewat New Pool.</td><td>Starter pool</td></tr>
<tr><td><b>Pool</b></td><td>Customize compute configuration for items: mengizinkan Member dan Contributor mengatur pool, core, dan memori lewat environment.</td><td>Tidak disebut di halaman resminya. Periksa langsung di layar.</td></tr>
<tr><td><b>Environment</b></td><td>Set default environment: menunjuk satu environment untuk seluruh workspace.</td><td>Off</td></tr>
<tr><td><b>Environment</b></td><td>Pilihan runtime, dipakai selama Set default environment Off.</td><td>Runtime 2.0 untuk workspace baru</td></tr>
<tr><td><b>Jobs</b></td><td>Reserve maximum cores for active Spark jobs.</td><td>Mati. Yang dipakai optimistic job admission.</td></tr>
<tr><td><b>Jobs</b></td><td>Spark session timeout: berapa lama sesi interaktif boleh menganggur.</td><td>20 menit</td></tr>
<tr><td><b>Jobs</b></td><td>Set maximum job lifetime: berapa lama satu job boleh berjalan. Dibahas di bagian berikutnya.</td><td>Mati</td></tr>
<tr><td><b>High concurrency</b></td><td>For notebooks: berbagi sesi untuk notebook yang dijalankan orang.</td><td>Menyala</td></tr>
<tr><td><b>High concurrency</b></td><td>For pipeline running multiple notebooks: berbagi sesi untuk notebook di Pipeline.</td><td>Dinyalakan oleh Admin</td></tr>
<tr><td>Bagian <b>Automatic logging</b></td><td>Mencatat otomatis nilai masukan dan hasil pelatihan model machine learning. Dipakai tim data science.</td><td>Tidak disebut di halaman resminya.</td></tr>
</tbody></table></div>
<p>Sekarang coba jawab kelima pesan tadi sebelum membuka kuncinya.</p>
<details><summary>Lihat jawabannya</summary><p>1: Jobs, Spark session timeout. 2: Pool, Default pool for workspace. 3: Environment, pilihan runtime. 4: High concurrency, For pipeline running multiple notebooks. 5: Jobs, Reserve maximum cores for active Spark jobs.</p></details>
<h3>Siapa boleh mengubah apa</h3>
<p>Ini bagian yang paling enak dijadikan soal, karena jawabannya tegas:</p>
<div class="tw"><table class="t"><thead><tr><th>Yang ingin dilakukan</th><th>Siapa yang bisa</th></tr></thead><tbody>
<tr><td>Mengubah apa pun di Spark settings.</td><td>Admin workspace saja.</td></tr>
<tr><td>Membuat custom Spark pool di workspace.</td><td>Admin workspace, dan admin capacity harus mengizinkan Customized workspace pools (bawaannya diizinkan).</td></tr>
<tr><td>Mengubah isi environment yang dijadikan bawaan workspace.</td><td>Admin workspace saja.</td></tr>
<tr><td>Mengatur pool, core, dan memori di environment lain.</td><td>Member dan Contributor, kalau Customize compute configuration for items menyala.</td></tr>
<tr><td>Mengatur custom live pool di environment.</td><td>Admin workspace, atau Member kalau pilihan yang sama menyala.</td></tr>
<tr><td>Memperpanjang batas waktu sesi yang sedang dipakai.</td><td>Orang yang menjalankan notebook itu.</td></tr>
</tbody></table></div>
<h3>Dari yang umum ke yang khusus</h3>
<p>Pengaturan yang sama kadang ada di tiga tempat. Pilih yang jangkauannya pas dengan kebutuhan:</p>
<ol class="alur"><li>Spark settings: seluruh workspace</li><li>Environment: notebook yang memakainya</li><li>%%configure: satu sesi notebook</li></ol>
<p>Kalau yang butuh memori besar cuma satu notebook, jangan mengganti pool bawaan workspace. Buat environment khusus, dan pasang di notebook itu saja. Orang lain tidak ikut terkena akibatnya.</p>
<aside class="tips"><p>Nama menunya tidak seragam di dokumentasi. Sebagian halaman menulis <b>Spark settings</b>, sebagian lain <b>Spark Compute</b>. Yang dimaksud halaman yang sama.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Kalau soal menyebut “for all the notebooks in the workspace”, cari pilihan yang menyentuh pengaturan workspace dan orang dengan peran Admin. Kalau “for a single notebook” atau “without affecting other users”, cari environment.</p></aside>`,
      ],
      cek: { q: "Admin ingin semua sesi notebook interaktif di workspace baru berakhir setelah menganggur 60 menit. Pengaturan mana yang diubah?", opsi: [
        { t: "Tab Jobs, Set maximum job lifetime diisi 60 menit, supaya sesi boleh hidup selama satu jam penuh.", kenapa: "Pengaturan itu menghitung lama jalan, bukan lama menganggur. Notebook yang sibuk pun akan dihentikan setelah satu jam." },
        { t: "Tab Jobs, Spark session timeout diisi 60 menit.", benar: true, kenapa: "Betul. Nilai bawaannya 20 menit, dan perubahannya berlaku untuk semua sesi interaktif di workspace." },
        { t: "Tab Pool, jumlah node paling sedikit dinaikkan, supaya cluster-nya tidak dilepas selama satu jam.", kenapa: "Jumlah node menentukan tenaga, bukan umur sesi. Sesi tetap berakhir setelah 20 menit menganggur." },
        { t: "Tab High concurrency, For notebooks dinyalakan, supaya sesi dipakai bergantian.", kenapa: "Berbagi sesi memang mengurangi tunggu, tapi batas menganggurnya tidak berubah." },
      ] },
      latihan: ["fabric-02-02"],
    },
    {
      title: "Job yang jalan 14 jam dan tidak ada yang tahu",
      topik: "Set maximum job lifetime",
      cakup: ["1.1"],
      isi: [
        `<p>Senin pukul 08.00, semua orang mengeluh capacity penuh. Kamu membuka Monitor hub dan menemukan satu notebook, <code>rekap_klik</code>, yang mulai sejak Minggu pukul 18.00. Statusnya masih jalan. Sudah 14 jam.</p>
<p>Ternyata ada perulangan di kodenya yang tidak pernah berhenti. Notebook itu tidak gagal, jadi tidak ada pemberitahuan. Ia cuma sibuk terus, dan job lain mengantre di belakangnya.</p>
<p>Batas waktu sesi 20 menit tidak menolong, karena batas itu hanya menghitung waktu <b>menganggur</b>. Notebook ini tidak pernah menganggur. Yang dibutuhkan batas lain, yaitu berapa lama sebuah job boleh berjalan, sibuk atau tidak. Namanya <b>Set maximum job lifetime</b>.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Spark session timeout</th><th>Set maximum job lifetime</th></tr></thead><tbody>
<tr><td>Yang dihitung</td><td>Lama sesi menganggur.</td><td>Lama job berjalan sejak dimulai.</td></tr>
<tr><td>Kena ke</td><td>Sesi notebook interaktif.</td><td>Semua job yang dikirim pengguna.</td></tr>
<tr><td>Bawaannya</td><td>Menyala, 20 menit.</td><td>Mati, sampai Admin menyalakannya.</td></tr>
<tr><td>Kalau batasnya tercapai</td><td>Sesi diakhiri.</td><td>Job dibatalkan otomatis.</td></tr>
<tr><td>Gunanya</td><td>Melepas komputer yang tidak dipakai.</td><td>Menghentikan job yang macet atau kebablasan.</td></tr>
</tbody></table></div>
<h3>Cara memasangnya</h3>
<ol>
<li>Buka <b>Spark settings</b>, lalu tab <b>Jobs</b>.</li>
<li>Nyalakan <b>Set maximum job lifetime</b>.</li>
<li>Isi angkanya dan pilih satuannya, misalnya <b>hours</b> (jam).</li>
<li>Klik <b>Save</b>.</li>
</ol>
<p>Hanya Admin workspace yang bisa melakukannya, dan batasnya berlaku untuk seluruh workspace.</p>
<h3>Mengisi angka yang aman</h3>
<p>Lihat dulu lama jalan job-job yang sehat:</p>
<div class="tw"><table class="t"><thead><tr><th>Job</th><th>Biasanya selesai dalam</th></tr></thead><tbody>
<tr><td>Rekap harian</td><td>25 menit</td></tr>
<tr><td>Ringkasan klik mingguan</td><td>1 jam 10 menit</td></tr>
<tr><td>Penutupan bulan</td><td>3 jam</td></tr>
</tbody></table></div>
<p>Kalau batasnya 2 jam, apa yang terjadi? Rekap harian dan mingguan aman, tapi penutupan bulan dibatalkan setiap bulan, tepat saat paling dibutuhkan. Jadi patokannya job sehat yang paling lama, ditambah sedikit ruang. Di sini 4 jam masuk akal. Notebook yang macet hari Minggu itu akan berhenti pukul 22.00, bukan ditemukan Senin pagi.</p>
<h3>Job mana yang kena</h3>
<p>Batas ini hanya untuk job yang dikirim pengguna, yaitu job yang dimulai orang dan berjalan memakai identitas orang itu. Pekerjaan yang dijalankan Fabric sendiri tidak ikut dihentikan.</p>
<div class="tw"><table class="t"><thead><tr><th>Kena batas</th><th>Tidak kena batas</th></tr></thead><tbody>
<tr><td>Notebook yang dijalankan sendiri, lewat jadwal, atau lewat Pipeline.</td><td>Perawatan tabel lakehouse oleh Fabric: merapikan berkas kecil dan membuang berkas lama.</td></tr>
<tr><td>Spark job definition, dijalankan langsung, lewat jadwal, atau lewat Pipeline.</td><td>Penyegaran tabel hasil hitungan yang diurus Fabric.</td></tr>
<tr><td>Sesi yang dikirim program lain lewat Livy API (pintu untuk mengirim kode Spark dari luar), termasuk sesi high concurrency.</td><td>Pekerjaan sistem lain, misalnya penerapan aturan keamanan.</td></tr>
</tbody></table></div>
<p>Di layar dan di soal, isi kolom kanan disebut dengan nama Inggrisnya. Cukup kenali dulu bentuknya, artinya sudah ada di tabel:</p>
<pre class="file"><code>Lakehouse table maintenance operations, such as optimize and vacuum
Materialized lake view refreshes
Platform operations, such as security and policy enforcement</code></pre>
<p>Alasannya masuk akal: perawatan yang berhenti di tengah jalan justru merugikan semua orang.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Memakai Spark session timeout untuk menghentikan job yang kebablasan. Job yang sibuk tidak pernah menganggur, jadi batas itu tidak pernah tercapai.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk di soal: “automatically stop Spark jobs that run longer than 6 hours” menunjuk ke Set maximum job lifetime. “End idle sessions” menunjuk ke Spark session timeout. Bedakan kata <i>run</i> dan <i>idle</i> (menganggur).</p></aside>`,
      ],
      cek: { q: "Batas 4 jam sudah dinyalakan lewat Set maximum job lifetime. Semua pekerjaan ini berjalan selama 5 jam. Mana yang tetap dibiarkan sampai selesai?", opsi: [
        { t: "Spark job definition yang dijalankan Pipeline, karena tidak ada orang yang menekan tombol Run.", kenapa: "Tidak ditekan langsung bukan berarti pekerjaan sistem. Job itu tetap dikirim pengguna, jadi dibatalkan setelah 4 jam." },
        { t: "Notebook terjadwal yang sedang sibuk menulis tabel, karena batas ini hanya menghentikan sesi yang menganggur.", kenapa: "Kamu sedang memikirkan Spark session timeout. Batas ini menghitung lama jalan, sibuk atau tidak." },
        { t: "Perawatan tabel lakehouse yang dijalankan Fabric, karena itu pekerjaan sistem.", benar: true, kenapa: "Betul. Batas ini hanya untuk job yang dikirim pengguna." },
      ] },
      latihan: ["fabric-02-26"],
    },
    {
      title: "Starter Pool hilang dari daftar pilihan",
      topik: "Pengaturan Spark di tingkat capacity",
      cakup: ["1.1"],
      isi: [
        `<p>Selasa pagi, kamu membuka kotak Default pool for workspace. Kemarin ada pilihan Starter Pool. Hari ini tidak ada. Kamu Admin workspace, tapi tidak ada tombol untuk memunculkannya lagi.</p>
<p>Tidak ada yang rusak. Di atas workspace masih ada capacity, dan capacity punya admin sendiri. Yang diputuskan di sana mengikat semua workspace di bawahnya. Rupanya Bayu, sebagai <b>admin capacity</b>, mematikan starter pool supaya semua tim memakai pool yang ukurannya sudah ia tetapkan.</p>
<ol class="alur"><li>Admin capacity: menentukan apa yang boleh</li><li>Admin workspace: memilih dari yang boleh</li><li>Pembuat notebook: memakai pilihan itu</li></ol>
<h3>Letaknya</h3>
<p>Buka <b>Settings</b> &gt; <b>Admin portal</b> &gt; <b>Capacity settings</b> &gt; tab <b>Fabric capacity</b>, lalu pilih capacity-nya. Di bagian <b>Data Engineering/Science Settings</b>, klik <b>Open Spark Compute</b>. Paling tidak satu workspace harus terpasang di capacity itu supaya pengaturannya bisa dibuka. Sebagian halaman dokumentasi menunjuk jalan lain ke halaman yang sama: <b>OneLake catalog</b> &gt; <b>Govern</b> &gt; <b>Capacities</b>.</p>
<p>Yang bisa diatur di sana:</p>
<pre class="file"><code>1. Disable Starter Pool
2. Pool List &gt; Add
3. Customized workspace pools
4. Disable job-level bursting</code></pre>
<h3>1. Mematikan starter pool</h3>
<p>Setelah dimatikan, pengguna dan Admin workspace tidak lagi melihat Starter Pool sebagai pilihan. Mereka harus memakai pool yang dibuat admin capacity. Cocok untuk perusahaan besar yang ingin ukuran dan biayanya seragam. Ruginya, mulai cepat 5–10 detik ikut hilang.</p>
<h3>2. Membuat pool untuk banyak workspace</h3>
<p>Pool yang dibuat di tingkat capacity disebut <dfn>capacity pool</dfn>. Isiannya mirip custom Spark pool: nama, Node family, Node size, node paling sedikit dan paling banyak, autoscale, dan dynamic allocation. Bedanya ada di jangkauannya. Setelah jadi, pool itu muncul di pilihan pool semua workspace di capacity tersebut, dan di bagian Compute milik environment. Waktu mulainya sekitar 2–3 menit.</p>
<h3>3. Mengizinkan atau melarang pool buatan workspace</h3>
<p><b>Customized workspace pools</b> menentukan apakah Admin workspace boleh membuat custom Spark pool sendiri. Bawaannya boleh. Kalau dimatikan, Admin workspace hanya bisa memilih dari pool yang disediakan, dan tidak bisa mengubahnya.</p>
<h3>4. Membatasi tenaga satu job</h3>
<p>Ingat bahwa Spark boleh memakai sampai tiga kali jatah capacity untuk sementara. Bawaannya, <b>satu</b> job pun boleh mengambil semuanya. Di F64, satu job besar bisa memakai 384 vCore sendirian, dan yang lain menunggu.</p>
<p>Kalau pilihan nomor 4 dinyalakan, satu job paling banyak memakai jatah aslinya, yaitu 128 vCore. Coba hitung: berapa job sebesar itu yang sekarang muat bersamaan?</p>
<details><summary>Lihat hitungannya</summary><p>384 ÷ 128 = 3 job. Tenaga sementaranya masih ada, hanya tidak boleh dihabiskan satu job.</p></details>
<div class="tw"><table class="t"><thead><tr><th>Keadaannya</th><th>Pilihan nomor 4</th></tr></thead><tbody>
<tr><td>Ada job malam yang berat dan harus cepat selesai.</td><td>Biarkan mati. Satu job boleh memakai semua tenaga.</td></tr>
<tr><td>Banyak analis memakai notebook bersamaan.</td><td>Nyalakan, supaya tidak ada satu job yang menguasai semuanya.</td></tr>
</tbody></table></div>
<h3>Kalau Spark dibayar terpisah</h3>
<p>Ada satu pengaturan capacity lagi yang mengubah semua hitungan tadi: <b>Autoscale Billing for Spark</b>. Halaman resminya sekarang berjudul “On-demand billing for Apache Spark”, dan keduanya membahas hal yang sama. Kalau dinyalakan:</p>
<ul>
<li>Job Spark tidak lagi memakai jatah capacity. Tagihannya terpisah, sesuai pemakaian.</li>
<li>Admin capacity menetapkan batas paling tinggi dalam CU. Total vCore Spark adalah dua kali angka itu.</li>
<li>Tidak ada lagi tenaga sementara di atas jatah. Karena itu pilihan nomor 4 tidak tersedia.</li>
<li>Kalau batasnya tercapai, job interaktif ditahan, sedangkan job dari Pipeline dan jadwal masuk antrean. Panjang antreannya mengikuti batas CU. Batas 2.048 CU berarti sampai 2.048 job.</li>
</ul>
<h3>Rangkuman empat jenis pool</h3>
<div class="tw"><table class="t"><thead><tr><th>Pool</th><th>Yang membuat</th><th>Waktu mulai</th><th>Dipakai kalau</th></tr></thead><tbody>
<tr><td>Starter pool</td><td>Microsoft</td><td>5–10 detik, tidak dijamin</td><td>Medium cukup dan ingin cepat mulai.</td></tr>
<tr><td>Custom Spark pool</td><td>Admin workspace</td><td>Sekitar 3 menit</td><td>Butuh ukuran atau batas node sendiri.</td></tr>
<tr><td>Custom live pool</td><td>Admin workspace atau Member, lewat environment</td><td>Sekitar 5 detik di dalam jadwal</td><td>Butuh ukuran sendiri dan mulai cepat di jam tertentu.</td></tr>
<tr><td>Capacity pool</td><td>Admin capacity</td><td>2–3 menit</td><td>Satu ukuran untuk banyak workspace.</td></tr>
</tbody></table></div>
<aside class="soal"><p><b>Di soal ujian.</b> Baca siapa yang bertindak. “A capacity admin wants to standardize compute across all workspaces” menunjuk ke capacity pool dan mematikan starter pool. Kalau Admin workspace tidak bisa membuat custom Spark pool, periksa Customized workspace pools di tingkat capacity.</p></aside>`,
      ],
      cek: { q: "Kamu Admin workspace. Starter Pool masih terlihat di daftar, tapi kamu tidak bisa membuat pool baru. Apa penyebab yang paling mungkin?", opsi: [
        { t: "Admin capacity mematikan Customized workspace pools, jadi pool buatan workspace tidak diizinkan.", benar: true, kenapa: "Betul. Peranmu di workspace sudah cukup, tapi izin di tingkat capacity harus menyala juga." },
        { t: "Capacity-nya sedang penuh, jadi pembuatan pool baru ditahan sampai ada job lain yang selesai.", kenapa: "Membuat pool cuma menyimpan pilihan ukuran. Tidak ada komputer yang menyala, jadi tidak butuh tenaga kosong." },
        { t: "Workspace-nya masih memakai starter pool, dan satu workspace hanya boleh punya satu jenis pool.", kenapa: "Starter pool dan custom Spark pool boleh ada bersamaan. Kamu tinggal memilih mana yang menjadi bawaan." },
      ] },
      latihan: ["fabric-02-16"],
    },
    {
      title: "Skrip yang sama, tanggalnya ganti tiap malam",
      topik: "Spark job definition: berkas utama, argumen, dan jadwal",
      cakup: ["2.9"],
      isi: [
        `<p>Sinta punya berkas <code>daily_orders.py</code> yang sudah teruji. Isinya mengambil pesanan satu tanggal, lalu menyimpannya ke tabel harian. Ia mau berkas itu jalan setiap malam, dan setiap malam tanggalnya berbeda. Tidak ada yang perlu dilihat di layar, dan tidak ada sel yang perlu diklik.</p>
<p>Bisa saja kodenya disalin ke notebook. Tapi berkasnya sudah jadi, sudah diuji, dan disimpan tim aplikasi. Yang dibutuhkan cuma sesuatu yang menjalankan berkas itu apa adanya. Itulah pekerjaan Spark job definition, item yang sudah kamu kenal namanya di <a href="#fabric-01">Bab 2</a>. Item ini bisa dipakai untuk pekerjaan batch seperti punya Sinta, dan juga untuk streaming.</p>
<h3>Membaca berkasnya bersama</h3>
<pre class="py"><code>import sys
from pyspark.sql import SparkSession
run_date = sys.argv[1]
spark = SparkSession.builder.getOrCreate()
orders = spark.read.table("orders")
daily = orders.filter(orders.order_date == run_date)
daily.write.mode("append").format("delta").save("Tables/dbo/orders_daily")</code></pre>
<ul>
<li><code>run_date = sys.argv[1]</code> mengambil kata pertama yang dikirim bersama perintah jalan. Kalau yang dikirim <code>2026-11-02</code>, itulah isi <code>run_date</code>.</li>
<li>Baris <code>spark = …</code> membuat pintu ke Spark. Di notebook pintu itu sudah disediakan. Di berkas <code>.py</code>, kamu membuatnya sendiri.</li>
<li>Baris berikutnya membaca tabel <code>orders</code> dari default lakehouse, lalu menyaring pesanan yang tanggalnya sama dengan <code>run_date</code>.</li>
<li>Baris terakhir menambahkan hasilnya ke tabel <code>orders_daily</code>. Alamat <code>Tables/dbo/…</code> hanya berlaku untuk lakehouse yang memakai schema. Tanpa schema, tulis <code>Tables/orders_daily</code>.</li>
</ul>
<p>Dengan <code>2026-11-02</code>, yang tersimpan adalah pesanan 1001 dan 1002, totalnya 170.000 + 30.000 = Rp200.000. Besok kirim <code>2026-11-03</code>, dan kodenya tidak perlu disentuh.</p>
<h3>Yang harus diisi</h3>
<div class="tw"><table class="t"><thead><tr><th>Bagian</th><th>Isinya</th><th>Wajib?</th></tr></thead><tbody>
<tr><td>Main definition file</td><td>Berkas utama: <code>.py</code>, <code>.jar</code>, atau <code>.r</code>. Tepat satu. Untuk <code>.jar</code>, isi juga nama kelas utamanya (Main class name).</td><td>Ya</td></tr>
<tr><td>Lakehouse reference</td><td>Lakehouse yang menjadi default lakehouse. Boleh menambah yang lain.</td><td>Ya, minimal satu</td></tr>
<tr><td>Reference files</td><td>Berkas pendukung yang dipanggil berkas utama. Boleh lebih dari satu.</td><td>Tidak</td></tr>
<tr><td>Command line arguments</td><td>Nilai yang dikirim ke berkas, dipisah spasi. Di contoh tadi: <code>2026-11-02</code>.</td><td>Tidak</td></tr>
</tbody></table></div>
<p>Berkas utama dan berkas pendukung bisa diunggah dari komputer, atau ditunjuk dari Azure Data Lake Storage Gen2 dengan alamat lengkapnya. Untuk yang kedua, akun yang menjalankan harus punya izin membaca berkas itu. Di tab <b>Spark Compute</b> kamu bisa melihat runtime yang dipakai dan menambah Spark properties.</p>
<h3>Menjalankannya</h3>
<div class="tw"><table class="t"><thead><tr><th>Cara</th><th>Berjalan sebagai siapa</th></tr></thead><tbody>
<tr><td>Klik <b>Run</b></td><td>Orang yang sedang login.</td></tr>
<tr><td>Jadwal, dari <b>Settings</b> &gt; <b>Schedule</b></td><td>Orang yang membuat jadwalnya.</td></tr>
</tbody></table></div>
<p>Baris kedua sering menjelaskan kejadian aneh: jalan waktu diklik, gagal waktu dijadwalkan. Biasanya pembuat jadwalnya tidak punya izin ke data yang dibaca. Selain dua cara itu, Spark job definition juga bisa dijadikan salah satu langkah di Pipeline.</p>
<p>Setelah dijalankan, baris baru muncul di tab <b>Runs</b> dalam 3–5 detik, berisi status dan apakah jalannya manual atau terjadwal. Job yang sedang berjalan dihentikan dengan <b>Cancel active run</b>. <b>View Snapshot</b> memperlihatkan isi pengaturan saat job itu dikirim, dan dari sana kamu bisa mengembalikannya ke keadaan itu.</p>
<h3>Mencoba lagi otomatis</h3>
<p>Di tab <b>Optimization</b>, kamu bisa meminta job diulang kalau gagal: berapa kali, dan berapa lama jedanya. Pengaturan ini berlaku paling lama 90 hari, sesudah itu harus dinyalakan lagi.</p>
<p>Sebelum menyalakannya, periksa satu hal: amankah berkas ini dijalankan dua kali? Berkas Sinta <b>menambahkan</b> baris. Kalau job gagal setelah sempat menulis, lalu diulang, pesanan 1001 dan 1002 bisa tercatat dua kali, dan totalnya jadi Rp400.000.</p>
<h3>Notebook atau Spark job definition?</h3>
<div class="tw"><table class="t"><thead><tr><th>Kalau kebutuhannya begini</th><th>Pilih</th></tr></thead><tbody>
<tr><td>Masih menjelajah data, ingin melihat hasil per langkah.</td><td>Notebook</td></tr>
<tr><td>Kodenya sudah berupa berkas <code>.py</code>, <code>.jar</code>, atau <code>.r</code> yang teruji.</td><td>Spark job definition</td></tr>
<tr><td>Ditulis dalam Java atau Scala dan sudah dikemas jadi <code>.jar</code>.</td><td>Spark job definition</td></tr>
<tr><td>Harus mulai dalam 5 detik lewat custom live pool.</td><td>Notebook, karena live pool belum mendukung Spark job definition.</td></tr>
</tbody></table></div>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk di soal: “an existing .py file” atau “a compiled .jar”, ditambah “run on a schedule” dan “pass a date” mengarah ke Spark job definition. Nilainya dikirim lewat Command line arguments.</p></aside>`,
      ],
      cek: { q: "Spark job definition milik Sinta berhasil waktu ia klik Run, tapi gagal membaca data waktu jalan terjadwal. Jadwalnya dibuat Dimas. Apa yang diperiksa dulu?", opsi: [
        { t: "Apakah berkas utamanya perlu diubah menjadi notebook, karena jadwal hanya mendukung item yang punya sel.", kenapa: "Spark job definition bisa dijadwalkan langsung. Tidak perlu diubah jadi notebook." },
        { t: "Apakah Dimas punya izin membaca datanya, karena jadwal berjalan memakai akun pembuat jadwal.", benar: true, kenapa: "Betul. Klik Run memakai akun Sinta, sedangkan jadwal memakai akun Dimas." },
        { t: "Apakah default lakehouse-nya sudah dihapus, karena jadwal selalu mencari data di semua lakehouse yang ada di workspace.", kenapa: "Kalau default lakehouse-nya hilang, klik Run juga gagal. Jadwal pun tidak pernah mencari ke semua lakehouse." },
      ] },
      latihan: ["fabric-02-11"],
    },
  ],
  perintah: [
    { kelompok: "Sel notebook", bentuk: "%%sql\n%%pyspark\n%%spark\n%%sparkr\n%%html", arti: "Ditulis di baris pertama sel untuk mengganti bahasa sel itu: SQL, Python, Scala, R, atau HTML." },
    { bentuk: "%%configure\n{ \"sessionTimeoutInSeconds\": 3600 }", arti: "Mengatur sesi sebelum dibuat. Taruh di sel paling atas." },
    { bentuk: "%pip install nama_paket", arti: "Memasang paket hanya untuk sesi yang sedang berjalan." },
    { bentuk: "display(df)\ndisplay(df, summary=True)\ndf.show(n)", arti: "Menampilkan isi: tabel yang bisa diurutkan, ringkasan tiap kolom, atau teks biasa." },
    { kelompok: "Tabel di lakehouse", bentuk: "spark.read.table(\"tabel\")\nspark.read.table(\"lakehouse.schema.tabel\")", arti: "Membaca tabel. Nama pendek dicari di default lakehouse." },
    { bentuk: "CREATE TABLE tabel (kolom TIPE, …) USING DELTA", arti: "Managed table: berkas datanya diurus Fabric dan ikut terhapus saat DROP TABLE." },
    { bentuk: "CREATE TABLE tabel USING DELTA LOCATION 'alamat'", arti: "External table: DROP TABLE hanya menghapus catatannya." },
    { bentuk: "DROP TABLE IF EXISTS tabel\nDROP SCHEMA IF EXISTS schema CASCADE", arti: "Menghapus tabel, atau schema beserta semua isinya." },
    { kelompok: "notebookutils.fs", bentuk: "notebookutils.fs.ls(\"Files/folder\")\nnotebookutils.fs.exists(\"Files/folder/berkas.csv\")", arti: "Menyebutkan isi folder, dan memeriksa apakah sesuatu ada." },
    { bentuk: "notebookutils.fs.mkdirs(folder)\nnotebookutils.fs.cp(asal, tujuan, True)\nnotebookutils.fs.fastcp(asal, tujuan)\nnotebookutils.fs.mv(asal, tujuan)", arti: "Membuat folder, menyalin (True = beserta isi folder), menyalin data besar, dan memindahkan." },
    { bentuk: "notebookutils.fs.head(berkas)\nnotebookutils.fs.put(berkas, teks)\nnotebookutils.fs.append(berkas, teks)\nnotebookutils.fs.rm(alamat, True)", arti: "Mengintip isi, menulis teks, menambah teks, dan menghapus (True = beserta isi folder)." },
    { bentuk: "notebookutils.help()\nnotebookutils.fs.help()", arti: "Daftar perintah yang tersedia." },
    { kelompok: "Spark job definition", bentuk: "import sys\nfrom pyspark.sql import SparkSession\nspark = SparkSession.builder.getOrCreate()\nnilai = sys.argv[1]", arti: "Di berkas .py, sesi Spark dibuat sendiri dan argumen dibaca dari <code>sys.argv</code>." },
  ],
  tsql: [],
  summary: [
    "Folder Tables khusus untuk tabel Delta dan mendaftarkannya otomatis, sedangkan folder Files menerima berkas apa saja dan tidak menganggapnya tabel.",
    "DROP TABLE pada managed table menghapus datanya, sedangkan pada external table dan tabel dari shortcut yang hilang hanya pendaftarannya.",
    "SQL analytics endpoint milik lakehouse hanya untuk membaca, jadi isi tabelnya diubah lewat Spark.",
    "Driver membagi pekerjaan dan mengumpulkan hasil, executor menghitung, dan setiap node selain node driver berisi satu executor.",
    "Spark baru mengolah data saat kamu meminta hasil, misalnya dengan show() atau saat menulis ke tabel.",
    "Nama tabel dan alamat yang pendek selalu dicari di default lakehouse, dan menggantinya baru berlaku setelah sesi dimulai ulang.",
    "Sesi interaktif berakhir setelah 20 menit menganggur, dan jatah capacity terpakai selama sesi aktif.",
    "Starter pool selalu Medium dan biasanya siap dalam 5–10 detik tanpa jaminan, sedangkan custom Spark pool bebas ukurannya tapi butuh sekitar 3 menit.",
    "Library tambahan menambah 30 detik sampai 5 menit, dan starter pool tidak bisa dipakai di workspace dengan Private Link atau Managed VNet.",
    "Satu CU sama dengan dua vCore, node maksimum starter pool adalah vCore dibagi 8, dan mulai F64 batas bawaannya selalu 10.",
    "Bawaannya, job diterima berdasarkan kebutuhan paling sedikit; Reserve maximum cores menyisihkan kebutuhan paling banyak, sehingga lebih sedikit job yang muat.",
    "Saat capacity penuh, notebook interaktif ditolak dengan kode 430, sedangkan job dari jadwal dan Pipeline antre paling lama 24 jam, kecuali di capacity trial yang tidak punya antrean.",
    "Quick mode selesai di-publish dalam 5 detik tapi hanya untuk notebook, sedangkan Full mode butuh 3–6 menit dan memberi salinan yang sama di setiap sesi.",
    "Custom live pool memberi sesi sekitar 5 detik dengan ukuran sendiri, asalkan ada jadwal, environment, dan capacity berbayar, dan hanya untuk notebook.",
    "High concurrency mode membagi satu sesi untuk paling banyak lima notebook milik orang yang sama, dan yang ditagih hanya notebook yang memulai sesinya.",
    "Spark settings hanya bisa diubah Admin workspace, sedangkan mematikan starter pool dan membuat capacity pool adalah wewenang admin capacity.",
  ],
  jebakan: [
    "Pratinjau CSV di Lakehouse explorer mirip tabel, padahal berkasnya belum terdaftar sebagai tabel.",
    "Berkas Parquet di folder Files belum menjadi tabel Delta, karena tidak punya transaction log.",
    "filter tidak mengolah data. Yang terasa lama adalah baris pertama yang meminta hasil.",
    "Memakai collect() untuk sekadar melihat data besar bisa membuat driver kehabisan memori. Pakai show() atau display().",
    "Node bawaan dan node maksimum adalah dua angka berbeda. Di F64, starter pool berhenti di 10, tapi bisa digeser sampai 16.",
    "Menambah jumlah node tidak menolong kalau satu potongan data tidak muat di satu executor. Yang dibutuhkan node yang lebih besar.",
    "Save di environment belum memberlakukan apa pun. Perubahan baru terasa setelah Publish dan sesi baru.",
    "Spark session timeout menghitung lama menganggur, sedangkan Set maximum job lifetime menghitung lama berjalan.",
    "High concurrency mode bukan cara berbagi sesi dengan rekan kerja. Notebook-nya boleh banyak, orangnya tetap satu.",
    "Member dan Contributor tidak bisa mengubah Spark settings. Yang bisa hanya Admin workspace.",
    "Admin workspace tidak selalu bisa membuat custom Spark pool. Admin capacity bisa mematikan izinnya.",
    "Batas 5 detik milik custom live pool hanya berlaku di dalam jadwal dan selama masih ada cluster yang siap.",
  ],
  lanjut: [
    { judul: "Get started with lakehouses in Microsoft Fabric", url: "https://learn.microsoft.com/en-us/training/modules/get-started-lakehouses/", menit: 58 },
    { judul: "Use Apache Spark in Microsoft Fabric", url: "https://learn.microsoft.com/en-us/training/modules/use-apache-spark-work-files-lakehouse/", menit: 80 },
    { judul: "Create a Microsoft Fabric Lakehouse", url: "https://microsoftlearning.github.io/mslearn-fabric/Instructions/Labs/01-lakehouse.html", ket: "Butuh trial Fabric atau capacity berbayar. Sekitar 30 menit. Mengunggah berkas, membuat tabel, dan mengkuerinya." },
    { judul: "Analyze data with Apache Spark in Fabric", url: "https://microsoftlearning.github.io/mslearn-fabric/Instructions/Labs/02-analyze-spark.html", ket: "Butuh trial Fabric atau capacity berbayar. Sekitar 45 menit. Kerjakan bagian awalnya dulu; sebagian kodenya baru dipelajari di bab berikutnya." },
  ],
  sumber: [
    { judul: "What is a lakehouse?", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-overview" },
    { judul: "Navigate the Lakehouse explorer", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/navigate-lakehouse-explorer" },
    { judul: "Load to Delta Lake tables", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/load-to-tables" },
    { judul: "Options to get data into the lakehouse", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/load-data-lakehouse" },
    { judul: "Drop Delta tables", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/delta-lake-drop" },
    { judul: "Lakehouse schemas", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-schemas" },
    { judul: "SQL analytics endpoint of the lakehouse", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-sql-analytics-endpoint" },
    { judul: "Query external files from the warehouse or SQL analytics endpoint", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/query-external-data-lake-files" },
    { judul: "Troubleshoot the lakehouse", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/troubleshoot-lakehouse" },
    { judul: "Develop, execute, and manage notebooks", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/author-execute-notebook" },
    { judul: "How to use notebooks", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/how-to-use-notebook" },
    { judul: "Notebook visualization", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/notebook-visualization" },
    { judul: "Explore the data in your lakehouse with a notebook", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-notebook-explore" },
    { judul: "NotebookUtils", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/notebook-utilities" },
    { judul: "Apache Spark cluster mode overview", url: "https://spark.apache.org/docs/latest/cluster-overview.html" },
    { judul: "Apache Spark compute in Fabric", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/spark-compute" },
    { judul: "Configure starter pools", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/configure-starter-pools" },
    { judul: "Create custom Spark pools", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/create-custom-spark-pools" },
    { judul: "Custom live pools overview", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/custom-live-pools-overview" },
    { judul: "Configure custom live pools", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/custom-live-pools-configure" },
    { judul: "Job admission in Apache Spark for Fabric", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/job-admission-management" },
    { judul: "Concurrency limits and queueing", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/spark-job-concurrency-and-queueing" },
    { judul: "Job queueing in Apache Spark for Fabric", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/job-queueing-for-fabric-spark" },
    { judul: "Apache Spark runtime in Fabric", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/runtime" },
    { judul: "Lifecycle of Apache Spark runtimes", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/lifecycle" },
    { judul: "Create, configure, and use an environment", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/create-and-use-environment" },
    { judul: "Compute management in Fabric environments", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/environment-manage-compute" },
    { judul: "Manage libraries in Fabric environments", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/environment-manage-library" },
    { judul: "Manage Apache Spark libraries", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/library-management" },
    { judul: "High concurrency mode overview", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/high-concurrency-overview" },
    { judul: "Configure high concurrency mode for notebooks", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/configure-high-concurrency-session-notebooks" },
    { judul: "Configure high concurrency mode for notebooks in pipelines", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/configure-high-concurrency-session-notebooks-in-pipelines" },
    { judul: "Workspace administration settings", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/workspace-admin-settings" },
    { judul: "Data engineering settings for a capacity", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/capacity-settings-management" },
    { judul: "On-demand billing for Apache Spark", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/autoscale-billing-for-spark-overview" },
    { judul: "Scale your capacity size in Azure", url: "https://learn.microsoft.com/en-us/fabric/enterprise/scale-capacity" },
    { judul: "Apache Spark job definition", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/spark-job-definition" },
    { judul: "Create an Apache Spark job definition", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/create-spark-job-definition" },
    { judul: "Run an Apache Spark job definition", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/run-spark-job-definition" },
  ],
  drills,
};
