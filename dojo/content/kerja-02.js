// Bagian kerja di tim data, bab 2: dari permintaan menjadi produk data.
// Kasus: Jumat 31 Oktober 2025, manajer pemasaran bertanya "bagaimana keadaan pelanggan kita?" (cerita karangan).
// Daftar klaim dan URL: docs/riset/2026-12-28-sumber-kerja-02.md. Angka data dihitung dengan tools/query.mjs.
import { drills, SIAP_TIKET } from "./soal/kerja-02.js";

const SEBUTAN_TIKET = "tabel <code>tiket</code> (12 tiket papan kerja contoh)";

const STORY = `Title: Weekly list of customers who stopped ordering

As a marketing manager
I want a weekly list of customers who have not ordered for 90 days
So that I can send them an offer before we lose them

Acceptance criteria (it is done when):
1. The list contains only customers with at least one non-cancelled order.
2. No customer on the list ordered in the last 90 days.
3. Each row shows customer id, island, and last order date.
4. The list is ready every Monday by 09:00 UK time.
5. Names, emails and phone numbers are not included.`;

const SCOPE = `In scope:  weekly list, 90-day rule, island filter
Out of scope (for now):  sending emails, predicting who will leave,
                         dashboards for other teams
Assumptions:  orders are complete up to the previous day
Open question:  should returned orders count as activity?`;

const ONE_PAGE = `Decision needed by: 7 November
Question: should we build the weekly list ourselves or use the CRM tool?

Option A - our own SQL job
  + uses data we already trust, cheaper after about 2 years
  - someone has to maintain it, no email sending

Option B - CRM segment feature
  + marketing can edit it themselves, sends the email too
  - monthly fee, customer data copied to another system, harder to leave

Recommendation: A for now. Review in 6 months, or earlier if marketing
needs to send from the same tool.
Risk if we are wrong: we rebuild in the CRM later, about one sprint of work.`;

