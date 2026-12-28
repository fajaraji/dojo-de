// Capstone A: membangun gudang data TokoKita dari awal (raw → staging → dw → mart), lengkap dengan uji kualitas,
// rekonsiliasi dengan laporan keuangan, dan dokumentasi kolom.
// Setiap langkah dijalankan di transaksi yang dibatalkan. Karena itu setup setiap soal berisi hasil rujukan semua
// langkah sebelumnya, supaya kesalahan di satu langkah tidak menular ke langkah berikutnya.

/* ---------------------------------------------------------------- langkah 1: view staging */
import { drills, STG_TX, STG_CITIES, STG_MASTER_REST, STG_MASTER, STG, DIM_DATE, DIM_PRODUCT, DIM_CUSTOMER, DIMS, FACT_ORDER_LINE, FACT_PAYMENT, MART, noFk, UP_TO_DIMS, UP_TO_ORDER_LINE, UP_TO_FACTS, WAREHOUSE, QUALITY, COMMENTS } from "./soal/capstone-a.js";


const esc = (sql) => sql.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const DIAGRAM = `app.*   raw.*                sumber, tidak pernah diubah
   |
   v
stg.*                        staging: 8 view, satu per tabel sumber
   |
   v
dw.dim_*   dw.fact_*         inti: star schema (3 dimensi, 2 fakta)
   |
   v
mart.sales_monthly           ringkasan siap laporan
   |
   v
dq.hasil_uji   dq.rekonsiliasi_finance    hasil uji dan rekonsiliasi`;

const FOLDERS = `tokokita-dw/
  README.md                    tujuan, diagram, tabel, cara menjalankan, hasil
  docs/
    keputusan-desain.md        setiap keputusan: pilihan, alternatif, alasan, bukti
  sql/
    01_staging.sql             CREATE SCHEMA stg dan 8 view
    02_dim_date.sql
    03_dim_product.sql
    04_dim_customer.sql
    05_fact_order_line.sql
    06_fact_payment.sql
    07_mart_sales_monthly.sql
    08_dokumentasi.sql         COMMENT ON untuk setiap tabel dan kolom
    09_uji_kualitas.sql        dq.hasil_uji
    10_rekonsiliasi.sql        dq.rekonsiliasi_finance
  hasil/
    hasil_uji.md               salinan isi dq.hasil_uji
    rekonsiliasi.md            salinan isi dq.rekonsiliasi_finance`;

