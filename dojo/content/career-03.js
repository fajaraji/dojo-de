// Bab 3 karier: latihan wawancara data engineer (ditulis ulang V07). Bab ini mengulang dan menggabungkan materi kursus; tidak ada perintah baru.
// Sumber: nationalcareers.service.gov.uk (STAR, tips wawancara, wawancara video, pertanyaan umum), postgresql.org/docs/18
// (window function, letak syarat ON dan WHERE), learn.microsoft.com (OVER dan DATEDIFF di T-SQL, Data Factory di Fabric),
// pandas.pydata.org (drop_duplicates), docs.python.org (str.split), gov.uk (pergantian jam). Catatan sumber: docs/riset/2026-11-27-sumber-career-03.md.
// Angka data dihitung dengan tools/query.mjs dan dengan menjalankan kode di Pyodide.
// Pewawancara dan undangannya adalah contoh, bukan proses perusahaan tertentu.
import { drills } from "./soal/career-03.js";

const HARI_ITU = `from app.orders
where order_id between 104487 and 104494`;

export default {
  id: "career-03",
  part: "career",
  title: "Latihan wawancara data engineer",
  topik: "SQL dan Python wawancara, desain model dan pipeline, metode STAR, pertanyaan untuk pewawancara",
  lead: "Undangan wawancara dari perusahaan UK sudah masuk. Di bab ini kamu menjalani satu wawancara dari sapaan sampai pertanyaan balik, dengan kalimat Inggris pendek yang bisa langsung diucapkan.",
  minutes: 200,
  goals: [
    "Memperkirakan volume data, mengerjakan take-home, merancang pipeline di papan tulis, dan menjawab soal SLA serta kegagalan.",
    "Mengenali jenis tahap wawancara data engineer dan menyiapkan diri untuk setiap jenisnya.",
    "Menyelesaikan soal SQL tingkat wawancara di data TokoKita: peringkat per kelompok, retensi, deduplikasi, jeda antarpesanan, total berjalan, dan corong aktivitas (berapa orang yang sampai di setiap tahap, dari melihat sampai membeli).",
    "Menyelesaikan soal Python tingkat wawancara: membaca log, deduplikasi dengan dict, dan rata-rata per pesanan dengan pandas.",
    "Menjawab soal desain star schema dan desain pipeline dengan urutan yang rapi dan rubrik yang lengkap.",
    "Menyusun jawaban pertanyaan perilaku dengan metode STAR dari pengalaman kursus ini, dalam bahasa Inggris.",
    "Menyiapkan pertanyaan untuk pewawancara.",
  ],
  terms: [
    { term: "take-home", def: "Tugas wawancara yang dikerjakan sendiri di rumah dengan batas waktu." },
    { term: "perkiraan volume", def: "Hitungan kasar besar data: baris per hari, dikali jumlah hari, dikali ukuran satu baris." },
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
      title: "Undangannya datang. Apa yang kamu siapkan?",
      isi: [
        `<p>Lamaranmu dibalas. Isinya seperti ini (contoh, karena setiap perusahaan menyusun tahapnya sendiri):</p>
<blockquote class="tiket" lang="en"><b>Alex, hiring manager, email</b><p>We'd like to invite you to a video interview. We'll start with a short chat about you, then some live SQL and Python, a design discussion, and a few questions about how you work. There will be time for your questions at the end.</p></blockquote>
<p>Pengirimnya <i>hiring manager</i>, yaitu manajer yang akan menerima orang baru di timnya. <i>Live SQL and Python</i> berarti <b>live coding</b>: menulis kode langsung di depan pewawancara sambil menjelaskannya. <i>Design discussion</i> adalah soal merancang. <i>How you work</i> menunjuk ke pertanyaan tentang pengalamanmu. Bagian-bagian berikutnya mengikuti urutan email itu.</p>
<div class="tw"><table class="t"><tr><th>Tahap</th><th>Yang diuji</th></tr>
<tr><td>Sapaan dan perkenalan</td><td>Latar belakang, minat, kecocokan dengan lowongan</td></tr>
<tr><td><b>Wawancara teknis</b> SQL dan Python</td><td>Menulis kode yang benar pada data yang belum pernah kamu lihat</td></tr>
<tr><td><b>Desain sistem</b></td><td>Merancang model data dan pipeline, lalu menjelaskan pilihanmu</td></tr>
<tr><td><b>Pertanyaan perilaku</b></td><td>Cara kamu bekerja dan berkomunikasi</td></tr></table></div>
<p>National Careers Service, layanan karier resmi pemerintah Inggris, menyebut wawancara bisa tatap muka, telepon, video, presentasi, atau <i>assessment centre</i> (rangkaian tugas untuk melihat cara kamu bekerja dengan orang lain, menghadapi masalah, dan berkomunikasi). Persiapan yang disarankannya: baca deskripsi pekerjaan dengan teliti, pelajari situs perusahaan, baca ulang CV-mu, siapkan contoh dari pengalamanmu, dan berlatih dengan orang yang kamu percaya.</p>
<p>Untuk wawancara video, ia menyarankan antara lain: coba mikrofon dan perangkat lunaknya lebih dulu, masuk paling lambat setengah jam sebelumnya, pakai komputer atau laptop alih-alih tablet atau ponsel, cari tempat tenang yang cukup terang, letakkan kamera setinggi mata, dan beri jeda di akhir pertanyaan supaya tidak memotong pewawancara. Saran kursus: siapkan juga editor dan database latihan di laptop, karena kamu mungkin diminta berbagi layar.</p>
<p>Bab ini tidak mengajarkan perintah baru; isinya mengulang dan menggabungkan materi sebelumnya, jadi kalau sebuah soal terasa berat, kembali ke bab asalnya. Kalau tahap berikutnya belum jelas, tanyakan ke perekrut. Untuk latihan, pasang batas waktu, misalnya 20 menit per soal SQL, dan ucapkan langkahmu keras-keras. Sesudah soal selesai, baca penjelasan jawabannya dan ulangi yang gagal beberapa hari kemudian.</p>`,
      ],
      cek: {
        q: "Wawancara video mulai pukul 14:00. Kapan dan bagaimana kamu bersiap, menurut saran National Careers Service?",
        opsi: [
          { t: "Masuk pukul 13:59 lewat ponsel, supaya tidak menunggu lama", kenapa: "Halaman itu menyarankan komputer atau laptop, dan masuk jauh lebih awal." },
          { t: "Coba alat lebih dulu, lalu masuk paling lambat pukul 13:30", benar: true, kenapa: "Ada waktu untuk membetulkan mikrofon atau koneksi sebelum pewawancara hadir." },
          { t: "Pasang perangkat lunaknya saat pewawancara sudah menunggu", kenapa: "Masalah pemasangan akan memakan waktu wawancaramu." },
        ],
      },
    },
    {
      title: "\"Tell me about yourself.\" Mulai dari mana?",
      isi: [
        `<p>Layar menyala. Alex menyapa: <i>Hi, thanks for joining. Can you hear me okay?</i> (bisa mendengarku dengan jelas?). Jawab singkat: <i>Yes, I can hear you clearly. Thanks for having me.</i> (ya, jelas. Terima kasih sudah mengundang). Jawaban ini menjawab pertanyaannya lebih dulu, lalu berterima kasih.</p>
<p>Lalu: <i>Tell me about yourself.</i> (ceritakan tentang dirimu). Yang dicari adalah hubunganmu dengan pekerjaan itu, bukan riwayat hidup. Saran kursus: tiga kalimat pendek. Ganti isinya dengan keadaanmu yang sebenarnya.</p>
<div class="tw"><table class="t"><tr><th>Ucapkan</th><th>Artinya</th><th>Kenapa bagus</th></tr>
<tr><td lang="en">I work with SQL and Python.</td><td>Saya bekerja dengan SQL dan Python.</td><td>Langsung ke keahlian yang diminta lowongan.</td></tr>
<tr><td lang="en">I built a practice data warehouse for an online shop.</td><td>Saya membangun gudang data latihan untuk toko daring.</td><td>Ada bukti, dan jujur bahwa itu latihan.</td></tr>
<tr><td lang="en">I'm looking for a remote data engineering role.</td><td>Saya mencari posisi data engineer jarak jauh.</td><td>Alex tahu apa yang kamu cari.</td></tr></table></div>
<p>Dua kalimat lain layak dihafal, karena dipakai sepanjang wawancara:</p>
<div class="tw"><table class="t"><tr><th>Ucapkan</th><th>Artinya dan kapan dipakai</th></tr>
<tr><td lang="en">Could you repeat the question, please?</td><td>Bisakah pertanyaannya diulang? Wajar saat suara terputus, dan lebih baik daripada menebak.</td></tr>
<tr><td lang="en">I haven't used that tool in production, but here's how I'd approach it.</td><td>Saya belum memakai alat itu di sistem sungguhan, tetapi begini cara saya mendekatinya. Jujur, sekaligus menunjukkan cara berpikirmu.</td></tr></table></div>
<p>Alex bisa melanjutkan dengan <i>Walk me through that project.</i> (ceritakan proyek itu langkah demi langkah). Urutan yang mudah diikuti: tujuannya, susunan lapisannya, tabel utamanya, satu keputusan desain beserta alasannya, lalu cara kamu membuktikan hasilnya. Latih di soal di bawah.</p>`,
      ],
      cek: {
        q: "Alex bertanya, \"Have you used Snowflake?\" Kamu belum pernah. Jawaban mana yang paling baik?",
        opsi: [
          { t: "\"Yes, I have used it a lot in my projects.\"", kenapa: "Pertanyaan lanjutan akan membongkarnya, dan jawaban lain ikut diragukan." },
          { t: "\"Not yet. I've used Fabric, and I'd start from there.\"", benar: true, kenapa: "Jujur, lalu menghubungkan dengan alat yang memang kamu kenal." },
          { t: "\"No.\" Lalu diam sampai pertanyaan berikutnya.", kenapa: "Jujur, tetapi Alex tidak mendapat gambaran cara kamu menghadapi alat baru." },
        ],
      },
      latihan: ["career-03-19"],
    },
    {
      title: "SQL: siapa yang membayar ongkir termurah?",
      isi: [
        `<p>Alex membagikan delapan pesanan dari Sabtu, 21 September 2024, dan berkata: <i>Show me the orders with the three lowest shipping fees.</i> (tampilkan pesanan dengan tiga ongkir termurah).</p>`,
        { tabel: `select order_id, channel, status, shipping_fee ${HARI_ITU} order by shipping_fee, order_id` },
        `<p>Jangan mengetik dulu. Ada nilai <b>seri</b>: tiga pesanan sama-sama 9.000. "Tiga" bisa berarti tiga baris atau tiga harga. Kalau kamu menebak, query-nya bisa benar untuk pertanyaan yang salah. Tanyakan dulu:</p>
<div class="tw"><table class="t"><tr><th>Ucapkan</th><th>Artinya dan kenapa bagus</th></tr>
<tr><td lang="en">Can I clarify: three orders, or three different fee values?</td><td>Tiga pesanan, atau tiga nilai ongkir berbeda? Pertanyaan ini menentukan fungsinya.</td></tr>
<tr><td lang="en">Should cancelled orders be included?</td><td>Apakah pesanan batal ikut? Di sini 104492 batal.</td></tr></table></div>
<p>Di soal lain, tanyakan juga apa arti "penjualan" (dengan atau tanpa ongkir) dan tanggal mana yang dipakai, misalnya <code>order_ts</code> (waktu pesan) atau <code>paid_ts</code> (waktu bayar).</p>
<p>Alex menjawab: tiga nilai, semua status ikut. Kamu menyebut <b>grain</b> hasil: <i>One row per order.</i> (satu baris per pesanan), lalu rencanamu: <i>If there are ties, I'd use DENSE_RANK so tied orders are all included.</i> (kalau ada seri, saya pakai DENSE_RANK supaya yang seri ikut semua). Sekarang jalankan tiga fungsi peringkat berdampingan supaya bedanya terlihat:</p>`,
        { sql: `select order_id, shipping_fee,
       row_number() over (order by shipping_fee, order_id) as nomor_baris,
       rank() over (order by shipping_fee) as peringkat,
       dense_rank() over (order by shipping_fee) as peringkat_rapat
${HARI_ITU}
order by shipping_fee, order_id`, note: "<code>dense_rank()</code> tidak meloncat: 0, 9.000, dan 12.000 mendapat 1, 2, 3, sehingga nomor sampai 3 memuat enam pesanan. <code>rank()</code> meloncat dari 2 ke 5, jadi hanya empat pesanan. <code>row_number()</code> memberi tiga baris saja." },
        `<p>Seri juga muncul di harga. Di kategori 13 (Alat Pembersih) ada dua produk seharga 31.900:</p>`,
        { sql: `select product_name, list_price,
       dense_rank() over (order by list_price) as peringkat_rapat
from app.products
where category_id = 13
order by list_price, product_id
limit 5`, note: "Kalau diminta tiga harga termurah, produk yang seri ikut semua, hasilnya empat produk." },
        `<p>Tinggal menyaring. Godaannya menulis <code>where dense_rank() over (...) &lt;= 3</code> (atau <code>where row_number() over (...) &lt;= 3</code>). PostgreSQL menolaknya, karena window function hanya boleh dipakai di daftar SELECT dan di ORDER BY:</p>`,
        { sql: `select order_id, shipping_fee
${HARI_ITU}
  and dense_rank() over (order by shipping_fee) <= 3`, galat: "42P20" },
        `<p>Hitung nomornya di CTE, lalu saring di query luar. Ucapkan: <i>Let me break this into steps with a CTE.</i> (saya pecah jadi beberapa langkah).</p>`,
        { sql: `with bernomor as (
  select order_id, shipping_fee,
         dense_rank() over (order by shipping_fee) as peringkat_rapat
  from app.orders
  where order_id between 104487 and 104494
)
select order_id, shipping_fee, peringkat_rapat
from bernomor
where peringkat_rapat <= 3
order by shipping_fee, order_id` },
        `<p>Terakhir periksa: <i>I'll sanity-check the row count.</i> (saya cek jumlah barisnya). <i>Sanity check</i> berarti pemeriksaan cepat apakah hasilnya masuk akal. Enam baris, sama dengan hitungan di tabel: satu gratis, tiga 9.000, dua 12.000.</p>
<details class="lanjut"><summary>Pola SQL yang perlu dilatih dan bab asalnya</summary><div class="tw"><table class="t"><tr><th>Pola</th><th>Perintah utama</th><th>Bab asal</th></tr>
<tr><td>N teratas per kelompok</td><td>ROW_NUMBER, RANK, DENSE_RANK</td><td>Window function 1</td></tr>
<tr><td>Kohort dan retensi</td><td>ROW_NUMBER atau MIN, LEAD, FILTER</td><td>Analisis waktu</td></tr>
<tr><td>Deduplikasi (membuang baris kembar)</td><td>ROW_NUMBER lalu ambil nomor 1</td><td>Window function 1, Mengubah data dengan aman</td></tr>
<tr><td>Jeda, sesi, rentang berturut-turut</td><td>LAG, total berjalan</td><td>Window function 2</td></tr>
<tr><td>Total berjalan, persen dari total</td><td>SUM() OVER</td><td>Window function 1 dan 2</td></tr>
<tr><td>Termasuk yang nol</td><td>LEFT JOIN, syarat di ON</td><td>JOIN</td></tr></table></div></details>`,
      ],
      cek: {
        q: "Pewawancara meminta \"tepat tiga pesanan termurah, kalau seri pilih nomor pesanan terkecil\". Fungsi mana yang cocok?",
        opsi: [
          { t: "<code>dense_rank()</code> menurut ongkir", kenapa: "Semua yang seri ikut, jadi hasilnya enam baris di data ini." },
          { t: "<code>rank()</code> menurut ongkir", kenapa: "Yang seri mendapat nomor sama, jadi hasilnya empat baris di data ini." },
          { t: "<code>row_number()</code> menurut ongkir, order_id", benar: true, kenapa: "Setiap baris mendapat nomor berbeda, dan order_id memutus seri." },
        ],
      },
      latihan: ["career-03-01", "career-03-02", "career-03-05"],
    },
    {
      title: "\"Tampilkan semua, termasuk yang nol.\"",
      isi: [
        `<p>Alex melanjutkan: <i>For every order that day, show the refunded amount. Show zero if there is none.</i> (untuk setiap pesanan hari itu, tampilkan uang yang dikembalikan, nol kalau tidak ada). Kata <i>every</i> menentukan: hasilnya harus delapan baris. Bandingkan dua letak syarat status:</p>`,
        { judul: "Di mana syarat tentang pembayaran ditaruh?", banding: [
          { nama: "Di WHERE", sql: `select o.order_id, coalesce(sum(p.amount), 0) as dikembalikan
from app.orders as o
left join app.payments as p on p.order_id = o.order_id
where o.order_id between 104487 and 104494
  and p.status = 'refunded'
group by o.order_id
order by o.order_id`, t: "<p>Hanya satu pesanan yang tersisa. WHERE diproses sesudah penggabungan, jadi pesanan tanpa pengembalian ikut terbuang.</p>" },
          { nama: "Di ON", sql: `select o.order_id, coalesce(sum(p.amount), 0) as dikembalikan
from app.orders as o
left join app.payments as p
  on p.order_id = o.order_id
 and p.status = 'refunded'
where o.order_id between 104487 and 104494
group by o.order_id
order by o.order_id`, t: "<p>Delapan baris. Syarat di ON diproses sebelum penggabungan, jadi pesanan tanpa pasangan tetap ada dan mendapat 0 lewat <code>coalesce</code>. Hanya 104492 yang berisi 156.900.</p>" },
        ] },
        `<p>Syarat tentang tabel kanan masuk ke ON. Syarat tentang tabel kiri, di sini nomor pesanan, tetap di WHERE. Saat menjelaskannya, katakan: <i>I put the payment filter in the ON clause, so orders without a refund stay in the result.</i> (syarat pembayaran saya taruh di ON, supaya pesanan tanpa pengembalian tetap muncul). Kalimat ini bagus karena menyebut keputusan sekaligus akibatnya.</p>`,
      ],
      cek: {
        q: "Hasil query \"semua pelanggan beserta jumlah pesanan Oktober\" hanya memuat pelanggan yang pernah memesan di Oktober. Apa yang pertama kamu periksa?",
        opsi: [
          { t: "Apakah syarat tanggal pesanan ada di WHERE", benar: true, kenapa: "Pelanggan tanpa pesanan punya tanggal NULL, lalu dibuang oleh syarat di WHERE." },
          { t: "Apakah hasilnya sudah diurutkan dengan benar", kenapa: "Urutan tidak menambah atau membuang baris." },
          { t: "Apakah COUNT perlu diganti dengan SUM", kenapa: "Itu mengubah angka di baris yang ada, bukan mengembalikan pelanggan yang hilang." },
        ],
      },
      latihan: ["career-03-12"],
    },
    {
      title: "Python: berapa rata-rata nilai pesanan?",
      isi: [
        `<p>Sekarang Python. <i>What was the average order value that day?</i> (berapa rata-rata nilai pesanan hari itu?). Tanyakan dulu: <i>Should I exclude cancelled orders?</i> (pesanan batal dibuang?). Alex menjawab ya, jadi tinggal tujuh pesanan. Soal Python biasanya berupa pengolahan berkas, jadi sebut juga bentuk masukan dan keluarannya, tulis langkah kecil, dan cetak hasil antaranya.</p>
<p>Jebakannya grain. Tabel isi pesanan punya satu baris per barang, sedangkan yang ditanya per pesanan:</p>`,
        { lang: "py", code: `import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
i = pd.read_csv("/data/app/order_items.csv")
hari = o[o["order_id"].between(104487, 104494) & (o["status"] != "cancelled")]

i["nilai"] = i["qty"] * i["unit_price"] - i["discount"]
g = i.merge(hari[["order_id"]], on="order_id", how="inner", validate="many_to_one")
print("baris barang:", len(g), "rata-rata per baris:", round(g["nilai"].mean()))

per_pesanan = g.groupby("order_id")["nilai"].sum()
print("pesanan:", len(per_pesanan), "rata-rata per pesanan:", round(per_pesanan.mean()))`, tebak: "Rata-rata mana yang lebih besar, per baris atau per pesanan?", note: "Nilainya 2.913.300. Dibagi 13 baris hasilnya 224.100, dibagi 7 pesanan 416.186. Yang diminta per pesanan, jadi jumlahkan dulu per <code>order_id</code>, baru dirata-rata." },
        `<p>Di seluruh Oktober 2025 polanya sama: 1.251 baris barang dari 557 pesanan, rata-rata 204.398 per baris dan 459.069 per pesanan, yaitu penjualan bersih 255.701.600 dibagi 557.</p>
<p>Saat menyerahkan jawaban: <i>This is the average per order, not per line item.</i> (ini rata-rata per pesanan, bukan per baris barang). Kalimat itu menunjukkan kamu tahu jebakannya.</p>`,
      ],
      cek: {
        q: "Kamu diminta rata-rata belanja per pelanggan bulan itu. Langkah mana yang benar?",
        opsi: [
          { t: "Panggil mean() pada kolom nilai di tabel barang", kenapa: "Itu rata-rata per baris barang." },
          { t: "Jumlahkan per pesanan, lalu panggil mean()", kenapa: "Itu rata-rata per pesanan. Pelanggan dengan dua pesanan terhitung dua kali." },
          { t: "Jumlahkan per pelanggan, lalu panggil mean()", benar: true, kenapa: "Satu angka per pelanggan dulu, baru dirata-rata. Grain-nya cocok dengan pertanyaan." },
        ],
      },
      latihan: ["career-03-14", "career-03-15"],
    },
    {
      title: "\"Here's a take-home task. You have three hours.\"",
      topik: "take-home: tugas dibawa pulang",
      isi: [
        `<p>Sebelum atau sesudah obrolan, sebagian perusahaan mengirim <b>take-home</b>: tugas yang kamu kerjakan sendiri di rumah dengan batas waktu. Contoh suratnya:</p>
<blockquote class="tiket" lang="en"><b>Alex, hiring manager, email</b><p>Please build a daily sales summary for October 2025. Send us your SQL and a short note on your assumptions. Please spend no more than three hours.</p></blockquote>
<p><i>Assumptions</i> (anggapan) adalah hal yang tidak dijawab di soal lalu kamu putuskan sendiri. <i>No more than three hours</i> berarti mereka menilai pilihanmu, bukan jumlah fiturnya. Urutan kerja yang disarankan: baca dua kali, tulis pertanyaan (kirim kalau masih ada waktu), pakai 2 jam untuk yang diminta, 30 menit untuk memeriksa, 30 menit untuk catatan. Contoh pengerjaannya, mulai dari anggapan:</p>
<div class="tw"><table class="t"><tr><th>Pertanyaan</th><th>Anggapan yang ditulis</th></tr>
<tr><td>Pesanan batal ikut?</td><td>Tidak</td></tr>
<tr><td>Penjualan itu apa?</td><td><code>qty * unit_price - discount</code>, tanpa ongkir</td></tr>
<tr><td>Tanggal yang mana?</td><td><code>order_ts</code>, waktu pesanan dibuat</td></tr></table></div>`,
        { sql: `select o.order_ts::date as tanggal,
       count(distinct o.order_id) as pesanan,
       sum(i.qty * i.unit_price - i.discount) as penjualan
from app.orders as o
join app.order_items as i on i.order_id = o.order_id
where o.status <> 'cancelled'
  and o.order_ts >= date '2025-10-29' and o.order_ts < date '2025-11-01'
group by o.order_ts::date
order by tanggal`, note: "Tiga hari terakhir Oktober, supaya hasilnya pendek di layar. Di jawaban sungguhan, batas tanggalnya 1 Oktober sampai sebelum 1 November. <code>count(distinct ...)</code> perlu karena join ke barang membuat satu pesanan muncul berkali-kali." },
        `<p>Lalu periksa dengan cara lain. Untuk seluruh Oktober, total dari tabel barang tanpa dikelompokkan harus sama dengan jumlah seluruh baris harian:</p>`,
        { sql: `select count(distinct o.order_id) as pesanan,
       sum(i.qty * i.unit_price - i.discount) as penjualan
from app.orders as o
join app.order_items as i on i.order_id = o.order_id
where o.status <> 'cancelled'
  and o.order_ts >= date '2025-10-01' and o.order_ts < date '2025-11-01'` },
        `<p>Terakhir catatannya, pendek dan dalam bahasa Inggris:</p>`,
        { lang: "file", filename: "NOTES.md", code: `## Assumptions
- Cancelled orders are excluded.
- Sales = qty * unit_price - discount. Shipping is not included.
- The order date is order_ts. Time zone is not recorded in the data.

## Checks
- Daily rows add up to the monthly total: Rp 255,701,600 from 557 orders.

## With more time
- Add tests, schedule the query, and confirm the definition with finance.`, note: "Bagian <i>With more time</i> (kalau ada waktu lagi) menunjukkan kamu tahu apa yang belum dikerjakan, tanpa melewati batas tiga jam." },
      ],
      cek: { q: "Tiga jam hampir habis dan ringkasanmu benar, tetapi dashboard yang tadinya kamu rencanakan belum dibuat. Apa yang sebaiknya kamu lakukan?", opsi: [
        { t: "Kirim sekarang, tulis dashboard sebagai langkah lanjutan", benar: true, kenapa: "Batas waktu bagian dari tugas, dan yang diminta sudah jadi." },
        { t: "Lanjutkan sampai malam supaya terlihat rajin", kenapa: "Kamu melewati batas yang diminta, dan yang dinilai bukan banyaknya." },
        { t: "Ganti soal dengan yang lebih mudah dikerjakan", kenapa: "Itu tidak menjawab permintaan mereka." },
      ] },
      latihan: ["career-03-21", "career-03-22"],
    },
    {
      title: "\"Rancang tabel dan pipeline untuk data ini.\"",
      isi: [
        `<p>Alex berkata: <i>Marketing wants daily sales by category and city. Design the tables.</i> (tim pemasaran ingin penjualan harian per kategori dan kota). Saran kursus: jawab dengan urutan desain dimensional.</p>
<ol><li><b>Proses bisnis</b>: penjualan barang.</li>
<li><b>Grain</b>: satu baris per barang di dalam satu pesanan. Tetapkan sebelum memilih kolom. Delapan pesanan tadi menjadi 14 baris.</li>
<li><b>Dimensi</b>: tanggal, produk, pelanggan. Kalau kota saat pesanan dibuat harus tetap tercatat, dimensi pelanggan memakai SCD tipe 2.</li>
<li><b>Fakta</b>: qty, nilai kotor, potongan, nilai bersih. Sebut apakah angkanya boleh dijumlahkan di semua dimensi.</li></ol>
<p>Kalimat pembukanya: <i>First, the grain: one row per order line.</i> (pertama, grain: satu baris per barang pesanan). Tutup dengan cara membuktikannya: jumlah baris dan total cocok dengan sumber (rekonsiliasi), dan tidak ada kunci dimensi kosong.</p>
<p>Istilah Inggris yang akan sering kamu ucapkan di sini: <i>fact table</i> dan <i>dimension table</i>, <i>reconciliation</i> (rekonsiliasi), <i>idempotent</i> (idempoten), <i>backfill</i>, <i>incremental load</i> (load bertahap), <i>late-arriving data</i> (data terlambat), dan <i>data quality test</i> (uji kualitas data).</p>
<h3>Lalu pipelinenya</h3>
<p>Soal <b>desain sistem</b> seperti ini terbuka. Yang dinilai kelengkapan dan alasannya. Pakai sembilan unsur ini sebagai <b>rubrik</b>, daftar periksa jawabanmu:</p>
<div class="tw"><table class="t"><tr><th>Unsur</th><th>Pertanyaan yang harus dijawab</th></tr>
<tr><td>Ingest (pengambilan)</td><td>Bagaimana data diambil dari API (paginasi, coba ulang, batas permintaan) dan database (load penuh atau bertahap dengan watermark)?</td></tr>
<tr><td>Penyimpanan mentah</td><td>Di mana data disimpan persis seperti saat datang (raw atau bronze), supaya bisa diproses ulang?</td></tr>
<tr><td>Transformasi</td><td>Bagaimana dirapikan dan digabung (staging, dimensi, fakta, mart), dengan SQL atau Python?</td></tr>
<tr><td>Kualitas</td><td>Uji apa yang menghentikan pipeline: kunci unik, kunci kosong, orphan, freshness, volume, rekonsiliasi?</td></tr>
<tr><td>Orkestrasi</td><td>Apa yang menjadwalkan langkah dan urutannya (DAG)?</td></tr>
<tr><td>Idempoten</td><td>Kalau dijalankan dua kali untuk tanggal yang sama, apakah hasilnya sama (delete-insert, upsert, MERGE)?</td></tr>
<tr><td>Backfill</td><td>Bagaimana memuat ulang tanggal lama, misalnya karena data terlambat?</td></tr>
<tr><td>Monitoring</td><td>Siapa yang tahu kalau gagal atau terlambat, dan dari mana?</td></tr>
<tr><td>Biaya</td><td>Bagian mana yang paling mahal, dan bagaimana menghematnya (hanya data baru, hanya kolom yang perlu dari Parquet)?</td></tr></table></div>
<p>Kalau lowongan menyebut Fabric, hubungkan unsurnya ke DP-700. Menurut dokumentasi Microsoft, Data Factory di Fabric punya <i>Copy job</i> (salinan penuh, bertahap, dan <i>change data capture</i>, yaitu mengambil perubahan baris dari database sumber), pipeline yang bisa dijadwalkan atau dipicu kejadian, dan integrasi Apache Airflow untuk DAG dengan Python.</p>`,
      ],
      cek: {
        q: "Alex bertanya, \"What happens if the job runs twice for the same day?\" Unsur mana yang ia uji?",
        opsi: [
          { t: "Orkestrasi, karena menyangkut jadwal", kenapa: "Orkestrasi mengatur kapan dan urutan. Pertanyaannya tentang isi tabel sesudah jalan dua kali." },
          { t: "Idempoten, karena hasilnya harus tetap sama", benar: true, kenapa: "Jawab dengan caranya, misalnya delete-insert per tanggal dalam satu transaksi." },
          { t: "Monitoring, karena harus ada yang tahu", kenapa: "Pemberitahuan berguna, tetapi tidak mencegah angka menjadi dobel." },
        ],
      },
      latihan: ["career-03-16", "career-03-17", "career-03-03"],
    },
    {
      title: "\"How big is this data?\" Perkirakan sebelum merancang",
      topik: "perkiraan volume data",
      isi: [
        `<p>Alex bertanya: <i>How much data will this be in a year?</i> (setahun datanya sebesar apa?). Ia tidak minta angka tepat. Ia ingin melihat caramu memperkirakan, karena itu menentukan alat yang pantas dipakai. Rumusnya: <b>perkiraan volume</b> = baris per hari × jumlah hari × ukuran satu baris. Angka awalnya dari data TokoKita:</p>`,
        { tabel: "select 'pesanan' as tabel, count(*) as baris, round(count(*)::numeric / (select count(distinct order_ts::date) from app.orders), 1) as per_hari, round(avg(pg_column_size(o.*))) as byte_per_baris from app.orders as o union all select 'isi pesanan', count(*), round(count(*)::numeric / (select count(distinct order_ts::date) from app.orders), 1), round(avg(pg_column_size(i.*))) from app.order_items as i union all select 'kunjungan halaman', count(*), round(count(*)::numeric / (select count(distinct event_ts::date) from raw.web_events), 1), round(avg(pg_column_size(w.*))) from raw.web_events as w", judul: "Bahan perkiraan", kolom: ["Tabel", "Baris sekarang", "Baris per hari", "Byte per baris"] },
        `<p>Byte adalah satuan ukuran data; satu juta byte kira-kira 1 MB. Kolom terakhir adalah ukuran rata-rata satu baris menurut PostgreSQL, belum termasuk <b>indeks</b> (daftar bantu untuk mencari cepat). Sekarang hitung setahun, bulatkan supaya bisa dihitung di kepala:</p>
<ul><li>Pesanan: sekitar 18 per hari × 365 = 6.500 baris × 84 byte, kurang dari 1 MB.</li>
<li>Isi pesanan: sekitar 43 per hari × 365 = 15.700 baris × 50 byte, kurang dari 1 MB.</li>
<li>Kunjungan halaman: sekitar 393 per hari × 365 = 143.000 baris × 66 byte, sekitar 9 MB.</li></ul>
<p>Totalnya sekitar 10 MB per tahun. Kalikan 1.000 untuk toko yang jauh lebih besar: sekitar 10 GB per tahun (GB kira-kira seribu MB). Itu pun masih muat di satu database. Ucapkan: <i>At this size a single database is enough. I would add a distributed tool only if the volume grew a lot.</i> (di ukuran ini satu database cukup; alat terdistribusi, yaitu yang membagi kerja ke banyak mesin, baru dipakai kalau volumenya tumbuh banyak).</p>
<p>Lengkapi dengan puncak. Rata-rata pesanan sekitar 18 per hari, tetapi hari tersibuk di data ini mencapai 58. Rancang untuk puncaknya, bukan rata-ratanya. Sebut anggapanmu, misalnya "I assume growth of 50% a year" (saya anggap tumbuh 50% setahun).</p>`,
      ],
      cek: { q: "Sebuah sensor mengirim 1 baris per detik, 100 byte per baris. Kira-kira berapa data per hari?", opsi: [
        { t: "Sekitar 9 MB", benar: true, kenapa: "86.400 detik × 100 byte = 8.640.000 byte, sekitar 9 MB." },
        { t: "Sekitar 9 GB", kenapa: "Itu seribu kali terlalu besar." },
        { t: "Sekitar 90 KB", kenapa: "Itu seratus kali terlalu kecil." },
      ] },
      latihan: ["career-03-23", "career-03-24"],
    },
    {
      title: "Alex memberimu papan tulis kosong",
      topik: "merancang pipeline di papan tulis",
      isi: [
        `<p>Alex membuka papan tulis bersama: <i>Design a pipeline that shows sales on a dashboard.</i> Jangan langsung menggambar. Tanya dulu, lalu gambar pelan-pelan sambil bicara.</p>`,
        { judul: "Dari pertanyaan ke gambar", langkah: [
          { t: `<p><b>Tanya.</b> <i>Who uses this, and how fresh must it be?</i> (siapa pemakainya, seberapa segar datanya?) <i>Where does the data come from?</i> <i>How much is there?</i> Jawaban contoh: tim pemasaran, pagi hari, dari database toko dan berkas, kecil.</p>` },
          { t: `<p><b>Gambar sumber dan tujuan dulu.</b></p><pre>database toko ----\\
                   ?  ----> dashboard
berkas kiriman ---/</pre>` },
          { t: `<p><b>Isi lapisannya</b> sambil menyebut alasannya.</p><pre>database toko ---\\
                  raw ---> staging ---> fakta + dimensi ---> dashboard
berkas kiriman --/</pre>` },
          { t: `<p><b>Tambahkan yang menjaga:</b> jadwal harian, tes sesudah transformasi, catatan run dan peringatan. Katakan apa yang terjadi kalau dijalankan dua kali: hasilnya sama.</p><pre>raw ---> staging ---> fakta + dimensi ---> [tes] ---> dashboard
   jadwal harian 01.00   |   catatan run + peringatan bila gagal</pre>` },
          { t: `<p><b>Tutup dengan pilihan yang kamu tolak:</b> <i>I chose daily batches, not streaming, because nobody needs it within minutes.</i> (batch harian, bukan data mengalir terus, karena tidak ada yang butuh dalam hitungan menit).</p>` },
        ] },
        `<p>Kalau tidak yakin, katakan <i>Let me think out loud.</i> (saya pikirkan sambil bicara). Diam lama lebih sulit dinilai daripada jalan pikiran yang kamu ucapkan.</p>`,
      ],
      cek: { q: "Alex meminta rancangan pipeline. Langkah pertama yang paling baik?", opsi: [
        { t: "Tanya pemakai, kesegaran, sumber, dan ukurannya", benar: true, kenapa: "Jawabannya menentukan jadwal, alat, dan bentuk tabel." },
        { t: "Menggambar Kafka dan Spark untuk berjaga-jaga", kenapa: "Alat besar tanpa alasan menambah biaya dan sulit dibela." },
        { t: "Menulis query pertama di papan tulis", kenapa: "Belum jelas apa yang harus dibangun." },
      ] },
      latihan: ["career-03-25"],
    },
    {
      title: "\"Jam tiga pagi pipeline-mu gagal. Lalu apa?\"",
      topik: "SLA, seberapa segar data, kegagalan",
      isi: [
        `<p>Alex menguji hal yang paling sering ditemui di kerja: kegagalan. Pertanyaan pertamanya biasanya tentang <b>SLA</b> (<i>service level agreement</i>, kesepakatan tertulis tentang layanan), misalnya: data pesanan kemarin siap paling lambat pukul 07:00. Itu soal <b>seberapa segar</b> datanya. Cara memeriksa kesegaran: lihat waktu data terbaru.</p>`,
        { sql: `select max(order_ts) as pesanan_terbaru, max(updated_at) as perubahan_terbaru
from app.orders`, note: "Di cerita ini hari ini 31 Oktober 2025, jadi data sampai pukul 23:20 masih segar. Kalau angka terbarunya dua hari lalu, pipeline terlambat walaupun status run-nya sukses." },
        `<div class="tw"><table class="t"><tr><th>Alex bertanya</th><th>Jawab singkat yang baik</th></tr>
<tr><td lang="en">How do you know it failed?</td><td>Run ditandai gagal dan ada peringatan; ada juga pemeriksaan kesegaran supaya "sukses tapi kosong" ketahuan.</td></tr>
<tr><td lang="en">What do you do first?</td><td>Baca log, cari penyebabnya, beri tahu pemakai data bahwa angkanya terlambat.</td></tr>
<tr><td lang="en">Is it safe to rerun?</td><td>Ya, karena load-nya idempoten: hasilnya sama dijalankan sekali atau berkali-kali.</td></tr>
<tr><td lang="en">What if the source changes a column?</td><td>Pemeriksaan data mentah gagal dan transformasi tidak jalan, lalu kamu bicarakan dengan pemilik sumbernya.</td></tr>
<tr><td lang="en">How do you stop it happening again?</td><td>Tambah tes untuk penyebab itu, dan catat di dokumen.</td></tr></table></div>
<p>Jangan janji "tidak akan pernah gagal". Kalimat yang lebih kuat: <i>Failures will happen, so I design to notice them early and rerun safely.</i> (kegagalan pasti terjadi, jadi saya rancang agar cepat ketahuan dan aman diulang).</p>`,
      ],
      cek: { q: "Run pagi ini berstatus sukses, tetapi dashboard masih menampilkan data dua hari lalu. Apa yang paling perlu ditambahkan?", opsi: [
        { t: "Pemeriksaan kesegaran data, bukan hanya status run", benar: true, kenapa: "Status sukses tidak membuktikan ada data baru." },
        { t: "Run tambahan setiap jam tanpa pemeriksaan", kenapa: "Kalau sumbernya kosong, semua run tetap sukses dan tetap basi." },
        { t: "Janji ke pemakai bahwa tidak akan terulang", kenapa: "Tanpa pemeriksaan, tidak ada yang akan tahu lain kali." },
      ] },
      latihan: ["career-03-26", "career-03-27"],
    },
    {
      title: "\"Tell me about a time you found a problem in the data.\"",
      isi: [
        `<p>Alex meminta: ceritakan saat kamu menemukan masalah di data. Ini <b>pertanyaan perilaku</b>, tentang pengalaman nyata. Menurut National Careers Service, <b>metode STAR</b> membantu menjawabnya secara lengkap: <b>Situation</b> (keadaannya), <b>Task</b> (tugasmu), <b>Action</b> (tindakanmu), dan <b>Result</b> (apa yang terjadi karena tindakanmu, dan apa yang kamu pelajari).</p>
<p>Belum pernah bekerja sebagai data engineer? Proyek latihan boleh dipakai, asal disebut terus terang. Contoh dari rekonsiliasi TokoKita:</p>
<div class="tw"><table class="t"><tr><th>Huruf</th><th>Ucapkan</th><th>Artinya dan kenapa bagus</th></tr>
<tr><td>S</td><td lang="en">In a practice project, sales and finance numbers didn't match. The gap was Rp 213,285,700.</td><td>Di proyek latihan, angka penjualan dan keuangan beda Rp 213.285.700. Jujur dan berangka.</td></tr>
<tr><td>T</td><td lang="en">My job was to explain the gap.</td><td>Tugas saya menjelaskan selisihnya. Jelas dan pendek.</td></tr>
<tr><td>A</td><td lang="en">I checked what each number meant. Then I measured each cause with SQL.</td><td>Saya cek arti tiap angka, lalu ukur tiap penyebab dengan SQL. Tindakannya bisa diperiksa.</td></tr>
<tr><td>R</td><td lang="en">Nothing was left unexplained. I learned to confirm definitions before comparing.</td><td>Tidak ada sisa. Saya belajar memastikan definisi dulu. Ada hasil dan pelajaran.</td></tr></table></div>
<p>Angkanya: nilai barang pesanan Rp 5.782.717.000, laporan keuangan 22 bulan Rp 5.569.431.300. Selisih totalnya punya tiga penyebab: ongkos kirim, pesanan batal, dan pesanan belum dibayar. Penyebab keempat, bulan pencatatan yang berbeda, hanya menggeser angka dari satu bulan ke bulan lain. Sisanya Rp 0 di 22 dari 22 bulan. Ganti cerita ini dengan pekerjaanmu kalau sudah punya.</p>
<p>Halaman STAR itu juga menyarankan contoh yang singkat dan langsung ke inti, dari pekerjaan, rumah, atau kegiatan sukarela; diucapkan seperti bercakap supaya tidak terdengar hafalan; dan siap untuk pertanyaan lanjutan.</p>`,
      ],
      cek: {
        q: "Jawaban temanmu berhenti di \"Then I wrote some SQL queries.\" Apa yang hilang menurut STAR?",
        opsi: [
          { t: "Result: apa hasilnya dan pelajarannya", benar: true, kenapa: "Pewawancara belum tahu apakah masalahnya selesai." },
          { t: "Situation: daftar alat yang dikuasai", kenapa: "Situation adalah keadaan yang dihadapi, bukan daftar alat." },
          { t: "Task: seluruh isi query yang ditulis", kenapa: "Task adalah tugasmu. Isi query baru dibahas kalau ditanya." },
        ],
      },
      latihan: ["career-03-04", "career-03-18"],
    },
    {
      title: "\"Do you have any questions for us?\"",
      isi: [
        `<p>Alex menutup dengan pertanyaan itu: ada yang mau kamu tanyakan? Jawaban "tidak ada" membuang kesempatan untuk tahu seperti apa pekerjaannya. National Careers Service menyarankan menulis pertanyaan lebih dulu, misalnya seperti apa rasanya bekerja di sana, isi hari kerja biasa, perkembangan perusahaan beberapa tahun ke depan, dan pelatihan sesudah mulai bekerja. Kamu juga boleh bertanya kapan akan dihubungi lagi.</p>
<p>Untuk posisi data engineer jarak jauh, saran kursus ini:</p>
<div class="tw"><table class="t"><tr><th>Ucapkan</th><th>Artinya</th><th>Kenapa bagus</th></tr>
<tr><td lang="en">What does your data stack look like today?</td><td>Alat apa saja yang dipakai sekarang? (<i>data stack</i>: kumpulan alat data)</td><td>Kamu tahu apa yang akan dikerjakan sehari-hari.</td></tr>
<tr><td lang="en">How do you find out when data is wrong?</td><td>Bagaimana tim tahu datanya salah?</td><td>Menunjukkan kamu peduli pada kualitas data.</td></tr>
<tr><td lang="en">How does the team work across time zones?</td><td>Bagaimana tim bekerja lintas zona waktu?</td><td>Menentukan jam kerjamu dari Indonesia.</td></tr></table></div>
<p>Soal jam, menurut GOV.UK jam di Inggris dimajukan 1 jam pada Minggu terakhir Maret (masa British Summer Time), lalu dimundurkan ke Greenwich Mean Time pada Minggu terakhir Oktober. Jadi selisihnya dengan WIB berubah dua kali setahun, dan jam kerja bersama perlu dicek ulang.</p>
<p>Pilih dua atau tiga yang jawabannya benar-benar ingin kamu ketahui. Lalu tutup: <i>Thank you for your time. I enjoyed the SQL exercise.</i> (terima kasih atas waktunya, saya senang dengan latihan SQL-nya). Sebutkan hanya hal yang memang terjadi.</p>`,
      ],
      cek: {
        q: "Lowongannya jarak jauh, dan kamu hanya bisa bekerja sampai pukul 22:00 WIB. Pertanyaan mana yang paling perlu kamu ajukan?",
        opsi: [
          { t: "Apakah kantor perusahaan punya ruang rapat besar?", kenapa: "Untuk kerja jarak jauh, jawabannya tidak mengubah apa pun bagimu." },
          { t: "Jam berapa tim harus daring bersama?", benar: true, kenapa: "Jawabannya menentukan apakah jadwalmu cocok, termasuk sesudah jam Inggris berubah." },
          { t: "Berapa banyak baris di tabel terbesar kalian?", kenapa: "Menarik, tetapi tidak menjawab apakah kamu bisa mengikuti jam kerjanya." },
        ],
      },
      latihan: ["career-03-20"],
    },
    {
      title: "Besok wawancaranya. Bab mana yang diulang malam ini?",
      topik: "peta ulangan dari iklan lowongan",
      isi: [
        `<p>Buka lagi iklannya, lalu garis bawahi setiap alat dan cara kerja yang disebut. Cocokkan dengan tabel ini. Kamu tidak perlu mengulang semuanya. Ambil tiga baris yang paling sering disebut di iklan, ditambah satu baris yang paling membuatmu ragu.</p>
<div class="tw"><table class="t"><tr><th>Iklan menyebut</th><th>Ulang bab</th><th>Siapkan jawaban tentang</th></tr>
<tr><td>SQL, <i>query performance</i> (kecepatan query)</td><td><a href="#sql-06">JOIN</a>, <a href="#sql-09">window function</a>, <a href="#sql-19">tabel besar</a></td><td>query yang pernah kamu percepat, dan bagaimana mengukurnya</td></tr>
<tr><td><i>Data modelling</i>, <i>data warehouse</i></td><td><a href="#model-02">desain dimensional</a>, <a href="#model-03">dimensi</a>, <a href="#model-08">dimensi yang lebih rumit</a></td><td>satu baris fakta di proyekmu mewakili apa</td></tr>
<tr><td>Python, PySpark</td><td><a href="#py-08">Python di kode produksi</a>, <a href="#py-10">Python dan database</a>, <a href="#cloud-07">PySpark sehari-hari</a></td><td>cara memuat ulang tanpa baris dobel</td></tr>
<tr><td>ETL, Airflow, dbt</td><td><a href="#pipe-01">pipeline ETL</a>, <a href="#pipe-03">Airflow</a>, <a href="#pipe-06">dbt lanjutan</a></td><td>apa yang terjadi kalau job yang sama jalan dua kali</td></tr>
<tr><td>Azure, Data Factory, Fabric</td><td><a href="#cloud-08">Azure</a>, <a href="#cloud-05">Fabric</a>, <a href="#fabric-01">mengenal Fabric</a></td><td>kapan memilih lakehouse, kapan warehouse</td></tr>
<tr><td>AWS, Databricks, Snowflake, BigQuery</td><td><a href="#cloud-11">AWS</a>, <a href="#cloud-09">Databricks</a>, <a href="#cloud-10">Snowflake dan BigQuery</a></td><td>padanannya di alat yang sudah kamu kuasai</td></tr>
<tr><td>Kafka, streaming, CDC</td><td><a href="#adv-01">streaming</a>, <a href="#adv-07">Kafka di produksi</a></td><td>beda waktu kejadian dan waktu datanya tiba</td></tr>
<tr><td>CI/CD, Terraform, DevOps</td><td><a href="#pipe-05">CI</a>, <a href="#adv-03">Terraform</a>, <a href="#adv-05">merilis perubahan</a></td><td>bagaimana perubahan sampai ke produksi, dan bagaimana mundurnya</td></tr>
<tr><td><i>Data quality</i>, <i>governance</i>, GDPR</td><td><a href="#pipe-09">kualitas data</a>, <a href="#adv-04">tata kelola</a>, <a href="#kerja-03">privasi dan hukum</a></td><td>langkahmu saat pelanggan meminta datanya dihapus</td></tr>
<tr><td>Power BI, <i>analytics</i></td><td><a href="#bi-01">Power BI dan DAX</a>, <a href="#model-07">model untuk BI</a>, <a href="#kerja-04">analitik dan statistik</a></td><td>kenapa angka laporan berbeda dengan sumbernya</td></tr>
<tr><td>AI, <i>machine learning</i></td><td><a href="#adv-06">data untuk AI</a></td><td>apa itu kebocoran data saat menyiapkan data latih</td></tr>
<tr><td>Agile, <i>stakeholders</i>, <i>on-call</i> (giliran jaga)</td><td><a href="#kerja-02">dari permintaan menjadi produk</a>, <a href="#kerja-01">menjaga layanan</a></td><td>satu kejadian nyata: situasinya, tindakanmu, hasilnya</td></tr></table></div>
<p>Kolom terakhir dilatih dengan suara, dalam bahasa Inggris, satu menit per baris. Kalau kamu tersendat, baru buka babnya. Waktumu jadi terpakai untuk bagian yang memang belum lancar.</p>
<aside class="kerja"><p>Iklan sering memisahkan <i>required</i> (wajib) dan <i>nice to have</i> (nilai tambah). Dahulukan yang wajib. Untuk yang nilai tambah, cukup siapkan satu kalimat jujur: apa yang sudah kamu pelajari, dan apa yang belum pernah kamu kerjakan.</p></aside>`,
      ],
      cek: {
        q: "Iklannya menyebut SQL tiga kali, Airflow dua kali, dan Kafka satu kali di bagian nice to have. Malam ini kamu punya dua jam. Apa yang diulang lebih dulu?",
        opsi: [
          { t: "SQL dan Airflow, lalu satu kalimat jujur tentang Kafka", benar: true, kenapa: "Yang berulang kali disebut paling mungkin ditanyakan, dan Kafka hanya nilai tambah." },
          { t: "Kafka, karena itu yang paling sulit dan paling belum dikuasai", kenapa: "Dua jam tidak cukup untuk menguasainya, dan iklan tidak mewajibkannya." },
          { t: "Semua bab dari awal supaya tidak ada yang terlewat", kenapa: "Dua jam sudah habis sebelum sampai ke bagian yang paling mungkin ditanyakan." },
        ],
      },
    },
    {
      title: "Simulasi 45 menit: semua tahap sekaligus",
      topik: "simulasi wawancara",
      isi: [
        `<p>Sekarang gabungkan semuanya tanpa membuka halaman di atas. Siapkan penghitung waktu dan rekam suaramu. Kalau ada teman, minta ia menjadi Alex.</p>
<div class="tw"><table class="t"><tr><th>Menit</th><th>Bagian</th><th>Yang kamu kerjakan</th></tr>
<tr><td>0 sampai 5</td><td>Perkenalan</td><td>Jawab <i>Tell me about yourself</i> dalam tiga kalimat</td></tr>
<tr><td>5 sampai 20</td><td>SQL</td><td>Satu soal peringkat: tanyakan seri, sebut grain, tulis, periksa</td></tr>
<tr><td>20 sampai 30</td><td>Rancangan</td><td>Papan tulis: tanya dulu, gambar, perkirakan volume, jawab soal kegagalan</td></tr>
<tr><td>30 sampai 40</td><td>Perilaku</td><td>Satu cerita STAR</td></tr>
<tr><td>40 sampai 45</td><td>Pertanyaanmu</td><td>Dua pertanyaan dan ucapan terima kasih</td></tr></table></div>
<p>Sesudah itu dengarkan rekamanmu dan beri tanda: apakah kamu bertanya sebelum menulis, apakah setiap angka punya asal, apakah ada jawaban "tidak tahu" yang jujur, dan apakah kalimat Inggrismu pendek. Pilih satu hal saja untuk diperbaiki pada latihan berikutnya.</p>`,
      ],
      cek: { q: "Di simulasi kamu buntu di soal SQL selama lima menit. Apa yang paling berguna?", opsi: [
        { t: "Ucapkan apa yang sudah kamu tahu dan di mana macetnya", benar: true, kenapa: "Pewawancara bisa menilai cara berpikirmu dan memberi petunjuk." },
        { t: "Diam sampai jawabannya muncul sendiri", kenapa: "Pewawancara tidak bisa menilai apa yang tidak diucapkan." },
        { t: "Lompat ke soal lain tanpa memberi tahu", kenapa: "Itu membingungkan dan membuang konteks." },
      ] },
      latihan: ["career-03-28", "career-03-29"],
    },
  ],
  perintah: [
    { kelompok: "Peringkat dan penyaringan", bentuk: "row_number() over (partition by kolom order by kolom)\nrank() over (order by kolom)\ndense_rank() over (order by kolom)", arti: "Memberi nomor atau peringkat. Seri: row_number beda, rank meloncat, dense_rank tidak." },
    { bentuk: "with nama as (select ... dense_rank() over (...) as r from tabel)\nselect * from nama where r <= 3", arti: "Menyaring hasil window function di query luar, karena tidak boleh di WHERE." },
    { kelompok: "Menggabungkan", bentuk: "tabel left join lain on kunci and syarat_tabel_kanan", arti: "Syarat tabel kanan di ON supaya baris tanpa pasangan tetap ada." },
    { bentuk: "coalesce(sum(kolom), 0)", arti: "Mengganti NULL dengan nol pada hasil penjumlahan." },
    { bentuk: "count(distinct kolom)", arti: "Menghitung nilai berbeda, misalnya pesanan setelah join ke barang." },
    { bentuk: "select max(kolom_waktu) from tabel", arti: "Memeriksa kesegaran data." },
    { kelompok: "pandas", bentuk: "a.merge(b, on=\"kunci\", how=\"inner\", validate=\"many_to_one\")\ndf.groupby(\"kunci\")[\"nilai\"].sum()", arti: "Menggabung dengan pemeriksaan bentuk hubungan, lalu menjumlahkan per grain sebelum dirata-rata.", lain: true },
  ],
  tsql: [
    { pg: "row_number() / rank() / dense_rank() over (partition by … order by …)", tsql: "sama", note: "Di T-SQL, fungsi peringkat juga dipakai dengan OVER. Menurut dokumentasi Microsoft, fungsi peringkat tidak menerima ROWS atau RANGE." },
    { pg: "sum(x) over (order by tanggal)", tsql: "sama", note: "Tanpa ROWS atau RANGE, frame bawaannya RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, sama seperti di PostgreSQL." },
    { pg: "tgl - sebelumnya (dua nilai date)", tsql: "DATEDIFF(day, sebelumnya, tgl)", note: "DATEDIFF menghitung jumlah batas datepart (di sini: pergantian hari) yang dilewati dari tanggal awal ke tanggal akhir." },
    { pg: "order_ts + interval '30 days'", tsql: "DATEADD(day, 30, order_ts)", note: "Di T-SQL, menambah satuan waktu ditulis dengan DATEADD(satuan, angka, tanggal), seperti contoh DATEADD(day, 1, SYSDATETIME()) di dokumentasi Microsoft." },
  ],
  summary: [
    "Setiap perusahaan menyusun tahap wawancaranya sendiri. Latih setiap jenis: perkenalan, SQL, Python, desain model, desain pipeline, dan pertanyaan perilaku.",
    "Saat live coding: tanyakan definisi, sebut grain, tulis per langkah dengan CTE, lalu periksa hasilnya dengan hitungan sederhana.",
    "Window function hanya boleh di daftar SELECT dan ORDER BY; saring nomornya di query luar. RANK memberi loncatan setelah nilai seri, DENSE_RANK tidak.",
    "Syarat tabel kanan LEFT JOIN yang ditaruh di WHERE membuang baris tanpa pasangan; taruh di ON.",
    "Rata-rata harus dihitung pada grain yang diminta: jumlahkan per pesanan dulu, baru dirata-rata.",
    "Desain model: proses bisnis, grain, dimensi, fakta, lalu cara membuktikannya. Desain pipeline: ingest, penyimpanan mentah, transformasi, kualitas, orkestrasi, idempoten, backfill, monitoring, biaya.",
    "STAR: Situation, Task, Action, Result (termasuk apa yang kamu pelajari). Pakai cerita dengan angka yang bisa kamu buktikan.",
    "Take-home: kerjakan yang diminta dalam batas waktunya, tulis anggapan dan cara memeriksanya.",
    "Sebelum merancang, tanya pemakai, kesegaran, sumber, dan ukuran. Perkirakan volume dari baris per hari × ukuran baris, dan lihat puncaknya.",
    "Saat ditanya kegagalan: cara mengetahuinya, langkah pertama, aman diulang, dan cara mencegah terulang. Sukses belum tentu segar.",
    "Siapkan dua atau tiga pertanyaan untuk pewawancara yang jawabannya benar-benar ingin kamu ketahui.",
  ],
  drills,
};
