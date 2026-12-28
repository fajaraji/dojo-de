# Dojo v4: kelengkapan materi

Tanggal mulai: 28 Desember 2026. Rencana ini menggantikan keputusan V11 di `2026-12-25-dojo-v3-penyampaian.md` yang tidak menambah topik, dan menghapus berkas contoh sebagai patokan.

## Kenapa

Versi 3 membuat materi lebih mudah dibaca, tetapi ada dua akibat buruk:

1. Aturan gaya membatasi jumlah bagian dan panjang halaman, sehingga bagian lama digabung dan bentuk umum perintah hilang (misalnya `ALTER TABLE … DROP COLUMN`, `git restore`, `> ALL`).
2. Topik yang belum ada tidak ditambah, dengan alasan sudah dibahas di materi DP-700 yang terpisah. Materi terpisah itu tidak pernah selesai.

Prinsip sejak rencana ini: **lengkap dulu, lalu mudah.** Kalau halaman terlalu panjang, tambah halaman atau bab. Topik tidak pernah dikurangi.

## Ukuran lengkap

Bukan pendapat penulis, tetapi dua daftar luar yang dicocokkan butir demi butir:

| Daftar | Butir | Sumber |
|---|---|---|
| Standar pekerjaan data engineer di Inggris (ST1386 v2.0) | 30 pengetahuan (K1–K30) dan 29 keterampilan (S1–S29) | https://skillsengland.education.gov.uk/apprenticeships/st1386-v2-0 |
| Yang diminta lowongan di UK | 30 terbanyak | https://www.itjobswatch.co.uk/jobs/uk/data%20engineer.do, 2.331 lowongan tetap, 6 bulan sampai 27 Desember 2026. SQL 36,3%, Python 31,0%, Azure 27,3%, ETL 22,4%, data modelling 22,0%, data quality 19,5%, AI 19,3%, CI/CD 17,9%, AWS 16,3%, Databricks 16,0%, PySpark 12,4%, Azure Data Factory 10,4%, Power BI 9,9% |

Pemetaannya ditulis di `dojo/content/cakupan.js` dan tampil di situs sebagai halaman "Daftar cakupan". Uji otomatis gagal kalau satu butir tidak punya halaman, atau kalau sebuah topik wajib (`dojo/tools/topik-bab.mjs`, `dojo/tools/topik-lama.json`) hilang dari babnya.

## Keputusan

- Id bab dan id soal tidak pernah berubah, karena progres pembaca disimpan dengan id itu.
- Nomor bab dihitung saat halaman ditampilkan, jadi menyisipkan bab tidak merusak rujukan "bab N".
- Bab yang belum selesai ditulis berupa kerangka `draft: true` dan tidak tampil di situs.
- Fakta tentang alat diperiksa ke dokumentasi resmi lewat Context7; kalau halamannya tidak ada di sana, langsung ke situs resminya. Catatan sumber: `docs/riset/2026-12-28-sumber-<id>.md`.
- Alat yang tidak bisa dijalankan di browser (Fabric, Databricks, Snowflake, Airflow, dbt, Spark) diajarkan dengan kode yang bisa dibaca, hasil yang dihitung di PostgreSQL atau Python dari data yang sama, dan langkah mencobanya di layanan gratis resminya. Halaman menyebut terus terang bahwa kodenya belum dijalankan di alat aslinya.
- Soal bergaya ujian selalu buatan sendiri. Bocoran soal ujian tidak dipakai.

## Tiket

Syarat lulus umum untuk setiap bab baru atau yang dilengkapi:

1. `node tools/check-content.mjs --lesson <id>` lulus.
2. `node tools/cek-topik.mjs <id>` lulus: semua topik wajib ada di penjelasan atau kode.
3. Setiap klaim tentang alat punya URL resmi di catatan sumber.
4. Setiap halaman punya cek pemahaman; bab baru punya minimal 14 soal, termasuk 2 soal tingkat wawancara.
5. Diperiksa pemeriksa lain (bukan penulisnya); temuan yang benar sudah diperbaiki.
6. Semua contoh dan soalnya berjalan di browser (`tools/uji-browser.mjs`) dan halamannya tidak melebar di 375 px.

### A. Aturan dan aplikasi

