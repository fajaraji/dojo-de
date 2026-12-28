export const drills = [
  { id: "cloud-09-01", kind: "match", prompt: "Pasangkan kebutuhan dengan yang memenuhinya.",
    rows: ["Mengolah data besar di banyak mesin", "Mengatur siapa boleh membaca tabel", "Ruang berisi notebook dan job tim"],
    choices: ["Spark", "Unity Catalog", "Workspace"], answer: [0, 1, 2],
    why: "Spark mesin olahnya, Unity Catalog izinnya, workspace ruang kerjanya.", hint: "Satu untuk olah, satu untuk izin, satu untuk tempat." },
  { id: "cloud-09-02", kind: "multi", prompt: "Mana yang merupakan batasan Free Edition? (pilih semua)",
    options: ["Hanya compute serverless", "Satu SQL warehouse kecil", "Tidak boleh untuk tujuan komersial", "Data dihapus saat kuota harian habis"], answer: [0, 1, 2],
    why: "Saat kuota habis compute dimatikan, tetapi data tidak dihapus.", hint: "Satu pilihan salah soal nasib data." },
  { id: "cloud-09-03", kind: "match", prompt: "Pasangkan pekerjaan dengan compute yang paling wajar.",
    rows: ["Mencoba transformasi baris demi baris", "Job terjadwal jam 2 pagi", "Dashboard yang dibuka 30 analis"],
    choices: ["All-purpose atau serverless notebook", "Jobs compute", "SQL warehouse"], answer: [0, 1, 2],
    why: "Eksplorasi butuh mesin yang interaktif, job butuh mesin yang mati sendiri, dan query analis dilayani SQL warehouse.", hint: "Dashboard memakai SQL." },
  { id: "cloud-09-04", kind: "yesno", prompt: "Kamu memakai serverless compute untuk sebuah notebook streaming.", statements: ["Kamu bisa membuka Spark UI-nya.", "Trigger availableNow bisa dipakai.", "Kamu tidak perlu memilih ukuran server."], answer: [false, true, true],
    why: "Serverless tidak punya Spark UI (pakai query profile). Streaming di sana memakai availableNow.", hint: "Ingat yang hilang di serverless." },
  { id: "cloud-09-05", kind: "py", prompt: "Buat job berparameter: dengan <code>tanggal = \"2025-10-30\"</code>, cetak jumlah pesanan di <code>/data/app/orders.csv</code> yang <code>order_ts</code>-nya diawali tanggal itu (satu angka saja).",
    start: `import pandas as pd

tanggal = "2025-10-30"
o = pd.read_csv("/data/app/orders.csv")
print(len(o))`,
    solution: `import pandas as pd

tanggal = "2025-10-30"
o = pd.read_csv("/data/app/orders.csv")
print(int(o["order_ts"].str.startswith(tanggal).sum()))`,
    why: "Tanggal sebagai parameter membuat kode yang sama bisa mengolah hari mana pun.", hint: "str.startswith lalu jumlahkan." },
  { id: "cloud-09-06", kind: "choice", prompt: "Apa arti bagian pertama dari nama <code>prod.bersih.orders</code>?",
    options: ["Katalog", "Skema", "Metastore", "Workspace"], answer: 0,
    why: "Urutannya catalog.schema.table. Metastore dan workspace tidak ditulis di nama tabel.", hint: "Tingkat paling luar di nama." },
  { id: "cloud-09-07", kind: "order", prompt: "Urutkan langkah memberi akses ke folder S3 lama lewat Unity Catalog.",
    options: ["Buat external volume di folder itu", "Buat storage credential", "Salin semua berkas ke laptop", "Buat external location", "Beri izin baca pada volume"], answer: [1, 3, 0, 4],
    why: "Credential dulu, lalu lokasi yang memakainya, lalu volume di dalam lokasi itu, lalu izin. Menyalin ke laptop tidak diperlukan.", hint: "Cara masuk dulu, baru alamatnya." },
  { id: "cloud-09-08", kind: "sql", level: "menengah", prompt: "Sebelum memberi akses, hitung isi yang akan dilihat analis: jumlah pesanan per <code>status</code> di <code>app.orders</code> untuk Oktober 2025. Kolom <code>status</code>, <code>pesanan</code>. Urutkan menurut pesanan terbanyak, lalu status.", ordered: true,
    solution: "select status, count(*) as pesanan from app.orders where order_ts >= '2025-10-01' and order_ts < '2025-11-01' group by status order by pesanan desc, status",
    why: "Rentang setengah terbuka menangkap seluruh Oktober termasuk jam-jam di tanggal 31.", hint: "order_ts >= 1 Okt dan < 1 Nov." },
  { id: "cloud-09-09", kind: "multi", prompt: "Izin apa yang dibutuhkan grup untuk membaca <code>prod.bersih.orders</code>? (pilih semua)",
    options: ["USE CATALOG pada prod", "USE SCHEMA pada prod.bersih", "SELECT pada tabel", "MANAGE pada metastore"], answer: [0, 1, 2],
    why: "MANAGE tidak dibutuhkan untuk membaca.", hint: "Satu izin per tingkat nama." },
  { id: "cloud-09-10", kind: "choice", prompt: "Kamu ingin tahu kolom mana yang memakai <code>orders.status</code>. Tempat pertama yang dibuka?",
    options: ["Tab Lineage di Catalog Explorer", "Tab Logs pada SQL warehouse", "Halaman harga Databricks", "Daftar pengguna workspace"], answer: 0,
    why: "Lineage Unity Catalog sampai tingkat kolom. Data yang sama ada di system.access.column_lineage.", hint: "Catatan asal dan pemakai data." },
  { id: "cloud-09-11", kind: "py", prompt: "Tulis pemuat yang idempoten. <code>berkas</code> berisi nama dan jumlah baris. Panggil <code>muat()</code> dua kali; tiap panggilan mencetak total baris yang sudah dimuat.",
    start: `berkas = {"a.csv": 10, "b.csv": 15}
total = 0

def muat():
    global total
    for n in berkas:
        total += berkas[n]
    print(total)

muat()
muat()`,
    solution: `berkas = {"a.csv": 10, "b.csv": 15}
total = 0
sudah = set()

def muat():
    global total
    for n in berkas:
        if n not in sudah:
            total += berkas[n]
            sudah.add(n)
    print(total)

muat()
muat()`,
    why: "Catat berkas yang sudah dimuat, lalu lewati. Itu gagasan di balik COPY INTO.", hint: "Butuh satu set di luar fungsi." },
  { id: "cloud-09-12", kind: "choice", prompt: "Kamu ingin kolom baru dari sumber tidak mengubah skema, tetapi nilainya tidak hilang. Mode Auto Loader?",
    options: ["rescue", "none", "failOnNewColumns", "addNewColumns"], answer: 0,
    why: "rescue menaruh kolom baru di kolom penyelamat. none mengabaikannya, sedangkan dua lainnya menghentikan stream.", hint: "Namanya berarti menyelamatkan." },
  { id: "cloud-09-13", kind: "match", prompt: "Pilih objek yang tepat.",
    rows: ["Menerima berkas baru dan hanya menambah", "Ringkasan yang harus mengikuti koreksi data lama", "Folder berisi CSV mentah"],
    choices: ["Streaming table", "Materialized view", "Volume"], answer: [0, 1, 2],
    why: "Streaming table untuk data baru, materialized view untuk hasil query yang disimpan, volume untuk berkas.", hint: "Volume bukan tabel." },
  { id: "cloud-09-14", kind: "number", prompt: "Expectation <code>DROP ROW</code> dengan syarat <code>voucher_code IS NOT NULL</code> dipasang pada <code>app.orders</code>. Berapa baris yang terbuang?",
    answerSql: "select count(*) from app.orders where voucher_code is null",
    why: "Sebagian besar pesanan memang tanpa voucher. Aturan itu salah: kosong di kolom ini sah.", hint: "Hitung yang voucher_code-nya NULL." },
  { id: "cloud-09-15", kind: "order", prompt: "Task tengah malam gagal. Urutkan tindakanmu.",
    options: ["Baca pesan error task yang gagal", "Hapus semua tabel hasil", "Betulkan penyebabnya", "Periksa apakah task aman diulang", "Jalankan repair run"], answer: [0, 2, 3, 4],
    why: "Pahami, betulkan, pastikan mengulang tidak menggandakan data, lalu repair. Menghapus semua hasil tidak perlu dan berbahaya.", hint: "Satu pilihan jangan dilakukan." },
  { id: "cloud-09-16", kind: "choice", prompt: "Perintah mana yang memeriksa berkas bundle tanpa membuat apa pun di workspace?",
    options: ["databricks bundle validate", "databricks bundle deploy", "databricks bundle run", "databricks bundle init"], answer: 0,
    why: "validate hanya memeriksa. deploy membuat atau memperbarui, run menjalankan, init membuat proyek dari templat.", hint: "Kata kerjanya berarti memeriksa." },
  { id: "cloud-09-17", kind: "yesno", prompt: "Perawatan tabel Delta di Databricks.", statements: ["Liquid clustering bisa digabung dengan ZORDER.", "VACUUM secara bawaan menyimpan berkas lama 7 hari.", "Predictive optimization bisa menjalankan OPTIMIZE otomatis pada tabel managed."], answer: [false, true, true],
    why: "Liquid clustering tidak kompatibel dengan partisi maupun ZORDER.", hint: "Satu pasangan alat tidak bisa berdampingan." },
  { id: "cloud-09-18", kind: "choice", prompt: "Pada Delta Sharing, sebutan untuk kumpulan tabel yang dibagikan?",
    options: ["Share", "Recipient", "Provider", "Volume"], answer: 0,
    why: "Provider membuat share, lalu memberi recipient izin SELECT atasnya.", hint: "Bukan orangnya, tetapi paketnya." },
  { id: "cloud-09-19", kind: "explain", prompt: "Pertanyaan wawancara: \"Untuk apa MLflow, dan apa bagian data engineer di dalamnya?\"",
    model: "MLflow mencatat setiap percobaan model (parameter, metrik, berkas) dan menyimpan model berversi di registry Unity Catalog dengan nama tiga bagian. Bagianku menyediakan data latih yang bisa diulang, menjadwalkan penilaian ulang sebagai job, mengatur izin, dan memastikan job memuat model lewat alias seperti Champion, bukan nomor versi.",
    hint: "Sebut tracking, registry, lalu pekerjaanmu." },
  { id: "cloud-09-20", kind: "number", prompt: "Angka contoh: 3 DBU per node per jam, 5 node, job 20 menit, harga 0,30 dolar per DBU, 30 kali sebulan. Berapa dolar biaya DBU sebulan?",
    answerSql: "select (3 * 5 * (20.0 / 60) * 0.30 * 30)::numeric(10,0)",
    why: "20 menit = 1/3 jam. 3 x 5 x 1/3 = 5 DBU sekali jalan, 1,5 dolar, 45 dolar sebulan. Biaya mesin cloud belum termasuk.", hint: "Ubah menit ke jam dulu." },
  { id: "cloud-09-21", kind: "match", prompt: "Pasangkan istilah Databricks dengan padanan fungsinya di Fabric.",
    rows: ["Volume", "Lakeflow Jobs", "DBU"],
    choices: ["Bagian Files di Lakehouse", "Pipeline Data Factory", "Capacity Unit"], answer: [0, 1, 2],
    why: "Padanan fungsi, bukan kesamaan persis: DBU dibayar per pemakaian, CU datang dari kapasitas.", hint: "Berkas, penjadwal, satuan biaya." },
  { id: "cloud-09-22", kind: "explain", level: "wawancara", prompt: "Pertanyaan wawancara: \"Rancang alur dari CSV pemasok sampai dashboard di Databricks.\"",
    model: "Berkas masuk ke volume di katalog mentah. Auto Loader memuatnya ke streaming table, dengan kolom penyelamat untuk perubahan skema. Tabel bersih memakai expectation: DROP ROW untuk baris rusak, FAIL UPDATE untuk kunci yang hilang. Ringkasan berupa materialized view. Lakeflow Jobs menjadwalkannya di jobs compute atau serverless, analis membaca lewat SQL warehouse dengan izin ke grup, dan semuanya didefinisikan sebagai bundle di Git.",
    hint: "Ikuti data dari berkas sampai pembacanya, lalu jadwal, izin, dan pengiriman kode." },
  { id: "cloud-09-23", kind: "multi", level: "wawancara", prompt: "Biaya Databricks bulan ini naik dua kali lipat. Mana pemeriksaan yang masuk akal? (pilih semua)",
    options: ["Jumlahkan DBU per sku_name di system.billing.usage", "Cari job yang berjalan di all-purpose compute", "Cek compute yang menganggur tanpa auto termination", "Turunkan masa simpan VACUUM menjadi nol"], answer: [0, 1, 2],
    why: "Ukur dulu di mana DBU habis. VACUUM nol merusak keamanan data lama dan bukan sumber biaya compute yang biasa.", hint: "Satu pilihan berbahaya." },
  { id: "cloud-09-24", kind: "choice", level: "wawancara", prompt: "Analis mengeluh ringkasan penjualan tertinggal sehari, padahal pesanan sudah ada di tabel bersih. Apa yang kamu periksa dulu?",
    options: [
      "Kapan materialized view terakhir di-refresh",
      "Apakah analis punya izin MANAGE",
      "Apakah tabel memakai liquid clustering",
      "Berapa harga DBU di region itu",
    ], answer: 0,
    why: "Materialized view hanya berubah saat di-refresh. Cek jadwal dan hasil job refresh-nya.", hint: "Hasil tersimpan punya waktu perbarui." },
  { id: "cloud-09-25", kind: "explain", level: "wawancara", prompt: "Pertanyaan wawancara: \"Apa beda Databricks dan Microsoft Fabric, dan kapan memilih yang mana?\"",
    model: "Keduanya lakehouse berbasis Delta. Databricks tersedia di AWS, Azure, dan Google Cloud, kuat di Spark dan rekayasa data, dengan Unity Catalog dan tagihan DBU per pemakaian. Fabric adalah layanan Microsoft yang menyatukan ingest, gudang data, dan Power BI dalam satu kapasitas. Aku pilih menurut alat yang sudah dipakai tim, kebutuhan multi-cloud, dan cara organisasi ingin membayar. Keduanya juga bisa dipakai bersama lewat mirrored catalog.",
    hint: "Sebut persamaan, dua atau tiga beda, lalu dasar memilih." },
];
