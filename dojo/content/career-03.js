// Bab 3 karier: latihan wawancara data engineer. Bab ini mengulang dan menggabungkan materi kursus; tidak ada perintah baru.
// Sumber: nationalcareers.service.gov.uk (STAR, tips wawancara, wawancara video, pertanyaan umum), postgresql.org/docs/18
// (window function, letak syarat ON dan WHERE), learn.microsoft.com (OVER dan DATEDIFF di T-SQL, Data Factory di Fabric),
// pandas.pydata.org (drop_duplicates), docs.python.org (str.split). Catatan sumber: docs/riset/2026-11-27-sumber-career-03.md.
// Angka data dihitung dengan tools/query.mjs dan dengan menjalankan kode di Pyodide.
import { drills } from "./soal/career-03.js";

export default {
  id: "career-03",
  part: "career",
  title: "Latihan wawancara data engineer",
  minutes: 120,
  goals: [
    "Mengenali jenis tahap wawancara data engineer dan menyiapkan diri untuk setiap jenisnya.",
    "Menyelesaikan soal SQL tingkat wawancara di data TokoKita: peringkat per kelompok, retensi, deduplikasi, jeda antarpesanan, total berjalan, dan corong aktivitas.",
    "Menyelesaikan soal Python tingkat wawancara: membaca log, deduplikasi dengan dict, dan rata-rata per pesanan dengan pandas.",
    "Menjawab soal desain star schema dan desain pipeline dengan urutan yang rapi dan rubrik yang lengkap.",
    "Menyusun jawaban pertanyaan perilaku dengan metode STAR dari pengalaman kursus ini, dalam bahasa Inggris.",
    "Menyiapkan pertanyaan untuk pewawancara.",
  ],
  terms: [
    { term: "wawancara teknis", def: "Tahap wawancara yang menguji keterampilan kerja secara langsung, misalnya menulis SQL atau Python, atau merancang model data dan pipeline." },
    { term: "live coding", def: "Menulis kode secara langsung di depan pewawancara (tatap muka atau lewat layar bersama), sambil menjelaskan apa yang sedang dikerjakan." },
    { term: "desain sistem", def: "Soal wawancara yang meminta kamu merancang susunan komponen sebuah sistem, misalnya pipeline dari sumber data sampai dashboard, lalu menjelaskan alasan setiap pilihan." },
    { term: "pertanyaan perilaku", def: "Pertanyaan tentang pengalaman nyata di masa lalu, misalnya \"ceritakan saat kamu menemukan data yang salah\", untuk melihat cara kamu bekerja, memecahkan masalah, dan berkomunikasi. Dalam bahasa Inggris: behavioural question." },
    { term: "metode STAR", def: "Susunan jawaban pertanyaan perilaku: Situation (keadaan yang dihadapi), Task (tugas yang diberikan), Action (tindakan yang kamu ambil), Result (hasilnya dan apa yang kamu pelajari)." },
    { term: "rubrik", def: "Daftar unsur yang dipakai untuk menilai sebuah jawaban, misalnya daftar hal yang harus dibahas dalam jawaban desain pipeline." },
  ],
  introduces: [],
  sections: [
    {
      title: "Cara memakai bab ini",
      html: `<p>Bab ini adalah bab terakhir kursus. Isinya bank soal wawancara yang mengulang materi dari bab-bab sebelumnya. Tidak ada perintah SQL atau Python baru; setiap soal hanya memakai yang sudah kamu pelajari. Kalau sebuah soal terasa berat, kembali ke bab asalnya yang disebut di tabel bagian berikutnya.</p>
<p>Saran cara berlatih: kerjakan setiap soal dengan batas waktu, misalnya 20 menit untuk soal SQL, dan ucapkan langkahmu dengan suara keras seperti sedang diwawancara. Setelah lulus, baca bagian <i>why</i> (alasan) dan bandingkan dengan caramu. Ulangi soal yang gagal beberapa hari kemudian.</p>
<p>Bab ini memakai satu sumber resmi untuk nasihat wawancara: <b>National Careers Service</b>, layanan informasi karier milik pemerintah Inggris (nationalcareers.service.gov.uk). Nasihat lain di bab ini ditulis sebagai saran kursus, bukan fakta tentang perusahaan tertentu.</p>`,
    },
    {
      title: "Tahap wawancara: gambaran umum",
      html: `<p>Setiap perusahaan menyusun proses rekrutmennya sendiri. Jumlah dan urutan tahapnya berbeda-beda, jadi baca undangan wawancara dengan teliti, dan tanyakan ke perekrut kalau tahap berikutnya belum jelas. Untuk berlatih, bab ini membagi soal menurut jenis tahap yang mungkin kamu temui:</p>
<div class="tw"><table class="t"><tr><th>Jenis tahap</th><th>Yang diuji</th><th>Latihan di bab ini</th></tr>
<tr><td>Penyaringan awal (obrolan singkat dengan perekrut)</td><td>Latar belakang, minat, kecocokan dengan lowongan</td><td>Perkenalan proyek dalam bahasa Inggris</td></tr>
<tr><td><b>Wawancara teknis</b> SQL</td><td>Menulis query yang benar di data yang belum pernah kamu lihat</td><td>6 soal SQL + 1 soal perbaikan</td></tr>
<tr><td>Wawancara teknis Python</td><td>Mengolah berkas dan data dengan kode</td><td>3 soal Python</td></tr>
<tr><td><b>Desain sistem</b>: model data dan pipeline</td><td>Merancang star schema dan pipeline, lalu menjelaskan pilihan</td><td>2 soal uraian dengan rubrik</td></tr>
<tr><td><b>Pertanyaan perilaku</b></td><td>Cara kamu bekerja dan berkomunikasi</td><td>Jawaban STAR, pertanyaan untuk pewawancara</td></tr></table></div>
<p>Menurut National Careers Service, bentuk wawancara bisa tatap muka, telepon, video, <i>assessment centre</i> (rangkaian tugas dan kegiatan, tempat pemberi kerja melihat cara kamu bekerja dengan orang lain, menghadapi masalah, dan berkomunikasi), atau presentasi. Persiapan yang disarankannya: membaca deskripsi pekerjaan dengan teliti, mempelajari situs perusahaan, membaca ulang CV-mu, menyiapkan contoh dari pengalamanmu, dan berlatih menjawab dengan orang yang kamu percaya.</p>
<p>Karena kamu mengincar kerja jarak jauh, wawancara video patut disiapkan khusus. Halaman wawancara video National Careers Service menyarankan, antara lain: mencoba mikrofon dan perangkat lunaknya lebih dulu, masuk paling lambat setengah jam sebelum waktunya, memakai komputer atau laptop alih-alih tablet atau ponsel, mencari tempat yang tenang dengan cahaya cukup, meletakkan kamera setinggi mata, dan memberi jeda di akhir pertanyaan supaya tidak memotong pembicaraan pewawancara. Untuk <i>live coding</i> (menulis kode langsung di depan pewawancara), saran kursus ini: siapkan juga editor dan database latihan di laptop (bab PostgreSQL dan SQL Server di laptop), karena kamu mungkin diminta berbagi layar.</p>`,
    },
    {
      title: "Live coding SQL: cara bekerja",
      html: `<p>Soal SQL wawancara jarang sulit karena perintahnya. Yang sering membuat jawaban salah adalah definisi yang tidak ditanyakan. Saran urutan kerja:</p>
<ol><li><b>Tanyakan definisi sebelum menulis.</b> Apakah pesanan berstatus cancelled ikut dihitung? Tanggal mana yang dipakai: <code>order_ts</code> atau <code>paid_ts</code>? Apa arti "penjualan": dengan atau tanpa ongkos kirim? Kalau seri, bagaimana? Di soal bab ini, definisinya sudah ditulis di prompt, seperti yang seharusnya kamu dapat dari pewawancara.</li>
<li><b>Sebut grain hasil.</b> Misalnya "satu baris per kategori per peringkat". Grain yang jelas mencegah baris berlipat setelah JOIN.</li>
<li><b>Tulis per langkah dengan CTE</b> (bab CTE), satu langkah satu nama, lalu jalankan setiap langkah sebelum lanjut.</li>
<li><b>Periksa hasilnya</b> dengan hitungan sederhana: jumlah baris, total yang bisa dicocokkan dengan query lain, atau satu contoh yang kamu hitung manual.</li></ol>
<p>Pola yang paling sering muncul beserta bab asalnya:</p>
<div class="tw"><table class="t"><tr><th>Pola</th><th>Perintah utama</th><th>Bab asal</th></tr>
<tr><td>N teratas per kelompok</td><td>ROW_NUMBER, RANK, DENSE_RANK</td><td>Window function 1</td></tr>
<tr><td>Kohort dan retensi</td><td>ROW_NUMBER atau MIN, LEAD, FILTER</td><td>Analisis waktu</td></tr>
<tr><td>Deduplikasi (membuang baris kembar)</td><td>ROW_NUMBER lalu ambil nomor 1</td><td>Window function 1, Mengubah data dengan aman</td></tr>
<tr><td>Jeda, sesi, dan rentang berturut-turut</td><td>LAG, total berjalan</td><td>Window function 2</td></tr>
<tr><td>Total berjalan dan persen dari total</td><td>SUM() OVER</td><td>Window function 1 dan 2</td></tr>
<tr><td>Termasuk yang nol</td><td>LEFT JOIN, syarat di ON</td><td>JOIN</td></tr></table></div>
<p>Dua aturan PostgreSQL yang sering ditanyakan. Pertama, menurut dokumentasi PostgreSQL, window function hanya boleh dipakai di daftar SELECT dan di ORDER BY. Jadi <code>where row_number() over (...) &lt;= 3</code> ditolak; hitung nomornya di CTE, lalu saring di query luar. Kedua, untuk LEFT JOIN, syarat di ON diproses sebelum penggabungan, sedangkan syarat di WHERE diproses sesudahnya. Syarat tentang tabel kanan yang ditaruh di WHERE membuang baris yang tidak punya pasangan.</p>
<p>Contoh di bawah menunjukkan beda tiga fungsi peringkat saat ada nilai seri. Menurut dokumentasi PostgreSQL, <code>rank()</code> memberi peringkat dengan loncatan, sedangkan <code>dense_rank()</code> tanpa loncatan.</p>`,
      examples: [{ sql: `select product_id, product_name, list_price,
       row_number() over (order by list_price, product_id) as nomor_baris,
       rank() over (order by list_price) as peringkat,
       dense_rank() over (order by list_price) as peringkat_rapat
from app.products
where category_id = 13
order by list_price, product_id
limit 5`, note: "Kategori 13 (Alat Pembersih) punya dua produk seharga 31.900. ROW_NUMBER memberi nomor 2 dan 3 (urutannya ditentukan product_id), RANK memberi keduanya 2 lalu loncat ke 4, DENSE_RANK memberi keduanya 2 lalu lanjut ke 3. Kalau pewawancara meminta \"tiga harga termurah, produk yang seri ikut semua\", fungsi yang tepat adalah DENSE_RANK." }],
    },
    {
      title: "Python di wawancara: perhatikan grain",
      html: `<p>Soal Python wawancara data engineer biasanya berupa pengolahan berkas: membaca log, menghitung per kelompok dengan dict, membuang baris kembar, atau meringkas dengan pandas. Saran yang sama berlaku: tanyakan bentuk masukan dan keluaran, tulis langkah kecil, cetak hasil antara, dan cocokkan dengan SQL kalau bisa.</p>
<p>Jebakan yang paling sering adalah grain. Contoh di bawah menghitung nilai rata-rata pesanan Oktober 2025 (tanpa pesanan cancelled). Kalau <code>mean()</code> dihitung langsung dari tabel gabungan, yang dirata-rata adalah <b>baris barang</b>, bukan pesanan. Pesanan harus dijumlahkan dulu per <code>order_id</code>, baru dirata-rata.</p>`,
      examples: [{ lang: "py", code: `import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
i = pd.read_csv("/data/app/order_items.csv")
o["order_ts"] = pd.to_datetime(o["order_ts"], format="%Y-%m-%d %H:%M:%S")
okt = o[(o["status"] != "cancelled") & (o["order_ts"] >= "2025-10-01") & (o["order_ts"] < "2025-11-01")]

i["nilai"] = i["qty"] * i["unit_price"] - i["discount"]
g = i.merge(okt[["order_id"]], on="order_id", how="inner", validate="many_to_one")
print("baris barang:", len(g), "rata-rata per baris:", round(g["nilai"].mean()))

per_pesanan = g.groupby("order_id")["nilai"].sum()
print("pesanan:", len(per_pesanan), "rata-rata per pesanan:", round(per_pesanan.mean()))`, note: "Ada 1.251 baris barang dari 557 pesanan. Rata-rata per baris 204.398 rupiah, sedangkan rata-rata per pesanan 459.069 rupiah, sama dengan 255.701.600 (penjualan bersih Oktober 2025) dibagi 557. Kedua angka sah, tetapi menjawab pertanyaan yang berbeda; yang diminta adalah per pesanan." }],
    },
    {
      title: "Desain model data: urutan jawaban",
      html: `<p>Soal desain model biasanya berbentuk: "Tim pemasaran ingin melihat penjualan per kategori, per kota pelanggan, dan per hari. Rancang tabelnya." Jawab dengan empat langkah desain dimensional dari bab Desain dimensional, dalam urutan ini:</p>
<ol><li><b>Proses bisnis</b>: kejadian apa yang dicatat, misalnya penjualan barang.</li>
<li><b>Grain</b>: arti tepat satu baris tabel fakta, misalnya satu baris per barang di dalam satu pesanan. Tetapkan sebelum memilih kolom.</li>
<li><b>Dimensi</b>: tanggal, produk, pelanggan, dan seterusnya. Sebut juga cara menyimpan perubahan, misalnya SCD tipe 2 kalau kota pelanggan saat pesanan dibuat harus tetap tercatat.</li>
<li><b>Fakta</b> (kolom angka): qty, nilai kotor, potongan, nilai bersih, dan apakah setiap angka boleh dijumlahkan di semua dimensi.</li></ol>
<p>Tutup dengan cara membuktikan modelnya benar: jumlah baris dan total angka tabel fakta cocok dengan sumbernya (rekonsiliasi), dan tidak ada kunci dimensi yang kosong. Ini persis yang kamu kerjakan di Capstone A.</p>`,
    },
    {
      title: "Desain pipeline: rubrik sembilan unsur",
      html: `<p>Soal desain pipeline biasanya terbuka, misalnya "rancang pipeline harian dari sebuah API dan database aplikasi ke dashboard" (halaman laporan berisi angka dan grafik). Tidak ada satu jawaban benar; yang dinilai adalah kelengkapan dan alasannya. Saran kursus ini: pakai sembilan unsur berikut sebagai daftar periksa, dan sebut bab tempat kamu mempelajarinya.</p>
<div class="tw"><table class="t"><tr><th>Unsur</th><th>Pertanyaan yang harus dijawab</th></tr>
<tr><td>Ingest (pengambilan)</td><td>Bagaimana data diambil dari API (paginasi, coba ulang saat gagal, batas permintaan) dan dari database (load penuh atau load bertahap dengan watermark)?</td></tr>
<tr><td>Penyimpanan mentah</td><td>Di mana data disimpan persis seperti saat datang (lapisan raw atau bronze), supaya bisa diproses ulang?</td></tr>
<tr><td>Transformasi</td><td>Bagaimana data dirapikan dan digabung (staging, dimensi, fakta, mart), dengan SQL atau Python?</td></tr>
<tr><td>Kualitas</td><td>Uji apa yang menghentikan pipeline: kunci unik, kunci kosong, orphan, freshness, volume, rekonsiliasi?</td></tr>
<tr><td>Orkestrasi</td><td>Apa yang menjadwalkan langkah-langkahnya dan urutan ketergantungannya (DAG)?</td></tr>
<tr><td>Idempoten</td><td>Kalau dijalankan dua kali untuk tanggal yang sama, apakah hasilnya tetap sama (delete-insert per tanggal, upsert, MERGE)?</td></tr>
<tr><td>Backfill</td><td>Bagaimana memuat ulang rentang tanggal lama, misalnya karena data terlambat atau aturan yang diperbaiki?</td></tr>
<tr><td>Monitoring</td><td>Siapa yang tahu kalau pipeline gagal atau terlambat, dan dari mana (log, peringatan)?</td></tr>
<tr><td>Biaya</td><td>Bagian mana yang paling mahal, dan bagaimana menghematnya (hanya mengambil data baru, membaca kolom yang perlu saja dari Parquet)?</td></tr></table></div>
<p>Kaitan dengan DP-700: menurut dokumentasi Microsoft, Data Factory di Microsoft Fabric punya <i>Copy job</i> yang mendukung salinan penuh, salinan bertahap, dan <i>change data capture</i> (mengambil perubahan baris dari database sumber); pipeline yang bisa dijadwalkan atau dipicu oleh suatu kejadian; dan integrasi dengan Apache Airflow untuk menulis DAG dengan Python. Kalau lowongan menyebut Fabric, petakan setiap unsur rubrik ke komponen Fabric yang kamu pelajari.</p>`,
    },
    {
      title: "Pertanyaan perilaku dan metode STAR",
      html: `<p><b>Pertanyaan perilaku</b> menanyakan pengalaman nyata, misalnya "Tell me about a time you found a problem in the data" (ceritakan saat kamu menemukan masalah di data). Menurut National Careers Service, metode STAR membantu menjawab pertanyaan wawancara secara lengkap. Kepanjangannya:</p>
<ul><li><b>Situation</b>: keadaan yang kamu hadapi.</li>
<li><b>Task</b>: tugas yang diberikan kepadamu.</li>
<li><b>Action</b>: tindakan yang kamu ambil.</li>
<li><b>Result</b>: apa yang terjadi karena tindakanmu, dan apa yang kamu pelajari dari pengalaman itu.</li></ul>
<p>Halaman yang sama menyarankan contoh yang singkat dan langsung ke inti, diambil dari pekerjaan, rumah, atau kegiatan sukarela; diucapkan seperti bercakap supaya tidak terdengar dihafal; dan siap untuk pertanyaan lanjutan.</p>
<p>Kalau belum punya pengalaman kerja sebagai data engineer, proyek kursus ini bisa menjadi bahan, asal kamu menyebutnya terus terang sebagai proyek latihan. Contoh bahan yang angkanya bisa kamu buktikan dari bab Uji kualitas data: angka penjualan bersih dari tabel barang pesanan berjumlah Rp 5.782.717.000, sedangkan laporan keuangan 22 bulan berjumlah Rp 5.569.431.300. Kamu menelusuri selisih Rp 213.285.700 itu menjadi empat penyebab (ongkos kirim, pesanan batal, pesanan belum dibayar, dan bulan pencatatan yang berbeda), sampai sisa yang belum terjelaskan Rp 0 di 22 dari 22 bulan. Itu cerita STAR yang lengkap: ada keadaan, tugas, tindakan yang bisa diperiksa, dan hasil berupa angka.</p>`,
    },
    {
      title: "Bahasa Inggris di wawancara",
      html: `<p>Wawancara untuk perusahaan Inggris berlangsung dalam bahasa Inggris. Saran kursus ini: hafalkan beberapa kalimat kerja berikut, karena kalimat ini dipakai berulang kali saat <i>live coding</i> dan desain sistem.</p>
<div class="tw"><table class="t"><tr><th>Kalimat</th><th>Arti dan kapan dipakai</th></tr>
<tr><td>Can I clarify what counts as a sale here? Should cancelled orders be included?</td><td>Bolehkah saya memastikan apa yang dihitung sebagai penjualan? Apakah pesanan batal ikut? (sebelum menulis query)</td></tr>
<tr><td>The grain of this result is one row per category per rank.</td><td>Grain hasil ini satu baris per kategori per peringkat.</td></tr>
<tr><td>Let me break this into steps with CTEs.</td><td>Saya pecah menjadi beberapa langkah dengan CTE.</td></tr>
<tr><td>I'll sanity-check the row count before moving on.</td><td>Saya cek jumlah barisnya dulu sebelum lanjut. (<i>sanity check</i> = pemeriksaan cepat apakah hasilnya masuk akal)</td></tr>
<tr><td>If there are ties, I'd use DENSE_RANK so tied products are all included.</td><td>Kalau ada nilai seri, saya pakai DENSE_RANK supaya produk yang seri ikut semua.</td></tr>
<tr><td>I haven't used that tool in production, but here's how I'd approach it.</td><td>Saya belum memakai alat itu di sistem sungguhan, tetapi begini cara saya mendekatinya. (jujur saat belum tahu)</td></tr>
<tr><td>Could you repeat the question, please?</td><td>Bisakah pertanyaannya diulang? (wajar dipakai saat suara terputus)</td></tr></table></div>
<p>Beberapa istilah kursus dalam bahasa Inggris: <i>idempotent</i> (idempoten), <i>backfill</i>, <i>incremental load</i> (load bertahap), <i>late-arriving data</i> (data terlambat), <i>data quality test</i> (uji kualitas data), <i>reconciliation</i> (rekonsiliasi), <i>fact table</i> dan <i>dimension table</i>.</p>`,
    },
    {
      title: "Pertanyaan untuk pewawancara",
      html: `<p>Di akhir wawancara biasanya ada waktu untuk bertanya. National Careers Service menyarankan menulis pertanyaanmu lebih dulu, dan memberi contoh seperti: seperti apa rasanya bekerja di sana, apa isi hari kerja biasa, bagaimana perkembangan perusahaan beberapa tahun ke depan, dan apakah ada pelatihan setelah mulai bekerja. Kamu juga boleh menanyakan kapan akan dihubungi lagi.</p>
<p>Untuk posisi data engineer jarak jauh, saran kursus ini menambahkan pertanyaan tentang pekerjaannya sendiri, misalnya:</p>
<ul><li><i>What does the current data stack look like, from ingestion to dashboards?</i> (Alat apa saja yang dipakai sekarang, dari pengambilan data sampai dashboard?)</li>
<li><i>How do you find out when a pipeline fails or data is wrong?</i> (Bagaimana tim tahu kalau pipeline gagal atau datanya salah?)</li>
<li><i>How does the team work across time zones?</i> (Bagaimana tim bekerja di zona waktu yang berbeda?) Menurut GOV.UK, jam di Inggris dimajukan 1 jam pada hari Minggu terakhir bulan Maret (masa ini disebut British Summer Time) dan dimundurkan lagi ke Greenwich Mean Time pada hari Minggu terakhir bulan Oktober. Jadi selisih jam dengan WIB berubah dua kali setahun; jam kerja bersama perlu dicek ulang di kedua tanggal itu.</li></ul>
<p>Pilih dua atau tiga yang jawabannya benar-benar ingin kamu ketahui.</p>`,
    },
  ],
  tsql: [
    { pg: "row_number() / rank() / dense_rank() over (partition by … order by …)", tsql: "sama", note: "Di T-SQL, fungsi peringkat juga dipakai dengan OVER. Menurut dokumentasi Microsoft, fungsi peringkat tidak menerima ROWS atau RANGE." },
    { pg: "sum(x) over (order by tanggal)", tsql: "sama", note: "Tanpa ROWS atau RANGE, frame bawaannya RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, sama seperti di PostgreSQL." },
    { pg: "tgl - sebelumnya (dua nilai date)", tsql: "DATEDIFF(day, sebelumnya, tgl)", note: "DATEDIFF menghitung jumlah batas datepart (di sini: pergantian hari) yang dilewati dari tanggal awal ke tanggal akhir." },
    { pg: "order_ts + interval '30 days'", tsql: "DATEADD(day, 30, order_ts)", note: "Di T-SQL, menambah satuan waktu ditulis dengan DATEADD(satuan, angka, tanggal), seperti contoh DATEADD(day, 1, SYSDATETIME()) di dokumentasi Microsoft." },
  ],
  summary: [
    "Setiap perusahaan menyusun tahap wawancaranya sendiri. Latih setiap jenis: SQL, Python, desain model, desain pipeline, dan pertanyaan perilaku.",
    "Saat live coding: tanyakan definisi, sebut grain, tulis per langkah dengan CTE, lalu periksa hasilnya dengan hitungan sederhana.",
    "Window function hanya boleh di daftar SELECT dan ORDER BY; saring nomornya di query luar. RANK memberi loncatan setelah nilai seri, DENSE_RANK tidak.",
    "Syarat tabel kanan LEFT JOIN yang ditaruh di WHERE membuang baris tanpa pasangan; taruh di ON.",
    "Rata-rata harus dihitung pada grain yang diminta: jumlahkan per pesanan dulu, baru dirata-rata.",
    "Desain model: proses bisnis, grain, dimensi, fakta, lalu cara membuktikannya. Desain pipeline: ingest, penyimpanan mentah, transformasi, kualitas, orkestrasi, idempoten, backfill, monitoring, biaya.",
    "STAR: Situation, Task, Action, Result (termasuk apa yang kamu pelajari). Pakai cerita dengan angka yang bisa kamu buktikan.",
    "Siapkan dua atau tiga pertanyaan untuk pewawancara yang jawabannya benar-benar ingin kamu ketahui.",
  ],
  drills,
};
