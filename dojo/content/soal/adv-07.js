// Soal bab adv-07. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
  { id: "adv-07-01", kind: "multi", prompt: "Mana yang merupakan kelebihan CDC berbasis log dibanding bertanya berkala lewat <code>updated_at</code>?",
    options: ["Penghapusan baris ikut tertangkap", "Perubahan beruntun tidak terlewat", "Tidak perlu pengaturan apa pun di database", "Tidak menanyai tabel berulang-ulang"], answer: [0, 1, 3],
    why: "CDC membaca WAL sehingga melihat setiap perubahan termasuk penghapusan, tanpa query berulang. Ia tetap butuh pengaturan database dan pengawasan.", hint: "Satu pilihan menjanjikan terlalu banyak." },
  { id: "adv-07-02", kind: "match", prompt: "Pasangkan nilai <code>op</code> Debezium dengan artinya.",
    rows: ["op = c", "op = d", "op = r", "op = u"],
    choices: ["Baris baru", "Baris dihapus", "Dibaca saat snapshot", "Baris diubah"], answer: [0, 1, 2, 3],
    why: "c create, d delete, r read (snapshot), u update.", hint: "Huruf awal kata Inggrisnya." },
  { id: "adv-07-03", kind: "py", level: "menengah", prompt: "Terapkan pesan CDC di <code>pesan</code> ke sebuah dict <code>stok</code> (kunci: nilai <code>key</code>, isi: <code>after[\"qty\"]</code>). Lewati pesan yang <code>value</code>-nya None, hapus kunci pada <code>op</code> <code>d</code>, dan abaikan pesan yang <code>lsn</code>-nya tidak lebih besar dari yang terakhir untuk kunci itu. Cetak <code>sorted(stok.items())</code>.",
    start: `pesan = [
    {"key": 1, "value": {"op": "c", "lsn": 10, "after": {"qty": 5}}},
    {"key": 2, "value": {"op": "c", "lsn": 11, "after": {"qty": 7}}},
    {"key": 1, "value": {"op": "u", "lsn": 12, "after": {"qty": 3}}},
    {"key": 1, "value": {"op": "c", "lsn": 10, "after": {"qty": 5}}},
    {"key": 2, "value": {"op": "d", "lsn": 13, "after": None}},
    {"key": 2, "value": None},
]
stok = {}
for p in pesan:
    stok[p["key"]] = p["value"]`,
    solution: `pesan = [
    {"key": 1, "value": {"op": "c", "lsn": 10, "after": {"qty": 5}}},
    {"key": 2, "value": {"op": "c", "lsn": 11, "after": {"qty": 7}}},
    {"key": 1, "value": {"op": "u", "lsn": 12, "after": {"qty": 3}}},
    {"key": 1, "value": {"op": "c", "lsn": 10, "after": {"qty": 5}}},
    {"key": 2, "value": {"op": "d", "lsn": 13, "after": None}},
    {"key": 2, "value": None},
]
stok, posisi = {}, {}
for p in pesan:
    v = p["value"]
    if v is None or v["lsn"] <= posisi.get(p["key"], 0):
        continue
    posisi[p["key"]] = v["lsn"]
    if v["op"] == "d":
        stok.pop(p["key"], None)
    else:
        stok[p["key"]] = v["after"]["qty"]
print(sorted(stok.items()))`,
    why: "Kiriman ulang lsn 10 ditolak, penghapusan menghapus kunci 2, dan tombstone dilewati.", hint: "Simpan lsn terakhir per kunci di dict kedua." },
  { id: "adv-07-04", kind: "choice", prompt: "Kamu menambah consumer baru yang hanya butuh perubahan mulai hari ini, dan tabelnya 2 miliar baris. Pilihan <code>snapshot.mode</code> yang masuk akal untuk connector baru itu?",
    options: ["no_data", "always", "initial", "initial_only"], answer: 0,
    why: "no_data melewati isi lama. initial dan always membaca seluruh tabel, initial_only malah berhenti sesudah snapshot.", hint: "Tidak perlu data lama." },
  { id: "adv-07-05", kind: "choice", prompt: "Untuk apa tombstone dikirim sesudah pesan penghapusan?",
    options: ["Supaya compaction boleh membuang kunci itu", "Supaya consumer mengulang snapshot dari awal", "Supaya WAL database dikosongkan", "Supaya pesan lain di partition dihapus"], answer: 0,
    why: "Pesan kosong untuk sebuah kunci adalah penanda hapus bagi compaction.", hint: "Pikirkan log compaction." },
  { id: "adv-07-06", kind: "order", prompt: "Susun urutan yang terjadi pada pola outbox.",
    options: ["Aplikasi mengubah data dan menulis baris outbox dalam satu transaksi", "Database commit dan mencatat keduanya di WAL", "Debezium membaca baris outbox dari WAL", "Peristiwa diterbitkan ke topic", "Aplikasi mengirim pesan yang sama langsung ke Kafka"], answer: [0, 1, 2, 3],
    why: "Aplikasi tidak perlu mengirim sendiri; itu justru yang dihindari outbox.", hint: "Satu pilihan adalah masalah yang mau dihindari." },
  { id: "adv-07-07", kind: "match", prompt: "Pasangkan dengan jenis connector.",
    rows: ["Debezium membaca PostgreSQL", "Menulis topic ke object storage", "Mengisi tabel gudang data dari topic"],
    choices: ["Source connector", "Sink connector"], answer: [0, 1, 1],
    why: "Source memasukkan data ke Kafka, sink mengeluarkannya.", hint: "Lihat arah datanya terhadap Kafka." },
  { id: "adv-07-08", kind: "yesno", prompt: "Situasi: sink connector dengan <code>errors.tolerance=all</code> dan DLQ terpasang.",
    statements: ["Satu pesan rusak tidak menghentikan connector", "Pesan di DLQ otomatis diperbaiki dan dikirim lagi", "Pesan yang diputar ulang belakangan bisa datang sesudah perubahan yang lebih baru"],
    answer: [true, false, true],
    why: "DLQ hanya menampung. Perbaikan dan pemutaran ulang dikerjakan tim, dengan memperhatikan urutan.", hint: "Antrean surat mati tidak bekerja sendiri." },
  { id: "adv-07-09", kind: "choice", prompt: "Di produksi, kenapa tim sering mematikan <code>auto.register.schemas</code>?",
    options: ["Supaya skema baru masuk lewat rilis yang diperiksa", "Supaya setiap pesan yang dikirim menjadi lebih kecil", "Supaya consumer tidak perlu skema", "Supaya topic tidak bisa dipadatkan"], answer: 0,
    why: "Dengan pendaftaran otomatis, producer apa pun yang di-deploy bisa memperkenalkan bentuk baru tanpa ditinjau.", hint: "Siapa yang boleh mengubah bentuk pesan?" },
  { id: "adv-07-10", kind: "multi", prompt: "Aturan subject <code>FULL</code>. Perubahan mana yang lolos?",
    options: ["Menambah kolom dengan nilai bawaan", "Menghapus kolom yang punya nilai bawaan", "Menambah kolom wajib tanpa bawaan", "Mengganti nama kolom wajib"], answer: [0, 1],
    why: "Dengan nilai bawaan, pembaca lama dan baru sama-sama bisa mengisi yang kurang. Kolom wajib baru dan ganti nama mematahkan satu atau dua arah.", hint: "Apa yang terjadi pada kolom yang hilang?" },
  { id: "adv-07-11", kind: "choice", level: "wawancara", prompt: "Kamu harus mengganti nama <code>shipping_fee</code> menjadi <code>ongkir</code> di topic yang dipakai tiga tim. Langkah pertama yang aman?",
    options: ["Tambah kolom ongkir berbawaan dan isi keduanya", "Ganti namanya lalu kabari tim lain", "Ubah aturan subject menjadi NONE", "Hapus topic lama dan buat yang baru"], answer: 0,
    why: "Tambah dulu, pindahkan consumer satu per satu, baru hapus yang lama.", hint: "Tambah dulu, buang belakangan." },
  { id: "adv-07-12", kind: "number", prompt: "Di tiruan ini partition dipilih dengan <code>kunci % jumlah_partisi</code>, yaitu sisa pembagiannya, tanpa hash. Untuk kunci 10 sampai 13, berapa kunci yang pindah partition saat jumlahnya naik dari 3 menjadi 4?",
    answerPy: `print(sum(k % 3 != k % 4 for k in range(10, 14)))`,
    why: "Hitung 10..13: sisa bagi 3 adalah 1,2,0,1 dan sisa bagi 4 adalah 2,3,0,1. Dua yang berubah (10 dan 11).", hint: "Bandingkan sisa bagi 3 dan 4 tiap kunci." },
  { id: "adv-07-13", kind: "choice", prompt: "Kamu butuh pesan tidak hilang walau satu broker mati. Susunan yang tepat?",
    options: ["Replication 3, min.insync 2, acks all", "Replication 1, min.insync 1, acks all", "Replication 3, min.insync 1, acks 0", "Replication 2, min.insync 2, acks 1"], answer: 0,
    why: "Tiga salinan dengan minimal dua mengikuti, dan producer menunggu semuanya. Satu broker mati masih menyisakan dua, jadi tulisan tetap jalan.", hint: "acks 0 dan 1 tidak menunggu salinan." },
  { id: "adv-07-14", kind: "choice", prompt: "Mana yang benar tentang KRaft?",
    options: ["Controller Kafka mengurus catatan cluster tanpa ZooKeeper", "Nama lain untuk fitur log compaction yang berjalan pada topic", "Format pesan pengganti Avro", "Protokol rebalance di consumer"], answer: 0,
    why: "Sejak Kafka 4.0 mode ZooKeeper dihapus dan hanya KRaft yang ada.", hint: "Menggantikan sebuah layanan terpisah." },
  { id: "adv-07-15", kind: "yesno", prompt: "Situasi: producer dengan <code>transactional.id</code> menulis ke dua topic lalu mengirim email.",
    statements: ["Kedua pesan muncul bersama bagi consumer read_committed", "Kalau transaksi dibatalkan, email yang sudah terkirim ikut batal", "Consumer bawaan hanya melihat pesan yang sudah commit"],
    answer: [true, false, false],
    why: "Transaksi hanya mencakup Kafka. Bawaan isolation.level adalah read_uncommitted.", hint: "Apa yang ada di luar Kafka?" },
  { id: "adv-07-16", kind: "py", level: "menengah", prompt: "Pesan masuk per menit ada di <code>masuk</code>, consumer sanggup 100 per menit, lag awal 0 dan tidak pernah negatif. Cetak lag setelah menit terakhir.",
    start: `masuk = [50, 250, 250, 50, 50]
print(sum(masuk))`,
    solution: `masuk = [50, 250, 250, 50, 50]
lag = 0
for n in masuk:
    lag = max(0, lag + n - 100)
print(lag)`,
    why: "Lag tidak bisa negatif, jadi kelebihan kemampuan di menit sepi tidak disimpan.", hint: "lag = max(0, lag + n - 100)" },
  { id: "adv-07-17", kind: "choice", prompt: "Deploy consumer yang hanya restart beberapa detik memicu rebalance tiap kali. Pengaturan mana yang membantu?",
    options: ["group.instance.id tetap per consumer", "enable.auto.commit=false di setiap consumer", "cleanup.policy=compact", "acks=1 di producer"], answer: 0,
    why: "Static membership membuat anggota yang kembali cepat tetap memegang partitionnya.", hint: "Beri identitas tetap." },
  { id: "adv-07-18", kind: "match", prompt: "Pasangkan topic dengan pengaturan.",
    rows: ["Klik situs yang hanya dipakai 3 hari", "Profil terbaru setiap pelanggan untuk dibaca aplikasi baru", "Kejadian pesanan yang harus lengkap selama 30 hari"],
    choices: ["delete dengan retention sesuai kebutuhan", "compact"], answer: [0, 1, 0],
    why: "Compaction cocok untuk keadaan terkini per kunci; riwayat butuh delete dengan retention cukup panjang.", hint: "Riwayat atau keadaan terkini?" },
  { id: "adv-07-19", kind: "multi", prompt: "Olahan mana yang stateful (harus mengingat)?",
    options: ["Menghitung pesanan per kota", "Membuang kolom email", "Menggabung klik dengan data pelanggan terbaru", "Menyaring pesanan batal"], answer: [0, 2],
    why: "Hitungan dan join butuh ingatan. Membuang kolom dan menyaring bisa dikerjakan per pesan.", hint: "Apakah hasilnya bergantung pada pesan sebelumnya?" },
  { id: "adv-07-20", kind: "sql", level: "menengah", prompt: "Tiruan stream-table join di SQL: untuk klik <code>raw.web_events</code> pelanggan 322 pada 2025-09-01, tampilkan <code>event_id</code>, <code>page</code>, dan <code>city_name</code> pelanggannya. Urutkan menurut event_id.",
    ordered: true,
    solution: "select e.event_id, e.page, ci.city_name from raw.web_events e join app.customers c using (customer_id) join app.cities ci using (city_id) where e.customer_id = 322 and e.event_ts::date = date '2025-09-01' order by e.event_id",
    why: "Join biasa di data yang sudah diam. Di aliran, hasilnya bergantung pada isi tabel saat klik tiba.", hint: "Join web_events, customers, lalu cities." },
  { id: "adv-07-21", kind: "choice", prompt: "Backpressure muncul di job Flink. Apa yang pertama dilakukan?",
    options: ["Cari tugas hilir yang paling sibuk", "Perpanjang retention topic sumbernya dulu", "Turunkan replication factor", "Matikan checkpoint"], answer: 0,
    why: "Penyumbat biasanya tugas sibuk di hilir dari rantai tugas yang tertekan.", hint: "Siapa yang membuat yang lain menunggu?" },
  { id: "adv-07-22", kind: "choice", prompt: "Di Event Hubs, apa padanan sebuah topic Kafka?",
    options: ["Event hub", "Namespace", "Consumer group", "Partition"], answer: 0,
    why: "Cluster dipadankan dengan namespace, topic dengan event hub.", hint: "Nama layanannya sendiri." },
  { id: "adv-07-23", kind: "explain", level: "wawancara", prompt: "Pewawancara: \"Bagaimana kamu mengalirkan perubahan tabel pesanan ke gudang data tanpa kehilangan dan tanpa dobel?\" Jawab dalam beberapa kalimat.",
    model: "Saya pakai CDC berbasis log, misalnya Debezium di Kafka Connect, dengan snapshot awal lalu membaca WAL. Kunci pesannya kunci utama supaya urutan per baris terjaga. Topic-nya punya replication factor 3, min.insync.replicas 2, dan producer acks=all. Penerapan di gudang dibuat idempoten dengan upsert berdasarkan kunci dan posisi log, karena kiriman ulang mungkin terjadi. Penghapusan dan tombstone ditangani, skema dijaga registry, pesan rusak ke DLQ, dan saya memantau lag serta ukuran WAL yang ditahan replication slot.",
    hint: "Sumber, urutan, ketahanan, penerapan, pemantauan." },
  { id: "adv-07-24", kind: "explain", level: "wawancara", prompt: "Pewawancara: \"Consumer lag terus naik. Ceritakan cara kamu mendiagnosisnya.\"",
    model: "Saya lihat lag per partition: semua naik atau hanya satu. Kalau satu, saya periksa kunci yang timpang atau pesan yang gagal berulang. Kalau semua, saya ukur lama olah per batch, cek apakah sistem tujuan yang lambat, dan cek rebalance berulang akibat max.poll.interval.ms terlampaui. Obatnya sesuai sebab: tulis per batch, tambah consumer sampai sebanyak partition, perbaiki tujuan, atau turunkan max.poll.records. Lalu saya pastikan lag benar-benar turun.",
    hint: "Per partition dulu, lalu cari sebabnya." },
];
