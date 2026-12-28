# Sumber tambahan bab cloud-03 (dibaca 2026-12-28)

- Narrow dependency: tiap partisi anak bergantung pada sedikit partisi induk, bisa dijalankan berantai → https://spark.apache.org/docs/latest/api/java/org/apache/spark/NarrowDependency.html (istilah "wide" adalah sebutan umum untuk yang butuh shuffle)
- Operasi pemicu shuffle; repartition selalu mengirim ulang data → https://spark.apache.org/docs/latest/rdd-programming-guide.html
- Signature dan mode explain() → https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.explain.html
- Contoh rencana dengan Exchange dan SortMergeJoin → https://spark.apache.org/docs/latest/sql-performance-tuning.html
- Modul Hadoop (Common, HDFS, YARN, MapReduce) → https://hadoop.apache.org/
- Blok HDFS lazimnya 128 MB, NameNode dan DataNode → https://hadoop.apache.org/docs/stable/hadoop-project-dist/hadoop-hdfs/HdfsDesign.html
- Tahap map, shuffle, sort, reduce → https://hadoop.apache.org/docs/stable/hadoop-mapreduce-client/hadoop-mapreduce-client-core/MapReduceTutorial.html
- Apache Hive dan Hive Metastore → https://hive.apache.org/
- Spark membaca HDFS dan Hive, bisa jalan tanpa Hadoop, tumpah ke disk → https://spark.apache.org/faq.html
