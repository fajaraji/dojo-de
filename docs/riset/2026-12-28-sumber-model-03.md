# Sumber bab model-03 (tambahan 2026-12-28)
- SCD tipe 4 = mini-dimension, kunci keduanya disimpan di fakta → https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-4-mini-dimension/
- SCD tipe 6 = baris tipe 2 plus kolom nilai terbaru yang ditimpa di semua baris → https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-6/
- "Tipe 4 = tabel riwayat terpisah" dan "6 = 1+2+3": https://en.wikipedia.org/wiki/Slowly_changing_dimension (dicek 2026-12-28; berbeda dari definisi Kimball di dua baris sebelumnya, dan bab menyebut keduanya)
- Dimensi tanggal memuat minggu, periode fiskal, penanda hari libur → https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/calendar-date-dimension/
- week dan isoyear ISO 8601 (minggu 1 memuat 4 Januari; dipakai berpasangan) → https://www.postgresql.org/docs/current/functions-datetime.html
- concat_ws melewati argumen NULL; md5 menghasilkan heksadesimal → https://www.postgresql.org/docs/current/functions-string.html
- CONCAT_WS SQL Server 2017, melewati NULL → https://learn.microsoft.com/en-us/sql/t-sql/functions/concat-ws-transact-sql
- HASHBYTES mendukung SHA2_256; MD5 usang sejak 2016 → https://learn.microsoft.com/en-us/sql/t-sql/functions/hashbytes-transact-sql
- Tahun fiskal mulai April di latihan: aturan tiruan
