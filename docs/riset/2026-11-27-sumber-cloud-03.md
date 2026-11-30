# Catatan sumber bab cloud-03 (Spark dan PySpark)

Diverifikasi 27 Nov 2026 dengan WebFetch ke situs dokumentasi resmi (Context7 tidak dipakai, sesuai persetujuan pemilik kursus). Dokumentasi Spark "latest" = Spark 4.3.0. Angka data TokoKita dihitung dengan `node tools/query.mjs` dan Pyodide (`pandas` 3.0.2).

Singkatan URL:
- S = https://spark.apache.org/docs/latest/
- API = https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/
- F = https://learn.microsoft.com/en-us/fabric/data-engineering/

| Klaim (singkat) | URL resmi | Status |
|---|---|---|
| Spark adalah mesin analitik terpadu untuk pengolahan data berskala besar; versi docs 4.3.0 | S (index) | cocok |
| Spark bisa dipakai dengan SQL dan Scala selain Python | S (index: "When using the Scala API"); S + sql-getting-started.html | ditulis ulang (awalnya "SQL, Scala, Java, R"; dipersempit ke yang tertulis) |
| pandas untuk analisis di memori; data lebih besar dari memori sulit; beberapa operasi membuat salinan | https://pandas.pydata.org/docs/user_guide/scale.html | cocok |
| Driver = proses yang menjalankan main() dan membuat SparkContext; mengirim task ke executor | S + cluster-overview.html | cocok |
| Executor = proses di worker node, menjalankan task, menyimpan data di memori/disk; tiap aplikasi punya executor sendiri | S + cluster-overview.html | cocok |
| Cluster manager: standalone, YARN, Kubernetes | S + cluster-overview.html | cocok |
| Job dipicu aksi, dibagi menjadi stage; task = satuan kerja ke satu executor | S + cluster-overview.html | cocok |
| Satu task per partisi; 2–4 partisi per CPU | S + rdd-programming-guide.html | cocok |
| `local[*]` = thread sebanyak inti logis | S + submitting-applications.html | cocok |
| SparkSession = entry point PySpark; `SparkSession.builder.appName(...).getOrCreate()` | S + api/python/getting_started/quickstart_df.html; S + sql-getting-started.html | cocok |
| CSV `header`, `inferSchema` bawaan false; inferSchema butuh satu kali baca tambahan; bisa beri `schema` | S + sql-data-sources-csv.html; API + pyspark.sql.DataFrameReader.csv.html | cocok; kalimat "tanpa inferSchema semua kolom teks" dihapus (tidak tertulis) |
| Jalur CSV boleh satu berkas atau folder berkas | S + sql-data-sources-csv.html | cocok |
| Parquet menyimpan skema | S + sql-data-sources-parquet.html | cocok |
| `show(n)` bawaan 20 baris, sel rata kanan | API + pyspark.sql.DataFrame.show.html | cocok |
| `count()` = jumlah baris DataFrame | API + pyspark.sql.DataFrame.count.html | cocok |
| `withColumn` mengembalikan DataFrame baru, menambah/mengganti kolom; dipanggil berulang di loop membuat rencana besar, pakai `select` | API + pyspark.sql.DataFrame.withColumn.html | cocok |
| Transformasi lawan aksi; semua transformasi lazy; contoh map lalu reduce hanya mengirim hasil reduce | S + rdd-programming-guide.html | cocok |
| DataFrame PySpark dievaluasi lazy; komputasi mulai saat aksi seperti collect() | S + api/python/getting_started/quickstart_df.html | cocok |
| show() termasuk aksi | turunan dari definisi aksi (meminta hasil) + quickstart | ditulis sebagai bagian dari definisi aksi |
| `explain()` mencetak rencana untuk debugging | API + pyspark.sql.DataFrame.explain.html | ditulis ulang (awalnya "tanpa menjalankannya", tidak tertulis) |
| `collect()`/`toPandas()` membawa semua data ke driver, bisa out-of-memory; pakai `take()`/`tail()` | S + api/python/getting_started/quickstart_df.html | cocok |
| `GroupedData.agg` dengan fungsi bawaan; contoh docs memakai `from pyspark.sql import functions as sf` | API + pyspark.sql.GroupedData.agg.html | cocok |
| `sf.sum`, `sf.count`, `sf.count_distinct`, `sf.col`, `Column.alias` | API + pyspark.sql.functions.sum.html, .count.html, .count_distinct.html, .col.html, pyspark.sql.Column.alias.html | cocok (`sf.count("order_id")` memakai nama kolom string; contoh docs memakai Column) |
| `join(other, on, how)`: how bawaan inner; nilai left, right, full, semi, anti, dll.; on string = kolom harus ada di kedua sisi | API + pyspark.sql.DataFrame.join.html | cocok |
| `sort("a", ascending=False)` | API + pyspark.sql.DataFrame.orderBy.html | cocok |
| Shuffle = distribusi ulang data antarpartisi, menyalin antar-executor/mesin; mahal (disk I/O, serialisasi, jaringan); dipicu repartition, operasi per kunci, join | S + rdd-programming-guide.html | cocok |
| `repartition` membagi ulang (hash partitioned) | API + pyspark.sql.DataFrame.repartition.html | cocok |
| `spark.sql.shuffle.partitions` bawaan 200 untuk join/agregasi | S + sql-performance-tuning.html | cocok |
| AQE aktif bawaan sejak 3.2.0; menggabungkan partisi pasca-shuffle | S + sql-performance-tuning.html | cocok |
| `spark.sql.autoBroadcastJoinThreshold` bawaan 10 MB; tabel disalin ke semua worker node; hint tidak dijamin dipakai | S + sql-performance-tuning.html | cocok |
| `sf.broadcast(df)` menandai DataFrame cukup kecil untuk broadcast join | API + pyspark.sql.functions.broadcast.html | cocok |
| "Saring/pilih kolom sebelum shuffle supaya data dipindah lebih sedikit" | turunan logis dari definisi shuffle | ditulis sebagai saran |
| DataFrame dan Spark SQL berbagi mesin eksekusi; `createOrReplaceTempView` + `spark.sql` | S + api/python/getting_started/quickstart_df.html; S + sql-getting-started.html | cocok |
| Temp view berlingkup sesi, hilang saat sesi berakhir | S + sql-getting-started.html | cocok |
| Temp view tidak menyimpan isi (saveAsTable yang "materialize") | S + sql-data-sources-load-save-functions.html | cocok |
| Save mode errorifexists (bawaan), append, overwrite, ignore; tidak memakai penguncian dan tidak atomic; overwrite menghapus data lama dulu | S + sql-data-sources-load-save-functions.html; API + pyspark.sql.DataFrameWriter.mode.html | cocok ("data lama bisa sudah terhapus kalau gagal" = turunan dari dua kalimat itu) |
| `partitionBy` membuat struktur folder (partition discovery `kolom=nilai`), kurang cocok untuk kolom dengan banyak nilai unik | S + sql-data-sources-load-save-functions.html; S + sql-data-sources-parquet.html | cocok; kalimat "pembaca cukup membuka satu subfolder" dihapus (tidak diperiksa) |
| `pip install pyspark`; Python 3.11+; Java 17+ dengan JAVA_HOME | S + api/python/getting_started/install.html | cocok |
| Image Docker `spark` dikelola Apache Spark; tag `4.3.0-python3` (Java 21); `docker run -it spark:python3 /opt/spark/bin/pyspark` | https://hub.docker.com/_/spark | cocok |
| `spark-submit` di folder bin Spark; berkas .py langsung sebagai argumen | S + submitting-applications.html | cocok |
| "Kalau tanpa pilihan cluster spark-submit jalan lokal" | — | dihapus; diganti `--master local[*]` eksplisit di Dockerfile |
| "Spark mencetak banyak log INFO/WARN" | — | ditulis ulang menjadi "keluaran bisa diselingi baris log" |
| Notebook Fabric: PySpark, Scala, Spark SQL, SparkR; magic `%%sql` | F + author-execute-notebook | cocok |
| Indikator job di notebook menampilkan jumlah task per job/stage; link ke Spark UI | F + author-execute-notebook | cocok |
| Starter pool: sesi 5–10 detik tanpa pustaka/pengaturan tambahan | F + spark-compute | cocok |
| Satu node untuk driver, node lain untuk executor (rasio 1:1) | F + spark-compute | cocok |
| Workspace baru memakai Runtime 2.0: Spark 4.1, Delta Lake 4.2 | F + runtime | cocok |
| Default lakehouse (ikon pin); jalur relatif dibaca dari default lakehouse | F + lakehouse-notebook-explore; F + lakehouse-notebook-load-data | cocok |
| `df.write.mode("overwrite").format("delta").saveAsTable(...)`, `mode("append")`; contoh langsung memakai variabel `spark` | F + lakehouse-notebook-load-data | cocok |
| saveAsTable = tabel persisten, tetap ada setelah program berhenti | S + sql-data-sources-load-save-functions.html | cocok |
| Tabel Delta = Parquet + `_delta_log` | sudah diajarkan py-06 (sumber di bab itu) | dirujuk, tidak diulang |
| DP-700: terampil SQL, PySpark, KQL; "Optimize Spark performance"; "Transform data by using PySpark, SQL, and KQL" | https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/dp-700 | cocok |

