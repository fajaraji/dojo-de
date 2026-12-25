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
  minutes: 80,
  goals: [
    "Menghitung angka ringkasan di samping setiap baris dengan <code>OVER</code>, tanpa meringkas baris seperti GROUP BY.",
    "Membagi baris menjadi partisi dengan <code>PARTITION BY</code>, misalnya untuk persentase terhadap total kelompok.",
    "Memberi nomor dan peringkat dengan <code>ROW_NUMBER</code>, <code>RANK</code>, dan <code>DENSE_RANK</code>, dan tahu bedanya saat ada nilai seri.",
    "Membuat total berjalan dengan <code>SUM … OVER (ORDER BY …)</code>.",
    "Membandingkan baris dengan baris sebelum dan sesudahnya dengan <code>LAG</code> dan <code>LEAD</code>.",
    "Menyaring hasil window function lewat subquery atau CTE: top-N per kelompok, baris terbaru per kunci, dan nilai tertinggi ke-N.",
  ],
  terms: [
    { term: "window function", def: "Fungsi yang menghitung nilai untuk setiap baris dari sekumpulan baris yang berhubungan dengan baris itu (jendelanya), tanpa meringkas baris. Ditulis dengan kata <code>OVER</code>, misalnya <code>count(*) over ()</code>." },
    { term: "jendela", def: "Kumpulan baris yang dilihat window function saat menghitung nilai untuk satu baris. Isinya ditentukan oleh tanda kurung setelah <code>OVER</code>. Dalam bahasa Inggris: <i>window</i>." },
    { term: "partisi", def: "Kumpulan baris yang nilainya sama di kolom-kolom yang ditulis di <code>PARTITION BY</code>. Window function dihitung terpisah untuk setiap partisi, dan barisnya tidak diringkas." },
    { term: "urutan di dalam jendela", def: "Urutan baris yang ditulis dengan <code>ORDER BY</code> di dalam <code>OVER</code>. Menentukan baris mana yang pertama untuk ROW_NUMBER, RANK, LAG, LEAD, dan total berjalan. Tidak mengatur urutan tampilan hasil." },
    { term: "nilai seri", def: "Dua baris atau lebih yang nilainya sama persis di kolom ORDER BY jendela. Di dokumentasi PostgreSQL disebut <i>peers</i>." },
    { term: "total berjalan", def: "Total yang terus bertambah dari baris ke baris: jumlah dari baris pertama sampai baris sekarang. Dalam bahasa Inggris: <i>running total</i>." },
  ],
  introduces: ["OVER", "PARTITION BY", "ROW_NUMBER()", "RANK()", "DENSE_RANK()", "LAG()", "LEAD()"],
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
      latihan: ["sql-09-05", "sql-09-06"],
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
      title: "Sudah berapa rupiah masuk sampai jam tiga sore?",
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
        `<p>Ada kejutan kalau urutannya punya nilai seri. Ganti urutannya menjadi channel:</p>`,
        { sql: PAPAN + "select order_id, channel, nilai,\n       sum(nilai) over (order by channel) as per_channel,\n       sum(nilai) over (order by channel, order_id) as per_baris\nfrom papan\norder by channel, order_id;",
          tebak: "Apa isi per_channel di baris android pertama: 111.800 atau angka lain?",
          note: "Ketiga baris android langsung berisi 426.600, lalu ios 1.661.100, lalu keempat baris web 3.061.200. Kolom <code>per_baris</code> naik satu baris demi satu." },
        `<p>"Sampai baris sekarang" ternyata berarti sampai baris sekarang <b>ditambah semua baris yang seri dengannya</b>. Aturan ini tertulis di dokumentasi PostgreSQL 18 bagian <i>Window Function Calls</i>. Kalau mau angka yang naik satu per satu, tambahkan kolom unik di ORDER BY jendela. Tanpa ORDER BY sama sekali, semua baris dianggap seri, sebab itu <code>sum(nilai) over (partition by channel)</code> menjumlahkan seluruh partisi.</p>`,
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
<p>Contoh kedua pola, untuk produk termahal di tiap kategori:</p>`,
        { sql: "select category_id, product_id, list_price\nfrom (\n  select category_id, product_id, list_price,\n         row_number() over (partition by category_id\n                            order by list_price desc, product_id) as urutan\n  from app.products\n) as p\nwhere urutan = 1\norder by category_id;",
          note: "13 baris, satu per kategori yang punya produk. Di kategori 4 yang termahal produk 22 seharga 834.900." },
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
  tsql: [
    { pg: "fungsi(…) over (partition by … order by …)", tsql: "fungsi(…) OVER (PARTITION BY … ORDER BY …)", note: "Sintaksnya sama. Aturan bawaannya juga sama: dengan ORDER BY di dalam OVER, fungsi agregasi menghitung dari awal partisi sampai baris sekarang, termasuk baris yang seri; tanpa ORDER BY, seluruh partisi." },
    { pg: "row_number() over (), rank() over ()", tsql: "ROW_NUMBER() OVER (ORDER BY …)", note: "PostgreSQL membolehkan ROW_NUMBER, RANK, DENSE_RANK, LAG, dan LEAD tanpa ORDER BY di dalam OVER. Di SQL Server, ORDER BY di dalam OVER wajib untuk kelima fungsi itu." },
    { pg: "lag(x), lead(x), lag(x, n, pengganti)", tsql: "LAG(x), LEAD(x), LAG(x, n, pengganti)", note: "Sama, tersedia sejak SQL Server 2012. SQL Server 2022 ke atas juga punya pilihan IGNORE NULLS untuk melewati nilai NULL; PostgreSQL 18 belum mendukungnya (error sintaks)." },
    { pg: "order_ts::date - lag(order_ts::date) over (…)", tsql: "DATEDIFF(day, LAG(order_ts) OVER (…), order_ts)", note: "Seperti di <a href=\"#sql-04\">bab 4</a>, SQL Server memakai DATEDIFF untuk jarak hari." },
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
    "Window function dihitung setelah WHERE, GROUP BY, dan HAVING, jadi tidak bisa dipakai di sana. Hitung di subquery atau CTE, lalu saring di query luar.",
  ],
  drills,
};
