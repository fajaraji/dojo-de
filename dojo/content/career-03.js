// Bab 3 karier: latihan wawancara data engineer. Bab ini mengulang dan menggabungkan materi kursus; tidak ada perintah baru.
// Sumber: nationalcareers.service.gov.uk (STAR, tips wawancara, wawancara video, pertanyaan umum), postgresql.org/docs/18
// (window function, letak syarat ON dan WHERE), learn.microsoft.com (OVER dan DATEDIFF di T-SQL, Data Factory di Fabric),
// pandas.pydata.org (drop_duplicates), docs.python.org (str.split). Catatan sumber: docs/riset/2026-11-27-sumber-career-03.md.
// Angka data dihitung dengan tools/query.mjs dan dengan menjalankan kode di Pyodide.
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
  drills: [
    { id: "career-03-01", kind: "choice", prompt: "Di kategori 13 (Alat Pembersih), harga termurah adalah 27.900 (1 produk), lalu 31.900 (2 produk), lalu 52.900 (1 produk), lalu 54.900. Pewawancara meminta \"semua produk dengan tiga harga termurah\". Kamu memberi nomor dengan <code>dense_rank() over (order by list_price)</code> lalu menyaring nomor &lt;= 3. Berapa baris hasilnya?",
      options: ["3", "4", "5", "12"], answer: 1,
      why: "DENSE_RANK memberi 1 untuk 27.900, 2 untuk kedua produk 31.900, dan 3 untuk 52.900, tanpa loncatan. Jadi ada 4 produk. Dengan RANK, produk 52.900 mendapat 4 sehingga hasilnya hanya 3 baris; dengan ROW_NUMBER juga 3 baris, tetapi satu harga hilang dari \"tiga harga termurah\".",
      hint: "Lihat contoh di bagian live coding SQL: DENSE_RANK tidak meloncat setelah nilai seri." },
    { id: "career-03-02", kind: "choice", prompt: "Kamu menulis <code>select ... , row_number() over (partition by category_id order by list_price) as rn from app.products where rn &lt;= 3</code>. Apa yang terjadi di PostgreSQL?",
      options: ["Query berjalan dan memberi 3 produk termurah per kategori", "Query ditolak, karena WHERE dijalankan sebelum SELECT sehingga kolom rn belum ada; hitung rn di CTE lalu saring di query luar", "Query berjalan tetapi mengabaikan syarat rn", "Query berjalan kalau ditambah GROUP BY category_id"], answer: 1,
      why: "Alias di SELECT belum dikenal di WHERE, dan menurut dokumentasi PostgreSQL window function hanya boleh dipakai di daftar SELECT dan ORDER BY. Polanya selalu dua tingkat: CTE (atau subquery) menghitung nomor, query luar menyaring.",
      hint: "Ingat urutan logis query: FROM, WHERE, GROUP BY, lalu SELECT." },
    { id: "career-03-03", kind: "choice", level: "wawancara", prompt: "Pipeline harian memuat penjualan 31 Oktober 2025 ke tabel ringkasan dengan INSERT. Pemuatan gagal di tengah, dijalankan ulang, dan sekarang dashboard menampilkan angka 31 Oktober dua kali lipat. Perbaikan mana yang membuat pemuatan idempoten?",
      options: ["Menambah jadwal supaya pipeline jalan dua kali sehari", "Menghapus baris tanggal 31 Oktober lalu memasukkan ulang, di dalam satu transaksi (delete-insert per tanggal), atau memakai MERGE / ON CONFLICT dengan kunci tanggal", "Menyuruh tim dashboard membagi angka dengan dua kalau terlihat aneh", "Mengganti INSERT dengan SELECT DISTINCT di dashboard"], answer: 1,
      why: "Idempoten berarti dijalankan sekali atau berkali-kali, isi tabel tujuan akhirnya sama. Delete-insert per tanggal di satu transaksi, atau upsert dengan kunci tanggal, memenuhi itu. Pilihan lain hanya menutupi gejala di tempat lain.",
      hint: "Ingat pola load yang aman diulang di bab Load bertahap." },
    { id: "career-03-04", kind: "choice", prompt: "Menurut National Careers Service, apa yang termasuk bagian <b>Result</b> di metode STAR?",
      options: ["Tugas yang diberikan atasan", "Apa yang terjadi karena tindakanmu, dan apa yang kamu pelajari dari pengalaman itu", "Daftar alat yang kamu kuasai", "Keadaan tim sebelum kamu bergabung"], answer: 1,
      why: "Situation adalah keadaan, Task adalah tugas, Action adalah tindakanmu, dan Result adalah hasilnya serta pelajaran yang kamu ambil. Hasil yang berupa angka (misalnya selisih yang turun menjadi Rp 0) lebih mudah dipercaya.",
      hint: "R = Result. Ada dua hal yang disebut di bagian ini." },
    { id: "career-03-05", kind: "sql", level: "wawancara", prompt: "N teratas per kelompok. Penjualan bersih = jumlah <code>qty * unit_price - discount</code> dari <code>app.order_items</code>, untuk pesanan yang dibuat 1 Juli sampai 30 September 2025 (menurut <code>order_ts</code>), tanpa pesanan berstatus cancelled. Untuk setiap kategori (<code>app.categories</code>, lewat <code>app.products.category_id</code>), tampilkan 2 produk dengan penjualan bersih terbesar. Kalau ada yang seri, semua yang seri ikut (pakai RANK). Kolom: <code>category_name</code>, <code>product_name</code>, <code>penjualan</code>, <code>peringkat</code>. Urutkan menurut category_name, lalu peringkat.",
      start: `with penjualan_produk as (
  select p.category_id, p.product_name,
         sum(oi.qty * oi.unit_price - oi.discount) as penjualan
  from app.orders as o
  join app.order_items as oi on oi.order_id = o.order_id
  join app.products as p on p.product_id = oi.product_id
  where o.status <> 'cancelled'
    and o.order_ts >= date '2025-07-01' and o.order_ts < date '2025-10-01'
  group by p.category_id, p.product_id, p.product_name
)
select * from penjualan_produk`,
      solution: `with penjualan_produk as (
  select p.category_id, p.product_name,
         sum(oi.qty * oi.unit_price - oi.discount) as penjualan
  from app.orders as o
  join app.order_items as oi on oi.order_id = o.order_id
  join app.products as p on p.product_id = oi.product_id
  where o.status <> 'cancelled'
    and o.order_ts >= date '2025-07-01' and o.order_ts < date '2025-10-01'
  group by p.category_id, p.product_id, p.product_name
),
berperingkat as (
  select category_id, product_name, penjualan,
         rank() over (partition by category_id order by penjualan desc) as peringkat
  from penjualan_produk
)
select c.category_name, b.product_name, b.penjualan, b.peringkat
from berperingkat as b
join app.categories as c on c.category_id = b.category_id
where b.peringkat <= 2
order by c.category_name, b.peringkat`,
      ordered: true,
      why: "Langkah 1 meringkas ke grain satu baris per produk. Langkah 2 memberi peringkat di dalam setiap kategori (PARTITION BY category_id). Langkah 3 menyaring di query luar, karena window function tidak boleh di WHERE. Hasilnya 26 baris: 13 kategori yang punya produk, masing-masing 2 produk, tanpa ada yang seri. Kelompokkan menurut product_id, bukan hanya nama, supaya dua produk dengan nama sama tidak tergabung.",
      hint: "Tambahkan CTE kedua dengan <code>rank() over (partition by category_id order by penjualan desc)</code>, lalu gabung ke app.categories dan saring peringkat <= 2." },
    { id: "career-03-06", kind: "sql", level: "wawancara", prompt: "Retensi 30 hari per channel. Pesanan berstatus cancelled tidak dihitung sama sekali. Ambil pelanggan yang pesanan pertamanya (di seluruh data, menurut <code>order_ts</code>) dibuat 1 Januari sampai 31 Maret 2025. Kelompokkan menurut <code>channel</code> pesanan pertama itu. Pelanggan dianggap kembali kalau pesanan berikutnya dibuat paling lambat 30 hari (<code>interval '30 days'</code>) setelah <code>order_ts</code> pesanan pertama. Kolom: <code>channel</code>, <code>pelanggan</code>, <code>kembali</code>, <code>persen</code> (kembali dibagi pelanggan dikali 100, dibulatkan 1 desimal). Urutkan menurut channel.",
      start: `with berurut as (
  select customer_id, order_ts, channel,
         row_number() over (partition by customer_id order by order_ts) as urutan
  from app.orders
  where status <> 'cancelled'
)
select * from berurut where urutan = 1 limit 10`,
      solution: `with berurut as (
  select customer_id, order_ts, channel,
         row_number() over (partition by customer_id order by order_ts) as urutan,
         lead(order_ts) over (partition by customer_id order by order_ts) as pesanan_berikut
  from app.orders
  where status <> 'cancelled'
),
pertama as (
  select * from berurut
  where urutan = 1
    and order_ts >= date '2025-01-01' and order_ts < date '2025-04-01'
)
select channel,
       count(*) as pelanggan,
       count(*) filter (where pesanan_berikut <= order_ts + interval '30 days') as kembali,
       round(100.0 * count(*) filter (where pesanan_berikut <= order_ts + interval '30 days') / count(*), 1) as persen
from pertama
group by channel
order by channel`,
      ordered: true,
      why: "Urutan pesanan dihitung dari seluruh data dulu, baru disaring ke Januari–Maret 2025. Kalau disaring lebih dulu, pelanggan lama yang pesanan pertamanya 2024 ikut terhitung sebagai pelanggan baru. LEAD mengambil waktu pesanan berikutnya; kalau tidak ada, hasilnya NULL dan perbandingan dengan NULL tidak bernilai true, sehingga tidak terhitung kembali. Hasilnya android 46 pelanggan (12 kembali, 26,1%), ios 25 (9, 36,0%), web 39 (11, 28,2%). Tidak ada pelanggan dengan dua pesanan di detik yang sama, jadi urutannya tidak seri.",
      hint: "Tambahkan <code>lead(order_ts) over (...)</code> di CTE pertama. Saring tanggal pesanan pertama di CTE kedua, lalu hitung dengan <code>count(*) filter (where ...)</code>." },
    { id: "career-03-07", kind: "sql", level: "wawancara", prompt: "Deduplikasi. Di <code>raw.supplier_price_upload</code>, rapikan SKU dengan aturan: <code>upper(trim(sku_text))</code>; kalau hasilnya tidak diawali <code>TK-</code>, ganti menjadi <code>'TK-'</code> disambung teks mulai karakter ketiga (misalnya <code>TK10812</code> menjadi <code>TK-10812</code>). Sisakan satu baris per SKU yang sudah dirapikan: baris dengan <code>row_no</code> terkecil. Kolom: <code>row_no</code>, <code>sku</code>, <code>price_text</code>, <code>supplier</code>.",
      start: `select row_no,
       upper(trim(sku_text)) as sku,
       price_text, supplier
from raw.supplier_price_upload`,
      solution: `with rapi as (
  select row_no,
         case when upper(trim(sku_text)) like 'TK-%' then upper(trim(sku_text))
              else 'TK-' || substring(upper(trim(sku_text)) from 3) end as sku,
         price_text, supplier
  from raw.supplier_price_upload
),
bernomor as (
  select *, row_number() over (partition by sku order by row_no) as urutan
  from rapi
)
select row_no, sku, price_text, supplier
from bernomor
where urutan = 1`,
      why: "Polanya: rapikan kuncinya dulu, beri nomor per kunci dengan ROW_NUMBER, lalu ambil nomor 1. Berkas punya 61 baris dan 54 SKU berbeda setelah dirapikan, jadi 7 baris terbuang. Di ketujuh pasangan itu, teks harga dan teks tanggalnya sama, tetapi untuk TK-10791 dan TK-11043 nama pemasoknya berbeda walaupun sudah dirapikan. Pemasok mana yang benar tidak diketahui dari data; di wawancara, sebut hal seperti ini sebagai pertanyaan untuk pemilik data. Menyimpan baris dengan nomor terkecil sama dengan aturan di bab Mengubah data dengan aman.",
      hint: "Pakai CASE dengan LIKE 'TK-%' dan SUBSTRING(... from 3) di CTE pertama, lalu <code>row_number() over (partition by sku order by row_no)</code>." },
    { id: "career-03-08", kind: "sql", level: "wawancara", prompt: "Jeda terpanjang. Pesanan berstatus cancelled tidak dihitung. Untuk setiap pelanggan, hitung jeda dalam hari antara dua pesanan berurutan (tanggal <code>order_ts::date</code> pesanan dikurangi tanggal pesanan sebelumnya milik pelanggan yang sama). Tampilkan 5 pelanggan dengan jeda terpanjang (jeda terbesar milik pelanggan itu): <code>customer_id</code> dan <code>jeda_hari</code>, urut dari jeda terbesar.",
      start: `select customer_id, order_ts::date as tanggal
from app.orders
where status <> 'cancelled'
order by customer_id, order_ts
limit 20`,
      solution: `with berurut as (
  select customer_id, order_ts::date as tanggal,
         lag(order_ts::date) over (partition by customer_id order by order_ts) as sebelumnya
  from app.orders
  where status <> 'cancelled'
)
select customer_id, max(tanggal - sebelumnya) as jeda_hari
from berurut
where sebelumnya is not null
group by customer_id
order by jeda_hari desc
limit 5`,
      ordered: true,
      why: "LAG mengambil tanggal pesanan sebelumnya di partisi pelanggan yang sama; untuk pesanan pertama hasilnya NULL dan barisnya dibuang. Dua nilai date dikurangi menghasilkan bilangan bulat hari. Hasilnya 1417 (599 hari), 883 (568), 501 (532), 1257 (520), dan 944 (519). Peringkat keenam 498 hari, jadi tidak ada yang seri di batas 5 besar.",
      hint: "<code>lag(order_ts::date) over (partition by customer_id order by order_ts)</code>, lalu MAX per pelanggan." },
    { id: "career-03-09", kind: "sql", level: "wawancara", prompt: "Total berjalan. Penjualan bersih harian = jumlah <code>qty * unit_price - discount</code> per tanggal <code>order_ts::date</code>, Oktober 2025, tanpa pesanan berstatus cancelled. Tampilkan <code>tanggal</code>, <code>penjualan</code>, <code>total_berjalan</code> (jumlah dari 1 Oktober sampai tanggal itu), dan <code>persen_bulan</code> (total_berjalan dibagi total Oktober dikali 100, dibulatkan 1 desimal). Urutkan menurut tanggal.",
      start: `select o.order_ts::date as tanggal,
       sum(oi.qty * oi.unit_price - oi.discount) as penjualan
from app.orders as o
join app.order_items as oi on oi.order_id = o.order_id
where o.status <> 'cancelled'
  and o.order_ts >= date '2025-10-01' and o.order_ts < date '2025-11-01'
group by o.order_ts::date
order by tanggal`,
      solution: `with harian as (
  select o.order_ts::date as tanggal,
         sum(oi.qty * oi.unit_price - oi.discount) as penjualan
  from app.orders as o
  join app.order_items as oi on oi.order_id = o.order_id
  where o.status <> 'cancelled'
    and o.order_ts >= date '2025-10-01' and o.order_ts < date '2025-11-01'
  group by o.order_ts::date
)
select tanggal, penjualan,
       sum(penjualan) over (order by tanggal) as total_berjalan,
       round(100 * sum(penjualan) over (order by tanggal) / sum(penjualan) over (), 1) as persen_bulan
from harian
order by tanggal`,
      ordered: true,
      why: "Ringkas dulu ke satu baris per tanggal, baru hitung total berjalan. Setelah ringkasan itu setiap tanggal unik, jadi frame bawaan (sampai baris setara terakhir) sama dengan sampai baris sekarang. <code>sum(...) over ()</code> tanpa ORDER BY menjumlah seluruh partisi, yaitu total Oktober Rp 255.701.600. Ke-31 tanggal punya penjualan, dan baris terakhir 100,0%.",
      hint: "Bungkus query awal sebagai CTE, lalu tambahkan <code>sum(penjualan) over (order by tanggal)</code> dan <code>sum(penjualan) over ()</code>." },
    { id: "career-03-10", kind: "number", level: "wawancara", prompt: "Memakai total berjalan dari soal sebelumnya: pada tanggal berapa di Oktober 2025 (jawab angka harinya saja, 1–31) total berjalan pertama kali mencapai minimal setengah dari total penjualan bersih Oktober?",
      answerSql: `with harian as (
  select o.order_ts::date as tanggal,
         sum(oi.qty * oi.unit_price - oi.discount) as penjualan
  from app.orders as o
  join app.order_items as oi on oi.order_id = o.order_id
  where o.status <> 'cancelled'
    and o.order_ts >= date '2025-10-01' and o.order_ts < date '2025-11-01'
  group by o.order_ts::date
),
berjalan as (
  select tanggal,
         sum(penjualan) over (order by tanggal) as total_berjalan,
         sum(penjualan) over () as total_bulan
  from harian
)
select extract(day from min(tanggal))
from berjalan
where total_berjalan >= total_bulan / 2`,
      why: "Tanggal 14 Oktober: total berjalannya Rp 130.657.700, yaitu 51,1% dari Rp 255.701.600. Sehari sebelumnya baru 47,8%. Window function tidak bisa disaring langsung, jadi hitung di CTE lalu ambil tanggal terkecil yang memenuhi syarat.",
      hint: "Saring baris dengan total_berjalan >= total_bulan / 2, lalu ambil MIN(tanggal)." },
    { id: "career-03-11", kind: "sql", level: "wawancara", prompt: "Corong aktivitas. Dari <code>raw.web_events</code>, untuk setiap bulan (tanggal 1 bulan itu, bertipe date, dari <code>event_ts</code>), hitung jumlah pelanggan berbeda yang punya aktivitas <code>view</code>, <code>add_to_cart</code>, dan <code>purchase</code>, lalu persen pelanggan purchase dibanding pelanggan view (dikali 100, dibulatkan 1 desimal). Kolom: <code>bulan</code>, <code>lihat</code>, <code>keranjang</code>, <code>beli</code>, <code>persen_beli</code>. Urutkan menurut bulan.",
      start: `select event_type, count(*)
from raw.web_events
group by event_type`,
      solution: `select date_trunc('month', event_ts)::date as bulan,
       count(distinct customer_id) filter (where event_type = 'view') as lihat,
       count(distinct customer_id) filter (where event_type = 'add_to_cart') as keranjang,
       count(distinct customer_id) filter (where event_type = 'purchase') as beli,
       round(100.0 * count(distinct customer_id) filter (where event_type = 'purchase')
             / count(distinct customer_id) filter (where event_type = 'view'), 1) as persen_beli
from raw.web_events
group by date_trunc('month', event_ts)::date
order by bulan`,
      ordered: true,
      why: "FILTER membuat beberapa hitungan dengan syarat berbeda dalam satu kali baca tabel. COUNT(DISTINCT customer_id) menghitung pelanggan, bukan aktivitas. Hasilnya September 2025: 409 lihat, 354 keranjang, 232 beli (56,7%); Oktober 2025: 414, 373, 229 (55,3%). Corong ini menghitung pelanggan yang punya setiap jenis aktivitas di bulan itu, tidak memeriksa urutannya; sebut definisi ini ke pewawancara.",
      hint: "<code>count(distinct customer_id) filter (where event_type = '...')</code> untuk setiap kolom, dikelompokkan per <code>date_trunc('month', event_ts)::date</code>." },
    { id: "career-03-12", kind: "fix", level: "wawancara", prompt: "Query ini seharusnya menampilkan setiap pelanggan bersegmen Gold (144 orang) beserta jumlah pesanannya di Oktober 2025 (semua status), termasuk yang jumlahnya 0. Ternyata hanya sebagian pelanggan yang muncul. Perbaiki. Kolom: <code>customer_id</code>, <code>jumlah_pesanan</code>.",
      start: `select c.customer_id, count(o.order_id) as jumlah_pesanan
from app.customers as c
left join app.orders as o on o.customer_id = c.customer_id
where c.segment = 'Gold'
  and o.order_ts >= date '2025-10-01' and o.order_ts < date '2025-11-01'
group by c.customer_id`,
      solution: `select c.customer_id, count(o.order_id) as jumlah_pesanan
from app.customers as c
left join app.orders as o
  on o.customer_id = c.customer_id
 and o.order_ts >= date '2025-10-01' and o.order_ts < date '2025-11-01'
where c.segment = 'Gold'
group by c.customer_id`,
      why: "Menurut dokumentasi PostgreSQL, syarat di ON diproses sebelum penggabungan, sedangkan syarat di WHERE sesudahnya. Pelanggan tanpa pesanan Oktober mendapat order_ts NULL dari LEFT JOIN, lalu dibuang oleh syarat tanggal di WHERE. Query awal hanya memberi 43 pelanggan; 101 pelanggan Gold tanpa pesanan Oktober hilang. Syarat tentang tabel kanan dipindah ke ON, syarat tentang tabel kiri (segment) tetap di WHERE. COUNT(o.order_id) memberi 0 untuk mereka.",
      hint: "Syarat tanggal itu milik tabel mana? Pindahkan ke tempat yang diproses sebelum penggabungan." },
    { id: "career-03-13", kind: "py", level: "wawancara", prompt: "Pertanyaan wawancara: \"Ini log pipeline semalam. Ringkas isinya.\" Berkas <code>/kerja/pipeline.log</code> (sudah disiapkan) berisi satu kejadian per baris: tanggal, jam, level, lalu pasangan <code>kunci=nilai</code> dipisah spasi. Ada baris kosong yang harus dilewati. Cetak: (1) jumlah baris per level, satu per baris dengan format <code>LEVEL jumlah</code>, urut abjad; (2) <code>baris extract: N</code>, yaitu jumlah nilai <code>rows</code> di baris INFO yang <code>step</code>-nya diawali <code>extract_</code>; (3) <code>gagal: </code> diikuti nama step yang punya baris ERROR, tanpa dobel, urut abjad, dipisah koma tanpa spasi.",
      setup: `with open("/kerja/pipeline.log", "w", encoding="utf-8") as f:
    f.write("""2025-11-01 02:00:01 INFO step=extract_orders rows=12007
2025-11-01 02:00:04 INFO step=extract_order_items rows=28495
2025-11-01 02:00:07 WARNING step=extract_web_events pesan=coba_ulang_1
2025-11-01 02:00:12 INFO step=extract_web_events rows=23559
2025-11-01 02:00:15 INFO step=extract_payments rows=11715
2025-11-01 02:00:20 ERROR step=load_fact_payment pesan=koneksi_putus
2025-11-01 02:00:21 WARNING step=load_fact_payment pesan=coba_ulang_1
2025-11-01 02:00:30 ERROR step=load_fact_payment pesan=koneksi_putus
2025-11-01 02:00:31 INFO step=load_fact_order_line rows=28495

2025-11-01 02:00:40 INFO step=selesai
""")`,
      start: `jumlah = {}
baris_extract = 0
gagal = set()
with open("/kerja/pipeline.log", encoding="utf-8") as f:
    for baris in f:
        bagian = baris.split()
        print(bagian)
`,
      solution: `jumlah = {}
baris_extract = 0
gagal = set()
with open("/kerja/pipeline.log", encoding="utf-8") as f:
    for baris in f:
        bagian = baris.split()
        if len(bagian) < 4:
            continue
        level = bagian[2]
        isian = {}
        for p in bagian[3:]:
            kunci, nilai = p.split("=")
            isian[kunci] = nilai
        jumlah[level] = jumlah.get(level, 0) + 1
        if level == "INFO" and isian["step"].startswith("extract_"):
            baris_extract = baris_extract + int(isian.get("rows", 0))
        if level == "ERROR":
            gagal.add(isian["step"])

for level in sorted(jumlah):
    print(level, jumlah[level])
print("baris extract:", baris_extract)
print("gagal: " + ",".join(sorted(gagal)))`,
      why: "<code>.split()</code> tanpa pemisah memecah di setiap deretan spasi, dan menurut dokumentasi Python baris kosong menghasilkan list kosong, sehingga syarat <code>len(bagian) &lt; 4</code> melewatinya. Pasangan <code>kunci=nilai</code> diubah menjadi dict supaya kode tidak bergantung pada urutan kolom. Baris <code>step=selesai</code> tidak punya rows, jadi dipakai <code>.get(\"rows\", 0)</code>. Hasilnya ERROR 2, INFO 6, WARNING 2, baris extract 75776, gagal load_fact_payment. Angka rows di log buatan ini sama dengan jumlah baris tabel sumbernya (misalnya 12.007 pesanan). Set membuang nama step yang dobel.",
      hint: "Ambil level dari <code>bagian[2]</code>, ubah <code>bagian[3:]</code> menjadi dict dengan <code>p.split(\"=\")</code>, hitung dengan <code>.get(level, 0) + 1</code>." },
    { id: "career-03-14", kind: "py", level: "wawancara", prompt: "Pertanyaan wawancara: \"Kerjakan deduplikasi ini dengan Python biasa, tanpa pandas.\" Gabungkan <code>/data/app/orders.csv</code> dan <code>/data/raw/orders_batch2.csv</code> dengan <code>csv.DictReader</code>. Simpan satu baris per <code>order_id</code> di sebuah dict: baris dengan <code>updated_at</code> terbaru. Cetak jumlah pesanan unik di baris pertama, lalu jumlah per <code>status</code> dengan format <code>status jumlah</code>, urut abjad menurut status.",
      start: `import csv

terkini = {}
for alamat in ["/data/app/orders.csv", "/data/raw/orders_batch2.csv"]:
    with open(alamat, encoding="utf-8", newline="") as f:
        for baris in csv.DictReader(f):
            terkini[baris["order_id"]] = baris
print(len(terkini))`,
      solution: `import csv

terkini = {}
for alamat in ["/data/app/orders.csv", "/data/raw/orders_batch2.csv"]:
    with open(alamat, encoding="utf-8", newline="") as f:
        for baris in csv.DictReader(f):
            lama = terkini.get(baris["order_id"])
            if lama is None or baris["updated_at"] > lama["updated_at"]:
                terkini[baris["order_id"]] = baris

jumlah = {}
for baris in terkini.values():
    jumlah[baris["status"]] = jumlah.get(baris["status"], 0) + 1
print(len(terkini))
for status in sorted(jumlah):
    print(status, jumlah[status])`,
      why: "Kode awal selalu menimpa dengan baris yang dibaca terakhir, jadi hasilnya bergantung pada urutan berkas, bukan pada waktu perubahan. Bandingkan <code>updated_at</code> lebih dulu. Teks waktu berformat <code>YYYY-MM-DD HH:MM:SS</code> bisa dibandingkan langsung sebagai teks, karena urutan abjadnya sama dengan urutan waktu. Hasilnya 12297 pesanan: cancelled 747, completed 10937, processing 110, returned 334, shipped 169, sama dengan versi SQL di bab Ujian SQL gaya wawancara (ROW_NUMBER per order_id).",
      hint: "Ambil baris lama dengan <code>terkini.get(...)</code>; ganti hanya kalau belum ada atau <code>updated_at</code> baru lebih besar." },
    { id: "career-03-15", kind: "py", level: "wawancara", prompt: "Pertanyaan wawancara: \"Berapa nilai rata-rata pesanan per channel bulan lalu?\" Untuk Oktober 2025 (menurut <code>order_ts</code>), tanpa pesanan berstatus cancelled, hitung dengan pandas untuk setiap <code>channel</code>: jumlah pesanan (<code>pesanan</code>) dan rata-rata nilai per pesanan (<code>rata_rata</code>, dibulatkan ke rupiah bulat dan bertipe int). Nilai pesanan = jumlah <code>qty * unit_price - discount</code> barangnya. Cetak dengan <code>print(hasil.to_string(index=False))</code>; kolom <code>channel</code>, <code>pesanan</code>, <code>rata_rata</code>, urut menurut channel.",
      start: `import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
i = pd.read_csv("/data/app/order_items.csv")
o["order_ts"] = pd.to_datetime(o["order_ts"], format="%Y-%m-%d %H:%M:%S")
okt = o[(o["status"] != "cancelled") & (o["order_ts"] >= "2025-10-01") & (o["order_ts"] < "2025-11-01")]
i["nilai"] = i["qty"] * i["unit_price"] - i["discount"]
g = i.merge(okt[["order_id", "channel"]], on="order_id", how="inner", validate="many_to_one")

hasil = g.groupby("channel").agg(pesanan=("order_id", "size"), rata_rata=("nilai", "mean")).reset_index()
hasil["rata_rata"] = hasil["rata_rata"].round().astype(int)
print(hasil.to_string(index=False))`,
      solution: `import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
i = pd.read_csv("/data/app/order_items.csv")
o["order_ts"] = pd.to_datetime(o["order_ts"], format="%Y-%m-%d %H:%M:%S")
okt = o[(o["status"] != "cancelled") & (o["order_ts"] >= "2025-10-01") & (o["order_ts"] < "2025-11-01")]
i["nilai"] = i["qty"] * i["unit_price"] - i["discount"]
g = i.merge(okt[["order_id", "channel"]], on="order_id", how="inner", validate="many_to_one")

per_pesanan = g.groupby(["order_id", "channel"])["nilai"].sum().reset_index()
hasil = per_pesanan.groupby("channel").agg(pesanan=("order_id", "size"), rata_rata=("nilai", "mean")).reset_index()
hasil["rata_rata"] = hasil["rata_rata"].round().astype(int)
print(hasil.to_string(index=False))`,
      why: "Kode awal menghitung per baris barang: \"pesanan\"-nya sebenarnya jumlah baris barang, dan rata-ratanya rata-rata baris (android 202.723). Jumlahkan dulu per order_id (channel ikut sebagai kunci karena satu pesanan hanya punya satu channel), baru ringkas per channel. Hasilnya android 234 pesanan rata-rata 471.287, ios 120 / 439.402, web 203 / 456.612. Total pesanan 557, sama dengan contoh di bagian Python.",
      hint: "Tambahkan satu langkah: <code>g.groupby([\"order_id\", \"channel\"])[\"nilai\"].sum().reset_index()</code>, lalu ringkas hasil itu per channel." },
    { id: "career-03-16", kind: "explain", level: "wawancara", prompt: "Soal desain model: \"Tim pemasaran TokoKita ingin melihat penjualan bersih per hari, per kategori produk, per kota dan segmen pelanggan <b>pada saat pesanan dibuat</b>, per channel, dan per kode voucher. Rancang star schema-nya.\" Jawab dengan urutan proses bisnis, grain, dimensi, fakta, dan cara membuktikan modelnya benar.",
      model: "Proses bisnis: penjualan barang (isi pesanan). Grain: satu baris per barang di dalam satu pesanan, sama dengan app.order_items (kunci order_id + line_no). Tabel fakta fact_order_line berisi kunci ke dimensi, order_id dan line_no sebagai degenerate dimension, lalu fakta qty, nilai kotor (qty * unit_price), discount, dan nilai bersih; ketiganya additive. Dimensi: dim_date (satu baris per tanggal, untuk per hari, bulan, akhir pekan); dim_product (produk beserta kategori dan kategori induknya, diratakan dari app.categories); dim_customer sebagai SCD tipe 2 dari raw.customer_snapshot, supaya kota dan segmen pada saat pesanan dibuat tetap tercatat, dihubungkan dengan point-in-time join menurut tanggal pesanan. Channel dan voucher_code bernilai sedikit dan tanpa keterangan lain, jadi bisa disimpan langsung di fakta atau digabung menjadi satu junk dimension; voucher kosong diberi nilai \"tanpa voucher\", bukan NULL. Status pesanan ikut disimpan supaya pemakai bisa memilih apakah pesanan cancelled dihitung. Bukti: jumlah baris fakta sama dengan app.order_items, total nilai bersih sama dengan sumbernya, tidak ada kunci dimensi kosong (baris unknown member -1 untuk yang tidak cocok), dan setiap pesanan hanya terhubung ke satu versi pelanggan.",
      hint: "Tetapkan grain sebelum kolom. Kata kunci \"pada saat pesanan dibuat\" menentukan jenis SCD dimensi pelanggan." },
    { id: "career-03-17", kind: "explain", level: "wawancara", prompt: "Soal desain pipeline: \"Rancang pipeline harian yang mengambil data kurir dari sebuah API (berhalaman, kadang gagal) dan data pesanan dari database aplikasi TokoKita, lalu menyiapkannya untuk dashboard pengiriman yang dibuka tim operasional setiap pagi pukul 08.00.\" Bahas kesembilan unsur rubrik: ingest, penyimpanan mentah, transformasi, kualitas, orkestrasi, idempoten, backfill, monitoring, dan biaya.",
      model: "Ingest: API diambil halaman demi halaman sampai habis, dengan coba ulang dan jeda yang makin panjang saat gagal, dan mematuhi batas permintaan; database diambil bertahap dengan watermark updated_at, ditambah jendela mundur beberapa hari untuk menangkap data terlambat. Penyimpanan mentah: setiap tarikan disimpan apa adanya (JSON Lines dari API, Parquet dari database) di lapisan raw dengan folder per tanggal, supaya bisa diproses ulang tanpa memanggil sumber lagi. Transformasi: staging merapikan tipe dan nama, lalu dimensi dan fakta pengiriman, lalu mart harian untuk dashboard, ditulis dengan SQL. Kualitas: kunci unik di staging, tidak ada order_id orphan, freshness (data terbaru tidak lebih tua dari kemarin), uji volume, dan rekonsiliasi jumlah pengiriman dengan database; uji yang gagal menghentikan langkah berikutnya supaya dashboard tidak menampilkan angka salah. Orkestrasi: satu DAG harian, misalnya pukul 05.00, dengan urutan ingest API dan ingest database paralel, lalu transformasi, lalu uji, lalu mart; di Fabric bisa berupa pipeline Data Factory yang dijadwalkan. Idempoten: setiap langkah memuat per tanggal dengan delete-insert dalam satu transaksi atau MERGE, sehingga menjalankan ulang tanggal yang sama tidak menggandakan baris. Backfill: pipeline menerima parameter tanggal, sehingga rentang lama bisa dijalankan ulang dari data mentah. Monitoring: log per langkah dengan jumlah baris, peringatan ke tim kalau gagal atau belum selesai pukul 07.30, dan tanda waktu \"data per\" di dashboard. Biaya: hanya mengambil data baru, membaca kolom yang perlu dari Parquet, dan menjadwalkan sekali sehari karena dashboard hanya dibuka pagi hari.",
      hint: "Jalani rubrik satu per satu. Untuk setiap unsur, sebut keputusannya dan alasannya." },
    { id: "career-03-18", kind: "explain", level: "wawancara", prompt: "Pertanyaan perilaku: <i>\"Tell me about a time you found a problem in the data. What did you do?\"</i> Tulis jawaban dengan metode STAR dalam bahasa Inggris (5–8 kalimat), memakai pengalaman rekonsiliasi di kursus ini. Sebut terus terang bahwa ini proyek latihan. Tambahkan terjemahan singkat bahasa Indonesia kalau membantu.",
      model: "Situation: In a practice data warehouse project, the net sales total from order lines was Rp 5,782,717,000, while the finance report for the same 22 months showed Rp 5,569,431,300. Task: I had to explain the Rp 213,285,700 difference before anyone used the dashboard. Action: I first read the data dictionary and found that finance counts payments actually received, by payment month, including shipping fees. Then I quantified each definition difference with SQL: shipping fees, cancelled orders, unpaid orders, and orders paid in a different month. Result: the unexplained remainder was Rp 0 in all 22 months, and I saved the checks as a reconciliation report in the warehouse so they can be rerun. I learned to confirm what each number means before comparing it. (Terjemahan singkat: di proyek latihan, angka penjualan bersih dan laporan keuangan berbeda Rp 213.285.700; saya membaca kamus data, menghitung empat penyebab dengan SQL, sisa selisih menjadi Rp 0 di 22 bulan, dan pemeriksaannya disimpan sebagai laporan rekonsiliasi.)",
      hint: "Satu atau dua kalimat per huruf STAR. Bagian Result berisi angka dan pelajaran." },
    { id: "career-03-19", kind: "explain", level: "wawancara", prompt: "Pertanyaan penyaringan awal: <i>\"Walk me through a project you've built.\"</i> (Ceritakan langkah demi langkah sebuah proyek yang pernah kamu buat.) Tulis jawaban 5–7 kalimat dalam bahasa Inggris tentang Capstone A: tujuan, susunan lapisan, tabel utama, cara membuktikan hasilnya, dan satu keputusan desain beserta alasannya.",
      model: "I built a small data warehouse for TokoKita, a sample online shop, as the capstone of my data engineering course. The goal was to turn raw application tables into a monthly sales mart that a dashboard could trust. I organised it in layers: staging views as the only entry point from the source tables, then dimensions and fact tables, then the mart. The core tables are dim_date, dim_customer, dim_product, fact_order_line and fact_payment. One design decision was making the customer dimension SCD type 2, because marketing needed the customer's city and segment at the time of each order, not today's values. I proved the results with data quality tests and a reconciliation against the finance report, where every difference was explained. The code and a design decision document are in my GitHub repository. (Terjemahan singkat: proyek gudang data TokoKita berlapis staging, dimensi dan fakta, lalu mart; dimensi pelanggan SCD tipe 2 karena kota dan segmen saat pesanan dibutuhkan; hasil dibuktikan dengan uji kualitas dan rekonsiliasi.)",
      hint: "Urutan: tujuan, susunan, isi utama, satu keputusan dengan alasan, bukti, dan di mana hasilnya bisa dilihat." },
    { id: "career-03-20", kind: "explain", prompt: "Tulis tiga pertanyaan dalam bahasa Inggris yang akan kamu ajukan ke pewawancara untuk posisi data engineer jarak jauh di perusahaan Inggris. Untuk setiap pertanyaan, jelaskan dalam bahasa Indonesia kenapa jawabannya penting bagimu.",
      model: "1) \"What does a typical day look like for a data engineer on this team?\" Jawabannya menunjukkan berapa banyak waktu untuk membangun pipeline baru dan berapa banyak untuk memperbaiki yang rusak. 2) \"How do you find out when a pipeline fails or the data is wrong, and who fixes it?\" Jawabannya menunjukkan apakah ada uji kualitas dan monitoring, dan apakah ada jadwal jaga di luar jam kerja. 3) \"How does the team collaborate across time zones, and which hours overlap?\" Indonesia dan Inggris berbeda beberapa jam, jadi saya perlu tahu jam rapat bersama dan seberapa banyak pekerjaan dilakukan tanpa rapat langsung. Pertanyaan tambahan yang juga disebut National Careers Service: apakah ada pelatihan setelah mulai bekerja, dan kapan saya akan mendapat kabar.",
      hint: "Pilih pertanyaan yang jawabannya akan memengaruhi keputusanmu menerima tawaran, bukan pertanyaan yang jawabannya ada di situs perusahaan." },
  ],
};