## Angka data (dihitung)

| Angka | Cara |
|---|---|
| order_items 28495 baris | `select count(*) from app.order_items` |
| qty >= 3: 2919 baris; tiga pertama 100004, 100010, 100011 | query.mjs + Pyodide |
| completed per channel: android 4904 / 62.330.000, ios 2137 / 26.994.000, web 3838 / 47.805.000 | query.mjs + Pyodide |
| Omzet merek: Lumbung 1.178.909.900, Cendana 855.098.700, Kirana 742.612.700 | query.mjs + Pyodide |
| Simulasi 4 partisi menjumlah ke 4904/2137/3838 | Pyodide |
| products 150 baris | query.mjs |
| discount > 0: 3732 baris, total 683.710.100 | query.mjs + Pyodide |
| status: cancelled 747/9.108.000, completed 10879/137.129.000, processing 13/164.000, returned 319/4.037.000, shipped 49/694.000 | query.mjs + Pyodide |
| completed per pulau: Jawa 7352 … Papua 131 | query.mjs + Pyodide |
| cancelled per channel: android 346, ios 144, web 257 | query.mjs |
| barang per kategori 5 teratas: Wadah Makanan 6777, Buku 6730, Speaker 3633, Alat Pembersih 3407, Peralatan Fitness 3380 | query.mjs |
| Pesanan 100001–100010 (skrip laptop): completed android 2/27000, ios 4/33000, web 3/45000; 1 cancelled | query.mjs |
| orders.csv sekitar 0,9 MB | angka 915.881 byte dari bab py-06 (Pyodide) |

