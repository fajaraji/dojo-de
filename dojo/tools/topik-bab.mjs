// Topik yang wajib dibahas setiap bab baru. Dibaca penulis bab dan pemeriksa kelengkapan (tools/cek-topik.mjs).
// Satu topik = satu teks yang harus muncul di penjelasan atau kode bab itu, bukan hanya di daftar istilah.
// Tanda | memisahkan bentuk yang sama-sama diterima. Besar kecil huruf tidak dibedakan, kecuali singkatan sampai 5 huruf (GIN, WAL, SLA).
// Daftar ini batas bawah: penulis boleh membahas lebih, tidak boleh kurang.
export const BAB_BARU = {
  "sql-15": { part: "lanjut", title: "Ringkasan bertingkat, pivot, dan statistik", wajib: [
    "GROUPING SETS", "ROLLUP", "CUBE", "GROUPING(", "subtotal", "FILTER", "pivot", "UNPIVOT", "PIVOT", "STRING_AGG", "WITHIN GROUP", "ARRAY_AGG", "UNNEST",
    "PERCENTILE_CONT", "PERCENTILE_DISC", "median", "MODE()", "STDDEV", "varians|variance", "histogram", "WIDTH_BUCKET", "outlier|pencilan", "APPROX_COUNT_DISTINCT"] },
  "sql-16": { part: "lanjut", title: "Query untuk setiap baris dan teks berpola", wajib: [
    "LATERAL", "LEFT JOIN LATERAL", "CROSS APPLY", "OUTER APPLY", "DISTINCT ON", "QUALIFY", "TABLESAMPLE", "regular expression|regex", "~*", "REGEXP_REPLACE", "REGEXP_MATCH", "REGEXP_MATCHES|REGEXP_COUNT",
    "REGEXP_SPLIT_TO_TABLE", "REGEXP_LIKE", "grup tangkapan|capture group", "generate_series"] },
  "sql-17": { part: "lanjut", title: "Kode yang disimpan di database", wajib: [
    "tabel sementara", "CREATE TEMP TABLE", "#", "table variable|variabel tabel", "SELECT INTO", "CREATE TABLE … AS|CREATE TABLE AS", "DECLARE", "IF", "WHILE|LOOP", "cursor", "CREATE FUNCTION", "RETURNS TABLE", "IMMUTABLE",
    "STABLE", "CREATE PROCEDURE", "CALL", "EXEC", "parameter", "OUTPUT", "EXCEPTION", "RAISE", "TRY", "CATCH", "THROW", "XACT_ABORT", "SQL dinamis", "format(", "sp_executesql", "QUOTENAME", "SQL injection",
    "trigger", "inserted", "audit", "sequence", "IDENTITY"] },
  "sql-18": { part: "lanjut", title: "Dua orang menulis bersamaan: transaksi, lock, dan isolasi", wajib: [
    "ACID", "dirty read", "non-repeatable read", "phantom", "lost update", "write skew", "READ UNCOMMITTED", "READ COMMITTED", "REPEATABLE READ", "SERIALIZABLE", "SNAPSHOT", "MVCC", "lock", "blocking",
    "FOR UPDATE", "SKIP LOCKED", "READPAST", "NOWAIT", "deadlock", "urutan yang sama", "optimistic", "pessimistic", "nomor versi", "NOLOCK", "CREATE INDEX CONCURRENTLY", "pg_stat_activity", "pg_locks", "sys.dm_tran_locks", "lock_timeout"] },
  "sql-19": { part: "lanjut", title: "Tabel besar: partisi, index penutup, dan query lambat", wajib: [
    "PARTITION BY RANGE", "PARTITION OF", "LIST", "HASH", "partition pruning", "DETACH PARTITION", "SWITCH", "partition function", "clustered index", "nonclustered", "heap", "INCLUDE", "covering index|index penutup", "partial index|index sebagian",
    "filtered index", "index pada ekspresi", "columnstore", "BRIN", "GIN", "kardinalitas", "nested loop", "hash join", "merge join", "BUFFERS", "pg_stat_statements", "Query Store", "parameter sniffing", "VACUUM", "autovacuum",
    "bloat", "REINDEX", "UPDATE STATISTICS", "hapus bertahap|menghapus bertahap"] },
  "model-08": { part: "lanjut", title: "Dimensi yang lebih rumit", wajib: [
    "SCD tipe 0", "SCD tipe 4", "mini-dimension", "SCD tipe 6", "SCD tipe 7", "role-playing", "junk dimension", "degenerate", "outrigger", "snowflake", "bridge table|tabel jembatan", "bobot", "banyak-ke-banyak", "hierarki", "parent-child",
    "ragged|tidak rata", "closure table|tabel penutup", "factless", "mata uang", "satuan", "supertype|subtype", "timespan"] },
  "model-09": { part: "lanjut", title: "Data Vault dari nol", wajib: [
    "business key", "hub", "link", "satellite", "hash key", "hashdiff", "record source", "load date", "insert-only", "raw vault", "business vault", "point-in-time|PIT", "bridge", "star schema", "Inmon", "Kimball", "kapan"] },
  "model-10": { part: "lanjut", title: "Arsitektur data dan membaca model milik orang lain", wajib: [
    "reverse engineering", "information_schema", "crow's foot", "source-to-target mapping|pemetaan sumber ke tujuan", "kamus data", "Lambda", "Kappa", "medallion", "data lake", "lakehouse", "hub-and-spoke", "data mesh", "data product|produk data",
    "domain", "data fabric", "semantic layer", "master data", "golden record", "reference data", "data contract|kontrak data", "ADR", "impact analysis|analisis dampak"] },
  "bi-01": { part: "fabric", title: "Power BI dan DAX dasar untuk data engineer", wajib: [
    "semantic model", "Import", "DirectQuery", "Direct Lake", "filter context", "row context", "CALCULATE", "SUMX", "DIVIDE", "calculated column|kolom terhitung", "measure", "TOTALYTD", "SAMEPERIODLASTYEAR", "tabel tanggal",
    "row-level security|RLS", "USERPRINCIPALNAME", "incremental refresh", "gateway", "refresh", "TMDL", "PBIP", "Power Query", "query folding", "Performance analyzer", "Power Platform", "Power Automate", "Dataverse"] },
  "tools-05": { part: "tools", title: "Bekerja di server Linux: ssh, izin berkas, pipa, cron, dan skrip bash", wajib: [
    "ssh", "ssh-keygen", "kunci publik|public key", "scp", "rsync", "sudo", "chmod", "chown", "rwx|r-x", "ls -l", "grep", "find", "sed", "awk", "cut", "sort", "uniq", "wc", "head", "tail -f", "less", "|", ">>", "2>&1", "&&", "$?", "exit code|kode keluar", "set -euo pipefail", "#!/usr/bin/env bash|#!/bin/bash", "$1", "for ", "if [", "function|fungsi",
    "cron", "crontab", "zona waktu", "nohup", "tmux", "ps ", "kill", "top", "df -h", "du -sh", "free -h", "tar", "gzip", "curl", "jq", "export", ".bashrc", "apt", "journalctl", "systemctl", "nano|vim"] },
  "py-12": { part: "python", title: "pandas 3: peringkat, nilai sebelumnya, dan mengubah bentuk tabel", wajib: [
    "transform", "cumsum", "shift", "diff", "pct_change", "rank", "rolling", "expanding", "pivot_table", "pivot", "melt", "stack", "unstack", "concat", "crosstab", "cut", "qcut", "explode", "json_normalize", "merge_asof", "indicator", "validate", "apply", "map", "assign", "pipe", "MultiIndex|index bertingkat", "reset_index", "value_counts", "nlargest", "idxmax",
    "quantile", "describe", "clip", "np.where|numpy.where", "Copy-on-Write|copy-on-write"] },
  "py-08": { part: "python", title: "Python di kode produksi: class, generator, decorator, type hint", wajib: [
    "__init__", "self", "method|metode", "atribut", "property", "inheritance|pewarisan", "composition|komposisi", "iterator", "generator", "yield", "itertools", "batched", "context manager", "contextmanager", "decorator", "functools.wraps",
    "*args", "**kwargs", "type hint", "mypy", "dataclass", "frozen", "Enum", "closure", "Protocol|ABC"] },
  "py-09": { part: "python", title: "Proyek Python yang bisa dirawat tim", wajib: [
    "pyproject.toml", "src/", "venv", "uv", "lock", "package", "argparse", "environment variable|variabel lingkungan", ".env", "TOML", "YAML", "Ruff", "format", "mypy", "pre-commit", "fixture", "parametrize", "monkeypatch", "mock", "tmp_path",
    "caplog", "coverage", "unit test", "integration test", "docstring", "semantic versioning", "wheel", "TDD|menulis tes lebih dulu"] },
  "py-10": { part: "python", title: "Python bicara dengan database", wajib: [
    "DB-API", "connect", "cursor", "fetchall", "fetchmany", "commit", "rollback", "psycopg", "pyodbc", "parameter", "SQL injection", "executemany", "COPY", "fast_executemany", "SQLAlchemy", "create_engine", "read_sql", "to_sql", "chunksize",
    "connection string", "connection pool", "upsert", "Pydantic", "timeout", "ON CONFLICT"] },
  "py-11": { part: "python", title: "Data yang lebih besar dari memori", wajib: [
    "memory_usage", "category", "NumPy", "vektorisasi|vectorization", "chunksize", "pyarrow.dataset", "Polars", "lazy", "DuckDB", "timeit", "cProfile", "tracemalloc", "O(n)", "GIL", "thread", "multiprocessing", "asyncio", "await",
    "concurrent.futures", "I/O-bound", "CPU-bound"] },
  "pipe-06": { part: "pipeline", title: "dbt lanjutan: macro, snapshot, seed, dan kontrak", wajib: [
    "macro", "Jinja", "snapshot", "check_cols|timestamp", "dbt_valid_from", "seed", "package", "dbt_utils", "dbt deps", "singular test", "generic test", "unit test", "source freshness", "exposure", "contract", "enforced", "version", "incremental_strategy",
    "delete+insert", "merge", "state:modified", "--defer", "tag", "hook", "grants", "dbt docs", "semantic layer|metric"] },
  "pipe-07": { part: "pipeline", title: "Airflow lanjutan: sensor, mapping, alert, dan uji DAG", wajib: [
    "sensor", "deferrable", "dynamic task mapping", ".expand(", "TaskGroup", "branch", "trigger_rule", "on_failure_callback", "deadline", "pool", "connection", "Variable", "hook", "provider", "asset", "executor", "LocalExecutor", "CeleryExecutor",
    "DagBag", "dag.test", "retry_exponential_backoff", "XCom", "backfill", "triggerer", "Dagster|Prefect"] },
  "pipe-08": { part: "pipeline", title: "Sumber data yang berantakan: SFTP, web, log, XML, webhook", wajib: [
    "SFTP", "kunci SSH|SSH key", "scraping", "robots.txt", "HTML", "XML", "namespace", "regex", "log", "Excel", "PDF", "webhook", "HMAC", "OAuth", "client credentials", "access token", "GraphQL", "Avro", "ORC", "gzip", "checksum", "Airbyte|Fivetran",
    "dead-letter", "karantina", "schema drift", "semi-terstruktur", "tidak terstruktur", "JSON bersarang|nested JSON"] },
  "pipe-09": { part: "pipeline", title: "Mengukur kualitas data dan membuat kontrak data", wajib: [
    "accuracy|akurasi", "completeness|kelengkapan", "consistency|konsistensi", "timeliness|ketepatan waktu", "validity|validitas", "uniqueness|keunikan", "accessibility|kemudahan akses", "skor kualitas", "ambang", "SLA", "SLO", "SLI", "data contract|kontrak data",
    "breaking change|perubahan yang merusak", "Great Expectations", "Soda", "anomali", "data profiling|profil data", "data observability", "OpenLineage", "root cause|akar masalah", "data steward", "perbaiki di sumber"] },
  "cloud-07": { part: "cloud", title: "PySpark untuk pekerjaan sehari-hari", wajib: [
    "StructType", "inferSchema", "PERMISSIVE|FAILFAST", "explode", "from_json", "getItem|getField", "Window.partitionBy", "row_number", "dropDuplicates", "left_anti", "left_semi", "broadcast", "pivot", "fillna|na.fill", "UDF", "pandas_udf", "DeltaTable",
    "whenMatchedUpdate", "repartition", "coalesce", "partitionBy", "cache", "persist", "skew", "salting", "Adaptive Query Execution|AQE", "spark.sql.shuffle.partitions", "Spark UI", "stage", "spill", "checkpoint", "spark-submit", "assertDataFrameEqual",
    "readStream", "writeStream", "outputMode", "trigger", "withWatermark"] },
  "cloud-08": { part: "cloud", title: "Azure untuk data engineer", wajib: [
    "subscription", "resource group", "Microsoft Entra", "ADLS Gen2", "hierarchical namespace", "access tier", "RBAC", "ACL", "SAS", "lifecycle", "Azure Data Factory", "linked service", "dataset", "integration runtime", "self-hosted", "mapping data flow",
    "tumbling window trigger", "storage event trigger", "Synapse", "serverless SQL pool", "dedicated SQL pool", "distribusi hash|hash-distributed", "round robin", "replicated", "PolyBase|COPY", "Azure SQL Database", "Event Hubs", "Stream Analytics", "Key Vault",
    "managed identity", "private endpoint", "Azure DevOps", "Azure Monitor", "Log Analytics", "Microsoft Purview", "SSIS", "Azure-SSIS", "Fabric"] },
  "cloud-09": { part: "cloud", title: "Databricks", wajib: [
    "workspace", "all-purpose", "job compute|jobs compute", "serverless", "SQL warehouse", "Databricks Runtime", "Photon", "Unity Catalog", "metastore", "catalog.schema.table|tiga bagian", "volume", "external location", "GRANT", "lineage", "OPTIMIZE", "liquid clustering", "ZORDER|Z-order",
    "VACUUM", "predictive optimization", "Auto Loader", "cloudFiles", "COPY INTO", "streaming table", "materialized view", "expectation", "Lakeflow", "Asset Bundles", "Delta Sharing", "MLflow", "DBU", "Free Edition", "dbutils", "Iceberg", "Fabric"] },
  "cloud-10": { part: "cloud", title: "Snowflake dan BigQuery", wajib: [
    "virtual warehouse", "cloud services", "micro-partition", "clustering key", "result cache", "auto-suspend", "stage", "file format", "COPY INTO", "Snowpipe", "stream", "task", "dynamic table", "VARIANT", "FLATTEN", "QUALIFY", "Time Travel", "Fail-safe", "zero-copy clon",
    "role", "masking policy", "row access policy", "resource monitor", "credit", "BigQuery", "slot", "on-demand", "dry run", "PARTITION BY", "CLUSTER BY", "STRUCT", "ARRAY", "UNNEST", "scheduled quer"] },
  "cloud-11": { part: "cloud", title: "AWS untuk data engineer", wajib: [
    "account", "Region", "Availability Zone", "IAM", "policy", "role", "bucket", "prefix", "storage class", "lifecycle", "versioning", "S3 event|event notification", "AWS Glue", "crawler", "Glue Data Catalog", "Glue job", "job bookmark", "Athena", "partition projection|MSCK REPAIR", "Redshift", "Redshift Serverless", "Spectrum",
    "DISTKEY", "SORTKEY", "COPY", "UNLOAD", "EMR", "Lambda", "Step Functions", "EventBridge", "Kinesis Data Streams", "Firehose", "MSK", "MWAA", "DMS", "RDS", "DynamoDB", "Lake Formation", "Secrets Manager", "CloudWatch", "CloudTrail", "KMS", "VPC", "boto3", "S3 Tables|Iceberg", "Free Tier"] },
  "adv-07": { part: "cloud", title: "Kafka di produksi: CDC, schema registry, dan stream processing", wajib: [
    "Kafka Connect", "source connector", "sink connector", "Debezium", "WAL", "snapshot", "before", "after", "tombstone", "outbox", "schema registry", "Avro", "Protobuf", "backward|BACKWARD", "forward|FORWARD", "FULL", "partition key|kunci pesan", "replication factor", "acks", "idempotent producer|enable.idempotence", "transaksi", "consumer lag", "rebalanc", "commit offset",
    "log compaction|compaction", "retention", "dead letter", "Kafka Streams", "ksqlDB", "Flink", "stateful", "watermark", "checkpoint", "stream-table join|join stream", "backpressure", "Event Hubs", "KRaft"] },
  "adv-05": { part: "advanced", title: "Merilis perubahan tanpa merusak yang sudah jalan", wajib: [
    "dev", "staging", "prod", "konfigurasi per lingkungan", "migrasi skema", "expand and contract|tambah dulu, buang belakangan", "Flyway", "Liquibase", "Alembic", "kompatibel mundur", "blue-green", "canary", "feature flag", "rollback", "roll forward|maju dengan perbaikan",
    "artifact", "container registry", "approval|persetujuan", "smoke test", "Kubernetes", "KubernetesExecutor", "pod", "Deployment", "Service", "CronJob", "ConfigMap", "Secret", "Helm", "GitOps", "OIDC", "backfill"] },
  "adv-06": { part: "advanced", title: "Data untuk AI: fitur, embedding, dan RAG", wajib: [
    "machine learning", "fitur|feature", "label", "data latih|training", "kebocoran data|data leakage", "feature store", "training-serving skew", "embedding", "cosine similarity|kemiripan kosinus", "vector database|database vektor", "pgvector", "approximate nearest neighbor|ANN",
    "chunk", "RAG", "LLM", "token", "prompt", "JSON", "halusinasi", "evaluasi", "data pribadi", "biaya", "model drift|drift", "MLOps", "asisten kode"] },
  "fabric-00": { part: "fabric", title: "Mengulang fondasi dengan istilah ujian", cakup: [], wajib: [] },
  "fabric-01": { part: "fabric", title: "Mengenal Microsoft Fabric", cakup: ["2.4"], wajib: [] },
  "fabric-02": { part: "fabric", title: "Lakehouse dan mesin Spark", cakup: ["1.1", "2.9"], wajib: [] },
  "fabric-03": { part: "fabric", title: "PySpark, Spark SQL, dan tabel Delta di Fabric", cakup: ["2.9", "2.11", "2.12"], wajib: [] },
  "fabric-04": { part: "fabric", title: "Warehouse dan T-SQL di Fabric", cakup: ["2.4", "2.9", "2.11"], wajib: [] },
  "fabric-05": { part: "fabric", title: "Eventhouse dan KQL", cakup: ["2.4", "2.9", "2.11", "2.12"], wajib: [] },
  "fabric-06": { part: "fabric", title: "Memasukkan data: pipeline, Copy job, dan Dataflow Gen2", cakup: ["1.16", "2.1", "2.8"], wajib: [] },
  "fabric-07": { part: "fabric", title: "Orkestrasi di Fabric: alur kerja, parameter, jadwal, dan Airflow", cakup: ["1.4", "1.17", "1.18"], wajib: [] },
  "fabric-08": { part: "fabric", title: "Shortcut, mirroring, dan memilih tempat simpan", cakup: ["1.3", "2.4", "2.5", "2.6", "2.7"], wajib: [] },
  "fabric-09": { part: "fabric", title: "Pola loading dan transformasi batch di Fabric", cakup: ["2.1", "2.2", "2.9", "2.10", "2.11", "2.12"], wajib: [] },
  "fabric-10": { part: "fabric", title: "Streaming di Fabric 1: waktu, window, dan Eventstream", cakup: ["2.3", "2.16", "2.19"], wajib: [] },
  "fabric-11": { part: "fabric", title: "Streaming di Fabric 2: KQL, Structured Streaming, dan memilih mesin", cakup: ["2.3", "2.13", "2.14", "2.15", "2.17", "2.18", "2.19"], wajib: [] },
  "fabric-12": { part: "fabric", title: "Keamanan di Fabric: siapa boleh melihat apa", cakup: ["1.8", "1.9", "1.10", "1.11", "1.15"], wajib: [] },
  "fabric-13": { part: "fabric", title: "Tata kelola di Fabric: label, endorsement, audit log, dan domain", cakup: ["1.2", "1.12", "1.13", "1.14"], wajib: [] },
  "fabric-14": { part: "fabric", title: "Git, database project, dan deployment pipeline di Fabric", cakup: ["1.5", "1.6", "1.7"], wajib: [] },
  "fabric-15": { part: "fabric", title: "Memantau dan memberi alert di Fabric", cakup: ["3.1", "3.2", "3.3", "3.4"], wajib: [] },
  "fabric-16": { part: "fabric", title: "Menemukan dan memperbaiki error di Fabric", cakup: ["3.5", "3.6", "3.7", "3.8", "3.9", "3.10", "3.11"], wajib: [] },
  "fabric-17": { part: "fabric", title: "Optimasi 1: tabel lakehouse dan Spark", cakup: ["3.12", "3.16"], wajib: [] },
  "fabric-18": { part: "fabric", title: "Optimasi 2: pipeline, warehouse, real-time, dan query", cakup: ["3.13", "3.14", "3.15", "3.17"], wajib: [] },
  "fabric-19": { part: "fabric", title: "Simulasi ujian DP-700", exam: true, wajib: ["studi kasus", "strategi|cara membaca soal", "Microsoft Learn", "menit", "skor|nilai", "domain"] },
  "kerja-01": { part: "kerja", title: "Menjaga layanan data tetap hidup", wajib: [
    "backup", "restore", "point-in-time recovery", "RPO", "RTO", "3-2-1", "disaster recovery", "failover", "business continuity", "high availability", "incident", "severity|tingkat keparahan", "on-call", "eskalasi", "runbook", "root cause", "5 whys|lima kali kenapa", "postmortem", "change management|manajemen perubahan", "change request",
    "rollback", "configuration management|manajemen konfigurasi", "maintenance window|jendela pemeliharaan", "technical debt|utang teknis", "status update", "capacity planning|perencanaan kapasitas", "SLA", "problem management", "daftar risiko|risk register", "mitigasi"] },
  "kerja-02": { part: "kerja", title: "Dari permintaan menjadi produk data", wajib: [
    "requirement|kebutuhan", "stakeholder", "user story", "acceptance criteria|kriteria diterima", "ruang lingkup|scope", "prototype|prototipe", "MVP", "proof of concept", "Agile", "Scrum", "sprint", "Kanban", "backlog", "estimasi", "perkiraan biaya", "TCO|total cost of ownership", "build vs buy|membuat atau membeli", "net zero", "jejak karbon", "keberlanjutan",
    "data lokal|local", "remote", "terdistribusi", "dokumentasi", "presentasi", "trade-off", "evaluasi", "lessons learned", "daur hidup|lifecycle", "decommission|dipensiunkan", "aksesibilitas", "mentoring", "pair programming"] },
  "kerja-03": { part: "kerja", title: "Privasi, hukum, dan etika data", wajib: [
    "UK GDPR", "Data Protection Act 2018", "UU PDP|Undang-Undang Nomor 27 Tahun 2022", "personal data|data pribadi", "special category", "controller", "processor", "lawful basis|dasar hukum", "consent|persetujuan", "legitimate interests", "data minimisation|minimisasi", "storage limitation|masa simpan", "right to erasure|hak dihapus", "subject access request",
    "satu bulan|one month", "72 jam|72 hours", "DPIA", "ICO", "anonimisasi", "pseudonimisasi", "transfer", "retention", "legal hold", "open data", "Open Government Licence", "data administratif", "data riset", "lisensi", "enrichment|pengayaan", "bias", "sumber data yang etis", "Freedom of Information"] },
  "kerja-04": { part: "kerja", title: "Analitik, statistik, dan peramalan sederhana", wajib: [
    "descriptive|deskriptif", "diagnostic|diagnostik", "predictive|prediktif", "prescriptive|preskriptif", "rata-rata", "median", "standar deviasi|simpangan baku", "distribusi", "sampel", "korelasi", "sebab-akibat|kausal", "outlier|pencilan", "z-score", "IQR", "moving average|rata-rata bergerak", "musiman|seasonality", "tren", "regresi linear", "peramalan|forecast",
    "MAE", "MAPE", "naive|ramalan naif", "A/B test", "confidence interval|rentang keyakinan", "ambang peringatan", "horizon scanning|mengikuti perkembangan"] },
};

