// Bagian Fabric, dibuat dari bab persiapan ujian DP-700 yang faktanya diperiksa ke dokumentasi resmi pada 28 Des 2026. Daftar halaman resminya ada di sumber.
import { drills } from "./soal/fabric-03.js";

export default {
  id: "fabric-03",
  part: "fabric",
  title: "PySpark, Spark SQL, dan tabel Delta",
  topik: "Membaca satu baris kode PySpark, dan apa itu DataFrame, Perintah berantai, import functions, display, dan show, Membaca CSV: header, inferSchema, schema eksplisit, printSchema, Membaca JSON, Parquet, dan tabel lakehouse, select, filter, where, dan beberapa syarat sekaligus, withColumn, cast, withColumnRenamed, drop, lit, dan selectExpr",
  lead: "Di bab sebelumnya kamu sudah punya lakehouse dan notebook yang siap dipakai. Sekarang selnya diisi.",
  pembuka: `<p>Di <a href="#fabric-02">Bab 3</a> kamu sudah punya lakehouse dan notebook yang siap dipakai. Sekarang selnya diisi. Bab ini mulai dari satu baris kode, dan kamu tidak perlu pernah belajar Python.</p>
<p>Caranya selalu sama: ada masalah kecil di TokoKita, ada tabel berisi beberapa baris, lalu kode yang kita baca bersama. Setiap hasilnya bisa kamu hitung sendiri dengan pensil. Pelan-pelan kamu akan bisa membaca berkas, merapikan data yang kotor, menghitung ringkasan, dan menyimpannya ke tabel Delta yang bisa dikembalikan kalau ada yang salah.</p>
<p>Bab ini panjang. Tiap bagiannya pendek dan berdiri sendiri, jadi santai saja. Di ujian, banyak soal menampilkan potongan kode dan bertanya hasilnya atau bagian yang hilang. Itu yang kita latih di sini.</p>`,
  minutes: 105,
  goals: [
    "Membaca kode PySpark baris demi baris, dan menebak hasilnya sebelum dijalankan.",
    "Memuat CSV, JSON, Parquet, dan tabel dengan nama serta tipe kolom yang benar.",
    "Merapikan kolom, teks, tanggal, nilai kosong, dan baris dobel dengan fungsi yang tepat.",
    "Menggabungkan tabel dengan jenis join yang sesuai pertanyaannya, dan menumpuk berkas tanpa menukar kolom.",
    "Menghitung ringkasan, subtotal bertingkat, peringkat, dan total berjalan di PySpark maupun Spark SQL.",
    "Menulis tabel Delta dengan mode yang benar, dan tahu kapan partisi berguna.",
    "Memasukkan perubahan dengan MERGE walaupun sumbernya dobel atau datang terlambat.",
    "Melihat riwayat tabel, membaca versi lama, mengembalikannya, dan mengubah susunan kolom dengan aman.",
  ],
  terms: [
    { term: "DataFrame", def: "Tabel yang sedang kamu pegang di dalam kode Spark: punya baris, kolom bernama, dan tipe untuk tiap kolom. Datanya bisa tersebar di beberapa executor." },
    { term: "inferSchema", def: "Setelan baca CSV yang menyuruh Spark menebak tipe kolom dari isinya. Bawaannya mati, dan kalau dinyalakan data dibaca satu kali ekstra." },
    { term: "lazy evaluation", def: "Kebiasaan Spark menunda pekerjaan. Perintah dicatat dulu sebagai rencana, dan baru dijalankan saat ada yang meminta hasilnya." },
    { term: "transformation", def: "Perintah Spark yang cuma menambah langkah ke rencana dan menghasilkan DataFrame baru, misalnya select, filter, dan withColumn." },
    { term: "action", def: "Perintah Spark yang meminta hasil, sehingga seluruh rencana dijalankan. Contohnya show, count, collect, dan menyimpan ke tabel." },
    { term: "isnull", def: "Cara menanyakan apakah sebuah nilai kosong. Ditulis kolom.isNull() atau F.isnull(kolom), karena membandingkan dengan == tidak pernah benar untuk NULL." },
    { term: "coalesce", def: "Fungsi yang mengambil nilai pertama yang tidak kosong dari beberapa kolom, dibaca dari kiri ke kanan." },
    { term: "join", def: "Menyambungkan dua tabel ke samping lewat isi kolom yang sama. Jenisnya menentukan baris mana yang ikut keluar kalau tidak ada pasangannya." },
    { term: "temp view", def: "Nama sementara untuk sebuah DataFrame supaya bisa dipanggil dari SQL. Datanya tidak disalin, dan namanya hilang saat Spark session berhenti." },
    { term: "rollup", def: "Pengelompokan yang menghasilkan rincian, subtotal bertingkat dari kiri ke kanan, dan total akhir dalam satu hasil." },
    { term: "cube", def: "Pengelompokan yang menghitung semua kombinasi kolom, jadi subtotal untuk setiap kolom ikut keluar." },
    { term: "grouping sets", def: "Pengelompokan yang kombinasinya kamu tulis sendiri satu per satu." },
    { term: "window function", def: "Fungsi yang menghitung dengan melihat baris lain di kelompoknya, tapi tetap memberi jawaban di setiap baris. Barisnya tidak diringkas." },
    { term: "row_number", def: "Window function yang memberi nomor urut 1, 2, 3 tanpa ada nomor kembar. Dipakai untuk mengambil tepat satu baris per kelompok." },
    { term: "dense_rank", def: "Window function peringkat. Nilai yang seri mendapat nomor sama, dan nomor berikutnya tidak melompat." },
    { term: "saveAsTable", def: "Perintah menyimpan DataFrame sebagai tabel yang langsung terdaftar di lakehouse, lengkap dengan namanya." },
    { term: "write mode", def: "Jawaban untuk pertanyaan: kalau tabelnya sudah ada, isinya diapakan? Pilihannya errorifexists (bawaan), append, overwrite, dan ignore." },
    { term: "append", def: "Write mode yang menambahkan baris baru di bawah isi yang lama." },
    { term: "overwrite", def: "Write mode yang mengganti seluruh isi lama dengan isi baru." },
    { term: "partition", def: "Potongan tabel atau berkas yang dipisah menurut nilai sebuah kolom, dan disimpan di folder bernama kolom=nilai." },
    { term: "partitionBy", def: "Perintah untuk membagi berkas hasil tulisan ke folder menurut isi sebuah kolom. Kata yang sama di Window membagi baris untuk dihitung." },
    { term: "upsert", def: "Gabungan update dan insert: baris yang kuncinya sudah ada diperbarui, yang belum ada ditambahkan." },
    { term: "MERGE INTO", def: "Perintah Spark SQL di tabel Delta untuk memperbarui, menambah, dan menghapus baris sekaligus berdasarkan kecocokan kunci dengan sebuah sumber." },
    { term: "DESCRIBE HISTORY", def: "Perintah yang menampilkan daftar versi tabel Delta: nomor, waktu, jenis operasi, dan siapa yang menjalankannya." },
    { term: "time travel", def: "Membaca isi tabel Delta seperti pada versi atau waktu tertentu di masa lalu. Tabelnya sendiri tidak berubah." },
    { term: "RESTORE", def: "Perintah yang mengembalikan isi tabel Delta ke versi lama dengan membuat versi baru yang isinya sama." },
    { term: "schema enforcement", def: "Penjagaan bawaan Delta yang menolak tulisan kalau susunan atau tipe kolomnya tidak cocok dengan tabel." },
    { term: "schema evolution", def: "Mengubah susunan kolom tabel secara sengaja dan terkendali, misalnya menambah kolom baru." },
    { term: "mergeSchema", def: "Setelan tulis yang mengizinkan kolom baru ditambahkan ke tabel. Ia tidak membuang kolom dan tidak mengganti tipe." },
    { term: "overwriteSchema", def: "Setelan tulis yang dipakai bersama mode overwrite supaya susunan dan tipe kolom tabel ikut diganti." },
  ],
  introduces: [],
  sections: [
    {
      title: "Satu baris kode peninggalan orang lain. Artinya apa?",
      topik: "Membaca satu baris kode PySpark, dan apa itu DataFrame",
      cakup: ["2.9"],
      isi: [
        `<p>Kamu membuka notebook peninggalan data engineer sebelumnya. Sel pertamanya cuma satu baris, dan Dimas sudah berdiri di samping mejamu. “Yang tersaring di situ pesanan mana saja, ya?”</p>
<pre class="py"><code>paid = orders.filter(orders["status"] == "paid")</code></pre>
<p>Kamu belum pernah menulis Python. Tenang, baris ini bisa dibaca seperti kalimat, asal tahu arti tanda bacanya. Kita potong kecil-kecil dulu:</p>
<div class="tw"><table class="t"><thead><tr><th>Potongan</th><th>Cara membacanya</th></tr></thead><tbody>
<tr><td><code>orders</code></td><td>Nama sebuah tabel yang sudah disiapkan. Isinya lima pesanan TokoKita.</td></tr>
<tr><td><code>.</code> (titik)</td><td>“Kerjakan perintah ini pada benda di sebelah kiri.” Kiri titik itu bendanya, kanan titik itu perintahnya.</td></tr>
<tr><td><code>filter( )</code></td><td>Nama perintahnya: saring baris. Yang ada di dalam kurung adalah bahan untuk perintah itu. Di sini bahannya sebuah syarat.</td></tr>
<tr><td><code>orders["status"]</code></td><td>Kolom <code>status</code> milik <code>orders</code>. Kurung siku artinya “ambil yang bernama ini”.</td></tr>
<tr><td><code>==</code></td><td>Pertanyaan “apakah sama dengan …?” Dijawab ya atau tidak untuk setiap baris.</td></tr>
<tr><td><code>"paid"</code></td><td>Tulisan paid apa adanya, karena diapit tanda kutip.</td></tr>
<tr><td><code>paid =</code></td><td>“Simpan hasilnya, beri nama paid.”</td></tr>
</tbody></table></div>
<p>Urutan bacanya: mulai dari sebelah kanan <code>=</code> yang tunggal, jalan dari kiri ke kanan, lalu terakhir simpan ke nama yang ada di kiri. Jadinya: <i>ambil orders, saring baris yang kolom status-nya sama dengan paid, lalu simpan hasilnya dengan nama paid.</i></p>
<p>Sekarang coba jadi komputernya. Ini isi <code>orders</code>. Baris mana yang lolos?</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>customer_id</th><th>order_date</th><th>status</th><th>total_amount</th></tr></thead><tbody>
<tr><td>1001</td><td>C01</td><td>2026-11-02</td><td>paid</td><td>170000</td></tr>
<tr><td>1002</td><td>C02</td><td>2026-11-02</td><td>paid</td><td>30000</td></tr>
<tr><td>1003</td><td>C01</td><td>2026-11-03</td><td>cancelled</td><td>45000</td></tr>
<tr><td>1004</td><td>C03</td><td>2026-11-03</td><td>paid</td><td>255000</td></tr>
<tr><td>1005</td><td>C02</td><td>2026-11-03</td><td>pending</td><td>85000</td></tr>
</tbody></table></div>
<details><summary>Lihat jawabannya</summary><p>Yang statusnya persis paid: 1001, 1002, dan 1004. Jadi <code>paid</code> berisi tiga baris, dan kelima kolomnya tetap ikut. Pesanan 1003 batal dan 1005 belum dibayar, jadi keduanya tersaring keluar.</p></details>
<h3>Satu sama dengan, atau dua?</h3>
<p><code>=</code> yang tunggal berarti <b>simpan</b>. <code>==</code> yang ganda berarti <b>bandingkan</b>. Di SQL kamu membandingkan cukup dengan satu <code>=</code>, jadi wajar kalau tertukar. Kalau di dalam <code>filter</code> kamu cuma menulis satu, Python menolak barisnya dan tidak ada yang dijalankan.</p>
<h3>Kutip, angka, dan huruf besar</h3>
<ul>
<li>Tulisan selalu diapit tanda kutip. Kutip ganda <code>"paid"</code> dan kutip tunggal <code>'paid'</code> artinya sama.</li>
<li>Tanpa kutip, Python mengira itu nama sebuah benda. <code>== paid</code> berarti “bandingkan dengan benda bernama paid”, bukan dengan tulisan paid.</li>
<li>Angka ditulis tanpa kutip dan tanpa titik ribuan: <code>100000</code>. Kalau ditulis <code>"100000"</code>, itu tulisan yang kebetulan berisi angka. Tabel hasil di bab ini juga menampilkan angka apa adanya, persis seperti di notebook.</li>
<li>Huruf besar dan kecil dibedakan. <code>orders</code> dan <code>Orders</code> dua nama yang berbeda. Isi data juga begitu: <code>"Paid"</code> tidak sama dengan <code>"paid"</code>.</li>
</ul>
<h3>Tiga macam kurung</h3>
<div class="tw"><table class="t"><thead><tr><th>Kurung</th><th>Gunanya</th><th>Contoh</th></tr></thead><tbody>
<tr><td><code>( )</code></td><td>Membungkus bahan untuk sebuah perintah, atau mengelompokkan seperti di matematika.</td><td><code>filter(...)</code></td></tr>
<tr><td><code>[ ]</code></td><td>Mengambil sesuatu berdasarkan namanya, atau membuat daftar.</td><td><code>orders["status"]</code>, <code>["order_id", "status"]</code></td></tr>
<tr><td><code>{ }</code></td><td>Membuat pasangan nama dan nilai.</td><td><code>{"city": "Bandung"}</code></td></tr>
</tbody></table></div>
<h3>Tabel yang sedang kamu pegang</h3>
<p>Dari tadi kita menyebut <code>orders</code> dan <code>paid</code> sebagai tabel. Di Spark, tabel yang sedang kamu pegang di dalam kode punya nama sendiri: <dfn>DataFrame</dfn>. Isinya baris dan kolom bernama, dan setiap kolom punya tipe. Datanya bisa tersebar di beberapa executor (ingat <a href="#fabric-02">Bab 3</a>), tapi di kode kamu memperlakukannya sebagai satu tabel saja.</p>
<p>Ada satu sifat yang sering bikin kaget. Perintah seperti <code>filter</code> <b>tidak mengubah DataFrame asalnya</b>. Ia membuat DataFrame baru. Setelah baris tadi jalan, <code>orders</code> tetap berisi lima pesanan, dan <code>paid</code> berisi tiga.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Menulis <code>orders.filter(...)</code> tanpa <code>nama =</code> di depannya, lalu heran kenapa pesanan batal masih ada. Hasil saringannya tidak disimpan ke nama mana pun, jadi hilang begitu saja.</p></aside>
<details class="lanjut"><summary>Siapa saja dan data apa yang dipakai di bagian Fabric</summary>
<p>TokoKita di bagian ini menjual kopi, teh, dan bahan minuman. Datanya sengaja kecil supaya setiap angka bisa kamu hitung sendiri, jadi berbeda dengan database TokoKita yang kamu query di bab-bab SQL. Kode di bagian ini dibaca, bukan dijalankan di halaman, karena butuh Fabric.</p>
<ul><li><b>Bu Ratna</b>: pemilik toko, bertanya soal angka penjualan.</li><li><b>Dimas</b>: analis yang membuat laporan.</li><li><b>Sinta</b>: mengurus aplikasi toko dan databasenya.</li><li><b>Bayu</b>: admin Fabric di kantor.</li></ul>
<div class="tw"><table class="t"><tr><th>order_id</th><th>customer_id</th><th>order_date</th><th>status</th><th class="num">total_amount</th></tr>
<tr><td>1001</td><td>C01</td><td>2026-11-02</td><td>paid</td><td class="num">170.000</td></tr><tr><td>1002</td><td>C02</td><td>2026-11-02</td><td>paid</td><td class="num">30.000</td></tr><tr><td>1003</td><td>C01</td><td>2026-11-03</td><td>cancelled</td><td class="num">45.000</td></tr><tr><td>1004</td><td>C03</td><td>2026-11-03</td><td>paid</td><td class="num">255.000</td></tr><tr><td>1005</td><td>C02</td><td>2026-11-03</td><td>pending</td><td class="num">85.000</td></tr></table></div>
<p>Pelanggan: C01 Andi (Bandung), C02 Budi (Surabaya), C03 Citra (Medan). Produk: K01 Kopi Gayo 85.000, K02 Teh Melati 30.000, K03 Gula Aren 45.000.</p></details>`,
      ],
      cek: { q: `Kamu menjalankan <code>batal = orders.filter(orders["status"] == "cancelled")</code>. Sekarang apa isi <code>orders</code>?`, opsi: [
        { t: "Empat pesanan, karena pesanan 1003 sudah dipindahkan ke batal.", kenapa: "Kedengarannya masuk akal, tapi filter tidak memindahkan apa pun. Ia membuat DataFrame baru berisi baris yang cocok, dan asalnya dibiarkan." },
        { t: "Tetap lima pesanan. Pesanan 1003 juga ada di batal.", benar: true, kenapa: "Betul. orders tidak tersentuh. Hasil saringannya hidup sendiri dengan nama batal." },
        { t: "Kosong, karena hasilnya disimpan ke nama lain.", kenapa: "Tanda = cuma menempelkan nama batal ke hasil di sebelah kanan. Nama orders tidak ikut berubah." },
      ] },
      latihan: ["fabric-03-01"],
    },
    {
      title: "Kenapa barisnya diawali titik, dan F itu siapa?",
      topik: "Perintah berantai, import functions, display, dan show",
      cakup: ["2.9"],
      isi: [
        `<p>Sel kedua di notebook itu lebih panjang. Tiga barisnya diawali titik, dan ada huruf F yang tidak jelas asalnya.</p>
<pre class="py"><code>from pyspark.sql import functions as F
hasil = (orders
    .filter(F.col("status") == "paid")
    .select("order_id", "total_amount")
    .orderBy("total_amount"))
display(hasil)</code></pre>
<p>Baris yang diawali titik artinya “lanjutkan dari hasil baris di atasnya”. Jadi bacanya dari atas ke bawah, seperti barang di ban berjalan. Ikuti isinya di tiap langkah:</p>
<div class="tw"><table class="t"><thead><tr><th>Setelah</th><th>Isinya sekarang</th></tr></thead><tbody>
<tr><td><code>orders</code></td><td>5 baris, 5 kolom.</td></tr>
<tr><td><code>.filter(...)</code></td><td>3 baris: 1001, 1002, 1004. Kolomnya masih 5.</td></tr>
<tr><td><code>.select(...)</code></td><td>3 baris yang sama, tinggal 2 kolom: <code>order_id</code> dan <code>total_amount</code>.</td></tr>
<tr><td><code>.orderBy(...)</code></td><td>Baris dan kolomnya tetap, diurutkan dari nilai terkecil.</td></tr>
</tbody></table></div>
<p>Yang akhirnya tampil di bawah sel:</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>total_amount</th></tr></thead><tbody>
<tr><td>1002</td><td>30000</td></tr>
<tr><td>1001</td><td>170000</td></tr>
<tr><td>1004</td><td>255000</td></tr>
</tbody></table></div>
<p>Kurung pembuka sebelum <code>orders</code> dan kurung penutup paling akhir memberi tahu Python bahwa semua baris itu satu kesatuan. Tanpa kurung itu, Python mengira perintahnya sudah selesai di ujung baris pertama. Cara lain yang juga sering kamu lihat adalah garis miring terbalik di ujung baris:</p>
<pre class="py"><code>hasil = orders.filter(F.col("status") == "paid") \\
    .select("order_id", "total_amount")</code></pre>
<h3>F itu kotak alat</h3>
<p>Python tidak membawa semua alat sejak awal. Baris <code>from pyspark.sql import functions as F</code> dibaca: “dari lemari <code>pyspark.sql</code>, ambil kotak alat bernama <code>functions</code>, dan panggil dia F saja.” Setelah itu <code>F.col</code> berarti alat <code>col</code> dari kotak F, dan <code>F.sum</code> berarti alat <code>sum</code> dari kotak F.</p>
<p>Di contoh kode lain kamu akan menemui gaya kedua, yang mengambil alatnya satu per satu:</p>
<pre class="py"><code>from pyspark.sql.functions import col, sum
orders.filter(col("status") == "paid")</code></pre>
<p>Artinya sama, cuma tanpa awalan F. Di bab ini kita memakai F, soalnya Python sudah punya alat bawaan yang juga bernama <code>sum</code>. Awalan itu mencegah keduanya tertukar.</p>
<h3>Tiga cara menunjuk kolom</h3>
<div class="tw"><table class="t"><thead><tr><th>Tulisan</th><th>Catatan</th></tr></thead><tbody>
<tr><td><code>orders["status"]</code></td><td>Kolom status milik <code>orders</code>. Aman untuk nama kolom apa pun, termasuk yang mengandung spasi.</td></tr>
<tr><td><code>orders.status</code></td><td>Sama, lebih singkat. Tidak bisa dipakai kalau nama kolomnya mengandung spasi atau sama dengan nama perintah, misalnya kolom bernama <code>count</code>.</td></tr>
<tr><td><code>F.col("status")</code></td><td>Kolom bernama status, tanpa menyebut milik siapa. Enak dipakai di tengah rantai, karena hasil antaranya memang belum punya nama.</td></tr>
</tbody></table></div>
<p>Di <code>select</code> dan <code>orderBy</code> cukup tulis nama kolomnya dalam kutip. Di dalam syarat, kolomnya harus ditunjuk dengan salah satu cara di atas. <code>"status" == "paid"</code> cuma membandingkan dua tulisan, bukan isi kolom, jadi <code>filter</code> akan gagal.</p>
<h3>Melihat isinya</h3>
<div class="tw"><table class="t"><thead><tr><th>Perintah</th><th>Yang muncul</th></tr></thead><tbody>
<tr><td><code>display(hasil)</code></td><td>Tabel interaktif di bawah sel, fasilitas notebook Fabric. Bisa diurutkan dan diubah jadi grafik.</td></tr>
<tr><td><code>hasil.show()</code></td><td>Tabel teks sederhana. Bawaannya 20 baris pertama, dan tulisan yang lebih panjang dari 20 huruf dipotong.</td></tr>
<tr><td><code>hasil.show(5)</code></td><td>5 baris pertama saja.</td></tr>
<tr><td><code>hasil.show(truncate=False)</code></td><td>Tulisan panjang ditampilkan utuh.</td></tr>
</tbody></table></div>
<p>Satu lagi: tulisan setelah tanda <code>#</code> adalah catatan untuk manusia. Python melewatinya.</p>
<details><summary>Mau mencoba di notebook-mu sendiri?</summary><p>Kode ini membuat <code>orders</code> dari lima baris tadi. Objek <code>spark</code> sudah tersedia di setiap notebook Fabric, jadi tidak perlu disiapkan.</p>
<pre class="py"><code>orders = spark.createDataFrame(
    [
        (1001, "C01", "2026-11-02", "paid", 170000),
        (1002, "C02", "2026-11-02", "paid", 30000),
        (1003, "C01", "2026-11-03", "cancelled", 45000),
        (1004, "C03", "2026-11-03", "paid", 255000),
        (1005, "C02", "2026-11-03", "pending", 85000),
    ],
    "order_id BIGINT, customer_id STRING, order_date STRING, status STRING, total_amount BIGINT",
)</code></pre>
<p>Kurung siku berisi daftar barisnya. Teks terakhir berisi nama kolom dan tipenya: BIGINT untuk angka bulat, STRING untuk tulisan.</p></details>`,
      ],
      cek: { q: `Rantainya diganti: <code>orders</code>, lalu <code>.filter(F.col("status") == "pending")</code>, lalu <code>.select("order_id")</code>. Apa hasilnya?`, opsi: [
        { t: "Lima baris dengan satu kolom, karena select tidak membuang baris.", kenapa: "Itu kalau select dikerjakan langsung pada orders. Di rantai ini, select menerima hasil filter, yang barisnya sudah berkurang." },
        { t: "Satu baris dengan lima kolom, karena filter tidak membuang kolom.", kenapa: "Itu isi setelah filter. Masih ada satu langkah lagi: select menyisakan satu kolom." },
        { t: "Satu baris dengan satu kolom, dan isinya 1005.", benar: true, kenapa: "Betul. filter menyisakan pesanan 1005, lalu select mengambil kolom order_id saja." },
      ] },
      latihan: ["fabric-03-02"],
    },
    {
      title: "Berkas kurir terbaca, tapi judulnya ikut jadi data",
      topik: "Membaca CSV: header, inferSchema, schema eksplisit, printSchema",
      cakup: ["2.9"],
      isi: [
        `<p>Berkas kurir tanggal 4 November sudah ada di folder Files. Isinya satu baris judul dan tiga kiriman:</p>
<pre class="file"><code>shipment_id,order_id,courier,status,event_time
S-9001,1001,KurirSatu,DELIVERED,2026-11-04 14:02:11
S-9002,1002,KurirDua,IN_TRANSIT,2026-11-04 14:05:40
S-9003,1004,KurirSatu,DELIVERED,2026-11-04 16:20:05</code></pre>
<p>Kamu membacanya dengan cara paling singkat:</p>
<pre class="py"><code>df = spark.read.format("csv").load("Files/shipments/shipments_20261104.csv")</code></pre>
<p>Dibaca: “Spark, tolong baca, bentuknya CSV, ambil dari alamat ini.” Alamatnya dihitung dari default lakehouse notebook-mu (<a href="#fabric-02">Bab 3</a>). Yang muncul:</p>
<div class="tw"><table class="t"><thead><tr><th>_c0</th><th>_c1</th><th>_c2</th><th>_c3</th><th>_c4</th></tr></thead><tbody>
<tr><td>shipment_id</td><td>order_id</td><td>courier</td><td>status</td><td>event_time</td></tr>
<tr><td>S-9001</td><td>1001</td><td>KurirSatu</td><td>DELIVERED</td><td>2026-11-04 14:02:11</td></tr>
<tr><td>S-9002</td><td>1002</td><td>KurirDua</td><td>IN_TRANSIT</td><td>2026-11-04 14:05:40</td></tr>
<tr><td>S-9003</td><td>1004</td><td>KurirSatu</td><td>DELIVERED</td><td>2026-11-04 16:20:05</td></tr>
</tbody></table></div>
<p>Ada dua yang tidak beres. Baris judul ikut jadi data, dan nama kolomnya jadi <code>_c0</code>, <code>_c1</code>, dan seterusnya. Yang kedua tidak kelihatan mata: semua kolom, termasuk <code>order_id</code>, bertipe teks. CSV memang tidak menyimpan tipe data.</p>
<h3>Beri tahu Spark dua hal</h3>
<pre class="py"><code>df = (spark.read.format("csv")
      .option("header", "true")
      .option("inferSchema", "true")
      .load("Files/shipments/shipments_20261104.csv"))
df.printSchema()</code></pre>
<p>Setiap <code>.option("nama", "nilai")</code> itu satu setelan. <code>header</code> memberi tahu bahwa baris pertama berisi nama kolom. Setelan kedua, <dfn>inferSchema</dfn>, meminta Spark menebak tipe tiap kolom dari isinya. Baris terakhir, <code>printSchema()</code>, mencetak nama dan tipe semua kolom:</p>
<pre class="file"><code>root
 |-- shipment_id: string (nullable = true)
 |-- order_id: integer (nullable = true)
 |-- courier: string (nullable = true)
 |-- status: string (nullable = true)
 |-- event_time: timestamp (nullable = true)</code></pre>
<p><code>string</code> berarti teks, <code>integer</code> angka bulat, <code>timestamp</code> tanggal dengan jam, dan <code>nullable = true</code> berarti kolom itu boleh kosong. Biasakan menjalankan <code>printSchema()</code> setiap habis membaca berkas baru.</p>
<h3>Kenapa sebaiknya tidak menebak terus</h3>
<p>Tebakan itu praktis untuk mengintip berkas baru. Untuk proses harian ada dua masalahnya. Spark harus membaca seluruh data satu kali ekstra cuma untuk menebak. Dan tebakannya bisa berubah: kalau besok ada satu <code>order_id</code> berisi “A-1007”, seluruh kolom itu mendadak jadi teks.</p>
<p>Lebih pasti kalau schema-nya kamu tulis sendiri:</p>
<pre class="py"><code>shipment_schema = "shipment_id STRING, order_id BIGINT, courier STRING, status STRING, event_time TIMESTAMP"
shipments = (spark.read.format("csv")
             .option("header", "true")
             .schema(shipment_schema)
             .load("Files/shipments/"))</code></pre>
<p>Baris pertama menyimpan daftar “nama kolom, tipe” sebagai satu teks. <code>.schema(...)</code> memakainya, jadi tidak ada lagi yang ditebak.</p>
<p>Perhatikan juga alamatnya sekarang berupa <b>folder</b>. Spark membaca semua berkas di dalamnya sekaligus. Pastikan isinya cuma CSV dengan susunan kolom yang sama, soalnya satu berkas nyasar bisa mengacaukan hasilnya.</p>
<details><summary>Bentuk panjang schema yang juga sering muncul di contoh kode</summary><pre class="py"><code>from pyspark.sql.types import StructType, StructField, StringType, LongType, TimestampType
shipment_schema = StructType([
    StructField("shipment_id", StringType()),
    StructField("order_id", LongType()),
    StructField("courier", StringType()),
    StructField("status", StringType()),
    StructField("event_time", TimestampType()),
])</code></pre><p>Isinya sama persis dengan teks tadi. <code>StructType</code> berarti susunan tabel, <code>StructField</code> berarti satu kolom, dan <code>LongType</code> adalah nama lain BIGINT.</p></details>
<h3>Setelan CSV dan nilai bawaannya</h3>
<div class="tw"><table class="t"><thead><tr><th>Setelan</th><th>Bawaan</th><th>Artinya</th></tr></thead><tbody>
<tr><td><code>header</code></td><td>false</td><td>Baris judul dianggap data. Kolomnya bernama <code>_c0</code>, <code>_c1</code>, dan seterusnya.</td></tr>
<tr><td><code>inferSchema</code></td><td>false</td><td>Tidak ada yang ditebak. Kalau schema juga tidak ditulis, semua kolom jadi string.</td></tr>
<tr><td><code>sep</code></td><td>koma</td><td>Pemisah antarkolom. Untuk berkas yang memakai titik koma, tulis <code>.option("sep", ";")</code>.</td></tr>
<tr><td><code>mode</code></td><td>PERMISSIVE</td><td>Nilai yang tidak cocok dengan schema dikosongkan, barisnya tetap masuk. DROPMALFORMED membuang baris yang rusak. FAILFAST menghentikan pembacaan begitu ketemu baris rusak.</td></tr>
<tr><td><code>nullValue</code></td><td>teks kosong</td><td>Tulisan yang harus dianggap kosong, misalnya tanda “-”.</td></tr>
<tr><td><code>multiLine</code></td><td>false</td><td>Nyalakan kalau satu isian bisa memuat ganti baris di dalamnya, misalnya catatan alamat.</td></tr>
<tr><td><code>encoding</code></td><td>UTF-8</td><td>Cara huruf disimpan di berkas. Ganti kalau huruf anehnya bermunculan.</td></tr>
</tbody></table></div>
<p>Bentuk pendeknya juga sah: <code>spark.read.csv(alamat, header=True, schema=shipment_schema)</code> atau <code>spark.read.load(alamat, format="csv", header=True)</code>.</p>
<aside class="tips"><p>Modul belajar resmi Microsoft menampilkan contoh yang cuma memakai <code>header=True</code>, lalu menulis bahwa Spark menebak tipenya. Dokumentasi Spark berkata lain: bawaan <code>inferSchema</code> adalah false, jadi kolomnya string. Di sini kita mengikuti dokumentasi Spark. Kalau schema-nya kamu tulis sendiri, perbedaan ini tidak jadi masalah.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Kalau soal menampilkan kode baca CSV, cari dua kata: <code>inferSchema</code> dan <code>schema</code>. “The data types must be defined explicitly” atau “without an additional read of the data” mengarah ke schema yang ditulis sendiri.</p></aside>`,
      ],
      cek: { q: `Proses harianmu membaca CSV dengan <code>inferSchema</code>. Hari ini ada satu baris yang <code>order_id</code>-nya berisi “A-1007”, sisanya angka semua. Apa akibatnya?`, opsi: [
        { t: "Baris itu dikosongkan, dan kolomnya tetap bertipe angka seperti kemarin.", kenapa: "Itu yang terjadi kalau schema-nya kamu tulis sendiri dengan mode PERMISSIVE. Dengan inferSchema, tipenya mengikuti isi berkas hari ini." },
        { t: "Seluruh kolom order_id berubah menjadi teks untuk pembacaan hari itu.", benar: true, kenapa: "Betul. Spark mencari tipe yang muat untuk semua nilai. Satu nilai berhuruf sudah cukup untuk mengubah satu kolom." },
        { t: "Pembacaan berhenti, karena tipe kolomnya tidak sama lagi dengan kemarin.", kenapa: "Spark tidak mengingat tebakan kemarin. Setiap pembacaan menebak lagi dari awal, jadi tidak ada yang dibandingkan." },
      ] },
      latihan: ["fabric-03-03"],
    },
    {
      title: "Berkas JSON dari Sinta dikira rusak",
      topik: "Membaca JSON, Parquet, dan tabel lakehouse",
      cakup: ["2.9"],
      isi: [
        `<p>Sinta mengirim daftar produk dalam JSON. Kamu membacanya dengan satu baris kode, dan Spark cuma mengenali satu kolom bernama <code>_corrupt_record</code>, artinya “catatan rusak”. Mau ditampilkan pun malah error. Padahal berkasnya terlihat baik-baik saja:</p>
<pre class="file"><code>[
  { "product_id": "K01",
    "name": "Kopi Gayo",
    "price": 85000 },
  { "product_id": "K02",
    "name": "Teh Melati",
    "price": 30000 }
]</code></pre>
<pre class="py"><code>products = spark.read.json("Files/products/products.json")</code></pre>
<p>Berkasnya memang tidak rusak. Spark punya kebiasaan menganggap <b>setiap baris berisi satu catatan utuh</b>, seperti catatan klik di <a href="#fabric-00">Bab 1</a>. Gaya itu disebut <i>JSON Lines</i>. Baris pertama berkas Sinta cuma berisi kurung siku, dan satu produk ditulis melintasi tiga baris, jadi Spark bingung.</p>
<p>Obatnya satu setelan:</p>
<pre class="py"><code>products = (spark.read
    .option("multiLine", "true")
    .json("Files/products/products.json")
    .select("product_id", "name", "price"))</code></pre>
<p><code>multiLine</code> bernilai true berarti “satu catatan boleh melintasi beberapa baris”. Baris terakhir cuma merapikan urutan kolom. Hasilnya:</p>
<div class="tw"><table class="t"><thead><tr><th>product_id</th><th>name</th><th>price</th></tr></thead><tbody>
<tr><td>K01</td><td>Kopi Gayo</td><td>85000</td></tr>
<tr><td>K02</td><td>Teh Melati</td><td>30000</td></tr>
</tbody></table></div>
<p>Untuk JSON kamu tidak perlu <code>header</code>, karena nama kolomnya ada di setiap catatan. Tipenya selalu ditebak dari isi berkas. Kalau mau pasti, <code>.schema(...)</code> tetap bisa dipakai seperti pada CSV.</p>
<h3>Parquet: tidak perlu ditanya apa-apa</h3>
<pre class="py"><code>orders_raw = spark.read.parquet("Files/orders_raw/")</code></pre>
<p>Berkas Parquet membawa schema-nya sendiri (<a href="#fabric-00">Bab 1</a>). Nama kolom dan tipenya langsung benar, tanpa <code>header</code> dan tanpa tebakan. Bentuk panjangnya <code>spark.read.format("parquet").load(...)</code>.</p>
<h3>Tabel lakehouse: panggil namanya</h3>
<pre class="py"><code>orders = spark.read.table("orders")
paid = spark.sql("SELECT * FROM orders WHERE status = 'paid'")</code></pre>
<p>Baris pertama membaca tabel <code>orders</code> di default lakehouse. Baris kedua menjalankan Spark SQL dari dalam Python. Hasil keduanya sama-sama DataFrame, jadi boleh dicampur di satu notebook dan disambung dengan perintah apa pun di bab ini.</p>
<p>Kalau lakehouse-nya memakai lakehouse schema (<a href="#fabric-02">Bab 3</a>), nama tanpa awalan dicari di <code>dbo</code>. Untuk schema lain, sebutkan: <code>spark.read.table("sales.orders")</code>. Untuk tabel di workspace lain, nama lengkapnya empat bagian: workspace, lakehouse, schema, lalu tabel.</p>
<h3>Rangkuman cara membaca</h3>
<div class="tw"><table class="t"><thead><tr><th>Sumbernya</th><th>Cara membaca</th><th>Nama dan tipe kolom datang dari</th></tr></thead><tbody>
<tr><td>CSV</td><td><code>spark.read.format("csv")</code> ditambah <code>header</code> dan <code>schema</code></td><td>Kamu yang menulis, atau ditebak dengan <code>inferSchema</code></td></tr>
<tr><td>JSON, satu catatan per baris</td><td><code>spark.read.json(alamat)</code></td><td>Ditebak dari isinya, atau schema buatanmu</td></tr>
<tr><td>JSON, satu catatan beberapa baris</td><td>Tambahkan <code>.option("multiLine", "true")</code></td><td>Sama seperti di atas</td></tr>
<tr><td>Parquet</td><td><code>spark.read.parquet(alamat)</code></td><td>Tersimpan di dalam berkasnya</td></tr>
<tr><td>Tabel lakehouse</td><td><code>spark.read.table(nama)</code> atau <code>spark.sql(...)</code></td><td>Tersimpan di tabelnya</td></tr>
</tbody></table></div>
<aside class="tips"><p>Alamat pendek seperti <code>Files/...</code> hanya berlaku untuk default lakehouse. Untuk membaca dari lakehouse lain, pakai ABFS path lengkap yang diawali <code>abfss://</code>.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk di soal: “each object is written across several lines” berarti <code>multiLine</code>. Setelan <code>header</code> dan <code>inferSchema</code> itu urusan CSV, jadi sering dipasang sebagai pengecoh untuk JSON dan Parquet.</p></aside>`,
      ],
      cek: { q: `Dimas membaca berkas Parquet dan menambahkan <code>.option("header", "true")</code> “supaya aman”. Perlukah?`, opsi: [
        { t: "Perlu, supaya baris judulnya tidak ikut terbaca sebagai data.", kenapa: "Itu masalah CSV, yang nama kolomnya cuma tulisan di baris pertama. Di Parquet, nama kolom disimpan terpisah dari datanya." },
        { t: "Tidak perlu, nama dan tipe kolomnya sudah ada di dalam berkas.", benar: true, kenapa: "Betul. Parquet membawa schema-nya sendiri, jadi langsung terbaca benar." },
        { t: "Perlu, tapi harus ditemani inferSchema supaya tipe kolomnya ikut benar.", kenapa: "inferSchema dipakai untuk menebak tipe kolom CSV. Di Parquet tidak ada yang perlu ditebak." },
      ] },
      latihan: ["fabric-03-05"],
    },
    {
      title: "Dua syarat sekaligus, dan kurung yang tidak boleh lupa",
      topik: "select, filter, where, dan beberapa syarat sekaligus",
      cakup: ["2.9"],
      isi: [
        `<p>Bu Ratna ingin menelepon pelanggan yang belanjanya besar untuk berterima kasih. Syaratnya dua: pesanannya <b>sudah dibayar</b>, dan nilainya <b>di atas Rp100.000</b>. Tebak dulu siapa yang ditelepon:</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>customer_id</th><th>status</th><th>total_amount</th></tr></thead><tbody>
<tr><td>1001</td><td>C01</td><td>paid</td><td>170000</td></tr>
<tr><td>1002</td><td>C02</td><td>paid</td><td>30000</td></tr>
<tr><td>1003</td><td>C01</td><td>cancelled</td><td>45000</td></tr>
<tr><td>1004</td><td>C03</td><td>paid</td><td>255000</td></tr>
<tr><td>1005</td><td>C02</td><td>pending</td><td>85000</td></tr>
</tbody></table></div>
<pre class="py"><code>ditelepon = (orders
    .filter((F.col("status") == "paid") &amp; (F.col("total_amount") &gt; 100000))
    .select("order_id", "customer_id", "total_amount"))</code></pre>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>customer_id</th><th>total_amount</th></tr></thead><tbody>
<tr><td>1001</td><td>C01</td><td>170000</td></tr>
<tr><td>1004</td><td>C03</td><td>255000</td></tr>
</tbody></table></div>
<p>Pesanan 1002 sudah dibayar, tapi nilainya cuma 30.000. Pesanan 1005 belum dibayar. Jadi yang lolos dua. Setelah itu <code>select</code> mengambil tiga kolom saja.</p>
<p>Tanda yang menyambung dua syarat itu ada tiga:</p>
<ul>
<li><code>&amp;</code> berarti <b>dan</b>. Dua-duanya harus terpenuhi.</li>
<li><code>|</code> berarti <b>atau</b>. Salah satu cukup.</li>
<li><code>~</code> di depan syarat berarti <b>bukan</b>. Jawabannya dibalik.</li>
</ul>
<h3>Kurungnya jangan dihemat</h3>
<p>Setiap syarat dibungkus kurung sendiri, dan itu wajib. Python mengerjakan <code>&amp;</code> dan <code>|</code> <b>lebih dulu</b> daripada <code>==</code> dan <code>&gt;</code>. Tanpa kurung, ia mencoba menggabungkan <code>"paid" &amp; F.col("total_amount")</code> dulu, dan barisnya gagal. Kata <code>and</code> dan <code>or</code> juga tidak bisa dipakai untuk kolom.</p>
<h3>Kalau “dan” bertemu “atau”</h3>
<p>Permintaan berikutnya: pesanan yang dibayar atau batal, dan nilainya di atas 100.000. Letak kurung menentukan hasilnya. Supaya mudah dilihat, syaratnya kita singkat:</p>
<div class="tw"><table class="t"><thead><tr><th>Susunan</th><th>Dibaca</th><th>Yang lolos</th></tr></thead><tbody>
<tr><td><code>((paid) | (cancelled)) &amp; (total &gt; 100000)</code></td><td>Dibayar atau batal, dan dua-duanya harus di atas 100.000.</td><td>1001, 1004</td></tr>
<tr><td><code>(paid) | ((cancelled) &amp; (total &gt; 100000))</code></td><td>Semua yang dibayar, ditambah yang batal di atas 100.000.</td><td>1001, 1002, 1004</td></tr>
</tbody></table></div>
<p>Di susunan kedua, pesanan 1002 yang cuma 30.000 ikut lolos. Kalau kamu lupa kurung luarnya, Python mendahulukan <code>&amp;</code>, jadi yang terjadi adalah susunan kedua. Tidak ada error, cuma hasilnya salah.</p>
<h3>where, dan gaya kurung siku</h3>
<p><code>where</code> itu nama lain <code>filter</code>. Hasilnya sama persis. Modul belajar resmi Microsoft banyak memakai gaya seperti ini:</p>
<pre class="py"><code>daftar = (orders
    .select("order_id", "status", "total_amount")
    .where((orders["status"] == "paid") | (orders["status"] == "cancelled")))</code></pre>
<p>Dibaca: ambil tiga kolom, lalu saring baris yang statusnya paid <b>atau</b> cancelled. Yang keluar 1001, 1002, 1003, dan 1004. Pesanan 1005 masih pending, jadi tidak ikut.</p>
<h3>Cara lain menulis syarat</h3>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Kode</th></tr></thead><tbody>
<tr><td>Salah satu dari daftar</td><td><code>F.col("status").isin("paid", "pending")</code></td></tr>
<tr><td>Kebalikannya: bukan salah satu dari daftar</td><td><code>~F.col("status").isin("paid", "pending")</code></td></tr>
<tr><td>Tidak sama dengan</td><td><code>F.col("status") != "cancelled"</code></td></tr>
<tr><td>Di antara dua nilai, kedua ujungnya ikut</td><td><code>F.col("total_amount").between(30000, 100000)</code></td></tr>
<tr><td>Teks yang berawalan atau memuat sesuatu</td><td><code>F.col("courier").startswith("Kurir")</code>, <code>F.col("courier").contains("Dua")</code></td></tr>
<tr><td>Syarat ditulis seperti SQL</td><td><code>orders.filter("status = 'paid' AND total_amount &gt; 100000")</code></td></tr>
</tbody></table></div>
<p>Di baris terakhir, seluruh syaratnya satu teks SQL. Karena itu aturan SQL yang berlaku: satu <code>=</code>, kata <code>AND</code>, dan kutip tunggal di dalamnya.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Saat melengkapi kode, periksa dua hal lebih dulu: pembandingnya <code>==</code>, dan tiap syarat punya kurung sendiri. Pilihan yang menyambung dua kolom dengan <code>and</code> atau <code>or</code> bisa langsung kamu coret.</p></aside>`,
      ],
      cek: { q: `Pesanan mana yang lolos dari <code>orders.filter((F.col("status") == "paid") | (F.col("total_amount") &gt; 50000))</code>?`, opsi: [
        { t: "Cuma 1001 dan 1004", kenapa: "Itu hasilnya kalau tandanya &amp;, karena dua syarat harus terpenuhi. Di sini tandanya |, jadi salah satu sudah cukup." },
        { t: "1001, 1002, dan 1004", kenapa: "Itu baru syarat pertama. Pesanan 1005 belum dibayar, tapi nilainya 85.000, jadi lolos lewat syarat kedua." },
        { t: "1001, 1002, 1004, dan 1005", benar: true, kenapa: "Betul. Tiga pesanan lolos karena sudah dibayar, dan 1005 lolos karena nilainya di atas 50.000. Cuma 1003 yang gagal di dua-duanya." },
        { t: "Kelima-limanya: 1001, 1002, 1003, 1004, dan 1005", kenapa: "Hampir. Tapi pesanan 1003 statusnya cancelled dan nilainya cuma 45.000, jadi dua syaratnya gagal." },
      ] },
      latihan: ["fabric-03-06"],
    },
    {
      title: "Diurutkan dari yang terbesar, kok 30000 di atas 255000?",
      topik: "withColumn, cast, withColumnRenamed, drop, lit, dan selectExpr",
      cakup: ["2.9"],
      isi: [
        `<p>Dimas mengurutkan ekspor pesanan dari nilai terbesar. Paling atas muncul 30000, lalu 255000, lalu 170000. Ia mengira Spark salah hitung.</p>
<p>Ini ekspornya, <code>orders_export</code>. Berkas ini dibaca dari CSV tanpa schema, jadi keempat kolomnya masih teks:</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>tgl</th><th>total_amount</th><th>catatan</th></tr></thead><tbody>
<tr><td>1001</td><td>2026-11-02</td><td>170000</td><td>bungkus kado</td></tr>
<tr><td>1002</td><td>2026-11-02</td><td>30000</td><td>-</td></tr>
<tr><td>1004</td><td>2026-11-03</td><td>255000</td><td>titip satpam</td></tr>
</tbody></table></div>
<p>Teks dibandingkan huruf demi huruf dari kiri, seperti urutan kata di kamus. Huruf pertama 30000 adalah 3, sedangkan huruf pertama 255000 adalah 2. Tiga menang dari dua, jadi 30000 naik ke atas. Yang harus dibereskan bukan urutannya, tapi tipe kolomnya.</p>
<h3>Merapikan kolom satu per satu</h3>
<pre class="py"><code>rapi = (orders_export
    .withColumn("total_amount", F.col("total_amount").cast("bigint"))
    .withColumn("tgl", F.col("tgl").cast("date"))
    .withColumn("is_big", F.col("total_amount") &gt; 100000)
    .withColumnRenamed("tgl", "order_date")
    .drop("catatan"))</code></pre>
<ul>
<li><code>withColumn("nama", isi)</code> mengisi satu kolom. Kalau nama itu sudah ada, isinya <b>diganti</b>. Kalau belum ada, kolomnya <b>ditambahkan</b> di ujung kanan. Dua baris pertama mengganti, baris ketiga menambah.</li>
<li><code>.cast("bigint")</code> mengubah tipe kolom, di sini dari teks menjadi angka bulat. <code>.cast("date")</code> mengubahnya menjadi tanggal.</li>
<li><code>F.col("total_amount") &gt; 100000</code> dijawab true atau false untuk tiap baris, dan jawaban itulah isi kolom <code>is_big</code>.</li>
<li><code>withColumnRenamed("tgl", "order_date")</code> mengganti nama. Nama lama ditulis dulu, baru nama baru.</li>
<li><code>drop("catatan")</code> membuang kolom itu.</li>
</ul>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>order_date</th><th>total_amount</th><th>is_big</th></tr></thead><tbody>
<tr><td>1001</td><td>2026-11-02</td><td>170000</td><td>true</td></tr>
<tr><td>1002</td><td>2026-11-02</td><td>30000</td><td>false</td></tr>
<tr><td>1004</td><td>2026-11-03</td><td>255000</td><td>true</td></tr>
</tbody></table></div>
<p>Kalau sekarang diurutkan dari yang terbesar, hasilnya benar: 255000, 170000, 30000. Kolom <code>order_id</code> masih teks, soalnya tidak ada yang menyuruh mengubahnya.</p>
<h3>Tipe yang sering dipakai</h3>
<div class="tw"><table class="t"><thead><tr><th>Tipe</th><th>Isinya</th><th>Kapan dipakai</th></tr></thead><tbody>
<tr><td><code>string</code></td><td>Teks.</td><td>Nama, alamat, dan ID yang mengandung huruf.</td></tr>
<tr><td><code>int</code></td><td>Angka bulat sampai sekitar 2,1 miliar.</td><td>Jumlah barang atau umur. Total rupiah gampang melewati batas ini.</td></tr>
<tr><td><code>bigint</code></td><td>Angka bulat yang jauh lebih besar. Nama lainnya long.</td><td>ID angka dan nilai rupiah bulat.</td></tr>
<tr><td><code>decimal(18,2)</code></td><td>Angka pasti sampai 18 digit, 2 di antaranya di belakang koma.</td><td>Uang yang punya sen.</td></tr>
<tr><td><code>double</code></td><td>Angka berkoma yang nilainya perkiraan.</td><td>Rata-rata dan persentase. Jangan untuk uang yang harus pas.</td></tr>
<tr><td><code>date</code>, <code>timestamp</code></td><td>Tanggal saja, dan tanggal dengan jam.</td><td>Tanggal pesanan, dan waktu kejadian.</td></tr>
<tr><td><code>boolean</code></td><td>true atau false.</td><td>Tanda ya atau tidak.</td></tr>
</tbody></table></div>
<h3>Kalau isinya tidak bisa diubah</h3>
<p>Misalnya ada <code>total_amount</code> yang berisi tulisan “gratis”. Di Fabric, <code>cast("bigint")</code> menghasilkan <b>NULL untuk baris itu, tanpa error</b>. Jadi sehabis mengubah tipe, lihat lagi isinya. Kalau mendadak banyak yang kosong, berarti ada tulisan yang tidak terbaca.</p>
<p>Perilaku itu datang dari setelan <code>spark.sql.ansi.enabled</code>, yang di Fabric bawaannya false. Di Apache Spark 4 yang dipasang sendiri bawaannya true, dan prosesnya berhenti dengan error. Kalau kamu mau pasti dapat NULL di mana pun, Spark SQL punya <code>TRY_CAST(total_amount AS BIGINT)</code>.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Titik ribuan ala Indonesia bikin salah baca. Bagi Spark, titik adalah tanda desimal. Dengan setelan bawaan Fabric, “30.000” berubah menjadi 30 tanpa peringatan, sedangkan “1.250.000”, yang titiknya dua, menjadi NULL. Kalau <code>spark.sql.ansi.enabled</code> menyala, dua-duanya menghentikan proses dengan error. Buang titiknya sebelum mengubah tipe: <code>F.regexp_replace("total_amount", "[.]", "")</code>, artinya “ganti setiap titik dengan kosong”.</p></aside>
<h3>lit, alias, dan selectExpr</h3>
<p><code>withColumn</code> meminta sebuah kolom sebagai isinya, jadi tulisan atau angka biasa harus dibungkus <code>F.lit</code>. Contohnya <code>.withColumn("sumber", F.lit("ekspor"))</code>, yang mengisi kata ekspor di semua baris.</p>
<p>Kalau kamu lebih nyaman dengan SQL, seluruh pekerjaan tadi bisa ditulis dengan <code>selectExpr</code>. Setiap teks di dalamnya adalah satu kolom, persis seperti yang kamu tulis setelah kata SELECT:</p>
<pre class="py"><code>rapi = orders_export.selectExpr(
    "order_id",
    "CAST(tgl AS DATE) AS order_date",
    "CAST(total_amount AS BIGINT) AS total_amount",
    "CAST(total_amount AS BIGINT) &gt; 100000 AS is_big")</code></pre>
<p>Hasilnya sama dengan tabel tadi. Di <code>select</code> biasa, tugas <code>AS</code> dikerjakan <code>.alias("nama_baru")</code>.</p>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pakai</th></tr></thead><tbody>
<tr><td>Mengubah atau menambah satu dua kolom, sisanya dibiarkan</td><td><code>withColumn</code></td></tr>
<tr><td>Menentukan persis kolom yang keluar dan urutannya</td><td><code>select</code> atau <code>selectExpr</code></td></tr>
<tr><td>Sudah punya potongan SQL-nya</td><td><code>selectExpr</code></td></tr>
<tr><td>Ganti nama saja</td><td><code>withColumnRenamed</code></td></tr>
<tr><td>Membuang kolom</td><td><code>drop("a", "b")</code></td></tr>
</tbody></table></div>
<aside class="jebak"><p><b>Yang sering salah.</b> Salah ketik nama kolom di <code>withColumnRenamed</code> atau <code>drop</code> tidak menimbulkan error. Spark diam saja dan tabelnya tetap seperti semula. Periksa lagi dengan <code>printSchema()</code>.</p></aside>`,
      ],
      cek: { q: `<code>orders</code> punya lima kolom. Kamu menjalankan <code>orders.withColumn("total_amount", F.col("total_amount") / 1000)</code>. Seperti apa DataFrame hasilnya?`, opsi: [
        { t: "Lima kolom, dan isi total_amount sudah dibagi seribu.", benar: true, kenapa: "Betul. Nama total_amount sudah ada, jadi withColumn mengganti isinya. orders sendiri tidak berubah." },
        { t: "Enam kolom, karena hasil baginya ditambahkan di ujung kanan.", kenapa: "Kolom baru cuma ditambahkan kalau namanya belum ada. Di sini namanya sama persis dengan kolom yang sudah ada." },
        { t: "Tidak ada hasil, karena nama total_amount sudah terpakai di orders.", kenapa: "Nama yang sudah ada tidak dianggap bentrok. withColumn memang bisa dipakai untuk mengganti isi kolom lama." },
      ] },
      latihan: ["fabric-03-08"],
    },
    {
      title: "Sel ini selesai sekejap, sel berikutnya dua menit",
      topik: "Lazy evaluation, transformation, dan action",
      cakup: ["2.9"],
      isi: [
        `<p>Kamu membaca satu folder berisi 40 juta baris kiriman, menyaringnya, lalu mengambil dua kolom. Sel itu selesai dalam setengah detik. Kamu kagum. Sel berikutnya cuma satu kata, <code>count()</code>, dan jalannya dua menit.</p>
<pre class="py"><code># sel 1: setengah detik
shipments = (spark.read.format("csv")
             .option("header", "true")
             .schema(shipment_schema)
             .load("Files/shipments/"))
terkirim = shipments.filter(F.col("status") == "DELIVERED")
ringkas = terkirim.select("order_id", "courier")</code></pre>
<pre class="py"><code># sel 2: dua menit
ringkas.count()</code></pre>
<p>Apa menghitung baris memang selambat itu? Bukan. Sel pertama ternyata belum mengolah satu baris pun. Spark cuma mencatat rencananya: baca folder ini, saring, ambil dua kolom. Seperti pelayan yang menulis semua pesanan di kertas sebelum menyerahkannya ke dapur.</p>
<p>Di sel kedua kamu meminta sebuah angka. Angka tidak bisa keluar dari rencana, jadi saat itulah Spark benar-benar membaca, menyaring, mengambil kolom, dan menghitung. Dua menit tadi adalah waktu untuk <b>semuanya</b>.</p>
<p>Kebiasaan menunda kerja sampai hasilnya ditagih ini namanya <dfn>lazy evaluation</dfn>. Perintah yang cuma menambah catatan disebut <dfn>transformation</dfn>. Perintah yang menagih hasil disebut <dfn>action</dfn>.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Transformation</th><th>Action</th></tr></thead><tbody>
<tr><td>Yang terjadi</td><td>Rencananya bertambah satu langkah. Data belum diolah.</td><td>Seluruh rencana dijalankan sampai hasilnya keluar.</td></tr>
<tr><td>Hasilnya</td><td>DataFrame lagi.</td><td>Angka, daftar, tampilan di layar, atau data yang tersimpan.</td></tr>
<tr><td>Contoh</td><td><code>select</code>, <code>filter</code>, <code>where</code>, <code>withColumn</code>, <code>withColumnRenamed</code>, <code>drop</code>, <code>orderBy</code></td><td><code>show()</code>, <code>display()</code>, <code>count()</code>, <code>collect()</code>, <code>take(5)</code>, dan menyimpan hasil ke tabel atau berkas</td></tr>
</tbody></table></div>
<p>Cara cepat membedakannya: tanyakan “yang keluar DataFrame lagi atau bukan?” Kalau DataFrame, biasanya masih rencana.</p>
<h3>Coba tebak baris mana yang bikin Spark bekerja</h3>
<pre class="py"><code>a = spark.read.parquet("Files/orders_raw/")
b = a.filter(F.col("status") == "paid")
c = b.withColumn("ongkir", F.lit(10000))
jumlah = c.count()
c.show(3)</code></pre>
<details><summary>Lihat jawabannya</summary><p>Baris keempat dan kelima. Tiga baris pertama cuma menyusun rencana. Baris keempat menjalankannya dan <code>jumlah</code> berisi 3, karena ada tiga pesanan yang dibayar. Baris kelima menjalankan rencana yang sama <b>sekali lagi</b> untuk menampilkan barisnya.</p></details>
<h3>Kenapa dibuat begitu</h3>
<p>Karena Spark melihat seluruh rencana sebelum mulai, ia bisa menyusun cara yang lebih hemat. Hasil antaranya juga tidak perlu dikirim ke mana-mana. Yang kembali ke notebook cuma jawaban akhirnya.</p>
<p>Ada beberapa akibat yang perlu kamu tahu:</p>
<ul>
<li><b>Lamanya sebuah sel bisa menipu.</b> Sel yang berisi satu <code>count()</code> menanggung semua pekerjaan dari sel-sel sebelumnya.</li>
<li><b>Masalah pada isi data muncul belakangan.</b> Baris CSV yang rusak dengan mode FAILFAST baru menghentikan proses saat ada action, bukan saat baris <code>spark.read</code> dijalankan.</li>
<li><b>Dua action berarti dua kali kerja.</b> Kalau hasil antaranya mau dipakai berkali-kali, simpan dulu sebagai tabel, lalu baca tabel itu.</li>
<li><b>inferSchema tidak bisa menunggu.</b> Untuk menebak tipe, Spark harus membaca data CSV-nya saat itu juga. Jadi <code>spark.read</code> dengan setelan ini bisa makan waktu walaupun belum ada action.</li>
</ul>
<h3>collect() untuk hasil yang kecil saja</h3>
<p><code>collect()</code> membawa <b>semua baris</b> dari para executor ke driver (<a href="#fabric-02">Bab 3</a>). Untuk lima pesanan tidak ada masalahnya. Untuk 40 juta baris, memori driver bisa habis dan sesinya mati. <code>toPandas()</code> juga begitu, karena ia memindahkan semuanya ke driver dalam bentuk tabel pandas, alat olah tabel milik Python.</p>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pakai</th></tr></thead><tbody>
<tr><td>Mengintip beberapa baris</td><td><code>df.show(5)</code> atau <code>display(df)</code></td></tr>
<tr><td>Mengambil beberapa baris untuk dipakai di Python</td><td><code>df.take(5)</code></td></tr>
<tr><td>Tahu jumlah barisnya</td><td><code>df.count()</code></td></tr>
<tr><td>Mengambil semua baris, dan yakin hasilnya kecil</td><td><code>df.collect()</code> atau <code>df.toPandas()</code></td></tr>
<tr><td>Menyimpan hasil yang besar</td><td>Tulis ke tabel. Datanya langsung dari executor ke OneLake, tidak lewat driver.</td></tr>
</tbody></table></div>
<aside class="soal"><p><b>Di soal ujian.</b> Kalau soalnya bertanya “which statement causes Spark to process the data”, coret semua baris yang hasilnya DataFrame lagi. Yang tersisa biasanya <code>show</code>, <code>count</code>, <code>collect</code>, atau perintah menyimpan.</p></aside>`,
      ],
      cek: { q: `Sel berisi <code>spark.read</code> dengan schema, <code>filter</code>, dan <code>withColumn</code> selesai dalam 0,4 detik untuk folder berisi 40 juta baris. Dimas bilang, “Hebat, datanya sudah selesai diolah.” Benarkah?`, opsi: [
        { t: "Benar, karena selnya selesai tanpa error dan DataFrame-nya sudah punya nama.", kenapa: "Nama itu menunjuk ke rencana, bukan ke data yang sudah jadi. Sel yang selesai tanpa error cuma berarti rencananya sah." },
        { t: "Belum. Yang jadi baru rencananya, dan datanya diolah saat ada action.", benar: true, kenapa: "Betul. Ketiganya cuma menyusun rencana. Coba jalankan count(), barulah kelihatan waktu yang sebenarnya." },
        { t: "Sebagian. Berkasnya sudah dibaca semua, tinggal filter dan withColumn yang belum dikerjakan.", kenapa: "Membaca berkas juga ditunda. Karena schema-nya sudah ditulis, Spark tidak perlu membuka datanya untuk menebak tipe." },
      ] },
      latihan: ["fabric-03-10"],
    },
    {
      title: "Empat baris untuk dua kiriman. Buang yang mana?",
      topik: "orderBy, limit, distinct, dan dropDuplicates",
      cakup: ["2.9","2.12"],
      isi: [
        `<p>Koneksi ke kurir sempat putus, jadi berkasnya dikirim ulang. Sekarang <code>shipments_raw</code> berisi empat baris, padahal kirimannya cuma dua.</p>
<div class="tw"><table class="t"><thead><tr><th>shipment_id</th><th>status</th><th>event_time</th></tr></thead><tbody>
<tr><td>S-9001</td><td>IN_TRANSIT</td><td>2026-11-03 09:10:00</td></tr>
<tr><td>S-9001</td><td>DELIVERED</td><td>2026-11-04 14:02:11</td></tr>
<tr><td>S-9002</td><td>IN_TRANSIT</td><td>2026-11-04 14:05:40</td></tr>
<tr><td>S-9002</td><td>IN_TRANSIT</td><td>2026-11-04 14:05:40</td></tr>
</tbody></table></div>
<p>Kalau baris yang sama persis dibuang, sisanya berapa? Hitung dulu sebelum membaca lanjutannya.</p>
<pre class="py"><code>shipments_raw.distinct()</code></pre>
<p>Sisanya <b>tiga</b>. Dua baris S-9002 sama persis sampai ke detiknya, jadi tinggal satu. Dua baris S-9001 berbeda status dan jamnya, jadi dua-duanya bertahan. <code>distinct()</code> membandingkan <b>semua kolom</b>.</p>
<h3>Unik menurut kolom tertentu</h3>
<pre class="py"><code>shipments_raw.dropDuplicates(["shipment_id"])</code></pre>
<p>Kurung siku berisi daftar kolom yang dibandingkan. Sekarang sisanya <b>dua</b> baris, satu untuk tiap nomor kiriman. Tapi untuk S-9001, yang bertahan baris IN_TRANSIT atau DELIVERED?</p>
<p>Tidak ada yang bisa menjamin. Spark menyisakan satu baris per nilai, dan dokumentasinya tidak menjanjikan baris yang mana. Mengurutkan datanya dulu juga tidak membuatnya jadi janji. Jadi <code>dropDuplicates</code> dengan daftar kolom aman kalau isi baris yang dobel memang sama, dan berbahaya kalau kamu butuh yang terbaru.</p>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pakai</th></tr></thead><tbody>
<tr><td>Membuang baris yang sama persis di semua kolom</td><td><code>distinct()</code>, atau <code>dropDuplicates()</code> tanpa isi. Hasilnya sama.</td></tr>
<tr><td>Satu baris per kunci, dan isinya pasti sama</td><td><code>dropDuplicates(["shipment_id"])</code></td></tr>
<tr><td>Satu baris per kunci, dan harus yang terbaru</td><td>Beri nomor urut per kunci mulai dari yang terbaru, lalu ambil nomor satu. Kodenya ada di bagian peringkat di bab ini.</td></tr>
<tr><td>Cuma ingin tahu kunci mana yang dobel</td><td>Hitung barisnya per kunci, lalu ambil yang lebih dari satu, seperti kueri <code>HAVING COUNT(*) &gt; 1</code> di <a href="#fabric-00">Bab 1</a>.</td></tr>
</tbody></table></div>
<p><code>drop_duplicates</code> dengan garis bawah itu perintah yang sama, cuma beda ejaan.</p>
<h3>Mengurutkan dan mengambil beberapa baris</h3>
<p>Dimas ingin dua kabar terakhir dari kurir:</p>
<pre class="py"><code>kabar_terakhir = (shipments_raw
    .distinct()
    .orderBy(F.col("event_time").desc())
    .limit(2))</code></pre>
<p>Baris kedua membuang yang dobel. Baris ketiga mengurutkan dari waktu terbaru, karena <code>desc()</code> berarti dari besar ke kecil. Baris keempat mengambil dua baris teratas:</p>
<div class="tw"><table class="t"><thead><tr><th>shipment_id</th><th>status</th><th>event_time</th></tr></thead><tbody>
<tr><td>S-9002</td><td>IN_TRANSIT</td><td>2026-11-04 14:05:40</td></tr>
<tr><td>S-9001</td><td>DELIVERED</td><td>2026-11-04 14:02:11</td></tr>
</tbody></table></div>
<p>Coba bayangkan kalau <code>distinct()</code> dilupakan. Dua baris teratasnya sama-sama S-9002, dan kabar S-9001 tidak muncul.</p>
<p>Aturan mengurutkan yang perlu kamu pegang:</p>
<ul>
<li>Bawaannya dari kecil ke besar. Untuk sebaliknya, pakai <code>.desc()</code> atau <code>orderBy("event_time", ascending=False)</code>.</li>
<li>Boleh lebih dari satu kolom: <code>.orderBy("shipment_id", F.col("event_time").desc())</code>. Kolom kedua cuma dipakai kalau kolom pertamanya sama. Untuk tiga baris unik tadi, urutannya jadi S-9001 DELIVERED, S-9001 IN_TRANSIT, lalu S-9002.</li>
<li>Nilai kosong ditaruh paling atas saat urut naik, dan paling bawah saat urut turun. Kalau mau lain, sebutkan: <code>F.col("event_time").asc_nulls_last()</code> atau <code>F.col("event_time").desc_nulls_first()</code>. Di SQL tulisannya <code>ORDER BY event_time ASC NULLS LAST</code>.</li>
<li><code>limit(2)</code> tanpa <code>orderBy</code> mengambil dua baris mana saja. Datanya dikerjakan banyak executor, jadi barisnya bisa berbeda di lain waktu.</li>
<li><code>sort</code> itu nama lain <code>orderBy</code>.</li>
</ul>
<aside class="soal"><p><b>Di soal ujian.</b> Baca kebutuhannya kata demi kata. “Remove rows that are identical in all columns” berarti <code>distinct</code>. “Keep only the latest row for each …” tidak bisa dijawab dengan <code>dropDuplicates</code>, walaupun didahului <code>orderBy</code>.</p></aside>`,
      ],
      cek: { q: `Kamu butuh satu baris per kiriman, dan harus status yang terakhir. Dimas mengusulkan <code>shipments_raw.orderBy(F.col("event_time").desc()).dropDuplicates(["shipment_id"])</code>. Cukupkah?`, opsi: [
        { t: "Cukup, karena baris terbaru sudah berada paling atas sebelum yang dobel dibuang.", kenapa: "Ini jebakan yang paling sering. Urutan tadi tidak dijanjikan bertahan saat Spark memilih baris yang disisakan." },
        { t: "Tidak cukup, karena dropDuplicates hanya bisa membuang baris yang sama persis di semua kolom.", kenapa: "Itu sifat distinct. Dengan daftar kolom, dropDuplicates memang bisa menyisakan satu baris per shipment_id. Masalahnya ada di baris mana yang disisakan." },
        { t: "Tidak cukup, karena tidak ada jaminan baris mana yang disisakan dropDuplicates.", benar: true, kenapa: "Betul. Hasilnya bisa saja terlihat benar hari ini dan salah besok. Untuk yang terbaru, beri nomor urut dulu lalu ambil nomor satu." },
      ] },
      latihan: ["fabric-03-12"],
    },
    {
      title: "Budi hilang dari daftar pelanggan luar Bandung",
      topik: "NULL, isNull, dropna, dan fillna",
      cakup: ["2.12","2.9"],
      isi: [
        `<p>Dimas mencari pelanggan yang tinggal di luar Bandung. Syaratnya <code>F.col("city") != "Bandung"</code>. Yang keluar cuma Citra. Budi, yang jelas bukan orang Bandung, tidak ada.</p>
<p>Ini tabelnya, <code>customers_raw</code>. Tulisan NULL berarti nilainya tidak ada (ingat <i>missing value</i> di <a href="#fabric-00">Bab 1</a>). Baris terakhir kosong semua karena ada baris kosong di berkas ekspornya.</p>
<div class="tw"><table class="t"><thead><tr><th>customer_id</th><th>name</th><th>city</th><th>email</th><th>points</th></tr></thead><tbody>
<tr><td>C01</td><td>Andi</td><td>Bandung</td><td>andi@example.com</td><td>120</td></tr>
<tr><td>C02</td><td>Budi</td><td>NULL</td><td>budi@example.com</td><td>NULL</td></tr>
<tr><td>C03</td><td>Citra</td><td>Medan</td><td>NULL</td><td>80</td></tr>
<tr><td>NULL</td><td>NULL</td><td>NULL</td><td>NULL</td><td>NULL</td></tr>
</tbody></table></div>
<p>Kota Budi tidak diketahui. Jadi kalau ditanya “apakah kotanya berbeda dari Bandung?”, Spark tidak menjawab ya. Ia menjawab <b>tidak tahu</b>. Sementara <code>filter</code> cuma meloloskan baris yang jawabannya persis ya. Budi pun tersaring keluar tanpa peringatan.</p>
<p>Setiap perbandingan dengan NULL berakhir begitu, termasuk <code>F.col("city") == None</code>. (<code>None</code> itu cara Python menulis kosong.) Untuk menanyakan kosong atau tidak, ada perintah khususnya: <dfn>isNull</dfn>, dan kebalikannya <code>isNotNull</code>.</p>
<pre class="py"><code>luar_bandung = customers_raw.filter(
    (F.col("city") != "Bandung") | F.col("city").isNull())</code></pre>
<p>Dibaca: kotanya bukan Bandung, <b>atau</b> kotanya kosong. Sekarang Budi dan Citra keluar. Baris yang kosong semua ikut lolos juga, jadi baris itu harus dibuang dulu.</p>
<h3>Membuang baris: dropna</h3>
<p>Coba isi sendiri kolom terakhirnya sebelum melihat jawabannya. Siapa yang tersisa?</p>
<div class="tw"><table class="t"><thead><tr><th>Perintah</th><th>Yang dibuang</th><th>Yang tersisa</th></tr></thead><tbody>
<tr><td><code>dropna()</code></td><td>Baris yang punya kolom kosong, walaupun cuma satu. Ini bawaannya, <code>how="any"</code>.</td><td>C01</td></tr>
<tr><td><code>dropna(how="all")</code></td><td>Baris yang semua kolomnya kosong.</td><td>C01, C02, C03</td></tr>
<tr><td><code>dropna(subset=["customer_id"])</code></td><td>Baris yang <code>customer_id</code>-nya kosong. Kolom lain tidak dilihat.</td><td>C01, C02, C03</td></tr>
<tr><td><code>dropna(thresh=4)</code></td><td>Baris yang kolom terisinya kurang dari 4.</td><td>C01, C03</td></tr>
</tbody></table></div>
<p>Baris terakhir perlu dihitung pelan-pelan. Andi punya 5 kolom terisi, Citra 4, Budi cuma 3. <code>thresh=4</code> artinya “sisakan yang terisi paling sedikit 4”. Kalau <code>thresh</code> ditulis, <code>how</code> tidak dipakai lagi.</p>
<p>Perhatikan bahayanya <code>dropna()</code> tanpa isi: dua dari tiga pelanggan sungguhan ikut hilang.</p>
<h3>Mengisi yang kosong: fillna</h3>
<pre class="py"><code>customers_isi = (customers_raw
    .dropna(subset=["customer_id"])
    .fillna({"city": "Belum diisi", "points": 0}))</code></pre>
<p>Kurung kurawal berisi pasangan “nama kolom: isi penggantinya”. Kolom <code>email</code> tidak disebut, jadi tetap kosong:</p>
<div class="tw"><table class="t"><thead><tr><th>customer_id</th><th>name</th><th>city</th><th>email</th><th>points</th></tr></thead><tbody>
<tr><td>C01</td><td>Andi</td><td>Bandung</td><td>andi@example.com</td><td>120</td></tr>
<tr><td>C02</td><td>Budi</td><td>Belum diisi</td><td>budi@example.com</td><td>0</td></tr>
<tr><td>C03</td><td>Citra</td><td>Medan</td><td>NULL</td><td>80</td></tr>
</tbody></table></div>
<ul>
<li><code>fillna(0)</code> mengisi angka 0 ke <b>kolom angka saja</b>. <code>fillna("-")</code> mengisi ke <b>kolom teks saja</b>. Kolom yang tipenya tidak cocok dilewati tanpa peringatan.</li>
<li><code>fillna(0, subset=["points"])</code> membatasi ke kolom yang disebut.</li>
<li><code>df.na.fill(...)</code> dan <code>df.na.drop(...)</code> adalah perintah yang sama dengan <code>fillna</code> dan <code>dropna</code>. Dua ejaan ini sama-sama sering muncul.</li>
</ul>
<h3>Buang, isi, atau biarkan?</h3>
<p>Bu Ratna bertanya rata-rata poin pelanggan. Dari Andi dan Citra, (120 + 80) / 2 = <b>100</b>. Kalau poin Budi diisi 0 dulu, rata-ratanya jadi (120 + 0 + 80) / 3 = <b>66,67</b>. Mengisi 0 mengubah jawaban, jadi lakukan cuma kalau kosong memang berarti nol.</p>
<div class="tw"><table class="t"><thead><tr><th>Keadaannya</th><th>Pilihannya</th></tr></thead><tbody>
<tr><td>Kolom kuncinya kosong, misalnya <code>customer_id</code></td><td>Buang barisnya, atau pisahkan ke tabel untuk diperiksa. Tanpa kunci, baris itu tidak bisa disambungkan ke data lain.</td></tr>
<tr><td>Kosong berarti “tidak ada”, misalnya pesanan tanpa potongan harga</td><td>Isi 0.</td></tr>
<tr><td>Kosong berarti “belum diketahui”, dan kolomnya tampil di laporan</td><td>Isi tulisan yang jelas, misalnya “Belum diisi”.</td></tr>
<tr><td>Angka yang akan dirata-rata</td><td>Biarkan NULL. Rata-rata dan jumlah melewati nilai kosong.</td></tr>
<tr><td>Baris yang kosong semua</td><td><code>dropna(how="all")</code></td></tr>
</tbody></table></div>`,
      ],
      cek: { q: `Kamu menjalankan <code>customers_raw.fillna(0)</code>. Apa yang terjadi pada kolom <code>city</code> milik Budi?`, opsi: [
        { t: "Berisi angka 0, karena fillna mengisi semua kolom yang kosong tanpa kecuali.", kenapa: "Wajar kalau mengira begitu. Tapi fillna melihat tipe: angka 0 cuma masuk ke kolom angka seperti points." },
        { t: "Tetap kosong, karena 0 itu angka sedangkan city kolom teks.", benar: true, kenapa: "Betul. Poin Budi jadi 0, tapi kotanya tetap NULL. Untuk kota, sebutkan penggantinya sendiri lewat pasangan nama dan nilai." },
        { t: "Prosesnya berhenti, karena angka tidak bisa dimasukkan ke kolom teks.", kenapa: "Tidak ada error. Kolom yang tipenya tidak cocok dilewati diam-diam, dan justru itu yang sering tidak disadari." },
      ] },
      latihan: ["fabric-03-13","fabric-03-14"],
    },
    {
      title: "Kurir minta satu kontak untuk setiap pelanggan",
      topik: "coalesce, when, otherwise, isnull, dan isnotnull",
      cakup: ["2.9","2.12"],
      isi: [
        `<p>Kurir meminta satu kontak per pelanggan. Aturan dari Bu Ratna: pakai nomor telepon. Kalau kosong, pakai email. Kalau dua-duanya kosong, tulis “belum ada”.</p>
<div class="tw"><table class="t"><thead><tr><th>customer_id</th><th>phone</th><th>email</th></tr></thead><tbody>
<tr><td>C01</td><td>NULL</td><td>andi@example.com</td></tr>
<tr><td>C02</td><td>0800-111</td><td>budi@example.com</td></tr>
<tr><td>C03</td><td>NULL</td><td>NULL</td></tr>
</tbody></table></div>
<p>Kamu bisa mengerjakannya dengan tangan: lihat dari kiri ke kanan, ambil yang pertama terisi. Ada fungsi yang bekerja persis begitu, namanya <dfn>coalesce</dfn>:</p>
<pre class="py"><code>kontak = contacts.select(
    "customer_id",
    F.coalesce(F.col("phone"), F.col("email"), F.lit("belum ada")).alias("contact"))</code></pre>
<div class="tw"><table class="t"><thead><tr><th>customer_id</th><th>contact</th></tr></thead><tbody>
<tr><td>C01</td><td>andi@example.com</td></tr>
<tr><td>C02</td><td>0800-111</td></tr>
<tr><td>C03</td><td>belum ada</td></tr>
</tbody></table></div>
<p>Budi punya telepon dan email, tapi yang diambil telepon karena ditulis lebih dulu. <code>F.lit("belum ada")</code> jadi cadangan terakhir. Kalau cadangan itu kamu taruh paling depan, semua orang jadi “belum ada”, karena ia tidak pernah kosong.</p>
<h3>Nilai yang tergantung syarat: when dan otherwise</h3>
<p>Permintaan kedua: beri label ukuran pada setiap pesanan. Rp200.000 ke atas itu besar, Rp50.000 ke atas sedang, sisanya kecil.</p>
<pre class="py"><code>orders_label = orders.withColumn("size",
    F.when(F.col("total_amount") &gt;= 200000, "besar")
     .when(F.col("total_amount") &gt;= 50000, "sedang")
     .otherwise("kecil"))</code></pre>
<p>Dibaca seperti deretan pertanyaan. Apakah 200.000 ke atas? Kalau ya, besar, dan selesai. Kalau tidak, apakah 50.000 ke atas? Kalau ya, sedang. Selain itu, kecil.</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>total_amount</th><th>size</th></tr></thead><tbody>
<tr><td>1001</td><td>170000</td><td>sedang</td></tr>
<tr><td>1002</td><td>30000</td><td>kecil</td></tr>
<tr><td>1003</td><td>45000</td><td>kecil</td></tr>
<tr><td>1004</td><td>255000</td><td>besar</td></tr>
<tr><td>1005</td><td>85000</td><td>sedang</td></tr>
</tbody></table></div>
<p>Dua hal yang sering dijadikan jebakan:</p>
<ul>
<li><b>Urutannya menentukan.</b> Syarat pertama yang cocok langsung menang. Kalau dua <code>when</code> tadi dibalik, pesanan 1004 mendapat label sedang, karena 255.000 memang juga di atas 50.000.</li>
<li><b>Tanpa otherwise, sisanya kosong.</b> Pesanan 1002 dan 1003 tidak cocok dengan syarat mana pun, jadi isinya NULL.</li>
</ul>
<p>Di Spark SQL, bentuknya sama dengan yang mungkin sudah kamu kenal:</p>
<pre class="sql"><code>SELECT order_id, total_amount,
       CASE WHEN total_amount &gt;= 200000 THEN 'besar'
            WHEN total_amount &gt;= 50000 THEN 'sedang'
            ELSE 'kecil' END AS size
FROM orders</code></pre>
<h3>Menandai mana yang kosong</h3>
<p>Kadang yang dibutuhkan bukan mengisi, tapi menandai. <code>F.isnull</code> dan <code>F.isnotnull</code> menjawab true atau false untuk tiap baris:</p>
<pre class="py"><code>contacts.select(
    "customer_id",
    F.isnull("phone").alias("phone_kosong"),
    F.isnotnull("email").alias("email_ada"))</code></pre>
<div class="tw"><table class="t"><thead><tr><th>customer_id</th><th>phone_kosong</th><th>email_ada</th></tr></thead><tbody>
<tr><td>C01</td><td>true</td><td>true</td></tr>
<tr><td>C02</td><td>false</td><td>true</td></tr>
<tr><td>C03</td><td>true</td><td>false</td></tr>
</tbody></table></div>
<p><code>F.isnull("phone")</code> dan <code>F.col("phone").isNull()</code> menjawab pertanyaan yang sama. Yang pertama fungsi dari kotak F, yang kedua perintah milik kolomnya. Perhatikan beda huruf besarnya.</p>
<h3>Hitungan yang ketularan kosong</h3>
<p>Pesanan 1001 bernilai 170.000 dengan potongan 20.000. Pesanan 1002 bernilai 30.000 dan kolom potongannya NULL. Berapa yang harus dibayar kalau kamu menulis <code>F.col("total_amount") - F.col("discount")</code>?</p>
<p>Untuk 1001 hasilnya 150.000. Untuk 1002 hasilnya <b>NULL</b>, bukan 30.000. Tambah, kurang, kali, dan bagi dengan nilai kosong selalu kosong. Obatnya mengisi dulu di tempat:</p>
<pre class="py"><code>F.col("total_amount") - F.coalesce(F.col("discount"), F.lit(0))</code></pre>
<p>Sekarang 1002 menjadi 30.000 seperti seharusnya.</p>
<h3>Pilih yang mana?</h3>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pakai</th></tr></thead><tbody>
<tr><td>Mengisi yang kosong dengan satu nilai tetap, di satu atau banyak kolom</td><td><code>fillna</code></td></tr>
<tr><td>Mengisi yang kosong dengan nilai dari <b>kolom lain</b></td><td><code>coalesce</code></td></tr>
<tr><td>Isinya tergantung syarat apa pun, bukan cuma soal kosong</td><td><code>when</code> dan <code>otherwise</code></td></tr>
<tr><td>Membuang barisnya</td><td><code>dropna</code>, atau <code>filter</code> dengan <code>isNotNull()</code></td></tr>
</tbody></table></div>`,
      ],
      cek: { q: `Kolom <code>phone</code> dan <code>email</code> milik Citra kosong. Apa hasil <code>F.coalesce(F.col("phone"), F.col("email"))</code> untuk Citra?`, opsi: [
        { t: "Teks kosong, karena coalesce selalu mengembalikan sebuah tulisan.", kenapa: "coalesce tidak membuat nilai baru. Ia cuma memilih dari yang kamu berikan, dan dua-duanya kosong." },
        { t: "Baris Citra dibuang, karena tidak ada satu pun nilai yang bisa dipilih.", kenapa: "Yang membuang baris itu dropna atau filter. coalesce mengisi kolom, jadi jumlah barisnya tidak berubah." },
        { t: "NULL, karena tidak ada nilai terisi dan tidak ada cadangan.", benar: true, kenapa: `Betul. Tambahkan F.lit("belum ada") sebagai pilihan terakhir kalau hasilnya tidak boleh kosong.` },
      ] },
      latihan: ["fabric-03-17"],
    },
    {
      title: "05/11/2026 itu 5 November atau 11 Mei?",
      topik: "to_date, to_timestamp, datediff, date_add, date_trunc, date_format, year, month",
      cakup: ["2.9"],
      isi: [
        `<p>Bu Ratna berjanji ke pelanggan bahwa kiriman tiba paling lambat dua hari setelah dikirim. Ia ingin tahu kiriman mana yang melanggar janji itu. Catatan dari kurir masih berupa teks:</p>
<div class="tw"><table class="t"><thead><tr><th>shipment_id</th><th>kirim</th><th>tiba</th></tr></thead><tbody>
<tr><td>S-9001</td><td>03/11/2026</td><td>04/11/2026 14:02</td></tr>
<tr><td>S-9003</td><td>05/11/2026</td><td>08/11/2026 10:15</td></tr>
</tbody></table></div>
<p>Kamu langsung membaca 05/11 sebagai 5 November. Spark tidak bisa menebak begitu. Bisa saja penulisnya memakai kebiasaan Amerika, yang menaruh bulan di depan. Jadi kamu harus memberi tahu susunannya.</p>
<h3>Langkah 1: teks menjadi tanggal</h3>
<pre class="py"><code>kiriman = (courier_dates
    .withColumn("kirim", F.to_date("kirim", "dd/MM/yyyy"))
    .withColumn("tiba", F.to_timestamp("tiba", "dd/MM/yyyy HH:mm")))</code></pre>
<p><code>to_date</code> menghasilkan tanggal saja. <code>to_timestamp</code> menghasilkan tanggal beserta jamnya. Teks kedua di dalam kurung adalah susunan tulisannya:</p>
<div class="tw"><table class="t"><thead><tr><th>Huruf</th><th>Artinya</th></tr></thead><tbody>
<tr><td><code>yyyy</code></td><td>Tahun empat angka.</td></tr>
<tr><td><code>MM</code></td><td>Bulan. Huruf besar.</td></tr>
<tr><td><code>dd</code></td><td>Tanggal.</td></tr>
<tr><td><code>HH</code></td><td>Jam 00 sampai 23. Kalau <code>hh</code> kecil, artinya jam 1 sampai 12.</td></tr>
<tr><td><code>mm</code></td><td>Menit. Huruf kecil.</td></tr>
<tr><td><code>ss</code></td><td>Detik.</td></tr>
</tbody></table></div>
<p>Kalau susunannya tidak ditulis, Spark mengharapkan bentuk <code>yyyy-MM-dd</code>.</p>
<h3>Langkah 2: hitung selisihnya</h3>
<pre class="py"><code>cek = (kiriman
    .withColumn("tgl_tiba", F.to_date("tiba"))
    .withColumn("lama_hari", F.datediff("tgl_tiba", "kirim"))
    .withColumn("batas", F.date_add("kirim", 2))
    .withColumn("terlambat", F.col("tgl_tiba") &gt; F.col("batas"))
    .select("shipment_id", "tgl_tiba", "lama_hari", "batas", "terlambat"))</code></pre>
<ul>
<li><code>F.to_date("tiba")</code> juga bisa dipakai untuk membuang jam dari sebuah timestamp.</li>
<li><code>F.datediff(akhir, awal)</code> menghitung jumlah hari di antara keduanya. Tanggal akhir ditulis <b>dulu</b>. Kalau terbalik, hasilnya minus.</li>
<li><code>F.date_add("kirim", 2)</code> maju dua hari. Untuk mundur, pakai angka minus: <code>F.date_add("kirim", -7)</code>.</li>
</ul>
<p>Hitung dulu dengan jari: S-9003 dikirim tanggal 5 dan tiba tanggal 8. Batasnya tanggal berapa?</p>
<div class="tw"><table class="t"><thead><tr><th>shipment_id</th><th>tgl_tiba</th><th>lama_hari</th><th>batas</th><th>terlambat</th></tr></thead><tbody>
<tr><td>S-9001</td><td>2026-11-04</td><td>1</td><td>2026-11-05</td><td>false</td></tr>
<tr><td>S-9003</td><td>2026-11-08</td><td>3</td><td>2026-11-07</td><td>true</td></tr>
</tbody></table></div>
<p>Yang perlu dimintai maaf cuma pemilik S-9003.</p>
<h3>Langkah 3: ambil atau bulatkan sebagian</h3>
<p>Untuk laporan per bulan, kamu butuh bulannya saja. Ada beberapa cara, dan hasilnya tidak sama. Ambil contoh kolom <code>tiba</code> berisi 2026-11-04 14:02:11:</p>
<div class="tw"><table class="t"><thead><tr><th>Kode</th><th>Hasil</th><th>Tipenya</th></tr></thead><tbody>
<tr><td><code>F.year("tiba")</code></td><td>2026</td><td>Angka</td></tr>
<tr><td><code>F.month("tiba")</code></td><td>11</td><td>Angka</td></tr>
<tr><td><code>F.date_trunc("month", "tiba")</code></td><td>2026-11-01 00:00:00</td><td>Timestamp</td></tr>
<tr><td><code>F.date_trunc("hour", "tiba")</code></td><td>2026-11-04 14:00:00</td><td>Timestamp</td></tr>
<tr><td><code>F.date_format("tiba", "yyyy-MM")</code></td><td>2026-11</td><td>Teks</td></tr>
<tr><td><code>F.date_format("tiba", "dd/MM/yyyy")</code></td><td>04/11/2026</td><td>Teks</td></tr>
</tbody></table></div>
<p><code>date_trunc</code> <b>membulatkan ke bawah</b> sampai awal bulan, hari, atau jam. <code>date_format</code> <b>menulis ulang</b> tanggal menjadi teks dengan susunan yang kamu mau. Perhatikan urutan bahannya: di <code>date_trunc</code> satuannya ditulis dulu, di <code>date_format</code> kolomnya yang dulu.</p>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pakai</th></tr></thead><tbody>
<tr><td>Mengelompokkan per bulan atau per jam, dan hasilnya masih dipakai sebagai waktu</td><td><code>date_trunc</code></td></tr>
<tr><td>Label untuk dibaca orang, misalnya “04/11/2026”</td><td><code>date_format</code></td></tr>
<tr><td>Kolom tahun atau bulan sebagai angka</td><td><code>year</code> dan <code>month</code></td></tr>
<tr><td>Mencatat kapan baris diproses</td><td><code>F.current_timestamp()</code>, atau <code>F.current_date()</code> kalau jamnya tidak perlu</td></tr>
</tbody></table></div>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengelompokkan dengan <code>month</code> saja. November 2025 dan November 2026 sama-sama bernilai 11, jadi tercampur jadi satu. Sertakan <code>year</code>, atau pakai <code>date_trunc("month", ...)</code>.</p></aside>
<h3>Kalau susunannya keliru</h3>
<p>Misalkan kamu menulis <code>"MM/dd/yyyy"</code> untuk catatan kurir tadi. Ada dua akibat, dan yang kedua lebih jahat:</p>
<ul>
<li>“13/11/2026” menjadi NULL di Fabric, karena tidak ada bulan ke-13.</li>
<li>“05/11/2026” terbaca sebagai <b>11 Mei 2026</b>. Tidak ada error dan tidak ada yang kosong, cuma salah enam bulan.</li>
</ul>
<p>Di Spark SQL nama fungsinya sama persis. Hitungan tadi ditulis <code>datediff(tgl_tiba, kirim)</code>, <code>date_add(kirim, 2)</code>, dan <code>date_trunc('MONTH', tiba)</code>.</p>`,
      ],
      cek: { q: "Aplikasi lama menulis 4 November 2026 sebagai teks 11/04/2026, bulannya di depan. Kode mana yang membacanya dengan benar?", opsi: [
        { t: `F.to_date("tgl", "dd/MM/yyyy")`, kenapa: "Ini membaca angka pertama sebagai tanggal, jadi hasilnya 11 April 2026. Tidak ada error, dan justru itu bahayanya." },
        { t: `F.to_date("tgl", "MM/dd/yyyy")`, benar: true, kenapa: "Betul. MM besar berarti bulan, dan ditulis di depan sesuai kebiasaan aplikasinya." },
        { t: `F.to_date("tgl", "mm/dd/yyyy")`, kenapa: "Hampir sama, tapi mm kecil berarti menit. Bulannya jadi tidak pernah terbaca." },
      ] },
      latihan: ["fabric-03-19"],
    },
    {
      title: "Satu kota, tiga ejaan",
      topik: "trim, upper, lower, initcap, replace, dan concat_ws",
      cakup: ["2.9","2.12"],
      isi: [
        `<p>Laporan Dimas menampilkan Bandung tiga kali, masing-masing dengan jumlah pelanggan sendiri. Ini data formulir pendaftarannya:</p>
<div class="tw"><table class="t"><thead><tr><th>form_id</th><th>city</th><th>district</th></tr></thead><tbody>
<tr><td>1</td><td>Bandung</td><td>Coblong</td></tr>
<tr><td>2</td><td>“bandung ” (ada spasi di belakang)</td><td>NULL</td></tr>
<tr><td>3</td><td>BDG</td><td>Sukajadi</td></tr>
<tr><td>4</td><td>-</td><td>NULL</td></tr>
</tbody></table></div>
<p>Buat kamu tiga baris pertama itu kota yang sama. Buat Spark, teks yang beda satu huruf atau satu spasi saja sudah nilai lain. Jadi ejaannya dirapikan dulu sebelum dihitung.</p>
<pre class="py"><code>bersih = (forms
    .withColumn("city", F.initcap(F.trim("city")))
    .replace({"Bdg": "Bandung"}, subset=["city"])
    .replace("-", None, subset=["city"])
    .withColumn("alamat", F.concat_ws(", ", "district", "city")))</code></pre>
<p>Ikuti kolom <code>city</code> langkah demi langkah:</p>
<div class="tw"><table class="t"><thead><tr><th>form_id</th><th>Asal</th><th>Setelah trim dan initcap</th><th>Setelah dua replace</th></tr></thead><tbody>
<tr><td>1</td><td>Bandung</td><td>Bandung</td><td>Bandung</td></tr>
<tr><td>2</td><td>“bandung ”</td><td>Bandung</td><td>Bandung</td></tr>
<tr><td>3</td><td>BDG</td><td>Bdg</td><td>Bandung</td></tr>
<tr><td>4</td><td>-</td><td>-</td><td>NULL</td></tr>
</tbody></table></div>
<ul>
<li><code>F.initcap(F.trim("city"))</code> dibaca dari dalam ke luar. <code>trim</code> dulu, yang membuang spasi di kedua ujung. Lalu <code>initcap</code>, yang membesarkan huruf pertama tiap kata dan mengecilkan sisanya.</li>
<li><code>.replace({"Bdg": "Bandung"}, subset=["city"])</code> mengganti nilai Bdg menjadi Bandung, di kolom <code>city</code> saja. Kurung kurawalnya boleh berisi banyak pasangan sekaligus.</li>
<li><code>.replace("-", None, subset=["city"])</code> mengubah tanda strip menjadi NULL. Ini penting: <code>fillna</code> dan <code>dropna</code> tidak mengenali tanda strip sebagai kosong.</li>
</ul>
<h3>Menggabungkan teks: concat_ws</h3>
<p>Baris terakhir kode tadi menyambung kecamatan dan kota menjadi alamat. Huruf <i>ws</i> singkatan dari <i>with separator</i>, dengan pemisah. Pemisahnya ditulis paling depan.</p>
<div class="tw"><table class="t"><thead><tr><th>form_id</th><th>district</th><th>city</th><th>alamat</th></tr></thead><tbody>
<tr><td>1</td><td>Coblong</td><td>Bandung</td><td>Coblong, Bandung</td></tr>
<tr><td>2</td><td>NULL</td><td>Bandung</td><td>Bandung</td></tr>
<tr><td>3</td><td>Sukajadi</td><td>Bandung</td><td>Sukajadi, Bandung</td></tr>
<tr><td>4</td><td>NULL</td><td>NULL</td><td>(teks kosong)</td></tr>
</tbody></table></div>
<p>Lihat baris kedua. Kecamatannya kosong, dan <code>concat_ws</code> melewatinya begitu saja, termasuk komanya. Baris keempat tidak punya apa pun untuk disambung, jadi hasilnya teks kosong, bukan NULL.</p>
<p>Ada juga <code>concat</code> tanpa ws. Bedanya, satu bahan yang NULL membuat <b>seluruh hasilnya NULL</b>. Kalau baris kedua disambung dengan <code>F.concat("district", F.lit(", "), "city")</code>, alamatnya hilang semua.</p>
<h3>Daftar fungsi teks</h3>
<div class="tw"><table class="t"><thead><tr><th>Fungsi</th><th>Yang dilakukan</th><th>Contoh</th></tr></thead><tbody>
<tr><td><code>F.upper</code></td><td>Semua huruf jadi besar.</td><td>Kopi Gayo → KOPI GAYO</td></tr>
<tr><td><code>F.lower</code></td><td>Semua huruf jadi kecil.</td><td>KurirSatu → kurirsatu</td></tr>
<tr><td><code>F.initcap</code></td><td>Huruf pertama tiap kata besar, sisanya kecil.</td><td>teh MELATI → Teh Melati</td></tr>
<tr><td><code>F.trim</code></td><td>Membuang spasi di awal dan akhir. Spasi di tengah tidak disentuh.</td><td>“ Gula Aren ” → “Gula Aren”</td></tr>
<tr><td><code>F.concat_ws</code></td><td>Menyambung dengan pemisah dan melewati yang NULL.</td><td>“Kopi”, NULL, “K01” → Kopi-K01 kalau pemisahnya strip</td></tr>
<tr><td><code>F.concat</code></td><td>Menyambung tanpa pemisah. Satu NULL membuat semuanya NULL.</td><td>“K01”, NULL → NULL</td></tr>
<tr><td><code>F.regexp_replace</code></td><td>Mengganti <b>sebagian</b> teks yang cocok dengan pola, misalnya “semua titik”.</td><td>30.000 → 30000</td></tr>
<tr><td><code>df.replace</code></td><td>Mengganti <b>seluruh isi sel</b> kalau nilainya sama persis.</td><td>Bdg → Bandung</td></tr>
</tbody></table></div>
<h3>fillna atau replace?</h3>
<p><code>fillna</code> cuma melihat nilai yang benar-benar NULL. <code>replace</code> melihat nilai tertentu yang kamu sebut, misalnya “-” atau “N/A”. Jadi urutan yang aman: ubah dulu tanda-tanda kosong buatan manusia menjadi NULL dengan <code>replace</code>, baru putuskan mau diisi atau dibuang.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Memakai <code>df.replace("Kopi", "Coffee")</code> dan berharap “Kopi Gayo” ikut berubah. Tidak akan, soalnya yang dibandingkan seluruh isi sel. Untuk mengganti sepotong kata, pakai <code>F.regexp_replace</code>.</p></aside>
<p>Kapan semua ini dikerjakan? Sebelum mengelompokkan dan sebelum menyambungkan tabel. Sesudahnya sudah terlambat, karena “bandung ” dan “Bandung” terlanjur dianggap dua kota.</p>`,
      ],
      cek: { q: `Kolom <code>courier</code> berisi “KurirDua” dan “ kurirdua” (ada spasi di depan). Dimas ingin keduanya terhitung sebagai satu kurir. Mana yang cukup?`, opsi: [
        { t: `F.lower(F.trim("courier"))`, benar: true, kenapa: "Betul. trim membuang spasinya, lower menyamakan hurufnya. Dua-duanya menjadi kurirdua." },
        { t: `F.initcap(F.lower("courier"))`, kenapa: "Besar kecil hurufnya memang jadi seragam, tapi spasi di depan masih ada. Buat Spark itu tetap dua nilai." },
        { t: `F.concat_ws("", F.trim("courier"))`, kenapa: "Spasinya hilang, tapi huruf besar kecilnya belum disamakan. KurirDua dan kurirdua tetap berbeda." },
      ] },
      latihan: ["fabric-03-21"],
    },
    {
      title: "Pesanan 1007 menghilang setelah disambungkan",
      topik: "join: inner, left, right, full, left_semi, left_anti, cross",
      cakup: ["2.9"],
      isi: [
        `<p>Dimas menyambungkan pesanan dengan nama pelanggannya. Empat pesanan masuk, tiga baris keluar. Pesanan 1007 tidak ada, dan tidak ada pesan error apa pun.</p>
<p>Ini dua tabelnya. Cari dulu sendiri: baris mana yang tidak punya pasangan?</p>
<div class="tw"><table class="t"><thead><tr><th>pesanan: order_id</th><th>customer_id</th></tr></thead><tbody>
<tr><td>1001</td><td>C01</td></tr>
<tr><td>1002</td><td>C02</td></tr>
<tr><td>1004</td><td>C03</td></tr>
<tr><td>1007</td><td>C09</td></tr>
</tbody></table></div>
<div class="tw"><table class="t"><thead><tr><th>pelanggan: customer_id</th><th>name</th></tr></thead><tbody>
<tr><td>C01</td><td>Andi</td></tr>
<tr><td>C02</td><td>Budi</td></tr>
<tr><td>C03</td><td>Citra</td></tr>
<tr><td>C04</td><td>Dewi</td></tr>
</tbody></table></div>
<details><summary>Lihat jawabannya</summary><p>Dua-duanya punya satu. Pesanan 1007 menunjuk ke C09 yang tidak terdaftar. Dewi (C04) terdaftar, tapi belum pernah memesan.</p></details>
<pre class="py"><code>pesanan.join(pelanggan, "customer_id")            # 3 baris
pesanan.join(pelanggan, "customer_id", "left")    # 4 baris</code></pre>
<p>Menyambungkan dua tabel lewat isi kolom yang sama disebut <dfn>join</dfn>. Tabel di kiri titik disebut tabel kiri. Yang di dalam kurung tabel kanan. Bahan kedua nama kolom yang dicocokkan, dan bahan ketiga jenisnya. Kalau jenisnya tidak ditulis, Spark memakai <code>inner</code>: cuma pasangan yang cocok yang keluar. Itulah kenapa 1007 hilang.</p>
<p>Dengan <code>"left"</code>, semua baris tabel kiri dipertahankan. Yang tidak punya pasangan diisi NULL:</p>
<div class="tw"><table class="t"><thead><tr><th>customer_id</th><th>order_id</th><th>name</th></tr></thead><tbody>
<tr><td>C01</td><td>1001</td><td>Andi</td></tr>
<tr><td>C02</td><td>1002</td><td>Budi</td></tr>
<tr><td>C03</td><td>1004</td><td>Citra</td></tr>
<tr><td>C09</td><td>1007</td><td>NULL</td></tr>
</tbody></table></div>
<h3>Semua jenisnya</h3>
<div class="tw"><table class="t"><thead><tr><th>Jenis</th><th>Yang keluar</th><th>Baris di contoh ini</th></tr></thead><tbody>
<tr><td><code>inner</code> (bawaan)</td><td>Pasangan yang cocok di dua tabel.</td><td>3</td></tr>
<tr><td><code>left</code> atau <code>left_outer</code></td><td>Semua baris kiri. Kolom kanan NULL kalau tidak ada pasangannya.</td><td>4, termasuk 1007</td></tr>
<tr><td><code>right</code> atau <code>right_outer</code></td><td>Semua baris kanan. Kolom kiri NULL kalau tidak ada pasangannya.</td><td>4, termasuk Dewi</td></tr>
<tr><td><code>full</code>, <code>outer</code>, atau <code>full_outer</code></td><td>Semua baris dari dua sisi.</td><td>5, termasuk 1007 dan Dewi</td></tr>
<tr><td><code>left_semi</code></td><td>Baris kiri yang <b>punya</b> pasangan. Kolom tabel kanan tidak ikut.</td><td>3</td></tr>
<tr><td><code>left_anti</code></td><td>Baris kiri yang <b>tidak punya</b> pasangan. Kolom tabel kanan tidak ikut.</td><td>1, yaitu 1007</td></tr>
<tr><td><code>cross</code></td><td>Setiap baris kiri dipasangkan dengan setiap baris kanan. Ditulis <code>pesanan.crossJoin(pelanggan)</code>.</td><td>4 × 4 = 16</td></tr>
</tbody></table></div>
<h3>Dua jenis yang menjawab pertanyaan “ada atau tidak”</h3>
<pre class="py"><code>tanpa_pemilik = pesanan.join(pelanggan, "customer_id", "left_anti")
belum_belanja = pelanggan.join(pesanan, "customer_id", "left_anti")</code></pre>
<p>Yang pertama menghasilkan pesanan 1007. Yang kedua menghasilkan Dewi. Jenisnya sama, tapi tabel mana yang ditaruh di kiri menentukan pertanyaannya.</p>
<p><code>left_semi</code> kebalikannya: siapa yang <b>pernah</b> memesan. Kenapa tidak pakai <code>inner</code> saja? Pakai lima pesanan awal TokoKita, dan kamu lihat bedanya. Andi dan Budi masing-masing punya dua pesanan. Dengan <code>inner</code>, daftar pelanggannya jadi lima baris karena nama mereka muncul dua kali. Dengan <code>left_semi</code>, hasilnya tiga baris: Andi, Budi, Citra.</p>
<h3>Menulis kolom kuncinya</h3>
<ul>
<li>Namanya sama di dua tabel: tulis <code>"customer_id"</code>. Kolom kuncinya muncul satu kali di hasil.</li>
<li>Kuncinya lebih dari satu: tulis daftar, <code>["customer_id", "order_date"]</code>.</li>
<li>Namanya berbeda: tulis syaratnya, <code>pesanan["customer_id"] == pelanggan["id"]</code>. Dua kolom itu dua-duanya ikut ke hasil. Kalau namanya ternyata sama, hasilnya punya dua kolom kembar, dan memanggil namanya memicu error karena Spark tidak tahu yang mana. Buang salah satunya: <code>.drop(pelanggan["customer_id"])</code>.</li>
</ul>
<pre class="sql"><code>SELECT p.order_id, p.customer_id, c.name
FROM pesanan AS p
LEFT JOIN pelanggan AS c ON p.customer_id = c.customer_id</code></pre>
<p>Ini bentuk Spark SQL-nya. Untuk dua jenis tadi tulisannya <code>LEFT SEMI JOIN</code> dan <code>LEFT ANTI JOIN</code>.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Angka penjualan mendadak naik setelah join. Biasanya karena kunci di tabel kanan dobel. Kalau C01 tercatat dua kali di pelanggan, pesanan 1001 keluar dua baris, dan 170.000 terhitung 340.000. Pastikan kunci di tabel kanan unik dulu.</p></aside>
<aside class="tips"><p>Kunci yang NULL tidak pernah cocok dengan apa pun, termasuk dengan NULL lain. Di <code>inner</code> barisnya hilang, di <code>left</code> barisnya tetap ada dengan kolom kanan kosong.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk di soal: “all orders, even if …” berarti <code>left</code>. “Customers who have never placed an order” berarti <code>left_anti</code>. “Only the rows that have a match, without adding columns” berarti <code>left_semi</code>.</p></aside>`,
      ],
      cek: { q: `Bu Ratna ingin daftar produk yang <b>belum pernah terjual</b>. Kamu punya tabel <code>products</code> dan <code>order_items</code>. Kode mana yang tepat?`, opsi: [
        { t: `order_items.join(products, "product_id", "left_anti")`, kenapa: "Jenisnya benar, tapi tabel kirinya tertukar. Ini mencari barang di pesanan yang produknya tidak terdaftar." },
        { t: `products.join(order_items, "product_id", "left_semi")`, kenapa: "left_semi mencari yang punya pasangan. Hasilnya produk yang sudah pernah terjual, kebalikan dari yang diminta." },
        { t: `products.join(order_items, "product_id", "inner")`, kenapa: "inner juga cuma mengeluarkan produk yang ada di pesanan, dan produk yang laris bisa muncul berkali-kali." },
        { t: `products.join(order_items, "product_id", "left_anti")`, benar: true, kenapa: "Betul. Tabel kirinya produk, dan yang diambil cuma yang tidak punya pasangan di rincian pesanan." },
      ] },
      latihan: ["fabric-03-23"],
    },
    {
      title: "Nama dan kota pelanggan November tertukar",
      topik: "union dan unionByName",
      cakup: ["2.9"],
      isi: [
        `<p>Ekspor pelanggan datang per bulan, dan kamu ingin menumpuknya jadi satu tabel. Setelah ditumpuk, ada pelanggan bernama “Medan” yang tinggal di “Citra”.</p>
<p>Lihat dua berkasnya, terutama kepala tabelnya:</p>
<div class="tw"><table class="t"><thead><tr><th>pelanggan_okt: customer_id</th><th>name</th><th>city</th></tr></thead><tbody>
<tr><td>C01</td><td>Andi</td><td>Bandung</td></tr>
<tr><td>C02</td><td>Budi</td><td>Surabaya</td></tr>
</tbody></table></div>
<div class="tw"><table class="t"><thead><tr><th>pelanggan_nov: customer_id</th><th>city</th><th>name</th></tr></thead><tbody>
<tr><td>C03</td><td>Medan</td><td>Citra</td></tr>
<tr><td>C04</td><td>Bandung</td><td>Dewi</td></tr>
</tbody></table></div>
<p>Bulan November, Sinta menukar urutan dua kolom. Tidak salah, cuma beda.</p>
<pre class="py"><code>pelanggan_okt.union(pelanggan_nov)</code></pre>
<div class="tw"><table class="t"><thead><tr><th>customer_id</th><th>name</th><th>city</th></tr></thead><tbody>
<tr><td>C01</td><td>Andi</td><td>Bandung</td></tr>
<tr><td>C02</td><td>Budi</td><td>Surabaya</td></tr>
<tr><td>C03</td><td>Medan</td><td>Citra</td></tr>
<tr><td>C04</td><td>Bandung</td><td>Dewi</td></tr>
</tbody></table></div>
<p><code>union</code> menumpuk berdasarkan <b>posisi</b>. Kolom kedua ditaruh di bawah kolom kedua, apa pun namanya. Karena dua-duanya teks, Spark tidak punya alasan untuk protes.</p>
<h3>Cocokkan namanya, bukan posisinya</h3>
<pre class="py"><code>pelanggan_okt.unionByName(pelanggan_nov)</code></pre>
<p>Sekarang Citra tinggal di Medan dan Dewi di Bandung, karena <code>unionByName</code> mencari kolom yang namanya sama.</p>
<p>Desember nanti Sinta menambah kolom <code>email</code>. Dua perintah tadi dua-duanya gagal, soalnya kolom di kedua berkas tidak lagi sama. Untuk itu ada satu setelan:</p>
<pre class="py"><code>semua = pelanggan_nov.unionByName(pelanggan_des, allowMissingColumns=True)</code></pre>
<p><code>allowMissingColumns=True</code> artinya “kalau ada kolom yang tidak dipunyai salah satunya, isi saja NULL”. Pelanggan November masuk dengan <code>email</code> kosong. Bawaannya False.</p>
<h3>Baris yang sama tidak dibuang</h3>
<p>Kalau Budi ada di dua berkas dengan isi yang sama, hasil tumpukannya memuat Budi dua kali. Orang yang terbiasa SQL sering kaget di sini, karena kata <code>UNION</code> di SQL membuang yang sama. Di PySpark, <code>union</code> bekerja seperti <code>UNION ALL</code>. Kalau mau dibuang, tambahkan <code>.distinct()</code>.</p>
<div class="tw"><table class="t"><thead><tr><th>Perintah</th><th>Kolom dicocokkan lewat</th><th>Baris yang sama</th><th>Kalau kolomnya tidak sama</th></tr></thead><tbody>
<tr><td>PySpark <code>union</code></td><td>Posisi</td><td>Tetap ada</td><td>Gagal kalau jumlah kolomnya beda.</td></tr>
<tr><td>PySpark <code>unionByName</code></td><td>Nama</td><td>Tetap ada</td><td>Gagal, kecuali <code>allowMissingColumns=True</code>.</td></tr>
<tr><td>Spark SQL <code>UNION ALL</code></td><td>Posisi</td><td>Tetap ada</td><td>Gagal kalau jumlah kolomnya beda.</td></tr>
<tr><td>Spark SQL <code>UNION</code></td><td>Posisi</td><td>Dibuang</td><td>Gagal kalau jumlah kolomnya beda.</td></tr>
</tbody></table></div>
<h3>union atau join?</h3>
<p>Dua-duanya menggabungkan tabel, tapi arahnya beda. <code>union</code> menambah <b>baris ke bawah</b>: data yang sejenis dari bulan, toko, atau berkas yang berbeda. <code>join</code> menambah <b>kolom ke samping</b>: melengkapi pesanan dengan nama pelanggannya.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Kalau soal menyebut “the columns are in a different order” atau “one file has an additional column”, jawabannya ada di <code>unionByName</code>. Yang kedua butuh <code>allowMissingColumns=True</code>.</p></aside>`,
      ],
      cek: { q: `Dimas tidak sengaja menjalankan <code>pelanggan_okt.union(pelanggan_okt)</code>. Tabelnya berisi dua pelanggan. Berapa baris hasilnya?`, opsi: [
        { t: "Dua baris, karena baris yang sama persis otomatis dijadikan satu.", kenapa: "Itu kebiasaan kata UNION di SQL. Di PySpark, union tidak membuang apa pun." },
        { t: "Empat baris, karena union tidak membuang baris yang sama.", benar: true, kenapa: "Betul. Andi dan Budi muncul dua kali. Tambahkan distinct() kalau yang dobel harus hilang." },
        { t: "Tidak ada, karena tabel tidak boleh ditumpuk dengan dirinya sendiri.", kenapa: "Boleh saja. Jumlah kolom dan susunannya pasti cocok, jadi union berjalan tanpa masalah." },
      ] },
      latihan: ["fabric-03-25"],
    },
    {
      title: "Kota mana yang belanjanya paling besar?",
      topik: "groupBy, agg, dan fungsi agregasi dasar",
      cakup: ["2.11","2.9"],
      isi: [
        `<p>Pertanyaan Bu Ratna pagi ini pendek: kota mana yang belanjanya paling besar? Yang dihitung cuma pesanan yang sudah dibayar.</p>
<p>Pagi ini juga masuk satu pesanan baru dari Andi: 1006, tanggal 4 November, sudah dibayar, 145.000. Jadi <code>orders</code> sekarang berisi enam baris. Kalau yang dibayar disambungkan dengan kota pelanggannya, jadinya begini. Coba jumlahkan per kota dulu:</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>city</th><th>total_amount</th></tr></thead><tbody>
<tr><td>1001</td><td>Bandung</td><td>170000</td></tr>
<tr><td>1002</td><td>Surabaya</td><td>30000</td></tr>
<tr><td>1004</td><td>Medan</td><td>255000</td></tr>
<tr><td>1006</td><td>Bandung</td><td>145000</td></tr>
</tbody></table></div>
<p>Yang barusan kamu kerjakan di kepala ada dua langkah: menumpuk baris yang kotanya sama, lalu menghitung satu angka untuk tiap tumpukan. Kodenya juga dua langkah itu:</p>
<pre class="py"><code>city_sales = (orders
    .filter(F.col("status") == "paid")
    .join(customers, "customer_id")
    .groupBy("city")
    .agg(
        F.sum("total_amount").alias("revenue"),
        F.count("order_id").alias("orders"))
    .orderBy(F.col("revenue").desc()))</code></pre>
<ul>
<li>Baris kedua membuang pesanan yang batal dan yang belum dibayar.</li>
<li>Baris ketiga mengambil nama kota dari tabel pelanggan.</li>
<li><code>groupBy("city")</code> menumpuk baris berdasarkan kota.</li>
<li><code>agg(...)</code> berisi daftar hitungan untuk tiap tumpukan. Di sini jumlah rupiah dan banyaknya pesanan.</li>
<li><code>alias</code> memberi nama kolom hasilnya. Tanpa itu, namanya jadi <code>sum(total_amount)</code>, yang merepotkan saat dipanggil lagi.</li>
</ul>
<div class="tw"><table class="t"><thead><tr><th>city</th><th>revenue</th><th>orders</th></tr></thead><tbody>
<tr><td>Bandung</td><td>315000</td><td>2</td></tr>
<tr><td>Medan</td><td>255000</td><td>1</td></tr>
<tr><td>Surabaya</td><td>30000</td><td>1</td></tr>
</tbody></table></div>
<p>Jawabannya Bandung. Perhatikan juga apa yang <b>hilang</b>: <code>order_id</code> dan <code>status</code> tidak ada lagi. Setelah <code>agg</code>, yang tersisa cuma kolom pengelompok dan kolom hasil hitungan.</p>
<h3>Menyaring sebelum atau sesudah dihitung</h3>
<p>Bu Ratna menambah permintaan: tampilkan kota yang totalnya di atas 100.000 saja. Total per kota baru ada setelah <code>agg</code>, jadi saringannya ditaruh sesudahnya:</p>
<pre class="py"><code>city_sales.filter(F.col("revenue") &gt; 100000)</code></pre>
<p>Yang tersisa Bandung dan Medan. Kalau syarat itu kamu taruh sebelum <code>groupBy</code> sebagai <code>total_amount &gt; 100000</code>, artinya berubah: membuang <b>pesanan</b> yang kecil, bukan <b>kota</b> yang totalnya kecil.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Sebelum groupBy</th><th>Sesudah agg</th></tr></thead><tbody>
<tr><td>Yang disaring</td><td>Baris satu per satu</td><td>Hasil tiap kelompok</td></tr>
<tr><td>Padanannya di SQL</td><td><code>WHERE</code></td><td><code>HAVING</code></td></tr>
<tr><td>Contoh</td><td>Cuma pesanan yang dibayar</td><td>Cuma kota dengan total di atas 100.000</td></tr>
</tbody></table></div>
<pre class="sql"><code>SELECT c.city,
       SUM(o.total_amount) AS revenue,
       COUNT(o.order_id) AS orders
FROM orders AS o
JOIN customers AS c ON o.customer_id = c.customer_id
WHERE o.status = 'paid'
GROUP BY c.city
HAVING SUM(o.total_amount) &gt; 100000
ORDER BY revenue DESC</code></pre>
<h3>Hitungan dasar dan nilai kosong</h3>
<p>Ingat poin pelanggan: Andi 120, Budi kosong, Citra 80. Ini hasil tiap hitungan:</p>
<div class="tw"><table class="t"><thead><tr><th>Kode</th><th>Hasil</th><th>Kenapa</th></tr></thead><tbody>
<tr><td><code>F.count("*")</code></td><td>3</td><td>Menghitung baris, kosong atau tidak.</td></tr>
<tr><td><code>F.count("points")</code></td><td>2</td><td>Menghitung yang terisi saja.</td></tr>
<tr><td><code>F.sum("points")</code></td><td>200</td><td>Yang kosong dilewati.</td></tr>
<tr><td><code>F.avg("points")</code></td><td>100.0</td><td>200 dibagi 2, bukan dibagi 3. Nama lainnya <code>F.mean</code>.</td></tr>
<tr><td><code>F.min("points")</code>, <code>F.max("points")</code></td><td>80 dan 120</td><td>Yang kosong dilewati.</td></tr>
</tbody></table></div>
<p>Kalau semua isinya kosong, <code>sum</code> dan <code>avg</code> menghasilkan NULL, bukan nol. Di kolom pengelompok ceritanya lain: semua baris yang kotanya kosong ditumpuk jadi satu kelompok sendiri.</p>
<h3>Bentuk pendek, dan count yang berwajah dua</h3>
<p>Untuk hitungan tanpa pengelompokan, langsung saja <code>orders.agg(F.sum("total_amount"))</code>. Hasilnya satu baris. Kalau cuma butuh banyaknya baris per kelompok, ada <code>orders.groupBy("status").count()</code>:</p>
<div class="tw"><table class="t"><thead><tr><th>status</th><th>count</th></tr></thead><tbody>
<tr><td>paid</td><td>4</td></tr>
<tr><td>cancelled</td><td>1</td></tr>
<tr><td>pending</td><td>1</td></tr>
</tbody></table></div>
<aside class="jebak"><p><b>Yang sering salah.</b> <code>orders.count()</code> itu action dan langsung menghasilkan angka 6. <code>orders.groupBy("status").count()</code> menghasilkan DataFrame, jadi masih rencana sampai ada yang menampilkannya. Namanya sama, sifatnya beda.</p></aside>`,
      ],
      cek: { q: `Dimas ingin daftar kurir yang mengantar <b>lebih dari 10 kiriman</b>. Di mana syarat “lebih dari 10” ditaruh?`, opsi: [
        { t: "Di filter sebelum groupBy, supaya Spark tidak perlu mengolah kurir yang sepi.", kenapa: "Niatnya bagus, tapi sebelum dikelompokkan belum ada angka “jumlah kiriman per kurir” yang bisa disaring." },
        { t: "Di dalam groupBy, bersama nama kolom kurirnya, supaya kelompok kecil tidak terbentuk.", kenapa: "groupBy cuma menentukan dasar penumpukannya. Ia tidak menyaring kelompok berdasarkan isinya." },
        { t: "Di filter sesudah agg, karena jumlah kirimannya baru ada setelah dihitung.", benar: true, kenapa: "Betul. Di SQL ini tugas HAVING. Di PySpark cukup filter biasa pada kolom hasil hitungan." },
      ] },
      latihan: ["fabric-03-26"],
    },
    {
      title: "Dimas cuma bisa SQL, sedangkan datanya masih di DataFrame",
      topik: "Temp view, %%sql, dan spark.sql",
      cakup: ["2.9"],
      isi: [
        `<p>Berkas kurir sudah kamu baca dan rapikan menjadi DataFrame <code>shipments</code>. Dimas ingin melihatnya, tapi ia cuma bisa SQL. Ia menulis <code>SELECT * FROM shipments</code> dan Spark menjawab bahwa tabel itu tidak ada.</p>
<p>Wajar. <code>shipments</code> itu nama di Python. SQL punya daftar nama sendiri, dan nama itu belum terdaftar di sana. Daftarkan dulu:</p>
<pre class="py"><code>shipments.createOrReplaceTempView("shipments")</code></pre>
<p>Dibaca: “buat nama <code>shipments</code> di daftar SQL, dan kalau sudah ada, ganti.” Nama sementara yang menunjuk ke sebuah DataFrame ini disebut <dfn>temp view</dfn>. Datanya tidak disalin ke mana-mana. Yang dibuat cuma namanya.</p>
<h3>Cara pertama: sel khusus SQL</h3>
<pre class="sql"><code>%%sql
SELECT courier, COUNT(*) AS delivered
FROM shipments
WHERE status = 'DELIVERED'
GROUP BY courier</code></pre>
<p><code>%%sql</code> itu magic command (<a href="#fabric-02">Bab 3</a>). Ia harus ditulis di <b>baris pertama</b> sel, dan seluruh sel dibaca sebagai Spark SQL. Dari tiga kiriman yang kita baca di awal, dua sudah sampai dan dua-duanya milik KurirSatu:</p>
<div class="tw"><table class="t"><thead><tr><th>courier</th><th>delivered</th></tr></thead><tbody>
<tr><td>KurirSatu</td><td>2</td></tr>
</tbody></table></div>
<p>KurirDua tidak muncul dengan angka 0. Kirimannya masih di jalan, jadi barisnya sudah tersaring sebelum dikelompokkan.</p>
<h3>Cara kedua: SQL di dalam Python</h3>
<pre class="py"><code>per_kurir = spark.sql("""
    SELECT courier, COUNT(*) AS delivered
    FROM shipments
    WHERE status = 'DELIVERED'
    GROUP BY courier
""")
per_kurir.filter(F.col("delivered") &gt; 1).show()</code></pre>
<p>Tiga tanda kutip berturut-turut artinya “teks ini boleh lebih dari satu baris”. <code>spark.sql(...)</code> mengembalikan DataFrame. Karena itu hasilnya bisa disimpan dengan nama <code>per_kurir</code>, lalu disambung lagi dengan perintah PySpark.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th><code>%%sql</code></th><th><code>spark.sql("...")</code></th></tr></thead><tbody>
<tr><td>Ditulis di</td><td>Sel tersendiri, di baris pertama.</td><td>Di tengah kode Python.</td></tr>
<tr><td>Hasilnya</td><td>Tabel yang tampil di bawah sel.</td><td>DataFrame yang bisa kamu beri nama dan olah lagi.</td></tr>
<tr><td>Cocok untuk</td><td>Menjelajah data dan kueri yang berdiri sendiri.</td><td>Langkah di tengah proses.</td></tr>
</tbody></table></div>
<h3>Temp view tidak sama dengan tabel</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Temp view</th><th>Tabel lakehouse</th></tr></thead><tbody>
<tr><td>Umurnya</td><td>Hilang begitu Spark session yang membuatnya berhenti.</td><td>Ada terus sampai dihapus.</td></tr>
<tr><td>Datanya</td><td>Tidak disimpan. Setiap dibaca, rencana DataFrame-nya dijalankan.</td><td>Tersimpan di OneLake.</td></tr>
<tr><td>Yang bisa membaca</td><td>Cuma kode di sesi itu.</td><td>Siapa pun yang punya akses, termasuk lewat SQL analytics endpoint dan laporan.</td></tr>
<tr><td>Cocok untuk</td><td>Memberi nama pada hasil antara, supaya bisa dipanggil dari SQL.</td><td>Hasil yang dipakai orang lain atau besok pagi.</td></tr>
</tbody></table></div>
<p>Beri nama yang berbeda dari tabel di lakehouse, supaya kamu tidak salah membaca yang mana. Tabel lakehouse sendiri tidak perlu didaftarkan. Selama ada di default lakehouse, <code>SELECT * FROM orders</code> langsung jalan.</p>
<h3>Kamus kecil PySpark dan Spark SQL</h3>
<p>Dua-duanya dijalankan mesin yang sama, jadi memilih salah satu tidak membuat prosesnya lebih cepat atau lambat. Pilih yang paling mudah dibaca timmu.</p>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>PySpark</th><th>Spark SQL</th></tr></thead><tbody>
<tr><td>Memilih kolom</td><td><code>select("a", "b")</code></td><td><code>SELECT a, b</code></td></tr>
<tr><td>Menyaring baris</td><td><code>filter(F.col("a") == 1)</code></td><td><code>WHERE a = 1</code></td></tr>
<tr><td>Menambah kolom</td><td><code>withColumn("x", ...)</code></td><td><code>SELECT *, ... AS x</code></td></tr>
<tr><td>Mengubah tipe</td><td><code>F.col("a").cast("date")</code></td><td><code>CAST(a AS DATE)</code></td></tr>
<tr><td>Nilai tergantung syarat</td><td><code>F.when(...).otherwise(...)</code></td><td><code>CASE WHEN ... ELSE ... END</code></td></tr>
<tr><td>Mencari yang kosong</td><td><code>F.col("a").isNull()</code></td><td><code>a IS NULL</code></td></tr>
<tr><td>Baris unik</td><td><code>distinct()</code></td><td><code>SELECT DISTINCT</code></td></tr>
<tr><td>Satu baris per kunci</td><td><code>dropDuplicates(["id"])</code></td><td>Tidak ada satu perintah langsung. Beri nomor per kunci, lalu ambil nomor 1.</td></tr>
<tr><td>Mengurutkan</td><td><code>orderBy(F.col("a").desc())</code></td><td><code>ORDER BY a DESC</code></td></tr>
<tr><td>Mengambil 5 baris</td><td><code>limit(5)</code></td><td><code>LIMIT 5</code></td></tr>
<tr><td>Menghitung per kelompok</td><td><code>groupBy("a").agg(...)</code></td><td><code>GROUP BY a</code></td></tr>
<tr><td>Menyaring kelompok</td><td><code>filter(...)</code> sesudah <code>agg</code></td><td><code>HAVING ...</code></td></tr>
<tr><td>Menyambungkan tabel</td><td><code>join(b, "id", "left")</code></td><td><code>LEFT JOIN b ON ...</code></td></tr>
<tr><td>Menumpuk tabel</td><td><code>union(b)</code></td><td><code>UNION ALL</code></td></tr>
</tbody></table></div>
<aside class="jebak"><p><b>Yang sering salah.</b> Spark SQL bukan T-SQL. Untuk mengambil lima baris, T-SQL di Warehouse menulis <code>TOP 5</code> di depan, sedangkan Spark SQL menulis <code>LIMIT 5</code> di akhir.</p></aside>`,
      ],
      cek: { q: `Kemarin kamu membuat temp view bernama <code>shipments</code>. Pagi ini notebook dibuka lagi dengan sesi baru, dan <code>SELECT * FROM shipments</code> gagal. Kenapa?`, opsi: [
        { t: "Temp view cuma bisa dibaca dari sel Python, bukan dari sel yang diawali %%sql.", kenapa: "Justru sebaliknya. Temp view dibuat supaya DataFrame bisa dipanggil dari SQL, termasuk dari sel %%sql." },
        { t: "Temp view menyimpan salinan datanya, dan salinan itu dibersihkan setiap malam.", kenapa: "Tidak ada salinan. Temp view cuma nama yang menunjuk ke DataFrame, dan umurnya tidak ditentukan jam." },
        { t: "Temp view kemarin ikut hilang saat Spark session-nya berhenti.", benar: true, kenapa: "Betul. Jalankan lagi sel yang membuatnya. Kalau datanya harus tetap ada besok, simpan sebagai tabel." },
      ] },
      latihan: ["fabric-03-28"],
    },
    {
      title: "Pertanyaan Dimas yang tidak bisa dijawab SUM",
      topik: "count_distinct, count_if, approx_count_distinct, collect_list, collect_set, max_by, min_by, median, percentile_approx",
      cakup: ["2.11"],
      isi: [
        `<p>Dimas datang dengan selembar daftar pertanyaan. “Pesanan mana yang paling besar tiap hari? Bukan nilainya, nomornya.” Lalu “berapa pelanggan yang berbeda?” dan beberapa lagi. <code>sum</code> dan <code>count</code> tidak cukup untuk ini.</p>
<p>Kita pakai lagi lima pesanan pertama, tanpa 1006:</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>customer_id</th><th>order_date</th><th>status</th><th>total_amount</th></tr></thead><tbody>
<tr><td>1001</td><td>C01</td><td>2026-11-02</td><td>paid</td><td>170000</td></tr>
<tr><td>1002</td><td>C02</td><td>2026-11-02</td><td>paid</td><td>30000</td></tr>
<tr><td>1003</td><td>C01</td><td>2026-11-03</td><td>cancelled</td><td>45000</td></tr>
<tr><td>1004</td><td>C03</td><td>2026-11-03</td><td>paid</td><td>255000</td></tr>
<tr><td>1005</td><td>C02</td><td>2026-11-03</td><td>pending</td><td>85000</td></tr>
</tbody></table></div>
<h3>Satu pertanyaan, satu fungsi</h3>
<p>Semua fungsi ini dipakai di dalam <code>agg</code>, sama seperti <code>sum</code>. Hasil di kolom terakhir dihitung dari kelima baris sekaligus. Tutup dulu kolom itu, lalu coba jawab sendiri:</p>
<div class="tw"><table class="t"><thead><tr><th>Pertanyaannya</th><th>Fungsinya</th><th>Hasil</th></tr></thead><tbody>
<tr><td>Ada berapa pelanggan yang berbeda?</td><td><code>F.count_distinct("customer_id")</code></td><td>3</td></tr>
<tr><td>Berapa pesanan yang sudah dibayar?</td><td><code>F.count_if(F.col("status") == "paid")</code></td><td>3</td></tr>
<tr><td>Nomor pesanan mana yang nilainya paling besar?</td><td><code>F.max_by("order_id", "total_amount")</code></td><td>1004</td></tr>
<tr><td>Nomor pesanan mana yang nilainya paling kecil?</td><td><code>F.min_by("order_id", "total_amount")</code></td><td>1002</td></tr>
<tr><td>Siapa saja yang memesan, ditulis semua?</td><td><code>F.collect_list("customer_id")</code></td><td>[C01, C02, C01, C03, C02]</td></tr>
<tr><td>Siapa saja, tanpa pengulangan?</td><td><code>F.collect_set("customer_id")</code></td><td>[C01, C02, C03]</td></tr>
<tr><td>Berapa nilai pesanan yang di tengah-tengah?</td><td><code>F.median("total_amount")</code></td><td>85000.0</td></tr>
</tbody></table></div>
<ul>
<li><code>max_by(yang diambil, yang dibandingkan)</code>. Bahan pertama yang keluar sebagai jawaban, bahan kedua yang dicari paling besarnya. Kalau ada dua pesanan yang sama besarnya, tidak dijamin yang mana yang keluar.</li>
<li><code>count_if</code> menghitung baris yang syaratnya benar. Dengan ini kamu bisa menghitung yang dibayar tanpa membuang baris lain.</li>
<li><code>collect_list</code> dan <code>collect_set</code> menghasilkan satu sel berisi daftar. Urutan isinya tidak dijamin. Pakai untuk kelompok yang kecil, soalnya kelompok berisi jutaan baris jadi satu sel raksasa.</li>
<li><code>countDistinct</code> itu ejaan lama dari <code>count_distinct</code>. Artinya sama.</li>
</ul>
<h3>Digabung per hari</h3>
<pre class="py"><code>per_hari = orders.groupBy("order_date").agg(
    F.count_distinct("customer_id").alias("pelanggan"),
    F.count_if(F.col("status") == "paid").alias("dibayar"),
    F.max_by("order_id", "total_amount").alias("terbesar"),
    F.median("total_amount").alias("nilai_tengah"))</code></pre>
<div class="tw"><table class="t"><thead><tr><th>order_date</th><th>pelanggan</th><th>dibayar</th><th>terbesar</th><th>nilai_tengah</th></tr></thead><tbody>
<tr><td>2026-11-02</td><td>2</td><td>2</td><td>1001</td><td>100000.0</td></tr>
<tr><td>2026-11-03</td><td>3</td><td>1</td><td>1004</td><td>85000.0</td></tr>
</tbody></table></div>
<p>Coba periksa tanggal 3: nilainya 45.000, 85.000, dan 255.000. Kalau dijajarkan dari kecil ke besar, yang di tengah 85.000. Tanggal 2 cuma punya dua nilai, 30.000 dan 170.000. Tidak ada yang persis di tengah, jadi <code>median</code> mengambil rata-rata keduanya, 100.000.</p>
<h3>Rata-rata atau nilai tengah?</h3>
<p>Rata-rata kelima pesanan 117.000, padahal nilai tengahnya 85.000. Satu pesanan besar dari Citra menarik rata-ratanya ke atas. Kalau Bu Ratna bertanya “biasanya orang belanja berapa?”, nilai tengah lebih jujur.</p>
<h3>Pas atau kira-kira?</h3>
<p>Dua fungsi berikut menukar ketepatan dengan kecepatan. Untuk lima baris tidak ada gunanya. Untuk miliaran klik, bedanya terasa.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Hasil pas</th><th>Hasil kira-kira</th></tr></thead><tbody>
<tr><td>Banyaknya nilai yang berbeda</td><td><code>count_distinct</code></td><td><code>approx_count_distinct</code>. Bawaannya boleh meleset sekitar 5 persen. Batas itu diatur lewat <code>rsd</code>, dan nilai bawaannya <code>0.05</code>.</td></tr>
<tr><td>Nilai pada urutan tertentu</td><td><code>median</code></td><td><code>percentile_approx("total_amount", 0.5)</code>. Angka 0.5 berarti titik tengah, 0.9 berarti kira-kira 90 persen nilai ada di bawahnya.</td></tr>
<tr><td>Kapan dipakai</td><td>Laporan keuangan, tagihan, dan angka yang diaudit.</td><td>Dashboard pengunjung, di mana 1,02 juta dan 1 juta sama saja artinya.</td></tr>
</tbody></table></div>
<ul>
<li>Angka <code>rsd</code> bisa diperkecil supaya lebih teliti. Tapi kalau kamu butuh di bawah 0.01, dokumentasi Spark menyarankan kembali ke <code>count_distinct</code> karena lebih hemat.</li>
<li><code>percentile_approx</code> selalu mengembalikan nilai yang <b>benar-benar ada</b> di data. Untuk tanggal 2 hasilnya 30.000, bukan 100.000 seperti <code>median</code>.</li>
<li>Boleh minta beberapa titik sekaligus: <code>F.percentile_approx("total_amount", [0.5, 0.9])</code>.</li>
</ul>
<p>Di Spark SQL namanya sama, misalnya <code>MAX_BY(order_id, total_amount)</code> dan <code>COUNT_IF(status = 'paid')</code>. Yang berbeda cuma satu: <code>COUNT(DISTINCT customer_id)</code>.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Kata “approximate”, “an error of about 5 percent is acceptable”, atau “return the result as quickly as possible” di dekat hitungan nilai unik mengarah ke <code>approx_count_distinct</code>. Kata “exact” membatalkannya.</p></aside>`,
      ],
      cek: { q: "Bu Ratna bertanya, “Nomor pesanan yang paling mahal berapa?” Kode mana yang menjawabnya?", opsi: [
        { t: `F.max_by("total_amount", "order_id")`, kenapa: "Bahannya terbalik. Ini mengambil nilai rupiah dari nomor pesanan terbesar, yaitu 85.000 milik pesanan 1005." },
        { t: `F.max("total_amount")`, kenapa: "Hasilnya 255.000. Itu nilainya, sedangkan yang ditanyakan nomornya." },
        { t: `F.max_by("order_id", "total_amount")`, benar: true, kenapa: "Betul. Bahan pertama yang keluar, bahan kedua yang dibandingkan. Hasilnya 1004." },
        { t: `F.max("order_id")`, kenapa: "Hasilnya 1005, yaitu nomor yang paling besar. Nilainya cuma 85.000, jadi bukan yang paling mahal." },
      ] },
      latihan: ["fabric-03-30"],
    },
    {
      title: "Satu tabel berisi rincian, subtotal, dan total",
      topik: "rollup, cube, dan grouping sets",
      cakup: ["2.11"],
      isi: [
        `<p>Dimas membuat laporan penjualan per tanggal dan status. Di bawah setiap tanggal ia butuh subtotal, dan di paling bawah total semuanya. Selama ini ia menjalankan tiga kueri lalu menempelkannya di Excel.</p>
<p>Mulai dari yang sudah kamu bisa. <code>groupBy("order_date", "status")</code> pada lima pesanan pertama menghasilkan empat baris:</p>
<div class="tw"><table class="t"><thead><tr><th>order_date</th><th>status</th><th>revenue</th></tr></thead><tbody>
<tr><td>2026-11-02</td><td>paid</td><td>200000</td></tr>
<tr><td>2026-11-03</td><td>cancelled</td><td>45000</td></tr>
<tr><td>2026-11-03</td><td>paid</td><td>255000</td></tr>
<tr><td>2026-11-03</td><td>pending</td><td>85000</td></tr>
</tbody></table></div>
<p>Hitung dengan tangan: subtotal tanggal 2 berapa, tanggal 3 berapa, dan totalnya berapa? Sekarang ganti satu kata saja di kodenya:</p>
<pre class="py"><code>laporan = (orders
    .rollup("order_date", "status")
    .agg(F.sum("total_amount").alias("revenue"))
    .orderBy(F.col("order_date").asc_nulls_last(),
             F.col("status").asc_nulls_last()))</code></pre>
<div class="tw"><table class="t"><thead><tr><th>order_date</th><th>status</th><th>revenue</th><th>Artinya</th></tr></thead><tbody>
<tr><td>2026-11-02</td><td>paid</td><td>200000</td><td>Rincian</td></tr>
<tr><td>2026-11-02</td><td>NULL</td><td>200000</td><td>Subtotal 2 November</td></tr>
<tr><td>2026-11-03</td><td>cancelled</td><td>45000</td><td>Rincian</td></tr>
<tr><td>2026-11-03</td><td>paid</td><td>255000</td><td>Rincian</td></tr>
<tr><td>2026-11-03</td><td>pending</td><td>85000</td><td>Rincian</td></tr>
<tr><td>2026-11-03</td><td>NULL</td><td>385000</td><td>Subtotal 3 November</td></tr>
<tr><td>NULL</td><td>NULL</td><td>585000</td><td>Total semuanya</td></tr>
</tbody></table></div>
<p>Cara menghitung yang naik tingkat demi tingkat ini namanya <dfn>rollup</dfn>. Ia mulai dari rincian, lalu melepas kolom paling kanan satu per satu sampai habis. NULL di sini bukan data yang hilang. Artinya “semua”: semua status, atau semua tanggal.</p>
<p>Dua baris <code>asc_nulls_last()</code> menaruh subtotal di bawah rinciannya. Tanpa itu NULL naik ke atas, dan total muncul di baris pertama.</p>
<h3>Kalau subtotal per status juga dibutuhkan</h3>
<p>Di tabel tadi tidak ada jawaban untuk “total semua yang paid berapa?” Rollup cuma melepas kolom dari kanan. Untuk mendapat <b>semua kombinasi</b>, ganti dengan <dfn>cube</dfn>: <code>orders.cube("order_date", "status")</code>. Tujuh baris tadi tetap ada, ditambah tiga:</p>
<div class="tw"><table class="t"><thead><tr><th>order_date</th><th>status</th><th>revenue</th></tr></thead><tbody>
<tr><td>NULL</td><td>cancelled</td><td>45000</td></tr>
<tr><td>NULL</td><td>paid</td><td>455000</td></tr>
<tr><td>NULL</td><td>pending</td><td>85000</td></tr>
</tbody></table></div>
<h3>Kalau kamu mau memilih sendiri</h3>
<p>Kadang yang dibutuhkan cuma total per tanggal, total per status, dan total akhir, tanpa rinciannya. Sebutkan kombinasinya satu per satu dengan <dfn>grouping sets</dfn>:</p>
<pre class="py"><code>(orders
    .groupingSets([("order_date",), ("status",), ()], "order_date", "status")
    .agg(F.sum("total_amount").alias("revenue")))</code></pre>
<p>Kurung siku berisi daftar kombinasi. <code>("order_date",)</code> berarti per tanggal, dan komanya memang harus ada karena begitu cara Python menulis daftar berisi satu. <code>()</code> yang kosong berarti total semuanya. Sesudah daftar itu, sebutkan semua kolom pengelompoknya. Hasilnya enam baris: dua tanggal, tiga status, satu total.</p>
<p>Perintah <code>groupingSets</code> di DataFrame baru ada sejak Spark 4.0, jadi tersedia di Runtime 2.0. Di Runtime 1.3, pakai Spark SQL. Ketiganya dalam SQL:</p>
<pre class="sql"><code>SELECT order_date, status, SUM(total_amount) AS revenue
FROM orders
GROUP BY ROLLUP (order_date, status);
-- ganti baris terakhir untuk dua yang lain:
-- GROUP BY CUBE (order_date, status)
-- GROUP BY GROUPING SETS ((order_date), (status), ())</code></pre>
<div class="tw"><table class="t"><thead><tr><th>Cara</th><th>Yang dihitung</th><th>Baris di contoh ini</th></tr></thead><tbody>
<tr><td><code>groupBy</code></td><td>Rincian tanggal dan status saja.</td><td>4</td></tr>
<tr><td><code>rollup</code></td><td>Rincian, subtotal per tanggal, dan total.</td><td>7</td></tr>
<tr><td><code>cube</code></td><td>Rincian, subtotal per tanggal, subtotal per status, dan total.</td><td>10</td></tr>
<tr><td>grouping sets</td><td>Cuma kombinasi yang kamu tulis.</td><td>6</td></tr>
</tbody></table></div>
<ul>
<li>Untuk tiga kolom, rollup menghitung 4 tingkat dan cube menghitung 8 kombinasi. Rumusnya n + 1 dan 2 pangkat n. Makin banyak kolom, cube makin berat.</li>
<li>Urutan kolom penting di rollup. <code>rollup("status", "order_date")</code> memberi subtotal per status, bukan per tanggal. Di cube urutannya tidak berpengaruh.</li>
</ul>
<h3>NULL yang berarti “semua” atau NULL yang memang kosong?</h3>
<p>Kalau ada pesanan yang statusnya memang kosong, barisnya terlihat sama dengan subtotal. Tambahkan <code>F.grouping("status").alias("is_subtotal")</code> di dalam <code>agg</code>. Isinya 1 untuk baris subtotal dan 0 untuk baris data biasa. <code>F.grouping_id()</code> memberi satu angka yang mewakili tingkatnya, berguna kalau kolomnya banyak.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Menjumlahkan lagi kolom <code>revenue</code> dari hasil rollup. Setiap rupiah ada di rincian, di subtotal, dan di total, jadi 585.000 berubah menjadi 1.755.000. Hasil rollup untuk ditampilkan, bukan untuk dijumlahkan ulang.</p></aside>`,
      ],
      cek: { q: "Laporan butuh total per wilayah dan kota, subtotal per wilayah, dan total akhir. Total per kota lintas wilayah tidak dibutuhkan. Mana yang pas?", opsi: [
        { t: `cube("region", "city")`, kenapa: "Semua yang diminta memang ada, tapi ditambah total per kota yang tidak dibutuhkan. Kerjanya juga lebih berat." },
        { t: `rollup("region", "city")`, benar: true, kenapa: "Betul. Rollup melepas kolom dari kanan: rincian, lalu per wilayah, lalu total akhir." },
        { t: `rollup("city", "region")`, kenapa: "Urutannya terbalik. Yang dilepas lebih dulu region, jadi subtotalnya per kota, bukan per wilayah." },
      ] },
      latihan: ["fabric-03-32"],
    },
    {
      title: "Pesanan terakhir tiap pelanggan, lengkap dengan statusnya",
      topik: "Window function: row_number, rank, dan dense_rank",
      cakup: ["2.9","2.12"],
      isi: [
        `<p>Bu Ratna minta pesanan <b>terakhir</b> dari tiap pelanggan, lengkap dengan nilai dan statusnya. Kamu mencoba <code>groupBy("customer_id")</code> dengan <code>max("order_date")</code>. Tanggalnya dapat, tapi nomor pesanan dan statusnya hilang karena barisnya sudah diringkas.</p>
<p>Coba kerjakan dengan pensil saja. Kelompokkan keenam pesanan per pelanggan, urutkan dari yang terbaru, lalu beri nomor:</p>
<div class="tw"><table class="t"><thead><tr><th>customer_id</th><th>order_id</th><th>order_date</th><th>status</th><th>nomor</th></tr></thead><tbody>
<tr><td>C01</td><td>1006</td><td>2026-11-04</td><td>paid</td><td><b>1</b></td></tr>
<tr><td>C01</td><td>1003</td><td>2026-11-03</td><td>cancelled</td><td>2</td></tr>
<tr><td>C01</td><td>1001</td><td>2026-11-02</td><td>paid</td><td>3</td></tr>
<tr><td>C02</td><td>1005</td><td>2026-11-03</td><td>pending</td><td><b>1</b></td></tr>
<tr><td>C02</td><td>1002</td><td>2026-11-02</td><td>paid</td><td>2</td></tr>
<tr><td>C03</td><td>1004</td><td>2026-11-03</td><td>paid</td><td><b>1</b></td></tr>
</tbody></table></div>
<p>Tinggal ambil yang nomornya 1. Perhatikan, waktu memberi nomor tidak ada baris yang hilang. Hitungan yang melihat kelompoknya tapi tetap menjawab di <b>setiap baris</b> namanya <dfn>window function</dfn>. Window berarti jendela: dari tiap baris, fungsi ini mengintip baris-baris lain di kelompoknya.</p>
<pre class="py"><code>from pyspark.sql.window import Window
w = (Window.partitionBy("customer_id")
           .orderBy(F.col("order_date").desc(), F.col("order_id").desc()))
terakhir = (orders
    .withColumn("rn", F.row_number().over(w))
    .filter(F.col("rn") == 1)
    .drop("rn"))</code></pre>
<ul>
<li>Baris pertama mengambil alat <code>Window</code> dari lemarinya.</li>
<li><code>w</code> berisi aturan mengintipnya: dibagi per pelanggan, lalu diurutkan dari tanggal terbaru.</li>
<li><dfn>row_number</dfn> memberi nomor 1, 2, 3 menurut aturan itu. Kata <code>over(w)</code> berarti “hitung dengan jendela w”.</li>
<li>Dua baris terakhir mengambil nomor 1, lalu membuang kolom nomornya.</li>
</ul>
<p>Hasilnya tiga baris utuh: 1006 untuk Andi, 1005 untuk Budi, dan 1004 untuk Citra.</p>
<p>Kenapa ada <code>order_id</code> sebagai urutan kedua? Kalau Andi memesan dua kali di hari yang sama, tanggalnya seri. Tanpa pemecah seri, yang mendapat nomor 1 bisa berganti-ganti setiap kali dijalankan.</p>
<h3>Masalah kiriman dobel tadi, selesai</h3>
<p>Ingat <code>shipments_raw</code> dengan empat baris untuk dua kiriman? Pola yang sama mengambil status terbarunya:</p>
<pre class="py"><code>w = Window.partitionBy("shipment_id").orderBy(F.col("event_time").desc())
status_terkini = (shipments_raw
    .withColumn("rn", F.row_number().over(w))
    .filter(F.col("rn") == 1)
    .drop("rn"))</code></pre>
<p>S-9001 tersisa satu baris dengan status DELIVERED. Dua baris S-9002 isinya sama persis, jadi yang mana pun terpilih, hasilnya sama. Baris yang waktunya kosong tidak akan terpilih selama ada yang terisi, karena urut turun menaruh NULL paling bawah.</p>
<h3>Bentuk SQL-nya</h3>
<pre class="sql"><code>SELECT order_id, customer_id, order_date, status
FROM (
    SELECT *, ROW_NUMBER() OVER (
        PARTITION BY customer_id
        ORDER BY order_date DESC, order_id DESC) AS rn
    FROM orders
) AS bernomor
WHERE rn = 1</code></pre>
<p>Kuerinya dua lapis. Lapis dalam memberi nomor, lapis luar mengambil nomor 1. Harus begitu, soalnya <code>WHERE</code> dikerjakan sebelum nomor urutnya ada.</p>
<h3>Kalau ada yang seri</h3>
<p>Sekarang keenam pesanan diurutkan menurut tanggal saja, tanpa dibagi per pelanggan. Banyak yang seri. Tiga fungsi peringkat memperlakukannya dengan cara berbeda. Nama yang ketiga <dfn>dense_rank</dfn>, <i>dense</i> artinya rapat.</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>order_date</th><th>row_number</th><th>rank</th><th>dense_rank</th></tr></thead><tbody>
<tr><td>1001</td><td>2026-11-02</td><td>1</td><td>1</td><td>1</td></tr>
<tr><td>1002</td><td>2026-11-02</td><td>2</td><td>1</td><td>1</td></tr>
<tr><td>1003</td><td>2026-11-03</td><td>3</td><td>3</td><td>2</td></tr>
<tr><td>1004</td><td>2026-11-03</td><td>4</td><td>3</td><td>2</td></tr>
<tr><td>1005</td><td>2026-11-03</td><td>5</td><td>3</td><td>2</td></tr>
<tr><td>1006</td><td>2026-11-04</td><td>6</td><td>6</td><td>3</td></tr>
</tbody></table></div>
<div class="tw"><table class="t"><thead><tr><th>Fungsi</th><th>Kalau seri</th><th>Pakai kalau</th></tr></thead><tbody>
<tr><td><code>F.row_number()</code></td><td>Tetap diberi nomor berbeda. Siapa yang duluan tidak dijamin, kecuali ada pemecah seri.</td><td>Harus tepat satu baris per kelompok.</td></tr>
<tr><td><code>F.rank()</code></td><td>Nomornya sama, lalu nomor berikutnya <b>melompat</b>. Dua juara 1, tidak ada juara 2.</td><td>Peringkat seperti lomba.</td></tr>
<tr><td><code>F.dense_rank()</code></td><td>Nomornya sama, nomor berikutnya <b>tidak melompat</b>.</td><td>“Ambil tiga nilai tertinggi yang berbeda.”</td></tr>
</tbody></table></div>
<aside class="soal"><p><b>Di soal ujian.</b> “Return exactly one row per customer” berarti <code>row_number</code>. Kalau pilihan jawabannya memakai <code>rank</code>, pelanggan dengan dua pesanan di tanggal yang sama bisa keluar dua baris.</p></aside>`,
      ],
      cek: { q: `Kopi Gayo terjual 6, Gula Aren 1, Teh Melati 1, dan produk baru Sirup Jahe 0. Kamu memakai <code>rank()</code> dari yang terbanyak. Sirup Jahe dapat nomor berapa?`, opsi: [
        { t: "Nomor 4, karena ada tiga produk yang berada di atasnya.", benar: true, kenapa: "Betul. Urutannya 1, 2, 2, lalu 4. Nomor 3 dilompati karena dua produk berbagi nomor 2." },
        { t: "Nomor 3, karena rank memberi nomor berurutan tanpa ada yang dilompati.", kenapa: "Yang tidak melompat itu dense_rank. Dengan rank, nomor setelah yang seri dilompati." },
        { t: "Nomor 2, karena yang jumlahnya di bawah juara pertama dianggap satu kelompok.", kenapa: "Nomor yang sama cuma untuk nilai yang persis sama. Gula Aren dan Teh Melati seri di angka 1, sedangkan Sirup Jahe angkanya 0." },
      ] },
      latihan: ["fabric-03-35"],
    },
    {
      title: "Belanja Andi makin naik atau makin turun?",
      topik: "lag, lead, nilai pengganti, dan IGNORE NULLS",
      cakup: ["2.9","2.12"],
      isi: [
        `<p>Bu Ratna penasaran dengan Andi. “Dia kan langganan. Belanjanya makin naik atau makin turun?” Andi punya tiga pesanan: 170.000, lalu 45.000, lalu 145.000.</p>
<p>Dengan tangan, kamu menghitungnya sambil melirik angka sebelumnya. Dari 170.000 ke 45.000 turun 125.000. Dari 45.000 ke 145.000 naik 100.000. Jadi yang dibutuhkan cuma satu: tiap baris harus bisa melihat baris sebelumnya.</p>
<p>Ada pasangan fungsi untuk itu. <code>lag</code> (tertinggal) mengambil nilai dari baris <b>sebelumnya</b>. <code>lead</code> (mendahului) mengambil nilai dari baris <b>sesudahnya</b>.</p>
<pre class="py"><code>w = Window.partitionBy("customer_id").orderBy("order_date", "order_id")
naik_turun = (orders
    .withColumn("sebelumnya", F.lag("total_amount").over(w))
    .withColumn("berikutnya", F.lead("total_amount").over(w))
    .withColumn("selisih", F.col("total_amount") - F.col("sebelumnya")))</code></pre>
<p>Jendelanya dibagi per pelanggan dan diurutkan dari yang paling lama. Urutannya penting, karena kata “sebelumnya” baru punya arti kalau barisnya berurut.</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>total_amount</th><th>sebelumnya</th><th>berikutnya</th><th>selisih</th></tr></thead><tbody>
<tr><td>1001 (Andi)</td><td>170000</td><td>NULL</td><td>45000</td><td>NULL</td></tr>
<tr><td>1003 (Andi)</td><td>45000</td><td>170000</td><td>145000</td><td>-125000</td></tr>
<tr><td>1006 (Andi)</td><td>145000</td><td>45000</td><td>NULL</td><td>100000</td></tr>
<tr><td>1002 (Budi)</td><td>30000</td><td>NULL</td><td>85000</td><td>NULL</td></tr>
<tr><td>1005 (Budi)</td><td>85000</td><td>30000</td><td>NULL</td><td>55000</td></tr>
<tr><td>1004 (Citra)</td><td>255000</td><td>NULL</td><td>NULL</td><td>NULL</td></tr>
</tbody></table></div>
<p>Pesanan pertama tiap orang tidak punya “sebelumnya”, jadi isinya NULL. Pesanan 1002 milik Budi juga begitu, walaupun di atasnya ada baris milik Andi. Jendelanya dibagi per pelanggan, jadi Spark tidak pernah mengintip milik orang lain.</p>
<h3>Dua bahan tambahan</h3>
<ul>
<li><code>F.lag("total_amount", 2)</code> mundur dua baris. Kalau tidak ditulis, jaraknya satu.</li>
<li><code>F.lag("total_amount", 1, 0)</code> memakai 0 kalau baris sebelumnya tidak ada. Hati-hati, selisih pesanan pertama Andi jadi naik 170.000. Kalau NULL lebih jujur, biarkan NULL.</li>
</ul>
<pre class="sql"><code>SELECT order_id, total_amount,
       LAG(total_amount) OVER (
           PARTITION BY customer_id
           ORDER BY order_date, order_id) AS sebelumnya
FROM orders</code></pre>
<p>Kegunaan lainnya: menghitung jarak hari antarpesanan dengan <code>F.datediff("order_date", F.lag("order_date").over(w))</code>, atau mencari kiriman yang statusnya berubah dengan membandingkan status baris ini dan baris sebelumnya.</p>
<h3>Kalau baris sebelumnya kosong</h3>
<p>Pegawai gudang lupa mencatat stok kopi dua hari. Tanggal 4 kamu ingin tahu: stok terakhir yang tercatat sebelum hari ini berapa?</p>
<pre class="sql"><code>SELECT tanggal, stok,
       LAG(stok) OVER (ORDER BY tanggal) AS lag_biasa,
       LAG(stok) IGNORE NULLS OVER (ORDER BY tanggal) AS lag_terisi
FROM stok_kopi</code></pre>
<div class="tw"><table class="t"><thead><tr><th>tanggal</th><th>stok</th><th>lag_biasa</th><th>lag_terisi</th></tr></thead><tbody>
<tr><td>2026-11-01</td><td>40</td><td>NULL</td><td>NULL</td></tr>
<tr><td>2026-11-02</td><td>NULL</td><td>40</td><td>40</td></tr>
<tr><td>2026-11-03</td><td>NULL</td><td>NULL</td><td>40</td></tr>
<tr><td>2026-11-04</td><td>25</td><td>NULL</td><td>40</td></tr>
</tbody></table></div>
<p>Lihat baris terakhir. <code>LAG</code> biasa mundur satu baris, dan kebetulan baris itu kosong. Dengan <code>IGNORE NULLS</code>, artinya “abaikan yang kosong”, Spark terus mundur sampai ketemu yang terisi, yaitu 40.</p>
<p><code>IGNORE NULLS</code> cuma berlaku untuk <b>lima fungsi</b>. Untuk yang lain, misalnya <code>SUM</code> atau <code>ROW_NUMBER</code>, ia tidak bisa dipakai. Kalau tidak ditulis, bawaannya <code>RESPECT NULLS</code>: yang kosong ikut dihitung sebagai baris.</p>
<div class="tw"><table class="t"><thead><tr><th>Fungsi</th><th>Yang diambil</th></tr></thead><tbody>
<tr><td><code>LAG(kolom, n)</code></td><td>Nilai dari n baris sebelumnya.</td></tr>
<tr><td><code>LEAD(kolom, n)</code></td><td>Nilai dari n baris sesudahnya.</td></tr>
<tr><td><code>FIRST_VALUE(kolom)</code></td><td>Nilai pertama di jendelanya.</td></tr>
<tr><td><code>LAST_VALUE(kolom)</code></td><td>Nilai terakhir di jendelanya.</td></tr>
<tr><td><code>NTH_VALUE(kolom, n)</code></td><td>Nilai dari baris ke-n di jendelanya.</td></tr>
</tbody></table></div>
<p>Di PySpark, tiga yang terakhir punya setelan <code>ignoreNulls</code>, contohnya <code>F.last_value("stok", ignoreNulls=True)</code>. Untuk <code>lag</code> dan <code>lead</code>, tulis bentuk SQL-nya lewat <code>selectExpr</code> atau <code>spark.sql</code>.</p>
<aside class="soal"><p><b>Di soal ujian.</b> “Compare each row with the previous row” mengarah ke <code>lag</code>. Kalau pilihannya <code>lead</code> dengan urutan menurun, periksa pelan-pelan: di data yang diurutkan dari terbaru, baris “sesudahnya” justru kejadian yang lebih lama.</p></aside>`,
      ],
      cek: { q: `Hasil <code>lag</code> untuk pesanan 1002, pesanan pertama Budi, adalah NULL. Padahal di tabel ada pesanan 1001 milik Andi di hari yang sama. Kenapa tidak diambil?`, opsi: [
        { t: "Karena lag selalu mengosongkan baris yang nilainya lebih kecil dari baris di atasnya.", kenapa: "lag tidak melihat besar kecilnya nilai. Ia cuma mundur satu baris menurut urutan jendelanya." },
        { t: "Karena jendelanya dibagi per pelanggan, dan Budi belum punya pesanan sebelumnya.", benar: true, kenapa: "Betul. partitionBy membuat setiap pelanggan punya barisannya sendiri. Di barisan Budi, 1002 paling depan." },
        { t: "Karena dua pesanan di tanggal yang sama dianggap seri, jadi dua-duanya dikosongkan.", kenapa: "Seri tanggal tidak mengosongkan apa pun. Lagi pula, 1001 dan 1002 berada di barisan pelanggan yang berbeda." },
      ] },
      latihan: ["fabric-03-36"],
    },
    {
      title: "Target Rp500.000 tercapai di pesanan yang mana?",
      topik: "Total berjalan, bingkai ROWS dan RANGE, dan rata-rata bergerak",
      cakup: ["2.11","2.9"],
      isi: [
        `<p>Bu Ratna memasang target Rp500.000 untuk lima pesanan pertama, dan ingin tahu di pesanan mana target itu tercapai. Kalau kamu menjumlahkan sambil jalan, urutannya 170.000, lalu 200.000, lalu berapa?</p>
<pre class="py"><code>w = (Window.orderBy("order_date", "order_id")
           .rowsBetween(Window.unboundedPreceding, Window.currentRow))
berjalan = orders.withColumn("sampai_sini", F.sum("total_amount").over(w))</code></pre>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>order_date</th><th>total_amount</th><th>sampai_sini</th></tr></thead><tbody>
<tr><td>1001</td><td>2026-11-02</td><td>170000</td><td>170000</td></tr>
<tr><td>1002</td><td>2026-11-02</td><td>30000</td><td>200000</td></tr>
<tr><td>1003</td><td>2026-11-03</td><td>45000</td><td>245000</td></tr>
<tr><td>1004</td><td>2026-11-03</td><td>255000</td><td><b>500000</b></td></tr>
<tr><td>1005</td><td>2026-11-03</td><td>85000</td><td>585000</td></tr>
</tbody></table></div>
<p>Target tercapai persis di pesanan 1004. <code>F.sum</code> yang biasanya meringkas sekarang menjawab di setiap baris, karena memakai <code>.over(w)</code>.</p>
<p>Yang baru di sini <code>rowsBetween</code>. Ia menentukan <b>baris mana saja yang ikut dijumlahkan</b>, dilihat dari baris yang sedang dihitung. Kumpulan baris itu disebut bingkai, dalam bahasa Inggris <i>frame</i>. Bingkai di atas dibaca “dari baris paling awal sampai baris ini”.</p>
<pre class="sql"><code>SELECT order_id, total_amount,
       SUM(total_amount) OVER (
           ORDER BY order_date, order_id
           ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS sampai_sini
FROM orders</code></pre>
<p><i>Unbounded preceding</i> artinya “sebelumnya, tanpa batas”. <i>Current row</i> artinya “baris ini”.</p>
<h3>Dimas menulis lebih pendek, angkanya melompat</h3>
<p>Dimas cuma menulis <code>SUM(total_amount) OVER (ORDER BY order_date)</code>. Tidak ada error, tapi bandingkan:</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>order_date</th><th>Punyamu (ROWS)</th><th>Punya Dimas (RANGE)</th></tr></thead><tbody>
<tr><td>1001</td><td>2026-11-02</td><td>170000</td><td>200000</td></tr>
<tr><td>1002</td><td>2026-11-02</td><td>200000</td><td>200000</td></tr>
<tr><td>1003</td><td>2026-11-03</td><td>245000</td><td>585000</td></tr>
<tr><td>1004</td><td>2026-11-03</td><td>500000</td><td>585000</td></tr>
<tr><td>1005</td><td>2026-11-03</td><td>585000</td><td>585000</td></tr>
</tbody></table></div>
<p>Kalau ada <code>ORDER BY</code> tapi bingkainya tidak ditulis, Spark memakai <code>RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code>. Bedanya ada di kata pertamanya:</p>
<ul>
<li><code>ROWS</code> menghitung <b>baris demi baris</b>.</li>
<li><code>RANGE</code> melihat <b>nilai urutannya</b>. Semua baris yang tanggalnya sama dengan baris ini ikut sekaligus.</li>
</ul>
<p>Tiga pesanan tanggal 3 punya tanggal yang sama, jadi ketiganya langsung mendapat total sampai akhir hari itu. Kalau yang kamu mau memang “total sampai akhir hari”, <code>RANGE</code> tidak salah. Untuk hitungan per baris, tulis <code>ROWS</code>.</p>
<h3>Bingkai yang dipakai</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang ditulis setelah OVER</th><th>Baris yang ikut dihitung</th></tr></thead><tbody>
<tr><td>Tanpa <code>ORDER BY</code></td><td>Semua baris di kelompoknya.</td></tr>
<tr><td><code>ORDER BY</code> tanpa bingkai</td><td>Dari awal sampai baris ini, termasuk semua yang nilainya seri dengan baris ini.</td></tr>
<tr><td><code>ROWS UNBOUNDED PRECEDING</code></td><td>Dari awal sampai baris ini. Kalau <b>akhir bingkai tidak ditulis, bawaannya CURRENT ROW</b>.</td></tr>
<tr><td><code>ROWS BETWEEN 1 PRECEDING AND CURRENT ROW</code></td><td>Satu baris sebelumnya dan baris ini.</td></tr>
<tr><td><code>ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING</code></td><td>Satu baris sebelum, baris ini, dan satu baris sesudahnya. <i>Following</i> artinya sesudahnya.</td></tr>
<tr><td><code>ROWS BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING</code></td><td>Dari baris ini sampai baris terakhir.</td></tr>
</tbody></table></div>
<p>Di PySpark, angka minus berarti sebelumnya dan angka biasa berarti sesudahnya. Jadi “satu baris sebelumnya dan baris ini” ditulis <code>.rowsBetween(-1, Window.currentRow)</code>. Untuk <code>RANGE</code> ada <code>.rangeBetween(...)</code>.</p>
<h3>Tiga kegunaan lain</h3>
<ul>
<li><b>Rata-rata bergerak.</b> <code>AVG</code> dengan <code>ORDER BY order_date, order_id</code> dan bingkai <code>ROWS BETWEEN 1 PRECEDING AND CURRENT ROW</code> menghasilkan 170.000, 100.000, 37.500, 150.000, dan 170.000. Tiap angka adalah rata-rata pesanan itu dengan satu pesanan sebelumnya. Naik turunnya jadi lebih halus.</li>
<li><b>Porsi terhadap total.</b> <code>SUM(total_amount) OVER (PARTITION BY order_date)</code> menaruh total hari itu di setiap baris. Pesanan 1001 bernilai 170.000 dari 200.000, berarti 85 persen penjualan hari itu.</li>
<li><b>Mengisi yang kosong dengan nilai terakhir.</b> Ingat stok kopi 40, kosong, kosong, 25? Kode di bawah mengubahnya menjadi 40, 40, 40, 25.</li>
</ul>
<pre class="py"><code>w = (Window.orderBy("tanggal")
           .rowsBetween(Window.unboundedPreceding, Window.currentRow))
stok_isi = stok_kopi.withColumn(
    "stok_terakhir", F.last_value("stok", ignoreNulls=True).over(w))</code></pre>
<aside class="jebak"><p><b>Yang sering salah.</b> Memakai <code>LAST_VALUE</code> tanpa bingkai lalu berharap mendapat nilai terakhir di kelompoknya. Bingkai bawaannya berhenti di baris ini, jadi yang keluar nilai baris ini sendiri, atau baris lain yang seri dengannya. Tulis bingkainya sampai <code>UNBOUNDED FOLLOWING</code>.</p></aside>
<aside class="tips"><p>Contoh di atas tidak dibagi per kelompok, jadi semua baris harus dikumpulkan di satu executor. Untuk lima baris tidak masalah. Untuk tabel besar, bagi dulu, misalnya per toko atau per pelanggan.</p></aside>`,
      ],
      cek: { q: `Dengan <code>SUM(total_amount) OVER (ORDER BY order_date)</code>, pesanan 1003 menampilkan 585.000, padahal kamu mengharapkan 245.000. Kenapa?`, opsi: [
        { t: "Karena tanpa PARTITION BY, SUM selalu menjumlahkan seluruh isi tabel di setiap baris.", kenapa: "Kalau begitu, pesanan 1001 juga harus menampilkan 585.000. Nyatanya 200.000, jadi hitungannya tetap berjalan menurut tanggal." },
        { t: "Karena pesanan 1003 dibatalkan, jadi Spark mengambil total dari baris berikutnya.", kenapa: "SUM tidak tahu arti kolom status. Pesanan yang batal tetap ikut dijumlahkan kalau tidak kamu saring." },
        { t: "Karena tanpa bingkai, semua baris yang tanggalnya sama ikut dijumlahkan sekaligus.", benar: true, kenapa: "Betul. Bawaannya RANGE, yang melihat nilai urutan. Tulis ROWS dan tambahkan order_id di ORDER BY untuk hitungan per baris." },
      ] },
      latihan: ["fabric-03-38"],
    },
    {
      title: "Kemarin jalan, hari ini gagal dengan kode yang sama",
      topik: "saveAsTable, write mode, save, dan letak tabelnya",
      cakup: ["2.9"],
      isi: [
        `<p>Kemarin kamu menyimpan hasil olahan menjadi tabel. Pagi ini notebook yang sama dijalankan lagi, dan berhenti dengan pesan bahwa tabelnya sudah ada.</p>
<pre class="py"><code>orders_rapi.write.format("delta").saveAsTable("orders_clean")</code></pre>
<p>Dibaca: ambil <code>orders_rapi</code>, tulis dalam bentuk Delta, dan simpan sebagai tabel bernama <code>orders_clean</code>. Perintah terakhir itu namanya <dfn>saveAsTable</dfn>. Tabelnya langsung terdaftar di default lakehouse sebagai managed table (<a href="#fabric-02">Bab 3</a>).</p>
<p>Yang belum kamu jawab: kalau tabelnya sudah ada, isinya mau diapakan? Spark memilih yang paling hati-hati, yaitu berhenti. Jawabanmu untuk pertanyaan itu disebut <dfn>write mode</dfn>, dan ditulis dengan <code>.mode(...)</code>.</p>
<h3>Empat jawaban</h3>
<p>Misalkan <code>orders_clean</code> berisi 5 baris, dan kamu menulis 1 baris baru, pesanan 1006. Berapa isi tabelnya sesudah itu?</p>
<div class="tw"><table class="t"><thead><tr><th>Mode</th><th>Yang terjadi</th><th>Isi tabel</th></tr></thead><tbody>
<tr><td>Tidak ditulis, <code>error</code>, atau <code>errorifexists</code></td><td>Berhenti dengan error. Ini bawaannya.</td><td>5 baris</td></tr>
<tr><td><dfn>append</dfn></td><td>Baris baru ditambahkan di bawah yang lama.</td><td>6 baris</td></tr>
<tr><td><dfn>overwrite</dfn></td><td>Isi lama diganti seluruhnya dengan yang baru.</td><td>1 baris</td></tr>
<tr><td><code>ignore</code></td><td>Tidak menulis apa pun, dan tidak ada error.</td><td>5 baris</td></tr>
</tbody></table></div>
<pre class="py"><code>(orders_rapi.write
    .format("delta")
    .mode("overwrite")
    .saveAsTable("orders_clean"))</code></pre>
<div class="tw"><table class="t"><thead><tr><th>Mode</th><th>Pakai kalau</th><th>Hati-hati</th></tr></thead><tbody>
<tr><td><code>append</code></td><td>Yang datang memang cuma baris baru, misalnya kiriman hari ini.</td><td>Kalau notebook-nya dijalankan dua kali, barisnya masuk dua kali.</td></tr>
<tr><td><code>overwrite</code></td><td>Tabelnya dihitung ulang dari awal setiap kali, misalnya ringkasan harian. Aman dijalankan berkali-kali.</td><td>Kalau yang ditulis cuma sebagian data, sisanya hilang dari tabel.</td></tr>
<tr><td><code>errorifexists</code></td><td>Membuat tabel pertama kali dan ingin yakin tidak menimpa apa pun.</td><td>Gagal di jalan kedua.</td></tr>
<tr><td><code>ignore</code></td><td>Membuat tabel cuma kalau belum ada.</td><td>Data barumu dilewati diam-diam.</td></tr>
</tbody></table></div>
<p>Dengan <code>append</code> lewat <code>saveAsTable</code>, kolomnya dicocokkan lewat <b>nama</b>. Ada juga perintah <code>insertInto</code>, dan itu mencocokkan lewat <b>posisi</b>. Kalau urutan kolomnya berbeda, yang kedua bisa menukar isinya tanpa error.</p>
<h3>Mau disimpan di mana?</h3>
<div class="tw"><table class="t"><thead><tr><th>Kode</th><th>Letaknya</th><th>Jadi apa</th></tr></thead><tbody>
<tr><td><code>saveAsTable("orders_clean")</code></td><td>Tables folder di default lakehouse. Kalau lakehouse-nya memakai schema, masuk ke <code>dbo</code>.</td><td>Managed table. Bisa dibaca lewat SQL analytics endpoint.</td></tr>
<tr><td><code>saveAsTable("sales.orders_clean")</code></td><td>Schema <code>sales</code>. Cuma untuk lakehouse yang memakai schema.</td><td>Managed table di schema itu.</td></tr>
<tr><td><code>save("Tables/dbo/orders_clean")</code></td><td>Folder tabel ditulis langsung. Bentuk dengan <code>dbo</code> ini <b>cuma untuk lakehouse dengan schema</b>. Tanpa schema, tulis <code>save("Tables/orders_clean")</code>.</td><td>Berkas Delta di Tables folder, lalu Fabric mendaftarkannya sebagai tabel.</td></tr>
<tr><td><code>write.parquet("Files/ekspor/orders")</code></td><td>Files folder.</td><td>Cuma berkas. Tidak jadi tabel dan tidak muncul di SQL analytics endpoint.</td></tr>
<tr><td><code>saveAsTable("orders_ext", path="Files/ext/orders")</code></td><td>Namanya terdaftar, datanya di folder pilihanmu.</td><td>Unmanaged table (<a href="#fabric-02">Bab 3</a>). Tidak muncul di SQL analytics endpoint.</td></tr>
</tbody></table></div>
<p>Untuk hampir semua kebutuhan, <code>saveAsTable</code> yang paling aman, karena kamu tidak perlu menghafal alamat foldernya.</p>
<h3>Bentuk SQL-nya</h3>
<pre class="sql"><code>CREATE OR REPLACE TABLE daily_sales AS
SELECT order_date, SUM(total_amount) AS revenue
FROM orders
WHERE status = 'paid'
GROUP BY order_date</code></pre>
<p>Ini setara dengan mode <code>overwrite</code>: tabelnya dibuat, atau diganti kalau sudah ada, dalam satu langkah. Selama penggantian, pembaca lain tetap melihat isi lama. Kalau kamu menghapus tabelnya dulu dengan <code>DROP TABLE</code> lalu membuatnya lagi, ada jeda tanpa tabel, dan riwayat versinya ikut hilang.</p>
<aside class="tips"><p>Setiap penulisan ke tabel Delta jadi satu <b>versi baru</b> di transaction log (<a href="#fabric-00">Bab 1</a>). Kalau penulisannya gagal di tengah jalan, tidak ada versi baru, dan pembaca tetap melihat versi sebelumnya.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> “Users must be able to query the data by using T-SQL” berarti datanya harus jadi tabel Delta di Tables folder. Pilihan yang menulis Parquet atau CSV ke Files bisa kamu coret.</p></aside>`,
      ],
      cek: { q: `Tabel <code>daily_sales</code> dihitung ulang dari seluruh pesanan setiap malam. Isinya harus sama dengan hitungan terakhir, walaupun notebook-nya sesekali dijalankan dua kali. Mode mana yang cocok?`, opsi: [
        { t: "overwrite, supaya isi lama diganti seluruhnya dengan hasil terbaru.", benar: true, kenapa: "Betul. Hasil hitungannya selalu lengkap, jadi mengganti semuanya aman. Dijalankan dua kali pun isinya sama." },
        { t: "append, supaya hasil malam ini ditambahkan di bawah hasil kemarin.", kenapa: "Hasil malam ini sudah memuat semua tanggal. Kalau ditambahkan, tanggal yang sama tercatat berkali-kali." },
        { t: "ignore, supaya notebook-nya tidak gagal saat tabelnya sudah ada.", kenapa: "Memang tidak gagal, tapi tidak menulis apa-apa juga. Mulai malam kedua, angkanya tidak pernah diperbarui." },
      ] },
      latihan: ["fabric-03-40"],
    },
    {
      title: "Kolom category hilang setelah folder Kopi dibaca",
      topik: "partitionBy, folder kolom=nilai, dan kapan partisi berguna",
      cakup: ["2.9"],
      isi: [
        `<p>Dimas cuma butuh produk kopi. Ia menemukan folder bernama <code>category=Kopi</code>, membacanya, dan datanya muncul. Tapi kolom <code>category</code> tidak ada, padahal kemarin kamu yakin sudah menyimpannya.</p>
<p>Ini cara kamu menyimpannya kemarin:</p>
<pre class="py"><code>(products.write
    .partitionBy("category")
    .mode("overwrite")
    .parquet("Files/products_by_category"))</code></pre>
<p>Baris kedua berarti “pisahkan berkasnya menurut isi kolom category”. Di folder hasilnya terlihat begini:</p>
<pre class="file"><code>Files/products_by_category/
    category=Bahan/   berkas Parquet berisi K03
    category=Kopi/    berkas Parquet berisi K01
    category=Teh/     berkas Parquet berisi K02</code></pre>
<p>Satu potongan seperti itu disebut <dfn>partition</dfn>, dan perintah yang membuatnya <dfn>partitionBy</dfn>. Nama foldernya selalu <code>kolom=nilai</code>. Karena nilainya sudah tertulis di nama folder, Spark tidak menulisnya lagi di dalam berkas. Itulah yang dialami Dimas: ia masuk langsung ke folder Kopi, jadi yang dilihatnya cuma isi berkas.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibaca</th><th>Kolom yang muncul</th></tr></thead><tbody>
<tr><td><code>spark.read.parquet("Files/products_by_category")</code></td><td><code>product_id</code>, <code>name</code>, <code>price</code>, <code>category</code></td></tr>
<tr><td><code>spark.read.parquet("Files/products_by_category/category=Kopi")</code></td><td><code>product_id</code>, <code>name</code>, <code>price</code></td></tr>
</tbody></table></div>
<h3>Cara membacanya yang benar</h3>
<pre class="py"><code>kopi = (spark.read
    .parquet("Files/products_by_category")
    .filter(F.col("category") == "Kopi"))</code></pre>
<p>Baca folder paling atas, lalu saring. Spark mengenali nama-nama foldernya, mengembalikannya sebagai kolom, dan cuma membuka folder Kopi. Jadi cara ini tidak lebih boros.</p>
<p>Dua jalan lain kalau kamu terpaksa membaca folder dalamnya:</p>
<ul>
<li>Beri tahu Spark di mana folder paling atasnya: <code>spark.read.option("basePath", "Files/products_by_category").parquet("Files/products_by_category/category=Kopi")</code>. Kolomnya muncul lagi.</li>
<li>Tambahkan sendiri: <code>.withColumn("category", F.lit("Kopi"))</code>.</li>
</ul>
<p>Satu kejutan kecil: tipe kolom partisi ditebak dari nama foldernya. <code>year=2026</code> menjadi angka. Kode seperti <code>store=0051</code> juga ditebak sebagai angka, jadi nol di depannya hilang.</p>
<h3>Tabel Delta juga bisa dipartisi</h3>
<pre class="py"><code>(orders
    .withColumn("order_year", F.year("order_date"))
    .write.format("delta")
    .mode("overwrite")
    .partitionBy("order_year")
    .saveAsTable("orders_by_year"))</code></pre>
<p>Kolom <code>order_year</code> dibuat dulu dari tanggalnya, lalu dipakai untuk membagi berkas. Di Spark SQL tulisannya <code>CREATE TABLE ... PARTITIONED BY (order_year)</code>. Tabel Delta kamu panggil lewat namanya, bukan lewat foldernya, jadi kolom partisinya selalu ada.</p>
<h3>Kapan partisi layak dipakai?</h3>
<p>Alasan utamanya di Delta sekarang adalah <b>beberapa proses yang menulis bersamaan</b>. Misalnya tiap wilayah punya proses sendiri yang mengubah tabel yang sama pada jam yang sama. Kalau tabelnya dipartisi per wilayah, tiap proses menyentuh berkas yang berbeda dan tidak saling bertabrakan.</p>
<p>Dulu partisi juga jadi andalan untuk mempercepat pembacaan. <b>Sejak Runtime 2.0, Microsoft menyarankan cara penataan berkas yang lain untuk itu.</b> Kita bahas nanti, saat belajar mempercepat tabel. Jadi kalau tujuanmu cuma supaya kueri lebih cepat, jangan langsung membuat partisi.</p>
<div class="tw"><table class="t"><thead><tr><th>Calon kolom partisi</th><th>Cocok?</th><th>Alasannya</th></tr></thead><tbody>
<tr><td>Wilayah, dengan satu proses penulis per wilayah</td><td>Ya</td><td>Nilainya puluhan, dan tiap penulis punya foldernya sendiri.</td></tr>
<tr><td>Tahun, di tabel berukuran 3 TB</td><td>Bisa</td><td>Nilainya sedikit, dan tiap folder berisi jauh lebih dari 1 GB.</td></tr>
<tr><td>Tanggal, di tabel kecil</td><td>Tidak</td><td>Setahun jadi 365 folder, masing-masing berisi berkas mungil.</td></tr>
<tr><td><code>order_id</code> atau <code>customer_id</code></td><td>Tidak</td><td>Nilainya bisa jutaan. Folder dan berkas kecilnya membuat tulis dan baca sama-sama lambat.</td></tr>
</tbody></table></div>
<ul>
<li>Patokannya: puluhan sampai ratusan nilai, bukan ribuan, dan paling sedikit sekitar <b>1 GB data per partisi</b>.</li>
<li>Kolom partisi tidak bisa diganti belakangan tanpa menulis ulang seluruh tabel.</li>
<li>Kalau proses yang berjalan bersamaan itu mencocokkan baris dengan kunci, kolom partisinya harus ikut disebut di syarat pencocokannya.</li>
</ul>
<aside class="tips"><p>Modul belajar resmi Microsoft masih menulis bahwa partisi mempercepat kueri yang menyaring kolom itu. Panduan partisi Fabric (Agustus 2026) menekankan penulis yang bersamaan. Cara kerjanya sama, yang berubah sarannya.</p></aside>
<aside class="jebak"><p><b>Yang sering salah.</b> <code>Window.partitionBy</code> dan <code>write.partitionBy</code> cuma kebetulan senama. Yang pertama membagi baris untuk <b>dihitung</b>. Yang kedua membagi berkas menjadi <b>folder</b>.</p></aside>`,
      ],
      cek: { q: `Tabel <code>orders</code> berukuran 2 GB dan berisi jutaan pesanan. Dimas mengusulkan <code>partitionBy("order_id")</code> supaya mencari satu pesanan lebih cepat. Apa jawabanmu?`, opsi: [
        { t: "Setuju, karena Spark tinggal membuka satu folder untuk setiap pesanan yang dicari.", kenapa: "Foldernya memang satu, tapi tabelnya jadi punya jutaan folder. Mengurus sebanyak itu jauh lebih lama daripada yang dihemat." },
        { t: "Jangan, karena kolom partisi harus bertipe teks sedangkan order_id bertipe angka.", kenapa: "Kolom angka boleh jadi partisi, contohnya order_year tadi. Yang jadi masalah banyaknya nilai, bukan tipenya." },
        { t: "Jangan, karena akan ada jutaan folder yang masing-masing berisi berkas mungil.", benar: true, kenapa: "Betul. Patokannya puluhan sampai ratusan nilai dengan sekitar 1 GB per partisi. Tabel 2 GB seperti ini lebih baik tanpa partisi." },
      ] },
      latihan: ["fabric-03-43"],
    },
    {
      title: "Citra pindah kota dan Dewi baru mendaftar, dalam satu berkas",
      topik: "Upsert dengan MERGE INTO dan DeltaTable",
      cakup: ["2.12","2.9"],
      isi: [
        `<p>Setiap malam Sinta mengirim berkas berisi pelanggan yang baru atau berubah saja. Malam ini isinya dua baris: Citra pindah ke Surabaya, dan Dewi baru mendaftar.</p>
<p>Ini isi tabel <code>customers_silver</code> sekarang:</p>
<div class="tw"><table class="t"><thead><tr><th>customer_id</th><th>name</th><th>city</th><th>updated_at</th></tr></thead><tbody>
<tr><td>C01</td><td>Andi</td><td>Bandung</td><td>2026-10-01</td></tr>
<tr><td>C02</td><td>Budi</td><td>Surabaya</td><td>2026-10-01</td></tr>
<tr><td>C03</td><td>Citra</td><td>Medan</td><td>2026-10-01</td></tr>
</tbody></table></div>
<p>Dan ini berkas malam ini, <code>customer_changes</code>:</p>
<div class="tw"><table class="t"><thead><tr><th>customer_id</th><th>name</th><th>city</th><th>updated_at</th></tr></thead><tbody>
<tr><td>C03</td><td>Citra</td><td>Surabaya</td><td>2026-12-01</td></tr>
<tr><td>C04</td><td>Dewi</td><td>Bandung</td><td>2026-12-01</td></tr>
</tbody></table></div>
<p>Coba pakai dua mode yang sudah kamu tahu. Dengan <code>append</code>, tabelnya jadi lima baris dan Citra tinggal di dua kota. Dengan <code>overwrite</code>, tabelnya jadi dua baris, sedangkan Andi dan Budi hilang. Dua-duanya salah.</p>
<p>Yang kamu mau: <b>kalau pelanggannya sudah ada, perbarui. Kalau belum ada, tambahkan.</b> Gabungan <i>update</i> dan <i>insert</i> ini disebut <dfn>upsert</dfn>. Di tabel Delta perintahnya <dfn>MERGE INTO</dfn>:</p>
<pre class="sql"><code>MERGE INTO customers_silver AS t
USING customer_changes AS s
ON t.customer_id = s.customer_id
WHEN MATCHED THEN
  UPDATE SET t.city = s.city, t.updated_at = s.updated_at
WHEN NOT MATCHED THEN
  INSERT (customer_id, name, city, updated_at)
  VALUES (s.customer_id, s.name, s.city, s.updated_at)</code></pre>
<ul>
<li>Baris pertama menyebut tabel yang mau diubah, dengan nama pendek <code>t</code>, singkatan dari target.</li>
<li><code>USING</code> menyebut sumber perubahannya, dengan nama pendek <code>s</code>. Sumbernya boleh tabel atau temp view.</li>
<li><code>ON</code> menentukan cara mencocokkannya, di sini lewat nomor pelanggan.</li>
<li><code>WHEN MATCHED</code>: nomornya ketemu di target, jadi perbarui. Ini nasib Citra.</li>
<li><code>WHEN NOT MATCHED</code>: nomornya belum ada di target, jadi tambahkan. Ini nasib Dewi.</li>
</ul>
<div class="tw"><table class="t"><thead><tr><th>customer_id</th><th>name</th><th>city</th><th>updated_at</th></tr></thead><tbody>
<tr><td>C01</td><td>Andi</td><td>Bandung</td><td>2026-10-01</td></tr>
<tr><td>C02</td><td>Budi</td><td>Surabaya</td><td>2026-10-01</td></tr>
<tr><td>C03</td><td>Citra</td><td><b>Surabaya</b></td><td>2026-12-01</td></tr>
<tr><td>C04</td><td>Dewi</td><td>Bandung</td><td>2026-12-01</td></tr>
</tbody></table></div>
<p>Empat baris, tidak ada yang dobel, dan Andi serta Budi tidak tersentuh. Semuanya terjadi dalam satu versi tabel, jadi tidak pernah ada keadaan setengah jadi.</p>
<p>Kalau nama kolom di sumber dan target sama, dua bagian terakhir boleh dipendekkan menjadi <code>UPDATE SET *</code> dan <code>INSERT *</code>. Tanda bintang berarti “semua kolom yang namanya sama”.</p>
<h3>Tiga keadaan yang bisa ditangani</h3>
<div class="tw"><table class="t"><thead><tr><th>Bagian</th><th>Kapan kena</th><th>Boleh diisi</th></tr></thead><tbody>
<tr><td><code>WHEN MATCHED</code></td><td>Kuncinya ada di sumber dan di target.</td><td><code>UPDATE</code> atau <code>DELETE</code></td></tr>
<tr><td><code>WHEN NOT MATCHED</code></td><td>Kuncinya cuma ada di sumber.</td><td><code>INSERT</code></td></tr>
<tr><td><code>WHEN NOT MATCHED BY SOURCE</code></td><td>Kuncinya cuma ada di target.</td><td><code>UPDATE</code> atau <code>DELETE</code></td></tr>
</tbody></table></div>
<p>Masing-masing boleh diberi syarat tambahan, misalnya <code>WHEN MATCHED AND s.status = 'closed' THEN DELETE</code>.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> <code>WHEN NOT MATCHED BY SOURCE THEN DELETE</code> membuang semua yang tidak disebut di sumber. Berkas Sinta cuma berisi yang berubah, jadi Andi dan Budi akan terhapus. Pakai ini hanya kalau sumbernya <b>daftar lengkap</b> (full load di <a href="#fabric-00">Bab 1</a>).</p></aside>
<h3>Bentuk PySpark-nya</h3>
<pre class="py"><code>from delta.tables import DeltaTable
target = DeltaTable.forName(spark, "customers_silver")
(target.alias("t")
    .merge(customer_changes.alias("s"), "t.customer_id = s.customer_id")
    .whenMatchedUpdateAll()
    .whenNotMatchedInsertAll()
    .execute())</code></pre>
<p><code>DeltaTable.forName</code> memegang tabel Delta lewat namanya, supaya bisa diubah dan bukan cuma dibaca. Sisanya sama dengan SQL tadi: sebut sumber dan syarat cocoknya, lalu apa yang dilakukan kalau ketemu dan kalau tidak. <code>execute()</code> di ujung yang menjalankannya. Kalau lupa, tidak ada yang berubah.</p>
<p>Untuk memperbarui kolom tertentu saja: <code>.whenMatchedUpdate(set={"city": "s.city", "updated_at": "s.updated_at"})</code>.</p>
<h3>Tidak semua perubahan butuh MERGE</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang datang</th><th>Pakai</th></tr></thead><tbody>
<tr><td>Baris baru yang tidak pernah berubah lagi, misalnya klik situs</td><td><code>append</code></td></tr>
<tr><td>Daftar lengkap setiap kali</td><td><code>overwrite</code></td></tr>
<tr><td>Campuran baris baru dan baris yang berubah</td><td><code>MERGE INTO</code></td></tr>
<tr><td>Satu koreksi dengan syarat yang jelas</td><td><code>UPDATE customers_silver SET city = 'Surabaya' WHERE customer_id = 'C03'</code>, atau <code>DELETE FROM ... WHERE ...</code></td></tr>
</tbody></table></div>
<p>MERGE di atas menimpa kota lama Citra, jadi ini SCD Type 1 (<a href="#fabric-00">Bab 1</a>). Kota Medan tidak ada lagi di barisnya.</p>`,
      ],
      cek: { q: `<code>customers_silver</code> berisi C01, C02, dan C03. Berkas malam ini berisi C03 dan C04. MERGE-nya memakai tiga bagian, termasuk <code>WHEN NOT MATCHED BY SOURCE THEN DELETE</code>. Apa isi tabelnya sesudah itu?`, opsi: [
        { t: "Empat baris: C01, C02, C03, dan C04, karena yang tidak disebut dibiarkan.", kenapa: "Itu hasilnya tanpa bagian ketiga. Dengan BY SOURCE THEN DELETE, yang tidak ada di sumber justru dihapus." },
        { t: "Dua baris: C03 dan C04, karena C01 dan C02 tidak ada di berkas.", benar: true, kenapa: "Betul, dan itu berbahaya kalau berkasnya cuma berisi perubahan. Bagian itu hanya aman untuk sumber yang lengkap." },
        { t: "Tiga baris: C01, C02, dan C04, karena C03 yang cocok ikut dihapus.", kenapa: "C03 cocok, jadi ia kena WHEN MATCHED dan diperbarui. Yang dihapus adalah yang cuma ada di target." },
      ] },
      latihan: ["fabric-03-44"],
    },
    {
      title: "MERGE gagal malam ini, dan besoknya datanya mundur",
      topik: "MERGE saat sumbernya dobel atau datangnya terlambat",
      cakup: ["2.12"],
      isi: [
        `<p>Berkas dari Sinta tidak selalu serapi tadi. Dua kejadian berikut hampir pasti kamu temui, dan dua-duanya bisa dicegah.</p>
<h3>Kejadian pertama: satu pelanggan, dua baris</h3>
<p>Andaikan berkas malam ini isinya begini. MERGE yang sama persis berhenti dengan error:</p>
<div class="tw"><table class="t"><thead><tr><th>customer_id</th><th>name</th><th>city</th><th>updated_at</th></tr></thead><tbody>
<tr><td>C03</td><td>Citra</td><td>Surabya</td><td>2026-12-01 08:10</td></tr>
<tr><td>C03</td><td>Citra</td><td>Surabaya</td><td>2026-12-01 08:25</td></tr>
<tr><td>C04</td><td>Dewi</td><td>Bandung</td><td>2026-12-01 11:40</td></tr>
</tbody></table></div>
<p>Citra salah ketik kotanya, lalu membetulkannya lima belas menit kemudian. Dua-duanya terkirim. Sekarang ada dua baris sumber yang cocok dengan satu baris target. Yang mana yang harus dipakai? Delta tidak mau menebak, jadi seluruh MERGE dibatalkan dan tabelnya tidak berubah.</p>
<p>Aturannya: <b>untuk tiap kunci, sumber hanya boleh punya satu baris</b> yang mengubah target. Kamu sudah punya caranya, yaitu memberi nomor dari yang terbaru lalu mengambil nomor 1:</p>
<pre class="py"><code>w = Window.partitionBy("customer_id").orderBy(F.col("updated_at").desc())
(customer_changes
    .withColumn("rn", F.row_number().over(w))
    .filter(F.col("rn") == 1)
    .drop("rn")
    .createOrReplaceTempView("perubahan_unik"))</code></pre>
<p>Sisanya dua baris: Citra dengan Surabaya yang ejaannya benar, dan Dewi. Baris terakhir mendaftarkannya sebagai temp view, supaya bisa dipanggil dari SQL.</p>
<p>Kenapa tidak <code>dropDuplicates(["customer_id"])</code> saja? Karena tidak ada jaminan baris mana yang disisakan. Bisa saja yang tertinggal malah “Surabya”.</p>
<h3>Kejadian kedua: kabar lama yang baru sampai</h3>
<p>Besoknya MERGE berhasil, tapi Dimas melapor Citra kembali tinggal di Medan. Ternyata ada berkas tanggal 15 November yang tersangkut dan baru terkirim. Isinya kota Citra yang lama. MERGE menemukan C03, lalu dengan patuh menimpa data baru dengan data lama. Inilah <i>late-arriving data</i> dari <a href="#fabric-00">Bab 1</a>.</p>
<p>Obatnya satu syarat tambahan, yaitu perbarui <b>hanya kalau yang datang memang lebih baru</b>:</p>
<pre class="sql"><code>MERGE INTO customers_silver AS t
USING perubahan_unik AS s
ON t.customer_id = s.customer_id
WHEN MATCHED AND s.updated_at &gt; t.updated_at THEN
  UPDATE SET *
WHEN NOT MATCHED THEN
  INSERT *</code></pre>
<p>Coba jalankan di kepala untuk tiga baris yang datang ini:</p>
<div class="tw"><table class="t"><thead><tr><th>customer_id</th><th>updated_at di tabel</th><th>updated_at yang datang</th><th>Yang terjadi</th></tr></thead><tbody>
<tr><td>C03</td><td>2026-12-01 08:25</td><td>2026-11-15 10:00</td><td>Dilewati. Kota tetap Surabaya.</td></tr>
<tr><td>C02</td><td>2026-10-01 00:00</td><td>2026-12-03 09:30</td><td>Diperbarui, karena yang datang lebih baru.</td></tr>
<tr><td>C05</td><td>Belum ada</td><td>2026-12-03 13:00</td><td>Ditambahkan sebagai pelanggan baru.</td></tr>
</tbody></table></div>
<ul>
<li>Baris yang cocok tapi syaratnya tidak terpenuhi <b>dibiarkan saja</b>. Ia tidak berubah menjadi NOT MATCHED, jadi tidak ditambahkan sebagai baris dobel.</li>
<li>Kalau salah satu <code>updated_at</code> kosong, perbandingannya menghasilkan “tidak tahu” dan perubahannya dilewati. Pastikan kolom waktunya terisi.</li>
<li>Kalau berkas yang sama diproses dua kali, hasilnya tetap sama. Yang kedua kali, tidak ada yang lebih baru.</li>
</ul>
<h3>Susunan lengkapnya</h3>
<ol class="alur"><li>Baca berkas</li><li>Rapikan teks dan tipe</li><li>Ambil yang terbaru per kunci</li><li>MERGE dengan syarat waktu</li></ol>
<p>Pesanan yang telat juga masuk lewat jalan ini. Misalnya pesanan tanggal 3 November baru datang tanggal 5. Di tabel pesanan ia masuk sebagai baris baru, tidak ada masalah. Tapi ringkasan penjualan tanggal 3 sudah terlanjur dihitung tanpa dia. Jadi sesudah MERGE, <b>hitung ulang ringkasan untuk tanggal yang kedatangan data baru</b>, bukan cuma tanggal hari ini.</p>
<div class="tw"><table class="t"><thead><tr><th>Masalahnya</th><th>Tandanya</th><th>Obatnya</th></tr></thead><tbody>
<tr><td>Kunci dobel di sumber</td><td>MERGE gagal, tabel tidak berubah.</td><td><code>row_number</code> per kunci dari yang terbaru, ambil nomor 1, baru MERGE.</td></tr>
<tr><td>Perubahan lama datang belakangan</td><td>MERGE berhasil, tapi datanya mundur.</td><td>Syarat <code>s.updated_at &gt; t.updated_at</code> di <code>WHEN MATCHED</code>.</td></tr>
<tr><td>Baris baru untuk tanggal yang sudah lewat</td><td>Tabel rinciannya benar, ringkasannya kurang.</td><td>Hitung ulang ringkasan untuk tanggal yang terdampak.</td></tr>
</tbody></table></div>
<aside class="soal"><p><b>Di soal ujian.</b> Soal yang menyebut “the MERGE statement fails because multiple source rows match” selalu tentang sumbernya, bukan targetnya. Cari pilihan yang menyisakan satu baris per kunci <b>sebelum</b> MERGE dijalankan.</p></aside>`,
      ],
      cek: { q: `MERGE di atas memakai <code>WHEN MATCHED AND s.updated_at &gt; t.updated_at</code>. Datang perubahan untuk C03 bertanggal 15 November, padahal isi tabel bertanggal 1 Desember. Apa yang terjadi?`, opsi: [
        { t: "Masuk sebagai baris C03 yang kedua, karena syarat di WHEN MATCHED tidak terpenuhi.", kenapa: "Kuncinya tetap cocok, jadi ia tidak pernah dianggap NOT MATCHED. Syarat yang gagal cuma membuatnya dilewati." },
        { t: "MERGE berhenti dengan error, karena waktu yang datang lebih lama dari isi tabel.", kenapa: "Delta tidak tahu arti kolom waktumu. Error muncul kalau satu baris target cocok dengan beberapa baris sumber." },
        { t: "Tidak ada yang berubah pada C03, karena yang datang lebih lama.", benar: true, kenapa: "Betul. Kuncinya cocok, syaratnya tidak terpenuhi, jadi barisnya dibiarkan seperti semula." },
      ] },
      latihan: ["fabric-03-45","fabric-03-46"],
    },
    {
      title: "Tabel pelanggan tinggal satu baris. Bisa dikembalikan?",
      topik: "DESCRIBE HISTORY, time travel, dan RESTORE",
      cakup: ["2.9"],
      isi: [
        `<p>Pagi ini laporan pelanggan cuma menampilkan satu nama. Seseorang menjalankan notebook percobaan dengan mode <code>overwrite</code>, dan alamat yang ditulisnya ternyata alamat <code>customers_silver</code>.</p>
<p>Tenang dulu. Di <a href="#fabric-00">Bab 1</a> kamu melihat bahwa tabel Delta menyimpan versi lamanya. Sekarang saatnya memakainya.</p>
<h3>Langkah 1: cari kapan rusaknya</h3>
<pre class="sql"><code>DESCRIBE HISTORY customers_silver</code></pre>
<p>Perintah <dfn>DESCRIBE HISTORY</dfn> menampilkan semua perubahan pada tabel, yang terbaru di atas. Kolom terakhir di bawah ini catatan kita sendiri:</p>
<div class="tw"><table class="t"><thead><tr><th>version</th><th>timestamp</th><th>operation</th><th>Ceritanya</th></tr></thead><tbody>
<tr><td>4</td><td>2026-12-04 10:12</td><td>WRITE</td><td>Ditimpa notebook percobaan</td></tr>
<tr><td>3</td><td>2026-12-04 01:00</td><td>MERGE</td><td>Perubahan semalam</td></tr>
<tr><td>2</td><td>2026-12-03 01:00</td><td>MERGE</td><td>Perubahan malam sebelumnya</td></tr>
<tr><td>1</td><td>2026-12-02 01:00</td><td>MERGE</td><td>Citra pindah, Dewi masuk</td></tr>
<tr><td>0</td><td>2026-10-01 01:00</td><td>WRITE</td><td>Tabel pertama kali diisi</td></tr>
</tbody></table></div>
<p>Aslinya ada kolom lain juga: <code>userName</code> (siapa), notebook yang dipakai, <code>operationParameters</code> (misalnya mode tulisnya), dan <code>operationMetrics</code> (misalnya berapa baris yang ditulis). Untuk melihat yang terbaru saja, tambahkan <code>LIMIT 5</code>. Di PySpark: <code>DeltaTable.forName(spark, "customers_silver").history(5)</code>.</p>
<h3>Langkah 2: intip versi yang masih benar</h3>
<pre class="sql"><code>SELECT * FROM customers_silver VERSION AS OF 3;
SELECT * FROM customers_silver TIMESTAMP AS OF '2026-12-04 09:00:00'</code></pre>
<p>Yang pertama menyebut nomor versi, yang kedua menyebut waktu. Untuk contoh ini hasilnya sama, karena jam 9 pagi versi yang berlaku masih versi 3. Membaca tabel seperti di masa lalu ini namanya <dfn>time travel</dfn>. Bentuk PySpark-nya:</p>
<pre class="py"><code>lama = (spark.read.format("delta")
    .option("versionAsOf", 3)
    .table("customers_silver"))</code></pre>
<p>Untuk waktu, ganti setelannya menjadi <code>.option("timestampAsOf", "2026-12-04 09:00:00")</code>. Time travel <b>cuma membaca</b>. Tabelnya sendiri masih berisi satu baris.</p>
<p>Waktunya boleh berupa hitungan, misalnya <code>TIMESTAMP AS OF date_sub(current_date(), 1)</code> untuk keadaan kemarin pukul 00.00. Yang tidak boleh adalah menaruh kueri lain di tempat nomor versi atau waktunya. Jadi cari dulu nomornya dengan <code>DESCRIBE HISTORY</code>, baru tulis angkanya.</p>
<h3>Langkah 3: kembalikan</h3>
<pre class="sql"><code>RESTORE TABLE customers_silver TO VERSION AS OF 3</code></pre>
<p><dfn>RESTORE</dfn> mengembalikan isi tabel ke versi yang kamu sebut. Bisa juga memakai waktu: <code>TO TIMESTAMP AS OF '2026-12-04 09:00:00'</code>. Di PySpark ada <code>restoreToVersion(3)</code> dan <code>restoreToTimestamp("...")</code> pada objek <code>DeltaTable</code>.</p>
<p>Coba tebak: setelah itu versi 4 yang salah masih ada atau tidak?</p>
<details><summary>Lihat jawabannya</summary><p>Masih ada. RESTORE tidak menghapus riwayat. Ia membuat <b>versi 5</b> yang isinya sama dengan versi 3. Kesalahannya tetap tercatat, dan kalau ternyata kamu salah pilih versi, kamu bisa mengembalikannya sekali lagi.</p></details>
<ol class="alur"><li>DESCRIBE HISTORY: cari versinya</li><li>VERSION AS OF: pastikan isinya</li><li>RESTORE: kembalikan</li></ol>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Time travel</th><th>RESTORE</th></tr></thead><tbody>
<tr><td>Isi tabel sekarang</td><td>Tidak berubah.</td><td>Kembali ke versi yang dipilih, termasuk susunan kolomnya.</td></tr>
<tr><td>Riwayat</td><td>Tidak bertambah.</td><td>Bertambah satu versi.</td></tr>
<tr><td>Pakai kalau</td><td>Memeriksa angka laporan minggu lalu, membandingkan dua versi, atau mengambil beberapa baris yang terhapus.</td><td>Seluruh tabel harus kembali setelah MERGE, overwrite, atau DELETE yang keliru.</td></tr>
</tbody></table></div>
<p>Kalau yang hilang cuma beberapa baris dan sesudahnya sudah ada perubahan lain yang benar, jangan RESTORE seluruh tabel. Baca barisnya dari versi lama dengan time travel, lalu tambahkan kembali.</p>
<h3>Seberapa jauh bisa mundur?</h3>
<p>Ada dua batas waktu bawaan, dan orang sering cuma ingat yang pertama:</p>
<ul>
<li>Catatan riwayatnya disimpan <b>30 hari</b>.</li>
<li>Berkas data lama yang sudah tidak dipakai boleh dibersihkan setelah <b>7 hari</b>.</li>
</ul>
<p>Jadi kalau tabelnya rutin dibersihkan, versi berumur dua minggu mungkin masih terlihat di riwayat, tapi berkasnya sudah tidak ada. Membacanya gagal, dan RESTORE ke sana juga gagal.</p>
<p>Butuh keadaan akhir bulan untuk diperiksa auditor tahun depan? Jangan mengandalkan time travel. Buat salinannya. Di contoh ini, isi akhir November adalah versi 0, karena versi 1 baru dibuat tanggal 2 Desember:</p>
<pre class="sql"><code>CREATE TABLE customers_2026_11 AS
SELECT * FROM customers_silver VERSION AS OF 0</code></pre>
<aside class="tips"><p>Satu perintah lagi yang berguna saat memeriksa tabel: <code>DESCRIBE DETAIL customers_silver</code>. Yang keluar bukan riwayat, tapi keadaan sekarang: letak foldernya, kolom partisinya, jumlah berkas, dan ukurannya.</p></aside>`,
      ],
      cek: { q: `Setelah <code>RESTORE TABLE customers_silver TO VERSION AS OF 3</code>, kamu menjalankan <code>DESCRIBE HISTORY</code> lagi. Apa yang terlihat?`, opsi: [
        { t: "Versi 5 muncul paling atas, dan versi 4 yang salah masih tercatat.", benar: true, kenapa: "Betul. RESTORE menambah versi baru yang isinya sama dengan versi 3. Riwayat tidak pernah dihapus olehnya." },
        { t: "Versi 4 dihapus dari daftar, sehingga versi 3 menjadi yang paling atas.", kenapa: "Masuk akal kalau membayangkannya seperti tombol undo. Tapi di Delta, setiap perubahan dicatat, termasuk pengembaliannya." },
        { t: "Daftarnya dimulai lagi dari versi 0 dengan isi yang diambil dari versi 3.", kenapa: "Itu yang terjadi kalau tabelnya dihapus lalu dibuat ulang. RESTORE justru menjaga riwayat yang ada." },
      ] },
      latihan: ["fabric-03-49"],
    },
    {
      title: "Sinta menambah kolom voucher, proses malam berhenti",
      topik: "Schema enforcement, schema evolution, mergeSchema, dan overwriteSchema",
      cakup: ["2.9"],
      isi: [
        `<p>Proses yang menambahkan pesanan baru ke <code>orders_silver</code> berhenti tadi malam. Kodenya tidak ada yang mengubah. Ternyata Sinta merilis fitur voucher, jadi berkas pesanan sekarang punya satu kolom lagi.</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>customer_id</th><th>total_amount</th><th>voucher_code</th></tr></thead><tbody>
<tr><td>1006</td><td>C01</td><td>145000</td><td>HEMAT10</td></tr>
</tbody></table></div>
<p>Tabel <code>orders_silver</code> tidak punya kolom <code>voucher_code</code>. Delta memeriksa setiap tulisan yang masuk, dan menolak yang susunannya tidak cocok. Penjaga pintu ini namanya <dfn>schema enforcement</dfn>. Ia menyala sejak awal, tanpa perlu kamu setel.</p>
<p>Menyebalkan, tapi berguna. Tanpa penjaga ini, salah ketik nama kolom atau angka yang mendadak jadi teks akan masuk diam-diam.</p>
<div class="tw"><table class="t"><thead><tr><th>Data yang datang</th><th>Diterima?</th></tr></thead><tbody>
<tr><td>Punya kolom yang belum ada di tabel</td><td>Ditolak.</td></tr>
<tr><td>Tipe kolomnya tidak cocok, misalnya teks untuk kolom angka</td><td>Ditolak.</td></tr>
<tr><td>Kekurangan satu kolom</td><td>Diterima. Kolom itu diisi NULL.</td></tr>
<tr><td>Punya dua kolom yang cuma beda huruf besar kecil</td><td>Ditolak.</td></tr>
</tbody></table></div>
<h3>Kolom barunya memang diinginkan</h3>
<p>Kali ini perubahannya disengaja, jadi susunan tabelnya yang harus ikut berubah. Mengubah susunan kolom tabel secara terkendali disebut <dfn>schema evolution</dfn>. Setelannya bernama <dfn>mergeSchema</dfn>:</p>
<pre class="py"><code>(orders_baru.write
    .format("delta")
    .mode("append")
    .option("mergeSchema", "true")
    .saveAsTable("orders_silver"))</code></pre>
<p>Dibaca: tambahkan barisnya, dan kalau ada kolom yang belum dikenal, tambahkan juga kolomnya. Dua baris terbawah tabelnya sekarang:</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>customer_id</th><th>total_amount</th><th>voucher_code</th></tr></thead><tbody>
<tr><td>1005</td><td>C02</td><td>85000</td><td>NULL</td></tr>
<tr><td>1006</td><td>C01</td><td>145000</td><td>HEMAT10</td></tr>
</tbody></table></div>
<p>Pesanan lama mendapat NULL, karena waktu itu vouchernya memang belum ada. <code>mergeSchema</code> <b>cuma menambah kolom</b>. Ia tidak membuang kolom dan tidak mengganti tipe.</p>
<h3>Kalau yang berubah tipenya</h3>
<p>Misalkan dulu <code>total_amount</code> terlanjur disimpan sebagai teks, dan sekarang kamu menulis ulang tabelnya dengan tipe yang benar. Mode <code>overwrite</code> saja tidak cukup. Ia mengganti isi, tapi susunan kolomnya tetap dijaga. Tambahkan <dfn>overwriteSchema</dfn>:</p>
<pre class="py"><code>(orders_v2.write
    .format("delta")
    .mode("overwrite")
    .option("overwriteSchema", "true")
    .saveAsTable("orders_silver"))</code></pre>
<p>Isi dan susunan kolomnya sekarang sama-sama diganti. <code>overwriteSchema</code> cuma ada di PySpark. Kalau kamu memakai Spark SQL, <code>CREATE OR REPLACE TABLE ... AS SELECT</code> juga mengganti isi beserta susunan kolomnya.</p>
<h3>Pilih yang mana?</h3>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pakai</th></tr></thead><tbody>
<tr><td>Kolom baru datang bersama baris baru</td><td><code>append</code> dengan <code>mergeSchema</code></td></tr>
<tr><td>Kolom baru sudah direncanakan sebelum datanya datang</td><td><code>ALTER TABLE orders_silver ADD COLUMNS (voucher_code STRING)</code></td></tr>
<tr><td>Tipe atau susunan kolom berubah, dan seluruh tabel ditulis ulang</td><td><code>overwrite</code> dengan <code>overwriteSchema</code></td></tr>
<tr><td>Memperlebar tipe tanpa menulis ulang, misalnya INT ke BIGINT</td><td>Nyalakan dulu properti tabel <code>delta.enableTypeWidening</code>, lalu <code>ALTER TABLE ... ALTER COLUMN order_id TYPE BIGINT</code></td></tr>
<tr><td>Mengganti nama atau membuang kolom tanpa menulis ulang</td><td>Atur properti <code>delta.columnMapping.mode</code> menjadi <code>name</code>, lalu <code>RENAME COLUMN</code> atau <code>DROP COLUMN</code></td></tr>
</tbody></table></div>
<p>Properti tabel ditulis dengan <code>ALTER TABLE orders_silver SET TBLPROPERTIES ('delta.enableTypeWidening' = 'true')</code>. Hati-hati dengan dua baris terakhir. Alat yang versinya lebih lama bisa tidak sanggup membaca tabelnya lagi.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Menyalakan <code>mergeSchema</code> di semua proses supaya tidak pernah gagal. Akibatnya, salah ketik seperti <code>vouchr_code</code> jadi kolom baru yang menetap di tabel. Nyalakan untuk perubahan yang sudah kamu ketahui.</p></aside>
<h3>Kabari yang memakai tabelnya</h3>
<p>Kolom baru tidak otomatis muncul di laporan dan semantic model Dimas. Ia harus menambahkannya sendiri. Sebaliknya, mengganti nama atau membuang kolom bisa langsung merusak laporan yang sudah jalan. Jadi beri tahu dulu sebelum mengubahnya.</p>
<aside class="tips"><p>Menambah kolom lewat MERGE juga bisa, asal dinyalakan dulu. Halaman Fabric menampilkan dua cara: tulisan <code>MERGE WITH SCHEMA EVOLUTION INTO</code>, dan setelan sesi <code>spark.databricks.delta.schema.autoMerge.enabled</code>. Setelan itu berlaku untuk semua penulisan di sesi yang sama, bukan cuma MERGE-mu, jadi dokumentasi Delta tidak menyarankan menyalakannya untuk seluruh sesi. Coba dulu di TokoKita-Dev, atau tambah kolomnya dengan <code>ALTER TABLE</code> sebelum MERGE.</p></aside>
<p>Satu lagi soal nama yang kembar. <code>spark.read.option("mergeSchema", "true").parquet(...)</code> itu setelan <b>membaca</b>: ia menggabungkan kolom dari beberapa berkas Parquet yang susunannya berbeda. Bawaannya mati. Tidak ada hubungannya dengan mengubah tabel Delta.</p>`,
      ],
      cek: { q: `Kolom <code>total_amount</code> di tabel bertipe STRING. Kamu sudah membuat DataFrame dengan tipe BIGINT dan ingin menulis ulang seluruh tabelnya. Setelan mana yang dibutuhkan?`, opsi: [
        { t: "append dengan mergeSchema, supaya tipe kolomnya menyesuaikan data yang baru.", kenapa: "mergeSchema cuma menambah kolom baru. Tipe kolom yang sudah ada tidak disentuhnya, jadi tulisannya tetap ditolak." },
        { t: "overwrite saja, karena mengganti isi tabel otomatis mengganti tipe kolomnya.", kenapa: "Isinya memang diganti, tapi susunan kolom tabel tetap dijaga. Tipe yang berbeda masih ditolak." },
        { t: "overwrite dengan overwriteSchema, supaya isi dan tipe kolomnya ikut diganti.", benar: true, kenapa: "Betul. Mode overwrite mengurus isinya, overwriteSchema mengizinkan susunan kolomnya berubah." },
      ] },
      latihan: ["fabric-03-51"],
    },
  ],
  perintah: [
    { kelompok: "Membaca", bentuk: "from pyspark.sql import functions as F", arti: "Ditulis sekali di awal notebook, supaya fungsi kolom bisa dipanggil lewat <code>F</code>." },
    { bentuk: "spark.read.format(\"csv\").option(\"header\", \"true\").schema(\"kolom TIPE, …\").load(\"Files/folder/\")", arti: "Membaca CSV dengan judul kolom dan tipe yang ditentukan sendiri." },
    { bentuk: "spark.read.option(\"multiLine\", \"true\").json(alamat)\nspark.read.parquet(alamat)\nspark.read.table(\"tabel\")", arti: "Membaca JSON yang satu objeknya memakan beberapa baris, Parquet, dan tabel." },
    { bentuk: "spark.createDataFrame([(…), (…)], \"kolom TIPE, …\")", arti: "Membuat DataFrame kecil dari daftar nilai." },
    { bentuk: "df.printSchema()", arti: "Menampilkan nama dan tipe setiap kolom." },
    { kelompok: "Kolom dan baris", bentuk: "df.select(\"a\", \"b\")\ndf.selectExpr(\"CAST(a AS DATE) AS a\")\ndf.drop(\"a\")", arti: "Memilih kolom, memilih dengan ungkapan SQL, dan membuang kolom." },
    { bentuk: "df.filter((F.col(\"a\") == \"x\") & (F.col(\"b\") > 1))", arti: "Menyaring baris. Dan = <code>&amp;</code>, atau = <code>|</code>, bukan = <code>~</code>, dan setiap syarat dibungkus kurung. <code>where</code> sama artinya." },
    { bentuk: "df.withColumn(\"baru\", ungkapan)\ndf.withColumnRenamed(\"lama\", \"baru\")\nF.col(\"a\").cast(\"bigint\")", arti: "Menambah atau mengganti kolom, mengganti nama, dan mengubah tipe." },
    { bentuk: "F.when(syarat, nilai).when(syarat2, nilai2).otherwise(nilai3)", arti: "Padanan <code>CASE WHEN</code>." },
    { bentuk: "df.orderBy(F.col(\"a\").desc())\ndf.limit(n)", arti: "Mengurutkan dan mengambil sebagian." },
    { kelompok: "Merapikan", bentuk: "df.distinct()\ndf.dropDuplicates([\"kunci\"])", arti: "Membuang baris yang sama persis, atau yang kuncinya sama (baris yang disisakan tidak dijamin yang mana)." },
    { bentuk: "F.col(\"a\").isNull()\ndf.dropna(subset=[\"a\"])\ndf.fillna({\"a\": 0})\nF.coalesce(F.col(\"a\"), F.lit(0))", arti: "Memeriksa, membuang, dan mengisi nilai kosong." },
    { bentuk: "F.to_date(\"a\", \"dd/MM/yyyy\")\nF.to_timestamp(\"a\", \"dd/MM/yyyy HH:mm\")\nF.datediff(akhir, awal)\nF.date_add(tanggal, n)", arti: "Membaca tanggal dengan pola, selisih hari, dan menambah hari." },
    { bentuk: "F.trim(\"a\")\nF.initcap(\"a\")\nF.concat_ws(\", \", \"a\", \"b\")\ndf.replace({\"lama\": \"baru\"}, subset=[\"a\"])", arti: "Merapikan teks dan mengganti nilai." },
    { kelompok: "Menggabung dan meringkas", bentuk: "a.join(b, \"kunci\", \"left\")", arti: "Menggabung dua DataFrame. Jenis lain: <code>inner</code> (bawaan), <code>right</code>, <code>full</code>, <code>left_semi</code>, <code>left_anti</code>." },
    { bentuk: "a.unionByName(b, allowMissingColumns=True)", arti: "Menumpuk baris menurut nama kolom. <code>union</code> menumpuk menurut urutan kolom." },
    { bentuk: "df.groupBy(\"a\").agg(F.sum(\"b\").alias(\"total\"), F.count_distinct(\"c\").alias(\"unik\"))", arti: "Meringkas per kelompok. Menyaring hasilnya cukup dengan <code>filter</code> sesudahnya." },
    { bentuk: "df.rollup(\"a\", \"b\").agg(…)\ndf.cube(\"a\", \"b\").agg(…)", arti: "Rincian, subtotal, dan total dalam satu hasil." },
    { kelompok: "Window", bentuk: "from pyspark.sql.window import Window\nw = Window.partitionBy(\"a\").orderBy(\"b\")\ndf.withColumn(\"rn\", F.row_number().over(w))", arti: "Nomor urut per kelompok. Fungsi lain yang memakai <code>w</code>: <code>F.lag</code>, <code>F.lead</code>, <code>F.sum</code>, <code>F.last_value</code>." },
    { bentuk: "w.rowsBetween(Window.unboundedPreceding, Window.currentRow)", arti: "Dari baris pertama sampai baris ini, untuk total berjalan." },
    { kelompok: "Pindah ke SQL", bentuk: "df.createOrReplaceTempView(\"nama\")\nspark.sql(\"SELECT … FROM nama\")", arti: "Memberi nama sementara pada DataFrame supaya bisa ditanya dengan SQL." },
    { kelompok: "Menulis tabel Delta", bentuk: "df.write.format(\"delta\").mode(\"overwrite\").saveAsTable(\"tabel\")", arti: "Menulis tabel. Mode lain: <code>append</code>, <code>ignore</code>, <code>errorifexists</code> (bawaan)." },
    { bentuk: ".partitionBy(\"kolom\")\n.option(\"mergeSchema\", \"true\")\n.option(\"overwriteSchema\", \"true\")", arti: "Ditulis di antara <code>write</code> dan <code>saveAsTable</code>: membagi berkas, menerima kolom baru, dan mengganti susunan kolom saat overwrite." },
    { bentuk: "MERGE INTO target AS t USING sumber AS s ON t.kunci = s.kunci\nWHEN MATCHED THEN UPDATE SET *\nWHEN NOT MATCHED THEN INSERT *", arti: "Memperbarui yang sudah ada dan menambah yang belum ada." },
    { bentuk: "DeltaTable.forName(spark, \"target\").alias(\"t\").merge(s.alias(\"s\"), \"t.kunci = s.kunci\").whenMatchedUpdateAll().whenNotMatchedInsertAll().execute()", arti: "MERGE yang sama dalam PySpark." },
    { bentuk: "DESCRIBE HISTORY tabel\nSELECT * FROM tabel VERSION AS OF n\nSELECT * FROM tabel TIMESTAMP AS OF 'waktu'\nRESTORE TABLE tabel TO VERSION AS OF n", arti: "Melihat riwayat, membaca versi lama, dan mengembalikan tabel ke versi lama." },
  ],
  tsql: [],
  summary: [
    `Perintah seperti <code>filter</code> dan <code>withColumn</code> membuat DataFrame baru; DataFrame asalnya tidak berubah, jadi simpan hasilnya ke sebuah nama.`,
    `Dua sama dengan (<code>==</code>) membandingkan, satu sama dengan (<code>=</code>) menyimpan, dan setiap syarat yang disambung dengan <code>&amp;</code> atau <code>|</code> dibungkus kurung sendiri.`,
    "Untuk CSV yang dibaca setiap hari, tulis schema-nya sendiri: tipenya selalu sama, dan Spark tidak perlu membaca data satu kali ekstra untuk menebak.",
    `Transformation cuma menyusun rencana, sedangkan action seperti <code>show</code>, <code>count</code>, <code>collect</code>, dan menyimpan ke tabel yang menjalankannya.`,
    `Perbandingan dengan NULL tidak pernah bernilai benar, jadi cari yang kosong dengan <code>isNull</code> dan isi dengan <code>fillna</code> atau <code>coalesce</code>.`,
    `<code>distinct</code> membuang baris yang sama persis; <code>dropDuplicates</code> dengan daftar kolom menyisakan satu baris per kunci tanpa menjamin baris yang mana.`,
    `<code>left_anti</code> menjawab “yang belum punya pasangan”, <code>left_semi</code> menjawab “yang punya pasangan”, dan dua-duanya tidak membawa kolom tabel kanan.`,
    `<code>union</code> mencocokkan kolom lewat posisi dan menyimpan baris yang sama; <code>unionByName</code> mencocokkan lewat nama.`,
    "rollup memberi subtotal bertingkat dari kiri, cube memberi semua kombinasi, dan grouping sets memberi kombinasi yang kamu tulis.",
    `Untuk mengambil tepat satu baris terakhir per kunci, beri nomor dengan <code>row_number</code> dari yang terbaru, lalu ambil nomor 1.`,
    `<code>ORDER BY</code> di dalam <code>OVER</code> tanpa bingkai berarti <code>RANGE</code> sampai baris ini, jadi nilai yang seri dihitung sekaligus; tulis <code>ROWS</code> untuk hitungan per baris.`,
    "Write mode bawaan adalah errorifexists; append menambah baris, overwrite mengganti semuanya, dan ignore tidak menulis apa pun kalau tabelnya sudah ada.",
    "Partisi Delta terutama untuk penulis yang berjalan bersamaan: puluhan sampai ratusan nilai, dengan sekitar 1 GB data per partisi.",
    "MERGE INTO memperbarui yang cocok dan menambahkan yang belum ada, asalkan sumbernya punya paling banyak satu baris per kunci.",
    "Time travel cuma membaca versi lama, sedangkan RESTORE membuat versi baru yang isinya sama dengan versi yang dipilih.",
    "mergeSchema menambah kolom baru saat append; mengganti tipe kolom butuh overwrite dengan overwriteSchema.",
  ],
  jebakan: [
    `<code>header</code> bernilai true cuma mengurus nama kolom. Untuk tipe yang pasti, kamu tetap harus memberi schema.`,
    `<code>orderBy</code> lalu <code>dropDuplicates</code> tidak menjamin baris terbaru yang tersisa. Pakai <code>row_number</code>.`,
    `<code>fillna(0)</code> hanya mengisi kolom angka. Kolom teks yang kosong dilewati tanpa peringatan.`,
    `<code>to_date</code> dengan susunan yang tertukar tidak selalu gagal: 05/11/2026 bisa terbaca sebagai 11 Mei.`,
    "Total mendadak naik setelah join biasanya karena kunci di tabel kanan dobel.",
    "Menjumlahkan lagi hasil rollup menghitung uang yang sama berkali-kali, karena subtotal dan total ikut dijumlahkan.",
    `Berkas Parquet di Files bukan tabel, jadi tidak muncul di daftar tabel SQL analytics endpoint. Kalau analis harus bisa memakainya seperti tabel biasa, simpan dengan <code>saveAsTable</code>.`,
    `Membaca langsung folder <code>kolom=nilai</code> membuat kolom partisinya tidak muncul, karena nilainya cuma ada di nama folder.`,
    `<code>WHEN NOT MATCHED BY SOURCE THEN DELETE</code> menghapus semua yang tidak disebut di sumber. Berbahaya kalau sumbernya cuma berisi perubahan.`,
    "Riwayat tabel disimpan 30 hari, tapi berkas data lamanya boleh dibersihkan setelah 7 hari. Versi yang masih terlihat belum tentu masih bisa dibaca.",
  ],
  lanjut: [
    { judul: "Use Apache Spark in Microsoft Fabric", url: "https://learn.microsoft.com/en-us/training/modules/use-apache-spark-work-files-lakehouse/", menit: 80 },
    { judul: "Work with Delta Lake tables in Microsoft Fabric", url: "https://learn.microsoft.com/en-us/training/modules/work-delta-lake-tables-fabric/", menit: 75 },
    { judul: "Analyze data with Apache Spark in Fabric", url: "https://microsoftlearning.github.io/mslearn-fabric/Instructions/Labs/02-analyze-spark.html", ket: "Butuh trial Fabric atau capacity. ±45 menit." },
    { judul: "Use Delta Tables in Apache Spark", url: "https://microsoftlearning.github.io/mslearn-fabric/Instructions/Labs/03-delta-lake.html", ket: "Butuh trial Fabric atau capacity. ±45 menit. Bagian streaming di akhir boleh dilewati." },
  ],
  sumber: [
    { judul: "Use Apache Spark in Fabric: work with data in a Spark dataframe", url: "https://learn.microsoft.com/en-us/training/modules/use-apache-spark-work-files-lakehouse/4-dataframe" },
    { judul: "Use Apache Spark in Fabric: work with data using Spark SQL", url: "https://learn.microsoft.com/en-us/training/modules/use-apache-spark-work-files-lakehouse/5-spark-sql" },
    { judul: "Load data into your lakehouse with a notebook", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-notebook-load-data" },
    { judul: "Lakehouse schemas", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-schemas" },
    { judul: "What is the SQL analytics endpoint for a lakehouse", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-sql-analytics-endpoint" },
    { judul: "Partitioning for Delta tables", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/delta-lake-partitioning" },
    { judul: "Concurrency control for Delta tables", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/delta-lake-concurrency-control" },
    { judul: "Replace a Delta table", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/delta-lake-replace" },
    { judul: "Describe Delta tables and history", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/delta-lake-describe" },
    { judul: "Delta Lake time travel", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/delta-lake-time-travel" },
    { judul: "Restore a Delta table", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/delta-lake-restore" },
    { judul: "Delta Lake schema evolution", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/delta-lake-schema-evolution" },
    { judul: "Fabric Runtime 2.0", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/runtime-2-0" },
    { judul: "Table deletes, updates, and merges (Delta Lake)", url: "https://docs.delta.io/latest/delta-update.html" },
    { judul: "Table batch reads and writes (Delta Lake)", url: "https://docs.delta.io/latest/delta-batch.html" },
    { judul: "PySpark: DataFrame quickstart", url: "https://spark.apache.org/docs/latest/api/python/getting_started/quickstart_df.html" },
    { judul: "PySpark: DataFrame reference", url: "https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/dataframe.html" },
    { judul: "PySpark: functions reference", url: "https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/functions.html" },
    { judul: "Spark SQL: CSV files", url: "https://spark.apache.org/docs/latest/sql-data-sources-csv.html" },
    { judul: "Spark SQL: JSON files", url: "https://spark.apache.org/docs/latest/sql-data-sources-json.html" },
    { judul: "Spark SQL: Parquet files", url: "https://spark.apache.org/docs/latest/sql-data-sources-parquet.html" },
    { judul: "Spark SQL: NULL semantics", url: "https://spark.apache.org/docs/latest/sql-ref-null-semantics.html" },
    { judul: "Spark SQL: data types", url: "https://spark.apache.org/docs/latest/sql-ref-datatypes.html" },
    { judul: "Spark SQL: JOIN", url: "https://spark.apache.org/docs/latest/sql-ref-syntax-qry-select-join.html" },
    { judul: "Spark SQL: GROUP BY", url: "https://spark.apache.org/docs/latest/sql-ref-syntax-qry-select-groupby.html" },
    { judul: "Spark SQL: window functions", url: "https://spark.apache.org/docs/latest/sql-ref-syntax-qry-select-window.html" },
  ],
  drills,
};
