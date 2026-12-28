// Soal bab kerja-04. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const PESANAN = `create table pesanan as
select o.order_id, o.order_ts::date as tgl, o.channel, o.voucher_code, o.customer_id,
       sum(oi.qty * oi.unit_price - oi.discount) as nilai
from app.orders as o
join app.order_items as oi on oi.order_id = o.order_id
where o.status <> 'cancelled'
group by o.order_id, o.order_ts, o.channel, o.voucher_code, o.customer_id;`;

export const BULANAN = PESANAN + `
create table bulanan as
select row_number() over (order by bulan) as ke, bulan, pesanan, penjualan
from (select date_trunc('month', tgl)::date as bulan, count(*) as pesanan, sum(nilai) as penjualan
      from pesanan
      group by 1) as b;`;

export const HARIAN = PESANAN + `
create table harian as
select g::date as tgl, count(p.order_id) as jumlah
from generate_series(date '2024-01-01', date '2025-10-31', interval '1 day') as g
left join pesanan as p on p.tgl = g::date
group by 1;`;

const CI = `from statistics import NormalDist

def selisih(a, n, b, m):
    p, q = a / n, b / m
    se = (p * (1 - p) / n + q * (1 - q) / m) ** 0.5
    z = NormalDist().inv_cdf(0.975)
    return round((q - p) * 100, 2), round((q - p - z * se) * 100, 2), round((q - p + z * se) * 100, 2)
