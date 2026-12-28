// Bab 2 Data Modeling: desain dimensional menurut metode Kimball.
// STAR membuat contoh star schema kecil dari data app.* di skema contoh (hanya hidup selama satu latihan).
import { drills, STAR } from "./soal/model-02.js";


// SNOW: produk dan kategori dipecah menjadi dua tabel dimensi (bentuk snowflake).
const SNOW = `${STAR}
create table contoh.dim_category as
select category_id, category_name, parent_id from app.categories;
create table contoh.dim_product_snow as
select product_id, sku, product_name, brand, category_id from app.products;`;

// Ringkasan per pulau dari dua tabel fakta, masing-masing sudah diringkas sendiri (drill across).
const DRILL = `${STAR}
create table contoh.jual_per_pulau as
select c.island, sum(f.net_amount) as nilai_bersih
from contoh.fact_sales f join contoh.dim_customer c on c.customer_id = f.customer_id
where f.order_id between 104487 and 104494
group by c.island;
create table contoh.uang_per_pulau as
select c.island, sum(f.amount) as uang_diterima
from contoh.fact_payment f join contoh.dim_customer c on c.customer_id = f.customer_id
where f.order_id between 104487 and 104494 and f.status = 'success'
group by c.island;`;

// Junk dimension: gabungan channel, status, dan pemakaian voucher di satu dimensi kecil.
const JUNK = `${STAR}
create table contoh.dim_info_pesanan as
select row_number() over (order by channel, status, pakai_voucher) as info_id, channel, status, pakai_voucher
from (select distinct channel, status,
             case when voucher_code is null then 'tidak' else 'ya' end as pakai_voucher
      from app.orders) x;
create table contoh.fact_order as
select o.order_id, d.info_id, o.shipping_fee
from app.orders o
join contoh.dim_info_pesanan d on d.channel = o.channel and d.status = o.status
 and d.pakai_voucher = case when o.voucher_code is null then 'tidak' else 'ya' end;`;

// Role-playing: satu dimensi tanggal dipakai untuk tanggal pesan dan tanggal kirim.
const PERAN = `create schema contoh;
create table contoh.dim_date as
select d::date as tanggal, to_char(d, 'YYYY-MM') as bulan,
       case when extract(isodow from d) >= 6 then 'akhir pekan' else 'hari kerja' end as jenis_hari
from generate_series(date '2024-01-01', date '2025-12-31', interval '1 day') d;
create table contoh.fact_kirim as
select o.order_id, o.order_ts::date as tgl_pesan, s.shipped_ts::date as tgl_kirim
from app.orders o join app.shipments s on s.order_id = o.order_id;`;

