// Bab 11 SQL: analisis waktu. Tidak ada perintah baru; perintah dari bab 4, 5, 6, 8, dan 9 digabung menjadi pola:
// kalender, daftar kunci × kalender, MoM, YoY, periode setara, dan kohort retensi.
import { drills } from "./soal/sql-11.js";

export default {
  id: "sql-11",
  part: "sql",
  title: "Analisis waktu",
  topik: "Kalender bulan, pertumbuhan MoM dan YoY, periode setara, kohort dan retensi",
  lead: "Direktur bertanya apakah penjualan naik atau turun, dan tim keuangan punya angka lain. Di bab ini kamu menyepakati arti angkanya, membandingkan bulan dan tahun dengan adil, dan melacak apakah pelanggan kembali belanja.",
  minutes: 90,
  goals: [
    "Menulis definisi angka dengan jelas sebelum menghitung, termasuk apakah pesanan yang dibatalkan ikut dihitung.",
    "Membuat kalender bulan dengan <code>generate_series</code>, dan memasangkannya dengan daftar kunci (CROSS JOIN) supaya bulan tanpa transaksi tetap muncul dengan 0.",
    "Menghitung pertumbuhan persen dibanding bulan lalu (MoM) dengan <code>LAG</code>, tanpa gagal saat bulan lalu bernilai 0.",
    "Menghitung pertumbuhan dibanding periode yang sama tahun lalu (YoY) dengan JOIN ke periode sebelumnya.",
    "Membandingkan periode yang setara (Jan–Okt dengan Jan–Okt, tanggal 1–15 dengan tanggal 1–15), bukan periode yang panjangnya berbeda.",
    "Membuat tabel retensi kohort: pelanggan dikelompokkan menurut bulan pesanan pertama, lalu dihitung berapa yang memesan lagi di bulan ke-1, ke-2, dan seterusnya.",
  ],
  terms: [
    { term: "kalender", def: "Di bab ini: deret semua periode (hari atau bulan) yang ingin ditampilkan, dibuat dengan <code>generate_series</code>. Kalender menjadi kerangka di kiri LEFT JOIN, supaya periode tanpa data tetap muncul." },
    { term: "daftar kunci", def: "Daftar nilai yang menjadi kelompok laporan, misalnya semua kode voucher atau semua pulau. Daftar ini dipasangkan dengan kalender memakai CROSS JOIN, supaya setiap pasangan kunci dan periode punya satu baris." },
    { term: "pertumbuhan persen", def: "Perubahan sebuah angka dibanding angka pembandingnya, dinyatakan dalam persen: (nilai sekarang − nilai pembanding) ÷ nilai pembanding × 100. Tidak bisa dihitung kalau nilai pembandingnya 0." },
    { term: "MoM", def: "Singkatan <i>month over month</i>: dibanding bulan sebelumnya. Misalnya pertumbuhan MoM Oktober 2025 adalah perubahan Oktober 2025 dibanding September 2025." },
    { term: "YoY", def: "Singkatan <i>year over year</i>: dibanding periode yang sama tahun lalu. Misalnya pertumbuhan YoY Oktober 2025 adalah perubahan Oktober 2025 dibanding Oktober 2024." },
    { term: "periode setara", def: "Dua periode yang panjang dan posisinya sama sehingga adil dibandingkan, misalnya Januari–Oktober 2025 dengan Januari–Oktober 2024, atau tanggal 1–15 Oktober dengan tanggal 1–15 September. Dalam bahasa Inggris: <i>like-for-like</i>." },
    { term: "bulan berjalan", def: "Bulan yang belum selesai pada saat laporan dibuat, sehingga datanya belum lengkap. Angkanya tidak boleh dibandingkan langsung dengan bulan penuh." },
    { term: "kohort", def: "Sekelompok pelanggan yang mengalami kejadian awal yang sama di periode yang sama. Di bab ini: pelanggan yang pesanan pertamanya (yang tercatat dan tidak dibatalkan) jatuh di bulan yang sama. Dalam bahasa Inggris: <i>cohort</i>." },
    { term: "retensi", def: "Bagian anggota kohort yang kembali beraktivitas di periode sesudahnya. Retensi bulan ke-2 adalah persen pelanggan kohort yang memesan lagi tepat di bulan kedua setelah bulan kohort. Dalam bahasa Inggris: <i>retention</i>." },
  ],
  introduces: [],
  sections: [
    {
      title: "Naik atau turun dibanding bulan lalu?",
      isi: [
        `<p>Hari ini 31 Oktober 2025. Direktur bertanya: "Penjualan di Jayapura bulan ini naik atau turun dibanding September?" Kamu menghitung, tim keuangan juga menghitung, dan angka kalian tidak sama. Sebelum mencari siapa yang salah, lihat pesanannya. Untuk pelanggan yang tinggal di Jayapura, September dan Oktober hanya berisi delapan pesanan.</p>`,
        { tabel: "select o.order_id, to_char(o.order_ts, 'DD-MM') as tanggal, c.full_name, o.status, sum(i.qty * i.unit_price - i.discount)::bigint as nilai from app.orders as o join app.order_items as i on i.order_id = o.order_id join app.customers as c on c.customer_id = o.customer_id join app.cities as ci on ci.city_id = c.city_id where ci.city_name = 'Jayapura' and o.order_ts >= '2025-09-01' and o.order_ts < '2025-11-01' group by o.order_id, o.order_ts, c.full_name, o.status order by o.order_id",
          judul: "Semua pesanan pelanggan Jayapura, September dan Oktober 2025", kolom: ["Nomor", "Tanggal", "Pelanggan", "Status", "Nilai barang"], sorot: [1] },
        `<p>September gampang: satu pesanan, 1.240.300. Oktober yang jadi soal, karena statusnya bermacam-macam. Satu pesanan <code>cancelled</code> (batal), dua <code>shipped</code> (sedang dikirim), satu <code>processing</code> (sedang diproses), dan tiga <code>completed</code> (selesai). Klik tiga cara menghitungnya.</p>`,
        { judul: "Pesanan mana yang dihitung sebagai penjualan?", banding: [
          { nama: "Semua status", sql: "select date_trunc('month', o.order_ts)::date as bulan,\n       sum(i.qty * i.unit_price - i.discount) as penjualan\nfrom app.orders as o\njoin app.order_items as i on i.order_id = o.order_id\njoin app.customers as c on c.customer_id = o.customer_id\njoin app.cities as ci on ci.city_id = c.city_id\nwhere ci.city_name = 'Jayapura'\n  and o.order_ts >= '2025-09-01' and o.order_ts < '2025-11-01'\ngroup by 1\norder by 1;",
            t: "<p>Oktober 3.689.500. Dibanding September, naik 197,5%. Pesanan batal senilai 508.500 ikut dihitung.</p>" },
          { nama: "Tanpa yang batal", sql: "select date_trunc('month', o.order_ts)::date as bulan,\n       sum(i.qty * i.unit_price - i.discount) as penjualan\nfrom app.orders as o\njoin app.order_items as i on i.order_id = o.order_id\njoin app.customers as c on c.customer_id = o.customer_id\njoin app.cities as ci on ci.city_id = c.city_id\nwhere ci.city_name = 'Jayapura'\n  and o.order_ts >= '2025-09-01' and o.order_ts < '2025-11-01'\n  and o.status <> 'cancelled'\ngroup by 1\norder by 1;",
            t: "<p>Oktober 3.181.000. Naik 156,5%.</p>" },
          { nama: "Hanya yang selesai", sql: "select date_trunc('month', o.order_ts)::date as bulan,\n       sum(i.qty * i.unit_price - i.discount) as penjualan\nfrom app.orders as o\njoin app.order_items as i on i.order_id = o.order_id\njoin app.customers as c on c.customer_id = o.customer_id\njoin app.cities as ci on ci.city_id = c.city_id\nwhere ci.city_name = 'Jayapura'\n  and o.order_ts >= '2025-09-01' and o.order_ts < '2025-11-01'\n  and o.status = 'completed'\ngroup by 1\norder by 1;",
            t: "<p>Oktober 2.278.900. Naik 83,7%. Pesanan yang masih di jalan atau diproses belum dihitung.</p>" },
        ] },
        `<p>Ketiga query itu benar sebagai SQL. Bedanya ada di arti kata "penjualan". Jadi sepakati dulu, lalu tulis. Di bab ini <b>penjualan bersih</b> berarti:</p>
<ul><li>jumlah <code>qty * unit_price - discount</code> (banyaknya barang kali harga, dikurangi potongan) dari <code>app.order_items</code>,</li>
<li>tanpa pesanan berstatus <code>cancelled</code>,</li>
<li>dikelompokkan menurut bulan pesanan dibuat (<code>order_ts</code>),</li>
<li>tanpa ongkos kirim. Barang yang dikembalikan (status <code>returned</code>) tidak dikurangi.</li></ul>
<p>Tidak ada definisi yang selalu benar. Yang merepotkan adalah definisi yang tidak ditulis: dua laporan memberi angka berbeda dan tidak ada yang tahu sebabnya. Setiap soal di bab ini menyebut definisinya.</p>`,
      ],
      cek: {
        q: "Tim keuangan melaporkan Oktober Jayapura 2.278.900, kamu 3.181.000. Apa langkah pertama yang paling berguna?",
        opsi: [
          { t: "Bandingkan definisi: status apa yang ikut dan tanggal mana yang dipakai", benar: true, kenapa: "Selisihnya 902.100, persis nilai pesanan yang masih dikirim atau diproses. Itu beda definisi, bukan salah hitung." },
          { t: "Pakai angka yang lebih besar, karena datanya lebih banyak", kenapa: "Lebih banyak baris belum berarti lebih benar. Angka dipilih karena definisinya, bukan karena ukurannya." },
          { t: "Ambil rata-rata kedua angka supaya adil", kenapa: "Rata-ratanya tidak menjawab definisi mana pun, sehingga tidak bisa dicocokkan dengan pesanan mana pun." },
        ],
      },
      latihan: ["sql-11-13"],
    },
    {
      title: "Berapa persen naiknya?",
      isi: [
        `<p>Direktur tidak mau selisih rupiah saja. Ia mau persen. Selisihnya 3.181.000 dikurangi 1.240.300, yaitu 1.940.700. Dibagi angka September, hasilnya sekitar 1,565 kali, atau naik 156,5%.</p>`,
        "<pre>pertumbuhan persen = (nilai sekarang − nilai pembanding) ÷ nilai pembanding × 100</pre>",
        `<p>Perubahan dalam persen seperti ini disebut <b>pertumbuhan persen</b>. Angka positif berarti naik, negatif berarti turun. Kalau pembandingnya bulan sebelumnya, orang data menyebutnya <b>MoM</b> (<i>month over month</i>, dibanding bulan lalu).</p>
<p>Untuk banyak bulan sekaligus, ringkas dulu menjadi satu baris per bulan di CTE, baru ambil nilai baris sebelumnya dengan <code>lag(kolom) over (order by bulan)</code> dari <a href="#sql-09">bab 11</a>. <code>lag</code> tidak boleh langsung dipakai di baris pesanan, karena baris sebelumnya adalah pesanan lain, bukan bulan lain.</p>`,
        { sql: "with penjualan as (\n  select date_trunc('month', o.order_ts)::date as bulan,\n         sum(i.qty * i.unit_price - i.discount) as nilai\n  from app.orders as o\n  join app.order_items as i on i.order_id = o.order_id\n  join app.customers as c on c.customer_id = o.customer_id\n  join app.cities as ci on ci.city_id = c.city_id\n  where ci.city_name = 'Jayapura'\n    and o.status <> 'cancelled'\n    and o.order_ts >= '2025-06-01' and o.order_ts < '2025-11-01'\n  group by 1\n),\nbanding as (\n  select bulan, nilai, lag(nilai) over (order by bulan) as bulan_lalu\n  from penjualan\n)\nselect bulan, nilai, bulan_lalu,\n       nilai - bulan_lalu as selisih,\n       round(100.0 * (nilai - bulan_lalu) / bulan_lalu, 1) as pertumbuhan_persen\nfrom banding\norder by bulan;",
          note: "Baca baris Oktober: 3.181.000 dibanding 1.240.300, naik 156,5%. Angkanya meloncat-loncat karena pesanannya sedikit, jadi tampilkan juga rupiahnya di samping persen. Baris Juni kosong: WHERE hanya mengambil Juni sampai Oktober, sehingga Mei tidak ada saat <code>lag</code> dihitung." },
        `<p>Kalau bulan pertama juga butuh pembanding, ambil satu bulan lebih awal, hitung <code>lag</code>, lalu buang baris tambahan itu di query luar.</p>
<h3>Bulatkan di langkah terakhir</h3>
<p>Ada dua cara menulis persen yang tampak sama.</p>`,
        { judul: "Kapan round dipanggil?", banding: [
          { nama: "Dibulatkan di akhir", sql: "select round(100.0 * (3181000 - 1240300) / 1240300, 1) as persen;",
            t: "<p>Kalikan 100.0 dulu, bagi, baru bulatkan. Hasilnya 156,5.</p>" },
          { nama: "Dibulatkan terlalu awal", sql: "select round((3181000 - 1240300) / 1240300.0, 2) * 100 as persen;",
            t: "<p>Hasil bagi 1,5647 dipotong jadi 1,56 dulu, lalu dikali 100. Keluar 156,00 dan setengah persen hilang. Saat kamu menekan Cek, angka dicocokkan sampai 2 desimal, jadi jawaban seperti ini dinilai salah.</p>" },
        ] },
        `<aside class="jebak"><p><code>count(*)</code> menghasilkan bilangan bulat. Kalau yang dibandingkan jumlah pesanan, pembagian dua bilangan bulat membuang angka di belakang koma (<a href="#sql-03">bab 3</a>). Kalikan dengan <code>100.0</code>, bukan <code>100</code>, sebelum membagi.</p></aside>`,
      ],
      cek: {
        q: "Rekanmu memakai <code>lag</code> langsung pada query yang satu barisnya satu pesanan, diurutkan menurut tanggal. Apa isi kolomnya?",
        opsi: [
          { t: "Total penjualan bulan sebelumnya", kenapa: "<code>lag</code> tidak tahu soal bulan. Ia hanya mengambil satu baris di atasnya." },
          { t: "Nilai pesanan sebelumnya, bukan bulan sebelumnya", benar: true, kenapa: "Ringkas dulu menjadi satu baris per bulan, baru baris sebelumnya bisa berarti bulan sebelumnya." },
          { t: "Error, karena lag hanya boleh dipakai pada hasil GROUP BY", kenapa: "PostgreSQL mau menjalankannya tanpa keluhan. Itu sebabnya kesalahan ini mudah lolos." },
        ],
      },
      latihan: ["sql-11-04", "sql-11-10"],
    },
    {
      title: "Februari ke mana?",
      isi: [
        `<p>Empat bulan terakhir aman. Lalu direktur minta Jayapura sejak awal tahun, jadi kamu memundurkan tanggal ke Januari dan mencoba empat bulan pertama dulu.</p>`,
        { sql: "with penjualan as (\n  select date_trunc('month', o.order_ts)::date as bulan,\n         sum(i.qty * i.unit_price - i.discount) as nilai\n  from app.orders as o\n  join app.order_items as i on i.order_id = o.order_id\n  join app.customers as c on c.customer_id = o.customer_id\n  join app.cities as ci on ci.city_id = c.city_id\n  where ci.city_name = 'Jayapura'\n    and o.status <> 'cancelled'\n    and o.order_ts >= '2025-01-01' and o.order_ts < '2025-05-01'\n  group by 1\n),\nbanding as (\n  select bulan, nilai, lag(nilai) over (order by bulan) as bulan_lalu\n  from penjualan\n)\nselect bulan, nilai, bulan_lalu,\n       round(100.0 * (nilai - bulan_lalu) / bulan_lalu, 1) as pertumbuhan_persen\nfrom banding\norder by bulan;",
          tebak: "Januari sampai April itu empat bulan. Berapa baris yang keluar?",
          note: "Tiga. Tidak ada satu pun pesanan di Februari, jadi GROUP BY tidak membuat baris untuk Februari. Akibatnya <code>lag</code> membandingkan Maret dengan Januari, dan tertulis turun 58,5% seolah itu perbandingan dengan bulan lalu. Tidak ada error." },
        `<p><code>lag</code> mengambil <b>baris</b> sebelumnya, bukan <b>bulan</b> sebelumnya. Jadi semua bulan harus punya baris dulu. Di <a href="#sql-08">bab 10</a> kamu membuat deret tanggal dengan <code>generate_series</code>. Deret semua periode yang ingin ditampilkan itu disebut <b>kalender</b>. Taruh di kiri <code>LEFT JOIN</code>, lalu ubah NULL menjadi 0 dengan <code>coalesce</code>.</p>`,
        { sql: "with kalender as (\n  select b::date as bulan\n  from generate_series(date '2025-01-01', date '2025-04-01', interval '1 month') as b\n),\npenjualan as (\n  select date_trunc('month', o.order_ts)::date as bulan,\n         sum(i.qty * i.unit_price - i.discount) as nilai\n  from app.orders as o\n  join app.order_items as i on i.order_id = o.order_id\n  join app.customers as c on c.customer_id = o.customer_id\n  join app.cities as ci on ci.city_id = c.city_id\n  where ci.city_name = 'Jayapura'\n    and o.status <> 'cancelled'\n    and o.order_ts >= '2025-01-01' and o.order_ts < '2025-05-01'\n  group by 1\n),\nbanding as (\n  select k.bulan, coalesce(p.nilai, 0) as nilai,\n         lag(coalesce(p.nilai, 0)) over (order by k.bulan) as bulan_lalu\n  from kalender as k\n  left join penjualan as p on p.bulan = k.bulan\n)\nselect bulan, nilai, bulan_lalu,\n       round(100.0 * (nilai - bulan_lalu) / bulan_lalu, 1) as pertumbuhan_persen\nfrom banding\norder by bulan;", galat: "22012" },
        `<p>Februari sekarang punya baris bernilai 0. Tetapi persen Maret harus dibagi dengan angka Februari, yaitu 0, dan PostgreSQL menghentikan seluruh query dengan pesan <code>division by zero</code>. <code>nullif(bulan_lalu, 0)</code> dari <a href="#sql-03">bab 3</a> mengubah pembagi 0 menjadi NULL, sehingga hasil baginya NULL juga. Beri keterangan supaya pembaca tidak mengira datanya hilang.</p>`,
        { sql: "with kalender as (\n  select b::date as bulan\n  from generate_series(date '2025-01-01', date '2025-04-01', interval '1 month') as b\n),\npenjualan as (\n  select date_trunc('month', o.order_ts)::date as bulan,\n         sum(i.qty * i.unit_price - i.discount) as nilai\n  from app.orders as o\n  join app.order_items as i on i.order_id = o.order_id\n  join app.customers as c on c.customer_id = o.customer_id\n  join app.cities as ci on ci.city_id = c.city_id\n  where ci.city_name = 'Jayapura'\n    and o.status <> 'cancelled'\n    and o.order_ts >= '2025-01-01' and o.order_ts < '2025-05-01'\n  group by 1\n),\nbanding as (\n  select k.bulan, coalesce(p.nilai, 0) as nilai,\n         lag(coalesce(p.nilai, 0)) over (order by k.bulan) as bulan_lalu\n  from kalender as k\n  left join penjualan as p on p.bulan = k.bulan\n)\nselect bulan, nilai, bulan_lalu,\n       round(100.0 * (nilai - bulan_lalu) / nullif(bulan_lalu, 0), 1) as pertumbuhan_persen,\n       case\n         when bulan_lalu is null then 'tidak ada bulan lalu di data'\n         when bulan_lalu = 0 then 'bulan lalu 0, persen tidak bisa dihitung'\n         else ''\n       end as keterangan\nfrom banding\norder by bulan;",
          note: "Februari turun 100,0% dari Januari, dan angka itu sah. Persen Maret kosong: artinya tidak bisa dihitung, bukan 0% dan bukan naik tak terhingga. April naik 49,3% dari Maret." },
      ],
      cek: {
        q: "Di laporanmu, bulan lalu 0 dan bulan ini 1.698.100. Apa yang kamu tulis di kolom persen?",
        opsi: [
          { t: "100%, karena semuanya penjualan baru", kenapa: "100% berarti dua kali lipat dari pembanding. Dua kali lipat dari 0 tetap 0, jadi angka itu tidak menggambarkan apa pun." },
          { t: "0%, supaya kolomnya tidak bolong", kenapa: "0% berarti tidak berubah, padahal penjualannya berubah dari nol menjadi 1,7 juta." },
          { t: "Kosong, disertai keterangan bahwa bulan lalu 0", benar: true, kenapa: "Pembagian dengan 0 tidak punya hasil. Keterangan membuat pembaca tahu bahwa kosongnya disengaja." },
        ],
      },
      latihan: ["sql-11-03", "sql-11-01"],
    },
    {
      title: "Kalau dipecah per channel?",
      isi: [
        `<p>Tim pemasaran menyusul: berapa pesanan Jayapura per bulan untuk setiap channel, Januari sampai April? Kamu mengelompokkan menurut dua kolom.</p>`,
        { sql: "select date_trunc('month', o.order_ts)::date as bulan, o.channel, count(*) as pesanan\nfrom app.orders as o\njoin app.customers as c on c.customer_id = o.customer_id\njoin app.cities as ci on ci.city_id = c.city_id\nwhere ci.city_name = 'Jayapura' and o.status <> 'cancelled'\n  and o.order_ts >= '2025-01-01' and o.order_ts < '2025-05-01'\ngroup by 1, 2\norder by 1, 2;",
          note: "Delapan baris. Padahal 3 channel kali 4 bulan adalah 12. Yang hilang: Februari untuk ketiga channel, dan ios di bulan Maret." },
        `<p>Kalender saja tidak cukup. Kalau kalender di-LEFT JOIN ke hasil di atas, Februari muncul sebagai satu baris tanpa nama channel, dan ios di Maret tetap hilang. Kamu butuh <b>daftar kunci</b>, yaitu daftar kelompok yang harus selalu tampil. Di sini isinya ketiga channel.</p>
<ol><li>Buat daftar kunci: setiap channel sekali. Ambil dari seluruh <code>app.orders</code>, supaya channel yang tidak dipakai sama sekali di Jayapura tetap muncul.</li>
<li><code>CROSS JOIN</code> dengan kalender. Hasilnya semua pasangan bulan dan channel: 4 × 3 = 12 baris. Inilah kerangkanya.</li>
<li><code>LEFT JOIN</code> kerangka ke ringkasan dengan <b>dua</b> syarat, bulan dan channel, lalu <code>coalesce</code>. Bulan saja tidak cukup, karena satu bulan punya beberapa baris ringkasan, satu untuk setiap channel.</li></ol>`,
        { sql: "with kalender as (\n  select b::date as bulan\n  from generate_series(date '2025-01-01', date '2025-04-01', interval '1 month') as b\n),\ndaftar_channel as (\n  select distinct channel\n  from app.orders\n),\npesanan as (\n  select date_trunc('month', o.order_ts)::date as bulan, o.channel, count(*) as jumlah\n  from app.orders as o\n  join app.customers as c on c.customer_id = o.customer_id\n  join app.cities as ci on ci.city_id = c.city_id\n  where ci.city_name = 'Jayapura' and o.status <> 'cancelled'\n    and o.order_ts >= '2025-01-01' and o.order_ts < '2025-05-01'\n  group by 1, 2\n)\nselect k.bulan, d.channel, coalesce(p.jumlah, 0) as jumlah_pesanan\nfrom kalender as k\ncross join daftar_channel as d\nleft join pesanan as p on p.bulan = k.bulan and p.channel = d.channel\norder by k.bulan, d.channel;",
          tebak: "Berapa baris bernilai 0 yang akan muncul?",
          note: "Dua belas baris, empat di antaranya 0: tiga di Februari dan ios di Maret. Angka 0 itu informasi: tim pemasaran bisa melihat bahwa bulan itu memang sepi." },
      ],
      cek: {
        q: "Kamu menyambung kerangka ke ringkasan hanya dengan <code>on p.bulan = k.bulan</code>, tanpa syarat channel. Apa akibatnya?",
        opsi: [
          { t: "Setiap baris kerangka menempel ke angka semua channel di bulan itu", benar: true, kenapa: "Baris android Januari ikut mendapat angka ios dan web, sehingga barisnya berlipat dan angkanya salah tempat." },
          { t: "Hasilnya sama, karena channel sudah ada di kerangka", kenapa: "Channel ada di kedua sisi, tetapi database hanya memasangkan menurut syarat yang kamu tulis." },
          { t: "Bulan yang kosong hilang lagi dari hasil", kenapa: "LEFT JOIN tetap menyimpan semua baris kerangka. Masalahnya justru baris yang bertambah." },
        ],
      },
      latihan: ["sql-11-07"],
    },
    {
      title: "Oktober tahun lalu bagaimana?",
      isi: [
        `<p>Naik 156,5% dari September terdengar hebat. Direktur curiga: September memang cuma satu pesanan. Ia minta Oktober ini dibanding Oktober tahun lalu.</p>
<p>Perbandingan dengan periode yang sama tahun lalu disebut <b>YoY</b> (<i>year over year</i>, dibanding bulan yang sama tahun lalu). Ini mengurangi pengaruh musim, misalnya bulan yang memang selalu ramai. Caranya: ringkas per bulan, lalu JOIN ringkasan itu dengan dirinya sendiri. Syaratnya <code>lalu.bulan = ini.bulan - interval '1 year'</code>, artinya bulan pembanding persis setahun sebelum bulan ini. Dua cara di bawah sama-sama mencoba mengambil angka tahun lalu.</p>`,
        { judul: "Mencari angka setahun sebelumnya", banding: [
          { nama: "JOIN ke bulan setahun lalu", sql: "with penjualan as (\n  select date_trunc('month', o.order_ts)::date as bulan,\n         sum(i.qty * i.unit_price - i.discount) as nilai\n  from app.orders as o\n  join app.order_items as i on i.order_id = o.order_id\n  join app.customers as c on c.customer_id = o.customer_id\n  join app.cities as ci on ci.city_id = c.city_id\n  where ci.city_name = 'Jayapura'\n    and o.status <> 'cancelled'\n  group by 1\n)\nselect ini.bulan, ini.nilai, lalu.bulan as bulan_pembanding, lalu.nilai as tahun_lalu,\n       round(100.0 * (ini.nilai - lalu.nilai) / nullif(lalu.nilai, 0), 1) as pertumbuhan_persen\nfrom penjualan as ini\nleft join penjualan as lalu on lalu.bulan = ini.bulan - interval '1 year'\nwhere ini.bulan >= '2025-06-01'\norder by ini.bulan;",
            t: "<p>Oktober 2025 dibanding Oktober 2024: 3.181.000 lawan 4.205.200, <b>turun</b> 24,4%. LEFT JOIN menjaga bulan yang tidak punya pembanding tetap tampil dengan NULL.</p>" },
          { nama: "lag 12 baris", sql: "with penjualan as (\n  select date_trunc('month', o.order_ts)::date as bulan,\n         sum(i.qty * i.unit_price - i.discount) as nilai\n  from app.orders as o\n  join app.order_items as i on i.order_id = o.order_id\n  join app.customers as c on c.customer_id = o.customer_id\n  join app.cities as ci on ci.city_id = c.city_id\n  where ci.city_name = 'Jayapura'\n    and o.status <> 'cancelled'\n  group by 1\n),\nbanding as (\n  select bulan, nilai,\n         lag(bulan, 12) over (order by bulan) as bulan_pembanding,\n         lag(nilai, 12) over (order by bulan) as tahun_lalu\n  from penjualan\n)\nselect bulan, nilai, bulan_pembanding, tahun_lalu,\n       round(100.0 * (nilai - tahun_lalu) / nullif(tahun_lalu, 0), 1) as pertumbuhan_persen\nfrom banding\nwhere bulan >= '2025-06-01'\norder by bulan;",
            t: "<p>Kolom <code>bulan_pembanding</code> membongkar masalahnya: Oktober 2025 dibandingkan dengan September 2024, sehingga tertulis naik 184,8%. Februari 2025 tidak punya baris, jadi 12 baris ke belakang adalah 13 bulan.</p>" },
        ] },
        `<p>Angka kedua di <code>lag(nilai, 12)</code> menurut dokumentasi PostgreSQL adalah jumlah <i>baris</i> ke belakang. Dua belas baris sama dengan dua belas bulan hanya kalau tidak ada bulan yang hilang. Kalau tetap mau memakai <code>lag</code>, pasang kalender dulu. Satu catatan kecil: <code>date</code> dikurangi <code>interval</code> menghasilkan <code>timestamp</code> (tanggal beserta jam), dan PostgreSQL tetap bisa membandingkannya dengan kolom <code>date</code>.</p>
<p>Jadi Jayapura naik dari bulan lalu tetapi turun dari tahun lalu. Dua-duanya benar. Sebutkan pembandingnya setiap kali menulis "naik" atau "turun".</p>`,
      ],
      cek: {
        q: "Laporan menulis \"penjualan Oktober 2025 turun 24,4%\". Direktur bertanya turun dari apa. Kalau angkanya YoY, dari apa?",
        opsi: [
          { t: "Dari September 2025", kenapa: "Itu perbandingan dengan bulan lalu, dan hasilnya justru naik 156,5%." },
          { t: "Dari Oktober 2024", benar: true, kenapa: "YoY membandingkan bulan yang sama di tahun sebelumnya." },
          { t: "Dari rata-rata sepanjang 2024", kenapa: "YoY membandingkan satu periode dengan periode yang sama, bukan dengan rata-rata setahun." },
        ],
      },
      latihan: ["sql-11-05"],
    },
    {
      title: "Setahun penuh lawan sepuluh bulan",
      isi: [
        `<p>Direktur penjualan ikut bertanya lewat chat.</p>
<blockquote class="tiket" lang="en"><b>Sales director, chat</b><p>How are Jayapura sales doing this year compared with last year? Like for like, please, and leave out cancelled orders.</p></blockquote>
<p><i>Like for like</i> berarti dua periode yang panjang dan posisinya sama, supaya adil. <i>Leave out cancelled orders</i> berarti pesanan batal tidak dihitung. Data berhenti 31 Oktober 2025, jadi 2025 baru berisi sepuluh bulan. Lihat apa yang terjadi kalau diadu dengan 2024 yang dua belas bulan.</p>`,
        { judul: "Jayapura, lalu seluruh toko", banding: [
          { nama: "Jayapura", sql: "with nilai as (\n  select o.order_ts, i.qty * i.unit_price - i.discount as nilai\n  from app.orders as o\n  join app.order_items as i on i.order_id = o.order_id\n  join app.customers as c on c.customer_id = o.customer_id\n  join app.cities as ci on ci.city_id = c.city_id\n  where ci.city_name = 'Jayapura'\n    and o.status <> 'cancelled'\n),\nringkas as (\n  select sum(nilai) filter (where order_ts >= '2024-01-01' and order_ts < '2025-01-01') as setahun_2024,\n         sum(nilai) filter (where order_ts >= '2024-01-01' and order_ts < '2024-11-01') as jan_okt_2024,\n         sum(nilai) filter (where order_ts >= '2025-01-01' and order_ts < '2025-11-01') as jan_okt_2025\n  from nilai\n)\nselect setahun_2024, jan_okt_2024, jan_okt_2025,\n       round(100.0 * (jan_okt_2025 - setahun_2024) / setahun_2024, 1) as persen_tidak_setara,\n       round(100.0 * (jan_okt_2025 - jan_okt_2024) / jan_okt_2024, 1) as persen_setara\nfrom ringkas;",
            t: "<p>Diadu dengan setahun penuh, turun 53,1%. Diadu dengan Januari sampai Oktober 2024, turun 45,3%. Masih turun, tetapi 7,8 poin lebih ringan. Poin di sini selisih antara dua angka persen.</p>" },
          { nama: "Seluruh toko", sql: "with nilai as (\n  select o.order_ts, i.qty * i.unit_price - i.discount as nilai\n  from app.orders as o\n  join app.order_items as i on i.order_id = o.order_id\n  where o.status <> 'cancelled'\n),\nringkas as (\n  select sum(nilai) filter (where order_ts >= '2024-01-01' and order_ts < '2025-01-01') as setahun_2024,\n         sum(nilai) filter (where order_ts >= '2024-01-01' and order_ts < '2024-11-01') as jan_okt_2024,\n         sum(nilai) filter (where order_ts >= '2025-01-01' and order_ts < '2025-11-01') as jan_okt_2025\n  from nilai\n)\nselect setahun_2024, jan_okt_2024, jan_okt_2025,\n       round(100.0 * (jan_okt_2025 - setahun_2024) / setahun_2024, 1) as persen_tidak_setara,\n       round(100.0 * (jan_okt_2025 - jan_okt_2024) / jan_okt_2024, 1) as persen_setara\nfrom ringkas;",
            t: "<p>Di seluruh TokoKita arah kesimpulannya malah terbalik: cara tidak setara bilang turun 13,1%, cara setara bilang naik 8,4%.</p>" },
        ] },
        `<p>Dua periode yang adil seperti ini disebut <b>periode setara</b>. Hal yang sama berlaku untuk <b>bulan berjalan</b>, yaitu bulan yang belum selesai. Andaikan hari ini 15 Oktober 2025 dan kamu mau membandingkan seluruh toko dengan September.</p>`,
        { sql: "with nilai as (\n  select o.order_ts, i.qty * i.unit_price - i.discount as nilai\n  from app.orders as o\n  join app.order_items as i on i.order_id = o.order_id\n  where o.status <> 'cancelled'\n    and o.order_ts >= '2025-09-01' and o.order_ts < '2025-11-01'\n),\nringkas as (\n  select sum(nilai) filter (where order_ts >= '2025-10-01' and order_ts < '2025-10-16') as okt_1_15,\n         sum(nilai) filter (where order_ts >= '2025-09-01' and order_ts < '2025-10-01') as sep_penuh,\n         sum(nilai) filter (where order_ts >= '2025-09-01' and order_ts < '2025-09-16') as sep_1_15\n  from nilai\n)\nselect okt_1_15, sep_penuh, sep_1_15,\n       round(100.0 * (okt_1_15 - sep_penuh) / sep_penuh, 1) as persen_tidak_setara,\n       round(100.0 * (okt_1_15 - sep_1_15) / sep_1_15, 1) as persen_setara\nfrom ringkas;",
          note: "Dibanding September penuh, turun 44,9%. Dibanding 1–15 September, turun hanya 1,3%. Batas atas <code>'2025-10-16'</code> membuat seluruh tanggal 15 ikut, sampai pukul 23:59:59." },
        `<aside class="jebak"><p><b>Bulan terakhir bisa belum lengkap.</b> Setiap tanggal Oktober punya pesanan di <code>app.orders</code>, yang terakhir 31 Oktober pukul 22:57. Tetapi <code>raw.orders_batch2</code>, kiriman data tambahan yang diterima awal November, berisi 40 pesanan bertanggal 25–29 Oktober yang belum ada di <code>app.orders</code>. Angka Oktober masih bisa bertambah, jadi tulis tanggal pengambilan data di laporan.</p></aside>`,
      ],
      cek: {
        q: "Hari ini 10 November 2025. Kamu diminta membandingkan penjualan November dengan Oktober. Mana yang setara?",
        opsi: [
          { t: "1–10 November lawan seluruh Oktober", kenapa: "Sepuluh hari diadu dengan 31 hari. November pasti terlihat jauh turun." },
          { t: "1–10 November lawan 1–10 Oktober", benar: true, kenapa: "Panjang dan posisinya sama. Tetap periksa apakah data tanggal 10 sudah lengkap." },
          { t: "1–10 November lawan 22–31 Oktober", kenapa: "Panjangnya sama, tetapi posisinya beda: awal bulan diadu dengan akhir bulan, padahal pola belanjanya bisa berlainan." },
        ],
      },
      latihan: ["sql-11-06", "sql-11-11", "sql-11-02"],
    },
    {
      title: "Apakah mereka kembali?",
      isi: [
        `<p>Penjualan Jayapura turun dari tahun lalu, dan direktur bertanya: pelanggan lama masih belanja atau tidak? Ikuti dua orang saja dulu. Dewi Santoso dan Putri Kurniawan, keduanya di Jayapura, pertama kali memesan pada Februari 2024.</p>`,
        { tabel: "select c.full_name, case when bool_or(o.order_ts >= date '2024-02-01' + interval '0 month' and o.order_ts < date '2024-02-01' + interval '1 month') then 'pesan' else 'tidak' end, case when bool_or(o.order_ts >= date '2024-02-01' + interval '1 month' and o.order_ts < date '2024-02-01' + interval '2 month') then 'pesan' else 'tidak' end, case when bool_or(o.order_ts >= date '2024-02-01' + interval '2 month' and o.order_ts < date '2024-02-01' + interval '3 month') then 'pesan' else 'tidak' end, case when bool_or(o.order_ts >= date '2024-02-01' + interval '3 month' and o.order_ts < date '2024-02-01' + interval '4 month') then 'pesan' else 'tidak' end, case when bool_or(o.order_ts >= date '2024-02-01' + interval '4 month' and o.order_ts < date '2024-02-01' + interval '5 month') then 'pesan' else 'tidak' end, case when bool_or(o.order_ts >= date '2024-02-01' + interval '5 month' and o.order_ts < date '2024-02-01' + interval '6 month') then 'pesan' else 'tidak' end from app.orders as o join app.customers as c on c.customer_id = o.customer_id where o.customer_id in (545, 973) and o.status <> 'cancelled' group by c.customer_id, c.full_name order by c.customer_id",
          judul: "Enam bulan pertama, mulai Februari 2024", kolom: ["Pelanggan", "Ke-0 (Feb)", "Ke-1 (Mar)", "Ke-2 (Apr)", "Ke-3 (Mei)", "Ke-4 (Jun)", "Ke-5 (Jul)"] },
        `<p>Sekelompok pelanggan yang kejadian pertamanya jatuh di periode yang sama disebut <b>kohort</b> (<i>cohort</i>). Dewi dan Putri adalah kohort Februari 2024. Bulan pertama itu bulan ke-0, bulan berikutnya bulan ke-1, dan seterusnya.</p>
<p><b>Retensi</b> (<i>retention</i>) adalah bagian kohort yang memesan lagi di bulan tertentu. Ambil kolom ke-2: dari dua orang, hanya Dewi yang memesan di April, jadi retensi bulan ke-2 adalah 50%. Itulah arti satu sel di tabel retensi: satu kohort, satu jarak bulan. Ke-1 bernilai 100%, ke-3 bernilai 0%, ke-4 naik lagi jadi 50%. Angkanya tidak harus turun terus, karena setiap bulan dihitung sendiri.</p>
<p>Query-nya bekerja dalam empat langkah:</p>
<ol><li><code>bulan_aktif</code>: satu baris per pelanggan per bulan ia memesan.</li>
<li><code>kohort</code>: bulan aktif paling awal setiap pelanggan, dengan <code>min</code>.</li>
<li><code>jarak</code>: sambungkan keduanya, lalu hitung selisih tahun × 12 ditambah selisih bulan. Februari ke April berjarak 2.</li>
<li>Query utama: hitung pelanggan per jarak.</li></ol>`,
        { sql: "with bulan_aktif as (\n  select distinct o.customer_id, date_trunc('month', o.order_ts)::date as bulan\n  from app.orders as o\n  join app.customers as c on c.customer_id = o.customer_id\n  join app.cities as ci on ci.city_id = c.city_id\n  where ci.city_name = 'Jayapura' and o.status <> 'cancelled'\n),\nkohort as (\n  select customer_id, min(bulan) as bulan_kohort\n  from bulan_aktif\n  group by customer_id\n),\njarak as (\n  select k.bulan_kohort, a.customer_id,\n         (extract(year from a.bulan) - extract(year from k.bulan_kohort)) * 12\n           + extract(month from a.bulan) - extract(month from k.bulan_kohort) as bulan_ke\n  from bulan_aktif as a\n  join kohort as k on k.customer_id = a.customer_id\n)\nselect bulan_ke, count(*) as pelanggan\nfrom jarak\nwhere bulan_kohort = '2024-02-01' and bulan_ke <= 5\ngroup by bulan_ke\norder by bulan_ke;",
          note: "Bulan ke-0 berisi 2 pelanggan, itulah ukuran kohort. Baris ke-3 tidak ada sama sekali, sama seperti Februari yang hilang tadi: tidak ada yang bisa dihitung. Persen di sel didapat dengan membagi setiap angka dengan 2." },
      ],
      cek: {
        q: "Sebuah sel bertuliskan 50% di baris kohort Februari 2024, kolom bulan ke-4. Apa artinya?",
        opsi: [
          { t: "Separuh kohort itu memesan di keempat bulan sesudah Februari", kenapa: "Sel ini hanya melihat satu bulan, yaitu Juni. Bulan-bulan di antaranya tidak ikut." },
          { t: "Separuh pelanggan yang memesan di Juni berasal dari kohort ini", kenapa: "Pembaginya ukuran kohort, bukan jumlah pelanggan yang aktif di Juni." },
          { t: "Separuh kohort itu memesan di bulan Juni 2024", benar: true, kenapa: "Pembaginya anggota kohort, dan yang dihitung hanya yang aktif tepat di bulan ke-4." },
        ],
      },
      latihan: ["sql-11-14"],
    },
    {
      title: "Bulan yang belum terjadi, ditulis apa?",
      isi: [
        `<p>Sekarang pakai cara yang sama untuk seluruh toko: satu baris per kohort, satu kolom per bulan ke-n, dalam persen. Kolomnya dibuat dengan <code>count(*) filter (where bulan_ke = n)</code> dari <a href="#sql-05">bab 5</a>. Langkah <code>bulan_aktif</code> meringkas 11.260 pesanan yang tidak dibatalkan menjadi 8.473 baris. Ringkas dulu, baru JOIN, supaya query-nya cepat. (Halaman ini menghentikan query yang berjalan lebih dari 15 detik.)</p>
<p>Ada satu masalah. Bulan ke-3 kohort Agustus 2025 adalah November 2025, yang belum ada di data. Kalau dibiarkan, FILTER menghitung 0, seolah semua pelanggan pergi. <code>case</code> di bawah mengisi NULL kalau <code>bulan_kohort + interval 'n months'</code> melewati Oktober 2025.</p>`,
        { sql: "with bulan_aktif as (\n  select distinct customer_id, date_trunc('month', order_ts)::date as bulan\n  from app.orders\n  where status <> 'cancelled'\n),\nkohort as (\n  select customer_id, min(bulan) as bulan_kohort\n  from bulan_aktif\n  group by customer_id\n),\njarak as (\n  select k.bulan_kohort,\n         (extract(year from a.bulan) - extract(year from k.bulan_kohort)) * 12\n           + extract(month from a.bulan) - extract(month from k.bulan_kohort) as bulan_ke\n  from bulan_aktif as a\n  join kohort as k on k.customer_id = a.customer_id\n)\nselect bulan_kohort,\n       count(*) filter (where bulan_ke = 0) as ukuran_kohort,\n       case when bulan_kohort + interval '1 month' <= date '2025-10-01'\n            then round(100.0 * count(*) filter (where bulan_ke = 1)\n                       / count(*) filter (where bulan_ke = 0), 1) end as persen_bulan_1,\n       case when bulan_kohort + interval '2 months' <= date '2025-10-01'\n            then round(100.0 * count(*) filter (where bulan_ke = 2)\n                       / count(*) filter (where bulan_ke = 0), 1) end as persen_bulan_2,\n       case when bulan_kohort + interval '3 months' <= date '2025-10-01'\n            then round(100.0 * count(*) filter (where bulan_ke = 3)\n                       / count(*) filter (where bulan_ke = 0), 1) end as persen_bulan_3\nfrom jarak\nwhere bulan_kohort >= '2025-01-01'\ngroup by bulan_kohort\norder by bulan_kohort;",
          note: "Kohort Maret 2025 berisi 37 pelanggan, dan 43,2% (16 orang) memesan lagi di bulan ke-1. Kohort Oktober 2025 hanya punya bulan ke-0, jadi ketiga kolom persennya NULL, bukan 0." },
        `<p>Dua hal lagi sebelum tabel ini dikirim:</p>
<ul><li><b>Kohort awal data tidak murni.</b> Data pesanan baru dimulai Januari 2024. Kohort Januari 2024 berisi 318 pelanggan, dan 315 di antaranya mendaftar sebelum 2024. Mereka mungkin sudah pernah memesan, tetapi pesanan itu tidak ada di data. Jadi "pesanan pertama" artinya pesanan pertama yang tercatat.</li>
<li><b>Kohort kecil membuat persen melompat.</b> Di kohort berukuran 26, satu orang bernilai 3,8 persen. Di kohort Jayapura tadi, satu orang bernilai 50 persen. Selalu tampilkan ukuran kohort di samping persennya.</li></ul>`,
      ],
      cek: {
        q: "Di tabel retensi, kolom bulan ke-3 kohort September 2025 bernilai 0,0. Data berhenti 31 Oktober 2025. Apa yang salah?",
        opsi: [
          { t: "Tidak ada, memang tidak ada yang kembali", kenapa: "Bulan ke-3 kohort September adalah Desember 2025. Bulannya belum terjadi, jadi belum ada yang bisa kembali atau tidak." },
          { t: "Seharusnya NULL, karena bulan itu belum ada di data", benar: true, kenapa: "0 berarti sudah diamati dan tidak ada yang datang. NULL berarti belum bisa diamati." },
          { t: "Persennya harus dibagi ukuran kohort bulan Oktober", kenapa: "Pembaginya selalu ukuran kohort baris itu sendiri." },
        ],
      },
    },
  ],
  tsql: [
    { pg: "date_trunc('month', order_ts)::date", tsql: "cast(datetrunc(month, order_ts) as date)", note: "DATETRUNC baru ada sejak SQL Server 2022 (16.x). Hasilnya bertipe sama dengan masukannya, jadi ubah ke date kalau masukannya datetime2. Di versi lama: dateadd(day, 1, eomonth(order_ts, -1)), yaitu sehari setelah akhir bulan sebelumnya." },
    { pg: "(date_trunc('month', x) + interval '1 month' - interval '1 day')::date", tsql: "eomonth(x)", note: "EOMONTH memberi tanggal terakhir di bulan itu, bertipe date. Angka kedua, misalnya eomonth(x, -1), menggeser bulannya dulu. Di PostgreSQL, akhir bulan dihitung dari awal bulan: tambah 1 bulan, lalu kurangi 1 hari." },
    { pg: "generate_series(date '2025-01-01', date '2025-10-01', interval '1 month')", tsql: "select dateadd(month, value, cast('2025-01-01' as date)) as bulan from generate_series(0, 9)", note: "GENERATE_SERIES ada sejak SQL Server 2022, dan <i>compatibility level</i> database harus 160 ke atas, yaitu tingkat SQL Server 2022. Fungsinya hanya menerima angka, bukan tanggal. Buat deret angka, lalu tambahkan ke tanggal awal dengan DATEADD." },
    { pg: "ini.bulan - interval '1 year'", tsql: "dateadd(year, -1, ini.bulan)", note: "Di PostgreSQL, date dikurangi interval menghasilkan timestamp. DATEADD menghasilkan tipe yang sama dengan masukannya. Keduanya memakai tanggal terakhir bulan tujuan kalau tanggal aslinya tidak ada di bulan itu, misalnya 31 Agustus + 1 bulan = 30 September." },
    { pg: "(extract(year from b) - extract(year from a)) * 12 + extract(month from b) - extract(month from a)", tsql: "datediff(month, a, b)", note: "DATEDIFF menghitung berapa batas bulan yang dilewati, bukan jumlah bulan penuh: dari 31 Desember ke 1 Januari hasilnya 1. Untuk tanggal 1 di setiap bulan, seperti di query kohort, hasilnya sama dengan rumus PostgreSQL." },
    { pg: "lag(nilai) over (order by bulan)", tsql: "lag(nilai) over (order by bulan)", note: "Sama, termasuk angka jarak baris dan nilai pengganti: lag(nilai, 12, 0). Di SQL Server, ORDER BY di dalam OVER wajib untuk LAG." },
    { pg: "count(*) filter (where bulan_ke = 1)", tsql: "count(case when bulan_ke = 1 then 1 end)", note: "FILTER tidak ada di dokumentasi COUNT milik SQL Server. Gantinya CASE di dalam COUNT, seperti di <a href=\"#sql-05\">bab 5</a>." },
    { pg: "x / nullif(y, 0)", tsql: "x / nullif(y, 0)", note: "Sama. Di SQL Server, dengan pengaturan bawaannya, pembagian dengan nol juga menghentikan query. Pembagian dua bilangan bulat juga membuang angka di belakang koma, jadi tetap kalikan dengan 100.0." },
  ],
  summary: [
    "Tulis definisi angka sebelum menghitung: kolom apa yang dijumlah, status apa yang ikut, dan tanggal mana yang dipakai untuk menentukan bulan.",
    "Pasang kalender dari <code>generate_series</code> di kiri LEFT JOIN. Untuk laporan per kelompok, CROSS JOIN daftar kunci dengan kalender dulu, lalu LEFT JOIN dengan dua syarat.",
    "MoM (dibanding bulan lalu) dihitung dengan LAG setelah data diringkas per bulan. Pertumbuhan persen = (sekarang − pembanding) ÷ pembanding × 100.",
    "Bungkus pembagi dengan <code>NULLIF(…, 0)</code>, dan beri keterangan kalimat untuk hasil NULL. Kalikan 100.0 dulu, bulatkan di langkah terakhir.",
    "YoY (dibanding periode yang sama tahun lalu) paling aman dengan JOIN <code>lalu.bulan = ini.bulan - interval '1 year'</code>. LAG menghitung baris, bukan bulan.",
    "Bandingkan periode setara: Jan–Okt dengan Jan–Okt, tanggal 1–15 dengan tanggal 1–15. Periksa dulu apakah bulan terakhir sudah lengkap.",
    "Kohort: ringkas ke satu baris per pelanggan per bulan, cari bulan pertama, hitung jarak bulan. Bulan yang belum terjadi ditulis NULL, bukan 0.",
  ],
  drills,
};
