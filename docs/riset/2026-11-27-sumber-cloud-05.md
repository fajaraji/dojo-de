# Catatan sumber bab cloud-05 (Fabric untuk DP-700)

Diperiksa 27 Nov 2026 dengan WebFetch ke situs resmi (Context7 tidak dipakai, sesuai persetujuan pemilik kursus). Angka TokoKita dihitung dengan `node tools/query.mjs`.

## Ujian dan cara belajar

| Klaim | URL | Status |
|---|---|---|
| Tiga domain, masing-masing 30–35% (nama domain persis) | https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/dp-700 | cocok |
| Badan study guide tanpa tanggal "skills measured as of"; metadata `updated_at` 2026-11-05 | idem | cocok (ditulis apa adanya) |
| Halaman sertifikasi: Last Updated 10/19/2026, waktu 100 menit | https://learn.microsoft.com/en-us/credentials/certifications/fabric-data-engineer-associate/ | cocok |
| Nilai lulus 700; kandidat mahir SQL, PySpark, KQL; GA vs preview | study guide | cocok |
| Practice assessment baru di AI Skills Navigator (aka.ms/DP700-PA), lama di Learn (aka.ms/DP700-LearnPA) tidak diperbarui | study guide | cocok |
| Practice assessment gratis, boleh diulang, soal berbeda dari ujian | https://learn.microsoft.com/en-us/credentials/certifications/practice-assessments-for-microsoft-certifications | cocok |
| Exam sandbox aka.ms/examdemo | study guide | cocok |
| Lima learning path kursus DP-700T00 | https://learn.microsoft.com/en-us/training/courses/dp-700t00 + lima halaman /training/paths/... (ingest-data-with-microsoft-fabric, implement-lakehouse-microsoft-fabric, explore-real-time-analytics-microsoft-fabric, work-with-data-warehouses-using-microsoft-fabric, manage-microsoft-fabric-environment) | cocok |
| Trial 60 hari, F4 atau F64, OneLake 1 TB, mulai dari Account manager, bisa dimatikan admin, jumlah trial per tenant dibatasi | https://learn.microsoft.com/en-us/fabric/fundamentals/fabric-trial | cocok |

## Implement and manage

