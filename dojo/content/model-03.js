// Bab 3 Data Modeling: membangun tabel dimensi (surrogate key, unknown member, dimensi tanggal, SCD tipe 0/1/2/3).
// Setiap latihan dijalankan di transaksi yang dibatalkan, jadi skema dw dibuat ulang di setup setiap contoh dan soal.

// DW_DATE: hasil rujukan soal dimensi tanggal.
import { drills, DW_DATE, PRODUCT_TABLE, PRODUCT_UNKNOWN, PRODUCT_UPSERT, DW_PRODUCT, CUSTOMER_TABLE, CUSTOMER_LOAD, DW_CUSTOMER } from "./soal/model-03.js";

export default {
  id: "model-03",
  part: "model",
  title: "Membangun dimensi",
  minutes: 100,
  goals: [
    "Menjelaskan natural key (disebut juga business key) dan surrogate key, serta kapan surrogate key dibutuhkan.",
    "Menambahkan unknown member supaya baris fakta yang dimensinya belum ada tetap terhitung.",
    "Membangun dimensi tanggal dengan <code>generate_series</code>, lalu memakainya sebagai role-playing dimension.",
    "Mengenali degenerate dimension dan junk dimension.",
    "Memilih SCD tipe 0, 1, 2, atau 3 untuk setiap kolom, lalu membangun dimensi SCD tipe 1 dan tipe 2 yang aman dimuat ulang.",
  ],
  terms: [
    { term: "surrogate key", def: "Kunci bilangan bulat yang dibuat gudang data sendiri untuk setiap baris dimensi, tanpa arti bisnis. Tabel fakta merujuk ke dimensi lewat kunci ini." },
    { term: "natural key", def: "Kunci yang berasal dari sistem sumber, misalnya <code>product_id</code> dan <code>customer_id</code> dari aplikasi TokoKita." },
    { term: "business key", def: "Nama lain natural key, terutama kalau nilainya bermakna bagi pengguna bisnis, misalnya SKU produk yang tertulis di kemasan." },
    { term: "unknown member", def: "Baris khusus di tabel dimensi, biasanya dengan surrogate key -1, untuk baris fakta yang dimensinya tidak ditemukan." },
    { term: "dimensi tanggal", def: "Tabel dimensi dengan satu baris per tanggal kalender, berisi bagian-bagian tanggal (tahun, kuartal, nama bulan, nama hari, akhir pekan) yang siap dipakai untuk menyaring dan mengelompokkan." },
    { term: "role-playing dimension", def: "Satu tabel dimensi yang dipakai beberapa kali oleh satu tabel fakta dengan peran berbeda, misalnya dimensi tanggal sebagai tanggal pesan, tanggal kirim, dan tanggal terima." },
    { term: "degenerate dimension", def: "Kolom dimensi yang disimpan langsung di tabel fakta tanpa tabel dimensi sendiri, karena tidak punya keterangan lain. Contohnya nomor pesanan." },
    { term: "junk dimension", def: "Satu tabel dimensi kecil yang menampung gabungan beberapa kolom penanda bernilai sedikit, misalnya channel, status, dan pakai voucher atau tidak." },
    { term: "SCD", def: "<i>Slowly changing dimension</i>, dimensi yang isinya berubah pelan-pelan, misalnya pelanggan pindah kota. Jenis SCD (tipe 0, 1, 2, 3) menentukan cara perubahan itu disimpan." },
    { term: "SCD tipe 0", def: "Nilai tidak pernah diubah setelah dimuat, misalnya tanggal daftar pelanggan." },
    { term: "SCD tipe 1", def: "Nilai baru menimpa nilai lama. Riwayatnya hilang." },
    { term: "SCD tipe 2", def: "Setiap perubahan disimpan sebagai baris baru dengan rentang tanggal berlaku (<code>valid_from</code>, <code>valid_to</code>) dan penanda versi terbaru (<code>is_current</code>). Riwayat lengkap tersimpan." },
    { term: "SCD tipe 3", def: "Nilai sebelumnya disimpan di kolom tambahan di baris yang sama, misalnya segmen sekarang dan segmen awal tahun. Riwayat yang tersimpan terbatas, sebanyak kolom tambahan yang disediakan." },
    { term: "kolom identity", def: "Kolom yang terisi otomatis dengan nomor urut setiap kali baris baru dimasukkan. Dipakai untuk membuat surrogate key." },
  ],
  introduces: [],
  sections: [
    {
      title: "Dari contoh star schema ke dimensi sungguhan",
      html: `<p>Di bab desain dimensional, tabel dimensi contoh memakai nomor dari aplikasi (<code>product_id</code>, <code>customer_id</code>) sebagai kunci, dan tanggal disimpan sebagai kolom biasa di tabel fakta. Bab ini membangun dimensi yang dipakai di gudang data sungguhan: dengan kunci buatan sendiri, baris pengganti untuk data yang hilang, dimensi tanggal, dan cara menyimpan perubahan.</p>
<p>Semua tabel bab ini disimpan di skema <code>dw</code> (singkatan <i>data warehouse</i>, gudang data). Ingat, mesin latihan membatalkan setiap perintah setelah selesai. Karena itu, contoh dan soal yang butuh tabel dari langkah sebelumnya sudah membuatnya lebih dulu, sebelum query-mu dijalankan.</p>`,
    },
    {
      title: "Natural key, business key, dan surrogate key",
      html: `<p><b>Natural key</b> adalah kunci yang disimpan di sistem sumber, misalnya <code>product_id</code> di <code>app.products</code>. Menurut dokumentasi Microsoft Fabric, natural key kadang disebut <b>business key</b>, dan nilainya bisa bermakna bagi pengguna bisnis. Contohnya <code>sku</code>: menurut kamus data, kode ini tertulis di kemasan dan dipakai pemasok. Natural key dan business key sama-sama dibuat di luar gudang data.</p>
<p><b>Surrogate key</b> adalah kunci bilangan bulat yang dibuat gudang data sendiri, tanpa arti bisnis. Tabel fakta menyimpan surrogate key, bukan natural key. Alasannya:</p>
<ul><li><b>Sumber bisa lebih dari satu.</b> Kalau kelak pelanggan juga datang dari sistem lain yang penomorannya juga mulai dari 1, nomor 15 dari dua sistem adalah dua orang berbeda. Surrogate key memberi nomor yang tidak bentrok.</li>
<li><b>Nomor sumber bisa berubah atau dipakai ulang.</b> Sistem sumber bisa menghapus produk lalu memberikan nomornya ke produk baru. Gudang data menyimpan riwayat bertahun-tahun, jadi tidak boleh bergantung pada keputusan itu.</li>
<li><b>Satu pelanggan bisa punya banyak baris.</b> Kalau riwayat perubahan disimpan (caranya dibahas di bagian SCD tipe 2 di bawah), setiap perubahan kota menjadi baris baru, sehingga <code>customer_id</code> tidak lagi unik. Setiap baris tetap butuh kunci unik.</li></ul>
<p>Di PostgreSQL, surrogate key dibuat dengan <b>kolom identity</b>: <code>integer generated by default as identity</code>. Setiap baris baru otomatis mendapat nomor berikutnya dari penghitung milik kolom itu. Kata <code>by default</code> berarti nomor boleh diisi sendiri kalau perlu; <code>generated always</code> menolak nomor buatan sendiri, kecuali perintah INSERT ditambah <code>overriding system value</code>.</p>`,
      examples: [{ sql: "create schema dw;\ncreate table dw.dim_product_kecil (\n  product_sk integer generated by default as identity primary key,\n  product_id integer not null unique,\n  sku text not null,\n  product_name text not null\n);\ninsert into dw.dim_product_kecil (product_id, sku, product_name)\nselect product_id, sku, product_name\nfrom app.products\norder by product_id;\nselect *\nfrom dw.dim_product_kecil\norder by product_sk\nlimit 5;", note: "Kolom product_sk tidak ditulis di INSERT, jadi PostgreSQL mengisinya sendiri. Di sini nomornya kebetulan sama dengan product_id; jangan mengandalkan itu." }],
    },
    {
      title: "Unknown member: baris untuk dimensi yang tidak ditemukan",
      html: `<p>Kadang baris fakta merujuk ke anggota dimensi yang tidak ada. Berkas harga pemasok (<code>raw.supplier_price_upload</code>) punya 61 baris. Setelah kode produknya dirapikan seperti di bab teks dan tanggal, 4 baris (nomor 51–54, kode TK-99000, TK-99013, TK-99026, TK-99039) tidak ada pasangannya di <code>app.products</code>.</p>
<p>Kalau baris seperti ini dibiarkan tanpa kunci, JOIN biasa membuangnya dan totalnya tidak lagi cocok dengan sumber. Solusinya <b>unknown member</b>: satu baris khusus di tabel dimensi dengan surrogate key -1 dan label "Produk tidak diketahui". Baris fakta yang tidak menemukan pasangan diberi kunci -1 dengan <code>coalesce(product_sk, -1)</code>. Laporan tetap menghitung semua baris, dan kelompok "tidak diketahui" langsung terlihat untuk diperiksa.</p>`,
      examples: [{ setup: DW_PRODUCT, sql: "select u.row_no, u.sku_text,\n       coalesce(d.product_sk, -1) as product_sk\nfrom raw.supplier_price_upload as u\nleft join dw.dim_product as d\n  on d.sku = 'TK-' || substring(replace(upper(trim(u.sku_text)), '-', '') from 3)\nwhere u.row_no between 48 and 56\norder by u.row_no;", note: "Baris 51–54 mendapat kunci -1. Kalau JOIN ke dw.dim_product dilakukan lagi dengan kunci itu, labelnya \"Produk tidak diketahui\"." }],
    },
    {
      title: "SCD tipe 1 dan pemuatan ulang yang aman diulang",
      html: `<p>Isi dimensi berubah pelan-pelan: produk berganti nama, pelanggan pindah kota. Dimensi seperti ini disebut <b>SCD</b> (<i>slowly changing dimension</i>). Cara paling sederhana adalah <b>SCD tipe 1</b>: nilai baru menimpa nilai lama, riwayatnya hilang.</p>
<p>Pemuatan SCD tipe 1 memakai INSERT … ON CONFLICT dari bab mengubah data: produk baru dimasukkan, produk yang sudah ada diperbarui. Perintah ini idempoten (aman diulang). Contoh di bawah mengganti nama produk 1 di sumber, lalu menjalankan pemuatan dua kali. Isi dimensi tetap 151 baris (150 produk dan unknown member), dan <code>product_sk</code> produk 1 tidak berubah. Kunci yang tetap ini penting, karena baris fakta lama sudah menyimpannya.</p>
<p>Satu hal yang perlu diketahui: penghitung identity tetap maju untuk setiap baris yang dicoba dimasukkan, termasuk yang berakhir sebagai UPDATE. Setelah muatan pertama dan satu kali pemuatan ulang, baris baru berikutnya mendapat nomor 301, bukan 151. Celah nomor seperti ini wajar. Surrogate key tidak punya arti, jadi jangan menghitung apa pun dari angkanya.</p>
<p>Cara lain yang hasilnya sama adalah MERGE dengan WHEN MATCHED THEN UPDATE dan WHEN NOT MATCHED THEN INSERT.</p>`,
      examples: [{ setup: DW_PRODUCT, sql: `update app.products\nset product_name = 'Earphone Bluetooth Satria Hitam'\nwhere product_id = 1;\n${PRODUCT_UPSERT}\n${PRODUCT_UPSERT}\nselect product_sk, product_id, product_name,\n       (select count(*) from dw.dim_product) as jumlah_baris\nfrom dw.dim_product\nwhere product_id = 1;`, note: "Pemuatan dijalankan dua kali, hasilnya tetap satu baris untuk produk 1 dengan nama baru dan kunci lama." }],
    },
    {
      title: "Dimensi tanggal",
      html: `<p><b>Dimensi tanggal</b> berisi satu baris per tanggal kalender, dengan bagian-bagian tanggal yang siap pakai: tahun, kuartal, bulan, nama bulan, nama hari, dan akhir pekan atau bukan. Dengan tabel ini, laporan cukup JOIN dan GROUP BY, tanpa mengulang rumus tanggal di setiap query. Atribut khusus perusahaan, misalnya hari libur nasional atau periode promosi, cukup ditambahkan di satu tempat.</p>
<p>Kuncinya, <code>date_key</code>, adalah bilangan bulat berbentuk YYYYMMDD, misalnya 20251031. Bentuk ini mudah dibaca manusia dan urutannya sama dengan urutan tanggal. Dokumentasi Microsoft Fabric menyebut kunci tanggal (dan kunci jam) sebagai satu-satunya pengecualian untuk aturan surrogate key tanpa arti.</p>
<p>Rentangnya ditentukan dari data. Query pertama di bawah menunjukkan semua tanggal kejadian di aplikasi berada antara 1 Januari 2024 dan 31 Oktober 2025, sedangkan ekstrak susulan <code>raw.orders_batch2</code> sampai 8 November 2025. Rentang 1 Januari 2024 sampai 31 Desember 2025 (731 hari) mencakup semuanya, dan masih menyisakan tempat untuk data akhir tahun.</p>
<p>Deretnya dibuat dengan <code>generate_series</code>. <code>extract(isodow from d)</code> memberi nomor hari 1 (Senin) sampai 7 (Minggu), sehingga akhir pekan adalah 6 dan 7. Pola <code>FMMonth</code> dan <code>FMDay</code> di TO_CHAR memberi nama bulan dan nama hari; awalan FM membuang spasi pengisi, karena tanpa FM nama selalu dipanjangkan menjadi 9 karakter. Pola Month dan Day menulis nama dalam bahasa Inggris, misalnya October dan Wednesday. PostgreSQL punya awalan TM (misalnya <code>TMMonth</code>) untuk nama sesuai pengaturan bahasa <code>lc_time</code> (pengaturan database yang menentukan bahasa nama bulan dan hari), tetapi di mesin latihan ini hasilnya tetap bahasa Inggris.</p>`,
      examples: [
        { sql: "select 'pesanan' as kejadian, min(order_ts)::date as awal, max(order_ts)::date as akhir from app.orders\nunion all select 'pembayaran', min(paid_ts)::date, max(paid_ts)::date from app.payments\nunion all select 'diterima', min(delivered_ts)::date, max(delivered_ts)::date from app.shipments\nunion all select 'pengembalian', min(return_ts)::date, max(return_ts)::date from app.returns\nunion all select 'ekstrak susulan', min(order_ts)::date, max(updated_at)::date from raw.orders_batch2;", note: "Cek rentang dengan query, jangan menebak dari keterangan." },
        { setup: DW_DATE, sql: "select *\nfrom dw.dim_date\nwhere full_date between '2025-10-27' and '2025-11-02'\norder by date_key;", note: "Satu minggu dari Senin sampai Minggu. Tanggal 1 dan 2 November 2025 bertanda akhir pekan." },
      ],
    },
    {
      title: "Role-playing dimension",
      html: `<p>Satu pesanan punya beberapa tanggal: tanggal pesan, tanggal kirim, dan tanggal terima. Tidak perlu tiga tabel tanggal. Tabel <code>dw.dim_date</code> yang sama di-JOIN beberapa kali dengan alias berbeda, sekali untuk setiap peran. Dimensi yang dipakai seperti ini disebut <b>role-playing dimension</b>.</p>
<p>Contoh di bawah memakai dua peran. Dari 11.247 pengiriman, 1.608 pesanan dibuat di hari kerja tetapi dikirim di akhir pekan. Peran ketiga, tanggal terima, kosong untuk 49 pengiriman yang masih di perjalanan. Untuk keadaan seperti ini, dimensi tanggal bisa diberi baris khusus, misalnya <code>date_key</code> -1 berlabel "belum terjadi", sama seperti unknown member.</p>`,
      examples: [{ setup: DW_DATE, sql: "select tp.is_weekend as dipesan_akhir_pekan,\n       tk.is_weekend as dikirim_akhir_pekan,\n       count(*) as pengiriman\nfrom app.shipments as s\njoin app.orders as o on o.order_id = s.order_id\njoin dw.dim_date as tp on tp.full_date = o.order_ts::date\njoin dw.dim_date as tk on tk.full_date = s.shipped_ts::date\ngroup by tp.is_weekend, tk.is_weekend\norder by tp.is_weekend, tk.is_weekend;", note: "Alias tp (tanggal pesan) dan tk (tanggal kirim) merujuk ke tabel yang sama." }],
    },
    {
      title: "Degenerate dimension dan junk dimension",
      html: `<p>Di tabel fakta isi pesanan, <code>order_id</code> berguna untuk melacak baris ke pesanan asalnya. Keterangan pesanan lain (pelanggan, tanggal) sudah punya dimensi sendiri, jadi tidak ada yang tersisa untuk tabel dimensi pesanan. Kolom seperti ini disimpan langsung di tabel fakta tanpa tabel dimensi, dan disebut <b>degenerate dimension</b>.</p>
<p>Pesanan juga punya beberapa penanda bernilai sedikit: <code>channel</code> (3 nilai), <code>status</code> (5 nilai), dan pakai voucher atau tidak (2 nilai). Membuat tiga dimensi kecil untuk ini berlebihan, dan menyimpan tiga kolom teks di tabel fakta memboroskan tempat. <b>Junk dimension</b> menampung gabungannya di satu tabel kecil, satu baris per kombinasi, dengan satu kunci. Dari 30 kombinasi yang mungkin, data berisi 28; pesanan processing yang memakai voucher dari android dan ios tidak pernah terjadi. Menurut dokumentasi Microsoft Fabric, junk dimension biasanya berisi semua kombinasi yang mungkin, termasuk yang belum pernah muncul. Dengan begitu, pesanan baru dengan kombinasi itu tetap menemukan kuncinya. Soal di bab ini cukup memakai kombinasi yang muncul di data.</p>`,
      examples: [{ sql: "select channel, status,\n       voucher_code is not null as pakai_voucher,\n       count(*) as pesanan\nfrom app.orders\ngroup by channel, status, voucher_code is not null\norder by channel, status, pakai_voucher;", note: "Setiap baris hasil adalah calon baris junk dimension." }],
    },
    {
      title: "Empat jenis SCD dan cara memilihnya",
      html: `<p>Jenis SCD dipilih per kolom, bukan per tabel. Dokumentasi Microsoft Fabric juga menyebut satu dimensi bisa memakai SCD tipe 1 dan tipe 2 sekaligus, dan menyebut tipe 1, 2, dan 3 sebagai jenis yang paling umum:</p>
<ul><li><b>SCD tipe 0</b>: nilai tidak pernah diubah setelah dimuat. Cocok untuk fakta asal yang tidak boleh berubah, misalnya <code>signup_date</code>.</li>
<li><b>SCD tipe 1</b>: timpa nilai lama. Cocok untuk koreksi (salah ketik nama produk) dan kolom yang riwayatnya tidak dipakai analisis. Laporan lama ikut berubah, karena semua fakta lama sekarang menunjuk ke nilai baru.</li>
<li><b>SCD tipe 2</b>: buat baris baru untuk setiap perubahan, dengan <code>valid_from</code> (berlaku mulai), <code>valid_to</code> (berlaku sampai), dan <code>is_current</code> (versi terbaru). Cocok kalau pertanyaan bisnis butuh keadaan pada saat kejadian, misalnya penjualan per kota tempat pelanggan tinggal saat memesan.</li>
<li><b>SCD tipe 3</b>: simpan nilai sebelumnya di kolom tambahan, misalnya <code>segment</code> dan <code>segmen_awal_2025</code>. Cocok untuk membandingkan sebelum dan sesudah satu perubahan besar; perubahan yang lebih lama hilang. Dokumentasi Fabric menyebut tipe 3 jarang dipakai dan menyarankan menimbang tipe 2 lebih dulu.</li></ul>
<p>Contoh SCD tipe 3 di bawah: dari potret pelanggan, 270 pelanggan belum ada pada potret 31 Januari 2025, dan 258 pelanggan segmennya pada 31 Oktober 2025 berbeda dengan segmennya pada 31 Januari 2025.</p>`,
      examples: [{ sql: "select customer_id,\n       max(segment) filter (where snapshot_date = '2025-01-31') as segmen_awal_2025,\n       max(segment) filter (where snapshot_date = '2025-10-31') as segment\nfrom raw.customer_snapshot\ngroup by customer_id\norder by customer_id\nlimit 10;", note: "Pelanggan yang mendaftar setelah Januari 2025 mendapat NULL di kolom segmen_awal_2025." }],
    },
    {
      title: "Mempelajari raw.customer_snapshot sebelum membangun SCD tipe 2",
      html: `<p><code>app.customers</code> hanya menyimpan keadaan terbaru; riwayatnya ada di <code>raw.customer_snapshot</code>, potret setiap akhir bulan. Sebelum membangun dimensi, kenali isinya dengan query:</p>
<ul><li>13.782 baris, 1.500 pelanggan, 10 tanggal potret dari 31 Januari sampai 31 Oktober 2025. Jumlah pelanggan per potret naik dari 1.230 menjadi 1.500 karena ada pelanggan baru.</li>
<li>Tidak ada pelanggan yang potretnya bolong di tengah, tidak ada pelanggan yang muncul dua kali di satu tanggal, dan tidak ada nilai NULL.</li>
<li>Dibanding potret sebelumnya, kota berubah 160 kali dan segmen 288 kali. Ada 446 potret dengan setidaknya satu perubahan, milik 407 pelanggan. Nama tidak pernah berubah; email berubah 46 kali, tetapi email tidak disimpan di dimensi bab ini karena tidak dipakai untuk analisis.</li>
<li>Sepuluh pelanggan kembali ke kombinasi kota dan segmen yang pernah mereka punya, misalnya pelanggan 127: Surabaya, lalu Banjarmasin, lalu Surabaya lagi.</li>
<li>Potret 31 Oktober 2025 sama persis dengan <code>app.customers</code> untuk kota, segmen, nama, dan email.</li></ul>`,
      examples: [{ sql: "select snapshot_date, city_id, segment,\n       lag(city_id) over (order by snapshot_date) as kota_sebelumnya,\n       lag(segment) over (order by snapshot_date) as segmen_sebelumnya\nfrom raw.customer_snapshot\nwhere customer_id = 127\norder by snapshot_date;", note: "Segmen berubah pada potret 31 Maret, kota berubah pada 30 September, lalu kembali pada 31 Oktober." }],
    },
    {
      title: "Membangun SCD tipe 2 dengan LAG dan LEAD",
      html: `<p>Langkah membangun <code>dw.dim_customer</code>:</p>
<ol><li>Dengan LAG, bandingkan kota dan segmen setiap potret dengan potret sebelumnya milik pelanggan yang sama.</li>
<li>Ambil potret yang memulai versi baru: potret pertama (LAG-nya NULL) atau potret yang kota atau segmennya berbeda.</li>
<li>Dengan LEAD, ambil tanggal awal versi berikutnya. <code>valid_to</code> adalah sehari sebelumnya. Versi terbaru belum punya versi berikutnya, sehingga <code>valid_to</code>-nya diisi tanggal jauh di depan, 9999-12-31, dan <code>is_current</code>-nya true.</li>
<li>Beri surrogate key dengan kolom identity.</li></ol>
<p>Dua keputusan di sini bukan fakta dari data, melainkan aturan yang dipilih bab ini. Pertama, versi baru dianggap berlaku mulai tanggal potret pertama yang menunjukkan nilai barunya, karena hanya pada tanggal itulah nilainya pasti diketahui. Kedua, versi pertama dianggap berlaku sejak <code>signup_date</code>. Potret baru ada mulai Januari 2025, padahal pesanan sudah ada sejak Januari 2024. Kita tidak tahu kota pelanggan sebelum potret pertama, jadi kita memakai nilai potret pertama. Tidak ada pesanan yang dibuat sebelum tanggal daftar pelanggannya.</p>
<p>Hasilnya 1.946 baris untuk 1.500 pelanggan: 1.093 pelanggan punya 1 versi, 371 punya 2, 33 punya 3, dan 3 punya 4.</p>
<p>Kesalahan umum: membuat versi dengan GROUP BY kota dan segmen, lalu mengambil MIN tanggal potret. Untuk 10 pelanggan yang kembali ke kombinasi lama, dua versi terpisah ikut tergabung menjadi satu, dan rentang tanggalnya salah. LAG membandingkan potret yang berurutan, sehingga versi yang terpisah tetap terpisah.</p>`,
      examples: [{ setup: DW_CUSTOMER, sql: "select customer_id, city_name, segment, valid_from, valid_to, is_current\nfrom dw.dim_customer\nwhere customer_id = 127\norder by valid_from;", note: "Empat versi pelanggan 127. Rentangnya bersambung tanpa celah dan tanpa tumpang-tindih, dan hanya versi terakhir yang is_current." }],
    },
    {
      title: "Kota pelanggan pada tanggal pesanan",
      html: `<p>Untuk mengambil versi yang berlaku saat pesanan dibuat, JOIN dengan syarat tanggal: <code>o.order_ts::date between d.valid_from and d.valid_to</code>. Karena rentang versi tidak tumpang-tindih, setiap pesanan menemukan tepat satu versi. Untuk keadaan terbaru, cukup <code>where d.is_current</code>.</p>
<p>Dengan aturan bab ini, 1.049 dari 12.007 pesanan dibuat saat pelanggannya tinggal di kota yang berbeda dengan kotanya sekarang. Laporan per kota yang memakai <code>app.customers</code> akan memasukkan pesanan-pesanan itu ke kota yang salah. Contohnya pesanan 111412 milik pelanggan 127: dibuat 30 September 2025, saat pelanggan itu tinggal di Banjarmasin, walaupun sekarang ia di Surabaya.</p>`,
      examples: [{ setup: DW_CUSTOMER, sql: "select o.order_id, o.order_ts::date as tanggal_pesan,\n       d.city_name as kota_saat_pesan, d.segment as segmen_saat_pesan\nfrom app.orders as o\njoin dw.dim_customer as d\n  on d.customer_id = o.customer_id\n and o.order_ts::date between d.valid_from and d.valid_to\nwhere o.customer_id = 127\norder by o.order_ts;", note: "Empat pesanan tahun 2024 jatuh di versi pertama (Surabaya, Reguler); pesanan 30 September 2025 jatuh di versi Banjarmasin." }],
    },
  ],
  tsql: [
    { pg: "product_sk integer generated by default as identity", tsql: "product_sk int identity(1, 1)", note: "Angka pertama adalah nomor awal, angka kedua adalah langkahnya; kalau tidak ditulis, bawaannya (1, 1). Satu tabel hanya boleh punya satu kolom identity. Menurut dokumentasi, identity tidak menjamin nomor unik (pakai PRIMARY KEY atau UNIQUE), tidak menjamin nomor berurutan tanpa celah, dan nomor yang terbuang tidak dipakai ulang." },
    { pg: "insert into … (product_sk, …) values (-1, …)", tsql: "set identity_insert dw.dim_product on; insert into dw.dim_product (product_sk, …) values (-1, …); set identity_insert dw.dim_product off;", note: "Di SQL Server, kolom identity hanya bisa diisi sendiri setelah SET IDENTITY_INSERT ON, dan daftar kolom wajib ditulis. Dalam satu sesi, hanya satu tabel yang boleh dalam keadaan ON." },
    { pg: "date, timestamp", tsql: "date, datetime2", note: "Tipe date di SQL Server mencakup 0001-01-01 sampai 9999-12-31, jadi 9999-12-31 aman dipakai sebagai valid_to. datetime2 punya rentang tanggal yang sama, dengan ketelitian pecahan detik bawaan 7 digit." },
    { pg: "extract(quarter from d), extract(month from d)", tsql: "datepart(quarter, d), datepart(month, d)", note: "DATEPART menghasilkan int. EXTRACT di PostgreSQL menghasilkan numeric; nilainya diubah otomatis saat dimasukkan ke kolom integer." },
    { pg: "extract(isodow from d)", tsql: "datepart(weekday, d)", note: "Hasil DATEPART(weekday, …) bergantung pada SET DATEFIRST. Bawaan untuk bahasa U.S. English adalah 7, artinya Minggu = 1 dan Sabtu = 7. Untuk Senin = 1 seperti isodow, jalankan SET DATEFIRST 1; pengaturan ini hanya berlaku untuk sesi itu." },
    { pg: "to_char(d, 'FMMonth'), to_char(d, 'FMDay')", tsql: "datename(month, d), datename(weekday, d)", note: "DATENAME menghasilkan nvarchar. Perilakunya berbeda dari pola Month dan Day: nama bulan atau harinya mengikuti bahasa sesi (SET LANGUAGE) dan bahasa bawaan login, jadi hasilnya bukan bahasa Inggris kalau bahasa sesinya bukan bahasa Inggris." },
    { pg: "to_char(d, 'YYYYMMDD')::integer", tsql: "datepart(year, d) * 10000 + datepart(month, d) * 100 + datepart(day, d)", note: "Menghasilkan bilangan bulat YYYYMMDD langsung dari angka tahun, bulan, dan hari." },
    { pg: "generate_series(date '2024-01-01', date '2025-12-31', interval '1 day')", tsql: "select dateadd(day, value, cast('2024-01-01' as date)) from generate_series(0, 730)", note: "Seperti di bab CTE, GENERATE_SERIES di SQL Server (mulai 2022) hanya menerima angka. DATEADD dengan masukan date menghasilkan date." },
    { pg: "insert … on conflict (product_id) do update set …", tsql: "merge dw.dim_product as t using (…) as s on t.product_id = s.product_id when matched then update set … when not matched by target then insert (…) values (…);", note: "Dokumentasi sintaks INSERT di SQL Server tidak memuat ON CONFLICT; padanannya MERGE. MERGE wajib diakhiri titik koma. Kalau satu baris tujuan cocok dengan lebih dari satu baris sumber saat UPDATE, SQL Server menolak perintahnya. PostgreSQL juga punya MERGE dengan aturan serupa." },
    { pg: "awal_berikutnya - 1", tsql: "dateadd(day, -1, awal_berikutnya)", note: "Nilai date di SQL Server tidak bisa dikurangi angka dengan tanda minus; pakai DATEADD dengan angka negatif." },
    { pg: "is_current boolean", tsql: "is_current bit", note: "Daftar tipe data SQL Server tidak memuat boolean. Menurut dokumentasinya, bit (1, 0, atau NULL) dipakai untuk menyimpan nilai benar atau salah." },
    { pg: "SCD tipe 1 dan tipe 2 dengan SQL (INSERT … ON CONFLICT, LAG, LEAD)", tsql: "SQL biasa, atau Slowly Changing Dimension transformation di SSIS", note: "SSIS punya langkah siap pakai untuk dimensi yang berubah. Di sana kolom tipe 1 disebut changing attribute, tipe 2 historical attribute, dan kolom yang tidak boleh berubah (seperti tipe 0) fixed attribute. Menurut dokumentasinya, langkah itu tidak mendukung tipe 3." },
  ],
  summary: [
    "Natural key dan business key berasal dari luar gudang data. Surrogate key dibuat gudang data sendiri, karena sumber bisa banyak, nomor sumber bisa dipakai ulang, dan SCD tipe 2 butuh banyak baris per pelanggan.",
    "Kolom identity mengisi surrogate key otomatis. Celah nomor itu wajar; jangan memberi arti pada angkanya.",
    "Unknown member (kunci -1) menampung baris fakta yang dimensinya tidak ditemukan, supaya total tetap cocok dengan sumber.",
    "Dimensi tanggal dibuat dengan <code>generate_series</code> dari rentang yang dicek dengan query, dengan <code>date_key</code> berbentuk YYYYMMDD.",
    "Role-playing: satu dimensi tanggal di-JOIN beberapa kali dengan alias berbeda. Degenerate: nomor pesanan di tabel fakta tanpa tabel dimensi. Junk: gabungan penanda kecil dalam satu dimensi.",
    "SCD tipe 0 tidak berubah, tipe 1 menimpa, tipe 2 menambah baris dengan <code>valid_from</code>, <code>valid_to</code>, dan <code>is_current</code>, tipe 3 menyimpan nilai sebelumnya di kolom lain.",
    "SCD tipe 2 dibangun dengan LAG untuk mendeteksi perubahan dan LEAD untuk menutup rentang. Versi yang berlaku saat kejadian dicari dengan <code>between valid_from and valid_to</code>.",
  ],
  drills,
};
