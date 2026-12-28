// Bab 9 SQL: window function bagian 1 (OVER, PARTITION BY, ORDER BY di dalam OVER, ROW_NUMBER, RANK, DENSE_RANK, SUM/AVG/COUNT … OVER, LAG, LEAD).
import { drills } from "./soal/sql-09.js";

// Papan pesanan: delapan pesanan Sabtu, satu baris per pesanan, lengkap dengan nilai barangnya.
const PAPAN = `with papan as (
  select o.order_id, o.order_ts, o.channel, o.shipping_fee,
         sum(i.qty * i.unit_price - i.discount) as nilai
  from app.orders as o
  join app.order_items as i on i.order_id = o.order_id
  where o.order_id between 104487 and 104494
  group by o.order_id, o.order_ts, o.channel, o.shipping_fee
)
`;

export default {
  id: "sql-09",
  part: "sql",
  title: "Window function 1",
  topik: "OVER, PARTITION BY, ROW_NUMBER, RANK, DENSE_RANK, total berjalan, LAG, dan LEAD",
  lead: "Tim pemasaran minta papan peringkat: setiap pesanan tetap terlihat, lalu di sampingnya total channel, peringkat, dan jarak waktu dari pesanan sebelumnya. GROUP BY tidak bisa, karena barisnya diringkas. Di bab ini kamu menghitung semua itu tanpa kehilangan satu baris pun.",
  minutes: 125,
  goals: [
    "Menghitung angka ringkasan di samping setiap baris dengan <code>OVER</code>, tanpa meringkas baris seperti GROUP BY.",
    "Membagi baris menjadi partisi dengan <code>PARTITION BY</code>, misalnya untuk persentase terhadap total kelompok.",
    "Memberi nomor dan peringkat dengan <code>ROW_NUMBER</code>, <code>RANK</code>, dan <code>DENSE_RANK</code>, dan tahu bedanya saat ada nilai seri.",
    "Membuat total berjalan dengan <code>SUM … OVER (ORDER BY …)</code>.",
    "Membandingkan baris dengan baris sebelum dan sesudahnya dengan <code>LAG</code> dan <code>LEAD</code>.",
    "Membagi baris menjadi kelompok sama besar dengan <code>ntile</code>, dan membaca posisi dengan <code>percent_rank</code> dan <code>cume_dist</code>.",
    "Memberi nama jendela dengan klausa <code>WINDOW</code>, dan menjelaskan kapan window function dikerjakan.",
    "Menyaring hasil window function lewat subquery atau CTE: top-N per kelompok, baris terbaru per kunci, dan nilai tertinggi ke-N.",
  ],
  terms: [
    { term: "window function", def: "Fungsi yang menghitung nilai untuk setiap baris dari sekumpulan baris yang berhubungan dengan baris itu (jendelanya), tanpa meringkas baris. Ditulis dengan kata <code>OVER</code>, misalnya <code>count(*) over ()</code>." },
    { term: "jendela", def: "Kumpulan baris yang dilihat window function saat menghitung nilai untuk satu baris. Isinya ditentukan oleh tanda kurung setelah <code>OVER</code>. Dalam bahasa Inggris: <i>window</i>." },
    { term: "partisi", def: "Kumpulan baris yang nilainya sama di kolom-kolom yang ditulis di <code>PARTITION BY</code>. Window function dihitung terpisah untuk setiap partisi, dan barisnya tidak diringkas." },
    { term: "urutan di dalam jendela", def: "Urutan baris yang ditulis dengan <code>ORDER BY</code> di dalam <code>OVER</code>. Menentukan baris mana yang pertama untuk ROW_NUMBER, RANK, LAG, LEAD, dan total berjalan. Tidak mengatur urutan tampilan hasil." },
    { term: "nilai seri", def: "Dua baris atau lebih yang nilainya sama persis di kolom ORDER BY jendela. Di dokumentasi PostgreSQL disebut <i>peers</i>." },
    { term: "persen dari total", def: "Nilai satu baris dibagi jumlah seluruh kelompoknya, dikali 100. Di SQL: <code>100.0 * x / sum(x) over (…)</code>." },
    { term: "total berjalan", def: "Total yang terus bertambah dari baris ke baris: jumlah dari baris pertama sampai baris sekarang. Dalam bahasa Inggris: <i>running total</i>." },
  ],
  introduces: ["OVER", "PARTITION BY", "ROW_NUMBER()", "RANK()", "DENSE_RANK()", "LAG()", "LEAD()", "NTILE()", "PERCENT_RANK()", "CUME_DIST()", "WINDOW"],
  sections: [
    {
      title: "Total channelnya ada, pesanannya ke mana?",
      isi: [
        `<p>Tim pemasaran minta papan untuk delapan pesanan Sabtu, 21 September 2024: setiap pesanan, nilai barangnya, dan <b>di sampingnya</b> total nilai barang channel pesanan itu. Nilai barang berarti jumlah kali harga dikurangi potongan, tanpa ongkir.</p>
<p>Semua contoh di bab ini dimulai dengan CTE yang sama, bernama <code>papan</code>. Isinya satu baris per pesanan, dengan kolom <code>nilai</code>. Yang perlu kamu perhatikan hanya bagian di bawahnya.</p>`,
        { tabel: PAPAN + "select order_id, channel, nilai from papan order by order_id",
          judul: "Isi papan", kolom: ["Nomor", "Channel", "Nilai barang"] },
        `<p>Cara yang sudah kamu kenal adalah GROUP BY. Bandingkan dengan cara kedua:</p>`,
        { judul: "Delapan baris masuk, berapa yang keluar?", banding: [
          { nama: "GROUP BY", sql: PAPAN + "select channel, sum(nilai) as total_channel\nfrom papan\ngroup by channel\norder by channel;",
            t: "<p>Totalnya benar, tetapi yang keluar 3 baris. Nomor dan nilai tiap pesanan hilang, karena satu kelompok diringkas menjadi satu baris.</p>" },
          { nama: "OVER", sql: PAPAN + "select order_id, channel, nilai,\n       sum(nilai) over (partition by channel) as total_channel\nfrom papan\norder by channel, order_id;",
            t: "<p>Tetap 8 baris. Ketiga pesanan android mendapat 426.600 (111.800 + 166.900 + 147.900), keempat pesanan web mendapat 1.400.100, dan satu-satunya pesanan ios mendapat 1.234.500.</p>" },
        ] },
        `<p>Fungsi yang diikuti <code>OVER</code> disebut <b>window function</b>. Untuk setiap baris, ia melihat sekumpulan baris yang berhubungan dengan baris itu, menghitung, lalu menaruh hasilnya di kolom baru. Barisnya tidak diringkas. Kumpulan yang dilihat itu disebut <b>jendela</b> (<i>window</i>).</p>
<p>Isi kurung setelah OVER menentukan jendelanya. <code>partition by channel</code> berarti: jendelaku adalah semua baris yang channelnya sama dengan punyaku. Kumpulan seperti itu disebut <b>partisi</b>. Kalau kurungnya kosong, jendelanya semua baris hasil query:</p>`,
        { sql: PAPAN + "select order_id, nilai,\n       count(*) over () as jumlah_pesanan,\n       sum(nilai) over () as total_semua\nfrom papan\norder by order_id\nlimit 3;",
          note: "Hanya 3 baris yang tampil, tetapi <code>jumlah_pesanan</code> tetap 8 dan <code>total_semua</code> tetap 3.061.200. LIMIT memotong tampilan, bukan isi jendela. Yang membatasi isi jendela adalah WHERE: window function hanya melihat baris yang lolos." },
        `<p>COUNT, SUM, AVG, MIN, dan MAX dari <a href="#sql-05">bab 5</a> semuanya bisa diberi OVER.</p>`,
      ],
      cek: {
        q: "Query <code>select order_id, sum(nilai) over () from papan</code> dijalankan pada delapan pesanan tadi. Seperti apa hasilnya?",
        opsi: [
          { t: "Satu baris berisi total 3.061.200", kenapa: "Itu hasil <code>sum(nilai)</code> tanpa OVER, dan order_id tidak bisa ikut ditampilkan di sana." },
          { t: "Delapan baris, masing-masing berisi 3.061.200 di kolom kedua", benar: true, kenapa: "OVER membuat setiap baris tetap ada, dan jendela kosong berarti semua baris dijumlahkan untuk tiap baris." },
          { t: "Delapan baris, kolom kedua berisi nilai pesanan itu sendiri", kenapa: "Jendelanya bukan cuma baris itu. Tanpa PARTITION BY, jendelanya semua baris." },
        ],
      },
      latihan: ["sql-09-01"],
    },
    {
      title: "Berapa persen sumbangan tiap pesanan?",
      isi: [
        `<p>Balasan datang cepat: "Pesanan 104493 itu berapa persen dari penjualan web?" Kamu butuh nilai pesanan dibagi total channelnya, dan dua angka itu sekarang bisa berada di baris yang sama.</p>`,
        { sql: PAPAN + "select order_id, channel, nilai,\n       round(100.0 * nilai\n             / sum(nilai) over (partition by channel), 1) as persen\nfrom papan\norder by channel, order_id;",
          note: "104493 bernilai 727.100 dari 1.400.100, yaitu 51,9%. Pesanan ios 100%, karena ia sendirian di partisinya. Tulis <code>100.0</code>, bukan <code>100</code>: di <a href=\"#sql-03\">bab 3</a> kamu melihat bilangan bulat dibagi bilangan bulat membuang angka di belakang koma." },
        `<p>Cara ini disebut <b>persen dari total</b>: nilai baris dibagi total kelompoknya, dikali 100. Kalau yang diminta porsi tiap barang di dalam pesanannya, partisinya pesanan:</p>`,
        { sql: "select order_id, line_no,\n       qty * unit_price - discount as nilai,\n       sum(qty * unit_price - discount) over (partition by order_id) as total_pesanan,\n       round(100.0 * (qty * unit_price - discount)\n             / sum(qty * unit_price - discount) over (partition by order_id), 1) as persen\nfrom app.order_items\nwhere order_id between 100001 and 100003\norder by order_id, line_no;", note: "Pesanan 100001 punya total 328.800, dan barang keduanya 296.900 atau 90,3%. Persen pesanan 100002 berjumlah 99,9 (6,9 + 34,8 + 58,2): pembulatan tiap baris tidak selalu menjadi tepat 100." },
        `<p>Pembaginya, <code>sum(nilai) over (partition by channel)</code>, dihitung ulang untuk setiap channel. Kalau <code>partition by channel</code> dihapus, pembaginya menjadi 3.061.200 dan persennya berarti "dari seluruh delapan pesanan". Dua angka itu sama-sama sah, jadi pastikan dulu yang mana yang diminta.</p>
<h3>Di atas hasil GROUP BY</h3>
<p>Window function dihitung setelah WHERE, GROUP BY, dan HAVING. Jadi ia boleh menghitung dari hasil ringkasan. Untuk seluruh tabel: berapa persen pesanan tiap status di dalam channelnya?</p>`,
        { sql: "select channel, status, count(*) as jumlah,\n       sum(count(*)) over (partition by channel) as total_channel,\n       round(100.0 * count(*)\n             / sum(count(*)) over (partition by channel), 1) as persen\nfrom app.orders\ngroup by channel, status\norder by channel, status;",
          note: "15 baris, satu per pasangan channel dan status. Di android, 4.904 dari 5.426 pesanan berstatus completed (90,4%). Di web 3.838 dari 4.220 (90,9%)." },
        `<p>Baca <code>sum(count(*)) over (…)</code> dari dalam: <code>count(*)</code> dihitung GROUP BY untuk tiap pasangan, lalu SUM dengan OVER menjumlahkan angka-angka itu per channel tanpa meringkas lagi.</p>`,
      ],
      cek: {
        q: "Kamu ingin persentase harga tiap produk terhadap total harga di kategorinya, tetapi menulis <code>list_price * 100.0 / sum(list_price) over ()</code>. Apa yang kamu dapat?",
        opsi: [
          { t: "Error, karena OVER tidak boleh kosong", kenapa: "Kurung kosong sah. Artinya jendelanya semua baris hasil query." },
          { t: "Persentase terhadap total semua produk, bukan per kategori", benar: true, kenapa: "Tanpa PARTITION BY, pembaginya sama untuk semua baris. Angkanya jauh lebih kecil dan tidak ada error yang memperingatkan." },
          { t: "Persentase per kategori, karena database melihat kolom kategorinya", kenapa: "Database tidak menebak. Pembagian kelompok hanya terjadi kalau ditulis di PARTITION BY." },
        ],
      },
      latihan: ["sql-09-05"],
    },
    {
      title: "Lebih mahal atau lebih murah dari kategorinya?",
      isi: [
        `<p>Pemasaran ingin memilih hadiah dari kategori Earphone (nomor 3), dan bertanya produk mana yang mahal <i>untuk ukuran earphone</i>. Semua fungsi agregasi bisa dipakai dengan OVER, jadi rata-rata kategori bisa ditaruh di samping setiap produk:</p>`,
        { sql: "select product_id, product_name, list_price,\n       round(avg(list_price) over (partition by category_id), 2) as rata_kategori,\n       list_price - round(avg(list_price) over (partition by category_id), 2) as selisih\nfrom app.products\nwhere category_id = 3\norder by list_price desc;", note: "Rata-rata 12 produk Earphone adalah 267.233,33. Produk 8 paling mahal, 238.666,67 di atas rata-rata. Selisih negatif berarti lebih murah dari rata-rata kategorinya." },
        `<p>Pola ini kembaran persen dari total: hanya fungsinya yang diganti dari SUM menjadi AVG. Bandingkan dengan subquery berkorelasi dari <a href="#sql-07">bab 7</a>, yang juga bisa menjawab ini. Window function menghitung rata-rata sekali jalan per partisi dan ditulis lebih pendek; subquery berkorelasi perlu alias dan syarat penghubung.</p>
<aside class="jebak"><p>WHERE mengubah isi jendela. Kalau kamu menambah <code>where list_price &gt; 200000</code>, rata-ratanya menjadi rata-rata produk yang lolos saja, bukan rata-rata kategori. Kalau saringannya hanya untuk tampilan, hitung dulu di CTE, saring di luar.</p></aside>`,
      ],
      cek: {
        q: "Query di atas ditambah <code>and list_price > 200000</code> di WHERE. Apa isi <code>rata_kategori</code> sekarang?",
        opsi: [
          { t: "Rata-rata hanya produk yang harganya di atas 200.000", benar: true, kenapa: "Window function dihitung sesudah WHERE, jadi jendelanya cuma berisi baris yang lolos." },
          { t: "Tetap 267.233,33", kenapa: "Jendela tidak melihat baris yang sudah dibuang WHERE." },
          { t: "Error, karena WHERE dan OVER tidak boleh bersama", kenapa: "Boleh. Yang tidak boleh hanya memakai window function di dalam WHERE." },
        ],
      },
      latihan: ["sql-09-06", "sql-09-15"],
    },
    {
      title: "Siapa juara satu di tiap channel?",
      isi: [
        `<p>Papan peringkat butuh nomor urut: pesanan terbesar di setiap channel diberi 1, berikutnya 2. Nomor seperti ini hanya masuk akal kalau jelas urutannya, jadi kurung OVER perlu satu isian lagi.</p>`,
        { judul: "Cara database memberi nomor", langkah: [
          { t: "<p>Delapan baris dalam urutan nomor pesanan. Channelnya campur.</p>",
            tabel: PAPAN + "select order_id, channel, nilai from papan order by order_id", kolom: ["Nomor", "Channel", "Nilai"] },
          { t: "<p><code>partition by channel</code> memisahkan baris per channel: android (baris 1 sampai 3, disorot), ios (baris 4), web (sisanya).</p>",
            tabel: PAPAN + "select order_id, channel, nilai from papan order by channel, order_id", kolom: ["Nomor", "Channel", "Nilai"], sorot: [1, 2, 3] },
          { t: "<p><code>order by nilai desc</code> mengurutkan <i>di dalam</i> tiap partisi, dari nilai terbesar. Android: 166.900, 147.900, 111.800.</p>",
            tabel: PAPAN + "select order_id, channel, nilai from papan order by channel, nilai desc", kolom: ["Nomor", "Channel", "Nilai"], sorot: [1, 2, 3] },
          { t: "<p><code>row_number()</code> memberi 1, 2, 3 dari atas. Begitu channel berganti, hitungan mulai lagi dari 1. Baris bernomor 1 disorot.</p>",
            tabel: PAPAN + "select order_id, channel, nilai, row_number() over (partition by channel order by nilai desc) from papan order by channel, nilai desc", kolom: ["Nomor", "Channel", "Nilai", "Urutan"], sorot: [1, 4, 5] },
        ] },
        `<p>ORDER BY yang ada di dalam OVER disebut <b>urutan di dalam jendela</b>. <code>ROW_NUMBER()</code> selalu ditulis dengan kurung kosong, karena ia tidak membaca kolom apa pun, hanya posisi baris.</p>`,
        { sql: PAPAN + "select order_id, channel, nilai,\n       row_number() over (partition by channel\n                          order by nilai desc) as urutan\nfrom papan\norder by order_id;",
          note: "Juaranya 104489 (android), 104490 (ios), dan 104493 (web). Hasilnya ditampilkan menurut nomor pesanan, padahal nomor urutnya dihitung menurut nilai." },
        `<p>Itu dua ORDER BY dengan tugas berbeda. Yang di dalam OVER menentukan cara menghitung. Yang di akhir query menentukan urutan tampilan. Kalau yang di akhir tidak ditulis, PostgreSQL mengembalikan baris dalam urutan apa pun yang paling cepat baginya.</p>`,
      ],
      cek: {
        q: "Rekanmu menulis <code>row_number() over (order by nilai desc)</code> untuk mencari juara tiap channel. Apa yang terjadi?",
        opsi: [
          { t: "Tiap channel tetap punya nomor 1, karena channelnya ikut ditampilkan", kenapa: "Menampilkan kolom tidak membagi jendela. Hanya PARTITION BY yang membuat nomor mulai lagi." },
          { t: "Nomornya berjalan 1 sampai 8 untuk semua pesanan, jadi hanya ada satu juara", benar: true, kenapa: "Tanpa PARTITION BY, seluruh hasil adalah satu partisi. Tambahkan <code>partition by channel</code>." },
          { t: "Query gagal, karena ORDER BY hanya boleh di akhir query", kenapa: "ORDER BY di dalam OVER sah, dan justru diperlukan untuk memberi nomor yang bermakna." },
        ],
      },
      latihan: ["sql-09-04"],
    },
    {
      title: "Ongkirnya sama, siapa peringkat tiga?",
      isi: [
        `<p>104487 dan 104494 sama-sama berongkir 12.000, dan tiga pesanan lain sama-sama 9.000. Kalau papannya diurutkan menurut ongkir termahal, siapa yang mendapat nomor berapa? Baris yang sama persis di kolom urutan jendela disebut <b>nilai seri</b> (dokumentasi PostgreSQL menyebutnya <i>peers</i>).</p>`,
        { sql: PAPAN + "select order_id, shipping_fee,\n       row_number() over (order by shipping_fee desc, order_id) as nomor,\n       rank() over (order by shipping_fee desc) as peringkat,\n       dense_rank() over (order by shipping_fee desc) as peringkat_rapat\nfrom papan\norder by shipping_fee desc, order_id;",
          note: "Lihat dua baris 12.000. ROW_NUMBER memberi 3 dan 4, RANK memberi 3 dan 3, DENSE_RANK juga 3 dan 3. Bedanya muncul di baris 9.000 sesudahnya: RANK melompat ke 5, DENSE_RANK lanjut ke 4." },
        `<p>Contoh di katalog, kategori 11 (Wadah Makanan): produk 66 dan 67 sama-sama 92.900.</p>`,
        { sql: "select product_id, list_price,\n       row_number() over (order by list_price desc, product_id) as nomor,\n       rank() over (order by list_price desc) as peringkat,\n       dense_rank() over (order by list_price desc) as peringkat_rapat\nfrom app.products\nwhere category_id = 11\norder by list_price desc, product_id;", note: "Di baris 92.900, peringkat berisi 7, 7, lalu 9; peringkat_rapat 7, 7, lalu 8. Kolom nomor memberi 7 untuk produk 66 karena product_id-nya lebih kecil." },
        `<ul><li><code>ROW_NUMBER()</code> selalu memberi nomor berbeda. Di antara baris seri, siapa yang mendapat nomor kecil tidak dijamin, kecuali kamu menambah kolom unik sebagai penentu. Di sini penentunya <code>order_id</code>.</li>
<li><code>RANK()</code> memberi angka sama, lalu melompat. Seperti lomba lari: dua orang juara 3, orang berikutnya juara 5.</li>
<li><code>DENSE_RANK()</code> memberi angka sama tanpa lompatan. Ia menghitung berapa nilai berbeda yang ada di atasnya, ditambah satu.</li></ul>
<h3>Peringkat dari hasil ringkasan</h3>
<p>Urutannya juga boleh berupa hasil agregasi. Siapa pelanggan paling sering memesan?</p>`,
        { sql: "select customer_id, count(*) as jumlah_pesanan,\n       rank() over (order by count(*) desc) as peringkat,\n       dense_rank() over (order by count(*) desc) as peringkat_rapat\nfrom app.orders\ngroup by customer_id\norder by jumlah_pesanan desc, customer_id\nlimit 4;",
          note: "Pelanggan 655 punya 35 pesanan. Pelanggan 841 dan 1156 seri dengan 31, keduanya peringkat 2. Pelanggan 78 (30 pesanan) mendapat RANK 4 tetapi DENSE_RANK 3." },
      ],
      cek: {
        q: "Hadiah diberikan untuk ongkir di tiga tingkat harga termahal. Harganya 18.000, 15.000, dan 12.000 (dua pesanan). Fungsi mana yang membuat syarat <code>peringkat &lt;= 3</code> tepat berarti \"tiga tingkat harga\", juga ketika ada seri di tingkat pertama?",
        opsi: [
          { t: "ROW_NUMBER", kenapa: "Ia berhenti di tiga baris, sehingga salah satu pesanan 12.000 terbuang tanpa alasan." },
          { t: "RANK", kenapa: "Di data ini hasilnya kebetulan sama. Kalau ada seri di tingkat pertama, lompatannya membuat tingkat ketiga bisa terlewat." },
          { t: "DENSE_RANK", benar: true, kenapa: "Angkanya naik satu per nilai berbeda, jadi 1, 2, 3 selalu berarti tiga harga teratas." },
        ],
      },
      latihan: ["sql-09-02", "sql-09-14"],
    },
    {
      title: "Bagi pelanggan menjadi empat kelompok",
      isi: [
        `<p>Pemasaran punya permintaan baru: semua pelanggan yang pernah memesan dibagi empat kelompok sama besar menurut jumlah pesanannya, supaya tiap kelompok mendapat hadiah berbeda.</p>
<p><code>ntile(4) over (order by …)</code> membagi baris berurutan menjadi 4 keranjang bernomor 1 sampai 4, sama besar mungkin. Kalau jumlah baris tidak habis dibagi, keranjang yang awal mendapat satu baris lebih banyak.</p>`,
        { sql: "with jumlah as (\n  select customer_id, count(*) as pesanan\n  from app.orders\n  group by customer_id\n), berkelompok as (\n  select customer_id, pesanan,\n         ntile(4) over (order by pesanan desc, customer_id) as kelompok\n  from jumlah\n)\nselect kelompok, count(*) as pelanggan,\n       min(pesanan) as paling_sedikit,\n       max(pesanan) as paling_banyak\nfrom berkelompok\ngroup by kelompok\norder by kelompok;", note: "1.410 pelanggan menjadi 353, 353, 352, 352. Perhatikan batasnya: 11 pesanan muncul di kelompok 1 dan 2." },
        `<aside class="jebak"><p><code>ntile</code> membagi berdasarkan jumlah baris, bukan nilai. Dua pelanggan dengan jumlah pesanan sama bisa jatuh di kelompok berbeda, dan siapa yang jatuh di mana ditentukan penentu urutan. Kalau orang dengan nilai sama harus satu kelompok, pakai <code>rank</code> atau <code>percent_rank</code>, atau tentukan batasnya dengan CASE.</p></aside>`,
      ],
      cek: {
        q: "Sepuluh baris dibagi dengan <code>ntile(4)</code>. Berapa isi tiap kelompok, dari kelompok 1?",
        opsi: [
          { t: "3, 3, 2, 2", benar: true, kenapa: "10 dibagi 4 sisa 2, jadi dua kelompok pertama mendapat satu baris lebih." },
          { t: "2, 2, 3, 3", kenapa: "Sisa dibagikan ke kelompok awal, bukan akhir." },
          { t: "4, 2, 2, 2", kenapa: "ntile membuat ukuran berselisih paling banyak satu baris." },
        ],
      },
      latihan: ["sql-09-16"],
    },
    {
      title: "Lebih besar dari berapa persen yang lain?",
      isi: [
        `<p>"Pesanan 104488 itu termasuk besar atau tidak?" Nomor peringkat saja tidak cukup, karena peringkat 3 dari 8 berbeda artinya dengan 3 dari 800. Ada dua fungsi yang memberi posisi sebagai angka 0 sampai 1.</p>
<div class="tw"><table class="t"><tr><th>Fungsi</th><th>Rumus</th><th>Artinya</th></tr>
<tr><td><code>percent_rank()</code></td><td>(rank - 1) / (baris di partisi - 1)</td><td>Bagian baris lain yang nilainya lebih kecil. Terkecil 0, terbesar 1 kalau tidak seri.</td></tr>
<tr><td><code>cume_dist()</code></td><td>baris dengan nilai sampai baris ini / semua baris</td><td>Bagian baris yang nilainya paling besar sebesar ini, termasuk dirinya. Tidak pernah 0.</td></tr></table></div>
<p>Untuk ongkir delapan pesanan, ada nilai seri sehingga bedanya terlihat:</p>`,
        { sql: PAPAN + "select order_id, shipping_fee,\n       round(percent_rank() over (order by shipping_fee)::numeric, 3) as percent_rank,\n       round(cume_dist() over (order by shipping_fee)::numeric, 3) as cume_dist\nfrom papan\norder by shipping_fee, order_id;", note: "Tiga pesanan 9.000 mendapat angka sama: percent_rank 0,143 (1 dari 7 baris lain di bawahnya) dan cume_dist 0,5 (4 dari 8 pesanan berongkir 9.000 atau kurang)." },
        `<p>Kedua fungsi ditulis dengan kurung kosong, dan hasilnya bertipe desimal biner, sehingga dibulatkan lewat <code>::numeric</code>. SQL Server juga punya PERCENT_RANK dan CUME_DIST. Pakai <code>cume_dist</code> kalau pertanyaannya "berapa persen yang tidak lebih besar dari ini".</p>`,
      ],
      cek: {
        q: "Sebuah pesanan punya <code>cume_dist</code> 0,75 menurut nilai dari kecil ke besar. Apa artinya?",
        opsi: [
          { t: "75% pesanan nilainya sama atau lebih kecil dari pesanan ini", benar: true, kenapa: "cume_dist menghitung baris dari awal sampai baris ini beserta yang seri." },
          { t: "Ia 75% dari total rupiah", kenapa: "cume_dist menghitung jumlah baris, bukan jumlah uang." },
          { t: "Ada 75 pesanan yang lebih kecil", kenapa: "Angkanya bagian, antara 0 dan 1, bukan jumlah pesanan." },
        ],
      },
      latihan: ["sql-09-17"],
    },
    {
      title: "Sudah berapa nilai pesanan sampai jam tiga sore?",
      isi: [
        `<p>Pukul 11:16 masuk pesanan 111.800, pukul 13:03 menyusul 314.500. Atasanmu ingin melihat angka seperti itu menumpuk sepanjang hari: setelah tiap pesanan, sudah berapa jumlahnya? Jendelanya sekarang harus berubah dari baris ke baris. Delapan pesanan ini termasuk yang batal dan diretur, jadi anggap angkanya nilai pesanan yang dibuat, bukan uang yang diterima.</p>`,
        { judul: "Jendela yang makin panjang", langkah: [
          { t: "<p>Pesanan pertama, pukul 11:16. Jendelanya hanya dirinya: <b>111.800</b>.</p>",
            tabel: PAPAN + "select to_char(order_ts, 'HH24.MI'), order_id, nilai from papan order by order_ts", kolom: ["Jam", "Nomor", "Nilai"], sorot: [1] },
          { t: "<p>Baris kedua. Jendelanya baris 1 dan 2: 111.800 + 314.500 = <b>426.300</b>.</p>",
            tabel: PAPAN + "select to_char(order_ts, 'HH24.MI'), order_id, nilai from papan order by order_ts", kolom: ["Jam", "Nomor", "Nilai"], sorot: [1, 2] },
          { t: "<p>Baris ketiga: 426.300 + 166.900 = <b>593.200</b>.</p>",
            tabel: PAPAN + "select to_char(order_ts, 'HH24.MI'), order_id, nilai from papan order by order_ts", kolom: ["Jam", "Nomor", "Nilai"], sorot: [1, 2, 3] },
          { t: "<p>Baris keempat, pukul 14:57: 593.200 + 1.234.500 = <b>1.827.700</b>. Itu jawaban untuk jam tiga sore.</p>",
            tabel: PAPAN + "select to_char(order_ts, 'HH24.MI'), order_id, nilai from papan order by order_ts", kolom: ["Jam", "Nomor", "Nilai"], sorot: [1, 2, 3, 4] },
        ] },
        `<p>Jumlah yang terus bertambah seperti ini disebut <b>total berjalan</b> (<i>running total</i>). Cara menulisnya: SUM dengan ORDER BY di dalam OVER.</p>`,
        { sql: PAPAN + "select order_id, nilai,\n       sum(nilai) over (order by order_ts) as berjalan\nfrom papan\norder by order_ts;",
          note: "Baris terakhir 3.061.200, sama dengan total delapan pesanan." },
        `<p>Total berjalan juga sering dipakai per bulan. Ringkas dulu per bulan di CTE, lalu jumlahkan berjalan:</p>`,
        { sql: "with bulanan as (\n  select date_trunc('month', order_ts)::date as bulan,\n         sum(shipping_fee) as ongkir\n  from app.orders\n  where order_ts >= '2025-01-01'\n  group by date_trunc('month', order_ts)::date\n)\nselect bulan, ongkir,\n       sum(ongkir) over (order by bulan) as ongkir_berjalan\nfrom bulanan\norder by bulan;", note: "Januari 6.852.000, lalu Februari menambah 6.087.000 sehingga 12.939.000. Angka Oktober, 70.171.000, sama dengan total ongkir Januari sampai Oktober 2025." },
        `<p>Ada kejutan kalau urutannya punya nilai seri. Ganti urutannya menjadi channel:</p>`,
        { sql: PAPAN + "select order_id, channel, nilai,\n       sum(nilai) over (order by channel) as per_channel,\n       sum(nilai) over (order by channel, order_id) as per_baris\nfrom papan\norder by channel, order_id;",
          tebak: "Apa isi per_channel di baris android pertama: 111.800 atau angka lain?",
          note: "Ketiga baris android langsung berisi 426.600, lalu ios 1.661.100, lalu keempat baris web 3.061.200. Kolom <code>per_baris</code> naik satu baris demi satu." },
        `<p>"Sampai baris sekarang" ternyata berarti sampai baris sekarang <b>ditambah semua baris yang seri dengannya</b>. Aturan ini tertulis di dokumentasi PostgreSQL 18 bagian <i>Window Function Calls</i>. Kalau mau angka yang naik satu per satu, tambahkan kolom unik di ORDER BY jendela. Tanpa ORDER BY sama sekali, semua baris dianggap seri, sebab itu <code>sum(nilai) over (partition by channel)</code> menjumlahkan seluruh partisi.</p>`,
        `<p>Di data besar hal yang sama terjadi pada tanggal. Banyak pesanan dibuat di hari yang sama:</p>`,
        { sql: "select order_id, order_ts::date as tanggal,\n       count(*) over (order by order_ts::date) as per_tanggal,\n       count(*) over (order by order_ts::date, order_id) as per_baris\nfrom app.orders\nwhere order_ts >= '2025-10-01' and order_ts < '2025-10-03'\norder by order_ts::date, order_id;", note: "16 pesanan tanggal 1 Oktober dan 18 pesanan tanggal 2. per_tanggal berisi 16 untuk semua pesanan tanggal 1, lalu 34 (16 + 18) untuk tanggal 2. per_baris naik satu per satu sampai 34." },
      ],
      cek: {
        q: "Total berjalan ditulis <code>sum(nilai) over (order by order_ts::date)</code>. Kedelapan pesanan dibuat di tanggal yang sama. Apa isi kolomnya?",
        opsi: [
          { t: "Naik dari 111.800 sampai 3.061.200", kenapa: "Itu terjadi kalau tiap baris punya nilai urutan berbeda. Di sini semua tanggalnya sama." },
          { t: "3.061.200 di semua baris", benar: true, kenapa: "Kedelapan baris seri, jadi semuanya dijumlahkan bersamaan." },
          { t: "Nilai masing-masing pesanan, karena tanggalnya tidak bergerak", kenapa: "Baris seri tidak dipisah, malah digabung ke dalam jendela yang sama." },
        ],
      },
      latihan: ["sql-09-03", "sql-09-07"],
    },
    {
      title: "Berapa menit sejak pesanan sebelumnya?",
      isi: [
        `<p>Tim gudang bertanya seberapa rapat pesanan masuk sore itu. Untuk menghitung jarak, tiap baris perlu mengintip jam milik baris di atasnya.</p>
<p><code>LAG(kolom)</code> mengambil nilai dari baris sebelumnya menurut urutan di dalam jendela, dan <code>LEAD(kolom)</code> dari baris sesudahnya. Jam dipotong sampai menit dulu dengan <code>date_trunc</code> supaya selisihnya enak dibaca.</p>`,
        { sql: PAPAN + "select order_id,\n       to_char(order_ts, 'HH24.MI') as jam,\n       date_trunc('minute', order_ts)\n         - lag(date_trunc('minute', order_ts)) over (order by order_ts) as jarak,\n       lead(order_id) over (order by order_ts) as berikutnya\nfrom papan\norder by order_ts;",
          note: "Jarak ditulis jam:menit:detik. 104488 datang 1 jam 47 menit setelah 104487, sedangkan 104489 hanya 13 menit sesudahnya. Baris pertama NULL karena tidak punya sebelumnya, dan <code>berikutnya</code> di baris terakhir NULL karena tidak punya sesudahnya." },
        `<p>Selisih nilai dengan pesanan sebelumnya memakai cara yang sama. Ringkas dulu nilai per pesanan, karena satu pesanan punya beberapa baris barang:</p>`,
        { sql: "with nilai as (\n  select o.order_id, o.order_ts,\n         sum(oi.qty * oi.unit_price - oi.discount) as nilai_barang\n  from app.orders as o\n  join app.order_items as oi on oi.order_id = o.order_id\n  where o.customer_id = 2\n  group by o.order_id, o.order_ts\n)\nselect order_id, order_ts::date as tanggal, nilai_barang,\n       lag(nilai_barang) over (order by order_ts) as sebelumnya,\n       nilai_barang - lag(nilai_barang) over (order by order_ts) as selisih\nfrom nilai\norder by order_ts;", note: "Pesanan ketiga bernilai 1.298.600, naik 642.400. Selisih pesanan pertama NULL. Dengan lag(nilai_barang, 1, 0), selisihnya menjadi 782.200, angka menyesatkan karena tidak ada pesanan sebelumnya." },
        `<p>Selalu tulis ORDER BY untuk LAG dan LEAD, karena tanpa urutan kata "sebelumnya" tidak punya arti. Keduanya juga menerima dua isian tambahan: <code>lag(kolom, n, pengganti)</code>. Angka <code>n</code> adalah jarak baris (bawaannya 1, jadi <code>lag(order_ts, 2)</code> mengambil pesanan dua baris di atasnya), dan <code>pengganti</code> dipakai kalau barisnya tidak ada (bawaannya NULL).</p>
<p>Hati-hati dengan pengganti. <code>nilai - lag(nilai, 1, 0) over (…)</code> membuat pesanan pertama tampak naik 111.800, padahal tidak ada yang dibandingkan.</p>
<h3>Per pelanggan</h3>
<p>Dengan PARTITION BY, "sebelumnya" berarti pesanan sebelumnya <i>dari pelanggan yang sama</i>:</p>`,
        { sql: "select customer_id, order_id, order_ts::date as tanggal,\n       order_ts::date - lag(order_ts::date)\n         over (partition by customer_id order by order_ts) as jarak_hari\nfrom app.orders\nwhere customer_id in (1, 2)\norder by customer_id, order_ts;",
          note: "Pesanan kedua pelanggan 1 datang 240 hari setelah yang pertama, yang ketiga 8 hari kemudian. Pesanan pertama tiap pelanggan NULL: LAG tidak menyeberang ke pelanggan lain." },
      ],
      cek: {
        q: "Kamu menulis <code>lag(order_ts) over (order by order_ts)</code> pada pesanan semua pelanggan untuk mencari jarak antar-pesanan <b>tiap pelanggan</b>. Apa masalahnya?",
        opsi: [
          { t: "Baris sebelumnya bisa milik pelanggan lain", benar: true, kenapa: "Tanpa PARTITION BY customer_id, yang diambil adalah pesanan sebelumnya dari siapa pun. Angkanya terlihat wajar tetapi salah." },
          { t: "LAG tidak bisa dipakai pada kolom tanggal", kenapa: "LAG bisa mengambil kolom bertipe apa pun, termasuk tanggal dan jam." },
          { t: "Semua hasilnya NULL", kenapa: "Hanya baris paling awal yang NULL. Baris lain punya pendahulu, cuma belum tentu dari pelanggan yang sama." },
        ],
      },
      latihan: ["sql-09-08", "sql-09-10"],
    },
    {
      title: "Jendela yang sama ditulis tiga kali",
      isi: [
        `<p>Papan peringkatmu sekarang punya tiga kolom yang memakai jendela persis sama, <code>partition by channel order by nilai desc</code>. Kalau besok urutannya harus diganti, tiga tempat harus diubah, dan satu yang terlewat tidak menghasilkan error.</p>
<p>Klausa <code>WINDOW</code> memberi nama pada sebuah jendela. Ditulis sesudah FROM, WHERE, GROUP BY, dan HAVING, sebelum ORDER BY. Lalu setiap fungsi cukup menulis <code>over nama</code>:</p>`,
        { sql: PAPAN + "select order_id, channel, nilai,\n       row_number() over w as nomor,\n       rank() over w as peringkat,\n       lag(nilai) over w as di_atasnya\nfrom papan\nwindow w as (partition by channel order by nilai desc)\norder by channel, nilai desc;", note: "Delapan baris. Ketiga kolom memakai jendela bernama w, jadi urutan dan pembagiannya pasti sama." },
        `<p>Sebuah jendela bernama juga bisa ditambahi di tempat pemakaian, misalnya <code>over (w order by …)</code>, asalkan definisinya belum berisi ORDER BY dan belum berisi bingkai. PARTITION BY tidak bisa ditambahkan di tempat pemakaian. Di SQL Server, klausa WINDOW tersedia sejak SQL Server 2022 dan butuh tingkat kompatibilitas (<i>compatibility level</i>, pengaturan versi perilaku database) 160 atau lebih.</p>
<p>Urutan pengerjaan query menjelaskan letaknya:</p>
<ol class="alur"><li>FROM <small>ambil baris</small></li><li>WHERE <small>saring baris</small></li><li>GROUP BY <small>ringkas</small></li><li>HAVING <small>saring kelompok</small></li><li>Window <small>hitung OVER</small></li><li>ORDER BY <small>urutkan tampilan</small></li></ol>
<p>Karena itu window function melihat hasil WHERE dan GROUP BY, tetapi tidak bisa dipakai di keduanya.</p>`,
      ],
      cek: {
        q: "Kamu menulis <code>window w as (partition by channel order by nilai desc)</code> lalu memakai <code>sum(nilai) over w</code>. Apa isi kolom itu?",
        opsi: [
          { t: "Total berjalan per channel, dari nilai terbesar", benar: true, kenapa: "Jendela bernama membawa ORDER BY-nya, sehingga SUM menjumlahkan dari baris pertama partisi sampai baris sekarang." },
          { t: "Total satu channel yang sama di semua baris", kenapa: "Itu terjadi kalau jendelanya tanpa ORDER BY." },
          { t: "Error, karena SUM tidak boleh memakai jendela bernama", kenapa: "Fungsi apa pun yang memakai OVER boleh memakainya." },
        ],
      },
      latihan: ["sql-09-18"],
    },
    {
      title: "Cuma juaranya saja, tolong",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Marketing lead, chat</b><p>For those eight Saturday orders, just send me the biggest one in each channel. If two tie for first, include both.</p></blockquote>
<p><i>Biggest one in each channel</i> berarti peringkat 1 per partisi channel. <i>Include both</i> berarti seri harus ikut, jadi pakai RANK, bukan ROW_NUMBER. Percobaan pertama biasanya menaruh syaratnya di WHERE:</p>`,
        { sql: PAPAN + "select order_id, channel, nilai\nfrom papan\nwhere rank() over (partition by channel order by nilai desc) = 1;", galat: "42P20" },
        `<p>WHERE dikerjakan sebelum window function, jadi peringkatnya belum ada. HAVING ditolak dengan alasan yang sama. Window function hanya boleh ditulis di SELECT dan ORDER BY. Caranya: hitung dulu di CTE atau subquery, beri nama, baru saring di luar.</p>`,
        { sql: PAPAN + ", berperingkat as (\n  select order_id, channel, nilai,\n         rank() over (partition by channel order by nilai desc) as peringkat\n  from papan\n)\nselect order_id, channel, nilai\nfrom berperingkat\nwhere peringkat = 1\norder by channel;",
          note: "Tiga baris: 104489 (android), 104490 (ios), 104493 (web). Itu yang dikirim ke tim pemasaran." },
        `<p>Pola yang sama menjawab tiga pertanyaan bergaya wawancara:</p>
<ul><li><b>Top-N per kelompok</b> (N baris teratas di tiap kelompok): saring <code>peringkat &lt;= N</code>. ROW_NUMBER memberi tepat N baris, RANK dan DENSE_RANK menyertakan semua yang seri.</li>
<li><b>Baris terbaru per kunci</b>: <code>raw.customer_snapshot</code> menyimpan salinan data pelanggan per tanggal (disebut potret). Untuk potret terbaru tiap pelanggan, urutkan tanggalnya dengan DESC lalu ambil ROW_NUMBER = 1.</li>
<li><b>Nilai tertinggi ke-N</b>: pakai DENSE_RANK. Dengan RANK, mencari pelanggan peringkat 3 dalam jumlah pesanan hasilnya kosong, karena angkanya melompat dari 2 ke 4.</li></ul>
<p>Contoh pola pertama, untuk produk termahal di tiap kategori:</p>`,
        { sql: "select category_id, product_id, list_price\nfrom (\n  select category_id, product_id, list_price,\n         row_number() over (partition by category_id\n                            order by list_price desc, product_id) as urutan\n  from app.products\n) as p\nwhere urutan = 1\norder by category_id;",
          note: "13 baris, satu per kategori yang punya produk. Di kategori 4 yang termahal produk 22 seharga 834.900. Untuk tiga termahal per kategori, ganti syaratnya menjadi urutan <= 3." },
        `<p>Pola kedua, potret pertama setiap pelanggan:</p>`,
        { sql: "with berurutan as (\n  select customer_id, snapshot_date, segment,\n         row_number() over (partition by customer_id order by snapshot_date) as urutan\n  from raw.customer_snapshot\n)\nselect customer_id, snapshot_date, segment\nfrom berurutan\nwhere urutan = 1\norder by customer_id\nlimit 10;", note: "Tanpa LIMIT, hasilnya 1.500 baris, satu per pelanggan. 1.230 pelanggan muncul pertama kali di potret 31 Januari 2025, sisanya di potret bulan-bulan berikutnya." },
        `<p>Pola ketiga, jumlah pesanan terbanyak ke-3:</p>`,
        { sql: "with per_pelanggan as (\n  select customer_id, count(*) as jumlah_pesanan\n  from app.orders\n  group by customer_id\n), berperingkat as (\n  select customer_id, jumlah_pesanan,\n         dense_rank() over (order by jumlah_pesanan desc) as peringkat\n  from per_pelanggan\n)\nselect customer_id, jumlah_pesanan\nfrom berperingkat\nwhere peringkat = 3;", note: "Pelanggan 78 dengan 30 pesanan. Kalau dense_rank diganti rank, hasilnya kosong, karena angkanya melompat dari 2 ke 4." },
      ],
      cek: {
        q: "Kamu ingin 2 pesanan terbesar tiap channel. Kamu menulis <code>order by nilai desc limit 2</code> tanpa window function. Apa hasilnya?",
        opsi: [
          { t: "2 pesanan terbesar di tiap channel, 5 baris", kenapa: "LIMIT tidak mengenal kelompok. Ia memotong hasil akhir secara keseluruhan." },
          { t: "2 pesanan terbesar dari semua channel digabung", benar: true, kenapa: "Hasilnya hanya 2 baris. Untuk jatah per kelompok, beri nomor per partisi lalu saring di query luar." },
          { t: "Error, karena LIMIT tidak boleh bersama ORDER BY", kenapa: "Keduanya sah dan sering dipakai bersama. Yang kurang adalah pembagian per channel." },
        ],
      },
      latihan: ["sql-09-09", "sql-09-13", "sql-09-12"],
    },
  ],
  perintah: [
    { kelompok: "Jendela", bentuk: "fungsi() OVER ()", arti: "Jendelanya semua baris hasil query (sesudah WHERE)." },
    { bentuk: "SUM(kolom) OVER (PARTITION BY kolom1)", arti: "Ringkasan per kelompok di samping tiap baris. COUNT, AVG, MIN, MAX sama." },
    { bentuk: "100.0 * kolom / SUM(kolom) OVER (PARTITION BY kolom1)", arti: "Persen dari total kelompok. Tulis 100.0, bukan 100." },
    { bentuk: "SUM(kolom) OVER (ORDER BY kolom1)", arti: "Total berjalan. Baris seri dijumlahkan sekaligus; tambah kolom unik kalau mau naik per baris." },
    { kelompok: "Peringkat", bentuk: "ROW_NUMBER() OVER (PARTITION BY kolom ORDER BY kolom2 DESC)", arti: "Nomor urut unik per partisi. Tambahkan penentu urutan supaya pasti." },
    { bentuk: "RANK() OVER (ORDER BY kolom DESC)", arti: "Seri dapat angka sama, lalu melompat." },
    { bentuk: "DENSE_RANK() OVER (ORDER BY kolom DESC)", arti: "Seri dapat angka sama, tanpa lompatan. Untuk nilai tertinggi ke-N." },
    { bentuk: "NTILE(n) OVER (ORDER BY kolom)", arti: "Membagi baris menjadi n kelompok sama besar. Nilai sama bisa terpisah." },
    { bentuk: "PERCENT_RANK() OVER (ORDER BY kolom)", arti: "(rank - 1) / (baris - 1), antara 0 dan 1." },
    { bentuk: "CUME_DIST() OVER (ORDER BY kolom)", arti: "Bagian baris yang nilainya sampai baris ini, termasuk yang seri." },
    { kelompok: "Baris tetangga", bentuk: "LAG(kolom) OVER (PARTITION BY kunci ORDER BY waktu)", arti: "Nilai baris sebelumnya. NULL kalau tidak ada." },
    { bentuk: "LEAD(kolom, n, pengganti) OVER (ORDER BY waktu)", arti: "Nilai n baris sesudahnya; pengganti dipakai kalau barisnya tidak ada." },
    { kelompok: "Menamai dan menyaring", bentuk: "SELECT fungsi() OVER w\nFROM tabel\nWINDOW w AS (PARTITION BY kolom ORDER BY kolom2)", arti: "Satu definisi jendela dipakai beberapa fungsi. SQL Server: sejak 2022, level 160." },
    { bentuk: "SELECT * FROM (\n  SELECT kolom, ROW_NUMBER() OVER (PARTITION BY k ORDER BY x DESC) AS urutan FROM tabel\n) AS t\nWHERE urutan <= N", arti: "Top-N per kelompok. Window function tidak boleh langsung di WHERE (error 42P20)." },
  ],
  tsql: [
    { pg: "fungsi(…) over (partition by … order by …)", tsql: "fungsi(…) OVER (PARTITION BY … ORDER BY …)", note: "Sintaksnya sama. Aturan bawaannya juga sama: dengan ORDER BY di dalam OVER, fungsi agregasi menghitung dari awal partisi sampai baris sekarang, termasuk baris yang seri; tanpa ORDER BY, seluruh partisi." },
    { pg: "row_number() over (), rank() over ()", tsql: "ROW_NUMBER() OVER (ORDER BY …)", note: "PostgreSQL membolehkan ROW_NUMBER, RANK, DENSE_RANK, LAG, dan LEAD tanpa ORDER BY di dalam OVER. Di SQL Server, ORDER BY di dalam OVER wajib untuk kelima fungsi itu." },
    { pg: "lag(x), lead(x), lag(x, n, pengganti)", tsql: "LAG(x), LEAD(x), LAG(x, n, pengganti)", note: "Sama, tersedia sejak SQL Server 2012. SQL Server 2022 ke atas juga punya pilihan IGNORE NULLS untuk melewati nilai NULL; PostgreSQL 18 belum mendukungnya (error sintaks)." },
    { pg: "order_ts::date - lag(order_ts::date) over (…)", tsql: "DATEDIFF(day, LAG(order_ts) OVER (…), order_ts)", note: "Seperti di <a href=\"#sql-21\">bab 4</a>, SQL Server memakai DATEDIFF untuk jarak hari." },
    { pg: "row_number(), rank(), dense_rank() bertipe bigint", tsql: "bertipe bigint", note: "Sama di keduanya." },
    { pg: "avg(qty) over (…) menghasilkan numeric", tsql: "AVG(qty) OVER (…) menghasilkan int", note: "Sama seperti AVG biasa di <a href=\"#sql-05\">bab 5</a>: di SQL Server, AVG kolom int menghasilkan int. Ubah tipenya dulu, misalnya AVG(qty * 1.0) OVER (…)." },
    { pg: "ERROR 42P20: window functions are not allowed in WHERE", tsql: "Msg 4108: Windowed functions can only appear in the SELECT or ORDER BY clauses.", note: "Aturannya sama, dan cara mengatasinya juga sama: hitung di subquery atau CTE, lalu saring di query luar." },
    { pg: "count(distinct x) over (…) → ERROR 0A000: DISTINCT is not implemented for window functions", tsql: "COUNT(DISTINCT x) OVER (…) juga ditolak", note: "Dokumentasi OVER di SQL Server menyatakan OVER tidak bisa dipakai dengan agregasi DISTINCT. PostgreSQL 18 juga menolaknya, dengan pesan di kolom kiri." },
  ],
  summary: [
    "Window function menghitung nilai untuk setiap baris dari jendelanya, tanpa meringkas baris. Ditulis dengan <code>OVER (…)</code>; <code>OVER ()</code> berarti seluruh hasil query.",
    "<code>PARTITION BY</code> membagi baris menjadi partisi. Pola persentase: <code>100.0 * x / sum(x) over (partition by kelompok)</code>.",
    "ORDER BY di dalam OVER menentukan urutan di dalam jendela, bukan urutan tampilan hasil.",
    "Saat ada nilai seri: ROW_NUMBER tetap memberi nomor berbeda (tambahkan kolom unik supaya pasti), RANK memberi angka sama lalu melompat, DENSE_RANK memberi angka sama tanpa lompatan.",
    "<code>SUM(x) OVER (ORDER BY …)</code> adalah total berjalan. Baris yang seri dijumlahkan bersamaan dan mendapat angka yang sama.",
    "<code>LAG</code> dan <code>LEAD</code> mengambil nilai dari baris sebelum dan sesudahnya; hasilnya NULL kalau baris itu tidak ada.",
    "<code>ntile(n)</code> membagi baris menjadi n kelompok sama besar; <code>percent_rank</code> dan <code>cume_dist</code> memberi posisi antara 0 dan 1.",
    "Klausa <code>WINDOW</code> memberi nama jendela supaya beberapa fungsi memakai definisi yang sama.",
    "Window function dihitung setelah WHERE, GROUP BY, dan HAVING, jadi tidak bisa dipakai di sana. Hitung di subquery atau CTE, lalu saring di query luar.",
  ],
  drills,
};