| Klaim | URL | Status |
|---|---|---|
| Starter pool 5–10 detik, custom pool ~3 menit, environment, high concurrency, timeout sesi 20 menit, hanya Admin workspace | https://learn.microsoft.com/en-us/fabric/data-engineering/workspace-admin-settings | cocok |
| Domain: dibuat Fabric admin, domain contributor = Admin workspace, tidak memengaruhi akses | https://learn.microsoft.com/en-us/fabric/governance/domains | cocok |
| Tab OneLake: cache shortcut (S3, GCS, S3 compatible, gateway), retensi 1–28 hari | https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts | cocok |
| Airflow starter pool mati setelah 20 menit (developer), custom pool selalu menyala (produksi) | https://learn.microsoft.com/en-us/fabric/data-factory/apache-airflow-jobs-workspace-settings | cocok |
| Git integration: Azure DevOps/GitHub/GitHub Enterprise cloud, tingkat workspace, item yang didukung | https://learn.microsoft.com/en-us/fabric/cicd/git-integration/intro-to-git-integration | cocok |
| Hanya Admin bisa menghubungkan workspace ke Git; tabel kemampuan peran | https://learn.microsoft.com/en-us/fabric/fundamentals/roles-workspaces | cocok |
| Deployment pipeline 2–10 tahap, bawaan 3, pairing menimpa / salinan baru | https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/intro-to-deployment-pipelines | cocok |
| Database project: .sqlproj, build ke .dacpac, publish membuat skrip, preview | https://learn.microsoft.com/en-us/fabric/data-warehouse/develop-warehouse-project | cocok |
| "Git tidak menyimpan isi data" | intro-to-git-integration (yang dicatat adalah item/definisi) | ditulis ulang menjadi "yang tercatat adalah definisinya" |
| Izin item: Read selalu, Read all SQL/Spark, Build, Share, Execute | https://learn.microsoft.com/en-us/fabric/fundamentals/share-items | cocok |
| RLS: CREATE SECURITY POLICY + fungsi inline, filter predicate, berlaku untuk dbo, DROP policy sebelum ALTER FUNCTION | https://learn.microsoft.com/en-us/fabric/data-warehouse/row-level-security | cocok |
| CLS: GRANT SELECT ON t(kolom); Msg 230; hanya Entra | https://learn.microsoft.com/en-us/fabric/data-warehouse/column-level-security | cocok |
| Object-level: GRANT/DENY/REVOKE, CREATE USER tidak bisa | https://learn.microsoft.com/en-us/fabric/data-warehouse/sql-granular-permissions | cocok |
| DDM: empat fungsi, data tidak berubah, Admin/Member/Contributor punya CONTROL, UNMASK, bisa ditebak | https://learn.microsoft.com/en-us/fabric/data-warehouse/dynamic-data-masking | cocok |
| OneLake security: Read/ReadWrite, tabel/folder, pewarisan folder, Admin/Member/Contributor lewat Write | https://learn.microsoft.com/en-us/fabric/onelake/security/data-access-control-model | cocok |
| Sensitivity label: Purview, Pro/PPU, izin Edit, label abu-abu = tidak punya izin | https://learn.microsoft.com/en-us/fabric/fundamentals/apply-sensitivity-labels | ditulis ulang ("organisasi menyiapkan label" diganti kalimat dari halaman) |
| Endorsement Promoted/Certified/Master data dan siapa pemasangnya | https://learn.microsoft.com/en-us/fabric/governance/endorsement-overview | cocok |
| Pipeline vs copy job vs Dataflow Gen2 vs eventstream vs Spark; 300+ fungsi | https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-pipeline-dataflow-spark | cocok |
| Pipeline "prosedur T-SQL, perulangan, percabangan" | — | dihapus (tidak dicek) |
| notebookutils.notebook.run / runMultiple | https://learn.microsoft.com/en-us/fabric/data-engineering/notebookutils/notebookutils-notebook-run | cocok |
| Jadwal: tanggal mulai/selesai wajib, frekuensi, zona waktu, 20 jadwal; event trigger OneLake/Blob via Activator; email kegagalan jadwal | https://learn.microsoft.com/en-us/fabric/data-factory/pipeline-runs | cocok |
| Parameter, ekspresi `@`, `@pipeline().parameters`, utcNow, concat, formatDateTime | https://learn.microsoft.com/en-us/fabric/data-factory/parameters | cocok; "UTC" pada utcNow ditulis ulang menjadi "waktu sekarang sebagai teks" |
| Parameter cell dan Base parameters | https://learn.microsoft.com/en-us/fabric/data-engineering/author-execute-notebook, https://learn.microsoft.com/en-us/fabric/data-factory/notebook-activity | cocok |
| Jadwal per menit "memboroskan kapasitas" | — | dihapus, diganti alasan umum (jadwal tidak tahu kapan berkas tiba) |

## Ingest and transform

| Klaim | URL | Status |
|---|---|---|
| Copy job full/incremental, watermark (datetime, date, integer, ROWVERSION) atau CDC, append/merge/overwrite/SCD2 | https://learn.microsoft.com/en-us/fabric/data-factory/what-is-copy-job | cocok |
| Copy activity menyalin antar penyimpanan; Degree of copy parallelism, Intelligent throughput optimization | https://learn.microsoft.com/en-us/fabric/data-factory/copy-data-activity | cocok |
| Dataflow Gen2 = Power Query, tujuan lakehouse/warehouse | https://learn.microsoft.com/en-us/fabric/data-factory/dataflows-gen2-overview | cocok |
| COPY INTO throughput tertinggi; INSERT...SELECT/CTAS dalam workspace; hindari singleton INSERT | https://learn.microsoft.com/en-us/fabric/data-warehouse/ingest-data | cocok |
| MERGE GA di Warehouse | https://learn.microsoft.com/en-us/fabric/data-warehouse/tsql-surface-area | cocok |
| Pilihan lakehouse/warehouse/eventhouse | https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-data-store | cocok |
| Eventstream: sumber Event Hubs/Kafka, transformasi tanpa kode (filter, agregasi jendela waktu), tujuan eventhouse/lakehouse/Activator | https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/overview | cocok |
| Eventhouse untuk peristiwa berbasis waktu, log, telemetri | https://learn.microsoft.com/en-us/fabric/real-time-intelligence/eventhouse | cocok |
| KQL hanya-baca, pipa `|`, summarize, bin() membulatkan ke bawah, count() | https://learn.microsoft.com/en-us/kusto/query/, .../summarize-operator, .../bin-function | cocok |
| Contoh KQL memakai `ago()` | — | dihapus (fungsi tidak dicek) |

