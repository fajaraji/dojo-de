// Soal bab fabric-03, gaya ujian DP-700. Soalnya buatan sendiri, bukan soal ujian asli. Id dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
  {
    id: "fabric-03-01", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>A lakehouse table named orders contains five rows. Three of the rows have the value paid in the status column.</p>
<p>You run the following code in a notebook.</p>
<pre class="py"><code>orders = spark.read.table("orders")
paid = orders.filter(orders["status"] == "paid")
print(orders.count())</code></pre>
<p>Which value is printed?</p>`,
    gist: "Tabelnya lima baris, tiga sudah dibayar. Sesudah disaring ke nama paid, yang dihitung justru orders. Angka berapa yang keluar?",
    options: ["2", "3", "5", "8"], answer: 2,
    why: `<p>Petunjuknya di baris terakhir: yang dihitung “orders.count()”, bukan <code>paid.count()</code>.</p>
<p><b>Jawabannya: 5.</b> <code>filter</code> tidak mengubah DataFrame asalnya. Ia membuat DataFrame baru berisi tiga baris dan menamainya <code>paid</code>. <code>orders</code> tetap berisi kelima pesanan.</p>
<ul>
<li><b>3</b>: itu isi <code>paid</code>. Angka ini keluar kalau baris terakhirnya <code>print(paid.count())</code>.</li>
<li><b>2</b>: sisa pesanan yang belum dibayar. Ini tebakan orang yang mengira <code>filter</code> memindahkan baris keluar dari <code>orders</code>.</li>
<li><b>8</b>: lima ditambah tiga. Tidak ada perintah yang menggabungkan dua DataFrame itu.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.filter.html">halaman 1</a>, <a href="https://spark.apache.org/docs/latest/api/python/getting_started/quickstart_df.html">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Membaca satu baris kode PySpark, dan apa itu DataFrame</b>.`,
  },
  {
    id: "fabric-03-02", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>You have a DataFrame named orders that contains the columns order_id, customer_id, order_date, status, and total_amount. You have already run <code>from pyspark.sql import functions as F</code>.</p>
<p>You need to return only the order_id and total_amount columns of the paid orders. The order that has the highest total_amount must be listed first.</p>
<p>Which code should you use?</p>`,
    gist: "Cuma dua kolom, cuma yang dibayar, dan yang paling mahal di atas. Empat kodenya mirip, bedanya di detail kecil.",
    options: [`<code>orders.filter(F.col("status") == "paid").select("order_id", "total_amount").orderBy("total_amount")</code>`, `<code>orders.filter(F.col("status") == "paid").select("order_id", "total_amount").orderBy(F.col("total_amount").desc())</code>`, `<code>orders.filter("status" == "paid").select("order_id", "total_amount").orderBy(F.col("total_amount").desc())</code>`, `<code>orders.filter(F.col("status") = "paid").select("order_id", "total_amount").orderBy(F.col("total_amount").desc())</code>`], answer: 1,
    why: `<p>Petunjuknya: “highest total_amount must be listed first”. Itu urutan menurun, jadi harus ada <code>desc()</code>. Sesudah itu tinggal periksa apakah syarat <code>filter</code>-nya sah.</p>
<p><b>Jawabannya: kode dengan <code>F.col("status") == "paid"</code> dan <code>desc()</code>.</b> Kolomnya ditunjuk dengan benar, pembandingnya dua sama dengan, dan urutannya dari yang terbesar.</p>
<ul>
<li><b><code>orderBy("total_amount")</code> tanpa desc</b>: saringannya benar, tapi urutannya dari yang terkecil.</li>
<li><b><code>filter("status" == "paid")</code></b>: ini membandingkan dua tulisan, bukan isi kolom. Hasilnya satu nilai False, dan <code>filter</code> menolaknya.</li>
<li><b><code>F.col("status") = "paid"</code></b>: satu sama dengan berarti menyimpan. Python menolak baris ini sebelum dijalankan.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/getting_started/quickstart_df.html">halaman 1</a>, <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.filter.html">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Perintah berantai, import functions, display, dan show</b>.`,
  },
  {
    id: "fabric-03-03", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>Every night, a notebook reads new CSV files from a folder in the Files section of a lakehouse. The files have a header row.</p>
<p>The data types of the columns must be the same every night, even if a file contains an unexpected value. Spark must NOT read the files an additional time to determine the data types.</p>
<p>What should you do?</p>`,
    gist: "Berkas CSV dibaca tiap malam. Tipe kolomnya harus selalu sama, dan Spark tidak boleh membaca dua kali cuma untuk menebak tipe.",
    options: ["Set the inferSchema option to true, and run printSchema to check the result.", "Define the schema in the code, and pass it to the schema method.", "Set the header option to true, and let Spark name the columns from the first row.", "Set the mode option to FAILFAST, and run the notebook again when it stops."], answer: 1,
    why: `<p>Petunjuknya ada dua: “must be the same every night” dan “must NOT read the files an additional time”. Dua-duanya menolak cara menebak.</p>
<p><b>Jawabannya: tulis schema-nya di kode, lalu berikan ke method schema.</b> Tipenya tidak lagi tergantung isi berkas hari itu, dan tidak ada pembacaan ekstra.</p>
<ul>
<li><b>inferSchema</b>: Spark membaca data satu kali ekstra untuk menebak. Tebakannya juga bisa berubah kalau besok ada satu nilai yang aneh. <code>printSchema</code> cuma menampilkan hasil tebakannya.</li>
<li><b>header</b>: mengurus nama kolom saja. Tipe datanya tidak ikut diatur.</li>
<li><b>FAILFAST</b>: menghentikan pembacaan saat ada baris rusak. Ia tidak menentukan tipe kolom.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/sql-data-sources-csv.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Membaca CSV: header, inferSchema, schema eksplisit, printSchema</b>.`,
  },
  {
    id: "fabric-03-04", kind: "yesno", butir: ["2.9"], domain: 2,
    prompt: `<p>The Files/orders folder contains three CSV files. The first line of each file contains the column names. You run the following code.</p>
<pre class="py"><code>df = (spark.read.format("csv")
      .schema("order_id BIGINT, total_amount BIGINT")
      .load("Files/orders/"))</code></pre>
<p>You do not set any other options.</p>
<p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Schema-nya sudah ditulis, tapi tidak ada setelan lain. Apa yang terjadi dengan baris judul, nilai yang rusak, dan tiga berkas di folder itu?",
    statements: ["Spark treats the first line of each file as a data row.", "If total_amount contains a value that is not a number, the read operation stops with an error.", "Spark reads all three files into the same DataFrame."], answer: [true,false,true],
    why: `<p>Petunjuknya: “You do not set any other options”. Jadi yang diuji nilai bawaannya.</p>
<ul>
<li><b>Baris pertama dianggap data: Ya.</b> Bawaan <code>header</code> adalah false. Menulis schema tidak mengubah itu, jadi baris judul tetap ikut terbaca sebagai baris data.</li>
<li><b>Nilai yang bukan angka menghentikan pembacaan: Tidak.</b> Mode bawaannya PERMISSIVE. Nilai yang tidak cocok dikosongkan, dan barisnya tetap masuk. Yang berhenti dengan error itu mode FAILFAST.</li>
<li><b>Tiga berkas masuk ke satu DataFrame: Ya.</b> Kalau alamatnya folder, Spark membaca semua berkas di dalamnya.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/sql-data-sources-csv.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-03/3">Berkas kurir terbaca, tapi judulnya ikut jadi data</a>.`,
  },
  {
    id: "fabric-03-05", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>A lakehouse contains a file named products.json. The file is a standard JSON document in which each product object is written across several lines.</p>
<p>The following code returns a column named _corrupt_record instead of the product columns.</p>
<pre class="py"><code>df = spark.read.json("Files/products/products.json")</code></pre>
<p>You need to read the products correctly.</p>
<p>Which code should you use?</p>`,
    gist: "Satu produk ditulis melintasi beberapa baris, dan Spark mengira berkasnya rusak. Setelan mana yang memberi tahu Spark?",
    options: [`<code>spark.read.option("header", "true").json("Files/products/products.json")</code>`, `<code>spark.read.option("mergeSchema", "true").json("Files/products/products.json")</code>`, `<code>spark.read.option("multiLine", "true").json("Files/products/products.json")</code>`, `<code>spark.read.option("inferSchema", "true").json("Files/products/products.json")</code>`], answer: 2,
    why: `<p>Petunjuknya: “each product object is written across several lines”. Bawaan Spark menganggap setiap baris berisi satu catatan utuh.</p>
<p><b>Jawabannya: <code>multiLine</code> bernilai true.</b> Setelan ini memberi tahu Spark bahwa satu catatan boleh melintasi beberapa baris.</p>
<ul>
<li><b><code>header</code></b>: setelan CSV untuk baris judul. JSON menulis nama kolomnya di setiap catatan.</li>
<li><b><code>mergeSchema</code></b>: untuk menggabungkan kolom dari berkas yang susunannya berbeda. Masalah di sini bukan beda kolom.</li>
<li><b><code>inferSchema</code></b>: setelan CSV untuk menebak tipe. Untuk JSON, tipenya sudah ditebak otomatis, dan itu tidak menolong kalau barisnya salah dipotong.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/sql-data-sources-json.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Membaca JSON, Parquet, dan tabel lakehouse</b>.`,
  },
  {
    id: "fabric-03-06", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>You have a DataFrame named df that contains a column named status.</p>
<p>You need to return the rows in which status is paid or pending.</p>
<p>Which code should you use?</p>`,
    gist: "Ambil baris yang statusnya paid atau pending. Yang diuji cara menyambung dua syarat.",
    options: [`<code>df.filter(df["status"] == "paid" | df["status"] == "pending")</code>`, `<code>df.filter((df["status"] == "paid") &amp; (df["status"] == "pending"))</code>`, `<code>df.filter((df["status"] == "paid") or (df["status"] == "pending"))</code>`, `<code>df.filter((df["status"] == "paid") | (df["status"] == "pending"))</code>`], answer: 3,
    why: `<p>Petunjuknya kata “or”. Di PySpark, “atau” untuk kolom ditulis <code>|</code>, dan tiap syarat dibungkus kurung sendiri.</p>
<p><b>Jawabannya: dua syarat dalam kurung, disambung dengan <code>|</code>.</b></p>
<ul>
<li><b>Tanda <code>|</code> tanpa kurung</b>: Python mengerjakan <code>|</code> lebih dulu daripada <code>==</code>. Yang digabung jadi <code>"paid" | df["status"]</code>, dan barisnya gagal.</li>
<li><b>Tanda <code>&amp;</code></b>: artinya “dan”. Tidak ada satu baris pun yang statusnya paid dan pending sekaligus, jadi hasilnya kosong.</li>
<li><b>Kata <code>or</code></b>: itu untuk nilai benar atau salah tunggal di Python, bukan untuk kolom. Spark menolaknya.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.filter.html">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/training/modules/use-apache-spark-work-files-lakehouse/4-dataframe">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>select, filter, where, dan beberapa syarat sekaligus</b>.`,
  },
  {
    id: "fabric-03-07", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>A DataFrame named orders contains the following rows.</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>status</th><th>total_amount</th></tr></thead><tbody>
<tr><td>1001</td><td>paid</td><td>170000</td></tr>
<tr><td>1002</td><td>paid</td><td>30000</td></tr>
<tr><td>1003</td><td>cancelled</td><td>45000</td></tr>
<tr><td>1004</td><td>paid</td><td>255000</td></tr>
<tr><td>1005</td><td>pending</td><td>85000</td></tr>
</tbody></table></div>
<p>You run the following code.</p>
<pre class="py"><code>orders.filter(
    (F.col("status") == "paid") |
    (F.col("status") == "cancelled") &amp; (F.col("total_amount") &gt; 100000))</code></pre>
<p>Which orders does the code return?</p>`,
    gist: "Ada “atau” dan “dan” dalam satu saringan tanpa kurung luar. Pesanan mana yang lolos?",
    options: ["1001 and 1004", "1001, 1002, and 1004", "1001, 1003, and 1004", "1001, 1002, 1003, and 1004"], answer: 1,
    why: `<p>Petunjuknya: tidak ada kurung yang membungkus dua syarat status. Python mengerjakan <code>&amp;</code> lebih dulu daripada <code>|</code>. Jadi susunannya dibaca: paid, <b>atau</b> (cancelled <b>dan</b> di atas 100.000).</p>
<p><b>Jawabannya: 1001, 1002, dan 1004.</b> Ketiganya lolos karena sudah dibayar, berapa pun nilainya. Pesanan 1003 batal dan nilainya cuma 45.000, jadi gagal.</p>
<ul>
<li><b>1001 dan 1004</b>: hasilnya kalau dua syarat status dibungkus kurung dulu, lalu disambung dengan syarat 100.000. Pesanan 1002 jadi ikut disaring.</li>
<li><b>1001, 1003, dan 1004</b>: tidak cocok dengan susunan mana pun. Pesanan 1003 butuh nilai di atas 100.000.</li>
<li><b>1001, 1002, 1003, dan 1004</b>: hasilnya kalau syarat 100.000 tidak ada.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://docs.python.org/3/reference/expressions.html">halaman 1</a>, <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.filter.html">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-03/5">Dua syarat sekaligus, dan kurung yang tidak boleh lupa</a>.`,
  },
  {
    id: "fabric-03-08", kind: "match", butir: ["2.9"], domain: 2,
    prompt: `<p>You have a DataFrame named df that contains the text columns tgl, total, and notes.</p>
<p>You need to rename tgl to order_date, convert total to a whole number, and remove notes from the result.</p>
<p>How should you complete the code? To answer, select the appropriate option for each placeholder. Each choice may be used once, more than once, or not at all.</p>
<pre class="py"><code>clean = (df
    .[1]("tgl", "order_date")
    .[2]("total", F.col("total").cast("bigint"))
    .[3]("notes"))</code></pre>`,
    gist: "Tiga pekerjaan kolom: ganti nama, ganti tipe, buang. Perintah mana untuk masing-masing?",
    rows: ["[1]", "[2]", "[3]"], choices: ["drop", "select", "selectExpr", "withColumn", "withColumnRenamed"], answer: [4,3,0],
    why: `<p>Petunjuknya ada di isi kurung tiap baris: apa saja yang diberikan ke perintahnya?</p>
<ul>
<li><b>[1] withColumnRenamed</b>: menerima dua nama, yang lama lalu yang baru.</li>
<li><b>[2] withColumn</b>: menerima nama kolom dan isinya. Karena <code>total</code> sudah ada, isinya diganti dengan versi bertipe angka.</li>
<li><b>[3] drop</b>: menerima nama kolom yang mau dibuang.</li>
</ul>
<p><b>select</b> di tempat ketiga malah menyisakan <code>notes</code> saja dan membuang yang lain. <b>selectExpr</b> menerima potongan SQL dalam bentuk teks, jadi tidak cocok dengan isi kurung mana pun di sini.</p>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/dataframe.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>withColumn, cast, withColumnRenamed, drop, lit, dan selectExpr</b>.`,
  },
  {
    id: "fabric-03-09", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>A notebook uses Fabric Runtime 2.0 with the default Spark settings. A DataFrame named df has a text column named total. One of the rows contains the value free.</p>
<p>You run the following code.</p>
<pre class="py"><code>df2 = df.withColumn("total", F.col("total").cast("bigint"))
df2.show()</code></pre>
<p>What happens to the row that contains the value free?</p>`,
    gist: "Tulisan “free” dipaksa jadi angka, di Fabric dengan setelan bawaan. Apa jadinya baris itu?",
    options: ["The total column is null for that row, and the row stays in the result.", "The total column contains 0 for that row, and the row stays in the result.", "The query stops with an error, and none of the rows are displayed.", "The row is removed from the result, and the other rows are converted."], answer: 0,
    why: `<p>Petunjuknya: “Fabric Runtime 2.0 with the default Spark settings”. Di Fabric, <code>spark.sql.ansi.enabled</code> bawaannya false, dan itu yang menentukan nasib nilai yang tidak bisa diubah.</p>
<p><b>Jawabannya: kolomnya menjadi null, dan barisnya tetap ada.</b> Tidak ada peringatan, jadi periksa sendiri kolom yang mendadak kosong.</p>
<ul>
<li><b>Menjadi 0</b>: Spark tidak pernah mengarang angka. Nol cuma muncul kalau kamu mengisinya sendiri, misalnya dengan <code>fillna</code>.</li>
<li><b>Berhenti dengan error</b>: ini yang terjadi di Apache Spark 4 dengan setelan bawaannya sendiri, karena di sana ANSI menyala. Fabric mematikannya.</li>
<li><b>Barisnya dibuang</b>: <code>withColumn</code> cuma mengubah isi kolom. Jumlah baris tidak pernah berubah karenanya.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/runtime-2-0-migration-guide">halaman 1</a>, <a href="https://spark.apache.org/docs/latest/sql-ref-ansi-compliance.html">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-03/6">Diurutkan dari yang terbesar, kok 30000 di atas 255000?</a>.`,
  },
  {
    id: "fabric-03-10", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>You run the following code in a notebook. The shipment_schema variable contains a schema.</p>
<pre class="py"><code>a = spark.read.schema(shipment_schema).csv("Files/shipments/")
b = a.filter(F.col("status") == "DELIVERED")
c = b.select("order_id", "courier")
d = c.count()</code></pre>
<p>Which statement causes Spark to process the data in the files?</p>`,
    gist: "Empat baris kode. Baris mana yang benar-benar membuat Spark bekerja?",
    options: [`<code>a = spark.read.schema(shipment_schema).csv("Files/shipments/")</code>`, `<code>b = a.filter(F.col("status") == "DELIVERED")</code>`, `<code>c = b.select("order_id", "courier")</code>`, `<code>d = c.count()</code>`], answer: 3,
    why: `<p>Petunjuknya: cari baris yang hasilnya <b>bukan</b> DataFrame. Selama hasilnya masih DataFrame, Spark cuma menambah rencana.</p>
<p><b>Jawabannya: <code>d = c.count()</code>.</b> Yang diminta sebuah angka, jadi Spark harus membaca berkas, menyaring, mengambil kolom, lalu menghitung.</p>
<ul>
<li><b><code>spark.read</code> dengan schema</b>: karena tipenya sudah ditulis, Spark tidak perlu membuka isi berkas dulu. Ini baru rencana.</li>
<li><b><code>filter</code></b>: transformation, hasilnya DataFrame baru.</li>
<li><b><code>select</code></b>: transformation juga.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/getting_started/quickstart_df.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Lazy evaluation, transformation, dan action</b>.`,
  },
  {
    id: "fabric-03-11", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>A DataFrame named df contains 200 million rows. A user runs <code>df.collect()</code> to look at some of the rows. The Spark driver stops because its memory is full.</p>
<p>You need to view 20 rows without moving the whole DataFrame to the driver.</p>
<p>Which code should you use?</p>`,
    gist: "Cuma mau mengintip 20 baris dari 200 juta, tanpa memindahkan semuanya ke driver.",
    options: [`<code>df.toPandas().head(20)</code>`, `<code>df.collect()[0:20]</code>`, `<code>df.show(20)</code>`, `<code>df.orderBy("order_id").collect()</code>`], answer: 2,
    why: `<p>Petunjuknya: “without moving the whole DataFrame to the driver”. Jadi jumlah barisnya harus dibatasi <b>sebelum</b> dikirim ke driver, bukan sesudahnya.</p>
<p><b>Jawabannya: <code>df.show(20)</code>.</b> Yang dikirim ke driver cuma baris yang akan ditampilkan.</p>
<ul>
<li><b><code>toPandas().head(20)</code></b>: 20 barisnya diambil paling akhir. Sebelum itu, 200 juta baris sudah dipindahkan ke driver.</li>
<li><b><code>collect()[0:20]</code></b>: masalahnya sama. <code>collect()</code> membawa semuanya dulu, baru dipotong.</li>
<li><b><code>orderBy(...).collect()</code></b>: tidak dibatasi sama sekali, malah ditambah pekerjaan mengurutkan.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/getting_started/quickstart_df.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-03/7">Sel ini selesai sekejap, sel berikutnya dua menit</a>.`,
  },
  {
    id: "fabric-03-12", kind: "choice", butir: ["2.12"], domain: 2,
    prompt: `<p>A courier sent the same file twice. A DataFrame named shipments now contains some rows that are identical in all the columns.</p>
<p>The DataFrame also contains several rows for the same shipment_id that have different status values. These rows must be kept.</p>
<p>You need to remove only the repeated identical rows.</p>
<p>Which code should you use?</p>`,
    gist: "Buang yang kembar identik saja. Baris dengan nomor kiriman sama tapi status berbeda harus tetap ada.",
    options: [`<code>shipments.dropDuplicates(["shipment_id"])</code>`, `<code>shipments.distinct()</code>`, `<code>shipments.select("shipment_id").distinct()</code>`, `<code>shipments.dropna(how="all")</code>`], answer: 1,
    why: `<p>Petunjuknya: “identical in all the columns”, dan baris dengan status berbeda “must be kept”. Jadi pembandingnya harus semua kolom.</p>
<p><b>Jawabannya: <code>distinct()</code>.</b> Dua baris dianggap sama cuma kalau seluruh kolomnya sama.</p>
<ul>
<li><b><code>dropDuplicates(["shipment_id"])</code></b>: menyisakan satu baris per nomor kiriman, jadi riwayat statusnya ikut hilang.</li>
<li><b><code>select("shipment_id").distinct()</code></b>: hasilnya cuma daftar nomor kiriman. Kolom lainnya tidak ada lagi.</li>
<li><b><code>dropna(how="all")</code></b>: membuang baris yang semua kolomnya kosong. Tidak ada hubungannya dengan baris kembar.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/dataframe.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>orderBy, limit, distinct, dan dropDuplicates</b>.`,
  },
  {
    id: "fabric-03-13", kind: "choice", butir: ["2.12"], domain: 2,
    prompt: `<p>A DataFrame named customers contains a string column named city and a bigint column named points. For the customer C02, both columns are null.</p>
<p>You run <code>customers.fillna(0)</code>.</p>
<p>What does the result contain for C02?</p>`,
    gist: "Kota (teks) dan poin (angka) sama-sama kosong, lalu diisi dengan fillna(0). Mana yang terisi?",
    options: ["The value of city is 0, and the value of points is 0.", "The value of city is null, and the value of points is null.", "The value of city is null, and the value of points is 0.", "The row for C02 is removed, because two of its values are null."], answer: 2,
    why: `<p>Petunjuknya ada di tipe kolomnya: “a string column” dan “a bigint column”. <code>fillna</code> cuma mengisi kolom yang tipenya cocok dengan nilai penggantinya.</p>
<p><b>Jawabannya: city tetap null, points menjadi 0.</b> Angka 0 masuk ke kolom angka. Kolom teks dilewati tanpa peringatan.</p>
<ul>
<li><b>Dua-duanya 0</b>: ini tebakan yang paling umum. Untuk mengisi kota juga, tulis pasangannya: <code>fillna({"city": "Unknown", "points": 0})</code>.</li>
<li><b>Dua-duanya null</b>: berarti tidak ada yang terisi. Padahal points kolom angka, jadi cocok dengan 0.</li>
<li><b>Barisnya dibuang</b>: itu pekerjaan <code>dropna</code>. <code>fillna</code> tidak pernah mengurangi baris.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.fillna.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>NULL, isNull, dropna, dan fillna</b>.`,
  },
  {
    id: "fabric-03-14", kind: "match", butir: ["2.12"], domain: 2,
    prompt: `<p>You have a DataFrame named df that contains the columns customer_id, city, and points. All three columns can contain null values.</p>
<p>You need to select the code that meets each requirement.</p>
<p>Which code should you use for each requirement? To answer, select the appropriate option for each requirement. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Tiga kebutuhan soal nilai kosong: buang yang kosong semua, buang yang kuncinya kosong, dan isi poin dengan 0.",
    rows: ["Remove only the rows in which all three columns are null.", "Remove the rows in which customer_id is null. Null values in the other columns are allowed.", "Keep all the rows, and replace the null values in points with 0."], choices: [`<code>df.distinct()</code>`, `<code>df.dropna()</code>`, `<code>df.dropna(how="all")</code>`, `<code>df.dropna(subset=["customer_id"])</code>`, `<code>df.fillna({"points": 0})</code>`], answer: [2,3,4],
    why: `<p>Tanyakan dua hal untuk tiap kebutuhan: barisnya dibuang atau diisi? Kalau dibuang, kolom mana yang dilihat?</p>
<ul>
<li><b>Kosong di ketiga kolom</b>: <code>dropna(how="all")</code>. Baris yang masih punya satu isian saja akan selamat.</li>
<li><b>customer_id kosong</b>: <code>dropna(subset=["customer_id"])</code>. Kolom lain tidak ikut diperiksa.</li>
<li><b>Isi poin dengan 0</b>: <code>fillna({"points": 0})</code>. Semua baris tetap ada.</li>
</ul>
<p>Yang tidak terpakai: <code>dropna()</code> tanpa isi membuang baris yang punya kolom kosong walaupun cuma satu, jadi terlalu banyak yang hilang. <code>distinct()</code> mengurus baris kembar, bukan nilai kosong.</p>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.dropna.html">halaman 1</a>, <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.fillna.html">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>NULL, isNull, dropna, dan fillna</b>.`,
  },
  {
    id: "fabric-03-15", kind: "yesno", butir: ["2.12"], domain: 2,
    prompt: `<p>A DataFrame named customers contains the following three rows. The points column is a bigint column.</p>
<div class="tw"><table class="t"><thead><tr><th>customer_id</th><th>city</th><th>points</th></tr></thead><tbody>
<tr><td>C01</td><td>Bandung</td><td>120</td></tr>
<tr><td>C02</td><td>null</td><td>null</td></tr>
<tr><td>C03</td><td>Medan</td><td>80</td></tr>
</tbody></table></div>
<p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Kota dan poin milik C02 kosong. Bagaimana filter dan rata-rata memperlakukan yang kosong?",
    statements: [`<code>customers.filter(F.col("city") != "Bandung")</code> returns two rows.`, `<code>customers.filter(F.col("city").isNull())</code> returns one row.`, `<code>customers.agg(F.avg("points"))</code> returns 100.`], answer: [false,true,true],
    why: `<p>Kuncinya satu kalimat: membandingkan sesuatu dengan null menghasilkan “tidak tahu”, dan <code>filter</code> cuma meloloskan yang jawabannya persis benar.</p>
<ul>
<li><b>Kota bukan Bandung menghasilkan dua baris: Tidak.</b> Yang keluar cuma C03. Untuk C02 jawabannya “tidak tahu”, jadi barisnya ikut tersaring.</li>
<li><b>isNull menghasilkan satu baris: Ya.</b> Cuma C02 yang kotanya kosong, dan <code>isNull()</code> memang cara yang benar untuk menanyakannya.</li>
<li><b>Rata-rata poin 100: Ya.</b> Nilai kosong dilewati, jadi hitungannya (120 + 80) / 2. Kalau C02 dianggap 0, hasilnya 66,67, dan itu bukan yang dilakukan Spark.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/sql-ref-null-semantics.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-03/9">Budi hilang dari daftar pelanggan luar Bandung</a>.`,
  },
  {
    id: "fabric-03-16", kind: "multi", butir: ["2.12"], domain: 2,
    prompt: `<p>You have a DataFrame named df that contains a column named email. Some of the values in email are null.</p>
<p>You need to return only the rows in which email has a value.</p>
<p>Which two code segments should you use? Each correct answer presents a complete solution. Select two.</p>`,
    gist: "Ambil baris yang emailnya terisi. Ada dua kode berbeda yang sama-sama benar.",
    options: [`<code>df.filter(F.col("email").isNotNull())</code>`, `<code>df.filter(F.col("email") != None)</code>`, `<code>df.fillna("", subset=["email"])</code>`, `<code>df.dropna(subset=["email"])</code>`], answer: [0,3],
    why: `<p>Petunjuknya: “return only the rows in which email has a value”. Baris yang emailnya kosong harus hilang, bukan diisi.</p>
<p><b>Jawabannya: <code>filter</code> dengan <code>isNotNull()</code>, dan <code>dropna(subset=["email"])</code>.</b> Yang pertama menyisakan yang terisi, yang kedua membuang yang kosong. Hasilnya sama.</p>
<ul>
<li><b><code>F.col("email") != None</code></b>: kelihatannya masuk akal, tapi membandingkan dengan null selalu “tidak tahu”. Hasilnya nol baris, termasuk yang emailnya terisi.</li>
<li><b><code>fillna("", ...)</code></b>: barisnya tetap ada, cuma emailnya sekarang berisi teks kosong.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.dropna.html">halaman 1</a>, <a href="https://spark.apache.org/docs/latest/sql-ref-null-semantics.html">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-03/9">Budi hilang dari daftar pelanggan luar Bandung</a>.`,
  },
  {
    id: "fabric-03-17", kind: "choice", butir: ["2.12"], domain: 2,
    prompt: `<p>A DataFrame named customers contains the columns customer_id, phone, and email. The phone and email columns can contain null values.</p>
<p>You need to create a column named contact that meets the following requirements:</p>
<ul><li>If phone has a value, use phone.</li><li>If phone is null, use email.</li><li>If both columns are null, use the text unknown.</li></ul>
<p>Which expression should you use for contact?</p>`,
    gist: "Pakai telepon dulu, kalau kosong pakai email, kalau dua-duanya kosong tulis unknown.",
    options: [`<code>F.concat_ws(" ", F.col("phone"), F.col("email"), F.lit("unknown"))</code>`, `<code>F.coalesce(F.lit("unknown"), F.col("phone"), F.col("email"))</code>`, `<code>F.coalesce(F.col("phone"), F.col("email"), F.lit("unknown"))</code>`, `<code>F.when(F.col("phone").isNull(), F.col("email")).otherwise("unknown")</code>`], answer: 2,
    why: `<p>Petunjuknya: tiga syarat itu berurutan, dan tiap langkah cuma dipakai kalau langkah sebelumnya kosong. Itu persis pekerjaan <code>coalesce</code>.</p>
<p><b>Jawabannya: <code>coalesce</code> dengan urutan phone, email, lalu unknown.</b> Yang diambil nilai pertama yang terisi.</p>
<ul>
<li><b><code>concat_ws</code></b>: menyambung semua yang terisi. Pelanggan yang punya telepon dan email mendapat dua-duanya, ditambah kata unknown.</li>
<li><b><code>coalesce</code> dengan unknown di depan</b>: nilai tetap itu tidak pernah kosong, jadi semua orang mendapat unknown.</li>
<li><b><code>when ... otherwise("unknown")</code></b>: terbalik. Yang teleponnya terisi malah mendapat unknown, dan kalau email juga kosong hasilnya tetap null.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/functions.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>coalesce, when, otherwise, isnull, dan isnotnull</b>.`,
  },
  {
    id: "fabric-03-18", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>You run the following code to add a label to each order.</p>
<pre class="py"><code>result = orders.withColumn("size",
    F.when(F.col("total_amount") &gt;= 50000, "medium")
     .when(F.col("total_amount") &gt;= 200000, "large")
     .otherwise("small"))</code></pre>
<p>What is the value of size for an order that has a total_amount of 255000?</p>`,
    gist: "Dua syarat bertingkat, tapi urutan menulisnya tidak biasa. Pesanan 255.000 mendapat label apa?",
    options: ["large", "medium", "small", "null"], answer: 1,
    why: `<p>Petunjuknya: syarat 50.000 ditulis <b>lebih dulu</b> daripada syarat 200.000. Di <code>when</code>, syarat pertama yang cocok langsung menang.</p>
<p><b>Jawabannya: medium.</b> Nilai 255.000 memang di atas 50.000, jadi Spark berhenti di situ. Syarat kedua tidak pernah diperiksa untuk pesanan ini.</p>
<ul>
<li><b>large</b>: ini yang diharapkan penulisnya. Supaya benar, syarat 200.000 harus ditulis paling atas.</li>
<li><b>small</b>: cuma untuk nilai di bawah 50.000.</li>
<li><b>null</b>: muncul kalau tidak ada syarat yang cocok dan tidak ada <code>otherwise</code>. Di sini <code>otherwise</code> ada.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/functions.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-03/10">Kurir minta satu kontak untuk setiap pelanggan</a>.`,
  },
  {
    id: "fabric-03-19", kind: "match", butir: ["2.9"], domain: 2,
    prompt: `<p>You are preparing order data in a notebook by using the functions in pyspark.sql.functions.</p>
<p>You need to choose the function that meets each requirement.</p>
<p>Which function should you use for each requirement? To answer, select the appropriate function for each requirement. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Empat pekerjaan tanggal: baca teks jadi tanggal, hitung selisih hari, bulatkan ke awal bulan, dan tulis sebagai teks.",
    rows: ["Convert the text 04/11/2026 to a date.", "Return the number of days between two dates.", "Round a timestamp down to the first day of its month, and keep it as a timestamp.", "Convert a timestamp to the text 2026-11."], choices: [`<code>date_add</code>`, `<code>date_format</code>`, `<code>date_trunc</code>`, `<code>datediff</code>`, `<code>to_date</code>`], answer: [4,3,2,1],
    why: `<p>Lihat dua hal di tiap kebutuhan: bahannya apa, dan hasilnya harus bertipe apa.</p>
<ul>
<li><b>Teks menjadi tanggal</b>: <code>to_date</code>, dengan susunan tulisannya disebut, misalnya <code>"dd/MM/yyyy"</code>.</li>
<li><b>Jumlah hari</b>: <code>datediff</code>. Tanggal akhir ditulis dulu, baru tanggal awal.</li>
<li><b>Dibulatkan ke awal bulan, tetap timestamp</b>: <code>date_trunc</code>. Kata “keep it as a timestamp” yang membedakannya dari <code>date_format</code>.</li>
<li><b>Menjadi teks 2026-11</b>: <code>date_format</code> dengan susunan <code>"yyyy-MM"</code>.</li>
</ul>
<p><code>date_add</code> tidak terpakai. Fungsi itu memajukan atau memundurkan tanggal beberapa hari.</p>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/functions.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>to_date, to_timestamp, datediff, date_add, date_trunc, date_format, year, month</b>.`,
  },
  {
    id: "fabric-03-20", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>A text column named arrived contains values such as 04/11/2026 14:02. This example means November 4, 2026, at two minutes past two in the afternoon.</p>
<p>You need to convert the column to a timestamp.</p>
<p>Which expression should you use?</p>`,
    gist: "Teks 04/11/2026 14:02 berarti 4 November, jam dua siang lewat dua menit. Susunan huruf mana yang membacanya dengan benar?",
    options: [`<code>F.to_timestamp("arrived", "dd/MM/yyyy HH:mm")</code>`, `<code>F.to_timestamp("arrived", "dd/mm/yyyy HH:MM")</code>`, `<code>F.to_timestamp("arrived", "MM/dd/yyyy HH:mm")</code>`, `<code>F.to_timestamp("arrived", "dd/MM/yyyy hh:mm")</code>`], answer: 0,
    why: `<p>Petunjuknya: “November 4” berarti tanggal ditulis di depan, dan jam 14 berarti memakai hitungan 0 sampai 23.</p>
<p><b>Jawabannya: <code>"dd/MM/yyyy HH:mm"</code>.</b> MM besar untuk bulan, mm kecil untuk menit, HH besar untuk jam 0 sampai 23.</p>
<ul>
<li><b><code>"dd/mm/yyyy HH:MM"</code></b>: bulan dan menit tertukar. mm kecil di tengah tanggal berarti menit.</li>
<li><b><code>"MM/dd/yyyy HH:mm"</code></b>: terbaca sebagai 11 April 2026. Tidak ada error, jadi salahnya sulit ketahuan.</li>
<li><b><code>"dd/MM/yyyy hh:mm"</code></b>: hh kecil cuma mengenal jam 1 sampai 12, sedangkan nilainya 14.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/sql-ref-datetime-pattern.html">halaman 1</a>, <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/functions.html">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-03/11">05/11/2026 itu 5 November atau 11 Mei?</a>.`,
  },
  {
    id: "fabric-03-21", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>A DataFrame contains the columns district and city. The district column contains null values. The city column never contains null values.</p>
<p>You need to create a column named address that contains the district and the city, separated by a comma and a space. If district is null, address must contain only the city.</p>
<p>Which expression should you use?</p>`,
    gist: "Gabungkan kecamatan dan kota. Kalau kecamatannya kosong, alamatnya cukup kota saja, tanpa koma yang menggantung.",
    options: [`<code>F.concat(F.col("district"), F.lit(", "), F.col("city"))</code>`, `<code>F.coalesce(F.col("district"), F.lit(", "), F.col("city"))</code>`, `<code>F.concat(F.trim("district"), F.lit(", "), F.trim("city"))</code>`, `<code>F.concat_ws(", ", F.col("district"), F.col("city"))</code>`], answer: 3,
    why: `<p>Petunjuknya: “If district is null, address must contain only the city”. Butuh fungsi yang melewati nilai kosong beserta pemisahnya.</p>
<p><b>Jawabannya: <code>concat_ws</code> dengan pemisah koma dan spasi.</b> Kecamatan yang kosong dilewati, jadi yang tersisa cuma kota.</p>
<ul>
<li><b><code>concat</code> dengan district, koma, dan city</b>: satu bahan yang null membuat seluruh hasilnya null. Alamatnya hilang semua.</li>
<li><b><code>coalesce</code></b>: mengambil satu nilai saja, yaitu yang pertama terisi. Kalau kecamatan terisi, kotanya tidak ikut. Kalau kecamatan kosong, hasilnya malah cuma koma.</li>
<li><b><code>concat</code> dengan <code>trim</code></b>: membuang spasi di ujung tidak mengubah null menjadi terisi, jadi masalahnya sama.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/sql-ref-functions-builtin.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>trim, upper, lower, initcap, replace, dan concat_ws</b>.`,
  },
  {
    id: "fabric-03-22", kind: "choice", butir: ["2.12"], domain: 2,
    prompt: `<p>A source system writes a hyphen (-) in the city column when the city is unknown.</p>
<p>You run <code>df.dropna(subset=["city"])</code> to remove the rows that have an unknown city, but these rows remain in the result.</p>
<p>What should you run before dropna?</p>`,
    gist: "Kota yang tidak diketahui ditulis dengan tanda strip, dan dropna tidak membuangnya. Apa yang harus dikerjakan dulu?",
    options: [`<code>df = df.fillna("-", subset=["city"])</code>`, `<code>df = df.replace("-", None, subset=["city"])</code>`, `<code>df = df.withColumn("city", F.trim("city"))</code>`, `<code>df = df.dropDuplicates(["city"])</code>`], answer: 1,
    why: `<p>Petunjuknya: “writes a hyphen (-)”. Buat Spark, tanda strip itu teks biasa yang terisi, bukan null. Jadi <code>dropna</code> tidak melihat ada yang kosong.</p>
<p><b>Jawabannya: <code>replace("-", None, subset=["city"])</code>.</b> Tanda strip diubah menjadi null dulu, baru <code>dropna</code> bisa membuangnya.</p>
<ul>
<li><b><code>fillna("-", ...)</code></b>: arahnya terbalik. Ini malah mengisi yang kosong dengan tanda strip.</li>
<li><b><code>trim</code></b>: membuang spasi di ujung. Tanda strip tetap tanda strip.</li>
<li><b><code>dropDuplicates(["city"])</code></b>: menyisakan satu baris per kota. Banyak pelanggan hilang, dan satu baris strip masih tertinggal.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.replace.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-03/12">Satu kota, tiga ejaan</a>.`,
  },
  {
    id: "fabric-03-23", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>You have two DataFrames named customers and orders. Both contain a column named customer_id. Some customers have many orders, and some customers have no orders.</p>
<p>You need to return the customers that have never placed an order. The result must contain only the columns of customers.</p>
<p>Which code should you use?</p>`,
    gist: "Cari pelanggan yang belum pernah memesan, dan hasilnya cuma kolom pelanggan.",
    options: [`<code>customers.join(orders, "customer_id", "left_anti")</code>`, `<code>customers.join(orders, "customer_id", "left_semi")</code>`, `<code>customers.join(orders, "customer_id", "left_outer")</code>`, `<code>orders.join(customers, "customer_id", "left_anti")</code>`], answer: 0,
    why: `<p>Petunjuknya: “have never placed an order” berarti yang tidak punya pasangan, dan “only the columns of customers” berarti kolom tabel kanan tidak boleh ikut.</p>
<p><b>Jawabannya: <code>left_anti</code> dengan customers di kiri.</b> Yang keluar cuma baris kiri yang tidak ketemu pasangannya.</p>
<ul>
<li><b><code>left_semi</code></b>: kebalikannya. Yang keluar pelanggan yang <b>pernah</b> memesan.</li>
<li><b><code>left_outer</code></b>: semua pelanggan keluar, yang pernah maupun yang belum, dan kolom orders ikut menempel.</li>
<li><b>orders di kiri dengan <code>left_anti</code></b>: mencari pesanan yang pelanggannya tidak terdaftar. Pertanyaannya sudah lain.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/sql-ref-syntax-qry-select-join.html">halaman 1</a>, <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.join.html">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>join: inner, left, right, full, left_semi, left_anti, cross</b>.`,
  },
  {
    id: "fabric-03-24", kind: "yesno", butir: ["2.9"], domain: 2,
    prompt: `<p>A DataFrame named orders has four rows. The customer_id values are C01, C02, C03, and C09.</p>
<p>A DataFrame named customers has four rows. The customer_id values are C01, C02, C03, and C04. It also has a column named name that never contains null values.</p>
<p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Empat pesanan dan empat pelanggan, tapi C09 tidak terdaftar dan C04 belum memesan. Apa hasil tiap jenis join?",
    statements: [`<code>orders.join(customers, "customer_id")</code> returns three rows.`, `<code>orders.join(customers, "customer_id", "left")</code> returns one row in which name is null.`, `<code>orders.join(customers, "customer_id", "left_semi")</code> returns the name column.`], answer: [true,true,false],
    why: `<p>Tulis dulu pasangannya: C01, C02, dan C03 ada di dua tabel. C09 cuma di orders. C04 cuma di customers.</p>
<ul>
<li><b>join tanpa jenis menghasilkan tiga baris: Ya.</b> Bawaannya inner, jadi cuma tiga pasangan yang cocok.</li>
<li><b>left menghasilkan satu baris dengan name kosong: Ya.</b> Semua pesanan dipertahankan. C09 tidak punya pasangan, jadi namanya null.</li>
<li><b>left_semi membawa kolom name: Tidak.</b> Jenis ini cuma memakai tabel kanan untuk memeriksa ada atau tidaknya pasangan. Kolomnya tidak ikut ke hasil.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/sql-ref-syntax-qry-select-join.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-03/13">Pesanan 1007 menghilang setelah disambungkan</a>.`,
  },
  {
    id: "fabric-03-25", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>You have two DataFrames that contain different customers:</p>
<ul><li>df_nov has the columns customer_id, name, and city.</li><li>df_dec has the columns customer_id, city, name, and email.</li></ul>
<p>You need to combine all the rows and keep all four columns. Each value must be placed in the column that has the same name. For the rows from df_nov, email must be null.</p>
<p>Which code should you use?</p>`,
    gist: "Dua berkas pelanggan: urutan kolomnya beda, dan yang satu punya kolom tambahan. Tumpuk tanpa menukar isi.",
    options: [`<code>df_nov.union(df_dec.select("customer_id", "name", "city"))</code>`, `<code>df_nov.unionByName(df_dec)</code>`, `<code>df_nov.unionByName(df_dec, allowMissingColumns=True)</code>`, `<code>df_nov.union(df_dec)</code>`], answer: 2,
    why: `<p>Petunjuknya: “the column that has the same name” menunjuk ke <code>unionByName</code>, dan “email must be null” berarti kolom yang tidak ada harus diizinkan.</p>
<p><b>Jawabannya: <code>unionByName</code> dengan <code>allowMissingColumns=True</code>.</b> Kolomnya dicocokkan lewat nama, dan email untuk baris November diisi null.</p>
<ul>
<li><b><code>union</code> dengan <code>select</code> tiga kolom</b>: isinya tidak tertukar, tapi kolom email ikut dibuang. Padahal keempat kolom harus ada.</li>
<li><b><code>unionByName</code> tanpa setelan</b>: gagal, karena email tidak ada di df_nov.</li>
<li><b><code>union</code></b>: gagal, karena jumlah kolomnya berbeda. Kalaupun sama, kolomnya dicocokkan lewat posisi sehingga name dan city tertukar.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.unionByName.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>union dan unionByName</b>.`,
  },
  {
    id: "fabric-03-26", kind: "match", butir: ["2.11"], domain: 2,
    prompt: `<p>A lakehouse contains a Delta table named orders and a Delta table named daily_sales.</p>
<p>You need to calculate the total sales of paid orders for each order date and add the results to daily_sales. The existing rows in daily_sales must be kept.</p>
<p>How should you complete the code? To answer, select the appropriate option for each placeholder. Each choice may be used once, more than once, or not at all.</p>
<pre class="py"><code>from pyspark.sql.functions import col, sum
daily = (spark.read.table("orders")
    .filter(col("status") == "paid")
    .[1]("order_date")
    .agg(sum("total_amount").alias("total_sales")))
daily.write.[2]("append").format("delta").saveAsTable("daily_sales")</code></pre>`,
    gist: "Jumlahkan penjualan per tanggal, lalu tambahkan ke tabel yang sudah ada tanpa menghapus isinya.",
    rows: ["[1]", "[2]"], choices: ["groupBy", "mode", "option", "orderBy", "partitionBy", "select"], answer: [0,1],
    why: `<p>Petunjuknya: “for each order date” berarti dikelompokkan, dan “existing rows must be kept” berarti menambah, bukan mengganti.</p>
<ul>
<li><b>[1] groupBy</b>: menumpuk baris per tanggal. Sesudah itu <code>agg</code> menghitung jumlah untuk tiap tumpukan.</li>
<li><b>[2] mode</b>: tempat menulis write mode. Dengan <code>append</code>, baris baru ditambahkan di bawah yang lama.</li>
</ul>
<p>Yang lain tidak cocok. <b>orderBy</b> cuma mengurutkan, dan <b>select</b> cuma mengambil kolom. <b>partitionBy</b> menentukan pembagian folder saat menulis, dan <b>option</b> butuh dua bahan: nama setelan dan nilainya.</p>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/getting_started/quickstart_df.html">halaman 1</a>, <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrameWriter.mode.html">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>groupBy, agg, dan fungsi agregasi dasar</b>.`,
  },
  {
    id: "fabric-03-27", kind: "choice", butir: ["2.11"], domain: 2,
    prompt: `<p>A DataFrame named shipments contains the columns shipment_id, courier, and status.</p>
<p>You need to return each courier that delivered more than 100 shipments. Only shipments that have the status DELIVERED must be counted.</p>
<p>Which code should you use?</p>`,
    gist: "Hitung kiriman yang sudah sampai per kurir, lalu tampilkan yang lebih dari 100 saja. Di mana tiap syarat ditaruh?",
    options: [`<code>shipments.filter((F.col("status") == "DELIVERED") &amp; (F.count("shipment_id") &gt; 100)).groupBy("courier").agg(F.count("shipment_id").alias("n"))</code>`, `<code>shipments.groupBy("courier").agg(F.count("shipment_id").alias("n")).filter((F.col("status") == "DELIVERED") &amp; (F.col("n") &gt; 100))</code>`, `<code>shipments.filter(F.col("status") == "DELIVERED").groupBy("courier").agg(F.count("shipment_id").alias("n")).limit(100)</code>`, `<code>shipments.filter(F.col("status") == "DELIVERED").groupBy("courier").agg(F.count("shipment_id").alias("n")).filter(F.col("n") &gt; 100)</code>`], answer: 3,
    why: `<p>Petunjuknya: ada dua syarat yang levelnya berbeda. “Status DELIVERED” menilai baris, jadi ditaruh sebelum dikelompokkan. “More than 100 shipments” menilai kelompok, jadi ditaruh sesudah dihitung.</p>
<p><b>Jawabannya: saring status dulu, kelompokkan, hitung, lalu saring <code>n</code>.</b> Ini susunan <code>WHERE</code>, <code>GROUP BY</code>, lalu <code>HAVING</code> dalam bentuk PySpark.</p>
<ul>
<li><b><code>F.count(...)</code> di dalam filter pertama</b>: di titik itu belum ada kelompok, jadi hitungannya tidak bisa dipakai sebagai syarat baris. Spark menolaknya.</li>
<li><b>Status disaring sesudah <code>agg</code></b>: kolom status sudah tidak ada. Yang tersisa cuma courier dan n.</li>
<li><b><code>limit(100)</code></b>: mengambil 100 kurir mana saja. Itu membatasi jumlah baris, bukan jumlah kiriman.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/getting_started/quickstart_df.html">halaman 1</a>, <a href="https://spark.apache.org/docs/latest/sql-ref-syntax-qry-select-groupby.html">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-03/15">Kota mana yang belanjanya paling besar?</a>.`,
  },
  {
    id: "fabric-03-28", kind: "multi", butir: ["2.11"], domain: 2,
    prompt: `<p>A lakehouse contains a Delta table named orders. In a notebook, you also load the table into a DataFrame named orders. The data contains the columns order_id, customer_id, and status.</p>
<p>You need a DataFrame that contains the number of paid orders for each customer.</p>
<p>Which two code segments should you use? Each correct answer presents a complete solution. Select two.</p>`,
    gist: "Hitung pesanan yang dibayar per pelanggan, dan hasilnya harus DataFrame. Ada satu cara lewat SQL dan satu lewat PySpark.",
    options: [`<code>spark.sql("SELECT customer_id, COUNT(*) AS n FROM orders WHERE status = 'paid' GROUP BY customer_id")</code>`, `<code>orders.filter(F.col("status") == "paid").count()</code>`, `<code>orders.filter(F.col("status") == "paid").groupBy("customer_id").count()</code>`, `<code>orders.groupBy("customer_id").count().filter(F.col("status") == "paid")</code>`], answer: [0,2],
    why: `<p>Petunjuknya: “for each customer” berarti dikelompokkan, dan “a DataFrame” berarti hasilnya bukan satu angka.</p>
<p><b>Jawabannya: <code>spark.sql</code> dengan <code>WHERE</code> dan <code>GROUP BY</code>, serta <code>filter</code> yang diikuti <code>groupBy(...).count()</code>.</b> Dua-duanya menyaring dulu lalu menghitung per pelanggan, dan dua-duanya mengembalikan DataFrame.</p>
<ul>
<li><b><code>filter(...).count()</code> tanpa <code>groupBy</code></b>: hasilnya satu angka untuk semua pelanggan. Ini action, bukan DataFrame.</li>
<li><b>Menyaring status sesudah <code>groupBy(...).count()</code></b>: kolom status sudah hilang. Yang tersisa customer_id dan count, jadi kodenya gagal.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/training/modules/use-apache-spark-work-files-lakehouse/5-spark-sql">halaman 1</a>, <a href="https://spark.apache.org/docs/latest/api/python/getting_started/quickstart_df.html">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Temp view, %%sql, dan spark.sql</b>.`,
  },
  {
    id: "fabric-03-29", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>You run the following code in a notebook. The query fails because Spark cannot find a table named shipments.</p>
<pre class="py"><code>shipments = spark.read.parquet("Files/shipments/")
result = spark.sql("SELECT courier, COUNT(*) AS n FROM shipments GROUP BY courier")</code></pre>
<p>You need the query to succeed. The solution must NOT store another copy of the data.</p>
<p>Which statement should you add between the two statements?</p>`,
    gist: "SQL tidak mengenal DataFrame bernama shipments. Buat supaya dikenal, tanpa menyimpan salinan datanya.",
    options: [`<code>shipments.write.format("delta").saveAsTable("shipments")</code>`, `<code>shipments.createOrReplaceTempView("shipments")</code>`, `<code>shipments = shipments.alias("shipments")</code>`, `<code>shipments.write.mode("ignore").parquet("Files/shipments_copy/")</code>`], answer: 1,
    why: `<p>Petunjuknya: SQL “cannot find a table named shipments”, dan solusinya “must NOT store another copy”. Jadi yang dibutuhkan cuma sebuah nama di daftar SQL.</p>
<p><b>Jawabannya: <code>createOrReplaceTempView("shipments")</code>.</b> Perintah ini mendaftarkan DataFrame dengan nama itu selama sesinya hidup. Datanya tidak disalin.</p>
<ul>
<li><b><code>saveAsTable</code></b>: kuerinya memang akan berhasil, tapi seluruh data ditulis lagi sebagai tabel. Itu salinan yang dilarang.</li>
<li><b><code>alias</code></b>: memberi nama pendek untuk dipakai di kode PySpark. Daftar tabel SQL tidak ikut berubah.</li>
<li><b>Menulis Parquet ke folder lain</b>: membuat salinan berupa berkas, dan SQL tetap tidak mengenal nama shipments.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/training/modules/use-apache-spark-work-files-lakehouse/5-spark-sql">halaman 1</a>, <a href="https://spark.apache.org/docs/latest/api/python/getting_started/quickstart_df.html">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-03/16">Dimas cuma bisa SQL, sedangkan datanya masih di DataFrame</a>.`,
  },
  {
    id: "fabric-03-30", kind: "match", butir: ["2.11"], domain: 2,
    prompt: `<p>You are summarizing a DataFrame named orders in a notebook. You will call one function inside agg for each result.</p>
<p>You need to choose the function that returns each result.</p>
<p>Which function should you use for each result? To answer, select the appropriate function for each result. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Empat pertanyaan ringkasan: berapa pelanggan berbeda, nomor pesanan termahal, daftar kurir tanpa pengulangan, dan jumlah yang dibayar.",
    rows: ["The number of different customers", "The order_id of the order that has the highest total_amount", "One list of the courier names, without repeated names", "The number of orders that have the status paid, without filtering the DataFrame first"], choices: [`<code>collect_list</code>`, `<code>collect_set</code>`, `<code>count_distinct</code>`, `<code>count_if</code>`, `<code>max</code>`, `<code>max_by</code>`], answer: [2,5,1,3],
    why: `<p>Baca kata kuncinya satu per satu: “different”, “the order_id of”, “without repeated”, dan “without filtering”.</p>
<ul>
<li><b>Banyaknya pelanggan yang berbeda</b>: <code>count_distinct</code>.</li>
<li><b>Nomor pesanan yang paling mahal</b>: <code>max_by("order_id", "total_amount")</code>. Bahan pertama yang keluar, bahan kedua yang dibandingkan.</li>
<li><b>Daftar nama tanpa pengulangan</b>: <code>collect_set</code>.</li>
<li><b>Banyaknya yang dibayar</b>: <code>count_if</code>, yang menghitung baris yang syaratnya benar.</li>
</ul>
<p>Dua sisanya mengecoh. <code>max</code> pada total_amount memberi nilainya, bukan nomor pesanannya. <code>collect_list</code> membuat daftar juga, tapi nama yang berulang tetap ikut.</p>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/functions.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>count_distinct, count_if, approx_count_distinct, collect_list, collect_set, max_by, min_by, median, percentile_approx</b>.`,
  },
  {
    id: "fabric-03-31", kind: "choice", butir: ["2.11"], domain: 2,
    prompt: `<p>A lakehouse table contains 8 billion website clicks. A notebook calculates the number of different visitors for each day.</p>
<p>The calculation takes too long. The result does not have to be exact. A typical error of about 5 percent is acceptable.</p>
<p>You need to reduce the time that the calculation takes.</p>
<p>Which function should you use inside agg?</p>`,
    gist: "Hitung pengunjung unik per hari dari 8 miliar klik. Boleh meleset sekitar 5 persen, asalkan cepat.",
    options: [`<code>F.count_distinct("visitor_id")</code>`, `<code>F.size(F.collect_set("visitor_id"))</code>`, `<code>F.approx_count_distinct("visitor_id")</code>`, `<code>F.count("visitor_id")</code>`], answer: 2,
    why: `<p>Petunjuknya: “does not have to be exact” dan “reduce the time”. Kamu menukar sedikit ketepatan dengan kecepatan.</p>
<p><b>Jawabannya: <code>approx_count_distinct</code>.</b> Fungsi ini memperkirakan banyaknya nilai yang berbeda, dan bawaannya biasa meleset sekitar 5 persen (<code>rsd=0.05</code>).</p>
<ul>
<li><b><code>count_distinct</code></b>: hasilnya pas, tapi untuk itu Spark harus membandingkan semua nilai. Biasanya inilah yang membuat kuerinya lama.</li>
<li><b><code>size(collect_set(...))</code></b>: hasilnya juga pas, dan lebih berat lagi karena seluruh daftar pengunjung dikumpulkan ke satu sel.</li>
<li><b><code>count</code></b>: cepat, tapi menghitung semua klik, bukan pengunjung yang berbeda.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.functions.approx_count_distinct.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-03/17">Pertanyaan Dimas yang tidak bisa dijawab SUM</a>.`,
  },
  {
    id: "fabric-03-32", kind: "choice", butir: ["2.11"], domain: 2,
    prompt: `<p>A DataFrame named sales contains the columns region, city, and amount. Each city name belongs to only one region.</p>
<p>A report must show the following values in one result:</p>
<ul><li>The total for each city in each region</li><li>A subtotal for each region</li><li>A grand total</li></ul>
<p>The result must NOT contain subtotals for each city across all regions.</p>
<p>Which code should you use?</p>`,
    gist: "Rincian per kota, subtotal per wilayah, dan total akhir. Subtotal per kota lintas wilayah tidak boleh ada.",
    options: [`<code>sales.rollup("region", "city").agg(F.sum("amount"))</code>`, `<code>sales.rollup("city", "region").agg(F.sum("amount"))</code>`, `<code>sales.groupBy("region", "city").agg(F.sum("amount"))</code>`, `<code>sales.cube("region", "city").agg(F.sum("amount"))</code>`], answer: 0,
    why: `<p>Petunjuknya: subtotalnya bertingkat dari wilayah ke bawah, dan “must NOT contain subtotals for each city”. Itu sifat rollup dengan wilayah di kiri.</p>
<p><b>Jawabannya: <code>rollup("region", "city")</code>.</b> Rollup melepas kolom dari kanan: wilayah dan kota, lalu wilayah saja, lalu total akhir.</p>
<ul>
<li><b><code>rollup("city", "region")</code></b>: yang dilepas lebih dulu wilayahnya. Subtotalnya jadi per kota, persis yang dilarang.</li>
<li><b><code>groupBy</code></b>: cuma menghasilkan rincian. Tidak ada subtotal dan tidak ada total akhir.</li>
<li><b><code>cube</code></b>: menghitung semua kombinasi, jadi subtotal per kota ikut keluar.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/sql-ref-syntax-qry-select-groupby.html">halaman 1</a>, <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/dataframe.html">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>rollup, cube, dan grouping sets</b>.`,
  },
  {
    id: "fabric-03-33", kind: "choice", butir: ["2.11"], domain: 2,
    prompt: `<p>You are writing a Spark SQL query on a table named orders. The query must return only the following rows:</p>
<ul><li>One row for each order_date, with the total of that date</li><li>One row for each status, with the total of that status</li><li>One row with the grand total</li></ul>
<p>The query must NOT return rows for combinations of order_date and status.</p>
<p>Which clause should you use?</p>`,
    gist: "Butuh total per tanggal, total per status, dan total akhir, tanpa rincian gabungan tanggal dan status.",
    options: [`<code>GROUP BY CUBE (order_date, status)</code>`, `<code>GROUP BY GROUPING SETS ((order_date, status), ())</code>`, `<code>GROUP BY ROLLUP (order_date, status)</code>`, `<code>GROUP BY GROUPING SETS ((order_date), (status), ())</code>`], answer: 3,
    why: `<p>Petunjuknya: tiga jenis baris disebut satu per satu, dan rincian gabungannya dilarang. Jadi kamu harus memilih kombinasinya sendiri.</p>
<p><b>Jawabannya: <code>GROUPING SETS ((order_date), (status), ())</code>.</b> Tiap kurung dalam adalah satu jenis pengelompokan. Kurung kosong berarti total akhir.</p>
<ul>
<li><b><code>CUBE</code></b>: ketiga jenis baris itu ada, tapi rincian tanggal dan status juga ikut keluar.</li>
<li><b><code>GROUPING SETS ((order_date, status), ())</code></b>: kurung pertamanya berisi dua kolom sekaligus, jadi yang keluar justru rincian gabungan, tanpa total per tanggal maupun per status.</li>
<li><b><code>ROLLUP</code></b>: memberi rincian dan subtotal per tanggal, tapi tidak ada subtotal per status.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/sql-ref-syntax-qry-select-groupby.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-03/18">Satu tabel berisi rincian, subtotal, dan total</a>.`,
  },
  {
    id: "fabric-03-34", kind: "choice", butir: ["2.12"], domain: 2,
    prompt: `<p>A DataFrame named shipments_raw contains several status rows for each shipment. Two rows for the same shipment can have the same value in event_time.</p>
<p>You need to return exactly one row for each shipment_id. The row must have the latest event_time, and the result must contain all the columns of shipments_raw.</p>
<p>What should you do?</p>`,
    gist: "Tepat satu baris per kiriman, yang waktunya paling akhir, lengkap dengan semua kolom. Waktunya bisa seri.",
    options: [`Add <code>F.rank()</code> over a window that is partitioned by shipment_id and ordered by event_time descending. Keep the rows that have the value 1.`, `Add <code>F.row_number()</code> over a window that is partitioned by shipment_id and ordered by event_time descending. Keep the rows that have the value 1.`, `Sort the rows by event_time descending, and then run <code>dropDuplicates(["shipment_id"])</code> on the sorted DataFrame to keep the first row.`, `Group the rows by shipment_id, and use <code>F.max("event_time")</code> inside agg to return the latest value for each shipment.`], answer: 1,
    why: `<p>Petunjuknya: “exactly one row” dan “can have the same value in event_time”. Jadi caranya harus tetap menghasilkan satu baris walaupun ada yang seri.</p>
<p><b>Jawabannya: <code>row_number</code> per shipment_id dari yang terbaru, lalu ambil nomor 1.</b> Nomornya tidak pernah kembar, dan semua kolomnya masih ada.</p>
<ul>
<li><b><code>rank</code></b>: hampir sama, tapi dua baris yang waktunya seri sama-sama mendapat nomor 1. Hasilnya bisa dua baris untuk satu kiriman.</li>
<li><b>Mengurutkan lalu <code>dropDuplicates</code></b>: barisnya memang tinggal satu, tapi tidak ada jaminan yang disisakan yang terbaru.</li>
<li><b><code>max("event_time")</code> per kelompok</b>: waktunya benar, tapi kolom lain seperti status hilang karena barisnya diringkas.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/sql-ref-syntax-qry-select-window.html">halaman 1</a>, <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/functions.html">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-03/19">Pesanan terakhir tiap pelanggan, lengkap dengan statusnya</a>.`,
  },
  {
    id: "fabric-03-35", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>You add a column named position to a product summary by using a window that is ordered by qty descending. The result is shown in the following table.</p>
<div class="tw"><table class="t"><thead><tr><th>product_id</th><th>qty</th><th>position</th></tr></thead><tbody>
<tr><td>K01</td><td>6</td><td>1</td></tr>
<tr><td>K02</td><td>4</td><td>2</td></tr>
<tr><td>K03</td><td>4</td><td>2</td></tr>
<tr><td>K04</td><td>1</td><td>3</td></tr>
</tbody></table></div>
<p>Which function did you use?</p>`,
    gist: "Dua produk seri di nomor 2, dan produk berikutnya nomor 3. Fungsi peringkat mana yang menghasilkan ini?",
    options: [`<code>F.row_number()</code>`, `<code>F.rank()</code>`, `<code>F.dense_rank()</code>`, `<code>F.count("qty")</code>`], answer: 2,
    why: `<p>Petunjuknya ada di dua tempat: yang seri mendapat nomor sama, dan nomor sesudahnya <b>tidak melompat</b>.</p>
<p><b>Jawabannya: <code>dense_rank</code>.</b> <i>Dense</i> artinya rapat, jadi urutannya 1, 2, 2, 3 tanpa celah.</p>
<ul>
<li><b><code>rank</code></b>: yang seri juga bernomor sama, tapi K04 akan mendapat 4 karena nomor 3 dilompati.</li>
<li><b><code>row_number</code></b>: tidak pernah memberi nomor kembar. Hasilnya 1, 2, 3, 4.</li>
<li><b><code>count("qty")</code></b>: di jendela yang berurut, ini menghitung banyaknya baris sampai nilai itu. Hasilnya 1, 3, 3, 4.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/functions.html">halaman 1</a>, <a href="https://spark.apache.org/docs/latest/sql-ref-syntax-qry-select-window.html">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Window function: row_number, rank, dan dense_rank</b>.`,
  },
  {
    id: "fabric-03-36", kind: "match", butir: ["2.9"], domain: 2,
    prompt: `<p>You have a DataFrame named orders that contains the columns order_id, customer_id, order_date, and total_amount.</p>
<p>For each order, you need to calculate the difference between total_amount and the total_amount of the previous order of the same customer.</p>
<p>How should you complete the code? To answer, select the appropriate option for each placeholder. Each choice may be used once, more than once, or not at all.</p>
<pre class="py"><code>w = Window.[1]("customer_id").[2]("order_date", "order_id")
result = orders.withColumn(
    "difference",
    F.col("total_amount") - F.[3]("total_amount").over(w))</code></pre>`,
    gist: "Selisih nilai tiap pesanan dengan pesanan sebelumnya dari pelanggan yang sama. Isi tiga bagian yang kosong.",
    rows: ["[1]", "[2]", "[3]"], choices: ["groupBy", "lag", "lead", "orderBy", "partitionBy", "sum"], answer: [4,3,1],
    why: `<p>Petunjuknya: “of the same customer” menentukan pembagiannya, dan “previous order” menentukan urutan serta fungsinya.</p>
<ul>
<li><b>[1] partitionBy</b>: membagi barisan per pelanggan, supaya pesanan Andi tidak dibandingkan dengan pesanan Budi.</li>
<li><b>[2] orderBy</b>: mengurutkan dari yang paling lama. Tanpa urutan, kata “sebelumnya” tidak punya arti.</li>
<li><b>[3] lag</b>: mengambil nilai dari baris sebelumnya di urutan itu.</li>
</ul>
<p><b>lead</b> mengambil baris sesudahnya, jadi selisihnya dihitung ke pesanan berikutnya. <b>groupBy</b> itu perintah DataFrame yang meringkas baris, bukan bagian dari <code>Window</code>. <b>sum</b> menjumlahkan sampai baris ini, bukan mengambil satu baris sebelumnya.</p>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/functions.html">halaman 1</a>, <a href="https://spark.apache.org/docs/latest/sql-ref-syntax-qry-select-window.html">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>lag, lead, nilai pengganti, dan IGNORE NULLS</b>.`,
  },
  {
    id: "fabric-03-37", kind: "choice", butir: ["2.12"], domain: 2,
    prompt: `<p>A table named stock_daily contains one row for each day, with the columns stock_date and stock. The stock column is null on the days when nobody recorded the stock.</p>
<p>For each day, you need to return the most recent recorded stock value from an earlier day. Null values must be skipped.</p>
<p>Which Spark SQL expression should you use?</p>`,
    gist: "Untuk tiap hari, ambil stok terakhir yang tercatat sebelum hari itu, dan lewati hari yang kosong.",
    options: [`<code>LAG(stock) IGNORE NULLS OVER (ORDER BY stock_date)</code>`, `<code>LAG(stock) RESPECT NULLS OVER (ORDER BY stock_date)</code>`, `<code>LEAD(stock) IGNORE NULLS OVER (ORDER BY stock_date)</code>`, `<code>SUM(stock) IGNORE NULLS OVER (ORDER BY stock_date)</code>`], answer: 0,
    why: `<p>Petunjuknya: “from an earlier day” berarti melihat ke belakang, dan “Null values must be skipped” berarti yang kosong dilewati.</p>
<p><b>Jawabannya: <code>LAG(stock) IGNORE NULLS</code>.</b> Spark mundur terus sampai ketemu hari yang stoknya tercatat.</p>
<ul>
<li><b><code>LAG(stock) RESPECT NULLS</code></b>: ini perilaku bawaannya. Kalau kemarin kosong, hasilnya juga kosong.</li>
<li><b><code>LEAD</code></b>: melihat ke depan, ke hari sesudahnya. Yang diminta hari sebelumnya.</li>
<li><b><code>SUM ... IGNORE NULLS</code></b>: <code>IGNORE NULLS</code> cuma berlaku untuk LAG, LEAD, NTH_VALUE, FIRST_VALUE, dan LAST_VALUE. Lagi pula, menjumlahkan stok harian tidak menjawab pertanyaannya.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/sql-ref-syntax-qry-select-window.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-03/20">Belanja Andi makin naik atau makin turun?</a>.`,
  },
  {
    id: "fabric-03-38", kind: "choice", butir: ["2.11"], domain: 2,
    prompt: `<p>A table named orders contains the columns order_id, order_date, and total_amount. Several orders can have the same order_date. The order_id values are unique and increase over time.</p>
<p>You need to return a running total that increases by the total_amount of one order in each row, across all dates.</p>
<p>Which Spark SQL expression should you use?</p>`,
    gist: "Total berjalan yang bertambah satu pesanan di setiap baris, padahal banyak pesanan bertanggal sama.",
    options: [`<code>SUM(total_amount) OVER (ORDER BY order_date)</code>`, `<code>SUM(total_amount) OVER (ORDER BY order_date RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)</code>`, `<code>SUM(total_amount) OVER (ORDER BY order_date, order_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)</code>`, `<code>SUM(total_amount) OVER (PARTITION BY order_date ORDER BY order_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)</code>`], answer: 2,
    why: `<p>Petunjuknya: “one order in each row” berarti dihitung per baris, dan “across all dates” berarti tidak boleh mulai lagi dari nol tiap hari.</p>
<p><b>Jawabannya: urut menurut order_date dan order_id dengan bingkai <code>ROWS</code> dari awal sampai baris ini.</b> Setiap baris menambahkan tepat satu pesanan.</p>
<ul>
<li><b><code>ORDER BY order_date</code> tanpa bingkai</b>: bawaannya <code>RANGE</code>. Semua pesanan bertanggal sama langsung mendapat total sampai akhir hari itu.</li>
<li><b><code>RANGE BETWEEN ...</code></b>: sama persis dengan bawaan tadi, cuma ditulis lengkap. Hasilnya tetap melompat per tanggal.</li>
<li><b><code>PARTITION BY order_date</code></b>: hitungannya per baris, tapi mulai lagi dari nol setiap ganti tanggal.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/sql-ref-syntax-qry-select-window.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Total berjalan, bingkai ROWS dan RANGE, dan rata-rata bergerak</b>.`,
  },
  {
    id: "fabric-03-39", kind: "yesno", butir: ["2.9"], domain: 2,
    prompt: `<p>You are writing window functions in Spark SQL.</p>
<p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Tiga pernyataan tentang bingkai: apa bawaannya kalau tidak ditulis, di mana berakhirnya, dan IGNORE NULLS boleh dipakai di mana.",
    statements: ["If a window has ORDER BY but no frame, rows that have the same ORDER BY value as the current row are included in the calculation.", "If a frame is written as ROWS UNBOUNDED PRECEDING, the frame ends at the last row of the partition.", "The IGNORE NULLS option can be used with the SUM function."], answer: [true,false,false],
    why: `<p>Ketiganya soal nilai bawaan dan batas pemakaian, jadi cukup diingat aturannya.</p>
<ul>
<li><b>Baris yang seri ikut dihitung: Ya.</b> Tanpa bingkai, bawaannya <code>RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code>. RANGE melihat nilai, jadi semua yang seri masuk sekaligus.</li>
<li><b>Bingkai tanpa akhir berhenti di baris terakhir: Tidak.</b> Kalau akhirnya tidak ditulis, bawaannya CURRENT ROW. Bingkainya berhenti di baris yang sedang dihitung.</li>
<li><b>IGNORE NULLS untuk SUM: Tidak.</b> Pilihan ini cuma untuk LAG, LEAD, NTH_VALUE, FIRST_VALUE, dan LAST_VALUE.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/sql-ref-syntax-qry-select-window.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-03/21">Target Rp500.000 tercapai di pesanan yang mana?</a>.`,
  },
  {
    id: "fabric-03-40", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>A notebook cleans order data and stores the result in a DataFrame named df. The default lakehouse of the notebook is LH1.</p>
<p>Analysts must be able to query the cleaned data by using T-SQL through the SQL analytics endpoint of LH1.</p>
<p>Which code should you use?</p>`,
    gist: "Hasil olahan harus bisa dibaca analis dengan T-SQL lewat SQL analytics endpoint. Disimpan dengan cara apa?",
    options: [`<code>df.write.mode("overwrite").option("header", "true").csv("Files/orders_clean")</code>`, `<code>df.write.mode("overwrite").parquet("Files/orders_clean")</code>`, `<code>df.write.mode("overwrite").format("delta").saveAsTable("orders_clean")</code>`, `<code>df.createOrReplaceTempView("orders_clean")</code>`], answer: 2,
    why: `<p>Petunjuknya: “by using T-SQL through the SQL analytics endpoint”. Yang terlihat di sana cuma tabel Delta di Tables folder.</p>
<p><b>Jawabannya: <code>saveAsTable</code> dengan format delta.</b> Hasilnya managed table di LH1, dan tabel itu muncul di SQL analytics endpoint.</p>
<ul>
<li><b>CSV ke Files</b>: datanya tersimpan, tapi cuma sebagai berkas. Tidak ada tabel yang bisa ditanya dengan T-SQL.</li>
<li><b>Parquet ke Files</b>: masalahnya sama. Bentuk Parquet saja tidak membuatnya jadi tabel Delta.</li>
<li><b><code>createOrReplaceTempView</code></b>: namanya cuma dikenal di sesi notebook itu, dan hilang begitu sesinya berakhir.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-sql-analytics-endpoint">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-notebook-load-data">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>saveAsTable, write mode, save, dan letak tabelnya</b>.`,
  },
  {
    id: "fabric-03-41", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>Every morning, a supplier sends a file that contains the complete list of its products and their current prices. A notebook reads the file and writes the rows to a Delta table named products.</p>
<p>The products table must contain exactly the rows of the latest file. The notebook might run more than once on the same day.</p>
<p>Which write mode should you use?</p>`,
    gist: "Pemasok mengirim daftar lengkap tiap pagi. Tabelnya harus persis sama dengan berkas terakhir, walaupun notebook-nya jalan dua kali.",
    options: ["append", "overwrite", "ignore", "errorifexists"], answer: 1,
    why: `<p>Petunjuknya: “the complete list” dan “exactly the rows of the latest file”. Isi lama tidak dibutuhkan lagi, termasuk produk yang sudah tidak dijual.</p>
<p><b>Jawabannya: overwrite.</b> Seluruh isi tabel diganti dengan daftar terbaru. Dijalankan dua kali pun hasilnya sama.</p>
<ul>
<li><b>append</b>: daftar hari ini ditambahkan di bawah daftar kemarin. Setiap produk jadi tercatat berkali-kali dengan harga berbeda.</li>
<li><b>ignore</b>: mulai hari kedua, tabelnya sudah ada, jadi tidak ada yang ditulis. Harganya berhenti di hari pertama.</li>
<li><b>errorifexists</b>: berhasil di hari pertama, lalu gagal setiap hari sesudahnya.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrameWriter.mode.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-03/22">Kemarin jalan, hari ini gagal dengan kode yang sama</a>.`,
  },
  {
    id: "fabric-03-42", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>A Delta table named orders_history will contain 3 TB of orders from the last 10 years. The orders are spread evenly over the years.</p>
<p>Several notebooks will run at the same time. Each notebook changes the orders of a different year. You need to partition the table so that the notebooks do not change the same files. The number of partitions must stay small.</p>
<p>Which column should you use to partition the table?</p>`,
    gist: "Tabel 3 TB, 10 tahun, dan tiap notebook mengubah tahun yang berbeda pada waktu bersamaan. Kolom mana yang jadi partisi?",
    options: ["customer_id", "order_date", "order_id", "order_year"], answer: 3,
    why: `<p>Petunjuknya: “Each notebook changes the orders of a different year” dan “number of partitions must stay small”. Pembagian foldernya harus sejalan dengan pembagian kerja notebook-nya.</p>
<p><b>Jawabannya: order_year.</b> Cuma ada sekitar 10 folder, masing-masing kira-kira 300 GB, dan tiap notebook punya foldernya sendiri.</p>
<ul>
<li><b>order_date</b>: notebook-nya memang tidak akan bertabrakan, tapi 10 tahun berarti sekitar 3.650 folder. Patokannya puluhan sampai ratusan.</li>
<li><b>customer_id</b>: satu pelanggan bisa memesan di banyak tahun, jadi beberapa notebook tetap mengubah folder yang sama. Foldernya juga terlalu banyak.</li>
<li><b>order_id</b>: satu folder untuk setiap pesanan. Jutaan folder dengan berkas mungil.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/delta-lake-partitioning">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/delta-lake-concurrency-control">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-03/23">Kolom category hilang setelah folder Kopi dibaca</a>.`,
  },
  {
    id: "fabric-03-43", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>You wrote a folder of Parquet files by using the following code.</p>
<pre class="py"><code>products.write.partitionBy("category").parquet("Files/products")</code></pre>
<p>A user reads the coffee products from Files/products/category=Kopi. The result does not contain the category column.</p>
<p>The result must contain only the coffee products and must include the category column.</p>
<p>Which code should the user run?</p>`,
    gist: "Folder category=Kopi dibaca langsung, dan kolom category tidak muncul. Bagaimana cara membacanya supaya kolomnya ada?",
    options: [`<code>spark.read.parquet("Files/products").filter(F.col("category") == "Kopi")</code>`, `<code>spark.read.option("mergeSchema", "true").parquet("Files/products/category=Kopi")</code>`, `<code>spark.read.option("header", "true").parquet("Files/products/category=Kopi")</code>`, `<code>spark.read.parquet("Files/products/category=Kopi").select("name", "category")</code>`], answer: 0,
    why: `<p>Petunjuknya: berkasnya ditulis dengan <code>partitionBy("category")</code>. Nilai kategorinya ada di <b>nama folder</b>, bukan di dalam berkas. Spark baru mengenalinya kalau membaca dari folder paling atas.</p>
<p><b>Jawabannya: baca <code>Files/products</code>, lalu saring <code>category</code>.</b> Kolomnya muncul, dan Spark tetap cuma membuka folder Kopi.</p>
<ul>
<li><b><code>mergeSchema</code></b>: menggabungkan kolom dari berkas yang susunannya berbeda. Tidak ada satu berkas pun yang berisi kolom category.</li>
<li><b><code>header</code></b>: setelan untuk baris judul CSV. Berkas Parquet membawa nama kolomnya sendiri.</li>
<li><b><code>select("name", "category")</code></b>: gagal, karena kolom category memang tidak ada di hasil pembacaan itu.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/sql-data-sources-parquet.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>partitionBy, folder kolom=nilai, dan kapan partisi berguna</b>.`,
  },
  {
    id: "fabric-03-44", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>A Delta table named customers contains three rows. The customer_id values are C01, C02, and C03. The city of C02 is Surabaya.</p>
<p>A view named changes contains two rows: C02 with the city Bandung, and C05 with the city Medan. The view and the table have the same columns.</p>
<p>You run the following statement.</p>
<pre class="sql"><code>MERGE INTO customers AS t
USING changes AS s
ON t.customer_id = s.customer_id
WHEN MATCHED THEN UPDATE SET t.city = s.city
WHEN NOT MATCHED THEN INSERT *</code></pre>
<p>What does customers contain after the statement runs?</p>`,
    gist: "Tiga pelanggan di tabel, dua baris perubahan. Setelah MERGE, siapa saja yang ada dan di mana C02 tinggal?",
    options: ["Two rows: C02 with the city Bandung, and C05", "Three rows: C01, C02 with the city Bandung, and C03", "Four rows: C01, C02 with the city Bandung, C03, and C05", "Five rows: C01, C02 with both cities, C03, and C05"], answer: 2,
    why: `<p>Kerjakan satu per satu: C02 ada di dua tempat, C05 cuma ada di perubahan, sedangkan C01 dan C03 cuma ada di tabel.</p>
<p><b>Jawabannya: empat baris.</b> C02 diperbarui di tempatnya, C05 ditambahkan, dan yang tidak disebut di perubahan dibiarkan.</p>
<ul>
<li><b>Dua baris</b>: hasil mode overwrite, atau MERGE yang ditambah <code>WHEN NOT MATCHED BY SOURCE THEN DELETE</code>. Bagian itu tidak ada di sini.</li>
<li><b>Tiga baris</b>: hasil kalau bagian <code>WHEN NOT MATCHED</code> tidak ditulis, jadi C05 tidak pernah masuk.</li>
<li><b>Lima baris</b>: hasil mode append. MERGE mengganti kota di baris yang sama, bukan membuat baris baru.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://docs.delta.io/latest/delta-update.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Upsert dengan MERGE INTO dan DeltaTable</b>.`,
  },
  {
    id: "fabric-03-45", kind: "choice", butir: ["2.12"], domain: 2,
    prompt: `<p>A notebook uses MERGE INTO to update a Delta table named customers_silver from a table named changes. The statement fails because several source rows match the same target row.</p>
<p>You discover that changes contains two or more rows for some customer_id values. Each row has a different value in updated_at.</p>
<p>You need to apply only the latest change for each customer. The customers that are not in changes must stay in customers_silver.</p>
<p>What should you do?</p>`,
    gist: "MERGE gagal karena satu pelanggan punya beberapa baris perubahan. Yang dipakai harus yang terbaru, dan pelanggan lain tidak boleh hilang.",
    options: ["Add a WHEN NOT MATCHED BY SOURCE THEN DELETE clause to the MERGE statement.", "Before the MERGE, keep only the latest row for each customer_id in changes.", "Replace the MERGE with a write to customers_silver in overwrite mode.", "Set the mergeSchema option to true before you run the MERGE statement."], answer: 1,
    why: `<p>Petunjuknya: “several source rows match the same target row”. Yang salah sumbernya, jadi yang dibetulkan juga sumbernya.</p>
<p><b>Jawabannya: sisakan satu baris terbaru per customer_id sebelum MERGE.</b> Caranya <code>row_number</code> per customer_id dari updated_at terbaru, lalu ambil nomor 1. Sesudah itu tidak ada lagi yang membingungkan.</p>
<ul>
<li><b><code>WHEN NOT MATCHED BY SOURCE THEN DELETE</code></b>: menghapus pelanggan yang tidak ada di perubahan, padahal mereka harus tetap ada. Baris yang dobel juga belum beres.</li>
<li><b>Mode overwrite</b>: error-nya hilang, tapi isi tabel tinggal yang ada di changes. Baris dobelnya ikut masuk.</li>
<li><b><code>mergeSchema</code></b>: untuk menambah kolom baru. Tidak ada urusannya dengan baris yang berulang.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://docs.delta.io/latest/delta-update.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>MERGE saat sumbernya dobel atau datangnya terlambat</b>.`,
  },
  {
    id: "fabric-03-46", kind: "choice", butir: ["2.12"], domain: 2,
    prompt: `<p>A MERGE INTO statement updates a Delta table named customers_silver (alias t) from a view named changes (alias s). Each customer_id appears only once in changes. Both sides have a column named updated_at that never contains null values.</p>
<p>Some files arrive several days late. When this happens, old values replace newer values in customers_silver. You need to prevent this. The statement must still insert new customers.</p>
<p>With which clause should you replace <code>WHEN MATCHED THEN UPDATE SET *</code>?</p>`,
    gist: "Berkas yang telat membuat data baru tertimpa data lama. Syarat apa yang harus ditambahkan di bagian yang cocok?",
    options: [`<code>WHEN MATCHED AND t.updated_at IS NOT NULL THEN UPDATE SET *</code>`, `<code>WHEN MATCHED AND s.updated_at &lt; t.updated_at THEN UPDATE SET *</code>`, `<code>WHEN NOT MATCHED BY SOURCE THEN UPDATE SET t.updated_at = current_timestamp()</code>`, `<code>WHEN MATCHED AND s.updated_at &gt; t.updated_at THEN UPDATE SET *</code>`], answer: 3,
    why: `<p>Petunjuknya: “old values replace newer values”. Jadi pembaruan cuma boleh terjadi kalau yang datang lebih baru daripada yang tersimpan.</p>
<p><b>Jawabannya: syarat <code>s.updated_at &gt; t.updated_at</code>.</b> Perubahan lama yang baru sampai tetap cocok kuncinya, tapi gagal di syaratnya, jadi dilewati. Pelanggan baru tetap masuk lewat bagian <code>WHEN NOT MATCHED</code>.</p>
<ul>
<li><b><code>t.updated_at IS NOT NULL</code></b>: selalu benar, karena kolomnya tidak pernah kosong. Data lama tetap menimpa.</li>
<li><b><code>s.updated_at &lt; t.updated_at</code></b>: terbalik. Cuma data lama yang diterima, dan perubahan baru malah ditolak.</li>
<li><b><code>WHEN NOT MATCHED BY SOURCE</code></b>: mengurus baris yang tidak ada di sumber. Baris yang cocok tidak lagi diperbarui sama sekali.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://docs.delta.io/latest/delta-update.html">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>MERGE saat sumbernya dobel atau datangnya terlambat</b>.`,
  },
  {
    id: "fabric-03-47", kind: "order", butir: ["2.12"], domain: 2,
    prompt: `<p>A DataFrame named changes contains the columns customer_id, name, city, and updated_at. Some customers appear in several rows.</p>
<p>You need to update a Delta table named customers_silver so that each customer has the values of the latest row in changes. New customers must be added.</p>
<p>Which three actions should you perform in sequence?</p>`,
    gist: "Susun tiga langkah: dari perubahan yang barisnya dobel sampai tabel pelanggan terisi data terbaru.",
    options: ["Run MERGE INTO with customer_id as the matching key.", "Write changes to customers_silver in append mode.", "Use row_number to number the rows of each customer_id from the newest updated_at to the oldest.", "Run dropDuplicates on customers_silver.", "Keep only the rows that have the number 1."], answer: [2,4,0],
    why: `<p>Petunjuknya: “Some customers appear in several rows” dan “the latest row”. Sumbernya harus dirapikan dulu, baru digabungkan.</p>
<p><b>Urutannya: beri nomor per pelanggan dari yang terbaru, sisakan nomor 1, lalu jalankan MERGE INTO.</b> Setelah dua langkah pertama, tiap customer_id cuma punya satu baris, dan itu syarat supaya MERGE tidak gagal.</p>
<ul>
<li><b>Menulis changes dengan mode append</b>: semua baris masuk begitu saja, termasuk versi lama dan pelanggan yang sudah ada di tabel.</li>
<li><b><code>dropDuplicates</code> pada customers_silver</b>: hasilnya DataFrame baru, jadi tabelnya sendiri tidak berubah. Lagi pula, tidak ada jaminan yang disisakan baris terbaru.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://docs.delta.io/latest/delta-update.html">halaman 1</a>, <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/functions.html">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-03/25">MERGE gagal malam ini, dan besoknya datanya mundur</a>.`,
  },
  {
    id: "fabric-03-48", kind: "choice", butir: ["2.12"], domain: 2,
    prompt: `<p>A notebook runs every night and performs the following steps:</p>
<ol><li>Runs MERGE INTO to add new orders to a Delta table named orders_silver.</li><li>Calculates the total sales for the current date, and updates the row for that date in a Delta table named daily_sales.</li></ol>
<p>Some orders arrive two or three days after their order_date. These orders are added to orders_silver correctly, but the totals in daily_sales are too low for some past dates.</p>
<p>You need to correct the process. What should you do?</p>`,
    gist: "Pesanan yang telat masuk ke tabel rincian, tapi ringkasan tanggal lamanya tidak ikut naik. Apa yang diperbaiki?",
    options: ["In step 2, recalculate the total for each order_date that appears in the newly added orders.", "In step 1, skip the orders that have an order_date earlier than the current date.", "In step 1, replace the order_date of each late order with the date on which the order arrived.", "In step 2, write the total for the current date to daily_sales in append mode, so that no rows are replaced."], answer: 0,
    why: `<p>Petunjuknya: “added to orders_silver correctly”. Rinciannya sudah benar. Yang ketinggalan ringkasannya, karena langkah 2 cuma menghitung tanggal hari ini.</p>
<p><b>Jawabannya: hitung ulang total untuk setiap order_date yang kedatangan pesanan baru.</b> Kalau malam ini masuk pesanan bertanggal tiga hari lalu, tanggal itu ikut dihitung lagi.</p>
<ul>
<li><b>Melewati pesanan yang telat</b>: ringkasannya konsisten, tapi penjualan yang benar-benar terjadi hilang dari dua tabel sekaligus.</li>
<li><b>Mengganti order_date dengan tanggal datang</b>: totalnya jadi tercatat di hari yang salah, dan tanggal aslinya tetap kurang.</li>
<li><b>Mode append</b>: tidak menyentuh tanggal lama. Kalau notebook-nya jalan dua kali, tanggal hari ini malah punya dua baris.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/ingest-data-warehouse-tables-tsql">halaman 1</a>, <a href="https://docs.delta.io/latest/delta-update.html">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-03/25">MERGE gagal malam ini, dan besoknya datanya mundur</a>.`,
  },
  {
    id: "fabric-03-49", kind: "order", butir: ["2.9"], domain: 2,
    prompt: `<p>A user accidentally replaced the content of a Delta table named customers_silver with test data. Older versions of the table are still available.</p>
<p>You need to return the table to its last correct version. Before you change the table, you must confirm that the version contains the correct data.</p>
<p>Which three actions should you perform in sequence?</p>`,
    gist: "Tabel pelanggan tertimpa data percobaan. Susun langkah mengembalikannya, dengan memeriksa isinya dulu.",
    options: ["Drop customers_silver, and create the table again.", "Run RESTORE TABLE customers_silver TO VERSION AS OF with the version number.", "Run DESCRIBE HISTORY customers_silver to find the version number.", "Write the test data to customers_silver again in append mode.", "Run a SELECT statement that uses VERSION AS OF with the version number."], answer: [2,4,1],
    why: `<p>Petunjuknya: “Before you change the table, you must confirm”. Jadi ada langkah membaca di antara mencari versi dan mengembalikannya.</p>
<p><b>Urutannya: DESCRIBE HISTORY, SELECT dengan VERSION AS OF, lalu RESTORE TABLE.</b> Cari nomor versinya, intip isinya tanpa mengubah apa pun, baru kembalikan.</p>
<ul>
<li><b>Menghapus lalu membuat ulang tabel</b>: riwayat versinya ikut hilang, padahal justru itu yang kamu butuhkan.</li>
<li><b>Menulis data percobaan lagi dengan append</b>: menambah data yang salah. Data pelanggan yang benar tidak kembali.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/delta-lake-restore">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/delta-lake-time-travel">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>DESCRIBE HISTORY, time travel, dan RESTORE</b>.`,
  },
  {
    id: "fabric-03-50", kind: "yesno", butir: ["2.9"], domain: 2,
    prompt: `<p>A Delta table named customers_silver has five versions, from version 0 to version 4. Version 4 is the current version.</p>
<p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Tabelnya punya versi 0 sampai 4. Apa akibat membaca versi lama, mengembalikan tabel, dan berkas lama yang sudah hilang?",
    statements: [`<code>SELECT * FROM customers_silver VERSION AS OF 2</code> changes the current content of the table.`, `<code>RESTORE TABLE customers_silver TO VERSION AS OF 2</code> creates version 5.`, "RESTORE can return the table to version 2 even if the data files of version 2 were already removed."], answer: [false,true,false],
    why: `<p>Bedakan dua pekerjaan: membaca masa lalu, dan mengubah keadaan sekarang.</p>
<ul>
<li><b>SELECT dengan VERSION AS OF mengubah tabel: Tidak.</b> Time travel cuma membaca. Isi tabel sekarang tetap versi 4.</li>
<li><b>RESTORE membuat versi 5: Ya.</b> Riwayatnya tidak dipotong. Isi versi 2 menjadi keadaan terbaru, dan itu dicatat sebagai versi baru.</li>
<li><b>RESTORE tetap bisa walaupun berkasnya sudah dibersihkan: Tidak.</b> RESTORE memakai lagi berkas lama. Kalau berkasnya sudah tidak ada, perintahnya gagal, walaupun nomor versinya masih terlihat di riwayat.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/delta-lake-restore">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/delta-lake-time-travel">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-03/26">Tabel pelanggan tinggal satu baris. Bisa dikembalikan?</a>.`,
  },
  {
    id: "fabric-03-51", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>Every hour, a notebook adds new orders to a Delta table named orders_silver by using the following code.</p>
<pre class="py"><code>(new_orders.write.format("delta")
    .mode("append")
    .saveAsTable("orders_silver"))</code></pre>
<p>The source system adds a column named voucher_code. The code now fails because the schema of new_orders does not match the schema of the table.</p>
<p>You need to add the new rows and the new column. The existing rows must be kept.</p>
<p>What should you do?</p>`,
    gist: "Data baru punya satu kolom tambahan dan penulisannya ditolak. Kolomnya memang diinginkan, dan baris lama harus tetap ada.",
    options: ["Change the mode to ignore, so that the schema is not checked.", `Add <code>.option("inferSchema", "true")</code>, and keep the append mode.`, `Change the mode to overwrite, and add <code>.option("overwriteSchema", "true")</code>.`, `Add <code>.option("mergeSchema", "true")</code>, and keep the append mode.`], answer: 3,
    why: `<p>Petunjuknya: “add the new column” dan “existing rows must be kept”. Jadi susunan tabelnya harus bertambah tanpa mengganti isinya.</p>
<p><b>Jawabannya: <code>mergeSchema</code> dengan mode append.</b> Kolom voucher_code ditambahkan ke tabel, baris baru masuk, dan baris lama mendapat NULL di kolom itu.</p>
<ul>
<li><b>Mode ignore</b>: tidak ada error, tapi juga tidak ada yang ditulis karena tabelnya sudah ada.</li>
<li><b><code>inferSchema</code></b>: setelan untuk menebak tipe saat membaca CSV, bukan setelan untuk menulis tabel Delta.</li>
<li><b>overwrite dengan <code>overwriteSchema</code></b>: kolomnya memang masuk, tapi seluruh pesanan lama diganti dengan pesanan satu jam terakhir.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/delta-lake-schema-evolution">halaman 1</a>, <a href="https://docs.delta.io/latest/delta-batch.html">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Schema enforcement, schema evolution, mergeSchema, dan overwriteSchema</b>.`,
  },
  {
    id: "fabric-03-52", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>In a Delta table named orders_silver, the total_amount column has the string data type.</p>
<p>You create a DataFrame named orders_v2 that contains all the orders. In orders_v2, total_amount has the bigint data type.</p>
<p>You need to replace the content of orders_silver with orders_v2 and change the data type of the column in the table.</p>
<p>Which code should you use?</p>`,
    gist: "Seluruh isi tabel mau diganti, dan satu kolom berubah dari teks menjadi angka. Mode dan setelan mana yang mengizinkannya?",
    options: [`<code>orders_v2.write.format("delta").mode("overwrite").option("mergeSchema", "true").saveAsTable("orders_silver")</code>`, `<code>orders_v2.write.format("delta").mode("overwrite").option("overwriteSchema", "true").saveAsTable("orders_silver")</code>`, `<code>orders_v2.write.format("delta").mode("append").option("overwriteSchema", "true").saveAsTable("orders_silver")</code>`, `<code>orders_v2.write.format("delta").mode("overwrite").option("inferSchema", "true").saveAsTable("orders_silver")</code>`], answer: 1,
    why: `<p>Petunjuknya: ada dua hal yang diganti, yaitu “the content” dan “the data type”. Mode mengurus yang pertama, setelan mengurus yang kedua.</p>
<p><b>Jawabannya: overwrite dengan <code>overwriteSchema</code>.</b> Isi dan susunan kolomnya sama-sama diganti.</p>
<ul>
<li><b>overwrite dengan <code>mergeSchema</code></b>: setelan ini menambah kolom baru. Tipe kolom yang sudah ada tidak bisa diubahnya dari teks menjadi angka, jadi penulisannya ditolak.</li>
<li><b>append dengan <code>overwriteSchema</code></b>: append menambah baris di bawah data lama. Isinya tidak diganti, dan tipe kolomnya tetap teks.</li>
<li><b>overwrite dengan <code>inferSchema</code></b>: ini setelan untuk membaca CSV. Overwrite tanpa <code>overwriteSchema</code> tetap menjaga susunan kolom yang lama.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://docs.delta.io/latest/delta-batch.html">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/delta-lake-schema-evolution">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-03/27">Sinta menambah kolom voucher, proses malam berhenti</a>.`,
  },
];
