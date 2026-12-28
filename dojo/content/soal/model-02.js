// Soal bab model-02. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const STAR = `create schema contoh;
create table contoh.dim_product as
select p.product_id, p.sku, p.product_name, p.brand,
       c.category_name, pc.category_name as parent_category_name
from app.products p
join app.categories c on c.category_id = p.category_id
join app.categories pc on pc.category_id = c.parent_id;
create table contoh.dim_customer as
select cu.customer_id, cu.full_name, cu.segment, ci.city_name, ci.province, ci.island, cu.signup_date
from app.customers cu
join app.cities ci on ci.city_id = cu.city_id;
create table contoh.fact_sales as
select oi.order_id, oi.line_no, o.order_ts::date as order_date, o.customer_id, oi.product_id,
       oi.qty, oi.qty * oi.unit_price as gross_amount, oi.discount,
       oi.qty * oi.unit_price - oi.discount as net_amount
from app.order_items oi
join app.orders o on o.order_id = oi.order_id;
create table contoh.fact_payment as
select pa.payment_id, pa.order_id, pa.paid_ts::date as paid_date, o.customer_id, pa.method, pa.status, pa.amount
from app.payments pa
join app.orders o on o.order_id = pa.order_id;`;

export const drills = [
    { id: "model-02-15", kind: "choice", prompt: "Di tabel fakta penjualan dengan grain \"1 baris = 1 produk di 1 pesanan\", kolom mana yang merupakan measure?",
      options: ["<code>product_id</code>", "<code>order_date</code>", "<code>qty</code>", "<code>customer_id</code>"], answer: 2,
      why: "Measure adalah angka hasil pengukuran kejadian: berapa barang dibeli. product_id, order_date, dan customer_id menunjuk ke keterangan (dimensi), walaupun sebagian berupa angka.", hint: "Mana yang masuk akal untuk dijumlah?" },
    { id: "model-02-16", kind: "choice", prompt: "Tabel fakta pemesanan dan tabel fakta pembayaran ingin dibandingkan per pulau. Cara mana yang benar?",
      options: ["JOIN kedua tabel fakta lewat <code>customer_id</code>, lalu SUM", "Ringkas masing-masing per pulau lewat dimensi pelanggan yang sama, lalu jajarkan hasilnya", "Buat dimensi pelanggan terpisah untuk setiap tabel fakta", "Rata-ratakan angka kedua tabel"], answer: 1,
      why: "Menggabungkan dua tabel fakta langsung membuat baris berlipat. Ringkas dulu masing-masing dengan conformed dimension yang sama, baru bandingkan.", hint: "Apa yang terjadi kalau satu pelanggan punya banyak baris di kedua tabel?" },
    { id: "model-02-17", kind: "match", prompt: "Pasangkan setiap keterangan dengan cara menyimpannya.",
      rows: ["Nomor pesanan di tabel fakta penjualan", "Tanda hadiah, bayar di tempat, dan pesanan pertama", "Nama, merek, dan kategori produk"], choices: ["Degenerate dimension", "Junk dimension", "Tabel dimensi biasa"], answer: [0, 1, 2],
      why: "Nomor pesanan tidak punya keterangan lain, jadi tinggal di tabel fakta. Beberapa tanda kecil digabung di junk dimension. Produk punya banyak keterangan, jadi layak punya dimensi sendiri.", hint: "Berapa banyak keterangan yang menempel pada masing-masing?" },
    { id: "model-02-18", kind: "sql", setup: STAR, prompt: "Tanpa dimensi tambahan, dari <code>contoh.fact_sales</code> tampilkan <code>order_id</code> dan jumlah barisnya (<code>baris</code>) untuk pesanan nomor 104487 sampai 104494.",
      solution: "select order_id, count(*) as baris from contoh.fact_sales where order_id between 104487 and 104494 group by order_id",
      why: "order_id adalah degenerate dimension: bisa dipakai mengelompokkan langsung di tabel fakta.", hint: "group by order_id" },
    { id: "model-02-19", kind: "choice", prompt: "Apa itu role-playing dimension?",
      options: ["Satu dimensi dipakai dengan beberapa peran", "Satu dimensi per pengguna laporan", "Dimensi yang isinya berubah setiap hari", "Dimensi tanpa kunci"], answer: 0,
      why: "Misalnya satu tabel kalender dipakai sebagai tanggal pesan dan tanggal kirim lewat alias yang berbeda.", hint: "Ingat tanggal pesan dan tanggal kirim." },
    { id: "model-02-20", kind: "sql", setup: "create schema contoh;\ncreate table contoh.dim_date as select d::date as tanggal, to_char(d, 'YYYY-MM') as bulan from generate_series(date '2024-01-01', date '2025-12-31', interval '1 day') d;\ncreate table contoh.fact_kirim as select o.order_id, o.order_ts::date as tgl_pesan, s.shipped_ts::date as tgl_kirim from app.orders o join app.shipments s on s.order_id = o.order_id;", prompt: "Untuk pesanan 104487 sampai 104494 yang sudah dikirim, tampilkan <code>order_id</code>, <code>bulan_pesan</code>, dan <code>bulan_kirim</code> dengan memakai <code>contoh.dim_date</code> dua kali.",
      solution: "select f.order_id, p.bulan as bulan_pesan, k.bulan as bulan_kirim from contoh.fact_kirim f join contoh.dim_date p on p.tanggal = f.tgl_pesan join contoh.dim_date k on k.tanggal = f.tgl_kirim where f.order_id between 104487 and 104494",
      why: "Satu tabel kalender di-JOIN dua kali, dengan alias p untuk tanggal pesan dan k untuk tanggal kirim.", hint: "join contoh.dim_date p ... join contoh.dim_date k ..." },
    { id: "model-02-21", kind: "choice", level: "wawancara", prompt: "Kenapa menggabungkan dua tabel fakta langsung dengan JOIN berbahaya?",
      options: ["Baris berpasangan silang sehingga angka berlipat", "Database menolak JOIN antar tabel fakta", "Tabel fakta tidak punya kunci sama sekali", "Hasilnya selalu kosong"], answer: 0,
      why: "Kalau satu pesanan punya 2 baris barang dan 2 pembayaran, JOIN menghasilkan 4 baris. Ringkas masing-masing dulu.", hint: "Ingat pesanan 104491." },
    { id: "model-02-22", kind: "number", prompt: "Berapa baris yang keluar kalau baris barang di <code>app.order_items</code> di-JOIN dengan <code>app.payments</code> lewat <code>order_id</code> untuk pesanan 104491?",
      answerSql: "select count(*) from app.order_items i join app.payments p on p.order_id = i.order_id where i.order_id = 104491",
      why: "Pesanan ini punya 2 baris barang dan 2 pembayaran, sehingga setiap barang berpasangan dengan setiap pembayaran: 4 baris.", hint: "Jumlah baris barang dikali jumlah pembayaran." },
    { id: "model-02-01", kind: "choice", prompt: "Tim penjualan ingin tahu jumlah barang terjual per produk per hari. Bulan depan mereka mungkin minta per kota dan per segmen pelanggan juga. Grain mana yang paling aman untuk tabel fakta pemesanan?",
      options: ["1 baris = 1 produk per hari", "1 baris = 1 produk di dalam 1 pesanan", "1 baris = 1 hari", "1 baris = 1 produk per bulan per kota"], answer: 1,
      why: "Grain paling rinci (1 produk di 1 pesanan) bisa diringkas menjadi per hari, per kota, atau per segmen. Grain yang sudah diringkas tidak bisa dipecah lagi.", hint: "Pilih grain yang bisa diringkas ke bentuk apa pun." },
    { id: "model-02-02", kind: "choice", prompt: "Gudang mencatat jumlah stok setiap produk di setiap gudang setiap akhir hari. Jenis tabel fakta apa yang cocok?",
      options: ["Transaction fact table", "Periodic snapshot", "Accumulating snapshot", "Factless fact table"], answer: 1,
      why: "Satu baris per produk per gudang per hari tetap, berisi keadaan di akhir periode: itu periodic snapshot.", hint: "Baris dibuat setiap periode, ada atau tidak ada kejadian." },
    { id: "model-02-03", kind: "choice", prompt: "Mana measure yang <b>non-additive</b>?",
      options: ["Jumlah barang (<code>qty</code>)", "Nilai bersih (<code>net_amount</code>)", "Persen diskon per baris", "Potongan harga dalam rupiah (<code>discount</code>)"], answer: 2,
      why: "Persentase tidak bisa dijumlah atau dirata-ratakan begitu saja. Hitung ulang dari komponennya: sum(discount) / sum(gross_amount).", hint: "Mana yang berupa rasio?" },
    { id: "model-02-04", kind: "choice", prompt: "Laporan menunjukkan jumlah pelanggan Gold pada setiap akhir bulan. Measure ini termasuk jenis apa?",
      options: ["Additive", "Semi-additive", "Non-additive", "Bukan measure"], answer: 1,
      why: "Di satu akhir bulan, jumlah per kota atau per segmen boleh dijumlah. Antar bulan tidak boleh: pelanggan yang sama terhitung lagi di setiap potret.", hint: "Boleh dijumlah per kota, tapi bagaimana antar bulan?" },
    { id: "model-02-05", kind: "sql", setup: STAR, prompt: "Dengan star schema di skema <code>contoh</code>, tampilkan setiap kategori induk (<code>parent_category_name</code> dari <code>contoh.dim_product</code>) dan total nilai bersih (<code>net_amount</code> dari <code>contoh.fact_sales</code>).",
      solution: "select p.parent_category_name, sum(f.net_amount) as nilai_bersih from contoh.fact_sales f join contoh.dim_product p on p.product_id = f.product_id group by p.parent_category_name",
      why: "Pola star schema: FROM tabel fakta, JOIN dimensi lewat kuncinya, GROUP BY kolom dimensi, SUM measure.", hint: "join contoh.dim_product p on p.product_id = f.product_id" },
    { id: "model-02-06", kind: "sql", setup: STAR, prompt: "Untuk pesanan tahun 2025 (<code>order_date</code> mulai 2025-01-01), tampilkan segmen pelanggan (<code>segment</code> dari <code>contoh.dim_customer</code>), kategori induk, dan total jumlah barang (<code>qty</code>).",
      solution: "select c.segment, p.parent_category_name, sum(f.qty) as barang from contoh.fact_sales f join contoh.dim_customer c on c.customer_id = f.customer_id join contoh.dim_product p on p.product_id = f.product_id where f.order_date >= '2025-01-01' group by c.segment, p.parent_category_name",
      why: "Dua dimensi berarti dua JOIN, keduanya langsung ke tabel fakta. Syarat tanggal memakai kolom order_date di tabel fakta.", hint: "Dua JOIN, lalu GROUP BY dua kolom dimensi." },
    { id: "model-02-07", kind: "sql", setup: STAR, prompt: "Dari <code>contoh.fact_sales</code> dan <code>contoh.dim_product</code>, tampilkan persen diskon yang benar per kategori induk: total <code>discount</code> dibagi total <code>gross_amount</code>, dikali 100, dibulatkan 2 digit.",
      solution: "select p.parent_category_name, round(sum(f.discount) / sum(f.gross_amount) * 100, 2) as persen_diskon from contoh.fact_sales f join contoh.dim_product p on p.product_id = f.product_id group by p.parent_category_name",
      why: "Persen diskon non-additive. Jumlahkan komponennya (discount dan gross_amount) dulu, baru bagi.", hint: "round(sum(…) / sum(…) * 100, 2)" },
    { id: "model-02-08", kind: "sql", ordered: true, prompt: "Dari <code>app.orders</code>, tampilkan bulan (tanggal 1 setiap bulan, bertipe date) dan jumlah pelanggan unik yang memesan di bulan itu, untuk Januari–Oktober 2025. Urutkan dari bulan paling awal.",
      solution: "select date_trunc('month', order_ts)::date as bulan, count(distinct customer_id) as pelanggan from app.orders where order_ts >= '2025-01-01' group by date_trunc('month', order_ts) order by bulan",
      why: "COUNT(DISTINCT customer_id) per bulan. Angka-angka ini non-additive: jangan dijumlah untuk mendapat angka setahun.", hint: "date_trunc('month', order_ts)::date dan count(distinct customer_id)" },
    { id: "model-02-09", kind: "sql", level: "menengah", prompt: "Buat bentuk accumulating snapshot untuk pesanan nomor 100001 sampai 100050: <code>order_id</code>, selisih tanggal kalender dari tanggal pesan ke tanggal kirim (<code>shipped_ts::date - order_ts::date</code>), dan selisih tanggal kalender dari tanggal kirim ke tanggal terima (<code>delivered_ts::date - shipped_ts::date</code>). Yang dihitung adalah selisih tanggal: kedua waktu diubah ke date dulu, lalu dikurangi, sehingga hasilnya bilangan bulat hari. Ini bukan lama dalam jam, jadi pesanan yang dikirim keesokan harinya bernilai 1 walaupun jaraknya kurang dari 24 jam. Pesanan yang belum dikirim tetap tampil dengan nilai kosong.",
      solution: "select o.order_id, s.shipped_ts::date - o.order_ts::date as hari_sampai_kirim, s.delivered_ts::date - s.shipped_ts::date as hari_di_jalan from app.orders o left join app.shipments s on s.order_id = o.order_id where o.order_id between 100001 and 100050",
      why: "Satu baris per pesanan, satu kolom per tahap. LEFT JOIN menjaga pesanan yang belum punya pengiriman; tahapnya menjadi NULL.", hint: "left join app.shipments, lalu kurangi tanggal (::date) setiap tahap." },
    { id: "model-02-10", kind: "sql", level: "menengah", ordered: true, prompt: "Dari <code>raw.customer_snapshot</code>, tampilkan <code>snapshot_date</code>, <code>segment</code>, dan jumlah pelanggan, untuk setiap kombinasi tanggal potret dan segmen. Urutkan menurut <code>snapshot_date</code>, lalu <code>segment</code>.",
      solution: "select snapshot_date, segment, count(*) as pelanggan from raw.customer_snapshot group by snapshot_date, segment order by snapshot_date, segment",
      why: "Ini periodic snapshot: satu baris per segmen per akhir bulan. Di dalam satu tanggal, angkanya boleh dijumlah antar segmen; antar tanggal tidak boleh.", hint: "group by snapshot_date, segment" },
    { id: "model-02-11", kind: "sql", level: "wawancara", prompt: "Pertanyaan wawancara: hitung nilai rata-rata per pesanan untuk setiap <code>channel</code>. Nilai pesanan adalah jumlah <code>qty * unit_price - discount</code> semua barisnya di <code>app.order_items</code>. Tampilkan <code>channel</code> dan nilai rata-rata, dibulatkan 2 digit.",
      solution: "select o.channel, round(sum(oi.qty * oi.unit_price - oi.discount) / count(distinct o.order_id), 2) as rata_rata_per_pesanan from app.orders o join app.order_items oi on oi.order_id = o.order_id group by o.channel",
      why: "AVG(qty * unit_price - discount) menghitung rata-rata per baris produk, bukan per pesanan. Yang benar: total nilai dibagi jumlah pesanan berbeda, count(distinct order_id).", hint: "Grain hasil JOIN adalah baris produk. Bagi dengan jumlah pesanan, bukan jumlah baris." },
    { id: "model-02-12", kind: "fix", prompt: "Query ini seharusnya menghitung total ongkos kirim per <code>channel</code>, tetapi hasilnya lebih dari dua kali lipat angka yang benar. Perbaiki.",
      start: "select o.channel, sum(o.shipping_fee) as total_ongkir\nfrom app.orders o\njoin app.order_items oi on oi.order_id = o.order_id\ngroup by o.channel;",
      solution: "select channel, sum(shipping_fee) as total_ongkir from app.orders group by channel",
      why: "Ongkos kirim dicatat per pesanan. Setelah JOIN ke isi pesanan, setiap ongkir terulang sebanyak jumlah produk. Hitung di grain pesanan saja, tanpa JOIN.", hint: "Grain shipping_fee apa? Apakah JOIN-nya dibutuhkan?" },
    { id: "model-02-13", kind: "number", prompt: "Untuk pesanan Januari–Oktober 2025, berapa selisih antara jumlah pelanggan unik per bulan yang dijumlahkan dan jumlah pelanggan unik sebenarnya di periode itu?",
      answerSql: "select count(distinct customer_id::text || '-' || to_char(order_ts, 'YYYY-MM')) - count(distinct customer_id) from app.orders where order_ts >= '2025-01-01'",
      why: "Pasangan pelanggan-bulan berjumlah 4.314, pelanggan unik 1.352, selisihnya 2.962. Query: select count(distinct customer_id::text || '-' || to_char(order_ts, 'YYYY-MM')) - count(distinct customer_id) from app.orders where order_ts >= '2025-01-01'.", hint: "Hitung pasangan pelanggan dan bulan yang berbeda, lalu kurangi dengan jumlah pelanggan yang berbeda." },
    { id: "model-02-14", kind: "explain", prompt: "Rancang tabel fakta untuk proses pengembalian barang (<code>app.returns</code>) dengan empat langkah desain dari bab ini. Sebutkan grain, dimensi, measure, dan jenis tabel faktanya.",
      model: "Proses bisnis: pengembalian barang oleh pelanggan. Grain: 1 baris = 1 pengembalian untuk 1 baris pesanan, sama dengan app.returns. Dimensi: tanggal pengembalian (dari return_ts), produk (lewat order_id dan line_no ke app.order_items), dan pelanggan (lewat app.orders); alasan pengembalian (reason) juga bisa menjadi kolom penyaring. Measure: jumlah barang dikembalikan (qty, additive), dan bisa ditambah nilai barang yang dikembalikan (qty dikali harga satuan dari app.order_items). Jenisnya transaction fact table, karena setiap pengembalian adalah satu kejadian yang dicatat sekali.",
      hint: "Mulai dari grain app.returns di kamus data, lalu tanyakan: siapa, apa, kapan, dan angka apa yang diukur." },
  ];
