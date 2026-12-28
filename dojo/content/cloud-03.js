// Bagian 6, bab 3: Spark dan PySpark (tiket C03, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta Spark dicek ke spark.apache.org/docs/latest (Spark 4.3.0): index, cluster-overview, rdd-programming-guide,
// sql-getting-started, sql-performance-tuning, sql-data-sources-csv/-parquet/-load-save-functions, submitting-applications,
// api/python (install, quickstart_df, DataFrame.join/withColumn/repartition/explain/count/show/orderBy, GroupedData.agg,
// functions.sum/count/count_distinct/col/broadcast, Column.alias, DataFrameWriter.mode). Image Docker: hub.docker.com/_/spark.
// pandas: pandas.pydata.org/docs/user_guide/scale.html. Fabric: learn.microsoft.com/fabric/data-engineering (lakehouse-notebook-load-data,
// lakehouse-notebook-explore, author-execute-notebook, spark-compute, runtime) dan study guide DP-700.
// Catatan sumber per klaim: docs/riset/2026-11-27-sumber-cloud-03.md. Angka data dihitung dengan tools/query.mjs dan Pyodide.
// PySpark tidak ada di browser: kode PySpark tampil sebagai contoh `file`, latihan memakai padanan pandas dan SQL.
import { drills } from "./soal/cloud-03.js";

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
  topik: "driver, executor, partisi, task, shuffle, lazy evaluation, DataFrame PySpark, broadcast join, Spark SQL",
  lead: "Kamu diminta menghitung pesanan per channel dengan cara yang tetap jalan saat datanya tidak muat lagi di satu laptop. Di akhir bab kamu bisa membaca kode PySpark dan menjelaskan apa yang dikerjakan banyak komputer di belakangnya.",
  minutes: 95,
  goals: [
    "Menjelaskan kapan Spark dibutuhkan: data yang terlalu besar untuk memori satu mesin, diolah bersama oleh banyak mesin.",
    "Menjelaskan peran driver, executor, partisi, dan task.",
    "Membaca kode DataFrame PySpark: <code>spark.read</code>, <code>select</code>, <code>filter</code>, <code>withColumn</code>, <code>groupBy().agg()</code>, <code>join</code>, dan <code>write</code>.",
    "Membedakan transformasi dan aksi, dan menjelaskan lazy evaluation.",
    "Menjelaskan apa itu shuffle, kenapa mahal, dan cara menguranginya, termasuk broadcast join.",
    "Menjalankan Spark SQL dengan <code>createOrReplaceTempView</code> dan <code>spark.sql</code>, lalu menulis padanannya di pandas dan PostgreSQL.",
    "Membedakan transformasi narrow dan wide, dan menemukan shuffle di keluaran <code>explain()</code>.",
    "Menjelaskan hubungan Spark dengan Hadoop, HDFS, MapReduce, YARN, dan Hive.",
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
    { term: "narrow", def: "Transformasi yang setiap partisi hasilnya hanya bergantung pada sedikit partisi asal, sehingga tidak perlu shuffle. Contoh: filter dan select." },
    { term: "wide", def: "Transformasi yang harus mengumpulkan baris dari banyak partisi, sehingga memicu shuffle. Contoh: groupBy dan join biasa." },
    { term: "hadoop", def: "Proyek Apache untuk menyimpan dan mengolah data besar di banyak mesin. Bagian utamanya HDFS (berkas), YARN (jatah mesin dan jadwal), dan MapReduce (pengolahan)." },
    { term: "hdfs", def: "Hadoop Distributed File System: sistem berkas yang memecah berkas menjadi blok dan menyalinnya ke beberapa mesin." },
    { term: "yarn", def: "Bagian Hadoop yang membagikan sumber daya cluster dan menjadwalkan tugas." },
    { term: "mapreduce", def: "Cara mengolah paralel di Hadoop: tahap map mengolah potongan data, tahap reduce meringkas hasil yang dikumpulkan per kunci." },
    { term: "hive", def: "Apache Hive: gudang data di atas Hadoop yang di-query dengan bahasa mirip SQL; Hive Metastore menyimpan daftar tabelnya." },
    { term: "temp view", def: "Nama sementara untuk sebuah DataFrame supaya bisa di-query dengan Spark SQL. Hilang saat sesi Spark berakhir." },
  ],
  introduces: [],
  sections: [
    {
      title: "Hitungan yang sama, data yang tidak muat di laptop",
      isi: [
        `<p>Data engineer senior memberi tugas: "Hitung pesanan per channel. Tulis dengan cara yang masih jalan kalau datanya nanti ribuan kali lebih besar." Untuk memahami caranya, pakai delapan pesanan pertama TokoKita saja. Delapan baris ini akan ikut sampai akhir bab.</p>`,
        { tabel: "select order_id, channel, status from app.orders where order_id between 100001 and 100008 order by order_id",
          judul: "Delapan pesanan pertama TokoKita", kolom: ["Nomor", "Channel", "Status"] },
        `<p>Hitung dulu dengan jarimu: berapa android, ios, dan web?</p>
<details class="lanjut"><summary>Cocokkan hitunganmu</summary><p>Android 3 (100003, 100005, 100006), ios 2 (100004, 100008), web 3 (100001, 100002, 100007). Satu di antaranya, 100005, batal, jadi 7 yang berstatus <code>completed</code>.</p></details>
<p>Di bab pandas kamu bisa menyelesaikannya dengan satu <code>groupby</code>. Untuk TokoKita itu cukup: <code>orders.csv</code> di mesin Dojo hanya sekitar 0,9 MB. Masalahnya, pandas menyimpan seluruh tabel di memori (RAM) satu mesin. Dokumentasi pandas sendiri menyebut data yang lebih besar dari memori sulit diolah, dan data yang sudah memakan sebagian besar memori pun merepotkan, karena beberapa operasi membuat salinan sementara.</p>
<p>Kalau satu mesin tidak cukup, pekerjaannya dibagi ke beberapa mesin yang bekerja bersamaan. Kumpulan mesin seperti itu disebut <b>cluster</b>, dan setiap mesinnya disebut <i>node</i>. <b>Apache Spark</b> adalah alat yang mengatur pembagian kerja tersebut: ia memotong data, membagikan potongannya, lalu mengumpulkan hasilnya.</p>
<p>Kamu tidak perlu belajar bahasa baru untuk menyuruhnya. <b>PySpark</b> adalah Spark yang diperintah lewat Python. Spark juga bisa diperintah lewat SQL (Spark SQL) dan bahasa lain seperti Scala. Saat bab ini ditulis, dokumentasi resmi ada di versi Spark 4.3.0. Ujian DP-700 (sertifikasi Microsoft untuk data engineer) meminta peserta terampil mengolah data dengan SQL, PySpark, dan KQL.</p>`,
      ],
      cek: {
        q: "Laporan harian membaca berkas 40 MB di laptop dengan RAM 16 GB, dan selesai dalam hitungan detik. Rekanmu ingin menulis ulang semuanya dengan Spark. Apa saranmu?",
        opsi: [
          { t: "Biarkan di pandas, datanya jauh lebih kecil dari memori", benar: true, kenapa: "Spark berguna saat satu mesin tidak sanggup. Untuk 40 MB, membagi kerja ke banyak mesin hanya menambah hal yang harus dirawat." },
          { t: "Pindahkan, karena Spark selalu lebih cepat", kenapa: "Membagi kerja punya ongkos sendiri: potongan data harus dikirim dan dikumpulkan. Untuk data kecil ongkos itu tidak terbayar." },
          { t: "Pindahkan, karena pandas tidak bisa membaca berkas harian", kenapa: "pandas bisa membacanya. Batas yang penting adalah memori satu mesin, bukan seberapa sering berkasnya datang." },
        ],
      },
      latihan: ["cloud-03-01"],
    },
    {
      title: "Siapa mengerjakan apa?",
      isi: [
        `<p>Bayangkan delapan pesanan tadi ditulis di delapan kertas, dan kamu punya dua teman untuk menghitungnya. Kamu tidak ikut menghitung. Kamu membagi kertasnya, memberi perintah, dan menunggu laporan. Spark bekerja persis seperti itu:</p>`,
        { judul: "Membagi delapan baris ke dua pekerja", langkah: [
          { t: "<p>Program Python-mu dijalankan oleh satu proses bernama <b>driver</b>. Ia yang menyusun rencana kerja. Datanya delapan baris.</p>",
            tabel: "select order_id, channel from app.orders where order_id between 100001 and 100008 order by order_id" },
          { t: "<p>Data dipotong menjadi dua potongan. Setiap potongan disebut <b>partisi</b>. Di sini empat baris pertama masuk partisi 1, sisanya partisi 2.</p>",
            tabel: "select case when order_id <= 100004 then 'partisi 1' else 'partisi 2' end as partisi, order_id, channel from app.orders where order_id between 100001 and 100008 order by order_id" },
          { t: "<p>Driver membuat satu <b>task</b> (satu tugas) untuk setiap partisi: \"hitung channel di potongan ini\". Task dikirim ke <b>executor</b>, proses pekerja yang ada di node lain. Dua partisi berarti dua task, dan keduanya bisa jalan bersamaan.</p>" },
          { t: "<p>Setiap executor hanya melihat bagiannya sendiri. Ini hasil sementaranya. Belum ada yang tahu jumlah seluruhnya.</p>",
            tabel: "select case when order_id <= 100004 then 'executor 1' else 'executor 2' end as pekerja, channel, count(*) as jumlah from app.orders where order_id between 100001 and 100008 group by 1, 2 order by 1, 2" },
        ] },
        `<p>Siapa yang meminjamkan mesin untuk para executor? Itu tugas <i>cluster manager</i> (pengelola cluster), misalnya pengelola bawaan Spark, YARN, atau Kubernetes. Setiap aplikasi (satu program Spark) punya executor sendiri.</p>
<p>Jumlah partisi menentukan berapa pekerjaan yang bisa dibagi. Dokumentasi Spark menyarankan 2 sampai 4 partisi untuk setiap inti prosesor (CPU) di cluster.</p>
<p>Di tampilan Spark kamu juga akan melihat dua kata lain. Setiap kali hasil diminta, Spark membuat satu <i>job</i>. Job dipecah menjadi beberapa <i>stage</i> (tahap), dan setiap stage berisi task.</p>
<p>Di satu laptop pun Spark bisa jalan, tanpa cluster. Ini disebut mode lokal, ditulis <code>local[*]</code>, artinya pakai thread (jalur kerja) sebanyak inti CPU logis laptopmu.</p>`,
      ],
      cek: {
        q: "Sebuah berkas besar terbaca sebagai 1 partisi saja, sementara cluster-mu punya 10 executor. Apa yang terjadi saat berkas itu disaring?",
        opsi: [
          { t: "Sepuluh executor menyaring bagiannya masing-masing", kenapa: "Tidak ada bagian untuk dibagi. Satu partisi dikerjakan satu task, di satu executor." },
          { t: "Satu task bekerja, sembilan executor lain menganggur", benar: true, kenapa: "Task dibuat per partisi. Supaya kerjanya terbagi, datanya harus lebih dulu terpotong menjadi beberapa partisi." },
          { t: "Driver mengambil alih dan menyaringnya sendiri", kenapa: "Driver menyusun rencana dan membagi tugas. Pengolahan partisi dikerjakan executor." },
        ],
      },
      latihan: ["cloud-03-05"],
    },
    {
      title: "Android ada di dua tempat. Bagaimana menjumlahkannya?",
      isi: [
        `<p>Executor 1 melaporkan 1 pesanan android. Executor 2 melaporkan 2. Jawaban yang benar 3, tetapi tidak satu pun dari keduanya memegang angka itu. Hasil sementara harus dipertemukan:</p>`,
        { judul: "Dari dua hitungan separuh menjadi satu", langkah: [
          { t: "<p><b>Hitung di tempat.</b> Setiap executor menghitung partisinya. Baris android berada di dua pekerja yang berbeda.</p>",
            tabel: "select case when order_id <= 100004 then 'executor 1' else 'executor 2' end as pekerja, channel, count(*) as jumlah from app.orders where order_id between 100001 and 100008 group by 1, 2 order by 1, 2" },
          { t: "<p><b>Tukar.</b> Hasil sementara dikirim ulang antarmesin supaya channel yang sama berkumpul di satu tempat. Langkah ini disebut <b>shuffle</b>.</p>",
            tabel: "select channel, case when order_id <= 100004 then 'executor 1' else 'executor 2' end as dari, count(*) as jumlah from app.orders where order_id between 100001 and 100008 group by 1, 2 order by 1, 2" },
          { t: "<p><b>Jumlahkan.</b> Android 1 + 2 = 3, ios 1 + 1 = 2, web 2 + 1 = 3. Sama dengan hitungan jarimu.</p>",
            sql: "select channel, count(*) as jumlah\nfrom app.orders\nwhere order_id between 100001 and 100008\ngroup by channel\norder by channel;" },
        ] },
        `<p>Dokumentasi Spark menyebut pola ini: hitungan sebagian sebelum shuffle, hitungan akhir sesudahnya. Kamu bisa menirukannya dengan pandas dan melihat setiap tahapnya:</p>`,
        { lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
delapan = orders[orders["order_id"] <= 100008]
partisi = [delapan.iloc[:4], delapan.iloc[4:]]

# tahap 1: setiap partisi menghitung sendiri
sebagian = []
for p in partisi:
    hitung = p["channel"].value_counts().to_dict()
    print("sebagian:", dict(sorted(hitung.items())))
    sebagian.append(hitung)

# tahap 2: angka untuk channel yang sama dipertemukan, lalu dijumlah
total = {}
for hitung in sebagian:
    for channel, jumlah in hitung.items():
        total[channel] = total.get(channel, 0) + jumlah
print("total:", dict(sorted(total.items())))`, note: "Ini tiruan dengan pandas, bukan Spark. <code>iloc[:4]</code> mengambil empat baris pertama dan <code>iloc[4:]</code> sisanya. Baris terakhir keluaran adalah jawaban yang sama dengan SQL." },
        `<p>Delapan baris tidak terasa apa-apa. Pada miliaran baris, shuffle adalah bagian yang mahal, karena data ditulis ke disk, diubah menjadi deretan byte supaya bisa dikirim (<i>serialisasi</i>), lalu lewat jaringan. Yang bisa memicunya antara lain <code>groupBy</code>, join, dan <code>repartition</code> (membagi ulang partisi). Menyaring baris, memilih kolom, dan menambah kolom tidak perlu shuffle, karena setiap baris selesai di partisinya sendiri.</p>
<aside class="tips"><p>Saring baris dan pilih kolom sebelum mengelompokkan atau join, supaya yang dikirim lebih sedikit.</p></aside>
<details class="lanjut"><summary>Berapa partisi sesudah shuffle? (materi DP-700)</summary><p>Untuk join dan agregasi, jumlahnya diatur <code>spark.sql.shuffle.partitions</code>, bawaannya 200. Sejak Spark 3.2.0, <i>Adaptive Query Execution</i> (AQE, rencana disesuaikan saat query berjalan) aktif secara bawaan. Salah satu yang ia lakukan adalah menggabungkan partisi hasil shuffle yang terlalu kecil.</p></details>`,
      ],
      cek: {
        q: "Kamu hanya ingin daftar nomor pesanan yang batal dari tabel raksasa. Rekanmu khawatir soal shuffle. Benarkah?",
        opsi: [
          { t: "Ya, karena setiap query di cluster selalu menukar data", kenapa: "Tidak semua. Shuffle terjadi saat baris dari partisi yang berbeda harus bertemu, dan menyaring tidak memerlukan itu." },
          { t: "Ya, karena pesanan batal tersebar di banyak partisi", kenapa: "Tersebar tidak masalah. Setiap baris bisa diperiksa sendiri di tempatnya, tanpa perlu melihat baris lain." },
          { t: "Tidak, setiap partisi bisa menyaring barisnya sendiri", benar: true, kenapa: "Keputusan batal atau tidak hanya butuh baris itu sendiri, jadi tidak ada yang perlu dikirim ke executor lain." },
        ],
      },
      latihan: ["cloud-03-04"],
    },
    {
      title: "Seperti apa kode PySpark-nya?",
      isi: [
        `<p>Sekarang tulis hitungan itu sungguhan. Data engineer senior menambahkan satu syarat: pesanan batal tidak ikut. Dari delapan baris, itu berarti android turun menjadi 2.</p>
<p>Mesin Python Dojo tidak memuat Spark, jadi kode PySpark di bab ini untuk dibaca. Padanan yang bisa dijalankan ada di bawahnya.</p>`,
        { lang: "file", filename: "per_channel.py", code: `from pyspark.sql import SparkSession
from pyspark.sql import functions as sf

spark = SparkSession.builder.appName("tokokita").getOrCreate()

data = [(100001, "web", "completed"), (100002, "web", "completed"),
        (100003, "android", "completed"), (100004, "ios", "completed"),
        (100005, "android", "cancelled"), (100006, "android", "completed"),
        (100007, "web", "completed"), (100008, "ios", "completed")]
orders = spark.createDataFrame(data, ["order_id", "channel", "status"])

hasil = (orders
         .filter(orders["status"] == "completed")
         .groupBy("channel")
         .agg(sf.count("order_id").alias("jumlah"))
         .sort("channel"))
hasil.show()`, note: "Contoh untuk dibaca. Baca dari atas: buat pintu masuk Spark, buat tabel dari delapan baris, saring, kelompokkan, hitung, urutkan, tampilkan." },
        `<p><code>SparkSession</code> adalah pintu masuk PySpark, dan biasanya disimpan di variabel <code>spark</code>. Tabel di Spark disebut DataFrame, sama namanya dengan di pandas. <code>groupBy(...).agg(...)</code> adalah GROUP BY. Fungsi hitungnya ada di modul <code>pyspark.sql.functions</code>, yang di dokumentasi dipendekkan menjadi <code>sf</code>: <code>sf.count</code>, <code>sf.sum</code>, <code>sf.min</code>, <code>sf.count_distinct</code>. <code>.alias("jumlah")</code> sama dengan AS. Hasil yang ditampilkan <code>show()</code> akan sama dengan tabel ini:</p>`,
        { tabel: "select channel, count(*) as jumlah from app.orders where order_id between 100001 and 100008 and status = 'completed' group by channel order by channel",
          judul: "Delapan pesanan, yang batal dibuang" },
        `<p>Data sungguhan dibaca dari berkas, misalnya <code>spark.read.csv(path, header=True, inferSchema=True)</code>. <code>header=True</code> memakai baris pertama sebagai nama kolom. <code>inferSchema=True</code> menyuruh Spark menebak tipe kolom, dengan ongkos membaca data sekali lagi. Kalau tipenya sudah diketahui, berikan lewat <code>schema</code>. Keduanya bawaannya <code>false</code>. Jalurnya boleh satu berkas atau satu folder, dan <code>spark.read.parquet(path)</code> tidak perlu menebak karena Parquet menyimpan tipe. Kalau <code>order_items.csv</code> yang berisi rincian barang dibaca begitu, <code>count()</code> pada DataFrame-nya menjawab 28495, sama dengan <code>select count(*) from app.order_items</code>.</p>
<details class="lanjut"><summary>Kalau dijalankan atas seluruh pesanan</summary><p>Pesanan <code>completed</code> per channel: android 4904 dengan ongkir 62.330.000, ios 2137 dengan 26.994.000, web 3838 dengan 47.805.000. Untuk mengurutkan dari yang terbesar, tulis <code>sort("jumlah", ascending=False)</code>.</p></details>
<p>Tiga operasi akan sering kamu lihat: <code>select</code> memilih kolom, <code>filter</code> menyaring baris, dan <code>withColumn</code> menambah atau mengganti kolom. Ketiganya tidak mengubah tabel asal. Hasilnya DataFrame <b>baru</b>, jadi harus ditampung di variabel. Ini contoh untuk seluruh pesanan, beserta padanannya di pandas:</p>`,
        { lang: "file", filename: "pilih_saring.py", code: `items = spark.read.csv("data/order_items.csv", header=True, inferSchema=True)

banyak = (items
          .withColumn("line_total", items["qty"] * items["unit_price"] - items["discount"])
          .filter(items["qty"] >= 3)
          .select("order_id", "product_id", "qty", "line_total"))
print(banyak.count())
banyak.show(3)`, note: "Contoh untuk dibaca. <code>line_total</code> adalah nilai satu baris pesanan. <code>show(3)</code> menampilkan 3 baris; tanpa angka, 20 baris." },
        { lang: "py", code: `import pandas as pd

items = pd.read_csv("/data/app/order_items.csv")
items["line_total"] = items["qty"] * items["unit_price"] - items["discount"]
banyak = items[items["qty"] >= 3][["order_id", "product_id", "qty", "line_total"]]
print(len(banyak))
print(banyak.head(3).to_string(index=False))`, note: "Bisa dijalankan. Ada 2919 baris dengan <code>qty</code> minimal 3, sama dengan <code>select count(*) from app.order_items where qty &gt;= 3</code>, dimulai dari pesanan 100004." },
        `<aside class="jebak"><p>Jangan memanggil <code>withColumn</code> berulang kali dalam perulangan untuk menambah banyak kolom. Dokumentasi PySpark memperingatkan rencananya jadi sangat besar, bisa lambat sampai error. Pakai satu <code>select</code>.</p></aside>`,
      ],
      cek: {
        q: "Rekanmu menulis <code>orders.filter(orders[\"status\"] == \"completed\")</code> di satu baris, lalu di baris berikutnya <code>orders.show()</code>. Pesanan batal masih muncul. Kenapa?",
        opsi: [
          { t: "Hasil filter tidak ditampung, dan <code>orders</code> sendiri tidak berubah", benar: true, kenapa: "Setiap operasi mengembalikan DataFrame baru. Tanpa variabel, hasil saringannya hilang begitu saja." },
          { t: "<code>filter</code> hanya berlaku sesudah <code>groupBy</code>", kenapa: "Saringan baris boleh di mana saja, dan justru lebih hemat kalau dilakukan sebelum pengelompokan." },
          { t: "<code>show()</code> membaca ulang berkas dan membatalkan saringan", kenapa: "Saringan tidak dibatalkan. Saringan itu menempel pada DataFrame hasil, yang tidak pernah dipakai." },
        ],
      },
      latihan: ["cloud-03-07", "cloud-03-08"],
    },
    {
      title: "Kenapa kodenya selesai seketika?",
      isi: [
        `<p>Di cluster, kamu menjalankan tiga baris yang membaca dan menyaring tabel berisi miliaran pesanan. Selesai seketika. Terlalu cepat untuk dipercaya, dan memang: belum ada satu baris pun yang disaring. Python punya kebiasaan serupa pada <code>filter</code> bawaannya, jadi kejutannya bisa kamu lihat di sini:</p>`,
        { lang: "py", code: `def selesai(pesanan):
    print("memeriksa", pesanan[0])
    return pesanan[1] == "completed"

data = [(100005, "cancelled"), (100006, "completed"), (100007, "completed")]

hasil = filter(selesai, data)
print("filter sudah ditulis")
print("jumlah:", len(list(hasil)))`, tebak: "Mana yang tercetak lebih dulu: \"memeriksa 100005\" atau \"filter sudah ditulis\"?",
          note: "\"filter sudah ditulis\" muncul duluan. <code>filter</code> hanya mencatat apa yang harus dikerjakan. Pemeriksaan baru berjalan ketika <code>list(...)</code> meminta isinya. Ini Python biasa, hanya untuk menirukan gagasannya." },
        `<p>Spark melakukan hal yang sama untuk seluruh rangkaian perintah. Perintah yang membuat DataFrame baru, seperti <code>select</code>, <code>filter</code>, <code>withColumn</code>, <code>groupBy().agg()</code>, <code>join</code>, dan <code>sort</code>, disebut <b>transformasi</b>. Spark hanya mencatatnya. Perintah yang meminta hasil, seperti <code>show()</code>, <code>count()</code>, <code>collect()</code>, atau menulis data, disebut <b>aksi</b>. Baru saat itulah pekerjaan dimulai. Menunda seperti ini disebut <b>lazy evaluation</b>.</p>
<p>Gunanya: Spark melihat seluruh rencana sebelum bekerja, sehingga bisa memilih cara yang hemat. Contoh dari dokumentasinya, kalau hasil antara hanya akan dijumlahkan, cukup jumlahnya yang dikirim ke driver.</p>`,
        { lang: "file", filename: "lazy.py", code: `items = spark.read.parquet("data/order_items_parquet")

langkah1 = items.filter(items["discount"] > 0)
langkah2 = langkah1.withColumn("line_total", items["qty"] * items["unit_price"] - items["discount"])
langkah2.explain()

print(langkah2.count())`, note: "Contoh untuk dibaca. Sampai baris <code>explain()</code>, Spark baru menyusun rencana. <code>explain()</code> mencetak rencana itu, berguna saat mencari masalah. <code>count()</code> adalah aksinya." },
        `<p>Ada akibat lain: baris yang bermasalah tidak selalu langsung gagal. Error pada data bisa baru muncul di aksi, beberapa baris di bawah penyebabnya.</p>`,
      ],
      cek: {
        q: "Job-mu lambat, dan log menunjukkan waktunya habis di baris <code>hasil.count()</code>. Rekanmu bilang <code>count()</code> itu yang harus diganti. Apa yang lebih tepat?",
        opsi: [
          { t: "Benar, <code>count()</code> memang operasi paling berat di Spark", kenapa: "Waktu yang tercatat di sana adalah waktu seluruh rencana dijalankan, termasuk membaca, menyaring, dan join di atasnya." },
          { t: "Periksa seluruh rangkaian di atasnya, karena semuanya baru dikerjakan di baris itu", benar: true, kenapa: "Transformasi hanya dicatat. Aksi pertama yang meminta hasil menanggung waktu semua langkah sebelumnya." },
          { t: "Pindahkan <code>filter</code> ke bawah <code>count()</code> supaya tidak ikut dihitung", kenapa: "<code>count()</code> mengembalikan sebuah angka, bukan DataFrame. Saringan harus tetap di atasnya, dan menyaring lebih awal justru meringankan." },
        ],
      },
      latihan: ["cloud-03-02", "cloud-03-03", "cloud-03-12"],
    },
    {
      title: "Langkah mana yang mahal? Membaca rencana dengan explain",
      isi: [
        `<p>Data engineer senior melihat kodemu dan bertanya: "Langkah mana yang memaksa data menyeberang antarmesin?" Kamu bisa menebaknya, lalu memeriksanya.</p>
<p>Ada dua golongan transformasi. Pada <b>narrow</b>, setiap partisi hasil hanya bergantung pada sedikit partisi asal, sehingga beberapa langkah bisa dijalankan sambung-menyambung di tempat yang sama. <code>filter</code>, <code>select</code>, dan <code>withColumn</code> termasuk ini. Yang sebaliknya, yang lazim disebut <b>wide</b>, mengumpulkan baris dari banyak partisi, jadi harus shuffle dulu. <code>groupBy</code>, join biasa, dan <code>repartition</code> termasuk ini. <code>repartition</code> selalu mengirim ulang seluruh data lewat jaringan.</p>
<div class="tw"><table class="t"><tr><th></th><th>Narrow</th><th>Wide</th></tr>
<tr><td>Contoh</td><td><code>filter</code>, <code>select</code>, <code>withColumn</code></td><td><code>groupBy</code>, <code>join</code>, <code>repartition</code></td></tr>
<tr><td>Data pindah antarmesin?</td><td>Tidak</td><td>Ya, shuffle</td></tr>
<tr><td>Di rencana</td><td>Baris seperti <code>Filter</code> atau <code>Project</code></td><td>Ada baris <code>Exchange</code></td></tr></table></div>
<p><code>df.explain()</code> mencetak rencana fisik, yaitu langkah yang benar-benar akan dijalankan, tanpa menjalankannya. <code>df.explain(mode="formatted")</code> menampilkannya sebagai garis besar diikuti rincian tiap simpul, dan <code>mode="cost"</code> menambahkan perkiraan ukuran kalau tersedia. Berikut contoh dari dokumentasi Spark, untuk join dua tabel besar (dibaca di sini, bukan dijalankan):</p>
<pre>== Physical Plan ==
* Project (12)
+- * SortMergeJoin Inner (11)
   :- * Sort (5)
   :  +- Exchange (4) // DATA SHUFFLE
   :     +- * Filter (3)
   :        +- * ColumnarToRow (2)
   :           +- BatchScan (1)
   +- * Sort (10)
      +- Exchange (9) // DATA SHUFFLE
         +- * Filter (8)
            +- * ColumnarToRow (7)
               +- BatchScan (6)</pre>
<p>Bacalah dari bawah ke atas, mengikuti nomor dalam kurung. <code>BatchScan</code> membaca tabel, <code>Filter</code> menyaring, lalu <code>Exchange</code> menukar data antarpartisi. Dua sisi join masing-masing punya satu <code>Exchange</code>, berarti dua shuffle. Sesudahnya kedua sisi diurutkan dan digabung (<code>SortMergeJoin</code>), dan <code>Project</code> memilih kolom. Angka tanpa nama kolom dan komentar <code>// DATA SHUFFLE</code> ditulis oleh dokumentasi untuk menandainya.</p>
<aside class="kerja"><p>Saat ditanya kenapa sebuah job lambat, hitung baris <code>Exchange</code> di rencananya lebih dulu. Lalu tanyakan mana yang bisa dihindari, misalnya dengan broadcast untuk tabel kecil.</p></aside>`,
      ],
      cek: {
        q: "Rencana sebuah query tidak berisi satu pun baris <code>Exchange</code>. Apa artinya?",
        opsi: [
          { t: "Tidak ada shuffle di rencana itu", benar: true, kenapa: "Exchange adalah langkah menukar data antarpartisi. Tanpa itu, tiap partisi selesai di tempatnya." },
          { t: "Query itu belum pernah dijalankan sama sekali", kenapa: "explain memang tidak menjalankan apa pun, ada atau tidak ada Exchange." },
          { t: "Tabelnya kosong, jadi tidak ada yang ditukar", kenapa: "Rencana disusun dari bentuk perintahnya, bukan dari ada tidaknya baris." },
        ],
      },
      latihan: ["cloud-03-16", "cloud-03-17"],
    },
    {
      title: "Omzet per merek: gabungkan, lalu jumlahkan",
      isi: [
        `<p>Tim pemasaran minta tiga merek dengan omzet terbesar. Merek ada di tabel produk, sedangkan jumlah dan harga ada di rincian pesanan. Jadi kamu perlu <code>join</code>, lalu <code>groupBy().agg()</code>.</p>
<p><code>df.groupBy("kolom").agg(...)</code> mengelompokkan seperti GROUP BY, dan isi <code>agg</code> adalah fungsi dari <code>sf</code>. <code>.alias("nama")</code> memberi nama kolom hasil. <code>kiri.join(kanan, "kunci", "left")</code> menggabung dua DataFrame: argumen kedua nama kolom kunci yang ada di keduanya, argumen ketiga jenisnya. Bawaannya <code>inner</code>; ada <code>left</code>, <code>right</code>, <code>full</code>, <code>semi</code>, dan <code>anti</code> (baris kiri tanpa pasangan, seperti NOT EXISTS). <code>sort("kolom")</code> mengurutkan naik, <code>sort("kolom", ascending=False)</code> turun.</p>`,
        { lang: "file", filename: "kelompok.py", code: `from pyspark.sql import functions as sf

items = spark.read.csv("data/order_items.csv", header=True, inferSchema=True)
products = spark.read.csv("data/products.csv", header=True, inferSchema=True)

per_merek = (items
             .withColumn("line_total", items["qty"] * items["unit_price"] - items["discount"])
             .join(products.select("product_id", "brand"), "product_id", "inner")
             .groupBy("brand")
             .agg(sf.sum("line_total").alias("omzet"))
             .sort("omzet", ascending=False))
per_merek.show(3)`, note: "Contoh untuk dibaca. Kalau <code>products</code> ditandai kecil dengan <code>sf.broadcast</code>, join-nya tidak perlu shuffle, tetapi <code>groupBy</code> tetap perlu." },
        { lang: "py", code: `import pandas as pd

items = pd.read_csv("/data/app/order_items.csv")
products = pd.read_csv("/data/app/products.csv")
items["line_total"] = items["qty"] * items["unit_price"] - items["discount"]
gabung = items.merge(products[["product_id", "brand"]], on="product_id", how="inner")
per_merek = gabung.groupby("brand").agg(omzet=("line_total", "sum")).reset_index()
print(per_merek.sort_values("omzet", ascending=False).head(3).to_string(index=False))`, note: "Padanan pandas yang bisa dijalankan. Tiga teratas: Lumbung 1.178.909.900, Cendana 855.098.700, Kirana 742.612.700." },
      ],
      cek: {
        q: "Kamu ingin daftar produk yang belum pernah terjual, dengan <code>products</code> di kiri. Jenis join apa?",
        opsi: [
          { t: "anti", benar: true, kenapa: "anti mengembalikan baris kiri yang tidak punya pasangan di kanan." },
          { t: "semi", kenapa: "semi mengembalikan yang sebaliknya: baris kiri yang punya pasangan." },
          { t: "inner", kenapa: "inner hanya memberi baris yang cocok di kedua sisi, jadi produk tanpa penjualan hilang." },
        ],
      },
      latihan: ["cloud-03-18"],
    },
    {
      title: "Pesanan per pulau: perlukah kedua tabel dipindahkan?",
      isi: [
        `<p>Tim pemasaran minta lanjutannya: delapan pesanan itu datang dari pulau mana? Pulau tidak ada di tabel pesanan. Ia ada di data pelanggan dan kota, jadi perlu join. Join biasa mempertemukan baris berkunci sama, dan itu berarti shuffle di kedua sisi.</p>
<p>Tetapi lihat ukurannya. Tabel pesanan bisa tumbuh sampai miliaran baris, sedangkan tabel rujukannya kecil: TokoKita punya 1.500 pelanggan, 24 kota, dan 150 produk. Lebih murah menyalin daftar kecil itu utuh ke setiap executor, lalu setiap partisi pesanan mencocokkan di tempat. Cara ini disebut <b>broadcast join</b>.</p>`,
        { lang: "file", filename: "per_pulau.py", code: `from pyspark.sql import functions as sf

# pelanggan_kota: customer_id dan island, hasil gabungan pelanggan dengan kota
per_pulau = (orders
             .join(sf.broadcast(pelanggan_kota), "customer_id", "inner")
             .groupBy("island")
             .agg(sf.count("order_id").alias("jumlah")))`, note: "Contoh untuk dibaca. Argumen kedua <code>join</code> adalah nama kolom kunci di kedua tabel, argumen ketiga jenisnya (bawaan <code>inner</code>; ada juga <code>left</code>, <code>right</code>, <code>full</code>, <code>semi</code> untuk baris kiri yang punya pasangan, dan <code>anti</code> untuk baris kiri yang tidak punya)." },
        { sql: "select ci.island, count(*) as jumlah\nfrom app.orders o\njoin app.customers c on c.customer_id = o.customer_id\njoin app.cities ci on ci.city_id = c.city_id\nwhere o.order_id between 100001 and 100008\ngroup by ci.island\norder by jumlah desc, ci.island;",
          note: "Padanan SQL yang bisa dijalankan. Jawa 4 pesanan, Bali 2, Sumatera 2." },
        `<p>Spark memilih broadcast sendiri kalau sebuah tabel di bawah <code>spark.sql.autoBroadcastJoinThreshold</code>, bawaannya 10 MB. <code>sf.broadcast(...)</code> adalah cara memberi tahu bahwa tabel ini kecil. Permintaan itu tidak selalu dituruti, karena tidak semua jenis join mendukungnya. <code>groupBy</code> sesudahnya tetap butuh shuffle.</p>
<blockquote class="tiket" lang="en"><b>Practice question, DP-700 style</b><p>A notebook joins a 3 TB sales table with a 2 MB product table and runs slowly. You need to minimize data movement. What should you do?</p></blockquote>
<p>Kata penentunya <i>minimize data movement</i>: kurangi data yang dikirim antarmesin. Angka 2 MB memberi jalannya, yaitu broadcast tabel produk. Menambah jumlah partisi tidak mengurangi data yang dikirim.</p>`,
      ],
      cek: {
        q: "Kamu join dua tabel yang masing-masing ratusan gigabyte, dan rekanmu menyarankan <code>sf.broadcast</code> pada salah satunya. Apa yang keliru?",
        opsi: [
          { t: "Broadcast hanya berlaku untuk tabel di format CSV", kenapa: "Format berkas tidak menentukan. Yang menentukan adalah ukuran tabel yang akan disalin." },
          { t: "Tabel ratusan gigabyte itu harus disalin utuh ke setiap executor", benar: true, kenapa: "Broadcast menguntungkan karena yang disalin kecil. Tabel raksasa yang digandakan malah menambah kiriman dan membebani memori." },
          { t: "Broadcast membuat hasil join hanya berisi baris dari satu partisi", kenapa: "Hasilnya tetap lengkap. Masalahnya ongkos menyalin, bukan kebenaran hasil." },
        ],
      },
      latihan: ["cloud-03-11", "cloud-03-13"],
    },
    {
      title: "Analis bilang: aku hanya bisa SQL",
      isi: [
        `<p>Analis di timmu ingin memeriksa hitungan per channel, dan ia tidak menulis Python. Tidak masalah. DataFrame bisa diberi nama, lalu ditanya dengan SQL:</p>`,
        { lang: "file", filename: "spark_sql.py", code: `orders.createOrReplaceTempView("orders")

hasil = spark.sql("""
    SELECT channel, count(*) AS jumlah
    FROM orders
    WHERE status = 'completed'
    GROUP BY channel
    ORDER BY channel
""")
hasil.show()`, note: "Contoh untuk dibaca, melanjutkan <code>per_channel.py</code>. Tiga tanda kutip membuat teks Python boleh ditulis di beberapa baris." },
        { sql: "select channel, count(*) as jumlah\nfrom app.orders\nwhere order_id between 100001 and 100008 and status = 'completed'\ngroup by channel\norder by channel;",
          note: "Padanan PostgreSQL untuk delapan pesanan kita: android 2, ios 2, web 3. Bedanya hanya nama tabel dan syarat nomor pesanan." },
        `<p>Nama sementara itu disebut <b>temp view</b>. <code>spark.sql(...)</code> mengembalikan DataFrame baru, dan mesin yang mengerjakannya sama dengan mesin DataFrame, jadi kamu boleh berpindah gaya kapan saja. Temp view hanya berlaku di satu sesi Spark dan hilang saat sesi berakhir. Ia tidak menyimpan data ke berkas atau tabel.</p>
<p>Di Spark tidak ada skema <code>app.</code>, karena nama tabelnya adalah nama yang kamu buat sendiri. Query sederhana ditulis sama seperti di PostgreSQL. Untuk fungsi lain, periksa namanya di dokumentasi Spark SQL.</p>
<p>Ini peta tiga gaya yang sudah kamu temui:</p>
<div class="tw"><table class="t"><tr><th>SQL</th><th>pandas</th><th>PySpark</th></tr>
<tr><td><code>SELECT a, b</code></td><td><code>df[["a", "b"]]</code></td><td><code>df.select("a", "b")</code></td></tr>
<tr><td><code>WHERE qty &gt;= 3</code></td><td><code>df[df["qty"] &gt;= 3]</code></td><td><code>df.filter(df["qty"] &gt;= 3)</code></td></tr>
<tr><td><code>qty * unit_price AS total</code></td><td><code>df["total"] = df["qty"] * df["unit_price"]</code></td><td><code>df.withColumn("total", df["qty"] * df["unit_price"])</code></td></tr>
<tr><td><code>GROUP BY a</code></td><td><code>.groupby("a").agg(n=("b", "count"))</code></td><td><code>.groupBy("a").agg(sf.count("b").alias("n"))</code></td></tr>
<tr><td><code>JOIN ... USING (k)</code></td><td><code>.merge(kanan, on="k")</code></td><td><code>.join(kanan, "k")</code></td></tr>
<tr><td><code>ORDER BY a DESC</code></td><td><code>.sort_values("a", ascending=False)</code></td><td><code>.sort("a", ascending=False)</code></td></tr>
<tr><td><code>LIMIT 5</code></td><td><code>.head(5)</code></td><td><code>.show(5)</code></td></tr>
<tr><td><code>COUNT(*)</code></td><td><code>len(df)</code></td><td><code>df.count()</code></td></tr></table></div>`,
      ],
      cek: {
        q: "Kemarin kamu membuat temp view <code>orders</code> di notebook. Hari ini, di sesi baru, <code>spark.sql(\"SELECT * FROM orders\")</code> tidak menemukannya. Kenapa?",
        opsi: [
          { t: "Temp view hanya hidup selama sesi tempat ia dibuat", benar: true, kenapa: "Ia cuma nama untuk sebuah DataFrame. Kalau harus bertahan, datanya ditulis sebagai tabel." },
          { t: "Temp view harus di-shuffle dulu sebelum bisa dibaca lagi", kenapa: "Shuffle memindahkan data saat sebuah perhitungan berjalan. Ia tidak berhubungan dengan umur sebuah nama." },
          { t: "Berkas sumbernya ikut terhapus saat sesi ditutup", kenapa: "Sumber datanya tidak disentuh. Yang hilang hanya nama sementaranya." },
        ],
      },
      latihan: ["cloud-03-10"],
    },
    {
      title: "Ke mana hasilnya disimpan, dan di mana menjalankannya?",
      isi: [
        `<p>Hitungan per channel sudah benar, tetapi masih ada di memori dan akan hilang begitu program selesai. Rekanmu mengambil jalan pintas <code>hasil.collect()</code>, yang membawa <b>semua</b> baris dari executor ke driver sebagai data Python biasa. Untuk tiga baris aman. Untuk tabel raksasa, driver bisa kehabisan memori, begitu juga <code>toPandas()</code>. Untuk mengintip, pakai <code>show(n)</code> atau <code>take(n)</code>. Untuk menyimpan, tulis:</p>`,
        { lang: "file", filename: "tulis.py", code: `hasil.write.mode("overwrite").parquet("hasil/per_channel")

orders.write.mode("overwrite").partitionBy("channel").parquet("hasil/orders_per_channel")`, note: "Contoh untuk dibaca. Perintah kedua membuat satu subfolder per channel, yaitu <code>channel=android</code>, <code>channel=ios</code>, dan <code>channel=web</code>. Spark mengenali kolom itu lagi dari nama foldernya. Jangan lakukan ini untuk kolom yang nilainya sangat banyak, seperti <code>order_id</code>." },
        `<p><code>mode</code> menentukan apa yang terjadi kalau tujuannya sudah berisi data: <code>errorifexists</code> (bawaan) gagal, <code>append</code> menambah, <code>ignore</code> tidak menulis apa pun, dan <code>overwrite</code> mengganti, dengan menghapus data lama lebih dulu. Bentuk panjang perintahnya <code>df.write.mode("overwrite").format("parquet").save(path)</code>. Mode ini tidak memakai penguncian dan tidak <i>atomic</i> (tidak dijamin utuh atau batal seluruhnya), jadi <code>overwrite</code> yang gagal di tengah bisa meninggalkanmu tanpa data lama.</p>
<h3>Di Fabric</h3>
<p>Di Microsoft Fabric, Spark dipakai lewat <b>notebook</b>: halaman berisi sel kode yang dijalankan satu per satu, dalam PySpark, Scala, Spark SQL, atau SparkR. Variabel <code>spark</code> sudah tersedia, dan <i>starter pool</i> (mesin siap pakai) biasanya membuka sesi dalam 5–10 detik. Satu node menjalankan driver, setiap node lain satu executor, dan indikator di bawah sel menampilkan job, stage, serta jumlah task. Workspace baru memakai Fabric Runtime 2.0 (Spark 4.1 dan Delta Lake 4.2). Jalur seperti <code>Files/...</code> dibaca dari <i>default lakehouse</i>, lakehouse yang disematkan di notebook.</p>`,
        { lang: "file", filename: "notebook Fabric, sel 1 (PySpark)", code: `orders = spark.read.csv("Files/tokokita/orders.csv", header=True, inferSchema=True)
selesai = orders.filter(orders["status"] == "completed")
selesai.write.mode("overwrite").format("delta").saveAsTable("orders_selesai")`, note: "Contoh untuk dibaca. Hasilnya tabel Delta (berkas Parquet ditambah catatan transaksi <code>_delta_log</code>) di bagian Tables lakehouse, yang tetap ada sesudah sesi berakhir. <code>mode(\"append\")</code> menambah ke tabel yang sudah ada." },
        { lang: "file", filename: "notebook Fabric, sel 2 (Spark SQL)", code: `%%sql
SELECT channel, count(*) AS jumlah
FROM orders_selesai
GROUP BY channel
ORDER BY channel`, note: "Contoh untuk dibaca. <code>%%sql</code> mengubah bahasa sel menjadi Spark SQL." },
        `<h3>Di laptopmu (opsional, butuh Docker)</h3>
<p>Kalau Docker tidak terpasang, cukup baca. Ada dua jalan. <code>py -m pip install pyspark</code> butuh Python 3.11 atau lebih baru serta Java 17 atau lebih baru dengan variabel lingkungan <code>JAVA_HOME</code>. Jalan yang lebih mudah adalah image resmi <code>spark</code>: tag <code>4.3.0-python3</code> sudah berisi Spark, Java 21, dan Python. Programnya dijalankan dengan <code>spark-submit</code>, perintah bawaan Spark untuk menjalankan sebuah berkas program, dari folder <code>/opt/spark/bin</code>, dengan <code>--master local[*]</code> untuk mode lokal di dalam container.</p>
<p>Skrip <code>spark_tokokita.py</code> di bawah memakai sepuluh pesanan: delapan pesanan kita ditambah 100009 dan 100010, dengan kolom ongkir.</p>`,
        { lang: "file", filename: "spark_tokokita.py", code: SKRIP, note: "Simpan di folder baru <code>latihan-spark</code>. Ini isi berkas, bukan perintah PowerShell." },
        { lang: "file", filename: "Dockerfile", code: DOCKERFILE, note: "Simpan di folder yang sama, tanpa ekstensi." },
        { lang: "shell", code: "cd latihan-spark\ndocker build -t spark-tokokita:1.0 .\ndocker run --rm spark-tokokita:1.0", note: "Pertama kali, Docker mengunduh image-nya. Di antara baris log, cari tabel pesanan completed: android 2 / 27000, ios 4 / 33000, web 3 / 45000." },
      ],
      cek: {
        q: "Pipeline harian menulis seluruh tabel ringkasan dengan <code>mode(\"overwrite\")</code> ke folder Parquet. Suatu malam prosesnya mati di tengah. Apa risikonya?",
        opsi: [
          { t: "Tidak ada, data kemarin pasti masih utuh", kenapa: "Itu berlaku kalau penulisannya atomic. Mode simpan Spark untuk berkas tidak menjanjikannya." },
          { t: "Data kemarin bisa sudah terhapus, sementara data baru belum lengkap", benar: true, kenapa: "Overwrite menghapus data lama sebelum menulis yang baru, dan tidak ada jaminan utuh atau batal." },
          { t: "Spark otomatis menambahkan data baru di samping data lama", kenapa: "Itu perilaku <code>append</code>. Overwrite memang berniat membuang yang lama." },
        ],
      },
      latihan: ["cloud-03-06", "cloud-03-15"],
    },
    {
      title: "\"Dulu kami pakai Hadoop.\" Apa hubungannya?",
      isi: [
        `<p>Di rapat, data engineer senior bilang tim lamanya memakai Hadoop, dan rekan lain menyebut Hive. Kata-kata itu masih muncul di lowongan kerja. Ini peta singkatnya.</p>
<p><b>Hadoop</b> adalah proyek untuk menyimpan dan mengolah data besar di banyak mesin. Tiga bagiannya yang penting:</p>
<div class="tw"><table class="t"><tr><th>Bagian</th><th>Tugasnya</th></tr>
<tr><td><b>HDFS</b> (<i>Hadoop Distributed File System</i>)</td><td>Sistem berkas yang dipecah ke banyak mesin. Berkas dibagi menjadi blok (lazimnya 128 MB), dan setiap blok disalin ke beberapa mesin. Satu <i>NameNode</i> mencatat daftar berkas, banyak <i>DataNode</i> menyimpan isinya</td></tr>
<tr><td><b>YARN</b></td><td>Pembagi jatah mesin dan penjadwal tugas di cluster</td></tr>
<tr><td><b>MapReduce</b></td><td>Cara mengolah paralel di atas YARN</td></tr></table></div>
<p>MapReduce punya dua tahap utama yang kamu buat sendiri. <i>Map</i> mengolah potongan data secara bersamaan dan menghasilkan pasangan kunci dan nilai. <i>Reduce</i> menerima pasangan yang sudah dikumpulkan per kunci (lewat tahap <i>shuffle</i> dan <i>sort</i>) lalu meringkasnya. Masukan dan keluaran disimpan di sistem berkas. Itu bentuk yang sama dengan "hitung di tempat, tukar, jumlahkan" di bab ini.</p>
<p><b>Hive</b> adalah gudang data di atas Hadoop: kamu menulis query mirip SQL, dan <i>Hive Metastore</i> menyimpan daftar tabel serta partisinya. Folder <code>bulan=2024-09/</code> di bab konsep cloud memakai gaya ini.</p>
<p>Spark bukan bagian dari Hadoop, tetapi cocok dengannya. Spark bisa membaca HDFS dan tabel Hive, dan bisa berjalan di YARN. Ia juga bisa jalan tanpa Hadoop sama sekali, asal cluster punya tempat berkas bersama. Data sementara bisa disimpan di memori, dan tumpah ke disk kalau tidak muat. Di platform cloud sekarang, tempat berkas bersama itu biasanya penyimpanan objek.</p>`,
      ],
      cek: {
        q: "Lowongan kerja menyebut \"migrasi dari HDFS ke penyimpanan objek\". Apa yang dipindahkan?",
        opsi: [
          { t: "Tempat berkas datanya disimpan", benar: true, kenapa: "HDFS adalah sistem berkas. Mesin pengolahnya, misalnya Spark, bisa tetap dipakai." },
          { t: "Penjadwal tugas di cluster", kenapa: "Penjadwal dan pembagi jatah mesin adalah urusan YARN, bukan HDFS." },
          { t: "Bahasa query yang dipakai analis", kenapa: "Query mirip SQL adalah urusan Hive, bukan tempat berkas." },
        ],
      },
      latihan: ["cloud-03-19"],
    },
  ],
  perintah: [
    { kelompok: "PySpark: mulai dan membaca", bentuk: "spark = SparkSession.builder.appName(nama).getOrCreate()", arti: "Pintu masuk PySpark. Di notebook Fabric variabel spark sudah ada.", lain: true },
    { bentuk: "spark.read.csv(path, header=True, inferSchema=True)", arti: "Membaca CSV. inferSchema membaca data sekali lagi; kedua opsi bawaannya False.", lain: true },
    { bentuk: "spark.read.parquet(path)", arti: "Membaca Parquet. Tipe kolom sudah tersimpan di berkas.", lain: true },
    { kelompok: "PySpark: transformasi", bentuk: "df.select(\"a\", \"b\")", arti: "Memilih kolom. Hasilnya DataFrame baru.", lain: true },
    { bentuk: "df.filter(df[\"qty\"] >= 3)", arti: "Menyaring baris. Hasil harus ditampung di variabel.", lain: true },
    { bentuk: "df.withColumn(\"nama\", ekspresi)", arti: "Menambah atau mengganti kolom. Jangan dipanggil berulang dalam perulangan.", lain: true },
    { bentuk: "df.groupBy(\"kolom\").agg(sf.count(\"b\").alias(\"n\"), sf.sum(\"c\").alias(\"s\"))", arti: "Kelompokkan lalu hitung. alias sama dengan AS. Memicu shuffle.", lain: true },
    { bentuk: "kiri.join(kanan, \"kunci\", \"left\")", arti: "Gabung. Jenis: inner (bawaan), left, right, full, semi, anti.", lain: true },
    { bentuk: "sf.broadcast(df)", arti: "Menandai tabel kecil supaya disalin ke tiap executor. Jangan untuk tabel besar.", lain: true },
    { bentuk: "df.sort(\"kolom\", ascending=False)", arti: "Urutkan; tanpa ascending=False urutannya naik.", lain: true },
    { kelompok: "PySpark: aksi dan pemeriksaan", bentuk: "df.show(n)", arti: "Aksi: menampilkan n baris (bawaan 20).", lain: true },
    { bentuk: "df.take(n)", arti: "Aksi: mengambil n baris ke driver.", lain: true },
    { bentuk: "df.count()", arti: "Aksi: jumlah baris.", lain: true },
    { bentuk: "df.collect()", arti: "Aksi: semua baris ke driver. Bisa membuat driver kehabisan memori, begitu juga toPandas().", lain: true },
    { bentuk: "df.explain(mode=\"formatted\")", arti: "Mencetak rencana tanpa menjalankan. Exchange berarti shuffle.", lain: true },
    { kelompok: "PySpark: SQL dan menulis", bentuk: "df.createOrReplaceTempView(\"orders\")", arti: "Memberi nama sementara untuk SQL; hilang saat sesi berakhir.", lain: true },
    { bentuk: "spark.sql(\"SELECT ...\")", arti: "Menjalankan SQL dan mengembalikan DataFrame.", lain: true },
    { bentuk: "df.write.mode(\"overwrite\").parquet(path)", arti: "mode: errorifexists (bawaan), overwrite, append, ignore. Overwrite tidak atomic.", lain: true },
    { bentuk: "df.write.mode(\"overwrite\").partitionBy(\"kolom\").parquet(path)", arti: "Subfolder per nilai kolom, misalnya channel=web/. Jangan untuk kolom bernilai sangat banyak.", lain: true },
    { bentuk: "df.write.mode(\"overwrite\").format(\"delta\").saveAsTable(\"nama_tabel\")", arti: "Tabel Delta di lakehouse; append menambah.", lain: true },
    { kelompok: "Menjalankan", bentuk: "spark-submit --master local[*] program.py", arti: "Menjalankan berkas program Spark dalam mode lokal.", lain: true },
    { kelompok: "Padanan SQL, pandas, PySpark", bentuk: "SELECT a, b  →  df[[\"a\", \"b\"]]  →  df.select(\"a\", \"b\")", arti: "Peta SQL, pandas, PySpark untuk memilih kolom.", lain: true },
    { bentuk: "GROUP BY a  →  .groupby(\"a\").agg(n=(\"b\", \"count\"))  →  .groupBy(\"a\").agg(sf.count(\"b\").alias(\"n\"))", arti: "Perhatikan groupby (pandas) dan groupBy (PySpark).", lain: true },
    { bentuk: "JOIN ... USING (k)  →  .merge(kanan, on=\"k\", how=\"inner\")  →  .join(kanan, \"k\", \"inner\")", arti: "Kunci yang sama harus ada di kedua sisi.", lain: true },
  ],
  tsql: [],
  summary: [
    "Spark mengolah data yang terlalu besar untuk satu mesin dengan membaginya menjadi partisi yang diolah bersamaan oleh banyak executor.",
    "Driver menjalankan program dan menyusun rencana; executor menjalankan task; satu task mengolah satu partisi.",
    "groupBy dan join memicu shuffle: data dipindah antarpartisi dan antarmesin, mahal karena disk, serialisasi, dan jaringan. Saring dan pilih kolom lebih dulu; tabel kecil di-broadcast.",
    "Transformasi (select, filter, withColumn, groupBy, join) hanya dicatat; aksi (show, count, collect, write) memicu perhitungan. Itulah lazy evaluation.",
    "Jangan collect() atau toPandas() data besar; driver bisa kehabisan memori. Pakai show(n), take(n), atau tulis hasilnya.",
    "Narrow (filter, select) tidak menukar data; wide (groupBy, join, repartition) memicu shuffle, terlihat sebagai Exchange di explain().",
    "Hadoop = HDFS, YARN, MapReduce; Hive menambah query mirip SQL dan metastore. Spark bisa membaca semuanya, atau jalan tanpa Hadoop.",
    "createOrReplaceTempView + spark.sql menjalankan SQL atas DataFrame; view hilang saat sesi berakhir.",
    "Di notebook Fabric, variabel <code>spark</code> sudah tersedia, dan <code>saveAsTable(...)</code> dengan format delta membuat tabel Delta di lakehouse.",
  ],
  drills,
};
