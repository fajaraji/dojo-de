// Bab 4 Data Modeling: membangun tabel fakta (lookup surrogate key, point-in-time join SCD2, unknown member,
// accumulating snapshot, mart ringkasan bulanan, rekonsiliasi ke sumber).
// Kasus: delapan pesanan Sabtu 21 September 2024 masuk ke tabel fakta.
// Setiap latihan dijalankan di transaksi yang dibatalkan, jadi dimensi dan fakta dibuat ulang di setup setiap contoh dan soal.

// Dimensi dari bab model-03, disalin persis dari solusi soal build di sana (model-03-04, -07, -13).
import { drills, DIMS, STALE_PRODUCT, FACT_ORDER_LINE, FACT_FULFILLMENT, NEW_MILESTONES, MERGE_FULFILLMENT, MART, WITH_ORDER_LINE, WITH_FULFILLMENT } from "./soal/model-04.js";

const DELAPAN = "between 104487 and 104494";

// Skenario bagian lookup: produk 71 seolah belum dimuat ke dimensi.
const TANPA_71 = `${DIMS}\ndelete from dw.dim_product where product_id = 71;`;

const HITUNG_8 = (join) => `select count(*) as baris,
       count(*) filter (where p.product_sk is null) as tanpa_kunci,
       sum(oi.qty * oi.unit_price - oi.discount) as nilai_barang
from app.order_items as oi
${join} dw.dim_product as p on p.product_id = oi.product_id
where oi.order_id ${DELAPAN};`;

const MV = `create schema mart;
create materialized view mart.sales_monthly_mv as
select d.year, d.month, count(distinct f.order_id) as order_count,
       sum(f.net_amount) as net_amount
from dw.fact_order_line as f
join dw.dim_date as d on d.date_key = f.order_date_key
group by d.year, d.month;`;

const BARIS_BUATAN = `insert into dw.fact_order_line (order_id, line_no, order_date_key, customer_sk,
       product_sk, qty, gross_amount, discount, net_amount)
values (999001, 1, 20251031, -1, -1, 1, 100000, 0, 100000);`;