## Monitor and optimize

| Klaim | URL | Status |
|---|---|---|
| Monitor hub: job run, alert, kapasitas; hanya item yang boleh dilihat; preview | https://learn.microsoft.com/en-us/fabric/admin/monitoring-hub | cocok |
| Riwayat run pipeline: Output, View run history, detail status/error/input-output | https://learn.microsoft.com/en-us/fabric/data-factory/monitoring-hub-pipeline-runs | cocok |
| Capacity Metrics app: CU, utilisasi, throttling, 14 hari | https://learn.microsoft.com/en-us/fabric/enterprise/metrics-app | cocok; "per item" dan "aplikasi Power BI" dihapus (tidak tertulis di kutipan yang dibaca) |
| Throttling dan smoothing | https://learn.microsoft.com/en-us/fabric/enterprise/throttling | cocok |
| F4 = 4 CU, F64 = 64 CU | fabric-trial | cocok |
| Query insights: skema queryinsights, exec_requests_history, long_running_queries, 30 hari | https://learn.microsoft.com/en-us/fabric/data-warehouse/query-insights | cocok |
| Warehouse: hindari DML kecil, varchar vs char, hindari SELECT *, statistik & pemadatan otomatis | https://learn.microsoft.com/en-us/fabric/data-warehouse/guidelines-warehouse-performance | cocok |
| Table maintenance: compact, V-Order, VACUUM 7 hari, menu Maintenance | https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-table-maintenance | cocok |
| High concurrency, bawaan 5 notebook | https://learn.microsoft.com/en-us/fabric/data-engineering/high-concurrency-overview | cocok |
| Native execution engine via environment > Acceleration | https://learn.microsoft.com/en-us/fabric/data-engineering/native-execution-engine-overview | cocok |
| Halaman panduan kinerja copy activity | https://learn.microsoft.com/en-us/fabric/data-factory/copy-performance-and-scalability | 404; klaim diambil dari copy-data-activity saja |

## PostgreSQL

| Klaim | URL | Status |
|---|---|---|
| ENABLE ROW LEVEL SECURITY, tolak bawaan tanpa policy, superuser selalu lewat, pemilik lewat kecuali FORCE, contoh CREATE POLICY | https://www.postgresql.org/docs/18/ddl-rowsecurity.html | cocok; juga dibuktikan di PGlite |
| GRANT SELECT (kolom) ON tabel | https://www.postgresql.org/docs/18/sql-grant.html | cocok; pesan error `permission denied for table customers` dari PGlite |
| ALTER TABLE PostgreSQL 18 tanpa klausa MASKED WITH | https://www.postgresql.org/docs/18/sql-altertable.html | ditulis sebagai "dokumentasi tidak memuat" (tidak diklaim "tidak ada sama sekali") |

## Angka TokoKita (tools/query.mjs)

- Pesanan per pulau pelanggan saat ini: Sumatera 1.624, Jawa 8.137, total 12.007.
- `raw.orders_batch2` dengan `updated_at >= 2025-11-03 00:00`: 203 baris, max 2025-11-08 00:02; 21 nomor sudah ada di `app.orders`, 182 baru.
- Email samaran pelanggan 1 dan 2: sXXX@XXXX.com, nXXX@XXXX.com.
