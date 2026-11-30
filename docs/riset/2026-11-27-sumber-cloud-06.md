# Catatan sumber bab cloud-06 (Peta AWS dan GCP untuk data engineer)

Semua halaman dibaca dengan WebFetch pada 27 November 2026. Context7 tidak dipakai (kuota habis; pemilik kursus menyetujui situs resmi sebagai sumber). Angka TokoKita dihitung dengan `node tools/query.mjs`.

## Halaman perbandingan resmi

| Klaim di bab | URL | Status |
|---|---|---|
| Tidak setiap pasangan layanan punya fitur yang sama persis; Azure memakai subscription yang mirip akun AWS | https://learn.microsoft.com/en-us/azure/architecture/aws-professional/ | cocok |
| Jangan memindahkan platform analitik sebagai daftar penggantian satu lawan satu; inventaris sumber, format, dialek, keamanan, uji performa dan biaya | https://learn.microsoft.com/en-us/azure/architecture/aws-professional/analytics | cocok |
| Pasangan S3 - ADLS / OneLake; OneLake bukan pengganti umum setiap pemakaian S3; shortcut ke S3, ADLS, Google Cloud Storage | sama (analytics) | cocok |
| Redshift dipasangkan dengan Fabric Data Warehouse (halaman bertanggal ms.date 16 Sep 2026) | sama (analytics) | cocok |
| EMR dipasangkan dengan Azure Databricks dan Fabric Data Engineering; Fabric bukan pengganti langsung setiap klaster EMR | sama (analytics) | cocok |
| MWAA dipasangkan dengan Apache Airflow job di Fabric | sama (analytics) | cocok |
| MSK menjalankan Kafka open source; Event Hubs menyediakan endpoint kompatibel Kafka, bukan klaster Kafka; fitur yang harus dicek | sama (analytics) | cocok |
| Pisahkan penerimaan peristiwa dari pengolahan saat membandingkan | sama (analytics) | cocok |
| AWS menggabungkan Glue Data Catalog, Lake Formation, IAM, dll.; petakan kebutuhan tata kelola, bukan satu padanan | sama (analytics) | cocok |
| Step Functions dipasangkan dengan Azure Logic Apps | https://learn.microsoft.com/en-us/azure/architecture/aws-professional/ | cocok |
| IAM AWS dipasangkan dengan Entra ID dan Azure RBAC | sama | cocok |
| S3 dipasangkan dengan Blob Storage | https://learn.microsoft.com/en-us/azure/architecture/aws-professional/storage | cocok |
| Halaman Google: BigQuery-Redshift-Azure Synapse Analytics; Knowledge Catalog - Amazon DataZone - Azure Purview; Glue Catalog - Dataproc Metastore; Airflow terkelola - MWAA - Workflow Orchestration Manager ADF | https://docs.cloud.google.com/docs/get-started/aws-azure-gcp-service-comparison (dialihkan dari cloud.google.com/docs/get-started/...) | cocok |
| Halaman Microsoft untuk Google Cloud: BigQuery - Fabric Data Warehouse/Databricks; Dataproc - Databricks/Fabric Data Engineering; Pub/Sub - Event Hubs; Dataplex - Purview; Cloud Storage - Blob Storage | https://learn.microsoft.com/en-us/azure/architecture/gcp-professional/services | cocok (dipakai sebagai pembanding; Composer dipasangkan ke Logic Apps di halaman ini, tidak dikutip di bab) |

## Azure dan Fabric

