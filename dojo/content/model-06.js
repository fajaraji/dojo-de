// Bab 6 Data Modeling: uji kualitas data (unique, not null, relasi, accepted values, freshness, volume),
// kumpulan uji dengan UNION ALL, dan rekonsiliasi mart.sales_monthly dengan raw.finance_monthly.
// Setiap latihan dijalankan di transaksi yang dibatalkan, jadi dimensi, fakta, dan mart dibuat ulang di setup.

// Dimensi, tabel fakta, dan mart disalin persis dari bab model-04 (DIM_DATE, DIM_PRODUCT, DIM_CUSTOMER, EXTRA_ROWS,
// FACT_ORDER_LINE, MART). FACT_ORDER_LINE dipecah menjadi CREATE dan INSERT supaya INSERT yang sama bisa dipakai
// untuk skenario tabel fakta tanpa constraint.
import { drills, DIM_DATE, DIM_PRODUCT, DIM_CUSTOMER, EXTRA_ROWS, DIMS, FACT_CREATE, FACT_INSERT, FACT_ORDER_LINE, MART, WITH_MART, FACT_LOOSE, PLANT, RUSAK, SKU_BERSIH, MONTHLY } from "./soal/model-06.js";


const SUITE = `with uji as (
  select 'unique: grain dw.fact_order_line' as nama_uji, count(*) as jumlah_pelanggar
  from (
    select order_id, line_no
    from dw.fact_order_line
    group by order_id, line_no
    having count(*) > 1
  ) as t
  union all
  select 'not null: kunci dw.fact_order_line', count(*)
  from dw.fact_order_line
  where order_date_key is null or customer_sk is null or product_sk is null
  union all
  select 'relasi: customer_sk ke dw.dim_customer', count(*)
  from dw.fact_order_line as f
  where f.customer_sk is not null
    and not exists (select 1 from dw.dim_customer as c where c.customer_sk = f.customer_sk)
  union all
  select 'relasi: product_sk ke dw.dim_product', count(*)
  from dw.fact_order_line as f
  where f.product_sk is not null
    and not exists (select 1 from dw.dim_product as p where p.product_sk = f.product_sk)
  union all
  select 'accepted values: raw.orders_batch2.status', count(*)
  from raw.orders_batch2
  where status not in ('processing', 'shipped', 'completed', 'cancelled', 'returned')
     or status is null
  union all
  select 'freshness: raw.web_events', count(*)
  from (select max(event_ts) as terakhir from raw.web_events) as t
  where t.terakhir < date '2025-10-31'
)
select nama_uji, jumlah_pelanggar,
       case when jumlah_pelanggar = 0 then 'lulus' else 'gagal' end as hasil
from uji;`;

const BRIDGE = `with pesanan as (
  select o.order_id,
         date_trunc('month', o.order_ts)::date as bulan,
         o.status,
         o.shipping_fee,
         i.nilai_bersih,
         p.uang_masuk
  from app.orders as o
  join (
    select order_id, sum(qty * unit_price - discount) as nilai_bersih
    from app.order_items
    group by order_id
  ) as i on i.order_id = o.order_id
  left join (
    select order_id, sum(amount) as uang_masuk
    from app.payments
    where status = 'success'
    group by order_id
  ) as p on p.order_id = o.order_id
),
per_bulan as (
  select bulan,
         sum(shipping_fee) filter (where uang_masuk is not null) as ongkir,
         -sum(nilai_bersih) filter (where status = 'cancelled') as batal,
         coalesce(-sum(nilai_bersih) filter (where status <> 'cancelled' and uang_masuk is null), 0) as belum_dibayar
  from pesanan
  group by bulan
),
geser as (
  select bulan, sum(nilai) as beda_bulan_bayar
  from (
    select date_trunc('month', pa.paid_ts)::date as bulan, pa.amount as nilai
    from app.payments as pa
    where pa.status = 'success'
    union all
    select date_trunc('month', o.order_ts)::date, -pa.amount
    from app.payments as pa
    join app.orders as o on o.order_id = pa.order_id
    where pa.status = 'success'
  ) as x
  group by bulan
)
select m.year, m.month,
       f.gross_sales - m.net_amount as selisih,
       b.ongkir, b.batal, b.belum_dibayar, g.beda_bulan_bayar,
       f.gross_sales - m.net_amount - b.ongkir - b.batal - b.belum_dibayar - g.beda_bulan_bayar as belum_terjelaskan
from mart.sales_monthly as m
join raw.finance_monthly as f
  on extract(year from f.bln) = m.year and extract(month from f.bln) = m.month
join per_bulan as b on b.bulan = f.bln
join geser as g on g.bulan = f.bln
order by m.year, m.month;`;

