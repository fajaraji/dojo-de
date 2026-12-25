// Bab 10 SQL: frame (bingkai jendela), ROWS dan RANGE, FIRST_VALUE, LAST_VALUE, NTILE, rata-rata bergerak, gaps & islands, dan sesi kunjungan.
import { drills } from "./soal/sql-10.js";

// Satu baris per tanggal, 1 sampai 10 Oktober 2025.
const HARIAN = `with harian as (
  select order_ts::date as tanggal, count(*) as pesanan
  from app.orders
  where order_ts >= '2025-10-01' and order_ts < '2025-10-11'
  group by order_ts::date
)
`;
const TUJUH = HARIAN + "select to_char(tanggal, 'DD/MM'), pesanan from harian order by tanggal limit 7";
// Pembatalan per tanggal. Tanggal tanpa pembatalan tidak punya baris.
const BATAL = `with harian as (
  select order_ts::date as tanggal, count(*) as batal
  from app.orders
  where status = 'cancelled' and order_ts >= '2025-09-25'
  group by order_ts::date
)
`;
// Tanggal aktif pelanggan 282, sekali per tanggal.
const AKTIF = "from (select distinct event_ts::date as t from raw.web_events where customer_id = 282) as d order by t";

export default {
  id: "sql-10",
  part: "sql",
  title: "Window function 2",
  topik: "Frame (ROWS dan RANGE), rata-rata bergerak, FIRST_VALUE, LAST_VALUE, NTILE, gaps & islands, dan sesi kunjungan",
  lead: "Direktur mengeluh grafik pesanan harian naik turun terlalu liar dan minta garis yang lebih tenang. Pertanyaan lanjutannya menyusul: siapa pelanggan terbesar, siapa yang datang berhari-hari tanpa putus, berapa kali mereka berkunjung. Di bab ini kamu menjawabnya, mulai dari mengatur baris mana saja yang dihitung untuk tiap baris.",
  minutes: 90,
  goals: [
    "Menentukan baris mana yang ikut dihitung sebuah window function dengan <code>ROWS BETWEEN … PRECEDING / FOLLOWING / CURRENT ROW</code>.",
    "Menjelaskan frame bawaan, dan membuktikan beda <code>ROWS</code> dan <code>RANGE</code> saat ada nilai urutan yang sama.",
    "Mengambil nilai baris pertama dan terakhir dengan <code>FIRST_VALUE</code> dan <code>LAST_VALUE</code>, tanpa terjebak frame bawaan.",
    "Menghitung rata-rata bergerak 7 hari yang tetap benar walaupun ada hari tanpa data.",
    "Membagi pelanggan ke beberapa kelompok sama besar dengan <code>NTILE</code>.",
    "Menyelesaikan dua soal wawancara klasik: rentang hari berturut-turut (gaps &amp; islands) dan sesi kunjungan.",
  ],
  terms: [
    { term: "frame", def: "Bingkai jendela: kumpulan baris di dalam partisi yang dipakai window function untuk menghitung hasil di baris sekarang. Ditulis dengan ROWS atau RANGE di dalam OVER." },
    { term: "frame bawaan", def: "Frame yang dipakai kalau OVER berisi ORDER BY tetapi tidak menulis ROWS atau RANGE: <code>RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code>, yaitu dari baris pertama partisi sampai baris terakhir yang setara dengan baris sekarang." },
    { term: "baris setara", def: "Baris-baris yang nilai ORDER BY-nya seri (sama persis), sehingga urutannya satu sama lain tidak ditentukan. Dalam bahasa Inggris disebut <i>peer</i>." },
    { term: "rata-rata bergerak", def: "Rata-rata dari sejumlah periode terakhir (misalnya 7 hari) yang dihitung ulang di setiap baris, sehingga jendelanya ikut bergeser. Dalam bahasa Inggris disebut <i>moving average</i>." },
    { term: "gaps & islands", def: "Pola mencari rentang nilai yang berurutan tanpa putus (pulau, <i>islands</i>) dan celah di antaranya (<i>gaps</i>), misalnya hari-hari berturut-turut seorang pelanggan aktif." },
    { term: "sesi kunjungan", def: "Kumpulan aktivitas seorang pengguna yang jedanya berdekatan, dianggap satu kali kunjungan. Proses membaginya disebut <i>sessionization</i>." },
  ],
  introduces: ["ROWS BETWEEN", "ROWS", "PRECEDING", "FOLLOWING", "UNBOUNDED PRECEDING", "UNBOUNDED FOLLOWING", "CURRENT ROW", "RANGE", "RANGE BETWEEN", "FIRST_VALUE()", "LAST_VALUE()", "NTILE()"],
  sections: [
    {
      title: "Grafiknya seperti gergaji",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Director, chat</b><p>The daily orders chart is too jumpy. Can you give me a smoother line, averaged over seven days?</p></blockquote>
<p><i>Smoother line</i> berarti garis yang lebih rata. <i>Averaged over seven days</i> berarti setiap titik adalah rata-rata 7 hari terakhir, bukan angka hari itu saja. Lihat dulu angkanya:</p>`,
        { tabel: HARIAN + "select to_char(tanggal, 'DD/MM'), pesanan from harian order by tanggal", judul: "Pesanan per hari, 1 sampai 10 Oktober 2025", kolom: ["Tanggal", "Pesanan"], batang: "pesanan" },
        `<p>Coba dulu dengan rata-rata 3 hari, supaya bisa dihitung di kepala. Untuk tiap tanggal, ambil hari itu dan dua hari sebelumnya. Kumpulan baris yang diambil untuk satu baris ini disebut <b>frame</b>, atau bingkai jendela.</p>`,
        { judul: "Bingkai yang bergeser", langkah: [
          { t: "<p>1 Oktober belum punya hari sebelumnya, jadi bingkainya satu baris: rata-rata <b>16</b>.</p>", tabel: TUJUH, kolom: ["Tanggal", "Pesanan"], sorot: [1] },
          { t: "<p>2 Oktober: dua baris, (16 + 18) / 2 = <b>17</b>.</p>", tabel: TUJUH, kolom: ["Tanggal", "Pesanan"], sorot: [1, 2] },
          { t: "<p>3 Oktober: bingkainya sudah penuh, (16 + 18 + 14) / 3 = <b>16</b>.</p>", tabel: TUJUH, kolom: ["Tanggal", "Pesanan"], sorot: [1, 2, 3] },
          { t: "<p>4 Oktober: bingkainya bergeser. 1 Oktober keluar, 4 Oktober masuk: (18 + 14 + 20) / 3 = <b>17,33</b>.</p>", tabel: TUJUH, kolom: ["Tanggal", "Pesanan"], sorot: [2, 3, 4] },
          { t: "<p>5 Oktober: (14 + 20 + 22) / 3 = <b>18,67</b>. Begitu seterusnya sampai baris terakhir.</p>", tabel: TUJUH, kolom: ["Tanggal", "Pesanan"], sorot: [3, 4, 5] },
        ] },
        `<p>Bingkai ditulis di dalam OVER, setelah ORDER BY. <code>rows between 2 preceding and current row</code> dibaca: mulai 2 baris sebelum, sampai baris sekarang.</p>`,
        { sql: HARIAN + "select tanggal, pesanan,\n       round(avg(pesanan) over (order by tanggal\n             rows between 2 preceding and current row), 2) as rata_3,\n       sum(pesanan) over (order by tanggal\n             rows between 1 preceding and 1 following) as kemarin_sampai_besok\nfrom harian\norder by tanggal;",
          note: "Kolom <code>rata_3</code> sama dengan hitunganmu. Kolom terakhir melihat satu baris ke belakang dan satu ke depan. Di 10 Oktober hanya 2 baris yang dijumlah, karena tidak ada baris sesudahnya." },
        `<div class="tw"><table class="t"><tr><th>Tulisan</th><th>Artinya</th></tr>
<tr><td><code>2 preceding</code></td><td>2 baris sebelum baris sekarang (<i>preceding</i>: yang mendahului)</td></tr>
<tr><td><code>1 following</code></td><td>1 baris sesudahnya (<i>following</i>: yang mengikuti)</td></tr>
<tr><td><code>current row</code></td><td>baris sekarang</td></tr>
<tr><td><code>unbounded preceding</code></td><td>dari baris pertama partisi (<i>unbounded</i>: tanpa batas)</td></tr>
<tr><td><code>unbounded following</code></td><td>sampai baris terakhir partisi</td></tr></table></div>
<p>Batas awal tidak boleh berada di belakang batas akhir: <code>rows between current row and 2 preceding</code> ditolak. Bentuk pendek <code>rows 2 preceding</code> berarti sampai baris sekarang. Untuk garis direktur, pakai <code>rows between 6 preceding and current row</code>, yaitu 7 baris. Rata-rata yang ikut bergeser seperti ini disebut <b>rata-rata bergerak</b> (<i>moving average</i>).</p>`,
        { sql: HARIAN + "select tanggal, pesanan,\n       round(avg(pesanan) over (order by tanggal\n             rows between 6 preceding and current row), 2) as rata_7\nfrom harian\norder by tanggal;",
          note: "Angka harian melompat dari 17 ke 39 di 10 Oktober. Garis rata-ratanya hanya naik dari 18 ke 21,57. Enam baris pertama belum penuh 7 hari, karena datanya sengaja dipotong mulai 1 Oktober." },
      ],
      cek: {
        q: "Kamu ingin rata-rata hari ini dan 4 hari sebelumnya. Mana frame yang tepat?",
        opsi: [
          { t: "<code>rows between 5 preceding and current row</code>", kenapa: "Itu 5 baris sebelumnya ditambah baris sekarang, jadi 6 hari." },
          { t: "<code>rows between 4 preceding and current row</code>", benar: true, kenapa: "Empat baris sebelumnya ditambah baris sekarang menjadi 5 hari." },
          { t: "<code>rows between current row and 4 following</code>", kenapa: "Itu melihat ke depan: hari ini dan 4 hari sesudahnya." },
        ],
      },
      latihan: ["sql-10-04"],
    },
    {
      title: "Garis pembatalan yang terlalu tinggi",
      isi: [
        `<p>Direktur puas, lalu minta garis yang sama untuk pesanan batal. Kamu menyalin query-nya, menambahkan <code>status = 'cancelled'</code>, dan di 16 Oktober hasilnya 1,86. Padahal minggu itu sepi.</p>
<p>Lihat 7 baris yang masuk bingkai 16 Oktober:</p>`,
        { tabel: BATAL + "select to_char(tanggal, 'DD/MM'), batal from harian where tanggal between '2025-10-04' and '2025-10-16' order by tanggal", judul: "Tujuh baris terakhir sampai 16 Oktober", kolom: ["Tanggal", "Batal"] },
        `<p>Jumlahnya 13, dibagi 7 jadi 1,86. Tetapi tujuh baris itu membentang 13 hari, dari 4 sampai 16 Oktober. Tanggal 7 dan 11 sampai 15 tidak punya pembatalan, jadi GROUP BY tidak membuat barisnya. <code>ROWS</code> menghitung <i>baris</i>, bukan <i>hari</i>. Di bulan Oktober ada 33 pesanan batal yang tersebar di 20 dari 31 hari, jadi 11 hari tidak punya baris.</p>`,
        { sql: `with harian as (
  select order_ts::date as tanggal, count(*) as batal
  from app.orders
  where status = 'cancelled' and order_ts >= '2025-09-25'
  group by order_ts::date
)
select tanggal, batal,
       round(avg(batal) over (order by tanggal rows between 6 preceding and current row), 2) as rata_7_baris,
       min(tanggal) over (order by tanggal rows between 6 preceding and current row) as frame_mulai
from harian
order by tanggal;`,
          note: "Kolom <code>frame_mulai</code> menunjukkan tanggal pertama di bingkai. Di 16 Oktober isinya 4 Oktober." },
        `<p>Obatnya: buat dulu kalender berisi semua tanggal dengan <code>generate_series</code>, tempelkan data harian dengan LEFT JOIN, lalu ganti NULL dengan 0 memakai COALESCE. Kalendernya dimulai 25 September, supaya rata-rata 1 Oktober sudah penuh 7 hari.</p>`,
        { sql: `with kalender as (
  select generate_series(date '2025-09-25', date '2025-10-31', interval '1 day')::date as tanggal
),
harian as (
  select order_ts::date as tanggal, count(*) as batal
  from app.orders
  where status = 'cancelled' and order_ts >= '2025-09-25'
  group by order_ts::date
),
lengkap as (
  select k.tanggal, coalesce(h.batal, 0) as batal
  from kalender k
  left join harian h on h.tanggal = k.tanggal
),
dengan_rata as (
  select tanggal, batal,
         round(avg(batal) over (order by tanggal rows between 6 preceding and current row), 2) as rata_7_hari
  from lengkap
)
select tanggal, batal, rata_7_hari
from dengan_rata
where tanggal >= date '2025-10-01'
order by tanggal;`,
          note: "31 baris, satu per tanggal Oktober. Di 16 Oktober hasilnya 0,29: dua pesanan batal (10 dan 16 Oktober) dalam 7 hari. Baris September dibuang di query paling luar. Kalau syarat itu ditulis di query yang sama dengan AVG … OVER, baris September sudah hilang sebelum rata-ratanya dihitung." },
      ],
      cek: {
        q: "Rata-rata bergerak 7 baris dipakai pada data penjualan toko yang tutup setiap Minggu, dan hari Minggu tidak punya baris. Apa yang sebenarnya dihitung?",
        opsi: [
          { t: "Rata-rata 7 hari kalender, dengan Minggu dianggap 0", kenapa: "Baris yang tidak ada tidak dianggap 0. Ia sama sekali tidak ikut." },
          { t: "Rata-rata 7 hari buka, yang membentang lebih dari 7 hari kalender", benar: true, kenapa: "ROWS menghitung baris. Kalau maksudnya 7 hari kalender, buat dulu baris untuk setiap tanggal." },
          { t: "Error, karena tanggalnya tidak berurutan", kenapa: "Database tidak memeriksa kelengkapan tanggal. Query jalan tanpa peringatan." },
        ],
      },
      latihan: ["sql-10-07"],
    },
    {
      title: "Diminta angka hari terakhir, yang keluar hari itu sendiri",
      isi: [
        `<p>Untuk 1 sampai 10 Oktober, direktur minta dua kolom pembanding di samping tiap tanggal: jumlah pesanan di hari pertama dan di hari terakhir periode itu. Hari terakhirnya, 10 Oktober, punya 39 pesanan. Tetapi di baris 3 Oktober, kolom "hari terakhir" berisi 14.</p>
<p><code>FIRST_VALUE(x)</code> mengambil x dari baris pertama bingkai, dan <code>LAST_VALUE(x)</code> dari baris terakhir bingkai. Kamu berharap 39 di semua baris, dan menulisnya begini:</p>`,
        { sql: HARIAN + "select tanggal, pesanan,\n       first_value(pesanan) over (order by tanggal) as hari_pertama,\n       last_value(pesanan) over (order by tanggal) as hari_terakhir\nfrom harian\norder by tanggal;",
          tebak: "Apa isi kolom hari_terakhir di baris 3 Oktober?",
          note: "<code>hari_pertama</code> benar: 16 di semua baris. <code>hari_terakhir</code> malah sama persis dengan kolom <code>pesanan</code>. Tidak ada error." },
        `<p>Penyebabnya, kamu tidak menulis bingkai. Kalau OVER berisi ORDER BY tanpa bingkai, PostgreSQL memakai <b>frame bawaan</b>: <code>range between unbounded preceding and current row</code>, dari baris pertama sampai baris sekarang. Itu juga sebabnya SUM … OVER (ORDER BY …) di bab sebelumnya menjadi total berjalan.</p>
<p>Jadi "baris terakhir bingkai" untuk 3 Oktober adalah 3 Oktober itu sendiri. FIRST_VALUE tidak kena, karena bingkai bawaan memang selalu mulai dari baris pertama. Untuk LAST_VALUE, lebarkan bingkai sampai akhir:</p>`,
        { sql: HARIAN + "select tanggal, pesanan,\n       last_value(pesanan) over (order by tanggal\n             rows between unbounded preceding\n                      and unbounded following) as hari_terakhir\nfrom harian\norder by tanggal;",
          note: "Sekarang 39 di semua baris." },
        `<p>Bingkai hanya berpengaruh pada fungsi agregasi (SUM, AVG, COUNT, MIN, MAX) serta FIRST_VALUE dan LAST_VALUE. ROW_NUMBER, RANK, DENSE_RANK, LAG, dan LEAD selalu melihat seluruh partisi, walau bingkai ditulis.</p>`,
      ],
      cek: {
        q: "Kamu menulis <code>max(pesanan) over (order by tanggal)</code> untuk menampilkan hari teramai sepanjang periode di setiap baris. Apa yang keluar?",
        opsi: [
          { t: "Angka tertinggi seluruh periode di semua baris", kenapa: "Itu hasil <code>max(pesanan) over ()</code>. Dengan ORDER BY, bingkainya berhenti di baris sekarang." },
          { t: "Angka tertinggi sejak hari pertama sampai baris itu", benar: true, kenapa: "Bingkai bawaan hanya mencakup baris sampai sekarang, jadi hasilnya naik bertahap." },
          { t: "Angka pesanan hari itu sendiri", kenapa: "Itu yang terjadi pada LAST_VALUE. MAX membandingkan semua baris di bingkai." },
        ],
      },
      latihan: ["sql-10-03", "sql-10-05", "sql-10-10"],
    },
    {
      title: "Dua pesanan di hari yang sama",
      isi: [
        `<p>Frame bawaan diawali kata <code>range</code>, bukan <code>rows</code>. Bedanya baru terlihat saat ada dua baris dengan nilai urutan yang sama. Pelanggan 1118 punya 4 pesanan, dan dua di antaranya dibuat 3 September 2025. Hitung "ini pesanan ke berapa" dengan mengurutkan menurut tanggal saja:</p>`,
        { sql: `select order_id, order_ts::date as tanggal,
       count(*) over (order by order_ts::date) as frame_bawaan,
       count(*) over (order by order_ts::date
                      range between unbounded preceding and current row) as pakai_range,
       count(*) over (order by order_ts::date
                      rows between unbounded preceding and current row) as pakai_rows
from app.orders
where customer_id = 1118
order by order_ts::date, order_id;`,
          tebak: "Di baris 3 September, apa isi pakai_range dan pakai_rows?",
          note: "<code>pakai_range</code> berisi 4 dan 4, <code>pakai_rows</code> berisi 3 dan 4. <code>frame_bawaan</code> selalu sama dengan <code>pakai_range</code>." },
        `<p>Dengan ROWS, <code>current row</code> berarti tepat baris itu. Dengan RANGE, artinya baris itu <i>beserta semua <b>baris setara</b></i>, yaitu baris yang nilai ORDER BY-nya seri dengannya (nilai seri dari bab sebelumnya, dalam bahasa Inggris <i>peer</i>). Urutan dua baris setara tidak ditentukan, jadi dokumentasi PostgreSQL memperingatkan bahwa ROWS bisa memberi hasil yang tidak bisa diduga: pesanan mana yang mendapat 3 tidak dijamin. Kalau memakai ROWS, tambahkan kolom unik sebagai pemecah seri:</p>`,
        { sql: `select order_id, order_ts::date as tanggal,
       count(*) over (order by order_ts::date, order_id
                      rows between unbounded preceding and current row) as pesanan_ke
from app.orders
where customer_id = 1118
order by order_ts::date, order_id;`,
          note: "Sekarang pasti: 110913 selalu ke-3 dan 110919 ke-4." },
        `<h3>RANGE dengan jarak waktu</h3>
<p>RANGE juga menerima jarak berupa nilai: <code>range between interval '6 days' preceding and current row</code> berarti semua baris yang tanggalnya paling jauh 6 hari ke belakang. Ini hanya boleh kalau ORDER BY berisi tepat satu kolom. Untuk data pembatalan tadi, jumlahnya jadi benar tanpa kalender, tetapi AVG membagi dengan jumlah hari yang punya data. Jadi bagi sendiri SUM-nya dengan 7:</p>`,
        { sql: `with harian as (
  select order_ts::date as tanggal, count(*) as batal
  from app.orders
  where status = 'cancelled' and order_ts >= '2025-09-25'
  group by order_ts::date
),
dengan_range as (
  select tanggal, batal,
         sum(batal) over (order by tanggal range between interval '6 days' preceding and current row) as total_7_hari,
         round(avg(batal) over (order by tanggal range between interval '6 days' preceding and current row), 2) as avg_salah
  from harian
)
select tanggal, batal, total_7_hari,
       round(total_7_hari / 7.0, 2) as rata_7_hari, avg_salah
from dengan_range
where tanggal >= date '2025-10-01'
order by tanggal;`,
          note: "Di 16 Oktober: <code>total_7_hari</code> 2 dan <code>rata_7_hari</code> 0,29, sama dengan cara kalender. <code>avg_salah</code> 1,00 karena hanya membagi dengan 2. Hari tanpa pembatalan tetap tidak muncul sebagai baris, jadi grafik yang butuh semua tanggal tetap perlu kalender." },
      ],
      cek: {
        q: "Total berjalan per pesanan ditulis <code>sum(x) over (order by tanggal)</code> dan ada 3 pesanan di tanggal yang sama. Apa yang terlihat di ketiga baris itu?",
        opsi: [
          { t: "Angka yang sama, sudah mencakup ketiganya", benar: true, kenapa: "Frame bawaan adalah RANGE, sehingga baris setara masuk bersamaan." },
          { t: "Angka yang naik satu per satu di ketiganya", kenapa: "Itu perilaku ROWS, dan urutannya pun tidak pasti tanpa pemecah seri." },
          { t: "NULL, karena urutannya tidak jelas", kenapa: "Seri tidak menghasilkan NULL. Baris setara hanya diperlakukan sebagai satu paket." },
        ],
      },
      latihan: ["sql-10-01", "sql-10-12"],
    },
    {
      title: "Siapa seperempat pelanggan terbesar?",
      isi: [
        `<p>Direktur ganti pertanyaan: pelanggan mana yang masuk seperempat teratas menurut belanja? Untuk membagi baris ke beberapa kelompok sama besar ada <code>NTILE(n)</code>: ia mengurutkan baris menurut ORDER BY, lalu memberi nomor kelompok 1 sampai n. Coba dulu pada 4 pesanan pelanggan 1118, dibagi 2 kelompok menurut ongkir:</p>`,
        { sql: `select order_id, shipping_fee,
       ntile(2) over (order by shipping_fee, order_id) as kelompok
from app.orders
where customer_id = 1118
order by shipping_fee, order_id;`,
          note: "Pesanan 109404 dan 110184 sama-sama berongkir 9.000, tetapi masuk kelompok berbeda. NTILE membagi menurut <i>jumlah baris</i>, bukan nilai. Bingkai tidak berpengaruh padanya: ia selalu melihat seluruh partisi." },
        `<p>Sekarang untuk semua pelanggan. Belanja di sini berarti jumlah <code>qty * unit_price - discount</code> dari pesanan yang tidak <code>cancelled</code>. Ada 1.406 pelanggan seperti itu. Kalau dibagi 4, tiap kelompok disebut kuartil.</p>`,
        { sql: `with belanja as (
  select o.customer_id, sum(i.qty * i.unit_price - i.discount) as total
  from app.orders o
  join app.order_items i on i.order_id = o.order_id
  where o.status <> 'cancelled'
  group by o.customer_id
),
berkelompok as (
  select customer_id, total,
         ntile(4) over (order by total desc, customer_id) as kelompok
  from belanja
)
select kelompok, count(*) as pelanggan, min(total) as terkecil, max(total) as terbesar,
       sum(total) as total_belanja,
       round(100 * sum(total) / sum(sum(total)) over (), 1) as persen
from berkelompok
group by kelompok
order by kelompok;`,
          note: "Kelompok 1 sampai 4 berisi 352, 352, 351, dan 351 pelanggan: sisa pembagian ditaruh di kelompok depan. Kelompok 1 menyumbang 54,7% dari seluruh nilai belanja." },
        `<p>Dokumentasi PostgreSQL hanya menyebut pembagiannya "sebisa mungkin sama besar". Urutan "yang lebih besar di depan" terlihat dari hasil ini, dan dokumentasi SQL Server menuliskannya sebagai aturan. <code>customer_id</code> di ORDER BY adalah pemecah seri, supaya pelanggan dengan belanja sama selalu jatuh ke kelompok yang sama. <code>sum(sum(total)) over ()</code> dibaca dari dalam: total per kelompok, lalu dijumlahkan seluruhnya.</p>`,
      ],
      cek: {
        q: "Tim pemasaran membuat 10 kelompok dengan <code>ntile(10)</code> menurut jumlah pesanan. Dua pelanggan sama-sama punya 8 pesanan, tetapi satu di kelompok 2 dan satu di kelompok 3. Mengapa?",
        opsi: [
          { t: "Ada kesalahan data di salah satunya", kenapa: "Data tidak perlu salah. Ini perilaku NTILE yang wajar." },
          { t: "NTILE membagi jumlah baris rata, jadi baris bernilai sama bisa terpotong di batas", benar: true, kenapa: "Kalau nilai yang sama harus satu kelompok, NTILE bukan alat yang tepat. Fungsi peringkat memberi angka sama untuk nilai sama." },
          { t: "NTILE mengelompokkan menurut nilai, dan kedua nilainya dibulatkan berbeda", kenapa: "NTILE tidak membaca nilai untuk menentukan batas. Ia hanya menghitung baris." },
        ],
      },
      latihan: ["sql-10-02", "sql-10-06"],
    },
    {
      title: "Berapa hari berturut-turut ia datang?",
      isi: [
        `<p>2, 5, 8, 27, 28, 29, dan 30 September, lalu 24 Oktober: itu hari-hari pelanggan 282 muncul di toko online. Berapa hari paling lama ia datang tanpa putus? Datanya di <code>raw.web_events</code>: satu baris per aktivitas (<i>event</i>) pelanggan di situs atau aplikasi, September dan Oktober 2025, dengan waktunya di <code>event_ts</code>. Untuk menghitungnya, ambil tiap tanggal aktif sekali saja (DISTINCT). Kuncinya: beri nomor urut, lalu kurangkan dari tanggalnya.</p>`,
        { judul: "Tanggal dikurangi nomor urut", langkah: [
          { t: "<p>Delapan tanggal aktif. Mata langsung menangkap 27 sampai 30 September.</p>", tabel: "select to_char(t, 'DD/MM') " + AKTIF, kolom: ["Tanggal"], sorot: [4, 5, 6, 7] },
          { t: "<p>Beri nomor 1 sampai 8 dengan ROW_NUMBER.</p>", tabel: "select to_char(t, 'DD/MM'), row_number() over (order by t) " + AKTIF, kolom: ["Tanggal", "Nomor"], sorot: [4, 5, 6, 7] },
          { t: "<p>Tanggal dikurangi nomor. 27 September mundur 4 hari, 28 September mundur 5 hari, keduanya jatuh di 23 September. Selama tanggal dan nomor sama-sama naik 1, hasilnya tetap. Ada hari terlewat, hasilnya berubah.</p>", tabel: "select to_char(t, 'DD/MM'), row_number() over (order by t), to_char(t - (row_number() over (order by t))::int, 'DD/MM') " + AKTIF, kolom: ["Tanggal", "Nomor", "Kunci"], sorot: [4, 5, 6, 7] },
        ] },
        `<p>Kunci itu tidak punya arti sebagai tanggal, yang penting hanya sama atau tidaknya. Tinggal GROUP BY kunci. Cara mencari rentang tanpa putus (pulau, <i>islands</i>) dan celah di antaranya (<i>gaps</i>) ini disebut <b>gaps &amp; islands</b>. <code>::int</code> diperlukan karena ROW_NUMBER bertipe bigint dan PostgreSQL menolak tanggal dikurangi bigint.</p>`,
        { sql: `with hari_aktif as (
  select distinct customer_id, event_ts::date as tanggal
  from raw.web_events
  where customer_id = 282
),
berkunci as (
  select customer_id, tanggal,
         tanggal - (row_number() over (partition by customer_id order by tanggal))::int as kunci
  from hari_aktif
)
select customer_id, min(tanggal) as mulai, max(tanggal) as selesai, count(*) as jumlah_hari
from berkunci
group by customer_id, kunci
order by mulai;`,
          note: "Lima pulau: empat berisi 1 hari, satu berisi 4 hari (27 sampai 30 September). Di seluruh data ada 2.414 pulau milik 450 pelanggan. Yang terpanjang 4 hari, dimiliki 3 pelanggan." },
      ],
      cek: {
        q: "Kamu lupa DISTINCT, dan pelanggan punya dua aktivitas di 28 September. Apa akibatnya pada kunci?",
        opsi: [
          { t: "Tidak ada, karena tanggalnya sama", kenapa: "Tanggalnya sama tetapi nomor urutnya naik, sehingga selisihnya berbeda." },
          { t: "Nomor urut naik tanpa tanggal naik, sehingga pulaunya terpecah", benar: true, kenapa: "Sesudah baris ganda, kunci bergeser satu hari. Sisakan satu baris per pelanggan per tanggal." },
          { t: "Query gagal karena tanggal ganda", kenapa: "Baris ganda sah bagi database. Hasilnya saja yang salah, tanpa error." },
        ],
      },
      latihan: ["sql-10-08"],
    },
    {
      title: "Satu kunjungan itu sampai kapan?",
      isi: [
        `<p>Pertanyaan terakhir: berapa kali pelanggan 2 berkunjung? Aktivitasnya tidak diberi tanda "kunjungan baru". Kolom <code>event_type</code> berisi jenis aktivitas dan <code>page</code> halaman yang dibuka (daftarnya di <a href="#kamus">Kamus data</a>). Lihat jamnya:</p>`,
        { tabel: "select to_char(event_ts, 'DD/MM HH24.MI'), event_type, page from raw.web_events where customer_id = 2 and event_ts >= '2025-09-16 16:16' order by event_ts limit 5",
          judul: "Sebagian aktivitas pelanggan 2", kolom: ["Waktu", "Jenis", "Halaman"], sorot: [4] },
        `<p>Antara baris ketiga dan keempat ada jeda 19 hari, jelas kunjungan lain. Kumpulan aktivitas yang jedanya berdekatan disebut <b>sesi kunjungan</b>. Aturan yang umum: jeda lebih dari 30 menit berarti sesi baru. Angka 30 menit itu dipilih orang, bukan sifat data.</p>
<p>Langkahnya: hitung jeda dengan LAG, tandai awal sesi dengan 1 (jeda NULL atau lebih dari 30 menit), lalu jumlahkan tanda itu secara berjalan. Setiap bertemu 1, nomor sesinya naik.</p>`,
        { sql: `with dengan_jeda as (
  select customer_id, event_id, event_ts, event_type,
         event_ts - lag(event_ts) over (partition by customer_id order by event_ts) as jeda
  from raw.web_events
  where customer_id = 2
),
dengan_tanda as (
  select *,
         case when jeda is null or jeda > interval '30 minutes' then 1 else 0 end as sesi_baru
  from dengan_jeda
)
select *,
       sum(sesi_baru) over (partition by customer_id order by event_ts) as sesi_ke
from dengan_tanda
order by event_ts;`,
          note: "26 aktivitas. Jeda 19 hari dan 23 hari memulai sesi ke-2 dan ke-3. Semua jeda lain di bawah 6 menit." },
        `<p>Total berjalan itu memakai frame bawaan (RANGE). Hasilnya sama dengan ROWS karena tidak ada dua aktivitas milik satu pelanggan di detik yang sama. Terakhir, ringkas per sesi:</p>`,
        { sql: `with dengan_jeda as (
  select customer_id, event_ts, event_type,
         event_ts - lag(event_ts) over (partition by customer_id order by event_ts) as jeda
  from raw.web_events
  where customer_id = 2
),
dengan_tanda as (
  select *,
         case when jeda is null or jeda > interval '30 minutes' then 1 else 0 end as sesi_baru
  from dengan_jeda
),
bernomor as (
  select *,
         sum(sesi_baru) over (partition by customer_id order by event_ts) as sesi_ke
  from dengan_tanda
)
select customer_id, sesi_ke, min(event_ts) as mulai, max(event_ts) as selesai,
       count(*) as jumlah_event,
       count(*) filter (where event_type = 'purchase') as jumlah_beli
from bernomor
group by customer_id, sesi_ke
order by sesi_ke;`,
          note: "Tiga sesi dengan 10, 12, dan 4 aktivitas, tanpa satu pun pembelian (<code>purchase</code>)." },
        `<p>Di seluruh data TokoKita, jeda di dalam satu sesi paling lama 6 menit, dan jeda antarsesi paling pendek 1 jam 2 menit 43 detik. Jadi batas 30 menit membelahnya dengan jelas: 2.921 sesi. Semuanya dimulai di halaman <code>/</code>, dan halaman itu tidak pernah muncul di tengah sesi. Data aktivitas di kantor biasanya jauh lebih besar, jadi saring pelanggan atau tanggal sejak langkah pertama.</p>`,
      ],
      cek: {
        q: "Kamu menghapus <code>jeda is null or</code> dari syarat tanda sesi baru. Apa yang terjadi pada aktivitas pertama setiap pelanggan?",
        opsi: [
          { t: "Tetap bertanda 1, karena belum ada aktivitas sebelumnya", kenapa: "Database tidak menebak. NULL &gt; 30 menit hasilnya tidak diketahui, sehingga CASE memilih ELSE." },
          { t: "Bertanda 0, sehingga jumlah sesi yang dihitung kurang satu per pelanggan", benar: true, kenapa: "Sesi pertama mendapat nomor 0 dan jumlah tandanya terlalu kecil. Jeda NULL harus ditangani terang-terangan." },
          { t: "Baris itu terbuang dari hasil", kenapa: "CASE hanya mengisi kolom. Ia tidak menyaring baris." },
        ],
      },
      latihan: ["sql-10-09", "sql-10-11"],
    },
  ],
  tsql: [
    { pg: "sum(x) over (order by t rows between 6 preceding and current row)", tsql: "sum(x) over (order by t rows between 6 preceding and current row)", note: "Sama. ROWS dan RANGE ada di SQL Server sejak SQL Server 2012. Bentuk singkat rows 6 preceding juga sama artinya." },
    { pg: "range between unbounded preceding and current row", tsql: "range between unbounded preceding and current row", note: "Sama, dan frame bawaannya juga sama: kalau ada ORDER BY tanpa ROWS/RANGE, SQL Server memakai RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW." },
    { pg: "range between interval '6 days' preceding and current row", tsql: "tidak ada", note: "Di SQL Server, RANGE hanya menerima UNBOUNDED PRECEDING, UNBOUNDED FOLLOWING, dan CURRENT ROW; jarak angka (n PRECEDING/FOLLOWING) hanya boleh dengan ROWS. Pakai kalender + ROWS." },
    { pg: "groups between 1 preceding and current row", tsql: "tidak ada", note: "PostgreSQL punya mode ketiga, GROUPS (jarak dihitung dalam kelompok baris setara). Sintaks OVER di SQL Server hanya mengenal ROWS dan RANGE." },
    { pg: "row_number() over (order by t rows …)", tsql: "ditolak", note: "SQL Server menolak ROWS dan RANGE di fungsi peringkat (ROW_NUMBER, RANK, DENSE_RANK, NTILE). PostgreSQL menerimanya, tetapi mengabaikannya." },
    { pg: "first_value(x) over (…), last_value(x) over (…)", tsql: "first_value(x) over (…), last_value(x) over (…)", note: "Sama, termasuk jebakan LAST_VALUE dengan frame bawaan. Di SQL Server, ORDER BY di dalam OVER wajib ditulis. Mulai SQL Server 2022 ada pilihan IGNORE NULLS untuk melewati nilai NULL." },
    { pg: "ntile(4) over (order by total desc)", tsql: "ntile(4) over (order by total desc)", note: "Sama: kelompok yang lebih besar diletakkan lebih dulu; dokumentasi SQL Server menuliskan aturan ini. Di SQL Server, ORDER BY wajib. Di PostgreSQL hasilnya bertipe integer." },
    { pg: "generate_series(date '2025-09-25', date '2025-10-31', interval '1 day')", tsql: "select dateadd(day, value, cast('2025-09-25' as date)) from generate_series(0, 36)", note: "GENERATE_SERIES ada sejak SQL Server 2022, dan <i>compatibility level</i> (tingkat versi yang diikuti sebuah database) harus 160 ke atas, yaitu tingkat SQL Server 2022. Fungsinya hanya menerima angka, bukan tanggal. Buat deret angka, lalu tambahkan ke tanggal awal dengan DATEADD." },
    { pg: "tanggal - (row_number() over (…))::int", tsql: "dateadd(day, -row_number() over (…), tanggal)", note: "SQL Server tidak bisa mengurangi date dengan tanda minus; DATEADD menerima ROW_NUMBER langsung sebagai jumlah hari." },
    { pg: "event_ts - lag(event_ts) over (…) > interval '30 minutes'", tsql: "datediff(second, lag(event_ts) over (…), event_ts) > 1800", note: "DATEDIFF menghitung berapa batas satuan yang dilewati, bukan lama sebenarnya. datediff(minute, …) dari 10:00:59 ke 10:01:00 menghasilkan 1. Pakai satuan detik supaya tepat." },
  ],
  summary: [
    "Frame menentukan baris mana di dalam partisi yang dipakai fungsi agregat, FIRST_VALUE, dan LAST_VALUE: <code>ROWS BETWEEN awal AND akhir</code>, dengan <code>n PRECEDING</code>, <code>n FOLLOWING</code>, <code>CURRENT ROW</code>, dan <code>UNBOUNDED</code>.",
    "Frame bawaan dengan ORDER BY adalah <code>RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code>. RANGE ikut memasukkan baris setara (nilai urutan sama); ROWS berhenti tepat di baris sekarang.",
    "Kalau memakai ROWS, beri pemecah seri di ORDER BY supaya hasilnya pasti.",
    "LAST_VALUE dengan frame bawaan hanya mengulang nilai baris sekarang. Tulis <code>rows between unbounded preceding and unbounded following</code>.",
    "Rata-rata bergerak 7 hari dengan <code>rows between 6 preceding and current row</code> hanya benar kalau setiap hari punya satu baris. Buat kalender dengan generate_series dan LEFT JOIN dulu.",
    "<code>NTILE(n)</code> membagi baris menjadi n kelompok berdasarkan jumlah baris; kelompok yang lebih besar di depan.",
    "Gaps &amp; islands: tanggal dikurangi ROW_NUMBER menghasilkan kunci yang sama untuk tanggal berturut-turut.",
    "Sesi kunjungan: LAG untuk jeda, CASE untuk tanda sesi baru, SUM … OVER berjalan untuk nomor sesi.",
  ],
  drills,
};