export default {
  id: "model-02",
  part: "model",
  title: "Desain dimensional (Kimball)",
  topik: "Grain, tabel fakta dan dimensi, star schema, sifat measure, jenis tabel fakta, bus matrix, galaxy schema, drill across",
  lead: "Direktur ingin satu tabel penjualan yang bisa menjawab tiga pertanyaannya sekaligus. Di bab ini kamu merancangnya dari delapan pesanan, mulai dari arti satu baris sampai angka mana yang boleh dijumlah.",
  minutes: 120,
  goals: [
    "Menjalankan empat langkah desain dimensional: pilih proses bisnis, tentukan grain, tentukan dimensi, tentukan fakta.",
    "Membedakan tabel fakta dan tabel dimensi, lalu membaca star schema dan snowflake schema.",
    "Mengenali measure additive, semi-additive, dan non-additive, dan menghitung measure non-additive dengan benar.",
    "Memilih jenis tabel fakta yang cocok: transaction, periodic snapshot, accumulating snapshot, atau factless.",
    "Membaca bus matrix dan menjelaskan kegunaan conformed dimension.",
    "Mengenali degenerate, junk, dan role-playing dimension, dan menggabungkan dua fakta dengan drill across.",
  ],
  terms: [
    { term: "star schema", def: "Susunan tabel dengan satu tabel fakta di tengah dan beberapa tabel dimensi di sekelilingnya. Setiap tabel dimensi terhubung langsung ke tabel fakta lewat satu kunci." },
    { term: "tabel fakta", def: "Tabel yang mencatat kejadian satu proses bisnis pada satu grain. Isinya kunci ke tabel dimensi dan kolom angka (measure)." },
    { term: "tabel dimensi", def: "Tabel yang berisi keterangan satu dimensi, misalnya produk atau pelanggan: satu baris per anggota, dengan banyak kolom teks untuk menyaring, mengelompokkan, dan memberi label." },
    { term: "desain dimensional", def: "Cara menyusun tabel di gudang data atau data mart menjadi tabel fakta dan tabel dimensi, supaya mudah ditanya dan diringkas. Rujukan yang banyak dipakai adalah buku Ralph Kimball, <i>The Data Warehouse Toolkit</i>." },
    { term: "proses bisnis", def: "Kegiatan rutin organisasi yang menghasilkan kejadian yang bisa diukur, misalnya menerima pesanan, menerima pembayaran, atau mengirim barang." },
    { term: "grain", def: "Arti tepat satu baris di sebuah tabel atau hasil query. Di desain dimensional, semua baris satu tabel fakta harus punya grain yang sama; di bab ini grain ditetapkan sebelum kolomnya dipilih." },
    { term: "dimensi", def: "Konteks sebuah kejadian: siapa, apa, di mana, dan kapan. Contohnya pelanggan, produk, dan tanggal." },
    { term: "measure", def: "Angka hasil pengukuran sebuah kejadian, disimpan di tabel fakta. Disebut juga fakta. Contohnya jumlah barang dan nilai bersih." },
    { term: "additive", def: "Measure yang boleh dijumlah menurut dimensi apa pun, misalnya jumlah barang terjual." },
    { term: "semi-additive", def: "Measure yang boleh dijumlah menurut sebagian dimensi saja, misalnya tidak boleh dijumlah antar periode waktu. Contohnya jumlah pelanggan pada tanggal potret, saldo, atau stok." },
    { term: "non-additive", def: "Measure yang tidak boleh dijumlah sama sekali, misalnya persentase, rasio, rata-rata, harga satuan, dan jumlah pelanggan unik." },
    { term: "snowflake schema", def: "Bentuk star schema yang tabel dimensinya dinormalisasi menjadi beberapa tabel, misalnya produk, lalu kategori, lalu kategori induk. Query butuh lebih banyak JOIN." },
    { term: "transaction fact table", def: "Tabel fakta dengan satu baris per kejadian, misalnya satu baris per produk di satu pesanan. Baris dicatat sekali saat kejadian terjadi." },
    { term: "periodic snapshot", def: "Tabel fakta dengan satu baris per anggota per periode tetap (hari, bulan), berisi keadaan pada akhir periode itu, misalnya stok per produk per akhir hari." },
    { term: "accumulating snapshot", def: "Tabel fakta dengan satu baris per perjalanan sebuah proses yang punya awal dan akhir jelas, misalnya satu pesanan dari dibuat sampai diterima. Punya beberapa kolom tanggal tahap, dan barisnya diperbarui setiap kali tahap berikutnya terjadi." },
    { term: "factless fact table", def: "Tabel fakta tanpa kolom angka. Setiap baris hanya mencatat bahwa sebuah kejadian terjadi; ringkasannya dihitung dengan COUNT." },
    { term: "galaxy schema", def: "Beberapa tabel fakta yang berbagi tabel dimensi yang sama, seperti beberapa bintang yang tersambung. Disebut juga <i>fact constellation</i>." },
    { term: "drill across", def: "Menggabungkan dua fakta: ringkas tiap tabel fakta sendiri-sendiri menurut label dimensi yang sama, baru jajarkan hasilnya." },
    { term: "degenerate dimension", def: "Keterangan yang dipakai seperti dimensi tetapi disimpan di tabel fakta tanpa tabel dimensi sendiri, misalnya nomor pesanan." },
    { term: "junk dimension", def: "Satu dimensi yang menampung kombinasi beberapa keterangan kecil, misalnya channel, status, dan memakai voucher." },
    { term: "role-playing dimension", def: "Satu tabel dimensi yang dipakai beberapa kali dengan arti berbeda, misalnya kalender untuk tanggal pesan dan tanggal kirim." },
    { term: "conformed dimension", def: "Tabel dimensi yang sama (kunci, kolom, dan isinya sama) yang dipakai oleh beberapa tabel fakta, sehingga hasil dari tabel-tabel fakta itu bisa dibandingkan berdampingan." },
    { term: "bus matrix", def: "Tabel perencanaan gudang data: setiap baris adalah satu proses bisnis, setiap kolom adalah satu dimensi, dan tanda X menunjukkan dimensi yang dipakai proses itu." },
  ],
  introduces: [],
  sections: [
    {
      title: "Tiga pertanyaan, berapa JOIN?",
      isi: [
        `<p>Pesan dari direktur masuk pagi ini:</p>
<blockquote class="tiket" lang="en"><b>Director, chat</b><p>I want net sales by product category, net sales by the customer's island, and our average discount rate. One sales table please, not five.</p></blockquote>
<p><i>Net sales</i> berarti nilai penjualan sesudah potongan, <i>by</i> berarti dikelompokkan menurut, dan <i>discount rate</i> berarti persentase potongan. Coba jawab pertanyaan pertama dan kedua untuk delapan pesanan Sabtu itu, langsung dari tabel aplikasi:</p>`,
        { sql: "select pk.category_name as kategori_induk, ci.island,\n       sum(oi.qty * oi.unit_price - oi.discount) as nilai_bersih\nfrom app.order_items oi\njoin app.orders o on o.order_id = oi.order_id\njoin app.customers cu on cu.customer_id = o.customer_id\njoin app.cities ci on ci.city_id = cu.city_id\njoin app.products p on p.product_id = oi.product_id\njoin app.categories k on k.category_id = p.category_id\njoin app.categories pk on pk.category_id = k.parent_id\nwhere oi.order_id between 104487 and 104494\ngroup by pk.category_name, ci.island\norder by nilai_bersih desc;",
          note: "Enam JOIN untuk satu angka per kategori induk dan pulau. Setiap analis harus menulisnya sama persis." },
        `<p>Tabel aplikasi dinormalisasi supaya penyimpanan aman, dan akibatnya pertanyaan sederhana jadi panjang. <b>Desain dimensional</b> adalah cara menyusun tabel di gudang data atau data mart supaya mudah ditanya dan diringkas. Rujukan yang banyak dipakai adalah buku <i>The Data Warehouse Toolkit</i> karya Ralph Kimball, yang juga dirujuk dokumentasi Microsoft Fabric.</p>
<p>Urutannya <b>empat langkah</b>:</p>
<ol class="alur"><li>Proses bisnis <small>apa yang dianalisis</small></li><li>Grain <small>arti satu baris</small></li><li>Dimensi <small>keterangannya</small></li><li>Fakta <small>angkanya</small></li></ol>
<p>Langkah pertama: <b>proses bisnis</b>, kegiatan rutin yang menghasilkan kejadian yang bisa diukur. Mulai dari prosesnya, bukan dari bentuk laporan yang diminta. Satu proses biasanya menjadi satu tabel.</p>
<div class="tw"><table class="t"><tr><th>Proses bisnis</th><th>Kejadian</th><th>Tabel sumber</th></tr>
<tr><td>Pemesanan</td><td>pelanggan memesan produk</td><td><code>app.orders</code>, <code>app.order_items</code></td></tr>
<tr><td>Pembayaran</td><td>uang diterima atau dikembalikan</td><td><code>app.payments</code></td></tr>
<tr><td>Pengiriman</td><td>barang diserahkan ke kurir, lalu diterima</td><td><code>app.shipments</code></td></tr>
<tr><td>Pengembalian</td><td>pelanggan mengembalikan barang</td><td><code>app.returns</code></td></tr>
<tr><td>Aktivitas di situs</td><td>melihat halaman, mencari, memasukkan ke keranjang, <i>checkout</i> (mulai menyelesaikan belanja), membeli</td><td><code>raw.web_events</code></td></tr></table></div>
<p>Pertanyaan direktur soal penjualan, jadi prosesnya pemesanan.</p>
<p>Desain dimensional hanya memakai dua jenis tabel. <b>Tabel fakta</b> mencatat kejadian beserta angkanya, misalnya "pesanan 100001 berisi 1 buah produk nomor 74 senilai Rp 31.900". <b>Tabel dimensi</b> berisi keterangan kejadian itu, misalnya nama produk, kategori, dan kota pelanggan.</p>`,
      ],
      cek: {
        q: "Kepala gudang minta laporan \"berapa lama paket sampai ke pembeli\". Proses bisnis mana yang kamu pilih?",
        opsi: [
          { t: "Pengiriman", benar: true, kenapa: "Kejadian yang diukur adalah paket berangkat dan diterima, dan itu dicatat di proses pengiriman." },
          { t: "Pemesanan, karena semua berawal dari pesanan", kenapa: "Pemesanan mencatat apa yang dibeli, bukan kapan paket berangkat dan sampai." },
          { t: "Belum bisa dipilih sebelum bentuk laporannya jadi", kenapa: "Proses bisnis dipilih dari kegiatan yang diukur. Bentuk laporan bisa berubah, kegiatannya tidak." },
        ],
      },
    },
    {
      title: "Satu baris itu satu apa?",
      isi: [
        `<p>Godaannya sekarang langsung memilih kolom. Tahan dulu, dan lihat pesanan ini, 104490 dan 104491. Ongkos kirimnya dicatat per pesanan, tetapi barangnya per produk:</p>`,
        { tabel: "select o.order_id, oi.line_no, p.product_name, oi.qty * oi.unit_price - oi.discount, o.shipping_fee from app.orders o join app.order_items oi on oi.order_id = o.order_id join app.products p on p.product_id = oi.product_id where o.order_id in (104490,104491) order by 1, 2",
          judul: "Isi dua pesanan", kolom: ["Pesanan", "Baris", "Produk", "Nilai bersih", "Ongkir pesanan"], sorot: [4, 5] },
        `<p>Ongkir 104491 hanya 9.000, tetapi muncul di dua baris. Menjumlahkan kolom itu memberi 18.000. Di seluruh delapan pesanan, ongkir aslinya 84.000, dan setelah ditempel ke baris produk:</p>`,
        { sql: "select sum(o.shipping_fee) as ongkir_grain_produk\nfrom app.orders o\njoin app.order_items oi on oi.order_id = o.order_id\nwhere o.order_id between 104487 and 104494;",
          note: "132.000. Di seluruh data, selisihnya lebih parah: Rp 151.132.000 menjadi Rp 358.691.000." },
        `<p>Kamu sudah mengenal <b>grain</b> dari bab agregasi: arti tepat satu baris. Di desain dimensional, grain ditulis sebagai kalimat <i>sebelum</i> satu kolom pun dipilih:</p>
<p><b>1 baris = 1 produk di dalam 1 pesanan.</b></p>
<p>Setiap kolom yang masuk harus cocok dengan kalimat itu. Nilai barang cocok. Ongkir tidak, karena ia milik pesanan.</p>
<p>Pilih grain paling rinci yang dicatat sistem sumber. Dari baris rinci, ringkasan apa pun bisa dibuat: per hari, per kota, per merek. Dari data yang sudah diringkas per bulan, rincian per hari tidak bisa dikembalikan. Dokumentasi Fabric menyebut tabel fakta transaksi biasanya menyimpan tingkat paling rinci yang mungkin.</p>`,
      ],
      cek: {
        q: "Usulan rekanmu: tabel berisi 1 baris = 1 kategori per bulan, karena direktur hanya minta per kategori. Apa risikonya?",
        opsi: [
          { t: "Tabelnya terlalu besar untuk dibuka", kenapa: "Ringkasan per kategori per bulan justru sangat kecil. Masalahnya ada pada apa yang hilang." },
          { t: "Pertanyaan per pulau atau per hari tidak bisa dijawab lagi", benar: true, kenapa: "Pulau dan tanggal sudah dilebur saat meringkas, dan angka ringkasan tidak bisa dipecah kembali." },
          { t: "Totalnya akan selalu lebih besar dari total aslinya", kenapa: "Meringkas dengan benar tidak menggandakan angka. Yang hilang adalah rinciannya." },
        ],
      },
      latihan: ["model-02-01", "model-02-12"],
    },
    {
      title: "Kolom apa yang boleh masuk?",
      isi: [
        `<p>Grain sudah diputuskan. Sekarang untuk setiap baris, tanyakan: siapa membeli, apa, kapan, dan berapa? Jawaban "siapa, apa, di mana, kapan" disebut <b>dimensi</b>. Angka yang diukur disebut <b>measure</b> (atau fakta).</p>
<p>Tabel yang mencatat kejadian beserta angkanya disebut <b>tabel fakta</b>. Contoh di bab ini memakai tabel tiruan <code>contoh.fact_sales</code>, dibuat dari data <code>app</code> sebelum query-mu dijalankan. Awalan <code>fact_</code> dan <code>dim_</code> hanya kebiasaan penamaan, bukan aturan PostgreSQL. Lihat pesanan 104490:</p>`,
        { setup: STAR, sql: "select *\nfrom contoh.fact_sales\nwhere order_id = 104490\norder by line_no;",
          note: "Tiga baris, satu per produk. Tidak ada nama produk atau nama pelanggan di sini, hanya kunci dan angka." },
        `<p>Sebelum melihat kolomnya, perhatikan bahwa tabel ini berbentuk "satu baris kejadian, dikelilingi kunci". Kolomnya terbagi dua:</p>
<ul><li><b>Kunci ke keterangan:</b> <code>customer_id</code>, <code>product_id</code>, dan <code>order_date</code> (tanggal pesanan). <code>order_id</code> dan <code>line_no</code> ikut disimpan supaya baris bisa dilacak ke pesanan asalnya.</li>
<li><b>Measure:</b> <code>qty</code> (jumlah barang), <code>gross_amount</code> (nilai kotor, qty × harga satuan), <code>discount</code> (potongan), dan <code>net_amount</code> (nilai bersih, sesudah potongan).</li></ul>
<p>Isinya 28.495 baris, sama dengan <code>app.order_items</code>, termasuk pesanan yang dibatalkan. Yang dicatat adalah kejadian memesan, dan pesanan batal tetap pernah dipesan. Laporan yang tidak ingin menghitungnya harus menyaringnya.</p>`,
      ],
      cek: {
        q: "Manajer ingin kolom <code>nama_kategori</code> ditambahkan ke <code>fact_sales</code> supaya \"sekalian\". Menurut pembagian di atas, di mana kolom itu seharusnya?",
        opsi: [
          { t: "Di tabel fakta, karena dipakai di setiap laporan", kenapa: "Sering dipakai bukan alasan. Teks itu akan terulang di puluhan ribu baris dan sulit diubah." },
          { t: "Di tabel keterangan produk, dicapai lewat product_id", benar: true, kenapa: "Kategori adalah keterangan tentang produk. Tabel fakta cukup menyimpan kuncinya." },
          { t: "Di kolom measure, karena ikut diukur", kenapa: "Measure adalah angka hasil pengukuran kejadian. Nama kategori adalah keterangan, bukan ukuran." },
        ],
      },
      latihan: ["model-02-15"],
    },
    {
      title: "Sekarang berapa JOIN?",
      isi: [
        `<p>Nama kategori dan pulau yang diminta direktur disimpan di <b>tabel dimensi</b>: satu baris per anggota, penuh kolom teks untuk menyaring dan memberi label. <code>contoh.dim_product</code> menyimpan nama produk, kategori (<code>category_name</code>), dan kategori induk (<code>parent_category_name</code>). <code>contoh.dim_customer</code> menyimpan nama, segmen, kota, provinsi, pulau, dan tanggal daftar. Isinya keadaan terbaru pelanggan, bukan keadaan saat pesanan dibuat.</p>
<p>Pola query-nya selalu sama: <code>FROM</code> tabel fakta, <code>JOIN</code> dimensi yang dibutuhkan, <code>GROUP BY</code> kolom dimensi, lalu <code>SUM</code> measure. Seperti ini untuk seluruh data:</p>`,
        { setup: STAR, sql: "select p.parent_category_name, c.island,\n       sum(f.qty) as barang,\n       sum(f.net_amount) as nilai_bersih\nfrom contoh.fact_sales f\njoin contoh.dim_product p on p.product_id = f.product_id\njoin contoh.dim_customer c on c.customer_id = f.customer_id\ngroup by p.parent_category_name, c.island\norder by nilai_bersih desc\nlimit 5;",
          note: "Dua dimensi, dua JOIN, dan setiap JOIN langsung ke tabel fakta." },
        `
<p>Berbeda dari tabel aplikasi, dimensi sengaja <i>tidak</i> dinormalisasi. Nama kategori terulang di banyak produk, dan itu murah: 150 produk lawan 28.495 baris fakta. Bandingkan dengan memecahnya:</p>`,
        { judul: "Dua bentuk dimensi produk, data yang sama", banding: [
          { nama: "Satu tabel dimensi", setup: STAR, sql: "select p.parent_category_name, c.island,\n       sum(f.net_amount) as nilai_bersih\nfrom contoh.fact_sales f\njoin contoh.dim_product p on p.product_id = f.product_id\njoin contoh.dim_customer c on c.customer_id = f.customer_id\nwhere f.order_id between 104487 and 104494\ngroup by p.parent_category_name, c.island\norder by nilai_bersih desc;",
            t: "<p>Dua JOIN, masing-masing langsung dari tabel fakta. Angkanya sama dengan query enam JOIN di awal. Gambarnya seperti bintang, jadi namanya <b>star schema</b>.</p>" },
          { nama: "Dimensi dipecah", setup: SNOW, sql: "select pc.category_name as parent_category_name, c.island,\n       sum(f.net_amount) as nilai_bersih\nfrom contoh.fact_sales f\njoin contoh.dim_product_snow p on p.product_id = f.product_id\njoin contoh.dim_category k on k.category_id = p.category_id\njoin contoh.dim_category pc on pc.category_id = k.parent_id\njoin contoh.dim_customer c on c.customer_id = f.customer_id\nwhere f.order_id between 104487 and 104494\ngroup by pc.category_name, c.island\norder by nilai_bersih desc;",
            t: "<p>Di sini <code>contoh.dim_product_snow</code> hanya menyimpan nomor kategori, dan nama kategorinya ada di <code>contoh.dim_category</code>. Produk menunjuk ke kategori, kategori menunjuk ke induknya. Hasilnya sama, JOIN-nya empat. Cabangnya mirip kristal salju, jadi namanya <b>snowflake schema</b>.</p>" },
        ] },
        `<p>Dokumentasi Microsoft Fabric menyarankan star schema, dengan snowflake sebagai pengecualian, misalnya untuk dimensi yang sangat besar. Dimensi produk TokoKita hanya 150 baris, jadi bentuk bintang lebih cocok.</p>
<aside class="jebak"><p>Kunci di tabel dimensi harus unik. Kalau satu <code>product_id</code> punya dua baris di <code>dim_product</code>, setiap baris fakta untuk produk itu dihitung dua kali.</p></aside>`,
      ],
      cek: {
        q: "Sesudah <code>dim_customer</code> dimuat ulang, total penjualan naik padahal tidak ada pesanan baru. Apa yang pertama kamu periksa?",
        opsi: [
          { t: "Apakah ada customer_id yang muncul lebih dari sekali", benar: true, kenapa: "Kunci dimensi yang dobel membuat baris fakta pelanggan itu berlipat saat digabung." },
          { t: "Apakah nama pelanggannya ada yang salah ketik", kenapa: "Salah ketik mengubah label, tidak menambah baris, sehingga totalnya tetap." },
          { t: "Apakah dimensinya perlu dipecah jadi snowflake", kenapa: "Memecah dimensi mengubah jumlah JOIN, bukan memperbaiki baris yang terhitung dua kali." },
        ],
      },
      latihan: ["model-02-05", "model-02-06"],
    },
    {
      title: "Potongan harga rata-rata: 1,40% atau 1,29%?",
      isi: [
        `<p>Pertanyaan ketiga direktur. Cara yang terasa wajar: hitung persen potongan setiap baris, lalu rata-ratakan. Coba di tiga baris:</p>`,
        { tabel: "select order_id, line_no, qty * unit_price, discount, round(discount / (qty * unit_price) * 100, 2) from app.order_items where order_id in (104493,104494) and (order_id = 104493 or line_no = 1) order by 1, 2",
          judul: "Tiga baris", kolom: ["Pesanan", "Baris", "Nilai kotor", "Potongan", "Persen"] },
        `<p>Rata-rata kolom persen: (5,00 + 0 + 0) ÷ 3 = 1,67. Padahal potongan 27.400 dari nilai kotor 805.400 adalah 3,40%. Rata-rata persen menganggap baris kecil dan baris besar sama pentingnya. Di data lengkap, persen dari baris bernilai kotor 12.900 (yang terkecil) dihitung setara dengan persen dari baris 3.219.500 (yang terbesar). Hasil seluruh data:</p>`,
        { sql: "select round(sum(discount / (qty * unit_price) * 100)) as persen_dijumlah,\n       round(avg(discount / (qty * unit_price) * 100), 2) as rata_rata_persen,\n       round(sum(discount) / sum(qty * unit_price) * 100, 2) as persen_sebenarnya\nfrom app.order_items;",
          note: "Menjumlah persen memberi 39.851, angka yang tidak berarti. Merata-ratakannya memberi 1,40, padahal yang benar 1,29." },
        `<p>Jadi ada tiga sifat measure, dan ceklah sebelum menjumlah:</p>
<ul><li><b>Additive</b>: boleh dijumlah menurut dimensi apa pun. Contohnya <code>net_amount</code>: total per kategori induk, kalau dijumlah, sama dengan total keseluruhan 5.782.717.000, begitu juga total per pulau.</li>
<li><b>Semi-additive</b>: boleh dijumlah menurut sebagian dimensi saja.</li>
<li><b>Non-additive</b>: tidak boleh dijumlah sama sekali. Persentase, rasio, rata-rata, harga satuan.</li></ul>
<p>Untuk yang non-additive, simpan komponennya di tabel fakta: potongan dalam rupiah, bukan persennya. Jumlahkan dulu, bagi di langkah terakhir. Itu juga saran dokumentasi Fabric.</p>
<p>Rata-rata berlaku sama. Nilai rata-rata per pesanan setiap <i>channel</i> (web, android, ios) tidak boleh dirata-ratakan lagi:</p>`,
        { sql: "select o.channel,\n       count(distinct o.order_id) as pesanan,\n       round(sum(oi.qty * oi.unit_price - oi.discount) / count(distinct o.order_id), 2) as rata_rata_per_pesanan\nfrom app.orders o\njoin app.order_items oi on oi.order_id = o.order_id\ngroup by o.channel\norder by o.channel;",
          note: "Rata-rata dari tiga angka itu 483.301,54, sedangkan yang benar untuk semua channel 481.612,14, karena jumlah pesanannya berbeda: 5.426, 2.361, dan 4.220. COUNT(DISTINCT) dipakai karena satu pesanan punya beberapa baris." },
      ],
      cek: {
        q: "Toko A: potongan 10% dari penjualan 100.000. Toko B: potongan 0% dari penjualan 900.000. Berapa persen potongan gabungannya?",
        opsi: [
          { t: "5%, rata-rata 10% dan 0%", kenapa: "Itu menganggap kedua toko sama pentingnya, padahal toko B menjual sembilan kali lebih banyak." },
          { t: "1%, potongan 10.000 dibagi penjualan 1.000.000", benar: true, kenapa: "Komponennya dijumlah dulu, baru dibagi, sehingga toko besar lebih menentukan hasilnya." },
          { t: "10%, karena hanya toko A yang memberi potongan", kenapa: "Itu persentase toko A saja dan mengabaikan seluruh penjualan toko B." },
        ],
      },
      latihan: ["model-02-03", "model-02-07", "model-02-11"],
    },
    {
      title: "Berapa pelanggan yang belanja tahun ini?",
      isi: [
        `<p>Puas dengan tabelnya, direktur menambah satu angka: pelanggan yang belanja sepanjang 2025. Jumlah pelanggan per bulan sudah pernah kamu hitung, jadi godaannya tinggal menjumlahkan sepuluh angka itu. Coba lihat dulu:</p>`,
        { sql: "select count(distinct customer_id::text || '-' || to_char(order_ts, 'YYYY-MM')) as jumlah_angka_bulanan,\n       count(distinct customer_id) as pelanggan_unik\nfrom app.orders\nwhere order_ts >= '2025-01-01';",
          note: "4.314 kalau angka bulanan Januari sampai Oktober dijumlah, padahal orangnya 1.352." },
        `<p>Selisih kedua angka itu 2.962: pelanggan yang belanja di lebih dari satu bulan terhitung berkali-kali di kolom pertama. Angka bulanannya sendiri begini:</p>`,
        { sql: "select date_trunc('month', order_ts)::date as bulan,\n       count(distinct customer_id) as pelanggan\nfrom app.orders\nwhere order_ts >= '2025-01-01'\ngroup by date_trunc('month', order_ts)\norder by bulan;",
          note: "Sepuluh angka bulanan. Menjumlahnya menghasilkan 4.314, yang bukan jumlah orang." },
        `<p>Pelanggan yang belanja di Januari dan Maret terhitung sekali di setiap bulan, tetapi orangnya satu. Jumlah pelanggan unik itu non-additive. (Teks <code>customer_id || '-' || to_char(…)</code> membuat satu nilai untuk setiap pasangan pelanggan dan bulan.)</p>
<p>Ada juga angka yang boleh dijumlah antar kelompok, tetapi tidak boleh dijumlah antar tanggal. <code>raw.customer_snapshot</code> menyimpan potret pelanggan setiap akhir bulan:</p>`,
        { sql: "select snapshot_date,\n       count(*) as pelanggan,\n       count(*) filter (where segment = 'Gold') as gold\nfrom raw.customer_snapshot\ngroup by snapshot_date\norder by snapshot_date;",
          note: "Setiap baris adalah keadaan di satu akhir bulan." },
        `<p>Di satu tanggal potret, jumlah per segmen boleh dijumlah: pada 31 Oktober 2025 totalnya 1.500, sama dengan jumlah pelanggan. Antar tanggal tidak boleh. Tabel itu punya 13.782 baris untuk 1.500 orang, dan menjumlah kolom Gold sepuluh bulan memberi 1.291, angka tanpa arti. Itulah <b>semi-additive</b>.</p>
<p>Untuk periode panjang, pakai potret terakhir (keadaan di akhir periode) atau rata-rata antar potret, sesuai pertanyaannya.</p>`,
      ],
      cek: {
        q: "Laporan menyimpan stok setiap produk di akhir hari. Direktur minta \"stok Oktober\". Apa yang tidak boleh kamu lakukan?",
        opsi: [
          { t: "Menjumlah stok semua hari di Oktober", benar: true, kenapa: "Barang yang sama terhitung lagi setiap hari, sehingga totalnya tidak mewakili stok apa pun." },
          { t: "Mengambil stok pada 31 Oktober", kenapa: "Itu cara yang sah: angka potret terakhir menunjukkan keadaan di akhir periode." },
          { t: "Menjumlah stok semua produk pada satu hari", kenapa: "Di satu tanggal, menjumlah antar produk tetap bermakna, asalkan satuannya sama." },
        ],
      },
      latihan: ["model-02-08", "model-02-13", "model-02-04"],
    },
    {
      title: "Kapan paket 104492 sampai?",
      isi: [
        `<p>Gudang ikut bertanya, dan tabel penjualanmu tidak bisa menjawab: berapa hari sebuah pesanan menunggu dikirim? Bentuk yang cocok satu baris per pesanan, satu kolom tanggal per tahap:</p>`,
        { sql: "select o.order_id,\n       o.order_ts::date as tgl_pesan,\n       s.shipped_ts::date as tgl_kirim,\n       s.delivered_ts::date as tgl_terima,\n       s.shipped_ts::date - o.order_ts::date as hari_sampai_kirim\nfrom app.orders o\nleft join app.shipments s on s.order_id = o.order_id\nwhere o.order_id between 104487 and 104494\norder by o.order_id;",
          note: "Pesanan 104492 dibatalkan, jadi tahap kirim dan terimanya kosong." },
        `<p>Tabel fakta punya beberapa jenis, menurut cara kejadiannya dicatat. Dokumentasi Fabric menyebut tiga jenis, plus nama khusus untuk tabel tanpa angka:</p>
<div class="tw"><table class="t"><tr><th>Jenis</th><th>Satu baris</th><th>Contoh TokoKita</th></tr>
<tr><td><b>Transaction fact table</b></td><td>satu kejadian, dicatat sekali</td><td><code>contoh.fact_sales</code> (tabel penjualanmu), catatan pembayaran</td></tr>
<tr><td><b>Periodic snapshot</b></td><td>satu anggota per periode tetap, ada atau tidak ada kejadian</td><td>pelanggan per segmen per akhir bulan, stok per produk per hari</td></tr>
<tr><td><b>Accumulating snapshot</b></td><td>satu perjalanan proses, diperbarui tiap tahap baru</td><td>pesanan: dibuat, dikirim, diterima</td></tr>
<tr><td><b>Factless fact table</b></td><td>satu kejadian tanpa measure; yang dihitung barisnya</td><td><code>raw.web_events</code></td></tr></table></div>
<p>Jenis pertama paling umum. Pada jenis ketiga, kolom tahap yang belum terjadi dibiarkan kosong. Dari 12.007 pesanan, 760 tidak punya baris pengiriman karena dibatalkan atau belum dikirim. Selain itu, 49 pesanan sudah dikirim tetapi belum sampai.</p>
<p>Untuk aktivitas situs, tidak ada angka untuk dijumlah:</p>`,
        { sql: "select event_type, count(*) as aktivitas\nfrom raw.web_events\ngroup by event_type\norder by aktivitas desc;",
          note: "Ukurannya adalah banyaknya baris." },
      ],
      cek: {
        q: "Tim layanan ingin memantau setiap keluhan dari dibuka, ditangani, sampai ditutup, lengkap dengan lama tiap tahap. Jenis mana yang cocok?",
        opsi: [
          { t: "Accumulating snapshot, satu baris per keluhan", benar: true, kenapa: "Prosesnya punya awal dan akhir jelas, dan baris itu diperbarui setiap tahap baru terjadi." },
          { t: "Periodic snapshot, satu baris per hari", kenapa: "Potret harian mencatat keadaan per periode, sehingga tanggal tiap tahap satu keluhan tersebar di banyak baris." },
          { t: "Factless, karena keluhan tidak punya harga", kenapa: "Factless dipakai saat tidak ada measure sama sekali. Di sini lama tiap tahap justru ingin diukur." },
        ],
      },
      latihan: ["model-02-02", "model-02-09", "model-02-10"],
    },
    {
      title: "Nomor pesanan itu dimensi atau apa?",
      isi: [
        `<p>Seorang analis membuka <code>fact_sales</code> dan bertanya, "Kenapa <code>order_id</code> ada di sini, padahal tidak ada tabel <code>dim_order</code>?" Nomor pesanan dipakai untuk menyaring dan mengelompokkan, jadi ia berperan sebagai dimensi. Tetapi ia tidak punya kolom keterangan lain yang layak ditaruh di tabel sendiri. Dimensi yang tinggal di tabel fakta seperti ini disebut <b>degenerate dimension</b> (dimensi yang menyusut).</p>`,
        { setup: STAR, sql: "select order_id, count(*) as baris, sum(net_amount) as nilai_bersih\nfrom contoh.fact_sales\nwhere order_id in (104490, 104491)\ngroup by order_id\norder by order_id;",
          note: "Nomor pesanan langsung dipakai untuk mengelompokkan, tanpa JOIN ke dimensi apa pun." },
        `<p>Masalah kedua: ada beberapa keterangan kecil di setiap pesanan, yaitu channel, status, dan memakai voucher atau tidak. Membuat tiga tabel dimensi mungil terasa berlebihan, menaruh teksnya di tabel fakta membuang ruang. Jalan tengahnya <b>junk dimension</b> (dimensi serba-serbi): satu dimensi yang berisi kombinasi nilai-nilai kecil itu, dengan satu kunci.</p>`,
        { setup: JUNK, sql: "select d.channel, d.status, d.pakai_voucher, count(*) as pesanan\nfrom contoh.fact_order f\njoin contoh.dim_info_pesanan d on d.info_id = f.info_id\nwhere f.order_id between 104487 and 104494\ngroup by d.channel, d.status, d.pakai_voucher\norder by d.channel, d.status, d.pakai_voucher;",
          note: "Tabel fakta cukup menyimpan satu nomor info_id untuk tiga keterangan." },
        `<p>Dimensi itu hanya berisi kombinasi yang pernah terjadi: 28 dari 30 kemungkinan (3 channel, 5 status, 2 pilihan voucher).</p>
<aside class="jebak"><p>Jangan memasukkan kolom dengan ribuan nilai, misalnya nomor pesanan atau nama pelanggan, ke junk dimension. Jumlah kombinasinya meledak dan dimensinya sebesar tabel fakta.</p></aside>`,
      ],
      cek: {
        q: "Tabel fakta penjualan punya tiga tanda: hadiah atau bukan, bayar di tempat atau bukan, pesanan pertama atau bukan. Bagaimana menyimpannya?",
        opsi: [
          { t: "Satu junk dimension berisi kombinasi ketiganya", benar: true, kenapa: "Kombinasinya paling banyak delapan baris, dan tabel fakta cukup menyimpan satu kunci." },
          { t: "Tiga teks panjang di setiap baris fakta", kenapa: "Teks yang sama terulang di jutaan baris dan sulit diganti." },
          { t: "Satu dimensi berisi satu baris per pesanan", kenapa: "Dimensinya sebesar tabel fakta, padahal nilai yang berbeda hanya delapan." },
        ],
      },
      latihan: ["model-02-17", "model-02-18"],
    },
    {
      title: "Satu kalender, dua tanggal?",
      isi: [
        `<p>Gudang ingin membandingkan bulan pesan dengan bulan kirim. Tanggal punya keterangannya sendiri (bulan, hari kerja atau akhir pekan), jadi dibuat <code>contoh.dim_date</code>. Satu pesanan punya dua tanggal. Tidak perlu dua tabel kalender: tabel yang sama di-JOIN dua kali dengan alias berbeda.</p>`,
        { setup: PERAN, sql: "select p.bulan as bulan_pesan, k.bulan as bulan_kirim, count(*) as pesanan\nfrom contoh.fact_kirim f\njoin contoh.dim_date p on p.tanggal = f.tgl_pesan\njoin contoh.dim_date k on k.tanggal = f.tgl_kirim\nwhere p.bulan <> k.bulan\n  and p.bulan >= '2025-08'\ngroup by p.bulan, k.bulan\norder by p.bulan, k.bulan;",
          note: "Pesanan yang dipesan di satu bulan dan dikirim di bulan berikutnya. Alias p berperan sebagai tanggal pesan, k sebagai tanggal kirim." },
        `<p>Satu dimensi yang dipakai beberapa kali dengan arti berbeda disebut <b>role-playing dimension</b> (dimensi yang memainkan peran). Beri setiap peran nama yang jelas di kolom hasil, misalnya <code>bulan_pesan</code> dan <code>bulan_kirim</code>, supaya pembaca laporan tidak menebak "bulan" yang mana.</p>
<aside class="tips"><p>Di alat laporan, sering hanya satu hubungan antara dua tabel yang boleh aktif. Dokumentasi Power BI menyarankan tabel tanggal terpisah per peran kalau keduanya disaring bersamaan.</p></aside>`,
      ],
      cek: {
        q: "Tabel fakta pengembalian punya tanggal pesan dan tanggal dikembalikan. Berapa tabel dimensi tanggal yang harus disimpan di gudang data?",
        opsi: [
          { t: "Satu, di-JOIN dua kali dengan alias berbeda", benar: true, kenapa: "Isi kalendernya sama untuk kedua peran. Aliaslah yang membedakan artinya." },
          { t: "Satu untuk setiap kolom tanggal, diisi manual", kenapa: "Dua salinan yang diisi terpisah bisa berbeda, misalnya daftar hari liburnya." },
          { t: "Tidak perlu, tanggal cukup disimpan sebagai teks", kenapa: "Teks tidak membawa keterangan hari libur atau bulan, dan sulit disaring." },
        ],
      },
      latihan: ["model-02-19", "model-02-20"],
    },
    {
      title: "Uang masuk per pulau, bisa dibandingkan?",
      isi: [
        `<p>Terakhir, direktur ingin melihat uang yang benar-benar diterima per pulau di samping penjualan per pulau. Uang dicatat proses pembayaran, di tabel fakta lain: <code>contoh.fact_payment</code>. Keduanya memakai <code>contoh.dim_customer</code> yang sama.</p>`,
        { judul: "Dua tabel fakta, satu dimensi pelanggan", banding: [
          { nama: "Penjualan", setup: STAR, sql: "select c.island, sum(f.net_amount) as nilai_bersih\nfrom contoh.fact_sales f\njoin contoh.dim_customer c on c.customer_id = f.customer_id\nwhere f.order_id between 104487 and 104494\ngroup by c.island\norder by c.island;",
            t: "<p>Nilai barang yang dipesan, per pulau.</p>" },
          { nama: "Uang diterima", setup: STAR, sql: "select c.island, sum(f.amount) as uang_diterima\nfrom contoh.fact_payment f\njoin contoh.dim_customer c on c.customer_id = f.customer_id\nwhere f.order_id between 104487 and 104494\n  and f.status = 'success'\ngroup by c.island\norder by c.island;",
            t: "<p>Pembayaran berstatus <code>success</code>. Ongkir ikut dibayar dan pembayaran yang dikembalikan tidak dihitung, jadi angkanya tidak sama dengan penjualan.</p>" },
        ] },
        `<p>Label pulaunya sama persis, sehingga kedua hasil bisa diletakkan berdampingan. Dimensi yang dipakai beberapa tabel fakta dengan kunci, kolom, dan isi yang sama disebut <b>conformed dimension</b>. Jangan menggabungkan dua tabel fakta langsung dengan JOIN, karena barisnya berlipat. Ringkas masing-masing dulu, baru bandingkan.</p>
<p>Untuk merencanakannya sejak awal, dipakai <b>bus matrix</b>: baris berisi proses bisnis, kolom berisi dimensi, X berarti dipakai. Kolom dengan banyak X harus dibuat conformed.</p>
<div class="tw"><table class="t"><tr><th>Proses bisnis</th><th>Tanggal</th><th>Pelanggan</th><th>Produk</th><th>Cara bayar</th><th>Kurir</th></tr>
<tr><td>Pemesanan</td><td>X</td><td>X</td><td>X</td><td></td><td></td></tr>
<tr><td>Pembayaran</td><td>X</td><td>X</td><td></td><td>X</td><td></td></tr>
<tr><td>Pengiriman</td><td>X</td><td>X</td><td></td><td></td><td>X</td></tr>
<tr><td>Pengembalian</td><td>X</td><td>X</td><td>X</td><td></td><td></td></tr>
<tr><td>Aktivitas di situs</td><td>X</td><td>X</td><td>X*</td><td></td><td></td></tr></table></div>
<p>* Hanya untuk halaman produk; kolom <code>page</code> berisi kode produk, misalnya <code>/produk/TK-10959</code>. Pembayaran dan pengiriman mendapat pelanggan lewat pesanannya. Pengiriman tidak punya produk, karena grain-nya satu baris per pesanan.</p>`,
      ],
      cek: {
        q: "Tim A menulis pulau pelanggan sebagai \"Jawa\", tim B membuat tabel pelanggan sendiri yang menulis \"JAWA BARAT\" di kolom pulau. Apa akibatnya?",
        opsi: [
          { t: "Tidak apa-apa selama nomor pelanggannya sama", kenapa: "Ringkasan dikelompokkan menurut label. Label berbeda membuat baris yang tidak bisa dijajarkan." },
          { t: "Ringkasan kedua tim tidak bisa dibandingkan per pulau", benar: true, kenapa: "Tanpa satu dimensi yang sama, pengelompokan dan isinya tidak sepadan." },
          { t: "Database menolak salah satu tabel pelanggan itu", kenapa: "Dua tabel berbeda boleh ada. Database tidak tahu keduanya dimaksudkan sebagai hal yang sama." },
        ],
      },
      latihan: ["model-02-16"],
    },
    {
      title: "Kenapa penjualan dan uang tidak di-JOIN saja?",
      isi: [
        `<p>Dua tabel fakta tadi berbagi dimensi pelanggan, dan bisa juga berbagi dimensi tanggal. Gambarnya beberapa bintang yang tersambung lewat dimensi bersama. Susunan ini disebut <b>galaxy schema</b> (skema galaksi), atau <i>fact constellation</i> (rasi fakta).</p>
<p>Direktur ingin satu tabel: penjualan dan uang diterima, berdampingan. Cobaan pertama biasanya menyambung dua fakta lewat <code>order_id</code>. Lihat pesanan 104491, yang berisi 2 baris barang dan dibayar 2 kali:</p>`,
        { setup: STAR, sql: "select f.line_no, f.net_amount, p.payment_id, p.amount\nfrom contoh.fact_sales f\njoin contoh.fact_payment p on p.order_id = f.order_id\nwhere f.order_id = 104491\norder by f.line_no, p.payment_id;",
          tebak: "Berapa baris yang keluar dari 2 baris barang dan 2 pembayaran?",
          note: "Empat baris. Setiap baris barang berpasangan dengan setiap pembayaran, sehingga nilai bersih 140.700 terjumlah menjadi 281.400 dan uang 149.700 menjadi 299.400." },
        `<p>Cara yang benar: ringkas setiap tabel fakta sendiri-sendiri menurut label yang sama, baru jajarkan. Ini disebut <b>drill across</b>. Di contoh ini dua ringkasan per pulau sudah disiapkan sebagai tabel, masing-masing satu baris per pulau:</p>`,
        { setup: DRILL, sql: "select j.island, j.nilai_bersih, u.uang_diterima\nfrom contoh.jual_per_pulau j\nfull join contoh.uang_per_pulau u on u.island = j.island\norder by j.island;",
          note: "Tidak ada angka yang berlipat. FULL JOIN menjaga pulau yang hanya ada di salah satu sisi. Di Jawa uang lebih kecil daripada penjualan karena pesanan 104492 dibatalkan dan uangnya dikembalikan." },
        `<p>Drill across hanya bisa dilakukan kalau label di kedua sisi berasal dari dimensi yang sama (conformed). Kalau satu tim menulis "Jawa" dan tim lain "Java", barisnya tidak bertemu.</p>`,
      ],
      cek: {
        q: "Kamu ingin jumlah pesanan dan jumlah pengembalian per bulan dari dua tabel fakta. Urutan mana yang benar?",
        opsi: [
          { t: "Ringkas masing-masing per bulan, lalu gabungkan lewat bulan", benar: true, kenapa: "Setelah diringkas, setiap sisi punya satu baris per bulan, jadi penggabungan tidak menggandakan apa pun." },
          { t: "JOIN kedua tabel fakta lewat order_id, lalu COUNT(*)", kenapa: "Pesanan dengan beberapa barang dan pengembalian berlipat, dan pesanan tanpa pengembalian bisa hilang." },
          { t: "Jumlahkan kedua hitungan menjadi satu angka per bulan", kenapa: "Pesanan dan pengembalian dua kejadian berbeda. Menjumlahnya tidak menjawab apa pun." },
        ],
      },
      latihan: ["model-02-21", "model-02-22"],
    },
  ],
  perintah: [
    { kelompok: "Pola query star schema", bentuk: "SELECT d.kolom, SUM(f.angka)\nFROM tabel_fakta f\nJOIN tabel_dimensi d ON d.kunci = f.kunci\nGROUP BY d.kolom", arti: "Dari tabel fakta, JOIN dimensi yang dibutuhkan, kelompokkan menurut label dimensi. Kunci dimensi harus unik, kalau tidak angkanya berlipat." },
    { bentuk: "JOIN dim_date p ON p.tanggal = f.tgl_pesan\nJOIN dim_date k ON k.tanggal = f.tgl_kirim", arti: "Role-playing: tabel dimensi yang sama di-JOIN dua kali dengan alias berbeda." },
    { kelompok: "Angka non-additive", bentuk: "SUM(pembilang) / SUM(penyebut)", arti: "Jumlahkan komponennya dulu, baru bagi. Merata-ratakan persen per baris memberi angka yang salah." },
    { bentuk: "COUNT(DISTINCT kolom)", arti: "Menghitung nilai berbeda. Hasil per periode tidak boleh dijumlah antar periode." },
    { kelompok: "Menggabungkan dua fakta", bentuk: "SELECT a.label, a.angka1, b.angka2\nFROM ringkasan_fakta1 a\nFULL JOIN ringkasan_fakta2 b ON b.label = a.label", arti: "Drill across: ringkas masing-masing dulu. JOIN langsung antar tabel fakta menggandakan angka." },
  ],
  tsql: [
    { pg: "avg(qty)", tsql: "avg(cast(qty as decimal(12,2)))", note: "Di PostgreSQL, AVG kolom integer menghasilkan numeric (ada angka di belakang koma). Di SQL Server, AVG kolom int menghasilkan int, sehingga angka di belakang koma terbuang. Ubah dulu ke decimal." },
    { pg: "sum(discount) / sum(qty * unit_price)", tsql: "sum(discount) / sum(qty * unit_price)", note: "Sama. Di kedua dialek, bilangan bulat dibagi bilangan bulat membuang angka di belakang koma. Kolom di sini bertipe numeric/decimal, jadi aman." },
    { pg: "count(distinct customer_id::text || '-' || to_char(order_ts, 'YYYY-MM'))", tsql: "count(distinct concat(customer_id, '-', year(order_ts), '-', month(order_ts)))", note: "Di kedua dialek COUNT(DISTINCT …) menerima satu ekspresi, jadi beberapa kolom digabung dulu menjadi teks. CONCAT di SQL Server mengubah angka menjadi teks secara otomatis." },
    { pg: "date_trunc('month', order_ts)", tsql: "datetrunc(month, order_ts)", note: "DATETRUNC baru ada sejak SQL Server 2022." },
    { pg: "count(*)", tsql: "count_big(*)", note: "Di SQL Server, COUNT menghasilkan int dan gagal kalau hasilnya lebih dari 2.147.483.647; COUNT_BIG menghasilkan bigint. Tabel fakta besar bisa melewati batas itu. Di PostgreSQL, COUNT sudah menghasilkan bigint." },
  ],
  summary: [
    "Empat langkah desain: pilih proses bisnis, tentukan grain, tentukan dimensi, tentukan fakta.",
    "Tetapkan grain sebagai kalimat sebelum memilih kolom, dan pilih grain paling rinci. Jangan mencampur dua grain di satu tabel fakta.",
    "Tabel fakta berisi kunci dan measure; tabel dimensi berisi keterangan teks dan sengaja tidak dinormalisasi.",
    "Star schema: setiap dimensi langsung terhubung ke tabel fakta. Snowflake: dimensi dipecah, sehingga JOIN bertambah.",
    "Measure additive boleh dijumlah; semi-additive hanya boleh dijumlah menurut sebagian dimensi (misalnya tidak antar waktu); non-additive (persen, rata-rata, pelanggan unik) dihitung ulang dari komponennya.",
    "Tiga jenis tabel fakta: transaction, periodic snapshot, dan accumulating snapshot. Tabel fakta tanpa measure disebut factless fact table.",
    "Conformed dimension membuat hasil beberapa tabel fakta bisa dibandingkan; bus matrix memetakan proses bisnis ke dimensinya.",
    "Galaxy schema: beberapa tabel fakta berbagi dimensi. Drill across: ringkas tiap fakta dulu, baru jajarkan, jangan JOIN fakta ke fakta.",
    "Degenerate dimension tinggal di tabel fakta, junk dimension menampung keterangan kecil, role-playing dimension dipakai dengan beberapa peran.",
  ],
  drills,
};
