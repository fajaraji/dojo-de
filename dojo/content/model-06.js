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
  topik: "uji data (unique, not null, relasi, accepted values, freshness, volume) dan rekonsiliasi",
  lead: "Tim keuangan bilang angka penjualanmu tidak cocok dengan catatan mereka. Di bab ini kamu memeriksa dulu apakah datamu rusak, satu dugaan per satu uji, lalu menjelaskan selisihnya sampai setiap rupiah punya asal.",
  minutes: 130,
  goals: [
    "Menulis uji data sebagai query yang mengembalikan baris pelanggar: 0 baris berarti lulus.",
    "Menguji grain unik, kolom wajib terisi, relasi ke dimensi (orphan), nilai yang diizinkan, kesegaran data, dan volume.",
    "Menggabung beberapa uji menjadi satu tabel ringkas dengan UNION ALL dan menyimpannya ke tabel hasil uji.",
    "Membandingkan <code>mart.sales_monthly</code> dengan laporan keuangan per bulan, memakai toleransi, dan menjelaskan setiap selisih dengan angka dari query.",
    "Menulis uji aturan bisnis dan membandingkan total tujuan dengan sumbernya.",
    "Menentukan tindakan saat uji gagal: menahan, memperingatkan, atau menyisihkan baris ke karantina.",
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
    { term: "uji aturan bisnis", def: "Uji data untuk aturan milik bisnis sendiri, misalnya potongan tidak boleh melebihi harga kotor." },
    { term: "total kontrol", def: "<i>Control total</i>: jumlah baris atau jumlah rupiah yang dibandingkan antara sumber dan tujuan." },
    { term: "severity", def: "Tingkat keparahan sebuah uji: kegagalannya menahan proses (<code>error</code>) atau hanya memberi peringatan (<code>warn</code>)." },
    { term: "karantina", def: "Tabel tempat menyimpan baris yang gagal uji, supaya bisa diperiksa tanpa ikut terpakai." },
  ],
  introduces: ["ABS()"],
  sections: [
    {
      title: "Finance bilang angkanya lain",
      isi: [
        `<p>Pagi ini pesan masuk dari tim keuangan:</p>
<blockquote class="tiket" lang="en"><b>Finance team, chat</b><p>Your sales figure doesn't match our books. Can you account for the difference?</p></blockquote>
<p><i>Our books</i> berarti catatan keuangan mereka. <i>Account for</i> berarti jelaskan asal setiap bagian selisihnya. Menjawab "angka saya yang benar" tidak menjawab permintaan itu.</p>
<p>Perkecil dulu ke delapan pesanan Sabtu, 21 September 2024. Kolom barang adalah nilai isi pesanan setelah potongan. Kolom terakhir uang yang benar-benar diterima, yaitu pembayaran berstatus success:</p>`,
        { tabel: "select o.order_id, o.status, i.n, o.shipping_fee, coalesce(p.m, 0) from app.orders as o join (select order_id, sum(qty * unit_price - discount) as n from app.order_items group by order_id) as i on i.order_id = o.order_id left join (select order_id, sum(amount) as m from app.payments where status = 'success' group by order_id) as p on p.order_id = o.order_id where o.order_id between 104487 and 104494 order by o.order_id",
          judul: "Delapan pesanan: barang dan uang diterima", kolom: ["Nomor", "Status", "Barang", "Ongkir", "Uang diterima"], sorot: [6] },
        `<p>Jumlah barangnya 3.061.200, uang diterima 2.988.300. Bedanya 72.900. Angka penjualanmu memakai kolom barang, angka keuangan memakai uang diterima.</p>
<p>Sebelum membandingkan definisi, ada pertanyaan yang lebih dasar: apakah datamu sendiri sehat? Data yang rusak tetap menghasilkan laporan. Hanya angkanya yang salah, dan itu jarang terlihat dari laporannya. Seberapa layak data dipercaya disebut <b>kualitas data</b>: tidak ada baris dobel, kolom wajib terisi, setiap kunci punya pasangan, nilainya sah, datanya baru, jumlahnya wajar.</p>
<p>Setiap dugaan diperiksa dengan sebuah <b>uji data</b> (<i>data test</i>): query yang mencari baris yang melanggar satu aturan. Hasil 0 baris berarti lulus. Kalau ada baris, itulah yang perlu diperiksa. Alat dbt (alat untuk menulis dan menjalankan transformasi data dengan SQL) memakai pola yang sama: menurut dokumentasinya, setiap ujinya adalah SELECT yang mencari baris gagal. Empat uji bawaannya (unique, not_null, accepted_values, relationships) sama dengan empat uji yang akan kamu tulis.</p>
<h3>Bukankah database sudah menjaga?</h3>
<p>Sebagian. Constraint dari bab DDL (perintah pembuat struktur tabel) menolak data buruk saat ditulis. Lihat apa yang terpasang di data TokoKita lewat <code>information_schema.table_constraints</code>, view katalog standar SQL berisi satu baris per constraint. Menurut dokumentasi PostgreSQL, NOT NULL juga dicatat di sana dengan jenis CHECK.</p>`,
        { sql: "select table_schema, constraint_type, count(*) as jumlah\nfrom information_schema.table_constraints\nwhere table_schema in ('app', 'raw')\ngroup by table_schema, constraint_type\norder by table_schema, constraint_type;", note: "Skema app punya 11 PRIMARY KEY, 12 FOREIGN KEY, 1 UNIQUE, dan 54 CHECK (semuanya NOT NULL). Skema raw tidak muncul: tidak punya satu pun constraint." },
        `<p>Uji tetap dibutuhkan karena <code>raw</code> tidak dijaga apa pun, tabel gudang data tidak selalu diberi constraint, dan aturan "data harus baru" tidak bisa ditulis sebagai constraint.</p>`,
      ],
      cek: {
        q: "Uji \"tidak ada nomor pesanan dobel\" mengembalikan 3 baris. Apa artinya?",
        opsi: [
          { t: "Uji gagal, dan tiga baris itu yang harus diperiksa", benar: true, kenapa: "Uji ditulis untuk mengembalikan pelanggar, jadi setiap baris hasil adalah masalah." },
          { t: "Uji lulus untuk tiga nomor pesanan", kenapa: "Uji tidak menampilkan yang lulus. Yang tampil justru yang melanggar aturan." },
          { t: "Tabelnya hanya berisi tiga baris pesanan, dan ketiganya sehat", kenapa: "Hasil uji hanya berisi pelanggar, bukan seluruh isi tabel." },
        ],
      },
      latihan: ["model-06-01"],
    },
    {
      title: "Dugaan 1: ada yang terhitung dua kali",
      isi: [
        `<p>Tabel <code>app.*</code> dan tabel fakta dari bab tabel fakta dijaga constraint, jadi hampir semua uji lulus. Supaya kamu melihat uji yang gagal, sebagian contoh dan soal memakai <b>skenario data rusak</b>:</p>
<ul><li>Dimensi dibuat sama persis dengan bab tabel fakta.</li>
<li><code>dw.fact_order_line</code> diisi dengan INSERT yang sama, tetapi dibuat tanpa NOT NULL, PRIMARY KEY, dan REFERENCES.</li>
<li>Kerusakan ditanam di tiga pesanan tanggal 31 Oktober 2025: 3 baris pesanan 111991 dimuat dua kali, <code>product_sk</code> 3 baris pesanan 111994 dikosongkan, <code>customer_sk</code> 5 baris pesanan 111992 diganti 99999.</li>
<li>Di <code>raw.orders_batch2</code>, status pesanan 111445 diganti 'Completed', 111456 diganti 'complete', dan 111470 dikosongkan.</li></ul>
<p>Ini 14 baris fakta dari tiga pesanan itu. Coba temukan kerusakannya sebelum membaca uji mana pun:</p>`,
        { setup: RUSAK, sql: "select order_id, line_no, customer_sk, product_sk, net_amount\nfrom dw.fact_order_line\nwhere order_id in (111991, 111992, 111994)\norder by order_id, line_no;", note: "Baris 111991 muncul berpasangan, customer_sk 111992 berisi 99999, dan product_sk 111994 kosong. Fakta utuh seluruhnya 28.498 baris, sedangkan sumbernya 28.495: tiga lebihnya adalah salinan 111991." },
        `<p>Mata tidak sanggup memeriksa ribuan baris, jadi dugaan dobel dijadikan query. Grain tabel ini satu baris per (<code>order_id</code>, <code>line_no</code>). Uji <b>unique</b>: kelompokkan menurut grain, lalu <code>having count(*) &gt; 1</code>.</p>`,
        { setup: RUSAK, sql: "select order_id, line_no, count(*) as jumlah\nfrom dw.fact_order_line\ngroup by order_id, line_no\nhaving count(*) > 1\norder by order_id, line_no;", note: "Tiga kunci gagal, semuanya pesanan 111991. Kalau lolos, setiap total dari tabel ini ikut berlipat." },
        `<h3>Data mentah: rapikan dulu</h3>
<p>Di <code>raw.supplier_price_upload</code> hanya 1 pasang baris yang sama persis (baris 24 dan 55). Setelah kode produk dirapikan seperti di bab teks dan tanggal, ternyata 7 kode muncul dua kali. Di 2 pasangan, nama pemasoknya berbeda walaupun hurufnya sudah diseragamkan.</p>`,
        { sql: `select ${SKU_BERSIH} as sku_bersih,\n       count(*) as jumlah\nfrom raw.supplier_price_upload\ngroup by ${SKU_BERSIH}\nhaving count(*) > 1\norder by sku_bersih;`, note: "Tujuh kode kembar. Uji pada <code>sku_text</code> mentah hanya menemukan tiga, karena tulisan yang beda huruf atau spasi dianggap nilai lain." },
      ],
      cek: {
        q: "Misalkan uji unique pada nama pemasok yang belum dirapikan lulus (0 baris). Apakah berarti tidak ada pemasok yang tercatat dua kali?",
        opsi: [
          { t: "Belum, karena beda huruf besar atau spasi membuat dua tulisan dianggap berbeda", benar: true, kenapa: "Rapikan dulu nilainya, baru diuji." },
          { t: "Ya, karena GROUP BY mengabaikan perbedaan huruf besar dan spasi saat membuat kelompok", kenapa: "GROUP BY membandingkan teks apa adanya. 'A' dan 'a' adalah dua kelompok." },
          { t: "Ya, karena 0 baris selalu berarti datanya benar", kenapa: "0 baris hanya berarti aturan yang kamu tulis terpenuhi, pada nilai yang kamu uji." },
        ],
      },
      latihan: ["model-06-05", "model-06-06"],
    },
    {
      title: "Dugaan 2: ada baris yang hilang diam-diam",
      isi: [
        `<p>Angka bisa juga terlalu kecil. Laporan per merek yang memakai JOIN biasa membuang tiga baris 111994 tanpa pesan apa pun, karena <code>product_sk</code>-nya kosong. Uji <b>not null</b> mencari kolom wajib yang kosong. Di tabel fakta, yang wajib minimal semua kunci dimensi dan semua measure. Mulai dari kuncinya:</p>`,
        { setup: RUSAK, sql: "select order_id, line_no, order_date_key, customer_sk, product_sk\nfrom dw.fact_order_line\nwhere order_date_key is null\n   or customer_sk is null\n   or product_sk is null\norder by order_id, line_no;", note: "Tiga baris pesanan 111994. Untuk kolom teks di data mentah, periksa juga teks kosong (<code>''</code>), yang bukan NULL: <code>price_text</code> di berkas pemasok tidak punya NULL, tetapi 1 barisnya teks kosong." },
        `<p>111992 beda lagi. Kuncinya terisi, 99999, tetapi nomor itu tidak ada di <code>dw.dim_customer</code>. Baris yang kuncinya merujuk ke baris yang tidak ada disebut <b>orphan</b> (baris yatim). Di JOIN biasa ia juga hilang.</p>
<p>Uji relasi adalah anti-join dari bab JOIN (LEFT JOIN lalu ambil yang pasangannya NULL, atau NOT EXISTS):</p>`,
        { setup: RUSAK, sql: "select f.order_id, f.line_no, f.customer_sk\nfrom dw.fact_order_line as f\nleft join dw.dim_customer as c on c.customer_sk = f.customer_sk\nwhere f.customer_sk is not null\n  and c.customer_sk is null\norder by f.order_id, f.line_no;", note: "Kelima baris pesanan 111992 menunjuk pelanggan 99999. Kalau di-JOIN ke dimensi pelanggan, semuanya hilang dari laporan." },
        `<p>Syarat <code>f.customer_sk is not null</code> sengaja ada: kunci kosong sudah ditangkap uji not null, jadi tidak dihitung dua kali dengan nama uji yang salah. Unknown member -1 bukan orphan, karena barisnya ada di dimensi; jumlahnya dipantau terpisah.</p>
<p>Data mentah juga bisa yatim:</p>`,
        { sql: `select s.row_no, ${SKU_BERSIH.replace("sku_text", "s.sku_text")} as sku_bersih\nfrom raw.supplier_price_upload as s\nwhere not exists (\n  select 1 from app.products as p\n  where p.sku = ${SKU_BERSIH.replace("sku_text", "s.sku_text")}\n)\norder by s.row_no;`, note: "Baris 51–54 berkas pemasok memakai kode produk yang tidak ada di app.products." },
      ],
      cek: {
        q: "Uji relasimu memakai <code>join</code> biasa lalu <code>where c.customer_sk is null</code>, dan selalu lulus. Kenapa?",
        opsi: [
          { t: "JOIN biasa sudah membuang baris tanpa pasangan sebelum WHERE bekerja", benar: true, kenapa: "Kolom dari dimensi tidak mungkin NULL di hasil JOIN biasa. Pakai LEFT JOIN." },
          { t: "Karena memang tidak ada satu pun orphan di tabel fakta itu, jadi hasilnya benar", kenapa: "Query itu akan mengembalikan 0 baris walaupun orphan-nya ribuan, jadi tidak membuktikan apa pun." },
          { t: "NULL tidak bisa dicek dengan <code>is null</code>", kenapa: "<code>is null</code> adalah cara yang benar. Masalahnya ada di jenis JOIN." },
        ],
      },
      latihan: ["model-06-04", "model-06-07", "model-06-16"],
    },
    {
      title: "Dugaan 3: ada nilai yang tidak seharusnya ada",
      isi: [
        `<p>Laporan per status tiba-tiba punya kelompok 'Completed' dan 'complete' di samping 'completed'. Uji <b>accepted values</b> (nilai yang diizinkan) memeriksa bahwa kolom kategori hanya berisi nilai dari daftar sah. Daftarnya dari kamus data: status di <code>app.orders</code> hanya processing, shipped, completed, cancelled, atau returned. <code>raw.orders_batch2</code> berisi pesanan juga: 75 pesanan lama dengan status terbarunya dan 290 pesanan baru. Kolom statusnya sama, jadi daftar yang sama dipakai untuknya.</p>
<p>Di skenario rusak ada tiga baris bermasalah. Perhatikan apa yang terjadi pada yang kosong:</p>`,
        { judul: "Baris NULL ikut atau lolos?", banding: [
          { nama: "Hanya NOT IN", sql: "select order_id, status\nfrom raw.orders_batch2\nwhere status not in ('processing', 'shipped', 'completed', 'cancelled', 'returned')\norder by order_id;", setup: RUSAK, t: "<p>Dua baris. 111470 yang statusnya kosong lolos.</p>" },
          { nama: "Ditambah IS NULL", sql: "select order_id, status\nfrom raw.orders_batch2\nwhere status not in ('processing', 'shipped', 'completed', 'cancelled', 'returned')\n   or status is null\norder by order_id;", setup: RUSAK, t: "<p>Tiga baris, lengkap dengan 111470.</p>" },
        ] },
        `<p>Untuk status NULL, <code>status not in ('processing', …)</code> hasilnya tidak diketahui (logika tiga nilai), dan WHERE membuang baris itu. Tulis <code>or status is null</code> setiap kali kolomnya wajib diisi.</p>`,
      ],
      cek: {
        q: "Uji accepted values-mu lulus, tetapi laporan punya kelompok status kosong. Apa yang paling mungkin?",
        opsi: [
          { t: "Ujinya tidak memuat <code>or status is null</code>", benar: true, kenapa: "Untuk status kosong, NOT IN tidak menghasilkan benar, jadi baris itu tidak pernah tampil sebagai pelanggar." },
          { t: "Daftar nilai sah di ujinya terlalu panjang", kenapa: "Daftar yang lebih panjang tidak membuat NULL lolos atau tertangkap." },
          { t: "Laporan itu memakai data yang sudah lulus uji, jadi aman", kenapa: "Kelompok kosong itu bukti ada baris yang tidak pernah diperiksa uji." },
        ],
      },
      latihan: ["model-06-02", "model-06-09"],
    },
    {
      title: "Angka yang mustahil",
      isi: [
        `<p>Gudang melapor: satu baris penjualan punya potongan minus. Kolomnya terisi, kuncinya lengkap, tidak dobel, jadi empat uji tadi lulus semua. Yang dilanggar aturan milik bisnis sendiri: potongan tidak boleh minus, tidak boleh lebih besar dari harga kotor, dan nilai bersih harus sama dengan kotor dikurangi potongan.</p>
<p>Uji seperti ini disebut <b>uji aturan bisnis</b>. Bentuknya tetap sama: WHERE berisi kebalikan aturan. Contoh ini merusak dua baris pesanan 104490 lalu mencarinya:</p>`,
        { setup: WITH_MART, sql: "update dw.fact_order_line set discount = -5000 where order_id = 104490 and line_no = 1;\nupdate dw.fact_order_line set net_amount = net_amount + 100 where order_id = 104490 and line_no = 2;\n\nselect order_id, line_no, gross_amount, discount, net_amount,\n       case\n         when discount < 0 then 'potongan minus'\n         when discount > gross_amount then 'potongan melebihi harga'\n         else 'nilai bersih tidak cocok'\n       end as alasan\nfrom dw.fact_order_line\nwhere qty <= 0\n   or discount < 0\n   or discount > gross_amount\n   or net_amount <> gross_amount - discount\norder by order_id, line_no;", note: "Dua baris, masing-masing dengan alasannya. Tanpa dua UPDATE di atas, hasilnya 0 baris." },
        `<p>Dari mana aturannya? Dari kamus data, dari rumus yang dipakai saat memuat, atau dari orang yang memakai angkanya. Jangan mengarang batas. "Potongan paling banyak 50%" terdengar wajar, tetapi kalau tidak ada yang pernah memutuskannya, uji itu hanya menghasilkan alarm palsu.</p>
<aside class="jebak"><p><code>net_amount &lt;&gt; gross_amount - discount</code> tidak menangkap baris yang salah satunya NULL, karena hasilnya tidak diketahui. Jalankan uji not null juga.</p></aside>`,
      ],
      cek: {
        q: "Uji <code>where discount > gross_amount</code> lulus, padahal ada baris dengan potongan minus. Kenapa?",
        opsi: [
          { t: "Uji itu hanya memeriksa batas atas, bukan batas bawah", benar: true, kenapa: "Setiap aturan harus ditulis sendiri. Tambahkan <code>or discount < 0</code>." },
          { t: "Angka minus selalu dianggap NULL oleh database saat dibandingkan", kenapa: "Angka minus adalah angka biasa dan ikut dibandingkan." },
          { t: "WHERE hanya boleh memuat satu perbandingan untuk satu kolom", kenapa: "Syarat bisa digabung dengan OR sebanyak yang dibutuhkan." },
        ],
      },
      latihan: ["model-06-20"],
    },
    {
      title: "Apakah semua baris sampai?",
      isi: [
        `<p>Ada uji yang tidak melihat satu baris pun sendirian: membandingkan tabel tujuan dengan sumbernya. Hitung jumlah baris dan jumlah rupiah di kedua sisi. Angka pembanding seperti ini disebut <b>total kontrol</b> (<i>control total</i>).</p>`,
        { setup: RUSAK, sql: "select 'sumber' as sisi, count(*) as baris,\n       sum(qty * unit_price - discount) as nilai_bersih\nfrom app.order_items\nunion all\nselect 'fakta', count(*), sum(net_amount)\nfrom dw.fact_order_line;", note: "Fakta 3 baris lebih banyak daripada sumber, dan nilainya ikut lebih besar." },
        `<p>Jumlah yang beda hanya memberi tahu <b>bahwa</b> ada masalah. Untuk tahu <b>di mana</b>, hitung per pesanan di kedua sisi lalu pasangkan dengan FULL JOIN, supaya pesanan yang hanya ada di satu sisi ikut terlihat:</p>`,
        { setup: RUSAK, sql: "with s as (\n  select order_id, count(*) as baris from app.order_items group by order_id\n),\nf as (\n  select order_id, count(*) as baris from dw.fact_order_line group by order_id\n)\nselect order_id, s.baris as di_sumber, f.baris as di_fakta\nfrom s\nfull join f using (order_id)\nwhere s.baris is distinct from f.baris\norder by order_id;", note: "Hanya 111991: 3 baris di sumber, 6 di fakta. <code>is distinct from</code> juga benar saat satu sisi NULL, sedangkan <code>&lt;&gt;</code> akan membuang baris itu." },
        `<p>Jumlah baris yang sama belum berarti aman: satu baris hilang dan satu baris dobel saling menutupi. Karena itu bandingkan juga jumlah rupiah, atau bandingkan per kunci.</p>`,
      ],
      cek: {
        q: "Sumber dan tujuan sama-sama 28.495 baris. Apakah muatannya pasti benar?",
        opsi: [
          { t: "Belum, karena baris hilang dan baris dobel bisa saling menutupi", benar: true, kenapa: "Periksa juga total nilai dan keunikan kunci." },
          { t: "Ya, karena jumlah baris yang sama berarti isinya juga sama", kenapa: "Jumlah tidak mengatakan apa pun tentang baris mana yang ada." },
          { t: "Ya, asalkan tabel tujuan punya kolom dengan tipe yang sama", kenapa: "Tipe kolom tidak membuktikan barisnya lengkap." },
        ],
      },
      latihan: ["model-06-21"],
    },
    {
      title: "Dugaan 4: datanya belum lengkap",
      isi: [
        `<p>Mungkin angkanya beda karena sebagian data belum datang. <b>Freshness</b> (kesegaran) memeriksa bahwa data terbaru tidak lebih tua dari batas yang disepakati. Umurnya dihitung dari "hari ini", <code>date '2025-10-31'</code>.</p>
<p>Batasnya tergantung seberapa sering data datang. Pesanan masuk setiap hari (670 dari 670 hari, 1 Januari 2024 sampai 31 Oktober 2025), jadi batasnya 0 hari. Potret pelanggan diambil tiap akhir bulan, batasnya 31 hari. Data per jam dibandingkan dalam jam, misalnya dengan <code>interval '6 hours'</code>.</p>`,
        { sql: "select tabel, data_terakhir, umur_hari, batas_hari\nfrom (\n  select 'app.orders' as tabel, max(order_ts) as data_terakhir,\n         date '2025-10-31' - max(order_ts)::date as umur_hari, 0 as batas_hari\n  from app.orders\n  union all\n  select 'raw.web_events', max(event_ts),\n         date '2025-10-31' - max(event_ts)::date, 0\n  from raw.web_events\n  union all\n  select 'raw.customer_snapshot', max(snapshot_date),\n         date '2025-10-31' - max(snapshot_date), 31\n  from raw.customer_snapshot\n) as t\nwhere umur_hari > batas_hari;", note: "Hanya raw.web_events yang gagal: data terakhirnya 30 Oktober 20:46:27, umur 1 hari. Pesanan tercatat sampai 31 Oktober 22:57:41, tetapi tidak ada satu pun aktivitas 31 Oktober. Penyebabnya tidak diketahui dari data; tugas uji hanya menandainya supaya ditanyakan ke pemilik sumber." },
        `<p>Data bisa juga datang tetapi jauh lebih sedikit. <b>Uji volume</b> membandingkan jumlah baris hari ini dengan rata-rata per hari 28 hari sebelumnya (3–30 Oktober), dan gagal kalau kurang dari separuhnya. Angka separuh itu pilihan; sesuaikan dengan naik-turun datamu.</p>
<p>Hitung dengan <code>count(*) filter (where …)</code>, bukan GROUP BY per tanggal. Hari tanpa baris tidak muncul di GROUP BY, jadi kasus terburuk tidak terlihat; COUNT dengan FILTER tetap mengembalikan 0.</p>`,
        { sql: "select tabel, hari_ini, round(rata_rata_28_hari, 2) as rata_rata_28_hari\nfrom (\n  select 'app.orders' as tabel,\n         count(*) filter (where order_ts >= date '2025-10-31') as hari_ini,\n         count(*) filter (where order_ts < date '2025-10-31') / 28.0 as rata_rata_28_hari\n  from app.orders\n  where order_ts >= date '2025-10-31' - interval '28 days'\n    and order_ts < date '2025-11-01'\n  union all\n  select 'raw.web_events',\n         count(*) filter (where event_ts >= date '2025-10-31'),\n         count(*) filter (where event_ts < date '2025-10-31') / 28.0\n  from raw.web_events\n  where event_ts >= date '2025-10-31' - interval '28 days'\n    and event_ts < date '2025-11-01'\n) as t\nwhere hari_ini < 0.5 * rata_rata_28_hari;", note: "raw.web_events gagal: 0 aktivitas, rata-rata 393,71. <code>app.orders</code> lulus (17 pesanan, rata-rata 19,25). Pembaginya 28.0 supaya hasilnya desimal. Uji kesegaran dan uji volume sering menunjuk masalah yang sama dari dua sisi." },
      ],
      cek: {
        q: "Uji volume-mu memakai GROUP BY tanggal lalu menyaring tanggal yang jumlahnya kecil. Malam ini tidak ada satu baris pun untuk hari ini. Apa hasil ujinya?",
        opsi: [
          { t: "Lulus, padahal ini kasus paling parah", benar: true, kenapa: "Tanggal tanpa baris tidak membentuk kelompok, jadi tidak ada yang tersaring." },
          { t: "Gagal, karena hari ini muncul dengan jumlah 0", kenapa: "GROUP BY tidak bisa membuat kelompok dari baris yang tidak ada." },
          { t: "Error, karena tanggalnya kosong", kenapa: "Query berjalan biasa dan hanya mengembalikan hari-hari yang punya baris." },
        ],
      },
      latihan: ["model-06-10", "model-06-11"],
    },
    {
      title: "Semua dugaan dalam satu tabel",
      isi: [
        `<p>Menjalankan uji satu per satu merepotkan, dan finance menunggu. Gabungkan dengan UNION ALL: tiap bagian menghitung pelanggar satu uji dengan <code>count(*)</code>, lalu CASE memberi label lulus atau gagal.</p>`,
        { setup: RUSAK, sql: SUITE, note: "Enam uji pada data rusak: lima gagal, satu lulus (relasi product_sk). Baris NULL tidak dihitung sebagai orphan." },
        `<p>Setiap bagian UNION ALL harus punya jumlah kolom yang sama, dan nama kolom diambil dari bagian pertama. Beri nama uji yang menyebut jenis, tabel, dan kolom, supaya baris gagal langsung menunjuk tempatnya.</p>
<p>Tabel ringkas seperti ini bisa disimpan sebagai riwayat setiap kali muatan selesai, atau dipakai untuk menahan muatan berikutnya kalau ada yang gagal.</p>
<aside class="kerja"><p>Jalankan uji sebelum angka dikirim ke siapa pun. Kalau ada yang gagal, perbaiki datanya dulu; membandingkan angka dari data rusak hanya membuang waktu.</p></aside>`,
      ],
      cek: {
        q: "Uji relasi <code>customer_sk</code> gagal 5 baris dan uji not null <code>customer_sk</code> gagal 0 baris. Apa artinya?",
        opsi: [
          { t: "Kuncinya terisi, tetapi lima nilai itu tidak ada di dimensi pelanggan", benar: true, kenapa: "Itu orphan. Kolomnya tidak kosong, jadi uji not null tidak melihatnya." },
          { t: "Lima baris itu sebenarnya kosong, dan salah satu dari kedua ujinya salah ditulis", kenapa: "Baris kosong akan tertangkap uji not null, dan dikeluarkan dari uji relasi." },
          { t: "Lima baris itu memakai unknown member -1", kenapa: "Baris -1 ada di dimensi, jadi lulus uji relasi." },
        ],
      },
      latihan: ["model-06-12"],
    },
    {
      title: "Uji gagal jam dua pagi. Lalu apa?",
      isi: [
        `<p>Uji dijalankan otomatis sesudah muatan malam. Tidak semua kegagalan sama beratnya. Kunci dobel merusak setiap total, jadi muatan berikutnya harus <b>ditahan</b>. Satu status yang salah eja cukup <b>diperingatkan</b> dan diperbaiki pagi hari. Tingkat ini disebut <b>severity</b> (tingkat keparahan).</p>
<p>Di dbt, tiap uji punya <code>severity</code> bernilai <code>error</code> (bawaan) atau <code>warn</code>. Berkas ini hanya untuk dibaca; dbt tidak jalan di halaman ini:</p>`,
        { lang: "file", filename: "models/schema.yml", code: "models:\n  - name: fact_order_line\n    columns:\n      - name: customer_sk\n        data_tests:\n          - not_null\n          - relationships:\n              arguments:\n                to: ref('dim_customer')\n                field: customer_sk\n              config:\n                severity: warn\n                store_failures: true", note: "<code>store_failures</code> menyimpan baris pelanggar ke tabel tersendiri, secara bawaan di skema berakhiran <code>_dbt_test__audit</code>." },
        `<p>Tanpa dbt pun idenya sama. Simpan baris pelanggar di tabel <b>karantina</b> supaya bisa diperiksa pemilik sumber, dan simpan hasil uji beserta tanggalnya supaya kelihatan sejak kapan masalahnya muncul:</p>`,
        { setup: RUSAK, sql: "create schema dq;\ncreate table dq.karantina as\nselect date '2025-10-31' as tanggal_uji, 'relasi_customer_sk' as nama_uji,\n       f.order_id, f.line_no\nfrom dw.fact_order_line as f\nwhere f.customer_sk is not null\n  and not exists (select 1 from dw.dim_customer as c where c.customer_sk = f.customer_sk);\n\nselect nama_uji, order_id, line_no\nfrom dq.karantina\norder by order_id, line_no;", note: "Lima baris pesanan 111992 tersimpan beserta nama uji yang menangkapnya." },
        `<div class="tw"><table class="t"><tr><th>Pilihan saat gagal</th><th>Cocok untuk</th><th>Risikonya</th></tr>
<tr><td>Tahan muatan</td><td>Kunci dobel, total tidak cocok</td><td>Laporan pagi terlambat</td></tr>
<tr><td>Muat, lalu beri peringatan</td><td>Masalah kecil yang tidak mengubah angka utama</td><td>Peringatan yang terlalu sering akhirnya diabaikan</td></tr>
<tr><td>Sisihkan baris buruk ke karantina, muat sisanya</td><td>Data mentah dari luar</td><td>Total kurang sampai baris itu diperbaiki</td></tr></table></div>`,
      ],
      cek: {
        q: "Uji unique pada tabel fakta gagal tepat sebelum laporan bulanan dikirim ke direktur. Tindakan mana yang tepat?",
        opsi: [
          { t: "Tahan laporan, beri tahu penerimanya, lalu perbaiki data", benar: true, kenapa: "Setiap total dari tabel itu bisa berlipat. Angka terlambat lebih baik daripada angka salah." },
          { t: "Kirim laporan, lalu ubah severity uji itu menjadi warn", kenapa: "Mengubah tingkat uji tidak memperbaiki datanya." },
          { t: "Kirim laporan karena uji lain semuanya lulus malam itu", kenapa: "Uji lain tidak memeriksa baris dobel." },
        ],
      },
      latihan: ["model-06-22", "model-06-23"],
    },
    {
      title: "Datanya sehat. Kenapa masih beda?",
      isi: [
        `<p>Pada data asli, penyebabnya harus dicari di definisi. Membandingkan dua angka yang seharusnya menceritakan hal yang sama, lalu menjelaskan setiap bedanya, disebut <b>rekonsiliasi</b>. Di bab tabel fakta artinya sempit (muatan cocok dengan sumber), di sini lebih luas. Kasus paling umum: angka di dashboard (halaman laporan berisi angka dan grafik) beda dengan laporan keuangan.</p>
<p>Baca definisinya dari data dan kamus data, jangan dari nama kolom:</p>
<ul><li><code>mart.sales_monthly.net_amount</code>, angkamu: nilai barang setelah potongan (qty × unit_price - discount), per bulan <b>tanggal pesanan</b>, termasuk pesanan yang kemudian dibatalkan, tanpa ongkir.</li>
<li><code>raw.finance_monthly.gross_sales</code>, angka finance: menurut kamus data, total uang yang diterima (pembayaran success) per bulan <b>tanggal pembayaran</b>, termasuk ongkir. Namanya gross_sales, tetapi isinya bukan <code>gross_amount</code> mart. Kolom lainnya hanya <code>bln</code>, tanggal 1 bulan laporan.</li></ul>
<p>Keterangan kamus data itu dibuktikan:</p>`,
        { sql: "select f.bln, f.gross_sales, p.uang_masuk,\n       f.gross_sales - p.uang_masuk as beda\nfrom raw.finance_monthly as f\nleft join (\n  select date_trunc('month', paid_ts)::date as bln, sum(amount) as uang_masuk\n  from app.payments\n  where status = 'success'\n  group by date_trunc('month', paid_ts)::date\n) as p on p.bln = f.bln\norder by f.bln;", note: "Kolom beda bernilai 0 di 22 dari 22 bulan. LEFT JOIN menjaga bulan finance yang tidak punya pasangan (di sini tidak ada)." },
        `<p>Beda antara dua angka itu disebut <b>selisih</b> (<i>variance</i>): di sini finance dikurangi mart, jadi negatif berarti mart lebih besar. Bulan dicocokkan dengan <code>extract(year from bln)</code> dan <code>extract(month from bln)</code>, karena mart menyimpan tahun dan bulan sebagai dua angka.</p>`,
        { setup: WITH_MART, sql: MONTHLY + ";", note: "Setiap bulan mart lebih besar, kecuali Juni 2025 (+Rp 269.500). Seluruh 22 bulan: mart Rp 5.782.717.000, finance Rp 5.569.431.300, selisih -Rp 213.285.700." },
        `<p>Tidak semua beda perlu dikejar. <b>Toleransi</b> adalah batas selisih yang diterima tanpa penjelasan, misalnya Rp 1.000 karena pembulatan atau 0,5% dari angka finance. <code>ABS(x)</code> memberi nilai tanpa tanda minus, sehingga selisih ke dua arah dibandingkan dengan satu batas: <code>abs(selisih) &gt; 0.005 * gross_sales</code>. Toleransi dipakai untuk sisa yang belum terjelaskan, bukan untuk menutupi selisih besar yang belum dicari.</p>`,
      ],
      cek: {
        q: "Selisih suatu bulan Rp 10 juta. Atasanmu menyarankan menaikkan toleransi supaya uji lulus. Apa jawabanmu?",
        opsi: [
          { t: "Cari dulu penyebabnya; toleransi hanya untuk sisa kecil yang tersisa sesudahnya", benar: true, kenapa: "Menaikkan batas hanya menyembunyikan selisih yang belum dipahami." },
          { t: "Setuju, karena catatan finance juga pasti punya salah ketik, jadi selisih sebesar itu wajar", kenapa: "Itu dugaan tanpa bukti, dan selisihnya tetap tidak terjelaskan." },
          { t: "Ganti <code>abs</code> dengan selisih biasa supaya angka negatif lolos", kenapa: "Semua selisih negatif akan lolos berapa pun besarnya. Itu lebih parah." },
        ],
      },
      latihan: ["model-06-15", "model-06-13", "model-06-14"],
    },
    {
      title: "Setiap rupiah selisih punya asal",
      isi: [
        `<p>Kembali ke delapan pesanan. Uang diterima dikurangi nilai barang: -72.900. Lihat lagi tabelnya. Ongkir tujuh pesanan yang dibayar masuk ke uang tetapi tidak ke angkamu: +75.000. Pesanan 104492 batal, barangnya 147.900 ada di angkamu tetapi uangnya tidak dihitung finance: -147.900. Jumlahnya 75.000 - 147.900 = -72.900. Habis.</p>
<p>Untuk seluruh data, titik awalnya satu fakta: pada pesanan yang punya pembayaran success, total bayarnya sama dengan nilai barang ditambah ongkir.</p>`,
        { sql: "select o.status,\n       count(*) as pesanan,\n       count(p.order_id) as punya_bayar_success,\n       count(*) filter (where p.uang_masuk = i.nilai_bersih + o.shipping_fee) as cocok\nfrom app.orders as o\njoin (select order_id, sum(qty * unit_price - discount) as nilai_bersih\n      from app.order_items group by order_id) as i on i.order_id = o.order_id\nleft join (select order_id, sum(amount) as uang_masuk\n           from app.payments where status = 'success' group by order_id) as p on p.order_id = o.order_id\ngroup by o.status\norder by o.status;", note: "Di setiap status, kolom cocok sama dengan punya_bayar_success (11.254 dari 11.254 pesanan). Pesanan cancelled tidak punya pembayaran success." },
        `<p>Dari situ ada empat penyebab:</p>
<ol><li><b>Ongkir</b> (+). Seluruh periode +Rp 141.943.000.</li>
<li><b>Pesanan batal</b> (-). 747 pesanan cancelled ada di mart tanpa pembayaran success (234 punya pembayaran refunded, 513 tanpa pembayaran). Nilai barangnya -Rp 353.685.100.</li>
<li><b>Belum dibayar</b> (-). 6 pesanan shipped atau processing tanggal 27–31 Oktober 2025, -Rp 1.543.600. Kenapa belum dibayar tidak diketahui dari data.</li>
<li><b>Waktu pencatatan</b> (±). 169 pembayaran success jatuh di bulan yang berbeda dengan pesanannya, Rp 82.096.600. Uangnya hanya pindah bulan, jadi untuk seluruh periode jumlahnya 0.</li></ol>`,
        { setup: WITH_MART, sql: BRIDGE, note: "Setiap penyebab satu kolom, dan kolom terakhir sisanya: 0 di 22 dari 22 bulan, di dalam toleransi apa pun. Oktober 2025: -Rp 10.142.700 = ongkir 7.090.000 - batal 18.627.500 - belum dibayar 1.543.600 + waktu 2.938.400." },
        `<h3>Dugaan yang ternyata salah</h3>
<p><b>Diskon</b> sudah dikurangkan di kedua angka; ia baru menjadi penyebab kalau yang dibandingkan <code>gross_amount</code> (selisih Rp 75.356.400 seluruh periode). <b>Retur</b>: 319 pesanan returned tetap punya pembayaran success senilai penuh dan tidak punya refunded, jadi kedua angka sama-sama menghitungnya. Apakah uang barang yang dikembalikan diganti ke pelanggan, dan kapan, tidak diketahui dari data.</p>
<p>Jawaban ke finance: kedua angka benar untuk pertanyaan berbeda. Angkamu menjawab berapa nilai pesanan yang dibuat, angka mereka berapa uang yang masuk, dan tabel per penyebab menghubungkan keduanya.</p>`,
      ],
      cek: {
        q: "Manajer bilang, \"Sisa selisih pasti karena retur.\" Sebelum menulis itu di laporan, apa yang kamu lakukan?",
        opsi: [
          { t: "Hitung pengaruh retur dengan query, dan tulis hanya kalau angkanya terbukti", benar: true, kenapa: "Di data ini retur ternyata tidak membuat selisih sama sekali. Dugaan yang masuk akal tetap bisa salah." },
          { t: "Langsung tulis, karena retur memang umum membuat angka penjualan dan keuangan berbeda", kenapa: "Pengetahuan umum bukan bukti tentang data ini." },
          { t: "Kurangi angka mart dengan nilai retur sampai cocok", kenapa: "Mengubah angka supaya cocok menyembunyikan penyebab yang sebenarnya." },
        ],
      },
      latihan: ["model-06-03", "model-06-17", "model-06-18"],
    },
  ],
  perintah: [
    { kelompok: "Uji data: hasil 0 baris berarti lulus", bentuk: "SELECT kunci, count(*) FROM tabel\nGROUP BY kunci HAVING count(*) > 1", arti: "Unik. Jalankan pada nilai yang sudah dirapikan." },
    { bentuk: "SELECT * FROM tabel WHERE kolom1 IS NULL OR kolom2 IS NULL", arti: "Kolom wajib terisi. Teks kosong bukan NULL." },
    { bentuk: "SELECT f.* FROM fakta AS f\nWHERE f.kunci IS NOT NULL\n  AND NOT EXISTS (SELECT 1 FROM dimensi AS d WHERE d.kunci = f.kunci)", arti: "Relasi: mencari orphan." },
    { bentuk: "SELECT * FROM tabel WHERE kolom NOT IN ('a', 'b') OR kolom IS NULL", arti: "Nilai yang diizinkan. Tanpa IS NULL, baris kosong lolos." },
    { bentuk: "SELECT * FROM tabel WHERE kolom < 0 OR kolom > batas", arti: "Aturan bisnis: tulis kebalikan aturannya." },
    { kelompok: "Kesegaran dan jumlah", bentuk: "date 'hari_ini' - max(kolom_waktu)::date", arti: "Umur data terbaru dalam hari." },
    { bentuk: "count(*) FILTER (WHERE kolom_waktu >= date 'hari_ini')", arti: "Jumlah hari ini. Tetap 0 walaupun tidak ada baris." },
    { bentuk: "FULL JOIN f USING (kunci)\nWHERE s.baris IS DISTINCT FROM f.baris", arti: "Mencari kunci yang jumlahnya beda di sumber dan tujuan." },
    { kelompok: "Merangkum dan membandingkan", bentuk: "SELECT 'nama uji', count(*) FROM …\nUNION ALL\nSELECT 'uji lain', count(*) FROM …", arti: "Banyak uji jadi satu tabel. Nama kolom dari bagian pertama." },
    { bentuk: "ABS(angka_a - angka_b) > 0.005 * angka_b", arti: "Selisih ke dua arah dibandingkan dengan toleransi." },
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
    "Aturan bisnis dan total kontrol menangkap kesalahan yang lolos dari empat uji dasar.",
    "Tentukan sejak awal uji mana yang menahan muatan dan mana yang hanya memperingatkan.",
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