export default {
  id: "model-04",
  part: "model",
  title: "Membangun tabel fakta",
  topik: "lookup surrogate key, point-in-time join, jenis tabel fakta, sifat measure, data terlambat, mart, dan rekonsiliasi",
  lead: "Delapan pesanan hari Sabtu harus masuk ke gudang data, dan totalnya harus sama persis dengan aplikasi. Di bab ini kamu memuatnya ke tabel fakta, mencari kunci dimensi yang tepat, mencocokkan hasilnya dengan sumber, lalu menyusun ringkasan bulanan.",
  minutes: 160,
  goals: [
    "Menetapkan grain tabel fakta sebagai kalimat sebelum menulis SQL, lalu mempelajari data sumbernya dengan query.",
    "Mengisi tabel fakta dengan mencari surrogate key dimensi lewat JOIN, termasuk versi SCD tipe 2 yang berlaku pada tanggal kejadian.",
    "Mengarahkan baris yang dimensinya tidak ditemukan ke unknown member (-1), supaya total tetap cocok dengan sumber.",
    "Membangun transaction fact table, accumulating snapshot yang diperbarui saat tonggak baru terjadi, dan mart ringkasan bulanan.",
    "Memeriksa hasil muatan dengan membandingkan jumlah baris dan total angka ke sumber, lalu memilih tabel atau materialized view untuk mart.",
    "Memuat ulang tanpa dobel, menangani fakta yang datang terlambat, dan menyimpan angka dalam mata uang asing.",
    "Membangun periodic snapshot dan factless fact table, serta membedakan measure additive, semi-additive, dan non-additive.",
  ],
  terms: [
    { term: "lookup surrogate key", def: "Langkah mencari surrogate key dimensi untuk setiap baris fakta, dengan JOIN dari natural key di sumber ke natural key di tabel dimensi." },
    { term: "point-in-time join", def: "JOIN ke dimensi SCD tipe 2 yang memilih versi yang berlaku pada tanggal kejadian, dengan syarat tanggal kejadian <code>between valid_from and valid_to</code>." },
    { term: "late arriving dimension", def: "Keadaan ketika baris fakta sudah datang, tetapi anggota dimensinya belum dimuat ke tabel dimensi. Salah satu cara menanganinya: baris fakta itu sementara diarahkan ke unknown member." },
    { term: "tonggak", def: "Tahap penting dalam perjalanan sebuah proses, misalnya pesanan dibuat, dikirim, dan diterima. Di accumulating snapshot, setiap tonggak punya kolom tanggal sendiri. Dalam bahasa Inggris disebut <i>milestone</i>." },
    { term: "late arriving fact", def: "Fakta yang baru tiba sesudah waktunya, misalnya pesanan bulan lalu yang dimuat bulan ini. Kunci dimensinya dicari pada tanggal kejadian." },
    { term: "rekonsiliasi", def: "Pemeriksaan bahwa hasil muatan cocok dengan sumbernya: jumlah baris, total setiap angka, dan tidak ada kunci kosong atau baris dobel." },
  ],
  introduces: [],
  sections: [
    {
      title: "Delapan pesanan, berapa baris?",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Finance team, chat</b><p>Load Saturday's eight orders into the warehouse. We need sales by the city the customer lived in at the time, and the totals must match the app.</p></blockquote>
<p><i>At the time</i> berarti kota saat memesan, bukan kota sekarang. <i>Must match</i> berarti angkamu akan dibandingkan dengan aplikasi. Inilah delapan pesanannya, Sabtu 21 September 2024:</p>`,
        { tabel: `select o.order_id, c.full_name, o.status, count(*) as baris_isi,\n       sum(oi.qty * oi.unit_price - oi.discount) as nilai_barang\nfrom app.orders as o\njoin app.customers as c on c.customer_id = o.customer_id\njoin app.order_items as oi on oi.order_id = o.order_id\nwhere o.order_id ${DELAPAN}\ngroup by o.order_id, c.full_name, o.status\norder by o.order_id`, judul: "Delapan pesanan", kolom: ["Pesanan", "Pelanggan", "Status", "Baris isi", "Nilai barang"] },
        `<p>Sebelum menulis SQL, jawab dulu: satu baris di tabel fakta mewakili apa? Jawaban berupa kalimat itu adalah <b>grain</b>. Keuangan bisa bertanya sampai ke produk, jadi grain-nya "1 baris = 1 produk di 1 pesanan". Delapan pesanan itu menjadi 14 baris, dengan total nilai barang 3.061.200. Dua angka ini kunci jawabanmu.</p>
<p>Proses lain punya grain lain, jadi tabelnya juga lain:</p>
<div class="tw"><table class="t"><tr><th>Tabel</th><th>1 baris mewakili</th><th>Sumber (seluruh data)</th></tr>
<tr><td><code>dw.fact_order_line</code></td><td>1 produk di 1 pesanan</td><td><code>app.order_items</code>, 28.495 baris</td></tr>
<tr><td><code>dw.fact_payment</code></td><td>1 transaksi pembayaran</td><td><code>app.payments</code>, 11.715 baris</td></tr>
<tr><td><code>dw.fact_fulfillment</code></td><td>1 pesanan, dari dibuat sampai diterima</td><td><code>app.orders</code>, 12.007 baris</td></tr></table></div>
<p>Dua yang pertama adalah <b>transaction fact table</b> (satu baris per kejadian), yang ketiga <b>accumulating snapshot</b> (satu baris yang dilengkapi seiring perjalanan). Kolom pembentuk grain, di sini <code>(order_id, line_no)</code>, dijadikan PRIMARY KEY, supaya database menolak baris dobel.</p>`,
      ],
      cek: {
        q: "Rekanmu membuat tabel fakta dengan grain 1 baris = 1 pesanan, lalu keuangan bertanya penjualan per merek. Apa masalahnya?",
        opsi: [
          { t: "Satu pesanan bisa berisi beberapa merek, jadi nilainya tidak bisa dipecah", benar: true, kenapa: "Rinciannya sudah hilang saat dimuat. Grain yang lebih rinci masih bisa diringkas, tetapi tidak sebaliknya." },
          { t: "Tidak ada, merek tinggal ditambahkan sebagai kolom di fakta", kenapa: "Pesanan 104490 berisi tiga macam barang, jadi satu kolom merek tidak cukup." },
          { t: "Tabelnya jadi terlalu besar, karena tiap pesanan punya baris sendiri", kenapa: "Grain per pesanan justru lebih sedikit barisnya. Masalahnya rincian yang hilang." },
        ],
      },
      latihan: ["model-04-01"],
    },
    {
      title: "Sumber hanya tahu nomor produk",
      isi: [
        `<p>Tabel fakta menyimpan surrogate key, sedangkan <code>app.order_items</code> hanya punya <code>product_id</code>. Jadi setiap baris harus ditukar kuncinya lewat JOIN ke dimensi. Langkah ini disebut <b>lookup surrogate key</b> (<i>lookup</i> = mencari): <code>product_id</code> ke <code>dw.dim_product</code>, tanggal pesan ke <code>full_date</code> di <code>dw.dim_date</code>.</p>
<p>Sekarang andaikan produk 71 belum masuk ke dimensi produk, padahal ada di dua pesanan kita. Bandingkan dua jenis JOIN:</p>`,
        { judul: "Produk 71 belum ada di dimensi", banding: [
          { nama: "JOIN biasa", setup: TANPA_71, sql: HITUNG_8("join"), t: "<p>Hanya 12 baris dengan nilai 2.469.600. Dua baris hilang tanpa pesan apa pun, dan total tidak lagi cocok dengan aplikasi.</p>" },
          { nama: "LEFT JOIN", setup: TANPA_71, sql: HITUNG_8("left join"), t: "<p>Tetap 14 baris dan 3.061.200. Dua baris tidak punya kunci, dan itu terlihat.</p>" },
        ] },
        `<p>Kunci yang kosong diarahkan ke unknown member dengan <code>coalesce(p.product_sk, -1)</code>. Laporan menampilkannya sebagai "Produk tidak diketahui".</p>
<p>Keadaan tadi punya nama: <b>late arriving dimension</b>, yaitu baris fakta sudah datang tetapi anggota dimensinya belum dimuat. Baris -1 hanya tempat menunggu: setelah dimensinya diperbarui, kuncinya diganti dengan yang benar. Dokumentasi Microsoft Fabric menyebut cara lain kalau nomornya pasti benar: langsung buat baris dimensi yang baru berisi natural key itu (<i>inferred member</i>, anggota yang diduga), lalu lengkapi belakangan.</p>
<p>Di soal nanti skenarionya lebih besar: dimensi produk seolah terakhir dimuat 31 Mei 2025, sehingga 5 produk yang dijual mulai Juni belum ada, dan 216 baris fakta mendapat -1.</p>
<details class="lanjut"><summary>Dimensi yang dipakai contoh bab ini</summary><p>Ketiga dimensi dari bab membangun dimensi dibuat ulang otomatis sebelum setiap contoh, dengan tambahan: <code>dw.dim_date</code> mendapat baris <code>date_key</code> -1 'Belum terjadi' (bertanggal 9999-12-31, karena <code>full_date</code> wajib diisi), dan <code>dw.dim_customer</code> mendapat baris <code>customer_sk</code> -1 (<code>dw.dim_product</code> sudah punya). Kolom <code>customer_sk</code> memakai <code>generated always</code>, jadi nilai -1 dimasukkan dengan <code>overriding system value</code>, seperti di <a href="#model-03">bab 15</a>.</p></details>
<p><code>date_key</code> bisa saja dihitung dengan <code>to_char(o.order_ts, 'YYYYMMDD')::integer</code>. JOIN ke dimensi tanggal lebih aman: tanggal di luar 2024–2025 mendapat -1, bukan kunci tanpa pasangan.</p>`,
      ],
      cek: {
        q: "Muatan semalam berisi 40 baris berkunci -1 di <code>product_sk</code>. Pagi ini dimensi produk sudah diperbarui. Apa yang harus terjadi dengan baris itu?",
        opsi: [
          { t: "Kuncinya diganti dengan yang benar", benar: true, kenapa: "-1 hanya penampung sementara. Tanpa perbaikan, penjualan itu selamanya tercatat di produk tidak diketahui." },
          { t: "Dibiarkan, karena totalnya sudah cocok", kenapa: "Total keseluruhan cocok, tetapi laporan per produk dan per merek tetap salah." },
          { t: "Dihapus, lalu dianggap tidak pernah ada", kenapa: "Penjualannya nyata. Menghapusnya membuat total berbeda dari aplikasi." },
        ],
      },
      latihan: ["model-04-04"],
    },
    {
      title: "Eko tercatat di kota mana?",
      isi: [
        `<p>Kunci pelanggan lebih rumit. Di bab membangun dimensi, Eko Harahap (nomor 1305) punya tiga baris di <code>dw.dim_customer</code>. Kalau pesanan 104487 digabung hanya lewat <code>customer_id</code>:</p>`,
        { setup: DIMS, sql: "select o.order_id, c.customer_sk, c.city_name, c.segment,\n       c.valid_from, c.valid_to\nfrom app.orders as o\njoin dw.dim_customer as c on c.customer_id = o.customer_id\nwhere o.order_id = 104487\norder by c.valid_from;", note: "Satu pesanan menjadi tiga baris. Kalau ini masuk ke tabel fakta, nilai barang Eko terhitung tiga kali." },
        `<p>Untuk delapan pesanan, cara yang sama menghasilkan 26 baris, bukan 14. Yang benar hanya versi yang berlaku pada tanggal pesanan, yaitu 21 September 2024. JOIN dengan syarat tanggal seperti ini disebut <b>point-in-time join</b>:</p>`,
        { setup: DIMS, sql: "select o.order_id, c.customer_sk, c.city_name, c.segment\nfrom app.orders as o\nleft join dw.dim_customer as c\n  on c.customer_id = o.customer_id\n and o.order_ts::date between c.valid_from and c.valid_to\nwhere o.order_id between 104487 and 104494\norder by o.order_id;", note: "Delapan baris, satu per pesanan. Eko tercatat di Tangerang, Reguler." },
        `<p>Rentang versi tidak tumpang tindih dan tidak bercelah, jadi setiap pesanan menemukan tepat satu versi.</p>
<p>Godaan lain adalah memakai <code>is_current</code>. Eko akan tercatat di Banjarmasin, kota yang baru ia tempati lima bulan sesudahnya. Di seluruh data, 6.987 baris isi pesanan (milik 2.952 pesanan) jatuh di versi yang sekarang bukan versi terbaru.</p>
<p>Dokumentasi Microsoft Fabric menyarankan mengambil versi terbaru saat memuat fakta. Saran itu cocok untuk muatan rutin yang dijalankan berkala, dengan dimensi diproses lebih dulu: fakta yang baru terjadi memang cocok dengan versi terbaru. Muatanmu memuat riwayat hampir dua tahun sekaligus, jadi syarat tanggal diperlukan.</p>
<p>Setelah <code>customer_sk</code> yang benar tersimpan, laporan cukup JOIN lewat <code>customer_sk</code>.</p>`,
      ],
      cek: {
        q: "Laporan per kota yang dibuat tahun lalu memakai <code>join … and c.is_current</code>. Hari ini banyak pelanggan pindah. Apa yang terjadi saat laporan itu dijalankan ulang?",
        opsi: [
          { t: "Penjualan lama ikut pindah ke kota baru", benar: true, kenapa: "is_current selalu menunjuk keadaan hari ini, jadi angka masa lalu berubah walaupun penjualannya tidak." },
          { t: "Barisnya berlipat sebanyak jumlah versi", kenapa: "is_current menyisakan satu versi per pelanggan, jadi tidak ada yang berlipat." },
          { t: "Angkanya tetap, karena penjualan lama sudah selesai", kenapa: "Kotanya dibaca dari dimensi saat query dijalankan, dan versi yang dipilih sudah berganti." },
        ],
      },
      latihan: ["model-04-02", "model-04-05"],
    },
    {
      title: "Muat, lalu cocokkan dengan sumber",
      isi: [
        `<p>Semua bahan sudah ada: buat tabel dengan PRIMARY KEY sesuai grain dan REFERENCES ke setiap dimensi, lalu satu INSERT … SELECT.</p>
<pre class="sql"><code>${FACT_ORDER_LINE.replace(/</g, "&lt;")}</code></pre>
<p>JOIN ke <code>app.orders</code> tetap JOIN biasa. Tabel itu bukan dimensi, melainkan sumber tanggal dan pelanggan, dan foreign key menjamin setiap baris isi punya pesanan.</p>
<p>Kolom <code>order_id</code> dan <code>line_no</code> adalah degenerate dimension: tanpa tabel dimensi, tetapi berguna untuk melacak baris ke pesanannya. Measure-nya <code>qty</code>, <code>gross_amount</code> (qty × harga satuan), <code>discount</code>, dan <code>net_amount</code> (gross dikurangi potongan), semuanya additive. <code>net_amount</code> disimpan supaya semua laporan memakai rumus yang sama. Harga satuan dan persen diskon tidak disimpan, karena non-additive: hitung di laporan dari jumlahnya, yaitu <code>sum(gross_amount) / sum(qty)</code> dan <code>sum(discount) / sum(gross_amount)</code>. Ongkos kirim juga tidak masuk, karena grain-nya per pesanan.</p>
<p>Sekarang jangan langsung percaya. Bandingkan hasilnya dengan sumber:</p>`,
        { setup: WITH_ORDER_LINE, sql: "select 'fakta' as asal, count(*) as baris,\n       sum(net_amount) as nilai_bersih\nfrom dw.fact_order_line\nwhere order_id between 104487 and 104494\nunion all\nselect 'sumber', count(*), sum(qty * unit_price - discount)\nfrom app.order_items\nwhere order_id between 104487 and 104494;", note: "Jumlah baris dan nilainya sama, jadi tidak ada baris yang hilang atau berlipat waktu dimuat." },
        `<p>Pemeriksaan ini disebut <b>rekonsiliasi</b>. Yang diperiksa ada empat: jumlah baris, total setiap measure, tidak ada kunci NULL (dan jumlah baris -1 diketahui), serta grain yang unik. Baris lebih banyak dari sumber berarti ada JOIN yang melipatgandakan. Lebih sedikit berarti ada JOIN yang membuang.</p>
<p>Setelah delapan pesanan cocok, jalankan tanpa <code>where</code>: 28.495 baris, jumlah <code>qty</code> 41.206, nilai bersih Rp 5.782.717.000, sama di kedua sisi, dan tidak ada kunci -1 karena dimensinya lengkap.</p>`,
      ],
      cek: {
        q: "Total nilai bersih di fakta sama dengan sumber, tetapi jumlah barisnya 3 lebih banyak. Apa yang paling perlu dicurigai?",
        opsi: [
          { t: "Ada baris berlipat yang nilainya nol", benar: true, kenapa: "Total saja tidak cukup. Jumlah baris dan keunikan grain menangkap kesalahan yang tidak mengubah jumlah uang." },
          { t: "Tidak apa-apa, yang penting uangnya cocok", kenapa: "Laporan jumlah baris atau jumlah barang bisa tetap salah. Cari asal ketiga baris itu." },
          { t: "JOIN biasa membuang tiga baris", kenapa: "Membuang baris akan membuat jumlahnya lebih sedikit, bukan lebih banyak." },
        ],
      },
      latihan: ["model-04-06", "model-04-12"],
    },
    {
      title: "Muatannya terjalankan dua kali",
      isi: [
        `<p>Jadwal semalam rupanya berjalan dua kali. Untuk tabel faktamu, muatan kedua mencoba memasukkan pesanan yang sudah ada:</p>`,
        { setup: WITH_ORDER_LINE, sql: "insert into dw.fact_order_line\nselect * from dw.fact_order_line\nwhere order_id = 104487;", galat: "23505" },
        `<p>PRIMARY KEY menyelamatkanmu: barisnya ditolak, bukan digandakan. Tetapi muatan yang baik harus bisa diulang tanpa gagal dan tanpa dobel, atau <b>idempoten</b>. Cara pertama, lewati yang sudah ada:</p>`,
        { setup: WITH_ORDER_LINE, sql: "insert into dw.fact_order_line\nselect * from dw.fact_order_line\nwhere order_id between 104487 and 104494\non conflict (order_id, line_no) do nothing;\n\nselect count(*) as baris, sum(net_amount) as nilai_bersih\nfrom dw.fact_order_line\nwhere order_id between 104487 and 104494;", note: "Tetap 14 baris dan 3.061.200. DO NOTHING tidak memperbarui baris yang nilainya sudah berubah di sumber; untuk itu pakai DO UPDATE." },
        `<p>Cara kedua, ganti satu periode penuh: hapus barisnya, lalu muat lagi dari sumber. Ini cocok kalau sumber bisa menghapus atau mengubah baris:</p>`,
        { setup: WITH_ORDER_LINE, sql: "delete from dw.fact_order_line\nwhere order_date_key = 20240921;\n\ninsert into dw.fact_order_line (order_id, line_no, order_date_key,\n       customer_sk, product_sk, qty, gross_amount, discount, net_amount)\nselect oi.order_id, oi.line_no, 20240921, -1, -1, oi.qty,\n       oi.qty * oi.unit_price, oi.discount,\n       oi.qty * oi.unit_price - oi.discount\nfrom app.order_items as oi\njoin app.orders as o on o.order_id = oi.order_id\nwhere o.order_ts >= '2024-09-21' and o.order_ts < '2024-09-22';\n\nselect count(*) as baris, count(distinct order_id) as pesanan\nfrom dw.fact_order_line\nwhere order_date_key = 20240921;", note: "19 pesanan hari itu, tanpa dobel berapa kali pun dijalankan. Kunci dimensi di contoh ini sengaja -1 supaya pendek; muatan sungguhan memakai lookup yang sama seperti sebelumnya." },
        `<p>Hapus dan muat harus dijalankan sebagai satu kesatuan: keduanya berhasil, atau keduanya batal. Kalau terpisah dan muatan gagal sesudah penghapusan, hari itu kosong di laporan.</p>`,
      ],
      cek: {
        q: "Muatan harian memakai <code>insert … select</code> ke tabel fakta tanpa primary key, lalu dijalankan ulang setelah gagal di tengah jalan. Apa risikonya?",
        opsi: [
          { t: "Sebagian baris masuk dua kali tanpa pesan apa pun", benar: true, kenapa: "Tanpa kunci, database tidak tahu barisnya sudah ada. Pakai kunci dengan ON CONFLICT, atau hapus periode lalu muat ulang." },
          { t: "Database menolak muatan kedua", kenapa: "Yang menolak baris dobel adalah PRIMARY KEY atau UNIQUE, dan tabel ini tidak punya." },
          { t: "Baris lama otomatis tertimpa", kenapa: "INSERT hanya menambah baris baru. Mengganti baris lama harus diminta lewat UPDATE, MERGE, atau ON CONFLICT DO UPDATE." },
        ],
      },
      latihan: ["model-04-18", "model-04-19"],
    },
    {
      title: "Pesanan bulan lalu baru datang hari ini",
      isi: [
        `<p>Awal November masuk kiriman susulan <code>raw.orders_batch2</code>. Sebagian isinya pesanan baru, dan sebagian bertanggal Oktober:</p>`,
        { sql: "select to_char(b.order_ts, 'YYYY-MM') as bulan, count(*) as pesanan_baru\nfrom raw.orders_batch2 as b\nleft join app.orders as o on o.order_id = b.order_id\nwhere o.order_id is null\ngroup by to_char(b.order_ts, 'YYYY-MM')\norder by bulan;", note: "40 pesanan bulan Oktober datang sesudah bulan itu lewat." },
        `<p>Fakta yang datang sesudah waktunya disebut <b>late arriving fact</b> (fakta yang datang terlambat). Dua hal harus dijaga. Pertama, kunci dimensinya dicari pada <b>tanggal kejadian</b>, bukan tanggal muat. Andaikan sebuah pesanan Eko bertanggal 1 Februari 2025 baru tiba hari ini:</p>`,
        { setup: DIMS, sql: "select c.city_name as kota_pada_tanggal_pesan,\n       k.city_name as kota_versi_terbaru\nfrom dw.dim_customer as c\njoin dw.dim_customer as k\n  on k.customer_id = c.customer_id and k.is_current\nwhere c.customer_id = 1305\n  and date '2025-02-01' between c.valid_from and c.valid_to;", note: "Pesanan itu milik Tangerang, walaupun saat dimuat Eko sudah di Banjarmasin." },
        `<p>Kedua, ringkasan yang sudah dibuat untuk Oktober menjadi basi. Mart bulan itu harus dihitung ulang, dan orang yang sudah menerima angka Oktober perlu tahu angkanya berubah. Muatan yang hanya mengambil "data hari ini" berdasarkan tanggal pesanan akan melewatkan baris-baris ini; saring berdasarkan waktu baris itu berubah atau tiba (di berkas ini <code>updated_at</code>).</p>
<p>Bandingkan dengan late arriving <i>dimension</i> tadi: di sana faktanya tepat waktu dan dimensinya yang tertinggal.</p>`,
      ],
      cek: {
        q: "Penjualan tanggal 30 September baru tiba 3 Oktober. Versi pelanggan mana yang dipakai?",
        opsi: [
          { t: "Versi yang berlaku pada 30 September", benar: true, kenapa: "Fakta mencatat keadaan saat kejadian, bukan saat barisnya dimuat." },
          { t: "Versi yang berlaku pada 3 Oktober", kenapa: "Kalau pelanggan pindah di antaranya, penjualan tercatat di kota yang salah." },
          { t: "Versi pertama pelanggan itu", kenapa: "Versi pertama bisa jauh lebih lama daripada tanggal kejadian." },
        ],
      },
      latihan: ["model-04-20", "model-04-21"],
    },
    {
      title: "Uangnya masuk lewat berapa transaksi?",
      isi: [
        `<p>Keuangan lalu bertanya soal uang. Kolom pembayaran tidak bisa ditempel ke tabel tadi, karena satu pesanan bisa dibayar beberapa kali. Pesanan 104491 milik Hendra dibayar dua kali:</p>`,
        { sql: "select order_id, method, amount, status\nfrom app.payments\nwhere order_id between 104487 and 104494\norder by order_id, payment_id;", note: "Sembilan baris untuk delapan pesanan. Delapan transaksi success senilai 2.988.300, dan satu refunded 156.900 (pesanan 104492 yang dibatalkan)." },
        `<p>Di seluruh data, 11.261 pesanan punya satu pembayaran, 227 punya dua, dan 519 tidak punya sama sekali. Alasan 519 itu tidak diketahui dari data.</p>
<p>Karena itu pembayaran menjadi tabel fakta sendiri, <code>dw.fact_payment</code>, dengan <code>payment_id</code> sebagai kunci utama. Pelanggannya diambil lewat <code>app.orders</code>, tetapi versinya dicari pada <code>paid_ts</code>, karena itulah tanggal kejadian di proses ini. Delapan pesanan kita dibayar di hari yang sama. Di seluruh data, 2.228 pembayaran terjadi di tanggal lain, paling jauh 10 hari, dan untuk 6 di antaranya versi pelanggannya jadi berbeda.</p>
<p>Kolom <code>method</code> dan <code>status</code> disimpan langsung sebagai teks supaya contohnya sederhana. Di gudang data besar, keduanya cocok digabung menjadi junk dimension. Status refunded berarti uang dikembalikan karena pesanan dibatalkan (menurut kamus data): 234 baris, sedangkan success 11.481.</p>`,
      ],
      cek: {
        q: "Rekanmu menggabungkan <code>app.order_items</code> dan <code>app.payments</code> lewat <code>order_id</code> menjadi satu tabel fakta. Apa yang terjadi pada pesanan 104491, yang berisi 2 baris barang dan 2 pembayaran?",
        opsi: [
          { t: "Muncul 4 baris, sehingga nilai barang dan uangnya berlipat", benar: true, kenapa: "Setiap baris barang cocok dengan setiap pembayaran. Dua proses dengan grain berbeda harus dipisah." },
          { t: "Muncul 2 baris, barang dipasangkan dengan pembayaran secara berurutan", kenapa: "JOIN tidak memasangkan berurutan. Semua pasangan yang cocok dikeluarkan." },
          { t: "Muncul 1 baris berisi totalnya", kenapa: "JOIN tidak menjumlahkan apa pun. Itu tugas GROUP BY." },
        ],
      },
      latihan: ["model-04-13"],
    },
    {
      title: "Satu pesanan dibayar dalam dolar",
      isi: [
        `<p>TokoKita berencana menerima pembayaran dari luar negeri. Data berikut tiruan, begitu juga kursnya (harga satu mata uang dalam mata uang lain):</p>`,
        { sql: "with bayar (order_id, tanggal, mata_uang, jumlah) as (\n  values (1, date '2025-10-01', 'IDR', 150000),\n         (2, date '2025-10-01', 'USD', 10),\n         (3, date '2025-10-02', 'USD', 10)\n),\nkurs (tanggal, mata_uang, ke_idr) as (\n  values (date '2025-10-01', 'IDR', 1),\n         (date '2025-10-01', 'USD', 16000),\n         (date '2025-10-02', 'USD', 16200)\n)\nselect b.order_id, b.mata_uang, b.jumlah, k.ke_idr,\n       b.jumlah * k.ke_idr as jumlah_idr\nfrom bayar as b\njoin kurs as k\n  on k.mata_uang = b.mata_uang and k.tanggal = b.tanggal\norder by b.order_id;", note: "Dua pembayaran 10 dolar bernilai rupiah berbeda karena tanggalnya berbeda." },
        `<p>Menjumlah kolom <code>jumlah</code> memberi 150.020, angka yang mencampur rupiah dan dolar. Kimball menyarankan menyimpan dua kolom untuk setiap angka uang: jumlah dalam mata uang aslinya, dan jumlah dalam satu mata uang baku (di sini rupiah), dihitung saat memuat dengan aturan kurs yang disepakati. Mata uang aslinya disimpan sebagai dimensi.</p>
<p>Simpan hasil konversinya di tabel fakta. Kalau laporan mengonversi dengan kurs hari ini, angka bulan lalu berubah setiap hari. Jumlah dalam mata uang asli hanya boleh dijumlah di dalam satu mata uang.</p>`,
      ],
      cek: {
        q: "Laporan penjualan tahun lalu mengalikan dolar dengan kurs hari ini. Apa yang terjadi saat laporan yang sama dibuka minggu depan?",
        opsi: [
          { t: "Angka tahun lalu berubah walaupun penjualannya tidak", benar: true, kenapa: "Kursnya dibaca saat laporan dijalankan. Simpan nilai rupiah berdasarkan kurs pada tanggal kejadian." },
          { t: "Angkanya tetap, karena penjualan sudah selesai", kenapa: "Penjualannya tetap, tetapi pengalinya tidak." },
          { t: "Database menolak mengalikan dua mata uang", kenapa: "Bagi database, keduanya hanya angka." },
        ],
      },
      latihan: ["model-04-22"],
    },
    {
      title: "Sampai mana paketnya?",
      isi: [
        `<p>Tim gudang ingin tahu berapa hari dari pesan sampai diterima. Tanggalnya tersebar di tiga tabel. Untuk pertanyaan begini, accumulating snapshot mengumpulkan perjalanan satu pesanan di satu baris. Setiap tahap, atau <b>tonggak</b>, punya kolom kunci tanggal sendiri: pesan, kirim, terima, dan pengembalian pertama. Keempatnya merujuk ke <code>dw.dim_date</code> (role-playing).</p>`,
        { setup: WITH_FULFILLMENT, sql: "select order_id, shipped_date_key, delivered_date_key,\n       returned_date_key, days_to_ship, days_in_transit, days_to_deliver\nfrom dw.fact_fulfillment\nwhere order_id between 104487 and 104494\norder by order_id;", note: "104492 dibatalkan, jadi tiga tonggaknya -1. Hanya 104488 dan 104494 yang punya tanggal pengembalian." },
        `<p>Tonggak yang belum terjadi mendapat -1 ('Belum terjadi'), tetapi durasinya dibiarkan NULL. Durasi dihitung dengan mengurangi dua tanggal (<code>date - date</code> menghasilkan jumlah hari). Lihat <code>days_in_transit</code>: tujuh pesanan yang sampai berjumlah 16 hari, rata-rata 2,29. Kalau 104492 diisi 0, rata-ratanya turun menjadi 2, padahal tidak ada barang yang lebih cepat. AVG melewati NULL.</p>
<p>Di seluruh data ada 11.247 pengiriman; 11.198 pesanan sudah diterima dan 809 belum. Ini asalnya:</p>`,
        { sql: "select o.status,\n       count(*) as pesanan,\n       count(s.order_id) as sudah_dikirim,\n       count(s.delivered_ts) as sudah_diterima\nfrom app.orders as o\nleft join app.shipments as s on s.order_id = o.order_id\ngroup by o.status\norder by o.status;", note: "760 pesanan tanpa pengiriman (747 cancelled, 13 processing), ditambah 49 pesanan shipped yang masih di jalan." },
        `<p>Data pengembalian punya 370 baris milik 319 pesanan, semuanya berstatus returned, 1 sampai 8 hari setelah diterima. Ada 51 pesanan dengan lebih dari satu baris pengembalian. Tanggalnya kebetulan sama, tetapi aturan "tanggal pertama" tetap ditulis supaya hasilnya pasti.</p>`,
      ],
      cek: {
        q: "Laporan rata-rata hari di jalan dibuat dengan <code>coalesce(days_in_transit, 0)</code>. Apa dampaknya?",
        opsi: [
          { t: "Rata-ratanya terlalu kecil", benar: true, kenapa: "Pesanan yang belum sampai ikut dihitung sebagai 0 hari, seolah diterima pada hari yang sama." },
          { t: "Rata-ratanya terlalu besar", kenapa: "Angka 0 lebih kecil dari durasi mana pun yang wajar, jadi rata-rata tertarik ke bawah." },
          { t: "Sama saja, karena AVG mengabaikan nol", kenapa: "AVG mengabaikan NULL, bukan nol." },
        ],
      },
      latihan: ["model-04-14", "model-04-11", "model-04-07"],
    },
    {
      title: "Paketnya baru sampai, barisnya bagaimana?",
      isi: [
        `<p>Perjalanan delapan pesanan kita sudah berakhir semua, satu di antaranya karena batal. Jadi sekarang pakai dua pesanan akhir Oktober 2025. Pada 1 November, pesanan 111920 diterima dan 111983 diserahkan ke kurir.</p>
<p>Baris transaction fact table ditulis sekali, dan hanya diubah untuk memperbaiki kesalahan. Baris accumulating snapshot justru <b>diperbarui</b> saat tonggak berikutnya terjadi: kunci -1 diganti tanggal sungguhan, dan durasinya terisi.</p>
<p>Perintah yang cocok adalah MERGE. Sumbernya query yang menghitung ulang semua pesanan dari tabel aplikasi, sama dengan yang kamu tulis untuk mengisi tabel ini pertama kali di soal bagian sebelumnya:</p>`,
        { setup: `${WITH_FULFILLMENT}\n${NEW_MILESTONES}`, sql: `${MERGE_FULFILLMENT}\n\nselect order_id, shipped_date_key, delivered_date_key,\n       days_to_ship, days_in_transit, days_to_deliver\nfrom dw.fact_fulfillment\nwhere order_id in (111920, 111983)\norder by order_id;`, note: "111920 sekarang punya tanggal terima 20251101 dan 4 hari di jalan. 111983 punya tanggal kirim, tetapi tanggal terimanya masih -1." },
        `<p>Cara membacanya: kalau nomor pesanannya sudah ada (<code>when matched</code>), barisnya diperbarui. Kalau belum (<code>when not matched</code>), barisnya ditambahkan. Karena isinya selalu dihitung dari sumber, MERGE ini idempoten: dijalankan dua kali, hasilnya sama.</p>
<p>Kelemahannya, ia menulis ulang 12.007 baris walaupun hanya dua yang berubah. Untuk tabel besar, tambahkan syarat di <code>when matched</code> supaya hanya baris yang tonggaknya berubah yang ditulis.</p>`,
      ],
      cek: {
        q: "Rekanmu memperbarui snapshot dengan INSERT baris baru setiap kali ada tonggak, dan tabelnya tanpa PRIMARY KEY. Apa yang terjadi pada pesanan 111920?",
        opsi: [
          { t: "Ia punya dua baris dan terhitung dua kali", benar: true, kenapa: "Grain-nya 1 baris = 1 pesanan. Tahap baru harus mengisi kolom di baris yang sudah ada." },
          { t: "Baris lamanya otomatis terganti", kenapa: "INSERT hanya menambah. Penggantian harus diminta lewat UPDATE atau MERGE." },
          { t: "Tidak masalah, itu cara menyimpan riwayat", kenapa: "Accumulating snapshot menyimpan riwayat di kolom tanggalnya, bukan di baris tambahan." },
        ],
      },
      latihan: ["model-04-15", "model-04-08"],
    },
    {
      title: "Berapa pelanggan Gold di akhir setiap bulan?",
      isi: [
        `<p>Tim pemasaran ingin memantau pelanggan Gold bulan demi bulan. Tidak ada "kejadian" untuk dicatat: yang diminta keadaan pada akhir tiap periode. Bentuk tabel faktanya <b>periodic snapshot</b>, satu baris per periode per anggota, diisi setiap akhir periode. Di sini satu baris per bulan per segmen:</p>`,
        { sql: "create schema dw;\ncreate table dw.fact_segment_month as\nselect snapshot_date, segment, count(*) as pelanggan\nfrom raw.customer_snapshot\ngroup by snapshot_date, segment;\n\nselect snapshot_date, pelanggan\nfrom dw.fact_segment_month\nwhere segment = 'Gold'\norder by snapshot_date;", note: "Sepuluh baris, satu per akhir bulan. CREATE TABLE … AS membuat tabel langsung dari hasil query." },
        `<p>Angka ini <b>semi-additive</b>: pada satu tanggal boleh dijumlah antar segmen, tetapi tidak antar tanggal. Bandingkan tiga cara meringkas sepuluh bulan:</p>`,
        { sql: "select sum(pelanggan) as dijumlah_antar_bulan,\n       round(avg(pelanggan), 1) as rata_rata,\n       max(pelanggan) filter (where snapshot_date = '2025-10-31') as akhir_periode\nfrom (select snapshot_date, count(*) as pelanggan\n      from raw.customer_snapshot\n      where segment = 'Gold'\n      group by snapshot_date) as bulanan;", note: "1.291 tidak berarti apa-apa. 129,1 adalah rata-rata per akhir bulan, dan 144 adalah keadaan di akhir Oktober." },
        `<div class="tw"><table class="t"><tr><th>Sifat</th><th>Boleh dijumlah</th><th>Contoh</th></tr>
<tr><td>additive</td><td>menurut dimensi apa pun</td><td>nilai bersih, jumlah barang</td></tr>
<tr><td>semi-additive</td><td>menurut sebagian, biasanya tidak antar waktu</td><td>saldo, stok, pelanggan per akhir bulan</td></tr>
<tr><td>non-additive</td><td>tidak sama sekali</td><td>persen potongan, harga satuan, pelanggan berbeda</td></tr></table></div>`,
      ],
      cek: {
        q: "Tabel saldo poin pelanggan berisi satu baris per pelanggan per hari. Direktur minta \"total poin bulan Oktober yang masih beredar\". Apa yang kamu ambil?",
        opsi: [
          { t: "Saldo semua pelanggan pada 31 Oktober, lalu dijumlah", benar: true, kenapa: "Antar pelanggan boleh dijumlah pada satu tanggal. Antar tanggal tidak." },
          { t: "Semua baris Oktober dijumlah", kenapa: "Poin yang sama terhitung sampai 31 kali." },
          { t: "Rata-rata seluruh baris Oktober", kenapa: "Hasilnya rata-rata saldo satu pelanggan, bukan total poin beredar." },
        ],
      },
      latihan: ["model-04-23", "model-04-24"],
    },
    {
      title: "Siapa melihat produk di situs, tetapi tidak membelinya di sana?",
      isi: [
        `<p>Tim pemasaran punya catatan aktivitas situs, <code>raw.web_events</code>. Tiap baris hanya mencatat bahwa sesuatu terjadi: pelanggan, waktu, jenis, halaman. Tidak ada angka uang atau jumlah. Tabel fakta tanpa measure seperti ini disebut <b>factless fact table</b>, dan angkanya didapat dengan menghitung baris:</p>`,
        { sql: "select event_type, count(*) as kejadian,\n       count(distinct customer_id) as pelanggan\nfrom raw.web_events\ngroup by event_type\norder by kejadian desc;", note: "Dari 450 pelanggan yang membuka situs, 338 tercatat membeli di sana (<code>purchase</code>)." },
        `<p>Yang menarik sering kali justru yang tidak terjadi. Ini pelanggan yang membuka halaman produk (alamatnya diawali <code>/produk/</code>), tetapi tidak punya satu pun baris <code>purchase</code>:</p>`,
        { sql: "select customer_id,\n       count(*) filter (where event_type = 'view' and page like '/produk/%') as produk_dilihat\nfrom raw.web_events\ngroup by customer_id\nhaving count(*) filter (where event_type = 'purchase') = 0\n   and count(*) filter (where event_type = 'view' and page like '/produk/%') > 0\norder by produk_dilihat desc, customer_id\nlimit 5;", note: "Seluruhnya 107 pelanggan." },
        `<aside class="jebak"><p><b>Jangan sebut mereka "tidak pernah membeli".</b> Tabel ini hanya tahu yang tercatat di situs selama September dan Oktober 2025. Dari 107 pelanggan itu, 104 punya pesanan di <code>app.orders</code>. Kalau tim pemasaran mengirimi mereka pesan "ayo belanja pertama kali", hampir semuanya salah alamat.</p></aside>`,
        `<p>Bentuk factless yang lain mencatat cakupan, misalnya satu baris per produk per hari selama ia sedang dipromosikan, walaupun tidak laku. Dengan membandingkannya dengan fakta penjualan, kamu bisa menemukan produk yang dipromosikan tetapi tidak terjual. Dari tabel penjualan saja, produk seperti itu tidak terlihat karena tidak punya baris.</p>`,
      ],
      cek: {
        q: "Sekolah ingin tahu siswa yang terdaftar di sebuah kelas tetapi tidak pernah hadir. Tabel kehadiran hanya mencatat yang hadir. Apa yang dibutuhkan?",
        opsi: [
          { t: "Tabel pendaftaran sebagai factless, dibandingkan dengan kehadiran", benar: true, kenapa: "Yang tidak terjadi hanya bisa ditemukan kalau ada daftar tentang apa yang seharusnya mungkin terjadi." },
          { t: "Menghitung baris kehadiran per siswa", kenapa: "Siswa yang tidak pernah hadir tidak punya baris sama sekali, jadi tidak muncul di hitungan." },
          { t: "Kolom nilai di tabel kehadiran", kenapa: "Kolom tambahan tidak membuat baris untuk siswa yang tidak hadir." },
        ],
      },
      latihan: ["model-04-25", "model-04-26"],
    },
    {
      title: "Direktur minta angka per bulan",
      isi: [
        `<p>Direktur tidak mau 14 baris. Ia mau satu baris per bulan: jumlah pesanan, pelanggan, barang, nilai kotor, potongan, dan nilai bersih. Ringkasan seperti ini ditaruh di data mart, <code>mart.sales_monthly</code>, dengan bulan dari <code>dw.dim_date</code>. Delapan pesanan kita ada di dalam baris September 2024:</p>`,
        { setup: `${WITH_ORDER_LINE}\n${MART}`, sql: "select *\nfrom mart.sales_monthly\nwhere year = 2024 and month = 9;", note: "516 pesanan bernilai bersih 252.576.500. Pesanan yang kemudian dibatalkan ikut, sama seperti di tabel fakta. Uang yang benar-benar diterima ada di dw.fact_payment." },
        `<p>Hati-hati dengan <code>customer_count</code>. Hitung <code>count(distinct c.customer_id)</code> dari dimensi, bukan <code>customer_sk</code>: di Februari, April, dan September 2025 masing-masing satu pelanggan berganti versi di tengah bulan. Angka ini juga non-additive: 22 angka bulanan dijumlahkan menjadi 8.885, padahal pelanggan berbeda hanya 1.410.</p>
<h3>Disimpan sebagai apa?</h3>
<p>Selain tabel, mart bisa berupa materialized view (<code>create materialized view … as select …</code>). Coba tambah satu baris fakta buatan bertanggal 31 Oktober 2025 setelah mart dibuat, lalu bandingkan dengan view biasa:</p>`,
        { setup: WITH_ORDER_LINE, sql: `${MV}\ncreate view mart.sales_monthly_v as\nselect d.year, d.month, count(distinct f.order_id) as order_count,\n       sum(f.net_amount) as net_amount\nfrom dw.fact_order_line as f\njoin dw.dim_date as d on d.date_key = f.order_date_key\ngroup by d.year, d.month;\n${BARIS_BUATAN}\nselect 'materialized view' as sumber, order_count, net_amount\nfrom mart.sales_monthly_mv where year = 2025 and month = 10\nunion all\nselect 'view', order_count, net_amount\nfrom mart.sales_monthly_v where year = 2025 and month = 10;`, note: "View sudah 591 pesanan, materialized view masih 590." },
        { setup: WITH_ORDER_LINE, sql: `${MV}\n${BARIS_BUATAN}\nrefresh materialized view mart.sales_monthly_mv;\nselect order_count, net_amount\nfrom mart.sales_monthly_mv\nwhere year = 2025 and month = 10;`, note: "Sesudah REFRESH: 591 pesanan, dan nilai bersihnya bertambah Rp 100.000." },
        `<p>Menurut dokumentasi PostgreSQL, materialized view diisi saat dibuat dan baru berubah setelah <code>refresh materialized view</code>, yang menghitung ulang semuanya. Pilih itu kalau hitung ulang penuh setelah setiap muatan sudah cukup. Pilih tabel kalau kamu butuh PRIMARY KEY di <code>(year, month)</code>, atau ingin mengganti hanya bulan yang berubah dengan DELETE dan INSERT.</p>`,
      ],
      cek: {
        q: "Laporan tahunan menjumlahkan <code>customer_count</code> dari dua belas baris bulanan. Apa yang salah?",
        opsi: [
          { t: "Pelanggan yang sama terhitung lagi di bulan lain", benar: true, kenapa: "Jumlah pelanggan berbeda tidak bisa dijumlah antar bulan. Hitung ulang dari tabel fakta untuk setahun penuh." },
          { t: "Tidak ada, setiap bulan sudah memakai count(distinct)", kenapa: "Distinct hanya berlaku di dalam satu bulan. Orang yang sama muncul lagi di bulan lain." },
          { t: "Mart harus di-REFRESH dulu sebelum dijumlahkan", kenapa: "Data yang segar tetap memberi penjumlahan yang salah, karena masalahnya ada pada jenis angkanya." },
        ],
      },
      latihan: ["model-04-16", "model-04-10", "model-04-03"],
    },
  ],
  perintah: [
    { kelompok: "Mencari kunci dimensi", bentuk: "LEFT JOIN dim AS d ON d.natural_key = f.natural_key\n… COALESCE(d.kunci_sk, -1)", arti: "Menukar nomor sumber dengan surrogate key. Yang tidak ketemu diarahkan ke -1, bukan dibuang." },
    { bentuk: "LEFT JOIN dim AS d ON d.natural_key = f.natural_key\nAND f.tanggal BETWEEN d.valid_from AND d.valid_to", arti: "Point-in-time join: versi yang berlaku saat kejadian, juga untuk fakta yang datang terlambat." },
    { kelompok: "Memuat ulang tanpa dobel", bentuk: "INSERT INTO fakta SELECT …\nON CONFLICT (kunci1, kunci2) DO NOTHING", arti: "Melewati baris yang sudah ada. Butuh PRIMARY KEY atau UNIQUE pada kolom itu." },
    { bentuk: "DELETE FROM fakta WHERE periode = nilai;\nINSERT INTO fakta SELECT … WHERE periode = nilai;", arti: "Mengganti satu periode. Jalankan sebagai satu kesatuan." },
    { bentuk: "MERGE INTO fakta AS t USING sumber AS s ON t.kunci = s.kunci\nWHEN MATCHED THEN UPDATE SET …\nWHEN NOT MATCHED THEN INSERT (…) VALUES (…)", arti: "Memperbarui accumulating snapshot: baris lama diisi tonggaknya, baris baru ditambah." },
    { kelompok: "Memeriksa dan meringkas", bentuk: "SELECT COUNT(*), SUM(angka) FROM fakta\nUNION ALL\nSELECT COUNT(*), SUM(angka) FROM sumber", arti: "Rekonsiliasi: jumlah baris dan total harus sama." },
    { bentuk: "CREATE TABLE nama AS SELECT …", arti: "Membuat tabel dari hasil query, misalnya periodic snapshot. Tidak membawa PRIMARY KEY." },
    { bentuk: "CREATE MATERIALIZED VIEW nama AS SELECT …\nREFRESH MATERIALIZED VIEW nama", arti: "Ringkasan tersimpan yang baru berubah setelah REFRESH." },
  ],
  tsql: [
    { pg: "o.order_ts::date between c.valid_from and c.valid_to", tsql: "cast(o.order_ts as date) between c.valid_from and c.valid_to", note: "Di SQL Server, tanda :: tidak dipakai untuk mengubah tipe data (tanda itu punya arti lain di T-SQL); pakai CAST. Mengubah datetime ke date membuang jamnya, sama seperti di PostgreSQL." },
    { pg: "s.delivered_ts::date - s.shipped_ts::date", tsql: "datediff(day, s.shipped_ts, s.delivered_ts)", note: "Menurut dokumentasi, DATEDIFF menghitung berapa batas hari yang dilewati antara dua nilai, dan hasilnya int. Karena yang dihitung batas tengah malam, hasilnya sama dengan selisih dua tanggal setelah jamnya dibuang. Di PostgreSQL, date dikurangi date menghasilkan jumlah hari (integer)." },
    { pg: "to_char(d, 'YYYYMMDD')::integer", tsql: "convert(int, convert(char(8), d, 112))", note: "Gaya 112 di CONVERT adalah format ISO yyyyMMdd, misalnya 20251031. Cara lain tanpa teks: datepart(year, d) * 10000 + datepart(month, d) * 100 + datepart(day, d)." },
    { pg: "insert into dw.dim_customer (customer_sk, …) overriding system value values (-1, …)", tsql: "set identity_insert dw.dim_customer on; insert into dw.dim_customer (customer_sk, …) values (-1, …); set identity_insert dw.dim_customer off;", note: "Kolom IDENTITY hanya bisa diisi sendiri setelah SET IDENTITY_INSERT ON, dan INSERT-nya wajib memakai daftar kolom. Dalam satu sesi, hanya satu tabel yang boleh dalam keadaan ON." },
    { pg: "merge into dw.fact_fulfillment as t using (…) as src on … when matched then update set … when not matched then insert …;", tsql: "merge dw.fact_fulfillment as t using (…) as src on … when matched then update set … when not matched by target then insert … ;", note: "MERGE di SQL Server wajib diakhiri titik koma (kalau tidak, muncul error 10713). BY TARGET boleh ditulis atau tidak. Dokumentasi menyarankan menghindari tabel dengan columnstore index sebagai tujuan MERGE; untuk tabel seperti itu, perbarui dulu tabel bantu biasa, lalu DELETE dan INSERT per kelompok." },
    { pg: "primary key (order_id, line_no)", tsql: "primary key nonclustered (order_id, line_no); create clustered columnstore index cci_fact_order_line on dw.fact_order_line;", note: "Menurut dokumentasi, columnstore index adalah bentuk standar untuk menyimpan dan membaca tabel fakta besar: data disimpan per kolom, dengan kompresi dan percepatan query sampai 10 kali. Clustered columnstore index menyimpan seluruh tabel dan mencakup semua kolom. PRIMARY KEY di SQL Server bawaannya CLUSTERED, jadi di sini ditulis NONCLUSTERED. Tabel dengan columnstore index tetap boleh punya primary key, unique, dan foreign key; constraint itu dijaga dengan index biasa (rowstore). Daftar jenis index bawaan di dokumentasi PostgreSQL (B-tree, Hash, GiST, SP-GiST, GIN, BRIN) tidak memuat columnstore." },
    { pg: "create materialized view … ; refresh materialized view …", tsql: "create view mart.sales_monthly_v with schemabinding as select …, count_big(*) as baris from … group by …; create unique clustered index ix_sales_monthly on mart.sales_monthly_v (year, month);", note: "Padanan terdekat adalah indexed view. Index pertama wajib unique clustered, view wajib WITH SCHEMABINDING, dan kalau ada GROUP BY wajib ada COUNT_BIG(*). Banyak bentuk dilarang, antara lain COUNT (pakai COUNT_BIG), AVG, MIN, MAX, SELECT DISTINCT, LEFT JOIN, CTE, dan subquery. Berbeda dengan PostgreSQL, indexed view ikut diperbarui setiap kali tabel dasarnya diubah, tanpa REFRESH, dan dokumentasi memperingatkan bahwa ini bisa memperlambat INSERT, UPDATE, dan DELETE." },
  ],
  summary: [
    "Tulis grain sebagai kalimat dulu. Kunci utama tabel fakta adalah kolom pembentuk grain, sehingga baris dobel langsung ditolak.",
    "Pelajari sumber dengan query sebelum memuat: berapa baris, berapa yang tahapnya belum terjadi, berapa yang punya dua pembayaran.",
    "Lookup surrogate key dengan LEFT JOIN dari natural key, lalu <code>coalesce(…, -1)</code> untuk unknown member. JOIN biasa membuang baris dan membuat total tidak cocok.",
    "Untuk SCD tipe 2, pakai point-in-time join: <code>tanggal_kejadian between valid_from and valid_to</code>. Setelah itu laporan cukup JOIN lewat surrogate key.",
    "Simpan measure additive dan nomor pelacak (degenerate dimension); hitung rasio dan harga satuan di laporan dari jumlahnya.",
    "Accumulating snapshot punya satu kunci tanggal per tonggak (-1 kalau belum terjadi) dan durasi yang NULL sampai tonggaknya terjadi. Barisnya diperbarui, misalnya dengan MERGE dari sumber.",
    "Rekonsiliasi setiap muatan: jumlah baris, total measure, kunci kosong, dan grain unik dibandingkan dengan sumber.",
    "Mart bisa berupa tabel atau materialized view. Materialized view baru berubah setelah REFRESH; tabel memberi constraint dan muatan per periode.",
    "Muatan harus idempoten: ON CONFLICT, atau hapus satu periode lalu muat lagi sebagai satu kesatuan.",
    "Late arriving fact dicari kuncinya pada tanggal kejadian, dan ringkasan periode itu dihitung ulang.",
    "Uang disimpan dalam mata uang asli dan mata uang baku. Periodic snapshot semi-additive; factless dihitung barisnya.",
  ],
  drills,
};
