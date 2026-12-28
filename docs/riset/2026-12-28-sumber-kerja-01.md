# Sumber bab kerja-01 (dibaca 28 Desember 2026)

- 3-2-1 = minimal 3 salinan, 2 perangkat, 1 offsite; tidak mewajibkan offline; NCSC menambah aturan offline; cadangan diuji berkala → https://www.ncsc.gov.uk/blog-post/offline-backups-in-an-online-world
- pg_dump potret satu database, tidak memuat role/tablespace; pg_dumpall --globals-only; pg_restore → https://www.postgresql.org/docs/current/backup-dump.html
- PITR: base backup + arsip WAL, restore_command, recovery.signal, titik berhenti sesudah base backup, seluruh cluster, WAL penuh membuat server berhenti (halaman versi 19) → https://www.postgresql.org/docs/current/continuous-archiving.html
- Standby warm/hot, replikasi sinkron/asinkron → https://www.postgresql.org/docs/current/high-availability.html
- Definisi BC, HA, DR, RPO, RTO, failover, failback; 99,9% sekitar 43 menit, 99,95% sekitar 21 menit per bulan; latihan DR; change control → https://learn.microsoft.com/en-us/azure/reliability/concept-business-continuity-high-availability-disaster-recovery
- Azure SQL Database: full mingguan, differential 12/24 jam, log sekitar 10 menit, retensi bawaan 7 hari, 1-35 (Basic 1-7); restore membuat database baru → https://learn.microsoft.com/en-us/azure/azure-sql/database/automated-backups-overview
- Restore tidak bisa menimpa database yang ada → https://learn.microsoft.com/en-us/azure/azure-sql/database/recovery-using-backups
- On-call: 5 menit / 30 menit, primary/secondary, maksimal 2 insiden per giliran 12 jam, satu insiden sekitar 6 jam → https://sre.google/sre-book/being-on-call/
- Peran insiden, kapan menyatakan insiden, serah terima, dokumen insiden hidup → https://sre.google/sre-book/managing-incidents/
- Postmortem blameless, pemicu, tinjauan → https://sre.google/sre-book/postmortem-culture/
- Sekitar 70% gangguan akibat perubahan pada sistem berjalan → https://sre.google/sre-book/introduction/ (dibaca lewat ringkasan hasil pencarian, halaman tidak dibuka penuh)
- Tabel P1-P4 GDS (ditinjau terakhir 29 Juli 2024) → https://gds-way.digital.cabinet-office.gov.uk/standards/incident-management.html
- Orange Book: kemungkinan dan konsekuensi, pilihan penanganan risiko → https://assets.publishing.service.gov.uk/media/6453acadc33b460012f5e6b8/HMT_Orange_Book_May_2023.pdf (ringkasan pencarian)
- GovS 005: technical debt = biaya refactoring akibat perbaikan cepat → https://assets.publishing.service.gov.uk/media/661653b13fe61a4f683ea709/GovS005_Digital_v2.1_2023.pdf (ringkasan pencarian)
- 5 whys: sekitar lima kali sebagai patokan → https://www.england.nhs.uk/commissioning/wp-content/uploads/sites/44/2017/11/the_handbook_of_quality_and_service_improvement_tools_2010-2.pdf (ringkasan pencarian)
- Drift pengaturan dan perubahan lewat kode → https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/manage/administer (ringkasan pencarian)

Klaim lemah: definisi problem management, known error, dan workaround dari ITIL tidak dibaca di sumber resmi (ITIL berbayar). Tabel SEV1-SEV3, RPO 1 jam dan RTO 4 jam TokoKita adalah contoh karangan.