// Topik Fabric yang wajib ada di salah satu bab bagian Fabric (fabric-01 sampai fabric-19), dikelompokkan menurut bidangnya.
// Dijaga tools/tests/cakupan.test.mjs, karena satu topik boleh dibahas di bab mana pun di bagian itu.
export const TOPIK_FABRIC = {
  "Menyiapkan workspace: Spark, OneLake, domain, dan Airflow": [
    "OneLake SAS|SAS", "storage tier|Cool", "lifecycle management", "MSFabricRunJobOperator", "F SKU|F2", "capacity unit", "trial", "tenant", "workspace settings", "Data Engineering/Science", "starter pool", "custom pool|custom Spark pool", "node size|ukuran node", "autoscale", "dynamic allocat", "environment", "Runtime", "high concurrency",
    "session timeout|batas waktu sesi", "resource profile", "optimistic job admission|job admission", "domain", "subdomain", "domain admin", "domain contributor", "OneLake", "cache shortcut|shortcut cach", "soft delete", "diagnostic", "Apache Airflow",
    "triggerer", "autoscaling|autoscale", "Contributor", "Admin", "workspace identity"],
  "Lakehouse dan PySpark di Fabric": [
    "materialized lake view", "Tables", "Files", "managed table", "external table", "shortcut", "lakehouse schema|schema di lakehouse", "SQL analytics endpoint", "default lakehouse", "abfss://", "%%sql", "%%configure", "display(", "inferSchema", "StructType", "saveAsTable",
    "overwrite", "append", "mergeSchema", "overwriteSchema", "MERGE INTO", "DESCRIBE HISTORY", "VERSION AS OF", "RESTORE", "notebookutils", "Spark job definition", "%pip|inline installation", "Load to Tables", "metadata sync|sinkronisasi metadata",
    "T-SQL notebook", "V-Order"],
  "Warehouse dan T-SQL di Fabric": [
    "SQL analytics endpoint", "COPY INTO", "CTAS", "INSERT … SELECT|INSERT...SELECT|INSERT INTO", "OPENROWSET", "SELECT INTO", "tiga bagian", "NOT ENFORCED", "IDENTITY", "varchar(max)|varchar(8000)", "nvarchar", "decimal", "MERGE", "view", "stored procedure",
    "table-valued function", "temp table|#", "snapshot isolation", "zero-copy clone|CLONE OF", "TIMESTAMP AS OF", "retention|masa simpan", "restore point", "warehouse snapshot", "ROW_NUMBER", "schema", "SQL database"],
  "Eventhouse dan KQL": [
    "KQL database", "KQL queryset", "ingestion mapping", ".create table", ".show", "where", "project", "project-away", "extend", "summarize", "count()", "dcount", "countif", "arg_max", "bin(", "ago(", "datetime", "timespan", "between", "has", "contains",
    "startswith", "=~", "in~|in (", "top", "take", "distinct", "sort by", "innerunique", "leftouter", "leftanti", "lookup", "union", "let", "render", "make-series", "mv-expand", "parse", "make_list|make_set", "percentile", "case(", "iff(",
    "todynamic|parse_json", "stored function", "materialized view", "retention policy", "caching policy", "hot cache", "OneLake availability", "row_number()", "prev("],
  "Pipeline: activity, parameter, dan expression": [
    "Copy data", "connection", "on-premises data gateway", "virtual network data gateway", "mapping", "ForEach", "If Condition", "Switch", "Until", "Wait", "Lookup", "Get Metadata", "Set variable", "Append variable", "Filter", "Fail", "Invoke pipeline",
    "Delete data", "Script", "Stored procedure", "Notebook", "Web", "Webhook", "Upon success|On success", "Upon failure|On fail", "Upon completion|On completion", "Upon skip|On skip", "retry", "timeout", "@pipeline().parameters", "@activity(", "@variables(|Set variable",
    "@item()", "@concat(", "formatDateTime", "utcnow()", "@pipeline().RunId", "library variables|variable library", "first row only", "exit value", "firstRow", "output"],
  "Dataflow Gen2, notebook, jadwal, dan memilih alat": [
    "Dataflow Gen2", "Power Query", "data destination", "replace", "append", "staging", "fast copy", "query folding", "incremental refresh", "parameter", "notebookutils.notebook.run", "runMultiple", "notebook.exit", "parameter cell|sel parameter", "DAG",
    "Apache Airflow job", "schedule", "zona waktu|time zone", "event-based trigger|pemicu berbasis event", "Activator", "OneLake events", "Azure Blob Storage events", "job events", "Copy job", "concurrency", "interval", "Dataflow Gen1"],
  "Jalan masuk data: salin, shortcut, atau mirroring": [
    "internal shortcut", "external shortcut", "Amazon S3", "ADLS Gen2", "Google Cloud Storage", "Dataverse", "S3 compatible", "on-premises", "passthrough", "delegated", "Tables", "Files", "spasi", "cache", "shortcut transformation", "mirroring",
    "database mirroring|mirrored database", "metadata mirroring", "open mirroring", "Azure SQL Database", "Snowflake", "Azure Cosmos DB", "Azure Databricks", "SQL Server", "change feed|CDC", "landing zone", "gratis|tidak dikenai", "Copy job",
    "Copy activity|Copy data", "decision guide|panduan memilih", "Lakehouse", "Warehouse", "Eventhouse", "SQL database", "Cosmos DB in Fabric"],
  "Full load, incremental load, dan data yang bermasalah": [
    "full load", "incremental load", "watermark", "control table", "Lookup", "CDC", "MERGE", "append", "overwrite", "Copy job", "staging", "conformed dimension", "surrogate key", "SCD", "unknown member", "inferred member", "late-arriving", "dropDuplicates",
    "ROW_NUMBER", "arg_max", "fillna|na.fill", "COALESCE", "ISNULL", "isempty", "coalesce(", "denormal", "groupBy", "summarize", "GROUP BY", "PySpark", "T-SQL", "KQL", "replaceWhere", "change data feed", "idempoten", "date dimension|dimensi tanggal"],
  "Streaming 1: Eventstream dan window": [
    "event time", "processing time", "out-of-order|tidak berurutan", "late event|event terlambat", "watermark", "tumbling", "hopping", "sliding", "session", "snapshot", "Real-Time hub", "Eventstream", "source", "Azure Event Hubs", "Azure IoT Hub|IoT Hub",
    "custom endpoint", "CDC", "Filter", "Manage fields", "Aggregate", "Group by", "Union", "Expand", "Join", "SQL operator", "destination", "Eventhouse", "direct ingestion", "event processing before ingestion", "Lakehouse", "Activator", "derived stream",
    "default stream", "schema", "consumer group", "throughput", "retention"],
  "Streaming 2: Eventhouse, Structured Streaming, dan memilih mesin": [
    "dropDuplicatesWithinWatermark", "update policy", "materialized view", "stored function", "streaming ingestion", "queued ingestion|batching", "bin(", "make-series", "session_count|row_window_session", "readStream", "writeStream", "format(\"eventhubs\"|Event Hubs|Kafka", "withWatermark",
    "window(", "checkpointLocation", "outputMode", "append", "complete", "update", "processingTime", "availableNow", "foreachBatch", "Spark job definition", "retry policy", "native table", "external_table", "OneLake shortcut", "query acceleration", "hot",
    "exactly-once", "at-least-once", "medallion", "Eventstream", "memilih"],
  "Akses: workspace, item, baris, kolom, dan berkas": [
    "Admin", "Member", "Contributor", "Viewer", "security group", "least privilege|hak akses minimum", "Share", "ReadData", "ReadAll", "Build", "Reshare", "Execute", "GRANT", "DENY", "REVOKE", "object-level|OBJECT::", "column-level", "row-level security",
    "CREATE SECURITY POLICY", "predicate|predikat", "SCHEMABINDING", "USER_NAME()", "dynamic data masking|ADD MASKED", "default()", "email()", "partial(", "random(", "UNMASK", "OneLake security", "data access role|role OneLake|DefaultReader", "DefaultReader", "folder",
    "user's identity|identitas pengguna", "delegated identity", "Spark", "SQL analytics endpoint", "service principal", "KQL"],
  "Tata kelola: label, endorsement, audit, dan domain": [
    "sensitivity label", "Microsoft Purview", "Information Protection", "mandatory|wajib diberi label", "default label", "inheritance|pewarisan", "downstream", "encrypt|enkripsi", "ekspor", "endorsement", "Promoted", "Certified", "Master data", "audit log",
    "Purview Audit", "SQL audit logs", "sys.fn_get_audit_file", "domain", "delegat", "lineage", "impact analysis", "OneLake catalog", "tag", "workspace identity", "trusted workspace access", "managed private endpoint", "private link", "conditional access",
    "customer-managed key", "outbound"],
  "Git, database project, dan deployment pipeline": [
    "pre-deployment", "post-deployment", "Azure DevOps", "GitHub", "branch", "folder", "commit", "Update", "conflict|konflik", "Undo", "branch out", "Uncommitted", "item definition|definisi item", "tidak menyimpan data|bukan isi data", "logicalId|.platform", "database project", ".sqlproj",
    "DACPAC", "SqlPackage", "schema compare", "publish", "build", "VS Code", "deployment pipeline", "stage", "pairing|dipasangkan", "autobinding", "deployment rule", "data source rule|deployment rule", "parameter rule|deployment rule", "selective deploy|deploy sebagian|Select related",
    "backward deployment", "compare", "deployment history|riwayat", "variable library", "value set", "fabric-cicd", "REST API", "Fabric CLI"],
  "Memantau dan memberi alert": [
    "fallback", "empat kali|four consecutive|4 kegagalan", "Monitor hub", "30 hari|30 days", "run history|riwayat run", "duration breakdown|durasi", "rows read|rows written", "Copy job", "mirroring", "replication status|Monitor replication", "data insights", "Dataflow Gen2", "refresh history", "Spark application|aplikasi Spark", "Spark history server",
    "query insights", "queryinsights.exec_requests_history", "sys.dm_exec_requests", "KILL", "semantic model", "Direct Lake", "framing", "Activator", "rule", "Teams", "Office 365 Outlook|activity Outlook", "job events", "Capacity events|capacity overview",
    "schedule failure|gagal jadwal", "workspace monitoring", "SemanticModelLogs|EventhouseQueryLogs", "Capacity Metrics", "smoothing", "bursting", "throttling|pengereman|direm", "interactive", "background", "CU", ".show ingestion failures", ".show queries"],
  "Membaca error dan memperbaikinya": [
    "500.000|500,000", "64 MB", "pipeline", "error code|kode error", "Rerun from failed activity|rerun", "credential|kredensial", "gateway", "timeout", "fault tolerance", "skip incompatible", "Dataflow Gen2", "data destination", "privacy|formula firewall", "notebook",
    "AnalysisException", "OutOfMemory|out of memory", "ConcurrentAppendException|ConcurrentWrite", "TooManyRequestsForCapacity", "ModuleNotFoundError", "Livy", "Eventhouse", "mapping", ".show ingestion failures", "permanent", "transient", "Eventstream",
    "runtime logs", "deserializ", "T-SQL", "snapshot isolation", "24556|update conflict", "MD sync|metadata sync|sinkronisasi", "shortcut", "403|Forbidden", "target dipindah", "firewall", "Direct Lake", "kapasitas"],
  "Optimasi 1: tabel lakehouse dan Spark": [
    "small file|berkas kecil", "OPTIMIZE", "bin-compaction|bin compaction", "V-Order", "Z-Order", "liquid clustering", "VACUUM", "retention", "optimize write|optimized write", "auto compaction", "deletion vector", "adaptive target file size|target file size",
    "partisi", "data skipping", "statistik", "table maintenance", "resource profile", "readHeavyForSpark|readHeavyForPBI", "writeHeavy", "native execution engine", "high concurrency", "autoscale", "dynamic allocation", "single node|satu node", "broadcast",
    "shuffle", "AQE|Adaptive Query Execution", "skew", "cache", "UDF", "coalesce", "repartition", "Spark UI", "Spark advisor", "intelligent cache", "autotune", "checkpoint"],
  "Optimasi 2: pipeline, warehouse, Eventstream, dan Eventhouse": [
    "intelligent throughput optimization", "degree of copy parallelism", "partition option|opsi partisi", "staging", "batch count", "Sequential", "fast copy", "Copy job", "statistics|statistik", "tipe data", "CTAS", "INSERT satu per satu", "data clustering",
    "CLUSTER BY", "result set caching", "data compaction", "hot cache|cache", "queryinsights.long_running_queries", "V-Order", "SQL pools|workload|custom SQL pool", "query hint|OPTION (", "throughput", "partition count|jumlah partisi", "direct ingestion",
    "caching policy", "retention policy", "partitioning policy", "ingestion batching policy|batching policy", "materialized view", "update policy", "query acceleration", "minimum consumption", "has", "filter waktu", "summarize", "Direct Lake"],
};

