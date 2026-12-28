// Bab kerja: analitik, statistik, dan peramalan sederhana.
// Data TokoKita adalah data karangan. Sumber per klaim: docs/riset/2026-12-28-sumber-kerja-04.md.
import { drills, PESANAN, BULANAN, HARIAN } from "./soal/kerja-04.js";

const SP = "tabel <code>pesanan</code>: satu baris per pesanan yang tidak dibatalkan";
const SB = "tabel <code>bulanan</code> (<code>ke</code>, <code>bulan</code>, <code>pesanan</code>, <code>penjualan</code>)";
const SH = "tabel <code>harian</code> (<code>tgl</code>, <code>jumlah</code> pesanan, termasuk hari kosong)";

const BULAN_PY = "penjualan = [221607900, 206001200, 253598700, 227300100, 221702000, 215293800,\n             250283600, 247877900, 239088900, 244935800, 264092100, 313104400,\n             243047900, 224028100, 332717700, 245321500, 234145700, 243574300,\n             235770500, 265402000, 244436200, 255701600]";

const SELISIH = "from statistics import NormalDist\n\ndef selisih(a, n, b, m):\n    p, q = a / n, b / m\n    se = (p * (1 - p) / n + q * (1 - q) / m) ** 0.5\n    z = NormalDist().inv_cdf(0.975)\n    return round((q - p) * 100, 2), round((q - p - z * se) * 100, 2), round((q - p + z * se) * 100, 2)";