| Klaim | URL | Status |
|---|---|---|
| ADLS = kemampuan analitik di atas Blob Storage, diaktifkan lewat hierarchical namespace; rename/hapus folder satu operasi metadata; nama Gen2 dipakai di API | https://learn.microsoft.com/en-us/azure/storage/blobs/data-lake-storage-introduction | cocok |
| OneLake bawaan setiap tenant, dibangun di atas ADLS, mendukung API ADLS Gen2, shortcut; workspace dalam kapasitas yang terikat region; OneLake catalog; peran keamanan sampai baris/kolom | https://learn.microsoft.com/en-us/fabric/onelake/onelake-overview | cocok |
| Fabric Data Warehouse: relasional di atas data lake, tabel Delta, terutama T-SQL, penyimpanan dan komputasi terpisah | https://learn.microsoft.com/en-us/fabric/data-warehouse/data-warehousing | cocok |
| Azure Synapse: layanan analitik dengan SQL, Spark, pipeline | https://learn.microsoft.com/en-us/azure/synapse-analytics/overview-what-is | cocok; kalimat "Migration Assistant dari Synapse" (dari halaman Fabric DW) dihapus saat memangkas teks |
| Fabric Data Engineering: lakehouse, notebook, Spark job definition | https://learn.microsoft.com/en-us/fabric/data-engineering/data-engineering-overview | cocok |
| Azure Databricks: platform data dan AI; Spark dan Delta Lake awalnya dibuat karyawan Databricks | https://learn.microsoft.com/en-us/azure/databricks/introduction/ | cocok |
| Data Factory di Fabric = generasi berikutnya ADF; pipeline terjadwal/dipicu, Copy job, Dataflow Gen2 | https://learn.microsoft.com/en-us/fabric/data-factory/data-factory-overview | cocok |
| Apache Airflow job = generasi berikutnya Workflow Orchestration Manager ADF; DAG Python; versi didukung 2.10.5 | https://learn.microsoft.com/en-us/fabric/data-factory/apache-airflow-jobs-concepts | cocok |
| Eventstreams: memasukkan, mengubah tanpa kode, mengirim ke tujuan (lakehouse); sumber Event Hubs, Kinesis, Pub/Sub, MSK; Kafka = platform open source untuk sistem data waktu nyata | https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/overview | cocok |
| Event Hubs: platform streaming terkelola, kompatibel Kafka | https://learn.microsoft.com/en-us/azure/event-hubs/event-hubs-about | cocok |
| Purview: solusi mengatur, melindungi, mengelola data; Data Map dan Unified Catalog | https://learn.microsoft.com/en-us/purview/purview | cocok |
| Entra ID: layanan identitas dan akses berbasis cloud | https://learn.microsoft.com/en-us/entra/fundamentals/what-is-entra | cocok |
| Azure RBAC: role assignment = security principal + role definition + scope; empat tingkat scope; izin dijumlahkan | https://learn.microsoft.com/en-us/azure/role-based-access-control/overview | cocok |
| Peran workspace Fabric Admin/Member/Contributor/Viewer; Viewer membaca lewat T-SQL tetapi tidak lewat OneLake API/Spark, tidak menjalankan pipeline; hapus workspace dan hubungkan Git hanya Admin | https://learn.microsoft.com/en-us/fabric/fundamentals/roles-workspaces | cocok |
| DATETRUNC(datepart, date); berlaku SQL Server 2022, Azure SQL, SQL analytics endpoint, Warehouse in Fabric; tipe hasil sama dengan masukan | https://learn.microsoft.com/en-us/sql/t-sql/functions/datetrunc-transact-sql | cocok |
| GROUP BY T-SQL tidak boleh memuat alias kolom dari SELECT | https://learn.microsoft.com/en-us/sql/t-sql/queries/select-group-by-transact-sql | cocok |
| Azure free account: 200 USD 30 hari, 20+ layanan 12 bulan, 65+ selalu gratis; perlu telepon, kartu kredit/debit non-prabayar, akun Microsoft/GitHub | https://azure.microsoft.com/en-us/pricing/purchase-options/azure-account | cocok |
| Fabric trial: 60 hari, F4 atau F64, OneLake sampai 1 TB | https://learn.microsoft.com/en-us/fabric/fundamentals/fabric-trial | cocok |

## AWS