export default {
  id: "capstone-a",
  part: "capstone",
  title: "Capstone A: Gudang data TokoKita",
  topik: "Proyek utuh: staging, dimensi, fakta, mart, uji kualitas, rekonsiliasi, komentar kolom, dan README",
  lead: "Ini tugas pertamamu sebagai data engineer: membangun gudang data TokoKita yang angkanya dipercaya keuangan. Kamu mengerjakannya dari data mentah sampai serah terima, dan setiap tahap punya cara memeriksa sendiri.",
  minutes: 330,
  goals: [
    "Membangun gudang data TokoKita dari awal dengan lapisan raw → staging → dw → mart, langkah demi langkah.",
    "Menulis view staging yang menjadi satu-satunya pintu dari tabel sumber ke gudang data.",
    "Membangun ulang dimensi SCD tipe 1 dan tipe 2, tabel fakta, dan mart, lalu membuktikan grain dan totalnya cocok dengan sumber.",
    "Menyimpan kumpulan uji kualitas data dan laporan rekonsiliasi dengan keuangan sebagai bagian gudang data.",
    "Mendokumentasikan setiap kolom dengan <code>COMMENT ON</code>, menulis dokumen keputusan desain, dan menyusun semuanya sebagai proyek portofolio.",
  ],
  terms: [
    { term: "capstone", def: "Proyek penutup yang menggabungkan semua materi sebelumnya menjadi satu hasil kerja utuh." },
    { term: "portofolio", def: "Kumpulan hasil kerja yang bisa ditunjukkan ke perekrut sebagai bukti kemampuan, misalnya repositori proyek di GitHub." },
    { term: "repositori", def: "Folder proyek beserta riwayat perubahannya yang disimpan di layanan seperti GitHub. Sering disingkat <i>repo</i>." },
    { term: "README", def: "Berkas teks di folder utama proyek yang pertama kali dibaca orang: isi proyek, cara menjalankan, dan hasilnya." },
    { term: "komentar objek", def: "Keterangan teks yang disimpan database untuk tabel, view, atau kolom, ditulis dengan <code>COMMENT ON</code> dan dibaca dengan <code>col_description</code> atau <code>obj_description</code>." },
    { term: "dokumen keputusan desain", def: "Catatan setiap pilihan penting dalam proyek: apa yang dipilih, alternatifnya, alasannya, dan bukti dari data." },
  ],
  introduces: [],
  perintah: [
    { kelompok: "Dokumentasi di database", bentuk: "COMMENT ON TABLE skema.tabel IS 'keterangan'", arti: "Menyimpan keterangan tabel. Komentar baru mengganti yang lama." },
    { bentuk: "COMMENT ON COLUMN skema.tabel.kolom IS 'keterangan'", arti: "Keterangan satu kolom: arti bisnis, rumus, sumber. NULL menghapusnya." },
    { bentuk: "col_description('skema.tabel'::regclass, nomor_kolom)\nobj_description('skema.tabel'::regclass, 'pg_class')", arti: "Membaca komentar kolom dan tabel.", lain: true },
    { bentuk: "SELECT column_name, ordinal_position FROM information_schema.columns\nWHERE table_schema = 'skema' AND table_name = 'tabel'", arti: "Daftar kolom untuk dibuatkan kamus data." },
    { kelompok: "Pemeriksaan sesudah muatan", bentuk: "SELECT count(*) - count(DISTINCT kunci) FROM tabel", arti: "Jumlah baris ganda; harus 0." },
    { bentuk: "SELECT count(*) FILTER (WHERE a.nilai IS DISTINCT FROM b.nilai)\nFROM sumber AS a FULL JOIN gudang AS b ON a.kunci = b.kunci", arti: "Jumlah kelompok yang totalnya beda, termasuk yang hanya ada di satu sisi." },
  ],
  sections: [
    {
      title: "Permintaan pertama dari atasanmu",
      isi: [
        `<p>Senin pagi, data engineer senior meneruskan sebuah pesan kepadamu dengan satu kalimat tambahan: "Ini proyekmu."</p>
<blockquote class="tiket" lang="en"><b>Director, chat</b><p>We need monthly sales numbers we can trust. Please build the warehouse from the raw data, show that it reconciles with Finance, and document it so the next person can use it.</p></blockquote>
<p><i>Monthly</i> berarti per bulan. <i>Trust</i> berarti angkanya bisa dipercaya, jadi harus ada bukti. <i>Reconciles with Finance</i> berarti selisih dengan laporan keuangan dijelaskan sampai habis. <i>Document it</i> berarti orang berikutnya bisa memakainya tanpa bertanya kepadamu.</p>
<p>Proyek penutup seperti ini disebut <b>capstone</b>: semua materi sebelumnya dipakai untuk satu hasil kerja utuh. Sebelum menulis SQL, sepakati dulu kapan tugas ini selesai:</p>
<div class="tw"><table class="t"><tr><th>Bukti selesai</th><th>Cara memeriksa</th></tr>
<tr><td>Grain unik</td><td>Jumlah baris sama dengan jumlah nilai grain berbeda di setiap tabel fakta dan mart.</td></tr>
<tr><td>Total cocok dengan sumber</td><td>Total <code>net_amount</code> dan <code>amount</code> sama dengan yang dihitung langsung dari <code>app.*</code>, dan selisih dengan keuangan tanpa sisa yang belum terjelaskan.</td></tr>
<tr><td>Setiap kolom terdokumentasi</td><td>Tidak ada kolom di <code>dw</code> dan <code>mart</code> yang tanpa keterangan.</td></tr>
<tr><td>Keputusan dijelaskan</td><td>Setiap pilihan penting tercatat: apa, alternatifnya, alasannya, dan bukti dari data.</td></tr></table></div>
<p>Hanya ada satu perintah baru di proyek ini, <code>COMMENT ON</code>. Definisi tabelnya sama dengan dimensi dan tabel fakta yang sudah pernah kamu bangun, termasuk baris -1 di dimensi tanggal dan pelanggan. Bedanya, sekarang semua tabel gudang data membaca dari satu lapisan perantara, bukan langsung dari <code>app</code> dan <code>raw</code>.</p>
<p>Untuk menguji di setiap tahap, pegang potongan kecil yang bisa dihitung dengan tangan: delapan pesanan Sabtu, 21 September 2024. Isinya 14 baris dengan nilai bersih 3.061.200. Kalau sebuah tahap mengubah dua angka itu tanpa alasan, ada yang salah.</p>
<p>Setiap langkah adalah soal yang diperiksa otomatis. Mesin latihan membatalkan jawabanmu sesudah diperiksa, lalu untuk soal berikutnya ia membuat sendiri hasil rujukan semua langkah sebelumnya. Kesalahan di satu langkah tidak menular ke langkah sesudahnya. Simpan setiap jawabanmu di berkas sendiri, karena berkas itulah isi proyekmu.</p>`,
      ],
      cek: {
        q: "Temanmu ingin langsung menulis <code>CREATE TABLE</code> pertama. Apa yang sebaiknya beres lebih dulu?",
        opsi: [
          { t: "Kesepakatan bukti selesai dan angka pembanding", benar: true, kenapa: "Tanpa itu kamu tidak tahu kapan selesai, dan tidak punya angka untuk memeriksa tiap tahap." },
          { t: "Warna dan susunan grafik di laporan akhir", kenapa: "Tampilan datang jauh sesudah angkanya terbukti benar, dan belum ada yang diminta soal itu." },
          { t: "Nama semua index di setiap tabel gudang data", kenapa: "Index soal kecepatan. Sekarang yang belum ada adalah definisi benar." },
        ],
      },
    },
    {
      title: "Dari mana gudang data boleh membaca?",
      isi: [
        `<p>Tabel aplikasi ada di skema <code>app</code>, data mentah di <code>raw</code>. Keduanya tidak boleh kamu ubah. Kalau dimensi, fakta, dan laporan membaca langsung dari sana, aturan seperti "nama dirapikan dulu" akan ditulis ulang di banyak tempat, dan suatu hari berbeda. Jadi gudang datanya berlapis, dan dari staging sampai mart setiap lapisan hanya membaca lapisan tepat di atasnya:</p>
<pre class="sql"><code>${esc(DIAGRAM)}</code></pre>
<div class="tw"><table class="t"><tr><th>Lapisan</th><th>Skema</th><th>Isi</th><th>Langkah</th></tr>
<tr><td>Sumber</td><td><code>app</code>, <code>raw</code></td><td>tabel aplikasi dan data mentah, apa adanya</td><td>sudah ada</td></tr>
<tr><td>Staging</td><td><code>stg</code></td><td>view yang memilih kolom, merapikan teks, dan menghitung kolom turunan</td><td>1</td></tr>
<tr><td>Inti</td><td><code>dw</code></td><td>star schema: <code>dim_date</code>, <code>dim_product</code>, <code>dim_customer</code>, <code>fact_order_line</code>, <code>fact_payment</code></td><td>2 dan 3</td></tr>
<tr><td>Mart</td><td><code>mart</code></td><td><code>sales_monthly</code>, ringkasan per bulan</td><td>4</td></tr>
<tr><td>Kualitas data</td><td><code>dq</code></td><td>hasil uji dan rekonsiliasi, bukan data bisnis</td><td>5 dan 6</td></tr></table></div>
<p>Skema <code>dq</code> (<i>data quality</i>, kualitas data) dipisah dari <code>mart</code> supaya pengguna laporan tidak bercampur dengan tabel pemeriksaan. Hanya pemeriksaan yang boleh membaca lapisan mana pun, karena tugasnya membandingkan.</p>
<p>Lapisan pertama, <b>staging</b>, berupa satu view per tabel sumber yang dipakai, dengan nama yang sama: <code>stg.orders</code> dari <code>app.orders</code>, <code>stg.customer_snapshot</code> dari <code>raw.customer_snapshot</code>, dan seterusnya. Ada delapan: orders, order_items, payments, cities, categories, products, customers, dan customer_snapshot. Aturannya:</p>
<ul><li><b>Ambil kolom yang dipakai saja.</b> Email dan telepon pelanggan tidak dibawa, karena analisis ini tidak memerlukannya. Makin sedikit data pribadi yang dibawa, makin sedikit yang harus dijaga di lapisan berikutnya. Nama dibawa karena dipakai dimensi pelanggan. Ini keputusan proyek ini, bukan aturan umum.</li>
<li><b>Rapikan teks.</b> Nama memakai <code>trim</code>; <code>channel</code>, <code>status</code>, dan <code>method</code> memakai <code>lower(trim(…))</code>; <code>sku</code> memakai <code>upper(trim(…))</code>. Saat ini perapian itu tidak mengubah satu baris pun, tetapi berguna kalau sumber mulai mengirim 'Web ' atau 'SUCCESS'.</li>
<li><b>Hitung kolom turunan sekali.</b> <code>order_date</code>, <code>paid_date</code>, <code>gross_amount</code> (qty × unit_price), dan <code>net_amount</code> (gross dikurangi discount) dihitung di staging.</li></ul>`,
        { setup: STG, sql: "select order_id, line_no, qty, unit_price, discount, gross_amount, net_amount\nfrom stg.order_items\nwhere order_id = 104493\norder by line_no;", note: "gross_amount dan net_amount tidak ada di app.order_items. View menghitungnya sekali, untuk semua lapisan sesudahnya. Potongan 27.400 di baris pertama langsung terlihat." },
        `<p>Kenapa view, bukan tabel? View tidak menyalin data, isinya selalu sama dengan sumber terbaru, dan kalau aturan perapiannya salah, cukup view-nya yang diganti. Harganya, query view dihitung ulang setiap dipakai. Untuk data sebesar TokoKita seluruh gudang data tetap terbangun dalam hitungan detik; untuk sumber yang jauh lebih besar, staging bisa dibuat sebagai tabel.</p>
<p>Periksa dirimu: <code>stg.order_items</code> untuk delapan pesanan itu harus tetap 14 baris bernilai 3.061.200.</p>`,
      ],
      cek: {
        q: "Tim aplikasi mengganti nama kolom <code>shipping_fee</code> di <code>app.orders</code>. Semua lapisan di atasnya sudah memakai staging. Apa yang kamu ubah?",
        opsi: [
          { t: "View stg.orders saja, dengan alias nama lama", benar: true, kenapa: "Staging satu-satunya pintu ke sumber. Lapisan di atasnya tetap melihat nama yang sama." },
          { t: "Setiap query di dw dan mart yang memakai kolom itu", kenapa: "Itu yang terjadi kalau tidak ada staging. Dengan staging, nama baru diserap di satu tempat." },
          { t: "Kolom di app.orders, dikembalikan ke nama lamanya", kenapa: "Tabel sumber milik tim aplikasi. Gudang data yang menyesuaikan diri." },
        ],
      },
      latihan: ["capstone-a-01", "capstone-a-02", "capstone-a-03"],
    },
    {
      title: "Siapa, apa, dan kapan: tiga dimensi",
      isi: [
        `<p>Dimensi dibangun lebih dulu, karena tabel fakta butuh kuncinya. Tulis dulu grain setiap tabel sebagai satu kalimat:</p>
<div class="tw"><table class="t"><tr><th>Tabel</th><th>Satu baris</th><th>Kunci</th><th>Dibaca dari</th><th>Aturan</th><th>Baris</th></tr>
<tr><td><code>dw.dim_date</code></td><td>1 tanggal</td><td><code>date_key</code></td><td><code>generate_series</code></td><td><code>date_key</code> YYYYMMDD, dari <code>generate_series</code>, 2024 sampai 2025, plus baris -1 'Belum terjadi'</td><td>732</td></tr>
<tr><td><code>dw.dim_product</code></td><td>1 produk</td><td><code>product_sk</code> (identity), <code>product_id</code> unik</td><td><code>stg.products</code>, <code>stg.categories</code> dua kali</td><td>SCD tipe 1 dengan upsert; unknown member -1</td><td>151</td></tr>
<tr><td><code>dw.dim_customer</code></td><td>1 versi pelanggan</td><td><code>customer_sk</code> (identity always)</td><td><code>stg.customer_snapshot</code>, <code>stg.cities</code>, <code>stg.customers</code></td><td>SCD tipe 2 atas kota dan segmen; unknown member -1</td><td>1.947</td></tr></table></div>
<p>Aturan tanggal SCD tipe 2 tetap sama: versi pertama berlaku mulai <code>signup_date</code>, versi berikutnya mulai tanggal potret pertama yang menunjukkan nilai baru, <code>valid_to</code> sehari sebelum versi berikutnya, dan 9999-12-31 untuk versi terbaru. Hasilnya 1.946 versi untuk 1.500 pelanggan, ditambah unknown member. Periksa dengan pelanggan yang kamu kenal, Eko Harahap pemilik pesanan 104487:</p>`,
        { setup: UP_TO_DIMS, sql: "select customer_sk, city_name, segment, valid_from, valid_to, is_current\nfrom dw.dim_customer\nwhere customer_id = 1305\norder by valid_from;",
          note: "Tiga versi, tepat satu yang is_current. Versi yang berlaku pada 21 September 2024 masih yang di Tangerang, walau sekarang Eko tinggal di Banjarmasin." },
        `<aside class="jebak"><p>Kalau dua versi satu pelanggan rentangnya tumpang-tindih, baris faktanya nanti cocok dengan keduanya. Periksa dimensi sebelum melanjutkan, jangan sesudah angkanya aneh.</p></aside>`,
      ],
      cek: {
        q: "<code>dim_customer</code> hasilmu 1.947 baris seperti rujukan, tetapi satu pelanggan punya dua baris <code>is_current</code>. Apa yang kamu lakukan?",
        opsi: [
          { t: "Perbaiki dimensinya sebelum memuat fakta", benar: true, kenapa: "Jumlah baris yang cocok belum berarti isinya benar, dan kesalahan ini akan menular ke fakta." },
          { t: "Lanjutkan, karena jumlah barisnya sudah sama", kenapa: "Jumlah baris hanya satu pemeriksaan. Dua versi terbaru melanggar aturan SCD tipe 2." },
          { t: "Hapus salah satu versi itu dengan tangan", kenapa: "Muatan berikutnya membuatnya lagi. Yang salah adalah query pembentuk versi." },
        ],
      },
      latihan: ["capstone-a-04", "capstone-a-05", "capstone-a-06"],
    },
    {
      title: "Empat belas baris, masih empat belas?",
      isi: [
        `<p>Sekarang angkanya. Fakta menghubungkan setiap kejadian dengan dimensi, lalu mart meringkasnya:</p>
<div class="tw"><table class="t"><tr><th>Tabel</th><th>Satu baris</th><th>Kunci</th><th>Dibaca dari</th><th>Aturan</th><th>Baris</th></tr>
<tr><td><code>dw.fact_order_line</code></td><td>1 produk di 1 pesanan</td><td><code>(order_id, line_no)</code></td><td><code>stg.order_items</code>, <code>stg.orders</code></td><td>point-in-time join pada tanggal pesan; kunci tidak ditemukan diisi -1</td><td>28.495</td></tr>
<tr><td><code>dw.fact_payment</code></td><td>1 transaksi pembayaran</td><td><code>payment_id</code></td><td><code>stg.payments</code>, <code>stg.orders</code></td><td>versi pelanggan pada tanggal bayar</td><td>11.715</td></tr>
<tr><td><code>mart.sales_monthly</code></td><td>1 bulan pesanan</td><td><code>(year, month)</code></td><td>fakta isi pesanan, <code>dim_date</code>, <code>dim_customer</code></td><td><code>customer_count</code> menghitung <code>customer_id</code>, bukan versi</td><td>22</td></tr></table></div>
<p><i>Point-in-time join</i> berarti memilih versi pelanggan yang berlaku pada tanggal kejadian: <code>tanggal between valid_from and valid_to</code>. Sesudah fakta dimuat, periksa potongan kecilmu:</p>`,
        { setup: UP_TO_FACTS, sql: "select count(*) as baris,\n       sum(net_amount) as nilai_bersih,\n       count(*) filter (where customer_sk = -1) as tanpa_pelanggan\nfrom dw.fact_order_line\nwhere order_id between 104487 and 104494;",
          note: "14 baris, 3.061.200, dan tidak ada yang jatuh ke unknown member. Di seluruh data juga 0, tetapi kunci -1 tetap disiapkan untuk muatan berikutnya." },
        `<p>Potongan kecil cocok. Untuk seluruh data, jumlahkan nilai bersih di fakta dan bandingkan dengan sumbernya langsung, bukan dengan staging buatanmu sendiri:</p>`,
        { setup: UP_TO_FACTS, sql: "select (select sum(net_amount) from dw.fact_order_line) as di_fakta,\n       (select sum(qty * unit_price - discount) from app.order_items) as di_sumber;",
          note: "Keduanya Rp 5.782.717.000, dan jumlah barisnya 28.495 di kedua tempat. Pesanan batal ikut, karena yang dicatat adalah kejadian memesan." },
        `<p>Terakhir, mart. Urutan muat selalu dimensi, lalu fakta, lalu mart:</p>`,
        { setup: WAREHOUSE, sql: "select year, month, order_count, customer_count, net_amount\nfrom mart.sales_monthly\nwhere year = 2024 and month = 9;",
          note: "Bulan tempat delapan pesananmu berada: 516 pesanan dari 379 pelanggan." },
      ],
      cek: {
        q: "Total di fakta sama persis dengan sumber, tetapi <code>customer_count</code> di mart lebih besar dari jumlah pelanggan sumber pada bulan yang sama. Dugaan yang paling masuk akal?",
        opsi: [
          { t: "Mart menghitung customer_sk, bukan customer_id", benar: true, kenapa: "Pelanggan yang pindah atau naik segmen di tengah bulan punya dua customer_sk dan terhitung dua kali." },
          { t: "Ada baris pesanan yang hilang dari fakta", kenapa: "Baris hilang membuat total lebih kecil dan pelanggan lebih sedikit, bukan sebaliknya." },
          { t: "Mart dimuat sebelum dimensi tanggal ada", kenapa: "Tanpa dimensi tanggal muatannya gagal atau kosong, bukan kelebihan pelanggan." },
        ],
      },
      latihan: ["capstone-a-07", "capstone-a-08", "capstone-a-09"],
    },
    {
      title: "Sesudah setiap muatan: barisnya, uangnya, kembarannya",
      isi: [
        `<p>Data engineer senior memberi satu kebiasaan: "Jangan buka laporan sebelum tiga pertanyaan ini terjawab. Barisnya lengkap? Uangnya sama? Ada yang dobel?" Pembandingnya selalu sumber di <code>app</code>, bukan lapisan buatanmu.</p>
<h3>1. Jumlah baris</h3>`,
        { setup: WAREHOUSE, sql: "select 'isi pesanan' as apa,\n       (select count(*) from app.order_items) as di_sumber,\n       (select count(*) from dw.fact_order_line) as di_gudang\nunion all\nselect 'pembayaran',\n       (select count(*) from app.payments),\n       (select count(*) from dw.fact_payment);", note: "28.495 dan 11.715, sama di kedua sisi." },
        `<h3>2. Jumlah uang, per bulan</h3>
<p>Total keseluruhan bisa sama walaupun uangnya pindah bulan. Jadi bandingkan per bulan, lalu hitung bulan yang berbeda:</p>`,
        { setup: WAREHOUSE, sql: "with sumber as (\n  select extract(year from o.order_ts) as year, extract(month from o.order_ts) as month,\n         sum(i.qty * i.unit_price - i.discount) as nilai\n  from app.orders as o\n  join app.order_items as i on i.order_id = o.order_id\n  group by 1, 2\n)\nselect count(*) as bulan_diperiksa,\n       count(*) filter (where m.net_amount is distinct from s.nilai) as bulan_beda\nfrom sumber as s\nfull join mart.sales_monthly as m on m.year = s.year and m.month = s.month;", note: "22 bulan diperiksa, 0 yang beda. FULL JOIN membuat bulan yang hanya ada di satu sisi ikut terhitung beda." },
        `<h3>3. Baris ganda</h3>`,
        { setup: WAREHOUSE, sql: "select count(*) as baris,\n       count(*) - count(distinct payment_id) as ganda\nfrom dw.fact_payment;", note: "ganda harus 0." },
        `<p>Kalau salah satu tidak cocok, gejalanya sudah memberi petunjuk:</p>
<div class="tw"><table class="t"><tr><th>Yang terlihat</th><th>Cari di</th></tr>
<tr><td>baris di gudang lebih banyak</td><td>JOIN ke dimensi yang lupa syarat tanggal, atau berkas muat dijalankan dua kali</td></tr>
<tr><td>baris di gudang lebih sedikit</td><td>JOIN biasa yang membuang baris tanpa pasangan, atau WHERE yang terlalu ketat</td></tr>
<tr><td>baris sama, uang beda</td><td>rumus di staging</td></tr></table></div>
<p>Jalankan juga seluruh berkas muat sekali lagi di database latihan dari nol. Kalau hasil ketiga pemeriksaan berbeda dari putaran pertama, ada langkah yang bergantung pada keadaan lama.</p>`,
      ],
      cek: {
        q: "Total uang di mart sama persis dengan sumber, tetapi pemeriksaan per bulan menunjukkan 2 bulan beda. Apa dugaan yang masuk akal?",
        opsi: [
          { t: "Sebagian pesanan ditempatkan di bulan yang salah", benar: true, kenapa: "Uang yang pindah dari satu bulan ke bulan lain tidak mengubah total keseluruhan." },
          { t: "Ada baris pesanan yang hilang dari gudang", kenapa: "Baris hilang membuat total keseluruhan lebih kecil." },
          { t: "Ada baris pesanan yang termuat dua kali", kenapa: "Baris dobel membuat total keseluruhan lebih besar." },
        ],
      },
      latihan: ["capstone-a-20", "capstone-a-21"],
    },
    {
      title: "Semua uji lulus. Benarkah angkanya benar?",
      isi: [
        `<p>Atasanmu tidak mau mengandalkan "kemarin saya cek". Pemeriksaan harus disimpan dan bisa dijalankan ulang. Polanya dari bab uji kualitas data: setiap uji menghitung baris pelanggar, hasilnya masuk <code>dq.hasil_uji</code> (<code>nama_uji</code>, <code>jumlah_pelanggar</code>, <code>hasil</code>). Sekarang yang diuji tabel buatanmu sendiri:</p>
<div class="tw"><table class="t"><tr><th>nama_uji</th><th>Pelanggar</th></tr>
<tr><td><code>unique_fact_order_line</code></td><td>kunci <code>(order_id, line_no)</code> yang muncul lebih dari sekali</td></tr>
<tr><td><code>not_null_fact_order_line</code></td><td>baris fakta yang salah satu kunci dimensinya kosong</td></tr>
<tr><td><code>relasi_fact_order_line</code></td><td>baris fakta yang salah satu kuncinya terisi tetapi tidak ada di dimensinya (orphan)</td></tr>
<tr><td><code>unique_fact_payment</code></td><td><code>payment_id</code> yang muncul lebih dari sekali</td></tr>
<tr><td><code>accepted_status_fact_payment</code></td><td>pembayaran yang statusnya bukan success atau refunded, termasuk NULL</td></tr>
<tr><td><code>scd2_satu_versi_terbaru</code></td><td>pelanggan yang jumlah versi <code>is_current</code>-nya bukan 1</td></tr>
<tr><td><code>scd2_tanpa_tumpang_tindih</code></td><td>pasangan versi satu pelanggan yang rentang tanggalnya tumpang-tindih</td></tr>
<tr><td><code>freshness_fact_order_line</code></td><td>1 kalau tanggal pesanan terbaru di fakta lebih awal dari <code>date '2025-10-31'</code></td></tr>
<tr><td><code>rekonsiliasi_baris_order_items</code></td><td>baris <code>stg.order_items</code> yang tidak ada di fakta</td></tr>
<tr><td><code>rekonsiliasi_mart_net_amount</code></td><td>bulan di mart yang <code>net_amount</code>-nya beda dengan jumlah di fakta</td></tr></table></div>`,
        { setup: WAREHOUSE, sql: `${QUALITY}\n\nselect * from dq.hasil_uji;`, note: "Sepuluh uji, semua jumlah_pelanggar 0. Simpan hasil ini sebagai bukti uji." },
        `<p>Sekarang lihat kesalahan yang paling gampang terjadi: <code>dim_customer</code> digabung tanpa syarat tanggal.</p>`,
        { setup: UP_TO_DIMS, sql: "select count(*) as baris,\n       count(distinct (oi.order_id, oi.line_no)) as grain_unik,\n       sum(oi.net_amount) as nilai_bersih\nfrom stg.order_items as oi\njoin stg.orders as o on o.order_id = oi.order_id\njoin dw.dim_customer as c on c.customer_id = o.customer_id\nwhere oi.order_id between 104487 and 104494;",
          note: "26 baris untuk 14 grain, dan nilainya 5.771.800, bukan 3.061.200." },
        `<p>Di seluruh data, fakta seperti itu berisi 37.695 baris, bukan 28.495, dan nilai bersihnya Rp 7.640.847.400, bukan Rp 5.782.717.000. Yang gagal hanya uji unique. Uji mart tetap lulus, karena mart dihitung dari fakta yang sama salahnya. Dua lapisan buatanmu yang cocok satu sama lain belum membuktikan isinya benar. Itu sebabnya total juga dibandingkan dengan sumber.</p>`,
      ],
      cek: {
        q: "Semua uji lulus sesudah kamu mengubah query pemuat fakta. Apa lagi yang kamu jalankan sebelum melaporkan \"sudah benar\"?",
        opsi: [
          { t: "Banding total fakta dengan total dari app.*", benar: true, kenapa: "Hanya pembanding di luar buatanmu yang menangkap kesalahan yang menjalar ke semua lapisan." },
          { t: "Uji yang sama sekali lagi supaya pasti", kenapa: "Query yang sama pada data yang sama memberi hasil yang sama, tanpa informasi baru." },
          { t: "Banding total mart dengan total fakta lagi", kenapa: "Itu sudah diuji, dan keduanya sama-sama turunan fakta yang mungkin salah." },
        ],
      },
      latihan: ["capstone-a-10", "capstone-a-11"],
    },
    {
      title: "Keuangan: angkamu tidak sama dengan punyaku",
      isi: [
        `<p>Laporan keuangan mencatat uang yang diterima. Martmu mencatat nilai barang yang dipesan. Sebelum menyebut salah satunya keliru, hitung delapan pesananmu:</p>`,
        { setup: UP_TO_FACTS, sql: "select o.order_id, o.status,\n       sum(f.net_amount) as nilai_barang, o.shipping_fee as ongkir,\n       coalesce((select sum(p.amount) from dw.fact_payment as p\n                 where p.order_id = o.order_id\n                   and p.status = 'success'), 0) as uang_masuk\nfrom stg.orders as o\njoin dw.fact_order_line as f on f.order_id = o.order_id\nwhere o.order_id between 104487 and 104494\ngroup by o.order_id, o.status, o.shipping_fee\norder by o.order_id;",
          note: "Uang masuk hampir selalu nilai barang ditambah ongkir. Pengecualiannya 104492 yang batal." },
        `<p>Jumlahkan: barang 3.061.200, dikurangi pesanan batal 147.900, ditambah ongkir tujuh pesanan yang dibayar 75.000, hasilnya 2.988.300. Sama dengan uang masuk. Selisih itu bukan kesalahan. Tugasmu memecahnya menjadi penyebab: ongkos kirim pesanan yang dibayar, pesanan batal, pesanan belum dibayar, dan beda bulan bayar (pesanan di satu bulan, uangnya masuk di bulan lain), lalu memastikan sisanya nol.</p>
<p>Bedanya dengan bab rekonsiliasi, angkanya sekarang dihitung dari gudang datamu: nilai pesanan dari <code>dw.fact_order_line</code>, uang masuk dari <code>dw.fact_payment</code> berstatus success, bulan dari <code>dw.dim_date</code>, serta status dan ongkos kirim dari <code>stg.orders</code>. Simpan sebagai view <code>dq.rekonsiliasi_finance</code>, supaya ikut terbarui setiap gudang data dimuat ulang.</p>
<p>Untuk 22 bulan, selisih seluruhnya −Rp 213.285.700: ongkos kirim +Rp 141.943.000, pesanan batal −Rp 353.685.100, belum dibayar −Rp 1.543.600 (hanya Oktober 2025), dan beda bulan bayar 0. Per bulan angkanya tidak nol, tetapi kalau 22 bulan dijumlahkan semuanya saling menutup, karena uangnya hanya pindah dari satu bulan ke bulan lain. Kolom <code>belum_terjelaskan</code> bernilai 0 di semua bulan. Hasil ini sama dengan bab rekonsiliasi yang menghitung langsung dari <code>app.*</code>, jadi gudang datamu tidak menghilangkan dan tidak menambah uang.</p>`,
      ],
      cek: {
        q: "Rekonsiliasimu menyisakan <code>belum_terjelaskan</code> Rp 250.000 di satu bulan. Bagaimana kamu melaporkannya?",
        opsi: [
          { t: "Sebut bulan dan sisanya, lalu telusuri pesanannya", benar: true, kenapa: "Sisa yang tidak nol berarti ada penyebab yang belum kamu pahami. Itu harus terlihat." },
          { t: "Masukkan sisanya ke kolom ongkir supaya nol", kenapa: "Angkanya jadi rapi tetapi bohong, dan penyebab aslinya tidak pernah ditemukan." },
          { t: "Abaikan, karena kecil dibanding total penjualan", kenapa: "Kecil tidak berarti wajar. Kesalahan kecil bisa berasal dari aturan yang salah di banyak baris." },
        ],
      },
      latihan: ["capstone-a-12", "capstone-a-13", "capstone-a-14"],
    },
    {
      title: "Kolom net_amount itu isinya apa?",
      isi: [
        `<p>Besok orang lain membuka <code>mart.sales_monthly</code> dan menebak: <code>net_amount</code> termasuk ongkir atau tidak? Jawabannya bisa disimpan di database, menempel pada kolomnya. Keterangan itu disebut <b>komentar objek</b>:</p>
<pre class="sql"><code>comment on table mart.sales_monthly is 'keterangan tabel';
comment on column mart.sales_monthly.net_amount is 'keterangan kolom';</code></pre>
<p>Menurut dokumentasi PostgreSQL, setiap objek hanya menyimpan satu komentar. COMMENT baru menggantinya, dan NULL atau teks kosong menghapusnya. Komentar ikut terhapus saat objeknya dihapus. Semua pengguna yang tersambung ke database bisa membacanya, jadi jangan menulis rahasia di dalamnya.</p>
<p><code>col_description(tabel, nomor_kolom)</code> membaca komentar satu kolom, dan <code>obj_description(tabel, 'pg_class')</code> komentar tabel atau view (<code>pg_class</code> adalah katalog tempat PostgreSQL mencatat tabel dan view). Tabelnya ditulis <code>'mart.sales_monthly'::regclass</code>, yang mengubah nama menjadi nomor pengenal internal. Daftar kolom diambil dari <code>information_schema.columns</code>, katalog standar dengan satu baris per kolom, dan kolom <code>ordinal_position</code>-nya (urutan kolom di tabel) dipakai sebagai nomor kolom. Di tabel proyek ini pasangan itu tepat:</p>`,
        { setup: WAREHOUSE, sql: `${COMMENTS}\n\nselect c.column_name,\n       col_description('mart.sales_monthly'::regclass, c.ordinal_position::integer) as keterangan\nfrom information_schema.columns as c\nwhere c.table_schema = 'mart' and c.table_name = 'sales_monthly'\norder by c.ordinal_position;`, note: "Satu baris per kolom beserta keterangannya. Ini sudah kamus data untuk README." },
        `<p>Keterangan yang baik menyebut arti bisnis, rumus, dan sumbernya: "Nilai bersih dalam rupiah: gross_amount dikurangi discount, tanpa ongkos kirim". Karena kamus datanya dibuat dengan query, dokumentasi dan tabel tidak saling tertinggal.</p>`,
      ],
      cek: {
        q: "Rumus <code>net_amount</code> berubah. Keterangan kolomnya sudah ditulis bulan lalu. Apa yang terjadi kalau kamu tidak menyentuhnya?",
        opsi: [
          { t: "Keterangan lama tetap tampil dan menyesatkan", benar: true, kenapa: "Database menyimpan teks apa adanya dan tidak tahu rumusnya berubah. Perbarui bersama query-nya." },
          { t: "PostgreSQL menghapus komentar kolom itu", kenapa: "Komentar terhapus saat objeknya dihapus, bukan saat rumus pengisinya berubah." },
          { t: "PostgreSQL menyesuaikan teksnya sendiri", kenapa: "Komentar hanya teks bebas. Database tidak membaca maknanya." },
        ],
      },
      latihan: ["capstone-a-15", "capstone-a-16"],
    },
    {
      title: "Serah terima: apa yang dilihat orang berikutnya?",
      isi: [
        `<p>Angkanya terbukti. Sekarang jawabanmu yang tersebar harus menjadi sesuatu yang bisa dibuka orang lain, termasuk perekrut. Kumpulan hasil kerja seperti itu disebut <b>portofolio</b>. GitHub menyimpan satu proyek sebagai <b>repositori</b> (<i>repo</i>), folder beserta riwayat perubahannya. Susunannya:</p>
<pre class="sql"><code>${esc(FOLDERS)}</code></pre>
<p>Berkas <code>sql/</code> diberi nomor sesuai urutan menjalankannya. <b>README</b> dibaca pertama kali, jadi isinya tujuan proyek dalam dua atau tiga kalimat, diagram lapisan seperti di atas, daftar tabel dengan grain, kunci, dan jumlah baris beserta kamus datanya, cara menjalankan (urutan berkas <code>sql/</code> di database PostgreSQL berisi data TokoKita), dan hasil: isi <code>dq.hasil_uji</code> serta ringkasan <code>dq.rekonsiliasi_finance</code>.</p>
<p>Berkas kedua yang penting adalah <b>dokumen keputusan desain</b>. Isinya pilihanmu beserta alternatif, alasan, dan bukti: staging sebagai view; email dan telepon tidak dibawa; SCD tipe 1 untuk produk dan tipe 2 untuk kota dan segmen; unknown member -1; ongkos kirim tidak masuk fakta isi pesanan karena grain-nya per pesanan; pembayaran menjadi fakta sendiri karena satu pesanan bisa punya nol, satu, atau dua pembayaran; star schema dibanding one big table; dan kenapa mart berbeda dengan keuangan. Kalau sebuah alasan hanya asumsimu, tulis sebagai asumsi.</p>
<p>Sebelum menyerahkan, telusuri urutan berkas <code>sql/</code> sekali lagi: setiap berkas hanya boleh membaca hasil berkas sebelumnya. Isi tiap berkas bisa dicoba di soal langkah yang sesuai di bab ini.</p>
<p>Model di proyek ini masih sederhana. Kalau suatu hari datanya lebih rumit, lanjutannya ada di Bagian 2: <a href="#model-08">dimensi yang lebih rumit</a>, <a href="#model-09">Data Vault</a>, dan <a href="#model-10">cara membaca model data milik orang lain</a>.</p>`,
      ],
      cek: {
        q: "Perekrut hanya punya dua menit membuka repo-mu. Apa yang paling menentukan ia bisa menilai pekerjaanmu?",
        opsi: [
          { t: "README berisi tujuan, diagram, dan hasil uji", benar: true, kenapa: "Itu yang dibaca pertama, dan langsung menunjukkan apa yang dibangun serta buktinya." },
          { t: "Berkas SQL yang panjang tanpa penjelasan", kenapa: "Perekrut tidak akan menebak tujuan dari ratusan baris SQL dalam dua menit." },
          { t: "Salinan lengkap seluruh data sumber proyek", kenapa: "Data tidak menunjukkan keputusanmu, dan membuat repo berat." },
        ],
      },
      latihan: ["capstone-a-18"],
    },
  ],
  tsql: [
    { pg: "create schema stg;", tsql: "create schema stg;\nGO", note: "Menurut dokumentasi, CREATE SCHEMA harus dijalankan sebagai batch tersendiri. Batch adalah kelompok perintah yang dikirim ke server sekaligus." },
    { pg: "create view stg.orders as select …;", tsql: "create view stg.orders as select …;\nGO", note: "CREATE VIEW harus menjadi perintah pertama di batch-nya, jadi setiap view di berkas staging dipisah dengan GO. SELECT di dalam view tidak boleh memakai ORDER BY kecuali bersama TOP, dan ORDER BY itu pun tidak menjamin urutan hasil saat view dibaca." },
    { pg: "(tidak ada; PostgreSQL menerima banyak perintah sekaligus)", tsql: "GO", note: "GO bukan perintah T-SQL. GO dikenali oleh sqlcmd dan osql (program untuk menjalankan SQL dari baris perintah) dan editor SQL Server Management Studio sebagai tanda akhir batch, dan tidak pernah dikirim ke server. GO harus di baris sendiri (boleh diikuti komentar) dan tidak boleh diikuti titik koma. Variabel lokal hanya berlaku sampai GO berikutnya." },
    { pg: "create or replace view …", tsql: "create or alter view …", note: "CREATE OR ALTER tersedia mulai SQL Server 2016 SP1. Berguna supaya berkas sql/ bisa dijalankan ulang." },
    { pg: "product_sk integer generated by default as identity", tsql: "product_sk int identity(1, 1)", note: "Seperti di bab membangun dimensi: baris -1 hanya bisa dimasukkan setelah SET IDENTITY_INSERT dw.dim_product ON, dan daftar kolom wajib ditulis." },
    { pg: "order_ts timestamp; order_ts::date", tsql: "order_ts datetime2; cast(order_ts as date)", note: "Pakai datetime2, bukan datetime, seperti di bab load bertahap. Di SQL Server, tipe diubah dengan CAST atau CONVERT. Tanda :: memang ada di T-SQL, tetapi dokumentasi memakainya untuk keperluan lain, bukan untuk mengubah tipe." },
    { pg: "insert … on conflict (product_id) do update set …", tsql: "merge dw.dim_product as t using (…) as s on t.product_id = s.product_id when matched then update set … when not matched by target then insert (…) values (…);", note: "Dokumentasi sintaks INSERT di SQL Server tidak memuat ON CONFLICT; padanannya MERGE. MERGE wajib diakhiri titik koma." },
    { pg: "primary key (order_id, line_no)", tsql: "primary key nonclustered (order_id, line_no); create clustered columnstore index cci_fact_order_line on dw.fact_order_line;", note: "Seperti di bab tabel fakta: columnstore index adalah bentuk standar untuk tabel fakta besar di SQL Server, dan primary key ditulis NONCLUSTERED karena bawaannya CLUSTERED." },
    { pg: "count(*) filter (where is_current)", tsql: "sum(case when is_current = 1 then 1 else 0 end)", note: "Sintaks COUNT di dokumentasi SQL Server tidak memuat FILTER. Di sini is_current dibuat bertipe bit, tipe bilangan bulat yang hanya berisi 1, 0, atau NULL, dan dokumentasi menyebut bit bisa dipakai untuk menyimpan nilai benar/salah." },
    { pg: "comment on column mart.sales_monthly.net_amount is '…';", tsql: "exec sp_addextendedproperty @name = N'MS_Description', @value = N'…', @level0type = 'SCHEMA', @level0name = N'mart', @level1type = 'TABLE', @level1name = N'sales_monthly', @level2type = 'COLUMN', @level2name = N'net_amount';", note: "SQL Server menyimpan keterangan sebagai extended property: pasangan nama dan nilai pada objek, dengan nama bebas; contoh di dokumentasi memakai nama seperti MS_Description dan Caption. Untuk kolom, skema (level 0) dan tabel (level 1) wajib disebut. Nilainya paling besar 7.500 byte." },
    { pg: "col_description('mart.sales_monthly'::regclass, nomor_kolom)", tsql: "select name, value from sys.extended_properties where major_id = object_id('mart.sales_monthly') and minor_id = columnproperty(object_id('mart.sales_monthly'), 'net_amount', 'ColumnId');", note: "sys.extended_properties berisi satu baris per extended property. Untuk kolom, major_id adalah object_id tabelnya dan minor_id adalah column_id kolom itu; untuk tabelnya sendiri, minor_id bernilai 0." },
  ],
  summary: [
    "Gudang data dibangun berlapis: <code>app</code>/<code>raw</code> → <code>stg</code> (view) → <code>dw</code> (star schema) → <code>mart</code>, dengan hasil pemeriksaan di <code>dq</code>. Dari staging sampai mart, setiap lapisan hanya membaca lapisan tepat di atasnya; pemeriksaan boleh membaca semuanya.",
    "Staging memilih kolom yang dipakai, merapikan teks, dan menghitung kolom turunan sekali, sehingga semua tabel sesudahnya memakai rumus yang sama.",
    "Tulis grain dan kunci setiap tabel dulu. Muat dimensi, lalu fakta, lalu mart.",
    "Kumpulan uji di <code>dq.hasil_uji</code> menjaga grain, kunci, nilai, SCD tipe 2, kesegaran, dan kecocokan antarlapisan. Cocok antarlapisan belum cukup; bandingkan juga total dengan sumber.",
    "<code>dq.rekonsiliasi_finance</code> memecah selisih finance dan mart per penyebab dari tabel gudang data sendiri, sampai sisa yang belum terjelaskan 0.",
    "<code>COMMENT ON</code> menyimpan keterangan tabel dan kolom; <code>col_description</code> dan <code>obj_description</code> membacanya, sehingga kamus data bisa dibuat dengan query.",
    "Portofolio: folder <code>sql/</code> bernomor, README dengan diagram, tabel, cara menjalankan, dan hasil uji, serta dokumen keputusan desain dengan bukti dari data.",
  ],
  drills,
};
