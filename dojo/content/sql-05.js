// Bab 5 SQL: agregasi (COUNT, SUM, AVG, MIN, MAX), GROUP BY, HAVING, FILTER, dan grain.
import { drills } from "./soal/sql-05.js";

export default {
  id: "sql-05",
  part: "sql",
  title: "Meringkas data: agregasi dan GROUP BY",
  topik: "COUNT, SUM, AVG, MIN, MAX, GROUP BY, HAVING, FILTER, dan grain",
  lead: "Direktur jarang minta daftar pesanan. Yang ia minta satu angka: berapa pesanan, berapa rupiah, channel mana yang ramai. Di bab ini kamu belajar meringkas ribuan baris menjadi angka seperti itu, dan mengenali kapan angkanya keliru.",
  minutes: 130,
  goals: [
    "Meringkas ribuan baris menjadi satu angka dengan <code>COUNT</code>, <code>SUM</code>, <code>AVG</code>, <code>MIN</code>, dan <code>MAX</code>.",
    "Memilih antara <code>COUNT(*)</code>, <code>COUNT(kolom)</code>, dan <code>COUNT(DISTINCT kolom)</code> tanpa menebak.",
    "Menyebut grain sebuah tabel sebelum menghitung rata-ratanya.",
    "Membuat ringkasan per channel, per bulan, atau per pasangan kolom dengan <code>GROUP BY</code>.",
    "Membaca error 42803 dan memilih perbaikan yang sesuai kebutuhan.",
    "Menempatkan syarat di <code>WHERE</code>, <code>HAVING</code>, atau <code>FILTER</code>.",
    "Menghitung rata-rata tertimbang dan menghindari rata-rata dari rata-rata.",
    "Menjawab \"apakah ada\" dan \"apakah semua\" dengan <code>BOOL_OR</code> dan <code>BOOL_AND</code>.",
    "Menyebut urutan pengerjaan query.",
  ],
  terms: [
    { term: "agregasi", def: "Meringkas banyak baris menjadi satu nilai, misalnya jumlah baris, total, rata-rata, nilai terkecil, atau nilai terbesar." },
    { term: "fungsi agregasi", def: "Fungsi yang menerima banyak baris dan mengembalikan satu nilai: <code>COUNT</code>, <code>SUM</code>, <code>AVG</code>, <code>MIN</code>, <code>MAX</code>." },
    { term: "grain", def: "Arti satu baris di sebuah tabel atau hasil query, misalnya \"1 baris = 1 pesanan\" atau \"1 baris = 1 channel per bulan\". Disebut juga tingkat rincian data." },
    { term: "kelompok", def: "Kumpulan baris yang nilainya sama di kolom-kolom yang ditulis di GROUP BY. Fungsi agregasi dihitung sekali untuk setiap kelompok." },
    { term: "rata-rata tertimbang", def: "Rata-rata yang menghitung setiap nilai sebanyak bobotnya, misalnya harga dikali jumlah barang lalu dibagi jumlah barang." },
  ],
  introduces: ["COUNT()", "COUNT(DISTINCT)", "SUM()", "AVG()", "MIN()", "MAX()", "GROUP BY", "HAVING", "FILTER", "POSISI KOLOM", "BOOL_OR()", "BOOL_AND()"],
  sections: [
    {
      title: "Sabtu itu ramai atau sepi?",
      isi: [
        `<p>Direktur bertanya soal Sabtu, 21 September 2024: ramai atau sepi? Ini delapan pesanan yang masuk dari siang sampai sore hari itu.</p>`,
        { tabel: "select order_id, to_char(order_ts, 'HH24.MI') as jam, channel, status, shipping_fee from app.orders where order_id between 104487 and 104494 order by order_id",
          judul: "Delapan pesanan, Sabtu 21 September 2024", kolom: ["Nomor", "Jam", "Channel", "Status", "Ongkir"] },
        `<p>Coba jawab dulu tanpa komputer. Ada berapa pesanan? Berapa total ongkirnya? Jam berapa pesanan pertama dan terakhir masuk?</p>
<details class="lanjut"><summary>Cocokkan hitunganmu</summary><p>Ada 8 pesanan. Ongkirnya 12.000 + 9.000 + 15.000 + 0 + 9.000 + 9.000 + 18.000 + 12.000 = 84.000. Yang pertama masuk pukul 11:16, yang terakhir pukul 18:36.</p></details>
<p>Kamu baru saja mengubah delapan baris menjadi empat angka. PostgreSQL bisa melakukan hal yang sama:</p>`,
        { sql: "select count(*) as jumlah_pesanan,\n       sum(shipping_fee) as total_ongkir,\n       min(order_ts) as pesanan_pertama,\n       max(order_ts) as pesanan_terakhir\nfrom app.orders\nwhere order_id between 104487 and 104494;",
          note: "Baca dari bawah. Ambil pesanan nomor 104487 sampai 104494, lalu hitung barisnya (<code>count</code>), jumlahkan ongkirnya (<code>sum</code>), cari waktu paling awal (<code>min</code>) dan paling akhir (<code>max</code>). Delapan baris masuk, satu baris keluar." },
        `<p>Meringkas banyak baris menjadi satu nilai disebut <b>agregasi</b>. COUNT, SUM, MIN, MAX, dan AVG (rata-rata) disebut <b>fungsi agregasi</b>. MIN dan MAX tidak hanya untuk angka. Tanggal dan teks juga bisa.</p>
<p>Hasilnya cocok dengan hitungan tanganmu, jadi query ini boleh dipercaya. Sekarang hapus WHERE supaya semua pesanan ikut:</p>`,
        { sql: "select count(*) as jumlah_pesanan,\n       min(order_ts) as pesanan_pertama,\n       max(order_ts) as pesanan_terakhir\nfrom app.orders;",
          note: "Tetap satu baris, walau yang dibaca 12.007 pesanan, dari 1 Januari 2024 sampai 31 Oktober 2025." },
        `<aside class="kerja"><p><b>Kebiasaan yang perlu kamu bawa ke tempat kerja.</b> Uji query di beberapa baris yang bisa dihitung dengan tangan. Kalau cocok, baru jalankan untuk seluruh tabel. Di antara 12.007 baris, hasil yang meleset tidak kelihatan.</p></aside>`,
      ],
      cek: {
        q: "Direktur bertanya kapan terakhir kali ada pesanan yang dibatalkan. Kamu menjalankan <code>select max(order_ts) from app.orders where status = 'cancelled'</code>. Apa yang keluar?",
        opsi: [
          { t: "Semua pesanan batal, diurutkan dari yang terbaru", kenapa: "Itu pekerjaan ORDER BY. Fungsi agregasi selalu meringkas baris yang tersisa menjadi satu nilai." },
          { t: "Satu baris berisi waktu pesanan batal yang paling baru", benar: true, kenapa: "WHERE menyisakan pesanan yang batal, lalu MAX memilih waktu paling akhir dari sisanya." },
          { t: "Waktu pesanan paling baru, apa pun statusnya", kenapa: "WHERE bekerja lebih dulu. Saat MAX menghitung, pesanan yang tidak batal sudah dibuang." },
        ],
      },
      latihan: ["sql-05-15"],
    },
    {
      title: "Berapa pesanan yang memakai voucher?",
      isi: [
        `<p>Tim pemasaran ingin tahu berapa dari delapan pesanan tadi yang memakai voucher. Kamu menulis <code>count(*)</code> dan menjawab 8. Mereka mengernyit, karena di tabelnya jelas terlihat cuma satu.</p>`,
        { tabel: "select order_id, voucher_code, handled_by, shipping_fee from app.orders where order_id between 104487 and 104494 order by order_id",
          judul: "Pesanan yang sama, kolom yang berbeda", kolom: ["Nomor", "Voucher", "Dibantu agen nomor", "Ongkir"], sorot: [4] },
        `<p>NULL berarti kosong: pesanannya tidak memakai voucher, atau pelanggannya tidak menghubungi layanan pelanggan. <code>count(*)</code> menghitung baris, apa pun isinya. Kalau kamu menulis nama kolom di dalam kurung, yang dihitung hanya baris yang kolom itu terisi.</p>`,
        { sql: "select count(*) as semua_pesanan,\n       count(voucher_code) as pakai_voucher,\n       count(handled_by) as dibantu_agen\nfrom app.orders\nwhere order_id between 104487 and 104494;",
          tebak: "Lihat lagi tabel di atas. Tiga angka apa yang akan keluar?",
          note: "Delapan pesanan, satu memakai voucher, dua dibantu agen. Kalau WHERE dihapus, angkanya menjadi 12.007, 2.040, dan 1.418." },
        `<h3>Nol dan kosong itu berbeda</h3>
<p>Perhatikan pesanan 104490. Vouchernya GRATISONGKIR, jadi ongkirnya 0, bukan NULL. Nol adalah angka dan ikut dirata-rata. NULL dilewati, seolah barisnya tidak ada. Bandingkan akibatnya:</p>`,
        { judul: "Rata-rata ongkir delapan pesanan yang sama",
          banding: [
            { nama: "Ongkir gratis dihitung 0", sql: "select round(avg(shipping_fee), 2) as rata_ongkir\nfrom app.orders\nwhere order_id between 104487 and 104494;",
              t: "<p>84.000 dibagi 8 pesanan = 10.500. Ini rata-rata ongkir yang benar-benar dibayar per pesanan.</p>" },
            { nama: "Ongkir gratis dianggap kosong", sql: "select round(avg(nullif(shipping_fee, 0)), 2) as rata_ongkir\nfrom app.orders\nwhere order_id between 104487 and 104494;",
              t: "<p><code>nullif(shipping_fee, 0)</code> mengubah 0 menjadi NULL, sehingga 104490 dilewati. 84.000 dibagi 7 = 12.000. Ini rata-rata ongkir untuk pesanan yang ongkirnya tidak gratis.</p>" },
          ] },
        `<p>Dua angka itu sama-sama benar. Yang satu menjawab "berapa ongkir per pesanan", yang lain menjawab "berapa ongkir kalau tidak gratis".</p>
<h3>Dua kejutan kecil</h3>
<p>AVG untuk kolom bilangan bulat di PostgreSQL tetap menghasilkan desimal, tidak terpotong seperti <code>7 / 2</code> di <a href="#sql-03">bab 3</a>. Di SQL Server sebaliknya. AVG dari 1, 1, dan 2 di sana menghasilkan 1, bukan 1,33, karena hasilnya ikut bertipe bilangan bulat. Kalikan dulu dengan desimal, misalnya <code>avg(qty * 1.0)</code>.</p>
<p>Kejutan kedua muncul saat tidak ada satu baris pun yang lolos WHERE. Contohnya uang yang dikembalikan untuk pembayaran di tempat (<code>cod</code>), yang memang belum pernah terjadi:</p>`,
        { sql: "select count(*) as jumlah_baris,\n       sum(amount) as total,\n       coalesce(sum(amount), 0) as total_atau_nol\nfrom app.payments\nwhere method = 'cod' and status = 'refunded';",
          note: "COUNT menjawab 0. SUM, AVG, MIN, dan MAX menjawab NULL, karena tidak ada nilai yang bisa dihitung. Kalau laporanmu butuh angka 0, bungkus dengan <code>coalesce</code> dari <a href=\"#sql-03\">bab 3</a>." },
      ],
      cek: {
        q: "Dari 11.247 pengiriman, 49 belum sampai, jadi <code>delivered_ts</code>-nya NULL. Kamu menghitung <code>avg(delivered_ts::date - shipped_ts::date)</code> dan mendapat 2,77 hari. Angka itu rata-rata dari apa?",
        opsi: [
          { t: "Semua 11.247 pengiriman, yang belum sampai dihitung 0 hari", kenapa: "NULL tidak berubah menjadi 0. Kalau dihitung 0, rata-ratanya malah terlihat lebih cepat dari kenyataan." },
          { t: "11.198 pengiriman yang sudah sampai", benar: true, kenapa: "Selisih hari untuk 49 pengiriman itu NULL, dan AVG melewatinya. Sebutkan hal ini waktu melaporkan angkanya, karena kiriman yang tersendat tidak ikut terhitung." },
          { t: "Tidak bisa dipakai, karena satu NULL membuat hasilnya NULL", kenapa: "Itu berlaku untuk hitungan antar kolom di satu baris, seperti <code>10 + NULL</code>. Fungsi agregasi melewati NULL dan menghitung sisanya." },
        ],
      },
      latihan: ["sql-05-01", "sql-05-04"],
    },
    {
      title: "Berapa barang yang terjual, dan berapa rupiah nilainya?",
      isi: [
        `<p>Tim gudang bertanya berapa barang yang keluar untuk dua pesanan, 104487 dan 104490. Jawabannya bukan jumlah baris, karena satu baris bisa berisi beberapa barang. Lihat tabel isi pesanan:</p>`,
        { tabel: "select order_id, line_no, qty, unit_price, discount from app.order_items where order_id in (104487,104490) order by order_id, line_no",
          judul: "Isi dua pesanan", kolom: ["Nomor pesanan", "Baris", "Jumlah", "Harga satuan", "Potongan"] },
        `<p><code>sum(qty)</code> menjumlahkan isi kolom <code>qty</code>. Isi tanda kurung boleh berupa hitungan: <code>sum(qty * unit_price - discount)</code> menghitung nilai setiap baris dulu, baru menjumlahkannya.</p>`,
        { sql: "select count(*) as baris,\n       sum(qty) as jumlah_barang,\n       min(unit_price) as harga_termurah,\n       max(unit_price) as harga_termahal,\n       sum(qty * unit_price - discount) as nilai_bersih\nfrom app.order_items\nwhere order_id in (104487, 104490);",
          note: "Empat baris berisi 7 barang. <code>min</code> dan <code>max</code> memilih dari nilai yang ada, tidak menjumlahkan." },
        `<p>Di seluruh tabel, 28.495 baris isi pesanan memuat 41.206 barang, rata-rata 1,45 per baris. Angka itu termasuk pesanan yang kemudian dibatalkan:</p>`,
        { sql: "select sum(qty) as jumlah_barang,\n       count(*) as baris,\n       round(avg(qty), 2) as rata_per_baris\nfrom app.order_items;", note: "Sebelum melaporkan angka ini sebagai barang terjual, tanyakan apakah pesanan batal harus dikeluarkan." },
        `<h3>Fungsi per baris dan fungsi yang meringkas</h3>
<p>Fungsi yang sudah kamu kenal, misalnya ROUND dari <a href="#sql-03">bab 3</a> dan UPPER dari <a href="#sql-04">bab 4</a>, bekerja per baris: satu masuk, satu keluar. Fungsi agregasi menerima banyak baris dan mengeluarkan satu nilai. Itu sebabnya <code>round(avg(qty), 2)</code> boleh: AVG meringkas dulu, ROUND merapikan satu hasilnya.</p>
<p><code>sum</code> dan <code>avg</code> juga menerima lama waktu (interval), misalnya lama kiriman:</p>`,
        { sql: "select sum(delivered_ts - shipped_ts) as total_lama,\n       avg(delivered_ts - shipped_ts) as rata_lama\nfrom app.shipments\nwhere order_id in (104487, 104489, 104493);", note: "Total 7 hari 21 jam dari tiga kiriman, rata-rata 2 hari 15 jam." },
      ],
      cek: {
        q: "Satu pesanan punya dua baris: 2 buah dan 3 buah. Mana yang menghitung jumlah barang yang harus dikemas?",
        opsi: [
          { t: "<code>count(qty)</code>, hasilnya 2", kenapa: "COUNT menghitung baris yang terisi, bukan menjumlahkan isinya." },
          { t: "<code>sum(qty)</code>, hasilnya 5", benar: true, kenapa: "SUM menjumlahkan isi kolom di semua baris pesanan itu." },
          { t: "<code>max(qty)</code>, hasilnya 3", kenapa: "MAX hanya mengambil satu nilai terbesar." },
        ],
      },
      latihan: ["sql-05-17"],
    },
    {
      title: "Sembilan pembayaran untuk delapan pesanan",
      isi: [
        `<p>Bagian keuangan mengirim catatan pembayaran untuk delapan pesanan tadi. Isinya sembilan baris. Ada yang membayar dobel?</p>`,
        { tabel: "select order_id, to_char(paid_ts, 'HH24.MI') as jam, method, amount, status from app.payments where order_id between 104487 and 104494 order by payment_id",
          judul: "Catatan pembayaran", kolom: ["Nomor pesanan", "Jam", "Cara bayar", "Jumlah", "Status"], sorot: [5, 6] },
        `<p>Tidak ada. Pesanan 104491 dilunasi dalam dua transaksi: 50.900 dengan dompet digital (<code>ewallet</code>), lalu 98.800 sisanya lewat transfer bank (<code>transfer_va</code>). <code>paylater</code> berarti barang diterima dulu dan dibayar belakangan. Totalnya 149.700, bukan dua kali lipat.</p>
<p>Jadi sebelum menghitung apa pun, tanyakan dulu: satu baris di tabel ini mewakili apa? Di <code>app.orders</code>, satu baris adalah satu pesanan. Di <code>app.payments</code>, satu baris adalah satu transaksi pembayaran. Jawabannya disebut <b>grain</b>, yaitu tingkat rincian sebuah tabel. Di halaman <a href="#kamus">Kamus data</a>, grain setiap tabel tertulis di baris "Satu baris mewakili".</p>`,
        { sql: "select count(*) as transaksi,\n       count(distinct order_id) as pesanan_dibayar\nfrom app.payments\nwhere order_id between 104487 and 104494;",
          note: "<code>count(distinct order_id)</code> menghitung nomor pesanan yang berbeda. 104491 muncul dua kali tetapi dihitung sekali. NULL tidak pernah dihitung." },
        `<h3>Rata-rata yang menjawab pertanyaan lain</h3>
<blockquote class="tiket" lang="en"><b>Finance team, chat</b><p>What was the average amount paid per order that Saturday? Please leave out refunds.</p></blockquote>
<p>Dua potong kalimat itu menentukan query-nya. <i>Per order</i> berarti pembaginya jumlah pesanan. <i>Leave out refunds</i> berarti pembayaran yang uangnya dikembalikan tidak ikut dihitung.</p>`,
        { sql: "select round(avg(amount), 2) as rata_per_transaksi,\n       round(sum(amount) / count(distinct order_id), 2) as rata_per_pesanan\nfrom app.payments\nwhere order_id between 104487 and 104494\n  and status = 'success';",
          note: "Uang yang masuk 2.988.300. Dibagi 8 transaksi hasilnya 373.537,50. Dibagi 7 pesanan hasilnya 426.900. Yang diminta bagian keuangan adalah angka kedua." },
        `<aside class="jebak"><p><b>Tidak ada error yang akan memperingatkanmu.</b> AVG(amount) berjalan mulus dan hasilnya masuk akal, hanya saja menjawab pertanyaan lain. Di seluruh tabel ada 11.481 pembayaran berhasil untuk 11.254 pesanan. Rata-ratanya 485.099,84 per pembayaran dan 494.884,60 per pesanan, jadi laporan tahunan pun akan meleset.</p></aside>`,
      ],
      cek: {
        q: "Kamu diminta menghitung berapa pelanggan yang pernah memesan. Di <code>app.orders</code>, satu baris adalah satu pesanan dan <code>customer_id</code> selalu terisi. Mana yang benar?",
        opsi: [
          { t: "<code>count(*)</code>", kenapa: "Ini menghitung pesanan. Pelanggan yang memesan sepuluh kali akan terhitung sepuluh kali." },
          { t: "<code>count(customer_id)</code>", kenapa: "Kolomnya selalu terisi, jadi hasilnya sama persis dengan <code>count(*)</code>, yaitu jumlah pesanan." },
          { t: "<code>count(distinct customer_id)</code>", benar: true, kenapa: "Setiap nomor pelanggan dihitung sekali, berapa pun pesanannya. Hasilnya 1.410 dari 1.500 pelanggan terdaftar." },
        ],
      },
      latihan: ["sql-05-13"],
    },
    {
      title: "Berapa harga rata-rata barang yang terjual?",
      isi: [
        `<p>Atasan minta harga rata-rata barang di dua pesanan tadi. Kamu menulis <code>avg(unit_price)</code> dan mendapat 248.650. Tetapi tujuh barang itu tidak sama banyaknya per harga: tiga di antaranya berharga 147.900, sedangkan <code>avg</code> menghitung harga itu satu kali saja karena hanya satu baris.</p>`,
        { sql: "select round(avg(unit_price), 2) as rata_per_baris,\n       round(sum(qty * unit_price) / sum(qty), 2) as rata_tertimbang,\n       sum(qty * unit_price) as total_rupiah,\n       sum(qty) as jumlah_barang\nfrom app.order_items\nwhere order_id in (104487, 104490);",
          note: "1.346.300 dibagi 7 barang adalah 192.328,57." },
        `<p>Angka kedua disebut <b>rata-rata tertimbang</b>: setiap harga dihitung sebanyak barangnya, sehingga yang banyak terjual lebih berpengaruh. Bentuk umumnya <code>sum(nilai * bobot) / sum(bobot)</code>. Di sini bobotnya adalah jumlah barang.</p>
<p>Di seluruh tabel, kedua angka kebetulan dekat (142.276,66 lawan 142.165,54). Jangan menyimpulkan bahwa keduanya selalu sama.</p>
<h3>Rata-rata dari rata-rata</h3>
<p>Kesalahan yang mirip: menghitung rata-rata ongkir per channel, lalu merata-ratakan tiga angka itu. Untuk delapan pesanan:</p>`,
        { tabel: "select channel, count(*) as pesanan, sum(shipping_fee) as total_ongkir, round(avg(shipping_fee), 2) as rata from app.orders where order_id between 104487 and 104494 group by channel order by channel",
          judul: "Ongkir per channel, delapan pesanan", kolom: ["Channel", "Pesanan", "Total ongkir", "Rata-rata"] },
        `<p>Rata-rata tiga angka terakhir adalah (12.000 + 0 + 12.000) / 3 = 8.000. Padahal rata-rata per pesanan 84.000 / 8 = 10.500. Channel ios hanya punya satu pesanan, tetapi mendapat suara sebesar web yang punya empat. Untuk menggabungkan rata-rata, jumlahkan dulu total dan jumlahnya, baru bagi. Hasilnya sama dengan rata-rata tertimbang yang bobotnya jumlah pesanan tiap channel: (3 × 12.000 + 1 × 0 + 4 × 12.000) / 8 = 10.500.</p>`,
      ],
      cek: {
        q: "Toko A menjual 1 barang seharga 100.000. Toko B menjual 9 barang seharga 10.000. Berapa harga rata-rata barang yang terjual?",
        opsi: [
          { t: "19.000", benar: true, kenapa: "Totalnya 190.000 dibagi 10 barang. Setiap barang dihitung sekali." },
          { t: "55.000", kenapa: "Itu rata-rata dua harga tanpa memperhatikan banyaknya barang." },
          { t: "110.000", kenapa: "Itu menjumlahkan dua harga, bukan rata-rata." },
        ],
      },
      latihan: ["sql-05-18"],
    },
    {
      title: "Satu baris untuk setiap channel",
      isi: [
        `<p>Direktur senang dengan angkanya, lalu bertanya lagi: dari delapan pesanan itu, berapa yang lewat android, ios, dan web? Kamu bisa menjalankan tiga query dengan WHERE berbeda. Tetapi kalau bulan depan ada channel keempat, kamu harus ingat menambah query keempat.</p>
<p>Lebih enak kalau PostgreSQL yang mengumpulkan dulu, baru menghitung. Klik langkahnya satu per satu.</p>`,
        { judul: "Dari delapan baris menjadi tiga", langkah: [
          { t: "<p>Delapan pesanan dalam urutan aslinya. Pesanan android ada di baris yang disorot, terpencar.</p>",
            tabel: "select order_id, channel, shipping_fee from app.orders where order_id between 104487 and 104494 order by order_id", kolom: ["Nomor", "Channel", "Ongkir"], sorot: [1, 3, 6] },
          { t: "<p>Baris yang channel-nya sama dikumpulkan. Setiap kumpulan disebut <b>kelompok</b>. Belum ada yang dihitung.</p>",
            tabel: "select order_id, channel, shipping_fee from app.orders where order_id between 104487 and 104494 order by channel, order_id", kolom: ["Nomor", "Channel", "Ongkir"], sorot: [1, 2, 3] },
          { t: "<p>Setiap kelompok diringkas menjadi satu baris. Tiga pesanan android dengan ongkir 12.000, 15.000, dan 9.000 menjadi satu baris: 3 pesanan, 36.000.</p>",
            tabel: "select channel, count(*) as pesanan, sum(shipping_fee) as ongkir from app.orders where order_id between 104487 and 104494 group by channel order by channel", kolom: ["Channel", "Pesanan", "Total ongkir"], sorot: [1] },
        ] },
        `<p>Perintah untuk mengumpulkan itu <code>GROUP BY</code>. Baca <code>group by channel</code> sebagai "satu baris untuk setiap channel".</p>`,
        { sql: "select channel,\n       count(*) as pesanan,\n       sum(shipping_fee) as total_ongkir\nfrom app.orders\nwhere order_id between 104487 and 104494\ngroup by channel\norder by channel;",
          note: "WHERE memilih delapan pesanan, GROUP BY mengumpulkannya, lalu COUNT dan SUM dihitung sekali untuk setiap kelompok." },
        `<p>GROUP BY tidak menjanjikan urutan. Kalau urutan penting, tulis ORDER BY, yang boleh memakai alias dari SELECT. Ini untuk semua pesanan, dari status yang paling banyak:</p>`,
        { sql: "select status, count(*) as jumlah_pesanan\nfrom app.orders\ngroup by status\norder by jumlah_pesanan desc;",
          note: "Lima status, lima baris. Dari 12.007 pesanan, 10.879 berstatus <code>completed</code>." },
        `<h3>Yang kosong dapat kelompok sendiri</h3>
<p>Kalau kolomnya berisi NULL, semua NULL dikumpulkan menjadi satu kelompok:</p>`,
        { sql: "select voucher_code, count(*) as jumlah_pesanan\nfrom app.orders\ngroup by voucher_code\norder by jumlah_pesanan desc;",
          note: "Tiga kode voucher, ditambah satu baris NULL berisi 9.967 pesanan tanpa voucher. Baris kosong seperti ini sering disangka data rusak, padahal di sini justru kelompok terbesar." },
      ],
      cek: {
        q: "Tabel <code>app.orders</code> berisi 12.007 pesanan dari 3 channel. Kamu menjalankan <code>select channel, count(*) from app.orders group by channel</code>. Berapa baris hasilnya?",
        opsi: [
          { t: "12.007, satu untuk setiap pesanan", kenapa: "Itu yang terjadi tanpa GROUP BY dan tanpa COUNT. Di sini setiap channel sudah diringkas menjadi satu baris." },
          { t: "1, karena COUNT menghasilkan satu angka", kenapa: "Itu benar kalau tidak ada GROUP BY. Dengan GROUP BY, COUNT dihitung sekali untuk setiap kelompok." },
          { t: "3, satu untuk setiap channel", benar: true, kenapa: "Jumlah baris hasil sama dengan jumlah kelompok, bukan jumlah pesanan." },
        ],
      },
      latihan: ["sql-05-05", "sql-05-06"],
    },
    {
      title: "Kalau yang diminta \"per bulan\" atau \"per channel dan status\"",
      isi: [
        `<p>Permintaan berikutnya: pecah lagi menurut status. Dari empat pesanan web, berapa yang selesai dan berapa yang diretur? Tinggal tambahkan satu kolom ke GROUP BY.</p>`,
        { sql: "select channel, status, count(*) as pesanan\nfrom app.orders\nwhere order_id between 104487 and 104494\ngroup by channel, status\norder by channel, status;",
          note: "Kelompoknya sekarang pasangan channel dan status. Ada lima pasangan di delapan pesanan ini. Pasangan yang tidak ada, misalnya ios dan cancelled, tidak muncul sebagai baris berisi 0." },
        `<p>Grain hasilnya ikut berubah. Tadi satu baris mewakili satu channel, sekarang satu pasangan channel dan status. Untuk hasil GROUP BY, grain-nya selalu bisa kamu baca dari daftar kolom di GROUP BY.</p>
<h3>Mengelompokkan per bulan</h3>
<p>Tidak ada kolom bulan di tabel pesanan. Buat dulu dari tanggalnya dengan <code>date_trunc</code> (<a href="#sql-21">bab 4</a>), lalu kelompokkan menurut hasil itu:</p>`,
        { sql: "select date_trunc('month', order_ts)::date as bulan,\n       count(*) as jumlah_pesanan,\n       sum(shipping_fee) as total_ongkir\nfrom app.orders\nwhere order_ts >= '2025-01-01'\ngroup by date_trunc('month', order_ts)::date\norder by bulan;",
          note: "Sepuluh baris, Januari sampai Oktober 2025. Ekspresi di SELECT dan di GROUP BY ditulis sama persis." },
        `<h3>Jalan pintas: nomor kolom</h3>
<p>Menulis ekspresi panjang dua kali itu melelahkan. PostgreSQL menerima <code>group by 1</code>, yang berarti "kelompokkan menurut kolom pertama di SELECT". <code>order by 2 desc</code> berarti "urutkan menurut kolom kedua, dari yang terbesar".</p>`,
        { sql: "select date_trunc('month', order_ts)::date as bulan,\n       count(*) as jumlah_pesanan\nfrom app.orders\nwhere order_ts >= '2025-01-01'\ngroup by 1\norder by 2 desc\nlimit 3;",
          note: "Tiga bulan paling ramai di 2025. Maret di urutan teratas dengan 737 pesanan." },
        `<aside class="jebak"><p><b>Nomor itu mengikuti urutan kolom di SELECT.</b> Kalau besok ada yang menyisipkan kolom baru di depan, <code>order by 2</code> mengurutkan menurut kolom lain tanpa error apa pun. Nomor kolom enak untuk query sekali pakai. Untuk query yang disimpan dan dibaca orang lain, tulis nama atau ekspresinya.</p></aside>
<p>Dua pesan error yang berkaitan: nomor yang melebihi jumlah kolom ditolak dengan <code>GROUP BY position 3 is not in select list</code>. Nomor yang menunjuk fungsi agregasi, misalnya <code>group by 1</code> saat kolom pertama adalah <code>count(*)</code>, ditolak dengan <code>aggregate functions are not allowed in GROUP BY</code>.</p>`,
        { sql: "select count(*), channel\nfrom app.orders\ngroup by 1;", galat: "42803" },
        { sql: "select channel, count(*)\nfrom app.orders\ngroup by 3;", galat: "42P10" },
      ],
      cek: {
        q: "Manajer minta tabel jumlah pesanan per bulan per channel untuk Januari sampai Oktober 2025. Ada 3 channel, dan setiap channel punya pesanan di setiap bulan. Berapa baris hasilnya?",
        opsi: [
          { t: "13 baris: 10 bulan ditambah 3 channel", kenapa: "Kelompoknya pasangan, jadi dikalikan, bukan ditambahkan. Januari saja sudah butuh tiga baris." },
          { t: "30 baris: 10 bulan kali 3 channel", benar: true, kenapa: "Satu baris mewakili satu pasangan bulan dan channel. Kalau hasilnya kurang dari 30, berarti ada pasangan yang tidak punya pesanan sama sekali." },
          { t: "10 baris: satu untuk setiap bulan", kenapa: "Itu hasil kalau hanya bulan yang ada di GROUP BY. Channel-nya akan tercampur." },
        ],
      },
      latihan: ["sql-05-03", "sql-05-08", "sql-05-07"],
    },
    {
      title: "Berapa pesanan yang ongkirnya gratis, murah, atau mahal?",
      isi: [
        `<p>Tim pemasaran ingin kelompok yang tidak ada di tabel: ongkir gratis, murah (sampai 10.000), dan mahal. Tidak perlu membuat kolom baru. Tulis <code>case</code> dari <a href="#sql-03">bab 3</a> di SELECT, lalu kelompokkan menurut ekspresi itu.</p>`,
        { sql: "select case\n         when shipping_fee = 0 then 'gratis'\n         when shipping_fee <= 10000 then 'murah'\n         else 'mahal'\n       end as kelas_ongkir,\n       count(*) as pesanan\nfrom app.orders\ngroup by 1\norder by pesanan desc;",
          note: "7.383 mahal, 3.852 murah, dan 772 gratis. Jumlahnya 12.007, sama dengan seluruh pesanan." },
        `<p><code>group by 1</code> menunjuk kolom pertama di SELECT, yaitu CASE tadi. PostgreSQL juga menerima <code>group by kelas_ongkir</code>. SQL Server tidak, jadi di sana tulis CASE-nya dua kali.</p>
<p>Pola ini berlaku untuk ekspresi apa pun: bulan (<code>date_trunc</code>), jam (<code>extract(hour from order_ts)</code>), domain email (<code>split_part</code>). Baris yang menghasilkan nilai sama masuk satu kelompok.</p>`,
        { sql: "select extract(hour from order_ts) as jam,\n       count(*) as pesanan\nfrom app.orders\nwhere order_id between 104487 and 104494\ngroup by extract(hour from order_ts)\norder by jam;", note: "Delapan pesanan tersebar di jam 11 sampai 18." },
        `<aside class="jebak"><p>CASE diperiksa berurutan. Kalau syarat <code>shipping_fee &lt;= 10000</code> ditulis paling atas, ongkir 0 ikut masuk "murah" dan kelompok "gratis" hilang tanpa error.</p></aside>`,
      ],
      cek: {
        q: "Kamu mengelompokkan menurut <code>extract(month from order_ts)</code> untuk data 2024 dan 2025. Apa yang terjadi?",
        opsi: [
          { t: "Maret 2024 dan Maret 2025 masuk satu kelompok", benar: true, kenapa: "Ekspresi itu menghasilkan angka 3 untuk keduanya. date_trunc mempertahankan tahun." },
          { t: "Error, karena ekspresi tidak boleh di GROUP BY", kenapa: "Ekspresi boleh, asalkan yang di SELECT sama." },
          { t: "Setiap tahun otomatis dipisah", kenapa: "GROUP BY hanya memakai nilai yang kamu minta, dan tahun tidak ada di situ." },
        ],
      },
      latihan: ["sql-05-19"],
    },
    {
      title: "Kenapa PostgreSQL menolak order_id?",
      isi: [
        `<p>Kamu ingin nomor pesanannya ikut tampil, jadi kamu menambahkan <code>order_id</code> ke SELECT. PostgreSQL menolak:</p>`,
        { sql: "select channel, order_id, count(*) as pesanan\nfrom app.orders\nwhere order_id between 104487 and 104494\ngroup by channel;", galat: "42803" },
        `<p>Coba isi sendiri baris untuk android. Jumlahnya 3. Lalu kolom <code>order_id</code> mau diisi yang mana: 104487, 104489, atau 104492? Satu kotak tidak bisa memuat tiga nilai, dan PostgreSQL memilih berhenti daripada menebak.</p>
<p>Aturannya: setiap kolom di SELECT harus ada di GROUP BY <b>atau</b> berada di dalam fungsi agregasi. Kode error-nya 42803, dan kamu akan sering bertemu dengannya. Perbaikannya tergantung apa yang sebenarnya kamu butuhkan:</p>`,
        { judul: "Tiga perbaikan, tiga jawaban yang berbeda",
          banding: [
            { nama: "Nomornya tidak perlu", sql: "select channel, count(*) as pesanan\nfrom app.orders\nwhere order_id between 104487 and 104494\ngroup by channel\norder by channel;",
              t: "<p>Hapus <code>order_id</code> dari SELECT. Satu baris per channel.</p>" },
            { nama: "Cukup satu nomor", sql: "select channel, min(order_id) as nomor_pertama, count(*) as pesanan\nfrom app.orders\nwhere order_id between 104487 and 104494\ngroup by channel\norder by channel;",
              t: "<p>Bungkus dengan fungsi agregasi. MIN memilih nomor terkecil di setiap channel, jadi kotaknya hanya berisi satu nilai.</p>" },
            { nama: "Masukkan ke GROUP BY", sql: "select channel, order_id, count(*) as pesanan\nfrom app.orders\nwhere order_id between 104487 and 104494\ngroup by channel, order_id\norder by channel, order_id;",
              t: "<p>Error-nya hilang, tetapi sekarang setiap pesanan menjadi kelompok sendiri dan semua jumlahnya 1. Ringkasannya ikut hilang. Kalau memang butuh daftar pesanan, kamu tidak perlu GROUP BY.</p>" },
          ] },
        `<p>Kebalikannya boleh. Kolom di GROUP BY tidak wajib tampil di SELECT.</p>`,
      ],
      cek: {
        q: "Rekanmu ingin jumlah pelanggan per segmen. Query-nya <code>select segment, full_name, count(*) from app.customers group by segment</code> gagal dengan 42803. Perbaikan mana yang memberi jawaban yang ia cari?",
        opsi: [
          { t: "Hapus <code>full_name</code> dari SELECT", benar: true, kenapa: "Yang dicari satu baris per segmen. Nama pelanggan tidak punya tempat di baris yang mewakili ratusan orang." },
          { t: "Tambahkan <code>full_name</code> ke GROUP BY", kenapa: "Error-nya hilang, tetapi hasilnya satu baris per pasangan segmen dan nama, bukan per segmen." },
          { t: "Ganti <code>count(*)</code> dengan <code>count(full_name)</code>", kenapa: "Yang ditolak adalah kolom <code>full_name</code> yang berdiri sendiri di SELECT. Kolom itu masih ada di sana." },
        ],
      },
      latihan: ["sql-05-16"],
    },
    {
      title: "Hanya pelanggan yang sering belanja",
      isi: [
        `<p>Tim pemasaran mau mengirim hadiah ke pelanggan yang memesan minimal 10 kali sepanjang 2025. Menghitung pesanan per pelanggan sudah bisa. Tinggal menyaring yang 10 ke atas dengan WHERE, kan?</p>`,
        { sql: "select customer_id, count(*) as jumlah_pesanan\nfrom app.orders\nwhere order_ts >= '2025-01-01' and count(*) >= 10\ngroup by customer_id;", galat: "42803" },
        `<p>WHERE memeriksa baris satu per satu, sebelum ada kelompok. Pada saat itu belum ada yang tahu pelanggan mana punya berapa pesanan. PostgreSQL mengerjakan query dalam urutan yang berbeda dari urutan menulisnya:</p>
<ol class="alur"><li>FROM <small>ambil baris</small></li><li>WHERE <small>buang baris</small></li><li>GROUP BY <small>kumpulkan, lalu hitung</small></li><li>HAVING <small>buang kelompok</small></li><li>SELECT <small>susun kolom</small></li><li>ORDER BY, LIMIT <small>urutkan, potong</small></li></ol>
<p>Jadi ada dua penyaring. <code>WHERE</code> membuang baris sebelum dihitung, <code>HAVING</code> membuang kelompok sesudah dihitung.</p>`,
        { sql: "select customer_id, count(*) as jumlah_pesanan\nfrom app.orders\nwhere order_ts >= '2025-01-01'\ngroup by customer_id\nhaving count(*) >= 10\norder by jumlah_pesanan desc, customer_id;",
          note: "WHERE membuang pesanan 2024. GROUP BY mengumpulkan sisanya per pelanggan. HAVING membuang pelanggan dengan pesanan kurang dari 10. Tersisa 99 penerima hadiah, dan pelanggan 1157 memimpin dengan 19 pesanan." },
        `<p>Urutan tadi juga menjelaskan kenapa <code>having jumlah_pesanan &gt;= 10</code> ditolak. Alias baru lahir di langkah SELECT, jadi WHERE dan HAVING belum mengenalnya. Tulis ulang <code>count(*)</code> di sana. ORDER BY berjalan sesudah SELECT, maka ia boleh memakai alias.</p>
<h3>HAVING untuk mencari data dobel</h3>
<p>Ingat sembilan pembayaran untuk delapan pesanan? Dengan HAVING, kamu bisa meminta PostgreSQL menunjuk pesanannya:</p>`,
        { sql: "select order_id,\n       count(*) as jumlah_transaksi,\n       sum(amount) as total_dibayar\nfrom app.payments\nwhere order_id between 104487 and 104494\ngroup by order_id\nhaving count(*) > 1;",
          note: "Ketemu: 104491. Tanpa WHERE, daftarnya berisi 227 pesanan yang dilunasi dalam dua transaksi. Pola <code>group by … having count(*) &gt; 1</code> ini akan kamu pakai terus untuk memeriksa apakah sebuah tabel punya baris kembar." },
        `<p>Kalau syaratnya diganti <code>having count(*) &gt; 2</code>, hasilnya kosong: tidak ada pesanan yang dibayar lebih dari dua kali. Itu sebabnya selisih 11.715 transaksi dan 11.488 pesanan tepat 227.</p>`,
      ],
      cek: {
        q: "Tim layanan pelanggan mencari pelanggan yang punya minimal 3 pesanan batal. Ada dua syarat: <code>status = 'cancelled'</code> dan <code>count(*) &gt;= 3</code>. Di mana menulisnya?",
        opsi: [
          { t: "Keduanya di WHERE", kenapa: "<code>count(*)</code> belum ada saat WHERE bekerja, jadi PostgreSQL menolaknya." },
          { t: "Keduanya di HAVING", kenapa: "Setelah dikelompokkan per pelanggan, satu kelompok bisa punya banyak status. PostgreSQL menolak kolom <code>status</code> yang tidak dikelompokkan dan tidak diringkas." },
          { t: "<code>status</code> di WHERE, <code>count(*)</code> di HAVING", benar: true, kenapa: "Status adalah isi setiap baris, jadi disaring sebelum dihitung. Jumlahnya baru ada setelah dikelompokkan, jadi disaring sesudahnya." },
        ],
      },
      latihan: ["sql-05-02", "sql-05-09", "sql-05-12"],
    },
    {
      title: "Query dikerjakan dalam urutan apa?",
      isi: [
        `<p>Kamu sudah bertemu dua error yang penyebabnya sama: urutan pengerjaan. Query ditulis mulai dari SELECT, tetapi dikerjakan mulai dari FROM. Ikuti satu query pada delapan pesanan:</p>`,
        { sql: "select channel, count(*) as pesanan\nfrom app.orders\nwhere order_id between 104487 and 104494\ngroup by channel\nhaving count(*) >= 3\norder by pesanan desc\nlimit 2;", note: "Hasilnya web dan android. ios punya satu pesanan dan tersingkir di HAVING." },
        { judul: "Urutan pengerjaan query", langkah: [
          { t: "<p><b>FROM</b>: ambil seluruh tabel. <b>WHERE</b>: sisakan delapan pesanan.</p>", tabel: "select order_id, channel from app.orders where order_id between 104487 and 104494 order by order_id" },
          { t: "<p><b>GROUP BY</b>: kumpulkan per channel dan hitung.</p>", tabel: "select channel, count(*) as pesanan from app.orders where order_id between 104487 and 104494 group by channel order by channel" },
          { t: "<p><b>HAVING</b>: buang kelompok yang kurang dari 3. ios hilang.</p>", tabel: "select channel, count(*) as pesanan from app.orders where order_id between 104487 and 104494 group by channel having count(*) >= 3 order by channel" },
          { t: "<p><b>SELECT</b> menyusun kolom dan memberi alias, lalu <b>ORDER BY</b> mengurutkan dan <b>LIMIT</b> memotong.</p>", tabel: "select channel, count(*) as pesanan from app.orders where order_id between 104487 and 104494 group by channel having count(*) >= 3 order by pesanan desc limit 2" },
        ] },
        `<ol class="alur"><li>FROM</li><li>WHERE</li><li>GROUP BY</li><li>HAVING</li><li>SELECT</li><li>ORDER BY</li><li>LIMIT</li></ol>
<p>Kalau ada DISTINCT, ia bekerja sesudah SELECT dan sebelum ORDER BY. Urutan ini adalah gambaran arti query. Database boleh memilih cara kerja yang lebih cepat selama hasilnya sama.</p>
<h3>WHERE atau HAVING?</h3>
<div class="tw"><table class="t"><tr><th>Syarat tentang</th><th>Tulis di</th><th>Contoh</th></tr>
<tr><td>isi satu baris</td><td>WHERE</td><td><code>status = 'completed'</code></td></tr>
<tr><td>hasil hitungan kelompok</td><td>HAVING</td><td><code>sum(amount) &gt; 1000000</code></td></tr></table></div>
<p>Syarat tentang kolom yang ikut GROUP BY, misalnya <code>channel = 'web'</code>, boleh di salah satu. Tulis di WHERE, supaya baris yang tidak dibutuhkan sudah dibuang sebelum dikelompokkan.</p>`,
      ],
      cek: {
        q: "Kenapa <code>where pesanan &gt;= 3</code> ditolak ketika <code>pesanan</code> adalah alias dari <code>count(*)</code>?",
        opsi: [
          { t: "WHERE dikerjakan sebelum alias dibuat", benar: true, kenapa: "Alias lahir di langkah SELECT, jauh sesudah WHERE." },
          { t: "Alias hanya boleh dipakai di GROUP BY", kenapa: "ORDER BY juga boleh memakai alias." },
          { t: "Angka tidak boleh dibandingkan di WHERE", kenapa: "WHERE bisa membandingkan angka. Masalahnya pada urutan." },
        ],
      },
      latihan: ["sql-05-20"],
    },
    {
      title: "Apakah ada satu saja yang dikembalikan?",
      isi: [
        `<p>Bagian keuangan ingin tahu, untuk setiap pesanan, apakah ada pembayaran yang uangnya dikembalikan, dan apakah semua pembayarannya berhasil. Kamu bisa menghitung dengan FILTER lalu membandingkan, tetapi ada fungsi yang menjawab ya atau tidak langsung. <code>bool_or(syarat)</code> bernilai true kalau <b>ada satu</b> baris yang memenuhi. <code>bool_and(syarat)</code> bernilai true hanya kalau <b>semua</b> baris memenuhi. <i>Bool</i> dari <i>boolean</i>, tipe yang isinya true atau false.</p>`,
        { sql: "select order_id,\n       count(*) as transaksi,\n       bool_or(status = 'refunded') as ada_dikembalikan,\n       bool_and(status = 'success') as semua_berhasil\nfrom app.payments\nwhere order_id in (104487, 104491, 104492)\ngroup by order_id\norder by order_id;",
          note: "104492 punya satu transaksi yang dikembalikan. 104491 dua transaksi, keduanya berhasil." },
        `<p><code>every(syarat)</code> adalah nama lain <code>bool_and</code> menurut standar SQL. Keduanya juga bisa dipakai di HAVING untuk mencari kelompok, misalnya pesanan yang punya pengembalian:</p>`,
        { sql: "select order_id, sum(amount) as total\nfrom app.payments\ngroup by order_id\nhaving bool_or(status = 'refunded')\norder by order_id\nlimit 3;", note: "Seluruhnya ada 234 pesanan seperti ini; tiga yang pertama ditampilkan." },
        `<h3>NULL tidak dihitung</h3>
<p>Seperti fungsi agregasi lain, <code>bool_or</code> dan <code>bool_and</code> melewati NULL. Kalau semua nilai di kelompok NULL, hasilnya NULL:</p>`,
        { sql: "select channel,\n       bool_or(voucher_code = 'GRATISONGKIR') as ada_gratis_ongkir,\n       bool_or(voucher_code is not null) as ada_voucher\nfrom app.orders\nwhere order_id between 104487 and 104494\ngroup by channel\norder by channel;",
          note: "Android dan web menunjukkan NULL di kolom pertama, bukan false: tidak satu pun pesanan mereka punya kode untuk dibandingkan. Kolom kedua menjawab false karena <code>is not null</code> selalu true atau false." },
        `<aside class="jebak"><p><code>bool_and</code> pada kelompok yang sebagian nilainya NULL bisa bernilai true, seakan semua memenuhi. Periksa NULL dulu kalau "semua" harus berarti setiap baris.</p></aside>`,
      ],
      cek: {
        q: "Kamu ingin pelanggan yang <b>semua</b> pesanannya berstatus completed. Mana HAVING yang tepat?",
        opsi: [
          { t: "<code>having bool_or(status = 'completed')</code>", kenapa: "Ini meloloskan pelanggan yang punya satu saja pesanan selesai." },
          { t: "<code>having bool_and(status = 'completed')</code>", benar: true, kenapa: "Semua baris kelompok harus memenuhi syarat." },
          { t: "<code>where status = 'completed'</code>", kenapa: "Ini membuang pesanan lain, sehingga pelanggan yang pernah batal tetap muncul." },
        ],
      },
      latihan: ["sql-05-21"],
    },
    {
      title: "Berapa persen yang batal?",
      isi: [
        `<p>Permintaan terakhir dari direktur: persentase pesanan batal di setiap channel. Kamu butuh dua hitungan yang berdampingan, semua pesanan dan yang batal saja. Lihat bedanya pada delapan pesanan kita, kalau syarat <code>status = 'cancelled'</code> ditulis di dua tempat yang berbeda:</p>`,
        { judul: "Di mana syarat batal ditulis?",
          banding: [
            { nama: "Di WHERE", sql: "select channel,\n       count(*) as total,\n       count(*) as batal\nfrom app.orders\nwhere order_id between 104487 and 104494\n  and status = 'cancelled'\ngroup by channel\norder by channel;",
              t: "<p>WHERE membuang baris untuk seluruh query. Yang tersisa hanya pesanan 104492, jadi totalnya ikut menyusut menjadi 1. Android terlihat 100% batal, dan dua channel lain hilang dari laporan.</p>" },
            { nama: "Di FILTER", sql: "select channel,\n       count(*) as total,\n       count(*) filter (where status = 'cancelled') as batal\nfrom app.orders\nwhere order_id between 104487 and 104494\ngroup by channel\norder by channel;",
              t: "<p><code>FILTER (WHERE …)</code> hanya berlaku untuk fungsi agregasi di depannya. Kolom <code>total</code> tetap menghitung semuanya: android punya 3 pesanan, 1 di antaranya batal.</p>" },
          ] },
        `<p>Tinggal dibagi. Hasil COUNT adalah bilangan bulat, jadi ingat jebakan pembagian di <a href="#sql-03">bab 3</a> dan kalikan dengan <code>100.0</code>, bukan <code>100</code>. Bentuk umumnya <code>fungsi(…) FILTER (WHERE syarat)</code>. Ini untuk semua pesanan:</p>`,
        { sql: "select channel,\n       count(*) as total_pesanan,\n       count(*) filter (where status = 'cancelled') as dibatalkan,\n       round(100.0 * count(*) filter (where status = 'cancelled') / count(*), 1) as persen_batal\nfrom app.orders\ngroup by channel\norder by channel;",
          note: "Sekitar 6 dari setiap 100 pesanan batal, dan ketiga channel hampir sama. Tidak ada channel yang menonjol." },
        `<p>SQL Server tidak punya FILTER. Di sana orang menulis <code>sum(case when status = 'cancelled' then 1 else 0 end)</code>. Setiap baris yang batal bernilai 1, sisanya 0, lalu dijumlahkan. Cara itu juga jalan di PostgreSQL, jadi berguna kalau query-mu harus dipakai di dua database.</p>`,
      ],
      cek: {
        q: "Kamu menghitung <code>sum(amount) filter (where status = 'refunded')</code> untuk setiap cara bayar. Di baris <code>cod</code>, hasilnya NULL. Apa artinya?",
        opsi: [
          { t: "Tidak ada pembayaran cod yang uangnya dikembalikan", benar: true, kenapa: "SUM tidak punya baris untuk dijumlahkan, jadi hasilnya NULL. Kalau laporannya butuh angka 0, bungkus dengan <code>coalesce(…, 0)</code>." },
          { t: "Ada data cod yang rusak atau hilang", kenapa: "NULL di sini hasil hitungan dari nol baris, bukan isi tabel. Kamu bisa memastikannya dengan <code>count(*) filter (where status = 'refunded')</code>, yang menjawab 0." },
          { t: "FILTER tidak bisa dipakai dengan SUM", kenapa: "FILTER bisa dipakai dengan semua fungsi agregasi di bab ini. Kalau tidak bisa, query-nya akan gagal dengan error, bukan menghasilkan NULL." },
        ],
      },
    },
  ],
  perintah: [
    { kelompok: "Fungsi agregasi", bentuk: "count(*)", arti: "Jumlah baris, apa pun isinya." },
    { bentuk: "count(kolom)", arti: "Jumlah baris yang kolomnya tidak NULL." },
    { bentuk: "count(distinct kolom)", arti: "Jumlah nilai berbeda, NULL tidak dihitung." },
    { bentuk: "sum(ekspresi), avg(ekspresi)", arti: "Total dan rata-rata. NULL dilewati; dari nol baris hasilnya NULL." },
    { bentuk: "coalesce(sum(kolom), 0)", arti: "Angka 0 kalau tidak ada baris." },
    { bentuk: "min(kolom), max(kolom)", arti: "Nilai terkecil dan terbesar. Bisa untuk angka, tanggal, dan teks." },
    { bentuk: "bool_or(syarat), bool_and(syarat)", arti: "Ada satu yang memenuhi, atau semua memenuhi. NULL dilewati." },
    { bentuk: "sum(nilai * bobot) / sum(bobot)", arti: "Rata-rata tertimbang." },
    { kelompok: "Mengelompokkan dan menyaring", bentuk: "select kolom, count(*)\nfrom tabel\ngroup by kolom", arti: "Satu baris per kelompok. Kolom lain di SELECT harus diringkas." },
    { bentuk: "group by kolom1, kolom2", arti: "Satu baris per pasangan nilai yang ada." },
    { bentuk: "group by ekspresi", arti: "Misalnya case, date_trunc, atau extract." },
    { bentuk: "group by 1\norder by 2 desc", arti: "Nomor kolom di SELECT. Berubah diam-diam kalau urutan kolom diubah." },
    { bentuk: "having count(*) >= n", arti: "Menyaring kelompok sesudah dihitung. Syarat per baris tetap di WHERE." },
    { bentuk: "count(*) filter (where syarat)\nsum(kolom) filter (where syarat)", arti: "Syarat hanya untuk satu fungsi agregasi." },
    { kelompok: "SQL Server (T-SQL)", bentuk: "sum(case when syarat then 1 else 0 end)", arti: "Pengganti FILTER.", lain: true },
    { bentuk: "count_big(*)", arti: "COUNT yang hasilnya bigint.", lain: true },
    { bentuk: "avg(qty * 1.0)", arti: "Supaya AVG kolom int tidak terpotong.", lain: true },
  ],
  tsql: [
    { pg: "count(*), count(kolom), count(distinct kolom)", tsql: "count(*), count(kolom), count(distinct kolom)", note: "Perilakunya sama: COUNT(kolom) dan COUNT(DISTINCT) tidak menghitung NULL. Bedanya ada di tipe hasil: di PostgreSQL COUNT menghasilkan bigint, di SQL Server COUNT menghasilkan int (batasnya 2.147.483.647)." },
    { pg: "count(*)", tsql: "count_big(*)", note: "COUNT_BIG bekerja seperti COUNT, tetapi hasilnya bigint. Pakai untuk tabel yang barisnya bisa melewati batas int; di SQL Server, COUNT yang melewati batas itu gagal dengan error 8115 (<i>arithmetic overflow</i>: hasil melewati batas tipe angka)." },
    { pg: "avg(qty) = 1.4460… (numeric)", tsql: "avg(qty) = 1 (int)", note: "Di SQL Server, AVG dari kolom int menghasilkan int, jadi hasilnya bilangan bulat tanpa angka di belakang koma. Ubah tipenya dulu: avg(cast(qty as decimal(10,2))) atau avg(qty * 1.0)." },
    { pg: "sum(qty) bertipe bigint", tsql: "sum(qty) bertipe int", note: "PostgreSQL menaikkan SUM integer menjadi bigint. SQL Server mempertahankan int; pakai sum(cast(qty as bigint)) kalau totalnya bisa melewati 2.147.483.647." },
    { pg: "count(*) filter (where status = 'cancelled')", tsql: "sum(case when status = 'cancelled' then 1 else 0 end), atau count(case when status = 'cancelled' then 1 end)", note: "Dokumentasi fungsi agregasi SQL Server tidak memuat FILTER. Bentuk COUNT(CASE …) bekerja karena CASE tanpa ELSE menghasilkan NULL, dan COUNT melewati NULL." },
    { pg: "sum(amount) filter (where status = 'success')", tsql: "sum(case when status = 'success' then amount end)", note: "Sama seperti FILTER: baris yang tidak memenuhi syarat menjadi NULL dan dilewati SUM." },
    { pg: "group by bulan (alias dari SELECT)", tsql: "group by ekspresi lengkapnya", note: "PostgreSQL membolehkan alias SELECT di GROUP BY; SQL Server tidak. Menulis ekspresi lengkap di GROUP BY berlaku di keduanya." },
    { pg: "group by 1, 2 dan order by 1, 2 (nomor posisi kolom)", tsql: "group by ekspresi lengkapnya; order by 1, 2 boleh", note: "Dokumentasi GROUP BY SQL Server hanya menyebut kolom atau perhitungan dari kolom sebagai isi GROUP BY; nomor posisi kolom tidak disebut. Jadi di SQL Server tulis ekspresi lengkap di GROUP BY. ORDER BY menerima nomor posisi kolom, tetapi dokumentasinya menyarankan untuk menghindarinya karena sulit dibaca dan hasilnya bisa salah kalau urutan kolom di SELECT berubah." },
    { pg: "ERROR 42803: column … must appear in the GROUP BY clause …", tsql: "Msg 8120: Column … is invalid in the select list because it is not contained in either an aggregate function or the GROUP BY clause.", note: "Aturannya sama: kolom di SELECT harus ada di GROUP BY atau di dalam fungsi agregasi." },
    { pg: "group by voucher_code (NULL jadi satu kelompok)", tsql: "group by voucher_code", note: "Sama: SQL Server juga mengumpulkan semua NULL menjadi satu kelompok. WHERE dan HAVING juga bekerja sama." },
    { pg: "bool_or(syarat), bool_and(syarat)", tsql: "max(case when syarat then 1 else 0 end), min(case when syarat then 1 else 0 end)", note: "Meniru ada satu dan semua dengan angka 1 dan 0." },
  ],
  summary: [
    "Agregasi meringkas banyak baris menjadi satu nilai dengan <code>COUNT</code>, <code>SUM</code>, <code>AVG</code>, <code>MIN</code>, dan <code>MAX</code>.",
    "<code>COUNT(*)</code> menghitung baris; <code>COUNT(kolom)</code> menghitung nilai yang tidak NULL; <code>COUNT(DISTINCT kolom)</code> menghitung nilai berbeda.",
    "Fungsi agregasi melewati NULL. Dari nol baris, SUM/AVG/MIN/MAX menghasilkan NULL, sedangkan COUNT menghasilkan 0.",
    "<code>GROUP BY</code> menghasilkan satu baris per kelompok. Setiap kolom di SELECT harus ada di GROUP BY atau di dalam fungsi agregasi (kalau tidak, error 42803).",
    "Urutan proses: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT. WHERE menyaring baris; HAVING menyaring kelompok.",
    "<code>FILTER (WHERE …)</code> membatasi satu fungsi agregasi saja. Di SQL Server, pakai <code>SUM(CASE …)</code> atau <code>COUNT(CASE …)</code>.",
    "Selalu tentukan grain: satu baris hasil mewakili apa. app.payments berisi transaksi, bukan pesanan: 227 pesanan dilunasi dalam dua transaksi.",
    "Rata-rata tertimbang membagi total nilai dengan total bobot. Jangan merata-ratakan rata-rata.",
    "<code>BOOL_OR</code> menjawab \"apakah ada\", <code>BOOL_AND</code> menjawab \"apakah semua\".",
  ],
  drills,
};
