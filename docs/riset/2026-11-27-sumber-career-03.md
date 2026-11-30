# Catatan sumber bab career-03 (Latihan wawancara data engineer)

Diverifikasi 27 Nov 2026 dengan WebFetch ke situs resmi (Context7 tidak dipakai, sesuai persetujuan pemilik kursus). Angka data dihitung dengan `node tools/query.mjs` dan dengan menjalankan kode di Pyodide (Node).

## Klaim tentang alat dan nasihat resmi

| # | Klaim di bab (ringkas) | URL resmi | Status |
|---|---|---|---|
| 1 | STAR = Situation (keadaan), Task (tugas), Action (tindakan), Result (hasil + apa yang dipelajari) | https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method | cocok |
| 2 | STAR membantu menjawab pertanyaan wawancara secara lengkap; contoh singkat dan langsung ke inti, dari pekerjaan/rumah/kegiatan sukarela; diucapkan seperti bercakap; siap untuk pertanyaan lanjutan | https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method | cocok |
| 3 | Bentuk wawancara: tatap muka, telepon, video, assessment centre (tugas dan kegiatan; dilihat cara bekerja dengan orang lain, menghadapi masalah, berkomunikasi), presentasi | https://nationalcareers.service.gov.uk/careers-advice/interview-advice | cocok |
| 4 | Persiapan: baca deskripsi pekerjaan, pelajari situs perusahaan, baca ulang CV, siapkan contoh, berlatih dengan orang yang dipercaya | https://nationalcareers.service.gov.uk/careers-advice/interview-advice | cocok |
| 5 | Wawancara video: coba mikrofon dan perangkat lunak, masuk paling lambat setengah jam sebelumnya, pakai komputer/laptop bukan tablet/ponsel, tempat tenang dan cukup cahaya, kamera setinggi mata, beri jeda supaya tidak memotong pewawancara | https://nationalcareers.service.gov.uk/careers-advice/how-to-do-well-in-video-interviews/ | cocok |
| 6 | Tulis pertanyaan untuk pewawancara lebih dulu; contoh pertanyaan (rasanya bekerja di sana, hari kerja biasa, perkembangan perusahaan, pelatihan); boleh tanya kapan dihubungi | https://nationalcareers.service.gov.uk/careers-advice/top-10-interview-questions dan https://nationalcareers.service.gov.uk/careers-advice/interview-advice | cocok (diparafrasekan) |
| 7 | Jam Inggris maju 1 jam Minggu terakhir Maret (British Summer Time), mundur ke GMT Minggu terakhir Oktober | https://www.gov.uk/when-do-the-clocks-change | cocok |
| 8 | PostgreSQL: window function hanya boleh di daftar SELECT dan ORDER BY | https://www.postgresql.org/docs/18/sql-expressions.html (4.2.8) | cocok; juga dibuktikan: `where rn <= 3` gagal "column rn does not exist" |
| 9 | PostgreSQL: rank() dengan loncatan, dense_rank() tanpa loncatan; row_number() mulai 1 per partisi; lag/lead memberi NULL kalau baris tidak ada | https://www.postgresql.org/docs/18/functions-window.html | cocok |
| 10 | PostgreSQL: frame bawaan RANGE UNBOUNDED PRECEDING sampai baris setara terakhir; tanpa ORDER BY seluruh partisi | https://www.postgresql.org/docs/18/sql-expressions.html | cocok |
| 11 | PostgreSQL: syarat di ON diproses sebelum join, di WHERE sesudahnya; penting untuk outer join | https://www.postgresql.org/docs/18/queries-table-expressions.html | cocok |
| 12 | T-SQL: fungsi peringkat dipakai dengan OVER dan tidak menerima ROWS/RANGE; frame bawaan dengan ORDER BY = RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW | https://learn.microsoft.com/en-us/sql/t-sql/queries/select-over-clause-transact-sql | cocok |
| 13 | T-SQL: DATEDIFF(datepart, startdate, enddate) menghitung batas datepart yang dilewati | https://learn.microsoft.com/en-us/sql/t-sql/functions/datediff-transact-sql | cocok |
| 14 | T-SQL: menambah satuan waktu dengan DATEADD(satuan, angka, tanggal) | https://learn.microsoft.com/en-us/sql/t-sql/functions/datediff-transact-sql (contoh `DATEADD(day, 1, SYSDATETIME())`) | ditulis ulang: kalimat awal "T-SQL tidak punya tipe interval" dihapus karena tidak dicek di halaman tipe data |
| 15 | Fabric Data Factory: Copy job mendukung salinan penuh, bertahap, dan CDC; pipeline bisa dijadwalkan atau dipicu kejadian; integrasi Apache Airflow untuk DAG dengan Python | https://learn.microsoft.com/en-us/fabric/data-factory/data-factory-overview | cocok |
| 16 | pandas drop_duplicates: subset, keep first/last/False | https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.drop_duplicates.html (halaman versi 3.1.1; mesin memakai 3.0.2) | cocok; tidak dikutip di teks, dipakai sebagai latar soal deduplikasi |
| 17 | Python str.split() tanpa pemisah: deretan spasi dianggap satu pemisah; teks kosong/spasi saja menghasilkan [] | https://docs.python.org/3/library/stdtypes.html#str.split | cocok |

