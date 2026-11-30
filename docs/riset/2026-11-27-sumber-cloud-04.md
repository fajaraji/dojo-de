# Catatan sumber bab cloud-04 "Parquet dan Delta Lake di praktik"

Diverifikasi 27 Nov 2026 dengan WebFetch ke situs dokumentasi resmi (Context7 tidak dipakai, sesuai persetujuan pemilik kursus). Angka data TokoKita dihitung dengan Pyodide 314.0.7 (pyarrow 22.0.0, pandas 3.0.2) di `tools/check-content.mjs`/skrip uji, dan dicocokkan dengan `node tools/query.mjs`.

## Klaim alat

| # | Klaim (ringkas) | URL resmi | Status |
|---|---|---|---|
| 1 | Berkas berisi ≥1 row group; row group berisi tepat satu column chunk per kolom; column chunk berisi ≥1 page | https://parquet.apache.org/docs/concepts/ | cocok |
| 2 | Page adalah satuan terkecil untuk kompresi dan encoding | https://parquet.apache.org/docs/concepts/ | cocok |
| 3 | Metadata ditulis sesudah data supaya berkas bisa ditulis sekali jalan; metadata mencatat letak column chunk | https://parquet.apache.org/docs/file-format/ | cocok |
| 4 | PLAIN wajib didukung semua pembaca; RLE_DICTIONARY memakai dictionary page + nomor urut; kembali ke PLAIN kalau kamus terlalu besar | https://parquet.apache.org/docs/file-format/data-pages/encodings/ | cocok |
| 5 | RLE/bit-packing dipakai untuk repetition/definition level, nomor urut kamus, boolean | https://parquet.apache.org/docs/file-format/data-pages/encodings/ | cocok (ditulis "data pendukung di setiap page (definition level)") |
| 6 | Kodek Parquet: snappy, gzip, brotli, zstd, lz4 (lz4_raw), tanpa kompresi; kompresi per page | https://parquet.apache.org/docs/file-format/data-pages/compression/ | cocok |
| 7 | Bawaan pyarrow snappy; snappy umumnya lebih cepat, gzip bisa lebih kecil; `use_dictionary` | https://arrow.apache.org/docs/python/parquet/parquet.html | cocok |
| 8 | `write_table`: `row_group_size` bawaan min(jumlah baris, 1024×1024); `compression` bawaan snappy; `use_dictionary` bawaan True | https://arrow.apache.org/docs/python/generated/pyarrow.parquet.write_table.html | cocok |
| 9 | Melewati row group memakai statistik min/max terjadi otomatis saat filter diberikan | https://arrow.apache.org/docs/python/parquet/parquet.html | cocok |
| 10 | `split_by_row_group(filter)` hanya menyertakan row group yang lolos menurut statistik RowGroup; `num_row_groups` | https://arrow.apache.org/docs/python/generated/pyarrow.dataset.ParquetFileFragment.html | cocok |
| 11 | Partisi gaya Hive `/key=value/`; filter kolom partisi tidak memuat berkas yang tidak cocok; kolom partisi tidak disimpan di berkas fisik | https://arrow.apache.org/docs/python/dataset.html | cocok |
| 12 | Partisi terlalu halus → berkas kecil yang sebagian besar metadata; hindari berkas <20 MB dan >2 GB; hindari >10.000 partisi | https://arrow.apache.org/docs/python/dataset.html (Partitioning performance considerations) | cocok |
| 13 | `write_dataset`: `max_partitions` bawaan 1024; `existing_data_behavior` bawaan 'error'; nama berkas bawaan `part-{i}` | https://arrow.apache.org/docs/python/generated/pyarrow.dataset.write_dataset.html | cocok (juga dibuktikan: error "1984 partitions ... maximum of 1024") |
| 14 | `Table.from_pandas(preserve_index=False)` tidak menyimpan index | https://arrow.apache.org/docs/python/pandas.html | cocok |
| 15 | `replace_schema_metadata(None)` membuang metadata skema | https://arrow.apache.org/docs/python/generated/pyarrow.Table.html | cocok |
| 16 | `Path.rglob` = glob dengan `**/` di depan pola | https://docs.python.org/3/library/pathlib.html | cocok |
| 17 | `pd.concat` menumpuk objek pandas (bawaan axis 0) | https://pandas.pydata.org/docs/reference/api/pandas.concat.html | cocok |
| 18 | `_delta_log`; nama berkas commit = nomor versi 20 digit; JSON satu aksi per baris; berkas log adalah satuan atomik | https://github.com/delta-io/delta/blob/master/PROTOCOL.md (spesifikasi resmi proyek Delta Lake) | cocok |
| 19 | Aksi metaData, protocol, add (path, partitionValues, size, modificationTime, dataChange, stats berupa teks JSON), remove, commitInfo | PROTOCOL.md | cocok; bentuk di contoh disederhanakan dan ditandai TIRUAN (schemaString asli berisi skema bertipe) |
| 20 | Keadaan tabel dihitung dengan memutar ulang commit dari versi terkecil; add = berkas aktif, remove = tombstone untuk VACUUM | PROTOCOL.md | cocok |
| 21 | Statistik per berkas: numRecords, minValues, maxValues, nullCount | PROTOCOL.md (Per-file Statistics) | cocok |
| 22 | Penulis menulis berkas data dulu lalu commit sebagai versi atomik baru | PROTOCOL.md | cocok |
| 23 | ACID; optimistic concurrency; penulis yang bentrok gagal dengan error, bukan merusak tabel; pembaca melihat snapshot konsisten | https://docs.delta.io/latest/concurrency-control.html | cocok |
| 24 | Time travel `VERSION AS OF`, `TIMESTAMP AS OF`, opsi `versionAsOf` | https://docs.delta.io/latest/delta-batch.html | cocok |
| 25 | Schema enforcement: kolom harus ada di tabel, tipe harus cocok, kalau tidak exception; `mergeSchema` menambah kolom; `overwriteSchema`; append/overwrite atomik | https://docs.delta.io/latest/delta-batch.html | cocok |
| 26 | DESCRIBE HISTORY urutan terbaru dulu; riwayat 30 hari bawaan; RESTORE; RESTORE gagal kalau berkas sudah di-VACUUM | https://docs.delta.io/latest/delta-utility.html | cocok |
| 27 | VACUUM: retensi bawaan 7 hari, tidak otomatis, hanya menghapus berkas data (bukan log), time travel ke versi lebih tua dari retensi hilang, DRY RUN, RETAIN n HOURS | https://docs.delta.io/latest/delta-utility.html | cocok; "tidak dipakai versi terbaru" ditulis ulang menjadi "tidak lagi dirujuk tabel" |
| 28 | RESTORE tercatat sebagai versi baru | https://docs.delta.io/latest/delta-utility.html (contoh tabel riwayat: RESTORE sebagai versi 3) | cocok (dari contoh) |
| 29 | MERGE INTO ... WHEN MATCHED UPDATE SET ... WHEN NOT MATCHED INSERT; bisa gagal kalau beberapa baris sumber cocok dengan baris tujuan yang sama | https://docs.delta.io/latest/delta-update.html | cocok |
| 30 | MERGE menulis berkas baru (add) dan mengeluarkan berkas lama (remove); berkas lama tetap di disk sampai VACUUM | PROTOCOL.md + https://docs.delta.io/latest/delta-update.html (delete tidak menghapus fisik sampai vacuum) | ditulis ulang (dirumuskan dari aksi add/remove, tanpa klaim mekanisme internal lain) |
| 31 | OPTIMIZE: menggabung berkas kecil, tidak mengubah hasil query, idempoten, `WHERE` untuk sebagian partisi | https://docs.delta.io/latest/optimizations-oss.html | cocok |
| 32 | Z-order: mengumpulkan nilai terkait di berkas yang sama untuk data skipping; untuk kolom sering difilter dan bernilai banyak; efek turun tiap tambah kolom; tidak idempoten | https://docs.delta.io/latest/optimizations-oss.html | cocok |
| 33 | Fabric OPTIMIZE: target/min file size bawaan 1 GB; `OPTIMIZE ... VORDER`; urutan bin compaction → Z-Order → V-Order; auto compaction dianjurkan sebagai strategi bawaan untuk sebagian besar beban muat; metrik OPTIMIZE di DESCRIBE HISTORY | https://learn.microsoft.com/en-us/fabric/data-engineering/table-compaction | cocok |
| 34 | V-Order: optimasi saat menulis (row group, encoding, kompresi); berkas tetap Parquet standar; tulisan ~15% lebih lambat; nonaktif bawaan di workspace baru; `spark.sql.parquet.vorder.default`, `delta.parquet.vorder.enabled`, profil readHeavyforSpark; properti tabel hanya berpengaruh ke tulisan berikutnya | https://learn.microsoft.com/en-us/fabric/data-engineering/delta-optimization-and-v-order | cocok |
| 35 | Fabric Lakehouse explorer → Maintenance (OPTIMIZE + V-Order, VACUUM); VACUUM retensi bawaan 7 hari; permintaan portal/API di bawah 7 hari gagal secara bawaan | https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-table-maintenance | cocok |
| 36 | Magic `%%sql`, `%%pyspark` di notebook Fabric | https://learn.microsoft.com/en-us/fabric/data-engineering/author-execute-notebook | cocok |
| 37 | Objek `spark` tersedia di notebook Fabric | (tidak dinyatakan eksplisit di halaman notebook) | ditulis ulang: "Seperti contoh di dokumentasi Fabric, objek spark dipakai langsung" (contoh di halaman V-Order memakai `spark.conf` langsung) |
| 38 | Spark CSV: `header`, `inferSchema` bawaan false | https://spark.apache.org/docs/latest/sql-data-sources-csv.html | cocok |
| 39 | Delta Lake proyek sumber terbuka untuk arsitektur lakehouse | https://docs.delta.io/latest/index.html | cocok (tidak dikutip langsung di teks) |

