// Bab 7 Data Modeling: model untuk BI dan pola modern (model semantik Power BI, OBT lawan star schema,
// Data Vault, lakehouse dengan Parquet dan Delta Lake, pratinjau dbt).
// Power BI tidak dijalankan di sini. Setiap konsep Power BI ditunjukkan padanannya dengan query SQL ke star schema.
// Setiap latihan dijalankan di transaksi yang dibatalkan, jadi dimensi dan fakta dibuat ulang di setup.

// Dimensi dan tabel fakta dari bab model-04, disalin persis (DIM_DATE, DIM_PRODUCT, DIM_CUSTOMER, EXTRA_ROWS, FACT_ORDER_LINE).
import { drills, DIM_DATE, DIM_PRODUCT, DIM_CUSTOMER, EXTRA_ROWS, CUSTOMER_GEO, FACT_ORDER_LINE, STAR, OBT_SQL, WITH_OBT } from "./soal/model-07.js";

export default {
  id: "model-07",
  part: "model",
  title: "Model untuk BI dan pola modern",
  minutes: 90,
  goals: [
    "Menjelaskan model semantik Power BI: tabel fakta dan dimensi, relasi satu-ke-banyak, kardinalitas, dan arah filter.",
    "Menerjemahkan visual Power BI menjadi query star schema: filter di dimensi, JOIN ke fakta, lalu GROUP BY.",
    "Membedakan measure DAX dan kolom terhitung, dan menghitung rasio dengan benar.",
    "Memeriksa dengan SQL apakah dimensi tanggal memenuhi syarat tabel tanggal di Power BI.",
    "Membuat one big table, lalu membuktikan dengan SQL kelebihan dan kekurangannya dibanding star schema.",
    "Menjelaskan secara singkat Data Vault, lakehouse dengan Parquet dan Delta Lake, medallion di Microsoft Fabric, dan dbt.",
  ],
  terms: [
    { term: "model semantik", def: "Kumpulan tabel, relasi, dan rumus hitungan di Power BI yang siap dipakai laporan. Model di Power BI Desktop pada dasarnya adalah model tabular Analysis Services." },
    { term: "visual", def: "Satu grafik, tabel, atau kartu angka di halaman laporan Power BI. Setiap visual mengirim query ke model semantik." },
    { term: "slicer", def: "Visual berupa daftar pilihan untuk menyaring laporan, misalnya daftar pulau atau tahun." },
    { term: "relasi (di Power BI)", def: "Hubungan antara satu kolom di satu tabel model dan satu kolom di tabel lain. Relasi meneruskan filter dari satu tabel ke tabel lain, mirip JOIN yang selalu siap dipakai. Relasi tidak menjaga integritas data seperti foreign key." },
    { term: "kardinalitas", def: "Sifat relasi menurut keunikan kedua kolomnya: satu-ke-banyak, banyak-ke-satu, satu-ke-satu, atau banyak-ke-banyak. Sisi \"satu\" berarti kolomnya berisi nilai unik." },
    { term: "arah filter", def: "Arah filter diteruskan lewat sebuah relasi. Satu arah (<i>Single</i>): dari sisi satu (dimensi) ke sisi banyak (fakta). Dua arah (<i>Both</i>): juga dari fakta kembali ke dimensi." },
    { term: "DAX", def: "Data Analysis Expressions, bahasa rumus di Power BI, Analysis Services, dan Power Pivot di Excel." },
    { term: "measure (DAX)", def: "Rumus DAX yang dihitung saat visual memintanya, mengikuti filter yang sedang berlaku. Hasilnya tidak disimpan di model. Padanannya di SQL: agregasi setelah WHERE dan GROUP BY." },
    { term: "kolom terhitung", def: "Kolom yang ditambahkan ke tabel model dengan rumus DAX. Nilainya dihitung per baris saat data dimuat ulang, lalu disimpan di model. Padanannya di SQL: kolom hitungan per baris." },
    { term: "tabel tanggal", def: "Tabel dimensi tanggal yang ditandai dengan Mark as date table di Power BI. Kolom tanggalnya harus unik, tidak kosong, dan bersambung tanpa tanggal yang hilang." },
    { term: "one big table", def: "Satu tabel lebar yang menyatukan tabel fakta dengan semua atribut dimensinya, sehingga laporan tidak butuh JOIN. Disingkat OBT." },
    { term: "data vault", def: "Cara memodelkan gudang data dengan tiga jenis tabel: hub (daftar business key), link (hubungan antar-business key), dan satellite (atribut keterangan beserta riwayatnya)." },
    { term: "data lake", def: "Tempat penyimpanan berkas data dalam jumlah besar, dengan format apa pun, di sistem berkas atau penyimpanan cloud." },
    { term: "lakehouse", def: "Pola yang menggabungkan data lake dengan kemampuan query gudang data: data disimpan sebagai berkas terbuka (misalnya Delta Lake), lalu dibaca dengan SQL dan alat lain." },
    { term: "parquet", def: "Format berkas data kolumnar dan terbuka (Apache Parquet): nilai disimpan per kolom, dengan kompresi dan encoding untuk menyimpan dan membaca data dengan efisien." },
    { term: "delta lake", def: "Format tabel terbuka di atas berkas Parquet ditambah log transaksi (folder <code>_delta_log</code>). Log ini memberi transaksi ACID dan time travel." },
    { term: "acid", def: "Singkatan atomicity, consistency, isolation, durability: empat sifat transaksi yang menjamin perubahan data terjadi utuh atau tidak sama sekali, tidak saling mengganggu, dan tidak hilang." },
    { term: "time travel", def: "Kemampuan Delta Lake membaca tabel seperti keadaannya pada versi atau waktu tertentu di masa lalu, tanpa mengubah tabel." },
    { term: "dbt", def: "Alat untuk membangun lapisan transformasi gudang data dari berkas SELECT (model), lengkap dengan urutan pembangunan lewat ref(), uji data, dan dokumentasi." },
  ],
  introduces: [],
  sections: [
    {
      title: "Model semantik: star schema di dalam Power BI",
      html: `<p>Gudang data yang sudah kamu bangun belum terlihat oleh orang bisnis. Mereka melihatnya lewat alat BI (<i>business intelligence</i>, alat untuk laporan dan analisis) seperti Power BI. Di Power BI, tabel-tabel itu dimuat ke <b>model semantik</b>: kumpulan tabel, relasi, dan rumus hitungan yang siap dipakai laporan. Dokumentasi Microsoft menyebut model yang dibuat di Power BI Desktop pada dasarnya adalah model tabular Analysis Services (mesin analisis milik Microsoft).</p>
<p>Halaman laporan berisi <b>visual</b>, yaitu grafik, tabel, atau kartu angka. Menurut dokumentasi, visual mengirim query ke model semantik, lalu menampilkan hasilnya. Panduan star schema di dokumentasi Power BI membagi tabel model menjadi dua jenis: tabel dimensi untuk menyaring dan mengelompokkan, dan tabel fakta untuk diringkas. Itulah star schema.</p>
<p>Bab ini memakai star schema dari bab tabel fakta: <code>dw.fact_order_line</code> beserta <code>dw.dim_date</code>, <code>dw.dim_customer</code>, dan <code>dw.dim_product</code>. Satu tambahan: <code>dw.dim_customer</code> diberi kolom <code>province</code> dan <code>island</code> dari <code>app.cities</code>, mengikuti kota di setiap versi pelanggan. Semua tabel dibuat ulang oleh <code>setup</code> di setiap contoh dan soal. Gambar model di Power BI kira-kira seperti ini:</p>
<pre>dim_date (1) ───────► (*) fact_order_line (*) ◄─────── (1) dim_product
                                (*)
                                 ▲
                                 │
                          (1) dim_customer</pre>
<p>Tanda (1) dan (*) adalah sisi "satu" dan sisi "banyak" relasi. Panah adalah arah filter. Keduanya dijelaskan di bagian berikutnya.</p>`,
      examples: [{ setup: STAR, sql: "select 'dw.dim_date' as tabel, count(*) as baris from dw.dim_date\nunion all\nselect 'dw.dim_customer', count(*) from dw.dim_customer\nunion all\nselect 'dw.dim_product', count(*) from dw.dim_product\nunion all\nselect 'dw.fact_order_line', count(*) from dw.fact_order_line;", note: "Tabel fakta berisi 28.495 baris; dimensi jauh lebih kecil (732, 1.947, dan 151 baris, termasuk baris -1). Pola ini juga disebut dokumentasi Power BI: dimensi biasanya kecil, fakta besar dan terus bertambah." }],
    },
    {
      title: "Relasi dan kardinalitas",
      html: `<p><b>Relasi</b> di Power BI menghubungkan satu kolom di satu tabel dengan satu kolom di tabel lain, misalnya <code>dim_product.product_sk</code> dengan <code>fact_order_line.product_sk</code>. Tugasnya meneruskan filter: kalau laporan disaring ke kategori Audio, filter itu mengalir lewat relasi ke tabel fakta. Hasilnya sama dengan JOIN lalu WHERE di SQL.</p>
<p><b>Kardinalitas</b> adalah sifat relasi menurut keunikan kedua kolomnya. Pilihannya satu-ke-banyak (ditulis 1:*), banyak-ke-satu (*:1), satu-ke-satu (1:1), dan banyak-ke-banyak (*:*). Star schema memakai satu-ke-banyak: sisi satu selalu dimensi, sisi banyak selalu fakta. Dokumentasi menyebut dua hal yang perlu diperiksa sebelum memuat data:</p>
<ul><li>Kolom di sisi satu harus unik. Kalau proses <i>refresh</i> (memuat ulang data dari sumber) menemukan nilai dobel di kolom sisi satu, seluruh refresh gagal.</li>
<li>Relasi tidak menjaga integritas data seperti foreign key. Kalau nilai di fakta tidak punya pasangan di dimensi, Power BI menambahkan baris kosong (<i>blank</i>) di dimensi untuk menampung baris fakta itu.</li></ul>
<p>Contoh pertama menunjukkan kenapa relasi ke dimensi SCD tipe 2 harus memakai surrogate key. <code>customer_sk</code> unik (1.947 nilai untuk 1.947 baris), sedangkan <code>customer_id</code> hanya 1.501 nilai karena satu pelanggan bisa punya beberapa versi. Relasi lewat <code>customer_id</code> akan menjadi banyak-ke-banyak. Contoh kedua mencari baris fakta tanpa pasangan dimensi. Hasilnya nol untuk ketiga dimensi, jadi tidak akan ada baris kosong.</p>`,
      examples: [
        { setup: STAR, sql: "select count(*) as baris,\n       count(distinct customer_sk) as customer_sk_unik,\n       count(distinct customer_id) as customer_id_unik\nfrom dw.dim_customer;", note: "Hanya customer_sk yang jumlah nilai uniknya sama dengan jumlah baris. Kolom itulah yang boleh menjadi sisi satu." },
        { setup: STAR, sql: "select count(*) filter (where c.customer_sk is null) as tanpa_pelanggan,\n       count(*) filter (where p.product_sk is null) as tanpa_produk,\n       count(*) filter (where d.date_key is null) as tanpa_tanggal\nfrom dw.fact_order_line as f\nleft join dw.dim_customer as c on c.customer_sk = f.customer_sk\nleft join dw.dim_product as p on p.product_sk = f.product_sk\nleft join dw.dim_date as d on d.date_key = f.order_date_key;", note: "Semua nol, karena baris yang dimensinya tidak dikenal sudah diarahkan ke unknown member -1 saat tabel fakta dimuat." },
      ],
    },
    {
      title: "Arah filter: satu arah lawan dua arah",
      html: `<p><b>Arah filter</b> menentukan ke mana filter mengalir lewat relasi. Pada relasi satu-ke-banyak, filter selalu mengalir dari sisi satu ke sisi banyak (<i>Single</i>, satu arah). Kalau diatur <i>Both</i> (dua arah), filter juga mengalir dari fakta kembali ke dimensi. Kalau beberapa filter berlaku sekaligus, semuanya digabung dengan AND.</p>
<p>Visual "penjualan per kategori induk, dengan slicer pulau = Jawa" memakai filter satu arah. <b>Slicer</b> adalah visual berupa daftar pilihan untuk menyaring laporan. Filternya ada di <code>dim_customer</code>, mengalir ke fakta, lalu dikelompokkan menurut kolom di <code>dim_product</code>. Padanan SQL-nya adalah contoh pertama: WHERE di dimensi, JOIN ke fakta, GROUP BY kolom dimensi lain. "Penjualan" di sini berarti jumlah <code>net_amount</code> (nilai bersih setelah diskon) di tabel fakta. Tabel fakta tidak menyimpan status pesanan, jadi pesanan yang dibatalkan ikut terhitung.</p>
<p>Filter dua arah membuat filter mengalir dari satu dimensi, lewat fakta, ke dimensi lain. Contoh kedua menunjukkan akibatnya: kalau slicer pulau diisi Papua, slicer produk hanya menampilkan 103 dari 150 produk, yaitu produk yang pernah dibeli pelanggan Papua. Di SQL, ini EXISTS ke tabel fakta.</p>
<p>Dokumentasi menganjurkan relasi dua arah dipakai sesedikit mungkin, karena:</p>
<ul><li>bisa menurunkan kecepatan query, makin parah kalau jumlahnya bertambah;</li>
<li>bisa membuat jalur filter ganda yang membingungkan (ambigu) antartabel;</li>
<li>sebagian pengguna bingung kenapa pilihan slicer muncul dan hilang.</li></ul>
<p>Untuk slicer yang hanya menampilkan pilihan yang punya data, dokumentasi menyarankan filter di slicer itu sendiri dengan syarat nilai penjualannya tidak kosong, sambil membiarkan relasinya satu arah.</p>`,
      examples: [
        { setup: STAR, sql: "select p.parent_category_name, sum(f.net_amount) as penjualan\nfrom dw.fact_order_line as f\njoin dw.dim_customer as c on c.customer_sk = f.customer_sk\njoin dw.dim_product as p on p.product_sk = f.product_sk\nwhere c.island = 'Jawa'\ngroup by p.parent_category_name\norder by penjualan desc;", note: "Tujuh kategori induk; Audio terbesar dengan Rp1.274.041.200. Pulau dipilih menurut versi pelanggan yang berlaku pada tanggal pesanan, karena relasinya lewat customer_sk." },
        { setup: STAR, sql: "select count(*) filter (where exists (\n         select 1\n         from dw.fact_order_line as f\n         join dw.dim_customer as c on c.customer_sk = f.customer_sk\n         where f.product_sk = p.product_sk and c.island = 'Papua')) as produk_dengan_data,\n       count(*) as semua_produk\nfrom dw.dim_product as p\nwhere p.product_sk <> -1;", note: "Dengan filter dua arah, slicer produk hanya berisi 103 pilihan. Itu yang dimaksud dokumentasi dengan pilihan slicer yang \"punya data\"." },
      ],
    },
    {
      title: "Measure lawan kolom terhitung",
      html: `<p>Angka di visual dihitung dengan <b>DAX</b> (Data Analysis Expressions), bahasa rumus Power BI. Ada dua cara memakainya:</p>
<ul><li><b>Measure</b>: rumus yang dihitung saat visual memintanya, mengikuti filter yang sedang berlaku (baris dan kolom visual, slicer, filter laporan). Dokumentasi menyebut hasil measure tidak dihitung lebih dulu dan tidak disimpan. Padanannya di SQL: fungsi agregasi yang dijalankan setelah WHERE dan GROUP BY.</li>
<li><b>Kolom terhitung</b>: kolom baru di sebuah tabel model, dihitung per baris dengan rumus DAX. Menurut dokumentasi, nilainya dihitung saat data di-refresh, lalu disimpan di model, sehingga model makin besar. Padanannya di SQL: kolom hitungan per baris.</li></ul>
<pre>-- measure (dihitung saat dibaca)
Penjualan = SUM(fact_order_line[net_amount])
Persen Diskon = DIVIDE(SUM(fact_order_line[discount]), SUM(fact_order_line[gross_amount]))

-- kolom terhitung di tabel fact_order_line (disimpan per baris)
Persen Diskon Baris = DIVIDE(fact_order_line[discount], fact_order_line[gross_amount])</pre>
<p><code>DIVIDE</code> membagi angka pertama dengan angka kedua, dan menghasilkan BLANK (kosong) kalau pembaginya nol. Padanannya di PostgreSQL adalah pembagian dengan <code>nullif(pembagi, 0)</code>.</p>
<p>Persentase termasuk non-additive (bab desain dimensional): tidak boleh dijumlah. Kalau ditulis sebagai kolom terhitung, visual akan meringkasnya dengan menjumlah atau merata-rata, dan keduanya salah. Contoh di bawah membandingkan tiga cara per kategori induk. Untuk seluruh data, persen diskon yang benar (jumlah diskon dibagi jumlah nilai kotor) adalah 1,29%. Rata-rata persen per baris 1,40%, karena setiap baris dihitung sama berat, baris kecil maupun besar. Jumlah persen per baris 39.850,96%, angka yang tidak bermakna.</p>
<p>Aturan praktisnya: simpan angka additive (<code>discount</code>, <code>gross_amount</code>) di tabel fakta, lalu hitung rasio sebagai measure. Kolom terhitung cocok untuk label per baris, misalnya gabungan nama kota dan provinsi untuk dipakai sebagai slicer.</p>`,
      examples: [{ setup: STAR, sql: "select p.parent_category_name,\n       round(100 * sum(f.discount) / nullif(sum(f.gross_amount), 0), 2) as persen_diskon_measure,\n       round(avg(100 * f.discount / f.gross_amount), 2) as rata_persen_baris,\n       round(sum(100 * f.discount / f.gross_amount), 2) as jumlah_persen_baris\nfrom dw.fact_order_line as f\njoin dw.dim_product as p on p.product_sk = f.product_sk\ngroup by p.parent_category_name\norder by p.parent_category_name;", note: "Hanya kolom persen_diskon_measure yang benar. Contohnya Kebersihan: 1,33% di persen_diskon_measure, 1,52% di rata_persen_baris (rata-rata persen per baris)." }],
    },
    {
      title: "Dimensi tanggal sebagai tabel tanggal",
      html: `<p>Power BI bisa membuat tabel tanggal tersembunyi sendiri untuk setiap kolom tanggal. Kalau kamu punya dimensi tanggal sendiri, tandai dengan <b>Mark as date table</b>. Dokumentasi mewajibkan penandaan ini kalau kamu memakai fungsi <i>time intelligence</i> klasik (fungsi DAX untuk perbandingan periode, seperti tahun lalu atau sejak awal tahun), atau kalau relasi tabel tanggalnya memakai kolom yang bukan bertipe tanggal. Contohnya surrogate key bilangan bulat seperti 20241231, persis seperti <code>date_key</code> di <code>dw.dim_date</code>. Kalau kamu memakai time intelligence berbasis kalender (<i>calendar-based</i>), cara yang dianjurkan dokumentasi, tabel tanggal tidak perlu ditandai.</p>
<p>Saat ditandai, Power BI memeriksa kolom tanggalnya: nilainya unik, tidak ada yang kosong, dan bersambung dari awal sampai akhir tanpa tanggal yang hilang. Ketiga syarat ini bisa diperiksa dengan SQL sebelum data dimuat. Contoh pertama menghitung keunikan dan nilai kosong. Contoh kedua memakai LEAD untuk mencari loncatan tanggal.</p>
<p>Hasilnya: 732 tanggal, semuanya unik, tidak ada yang kosong. Tetapi ada satu loncatan, dari 2025-12-31 ke 9999-12-31, yaitu baris -1 "Belum terjadi". Baris ini membuat syarat ketiga gagal. Salah satu pilihan desain adalah tidak memuat baris -1 ke model. Baris fakta yang <code>date_key</code>-nya -1 lalu tidak punya pasangan, dan masuk ke baris kosong yang ditambahkan Power BI. Di <code>dw.fact_order_line</code> tidak ada baris seperti itu, karena setiap pesanan sudah punya tanggal.</p>`,
      examples: [
        { setup: STAR, sql: "select count(*) as baris,\n       count(distinct full_date) as tanggal_unik,\n       count(*) - count(full_date) as tanggal_kosong,\n       min(full_date) as awal, max(full_date) as akhir\nfrom dw.dim_date;", note: "Tanggal terakhir 9999-12-31 milik baris -1, bukan tanggal kalender sungguhan." },
        { setup: STAR, sql: "with urut as (\n  select date_key, full_date,\n         lead(full_date) over (order by full_date) as tanggal_berikutnya\n  from dw.dim_date\n)\nselect date_key, full_date, tanggal_berikutnya,\n       tanggal_berikutnya - full_date as selisih_hari\nfrom urut\nwhere tanggal_berikutnya - full_date > 1;", note: "Satu loncatan saja. Tanpa baris -1, tanggal 2024-01-01 sampai 2025-12-31 bersambung." },
      ],
    },
    {
      title: "Kenapa star schema dianjurkan untuk Power BI",
      html: `<p>Dokumentasi Power BI menganjurkan model yang terdiri dari tabel dimensi dan tabel fakta, tanpa mencampur keduanya dalam satu tabel. Dimensi dipakai untuk menyaring dan mengelompokkan; fakta untuk diringkas. Tabel fakta juga harus dimuat dengan grain yang konsisten.</p>
<p>Untuk dimensi berbentuk snowflake (produk, lalu kategori, lalu kategori induk), dokumentasi menyebut menggabungkannya menjadi satu tabel model sering lebih efisien: kinerjanya lebih baik, modelnya lebih sederhana, dan hirarki lintas tingkat (misalnya kategori induk, lalu kategori, lalu produk) bisa dibuat. Dokumentasi juga menyebut kolom sebuah hirarki harus berada di tabel yang sama. Itu sebabnya <code>dw.dim_product</code> sudah menyimpan <code>category_name</code> dan <code>parent_category_name</code> langsung.</p>`,
    },
    {
      title: "One big table lawan star schema",
      html: `<p><b>One big table</b> (OBT, satu tabel lebar) menyatukan tabel fakta dengan semua atribut dimensinya. Setiap baris pesanan membawa salinan nama pelanggan, pulau, merek, dan kategori. Laporan tidak butuh JOIN sama sekali. Contoh pertama membuat <code>mart.obt_order_line</code> dengan CREATE TABLE … AS SELECT, lalu membandingkan ukurannya dengan <code>pg_total_relation_size</code>, fungsi yang menghitung ruang disk sebuah tabel termasuk index-nya, dalam byte. Hasilnya dibagi 1.024 menjadi kB (kilobyte).</p>
<p>Kelebihan OBT: query sederhana karena tidak butuh JOIN. Kekurangannya terbukti dari data:</p>
<ul><li><b>Atribut berulang.</b> OBT berukuran 4.616 kB, sedangkan fakta dan tiga dimensinya bersama-sama 3.544 kB (fakta sudah termasuk index primary key-nya). Padahal OBT hanya membawa 10 kolom atribut dimensi, sedangkan ketiga dimensi punya 29 kolom. Merek Garuda Home tersimpan di 957 baris OBT, tetapi hanya di 11 baris <code>dw.dim_product</code>.</li>
<li><b>Pembaruan atribut mahal dan berisiko.</b> Kalau merek itu berganti nama, OBT harus mengubah 957 baris; star schema cukup 11. Ini anomali update dari bab Dari aplikasi ke gudang data: kalau satu baris terlewat, laporan menampilkan dua nama untuk merek yang sama.</li>
<li><b>Sulit menambah proses bisnis lain.</b> Pembayaran punya grain sendiri. Menempelkannya ke OBT baris pesanan membuat angka berlipat; star schema cukup menambah <code>fact_payment</code> yang memakai dimensi yang sama.</li></ul>
<p>Untuk Power BI, dokumentasi menganjurkan star schema. OBT tetap berguna sebagai tabel hasil untuk satu kebutuhan, dan bisa dibangun ulang dari star schema kapan saja.</p>`,
      examples: [
        { setup: STAR, sql: `${OBT_SQL}\n\nselect 'one big table' as model, count(*) as baris,\n       round(pg_total_relation_size('mart.obt_order_line') / 1024.0) as kb\nfrom mart.obt_order_line\nunion all\nselect 'star schema (fakta + 3 dimensi)', (select count(*) from dw.fact_order_line),\n       round((pg_total_relation_size('dw.fact_order_line') + pg_total_relation_size('dw.dim_date')\n            + pg_total_relation_size('dw.dim_customer') + pg_total_relation_size('dw.dim_product')) / 1024.0);`, note: "Jumlah barisnya sama (28.495), tetapi OBT sekitar 30% lebih besar karena setiap baris membawa salinan teks dimensi." },
        { setup: WITH_OBT, sql: "update mart.obt_order_line set brand = 'Garuda Living' where brand = 'Garuda Home';\nupdate dw.dim_product set brand = 'Garuda Living' where brand = 'Garuda Home';\n\nselect 'mart.obt_order_line' as tabel, count(*) as baris_berubah\nfrom mart.obt_order_line where brand = 'Garuda Living'\nunion all\nselect 'dw.dim_product', count(*)\nfrom dw.dim_product where brand = 'Garuda Living';", note: "Nama baru Garuda Living hanya rekaan untuk contoh. Perubahan yang sama menyentuh 957 baris OBT dan 11 baris dimensi." },
      ],
    },
    {
      title: "Gambaran Data Vault",
      html: `<p><b>Data Vault</b> adalah cara lain memodelkan lapisan inti gudang data. Modelnya memakai tiga jenis tabel:</p>
<ul><li><b>Hub</b>: daftar unik business key satu konsep bisnis, misalnya semua <code>customer_id</code>.</li>
<li><b>Link</b>: hubungan antar-business key, misalnya pesanan dengan pelanggan dan produk.</li>
<li><b>Satellite</b>: atribut keterangan beserta riwayat perubahannya, misalnya nama dan kota pelanggan. Setiap satellite berisi keterangan untuk induknya, yaitu sebuah hub atau sebuah link.</li></ul>
<pre>hub_customer ──── link_order_line ──── hub_product
      │                                     │
sat_customer                           sat_product
(nama, kota, segmen, beserta riwayat)  (nama, merek, harga, beserta riwayat)</pre>
<p>Untuk laporan, dibangun lagi lapisan lain dari tabel-tabel Data Vault. Dokumentasi AutomateDV, alat untuk membangun Data Vault, menyebut lapisan itu <i>information mart</i>. Bab ini hanya memberi gambaran; Data Vault tidak dipakai di latihan.</p>`,
    },
    {
      title: "Lakehouse: Parquet, Delta Lake, dan medallion di Fabric",
      html: `<p>Selain database seperti PostgreSQL, data analisis sering disimpan sebagai berkas di <b>data lake</b>, yaitu penyimpanan berkas dalam jumlah besar dengan format apa pun. <b>Lakehouse</b> menggabungkan data lake dengan kemampuan query gudang data. Di Microsoft Fabric, lakehouse menyimpan data terstruktur dan tidak terstruktur di satu tempat, dan datanya bisa dianalisis dengan SQL maupun Apache Spark (mesin pengolah data terdistribusi).</p>
<p><b>Parquet</b> adalah format berkas terbuka yang kolumnar: nilai disimpan per kolom, bukan per baris, dengan kompresi dan encoding (cara menyandikan nilai supaya lebih ringkas). Query laporan biasanya hanya membaca sedikit kolom, sehingga format kolumnar cukup membaca kolom itu saja. Contoh di bawah menunjukkan sifat data yang cocok untuk itu: kolom <code>parent_category_name</code> di OBT berisi 28.495 nilai, tetapi hanya 7 nilai berbeda.</p>
<p><b>Delta Lake</b> adalah format tabel di atas berkas Parquet, ditambah log transaksi di folder <code>_delta_log</code>. Setiap perubahan yang berhasil menjadi satu versi baru di log. Log ini memberi dua hal:</p>
<ul><li>Transaksi <b>ACID</b> (atomicity, consistency, isolation, durability): perubahan terjadi utuh atau tidak sama sekali, dan pembaca tidak melihat data setengah jadi. Sama seperti transaksi di PostgreSQL.</li>
<li><b>Time travel</b>: membaca tabel seperti pada versi atau waktu tertentu, misalnya <code>select * from t version as of 5</code> di Spark SQL. Time travel hanya membaca; mengembalikan tabel ke versi lama memakai perintah lain (RESTORE).</li></ul>
<p>Di Fabric, semua data disimpan di <b>OneLake</b>, satu data lake untuk seluruh organisasi. Mesin-mesin Fabric (T-SQL, Spark, Analysis Services) menyimpan tabel dalam format Delta Parquet, sehingga satu salinan data bisa dibaca semuanya. Medallion (dari bab Dari aplikasi ke gudang data) adalah pola yang dianjurkan di Fabric: bronze, silver, dan gold sebaiknya dipisah, misalnya satu lakehouse atau warehouse per lapisan, dan lapisan silver dan gold memakai tabel Delta. Fabric Warehouse (gudang data di Fabric) dikerjakan dengan T-SQL, dan Power BI bisa membaca tabel Delta di OneLake langsung dengan mode Direct Lake, tanpa menyalin data.</p>`,
      examples: [{ setup: WITH_OBT, sql: "select count(parent_category_name) as nilai,\n       count(distinct parent_category_name) as nilai_berbeda,\n       sum(pg_column_size(parent_category_name)) as byte_kolom,\n       sum(pg_column_size(product_id)) as byte_product_id\nfrom mart.obt_order_line;", note: "pg_column_size menghitung byte satu nilai. Teks kategori yang sama disimpan 28.495 kali. Dokumentasi columnstore SQL Server menyebut nilai dalam satu kolom biasanya mirip, sehingga mudah dikompresi." }],
    },
    {
      title: "Pratinjau dbt",
      html: `<p><b>dbt</b> adalah alat untuk membangun lapisan transformasi gudang data dari berkas SQL. dbt dibahas penuh di Bagian 5; di sini cukup empat gagasan utamanya:</p>
<ul><li><b>Model</b>: satu berkas <code>.sql</code> berisi satu SELECT. Nama model sama dengan nama berkasnya. Saat <code>dbt run</code>, dbt membungkus SELECT itu dengan <code>create view as</code> atau <code>create table as</code>. Bawaannya view.</li>
<li><b>ref()</b>: menggantikan nama tabel. <code>{{ ref('dim_product') }}</code> diganti nama tabel sebenarnya sesuai lingkungan kerja (pengembangan atau produksi), dan dbt memakainya untuk menentukan urutan pembangunan model.</li>
<li><b>Uji data</b>: SELECT yang mencari baris yang melanggar aturan; uji lulus kalau hasilnya nol baris. Ada empat uji bawaan: <code>unique</code>, <code>not_null</code>, <code>accepted_values</code>, dan <code>relationships</code>.</li>
<li><b>Dokumentasi</b>: keterangan tabel dan kolom ditulis di berkas YAML (format teks untuk pengaturan), lalu <code>dbt docs generate</code> menyusun bahan dokumentasinya dan <code>dbt docs serve</code> menampilkannya sebagai situs, lengkap dengan diagram alur antarmodel.</li></ul>
<pre>-- models/fact_order_line.sql
select oi.order_id, oi.line_no, p.product_sk, oi.qty
from {{ ref('stg_order_items') }} as oi
join {{ ref('dim_product') }} as p on p.product_id = oi.product_id

# models/schema.yml
models:
  - name: fact_order_line
    description: Satu baris per produk di dalam satu pesanan.
    columns:
      - name: product_sk
        data_tests:
          - not_null
          - relationships:
              arguments:
                to: ref('dim_product')
                field: product_sk</pre>
<p>Contoh di bawah adalah padanan uji <code>unique</code> untuk grain tabel fakta: mencari kombinasi <code>order_id</code> dan <code>line_no</code> yang muncul lebih dari sekali. Hasilnya kosong, jadi ujinya lulus.</p>`,
      examples: [{ setup: STAR, expectEmpty: true, sql: "select order_id, line_no, count(*) as jumlah\nfrom dw.fact_order_line\ngroup by order_id, line_no\nhaving count(*) > 1;", note: "Nol baris berarti grain unik. dbt menjalankan query seperti ini untuk setiap uji, lalu melaporkan lulus atau gagal." }],
    },
  ],
  tsql: [
    { pg: "select … from dw.fact_order_line f join dw.dim_customer c … where c.island = 'Jawa' group by …", tsql: "sama", note: "JOIN, WHERE, dan GROUP BY untuk query star schema ditulis sama di SQL Server. Bagian <code>count(*) filter (where …)</code> diganti <code>sum(case when … then 1 else 0 end)</code>, karena sintaks COUNT di dokumentasi SQL Server tidak memuat FILTER." },
    { pg: "create table mart.obt_order_line as select …", tsql: "select … into mart.obt_order_line from …", note: "SELECT … INTO membuat tabel baru lalu mengisinya. Index dan constraint tabel sumber tidak ikut terbawa. Fabric Warehouse juga mendukung CREATE TABLE AS SELECT (CTAS)." },
    { pg: "pg_total_relation_size('mart.obt_order_line')", tsql: "exec sp_spaceused N'mart.obt_order_line';", note: "sp_spaceused mengembalikan jumlah baris (rows), ruang yang dipesan (reserved), ruang data (data), ruang index (index_size), dan ruang yang belum dipakai (unused). pg_total_relation_size mengembalikan satu angka byte, termasuk index." },
    { pg: "round(100 * sum(discount) / nullif(sum(gross_amount), 0), 2)", tsql: "round(100.0 * sum(discount) / nullif(sum(gross_amount), 0), 2)", note: "NULLIF sama di kedua dialek. Kalau kedua angka bilangan bulat, SQL Server juga membagi bulat, jadi tulis 100.0. Di DAX, DIVIDE menghasilkan BLANK untuk pembagi nol." },
    { pg: "lead(full_date) over (order by full_date)", tsql: "lead(full_date) over (order by full_date)", note: "Sama. Selisih hari ditulis <code>datediff(day, full_date, tanggal_berikutnya)</code>, karena date tidak bisa dikurangi dengan tanda minus di SQL Server." },
    { pg: "(daftar jenis index bawaan di dokumentasi PostgreSQL 18 tidak memuat columnstore)", tsql: "create clustered columnstore index cci_fact_order_line on dw.fact_order_line;", note: "Columnstore index menyimpan data per kolom, gagasan yang sama dengan Parquet: dokumentasi menyebutnya bentuk standar untuk tabel fakta besar, karena query biasanya hanya membaca sedikit kolom dan nilai sekolom mudah dikompresi (sampai 10 kali). Bedanya, columnstore index adalah index pada tabel SQL Server, sedangkan Parquet adalah format berkas." },
  ],
  summary: [
    "Model semantik Power BI paling baik berbentuk star schema: dimensi untuk menyaring dan mengelompokkan, fakta untuk diringkas.",
    "Relasi satu-ke-banyak dari dimensi ke fakta butuh kolom unik di sisi satu. Untuk dimensi SCD tipe 2, kolom itu surrogate key, bukan business key.",
    "Filter satu arah dari dimensi ke fakta sama dengan WHERE di dimensi, JOIN ke fakta, lalu GROUP BY. Filter dua arah dipakai sesedikit mungkin.",
    "Measure dihitung saat dibaca dan mengikuti filter; kolom terhitung disimpan per baris. Rasio selalu dihitung sebagai measure: jumlah dibagi jumlah.",
    "Dimensi tanggal yang ditandai sebagai tabel tanggal harus unik, tidak kosong, dan bersambung. Periksa dengan SQL sebelum dimuat.",
    "One big table praktis tanpa JOIN, tetapi atributnya berulang, lebih besar, dan rawan anomali update.",
    "Data Vault memakai hub, link, dan satellite. Lakehouse menyimpan tabel Delta Lake (Parquet + log transaksi) di data lake; di Fabric semuanya di OneLake. dbt membangun model dari berkas SELECT dengan ref(), uji, dan dokumentasi.",
  ],
  drills,
};