export const ID_BARU = Object.keys(BAB_BARU);

// Hal dasar yang wajib ada di bab yang sudah lebih dulu tayang, di luar istilah dan perintah yang direkam di topik-lama.json.
export const BAB_LAMA = {
  "sql-01": ["NULLS LAST", "FETCH", "/*", "huruf besar", "kutip ganda", "nilai seri|nilainya sama"],
  "sql-02": ["NOT BETWEEN", "NOT LIKE", "ESCAPE", "tanda kurung", "IS DISTINCT FROM", "'_"],
  "sql-03": ["GREATEST", "LEAST", "CEIL", "FLOOR", "sisa bagi|modulo", "pembagian bilangan bulat|dibagi bilangan bulat", "numeric", "double precision|float", "TRY_CAST", "CASE kolom WHEN|case status when|CASE sederhana"],
  "sql-04": ["LPAD", "RIGHT(", "INITCAP", "CONCAT_WS"],
  "sql-21": ["timestamptz", "AT TIME ZONE", "BST|waktu musim panas", "MAKE_DATE", "akhir bulan", "isodow|ISO week|minggu ISO", "DATEADD", "DATEDIFF", "EOMONTH"],
  "sql-05": ["urutan pengerjaan|urutan kerja", "BOOL_OR", "BOOL_AND", "rata-rata tertimbang", "HAVING"],
  "sql-06": ["semi-join|semi join", "rentang", "banyak-ke-banyak", "NATURAL JOIN", "ON dan WHERE|di ON|di WHERE"],
  "sql-07": ["> ALL", "> ANY", "NOT IN", "EXCEPT ALL|INTERSECT ALL"],
  "sql-08": ["berputar|siklus", "MAXRECURSION", "MATERIALIZED", "tabel sementara|dibaca dua kali|dipakai dua kali"],
  "sql-09": ["WINDOW", "PERCENT_RANK", "CUME_DIST", "persen dari total|bagian dari total"],
  "sql-10": ["NTH_VALUE", "GROUPS", "IGNORE NULLS|nilai terakhir yang tidak kosong"],
  "sql-11": ["funnel|corong", "churn", "konversi", "pelanggan aktif", "nilai pelanggan"],
  "sql-12": ["ON DELETE", "generated column|kolom terhitung", "varchar", "numeric", "uuid", "boolean", "default"],
  "sql-20": ["TRUNCATE", "DROP TABLE IF EXISTS|IF EXISTS", "UPDATE … FROM|update … from|UPDATE dengan data dari tabel lain", "USING", "SAVEPOINT", "ROLLBACK", "COPY", "NOT MATCHED BY SOURCE"],
  "sql-13": ["index unik|UNIQUE INDEX", "biaya index|memperlambat INSERT", "WITH CHECK OPTION|view yang bisa diubah", "CONCURRENTLY"],
  "model-01": ["BCNF", "denormalisasi", "kardinalitas", "data lake"],
  "model-02": ["galaxy schema|fact constellation", "drill across|menggabungkan dua fakta", "empat langkah|4 langkah"],
  "model-04": ["fakta yang datang terlambat|late arriving fact"],
  "model-05": ["soft delete", "baris yang dihapus|dihapus di sumber", "CDC|change data capture", "tabel kontrol|control table"],
  "tools-01": ["Get-Help", "Select-String", "Invoke-WebRequest|curl"],
  "tools-02": ["git stash", "git fetch", "git reset", "git rebase", "git tag", "git blame", "--amend", "cherry-pick", "trunk-based", "Gitflow|GitFlow", "git clone", "git restore"],
  "tools-03": [".dockerignore", "multi-stage", "ENTRYPOINT", "healthcheck", "network|jaringan", "docker logs", "docker exec", "prune", "bukan root|non-root"],
  "tools-04": ["\\copy", "bcp", "pg_dump", "SQL Server Agent", "connection string", "dua jendela|dua terminal"],
  "py-01": ["Decimal", "//", "**", "%", "0.1 + 0.2"],
  "py-02": ["Counter", "defaultdict", "key=", ".append", ".extend", ".pop", "bisa diubah|mutable", "match"],
  "py-03": ["nilai bawaan", "docstring", "scope|jangkauan", "zoneinfo", "timedelta", "strptime", "strftime", "pip"],
  "py-04": ["gzip", "zipfile", "glob", "DictWriter", "newline", "shutil"],
  "py-05": ["value_counts", "concat", "query(", "between", "validate", "copy"],
  "py-06": ["na_values", "parse_dates", "usecols", "sep=", "decimal", "on_bad_lines", "encoding"],
  "pipe-02": ["POST", "curl", "OpenAPI", "Retry-After", "session"],
  "pipe-05": ["secrets", "workflow_dispatch", "matrix", "artifact", "cache"],
  "cloud-01": ["availability zone", "redundan", "scale up|menambah ukuran", "scale out|menambah jumlah", "hybrid", "multicloud|multi-cloud", "spot"],
  "cloud-03": ["Hadoop", "HDFS", "MapReduce", "Hive", "YARN"],
  "cloud-04": ["Iceberg", "Hudi", "RESTORE", "change data feed", "liquid clustering", "deletion vector", "ORC", "Avro"],
  "cloud-06": ["Athena", "Glue", "Lake Formation", "Dataproc", "Composer", "Dataflow"],
  "adv-02": ["CAP", "sharding", "Cosmos DB", "DynamoDB", "Elasticsearch", "Cassandra", "Neo4j"],
  "adv-03": ["for_each", "terraform import|import", "output", "Bicep", "data source"],
  "adv-04": ["enkripsi", "TLS", "rotasi", "ISO 27001", "Cyber Essentials", "least privilege|hak akses minimum"],
  "career-02": ["security clearance", "IR35", "kontraktor"],
  "career-03": ["perkiraan volume|perkirakan volume", "take-home|tugas dibawa pulang", "SLA|seberapa segar"],
};
/** Semua topik wajib satu bab, baik bab baru maupun bab yang sudah ada. */
export const wajibDi = (id) => BAB_LAMA[id] || (BAB_BARU[id] || { wajib: [] }).wajib;
