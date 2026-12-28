// Soal bab kerja-02. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.

// Papan kerja tim data (karangan): kapan setiap tiket mulai dikerjakan dan kapan selesai.
export const SIAP_TIKET = `create table tiket (no text, mulai date, selesai date);
insert into tiket values
 ('D-101','2025-09-01','2025-09-03'), ('D-102','2025-09-02','2025-09-09'),
 ('D-103','2025-09-08','2025-09-10'), ('D-104','2025-09-09','2025-09-12'),
 ('D-105','2025-09-15','2025-09-16'), ('D-106','2025-09-15','2025-09-26'),
 ('D-107','2025-09-22','2025-09-26'), ('D-108','2025-09-29','2025-10-03'),
 ('D-109','2025-10-06','2025-10-08'), ('D-110','2025-10-13','2025-10-23'),
 ('D-111','2025-10-27',null), ('D-112','2025-10-20',null);`;

export const drills = [
  {
    id: "kerja-02-01", kind: "choice",
    prompt: "Manajer pemasaran menulis: \"Can you show us how customers are doing?\" (Artinya: Bisa tunjukkan bagaimana keadaan pelanggan kita?) Balasan pertama mana yang paling berguna?",
    options: ["Which decision will this help you make, and who reads it?", "Sure, I will build a dashboard with every customer column.", "That is too vague, please write a proper ticket first.", "Do you prefer Power BI or a spreadsheet?"],
    answer: 0,
    why: "Keputusan dan pembacanya menentukan data, ukuran, dan seberapa sering dibutuhkan. Membuat semua kolom membuang waktu, menolak tanpa bertanya menutup pintu, dan bentuk alat baru relevan sesudah kebutuhannya jelas.",
    hint: "Apa yang harus kamu ketahui sebelum memilih alat?",
  },
  {
    id: "kerja-02-02", kind: "sql",
    prompt: "Tim pemasaran menganggap pelanggan \"aktif\" kalau punya pesanan yang tidak dibatalkan dalam 60 hari terakhir, yaitu sejak <code>2025-09-02</code> (tanggal data berhenti 31 Oktober 2025). Tampilkan satu kolom <code>pelanggan_aktif</code>.",
    start: "select count(*) as pelanggan_aktif\nfrom app.orders\nwhere order_ts >= '2025-09-02';",
    solution: `select count(distinct customer_id) as pelanggan_aktif
from app.orders
where order_ts >= '2025-09-02' and status <> 'cancelled';`,
    checkNames: true,
    why: "Yang dihitung orang, jadi COUNT(DISTINCT customer_id), dan pesanan batal dikeluarkan. Hasilnya 673. COUNT(*) menghitung pesanan, bukan pelanggan.",
    hint: "Hitung pelanggan yang berbeda, dan buang yang statusnya cancelled.",
  },
  {
    id: "kerja-02-03", kind: "multi",
    prompt: "Mana yang merupakan <b>kriteria diterima</b> yang bisa diuji? Pilih dua.",
    options: ["Daftar tidak memuat pelanggan yang memesan dalam 90 hari terakhir.", "Laporannya mudah dipakai.", "Laporan tersedia setiap Senin pukul 09.00 waktu London.", "Datanya berkualitas tinggi."],
    answer: [0, 2],
    why: "Keduanya bisa dijawab ya atau tidak dengan memeriksa. \"Mudah dipakai\" dan \"berkualitas tinggi\" adalah harapan yang perlu diubah menjadi hal yang bisa diukur.",
    hint: "Bisakah dua orang berbeda mendapat jawaban yang sama?",
  },
  {
    id: "kerja-02-04", kind: "sql",
    prompt: "Kriteria diterima: \"daftar tindak lanjut hanya berisi pelanggan yang pernah memesan (bukan dibatalkan) dan tidak memesan lagi sejak <code>2025-08-03</code>, 90 hari sebelum 1 November\". Tulis query yang menghitung pelanggan seperti itu sebagai <code>jumlah</code>.",
    start: "select count(*) as jumlah\nfrom app.orders\nwhere order_ts < '2025-08-03';",
    solution: `select count(*) as jumlah
from (
  select customer_id
  from app.orders
  where status <> 'cancelled'
  group by customer_id
  having max(order_ts) < '2025-08-03'
) as lama;`,
    checkNames: true,
    why: "Ambil tanggal pesanan terakhir tiap pelanggan dengan MAX, lalu saring dengan HAVING. Menyaring order_ts < tanggal di WHERE keliru, karena pelanggan yang juga memesan sesudahnya tetap ikut.",
    hint: "Cari pesanan TERAKHIR setiap pelanggan.",
  },
  {
    id: "kerja-02-05", kind: "choice",
    prompt: "Tim belum yakin apakah email dari CRM bisa digabung dengan data pesanan. Apa yang paling tepat dibuat lebih dulu?",
    options: ["Proof of concept yang mencoba penggabungan itu", "Prototipe tampilan dashboard lengkap", "MVP yang langsung dipakai pemasaran", "Rencana rilis untuk satu tahun"],
    answer: 0,
    why: "Yang belum pasti adalah kemungkinan teknisnya, dan itu dijawab proof of concept kecil. Prototipe menguji bentuk, MVP menguji nilai pakai, dan rencana setahun dibangun di atas hal yang belum diketahui.",
    hint: "Pertanyaannya \"bisakah\", bukan \"bagusnya seperti apa\".",
  },
  {
    id: "kerja-02-06", kind: "py",
    prompt: "Di <code>hasil_minggu</code> ada jumlah tiket yang selesai per minggu. Cetak berapa minggu yang dibutuhkan untuk <code>sisa</code> tiket memakai rata-rata mingguan, dibulatkan ke atas.",
    setup: `hasil_minggu = [3, 5, 2, 4, 6]
sisa = 18`,
    start: `minggu = 0
print(minggu)`,
    solution: `import math

rata = sum(hasil_minggu) / len(hasil_minggu)
print(math.ceil(sisa / rata))`,
    why: "Rata-ratanya 4 tiket per minggu, jadi 18 tiket butuh 4,5 minggu dan dibulatkan menjadi 5. Angka rata-rata ini tidak memberi tahu seberapa besar peluang melesetnya, itu sebabnya simulasi atau rentang lebih jujur.",
    hint: "math.ceil membulatkan ke atas.",
  },
  {
    id: "kerja-02-07", kind: "match",
    prompt: "Pasangkan setiap hal dengan cara kerja yang memilikinya.",
    rows: ["Sprint dengan panjang tetap paling lama sebulan", "Batas jumlah pekerjaan yang boleh berjalan bersamaan", "Peran Product Owner", "Lama pengerjaan yang diharapkan, misalnya 85% tiket selesai dalam delapan hari"],
    choices: ["Scrum", "Kanban"],
    answer: [0, 1, 0, 1],
    why: "Sprint dan Product Owner berasal dari Scrum. Kanban mengatur jumlah pekerjaan berjalan (WIP) dan menyarankan service level expectation. Tim boleh memakai keduanya.",
    hint: "Peran dan sprint ada di Scrum Guide.",
  },
  {
    id: "kerja-02-08", kind: "number",
    prompt: "Di tabel <code>tiket</code>, waktu siklus sebuah tiket selesai adalah <code>selesai - mulai + 1</code> hari. Berapa hari yang dicakup 85% tiket selesai (pakai <code>percentile_disc(0.85)</code>)?",
    setup: SIAP_TIKET,
    answerSql: "select percentile_disc(0.85) within group (order by selesai - mulai + 1) from tiket where selesai is not null;",
    why: "Urutan waktu siklus sepuluh tiket selesai adalah 2, 3, 3, 3, 4, 5, 5, 8, 11, 12. Posisi ke-9 dari 10 memenuhi 85%, jadi 11 hari. Artinya 85% tiket selesai dalam 11 hari atau kurang.",
    hint: "percentile_disc(0.85) within group (order by ...), hanya untuk tiket yang sudah selesai.",
  },
  {
    id: "kerja-02-09", kind: "py",
    prompt: "Hitung total biaya 2 tahun (24 bulan) untuk membeli: <code>pasang</code> dibayar sekali di awal, dan <code>bulanan</code> dibayar setiap bulan. Cetak angkanya.",
    setup: `pasang = 640
bulanan = 300`,
    start: `print(bulanan)`,
    solution: `print(pasang + 24 * bulanan)`,
    why: "Hasilnya 7840: biaya sekali ditambah 24 kali biaya bulanan. Total cost of ownership memasukkan semua biaya selama dipakai, bukan hanya harga awal.",
    hint: "Sekali ditambah 24 kali bulanan.",
  },
  {
    id: "kerja-02-10", kind: "choice",
    prompt: "Dalam keputusan membuat atau membeli, mana yang paling sering terlupa di perhitungan \"membuat sendiri\"?",
    options: ["Biaya merawat sesudah jadi", "Nama produk yang dipakai", "Warna antarmuka", "Jumlah halaman dokumen"],
    answer: 0,
    why: "Kode yang jadi masih harus diperbaiki, diperbarui, dan dijaga, dan ini berjalan selama dipakai. Yang lain tidak mengubah total biaya.",
    hint: "Apa yang terjadi sesudah rilis pertama?",
  },
  {
    id: "kerja-02-11", kind: "yesno",
    prompt: "Situasi: job laporan TokoKita dijalankan tiap jam, padahal pembacanya melihat laporan sekali tiap pagi. Nyatakan benar atau tidak.",
    statements: ["Mengurangi jadwal menjadi sekali sehari bisa menghemat biaya sekaligus energi.", "Karena penyedia cloud memakai energi terbarukan, pemborosan komputasi tidak perlu diurus.", "Menghapus salinan data yang tidak dipakai mengurangi penyimpanan yang harus dijalankan."],
    answer: [true, false, true],
    why: "Pekerjaan yang tidak dibutuhkan tetap memakai listrik, perangkat, dan uang, apa pun sumber listriknya. Sumber energi yang lebih bersih tidak membuat pekerjaan sia-sia menjadi gratis.",
    hint: "Pikirkan sumber daya yang dipakai tanpa hasil.",
  },
  {
    id: "kerja-02-12", kind: "choice",
    prompt: "Grafik status pengiriman hanya membedakan \"tepat\" dan \"telat\" dengan warna hijau dan merah. Perbaikan mana yang paling tepat untuk aksesibilitas?",
    options: ["Tambahkan label teks atau bentuk berbeda", "Ganti dengan hijau yang lebih cerah", "Perbesar grafiknya dua kali", "Pindahkan keterangan warnanya (legenda) ke bawah"],
    answer: 0,
    why: "WCAG 1.4.1 melarang warna menjadi satu-satunya cara menyampaikan informasi. Warna yang lain, ukuran, atau posisi legenda tidak menolong orang yang tidak membedakan keduanya.",
    hint: "Bagaimana pembaca buta warna membedakannya?",
  },
  {
    id: "kerja-02-13", kind: "order",
    prompt: "Susun urutan yang masuk akal untuk mempensiunkan sebuah laporan lama. Pilih empat.",
    options: ["Cari tahu siapa yang masih memakainya", "Umumkan tanggal berhenti dan penggantinya", "Beri waktu pindah dan bantu yang tersendat", "Matikan lalu urus data dan aksesnya", "Hapus diam-diam dan lihat siapa yang protes", "Tambah fitur baru di laporan lama"],
    answer: [0, 1, 2, 3],
    why: "Kenali pemakai, beri tahu, beri waktu, baru matikan dan amankan datanya. Menghapus diam-diam merusak kepercayaan dan bisa menghentikan pekerjaan orang.",
    hint: "Dua pilihan sebaiknya tidak pernah dilakukan.",
  },
  {
    id: "kerja-02-14", kind: "sql",
    prompt: "Zona waktu: rapat tim Inggris dimulai pukul 10.00 waktu London pada 15 Juli 2025. Tampilkan jam Jakarta sebagai <code>jam_jakarta</code>.",
    start: "select timestamp '2025-07-15 10:00' as jam_jakarta;",
    solution: `select (timestamp '2025-07-15 10:00' at time zone 'Europe/London') at time zone 'Asia/Jakarta' as jam_jakarta;`,
    checkNames: true,
    why: "Di bulan Juli London memakai BST (UTC+1), jadi selisihnya 6 jam dan jawabannya 16:00. Menambah 7 jam akan meleset satu jam di musim panas.",
    hint: "AT TIME ZONE dua kali: pertama untuk zona asal, kedua untuk tujuan.",
  },
  {
    id: "kerja-02-15", kind: "explain", level: "wawancara",
    prompt: "Pewawancara bertanya: \"A stakeholder asks for a dashboard by Friday. What do you do before you write any code?\" (Artinya: Seorang pemangku kepentingan minta dashboard sebelum Jumat. Apa yang kamu lakukan sebelum menulis kode?) Jawab dalam bahasa Inggris, 4 sampai 6 kalimat.",
    model: "First, I would ask which decision the dashboard supports, who will use it and how often. Then I would agree on definitions, such as what counts as an active customer, because different definitions give different numbers. I would write a short user story with testable acceptance criteria and list what is out of scope. If Friday is fixed, I would propose a smaller first version that answers the main question, and a rough prototype to confirm the layout. I would tell the stakeholder early if the data needed is missing or unreliable.",
    hint: "Keputusan, pengguna, definisi, kriteria, ruang lingkup.",
  },
  {
    id: "kerja-02-16", kind: "explain", level: "wawancara",
    prompt: "Pewawancara bertanya: \"Would you build this pipeline or buy a tool?\" (Artinya: Kamu akan membuat sendiri pipeline ini, atau membeli alat?) Jawab dalam bahasa Inggris, 3 sampai 5 kalimat, sebut apa yang akan kamu bandingkan.",
    model: "I would compare the total cost over two or three years, including setup, monthly fees, and the engineering time to maintain it. I would check whether the tool supports our sources and security needs, and how hard it would be to leave later. For a common task, such as copying data from a popular SaaS source, I would usually buy; for logic that is specific to our business, I would build. I would write the trade-off down and set a date to review the choice.",
    hint: "Total biaya, kemampuan, keterikatan, dan kapan meninjau lagi.",
  },
  {
    id: "kerja-02-17", kind: "choice",
    prompt: "Kamu bertanya ke rekan di London lewat chat, dan ia baru akan membacanya lima jam lagi. Pesan mana yang paling mungkin langsung terjawab?",
    options: [
      "Hi, are you there? I have a question.",
      "The report is broken, please help ASAP.",
      "The October total in the monthly report is 0. Expected about 40 rows from app.orders, got 0. The query and the filter are below. Is order_ts stored in UTC?",
      "Can you check my query? It doesn't work.",
    ], answer: 2,
    why: "Isinya apa yang diharapkan, apa yang terjadi, bahan untuk mencoba, dan satu pertanyaan. Tiga pesan lain memaksa rekanmu bertanya balik, dan itu berarti menunggu sehari lagi.",
    hint: "Mana yang bisa dijawab tanpa bertanya balik?",
  },
  {
    id: "kerja-02-18", kind: "sql", level: "menengah",
    prompt: "Skrip Rani gagal di berkas pemasok. Kecilkan masalahnya: dari enam nilai di <code>app.tanggal_pemasok</code>, tampilkan hanya <code>teks</code> yang tidak mungkin dibaca sebagai tahun-bulan-tanggal, karena bagian tengahnya lebih dari 12. Urutkan menurut <code>teks</code>.",
    setup: `create table app.tanggal_pemasok (teks text);
insert into app.tanggal_pemasok values ('2025-10-05'), ('2025-13-10'), ('2025-04-11'), ('2025-28-10'), ('2025-12-10'), ('2025-31-10');`,
    solution: `select teks from app.tanggal_pemasok where split_part(teks, '-', 2)::int > 12 order by teks;`,
    ordered: true,
    why: "Tiga nilai membuktikan urutannya tahun-tanggal-bulan. Nilai seperti 2025-10-05 lebih berbahaya: ia terbaca tanpa error, tetapi bisa jadi 10 Mei, bukan 5 Oktober.",
    hint: "split_part(teks, '-', 2) mengambil bagian kedua. Ubah ke int sebelum dibandingkan.",
  },
  {
    id: "kerja-02-19", kind: "explain", level: "wawancara",
    prompt: "Pewawancara bertanya: \"Tell me about a time you helped someone in your team learn something.\" (Artinya: Ceritakan saat kamu membantu rekan satu tim mempelajari sesuatu.) Tulis kerangka jawaban dalam bahasa Inggris, 4 sampai 6 kalimat. Pakai kejadian nyata milikmu, atau kejadian Rani di bab ini sebagai latihan.",
    model: "A new colleague kept hitting the same date error when loading a supplier file. Instead of fixing it for them, I asked them to select only the failing value, and we shared a screen for twenty minutes while they typed. They found that the supplier sent year-day-month dates and changed the loader themselves. Afterwards I asked them to add the problem and the fix to our onboarding page. The same question did not come back, and they later fixed a similar issue without help.",
    hint: "Situasinya, apa yang kamu lakukan supaya ia belajar, hasilnya, dan apa yang tertinggal untuk tim.",
  },
];
