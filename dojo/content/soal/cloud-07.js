// Soal bab cloud-07. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
  { id: "cloud-07-01", kind: "py", prompt: "Baca <code>/data/raw/supplier_price_upload.csv</code> dengan semua kolom sebagai teks, lalu cetak dua angka, satu per baris: jumlah baris yang <code>price_text</code>-nya angka polos (hanya digit), dan jumlah baris yang <code>price_text</code>-nya berawalan <code>Rp</code>.",
    start: `import pandas as pd

h = pd.read_csv("/data/raw/supplier_price_upload.csv", dtype=str)
print(h["price_text"].notna().sum())`,
    solution: `import pandas as pd

h = pd.read_csv("/data/raw/supplier_price_upload.csv", dtype=str)
t = h["price_text"].fillna("")
print(t.str.fullmatch(r"\\d+").sum())
print(t.str.startswith("Rp").sum())`,
    why: "Hanya sebagian kecil yang bisa dibaca sebagai angka apa adanya. Sisanya harus dibersihkan dengan aturan yang kamu tulis, itulah gunanya membaca sebagai teks dulu.", hint: "str.fullmatch untuk seluruh teks, str.startswith untuk awalan." },
  { id: "cloud-07-02", kind: "match", prompt: "Pasangkan kebutuhan dengan mode baca Spark.",
    rows: ["Job harus berhenti pada baris rusak pertama", "Baris rusak diperiksa belakangan, tidak ada yang hilang", "Baris rusak boleh lenyap tanpa jejak"],
    choices: ["PERMISSIVE", "DROPMALFORMED", "FAILFAST"], answer: [2, 0, 1],
    why: "FAILFAST melempar error, PERMISSIVE menyimpan barisnya, DROPMALFORMED membuangnya.", hint: "Nama mode menggambarkan sikapnya." },
  { id: "cloud-07-03", kind: "choice", prompt: "Kamu membaca kolom <code>items</code> bertipe array of struct. Mana yang menghasilkan satu baris per barang dan tetap menyimpan pesanan yang daftarnya kosong?",
    options: ["sf.explode_outer(\"items\")", "sf.explode(\"items\")", "sf.col(\"items\").getItem(0)", "sf.from_json(\"items\", skema)"], answer: 0,
    why: "explode_outer memberi baris berisi NULL untuk daftar kosong. getItem(0) hanya mengambil unsur pertama, dan from_json mengurai teks, bukan memecah daftar.", hint: "Perhatikan kata outer, seperti di outer join." },
  { id: "cloud-07-04", kind: "multi", prompt: "Mana yang benar tentang UDF Python di Spark?",
    options: ["Fungsi bawaan sebaiknya dicoba lebih dulu", "UDF harus menangani None sendiri", "UDF biasa selalu lebih cepat daripada fungsi bawaan", "pandas_udf menerima banyak nilai sekali panggil"], answer: [0, 1, 3],
    why: "Fungsi bawaan berjalan di mesin Spark, sehingga lebih cepat daripada UDF. pandas_udf menerima Series.", hint: "Satu pernyataan terlalu optimistis soal kecepatan." },
  { id: "cloud-07-05", kind: "sql", level: "menengah", prompt: "Padanan <code>row_number</code>: untuk setiap <code>channel</code> di <code>app.orders</code>, tampilkan pesanan dengan <code>shipping_fee</code> terbesar (kalau seri, ambil <code>order_id</code> terkecil). Kolom: <code>channel</code>, <code>order_id</code>, <code>shipping_fee</code>. Urutkan menurut channel.",
    ordered: true,
    solution: "select channel, order_id, shipping_fee from (select channel, order_id, shipping_fee, row_number() over (partition by channel order by shipping_fee desc, order_id) as n from app.orders) x where n = 1 order by channel",
    why: "Nomor 1 per channel dengan penentu urutan order_id memberi satu baris yang pasti.", hint: "row_number() over (partition by channel order by shipping_fee desc, order_id), lalu saring n = 1." },
  { id: "cloud-07-06", kind: "py", level: "menengah", prompt: "Dari <code>/data/raw/customer_snapshot.csv</code>, ambil versi terbaru setiap pelanggan (menurut <code>snapshot_date</code>). Cetak jumlah pelanggan, lalu jumlah pelanggan yang segmennya pada versi terbaru adalah <code>Gold</code>.",
    start: `import pandas as pd

s = pd.read_csv("/data/raw/customer_snapshot.csv")
print(len(s))`,
    solution: `import pandas as pd

s = pd.read_csv("/data/raw/customer_snapshot.csv")
akhir = s.sort_values("snapshot_date", ascending=False).drop_duplicates("customer_id")
print(len(akhir))
print((akhir["segment"] == "Gold").sum())`,
    why: "Urutkan dari yang terbaru lalu ambil baris pertama per pelanggan, padanan row_number menurun.", hint: "sort_values menurun, lalu drop_duplicates(\"customer_id\")." },
  { id: "cloud-07-07", kind: "number", prompt: "Dengan <code>left_anti</code>, berapa produk di <code>app.products</code> yang tidak pernah muncul di <code>app.order_items</code>?",
    answerSql: "select count(*) from app.products p where not exists (select 1 from app.order_items i where i.product_id = p.product_id)",
    why: "Anti join menyimpan baris kiri tanpa pasangan.", hint: "Di SQL: not exists." },
  { id: "cloud-07-08", kind: "sql", prompt: "Padanan <code>pivot</code> lalu <code>fillna(0)</code>: dari <code>app.orders</code> bulan September dan Oktober 2025, tampilkan <code>bulan</code> (format <code>YYYY-MM</code>), jumlah <code>shipped</code>, dan jumlah <code>processing</code>. Nol, bukan NULL. Urutkan menurut bulan.",
    ordered: true,
    solution: "select to_char(order_ts, 'YYYY-MM') as bulan, count(*) filter (where status = 'shipped') as shipped, count(*) filter (where status = 'processing') as processing from app.orders where order_ts >= date '2025-09-01' group by 1 order by 1",
    why: "count(*) filter menghasilkan 0 untuk kelompok tanpa baris, sedangkan pivot Spark memberi NULL yang diisi fillna.", hint: "count(*) filter (where status = ...) per kolom." },
  { id: "cloud-07-09", kind: "choice", prompt: "Sebuah MERGE memakai <code>whenMatchedUpdate(condition=\"s.updated_at > t.updated_at\")</code>. Apa gunanya syarat itu?",
    options: ["Menjalankan ulang job tidak mengubah hasil", "Menghapus baris lama dari target", "Menambahkan kolom baru otomatis", "Mempercepat pencocokan kunci"], answer: 0,
    why: "Baris yang sudah diperbarui tidak lagi memenuhi syarat, sehingga mengulang job aman. Data lama yang datang terlambat juga tidak menimpa yang lebih baru.", hint: "Pikirkan job yang dijalankan dua kali." },
  { id: "cloud-07-10", kind: "py", level: "menengah", prompt: "Simulasi MERGE: dari <code>/data/app/orders.csv</code> (target) dan <code>/data/raw/orders_batch2.csv</code> (sumber), cetak tiga angka, satu per baris: jumlah pesanan sumber yang cocok dengan target, jumlah yang baru, dan jumlah baris target sesudah MERGE.",
    start: `import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
b = pd.read_csv("/data/raw/orders_batch2.csv")
print(len(o) + len(b))`,
    solution: `import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
b = pd.read_csv("/data/raw/orders_batch2.csv")
cocok = b["order_id"].isin(o["order_id"]).sum()
print(cocok)
print(len(b) - cocok)
print(len(o) + len(b) - cocok)`,
    why: "Baris cocok diubah, tidak menambah baris. Hanya pesanan baru yang menambah jumlah.", hint: "isin memberi penanda cocok." },
  { id: "cloud-07-11", kind: "yesno", prompt: "Tentang menulis tabel Delta berpartisi per bulan.", statements: ["mode overwrite tanpa opsi mengganti seluruh tabel.", "replaceWhere bisa mengganti satu bulan saja.", "Partisi per order_id adalah pilihan yang baik."], answer: [true, true, false],
    why: "order_id bernilai sangat banyak, jadi akan membuat ribuan folder berisi satu baris.", hint: "Partisi butuh kolom dengan sedikit nilai." },
  { id: "cloud-07-12", kind: "order", prompt: "Urutkan langkah mencari penyebab job lambat. Ada satu langkah yang tidak perlu.",
    options: ["Cari job paling lama di tab Jobs", "Buka stage paling lama di dalamnya", "Bandingkan task median dengan task terlama", "Ganti seluruh cluster dengan yang lebih besar", "Periksa spill dan ukuran shuffle"], answer: [0, 1, 2, 4],
    why: "Ukur dulu, dari job ke stage ke task. Memperbesar cluster sebelum tahu penyebabnya bisa tidak menolong sama sekali, misalnya pada skew.", hint: "Dari yang besar ke yang kecil." },
  { id: "cloud-07-13", kind: "choice", prompt: "Di keluaran <code>explain()</code>, apa tanda bahwa Spark memakai broadcast join?",
    options: ["BroadcastHashJoin di rencana", "SortMergeJoin di rencana", "Dua Exchange di sisi join", "Kata Coalesce di rencana"], answer: 0,
    why: "SortMergeJoin dengan dua Exchange adalah join biasa: Exchange nama lain shuffle di rencana Spark, dan kedua sisi harus ditukar dulu.", hint: "Namanya memuat kata broadcast." },
  { id: "cloud-07-14", kind: "py", level: "menengah", prompt: "Cari kunci timpang di <code>/data/app/order_items.csv</code>. Cetak <code>product_id</code> dengan baris terbanyak, jumlah barisnya, lalu berapa kali lipat jumlah itu dibanding median baris per produk (dibulatkan 1 desimal), masing-masing satu baris.",
    start: `import pandas as pd

items = pd.read_csv("/data/app/order_items.csv")
print(items["product_id"].max())`,
    solution: `import pandas as pd

items = pd.read_csv("/data/app/order_items.csv")
n = items["product_id"].value_counts()
print(n.index[0])
print(n.iloc[0])
print(round(n.iloc[0] / n.median(), 1))`,
    why: "Memeriksa jumlah baris per kunci adalah langkah pertama sebelum memilih obat untuk skew.", hint: "value_counts sudah urut dari terbanyak." },
  { id: "cloud-07-15", kind: "yesno", prompt: "AQE menyala dengan pengaturan bawaan.", statements: ["Partisi kecil hasil shuffle bisa digabungkan otomatis.", "Partisi 100 MB di antara median 2 MB dipecah sebagai skew.", "Join bisa berubah menjadi broadcast join saat berjalan."], answer: [true, false, true],
    why: "Skew join butuh partisi di atas 256 MB sekaligus lebih dari 5 kali median.", hint: "Ingat dua syarat skew." },
  { id: "cloud-07-16", kind: "choice", prompt: "Kamu harus menambah jumlah partisi dari 4 menjadi 200 sebelum join besar. Mana yang bisa?",
    options: ["repartition(200)", "coalesce(200)", "cache()", "persist()"], answer: 0,
    why: "coalesce hanya bisa menurunkan jumlah partisi. cache dan persist tidak mengubah jumlah partisi.", hint: "Hanya satu yang bisa menaikkan." },
  { id: "cloud-07-17", kind: "match", prompt: "Pasangkan kebutuhan dengan alatnya.",
    rows: ["Satu DataFrame dibaca tiga aksi", "Rencana query makin panjang di perulangan", "Simpan hanya di disk karena memori sempit"],
    choices: ["cache()", "checkpoint()", "persist(StorageLevel.DISK_ONLY)"], answer: [0, 1, 2],
    why: "cache menyimpan untuk dipakai ulang, checkpoint memutus rencana, persist memilih tingkat simpan.", hint: "Yang memotong rencana hanya satu." },
  { id: "cloud-07-18", kind: "choice", prompt: "Kamu ingin job terjadwal tiap jam yang mengolah semua berkas baru lalu berhenti, tetap memakai checkpoint. Trigger apa?",
    options: ["availableNow=True", "processingTime=\"1 hour\"", "continuous=\"1 second\"", "outputMode(\"complete\")"], answer: 0,
    why: "availableNow mengolah semua yang tersedia lalu selesai, cocok untuk penjadwal. processingTime membuat job hidup terus, dan outputMode bukan trigger.", hint: "Nama trigger yang berarti 'yang ada sekarang'." },
  { id: "cloud-07-19", kind: "number", prompt: "Watermark 10 menit. Waktu kejadian terbesar yang sudah dilihat pukul 14:37. Sebuah event pukul 14:24 tiba. Berapa menit event itu di bawah watermark?",
    answerSql: "select 14 * 60 + 37 - 10 - (14 * 60 + 24)",
    why: "Watermark 14:27, event 14:24, jadi 3 menit di bawahnya. Ia tidak lagi dijamin ikut dihitung, tetapi masih terhitung selama jendelanya belum ditutup.", hint: "Watermark = terbesar dikurangi batas." },
  { id: "cloud-07-20", kind: "explain", level: "wawancara", prompt: "Pertanyaan wawancara: \"Bagaimana kamu menguji transformasi PySpark sebelum masuk produksi?\"",
    model: "Aku tulis transformasi sebagai fungsi yang menerima DataFrame dan mengembalikan DataFrame, tanpa baca tulis di dalamnya. Lalu tes pytest dengan SparkSession lokal dan data kecil buatan tangan yang memuat kasus sulit: kunci kembar, NULL, daftar kosong. Hasil dibandingkan dengan assertDataFrameEqual, yang secara bawaan tidak memeriksa urutan baris. Tes dijalankan otomatis di CI. Jumlah baris dan total juga diperiksa terhadap data nyata sebelum rilis.",
    hint: "Sebut bentuk fungsinya, data ujinya, dan cara membandingkan." },
  { id: "cloud-07-21", kind: "choice", level: "wawancara", prompt: "Job malam membaca CSV pesanan, menghapus kembar, join dengan produk, lalu menulis. Satu task berjalan jauh lebih lama daripada yang lain di stage join. Urutan penanganan mana yang paling masuk akal?",
    options: [
      "Periksa baris per kunci, lalu broadcast, lalu salting",
      "Tambah executor, lalu tulis ulang semuanya dengan UDF",
      "Ganti ke inferSchema, lalu tambah cache di awal",
      "Hapus kunci yang timpang dari data, lalu jalankan lagi",
    ], answer: 0,
    why: "Ukur dulu, lalu cara termurah (broadcast kalau sisi satunya kecil, AQE), baru salting. Menghapus data mengubah jawaban.", hint: "Ukur, lalu yang murah dulu." },
  { id: "cloud-07-22", kind: "explain", level: "wawancara", prompt: "Pertanyaan wawancara: \"Job Spark yang biasanya 20 menit hari ini 2 jam. Apa yang kamu periksa?\"",
    model: "Aku bandingkan Spark UI dengan jalan normal: job dan stage mana yang berubah, ukuran input dan shuffle, dan jumlah task. Kalau satu task jauh lebih lama, cari kunci yang tiba-tiba gemuk. Kalau spill muncul, partisinya terlalu besar. Kalau input membengkak, cek apakah berkas kecil menumpuk atau data ganda masuk. Lalu cek apakah ada perubahan kode, konfigurasi, atau ukuran cluster. Perbaiki penyebabnya, bukan memperbesar cluster dulu.",
    hint: "Bandingkan dengan jalan normal, lalu lihat skew, spill, dan input." },
  { id: "cloud-07-23", kind: "choice", level: "wawancara", prompt: "Stream membaca pesanan dan menulis ke tabel Delta lewat foreachBatch. Setelah job mati lalu hidup lagi, satu batch diproses ulang. Rancangan tulis mana yang tetap benar?",
    options: [
      "MERGE berdasarkan order_id ke tabel tujuan",
      "Append biasa, karena checkpoint sudah cukup",
      "Append, lalu cache() sebelum menulis batch",
      "Overwrite seluruh tabel dengan isi batch itu",
    ], answer: 0,
    why: "foreachBatch secara bawaan menjamin minimal sekali, jadi batch bisa datang dua kali. MERGE berdasarkan kunci memberi hasil yang sama walau diulang. Overwrite dengan isi satu batch menghapus data lama.", hint: "Cari tulisan yang hasilnya sama walau diulang." },
  { id: "cloud-07-24", kind: "multi", level: "wawancara", prompt: "Di Spark UI, satu stage join punya median task 4 detik, task terlama 9 menit, dan task itu juga spill. Tindakan mana yang masuk akal? (pilih semua)",
    options: [
      "Hitung jumlah baris per kunci join",
      "Pakai broadcast kalau tabel satunya cukup kecil",
      "Periksa apakah AQE skew join menyala",
      "Pakai coalesce(1) sebelum join",
    ], answer: [0, 1, 2],
    why: "Selisih median dan terlama menunjukkan skew. coalesce(1) menaruh semua data di satu task, kebalikan dari yang dibutuhkan.", hint: "Satu pilihan justru menumpuk data." },
];
