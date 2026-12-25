// Bab 4 Data Modeling: membangun tabel fakta (lookup surrogate key, point-in-time join SCD2, unknown member,
// accumulating snapshot, mart ringkasan bulanan, rekonsiliasi ke sumber).
// Setiap latihan dijalankan di transaksi yang dibatalkan, jadi dimensi dan fakta dibuat ulang di setup setiap contoh dan soal.

// Dimensi dari bab model-03, disalin persis dari solusi soal build di sana (model-03-04, -07, -13).
import { drills, DIM_DATE, DIM_PRODUCT, DIM_CUSTOMER, EXTRA_ROWS, DIMS, STALE_PRODUCT, FACT_ORDER_LINE, FUL_SELECT, FACT_FULFILLMENT, NEW_MILESTONES, MERGE_FULFILLMENT, MART, noFk, WITH_ORDER_LINE, WITH_FULFILLMENT } from "./soal/model-04.js";

export default {
  id: "model-04",
  part: "model",
  title: "Membangun tabel fakta",
  minutes: 110,
  goals: [
    "Menetapkan grain tabel fakta sebagai kalimat sebelum menulis SQL, lalu mempelajari data sumbernya dengan query.",
    "Mengisi tabel fakta dengan mencari surrogate key dimensi lewat JOIN, termasuk versi SCD tipe 2 yang berlaku pada tanggal kejadian.",
    "Mengarahkan baris yang dimensinya tidak ditemukan ke unknown member (-1), supaya total tetap cocok dengan sumber.",
    "Membangun transaction fact table, accumulating snapshot yang diperbarui saat tonggak baru terjadi, dan mart ringkasan bulanan.",
    "Memeriksa hasil muatan dengan membandingkan jumlah baris dan total angka ke sumber, lalu memilih tabel atau materialized view untuk mart.",
  ],
  terms: [
    { term: "lookup surrogate key", def: "Langkah mencari surrogate key dimensi untuk setiap baris fakta, dengan JOIN dari natural key di sumber ke natural key di tabel dimensi." },
    { term: "point-in-time join", def: "JOIN ke dimensi SCD tipe 2 yang memilih versi yang berlaku pada tanggal kejadian, dengan syarat tanggal kejadian <code>between valid_from and valid_to</code>." },
    { term: "late arriving dimension", def: "Keadaan ketika baris fakta sudah datang, tetapi anggota dimensinya belum dimuat ke tabel dimensi. Salah satu cara menanganinya: baris fakta itu sementara diarahkan ke unknown member." },
    { term: "tonggak", def: "Tahap penting dalam perjalanan sebuah proses, misalnya pesanan dibuat, dikirim, dan diterima. Di accumulating snapshot, setiap tonggak punya kolom tanggal sendiri. Dalam bahasa Inggris disebut <i>milestone</i>." },
    { term: "rekonsiliasi", def: "Pemeriksaan bahwa hasil muatan cocok dengan sumbernya: jumlah baris, total setiap angka, dan tidak ada kunci kosong atau baris dobel." },
  ],
  introduces: [],
  sections: [
    {
      title: "Dari dimensi ke tabel fakta",
      html: `<p>Di bab dimensi kamu membangun <code>dw.dim_date</code>, <code>dw.dim_product</code>, dan <code>dw.dim_customer</code>. Bab ini membangun tabel fakta yang merujuk ke dimensi itu, lalu satu ringkasan bulanan untuk laporan di skema <code>mart</code>.</p>
<p>Setiap contoh dan soal membuat ulang ketiga dimensi itu dengan SQL yang sama persis dengan bab dimensi, sebelum query-mu dijalankan. Ada dua baris tambahan yang dibuat bab ini:</p>
<ul><li><code>dw.dim_date</code> mendapat baris <code>date_key</code> -1 dengan <code>month_name</code> dan <code>day_name</code> 'Belum terjadi'. Kolom <code>full_date</code> wajib diisi dan unik, jadi baris ini diberi tanggal 9999-12-31, tanggal jauh di depan yang sama dengan <code>valid_to</code> versi terbaru. Baris ini dipakai untuk tonggak yang belum terjadi.</li>
<li><code>dw.dim_customer</code> mendapat unknown member <code>customer_sk</code> -1 ('Pelanggan tidak diketahui'). Kolom <code>customer_sk</code> memakai <code>generated always</code>, jadi nilai -1 hanya bisa diisi dengan <code>overriding system value</code>. <code>dw.dim_product</code> sudah punya baris -1 sejak bab dimensi.</li></ul>`,
    },
    {
      title: "Pelajari sumber dengan query dulu",
      html: `<p>Sebelum menulis tabel fakta, hitung isi sumbernya. Angka ini menjadi patokan saat memeriksa hasil, dan menunjukkan kasus yang harus ditangani:</p>
<ul><li>12.007 pesanan, 28.495 baris isi pesanan, 11.715 pembayaran, 11.247 pengiriman, dan 370 pengembalian.</li>
<li>760 pesanan tidak punya baris pengiriman: 747 berstatus cancelled dan 13 processing. Ada 49 pengiriman yang belum diterima, semuanya berstatus shipped.</li>
<li>370 baris pengembalian milik 319 pesanan, semuanya berstatus returned. Semua barang dikembalikan 1 sampai 8 hari setelah diterima.</li>
<li>227 pesanan punya dua pembayaran, 11.261 punya satu, dan 519 tidak punya pembayaran sama sekali. Alasan 519 pesanan itu tidak punya pembayaran tidak diketahui dari data.</li></ul>`,
      examples: [
        { sql: "select o.status,\n       count(*) as pesanan,\n       count(s.order_id) as sudah_dikirim,\n       count(s.delivered_ts) as sudah_diterima\nfrom app.orders as o\nleft join app.shipments as s on s.order_id = o.order_id\ngroup by o.status\norder by o.status;", note: "COUNT(kolom) tidak menghitung NULL, jadi tiga kolom angka langsung menunjukkan berapa pesanan yang sampai di setiap tahap." },
        { sql: "select jumlah_pembayaran, count(*) as pesanan\nfrom (\n  select o.order_id, count(p.payment_id) as jumlah_pembayaran\n  from app.orders as o\n  left join app.payments as p on p.order_id = o.order_id\n  group by o.order_id\n) as x\ngroup by jumlah_pembayaran\norder by jumlah_pembayaran;", note: "Satu pesanan bisa punya 0, 1, atau 2 pembayaran. Karena itu pembayaran harus menjadi tabel fakta sendiri, bukan kolom di fakta pesanan." },
      ],
    },
    {
      title: "Tetapkan grain sebelum menulis SQL",
      html: `<p>Seperti di bab desain dimensional, tulis grain sebagai kalimat dulu. Kalimat itu menentukan tabel sumber utama dan kunci utama tabel fakta:</p>
<div class="tw"><table class="t"><tr><th>Tabel</th><th>Grain</th><th>Sumber utama</th><th>Jenis</th></tr>
<tr><td><code>dw.fact_order_line</code></td><td>1 baris = 1 produk di 1 pesanan</td><td><code>app.order_items</code> (28.495)</td><td>transaction fact table</td></tr>
<tr><td><code>dw.fact_payment</code></td><td>1 baris = 1 transaksi pembayaran</td><td><code>app.payments</code> (11.715)</td><td>transaction fact table</td></tr>
<tr><td><code>dw.fact_fulfillment</code></td><td>1 baris = 1 pesanan, dari dibuat sampai diterima</td><td><code>app.orders</code> (12.007)</td><td>accumulating snapshot</td></tr>
<tr><td><code>mart.sales_monthly</code></td><td>1 baris = 1 bulan</td><td><code>dw.fact_order_line</code></td><td>ringkasan (agregat) per periode</td></tr></table></div>
<p>Kunci utama tabel fakta adalah kolom yang membentuk grain: <code>(order_id, line_no)</code> untuk isi pesanan. Dengan PRIMARY KEY, database menolak baris dobel, sehingga kesalahan JOIN yang membuat baris berlipat langsung gagal, bukan diam-diam menggandakan total.</p>`,
    },
    {
      title: "Lookup surrogate key dengan JOIN",
      html: `<p>Tabel fakta menyimpan surrogate key, sedangkan sumber hanya punya natural key. <b>Lookup surrogate key</b> (<i>lookup</i> = mencari) adalah JOIN dari natural key di sumber ke natural key di dimensi, lalu mengambil surrogate key-nya: <code>product_id</code> ke <code>dw.dim_product</code> untuk <code>product_sk</code>, dan tanggal pesan ke <code>full_date</code> di <code>dw.dim_date</code> untuk <code>date_key</code>.</p>
<p>Pakai LEFT JOIN, bukan JOIN biasa. JOIN biasa membuang baris fakta yang dimensinya tidak ditemukan, dan totalnya tidak lagi cocok dengan sumber. Dengan LEFT JOIN, baris itu tetap ada dengan kunci NULL, lalu <code>coalesce(…, -1)</code> mengarahkannya ke unknown member.</p>
<p><code>date_key</code> sebenarnya bisa dihitung langsung dengan <code>to_char(o.order_ts, 'YYYYMMDD')::integer</code>. JOIN ke dimensi tanggal tetap lebih aman: tanggal di luar rentang dimensi (1 Januari 2024 sampai 31 Desember 2025) akan mendapat -1, bukan kunci yang tidak punya pasangan.</p>`,
      examples: [{ setup: DIMS, sql: "select oi.order_id, oi.line_no, oi.product_id,\n       coalesce(p.product_sk, -1) as product_sk,\n       coalesce(d.date_key, -1) as order_date_key\nfrom app.order_items as oi\njoin app.orders as o on o.order_id = oi.order_id\nleft join dw.dim_product as p on p.product_id = oi.product_id\nleft join dw.dim_date as d on d.full_date = o.order_ts::date\nwhere oi.order_id between 100001 and 100003\norder by oi.order_id, oi.line_no;", note: "Di dimensi ini product_sk kebetulan sama dengan product_id, karena produk dimuat urut product_id. Jangan mengandalkannya; selalu ambil kuncinya lewat JOIN." }],
    },
    {
      title: "Point-in-time join untuk SCD tipe 2",
      html: `<p><code>dw.dim_customer</code> menyimpan beberapa versi per pelanggan. Menyamakan <code>customer_id</code> saja akan mencocokkan setiap baris fakta dengan semua versi pelanggannya, sehingga barisnya berlipat. <b>Point-in-time join</b> menambahkan syarat tanggal, supaya yang terpilih hanya versi yang berlaku saat kejadian:</p>
<pre class="sql"><code>left join dw.dim_customer as c
  on c.customer_id = o.customer_id
 and o.order_ts::date between c.valid_from and c.valid_to</code></pre>
<p>Rentang versi tidak tumpang-tindih dan tidak bercelah, jadi setiap pesanan menemukan tepat satu versi. Dari 28.495 baris isi pesanan, 6.987 baris (milik 2.952 pesanan) jatuh di versi yang sekarang bukan versi terbaru. Kalau kamu memakai <code>is_current</code>, baris-baris itu tercatat dengan kota dan segmen terbaru, bukan keadaan saat memesan.</p>
<p>Dokumentasi Microsoft Fabric menyarankan mengambil versi terbaru saat memuat fakta dari dimensi SCD tipe 2. Saran itu cocok untuk muatan rutin yang dijalankan berkala: menurut dokumentasi yang sama, dimensi diproses lebih dulu, baru fakta, sehingga untuk fakta yang baru terjadi, versi terbaru memang versi yang berlaku saat kejadian. Bab ini memuat riwayat hampir dua tahun sekaligus, jadi versi terbaru belum tentu versi saat kejadian, dan syarat tanggal di atas diperlukan.</p>
<p>Setelah <code>customer_sk</code> versi yang benar tersimpan di tabel fakta, laporan cukup JOIN lewat <code>customer_sk</code>; syarat tanggal tidak perlu ditulis ulang.</p>`,
      examples: [{ setup: DIMS, sql: "select o.order_id, o.order_ts::date as tanggal_pesan,\n       c.customer_sk, c.segment, c.valid_from, c.valid_to\nfrom app.orders as o\nleft join dw.dim_customer as c\n  on c.customer_id = o.customer_id\n and o.order_ts::date between c.valid_from and c.valid_to\nwhere o.customer_id = 871\n  and o.order_ts >= '2025-02-01' and o.order_ts < '2025-03-01'\norder by o.order_ts;", note: "Pelanggan 871 memesan dua kali di Februari 2025. Pesanan 15 Februari jatuh di versi Reguler; pesanan 28 Februari jatuh di versi Silver, yang mulai berlaku pada potret 28 Februari." }],
    },
    {
      title: "Unknown member di tabel fakta",
      html: `<p>Di data TokoKita, setiap baris isi pesanan menemukan pasangannya di ketiga dimensi. Di gudang data sungguhan, keadaan itu tidak bisa diandalkan. Contohnya <b>late arriving dimension</b>: baris fakta sudah datang, tetapi anggota dimensinya belum dimuat.</p>
<p>Contoh di bawah dan soal pertama tabel fakta memakai skenario ini: <code>dw.dim_product</code> dibuat seolah terakhir dimuat 31 Mei 2025, sehingga 5 produk yang mulai dijual Juni 2025 (<code>created_at</code> mulai 2025-06-01) belum ada di dimensi. Produk itu punya 216 baris isi pesanan. Dengan JOIN biasa, 216 baris hilang dari fakta. Dengan LEFT JOIN dan <code>coalesce(…, -1)</code>, semua 28.495 baris masuk, dan 216 di antaranya berkunci -1.</p>
<p>Baris -1 bukan tempat permanen. Setelah dimensinya diperbarui, kunci baris-baris itu harus diganti dengan kunci yang benar. Dokumentasi Microsoft Fabric menyebut cara lain kalau natural key-nya pasti benar: langsung tambahkan baris dimensi baru yang baru berisi natural key itu (disebut <i>inferred member</i>, anggota yang diduga), pakai surrogate key-nya di fakta, lalu lengkapi barisnya saat keterangannya datang.</p>`,
      examples: [{ setup: `${DIMS}\n${STALE_PRODUCT}`, sql: "select coalesce(p.product_sk, -1) = -1 as produk_tidak_ditemukan,\n       count(*) as baris,\n       sum(oi.qty * oi.unit_price - oi.discount) as nilai_bersih\nfrom app.order_items as oi\nleft join dw.dim_product as p on p.product_id = oi.product_id\ngroup by coalesce(p.product_sk, -1) = -1\norder by produk_tidak_ditemukan;", note: "Baris yang produknya tidak ditemukan tetap terhitung. Ganti LEFT JOIN dengan JOIN, dan kelompok true hilang." }],
    },
    {
      title: "Degenerate dimension dan measure yang disimpan",
      html: `<p><code>order_id</code> dan <code>line_no</code> disimpan langsung di tabel fakta tanpa tabel dimensi sendiri. Keduanya degenerate dimension: tidak punya keterangan lain, tetapi berguna untuk melacak baris fakta ke pesanan asalnya, dan bersama-sama membentuk grain.</p>
<p>Measure di <code>dw.fact_order_line</code>:</p>
<ul><li><code>qty</code>, <code>gross_amount</code> (qty × harga satuan), <code>discount</code>, dan <code>net_amount</code> (gross dikurangi potongan). Keempatnya additive.</li>
<li><code>net_amount</code> sebenarnya bisa dihitung dari dua kolom lain. Kolom ini tetap disimpan supaya semua laporan memakai rumus yang sama, dihitung sekali saat dimuat.</li>
<li>Harga satuan dan persen diskon tidak disimpan. Keduanya non-additive, jadi dihitung di laporan dari jumlahnya: <code>sum(gross_amount) / sum(qty)</code> dan <code>sum(discount) / sum(gross_amount)</code>.</li>
<li>Ongkos kirim (<code>shipping_fee</code>) tidak masuk, karena grain-nya per pesanan. Kalau ditempel ke setiap baris produk, nilainya terulang.</li></ul>`,
    },
    {
      title: "Membangun dw.fact_order_line",
      html: `<p>Pola pemuatan tabel fakta selalu sama: CREATE TABLE dengan kunci utama sesuai grain dan REFERENCES ke setiap dimensi, lalu satu INSERT … SELECT dari tabel sumber dengan LEFT JOIN ke setiap dimensi. Contoh di bawah memakai dimensi lengkap.</p>
<pre class="sql"><code>${FACT_ORDER_LINE.replace(/</g, "&lt;")}</code></pre>
<p>Perhatikan bahwa JOIN ke <code>app.orders</code> tetap JOIN biasa. Tabel itu bukan dimensi, melainkan bagian sumber yang memberi tanggal pesan dan pelanggan, dan setiap baris isi pesanan pasti punya pesanan karena foreign key di <code>app.order_items</code>.</p>`,
      examples: [{ setup: WITH_ORDER_LINE, sql: "select *\nfrom dw.fact_order_line\norder by order_id, line_no\nlimit 5;", note: "Isinya hanya kunci dan angka. Nama produk, kota pelanggan, dan nama bulan didapat lewat JOIN ke dimensi." }],
    },
    {
      title: "Memeriksa hasil: rekonsiliasi ke sumber",
      html: `<p>Setelah memuat, jangan langsung percaya. <b>Rekonsiliasi</b> berarti membandingkan hasil dengan sumber:</p>
<ol><li>Jumlah baris fakta sama dengan jumlah baris sumber pada grain yang sama.</li>
<li>Total setiap measure sama dengan total yang dihitung dari sumber.</li>
<li>Tidak ada kunci dimensi yang NULL, dan jumlah baris -1 diketahui.</li>
<li>Grain unik: tidak ada dua baris dengan <code>(order_id, line_no)</code> yang sama.</li></ol>
<p>Kalau langkah 1 meleset ke atas, biasanya ada JOIN yang membuat baris berlipat, misalnya JOIN ke <code>dw.dim_customer</code> tanpa syarat tanggal. Kalau meleset ke bawah, ada JOIN biasa yang membuang baris.</p>`,
      examples: [{ setup: WITH_ORDER_LINE, sql: "select 'fakta' as asal, count(*) as baris, sum(qty) as qty, sum(net_amount) as nilai_bersih\nfrom dw.fact_order_line\nunion all\nselect 'sumber', count(*), sum(qty), sum(qty * unit_price - discount)\nfrom app.order_items\nunion all\nselect 'kunci -1 atau kosong',\n       count(*) filter (where customer_sk = -1 or product_sk = -1 or order_date_key = -1\n                          or customer_sk is null or product_sk is null or order_date_key is null),\n       null, null\nfrom dw.fact_order_line;", note: "Dua baris pertama harus sama: 28.495 baris, 41.206 barang, nilai bersih Rp 5.782.717.000. Baris ketiga 0 karena dimensinya lengkap." }],
    },
    {
      title: "dw.fact_payment: versi pelanggan pada tanggal bayar",
      html: `<p>Grain-nya 1 baris = 1 transaksi pembayaran, kunci utamanya <code>payment_id</code>. Pelanggan diambil lewat <code>app.orders</code>, dan versinya dicari pada tanggal pembayaran (<code>paid_ts</code>), karena itulah tanggal kejadian di proses ini. Ada 2.228 pembayaran yang tanggalnya berbeda dengan tanggal pesanannya, paling jauh 10 hari. Untuk 6 pembayaran, perbedaan itu membuat versi pelanggannya berbeda dengan versi pada tanggal pesan.</p>
<p>Kolom <code>method</code> (cara bayar) dan <code>status</code> disimpan langsung sebagai teks, supaya soalnya tetap pendek. Di gudang data yang lebih besar, keduanya cocok digabung menjadi satu junk dimension. <code>status</code> refunded berarti uang dikembalikan karena pesanan dibatalkan (menurut kamus data); di sini ada 234 pembayaran refunded dan 11.481 success.</p>`,
    },
    {
      title: "Accumulating snapshot: dw.fact_fulfillment",
      html: `<p>Accumulating snapshot mencatat perjalanan satu pesanan dalam satu baris, dengan satu kolom kunci tanggal untuk setiap <b>tonggak</b>: <code>order_date_key</code>, <code>shipped_date_key</code>, <code>delivered_date_key</code>, dan <code>returned_date_key</code> (tanggal pengembalian pertama). Ada 51 pesanan dengan lebih dari satu baris pengembalian. Di data ini semua baris pengembalian satu pesanan jatuh di tanggal yang sama, tetapi aturan "tanggal pertama" tetap ditulis supaya hasilnya pasti kalau kelak tanggalnya berbeda. Ini contoh role-playing dimension: empat kolom merujuk ke <code>dw.dim_date</code> yang sama.</p>
<p>Tonggak yang belum terjadi mendapat kunci -1 ('Belum terjadi'). Measure-nya durasi dalam hari: <code>days_to_ship</code> (pesan ke kirim), <code>days_in_transit</code> (kirim ke terima), dan <code>days_to_deliver</code> (pesan ke terima), dihitung dengan mengurangi dua tanggal (<code>date - date</code> menghasilkan jumlah hari).</p>
<p>Durasi tonggak yang belum terjadi dibiarkan NULL, bukan 0. AVG melewati NULL, sehingga rata-rata hari di jalan hanya dihitung dari 11.198 pesanan yang sudah diterima. Kalau 809 pesanan yang belum diterima diisi 0, rata-ratanya turun padahal tidak ada barang yang lebih cepat sampai.</p>`,
      examples: [{ setup: WITH_FULFILLMENT, sql: "select f.order_id, f.order_date_key, f.shipped_date_key, f.delivered_date_key,\n       f.returned_date_key, f.days_to_ship, f.days_in_transit, f.days_to_deliver\nfrom dw.fact_fulfillment as f\nwhere f.order_id in (100001, 100005, 111920, 111983)\norder by f.order_id;", note: "100005 tidak punya pengiriman, jadi tiga tonggak terakhirnya -1. 111920 sudah dikirim tetapi belum diterima. 111983 masih processing." }],
    },
    {
      title: "Memperbarui baris saat tonggak baru terjadi",
      html: `<p>Baris transaction fact table ditulis sekali dan tidak diubah, kecuali untuk memperbaiki kesalahan. Baris accumulating snapshot justru <b>diperbarui</b> setiap kali tonggak berikutnya terjadi: kolom kunci tanggal yang tadinya -1 diganti tanggal sungguhan, dan durasinya terisi.</p>
<p>Contoh di bawah mengubah sumber lebih dulu: pesanan 111920 diterima 1 November 2025, dan pesanan 111983 diserahkan ke kurir pada hari yang sama. Lalu MERGE menghitung ulang semua baris dari sumber. Baris yang sudah ada diperbarui (WHEN MATCHED), pesanan baru ditambahkan (WHEN NOT MATCHED). Karena isinya selalu dihitung dari sumber, MERGE ini idempoten: dijalankan dua kali, hasilnya sama.</p>
<p>MERGE ini memperbarui 12.007 baris setiap kali, walaupun hanya dua yang berubah. Untuk tabel besar, tambahkan syarat di WHEN MATCHED supaya hanya baris yang tonggaknya berubah yang ditulis.</p>`,
      examples: [{ setup: `${WITH_FULFILLMENT}\n${NEW_MILESTONES}`, sql: `${MERGE_FULFILLMENT}\n\nselect order_id, shipped_date_key, delivered_date_key, days_to_ship, days_in_transit, days_to_deliver\nfrom dw.fact_fulfillment\nwhere order_id in (111920, 111983)\norder by order_id;`, note: "111920 sekarang punya tanggal terima 20251101 dan 4 hari di jalan. 111983 punya tanggal kirim, tetapi tanggal terimanya masih -1." }],
    },
    {
      title: "Mart ringkasan bulanan",
      html: `<p><code>mart.sales_monthly</code> meringkas <code>dw.fact_order_line</code> per bulan untuk laporan: jumlah pesanan, jumlah pelanggan, barang, nilai kotor, potongan, dan nilai bersih. Bulan diambil dari <code>dw.dim_date</code> (<code>year</code> dan <code>month</code>), jadi tidak perlu rumus tanggal. Isinya semua pesanan yang dibuat, termasuk yang kemudian dibatalkan, sama seperti tabel faktanya; uang yang benar-benar diterima ada di <code>dw.fact_payment</code>.</p>
<p>Dua jebakan di kolom jumlah pelanggan (<code>customer_count</code>):</p>
<ul><li>Hitung <code>count(distinct c.customer_id)</code> dari dimensi, bukan <code>count(distinct f.customer_sk)</code>. Pelanggan yang berganti versi di tengah bulan punya dua <code>customer_sk</code> di bulan itu. Ini terjadi di Februari, April, dan September 2025, masing-masing satu pelanggan.</li>
<li>Kolom ini non-additive. Jumlah 22 angka bulanannya 8.885, padahal pelanggan berbeda yang pernah memesan hanya 1.410.</li></ul>`,
      examples: [{ setup: `${WITH_ORDER_LINE}\n${MART}`, sql: "select *\nfrom mart.sales_monthly\nwhere year = 2025\norder by year, month;", note: "Jumlah order_count semua bulan sama dengan 12.007 pesanan, karena setiap pesanan hanya punya satu tanggal pesan. Untuk customer_count, penjumlahan seperti itu tidak berlaku." }],
    },
    {
      title: "Tabel atau materialized view untuk mart",
      html: `<p>Mart bisa dibuat sebagai tabel (CREATE TABLE lalu INSERT … SELECT) atau sebagai materialized view (<code>create materialized view … as select …</code>) dari bab view dan index. Menurut dokumentasi PostgreSQL, materialized view mengingat query-nya dan diisi saat dibuat. Isinya tidak berubah saat tabel fakta berubah, sampai <code>refresh materialized view</code> dijalankan; perintah itu membuang isi lama dan menjalankan query-nya lagi.</p>
<ul><li><b>Materialized view</b> cocok kalau ringkasan cukup dihitung ulang seluruhnya setelah setiap muatan, dan query-nya pendek.</li>
<li><b>Tabel</b> cocok kalau butuh constraint (misalnya PRIMARY KEY di <code>(year, month)</code>), atau ingin memuat hanya bulan yang berubah dengan DELETE dan INSERT per bulan, tanpa menghitung ulang semua bulan.</li></ul>
<p>Contoh di bawah menambah satu baris fakta buatan untuk 31 Oktober 2025 setelah materialized view dibuat. View biasa langsung menghitung ulang, jadi isinya 591 pesanan. Materialized view masih 590 sampai REFRESH dijalankan.</p>`,
      examples: [
        { setup: WITH_ORDER_LINE, sql: "create schema mart;\ncreate materialized view mart.sales_monthly_mv as\nselect d.year, d.month, count(distinct f.order_id) as order_count, sum(f.net_amount) as net_amount\nfrom dw.fact_order_line as f\njoin dw.dim_date as d on d.date_key = f.order_date_key\ngroup by d.year, d.month;\ncreate view mart.sales_monthly_v as\nselect d.year, d.month, count(distinct f.order_id) as order_count, sum(f.net_amount) as net_amount\nfrom dw.fact_order_line as f\njoin dw.dim_date as d on d.date_key = f.order_date_key\ngroup by d.year, d.month;\n\n-- baris fakta buatan untuk contoh ini\ninsert into dw.fact_order_line (order_id, line_no, order_date_key, customer_sk, product_sk, qty, gross_amount, discount, net_amount)\nvalues (999001, 1, 20251031, -1, -1, 1, 100000, 0, 100000);\n\nselect 'materialized view' as sumber, order_count, net_amount from mart.sales_monthly_mv where year = 2025 and month = 10\nunion all\nselect 'view', order_count, net_amount from mart.sales_monthly_v where year = 2025 and month = 10;", note: "Materialized view menyimpan hasil saat dibuat. View biasa menjalankan query-nya setiap kali dibaca." },
        { setup: WITH_ORDER_LINE, sql: "create schema mart;\ncreate materialized view mart.sales_monthly_mv as\nselect d.year, d.month, count(distinct f.order_id) as order_count, sum(f.net_amount) as net_amount\nfrom dw.fact_order_line as f\njoin dw.dim_date as d on d.date_key = f.order_date_key\ngroup by d.year, d.month;\n\ninsert into dw.fact_order_line (order_id, line_no, order_date_key, customer_sk, product_sk, qty, gross_amount, discount, net_amount)\nvalues (999001, 1, 20251031, -1, -1, 1, 100000, 0, 100000);\nrefresh materialized view mart.sales_monthly_mv;\n\nselect order_count, net_amount\nfrom mart.sales_monthly_mv\nwhere year = 2025 and month = 10;", note: "Setelah REFRESH, isinya 591 pesanan dan nilai bersihnya bertambah Rp 100.000." },
      ],
    },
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
  ],
  drills,
};
