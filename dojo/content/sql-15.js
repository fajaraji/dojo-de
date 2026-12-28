// Bab SQL lanjutan: ROLLUP, CUBE, GROUPING SETS, pivot, STRING_AGG, ARRAY_AGG, median, persentil, simpangan baku, histogram, dan pencilan.
import { drills } from "./soal/sql-15.js";

// View kecil yang dipakai hampir semua contoh: pesanan beserta tempat tinggal pelanggannya.
const V = "create view pesanan_wilayah as\nselect o.order_id, o.order_ts, o.customer_id, o.channel, o.status, o.voucher_code, o.shipping_fee,\n       c.island, c.province, c.city_name\nfrom app.orders o\njoin app.customers cu on cu.customer_id = o.customer_id\njoin app.cities c on c.city_id = cu.city_id;";
const SIAP = "view <code>pesanan_wilayah</code> (pesanan beserta kota, provinsi, dan pulau pelanggannya)";
const DELAPAN = "where order_id between 104487 and 104494";
const NILAI = "with nilai as (\n  select order_id, sum(qty * unit_price - discount) as nilai\n  from app.order_items\n  group by order_id\n)";

export default {
  id: "sql-15",
  part: "lanjut",
  title: "Ringkasan bertingkat, pivot, dan statistik",
  topik: "ROLLUP, CUBE, GROUPING SETS, pivot, STRING_AGG, ARRAY_AGG, median, persentil, simpangan baku, histogram, dan pencilan",
  lead: "Direktur ingin satu tabel berisi angka per provinsi, subtotal per pulau, dan total semuanya. Di bab ini kamu membuat laporan seperti itu dalam satu query, memutar baris menjadi kolom, lalu memilih angka statistik yang tidak menyesatkan.",
  minutes: 170,
  goals: [
    "Membuat subtotal dan total dalam satu query dengan <code>ROLLUP</code>, <code>CUBE</code>, dan <code>GROUPING SETS</code>.",
    "Membedakan NULL buatan <code>ROLLUP</code> dari NULL data dengan <code>GROUPING()</code>.",
    "Memutar baris menjadi kolom dengan <code>FILTER</code> atau <code>CASE</code>, dan membaca <code>PIVOT</code> serta <code>UNPIVOT</code> di T-SQL.",
    "Menggabungkan banyak baris menjadi satu teks atau array, lalu memecahnya lagi dengan <code>UNNEST</code>.",
    "Memilih antara rata-rata, median, dan modus, serta menghitung persentil waktu tunggu.",
    "Menjelaskan simpangan baku dengan kalimat biasa, membuat histogram, dan mencari pencilan dengan jarak antarkuartil.",
    "Menjelaskan kapan hitungan perkiraan seperti <code>APPROX_COUNT_DISTINCT</code> pantas dipakai.",
  ],
  terms: [
    { term: "subtotal", def: "Jumlah untuk sebagian kelompok, misalnya total satu pulau di atas rincian provinsinya." },
    { term: "grouping set", def: "Satu daftar kolom pengelompok. Beberapa grouping set dalam satu query menghasilkan beberapa tingkat ringkasan sekaligus." },
    { term: "pivot", def: "Memutar nilai di satu kolom menjadi beberapa kolom, misalnya channel android, ios, dan web menjadi tiga kolom." },
    { term: "unpivot", def: "Kebalikan pivot: beberapa kolom dijadikan baris, satu baris per kolom asal." },
    { term: "array", def: "Daftar nilai berurutan yang disimpan di dalam satu kotak, misalnya <code>[1,1,3]</code>." },
    { term: "median", def: "Nilai yang berada tepat di tengah setelah semua nilai diurutkan." },
    { term: "modus", def: "Nilai yang paling sering muncul." },
    { term: "persentil", def: "Batas nilai untuk sekian persen data. Persentil ke-90 adalah nilai yang tidak dilampaui oleh 90 persen data." },
    { term: "kuartil", def: "Persentil ke-25 (kuartil pertama), ke-50 (median), dan ke-75 (kuartil ketiga)." },
    { term: "simpangan baku", def: "Ukuran seberapa jauh nilai-nilai biasanya menyimpang dari rata-ratanya. Makin besar, makin tidak seragam." },
    { term: "varians", def: "Kuadrat simpangan baku." },
    { term: "histogram", def: "Hitungan banyaknya nilai di setiap rentang yang sama lebar, biasanya digambar sebagai batang." },
    { term: "pencilan", def: "Nilai yang letaknya jauh dari kebanyakan nilai lain (bahasa Inggrisnya <i>outlier</i>)." },
  ],
  introduces: ["ROLLUP", "GROUPING()", "GROUPING SETS", "CUBE", "STRING_AGG()", "WITHIN GROUP", "ARRAY_AGG()", "CARDINALITY()", "UNNEST()", "PERCENTILE_CONT()", "PERCENTILE_DISC()", "MODE()", "STDDEV_SAMP()", "STDDEV_POP()", "VARIANCE()", "WIDTH_BUCKET()"],
  sections: [
    {
      title: "Pulau, provinsi, dan total, dalam satu tabel",
      topik: "UNION ALL, subtotal",
      isi: [
        `<p>Direktur operasional mengirim pesan:</p>
<blockquote class="tiket" lang="en"><p>Please send the shipping fees per province, with a subtotal per island and a grand total, all in one table.</p></blockquote>
<p>Artinya: ongkos kirim (<i>shipping fees</i>) per provinsi, jumlah antara (<i>subtotal</i>) per pulau, dan jumlah keseluruhan (<i>grand total</i>), dalam satu tabel. Coba dulu untuk delapan pesanan hari Sabtu, 21 September 2024.</p>
<p>Kota pelanggan ada dua tabel jauhnya dari pesanan. Supaya query di bab ini pendek, semua contoh memakai <b>view</b> bernama <code>pesanan_wilayah</code> (view adalah query yang diberi nama, dari <a href="#sql-13">bab view</a>). Isinya pesanan ditambah kota, provinsi, dan pulau pelanggan.</p>`,
        { sql: `select order_id, island, province, shipping_fee\nfrom pesanan_wilayah\n${DELAPAN}\norder by island, province, order_id;`, setup: V, siap: SIAP },
        `<p>Angka per provinsi didapat dengan <code>GROUP BY island, province</code>. Subtotal per pulau adalah <code>GROUP BY island</code>, dan total tidak memakai GROUP BY sama sekali. Tiga query, tiga bentuk hasil. Dengan yang sudah kamu tahu, ketiganya bisa ditumpuk dengan <code>UNION ALL</code>, asal jumlah kolomnya sama:</p>`,
        { sql: `select island, province, sum(shipping_fee) as ongkir\nfrom pesanan_wilayah ${DELAPAN}\ngroup by island, province\nunion all\nselect island, null, sum(shipping_fee)\nfrom pesanan_wilayah ${DELAPAN}\ngroup by island\nunion all\nselect null, null, sum(shipping_fee)\nfrom pesanan_wilayah ${DELAPAN}\norder by island, province;`, setup: V, siap: SIAP,
          note: "Jawa 39.000 adalah 9.000 dari Banten, Jawa Barat, dan Jawa Tengah, ditambah 12.000 dari Jawa Timur. Baris paling bawah, 84.000, sama dengan total delapan pesanan." },
        `<p>Hasilnya benar, tetapi syarat <code>where</code> disalin tiga kali. Begitu seseorang mengubah salah satunya saja, subtotal tidak lagi cocok dengan rinciannya, dan tidak ada error yang memberi tahu.</p>`,
      ],
      cek: {
        q: "Di versi UNION ALL, seseorang lupa menambahkan syarat <code>status &lt;&gt; 'cancelled'</code> di bagian ketiga saja. Apa akibatnya?",
        opsi: [
          { t: "Database menolak karena syarat ketiga bagian berbeda", kenapa: "UNION ALL hanya memeriksa jumlah dan tipe kolom. Isi WHERE tiap bagian bebas berbeda." },
          { t: "Total di baris terakhir tidak sama dengan jumlah subtotalnya", benar: true, kenapa: "Tiap bagian dihitung sendiri, jadi total ikut menghitung pesanan batal sedangkan rinciannya tidak." },
          { t: "Semua subtotal ikut memasukkan pesanan batal", kenapa: "Syarat di satu bagian tidak menjalar ke bagian lain, baik ada maupun tidak." },
        ],
      },
      latihan: ["sql-15-01"],
    },
    {
      title: "Bisakah subtotalnya dihitung sendiri oleh database?",
      topik: "ROLLUP",
      isi: [
        `<p>Laporan bertingkat begitu sering diminta sehingga SQL punya bentuk khusus untuknya. Tulis satu query, bungkus kolom pengelompoknya dengan <code>ROLLUP</code>:</p>`,
        { sql: `select island, province, count(*) as pesanan, sum(shipping_fee) as ongkir\nfrom pesanan_wilayah\n${DELAPAN}\ngroup by rollup (island, province)\norder by island, province;`, setup: V, siap: SIAP,
          note: "Dua belas baris: tujuh provinsi, empat subtotal pulau (province NULL), dan satu total (dua-duanya NULL). Angkanya sama dengan tiga query yang ditumpuk tadi." },
        `<p><code>ROLLUP (island, province)</code> meminta tiga tingkat ringkasan, dengan membuang kolom satu per satu dari kanan:</p>
<ol class="alur"><li>(island, province) <small>rincian</small></li><li>(island) <small>subtotal pulau</small></li><li>() <small>total semua</small></li></ol>
<p>Tanda kurung kosong berarti tidak dikelompokkan sama sekali: seluruh baris menjadi satu. Kalau kolomnya <i>n</i>, ROLLUP menghasilkan <i>n</i> + 1 tingkat.</p>
<p>Karena yang dibuang selalu dari kanan, <b>urutan kolom menentukan hasil</b>. <code>ROLLUP (province, island)</code> memberi subtotal per provinsi, yang tidak berguna di sini karena satu provinsi hanya berada di satu pulau. Tulis dari yang paling besar ke yang paling kecil: pulau, provinsi, kota.</p>
<p><code>ORDER BY</code> tetap perlu. Tanpa itu urutan baris tidak dijamin, dan subtotal bisa muncul di mana saja. PostgreSQL menaruh NULL di akhir saat mengurutkan naik, sehingga subtotal jatuh di bawah rinciannya.</p>`,
      ],
      cek: {
        q: "Berapa tingkat ringkasan yang dihasilkan <code>ROLLUP (island, province, city_name)</code>?",
        opsi: [
          { t: "Tiga, satu untuk setiap kolom yang disebut", kenapa: "Masih ada total semua, yaitu tingkat tanpa kolom apa pun." },
          { t: "Delapan, semua kombinasi ketiga kolom itu", kenapa: "Semua kombinasi adalah pekerjaan CUBE. ROLLUP hanya membuang kolom dari kanan." },
          { t: "Empat: tiga rincian bertingkat ditambah total", benar: true, kenapa: "(pulau, provinsi, kota), (pulau, provinsi), (pulau), dan total." },
        ],
      },
      latihan: ["sql-15-02"],
    },
    {
      title: "NULL di laporan itu artinya apa?",
      topik: "GROUPING()",
      isi: [
        `<p>Sekarang tim pemasaran minta jumlah pesanan per voucher, dengan total. Delapan pesanan yang sama:</p>`,
        { sql: `select voucher_code, count(*) as pesanan\nfrom pesanan_wilayah\n${DELAPAN}\ngroup by rollup (voucher_code)\norder by voucher_code;`, setup: V, siap: SIAP,
          note: "Ada dua baris dengan voucher NULL: 7 dan 8. Yang mana total?" },
        `<p>Yang 7 adalah pesanan tanpa voucher, NULL yang memang ada di data. Yang 8 adalah total, dan NULL-nya dibuat oleh ROLLUP sebagai tanda "kolom ini tidak ikut dikelompokkan". Di layar keduanya sama persis.</p>
<p>Fungsi <code>GROUPING(kolom)</code> membedakannya. Jawabannya 1 kalau baris itu meringkas kolom tersebut (baris subtotal atau total), dan 0 kalau kolom itu ikut mengelompokkan, termasuk ketika nilainya memang NULL.</p>`,
        { sql: `select case\n         when grouping(voucher_code) = 1 then 'TOTAL'\n         else coalesce(voucher_code, 'tanpa voucher')\n       end as voucher,\n       count(*) as pesanan\nfrom pesanan_wilayah\n${DELAPAN}\ngroup by rollup (voucher_code)\norder by grouping(voucher_code), voucher;`, setup: V, siap: SIAP,
          note: "Total diperiksa lebih dulu, baru <code>coalesce</code> memberi nama pada NULL data. <code>order by grouping(...)</code> menaruh total paling bawah." },
        `<aside class="jebak"><p><b><code>coalesce(voucher_code, 'TOTAL')</code> tidak cukup.</b> Pesanan tanpa voucher ikut diberi label TOTAL, sehingga laporan punya dua baris TOTAL dengan angka berbeda.</p></aside>
<p>Kalau diberi beberapa kolom, <code>GROUPING(island, province)</code> mengembalikan satu bilangan yang dibaca sebagai deretan bit, kolom paling kanan bernilai 1 dan yang di kirinya 2. Jadi 0 berarti rincian, 1 berarti provinsinya diringkas (subtotal pulau), dan 3 berarti keduanya diringkas (total). Bentuk ini berguna untuk menyaring di <code>HAVING</code>, misalnya <code>HAVING grouping(province) = 1</code> untuk membuang rincian dan menyisakan subtotal serta total.</p>`,
      ],
      cek: {
        q: "Sebuah baris hasil ROLLUP berisi <code>island = 'Jawa'</code>, <code>province = NULL</code>, dan <code>grouping(province) = 0</code>. Baris apa itu?",
        opsi: [
          { t: "Subtotal seluruh Jawa", kenapa: "Di baris subtotal, grouping(province) bernilai 1." },
          { t: "Kelompok pesanan Jawa yang provinsinya kosong di data", benar: true, kenapa: "Nilai 0 berarti province ikut mengelompokkan, jadi NULL itu berasal dari data." },
          { t: "Total semua pulau yang namanya terpotong", kenapa: "Di baris total, island juga NULL dan grouping-nya 1." },
        ],
      },
      latihan: ["sql-15-03"],
    },
    {
      title: "Hanya total per pulau dan per channel, tanpa pasangannya",
      topik: "GROUPING SETS",
      isi: [
        `<p>Permintaan berikutnya: "Pesanan per pulau, pesanan per channel, dan totalnya. Tidak perlu pulau dikali channel." Itu bukan tingkatan yang membuang kolom dari kanan, jadi ROLLUP tidak cocok. Dengan <code>GROUPING SETS</code> kamu menyebut sendiri daftar pengelompok yang diinginkan:</p>`,
        { sql: `select island, channel, count(*) as pesanan\nfrom pesanan_wilayah\n${DELAPAN}\ngroup by grouping sets ((island), (channel), ())\norder by island, channel;`, setup: V, siap: SIAP,
          note: "Empat baris pulau, tiga baris channel, dan satu total. Tiap tingkat dihitung dari delapan pesanan yang sama: 1 + 4 + 1 + 2 = 8 dan 3 + 1 + 4 = 8." },
        `<p>Setiap pasangan kurung di dalamnya adalah satu <b>grouping set</b>, yaitu satu <code>GROUP BY</code> tersendiri, dan hasil semuanya ditumpuk. ROLLUP hanyalah singkatan:</p>
<div class="tw"><table class="t"><tr><th>Ditulis</th><th>Sama dengan</th></tr>
<tr><td><code>ROLLUP (a, b)</code></td><td><code>GROUPING SETS ((a, b), (a), ())</code></td></tr>
<tr><td><code>CUBE (a, b)</code></td><td><code>GROUPING SETS ((a, b), (a), (b), ())</code></td></tr></table></div>
<p>Kolom di luar grouping set sebuah baris diisi NULL, dan <code>GROUPING()</code> bekerja seperti di ROLLUP. Kamu juga bisa menulis kolom biasa di depannya: <code>GROUP BY status, GROUPING SETS ((island), (channel))</code> menambahkan status ke setiap grouping set.</p>
<p>Kapan memakainya: saat halaman laporan berisi beberapa ringkasan kecil yang berbeda dari data yang sama. Database cukup diberi satu query, dan syaratnya hanya ditulis sekali.</p>`,
      ],
      cek: {
        q: "Mana yang menghasilkan subtotal per channel dan total, tanpa rincian lain?",
        opsi: [
          { t: "<code>GROUPING SETS ((channel), ())</code>", benar: true, kenapa: "Dua grouping set: satu baris per channel, lalu satu baris untuk semuanya." },
          { t: "<code>GROUPING SETS (channel, island)</code>", kenapa: "Ini dua ringkasan terpisah, per channel dan per pulau, tanpa total." },
          { t: "<code>GROUPING SETS ((channel, ()))</code>", kenapa: "Tanda () tidak boleh ditaruh di dalam kurung bersama kolom. PostgreSQL menolaknya dengan error sintaks." },
        ],
      },
      latihan: ["sql-15-04"],
    },
    {
      title: "Semua kombinasi sekaligus",
      topik: "CUBE, ROLLUP di T-SQL",
      isi: [
        `<p>Seorang analis ingin bebas melihat dari sisi mana saja: rincian pulau dan channel, subtotal per pulau, subtotal per channel, dan total. <code>CUBE</code> memberi semua kombinasi kolom yang disebut.</p>`,
        { sql: `select island, channel, count(*) as pesanan\nfrom pesanan_wilayah\n${DELAPAN}\ngroup by cube (island, channel)\norder by grouping(island, channel), island, channel;`, setup: V, siap: SIAP,
          note: "Empat belas baris: 6 pasangan yang benar-benar ada, 4 subtotal pulau, 3 subtotal channel, dan 1 total. Pasangan tanpa pesanan, misalnya Bali lewat web, tidak muncul." },
        `<p>Banyaknya grouping set untuk <i>n</i> kolom adalah 2 pangkat <i>n</i>: 2 kolom menjadi 4, 3 kolom menjadi 8, 10 kolom menjadi 1.024. CUBE dengan banyak kolom cepat menjadi mahal dan sulit dibaca.</p>
<div class="tw"><table class="t"><tr><th>Kebutuhan</th><th>Pakai</th></tr>
<tr><td>Tingkatan berjenjang: pulau, provinsi, total</td><td><code>ROLLUP</code></td></tr>
<tr><td>Semua sudut pandang dari 2 atau 3 kolom yang tidak berjenjang</td><td><code>CUBE</code></td></tr>
<tr><td>Hanya ringkasan tertentu yang dipilih sendiri</td><td><code>GROUPING SETS</code></td></tr></table></div>
<h3>Di SQL Server</h3>
<p>Ketiganya ditulis sama di <b>T-SQL</b> (dialek SQL Server). <code>GROUPING()</code> juga ada, tetapi hanya menerima satu kolom. Bentuk beberapa kolom seperti <code>GROUPING(island, channel)</code> di sana bernama <code>GROUPING_ID(island, channel)</code>. Kamu akan menemukan bentuk lama <code>GROUP BY island, province WITH ROLLUP</code> di kode lama yang masih dipakai. Dokumentasi Microsoft menyebutnya hanya disediakan untuk kecocokan dengan kode lama, jadi tulisan baru memakai <code>ROLLUP (...)</code>. Untuk ROLLUP, CUBE, dan GROUPING SETS, SQL Server membatasi paling banyak 4.096 grouping set dalam satu query.</p>`,
      ],
      cek: {
        q: "Laporan butuh rincian tahun, bulan, dan total, dengan subtotal per tahun. Subtotal \"semua bulan Januari lintas tahun\" tidak diminta. Pilihan yang tepat?",
        opsi: [
          { t: "<code>CUBE (tahun, bulan)</code>", kenapa: "CUBE ikut membuat subtotal per bulan lintas tahun, yang tidak diminta." },
          { t: "<code>ROLLUP (bulan, tahun)</code>", kenapa: "Kolom dibuang dari kanan, jadi yang muncul subtotal per bulan, bukan per tahun." },
          { t: "<code>ROLLUP (tahun, bulan)</code>", benar: true, kenapa: "Hasilnya rincian, subtotal per tahun, dan total." },
        ],
      },
      latihan: ["sql-15-05"],
    },
    {
      title: "Channel-nya diminta jadi kolom",
      topik: "pivot, FILTER, CASE",
      isi: [
        `<p>Direktur melihat laporan pulau dan channel untuk Oktober 2025, lalu berkata: "Saya mau satu baris per pulau, channel-nya menyamping." Data yang sama, bentuk <b>memanjang</b> dan <b>melebar</b>:</p>`,
        { tabel: "select c.island, o.channel, count(*) from app.orders o join app.customers cu using (customer_id) join app.cities c using (city_id) where o.order_ts >= '2025-10-01' and c.island in ('Bali','Papua') group by 1,2 order by 1,2",
          judul: "Memanjang: satu baris per pasangan (dua pulau saja)", kolom: ["Pulau", "Channel", "Pesanan"] },
        `<p>Memutar nilai di kolom <code>channel</code> menjadi kolom disebut <b>pivot</b>. Caranya sudah kamu punya: kelompokkan per pulau, lalu untuk setiap kolom baru, hitung hanya baris channel itu dengan <code>FILTER</code> (dari <a href="#sql-05">bab agregasi</a>).</p>`,
        { sql: "select island,\n       count(*) filter (where channel = 'android') as android,\n       count(*) filter (where channel = 'ios') as ios,\n       count(*) filter (where channel = 'web') as web,\n       count(*) as total\nfrom pesanan_wilayah\nwhere order_ts >= '2025-10-01'\ngroup by rollup (island)\norder by grouping(island), island;", setup: V, siap: SIAP,
          note: "Baris dengan island NULL di bawah adalah total: 249 android, 127 ios, 214 web, seluruhnya 590 pesanan." },
        `<p>Versi yang jalan di hampir semua database memakai <code>CASE</code>: <code>sum(case when channel = 'web' then 1 else 0 end)</code>. Untuk memutar angka, ganti dengan <code>sum(case when channel = 'web' then shipping_fee end)</code>.</p>
<p>Dua hal yang sering salah. Pertama, sel tanpa data: <code>count</code> memberi 0, sedangkan <code>sum</code> memberi NULL. Kedua, channel baru, misalnya aplikasi televisi, tidak akan punya kolom. Kolom <code>total</code> yang dihitung dari semua baris membantu menangkapnya, karena jumlah ketiga kolom tidak lagi sama dengan total.</p>`,
      ],
      cek: {
        q: "Di hasil pivot memakai <code>sum(shipping_fee) filter (where channel = 'ios')</code>, satu pulau tidak punya pesanan ios. Apa isi selnya?",
        opsi: [
          { t: "0, karena tidak ada yang dijumlahkan", kenapa: "Itu perilaku count. SUM tanpa satu pun nilai menghasilkan NULL." },
          { t: "NULL, dan bisa diganti 0 dengan coalesce", benar: true, kenapa: "SUM atas nol baris adalah NULL. Bungkus dengan coalesce kalau laporan butuh angka 0." },
          { t: "Barisnya hilang dari laporan", kenapa: "FILTER hanya membatasi satu fungsi. Baris pulaunya tetap ada karena GROUP BY melihat semua baris." },
        ],
      },
      latihan: ["sql-15-06"],
    },
    {
      title: "Di SQL Server ada kata PIVOT",
      topik: "PIVOT (T-SQL)",
      isi: [
        `<p>Rekanmu di kantor memakai SQL Server dan mengirim query dengan kata <code>PIVOT</code>. Kata itu tidak ada di PostgreSQL, jadi contoh ini untuk dibaca. Hasilnya sama dengan query FILTER yang baru kamu jalankan, tanpa baris total.</p>
<pre class="code">-- T-SQL (SQL Server)
SELECT island, [android], [ios], [web]
FROM (
    SELECT island, channel, order_id
    FROM pesanan_wilayah
    WHERE order_ts &gt;= '2025-10-01'
) AS sumber
PIVOT (
    COUNT(order_id) FOR channel IN ([android], [ios], [web])
) AS hasil
ORDER BY island;</pre>
<p>Bacanya: hitung <code>order_id</code>, sebar menurut isi <code>channel</code>, dan buat kolom hanya untuk tiga nilai di dalam <code>IN</code>. Kurung siku adalah cara T-SQL menulis nama kolom.</p>
<p>Ada yang tidak tertulis: <code>GROUP BY</code>. PIVOT mengelompokkan menurut <b>semua kolom sumber yang tersisa</b>, yaitu selain yang dihitung dan yang disebar. Di sini sisanya hanya <code>island</code>. Kalau subquery ikut memilih <code>city_name</code>, hasilnya diam-diam menjadi satu baris per pulau dan kota. Karena itu sumbernya selalu subquery yang hanya memuat kolom yang diperlukan.</p>
<h3>Kenapa daftar kolomnya harus diketik?</h3>
<p>Bentuk PIVOT menuntut daftar nama kolom ditulis di dalam <code>IN (...)</code>. Database perlu tahu nama dan jumlah kolom hasil sebelum query berjalan, padahal isi data baru diketahui saat berjalan. Begitu juga cara FILTER: setiap kolom kamu tulis sendiri. Kalau daftar nilainya sering berubah, teks query-nya harus disusun dulu oleh program (termasuk oleh kode T-SQL), atau biarkan datanya memanjang dan pemutaran dilakukan di alat laporan.</p>
<p>Batasan lain dari dokumentasi Microsoft: <code>COUNT(*)</code> tidak boleh dipakai di dalam PIVOT, dan nilai NULL di kolom yang dihitung diabaikan.</p>`,
        { judul: "Jumlah yang sama, dua cara menulis", banding: [
          { nama: "FILTER (jalan di sini)", sql: "select island,\n       count(*) filter (where channel = 'android') as android,\n       count(*) filter (where channel = 'ios') as ios,\n       count(*) filter (where channel = 'web') as web\nfrom pesanan_wilayah\nwhere order_ts >= '2025-10-01'\ngroup by island\norder by island;", setup: V, siap: SIAP, t: "<p>GROUP BY ditulis terang-terangan. Tiap kolom boleh punya syarat dan fungsi yang berbeda, misalnya jumlah pesanan di satu kolom dan total ongkir di kolom lain.</p>" },
          { nama: "CASE (hampir semua database)", sql: "select island,\n       count(case when channel = 'android' then 1 end) as android,\n       count(case when channel = 'ios' then 1 end) as ios,\n       count(case when channel = 'web' then 1 end) as web\nfrom pesanan_wilayah\nwhere order_ts >= '2025-10-01'\ngroup by island\norder by island;", setup: V, siap: SIAP, t: "<p>CASE tanpa ELSE menghasilkan NULL, dan count melewatinya. Bentuk ini sama di PostgreSQL dan SQL Server.</p>" },
        ] },
      ],
      cek: {
        q: "Subquery sumber sebuah PIVOT memilih <code>island</code>, <code>status</code>, <code>channel</code>, dan <code>order_id</code>. <code>PIVOT (COUNT(order_id) FOR channel IN (...))</code>. Satu baris hasil mewakili apa?",
        opsi: [
          { t: "Satu pulau, karena itu kolom pertama", kenapa: "Urutan kolom tidak menentukan. Semua kolom yang tersisa ikut mengelompokkan." },
          { t: "Satu pesanan, karena order_id ikut dipilih", kenapa: "order_id dipakai oleh COUNT, jadi ia tidak ikut mengelompokkan." },
          { t: "Satu pasangan pulau dan status", benar: true, kenapa: "Kolom selain yang dihitung dan yang disebar menjadi pengelompok." },
        ],
      },
      latihan: ["sql-15-07"],
    },
    {
      title: "Barang apa saja yang ada di setiap pesanan?",
      topik: "STRING_AGG, WITHIN GROUP",
      isi: [
        `<p>Layanan pelanggan ingin satu baris per pesanan dengan daftar barangnya, bukan satu baris per barang. <code>SUM</code> menjumlahkan angka. Untuk teks, fungsi agregasi yang menyambung adalah <code>STRING_AGG(teks, pemisah)</code>. Pemisah adalah teks yang ditaruh di antara dua nilai, misalnya koma.</p>`,
        { sql: "select i.order_id,\n       string_agg(p.product_name, ' | ' order by i.line_no) as barang,\n       sum(i.qty) as jumlah\nfrom app.order_items i\njoin app.products p on p.product_id = i.product_id\nwhere i.order_id between 104488 and 104491\ngroup by i.order_id\norder by i.order_id;",
          note: "Empat pesanan, empat baris. <code>order by i.line_no</code> ditulis <b>di dalam</b> kurung fungsi dan mengatur urutan sambungan di tiap kelompok." },
        `<p>Tanpa <code>ORDER BY</code> di dalam kurung, urutan sambungannya tidak dijamin. <code>ORDER BY</code> di ujung query hanya mengurutkan baris hasil, bukan isi teksnya. Nilai NULL dilewati tanpa menyisakan pemisah kosong. Kalau satu barang tercatat dua kali, pakai <code>string_agg(distinct nama, ', ')</code>. Dengan DISTINCT, urutannya hanya boleh menurut nilai yang disambung itu sendiri: <code>string_agg(distinct nama, ', ' order by nama)</code> boleh, sedangkan mengurutkan menurut kolom lain ditolak.</p>
<h3>Di SQL Server: WITHIN GROUP</h3>
<p>Namanya sama, letak urutannya berbeda (SQL Server 2017 ke atas):</p>
<pre class="code">-- T-SQL
SELECT order_id,
       STRING_AGG(product_name, ' | ') WITHIN GROUP (ORDER BY line_no) AS barang
FROM baris_pesanan
GROUP BY order_id;</pre>
<p><code>WITHIN GROUP (ORDER BY ...)</code> berarti "urutkan di dalam kelompok sebelum dihitung". Satu jebakan di SQL Server: kalau kolomnya <code>varchar(100)</code> atau sejenis, hasil sambungannya dibatasi 8.000 byte (4.000 karakter untuk <code>nvarchar</code>). Ubah dulu masukannya menjadi <code>nvarchar(max)</code> kalau daftarnya panjang.</p>`,
      ],
      cek: {
        q: "Teks hasil <code>string_agg</code> berurutan berbeda setiap kali dijalankan, padahal query sudah diakhiri <code>order by order_id</code>. Perbaikan yang tepat?",
        opsi: [
          { t: "Menambah <code>ORDER BY</code> di dalam kurung <code>string_agg</code>", benar: true, kenapa: "ORDER BY di ujung mengatur baris hasil. Urutan di dalam teks diatur di dalam fungsinya." },
          { t: "Menambah <code>line_no</code> ke <code>order by</code> di ujung query", kenapa: "Sesudah GROUP BY order_id, line_no sudah tidak ada sebagai kolom hasil." },
          { t: "Menambah <code>line_no</code> ke <code>group by</code>", kenapa: "Itu memecah hasil menjadi satu baris per barang, sehingga tidak ada lagi yang disambung." },
        ],
      },
      latihan: ["sql-15-08"],
    },
    {
      title: "Daftarnya masih mau dihitung lagi",
      topik: "ARRAY_AGG, array, UNNEST",
      isi: [
        `<p>Teks sambungan enak dibaca manusia, tetapi "berapa barang di daftar itu" atau "ambil yang pertama" jadi repot. PostgreSQL punya tipe <b>array</b>: daftar nilai berurutan di dalam satu kotak. <code>ARRAY_AGG</code> mengumpulkan nilai sekelompok baris menjadi array.</p>`,
        { sql: "select order_id,\n       array_agg(qty order by line_no) as qty_per_baris,\n       cardinality(array_agg(qty)) as banyak_baris,\n       (array_agg(qty order by line_no))[1] as qty_pertama\nfrom app.order_items\nwhere order_id between 104488 and 104491\ngroup by order_id\norder by order_id;",
          note: "Di hasil, array ditampilkan dalam kurung siku. <code>cardinality</code> menghitung isinya, dan <code>[1]</code> mengambil yang pertama (nomornya mulai dari 1)." },
        `<p>Tidak seperti <code>string_agg</code>, <code>array_agg</code> ikut memasukkan NULL. Kalau tidak ada satu baris pun, hasilnya NULL, bukan array kosong.</p>
<h3>Kebalikannya: UNNEST</h3>
<p><code>unnest(array)</code> memecah array menjadi baris. Ditaruh di <code>FROM</code>, ia berlaku seperti tabel kecil. Kamu bisa menulis array langsung dengan <code>array[...]</code>:</p>`,
        { sql: "select nomor, channel\nfrom unnest(array['android', 'ios', 'web']) with ordinality as t(channel, nomor);",
          note: "Tiga baris. <code>with ordinality</code> menambah nomor urut, dan <code>t(channel, nomor)</code> memberi nama tabel serta kolomnya." },
        `<p>Array juga muncul dari sumber luar, misalnya kolom berisi daftar label produk. Sebelum menyambungnya dengan tabel lain, pecah dulu dengan <code>unnest</code> sehingga satu nilai menempati satu baris.</p>
<p>SQL Server tidak punya tipe array. Di sana daftar biasanya disimpan sebagai tabel anak, atau sebagai teks yang dipecah dengan fungsi <code>STRING_SPLIT</code>.</p>`,
      ],
      cek: {
        q: "Kolom <code>label</code> bertipe array, berisi array <code>[baru, promo]</code> di satu baris produk. Kamu menjalankan <code>unnest(label)</code> untuk produk itu. Hasilnya?",
        opsi: [
          { t: "Satu baris berisi teks <code>baru,promo</code>", kenapa: "Itu pekerjaan string_agg atau fungsi penyambung. unnest memecah, tidak menyambung." },
          { t: "Dua baris, satu untuk tiap label", benar: true, kenapa: "Setiap isi array menjadi satu baris." },
          { t: "Angka 2, yaitu banyaknya label", kenapa: "Banyaknya isi array dihitung dengan cardinality." },
        ],
      },
      latihan: ["sql-15-09"],
    },
    {
      title: "Kolom android, ios, dan web mau jadi baris lagi",
      topik: "UNPIVOT, unnest dua array",
      isi: [
        `<p>Tim keuangan menyerahkan lembar kerja yang sudah melebar: satu baris per pulau, tiga kolom channel. Untuk disaring dan dijumlahkan per channel, bentuk itu harus dipanjangkan lagi. Kebalikan pivot disebut <b>unpivot</b>.</p>
<p>Di PostgreSQL, beri <code>unnest</code> dua array sekaligus: satu berisi label, satu berisi nilai dari kolom-kolom itu. Keduanya dipasangkan menurut urutan.</p>`,
        { sql: "with lebar as (\n  select island,\n         count(*) filter (where channel = 'android') as android,\n         count(*) filter (where channel = 'ios') as ios,\n         count(*) filter (where channel = 'web') as web\n  from pesanan_wilayah\n  where order_ts >= '2025-10-01' and island in ('Bali', 'Papua')\n  group by island\n)\nselect l.island, t.channel, t.pesanan\nfrom lebar l,\n     unnest(array['android', 'ios', 'web'],\n            array[l.android, l.ios, l.web]) as t(channel, pesanan)\norder by l.island, t.channel;", setup: V, siap: SIAP,
          note: "Dua baris melebar menjadi enam baris memanjang. Bentuk <code>with … as</code> adalah CTE dari <a href=\"#sql-08\">bab CTE</a>." },
        `<p>Perhatikan <code>unnest</code> di sini memakai kolom <code>l.android</code> milik tabel di sebelah kirinya. Fungsi di <code>FROM</code> boleh melakukan itu, sehingga ia dijalankan sekali untuk setiap baris <code>lebar</code>.</p>
<p>Cara yang jalan di mana saja adalah tiga <code>SELECT</code> yang ditumpuk dengan <code>UNION ALL</code>, satu per kolom. Lebih panjang, dan tabel sumbernya disebut tiga kali.</p>
<p>T-SQL punya kata khusus:</p>
<pre class="code">-- T-SQL
SELECT island, channel, pesanan
FROM lebar
UNPIVOT (pesanan FOR channel IN (android, ios, web)) AS t;</pre>
<p><b>Bedanya penting:</b> <code>UNPIVOT</code> di SQL Server membuang baris yang nilainya NULL. Cara <code>unnest</code> dan <code>UNION ALL</code> mempertahankannya. Unpivot juga tidak bisa mengembalikan rincian yang sudah diringkas pivot: dari angka 6 pesanan, keenam nomor pesanannya tidak bisa dipulihkan.</p>`,
      ],
      cek: {
        q: "Lembar kerja punya sel kosong (NULL) untuk Papua di kolom ios. Sesudah <code>UNPIVOT</code> di SQL Server, apa yang terjadi dengan pasangan Papua dan ios?",
        opsi: [
          { t: "Muncul sebagai baris dengan nilai NULL", kenapa: "Itu hasil cara unnest atau UNION ALL. UNPIVOT membuang NULL." },
          { t: "Muncul sebagai baris dengan nilai 0", kenapa: "Tidak ada pengubahan NULL menjadi 0 secara otomatis." },
          { t: "Tidak muncul sama sekali", benar: true, kenapa: "UNPIVOT membuang nilai NULL, jadi pasangan itu hilang dari hasil." },
        ],
      },
      latihan: ["sql-15-10"],
    },
    {
      title: "Rata-ratanya 382.650, padahal enam dari delapan di bawahnya",
      topik: "median, PERCENTILE_CONT, MODE",
      isi: [
        `<p>Direktur bertanya: "Berapa biasanya orang belanja?" Nilai barang delapan pesanan Sabtu itu, diurutkan:</p>`,
        { tabel: `select order_id, sum(qty * unit_price - discount) as nilai from app.order_items ${DELAPAN} group by order_id order by nilai`, judul: "Nilai barang per pesanan, dari kecil ke besar", kolom: ["Nomor", "Rupiah"], sorot: [4, 5] },
        `<p>Rata-ratanya 3.061.200 / 8 = 382.650. Tetapi enam dari delapan pesanan nilainya di bawah itu, lima di antaranya bahkan di bawah 220.000. Satu pesanan 1.234.500 menarik rata-ratanya ke atas. Tanpa pesanan itu, rata-rata tujuh sisanya 260.957.</p>
<p><b>Median</b> adalah nilai di tengah setelah diurutkan. Karena banyaknya genap, ambil dua yang di tengah (baris 4 dan 5) lalu rata-ratakan: (166.900 + 217.800) / 2 = 192.350. Separuh pesanan di bawahnya, separuh di atasnya, sebesar apa pun pesanan terbesarnya.</p>`,
        { sql: `${NILAI}\nselect round(avg(nilai), 0) as rata_rata,\n       percentile_cont(0.5) within group (order by nilai) as median\nfrom nilai\n${DELAPAN};`,
          note: "PostgreSQL dan SQL Server tidak punya fungsi bernama median. Kamu memintanya sebagai titik 0,5 (50 persen) dari nilai yang diurutkan. Fabric Data Warehouse punya <code>MEDIAN(nilai)</code>." },
        `<p>Di seluruh 12.007 pesanan, polanya sama: rata-rata 481.612, median 358.700. Untuk data uang dan lama waktu, yang sering punya beberapa nilai sangat besar, laporkan median, atau keduanya.</p>
<h3>Modus: yang paling sering</h3>
<p>Ongkir berapa yang paling sering dibayar di tiap channel? Nilai yang paling sering muncul disebut <b>modus</b>.</p>`,
        { sql: "select channel,\n       mode() within group (order by shipping_fee) as ongkir_tersering\nfrom app.orders\ngroup by channel\norder by channel;",
          note: "Kalau ada dua nilai yang sama seringnya, <code>mode()</code> hanya memberi salah satu." },
        `<p>Ringkasnya: rata-rata menjawab "kalau dibagi rata", median menjawab "yang di tengah", modus menjawab "yang paling lazim". Median dan modus tidak bisa dipakai untuk menghitung total, sedangkan rata-rata dikali banyaknya menghasilkan total.</p>`,
      ],
      cek: {
        q: "Lima pesanan bernilai 100, 100, 120, 130, dan 2.000 (ribu rupiah). Mana median dan rata-ratanya?",
        opsi: [
          { t: "Median 100, rata-rata 490", kenapa: "100 adalah modus, nilai yang paling sering. Median adalah yang di tengah." },
          { t: "Median 120, rata-rata 490", benar: true, kenapa: "Nilai ketiga dari lima adalah 120, dan 2.450 dibagi 5 sama dengan 490." },
          { t: "Median 120, rata-rata 120", kenapa: "Rata-rata ikut memperhitungkan 2.000, sehingga jauh lebih besar dari median." },
        ],
      },
      latihan: ["sql-15-11"],
    },
    {
      title: "Sembilan dari sepuluh paket sampai dalam berapa hari?",
      topik: "persentil, PERCENTILE_CONT, PERCENTILE_DISC",
      isi: [
        `<p>Tim layanan pelanggan mau menulis janji di halaman toko: "Sampai dalam … hari". Rata-rata lama kirim 2,77 hari tidak bisa dipakai: banyak paket yang lebih lama dari itu. Yang dibutuhkan adalah <b>persentil</b>: persentil ke-90 adalah batas yang tidak dilampaui oleh 90 persen paket.</p>`,
        { sql: "select c.island,\n       count(delivered_ts) as sampai,\n       percentile_cont(0.5) within group (order by delivered_ts::date - shipped_ts::date) as p50,\n       percentile_cont(0.9) within group (order by delivered_ts::date - shipped_ts::date) as p90,\n       percentile_cont(0.95) within group (order by delivered_ts::date - shipped_ts::date) as p95\nfrom app.shipments s\njoin app.orders o using (order_id)\njoin app.customers cu using (customer_id)\njoin app.cities c using (city_id)\ngroup by c.island\norder by p90, c.island;",
          note: "p50 adalah singkatan persentil ke-50, yaitu median. Di Jawa 90 persen paket sampai dalam 3 hari, di Papua dan Nusa Tenggara 8 hari." },
        `<p>Satu janji untuk semua pulau akan mengecewakan sebagian pembeli atau terlalu longgar untuk yang lain. Paket yang belum sampai punya <code>delivered_ts</code> NULL, dan fungsi ini melewatinya. Sebutkan hal itu saat melaporkan.</p>
<h3>Dua cara menentukan batas</h3>
<p>Persentil bisa jatuh di antara dua nilai. Keduanya menjawabnya dengan cara berbeda:</p>
<ul><li><code>percentile_cont</code> (<i>continuous</i>, bersambung) menghitung nilai di antara keduanya, sehingga hasilnya bisa tidak ada di data.</li>
<li><code>percentile_disc</code> (<i>discrete</i>, terputus) mengambil nilai asli pertama yang posisinya mencapai persen itu.</li></ul>`,
        { sql: `${NILAI}\nselect percentile_cont(0.5) within group (order by nilai) as tengah_cont,\n       percentile_disc(0.5) within group (order by nilai) as tengah_disc,\n       percentile_cont(array[0.25, 0.75, 0.9]) within group (order by nilai) as q1_q3_p90\nfrom nilai\n${DELAPAN};`,
          note: "Untuk median, cont memberi 192.350 dan disc memberi 166.900, pesanan sungguhan. Diberi array pecahan, hasilnya array dengan urutan yang sama." },
        `<p>Titik 0,25 dan 0,75 disebut <b>kuartil</b> pertama dan ketiga. Pakai <code>disc</code> kalau jawabannya harus nilai yang benar-benar ada, misalnya kode tarif. Fungsi <code>disc</code> juga menerima teks dan tanggal, sedangkan <code>cont</code> hanya angka dan interval (lama waktu).</p>
<h3>Di SQL Server</h3>
<p>Keduanya ada, tetapi di SQL Server dan Azure SQL Database bentuknya fungsi jendela, wajib dengan <code>OVER</code> (lihat <a href="#sql-09">bab window function</a>), sehingga hasilnya berulang di setiap baris dan biasanya dirapikan dengan <code>DISTINCT</code>. Di Fabric Data Warehouse, <code>OVER</code> boleh dihilangkan.</p>
<pre class="code">-- T-SQL
SELECT DISTINCT island,
       PERCENTILE_CONT(0.9) WITHIN GROUP (ORDER BY hari)
           OVER (PARTITION BY island) AS p90
FROM lama_kirim;</pre>`,
      ],
      cek: {
        q: "p95 lama kirim sebuah kurir 6 hari. Kalimat mana yang benar?",
        opsi: [
          { t: "Rata-rata paket sampai dalam 6 hari", kenapa: "Persentil bukan rata-rata. Rata-ratanya bisa jauh lebih kecil." },
          { t: "95 persen paket sampai tepat pada hari ke-6", kenapa: "Sebagian besar sampai lebih cepat. 6 adalah batas atasnya." },
          { t: "Sekitar 95 persen paket sampai dalam 6 hari atau kurang", benar: true, kenapa: "Persentil adalah batas yang tidak dilampaui oleh sekian persen data." },
        ],
      },
      latihan: ["sql-15-12"],
    },
    {
      title: "Rata-ratanya sama, tetapi yang satu tidak bisa diandalkan",
      topik: "simpangan baku, varians, STDDEV",
      isi: [
        `<p>Dua kurir percobaan masing-masing mengantar empat paket. Kurir A butuh 2, 3, 2, dan 3 hari. Kurir B butuh 1, 1, 1, dan 7 hari. Rata-ratanya sama-sama 2,5. Yang kamu pilih untuk janji "3 hari sampai" jelas A.</p>
<p>Angka yang menangkap perbedaan itu adalah <b>simpangan baku</b>: kira-kira, seberapa jauh sebuah nilai biasanya berada dari rata-ratanya. Hitungnya begini untuk A: selisih tiap nilai dari 2,5 adalah 0,5; dikuadratkan menjadi 0,25; dijumlahkan menjadi 1; dibagi banyaknya dikurangi satu (3) menjadi 0,333; lalu diakarkan menjadi 0,58. Angka sebelum diakarkan, 0,333, disebut <b>varians</b>.</p>`,
        { sql: "select kurir,\n       avg(hari)::numeric(4,2) as rata,\n       round(variance(hari), 2) as varians,\n       round(stddev_samp(hari), 2) as simpangan_baku,\n       round(stddev_pop(hari), 2) as versi_populasi\nfrom (values ('A', 2), ('A', 3), ('A', 2), ('A', 3),\n             ('B', 1), ('B', 1), ('B', 1), ('B', 7)) as t(kurir, hari)\ngroup by kurir\norder by kurir;",
          note: "Simpangan baku B 3,00, lima kali A. Kolom versi_populasi dijelaskan di bawah. Satuannya sama dengan datanya (hari), sedangkan varians bersatuan hari kuadrat sehingga jarang dilaporkan." },
        `<p>Sekarang data asli per pulau. Umumnya pulau yang rata-ratanya lebih lama juga lebih lebar sebarannya, walau tidak selalu:</p>`,
        { sql: "select c.island,\n       round(avg(delivered_ts::date - shipped_ts::date), 2) as rata_hari,\n       round(stddev_samp(delivered_ts::date - shipped_ts::date), 2) as simpangan_baku\nfrom app.shipments s\njoin app.orders o using (order_id)\njoin app.customers cu using (customer_id)\njoin app.cities c using (city_id)\ngroup by c.island\norder by simpangan_baku;",
          note: "Jawa: rata-rata 2,25 hari dengan simpangan 0,95. Nusa Tenggara: 5,72 dengan simpangan 2,04, jadi lebih lama dan juga lebih sulit ditebak." },
        `<h3>Sampel atau seluruh populasi</h3>
<p><code>stddev_samp</code> membagi dengan banyaknya dikurangi satu, dipakai kalau datamu hanya contoh dari sesuatu yang lebih besar. <code>stddev_pop</code> membagi dengan banyaknya, dipakai kalau datamu seluruhnya. Untuk A: 0,58 lawan 0,50. <code>stddev</code> adalah nama lain <code>stddev_samp</code>, dan <code>variance</code> nama lain <code>var_samp</code>. Dari satu nilai saja, versi sampel menghasilkan NULL.</p>
<p>Di SQL Server namanya <code>STDEV</code> (sampel, satu huruf D), <code>STDEVP</code> (populasi), <code>VAR</code>, dan <code>VARP</code>.</p>`,
      ],
      cek: {
        q: "Dua gudang punya rata-rata waktu kemas 20 menit. Simpangan baku gudang X 2 menit, gudang Y 15 menit. Apa artinya?",
        opsi: [
          { t: "Gudang Y lebih lambat daripada X", kenapa: "Rata-ratanya sama. Simpangan baku tidak mengukur cepat atau lambat." },
          { t: "Waktu kemas Y jauh lebih tidak seragam", benar: true, kenapa: "Banyak pesanan Y jauh lebih cepat atau jauh lebih lambat daripada 20 menit." },
          { t: "Semua pesanan X dikemas antara 18 dan 22 menit", kenapa: "Simpangan baku menggambarkan jarak yang lazim, bukan batas untuk semua nilai." },
        ],
      },
      latihan: ["sql-15-13"],
    },
    {
      title: "Bentuk sebarannya seperti apa?",
      topik: "histogram, WIDTH_BUCKET",
      isi: [
        `<p>Median dan simpangan baku hanya dua angka. Direktur ingin melihat bentuknya: berapa pesanan di bawah 250 ribu, berapa di 250 sampai 500 ribu, dan seterusnya. Hitungan per rentang yang sama lebar disebut <b>histogram</b>, dan tiap rentang sering disebut ember (<i>bucket</i>).</p>
<p><code>width_bucket(nilai, bawah, atas, banyak)</code> membagi rentang dari bawah sampai atas menjadi sekian ember sama lebar, lalu menjawab nilai itu masuk ember nomor berapa.</p>`,
        { sql: "select nilai,\n       width_bucket(nilai, 0, 2000000, 8) as ember\nfrom (values (0), (249999), (250000), (1999999), (2000000), (-5)) as t(nilai);",
          note: "Delapan ember selebar 250.000. Batas bawah masuk ke embernya, batas atas tidak: 250.000 sudah ember 2. Di bawah rentang menjadi ember 0, dan mulai 2.000.000 menjadi ember 9 (banyak + 1)." },
        { sql: `${NILAI}\nselect (width_bucket(nilai, 0, 2000000, 8) - 1) * 250000 as mulai_dari,\n       count(*) as pesanan,\n       repeat('#', (count(*) / 100)::int) as batang\nfrom nilai\ngroup by width_bucket(nilai, 0, 2000000, 8)\norder by mulai_dari;`,
          note: "<code>repeat('#', n)</code> mengulang tanda # sebanyak n kali, sehingga menjadi batang sederhana. Satu tanda berarti 100 pesanan (sisanya dibuang). Kebanyakan pesanan bernilai kecil, dan hanya sedikit yang bernilai besar. Baris 2.000.000 menampung semua yang di atasnya: 107 pesanan, sampai 5.212.900." },
        `<p>Bentuk berekor inilah yang membuat rata-rata (481.612) lebih besar daripada median (358.700).</p>
<p>Ember yang kosong tidak muncul, karena tidak ada barisnya. Kalau semua rentang harus tampil, buat deretnya dengan <code>generate_series</code> lalu <code>LEFT JOIN</code>, seperti deret tanggal di <a href="#sql-08">bab CTE</a>. Untuk rentang yang tidak sama lebar, <code>width_bucket(nilai, array[0, 100000, 500000])</code> menerima daftar batas bawah yang sudah terurut.</p>`,
      ],
      cek: {
        q: "Dengan <code>width_bucket(x, 0, 100, 10)</code>, ke ember mana x = 100?",
        opsi: [
          { t: "Ember 10, ember terakhir", kenapa: "Batas atas tidak termasuk di ember terakhir." },
          { t: "Ember 11", benar: true, kenapa: "Nilai yang sama dengan atau di atas batas atas mendapat nomor banyak + 1." },
          { t: "Error karena di luar rentang", kenapa: "Di luar rentang tidak error. Hasilnya ember 0 atau banyak + 1." },
        ],
      },
      latihan: ["sql-15-14"],
    },
    {
      title: "Pesanan mana yang kebesaran?",
      topik: "pencilan, kuartil, IQR",
      isi: [
        `<p>Bagian keuangan ingin memeriksa pesanan yang nilainya jauh dari kebiasaan. "Jauh" harus punya angka. Aturan yang lazim memakai <b>jarak antarkuartil</b> (<i>interquartile range</i>, disingkat IQR): selisih kuartil ketiga dan kuartil pertama, yaitu lebar separuh data yang di tengah.</p>
<p>Nilai di atas Q3 + 1,5 × IQR, atau di bawah Q1 − 1,5 × IQR, ditandai sebagai <b>pencilan</b> (<i>outlier</i>). Untuk delapan pesanan: Q1 = 146.100 dan Q3 = 417.650, jadi IQR = 271.550 dan batas atasnya 417.650 + 1,5 × 271.550 = 824.975. Hanya 104490 (1.234.500) yang melewatinya.</p>`,
        { sql: `${NILAI},\nbatas as (\n  select percentile_cont(0.25) within group (order by nilai) as q1,\n         percentile_cont(0.75) within group (order by nilai) as q3\n  from nilai\n  ${DELAPAN}\n)\nselect n.order_id, n.nilai, b.q3 + 1.5 * (b.q3 - b.q1) as batas_atas\nfrom nilai n\ncross join batas b\nwhere n.order_id between 104487 and 104494\n  and n.nilai > b.q3 + 1.5 * (b.q3 - b.q1);`,
          note: "CTE <code>batas</code> berisi satu baris, lalu ditempelkan ke setiap pesanan dengan <code>cross join</code>." },
        `<p>Di seluruh data, Q1 = 173.750, Q3 = 663.500, batas atas 1.398.125, dan 487 pesanan di atasnya. Batas bawahnya negatif, jadi tidak ada pencilan bawah.</p>
<p><b>Pencilan bukan berarti salah.</b> Pesanan besar bisa saja sah. Tandanya berarti "lihat dulu", bukan "hapus". Jangan membuang baris dari laporan hanya karena aturan ini. Kenapa tidak memakai rata-rata ditambah sekian simpangan baku? Karena pencilan itu sendiri ikut membesarkan rata-rata dan simpangan bakunya, sedangkan kuartil hampir tidak terpengaruh. Angka 1,5 adalah kebiasaan. Kalau hasilnya terlalu banyak, angka 3 dipakai untuk pencilan yang ekstrem.</p>`,
      ],
      cek: {
        q: "Q1 = 10, Q3 = 30. Nilai mana yang pertama sudah dihitung pencilan atas dengan aturan 1,5 × IQR?",
        opsi: [
          { t: "46, karena lebih dari 1,5 × 30 = 45", kenapa: "Pengalinya IQR (20), ditambahkan ke Q3, bukan dikalikan ke Q3." },
          { t: "31, karena lebih dari Q3", kenapa: "Di atas Q3 baru berarti masuk seperempat teratas, belum jauh." },
          { t: "61, karena batas atasnya 30 + 1,5 × 20 = 60", benar: true, kenapa: "IQR 20, jadi batas atas 60 dan nilai di atasnya pencilan." },
        ],
      },
      latihan: ["sql-15-15"],
    },
    {
      title: "Berapa pelanggan berbeda di tabel raksasa?",
      topik: "APPROX_COUNT_DISTINCT",
      isi: [
        `<p>Di toko kita, menghitung pelanggan yang pernah memesan itu mudah: <code>count(distinct customer_id)</code>.</p>`,
        { sql: "select count(*) as pesanan,\n       count(distinct customer_id) as pelanggan\nfrom app.orders;", note: "12.007 pesanan dari 1.410 pelanggan, selesai seketika." },
        `<p>Misalkan ada tabel yang mencatat setiap klik pengunjung, isinya ratusan juta baris. Di sana <code>COUNT(DISTINCT)</code> mahal: database harus mengingat setiap nilai berbeda yang sudah dilihat. Kalau memorinya habis, catatan itu ditulis ke berkas sementara di disk, yang jauh lebih lambat. Kalau pertanyaannya "kira-kira berapa pengunjung bulan ini", angka perkiraan sudah cukup.</p>
<p>SQL Server 2019 ke atas, Azure SQL, dan Fabric punya <code>APPROX_COUNT_DISTINCT</code>:</p>
<pre class="code">-- T-SQL
SELECT APPROX_COUNT_DISTINCT(customer_id) AS pelanggan_kira_kira
FROM web_events;</pre>
<p>Ia memakai memori jauh lebih sedikit. Dokumentasi Microsoft menjamin selisih paling banyak 2 persen dengan peluang 97 persen. Artinya sesekali bisa meleset lebih dari itu. PostgreSQL yang kamu pakai di sini tidak punya fungsi bernama itu, jadi contoh ini untuk dibaca.</p>
<div class="tw"><table class="t"><tr><th>Dipakai untuk</th><th>Hitungan</th></tr>
<tr><td>Tagihan, komisi, pencocokan dengan keuangan</td><td><code>COUNT(DISTINCT)</code>, harus persis</td></tr>
<tr><td>Grafik pemantauan, penjelajahan data besar</td><td>Perkiraan boleh, tulis bahwa itu perkiraan</td></tr></table></div>
<aside class="jebak"><p><b>Jumlah pelanggan unik tidak bisa dijumlahkan.</b> Pelanggan yang memesan di Januari dan Februari terhitung di kedua bulan. Itu sebabnya subtotal pada <code>ROLLUP</code> dengan <code>count(distinct …)</code> dihitung ulang dari baris asli, dan bisa lebih kecil daripada jumlah rinciannya. Itu benar, bukan bug.</p></aside>`,
      ],
      cek: {
        q: "Laporan komisi agen dibayar per pelanggan unik yang dilayani. Hitungan mana yang pantas?",
        opsi: [
          { t: "<code>APPROX_COUNT_DISTINCT</code>, karena lebih hemat", kenapa: "Selisih sekian persen berarti uang yang dibayarkan salah." },
          { t: "<code>COUNT(DISTINCT)</code>, karena harus persis", benar: true, kenapa: "Angka yang menjadi dasar pembayaran tidak boleh perkiraan." },
          { t: "<code>COUNT(*)</code>, karena paling cepat", kenapa: "Itu menghitung baris layanan, bukan pelanggan berbeda." },
        ],
      },
      latihan: ["sql-15-16"],
    },
  ],
  jebakan: [
    "<code>coalesce(kolom, 'TOTAL')</code> ikut melabeli NULL data. Pakai <code>GROUPING()</code>.",
    "Urutan kolom di <code>ROLLUP</code> menentukan subtotal yang muncul.",
    "<code>PIVOT</code> mengelompokkan menurut semua kolom sumber yang tidak disebut, sedangkan <code>UNPIVOT</code> membuang NULL.",
    "<code>ORDER BY</code> di ujung query tidak mengurutkan isi <code>string_agg</code>.",
    "Rata-rata bisa jauh dari yang biasa terjadi. Periksa median.",
    "Pencilan adalah tanda untuk diperiksa, bukan untuk dihapus.",
  ],
  perintah: [
    { kelompok: "Ringkasan bertingkat", bentuk: "GROUP BY ROLLUP (a, b)", arti: "Rincian, subtotal a, dan total. Kolom dibuang dari kanan." },
    { bentuk: "GROUP BY CUBE (a, b)", arti: "Semua kombinasi: 2 pangkat jumlah kolom." },
    { bentuk: "GROUP BY GROUPING SETS ((a), (b), ())", arti: "Hanya ringkasan yang disebut. () berarti total." },
    { bentuk: "GROUPING(a)\nGROUPING(a, b)", arti: "1 kalau kolom itu diringkas di baris ini. Dengan dua kolom: bit, yang kanan bernilai 1." },
    { kelompok: "Menyambung dan memecah", bentuk: "STRING_AGG(teks, ', ' ORDER BY kolom)", arti: "Menyambung teks sekelompok baris. Tanpa ORDER BY urutannya tidak dijamin." },
    { bentuk: "ARRAY_AGG(kolom ORDER BY kolom)", arti: "Mengumpulkan menjadi array, NULL ikut." },
    { bentuk: "cardinality(a)\n(a)[1]", arti: "Banyak isi array, dan isi pertama." },
    { bentuk: "FROM UNNEST(array) WITH ORDINALITY AS t(nilai, nomor)", arti: "Array menjadi baris, dengan nomor urut." },
    { bentuk: "FROM tabel, UNNEST(array['x','y'], array[tabel.x, tabel.y]) AS t(label, nilai)", arti: "Unpivot: dua kolom menjadi dua baris." },
    { kelompok: "Statistik", bentuk: "PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY kolom)", arti: "Median, dihitung di antara dua nilai kalau perlu." },
    { bentuk: "PERCENTILE_DISC(0.9) WITHIN GROUP (ORDER BY kolom)", arti: "Persentil berupa nilai yang benar-benar ada." },
    { bentuk: "MODE() WITHIN GROUP (ORDER BY kolom)", arti: "Nilai tersering." },
    { bentuk: "STDDEV_SAMP(x), STDDEV_POP(x), VARIANCE(x)", arti: "Sebaran: simpangan baku sampel, populasi, dan varians sampel." },
    { bentuk: "WIDTH_BUCKET(x, bawah, atas, n)", arti: "Nomor ember 1 sampai n. 0 dan n+1 untuk di luar rentang." },
    { kelompok: "SQL Server (T-SQL)", bentuk: "PIVOT (COUNT(kolom) FOR kolom_sebar IN ([a], [b])) AS p", arti: "Baris menjadi kolom. Daftar kolom diketik.", lain: true },
    { bentuk: "UNPIVOT (nilai FOR nama IN (a, b)) AS u", arti: "Kolom menjadi baris. NULL dibuang.", lain: true },
    { bentuk: "STRING_AGG(teks, ', ') WITHIN GROUP (ORDER BY kolom)", arti: "Bentuk SQL Server, 2017 ke atas.", lain: true },
    { bentuk: "PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY x) OVER (PARTITION BY k)", arti: "Di SQL Server wajib dengan OVER.", lain: true },
    { bentuk: "STDEV(x), STDEVP(x), VAR(x), VARP(x)", arti: "Simpangan baku dan varians di SQL Server.", lain: true },
    { bentuk: "APPROX_COUNT_DISTINCT(kolom)", arti: "Perkiraan jumlah nilai berbeda, SQL Server 2019 ke atas.", lain: true },
  ],
  tsql: [
    { pg: "string_agg(nama, ', ' order by nama)", tsql: "STRING_AGG(nama, ', ') WITHIN GROUP (ORDER BY nama)", note: "SQL Server 2017 ke atas." },
    { pg: "grouping(island, province)", tsql: "GROUPING_ID(island, province)", note: "GROUPING() di SQL Server hanya menerima satu kolom." },
    { pg: "percentile_cont(0.5) within group (order by x)", tsql: "PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY x) OVER ()", note: "SQL Server menuntut OVER, sehingga hasilnya berulang di tiap baris." },
    { pg: "percentile_cont(0.5) ..., percentile_cont(0.95) ...", tsql: "MEDIAN(x), QUANTILE(0.95, x)", note: "Hanya di Fabric Data Warehouse. SQL Server dan Azure SQL Database tidak punya keduanya." },
    { pg: "group by island, province", tsql: "GROUP BY ALL", note: "Hanya di Fabric Data Warehouse: mengelompokkan menurut semua kolom SELECT yang bukan agregat. Menambah satu kolom di SELECT ikut mengubah kelompoknya." },
    { pg: "count(*) filter (where channel = 'web')", tsql: "COUNT(CASE WHEN channel = 'web' THEN 1 END), atau PIVOT", note: "PIVOT mengelompokkan menurut kolom sisa." },
    { pg: "stddev_samp(x)", tsql: "STDEV(x)", note: "Ejaannya satu D." },
  ],
  summary: [
    "<code>ROLLUP</code> untuk tingkatan, <code>CUBE</code> untuk semua kombinasi, <code>GROUPING SETS</code> untuk yang dipilih sendiri.",
    "NULL buatan ringkasan dikenali dengan <code>GROUPING()</code>.",
    "Pivot: satu kolom hasil ditulis untuk setiap nilai, lewat <code>FILTER</code>, <code>CASE</code>, atau <code>PIVOT</code>.",
    "<code>string_agg</code> untuk dibaca manusia, <code>array_agg</code> untuk diolah lagi, <code>unnest</code> untuk memecah.",
    "Median dan persentil tahan terhadap beberapa nilai raksasa, rata-rata tidak.",
    "Simpangan baku menjawab seberapa seragam, histogram menunjukkan bentuknya, IQR menandai pencilan.",
  ],
  sumber: [
    { judul: "PostgreSQL: GROUPING SETS, CUBE, ROLLUP", url: "https://www.postgresql.org/docs/18/queries-table-expressions.html" },
    { judul: "PostgreSQL: fungsi agregasi", url: "https://www.postgresql.org/docs/18/functions-aggregate.html" },
    { judul: "PostgreSQL: width_bucket", url: "https://www.postgresql.org/docs/18/functions-math.html" },
    { judul: "SQL Server: PIVOT dan UNPIVOT", url: "https://learn.microsoft.com/en-us/sql/t-sql/queries/from-using-pivot-and-unpivot?view=sql-server-ver17" },
    { judul: "SQL Server: PERCENTILE_CONT", url: "https://learn.microsoft.com/en-us/sql/t-sql/functions/percentile-cont-transact-sql?view=sql-server-ver17" },
    { judul: "Fabric Data Warehouse: fungsi analitik dan agregat", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/analytical-functions" },
    { judul: "SQL Server: APPROX_COUNT_DISTINCT", url: "https://learn.microsoft.com/en-us/sql/t-sql/functions/approx-count-distinct-transact-sql?view=sql-server-ver17" },
    { judul: "NIST: batas pencilan dengan jarak antarkuartil", url: "https://www.itl.nist.gov/div898/handbook/prc/section1/prc16.htm" },
  ],
  drills,
};
