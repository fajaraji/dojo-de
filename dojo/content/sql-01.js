// Bab 1 SQL: data, tabel, dan SELECT pertama.
import { drills } from "./soal/sql-01.js";

export default {
  id: "sql-01",
  part: "sql",
  title: "Data, tabel, dan SELECT pertama",
  topik: "SELECT, FROM, AS, ORDER BY, LIMIT, dan OFFSET",
  lead: "Hari pertamamu di TokoKita, sebuah toko online. Rekan-rekanmu mulai minta daftar: pesanan, produk, pelanggan. Di bab ini kamu belajar mengambil daftar itu sendiri dari database, walaupun sebelumnya kamu hanya pernah membuka Excel.",
  minutes: 100,
  goals: [
    "Menjelaskan apa itu database, tabel, baris, kolom, dan skema.",
    "Menulis query untuk mengambil kolom tertentu dari sebuah tabel.",
    "Memberi nama lain pada kolom hasil dengan <code>AS</code>.",
    "Mengurutkan hasil dengan <code>ORDER BY</code> dan membatasi jumlah baris dengan <code>LIMIT</code> dan <code>OFFSET</code>.",
    "Menulis komentar, titik koma, dan judul kolom yang memakai spasi tanpa membuat error.",
    "Mengatur letak sel kosong dalam urutan, dan menulis bentuk baku <code>OFFSET</code> dan <code>FETCH FIRST</code>.",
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
    { term: "alias", def: "Nama lain yang kamu berikan pada kolom hasil, ditulis dengan AS." },
    { term: "komentar", def: "Catatan untuk manusia di dalam query. Database tidak menjalankannya." },
    { term: "penentu urutan", def: "Kolom tambahan di ORDER BY yang baru dipakai kalau nilai kolom sebelumnya sama. Disebut juga <i>tie-breaker</i>." },
    { term: "T-SQL", def: "Transact-SQL, dialek SQL milik Microsoft. Dipakai SQL Server dan Azure SQL Database." },
  ],
  introduces: ["SELECT", "FROM", "SELECT *", "AS", "LIMIT", "OFFSET", "ORDER BY", "ASC", "DESC", "NULLS", "FETCH FIRST", "ROWS"],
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
<p>Lihat kolom voucher. Hanya pesanan 104490 yang terisi. Di baris lain tertulis <b>NULL</b>, tanda bahwa sel itu tidak berisi nilai apa pun. Pesanannya memang tidak memakai voucher. NULL berbeda dengan angka 0: ongkir pesanan 104490 adalah 0, dan itu angka sungguhan.</p>
<p>Sel kosong seperti ini muncul di tabel lain juga, misalnya pelanggan yang tidak mengisi nomor telepon.</p>`,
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
        `<p>Baca satu baris: <code>city_id</code> adalah nomor kota, <code>city_name</code> nama kotanya, <code>province</code> provinsinya (Jakarta ada di provinsi DKI Jakarta), dan <code>island</code> pulaunya. Satu baris berarti satu kota, dan setiap kolom berisi satu jenis keterangan tentang kota itu. Hasil query pun selalu berbentuk tabel seperti ini.</p>`,
        `<p>Daftar semua tabel dan kolom ada di <a href="#kamus">Kamus data TokoKita</a>. Ada banyak produk database, dan yang sering kamu temui adalah PostgreSQL (dipakai kursus ini) dan SQL Server. Keduanya memakai SQL, tetapi masing-masing punya <b>dialek</b>: sebagian besar perintah sama, sebagian kecil berbeda. Dialek SQL Server disebut T-SQL (<i>Transact-SQL</i>), dan di akhir setiap bab ada padanannya.</p>`,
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
      title: "Bagaimana meninggalkan catatan di dalam query?",
      isi: [
        `<p>Senior memintamu menyimpan query daftar kota supaya bisa dipakai lagi minggu depan. "Tulis untuk apa query itu," katanya, "nanti kamu sendiri lupa." Catatan yang ditulis di dalam query disebut <b>komentar</b>. Database mengabaikannya saat menjalankan query.</p>
<p>Ada dua cara menulisnya. Tanda <code>--</code> mengabaikan teks sampai akhir baris itu saja. Tanda <code>/*</code> membuka komentar yang boleh sepanjang beberapa baris, dan <code>*/</code> menutupnya.</p>`,
        { sql: "/* Daftar kota pelanggan.\n   Dipakai layanan pelanggan. */\nselect city_name,   -- nama kota\n       province    -- provinsinya\nfrom app.cities;",
          note: "Hasilnya sama seperti tanpa komentar. Komentar boleh di baris sendiri atau di ujung baris kode." },
        `<p>Komentar juga dipakai untuk mematikan satu baris sementara tanpa menghapusnya. Di sini kolom <code>island</code> dimatikan dengan <code>--</code>. Perhatikan letak komanya: ditulis di depan <code>island</code>, sehingga waktu baris itu dimatikan tidak ada koma yang tertinggal di belakang <code>city_name</code>.</p>`,
        { sql: "select city_name\n       -- , island\nfrom app.cities\nlimit 3;", note: "Menaruh koma di depan nama kolom membuat barisnya bisa dimatikan tanpa mengubah baris lain." },
        `<p><b>Kesalahan yang sering terjadi</b>: lupa menutup komentar. Semua teks sesudah <code>/*</code> dianggap catatan, sampai akhir query.</p>`,
        { sql: "select city_name\n/* daftar kota\nfrom app.cities;", galat: "42601" },
        `<h3>Titik koma</h3>
<p><b>Titik koma</b> (<code>;</code>) menandai akhir satu query. Kalau berkasmu berisi dua query, titik koma memisahkannya, dan database menjalankannya satu per satu dari atas:</p>
<pre class="sql"><code>select city_name from app.cities;
select product_name from app.products;</code></pre>
<p>Yang sering keliru adalah menaruh titik koma terlalu awal. Semua yang di belakangnya dianggap query baru, dan <code>limit 3</code> sendirian bukan query:</p>`,
        { sql: "select city_name from app.cities;\nlimit 3;", galat: "42601" },
      ],
      cek: {
        q: "Query-mu berisi <code>select city_name /* , province */ from app.cities</code>. Berapa kolom di hasilnya?",
        opsi: [
          { t: "Satu kolom, yaitu <code>city_name</code>", benar: true, kenapa: "Teks di antara /* dan */ diabaikan, termasuk koma dan province." },
          { t: "Dua kolom, karena komentar hanya catatan", kenapa: "Komentar memang hanya catatan, sehingga isinya tidak ikut dijalankan sama sekali." },
          { t: "Tidak ada hasil, komentarnya membuat error", kenapa: "Komentar blok boleh berada di tengah baris, asalkan ditutup dengan benar." },
        ],
      },
      latihan: ["sql-01-12", "sql-01-13"],
    },
    {
      title: "Mengintip tabel tanpa membanjiri layar",
      isi: [
        `<p>Senior memintamu melihat-lihat tabel produk. "Intip saja, jangan tarik semuanya." Kamu belum hafal nama kolomnya, jadi pakai tanda bintang (<code>*</code>), yang berarti "semua kolom". Untuk membatasi jumlah baris, tambahkan <code>LIMIT</code> di akhir query.</p>`,
        { sql: "select *\nfrom app.products\nlimit 3;",
          note: "Kolom <code>sku</code> (<i>stock keeping unit</i>) adalah kode unik produk. Di kolom harga, titik adalah tanda desimal, bukan pemisah ribuan: <code>450900.00</code> berarti Rp 450.900. Hasil query selalu tampil apa adanya seperti ini. Tabel pesanan di awal bab sudah dirapikan, jadi di sana tertulis 12.000." },
        `<p>Contoh kode produk itu TK-10007, yang tertulis di kemasan dan dipakai pemasok. Kolom hasil <code>*</code> tampil dengan urutan yang sama seperti susunan tabelnya.</p>
<p><code>LIMIT 3</code> berarti "paling banyak tiga baris". Berguna sekali untuk tabel besar: tabel pelanggan berisi 1.500 baris, tabel pesanan 12.007 baris.</p>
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
        `<p>Jadi <code>select product_name nama_produk</code> juga sah: nama kedua menjadi alias. Alias satu kata dengan huruf kecil tidak perlu tanda apa pun. Aturan ini tidak berlaku kalau kata yang kamu pakai sebagai alias sudah dipakai SQL sebagai kata perintah, misalnya <code>from</code>.</p>
<p>Tulis <code>AS</code> setiap kali memberi alias, supaya koma yang hilang lebih gampang ketahuan. Kalau hasil query punya kolom lebih sedikit dari yang kamu minta, periksa komanya dulu.</p>`,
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
      title: "Keuangan minta judul kolomnya pakai spasi",
      isi: [
        `<p>Tim keuangan membalas lagi: judulnya mau <i>Nomor Pesanan</i>, dengan huruf besar dan spasi, persis seperti di laporan mereka. Alias biasa tidak bisa memuat spasi. Kalau kamu menulis <code>as Nomor Pesanan</code>, database membaca <code>Nomor</code> sebagai alias lalu bingung melihat kata sesudahnya.</p>
<p>Bungkus nama itu dengan <b>kutip ganda</b> (<code>"…"</code>). Teks di dalamnya dipakai apa adanya, termasuk spasi dan huruf besarnya.</p>`,
        { sql: "select order_id as \"Nomor Pesanan\",\n       shipping_fee as \"Ongkos Kirim\"\nfrom app.orders\nlimit 3;", note: "Judul di hasil persis seperti yang kamu tulis." },
        `<p>Kenapa tanpa kutip ganda hurufnya berubah? Database menganggap nama yang ditulis polos sebagai huruf kecil semua. <code>Order_ID</code> dan <code>order_id</code> dibaca sama. Coba bandingkan judul hasilnya:</p>`,
        { judul: "Huruf besar di nama", banding: [
          { nama: "Tanpa kutip", sql: "select Order_ID as NomorPesanan\nfrom app.orders\nlimit 2;",
            t: "<p>Judulnya menjadi huruf kecil semua: <code>nomorpesanan</code>.</p>" },
          { nama: "Dengan kutip", sql: "select Order_ID as \"NomorPesanan\"\nfrom app.orders\nlimit 2;",
            t: "<p>Huruf besarnya dipertahankan.</p>" },
        ] },
        `<p>Kutip ganda juga membuat nama kolom jadi <b>peka huruf</b>: <code>"Order_ID"</code> hanya cocok dengan kolom yang dibuat persis seperti itu. Kolom TokoKita dibuat dengan huruf kecil, jadi query ini gagal:</p>`,
        { sql: "select \"Order_ID\"\nfrom app.orders;", galat: "42703" },
        `<p>Ingat dua tanda yang mirip. <b>Kutip ganda</b> membungkus nama (kolom, tabel, alias). Kutip tunggal (<code>'…'</code>) membungkus teks isi data. Kalau nama alias memang harus memuat kutip ganda, tulis dua kali: <code>"Harga ""promo"""</code>.</p>
<p>Huruf besar dan kecil pada kata perintah tetap bebas. Aturan ini hanya menyangkut nama. Untuk nama yang kamu buat sendiri, huruf kecil dengan garis bawah membuatmu tidak perlu mengetik kutip.</p>`,
      ],
      cek: {
        q: "Rekanmu menulis <code>select full_name as Nama Lengkap from app.customers</code> dan mendapat error. Perbaikan mana yang tepat?",
        opsi: [
          { t: "<code>full_name as \"Nama Lengkap\"</code>", benar: true, kenapa: "Kutip ganda membuat seluruh teks, termasuk spasinya, menjadi satu nama." },
          { t: "<code>full_name as 'Nama' Lengkap</code>", kenapa: "Kutip tunggal dipakai untuk teks isi data, dan kata Lengkap tetap tertinggal di luar." },
          { t: "<code>\"full_name as Nama Lengkap\"</code>", kenapa: "Seluruh potongan itu dianggap satu nama kolom, padahal kolom seperti itu tidak ada." },
        ],
      },
      latihan: ["sql-01-14"],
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
        `<p>Aturannya: selama nilainya sama di semua kolom ORDER BY, urutan di antara baris itu tidak pasti. Karena itu kolom terakhir sebaiknya unik, misalnya nomor pesanan.</p>
<p>Arah urutan berlaku per kolom. Di sini <code>desc</code> hanya untuk ongkir, sedangkan <code>order_id</code> tetap dari kecil ke besar.</p>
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
      title: "Direktur tidak punya atasan. Di mana ia muncul?",
      isi: [
        `<p>Bagian HR minta daftar karyawan diurutkan menurut atasannya. Tabel <code>app.staff</code> punya kolom <code>manager_id</code>, yaitu nomor atasan. Direktur tidak punya atasan, jadi selnya NULL. Di mana baris itu ditaruh waktu diurutkan?</p>`,
        { judul: "Di mana NULL berada?", banding: [
          { nama: "Kecil ke besar", sql: "select full_name, manager_id\nfrom app.staff\norder by manager_id, staff_id\nlimit 4;",
            t: "<p>Direktur tidak terlihat di empat teratas. Dengan urutan kecil ke besar, NULL ditaruh <b>paling bawah</b>.</p>" },
          { nama: "Besar ke kecil", sql: "select full_name, manager_id\nfrom app.staff\norder by manager_id desc, staff_id\nlimit 4;",
            t: "<p>Kebalikannya: NULL ditaruh <b>paling atas</b>. PostgreSQL memperlakukan NULL seolah lebih besar dari angka berapa pun.</p>" },
        ] },
        `<p>Ini sering mengejutkan. Daftar "atasan bernomor paling besar" malah dibuka oleh orang tanpa atasan. Kamu bisa menentukan sendiri letaknya dengan <code>NULLS FIRST</code> (kosong di atas) atau <code>NULLS LAST</code> (kosong di bawah), ditulis setelah kolomnya dan setelah ASC atau DESC.</p>`,
        { sql: "select full_name, manager_id\nfrom app.staff\norder by manager_id desc nulls last, staff_id\nlimit 4;",
          note: "Sekarang daftar besar ke kecil dimulai dari nomor atasan 10, dan yang kosong dibuang ke bawah." },
        { sql: "select full_name, manager_id as atasan\nfrom app.staff\norder by atasan nulls first, staff_id\nlimit 3;",
          note: "Direktur di urutan pertama. ORDER BY juga boleh memakai alias dari SELECT, di sini <code>atasan</code>." },
        `<p>Kalau kolom yang kamu urutkan bisa kosong, tulis NULLS FIRST atau LAST. Pembaca query tidak perlu mengingat aturan bawaannya, dan hasilnya tidak berubah kalau query itu dipindahkan ke database lain. SQL Server, misalnya, menganggap NULL paling kecil, sehingga urutannya terbalik dari PostgreSQL.</p>`,
      ],
      cek: {
        q: "Kamu mengurutkan pelanggan dengan <code>order by phone desc</code>. Sebagian pelanggan tidak punya telepon. Di mana mereka muncul di PostgreSQL?",
        opsi: [
          { t: "Paling atas", benar: true, kenapa: "NULL dianggap paling besar, dan DESC menaruh yang besar di atas." },
          { t: "Paling bawah", kenapa: "Itu yang terjadi dengan urutan kecil ke besar, atau kalau kamu menulis NULLS LAST." },
          { t: "Tidak tampil sama sekali", kenapa: "ORDER BY hanya mengatur urutan. Semua baris tetap ada." },
        ],
      },
      latihan: ["sql-01-15", "sql-01-16"],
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
    {
      title: "Query dari tim lain memakai FETCH FIRST",
      isi: [
        `<p>Kamu menerima query dari tim lain, dan tidak ada LIMIT di dalamnya. Yang ada <code>offset 5 rows fetch first 5 rows only</code>. Itu cara <b>baku</b> untuk hal yang sama, artinya cara yang ditulis di standar SQL (aturan bersama yang diikuti banyak produk database): lewati 5 baris, ambil 5 baris. <code>LIMIT</code> lebih pendek, tetapi di luar standar.</p>`,
        { judul: "Dua cara menulis halaman kedua", banding: [
          { nama: "LIMIT", sql: "select product_name, list_price\nfrom app.products\norder by list_price desc, product_name\nlimit 5 offset 5;",
            t: "<p>Bentuk pendek yang dikenal PostgreSQL.</p>" },
          { nama: "FETCH FIRST", sql: "select product_name, list_price\nfrom app.products\norder by list_price desc, product_name\noffset 5 rows\nfetch first 5 rows only;",
            t: "<p>Bentuk baku. Hasilnya sama persis. <code>FIRST</code> dan <code>NEXT</code>, juga <code>ROW</code> dan <code>ROWS</code>, boleh dipertukarkan.</p>" },
        ] },
        `<p>Kalau hanya ingin beberapa baris pertama, <code>OFFSET</code> boleh dihilangkan: <code>fetch first 3 rows only</code>. Di SQL Server, <code>FETCH</code> tidak bisa berdiri sendiri, harus didahului <code>OFFSET</code>. Untuk mengambil N teratas di sana dipakai <code>TOP</code>:</p>
<pre class="sql"><code>-- SQL Server
select top (5) product_name from app.products order by list_price desc;

select product_name from app.products order by list_price desc
offset 0 rows fetch next 5 rows only;</code></pre>
<h3>Kalau baris ke-4 dan ke-5 harganya sama</h3>
<p>Kamu diminta empat produk termahal. Ternyata produk keempat dan kelima sama-sama 505.900. Memotong di empat berarti membuang salah satunya hanya karena urutan nama. Bentuk baku punya pilihan <code>WITH TIES</code> (beserta baris lain yang nilainya sama):</p>
<pre class="sql"><code>select product_name, list_price
from app.products
order by list_price desc
fetch first 4 rows with ties;</code></pre>`,
        { tabel: "select product_name, list_price from app.products order by list_price desc fetch first 4 rows with ties", judul: "Hasil query di atas: lima baris", kolom: ["Produk", "Harga"], sorot: [4, 5] },
        `<p>Kamu minta 4, keluar 5, karena yang nilainya sama dengan baris terakhir ikut. <code>WITH TIES</code> wajib memakai ORDER BY. SQL Server punya yang serupa: <code>select top (4) with ties …</code>. Pakai ini kalau aturan bisnisnya "semua yang setara ikut", dan pakai penentu urutan kalau jumlah barisnya harus pas.</p>`,
      ],
      cek: {
        q: "Kamu harus menulis halaman ketiga, 10 baris per halaman, dengan bentuk baku. Mana yang tepat?",
        opsi: [
          { t: "<code>offset 20 rows fetch next 10 rows only</code>", benar: true, kenapa: "Dua halaman sebelumnya berisi 20 baris, lalu diambil 10." },
          { t: "<code>offset 30 rows fetch next 10 rows only</code>", kenapa: "Ini melewati tiga halaman, jadi yang keluar halaman keempat." },
          { t: "<code>offset 10 rows fetch next 20 rows only</code>", kenapa: "Angkanya tertukar: yang dilewati jadi 10 dan yang diambil 20." },
        ],
      },
      latihan: ["sql-01-17"],
    },
  ],
  perintah: [
    { kelompok: "Mengambil data", bentuk: "SELECT kolom1, kolom2\nFROM skema.tabel", arti: "Mengambil kolom yang disebut, satu baris hasil untuk setiap baris tabel. Lupa koma membuat nama kedua jadi alias." },
    { bentuk: "SELECT *\nFROM skema.tabel", arti: "Semua kolom. Praktis untuk mengintip, jangan untuk query yang disimpan." },
    { bentuk: "SELECT kolom AS nama_baru FROM skema.tabel", arti: "Memberi judul lain pada kolom hasil. Kata AS boleh dihilangkan, tetapi lebih aman ditulis." },
    { bentuk: "SELECT kolom AS \"Nama Dengan Spasi\" FROM skema.tabel", arti: "Judul dengan spasi atau huruf besar dibungkus kutip ganda. Kutip tunggal untuk teks, bukan nama." },
    { kelompok: "Mengurutkan", bentuk: "ORDER BY kolom ASC", arti: "Kecil ke besar (bawaan, boleh tidak ditulis)." },
    { bentuk: "ORDER BY kolom1 DESC, kolom2", arti: "Besar ke kecil. kolom2 baru dipakai kalau nilai kolom1 sama. Arah berlaku per kolom." },
    { bentuk: "ORDER BY kolom DESC NULLS LAST", arti: "Menaruh sel kosong di bawah. NULLS FIRST menaruhnya di atas. Bawaan PostgreSQL: ASC kosong di bawah, DESC kosong di atas." },
    { kelompok: "Membatasi baris", bentuk: "LIMIT n", arti: "Paling banyak n baris. Tanpa ORDER BY, baris mana yang keluar tidak dijamin." },
    { bentuk: "LIMIT n OFFSET m", arti: "Lewati m baris, ambil n. Dipakai untuk halaman." },
    { bentuk: "OFFSET m ROWS FETCH FIRST n ROWS ONLY", arti: "Bentuk baku untuk LIMIT dan OFFSET." },
    { bentuk: "ORDER BY kolom\nFETCH FIRST n ROWS WITH TIES", arti: "Ikut mengambil baris yang nilainya sama dengan baris ke-n. Wajib ORDER BY.", lain: true },
    { bentuk: "SELECT TOP (n) kolom FROM skema.tabel", arti: "Cara SQL Server mengambil n baris pertama.", lain: true },
    { kelompok: "Catatan dan pemisah", bentuk: "-- komentar", arti: "Diabaikan sampai akhir baris." },
    { bentuk: "/* komentar\n   beberapa baris */", arti: "Diabaikan sampai */. Lupa menutupnya membuat error." },
    { bentuk: "query1;\nquery2;", arti: "Titik koma memisahkan query. Jangan menaruhnya di tengah query." },
  ],
  tsql: [
    { pg: "SELECT … LIMIT 5", tsql: "SELECT TOP (5) …", note: "Di SQL Server, jumlah baris ditulis tepat setelah SELECT. Sintaks SELECT di dokumentasi SQL Server tidak memuat LIMIT. Tulis angkanya di dalam kurung; TOP 5 tanpa kurung masih diterima, tetapi dokumentasinya menyarankan untuk tidak memakainya." },
    { pg: "ORDER BY … LIMIT 5 OFFSET 5", tsql: "ORDER BY … OFFSET 5 ROWS FETCH NEXT 5 ROWS ONLY", note: "Di SQL Server, OFFSET wajib ditulis bersama ORDER BY." },
    { pg: "\"nama kolom\"", tsql: "[nama kolom] atau \"nama kolom\"", note: "Tanda ini dipakai untuk nama yang mengandung spasi. SQL Server menerima kutip ganda dengan pengaturan bawaannya, sedangkan [ ] selalu diterima apa pun pengaturannya. Di PostgreSQL, nama tanpa tanda kutip selalu dibaca sebagai huruf kecil." },
    { pg: "app.cities", tsql: "dbo.cities", note: "Skema bawaan SQL Server bernama dbo. Nama lengkap di SQL Server bisa tiga bagian: database.skema.tabel. Aplikasi untuk menulis query di SQL Server bernama SSMS (<i>SQL Server Management Studio</i>)." },
    { pg: "-- komentar dan /* komentar */", tsql: "-- komentar dan /* komentar */", note: "Sama di kedua dialek. Di PostgreSQL dan SQL Server, komentar /* */ boleh bersarang, jadi setiap /* butuh penutupnya sendiri." },
    { pg: "ORDER BY kolom DESC NULLS LAST", tsql: "ORDER BY kolom DESC", note: "Sintaks ORDER BY SQL Server tidak memuat NULLS FIRST atau LAST. SQL Server menganggap NULL paling kecil, jadi DESC menaruhnya di bawah dan ASC menaruhnya di atas." },
    { pg: "FETCH FIRST 5 ROWS ONLY", tsql: "OFFSET 0 ROWS FETCH NEXT 5 ROWS ONLY", note: "Di SQL Server, FETCH hanya bisa ditulis sesudah OFFSET." },
    { pg: "FETCH FIRST 4 ROWS WITH TIES", tsql: "SELECT TOP (4) WITH TIES …", note: "Keduanya wajib memakai ORDER BY." },
  ],
  summary: [
    "Database menyimpan data dalam tabel. Satu baris adalah satu catatan, satu kolom adalah satu jenis keterangan.",
    "Tabel dikelompokkan dalam skema dan ditulis lengkap: <code>app.cities</code>.",
    "<code>SELECT kolom FROM skema.tabel</code> mengambil kolom tertentu; <code>SELECT *</code> mengambil semua kolom.",
    "<code>AS</code> memberi nama lain pada kolom hasil. Lupa koma diam-diam membuat alias.",
    "<code>ORDER BY</code> mengurutkan (<code>ASC</code> kecil ke besar, <code>DESC</code> besar ke kecil). Tambahkan kolom kedua sebagai penentu urutan.",
    "<code>LIMIT</code> membatasi jumlah baris, <code>OFFSET</code> melewati baris. Tanpa ORDER BY, baris mana yang keluar tidak dijamin.",
    "Bentuk bakunya <code>OFFSET m ROWS FETCH FIRST n ROWS ONLY</code>.",
    "Sel kosong diatur dengan <code>NULLS FIRST</code> atau <code>NULLS LAST</code>.",
    "Komentar ditulis <code>--</code> atau <code>/* */</code>; titik koma memisahkan query; nama dengan spasi atau huruf besar dibungkus kutip ganda.",
  ],
  drills,
};
