// Bagian 6, bab 3: Spark dan PySpark (tiket C03, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta Spark dicek ke spark.apache.org/docs/latest (Spark 4.3.0): index, cluster-overview, rdd-programming-guide,
// sql-getting-started, sql-performance-tuning, sql-data-sources-csv/-parquet/-load-save-functions, submitting-applications,
// api/python (install, quickstart_df, DataFrame.join/withColumn/repartition/explain/count/show/orderBy, GroupedData.agg,
// functions.sum/count/count_distinct/col/broadcast, Column.alias, DataFrameWriter.mode). Image Docker: hub.docker.com/_/spark.
// pandas: pandas.pydata.org/docs/user_guide/scale.html. Fabric: learn.microsoft.com/fabric/data-engineering (lakehouse-notebook-load-data,
// lakehouse-notebook-explore, author-execute-notebook, spark-compute, runtime) dan study guide DP-700.
// Catatan sumber per klaim: docs/riset/2026-11-27-sumber-cloud-03.md. Angka data dihitung dengan tools/query.mjs dan Pyodide.
// PySpark tidak ada di browser: kode PySpark tampil sebagai contoh `file`, latihan memakai padanan pandas dan SQL.

const SKRIP = `from pyspark.sql import SparkSession
from pyspark.sql import functions as sf

spark = SparkSession.builder.appName("tokokita").getOrCreate()

data = [
    (100001, "web", "completed", 15000),
    (100002, "web", "completed", 18000),
    (100003, "android", "completed", 15000),
    (100004, "ios", "completed", 12000),
    (100005, "android", "cancelled", 18000),
    (100006, "android", "completed", 12000),
    (100007, "web", "completed", 12000),
    (100008, "ios", "completed", 12000),
    (100009, "ios", "completed", 0),
    (100010, "ios", "completed", 9000),
]
orders = spark.createDataFrame(data, ["order_id", "channel", "status", "shipping_fee"])

selesai = orders.filter(orders["status"] == "completed")
hasil = selesai.groupBy("channel").agg(
    sf.count("order_id").alias("jumlah"),
    sf.sum("shipping_fee").alias("total_ongkir"),
).sort("channel")
hasil.show()

hasil.write.mode("overwrite").parquet("/tmp/hasil_kanal")
print("baris di Parquet:", spark.read.parquet("/tmp/hasil_kanal").count())

orders.createOrReplaceTempView("orders")
spark.sql("SELECT status, count(*) AS jumlah FROM orders GROUP BY status ORDER BY status").show()`;

const DOCKERFILE = `FROM spark:4.3.0-python3
COPY spark_tokokita.py /app/spark_tokokita.py
CMD ["/opt/spark/bin/spark-submit", "--master", "local[*]", "/app/spark_tokokita.py"]`;