## Klaim yang ditulis ulang atau dihapus

| Klaim awal | Status | Alasan |
|---|---|---|
| Susunan tahap wawancara yang "umum" di perusahaan | ditulis ulang | Tidak ada sumber resmi tentang urutan tahap. Ditulis sebagai pembagian latihan kursus, dengan kalimat "setiap perusahaan menyusun proses rekrutmennya sendiri". |
| "Indonesia dan Inggris berbeda beberapa jam, berubah saat musim panas" | ditulis ulang | Diganti dengan tanggal perubahan jam dari GOV.UK; selisih jam persis dengan WIB tidak ditulis. |
| Saran memakai "I" bukan "we" dan pembagian waktu per huruf STAR | dihapus | Tidak ada di halaman STAR National Careers Service. |
| Jawaban STAR "laporan rekonsiliasi yang berjalan bersama pipeline" | ditulis ulang | Di Capstone A laporan rekonsiliasi disimpan di gudang data, bukan dijalankan otomatis oleh pipeline. |
| Statistik pasar kerja / gaji / "perusahaan UK biasanya ..." | tidak ditulis | Tidak ada sumber resmi yang dikutip. Semua nasihat lain ditandai "saran kursus ini". |

## Angka dari data (query / Python)

| Angka di bab | Cara menghitung |
|---|---|
| Kategori 13: 27.900 (1), 31.900 (2), 52.900, 54.900; DENSE_RANK <= 3 → 4 baris | query ranking di contoh bagian live coding |
| 1.251 baris barang, 557 pesanan, rata-rata 204.398 per baris, 459.069 per pesanan; total Oktober 255.701.600 | contoh Python + query total harian |
| Top 2 per kategori Q3 2025: 26 baris, tanpa seri | solusi career-03-05 |
| Retensi 30 hari: android 46/12/26,1; ios 25/9/36,0; web 39/11/28,2; 0 pasangan customer_id+order_ts kembar | solusi career-03-06 + query `group by customer_id, order_ts having count(*) > 1` |
| Supplier: 61 baris, 54 SKU, 7 terbuang; TK-10791 dan TK-11043 beda pemasok | query dedup + daftar pasangan |
| Jeda: 1417 (599), 883 (568), 501 (532), 1257 (520), 944 (519); ke-6 = 498 | solusi career-03-08 |
| Tanggal 14 Okt: 130.657.700 = 51,1%; 13 Okt 47,8%; 31 tanggal punya penjualan | query total berjalan |
| Corong: Sep 409/354/232 (56,7%), Okt 414/373/229 (55,3%) | solusi career-03-11 |
| Gold 144 pelanggan; 43 punya pesanan Okt; 101 tidak | query fix |
| Log: ERROR 2, INFO 6, WARNING 2, extract 75.776 (12.007 + 28.495 + 23.559 + 11.715 = jumlah baris orders, order_items, web_events, payments) | solusi career-03-13 + count(*) tabel |
| Dedup Python 12.297 (cancelled 747, completed 10.937, processing 110, returned 334, shipped 169) | solusi career-03-14, sama dengan sql-14-13 |
| Rata-rata per channel: android 234/471.287, ios 120/439.402, web 203/456.612 | solusi career-03-15 |
| Rekonsiliasi: 5.782.717.000 vs 5.569.431.300, selisih 213.285.700, 22 bulan | query sum order_items, sum finance_monthly, sum payments success (cocok dengan model-06) |