export default {
  id: "kerja-04",
  part: "kerja",
  title: "Analitik, statistik, dan peramalan sederhana",
  topik: "Jenis analitik, rata-rata dan sebaran, sampel, korelasi dan sebab-akibat, pencilan, rata-rata bergerak, musiman dan tren, regresi, peramalan, MAE dan MAPE, A/B test, ambang peringatan, mengikuti perkembangan",
  lead: "Manajer TokoKita tidak hanya bertanya berapa penjualan, tetapi kenapa, berapa bulan depan, dan apa yang sebaiknya dilakukan. Bab ini memakai statistik sederhana untuk menjawabnya, dengan jujur soal apa yang tidak bisa disimpulkan.",
  pembuka: "<p>Semua angka di bab ini berasal dari data TokoKita yang <b>karangan</b>: 22 bulan, Januari 2024 sampai Oktober 2025, dan polanya dibuat oleh pembuat data. Latihlah cara berpikirnya, jangan membawa kesimpulannya ke bisnis sungguhan. Di bab ini <b>penjualan</b> berarti jumlah <code>qty × unit_price - discount</code> dari pesanan yang tidak dibatalkan. Angkanya berbeda dari bab <a href=\"#bi-01\">Power BI</a> yang menghitung semua baris.</p>",
  minutes: 160,
  goals: [
    "Membedakan analitik deskriptif, diagnostik, prediktif, dan preskriptif lewat satu pertanyaan bisnis.",
    "Memilih rata-rata, median, simpangan baku, dan persentil untuk mengambil keputusan, serta menyampaikan ketidakpastian sampel.",
    "Membedakan korelasi dengan sebab-akibat, dan menemukan pencilan.",
    "Membaca tren dan musiman, menghitung rata-rata bergerak dan regresi linear di SQL dan Python.",
    "Membuat ramalan, membandingkannya dengan ramalan naif memakai MAE dan MAPE.",
    "Menghitung rentang keyakinan dan jumlah peserta untuk A/B test, dan menentukan ambang peringatan pipeline dari sebaran.",
    "Mengikuti perkembangan alat tanpa ikut arus.",
  ],
  terms: [
    { term: "analitik deskriptif", def: "Menjawab \"apa yang terjadi\", misalnya total penjualan per bulan." },
    { term: "analitik diagnostik", def: "Menjawab \"kenapa terjadi\", dengan memecah angka menjadi bagian-bagiannya." },
    { term: "analitik prediktif", def: "Memperkirakan apa yang mungkin terjadi." },
    { term: "analitik preskriptif", def: "Menyarankan tindakan berdasarkan perkiraan dan akibat tiap pilihan." },
    { term: "sampel", def: "Sebagian data yang diambil untuk menyimpulkan sesuatu tentang seluruhnya." },
    { term: "rentang keyakinan", def: "Selang angka di sekitar hasil sampel yang menunjukkan seberapa jauh angka sebenarnya mungkin berbeda." },
    { term: "kuasa uji", def: "Power: peluang sebuah test menangkap selisih yang memang ada. Yang lazim dipakai 80%." },
    { term: "korelasi", def: "Seberapa erat dua angka bergerak bersama, dari -1 sampai 1." },
    { term: "pencilan", def: "Nilai yang jauh dari sebagian besar data lain (outlier)." },
    { term: "musiman", def: "Pola yang berulang pada periode yang tetap, misalnya tiap akhir pekan atau tiap Desember." },
    { term: "tren", def: "Kenaikan atau penurunan jangka panjang." },
    { term: "ramalan naif", def: "Perkiraan yang hanya memakai nilai terakhir, dipakai sebagai patokan." },
    { term: "mae", def: "Mean Absolute Error: rata-rata selisih mutlak antara ramalan dan kenyataan." },
    { term: "mape", def: "Mean Absolute Percentage Error: rata-rata selisih mutlak dalam persen terhadap kenyataan." },
  ],
  introduces: ["SQRT()", "CORR()", "REGR_SLOPE()", "REGR_INTERCEPT()", "py:import statistics"],
  sections: [
    {
      title: "Penjualan Maret melonjak. Pertanyaan mana yang diajukan?",
      topik: "deskriptif, diagnostik, prediktif, preskriptif",
      isi: [
        `<p>Pesan dari manajer:</p>
<blockquote class="tiket" lang="en"><b>Head of sales, chat</b><p>March looked great. Why, will it happen again, and what should we do about stock?</p></blockquote>
<p>Satu pesan, empat jenis pertanyaan. Masing-masing butuh cara menjawab yang berbeda:</p>
<div class="tw"><table class="t"><tr><th>Jenis analitik</th><th>Pertanyaan</th><th>Contoh di TokoKita</th></tr>
<tr><td><b>Deskriptif</b> (<i>descriptive</i>)</td><td>Apa yang terjadi?</td><td>Penjualan Maret 2025: 332.717.700</td></tr>
<tr><td><b>Diagnostik</b> (<i>diagnostic</i>)</td><td>Kenapa terjadi?</td><td>Jumlah pesanan naik, nilai per pesanan tidak</td></tr>
<tr><td><b>Prediktif</b> (<i>predictive</i>)</td><td>Apa yang mungkin terjadi?</td><td>Perkiraan penjualan bulan depan</td></tr>
<tr><td><b>Preskriptif</b> (<i>prescriptive</i>)</td><td>Apa yang sebaiknya dilakukan?</td><td>Berapa stok yang dipesan</td></tr></table></div>
<p>Dalam kalimat biasa: analitik deskriptif menceritakan, analitik diagnostik mencari sebab, analitik prediktif memperkirakan, dan analitik preskriptif menyarankan. Urutannya sekaligus urutan kesulitan. Prediksi yang dibangun di atas angka deskriptif yang salah hanya menghasilkan kesalahan yang terlihat meyakinkan.</p>
<p>Mulai dari deskriptif. Dua tabel bantu disiapkan sekali, lalu dipakai di contoh berikutnya: <code>pesanan</code> (satu baris per pesanan yang tidak dibatalkan) dan <code>bulanan</code>.</p>`,
        { setup: "", sql: PESANAN + "\n\ncreate table bulanan as\nselect row_number() over (order by bulan) as ke, bulan, pesanan, penjualan\nfrom (select date_trunc('month', tgl)::date as bulan, count(*) as pesanan, sum(nilai) as penjualan\n      from pesanan\n      group by 1) as b;\n\nselect bulan, pesanan, penjualan\nfrom bulanan\nwhere bulan between '2025-01-01' and '2025-10-01'\norder by bulan;", note: "Maret 2025 jauh di atas bulan di sekitarnya: 701 pesanan." },
        `<p>Itu jawaban deskriptif. Pertanyaan "kenapa" dan seterusnya dibahas di halaman berikut.</p>`,
      ],
      cek: {
        q: "Dashboard menunjukkan penjualan per bulan dan per pulau. Ini jenis analitik apa?",
        opsi: [
          { t: "Deskriptif", benar: true, kenapa: "Ia menceritakan apa yang terjadi, belum menjelaskan sebab atau memperkirakan." },
          { t: "Diagnostik", kenapa: "Diagnostik menjawab kenapa, misalnya dengan memecah perubahan menjadi bagian penyebabnya." },
          { t: "Preskriptif", kenapa: "Preskriptif menyarankan tindakan, sedangkan dashboard itu hanya menampilkan angka." },
        ],
      },
      latihan: ["kerja-04-01"],
    },
    {
      title: "Kenapa Maret melonjak?",
      topik: "diagnostik, memecah perubahan",
      isi: [
        `<p>Cara mendiagnosis: pecah angka menjadi bagian yang dikalikan atau dijumlahkan, lalu lihat bagian mana yang berubah. Penjualan = jumlah pesanan × nilai rata-rata per pesanan.</p>`,
        { setup: BULANAN, siap: SB, sql: "select bulan, pesanan, round(penjualan / pesanan) as rata_per_pesanan, penjualan\nfrom bulanan\nwhere bulan in ('2025-02-01', '2025-03-01')\norder by bulan;", note: "Pesanan naik dari 455 ke 701. Nilai rata-rata turun dari 492.369 ke 474.633. Jadi lonjakan datang dari banyaknya pesanan, bukan dari belanja yang lebih besar per orang." },
        `<p>Pecah lagi: siapa yang menambah pesanan itu?</p>`,
        { setup: PESANAN, siap: SP, sql: "select date_trunc('month', tgl)::date as bulan,\n       count(distinct customer_id) as pelanggan,\n       count(*) as pesanan,\n       count(*) filter (where voucher_code = 'RAMADAN25') as pakai_ramadan25\nfrom pesanan\nwhere tgl >= '2025-02-01' and tgl < '2025-04-01'\ngroup by 1\norder by 1;", note: "Pelanggan yang membeli naik dari 376 ke 511. Ada 119 pesanan Maret yang memakai voucher RAMADAN25, sedangkan Februari nol." },
        `<p>Apa yang boleh dikatakan: lonjakan terdiri dari pelanggan lebih banyak, dan sebagian pesanan memakai voucher bertema Ramadan. Apa yang <b>belum</b> boleh dikatakan: bahwa voucher itu <i>menyebabkan</i> lonjakan. Sebagian pemakainya mungkin akan membeli juga tanpa voucher, dan data ini tidak menyimpan apa yang akan terjadi tanpa promosi. Kalimat yang jujur: "kenaikan terjadi bersamaan dengan promosi Ramadan".</p>
<p>Voucher RAMADAN25 pertama kali muncul di data pada 11 Maret 2024 dan terakhir pada 29 Maret 2025, jadi kode yang sama sudah dipakai pada 2024. Cek juga hal yang tidak dijelaskan voucher: 701 pesanan dikurangi 119 bervoucher itu masih 582, lebih tinggi daripada 455 pesanan Februari.</p>
<aside class="kerja"><p>Saat melaporkan diagnosis, sebutkan apa yang sudah dicek (jumlah pesanan, pelanggan, voucher) dan apa yang belum (harga, iklan, kompetitor). Yang belum dicek bukan berarti tidak berpengaruh.</p></aside>`,
      ],
      cek: {
        q: "Penjualan naik 40%, jumlah pesanan naik 40%, nilai per pesanan tetap. Kesimpulan yang didukung data?",
        opsi: [
          { t: "Kenaikan berasal dari lebih banyak pesanan", benar: true, kenapa: "Memecah perkalian menunjukkan bagian mana yang berubah." },
          { t: "Harga barang naik bulan itu", kenapa: "Kalau harga naik, nilai per pesanan cenderung ikut naik." },
          { t: "Promosi terbukti menjadi penyebabnya", kenapa: "Pemecahan angka tidak membuktikan sebab; hanya menunjukkan letak perubahan." },
        ],
      },
      latihan: ["kerja-04-02"],
    },
    {
      title: "Pesanan tipikal itu berapa?",
      topik: "rata-rata, median, simpangan baku, distribusi",
      isi: [
        `<p>Tim pemasaran ingin membuat voucher "minimal belanja" dan bertanya berapa nilai pesanan tipikal. <a href="#sql-15">Bab statistik SQL</a> sudah mengajarkan cara menghitungnya. Di sini pertanyaannya: angka mana yang dipakai untuk memutuskan?</p>`,
        { setup: PESANAN, siap: SP, sql: "select count(*) as pesanan,\n       round(avg(nilai)) as rata_rata,\n       percentile_cont(0.5) within group (order by nilai) as median,\n       round(stddev_samp(nilai)) as simpangan_baku,\n       min(nilai) as terkecil,\n       max(nilai) as terbesar\nfrom pesanan;", note: "Rata-rata 482.152, median 359.900. Simpangan baku 421.724, hampir sebesar rata-ratanya: nilai pesanan sangat beragam." },
        `<p>Separuh pesanan bernilai di bawah 359.900. Rata-rata lebih tinggi karena pesanan besar menariknya ke atas. Untuk voucher "minimal belanja", pakai median dan persentil: kalau batas dipasang di angka rata-rata 482.152, sekitar 62% pesanan tidak memenuhinya.</p>
<p><b>Simpangan baku</b> (<i>standard deviation</i>) menunjukkan seberapa jauh nilai tersebar dari rata-rata. Ia tidak cocok sendirian untuk sebaran yang miring seperti ini: "rata-rata ± simpangan baku" seolah simetris, padahal tidak ada pesanan negatif.</p>
<h3>Lihat bentuk sebarannya</h3>`,
        { setup: PESANAN, siap: SP, sql: "select width_bucket(nilai, 0, 2000000, 8) as kelompok,\n       count(*) as pesanan\nfrom pesanan\ngroup by 1\norder by 1;", note: "Kelompok 1 berarti 0 sampai di bawah 250.000, kelompok 2 sampai di bawah 500.000, dan seterusnya. Kelompok 9 berarti 2.000.000 ke atas. Ekor panjang ke kanan." },
        `<p>Inilah <b>distribusi</b>: gambaran seberapa sering tiap rentang nilai muncul. Sebelum melaporkan rata-rata, lihat distribusinya. Kalau miring, sertakan median. Kalau ada dua puncak (misalnya pembeli eceran dan grosir), pisahkan kelompoknya; satu rata-rata tidak mewakili keduanya.</p>`,
      ],
      cek: {
        q: "Manajer bertanya \"pelanggan biasanya belanja berapa?\" sementara sebaran nilai pesanan miring ke kanan. Jawab dengan apa?",
        opsi: [
          { t: "Median, disertai rentang persentilnya", benar: true, kenapa: "Median tidak terseret pesanan besar, dan persentil menunjukkan keragamannya." },
          { t: "Rata-rata, karena memakai semua data", kenapa: "Ia terseret ke atas oleh pesanan besar, jadi bukan nilai yang biasa." },
          { t: "Nilai terbesar yang pernah terjadi", kenapa: "Itu kejadian ekstrem, bukan gambaran kebiasaan." },
        ],
      },
      latihan: ["kerja-04-03"],
    },
    {
      title: "Cukupkah melihat seratus pesanan?",
      topik: "sampel, rentang keyakinan",
      isi: [
        `<p>Tim kualitas mau memeriksa sebagian pesanan saja. Sebagian yang diambil itu disebut <b>sampel</b>. Angka dari sampel berubah-ubah, tergantung pesanan mana yang terambil. Lima sampel dengan cara ambil yang berbeda (sisa bagi <code>order_id</code> dengan 100):</p>`,
        { setup: PESANAN, siap: SP, sql: "select order_id % 100 as sampel,\n       count(*) as pesanan,\n       round(avg(nilai)) as rata_rata\nfrom pesanan\nwhere order_id % 100 < 5\ngroup by 1\norder by 1;", note: "Rata-ratanya antara 408.696 dan 503.395, sedangkan rata-rata seluruh pesanan 482.152." },
        `<p>Ketidakpastian itu bisa ditulis sebagai <b>rentang keyakinan</b> (<i>confidence interval</i>). Untuk rata-rata, pendekatan yang umum untuk sampel yang cukup besar:</p>
<pre>rata-rata ± 1,96 × simpangan baku / akar(jumlah sampel)</pre>
<p>Angka 1,96 datang dari distribusi normal: sekitar 95% sebaran berada di dalam 1,96 simpangan baku. Untuk sampel nomor 0:</p>`,
        { setup: PESANAN, siap: SP, sql: "select round(avg(nilai) - 1.96 * stddev_samp(nilai) / sqrt(count(*))) as bawah,\n       round(avg(nilai)) as tengah,\n       round(avg(nilai) + 1.96 * stddev_samp(nilai) / sqrt(count(*))) as atas\nfrom pesanan\nwhere order_id % 100 = 0;", note: "Dari 110 pesanan: sekitar 402 ribu sampai 530 ribu. Angka seluruh data, 482.152, ada di dalamnya." },
        `<p>Arti "95%": kalau cara ambil sampel ini diulang berkali-kali, kira-kira 95 dari 100 rentang yang dihitung akan memuat angka sebenarnya. Ia bukan jaminan untuk satu rentang ini.</p>
<p>Dua hal yang menentukan lebar rentang: keragaman data dan jumlah sampel. Karena ada akar, memperkecil rentang menjadi separuh butuh empat kali lebih banyak sampel.</p>
<aside class="jebak"><p>Rentang hanya memperhitungkan untung-untungan pengambilan. Kalau sampelmu miring sejak awal (hanya pesanan lewat aplikasi, atau hanya pagi hari), rentang yang sempit tetap salah. Ambil sampel secara acak. Contoh di atas memakai sisa bagi supaya hasilnya sama setiap kali kamu mencoba; untuk sampel acak sungguhan, pakai <code>order by random() limit 110</code>.</p></aside>`,
      ],
      cek: {
        q: "Rentang keyakinan dari 100 sampel terlalu lebar. Ingin selebar separuhnya, kira-kira butuh berapa sampel?",
        opsi: [
          { t: "400", benar: true, kenapa: "Lebar sebanding dengan 1 dibagi akar jumlah sampel, jadi empat kali lipat sampel." },
          { t: "200", kenapa: "Dua kali sampel hanya mengecilkan rentang menjadi sekitar 71%." },
          { t: "150", kenapa: "Perubahan sekecil itu hanya menyempurnakan sedikit." },
        ],
      },
      latihan: ["kerja-04-04"],
    },
    {
      title: "Voucher membuat belanja lebih kecil?",
      topik: "korelasi, sebab-akibat",
      isi: [
        `<p><b>Korelasi</b> mengukur seberapa erat dua angka bergerak bersama, dengan nilai dari -1 (berlawanan) lewat 0 (tidak ada garis lurus) sampai 1 (searah). Fungsinya <code>corr(y, x)</code>:</p>`,
        { setup: BULANAN, siap: SB, sql: "select round(corr(penjualan, pesanan)::numeric, 3) as korelasi_pesanan,\n       round(corr(penjualan, penjualan / pesanan)::numeric, 3) as korelasi_rata_pesanan\nfrom bulanan;", note: "0,956 untuk jumlah pesanan, 0,224 untuk nilai rata-rata. Penjualan bulanan bergerak hampir bersama jumlah pesanan." },
        `<p>Angka 0,956 tidak menemukan sesuatu yang baru: penjualan memang dibentuk dari pesanan. Korelasi yang tinggi karena keduanya satu hitungan tidak memberi tahu apa-apa.</p>
<h3>Korelasi bukan sebab-akibat</h3>`,
        { setup: PESANAN, siap: SP, sql: "select voucher_code is not null as pakai_voucher,\n       count(*) as pesanan,\n       round(avg(nilai)) as rata_rata\nfrom pesanan\ngroup by 1\norder by 1;", note: "Pesanan bervoucher rata-rata 445.826, tanpa voucher 489.554." },
        `<p>Tiga penjelasan yang semuanya cocok dengan angka itu:</p>
<ol><li>Voucher membuat orang belanja lebih sedikit.</li>
<li>Orang yang belanja sedikit lebih sering memakai voucher (arah sebaliknya).</li>
<li>Ada hal ketiga yang memengaruhi keduanya, misalnya pelanggan hemat yang belanja kecil <i>dan</i> rajin mencari voucher. Hal semacam ini disebut <b>pengganggu</b> (<i>confounder</i>).</li></ol>
<p>Data pengamatan tidak bisa memilih di antara ketiganya. Hubungan <b>sebab-akibat</b> (kausal) paling meyakinkan diuji dengan eksperimen acak, yaitu A/B test, beberapa halaman lagi. Satu lagi: korelasi hanya menangkap hubungan garis lurus, jadi 0 tidak berarti tidak ada hubungan sama sekali.</p>
<aside class="jebak"><p>Jangan menulis "voucher menurunkan belanja" di laporan. Tulis "pesanan bervoucher rata-rata lebih kecil", lalu sebutkan bahwa penyebabnya belum diuji.</p></aside>`,
      ],
      cek: {
        q: "Penjualan es krim dan jumlah kasus sengatan matahari berkorelasi kuat. Penjelasan yang paling masuk akal?",
        opsi: [
          { t: "Cuaca panas memengaruhi keduanya", benar: true, kenapa: "Itu pengganggu: hal ketiga yang mendorong dua angka bergerak bersama." },
          { t: "Es krim menyebabkan sengatan matahari", kenapa: "Korelasi tidak menunjukkan arah sebab, dan ada penjelasan yang lebih baik." },
          { t: "Korelasinya pasti kebetulan saja", kenapa: "Korelasi kuat yang berulang biasanya punya penjelasan, di sini cuacanya." },
        ],
      },
      latihan: ["kerja-04-05"],
    },
    {
      title: "Hari mana yang tidak biasa?",
      topik: "pencilan, z-score, IQR",
      isi: [
        `<p>Pipeline memuat pesanan tiap malam, dan kamu ingin tahu hari mana yang janggal. Siapkan jumlah pesanan per hari, termasuk hari tanpa pesanan:</p>`,
        { setup: PESANAN, siap: SP, sql: "create table harian as\nselect g::date as tgl, count(p.order_id) as jumlah\nfrom generate_series(date '2024-01-01', date '2025-10-31', interval '1 day') as g\nleft join pesanan as p on p.tgl = g::date\ngroup by 1;\n\nselect count(*) as hari,\n       round(avg(jumlah), 1) as rata_rata,\n       round(stddev_samp(jumlah), 2) as simpangan_baku,\n       min(jumlah) as terendah,\n       max(jumlah) as tertinggi\nfrom harian;", note: "670 hari, rata-rata 16,8, simpangan baku 3,94, dari 10 sampai 57." },
        `<p><b>Pencilan</b> (<i>outlier</i>) adalah nilai yang jauh dari kebanyakan. Dua cara menandainya:</p>
<div class="tw"><table class="t"><tr><th>Cara</th><th>Rumus batas</th><th>Kelemahan</th></tr>
<tr><td><b>z-score</b></td><td>(nilai - rata-rata) / simpangan baku, ditandai kalau lebih dari 3 atau kurang dari -3</td><td>Pencilan ikut membesarkan simpangan baku, sehingga bisa menyembunyikan pencilan lain</td></tr>
<tr><td><b>IQR</b></td><td>di bawah Q1 - 1,5 × IQR atau di atas Q3 + 1,5 × IQR</td><td>Pada sebaran miring, menandai banyak nilai di sisi ekor</td></tr></table></div>
<p><b>IQR</b> (<i>interquartile range</i>) adalah Q3 - Q1, lebar setengah tengah data. Kuartil 1 adalah nilai yang 25% data ada di bawahnya, kuartil 3 untuk 75%.</p>`,
        { setup: HARIAN, siap: SH, sql: "with s as (\n  select avg(jumlah) as rata, stddev_samp(jumlah) as sd,\n         percentile_cont(0.25) within group (order by jumlah) as q1,\n         percentile_cont(0.75) within group (order by jumlah) as q3\n  from harian\n)\nselect count(*) filter (where h.jumlah > s.rata + 3 * s.sd) as lewat_z3,\n       count(*) filter (where h.jumlah > s.q3 + 1.5 * (s.q3 - s.q1)) as lewat_iqr,\n       count(*) filter (where h.jumlah < s.q1 - 1.5 * (s.q3 - s.q1)) as di_bawah_iqr\nfrom harian as h\ncross join s;", note: "z-score 3 menandai 7 hari, IQR menandai 15 hari, dan tidak ada hari di bawah batas bawah." },
        `<p>12 Desember 2024 berisi 57 pesanan, z-score-nya (57 - 16,8) / 3,94 = 10,2. Itu bukan kesalahan data hanya karena jauh: tanggalnya kembar (12/12), dan 11 November 2024 serta 10 Oktober 2025 juga tinggi. Pencilan adalah ajakan untuk memeriksa, bukan alasan menghapus.</p>`,
      ],
      cek: {
        q: "Satu nilai ekstrem membuat z-score semua nilai lain terlihat biasa. Cara yang lebih tahan?",
        opsi: [
          { t: "Pakai IQR atau ukuran berbasis median", benar: true, kenapa: "Median dan kuartil hampir tidak terpengaruh satu nilai ekstrem." },
          { t: "Naikkan batas z-score menjadi 5", kenapa: "Batas lebih longgar malah menandai lebih sedikit lagi." },
          { t: "Hapus semua nilai di atas rata-rata", kenapa: "Itu membuang data yang wajar dan mengubah jawabannya." },
        ],
      },
      latihan: ["kerja-04-06"],
    },
    {
      title: "Harian terlalu naik turun. Arahnya ke mana?",
      topik: "rata-rata bergerak",
      isi: [
        `<p>Angka harian berisik. <b>Rata-rata bergerak</b> (<i>moving average</i>) mengganti setiap titik dengan rata-rata beberapa titik terakhir, sehingga naik-turun kecil teredam. Bentuknya window function:</p>
<pre>avg(x) over (order by waktu rows between 6 preceding and current row)</pre>
<p>Tujuh baris: hari itu dan enam sebelumnya. Lihat sekitar 12 Desember:</p>`,
        { setup: HARIAN, siap: SH, sql: "select *\nfrom (\n  select tgl, jumlah,\n         round(avg(jumlah) over (order by tgl rows between 6 preceding and current row), 1) as rata_7_hari\n  from harian\n) as h\nwhere tgl between '2024-12-08' and '2024-12-20'\norder by tgl;", note: "Lonjakan 57 membuat rata-rata 7 hari tetap tinggi sampai 18 Desember, lalu turun sekaligus pada 19 Desember, ketika angka itu keluar dari jendela." },
        `<p>Perhatikan dua sifat ini:</p>
<ul><li><b>Terlambat.</b> Rata-rata bergerak selalu tertinggal dari perubahan, karena memuat masa lalu. Jendela lebih lebar, lebih halus, dan lebih terlambat.</li>
<li><b>Jendela menurut pola.</b> Untuk data harian dengan pola akhir pekan, jendela 7 hari selalu berisi satu Sabtu dan satu Minggu, jadi pola mingguan teredam. Jendela 5 hari tidak begitu.</li></ul>
<aside class="jebak"><p>Rata-ratanya dihitung di dalam subquery atas seluruh data, baru disaring di luar. Kalau <code>where</code> ditaruh di dalam, saringan itu jalan lebih dulu, sehingga 8 Desember kehilangan enam hari sebelumnya dan rata-ratanya hanya berisi dirinya sendiri. Coba pindahkan dan lihat bedanya.</p></aside>`,
      ],
      cek: {
        q: "Penjualan harian punya pola mingguan yang kuat. Jendela mana yang menghilangkan pola itu dengan paling bersih?",
        opsi: [
          { t: "7 hari", benar: true, kenapa: "Setiap jendela berisi tepat satu dari tiap hari dalam seminggu." },
          { t: "5 hari", kenapa: "Isinya berganti antara lebih banyak akhir pekan atau hari kerja." },
          { t: "10 hari", kenapa: "Sebagian hari muncul dua kali, jadi pola masih terlihat." },
        ],
      },
      latihan: ["kerja-04-07"],
    },
    {
      title: "Ramai karena tren, atau karena musimnya?",
      topik: "tren, musiman",
      isi: [
        `<p>Sabtu terasa lebih ramai dan Desember melonjak. Apakah toko sedang tumbuh, atau hanya sedang musimnya?</p>
<p><b>Tren</b> adalah naik atau turunnya dalam jangka panjang. <b>Musiman</b> (<i>seasonality</i>) adalah pola yang berulang pada periode tetap: menurut hari, bulan, atau tanggal. Ada juga pola <i>cyclic</i>, naik turun tanpa periode tetap, yang tidak dibahas di sini.</p>`,
        { setup: HARIAN, siap: SH, sql: "select extract(isodow from tgl) as hari,\n       round(avg(jumlah), 1) as rata_rata\nfrom harian\ngroup by 1\norder by 1;", note: "1 = Senin. Sabtu dan Minggu 18,2, hari kerja sekitar 16. Pola mingguan yang nyata tetapi kecil." },
        { setup: PESANAN, siap: SP, sql: "select tgl, count(*) as pesanan\nfrom pesanan\nwhere extract(day from tgl) = extract(month from tgl)\n  and extract(month from tgl) >= 9\ngroup by 1\norder by 1;", note: "Tanggal kembar akhir tahun: 9/9, 10/10, 11/11, 12/12. 11/11 dan 12/12 tahun 2024 jauh di atas rata-rata 16,8." },
        `<p>Untuk memisahkan tren dari musiman, bandingkan periode yang sama di tahun berbeda (<i>year over year</i>). Januari sampai Oktober 2025 berisi lebih banyak pesanan daripada periode yang sama 2024:</p>`,
        { setup: PESANAN, siap: SP, sql: "select extract(year from tgl) as tahun,\n       count(*) as pesanan,\n       sum(nilai) as penjualan\nfrom pesanan\nwhere extract(month from tgl) <= 10\ngroup by 1\norder by 1;", note: "Keduanya sepuluh bulan, jadi musimnya sama. Selisihnya lebih dekat ke tren." },
        `<p>Kesimpulan dari 22 bulan data tetap terbatas. Januari sampai Oktober punya dua contoh, sedangkan November dan Desember baru satu, yaitu tahun 2024. Jadi "Desember selalu tinggi" belum bisa disimpulkan dari data ini. Makin banyak tahun, makin kuat klaim musimannya.</p>`,
      ],
      cek: {
        q: "Penjualan Desember lebih tinggi daripada November. Cara memastikan itu bukan hanya kenaikan umum?",
        opsi: [
          { t: "Bandingkan dengan Desember tahun lalu juga", benar: true, kenapa: "Perbandingan periode yang sama memisahkan musim dari kenaikan jangka panjang." },
          { t: "Bandingkan dengan Januari tahun ini", kenapa: "Itu hanya membandingkan dua bulan berbeda, bukan memisahkan musim dan tren." },
          { t: "Ambil rata-rata seluruh bulan", kenapa: "Rata-rata menghapus perbedaan yang sedang kamu selidiki." },
        ],
      },
      latihan: ["kerja-04-08"],
    },
    {
      title: "Garis lurus paling pas itu seperti apa?",
      topik: "regresi linear, regr_slope",
      isi: [
        `<p><b>Regresi linear</b> mencari garis <code>y = a + b × x</code> yang jarak kuadratnya ke titik-titik paling kecil. <code>b</code> adalah kemiringan (<i>slope</i>): perubahan <code>y</code> setiap <code>x</code> naik satu. <code>a</code> adalah titik potong (<i>intercept</i>). PostgreSQL menghitungnya langsung, dengan urutan argumen <b>y dulu, lalu x</b>:</p>`,
        { setup: BULANAN, siap: SB, sql: "select round(regr_slope(penjualan, ke)::numeric) as kemiringan,\n       round(regr_intercept(penjualan, ke)::numeric) as potong,\n       round(corr(penjualan, ke)::numeric, 3) as korelasi\nfrom bulanan;", note: "Kemiringan sekitar 1,57 juta rupiah per bulan, korelasi hanya 0,35: garisnya menjelaskan sedikit sekali naik-turun bulanan." },
        `<p>Garis itu hasil regresi linear paling sederhana: satu penjelas, yaitu waktu. <code>ke</code> adalah nomor urut bulan 1 sampai 22, jadi kemiringannya "rupiah per bulan". Kuadrat korelasi (0,35 × 0,35 = 0,123) disebut R²: sekitar 12% keragaman penjualan mengikuti garis itu. Sisanya berasal dari Maret, Desember, dan goyangan lain.</p>
<p>Menerapkan garis untuk bulan ke-23 (November 2025):</p>`,
        { setup: BULANAN, siap: SB, sql: "select round((regr_intercept(penjualan, ke)\n              + regr_slope(penjualan, ke) * 23)::numeric) as perkiraan_bulan_23\nfrom bulanan;", note: "Sekitar 264,8 juta. Ini hanya perpanjangan garis." },
        `<aside class="jebak"><p>Jangan memperpanjang garis jauh ke depan. Regresi tidak tahu tentang promosi, musim, atau batas kapasitas. Garis yang naik 1,57 juta per bulan akan terus naik selamanya di rumus, tidak di toko.</p></aside>
<p>Keputusan apa yang cocok? "Penjualan cenderung naik pelan" boleh disampaikan sebagai gambaran. Untuk perkiraan bulan depan, ada cara yang lebih sederhana dan sering lebih baik, dibahas sesudah ini.</p>`,
      ],
      cek: {
        q: "R² sebuah garis tren penjualan 0,12. Apa artinya?",
        opsi: [
          { t: "Garis menjelaskan sebagian kecil naik-turunnya", benar: true, kenapa: "Hanya sekitar 12% keragaman yang mengikuti garis itu." },
          { t: "Perkiraannya meleset tepat 12%", kenapa: "R² bukan besar error ramalan. Untuk itu pakai MAE atau MAPE." },
          { t: "Penjualan naik 12% per tahun", kenapa: "R² tidak mengukur laju pertumbuhan; itu tugas kemiringan." },
        ],
      },
      latihan: ["kerja-04-09"],
    },
    {
      title: "Regresi yang sama di Python",
      topik: "linear_regression, statistics",
      isi: [
        `<p>Python punya modul bawaan <code>statistics</code> untuk hal yang sama, tanpa memasang apa pun:</p>`,
        { lang: "py", code: "from statistics import linear_regression, correlation\n\n" + BULAN_PY + "\nbulan = range(1, 23)\n\ngaris = linear_regression(bulan, penjualan)\nprint(round(garis.slope), round(garis.intercept))\nprint(round(correlation(bulan, penjualan), 3))\nprint(round(garis.intercept + garis.slope * 23))", note: "Hasilnya sama dengan SQL. Perhatikan urutan argumennya terbalik dari SQL: x dulu, lalu y." },
        `<div class="tw"><table class="t"><tr><th>Kebutuhan</th><th>PostgreSQL</th><th>Python <code>statistics</code></th></tr>
<tr><td>Rata-rata, median</td><td><code>avg</code>, <code>percentile_cont(0.5)</code></td><td><code>mean</code>, <code>median</code></td></tr>
<tr><td>Simpangan baku sampel</td><td><code>stddev_samp</code></td><td><code>stdev</code></td></tr>
<tr><td>Simpangan baku seluruh populasi</td><td><code>stddev_pop</code></td><td><code>pstdev</code></td></tr>
<tr><td>Korelasi</td><td><code>corr(y, x)</code></td><td><code>correlation(x, y)</code></td></tr>
<tr><td>Garis lurus</td><td><code>regr_slope(y, x)</code>, <code>regr_intercept(y, x)</code></td><td><code>linear_regression(x, y)</code></td></tr></table></div>
<p>Pakai SQL kalau datanya besar dan sudah di database: tidak perlu memindahkannya. Pakai Python kalau hasilnya masuk ke pipeline, grafik, atau pemeriksaan yang lebih rumit. Untuk model yang lebih canggih (banyak variabel, pola musiman), orang memakai pustaka khusus; tanpa memahami hitungan dasarnya, hasil pustaka tidak bisa diperiksa.</p>`,
      ],
      cek: {
        q: "Hasil slope di Python terbalik dari SQL setelah rekanmu menyalin urutan argumen. Kenapa?",
        opsi: [
          { t: "Python meminta x dulu, SQL meminta y dulu", benar: true, kenapa: "corr dan regr_* menerima (y, x), sedangkan linear_regression menerima (x, y)." },
          { t: "Python menghitung dengan rumus lain", kenapa: "Keduanya least squares yang sama; yang berbeda hanya urutan argumen." },
          { t: "SQL membulatkan lebih kasar", kenapa: "Pembulatan tidak menukar peran x dan y." },
        ],
      },
      latihan: ["kerja-04-10"],
    },
    {
      title: "Berapa penjualan bulan depan?",
      topik: "peramalan, ramalan naif",
      isi: [
        `<p><b>Peramalan</b> (<i>forecasting</i>) memperkirakan nilai yang belum terjadi. Sebelum mencoba yang rumit, buat <b>ramalan naif</b> (<i>naive</i>): perkiraan setiap periode mendatang sama dengan nilai terakhir yang diamati. Ada juga <b>naif musiman</b>: sama dengan periode yang sama di musim sebelumnya.</p>
<p>Cara mengujinya: sembunyikan beberapa bulan terakhir, ramalkan dari sisanya, lalu bandingkan dengan yang sebenarnya. Di sini Juli sampai Oktober 2025 disembunyikan, dan hanya bulan ke-1 sampai ke-18 yang dipakai:</p>`,
        { setup: BULANAN, siap: SB, sql: "with latih as (select * from bulanan where ke <= 18),\ngaris as (\n  select regr_slope(penjualan, ke) as b, regr_intercept(penjualan, ke) as a from latih\n)\nselect t.bulan,\n       t.penjualan as sebenarnya,\n       (select penjualan from latih where ke = 18) as naif,\n       (select round(avg(penjualan)) from latih where ke >= 16) as rata_3,\n       l.penjualan as naif_musiman,\n       round((g.a + g.b * t.ke)::numeric) as regresi\nfrom bulanan as t\njoin bulanan as l on l.ke = t.ke - 12\ncross join garis as g\nwhere t.ke > 18\norder by t.bulan;", note: "Naif: nilai Juni. Rata_3: rata-rata April sampai Juni. Naif musiman: bulan yang sama di 2024. Regresi: garis dari 18 bulan pertama." },
        `<p>Bagian penting: semua cara itu hanya boleh melihat data sampai Juni. Kalau garis regresinya ikut memakai Juli sampai Oktober, ujinya curang, karena ramalan sudah mengintip jawabannya. Di dunia kerja istilahnya <b>kebocoran data</b> (<i>data leakage</i>).</p>
<p>Sekilas regresi linear selalu terlalu tinggi: lonjakan Desember 2024 dan Maret 2025 menarik garisnya naik (tanpa kedua bulan itu, kemiringan garis dari 18 bulan pertama ini turun dari 2,5 juta menjadi 1,1 juta per bulan; angka 1,57 juta di halaman regresi memakai semua 22 bulan). Tetapi "sekilas" bukan ukuran. Halaman berikut menghitungnya.</p>`,
      ],
      cek: {
        q: "Rekanmu melatih garis regresi dengan semua 22 bulan lalu mengukur errornya pada Juli sampai Oktober. Masalahnya?",
        opsi: [
          { t: "Data yang diuji ikut dipakai untuk melatih", benar: true, kenapa: "Errornya akan tampak lebih kecil daripada saat meramalkan masa depan yang sungguhan." },
          { t: "Regresi tidak boleh dipakai untuk bulanan", kenapa: "Ia boleh dipakai; yang salah cara mengujinya." },
          { t: "Empat bulan terlalu banyak untuk diuji", kenapa: "Jumlah bulan uji bukan sumber kecurangan di sini." },
        ],
      },
      latihan: ["kerja-04-11"],
    },
    {
      title: "Ramalan mana yang paling dekat?",
      topik: "MAE, MAPE",
      isi: [
        `<p>Dua ukuran error yang umum:</p>
<ul><li><b>MAE</b> (<i>Mean Absolute Error</i>): rata-rata |sebenarnya - ramalan|. Satuannya sama dengan datanya, di sini rupiah.</li>
<li><b>MAPE</b> (<i>Mean Absolute Percentage Error</i>): rata-rata |sebenarnya - ramalan| / sebenarnya × 100. Satuannya persen.</li></ul>`,
        { setup: BULANAN, siap: SB, sql: "with latih as (select * from bulanan where ke <= 18),\ngaris as (\n  select regr_slope(penjualan, ke) as b, regr_intercept(penjualan, ke) as a from latih\n),\nramalan as (\n  select t.penjualan as y,\n         (select penjualan from latih where ke = 18) as naif,\n         (select avg(penjualan) from latih where ke >= 16) as rata_3,\n         l.penjualan as naif_musiman,\n         (g.a + g.b * t.ke)::numeric as regresi\n  from bulanan as t\n  join bulanan as l on l.ke = t.ke - 12\n  cross join garis as g\n  where t.ke > 18\n)\nselect m.metode,\n       round(avg(abs(r.y - m.nilai))) as mae,\n       round(avg(abs(r.y - m.nilai) / r.y * 100), 1) as mape\nfrom ramalan as r\ncross join lateral (values ('naif', r.naif), ('rata_3', r.rata_3),\n                           ('naif_musiman', r.naif_musiman), ('regresi', r.regresi)) as m(metode, nilai)\ngroup by m.metode\norder by mape;", note: "Naif menang: MAE 10,7 juta, MAPE 4,2%. Regresi paling buruk: MAE 23,3 juta, MAPE 9,5%." },
        `<p>Pelajarannya bukan "naif selalu terbaik". Model yang lebih rumit harus <b>mengalahkan patokan sederhana</b> sebelum dipakai, dan di sini tidak. Ujinya pun hanya empat bulan yang kebetulan tenang; di bulan dengan promosi, urutannya bisa lain. Uji di beberapa periode berbeda sebelum memilih.</p>
<div class="tw"><table class="t"><tr><th></th><th>MAE</th><th>MAPE</th></tr>
<tr><td>Enak dibaca oleh</td><td>orang yang paham rupiahnya</td><td>orang yang mau membandingkan produk berbeda skala</td></tr>
<tr><td>Masalah</td><td>tidak bisa dibandingkan antar skala</td><td>tidak terdefinisi saat nilai sebenarnya nol; besar sekali saat mendekati nol; menghukum ramalan yang terlalu tinggi lebih berat daripada yang terlalu rendah</td></tr></table></div>`,
      ],
      cek: {
        q: "Model barumu MAPE 6%, ramalan naif 4%. Apa yang kamu lakukan?",
        opsi: [
          { t: "Pakai yang naif dulu, atau perbaiki modelnya", benar: true, kenapa: "Model rumit yang kalah dari patokan tidak layak dijalankan." },
          { t: "Pakai model baru karena lebih canggih", kenapa: "Kecanggihan tidak mengurangi error, dan menambah biaya perawatan." },
          { t: "Rata-ratakan kedua MAPE lalu laporkan", kenapa: "Angka gabungan itu tidak menjawab mana yang lebih baik." },
        ],
      },
      latihan: ["kerja-04-12", "kerja-04-13"],
    },
    {
      title: "Tombol checkout baru: lebih baik atau kebetulan?",
      topik: "A/B test",
      isi: [
        `<p>Tim produk ingin mengganti tombol checkout. <b>A/B test</b> membagi pengunjung <b>secara acak</b>: kelompok A melihat versi lama, kelompok B versi baru, pada waktu yang sama. Karena pembagiannya acak, pengganggu (pelanggan hemat, hari ramai) tersebar merata di kedua kelompok, sehingga selisih yang tersisa bisa dikaitkan dengan tombol.</p>
<ol class="alur"><li>Tentukan satu ukuran <small>misalnya: persen pengunjung yang membeli</small></li><li>Tentukan jumlah sampel sebelum mulai <small>caranya dua halaman lagi</small></li><li>Bagi acak <small>pelanggan yang sama selalu di kelompok yang sama</small></li><li>Jalankan penuh, lalu hitung selisih dan rentangnya</li></ol>
<p>TokoKita belum pernah menjalankan eksperimen, jadi ada dua latihan. Yang pertama disebut <b>A/A test</b>: kelompok dibagi tanpa perbedaan perlakuan. Pelanggan dibagi ganjil-genap menurut <code>customer_id</code>, lalu dilihat berapa yang pernah memakai voucher:</p>`,
        { setup: PESANAN, siap: SP, sql: "select customer_id % 2 as kelompok,\n       count(distinct customer_id) as pelanggan,\n       count(distinct customer_id) filter (where voucher_code is not null) as pernah_voucher\nfrom pesanan\ngroup by 1\norder by 1;", note: "65,5% (461 dari 704) lawan 63,5% (446 dari 702), padahal tidak ada bedanya sama sekali." },
        `<p>Selisih 2 poin persen muncul hanya dari pembagian orang. Itu sebabnya A/B test tidak cukup membandingkan dua persen; harus ditanya apakah selisihnya lebih besar daripada goyangan acak.</p>`,
      ],
      cek: {
        q: "Versi lama dijalankan bulan lalu dan versi baru bulan ini, lalu hasilnya dibandingkan. Apa masalahnya?",
        opsi: [
          { t: "Waktu berbeda membawa pengganggu ikut masuk", benar: true, kenapa: "Musim dan promosi berubah, jadi selisihnya tidak bisa dikaitkan dengan versi." },
          { t: "Jumlah pengunjung pasti kurang", kenapa: "Sampelnya bisa besar, tetapi tetap tidak sebanding." },
          { t: "Tidak ada, asal jumlahnya besar", kenapa: "Sampel besar tidak menghapus perbedaan antarwaktu." },
        ],
      },
      latihan: ["kerja-04-14"],
    },
    {
      title: "Seberapa yakin kita pada selisihnya?",
      topik: "rentang keyakinan, NormalDist",
      isi: [
        `<p>Rentang keyakinan untuk selisih dua persentase (cara paling sederhana, disebut Wald):</p>
<pre>selisih ± z × akar( p(1-p)/n + q(1-q)/m )</pre>
<p><code>p</code> dan <code>q</code> adalah persentase (ditulis 0 sampai 1), <code>n</code> dan <code>m</code> jumlah orang. <code>z</code> untuk 95% didapat dari distribusi normal lewat <code>NormalDist().inv_cdf(0.975)</code>, yaitu 1,96. Angka 0,975 karena 2,5% sisa di masing-masing ekor.</p>
<p>Misalnya hasil eksperimen <b>karangan</b>: A, 120 dari 2.000 membeli (6,0%); B, 150 dari 2.000 (7,5%).</p>`,
        { lang: "py", code: SELISIH + "\n\nprint(selisih(120, 2000, 150, 2000))\nprint(selisih(480, 8000, 600, 8000))", note: "Urutannya: selisih, batas bawah, batas atas, dalam poin persen." },
        `<p>Baris pertama: selisih 1,5 poin, rentang -0,05 sampai 3,05. Rentangnya memuat nol, jadi data 4.000 orang belum cukup untuk memisahkan pengaruh tombol dari kebetulan. Baris kedua: persentasenya sama, orangnya empat kali lipat, rentangnya 0,72 sampai 2,28, tidak memuat nol.</p>
<p>Cara membacanya:</p>
<ul><li>Rentang memuat nol: <b>belum terbukti</b> berbeda. Ini tidak sama dengan "terbukti sama".</li>
<li>Rentang di atas nol: B lebih baik, sebesar kira-kira di rentang itu. Nilai terbawah yang harus dipakai untuk menghitung untung-rugi, bukan hanya angka tengah.</li></ul>
<p>Untuk A/A test di halaman sebelumnya, <code>selisih(461, 704, 446, 702)</code> menghasilkan -1,95 poin dengan rentang -6,95 sampai 3,05, memuat nol seperti seharusnya.</p>
<p>Rumus Wald meleset untuk sampel kecil atau persentase dekat 0 atau 100; ada rumus yang lebih kuat (Wilson, Newcomb) yang dipakai pustaka statistik.</p>`,
      ],
      cek: {
        q: "Rentang selisih -0,4 sampai 3,1 poin. Kesimpulan yang tepat?",
        opsi: [
          { t: "Belum cukup bukti bahwa B berbeda dari A", benar: true, kenapa: "Nol termasuk nilai yang masuk akal, tetapi pengaruh cukup besar juga masih mungkin." },
          { t: "Terbukti B tidak berpengaruh sama sekali", kenapa: "Rentangnya masih memuat pengaruh sampai 3,1 poin." },
          { t: "B pasti lebih baik daripada A", kenapa: "Sebagian rentang di bawah nol, jadi B bisa lebih buruk." },
        ],
      },
      latihan: ["kerja-04-15"],
    },
    {
      title: "Berapa orang yang harus ikut?",
      topik: "ukuran sampel, kuasa uji, mengintip hasil",
      isi: [
        `<p>Di halaman sebelumnya 2.000 orang per kelompok belum cukup, sedangkan 8.000 cukup. Menebak seperti itu mahal. Jumlahnya bisa dihitung sebelum test dimulai, dari empat angka:</p>
<ul><li><b>Angka sekarang</b> (<i>baseline</i>), misalnya 6% pengunjung membeli.</li>
<li><b>Selisih terkecil yang berarti</b> (<i>minimum detectable effect</i>, disingkat MDE), misalnya naik menjadi 7,5%. Ini keputusan bisnis: selisih yang lebih kecil dianggap tidak sepadan dengan biayanya.</li>
<li><b>Tingkat keyakinan</b> 95%, sama seperti rentang tadi. Nilai z-nya 1,96.</li>
<li><b>Kuasa uji</b> (<i>power</i>), yaitu peluang test menangkap selisih itu kalau memang ada. Yang lazim 80%, nilai z-nya 0,84.</li></ul>
<pre>orang per kelompok = (1,96 + 0,84)² × ( p(1-p) + q(1-q) ) / (p - q)²</pre>`,
        { lang: "py", code: `from math import ceil
from statistics import NormalDist

def orang_per_kelompok(p, q, kuasa=0.8):
    z = NormalDist().inv_cdf(0.975) + NormalDist().inv_cdf(kuasa)
    return ceil(z ** 2 * (p * (1 - p) + q * (1 - q)) / (p - q) ** 2)

for q in (0.075, 0.07, 0.065):
    print(f"6% ke {q:.1%}:", orang_per_kelompok(0.06, q), "orang per kelompok")`, note: "Selisih yang dicari mengecil menjadi sepertiga (1,5 poin ke 0,5 poin), orang yang dibutuhkan naik lebih dari delapan kali." },
        `<p>Benarkah 4.388 orang memberi peluang 80%? Buktikan dengan tiruan. Di bawah ini 5.000 test pura-pura dijalankan, dan kali ini versi B memang lebih baik (6% lawan 7,5%):</p>`,
        { lang: "py", code: `import numpy as np

acak = np.random.default_rng(7)

def tertangkap(n, p=0.06, q=0.075, ulangan=5000):
    a = acak.binomial(n, p, ulangan) / n
    b = acak.binomial(n, q, ulangan) / n
    se = np.sqrt(a * (1 - a) / n + b * (1 - b) / n)
    return (b - a - 1.96 * se > 0).mean()

for n in (2000, 4388, 8000):
    print(n, "orang per kelompok:", f"{tertangkap(n):.0%} test menangkap selisihnya")`, note: "<code>acak.binomial(n, p, ulangan)</code> meniru n pengunjung yang masing-masing membeli dengan peluang p, diulang 5.000 kali. Dengan 2.000 orang, lebih dari separuh test gagal melihat selisih yang benar-benar ada." },
        `<p>Lama test mengikuti dari situ. Kalau situsnya didatangi 600 pengunjung per hari (angka karangan), 2 × 4.388 orang butuh 15 hari. Bulatkan ke minggu penuh, jadi tiga minggu, supaya setiap hari dalam seminggu terwakili sama banyak.</p>
<h3>Kenapa tidak boleh berhenti lebih awal?</h3>
<p>Godaannya: melihat hasil tiap pagi, lalu berhenti begitu rentangnya tidak memuat nol. Tiruan berikut memakai dua kelompok yang <b>sama persis</b> (sama-sama 6%), jadi setiap "beda" yang diumumkan pasti salah:</p>`,
        { lang: "py", code: `import numpy as np

acak = np.random.default_rng(7)
hari, per_hari, ulangan = 20, 220, 5000
a = acak.binomial(per_hari, 0.06, (ulangan, hari)).cumsum(axis=1)
b = acak.binomial(per_hari, 0.06, (ulangan, hari)).cumsum(axis=1)
n = per_hari * np.arange(1, hari + 1)
pa, pb = a / n, b / n
se = np.sqrt(pa * (1 - pa) / n + pb * (1 - pb) / n)
beda = abs(pb - pa) > 1.96 * se

print(f"dilihat sekali, di hari terakhir: {beda[:, -1].mean():.0%} salah")
print(f"dilihat tiap hari, berhenti begitu beda: {beda.any(axis=1).mean():.0%} salah")`, note: "Dilihat sekali, salahnya sekitar 5%, sesuai janji keyakinan 95%. Dilihat tiap hari selama 20 hari, salahnya menjadi 24%: hampir satu dari empat test mengumumkan pemenang yang tidak ada." },
        `<aside class="jebak"><p>Tentukan jumlah orang dan tanggal selesai sebelum test dimulai, tulis di dokumennya, lalu ambil keputusan satu kali di akhir. Berhenti lebih awal hanya untuk keadaan darurat, misalnya tombol baru membuat checkout error.</p></aside>`,
      ],
      cek: {
        q: "Selisih terkecil yang ingin ditangkap diperkecil dari 2 poin menjadi 1 poin, hal lain hampir sama. Kira-kira berapa kali lipat orang yang dibutuhkan?",
        opsi: [
          { t: "Empat kali", benar: true, kenapa: "Selisihnya dikuadratkan di bagian pembagi, jadi separuh selisih berarti empat kali orang." },
          { t: "Dua kali", kenapa: "Itu benar kalau pembaginya selisih biasa. Di rumusnya selisih dikuadratkan." },
          { t: "Tetap sama", kenapa: "Selisih yang lebih kecil lebih mudah tertutup goyangan acak, jadi butuh lebih banyak orang." },
        ],
      },
      latihan: ["kerja-04-22", "kerja-04-23"],
    },
    {
      title: "Kapan pipeline harus berteriak?",
      topik: "ambang peringatan",
      isi: [
        `<p>Muatan semalam hanya berisi 3 pesanan dan tidak ada yang tahu sampai pukul sepuluh. Sistem seharusnya berteriak, tetapi pada angka berapa?</p>
<p><b>Ambang peringatan</b> (<i>alert threshold</i>) adalah batas yang membuat sistem mengirim pemberitahuan. Ambang yang ditebak biasanya salah: terlalu ketat sehingga diabaikan, atau terlalu longgar sehingga kegagalan lolos. Ambil dari sebaran riwayatnya.</p>`,
        { setup: HARIAN, siap: SH, sql: "select percentile_cont(0.01) within group (order by jumlah) as p01,\n       percentile_cont(0.5) within group (order by jumlah) as median,\n       percentile_cont(0.99) within group (order by jumlah) as p99,\n       min(jumlah) as terendah\nfrom harian;", note: "98% hari ada di antara 11 dan sekitar 28,3 pesanan (1% di bawah p01, 1% di atas p99). Belum pernah ada hari di bawah 10." },
        `<p>Usulan ambang peringatan yang masuk akal:</p>
<ul><li><b>Bawah:</b> peringatan kalau kurang dari 8, di bawah yang pernah terjadi. Ini menangkap muatan yang kosong atau hampir kosong. Hari ramai yang hilang separuh (28 menjadi 14) tetap lolos, jadi bandingkan juga jumlahnya dengan sistem sumber.</li>
<li><b>Atas:</b> peringatan kalau lebih dari 29, dengan daftar pengecualian untuk tanggal kembar yang sudah diketahui.</li></ul>
<p>Lalu uji pada riwayat: berapa kali ambang itu akan berbunyi?</p>`,
        { setup: HARIAN, siap: SH, sql: "select count(*) filter (where jumlah < 8) as di_bawah,\n       count(*) filter (where jumlah > 29) as di_atas\nfrom harian;", note: "0 kali di bawah, 3 kali di atas dalam 670 hari: 11 November 2024, 12 Desember 2024, dan 10 Oktober 2025." },
        `<p>Selain jumlah baris, pasang ambang untuk hal lain yang bisa dihitung: kapan data terakhir masuk, persen nilai kosong, jumlah nilai rupiah. Perhatikan pola: kalau akhir pekan jauh berbeda, ambangnya per hari dalam seminggu. Di sini perbedaannya kecil, satu ambang cukup.</p>
<aside class="kerja"><p>Setiap peringatan harus punya tindakan. Kalau tidak ada yang akan melakukan apa-apa saat ia berbunyi, itu catatan, bukan peringatan.</p></aside>`,
      ],
      cek: {
        q: "Ambang \"kurang dari 16\" (angka mediannya) diusulkan untuk jumlah pesanan harian. Apa masalahnya?",
        opsi: [
          { t: "Berbunyi di 4 dari 10 hari yang sebenarnya normal", benar: true, kenapa: "Di riwayat, 269 dari 670 hari berada di bawah 16 tanpa ada yang rusak. Peringatan sesering itu akan diabaikan." },
          { t: "Terlalu longgar untuk menangkap kegagalan", kenapa: "Justru terlalu ketat: ia menandai banyak hari yang baik-baik saja." },
          { t: "Tidak bisa dihitung di SQL", kenapa: "Menghitungnya mudah. Yang salah adalah pilihan angkanya." },
        ],
      },
      latihan: ["kerja-04-16", "kerja-04-17"],
    },
    {
      title: "Jadi, stok dipesan berapa?",
      topik: "preskriptif, batas data",
      isi: [
        `<p>Manajer menutup pesannya dengan "what should we do about stock?". Itu pertanyaan preskriptif. Jawaban yang baik menyatukan tiga hal: perkiraan, ketidakpastiannya, dan biaya salah tiap pilihan.</p>
<div class="tw"><table class="t"><tr><th>Bahan</th><th>Di kasus ini</th></tr>
<tr><td>Perkiraan bulan depan</td><td>Ramalan naif, ditambah penyesuaian untuk November yang berisi 11/11</td></tr>
<tr><td>Seberapa bisa meleset</td><td>MAE dari uji sebelumnya sekitar 10,7 juta per bulan, di bulan tenang</td></tr>
<tr><td>Kalau kurang</td><td>Penjualan hilang, pelanggan kecewa</td></tr>
<tr><td>Kalau lebih</td><td>Uang tertahan di gudang</td></tr></table></div>
<p>Saran yang jujur berbunyi seperti ini: "Pesan untuk kisaran penjualan normal ditambah cadangan untuk 11/11 (tahun lalu 53 pesanan dibanding rata-rata 16,8). Cadangannya lebih besar untuk barang yang biaya kehabisannya tinggi. Saya tidak tahu dampak promosi tahun ini." Data TokoKita tidak menyimpan stok, biaya, atau rencana promosi, jadi keputusan jumlahnya tidak bisa diselesaikan dari data ini saja.</p>
<h3>Batas yang harus disebut</h3>
<ul><li>Datanya karangan dan hanya 22 bulan.</li>
<li>Penjualan yang tercatat bukan permintaan: barang habis tidak tercatat sebagai pembelian.</li>
<li>Kejadian satu kali (promosi, gangguan) ikut membentuk angka.</li>
<li>Ramalan menjadi lebih buruk semakin jauh ke depan.</li></ul>
<p>Sebagai data engineer, tugasmu sering bukan memilih jumlah stok, melainkan memastikan angkanya tersedia tepat waktu, definisinya jelas, dan error ramalan dipantau setiap bulan.</p>`,
      ],
      cek: {
        q: "Manajer meminta satu angka pasti penjualan bulan depan. Jawaban yang paling bertanggung jawab?",
        opsi: [
          { t: "Beri angka beserta kisaran error dan asumsinya", benar: true, kenapa: "Keputusan butuh tahu seberapa angka itu bisa meleset." },
          { t: "Beri satu angka dengan banyak desimal", kenapa: "Desimal tidak menambah ketelitian ramalan." },
          { t: "Tolak karena masa depan tidak pasti", kenapa: "Perkiraan yang jujur tetap berguna walaupun tidak pasti." },
        ],
      },
      latihan: ["kerja-04-18"],
    },
    {
      title: "Bagaimana tidak ketinggalan?",
      topik: "horizon scanning",
      isi: [
        `<p><b>Horizon scanning</b>, atau mengikuti perkembangan, berarti rutin memantau hal yang akan memengaruhi pekerjaan tim: fitur baru, fitur yang dihentikan, perubahan harga, dan aturan baru. Ini bukan berarti harus tahu semua hal.</p>
<p>Sumber yang lebih bisa dipercaya daripada ringkasan orang lain:</p>
<div class="tw"><table class="t"><tr><th>Alat</th><th>Sumber resmi</th></tr>
<tr><td>PostgreSQL</td><td>Catatan rilis (<i>release notes</i>) di postgresql.org/docs/release</td></tr>
<tr><td>Python</td><td>Halaman "What's New" di docs.python.org</td></tr>
<tr><td>Microsoft Fabric</td><td>Halaman "What's new" di learn.microsoft.com, yang memisahkan fitur preview dari yang sudah tersedia umum</td></tr></table></div>
<p>Rutinitas yang ringan, misalnya satu jam dua minggu sekali:</p>
<ol class="alur"><li>Baca catatan rilis alat yang benar-benar dipakai tim</li><li>Pilah: berdampak, mungkin berdampak, abaikan</li><li>Yang <b>preview</b> dicoba, belum dipakai untuk produksi</li><li>Tulis ringkasan tiga baris: apa, dampaknya, tindakannya</li></ol>
<p><b>Preview</b> berarti fitur masih bisa berubah dan biasanya syarat dukungannya berbeda. <b>Tersedia umum</b> (<i>generally available</i>, GA) berarti sudah dirilis resmi. Untuk fitur yang dihentikan, cari tanggal akhirnya dan catat di daftar pekerjaan.</p>
<p>Uji kabar baru dengan pertanyaan yang sama seperti statistik di bab ini: sumbernya apa, diukur pada data siapa, dibandingkan dengan patokan apa? Angka "10 kali lebih cepat" tanpa kondisi uji adalah klaim, belum hasil.</p>`,
      ],
      cek: {
        q: "Sebuah fitur baru berstatus preview dan menghemat biaya. Langkah yang wajar?",
        opsi: [
          { t: "Coba di lingkungan uji, pantau sampai tersedia umum", benar: true, kenapa: "Preview bisa berubah, jadi jangan dipakai untuk hal yang penting dulu." },
          { t: "Langsung pakai di produksi malam ini", kenapa: "Perilaku dan dukungannya belum dijamin seperti fitur yang sudah tersedia umum." },
          { t: "Abaikan sampai semua orang memakainya", kenapa: "Mencoba lebih awal di tempat aman memberi waktu untuk bersiap." },
        ],
      },
      latihan: ["kerja-04-19"],
    },
  ],
  perintah: [
    { kelompok: "Sebaran dan hubungan", bentuk: "percentile_cont(0.5) within group (order by x)", arti: "Median; persentil lain dengan angka lain.", lain: true },
    { bentuk: "stddev_samp(x)", arti: "Simpangan baku sampel.", lain: true },
    { bentuk: "sqrt(x)", arti: "Akar kuadrat, misalnya untuk rentang keyakinan rata-rata.", lain: true },
    { bentuk: "corr(y, x)", arti: "Korelasi garis lurus, -1 sampai 1." },
    { bentuk: "regr_slope(y, x)\nregr_intercept(y, x)", arti: "Kemiringan dan titik potong garis regresi. y dulu, baru x." },
    { bentuk: "avg(x) over (order by t rows between 6 preceding and current row)", arti: "Rata-rata bergerak 7 baris.", lain: true },
    { kelompok: "Python", bentuk: "from statistics import linear_regression, correlation, NormalDist", arti: "Modul bawaan: linear_regression(x, y), NormalDist().inv_cdf(0.975)." },
    { kelompok: "Error ramalan", bentuk: "MAE = rata-rata |y - ramalan|\nMAPE = rata-rata |y - ramalan| / y × 100", arti: "Bandingkan selalu dengan ramalan naif.", lain: true },
  ],
  tsql: [],
  summary: [
    "Deskriptif, diagnostik, prediktif, preskriptif: apa, kenapa, apa berikutnya, harus apa.",
    "Sebaran miring: median dan persentil lebih jujur daripada rata-rata saja.",
    "Sampel selalu bergoyang; sampaikan rentang keyakinannya.",
    "Korelasi tidak membuktikan sebab; A/B test acak yang paling dekat untuk membuktikannya.",
    "Rata-rata bergerak meredam derau tetapi terlambat; pisahkan tren dari musiman dengan periode yang sama.",
    "Model harus mengalahkan ramalan naif pada data yang disembunyikan, diukur dengan MAE atau MAPE.",
    "Ambang peringatan datang dari sebaran, diuji pada riwayat, dan punya tindakan.",
  ],
  jebakan: [
    "Menulis penyebab padahal yang ada baru korelasi.",
    "Menguji ramalan dengan data yang ikut melatihnya.",
    "Memakai MAPE saat nilai sebenarnya bisa nol.",
    "Menghentikan A/B test begitu hasilnya kelihatan bagus.",
  ],
  sumber: [
    { judul: "PostgreSQL: Aggregate Functions", url: "https://www.postgresql.org/docs/current/functions-aggregate.html" },
    { judul: "Python: statistics", url: "https://docs.python.org/3/library/statistics.html" },
    { judul: "Forecasting: Principles and Practice (Hyndman dan Athanasopoulos)", url: "https://otexts.com/fpp3/accuracy.html" },
    { judul: "NIST/SEMATECH e-Handbook of Statistical Methods", url: "https://www.itl.nist.gov/div898/handbook/" },
  ],
  drills,
};
