// Bab 14 SQL: ujian campuran gaya wawancara. Tidak ada perintah baru; semua soal memakai perintah dari bab 1–13.
import { drills } from "./soal/sql-14.js";

export default {
  id: "sql-14",
  part: "sql",
  title: "Ujian SQL gaya wawancara",
  topik: "Latihan tes teknis: membaca soal, menulis bertahap, dan mengecek hasil",
  lead: "Kamu mendapat undangan tes SQL dari perusahaan yang kamu lamar. Di bab ini kamu berlatih cara menghadapinya lewat satu soal contoh, lalu mengerjakan 34 soal dengan waktu 150 menit.",
  minutes: 180,
  exam: { minutes: 150 },
  goals: [
    "Mengerjakan 34 soal SQL campuran dalam batas waktu, seperti tes teknis di wawancara kerja.",
    "Menjawab soal dengan urutan yang rapi: memastikan definisi dan grain, menulis bertahap dengan CTE, lalu mengecek hasil.",
    "Mengenali pola soal wawancara dan memilih alat yang tepat untuk setiap pola.",
    "Menghindari kesalahan umum yang membuat angka salah tanpa pesan error.",
  ],
  terms: [],
  introduces: [],
  perintah: [],
  sections: [
    {
      title: "Undangan tes SQL sudah masuk. Lima menit pertama diisi apa?",
      isi: [
        `<p>Perekrut mengirim tautan: tes SQL untuk posisi data engineer atau data analyst (insinyur data atau analis data). Soalnya pertanyaan bisnis yang harus kamu ubah sendiri menjadi query. Bab ini latihannya. Ada 34 soal dari bahan bab-bab SQL sebelumnya, tanpa perintah baru. Tes sungguhan sering lebih pendek; kerjakan dua kali duduk kalau perlu, tetapi biarkan jamnya jalan.</p>
<h3>Aturan mainnya</h3>
<ul><li><b>Waktu 150 menit.</b> Buka halaman <i>Mulai ujian</i> lalu tekan tombol Mulai. Penghitung waktu tetap berjalan walaupun halaman ditutup, karena waktu mulainya disimpan di browser ini. Tombol "Ulang dari awal" mengembalikan jam ke 150 menit.</li>
<li><b>Petunjuk dan solusi terkunci.</b> Keduanya baru bisa dibuka setelah kamu menekan tombol Cek dua kali di soal itu. Soal uraian, yang dijawab dengan kalimat, tidak punya tombol cek, jadi petunjuknya terbuka.</li>
<li><b>Tanpa membuka bab lain.</b> Kamus data boleh dibuka, karena tanpa daftar tabel dan kolom kamu tidak bisa menulis query apa pun.</li>
<li><b>Ikuti definisi di soal.</b> Perhatikan apakah pesanan <code>cancelled</code> (dibatalkan) ikut dihitung, tanggal mana yang dipakai, dan bagaimana nilai seri diputuskan. Kalau soal tidak menyebut urutan baris, urutanmu tidak dinilai. Nama kolom juga tidak dinilai, kecuali disebut.</li>
<li><b>"Hari ini" = 31 Oktober 2025</b>, tanggal terakhir data TokoKita.</li></ul>
<h3>Lima menit pertama</h3>
<p>Rata-rata kamu punya sekitar 4 menit per soal, tetapi soalnya tidak sama berat. Saran urutannya:</p>
<ol class="alur"><li>Baca sekilas <small>semua judul pertanyaan</small></li><li>Tandai <small>yang polanya kamu kenal</small></li><li>Kerjakan <small>yang sudah ditandai</small></li><li>Kembali <small>ke yang sulit</small></li></ol>
<p>Kalau satu soal sudah makan 10 menit dan belum ada jalan, tinggalkan dan pindah. Kalau waktu habis sebelum semua selesai, catat soal yang belum. Itu daftar pola yang perlu kamu ulang.</p>`,
      ],
    },
    {
      title: "Satu soal contoh, dikerjakan bersama",
      isi: [
        `<p>Sebelum jam dinyalakan, coba satu soal pemanasan. Bunyinya seperti di tes sungguhan:</p>
<blockquote class="tiket" lang="en"><b>Interviewer, live coding</b><p>For each channel, show the number of orders, the total item value, and the total shipping fees for orders 104487 to 104494. Leave out cancelled orders.</p></blockquote>
<p>Jangan langsung mengetik. Cari dulu kata yang menentukan:</p>
<ul><li><i>For each channel</i>: satu baris per channel. Arti satu baris disebut <b>grain</b>, dan ini langsung memberi tahu isi GROUP BY.</li>
<li><i>Total item value</i>: jumlah × harga satuan − potongan, dari baris barang.</li>
<li><i>Shipping fees</i>: ongkos kirim, tersimpan satu kali per pesanan.</li>
<li><i>Leave out cancelled</i>: buang yang batal. Bagaimana dengan yang diretur? Soal tidak menyebutnya, jadi tanyakan. Anggap jawabannya "ikut dihitung".</li></ul>
<p>Di wawancara, pertanyaan balik seperti itu dinilai baik. Lalu sebutkan grain sumbernya: <code>app.orders</code> satu baris per pesanan, <code>app.order_items</code> satu baris per barang. Keduanya berbeda, jadi barang harus diringkas dulu. Sekarang tulis bertahap dengan CTE:</p>`,
        { judul: "Tiga langkah menuju jawaban", langkah: [
          { t: "<p>Ambil pesanannya dulu. Tujuh baris: 104492 batal.</p>", sql: "select order_id, channel, shipping_fee\nfrom app.orders\nwhere order_id between 104487 and 104494\n  and status <> 'cancelled'\norder by order_id;" },
          { t: "<p>Ringkas barang menjadi satu baris per pesanan.</p>", sql: "select order_id, sum(qty * unit_price - discount) as nilai_barang\nfrom app.order_items\nwhere order_id between 104487 and 104494\ngroup by order_id\norder by order_id;" },
          { t: "<p>Gabungkan kedua langkah sebagai CTE, lalu kelompokkan per channel. Android 2 pesanan, ios 1, web 4.</p>", sql: "with pesanan as (\n  select order_id, channel, shipping_fee\n  from app.orders\n  where order_id between 104487 and 104494\n    and status <> 'cancelled'\n),\nbarang as (\n  select order_id, sum(qty * unit_price - discount) as nilai_barang\n  from app.order_items\n  group by order_id\n)\nselect p.channel,\n       count(*) as jumlah_pesanan,\n       sum(b.nilai_barang) as nilai_barang,\n       sum(p.shipping_fee) as ongkir\nfrom pesanan as p\njoin barang as b on b.order_id = p.order_id\ngroup by p.channel\norder by p.channel;" },
        ] },
        `<p>Satu CTE untuk satu langkah, dengan nama yang menjelaskan isinya (<code>per_pesanan</code>, <code>bulan_aktif</code>, <code>berurut</code>), dan setiap langkah dijalankan sebelum menulis berikutnya. Query seperti ini juga mudah diceritakan dengan suara keras, yang sering diminta pewawancara.</p>`,
      ],
    },
    {
      title: "Query-nya jalan. Apakah angkanya benar?",
      isi: [
        `<p>Rekanmu menulis soal yang sama lebih pendek: JOIN langsung, tanpa CTE. Tidak ada error. Bandingkan hasilnya dengan punyamu:</p>`,
        { judul: "Dua query untuk soal yang sama", banding: [
          { nama: "Ringkas dulu", sql: "with barang as (\n  select order_id, sum(qty * unit_price - discount) as nilai_barang\n  from app.order_items\n  group by order_id\n)\nselect o.channel, count(*) as jumlah_pesanan,\n       sum(b.nilai_barang) as nilai_barang,\n       sum(o.shipping_fee) as ongkir\nfrom app.orders as o\njoin barang as b on b.order_id = o.order_id\nwhere o.order_id between 104487 and 104494\n  and o.status <> 'cancelled'\ngroup by o.channel\norder by o.channel;", t: "<p>Web: 4 pesanan, ongkir 48.000.</p>" },
          { nama: "JOIN langsung", sql: "select o.channel, count(*) as jumlah_pesanan,\n       sum(i.qty * i.unit_price - i.discount) as nilai_barang,\n       sum(o.shipping_fee) as ongkir\nfrom app.orders as o\njoin app.order_items as i on i.order_id = o.order_id\nwhere o.order_id between 104487 and 104494\n  and o.status <> 'cancelled'\ngroup by o.channel\norder by o.channel;", t: "<p>Web terbaca 8 pesanan, ongkir 96.000. Nilai barangnya tetap benar, sehingga kesalahannya gampang lolos.</p>" },
        ] },
        `<p>Sebelum bilang "selesai", cek empat hal:</p>
<ul><li><b>Jumlah baris.</b> "Satu baris per channel" paling banyak 3 baris. "Satu baris per pelanggan" tidak boleh melebihi jumlah pelanggan. Bandingkan <code>count(*)</code> dengan <code>count(distinct kunci)</code>.</li>
<li><b>NULL.</b> Syarat <code>&lt;&gt;</code>, <code>NOT IN</code>, dan hitungan dengan NULL bisa membuang baris diam-diam. <code>count(*) - count(kolom)</code> memperlihatkan berapa yang kosong.</li>
<li><b>Duplikat.</b> Bandingkan total dari tabel asal dengan total di hasil akhir, seperti ongkir tadi.</li>
<li><b>Kasus tepi</b>, yaitu kasus di batas aturan: pelanggan yang belum pernah memesan, bulan tanpa transaksi, pembagi 0, seri di posisi ke-N, pesanan pertama yang tidak punya pesanan sebelumnya (LAG bernilai NULL), dan bulan yang belum terjadi di data.</li></ul>
<p>Cek paling dasar adalah cek grain. Tabel <code>app.order_items</code> berisi 28.495 baris untuk 12.007 pesanan, jadi grain-nya bukan pesanan:</p>`,
        { sql: "select count(*) as jumlah_baris,\n       count(distinct order_id) as jumlah_pesanan\nfrom app.order_items;", note: "Kalau dua angka ini sama, satu baris berarti satu pesanan. Di sini tidak: satu pesanan punya 1 sampai 5 baris barang." },
        `<p>Cek yang sama berlaku sebelum menumpuk dua sumber:</p>`,
        { sql: "select order_id, count(*) as jumlah_versi\nfrom (\n  select order_id from app.orders\n  union all\n  select order_id from raw.orders_batch2\n) as gabung\ngroup by order_id\nhaving count(*) > 1\norder by order_id;", note: "Ada 75 pesanan yang muncul di kedua sumber, masing-masing dua versi. Sebelum dipakai, gabungan ini harus dibuat satu baris per pesanan. Soal nomor 13 memintamu melakukannya." },
        `<p>Kalau tidak sempat menjalankannya, ucapkan saja: "saya akan cek apakah jumlah barisnya sama dengan jumlah pelanggan". Itu menunjukkan kebiasaan kerja yang dicari.</p>`,
      ],
    },
    {
      title: "Soalnya berbunyi begini, pakai pola apa?",
      isi: [
        `<p>Di tes, kamu jarang diberi tahu harus memakai apa. Kata-kata di soal yang memberi petunjuk. Contoh: "pesanan mana yang <i>belum pernah</i> dikirim?" Frasa "belum pernah" menunjuk ke anti-join, mencari baris yang tidak punya pasangan:</p>`,
        { sql: "select o.order_id, o.status\nfrom app.orders as o\nwhere o.order_id between 104487 and 104494\n  and not exists (\n    select 1 from app.shipments as s\n    where s.order_id = o.order_id\n  );", note: "Hanya 104492, yang batal." },
        `<p>"Pesanan dengan ongkir terbesar <i>di setiap</i> channel" menunjuk ke nomor urut per kelompok. Hitung dulu di CTE, lalu saring di query luar, karena window function tidak boleh ditulis di WHERE:</p>`,
        { sql: "with berurut as (\n  select channel, order_id, shipping_fee,\n         row_number() over (partition by channel order by shipping_fee desc, order_id) as urutan\n  from app.orders\n  where order_id between 104487 and 104494\n)\nselect channel, order_id, shipping_fee\nfrom berurut\nwhere urutan = 1\norder by channel;", note: "Satu baris per channel. order_id menjadi penentu kalau ongkirnya seri." },
        `<p>Tabel pengingat. Setiap pola sudah dibahas di bab yang disebut.</p>
<div class="tw"><table class="t"><tr><th>Pola</th><th>Dipakai kalau pertanyaannya …</th><th>Alat utama</th></tr>
<tr><td>Filter dan NULL (<a href="#sql-02">bab 2</a>, <a href="#sql-03">bab 3</a>)</td><td>"selain X", "yang tidak punya …"</td><td><code>IS NULL</code>, <code>COALESCE</code></td></tr>
<tr><td>Agregasi dan HAVING (<a href="#sql-05">bab 5</a>)</td><td>"kelompok yang jumlahnya minimal …"</td><td><code>GROUP BY</code>, <code>HAVING</code>, <code>FILTER</code></td></tr>
<tr><td>Anti-join (<a href="#sql-06">bab 6</a>, <a href="#sql-07">bab 9</a>)</td><td>"yang belum pernah …"</td><td><code>NOT EXISTS</code> atau <code>LEFT JOIN … IS NULL</code></td></tr>
<tr><td>Ringkas dulu, baru JOIN (<a href="#sql-06">bab 6</a>, <a href="#sql-07">bab 9</a>, <a href="#sql-08">bab 10</a>)</td><td>dua tabel "banyak" untuk satu kunci, misalnya barang dan pembayaran</td><td>CTE per tabel, lalu JOIN</td></tr>
<tr><td>"Setiap" atau "semua" (<a href="#sql-07">bab 9</a>)</td><td>"pesanan yang semua barisnya …"</td><td><code>NOT EXISTS</code> baris yang melanggar</td></tr>
<tr><td>Top-N per kelompok (<a href="#sql-09">bab 11</a>)</td><td>"3 teratas di setiap …"</td><td><code>ROW_NUMBER</code> / <code>RANK</code>, saring di query luar</td></tr>
<tr><td>Nilai tertinggi ke-N (<a href="#sql-09">bab 11</a>)</td><td>"tertinggi kedua"</td><td><code>DENSE_RANK</code></td></tr>
<tr><td>Baris terbaru per kunci (<a href="#sql-09">bab 11</a>)</td><td>"versi terakhir", "harga yang berlaku pada tanggal …"</td><td><code>ROW_NUMBER … ORDER BY … DESC</code> = 1</td></tr>
<tr><td>Total berjalan dan jeda (<a href="#sql-09">bab 11</a>, <a href="#sql-10">bab 12</a>)</td><td>"kumulatif", "sejak pesanan sebelumnya"</td><td><code>SUM … OVER</code>, <code>LAG</code></td></tr>
<tr><td>Gaps &amp; islands, sesi (<a href="#sql-10">bab 12</a>)</td><td>"berturut-turut", "kunjungan"</td><td>tanggal − <code>ROW_NUMBER</code>; tanda sesi baru + total berjalan</td></tr>
<tr><td>Analisis waktu (<a href="#sql-11">bab 13</a>)</td><td>"dibanding bulan lalu", "berapa yang kembali"</td><td>kalender, <code>LAG</code>, kohort</td></tr>
<tr><td>Deduplikasi (<a href="#sql-09">bab 11</a>, <a href="#sql-20">bab 14</a>)</td><td>"ambil satu versi per kunci"</td><td><code>ROW_NUMBER</code> = 1</td></tr>
<tr><td>Hitungan per dua pengelompok, persentase (<a href="#sql-05">bab 5</a>)</td><td>"per channel dan status", "berapa persen yang …"</td><td><code>GROUP BY</code> dua kolom, <code>FILTER</code>, kali <code>100.0</code></td></tr>
<tr><td>Bentuk teks (<a href="#sql-04">bab 4</a>)</td><td>"label", "isi nol di depan"</td><td><code>LPAD</code>, <code>||</code>, <code>::text</code></td></tr>
<tr><td>Hierarki dan deret tanggal (<a href="#sql-08">bab 10</a>)</td><td>"semua turunan", "termasuk hari yang kosong"</td><td><code>WITH RECURSIVE</code>, <code>generate_series</code> + <code>LEFT JOIN</code></td></tr>
<tr><td>Bagian dari total, rata-rata bergerak (<a href="#sql-09">bab 11</a>, <a href="#sql-10">bab 12</a>)</td><td>"berapa persen dari seluruhnya", "rata-rata 7 hari"</td><td><code>SUM … OVER ()</code>, <code>ROWS BETWEEN</code></td></tr>
<tr><td>Aturan di tabel (<a href="#sql-12">bab membuat tabel</a>)</td><td>"tidak boleh kosong", "harus ada di tabel lain"</td><td><code>NOT NULL</code>, <code>CHECK</code>, <code>REFERENCES</code></td></tr>
<tr><td>Laporan lambat atau basi (<a href="#sql-13">bab view dan index</a>)</td><td>"kenapa lambat", "angkanya masih kemarin"</td><td>syarat yang bisa memakai index, <code>EXPLAIN</code>, <code>REFRESH</code></td></tr>
<tr><td>Transaksi (<a href="#sql-20">bab 14</a>)</td><td>"keduanya atau tidak sama sekali"</td><td><code>BEGIN</code>, <code>SAVEPOINT</code>, <code>COMMIT</code>, <code>ROLLBACK</code></td></tr>
<tr><td>Operasi himpunan (<a href="#sql-07">bab 9</a>)</td><td>"yang ada di A tapi tidak di B"</td><td><code>EXCEPT</code>, <code>UNION ALL</code></td></tr>
<tr><td>Muat ulang yang aman (<a href="#sql-20">bab 14</a>)</td><td>"jalankan ulang tanpa baris dobel"</td><td><code>ON CONFLICT</code>, <code>MERGE</code></td></tr></table></div>
<p><b>Deduplikasi</b> berarti membuang baris dobel sehingga setiap kunci hanya punya satu baris.</p>`,
      ],
    },
    {
      title: "Delapan pesanan hilang, dan tidak ada error",
      isi: [
        `<p>Kamu diminta menghitung pesanan sampai 21 September 2024. Syarat <code>order_ts &lt;= '2024-09-21'</code> terlihat benar:</p>`,
        { judul: "Batas tanggal", banding: [
          { nama: "Sampai <= tanggal", sql: "select count(*) as jumlah\nfrom app.orders\nwhere order_id between 104487 and 104494\n  and order_ts <= '2024-09-21';", t: "<p>0. <code>'2024-09-21'</code> berarti jam 00:00 di awal hari itu, sedangkan semua pesanan dibuat sesudahnya.</p>" },
          { nama: "Sebelum hari berikutnya", sql: "select count(*) as jumlah\nfrom app.orders\nwhere order_id between 104487 and 104494\n  and order_ts < '2024-09-22';", t: "<p>8. Rentang setengah terbuka: batas bawah ikut, batas atas tidak.</p>" },
        ] },
        `<p>Kesalahan yang paling berbahaya adalah yang seperti ini, karena angkanya terlihat meyakinkan. Daftar di bawah pernah muncul di bab-bab sebelumnya, dan sebagian sengaja dipasang di soal ujian:</p>
<ol><li><b><code>kolom &lt;&gt; 'X'</code> membuang NULL.</b> Pesanan tanpa voucher tidak lolos <code>voucher_code &lt;&gt; 'GRATISONGKIR'</code>, karena perbandingan dengan NULL hasilnya tidak diketahui.</li>
<li><b><code>NOT IN</code> dengan subquery berisi NULL</b> menghasilkan kosong. Pakai <code>NOT EXISTS</code>.</li>
<li><b>Syarat tabel kanan LEFT JOIN ditulis di WHERE.</b> Baris tanpa pasangan terbuang, sehingga hasilnya sama seperti JOIN biasa.</li>
<li><b><code>count(*)</code> setelah LEFT JOIN</b> menghitung baris tanpa pasangan sebagai 1. Hitung kolom tabel kanan, misalnya <code>count(o.order_id)</code>.</li>
<li><b>Baris berlipat.</b> Dua tabel "banyak" digabung langsung lalu dijumlahkan, totalnya berlipat.</li>
<li><b>Menyaring sebelum window function.</b> WHERE dikerjakan sebelum LAG dan ROW_NUMBER. Kalau Oktober disaring lebih dulu, LAG tidak melihat pesanan September. Saring di query luar.</li>
<li><b>Salah fungsi peringkat.</b> <code>RANK</code> melompati angka 2 kalau dua baris seri di posisi 1, jadi "tertinggi kedua" memakai <code>DENSE_RANK</code>. <code>ROW_NUMBER</code> tanpa penentu seri memilih tanpa aturan.</li>
<li><b>Pembagian bilangan bulat</b> membuang angka di belakang koma. Kalikan dengan <code>100.0</code> lebih dulu.</li>
<li><b>Rentang tanggal tertutup.</b> <code>order_ts &lt;= '2025-10-31'</code> membuang pesanan 31 Oktober sesudah jam 00:00. Pakai <code>&lt; '2025-11-01'</code>.</li>
<li><b><code>LAST_VALUE</code> dengan frame bawaan</b> mengembalikan nilai baris sekarang, bukan yang terakhir.</li>
<li><b><code>NATURAL JOIN</code></b> mencocokkan semua kolom bernama sama, termasuk yang tidak kamu maksud.</li>
<li><b><code>count(*)</code> pada kalender yang di-LEFT JOIN</b> memberi 1 untuk hari kosong. Hitung kolom tabel kanan.</li>
<li><b>Alias SELECT di HAVING atau WHERE</b> ditolak, karena alias baru dibuat sesudah keduanya dikerjakan. Yang ini memunculkan error.</li></ol>
<p>Ujian ini hanya memakai materi Bagian 1. Topik SQL berikut belum masuk, karena baru dibahas di Bagian 2: <a href="#sql-15">subtotal, pivot, dan statistik</a>, <a href="#sql-16">query untuk setiap baris dan pola teks</a>, <a href="#sql-17">kode yang disimpan di database</a>, <a href="#sql-18">lock dan tingkat isolasi transaksi</a>, serta <a href="#sql-19">partisi dan mencari sebab query lambat</a>.</p>`,
      ],
    },
  ],
  tsql: [
    { pg: "select … order by x limit 10", tsql: "select top (10) … order by x", note: "Tanpa ORDER BY, TOP mengembalikan baris dalam urutan yang tidak tentu. Dokumentasi menyarankan tanda kurung di TOP selalu ditulis. TOP (10) WITH TIES ikut mengambil baris yang seri dengan baris ke-10, dan hanya boleh dipakai bersama ORDER BY." },
    { pg: "order by x limit 10 offset 20", tsql: "order by x offset 20 rows fetch next 10 rows only", note: "OFFSET … FETCH adalah bagian dari ORDER BY, jadi ORDER BY wajib ada. Tersedia sejak SQL Server 2012. TOP dan OFFSET … FETCH tidak boleh dipakai bersama di query yang sama." },
    { pg: "coalesce(a, b)", tsql: "coalesce(a, b), atau isnull(a, b)", note: "ISNULL hanya menerima dua nilai, dan hasilnya bertipe sama dengan nilai pertama, sehingga nilai pengganti yang lebih panjang bisa terpotong. COALESCE menerima banyak nilai dan memakai tipe dengan urutan prioritas tertinggi." },
    { pg: "a || b", tsql: "a + b, concat(a, b), atau a || b (mulai SQL Server 2025)", note: "|| selalu menghasilkan NULL kalau salah satu bagiannya NULL. Hasil + dengan NULL bergantung pada pengaturan sesi CONCAT_NULL_YIELDS_NULL. CONCAT mengubah NULL menjadi teks kosong, sama seperti di PostgreSQL." },
    { pg: "order_ts + interval '7 days'", tsql: "dateadd(day, 7, order_ts)", note: "Di SQL Server, tipe hasil DATEADD sama dengan tipe masukannya; di PostgreSQL, date ditambah interval menghasilkan timestamp. Kalau tanggal aslinya tidak ada di bulan tujuan, keduanya memakai tanggal terakhir bulan itu: 31 Agustus + 1 bulan = 30 September." },
    { pg: "tanggal_b - tanggal_a", tsql: "datediff(day, tanggal_a, tanggal_b)", note: "DATEDIFF menghitung berapa batas satuan yang dilewati, bukan lama sebenarnya: datediff(year, '2005-12-31 23:59:59.9999999', '2006-01-01 00:00:00') hasilnya 1. Hasilnya bertipe int." },
    { pg: "date_trunc('month', order_ts)", tsql: "datetrunc(month, order_ts)", note: "DATETRUNC baru ada sejak SQL Server 2022. Hasilnya bertipe sama dengan masukannya." },
    { pg: "current_date", tsql: "current_date (mulai SQL Server 2025), atau cast(getdate() as date)", note: "Dokumentasi SQL Server menyebut CURRENT_DATE sama dengan CAST(GETDATE() AS DATE). Di latihan kursus ini, \"hari ini\" tetap ditulis sebagai tanggal pasti." },
    { pg: "7 / 2 = 3", tsql: "7 / 2 = 3", note: "Sama: bilangan bulat dibagi bilangan bulat membuang angka di belakang koma." },
    { pg: "count(*) filter (where status = 'cancelled')", tsql: "count(case when status = 'cancelled' then 1 end)", note: "Tata bahasa COUNT di dokumentasi SQL Server tidak memuat FILTER. Di SQL Server, COUNT menghasilkan int; COUNT_BIG menghasilkan bigint." },
    { pg: "row_number() over (partition by k order by t)", tsql: "row_number() over (partition by k order by t)", note: "Sama. Di SQL Server, ORDER BY di dalam OVER wajib untuk ROW_NUMBER, dan ROWS/RANGE tidak boleh dipakai." },
    { pg: "where is_active (boolean)", tsql: "where is_active = 1 (bit)", note: "Padanan boolean adalah bit: 1, 0, atau NULL. Teks 'TRUE' dan 'FALSE' bisa diubah menjadi 1 dan 0. SUM, AVG, MIN, dan MAX tidak langsung menerima bit; COUNT menerima." },
    { pg: "ilike '%kabel%'", tsql: "like '%kabel%'", note: "Dokumentasi LIKE di SQL Server menyebut perbandingan LIKE dipengaruhi collation, yaitu aturan perbandingan teks milik kolom atau database. Collation itulah yang menentukan huruf besar dan kecil dianggap sama atau tidak." },
    { pg: "a except b, a intersect b", tsql: "a except b, a intersect b", note: "Sama: hasilnya baris berbeda (tanpa dobel), dan dua NULL dianggap sama saat membandingkan baris." },
    { pg: "generate_series(1, 10)", tsql: "select value from generate_series(1, 10)", note: "Ada sejak SQL Server 2022, butuh tingkat kompatibilitas (compatibility level) database minimal 160, hanya menerima angka, dan kolom hasilnya bernama value." },
    { pg: "insert … on conflict (k) do update set …", tsql: "merge … when matched then update … when not matched then insert …;", note: "Untuk upsert, SQL Server memakai MERGE (<a href=\"#sql-20\">bab 14</a>). MERGE wajib diakhiri titik koma; tanpa itu muncul error 10713." },
  ],
  summary: [
    "Sebelum menulis query, pastikan definisi angka dan grain hasil yang diminta. Bertanya balik di wawancara itu nilai tambah.",
    "Tulis bertahap dengan CTE, satu langkah satu nama, dan jalankan setiap langkah.",
    "Cek jumlah baris, NULL, duplikat, dan kasus tepi sebelum menyebut hasilnya benar.",
    "Pola yang dilatih di bab ini: anti-join, ringkas dulu baru JOIN, top-N per kelompok, nilai tertinggi ke-N, baris terbaru per kunci, total berjalan, LAG, gaps &amp; islands, MoM, kohort, dan deduplikasi.",
    "Kesalahan paling berbahaya adalah yang tidak memunculkan error: <code>&lt;&gt;</code> dengan NULL, syarat di WHERE pada LEFT JOIN, baris berlipat, dan menyaring sebelum window function.",
  ],
  drills,
};
