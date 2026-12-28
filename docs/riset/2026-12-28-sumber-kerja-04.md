# Sumber bab kerja-04 (analitik, statistik, peramalan)

Dibaca 28 Desember 2026. Angka data TokoKita (karangan) dihitung dengan `tools/query.mjs`; penjualan = qty x unit_price - discount, pesanan dibatalkan tidak dihitung.

- https://www.postgresql.org/docs/current/functions-aggregate.html : corr, regr_slope, regr_intercept, regr_r2 (argumen y, x), stddev_samp.
- https://docs.python.org/3/library/statistics.html : NormalDist.inv_cdf, linear_regression(x, y), correlation, stdev/pstdev.
- https://otexts.com/fpp3/accuracy.html : MAE, MAPE, kelemahan persen error, data latih dan data uji.
- https://otexts.com/fpp3/simple-methods.html : ramalan naif dan naif musiman sebagai patokan.
- https://otexts.com/fpp3/tspatterns.html : tren, musiman, cyclic.
- https://www.itl.nist.gov/div898/handbook/prc/section1/prc16.htm : pagar IQR 1,5.
- https://www.itl.nist.gov/div898/handbook/eda/section3/eda35h.htm : z-score, keterbatasan, masking.
- https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm : rentang keyakinan proporsi, kelemahan pendekatan normal (Wilson).
- https://www.statsmodels.org/stable/generated/statsmodels.stats.proportion.confint_proportions_2indep.html : metode selisih proporsi (wald, newcomb bawaan).
- https://learn.microsoft.com/en-us/fabric/fundamentals/whats-new : halaman "What's new" Fabric memisahkan preview dan tersedia umum.

## Klaim lemah (tidak dibaca di sumber)
- Rumus Wald untuk selisih dua proporsi dan rumus rata-rata +- 1,96 sd/akar(n): rumus baku statistik, halaman yang memuatnya tidak berhasil dibuka (online.stat.psu.edu gagal sertifikat).
- Pembagian empat jenis analitik, saran "jangan mengintip" pada A/B test, dan rutinitas horizon scanning: praktik umum, bukan kutipan.
- Alamat postgresql.org/docs/release dan halaman "What's New" Python disebut tanpa dibuka hari ini.

## Halaman "Berapa orang yang harus ikut?" (ditambahkan saat tinjauan)
- https://www.itl.nist.gov/div898/handbook/prc/section2/prc242.htm : ukuran sampel untuk satu proporsi dari tingkat keyakinan, kuasa uji, dan selisih yang ingin dideteksi.
- Rumus untuk dua kelompok adalah turunannya dengan dua ragam yang dijumlahkan. Diuji di halaman itu sendiri dengan 5.000 test tiruan: 4.388 orang per kelompok menangkap selisih 6% lawan 7,5% pada 81% test.
- Akibat melihat hasil tiap hari (24% salah dalam 20 hari) dihitung dengan tiruan di halaman itu, bukan kutipan.