| Klaim | URL | Status |
|---|---|---|
| S3: objek = berkas + metadata, bucket = wadah, key = nama unik; nama dan Region tidak bisa diubah; bucket general purpose datar, prefix (folder); pemakaian data lake | https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html | cocok; contoh alamat objek dari halaman ini dihapus saat memangkas teks |
| Redshift: gudang data terkelola skala petabyte; Serverless tidak ditagih saat menganggur; provisioned cluster | https://docs.aws.amazon.com/redshift/latest/mgmt/welcome.html | cocok |
| Redshift berbasis PostgreSQL; penyimpanan kolom; index sekunder dihilangkan | https://docs.aws.amazon.com/redshift/latest/dg/c_redshift-and-postgres-sql.html | cocok |
| DATE_TRUNC('datepart', timestamp) di Redshift, hasil TIMESTAMP | https://docs.aws.amazon.com/redshift/latest/dg/r_DATE_TRUNC.html | cocok |
| EMR (dulu Elastic MapReduce): platform klaster terkelola untuk Hadoop dan Spark | https://docs.aws.amazon.com/emr/latest/ManagementGuide/emr-what-is-emr.html | cocok |
| Glue: integrasi data serverless; mesin ETL Spark serverless; crawler mengisi Data Catalog | https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html | cocok |
| MWAA: Airflow terkelola | https://docs.aws.amazon.com/mwaa/latest/userguide/what-is-mwaa.html | cocok |
| Step Functions: workflow = state machine, langkah = state, bisa memanggil Glue | https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html | cocok |
| Kinesis Data Streams: mengumpulkan dan mengolah aliran catatan waktu nyata; biasanya kurang dari 1 detik | https://docs.aws.amazon.com/streams/latest/dev/introduction.html | cocok |
| MSK menjalankan Apache Kafka open source | https://docs.aws.amazon.com/msk/latest/developerguide/what-is-msk.html | cocok |
| Lake Formation: akses halus data lake S3 dan Glue Data Catalog sampai database, tabel, kolom, baris, sel | https://docs.aws.amazon.com/lake-formation/latest/dg/what-is-lake-formation.html | cocok |
| IAM: siapa diautentikasi dan diotorisasi; root user akses penuh, jangan dipakai sehari-hari | https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html | cocok |
| Policy berformat JSON (bucket policy) | https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html | cocok |
| Free Tier: 100 USD + sampai 100 USD lewat aktivitas; Free plan 6 bulan atau sampai kredit habis; tidak ditagih kecuali pindah ke paket berbayar; 30+ layanan selalu gratis | https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier.html dan https://aws.amazon.com/free/ | cocok |
| Pendaftaran jalur advanced tidak bisa dilanjutkan tanpa metode pembayaran yang sah | https://docs.aws.amazon.com/accounts/latest/reference/manage-acct-creating.html | ditulis ulang: dibatasi ke jalur advanced, karena jalur "Sign up for AWS (new)" (https://docs.aws.amazon.com/accounts/latest/reference/sign-up-for-aws.html) tidak menyebut syarat pembayaran di halaman perbandingannya |

## Google Cloud

