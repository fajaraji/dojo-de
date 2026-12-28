// Soal bab sql-10. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
    { id: "sql-10-01", kind: "choice", prompt: "Window function ditulis <code>sum(x) over (order by tanggal)</code>, tanpa ROWS atau RANGE. Frame apa yang dipakai?",
      options: ["Seluruh partisi", "ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW", "RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW", "Hanya baris sekarang"], answer: 2,
      why: "Kalau ada ORDER BY tanpa frame, frame bawaannya RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW: dari awal partisi sampai baris terakhir yang setara dengan baris sekarang. Seluruh partisi dipakai kalau OVER tidak berisi ORDER BY.",
      hint: "Ingat kata yang membuat baris dengan tanggal sama dihitung bersama." },
    { id: "sql-10-02", kind: "choice", prompt: "Ada 10 baris. Berapa isi setiap kelompok kalau dibagi dengan <code>ntile(4)</code>?",
      options: ["3, 3, 2, 2", "2, 2, 3, 3", "3, 3, 3, 1", "2, 2, 2, 4"], answer: 0,
      why: "10 dibagi 4 adalah 2 sisa 2. Sisa itu dibagikan satu per satu ke kelompok paling depan (seperti hasil 1.406 pelanggan di bab ini, dan sesuai aturan yang tertulis di dokumentasi SQL Server), jadi kelompok 1 dan 2 berisi 3 baris, kelompok 3 dan 4 berisi 2 baris.",
      hint: "NTILE membuat kelompok sama besar sebisa mungkin; kelebihan baris ditaruh di depan." },
    { id: "sql-10-03", kind: "choice", prompt: "<code>last_value(order_id) over (partition by customer_id order by order_ts)</code> menghasilkan apa? Di data ini <code>order_ts</code> setiap pesanan seorang pelanggan selalu berbeda.",
      options: ["order_id pesanan terakhir pelanggan itu", "order_id pesanan pertama pelanggan itu", "order_id baris itu sendiri", "Error, karena frame belum ditulis"], answer: 2,
      why: "Frame bawaan berakhir di baris sekarang (beserta baris setaranya, dan di sini tidak ada). Baris terakhir frame adalah baris sekarang, jadi LAST_VALUE mengulang order_id baris itu.",
      hint: "Di mana frame bawaan berakhir?" },
    { id: "sql-10-04", kind: "sql", prompt: "Hitung jumlah pesanan per hari untuk tanggal 1–10 Oktober 2025 (hanya dari pesanan di rentang itu). Tampilkan tanggal, jumlah pesanan, dan total pesanan hari itu ditambah 2 hari sesudahnya.",
      solution: `with harian as (
  select order_ts::date as tanggal, count(*) as pesanan
  from app.orders
  where order_ts >= '2025-10-01' and order_ts < '2025-10-11'
  group by order_ts::date
)
select tanggal, pesanan,
       sum(pesanan) over (order by tanggal rows between current row and 2 following) as total_3_hari
from harian`,
      why: "Frame dimulai di baris sekarang (CURRENT ROW) dan berakhir 2 baris sesudahnya (2 FOLLOWING). Setiap tanggal di rentang ini punya pesanan, jadi 2 baris sama dengan 2 hari. Di tanggal 9 dan 10, frame lebih pendek karena tidak ada baris sesudahnya.",
      hint: "rows between current row and 2 following" },
    { id: "sql-10-05", kind: "sql", prompt: "Untuk semua pesanan pelanggan nomor 1 sampai 10, tampilkan <code>customer_id</code>, <code>order_id</code>, <code>channel</code>, channel yang dipakai di pesanan pertama pelanggan itu (urut <code>order_ts</code>), dan jumlah hari sejak tanggal pesanan pertamanya (tanggal pesanan ini dikurangi tanggal pesanan pertama, tanpa jam).",
      solution: `select customer_id, order_id, channel,
       first_value(channel) over (partition by customer_id order by order_ts) as channel_pertama,
       order_ts::date - first_value(order_ts::date) over (partition by customer_id order by order_ts) as hari_sejak_pertama
from app.orders
where customer_id <= 10`,
      why: "FIRST_VALUE mengambil nilai dari baris pertama frame. Frame bawaan selalu dimulai dari baris pertama partisi, jadi untuk FIRST_VALUE frame tidak perlu ditulis.",
      hint: "first_value(…) over (partition by customer_id order by order_ts)" },
    { id: "sql-10-06", kind: "sql", prompt: "Bagi semua produk menjadi 4 kelompok harga dengan NTILE: kelompok 1 berisi produk termahal (<code>list_price</code> terbesar). Kalau harganya sama, <code>product_id</code> yang lebih kecil didahulukan. Tampilkan <code>product_id</code>, <code>product_name</code>, <code>list_price</code>, dan nomor kelompok.",
      solution: `select product_id, product_name, list_price,
       ntile(4) over (order by list_price desc, product_id) as kelompok
from app.products`,
      why: "Ada 27 harga yang dipakai lebih dari satu produk. Tanpa product_id sebagai pemecah seri, produk berharga sama di batas kelompok bisa mendapat nomor berbeda setiap kali query dijalankan.",
      hint: "ntile(4) over (order by list_price desc, product_id)" },
    { id: "sql-10-07", kind: "sql", level: "menengah", prompt: "Hitung jumlah pesanan lewat channel <code>ios</code> per hari, 1 September sampai 31 Oktober 2025. Setiap tanggal harus muncul, termasuk hari tanpa pesanan ios (jumlahnya 0). Tampilkan tanggal, jumlah pesanan, dan rata-rata bergerak 7 hari (hari itu dan 6 hari sebelumnya di dalam rentang ini), dibulatkan 2 digit.",
      solution: `with kalender as (
  select generate_series(date '2025-09-01', date '2025-10-31', interval '1 day')::date as tanggal
),
harian as (
  select order_ts::date as tanggal, count(*) as pesanan
  from app.orders
  where channel = 'ios' and order_ts >= '2025-09-01' and order_ts < '2025-11-01'
  group by order_ts::date
)
select k.tanggal, coalesce(h.pesanan, 0) as pesanan,
       round(avg(coalesce(h.pesanan, 0)) over (order by k.tanggal rows between 6 preceding and current row), 2) as rata_7_hari
from kalender k
left join harian h on h.tanggal = k.tanggal`,
      why: "Ada 2 hari tanpa pesanan ios (19 dan 26 September). Tanpa kalender, kedua hari itu tidak punya baris, sehingga 7 baris terakhir di sekitarnya mencakup 8 hari dan rata-ratanya salah. Kalender + LEFT JOIN + COALESCE membuat setiap hari punya tepat satu baris.",
      hint: "Buat kalender dengan generate_series, LEFT JOIN ke data harian, lalu rows between 6 preceding and current row." },
    { id: "sql-10-08", kind: "sql", level: "wawancara", prompt: "Dari <code>raw.web_events</code>, cari setiap rentang hari berturut-turut (tanpa ada hari terlewat) ketika seorang pelanggan punya minimal satu aktivitas, yang panjangnya minimal 3 hari. Tampilkan <code>customer_id</code>, tanggal mulai, tanggal selesai, dan jumlah hari.",
      solution: `with hari_aktif as (
  select distinct customer_id, event_ts::date as tanggal
  from raw.web_events
),
berkunci as (
  select customer_id, tanggal,
         tanggal - (row_number() over (partition by customer_id order by tanggal))::int as kunci
  from hari_aktif
)
select customer_id, min(tanggal) as mulai, max(tanggal) as selesai, count(*) as jumlah_hari
from berkunci
group by customer_id, kunci
having count(*) >= 3`,
      why: "Untuk tanggal berturut-turut, tanggal dan ROW_NUMBER sama-sama naik 1, jadi selisihnya tetap dan menjadi kunci pulau. DISTINCT di langkah pertama penting: kalau satu tanggal muncul dua kali, nomor urut naik tanpa tanggal naik, dan pulaunya terpecah. Hasilnya 45 rentang milik 43 pelanggan.",
      hint: "Satu baris per pelanggan per tanggal, lalu tanggal - row_number()::int sebagai kunci, lalu GROUP BY dan HAVING." },
    { id: "sql-10-09", kind: "sql", level: "wawancara", prompt: "Bagi aktivitas pelanggan nomor 1 sampai 100 di <code>raw.web_events</code> menjadi sesi kunjungan: aktivitas baru dianggap sesi baru kalau jedanya lebih dari 30 menit sejak aktivitas sebelumnya milik pelanggan yang sama. Tampilkan <code>customer_id</code>, nomor sesi pelanggan itu (mulai dari 1), waktu mulai, waktu selesai, dan jumlah aktivitas di sesi itu.",
      solution: `with dengan_jeda as (
  select customer_id, event_ts,
         event_ts - lag(event_ts) over (partition by customer_id order by event_ts) as jeda
  from raw.web_events
  where customer_id <= 100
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
select customer_id, sesi_ke, min(event_ts) as mulai, max(event_ts) as selesai, count(*) as jumlah_event
from bernomor
group by customer_id, sesi_ke`,
      why: "LAG mengambil waktu aktivitas sebelumnya, CASE memberi angka 1 di awal setiap sesi, dan total berjalan dari angka itu menjadi nomor sesi. Menyaring pelanggan sebelum LAG aman, karena LAG hanya melihat partisi pelanggan yang sama.",
      hint: "LAG untuk jeda, CASE untuk tanda sesi baru, SUM … OVER untuk nomor sesi, lalu GROUP BY." },
    { id: "sql-10-10", kind: "fix", prompt: "Query ini seharusnya menampilkan, di setiap pesanan pelanggan nomor 1 sampai 10, waktu pesanan <i>terakhir</i> pelanggan itu. Ternyata kolom pesanan_terakhir selalu sama dengan <code>order_ts</code> baris itu. Perbaiki.",
      start: `select customer_id, order_id, order_ts,
       last_value(order_ts) over (partition by customer_id order by order_ts) as pesanan_terakhir
from app.orders
where customer_id <= 10;`,
      solution: `select customer_id, order_id, order_ts,
       last_value(order_ts) over (partition by customer_id order by order_ts
                                  rows between unbounded preceding and unbounded following) as pesanan_terakhir
from app.orders
where customer_id <= 10`,
      why: "Frame bawaan berakhir di baris sekarang, jadi LAST_VALUE mengambil baris sekarang. Perlebar frame sampai akhir partisi dengan rows between unbounded preceding and unbounded following. max(order_ts) over (partition by customer_id) tanpa ORDER BY juga memberi hasil yang benar.",
      hint: "Tambahkan frame yang berakhir di UNBOUNDED FOLLOWING." },
    { id: "sql-10-11", kind: "number", prompt: "Dengan aturan \"aktivitas baru adalah sesi baru kalau jedanya lebih dari 30 menit sejak aktivitas sebelumnya milik pelanggan yang sama\", berapa sesi di <code>raw.web_events</code> yang berisi 10 aktivitas atau lebih?",
      answerSql: `with dengan_tanda as (
  select customer_id, event_ts,
         case when event_ts - lag(event_ts) over (partition by customer_id order by event_ts) <= interval '30 minutes' then 0 else 1 end as sesi_baru
  from raw.web_events
),
bernomor as (
  select customer_id, sum(sesi_baru) over (partition by customer_id order by event_ts) as sesi_ke
  from dengan_tanda
),
per_sesi as (
  select customer_id, sesi_ke, count(*) as aktivitas
  from bernomor
  group by customer_id, sesi_ke
)
select count(*) from per_sesi where aktivitas >= 10`,
      why: "Tandai sesi baru dengan LAG, jumlahkan tandanya menjadi nomor sesi, lalu GROUP BY pelanggan dan nomor sesi untuk menghitung aktivitasnya. Dari 2.921 sesi, 1.140 berisi 10 aktivitas atau lebih.",
      hint: "Pakai query nomor sesi dari bab ini untuk semua pelanggan, hitung aktivitas per sesi, lalu hitung sesi yang jumlahnya minimal 10." },
    { id: "sql-10-12", kind: "explain", prompt: "Jelaskan dengan kalimatmu sendiri beda <code>ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code> dan <code>RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code>. Kapan hasilnya berbeda, dan apa yang sebaiknya dilakukan kalau kamu memakai ROWS?",
      model: "ROWS menghitung baris secara fisik: frame berhenti tepat di baris sekarang. RANGE menghitung berdasarkan nilai ORDER BY: frame berhenti di baris terakhir yang nilai urutannya sama dengan baris sekarang, jadi semua baris setara ikut masuk. Hasilnya hanya berbeda kalau ada nilai ORDER BY yang sama, misalnya dua pesanan di tanggal yang sama: dengan RANGE keduanya mendapat total yang sama, dengan ROWS yang satu belum memasukkan yang lain. Karena urutan baris setara tidak ditentukan, ROWS bisa memberi hasil berbeda setiap kali dijalankan. Kalau memakai ROWS, tambahkan kolom unik sebagai pemecah seri di ORDER BY, misalnya order_id.",
      hint: "Pikirkan dua pesanan dengan tanggal yang sama." },
    { id: "sql-10-13", kind: "sql", level: "menengah", prompt: "Untuk 1 sampai 15 September 2025 (hanya pesanan di rentang itu), tampilkan tanggal, jumlah pesanan, dan jumlah pesanan 7 hari sebelumnya (NULL kalau tidak ada).",
      solution: "with harian as (select order_ts::date as tanggal, count(*) as pesanan from app.orders where order_ts >= '2025-09-01' and order_ts < '2025-09-16' group by order_ts::date) select tanggal, pesanan, lag(pesanan, 7) over (order by tanggal) as minggu_lalu from harian",
      why: "lag(pesanan, 7) mengambil baris ke-7 sebelumnya. Setiap tanggal di rentang ini punya pesanan, jadi itu sama dengan seminggu lalu.", hint: "lag(pesanan, 7) over (order by tanggal)" },
    { id: "sql-10-14", kind: "sql", level: "menengah", prompt: "Untuk pesanan pelanggan 1 sampai 10, tampilkan <code>customer_id</code>, <code>order_id</code>, dan <code>order_id</code> pesanan <b>kedua</b> pelanggan itu menurut <code>order_ts</code> (NULL kalau hanya punya satu).",
      solution: "select customer_id, order_id, nth_value(order_id, 2) over (partition by customer_id order by order_ts rows between unbounded preceding and unbounded following) as kedua from app.orders where customer_id <= 10",
      why: "Tanpa bingkai sampai akhir, baris pertama tiap pelanggan berisi NULL. Dengan bingkai penuh, nilai kedua muncul di semua baris.", hint: "nth_value(order_id, 2) over (… rows between unbounded preceding and unbounded following)" },
    { id: "sql-10-15", kind: "choice", prompt: "Nilai urutan 5, 5, 5, 8. Apa isi <code>count(*) over (order by x rows between 1 preceding and current row)</code> dan versi <code>groups</code>-nya di baris bernilai 8?",
      options: ["rows 2, groups 4", "rows 4, groups 2", "rows 2, groups 2", "rows 1, groups 4"], answer: 0,
      why: "rows melihat satu baris ke belakang (2 baris). groups melihat satu kelompok setara ke belakang, yaitu tiga baris 5, ditambah 8 itu sendiri: 4.", hint: "Kelompok setara dihitung satu jarak." },
    { id: "sql-10-16", kind: "sql", level: "menengah", prompt: "Untuk produk di kategori 3, tampilkan <code>product_id</code> dan rata-rata harga produk <b>lain</b> di kategori itu, dibulatkan 2 desimal.",
      solution: "select product_id, round(avg(list_price) over (partition by category_id rows between unbounded preceding and unbounded following exclude current row), 2) as rata_lain from app.products where category_id = 3",
      why: "Bingkai seluruh partisi dengan EXCLUDE CURRENT ROW membuang produk itu sendiri dari rata-ratanya.", hint: "rows between unbounded preceding and unbounded following exclude current row" },
    { id: "sql-10-17", kind: "sql", level: "wawancara", prompt: "Untuk bulan Januari sampai Juni 2025, tampilkan tanggal 1 tiap bulan (date) dan harga produk 60 yang berlaku di bulan itu (harga terakhir yang mulai berlaku pada bulan itu atau sebelumnya).",
      solution: "with bulan as (select generate_series(date '2024-01-01', date '2025-06-01', interval '1 month')::date as bulan), h as (select b.bulan, p.price from bulan as b left join app.product_price_history as p on p.product_id = 60 and date_trunc('month', p.valid_from)::date = b.bulan), k as (select bulan, price, count(price) over (order by bulan) as kel from h), isi as (select bulan, max(price) over (partition by kel) as harga from k) select bulan, harga from isi where bulan >= date '2025-01-01'",
      why: "Kalender dimulai dari 2024 supaya harga yang sudah berlaku ikut terbawa, count(price) berjalan membentuk kelompok, dan max per kelompok mengisi bulan kosong. Januari memakai harga 475.900, Februari sampai Juni 551.900.", hint: "Mulai kalender dari 2024 supaya harga lama ikut, pakai count(price) sebagai nomor kelompok, baru saring 2025." },
  ];
