// Bab 2 SQL: menyaring baris dengan WHERE, dan menangani NULL.
import { drills } from "./soal/sql-02.js";

export default {
  id: "sql-02",
  part: "sql",
  title: "Menyaring baris: WHERE dan NULL",
  topik: "WHERE, AND, OR, IN, BETWEEN, LIKE, dan IS NULL",
  lead: "Layanan pelanggan jarang butuh seluruh isi tabel. Yang dicari pesanan yang batal, barang yang dikeluhkan, atau pesanan yang belum disentuh siapa pun. Di bab ini kamu belajar mengambil baris itu saja, dan tidak kehilangan baris kosong tanpa sadar.",
  minutes: 110,
  goals: [
    "Mengambil hanya baris yang memenuhi syarat dengan <code>WHERE</code>.",
    "Membandingkan angka, teks, dan tanggal dengan benar.",
    "Menggabungkan beberapa syarat dengan <code>AND</code>, <code>OR</code>, <code>NOT</code>, dan tanda kurung.",
    "Memakai <code>IN</code>, <code>BETWEEN</code>, <code>LIKE</code>, dan <code>ILIKE</code>.",
    "Menyaring sel kosong dengan <code>IS NULL</code> dan menghindari jebakan NULL.",
    "Membalik syarat dengan <code>NOT BETWEEN</code>, <code>NOT LIKE</code>, dan <code>NOT</code> di depan tanda kurung.",
    "Mencari tanda <code>%</code> atau <code>_</code> sebagai huruf biasa dengan <code>ESCAPE</code>.",
    "Memperlakukan NULL sebagai nilai biasa dengan <code>is distinct from</code>, <code>IS TRUE</code>, dan <code>IS FALSE</code>.",
  ],
  terms: [
    { term: "syarat", def: "Pernyataan yang hasilnya benar atau salah untuk setiap baris, misalnya <code>island = 'Jawa'</code>. Disebut juga <i>kondisi</i> atau <i>predikat</i>." },
    { term: "operator perbandingan", def: "Tanda untuk membandingkan dua nilai: <code>=</code>, <code>&lt;&gt;</code>, <code>&lt;</code>, <code>&gt;</code>, <code>&lt;=</code>, <code>&gt;=</code>." },
    { term: "logika tiga nilai", def: "Di SQL, hasil sebuah syarat bisa benar, salah, atau <i>tidak diketahui</i>. Hasil tidak diketahui muncul kalau ada NULL yang ikut dibandingkan." },
    { term: "rentang setengah terbuka", def: "Cara menulis rentang waktu dengan batas bawah ikut (<code>&gt;=</code>) dan batas atas tidak ikut (<code>&lt;</code>), misalnya satu bulan penuh." },
    { term: "karakter pelolos", def: "Tanda yang ditaruh di depan <code>%</code> atau <code>_</code> di pola LIKE supaya dibaca sebagai huruf biasa. Disebut juga <i>escape character</i>." },
  ],
  introduces: ["WHERE", "=", "<>", "!=", "<", ">", "<=", ">=", "AND", "OR", "NOT", "IN", "NOT IN", "BETWEEN", "LIKE", "ILIKE", "IS NULL", "IS NOT NULL", "NULL", "TRUE", "FALSE", "ESCAPE", "IS DISTINCT FROM", "IS NOT DISTINCT FROM"],
  sections: [
    {
      title: "Pesanan 104492 tidak pernah datang",
      isi: [
        `<p>Seorang pelanggan menghubungi layanan pelanggan: pesanan nomor 104492 tidak sampai-sampai. Tabel <code>app.orders</code> berisi 12.007 pesanan, dan kamu hanya butuh satu baris.</p>
<p>Tambahkan <code>WHERE</code> setelah FROM, lalu tulis <b>syarat</b>, yaitu pernyataan yang bisa benar atau salah untuk setiap baris. Database memeriksa baris satu per satu dan hanya menyimpan yang syaratnya benar.</p>`,
        { sql: "select order_id, order_ts, channel, status\nfrom app.orders\nwhere order_id = 104492;",
          note: "Satu baris. <code>channel</code> adalah jalur pemesanan (web, android, atau ios), <code>order_ts</code> adalah tanggal dan jam pesanan dibuat. Statusnya <code>cancelled</code>, artinya pesanan itu dibatalkan." },
        `<p>Lalu atasanmu bertanya pesanan apa lagi yang batal. Kali ini yang dibandingkan teks, dan teks ditulis di antara tanda kutip tunggal:</p>`,
        { sql: "select order_id, order_ts, status\nfrom app.orders\nwhere status = 'cancelled'\norder by order_ts desc\nlimit 5;",
          note: "Lima pembatalan terbaru menurut waktu pesan. Urutan bagian query yang kamu kenal sekarang: SELECT, FROM, WHERE, ORDER BY, LIMIT. Urutan ini wajib. Kalau tertukar, query-nya gagal." },
        `<p>Teks harus persis sama, termasuk huruf besar dan kecilnya. <code>'Cancelled'</code> dengan C besar tidak cocok dengan satu baris pun, dan PostgreSQL tidak memberi peringatan:</p>`,
        { sql: "select order_id, status\nfrom app.orders\nwhere status = 'Cancelled';", note: "Kosong. Kalau hasilmu kosong padahal kamu yakin datanya ada, periksa ejaan dan huruf besarnya lebih dulu.", expectEmpty: true },
        `<p>Kesalahan lain: memakai kutip ganda. Di PostgreSQL, <code>"…"</code> berarti nama kolom atau tabel, bukan teks. Jadi database mencari kolom bernama cancelled:</p>`,
        { sql: "select order_id\nfrom app.orders\nwhere status = \"cancelled\";", galat: "42703" },
      ],
      cek: {
        q: "Rekanmu mencari pesanan dari aplikasi Android dengan <code>where channel = 'Android'</code>. Hasilnya kosong, padahal data menulisnya <code>android</code>. Apa penyebabnya?",
        opsi: [
          { t: "Belum ada pesanan dari Android", kenapa: "Datanya ada, ditulis <code>android</code>. Hasil kosong di sini hanya berarti tidak ada yang cocok persis." },
          { t: "Huruf A besar tidak sama dengan a kecil", benar: true, kenapa: "Perbandingan teks di PostgreSQL membedakan huruf besar dan kecil, dan salah huruf tidak memunculkan error." },
          { t: "Teksnya harus ditulis dengan kutip ganda", kenapa: "Kutip ganda dibaca sebagai nama kolom, sehingga query malah gagal dengan error kolom tidak ditemukan." },
        ],
      },
      latihan: ["sql-02-01", "sql-02-10"],
    },
    {
      title: "Delapan pesanan Sabtu siang, mana yang ongkirnya mahal?",
      isi: [
        `<p>Atasanmu minta delapan pesanan Sabtu siang sampai sore, 21 September 2024, nomor 104487 sampai 104494, diperiksa ulang. Pertanyaan pertamanya: mana yang ongkirnya di atas 12.000 rupiah?</p>`,
        { tabel: "select order_id, channel, status, shipping_fee from app.orders where order_id between 104487 and 104494 order by order_id",
          judul: "Pesanan yang diperiksa", kolom: ["Nomor", "Channel", "Status", "Ongkir"] },
        `<p>Dengan mata, jawabannya dua: 104489 (15.000) dan 104493 (18.000). Untuk menuliskannya, kamu perlu membandingkan dengan cara selain "sama dengan". Tanda untuk itu disebut <b>operator perbandingan</b>:</p>
<div class="tw"><table class="t"><tr><th>Tanda</th><th>Arti</th><th>Contoh</th></tr>
<tr><td><code>=</code></td><td>sama dengan</td><td><code>status = 'cancelled'</code></td></tr>
<tr><td><code>&lt;&gt;</code> atau <code>!=</code></td><td>tidak sama dengan</td><td><code>channel &lt;&gt; 'web'</code></td></tr>
<tr><td><code>&lt;</code> dan <code>&gt;</code></td><td>lebih kecil, lebih besar</td><td><code>qty &gt; 2</code></td></tr>
<tr><td><code>&lt;=</code> dan <code>&gt;=</code></td><td>lebih kecil atau sama, lebih besar atau sama</td><td><code>shipping_fee &lt;= 12000</code></td></tr></table></div>
<p>Angka ditulis polos: tanpa kutip dan tanpa titik ribuan. Tulis <code>12000</code>, bukan <code>12.000</code>. Angka desimal juga memakai titik, misalnya <code>2.5</code>.</p>
<p>Ada tiga syarat yang harus berlaku sekaligus: nomornya minimal 104487, nomornya paling besar 104494, dan ongkirnya di atas 12.000. Sambungkan dengan <code>AND</code>. Baris disimpan hanya kalau semua syarat yang disambung benar.</p>`,
        { sql: "select order_id, shipping_fee\nfrom app.orders\nwhere order_id >= 104487\n  and order_id <= 104494\n  and shipping_fee > 12000\norder by order_id;",
          note: "Cocok dengan hitunganmu: 104489 dan 104493. Ganti <code>&gt;</code> menjadi <code>&gt;=</code> dan 104487 serta 104494 ikut, karena ongkirnya tepat 12.000." },
        `<h3>Cara pendek untuk rentang</h3>
<p>Dua syarat <code>&gt;=</code> dan <code>&lt;=</code> pada kolom yang sama bisa ditulis dengan <code>BETWEEN</code>. <code>BETWEEN a AND b</code> sama artinya dengan <code>&gt;= a AND &lt;= b</code>, jadi kedua batasnya <b>ikut</b>.</p>`,
        { sql: "select order_id, shipping_fee\nfrom app.orders\nwhere order_id between 104487 and 104494\n  and shipping_fee > 12000\norder by order_id;",
          note: "Hasilnya sama. <code>and</code> yang pertama milik BETWEEN (memisahkan dua batas), yang kedua menyambung syarat ongkir." },
      ],
      cek: {
        q: "Tim pemasaran mau daftar produk berharga \"100 ribu sampai 150 ribu, termasuk batasnya\". Kamu menulis <code>list_price &gt; 100000 and list_price &lt; 150000</code>. Apa akibatnya?",
        opsi: [
          { t: "Produk berharga tepat 100.000 atau 150.000 hilang", benar: true, kenapa: "Tanda &gt; dan &lt; tidak mengikutkan nilai batas. Pakai &gt;= dan &lt;=, atau BETWEEN." },
          { t: "Query gagal karena dua syarat memakai kolom yang sama", kenapa: "Dua syarat pada kolom yang sama sah. Itu cara biasa menulis rentang." },
          { t: "Hasilnya sama persis dengan memakai BETWEEN", kenapa: "BETWEEN mengikutkan kedua batas, sedangkan &gt; dan &lt; membuangnya." },
        ],
      },
      latihan: ["sql-02-03", "sql-02-11"],
    },
    {
      title: "Batal atau diretur, tetapi hanya dari web",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Customer service lead, chat</b><p>Of those eight Saturday orders, which web orders were cancelled or returned? I need to call those customers.</p></blockquote>
<p><i>Those eight</i> berarti delapan pesanan tadi. <i>Web orders</i> berarti channel harus web. <i>Cancelled or returned</i> berarti salah satu dari dua status, dibatalkan atau diretur (barang dikirim balik). Kata <i>or</i> ditulis <code>OR</code>: baris disimpan kalau salah satu sisinya benar.</p>
<p>Jebakannya ada saat <code>AND</code> dan <code>OR</code> bercampur. PostgreSQL mengerjakan AND lebih dulu, seperti perkalian didahulukan dari penjumlahan. Bandingkan dua query ini:</p>`,
        { judul: "Letak kurung mengubah jawaban", banding: [
          { nama: "AND dikerjakan dulu", sql: "select order_id, channel, status\nfrom app.orders\nwhere order_id between 104487 and 104494\n  and (status = 'cancelled'\n   or status = 'returned' and channel = 'web')\norder by order_id;",
            t: "<p>Di dalam kurung luar, AND dikerjakan dulu, jadi artinya \"batal dari mana saja, atau diretur dari web\". Pesanan 104492 dari android ikut, sehingga hasilnya 3 baris.</p>" },
          { nama: "OR dikurung sendiri", sql: "select order_id, channel, status\nfrom app.orders\nwhere order_id between 104487 and 104494\n  and (status = 'cancelled' or status = 'returned')\n  and channel = 'web'\norder by order_id;",
            t: "<p>Kurung membuat OR selesai lebih dulu, baru syarat web diterapkan. Hasilnya 104488 dan 104494, dua pelanggan yang perlu ditelepon.</p>" },
        ] },
        `<p>Kalau kamu memakai AND dan OR bersama, beri kurung walaupun menurutmu tidak perlu. Pembaca query berikutnya tidak perlu menebak.</p>
<p>Ada satu kata lagi: <code>NOT</code>, yang membalik syarat di belakangnya. Permintaan "selain yang selesai" bisa ditulis begini:</p>`,
        { sql: "select order_id, status\nfrom app.orders\nwhere order_id between 104487 and 104494\n  and not status = 'completed'\norder by order_id;",
          note: "Satu batal, dua dikembalikan. Kalau nanti ada status baru, pesanannya ikut tampil di sini, karena yang kamu sebut hanya status yang tidak mau dilihat." },
      ],
      cek: {
        q: "Kamu diminta mengambil pesanan dari ios atau android yang dibatalkan. Kamu menulis <code>channel = 'ios' or channel = 'android' and status = 'cancelled'</code>. Apa yang ikut terambil?",
        opsi: [
          { t: "Persis yang diminta", kenapa: "AND dikerjakan lebih dulu, jadi syarat batal hanya menempel pada android." },
          { t: "Semua pesanan ios, ditambah android yang dibatalkan", benar: true, kenapa: "Tanpa kurung, bacaannya ios ATAU (android DAN batal). Pesanan ios yang selesai pun ikut." },
          { t: "Semua pesanan yang dibatalkan dari channel apa saja", kenapa: "Channel web tidak disebut di syarat mana pun, jadi pesanan web yang batal tidak ikut." },
        ],
      },
      latihan: ["sql-02-04", "sql-02-13"],
    },
    {
      title: "Selain yang batal dan selain yang diretur",
      isi: [
        `<p>Atasanmu membalik permintaannya: dari delapan pesanan itu, tampilkan yang <i>bukan</i> batal dan <i>bukan</i> retur. Kamu sudah punya syarat untuk yang sebaliknya, yaitu <code>status = 'cancelled' or status = 'returned'</code>. Cukup taruh <code>NOT</code> di depannya, dengan syarat itu di dalam <b>tanda kurung</b>.</p>`,
        { sql: "select order_id, status\nfrom app.orders\nwhere order_id between 104487 and 104494\n  and not (status = 'cancelled' or status = 'returned')\norder by order_id;",
          note: "Lima pesanan selesai. NOT membalik seluruh isi kurung." },
        `<p>Tanpa kurung, <code>NOT</code> hanya menempel pada syarat pertama. Ini urutan pengerjaannya: <code>NOT</code> lebih dulu, lalu <code>AND</code>, baru <code>OR</code>.</p>`,
        { judul: "Letak NOT", banding: [
          { nama: "Dengan kurung", sql: "select order_id, status\nfrom app.orders\nwhere order_id between 104487 and 104494\n  and not (status = 'cancelled' or status = 'returned')\norder by order_id;",
            t: "<p>Bukan keduanya: lima baris.</p>" },
          { nama: "Tanpa kurung", sql: "select order_id, status\nfrom app.orders\nwhere order_id between 104487 and 104494\n  and (not status = 'cancelled' or status = 'returned')\norder by order_id;",
            t: "<p>Artinya \"tidak batal, atau retur\". Pesanan retur ikut, jadi ada tujuh baris.</p>" },
        ] },
        `<h3>Aturan membalik</h3>
<p>Ada dua cara menulis maksud yang sama. Membalik <code>OR</code> menghasilkan <code>AND</code>, dan sebaliknya:</p>
<pre class="sql"><code>not (status = 'cancelled' or status = 'returned')
status &lt;&gt; 'cancelled' and status &lt;&gt; 'returned'</code></pre>
<p>Kesalahan yang sering terjadi adalah menulis <code>status &lt;&gt; 'cancelled' or status &lt;&gt; 'returned'</code>. Setiap status pasti berbeda dari salah satunya, jadi semua baris lolos.</p>
<aside class="kerja"><p>Kalau syaratmu berisi AND dan OR sekaligus, tulis tanda kurungnya. Orang yang membaca tidak perlu mengingat urutan pengerjaan.</p></aside>`,
      ],
      cek: {
        q: "Kamu menulis <code>not (channel = 'web' and status = 'completed')</code>. Pesanan mana yang <b>tidak</b> ikut?",
        opsi: [
          { t: "Hanya pesanan web yang selesai", benar: true, kenapa: "Isi kurung hanya benar untuk web yang selesai, lalu NOT membuangnya." },
          { t: "Semua pesanan web dan semua yang selesai", kenapa: "Itu akibat OR di dalam kurung. Dengan AND, keduanya harus benar sekaligus." },
          { t: "Semua pesanan web, apa pun statusnya", kenapa: "Pesanan web yang dibatalkan membuat isi kurung salah, sehingga ikut lolos." },
        ],
      },
      latihan: ["sql-02-14", "sql-02-15"],
    },
    {
      title: "Gudang mengirim daftar nomor",
      isi: [
        `<p>Tim gudang mengirim pesan: tolong cek status pesanan 104488, 104492, dan 104494. Kamu bisa menulis tiga <code>=</code> yang disambung OR. Dengan tiga puluh nomor, query-nya jadi panjang sekali.</p>
<p><code>IN</code> memeriksa apakah nilai kolom ada di dalam sebuah daftar. Daftarnya ditulis di dalam kurung, dipisahkan koma.</p>`,
        { sql: "select order_id, channel, status\nfrom app.orders\nwhere order_id in (104488, 104492, 104494)\norder by order_id;",
          note: "Tiga baris. Ini sama dengan <code>order_id = 104488 or order_id = 104492 or order_id = 104494</code>." },
        `<p>Kebalikannya <code>NOT IN</code>: simpan yang <i>tidak</i> ada di daftar. Untuk delapan pesanan tadi, yang masih beres adalah yang statusnya bukan batal dan bukan retur:</p>`,
        { sql: "select order_id, status\nfrom app.orders\nwhere order_id between 104487 and 104494\n  and status not in ('cancelled', 'returned')\norder by order_id;",
          note: "Lima pesanan <code>completed</code> (selesai). Ditambah tiga pesanan bermasalah tadi, jumlahnya kembali delapan." },
        `<p>IN juga berlaku untuk teks. Tabel pelanggan punya kolom <code>segment</code>, yaitu tingkat keanggotaan: Reguler, Silver, atau Gold. Pemilik tiga pesanan tadi punya nomor pelanggan 1422, 129, dan 974. Siapa di antara mereka anggota Silver atau Gold?</p>`,
        { sql: "select full_name, segment\nfrom app.customers\nwhere customer_id in (1422, 129, 974)\n  and segment in ('Silver', 'Gold')\norder by full_name;",
          note: "Putri Wibowo dan Wulan Hakim. Pelanggan 129 tidak ikut karena segmennya Reguler." },
      ],
      cek: {
        q: "Manajer ingin pesanan yang statusnya bukan <code>completed</code> dan bukan <code>shipped</code>. Mana syarat yang tepat?",
        opsi: [
          { t: "<code>status not in ('completed', 'shipped')</code>", benar: true, kenapa: "Baris disimpan hanya kalau statusnya tidak ada di daftar, yaitu bukan keduanya." },
          { t: "<code>status &lt;&gt; 'completed' or status &lt;&gt; 'shipped'</code>", kenapa: "Setiap status pasti berbeda dari salah satunya, jadi semua pesanan lolos. Untuk bukan keduanya, sambungkan dengan AND." },
          { t: "<code>status in ('completed', 'shipped')</code>", kenapa: "Ini kebalikannya: hanya pesanan yang selesai atau sedang dikirim." },
        ],
      },
      latihan: ["sql-02-05"],
    },
    {
      title: "Matras yoga yang mana?",
      isi: [
        `<p>Pelanggan pesanan 104488 menulis: "Matras yoganya rusak." Ia tidak menyebut kode produk. Nama lengkap produk tidak kamu hafal, jadi cari nama yang <i>mengandung</i> kata matras.</p>
<p><code>LIKE</code> mencocokkan teks dengan sebuah pola. Di dalam pola, <code>%</code> berarti "teks apa saja, boleh kosong". Contohnya pola <code>'%Bluetooth%'</code> cocok dengan semua nama yang mengandung Bluetooth. Untuk matras, coba:</p>`,
        { sql: "select sku, product_name\nfrom app.products\nwhere product_name like '%matras%';", note: "Kosong. Di data namanya ditulis <i>Matras</i> dengan M besar, dan LIKE membedakan huruf besar dan kecil, sama seperti tanda <code>=</code>.", expectEmpty: true },
        `<p><code>ILIKE</code> bekerja seperti LIKE tanpa membedakan huruf. Ini yang cocok untuk kata yang diketik manusia.</p>`,
        { sql: "select sku, product_name\nfrom app.products\nwhere product_name ilike '%matras%'\norder by sku;",
          note: "Empat matras. <code>sku</code> adalah kode produk. Yang dibeli pelanggan 104488 adalah Matras Yoga 6mm Prima Hijau (TK-10826)." },
        `<p>Tanda khusus kedua adalah <code>_</code>, yang berarti tepat satu karakter. <code>'TK-108_7'</code> cocok dengan kode yang berawalan TK-108, lalu satu karakter apa saja, lalu angka 7.</p>`,
        { sql: "select sku, product_name\nfrom app.products\nwhere sku like 'TK-108_7';", note: "Matras Prima dari contoh tadi (TK-10826) tidak ikut: karakter terakhirnya 6, sedangkan polanya minta 7." },
        `<h3>Masih dijual atau tidak?</h3>
<p>Sebelum menawarkan barang pengganti, pastikan produknya masih dijual. Kolom <code>is_active</code> hanya berisi <code>true</code> (benar) atau <code>false</code> (salah). Tipe seperti ini disebut <i>boolean</i>, dan bisa dibandingkan langsung.</p>`,
        { sql: "select sku, product_name\nfrom app.products\nwhere product_name ilike '%matras%'\n  and is_active = true\norder by sku;", note: "Keempatnya masih aktif. Dengan <code>is_active = false</code>, syarat yang sama akan kosong, sedangkan di seluruh tabel ada 9 produk yang sudah tidak dijual." },
        `<p>Produk yang sudah tidak dijual bisa kamu lihat dengan <code>where is_active = false</code>:</p>`,
        { sql: "select sku, product_name, created_at\nfrom app.products\nwhere is_active = false\norder by created_at;", note: "Sembilan produk yang sudah tidak dijual, urut dari yang paling lama dibuat." },
      ],
      cek: {
        q: "Kamu ingin semua produk yang namanya <b>diawali</b> kata \"Buku\", ditulis besar atau kecil. Pola mana yang tepat?",
        opsi: [
          { t: "<code>ilike '%buku'</code>", kenapa: "Tanda % di depan berarti teks sebelum kata buku bebas, sehingga polanya mencari nama yang diakhiri buku." },
          { t: "<code>ilike 'buku%'</code>", benar: true, kenapa: "Nama harus mulai dengan buku, sesudahnya bebas. ILIKE menangani huruf besar." },
          { t: "<code>like 'buku%'</code>", kenapa: "Polanya sudah benar, tetapi LIKE membedakan huruf, jadi nama berawalan \"Buku\" dengan B besar terlewat." },
        ],
      },
      latihan: ["sql-02-07"],
    },
    {
      title: "Semua produk, kecuali yang pakai Bluetooth",
      isi: [
        `<p>Tim pemasaran sedang menyiapkan promo untuk barang yang <i>tidak</i> pakai Bluetooth, dengan harga di luar rentang tertentu. Kamu sudah mengenal <code>LIKE</code> dan <code>BETWEEN</code>. Kebalikannya cukup ditambah <code>NOT</code> di depannya: <code>NOT LIKE</code> dan <code>NOT BETWEEN</code>.</p>`,
        { sql: "select product_name, list_price\nfrom app.products\nwhere product_name not like '%Bluetooth%'\norder by list_price desc\nlimit 5;",
          note: "Lima termahal di antara produk yang namanya tidak mengandung Bluetooth. Di seluruh tabel ada 142 produk seperti itu dari 150." },
        `<p><code>NOT LIKE</code> tetap membedakan huruf besar dan kecil. Ada juga <code>NOT ILIKE</code>, yang tidak membedakannya.</p>
<p><code>NOT BETWEEN a AND b</code> mengambil nilai di luar rentang: lebih kecil dari a, atau lebih besar dari b. Karena BETWEEN mengikutkan batas, NOT BETWEEN tidak mengikutkannya.</p>`,
        { sql: "select product_name, list_price\nfrom app.products\nwhere list_price not between 50000 and 500000\norder by list_price desc\nlimit 5;",
          note: "Lima yang tampil semuanya di atas 500.000. Produk di bawah 50.000 juga lolos, hanya posisinya di bawah daftar. Angka tepat 50.000 atau 500.000 tidak ikut. Seluruhnya 34 produk." },
        `<aside class="jebak"><p>Urutan batas tidak boleh tertukar. <code>between 500000 and 50000</code> tidak cocok dengan apa pun, dan <code>not between 500000 and 50000</code> meloloskan semua baris.</p></aside>
<p>Sama seperti <code>&lt;&gt;</code>, baris yang kolomnya NULL tidak lolos <code>NOT LIKE</code> maupun <code>NOT BETWEEN</code>. Membalik perbandingan dengan NULL tetap menghasilkan tidak diketahui.</p>`,
      ],
      cek: {
        q: "Syarat <code>list_price not between 50000 and 100000</code>. Apakah produk seharga tepat 50.000 ikut?",
        opsi: [
          { t: "Tidak, karena 50.000 termasuk rentang", benar: true, kenapa: "BETWEEN mengikutkan 50.000, sehingga kebalikannya membuangnya." },
          { t: "Ya, karena NOT berarti kurang dari atau sama", kenapa: "NOT BETWEEN berarti kurang dari batas bawah atau lebih dari batas atas." },
          { t: "Tergantung urutan baris di tabel", kenapa: "Syarat diperiksa per baris, tidak bergantung urutan." },
        ],
      },
      latihan: ["sql-02-16"],
    },
    {
      title: "Cara bayar apa yang namanya pakai garis bawah?",
      isi: [
        `<p>Tim keuangan ingin daftar cara bayar yang namanya dua kata, seperti <code>transfer_va</code>. Di data, dua kata disambung dengan garis bawah. Di pola LIKE, tanda <code>_</code> berarti "satu karakter apa saja", jadi <code>like '%_%'</code> justru meloloskan semua teks yang tidak kosong.</p>`,
        { sql: "select payment_id, method\nfrom app.payments\nwhere order_id between 104487 and 104494\n  and method like '%_%'\norder by payment_id;", note: "Semua pembayaran lolos, termasuk yang cara bayarnya tidak punya garis bawah." },
        `<p>Sebabnya, <code>'%_%'</code> sama artinya dengan <code>'_%'</code>: paling sedikit satu karakter. Lalu <code>'___'</code> berarti tepat tiga karakter. Karena itu <code>method like '___'</code> hanya cocok dengan cara bayar tiga huruf, yaitu cod. Kamu perlu memberi tahu database bahwa <code>_</code> yang ini huruf biasa, dengan menaruh <b>karakter pelolos</b> di depannya. Di PostgreSQL bawaannya garis miring terbalik (<code>\\</code>):</p>`,
        { sql: "select payment_id, method\nfrom app.payments\nwhere order_id between 104487 and 104494\n  and method like '%\\_%'\norder by payment_id;", note: "Tinggal cara bayar yang memang berisi garis bawah." },
        `<p>Kamu juga boleh memilih karakter pelolos sendiri dengan <code>ESCAPE</code>, ditulis setelah polanya. Banyak orang memakai <code>!</code> karena mudah dibaca. Hasilnya sama:</p>`,
        { sql: "select payment_id, method\nfrom app.payments\nwhere order_id between 104487 and 104494\n  and method like '%!_%' escape '!'\norder by payment_id;", note: "Tanda ! membuat _ sesudahnya dibaca apa adanya. Dengan cara yang sama, !% mencari tanda persen." },
        `<h3>Kutip tunggal di dalam teks</h3>
<p>Satu tanda lagi yang punya arti khusus: kutip tunggal, karena dipakai membungkus teks. Kalau teksnya sendiri memuat kutip tunggal, misalnya nama <i>Jum'at</i>, tulis dua kali: <code>'Jum''at'</code>. Menulisnya sekali membuat database mengira teksnya sudah selesai di situ.</p>`,
      ],
      cek: {
        q: "Pola mana yang mencari teks yang benar-benar mengandung tanda persen, misalnya <code>Diskon 10%</code>?",
        opsi: [
          { t: "<code>like '%!%%' escape '!'</code>", benar: true, kenapa: "<code>!%</code> dibaca sebagai tanda persen biasa, dan % di kiri-kanannya tetap pola." },
          { t: "<code>like '%%%'</code>", kenapa: "Ketiganya adalah pola teks apa saja, jadi semua teks lolos." },
          { t: "<code>like '%' escape '%'</code>", kenapa: "Persen dipakai sebagai pelolos, sehingga polanya tidak lagi memuat persen yang dicari." },
        ],
      },
      latihan: ["sql-02-17"],
    },
    {
      title: "Semua pesanan hari Sabtu itu",
      isi: [
        `<p>Sekarang atasanmu minta seluruh pesanan tanggal 21 September 2024, dari tengah malam sampai tengah malam berikutnya. Tanggal ditulis dalam kutip, formatnya <code>'YYYY-MM-DD'</code> (tahun, bulan, tanggal). Tebakan pertama biasanya BETWEEN:</p>`,
        { sql: "select order_id, order_ts\nfrom app.orders\nwhere order_ts between '2024-09-21' and '2024-09-21';",
          tebak: "Hari itu ada pesanan. Berapa baris yang keluar?",
          note: "Tidak ada. Kolom <code>order_ts</code> berisi tanggal <i>dan</i> jam, sedangkan tanggal tanpa jam dibaca sebagai pukul 00:00:00. Jadi query ini hanya mencari pesanan yang dibuat tepat tengah malam itu.", expectEmpty: true },
        `<p>Menambal batas atasnya menjadi <code>&lt;= '2024-09-21 23:59'</code> masih meleset. Lihat ekor hari itu:</p>`,
        { tabel: "select order_id, to_char(order_ts, 'HH24:MI:SS') from app.orders where order_ts >= '2024-09-21 22:00' and order_ts < '2024-09-22' order by order_ts",
          judul: "Dua pesanan terakhir tanggal 21 September", kolom: ["Nomor", "Jam"], sorot: [2],
          catatan: "Batas 23:59 berarti 23:59:00, sehingga pesanan pukul 23:59:59 terbuang." },
        `<p>Cara yang tidak meleset: mulai dari tanggal 21 (ikut), berhenti <b>sebelum</b> tanggal 22 (tidak ikut). Ini disebut <b>rentang setengah terbuka</b>.</p>`,
        { sql: "select order_id, order_ts, status\nfrom app.orders\nwhere order_ts >= '2024-09-21'\n  and order_ts < '2024-09-22'\norder by order_ts;",
          note: "19 pesanan, dari 104483 pukul 00:59 sampai 104501 pukul 23:59. Delapan yang tadi ada di tengahnya." },
        `<p>Untuk satu bulan polanya sama: <code>&gt;= '2025-10-01'</code> dan <code>&lt; '2025-11-01'</code>. Kamu tidak perlu mengingat apakah bulan itu 30 atau 31 hari, dan jam berapa pun di hari terakhir ikut.</p>
<aside class="kerja"><p>Kesalahan batas tanggal tidak memunculkan error. Angkanya hanya lebih kecil sedikit, dan laporan bulanan seperti itu bisa dipakai lama sebelum ada yang curiga.</p></aside>`,
      ],
      cek: {
        q: "Laporan Oktober 2025 memakai <code>order_ts &gt;= '2025-10-01' and order_ts &lt;= '2025-10-31'</code>. Apa yang terjadi?",
        opsi: [
          { t: "Semua pesanan Oktober ikut, karena batasnya pakai &lt;=", kenapa: "Batas <code>'2025-10-31'</code> dibaca sebagai pukul 00:00:00, jadi hari terakhir hampir seluruhnya berada di atasnya." },
          { t: "Pesanan 31 Oktober setelah pukul 00:00 hilang", benar: true, kenapa: "Tanggal tanpa jam berarti tengah malam di awal hari. Pakai &lt; '2025-11-01'." },
          { t: "Pesanan 1 Oktober ikut terbuang", kenapa: "Batas bawah &gt;= pukul 00:00 tanggal 1 mengikutkan seluruh hari pertama." },
        ],
      },
      latihan: ["sql-02-06"],
    },
    {
      title: "Pesanan mana yang belum ditangani siapa pun?",
      isi: [
        `<p>Kolom <code>handled_by</code> mencatat nomor agen layanan pelanggan yang membantu sebuah pesanan. Di delapan pesanan kita, sebagian besar selnya kosong. Database menandai sel kosong dengan <b>NULL</b>, seperti yang kamu lihat di <a href="#sql-01">bab 1</a>.</p>
<p>Atasanmu minta daftar pesanan yang belum pernah dibantu agen. Wajar kalau kamu menulis <code>= null</code>:</p>`,
        { sql: "select order_id, handled_by\nfrom app.orders\nwhere order_id between 104487 and 104494\n  and handled_by = null;", note: "Kosong, padahal kamu bisa melihat banyak sel kosong di tabelnya.", expectEmpty: true },
        `<p>NULL berarti "nilainya tidak diketahui". Kalau ditanya "apakah nilai yang tidak diketahui ini sama dengan nilai yang tidak diketahui itu?", jawaban yang jujur adalah "tidak tahu". Maka perbandingan apa pun dengan NULL, termasuk <code>= null</code>, hasilnya <i>tidak diketahui</i>. WHERE hanya menyimpan baris yang hasilnya <b>benar</b>, sehingga semuanya terbuang.</p>
<p>Untuk memeriksa sel kosong, SQL punya perintah sendiri: <code>IS NULL</code>, dan kebalikannya <code>IS NOT NULL</code>.</p>`,
        { judul: "Kosong atau terisi", banding: [
          { nama: "Belum dibantu", sql: "select order_id, handled_by\nfrom app.orders\nwhere order_id between 104487 and 104494\n  and handled_by is null\norder by order_id;", t: "<p>Enam pesanan yang kolom <code>handled_by</code>-nya kosong.</p>" },
          { nama: "Sudah dibantu", sql: "select order_id, handled_by\nfrom app.orders\nwhere order_id between 104487 and 104494\n  and handled_by is not null\norder by order_id;", t: "<p>Dua pesanan: 104491 (agen 20) dan 104494 (agen 22).</p>" },
        ] },
        `<p>Kolom lain yang sering kosong adalah <code>phone</code> di tabel pelanggan. Cara mencarinya sama, pakai IS NULL.</p>`,
      ],
      cek: {
        q: "Kamu diminta daftar pelanggan yang <b>punya</b> nomor telepon untuk dikirimi pesan. Syarat mana yang benar?",
        opsi: [
          { t: "<code>phone &lt;&gt; null</code>", kenapa: "Membandingkan dengan NULL hasilnya tidak diketahui, sehingga tidak ada baris yang lolos." },
          { t: "<code>phone is not null</code>", benar: true, kenapa: "Ini cara yang benar untuk menyaring sel yang terisi." },
          { t: "<code>phone = ''</code>", kenapa: "Teks kosong berbeda dengan NULL, dan syarat ini malah mencari nomor yang berupa teks kosong." },
        ],
      },
      latihan: ["sql-02-02", "sql-02-08"],
    },
    {
      title: "Siapa yang tidak memakai voucher gratis ongkir?",
      isi: [
        `<p>Tim pemasaran minta pesanan di antara delapan tadi yang <i>tidak</i> memakai voucher GRATISONGKIR. Hanya 104490 yang memakainya, jadi kamu berharap tujuh baris:</p>`,
        { sql: "select order_id, voucher_code\nfrom app.orders\nwhere order_id between 104487 and 104494\n  and voucher_code <> 'GRATISONGKIR';",
          tebak: "Tujuh baris? Jalankan dan lihat.",
          note: "Nol baris. Tujuh pesanan yang tidak memakai voucher itu hilang.", expectEmpty: true },
        `<p>Lihat apa yang dihitung database untuk setiap baris:</p>`,
        { tabel: "select order_id, voucher_code, voucher_code <> 'GRATISONGKIR' from app.orders where order_id between 104487 and 104494 order by order_id",
          judul: "Hasil syarat voucher_code <> 'GRATISONGKIR'", kolom: ["Nomor", "Voucher", "Syaratnya"], sorot: [4],
          catatan: "false artinya salah. NULL di kolom terakhir artinya tidak diketahui." },
        `<p>Hanya 104490 yang mendapat jawaban pasti, yaitu salah. Tujuh baris lain punya voucher NULL, sehingga hasilnya tidak diketahui. WHERE hanya mengambil yang <b>benar</b>, jadi delapan-delapannya terbuang. Aturan bahwa sebuah syarat bisa benar, salah, atau tidak diketahui disebut <b>logika tiga nilai</b>.</p>
<p>Kalau pesanan tanpa voucher harus ikut, tulis terang-terangan. Bentuk umumnya <code>where voucher_code &lt;&gt; 'HEMAT10' or voucher_code is null</code>, dengan nama voucher sesuai kebutuhan:</p>`,
        { sql: "select order_id, voucher_code\nfrom app.orders\nwhere order_id between 104487 and 104494\n  and (voucher_code <> 'GRATISONGKIR' or voucher_code is null)\norder by order_id;",
          note: "Tujuh baris, sesuai harapan. Kurungnya penting karena ada AND dan OR dalam satu syarat." },
        `<aside class="jebak"><p><code>NOT IN</code> mengalami hal yang sama. Di seluruh tabel ada 12.007 pesanan, dan 772 di antaranya memakai GRATISONGKIR. Kamu berharap <code>voucher_code &lt;&gt; 'GRATISONGKIR'</code> memberi 11.235 sisanya, tetapi yang keluar hanya 1.268 baris. Sebanyak 9.967 pesanan tanpa voucher hilang tanpa pesan apa pun.</p></aside>
<p>Setiap kali menulis "bukan" atau "tidak sama dengan" pada kolom yang bisa kosong, tanyakan: baris yang kosong seharusnya ikut atau tidak?</p>`,
      ],
      cek: {
        q: "Manajer minta semua pesanan yang tidak dibantu agen 22. Sebagian besar pesanan punya <code>handled_by</code> NULL. Kamu menulis <code>handled_by &lt;&gt; 22</code>. Apa yang salah?",
        opsi: [
          { t: "Pesanan tanpa agen ikut hilang", benar: true, kenapa: "NULL &lt;&gt; 22 hasilnya tidak diketahui. Tambahkan <code>or handled_by is null</code>." },
          { t: "Angka 22 harus ditulis dalam tanda kutip", kenapa: "Angka ditulis tanpa kutip. Itu bukan penyebab baris hilang." },
          { t: "Tidak ada, karena NULL jelas bukan 22", kenapa: "Bagi database, NULL berarti tidak diketahui, jadi ia tidak bisa memastikan bahwa nilainya bukan 22." },
        ],
      },
      latihan: ["sql-02-09", "sql-02-12"],
    },
    {
      title: "Bagaimana kalau NULL dihitung sebagai nilai?",
      isi: [
        `<p>Kamu sudah menambal syarat voucher dengan <code>or voucher_code is null</code>. Di query yang panjang, tambalan seperti itu mudah terlupa. SQL punya perbandingan yang memperlakukan NULL seperti nilai biasa: <code>is distinct from</code> (berbeda dengan) dan <code>is not distinct from</code> (sama dengan).</p>`,
        { sql: "select order_id, voucher_code\nfrom app.orders\nwhere order_id between 104487 and 104494\n  and voucher_code is distinct from 'GRATISONGKIR'\norder by order_id;",
          note: "Tujuh baris, sama dengan versi yang memakai OR, tetapi lebih pendek." },
        `<p>Lihat bedanya dengan <code>&lt;&gt;</code> untuk dua nilai yang salah satunya atau keduanya kosong:</p>
<div class="tw"><table class="t"><tr><th>Kiri</th><th>Kanan</th><th><code>&lt;&gt;</code></th><th><code>is distinct from</code></th></tr>
<tr><td>5</td><td>5</td><td>salah</td><td>salah</td></tr>
<tr><td>5</td><td>7</td><td>benar</td><td>benar</td></tr>
<tr><td>5</td><td>NULL</td><td>tidak diketahui</td><td>benar</td></tr>
<tr><td>NULL</td><td>NULL</td><td>tidak diketahui</td><td>salah</td></tr></table></div>
<p>Ini berguna saat kamu membandingkan dua kolom yang sama-sama boleh kosong, misalnya nomor telepon lama dan baru. Dengan <code>&lt;&gt;</code>, perubahan dari kosong menjadi terisi tidak terlihat.</p>`,
        { tabel: "select count(*) from app.orders where voucher_code is distinct from 'GRATISONGKIR'", judul: "Jumlah pesanan yang tidak memakai GRATISONGKIR, dihitung dari seluruh tabel", kolom: ["Jumlah"], catatan: "11.235, pas dengan 12.007 dikurangi 772." },
      ],
      cek: {
        q: "Kamu membandingkan <code>phone</code> lama dan baru dengan <code>phone_lama is distinct from phone_baru</code>. Lama kosong, baru juga kosong. Apa hasilnya?",
        opsi: [
          { t: "Salah, keduanya dianggap sama", benar: true, kenapa: "Perbandingan ini menganggap dua NULL sama, jadi tidak dilaporkan sebagai berubah." },
          { t: "Benar, keduanya dianggap berbeda", kenapa: "Itu berlaku kalau hanya satu sisi yang kosong." },
          { t: "Tidak diketahui", kenapa: "is distinct from selalu menjawab benar atau salah." },
        ],
      },
      latihan: ["sql-02-18"],
    },
    {
      title: "Benar, salah, atau tidak diketahui?",
      isi: [
        `<p>Atasanmu minta pesanan yang tidak bisa dipastikan memakai GRATISONGKIR. Syarat <code>voucher_code = 'GRATISONGKIR'</code> bisa menghasilkan tiga hal: benar, salah, atau tidak diketahui. Lihat di delapan pesanan:</p>`,
        { sql: "select order_id,\n       voucher_code = 'GRATISONGKIR' as gratis_ongkir\nfrom app.orders\nwhere order_id between 104487 and 104494\norder by order_id;", note: "Hanya 104490 yang true. Tujuh lainnya NULL, yang di sini berarti tidak diketahui." },
        `<p>Empat bentuk ini menerima tiga hasil tadi dan selalu menjawab benar atau salah:</p>
<div class="tw"><table class="t"><tr><th>Bentuk</th><th>Lolos kalau hasilnya</th></tr>
<tr><td><code>syarat IS TRUE</code></td><td>benar</td></tr>
<tr><td><code>syarat IS FALSE</code></td><td>salah</td></tr>
<tr><td><code>syarat IS NOT TRUE</code></td><td>salah atau tidak diketahui</td></tr>
<tr><td><code>syarat IS NOT FALSE</code></td><td>benar atau tidak diketahui</td></tr></table></div>`,
        { judul: "Bedanya NOT dan IS NOT TRUE", banding: [
          { nama: "NOT", sql: "select order_id\nfrom app.orders\nwhere order_id between 104487 and 104494\n  and not (voucher_code = 'GRATISONGKIR')\norder by order_id;", expectEmpty: true, t: "<p>Kosong. NOT dari tidak diketahui tetap tidak diketahui.</p>" },
          { nama: "IS NOT TRUE", sql: "select order_id\nfrom app.orders\nwhere order_id between 104487 and 104494\n  and (voucher_code = 'GRATISONGKIR') is not true\norder by order_id;", t: "<p>Tujuh pesanan. Yang salah dan yang tidak diketahui ikut.</p>" },
        ] },
        `<p>Untuk kolom boolean seperti <code>is_active</code>, syaratnya boleh ditulis pendek: <code>where is_active</code> untuk yang aktif, <code>where not is_active</code> untuk yang tidak. Kalau kolom itu boleh kosong, <code>is_active IS NOT TRUE</code> mengambil yang salah sekaligus yang kosong. Di tabel produk, kedua cara sama hasilnya karena tidak ada yang kosong.</p>`,
      ],
      cek: {
        q: "Kolom <code>is_vip</code> bisa berisi true, false, atau NULL. Kamu ingin semua pelanggan yang <b>bukan</b> VIP, termasuk yang belum diisi. Mana yang tepat?",
        opsi: [
          { t: "<code>is_vip is not true</code>", benar: true, kenapa: "Baris false dan NULL sama-sama lolos." },
          { t: "<code>not is_vip</code>", kenapa: "Baris NULL tetap tidak diketahui, jadi terbuang." },
          { t: "<code>is_vip is false</code>", kenapa: "Hanya false yang lolos. Yang belum diisi tidak ikut." },
        ],
      },
      latihan: ["sql-02-19"],
    },
  ],
  perintah: [
    { kelompok: "Menyaring baris", bentuk: "SELECT kolom FROM tabel\nWHERE syarat", arti: "Hanya baris yang syaratnya benar. WHERE ditulis setelah FROM, sebelum ORDER BY." },
    { bentuk: "kolom = nilai\nkolom <> nilai\nkolom != nilai", arti: "Sama dan tidak sama. Teks ditulis kutip tunggal dan membedakan huruf besar-kecil." },
    { bentuk: "kolom < nilai\nkolom > nilai\nkolom <= nilai\nkolom >= nilai", arti: "Perbandingan besar kecil. Angka tanpa kutip dan tanpa titik ribuan." },
    { kelompok: "Menggabungkan syarat", bentuk: "syarat1 AND syarat2", arti: "Keduanya harus benar. AND dikerjakan sebelum OR." },
    { bentuk: "(syarat1 OR syarat2) AND syarat3", arti: "Salah satu dari dua yang dikurung, dan syarat3. Tulis kurung setiap mencampur AND dan OR." },
    { bentuk: "NOT (syarat1 OR syarat2)", arti: "Membalik seluruh isi kurung. Sama dengan kebalikan syarat1 AND kebalikan syarat2." },
    { kelompok: "Daftar, rentang, pola", bentuk: "kolom IN (a, b, c)", arti: "Salah satu isi daftar." },
    { bentuk: "kolom NOT IN (a, b, c)", arti: "Tidak ada di daftar. Baris yang NULL tidak lolos." },
    { bentuk: "kolom BETWEEN a AND b", arti: "Kedua batas ikut. Hindari untuk tanggal yang berisi jam." },
    { bentuk: "kolom NOT BETWEEN a AND b", arti: "Di luar rentang, batas tidak ikut." },
    { bentuk: "kolom LIKE 'pola'\nkolom ILIKE 'pola'", arti: "% teks apa saja, _ satu karakter. ILIKE tidak membedakan huruf." },
    { bentuk: "kolom NOT LIKE 'pola'", arti: "Yang tidak cocok dengan pola. Baris NULL tidak lolos." },
    { bentuk: "kolom LIKE '%!_%' ESCAPE '!'", arti: "Tanda sesudah ! dibaca huruf biasa. Bawaan PostgreSQL: karakter pelolosnya \\." },
    { kelompok: "Tanggal", bentuk: "kolom >= 'awal' AND kolom < 'awal_berikutnya'", arti: "Rentang setengah terbuka. Semua jam di hari terakhir ikut." },
    { kelompok: "NULL dan benar/salah", bentuk: "kolom IS NULL\nkolom IS NOT NULL", arti: "Mencari sel kosong atau terisi. = NULL tidak pernah cocok." },
    { bentuk: "a IS DISTINCT FROM b", arti: "Berbeda, dan NULL dihitung sebagai nilai. is not distinct from kebalikannya." },
    { bentuk: "a IS NOT DISTINCT FROM b\nkolom IS NOT DISTINCT FROM NULL", arti: "Sama, termasuk kalau keduanya NULL." },
    { bentuk: "syarat IS TRUE\nsyarat IS FALSE", arti: "Benar, atau salah. Hasil tidak diketahui tidak lolos keduanya." },
    { bentuk: "syarat IS NOT TRUE", arti: "Salah atau tidak diketahui." },
    { bentuk: "WHERE kolom_boolean\nWHERE NOT kolom_boolean", arti: "Kolom benar/salah langsung dipakai sebagai syarat." },
  ],
  tsql: [
    { pg: "where product_name ilike '%x%'", tsql: "where product_name like '%x%'", note: "Dokumentasi T-SQL tidak memuat ILIKE. Perbandingan teks di SQL Server, termasuk LIKE dan =, mengikuti <i>collation</i> (aturan membandingkan teks). Collation bawaan dipilih saat SQL Server dipasang, mengikuti pengaturan bahasa Windows. Untuk Windows berbahasa Inggris (Amerika Serikat), bawaannya SQL_Latin1_General_CP1_CI_AS. CI di nama itu singkatan <i>case-insensitive</i> (tidak membedakan huruf besar-kecil), sehingga LIKE dan = juga tidak membedakannya. Collation bisa diganti per database atau per kolom, jadi cek pengaturan database tempatmu bekerja." },
    { pg: "like 'a\\_b' atau like 'a!_b' escape '!'", tsql: "like 'a[_]b' atau like 'a!_b' escape '!'", note: "SQL Server tidak punya karakter pelolos bawaan. Ia juga mengenal [ ] di pola, misalnya '[a-c]%' berarti diawali a, b, atau c." },
    { pg: "a is distinct from b", tsql: "a is distinct from b", note: "Di SQL Server tersedia sejak versi 2022 (16.x). Di versi lebih lama, tulis syaratnya dengan IS NULL." },
    { pg: "where is_active = true", tsql: "where is_active = 1", note: "Dokumentasi SQL Server memakai tipe BIT untuk nilai benar/salah. BIT berisi 1, 0, atau NULL, dan panduan migrasi Microsoft memetakan tipe boolean PostgreSQL ke BIT." },
    { pg: "<> dan !=", tsql: "<> dan !=", note: "Keduanya dikenali di kedua dialek. <> adalah bentuk standar SQL." },
    { pg: "where order_ts >= '2025-10-01'", tsql: "where order_ts >= '20251001'", note: "Untuk kolom bertipe date dan datetime2, 'YYYY-MM-DD' aman. Untuk tipe lama datetime, cara bacanya bisa berubah mengikuti pengaturan bahasa dan urutan tanggal yang sedang dipakai koneksimu ke SQL Server, jadi tulis 'YYYYMMDD' tanpa tanda minus." },
    { pg: "is null / is not null", tsql: "is null / is not null", note: "Perilaku NULL sama." },
  ],
  summary: [
    "<code>WHERE</code> menyimpan hanya baris yang syaratnya benar. Urutan bagian query: SELECT, FROM, WHERE, ORDER BY, LIMIT.",
    "Teks ditulis dengan kutip tunggal dan membedakan huruf besar-kecil. Pakai <code>ILIKE</code> untuk pencarian tanpa membedakan huruf.",
    "Untuk kolom tanggal-dan-jam, pakai rentang setengah terbuka: <code>&gt;= awal and &lt; awal_periode_berikutnya</code>.",
    "AND dikerjakan sebelum OR. Pakai tanda kurung setiap kali keduanya muncul bersama.",
    "Perbandingan dengan NULL hasilnya tidak diketahui. Pakai <code>IS NULL</code>, dan ingat bahwa syarat \"tidak sama dengan\" membuang baris yang kosong.",
    "<code>NOT BETWEEN</code> dan <code>NOT LIKE</code> membalik pencarian. <code>ESCAPE</code> membuat <code>%</code> atau <code>_</code> dibaca sebagai huruf biasa.",
    "<code>is distinct from</code> memperlakukan NULL sebagai nilai; <code>IS NOT TRUE</code> mengambil yang salah dan yang tidak diketahui.",
  ],
  drills,
};