export default {
  id: "model-06",
  part: "model",
  title: "Uji kualitas data & rekonsiliasi",
  minutes: 100,
  goals: [
    "Menulis uji data sebagai query yang mengembalikan baris pelanggar: 0 baris berarti lulus.",
    "Menguji grain unik, kolom wajib terisi, relasi ke dimensi (orphan), nilai yang diizinkan, kesegaran data, dan volume.",
    "Menggabung beberapa uji menjadi satu tabel ringkas dengan UNION ALL dan menyimpannya ke tabel hasil uji.",
    "Membandingkan <code>mart.sales_monthly</code> dengan laporan keuangan per bulan, memakai toleransi, dan menjelaskan setiap selisih dengan angka dari query.",
  ],
  terms: [
    { term: "kualitas data", def: "Seberapa layak data dipercaya untuk dipakai: tidak ada baris dobel, kolom wajib terisi, kunci punya pasangan, nilainya sah, datanya baru, dan jumlahnya wajar." },
    { term: "uji data", def: "Query yang mencari baris yang melanggar satu aturan. Hasil 0 baris berarti lulus. Dalam bahasa Inggris disebut <i>data test</i>." },
    { term: "orphan", def: "Baris yatim: baris yang kuncinya merujuk ke baris yang tidak ada, misalnya baris fakta dengan <code>customer_sk</code> yang tidak ada di dimensi pelanggan." },
    { term: "accepted values", def: "Uji nilai yang diizinkan: kolom kategori hanya boleh berisi nilai dari daftar yang sah, misalnya lima status pesanan di kamus data." },
    { term: "freshness", def: "Kesegaran data: umur data terbaru dibanding \"hari ini\". Uji freshness gagal kalau umurnya melewati batas yang disepakati." },
    { term: "uji volume", def: "Uji yang gagal kalau jumlah baris periode terbaru turun jauh di bawah biasanya, misalnya kurang dari separuh rata-rata harian 28 hari sebelumnya." },
    { term: "rekonsiliasi", def: "Lebih luas dari pengertian di bab tabel fakta: membandingkan dua angka yang seharusnya menceritakan hal yang sama (misalnya mart dan laporan keuangan, atau hasil muatan dan sumbernya), lalu menjelaskan setiap perbedaannya." },
    { term: "selisih", def: "Beda antara dua angka yang direkonsiliasi. Di bab ini: angka finance dikurangi angka mart. Dalam bahasa Inggris disebut <i>variance</i>." },
    { term: "toleransi", def: "Batas selisih yang masih diterima tanpa penjelasan, misalnya Rp 1.000 atau 0,5% dari angka pembanding." },
  ],
  introduces: ["ABS()"],
  sections: [
    {
      title: "Kualitas data dan uji data",
      html: `<p><b>Kualitas data</b> adalah seberapa layak data dipercaya untuk dipakai: tidak ada baris dobel, kolom wajib terisi, setiap kunci punya pasangan di tabel rujukannya, nilainya masuk daftar yang sah, datanya baru, dan jumlahnya wajar. Data yang rusak tetap menghasilkan laporan. Hanya angkanya yang salah, dan kesalahan itu jarang terlihat dari laporannya sendiri.</p>
<p><b>Uji data</b> (<i>data test</i>) adalah query yang mencari baris yang melanggar satu aturan. Hasil 0 baris berarti lulus. Kalau ada baris, uji gagal, dan baris itulah yang perlu diperiksa. Alat seperti dbt (alat untuk menulis dan menjalankan transformasi data dengan SQL, dibahas di Bagian 5) memakai pola yang sama: menurut dokumentasinya, setiap uji dbt adalah SELECT yang mencari baris gagal, dan lulus kalau hasilnya 0 baris. Empat uji bawaannya (unique, not_null, accepted_values, relationships) sama dengan empat uji pertama di bab ini.</p>
<p>Constraint dari bab DDL juga menjaga kualitas, dengan cara menolak data buruk saat ditulis. Uji tetap dibutuhkan karena tiga hal: tabel di skema <code>raw</code> tidak punya constraint sama sekali, tabel gudang data tidak selalu dibuat dengan constraint, dan aturan seperti "data harus baru" tidak bisa ditulis sebagai constraint.</p>
<p>Contoh di bawah membaca <code>information_schema.table_constraints</code>, view katalog standar SQL yang berisi satu baris per constraint. Menurut dokumentasi PostgreSQL, constraint NOT NULL juga dicatat di sini dengan jenis CHECK.</p>`,
      examples: [{ sql: "select table_schema, constraint_type, count(*) as jumlah\nfrom information_schema.table_constraints\nwhere table_schema in ('app', 'raw')\ngroup by table_schema, constraint_type\norder by table_schema, constraint_type;", note: "Skema app punya 11 PRIMARY KEY, 12 FOREIGN KEY, 1 UNIQUE, dan 54 CHECK, yang semuanya constraint NOT NULL. Skema raw tidak muncul sama sekali karena tidak punya satu pun constraint." }],
    },
    {
      title: "Skenario latihan: data yang sengaja dirusak",
      html: `<p>Tabel <code>app.*</code> dan tabel fakta dari bab tabel fakta dijaga constraint, sehingga uji pada data asli kebanyakan lulus. Supaya kamu bisa melihat uji yang gagal, sebagian contoh dan soal memakai skenario ini:</p>
<ul><li>Dimensi dibuat dengan SQL yang sama persis dengan bab tabel fakta.</li>
<li><code>dw.fact_order_line</code> punya kolom yang sama dan diisi dengan INSERT yang sama, tetapi tabelnya dibuat tanpa NOT NULL, PRIMARY KEY, dan REFERENCES.</li>
<li>Kerusakan yang ditanam: 3 baris pesanan 111991 dimuat dua kali; <code>product_sk</code> 3 baris pesanan 111994 dikosongkan; <code>customer_sk</code> 5 baris pesanan 111992 diganti 99999, nomor yang tidak ada di <code>dw.dim_customer</code>.</li>
<li>Di <code>raw.orders_batch2</code>, status pesanan 111445 diganti 'Completed', 111456 diganti 'complete', dan 111470 dikosongkan.</li></ul>
<p>Soal yang memakai skenario ini menyebutnya di pertanyaan. Data mentah lain dipakai apa adanya, dan beberapa memang punya masalah.</p>`,
      examples: [{ setup: RUSAK, sql: "select (select count(*) from dw.fact_order_line) as baris_fakta,\n       (select count(*) from app.order_items) as baris_sumber;", note: "Fakta punya 28.498 baris, sumber 28.495. Tiga baris lebihnya adalah pesanan 111991 yang termuat dua kali." }],
    },
    {
      title: "Uji unique: grain tidak dobel",
      html: `<p>Uji unique memeriksa bahwa kolom pembentuk grain tidak punya nilai kembar: GROUP BY kolom grain, lalu <code>having count(*) &gt; 1</code>. Setiap baris hasil adalah satu kunci yang muncul lebih dari sekali. Kalau baris dobel lolos, setiap total yang dihitung dari tabel fakta ikut berlipat.</p>
<p>Uji yang sama berguna untuk data mentah. Di <code>raw.supplier_price_upload</code>, hanya 1 pasang baris yang sama persis (baris 24 dan 55). Setelah kode produk dirapikan seperti di bab teks dan tanggal, ada 7 kode produk yang muncul dua kali. Di 2 pasangan, nama pemasoknya berbeda walaupun hurufnya sudah diseragamkan. Jadi jalankan uji unique pada nilai yang sudah dirapikan, bukan teks mentahnya.</p>`,
      examples: [
        { setup: RUSAK, sql: "select order_id, line_no, count(*) as jumlah\nfrom dw.fact_order_line\ngroup by order_id, line_no\nhaving count(*) > 1\norder by order_id, line_no;", note: "Tiga kunci gagal, semuanya milik pesanan 111991." },
        { sql: `select ${SKU_BERSIH} as sku_bersih,\n       count(*) as jumlah\nfrom raw.supplier_price_upload\ngroup by ${SKU_BERSIH}\nhaving count(*) > 1\norder by sku_bersih;`, note: "Tujuh kode produk muncul dua kali di berkas yang sama. Uji pada sku_text mentah hanya menemukan satu." },
      ],
    },
    {
      title: "Uji not null",
      html: `<p>Uji not null mencari baris yang kolom wajibnya kosong: <code>where kolom is null</code>. Di tabel fakta, kolom wajib minimal semua kunci dimensi dan semua measure. Beberapa kolom bisa diperiksa sekaligus dengan OR.</p>
<p>Ingat bahwa teks kosong (<code>''</code>) bukan NULL. Untuk kolom teks di data mentah, periksa keduanya. Contohnya <code>price_text</code> di <code>raw.supplier_price_upload</code>: tidak ada NULL, tetapi 1 barisnya berisi teks kosong.</p>`,
      examples: [{ setup: RUSAK, sql: "select order_id, line_no, order_date_key, customer_sk, product_sk\nfrom dw.fact_order_line\nwhere order_date_key is null\n   or customer_sk is null\n   or product_sk is null\norder by order_id, line_no;", note: "Tiga baris pesanan 111994 tanpa product_sk. Di laporan per merek, ketiganya akan hilang dari JOIN biasa." }],
    },
    {
      title: "Uji relasi: mencari orphan",
      html: `<p><b>Orphan</b> (baris yatim) adalah baris yang kuncinya merujuk ke baris yang tidak ada, misalnya baris fakta dengan <code>customer_sk</code> yang tidak ada di <code>dw.dim_customer</code>. Saat laporan memakai JOIN biasa ke dimensi, baris seperti ini hilang, dan totalnya mengecil tanpa pesan apa pun.</p>
<p>Uji relasi adalah anti-join dari bab JOIN: LEFT JOIN ke tabel rujukan lalu ambil yang pasangannya NULL, atau NOT EXISTS. Tambahkan syarat <code>customer_sk is not null</code>. Kunci kosong sudah ditangkap uji not null; kalau ikut dihitung di sini, satu masalah terhitung dua kali dengan nama uji yang salah.</p>
<p>Unknown member -1 bukan orphan, karena barisnya ada di dimensi. Jumlah baris -1 dipantau terpisah, seperti di bab tabel fakta.</p>`,
      examples: [
        { setup: RUSAK, sql: "select f.order_id, f.line_no, f.customer_sk\nfrom dw.fact_order_line as f\nleft join dw.dim_customer as c on c.customer_sk = f.customer_sk\nwhere f.customer_sk is not null\n  and c.customer_sk is null\norder by f.order_id, f.line_no;", note: "Lima baris pesanan 111992 merujuk ke customer_sk 99999." },
        { sql: `select s.row_no, ${SKU_BERSIH.replace("sku_text", "s.sku_text")} as sku_bersih\nfrom raw.supplier_price_upload as s\nwhere not exists (\n  select 1 from app.products as p\n  where p.sku = ${SKU_BERSIH.replace("sku_text", "s.sku_text")}\n)\norder by s.row_no;`, note: "Data asli: 4 baris berkas pemasok (baris 51–54) memakai kode produk yang tidak ada di app.products." },
      ],
    },
    {
      title: "Uji accepted values",
      html: `<p><b>Accepted values</b> (nilai yang diizinkan) memeriksa bahwa kolom kategori hanya berisi nilai dari daftar yang sah. Daftarnya diambil dari kamus data: status di <code>app.orders</code> hanya processing, shipped, completed, cancelled, atau returned. <code>raw.orders_batch2</code> berisi status terbaru pesanan yang sama, jadi bab ini memakai daftar yang sama untuknya.</p>
<p>Jebakannya NULL. Untuk status NULL, <code>status not in ('processing', …)</code> hasilnya tidak diketahui (logika tiga nilai), sehingga WHERE membuang baris itu. Tambahkan <code>or status is null</code> kalau kolomnya wajib diisi.</p>
<p>Uji ini juga menangkap perbedaan huruf besar dan salah ketik, seperti 'Completed' dan 'complete'. Tanpa uji, keduanya menjadi kelompok sendiri di laporan per status.</p>`,
      examples: [{ setup: RUSAK, sql: "select order_id, status\nfrom raw.orders_batch2\nwhere status not in ('processing', 'shipped', 'completed', 'cancelled', 'returned')\n   or status is null\norder by order_id;", note: "Tiga pelanggar. Hapus baris or status is null, dan pesanan 111470 lolos dari uji." }],
    },
    {
      title: "Uji freshness",
      html: `<p><b>Freshness</b> (kesegaran) memeriksa bahwa data terbaru tidak lebih tua dari batas yang disepakati. Umurnya dihitung dari "hari ini" (<code>date '2025-10-31'</code>) dikurangi tanggal data terakhir. Batasnya tergantung seberapa sering data datang: pesanan masuk setiap hari (670 dari 670 hari, 1 Januari 2024 sampai 31 Oktober 2025), jadi batasnya 0 hari; potret pelanggan diambil setiap akhir bulan, jadi batasnya 31 hari. Untuk data yang datang setiap jam, bandingkan dalam jam dengan <code>interval '6 hours'</code> dan sejenisnya.</p>
<p>Hasil contoh: <code>raw.web_events</code> berhenti pada 30 Oktober 2025 pukul 20:46:27, padahal pesanan tercatat sampai 31 Oktober pukul 22:57:41. Tidak ada satu pun aktivitas pada 31 Oktober. Penyebabnya tidak diketahui dari data. Tugas uji adalah menandainya, supaya ditanyakan ke pemilik sumbernya.</p>`,
      examples: [{ sql: "select tabel, data_terakhir, umur_hari, batas_hari\nfrom (\n  select 'app.orders' as tabel, max(order_ts) as data_terakhir,\n         date '2025-10-31' - max(order_ts)::date as umur_hari, 0 as batas_hari\n  from app.orders\n  union all\n  select 'raw.web_events', max(event_ts),\n         date '2025-10-31' - max(event_ts)::date, 0\n  from raw.web_events\n  union all\n  select 'raw.customer_snapshot', max(snapshot_date),\n         date '2025-10-31' - max(snapshot_date), 31\n  from raw.customer_snapshot\n) as t\nwhere umur_hari > batas_hari;", note: "Hanya raw.web_events yang gagal: umurnya 1 hari, batasnya 0. Hapus baris WHERE untuk melihat umur ketiga tabel." }],
    },
    {
      title: "Uji volume",
      html: `<p><b>Uji volume</b> memeriksa bahwa jumlah baris periode terbaru tidak turun drastis dibanding biasanya. Contoh di bawah membandingkan jumlah baris hari ini dengan rata-rata per hari selama 28 hari sebelumnya (3–30 Oktober), dan gagal kalau hari ini kurang dari separuh rata-rata. Angka separuh adalah pilihan; sesuaikan dengan naik-turun data harianmu.</p>
<p>Hitung dengan <code>count(*) filter (where …)</code>, bukan GROUP BY per tanggal. Hari tanpa baris sama sekali tidak muncul di hasil GROUP BY, sehingga kasus terburuk (0 baris) tidak terlihat. COUNT dengan FILTER tetap mengembalikan 0.</p>
<p>Hasilnya: <code>app.orders</code> punya 17 pesanan pada 31 Oktober, dengan rata-rata 19,25 per hari (lulus). <code>raw.web_events</code> punya 0 aktivitas, dengan rata-rata 393,71 (gagal). Uji freshness dan uji volume sering menunjuk masalah yang sama dari dua sisi.</p>`,
      examples: [{ sql: "select tabel, hari_ini, round(rata_rata_28_hari, 2) as rata_rata_28_hari\nfrom (\n  select 'app.orders' as tabel,\n         count(*) filter (where order_ts >= date '2025-10-31') as hari_ini,\n         count(*) filter (where order_ts < date '2025-10-31') / 28.0 as rata_rata_28_hari\n  from app.orders\n  where order_ts >= date '2025-10-31' - interval '28 days'\n    and order_ts < date '2025-11-01'\n  union all\n  select 'raw.web_events',\n         count(*) filter (where event_ts >= date '2025-10-31'),\n         count(*) filter (where event_ts < date '2025-10-31') / 28.0\n  from raw.web_events\n  where event_ts >= date '2025-10-31' - interval '28 days'\n    and event_ts < date '2025-11-01'\n) as t\nwhere hari_ini < 0.5 * rata_rata_28_hari;", note: "Pembaginya 28.0, bukan 28, supaya hasilnya desimal. Hapus baris WHERE terakhir untuk melihat angka app.orders juga." }],
    },
    {
      title: "Kumpulan uji dalam satu query",
      html: `<p>Uji yang terpisah merepotkan dijalankan satu per satu. Gabungkan dengan UNION ALL: setiap bagian menghitung pelanggar satu uji dengan <code>count(*)</code>, lalu CASE memberi label lulus atau gagal. Hasilnya tabel ringkas yang bisa dibaca sekilas, disimpan ke tabel riwayat setiap kali muatan selesai, atau dipakai untuk menahan muatan berikutnya kalau ada yang gagal.</p>
<p>Setiap bagian UNION ALL harus punya jumlah kolom yang sama, dan nama kolom diambil dari bagian pertama. Beri nama uji yang menyebut jenis uji, tabel, dan kolomnya, supaya baris gagal langsung menunjukkan tempat yang harus diperiksa.</p>`,
      examples: [{ setup: RUSAK, sql: SUITE, note: "Lima uji gagal dan satu lulus (relasi product_sk). Baris -1 dan baris NULL tidak dihitung sebagai orphan." }],
    },
    {
      title: "Rekonsiliasi: pahami dulu kedua angka",
      html: `<p>Bab tabel fakta memakai <b>rekonsiliasi</b> untuk mencocokkan hasil muatan dengan sumbernya. Di bab ini artinya lebih luas: membandingkan dua angka yang seharusnya menceritakan hal yang sama, lalu menjelaskan setiap perbedaannya. Kasus yang paling sering: angka penjualan di dashboard (halaman laporan berisi angka dan grafik) berbeda dengan laporan tim keuangan.</p>
<p>Langkah pertama adalah memahami definisi kedua angka dari data dan kamus data, bukan dari namanya:</p>
<ul><li><code>mart.sales_monthly.net_amount</code> (bab tabel fakta): nilai barang setelah potongan (qty × unit_price - discount), per bulan <b>tanggal pesanan</b>, termasuk pesanan yang kemudian dibatalkan, tanpa ongkos kirim.</li>
<li><code>raw.finance_monthly.gross_sales</code>: menurut kamus data, total uang yang benar-benar diterima (pembayaran berstatus success) per bulan <b>tanggal pembayaran</b>, termasuk ongkos kirim. Namanya gross_sales, tetapi isinya bukan <code>gross_amount</code> mart. Kolom lainnya hanya <code>bln</code>, tanggal 1 di bulan laporan.</li></ul>
<p>Keterangan kamus data itu dibuktikan dengan contoh di bawah: total pembayaran success per bulan <code>paid_ts</code> sama persis dengan <code>gross_sales</code> di 22 dari 22 bulan.</p>`,
      examples: [{ sql: "select f.bln, f.gross_sales, p.uang_masuk,\n       f.gross_sales - p.uang_masuk as beda\nfrom raw.finance_monthly as f\nleft join (\n  select date_trunc('month', paid_ts)::date as bln, sum(amount) as uang_masuk\n  from app.payments\n  where status = 'success'\n  group by date_trunc('month', paid_ts)::date\n) as p on p.bln = f.bln\norder by f.bln;", note: "Kolom beda bernilai 0 di semua bulan. LEFT JOIN dipakai supaya bulan finance yang tidak punya pasangan tetap terlihat (di sini tidak ada)." }],
    },
    {
      title: "Laporan selisih per bulan dan toleransi",
      html: `<p><b>Selisih</b> (<i>variance</i>) di bab ini adalah angka finance dikurangi angka mart. Negatif berarti mart lebih besar. Bulan dicocokkan dengan <code>extract(year from bln)</code> dan <code>extract(month from bln)</code>, karena mart menyimpan tahun dan bulan sebagai dua kolom angka.</p>
<p>Untuk seluruh 22 bulan, mart berjumlah Rp 5.782.717.000 dan finance Rp 5.569.431.300, jadi selisihnya -Rp 213.285.700. Hanya Juni 2025 yang selisihnya positif (Rp 269.500).</p>
<p><b>Toleransi</b> adalah batas selisih yang masih diterima tanpa penjelasan, misalnya Rp 1.000 karena pembulatan, atau 0,5% dari angka finance. Fungsi <code>ABS(x)</code> memberi nilai mutlak, yaitu angka tanpa tanda minus, sehingga selisih positif dan negatif bisa dibandingkan dengan satu batas: <code>abs(selisih) &gt; 0.005 * gross_sales</code>. Toleransi dipakai untuk sisa yang belum terjelaskan, bukan untuk menutupi selisih besar yang belum dicari penyebabnya.</p>`,
      examples: [{ setup: WITH_MART, sql: MONTHLY + ";", note: "Setiap bulan mart lebih besar, kecuali Juni 2025. Langkah berikutnya mencari penyebabnya." }],
    },
    {
      title: "Menjelaskan selisih per penyebab",
      html: `<p>Penyebab dicari dari perbedaan definisi, satu per satu, dan setiap penyebab dihitung dengan query. Titik awalnya satu fakta: untuk setiap pesanan yang punya pembayaran success, total pembayarannya sama dengan nilai bersih barang ditambah ongkos kirim (11.254 dari 11.254 pesanan). Dari situ ada empat penyebab:</p>
<ol><li><b>Ongkos kirim</b> (+): finance memasukkan <code>shipping_fee</code> pesanan yang dibayar, mart tidak. Seluruh periode: +Rp 141.943.000.</li>
<li><b>Pesanan batal</b> (-): 747 pesanan cancelled ada di mart, tetapi tidak menghasilkan pembayaran success. 234 di antaranya punya pembayaran refunded, 513 tidak punya pembayaran. Nilai bersihnya -Rp 353.685.100.</li>
<li><b>Pesanan belum dibayar</b> (-): 6 pesanan shipped atau processing tanggal 27–31 Oktober 2025 belum punya pembayaran, senilai -Rp 1.543.600, seluruhnya di Oktober 2025. Kenapa belum dibayar tidak diketahui dari data.</li>
<li><b>Waktu pencatatan</b> (±): mart memakai bulan pesanan, finance memakai bulan bayar. 169 pembayaran success jatuh di bulan yang berbeda dengan pesanannya, senilai Rp 82.096.600. Uang itu hanya pindah bulan, jadi untuk seluruh periode jumlahnya 0.</li></ol>
<p>Dua hal yang sering diduga ternyata bukan penyebab di data ini. <b>Diskon</b> sudah dikurangkan di kedua angka; diskon baru menjadi penyebab kalau yang dibandingkan adalah <code>gross_amount</code> (selisih Rp 75.356.400 untuk seluruh periode). <b>Retur</b>: 319 pesanan returned tetap punya pembayaran success senilai penuh dan tidak punya pembayaran refunded, jadi kedua angka sama-sama menghitungnya. Apakah uang barang yang dikembalikan diganti ke pelanggan, dan kapan, tidak diketahui dari data.</p>
<p>Contoh Oktober 2025: selisih -Rp 10.142.700 terdiri dari ongkir +7.090.000, batal -18.627.500, belum dibayar -1.543.600, dan waktu +2.938.400. Sisa yang belum terjelaskan Rp 0 di 22 dari 22 bulan, jadi masih di dalam toleransi apa pun.</p>`,
      examples: [
        { sql: "select o.status,\n       count(*) as pesanan,\n       count(p.order_id) as punya_bayar_success,\n       count(*) filter (where p.uang_masuk = i.nilai_bersih + o.shipping_fee) as cocok\nfrom app.orders as o\njoin (select order_id, sum(qty * unit_price - discount) as nilai_bersih\n      from app.order_items group by order_id) as i on i.order_id = o.order_id\nleft join (select order_id, sum(amount) as uang_masuk\n           from app.payments where status = 'success' group by order_id) as p on p.order_id = o.order_id\ngroup by o.status\norder by o.status;", note: "Di setiap status, kolom cocok sama dengan punya_bayar_success. Pesanan cancelled tidak punya pembayaran success sama sekali." },
        { setup: WITH_MART, sql: BRIDGE, note: "Setiap penyebab satu kolom. Kolom terakhir adalah sisa setelah semua penyebab dikurangkan: 0 di setiap bulan." },
      ],
    },
  ],
  tsql: [
    { pg: "select … from information_schema.table_constraints", tsql: "select … from information_schema.table_constraints", note: "View ini juga ada di SQL Server, tetapi menurut dokumentasi CONSTRAINT_TYPE-nya hanya CHECK, UNIQUE, PRIMARY KEY, dan FOREIGN KEY, tanpa keterangan bahwa NOT NULL ikut dihitung sebagai CHECK seperti di PostgreSQL. Dokumentasi juga mengingatkan bahwa cara yang pasti untuk mengetahui skema sebuah objek adalah katalog sys.objects." },
    { pg: "(membaca beberapa katalog)", tsql: "exec sp_help 'app.orders';", note: "Prosedur sistem sp_help menampilkan keterangan satu tabel dalam beberapa hasil terpisah, antara lain daftar kolom (termasuk kolom Nullable: boleh NULL atau tidak) dan daftar constraint. Untuk CHECK dan FOREIGN KEY, kolom status_enabled-nya berisi Enabled (aktif) atau Disabled (dimatikan)." },
    { pg: "alter table app.orders add constraint ck_status check (status in (…)) not valid;", tsql: "alter table app.orders with nocheck add constraint ck_status check (status in (…));", note: "Keduanya memasang constraint tanpa memeriksa baris lama; baris baru tetap diperiksa. Di PostgreSQL, constraint itu baru dianggap berlaku untuk semua baris setelah VALIDATE CONSTRAINT. Di SQL Server, constraint WITH NOCHECK tidak dipakai query optimizer (bagian yang memilih cara menjalankan query, padanan planner di PostgreSQL) sampai diaktifkan ulang dengan WITH CHECK CHECK CONSTRAINT." },
    { pg: "(uji relasi dan uji CHECK dengan query)", tsql: "alter table dw.fact_order_line nocheck constraint all;", note: "SQL Server bisa mematikan FOREIGN KEY dan CHECK (bukan PRIMARY KEY, UNIQUE, atau DEFAULT). Selama mati, baris baru tidak diperiksa, sehingga orphan bisa masuk walaupun tabelnya punya foreign key. Katalog sys.foreign_keys dan sys.check_constraints punya kolom is_disabled (constraint dimatikan) dan is_not_trusted (belum diperiksa sistem untuk semua baris)." },
    { pg: "select f.* from fakta f left join dimensi d on … where f.kunci is not null and d.kunci is null", tsql: "dbcc checkconstraints ('dw.fact_order_line') with all_constraints;", note: "DBCC CHECKCONSTRAINTS (perintah pemeriksaan bawaan SQL Server) menjalankan query pencari pelanggar untuk setiap FOREIGN KEY dan CHECK di tabel itu (bentuk query foreign key-nya LEFT JOIN … IS NULL, sama dengan uji relasi di bab ini), lalu mengembalikan nama tabel, nama constraint, dan syarat WHERE baris pelanggar. WITH ALL_CONSTRAINTS ikut memeriksa constraint yang dimatikan. Dokumentasi menyebut perintah ini tidak dijamin menemukan semua pelanggaran: kalau satu baris melanggar beberapa constraint, hanya pelanggaran pertama yang dilaporkan." },
    { pg: "count(*) filter (where event_ts >= date '2025-10-31')", tsql: "sum(case when event_ts >= '2025-10-31' then 1 else 0 end)", note: "Sintaks COUNT di dokumentasi SQL Server tidak memuat FILTER, jadi syaratnya ditulis di dalam CASE (lihat bab agregasi)." },
    { pg: "date '2025-10-31' - max(event_ts)::date", tsql: "datediff(day, max(event_ts), '2025-10-31')", note: "DATEDIFF menghitung batas hari yang dilewati, jadi hasilnya sama dengan selisih dua tanggal setelah jamnya dibuang." },
    { pg: "date '2025-10-31' - interval '28 days'", tsql: "dateadd(day, -28, '2025-10-31')", note: "" },
    { pg: "abs(selisih)", tsql: "abs(selisih)", note: "Sama di keduanya. Di SQL Server, hasil ABS dari decimal(p, s) bertipe decimal(38, s), dan ABS bisa gagal dengan error overflow kalau nilai mutlaknya melewati batas tipe, misalnya abs dari -2.147.483.648 bertipe int." },
  ],
  summary: [
    "Uji data adalah query yang mengembalikan baris pelanggar. 0 baris berarti lulus. dbt memakai pola yang sama.",
    "Unique: GROUP BY kolom grain HAVING count(*) &gt; 1. Jalankan pada nilai yang sudah dirapikan.",
    "Not null: <code>where kolom is null</code>. Untuk teks mentah, periksa juga teks kosong.",
    "Relasi: LEFT JOIN … IS NULL atau NOT EXISTS, dengan kunci NULL dikeluarkan. Unknown member -1 bukan orphan.",
    "Accepted values: <code>not in (daftar) or kolom is null</code>. Tanpa IS NULL, baris NULL lolos.",
    "Freshness membandingkan data terakhir dengan hari ini; volume membandingkan jumlah baris hari ini dengan rata-rata biasanya. Pakai FILTER supaya hari tanpa baris terhitung 0.",
    "Kumpulkan uji dengan UNION ALL menjadi tabel nama uji, jumlah pelanggar, dan hasil.",
    "Rekonsiliasi dimulai dari definisi kedua angka yang dibuktikan dengan query, lalu setiap selisih dipecah per penyebab sampai sisanya di dalam toleransi. Yang tidak bisa dibuktikan ditulis tidak diketahui dari data.",
  ],
  drills,
};
