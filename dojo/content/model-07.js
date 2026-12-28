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
  topik: "Model semantik Power BI, relasi dan arah filter, measure, time intelligence, mode penyimpanan, one big table, lakehouse, Data Vault, dbt",
  lead: "Gudang datamu sudah jadi, lalu laporan Power BI pertama menampilkan angka yang sama untuk setiap pulau. Di bab ini kamu membetulkan modelnya satu per satu, memakai delapan pesanan Sabtu yang bisa dihitung dengan tangan.",
  minutes: 120,
  goals: [
    "Membandingkan periode dengan CALCULATE, SAMEPERIODLASTYEAR, dan TOTALYTD, serta memakai relasi tidak aktif.",
    "Memilih Import, DirectQuery, atau Direct Lake dari kebutuhan kesegaran data.",
    "Menemukan penyebab angka yang aneh di laporan: relasi yang hilang, kolom relasi yang salah, atau arah filter.",
    "Menerjemahkan visual Power BI menjadi query star schema: filter di dimensi, JOIN ke fakta, lalu GROUP BY.",
    "Memilih antara measure DAX dan kolom terhitung, dan menghitung rasio dengan benar.",
    "Memeriksa dengan SQL apakah dimensi tanggal memenuhi syarat tabel tanggal di Power BI.",
    "Membandingkan one big table dengan star schema, dengan bukti dari data.",
    "Menjelaskan secara singkat Data Vault, lakehouse dengan Parquet dan Delta Lake, medallion di Microsoft Fabric, dan dbt.",
  ],
  terms: [
    { term: "model semantik", def: "Kumpulan tabel, relasi, dan rumus hitungan di Power BI yang siap dipakai laporan." },
    { term: "visual", def: "Satu grafik, tabel, atau kartu angka di halaman laporan Power BI. Setiap visual mengirim query ke model semantik." },
    { term: "slicer", def: "Visual berupa daftar pilihan untuk menyaring laporan, misalnya daftar pulau atau tahun." },
    { term: "relasi (di Power BI)", def: "Hubungan antara satu kolom di satu tabel model dan satu kolom di tabel lain. Relasi meneruskan filter dari satu tabel ke tabel lain, mirip JOIN yang selalu siap dipakai. Relasi tidak menjaga integritas data seperti foreign key." },
    { term: "kardinalitas", def: "Sifat relasi menurut keunikan kedua kolomnya: satu-ke-banyak, banyak-ke-satu, satu-ke-satu, atau banyak-ke-banyak. Sisi \"satu\" berarti kolomnya berisi nilai unik." },
    { term: "arah filter", def: "Arah filter diteruskan lewat sebuah relasi. Satu arah (<i>Single</i>): dari sisi satu (dimensi) ke sisi banyak (fakta). Dua arah (<i>Both</i>): juga dari fakta kembali ke dimensi." },
    { term: "DAX", def: "Data Analysis Expressions, bahasa rumus di Power BI. Bahasa yang sama dipakai fitur Power Pivot di Excel." },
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
    { term: "CALCULATE", def: "Fungsi DAX yang menghitung sebuah rumus dengan filter yang diubah." },
    { term: "relasi tidak aktif", def: "Relasi kedua antara dua tabel di Power BI yang baru dipakai kalau sebuah measure memintanya dengan <code>USERELATIONSHIP</code>." },
    { term: "mode penyimpanan", def: "Pengaturan model semantik tentang di mana data berada: disalin (Import), tetap di sumber (DirectQuery), atau dibaca dari tabel Delta (Direct Lake)." },
    { term: "Power BI", def: "Alat Microsoft untuk membuat laporan dan analisis dari data yang sudah dimodelkan." },
    { term: "DirectQuery", def: "Cara Power BI membaca data tanpa menyalinnya: tabel tetap di sumber, dan setiap visual mengirim query ke sana." },
  ],
  introduces: [],
  sections: [
    {
      title: "Kenapa semua pulau menjual angka yang sama?",
      isi: [
        `<p>Laporan pertama di atas gudang datamu baru dibuka tim pemasaran, dan ini pesan mereka:</p>
<blockquote class="tiket" lang="en"><b>Marketing team, chat</b><p>The island report shows the same number for every island. Please fix it before Monday's review.</p></blockquote>
<p><i>Same number for every island</i> berarti setiap pulau menampilkan angka yang persis sama. <i>Fix it</i> berarti angkanya harus dibetulkan sampai tiap pulau mendapat bagiannya sendiri.</p>
<p>Laporannya dibuat di Power BI, alat untuk laporan dan analisis. Tabel gudang data dimuat ke <b>model semantik</b>: kumpulan tabel, hubungan antartabel, dan rumus hitungan yang siap dipakai laporan. Setiap grafik, tabel, atau kartu angka di halaman laporan disebut <b>visual</b>. Visual mengirim query ke model itu, lalu menggambar hasilnya.</p>
<p>Isi modelnya star schema yang sudah kamu kenal: <code>dw.fact_order_line</code> dikelilingi <code>dw.dim_date</code>, <code>dw.dim_customer</code>, dan <code>dw.dim_product</code>. Satu tambahan di bab ini: <code>dw.dim_customer</code> diberi kolom <code>province</code> dan <code>island</code>, mengikuti kota di setiap versi pelanggan. Model yang dibuat di Power BI Desktop pada dasarnya model tabular Analysis Services, mesin analisis milik Microsoft. Power BI tidak dijalankan di halaman ini, jadi perilakunya ditiru dengan SQL. Angka "penjualan" adalah jumlah <code>net_amount</code> (nilai barang sesudah potongan). Untuk delapan pesanan Sabtu, totalnya 3.061.200.</p>`,
        { judul: "Visual yang sama, sebelum dan sesudah dibetulkan", banding: [
          { nama: "Tabel tidak terhubung", setup: STAR, sql: "select pulau.island, total.penjualan\nfrom (select distinct c.island\n      from dw.fact_order_line as f\n      join dw.dim_customer as c on c.customer_sk = f.customer_sk\n      where f.order_id between 104487 and 104494) as pulau\ncross join (select sum(net_amount) as penjualan\n            from dw.fact_order_line\n            where order_id between 104487 and 104494) as total\norder by pulau.island;",
            t: "<p>Label pulau tidak menyaring tabel fakta, jadi setiap baris menghitung seluruh penjualan: 3.061.200, tiga kali. Dokumentasi Power BI menyebut gejala yang sama: angka yang tidak terhubung dengan kolom pengelompoknya tampil sama, atau kosong, di setiap baris.</p>" },
          { nama: "Tabel terhubung", setup: STAR, sql: "select c.island, sum(f.net_amount) as penjualan\nfrom dw.fact_order_line as f\njoin dw.dim_customer as c on c.customer_sk = f.customer_sk\nwhere f.order_id between 104487 and 104494\ngroup by c.island\norder by c.island;",
            t: "<p>Sekarang tiap pulau mendapat bagiannya: Bali 1.234.500, Jawa 932.700, Sumatera 894.000. Jumlah ketiganya 3.061.200.</p>" },
        ] },
        `<p>Yang hilang adalah satu garis di model. Garis yang menyambungkan satu kolom di satu tabel ke satu kolom di tabel lain disebut <b>relasi (di Power BI)</b>. Contohnya relasi antara <code>dim_product.product_sk</code> dan <code>fact_order_line.product_sk</code>. Tugasnya meneruskan filter: baris "Jawa" menyaring <code>dim_customer</code>, filter itu mengalir ke tabel fakta, baru angkanya dijumlah. Di SQL, itu JOIN lalu GROUP BY seperti versi kedua. Sesudah disambung, modelnya berbentuk begini:</p>
<pre>dim_date (1) ───────► (*) fact_order_line (*) ◄─────── (1) dim_product
                                (*)
                                 ▲
                                 │
                          (1) dim_customer</pre>
<p><code>(1)</code> menandai sisi satu, <code>(*)</code> menandai sisi banyak, dan panah menunjukkan arah filter mengalir. Tabel fakta tidak menyimpan status pesanan, jadi pesanan batal 104492 ikut terhitung.</p>`,
      ],
      cek: {
        q: "Visual \"penjualan per kategori induk\" menampilkan angka yang sama di ketujuh barisnya. Apa yang pertama kamu periksa di model?",
        opsi: [
          { t: "Relasi dari dim_product ke tabel fakta", benar: true, kenapa: "Kategori ada di dim_product. Tanpa relasi itu, label kategori tidak menyaring satu baris fakta pun." },
          { t: "Jumlah angka desimal di visual", kenapa: "Format angka mengubah tampilan, tidak membuat tujuh kategori bernilai sama." },
          { t: "Apakah datanya sudah dimuat ulang", kenapa: "Data lama memberi angka lama, tetapi tiap kategori tetap punya angkanya sendiri." },
        ],
      },
      latihan: ["model-07-05"],
    },
    {
      title: "Relasinya disambung lewat kolom yang mana?",
      isi: [
        `<p>Rekanmu mengusulkan menyambung lewat <code>customer_id</code>, karena nomornya lebih mudah dikenali. Coba lihat dulu pemilik pesanan 104487, Eko Harahap, di dimensi pelanggan:</p>`,
        { setup: STAR, sql: "select customer_sk, customer_id, city_name, island, segment, valid_from, valid_to\nfrom dw.dim_customer\nwhere customer_id = 1305\norder by valid_from;",
          note: "Tiga versi untuk satu orang (SCD tipe 2). Pesanan 104487 dibuat 21 September 2024, jadi versi yang berlaku adalah yang pertama: Tangerang, Jawa." },
        `<p>Nomor 1305 muncul tiga kali, sedangkan <code>customer_sk</code> berbeda di setiap versi. Kalau tabel fakta disambungkan lewat <code>customer_id</code>, satu baris pesanan cocok dengan tiga versi sekaligus. Di SQL akibatnya langsung kelihatan:</p>`,
        { setup: STAR, sql: "select count(*) as baris,\n       sum(f.net_amount) as penjualan\nfrom dw.fact_order_line as f\njoin app.orders as o on o.order_id = f.order_id\njoin dw.dim_customer as c on c.customer_id = o.customer_id\nwhere f.order_id between 104487 and 104494;",
          note: "26 baris dan 5.771.800, padahal isinya 14 baris bernilai 3.061.200. (Tabel fakta tidak menyimpan customer_id, jadi nomornya diambil lewat app.orders.)" },
        `<p>Sifat relasi menurut unik atau tidaknya kedua kolom disebut <b>kardinalitas</b>. Pilihannya satu-ke-banyak (1:*), banyak-ke-satu (*:1), satu-ke-satu (1:1), dan banyak-ke-banyak (*:*). Star schema memakai satu-ke-banyak: sisi satu selalu dimensi, sisi banyak selalu fakta. Kolom <code>customer_sk</code> punya 1.947 nilai berbeda untuk 1.947 baris, jadi ia layak di sisi satu. <code>customer_id</code> hanya 1.501, jadi relasinya akan menjadi banyak-ke-banyak.</p>
<p>Ada dua hal lagi yang diperiksa sebelum memuat data. Pertama, kalau proses <i>refresh</i> (memuat ulang data dari sumber) menemukan nilai dobel di kolom sisi satu, seluruh refresh gagal. Kedua, relasi tidak menjaga kebenaran data seperti foreign key. Kalau ada baris fakta tanpa pasangan di dimensi, Power BI menambahkan baris kosong (<i>blank</i>) di dimensi untuk menampungnya. Periksa dari awal:</p>`,
        { setup: STAR, sql: "select count(*) filter (where c.customer_sk is null) as tanpa_pelanggan,\n       count(*) filter (where p.product_sk is null) as tanpa_produk,\n       count(*) filter (where d.date_key is null) as tanpa_tanggal\nfrom dw.fact_order_line as f\nleft join dw.dim_customer as c on c.customer_sk = f.customer_sk\nleft join dw.dim_product as p on p.product_sk = f.product_sk\nleft join dw.dim_date as d on d.date_key = f.order_date_key;",
          note: "Semua nol di seluruh tabel fakta, jadi tidak akan ada baris kosong. Baris yang dimensinya tidak dikenal memang diarahkan ke unknown member -1 saat fakta dimuat." },
      ],
      cek: {
        q: "Refresh tadi malam gagal setelah seseorang memuat ulang <code>dim_product</code>. Relasinya lewat <code>product_sk</code>. Dugaan yang paling layak diperiksa?",
        opsi: [
          { t: "Ada product_sk yang muncul dua kali di dim_product", benar: true, kenapa: "Kolom sisi satu harus unik. Nilai dobel di sana membuat seluruh refresh gagal." },
          { t: "Ada produk di dimensi yang belum pernah terjual", kenapa: "Baris dimensi tanpa pasangan di fakta wajar dan tidak menggagalkan refresh." },
          { t: "Ada product_sk yang berulang di tabel fakta", kenapa: "Tabel fakta ada di sisi banyak, jadi nilai berulang di sana memang seharusnya." },
        ],
      },
      latihan: ["model-07-01"],
    },
    {
      title: "Slicer pulau sudah Jawa. Kenapa daftar produknya tidak ikut berkurang?",
      isi: [
        `<p>Tim pemasaran menambahkan <b>slicer</b>, yaitu visual berupa daftar pilihan untuk menyaring laporan. Mereka memilih pulau Jawa. Tabel penjualan per kategori induk langsung mengikuti:</p>`,
        { setup: STAR, sql: "select p.parent_category_name, sum(f.net_amount) as penjualan\nfrom dw.fact_order_line as f\njoin dw.dim_customer as c on c.customer_sk = f.customer_sk\njoin dw.dim_product as p on p.product_sk = f.product_sk\nwhere c.island = 'Jawa'\n  and f.order_id between 104487 and 104494\ngroup by p.parent_category_name\norder by penjualan desc;",
          note: "Filter pulau dan filter delapan pesanan berlaku bersamaan: beberapa filter selalu digabung dengan AND. Lima kategori induk, jumlahnya 932.700, sama dengan baris Jawa sebelumnya. Audio tidak muncul karena pembeli Jawa di delapan pesanan ini tidak membelinya." },
        `<p>Tetapi slicer kedua, daftar nama produk, masih menawarkan semua 150 produk. Penyebabnya <b>arah filter</b>, yaitu ke mana filter boleh mengalir lewat relasi. Pada relasi satu-ke-banyak, filter selalu mengalir dari sisi satu (dimensi) ke sisi banyak (fakta). Pengaturan ini bernama <i>Single</i>. Pilihan <i>Both</i> membuat filter juga mengalir balik dari fakta ke dimensi.</p>`,
        { judul: "Perjalanan filter \"Jawa\"", langkah: [
          { t: "<p>Slicer menyaring <code>dim_customer</code>: hanya versi pelanggan yang tinggal di Jawa.</p>" },
          { t: "<p>Lewat relasi <code>customer_sk</code>, filter turun ke tabel fakta. Dari delapan pesanan, tinggal lima pesanan milik pembeli Jawa.</p>" },
          { t: "<p><i>Single</i> berhenti di sini. <code>dim_product</code> tidak tersaring, jadi slicer produk tetap penuh.</p>" },
          { t: "<p><i>Both</i> meneruskannya ke atas, dari fakta ke <code>dim_product</code>. Bayangkan tabel fakta hanya berisi delapan pesanan itu: ada 12 produk yang terjual, dan dengan filter Jawa slicer hanya menyisakan 8.</p>" },
        ] },
        `<p>Di SQL, filter balik itu adalah EXISTS ke tabel fakta. Di seluruh data, contohnya Papua:</p>`,
        { setup: STAR, sql: "select count(*) filter (where exists (\n         select 1\n         from dw.fact_order_line as f\n         join dw.dim_customer as c on c.customer_sk = f.customer_sk\n         where f.product_sk = p.product_sk and c.island = 'Papua')) as produk_dengan_data,\n       count(*) as semua_produk\nfrom dw.dim_product as p\nwhere p.product_sk <> -1;",
          note: "103 dari 150 produk pernah dibeli pelanggan Papua." },
        `<p>Terdengar enak, tetapi dokumentasi menganjurkan relasi dua arah dipakai seperlunya saja: query bisa melambat, bisa muncul dua jalur filter yang membingungkan antartabel, dan sebagian pengguna heran pilihan slicer muncul lalu hilang. Untuk slicer yang hanya menampilkan pilihan yang punya data, sarannya adalah memberi slicer itu filter "nilai penjualan tidak kosong", sementara relasinya tetap satu arah.</p>`,
      ],
      cek: {
        q: "Manajer ingin slicer merek hanya berisi merek yang terjual di pulau yang dipilih. Cara mana yang paling aman?",
        opsi: [
          { t: "Filter di slicer itu: penjualan tidak kosong", benar: true, kenapa: "Hanya slicer itu yang berubah. Jalur filter di seluruh model tetap seperti semula." },
          { t: "Ubah semua relasi di model menjadi Both", kenapa: "Semua visual ikut terkena, query bisa melambat, dan jalur filter bisa menjadi ganda." },
          { t: "Gabungkan dim_customer ke dim_product", kenapa: "Pelanggan dan produk berbeda arti satu barisnya. Menggabungkannya merusak bentuk bintang." },
        ],
      },
      latihan: ["model-07-06", "model-07-09"],
    },
    {
      title: "Potongan 5,00% atau 0,89%?",
      isi: [
        `<p>Keuangan minta kartu "persen potongan". Seseorang menambahkan kolom persen di setiap baris fakta, lalu menariknya ke kartu. Angkanya 5,00. Padahal dari 14 baris delapan pesanan, hanya satu yang dipotong: 27.400 pada pesanan 104493, dari total nilai kotor 3.088.600.</p>
<p>Angka di visual dihitung dengan <b>DAX</b> (<i>Data Analysis Expressions</i>), bahasa rumus Power BI. Ada dua tempat menaruh rumus:</p>
<pre>-- measure: dihitung saat visual memintanya
Persen Diskon = DIVIDE(SUM(fact_order_line[discount]), SUM(fact_order_line[gross_amount]))

-- kolom terhitung: dihitung per baris, lalu disimpan di tabel
Persen Diskon Baris = DIVIDE(fact_order_line[discount], fact_order_line[gross_amount])</pre>`,
        { judul: "Tiga cara menghitung persen potongan, delapan pesanan yang sama", banding: [
          { nama: "Measure", setup: STAR, sql: "select round(100 * sum(discount) / nullif(sum(gross_amount), 0), 2) as persen\nfrom dw.fact_order_line\nwhere order_id between 104487 and 104494;",
            t: "<p>27.400 dibagi 3.088.600, hasilnya 0,89. Jumlahkan dulu, bagi belakangan. Ini yang benar.</p>" },
          { nama: "Kolom lalu dijumlah", setup: STAR, sql: "select round(sum(100 * discount / gross_amount), 2) as persen\nfrom dw.fact_order_line\nwhere order_id between 104487 and 104494;",
            t: "<p>Persen satu baris (5,00) ditambah 13 baris bernilai 0. Inilah angka 5,00 di kartu.</p>" },
          { nama: "Kolom lalu dirata-rata", setup: STAR, sql: "select round(avg(100 * discount / gross_amount), 2) as persen\nfrom dw.fact_order_line\nwhere order_id between 104487 and 104494;",
            t: "<p>5,00 dibagi 14 baris, hasilnya 0,36. Baris kecil dan baris besar diberi bobot sama.</p>" },
        ] },
        `<p>Persentase itu non-additive: tidak boleh dijumlah. Di seluruh data, selisihnya jauh lebih besar. Cara yang benar memberi 1,29%, rata-rata per baris 1,40%, dan penjumlahan per baris 39.850,96%.</p>
<p>Rumus pertama di atas disebut <b>measure (DAX)</b>. Ia mengikuti filter yang sedang berlaku (baris visual, slicer, filter laporan), dan hasilnya tidak disimpan. Padanannya di SQL adalah agregasi sesudah WHERE dan GROUP BY. Yang kedua disebut <b>kolom terhitung</b>. Nilainya dihitung saat data di-refresh lalu disimpan, sehingga model makin besar. <code>DIVIDE</code> menghasilkan BLANK (kosong) kalau pembaginya nol; di PostgreSQL perannya dipegang <code>nullif(pembagi, 0)</code>.</p>
<p>Aturan praktisnya: simpan angka yang boleh dijumlah (<code>discount</code>, <code>gross_amount</code>) di tabel fakta, hitung rasio sebagai measure. Kolom terhitung cocok untuk label per baris, misalnya gabungan nama kota dan provinsi untuk slicer.</p>`,
        `<p>Per kategori induk, di seluruh data, ketiga cara itu bersebelahan:</p>`,
        { setup: STAR, sql: "select p.parent_category_name,\n       round(100 * sum(f.discount) / nullif(sum(f.gross_amount), 0), 2) as benar,\n       round(avg(100 * f.discount / f.gross_amount), 2) as rata_rata_baris,\n       round(sum(100 * f.discount / f.gross_amount), 2) as jumlah_baris\nfrom dw.fact_order_line as f\njoin dw.dim_product as p on p.product_sk = f.product_sk\ngroup by p.parent_category_name\norder by p.parent_category_name;", note: "Kolom benar adalah measure. Dua kolom lain adalah kolom terhitung yang diringkas visual, dan keduanya meleset." },
      ],
      cek: {
        q: "Tim penjualan minta slicer berisi teks \"Depok, Jawa Barat\". Teks itu dibuat di mana?",
        opsi: [
          { t: "Kolom terhitung di dim_customer", benar: true, kenapa: "Slicer butuh nilai per baris yang sudah ada sebelum difilter, dan kolom terhitung menyimpannya." },
          { t: "Measure yang menyambung kota dan provinsi", kenapa: "Measure dihitung sesudah filter berlaku, sehingga tidak bisa menjadi daftar pilihan slicer." },
          { t: "Kolom teks baru di tabel fakta", kenapa: "Itu mengulang keterangan pelanggan di puluhan ribu baris. Keterangan milik dimensi." },
        ],
      },
      latihan: ["model-07-02", "model-07-08", "model-07-12"],
    },
    {
      title: "Kenapa tabel tanggalmu gagal ditandai?",
      isi: [
        `<p>Berikutnya keuangan ingin membandingkan bulan ini dengan bulan yang sama tahun lalu. Di Power BI, fungsi DAX untuk perbandingan periode disebut <i>time intelligence</i>. Versi klasiknya meminta dimensi tanggalmu ditandai lewat <b>Mark as date table</b>, dan tabel yang sudah ditandai itu disebut <b>tabel tanggal</b>. Penandaan yang sama wajib kalau relasi ke tabel tanggal memakai kolom bukan bertipe tanggal, misalnya <code>date_key</code> bilangan bulat seperti 20240921 atau 20241231. Kalau kamu memakai time intelligence berbasis kalender (<i>calendar-based</i>), cara yang dianjurkan dokumentasi, tabel tidak perlu ditandai. Tanpa tabel tanggalmu sendiri, Power BI bisa membuat tabel tanggal tersembunyi untuk setiap kolom tanggal.</p>
<p>Saat ditandai, Power BI memeriksa kolom tanggalnya: nilainya unik, tidak ada yang kosong, dan bersambung tanpa tanggal yang hilang. Tiga syarat itu bisa diperiksa dengan SQL sebelum data dimuat:</p>`,
        { setup: STAR, sql: "select count(*) as baris,\n       count(distinct full_date) as tanggal_unik,\n       count(*) - count(full_date) as tanggal_kosong,\n       min(full_date) as awal, max(full_date) as akhir\nfrom dw.dim_date;",
          note: "732 baris, 732 tanggal berbeda, tidak ada yang kosong. Tetapi tanggal terakhirnya 9999-12-31." },
        `<p>Itu baris -1 "Belum terjadi". Cari loncatannya dengan LEAD, yang mengambil tanggal di baris berikutnya:</p>`,
        { setup: STAR, sql: "with urut as (\n  select date_key, full_date,\n         lead(full_date) over (order by full_date) as tanggal_berikutnya\n  from dw.dim_date\n)\nselect date_key, full_date, tanggal_berikutnya,\n       tanggal_berikutnya - full_date as selisih_hari\nfrom urut\nwhere tanggal_berikutnya - full_date > 1;",
          note: "Satu loncatan saja, dari 2025-12-31 ke 9999-12-31. Tanpa baris -1, tanggal 2024-01-01 sampai 2025-12-31 bersambung." },
        `<p>Jadi syarat ketiga gagal karena satu baris. Salah satu pilihan desain: baris -1 tidak dimuat ke model. Baris fakta ber-<code>date_key</code> -1 lalu tidak punya pasangan dan masuk ke baris kosong yang ditambahkan Power BI. Di <code>dw.fact_order_line</code> saat ini tidak ada baris seperti itu, karena setiap pesanan sudah punya tanggal.</p>`,
      ],
      cek: {
        q: "Dimensi tanggal buatan rekanmu hanya berisi tanggal yang ada pesanannya. Apa akibatnya saat ditandai sebagai tabel tanggal?",
        opsi: [
          { t: "Ditolak kalau ada satu hari tanpa pesanan", benar: true, kenapa: "Hari yang terlewat membuat tanggalnya tidak bersambung. Kalender harus memuat semua hari." },
          { t: "Diterima, asalkan tiap tanggal unik", kenapa: "Unik baru satu dari tiga syarat. Tanggal juga tidak boleh kosong dan tidak boleh loncat." },
          { t: "Power BI mengisi sendiri hari yang hilang", kenapa: "Pemeriksaan hanya memeriksa isi kolom. Hari yang tidak ada di sumber tidak ditambahkan." },
        ],
      },
      latihan: ["model-07-07"],
    },
    {
      title: "Lebih baik atau lebih buruk dari tahun lalu?",
      isi: [
        `<p>Tabel tanggalmu sudah beres, dan keuangan langsung menagih: penjualan tiap bulan 2025 di samping bulan yang sama tahun 2024. Di DAX, filter yang sedang berlaku bisa diubah dengan <b>CALCULATE</b>: hitung rumus pertama, tetapi dengan filter yang kamu tentukan.</p>
<pre>Penjualan = SUM(fact_order_line[net_amount])

Penjualan Tahun Lalu =
    CALCULATE([Penjualan], SAMEPERIODLASTYEAR(dim_date[full_date]))

Penjualan Sejak Januari =
    TOTALYTD([Penjualan], dim_date[full_date])</pre>
<p><code>SAMEPERIODLASTYEAR</code> menggeser tanggal yang sedang tersaring mundur satu tahun. <code>TOTALYTD</code> menjumlah dari awal tahun sampai tanggal terakhir yang tersaring; <i>YTD</i> singkatan <i>year to date</i>. Power BI tidak jalan di sini, jadi lihat padanannya di SQL untuk tiga bulan pertama:</p>`,
        { setup: STAR, sql: "with bulanan as (\n  select d.year, d.month, sum(f.net_amount) as penjualan\n  from dw.fact_order_line as f\n  join dw.dim_date as d on d.date_key = f.order_date_key\n  group by d.year, d.month\n)\nselect k.month, k.penjualan as tahun_2025, l.penjualan as tahun_2024,\n       sum(k.penjualan) over (order by k.month) as sejak_januari_2025\nfrom bulanan as k\njoin bulanan as l on l.month = k.month and l.year = k.year - 1\nwhere k.year = 2025 and k.month <= 3\norder by k.month;", note: "Kolom sejak_januari_2025 terus bertambah, sedangkan dua kolom lain berdiri sendiri per bulan." },
        `<p>Filter yang kamu tulis di CALCULATE <b>menimpa</b> filter yang sudah ada di kolom yang sama. Contohnya <code>CALCULATE([Penjualan], dim_customer[island] = "Jawa")</code> tetap menunjukkan Jawa walaupun barisnya Bali, sehingga setiap baris berisi angka Jawa.</p>
<aside class="jebak"><p>Fungsi ini bergeser di tabel tanggal, bukan di tabel fakta. Kalau yang diberikan kolom tanggal dari tabel fakta, atau tabel tanggalnya bolong, angka tahun lalu bisa salah atau kosong.</p></aside>`,
      ],
      cek: {
        q: "Kartu <code>Penjualan Tahun Lalu</code> kosong untuk semua bulan 2024. Data pertama ada di 1 Januari 2024. Penjelasan yang paling masuk akal?",
        opsi: [
          { t: "Tidak ada data 2023 untuk digeser ke sana", benar: true, kenapa: "Kosong di sini benar, bukan kerusakan. Jangan diisi angka nol tanpa memberi tahu pembaca." },
          { t: "CALCULATE hanya bekerja untuk tahun yang sedang berjalan", kenapa: "CALCULATE tidak mengenal tahun berjalan. Ia mengubah filter apa saja." },
          { t: "Measure dasarnya harus diubah menjadi kolom terhitung", kenapa: "Kolom terhitung tidak mengikuti filter bulan, jadi masalahnya justru bertambah." },
        ],
      },
      latihan: ["model-07-15"],
    },
    {
      title: "Tanggal pesan atau tanggal bayar?",
      isi: [
        `<p>Keuangan menghitung menurut tanggal uang diterima, pemasaran menurut tanggal pesan. Keduanya memakai dimensi tanggal yang sama. Satu dimensi yang dipakai dengan dua peran disebut <b>role-playing dimension</b>. Bedanya terlihat di dua bulan terakhir:</p>`,
        { sql: "with menurut_pesan as (\n  select date_trunc('month', o.order_ts)::date as bulan, sum(p.amount) as uang\n  from app.payments as p\n  join app.orders as o on o.order_id = p.order_id\n  where p.status = 'success'\n  group by 1\n),\nmenurut_bayar as (\n  select date_trunc('month', paid_ts)::date as bulan, sum(amount) as uang\n  from app.payments\n  where status = 'success'\n  group by 1\n)\nselect bulan, a.uang as menurut_tanggal_pesan, b.uang as menurut_tanggal_bayar\nfrom menurut_pesan as a\njoin menurut_bayar as b using (bulan)\nwhere bulan >= date '2025-09-01'\norder by bulan;", note: "Uang yang sama, bulan yang berbeda. September 2025: 250.545.200 lawan 248.560.400." },
        `<p>Di Power BI, dua tabel boleh punya dua relasi, tetapi hanya satu yang <b>aktif</b> (dipakai otomatis). Yang lain <b>tidak aktif</b> dan baru dipakai kalau sebuah measure memintanya dengan <code>USERELATIONSHIP</code>:</p>
<pre>Uang menurut Tanggal Bayar =
    CALCULATE(
        SUM(fact_payment[amount]),
        USERELATIONSHIP(fact_payment[paid_date_key], dim_date[date_key]))</pre>
<p>Tabel <code>fact_payment</code> di contoh DAX ini perumpamaan: star schema bab ini tidak memuatnya.</p>
<div class="tw"><table class="t"><tr><th>Cara</th><th>Cocok kalau</th></tr>
<tr><td>Satu dimensi tanggal, relasi tidak aktif + <code>USERELATIONSHIP</code></td><td>Hanya beberapa measure yang butuh peran kedua</td></tr>
<tr><td>Dua salinan dimensi tanggal (Tanggal Pesan, Tanggal Bayar), keduanya aktif</td><td>Pengguna perlu menyaring menurut kedua peran sekaligus. Ini yang dianjurkan dokumentasi kalau bisa</td></tr></table></div>`,
      ],
      cek: {
        q: "Laporan harus punya dua slicer sekaligus: bulan pesan dan bulan bayar. Rancangan mana yang tepat?",
        opsi: [
          { t: "Dua tabel dimensi tanggal, masing-masing relasinya aktif", benar: true, kenapa: "Dua slicer butuh dua tabel yang menyaring sendiri-sendiri." },
          { t: "Satu dimensi tanggal dengan relasi kedua yang tidak aktif", kenapa: "Satu tabel hanya bisa menyimpan satu pilihan, jadi dua slicer itu menyaring hal yang sama." },
          { t: "Kedua relasi ke satu dimensi tanggal dibuat aktif", kenapa: "Power BI tidak membolehkan dua jalur aktif antara dua tabel yang sama." },
        ],
      },
      latihan: ["model-07-16"],
    },
    {
      title: "Laporannya basi sejak pagi",
      isi: [
        `<p>Gudang data sudah berisi pesanan jam 9, tetapi laporan masih menampilkan angka semalam. Itu bergantung pada <b>mode penyimpanan</b> model semantik, yaitu di mana datanya berada saat visual bertanya.</p>
<div class="tw"><table class="t"><tr><th>Mode</th><th>Data berada di</th><th>Kesegaran</th><th>Yang perlu diingat</th></tr>
<tr><td><b>Import</b></td><td>Salinan di memori Power BI</td><td>Sebaru refresh terakhir</td><td>Cepat. Refresh terjadwal paling banyak 8 kali sehari di kapasitas bersama, 48 kali di kapasitas Premium</td></tr>
<tr><td><b>DirectQuery</b></td><td>Tetap di sumber; setiap visual mengirim query ke sana</td><td>Hampir langsung</td><td>Kecepatan bergantung pada sumber, dan sumbernya ikut menanggung beban</td></tr>
<tr><td><b>Direct Lake</b></td><td>Tabel Delta di OneLake, penyimpanan bersama Microsoft Fabric</td><td>Mengikuti tabel Delta</td><td>Hanya untuk Fabric. Tabel Delta dibahas di halaman berikutnya</td></tr></table></div>
<p>Model campuran (<i>composite</i>) memakai Import untuk sebagian tabel dan DirectQuery untuk sebagian lain. Pilihan yang wajar: mulai dari Import, pindah kalau ada alasan yang jelas, misalnya datanya terlalu besar atau harus baru dalam hitungan menit.</p>`,
      ],
      cek: {
        q: "Model Import dijadwalkan refresh pukul 05.00. Pukul 10.00 ada koreksi di gudang data. Apa yang dilihat pengguna pukul 11.00?",
        opsi: [
          { t: "Angka lama, sampai refresh berikutnya berjalan", benar: true, kenapa: "Import menyimpan salinan. Perubahan di sumber tidak terlihat sebelum disalin lagi." },
          { t: "Angka baru, karena visual mengirim query ke gudang data", kenapa: "Itu perilaku DirectQuery. Di Import, query dijawab dari salinan." },
          { t: "Baris kosong di dimensi sampai koreksinya disetujui", kenapa: "Baris kosong muncul karena fakta tanpa pasangan dimensi, bukan karena data basi." },
        ],
      },
      latihan: ["model-07-17"],
    },
    {
      title: "Kenapa tidak satu tabel lebar saja?",
      isi: [
        `<p>Setelah semua relasi beres, rekanmu bertanya: kalau semua keterangan ditempel langsung ke baris fakta, bukankah tidak perlu relasi sama sekali? Tabel begitu disebut <b>one big table</b> (OBT, satu tabel lebar). Lihat pesanan 104490 dalam bentuk itu:</p>`,
        { tabel: "select oi.order_id, oi.line_no, cu.full_name, ci.city_name, p.product_name, oi.qty * oi.unit_price - oi.discount from app.order_items oi join app.orders o on o.order_id = oi.order_id join app.customers cu on cu.customer_id = o.customer_id join app.cities ci on ci.city_id = cu.city_id join app.products p on p.product_id = oi.product_id where oi.order_id = 104490 order by 2",
          judul: "Pesanan 104490 sebagai satu tabel lebar", kolom: ["Pesanan", "Baris", "Pelanggan", "Kota", "Produk", "Nilai bersih"] },
        `<p>Query-nya jadi sederhana, tetapi nama dan kota ditulis tiga kali. Buat tabel itu untuk seluruh data dengan CREATE TABLE … AS SELECT, lalu bandingkan ukurannya dengan <code>pg_total_relation_size</code>. Fungsi itu menghitung ruang disk satu tabel termasuk index-nya dalam byte; dibagi 1.024 menjadi kB (kilobyte).</p>`,
        { setup: STAR, sql: `${OBT_SQL}\n\nselect 'one big table' as model, count(*) as baris,\n       round(pg_total_relation_size('mart.obt_order_line') / 1024.0) as kb\nfrom mart.obt_order_line\nunion all\nselect 'star schema (fakta + 3 dimensi)', (select count(*) from dw.fact_order_line),\n       round((pg_total_relation_size('dw.fact_order_line') + pg_total_relation_size('dw.dim_date')\n            + pg_total_relation_size('dw.dim_customer') + pg_total_relation_size('dw.dim_product')) / 1024.0);`,
          note: "Barisnya sama, 28.495, tetapi OBT sekitar 30% lebih besar. Padahal ia hanya membawa 10 kolom keterangan, sedangkan ketiga dimensi punya 29 kolom." },
        `<p>Keterangan yang berulang juga mahal saat berubah. Andaikan merek Garuda Home berganti nama (nama barunya rekaan):</p>`,
        { setup: WITH_OBT, sql: "update mart.obt_order_line set brand = 'Garuda Living' where brand = 'Garuda Home';\nupdate dw.dim_product set brand = 'Garuda Living' where brand = 'Garuda Home';\n\nselect 'mart.obt_order_line' as tabel, count(*) as baris_berubah\nfrom mart.obt_order_line where brand = 'Garuda Living'\nunion all\nselect 'dw.dim_product', count(*)\nfrom dw.dim_product where brand = 'Garuda Living';",
          note: "957 baris di OBT, 11 baris di dimensi. Kalau satu baris saja lupa diubah, laporan menampilkan dua nama untuk satu merek. Masalah ini disebut <i>anomali update</i>." },
        `<p>OBT juga sulit ditambah proses bisnis lain. Pembayaran punya grain sendiri; menempelkannya ke baris pesanan membuat angka berlipat. Star schema cukup menambah <code>fact_payment</code> yang memakai dimensi yang sama.</p>
<p>Karena itu dokumentasi Power BI menganjurkan tabel dimensi (untuk menyaring dan mengelompokkan) dipisah dari tabel fakta (untuk diringkas), dengan grain fakta yang konsisten. Meratakan sebatas dimensi malah dianjurkan: produk, kategori, dan kategori induk digabung menjadi satu <code>dim_product</code>. Modelnya lebih sederhana, biasanya lebih cepat, dan hierarki (kategori induk, kategori, produk) bisa dibuat, sebab kolom satu hierarki harus berada di satu tabel. OBT tetap berguna sebagai tabel hasil untuk satu kebutuhan, dan bisa dibangun ulang dari star schema.</p>`,
      ],
      cek: {
        q: "Satu analis minta ekspor sekali pakai berisi baris pesanan lengkap dengan nama pelanggan dan merek. Apa usulmu?",
        opsi: [
          { t: "Buatkan tabel lebar dari star schema untuknya", benar: true, kenapa: "Tabel lebar cocok sebagai hasil untuk satu kebutuhan, dan bisa dibuat ulang kapan saja." },
          { t: "Ganti star schema menjadi satu tabel lebar", kenapa: "Semua laporan lain ikut menanggung keterangan berulang dan risiko anomali update." },
          { t: "Tempel nama dan merek permanen ke tabel fakta", kenapa: "Tabel fakta menjadi lebar untuk semua orang, demi satu permintaan sekali pakai." },
        ],
      },
      latihan: ["model-07-10", "model-07-11", "model-07-13"],
    },
    {
      title: "Datanya mau pindah ke Fabric. Masih berupa tabel?",
      isi: [
        `<p>Tim IT mengabarkan gudang data akan dipindah ke Microsoft Fabric, dan menyebut beberapa nama baru. Data analisis sering disimpan sebagai berkas di <b>data lake</b>, yaitu penyimpanan berkas dalam jumlah besar dengan format apa pun. <b>Lakehouse</b> menggabungkan data lake dengan kemampuan query gudang data. Di Fabric, data terstruktur dan tidak terstruktur disimpan di satu tempat dan bisa dianalisis dengan SQL maupun Apache Spark (mesin pengolah data yang membagi kerja ke banyak komputer).</p>
<p>Format berkasnya sering <b>Parquet</b>, yang <i>kolumnar</i>: nilai disimpan per kolom, dengan kompresi dan encoding (cara menyandikan nilai supaya ringkas). Untuk delapan pesananmu, kolom kategori induk berisi 14 nilai, tetapi hanya 6 yang berbeda. Di seluruh data:</p>`,
        { setup: WITH_OBT, sql: "select count(parent_category_name) as nilai,\n       count(distinct parent_category_name) as nilai_berbeda,\n       sum(pg_column_size(parent_category_name)) as byte_kolom,\n       sum(pg_column_size(product_id)) as byte_product_id\nfrom mart.obt_order_line;",
          note: "28.495 nilai, hanya 7 yang berbeda. pg_column_size menghitung byte satu nilai. Nilai sekolom yang mirip mudah dikompresi, dan query yang hanya butuh satu kolom cukup membaca kolom itu." },
        `<p><b>Delta Lake</b> adalah format tabel di atas berkas Parquet ditambah log transaksi di folder <code>_delta_log</code>. Setiap perubahan yang berhasil menjadi satu versi baru di log. Hasilnya:</p>
<ul><li>Transaksi <b>ACID</b> (atomicity, consistency, isolation, durability): perubahan terjadi utuh atau tidak sama sekali, dan pembaca tidak melihat data setengah jadi.</li>
<li><b>Time travel</b>: membaca tabel seperti keadaannya di versi atau waktu lama, misalnya <code>select * from t version as of 5</code> di Spark SQL. Ini hanya membaca; mengembalikan tabel ke versi lama memakai perintah lain, RESTORE.</li></ul>
<p>Semua data Fabric disimpan di <b>OneLake</b>, satu data lake untuk seluruh organisasi. Mesin-mesin Fabric (T-SQL, Spark, dan Analysis Services yang menjalankan model Power BI) menyimpan tabel dalam format Delta Parquet, sehingga satu salinan data dibaca bersama. Medallion (lapisan bronze, silver, gold) sebaiknya dipisah, misalnya satu lakehouse atau warehouse per lapisan, dan silver serta gold memakai tabel Delta. Fabric Warehouse, gudang datanya, dikerjakan dengan T-SQL, dan Power BI bisa membaca tabel Delta di OneLake langsung dengan mode Direct Lake tanpa menyalin data.</p>`,
      ],
      cek: {
        q: "Muatan pagi tadi salah mengisi tabel Delta, dan kamu ingin <i>melihat</i> isinya kemarin tanpa mengubah apa pun. Apa yang kamu pakai?",
        opsi: [
          { t: "Time travel ke versi sebelum muatan itu", benar: true, kenapa: "Membaca versi lama tidak mengubah tabel, jadi kamu bisa membandingkan dulu." },
          { t: "Perintah RESTORE ke versi sebelum muatan", kenapa: "RESTORE mengembalikan tabelnya, jadi isi tabel berubah. Itu langkah sesudah kamu yakin." },
          { t: "Membuka berkas Parquet yang paling lama", kenapa: "Satu berkas bukan keadaan tabel. Log transaksi yang menentukan berkas mana berlaku." },
        ],
      },
      latihan: ["model-07-03"],
    },
    {
      title: "Senior menyebut dbt dan Data Vault. Apa itu?",
      isi: [
        `<p>Data engineer senior melihat modelmu dan berkomentar: "Bangun ulangnya bisa pakai dbt, dan di tim lamaku lapisan intinya Data Vault." Dua hal ini cukup kamu kenali dulu.</p>
<p><b>dbt</b> adalah alat untuk membangun lapisan transformasi gudang data dari berkas SQL. Empat gagasan utamanya:</p>
<ul><li><b>Model</b>: satu berkas <code>.sql</code> berisi satu SELECT, dan nama modelnya sama dengan nama berkasnya. Saat <code>dbt run</code>, dbt membungkusnya dengan <code>create view as</code> atau <code>create table as</code>. Bawaannya view.</li>
<li><b>ref()</b>: pengganti nama tabel. <code>{{ ref('dim_product') }}</code> diganti nama tabel sebenarnya sesuai lingkungan kerja (pengembangan atau produksi), dan dipakai untuk menentukan urutan pembangunan.</li>
<li><b>Uji data</b>: SELECT yang mencari baris pelanggar; lulus kalau hasilnya nol baris. Empat uji bawaannya <code>unique</code>, <code>not_null</code>, <code>accepted_values</code>, dan <code>relationships</code>.</li>
<li><b>Dokumentasi</b>: keterangan ditulis di berkas YAML (format teks untuk pengaturan). <code>dbt docs generate</code> menyusun bahannya dan <code>dbt docs serve</code> menampilkannya sebagai situs dengan diagram alur antarmodel.</li></ul>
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
<p>Padanan uji <code>unique</code> untuk grain tabel faktamu:</p>`,
        { setup: STAR, expectEmpty: true, sql: "select order_id, line_no, count(*) as jumlah\nfrom dw.fact_order_line\ngroup by order_id, line_no\nhaving count(*) > 1;", note: "Nol baris: setiap produk di setiap pesanan hanya tercatat sekali. dbt menjalankan query semacam ini untuk setiap uji." },
        `<p><b>Data Vault</b> adalah cara lain memodelkan lapisan inti, dengan tiga jenis tabel:</p>
<ul><li><b>Hub</b>: daftar unik business key satu konsep, misalnya semua <code>customer_id</code>.</li>
<li><b>Link</b>: hubungan antar-business key, misalnya pesanan dengan pelanggan dan produk.</li>
<li><b>Satellite</b>: keterangan beserta riwayat perubahannya untuk satu hub atau link, misalnya nama dan kota pelanggan.</li></ul>
<p>Untuk laporan, dibangun lagi lapisan di atasnya, yang di dokumentasi AutomateDV (alat pembangun Data Vault) disebut <i>information mart</i>. Data Vault tidak dipakai di latihan.</p>`,
      ],
      cek: {
        q: "Model dbt-mu menulis nama tabel <code>dim_product</code> langsung, tanpa <code>ref()</code>. Apa risikonya?",
        opsi: [
          { t: "Urutan bangun dan lingkungannya bisa keliru", benar: true, kenapa: "dbt tidak tahu model ini bergantung pada dim_product, dan nama tabelnya tidak ikut berganti antar lingkungan." },
          { t: "Hasil SELECT-nya pasti selalu kosong", kenapa: "Kalau tabel dengan nama itu ada, SELECT tetap mengembalikan baris. Masalahnya ada di urutan dan lingkungan." },
          { t: "Uji not_null di berkas YAML tidak berjalan", kenapa: "Uji ditulis terpisah di YAML dan tetap berjalan, apa pun isi SELECT modelnya." },
        ],
      },
      latihan: ["model-07-04"],
    },
  ],
  perintah: [
    { kelompok: "DAX: rumus di model semantik", bentuk: "Nama = SUM(tabel[kolom])", arti: "Measure: dihitung saat visual memintanya, mengikuti filter.", lain: true },
    { bentuk: "DIVIDE(pembilang, pembagi)", arti: "Membagi; hasilnya kosong kalau pembaginya nol.", lain: true },
    { bentuk: "CALCULATE(rumus, filter1, filter2)", arti: "Menghitung dengan filter yang diubah. Menimpa filter lama di kolom yang sama.", lain: true },
    { bentuk: "CALCULATE(rumus, SAMEPERIODLASTYEAR(dim_date[tanggal]))", arti: "Periode yang sama setahun sebelumnya.", lain: true },
    { bentuk: "TOTALYTD(rumus, dim_date[tanggal])", arti: "Jumlah sejak awal tahun.", lain: true },
    { bentuk: "CALCULATE(rumus, USERELATIONSHIP(fakta[kunci], dimensi[kunci]))", arti: "Memakai relasi tidak aktif untuk satu rumus.", lain: true },
    { kelompok: "Padanan SQL dan pemeriksaan model", bentuk: "SELECT dimensi.kolom, sum(f.nilai)\nFROM fakta AS f JOIN dimensi AS d ON d.kunci = f.kunci\nWHERE filter GROUP BY dimensi.kolom", arti: "Isi sebuah visual: filter, JOIN, lalu ringkas." },
    { bentuk: "lead(tanggal) OVER (ORDER BY tanggal) - tanggal > 1", arti: "Mencari tanggal yang bolong di dimensi tanggal." },
    { bentuk: "pg_total_relation_size('skema.tabel')", arti: "Ukuran tabel beserta index dalam byte." },
    { kelompok: "Delta Lake dan dbt", bentuk: "SELECT * FROM tabel VERSION AS OF 5", arti: "Time travel di Spark SQL: membaca versi lama, tidak mengubahnya.", lain: true },
    { bentuk: "{{ ref('nama_model') }}", arti: "Merujuk model dbt lain; menentukan urutan pembangunan.", lain: true },
    { bentuk: "dbt run", arti: "Membangun semua model.", lain: true },
    { bentuk: "dbt docs generate\ndbt docs serve", arti: "Menyusun dan menampilkan dokumentasi.", lain: true },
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
    "Perbandingan periode memakai CALCULATE bersama fungsi tanggal, dan butuh tabel tanggal yang utuh.",
    "Dua peran tanggal: relasi tidak aktif dengan USERELATIONSHIP, atau dua tabel dimensi.",
    "Import menyalin data sehingga sebaru refresh terakhir; DirectQuery bertanya langsung ke sumber.",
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
