// Soal bab cloud-03. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
    { id: "cloud-03-01", kind: "choice", prompt: "Tabel pesananmu 2 TB, sedangkan RAM laptopmu 16 GB. Kenapa Spark lebih cocok daripada pandas?",
      options: [
        "pandas tidak bisa membaca CSV",
        "pandas memuat seluruh tabel ke memori satu mesin, Spark membaginya",
        "Spark selalu lebih cepat daripada pandas untuk data berapa pun",
        "Spark tidak memakai memori sama sekali",
      ], answer: 1,
      why: "Dokumentasi pandas menyebut pandas dibuat untuk analisis di memori, sehingga data yang lebih besar dari memori sulit diolah. Spark memotong data menjadi partisi dan menjalankan satu task per partisi di executor, jadi beban dibagi ke banyak mesin. Untuk data kecil seperti TokoKita, pandas tetap cukup.",
      hint: "Di mana pandas menyimpan datanya?" },
    { id: "cloud-03-02", kind: "choice", prompt: "Di kode berikut, baris mana yang membuat Spark mulai membaca dan menghitung data?<pre><code>a = spark.read.parquet(\"data/orders\")\nb = a.filter(a[\"status\"] == \"completed\")\nc = b.select(\"order_id\", \"channel\")\nprint(c.count())</code></pre>",
      options: ["Baris 1", "Baris 2", "Baris 3", "Baris 4"], answer: 3,
      why: "filter dan select adalah transformasi, jadi hanya dicatat sebagai rencana. count() adalah aksi karena meminta hasil (jumlah baris), sehingga Spark baru bekerja di baris 4.",
      hint: "Cari operasi yang meminta hasil, bukan DataFrame baru." },
    { id: "cloud-03-03", kind: "choice", prompt: "Mana yang <b>benar</b> tentang lazy evaluation di Spark?",
      options: [
        "Spark menghitung setiap transformasi segera supaya error cepat ketahuan",
        "Transformasi dicatat dulu, lalu dihitung ketika aksi meminta hasil",
        "Lazy evaluation berarti Spark menyimpan semua hasil antara di driver",
        "Lazy evaluation hanya berlaku untuk Spark SQL, tidak untuk DataFrame",
      ], answer: 1,
      why: "Dokumentasi Spark: semua transformasi lazy; mereka hanya mengingat langkah yang diterapkan, dan baru dihitung saat aksi butuh hasil. Karena seluruh rangkaiannya sudah diketahui sebelum dihitung, Spark bisa memilih cara yang paling hemat. DataFrame PySpark juga dievaluasi secara lazy. Spark SQL dan DataFrame memakai mesin yang sama.",
      hint: "Kapan pekerjaan berat sebenarnya terjadi?" },
    { id: "cloud-03-04", kind: "choice", prompt: "Operasi mana yang biasanya memicu <b>shuffle</b>?",
      options: [
        "<code>df.filter(df[\"qty\"] &gt;= 3)</code>",
        "<code>df.select(\"order_id\", \"qty\")</code>",
        "<code>df.groupBy(\"channel\").agg(sf.count(\"order_id\"))</code>",
        "<code>df.withColumn(\"dobel\", df[\"qty\"] * 2)</code>",
      ], answer: 2,
      why: "groupBy harus mengumpulkan semua baris dengan channel yang sama ke satu tempat, padahal baris itu tersebar di banyak partisi. filter, select, dan withColumn bisa dikerjakan baris per baris di partisinya sendiri.",
      hint: "Operasi mana yang butuh baris dari partisi lain?" },
    { id: "cloud-03-05", kind: "choice", prompt: "Sebuah DataFrame terdiri atas 8 partisi. Berapa task yang dijalankan Spark untuk satu stage yang membaca dan menyaring semua partisi itu?",
      options: ["1 task", "2 task", "8 task", "Sebanyak jumlah baris"], answer: 2,
      why: "Dokumentasi Spark: Spark menjalankan satu task untuk setiap partisi. 8 partisi berarti 8 task, yang bisa dikerjakan bersamaan oleh executor yang tersedia.",
      hint: "Satu partisi, satu task." },
    { id: "cloud-03-06", kind: "choice", prompt: "Rekanmu menulis <code>semua = orders_besar.collect()</code> untuk tabel 500 GB, lalu programnya gagal karena kehabisan memori. Di mana masalahnya?",
      options: [
        "Di executor, karena collect() menghapus partisi",
        "Di driver, karena collect() membawa seluruh data dari executor ke driver",
        "Di cluster manager, karena collect() meminta mesin baru",
        "Tidak ada hubungannya dengan collect(); Spark memang tidak bisa membaca 500 GB",
      ], answer: 1,
      why: "Dokumentasi PySpark: collect() mengumpulkan data terdistribusi ke sisi driver sebagai data Python lokal, dan bisa menyebabkan kehabisan memori kalau datanya terlalu besar. Hal yang sama berlaku untuk toPandas(). Pakai show(n) atau take(n) untuk melihat contoh, atau tulis hasilnya ke berkas atau tabel.",
      hint: "collect() mengirim data ke proses mana?" },
    { id: "cloud-03-07", kind: "py", prompt: "Ini kode PySpark:<pre><code>items = spark.read.csv(\"data/order_items.csv\", header=True, inferSchema=True)\ndiskon = (items\n          .withColumn(\"line_total\", items[\"qty\"] * items[\"unit_price\"] - items[\"discount\"])\n          .filter(items[\"discount\"] &gt; 0)\n          .select(\"order_id\", \"line_no\", \"line_total\"))\nprint(diskon.count())\ndiskon.agg(sf.sum(\"line_total\")).show()</code></pre>Tulis padanannya dengan pandas atas <code>/data/app/order_items.csv</code>. Cetak dua baris: jumlah baris yang punya diskon, lalu total <code>line_total</code>-nya sebagai bilangan bulat.",
      start: `import pandas as pd

items = pd.read_csv("/data/app/order_items.csv")
`,
      solution: `import pandas as pd

items = pd.read_csv("/data/app/order_items.csv")
items["line_total"] = items["qty"] * items["unit_price"] - items["discount"]
diskon = items[items["discount"] > 0][["order_id", "line_no", "line_total"]]
print(len(diskon))
print(int(diskon["line_total"].sum()))`,
      why: "withColumn berpadanan dengan membuat kolom baru, filter dengan mask boolean, select dengan daftar kolom, count() dengan len(), dan sf.sum dengan .sum(). Hasilnya 3732 baris dengan total 683.710.100, sama dengan <code>select count(*), sum(qty*unit_price - discount) from app.order_items where discount &gt; 0</code>.",
      hint: "Buat kolom line_total dulu, lalu saring discount &gt; 0. Bungkus jumlahnya dengan int() supaya tidak tercetak sebagai desimal." },
    { id: "cloud-03-08", kind: "py", prompt: "Ini kode PySpark:<pre><code>hasil = (orders.groupBy(\"status\")\n         .agg(sf.count(\"order_id\").alias(\"jumlah\"),\n              sf.sum(\"shipping_fee\").alias(\"total_ongkir\"))\n         .sort(\"status\"))</code></pre>Tulis padanannya dengan pandas atas <code>/data/app/orders.csv</code>. Cetak satu baris per status, urut abjad status, dengan format <code>status jumlah total_ongkir</code>, total ongkir sebagai bilangan bulat. Contoh: <code>cancelled 747 9108000</code>.",
      start: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
`,
      solution: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
hasil = orders.groupby("status").agg(
    jumlah=("order_id", "count"),
    total_ongkir=("shipping_fee", "sum"),
).reset_index().sort_values("status")
for status, jumlah, ongkir in zip(hasil["status"], hasil["jumlah"], hasil["total_ongkir"]):
    print(status, jumlah, int(ongkir))`,
      why: "groupBy().agg() dengan alias berpadanan dengan groupby().agg() memakai named aggregation, dan sort dengan sort_values. Lima status: cancelled 747, completed 10879, processing 13, returned 319, shipped 49, sama dengan GROUP BY status di SQL.",
      hint: "Pakai named aggregation <code>nama=(\"kolom\", \"fungsi\")</code>, lalu ulangi baris hasilnya dengan zip atas tiga kolom." },
    { id: "cloud-03-09", kind: "py", level: "wawancara", prompt: "Ini kode PySpark:<pre><code>hasil = (orders.filter(orders[\"status\"] == \"completed\")\n         .join(customers.select(\"customer_id\", \"city_id\"), \"customer_id\")\n         .join(cities.select(\"city_id\", \"island\"), \"city_id\")\n         .groupBy(\"island\")\n         .agg(sf.count(\"order_id\").alias(\"jumlah\"))\n         .sort(\"jumlah\", ascending=False))</code></pre>Tulis padanannya dengan pandas atas <code>orders.csv</code>, <code>customers.csv</code>, dan <code>cities.csv</code> di <code>/data/app</code>. Cetak satu baris per pulau dengan format <code>island jumlah</code>, urut dari jumlah terbanyak.",
      start: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
customers = pd.read_csv("/data/app/customers.csv")
cities = pd.read_csv("/data/app/cities.csv")
`,
      solution: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
customers = pd.read_csv("/data/app/customers.csv")
cities = pd.read_csv("/data/app/cities.csv")
selesai = orders[orders["status"] == "completed"]
gabung = selesai.merge(customers[["customer_id", "city_id"]], on="customer_id", how="inner")
gabung = gabung.merge(cities[["city_id", "island"]], on="city_id", how="inner")
hasil = gabung.groupby("island").agg(jumlah=("order_id", "count")).reset_index()
hasil = hasil.sort_values("jumlah", ascending=False)
for island, jumlah in zip(hasil["island"], hasil["jumlah"]):
    print(island, jumlah)`,
      why: "Dua join berpadanan dengan dua merge, dan join tanpa argumen jenis memakai inner, sama seperti how=\"inner\". Hasilnya Jawa 7352, Sumatera 1476, Kalimantan 761, Sulawesi 565, Bali 442, Nusa Tenggara 152, Papua 131. Di Spark, customers dan cities kecil; tabel di bawah batas spark.sql.autoBroadcastJoinThreshold (bawaan 10 MB) bisa di-broadcast otomatis. groupBy tetap butuh shuffle.",
      hint: "Saring completed dulu, lalu merge ke customers untuk city_id, lalu ke cities untuk island." },
    { id: "cloud-03-10", kind: "sql", prompt: "Ini kode Spark SQL:<pre><code>orders.createOrReplaceTempView(\"orders\")\nspark.sql(\"\"\"SELECT channel, count(*) AS jumlah\n             FROM orders WHERE status = 'cancelled'\n             GROUP BY channel ORDER BY channel\"\"\").show()</code></pre>Tulis padanannya di PostgreSQL atas <code>app.orders</code>. Kolom: <code>channel</code>, <code>jumlah</code>; urutkan menurut <code>channel</code> (abjad).",
      start: "select ",
      solution: "select channel, count(*) as jumlah\nfrom app.orders\nwhere status = 'cancelled'\ngroup by channel\norder by channel;",
      ordered: true,
      why: "Query Spark SQL ini ditulis sama di PostgreSQL; bedanya hanya nama tabel. Di Spark, nama tabelnya adalah temp view orders; di PostgreSQL, tabelnya app.orders. Hasilnya android 346, ios 144, web 257.",
      hint: "Ganti nama view dengan nama tabel lengkap beserta skemanya." },
    { id: "cloud-03-11", kind: "sql", prompt: "Ini kode PySpark:<pre><code>hasil = (items\n         .join(products.select(\"product_id\", \"category_id\"), \"product_id\")\n         .join(categories.select(\"category_id\", \"category_name\"), \"category_id\")\n         .groupBy(\"category_name\")\n         .agg(sf.sum(\"qty\").alias(\"barang\"))\n         .sort(\"barang\", ascending=False))\nhasil.show(5)</code></pre>Tulis padanannya di PostgreSQL atas <code>app.order_items</code>, <code>app.products</code>, dan <code>app.categories</code>. Kolom: <code>category_name</code>, <code>barang</code>; 5 baris dengan jumlah barang terbanyak, urut dari yang terbanyak.",
      start: "select ",
      solution: "select c.category_name, sum(i.qty) as barang\nfrom app.order_items i\njoin app.products p on p.product_id = i.product_id\njoin app.categories c on c.category_id = p.category_id\ngroup by c.category_name\norder by barang desc\nlimit 5;",
      ordered: true,
      why: "join dengan nama kunci berpadanan dengan JOIN ... ON kunci yang sama, groupBy + sf.sum dengan GROUP BY + sum, sort menurun dengan ORDER BY ... DESC, dan show(5) dengan LIMIT 5. Lima teratas: Wadah Makanan 6777, Buku 6730, Speaker 3633, Alat Pembersih 3407, Peralatan Fitness 3380.",
      hint: "Butuh dua JOIN: order_items ke products (product_id), lalu products ke categories (category_id)." },
    { id: "cloud-03-12", kind: "explain", prompt: "Jelaskan dengan kalimatmu sendiri apa itu lazy evaluation di Spark, dan kenapa cara ini menguntungkan.",
      model: "Di Spark, transformasi seperti filter, select, withColumn, groupBy, dan join tidak langsung dihitung. Spark hanya mencatatnya sebagai rencana. Perhitungan baru dimulai ketika ada aksi yang meminta hasil, misalnya show, count, collect, atau menulis data. Karena Spark melihat seluruh rangkaian dulu, ia bisa memilih cara yang paling hemat, misalnya hanya mengirim hasil akhir ke driver, bukan seluruh data antara. Akibatnya juga, baris transformasi selesai seketika, dan error di data baru muncul saat aksi dijalankan.",
      hint: "Bedakan dua jenis operasi, lalu sebut kapan pekerjaan sebenarnya dilakukan." },
    { id: "cloud-03-13", kind: "choice", level: "wawancara", prompt: "Pewawancara bertanya: \"Tabel transaksi 3 TB dijoin dengan tabel produk 2 MB, dan job-nya lambat karena shuffle besar. Apa yang kamu coba pertama?\"",
      options: [
        "Menaikkan spark.sql.shuffle.partitions menjadi 100.000",
        "Memastikan tabel produk di-broadcast ke semua executor",
        "Memanggil collect() pada tabel transaksi lalu join di Python",
        "Mengubah tabel produk menjadi CSV",
      ], answer: 1,
      why: "Dengan broadcast join, tabel kecil disalin ke setiap mesin pekerja, dan setiap partisi tabel besar dijoin di tempat. Batas otomatisnya spark.sql.autoBroadcastJoinThreshold, bawaannya 10 MB; tabel lain bisa ditandai sendiri dengan sf.broadcast. Menaikkan jumlah partisi tidak menghapus shuffle, dan collect() akan membuat driver kehabisan memori.",
      hint: "Salah satu tabel sangat kecil. Apa yang bisa dilakukan dengan tabel kecil?" },
    { id: "cloud-03-14", kind: "explain", level: "wawancara", prompt: "Pewawancara bertanya: \"Job PySpark-mu membaca tabel pesanan besar, menjoinnya dengan tabel pelanggan besar, lalu menghitung omzet per kota. Job-nya lambat. Apa yang kamu periksa dan apa yang kamu ubah?\"",
      model: "Saya mulai dari rencana dan tampilan job: df.explain() untuk melihat rencana, dan Spark UI (di Fabric lewat indikator job di bawah sel) untuk melihat stage mana yang paling lama dan berapa task-nya. Join dua tabel besar dan groupBy sama-sama memicu shuffle, yang mahal karena data ditulis ke disk, diserialisasi, dan dikirim lewat jaringan. Jadi saya kurangi data yang dipindah: saring baris yang tidak dipakai (misalnya hanya pesanan completed) dan pilih kolom yang perlu saja sebelum join. Kalau salah satu tabel sebenarnya kecil setelah disaring, misalnya hanya customer_id dan city_id, saya pakai broadcast join. Saya juga memeriksa apakah ada collect() atau toPandas() pada data besar, dan menggantinya dengan menulis hasil ke tabel. Terakhir, saya pastikan AQE aktif supaya jumlah partisi sesudah shuffle disesuaikan otomatis.",
      hint: "Sebut cara melihat masalahnya dulu, lalu cara mengurangi data yang di-shuffle." },
    { id: "cloud-03-15", kind: "paste", prompt: "Opsional, di laptop dengan Docker Desktop: buat folder <code>latihan-spark</code> berisi <code>spark_tokokita.py</code> dan <code>Dockerfile</code> dari bagian \"Ke mana hasilnya disimpan, dan di mana menjalankannya?\". Jalankan perintah di bawah, lalu tempel bagian keluaran yang berisi dua tabel dan baris <code>baris di Parquet</code> (baris log INFO/WARN boleh ikut).",
      command: "cd latihan-spark\ndocker build -t spark-tokokita:1.0 .\ndocker run --rm spark-tokokita:1.0",
      expect: String.raw`(?=[\s\S]*\|\s*android\|\s*2\|\s*27000\|)(?=[\s\S]*\|\s*ios\|\s*4\|\s*33000\|)(?=[\s\S]*\|\s*web\|\s*3\|\s*45000\|)(?=[\s\S]*baris di Parquet:\s*3\b)(?=[\s\S]*\|\s*cancelled\|\s*1\|)`,
      sampleOutput: `+-------+------+------------+
|channel|jumlah|total_ongkir|
+-------+------+------------+
|android|     2|       27000|
|    ios|     4|       33000|
|    web|     3|       45000|
+-------+------+------------+

baris di Parquet: 3
+---------+------+
|   status|jumlah|
+---------+------+
|cancelled|     1|
|completed|     9|
+---------+------+`,
      why: "Tabel pertama dibuat dengan groupBy().agg() dan cocok dengan query PostgreSQL atas pesanan 100001–100010 yang berstatus completed. Baris Parquet membuktikan write lalu read berhasil (3 channel). Tabel kedua berasal dari spark.sql atas temp view orders: 1 pesanan dibatalkan (100005) dan 9 selesai.",
      hint: "Kalau docker build gagal menemukan berkas, pastikan kedua berkas ada di folder latihan-spark dan Dockerfile tidak berakhiran .txt. Tabel dicetak di antara baris log, jadi gulir ke atas atau salin seluruh keluaran." },
    {
      id: "cloud-03-16", kind: "choice",
      prompt: "Mana yang memicu shuffle?",
      options: ["Mengelompokkan per channel", "Menyaring status completed", "Menambah kolom line_total", "Memilih dua kolom"],
      answer: 0,
      why: "Pengelompokan harus mempertemukan baris berkunci sama dari banyak partisi. Tiga yang lain selesai di partisinya sendiri.",
      hint: "Cari yang butuh baris dari partisi lain.",
    },
    {
      id: "cloud-03-17", kind: "choice",
      prompt: "Di rencana explain(), sebuah join menunjukkan Exchange di kedua sisinya. Salah satu tabel hanya 2 MB. Apa yang paling masuk akal dicoba?",
      options: ["Broadcast tabel 2 MB itu", "Broadcast tabel yang besar", "Menambah partisi kedua sisi", "Memanggil collect() lebih dulu"],
      answer: 0,
      why: "Menyalin tabel kecil ke setiap executor menghindari shuffle pada join itu. collect() membawa data ke driver, dan menambah partisi tidak mengurangi data yang dikirim.",
      hint: "Yang disalin sebaiknya yang kecil.",
    },
    {
      id: "cloud-03-18", kind: "choice",
      prompt: "Di PySpark, apa arti .alias(\"omzet\") sesudah sf.sum(\"line_total\")?",
      options: ["Memberi nama kolom hasil, seperti AS", "Menyaring baris yang namanya omzet", "Menyimpan hasil ke tabel omzet", "Mengurutkan menurut omzet"],
      answer: 0,
      why: "alias hanya menamai kolom hasil. Menyimpan butuh write, mengurutkan butuh sort.",
      hint: "Ingat padanannya di SQL.",
    },
    {
      id: "cloud-03-19", kind: "choice",
      prompt: "Bagian mana dari Hadoop yang mencatat daftar berkas HDFS?",
      options: ["NameNode", "DataNode", "YARN", "MapReduce"],
      answer: 0,
      why: "NameNode mengurus daftar berkas dan folder. DataNode menyimpan isi blok, YARN membagi jatah mesin, MapReduce mengolah.",
      hint: "Satu node memegang catatan, banyak node memegang isi.",
    },
  ];
