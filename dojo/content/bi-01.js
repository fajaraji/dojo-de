// Bab BI: Power BI dan DAX dasar untuk data engineer.
// Power BI tidak jalan di browser: DAX dibaca, lalu angka yang sama dihitung dengan SQL atas star schema bab model-04 sampai model-07.
// Fakta Power BI dibaca di learn.microsoft.com (28 Des 2026); sumber per klaim: docs/riset/2026-12-28-sumber-bi-01.md.
import { STAR } from "./soal/model-07.js";
import { drills } from "./soal/bi-01.js";

const SIAP = "star schema TokoKita (<code>dw.fact_order_line</code> dan tiga dimensinya)";

export default {
  id: "bi-01",
  part: "advanced",
  title: "Power BI dan DAX dasar untuk data engineer",
  topik: "Semantic model, DAX (measure, SUMX, DIVIDE, CALCULATE), filter context, row context, time intelligence, Import/DirectQuery/Direct Lake, Power Query, refresh, gateway, RLS, PBIP dan TMDL",
  lead: "Tim penjualan TokoKita minta laporan Power BI di atas gudang data yang sudah kamu bangun. Di bab ini setiap rumus DAX dipasangkan dengan SQL yang menghasilkan angka yang sama, sampai model itu bisa diperbarui otomatis, dibatasi per wilayah, dan disimpan di Git.",
  pembuka: "<p>Power BI tidak berjalan di halaman ini. Kode DAX dan Power Query di bab ini <b>dibaca</b>, lalu dijalankan di alat aslinya. Yang bisa kamu jalankan di sini adalah padanan SQL-nya, memakai data TokoKita yang sama. Kalau laptopmu Windows 10 atau lebih baru, Power BI Desktop bisa diunduh gratis dari Microsoft Store untuk mencoba rumusnya sendiri.</p>",
  minutes: 190,
  goals: [
    "Menjelaskan isi semantic model dan memasangkan setiap measure dengan query SQL yang menghasilkan angka yang sama.",
    "Membedakan filter context, row context, dan context transition dengan contoh angka.",
    "Menulis measure dengan SUM, SUMX, DIVIDE, CALCULATE, TOTALYTD, dan SAMEPERIODLASTYEAR.",
    "Memilih antara measure dan calculated column, serta antara Import, DirectQuery, dan Direct Lake.",
    "Membaca langkah Power Query, mengenali query folding, dan menyiapkan refresh, gateway, serta incremental refresh.",
    "Membatasi data per orang dengan row-level security dan USERPRINCIPALNAME.",
    "Menyimpan laporan sebagai PBIP dengan TMDL di Git, lalu mencari visual yang lambat dengan Performance analyzer.",
  ],
  terms: [
    { term: "semantic model", def: "Nama Inggris untuk model semantik: tabel, relasi, measure, dan aturan keamanan yang dipakai laporan Power BI." },
    { term: "filter context", def: "Kumpulan filter yang sedang berlaku saat sebuah rumus DAX dihitung, misalnya dari baris tabel, slicer, atau CALCULATE." },
    { term: "row context", def: "\"Baris yang sedang dikerjakan\" saat rumus DAX dihitung satu baris demi satu baris, di calculated column atau di fungsi seperti SUMX." },
    { term: "context transition", def: "Perubahan row context menjadi filter context, terjadi saat CALCULATE atau sebuah measure dipanggil di dalam row context." },
    { term: "calculated column", def: "Kolom tambahan di tabel model yang rumusnya DAX dan dihitung per baris." },
    { term: "power query", def: "Alat di Power BI untuk mengambil dan merapikan data sebelum masuk model. Langkah-langkahnya ditulis dalam bahasa M." },
    { term: "query folding", def: "Power Query menerjemahkan langkah-langkahnya menjadi query yang dikerjakan sumber data." },
    { term: "gateway", def: "Program di komputer jaringan kantor yang menyambungkan layanan Power BI ke sumber data yang tidak bisa dijangkau lewat internet." },
    { term: "incremental refresh", def: "Refresh yang hanya memuat ulang potongan data terbaru, sedangkan potongan lama dibiarkan." },
    { term: "pbip", def: "Power BI Project: laporan dan semantic model disimpan sebagai folder berisi berkas teks, bukan satu berkas PBIX." },
    { term: "power platform", def: "Keluarga alat Microsoft untuk membuat aplikasi, otomatisasi, laporan, situs, dan asisten: Power Apps, Power Automate, Power BI, Power Pages, dan Copilot Studio." },
    { term: "flow", def: "Satu rangkaian langkah otomatis di Power Automate, dipicu oleh kejadian, tombol, atau jadwal." },
    { term: "dataverse", def: "Penyimpanan bawaan Power Platform: sekumpulan tabel yang dipakai bersama oleh aplikasi dan flow." },
    { term: "tmdl", def: "Tabular Model Definition Language: bentuk teks berindentasi untuk mendefinisikan tabel, kolom, measure, dan relasi sebuah semantic model." },
  ],
  introduces: [],
  sections: [
    {
      title: "Tim penjualan minta laporan. Apa yang harus dibangun?",
      topik: "semantic model, report, Power BI Desktop, Power BI service",
      isi: [
        `<p>Pesan ini masuk hari Senin:</p>
<blockquote class="tiket" lang="en"><b>Sales manager, email</b><p>Can we get a Power BI report on sales by island and month, with a comparison to last year? Each regional lead should only see their own region.</p></blockquote>
<p><i>Comparison to last year</i> berarti angka tahun ini disandingkan dengan tahun lalu. <i>Only see their own region</i> berarti dua orang yang membuka laporan yang sama harus melihat angka yang berbeda. Dua kalimat itu menentukan separuh pekerjaanmu.</p>
<p>Sebuah laporan Power BI terdiri dari tiga lapisan:</p>
<ol class="alur"><li>Sumber data <small>gudang TokoKita</small></li><li>Semantic model <small>tabel, relasi, rumus, keamanan</small></li><li>Report <small>halaman berisi visual</small></li></ol>
<p><b>Semantic model</b> adalah nama Inggris untuk model semantik di <a href="#model-07">bab model untuk BI</a>. Satu model boleh dipakai banyak laporan, sehingga "penjualan" berarti sama di semua laporan itu. Sebagai data engineer, bagian ini yang paling sering kamu pegang: analis membuat grafiknya, kamu memastikan angkanya benar, datanya segar, dan aksesnya terbatas.</p>
<p><b>Power BI Desktop</b> adalah program Windows untuk membuat model dan laporan. Hasilnya diterbitkan (<i>publish</i>) ke <b>Power BI service</b>, situs tempat rekanmu membukanya. Tempat menaruhnya di sana disebut workspace. Lisensi (izin pakai per orang) yang gratis, Fabric Free, hanya bisa membuat isi untuk diri sendiri. Menerbitkan ke workspace bersama dan berbagi laporan butuh lisensi Power BI Pro atau Premium Per User (PPU). Pembacanya juga butuh lisensi itu, kecuali workspace-nya ditaruh di kapasitas Fabric F64 ke atas (tenaga hitung yang disewa perusahaan; angka di belakang F menunjukkan ukurannya): di sana orang berlisensi gratis dengan peran Viewer (hanya melihat) boleh membuka laporannya.</p>
<p>Modelnya sudah kamu punya: star schema dari bab-bab pemodelan.</p>`,
        { tabel: "select 'fact_order_line' as tabel, '1 produk di 1 pesanan' as grain, count(*) as baris from dw.fact_order_line union all select 'dim_date', '1 tanggal (ditambah 1 baris belum terjadi)', count(*) from dw.dim_date union all select 'dim_customer', '1 versi pelanggan', count(*) from dw.dim_customer union all select 'dim_product', '1 produk (ditambah 1 tidak diketahui)', count(*) from dw.dim_product",
          setup: STAR, siap: SIAP, judul: "Tabel yang masuk ke semantic model", kolom: ["Tabel", "Satu baris mewakili", "Baris"] },
        `<p>Relasinya tiga, semuanya satu-ke-banyak dari dimensi ke fakta, dengan arah filter <i>Single</i>: <code>dim_date[date_key]</code> ke <code>fact_order_line[order_date_key]</code>, <code>dim_customer[customer_sk]</code> ke <code>fact_order_line[customer_sk]</code>, dan <code>dim_product[product_sk]</code> ke <code>fact_order_line[product_sk]</code>. Tulisan <code>tabel[kolom]</code> adalah cara <b>DAX</b>, bahasa rumus Power BI, menunjuk satu kolom.</p>
<aside class="kerja"><p>Sebelum membuat rumus apa pun, tulis satu angka kontrol dari gudang. Di sini: jumlah kolom <code>net_amount</code> seluruh data, 5.782.717.000 dari 28.495 baris. Kalau kartu di Power BI menunjukkan angka lain, masalahnya ada di pemuatan atau relasi.</p></aside>`,
      ],
      cek: {
        q: "Dua laporan menampilkan \"penjualan\" yang berbeda untuk bulan yang sama. Tim ingin ini tidak terulang. Usul mana yang menyentuh penyebabnya?",
        opsi: [
          { t: "Kedua laporan memakai satu semantic model", benar: true, kenapa: "Definisi penjualan ditulis sekali sebagai measure di model, lalu dipakai bersama." },
          { t: "Kedua laporan digabung menjadi satu halaman", kenapa: "Dua rumus yang berbeda tetap berbeda walaupun tampil bersebelahan." },
          { t: "Setiap laporan menulis catatan rumusnya", kenapa: "Catatan menjelaskan perbedaan, tetapi angkanya tetap dua." },
        ],
      },
      latihan: ["bi-01-01"],
    },
    {
      title: "Angka pertama: berapa nilai semua pesanan?",
      topik: "measure, sintaks DAX, SUM",
      isi: [
        `<p>Kartu pertama di laporan: nilai barang sesudah potongan, dari semua pesanan. Rumusnya satu baris:</p>
<pre>Penjualan = SUM ( fact_order_line[net_amount] )</pre>
<p>Bacanya: nama rumus, tanda sama dengan, lalu fungsi <code>SUM</code> yang menjumlah satu kolom. Rumus seperti ini disebut <b>measure</b>. Ia tidak menghasilkan kolom atau tabel baru. Ia dihitung saat sebuah visual memintanya.</p>
<p>Padanannya di SQL:</p>`,
        { setup: STAR, siap: SIAP, sql: "select sum(net_amount) as penjualan\nfrom dw.fact_order_line;", note: "5.782.717.000, sama dengan angka kontrol. Kartu berisi measure Penjualan, tanpa slicer apa pun, harus menunjukkan angka ini." },
        `<aside class="jebak"><p>Jangan memberi kartu ini nama "penjualan bersih". Di <a href="#pipe-06">bab 55</a> tim sepakat nama itu hanya untuk pesanan berstatus <code>completed</code>, dan angkanya 5.244.095.600. Tabel <code>fact_order_line</code> memuat semua pesanan, termasuk yang batal, dan tidak punya kolom status. Kalau laporan harus menampilkan penjualan bersih, kolom status dibawa dulu ke tabel fakta supaya bisa disaring.</p></aside>
<h3>Measure lain yang sekeluarga</h3>
<div class="tw"><table class="t"><tr><th>DAX</th><th>SQL</th></tr>
<tr><td><code>SUM ( fact_order_line[qty] )</code></td><td><code>sum(qty)</code></td></tr>
<tr><td><code>AVERAGE ( fact_order_line[net_amount] )</code></td><td><code>avg(net_amount)</code></td></tr>
<tr><td><code>MIN</code>, <code>MAX</code></td><td><code>min</code>, <code>max</code></td></tr>
<tr><td><code>COUNTROWS ( fact_order_line )</code></td><td><code>count(*)</code></td></tr>
<tr><td><code>DISTINCTCOUNT ( fact_order_line[order_id] )</code></td><td><code>count(distinct order_id)</code></td></tr></table></div>`,
        { setup: STAR, siap: SIAP, sql: "select sum(qty) as barang,\n       count(*) as baris,\n       count(distinct order_id) as pesanan,\n       round(avg(net_amount)) as rata_per_baris\nfrom dw.fact_order_line;", note: "41.206 barang, 28.495 baris, 12.007 pesanan. Rata-rata per baris bukan rata-rata per pesanan, karena grain tabel ini baris produk." },
        `<p>Kamu juga bisa menyeret kolom <code>net_amount</code> langsung ke visual, dan Power BI menjumlahkannya sendiri (disebut <i>implicit measure</i>). Menulis measure sendiri (<i>explicit measure</i>) lebih aman untuk tim: namanya jelas, rumusnya bisa dibaca, dan bisa dipakai di rumus lain dengan menulis <code>[Penjualan]</code>.</p>
<aside class="jebak"><p>Kebiasaan penulisan: kolom selalu dengan nama tabel, <code>fact_order_line[net_amount]</code>, sedangkan measure tanpa nama tabel, <code>[Penjualan]</code>. Dengan begitu pembaca rumus langsung tahu mana yang kolom.</p></aside>`,
      ],
      cek: {
        q: "Direktur minta rata-rata nilai per pesanan. Rekanmu menulis <code>AVERAGE ( fact_order_line[net_amount] )</code>. Apa yang sebenarnya ia hitung?",
        opsi: [
          { t: "Rata-rata nilai per baris produk", benar: true, kenapa: "Satu baris fakta adalah satu produk di satu pesanan. Per pesanan berarti jumlah penjualan dibagi jumlah pesanan berbeda." },
          { t: "Rata-rata nilai per pesanan pelanggan", kenapa: "AVERAGE tidak tahu soal pesanan. Ia merata-ratakan setiap baris tabel yang tersaring." },
          { t: "Rata-rata nilai per pelanggan unik", kenapa: "Tidak ada pelanggan di rumus itu. Yang dirata-rata adalah isi satu kolom per baris." },
        ],
      },
      latihan: ["bi-01-02"],
    },
    {
      title: "Kenapa satu rumus memberi angka berbeda di setiap baris?",
      topik: "filter context",
      isi: [
        `<p>Kamu menaruh <code>dim_customer[island]</code> di baris tabel, lalu measure <code>[Penjualan]</code> di kolom nilainya. Rumusnya tidak diubah, tetapi setiap baris berisi angka lain:</p>`,
        { setup: STAR, siap: SIAP, sql: "select c.island, sum(f.net_amount) as penjualan\nfrom dw.fact_order_line as f\njoin dw.dim_customer as c on c.customer_sk = f.customer_sk\ngroup by c.island\norder by c.island;", note: "Tujuh pulau, tujuh angka. Jawa 3.953.479.800, Papua 64.488.600. Jumlah ketujuhnya kembali ke 5.782.717.000." },
        `<p>Sebelum menghitung sel baris Jawa, Power BI memasang filter <code>island = "Jawa"</code>. Filter itu mengalir lewat relasi ke tabel fakta, baru <code>SUM</code> bekerja atas baris yang tersisa. Kumpulan filter yang sedang berlaku saat rumus dihitung disebut <b>filter context</b>. Setiap sel punya filter context sendiri.</p>
<p>Sumbernya bisa banyak sekaligus: baris dan kolom visual, slicer, filter halaman, klik pada visual lain, keamanan baris, dan <code>CALCULATE</code>. Semuanya digabung dengan AND.</p>`,
        { judul: "Sel yang sama, filter context yang makin sempit", banding: [
          { nama: "Kartu total", setup: STAR, siap: SIAP, sql: "select sum(net_amount) as penjualan\nfrom dw.fact_order_line;", t: "<p>Tidak ada filter. Semua 28.495 baris fakta dijumlah.</p>" },
          { nama: "Baris Jawa", setup: STAR, siap: SIAP, sql: "select sum(f.net_amount) as penjualan\nfrom dw.fact_order_line as f\njoin dw.dim_customer as c on c.customer_sk = f.customer_sk\nwhere c.island = 'Jawa';", t: "<p>Satu filter dari baris visual: 3.953.479.800.</p>" },
          { nama: "Baris Jawa + slicer 2025", setup: STAR, siap: SIAP, sql: "select sum(f.net_amount) as penjualan\nfrom dw.fact_order_line as f\njoin dw.dim_customer as c on c.customer_sk = f.customer_sk\njoin dw.dim_date as d on d.date_key = f.order_date_key\nwhere c.island = 'Jawa'\n  and d.year = 2025;", t: "<p>Dua filter dari dua dimensi: 1.844.478.500. Measure-nya tetap <code>SUM ( fact_order_line[net_amount] )</code>.</p>" },
        ] },
        `<p>Cara membaca angka aneh: tanyakan dulu filter apa yang berlaku di sel itu, lalu tulis query SQL dengan <code>where</code> yang sama. Kalau dua angka berbeda, salah satu filternya tidak sampai ke tabel fakta, biasanya karena relasi hilang atau arahnya tidak mengizinkan.</p>
<p>Baris <b>Total</b> di bawah tabel juga punya filter context sendiri, yaitu tanpa filter pulau. Ia bukan hasil menjumlah sel di atasnya. Untuk <code>SUM</code> hasilnya kebetulan sama. Untuk hitungan unik tidak: satu pesanan bisa berisi beberapa kategori, sehingga jumlah pesanan per kategori tidak bisa dijumlah menjadi jumlah pesanan seluruhnya.</p>`,
        { setup: STAR, siap: SIAP, sql: "select sum(pesanan) as jumlah_semua_baris,\n       (select count(distinct order_id) from dw.fact_order_line) as total_sebenarnya\nfrom (select p.parent_category_name, count(distinct f.order_id) as pesanan\n      from dw.fact_order_line as f\n      join dw.dim_product as p on p.product_sk = f.product_sk\n      group by p.parent_category_name) as per_kategori;", note: "Menjumlah tujuh sel memberi 25.020, padahal pesanannya hanya 12.007. Baris Total di Power BI menunjukkan 12.007." },
      ],
      cek: {
        q: "Tabel berisi kategori induk dengan measure <code>DISTINCTCOUNT ( fact_order_line[order_id] )</code>. Dari mana angka di baris Total?",
        opsi: [
          { t: "Dihitung ulang tanpa filter kategori", benar: true, kenapa: "Total adalah sel dengan filter context sendiri, jadi measure dijalankan lagi atas semua baris." },
          { t: "Dijumlah dari tujuh baris di atasnya", kenapa: "Power BI tidak menjumlah sel. Kalau begitu, pesanan dengan dua kategori akan terhitung dua kali." },
          { t: "Diambil dari baris kategori terbesar", kenapa: "Tidak ada aturan seperti itu. Setiap sel menjalankan measure dengan filternya sendiri." },
        ],
      },
      latihan: ["bi-01-03", "bi-01-04"],
    },
    {
      title: "Jumlah kali harga: kenapa SUM tidak cukup?",
      topik: "row context, SUMX",
      isi: [
        `<p>Sumber aplikasi tidak menyimpan nilai baris. Yang ada hanya jumlah barang dan harga satuan. Di SQL kamu menulis <code>sum(qty * unit_price)</code>. Di DAX, <code>SUM</code> hanya menerima satu nama kolom, sehingga <code>SUM ( a[qty] * a[unit_price] )</code> ditolak.</p>
<p>Fungsi yang tepat adalah <code>SUMX</code>. Ia menerima sebuah tabel dan sebuah rumus, menghitung rumus itu di setiap baris, lalu menjumlah hasilnya:</p>
<pre>Nilai Bersih =
    SUMX (
        fact_order_line,
        fact_order_line[gross_amount] - fact_order_line[discount]
    )</pre>
<p>Lihat dua baris pesanan 104493 dulu, satu-satunya pesanan Sabtu yang mendapat potongan:</p>`,
        { judul: "Cara SUMX bekerja pada pesanan 104493", langkah: [
          { t: "<p>Filter context menyisakan baris pesanan 104493. Ada dua baris.</p>", tabel: "select line_no, qty * unit_price as gross_amount, discount from app.order_items where order_id = 104493 order by line_no" },
          { t: "<p>Baris 1 dikerjakan: 547.800 dikurangi 27.400 = 520.400. Saat itu rumus hanya \"melihat\" baris 1.</p>" },
          { t: "<p>Baris 2 dikerjakan: 206.700 dikurangi 0 = 206.700.</p>" },
          { t: "<p>Kedua hasil dijumlah: 727.100.</p>" },
        ] },
        `<p>"Baris yang sedang dikerjakan" itu disebut <b>row context</b>. Ia ada di fungsi yang berjalan baris demi baris (<code>SUMX</code>, <code>AVERAGEX</code>, <code>MINX</code>, <code>MAXX</code>, <code>FILTER</code>) dan di calculated column. Fungsi semacam ini disebut <i>iterator</i>.</p>`,
        { setup: STAR, siap: SIAP, sql: "select sum(gross_amount - discount) as nilai_bersih,\n       sum(net_amount) as kolom_net,\n       sum(gross_amount) as kotor,\n       sum(discount) as potongan\nfrom dw.fact_order_line;", note: "SQL menghitung ekspresi di setiap baris lalu menjumlah, sama dengan SUMX: 5.858.073.400 dikurangi 75.356.400 = 5.782.717.000, persis isi kolom net_amount." },
        `<h3>Row context tidak menyaring</h3>
<p>Row context hanya memberi nilai kolom dari satu baris. Ia tidak membuang baris lain. Kalau di dalam <code>SUMX</code> kamu menulis <code>SUM ( fact_order_line[discount] )</code>, hasilnya total potongan seluruh baris yang lolos filter context, diulang di setiap baris, lalu dijumlah. Angkanya menjadi berlipat-lipat.</p>
<div class="tw"><table class="t"><tr><th></th><th>Filter context</th><th>Row context</th></tr>
<tr><td>Artinya</td><td>Baris mana yang ikut dihitung</td><td>Baris mana yang sedang dibaca</td></tr>
<tr><td>Dibuat oleh</td><td>Visual, slicer, CALCULATE, keamanan baris</td><td>Iterator dan calculated column</td></tr>
<tr><td>Padanan SQL</td><td><code>WHERE</code></td><td>Ekspresi per baris di dalam <code>SELECT</code></td></tr>
<tr><td>Ikut lewat relasi?</td><td>Ya</td><td>Tidak, harus diminta dengan <code>RELATED</code></td></tr></table></div>`,
      ],
      cek: {
        q: "Di atas dua baris pesanan 104493, apa hasil <code>SUMX ( fact_order_line, SUM ( fact_order_line[discount] ) )</code> saat filter context menyisakan pesanan itu?",
        opsi: [
          { t: "54.800", benar: true, kenapa: "SUM di dalam iterator tetap menjumlah semua baris yang tersaring (27.400), dan itu diulang dua kali." },
          { t: "27.400", kenapa: "Itu hasil kalau SUM hanya melihat baris yang sedang dikerjakan. Row context tidak menyaring." },
          { t: "0", kenapa: "Baris kedua memang berpotongan nol, tetapi SUM tidak membaca baris demi baris." },
        ],
      },
      latihan: ["bi-01-05"],
    },
    {
      title: "Kolom baru di tabel, atau measure?",
      topik: "calculated column, RELATED",
      isi: [
        `<p>Tim penjualan minta slicer "ukuran transaksi": besar atau kecil, dengan batas 300.000 per baris. Slicer butuh nilai yang sudah ada di tiap baris, jadi kali ini kamu membuat <b>calculated column</b> (kolom terhitung):</p>
<pre>-- calculated column di tabel fact_order_line
Ukuran = IF ( fact_order_line[net_amount] >= 300000, "Besar", "Kecil" )</pre>
<p>Rumus itu dihitung sekali untuk setiap baris, dalam row context. Padanannya di SQL:</p>`,
        { setup: STAR, siap: SIAP, sql: "select case when net_amount >= 300000 then 'Besar' else 'Kecil' end as ukuran,\n       count(*) as baris,\n       sum(net_amount) as penjualan\nfrom dw.fact_order_line\ngroup by 1\norder by 1;", note: "Kolom Ukuran dipakai untuk mengelompokkan, measure Penjualan untuk mengisi angkanya. Keduanya bekerja sama." },
        `<h3>Mengambil kolom dari tabel lain</h3>
<p>Row context tidak ikut menyeberang relasi dengan sendirinya. Untuk membawa nama kategori dari <code>dim_product</code> ke baris fakta, pakai <code>RELATED</code>, yang mengikuti relasi banyak-ke-satu:</p>
<pre>Kategori Induk = RELATED ( dim_product[parent_category_name] )</pre>
<p>Di SQL itu JOIN. Contoh ini hanya untuk mengenal fungsinya: di star schema, mengelompokkan langsung dengan kolom dimensi lebih baik daripada menyalinnya ke fakta.</p>
<h3>Kapan memakai yang mana</h3>
<div class="tw"><table class="t"><tr><th></th><th>Calculated column</th><th>Measure</th></tr>
<tr><td>Dihitung</td><td>Saat data dimuat ulang (model Import)</td><td>Saat visual bertanya</td></tr>
<tr><td>Disimpan?</td><td>Ya, menambah ukuran model</td><td>Tidak</td></tr>
<tr><td>Ikut slicer?</td><td>Tidak, nilainya sudah tetap</td><td>Ya</td></tr>
<tr><td>Bisa jadi slicer atau sumbu grafik?</td><td>Ya</td><td>Tidak</td></tr>
<tr><td>Contoh</td><td>Ukuran, label kota dan provinsi</td><td>Penjualan, persen potongan</td></tr></table></div>
<p>Calculated column di model Import dihitung dan disimpan, sehingga memperlambat refresh dan memakan memori. Di DirectQuery ia dihitung saat query. Sejak Power BI menambahkan pengaturan <i>Expression Context</i>, sebuah kolom juga bisa diatur <i>User Context</i> supaya nilainya dihitung saat query menurut orang yang membuka. Bawaannya <i>Standard</i>.</p>
<p>Untuk data engineer ada pilihan ketiga yang sering paling baik: buat kolomnya di gudang data atau di Power Query, sebelum masuk model. Rumusnya satu tempat, dan alat lain ikut memakainya.</p>`,
      ],
      cek: {
        q: "Kartu \"persen potongan\" harus berubah mengikuti slicer bulan dan pulau. Mana yang kamu buat?",
        opsi: [
          { t: "Measure", benar: true, kenapa: "Measure dihitung sesudah filter berlaku, jadi angkanya mengikuti slicer." },
          { t: "Calculated column", kenapa: "Nilainya sudah ditetapkan saat refresh, sebelum ada slicer. Menjumlah persen per baris juga salah." },
          { t: "Tabel baru", kenapa: "Tabel hasil juga dihitung saat refresh dan tidak mengikuti pilihan pembaca." },
        ],
      },
      latihan: ["bi-01-06"],
    },
    {
      title: "Persen potongan, dan pembagi yang bisa nol",
      topik: "DIVIDE, BLANK",
      isi: [
        `<p>Keuangan minta persen potongan per kategori. Rasio dihitung sebagai jumlah dibagi jumlah, seperti yang sudah kamu buktikan di <a href="#model-07">bab model untuk BI</a>:</p>
<pre>Persen Potongan =
    DIVIDE (
        SUM ( fact_order_line[discount] ),
        SUM ( fact_order_line[gross_amount] )
    )</pre>
<p><code>DIVIDE ( pembilang, pembagi, [hasil kalau pembagi nol] )</code> membagi dua angka. Kalau pembaginya nol, hasilnya <b>BLANK</b>, yaitu nilai kosong di DAX, bukan error. Argumen ketiga boleh diisi dengan nilai pengganti, tetapi harus konstanta, misalnya <code>0</code>.</p>`,
        { setup: STAR, siap: SIAP, sql: "select p.parent_category_name as kategori,\n       round(100 * sum(f.discount) / nullif(sum(f.gross_amount), 0), 2) as persen_potongan\nfrom dw.fact_order_line as f\njoin dw.dim_product as p on p.product_sk = f.product_sk\ngroup by p.parent_category_name\norder by p.parent_category_name;", note: "Antara 1,20% (Audio) dan 1,43% (Kesehatan &amp; Kecantikan). nullif(pembagi, 0) mengubah pembagi nol menjadi NULL, sehingga hasilnya kosong seperti DIVIDE." },
        `<p>Kenapa mengembalikan kosong, bukan nol? Visual tabel menyembunyikan baris yang semua measure-nya BLANK. Kalau kamu mengisi argumen ketiga dengan 0, setiap kombinasi yang tidak punya penjualan akan muncul dengan "0%", dan pembaca mengira ada penjualan tanpa potongan. Isi 0 hanya kalau nol memang jawaban yang benar.</p>
<p>BLANK juga tidak persis sama dengan NULL di SQL. Dalam perbandingan <code>=</code>, DAX bisa memperlakukan BLANK sebagai nol, sedangkan perbandingan dengan NULL di SQL menghasilkan tidak diketahui. Untuk menguji kekosongan, pakai <code>ISBLANK</code>.</p>
<h3>Measure di atas measure</h3>
<p>Nilai rata-rata per pesanan memakai measure yang sudah ada:</p>
<pre>Jumlah Pesanan = DISTINCTCOUNT ( fact_order_line[order_id] )
Rata-rata per Pesanan = DIVIDE ( [Penjualan], [Jumlah Pesanan] )</pre>`,
        { setup: STAR, siap: SIAP, sql: "select round(sum(net_amount) / nullif(count(distinct order_id), 0)) as rata_per_pesanan,\n       round(avg(net_amount)) as rata_per_baris\nfrom dw.fact_order_line;", note: "481.612 per pesanan, jauh di atas rata-rata per baris, karena satu pesanan bisa berisi beberapa baris." },
      ],
      cek: {
        q: "Visual per produk memakai <code>DIVIDE ( [Potongan], [Kotor], 0 )</code>. Produk yang tidak terjual di bulan terpilih muncul semua. Kenapa?",
        opsi: [
          { t: "Angka 0 bukan BLANK, jadi barisnya tetap tampil", benar: true, kenapa: "Baris disembunyikan hanya kalau semua measure-nya kosong. Hapus argumen ketiga." },
          { t: "DIVIDE mengabaikan slicer bulan di visual itu", kenapa: "DIVIDE mengikuti filter context seperti rumus lain. Yang berbeda hanya hasil saat pembaginya nol." },
          { t: "Relasi ke produk harus dibuat dua arah dulu", kenapa: "Produk tampil karena measure-nya punya nilai, bukan karena arah relasinya." },
        ],
      },
      latihan: ["bi-01-07"],
    },
    {
      title: "Penjualan Jawa di setiap baris: apa yang dilakukan CALCULATE?",
      topik: "CALCULATE, KEEPFILTERS",
      isi: [
        `<p>Manajer penjualan ingin setiap pulau dibandingkan dengan Jawa, pasar terbesar. Jadi di setiap baris harus ada angka Jawa. Kamu menulis:</p>
<pre>Penjualan Jawa =
    CALCULATE ( [Penjualan], dim_customer[island] = "Jawa" )</pre>
<p><code>CALCULATE ( rumus, filter1, filter2, ... )</code> menghitung rumus pertama di filter context yang sudah diubah. Aturannya dua:</p>
<ul><li>Kalau kolom yang kamu filter <b>belum</b> tersaring, filternya ditambahkan.</li>
<li>Kalau kolom itu <b>sudah</b> tersaring, filter lama <b>diganti</b>.</li></ul>
<p>Di baris Papua, filter <code>island = "Papua"</code> dibuang dan diganti <code>island = "Jawa"</code>. Di SQL, angka yang tidak ikut kelompok luar ditulis sebagai subquery tersendiri:</p>`,
        { setup: STAR, siap: SIAP, sql: "select c.island,\n       sum(f.net_amount) as penjualan,\n       (select sum(f2.net_amount)\n        from dw.fact_order_line as f2\n        join dw.dim_customer as c2 on c2.customer_sk = f2.customer_sk\n        where c2.island = 'Jawa') as penjualan_jawa\nfrom dw.fact_order_line as f\njoin dw.dim_customer as c on c.customer_sk = f.customer_sk\ngroup by c.island\norder by c.island;", note: "Kolom penjualan_jawa berisi 3.953.479.800 di ketujuh baris." },
        `<h3>Menambah, bukan mengganti</h3>
<p>Bungkus filternya dengan <code>KEEPFILTERS</code> kalau filter lama harus dipertahankan:</p>
<pre>Hanya Jawa =
    CALCULATE ( [Penjualan], KEEPFILTERS ( dim_customer[island] = "Jawa" ) )</pre>
<p>Sekarang di baris Papua berlaku <code>island = "Papua"</code> dan <code>island = "Jawa"</code> sekaligus. Tidak ada baris yang cocok, jadi selnya kosong. Di SQL, itu <code>filter</code> di dalam agregasi:</p>`,
        { setup: STAR, siap: SIAP, sql: "select c.island,\n       sum(f.net_amount) filter (where c.island = 'Jawa') as hanya_jawa\nfrom dw.fact_order_line as f\njoin dw.dim_customer as c on c.customer_sk = f.customer_sk\ngroup by c.island\norder by c.island;", note: "Hanya baris Jawa yang berisi angka." },
        `<p>Beberapa filter di satu <code>CALCULATE</code> digabung dengan AND. Filter yang ditulis langsung sebagai syarat, seperti <code>dim_customer[island] = "Jawa"</code>, hanya boleh menyebut kolom dari satu tabel, dan tidak boleh memanggil measure. Untuk syarat yang lebih rumit, misalnya "baris yang nilainya di atas rata-rata", berikan sebuah tabel hasil <code>FILTER ( tabel, syarat )</code>.</p>`,
      ],
      cek: {
        q: "Slicer pulau sedang memilih Sumatera. Kartu <code>CALCULATE ( [Penjualan], dim_customer[island] = \"Bali\" )</code> menunjukkan angka apa?",
        opsi: [
          { t: "Penjualan Bali", benar: true, kenapa: "Slicer dan rumus menyaring kolom yang sama, jadi filter slicer diganti." },
          { t: "Penjualan Sumatera", kenapa: "Filter di dalam CALCULATE menang atas filter luar pada kolom yang sama." },
          { t: "Kosong", kenapa: "Itu yang terjadi kalau filternya dibungkus KEEPFILTERS." },
        ],
      },
      latihan: ["bi-01-08"],
    },
    {
      title: "Berapa persen sumbangan tiap pulau?",
      topik: "REMOVEFILTERS, ALL, VAR",
      isi: [
        `<p>Kalau <code>CALCULATE</code> bisa mengganti filter, ia juga bisa membuangnya. Itu yang dibutuhkan untuk persen dari total: penyebutnya harus angka semua pulau, walaupun selnya ada di baris satu pulau.</p>
<pre>Pangsa Pulau =
    VAR Sebagian = [Penjualan]
    VAR Semua =
        CALCULATE ( [Penjualan], REMOVEFILTERS ( dim_customer[island] ) )
    RETURN
        DIVIDE ( Sebagian, Semua )</pre>
<p><code>REMOVEFILTERS</code> membuang filter dari kolom atau tabel yang disebut. <code>VAR</code> memberi nama pada hasil antara, dan <code>RETURN</code> menyebut hasil akhirnya. Rumusnya lebih mudah dibaca, dan hasil yang dipakai dua kali cukup dihitung sekali.</p>
<p>Di SQL, padanannya window function atas hasil kelompok:</p>`,
        { setup: STAR, siap: SIAP, sql: "select c.island,\n       sum(f.net_amount) as penjualan,\n       round(100 * sum(f.net_amount) / sum(sum(f.net_amount)) over (), 1) as pangsa\nfrom dw.fact_order_line as f\njoin dw.dim_customer as c on c.customer_sk = f.customer_sk\ngroup by c.island\norder by penjualan desc;", note: "Jawa 68,4%. over () tanpa isi berarti seluruh baris hasil, setara dengan membuang filter pulau." },
        `<h3>Membuang yang mana?</h3>
<div class="tw"><table class="t"><tr><th>Ditulis</th><th>Yang dibuang</th><th>Slicer tahun masih berlaku?</th></tr>
<tr><td><code>REMOVEFILTERS ( dim_customer[island] )</code></td><td>Filter di kolom pulau saja</td><td>Ya</td></tr>
<tr><td><code>REMOVEFILTERS ( dim_customer )</code></td><td>Semua filter di tabel pelanggan</td><td>Ya, tahun ada di dim_date</td></tr>
<tr><td><code>REMOVEFILTERS ()</code></td><td>Semua filter</td><td>Tidak</td></tr></table></div>
<p>Di kode lama kamu akan menemui <code>ALL</code> untuk hal yang sama. <code>ALL</code> bisa berperan dua: pembuang filter di dalam <code>CALCULATE</code>, atau fungsi yang mengembalikan seluruh isi tabel. <code>REMOVEFILTERS</code> hanya yang pertama, sehingga maksudnya lebih jelas.</p>
<aside class="jebak"><p>Variabel dihitung di filter context tempat ia ditulis, lalu nilainya tetap. <code>CALCULATE ( Sebagian, ... )</code> tidak menghitung ulang <code>Sebagian</code> dengan filter baru, sehingga angkanya tidak berubah. Kalau perlu dihitung ulang, tulis nama measure-nya.</p></aside>`,
      ],
      cek: {
        q: "Rekanmu menulis <code>VAR X = [Penjualan]</code> lalu <code>RETURN CALCULATE ( X, REMOVEFILTERS () )</code>. Di baris Bali, apa hasilnya?",
        opsi: [
          { t: "Penjualan Bali", benar: true, kenapa: "X sudah dihitung sebelum CALCULATE bekerja. Nilai jadi tidak bisa disaring ulang." },
          { t: "Penjualan seluruh pulau", kenapa: "Itu hasil kalau yang ditulis di dalam CALCULATE adalah [Penjualan], bukan variabelnya." },
          { t: "Kosong", kenapa: "Variabelnya berisi angka, dan CALCULATE mengembalikan angka itu." },
        ],
      },
      latihan: ["bi-01-09"],
    },
    {
      title: "Total per pelanggan di kolom: kenapa semua baris berisi angka sama?",
      topik: "context transition",
      isi: [
        `<p>Kamu ingin menandai pelanggan besar, jadi di <code>dim_customer</code> kamu menambah calculated column:</p>
<pre>Total Belanja = SUM ( fact_order_line[net_amount] )</pre>
<p>Hasilnya 5.782.717.000 di setiap baris. Penyebabnya sudah kamu kenal: calculated column punya row context, dan row context tidak menyaring. <code>SUM</code> melihat seluruh tabel fakta.</p>
<p>Perbaikannya cukup membungkusnya:</p>
<pre>Total Belanja = CALCULATE ( SUM ( fact_order_line[net_amount] ) )</pre>
<p><code>CALCULATE</code> tanpa filter pun mengubah row context menjadi filter context: nilai semua kolom di baris pelanggan itu menjadi filter, lalu filter itu mengalir lewat relasi ke tabel fakta. Perubahan ini disebut <b>context transition</b>.</p>
<p>Di SQL, bedanya persis antara subquery yang tidak menyebut baris luar dan yang menyebutnya. Lihat delapan pembeli Sabtu:</p>`,
        { setup: STAR, siap: SIAP, sql: "select c.full_name,\n       (select sum(net_amount) from dw.fact_order_line) as tanpa_calculate,\n       (select sum(f.net_amount) from dw.fact_order_line as f\n        where f.customer_sk = c.customer_sk) as dengan_calculate\nfrom dw.dim_customer as c\nwhere c.customer_sk in (select customer_sk from dw.fact_order_line\n                        where order_id between 104487 and 104494)\norder by c.full_name;", note: "Kolom kedua sama di semua baris. Kolom ketiga total milik versi pelanggan itu saja, karena dimensinya SCD tipe 2: orang yang pindah kota punya lebih dari satu baris." },
        `<h3>Measure selalu membawa CALCULATE</h3>
<p>Setiap kali kamu memanggil sebuah measure di dalam row context, context transition terjadi sendiri. Jadi <code>Total Belanja = [Penjualan]</code> di calculated column sudah memberi angka per pelanggan. Ini juga yang membuat iterator atas dimensi berguna:</p>
<pre>Rata-rata per Pelanggan =
    AVERAGEX ( dim_customer, [Penjualan] )</pre>
<p>Baca: untuk setiap baris pelanggan, hitung penjualannya, lalu rata-ratakan. Baris yang hasilnya BLANK tidak ikut dirata-rata.</p>`,
        { setup: STAR, siap: SIAP, sql: "select round(avg(total)) as rata_per_versi_pelanggan,\n       count(*) as versi_yang_pernah_beli\nfrom (select customer_sk, sum(net_amount) as total\n      from dw.fact_order_line\n      group by customer_sk) as per_pelanggan;", note: "GROUP BY hanya membuat kelompok untuk versi pelanggan yang punya pembelian, sama seperti BLANK yang dilewati AVERAGEX." },
        `<aside class="jebak"><p>Context transition menyaring dengan semua kolom baris itu. Kalau tabelnya punya dua baris yang isinya persis sama, keduanya ikut tersaring bersama dan angkanya terhitung dobel. Dimensi dengan kunci unik aman.</p></aside>`,
      ],
      cek: {
        q: "Di calculated column <code>dim_product</code>, mana yang memberi jumlah barang terjual untuk tiap produk?",
        opsi: [
          { t: "<code>CALCULATE ( SUM ( fact_order_line[qty] ) )</code>", benar: true, kenapa: "Context transition menjadikan baris produk sebagai filter yang sampai ke tabel fakta." },
          { t: "<code>SUM ( fact_order_line[qty] )</code>", kenapa: "Tanpa transisi, setiap produk mendapat total seluruh barang." },
          { t: "<code>RELATED ( fact_order_line[qty] )</code>", kenapa: "RELATED mengikuti relasi ke sisi satu. Fakta ada di sisi banyak." },
        ],
      },
      latihan: ["bi-01-10"],
    },
    {
      title: "Tabel tanggal disiapkan sebelum membandingkan tahun",
      topik: "tabel tanggal, Mark as date table, Sort by column",
      isi: [
        `<p>Permintaan manajer menyebut tahun lalu. Fungsi DAX yang menggeser periode, disebut <i>time intelligence</i>, butuh sebuah <b>tabel tanggal</b>: satu baris per hari, tanpa hari yang bolong.</p>
<p>Power BI bisa membuat tabel tanggal tersembunyi sendiri (<i>auto date/time</i>). Banyak tim memilih membawa dimensi tanggalnya sendiri, supaya tahun fiskal dan hari libur ikut. Versi klasik time intelligence mewajibkan tabel itu ditandai: klik kanan tabelnya, pilih <b>Mark as date table</b>, lalu pilih kolom tanggalnya. Saat menandai, Power BI memeriksa bahwa kolom itu unik, tanpa nilai kosong, dan bersambung. Kalau tipenya Date/Time, jam di setiap barisnya harus sama.</p>
<p><code>dim_date</code> kita punya satu baris tambahan bertanggal 9999-12-31 untuk "belum terjadi". Baris itu membuat kalender bolong, seperti yang kamu temukan di bab model untuk BI. Saring di sumber yang dimuat:</p>`,
        { setup: STAR, siap: SIAP, sql: "select count(*) as baris,\n       count(distinct full_date) as tanggal_unik,\n       max(full_date) - min(full_date) + 1 as hari_dalam_rentang\nfrom dw.dim_date\nwhere date_key <> -1;", note: "731 baris, 731 tanggal berbeda, dan rentangnya 731 hari. Ketiganya sama, jadi tidak ada yang dobel atau bolong." },
        `<p>Kalau sumbermu tidak punya dimensi tanggal, DAX bisa membuat tabel terhitung. <code>CALENDAR ( awal, akhir )</code> mengembalikan satu kolom <code>Date</code> berisi semua tanggal di antara keduanya:</p>
<pre>Tanggal = CALENDAR ( DATE ( 2024, 1, 1 ), DATE ( 2025, 12, 31 ) )</pre>
<h3>Bulan yang urut abjad</h3>
<p>Teks diurutkan menurut abjad, sehingga sumbu bulan bisa tampil April, August, December. Pilih kolom <code>month_name</code>, lalu <b>Column tools &gt; Sort by column &gt; month</b>. Kolom pengurut harus punya tepat satu nilai untuk setiap nama bulan. Kolom <code>month</code> (1 sampai 12) memenuhinya.</p>
<aside class="kerja"><p>Power BI punya dua gaya time intelligence: klasik (yang dipakai di bab ini) dan berbasis kalender (<i>calendar-based</i>), yang di dokumentasi masih ditautkan sebagai preview dan tidak selalu mewajibkan penandaan. Tanyakan gaya mana yang dipakai tim sebelum mengubah model mereka.</p></aside>`,
      ],
      cek: {
        q: "Tabel tanggal rekanmu dimulai 1 Januari 2024, tetapi hari Minggu dibuang karena gudang tidak mengirim. Apa yang terjadi saat ditandai?",
        opsi: [
          { t: "Ditolak karena tanggalnya tidak bersambung", benar: true, kenapa: "Syaratnya semua hari ada, walaupun hari itu tanpa transaksi." },
          { t: "Diterima karena setiap tanggalnya unik", kenapa: "Unik hanya satu dari beberapa pemeriksaan. Loncatan antarhari juga diperiksa." },
          { t: "Diterima, lalu hari Minggu diisi nol", kenapa: "Penandaan hanya memeriksa. Ia tidak menambah baris." },
        ],
      },
      latihan: ["bi-01-11"],
    },
    {
      title: "Naik atau turun dibanding tahun lalu?",
      topik: "TOTALYTD, SAMEPERIODLASTYEAR",
      isi: [
        `<p>Sekarang dua measure yang diminta:</p>
<pre>Penjualan YTD =
    TOTALYTD ( [Penjualan], dim_date[full_date] )

Penjualan Tahun Lalu =
    CALCULATE ( [Penjualan], SAMEPERIODLASTYEAR ( dim_date[full_date] ) )

Pertumbuhan =
    VAR Lalu = [Penjualan Tahun Lalu]
    RETURN DIVIDE ( [Penjualan] - Lalu, Lalu )</pre>
<p><code>TOTALYTD</code> menjumlah dari awal tahun sampai tanggal terakhir di filter context (<i>year to date</i>). <code>SAMEPERIODLASTYEAR</code> mengembalikan daftar tanggal yang sama setahun sebelumnya, setara <code>DATEADD ( tanggal, -1, YEAR )</code> yang menggeser tanggal mundur satu tahun, lalu <code>CALCULATE</code> memakainya sebagai filter.</p>`,
        { setup: STAR, siap: SIAP, sql: "with bulanan as (\n  select d.year, d.month, sum(f.net_amount) as penjualan\n  from dw.fact_order_line as f\n  join dw.dim_date as d on d.date_key = f.order_date_key\n  group by d.year, d.month\n)\nselect k.month,\n       k.penjualan,\n       l.penjualan as tahun_lalu,\n       sum(k.penjualan) over (order by k.month) as ytd,\n       round(100 * (k.penjualan - l.penjualan) / nullif(l.penjualan, 0), 1) as tumbuh_persen\nfrom bulanan as k\nleft join bulanan as l on l.year = k.year - 1 and l.month = k.month\nwhere k.year = 2025\norder by k.month;", note: "Januari sampai Oktober 2025, karena data berhenti 31 Oktober 2025. YTD bulan Oktober adalah 2.687.797.900." },
        `<h3>Jebakan tahun yang belum selesai</h3>
<p>Kartu yang hanya disaring <code>tahun = 2025</code> membandingkan 2025 dengan seluruh 2024, termasuk November dan Desember, karena tabel tanggalnya memang sampai akhir 2025. Padahal penjualan 2025 baru ada sampai Oktober.</p>`,
        { judul: "Pertumbuhan 2025, dua cara membandingkan", banding: [
          { nama: "Setahun penuh", setup: STAR, siap: SIAP, sql: "with t as (\n  select sum(f.net_amount) filter (where d.year = 2025) as ini,\n         sum(f.net_amount) filter (where d.year = 2024) as lalu\n  from dw.fact_order_line as f\n  join dw.dim_date as d on d.date_key = f.order_date_key\n)\nselect ini, lalu, round(100 * (ini - lalu) / lalu, 1) as persen\nfrom t;", t: "<p>Turun 13,2%. Sepuluh bulan dibandingkan dengan dua belas bulan.</p>" },
          { nama: "Periode setara", setup: STAR, siap: SIAP, sql: "with t as (\n  select sum(f.net_amount) filter (where d.year = 2025) as ini,\n         sum(f.net_amount) filter (where d.full_date between date '2024-01-01'\n                                                     and date '2024-10-31') as lalu\n  from dw.fact_order_line as f\n  join dw.dim_date as d on d.date_key = f.order_date_key\n)\nselect ini, lalu, round(100 * (ini - lalu) / lalu, 1) as persen\nfrom t;", t: "<p>Naik 8,0%. Januari sampai Oktober lawan Januari sampai Oktober.</p>" },
        ] },
        `<p>Cara membetulkannya di DAX: beri visual atau slicer rentang tanggal yang berakhir di data terakhir, atau buat kolom penanda di dimensi tanggal (misalnya <code>sudah_ada_data</code>) lalu saring dengan itu.</p>
<p>Dua catatan lagi. <code>TOTALYTD</code> menganggap tahun berakhir 31 Desember, dan argumen terakhirnya bisa diganti untuk tahun fiskal, misalnya <code>"6/30"</code>. Kalau pilihan tanggalmu memuat dua hari terakhir sebuah bulan, <code>SAMEPERIODLASTYEAR</code> memperluasnya sampai akhir bulan di tahun sebelumnya, sehingga Februari tahun kabisat ikut sampai tanggal 29. Satu batas lagi: <code>TOTALYTD</code> tidak didukung di calculated column atau aturan keamanan baris pada model DirectQuery.</p>`,
      ],
      cek: {
        q: "Kartu <code>Penjualan Tahun Lalu</code> untuk slicer tahun 2024 kosong. Data pertama 1 Januari 2024. Apa artinya?",
        opsi: [
          { t: "Tidak ada data 2023, jadi kosong memang benar", benar: true, kenapa: "Jangan diganti nol, karena nol berarti toko buka tetapi tidak menjual." },
          { t: "SAMEPERIODLASTYEAR hanya jalan per bulan", kenapa: "Ia bekerja untuk pilihan hari, bulan, kuartal, maupun tahun." },
          { t: "Tabel tanggalnya harus mulai dari 2025", kenapa: "Memotong kalender justru menghilangkan periode pembanding." },
        ],
      },
      latihan: ["bi-01-12", "bi-01-13"],
    },
    {
      title: "Datanya disalin, ditanyakan langsung, atau dibaca dari lake?",
      topik: "Import, DirectQuery, Direct Lake, composite",
      isi: [
        `<p>Gudang menerima pesanan sepanjang hari. Manajer bertanya: kalau ada pesanan baru, kapan muncul di laporan? Jawabannya ditentukan oleh <b>mode penyimpanan</b> setiap tabel.</p>
<div class="tw"><table class="t"><tr><th></th><th>Import</th><th>DirectQuery</th><th>Direct Lake</th></tr>
<tr><td>Data ada di</td><td>Salinan di memori model</td><td>Tetap di sumber</td><td>Tabel Delta di OneLake, dimuat ke memori saat dibutuhkan</td></tr>
<tr><td>Segar sebatas</td><td>Refresh terakhir</td><td>Saat visual bertanya</td><td>Versi Delta yang terakhir di-<i>framing</i></td></tr>
<tr><td>Cepatnya</td><td>Paling cepat</td><td>Tergantung sumber</td><td>Sebanding dengan Import</td></tr>
<tr><td>Lisensi</td><td>Semua, termasuk gratis</td><td>Semua, termasuk gratis</td><td>Butuh kapasitas Fabric</td></tr></table></div>
<p>Saat DirectQuery, Power BI menerjemahkan visual menjadi query ke sumber. Visual "penjualan per pulau" mengirim kurang lebih SQL yang sudah kamu tulis tadi, setiap kali halaman dibuka dan setiap kali slicer diklik. Karena itu sumber ikut menanggung beban, dan ada batasnya: satu query paling banyak mengembalikan 1 juta baris dan harus selesai dalam 225 detik. Power Query dan DAX juga dibatasi pada hal yang bisa diterjemahkan ke bahasa sumber.</p>
<p>Import menyimpan data terkompresi per kolom. Dokumentasi menyebut kompresi sekitar 10 kali sebagai hal yang wajar, tetapi itu tergantung data. Di workspace Pro, ukuran satu model dibatasi 1 GB; di kapasitas Fabric atau Premium batasnya mengikuti kapasitas.</p>
<h3>Direct Lake</h3>
<p><b>Direct Lake</b> membaca berkas tabel Delta di OneLake tanpa menyalin data lewat refresh biasa. "Refresh"-nya hanya menyalin metadata, yaitu daftar berkas versi terbaru. Proses itu disebut <i>framing</i> dan bisa selesai dalam hitungan detik. Ada dua jenis:</p>
<ul><li><b>Direct Lake on OneLake</b>: bisa memakai beberapa item Fabric sekaligus dan tidak beralih ke DirectQuery.</li>
<li><b>Direct Lake on SQL</b>: satu sumber, lewat SQL analytics endpoint. Kalau data tidak bisa dibaca langsung, misalnya tabelnya view SQL atau sumbernya memakai izin baris di SQL, query <b>beralih</b> ke DirectQuery (<i>fallback</i>). Perilaku ini diatur properti <i>Direct Lake behavior</i>.</li></ul>
<p>Direct Lake juga punya pagar menurut ukuran kapasitas, misalnya jumlah baris per tabel: 300 juta untuk F2 sampai F32, 1,5 miliar untuk F64.</p>
<h3>Campuran</h3>
<p>Satu model boleh mencampur mode, disebut model <b>composite</b>. Pola yang umum: tabel fakta besar DirectQuery, dimensinya <i>Dual</i> (bisa bertindak sebagai Import atau DirectQuery, dipilih per query). Direct Lake on SQL tidak bisa dicampur dengan DirectQuery atau Dual di satu model.</p>`,
      ],
      cek: {
        q: "Data 5 juta baris di SQL Server kantor, cukup segar sekali sehari, tim tidak punya kapasitas Fabric. Mulai dari mode apa?",
        opsi: [
          { t: "Import", benar: true, kenapa: "Cepat, jalan di lisensi biasa, dan refresh harian sudah memenuhi kebutuhan." },
          { t: "DirectQuery", kenapa: "Kesegaran langsung tidak diminta, sedangkan setiap klik akan membebani server." },
          { t: "Direct Lake", kenapa: "Butuh kapasitas Fabric dan tabel Delta di OneLake, dua-duanya tidak ada." },
        ],
      },
      latihan: ["bi-01-14"],
    },
    {
      title: "Sumbernya masih kotor. Di mana merapikannya?",
      topik: "Power Query, M, applied steps",
      isi: [
        `<p>Laporan juga perlu tabel pesanan mentah: hanya yang selesai, hanya tiga kolom. Di Power BI Desktop, tombol <b>Transform data</b> membuka <b>Power Query Editor</b>. Di sana kamu mengklik saring baris, pilih kolom, ganti tipe, dan setiap klik tercatat di panel <b>Applied steps</b> di sebelah kanan.</p>
<p>Di balik klik itu Power Query menulis kode dalam bahasa <b>M</b>. Kodenya bisa dibaca lewat <b>View &gt; Advanced Editor</b>:</p>`,
        { lang: "file", filename: "PesananSelesai.pq", code: "let\n    Sumber   = Sql.Database(\"server-gudang\", \"tokokita\"),\n    Pesanan  = Sumber{[Schema=\"app\", Item=\"orders\"]}[Data],\n    Selesai  = Table.SelectRows(Pesanan, each [status] = \"completed\"),\n    Kolom    = Table.SelectColumns(Selesai, {\"order_id\", \"order_ts\", \"channel\"})\nin\n    Kolom", note: "Nama server dan database hanya contoh. let berisi langkah bernama, in menyebut langkah yang menjadi hasil. Setiap langkah memakai hasil langkah sebelumnya." },
        `<p>Kalau sumbernya mendukung, empat langkah itu setara dengan satu query:</p>`,
        { sql: "select order_id, order_ts, channel\nfrom app.orders\nwhere status = 'completed'\norder by order_id\nlimit 5;", note: "limit 5 hanya supaya tampil ringkas di sini. Power Query memuat semua baris yang lolos saringan." },
        `<h3>Merge: JOIN dengan nama lain</h3>
<p>Tombol <b>Merge Queries</b> menggabungkan dua tabel menurut kolom yang sama, seperti JOIN. Karena itu ia juga bisa melipatgandakan baris. Misalnya isi pesanan digabung dengan tabel pembayaran, padahal ada pesanan yang dibayar dua kali:</p>`,
        { sql: "select (select count(*) from app.order_items) as baris_asli,\n       count(*) as baris_sesudah,\n       (select sum(qty * unit_price - discount) from app.order_items) as penjualan_asli,\n       sum(i.qty * i.unit_price - i.discount) as penjualan_sesudah\nfrom app.order_items as i\nleft join app.payments as p using (order_id);", note: "Baris bertambah dari 28.495 menjadi 29.037, dan penjualan ikut naik sekitar 100,7 juta tanpa satu barang pun terjual lagi. Relasi di semantic model tidak melipatgandakan baris seperti ini, karena relasi hanya meneruskan filter." },
        `<h3>Tiga tempat merapikan data</h3>
<div class="tw"><table class="t"><tr><th>Tempat</th><th>Cocok untuk</th><th>Kelemahan</th></tr>
<tr><td>Gudang data (SQL, dbt)</td><td>Aturan yang dipakai banyak laporan dan alat</td><td>Butuh akses dan proses rilis</td></tr>
<tr><td>Power Query</td><td>Kebutuhan satu model: menyaring, mengganti tipe, menggabungkan berkas</td><td>Aturannya terkunci di dalam model itu</td></tr>
<tr><td>DAX</td><td>Hitungan yang mengikuti filter pembaca</td><td>Calculated column menambah ukuran model</td></tr></table></div>
<p>Pegangannya: rapikan sedekat mungkin ke sumber, hitung di DAX hanya yang memang tergantung pilihan pembaca. Power Query di Dataflow Gen2 (<a href="#cloud-02">bab Microsoft Fabric</a>) memakai bahasa M yang sama.</p>`,
      ],
      cek: {
        q: "Lima laporan butuh aturan yang sama: pesanan batal tidak dihitung. Aturan itu sebaiknya ditulis di mana?",
        opsi: [
          { t: "Di gudang data, sekali", benar: true, kenapa: "Semua model dan alat lain membaca hasil yang sama." },
          { t: "Di Power Query tiap model", kenapa: "Lima salinan aturan bisa berubah sendiri-sendiri dan angkanya pecah." },
          { t: "Di slicer tiap laporan", kenapa: "Pembaca bisa mengubah slicer, dan laporan baru bisa lupa memasangnya." },
        ],
      },
      latihan: ["bi-01-15"],
    },
    {
      title: "Refresh yang tadinya 2 menit menjadi 40 menit",
      topik: "query folding, View Native Query",
      isi: [
        `<p>Seseorang menambahkan satu langkah "huruf besar di awal kata" di tengah query, dan refresh melambat. Untuk memahaminya, lihat apa yang dilakukan Power Query dengan langkah-langkahmu.</p>
<p>Power Query berusaha menerjemahkan langkah menjadi query yang dikerjakan sumber. Itu disebut <b>query folding</b>. Hasilnya ada tiga kemungkinan:</p>
<div class="tw"><table class="t"><tr><th>Hasil</th><th>Yang dikerjakan sumber</th><th>Yang dikerjakan Power Query</th></tr>
<tr><td>Penuh</td><td>Semua langkah</td><td>Hampir tidak ada</td></tr>
<tr><td>Sebagian</td><td>Langkah yang bisa diterjemahkan</td><td>Sisanya, sesudah data ditarik</td></tr>
<tr><td>Tidak ada</td><td>Hanya mengirim data</td><td>Semua langkah</td></tr></table></div>
<p>Berkas CSV dan Excel tidak punya mesin query, jadi tidak pernah melakukan folding. SQL Server dan OData umumnya bisa. Langkah <i>Capitalize Each Word</i> adalah contoh di dokumentasi untuk langkah yang tidak bisa diterjemahkan.</p>`,
        { judul: "Ketika satu langkah memutus folding", langkah: [
          { t: "<p>Sumber, pilih tabel, saring status: diterjemahkan menjadi <code>WHERE</code>.</p>", sql: "select count(*) as baris_dari_sumber\nfrom app.orders\nwhere status = 'completed';" },
          { t: "<p>Kalau saringan status ditaruh <b>sesudah</b> langkah yang tidak bisa diterjemahkan, sumber harus mengirim semua baris dulu.</p>", sql: "select count(*) as baris_dari_sumber\nfrom app.orders;" },
          { t: "<p>Di Power Query sisanya disaring di komputer yang menjalankan refresh (atau di gateway), memakai memori di sana.</p>" },
        ] },
        `<p>Aturan praktisnya: saring baris dan buang kolom sedini mungkin, taruh langkah yang tidak bisa diterjemahkan di akhir. Urutan dan jenis langkah sama-sama berpengaruh.</p>
<p>Cara memeriksanya: klik kanan sebuah langkah, lalu <b>View Native Query</b> (di Power Query Online juga <b>View data source query</b>). Kalau bisa diklik, kamu melihat query yang dikirim. Tersedia atau tidaknya tergantung konektor, jadi menu yang abu-abu belum membuktikan folding gagal. Indikator folding berwarna di samping langkah hanya ada di Power Query Online.</p>
<aside class="kerja"><p>Folding juga syarat praktis untuk incremental refresh: tanpa itu, saringan tanggal dikerjakan sesudah semua baris ditarik.</p></aside>`,
      ],
      cek: {
        q: "Sumbernya berkas CSV 3 juta baris. Rekanmu mengurutkan ulang langkah supaya query folding terjadi. Apa hasilnya?",
        opsi: [
          { t: "Folding tetap tidak terjadi", benar: true, kenapa: "Berkas tidak punya mesin query yang bisa menerima pekerjaan." },
          { t: "Folding terjadi sebagian", kenapa: "Sebagian pun butuh sumber yang bisa menjalankan query." },
          { t: "Folding terjadi penuh", kenapa: "Urutan langkah hanya berpengaruh kalau sumbernya bisa menjalankan query." },
        ],
      },
      latihan: ["bi-01-16"],
    },
    {
      title: "Laporan terbit. Siapa yang memperbarui datanya besok pagi?",
      topik: "scheduled refresh, refresh history",
      isi: [
        `<p>Model Import menyimpan salinan, jadi tanpa dijadwalkan angkanya berhenti di hari kamu menerbitkannya. Jadwal diatur di Power BI service, di pengaturan semantic model, bagian <b>Scheduled refresh</b>. Tombol <b>Refresh now</b> menjalankan satu kali, berguna untuk menguji sambungan.</p>
<p>Kata "refresh" dipakai untuk beberapa hal, jadi tanyakan yang mana:</p>
<div class="tw"><table class="t"><tr><th>Refresh</th><th>Yang dilakukan</th></tr>
<tr><td>Data (Import)</td><td>Memuat ulang data dari sumber ke model</td></tr>
<tr><td>Framing (Direct Lake)</td><td>Menunjuk berkas Delta versi terbaru</td></tr>
<tr><td>Visual di browser</td><td>Mengirim ulang query; tidak mengambil data baru untuk model Import</td></tr>
<tr><td>Skema</td><td>Membaca ulang susunan kolom sumber, dikerjakan di Desktop lalu diterbitkan lagi</td></tr></table></div>
<p>Baris terakhir penting untukmu: kalau kamu mengganti nama atau menghapus kolom di gudang, refresh data di service gagal, karena service tidak ikut memperbarui skema. Model harus dibetulkan di Desktop lalu diterbitkan ulang.</p>
<h3>Batasnya (dibaca 28 Desember 2026)</h3>
<div class="tw"><table class="t"><tr><th></th><th>Kapasitas bersama (Pro)</th><th>Premium, PPU, atau Fabric</th></tr>
<tr><td>Jadwal per hari</td><td>8</td><td>48</td></tr>
<tr><td>Lama satu refresh</td><td>2 jam</td><td>5 jam</td></tr></table></div>
<p>Jam jadwal mengikuti zona waktu yang dipilih di halaman pengaturan. Kalau selama dua bulan tidak ada yang membuka laporan atau dashboard dari model itu, jadwalnya dihentikan sementara dan pemilik mendapat email. Kalau refresh gagal, pemilik model juga menerima email; kamu bisa menambah alamat tim supaya kegagalan tidak menunggu satu orang pulang cuti.</p>
<p>Jadwalkan refresh <b>sesudah</b> pipeline gudang selesai, dengan jeda. Refresh pukul 05.00 saat pipeline baru selesai pukul 05.20 membuat laporan tertinggal sehari penuh tanpa satu pun error.</p>`,
      ],
      cek: {
        q: "Semalam kolom <code>net_amount</code> di gudang diganti nama menjadi <code>net_value</code>. Refresh terjadwal pagi ini bagaimana?",
        opsi: [
          { t: "Gagal sampai model dibetulkan dan diterbitkan", benar: true, kenapa: "Service tidak memperbarui skema saat refresh data." },
          { t: "Berhasil, kolom barunya dikenali sendiri", kenapa: "Model masih mencari nama lama. Pembaruan skema dikerjakan di Desktop." },
          { t: "Berhasil, kolom lama terisi BLANK semua", kenapa: "Kolom sumber yang hilang menghasilkan kegagalan, bukan isian kosong." },
        ],
      },
      latihan: ["bi-01-17"],
    },
    {
      title: "Gudangnya ada di server kantor. Bagaimana awan menjangkaunya?",
      topik: "gateway",
      isi: [
        `<p>Refresh pertamamu gagal dengan pesan bahwa sumber tidak bisa dijangkau. Wajar: Power BI service berjalan di internet, sedangkan database kantor hanya bisa diakses dari jaringan kantor. Membuka port database ke internet bukan jawabannya.</p>
<p><b>On-premises data gateway</b> adalah program Windows yang dipasang di komputer di dalam jaringan kantor. Ia menjadi perantara antara service dan sumber data.</p>
<ol class="alur"><li>Gateway menghubungi layanan Microsoft <small>sambungan keluar</small></li><li>Service menitipkan permintaan data <small>lewat sambungan itu</small></li><li>Gateway menjalankan query ke database <small>di jaringan kantor</small></li><li>Hasilnya dikirim ke model</li></ol>
<p>Semua sambungan dimulai dari dalam, sehingga tidak ada port masuk yang perlu dibuka.</p>
<div class="tw"><table class="t"><tr><th>Jenis</th><th>Untuk siapa</th><th>Catatan</th></tr>
<tr><td><b>Standard mode</b></td><td>Banyak orang, banyak sumber</td><td>Dikelola terpusat, mendukung DirectQuery, bisa dikelompokkan supaya ada cadangan. Juga dipakai layanan lain seperti Azure Data Factory dan Fabric</td></tr>
<tr><td><b>Personal mode</b></td><td>Satu orang</td><td>Hanya Power BI, tidak bisa dibagikan, untuk me-refresh model Import milik sendiri</td></tr>
<tr><td><b>Virtual network (VNet)</b></td><td>Sumber di jaringan virtual Azure</td><td>Dikelola Microsoft, tidak ada yang dipasang</td></tr></table></div>
<p>Sesudah dipasang, sumber data didaftarkan di service (<i>gateway connection</i>) beserta kredensialnya. Kalau server dan nama database di model tidak sama persis dengan yang didaftarkan, jadwal refresh tidak bisa memilih gateway itu.</p>
<p>Yang perlu kamu jaga sebagai pemilik: komputer gateway harus menyala pada jam refresh, programnya diperbarui (Microsoft merilis versi baru setiap bulan dan hanya mendukung enam rilis terakhir), dan sebaiknya gateway untuk DirectQuery dipisah dari gateway untuk refresh Import, supaya pemuatan besar tidak memperlambat klik pengguna. Direct Lake tidak memakai gateway sama sekali.</p>`,
      ],
      cek: {
        q: "Tim keamanan bertanya port masuk mana yang harus dibuka di firewall kantor untuk gateway. Jawabanmu?",
        opsi: [
          { t: "Tidak ada, sambungannya keluar", benar: true, kenapa: "Gateway yang menghubungi layanan Microsoft, lalu permintaan datang lewat sambungan itu." },
          { t: "Port database, dari internet", kenapa: "Database tidak perlu terlihat dari internet. Justru itu yang dihindari gateway." },
          { t: "Port web 80, ke server database", kenapa: "Gateway tidak menunggu sambungan masuk di port mana pun." },
        ],
      },
      latihan: ["bi-01-18"],
    },
    {
      title: "Tiga tahun data dimuat ulang tiap pagi, padahal yang berubah hanya seminggu",
      topik: "incremental refresh, RangeStart, RangeEnd",
      isi: [
        `<p>Refresh penuh membuang semua data model lalu memuatnya lagi. <b>Incremental refresh</b> memotong tabel besar menurut tanggal. Potongan lama dibiarkan, hanya potongan terbaru yang dimuat ulang.</p>
<p>Menyiapkannya ada tiga langkah, semuanya di Power BI Desktop:</p>
<ol class="alur"><li>Buat dua parameter Power Query <small>RangeStart dan RangeEnd, tipe Date/Time</small></li><li>Saring tabel dengan keduanya</li><li>Klik kanan tabel, Incremental refresh <small>atur kebijakan</small></li></ol>
<p>Nama kedua parameter harus persis, termasuk huruf besar-kecilnya. Saringannya seperti ini:</p>
<pre>Table.SelectRows(Pesanan,
    each [order_ts] >= RangeStart and [order_ts] &lt; RangeEnd)</pre>
<p>Di Desktop, parameternya kamu isi rentang pendek supaya datanya kecil. Sesudah diterbitkan, service mengganti nilainya sendiri untuk setiap potongan. Tanda sama dengan hanya boleh ada di <b>salah satu</b> sisi. Kalau di dua sisi, baris di batas masuk dua potongan:</p>`,
        { sql: "select count(*) filter (where order_ts::date >= '2025-09-01' and order_ts::date <= '2025-10-01') as potongan_sep,\n       count(*) filter (where order_ts::date >= '2025-10-01' and order_ts::date <= '2025-11-01') as potongan_okt,\n       count(*) filter (where order_ts::date >= '2025-09-01' and order_ts::date <= '2025-11-01') as sebenarnya\nfrom app.orders;", note: "Jumlah dua potongan lebih besar daripada angka sebenarnya. Selisihnya adalah pesanan tanggal 1 Oktober yang dihitung dua kali." },
        `<p>Kebijakannya berisi dua rentang, misalnya simpan 3 tahun (<i>Archive data starting</i>) dan muat ulang 7 hari terakhir (<i>Incrementally refresh data starting</i>). Pilihan tambahannya:</p>
<ul><li><b>Only refresh complete days</b>: hari yang belum selesai dilewati.</li>
<li><b>Detect data changes</b>: potongan hanya dimuat ulang kalau nilai terbesar kolom "terakhir diubah" berbeda. Baris yang dihapus fisik tidak terdeteksi; hanya penghapusan yang ditandai di kolom itu.</li>
<li><b>Get the latest data in real time with DirectQuery</b>: menambah potongan DirectQuery untuk data sesudah refresh terakhir. Hanya Premium, PPU, atau Embedded.</li></ul>
<p>Incremental refresh sendiri tersedia juga di Pro. Refresh pertama sesudah terbit memuat semuanya dan bisa lama. Tanggal "hari ini" dihitung dalam UTC kecuali zona waktunya diatur di pengaturan refresh.</p>
<aside class="jebak"><p>Sesudah model dengan kebijakan ini diterbitkan, PBIX-nya tidak bisa diunduh lagi dari service, dan menerbitkan ulang dari Desktop menghapus potongan beserta datanya. Simpan berkas sumbernya di Git.</p></aside>`,
      ],
      cek: {
        q: "Sumber menghapus fisik beberapa pesanan dua bulan lalu. Kebijakanmu memuat ulang 7 hari terakhir. Bagaimana laporan?",
        opsi: [
          { t: "Pesanan itu tetap terhitung", benar: true, kenapa: "Potongan dua bulan lalu tidak dimuat ulang, jadi salinan lamanya tetap dipakai." },
          { t: "Pesanan itu hilang saat refresh", kenapa: "Hanya potongan dalam rentang muat ulang yang dibaca lagi." },
          { t: "Refresh berikutnya gagal", kenapa: "Power BI tidak membandingkan potongan lama dengan sumber, jadi tidak ada yang gagal." },
        ],
      },
      latihan: ["bi-01-19"],
    },
    {
      title: "Ketua wilayah hanya boleh melihat wilayahnya",
      topik: "row-level security, USERPRINCIPALNAME",
      isi: [
        `<p>Sekarang kalimat kedua dari email: tiap ketua wilayah hanya melihat wilayahnya. <b>Row-level security</b> (RLS) menyaring baris menurut orang yang membuka. Aturannya ditulis di semantic model: di Desktop, <b>Modeling &gt; Manage roles</b>, buat peran, pilih tabel, tulis syarat DAX yang menghasilkan benar atau salah.</p>
<p>Cara pertama, satu peran per wilayah (disebut <b>statis</b>):</p>
<pre>-- peran "Sumatera", pada tabel dim_customer
[island] = "Sumatera"</pre>
<p>Cara kedua, satu peran untuk semua (<b>dinamis</b>). Buat tabel <code>akses</code> berisi email dan pulau, lalu saring dengan email orang yang sedang masuk:</p>
<pre>-- peran "Wilayah", pada tabel akses
[email] = USERPRINCIPALNAME ()</pre>
<p><code>USERPRINCIPALNAME ()</code> mengembalikan nama login pengguna, bentuknya mirip alamat email. Filter dari <code>akses</code> harus bisa mengalir ke <code>dim_customer</code> lewat relasi. Inilah padanannya di SQL, dengan alamat contoh:</p>`,
        { setup: STAR, siap: SIAP, sql: "create table dw.akses (email text, island text);\ninsert into dw.akses values\n  ('sari@example.com', 'Sumatera'),\n  ('made@example.com', 'Bali'),\n  ('made@example.com', 'Nusa Tenggara');\n\nselect c.island, sum(f.net_amount) as penjualan\nfrom dw.fact_order_line as f\njoin dw.dim_customer as c on c.customer_sk = f.customer_sk\nwhere c.island in (select island from dw.akses\n                   where email = 'made@example.com')\ngroup by c.island\norder by c.island;", note: "Made melihat dua baris, Bali 230.293.500 dan Nusa Tenggara 73.399.700. Ganti emailnya menjadi sari@example.com dan yang tampil hanya Sumatera." },
        `<p>Sesudah diterbitkan, anggota peran diisi di service: menu semantic model, <b>Security</b>. Uji dengan <b>Test as role</b> (di Desktop: <i>View as</i>).</p>
<h3>Hal yang sering bocor</h3>
<ul><li>RLS hanya berlaku untuk orang berperan <b>Viewer</b> di workspace. Tiga peran lain di workspace, yaitu Admin, Member, dan Contributor, melihat semua, karena mereka boleh mengubah model.</li>
<li>Orang di dua peran melihat gabungan keduanya.</li>
<li>RLS menyaring baris, bukan kolom. Untuk menyembunyikan tabel atau kolom dari peran tertentu ada <i>object-level security</i>.</li>
<li>Arah filter keamanan bawaannya satu arah, walaupun relasinya dua arah. Ada kotak <b>Apply security filter in both directions</b> kalau memang perlu.</li>
<li>Untuk tamu dari perusahaan lain, nilai <code>USERPRINCIPALNAME</code> bisa berbentuk lain dari emailnya. Tampilkan nilainya di kartu dan cocokkan dengan tabel <code>akses</code>.</li></ul>`,
      ],
      cek: {
        q: "Ketua wilayah Bali diberi peran Member di workspace supaya bisa ikut mengedit. Ia sekarang melihat semua pulau. Kenapa?",
        opsi: [
          { t: "RLS tidak berlaku untuk peran Member", benar: true, kenapa: "Jadikan Viewer kalau datanya harus dibatasi." },
          { t: "Tabel akses belum dimuat ulang", kenapa: "Data lama tidak membuat semua pulau terbuka." },
          { t: "Relasinya harus dua arah", kenapa: "Arah relasi tidak menentukan siapa yang terkena RLS." },
        ],
      },
      latihan: ["bi-01-20"],
    },
    {
      title: "Siapa yang mengubah rumus penjualan minggu lalu?",
      topik: "PBIP, TMDL, Git",
      isi: [
        `<p>Angka penjualan berubah tanpa ada yang mengaku. Berkas <code>.pbix</code> adalah satu berkas biner: Git bisa menyimpannya, tetapi tidak bisa menunjukkan baris mana yang berubah.</p>
<p>Simpan sebagai <b>PBIP</b> (<i>Power BI Project</i>): <b>File &gt; Save as</b>, pilih tipe <code>.pbip</code>. Laporan dan model menjadi folder berisi berkas teks:</p>
<pre>TokoKita/
├── TokoKita.Report/
├── TokoKita.SemanticModel/
├── .gitignore
└── TokoKita.pbip</pre>
<p>Bawaannya, <code>.gitignore</code> mengecualikan <code>localSettings.json</code> (pengaturan di komputermu) dan <code>cache.abf</code> (salinan data). Jadi data tidak ikut masuk Git.</p>
<p>Definisi model ditulis dalam <b>TMDL</b> (<i>Tabular Model Definition Language</i>, bentuk teks berindentasi untuk tabel, measure, dan relasi) di folder <code>definition</code>: satu berkas per tabel dan per peran, ditambah berkas untuk relasi. Potongannya seperti ini, dan indentasinya bagian dari tata bahasanya:</p>`,
        { lang: "file", filename: "definition/tables/fact_order_line.tmdl", code: "table fact_order_line\n\n\t/// Nilai barang sesudah potongan\n\tmeasure Penjualan = SUM ( fact_order_line[net_amount] )\n\t\tformatString: #,##0\n\n\tcolumn net_amount\n\t\tdataType: decimal\n\t\tsourceColumn: net_amount\n\t\tsummarizeBy: sum", note: "Contoh bentuk, bukan hasil ekspor lengkap. Tanda /// menjadi deskripsi objek di bawahnya." },
        `<p>Sekarang perubahan rumus tampil sebagai satu baris di <i>diff</i>, lengkap dengan penulisnya, dan bisa ditinjau lewat pull request seperti kode lain (<a href="#tools-02">bab Git</a>).</p>
<h3>Yang perlu diperhatikan</h3>
<ul><li>Power BI Desktop menulis akhir baris gaya Windows (CRLF). Atur <code>autocrlf</code> supaya diff tidak penuh perubahan palsu.</li>
<li>Kalau berkas diedit di luar Desktop, simpan sebagai UTF-8 tanpa BOM.</li>
<li>Panjang path di Windows terbatas 260 karakter secara bawaan. Taruh proyek di folder yang pendek.</li>
<li>Label sensitivitas tidak didukung di proyek PBIP.</li>
<li>PBIP bisa disimpan kembali menjadi PBIX lewat <b>Save as</b> di Desktop.</li></ul>
<p>Menerbitkannya bisa lewat tombol Publish, integrasi Git di workspace Fabric, atau API. Dengan itu rilis model bisa masuk pipeline CI/CD seperti kode lain.</p>`,
      ],
      cek: {
        q: "Rekan baru meng-clone repo PBIP, membuka proyeknya, dan semua visual kosong. Penjelasan yang paling masuk akal?",
        opsi: [
          { t: "Data tidak ikut Git, jadi perlu refresh", benar: true, kenapa: "cache.abf dikecualikan. Model harus memuat data dari sumber dulu." },
          { t: "Measure hilang karena disimpan di PBIX", kenapa: "Measure ada di berkas TMDL, jadi ikut tersalin." },
          { t: "TMDL tidak bisa dibuka Power BI Desktop", kenapa: "Desktop yang menulisnya, dan membacanya kembali saat proyek dibuka." },
        ],
      },
      latihan: ["bi-01-21"],
    },
    {
      title: "Halaman laporan butuh 12 detik. Yang lambat yang mana?",
      topik: "Performance analyzer, DAX query view, EVALUATE",
      isi: [
        `<p>Manajer mengeluh laporannya lambat. Sebelum mengubah apa pun, ukur. Di Power BI Desktop buka <b>Optimize &gt; Performance Analyzer</b>, tekan <b>Start recording</b>, lalu <b>Refresh visuals</b>. Setiap visual mendapat rincian waktu dalam milidetik:</p>
<div class="tw"><table class="t"><tr><th>Kategori</th><th>Artinya</th><th>Kalau ini yang besar</th></tr>
<tr><td><b>DAX query</b></td><td>Waktu model menjawab query visual</td><td>Periksa rumus, relasi, ukuran model</td></tr>
<tr><td><b>Direct query</b></td><td>Waktu sumber menjawab, untuk tabel DirectQuery</td><td>Periksa query di sumber: index, agregasi</td></tr>
<tr><td><b>Visual display</b></td><td>Waktu menggambar</td><td>Kurangi titik data, gambar, atau peta</td></tr>
<tr><td><b>Other</b></td><td>Menyiapkan query dan menunggu visual lain</td><td>Kurangi jumlah visual di halaman</td></tr></table></div>
<p>Ada juga kategori <i>Evaluated parameters</i> (preview) untuk field parameter. Tombol <b>Export</b> menyimpan hasilnya sebagai berkas JSON, berguna untuk membandingkan sebelum dan sesudah.</p>
<p><b>Copy query</b> pada satu visual memberi query DAX yang ia kirim. Tempel atau jalankan di <b>DAX query view</b> (ikon di sisi kiri Desktop). Query DAX selalu memakai <code>EVALUATE</code>, yang meminta sebuah tabel:</p>
<pre>EVALUATE
    SUMMARIZECOLUMNS (
        dim_customer[island],
        "Penjualan", [Penjualan]
    )
ORDER BY dim_customer[island]</pre>`,
        { setup: STAR, siap: SIAP, sql: "select c.island, sum(f.net_amount) as \"Penjualan\"\nfrom dw.fact_order_line as f\njoin dw.dim_customer as c on c.customer_sk = f.customer_sk\ngroup by c.island\norder by c.island;", note: "Padanan SQL dari EVALUATE di atas. Satu perbedaan: SUMMARIZECOLUMNS membuang kelompok yang semua nilainya BLANK." },
        `<p>DAX query view juga bagus untuk menguji measure tanpa membuat visual: tulis <code>DEFINE MEASURE</code> di atas <code>EVALUATE</code>, jalankan, dan baru simpan ke model kalau angkanya sudah cocok dengan SQL.</p>
<aside class="kerja"><p>Urutan kerja yang bisa kamu ceritakan saat wawancara: ukur dengan Performance analyzer, ambil query visual yang paling lambat, lihat kategorinya, ubah satu hal, ukur lagi.</p></aside>`,
      ],
      cek: {
        q: "Satu tabel di halaman menunjukkan DAX query 90 ms, Visual display 80 ms, Other 9.500 ms. Ke mana kamu melihat dulu?",
        opsi: [
          { t: "Jumlah visual lain di halaman", benar: true, kenapa: "Other memuat waktu menunggu giliran. Rumus tabel itu sendiri sudah cepat." },
          { t: "Rumus measure di tabel itu", kenapa: "Query-nya hanya 90 ms, jadi rumusnya bukan sumber 9 detik itu." },
          { t: "Index di database sumber", kenapa: "Waktu sumber akan tampil di kategori Direct query." },
        ],
      },
      latihan: ["bi-01-22"],
    },
    {
      title: "Retur besar harus disetujui manajer. Bisakah dari laporan?",
      topik: "Power Platform, Power Apps, Power Automate, Dataverse",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Customer service manager, Teams</b><p>Returns over 1 million need my approval. Can I approve them from my phone, and can the report show who approved what?</p></blockquote>
<p>Laporan Power BI menampilkan data. Menyetujui berarti <b>menulis</b> data baru: retur mana, siapa yang memutuskan, apa keputusannya, dan kapan. Untuk itu ada saudara-saudara Power BI. Kumpulan alat ini bernama <b>Power Platform</b>. Sekitar satu dari sepuluh lowongan data engineer di UK menyebutnya (10,1% menurut IT Jobs Watch, Desember 2026).</p>
<div class="tw"><table class="t"><tr><th>Anggota</th><th>Untuk apa</th><th>Contoh di TokoKita</th></tr>
<tr><td><b>Power BI</b></td><td>Model data dan laporan</td><td>Penjualan per pulau</td></tr>
<tr><td><b>Power Apps</b></td><td>Aplikasi isian untuk ponsel dan browser, disusun dari komponen siap pakai</td><td>Petugas gudang mencatat kondisi barang retur</td></tr>
<tr><td><b>Power Automate</b></td><td>Pekerjaan otomatis yang dipicu kejadian, tombol, atau jadwal. Satu rangkaian langkahnya disebut <b>flow</b></td><td>Meminta persetujuan manajer</td></tr>
<tr><td><b>Power Pages</b></td><td>Situs web yang tersambung ke data</td><td>Pemasok melihat status pesanannya</td></tr>
<tr><td><b>Copilot Studio</b></td><td>Asisten yang bisa diajak bicara (<i>agent</i>)</td><td>Menjawab "retur saya sampai mana?"</td></tr></table></div>
<p>Aplikasi dan flow bisa membaca SharePoint, SQL Server, dan banyak layanan lain lewat <b>connector</b>, yaitu sambungan siap pakai. Penyimpanan bawaannya bernama <b>Dataverse</b>: sekumpulan tabel, seperti database, yang dipakai bersama oleh aplikasi dan flow.</p>
<h3>Dari retur sampai laporan</h3>`,
        { judul: "Satu flow persetujuan, dari awal sampai akhir", langkah: [
          { t: "<p><b>Jadwal berjalan.</b> Tiap jam, flow terjadwal membaca retur di atas satu juta yang belum pernah dimintakan persetujuan. Cara menghitung nilainya sama dengan query SQL di bawah panel ini.</p>" },
          { t: "<p><b>Meminta keputusan.</b> Langkah <code>Start and wait for an approval</code> mengirim permintaan ke manajer, lalu flow menunggu. Manajer menjawab dari email, dari halaman Approvals, atau dari aplikasi Power Automate di ponsel.</p>" },
          { t: "<p><b>Menyimpan.</b> Jawabannya ditulis sebagai satu baris di tabel persetujuan di Dataverse: nomor pesanan, keputusan, nama, dan waktu.</p>" },
          { t: "<p><b>Masuk ke gudang.</b> Fitur <i>Link to Microsoft Fabric</i> membuat salinan tabel Dataverse berformat Delta yang bisa dibaca dari workspace Fabric. Kamu tidak perlu menulis pipeline penyalin.</p>" },
          { t: "<p><b>Tampil di laporan.</b> Tabel persetujuan disambungkan ke pesanan lewat nomor pesanan, lalu muncul di model Power BI.</p>" },
        ] },
        { sql: "select o.order_id, o.order_ts::date as tanggal, sum(i.qty * i.unit_price - i.discount) as nilai\nfrom app.orders as o\njoin app.order_items as i on i.order_id = o.order_id\nwhere o.status = 'returned' and o.order_ts >= date '2025-09-01'\ngroup by o.order_id, o.order_ts\nhaving sum(i.qty * i.unit_price - i.discount) > 1000000\norder by nilai desc;", note: "Dari pesanan sejak September 2025, hanya dua retur yang melewati satu juta. Manajer tidak akan kebanjiran permintaan." },
        `<h3>Lalu, bagian mana yang jadi urusanmu?</h3>
<p>Flow sering dibuat sendiri oleh orang bisnis. Data engineer biasanya dipanggil saat datanya harus masuk laporan. Masalah pertama: satu retur bisa punya dua keputusan, misalnya karena manajer salah tekan lalu memperbaikinya.</p>`,
        { setup: "create table app.persetujuan_retur (order_id bigint, keputusan text, oleh text, waktu timestamp);\ninsert into app.persetujuan_retur values\n  (111840, 'Reject',  'Dewi', '2025-10-23 09:10'),\n  (111840, 'Approve', 'Dewi', '2025-10-23 09:14'),\n  (111012, 'Reject',  'Dewi', '2025-09-09 08:30');", siap: "Tabel <code>app.persetujuan_retur</code> berisi tiga baris buatan: pesanan 111840 ditolak pukul 09.10 lalu disetujui pukul 09.14, dan pesanan 111012 ditolak.", sql: "select distinct on (p.order_id)\n       p.order_id, p.keputusan, p.oleh, p.waktu\nfrom app.persetujuan_retur as p\norder by p.order_id, p.waktu desc;", note: "Satu baris per pesanan, yaitu keputusan terakhir. Tanpa langkah ini, JOIN ke tabel pesanan membuat nilai 111840 terhitung dua kali." },
        `<p>Masalah kedua: ukuran. Flow mengerjakan daftar satu per satu dengan <b>Apply to each</b>. Batasnya 5.000 baris per daftar untuk lisensi berprofil <i>Low</i> (misalnya bawaan Microsoft 365) dan 100.000 untuk yang lain. Satu flow juga paling lama hidup 30 hari, dan permintaan persetujuan yang belum dijawab ikut berakhir. Jadi flow cocok untuk puluhan keputusan, sedangkan jutaan baris tetap dipindahkan oleh pipeline.</p>
<p>Masalah ketiga: kebocoran. Orang bisa membuat flow yang mengirim data pelanggan ke layanan pribadinya. Admin mencegahnya dengan <b>data policy</b>, aturan yang memasukkan tiap connector ke kelompok <b>Business</b>, <b>Non-business</b>, atau <b>Blocked</b>. Satu flow tidak boleh memakai connector dari Business dan Non-business sekaligus, dan yang Blocked tidak boleh dipakai sama sekali.</p>
<aside class="kerja"><p>Kalau ada yang bilang "datanya dari Power Apps", tanyakan dua hal: disimpan di mana (Dataverse, SharePoint, atau SQL), dan kolom mana yang menjadi kuncinya.</p></aside>`,
      ],
      cek: {
        q: "Tiap malam 3 juta baris klik harus pindah dari SQL Server ke gudang. Seorang rekan mengusulkan flow Power Automate dengan Apply to each. Apa jawabanmu?",
        opsi: [
          { t: "Pakai pipeline; flow dibuat untuk pekerjaan kecil seperti persetujuan", benar: true, kenapa: "Satu daftar di Apply to each dibatasi 5.000 atau 100.000 baris, dan bawaannya dikerjakan satu per satu." },
          { t: "Setuju, asal jadwalnya tengah malam", kenapa: "Jam jalannya tidak mengubah batas jumlah baris." },
          { t: "Pakai Power Apps, karena datanya masuk lewat aplikasi", kenapa: "Power Apps untuk orang yang mengisi data lewat layar. Tiga juta baris ini berpindah tanpa ada yang mengetik." },
        ],
      },
      latihan: ["bi-01-29", "bi-01-30", "bi-01-31"],
    },
  ],
  perintah: [
    { kelompok: "DAX: menghitung", bentuk: "Nama = SUM ( tabel[kolom] )", arti: "Measure: dihitung saat visual bertanya, mengikuti filter context.", lain: true },
    { bentuk: "COUNTROWS ( tabel )\nDISTINCTCOUNT ( tabel[kolom] )", arti: "Menghitung baris, atau nilai berbeda.", lain: true },
    { bentuk: "SUMX ( tabel, rumus per baris )", arti: "Hitung per baris (row context), lalu jumlahkan. SUM di dalamnya tidak menyaring per baris.", lain: true },
    { bentuk: "AVERAGEX ( dimensi, [Measure] )", arti: "Rata-rata measure per baris dimensi; yang BLANK dilewati.", lain: true },
    { bentuk: "DIVIDE ( a, b, pengganti )", arti: "Membagi; pembagi nol menghasilkan BLANK atau pengganti.", lain: true },
    { bentuk: "RELATED ( dimensi[kolom] )", arti: "Mengambil nilai dari sisi satu relasi, butuh row context.", lain: true },
    { bentuk: "VAR nama = rumus\nRETURN hasil", arti: "Menyimpan hasil antara. Nilainya tidak dihitung ulang oleh CALCULATE.", lain: true },
    { kelompok: "DAX: filter dan waktu", bentuk: "CALCULATE ( rumus, filter1, filter2 )", arti: "Mengubah filter context; filter pada kolom yang sama diganti.", lain: true },
    { bentuk: "KEEPFILTERS ( syarat )", arti: "Menambah filter tanpa mengganti yang lama.", lain: true },
    { bentuk: "REMOVEFILTERS ( tabel[kolom] )", arti: "Membuang filter, misalnya untuk penyebut persen dari total.", lain: true },
    { bentuk: "CALENDAR ( DATE ( y, m, d ), DATE ( y, m, d ) )", arti: "Tabel tanggal bersambung.", lain: true },
    { bentuk: "TOTALYTD ( rumus, dim_date[full_date] )", arti: "Sejak awal tahun. Akhir tahun bawaan 31 Desember.", lain: true },
    { bentuk: "CALCULATE ( rumus, SAMEPERIODLASTYEAR ( dim_date[full_date] ) )", arti: "Periode yang sama setahun sebelumnya.", lain: true },
    { bentuk: "[email] = USERPRINCIPALNAME ()", arti: "Aturan RLS dinamis. Uji dengan Test as role.", lain: true },
    { bentuk: "EVALUATE SUMMARIZECOLUMNS ( dim[kolom], \"Nama\", [Measure] )", arti: "Query DAX di DAX query view.", lain: true },
    { kelompok: "Power Query, menu, dan berkas", bentuk: "Table.SelectRows(tabel, each [t] >= RangeStart and [t] < RangeEnd)", arti: "Saringan incremental refresh. Sama dengan hanya di satu sisi.", lain: true },
    { bentuk: "Klik kanan langkah > View Native Query", arti: "Melihat query yang dikirim ke sumber.", lain: true },
    { bentuk: "Modeling > Manage roles", arti: "Membuat peran RLS.", lain: true },
    { bentuk: "Table tools > Mark as date table", arti: "Menandai tabel tanggal.", lain: true },
    { bentuk: "Optimize > Performance Analyzer", arti: "Mengukur waktu tiap visual.", lain: true },
    { bentuk: "File > Save as > .pbip", arti: "Menyimpan sebagai proyek berisi berkas teks untuk Git.", lain: true },
  ],
  tsql: [],
  summary: [
    "Semantic model memuat tabel, relasi, measure, dan keamanan; laporan hanya menampilkannya.",
    "Filter context menentukan baris yang dihitung; row context menunjuk baris yang sedang dibaca dan tidak menyaring.",
    "CALCULATE mengubah filter context, mengganti filter pada kolom yang sama, dan mengubah row context menjadi filter context.",
    "SUMX menghitung per baris lalu menjumlah; DIVIDE menghindari error bagi nol; measure dipakai untuk rasio.",
    "TOTALYTD dan SAMEPERIODLASTYEAR butuh tabel tanggal bersambung; bandingkan periode yang setara.",
    "Import menyalin, DirectQuery bertanya ke sumber, Direct Lake membaca tabel Delta di OneLake.",
    "Query folding menjaga kerja di sumber; incremental refresh hanya memuat potongan baru; gateway menjangkau sumber di jaringan kantor.",
    "RLS berlaku untuk Viewer, bisa dinamis dengan USERPRINCIPALNAME.",
    "PBIP dan TMDL membuat model bisa ditinjau di Git; Performance analyzer menunjukkan bagian yang lambat.",
    "Power Apps dan Power Automate menulis data dari orang bisnis, sering ke Dataverse; data itu masuk gudang lewat Link to Microsoft Fabric, dan jumlah besar tetap urusan pipeline.",
  ],
  jebakan: [
    "<code>SUM</code> di dalam <code>SUMX</code> atau calculated column tidak menyaring per baris. Butuh <code>CALCULATE</code> untuk context transition.",
    "Filter di <code>CALCULATE</code> mengganti filter lama di kolom yang sama; <code>KEEPFILTERS</code> menambahkannya.",
    "Tahun berjalan dibandingkan dengan setahun penuh sebelumnya tampak turun, padahal periodenya tidak setara.",
    "Menu View Native Query yang abu-abu belum membuktikan folding gagal.",
    "RLS tidak membatasi Admin, Member, dan Contributor workspace.",
  ],
  lanjut: [
    { judul: "Learn DAX basics in Power BI Desktop", url: "https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-quickstart-learn-dax-basics", ket: "Latihan dasar DAX dengan berkas contoh Microsoft." },
  ],
  sumber: [
    { judul: "CALCULATE (DAX)", url: "https://learn.microsoft.com/en-us/dax/calculate-function-dax" },
    { judul: "Row-level security with Power BI", url: "https://learn.microsoft.com/en-us/fabric/security/service-admin-row-level-security" },
    { judul: "Data refresh in Power BI", url: "https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-data" },
    { judul: "Incremental refresh for semantic models", url: "https://learn.microsoft.com/en-us/power-bi/connect-data/incremental-refresh-overview" },
    { judul: "Query folding", url: "https://learn.microsoft.com/en-us/power-query/query-folding-basics" },
    { judul: "Direct Lake overview", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/direct-lake-overview" },
    { judul: "Power BI Desktop projects (PBIP)", url: "https://learn.microsoft.com/en-us/power-bi/developer/projects/projects-overview" },
    { judul: "Performance Analyzer", url: "https://learn.microsoft.com/en-us/power-bi/create-reports/performance-analyzer" },
    { judul: "Create and test an approval workflow with Power Automate", url: "https://learn.microsoft.com/en-us/power-automate/modern-approvals" },
    { judul: "Limits of automated, scheduled, and instant flows", url: "https://learn.microsoft.com/en-us/power-automate/limits-and-config" },
    { judul: "Link your Dataverse environment to Microsoft Fabric", url: "https://learn.microsoft.com/en-us/power-apps/maker/data-platform/azure-synapse-link-view-in-fabric" },
    { judul: "Data policies (Power Platform)", url: "https://learn.microsoft.com/en-us/power-platform/admin/wp-data-loss-prevention" },
  ],
  drills,
};