| Klaim | URL | Status |
|---|---|---|
| Cloud Storage: objek di bucket; bucket milik project | https://docs.cloud.google.com/storage/docs/introduction | cocok |
| BigQuery: platform data terkelola, "fully managed serverless data warehouse"; lapisan penyimpanan dan komputasi terpisah; GoogleSQL | https://docs.cloud.google.com/bigquery/docs/introduction | cocok |
| DATE_TRUNC(nilai, granularity) menerima DATE/DATETIME/TIMESTAMP; contoh DATE_TRUNC(DATE '2008-12-25', MONTH) = 2008-12-01; EXTRACT(DAY FROM DATE ...) | https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/date_functions | cocok |
| Nama berkutip memakai backtick; path proyek.dataset.tabel | https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/lexical | cocok |
| GROUP BY boleh alias dan nomor urut; ORDER BY boleh alias | https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/query-syntax | cocok |
| Managed Service for Apache Spark (dulu Dataproc); Dataproc + Serverless for Apache Spark disatukan (catatan rilis Dataplex 28 Apr 2026, catatan rilis Dataproc 3 Apr 2026) dan Cloud Composer jadi Managed Service for Apache Airflow (catatan rilis Dataplex 28 Apr 2026, Composer 15 Apr 2026): tanggal berbeda antarhalaman, bab hanya menulis "April 2026"; Dataplex Universal Catalog jadi Knowledge Catalog 10 Apr 2026 | https://docs.cloud.google.com/dataplex/docs/release-notes, https://cloud.google.com/products/managed-service-for-apache-spark, https://docs.cloud.google.com/dataproc/docs/concepts/overview | cocok; klaim "banyak lowongan masih memakai nama lama" dihapus (tidak ada sumber) |
| Managed Airflow dibangun di atas Apache Airflow open source | https://docs.cloud.google.com/composer/docs/composer-3/composer-overview | cocok |
| Pub/Sub: layanan pesan asinkron; publisher dan subscriber; Google Cloud Managed Service for Apache Kafka ada | https://docs.cloud.google.com/pubsub/docs/overview, https://docs.cloud.google.com/managed-service-for-apache-kafka/docs/overview | cocok |
| Dataflow: pengolahan stream dan batch, dibangun di atas Apache Beam | https://docs.cloud.google.com/dataflow/docs/overview | cocok |
| Knowledge Catalog: nama baru Dataplex Universal Catalog | https://docs.cloud.google.com/dataplex/docs/introduction | cocok |
| IAM: principal, role = kumpulan izin, allow policy menempel ke sumber daya; organisasi > folder > project | https://docs.cloud.google.com/iam/docs/overview | cocok |
| Free Trial: 300 USD 90 hari; perlu kartu kredit atau metode pembayaran lain; BigQuery gratis 1 TiB query dan 10 GiB penyimpanan per bulan | https://docs.cloud.google.com/free/docs/free-cloud-features | cocok |
| BigQuery sandbox: tanpa kartu kredit dan billing account; 10 GiB penyimpanan seumur akun (tidak kembali walau dihapus); 1 TiB query per bulan; tabel/view/partisi kedaluwarsa 60 hari; DML, streaming, Data Transfer Service tidak didukung; langkah membuka; URL console.cloud.google.com/bigquery; pemberitahuan sandbox dengan opsi upgrade | https://docs.cloud.google.com/bigquery/docs/sandbox | cocok |
| Menjalankan query di konsol: SQL query, Run, tab Results | https://docs.cloud.google.com/bigquery/docs/running-queries | cocok |

## Klaim yang tidak dipakai / dihapus

- Databricks tersedia di AWS dan Google Cloud: halaman docs.databricks.com yang dibaca tidak menyatakannya dalam kalimat (hanya pemilih cloud di navigasi). Tidak ditulis.
- FORMAT_DATE('%A', ...) untuk nama hari: halaman fungsi tanggal tidak mendefinisikan %A. Soal paste memakai EXTRACT(DAY ...) sebagai gantinya.
- Skema alamat `s3://` dan `gs://`: tidak ada di halaman yang dibaca. Tidak ditulis.
- Klaim pasar kerja atau "paling populer di UK": tidak ditulis.

## Angka TokoKita (tools/query.mjs)

| Angka | Query |
|---|---|
| 22 bulan dengan pesanan completed (Jan 2024 – Okt 2025) | `select count(*) from (select date_trunc('month', order_ts) from app.orders where status='completed' group by 1) x` |
| Bulan terbanyak: Mar 2025 = 673, Des 2024 = 611, Mar 2024 = 544 | `select date_trunc('month', order_ts)::date, count(*) ... group by 1 order by 2 desc limit 3` |
| 6 bulan dengan lebih dari 500 pesanan completed | answerSql soal cloud-06-06 |
| raw.web_events: 23.559 baris, 2025-09-01 00:29:12 sampai 2025-10-30 20:46:27 | `select count(*), min(event_ts), max(event_ts) from raw.web_events` |
| PostgreSQL menerima alias di GROUP BY | query contoh bab dijalankan dengan `group by bulan` |
