# Sumber tambahan bab cloud-04 (dibaca 2026-12-28)

- Change data feed: properti, _change_type, table_changes, hanya sesudah diaktifkan, ikut VACUUM → https://docs.delta.io/latest/delta-change-data-feed.html
- Deletion vector: menandai baris, REORG APPLY (PURGE), protokol naik → https://docs.delta.io/latest/delta-deletion-vectors.html
- Liquid clustering: CLUSTER BY, paling banyak 4 kolom, tidak bisa dengan partisi/ZORDER, Delta 3.1+ → https://docs.delta.io/latest/delta-clustering.html
- Iceberg: snapshot, manifest, catalog, hidden partitioning, mesin → https://iceberg.apache.org/ , https://iceberg.apache.org/spec/ , https://iceberg.apache.org/docs/latest/partitioning/
- Hudi: Copy on Write, Merge on Read, incremental query → https://hudi.apache.org/docs/overview , https://hudi.apache.org/docs/table_types
- ORC: kolom, stripe sekitar 64 MB, lahir untuk Hive 2013 → https://orc.apache.org/docs/
- Avro: skema JSON disimpan bersama data, penyelesaian skema menurut nama → https://avro.apache.org/docs/
- Avro menyimpan objek per record dalam blok → https://avro.apache.org/docs/1.12.0/specification/