## Klaim yang dihapus atau tidak dipakai
- Target ukuran OPTIMIZE 1 GB di Delta OSS: halaman optimizations-oss tidak menyebutnya; angka 1 GB hanya dikaitkan ke Fabric.
- Jumlah kolom statistik bawaan (32) untuk data skipping: tidak ada di halaman resmi yang dibaca, tidak ditulis.
- Interval checkpoint: tidak ditulis.

## Angka data (dihitung)
- 12.007 pesanan; row_group_size 2500 → 5 row group (4×2500 + 2007); rentang order_ts per row group dari metadata.
- Ukuran berkas (pyarrow 22, tanpa parsing tanggal): none 760.394, snappy 352.799, zstd 237.645, gzip 232.154 byte; status 2.489 (kamus) vs 10.382 byte; order_id 69.201 (kamus) vs 48.136 byte.
- Oktober 2025: 590 pesanan (completed 482, shipped 49, cancelled 33, returned 13, processing 13) — cocok dengan SQL.
- Berkas urut: 1 dari 5 row group dibaca; diurutkan customer_id: 5 dari 5.
- Partisi year/month: 22 berkas. Partisi tanggal+channel Oktober 2025: 93 berkas, 258.583 byte, metadata 64%; satu berkas 21.740 byte. Seluruh data per tanggal+channel = 1.984 partisi (melewati batas 1.024).
- raw.orders_batch2: 365 baris, 75 cocok, 290 baru (250 November, 40 Oktober), tanpa order_id dobel. Setelah MERGE: 12.297 baris, 10.937 completed (SQL cocok). 2024: 6.387, 2025: 5.620.
- order_id ≥ 110000: 2.008 baris, 2 row group. ios: 2.361.