`;

export const drills = [
  { id: "kerja-04-01", kind: "match", prompt: "Pasangkan setiap pertanyaan tentang penjualan dengan jenis analitiknya.",
    rows: ["Berapa penjualan bulan Maret 2025?", "Kenapa Maret lebih tinggi daripada Februari?", "Berapa perkiraan penjualan November?", "Berapa stok yang sebaiknya dipesan?"],
    choices: ["Deskriptif", "Diagnostik", "Prediktif", "Preskriptif"], answer: [0, 1, 2, 3],
    why: "Deskriptif menceritakan yang terjadi, diagnostik mencari penyebab, prediktif memperkirakan, preskriptif menyarankan tindakan.", hint: "Apa yang terjadi, kenapa, apa berikutnya, harus apa." },
  { id: "kerja-04-02", kind: "sql", setup: PESANAN, prompt: "Tabel <code>pesanan</code> sudah disiapkan (satu baris per pesanan yang tidak dibatalkan). Untuk Februari dan Maret 2025, tampilkan bulan (tanggal awal bulan), jumlah pesanan, dan nilai rata-rata per pesanan dibulatkan.",
    solution: "select date_trunc('month', tgl)::date as bulan, count(*) as pesanan, round(avg(nilai)) as rata from pesanan where tgl >= '2025-02-01' and tgl < '2025-04-01' group by 1",
    why: "Memecah penjualan menjadi jumlah pesanan dikali rata-rata nilai menunjukkan bagian mana yang berubah: pesanan naik dari 455 ke 701, rata-ratanya justru turun sedikit.", hint: "date_trunc('month', tgl), count(*), avg(nilai)." },
  { id: "kerja-04-03", kind: "sql", setup: PESANAN, prompt: "Tampilkan rata-rata (dibulatkan) dan median nilai pesanan dalam satu baris.",
    solution: "select round(avg(nilai)) as rata, percentile_cont(0.5) within group (order by nilai) as median from pesanan",
    why: "Rata-rata 482.152 jauh di atas median 359.900 karena sebagian kecil pesanan besar menariknya ke atas. Untuk bicara tentang pesanan tipikal, pakai median.", hint: "percentile_cont(0.5) within group (order by nilai)" },
  { id: "kerja-04-04", kind: "number", setup: PESANAN, prompt: "Ambil sampel pesanan dengan <code>order_id % 100 = 3</code>. Berapa rata-rata nilainya, dibulatkan ke rupiah?",
    answerSql: "select round(avg(nilai)) from pesanan where order_id % 100 = 3",
    why: "408.696, sedangkan rata-rata seluruh pesanan 482.152. Satu sampel kecil bisa meleset cukup jauh, karena itu angka sampel disampaikan bersama rentangnya.", hint: "where order_id % 100 = 3, lalu round(avg(nilai))." },
  { id: "kerja-04-05", kind: "choice", level: "wawancara", prompt: "Pesanan bervoucher rata-rata lebih kecil daripada pesanan tanpa voucher. Manajer menyimpulkan voucher membuat orang belanja lebih sedikit. Apa jawabanmu?",
    options: ["Belum terbukti, pemakainya bisa berbeda", "Benar, karena kedua angkanya sudah jelas berbeda", "Salah, karena voucher pasti selalu menaikkan nilai belanja", "Tidak bisa dijawab sampai terkumpul data satu tahun lagi"], answer: 0,
    why: "Data ini hanya mengamati siapa memakai voucher. Orang yang belanja kecil mungkin lebih rajin memakainya. Untuk sebab-akibat, bagi pelanggan secara acak (A/B test).", hint: "Siapa yang memilih memakai voucher?" },
  { id: "kerja-04-06", kind: "sql", level: "menengah", setup: HARIAN, prompt: "Tabel <code>harian</code> (<code>tgl</code>, <code>jumlah</code> pesanan) sudah disiapkan. Tampilkan <code>tgl</code> dan <code>jumlah</code> untuk hari yang jumlahnya di atas batas atas IQR: kuartil 3 + 1,5 x (kuartil 3 - kuartil 1).",
    solution: "with q as (select percentile_cont(0.25) within group (order by jumlah) as q1, percentile_cont(0.75) within group (order by jumlah) as q3 from harian) select h.tgl, h.jumlah from harian as h cross join q where h.jumlah > q.q3 + 1.5 * (q.q3 - q.q1)",
    why: "Batasnya 25,875, dan 15 hari melewatinya. Aturan z-score 3 hanya menandai 7 hari, karena nilai ekstrem ikut membesarkan simpangan bakunya.", hint: "CTE berisi q1 dan q3, lalu cross join." },
  { id: "kerja-04-07", kind: "sql", level: "menengah", setup: BULANAN, prompt: "Tabel <code>bulanan</code> (<code>ke</code>, <code>bulan</code>, <code>pesanan</code>, <code>penjualan</code>) sudah disiapkan. Tampilkan <code>bulan</code>, <code>penjualan</code>, dan rata-rata bergerak 3 bulan (bulan itu dan dua sebelumnya), dibulatkan.",
    solution: "select bulan, penjualan, round(avg(penjualan) over (order by bulan rows between 2 preceding and current row)) as rata3 from bulanan", ordered: false,
    why: "ROWS BETWEEN 2 PRECEDING AND CURRENT ROW mengambil tiga baris. Dua baris pertama dirata-rata dari satu dan dua bulan saja.", hint: "avg(...) over (order by bulan rows between 2 preceding and current row)" },
  { id: "kerja-04-08", kind: "multi", prompt: "Mana yang merupakan pola musiman (berulang pada periode yang tetap)?",
    options: ["Sabtu dan Minggu lebih ramai setiap minggu", "Penjualan naik perlahan selama dua tahun", "Lonjakan pada tanggal 11 November dan 12 Desember tiap tahun", "Satu hari gangguan server"], answer: [0, 2],
    why: "Musiman berulang menurut kalender. Kenaikan jangka panjang adalah tren. Gangguan satu kali tidak berulang.", hint: "Apakah berulang pada jadwal tetap?" },
  { id: "kerja-04-09", kind: "number", setup: BULANAN, prompt: "Hitung kemiringan (slope) garis regresi penjualan bulanan terhadap <code>ke</code> untuk 18 bulan pertama. Bulatkan ke rupiah.",
    answerSql: "select round(regr_slope(penjualan, ke)::numeric) from bulanan where ke <= 18",
    why: "2.509.178 rupiah per bulan. Urutan argumennya regr_slope(y, x): yang diramalkan dulu, baru penjelasnya.", hint: "regr_slope(penjualan, ke) where ke <= 18" },
  { id: "kerja-04-10", kind: "py", prompt: "Dengan <code>statistics.linear_regression</code>, cetak perkiraan untuk bulan ke-7, dibulatkan. Data bulan ke-1 sampai ke-6: <code>[100, 110, 125, 130, 138, 152]</code>.",
    solution: "from statistics import linear_regression\ny = [100, 110, 125, 130, 138, 152]\nr = linear_regression(range(1, 7), y)\nprint(round(r.slope * 7 + r.intercept))",
    check: "", why: "linear_regression(x, y) mengembalikan slope dan intercept; perkiraan = slope * x + intercept.", hint: "range(1, 7) sebagai x, lalu slope * 7 + intercept." },
  { id: "kerja-04-11", kind: "choice", prompt: "Kamu punya data sampai Juni. Ramalan naif untuk Juli sampai Oktober adalah apa?",
    options: ["Nilai Juni untuk keempat bulan", "Rata-rata seluruh bulan sampai bulan Juni", "Garis tren 18 bulan yang diteruskan", "Nilai Juni ditambah rata-rata kenaikan bulanan"], answer: 0,
    why: "Naif berarti nilai terakhir yang diamati dipakai terus. Metode lain harus mengalahkannya supaya layak dipakai.", hint: "Yang paling sederhana." },
  { id: "kerja-04-12", kind: "number", prompt: "Ramalan: 100, 100, 100. Aktual: 110, 90, 130. Berapa MAE-nya? Jawab dengan 2 desimal.",
    answerSql: "select round((10 + 10 + 30) / 3.0, 2)",
    why: "Selisih mutlak 10, 10, dan 30; jumlahnya 50, dibagi 3 = 16,67.", hint: "Ambil nilai mutlak tiap selisih, lalu rata-ratakan." },
  { id: "kerja-04-13", kind: "choice", prompt: "Penjualan sebuah produk baru sering nol per hari. Kenapa MAPE bermasalah di sini?",
    options: ["Nilai aktual nol jadi pembagi", "MAPE hanya boleh dipakai untuk data bulanan", "MAPE selalu lebih kecil daripada MAE", "MAPE butuh data minimal dua tahun"], answer: 0,
    why: "MAPE membagi error dengan nilai aktual. Kalau aktualnya nol, hasilnya tidak terdefinisi, dan kalau mendekati nol menjadi sangat besar. Pakai MAE.", hint: "Dibagi dengan apa?" },
  { id: "kerja-04-14", kind: "yesno", prompt: "Benar atau salah tentang A/B test?",
    statements: ["Peserta dibagi secara acak ke A dan B.", "Kalau rentang keyakinan selisih memuat nol, terbukti tidak ada pengaruh.", "Ukuran sampel sebaiknya ditentukan sebelum test dimulai."], answer: [true, false, true],
    why: "Rentang yang memuat nol berarti data belum cukup membedakan, bukan bukti pengaruhnya nol. Pembagian acak dan ukuran yang ditetapkan sejak awal menjaga kesimpulan.", hint: "Tidak terbukti berbeda bukan berarti terbukti sama." },
  { id: "kerja-04-15", kind: "py", prompt: "Grup A: 200 dari 1.000 orang membeli. Grup B: 250 dari 1.000. Fungsi <code>selisih(a, n, b, m)</code> sudah tersedia. Cetak hasilnya.",
    start: CI + "\nprint(selisih(…))",
    solution: CI + "\nprint(selisih(200, 1000, 250, 1000))",
    check: "", why: "Selisih 5 poin persen dengan rentang 1,35 sampai 8,65. Rentangnya tidak memuat nol.", hint: "selisih(200, 1000, 250, 1000)" },
  { id: "kerja-04-16", kind: "choice", prompt: "Jumlah baris yang dimuat pipeline tiap malam biasanya 14 sampai 19 ribu, dan akhir pekan lebih ramai. Ambang peringatan mana yang paling masuk akal?",
    options: ["Dari sebaran hari yang sama", "Peringatan setiap kali jumlahnya bukan tepat 16.000 baris", "Peringatan hanya kalau tidak ada satu baris pun yang masuk", "Angka bulat 10.000 baris karena mudah diingat semua orang"], answer: 0,
    why: "Ambang dari sebaran mengikuti pola normal datanya. Hanya menunggu nol akan melewatkan muatan setengah. Angka tebakan tidak ada dasarnya.", hint: "Apa yang dianggap normal, dan untuk hari apa?" },
  { id: "kerja-04-17", kind: "sql", level: "menengah", setup: HARIAN, prompt: "Untuk setiap hari dalam seminggu (<code>extract(isodow from tgl)</code>), tampilkan nomor harinya, rata-rata jumlah pesanan (1 desimal), dan jumlah terendah.",
    solution: "select extract(isodow from tgl) as hari, round(avg(jumlah), 1) as rata, min(jumlah) as terendah from harian group by 1",
    why: "Sabtu dan Minggu rata-ratanya 18,2, hari kerja sekitar 16. Terendah per hari berguna sebagai dasar ambang bawah.", hint: "group by 1 atas extract(isodow from tgl)." },
  { id: "kerja-04-18", kind: "choice", prompt: "Pertanyaan preskriptif mana yang paling lengkap untuk dijawab?",
    options: ["Perkiraan, rentang ketidakpastian, dan biaya salah tiap pilihan", "Satu angka perkiraan penjualan bulan depan", "Grafik penjualan dua tahun terakhir", "Daftar hari dengan penjualan tertinggi"], answer: 0,
    why: "Saran tindakan butuh perkiraan, seberapa meleset ia bisa, dan akibat kalau kebanyakan atau kekurangan. Satu angka saja tidak cukup.", hint: "Apa yang dibutuhkan untuk memilih tindakan?" },
  { id: "kerja-04-19", kind: "order", prompt: "Susun kebiasaan mengikuti perkembangan yang masuk akal. Ada satu pengecoh.",
    options: ["Ganti semua alat begitu ada pengumuman baru", "Coba hal yang relevan di lingkungan uji", "Baca catatan rilis resmi alat yang dipakai tim", "Tulis ringkasan: apa dampaknya dan apa yang dilakukan", "Tandai statusnya: preview atau sudah tersedia umum"], answer: [2, 4, 1, 3],
    why: "Baca sumber resmi, bedakan preview dari yang sudah tersedia umum, coba di tempat aman, lalu tulis dampaknya. Mengganti alat hanya karena pengumuman tidak masuk akal.", hint: "Baca, saring, coba, tulis." },
  { id: "kerja-04-20", kind: "explain", level: "wawancara", prompt: "Pewawancara bertanya: \"How would you forecast next month's sales, and how would you know the forecast is any good?\" (Artinya: Bagaimana kamu meramalkan penjualan bulan depan, dan bagaimana kamu tahu ramalannya bagus?) Jawab dalam bahasa Indonesia atau Inggris.",
    model: "Saya mulai dari patokan sederhana: ramalan naif (nilai bulan lalu) dan naif musiman (bulan yang sama tahun lalu). Sebelum memilih, saya sembunyikan beberapa bulan terakhir, meramalkannya dari sisa data, dan menghitung MAE dan MAPE. Model yang lebih rumit, misalnya regresi atau yang memakai musiman, baru dipakai kalau errornya lebih kecil daripada patokan. Saya sampaikan angka bersama rentang atau kisaran errornya, asumsinya (data berapa lama, kejadian khusus seperti tanggal kembar), dan saya pantau errornya tiap bulan setelah tayang.",
    hint: "Patokan, data disembunyikan, ukuran error, batasnya." },
  { id: "kerja-04-21", kind: "explain", level: "wawancara", prompt: "Kepala tim bertanya: \"Pipeline kita kirim peringatan setiap hari dan semua orang mengabaikannya. Bagaimana kamu menentukan ambang yang lebih baik?\"",
    model: "Saya ambil riwayat angkanya, lihat sebarannya per hari dalam seminggu, dan tandai hari-hari khusus yang sudah diketahui. Ambangnya berasal dari sebaran itu (misalnya batas IQR atau persentil), bukan tebakan, dengan batas bawah dan atas terpisah. Saya hitung berapa kali ambang itu akan berbunyi pada data lama: kalau terlalu sering, dilonggarkan; kalau kegagalan yang pernah terjadi tidak tertangkap, diperketat. Setiap peringatan diberi tindakan yang jelas, lalu ambang ditinjau berkala.",
    hint: "Sebaran, hari khusus, uji pada riwayat, tindakan." },
  { id: "kerja-04-22", kind: "number", level: "menengah", prompt: "Sekarang 10% pengunjung membeli, dan tim ingin menangkap kenaikan menjadi 12%. Dengan keyakinan 95% dan kuasa uji 80%, berapa orang per kelompok? Pakai fungsi <code>orang_per_kelompok</code> di halaman \"Berapa orang yang harus ikut?\": tekan <b>Ubah</b> di contoh pertamanya dan ganti angkanya.",
    answerPy: "from math import ceil\nfrom statistics import NormalDist\n\ndef orang_per_kelompok(p, q, kuasa=0.8):\n    z = NormalDist().inv_cdf(0.975) + NormalDist().inv_cdf(kuasa)\n    return ceil(z ** 2 * (p * (1 - p) + q * (1 - q)) / (p - q) ** 2)\n\nprint(orang_per_kelompok(0.10, 0.12))",
    why: "3.839 orang per kelompok, jadi 7.678 orang untuk kedua kelompok. Angka itu ditentukan sebelum test, bukan sambil jalan.", hint: "orang_per_kelompok(0.10, 0.12)" },
  { id: "kerja-04-23", kind: "choice", prompt: "Test direncanakan tiga minggu. Pada hari ke-6 rentang selisihnya 0,1 sampai 4,2 poin, dan manajer minta tombol baru dipasang hari ini juga. Jawaban yang tepat?",
    options: ["Lanjutkan sampai tanggal yang direncanakan, lalu putuskan", "Pasang sekarang karena rentangnya sudah tidak memuat nol", "Ulangi test dari awal dengan tombol yang berbeda warna", "Turunkan keyakinan ke 80% supaya hasilnya lebih cepat tegas"], answer: 0,
    why: "Berhenti pada hari pertama yang terlihat menang membuat kesalahan jauh di atas 5%. Di tiruan 20 hari, 24% test antara dua versi yang sama persis mengumumkan pemenang.", hint: "Ingat tiruan yang dilihat tiap hari." },
];
