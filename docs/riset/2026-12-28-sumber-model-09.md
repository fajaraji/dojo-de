# Sumber bab model-09 (Data Vault), dibaca 2026-12-28

- Hub: daftar unik business key; kolom hash key, business key, load date, record source; dimuat bertahap (menambah baris) → https://automate-dv.readthedocs.io/en/latest/tutorial/tut_hubs/
- Link: hash dari gabungan kunci, kunci hub, load date, source → https://automate-dv.readthedocs.io/en/latest/tutorial/tut_links/
- Satellite: PK induk + load date, hashdiff, keterangan, effective from opsional → https://automate-dv.readthedocs.io/en/latest/tutorial/tut_satellites/
- Hash bawaan MD5 (pilihan sha1, sha); upper, trim; pengganti NULL ^^; pemisah ||; hashdiff bisa tanpa upper; collision baru diperingatkan di atas beberapa miliar baris; ganti algoritma perlu muat ulang; MD5 bukan untuk rahasia → https://automate-dv.readthedocs.io/en/latest/best_practises/hashing/
- PIT: bagian business vault, menunjuk load date satellite per as-of date, berguna untuk dua satellite atau lebih dengan laju berbeda → https://automate-dv.readthedocs.io/en/latest/tutorial/tut_point_in_time/
- Bridge: bagian business vault, kunci hub dan link per as-of date, tanpa isi satellite → https://automate-dv.readthedocs.io/en/latest/tutorial/tut_bridges/
- Effectivity satellite pada link, tanggal akhir jauh di depan untuk yang terbuka → https://automate-dv.readthedocs.io/en/latest/tutorial/tut_eff_satellites/
- Transactional (non-historized) link → https://automate-dv.readthedocs.io/en/latest/tutorial/tut_nh_links/
- Multi-active satellite: kunci anak ikut di primary key → https://automate-dv.readthedocs.io/en/latest/tutorial/tut_multi_active_satellites/
- Data Vault di lapisan silver, mart dimensional Kimball di gold → https://www.databricks.com/glossary/data-vault
- Kimball bus architecture (conformed dimension, bus matrix) dibanding Corporate Information Factory (3NF lalu mart); gabungan keduanya mahal → https://www.kimballgroup.com/2004/03/differences-of-opinion/

## Tidak ditemukan di sumber resmi (ditulis sebagai praktik umum atau pendapat)

- Definisi raw vault dan business vault secara lengkap (AutomateDV hanya menyebut PIT dan bridge bagian business vault).
- Ghost record, same-as link, satellite penanda status untuk hard delete, applied date: ditulis sebagai pola yang sering dipakai tim.
- Patokan "kapan berlebihan": pendapat penulis, sudah ditandai di halamannya.
- ANALYZE sesudah pemuatan besar sangat disarankan; tanpa statistik perencana bisa salah memilih rencana; autovacuum bisa menjalankannya sendiri → https://www.postgresql.org/docs/current/populate.html (bagian Run ANALYZE Afterwards)
- reltuples -1 berarti tabel belum pernah di-vacuum atau di-analyze → https://www.postgresql.org/docs/current/catalog-pg-class.html
- Waktu 34 detik, 0,2 detik, dan 0,14 detik: diukur sendiri di PGlite pada laptop penulis, 2026-12-28
