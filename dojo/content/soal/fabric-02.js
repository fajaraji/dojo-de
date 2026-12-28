// Soal bab fabric-02, gaya ujian DP-700. Soalnya buatan sendiri, bukan soal ujian asli. Id dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
  {
    id: "fabric-02-01", kind: "choice", butir: ["1.1"], domain: 1,
    prompt: `<p>You have a Fabric workspace named WS1. The Admin of WS1 created a custom Spark pool named Pool1 that uses Large nodes.</p><p>You need to ensure that all the notebooks and Spark job definitions in WS1 use Pool1 unless a user selects another compute. The solution must minimize the number of changes.</p><p>What should you do?</p>`,
    gist: "Pool1 sudah dibuat. Bagaimana supaya semua notebook dan Spark job definition di WS1 otomatis memakainya, dengan perubahan sesedikit mungkin?",
    options: ["In the workspace Spark settings, on the Pool tab, set Default pool for workspace to Pool1.", "In the workspace Spark settings, on the Jobs tab, select Reserve maximum cores for active Spark jobs.", "In the capacity settings, turn off Customized workspace pools so that only Pool1 can be selected.", "Create an environment that uses Pool1, and then attach the environment to every notebook in WS1."], answer: 0,
    why: `<p>Petunjuknya: “unless a user selects another compute”. Itu arti kata bawaan. Jadi yang dicari adalah pengaturan pool bawaan milik workspace.</p>
<p><b>Jawabannya: Default pool for workspace diisi Pool1.</b> Satu perubahan di tab Pool, dan semua notebook serta Spark job definition yang tidak memilih sendiri langsung mengikutinya.</p>
<ul>
<li><b>Reserve maximum cores</b>: mengatur berapa tenaga yang disisihkan untuk tiap job. Pool yang dipakai tidak berubah.</li>
<li><b>Mematikan Customized workspace pools</b>: melarang workspace membuat dan mengatur pool sendiri. Pool1 tidak otomatis menjadi bawaan.</li>
<li><b>Environment dipasang ke setiap notebook</b>: bisa jalan, tapi perubahannya sebanyak jumlah notebook, dan Spark job definition belum ikut.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/workspace-admin-settings">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/create-custom-spark-pools">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-02/25">Lima permintaan dalam sehari. Bukanya tab mana?</a>.`,
  },
  {
    id: "fabric-02-02", kind: "choice", butir: ["1.1"], domain: 1,
    prompt: `<p>User1 has the Contributor role in a Fabric workspace named WS1. User1 must be able to change the default pool and the default runtime in the Spark settings of WS1.</p><p>You need to assign User1 the lowest workspace role that allows these changes.</p><p>Which role should you assign?</p>`,
    gist: "User1 harus bisa mengganti pool dan runtime bawaan di Spark settings. Peran terendah yang cukup apa?",
    options: ["Admin", "Member", "Contributor", "Viewer"], answer: 0,
    why: `<p>Kata “lowest” menggoda kita memilih peran yang lebih rendah. Tapi untuk Spark settings, tidak ada tawar-menawar.</p>
<p><b>Jawabannya: Admin.</b> Hanya Admin workspace yang bisa mengubah isi Spark settings, jadi peran paling rendah yang cukup memang Admin.</p>
<ul>
<li><b>Member</b>: bisa mengelola banyak hal di workspace, dan bisa mengatur compute di environment kalau Admin mengizinkan. Tapi halaman Spark settings bukan wilayahnya.</li>
<li><b>Contributor</b>: ini peran User1 sekarang. Kalau sudah cukup, soalnya tidak akan ada.</li>
<li><b>Viewer</b>: hanya untuk melihat.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/workspace-admin-settings">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Peta lengkap Spark settings di workspace</b>.`,
  },
  {
    id: "fabric-02-03", kind: "choice", butir: ["1.1"], domain: 1,
    prompt: `<p>Data analysts at TokoKita run short, interactive notebooks throughout the day.</p><p>The Spark sessions should typically start within seconds. Medium nodes provide enough compute. The notebooks do not use additional libraries or custom Spark properties, and the workspace does not use private networking.</p><p>Which compute should you set as the default for the workspace?</p>`,
    gist: "Notebook pendek dipakai sepanjang hari, ukuran Medium cukup, tanpa library tambahan. Compute bawaan mana yang biasanya siap dalam hitungan detik?",
    options: ["The starter pool", "A custom Spark pool that uses Medium nodes", "A custom Spark pool that uses Small nodes", "A capacity pool that uses Medium nodes"], answer: 0,
    why: `<p>Kumpulkan syaratnya: “within seconds”, Medium cukup, tanpa library, tanpa jaringan privat. Semua syarat itu adalah kondisi terbaik untuk starter pool.</p>
<p><b>Jawabannya: starter pool.</b> Cluster-nya sudah siaga, jadi sesi biasanya siap dalam 5–10 detik. Kata “typically” di soal penting, karena starter pool memang tidak menjanjikan selalu secepat itu.</p>
<ul>
<li><b>Custom Spark pool Medium</b>: ukurannya sama persis, tapi komputernya baru dinyalakan saat diminta. Tunggunya sekitar 3 menit.</li>
<li><b>Custom Spark pool Small</b>: lebih kecil, dan sama-sama harus dinyalakan dulu.</li>
<li><b>Capacity pool Medium</b>: dibuat admin capacity untuk banyak workspace. Mulainya sekitar 2–3 menit.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/spark-compute">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/configure-starter-pools">halaman 2</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/capacity-settings-management">halaman 3</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Starter pool dan custom Spark pool</b>.`,
  },
  {
    id: "fabric-02-04", kind: "yesno", butir: ["1.1"], domain: 1,
    prompt: `<p>High concurrency mode for notebooks is turned on in a Fabric workspace named WS1. All the related settings have their default values. All the notebooks use the same environment.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "High concurrency mode menyala dengan nilai bawaan. Nilai tiga pernyataan tentang siapa dan apa saja yang boleh berbagi sesi.",
    statements: ["Five notebooks that User1 runs with the same default lakehouse can share one Spark session.", "A notebook that User2 runs can attach to a high concurrency session that User1 started.", "Two notebooks that User1 runs with different default lakehouses can share one Spark session."], answer: [true,false,false],
    why: `<p>Periksa dua hal di setiap kalimat: siapa yang menjalankan, dan default lakehouse-nya apa.</p>
<ul>
<li><b>Lima notebook milik User1 dengan default lakehouse yang sama: Yes.</b> Orangnya sama, lakehouse-nya sama, dan batas bawaan satu sesi memang lima notebook.</li>
<li><b>Notebook User2 menumpang ke sesi User1: No.</b> Sesi tidak pernah dibagi antarorang, walaupun mereka satu tim dan satu workspace.</li>
<li><b>Default lakehouse berbeda: No.</b> Orangnya memang sama, tapi syarat lakehouse gugur. Notebook kedua mendapat sesi sendiri.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/high-concurrency-overview">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/configure-high-concurrency-session-notebooks">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>High concurrency mode untuk notebook</b>.`,
  },
  {
    id: "fabric-02-05", kind: "yesno", butir: ["2.9"], domain: 2,
    prompt: `<p>A lakehouse named LH1 contains the following items:</p><ul><li>A managed Delta table named orders</li><li>An external Delta table named shipments that was created in Spark by using a LOCATION clause</li><li>A file named returns.csv in the Files folder</li></ul><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "LH1 berisi satu managed table, satu external table, dan satu CSV di folder Files. Nilai tiga pernyataan tentang daftar tabel dan DROP TABLE.",
    statements: ["In the SQL analytics endpoint of LH1, returns.csv appears as a table that you can query by name.", "Running DROP TABLE orders deletes the data files of the table from OneLake.", "Running DROP TABLE shipments deletes the data files of the table."], answer: [false,true,false],
    why: `<p>Kata kuncinya ada di daftar barang, bukan di pernyataannya: “managed”, “LOCATION”, dan “Files folder”.</p>
<ul>
<li><b>returns.csv muncul sebagai tabel di endpoint: No.</b> Endpoint hanya mendaftar tabel Delta. Berkas di Files harus dijadikan tabel dulu supaya punya nama yang bisa dipanggil.</li>
<li><b>DROP TABLE orders menghapus datanya: Yes.</b> Managed table diurus penuh, jadi keterangan dan berkas datanya hilang bersama.</li>
<li><b>DROP TABLE shipments menghapus datanya: No.</b> Tabel ini dibuat dengan <code>LOCATION</code>, jadi yang hilang cuma pendaftarannya. Berkasnya tetap di tempat semula.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/delta-lake-drop">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-sql-analytics-endpoint">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Managed table, external table, dan DROP TABLE</b>.`,
  },
  {
    id: "fabric-02-06", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>A lakehouse contains a Delta table named shipments. A courier company sends one CSV file every day. The file contains only the shipments of that day and has the same columns as the table.</p><p>Today's file is already in the Files folder of the lakehouse.</p><p>You need to add the rows in the file to the table. The existing rows must be kept. The solution must NOT require any code.</p><p>What should you do?</p>`,
    gist: "Berkas CSV hari ini berisi pengiriman hari ini saja. Bagaimana menambahkannya ke tabel shipments tanpa kode dan tanpa menghapus isi lama?",
    options: ["Use Load to Tables, select the existing table, and set the load mode to Append.", "Use Load to Tables, select the existing table, and set the load mode to Overwrite.", "Use Load to Tables, and create a new table that is named shipments-20261104.", "Open the SQL analytics endpoint, and run an INSERT statement that adds the rows."], answer: 0,
    why: `<p>Dua petunjuk: “must NOT require any code” mengarah ke Load to Tables, dan “existing rows must be kept” menentukan pilihannya.</p>
<p><b>Jawabannya: Load to Tables ke tabel yang ada, dengan Append.</b> Baris hari ini ditambahkan di bawah baris lama.</p>
<ul>
<li><b>Overwrite</b>: isi lama dibuang, dan yang tersisa hanya pengiriman hari ini.</li>
<li><b>Tabel baru shipments-20261104</b>: datanya tidak masuk ke tabel yang diminta. Namanya juga ditolak, karena tanda hubung tidak diizinkan.</li>
<li><b>INSERT lewat SQL analytics endpoint</b>: ini kode, dan endpoint lakehouse hanya untuk membaca.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/load-to-tables">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-sql-analytics-endpoint">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Load to Tables dan cara lain memasukkan data</b>.`,
  },
  {
    id: "fabric-02-07", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>The primary language of a Fabric notebook is PySpark. You add a cell that contains the following query:</p><pre class="sql"><code>SELECT order_id, total_amount
FROM orders
WHERE status = 'pending'</code></pre><p>You need to run the query in this cell. The other cells must continue to use PySpark.</p><p>Which line should you add at the top of the cell?</p>`,
    gist: "Notebook-nya PySpark, tapi satu sel berisi kueri SQL. Baris apa yang ditaruh paling atas di sel itu?",
    options: [`<code>%%sql</code>`, `<code>%%pyspark</code>`, `<code>%%spark</code>`, `<code>%%configure</code>`], answer: 0,
    why: `<p>Petunjuknya: “The other cells must continue to use PySpark”. Jadi yang diubah satu sel saja, dan alatnya magic command.</p>
<p><b>Jawabannya: <code>%%sql</code>.</b> Isi sel itu dibaca sebagai Spark SQL. Sel lain tidak terpengaruh.</p>
<ul>
<li><b><code>%%pyspark</code></b>: selnya tetap dibaca sebagai Python, dan <code>SELECT</code> di baris pertama langsung error.</li>
<li><b><code>%%spark</code></b>: namanya mengecoh. Ini untuk bahasa Scala.</li>
<li><b><code>%%configure</code></b>: untuk mengatur sesi, misalnya memori, bukan untuk mengganti bahasa.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/author-execute-notebook">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Notebook: sel, bahasa, magic command, dan display()</b>.`,
  },
  {
    id: "fabric-02-08", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>A Delta table named clicks contains 200 million rows. You run the following code in a notebook, and the driver runs out of memory:</p><pre class="py"><code>clicks = spark.read.table("clicks")
rows = clicks.collect()
print(rows[0:10])</code></pre><p>You need to view 10 rows of the table. The solution must minimize the amount of data that is sent to the driver.</p><p>Which code should you use instead of the last two lines?</p>`,
    gist: "Kode ini membuat driver kehabisan memori, padahal kamu cuma mau melihat 10 baris. Dua baris terakhir diganti dengan apa?",
    options: [`<code>clicks.show(10)</code>`, `<code>display(clicks.collect())</code>`, `<code>print(clicks.collect()[0:10])</code>`, `<code>clicks.select("page").collect()</code>`], answer: 0,
    why: `<p>Cari penyebabnya dulu: <code>collect()</code> menarik semua 200 juta baris ke driver. Potongan <code>[0:10]</code> baru bekerja sesudah semuanya terlanjur sampai.</p>
<p><b>Jawabannya: <code>clicks.show(10)</code>.</b> Spark hanya mengirim sepuluh baris untuk ditampilkan.</p>
<ul>
<li><b><code>display(clicks.collect())</code></b>: tampilannya lebih rapi, tapi <code>collect()</code>-nya masih ada di dalam kurung.</li>
<li><b><code>print(clicks.collect()[0:10])</code></b>: sama dengan kode semula, cuma ditulis dalam satu baris.</li>
<li><b><code>clicks.select("page").collect()</code></b>: kolomnya berkurang, barisnya tetap 200 juta.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.show.html">halaman 1</a>, <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.collect.html">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-02/8">Baris yang kelihatannya berat malah selesai sekejap</a>.`,
  },
  {
    id: "fabric-02-09", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>A notebook has two lakehouses attached. The default lakehouse is lh_silver. The other lakehouse is lh_bronze.</p><p>The following code fails because the folder is not found:</p><pre class="py"><code>shipments = spark.read.csv("Files/shipments/", header=True)
shipments.show()</code></pre><p>The folder exists in lh_bronze only. Other cells in the notebook read tables from lh_silver by using short table names.</p><p>You need to read the files. The solution must NOT affect the other cells.</p><p>What should you do?</p>`,
    gist: "Folder shipments ada di lh_bronze, tapi default lakehouse-nya lh_silver. Bagaimana membacanya tanpa mengganggu sel lain?",
    options: ["Replace the path in the code with the full ABFS path of the folder in lh_bronze.", "Set lh_bronze as the default lakehouse, and then restart the Spark session.", "Restart the Spark session so that Spark searches both of the attached lakehouses.", "Replace the path in the code with Tables/dbo/shipments, and keep the other settings."], answer: 0,
    why: `<p>Petunjuknya: alamat <code>Files/shipments/</code> tidak punya awalan, dan “must NOT affect the other cells”. Alamat tanpa awalan selalu dicari di default lakehouse, yaitu lh_silver.</p>
<p><b>Jawabannya: pakai ABFS path lengkap ke folder di lh_bronze.</b> Alamat lengkap tidak bergantung pada default lakehouse, jadi sel lain tetap membaca lh_silver seperti biasa.</p>
<ul>
<li><b>Mengganti default lakehouse</b>: folder ini akan terbaca, tapi sel lain yang memakai nama tabel pendek jadi mencari di lh_bronze dan gagal.</li>
<li><b>Memulai ulang sesi</b>: Spark tidak pernah mencari ke semua lakehouse yang terpasang. Hasilnya sama saja.</li>
<li><b><code>Tables/dbo/shipments</code></b>: itu letak tabel Delta, bukan berkas CSV, dan tetap dicari di lh_silver.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-notebook-explore">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/how-to-use-notebook">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Default lakehouse dan alamat data di kode</b>.`,
  },
  {
    id: "fabric-02-10", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>Every morning, a notebook processes the CSV files in the Files/shipments folder of its default lakehouse.</p><p>Before the notebook reads any data, you need to get the name and the size of each file in the folder.</p><p>Which code should you use?</p>`,
    gist: "Sebelum membaca data, notebook perlu tahu nama dan ukuran tiap berkas di folder shipments. Kodenya yang mana?",
    options: [`<code>notebookutils.fs.ls("Files/shipments")</code>`, `<code>notebookutils.fs.head("Files/shipments")</code>`, `<code>notebookutils.fs.exists("Files/shipments")</code>`, `<code>spark.read.table("Files/shipments").show()</code>`], answer: 0,
    why: `<p>Petunjuknya: “the name and the size of each file”. Yang diminta daftar berkas, bukan isi berkasnya.</p>
<p><b>Jawabannya: <code>notebookutils.fs.ls</code>.</b> Untuk setiap berkas, perintah ini mengembalikan nama, alamat, ukuran, dan keterangan apakah itu berkas atau folder.</p>
<ul>
<li><b><code>head</code></b>: mengintip bagian awal sebuah berkas teks, bukan isi folder.</li>
<li><b><code>exists</code></b>: hanya menjawab ada atau tidak.</li>
<li><b><code>spark.read.table</code></b>: untuk membaca tabel. Folder berisi CSV bukan tabel.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/notebookutils/notebookutils-file-system">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>notebookutils: mengurus berkas, notebook, dan rahasia</b>.`,
  },
  {
    id: "fabric-02-11", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>A Spark job definition runs a file named daily_orders.py. The command line argument of the job is set to 2026-11-02. The file contains the following code:</p><pre class="py"><code>import sys
from pyspark.sql import SparkSession
run_date = ____
spark = SparkSession.builder.getOrCreate()
orders = spark.read.table("orders")
daily = orders.filter(orders.order_date == run_date)</code></pre><p>You need to set run_date to the value of the command line argument.</p><p>Which expression should you use?</p>`,
    gist: "Tanggal dikirim lewat Command line arguments. Bagaimana mengambilnya di dalam berkas .py?",
    options: [`<code>sys.argv[1]</code>`, `<code>sys.argv[0]</code>`, `<code>sys.path[1]</code>`, `<code>spark.argv[1]</code>`], answer: 0,
    why: `<p>Nilai yang dikirim ke sebuah berkas Python tersimpan di daftar bernama <code>sys.argv</code>. Hitungannya dimulai dari nol.</p>
<p><b>Jawabannya: <code>sys.argv[1]</code>.</b> Nomor 1 adalah nilai pertama yang kamu kirim, yaitu <code>2026-11-02</code>.</p>
<ul>
<li><b><code>sys.argv[0]</code></b>: tempat ini dipakai Python untuk nama berkasnya sendiri. Ini jebakan yang paling sering.</li>
<li><b><code>sys.path[1]</code></b>: daftar folder tempat Python mencari library.</li>
<li><b><code>spark.argv[1]</code></b>: objek <code>spark</code> tidak punya daftar seperti itu. Lagi pula, di baris ini <code>spark</code> belum dibuat.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/create-spark-job-definition">halaman 1</a>, <a href="https://docs.python.org/3/library/sys.html">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Spark job definition: berkas utama, argumen, dan jadwal</b>.`,
  },
  {
    id: "fabric-02-12", kind: "yesno", butir: ["2.9"], domain: 2,
    prompt: `<p>You run a PySpark notebook on a custom Spark pool in Fabric. The cluster has six nodes.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Cluster-nya punya enam node. Nilai tiga pernyataan tentang tugas driver dan executor.",
    statements: ["Five executors can process data at the same time.", "Calling collect() sends all the rows of the result to the driver.", "Adding four nodes shortens the run time of a job that has only one task."], answer: [true,true,false],
    why: `<p>Ingat pembagian tugasnya: driver membagi dan mengumpulkan, executor menghitung.</p>
<ul>
<li><b>Lima executor bekerja bersamaan: Yes.</b> Enam node dikurangi satu untuk driver. Setiap node sisanya berisi satu executor.</li>
<li><b><code>collect()</code> mengirim semua baris ke driver: Yes.</b> Karena itu perintah ini berbahaya untuk hasil yang besar.</li>
<li><b>Menambah empat node mempercepat job dengan satu task: No.</b> Satu task tidak bisa dipecah lagi. Empat executor tambahan hanya menonton.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/spark-compute">halaman 1</a>, <a href="https://spark.apache.org/docs/latest/cluster-overview.html">halaman 2</a>, <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.collect.html">halaman 3</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Cara kerja Spark: driver, executor, node, cluster, dan task</b>.`,
  },
  {
    id: "fabric-02-13", kind: "multi", butir: ["1.1"], domain: 1,
    prompt: `<p>A Fabric workspace named WS1 contains 20 notebooks. Every notebook uses Workspace default as its environment.</p><p>All the notebooks must be able to import a PyPI package named great_expectations in every new Spark session. The solution must NOT require any changes to the notebooks.</p><p>Which two actions should you perform? Each correct answer presents part of the solution. Select two.</p>`,
    gist: "Dua puluh notebook memakai Workspace default. Bagaimana supaya semuanya punya library yang sama, tanpa mengubah satu notebook pun?",
    options: ["Create an environment, add great_expectations from PyPI, and then publish the environment.", "Attach the new environment to each notebook by using the Environment menu.", "In the workspace Spark settings, turn on Set default environment, and select the new environment.", "Add a cell that runs %pip install great_expectations at the top of each notebook.", "In the workspace Spark settings, turn on high concurrency mode for notebooks."], answer: [0,2],
    why: `<p>Dua petunjuk menentukan segalanya: “uses Workspace default” dan “must NOT require any changes to the notebooks”. Jadi library-nya harus datang dari sisi workspace.</p>
<p><b>Jawabannya: buat dan publish environment berisi library itu, lalu jadikan environment bawaan workspace.</b> Yang pertama menyediakan isinya. Yang kedua menyambungkannya ke semua notebook yang memakai Workspace default.</p>
<ul>
<li><b>Memasang environment ke tiap notebook</b>: hasilnya sama, tapi 20 notebook harus diubah. Itu dilarang.</li>
<li><b>Menambah sel <code>%pip install</code></b>: juga mengubah setiap notebook, dan library-nya hilang begitu sesi berakhir.</li>
<li><b>High concurrency mode</b>: membagi sesi, bukan menyediakan library.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/create-and-use-environment">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/library-management">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Environment: library, compute, dan Resources</b>.`,
  },
  {
    id: "fabric-02-14", kind: "match", butir: ["1.1"], domain: 1,
    prompt: `<p>Notebooks in a workspace use an environment named Env1. High concurrency mode is turned on.</p><p>You need to allow up to 12 notebooks to share one Spark session. You add the following Spark property to Env1, and then you save and publish Env1:</p><pre class="file"><code>[1] = [2]</code></pre><p>How should you complete the property? To answer, select the appropriate option for each number. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Satu sesi harus bisa menampung sampai 12 notebook. Nama property dan nilainya apa?",
    rows: ["[1]", "[2]"], choices: [`<code>spark.highConcurrency.max</code>`, `<code>spark.yarn.executor.decommission.enabled</code>`, `<code>12</code>`, `<code>5</code>`, `<code>true</code>`], answer: [0,2],
    why: `<p>Petunjuknya: “up to 12 notebooks to share one Spark session”. Batas bawaannya 5, dan bisa dinaikkan sampai 50 lewat satu Spark property.</p>
<ul>
<li><b>[1] <code>spark.highConcurrency.max</code></b>: inilah nama batas jumlah notebook per sesi.</li>
<li><b>[2] <code>12</code></b>: nilainya angka antara 2 dan 50, sesuai jumlah yang diminta.</li>
</ul>
<p>Pengecohnya: <code>spark.yarn.executor.decommission.enabled</code> mengatur apakah node yang jarang dipakai dilepas, dan nilainya <code>true</code> atau <code>false</code>. Angka <code>5</code> adalah nilai bawaan, jadi mengisinya tidak mengubah apa pun.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/high-concurrency-overview">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-02/23">Lima notebook, satu sesi</a>.`,
  },
  {
    id: "fabric-02-15", kind: "choice", butir: ["1.1"], domain: 1,
    prompt: `<p>Users of a Fabric workspace report that their Spark sessions end while they are in meetings. A session ends after 20 minutes if nobody runs a cell, and the users must then run all their cells again.</p><p>You need to keep idle interactive sessions alive for 60 minutes for all the notebooks in the workspace.</p><p>Which setting should you change?</p>`,
    gist: "Sesi berakhir setelah 20 menit menganggur. Bagaimana mengubahnya jadi 60 menit untuk semua notebook di workspace?",
    options: ["Spark session timeout on the Jobs tab", "Set maximum job lifetime on the Jobs tab", "The minimum number of nodes on the Pool tab", "For notebooks on the High concurrency tab"], answer: 0,
    why: `<p>Dua petunjuk: “idle” (menganggur) dan “for all the notebooks in the workspace”. Yang pertama menentukan jenis batasnya, yang kedua menentukan tempatnya.</p>
<p><b>Jawabannya: Spark session timeout di tab Jobs.</b> Bawaannya 20 menit, persis seperti yang dikeluhkan.</p>
<ul>
<li><b>Set maximum job lifetime</b>: tetangganya di tab yang sama, jadi gampang tertukar. Batas ini menghitung lama jalan, bukan lama menganggur. Kalau diisi 60 menit, job yang sibuk pun dibatalkan.</li>
<li><b>Node paling sedikit</b>: menentukan tenaga awal, bukan umur sesi.</li>
<li><b>High concurrency untuk notebook</b>: membuat beberapa notebook berbagi sesi. Batas menganggurnya tetap.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/workspace-admin-settings">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Spark session, Spark pool, dan biaya sesi</b>.`,
  },
  {
    id: "fabric-02-16", kind: "choice", butir: ["1.1"], domain: 1,
    prompt: `<p>A Fabric workspace named WS1 is assigned to a capacity named Cap1. User1 is an Admin of WS1, but User1 cannot create a custom Spark pool in WS1.</p><p>You need to ensure that User1 can create custom Spark pools in WS1.</p><p>What should you do?</p>`,
    gist: "User1 sudah Admin workspace, tapi tidak bisa membuat custom Spark pool. Apa yang harus dibuka?",
    options: ["Ask an admin of Cap1 to turn on Customized workspace pools in the capacity settings.", "Turn on Customize compute configuration for items on the Pool tab of the WS1 settings.", "Create an environment in WS1, and then select Large nodes in the Compute section.", "Move WS1 to a larger SKU, and then select New Pool on the Pool tab of the WS1 settings."], answer: 0,
    why: `<p>Petunjuknya: User1 sudah Admin workspace tapi tetap tidak bisa. Kalau peran tertinggi di workspace tidak cukup, penghalangnya ada satu tingkat di atasnya, yaitu capacity.</p>
<p><b>Jawabannya: admin capacity menyalakan Customized workspace pools.</b> Bawaannya memang menyala, jadi rupanya ada yang pernah mematikannya.</p>
<ul>
<li><b>Customize compute configuration for items</b>: namanya mirip sekali. Pilihan ini mengizinkan compute diatur lewat environment, bukan membuat pool baru.</li>
<li><b>Environment dengan node Large</b>: environment hanya bisa memilih pool yang sudah ada.</li>
<li><b>SKU yang lebih besar</b>: menambah tenaga, tidak menambah izin.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/create-custom-spark-pools">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/workspace-admin-settings">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Pengaturan Spark di tingkat capacity</b>.`,
  },
  {
    id: "fabric-02-17", kind: "choice", butir: ["1.1"], domain: 1,
    prompt: `<p>A pipeline runs eight notebooks at the same time. High concurrency mode for pipelines is turned on in the workspace, and the limit of notebooks per session has the default value.</p><p>All the notebooks use the same default lakehouse, environment, and compute. Every notebook step has the following advanced setting:</p><pre class="file"><code>Session tag: nightly</code></pre><p>How many Spark sessions does Fabric start for the eight notebooks?</p>`,
    gist: "Delapan notebook berjalan bersamaan dengan tanda sesi yang sama dan batas bawaan. Berapa sesi Spark yang dibuat?",
    options: ["1", "2", "5", "8"], answer: 1,
    why: `<p>Dua petunjuk: tandanya sama, dan “the default value”. Tanda yang sama membuat mereka satu kelompok. Batas bawaan menentukan berapa yang muat di satu sesi.</p>
<p><b>Jawabannya: 2 sesi.</b> Satu sesi menampung paling banyak 5 notebook. Sesi pertama berisi 5, sesi kedua berisi 3.</p>
<ul>
<li><b>1</b>: benar kalau batasnya sudah dinaikkan lewat <code>spark.highConcurrency.max</code>, misalnya ke 10.</li>
<li><b>5</b>: itu jumlah notebook per sesi, bukan jumlah sesinya.</li>
<li><b>8</b>: itu yang terjadi tanpa high concurrency mode, satu sesi untuk tiap notebook.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/configure-high-concurrency-session-notebooks-in-pipelines">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/high-concurrency-overview">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>High concurrency mode untuk notebook di Pipeline</b>.`,
  },
  {
    id: "fabric-02-18", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>You connect to the SQL analytics endpoint of a lakehouse named LH1 and run the following statement. The statement fails.</p><pre class="sql"><code>UPDATE orders
SET status = 'paid'
WHERE order_id = 1005;</code></pre><p>You have the Admin role in the workspace, and SELECT statements on the same table succeed.</p><p>You need to update the row. The table must remain in LH1.</p><p>What should you do?</p>`,
    gist: "UPDATE lewat SQL analytics endpoint gagal, padahal kamu Admin dan SELECT berhasil. Bagaimana mengubah barisnya tanpa memindahkan tabel?",
    options: ["Run the statement as Spark SQL in a notebook that is attached to LH1.", "Save the statement in the endpoint, and then run it again as a saved query.", "Create a warehouse in the workspace, and run the statement there against LH1.", "Refresh the endpoint so that the table is detected again, and rerun the statement."], answer: 0,
    why: `<p>Petunjuknya: kamu Admin dan <code>SELECT</code> berhasil. Berarti ini bukan soal izin. Endpoint milik lakehouse memang hanya untuk membaca.</p>
<p><b>Jawabannya: jalankan sebagai Spark SQL di notebook.</b> Kalimatnya sama persis, hanya pintunya yang berbeda. Spark boleh menulis ke tabel lakehouse.</p>
<ul>
<li><b>Menyimpan kuerinya dulu</b>: menyimpan perintah boleh, tapi menjalankannya tetap lewat pintu yang hanya-baca.</li>
<li><b>Lewat warehouse</b>: warehouse bisa menulis ke tabelnya sendiri. Tabel milik lakehouse tetap hanya bisa dibaca dari sana.</li>
<li><b>Menyegarkan endpoint</b>: berguna kalau ada tabel yang belum muncul. Di sini tabelnya sudah terlihat.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-sql-analytics-endpoint">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-overview">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>SQL analytics endpoint yang hanya-baca</b>.`,
  },
  {
    id: "fabric-02-19", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>You have a tested PySpark file named daily_orders.py. The file reads a date from its first command line argument and writes the results to a lakehouse.</p><p>You need to run the file in Fabric every night as a batch job. You must be able to pass a date without changing the file.</p><p>Which item should you create?</p>`,
    gist: "Berkas .py sudah jadi dan teruji. Item apa yang bisa menjalankannya tiap malam sambil mengirim tanggal?",
    options: ["A Spark job definition that uses daily_orders.py as the main definition file", "An environment that includes daily_orders.py in the Resources section", "A shortcut in the Files folder that points to the location of daily_orders.py", "A custom live pool that keeps a cluster ready for daily_orders.py every night"], answer: 0,
    why: `<p>Petunjuknya: “a tested PySpark file”, “every night as a batch job”, dan “first command line argument”. Tiga-tiganya ada di layar yang sama.</p>
<p><b>Jawabannya: Spark job definition.</b> Berkasnya menjadi Main definition file, tanggalnya diisi di Command line arguments, dan jadwalnya diatur di item itu juga.</p>
<ul>
<li><b>Environment</b>: menyimpan berkas supaya bisa dibaca notebook. Environment tidak menjalankan apa pun.</li>
<li><b>Shortcut</b>: hanya penunjuk ke berkas.</li>
<li><b>Custom live pool</b>: menyiapkan cluster, dan hanya untuk notebook. Spark job definition pun tidak didukung di sana.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/spark-job-definition">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/create-spark-job-definition">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-02/28">Skrip yang sama, tanggalnya ganti tiap malam</a>.`,
  },
  {
    id: "fabric-02-20", kind: "choice", butir: ["1.1"], domain: 1,
    prompt: `<p>A Fabric workspace named WS1 uses a managed virtual network. The default pool of WS1 is the starter pool. The notebooks do not use additional libraries.</p><p>Users report that every Spark session takes between two and five minutes to start, at any time of the day.</p><p>What is the cause?</p>`,
    gist: "Workspace memakai jaringan virtual terkelola. Kenapa setiap sesi butuh 2–5 menit, padahal pool bawaannya starter pool?",
    options: ["Starter pools are not supported with managed virtual networks, so each cluster is created on demand.", "The starter pool has reached its maximum number of nodes, so each new session must wait in the queue.", "The Spark session timeout is too short, so Fabric must install the libraries again for each new session.", "The starter pool uses Medium nodes, and only larger nodes can start a session within a few seconds."], answer: 0,
    why: `<p>Petunjuknya: “managed virtual network” dan “at any time of the day”. Lambatnya menetap, jadi cari penyebab yang juga menetap.</p>
<p><b>Jawabannya: starter pool tidak didukung di jaringan seperti itu.</b> Fabric harus membuat cluster baru untuk setiap sesi, dan itu makan 2–5 menit.</p>
<ul>
<li><b>Node sudah maksimum</b>: batas node mengatur seberapa besar satu cluster bisa tumbuh. Bukan itu yang membuat semua sesi lambat sepanjang hari.</li>
<li><b>Batas waktu sesi terlalu pendek</b>: sesi jadi lebih sering dimulai, tapi tidak ada library tambahan yang perlu dipasang.</li>
<li><b>Butuh node lebih besar</b>: terbalik. Justru Medium di starter pool yang biasanya siap dalam hitungan detik.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/spark-compute">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Apa saja yang membuat sesi Spark lama dimulai</b>.`,
  },
  {
    id: "fabric-02-21", kind: "match", butir: ["1.1"], domain: 1,
    prompt: `<p>You plan to configure the starter pool for workspaces that are assigned to different Fabric capacities.</p><p>What is the maximum number of nodes that you can set for the starter pool in each capacity? To answer, select the appropriate number for each SKU. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Berapa node paling banyak yang bisa diatur untuk starter pool di F8, F16, F64, dan F128?",
    rows: ["F8", "F16", "F64", "F128"], choices: ["2", "4", "10", "16", "32", "64"], answer: [0,1,3,4],
    why: `<p>Tidak perlu hafal, cukup hitung: angka SKU × 2 = vCore Spark, lalu dibagi 8 karena starter pool memakai node Medium.</p>
<ul>
<li><b>F8</b>: 8 × 2 = 16 vCore, dibagi 8 = 2 node.</li>
<li><b>F16</b>: 32 ÷ 8 = 4 node. Bawaannya 3, jadi masih bisa dinaikkan satu.</li>
<li><b>F64</b>: 128 ÷ 8 = 16 node. Pengecohnya angka 10, karena itu nilai bawaannya, bukan maksimum.</li>
<li><b>F128</b>: 256 ÷ 8 = 32 node.</li>
</ul>
<p>Jalan pintas: node maksimum sama dengan angka SKU dibagi 4.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/configure-starter-pools">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Batas node starter pool untuk setiap SKU</b>.`,
  },
  {
    id: "fabric-02-22", kind: "yesno", butir: ["1.1"], domain: 1,
    prompt: `<p>Running Spark jobs use all the available compute of an F32 capacity. Ten jobs are already waiting in the queue.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Capacity F32 penuh dan 10 job sudah antre. Apa yang terjadi pada notebook interaktif, notebook dari pipeline, dan job yang terlalu lama menunggu?",
    statements: ["If a user runs a notebook interactively, the notebook job is added to the queue.", "If a pipeline runs a notebook, the notebook job is added to the queue.", "A job that is still in the queue after 24 hours must be submitted again."], answer: [false,true,true],
    why: `<p>Tanyakan dulu: siapa yang mengirim, dan apakah antreannya masih punya tempat? Batas antrean F32 adalah 32 job, jadi 10 job belum penuh.</p>
<ul>
<li><b>Notebook interaktif masuk antrean: No.</b> Ada orang yang menunggu di layar, jadi Fabric langsung menolak dengan kode 430.</li>
<li><b>Notebook dari Pipeline masuk antrean: Yes.</b> Job seperti ini menunggu giliran, lalu dijalankan otomatis.</li>
<li><b>Setelah 24 jam harus dikirim ulang: Yes.</b> Antrean punya masa berlaku. Job yang lewat masanya dikeluarkan dan tidak dicoba lagi.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/spark-job-concurrency-and-queueing">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/job-queueing-for-fabric-spark">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Antrean job Spark saat capacity penuh (kode 430)</b>.`,
  },
  {
    id: "fabric-02-23", kind: "choice", butir: ["1.1"], domain: 1,
    prompt: `<p>A workspace is assigned to an F32 capacity that can temporarily use up to 192 Spark vCores. The workspace uses a starter pool that has a minimum of one node and a maximum of eight nodes.</p><p>Every night, a schedule starts 12 Spark job definitions at the same time. Only three of them run immediately. The others wait in the queue, even though most of the jobs are small.</p><p>You need to increase the number of jobs that start immediately. The solution must NOT change the capacity.</p><p>What should you do in the workspace Spark settings?</p>`,
    gist: "Dua belas job dikirim bersamaan, tapi hanya tiga yang langsung jalan. Pengaturan mana yang membuat lebih banyak job bisa mulai?",
    options: ["Clear Reserve maximum cores for active Spark jobs on the Jobs tab.", "Increase the maximum number of nodes of the starter pool on the Pool tab.", "Turn on high concurrency mode for notebooks on the High concurrency tab.", "Increase the Spark session timeout on the Jobs tab to more than 20 minutes."], answer: 0,
    why: `<p>Hitung angka tiganya. Delapan node Medium = 64 vCore, dan 192 ÷ 64 = 3. Jadi setiap job sedang menyisihkan kebutuhan <b>paling banyak</b>. Itu tanda Reserve maximum cores menyala.</p>
<p><b>Jawabannya: matikan Reserve maximum cores for active Spark jobs.</b> Fabric kembali ke cara bawaan, optimistic job admission. Setiap job hanya menyisihkan satu node (8 vCore), jadi 12 job cuma butuh 96 vCore.</p>
<ul>
<li><b>Menaikkan node paling banyak</b>: dengan cara menyisihkan yang sekarang, tiap job malah memegang lebih banyak. Di F32 angkanya juga sudah mentok di 8.</li>
<li><b>High concurrency untuk notebook</b>: yang dijalankan Spark job definition, bukan notebook.</li>
<li><b>Batas waktu sesi</b>: tidak ada hubungannya dengan berapa job yang boleh mulai.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/job-admission-management">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/workspace-admin-settings">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Optimistic job admission dan Reserve maximum cores</b>.`,
  },
  {
    id: "fabric-02-24", kind: "choice", butir: ["1.1"], domain: 1,
    prompt: `<p>You add a custom library named shipping.jar to a Fabric environment. A Spark job definition will use the environment in production.</p><p>Every run must use the same library snapshot.</p><p>Which option should you use to add the library?</p>`,
    gist: "Berkas .jar dipakai Spark job definition di produksi, dan isinya harus sama di setiap run. Cara menambahkannya yang mana?",
    options: ["Full mode", "Quick mode", "Inline installation", "The Resources section"], answer: 0,
    why: `<p>Ada tiga petunjuk, dan satu saja sebenarnya sudah cukup: “.jar”, “Spark job definition”, dan “the same library snapshot”.</p>
<p><b>Jawabannya: Full mode.</b> Salinan library dibuat sekali saat publish, lalu dipakai sama persis di setiap sesi. Mode ini mendukung semua sumber dan semua jenis pekerjaan.</p>
<ul>
<li><b>Quick mode</b>: publish-nya cuma 5 detik, tapi tidak mendukung <code>.jar</code> dan tidak mendukung Spark job definition.</li>
<li><b>Inline installation</b>: dipasang dari sel notebook dan hanya hidup selama satu sesi.</li>
<li><b>Resources</b>: tempat berkas kecil yang dibaca notebook. Berkas di sana tidak otomatis dipasang sebagai library.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/environment-manage-library">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/library-management">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Quick mode dan Full mode saat publish library</b>.`,
  },
  {
    id: "fabric-02-25", kind: "order", butir: ["1.1"], domain: 1,
    prompt: `<p>A workspace on an F64 capacity uses only the starter pool. Customize compute configuration for items is turned on. The workspace has a published environment named Env1.</p><p>Analysts need notebook sessions that use Large nodes and start in about five seconds every weekday morning. You have the Admin role in the workspace.</p><p>You need to configure a custom live pool for Env1.</p><p>Which four actions should you perform in sequence?</p>`,
    gist: "Workspace baru punya starter pool. Apa urutan langkah supaya notebook dengan node Large siap dalam sekitar lima detik setiap pagi kerja?",
    options: ["Create a custom Spark pool that uses Large nodes in the workspace Spark settings.", "Open the Compute section of Env1, and select the custom Spark pool.", "Turn on Live pool, and define a live pool schedule that starts before the analysts arrive.", "Save and publish Env1.", "Open the Compute section of Env1, and select the starter pool.", "Create a Spark job definition that runs every morning to keep the cluster active."], answer: [0,1,2,3],
    why: `<p>Live pool selalu berdiri di atas dua hal: custom Spark pool dan environment. Env1 sudah ada, jadi yang kurang pool-nya.</p>
<ol>
<li><b>Buat custom Spark pool berukuran Large.</b> Hanya Admin workspace yang bisa.</li>
<li><b>Pilih pool itu di bagian Compute milik Env1.</b></li>
<li><b>Nyalakan Live pool dan isi jadwalnya.</b> Jadwal wajib. Mulainya dibuat lebih awal, sekitar 60–90 menit, supaya cluster sempat dipanaskan.</li>
<li><b>Save lalu Publish.</b> Sebelum di-publish, semua itu baru draf.</li>
</ol>
<p>Dua langkah lain adalah pengecoh:</p>
<ul>
<li><b>Memilih starter pool</b>: starter pool tidak bisa dijadikan live pool, dan ukurannya selalu Medium.</li>
<li><b>Spark job definition tiap pagi</b>: jenis itu tidak didukung live pool, dan cluster-nya tidak otomatis dipakai notebook analis.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/custom-live-pools-configure">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/custom-live-pools-overview">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Custom live pool: cluster yang dipanaskan menurut jadwal</b>.`,
  },
  {
    id: "fabric-02-26", kind: "yesno", butir: ["1.1"], domain: 1,
    prompt: `<p>An Admin turns on Set maximum job lifetime in a Fabric workspace and sets the value to four hours. The other Spark settings have their default values.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Batas umur job diisi empat jam. Mana yang dibatalkan, mana yang tidak, dan apa yang terjadi pada sesi yang menganggur?",
    statements: ["A scheduled notebook run that is still processing data after four hours is canceled.", "A lakehouse table maintenance operation that Fabric manages is canceled after four hours.", "An interactive notebook session that is idle stays active for four hours."], answer: [true,false,false],
    why: `<p>Bedakan dua batas: lama <b>berjalan</b> (yang baru dinyalakan) dan lama <b>menganggur</b> (Spark session timeout, masih 20 menit).</p>
<ul>
<li><b>Notebook terjadwal dibatalkan setelah empat jam: Yes.</b> Job itu dikirim pengguna lewat jadwal. Sedang sibuk pun tetap dibatalkan.</li>
<li><b>Perawatan tabel yang diurus Fabric dibatalkan: No.</b> Itu pekerjaan sistem, jadi dibiarkan sampai selesai.</li>
<li><b>Sesi menganggur bertahan empat jam: No.</b> Batas umur job tidak memperpanjang apa pun. Sesi menganggur tetap berakhir setelah 20 menit.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/workspace-admin-settings">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Set maximum job lifetime</b>.`,
  },
  {
    id: "fabric-02-27", kind: "choice", butir: ["1.1"], domain: 1,
    prompt: `<p>A notebook named NB1 uses Workspace default as its environment. The Set default environment option is turned off. NB1 has an active Spark session.</p><p>An Admin changes the runtime of the workspace from Runtime 1.3 to Runtime 2.0 and saves the change. When you run a cell in NB1, the cell still uses Runtime 1.3.</p><p>You need to ensure that NB1 uses Runtime 2.0.</p><p>What should you do?</p>`,
    gist: "Runtime workspace sudah diganti, tapi NB1 masih memakai versi lama. Apa yang harus dilakukan?",
    options: ["Stop the current Spark session of NB1, and then start a new session.", "Add a %%pyspark magic command to the first line of each cell in NB1.", "Change the default pool of the workspace to a custom Spark pool.", "Turn on Set default environment, and keep the current session active."], answer: 0,
    why: `<p>Petunjuknya: “has an active Spark session”. Runtime dipilih saat sesi dibuat, dan tidak diganti di tengah jalan.</p>
<p><b>Jawabannya: hentikan sesi NB1, lalu mulai yang baru.</b> Sesi berikutnya langsung memakai Runtime 2.0.</p>
<ul>
<li><b><code>%%pyspark</code></b>: menentukan bahasa sel, bukan versi runtime.</li>
<li><b>Mengganti pool</b>: menentukan komputernya. Versi runtime tidak ikut.</li>
<li><b>Set default environment dengan sesi lama tetap hidup</b>: perubahan environment juga baru berlaku di sesi berikutnya, jadi masalahnya sama.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/runtime">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/create-and-use-environment">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Spark runtime: isi, pilihan versi, dan cara menggantinya</b>.`,
  },
  {
    id: "fabric-02-28", kind: "choice", butir: ["1.1"], domain: 1,
    prompt: `<p>You are an admin of a Fabric capacity that hosts 12 workspaces.</p><p>All the workspaces must use the same Spark node size. Workspace Admins must NOT be able to select the starter pool or to create their own pools. The solution must minimize administrative effort.</p><p>What should you do?</p>`,
    gist: "Dua belas workspace harus memakai ukuran node yang sama. Starter pool tidak boleh bisa dipilih, dan Admin workspace tidak boleh membuat pool sendiri. Cara paling hemat tenaga apa?",
    options: ["In the capacity settings, disable the starter pool and Customized workspace pools, and create a capacity pool.", "In each workspace, create a custom Spark pool that uses the same node size, and set it as the default pool of the workspace.", "In each workspace, turn off Customize compute configuration for items on the Pool tab of the Spark settings.", "In one workspace, create an environment, and share it with the users of all the workspaces."], answer: 0,
    why: `<p>Petunjuknya: “admin of a Fabric capacity”, “12 workspaces”, dan “minimize administrative effort”. Aturan untuk semua workspace sebaiknya dipasang satu kali, di tingkat capacity.</p>
<p><b>Jawabannya: di pengaturan capacity, matikan starter pool dan Customized workspace pools, lalu buat capacity pool.</b> Tiga langkah itu saling melengkapi. Starter pool hilang dari pilihan, Admin workspace tidak bisa membuat pool sendiri, dan pool buatanmu muncul di semua workspace.</p>
<ul>
<li><b>Custom Spark pool di tiap workspace</b>: harus diulang 12 kali. Admin workspace juga masih bisa memilih starter pool lagi atau membuat pool lain.</li>
<li><b>Mematikan Customize compute configuration for items</b>: orang jadi tidak bisa mengatur compute lewat environment, tapi Admin workspace tetap bebas memilih dan membuat pool.</li>
<li><b>Satu environment dibagikan</b>: pemakaiannya tergantung kemauan tiap orang, dan bagian compute dari environment workspace lain diabaikan.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/capacity-settings-management">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/create-and-use-environment">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-02/27">Starter Pool hilang dari daftar pilihan</a>.`,
  },
  {
    id: "fabric-02-29", kind: "match", butir: ["1.1"], domain: 1,
    prompt: `<p>You are an Admin of a Fabric workspace. You must meet several requirements by using the Spark settings of the workspace.</p><p>Which tab should you use for each requirement? To answer, select the appropriate tab for each requirement. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Lima kebutuhan, empat tab di Spark settings. Pasangkan.",
    rows: ["Cancel user jobs that run for more than six hours.", "Use Runtime 2.0 for notebooks that do not select an environment.", "Use a custom Spark pool for notebooks that do not select a pool.", "Allow the notebooks that a pipeline runs to share Spark sessions.", "End interactive sessions that are idle for 45 minutes."], choices: ["Pool", "Environment", "Jobs", "High concurrency"], answer: [2,1,0,3,2],
    why: `<p>Pegangannya: Pool soal komputernya, Environment soal versi dan library, Jobs soal aturan jalan, High concurrency soal berbagi sesi.</p>
<ul>
<li><b>Membatalkan job lebih dari enam jam: Jobs</b>, lewat Set maximum job lifetime.</li>
<li><b>Runtime 2.0 sebagai bawaan: Environment.</b> Banyak yang mencarinya di Pool, padahal pilihan versinya ada di sini.</li>
<li><b>Custom Spark pool sebagai bawaan: Pool</b>, lewat Default pool for workspace.</li>
<li><b>Notebook di Pipeline berbagi sesi: High concurrency</b>, lewat For pipeline running multiple notebooks.</li>
<li><b>Mengakhiri sesi yang menganggur 45 menit: Jobs</b>, lewat Spark session timeout. Tab ini memang dipakai dua kali.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/workspace-admin-settings">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/runtime">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-02/25">Lima permintaan dalam sehari. Bukanya tab mana?</a>.`,
  },
  {
    id: "fabric-02-30", kind: "match", butir: ["2.9"], domain: 2,
    prompt: `<p>A lakehouse table named orders contains five rows. Three of the rows have the status paid.</p><p>You need to display only the paid orders in a notebook. You write the following code:</p><pre class="py"><code>orders = spark.[1]("orders")
paid = orders.[2](orders.status == "paid")
paid.show()</code></pre><p>How should you complete the code? To answer, select the appropriate option for each number. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Lengkapi kode yang membaca tabel orders, lalu mengambil pesanan yang sudah dibayar saja.",
    rows: ["[1]", "[2]"], choices: [`<code>read.table</code>`, `<code>filter</code>`, `<code>collect</code>`, `<code>count</code>`], answer: [0,1],
    why: `<p>Baca kodenya sebagai kalimat: ambil tabel, saring barisnya, tampilkan.</p>
<ul>
<li><b>[1] <code>read.table</code></b>: membaca tabel berdasarkan namanya.</li>
<li><b>[2] <code>filter</code></b>: menyimpan hanya baris yang memenuhi syarat di dalam kurung. Tanda <code>==</code> berarti membandingkan.</li>
</ul>
<p>Dua pilihan lain meminta hasil, bukan menyusun langkah. <code>collect</code> menarik semua baris ke driver, dan <code>count</code> hanya menghitung jumlahnya. Keduanya tidak menerima syarat di dalam kurung.</p>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.filter.html">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-notebook-explore">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Membaca kode PySpark pertama: filter, show, dan collect</b>.`,
  },
  {
    id: "fabric-02-31", kind: "choice", butir: ["1.1"], domain: 1,
    prompt: `<p>A Spark job on an F64 capacity fails because one part of the data needs about 100 GB of memory in a single executor. The job uses the starter pool.</p><p>You need to ensure that the job has enough memory. The solution must use the smallest node size that meets the requirement.</p><p>Which compute should you use?</p>`,
    gist: "Satu potongan data butuh sekitar 100 GB di satu executor. Compute mana yang cukup, dengan ukuran node sekecil mungkin?",
    options: ["A custom Spark pool that uses Large nodes", "A custom Spark pool that uses Medium nodes", "A custom Spark pool that uses X-Large nodes", "The starter pool with the maximum set to 16 nodes"], answer: 0,
    why: `<p>Petunjuknya: “in a single executor”. Yang dibutuhkan memori per node, bukan total memori. Satu node berisi satu executor.</p>
<p><b>Jawabannya: custom Spark pool berukuran Large.</b> Satu node Large punya 128 GB, ukuran pertama yang melewati 100 GB.</p>
<ul>
<li><b>Medium</b>: hanya 64 GB, sama dengan starter pool yang sekarang gagal.</li>
<li><b>X-Large</b>: 256 GB memang cukup, tapi soal meminta ukuran terkecil yang memenuhi.</li>
<li><b>Starter pool dengan 16 node</b>: total memorinya besar, tapi tiap executor tetap terkurung di 64 GB.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/spark-compute">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/create-custom-spark-pools">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Ukuran node dan cara membuat custom Spark pool</b>.`,
  },
  {
    id: "fabric-02-32", kind: "choice", butir: ["2.9"], domain: 2,
    prompt: `<p>A notebook in a workspace named WS1 has a default lakehouse named LH1. Another workspace, named WS2, contains a lakehouse named LH2. Both lakehouses have schemas enabled.</p><p>LH2 contains a table named orders in a schema named sales. You have permission to read the table.</p><p>You need to query the table from the notebook by using Spark SQL. The solution must NOT copy data or change the default lakehouse.</p><p>Which table name should you use in the FROM clause?</p>`,
    gist: "Tabelnya ada di workspace, lakehouse, dan schema lain. Nama seperti apa yang ditulis setelah FROM?",
    options: [`<code>WS2.LH2.sales.orders</code>`, `<code>LH2.sales.orders</code>`, `<code>sales.LH2.WS2.orders</code>`, `<code>sales.orders</code>`], answer: 0,
    why: `<p>Hitung berapa hal yang berbeda dari notebook: workspace-nya beda, lakehouse-nya beda, schema-nya juga harus disebut. Jadi semua bagian nama perlu ditulis.</p>
<p><b>Jawabannya: <code>WS2.LH2.sales.orders</code>.</b> Urutannya dari yang paling besar ke yang paling kecil: workspace, lakehouse, schema, tabel.</p>
<ul>
<li><b><code>LH2.sales.orders</code></b>: tanpa nama workspace, Spark mencari LH2 di workspace notebook, yaitu WS1.</li>
<li><b><code>sales.LH2.WS2.orders</code></b>: bagiannya lengkap, urutannya terbalik.</li>
<li><b><code>sales.orders</code></b>: dicari di default lakehouse, yaitu LH1.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-schemas">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Lakehouse schema: mengelompokkan tabel</b>.`,
  },
  {
    id: "fabric-02-33", kind: "choice", butir: ["1.1"], domain: 1,
    prompt: `<p>A workspace on an F64 capacity uses the starter pool with its default settings. A nightly notebook has enough tasks for 15 nodes, but the cluster never uses more than 10 nodes. No other Spark jobs run at night.</p><p>You need to allow the cluster to use up to 15 nodes. The solution must keep the starter pool as the default pool and must NOT increase the cost of the capacity.</p><p>What should you do?</p>`,
    gist: "Starter pool di F64 berhenti di 10 node, padahal pekerjaannya cukup untuk 15. Apa yang diubah tanpa menambah biaya capacity?",
    options: ["Edit the details of the starter pool, and increase the maximum number of nodes.", "Move the workspace to an F128 capacity, which has a higher default number of nodes.", "Turn off Autoscale for the starter pool so that all the available nodes are used.", "Create a custom Spark pool that uses Small nodes, and set it as the default pool."], answer: 0,
    why: `<p>Petunjuknya: “default settings” dan berhenti persis di 10. Mulai F64, 10 adalah batas bawaan starter pool, bukan batas tertingginya.</p>
<p><b>Jawabannya: naikkan batas node lewat ikon pensil di Pool details.</b> Di F64 batasnya bisa digeser sampai 16, jadi 15 masih muat.</p>
<ul>
<li><b>Pindah ke F128</b>: biayanya naik, dan angka bawaannya tetap 10. Jadi masalahnya pun belum selesai.</li>
<li><b>Mematikan Autoscale</b>: jumlah node menjadi tetap. Batas atasnya tidak ikut hilang.</li>
<li><b>Custom Spark pool berukuran Small</b>: starter pool tidak lagi menjadi bawaan, padahal itu syaratnya.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/configure-starter-pools">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Autoscale dan dynamic allocation</b>.`,
  },
];