## Dicek ulang 30 Nov dari repo GitHub resmi (situs docs tidak terjangkau)

| Klaim | URL | Status |
|---|---|---|
| Row group berisi satu column chunk per kolom; column chunk dibagi page; page unit kompresi/encoding | https://raw.githubusercontent.com/apache/parquet-format/master/README.md | cocok |
| Metadata di akhir berkas, ditulis sesudah data supaya bisa ditulis satu kali jalan | https://raw.githubusercontent.com/apache/parquet-format/master/README.md | cocok |
| Kodek snappy, gzip, brotli, zstd, lz4 didukung | https://raw.githubusercontent.com/apache/parquet-format/master/Compression.md; https://raw.githubusercontent.com/apache/arrow/apache-arrow-22.0.0/docs/source/python/parquet.rst | cocok |
| Bawaan pyarrow snappy; snappy "performa lebih baik", gzip "bisa lebih kecil" | parquet.rst (tag apache-arrow-22.0.0); python/pyarrow/parquet/core.py (`compression default 'snappy'`) | kalimat diperbaiki ("lebih cepat" -> "berkinerja lebih baik", mengikuti kata dokumen) |
| `write_dataset` `max_partitions` bawaan 1024 | https://raw.githubusercontent.com/apache/arrow/main/python/pyarrow/dataset.py | cocok |
| Statistik ditulis otomatis (`write_statistics` bawaan True); `use_dictionary` bawaan True; `row_group_size` bawaan min(ukuran tabel, 1024*1024) | https://raw.githubusercontent.com/apache/arrow/main/python/pyarrow/parquet/core.py | cocok |
| Statistik row group membantu melewati data | https://raw.githubusercontent.com/apache/arrow/apache-arrow-22.0.0/docs/source/python/dataset.rst | kalimat diperbaiki: sebelumnya "terjadi otomatis saat filter diberikan" (tidak tertulis); kini "membantu pembaca melewati data yang tidak relevan" |
| Pedoman berkas tidak < 20 MB atau > 2 GB; partisi tidak > 10.000 | https://raw.githubusercontent.com/apache/arrow/main/docs/source/python/dataset.rst | cocok |