export default {
  id: "cloud-03",
  part: "cloud",
  title: "Spark dan PySpark",
  minutes: 75,
  goals: [
    "Menjelaskan kapan Spark dibutuhkan: data yang terlalu besar untuk memori satu mesin, diolah bersama oleh banyak mesin.",
    "Menjelaskan peran driver, executor, partisi, dan task.",
    "Membaca kode DataFrame PySpark: <code>spark.read</code>, <code>select</code>, <code>filter</code>, <code>withColumn</code>, <code>groupBy().agg()</code>, <code>join</code>, dan <code>write</code>.",
    "Membedakan transformasi dan aksi, dan menjelaskan lazy evaluation.",
    "Menjelaskan apa itu shuffle, kenapa mahal, dan cara menguranginya, termasuk broadcast join.",
    "Menjalankan Spark SQL dengan <code>createOrReplaceTempView</code> dan <code>spark.sql</code>, lalu menulis padanannya di pandas dan PostgreSQL.",
    "Mengenali bentuk notebook Spark di Fabric Lakehouse: jalur <code>Files/</code> dan <code>saveAsTable</code> ke tabel Delta.",
  ],
  terms: [
    { term: "spark", def: "Apache Spark: mesin pengolah data berskala besar yang membagi pekerjaan ke banyak proses, bahkan banyak mesin, yang bekerja bersamaan." },
    { term: "lazy evaluation", def: "Cara kerja Spark yang menunda perhitungan: transformasi hanya dicatat sebagai rencana, dan baru dihitung ketika sebuah aksi meminta hasil." },
    { term: "pyspark", def: "Antarmuka Python untuk Spark. Kode Python-mu menyusun perintah, lalu Spark yang menjalankannya." },
    { term: "cluster", def: "Kumpulan mesin (disebut node) yang bekerja sama menjalankan satu pekerjaan." },
    { term: "driver", def: "Proses yang menjalankan program utamamu, menyusun rencana kerja, lalu membagi task ke executor." },
    { term: "executor", def: "Proses di mesin pekerja yang menjalankan task dan menyimpan data di memori atau disk untuk aplikasi Spark-nya." },
    { term: "partisi", def: "Potongan data di Spark. Setiap partisi diolah oleh satu task, sehingga banyak partisi bisa diolah bersamaan." },
    { term: "task", def: "Satu satuan kerja yang dikirim driver ke satu executor, biasanya untuk mengolah satu partisi." },
    { term: "transformasi", def: "Operasi Spark yang membuat DataFrame baru dari DataFrame lain, misalnya filter, select, withColumn, groupBy, dan join. Tidak langsung dihitung." },
    { term: "aksi", def: "Operasi Spark yang meminta hasil, misalnya show, count, collect, dan menulis data. Aksi memicu perhitungan." },
    { term: "shuffle", def: "Pengaturan ulang data antarpartisi supaya baris dengan kunci yang sama berkumpul, biasanya dengan menyalin data antar-executor dan antarmesin. Mahal karena memakai disk, serialisasi, dan jaringan." },
    { term: "broadcast join", def: "Join yang menyalin tabel kecil ke setiap mesin pekerja, sehingga tabel besar tidak perlu di-shuffle." },
    { term: "temp view", def: "Nama sementara untuk sebuah DataFrame supaya bisa di-query dengan Spark SQL. Hilang saat sesi Spark berakhir." },
  ],
  introduces: [],
  sections: [
    {
      title: "Kenapa Spark",
      html: `<p>pandas menyimpan seluruh tabel di memori (RAM) satu mesin. Dokumentasi pandas sendiri menyebut data yang lebih besar dari memori sulit diolah, dan data yang besarnya sudah sebagian besar memori pun merepotkan, karena beberapa operasi membuat salinan sementara. Data TokoKita kecil: <code>orders.csv</code> di mesin Dojo hanya sekitar 0,9 MB, jadi pandas cukup.</p>
<p>Masalahnya muncul kalau datanya tidak muat di satu mesin. Jawabannya <b>komputasi terdistribusi</b>: data dipotong-potong, lalu potongannya diolah bersamaan oleh banyak mesin. Kumpulan mesin yang bekerja sama seperti ini disebut <b><i>cluster</i></b>; setiap mesinnya disebut <i>node</i>.</p>
<p><b>Apache Spark</b> adalah mesin pengolah data berskala besar yang bekerja dengan cara itu. <b>PySpark</b> adalah antarmuka Python-nya: kamu menulis kode Python, dan Spark yang menjalankannya di cluster. Selain Python, Spark bisa dipakai dengan SQL (Spark SQL) dan bahasa lain seperti Scala. Versi terbaru di dokumentasi resmi saat bab ini ditulis adalah Spark 4.3.0.</p>
<p>Spark penting untuk DP-700. Panduan ujiannya meminta peserta terampil mengolah data dengan SQL, PySpark, dan KQL, dan salah satu kemampuan yang diuji adalah mengoptimalkan kinerja Spark.</p>`,
      examples: [],
    },
    {
      title: "Driver, executor, partisi, dan task",
      html: `<p>Satu program Spark disebut aplikasi. Aplikasi terdiri atas beberapa proses:</p>
<ul><li><b>Driver</b>: proses yang menjalankan program utamamu. Driver menyusun rencana kerja, lalu mengirim pekerjaan ke executor.</li>
<li><b>Executor</b>: proses di mesin pekerja yang menjalankan perhitungan dan menyimpan data di memori atau disk. Setiap aplikasi punya executor sendiri.</li>
<li><b><i>Cluster manager</i></b> (pengelola cluster): layanan yang membagikan mesin dan memori ke aplikasi, misalnya pengelola bawaan Spark, YARN, atau Kubernetes.</li></ul>
<p>Data di Spark dipotong menjadi <b>partisi</b>. Menurut dokumentasi Spark, Spark menjalankan satu <b><i>task</i></b> (satuan kerja) untuk setiap partisi, dan biasanya kamu ingin 2–4 partisi untuk setiap CPU di cluster. Jadi 8 partisi berarti 8 task, dan task-task itu bisa jalan bersamaan di beberapa executor.</p>
<p>Setiap kali hasil diminta, Spark membuat satu <i>job</i>. Job dibagi menjadi beberapa <i>stage</i> (tahap) yang saling bergantung, dan setiap stage berisi banyak task.</p>
<p>Spark juga bisa jalan di satu laptop tanpa cluster, disebut mode lokal. Pilihan <code>local[*]</code> menjalankan Spark dengan thread (jalur kerja) sebanyak inti CPU logis laptopmu. Cara ini cocok untuk belajar dan menguji kode.</p>`,
      examples: [],
    },
    {
      title: "SparkSession dan membaca data",
      html: `<p>Program PySpark dimulai dengan membuat <code>SparkSession</code>, pintu masuk PySpark. Biasanya disimpan di variabel bernama <code>spark</code>.</p>
<p><code>spark.read.csv(path, header=True, inferSchema=True)</code> membaca CSV menjadi DataFrame Spark. Dua pilihannya bawaannya <code>false</code>:</p>
<ul><li><code>header=True</code>: baris pertama dipakai sebagai nama kolom.</li>
<li><code>inferSchema=True</code>: Spark menebak tipe kolom dari isi data. Untuk itu Spark harus membaca seluruh data satu kali lagi. Kalau tipe kolom sudah diketahui, lebih hemat memberikannya lewat pilihan <code>schema</code>.</li></ul>
<p>Jalur di <code>spark.read</code> boleh berupa satu berkas atau satu folder berisi banyak berkas. <code>spark.read.parquet(path)</code> membaca Parquet. Parquet sudah menyimpan tipe kolom, jadi tidak perlu ditebak.</p>
<p>Kode PySpark di bab ini tidak bisa dijalankan di browser, karena mesin Python Dojo tidak memuat Spark. Kode itu ditulis untuk berkas CSV TokoKita di folder <code>data</code>. Di bawah setiap contoh ada padanan pandas atau SQL yang bisa dijalankan dan memberi angka yang sama. Cara menjalankan PySpark sungguhan di laptop ada di bagian akhir bab.</p>`,
      examples: [
        { lang: "file", filename: "baca_data.py", code: `from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("tokokita").getOrCreate()

items = spark.read.csv("data/order_items.csv", header=True, inferSchema=True)
items.show(3)
print(items.count())`, note: "Contoh untuk dibaca. <code>show(3)</code> menampilkan 3 baris pertama sebagai tabel teks; tanpa angka, <code>show()</code> menampilkan 20 baris. <code>count()</code> menghitung jumlah baris: 28495, sama dengan <code>select count(*) from app.order_items</code>." },
      ],
    },
    {
      title: "select, filter, dan withColumn",
      html: `<p>Tiga operasi dasar DataFrame Spark, dengan padanan pandas yang sudah kamu kenal:</p>
<ul><li><code>df.select("a", "b")</code> memilih kolom, seperti <code>df[["a", "b"]]</code>.</li>
<li><code>df.filter(df["qty"] &gt;= 3)</code> menyaring baris, seperti <code>df[df["qty"] &gt;= 3]</code>.</li>
<li><code>df.withColumn("nama", ekspresi)</code> menambah kolom, atau mengganti kolom yang namanya sama, seperti <code>df["nama"] = ...</code>.</li></ul>
<p>Bedanya: di pandas, <code>df["nama"] = ...</code> mengubah DataFrame itu sendiri. Di Spark, setiap operasi mengembalikan DataFrame <b>baru</b>; DataFrame lama tidak berubah. Karena itu hasilnya selalu disimpan ke variabel, dan operasinya sering dirangkai dengan titik di dalam tanda kurung.</p>
<p>Kesalahan umum: memanggil <code>withColumn</code> berkali-kali di dalam perulangan untuk menambah banyak kolom. Dokumentasi PySpark memperingatkan cara ini membuat rencana kerja yang sangat besar, bisa lambat sampai error. Tambahkan banyak kolom sekaligus dengan satu <code>select</code>.</p>`,
      examples: [
        { lang: "file", filename: "pilih_saring.py", code: `items = spark.read.csv("data/order_items.csv", header=True, inferSchema=True)

banyak = (items
          .withColumn("line_total", items["qty"] * items["unit_price"] - items["discount"])
          .filter(items["qty"] >= 3)
          .select("order_id", "product_id", "qty", "line_total"))
print(banyak.count())
banyak.show(3)`, note: "Contoh untuk dibaca. Kolom <code>line_total</code> (nilai baris pesanan) dihitung, baris dengan <code>qty</code> minimal 3 disaring, lalu empat kolom dipilih. Tanda kurung di luar rangkaian membuat Python mengizinkan perintah ditulis di beberapa baris." },
        { lang: "py", code: `import pandas as pd

items = pd.read_csv("/data/app/order_items.csv")
items["line_total"] = items["qty"] * items["unit_price"] - items["discount"]
banyak = items[items["qty"] >= 3][["order_id", "product_id", "qty", "line_total"]]
print(len(banyak))
print(banyak.head(3).to_string(index=False))`, note: "Padanan pandas yang bisa dijalankan: 2919 baris, sama dengan <code>select count(*) from app.order_items where qty &gt;= 3</code>. Tiga baris pertamanya pesanan 100004, 100010, dan 100011." },
      ],
    },
    {
      title: "Transformasi, aksi, dan lazy evaluation",
      html: `<p>Operasi Spark terbagi dua:</p>
<ul><li><b>Transformasi</b> membuat DataFrame baru dari DataFrame lain: <code>select</code>, <code>filter</code>, <code>withColumn</code>, <code>groupBy().agg()</code>, <code>join</code>, <code>sort</code>.</li>
<li><b>Aksi</b> meminta hasil: <code>show()</code>, <code>count()</code>, <code>collect()</code> (membawa semua baris ke driver sebagai data Python), dan menulis data ke berkas atau tabel.</li></ul>
<p>Semua transformasi di Spark bersifat <b><i>lazy</i></b> (malas): hasilnya tidak langsung dihitung. Spark hanya mencatat langkah-langkahnya sebagai rencana. Perhitungan baru dimulai ketika sebuah aksi meminta hasil. Cara kerja ini disebut <b><i>lazy evaluation</i></b>.</p>
<p>Akibatnya, di contoh sebelumnya, baris <code>banyak = (...)</code> selesai seketika walaupun datanya miliaran baris, karena belum ada yang dihitung. Pekerjaan berat terjadi di <code>banyak.count()</code>. Bandingkan dengan pandas: setiap baris kode pandas langsung menghasilkan data yang bisa dicetak.</p>
<p>Keuntungannya, Spark melihat seluruh rangkaian sebelum bekerja, sehingga bisa memilih cara paling hemat. Contoh dari dokumentasi Spark: kalau hasil sebuah transformasi hanya dipakai untuk dijumlahkan, Spark cukup mengirim jumlahnya ke driver, bukan seluruh data antaranya.</p>
<p><code>df.explain()</code> mencetak rencana itu; dokumentasi Spark menyebutnya alat untuk mencari masalah (<i>debugging</i>).</p>
<p>Kesalahan umum: memanggil <code>collect()</code> atau <code>toPandas()</code> pada data besar. Keduanya membawa <b>seluruh</b> data dari executor ke driver, dan dokumentasi PySpark memperingatkan driver bisa kehabisan memori. Untuk melihat contoh baris, pakai <code>show(n)</code> atau <code>take(n)</code>. Untuk menyimpan hasil, tulis ke berkas atau tabel.</p>`,
      examples: [
        { lang: "file", filename: "lazy.py", code: `items = spark.read.parquet("data/order_items_parquet")

langkah1 = items.filter(items["discount"] > 0)
langkah2 = langkah1.withColumn("line_total", items["qty"] * items["unit_price"] - items["discount"])
langkah2.explain()

print(langkah2.count())`, note: "Contoh untuk dibaca. Tiga baris pertama hanya menyusun rencana. <code>explain()</code> mencetak rencananya. Baru <code>count()</code>, sebuah aksi, yang membuat Spark membaca berkas dan menghitung." },
      ],
    },
    {
      title: "groupBy().agg() dan join",
      html: `<p><code>df.groupBy("kolom").agg(...)</code> mengelompokkan baris, seperti GROUP BY. Isi <code>agg</code> adalah fungsi agregasi dari modul <code>pyspark.sql.functions</code>, yang di dokumentasi resmi diberi nama pendek <code>sf</code>: <code>sf.count</code>, <code>sf.sum</code>, <code>sf.min</code>, <code>sf.count_distinct</code>, dan lainnya. <code>.alias("nama")</code> memberi nama kolom hasil, seperti AS di SQL.</p>
<p><code>kiri.join(kanan, "kunci", "left")</code> menggabung dua DataFrame. Argumen kedua adalah nama kolom kunci yang harus ada di kedua tabel. Argumen ketiga adalah jenis join; bawaannya <code>inner</code>. Pilihan lain antara lain <code>left</code>, <code>right</code>, <code>full</code>, <code>semi</code>, dan <code>anti</code> (baris kiri yang tidak punya pasangan, seperti NOT EXISTS).</p>
<p><code>sort("kolom")</code> mengurutkan dari kecil ke besar; <code>sort("kolom", ascending=False)</code> dari besar ke kecil.</p>`,
      examples: [
        { lang: "file", filename: "kelompok.py", code: `from pyspark.sql import functions as sf

orders = spark.read.csv("data/orders.csv", header=True, inferSchema=True)
per_kanal = (orders
             .filter(orders["status"] == "completed")
             .groupBy("channel")
             .agg(sf.count("order_id").alias("jumlah"),
                  sf.sum("shipping_fee").alias("total_ongkir"))
             .sort("channel"))
per_kanal.show()

items = spark.read.csv("data/order_items.csv", header=True, inferSchema=True)
products = spark.read.csv("data/products.csv", header=True, inferSchema=True)
per_merek = (items
             .withColumn("line_total", items["qty"] * items["unit_price"] - items["discount"])
             .join(products.select("product_id", "brand"), "product_id", "inner")
             .groupBy("brand")
             .agg(sf.sum("line_total").alias("omzet"))
             .sort("omzet", ascending=False))
per_merek.show(3)`, note: "Contoh untuk dibaca. Hasil pertama: android 4904 pesanan dengan ongkir 62.330.000, ios 2137 dengan 26.994.000, web 3838 dengan 47.805.000. Hasil kedua: Lumbung, Cendana, Kirana." },
        { lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
selesai = orders[orders["status"] == "completed"]
per_kanal = selesai.groupby("channel").agg(
    jumlah=("order_id", "count"),
    total_ongkir=("shipping_fee", "sum"),
).reset_index().sort_values("channel")
print(per_kanal.to_string(index=False))

items = pd.read_csv("/data/app/order_items.csv")
products = pd.read_csv("/data/app/products.csv")
items["line_total"] = items["qty"] * items["unit_price"] - items["discount"]
gabung = items.merge(products[["product_id", "brand"]], on="product_id", how="inner")
per_merek = gabung.groupby("brand").agg(omzet=("line_total", "sum")).reset_index()
print(per_merek.sort_values("omzet", ascending=False).head(3).to_string(index=False))`, note: "Padanan pandas yang bisa dijalankan. Omzet tiga merek teratas: Lumbung 1.178.909.900, Cendana 855.098.700, Kirana 742.612.700, sama dengan query JOIN + GROUP BY di PostgreSQL." },
      ],
    },
    {
      title: "Shuffle: kenapa groupBy dan join mahal",
      html: `<p>Untuk menghitung pesanan per channel, semua baris <code>android</code> harus bertemu di satu tempat. Padahal baris itu tersebar di banyak partisi, di banyak mesin. Spark mengatur ulang data antarpartisi supaya baris dengan kunci yang sama berkumpul. Langkah ini disebut <b><i>shuffle</i></b>.</p>
<p>Menurut dokumentasi Spark, shuffle mahal karena memakai disk, serialisasi (mengubah data menjadi deretan byte supaya bisa dikirim), dan jaringan. Operasi yang bisa memicu shuffle antara lain pengelompokan per kunci, join, dan <code>repartition</code> (membagi ulang data menjadi sejumlah partisi). <code>filter</code>, <code>select</code>, dan <code>withColumn</code> tidak butuh shuffle, karena setiap baris bisa diolah di partisinya sendiri.</p>
<p>Contoh di bawah menirukan cara kerja ini dengan pandas: data dipotong menjadi 4 partisi, setiap partisi menghitung sebagian, lalu hitungan untuk channel yang sama dikumpulkan dan dijumlah. Langkah mengumpulkan itulah yang di Spark memindahkan data antarmesin.</p>
<p>Beberapa hal yang perlu diketahui:</p>
<ul><li>Jumlah partisi sesudah shuffle untuk join dan agregasi diatur <code>spark.sql.shuffle.partitions</code>, bawaannya 200.</li>
<li>Sejak Spark 3.2.0, <i>Adaptive Query Execution</i> (AQE, penyesuaian rencana saat query berjalan) aktif secara bawaan. AQE memakai statistik saat berjalan, misalnya untuk menggabungkan partisi hasil shuffle yang terlalu kecil.</li>
<li>Saring baris dan pilih kolom <b>sebelum</b> groupBy atau join. Data yang dipindahkan jadi lebih sedikit.</li></ul>`,
      examples: [
        { lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
selesai = orders[orders["status"] == "completed"]

# Simulasi: data dipotong menjadi 4 partisi menurut urutan baris
n = len(selesai)
batas = [0, n // 4, n // 2, 3 * n // 4, n]
partisi = [selesai.iloc[batas[i]:batas[i + 1]] for i in range(4)]

# Tahap 1: setiap partisi menghitung sendiri (hitungan sebagian)
sebagian = []
for nomor, p in enumerate(partisi):
    hitung = p["channel"].value_counts()
    print("partisi", nomor, dict(sorted(hitung.items())))
    sebagian.append(hitung)

# Tahap 2 (shuffle): hitungan untuk channel yang sama dikumpulkan, lalu dijumlah
total = {}
for hitung in sebagian:
    for channel, jumlah in hitung.items():
        total[channel] = total.get(channel, 0) + int(jumlah)
print("gabungan", dict(sorted(total.items())))`, note: "Ini simulasi dengan pandas, bukan Spark. Setiap partisi berisi ketiga channel, jadi hitungan sebagian harus dikumpulkan dulu. Hasil gabungannya android 4904, ios 2137, web 3838, sama dengan GROUP BY di SQL." },
      ],
    },
    {
      title: "Broadcast join untuk tabel kecil",
      html: `<p>Join dua tabel besar butuh shuffle di kedua sisi. Tetapi kalau salah satu tabel kecil, misalnya <code>products</code> (150 baris) dijoin dengan miliaran baris pesanan, ada cara yang lebih murah: <b><i>broadcast join</i></b>. Tabel kecil disalin utuh ke setiap mesin pekerja, sehingga setiap partisi tabel besar bisa dijoin di tempat tanpa dipindahkan.</p>
<p>Spark melakukannya otomatis untuk tabel yang ukurannya di bawah <code>spark.sql.autoBroadcastJoinThreshold</code>, bawaannya 10 MB. Kamu juga bisa menandai tabel kecil dengan <code>sf.broadcast(df)</code>. Dokumentasi Spark menyebut Spark tidak selalu memakai cara yang diminta, karena tidak semua jenis join mendukungnya.</p>`,
      examples: [
        { lang: "file", filename: "broadcast.py", code: `from pyspark.sql import functions as sf

per_merek = (items
             .join(sf.broadcast(products.select("product_id", "brand")), "product_id")
             .groupBy("brand")
             .agg(sf.sum("qty").alias("barang")))`, note: "Contoh untuk dibaca. <code>products</code> ditandai kecil, jadi disalin ke setiap mesin pekerja dan <code>items</code> tidak perlu di-shuffle untuk join ini. groupBy sesudahnya tetap butuh shuffle." },
      ],
    },
    {
      title: "Spark SQL: createOrReplaceTempView dan spark.sql",
      html: `<p>DataFrame dan Spark SQL memakai mesin eksekusi yang sama, jadi keduanya bisa dipakai bergantian. <code>df.createOrReplaceTempView("orders")</code> memberi DataFrame sebuah nama sementara (<b><i>temp view</i></b>). Sesudah itu <code>spark.sql("SELECT ...")</code> menjalankan query dan mengembalikan DataFrame baru.</p>
<p>Temp view berlaku untuk satu sesi Spark saja dan hilang saat sesi itu berakhir. Temp view tidak menyimpan isi DataFrame ke berkas atau tabel; ia hanya nama untuk dipakai di query.</p>
<p>Query sederhana seperti contoh di bawah ditulis sama di PostgreSQL. Untuk fungsi lain, periksa dulu namanya di dokumentasi Spark SQL; jangan menganggap semuanya sama dengan PostgreSQL. Yang berbeda: di Spark tidak ada skema <code>app.</code>, karena nama tabelnya adalah nama view yang kamu buat.</p>`,
      examples: [
        { lang: "file", filename: "spark_sql.py", code: `orders = spark.read.csv("data/orders.csv", header=True, inferSchema=True)
orders.createOrReplaceTempView("orders")

hasil = spark.sql("""
    SELECT channel, count(*) AS jumlah, sum(shipping_fee) AS total_ongkir
    FROM orders
    WHERE status = 'completed'
    GROUP BY channel
    ORDER BY channel
""")
hasil.show()`, note: "Contoh untuk dibaca. Hasilnya sama dengan contoh groupBy sebelumnya. Tiga tanda kutip membuat teks Python boleh ditulis di beberapa baris." },
        { sql: `select channel, count(*) as jumlah, sum(shipping_fee) as total_ongkir
from app.orders
where status = 'completed'
group by channel
order by channel;`, note: "Padanan PostgreSQL yang bisa dijalankan: android 4904, ios 2137, web 3838." },
      ],
    },
    {
      title: "Menulis hasil: write, mode, dan partitionBy",
      html: `<p><code>df.write</code> menyimpan DataFrame. Bentuk umumnya <code>df.write.mode("overwrite").parquet(path)</code> atau <code>df.write.mode("overwrite").format("parquet").save(path)</code>. Pilihan <code>mode</code>:</p>
<ul><li><code>"errorifexists"</code> (bawaan): error kalau data sudah ada.</li>
<li><code>"overwrite"</code>: data lama diganti. Data lama dihapus sebelum data baru ditulis.</li>
<li><code>"append"</code>: data baru ditambahkan.</li>
<li><code>"ignore"</code>: tidak menulis apa pun kalau data sudah ada.</li></ul>
<p>Dokumentasi Spark menegaskan mode ini tidak memakai penguncian dan tidak <i>atomic</i> (tidak dijamin terjadi utuh atau tidak sama sekali). Kalau penulisan <code>overwrite</code> gagal di tengah, data lama bisa sudah terhapus.</p>
<p><code>partitionBy("kolom")</code> menulis data ke subfolder per nilai kolom, misalnya <code>channel=web/</code>. Jangan dipakai untuk kolom dengan banyak sekali nilai berbeda, seperti <code>order_id</code>.</p>`,
      examples: [
        { lang: "file", filename: "tulis.py", code: `per_kanal.write.mode("overwrite").parquet("hasil/per_kanal")

orders.write.mode("overwrite").partitionBy("channel").parquet("hasil/orders_per_channel")`, note: "Contoh untuk dibaca. Perintah kedua membuat tiga subfolder: <code>channel=android</code>, <code>channel=ios</code>, dan <code>channel=web</code>. Saat dibaca lagi dengan <code>spark.read.parquet</code>, Spark mengenali kolom <code>channel</code> dari nama foldernya." },
      ],
    },
    {
      title: "Menjalankan PySpark di laptop dengan Docker",
      html: `<p>Ada dua cara memasang PySpark di laptop:</p>
<ul><li><code>py -m pip install pyspark</code>. Menurut dokumentasi PySpark 4.3.0, cara ini butuh Python 3.11 atau lebih baru, serta Java 17 atau lebih baru dengan variabel lingkungan <code>JAVA_HOME</code> diatur.</li>
<li><b>Image Docker resmi</b> <code>spark</code>, yang dikelola proyek Apache Spark. Tag <code>4.3.0-python3</code> sudah berisi Spark 4.3.0, Java 21, dan Python, jadi tidak perlu memasang Java sendiri.</li></ul>
<p>Bab ini memakai cara Docker dengan pola Dockerfile dari bab Docker. Program PySpark dijalankan dengan <code>spark-submit</code>, skrip di folder <code>bin</code> Spark untuk menjalankan aplikasi; untuk Python, berkas <code>.py</code> langsung diberikan sebagai argumennya. Di image resmi, Spark ada di <code>/opt/spark</code>. Pilihan <code>--master local[*]</code> menjalankan Spark dalam mode lokal di dalam container.</p>
<p>Skripnya membuat DataFrame dari 10 pesanan pertama TokoKita, mengelompokkannya, menulis hasilnya ke Parquet di folder <code>/tmp</code> di dalam container, membacanya lagi, lalu menjalankan Spark SQL. Keluarannya bisa diselingi baris log (catatan kerja) dari Spark; itu normal.</p>`,
      examples: [
        { lang: "file", filename: "spark_tokokita.py", code: SKRIP, note: "Simpan di folder baru <code>latihan-spark</code>. Ini isi berkas, bukan perintah PowerShell." },
        { lang: "file", filename: "Dockerfile", code: DOCKERFILE, note: "Simpan di folder yang sama, tanpa ekstensi. CMD menjalankan <code>spark-submit</code> dengan skrip yang disalin ke <code>/app</code>." },
        { lang: "shell", code: "cd latihan-spark\ndocker build -t spark-tokokita:1.0 .\ndocker run --rm spark-tokokita:1.0", note: "Pertama kali, Docker mengunduh image <code>spark:4.3.0-python3</code> dulu. Di antara baris log, cari tabel android 2 / 27000, ios 4 / 33000, web 3 / 45000, sama dengan query PostgreSQL atas pesanan 100001–100010 yang berstatus completed." },
      ],
    },
    {
      title: "Notebook Spark di Fabric Lakehouse",
      html: `<p>Di Microsoft Fabric, Spark dipakai lewat <b>notebook</b>: halaman web berisi sel kode dan sel teks yang bisa dijalankan satu per satu. Notebook Fabric mendukung PySpark, Scala, Spark SQL, dan SparkR. Sel berawalan <code>%%sql</code> dijalankan sebagai Spark SQL.</p>
<p>Hal yang berbeda dari laptop:</p>
<ul><li><b>Spark sudah disiapkan.</b> Contoh resmi Fabric langsung memakai variabel <code>spark</code> tanpa membuat SparkSession. Kode dijalankan di cluster Spark milik Fabric. <i>Starter pool</i> (kumpulan mesin siap pakai) tanpa pustaka tambahan biasanya membuka sesi dalam 5–10 detik.</li>
<li><b>Driver dan executor.</b> Satu node khusus menjalankan driver, dan setiap node lainnya menjalankan satu executor. Indikator di bawah sel menampilkan job, stage, dan jumlah task.</li>
<li><b>Versi.</b> Workspace baru memakai Fabric Runtime 2.0, berisi Spark 4.1 dan Delta Lake 4.2.</li>
<li><b>Lakehouse bawaan.</b> Lakehouse yang disematkan (ikon pin) di notebook menjadi <i>default lakehouse</i>. Jalur relatif seperti <code>Files/...</code> dibaca dari lakehouse itu.</li></ul>
<p>Untuk menyimpan DataFrame sebagai tabel di bagian Tables lakehouse, dokumentasi Fabric memakai <code>df.write.mode("overwrite").format("delta").saveAsTable("nama_tabel")</code>; dengan <code>mode("append")</code>, data ditambahkan ke tabel yang sudah ada. Tabelnya berformat Delta, yaitu berkas Parquet ditambah catatan transaksi <code>_delta_log</code>. Berbeda dengan temp view, tabel ini tetap ada setelah sesi berakhir, dan bisa di-query dengan Spark SQL.</p>`,
      examples: [
        { lang: "file", filename: "notebook Fabric, sel 1 (PySpark)", code: `orders = spark.read.csv("Files/tokokita/orders.csv", header=True, inferSchema=True)
selesai = orders.filter(orders["status"] == "completed")
selesai.write.mode("overwrite").format("delta").saveAsTable("orders_selesai")`, note: "Contoh untuk dibaca. Anggap berkas <code>orders.csv</code> sudah ada di <code>Files/tokokita</code> pada default lakehouse. Hasilnya tabel Delta <code>orders_selesai</code> di bagian Tables." },
        { lang: "file", filename: "notebook Fabric, sel 2 (Spark SQL)", code: `%%sql
SELECT channel, count(*) AS jumlah
FROM orders_selesai
GROUP BY channel
ORDER BY channel`, note: "Contoh untuk dibaca. <code>%%sql</code> di baris pertama mengubah bahasa sel menjadi Spark SQL." },
      ],
    },
    {
      title: "Padanan pandas, SQL, dan PySpark",
      html: `<div class="tw"><table class="t"><tr><th>SQL</th><th>pandas</th><th>PySpark</th></tr>
<tr><td><code>SELECT a, b</code></td><td><code>df[["a", "b"]]</code></td><td><code>df.select("a", "b")</code></td></tr>
<tr><td><code>WHERE qty &gt;= 3</code></td><td><code>df[df["qty"] &gt;= 3]</code></td><td><code>df.filter(df["qty"] &gt;= 3)</code></td></tr>
<tr><td><code>qty * unit_price AS total</code></td><td><code>df["total"] = df["qty"] * df["unit_price"]</code></td><td><code>df.withColumn("total", df["qty"] * df["unit_price"])</code></td></tr>
<tr><td><code>GROUP BY a</code> + <code>count</code>, <code>sum</code></td><td><code>.groupby("a").agg(n=("b", "count"), s=("c", "sum"))</code></td><td><code>.groupBy("a").agg(sf.count("b").alias("n"), sf.sum("c").alias("s"))</code></td></tr>
<tr><td><code>JOIN ... USING (k)</code></td><td><code>.merge(kanan, on="k", how="inner")</code></td><td><code>.join(kanan, "k", "inner")</code></td></tr>
<tr><td><code>ORDER BY a DESC</code></td><td><code>.sort_values("a", ascending=False)</code></td><td><code>.sort("a", ascending=False)</code></td></tr>
<tr><td><code>LIMIT 5</code> (untuk dilihat)</td><td><code>.head(5)</code></td><td><code>.show(5)</code></td></tr>
<tr><td><code>COUNT(*)</code></td><td><code>len(df)</code></td><td><code>df.count()</code></td></tr></table></div>
<p>Perbedaan terpenting: pandas langsung menghitung di memori satu mesin, sedangkan Spark menyusun rencana dulu (lazy) lalu membaginya ke banyak executor.</p>`,
      examples: [],
    },
  ],
  tsql: [],
  summary: [
    "Spark mengolah data yang terlalu besar untuk satu mesin dengan membaginya menjadi partisi yang diolah bersamaan oleh banyak executor.",
    "Driver menjalankan program dan menyusun rencana; executor menjalankan task; satu task mengolah satu partisi.",
    "Transformasi (select, filter, withColumn, groupBy, join) hanya dicatat; aksi (show, count, collect, write) memicu perhitungan. Itulah lazy evaluation.",
    "groupBy dan join memicu shuffle: data dipindah antarpartisi dan antarmesin, mahal karena disk, serialisasi, dan jaringan. Saring dan pilih kolom lebih dulu; tabel kecil di-broadcast.",
    "Jangan collect() atau toPandas() data besar; driver bisa kehabisan memori. Pakai show(n), take(n), atau tulis hasilnya.",
    "createOrReplaceTempView + spark.sql menjalankan SQL atas DataFrame; view hilang saat sesi berakhir.",
    "Di Fabric, notebook sudah punya variabel spark; df.write.mode(\"overwrite\").format(\"delta\").saveAsTable(...) membuat tabel Delta di lakehouse.",
  ],
  drills: [
    { id: "cloud-03-01", kind: "choice", prompt: "Tabel pesananmu 2 TB, sedangkan RAM laptopmu 16 GB. Kenapa Spark lebih cocok daripada pandas?",
      options: [
        "pandas tidak bisa membaca CSV",
        "pandas menyimpan seluruh tabel di memori satu mesin, sedangkan Spark membagi data menjadi partisi yang diolah oleh banyak executor, bisa di banyak mesin",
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
        "Transformasi dicatat sebagai rencana, dan Spark baru menghitung ketika aksi meminta hasil, sehingga Spark bisa memilih cara paling hemat untuk seluruh rangkaian",
        "Lazy evaluation berarti Spark menyimpan semua hasil antara di driver",
        "Lazy evaluation hanya berlaku untuk Spark SQL, tidak untuk DataFrame",
      ], answer: 1,
      why: "Dokumentasi Spark: semua transformasi lazy; mereka hanya mengingat langkah yang diterapkan, dan baru dihitung saat aksi butuh hasil. DataFrame PySpark juga dievaluasi secara lazy. Spark SQL dan DataFrame memakai mesin yang sama.",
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
        "Memastikan tabel produk di-broadcast (otomatis untuk tabel di bawah 10 MB, atau ditandai dengan sf.broadcast), sehingga tabel transaksi tidak perlu di-shuffle untuk join",
        "Memanggil collect() pada tabel transaksi lalu join di Python",
        "Mengubah tabel produk menjadi CSV",
      ], answer: 1,
      why: "Dengan broadcast join, tabel kecil disalin ke setiap mesin pekerja, dan setiap partisi tabel besar dijoin di tempat. Batas otomatisnya spark.sql.autoBroadcastJoinThreshold, bawaannya 10 MB. Menaikkan jumlah partisi tidak menghapus shuffle, dan collect() akan membuat driver kehabisan memori.",
      hint: "Salah satu tabel sangat kecil. Apa yang bisa dilakukan dengan tabel kecil?" },
    { id: "cloud-03-14", kind: "explain", level: "wawancara", prompt: "Pewawancara bertanya: \"Job PySpark-mu membaca tabel pesanan besar, menjoinnya dengan tabel pelanggan besar, lalu menghitung omzet per kota. Job-nya lambat. Apa yang kamu periksa dan apa yang kamu ubah?\"",
      model: "Saya mulai dari rencana dan tampilan job: df.explain() untuk melihat rencana, dan Spark UI (di Fabric lewat indikator job di bawah sel) untuk melihat stage mana yang paling lama dan berapa task-nya. Join dua tabel besar dan groupBy sama-sama memicu shuffle, yang mahal karena data ditulis ke disk, diserialisasi, dan dikirim lewat jaringan. Jadi saya kurangi data yang dipindah: saring baris yang tidak dipakai (misalnya hanya pesanan completed) dan pilih kolom yang perlu saja sebelum join. Kalau salah satu tabel sebenarnya kecil setelah disaring, misalnya hanya customer_id dan city_id, saya pakai broadcast join. Saya juga memeriksa apakah ada collect() atau toPandas() pada data besar, dan menggantinya dengan menulis hasil ke tabel. Terakhir, saya pastikan AQE aktif supaya jumlah partisi sesudah shuffle disesuaikan otomatis.",
      hint: "Sebut cara melihat masalahnya dulu, lalu cara mengurangi data yang di-shuffle." },
    { id: "cloud-03-15", kind: "paste", prompt: "Opsional, di laptop dengan Docker Desktop: buat folder <code>latihan-spark</code> berisi <code>spark_tokokita.py</code> dan <code>Dockerfile</code> dari bagian \"Menjalankan PySpark di laptop dengan Docker\". Jalankan perintah di bawah, lalu tempel bagian keluaran yang berisi dua tabel dan baris <code>baris di Parquet</code> (baris log INFO/WARN boleh ikut).",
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
  ],
};
