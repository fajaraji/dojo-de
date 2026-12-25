# Cara memeriksa fakta di materi

Setiap klaim tentang alat dan bahasa (PostgreSQL, SQL Server, Python, pandas, Git, Docker, Airflow, dbt, Spark, Delta Lake, Kafka, Terraform, Microsoft Fabric, dan lainnya) dicocokkan dengan dokumentasi resminya. Sejak 27 November 2026 pemilik kursus menyetujui dokumentasi resmi sebagai rujukan, menggantikan Context7 yang dipakai di awal untuk bab SQL dan modeling.

- **Perilaku PostgreSQL** dibuktikan dengan menjalankannya: `node tools/query.mjs "select ..."` (PostgreSQL 18.6, data TokoKita).
- **Perilaku Python dan pandas** dibuktikan di mesin kursus sendiri (Python 3.14, pandas 3.0), karena versi di laptop bisa berbeda.
- **Angka TokoKita** selalu hasil query atau kode, tidak pernah perkiraan.
- **Klaim "tidak ada" atau "tidak bisa"** harus didukung kalimat di dokumentasi. Kalau dokumentasi diam, kalimatnya diubah atau dihapus.
- **Fitur preview** (belum rilis resmi) ditandai di teks, karena statusnya bisa berubah.

Catatan sumber setiap bab ada di `docs/riset/`: klaim, alamat halaman, dan hasil pencocokannya. Pemeriksaan untuk versi Desember 2026 ada di `docs/riset/2026-12-25-sumber-v3.md`.