| Tiket | Isi | Syarat lulus tambahan |
|---|---|---|
| A1 | Batas "4–8 bagian" dan "paling banyak 3 soal" dihapus dari STYLE dan AUTHORING; batas kata per bab dinaikkan | pemeriksa menerima bab panjang dan tetap menolak halaman di atas 700 kata |
| A2 | Tabel "Bentuk umum perintah" di halaman Rangkuman (`perintah`), dan halaman "Semua perintah" serta "Semua istilah" yang bisa dicari | uji unit; isi tabel ikut diperiksa supaya tidak memakai perintah yang belum diajarkan |
| A3 | Jenis soal ujian: pilih beberapa, ya/tidak, urutkan, pasangkan (mode ujian dengan nilai per domain sempat dibuat untuk bab Fabric, lalu dihapus bersama bab itu) | uji unit untuk setiap jenis; uji browser mengeklik jawaban salah dan benar |
| A4 | Halaman "Daftar cakupan" dan uji kelengkapannya | uji gagal kalau satu butir tanpa halaman |
| A5 | Nomor bab dihitung saat tampil; kelompok bab baru di menu dan halaman depan; kerangka bab baru | tautan "bab N" cocok dengan menu |
| A6 | Penjaga topik: daftar topik setiap bab lama direkam, uji gagal kalau ada yang hilang | uji unit |

### B. Mengembalikan yang terpangkas

51 bab dibandingkan dengan versi 2 (commit `ff6a940`), konsep demi konsep. Setiap bab mendapat tabel bentuk umum perintah, dan setiap hal yang hilang dikembalikan sebagai halaman, paragraf, atau baris tabel. Hal dasar yang wajar ada di bab itu tetapi tidak ada di versi mana pun ikut ditambahkan.

### C. Microsoft Fabric lengkap (DP-700): dibatalkan

Dibatalkan pada 28 Desember 2026 sore. Bahan ujian DP-700 punya tempat belajar sendiri, jadi bagian ini membuat materi dobel dan membingungkan. `fabric-00` sampai `fabric-19` dan `cloud-05` ("Fabric untuk DP-700") dihapus. `cloud-02` tetap ada sebagai pengenalan, karena bab Azure, Databricks, Snowflake, dan Power BI memakai penjelasannya. `bi-01` pindah ke Bagian 7. Isi lama dan rencana bagian ini bisa dibuka di riwayat Git sampai commit `dfb37dd`.

### D. Yang dibutuhkan pekerjaan

`sql-15`–`sql-19`, `model-08`–`model-10`, `tools-05`, `py-08`–`py-12`, `pipe-06`–`pipe-09`, `cloud-07`–`cloud-11`, `adv-05`–`adv-07`, `bi-01`, `kerja-01`–`kerja-04`.

Judul dan topik wajib semua bab C dan D ada di `dojo/tools/topik-bab.mjs`.

### E. Penutup

| Tiket | Isi |
|---|---|
| E1 | Bab ujian SQL, capstone, dan wawancara disambungkan ke bab baru |
| E2 | Uji penuh: semua bab, semua uji unit, semua contoh dan soal di browser, lebar 375 px |
| E3 | Pembaca uji: orang atau model yang belum tahu topiknya menjawab semua cek dari teks saja |
| E4 | Tinjauan akhir penasihat, rilis, cek situs yang tayang |

Urutan: A, B, lalu C dan D per gelombang. Setiap gelombang langsung dirilis.

Bab yang menjadi terlalu panjang setelah dilengkapi dipecah, bukan dipotong. `sql-12` (21 halaman) menjadi `sql-12` "Membuat tabel" dan `sql-20` "Mengubah dan memuat data"; id soalnya tetap.

## Tinjauan rencana oleh penasihat (28 Des 2026)

Diterima: satu sumber untuk materi DP-700; pencocokan topik dibuat ketat (dulu "GIN" lolos karena ada di dalam kata "ingin"); `adv-01` (Kafka) dan `adv-07` pindah ke kelompok cloud, sebelum bab yang memakainya; topik tambahan (SAS OneLake, tingkat penyimpanan, daftar risiko, dan lain-lain); latihan dua jendela untuk lock di `tools-04`; bab yang dua kali gagal ditinjau dikerjakan ulang oleh model yang lebih kuat.

Ditolak: memasang Polars dan DuckDB di browser, karena butuh mengunduh paket baru. Keduanya diajarkan dengan kode yang dibaca, dan hasilnya dihitung dengan pandas atau SQL yang setara.

## Status

