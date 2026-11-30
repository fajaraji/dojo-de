# Catatan sumber bab cloud-02 (Microsoft Fabric: OneLake, Lakehouse, Warehouse)

Diperiksa 27 Nov 2026 dengan WebFetch ke situs resmi learn.microsoft.com. Context7 tidak dipakai (kuota habis; pemilik kursus menyetujui situs resmi sebagai sumber). Angka TokoKita dihitung dengan `node tools/query.mjs`.

## Klaim tentang alat

| Klaim (ringkas) | URL resmi | Status |
|---|---|---|
| Fabric disediakan sebagai SaaS; workload Data Factory, Data Engineering, Data Warehouse, Real-Time Intelligence, Data Science, Databases, Power BI; semua di atas OneLake | https://learn.microsoft.com/en-us/fabric/fundamentals/microsoft-fabric-overview | cocok |
| Data Factory punya lebih dari 200 konektor; Real-Time Intelligence menganalisis data saat datang (sensor, log) | https://learn.microsoft.com/en-us/fabric/fundamentals/microsoft-fabric-overview | cocok |
| Fabric IQ berstatus pratinjau | https://learn.microsoft.com/en-us/fabric/fundamentals/microsoft-fabric-overview | dihapus dari bab (tidak perlu) |
| DP-700 "Ingest and transform data": choose an appropriate data store, create and manage shortcuts, implement mirroring | https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/dp-700 | cocok |
| Tenant = tenant Microsoft Entra dengan satu domain DNS utama | https://learn.microsoft.com/en-us/fabric/enterprise/licenses | ditulis ulang (awalnya "domain email perusahaan") |
| Kapasitas = kumpulan sumber daya; SKU F2..F8192 dalam CU; F dibeli lewat Azure, ditagih per detik; tenant boleh banyak kapasitas | https://learn.microsoft.com/en-us/fabric/enterprise/licenses | cocok |
| Workspace di dalam kapasitas; kapasitas terikat ke satu region | https://learn.microsoft.com/en-us/fabric/onelake/onelake-overview | ditulis ulang (awalnya "workspace terikat region") |
| Peran workspace Admin, Member, Contributor, Viewer | https://learn.microsoft.com/en-us/fabric/fundamentals/workspaces | cocok |
| Lisensi Free otomatis saat pertama masuk; cukup untuk membuat item non-Power BI di kapasitas F/Trial; Pro/PPU tidak menyediakan kapasitas Fabric | https://learn.microsoft.com/en-us/fabric/enterprise/licenses | cocok |
| Satu OneLake per tenant, tidak bisa dihapus atau dibuat lebih dari satu; dibangun di atas ADLS Gen2 | https://learn.microsoft.com/en-us/fabric/onelake/onelake-overview | cocok |
| OneLake menyimpan tabel dalam Delta Parquet atau Iceberg; mesin T-SQL, Spark, Analysis Services menyimpan Delta Parquet; satu salinan | https://learn.microsoft.com/en-us/fabric/onelake/onelake-overview | cocok |
| API ADLS Gen2: workspace = container, item = folder; OneLake file explorer untuk Windows | https://learn.microsoft.com/en-us/fabric/onelake/onelake-overview | cocok |
| Contoh URL `onelake.dfs.fabric.microsoft.com/Workspace/Lakehouse/...` | https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts | ditulis ulang (akhiran `.Lakehouse` dari ingatan dihapus) |
| Lakehouse: Tables (Delta terkelola, penemuan tabel otomatis) dan Files (data tidak terkelola, format apa pun) | https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-overview , https://learn.microsoft.com/en-us/fabric/data-engineering/navigate-lakehouse-explorer | cocok |
| Cara memuat ke lakehouse: notebook, pipeline, Dataflow Gen2, shortcut, unggah | https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-overview | cocok |
| Load to tables: CSV/Parquet → Delta; nama tabel huruf kecil, angka, garis bawah; opsi header dan separator | https://learn.microsoft.com/en-us/fabric/data-engineering/load-to-tables | cocok |
| Hanya tabel Delta di Tables yang tampil di SQL analytics endpoint; Parquet/CSV tidak | https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-overview , https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-sql-analytics-endpoint | cocok |
| SQL analytics endpoint dibuat otomatis, read-only (tanpa INSERT/UPDATE/DELETE), bisa view/fungsi/prosedur, metadata otomatis, mesin sama dengan Warehouse; ubah data lewat Spark | https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-sql-analytics-endpoint | cocok |
| Membuat/mengubah/menghapus tabel hanya di Warehouse, tidak di SQL analytics endpoint | https://learn.microsoft.com/en-us/fabric/data-warehouse/tsql-surface-area | cocok |
| Kolom teks SQL analytics endpoint lakehouse memakai collation Latin1_General_100_BIN2_UTF8 | https://learn.microsoft.com/en-us/fabric/data-warehouse/data-types | cocok |
| _BIN2 membandingkan menurut code point Unicode | https://learn.microsoft.com/en-us/sql/relational-databases/collations/collation-and-unicode-support | cocok |
| Collation bawaan warehouse Latin1_General_100_BIN2_UTF8, case-sensitive | https://learn.microsoft.com/en-us/fabric/data-warehouse/tables | cocok |
| Warehouse: T-SQL, DDL/DML penuh, transaksi ACID lintas tabel, tabel Delta; kasus terbaik star/snowflake schema dan data mart | https://learn.microsoft.com/en-us/fabric/data-warehouse/data-warehousing | cocok |
| MERGE dan TRUNCATE TABLE didukung di Warehouse | https://learn.microsoft.com/en-us/fabric/data-warehouse/tsql-surface-area | cocok |
| Pemuatan: COPY INTO, INSERT, CTAS, SELECT INTO, pipeline, dataflow | https://learn.microsoft.com/en-us/fabric/data-warehouse/data-warehousing | cocok |
| Nama tiga bagian untuk query lintas database di workspace yang sama | https://learn.microsoft.com/en-us/fabric/data-warehouse/query-warehouse | cocok |
| BEGIN TRAN/COMMIT TRAN/ROLLBACK TRAN; snapshot isolation (ubah isolation level diabaikan); lock per tabel; konflik: yang commit pertama menang; savepoint, transaksi bernama, transaksi terdistribusi tidak didukung | https://learn.microsoft.com/en-us/fabric/data-warehouse/transactions | cocok |
| PRIMARY KEY/UNIQUE hanya NONCLUSTERED + NOT ENFORCED, FOREIGN KEY hanya NOT ENFORCED, ditambah lewat ALTER TABLE | https://learn.microsoft.com/en-us/fabric/data-warehouse/table-constraints | cocok |
| Batasan T-SQL: recursive queries, trigger, sinonim tidak didukung | https://learn.microsoft.com/en-us/fabric/data-warehouse/tsql-surface-area | cocok |
| Materialized view (halaman ikhtisar menyebut didukung, halaman surface area menyebut tidak) | https://learn.microsoft.com/en-us/fabric/data-warehouse/data-warehousing , https://learn.microsoft.com/en-us/fabric/data-warehouse/tsql-surface-area | dihapus (dua halaman resmi bertentangan) |
| Tipe tabel Warehouse: tidak mendukung nvarchar, nchar, datetime, money, tinyint; ganti varchar, char, datetime2, decimal, smallint; datetime2 6 digit | https://learn.microsoft.com/en-us/fabric/data-warehouse/data-types | cocok |
| CREATE VIEW harus perintah pertama di batch | https://learn.microsoft.com/en-us/sql/t-sql/statements/create-view-transact-sql | ditulis ulang (awalnya "satu-satunya perintah") |
| Panduan keputusan lakehouse/warehouse: Spark → Lakehouse, T-SQL → Warehouse; transaksi lintas tabel → Warehouse; data tidak terstruktur/belum yakin → Lakehouse; keduanya bisa dipakai bersama | https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-lakehouse-warehouse , https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-overview | cocok |
| Panduan pemilihan tempat penyimpanan: Eventhouse untuk data peristiwa rinci; SQL database untuk OLTP; Warehouse untuk gudang data/BI SQL/transaksi penuh; Lakehouse untuk data besar, ML, data engineering | https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-data-store | cocok (baris Cosmos DB dan vektor tidak dipakai) |
| Eventhouse berisi database KQL; untuk telemetri, log, deret waktu, IoT | https://learn.microsoft.com/en-us/fabric/real-time-intelligence/eventhouse | cocok |
| KQL = Kusto Query Language | https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-data-store | cocok; deskripsi "bahasa Microsoft untuk data peristiwa" ditulis ulang menjadi "bahasa query yang dipakai di Eventhouse" |
| Shortcut seperti symbolic link; internal (lakehouse, warehouse, KQL, dll.) dan eksternal (ADLS Gen2, Blob, S3, S3 compatible, GCS, Dataverse, Iceberg, OneDrive/SharePoint); gateway on-premises; identitas pengguna untuk shortcut internal; ADLS/S3 memakai cloud connection | https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts | cocok |
| Di Tables shortcut hanya tingkat teratas dan dikenali sebagai tabel kalau Delta; di Files di tingkat mana pun | https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts | cocok |
| Menghapus shortcut tidak menghapus tujuan; menghapus isi di dalam shortcut (dengan izin tulis) menghapus di sumber | https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts | cocok |
| Mirroring: replikasi hampir seketika; tiga jenis (database, metadata, open); daftar sumber; MySQL pratinjau; membuat SQL analytics endpoint | https://learn.microsoft.com/en-us/fabric/mirroring/overview | cocok |
| Biaya mirroring: komputasi replikasi gratis dan tidak memakai kapasitas; 1 TB gratis per CU (F64 = 64 TB); query ditagih biasa; butuh kapasitas berjalan | https://learn.microsoft.com/en-us/fabric/mirroring/overview | cocok |
| Direct Lake: mode penyimpanan tabel model semantik; VertiPaq; refresh = framing metadata, beberapa detik; on OneLake tanpa fallback; on SQL fallback ke DirectQuery (misalnya view SQL); butuh kapasitas F; ideal untuk lapisan gold | https://learn.microsoft.com/en-us/fabric/fundamentals/direct-lake-overview | cocok |
| DirectQuery "data selalu terbaru" | https://learn.microsoft.com/en-us/fabric/fundamentals/direct-lake-overview | ditulis ulang (tidak tertulis di halaman; diganti "biasanya lebih lambat daripada Import dan Direct Lake") |
| Trial 60 hari; F4 atau F64; 1 TB OneLake; trial individu Power BI kalau belum PPU; Copilot dan fitur AI tidak didukung; langkah Account manager → Start trial → region → Activate; tipe workspace Fabric Trial; setelah berakhir item non-Power BI tidak aktif, disimpan 7 hari; untuk evaluasi bukan produksi; kelayakan bergantung tenant | https://learn.microsoft.com/en-us/fabric/fundamentals/fabric-trial | cocok |
| Trial dengan email pribadi: akun Azure (verifikasi telepon/pembayaran, tidak ditagih kecuali upgrade), buat pengguna Entra ID, masuk Fabric, aktifkan trial | https://learn.microsoft.com/en-us/fabric/fundamentals/free-trial-account-personal-email | cocok |
| "Fabric hanya dengan akun kantor/sekolah" | (hanya di jawaban komunitas Microsoft Q&A) | ditulis ulang menjadi "jalur biasa memakai akun kerja" sesuai halaman resmi email pribadi |
| Saran "hirarki diolah di notebook" | - | ditulis ulang menjadi "harus dikerjakan dengan cara lain" (tanpa saran tak bersumber) |

## Fakta data TokoKita (dihitung dengan tools/query.mjs)

| Fakta | Query |
|---|---|
| Pesanan per channel: android 5.426, ios 2.361, web 4.220 (total 12.007) | `select channel, count(*), sum(shipping_fee) from app.orders group by channel` |
| Pesanan completed per channel: android 4.904, ios 2.137, web 3.838 | `... where status = 'completed' group by channel` |
| 0 pesanan dengan status 'Completed' | `select count(*) from app.orders where status = 'Completed'` |
| completed 10.879 pesanan (status terbanyak, 5 status) | `select status, count(*) from app.orders group by status` |
| raw.web_events: 23.559 baris, 1 Sep sampai 30 Okt 2025 | `select min(event_ts), max(event_ts), count(*) from raw.web_events` |
| 8 pesanan pertama: 7 completed (ongkir 96.000), 1 cancelled (100005, ongkir 18.000) | `select order_id, channel, status, shipping_fee from app.orders order by order_id limit 8` |
