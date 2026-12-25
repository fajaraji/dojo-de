// Bab 1 SQL: data, tabel, dan SELECT pertama.
import { drills } from "./soal/sql-01.js";

export default {
  id: "sql-01",
  part: "sql",
  title: "Data, tabel, dan SELECT pertama",
  topik: "SELECT, FROM, AS, ORDER BY, LIMIT, dan OFFSET",
  lead: "Hari pertamamu di TokoKita, sebuah toko online. Rekan-rekanmu mulai minta daftar: pesanan, produk, pelanggan. Di bab ini kamu belajar mengambil daftar itu sendiri dari database, walaupun sebelumnya kamu hanya pernah membuka spreadsheet.",
  minutes: 60,
  goals: [
    "Menjelaskan apa itu database, tabel, baris, kolom, dan skema.",
    "Menulis query untuk mengambil kolom tertentu dari sebuah tabel.",
    "Memberi nama lain pada kolom hasil dengan <code>AS</code>.",
    "Mengurutkan hasil dengan <code>ORDER BY</code> dan membatasi jumlah baris dengan <code>LIMIT</code> dan <code>OFFSET</code>.",
  ],
  terms: [
    { term: "data", def: "Catatan tentang kejadian atau benda, misalnya pesanan, pelanggan, atau produk." },
    { term: "database", def: "Tempat menyimpan data secara teratur di dalam tabel, sehingga data bisa dicari dan diolah." },
    { term: "tabel", def: "Kumpulan data sejenis yang disusun dalam baris dan kolom, seperti satu lembar kerja di Excel." },
    { term: "baris", def: "Satu catatan di dalam tabel, misalnya satu kota atau satu pesanan. Disebut juga <i>row</i> atau <i>record</i>." },
    { term: "kolom", def: "Satu jenis keterangan yang dimiliki setiap baris, misalnya nama kota. Disebut juga <i>column</i> atau <i>field</i>." },
    { term: "skema", def: "Kelompok tabel di dalam database. Nama lengkap tabel ditulis skema.tabel, misalnya app.cities." },
    { term: "SQL", def:"<i>Structured Query Language</i>, bahasa untuk meminta dan mengolah data di database." },
    { term: "query", def: "Satu perintah SQL, misalnya perintah untuk mengambil daftar kota." },
    { term: "dialek", def: "Variasi SQL milik satu produk database. Dasarnya sama, tapi beberapa perintah berbeda." },
    { term: "NULL", def:"Tanda bahwa sebuah sel tidak berisi nilai apa pun. Di hasil query tertulis NULL." },
  ],
  introduces: ["SELECT", "FROM", "SELECT *", "AS", "LIMIT", "OFFSET", "ORDER BY", "ASC", "DESC"],
  sections: [
    {
      title: "Hari pertama: delapan pesanan di layar",
      isi: [
        `<p>Selamat datang di TokoKita. Mulai hari ini kamu <b>data engineer</b>: orang yang mengambil data dari berbagai sistem, merapikannya, dan menyiapkannya supaya angkanya bisa dipercaya. Rekan senior di meja sebelah membuka layarnya dan menunjukkan delapan pesanan dari Sabtu, 21 September 2024. "Kenali dulu bentuknya," katanya.</p>`,
        { tabel: "select order_id, order_ts, channel, status, shipping_fee, voucher_code from app.orders where order_id between 104487 and 104494 order by order_id",
          judul: "Delapan pesanan, Sabtu 21 September 2024" },
        `<p>Kalau kamu pernah membuka spreadsheet seperti Excel, bentuk ini sudah akrab. Catatan seperti ini, tentang pesanan, pelanggan, atau produk, disebut <b>data</b>. Data disimpan secara teratur di sebuah <b>database</b>, dan di dalamnya disusun menjadi <b>tabel</b>.</p>
<p>Setiap <b>baris</b> di atas adalah satu pesanan. Setiap <b>kolom</b> adalah satu jenis keterangan yang dimiliki semua pesanan:</p>
<ul><li><code>order_id</code>: nomor pesanan.</li>
<li><code>order_ts</code>: tanggal dan jam pesanan dibuat.</li>
<li><code>channel</code>: jalur pesanan, yaitu web, android, atau ios.</li>
<li><code>status</code>: nasib pesanan, misalnya <code>completed</code> (selesai), <code>cancelled</code> (dibatalkan), atau <code>returned</code> (barang dikirim balik).</li>
<li><code>shipping_fee</code>: ongkos kirim dalam rupiah.</li>
<li><code>voucher_code</code>: kode voucher yang dipakai.</li></ul>
<p>Nama kolomnya berbahasa Inggris, huruf kecil, dengan garis bawah. Itu kebiasaan umum di perusahaan, jadi biasakan membacanya.</p>
<p>Lihat kolom voucher. Hanya pesanan 104490 yang terisi. Di baris lain tertulis <b>NULL</b>, tanda bahwa sel itu tidak berisi nilai apa pun. Pesanannya memang tidak memakai voucher. NULL berbeda dengan angka 0: ongkir pesanan 104490 adalah 0, dan itu angka sungguhan.</p>`,
      ],
      cek: {
        q: "Tabel pesanan tadi punya delapan baris dan enam kolom. Kalau besok TokoKita ingin mencatat cara bayar setiap pesanan di tabel yang sama, apa yang bertambah?",
        opsi: [
          { t: "Satu kolom baru", benar: true, kenapa: "Cara bayar adalah jenis keterangan baru yang dimiliki setiap pesanan. Jenis keterangan berarti kolom." },
          { t: "Satu baris baru", kenapa: "Baris baru berarti ada satu pesanan lagi. Yang diminta keterangan tambahan untuk pesanan yang sudah ada." },
          { t: "Satu database baru", kenapa: "Database adalah tempat semua tabel disimpan. Satu keterangan tambahan tidak butuh tempat baru." },
        ],
      },
    },
    {
      title: "Bagaimana cara memintanya sendiri?",
      isi: [
        `<p>Senior tadi tidak menyalin delapan baris itu dengan tangan. Ia memintanya ke database dengan <b>SQL</b> (<i>Structured Query Language</i>), bahasa untuk meminta dan mengolah data. Satu perintah SQL disebut <b>query</b>.</p>
<p>Query paling dasar punya dua bagian: <code>SELECT</code> diikuti kolom yang kamu mau, dipisahkan koma, lalu <code>FROM</code> diikuti tabel tempat kolom itu berada. Bacanya seperti kalimat: "Ambil nomor, channel, dan status, dari tabel pesanan."</p>`,
        { sql: "select order_id, channel, status\nfrom app.orders;",
          note: "Hasilnya 12.007 baris, semua pesanan TokoKita, dan yang tampil di sini hanya beberapa yang pertama. Delapan pesanan Sabtu tadi ada di tengahnya. Cara memintanya kamu temui di akhir bab ini." },
        `<p>Hasil di bawah kode sudah tampil. Tekan <b>Jalankan</b> untuk menjalankannya sendiri. Tekan <b>Ubah</b> untuk mengutak-atik isinya, misalnya menghapus <code>, status</code>, lalu Jalankan lagi. Kamu tidak bisa merusak apa pun: database-nya berjalan di browsermu sendiri, dan perubahan apa pun dibatalkan begitu query selesai.</p>
<p>Perhatikan <code>app.orders</code>. Database perusahaan bisa punya ratusan tabel, jadi tabel dikelompokkan ke dalam <b>skema</b>, mirip folder. Tabel TokoKita ada di dua skema: <code>app</code> untuk tabel yang dipakai aplikasi toko setiap hari, dan <code>raw</code> untuk data mentah dari berkas atau sistem lain, misalnya <code>raw.supplier_price_upload</code> (berkas harga dari pemasok). Nama lengkap tabel ditulis skema, titik, tabel.</p>
<p>Coba tabel lain. Ini daftar kota tempat pelanggan tinggal:</p>`,
        { sql: "select city_id, city_name, province, island\nfrom app.cities;",
          note: "24 baris, satu untuk setiap kota. Kolom tampil mengikuti urutan yang kamu tulis di SELECT. Arti setiap kolom ada di halaman Kamus data TokoKita." },
        `<p>Daftar semua tabel dan kolom ada di <a href="#kamus">Kamus data TokoKita</a>. Ada banyak produk database, dan yang sering kamu temui adalah PostgreSQL (dipakai kursus ini) dan SQL Server. Keduanya memakai SQL, tetapi masing-masing punya <b>dialek</b>: sebagian besar perintah sama, sebagian kecil berbeda. Dialek SQL Server disebut T-SQL, dan di akhir setiap bab ada padanannya.</p>`,
      ],
      cek: {
        q: "Rekanmu menulis <code>select province from app.cities</code>. Apa yang ia dapat?",
        opsi: [
          { t: "Kolom provinsi saja, satu baris untuk setiap kota", benar: true, kenapa: "SELECT menentukan kolom. Jumlah barisnya tetap mengikuti isi tabel, yaitu 24, sehingga satu provinsi bisa muncul berkali-kali." },
          { t: "Daftar provinsi tanpa nama yang berulang", kenapa: "SELECT tidak membuang nilai yang sama. Setiap kota tetap menyumbang satu baris." },
          { t: "Semua kolom, dengan provinsi ditaruh paling depan", kenapa: "Kolom yang tidak disebut di SELECT tidak ikut tampil sama sekali." },
        ],
      },
      latihan: ["sql-01-01", "sql-01-03"],
    },
    {
      title: "Kenapa database menolak query-ku?",
      isi: [
        `<p>Cepat atau lambat kamu akan salah ketik, lalu muncul kotak merah berisi <i>error</i>, yaitu pesan bahwa query-mu tidak bisa dijalankan. Itu wajar, orang berpengalaman pun mengalaminya. Pesannya justru membantu, karena menunjuk tempat masalahnya.</p>
<p>Tiga salah ketik di bawah ini gampang terjadi. Klik satu per satu. Tulisan seperti <i>kode 42601</i> di ujung pesan adalah nomor jenis kesalahan. Tidak perlu dihafal: gunanya untuk mencari penjelasannya di dokumentasi PostgreSQL.</p>`,
        { judul: "Tiga salah ketik, tiga pesan", banding: [
          { nama: "Koma berlebih", sql: "select order_id, channel,\nfrom app.orders;", galat: "42601",
            t: "<p>Ada koma setelah <code>channel</code>, jadi database menunggu nama kolom berikutnya, tetapi yang datang <code>from</code>. Pesan <i>syntax error</i> berarti susunan kalimatnya salah. Hapus koma itu.</p>" },
          { nama: "Salah ketik kolom", sql: "select order_id, chanel\nfrom app.orders;", galat: "42703",
            t: "<p>Kolom <code>chanel</code> tidak ada, yang benar <code>channel</code> dengan dua n. Kalau ragu soal ejaan, buka Kamus data.</p>" },
          { nama: "Lupa skema", sql: "select order_id\nfrom orders;", galat: "42P01",
            t: "<p>Tanpa <code>app.</code> di depan, database tidak menemukan tabelnya. Tulis <code>app.orders</code>.</p>" },
        ] },
        `<p>Ada juga hal yang tidak membuat error, jadi kamu boleh santai soal ini:</p>
<ul><li>Huruf besar atau kecil sama saja untuk kata perintah. <code>select</code> dan <code>SELECT</code> dibaca sama.</li>
<li>Spasi dan baris baru bebas. Satu bagian per baris membuat query lebih mudah dibaca.</li>
<li>Titik koma (<code>;</code>) menandai akhir query. Kalau hanya ada satu query, boleh dihilangkan.</li>
<li>Teks setelah dua tanda minus (<code>--</code>) adalah <b>komentar</b>, catatan untuk manusia yang diabaikan database.</li></ul>`,
        { sql: "-- kota dan pulaunya\nSELECT city_name, island\nFROM app.cities",
          note: "Huruf besar, tanpa titik koma, dengan komentar di atasnya. Tetap berjalan." },
      ],
      cek: {
        q: "Query <code>select full_name, emial from app.customers</code> gagal. Kolom di tabel bernama <code>email</code>. Apa yang perlu diperbaiki?",
        opsi: [
          { t: "Tulis nama kolomnya dengan ejaan yang persis, <code>email</code>", benar: true, kenapa: "Database hanya mengenal nama yang ada di tabel. Ia tidak menebak maksudmu dari ejaan yang mirip." },
          { t: "Tambahkan titik koma di akhir query", kenapa: "Titik koma hanya menandai akhir query. Tidak ada hubungannya dengan nama kolom yang salah." },
          { t: "Ganti <code>select</code> menjadi huruf besar semua", kenapa: "Huruf besar kecil pada kata perintah tidak berpengaruh sama sekali." },
        ],
      },
    },
    {
      title: "Mengintip tabel tanpa membanjiri layar",
      isi: [
        `<p>Senior memintamu melihat-lihat tabel produk. "Intip saja, jangan tarik semuanya." Kamu belum hafal nama kolomnya, jadi pakai tanda bintang (<code>*</code>), yang berarti "semua kolom". Untuk membatasi jumlah baris, tambahkan <code>LIMIT</code> di akhir query.</p>`,
        { sql: "select *\nfrom app.products\nlimit 3;",
          note: "Kolom <code>sku</code> (<i>stock keeping unit</i>) adalah kode unik produk. Di kolom harga, titik adalah tanda desimal, bukan pemisah ribuan: <code>450900.00</code> berarti Rp 450.900. Hasil query selalu tampil apa adanya seperti ini. Tabel pesanan di awal bab sudah dirapikan, jadi di sana tertulis 12.000." },
        `<p><code>LIMIT 3</code> berarti "paling banyak tiga baris". Berguna sekali untuk tabel besar: tabel pelanggan berisi 1.500 baris, tabel pesanan 12.007 baris.</p>
<p>Ada satu hal penting. LIMIT menjamin <i>jumlah</i> barisnya, tetapi tidak menjamin <i>baris mana</i> yang keluar. Tabel di database tidak punya urutan tetap seperti spreadsheet yang kamu lihat di layar. Kalau urutannya tidak diminta, hasilnya tergantung cara PostgreSQL membaca tabel saat itu, dan bisa berubah. Jadi tiga produk di atas tidak boleh disebut "tiga produk pertama" atau "tiga produk termurah".</p>
<aside class="kerja"><p><code>select *</code> enak untuk mengintip. Di query yang disimpan untuk dipakai berulang, sebutkan kolomnya satu per satu. Query dengan <code>*</code> ikut membawa kolom yang tidak dipakai, dan hasilnya berubah diam-diam kalau tabel itu ditambah kolom baru.</p></aside>`,
      ],
      cek: {
        q: "Kamu diminta menyebut pelanggan yang paling awal mendaftar. Rekanmu menyarankan <code>select full_name from app.customers limit 1</code>. Apa masalahnya?",
        opsi: [
          { t: "Baris yang keluar tidak dijamin yang paling awal mendaftar", benar: true, kenapa: "Tidak ada perintah pengurutan, jadi database boleh mengembalikan baris mana saja. Jawabannya bisa kelihatan masuk akal tetapi salah." },
          { t: "LIMIT tidak boleh diisi angka 1", kenapa: "Angka 1 sah. Query-nya berjalan tanpa error, hanya saja jawabannya belum tentu benar." },
          { t: "Harus memakai <code>select *</code> supaya database tahu urutannya", kenapa: "Memilih semua kolom tidak mengubah urutan baris sama sekali." },
        ],
      },
      latihan: ["sql-01-02", "sql-01-04"],
    },
    {
      title: "Tim keuangan tidak mengerti shipping_fee",
      isi: [
        `<p>Kamu mengirim daftar pesanan ke tim keuangan. Balasannya: "shipping_fee itu apa?" Judul kolom di database cocok untuk programmer, belum tentu untuk mereka. Dengan <code>AS</code> kamu memberi judul lain pada kolom hasil.</p>`,
        { sql: "select order_id as nomor_pesanan,\n       shipping_fee as ongkir\nfrom app.orders\nlimit 5;",
          note: "Judul hasilnya nomor_pesanan dan ongkir. Nama baru seperti ini disebut alias. Yang berubah hanya judul di hasil, sedangkan tabelnya tetap sama." },
        `<p>Kata <code>AS</code> sebenarnya boleh dihilangkan. Kedengarannya enak, tetapi di sinilah jebakannya: kalau kamu lupa satu koma, database menyangka nama kedua adalah alias. Bandingkan:</p>`,
        { judul: "Satu koma yang hilang", banding: [
          { nama: "Dengan koma", sql: "select product_name, list_price\nfrom app.products\nlimit 3;",
            t: "<p>Dua kolom: nama produk dan harganya (<code>list_price</code>).</p>" },
          { nama: "Lupa koma", sql: "select product_name list_price\nfrom app.products\nlimit 3;",
            t: "<p>Hanya satu kolom, berjudul <code>list_price</code>, berisi nama produk. Tidak ada error, jadi mudah terlewat.</p>" },
        ] },
        `<p>Tulis <code>AS</code> setiap kali memberi alias, supaya koma yang hilang lebih gampang ketahuan. Kalau hasil query punya kolom lebih sedikit dari yang kamu minta, periksa komanya dulu.</p>`,
      ],
      cek: {
        q: "Hasil query <code>select full_name email from app.customers</code> ternyata hanya satu kolom berjudul <code>email</code>. Isi kolom itu apa?",
        opsi: [
          { t: "Nama pelanggan", benar: true, kenapa: "Tanpa koma, <code>email</code> dibaca sebagai alias untuk <code>full_name</code>. Isinya tetap nama." },
          { t: "Alamat email pelanggan", kenapa: "Kolom email di tabel tidak diambil. Kata <code>email</code> di situ hanya judul." },
          { t: "Nama dan email digabung dalam satu sel", kenapa: "Tidak ada yang digabung. Satu kolom diambil, lalu judulnya diganti." },
        ],
      },
      latihan: ["sql-01-05"],
    },
    {
      title: "Lima pesanan paling baru, tolong",
      isi: [
        `<p>Layanan pelanggan mengirim pesan dalam bahasa Inggris:</p>
<blockquote class="tiket" lang="en"><b>Customer service, chat</b><p>Can you send me the five most recent orders? Order number, time and status, newest first.</p></blockquote>
<p><i>Most recent</i> berarti paling baru, <i>newest first</i> berarti yang terbaru ditaruh paling atas, dan <i>five</i> berarti cukup lima. LIMIT saja tidak bisa, karena barisnya harus diurutkan dulu. Tugas itu milik <code>ORDER BY</code>, yang ditulis setelah FROM dan sebelum LIMIT.</p>`,
        { sql: "select order_id, order_ts, status\nfrom app.orders\norder by order_ts desc\nlimit 5;",
          note: "Urutkan pesanan menurut waktu, dari yang terbaru, lalu ambil lima. Pesanan 112007 di urutan teratas, dibuat 31 Oktober 2025. Itu tanggal terakhir di data." },
        `<p><code>DESC</code> (<i>descending</i>) berarti dari besar ke kecil. Untuk tanggal, "besar" berarti baru. Lawannya <code>ASC</code> (<i>ascending</i>), dari kecil ke besar: angka kecil dulu, tanggal lama dulu, huruf A ke Z. ASC adalah urutan bawaan, jadi boleh tidak ditulis.</p>
<p>Ganti <code>desc</code> menjadi <code>asc</code> lewat tombol Ubah, dan lima pesanan <i>pertama</i> TokoKita muncul, semuanya dari 1 Januari 2024.</p>`,
      ],
      cek: {
        q: "Gudang minta lima produk yang <b>paling murah</b>. Mana yang benar?",
        opsi: [
          { t: "<code>order by list_price limit 5</code>", benar: true, kenapa: "Tanpa ASC atau DESC, urutannya dari kecil ke besar, jadi lima teratas adalah yang termurah." },
          { t: "<code>order by list_price desc limit 5</code>", kenapa: "DESC menaruh harga terbesar di atas, sehingga yang keluar justru lima termahal." },
          { t: "<code>limit 5</code> tanpa ORDER BY", kenapa: "Jumlahnya memang lima, tetapi produknya bisa yang mana saja." },
        ],
      },
      latihan: ["sql-01-10"],
    },
    {
      title: "Kalau nilainya sama, siapa di atas?",
      isi: [
        `<p>Perhatikan delapan pesanan tadi kalau diurutkan dari ongkir termahal:</p>`,
        { tabel: "select order_id, shipping_fee from app.orders where order_id between 104487 and 104494 order by shipping_fee desc, order_id",
          judul: "Ongkir delapan pesanan, dari termahal", kolom: ["Nomor", "Ongkir"], sorot: [3, 4] },
        `<p>Pesanan 104487 dan 104494 sama-sama membayar 12.000. Siapa yang nomor tiga? Kalau query-mu hanya berkata "urutkan menurut ongkir", database bebas menaruh salah satunya dulu, dan lain kali bisa terbalik.</p>
<p>Tambahkan kolom kedua di ORDER BY, dipisahkan koma. Kolom pertama mengurutkan, dan kolom kedua baru dipakai untuk baris yang nilai pertamanya sama. Kolom kedua ini disebut <b>penentu urutan</b> (<i>tie-breaker</i>).</p>`,
        { sql: "select order_id, channel, shipping_fee\nfrom app.orders\norder by shipping_fee desc, order_id\nlimit 5;",
          note: "Banyak pesanan punya ongkir 35.000, jadi order_id yang menentukan siapa masuk lima besar: nomor terkecil dulu." },
        `<p>Arah urutan berlaku per kolom. Di sini <code>desc</code> hanya untuk ongkir, sedangkan <code>order_id</code> tetap dari kecil ke besar.</p>
<aside class="jebak"><p>Daftar "5 teratas" tanpa penentu urutan bisa terlihat benar saat kamu coba, lalu berbeda saat dipakai orang lain. Kalau nilai kolom pertama bisa kembar, beri kolom kedua.</p></aside>`,
      ],
      cek: {
        q: "Kamu membuat daftar kota dengan <code>order by province, city_name</code>. Apa peran <code>city_name</code>?",
        opsi: [
          { t: "Mengurutkan kota di dalam provinsi yang sama", benar: true, kenapa: "Kolom kedua hanya bekerja untuk baris yang provinsinya sama, misalnya semua kota di Jawa Barat." },
          { t: "Mengurutkan ulang seluruh daftar menurut nama kota", kenapa: "Urutan provinsi tetap yang utama. Kota dari provinsi lain tidak akan bercampur." },
          { t: "Membuang kota yang provinsinya kembar", kenapa: "ORDER BY hanya mengatur urutan. Tidak ada baris yang dibuang." },
        ],
      },
      latihan: ["sql-01-07", "sql-01-06", "sql-01-09"],
    },
    {
      title: "Kembali ke delapan pesanan itu",
      isi: [
        `<p>Di awal hari senior menunjukkan delapan pesanan dari tengah tabel. Sekarang kamu sudah punya alat untuk memintanya sendiri. Yang kurang satu: cara melewati baris. Namanya <code>OFFSET</code>, dan <code>offset 5</code> berarti "lewati lima baris pertama".</p>
<p>Nomor pesanan TokoKita dimulai dari 100001 dan berurutan tanpa lompatan. Jadi pesanan 104487 ada di urutan ke-4.487, dan yang harus dilewati 4.486 baris.</p>`,
        { sql: "select order_id, order_ts, channel, status, shipping_fee, voucher_code\nfrom app.orders\norder by order_id\nlimit 8 offset 4486;",
          tebak: "Nomor pesanan berapa yang muncul paling atas?",
          note: "Urutkan menurut nomor, lewati 4.486 baris, ambil delapan. Itu dia, 104487 sampai 104494, persis tabel pertama yang kamu lihat." },
        `<p>Urutan kerjanya: urutkan dulu (<code>ORDER BY</code>), lewati (<code>OFFSET</code>), lalu ambil (<code>LIMIT</code>). Karena itu OFFSET hanya masuk akal bersama ORDER BY. Tanpa urutan, "lewati lima baris pertama" tidak jelas maksudnya.</p>
<p>Pasangan LIMIT dan OFFSET juga dipakai untuk halaman. Daftar produk di toko online yang menampilkan 5 produk per halaman mengambil halaman kedua dengan <code>limit 5 offset 5</code>.</p>`,
      ],
      cek: {
        q: "Daftar produk ditampilkan 10 per halaman, diurutkan dengan ORDER BY. Query mana yang mengambil halaman ketiga?",
        opsi: [
          { t: "<code>limit 10 offset 20</code>", benar: true, kenapa: "Dua halaman sebelumnya berisi 20 baris. Lewati semuanya, lalu ambil 10." },
          { t: "<code>limit 10 offset 30</code>", kenapa: "Ini melewati tiga halaman, sehingga yang keluar halaman keempat." },
          { t: "<code>limit 30 offset 10</code>", kenapa: "Angkanya tertukar peran: LIMIT adalah banyaknya baris yang diambil, jadi ini mengembalikan paling banyak 30 baris." },
        ],
      },
      latihan: ["sql-01-08"],
    },
  ],
  tsql: [
    { pg: "SELECT … LIMIT 5", tsql: "SELECT TOP (5) …", note: "Di SQL Server, jumlah baris ditulis tepat setelah SELECT. Sintaks SELECT di dokumentasi SQL Server tidak memuat LIMIT. Tulis angkanya di dalam kurung; TOP 5 tanpa kurung masih diterima, tetapi dokumentasinya menyarankan untuk tidak memakainya." },
    { pg: "ORDER BY … LIMIT 5 OFFSET 5", tsql: "ORDER BY … OFFSET 5 ROWS FETCH NEXT 5 ROWS ONLY", note: "Di SQL Server, OFFSET wajib ditulis bersama ORDER BY." },
    { pg: "\"nama kolom\"", tsql: "[nama kolom] atau \"nama kolom\"", note: "Tanda ini dipakai untuk nama yang mengandung spasi. SQL Server menerima kutip ganda dengan pengaturan bawaannya, sedangkan [ ] selalu diterima apa pun pengaturannya. Di PostgreSQL, nama tanpa tanda kutip selalu dibaca sebagai huruf kecil." },
    { pg: "app.cities", tsql: "dbo.cities", note: "Skema bawaan SQL Server bernama dbo. Nama lengkap di SQL Server bisa tiga bagian: database.skema.tabel. Aplikasi untuk menulis query di SQL Server bernama SSMS (<i>SQL Server Management Studio</i>)." },
    { pg: "-- komentar", tsql: "-- komentar", note: "Sama di kedua dialek." },
  ],
  summary: [
    "Database menyimpan data dalam tabel. Satu baris adalah satu catatan, satu kolom adalah satu jenis keterangan.",
    "Tabel dikelompokkan dalam skema dan ditulis lengkap: <code>app.cities</code>.",
    "<code>SELECT kolom FROM skema.tabel</code> mengambil kolom tertentu; <code>SELECT *</code> mengambil semua kolom.",
    "<code>AS</code> memberi nama lain pada kolom hasil. Lupa koma diam-diam membuat alias.",
    "<code>ORDER BY</code> mengurutkan (<code>ASC</code> kecil ke besar, <code>DESC</code> besar ke kecil). Tambahkan kolom kedua sebagai penentu urutan.",
    "<code>LIMIT</code> membatasi jumlah baris, <code>OFFSET</code> melewati baris. Tanpa ORDER BY, baris mana yang keluar tidak dijamin.",
  ],
  drills,
};