| Tanggal | Yang selesai |
|---|---|
| 28 Des 2026 | Pengukuran kekurangan; rencana |
| 28 Des 2026 | Aturan dan aplikasi (A): jenis soal ujian, simulasi bernilai, halaman Semua perintah, Semua istilah, dan Daftar cakupan, penjaga topik |
| 28 Des 2026 | B, gelombang 1: SQL, model data, dan alat laptop (`d685000`) |
| 28 Des 2026 | Situs memuat ulang sendiri kalau deploy menyajikan berkas lama dan baru bercampur (`9061c0f`) |
| 28 Des 2026 | B, gelombang 2: Python dasar (`acba30c`), cloud dan Fabric dasar (`739c943`), pipeline (`7131c36`) |
| 28 Des 2026 | B, gelombang 3: pandas, log, streaming, NoSQL, Terraform, keamanan, jembatan DP-700 (`a0beed7`) |
| 28 Des 2026 | B, gelombang 4: portofolio, wawancara, dan persiapan karier (`faca116`). Seluruh 51 bab lama sudah lengkap |
| 28 Des 2026 | D, bab baru `sql-15` (laporan dan statistik) dan `sql-16` (LATERAL, APPLY, QUALIFY, regular expression) (`d3bda24`) |
| 28 Des 2026 | D, bab baru `sql-17` (tabel sementara, PL/pgSQL dan T-SQL prosedural, trigger, SQL dinamis) dan `sql-19` (partisi, jenis index, join, vacuum, columnstore) (`44f9c4d`) |
| 28 Des 2026 | D, bab baru `sql-18` (ACID, tingkat isolasi, MVCC, lock, SKIP LOCKED, deadlock, NOLOCK, index CONCURRENTLY) (`106c635`) |
| 28 Des 2026 | D, bab baru `model-08` (SCD 0/4/5/6/7, bridge, hierarki, factless), `model-09` (Data Vault), `model-10` (arsitektur data, ERD, kontrak data), dan `tools-05` (server Linux dan bash). Pemeriksa kini menolak contoh yang berjalan lebih dari 4 detik (`68c06e9`) |
| 28 Des 2026 | D, bab baru `py-08` (class, generator, decorator, type hint, asyncio), `py-09` (proyek Python: uv, konfigurasi, Ruff, mypy, tes, coverage), `py-10` (database dari Python), dan `py-12` (pandas lanjutan) (`642e466`) |
| 28 Des 2026 | D, bab baru `py-11` (data yang lebih besar dari memori: tipe, potongan, Polars, DuckDB, thread, proses, asyncio) dan `pipe-06` (dbt lanjutan). C, empat bab Fabric pertama: `fabric-00` sampai `fabric-03` (`c4c0a61`) |
| 28 Des 2026 | D, bab baru `pipe-07` (Airflow lanjutan) dan `pipe-08` (sumber semi-terstruktur: SFTP, scraping, XML, log, Excel, PDF, webhook, OAuth, GraphQL, Avro, ORC, schema drift, karantina) (`a31ac3f`) |
| 28 Des 2026 | D, bab baru `pipe-09` (mengukur kualitas data dan kontrak data) dan `cloud-07` (PySpark untuk pekerjaan sehari-hari); C, kalimat `fabric-00` sampai `fabric-03` diperjelas (`b9e56ac`) |
| 28 Des 2026 | D, bab baru `cloud-08` (Azure: penyimpanan, izin, Data Factory, Synapse, Event Hubs, Key Vault, Purview, SSIS) dan `cloud-09` (Databricks); C, `fabric-13` (label, endorsement, audit log, domain) (`e7ae6f5`) |
| 28 Des 2026 | D, bab baru `cloud-11` (AWS: IAM, S3, Glue, Athena, Redshift, Iceberg, Kinesis, DMS, Lake Formation, KMS, VPC, boto3); A, halaman simulasi ujian memakai batang waktu di bawah layar, jumlah soal terjawab, dan studi kasus yang bisa dibuka lagi di setiap soal (`7353a73`) |
| 28 Des 2026 | D, bab baru `cloud-10` (Snowflake dan BigQuery) dan `adv-05` (migrasi skema tanpa merusak pemakai lama, Flyway, Liquibase, Alembic, lingkungan, artifact, OIDC, blue-green, canary, feature flag, rollback, Kubernetes, Helm, GitOps) (`c826f45`) |
| 28 Des 2026 | D, bab baru `adv-06` (data untuk AI dan machine learning: fitur, kebocoran data, embedding, pencarian vektor, RAG, data pribadi), `adv-07` (Kafka di produksi: Debezium, Kafka Connect, schema registry, partition, ISR, transaksi, lag, Kafka Streams, ksqlDB, Flink, Event Hubs), `bi-01` (Power BI: DAX, Power Query, refresh, gateway, RLS, PBIP), `kerja-04` (analitik, statistik, peramalan, A/B test dan jumlah pesertanya, ambang peringatan) (`9d8dc04`) |
| 28 Des 2026 | D selesai: bab baru `kerja-01` (cadangan, pemulihan, insiden, perubahan, risiko, kapasitas), `kerja-02` (kebutuhan, ruang lingkup, estimasi, Scrum, Kanban, biaya, keberlanjutan, kerja jarak jauh, membimbing rekan, aksesibilitas), `kerja-03` (UK GDPR, UU PDP, hak hapus, kebocoran, DPIA, open data, anonimisasi, bias); halaman Power Platform di `bi-01`; E, 77 butir standar kerja dan lowongan di `cakupan.js` sudah menunjuk halamannya (`9674dec`) |
| 28 Des 2026 | C, bab Fabric `fabric-07` (orkestrasi), `fabric-08` (shortcut dan mirroring), `fabric-10` (streaming 1), `fabric-12` (keamanan), `fabric-14` (Git, database project, deployment pipeline), `fabric-15` (memantau dan alert), masing-masing dengan daftar perintah; halaman peta ulangan di `career-03`; arti kredensial dan lisensi dijelaskan di bab awal cloud (`6bb02e2`) |
| 28 Des 2026 | C, bab Fabric `fabric-06` (pipeline, Copy job, Dataflow Gen2, memuat yang berubah saja, change data capture) dengan daftar perintah; dua halaman jaringan di `fabric-13`: storage berfirewall (trusted workspace access) dan pembatasan sambungan keluar (outbound access protection), dengan tiga soal (`dfb37dd`) |
| 28 Des 2026 | C dibatalkan: 20 bab Fabric dan `cloud-05` dihapus, 54 butir DP-700 dikeluarkan dari daftar cakupan, dan sebutan ujian di bab umum dibersihkan. Sisanya 83 bab. E1: halaman terakhir `sql-14` dan `capstone-a` menunjuk ke Bagian 2. Istilah T-SQL, Power BI, DirectQuery, notebook, latency, dan checkpoint masuk daftar istilah |
| 28 Des 2026 | E2 dan E3: 31 bab baru dibaca pembaca uji (model yang hanya melihat teks, tanpa kunci jawaban): 545 dari 545 pertanyaan pemahaman benar. 166 bagian yang menurut mereka kurang jelas ditulis ulang, termasuk satu keterangan yang salah di `kerja-04` (November dan Desember hanya punya satu contoh, bukan dua). 31 soal wawancara berbahasa Inggris diberi artinya. Contoh sertifikasi di `career-02` dibuat umum. Diuji ulang di browser: 632 halaman, 580 contoh, 740 soal, dan lebar layar 375 px, tanpa masalah |
| 28 Des 2026 | E4: penasihat membaca lima bab baru penuh dan sebagian bab lain. Delapan temuannya dibetulkan, lalu dirilis (`7e0056b`). Di situs yang tayang, 91 berkas yang berubah sama dengan repo dan halaman periksa diri (`#uji`) lulus 8 dari 8 |
| 28 Des 2026 | Pemeriksaan kebenaran isi seluruh bab. Contoh dari 6 bab lama ternyata berisi 19 kesalahan nyata, jadi semua bab dibaca, bukan hanya contohnya. Hasilnya 137 temuan: 47 di 26 bab baru dan 90 di 52 bab lama. Setiap temuan dicek dulu dengan query, uji kecil, atau dokumentasi resmi, lalu dibetulkan. Yang paling sering: angka yang disebut dengan nama yang keliru, perbedaan perilaku SQL Server yang tidak disebut, dan saran yang bisa merusak data kalau diikuti |
| 28 Des 2026 | Mode simulasi ujian yang tidak lagi dipakai dihapus dari aplikasi, alat, dan aturan penulisan. Ujian SQL di `sql-14` tetap memakai batas waktu |