## Belum diuji sungguhan

`sampleOutput` soal cloud-03-15 disusun dari format `show()` di dokumentasi dan angka query; mesin penulis tidak punya Docker atau Java, jadi skrip belum dijalankan sungguhan.

## Dicek ulang 30 Nov dari repo GitHub resmi (situs docs tidak terjangkau)

| Klaim | URL | Status |
|---|---|---|
| Spark 4.3.0 rilis terbaru (tag v4.3.0 teratas di antara rilis 4.x non-rc) | https://github.com/apache/spark/tags | cocok |
| `spark.sql.shuffle.partitions` bawaan 200 | https://raw.githubusercontent.com/apache/spark/v4.3.0/docs/sql-performance-tuning.md; SQLConf.scala (`createWithDefault(200)`) | cocok |
| `spark.sql.autoBroadcastJoinThreshold` bawaan 10 MB | sql-performance-tuning.md (10485760 (10 MB)); SQLConf.scala (`"10MB"`) | cocok |
| AQE aktif bawaan sejak 3.2.0 | https://raw.githubusercontent.com/apache/spark/v4.3.0/docs/sql-performance-tuning.md ("enabled by default since Apache Spark 3.2.0"); SQLConf.scala `ADAPTIVE_EXECUTION_ENABLED` bawaan true | cocok |
| Mode simpan error/errorifexists (bawaan), append, overwrite, ignore; tanpa kunci dan tidak atomic; overwrite menghapus data lama dulu | https://raw.githubusercontent.com/apache/spark/v4.3.0/docs/sql-data-sources-load-save-functions.md | cocok |
| `partitionBy` membuat struktur direktori; terbatas untuk kolom kardinalitas tinggi | sql-data-sources-load-save-functions.md | cocok |
| Pasang PySpark: Python 3.11+, Java 17+ dengan JAVA_HOME | https://raw.githubusercontent.com/apache/spark/v4.3.0/python/docs/source/getting_started/install.rst | cocok |
| Tag `4.3.0-python3` = Java 21 | https://raw.githubusercontent.com/docker-library/official-images/master/library/spark ; https://raw.githubusercontent.com/apache/spark-docker/master/4.3.0/scala2.13-java21-python3-ubuntu/Dockerfile | cocok |
