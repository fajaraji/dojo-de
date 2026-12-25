// Bab 14 SQL: ujian campuran gaya wawancara. Tidak ada perintah baru; semua soal memakai perintah dari bab 1–13.
import { drills } from "./soal/sql-14.js";

export default {
  id: "sql-14",
  part: "sql",
  title: "Ujian SQL gaya wawancara",
  minutes: 120,
  exam: { minutes: 90 },
  goals: [
    "Mengerjakan 20 soal SQL campuran dalam batas waktu, seperti tes teknis di wawancara kerja.",
    "Menjawab soal dengan urutan yang rapi: memastikan definisi dan grain, menulis bertahap dengan CTE, lalu mengecek hasil.",
    "Mengenali pola yang paling sering ditanyakan dan memilih alat yang tepat untuk setiap pola.",
    "Menghindari kesalahan umum yang membuat angka salah tanpa pesan error.",
  ],
  terms: [],
  introduces: [],
  sections: [
    {
      title: "Cara memakai ujian ini",
      html: `<p>Bab ini tidak mengajarkan perintah baru. Isinya 20 soal campuran yang memakai semua yang sudah kamu pelajari di bab 1 sampai 13. Bentuk soalnya meniru tes teknis di wawancara kerja untuk posisi data engineer atau data analyst (insinyur data atau analis data): pertanyaan bisnis yang harus kamu ubah sendiri menjadi query.</p>
<p>Aturan mainnya:</p>
<ul><li><b>Waktu 90 menit.</b> Tekan tombol Mulai di bagian Latihan. Penghitung waktu tetap berjalan walaupun halaman ditutup, karena waktu mulainya disimpan di browser ini. Tombol "Ulang dari awal" mengembalikan jam ke 90 menit.</li>
<li><b>Petunjuk dan solusi terkunci.</b> Di bab ini tombol Petunjuk juga baru aktif setelah dua kali cek, sama seperti tombol Lihat solusi. Di wawancara sungguhan tidak ada petunjuk, jadi coba dulu sendiri.</li>
<li><b>Tanpa membuka bab lain.</b> Kamus data boleh dibuka, karena di wawancara biasanya kamu juga diberi daftar tabel dan kolom.</li>
<li><b>Baca definisinya.</b> Setiap soal menyebut apakah pesanan berstatus <code>cancelled</code> (dibatalkan) ikut dihitung, tanggal mana yang dipakai, dan bagaimana nilai seri diputuskan. Kalau soal tidak menyebut urutan baris, urutan hasilmu tidak dinilai. Nama kolom juga tidak dinilai, kecuali disebut.</li>
<li><b>"Hari ini" = 31 Oktober 2025</b>, tanggal terakhir data TokoKita.</li></ul>
<p>Kalau waktunya habis sebelum semua soal selesai, catat soal mana yang belum. Itu daftar pola yang perlu kamu ulang.</p>`,
    },
    {
      title: "Langkah menjawab soal SQL di wawancara",
      html: `<p>Pewawancara jarang hanya menilai apakah angkanya benar. Mereka juga melihat cara kamu berpikir. Biasakan empat langkah ini, termasuk saat mengerjakan ujian di bab ini.</p>
<ol><li><b>Bertanya balik soal definisi.</b> Kata seperti "penjualan", "pelanggan aktif", atau "bulan ini" punya banyak arti. Tanyakan: pesanan yang dibatalkan ikut atau tidak? Tanggal pesanan dibuat atau tanggal dibayar? Ongkos kirim ikut atau tidak? Kalau nilainya seri, mana yang dipilih? Di wawancara, pertanyaan seperti ini dinilai positif, bukan tanda kamu tidak tahu.</li>
<li><b>Sebutkan grain hasil yang diminta.</b> Grain adalah arti satu baris. "Satu baris per pelanggan per bulan" langsung memberi tahu isi GROUP BY dan cara mengecek hasilnya. Lalu sebutkan grain setiap tabel sumber. Kalau keduanya berbeda, kamu tahu di mana harus meringkas, dan di mana bahaya baris berlipat muncul.</li>
<li><b>Tulis bertahap dengan CTE.</b> Satu CTE untuk satu langkah, dengan nama yang menjelaskan isinya: <code>per_pesanan</code>, <code>bulan_aktif</code>, <code>berurut</code>. Jalankan setiap langkah sebelum menulis langkah berikutnya. Query yang tersusun rapi juga lebih mudah dijelaskan dengan suara keras, yang sering diminta pewawancara.</li>
<li><b>Cek hasilnya sebelum bilang "selesai".</b> Caranya ada di bagian berikutnya.</li></ol>
<p>Contoh di bawah adalah cek grain paling dasar: bandingkan jumlah baris dengan jumlah nilai kunci yang berbeda. Tabel <code>app.order_items</code> berisi 28.495 baris untuk 12.007 pesanan, jadi grain-nya bukan pesanan. Menjumlahkan kolom dari <code>app.orders</code> setelah JOIN ke tabel ini akan berlipat.</p>`,
      examples: [
        { sql: "select count(*) as jumlah_baris,\n       count(distinct order_id) as jumlah_pesanan\nfrom app.order_items;", note: "Kalau dua angka ini sama, satu baris = satu pesanan. Di sini tidak sama: satu pesanan punya 1 sampai 5 baris barang." },
        { sql: "select order_id, count(*) as jumlah_versi\nfrom (\n  select order_id from app.orders\n  union all\n  select order_id from raw.orders_batch2\n) as gabung\ngroup by order_id\nhaving count(*) > 1\norder by order_id;", note: "Cek duplikat grain sebelum menggabung dua sumber. Ada 75 pesanan yang muncul di kedua sumber, masing-masing dua versi. Sebelum dipakai, gabungan ini harus dibuat menjadi satu baris per pesanan. Soal nomor 13 memintamu melakukannya." },
      ],
    },
    {
      title: "Mengecek hasil sebelum menjawab",
      html: `<p>Query yang berjalan tanpa error belum tentu benar. Sebelum menjawab, cek empat hal ini:</p>
<ul><li><b>Jumlah baris.</b> Apakah masuk akal dibanding grain yang diminta? "Satu baris per channel" harus berisi 3 baris. "Satu baris per pelanggan" tidak boleh melebihi jumlah pelanggan. Hitung <code>count(*)</code> dan <code>count(distinct kunci)</code> hasilmu; kalau berbeda, ada baris dobel.</li>
<li><b>NULL.</b> Kolom mana yang bisa kosong? Syarat <code>&lt;&gt;</code>, <code>NOT IN</code>, dan hitungan dengan NULL bisa membuang baris tanpa pesan apa pun. Cari NULL di hasil dengan <code>count(*) - count(kolom)</code>.</li>
<li><b>Duplikat.</b> Setelah JOIN, apakah jumlah total berubah dibanding sebelum JOIN? Bandingkan total dari tabel asal dengan total di hasil akhir.</li>
<li><b>Kasus tepi</b>, yaitu kasus di batas aturan yang mudah terlewat: pelanggan yang belum pernah memesan, bulan tanpa transaksi, pembagi bernilai 0, nilai yang seri di posisi ke-N, pesanan pertama yang tidak punya pesanan sebelumnya (LAG bernilai NULL), dan bulan yang belum terjadi di data.</li></ul>
<p>Di wawancara, sebutkan pengecekan ini walaupun tidak sempat menjalankannya. Kalimat seperti "saya akan cek apakah jumlah barisnya sama dengan jumlah pelanggan" menunjukkan kebiasaan kerja yang dicari.</p>`,
    },
    {
      title: "Pola yang paling sering keluar",
      html: `<p>Tabel ini pengingat, bukan materi baru. Setiap pola sudah dibahas di bab yang disebut.</p>
<div class="tw"><table class="t"><tr><th>Pola</th><th>Dipakai kalau pertanyaannya …</th><th>Alat utama</th></tr>
<tr><td>Filter dan NULL (bab 2–3)</td><td>"selain X", "yang tidak punya …"</td><td><code>IS NULL</code>, <code>COALESCE</code></td></tr>
<tr><td>Agregasi dan HAVING (bab 5)</td><td>"kelompok yang jumlahnya minimal …"</td><td><code>GROUP BY</code>, <code>HAVING</code>, <code>FILTER</code></td></tr>
<tr><td>Anti-join (bab 6–7)</td><td>"yang belum pernah …"</td><td><code>NOT EXISTS</code> atau <code>LEFT JOIN … IS NULL</code></td></tr>
<tr><td>Ringkas dulu, baru JOIN (bab 6–8)</td><td>dua tabel "banyak" untuk satu kunci, misalnya barang dan pembayaran</td><td>CTE per tabel, lalu JOIN</td></tr>
<tr><td>"Setiap" atau "semua" (bab 7)</td><td>"pesanan yang semua barisnya …"</td><td><code>NOT EXISTS</code> baris yang melanggar</td></tr>
<tr><td>Top-N per kelompok (bab 9)</td><td>"3 teratas di setiap …"</td><td><code>ROW_NUMBER</code> / <code>RANK</code>, saring di query luar</td></tr>
<tr><td>Nilai tertinggi ke-N (bab 9)</td><td>"tertinggi kedua"</td><td><code>DENSE_RANK</code></td></tr>
<tr><td>Baris terbaru per kunci (bab 9)</td><td>"versi terakhir", "harga yang berlaku pada tanggal …"</td><td><code>ROW_NUMBER … ORDER BY … DESC</code> = 1</td></tr>
<tr><td>Total berjalan dan jeda (bab 9–10)</td><td>"kumulatif", "sejak pesanan sebelumnya"</td><td><code>SUM … OVER</code>, <code>LAG</code></td></tr>
<tr><td>Gaps &amp; islands, sesi (bab 10)</td><td>"berturut-turut", "kunjungan"</td><td>tanggal − <code>ROW_NUMBER</code>; tanda sesi baru + total berjalan</td></tr>
<tr><td>Analisis waktu (bab 11)</td><td>"dibanding bulan lalu", "berapa yang kembali"</td><td>kalender, <code>LAG</code>, kohort</td></tr>
<tr><td>Deduplikasi (bab 9, 12)</td><td>"ambil satu versi per kunci"</td><td><code>ROW_NUMBER</code> = 1</td></tr>
<tr><td>Operasi himpunan (bab 7)</td><td>"yang ada di A tapi tidak di B"</td><td><code>EXCEPT</code>, <code>UNION ALL</code></td></tr>
<tr><td>Muat ulang yang aman (bab 12)</td><td>"jalankan ulang tanpa baris dobel"</td><td><code>ON CONFLICT</code>, <code>MERGE</code></td></tr></table></div>
<p>Deduplikasi berarti membuang baris dobel sehingga setiap kunci hanya punya satu baris. Hampir semua pola window function di atas punya bentuk yang sama: hitung dulu di CTE, lalu saring di query luar, karena window function tidak boleh ditulis di WHERE.</p>`,
    },
    {
      title: "Kesalahan umum",
      html: `<p>Kesalahan berikut tidak memunculkan error, sehingga angkanya terlihat meyakinkan. Semuanya pernah muncul di bab sebelumnya, dan sebagian sengaja dipasang di soal ujian ini.</p>
<ol><li><b><code>kolom &lt;&gt; 'X'</code> membuang NULL.</b> Pesanan tanpa voucher tidak lolos syarat <code>voucher_code &lt;&gt; 'GRATISONGKIR'</code>, karena perbandingan dengan NULL hasilnya tidak diketahui.</li>
<li><b><code>NOT IN</code> dengan subquery yang berisi NULL</b> menghasilkan kosong. Pakai <code>NOT EXISTS</code>.</li>
<li><b>Syarat untuk tabel kanan LEFT JOIN ditulis di WHERE.</b> Baris tanpa pasangan ikut terbuang, sehingga LEFT JOIN berubah menjadi JOIN biasa.</li>
<li><b><code>count(*)</code> setelah LEFT JOIN</b> menghitung baris tanpa pasangan sebagai 1. Hitung kolom dari tabel kanan, misalnya <code>count(o.order_id)</code>.</li>
<li><b>Baris berlipat.</b> Menjumlahkan dua tabel "banyak" setelah digabung langsung melipatgandakan total.</li>
<li><b>Menyaring sebelum window function.</b> WHERE dikerjakan sebelum LAG dan ROW_NUMBER. Kalau kamu menyaring "hanya Oktober" lebih dulu, pesanan September tidak terlihat oleh LAG. Saring setelah window function dihitung, di query luar.</li>
<li><b>Salah memilih fungsi peringkat.</b> <code>RANK</code> bisa melompati angka 2 kalau dua baris seri di posisi 1; untuk "nilai tertinggi kedua" pakai <code>DENSE_RANK</code>. <code>ROW_NUMBER</code> tanpa kolom penentu seri memilih baris seri tanpa aturan.</li>
<li><b>Pembagian bilangan bulat</b> membuang angka di belakang koma. Kalikan dengan <code>100.0</code> lebih dulu.</li>
<li><b>Rentang tanggal tertutup.</b> <code>order_ts &lt;= '2025-10-31'</code> membuang pesanan tanggal 31 Oktober setelah jam 00:00. Pakai rentang setengah terbuka: <code>&lt; '2025-11-01'</code>.</li>
<li><b>Alias SELECT di HAVING atau WHERE</b> ditolak, karena alias baru dibuat setelah keduanya dikerjakan.</li></ol>`,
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
    { pg: "insert … on conflict (k) do update set …", tsql: "merge … when matched then update … when not matched then insert …;", note: "Untuk upsert, SQL Server memakai MERGE (bab 12). MERGE wajib diakhiri titik koma; tanpa itu muncul error 10713." },
  ],
  summary: [
    "Sebelum menulis query, pastikan definisi angka dan grain hasil yang diminta. Bertanya balik di wawancara itu nilai tambah.",
    "Tulis bertahap dengan CTE, satu langkah satu nama, dan jalankan setiap langkah.",
    "Cek jumlah baris, NULL, duplikat, dan kasus tepi sebelum menyebut hasilnya benar.",
    "Pola yang paling sering keluar: anti-join, ringkas dulu baru JOIN, top-N per kelompok, nilai tertinggi ke-N, baris terbaru per kunci, total berjalan, LAG, gaps &amp; islands, MoM, kohort, dan deduplikasi.",
    "Kesalahan paling berbahaya adalah yang tidak memunculkan error: <code>&lt;&gt;</code> dengan NULL, syarat di WHERE pada LEFT JOIN, baris berlipat, dan menyaring sebelum window function.",
  ],
  drills,
};
