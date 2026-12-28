// Soal bab fabric-00, gaya ujian DP-700. Soalnya buatan sendiri, bukan soal ujian asli. Id dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
  {
    id: "fabric-00-01", kind: "choice", butir: ["2.4"], domain: 2,
    prompt: `<p>TokoKita runs its online store on an operational database. Every evening, analysts run large queries that summarize two years of orders by city and by month.</p><p>Customers complain that the checkout page becomes slow while these queries run.</p><p>You need to ensure that the analysis queries no longer use the resources of the operational database. Analysts must still receive the summaries every day.</p><p>What should you do?</p>`,
    gist: "Laporan malam bikin halaman pembayaran lambat. Bagaimana supaya laporan tetap ada tiap hari tanpa mengganggu database aplikasi?",
    options: ["Copy the data regularly to a separate analytical store, and run the queries there.", "Run the same queries on the operational database only on weekends.", "Split each large query into several smaller queries on the operational database.", "Export the query results from the operational database to CSV files every evening."], answer: 0,
    why: `<p>Petunjuknya ada di kalimat “no longer use the resources of the operational database”. Artinya kuerinya harus pindah tempat, bukan cuma pindah jam atau dipotong-potong.</p>
<p><b>Jawabannya: salin data secara rutin ke penyimpanan analitik terpisah, lalu jalankan kueri di sana.</b> Database aplikasi kembali melayani pembayaran saja, dan ringkasan tetap tersedia tiap hari.</p>
<ul>
<li><b>Hanya di akhir pekan</b>: kuerinya masih memakai database yang sama, dan analis kehilangan ringkasan hariannya.</li>
<li><b>Dipecah jadi kueri kecil</b>: pekerjaannya tetap sebanyak itu, dan tetap dikerjakan database aplikasi.</li>
<li><b>Hasilnya diekspor ke CSV</b>: menggoda, karena hasilnya memang pindah. Tapi untuk membuat hasil itu, kueri beratnya tetap berjalan di database aplikasi.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/azure/architecture/data-guide/relational-data/online-transaction-processing">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/azure/architecture/data-guide/relational-data/online-analytical-processing">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Source system, OLTP, dan OLAP</b>.`,
  },
  {
    id: "fabric-00-02", kind: "match", butir: ["2.4"], domain: 2,
    prompt: `<p>TokoKita has the following data sets.</p><p>You need to classify each data set by its form.</p><p>Which form should you assign to each data set? To answer, select the appropriate form for each data set. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Empat kumpulan data: tabel orders, klik JSON, PDF hasil pindaian, dan CSV kurir. Masing-masing termasuk bentuk apa?",
    rows: ["The orders table in the operational database, where every row has the same columns", "Website click records in JSON, where some records include fields that other records do not include", "Scanned PDF delivery receipts from the courier partner", "The daily courier CSV file, where every line has the same five columns"], choices: ["Structured data", "Semi-structured data", "Unstructured data"], answer: [0,1,2,0],
    why: `<p>Tanyakan dua hal ke tiap data: apakah ada kolomnya, dan apakah semua catatan punya kolom yang sama?</p>
<ul>
<li><b>Tabel orders</b>: ada kolomnya, dan semua baris sama. Jadi structured.</li>
<li><b>Klik JSON</b>: ada nama dan nilainya, tapi tiap catatan boleh berbeda. Jadi semi-structured.</li>
<li><b>PDF hasil pindaian</b>: cuma gambar halaman, tanpa kolom. Jadi unstructured.</li>
<li><b>CSV kurir</b>: ini yang sering mengecoh. Walaupun bentuknya berkas teks, setiap baris punya lima kolom yang sama. Jadi structured.</li>
</ul>
<p>Perhatikan juga kalimat “may be used once, more than once, or not at all”: structured memang dipakai dua kali.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/training/modules/explore-core-data-concepts/2-data-formats">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Schema dan tiga bentuk data</b>.`,
  },
  {
    id: "fabric-00-03", kind: "choice", butir: ["3.17"], domain: 3,
    prompt: `<p>TokoKita stores 500 million order line rows as files. Each row has 12 columns.</p><p>Most analysis queries read only two columns, product_id and qty, from all the rows.</p><p>You need to choose a file format that minimizes the amount of data that these queries must read.</p><p>Which file format should you use?</p>`,
    gist: "Dari 12 kolom, kuerinya cuma butuh 2. Format berkas mana yang membuat data yang dibaca paling sedikit?",
    options: ["Parquet", "CSV", "JSON", "Avro"], answer: 0,
    why: `<p>Petunjuknya: “read only two columns … from all the rows”. Kita butuh format yang bisa melewati 10 kolom lainnya, yaitu format yang menyimpan kolom demi kolom.</p>
<p><b>Jawabannya: Parquet.</b> Nilai dari kolom yang sama disimpan berdekatan, dan metadatanya memberi tahu pembaca di mana letak tiap kolom.</p>
<ul>
<li><b>CSV</b>: satu catatan per baris. Untuk mendapat dua kolom pun, setiap baris harus dilewati utuh.</li>
<li><b>JSON</b>: sama masalahnya, ditambah nama kolom ditulis ulang di setiap catatan.</li>
<li><b>Avro</b>: pengecoh yang bagus, karena sama-sama ringkas dan sama-sama dari Apache. Bedanya, Avro menyimpan baris demi baris.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/training/modules/explore-core-data-concepts/3-file-storage">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>CSV, JSON, Parquet, dan format columnar</b>.`,
  },
  {
    id: "fabric-00-04", kind: "yesno", butir: ["2.4"], domain: 2,
    prompt: `<p>TokoKita plans to store its cleaned sales tables in the Delta Lake format.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Tiga pernyataan tentang Delta Lake: datanya disimpan di mana, siapa yang bisa membacanya, dan apakah isi lamanya bisa dilihat lagi.",
    statements: ["The data in a table that uses the Delta Lake format is stored in Parquet files.", "A table that uses the Delta Lake format can be read only by the engine that created it.", "Because Delta Lake records every change, the table can be read as it was before a change."], answer: [true,false,true],
    why: `<ul>
<li><b>Datanya di berkas Parquet: Yes.</b> Delta Lake tidak mengganti Parquet. Ia menambahkan transaction log di sampingnya.</li>
<li><b>Hanya bisa dibaca mesin yang membuatnya: No.</b> Spesifikasinya terbuka, jadi banyak mesin bisa membaca dan menulis tabel yang sama. Itu salah satu alasan orang memakainya.</li>
<li><b>Bisa dibaca seperti sebelum perubahan: Yes.</b> Setiap perubahan tercatat sebagai versi, jadi isi versi lama masih bisa dibuka, selama berkas lamanya belum dibersihkan.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/delta-lake-overview">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/training/modules/explore-core-data-concepts/3-file-storage">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Delta Lake, transaction log, dan ACID</b>.`,
  },
  {
    id: "fabric-00-05", kind: "choice", butir: ["2.1"], domain: 2,
    prompt: `<p>TokoKita receives raw order data every night. The rules for cleaning the data change often, and analysts sometimes need to apply new rules to data from previous months.</p><p>You need to choose a loading approach that keeps the original data available for reprocessing.</p><p>Which approach should you use?</p>`,
    gist: "Aturan pembersihan sering berubah, dan data bulan lalu kadang harus diolah ulang. Cara memuat yang mana yang tetap menyimpan data aslinya?",
    options: ["ELT: load the raw data into the analytical store first, and then transform it there", "ETL: transform the data on a separate server, and then load only the cleaned results", "Load only the monthly totals into the analytical store", "Clean the data inside the operational database before each load"], answer: 0,
    why: `<p>Petunjuknya: “keeps the original data available for reprocessing”. Yang dicari adalah cara yang menyimpan data mentah lebih dulu.</p>
<p><b>Jawabannya: ELT.</b> Data mentah masuk dulu, baru diubah di tempat tujuan. Aturan baru tinggal dijalankan lagi ke data mentah bulan mana pun.</p>
<ul>
<li><b>ETL</b>: yang sampai di tujuan cuma hasil bersihnya. Begitu aturannya berubah, bahan aslinya tidak ada.</li>
<li><b>Hanya memuat total bulanan</b>: rinciannya hilang, jadi tidak ada yang bisa diolah ulang.</li>
<li><b>Membersihkan di database operasional</b>: mengubah data di sumbernya sendiri, menambah beban aplikasi, dan salinan aslinya tetap tidak ada.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/azure/architecture/data-guide/relational-data/etl">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>ETL dan ELT</b>.`,
  },
  {
    id: "fabric-00-06", kind: "choice", butir: ["2.3"], domain: 2,
    prompt: `<p>TokoKita wants to show how many products are added to shopping carts on its website. The numbers must be available within seconds after each click.</p><p>Click data is sent continuously through Azure Event Hubs.</p><p>Which processing approach should you use?</p>`,
    gist: "Angka keranjang harus muncul beberapa detik setelah klik. Cara mengolah yang mana yang secepat itu?",
    options: ["Streaming processing of each event as it arrives", "A batch process that runs every hour", "A batch process that runs every night", "A full load of all click data every hour"], answer: 0,
    why: `<p>Dua petunjuk sekaligus: “within seconds” dan “sent continuously”. Keduanya mengarah ke streaming.</p>
<p><b>Jawabannya: streaming.</b> Setiap klik diolah begitu datang, tanpa menunggu kelompoknya penuh.</p>
<ul>
<li><b>Batch tiap jam</b>: klik pukul 10.01 baru terlihat sekitar pukul 11.00.</li>
<li><b>Batch tiap malam</b>: jedanya bisa hampir sehari.</li>
<li><b>Full load tiap jam</b>: sama lambatnya dengan batch tiap jam, dan semua klik lama ikut dimuat ulang tanpa perlu.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/event-driven">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/azure/architecture/data-guide/technology-choices/batch-processing">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Batch, streaming, event, dan latency</b>.`,
  },
  {
    id: "fabric-00-07", kind: "order", butir: ["2.2"], domain: 2,
    prompt: `<p>TokoKita has a star schema that contains a fact table named fact_sales and two dimension tables named dim_customer and dim_product. Both dimension tables use surrogate keys that are generated automatically.</p><p>Every night, new customers, new products, and new order lines arrive from the operational database.</p><p>You need to load the new data so that every fact row refers to a valid dimension row.</p><p>Which three actions should you perform in sequence?</p>`,
    gist: "Tiap malam datang pelanggan baru, produk baru, dan pesanan baru. Bagaimana urutan memuatnya supaya setiap baris penjualan punya kunci yang benar?",
    options: ["Insert the new and changed customers and products into dim_customer and dim_product.", "For each new order line, find the surrogate keys of the matching dimension rows.", "Insert the new order lines into fact_sales together with the surrogate keys.", "Empty dim_customer and dim_product, and then reload them from the source.", "Insert the new order lines into fact_sales together with the business keys from the source."], answer: [0,1,2],
    why: `<p>Pegangannya satu: penjualan Dewi baru bisa menunjuk ke Dewi kalau Dewi sudah ada di dimension table.</p>
<ol>
<li><b>Masukkan pelanggan dan produk yang baru atau berubah.</b> Sekarang semuanya sudah punya surrogate key.</li>
<li><b>Cari surrogate key untuk tiap baris pesanan.</b> Mencarinya lewat business key dari sumber, misalnya customer_id.</li>
<li><b>Masukkan baris pesanan ke fact_sales beserta surrogate key-nya.</b></li>
</ol>
<p>Dua langkah lain adalah pengecoh:</p>
<ul>
<li><b>Mengosongkan lalu mengisi ulang dimension table</b>: kunci otomatisnya bisa berganti nomor, jadi penjualan lama menunjuk ke orang yang salah. Dokumentasi Microsoft melarang cara ini untuk dimensi dengan kunci otomatis.</li>
<li><b>Menyimpan business key di fact_sales</b>: satu customer_id bisa punya beberapa baris versi, jadi tidak jelas versi mana yang ditunjuk.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/dimensional-modeling-load-tables">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Pipeline dan orchestration</b>.`,
  },
  {
    id: "fabric-00-08", kind: "choice", butir: ["2.2"], domain: 2,
    prompt: `<p>TokoKita is designing a fact table for sales. Analysts must be able to calculate the quantity sold for each product in each order, and the total quantity per day.</p><p>What should be the grain of the fact table?</p>`,
    gist: "Analis butuh jumlah per produk di tiap pesanan, dan juga total per hari. Satu baris fact table sebaiknya mewakili apa?",
    options: ["One row for each product in each order", "One row for each order", "One row for each customer", "One row for each day"], answer: 0,
    why: `<p>Cari pertanyaan yang paling rinci. Di sini: “each product in each order”. Grain harus serinci itu, karena angka rinci bisa dijumlahkan menjadi total harian, sedangkan total harian tidak bisa dipecah kembali.</p>
<p><b>Jawabannya: satu baris per produk per pesanan.</b></p>
<ul>
<li><b>Satu baris per pesanan</b>: pesanan berisi dua produk jadi satu angka, dan rincian produknya hilang.</li>
<li><b>Satu baris per pelanggan</b>: semua pesanan orang itu tercampur.</li>
<li><b>Satu baris per hari</b>: hanya kebutuhan kedua yang terpenuhi.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/dimensional-modeling-fact-tables">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Grain, business key, dan surrogate key</b>.`,
  },
  {
    id: "fabric-00-09", kind: "choice", butir: ["2.2"], domain: 2,
    prompt: `<p>TokoKita has a dimension table named dim_customer that contains a city column. Customer C03 moves from Medan to Surabaya.</p><p>Managers require that sales made before the move are still counted for Medan, and sales made after the move are counted for Surabaya.</p><p>How should you handle the change in dim_customer?</p>`,
    gist: "Citra pindah kota. Penjualan lamanya harus tetap terhitung di Medan, yang baru di Surabaya. Bagaimana mencatatnya?",
    options: ["Apply SCD Type 2: add a new row with Surabaya and mark the old row as not current", "Apply SCD Type 1: overwrite the city in the existing row with Surabaya", "Delete the existing row for customer C03, and then insert a new row with Surabaya", "Overwrite the city in all past fact rows for customer C03 with Surabaya"], answer: 0,
    why: `<p>Petunjuknya: “sales made before the move are still counted for Medan”. Riwayat harus terjaga, dan itu tugas SCD Type 2.</p>
<p><b>Jawabannya: SCD Type 2.</b> Baris Medan ditandai sudah tidak berlaku, lalu baris Surabaya ditambahkan dengan surrogate key baru. Penjualan lama tetap menunjuk ke baris Medan.</p>
<ul>
<li><b>SCD Type 1</b>: kota ditimpa, jadi penjualan lama ikut pindah ke Surabaya. Itu yang justru tidak boleh terjadi.</li>
<li><b>Menghapus baris lalu menambah baris baru</b>: penjualan lama kehilangan baris yang ditunjuknya.</li>
<li><b>Menimpa kota di baris fakta</b>: kota disimpan di dimension table, bukan di fact table. Kalaupun bisa, riwayat Medan tetap hilang.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/dimensional-modeling-dimension-tables">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Slowly changing dimension Type 1 dan Type 2</b>.`,
  },
  {
    id: "fabric-00-10", kind: "multi", butir: ["2.2"], domain: 2,
    prompt: `<p>You are designing a dimension table named dim_customer for TokoKita. The source table customers uses customer_id as its key.</p><p>You plan to add a surrogate key named customer_sk.</p><p>Which two statements about customer_sk are true? Each correct answer presents a complete solution. Select two.</p>`,
    gist: "Dua pernyataan mana yang benar tentang customer_sk, kunci buatan di dim_customer?",
    options: ["customer_sk lets dim_customer store several versions of the same customer.", "customer_sk values are generated in the dimension table and have no business meaning.", "customer_sk values must be copied from customer_id in the source table.", "After customer_sk is added, dim_customer no longer needs the customer_id column."], answer: [0,1],
    why: `<p>Ingat Citra yang pindah kota: C03 muncul di dua baris, dan customer_sk yang membedakannya.</p>
<ul>
<li><b>Bisa menyimpan beberapa versi pelanggan yang sama: benar.</b> Tiap versi punya customer_sk sendiri.</li>
<li><b>Dibuat di dimension table dan tanpa arti bisnis: benar.</b> Isinya cuma angka urut.</li>
<li><b>Harus disalin dari customer_id: salah.</b> Kalau disalin, dua versi Citra punya kunci yang sama lagi.</li>
<li><b>customer_id tidak perlu lagi: salah.</b> Kolom itu masih dipakai untuk mencocokkan data baru dari aplikasi dengan baris yang sudah ada.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/dimensional-modeling-dimension-tables">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-00/12">Pesanan Rp145.000, kok terhitung Rp290.000?</a>.`,
  },
  {
    id: "fabric-00-11", kind: "choice", butir: ["2.1"], domain: 2,
    prompt: `<p>The orders table in the TokoKita operational database contains 80 million rows. The table has an order_date column and an updated_at column. The status of an order can change several days after the order is placed.</p><p>You need to design a nightly incremental load that copies only new and changed orders.</p><p>Which rows should each load copy?</p>`,
    gist: "Status pesanan bisa berubah beberapa hari kemudian. Tiap malam, baris mana yang harus diambil?",
    options: ["Rows where updated_at is later than the largest updated_at value copied by the previous load", "Rows where order_date equals the current date", "All rows, after the target table is emptied", "Rows where order_date is later than the largest order_date value copied by the previous load"], answer: 0,
    why: `<p>Kuncinya di “new <b>and changed</b> orders”. Pesanan lama yang baru dibayar hari ini punya order_date lama, tapi updated_at-nya baru.</p>
<p><b>Jawabannya: baris yang updated_at-nya setelah nilai terbesar dari pemuatan sebelumnya.</b> Pesanan baru dan pesanan yang berubah sama-sama terambil.</p>
<ul>
<li><b>order_date sama dengan hari ini</b>: perubahan pada pesanan lama terlewat, begitu juga data yang datang terlambat.</li>
<li><b>Semua baris setelah tabel dikosongkan</b>: hasilnya benar, tapi itu full load. Untuk 80 juta baris, mahal, dan soal meminta incremental.</li>
<li><b>order_date setelah nilai terbesar sebelumnya</b>: pesanan baru dapat, perubahan status tidak.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/dimensional-modeling-load-tables">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Full load dan incremental load</b>.`,
  },
  {
    id: "fabric-00-12", kind: "yesno", butir: ["2.12"], domain: 2,
    prompt: `<p>TokoKita loads the daily courier file shipments_YYYYMMDD.csv into a table named shipments. A nightly process then calculates the number of shipments per day by using the event_time column. The process recalculates only the total for the current day.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Proses malam hanya menghitung ulang hari itu. Cek tiga pernyataan tentang duplikat, nilai hilang, dan data yang datang terlambat.",
    statements: ["If the file for November 14 is loaded twice, the November 14 total can be too high.", "A row where the courier column is NULL has a missing value.", "A November 15 shipment that first appears in the November 17 file is included in the November 15 total."], answer: [true,true,false],
    why: `<ul>
<li><b>Berkas 14 November dimuat dua kali membuat totalnya terlalu tinggi: Yes.</b> Setiap pengiriman tercatat dua kali, jadi dihitung dua kali.</li>
<li><b>Kolom courier berisi NULL berarti nilai hilang: Yes.</b> NULL artinya tidak ada nilai di kolom yang seharusnya terisi.</li>
<li><b>Pengiriman 15 November dari berkas 17 November ikut terhitung di tanggal 15: No.</b> Petunjuknya “only the total for the current day”. Malam tanggal 17, proses hanya menghitung tanggal 17. Supaya tanggal 15 ikut diperbaiki, proses harus menghitung ulang beberapa hari ke belakang.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/validate-data">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/ingest-data-warehouse-tables-tsql">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Duplikat, nilai hilang, dan data terlambat</b>.`,
  },
  {
    id: "fabric-00-13", kind: "choice", butir: ["2.12"], domain: 2,
    prompt: `<p>TokoKita uses a medallion architecture. Courier files are stored in the bronze layer exactly as they are received.</p><p>You need to remove duplicate shipments and standardize date formats before the data is used to build business summaries.</p><p>In which layer should you store the cleaned data?</p>`,
    gist: "Data kurir sudah dibuang kembarannya dan tanggalnya sudah seragam. Disimpan di lapisan mana?",
    options: ["Silver", "Bronze", "Gold", "The operational database"], answer: 0,
    why: `<p>Cocokkan pekerjaannya dengan lapisannya: “remove duplicate” dan “standardize” adalah pembersihan, sedangkan ringkasannya baru dibuat sesudah itu.</p>
<p><b>Jawabannya: silver.</b></p>
<ul>
<li><b>Bronze</b>: isinya sengaja dibiarkan mentah, supaya selalu ada salinan asli.</li>
<li><b>Gold</b>: untuk data yang sudah siap dibaca bisnis, misalnya ringkasan per hari. Pembersihannya sudah selesai sebelum sampai di sini.</li>
<li><b>Database operasional</b>: itu sumber data milik aplikasi, bukan tempat menyimpan hasil olahanmu.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/onelake-medallion-lakehouse-architecture">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Medallion architecture: bronze, silver, gold</b>.`,
  },
  {
    id: "fabric-00-14", kind: "choice", butir: ["2.4"], domain: 2,
    prompt: `<p>TokoKita needs one storage solution that meets the following requirements:</p><ul><li>Store raw JSON click records, CSV courier files, and product images in their original formats.</li><li>Provide tables that analysts can query by using SQL.</li><li>Use an open format so that several processing engines can read the same data.</li></ul><p>Which type of storage should you choose?</p>`,
    gist: "Satu tempat untuk berkas mentah apa pun, tabel yang bisa ditanya dengan SQL, dan format terbuka. Pilih yang mana?",
    options: ["A lakehouse", "A data warehouse", "A data lake that stores files only", "An operational database"], answer: 0,
    why: `<p>Soal seperti ini dijawab dengan mencoret. Baca syaratnya satu per satu, lalu buang pilihan yang gagal di salah satunya.</p>
<p><b>Jawabannya: lakehouse.</b> Berkas mentah, tabel SQL, dan format terbuka ada di satu tempat.</p>
<ul>
<li><b>Data warehouse</b>: gagal di syarat pertama. Gambar produk dan JSON mentah tidak disimpan dalam format aslinya.</li>
<li><b>Data lake yang hanya berisi berkas</b>: gagal di syarat kedua, karena tidak menyediakan tabel untuk SQL.</li>
<li><b>Database operasional</b>: tugasnya melayani transaksi aplikasi, bukan menampung berkas mentah untuk analisis.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/azure/architecture/databases/guide/big-data-architectures">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/azure/architecture/data-guide/scenarios/data-lake">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Data lake, data warehouse, dan lakehouse</b>.`,
  },
  {
    id: "fabric-00-15", kind: "choice", butir: ["2.4"], domain: 2,
    prompt: `<p>A courier partner sends CSV files to TokoKita every day. The partner sometimes adds new columns without notice.</p><p>You need to store every file on arrival, even when its columns have changed. The structure must be applied later, when the files are read.</p><p>Which storage approach should you use?</p>`,
    gist: "Kolom berkas kurir bisa bertambah tanpa kabar. Berkasnya harus tetap bisa disimpan, urusan strukturnya belakangan. Pendekatan apa?",
    options: ["A data lake that applies the schema when the data is read", "A data warehouse that applies the schema when the data is written", "The orders table in the operational database", "A star schema with a fact table for the courier files"], answer: 0,
    why: `<p>Petunjuknya: “the structure must be applied later, when the files are read”. Itu schema-on-read, ciri data lake.</p>
<p><b>Jawabannya: data lake.</b> Berkas masuk apa adanya, termasuk yang kolomnya baru.</p>
<ul>
<li><b>Data warehouse</b>: schema-nya ditetapkan sebelum data ditulis. Berkas dengan kolom baru harus dirapikan dulu.</li>
<li><b>Tabel orders di database operasional</b>: itu tabel pesanan milik aplikasi, dan kolomnya juga tetap.</li>
<li><b>Star schema</b>: untuk data yang sudah rapi dan siap dilaporkan, bukan untuk berkas yang baru datang.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/azure/architecture/data-guide/scenarios/data-lake">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-00/5">Berkas kurir tiba-tiba punya kolom baru</a>.`,
  },
  {
    id: "fabric-00-16", kind: "choice", butir: ["2.1"], domain: 2,
    prompt: `<p>A nightly process adds 10,000 orders to a table that uses the Delta Lake format. The process stops after it has written files for 6,000 orders, and the change is never committed to the transaction log.</p><p>A report reads the table the next morning.</p><p>What does the report show?</p>`,
    gist: "Proses malam berhenti di pesanan ke-6.000 dan perubahannya tidak pernah tercatat di transaction log. Apa yang dilihat laporan pagi?",
    options: ["The table as it was before the process started", "The previous orders and 6,000 new orders", "Only the 6,000 new orders", "The previous orders and 10,000 new orders"], answer: 0,
    why: `<p>Kata yang menentukan: “never committed to the transaction log”. Pembaca tabel selalu melihat transaction log dulu, dan berkas yang tidak tercatat dianggap tidak ada.</p>
<p><b>Jawabannya: tabel tampil seperti sebelum proses dimulai.</b> Itu jaminan atomicity dari ACID: semuanya, atau tidak sama sekali.</p>
<ul>
<li><b>Pesanan lama ditambah 6.000 yang baru</b>: ini yang bisa terjadi pada tumpukan berkas biasa tanpa transaction log.</li>
<li><b>Hanya 6.000 pesanan baru</b>: proses ini menambah data, jadi pesanan lama tidak hilang.</li>
<li><b>Pesanan lama ditambah 10.000 yang baru</b>: 4.000 pesanan sisanya bahkan belum sempat ditulis.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/delta-lake-overview">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-00/6">Proses mati di tengah jalan. Isi tabelnya jadi apa?</a>.`,
  },
  {
    id: "fabric-00-17", kind: "match", butir: ["2.2"], domain: 2,
    prompt: `<p>TokoKita is designing a star schema that contains fact_sales, dim_customer, and dim_product.</p><p>You need to decide where to store each column.</p><p>In which table should you store each column? To answer, select the appropriate table for each column. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Empat kolom: kota pelanggan, jumlah rupiah tiap penjualan, kategori produk, dan jumlah barang yang terjual. Masing-masing masuk tabel mana?",
    rows: ["The city where a customer lives", "The sales amount of each product in an order", "The category of a product", "The quantity sold of each product in an order"], choices: ["fact_sales", "dim_customer", "dim_product"], answer: [1,0,2,0],
    why: `<p>Cara cepat membedakannya: kalau dijumlahkan ada artinya, itu ukuran dan masuk fact table. Kalau dipakai untuk menyaring atau mengelompokkan, itu keterangan dan masuk dimension table.</p>
<ul>
<li><b>Kota pelanggan</b>: keterangan tentang pelanggan, jadi dim_customer.</li>
<li><b>Jumlah rupiah penjualan</b>: ukuran sebuah kejadian, jadi fact_sales.</li>
<li><b>Kategori produk</b>: keterangan tentang produk, jadi dim_product.</li>
<li><b>Jumlah barang terjual</b>: ukuran juga, jadi fact_sales lagi.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/dimensional-modeling-fact-tables">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/dimensional-modeling-dimension-tables">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Fact table, dimension table, dan star schema</b>.`,
  },
  {
    id: "fabric-00-18", kind: "yesno", butir: ["2.2"], domain: 2,
    prompt: `<p>A dimension table named dim_product contains the columns product_sk (surrogate key), product_id (business key), name, and category.</p><p>The following rules apply:</p><ul><li>Spelling mistakes in the name column are corrected with SCD Type 1.</li><li>Changes to the category column are handled with SCD Type 2.</li></ul><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Nama produk memakai Type 1, kategori memakai Type 2. Cek apa yang terjadi pada jumlah baris dan laporan lama.",
    statements: ["Correcting the name of a product adds a new row to dim_product.", "After a category change, the same product_id can appear in more than one row.", "After a category change, sales that were loaded earlier still refer to the old category."], answer: [false,true,true],
    why: `<ul>
<li><b>Memperbaiki nama menambah baris baru: No.</b> Nama memakai Type 1, jadi nilai lamanya ditimpa di baris yang sama.</li>
<li><b>product_id yang sama bisa muncul di beberapa baris: Yes.</b> Kategori memakai Type 2, jadi setiap perubahan menambah satu baris versi.</li>
<li><b>Penjualan lama tetap menunjuk ke kategori lama: Yes.</b> Baris penjualan menyimpan product_sk versi lama, dan baris itu tidak diubah.</li>
</ul>
<p>Satu tabel memang boleh memakai kedua jenis sekaligus, asal per kolom jelas aturannya.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/dimensional-modeling-dimension-tables">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/dimensional-modeling-load-tables">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-00/13">Citra pindah kota. Penjualan lamanya ikut pindah?</a>.`,
  },
];
