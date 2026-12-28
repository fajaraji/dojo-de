# Sumber tools-04 (tambahan 2026-12-28)

Docker dan SQL Server tidak dijalankan. Semua contoh baru adalah contoh baca.

- COPY: berkas dibaca/ditulis server, hak superuser atau pg_read/write_server_files, keluaran COPY n → https://www.postgresql.org/docs/18/sql-copy.html
- \copy: berkas di klien, tidak butuh superuser → https://www.postgresql.org/docs/18/app-psql.html
- pg_dump: format, -n, -t, --schema-only, --data-only, tidak memblokir pembaca/penulis, peran lewat pg_dumpall → https://www.postgresql.org/docs/18/app-pgdump.html
- pg_restore: -d, -l, --clean --if-exists, format yang dibaca → https://www.postgresql.org/docs/18/app-pgrestore.html
- Connection string libpq (URI, kata kunci, bawaan user/dbname, sslmode prefer, connect_timeout) → https://www.postgresql.org/docs/18/libpq-connect.html
- pgpass.conf / .pgpass → https://www.postgresql.org/docs/18/libpq-pgpass.html ; PGPASSWORD tidak disarankan → https://www.postgresql.org/docs/18/libpq-envars.html
- Kata kunci .NET → https://learn.microsoft.com/en-us/dotnet/api/system.data.sqlclient.sqlconnection.connectionstring
- Kata kunci ODBC Driver 18 → https://github.com/microsoftdocs/sql-docs/blob/main/docs/connect/odbc/configure-connections.md
- bcp: in/out/queryout, -c, -t, -F, -u, sandi ditanyakan tanpa -P → https://learn.microsoft.com/en-us/sql/tools/bcp/bcp-utility
- bcp ada di image container SQL Server Linux → https://learn.microsoft.com/en-us/sql/linux/sql-server-linux-setup-tools
- BACKUP DATABASE, RESTORE VERIFYONLY → https://github.com/microsoftdocs/sql-docs/blob/main/docs/t-sql/statements/restore-statements-verifyonly-transact-sql.md
- pg_blocking_pids → https://www.postgresql.org/docs/18/functions-info.html ; idle in transaction, wait_event_type → https://www.postgresql.org/docs/18/monitoring-stats.html
- pg_cancel_backend, pg_terminate_backend → https://www.postgresql.org/docs/18/functions-admin.html
- lock_timeout, idle_in_transaction_session_timeout bawaan 0 → https://www.postgresql.org/docs/18/runtime-config-client.html
- Kunci baris tidak menahan SELECT; deadlock dideteksi dan salah satu dibatalkan → https://www.postgresql.org/docs/current/explicit-locking.html
- SQL Server READ COMMITTED dengan READ_COMMITTED_SNAPSHOT OFF menahan pembaca → https://learn.microsoft.com/en-us/sql/t-sql/statements/set-transaction-isolation-level-transact-sql
- blocking_session_id, KILL → https://learn.microsoft.com/en-us/troubleshoot/sql/database-engine/performance/understand-resolve-blocking
- SET LOCK_TIMEOUT bawaan -1 → https://learn.microsoft.com/en-us/sql/t-sql/statements/set-lock-timeout-transact-sql
- Agent: job, step, schedule → https://learn.microsoft.com/en-us/ssms/agent/sql-server-agent ; sp_add_job/jobstep/schedule/attach/jobserver/start → https://learn.microsoft.com/en-us/sql/relational-databases/system-stored-procedures/sp-add-job-transact-sql (dan halaman sejenis)
- MSSQL_AGENT_ENABLED, Agent bawaannya mati → https://learn.microsoft.com/en-us/sql/linux/sql-server-linux-configure-environment-variables
- sp_help_jobhistory, run_status, View History → https://github.com/microsoftdocs/sql-docs/blob/main/docs/relational-databases/system-stored-procedures/sp-help-jobhistory-transact-sql.md
- pg_cron: schedule, unschedule, job_run_details, shared_preload_libraries → https://github.com/citusdata/pg_cron