export default {
  id: "kerja-02",
  part: "kerja",
  title: "Dari permintaan menjadi produk data",
  topik: "kebutuhan, user story, kriteria diterima, ruang lingkup, prototipe, MVP, Scrum, Kanban, estimasi, TCO, build vs buy, keberlanjutan, remote, aksesibilitas, lifecycle",
  lead: "Sebuah permintaan sependek satu kalimat datang dari tim pemasaran. Di bab ini kamu mengubahnya menjadi sesuatu yang bisa dikerjakan, diuji, dirilis, dan suatu hari dimatikan.",
  minutes: 120,
  goals: [
    "Menggali kebutuhan dari permintaan yang kabur dan menuliskannya sebagai user story dengan kriteria diterima yang bisa diuji.",
    "Membatasi ruang lingkup, memilih antara prototipe, proof of concept, dan MVP, serta memperkirakan kapan selesai dengan jujur.",
    "Menjelaskan Scrum dan Kanban dan membaca ukuran alur kerja.",
    "Membandingkan membuat dan membeli dengan total biaya, dan menulisnya sebagai satu halaman trade-off.",
    "Bekerja jarak jauh dengan tim Inggris, membuat laporan yang bisa dibaca semua orang, dan mempensiunkan produk data dengan sopan.",
  ],
  terms: [
    { term: "stakeholder", def: "Orang yang berkepentingan dengan hasil kerjamu: yang meminta, yang memakai, yang membayar, atau yang terdampak." },
    { term: "requirement", def: "Kebutuhan: hal yang harus dipenuhi hasil kerja." },
    { term: "user story", def: "Kebutuhan yang ditulis dari sudut pemakai: sebagai siapa, mau apa, supaya apa." },
    { term: "acceptance criteria", def: "Kriteria diterima: daftar hal yang bisa diperiksa untuk menyatakan pekerjaan selesai." },
    { term: "ruang lingkup", def: "Batas apa yang termasuk dan tidak termasuk dalam pekerjaan ini (scope)." },
    { term: "prototype", def: "Prototipe: tiruan cepat untuk menguji bentuk atau alur sebelum dibangun sungguhan." },
    { term: "proof of concept", def: "Percobaan kecil untuk membuktikan sesuatu bisa dilakukan secara teknis." },
    { term: "MVP", def: "Minimum viable product: versi terkecil yang sudah berguna bagi pemakai sungguhan." },
    { term: "Agile", def: "Cara bekerja dalam potongan kecil, sering meminta umpan balik, dan menyesuaikan rencana." },
    { term: "Scrum", def: "Kerangka kerja tim yang bekerja dalam sprint, dengan peran dan acara tetap." },
    { term: "sprint", def: "Periode kerja tetap di Scrum, paling lama satu bulan." },
    { term: "Kanban", def: "Cara mengelola alur kerja di papan dengan membatasi pekerjaan yang berjalan." },
    { term: "backlog", def: "Daftar pekerjaan yang belum dikerjakan, diurutkan menurut prioritas." },
    { term: "WIP", def: "Work in progress: pekerjaan yang sudah dimulai tetapi belum selesai." },
    { term: "total cost of ownership", def: "TCO: semua biaya selama sesuatu dipakai, bukan hanya harga awal." },
    { term: "net zero", def: "Keadaan emisi gas rumah kaca yang dihasilkan sebanding dengan yang dihilangkan." },
    { term: "jejak karbon", def: "Perkiraan jumlah gas rumah kaca akibat sebuah kegiatan, dinyatakan dalam setara karbon dioksida (CO2e)." },
    { term: "aksesibilitas", def: "Sejauh mana semua orang, termasuk penyandang disabilitas, bisa memakai sesuatu." },
    { term: "decommission", def: "Mematikan dan membongkar sistem atau produk dengan teratur." },
  ],
  introduces: [],
  sections: [
    {
      title: "\"Bisa tunjukkan bagaimana keadaan pelanggan kita?\"",
      topik: "stakeholder, menggali kebutuhan",
      isi: [
        `<p>Jumat, 31 Oktober 2025. Manajer pemasaran menulis satu kalimat ke tim data:</p>
<blockquote class="tiket" lang="en"><b>Marketing manager, chat</b><p>Can you show us how customers are doing?</p></blockquote>
<p>Artinya "bisa tunjukkan keadaan pelanggan kita?". Kalimat ini belum bisa dikerjakan: "keadaan" bisa berarti jumlah, belanja, keluhan, atau yang pergi. Kalau langsung membuat sesuatu, besar kemungkinan salah.</p>
<p>Orang yang berkepentingan dengan hasilnya disebut <b>stakeholder</b>: peminta, pemakai, yang membayar, dan yang terdampak. Di sini peminta adalah manajer pemasaran. Pemakai bisa timnya, dan tim yang menjaga data pelanggan ikut berkepentingan.</p>
<p>Sebelum membuat apa pun, tanyakan lima hal:</p>
<div class="tw"><table class="t"><tr><th>Pertanyaan (kirim dalam bahasa Inggris)</th><th>Mencari apa</th></tr>
<tr><td><i>Which decision will this help you make?</i></td><td>Tujuan. Tanpa keputusan, laporan hanya dibaca sekali.</td></tr>
<tr><td><i>Who will use it, and how often?</i></td><td>Pemakai dan frekuensi.</td></tr>
<tr><td><i>What do you do today without it?</i></td><td>Cara sekarang dan yang menyakitkan.</td></tr>
<tr><td><i>What does "active" mean for you?</i></td><td>Definisi.</td></tr>
<tr><td><i>When do you need it, and why that date?</i></td><td>Tenggat yang nyata.</td></tr></table></div>
<p>Balasan manajer: ia ingin mengirim tawaran ke pelanggan yang hampir pergi. Sekarang ada keputusan yang dilayani, dan pertanyaan "keadaan" berubah menjadi satu daftar yang jelas.</p>`,
      ],
      cek: {
        q: "Peminta bilang: \"Buatkan dashboard penjualan.\" Apa langkah pertama?",
        opsi: [
          { t: "Tanyakan keputusan apa yang akan diambil dengannya", benar: true, kenapa: "Itu menentukan ukuran, rincian, dan apakah dashboard memang bentuk yang tepat." },
          { t: "Pilih warna dan jenis grafik supaya cepat terlihat hasil", kenapa: "Bentuk dikerjakan sesudah tahu isinya." },
          { t: "Muat semua tabel supaya apa pun bisa ditampilkan", kenapa: "Banyak data tanpa arah memperlambat dan menambah risiko data pribadi tersebar." },
        ],
      },
      latihan: ["kerja-02-01"],
    },
    {
      title: "Berapa pelanggan \"aktif\"? Tergantung siapa yang kamu tanya",
      topik: "requirement, definisi",
      isi: [
        `<p>Manajer bilang: "kirim ke yang tidak aktif". Berapa orang yang aktif? Hitung dengan beberapa batas waktu. Data berhenti 31 Oktober 2025:</p>`,
        { sql: `select d.hari, count(distinct o.customer_id) as pelanggan_aktif
from (values (30), (60), (90), (180)) as d(hari)
join app.orders as o
  on o.order_ts >= timestamp '2025-11-01' - d.hari * interval '1 day'
 and o.status <> 'cancelled'
group by d.hari
order by d.hari;`, note: "Dari 428 sampai 1185 orang, tergantung batasnya. Tidak ada yang salah hitung. Yang belum disepakati adalah arti \"aktif\"." },
        `<p>Kebutuhan (<b>requirement</b>) adalah hal yang harus dipenuhi. Dua jenisnya sering ditanyakan:</p>
<ul><li><b>Fungsional</b>: apa yang dilakukan, misalnya "daftar berisi pelanggan yang tidak memesan 90 hari".</li>
<li><b>Nonfungsional</b>: bagaimana mutunya, misalnya siap Senin pukul 09.00, tanpa data pribadi, selesai dalam lima menit.</li></ul>
<p>Yang nonfungsional sering terlupa, padahal menentukan rancangan. Catat setiap definisi yang disepakati beserta tanggal dan nama yang menyetujui, supaya bulan depan tidak diperdebatkan lagi.</p>`,
      ],
      cek: {
        q: "Dua laporan menampilkan jumlah pelanggan aktif yang berbeda. Apa yang diperiksa lebih dulu?",
        opsi: [
          { t: "Apakah keduanya memakai definisi aktif yang sama", benar: true, kenapa: "Batas waktu dan perlakuan pesanan batal mengubah angka jauh sebelum ada kesalahan query." },
          { t: "Mana yang angkanya lebih besar", kenapa: "Angka yang lebih besar belum tentu benar. Bisa saja ia memakai batas waktu yang lebih longgar." },
          { t: "Apakah salah satunya memakai warna berbeda", kenapa: "Warna hanya mengubah tampilan. Angka yang dihitung tetap sama." },
        ],
      },
      latihan: ["kerja-02-02"],
    },
    {
      title: "Menulis permintaan itu supaya bisa diuji",
      topik: "user story, acceptance criteria",
      isi: [
        `<p>Obrolan di chat mudah hilang. Tulis hasilnya sebagai <b>user story</b>: kebutuhan dari sudut pemakai, berbentuk <i>As a</i> (sebagai siapa), <i>I want</i> (mau apa), <i>So that</i> (supaya apa). Panduan layanan digital pemerintah Inggris memakai bentuk ini dan membolehkan bentuk lain asal pelaku, kebutuhan, dan tujuannya jelas.</p>
<p>Tambahkan <b>acceptance criteria</b> (kriteria diterima), yaitu daftar yang menentukan kapan pekerjaan dianggap selesai, sering diawali <i>it's done when</i>. Setiap butir harus bisa dijawab ya atau tidak.</p>`,
        { lang: "file", filename: "user-story.md", code: STORY, note: "Butir 5 datang dari prinsip data pribadi: daftar untuk mengirim tawaran cukup memakai nomor pelanggan, dan pengiriman dilakukan sistem yang memang boleh membaca kontaknya." },
        `<p>Kriteria yang bagus bisa diubah menjadi query pemeriksa. Contoh butir 2: tidak ada pelanggan di daftar yang memesan dalam 90 hari. Hasil yang benar adalah nol:</p>`,
        { sql: `with daftar as (
  select customer_id, max(order_ts) as terakhir
  from app.orders
  where status <> 'cancelled'
  group by customer_id
  having max(order_ts) < timestamp '2025-11-01' - interval '90 days'
)
select count(*) as di_daftar,
       count(*) filter (where terakhir >= timestamp '2025-11-01' - interval '90 days') as melanggar_butir_2
from daftar;`, note: "Ada 536 pelanggan di daftar dan 0 yang melanggar. Pemeriksaan ini bisa dijalankan setiap minggu." },
        `<p>Cerita yang butuh lebih dari beberapa minggu disebut <i>epic</i> (cerita besar). Pecah menjadi beberapa cerita yang masing-masing berguna.</p>`,
      ],
      cek: {
        q: "Kriteria mana yang paling baik?",
        opsi: [
          { t: "Daftar siap tiap Senin pukul 09.00 waktu London", benar: true, kenapa: "Bisa diperiksa, dengan hari, jam, dan zona waktu yang jelas." },
          { t: "Daftar cepat tersedia untuk tim pemasaran", kenapa: "\"Cepat\" berbeda-beda artinya bagi tiap orang." },
          { t: "Daftar dibuat dengan cara terbaik yang mungkin", kenapa: "Tidak ada cara memeriksa \"terbaik\"." },
        ],
      },
      latihan: ["kerja-02-03", "kerja-02-04"],
    },
    {
      title: "\"Sekalian kirim emailnya, ya?\"",
      topik: "ruang lingkup, scope creep",
      isi: [
        `<p>Di tengah pembicaraan datang tambahan: kirim email otomatis, prediksi siapa yang akan pergi, dan dashboard untuk tim gudang. Tambahan yang masuk diam-diam disebut <i>scope creep</i> (ruang lingkup melebar). Penangkalnya menulis <b>ruang lingkup</b>: apa yang termasuk dan yang tidak.</p>`,
        { lang: "file", filename: "scope.txt", code: SCOPE, note: "Bagian <i>Out of scope</i> (di luar lingkup) sama pentingnya dengan yang di dalam. <i>Assumptions</i> (asumsi) dan <i>Open question</i> (pertanyaan terbuka) mencegah kejutan." },
        `<p>Tambahan tidak harus ditolak. Tulis, taruh di backlog (daftar pekerjaan berikutnya), dan minta stakeholder memilih apa yang digeser. Kalimat yang berguna:</p>
<blockquote class="tiket" lang="en"><b>You, chat</b><p>Happy to add email sending. It is about a week of extra work, so the list would move from 14 to 21 November. Which do you want first?</p></blockquote>
<p>Artinya: "Bisa ditambah. Sekitar seminggu lagi, jadi daftarnya mundur. Mana yang didahulukan?" Kamu tidak berkata tidak, kamu menunjukkan harganya.</p>`,
      ],
      cek: {
        q: "Di hari ketiga, peminta menambah fitur. Jawaban mana yang paling sehat?",
        opsi: [
          { t: "Sebutkan dampaknya ke jadwal, biarkan ia memilih", benar: true, kenapa: "Keputusan prioritas ada di orang yang punya kebutuhan, dengan informasi yang benar." },
          { t: "Terima semua supaya hubungan tetap baik", kenapa: "Janji yang tidak bisa dipenuhi merusak hubungan lebih parah." },
          { t: "Tolak karena sudah disepakati di awal", kenapa: "Kesepakatan boleh diubah, asal terbuka." },
        ],
      },
    },
    {
      title: "Belum yakin bisa, belum yakin bagus, belum yakin dipakai",
      topik: "prototype, proof of concept, MVP",
      isi: [
        `<p>Tiga ketidakpastian dijawab tiga hal yang berbeda:</p>
<div class="tw"><table class="t"><tr><th>Yang dibuat</th><th>Menjawab</th><th>Contoh TokoKita</th><th>Nasib kodenya</th></tr>
<tr><td><b>Proof of concept</b></td><td>Bisakah secara teknis?</td><td>Mencoba menggabung email CRM dengan pesanan</td><td>Biasanya dibuang</td></tr>
<tr><td><b>Prototype</b> (prototipe)</td><td>Bentuk dan alurnya pas?</td><td>Daftar di spreadsheet berisi 20 baris</td><td>Dibuang</td></tr>
<tr><td><b>MVP</b></td><td>Berguna bagi pemakai sungguhan?</td><td>Daftar mingguan asli, tanpa tambahan</td><td>Dirawat dan dikembangkan</td></tr></table></div>
<p>Proof of concept biasanya dibatasi waktunya, misalnya dua hari, dengan pertanyaan ya atau tidak yang jelas. Kalau jawabannya tidak, kamu menghemat berminggu-minggu. Kodenya kasar, jadi jangan diam-diam dijadikan produksi.</p>
<p>Layanan pemerintah Inggris menyebut tahap mencoba solusi ini <i>alpha</i>: bangun cukup untuk menguji bagian yang paling berisiko, dan bersiap membuang banyak di antaranya. MVP berbeda: ia kecil tetapi harus layak dipakai, bukan setengah jadi.</p>
<p>Prototipe tercepat untuk daftar ini cukup sebuah query dan beberapa baris contoh, lalu diperlihatkan ke pemasaran:</p>`,
        { sql: `select c.customer_id, ci.island, x.terakhir::date as pesanan_terakhir
from (
  select customer_id, max(order_ts) as terakhir
  from app.orders
  where status <> 'cancelled'
  group by customer_id
  having max(order_ts) < timestamp '2025-11-01' - interval '90 days'
) as x
join app.customers as c using (customer_id)
join app.cities as ci using (city_id)
order by x.terakhir desc, c.customer_id
limit 5;`, note: "Lima baris contoh sudah cukup untuk memancing komentar, misalnya \"tambahkan nilai belanja terakhir\", sebelum ada pipeline apa pun. Tidak ada nama atau email di sini." },
      ],
      cek: {
        q: "Kamu ingin tahu apakah pemasaran akan memakai daftar itu tiap minggu. Apa yang dibuat?",
        opsi: [
          { t: "MVP kecil yang benar-benar dipakai mereka", benar: true, kenapa: "Pemakaian hanya bisa dilihat dari pemakai yang memakai sesuatu yang sungguhan." },
          { t: "Proof of concept penggabungan data", kenapa: "Itu menjawab bisa atau tidak, bukan dipakai atau tidak." },
          { t: "Prototipe gambar tanpa data", kenapa: "Gambar menguji bentuk, tidak menguji kebiasaan memakai." },
        ],
      },
      latihan: ["kerja-02-05"],
    },
    {
      title: "\"Kapan selesai?\" Jawaban jujur berupa rentang",
      topik: "estimasi",
      isi: [
        `<p>Manajer ingin satu tanggal. Menaksir lama dan besar pekerjaan disebut <b>estimasi</b>. Estimasi pekerjaan data penuh kejutan: kolom yang tidak diisi, izin akses yang lama. Dua cara yang menolong:</p>
<ul><li><b>Ukuran relatif</b>: bandingkan dengan pekerjaan yang sudah pernah dikerjakan ("sebesar dua kali daftar voucher kemarin"). Membandingkan lebih mudah daripada menebak jam.</li>
<li><b>Riwayat</b>: hitung berapa tiket yang biasanya selesai per minggu, lalu perkirakan dari sana.</li></ul>
<p>Dengan riwayat, kita bisa mencoba banyak kemungkinan minggu depan secara acak, diambil dari minggu-minggu yang pernah terjadi:</p>`,
        { lang: "py", code: `import random

riwayat = [3, 5, 2, 4, 6, 3, 4, 5]   # tiket selesai per minggu (contoh)
sisa = 20                             # tiket yang harus selesai

random.seed(7)
hasil = []
for _ in range(10000):
    selesai, minggu = 0, 0
    while selesai < sisa:
        selesai += random.choice(riwayat)
        minggu += 1
    hasil.append(minggu)

hasil.sort()
for persen in [50, 85, 95]:
    print(persen, "% selesai dalam", hasil[persen * 100 - 1], "minggu")`, note: "Cara ini disebut simulasi Monte Carlo. Jawabannya bukan satu tanggal, tetapi rentang: separuh percobaan selesai dalam waktu pertama, 85% dalam waktu berikutnya. Angka riwayatnya karangan. <code>random.seed(7)</code> membuat hasilnya sama setiap dijalankan." },
        `<p>Katakan apa yang dianggap ketika menyebut angka: akses data tersedia Senin, tidak ada tugas darurat. Perbarui estimasi begitu anggapan berubah. Standar pengelolaan proyek pemerintah Inggris (GovS 002) meminta perkiraan yang bisa dipertanggungjawabkan dengan bukti atau pengalaman.</p>`,
      ],
      cek: {
        q: "Simulasi menunjukkan 50% selesai dalam 5 minggu dan 85% dalam 6 minggu. Apa yang kamu janjikan ke pemasaran?",
        opsi: [
          { t: "Enam minggu, sambil menyebut anggapannya", benar: true, kenapa: "Peluang tinggi lebih layak dijanjikan daripada peluang setengah." },
          { t: "Lima minggu, karena itu yang paling mungkin", kenapa: "Separuh kemungkinan akan lewat dari janji." },
          { t: "Tidak menjanjikan apa pun sampai selesai", kenapa: "Orang tetap harus merencanakan sesuatu." },
        ],
      },
      latihan: ["kerja-02-06"],
    },
    {
      title: "Tim ini bekerja dua mingguan. Apa yang terjadi di dalamnya?",
      topik: "Agile, Scrum, sprint, backlog",
      isi: [
        `<p>Di minggu pertama kamu bergabung, undangan kalendermu penuh: planning, daily, review, retro. Tim ini memakai cara kerja <b>Agile</b>, yaitu bekerja dalam potongan kecil: buat sedikit, tunjukkan, dengar, lalu sesuaikan. Agile lawan dari merancang semuanya berbulan-bulan lalu baru memperlihatkan hasilnya, sehingga salah paham soal kebutuhan ketahuan sangat terlambat. Standar layanan pemerintah Inggris meminta cara Agile. Salah satu kerangka yang memakainya adalah <b>Scrum</b>, didefinisikan di <i>Scrum Guide</i> (versi 2020).</p>
<p>Scrum punya tiga peran (disebut <i>accountability</i>, tanggung jawab):</p>
<ul><li><b>Product Owner</b>: memutuskan apa yang paling bernilai dan mengurutkan backlog.</li>
<li><b>Scrum Master</b>: membantu tim memakai Scrum dengan benar dan menyingkirkan hambatan.</li>
<li><b>Developers</b>: yang mengerjakan, termasuk data engineer.</li></ul>
<p><b>Sprint</b> adalah periode tetap, satu bulan atau kurang. Acaranya (batas waktu untuk sprint sebulan; sprint lebih pendek biasanya lebih singkat):</p>
<div class="tw"><table class="t"><tr><th>Acara</th><th>Untuk apa</th><th>Batas</th></tr>
<tr><td>Sprint Planning</td><td>Memilih pekerjaan dan tujuan sprint</td><td>8 jam</td></tr>
<tr><td>Daily Scrum</td><td>Menyesuaikan rencana harian</td><td>15 menit</td></tr>
<tr><td>Sprint Review</td><td>Menunjukkan hasil ke stakeholder</td><td>4 jam</td></tr>
<tr><td>Sprint Retrospective</td><td>Memperbaiki cara kerja tim</td><td>3 jam</td></tr></table></div>
<p>Tiga hasil tertulis: <b>Product Backlog</b> (daftar terurut hal yang perlu dikerjakan), <b>Sprint Backlog</b> (yang dipilih untuk sprint ini), dan <b>Increment</b> (hasil yang sudah jadi). <b>Definition of Done</b> menyatakan syarat mutu sebuah hasil dianggap jadi, misalnya sudah ada tes dan sudah ditinjau. Kriteria diterima berlaku untuk satu cerita, Definition of Done untuk semuanya.</p>
<p>User story dan cara menaksir ukuran tidak disebut Scrum Guide. Keduanya kebiasaan yang sering ditambahkan tim. Untuk ukuran, Scrum Guide hanya menyebut bahwa Developers yang memberi ukuran.</p>`,
      ],
      cek: {
        q: "Siapa yang menentukan urutan Product Backlog di Scrum?",
        opsi: [
          { t: "Product Owner", benar: true, kenapa: "Ia bertanggung jawab atas nilai produk dan urutan pekerjaannya." },
          { t: "Scrum Master", kenapa: "Perannya membantu tim memakai Scrum, bukan memilih pekerjaan." },
          { t: "Stakeholder yang paling keras bicara", kenapa: "Stakeholder memberi masukan, keputusan urutan ada pada Product Owner." },
        ],
      },
    },
    {
      title: "Tiket menumpuk di kolom \"sedang dikerjakan\"",
      topik: "Kanban, WIP, cycle time",
      isi: [
        `<p>Tim kerja data sering kedatangan permintaan mendadak, sehingga rencana dua mingguan cepat berubah. <b>Kanban</b> (dari kata Jepang untuk papan tanda) mengatur alur di papan: kolom seperti <i>To do</i>, <i>Doing</i>, <i>Review</i>, <i>Done</i>, dan <b>batas WIP</b> (pekerjaan yang boleh berjalan bersamaan). Kalau kolom <i>Doing</i> sudah penuh, selesaikan yang ada sebelum mengambil baru.</p>
<p>Panduan Kanban (Mei 2025) meminta tim menyepakati <i>Definition of Workflow</i>: apa satu unit kerja, di mana mulai dan selesai, keadaan di antaranya, cara WIP dibatasi, aturan pindah keadaan, dan <i>service level expectation</i>. Empat ukuran alurnya:</p>
<ul><li><b>WIP</b>: berapa yang sedang berjalan.</li>
<li><b>Throughput</b>: berapa yang selesai per satuan waktu.</li>
<li><b>Work item age</b>: umur tiket yang belum selesai.</li>
<li><b>Cycle time</b>: lama dari mulai sampai selesai.</li></ul>
<p>Papan contoh kita disimpan sebagai tabel. Waktu siklus dihitung termasuk hari mulai:</p>`,
        { sql: `${SIAP_TIKET}

select count(*) filter (where selesai is null) as wip,
       count(selesai) as selesai,
       percentile_disc(0.5) within group (order by selesai - mulai + 1) as median_hari,
       percentile_disc(0.85) within group (order by selesai - mulai + 1) as hari_85
from tiket;`, note: "Dua tiket masih berjalan. Separuh yang selesai butuh 4 hari atau kurang, 85% butuh 11 hari atau kurang. Angka kedua itulah dasar janji \"85% tiket selesai dalam 11 hari\", yaitu <i>service level expectation</i>." },
        { sql: `select no, date '2025-10-31' - mulai + 1 as umur_hari
from tiket
where selesai is null
order by umur_hari desc;`, setup: SIAP_TIKET, siap: SEBUTAN_TIKET, note: "D-112 sudah 12 hari, lebih lama daripada angka 85%. Itu yang dibahas di rapat, sebelum tiketnya terlupakan." },
        `<div class="tw"><table class="t"><tr><th></th><th>Scrum</th><th>Kanban</th></tr>
<tr><td>Irama</td><td>Sprint tetap</td><td>Alur terus-menerus</td></tr>
<tr><td>Batas</td><td>Isi sprint</td><td>Batas WIP</td></tr>
<tr><td>Cocok bila</td><td>Ada tujuan yang dibangun bertahap</td><td>Banyak permintaan datang mendadak</td></tr></table></div>
<p>Banyak tim mencampur keduanya, misalnya sprint ditambah batas WIP. Yang penting aturannya disepakati.</p>`,
      ],
      cek: {
        q: "Kolom Doing dibatasi 3 dan sudah berisi 3. Permintaan mendesak datang. Apa yang dilakukan?",
        opsi: [
          { t: "Selesaikan atau pindahkan satu, lalu ambil yang baru", benar: true, kenapa: "Batas WIP memaksa pilihan terbuka, bukan menumpuk diam-diam." },
          { t: "Masukkan sebagai tiket keempat", kenapa: "Semua pekerjaan jadi lebih lambat karena perhatian terbagi." },
          { t: "Tolak semua permintaan selama sprint", kenapa: "Kanban tidak melarang permintaan baru, hanya mengatur kapan diambil." },
        ],
      },
      latihan: ["kerja-02-07", "kerja-02-08"],
    },
    {
      title: "\"Berapa biayanya?\" Harga awal hanya sebagian",
      topik: "perkiraan biaya, TCO",
      isi: [
        `<p>Manajer bertanya berapa biayanya, dan ia hampir pasti hanya membayangkan harga server. <b>Perkiraan biaya</b> untuk daftar mingguan berisi lebih dari itu: waktu orang yang membuat, biaya layanan per bulan, pemantauan, perbaikan, latihan, dan pekerjaan saat suatu hari dimatikan. Seluruh biaya selama dipakai disebut <b>total cost of ownership</b> (TCO).</p>
<p>Panduan Microsoft soal model biaya meminta memasukkan biaya awal, biaya berjalan, biaya orang dan perawatan, serta memberi ruang cadangan untuk hal tak terduga. Angka di contoh ini karangan, dalam poundsterling:</p>`,
        { lang: "py", code: `tarif_jam = 40   # biaya satu jam engineer

def buat(bulan):
    return 80 * tarif_jam + bulan * (4 * tarif_jam + 30)

def beli(bulan):
    return 16 * tarif_jam + bulan * 300

for bulan in [12, 36]:
    print(bulan, "bulan | buat", buat(bulan), "| beli", beli(bulan))`, note: "\"Buat\": 80 jam membangun, lalu tiap bulan 4 jam perawatan dan 30 pound infrastruktur. \"Beli\": 16 jam memasang dan 300 pound per bulan. Setahun membeli lebih murah; tiga tahun membuat lebih murah." },
        `<p>Perhatikan bahwa jawaban perkiraan biaya berubah dengan lama pemakaian. Tulis perkiraan biaya untuk satu tahun dan tiga tahun. Tulis anggapannya, dan ubah angkanya kalau dibantah. Harga layanan sungguhan berubah, jadi pakai kalkulator harga resmi penyedianya pada hari kamu menghitung.</p>`,
      ],
      cek: {
        q: "Sebuah alat gratis dipasang sendiri. Apakah biayanya nol?",
        opsi: [
          { t: "Tidak, ada waktu memasang, menjaga, dan memperbarui", benar: true, kenapa: "Waktu orang dan infrastruktur masuk TCO walau lisensinya gratis." },
          { t: "Ya, karena tidak ada tagihan lisensi", kenapa: "Lisensi hanya satu dari banyak biaya." },
          { t: "Ya, selama tim sudah digaji", kenapa: "Jam yang dipakai merawat tidak bisa dipakai untuk pekerjaan lain." },
        ],
      },
      latihan: ["kerja-02-09"],
    },
    {
      title: "Buat sendiri atau berlangganan alat?",
      topik: "build vs buy, lock-in",
      isi: [
        `<p>Tim pemasaran melihat demo fitur segmentasi di alat CRM (alat mengelola pelanggan). Pilihannya disebut <b>build vs buy</b> (membuat atau membeli).</p>
<div class="tw"><table class="t"><tr><th>Pertanyaan</th><th>Condong membeli</th><th>Condong membuat</th></tr>
<tr><td>Apakah hal ini umum bagi banyak perusahaan?</td><td>Ya</td><td>Khas bisnis kita</td></tr>
<tr><td>Apakah tim punya waktu merawat?</td><td>Tidak</td><td>Ya</td></tr>
<tr><td>Data boleh keluar ke pihak lain?</td><td>Boleh, dengan perjanjian</td><td>Tidak</td></tr>
<tr><td>Seberapa sulit pindah nanti?</td><td>Mudah diekspor</td><td>Terkunci di vendor</td></tr></table></div>
<p>Terkunci pada satu penyedia disebut <i>lock-in</i>. Panduan memilih teknologi pemerintah Inggris menyarankan menekan total biaya dengan memilih teknologi yang masih bisa diganti, memakai standar terbuka pada antarmuka, dan tetap memegang kendali atas data yang disimpan. Kode praktiknya juga meminta mengecek apakah sudah ada solusi yang bisa dipakai ulang sebelum membuat yang baru.</p>
<p>Ada pilihan tengah: beli bagian umum (mengirim email) dan buat bagian khas (aturan siapa yang hampir pergi).</p>`,
      ],
      cek: {
        q: "Mana tanda kuat bahwa sebuah bagian sebaiknya dibeli?",
        opsi: [
          { t: "Banyak perusahaan punya kebutuhan yang sama persis", benar: true, kenapa: "Vendor sudah membayar biaya merawatnya untuk banyak pelanggan." },
          { t: "Aturannya rahasia dan hanya milik TokoKita", kenapa: "Hal khas biasanya lebih cocok dibuat sendiri." },
          { t: "Tim ingin belajar teknologi baru", kenapa: "Keinginan belajar bukan alasan biaya atau kebutuhan." },
        ],
      },
      latihan: ["kerja-02-10"],
    },
    {
      title: "Menulis satu halaman supaya manajer bisa memutuskan",
      topik: "trade-off, dokumentasi, presentasi",
      isi: [
        `<p>Setiap pilihan mengorbankan sesuatu, dan itu disebut <b>trade-off</b>. Tugasmu menunjukkan yang dikorbankan, lalu memberi rekomendasi. Satu halaman, dengan keputusan di atas:</p>`,
        { lang: "file", filename: "keputusan-crm.md", code: ONE_PAGE, note: "Setiap pilihan punya kelebihan dan kekurangan, ada rekomendasi, kapan ditinjau, dan risiko kalau salah." },
        `<p>Lalu biasanya ada <b>presentasi</b> singkat. Susunan presentasi ke orang bukan teknis:</p>
<ol class="alur"><li>Keputusan <small>yang dibutuhkan</small></li><li>Rekomendasi <small>satu kalimat</small></li><li>Trade-off <small>dua atau tiga</small></li><li>Tanggal tinjau</li></ol>
<p>Presentasi dimulai dari keputusan, bukan sejarah. Pakai angka yang dimengerti pendengar ("sekitar satu sprint"), bukan nama fungsi. Siapkan jawaban untuk "bagaimana kalau salah?".</p>
<p><b>Dokumentasi</b> dibaca orang yang tidak ikut rapat: rekan baru, pemakai, dan kamu enam bulan lagi. Dokumentasi produk data paling sedikit memuat: apa gunanya, siapa pemiliknya, definisi tiap angka, sumber datanya, kapan diperbarui, batas yang diketahui, dan cara melapor masalah. Taruh di tempat pemakai mencarinya, bukan hanya di kepalamu.</p>`,
      ],
      cek: {
        q: "Manajer hanya punya lima menit. Apa yang kamu tampilkan lebih dulu?",
        opsi: [
          { t: "Keputusan yang dibutuhkan dan rekomendasimu", benar: true, kenapa: "Ia bisa berhenti di situ dan sudah cukup untuk memutuskan." },
          { t: "Sejarah teknis dari awal sampai akhir", kenapa: "Waktunya habis sebelum inti terlihat." },
          { t: "Kode query yang kamu tulis", kenapa: "Kode tidak membantu keputusan bisnis." },
        ],
      },
      latihan: ["kerja-02-16"],
    },
    {
      title: "Job itu jalan tiap jam. Siapa yang membayar listriknya?",
      topik: "net zero, jejak karbon, keberlanjutan",
      isi: [
        `<p>Inggris menargetkan emisi bersih tahun 2050 minimal 100% lebih rendah dari tahun 1990 (Climate Change Act 2008, diubah 2019). Ini yang biasa disebut target <b>net zero</b>: gas rumah kaca yang dihasilkan sebanding dengan yang dihilangkan. Net zero tingkat negara diturunkan menjadi target organisasi, lalu sampai ke pilihan teknis tim. Lowongan dan tim di sana semakin sering bertanya soal dampak lingkungan, yang di teknologi disebut <b>keberlanjutan</b> (<i>sustainability</i>): memenuhi kebutuhan sekarang tanpa boros sumber daya. Untuk data engineer, keberlanjutan berarti memikirkan berapa kali job jalan dan berapa banyak data disimpan. Kode praktik teknologi pemerintah Inggris memintanya sepanjang umur teknologi.</p>
<p>Komputer memakai listrik, dan perangkatnya butuh bahan dan energi untuk dibuat. Perkiraan gas rumah kaca akibat sebuah kegiatan disebut <b>jejak karbon</b>, dan jejak karbon komputasi bergantung pada listrik yang dipakai serta perangkat yang dibuat. Rumus kasarnya: energi (kWh, satuan listrik) sama dengan daya (watt) kali jam dibagi 1000, lalu dikali faktor emisi listriknya. Angka daya dan faktor di bawah ini karangan untuk latihan:</p>`,
        { lang: "py", code: `watt = 100
faktor = 0.2   # kg CO2e per kWh (karangan)

for nama, jam in [("tiap jam, 6 menit", 24 * 30 * 0.1), ("sekali sehari, 6 menit", 30 * 0.1)]:
    kwh = watt * jam / 1000
    print(f"{nama}: {jam:.0f} jam/bulan, {kwh:.1f} kWh, {kwh * faktor:.2f} kg CO2e")`, note: "Jadwal yang cocok dengan kebutuhan memakai 24 kali lebih sedikit. Kalau pembacanya hanya melihat sekali sehari, jam-jam sisanya tidak memberi apa pun." },
        `<p>Panduan Microsoft menyebut sumber pemborosan: mesin menganggur, ukuran berlebihan, data yang diduplikasi tanpa perlu, dan log berlebihan. Mengurangi pemborosan biasanya sekaligus menghemat biaya. Kebiasaan data engineer yang berguna: jadwalkan sesuai kebutuhan, muat hanya yang berubah, matikan sumber daya yang tidak dipakai, hapus salinan yang tidak perlu, dan pilih ukuran mesin yang sesuai.</p>
<p>Angka karbon dari layanan sungguhan diambil dari alat resmi penyedianya, jangan ditaksir dari rumus di atas.</p>`,
      ],
      cek: {
        q: "Mana tindakan yang mengurangi jejak karbon pipeline tanpa mengorbankan pemakai?",
        opsi: [
          { t: "Memuat hanya baris yang berubah", benar: true, kenapa: "Pekerjaan lebih sedikit untuk hasil yang sama." },
          { t: "Menjalankan lebih sering supaya lebih segar", kenapa: "Kalau tidak dibutuhkan, itu hanya menambah pemakaian." },
          { t: "Menyimpan banyak salinan supaya aman", kenapa: "Salinan untuk cadangan perlu, tetapi yang tak dipakai hanya menambah beban." },
        ],
      },
      latihan: ["kerja-02-11"],
    },
    {
      title: "Kamu di Jakarta, mereka di London",
      topik: "remote, tim terdistribusi, data lokal",
      isi: [
        `<p>Tim yang tersebar di banyak tempat disebut tim <b>terdistribusi</b>. Bekerja dari luar kantor disebut <i>remote</i> (jarak jauh). Tim terdistribusi tidak bisa bertanya sambil menoleh, jadi kerja remote bertumpu pada tulisan. Masalah pertama: jam. Jakarta memakai UTC+7 sepanjang tahun (UTC adalah waktu acuan dunia). London memakai UTC+1 di musim panas (BST) dan UTC+0 di musim dingin (GMT).</p>`,
        { sql: `select x.tanggal,
       (x.tanggal + time '09:00') at time zone 'Europe/London' at time zone 'Asia/Jakarta' as buka_di_jakarta,
       (x.tanggal + time '17:00') at time zone 'Europe/London' at time zone 'Asia/Jakarta' as tutup_di_jakarta
from (values (date '2025-06-16'), (date '2025-10-31')) as x(tanggal);`, note: "Jam kerja London 09.00 sampai 17.00 menjadi 15.00 sampai 23.00 di Jakarta pada Juni, dan 16.00 sampai 00.00 pada akhir Oktober. Jam yang sama-sama kerja bergeser dua kali setahun." },
        `<p>Cara kerja yang menolong:</p>
<ul><li><b>Tulis, jangan menunggu rapat</b>. Pesan lengkap yang bisa dibaca tanpa bertanya balik: konteks, yang sudah dicoba, yang dibutuhkan, dan tenggat.</li>
<li><b>Sebut zona waktu</b> pada setiap janji, misalnya <i>by 4pm UK time</i>.</li>
<li><b>Tinggalkan jejak</b> di tiket supaya pekerjaan bisa dilanjutkan saat kamu tidur.</li>
<li><b>Akhiri hari dengan serah terima</b> singkat.</li></ul>
<blockquote class="tiket" lang="en"><b>End of day update</b><p>Done: the query for the 90-day list, tests pass. Blocked: I need read access to the CRM export. Tomorrow 2pm UK: a sample of 20 rows for you to check.</p></blockquote>
<h3>Data lokal dan data jauh</h3>
<p>"Data lokal" berarti data di mesinmu sendiri, sedangkan data jauh berada di server atau layanan lain. Latihan di laptop memakai salinan kecil atau data buatan. Menyalin data pelanggan produksi ke laptop mempermudah kebocoran, jadi jangan lakukan tanpa izin dan alasan. Ada juga aturan soal di negara mana data boleh disimpan atau diproses (<i>data residency</i>). Tanyakan sebelum memindahkan data ke wilayah lain.</p>`,
      ],
      cek: {
        q: "Kamu menulis \"saya kirim jam 3\" kepada rekan di London. Apa yang kurang?",
        opsi: [
          { t: "Zona waktunya", benar: true, kenapa: "Jam 3 di Jakarta dan di London berbeda, dan bedanya berubah dua kali setahun." },
          { t: "Kata \"tolong\"", kenapa: "Kesantunan baik, tetapi janji tetap tidak bisa dipahami." },
          { t: "Nama database", kenapa: "Itu bisa relevan, tetapi bukan yang membuat jamnya ambigu." },
        ],
      },
      latihan: ["kerja-02-14"],
    },
    {
      title: "Rekan baru bertanya hal yang sama tiga kali",
      topik: "mentoring, pair programming, onboarding, contoh terkecil",
      isi: [
        `<p>Rani baru dua minggu di tim. Pesannya pagi ini:</p>
<blockquote class="tiket" lang="en"><b>Rani, chat</b><p>The loader fails again, same error as Monday. What should I do?</p></blockquote>
<p>Kamu bisa membetulkannya dalam dua menit, dan minggu depan Rani akan bertanya lagi. <b>Mentoring</b> berarti membantu rekan yang lebih baru sampai ia bisa mengerjakannya sendiri. Kata ini muncul di 8,5% lowongan data engineer di UK (IT Jobs Watch, Desember 2026).</p>`,
        { judul: "Tiga jawaban untuk pertanyaan Rani", banding: [
          { nama: "Membereskan", t: "<blockquote class=\"tiket\" lang=\"en\"><b>Kamu</b><p>Fixed it for you.</p></blockquote><p>Cepat untuk hari ini. Rani tetap tidak tahu sebabnya, dan kamu menjadi satu-satunya orang yang bisa membetulkannya.</p>" },
          { nama: "Menyuruh mencari", t: "<blockquote class=\"tiket\" lang=\"en\"><b>Kamu</b><p>It's in the docs.</p></blockquote><p>Rani tidak tahu bagian mana yang harus dibaca. Lain kali ia mungkin diam saja walaupun sudah macet setengah hari.</p>" },
          { nama: "Menuntun", t: "<blockquote class=\"tiket\" lang=\"en\"><b>Kamu</b><p>Which value does the error message show? Try to select only that value, without the loader, and tell me what you get. I'm free at 2pm UK if you want to look at it together.</p></blockquote><p>Ada satu langkah berikutnya yang bisa dikerjakan sekarang, dan ada waktu pasti untuk dibantu.</p>" },
        ] },
        `<h3>Contoh terkecil yang gagal</h3>
<p>Rani mencoba nilai yang tertulis di pesan error, sendirian, tanpa skrip pemuatnya:</p>`,
        { sql: "select '2025-13-10'::date;", galat: "22008", note: "Bagian tengah berisi 13, padahal bulan paling besar 12. Berarti berkas pemasok menulis tahun, <b>tanggal</b>, baru bulan." },
        { sql: "select to_date('2025-13-10', 'YYYY-DD-MM') as tanggal;", note: "Dengan urutan yang benar, nilainya terbaca 13 Oktober 2025." },
        `<p>Potongan sependek ini disebut <b>contoh terkecil</b> (<i>minimal reproducible example</i>): kode paling pendek yang masih menghasilkan error yang sama. Rani menemukan sebabnya sendiri saat mengecilkannya. Kalau belum ketemu pun, orang lain bisa langsung mencobanya.</p>
<p>Ini berlaku juga untukmu, karena di minggu pertama kerja nanti <b>kamu</b> yang bertanya. Bentuk pertanyaan yang enak dijawab:</p>
<blockquote class="tiket" lang="en"><b>Rani, chat</b><p>I'm loading the supplier file. I expected 120 rows, but it stops with "date/time field value out of range: 2025-13-10". I checked the file: 38 rows have a middle part above 12, so I think the format is year-day-month. Should I change the loader, or ask the supplier to change the file?</p></blockquote>
<p>Isinya: apa yang sedang dikerjakan, apa yang diharapkan, apa yang terjadi, apa yang sudah diperiksa, dan satu pertanyaan yang jelas.</p>
<h3>Mengerjakan berdua di satu layar</h3>
<p><b>Pair programming</b> berarti dua orang mengerjakan satu masalah bersama, di satu meja atau lewat berbagi layar. Satu orang mengetik (<i>driver</i>), satu orang memikirkan arah dan risikonya (<i>navigator</i>). Panduan tim layanan digital pemerintah Inggris (GDS) menyarankan pasangan sepakat dulu soal caranya, beristirahat teratur, dan berganti pasangan supaya pengetahuan menyebar. Kalau pair programming dipakai untuk mentoring, biarkan yang lebih baru yang mengetik.</p>
<p>Commit hasil kerja berdua bisa mencantumkan dua nama. GitHub mengenali baris ini di akhir pesan commit:</p>`,
        { lang: "file", filename: "pesan commit", code: `Read supplier dates as year-day-month

Co-authored-by: Rani <rani@example.com>` },
        `<h3>Tulis sekali, supaya tidak dijawab tiga kali</h3>
<p>Pertanyaan yang datang berulang berarti ada yang belum tertulis. Kumpulkan di satu halaman untuk anggota baru (halaman <i>onboarding</i>): akses apa yang harus diminta dan ke siapa, cara menjalankan proyek pertama kali, siapa pemilik tiap tabel, dan error yang sering muncul. Minta Rani yang menambahkan bagian soal tanggal tadi. Orang yang baru mengalaminya paling tahu kalimat mana yang masih membingungkan.</p>
<h3>Memberi tugas pertama</h3>
<div class="tw"><table class="t"><tr><th>Kurang menolong</th><th>Lebih menolong</th></tr>
<tr><td>"Bereskan pipeline pemasok."</td><td>"Tambah satu pemeriksaan: tolak berkas yang tanggalnya tidak terbaca. Selesai kalau tesnya lulus dan berkas contoh yang rusak tertolak."</td></tr>
<tr><td>"Kabari kalau ada masalah."</td><td>"Kamis jam 2 siang waktu UK kita lihat bersama, sudah sampai mana pun."</td></tr>
<tr><td>Memberi langkah satu per satu</td><td>Menjelaskan hasil yang diminta, lalu membiarkan Rani memilih caranya</td></tr></table></div>`,
      ],
      cek: {
        q: "Rani sudah dua jam macet di tiketnya. Tenggatnya masih tiga hari. Apa yang paling membantu?",
        opsi: [
          { t: "Berbagi layar 20 menit, dan Rani yang mengetik", benar: true, kenapa: "Ia lepas dari macetnya hari ini, dan tahu caranya untuk lain kali. Waktunya juga masih cukup." },
          { t: "Mengambil alih tiketnya supaya cepat selesai dan tenggatnya aman", kenapa: "Masuk akal kalau tenggatnya satu jam lagi. Di sini masih ada tiga hari, jadi Rani kehilangan kesempatan belajar tanpa alasan." },
          { t: "Menunggu sampai ia bertanya lagi", kenapa: "Orang baru sering segan bertanya dua kali. Dua jam macet sudah cukup lama untuk ditawari bantuan." },
        ],
      },
      latihan: ["kerja-02-17", "kerja-02-18", "kerja-02-19"],
    },
    {
      title: "Grafik merah dan hijau, dan orang yang tidak bisa membedakannya",
      topik: "aksesibilitas, WCAG",
      isi: [
        `<p>Laporan yang tidak bisa dibaca sebagian orang belum selesai. <b>Aksesibilitas</b> berarti semua orang bisa memakainya, termasuk yang memakai pembaca layar (program yang membacakan isi layar) atau tidak membedakan warna. Standarnya <b>WCAG</b> (Web Content Accessibility Guidelines) dari W3C, lembaga standar web. Layanan pemerintah Inggris harus memenuhi WCAG 2.2 tingkat AA, tingkat tengah dari tiga (A, AA, AAA). Empat prinsipnya: bisa ditangkap indra, bisa dioperasikan, bisa dimengerti, dan tangguh di berbagai alat.</p>
<p>Tiga aturan yang langsung mengenai laporan data:</p>
<ul><li>Setiap isi bukan teks, termasuk grafik, punya pengganti berupa teks (1.1.1).</li>
<li>Warna bukan satu-satunya pembawa informasi (1.4.1). Tambahkan label atau bentuk.</li>
<li>Teks biasa berkontras minimal 4,5 banding 1 terhadap latarnya; teks besar minimal 3 banding 1 (1.4.3).</li></ul>
<p>Kontras bisa dihitung. Kecerahan warna dihitung dari merah, hijau, birunya, lalu dibandingkan:</p>`,
        { lang: "py", code: `def terang(hex_warna):
    def linear(c):
        c = c / 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (linear(int(hex_warna[i:i + 2], 16)) for i in (0, 2, 4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b

def kontras(a, b):
    hi, lo = sorted([terang(a), terang(b)], reverse=True)
    return (hi + 0.05) / (lo + 0.05)

for warna in ["000000", "767676", "777777", "FFD700"]:
    hasil = kontras(warna, "FFFFFF")
    print(warna, round(hasil, 2), "lolos" if hasil >= 4.5 else "gagal")`, note: "<code>767676</code> dan <code>777777</code> hampir tidak bisa dibedakan mata, tetapi yang pertama lolos dan yang kedua gagal. Emas (<code>FFD700</code>) di latar putih jauh dari lolos." },
        `<p>Periksa juga dengan memakai keyboard saja, dan coba lihat laporan dalam skala abu-abu. Alat otomatis tidak menangkap semuanya, jadi tetap perlu pemeriksaan manual.</p>`,
      ],
      cek: {
        q: "Sebuah grafik punya judul, label sumbu, dan dua garis yang hanya beda warna. Apa yang perlu diperbaiki?",
        opsi: [
          { t: "Bedakan garisnya juga dengan pola atau label", benar: true, kenapa: "Informasi tidak boleh hanya disampaikan lewat warna." },
          { t: "Tidak perlu, karena sudah ada judul", kenapa: "Judul tidak memberi tahu garis mana yang mana." },
          { t: "Ganti warnanya menjadi dua biru muda", kenapa: "Itu memperburuk: makin sulit dibedakan." },
        ],
      },
      latihan: ["kerja-02-12"],
    },
    {
      title: "Daftarnya sudah dirilis. Apakah berhasil?",
      topik: "rilis, evaluasi, lessons learned",
      isi: [
        `<p>MVP dirilis (mulai dipakai) Senin 17 November 2025 dalam cerita ini. Rilis bukan akhir. Tentukan sejak awal cara menilai keberhasilan, misalnya "berapa pelanggan di daftar yang memesan lagi dalam 30 hari". Ini perbandingan yang lemah kalau tidak ada kelompok pembanding, karena sebagian akan kembali walau tanpa tawaran.</p>
<p><b>Evaluasi</b> berarti menilai apakah hasilnya sesuai tujuan. Evaluasi juga melihat pemakaian: apakah daftar dibuka, oleh siapa, dan dipakai untuk apa. Tanya langsung sesudah dua minggu:</p>
<blockquote class="tiket" lang="en"><b>Follow-up, two weeks later</b><p>Did you use the list? What did you do with it? What is missing or wrong?</p></blockquote>
<p>Catatan <b>lessons learned</b> (pelajaran yang dipetik) dibuat saat proyek selesai, supaya proyek berikutnya tidak mengulang hal yang sama. Lessons learned menulis apa yang berjalan, apa yang tidak, dan apa yang diubah lain kali. Contoh:</p>
<div class="tw"><table class="t"><tr><th>Yang terjadi</th><th>Pelajaran</th><th>Tindakan</th></tr>
<tr><td>Definisi "aktif" baru disepakati di hari keempat</td><td>Tanyakan definisi sebelum menulis query</td><td>Tambahkan ke template permintaan</td></tr>
<tr><td>Akses CRM menunggu seminggu</td><td>Akses diminta sejak hari pertama</td><td>Daftar akses di awal proyek</td></tr></table></div>
<p>Ditulis tanpa mencari siapa yang salah, sama seperti postmortem di bab <a href="#kerja-01">menjaga layanan</a>.</p>`,
      ],
      cek: {
        q: "20% pelanggan di daftar memesan lagi. Kesimpulan apa yang aman?",
        opsi: [
          { t: "Belum bisa dibilang tawaran itu penyebabnya", benar: true, kenapa: "Tanpa kelompok pembanding, sebagian mungkin kembali dengan sendirinya." },
          { t: "Tawaran menaikkan pesanan 20%", kenapa: "Itu mengklaim sebab-akibat tanpa pembanding." },
          { t: "Daftarnya gagal karena 80% tidak memesan", kenapa: "Tidak ada patokan untuk menilai gagal." },
        ],
      },
    },
    {
      title: "Enam bulan kemudian tidak ada yang membukanya",
      topik: "daur hidup, decommission",
      isi: [
        `<p>Setiap produk data punya <b>daur hidup</b> (<i>lifecycle</i>): diusulkan, dibangun, dipakai, dirawat, dan akhirnya dipensiunkan (<b>decommission</b>). Laporan yang tidak dipakai tetap memakan biaya, data, dan perhatian, dan orang mungkin memakai angka yang sudah tidak dirawat.</p>
<p>Panduan pemerintah Inggris tentang mempensiunkan layanan meminta: beri tahu pemakai apa yang berubah dan kenapa, apa yang harus mereka lakukan, dan apa yang terjadi dengan data mereka; hubungi pemakai lewat API (cara program lain mengambil data) sedini mungkin; dan punya rencana mengamankan data yang dipegang.</p>`,
        { judul: "Mempensiunkan daftar mingguan", langkah: [
          { t: "<p><b>Cari pemakai.</b> Lihat log akses dan tanya timnya. Jangan andalkan ingatan.</p>" },
          { t: "<p><b>Umumkan.</b> Sebutkan tanggal berhenti, alasan, penggantinya, dan siapa yang dihubungi.</p>" },
          { t: "<p><b>Beri waktu</b> dan bantu yang pindah. Sistem lain yang mengambil data lewat jadwal atau API butuh waktu lebih lama.</p>" },
          { t: "<p><b>Matikan</b> jadwal dan akses, urus data menurut aturan penyimpanan, hapus atau arsipkan, lalu catat keputusannya.</p>" },
        ] },
        `<blockquote class="tiket" lang="en"><b>Data team, announcement</b><p>The weekly lapsed-customer list will stop on 30 April. The CRM segment "Lapsed 90 days" replaces it. Please tell us by 1 April if you still rely on the file.</p></blockquote>`,
      ],
      cek: {
        q: "Tidak ada yang membalas pengumuman pensiun. Apa yang paling aman?",
        opsi: [
          { t: "Periksa log pemakaian, lalu matikan sementara dulu", benar: true, kenapa: "Diam bukan bukti tidak dipakai, dan mematikan sementara bisa dikembalikan." },
          { t: "Hapus datanya hari ini juga", kenapa: "Kalau ternyata ada pemakai, tidak ada jalan kembali." },
          { t: "Biarkan selamanya untuk jaga-jaga", kenapa: "Biaya dan data yang tidak dirawat terus menumpuk." },
        ],
      },
      latihan: ["kerja-02-13"],
    },
  ],
  perintah: [],
  tsql: [],
  summary: [
    "Permintaan kabur diurai dengan bertanya: keputusan apa, siapa pemakainya, apa definisinya, kapan dan kenapa.",
    "Definisi mengubah angka. Sepakati dan tulis sebelum membangun.",
    "User story menyebut siapa, apa, untuk apa; kriteria diterima harus bisa dijawab ya atau tidak.",
    "Proof of concept menguji bisa atau tidak, prototipe menguji bentuk, MVP menguji guna.",
    "Perkiraan berupa rentang dengan anggapan yang disebut. TCO menghitung semua biaya selama dipakai.",
    "Scrum punya peran dan sprint; Kanban membatasi WIP dan mengukur alur.",
    "Di tim jarak jauh, tulis lengkap dan sebut zona waktu. Buat hasil yang bisa dibaca semua orang, dan pensiunkan dengan memberi tahu.",
  ],
  jebakan: [
    "Kriteria diterima berlaku untuk satu cerita, Definition of Done untuk semua pekerjaan.",
    "User story dan poin ukuran tidak diwajibkan Scrum Guide.",
    "Prototipe dibuang, MVP dirawat.",
  ],
  sumber: [
    { judul: "Scrum Guide 2020", url: "https://scrumguides.org/scrum-guide.html" },
    { judul: "Kanban Guide (Mei 2025)", url: "https://kanbanguides.org/english/" },
    { judul: "GOV.UK: writing user stories", url: "https://www.gov.uk/service-manual/agile-delivery/writing-user-stories" },
    { judul: "GOV.UK: how the alpha phase works", url: "https://www.gov.uk/service-manual/agile-delivery/how-the-alpha-phase-works" },
    { judul: "GOV.UK: choosing technology", url: "https://www.gov.uk/service-manual/technology/choosing-technology-an-introduction" },
    { judul: "GOV.UK: Technology Code of Practice", url: "https://www.gov.uk/guidance/the-technology-code-of-practice" },
    { judul: "Microsoft: cost model", url: "https://learn.microsoft.com/en-us/azure/well-architected/cost-optimization/cost-model" },
    { judul: "Microsoft: sustainable workloads", url: "https://learn.microsoft.com/en-us/azure/well-architected/sustainability/overview" },
    { judul: "legislation.gov.uk: Climate Change Act 2008 section 1", url: "https://www.legislation.gov.uk/ukpga/2008/27/section/1" },
    { judul: "GOV.UK: understanding WCAG", url: "https://www.gov.uk/service-manual/helping-people-to-use-your-service/understanding-wcag" },
    { judul: "W3C: WCAG 2.2", url: "https://www.w3.org/TR/WCAG22/" },
    { judul: "GOV.UK: retiring your service", url: "https://www.gov.uk/service-manual/agile-delivery/retiring-your-service" },
  ],
  drills,
};
