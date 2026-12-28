// Arsitektur data dan membaca model milik orang lain. Catatan sumber: docs/riset/2026-12-28-sumber-model-10.md.
// Semua angka dihitung dengan tools/query.mjs terhadap skema warisan (salinan 11 tabel app tanpa constraint).
import { drills, WARISAN, PEMAKAI, PELANGGAN_SUMBER, NOMOR, GOLDEN } from "./soal/model-10.js";

export default {
  id: "model-10",
  part: "lanjut",
  title: "Arsitektur data dan membaca model milik orang lain",
  topik: "reverse engineering, information_schema, pg_catalog, crow's foot, mapping, kamus data, medallion, Lambda, Kappa, data mesh, master data, data contract, ADR, impact analysis",
  lead: "Hari pertama di kantor baru: 11 tabel tanpa dokumentasi. Kamu memetakan isinya sampai bisa digambar dan dijelaskan, lalu belajar membaca peta besar arsitektur data, sampai bisa menjawab apa yang rusak kalau satu kolom diubah.",
  minutes: 220,
  goals: [
    "Membaca struktur database dari information_schema dan pg_catalog.",
    "Menemukan calon kunci dan relasi yang tidak dideklarasikan, lalu membuktikannya.",
    "Menggambar ERD crow's foot, menulis source-to-target mapping, dan kamus data.",
    "Membedakan data lake, lakehouse, medallion, Lambda, Kappa, hub-and-spoke, data mesh, dan data fabric.",
    "Membuat golden record pelanggan, membaca data contract, dan menulis ADR.",
    "Mencari semua yang memakai satu kolom sebelum mengubahnya.",
  ],
  terms: [
    { term: "reverse engineering", def: "Membangun kembali pemahaman tentang rancangan dari sesuatu yang sudah jadi, di sini: dari tabel dan isinya menuju diagram dan dokumentasi." },
    { term: "information_schema", def: "Kumpulan view standar SQL yang menjelaskan objek di database: tabel, kolom, constraint, view." },
    { term: "pg_catalog", def: "Katalog asli PostgreSQL berisi tabel sistem seperti pg_class (tabel), pg_attribute (kolom), dan pg_constraint." },
    { term: "crow's foot", def: "Notasi diagram relasi yang menandai ujung garis dengan bentuk kaki burung untuk 'banyak', garis untuk 'satu', dan lingkaran untuk 'nol'." },
    { term: "source-to-target mapping", def: "Tabel yang mencatat, untuk setiap kolom tujuan, kolom sumber asalnya dan aturan mengubahnya. Dalam bahasa Indonesia: pemetaan sumber ke tujuan." },
    { term: "kamus data", def: "Daftar setiap tabel dan kolom beserta arti, tipe, nilai yang sah, dan pemiliknya." },
    { term: "Lambda", def: "Arsitektur dengan dua jalur: batch yang lengkap tetapi lambat, dan jalur cepat untuk data terbaru; hasilnya digabung saat dibaca." },
    { term: "Kappa", def: "Arsitektur dengan satu jalur aliran; menghitung ulang dilakukan dengan memutar ulang aliran dari awal." },
    { term: "hub-and-spoke", def: "Gudang data pusat (hub) yang memberi makan data mart per tim (spoke)." },
    { term: "data mesh", def: "Cara mengorganisasi data: tiap domain bisnis memiliki datanya sebagai produk, dengan platform bersama dan aturan bersama." },
    { term: "domain", def: "Bidang bisnis dengan tim dan istilahnya sendiri, misalnya penjualan, gudang, atau keuangan." },
    { term: "data product", def: "Data yang dirawat seperti produk: ada pemilik, mudah ditemukan, dipahami, dipercaya, dan dipakai." },
    { term: "data fabric", def: "Rancangan arsitektur yang menyambungkan data di banyak tempat lewat lapisan terpadu berisi katalog, integrasi, dan akses. Bukan nama produk." },
    { term: "semantic layer", def: "Lapisan tempat definisi metrik dan hubungan bisnis ditulis sekali, lalu dipakai oleh semua laporan." },
    { term: "master data", def: "Data inti tentang benda yang dipakai banyak proses, misalnya pelanggan dan produk." },
    { term: "golden record", def: "Satu baris terbaik tentang satu benda, hasil penggabungan baris dari beberapa sumber menurut aturan yang disepakati." },
    { term: "reference data", def: "Daftar nilai yang dipakai untuk mengelompokkan data lain dan jarang berubah, misalnya daftar kota atau status." },
    { term: "data contract", def: "Kesepakatan tertulis antara penghasil dan pemakai data tentang skema, mutu, dan layanannya, dalam berkas yang bisa diperiksa mesin." },
    { term: "ADR", def: "Architecture decision record: catatan singkat satu keputusan rancangan, alasannya, pilihan yang ditolak, dan akibatnya." },
    { term: "impact analysis", def: "Mencari semua hal yang akan terpengaruh sebelum sebuah perubahan dibuat. Dalam bahasa Indonesia: analisis dampak." },
  ],
  introduces: [],
  sections: [
    {
      title: "Hari pertama: apa saja isi database ini?",
      topik: "reverse engineering, information_schema",
      isi: [
        `<p>Atasanmu di kantor baru menulis:</p>
<blockquote class="tiket" lang="en"><b>Your manager, chat</b><p>There's no documentation for the order database. Can you work out what's in there and draw it by Friday?</p></blockquote>
<p><i>Work out</i> berarti pahami sendiri dari yang ada. <i>Draw it</i> berarti ia menunggu diagram, bukan hanya daftar tabel. Membangun kembali pemahaman rancangan dari database yang sudah jadi disebut <b>reverse engineering</b>.</p>
<p>Di bab ini, database kantor baru adalah skema <code>warisan</code>: salinan sebelas tabel TokoKita yang sengaja dibuat tanpa constraint apa pun. Contoh otomatis menyiapkannya. Di akhir, kamu bisa mencocokkan temuanmu dengan skema aslinya.</p>
<p>Langkah pertama bukan membuka tabel satu per satu. Minta database menyebutkan isinya lewat <b>information_schema</b>, kumpulan view standar SQL yang ada di PostgreSQL, SQL Server, MySQL, dan banyak database lain:</p>`,
        { setup: WARISAN, sql: "select table_name, count(*) as jumlah_kolom\nfrom information_schema.columns\nwhere table_schema = 'warisan'\ngroup by table_name\norder by table_name;", note: "Sebelas tabel. Yang paling lebar orders dengan 9 kolom." },
        { setup: WARISAN, sql: "select table_name, column_name, data_type\nfrom information_schema.columns\nwhere table_schema = 'warisan'\n  and table_name = 'orders'\norder by ordinal_position;", note: "Nama dan tipe kolom. <code>ordinal_position</code> menjaga urutan asli di tabel." },
        `<p>Dokumentasi PostgreSQL menyebut bahwa beberapa view di sini hanya menampilkan objek milik peran yang kamu pakai, misalnya <code>constraint_column_usage</code>. Kalau hasilmu kosong di kantor, cek dulu hak aksesmu sebelum menyimpulkan objeknya tidak ada.</p>`,
      ],
      cek: {
        q: "Query ke information_schema di kantor baru hanya menampilkan 3 tabel, padahal rekanmu menyebut ada 11. Apa dugaan pertamamu?",
        opsi: [
          { t: "Peranku belum punya akses ke sebagian tabel atau skema lain", benar: true, kenapa: "Katalog bisa menampilkan hanya yang boleh dilihat peran itu, dan tabel bisa ada di skema lain." },
          { t: "Delapan tabel lain sudah dihapus oleh seseorang semalam", kenapa: "Mungkin, tetapi periksa dulu sebab yang lebih murah dicek: skema dan hak akses." },
          { t: "Database ini hanya menghitung tabel yang berisi data", kenapa: "information_schema menampilkan tabel kosong juga." },
        ],
      },
      latihan: ["model-10-01"],
    },
    {
      title: "Sudah ada constraint? Seberapa besar tiap tabel?",
      topik: "pg_catalog, information_schema.table_constraints",
      isi: [
        `<p>Sebelum menebak, tanya apa yang sudah dijanjikan database. Cek constraint di kedua skema:</p>`,
        { setup: WARISAN, sql: "select table_schema, constraint_type, count(*) as jumlah\nfrom information_schema.table_constraints\nwhere table_schema in ('app', 'warisan')\n  and constraint_type <> 'CHECK'\ngroup by table_schema, constraint_type\norder by table_schema, constraint_type;", note: "Skema app (aslinya) punya 11 PRIMARY KEY, 12 FOREIGN KEY, dan 1 UNIQUE. Skema warisan tidak muncul sama sekali: tidak ada apa pun." },
        `<p>Banyak database kantor memang seperti <code>warisan</code>: constraint tidak pernah dibuat, atau dibuang saat tabel disalin. Kamu harus membuktikan sendiri.</p>
<p>PostgreSQL juga punya katalog aslinya, <b>pg_catalog</b>. Isinya lebih rinci tetapi khusus PostgreSQL. <code>pg_class</code> memuat tabel dan view, <code>pg_attribute</code> memuat kolom, <code>pg_constraint</code> memuat constraint. Kolom <code>reltuples</code> di <code>pg_class</code> hanya perkiraan dan belum tentu terisi, jadi hitung dengan <code>count(*)</code>:</p>`,
        { setup: WARISAN, sql: "select c.relname as tabel, c.reltuples as perkiraan\nfrom pg_class as c\njoin pg_namespace as n on n.oid = c.relnamespace\nwhere n.nspname = 'warisan' and c.relkind = 'r'\n  and c.relname in ('orders', 'order_items', 'staff')\norder by c.relname;", note: "Nilai -1 berarti belum pernah dihitung. <code>relkind = 'r'</code> membatasi ke tabel biasa; view ditandai <code>v</code>." },
        { setup: WARISAN, sql: "select 'customers' as tabel, count(*) from warisan.customers\nunion all select 'orders', count(*) from warisan.orders\nunion all select 'order_items', count(*) from warisan.order_items\nunion all select 'payments', count(*) from warisan.payments\nunion all select 'shipments', count(*) from warisan.shipments\norder by 2 desc;", note: "Ukuran memberi petunjuk: tabel terbesar biasanya kejadian (baris pesanan), yang kecil biasanya daftar acuan." },
      ],
      cek: {
        q: "information_schema.table_constraints kosong untuk skema kantor baru. Apa arti temuan itu?",
        opsi: [
          { t: "Database tidak menjamin apa pun, jadi relasi harus dibuktikan", benar: true, kenapa: "Tidak ada janji, hanya kebiasaan aplikasi yang menjaganya." },
          { t: "Tabel-tabelnya tidak saling berhubungan sama sekali", kenapa: "Relasi bisa hidup di aplikasi tanpa pernah dideklarasikan." },
          { t: "Datanya pasti sudah bersih, karena tidak ditolak", kenapa: "Sebaliknya, tanpa constraint data kotor lolos begitu saja." },
        ],
      },
      latihan: ["model-10-02"],
    },
    {
      title: "Mana kuncinya?",
      topik: "calon kunci",
      isi: [
        `<p>Sebelum menggambar garis, kamu perlu tahu di setiap tabel: kolom mana yang menandai satu baris? Penanda itu (satu kolom atau gabungan beberapa) disebut kunci, dan nilainya harus unik serta tidak kosong. Untuk tiap calon, bandingkan jumlah baris, jumlah nilai berbeda, dan jumlah yang kosong:</p>`,
        { setup: WARISAN, sql: "select 'orders.order_id' as calon, count(*) as baris,\n       count(distinct order_id) as berbeda,\n       count(*) filter (where order_id is null) as kosong\nfrom warisan.orders\nunion all\nselect 'order_items.order_id', count(*), count(distinct order_id),\n       count(*) filter (where order_id is null)\nfrom warisan.order_items\nunion all\nselect 'order_items (order_id, line_no)', count(*),\n       count(distinct (order_id, line_no)), 0\nfrom warisan.order_items;", note: "<code>orders.order_id</code> lolos. <code>order_items.order_id</code> tidak: 12007 nilai berbeda untuk 28495 baris. Gabungan dengan <code>line_no</code> lolos, jadi kuncinya gabungan." },
        `<p>Dua peringatan. <code>count(distinct)</code> mengabaikan NULL, jadi hitung NULL sendiri. Dan unik hari ini belum berarti aturan: nomor telepon pelanggan di sini tidak ada yang kembar, tetapi 65 pelanggan tidak punya telepon (1.435 dari 1.500), dan keluarga bisa berbagi nomor. Calon kunci yang baik juga punya arti sebagai penanda, seperti <code>customer_id</code>.</p>
<p>Di kantor, tanyakan juga pemilik aplikasi: apakah nilai ini pernah dipakai ulang sesudah baris dihapus?</p>`,
      ],
      cek: {
        q: "Kolom <code>full_name</code> di customers berisi 969 nilai berbeda untuk 1500 baris. Apa artinya untuk pencocokan pelanggan?",
        opsi: [
          { t: "Nama tidak bisa dipakai sendiri sebagai penanda orang", benar: true, kenapa: "Banyak orang bernama sama; dua baris bernama sama belum tentu satu orang." },
          { t: "Ada 531 pelanggan dobel yang harus dihapus dari tabel", kenapa: "Nama sama tidak berarti baris dobel; periksa nomor dan email." },
          { t: "Kolom itu cocok sebagai kunci asal dipakai dengan baik", kenapa: "Kunci tidak boleh punya nilai kembar." },
        ],
      },
      latihan: ["model-10-03"],
    },
    {
      title: "Kolom ini merujuk ke mana?",
      topik: "relasi tak dideklarasikan, baris yatim",
      isi: [
        `<p>Tanpa foreign key, relasi ditemukan dalam dua langkah. Pertama, tebak dari nama dan tipe: kolom bernama sama dengan kunci tabel lain (<code>customer_id</code>, <code>order_id</code>, <code>product_id</code>). Kedua, buktikan: tidak boleh ada nilai tanpa pasangan (<b>baris yatim</b>).</p>`,
        { setup: WARISAN, sql: "select c.column_name, c.table_name as di_tabel\nfrom information_schema.columns as c\nwhere c.table_schema = 'warisan'\n  and c.column_name in ('order_id', 'customer_id', 'product_id')\norder by c.column_name, c.table_name;", note: "Kolom yang sama muncul di beberapa tabel. Di satu tabel ia kunci, di tabel lain penunjuk." },
        { setup: WARISAN, sql: "select count(*) as pesanan_tanpa_pelanggan\nfrom warisan.orders as o\nwhere not exists (\n  select 1 from warisan.customers as c\n  where c.customer_id = o.customer_id\n);", note: "Nol. Dugaan <code>orders.customer_id</code> merujuk ke <code>customers</code> lolos." },
        `<h3>Jebakan: nilai kecil cocok ke mana-mana</h3>
<p>Kolom <code>orders.handled_by</code> tidak menyebut tabel apa pun. Cek isinya (15 nilai, dari 11 sampai 25) terhadap beberapa tabel:</p>`,
        { setup: WARISAN, sql: "with nilai as (select distinct handled_by as v from warisan.orders where handled_by is not null)\nselect count(*) as semua,\n       count(*) filter (where v in (select staff_id from warisan.staff)) as ada_di_staff,\n       count(*) filter (where v in (select product_id from warisan.products)) as ada_di_products,\n       count(*) filter (where v in (select city_id from warisan.cities)) as ada_di_cities\nfrom nilai;", note: "Kelima belas nilai ada di staff, juga semuanya ada di products, dan 14 ada di cities. Nilai cocok belum membuktikan apa pun." },
        { setup: WARISAN, sql: "select s.role, count(*) as pesanan\nfrom warisan.orders as o\njoin warisan.staff as s on s.staff_id = o.handled_by\ngroup by s.role;", note: "Semua 1.418 pesanan yang terisi dipegang Agen Layanan Pelanggan. Nama kolom ditambah peran yang cocok membuat staff dugaan terkuat." },
        `<p>Relasi lain tersembunyi di nama: <code>staff.manager_id</code> menunjuk ke <code>staff</code> sendiri, <code>categories.parent_id</code> ke <code>categories</code>, dan <code>returns (order_id, line_no)</code> ke pasangan yang sama di <code>order_items</code>.</p>`,
      ],
      cek: {
        q: "Semua nilai <code>handled_by</code> ada di <code>products.product_id</code>. Kenapa itu bukan bukti relasi?",
        opsi: [
          { t: "Nomor kecil berurutan ada di banyak tabel, jadi cocok kebetulan", benar: true, kenapa: "Perlu makna kolom dan data lain untuk memutuskan." },
          { t: "Relasi hanya sah kalau kedua kolom bernama persis sama", kenapa: "handled_by menunjuk ke staff_id walaupun namanya berbeda." },
          { t: "Karena orders sudah punya relasi lewat customer_id", kenapa: "Satu tabel boleh merujuk ke banyak tabel." },
        ],
      },
      latihan: ["model-10-04", "model-10-05"],
    },
    {
      title: "Menggambar yang sudah dibuktikan",
      topik: "crow's foot, ERD",
      isi: [
        `<p>Reverse engineering belum selesai sebelum orang lain bisa membacanya, jadi sekarang hasilnya digambar. Di ujung setiap garis, notasi <b>crow's foot</b> memberi dua tanda: paling sedikit (di dalam) dan paling banyak (di luar). Banyaknya jangan ditebak: hitung dari data.</p>`,
        { setup: WARISAN, sql: "select 'pelanggan tanpa pesanan' as temuan, count(*) as jumlah\nfrom warisan.customers as c\nwhere not exists (select 1 from warisan.orders as o where o.customer_id = c.customer_id)\nunion all\nselect 'pesanan tanpa pengiriman', count(*)\nfrom warisan.orders as o\nwhere not exists (select 1 from warisan.shipments as s where s.order_id = o.order_id)\nunion all\nselect 'pesanan tanpa pembayaran', count(*)\nfrom warisan.orders as o\nwhere not exists (select 1 from warisan.payments as p where p.order_id = o.order_id)\nunion all\nselect 'pesanan dengan 2 pembayaran', count(*)\nfrom (select order_id from warisan.payments group by order_id having count(*) > 1) as t;", note: "Pelanggan punya nol atau banyak pesanan, pesanan punya nol atau satu pengiriman, dan nol sampai dua pembayaran." },
        `<p>Banyak tim menulis diagram sebagai teks Mermaid, supaya bisa disimpan bersama kode (di Git, alat pencatat riwayat berkas) dan tampil sebagai gambar. Di sini cukup dibaca:</p>`,
        { lang: "file", filename: "warisan.mmd", code: "erDiagram\n    CUSTOMERS ||..o{ ORDERS : membuat\n    ORDERS ||--|{ ORDER_ITEMS : berisi\n    ORDERS ||..o{ PAYMENTS : dibayar\n    ORDERS ||--o| SHIPMENTS : dikirim\n    STAFF |o..o{ ORDERS : membantu\n    ORDER_ITEMS ||..o| RETURNS : diretur\n    PRODUCTS ||..o{ ORDER_ITEMS : dijual\n    PRODUCTS ||--o{ PRODUCT_PRICE_HISTORY : berharga\n    CATEGORIES ||..o{ PRODUCTS : mengelompokkan\n    CATEGORIES |o..o{ CATEGORIES : induk\n    CITIES ||..o{ CUSTOMERS : tempat\n    STAFF |o..o{ STAFF : atasan", note: "<code>||</code> tepat satu, <code>|o</code> atau <code>o|</code> nol atau satu, <code>o{</code> nol atau banyak, <code>|{</code> satu atau banyak. Garis utuh <code>--</code> berarti relasi pengenal (anak tidak bisa dikenali tanpa induknya, misalnya baris pesanan); garis putus <code>..</code> bukan." },
        `<p><code>STAFF |o..o{ ORDERS</code> dibaca dua arah: satu pesanan punya nol atau satu staf, dan satu staf punya nol atau banyak pesanan.</p>
<p>Tandai di gambar mana yang dibuktikan dari data dan mana yang masih dugaan. Orang akan memakai diagrammu sebagai fakta.</p>`,
      ],
      cek: {
        q: "Di garis <code>ORDERS ||--o| SHIPMENTS</code>, apa arti ujung di sisi SHIPMENTS?",
        opsi: [
          { t: "Satu pesanan punya nol atau satu pengiriman", benar: true, kenapa: "Lingkaran berarti boleh nol, garis berarti paling banyak satu." },
          { t: "Satu pesanan punya satu atau banyak pengiriman", kenapa: "Itu ditulis dengan kaki burung dan garis." },
          { t: "Satu pengiriman boleh milik banyak pesanan", kenapa: "Ujung ini bicara tentang banyaknya SHIPMENTS per pesanan." },
        ],
      },
      latihan: ["model-10-06", "model-10-07"],
    },
    {
      title: "Dari kolom mana angka di laporan berasal?",
      topik: "source-to-target mapping",
      isi: [
        `<p>Atasan minta tabel ringkas <code>fakta_penjualan</code> untuk analis. Sebelum menulis SQL, tulis <b>source-to-target mapping</b>: satu baris untuk setiap kolom tujuan, berisi asal dan aturannya. Dokumen inilah yang diperiksa rekan dan yang menjawab "kenapa angkanya begini".</p>
<div class="tw"><table class="t"><tr><th>Kolom tujuan</th><th>Sumber</th><th>Aturan</th><th>Kalau kosong atau gagal</th></tr>
<tr><td>tanggal</td><td><code>orders.order_ts</code></td><td>ambil tanggalnya saja</td><td>tidak mungkin kosong (sudah dicek)</td></tr>
<tr><td>order_id</td><td><code>order_items.order_id</code></td><td>salin</td><td>wajib ada di orders</td></tr>
<tr><td>kota</td><td><code>customers.city_id</code> ke <code>cities.city_name</code></td><td>cari lewat customer pesanan</td><td>pesanan tanpa kota: tulis "Tidak diketahui"</td></tr>
<tr><td>nilai_bersih</td><td><code>order_items</code></td><td>qty x unit_price - discount</td><td>tidak boleh negatif</td></tr></table></div>
<p>Kolom "kota" menyembunyikan keputusan: kota yang tersimpan adalah kota pelanggan <b>sekarang</b>, bukan saat memesan. Tulis itu di mapping. Lalu jalankan sebagai query dan cocokkan totalnya:</p>`,
        { setup: WARISAN, sql: "with fakta as (\n  select o.order_ts::date as tanggal, i.order_id,\n         coalesce(ci.city_name, 'Tidak diketahui') as kota,\n         i.qty * i.unit_price - i.discount as nilai_bersih\n  from warisan.order_items as i\n  join warisan.orders as o on o.order_id = i.order_id\n  join warisan.customers as c on c.customer_id = o.customer_id\n  left join warisan.cities as ci on ci.city_id = c.city_id\n)\nselect count(*) as baris, sum(nilai_bersih) as total,\n       (select sum(qty * unit_price - discount) from warisan.order_items) as di_sumber\nfrom fakta;", note: "Jumlah baris sama dengan order_items (28.495) dan totalnya sama, 5.782.717.000. JOIN tidak membuang atau menggandakan. <code>LEFT JOIN</code> dan <code>coalesce</code> menjalankan aturan kolom kota: pesanan tanpa kota tetap ikut, dengan tulisan \"Tidak diketahui\". Di data ini semua pelanggan punya kota, jadi tulisan itu belum pernah muncul." },
        `<aside class="jebak"><p>Kalau totalnya kurang, ada JOIN yang membuang baris tanpa pasangan. Cocokkan jumlah dan total setiap kali.</p></aside>`,
      ],
      cek: {
        q: "Total fakta lebih kecil daripada total sumber. Apa yang paling mungkin terjadi?",
        opsi: [
          { t: "Sebuah JOIN membuang baris yang tidak punya pasangan", benar: true, kenapa: "Periksa setiap JOIN dengan menghitung baris sebelum dan sesudah." },
          { t: "Aturan mapping menambah potongan sekali lagi", kenapa: "Mungkin juga, tetapi cek jumlah baris dulu karena gejalanya langsung terlihat." },
          { t: "Kolom kota berisi nama kota yang sama", kenapa: "Nama sama tidak mengubah jumlah nilai." },
        ],
      },
      latihan: ["model-10-08"],
    },
    {
      title: "Menulis arti kolom di tempat yang tidak hilang",
      topik: "kamus data, COMMENT ON",
      isi: [
        `<p>Temuanmu jangan hanya di chat. Tulis <b>kamus data</b>: arti tiap kolom, tipe, nilai yang sah, contoh, pemilik, dan asal pengetahuanmu (dibuktikan atau ditanyakan). PostgreSQL bisa menyimpan keterangan di katalog dengan <code>COMMENT ON</code>, lalu dibaca kembali dengan <code>col_description</code>:</p>`,
        { setup: WARISAN, sql: "comment on column warisan.orders.handled_by is 'Staf agen yang membantu; kosong = tanpa bantuan';\ncomment on column warisan.orders.status is 'processing, shipped, completed, cancelled, returned';\nselect a.attname as kolom, format_type(a.atttypid, a.atttypmod) as tipe,\n       col_description(a.attrelid, a.attnum) as keterangan\nfrom pg_attribute as a\nwhere a.attrelid = 'warisan.orders'::regclass\n  and a.attname in ('handled_by', 'status', 'channel')\norder by a.attnum;", note: "<code>channel</code> belum punya keterangan, jadi NULL: itu daftar pekerjaanmu. <code>'warisan.orders'::regclass</code> mengubah nama tabel menjadi nomor internalnya." },
        `<p>Daftar nilai yang sah dihitung, bukan diingat:</p>`,
        { setup: WARISAN, sql: "select status, count(*) as jumlah\nfrom warisan.orders\ngroup by status\norder by jumlah desc;", note: "Lima nilai. Kalau besok muncul yang keenam, kamus datamu salah atau datanya salah." },
        `<p>Kolom yang artinya tidak bisa kamu buktikan ditulis "belum diketahui", beserta nama orang yang akan kamu tanya.</p>`,
      ],
      cek: {
        q: "Kamu tidak tahu arti kolom <code>flag_x</code>. Apa isi yang tepat di kamus data?",
        opsi: [
          { t: "\"Belum diketahui\", disertai rencana bertanya", benar: true, kenapa: "Dugaan yang ditulis seperti fakta akan dipercaya orang." },
          { t: "Tebakan terbaik, supaya kamusnya terlihat lengkap", kenapa: "Orang lain akan membangun laporan di atas tebakanmu." },
          { t: "Dikosongkan tanpa keterangan apa pun", kenapa: "Pembaca tidak tahu apakah kolom sudah diperiksa." },
        ],
      },
      latihan: ["model-10-09"],
    },
    {
      title: "Berkas mentah mau ditaruh di mana?",
      topik: "data lake, lakehouse, medallion",
      isi: [
        `<p>Diagram selesai, dan atasan bertanya: "Besok ada berkas supplier dan log web. Di mana mereka tinggal?" Kamu sudah mengenal <b>data lake</b> (penyimpanan berkas dalam bentuk aslinya, bentuk tabel diterapkan saat dibaca) dan <b>lakehouse</b> (data lake yang diberi lapisan tabel, sehingga bisa di-query dengan SQL dan perubahannya utuh). Pembagian bertingkat di dalamnya disebut <b>medallion</b>:</p>
<div class="tw"><table class="t"><tr><th>Lapisan</th><th>Isinya</th><th>Aturan</th></tr>
<tr><td>bronze (perunggu)</td><td>data persis seperti datang</td><td>jangan diubah, supaya bisa dibangun ulang</td></tr>
<tr><td>silver (perak)</td><td>sudah dirapikan, digabung, dibuang duplikatnya</td><td>bentuk konsisten</td></tr>
<tr><td>gold (emas)</td><td>siap laporan</td><td>sesuai kebutuhan pemakai</td></tr></table></div>
<p>Dokumentasi Databricks menyebut pola ini anjuran, bukan keharusan. Di data pemasok TokoKita, lapisannya bisa kamu tiru dengan SQL:</p>`,
        { sql: "with bronze as (\n  select row_no, sku_text from raw.supplier_price_upload\n),\nsilver as (\n  select distinct 'TK-' || substring(replace(upper(trim(sku_text)), '-', '') from 3) as sku\n  from bronze\n)\nselect (select count(*) from bronze) as bronze,\n       (select count(*) from silver) as silver,\n       (select count(*) from silver\n        where sku in (select sku from app.products)) as gold_cocok;", note: "61 baris mentah menjadi 54 kode produk berbeda, dan 50 di antaranya cocok dengan produk yang ada. Setiap lapisan bisa dihitung ulang dari yang di bawahnya." },
        `<p>Lakehouse membutuhkan format tabel seperti Delta di atas berkas. Data lake tanpa pemilik dan katalog berubah menjadi rawa data: ada, tetapi tidak bisa ditemukan atau dipercaya.</p>`,
      ],
      cek: {
        q: "Aturan merapikan supplier ternyata salah sejak Maret. Kenapa lapisan bronze menyelamatkanmu?",
        opsi: [
          { t: "Data asli masih utuh, jadi silver dan gold bisa dibangun ulang", benar: true, kenapa: "Bronze tidak diubah, jadi selalu bisa jadi titik awal ulang." },
          { t: "Bronze sudah berisi data yang benar dan sudah dirapikan", kenapa: "Bronze justru menyimpan data mentah yang belum dirapikan sama sekali." },
          { t: "Gold menyimpan sendiri semua versi data lama", kenapa: "Gold dibangun dari lapisan di bawahnya, tidak menggantikannya." },
        ],
      },
      latihan: ["model-10-10"],
    },
    {
      title: "Laporan jam ini juga: satu jalur atau dua?",
      topik: "Lambda, Kappa",
      isi: [
        `<p>Direktur ingin angka penjualan hari ini tanpa menunggu muatan malam. Dua arsitektur besar menjawabnya. <b>Lambda</b> memakai dua jalur: jalur batch (data dikumpulkan lalu dihitung berkala dari semua data mentah, lengkap tetapi lambat) dan jalur cepat untuk data yang baru datang. Lapisan penyaji, yaitu tabel atau view yang dibaca laporan, menggabungkan keduanya. Tiru dengan SQL, dengan batas 31 Oktober 2025:</p>`,
        { sql: "select case when o.order_ts < date '2025-10-31' then 'batch' else 'speed' end as jalur,\n       count(distinct o.order_id) as pesanan,\n       sum(i.qty * i.unit_price - i.discount) as nilai\nfrom app.orders as o\njoin app.order_items as i on i.order_id = o.order_id\ngroup by 1\norder by 1;", note: "Batch memegang hampir semuanya, speed hanya 17 pesanan hari ini. Jumlah keduanya sama dengan total." },
        `<p>Harga Lambda: aturan hitung ditulis dua kali, di jalur batch dan di jalur cepat, dan keduanya harus setuju.</p>
<p><b>Kappa</b> membuang jalur batch: semua data lewat satu aliran (data diolah saat datang, bukan menunggu dikumpulkan). Kalau aturan berubah, aliran <b>diputar ulang</b> dari awal dengan kode baru. Syaratnya, catatan kejadian disimpan cukup lama untuk diputar ulang. Contoh: klik di <code>raw.web_events</code> mengalir ke penghitung kunjungan per jam. Kalau definisi "kunjungan" diganti, penghitung baru membaca ulang klik dari awal, lalu menggantikan yang lama. Kalau klik lama sudah dibuang, hitung ulang itu tidak mungkin.</p>
<div class="tw"><table class="t"><tr><th>Kondisi</th><th>Pilihan yang biasanya masuk akal</th></tr>
<tr><td>laporan cukup harian</td><td>muatan batch biasa, tanpa keduanya</td></tr>
<tr><td>perlu cepat dan hitung ulang berat, sudah ada batch</td><td>Lambda</td></tr>
<tr><td>sumber memang aliran dan logikanya bisa diputar ulang</td><td>Kappa</td></tr></table></div>`,
      ],
      cek: {
        q: "Apa kekurangan khas Lambda?",
        opsi: [
          { t: "Logika hitung dipelihara di dua jalur sekaligus", benar: true, kenapa: "Dua kode yang harus menghasilkan angka sama." },
          { t: "Tidak bisa menampilkan data terbaru sama sekali", kenapa: "Justru jalur cepat ada untuk itu." },
          { t: "Tidak pernah menyimpan data mentah", kenapa: "Jalur batch menyimpan semua data mentah." },
        ],
      },
      latihan: ["model-10-11", "model-10-12"],
    },
    {
      title: "Satu gudang pusat, atau tiap tim punya datanya?",
      topik: "hub-and-spoke, data mesh, domain, data product",
      isi: [
        `<p>Perusahaan membesar, dan semua permintaan menumpuk di satu tim data. Dua susunan yang sering dibandingkan:</p>
<p><b>Hub-and-spoke</b>: satu gudang pusat (hub) yang memberi makan data mart per tim (spoke). Konsisten karena satu sumber, tetapi tim pusat bisa jadi antrean. Contohnya, tim pemasaran dan keuangan masing-masing punya data mart yang diisi dari gudang pusat, sehingga "pelanggan" berarti sama di keduanya. Kesalahan yang sering: tiap mart membaca sumber sendiri-sendiri, dan angkanya mulai berbeda. Ini cocok dengan pendekatan yang Kimball Group sebut Corporate Information Factory, yang juga kamu kenal sebagai pendekatan Inmon.</p>
<p><b>Data mesh</b> (digagas Zhamak Dehghani) membagi kepemilikan menurut <b>domain</b>, yaitu bidang bisnis seperti penjualan atau gudang. Empat prinsipnya:</p>
<ol><li>Tim domain memiliki data analitiknya sendiri.</li>
<li>Data diperlakukan sebagai produk, disebut <b>data product</b>.</li>
<li>Ada platform swalayan (<i>self-service</i>): alat siap pakai, sehingga tiap tim bisa menerbitkan datanya tanpa menunggu tim pusat dan tanpa membangun semuanya dari nol.</li>
<li>Tata kelola federatif: aturan bersama disepakati wakil domain dan diterapkan otomatis lewat platform.</li></ol>
<p>Data product yang baik mudah ditemukan, aman, mudah dijelajahi, mudah dipahami, dan bisa dipercaya, serta punya pemilik yang bertanggung jawab. Contoh di TokoKita: tim penjualan menerbitkan "penjualan harian per kota", lengkap dengan arti kolom, jam siap, dan uji mutu.</p>
<p>Mesh adalah perubahan cara organisasi. Tim dengan lima orang dan satu gudang tidak membutuhkannya.</p>`,
      ],
      cek: {
        q: "Tim data berisi tiga orang, semua permintaan lancar. Usul \"pindah ke data mesh\". Apa jawabanmu?",
        opsi: [
          { t: "Belum perlu, masalah antreannya belum ada", benar: true, kenapa: "Mesh menambah beban tiap tim domain; manfaatnya muncul saat pusat menjadi hambatan." },
          { t: "Setuju, mesh selalu lebih cepat daripada gudang pusat", kenapa: "Tidak selalu. Tanpa tim domain yang siap, hasilnya justru berantakan." },
          { t: "Tolak, data mesh hanya nama produk berbayar", kenapa: "Mesh adalah cara mengorganisasi, bukan produk." },
        ],
      },
      latihan: ["model-10-13"],
    },
    {
      title: "Fabric yang mana? Data fabric dan Microsoft Fabric",
      topik: "data fabric",
      isi: [
        `<p>Di rapat, seseorang menulis "kita pakai fabric" dan setengah ruangan salah paham. Ada dua hal yang berbeda.</p>
<p><b>Data fabric</b> adalah rancangan arsitektur yang menyambungkan data yang tersebar lewat lapisan terpadu: pengelolaan, pemasukan, pemrosesan, pengaturan urutan kerja, penemuan data, dan akses data. Dokumentasi IBM menegaskan ia bukan perangkat lunak, melainkan cara merancang, dan bisa berdampingan dengan data mesh.</p>
<p><b>Microsoft Fabric</b> adalah nama produk: platform analitik Microsoft dengan satu penyimpanan data bersama bernama OneLake. Kamu akan menemuinya di tawaran kerja yang memakai Microsoft.</p>
<div class="tw"><table class="t"><tr><th></th><th>Data fabric</th><th>Microsoft Fabric</th></tr>
<tr><td>Jenis</td><td>gagasan rancangan</td><td>produk yang dibeli dan dipakai</td></tr>
<tr><td>Bisa dibangun dengan</td><td>alat dari vendor mana saja</td><td>layanan Microsoft</td></tr></table></div>
<p>Kalau lawan bicaramu menyebut "fabric", tanya: "Maksudnya produk Microsoft atau pendekatan arsitekturnya?"</p>`,
      ],
      cek: {
        q: "Tawaran kerja menulis \"experience with Microsoft Fabric required\". Apa yang diminta?",
        opsi: [
          { t: "Pengalaman memakai produk analitik Microsoft", benar: true, kenapa: "Nama vendor di depan menunjuk produk." },
          { t: "Kemampuan merancang data fabric secara umum", kenapa: "Itu gagasan umum, dan tidak menyebut vendor." },
          { t: "Pengalaman membangun data mesh di perusahaan", kenapa: "Mesh adalah hal lain lagi." },
        ],
      },
      latihan: ["model-10-14"],
    },
    {
      title: "Satu angka penjualan bersih, ditulis di mana?",
      topik: "semantic layer",
      isi: [
        `<p>Tim pemasaran menghitung "penjualan bersih" tanpa pesanan batal, tim keuangan hanya pesanan yang sudah selesai (<code>completed</code>). Dua laporan, dua angka. <b>Semantic layer</b> adalah lapisan tempat metrik dan hubungan bisnis didefinisikan sekali, lalu dipakai semua laporan. Contoh produknya: dbt Semantic Layer (berbasis MetricFlow) dan model semantik Power BI yang sudah kamu kenal.</p>
<p>Lihat betapa berbedanya dua definisi itu:</p>`,
        { sql: "select sum(i.qty * i.unit_price - i.discount) filter (where o.status <> 'cancelled') as tanpa_batal,\n       sum(i.qty * i.unit_price - i.discount) filter (where o.status = 'completed') as hanya_selesai\nfrom app.orders as o\njoin app.order_items as i on i.order_id = o.order_id;", note: "Selisihnya terjadi karena definisi, bukan karena data rusak. Keduanya baru nilai barang. Kalau ongkos kirim ikut dihitung, angka pesanan selesai menjadi 5.381.224.600, jadi sudah ada definisi ketiga. Semantic layer mengharuskan tim menyepakati satu nama untuk satu rumus." },
        `<p>Semantic layer tidak memperbaiki data yang salah. Ia hanya membuat semua orang membaca rumus yang sama. Beri dua metrik nama berbeda kalau keduanya memang dibutuhkan.</p>`,
      ],
      cek: {
        q: "Dua dashboard menampilkan penjualan bersih yang berbeda dari data yang sama. Apa obatnya?",
        opsi: [
          { t: "Definisikan metrik sekali dan dipakai keduanya", benar: true, kenapa: "Sumber perbedaannya adalah dua rumus." },
          { t: "Muat ulang data sampai angkanya sama", kenapa: "Datanya sama sejak awal; yang berbeda hanyalah rumusnya." },
          { t: "Bulatkan kedua angka ke jutaan", kenapa: "Pembulatan hanya menyembunyikan selisih, dan rumusnya tetap dua." },
        ],
      },
      latihan: ["model-10-23"],
    },
    {
      title: "Tiga sistem, satu Eko. Baris mana yang dipakai?",
      topik: "master data, golden record, reference data",
      isi: [
        `<p>Data tentang benda inti yang dipakai banyak proses, seperti pelanggan dan produk, disebut <b>master data</b>. Pesanan adalah transaksi, bukan master data. Daftar pilihan yang jarang berubah, seperti kota, provinsi, atau status, disebut <b>reference data</b>.</p>
<p>Reference data dipakai untuk mengelompokkan dan memeriksa: <code>app.cities</code> menentukan pulau tiap kota, daftar status menentukan nilai yang sah. Simpan sekali di satu tabel dengan pemilik yang jelas. Kesalahan yang sering: daftar yang sama diketik ulang di CASE pada banyak query, sehingga satu kota baru muncul di satu laporan dan hilang di laporan lain.</p>
<p>Kantor baru punya pelanggan di aplikasi, di toko fisik, dan di layanan pelanggan. Di bawah ini data karangan untuk latihan:</p>`,
        { tabel: "select sumber, nama, email, telepon, kota from (values ('aplikasi','Eko Harahap','eko.harahap1305@mail.example','083050358111','Banjarmasin'),('toko_fisik','EKO HARAHAP',null,'+62 830-5035-8111','Banjarmasin'),('layanan','Bpk. Eko H.','eko.h@surel.example','0830 5035 8111',null)) as t(sumber,nama,email,telepon,kota)", judul: "Tiga catatan yang sebenarnya satu orang", kolom: ["Sumber", "Nama", "Email", "Telepon", "Kota"] },
        `<p>Hasil penggabungannya disebut <b>golden record</b>. Perlu dua keputusan: aturan <b>mencocokkan</b> (di sini nomor telepon setelah dirapikan) dan aturan <b>pemenang</b> per kolom: nama dan kota dari aplikasi bila ada, email yang terbaru.</p>`,
        { setup: PELANGGAN_SUMBER, sql: GOLDEN, note: "Tiga baris Eko menjadi satu dan dua baris Wulan menjadi satu. Eko lain di Medan tetap terpisah karena nomornya berbeda, walaupun namanya sama." },
        `<p><code>regexp_replace</code> dalam kode di atas membuang semua selain angka, lalu mengganti awalan 62 dengan 0. <code>array_agg(... order by ...)</code> menyusun nilai menurut prioritas, dan <code>[1]</code> mengambil yang teratas.</p>
<p>Simpan juga dari sumber mana tiap nilai berasal, supaya pencocokan yang salah bisa diurai. Mencocokkan dengan nama saja menggabungkan dua orang berbeda.</p>`,
      ],
      cek: {
        q: "Dua baris bernama Eko Harahap punya nomor telepon berbeda dan kota berbeda. Apa keputusan yang aman?",
        opsi: [
          { t: "Biarkan terpisah, tandai untuk diperiksa bila perlu", benar: true, kenapa: "Salah menggabungkan lebih sulit diurai daripada dua baris terpisah." },
          { t: "Gabungkan, karena namanya sama persis", kenapa: "Banyak orang bernama sama, apalagi nama yang umum." },
          { t: "Buang yang lebih lama supaya tabelnya bersih", kenapa: "Itu menghapus pelanggan yang mungkin berbeda." },
        ],
      },
      latihan: ["model-10-15", "model-10-16"],
    },
    {
      title: "Kolom berubah diam-diam, dashboard rusak paginya",
      topik: "data contract",
      isi: [
        `<p>Tim aplikasi mengganti arti <code>status</code> tanpa bilang-bilang, dan dashboard pagi salah. <b>Data contract</b> adalah kesepakatan tertulis antara penghasil dan pemakai data. Standar terbuka seperti Open Data Contract Standard menulisnya dalam YAML (format teks untuk pengaturan) dengan bagian seperti dasar (identitas), skema, mutu data, tim, dan tingkat layanan.</p>
<p>Bentuk ringkasnya kira-kira begini. Ini contoh bentuk, bukan berkas yang dijalankan:</p>`,
        { lang: "file", filename: "orders.contract.yaml", code: "name: orders\nowner: tim-aplikasi\nschema:\n  - name: order_id\n    type: integer\n    required: true\n    unique: true\n  - name: status\n    type: text\n    required: true\n    allowed: [processing, shipped, completed, cancelled, returned]\nservice_level:\n  ready_by: \"06:00\"\nchange_rule: \"perubahan yang merusak diumumkan 30 hari sebelumnya\"", note: "Nama kolom YAML di standar asli bisa berbeda; baca halaman resminya sebelum memakainya." },
        `<p>Kontrak baru berguna kalau diperiksa otomatis. Pemeriksaan yang sama dalam SQL, di atas data kantor:</p>`,
        { setup: WARISAN, sql: "select count(*) as baris,\n       count(*) - count(distinct order_id) as order_id_kembar,\n       count(*) filter (where status not in\n         ('processing', 'shipped', 'completed', 'cancelled', 'returned')\n         or status is null) as status_tidak_sah\nfrom warisan.orders;", note: "Dua angka terakhir nol: data hari ini memenuhi kontrak. Pipeline gagal kalau salah satunya tidak nol." },
        `<p>Sepakati juga siapa yang dihubungi saat gagal, dan cara mengumumkan perubahan yang merusak, misalnya menghapus kolom atau mengubah arti nilai.</p>`,
      ],
      cek: {
        q: "Apa bedanya kontrak data dengan halaman wiki berisi arti kolom?",
        opsi: [
          { t: "Kontrak disepakati dua pihak dan diperiksa otomatis", benar: true, kenapa: "Pelanggaran terdeteksi mesin, bukan hanya diharapkan dibaca." },
          { t: "Kontrak selalu lebih panjang daripada halaman wiki", kenapa: "Panjang dokumen tidak ada hubungannya dengan bedanya." },
          { t: "Kontrak hanya dibaca tim hukum perusahaan", kenapa: "Pembacanya adalah penghasil dan pemakai data." },
        ],
      },
      latihan: ["model-10-21"],
    },
    {
      title: "Enam bulan lagi, kenapa dulu dipilih begini?",
      topik: "ADR",
      isi: [
        `<p>Rekan baru akan bertanya: "Kenapa star schema, bukan Data Vault?" Jawabannya ditulis sekali sebagai <b>ADR</b> (<i>architecture decision record</i>), satu halaman per keputusan. Panduan Microsoft menyarankan: masalah dan konteks, pilihan yang dipertimbangkan, keputusan beserta untung ruginya, tingkat keyakinan, dan status: <i>Proposed</i> (diusulkan), <i>Accepted</i> (disetujui), atau <i>Superseded</i> (sudah digantikan keputusan lain).</p>
<p>Contoh lengkap satu halaman:</p>`,
        { lang: "file", filename: "docs/adr/0003-model-penjualan.md", code: "# ADR 0003: Model penjualan memakai star schema\nStatus: Accepted (31 Oktober 2025)\n\n## Konteks\nSatu aplikasi sumber. Analis butuh laporan penjualan harian per kota.\nRiwayat segmen dan kota pelanggan perlu disimpan.\n\n## Pilihan\n1. Star schema (Kimball) dengan SCD tipe 2.\n2. Data Vault, lalu mart star schema.\n3. Satu tabel lebar.\n\n## Keputusan\nPilihan 1.\n\n## Alasan\nSumber hanya satu dan jarang berubah, jadi lapisan vault tidak terbayar.\nTabel lebar mengulang atribut dan sulit ditambah proses bisnis lain.\n\n## Akibat\nSumber kedua akan butuh penyesuaian dimensi pelanggan.\nPemuat SCD tipe 2 harus diuji.\n\n## Keyakinan\nSedang. Tinjau ulang kalau ada sumber pelanggan kedua.", note: "Pilihan yang ditolak dan syarat untuk meninjau ulang adalah bagian paling berharga." },
        `<p>ADR yang sudah Accepted tidak disunting. Kalau keputusan berubah, tulis ADR baru yang menggantikannya, tandai yang lama Superseded, dan saling tautkan. Simpan di repositori supaya perubahannya ikut dicatat Git.</p>`,
      ],
      cek: {
        q: "Keputusan di ADR 0003 ternyata harus diganti. Apa yang kamu lakukan?",
        opsi: [
          { t: "Tulis ADR baru dan tandai yang lama Superseded", benar: true, kenapa: "Sejarah alasan tetap bisa dibaca." },
          { t: "Edit isi ADR lama sesuai keputusan baru", kenapa: "Orang tidak lagi tahu apa yang dulu dipikirkan." },
          { t: "Hapus ADR lama supaya tidak membingungkan", kenapa: "Itu membuang alasan yang mungkin berguna lagi." },
        ],
      },
      latihan: ["model-10-22"],
    },
    {
      title: "Kalau kolom status diubah, apa yang ikut rusak?",
      topik: "impact analysis",
      isi: [
        `<p>Sebelum mengubah satu kolom, cari semua yang memakainya. Ini disebut <b>impact analysis</b> (analisis dampak): hasilnya daftar objek, laporan, dan orang yang terkena, dibuat sebelum ada perubahan apa pun. Skema warisan diberi dua view dan satu function yang memakai <code>orders.status</code>. Mulai dari view:</p>`,
        { setup: `${WARISAN}\n${PEMAKAI}`, sql: "select view_name, column_name\nfrom information_schema.view_column_usage\nwhere table_schema = 'warisan'\n  and table_name = 'orders'\n  and column_name = 'status';", note: "Dua view terdaftar. Function tidak muncul di sini. View katalog ini hanya memuat kolom dari tabel milik peranmu, jadi di kantor hasil kosong belum berarti aman. Kalau tabelnya bukan milikmu, cari juga di <code>pg_views.definition</code> atau minta pemilik tabel menjalankannya." },
        `<p>Tubuh function yang ditulis sebagai teks tidak diperiksa isinya oleh PostgreSQL untuk ketergantungan. Jadi cari teksnya juga:</p>`,
        { setup: `${WARISAN}\n${PEMAKAI}`, sql: "select proname as function_name\nfrom pg_proc\nwhere pronamespace = 'warisan'::regnamespace\n  and prosrc ilike '%status%';", note: "<code>jumlah_batal</code> ketemu lewat pencarian teks. Pencarian teks bisa salah tangkap (komentar, kolom <code>status</code> tabel lain), jadi buka hasilnya satu per satu." },
        { setup: `${WARISAN}\n${PEMAKAI}`, sql: "select pg_get_viewdef('warisan.v_retur_bulanan'::regclass, true) as definisi;", note: "<code>pg_get_viewdef</code> menyusun ulang SELECT view. Itu hasil rekonstruksi, bukan teks asli yang dulu diketik." },
        `<p>Katalog database hanya melihat isi database. Cari juga di luar: repositori kode (<code>git grep -n "status"</code>, perintah Git yang mencari teks di semua berkas repositori), proses muat, laporan, ekspor berkas, dan log query kalau ada. Lalu tulis daftarnya, beri tahu pemiliknya, dan sediakan kolom baru berdampingan sebelum yang lama dihapus.</p>`,
      ],
      cek: {
        q: "view_column_usage tidak menyebut function mana pun. Apa langkah berikutnya?",
        opsi: [
          { t: "Cari teks kolom di isi function dan di kode luar", benar: true, kenapa: "Katalog tidak menelusuri tubuh teks atau kode di luar database." },
          { t: "Simpulkan tidak ada yang memakai kolom itu lagi", kenapa: "Daftar kosong di satu sumber belum berarti kosong di semua tempat." },
          { t: "Ganti nama kolom lalu tunggu ada yang mengeluh", kenapa: "Kerusakan bisa baru terlihat saat laporan bulanan berjalan." },
        ],
      },
      latihan: ["model-10-17", "model-10-18", "model-10-19"],
    },
  ],
  perintah: [
    { kelompok: "Membaca struktur", bentuk: "SELECT ... FROM information_schema.columns WHERE table_schema = 'skema'", arti: "Daftar kolom dan tipenya. Cek dulu hak akses kalau hasil kosong.", lain: true },
    { bentuk: "SELECT ... FROM information_schema.table_constraints", arti: "Constraint yang sudah dideklarasikan.", lain: true },
    { bentuk: "SELECT ... FROM pg_class JOIN pg_namespace ...", arti: "Katalog PostgreSQL: tabel dan view. reltuples hanya perkiraan.", lain: true },
    { bentuk: "COMMENT ON COLUMN skema.tabel.kolom IS 'teks'", arti: "Menyimpan arti kolom di katalog.", lain: true },
    { bentuk: "col_description('skema.tabel'::regclass, nomor_kolom)", arti: "Membaca komentar kolom.", lain: true },
    { kelompok: "Mencari dampak", bentuk: "SELECT ... FROM information_schema.view_column_usage WHERE column_name = 'kolom'", arti: "View yang memakai sebuah kolom.", lain: true },
    { bentuk: "SELECT proname FROM pg_proc WHERE prosrc ILIKE '%kolom%'", arti: "Function yang teksnya menyebut kolom itu.", lain: true },
    { bentuk: "pg_get_viewdef('skema.view'::regclass, true)", arti: "Menyusun ulang SELECT sebuah view.", lain: true },
  ],
  summary: [
    "Database tanpa dokumentasi dibaca dari katalog, lalu kunci dan relasi dibuktikan dengan data.",
    "Nilai yang cocok belum berarti relasi; makna kolom ikut menentukan.",
    "Diagram, mapping, dan kamus data menyatakan mana yang terbukti dan mana yang dugaan.",
    "Medallion memisahkan data mentah, bersih, dan siap pakai. Lambda punya dua jalur, Kappa satu.",
    "Data mesh soal kepemilikan oleh domain; data fabric soal menyambung data; Microsoft Fabric nama produk.",
    "Golden record butuh aturan mencocokkan dan aturan pemenang per kolom.",
    "Data contract diperiksa otomatis; ADR tidak disunting, hanya digantikan.",
    "Sebelum mengubah kolom, cari pemakainya di database dan di luar database.",
  ],
  jebakan: [
    "Nama sama bukan bukti orang sama.",
    "Daftar ketergantungan katalog tidak mencakup tubuh function berupa teks.",
    "Data fabric (gagasan) tidak sama dengan Microsoft Fabric (produk).",
  ],
  sumber: [
    { judul: "PostgreSQL: information schema", url: "https://www.postgresql.org/docs/current/information-schema.html" },
    { judul: "PostgreSQL: dependency tracking", url: "https://www.postgresql.org/docs/current/ddl-depend.html" },
    { judul: "Azure Architecture: big data architectures", url: "https://learn.microsoft.com/en-us/azure/architecture/databases/guide/big-data-architectures" },
    { judul: "Data mesh principles (Zhamak Dehghani)", url: "https://martinfowler.com/articles/data-mesh-principles.html" },
    { judul: "IBM: data fabric", url: "https://www.ibm.com/think/topics/data-fabric" },
    { judul: "Microsoft: architecture decision record", url: "https://learn.microsoft.com/en-us/azure/well-architected/architect-role/architecture-decision-record" },
    { judul: "Open Data Contract Standard", url: "https://bitol-io.github.io/open-data-contract-standard/latest/" },
    { judul: "Mermaid: ER diagrams", url: "https://mermaid.js.org/syntax/entityRelationshipDiagram.html" },
  ],
  drills,
};
