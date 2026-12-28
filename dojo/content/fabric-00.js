// Bagian Fabric, dibuat dari bab persiapan ujian DP-700 yang faktanya diperiksa ke dokumentasi resmi pada 28 Des 2026. Daftar halaman resminya ada di sumber.
import { drills } from "./soal/fabric-00.js";

export default {
  id: "fabric-00",
  part: "fabric",
  title: "Mengulang fondasi dengan istilah ujian",
  topik: "OLTP dan OLAP, format berkas, lakehouse, ETL dan ELT, batch dan streaming, medallion, star schema, SCD",
  lead: "Bagian ini membahas Microsoft Fabric, layanan Microsoft untuk mengumpulkan, mengolah, dan melaporkan data, sekaligus menyiapkanmu untuk ujian DP-700. Fabric-nya dimulai di bab berikutnya.",
  pembuka: `<p>Bagian ini membahas Microsoft Fabric, layanan Microsoft untuk mengumpulkan, mengolah, dan melaporkan data, sekaligus menyiapkanmu untuk ujian DP-700. Fabric-nya dimulai di bab berikutnya.</p>
<p>Bab ini mengulang hal yang sudah kamu kenal dari bab-bab sebelumnya, tetapi dengan nama yang dipakai soal ujian: OLTP dan OLAP, medallion, SCD, incremental load. Kalau sebuah halaman sudah kamu kuasai, langsung kerjakan cek dan soalnya, lalu lanjut.</p>
<p>TokoKita di bagian ini versi mini: menjual kopi dan teh, dengan segelintir pesanan yang angkanya bisa kamu hitung sendiri. Jadi datanya berbeda dari database yang kamu query di bab-bab SQL.</p>`,
  minutes: 60,
  goals: [
    "Menjelaskan pekerjaan data engineer dan kenapa laporan tidak dijalankan di database aplikasi.",
    "Membedakan bentuk data dan format CSV, JSON, dan Parquet, serta tahu kenapa Parquet cepat untuk laporan.",
    "Membedakan data lake, data warehouse, dan lakehouse, serta tahu apa yang ditambahkan Delta Lake.",
    "Memilih antara ETL dan ELT, batch dan streaming, serta full load dan incremental load.",
    "Mengenali duplikat, nilai hilang, dan data yang datang terlambat, lalu tahu cara menanganinya.",
    "Menyusun fact table dan dimension table, menentukan grain, dan memilih SCD Type 1 atau Type 2.",
  ],
  terms: [
    { term: "data engineer", def: "Orang yang membangun dan merawat jalur data: mengambil data dari sumber, membersihkannya, menyimpannya dalam bentuk yang tepat, dan menjaga prosesnya berjalan rutin." },
    { term: "source system", def: "Tempat data pertama kali dicatat, misalnya database aplikasi toko, berkas dari mitra, atau catatan klik situs." },
    { term: "OLTP", def: "Pola kerja database operasional: banyak operasi kecil (menambah, mengubah, membaca satu baris) yang harus cepat dan tepat." },
    { term: "OLAP", def: "Pola kerja analitik: kueri yang membaca dan meringkas banyak baris sekaligus, misalnya total penjualan per kota per bulan." },
    { term: "structured data", def: "Data yang mengikuti skema tetap: setiap baris punya kolom yang sama, seperti tabel database." },
    { term: "semi-structured data", def: "Data yang punya struktur tetapi tidak kaku: satu catatan boleh punya field yang tidak dimiliki catatan lain. Contohnya JSON." },
    { term: "unstructured data", def: "Data tanpa baris dan kolom, misalnya foto, PDF, audio, dan video." },
    { term: "CSV", def: "Berkas teks biasa dengan satu catatan per baris dan nilai yang dipisah koma. Baris pertama boleh berisi nama kolom." },
    { term: "JSON", def: "Format teks berisi pasangan nama dan nilai yang boleh bersarang. Cocok untuk data semi-structured." },
    { term: "Parquet", def: "Format berkas columnar dari proyek Apache. Datanya dikompresi dan punya metadata, sehingga pembaca bisa mengambil kolom yang dibutuhkan saja." },
    { term: "columnar", def: "Cara menyimpan data per kolom, bukan per baris. Kueri yang butuh beberapa kolom tidak perlu membaca kolom lain." },
    { term: "schema", def: "Keterangan tentang kolom apa saja yang ada dan apa tipe isinya, misalnya angka, teks, atau tanggal." },
    { term: "data lake", def: "Tempat menyimpan berkas dalam jumlah besar dalam format aslinya. Skema baru diterapkan saat data dibaca (schema-on-read)." },
    { term: "data warehouse", def: "Database analitik berisi tabel yang sudah dibersihkan dan disusun. Skema ditetapkan sebelum data ditulis (schema-on-write)." },
    { term: "lakehouse", def: "Arsitektur yang menggabungkan data lake dan data warehouse: berkas dalam format terbuka, ditambah lapisan tabel yang bisa dikueri dengan SQL." },
    { term: "Delta Lake", def: "Format tabel open-source: berkas Parquet berisi data, ditambah transaction log yang mencatat setiap perubahan." },
    { term: "transaction log", def: "Buku catatan tabel Delta Lake. Setiap perubahan yang selesai ditulis di sini sebagai satu versi; berkas yang tidak tercatat dianggap tidak ada." },
    { term: "ACID", def: "Empat jaminan perubahan data: atomicity (semua atau tidak sama sekali), consistency (data tetap sah), isolation (perubahan bersamaan tidak saling mengganggu), durability (perubahan yang selesai tidak hilang)." },
    { term: "ETL", def: "Pola extract, transform, load: data diambil, diubah lebih dulu di mesin terpisah, lalu hasilnya dimuat ke tujuan." },
    { term: "ELT", def: "Pola extract, load, transform: data mentah dimuat dulu ke penyimpanan tujuan, lalu diubah di sana. Data mentah tetap tersimpan." },
    { term: "batch", def: "Pemrosesan data dalam kelompok pada waktu tertentu, misalnya sekali sehari. Hasilnya tertinggal beberapa menit sampai beberapa jam." },
    { term: "streaming", def: "Pemrosesan data terus-menerus begitu data datang, tanpa menunggu kelompok." },
    { term: "event", def: "Catatan kecil bahwa sesuatu terjadi pada waktu tertentu, misalnya pengunjung menambah produk ke keranjang." },
    { term: "latency", def: "Jeda antara saat sesuatu terjadi dan saat datanya siap dipakai." },
    { term: "near real-time", def: "Data siap dipakai sangat cepat setelah terjadi, walau tidak benar-benar seketika." },
    { term: "medallion architecture", def: "Cara menata data dalam tiga lapisan berurutan: bronze (mentah), silver (bersih), dan gold (siap dipakai bisnis)." },
    { term: "bronze", def: "Lapisan pertama medallion architecture: data mentah apa adanya dari sumber." },
    { term: "silver", def: "Lapisan kedua medallion architecture: data yang sudah dibersihkan, diseragamkan, dan bebas duplikat." },
    { term: "gold", def: "Lapisan ketiga medallion architecture: data siap pakai untuk bisnis, disusun supaya mudah dibaca analis." },
    { term: "dimensional model", def: "Cara menyusun tabel analitik menjadi fact table (angka kejadian) dan dimension table (keterangannya)." },
    { term: "fact table", def: "Tabel berisi ukuran angka dari kejadian bisnis, misalnya qty dan nilai penjualan, ditambah kunci ke dimension table." },
    { term: "dimension table", def: "Tabel berisi keterangan untuk menyaring dan mengelompokkan fakta, misalnya data pelanggan atau produk." },
    { term: "star schema", def: "Susunan model dimensional: satu fact table di tengah, dikelilingi dimension table yang terhubung langsung kepadanya." },
    { term: "grain", def: "Arti satu baris di fact table, misalnya satu produk di satu pesanan. Semua angka di tabel itu harus cocok dengan grain-nya." },
    { term: "surrogate key", def: "Kunci angka buatan di dimension table, misalnya 1, 2, 3. Tidak punya arti bisnis dan tetap unik walau satu pelanggan punya beberapa versi baris." },
    { term: "business key", def: "Kunci asli dari source system, misalnya customer_id. Dokumentasi Microsoft juga menyebutnya natural key." },
    { term: "slowly changing dimension", def: "Cara menangani perubahan isi dimension table dari waktu ke waktu, misalnya pelanggan pindah kota." },
    { term: "SCD Type 1", def: "Perubahan menimpa nilai lama dengan nilai baru. Riwayat tidak disimpan." },
    { term: "SCD Type 2", def: "Perubahan menambah baris versi baru dan menandai baris lama sudah tidak berlaku. Riwayat tersimpan." },
    { term: "full load", def: "Memuat ulang seluruh data dari sumber setiap kali proses berjalan." },
    { term: "incremental load", def: "Hanya memuat data yang baru atau berubah sejak proses terakhir." },
    { term: "pipeline", def: "Rangkaian langkah pengolahan data yang dijalankan berurutan sebagai satu kesatuan." },
    { term: "orchestration", def: "Pengaturan kapan setiap langkah pengolahan data berjalan, dalam urutan apa, dan apa yang terjadi kalau satu langkah gagal." },
    { term: "duplicate", def: "Data yang sama tercatat lebih dari sekali, misalnya pengiriman yang sama termuat dua kali." },
    { term: "missing value", def: "Nilai kosong (NULL) di kolom yang seharusnya terisi." },
    { term: "late-arriving data", def: "Data yang baru tiba setelah periode waktunya selesai diproses." },
  ],
  introduces: [],
  sections: [
    {
      title: "Dua orang, dua angka penjualan",
      topik: "Pekerjaan data engineer",
      isi: [
        `<p>Belum sempat menyalakan laptop, kamu sudah didatangi Bu Ratna, pemilik toko. “Tanggal 2 dan 3 November kita jualan berapa, ya?”</p>
<p>Sinta, yang mengurus aplikasi toko, menjawab Rp585.000. Dimas, analis yang membuat laporan, menjawab Rp455.000. Padahal mereka membaca lima baris yang sama:</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>order_date</th><th>status</th><th>total_amount</th></tr></thead><tbody>
<tr><td>1001</td><td>2026-11-02</td><td>paid</td><td>170.000</td></tr>
<tr><td>1002</td><td>2026-11-02</td><td>paid</td><td>30.000</td></tr>
<tr><td>1003</td><td>2026-11-03</td><td>cancelled</td><td>45.000</td></tr>
<tr><td>1004</td><td>2026-11-03</td><td>paid</td><td>255.000</td></tr>
<tr><td>1005</td><td>2026-11-03</td><td>pending</td><td>85.000</td></tr>
</tbody></table></div>
<p>Coba jumlahkan sendiri dulu. Dari mana kedua angka itu datang?</p>
<details><summary>Lihat hitungannya</summary><p>Kelima baris dijumlahkan semua: Rp585.000. Itu angka Sinta. Tapi pesanan 1003 sudah dibatalkan (<code>cancelled</code>) dan pesanan 1005 belum dibayar (<code>pending</code>). Kalau hanya yang sudah dibayar (<code>paid</code>): 170.000 + 30.000 + 255.000 = Rp455.000. Itu angka Dimas.</p></details>
<p>Tidak ada yang salah hitung. Aturan mereka saja yang berbeda soal apa yang disebut “penjualan”. Selama aturannya tidak disepakati dan tidak dijalankan dengan cara yang sama setiap hari, Bu Ratna akan terus menerima angka yang berubah-ubah.</p>
<h3>Di sinilah kamu masuk</h3>
<p>Supaya angkanya bisa dipercaya setiap pagi, harus ada yang menyiapkan jalan untuk datanya: mengambil dari tempat asalnya, membersihkan, menerapkan aturan yang disepakati, lalu menyimpannya di tempat yang mudah dibaca Dimas. Semua itu harus tetap jalan saat kamu tidur. Orang yang membangun dan merawat jalan itu disebut <dfn>data engineer</dfn>. Mulai hari ini, itu kamu.</p>
<p>Data TokoKita datang dari tiga tempat:</p>
<ul>
<li><b>Database aplikasi toko.</b> Isinya pesanan, pelanggan, dan produk. Database ini ada di Microsoft Azure, layanan cloud milik Microsoft. Cloud berarti kita menyewa komputer milik penyedia lewat internet, jadi tidak perlu membeli server sendiri.</li>
<li><b>Berkas dari mitra kurir.</b> Setiap hari mereka mengirim satu berkas teks berisi status pengiriman.</li>
<li><b>Catatan klik di situs.</b> Setiap kali pengunjung membuka halaman atau memasukkan barang ke keranjang, satu catatan kecil terkirim. Aliran ini tidak pernah berhenti selama toko buka.</li>
</ul>
<h3>Tiga tugas yang diuji</h3>
<p>Ujian DP-700 menguji keahlian seorang data engineer. Panduan resminya membagi pekerjaanmu menjadi tiga, dengan bobot yang mirip, masing-masing 30–35%:</p>
<ol>
<li><b>Memasukkan dan mengubah data</b>, dari sumber sampai siap dipakai.</li>
<li><b>Menyiapkan dan mengelola solusinya</b>: mengatur lingkungan kerja, menentukan siapa boleh melihat apa, merilis perubahan tanpa merusak yang sudah berjalan, dan menjadwalkan proses.</li>
<li><b>Memantau dan mempercepat</b>: tahu kalau ada yang gagal, memperbaikinya, dan membuat prosesnya lebih cepat.</li>
</ol>`,
      ],
      cek: { q: "Bu Ratna minta angka penjualan terkirim otomatis setiap pukul 06.00. Apa yang kamu bereskan paling dulu?", opsi: [
        { t: "Menjadwalkan penjumlahan semua baris pesanan tiap pukul 06.00, supaya angkanya selalu siap.", kenapa: "Cepat jadi, tapi yang terkirim Rp585.000, termasuk pesanan batal dan yang belum dibayar. Otomatis tidak membuat angka jadi benar." },
        { t: "Menyepakati pesanan mana yang dihitung sebagai penjualan, lalu memasang aturannya.", benar: true, kenapa: "Betul. Proses otomatis cuma mengulang aturan yang kamu tulis. Aturannya harus jelas dulu." },
        { t: "Meminta Dimas menghitung sendiri tiap pagi, karena angkanya sudah benar.", kenapa: "Aturan Dimas memang masuk akal. Tapi begitu Dimas cuti, tidak ada angkanya. Tugasmu membuat proses itu jalan sendiri." },
      ] },
    },
    {
      title: "Kenapa laporan Dimas bikin pelanggan gagal bayar?",
      topik: "Source system, OLTP, dan OLAP",
      cakup: ["2.4"],
      isi: [
        `<p>Pukul tujuh malam, jam paling ramai. Dimas mengirim satu pertanyaan ke database aplikasi: total penjualan per kota per bulan, dua tahun terakhir. Lima menit kemudian Sinta menelepon. Halaman pembayaran berputar terus, dan beberapa pelanggan batal beli.</p>
<p>Database itu sedang melayani dua pekerjaan yang jauh berbeda. Bandingkan:</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Pelanggan membayar</th><th>Dimas minta laporan</th></tr></thead><tbody>
<tr><td>Yang dikerjakan</td><td>Menambah satu pesanan, mengubah satu status</td><td>Membaca lalu menjumlahkan jutaan baris</td></tr>
<tr><td>Baris yang disentuh</td><td>Satu atau beberapa</td><td>Hampir semuanya</td></tr>
<tr><td>Seberapa sering</td><td>Terus-menerus, banyak orang sekaligus</td><td>Beberapa kali sehari</td></tr>
<tr><td>Yang paling penting</td><td>Cepat dan tepat untuk tiap perubahan kecil</td><td>Sanggup meringkas banyak data sekaligus</td></tr>
</tbody></table></div>
<p>Permintaan Dimas menghabiskan tenaga database, jadi pelanggan yang mau membayar terpaksa antre. (Permintaan data seperti itu disebut <i>kueri</i>. Kata ini akan sering kamu temui.)</p>
<h3>Dua pola itu ada namanya</h3>
<p>Pola kerja pelanggan, yaitu banyak operasi kecil yang harus cepat dan tepat, disebut <dfn>OLTP</dfn> (<i>online transactional processing</i>). Pola kerja Dimas, yaitu kueri yang membaca dan meringkas banyak baris sekaligus, disebut <dfn>OLAP</dfn> (<i>online analytical processing</i>). Pekerjaan membuat laporan seperti ini juga sering disebut <i>analitik</i>.</p>
<p>Jalan keluarnya: salin data ke tempat lain yang memang disiapkan untuk analitik. Dimas bisa bertanya sepuasnya di sana, dan database aplikasi tetap tenang melayani pembayaran. Tempat data pertama kali dicatat, seperti database aplikasi, berkas kurir, dan catatan klik, disebut <dfn>source system</dfn> atau sistem sumber.</p>
<h3>Kenalan dengan empat tabel toko</h3>
<p>Data di database disusun dalam <i>tabel</i>, yaitu baris dan kolom. Empat tabel ini akan menemanimu sampai akhir:</p>
<pre class="file"><code>orders      (order_id, customer_id, order_date, status, total_amount, updated_at)
order_items (order_id, product_id, qty, price)
customers   (customer_id, name, email, city, updated_at)
products    (product_id, name, category, price)</code></pre>
<p>Satu baris di <code>orders</code> berarti satu pesanan. Setiap ada yang membeli, aplikasi menambah satu baris di sana, plus satu baris di <code>order_items</code> untuk tiap produk yang dibeli. Kolom <code>updated_at</code> mencatat kapan sebuah baris terakhir diubah. Kelihatannya sepele, tapi di akhir bab ini kolom itu menyelamatkanmu dari memuat ulang jutaan baris.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Baca dulu pola kerjanya di soal. “Banyak transaksi kecil yang mengubah satu baris” mengarah ke penyimpanan OLTP. “Laporan”, “agregasi” (meringkas banyak baris, misalnya menjumlahkan), atau “data beberapa tahun” mengarah ke penyimpanan analitik. Dari sinilah butir ujian <i>Choose an appropriate data store</i> (memilih tempat simpan data yang tepat) dimulai.</p></aside>`,
      ],
      cek: { q: "Aplikasi toko perlu mengubah status pesanan dari pending menjadi paid, ratusan kali per jam, dan perubahannya harus langsung terlihat pelanggan. Dikerjakan di mana?", opsi: [
        { t: "Di database aplikasi, karena polanya OLTP.", benar: true, kenapa: "Betul. Tiap perubahan menyentuh satu baris dan harus langsung benar. Itu keahlian OLTP." },
        { t: "Di penyimpanan analitik, supaya database aplikasi tidak terbebani.", kenapa: "Yang membebani database aplikasi adalah kueri besar milik Dimas, bukan perubahan status satu baris. Penyimpanan analitik disiapkan untuk membaca banyak baris, bukan untuk melayani perubahan kecil tiap detik." },
      ] },
      latihan: ["fabric-00-01"],
    },
    {
      title: "Kok 10 muncul sebelum 2?",
      topik: "Schema dan tiga bentuk data",
      cakup: ["2.4"],
      isi: [
        `<p>Kamu mengurutkan jumlah barang dari yang terkecil. Hasilnya: 1, 10, 2, 9. Lho, kok 10 muncul sebelum 2?</p>
<p>Komputernya tidak rusak. Ia mengira isi kolom itu <b>teks</b>, jadi diurutkan seperti kata di kamus. “10” diawali angka 1, maka ditaruh dekat “1”. Begitu kolomnya dinyatakan sebagai <b>angka</b>, urutannya menjadi 1, 2, 9, 10.</p>
<p>Keterangan tentang kolom apa saja yang ada dan apa tipe isinya (angka, teks, tanggal) disebut <dfn>schema</dfn>. Contohnya schema tabel <code>customers</code>:</p>
<pre class="file"><code>customer_id   teks              (C01)
name          teks              (Andi)
email         teks
city          teks              (Bandung)
updated_at    tanggal dan jam   (2026-11-02 08:15)</code></pre>
<p>Tanpa schema, program harus menebak. Tebakannya sering salah, dan urutan 1, 10, 2, 9 tadi contoh kecilnya.</p>
<h3>Tiga bentuk data yang datang ke mejamu</h3>
<p>Perhatikan dua klik dari situs TokoKita ini:</p>
<pre class="file"><code>{ "event_id": "e-778", "user_id": 5521, "event_type": "add_to_cart", "product_id": "K01" }
{ "event_id": "e-779", "user_id": 5521, "event_type": "view" }</code></pre>
<p>Klik kedua tidak punya <code>product_id</code>, karena pengunjung cuma membuka halaman depan. Datanya tetap punya struktur, yaitu nama dan nilai, tapi satu catatan boleh berbeda dari yang lain. Bandingkan dengan tabel <code>orders</code>, yang setiap barisnya wajib punya kolom yang sama, dan dengan foto produk, yang tidak punya baris atau kolom sama sekali.</p>
<div class="tw"><table class="t"><thead><tr><th>Bentuk</th><th>Contoh di TokoKita</th><th>Cirinya</th></tr></thead><tbody>
<tr><td><dfn>structured data</dfn></td><td>Tabel <code>orders</code></td><td>Schema tetap. Semua baris punya kolom yang sama.</td></tr>
<tr><td><dfn>semi-structured data</dfn></td><td>Catatan klik</td><td>Ada struktur, tapi tiap catatan boleh punya bagian yang tidak dimiliki catatan lain. Satu bagian bisa berisi bagian lain di dalamnya.</td></tr>
<tr><td><dfn>unstructured data</dfn></td><td>Foto produk, PDF, video</td><td>Tidak punya baris dan kolom. Disimpan sebagai berkas utuh.</td></tr>
</tbody></table></div>`,
      ],
      cek: { q: "Mitra kurir berencana mengirim berkas berisi catatan pengiriman. Sebagian catatan punya bagian “alasan_gagal”, sebagian tidak. Ini bentuk data apa?", opsi: [
        { t: "Structured data", kenapa: "Structured data mengharuskan semua baris punya kolom yang sama. Di sini isi tiap catatan boleh berbeda." },
        { t: "Semi-structured data", benar: true, kenapa: "Betul. Ada nama dan nilainya, tapi tidak semua catatan punya bagian yang sama." },
        { t: "Unstructured data", kenapa: "Terkecoh karena bentuknya tidak seragam, ya? Catatan ini tetap punya nama dan nilai. Unstructured itu seperti foto atau video, tanpa kolom sama sekali." },
      ] },
      latihan: ["fabric-00-02"],
    },
    {
      title: "Dari 16 kotak, berapa yang perlu dibaca?",
      topik: "CSV, JSON, Parquet, dan format columnar",
      cakup: ["3.17","2.4"],
      isi: [
        `<p>Dimas bertanya, “Tiap produk terjual berapa buah?” Ini sebagian isi <code>order_items</code>:</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>product_id</th><th>qty</th><th>price</th></tr></thead><tbody>
<tr><td>1001</td><td>K01</td><td>2</td><td>85.000</td></tr>
<tr><td>1002</td><td>K02</td><td>1</td><td>30.000</td></tr>
<tr><td>1003</td><td>K03</td><td>1</td><td>45.000</td></tr>
<tr><td>1004</td><td>K01</td><td>3</td><td>85.000</td></tr>
</tbody></table></div>
<p>Ada 16 kotak nilai. Untuk menjawab Dimas, kamu cuma butuh kolom <code>product_id</code> dan <code>qty</code>, yaitu 8 kotak. Pertanyaannya, apakah komputer bisa membaca 8 kotak itu saja?</p>
<p>Tergantung cara berkasnya disusun. Kalau disimpan <b>baris demi baris</b>, isinya berderet begini:</p>
<pre class="file"><code>1001,K01,2,85000 | 1002,K02,1,30000 | 1003,K03,1,45000 | 1004,K01,3,85000</code></pre>
<p>Nilai yang dicari terselip di setiap baris, jadi komputer harus melewati semuanya: 16 kotak. Kalau disimpan <b>kolom demi kolom</b>, susunannya menjadi:</p>
<pre class="file"><code>1001,1002,1003,1004 | K01,K02,K03,K01 | 2,1,1,3 | 85000,30000,45000,85000</code></pre>
<p>Komputer tinggal menuju bagian kedua dan ketiga. Cukup 8 kotak. Selisihnya terasa kecil di sini, tapi coba bayangkan 100 juta baris dengan 20 kolom: yang perlu dibaca kira-kira hanya sepersepuluhnya.</p>
<p>Cara menyimpan kolom demi kolom ini disebut <dfn>columnar</dfn>. Format berkas columnar yang paling sering kamu temui adalah <dfn>Parquet</dfn>, dari komunitas open-source Apache (open-source berarti kodenya terbuka untuk umum).</p>
<h3>Format yang akan kamu temui</h3>
<div class="tw"><table class="t"><thead><tr><th>Format</th><th>Isinya</th><th>Cocok untuk</th></tr></thead><tbody>
<tr><td><dfn>CSV</dfn> (<i>comma-separated values</i>)</td><td>Teks biasa. Satu catatan per baris, nilai dipisah koma, baris pertama boleh berisi nama kolom. Tidak menyimpan tipe data, jadi program pembacanya yang harus menentukan mana angka dan mana tanggal.</td><td>Bertukar data dengan pihak lain, seperti berkas harian kurir. Hampir semua program bisa membukanya.</td></tr>
<tr><td><dfn>JSON</dfn> (<i>JavaScript Object Notation</i>)</td><td>Teks berisi pasangan nama dan nilai. Nilainya boleh berisi daftar atau objek lain, jadi data bisa bersarang.</td><td>Semi-structured data seperti catatan klik. Bisa juga untuk data yang seragam.</td></tr>
<tr><td>Parquet</td><td>Columnar dan dikompresi (dipadatkan). Menyimpan <i>metadata</i>, yaitu keterangan tentang isi berkas, sehingga pembaca bisa langsung menuju bagian yang dibutuhkan.</td><td>Analitik di atas data besar, apalagi kalau kueri hanya butuh beberapa kolom.</td></tr>
<tr><td>Avro</td><td>Ringkas seperti Parquet, tetapi menyimpan baris demi baris. Juga dari Apache.</td><td>Situasi yang selalu membaca atau menulis satu catatan utuh.</td></tr>
</tbody></table></div>
<p>Berkas kurir harian bernama <code>shipments_YYYYMMDD.csv</code>. Isinya kira-kira begini:</p>
<pre class="file"><code>shipment_id,order_id,courier,status,event_time
S-9001,1001,KurirSatu,DELIVERED,2026-11-04 14:02:11
S-9002,1002,KurirDua,IN_TRANSIT,2026-11-04 14:05:40</code></pre>
<aside class="jebak"><p><b>Yang sering salah.</b> Menyimpan tabel laporan yang besar dalam CSV karena mudah dibuka di Excel. Setiap kueri terpaksa membaca semua kolom, termasuk yang tidak dipakai.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk di soal: “hanya membaca beberapa kolom dari jutaan baris” atau “minimize the amount of data read” (data yang dibaca sesedikit mungkin) mengarah ke format columnar seperti Parquet. Banyak trik mempercepat kueri di ujian ini berangkat dari ide yang sama: makin sedikit data yang dibaca, makin cepat selesai.</p></aside>`,
      ],
      cek: { q: "Tabel log punya 30 kolom. Laporan harian cuma butuh 3 di antaranya. Kenapa Parquet lebih cepat daripada CSV untuk laporan ini?", opsi: [
        { t: "Karena Parquet menyimpan data per kolom, jadi 27 kolom lain dilewati.", benar: true, kenapa: "Betul. Itulah untungnya format columnar. Berkasnya juga dikompresi, jadi yang dibaca makin sedikit." },
        { t: "Karena CSV harus diubah dulu menjadi tabel sebelum program analitik bisa membukanya.", kenapa: "CSV bisa dibuka hampir semua program. Masalahnya, untuk mengambil 3 kolom pun program harus melewati semua kolom di setiap baris." },
        { t: "Karena Parquet menyimpan data baris demi baris, jadi tiap baris bisa diambil utuh.", kenapa: "Justru sebaliknya. Yang baris demi baris itu CSV dan Avro." },
      ] },
      latihan: ["fabric-00-03"],
    },
    {
      title: "Berkas kurir tiba-tiba punya kolom baru",
      topik: "Data lake, data warehouse, dan lakehouse",
      cakup: ["2.4"],
      isi: [
        `<p>Pagi ini berkas dari kurir datang dengan kolom tambahan: <code>failed_reason</code>, alasan paket gagal dikirim. Tidak ada yang memberi tahu lebih dulu. Apa yang terjadi saat berkas itu disimpan?</p>
<p>Jawabannya tergantung tempat simpannya.</p>
<h3>Tempat pertama: terima dulu, urusan nanti</h3>
<p>Berkas disimpan apa adanya, dalam format aslinya. Kolom baru tidak jadi masalah, karena schema baru diterapkan ketika berkasnya dibaca. Pola ini disebut <i>schema-on-read</i>. Tempat simpan seperti ini namanya <dfn>data lake</dfn>. Semua bentuk data bisa masuk: CSV, JSON, Parquet, foto produk.</p>
<p>Untungnya, kalau tahun depan Dimas butuh kolom yang dulu diabaikan, datanya masih ada. Kekurangannya, tumpukan berkas saja tidak menjamin perubahan yang aman. Kalau proses menulis berhenti di tengah jalan, sebagian berkas bisa sudah tertulis dan sebagian belum.</p>
<h3>Tempat kedua: rapi dulu, baru boleh masuk</h3>
<p>Kolom dan tipenya ditetapkan sejak awal. Data harus cocok dulu dengan schema itu sebelum ditulis. Pola ini disebut <i>schema-on-write</i>. Berkas kurir dengan kolom baru tadi harus dirapikan dulu sebelum bisa masuk. Tempat seperti ini namanya <dfn>data warehouse</dfn>: database analitik berisi tabel yang sudah bersih dan siap ditanya dengan SQL (bahasa standar untuk mengolah tabel).</p>
<h3>Tempat ketiga: dua-duanya</h3>
<p>Bagaimana kalau berkas mentah dan tabel rapi disimpan di tempat yang sama? Itulah <dfn>lakehouse</dfn>. Datanya tetap berkas di data lake, dalam format terbuka yang bisa dibaca banyak program. Di atas berkas itu ada lapisan tabel, jadi Dimas bisa memakai SQL seperti di data warehouse.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Data lake</th><th>Data warehouse</th><th>Lakehouse</th></tr></thead><tbody>
<tr><td>Isi</td><td>Berkas dengan format apa saja</td><td>Tabel yang sudah disusun</td><td>Berkas format terbuka, plus tabel di atasnya</td></tr>
<tr><td>Schema</td><td>Diterapkan saat dibaca</td><td>Ditetapkan sebelum ditulis</td><td>Berkas mengikuti data lake, tabelnya punya schema tetap</td></tr>
<tr><td>Kolom <code>failed_reason</code> tadi</td><td>Masuk tanpa protes</td><td>Dirapikan dulu</td><td>Berkasnya masuk dulu, tabelnya dirapikan belakangan</td></tr>
</tbody></table></div>
<aside class="jebak"><p><b>Yang sering salah.</b> Menganggap lakehouse cuma data lake dengan nama baru. Bedanya ada di lapisan tabel di atas berkas. Cara kerja lapisan itu kita bahas tepat setelah ini.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Pilih dari kebutuhannya. “Simpan data mentah berbagai format” mengarah ke data lake atau lakehouse. “Tabel rapi yang dikueri dengan SQL” mengarah ke data warehouse. Kalau soal meminta keduanya di satu tempat, jawabannya lakehouse.</p></aside>`,
      ],
      cek: { q: "TokoKita ingin satu tempat untuk menyimpan JSON klik dan foto produk apa adanya, sekaligus menyediakan tabel bersih yang bisa dikueri Dimas dengan SQL. Pilih yang mana?", opsi: [
        { t: "Data warehouse", kenapa: "Bagus untuk tabel bersih, tapi foto dan JSON mentah tidak cocok dengan pola “rapi dulu, baru masuk”." },
        { t: "Data lake", kenapa: "Berkas mentahnya aman, tapi belum ada lapisan tabel yang membuat Dimas nyaman memakai SQL." },
        { t: "Lakehouse", benar: true, kenapa: "Betul. Berkas apa adanya dan tabel siap SQL ada di satu tempat." },
      ] },
      latihan: ["fabric-00-14"],
    },
    {
      title: "Proses mati di tengah jalan. Isi tabelnya jadi apa?",
      topik: "Delta Lake, transaction log, dan ACID",
      cakup: ["2.4"],
      isi: [
        `<p>Pukul 01.20, proses malam sedang memuat 10.000 pesanan baru. Di pesanan ke-6.000, koneksinya putus. Pagi-pagi Bu Ratna membuka laporan. Apa yang ia lihat?</p>
<p>Kalau tabelnya cuma tumpukan berkas biasa, 6.000 pesanan bisa telanjur tertulis. Laporan menghitung data yang baru separuh, dan tidak ada tanda apa pun bahwa ada yang kurang. Berbahaya, karena angkanya terlihat wajar.</p>
<h3>Triknya: buku catatan</h3>
<p>Sekarang tambahkan satu buku catatan di samping berkas datanya. Aturannya sederhana: setiap perubahan yang <b>selesai seluruhnya</b> ditulis sebagai satu baris di buku itu. Siapa pun yang membaca tabel harus melihat buku itu dulu. Berkas yang tidak tercatat dianggap tidak ada.</p>
<div class="tw"><table class="t"><thead><tr><th>Versi</th><th>Yang terjadi</th><th>Jumlah pesanan di tabel</th></tr></thead><tbody>
<tr><td>0</td><td>Tabel dibuat, 5 pesanan dimuat</td><td>5</td></tr>
<tr><td>1</td><td>3 pesanan baru ditambahkan</td><td>8</td></tr>
<tr><td>2</td><td>1 pesanan batal dihapus</td><td>?</td></tr>
</tbody></table></div>
<p>Coba isi tanda tanyanya. Lalu tebak: kalau proses pukul 01.20 tadi putus di tengah jalan, apakah muncul versi 3?</p>
<details><summary>Lihat jawabannya</summary><p>Versi 2 berisi 7 pesanan. Versi 3 tidak pernah muncul, karena prosesnya tidak selesai. Sebagian berkas mungkin sudah tertulis, tapi tidak tercatat di buku, jadi diabaikan. Bu Ratna tetap melihat 7 pesanan, sama seperti sebelum proses dimulai.</p></details>
<p>Buku catatan itu bernama <dfn>transaction log</dfn>. Tabel yang dibuat dari berkas Parquet ditambah transaction log disebut tabel <dfn>Delta Lake</dfn>, format tabel yang open-source. Spesifikasinya terbuka, jadi banyak mesin pengolah data bisa membaca dan menulis tabel yang sama.</p>
<p>Bonusnya, karena semua versi tercatat, kamu bisa membaca kembali isi tabel versi lama. Kalau kemarin sore ada yang tidak sengaja menghapus semua pesanan batal, isi sebelum penghapusan masih bisa diambil. Syaratnya, berkas lamanya belum dibersihkan. Berkas yang sudah tidak dipakai biasanya dibuang berkala supaya hemat tempat, dan setelah itu versi yang membutuhkannya tidak bisa dibuka lagi.</p>
<h3>Empat jaminan: ACID</h3>
<p>Berkat transaction log, perubahan di tabel Delta Lake mendapat empat jaminan yang disingkat <dfn>ACID</dfn>:</p>
<ul>
<li><b>Atomicity</b>: sebuah perubahan berhasil semuanya atau tidak sama sekali. Proses yang mati di pesanan ke-6.000 tidak meninggalkan data separuh.</li>
<li><b>Consistency</b>: tabel selalu berpindah dari satu keadaan yang sah ke keadaan sah berikutnya.</li>
<li><b>Isolation</b>: perubahan yang berjalan bersamaan tidak saling mengganggu.</li>
<li><b>Durability</b>: perubahan yang sudah dinyatakan selesai tidak hilang, walaupun setelah itu komputernya mati.</li>
</ul>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira Delta Lake adalah pengganti Parquet. Datanya tetap disimpan di berkas Parquet. Delta Lake menambahkan transaction log di sampingnya.</p></aside>`,
      ],
      cek: { q: "Sebuah proses menghapus 200 baris dari tabel Delta Lake, lalu mati sebelum selesai. Besoknya, berapa baris yang hilang?", opsi: [
        { t: "200 baris, karena perintah hapusnya sudah berjalan.", kenapa: "Berjalan belum berarti selesai. Yang dihitung hanya perubahan yang sudah tercatat di transaction log." },
        { t: "Tidak ada. Isi tabel tetap seperti sebelum proses dimulai.", benar: true, kenapa: "Betul. Itu jaminan atomicity: semuanya, atau tidak sama sekali." },
        { t: "Sebagian, tergantung kapan prosesnya mati.", kenapa: "Itu yang terjadi pada tumpukan berkas biasa. Delta Lake justru dibuat untuk mencegahnya." },
      ] },
      latihan: ["fabric-00-04"],
    },
    {
      title: "Bersihkan dulu, atau simpan dulu?",
      topik: "ETL dan ELT",
      cakup: ["2.1"],
      isi: [
        `<p>Tiga bulan sudah berjalan. Setiap malam prosesmu mengambil pesanan, membuang pesanan uji coba milik tim Sinta, menghitung total per kota, lalu menyimpan totalnya. Hari ini Bu Ratna berkata, “Pesanan yang dibayar pakai voucher jangan dihitung, ya. Dari awal bulan.”</p>
<p>Masalahnya, yang tersimpan cuma total per kota. Pesanan aslinya tidak ikut disimpan, jadi angka bulan lalu tidak bisa dihitung ulang.</p>
<p>Menyiapkan data selalu punya tiga langkah: <i>extract</i> (ambil dari sumber), <i>transform</i> (bersihkan, gabungkan, hitung), dan <i>load</i> (simpan ke tujuan). Yang membedakan hasilnya adalah urutannya.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Ubah dulu, baru simpan (<dfn>ETL</dfn>)</th><th>Simpan dulu, baru ubah (<dfn>ELT</dfn>)</th></tr></thead><tbody>
<tr><td>Tempat mengubah data</td><td>Mesin terpisah, sebelum sampai di tujuan</td><td>Di tempat tujuan, memakai tenaga pengolah milik tujuan itu</td></tr>
<tr><td>Yang tersimpan</td><td>Hasil yang sudah bersih</td><td>Data mentah dan hasil bersihnya</td></tr>
<tr><td>Kalau aturan berubah</td><td>Ambil ulang dari sumber, kalau datanya masih ada</td><td>Ubah ulang dari data mentah yang sudah tersimpan</td></tr>
</tbody></table></div>
<p>Nama kedua pola itu diambil dari urutan langkahnya: <i>extract, transform, load</i> dan <i>extract, load, transform</i>. Tiga bulan ini kamu memakai ETL. Kalau dari awal kamu memakai ELT, permintaan Bu Ratna tinggal dijawab dengan menghitung ulang dari data mentah.</p>
<p>ELT cocok kalau tempat tujuannya cukup kuat untuk mengolah data sendiri. Lakehouse termasuk yang cocok, jadi pola ini akan sering kamu temui di Fabric.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira ELT tidak punya langkah transform. Langkahnya tetap ada, cuma dikerjakan setelah data disimpan.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk di soal: “data mentah harus tetap disimpan” atau “aturan pembersihan sering berubah” mengarah ke ELT.</p></aside>`,
      ],
      cek: { q: "Aturan pembersihan data kurir berubah hampir setiap bulan, dan Dimas sering minta data bulan-bulan lalu dihitung ulang. Pola mana yang kamu pilih?", opsi: [
        { t: "ELT, supaya data mentahnya tersimpan dan bisa diolah ulang.", benar: true, kenapa: "Betul. Aturan boleh berubah kapan saja, bahan mentahnya selalu ada." },
        { t: "ETL, supaya yang tersimpan cuma data bersih dan hemat tempat.", kenapa: "Hemat tempat, tapi begitu aturannya berubah, kamu harus minta data lama lagi ke kurir. Belum tentu masih ada." },
      ] },
      latihan: ["fabric-00-05"],
    },
    {
      title: "Perlu tahu sekarang, atau besok pagi cukup?",
      topik: "Batch, streaming, event, dan latency",
      cakup: ["2.3"],
      isi: [
        `<p>Dua permintaan masuk di hari yang sama. Bu Ratna minta laporan penjualan bulanan. Tim pemasaran, yang sedang menjalankan promo kilat, minta angka “tambah ke keranjang” yang terus bergerak di layar.</p>
<p>Coba hitung jeda antara kejadian dan saat datanya terlihat:</p>
<div class="tw"><table class="t"><thead><tr><th>Kejadian</th><th>Terjadi</th><th>Terlihat di layar</th></tr></thead><tbody>
<tr><td>Pesanan 1001 dibayar</td><td>Senin, 10.00</td><td>Selasa, 06.00</td></tr>
<tr><td>Klik “tambah ke keranjang”</td><td>Senin, 10.00.00</td><td>Senin, 10.00.05</td></tr>
</tbody></table></div>
<p>Yang pertama 20 jam, yang kedua 5 detik. Jeda antara sesuatu terjadi dan datanya siap dipakai ini disebut <dfn>latency</dfn>. Laporan bulanan tidak rugi dengan latency 20 jam. Promo kilat jelas rugi.</p>
<h3>Dua cara mengolah</h3>
<p>Laporan pertama diproses sekaligus dalam satu kelompok besar, misalnya setiap pukul 01.00 untuk semua pesanan kemarin. Ini disebut <dfn>batch</dfn>. Hasilnya selalu tertinggal dari kejadian aslinya. Menurut panduan arsitektur Microsoft, jeda pemrosesan batch biasanya hitungan menit sampai jam.</p>
<p>Angka keranjang diproses satu per satu begitu datang, tanpa menunggu kelompok. Ini disebut <dfn>streaming</dfn>. Satu catatan yang mengalir, misalnya satu klik lengkap dengan waktunya, disebut <dfn>event</dfn>.</p>
<p>Event TokoKita dikirim lewat Azure Event Hubs, layanan Azure yang dirancang menerima aliran event dalam jumlah sangat besar. Pihak yang mengirim event disebut <i>producer</i> (di sini, situs toko). Pihak yang membacanya disebut <i>consumer</i>. Data yang siap dipakai sangat cepat, walau tidak benar-benar seketika, disebut <dfn>near real-time</dfn>.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Memilih streaming karena terdengar lebih canggih. Kalau laporannya dibaca sekali sehari, batch harian sudah cukup, lebih sederhana, dan lebih mudah dirawat.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Cari petunjuk waktunya. “Within seconds” atau “as soon as events arrive” mengarah ke streaming. “Every night” atau “once a day” mengarah ke batch.</p></aside>`,
      ],
      cek: { q: "Laporan stok gudang dibaca Dimas setiap Senin pagi. Kepala gudang mengusulkan streaming supaya “datanya selalu segar”. Apa pendapatmu?", opsi: [
        { t: "Setuju, karena makin kecil latency-nya, makin cepat Bu Ratna bisa mengambil keputusan.", kenapa: "Latency kecil ada ongkosnya: proses harus menyala terus dan lebih rumit dirawat. Tidak ada yang membaca hasilnya sampai Senin." },
        { t: "Batch cukup, karena laporannya cuma dibaca sekali seminggu.", benar: true, kenapa: "Betul. Ikuti kebutuhan pembacanya. Kalau suatu saat kepala gudang butuh peringatan stok habis dalam hitungan menit, baru pertimbangkan streaming." },
      ] },
      latihan: ["fabric-00-06"],
    },
    {
      title: "Kenapa jumlah paket tiba-tiba dua kali lipat?",
      topik: "Duplikat, nilai hilang, dan data terlambat",
      cakup: ["2.12"],
      isi: [
        `<p>Laporan pagi menunjukkan 6 paket terkirim. Gudang yakin cuma 3. Kamu membuka tabel <code>shipments</code>:</p>
<div class="tw"><table class="t"><thead><tr><th>shipment_id</th><th>order_id</th><th>status</th></tr></thead><tbody>
<tr><td>S-9001</td><td>1001</td><td>DELIVERED</td></tr>
<tr><td>S-9002</td><td>1002</td><td>DELIVERED</td></tr>
<tr><td>S-9003</td><td>1004</td><td>DELIVERED</td></tr>
<tr><td>S-9001</td><td>1001</td><td>DELIVERED</td></tr>
<tr><td>S-9002</td><td>1002</td><td>DELIVERED</td></tr>
<tr><td>S-9003</td><td>1004</td><td>DELIVERED</td></tr>
</tbody></table></div>
<p>Berkas hari itu ternyata terproses dua kali. Data yang sama tercatat lebih dari sekali disebut <dfn>duplicate</dfn>. Ini masalah pertama dari tiga masalah kualitas data yang disebut khusus di study guide (panduan resmi berisi daftar materi ujian).</p>
<h3>Menemukan duplikat</h3>
<p>Cari kolom yang seharusnya unik, di sini <code>shipment_id</code>. Hitung kemunculannya, lalu tampilkan yang lebih dari sekali:</p>
<pre class="sql"><code>SELECT shipment_id, COUNT(*) AS jumlah
FROM shipments
GROUP BY shipment_id
HAVING COUNT(*) &gt; 1;</code></pre>
<p>Baca pelan-pelan: <code>GROUP BY</code> mengumpulkan baris dengan <code>shipment_id</code> yang sama, <code>COUNT(*)</code> menghitung isinya, dan <code>HAVING</code> hanya meloloskan kelompok yang jumlahnya lebih dari 1. Hasilnya S-9001, S-9002, dan S-9003, masing-masing 2.</p>
<h3>Nilai hilang</h3>
<p>Citra mendaftar tanpa mengisi email, jadi kolom <code>email</code>-nya kosong. Di database, kekosongan ini ditulis <code>NULL</code>, artinya “tidak ada nilai”. Kondisi ini disebut <dfn>missing value</dfn>. Pilihannya ada tiga: biarkan kosong, isi dengan pengganti seperti “tidak diketahui”, atau pisahkan barisnya untuk diperiksa. Mana yang benar tergantung kebutuhan, jadi tanya dulu ke yang memakai datanya.</p>
<h3>Data yang datang belakangan</h3>
<p>Setiap malam prosesmu menghitung paket yang terkirim hari itu. Tanggal 17, kurir mengirim berkas susulan berisi 5 paket tanggal 15 yang tertinggal.</p>
<div class="tw"><table class="t"><thead><tr><th>Proses malam</th><th>Tanggal yang dihitung malam itu</th><th>Angka tanggal 15 di laporan</th></tr></thead><tbody>
<tr><td>15 November</td><td>Tanggal 15</td><td>40</td></tr>
<tr><td>16 November</td><td>Tanggal 16</td><td>40</td></tr>
<tr><td>17 November, susulan sudah datang</td><td>Tanggal 17</td><td>Masih 40, padahal seharusnya 45</td></tr>
</tbody></table></div>
<p>Data yang tiba setelah periodenya selesai diproses disebut <dfn>late-arriving data</dfn>. Selama tiap proses cuma melihat “hari ini”, lima paket itu tidak pernah terhitung. Jalan keluarnya, setiap malam hitung ulang beberapa hari ke belakang, misalnya tiga hari terakhir. Hasil hitungan ulang harus <b>menggantikan</b> angka lama. Kalau malah ditambahkan, angka tanggal 15 menjadi 40 + 45, dan muncul masalah baru: duplikat.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Butir ujian <i>Handle duplicate, missing, and late-arriving data</i> (menangani data kembar, kosong, dan terlambat) menyebut ketiganya. Untuk tiap masalah, latih dua hal: bagaimana gejalanya terlihat di data, dan apa yang dilakukan supaya tidak terulang.</p></aside>`,
      ],
      cek: { q: "Setelah kamu mulai menghitung ulang tiga hari terakhir setiap malam, laporan tanggal 15 malah menunjukkan 85 paket. Apa yang paling mungkin salah?", opsi: [
        { t: "Kurir mengirim berkas susulan dua kali, jadi lima paket itu terhitung ganda.", kenapa: "Hitung dulu: kalau 5 paket susulan masuk dua kali, angkanya 50, bukan 85. Sedangkan 85 persis 40 + 45, tanda hasil baru ditambahkan ke hasil lama." },
        { t: "Hasil hitungan ulang ditambahkan ke hasil lama, bukan menggantikannya.", benar: true, kenapa: "Betul, 40 + 45 = 85. Hitungan ulang harus mengganti angka tanggal itu." },
        { t: "Rentang tiga hari terlalu panjang, jadi paket hari lain ikut terhitung.", kenapa: "Rentang panjang membuat proses lebih lama, tapi tidak membuat angkanya dobel." },
      ] },
      latihan: ["fabric-00-12"],
    },
    {
      title: "Dari berkas berantakan ke angka di layar Bu Ratna",
      topik: "Medallion architecture: bronze, silver, gold",
      cakup: ["2.12"],
      isi: [
        `<p>Ikuti perjalanan tiga baris ini. Di awal, isinya persis seperti yang dikirim kurir:</p>
<div class="tw"><table class="t"><thead><tr><th>shipment_id</th><th>courier</th><th>event_time</th></tr></thead><tbody>
<tr><td>S-9001</td><td>KurirSatu</td><td>04/11/2026 14:02</td></tr>
<tr><td>S-9001</td><td>KurirSatu</td><td>04/11/2026 14:02</td></tr>
<tr><td>S-9002</td><td>kurirdua</td><td>2026-11-04 15:10</td></tr>
</tbody></table></div>
<p>Ada yang kembar, penulisan nama kurirnya tidak seragam, dan format tanggalnya dua macam. Setelah dibersihkan:</p>
<div class="tw"><table class="t"><thead><tr><th>shipment_id</th><th>courier</th><th>event_time</th></tr></thead><tbody>
<tr><td>S-9001</td><td>KurirSatu</td><td>2026-11-04 14:02</td></tr>
<tr><td>S-9002</td><td>KurirDua</td><td>2026-11-04 15:10</td></tr>
</tbody></table></div>
<p>Lalu diringkas untuk Bu Ratna: tanggal 4 November, 2 paket terkirim.</p>
<p>Tiga keadaan itu sengaja disimpan terpisah, masing-masing satu lapisan. Cara menata data seperti ini disebut <dfn>medallion architecture</dfn>:</p>
<ul>
<li><dfn>bronze</dfn>: data mentah, persis seperti yang datang dari sumber.</li>
<li><dfn>silver</dfn>: data yang sudah dibersihkan dan diseragamkan. Duplikat dibuang, format disamakan, nilai hilang ditangani.</li>
<li><dfn>gold</dfn>: data siap pakai untuk bisnis, misalnya ringkasan penjualan harian per kota, disusun supaya mudah dibaca.</li>
</ul>
<ol class="alur"><li>Source system</li><li>Bronze: mentah</li><li>Silver: bersih</li><li>Gold: siap pakai</li></ol>
<p>Kenapa tidak langsung dibersihkan saja di awal? Karena aturan pembersihan pasti berubah. Selama bronze menyimpan data asli, silver dan gold bisa dibangun ulang kapan saja tanpa meminta kurir mengirim ulang berkas tiga bulan lalu. Ini ide ELT dari bagian sebelumnya, ditata menjadi tiga lapisan.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Membersihkan data langsung di bronze. Begitu bronze diubah, kamu kehilangan satu-satunya salinan asli.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Dokumentasi Microsoft memakai medallion architecture untuk menata data di lakehouse. Soal ujian memakai pembagian yang sama: duplikat dibuang dan format diseragamkan saat data berpindah dari bronze ke silver, sedangkan ringkasan untuk bisnis ada di gold.</p></aside>`,
      ],
      cek: { q: "Aturan baru: paket berstatus RETURNED tidak lagi dihitung sebagai terkirim. Apa yang kamu ubah?", opsi: [
        { t: "Menghapus baris RETURNED dari bronze, lalu membangun ulang silver dan gold dari bronze yang sudah bersih.", kenapa: "Bronze harus tetap apa adanya. Kalau minggu depan aturannya berubah lagi, data aslinya sudah hilang." },
        { t: "Mengubah aturan di proses menuju silver atau gold, lalu membangun ulang lapisan itu dari bronze.", benar: true, kenapa: "Betul. Bahan mentahnya tetap utuh, dan kamu bebas mengganti aturan kapan saja." },
      ] },
      latihan: ["fabric-00-13"],
    },
    {
      title: "Berapa kopi yang terjual di Bandung?",
      topik: "Fact table, dimension table, dan star schema",
      cakup: ["2.2"],
      isi: [
        `<p>Pertanyaan Bu Ratna kali ini lebih rinci: “Kopi yang terjual ke pelanggan Bandung sudah berapa rupiah? Yang sudah dibayar saja.”</p>
<p>Kalau semua datanya tetap di empat tabel aplikasi, Dimas harus menyambung <code>orders</code>, <code>order_items</code>, <code>customers</code>, dan <code>products</code> setiap kali ada pertanyaan baru. Kamu menata ulang datanya menjadi dua jenis tabel. Jenis pertama berisi <b>angka kejadian</b>:</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>customer_id</th><th>product_id</th><th>sales_amount</th></tr></thead><tbody>
<tr><td>1001</td><td>C01</td><td>K01</td><td>170.000</td></tr>
<tr><td>1002</td><td>C02</td><td>K02</td><td>30.000</td></tr>
<tr><td>1004</td><td>C03</td><td>K01</td><td>255.000</td></tr>
<tr><td>1006</td><td>C01</td><td>K01</td><td>85.000</td></tr>
<tr><td>1006</td><td>C01</td><td>K02</td><td>60.000</td></tr>
</tbody></table></div>
<p>(Hanya pesanan yang sudah dibayar. Pesanan 1006 baru masuk tanggal 4 November dan berisi dua produk, jadi menjadi dua baris. Pesanan 1005 belum ikut karena saat tabel ini diambil statusnya masih <code>pending</code>.) Jenis kedua berisi <b>keterangan</b>:</p>
<div class="tw"><table class="t"><thead><tr><th>customer_id</th><th>name</th><th>city</th></tr></thead><tbody>
<tr><td>C01</td><td>Andi</td><td>Bandung</td></tr>
<tr><td>C02</td><td>Budi</td><td>Surabaya</td></tr>
<tr><td>C03</td><td>Citra</td><td>Medan</td></tr>
</tbody></table></div>
<div class="tw"><table class="t"><thead><tr><th>product_id</th><th>name</th><th>category</th></tr></thead><tbody>
<tr><td>K01</td><td>Kopi Gayo</td><td>Kopi</td></tr>
<tr><td>K02</td><td>Teh Melati</td><td>Teh</td></tr>
<tr><td>K03</td><td>Gula Aren</td><td>Bahan</td></tr>
</tbody></table></div>
<p>Coba jawab pertanyaan Bu Ratna dari tiga tabel ini.</p>
<details><summary>Lihat jawabannya</summary><p>Pelanggan Bandung cuma C01. Produk kopi cuma K01. Baris yang cocok: 1001 (170.000) dan 1006 baris pertama (85.000). Totalnya Rp255.000. Teh di pesanan 1006 tidak ikut, dan kopi milik Citra di pesanan 1004 juga tidak, karena ia di Medan.</p></details>
<h3>Nama-namanya</h3>
<p>Tabel berisi angka kejadian disebut <dfn>fact table</dfn>. Isinya ukuran (seperti jumlah barang dan rupiah) ditambah kunci yang menunjuk ke tabel keterangan. Tabel keterangan disebut <dfn>dimension table</dfn>. Isinya dipakai untuk menyaring dan mengelompokkan: kota, kategori, tanggal.</p>
<p>Menata data analitik dengan dua jenis tabel ini disebut <dfn>dimensional model</dfn>. Kalau satu fact table di tengah dikelilingi beberapa dimension table yang terhubung langsung kepadanya, susunannya disebut <dfn>star schema</dfn>, karena gambarnya mirip bintang:</p>
<pre class="file"><code>              dim_date
                 |
dim_customer - fact_sales - dim_product</code></pre>
<p><code>dim_date</code> di gambar itu adalah dimension table berisi tanggal beserta keterangannya, misalnya bulan dan tahun.</p>
<p>Di TokoKita, lapisan gold disusun seperti ini. Pertanyaan baru cukup dijawab dengan pola yang sama: jumlahkan angka di fact table, saring dan kelompokkan lewat dimension table.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Di soal, tabel yang berisi ukuran dan kunci adalah fact table. Tabel yang berisi keterangan seperti nama, kota, dan kategori adalah dimension table. Kolom yang dipakai untuk filter dan pengelompokan biasanya tinggal di dimension table.</p></aside>`,
      ],
      cek: { q: "Bu Ratna ingin melihat penjualan per kategori produk. Di mana kolom kategori sebaiknya disimpan?", opsi: [
        { t: "Di dim_product, karena kategori adalah keterangan tentang produk.", benar: true, kenapa: "Betul. Fact table cukup menyimpan kunci produknya. Kalau suatu saat nama kategori diganti, kamu mengubah satu baris di dim_product." },
        { t: "Di fact_sales, supaya laporan per kategori tidak perlu menyambung tabel lain.", kenapa: "Bisa dihitung, tapi teks “Kopi” terulang di jutaan baris. Kalau nama kategorinya diganti, jutaan baris itu ikut diubah." },
      ] },
      latihan: ["fabric-00-17"],
    },
    {
      title: "Pesanan Rp145.000, kok terhitung Rp290.000?",
      topik: "Grain, business key, dan surrogate key",
      cakup: ["2.2"],
      isi: [
        `<p>Seseorang ingin membantu Dimas, jadi ia menambahkan kolom <code>order_total</code> ke fact table. Lihat apa yang terjadi pada pesanan 1006:</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>product_id</th><th>sales_amount</th><th>order_total</th></tr></thead><tbody>
<tr><td>1006</td><td>K01</td><td>85.000</td><td>145.000</td></tr>
<tr><td>1006</td><td>K02</td><td>60.000</td><td>145.000</td></tr>
</tbody></table></div>
<p>Jumlahkan <code>sales_amount</code>: Rp145.000, benar. Jumlahkan <code>order_total</code>: Rp290.000. Kelebihan dua kali lipat, padahal tidak ada baris yang kembar.</p>
<p>Penyebabnya, satu baris di tabel ini mewakili <b>satu produk di satu pesanan</b>, sedangkan <code>order_total</code> adalah angka milik <b>satu pesanan</b>. Arti satu baris di fact table disebut <dfn>grain</dfn>. Semua angka di sebuah fact table harus cocok dengan grain-nya.</p>
<p>Tentukan grain sebelum membuat tabel, karena grain menentukan pertanyaan apa yang bisa dijawab. Grain “satu produk per pesanan” bisa menjawab penjualan per produk. Grain “satu pesanan” lebih ringkas, tapi rincian per produknya hilang dan tidak bisa dikembalikan.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Mencampur grain, misalnya baris per produk dan baris total pesanan di tabel yang sama. Begitu dijumlahkan, penjualan terhitung dua kali.</p></aside>
<h3>Kunci asli dan kunci buatan</h3>
<p>Setiap baris dimension table butuh kunci, yaitu kolom yang mengenali baris itu. Kunci bawaan dari aplikasi, seperti <code>customer_id</code> C01, disebut <dfn>business key</dfn>. Dokumentasi Microsoft kadang menyebutnya <i>natural key</i>.</p>
<p>Selain itu, dimension table biasanya punya kunci sendiri berupa angka urut buatan: 1, 2, 3, dan seterusnya. Namanya <dfn>surrogate key</dfn>. Angkanya tidak punya arti apa-apa di bisnis.</p>
<div class="tw"><table class="t"><thead><tr><th>customer_sk</th><th>customer_id</th><th>name</th><th>city</th></tr></thead><tbody>
<tr><td>1</td><td>C01</td><td>Andi</td><td>Bandung</td></tr>
<tr><td>2</td><td>C02</td><td>Budi</td><td>Surabaya</td></tr>
<tr><td>3</td><td>C03</td><td>Citra</td><td>Medan</td></tr>
</tbody></table></div>
<p>Kenapa repot membuat kunci baru? Ada dua alasan:</p>
<ol>
<li>Kalau TokoKita membeli toko lain, keduanya bisa punya pelanggan C01 yang orangnya berbeda. Angka buatan tidak akan bentrok.</li>
<li>Satu pelanggan bisa punya beberapa baris di dimension table, misalnya karena pindah kota. <code>customer_id</code> jadi tidak unik lagi, sedangkan <code>customer_sk</code> tetap unik.</li>
</ol>
<p>Karena itu, yang disimpan di fact table adalah surrogate key. Alasan kedua itu persis yang kita alami di bagian berikutnya.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Untuk butir ujian <i>Prepare data for loading into a dimensional model</i> (menyiapkan data untuk dimuat ke model dimensional): tentukan grain dari pertanyaan yang harus dijawab, dan ingat bahwa fact table menunjuk ke dimension table lewat surrogate key.</p></aside>`,
      ],
      cek: { q: "Analis harus bisa menghitung jumlah barang terjual per produk di setiap pesanan. Grain fact table sebaiknya apa?", opsi: [
        { t: "Satu baris per pesanan", kenapa: "Pesanan 1006 berisi dua produk. Kalau hanya satu baris per pesanan, jumlah per produknya tidak bisa dipisah lagi." },
        { t: "Satu baris per produk per pesanan", benar: true, kenapa: "Betul. Dari grain ini kamu bisa menghitung per produk, per pesanan, maupun per hari." },
        { t: "Satu baris per produk per hari", kenapa: "Cukup untuk total harian, tapi pertanyaan “di setiap pesanan” tidak bisa dijawab." },
      ] },
      latihan: ["fabric-00-08"],
    },
    {
      title: "Citra pindah kota. Penjualan lamanya ikut pindah?",
      topik: "Slowly changing dimension Type 1 dan Type 2",
      cakup: ["2.2"],
      isi: [
        `<p>Tanggal 1 Desember, Citra pindah dari Medan ke Surabaya. Bulan November ia sempat belanja Rp255.000 waktu masih di Medan. Bulan Desember ia belanja lagi Rp100.000. Dimas membuat laporan penjualan per kota. Rp255.000 tadi masuk ke Medan atau Surabaya?</p>
<p>Dua-duanya bisa. Tergantung cara kamu mencatat perubahan kota Citra.</p>
<h3>Cara pertama: timpa saja</h3>
<p>Kolom <code>city</code> milik Citra diganti dari Medan menjadi Surabaya. Datanya tetap satu baris. Akibatnya, semua penjualan Citra, termasuk yang November, sekarang terhitung di Surabaya: Rp355.000. Medan jadi nol.</p>
<h3>Cara kedua: tambah baris baru</h3>
<div class="tw"><table class="t"><thead><tr><th>customer_sk</th><th>customer_id</th><th>city</th><th>Berlaku</th></tr></thead><tbody>
<tr><td>3</td><td>C03</td><td>Medan</td><td>sampai 30 Nov 2026</td></tr>
<tr><td>4</td><td>C03</td><td>Surabaya</td><td>sejak 1 Des 2026, versi terkini</td></tr>
</tbody></table></div>
<p>Baris lama tidak dihapus, cuma ditandai sudah tidak berlaku. Penjualan November tetap menunjuk ke <code>customer_sk</code> 3 (Medan, Rp255.000). Penjualan Desember menunjuk ke <code>customer_sk</code> 4 (Surabaya, Rp100.000). Sejarahnya terjaga.</p>
<p>Lihat <code>customer_id</code> C03 sekarang muncul dua kali. Kalau fact table menyimpan C03, kita tidak tahu versi mana yang dimaksud. Itu sebabnya surrogate key tadi dibutuhkan.</p>
<h3>Namanya</h3>
<p>Dimension table yang isinya sesekali berubah disebut <dfn>slowly changing dimension</dfn>, disingkat SCD. Ada beberapa jenis. Dokumentasi Microsoft mendaftar Type 1, 2, dan 3. Type 3 (menyimpan sebagian kecil riwayat di kolom tambahan, misalnya “kota sebelumnya”) jarang dipakai, jadi kita fokus ke dua yang pertama:</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Cara pertama: <dfn>SCD Type 1</dfn></th><th>Cara kedua: <dfn>SCD Type 2</dfn></th></tr></thead><tbody>
<tr><td>Yang dilakukan</td><td>Nilai lama ditimpa</td><td>Baris versi baru ditambah, baris lama ditandai tidak berlaku</td></tr>
<tr><td>Riwayat</td><td>Hilang</td><td>Tersimpan</td></tr>
<tr><td>Cocok untuk</td><td>Memperbaiki salah ketik, misalnya nama “Ctira” menjadi “Citra”</td><td>Perubahan yang harus terlihat di laporan lama, seperti kota atau kategori</td></tr>
<tr><td>Pertanyaan yang dijawab</td><td>“Bagaimana keadaan pelanggan sekarang?”</td><td>“Bagaimana keadaan pelanggan waktu itu?”</td></tr>
</tbody></table></div>
<p>Satu tabel boleh memakai keduanya. Misalnya, perbaikan ejaan nama memakai Type 1, perpindahan kota memakai Type 2.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Memakai Type 2 untuk semua kolom. Setiap perubahan kecil menambah baris, versinya menumpuk, dan laporan jadi membingungkan. Pakai Type 2 hanya untuk kolom yang riwayatnya memang penting.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Terjemahkan kalimat kebutuhannya. “Penjualan lama harus tetap terhitung di kota asal” berarti Type 2. “Cukup nilai terbaru” atau “history is not required” berarti Type 1.</p></aside>`,
      ],
      cek: { q: "Kategori produk K03 selama ini salah: tertulis “Bahan”, seharusnya “Pemanis”. Laporan bulan lalu juga harus ikut benar. Pakai yang mana?", opsi: [
        { t: "SCD Type 2, karena setiap perubahan pada dimension table sebaiknya meninggalkan riwayat.", kenapa: "Kalau memakai Type 2, penjualan lama tetap tercatat di kategori yang salah. Padahal ini perbaikan kesalahan, bukan perubahan yang perlu diingat." },
        { t: "SCD Type 1, karena ini memperbaiki kesalahan dan laporan lama harus ikut berubah.", benar: true, kenapa: "Betul. Nilai lama ditimpa, dan semua penjualan, lama maupun baru, tampil dengan kategori yang benar." },
      ] },
      latihan: ["fabric-00-09"],
    },
    {
      title: "Muat semuanya lagi, atau yang berubah saja?",
      topik: "Full load dan incremental load",
      cakup: ["2.1"],
      isi: [
        `<p>Tabel <code>products</code> isinya 2.000 baris. Setiap malam kamu mengosongkan salinannya, lalu mengisinya lagi dari awal. Selesai dalam hitungan detik. Mudah, dan hasilnya pasti sama dengan sumbernya. Memuat ulang seluruh data seperti ini disebut <dfn>full load</dfn>.</p>
<p>Tabel <code>orders</code> isinya 80 juta baris. Kalau dimuat ulang setiap malam, prosesnya makan waktu berjam-jam dan membebani database aplikasi, padahal yang berubah mungkin cuma beberapa ribu. Dokumentasi Microsoft menyebut mengosongkan lalu memuat ulang fact table yang besar sebagai pilihan terakhir.</p>
<h3>Ambil yang berubah saja</h3>
<p>Cukup ambil baris yang baru atau berubah sejak proses terakhir. Cara ini disebut <dfn>incremental load</dfn>. Supaya bisa, sumbernya harus punya penanda perubahan, misalnya kolom <code>updated_at</code>.</p>
<p>Proses kemarin malam sudah memuat semua perubahan sampai <code>2026-11-03 23:00</code>. Malam ini, baris mana yang harus diambil?</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>order_date</th><th>status</th><th>updated_at</th></tr></thead><tbody>
<tr><td>1001</td><td>2026-11-02</td><td>paid</td><td>2026-11-02 09:10</td></tr>
<tr><td>1003</td><td>2026-11-03</td><td>cancelled</td><td>2026-11-03 21:40</td></tr>
<tr><td>1005</td><td>2026-11-03</td><td>paid</td><td>2026-11-04 11:05</td></tr>
<tr><td>1006</td><td>2026-11-04</td><td>paid</td><td>2026-11-04 10:30</td></tr>
</tbody></table></div>
<details><summary>Lihat jawabannya</summary><p>Pesanan 1005 dan 1006, karena <code>updated_at</code>-nya setelah pukul 23.00 kemarin. Perhatikan pesanan 1005: tanggal pesanannya sudah lewat, tapi statusnya baru berubah menjadi <code>paid</code> hari ini. Kalau kamu menyaring berdasarkan <code>order_date</code> hari ini, pembayaran itu terlewat.</p></details>
<p>Langkah lengkapnya:</p>
<ol>
<li>Baca penanda terakhir yang tersimpan: <code>2026-11-03 23:00</code>.</li>
<li>Ambil baris dengan <code>updated_at</code> setelah nilai itu.</li>
<li>Simpan ke tujuan: baris yang sudah ada diperbarui, baris baru ditambahkan.</li>
<li>Simpan <code>updated_at</code> terbesar yang baru dimuat sebagai penanda untuk malam berikutnya.</li>
</ol>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Full load</th><th>Incremental load</th></tr></thead><tbody>
<tr><td>Yang dimuat</td><td>Semua baris, setiap kali</td><td>Baris baru dan berubah saja</td></tr>
<tr><td>Kelebihan</td><td>Sederhana, dan baris yang terhapus di sumber ikut hilang di tujuan</td><td>Cepat dan ringan untuk tabel besar</td></tr>
<tr><td>Syarat</td><td>Tabelnya cukup kecil</td><td>Sumber punya penanda perubahan yang bisa dipercaya</td></tr>
</tbody></table></div>
<aside class="jebak"><p><b>Yang sering salah.</b> Menyaring incremental load dengan tanggal pesanan “hari ini”. Perubahan status pesanan lama dan data yang datang terlambat akan terlewat.</p></aside>`,
      ],
      cek: { q: "Proses terakhir menyimpan penanda 2026-11-04 11:05. Sebelum proses berikutnya, pesanan 1002 dibatalkan, jadi updated_at-nya menjadi 2026-11-04 15:00. Apakah pesanan ini diambil?", opsi: [
        { t: "Tidak, karena order_date-nya 2 November, jauh sebelum penanda terakhir.", kenapa: "Yang dibandingkan adalah kapan barisnya terakhir berubah, bukan kapan pesanannya dibuat." },
        { t: "Ya, karena updated_at-nya setelah penanda terakhir.", benar: true, kenapa: "Betul. Baris 1002 di tujuan diperbarui menjadi cancelled. Pesanan lama yang berubah pun tidak terlewat." },
      ] },
      latihan: ["fabric-00-11"],
    },
    {
      title: "Siapa yang menekan tombol jam satu pagi?",
      topik: "Pipeline dan orchestration",
      cakup: ["2.1","2.2"],
      isi: [
        `<p>Sekarang kamu punya beberapa pekerjaan malam: ambil data baru, bersihkan, muat dimension table, muat fact table. Tidak ada yang mau bangun pukul 01.00 untuk menjalankannya satu per satu.</p>
<p>Pekerjaan itu dirangkai menjadi satu kesatuan yang berjalan sendiri. Rangkaian langkah pengolahan data seperti ini disebut <dfn>pipeline</dfn>.</p>
<ol class="alur"><li>Ambil data baru</li><li>Bersihkan ke silver</li><li>Muat dimensi</li><li>Muat fakta</li></ol>
<p>Pengaturan kapan pipeline mulai, urutan langkahnya, dan apa yang terjadi kalau satu langkah gagal disebut <dfn>orchestration</dfn>, atau orkestrasi. Contoh di TokoKita: mulai pukul 01.00, langkah fakta baru jalan kalau langkah dimensi berhasil, dan semuanya berhenti kalau pembersihan gagal. Lebih baik laporan pagi tetap memakai data kemarin daripada menampilkan data setengah jadi.</p>
<h3>Kenapa dimensi duluan?</h3>
<p>Malam ini ada pelanggan baru, C04 Dewi, yang langsung belanja. Coba jalankan dengan urutan terbalik, fakta dulu:</p>
<div class="tw"><table class="t"><thead><tr><th>Langkah</th><th>Yang terjadi</th></tr></thead><tbody>
<tr><td>1. Muat fakta</td><td>Penjualan Dewi butuh <code>customer_sk</code>, tapi Dewi belum ada di <code>dim_customer</code>. Kuncinya kosong.</td></tr>
<tr><td>2. Muat dimensi</td><td>Dewi baru masuk dengan <code>customer_sk</code> 5. Sudah terlambat, baris penjualannya telanjur tersimpan tanpa kunci.</td></tr>
</tbody></table></div>
<p>Kalau dimensi dimuat dulu, Dewi sudah punya <code>customer_sk</code> 5 saat penjualannya masuk. Aturan ini berlaku umum: <b>dimension table dulu, baru fact table</b>.</p>
<p>Bagaimana kalau data Dewi memang belum dikirim saat penjualannya sudah datang? Baris penjualannya tetap dimasukkan, dan kuncinya tetap harus sah. Ada dua cara: arahkan sementara ke satu baris khusus bernama “tidak diketahui”, atau buat dulu baris Dewi yang isinya belum lengkap. Dua-duanya dibetulkan setelah data aslinya tiba.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengosongkan lalu mengisi ulang dimension table yang surrogate key-nya dibuat otomatis. Nomor kuncinya bisa berubah, sehingga fact table menunjuk ke orang yang salah. Riwayat SCD Type 2 juga ikut hilang.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Kalau soal meminta urutan memuat star schema, letakkan dimension table sebelum fact table. Kalau soal menyebut pelanggan atau produk baru bersamaan dengan penjualannya, itu petunjuk yang sama.</p></aside>`,
      ],
      cek: { q: "Langkah “Muat dimensi” gagal pukul 01.15. Apa yang sebaiknya terjadi pada langkah “Muat fakta”?", opsi: [
        { t: "Tetap jalan dengan data kemarin, supaya laporan pagi tetap ada isinya.", kenapa: "Laporannya terisi, tapi pelanggan baru tidak punya kunci di dimension table. Angkanya jadi tidak lengkap tanpa ada yang tahu." },
        { t: "Tidak jalan, dan tim diberi tahu bahwa proses malam gagal.", benar: true, kenapa: "Betul. Laporan memakai data kemarin yang masih benar, dan kamu tahu ada yang harus diperbaiki." },
      ] },
      latihan: ["fabric-00-07"],
    },
  ],
  perintah: [

  ],
  tsql: [],
  summary: [
    "Data engineer menyiapkan jalan data dari sumber sampai siap dipakai: benar, rutin, dan aman.",
    "OLTP melayani banyak perubahan kecil di aplikasi. OLAP membaca dan meringkas banyak baris. Laporan dijalankan di tempat terpisah supaya aplikasi tidak lambat.",
    "Structured data punya schema tetap, semi-structured seperti JSON boleh berbeda antarcatatan, unstructured seperti foto tidak punya kolom.",
    "Parquet menyimpan kolom demi kolom, jadi kueri cukup membaca kolom yang dibutuhkan.",
    "Data lake menerapkan schema saat dibaca, data warehouse saat ditulis, lakehouse menggabungkan keduanya.",
    "Delta Lake adalah berkas Parquet ditambah transaction log. Perubahannya dijamin ACID, dan versi lama tabel bisa dibaca lagi selama berkas lamanya belum dibersihkan.",
    "ETL membersihkan sebelum menyimpan. ELT menyimpan data mentah dulu, sehingga bisa diolah ulang kalau aturannya berubah.",
    "Pilih batch atau streaming dari latency yang benar-benar dibutuhkan pembacanya.",
    "Bronze menyimpan data mentah, silver data bersih, gold data siap pakai. Jangan membersihkan data di bronze.",
    "Fact table berisi angka dan kunci, dimension table berisi keterangan. Grain adalah arti satu baris fact table.",
    "SCD Type 1 menimpa nilai lama, SCD Type 2 menambah baris versi baru supaya riwayatnya tersimpan.",
    "Incremental load memakai penanda perubahan seperti updated_at. Dimension table dimuat sebelum fact table.",
  ],
  jebakan: [
    "Mengira Delta Lake menggantikan Parquet. Datanya tetap di berkas Parquet, ditambah transaction log.",
    "Mengira ELT tidak punya langkah transform. Langkahnya tetap ada, dikerjakan setelah data disimpan.",
    "Menyimpan business key di fact table padahal dimensinya memakai SCD Type 2. Versi pelanggan yang dimaksud jadi tidak jelas, jadi simpan surrogate key.",
    "Menyaring incremental load dengan order_date. Pesanan lama yang statusnya berubah akan terlewat, jadi pakai updated_at.",
    "Menambahkan hasil hitungan ulang ke hasil lama. Data terlambat harus menggantikan angka lama, supaya tidak dobel.",
  ],
  lanjut: [
    { judul: "Explore core data concepts", url: "https://learn.microsoft.com/en-us/training/modules/explore-core-data-concepts/", menit: 35 },
  ],
  sumber: [
    { judul: "Explore core data concepts (modul Microsoft Learn)", url: "https://learn.microsoft.com/en-us/training/modules/explore-core-data-concepts/" },
    { judul: "Online transaction processing (OLTP)", url: "https://learn.microsoft.com/en-us/azure/architecture/data-guide/relational-data/online-transaction-processing" },
    { judul: "Online analytical processing (OLAP)", url: "https://learn.microsoft.com/en-us/azure/architecture/data-guide/relational-data/online-analytical-processing" },
    { judul: "Extract, transform, load (ETL)", url: "https://learn.microsoft.com/en-us/azure/architecture/data-guide/relational-data/etl" },
    { judul: "Data lakes", url: "https://learn.microsoft.com/en-us/azure/architecture/data-guide/scenarios/data-lake" },
    { judul: "Big data architectures", url: "https://learn.microsoft.com/en-us/azure/architecture/databases/guide/big-data-architectures" },
    { judul: "Choose a batch processing technology", url: "https://learn.microsoft.com/en-us/azure/architecture/data-guide/technology-choices/batch-processing" },
    { judul: "Event-driven architecture style", url: "https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/event-driven" },
    { judul: "Delta Lake overview", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/delta-lake-overview" },
    { judul: "Medallion lakehouse architecture", url: "https://learn.microsoft.com/en-us/fabric/onelake/onelake-medallion-lakehouse-architecture" },
    { judul: "Dimensional modeling overview", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/dimensional-modeling-overview" },
    { judul: "Dimensional modeling: fact tables", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/dimensional-modeling-fact-tables" },
    { judul: "Dimensional modeling: dimension tables", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/dimensional-modeling-dimension-tables" },
    { judul: "Dimensional modeling: load tables", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/dimensional-modeling-load-tables" },
    { judul: "Validate data", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/validate-data" },
    { judul: "Ingest data into warehouse tables with T-SQL", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/ingest-data-warehouse-tables-tsql" },
    { judul: "Study guide DP-700", url: "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/dp-700" },
  ],
  drills,
};
