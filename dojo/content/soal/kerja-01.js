// Soal bab kerja-01. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.

// Keadaan TokoKita pada Jumat 31 Oktober 2025 pukul 14.20 (cerita karangan): tabel pembayaran yang sedang dipakai,
// dan salinan cadangan yang diambil pukul 01.00.
export const SIAP_CADANGAN = `create table pembayaran as
  select * from app.payments where paid_ts < '2025-10-31 14:20';
create table cadangan_0100 as
  select * from app.payments where paid_ts < '2025-10-31 01:00';`;

export const drills = [
  {
    id: "kerja-01-01", kind: "sql",
    prompt: "Tabel <code>pembayaran</code> baru saja kosong karena <code>delete</code> tanpa <code>where</code>. Sudah disiapkan: <code>cadangan_0100</code>, salinan pukul 01.00. Isi kembali <code>pembayaran</code> dari cadangan itu, lalu tampilkan satu baris berisi <code>jumlah_baris</code> dan <code>total</code> (jumlah <code>amount</code>) dari <code>pembayaran</code>.",
    setup: SIAP_CADANGAN + "\ndelete from pembayaran;",
    start: "select count(*) as jumlah_baris, sum(amount) as total\nfrom pembayaran;",
    solution: `insert into pembayaran
select * from cadangan_0100;

select count(*) as jumlah_baris, sum(amount) as total
from pembayaran;`,
    checkNames: true,
    why: "INSERT ... SELECT menyalin seluruh baris cadangan kembali ke tabel. Hasilnya 11.701 baris, bukan 11.705: empat pembayaran yang masuk antara pukul 01.00 dan 14.20 tidak ada di cadangan.",
    hint: "Satu INSERT INTO ... SELECT, lalu SELECT count(*) dan sum(amount).",
  },
  {
    id: "kerja-01-02", kind: "number",
    prompt: "Cadangan diambil pukul 01.00 dan tabel terhapus pukul 14.20 pada hari yang sama. Berapa <b>menit</b> data yang hilang kalau satu-satunya sumber pemulihan adalah cadangan itu?",
    answerSql: "select (extract(epoch from (timestamp '2025-10-31 14:20' - timestamp '2025-10-31 01:00')) / 60)::int;",
    why: "Dari 01.00 sampai 14.20 ada 13 jam 20 menit, yaitu 800 menit. Inilah jarak data yang hilang, dan angka ini yang dibandingkan dengan RPO.",
    hint: "Hitung selisih dua jam itu, lalu ubah ke menit.",
  },
  {
    id: "kerja-01-03", kind: "choice",
    prompt: "Tim menyimpan cadangan database di folder lain pada disk yang sama dengan database. Disk itu rusak. Aturan mana yang paling jelas dilanggar?",
    options: ["Salinan harus ada di perangkat lain dan di tempat lain", "Cadangan harus diambil setiap jam", "Cadangan harus berbentuk SQL biasa", "Database harus punya satu standby"],
    answer: 0,
    why: "Aturan 3-2-1 meminta salinan di dua perangkat berbeda dan satu di lokasi lain. Seberapa sering dan berbentuk apa cadangan dibuat tidak menolong kalau disknya sama. Standby membantu server tetap hidup, tetapi bukan pengganti cadangan.",
    hint: "Apa yang ikut hilang kalau disk itu rusak?",
  },
  {
    id: "kerja-01-04", kind: "py",
    prompt: "Di <code>log</code> ada perubahan sesudah cadangan, masing-masing <code>(jam, aksi, nilai)</code>. <code>tambah</code> menambah nilai ke daftar, <code>hapus_semua</code> mengosongkan daftar. Lengkapi <code>pulihkan(sampai)</code> supaya mengembalikan salinan <code>cadangan</code> yang sudah ditambah semua perubahan dengan jam <b>sebelum</b> <code>sampai</code>. Cetak hasil <code>pulihkan(\"14:19\")</code>.",
    setup: `cadangan = [100, 200]
log = [("09:00", "tambah", 300), ("11:30", "tambah", 400), ("14:20", "hapus_semua", None), ("15:00", "tambah", 500)]`,
    start: `def pulihkan(sampai):
    data = list(cadangan)
    return data

print(pulihkan("14:19"))`,
    solution: `def pulihkan(sampai):
    data = list(cadangan)
    for jam, aksi, nilai in log:
        if jam >= sampai:
            break
        if aksi == "tambah":
            data.append(nilai)
        elif aksi == "hapus_semua":
            data.clear()
    return data

print(pulihkan("14:19"))`,
    why: "Pemulihan ke satu titik waktu berarti mulai dari salinan penuh, lalu memutar ulang catatan perubahan sampai tepat sebelum kejadian. Hasilnya [100, 200, 300, 400]: perintah hapus pukul 14.20 tidak ikut diputar.",
    hint: "Ulangi log berurutan, dan berhenti begitu jam perubahan sudah sama dengan atau melewati batas.",
  },
  {
    id: "kerja-01-05", kind: "match",
    prompt: "Pasangkan setiap kebutuhan dengan cara yang paling tepat.",
    rows: ["Server utama mati dan toko harus tetap menerima pesanan dalam hitungan menit", "Baris terhapus oleh kesalahan dua jam yang lalu", "Seluruh gedung dan server di dalamnya terbakar"],
    choices: ["Standby dan failover", "Pemulihan ke satu titik waktu", "Cadangan di lokasi lain dan rencana disaster recovery"],
    answer: [0, 1, 2],
    why: "Standby mengambil alih saat server mati. Kesalahan penghapusan ikut tersalin ke standby, jadi yang menolong adalah pemulihan ke waktu sebelum kejadian. Kebakaran menghancurkan semua di satu tempat, jadi salinan harus ada di tempat lain.",
    hint: "Yang mana masih menyimpan data dari sebelum kesalahan?",
  },
  {
    id: "kerja-01-06", kind: "choice",
    prompt: "Menurut kesepakatan TokoKita di bab ini, <code>mart</code> laporan harian kosong pukul 08.00, tetapi toko tetap menerima pesanan. Tingkat keparahan yang cocok?",
    options: ["SEV1: layanan ke pelanggan mati total", "SEV2: laporan penting salah atau tidak ada", "SEV3: gangguan kecil yang bisa menunggu jam kerja", "Tidak perlu dicatat karena toko masih jalan"],
    answer: 1,
    why: "Pelanggan masih bisa memesan, jadi bukan SEV1. Laporan yang dipakai untuk memutuskan hari itu tidak ada, jadi lebih berat daripada gangguan kecil. Tidak mencatat membuat masalah yang sama tidak pernah terlihat sebagai pola.",
    hint: "Tanyakan: siapa yang terganggu, dan seberapa mendesak?",
  },
  {
    id: "kerja-01-07", kind: "order",
    prompt: "Kamu sedang giliran jaga dan menerima alert. Susun empat tindakan pertama menurut urutan yang masuk akal.",
    options: ["Balas alert bahwa kamu yang menangani", "Periksa dampaknya dengan langkah di runbook", "Kirim kabar status pertama beserta jam kabar berikutnya", "Pulihkan dengan langkah yang tertulis, atau eskalasi kalau buntu", "Tulis postmortem lengkap", "Hapus data yang mencurigakan supaya cepat bersih"],
    answer: [0, 1, 2, 3],
    why: "Akui dulu supaya tidak dua orang mengerjakan hal yang sama atau tidak ada yang mengerjakan. Ukur dampak, kabari, lalu pulihkan. Postmortem ditulis sesudah layanan pulih, dan menghapus data tanpa tahu sebabnya bisa memperparah.",
    hint: "Dua pilihan tidak termasuk di awal.",
  },
  {
    id: "kerja-01-08", kind: "multi",
    prompt: "Mana saja yang wajib ada di runbook supaya orang yang baru bangun jam 2 pagi bisa memakainya? Pilih dua.",
    options: ["Gejala yang memicunya dan cara memastikan gejalanya benar", "Sejarah lengkap mengapa sistem dibangun begitu", "Perintah yang bisa disalin, dengan hasil yang diharapkan", "Penilaian kinerja orang yang terakhir menyentuh sistem"],
    answer: [0, 2],
    why: "Runbook dipakai saat sedang panik dan mengantuk: yang dibutuhkan adalah cara memastikan masalah dan langkah yang bisa dijalankan. Sejarah sistem tempatnya di dokumen desain, dan penilaian orang tidak punya tempat di dokumen operasional.",
    hint: "Bayangkan kamu membacanya dengan setengah mengantuk.",
  },
  {
    id: "kerja-01-09", kind: "yesno",
    prompt: "Situasi: sebuah job pengisian laporan gagal. Nyatakan benar atau tidak.",
    statements: ["Kalau seorang data engineer lupa menambah kolom, postmortem yang baik menulis namanya sebagai penyebab.", "Sebuah insiden bisa punya lebih dari satu penyebab yang saling menguatkan.", "Mengulang job sampai hijau sudah cukup untuk menutup masalahnya."],
    answer: [false, true, false],
    why: "Postmortem tanpa menyalahkan mencari celah di sistem, misalnya tidak adanya tes kolom. Penyebab bisa lebih dari satu, sehingga satu rantai \"kenapa\" sering tidak cukup. Job yang hijau tidak membuktikan penyebabnya hilang, dan ia akan gagal lagi.",
    hint: "Pikirkan apa yang membuat kejadian itu tidak terulang.",
  },
  {
    id: "kerja-01-10", kind: "number",
    prompt: "Dari tabel <code>insiden_log</code> (sudah disiapkan), berapa sebab yang sudah muncul tiga kali atau lebih?",
    setup: `create table insiden_log (no integer, tanggal date, sebab text, menit_mati integer);
insert into insiden_log values
 (1,'2025-09-02','file supplier berubah format',40),
 (2,'2025-09-09','disk staging penuh',95),
 (3,'2025-09-16','file supplier berubah format',35),
 (4,'2025-09-23','token API kedaluwarsa',20),
 (5,'2025-10-07','file supplier berubah format',55),
 (6,'2025-10-14','disk staging penuh',80),
 (7,'2025-10-21','file supplier berubah format',30),
 (8,'2025-10-28','token API kedaluwarsa',25);`,
    answerSql: "select count(*) from (select sebab from insiden_log group by sebab having count(*) >= 3) as s;",
    why: "Hanya 'file supplier berubah format' (4 kali). Disk penuh dan token kedaluwarsa masing-masing 2 kali. Sebab yang berulang adalah kandidat pekerjaan problem management, bukan hanya pemadaman api.",
    hint: "GROUP BY sebab, lalu HAVING.",
  },
  {
    id: "kerja-01-11", kind: "choice",
    prompt: "Kamu ingin mengubah tipe kolom di database produksi. Manakah yang paling penting tertulis di change request selain perubahannya sendiri?",
    options: ["Cara mengembalikan kalau gagal, dan kapan dikerjakan", "Daftar semua buku yang kamu baca tentang database", "Alasan memilih bahasa pemrograman tim", "Nama semua pelanggan yang datanya ada di tabel"],
    answer: 0,
    why: "Penyetuju perlu menilai risiko: apa yang berubah, kapan, siapa terdampak, dan cara mundur. Yang lain tidak membantu keputusan, dan daftar nama pelanggan bahkan membocorkan data pribadi.",
    hint: "Apa yang dibutuhkan orang untuk berani menyetujui?",
  },
  {
    id: "kerja-01-12", kind: "sql",
    prompt: "Untuk memilih jendela pemeliharaan, tampilkan jam (0 sampai 23) yang <b>tidak punya satu pun</b> pesanan di seluruh <code>app.orders</code>. Kolom: <code>jam</code>, urut dari kecil.",
    start: "select extract(hour from order_ts) as jam, count(*)\nfrom app.orders\ngroup by 1\norder by 1;",
    solution: `select g.jam
from generate_series(0, 23) as g(jam)
left join app.orders as o on extract(hour from o.order_ts) = g.jam
where o.order_id is null
order by g.jam;`,
    ordered: true, checkNames: true,
    why: "Jam yang tidak punya pesanan tidak muncul sama sekali di GROUP BY, jadi harus dibandingkan dengan daftar 24 jam yang dibuat generate_series. Hasilnya jam 3, 4, dan 5.",
    hint: "Buat daftar jam 0 sampai 23 dulu, lalu cari yang tidak punya pasangan.",
  },
  {
    id: "kerja-01-13", kind: "sql",
    prompt: "Dari tabel <code>risiko</code> (sudah disiapkan), tampilkan <code>nama</code> dan <code>skor</code> (kemungkinan kali dampak) untuk risiko yang skornya 12 atau lebih, urut skor terbesar dulu.",
    setup: `create table risiko (nama text, kemungkinan integer, dampak integer);
insert into risiko values
 ('Disk staging penuh', 4, 3),
 ('Cadangan tidak bisa dipulihkan', 2, 5),
 ('File supplier berubah format', 5, 3),
 ('Satu orang saja yang paham pipeline', 3, 4),
 ('Token API kedaluwarsa', 3, 2);`,
    start: "select nama, kemungkinan, dampak\nfrom risiko;",
    solution: `select nama, kemungkinan * dampak as skor
from risiko
where kemungkinan * dampak >= 12
order by skor desc, nama;`,
    ordered: true, checkNames: true,
    why: "Skor dihitung dengan perkalian dan disaring di WHERE, karena alias skor belum ada saat WHERE dijalankan. Perhatikan cadangan yang tidak bisa dipulihkan skornya 10 saja walau dampaknya 5, jadi risiko berdampak berat tetap perlu dilihat terpisah.",
    hint: "Ulangi ekspresi perkaliannya di WHERE.",
  },
  {
    id: "kerja-01-14", kind: "py",
    prompt: "Disk contoh punya sisa <code>sisa_mb</code> megabyte, dan tiga bulan terakhir data bertambah seperti di <code>tambah_mb</code> (MB per bulan). Cetak berapa bulan penuh sampai disk habis kalau pertambahan memakai rata-rata tiga bulan itu (bulatkan ke bawah).",
    setup: `sisa_mb = 500
tambah_mb = [40, 52, 58]`,
    start: `rata = 0
print(rata)`,
    solution: `rata = sum(tambah_mb) / len(tambah_mb)
print(int(sisa_mb // rata))`,
    why: "Rata-rata (40+52+58)/3 = 50 MB per bulan, jadi 500 MB cukup 10 bulan. Karena pertambahannya terlihat naik (40, 52, 58), perkiraan ini terlalu optimis, dan itu perlu ditulis di laporan.",
    hint: "Rata-rata dulu, lalu pembagian bulat (//).",
  },
  {
    id: "kerja-01-15", kind: "explain", level: "wawancara",
    prompt: "Pewawancara bertanya: \"A junior engineer deleted a production table. Walk me through what you do, from the first minute to the week after.\" (Artinya: Seorang engineer junior menghapus tabel produksi. Ceritakan apa yang kamu lakukan, dari menit pertama sampai seminggu sesudahnya.) Jawab dalam bahasa Inggris, 5 sampai 7 kalimat.",
    model: "First, I would stop anything that could make it worse, such as scheduled jobs that write to that table, and tell the team I am handling it. Then I would confirm what was deleted and when, and declare an incident if users are affected, with one person keeping a status update on a fixed schedule. I would restore to a new database at a point just before the deletion, check row counts and totals, and copy the missing rows back instead of overwriting production. Once the service is healthy, I would tell stakeholders what was lost, for example the transactions that could not be recovered. Within a few days we would hold a blameless post-mortem to find why one command could delete production data. The actions might be limiting production write access, requiring a second reviewer for destructive scripts, and testing restores every month.",
    hint: "Urutannya: hentikan yang memperparah, ukur, kabari, pulihkan ke titik sebelum kejadian, periksa, lalu postmortem.",
  },
  {
    id: "kerja-01-16", kind: "explain", level: "wawancara",
    prompt: "Pewawancara bertanya: \"What is the difference between high availability, backup and disaster recovery?\" (Artinya: Apa beda high availability, cadangan, dan disaster recovery?) Jawab dalam bahasa Inggris, 3 sampai 5 kalimat, dengan satu contoh kejadian yang tidak bisa diselesaikan oleh replika.",
    model: "High availability keeps a service running through everyday failures, usually with a standby server and failover. A backup is a separate copy of the data from an earlier moment, used to get data back. Disaster recovery is the plan for rare, large events, such as losing a whole site, and it sets how much data loss (RPO) and downtime (RTO) we can accept. A replica does not help if someone deletes a table by mistake, because the deletion is replicated too, so we need point-in-time recovery or a backup.",
    hint: "Satu kalimat per istilah, lalu contoh penghapusan.",
  },
];
