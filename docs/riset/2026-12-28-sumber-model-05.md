# Sumber klaim baru bab model-05

- now() dan CURRENT_TIMESTAMP mengembalikan waktu mulai transaksi → https://www.postgresql.org/docs/current/functions-datetime.html
- SQL Server CDC membaca transaction log; tabel perubahan berakhiran _CT; __$operation 1 hapus, 2 tambah, 3 sebelum ubah, 4 sesudah ubah; butuh SQL Server Agent; retensi bawaan 4320 menit → https://learn.microsoft.com/en-us/sql/relational-databases/track-changes/about-change-data-capture-sql-server
- sys.sp_cdc_enable_table wajib @source_schema, @source_name, @role_name → https://learn.microsoft.com/en-us/sql/relational-databases/system-stored-procedures/sys-sp-cdc-enable-table-transact-sql
- Logical decoding PostgreSQL memakai wal_level logical → https://www.postgresql.org/docs/current/logicaldecoding-explanation.html
- UPDATE dan DELETE pada tabel yang diterbitkan butuh replica identity, bawaannya primary key → https://www.postgresql.org/docs/current/logical-replication-publication.html
- Contoh resmi Data Factory memakai tabel kontrol watermarktable (TableName, WatermarkValue) → https://learn.microsoft.com/en-us/fabric/data-factory/tutorial-incremental-copy-data-warehouse-lakehouse
