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
  minutes: 300,
  goals: [
    "Membangun gudang data TokoKita dari awal dengan lapisan raw → staging → dw → mart, langkah demi langkah.",
    "Menulis view staging yang menjadi satu-satunya pintu dari tabel sumber ke gudang data.",
    "Membangun ulang dimensi SCD tipe 1 dan tipe 2, tabel fakta, dan mart di atas lapisan staging, lalu membuktikan grain dan totalnya cocok dengan sumber.",
    "Menyimpan kumpulan uji kualitas data dan laporan rekonsiliasi dengan finance sebagai bagian gudang data.",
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
  sections: [
    {
      title: "Tujuan capstone",
      html: `<p><b>Capstone</b> adalah proyek penutup yang menggabungkan semua materi sebelumnya. Di bab ini kamu membangun gudang data TokoKita dari awal dalam enam langkah: view staging, tiga dimensi, dua tabel fakta, satu mart, kumpulan uji kualitas data, dan laporan rekonsiliasi dengan laporan keuangan. Hasilnya dirapikan menjadi <b>portofolio</b>, yaitu kumpulan hasil kerja yang bisa kamu tunjukkan ke perekrut.</p>
<p>Hanya ada satu perintah baru, <code>COMMENT ON</code>, untuk menyimpan keterangan setiap kolom di database. Definisi tabel sama dengan bab membangun dimensi dan bab tabel fakta, termasuk baris -1 di dimensi tanggal dan dimensi pelanggan. Bedanya, semua tabel gudang data sekarang membaca dari lapisan staging, bukan langsung dari <code>app.*</code> dan <code>raw.*</code>.</p>
<p>Setiap langkah adalah soal build yang diperiksa otomatis. Mesin latihan membatalkan setiap jawaban setelah selesai, jadi sebelum jawabanmu dijalankan, mesin membuat dulu hasil rujukan semua langkah sebelumnya. Kalau jawabanmu di langkah 2 salah, langkah 3 tetap dikerjakan di atas dimensi yang benar. Simpan jawaban setiap langkah di berkas sendiri; berkas-berkas itu nanti menjadi isi proyekmu.</p>`,
    },
    {
      title: "Arsitektur: raw → staging → dw → mart",
      html: `<p>Data mengalir melewati lapisan yang dibahas di bab gudang data. Setiap lapisan punya skema sendiri, dan setiap lapisan hanya membaca dari lapisan tepat di atasnya:</p>
<pre class="sql"><code>${esc(DIAGRAM)}</code></pre>
<div class="tw"><table class="t"><tr><th>Lapisan</th><th>Skema</th><th>Isi</th><th>Langkah</th></tr>
<tr><td>Raw / sumber</td><td><code>app</code>, <code>raw</code></td><td>Tabel aplikasi dan data mentah, apa adanya</td><td>sudah ada</td></tr>
<tr><td>Staging</td><td><code>stg</code></td><td>View yang memilih kolom, merapikan teks, dan menghitung kolom turunan</td><td>1</td></tr>
<tr><td>Core (inti)</td><td><code>dw</code></td><td>Star schema: <code>dim_date</code>, <code>dim_product</code>, <code>dim_customer</code>, <code>fact_order_line</code>, <code>fact_payment</code></td><td>2–3</td></tr>
<tr><td>Mart</td><td><code>mart</code></td><td><code>sales_monthly</code>, ringkasan per bulan</td><td>4</td></tr>
<tr><td>Kualitas data</td><td><code>dq</code></td><td>Hasil uji dan laporan rekonsiliasi, bukan data bisnis</td><td>5–6</td></tr></table></div>
<p>Skema <code>dq</code> (<i>data quality</i>, kualitas data) dari bab uji kualitas data dipisah dari <code>mart</code>, supaya pengguna laporan tidak tercampur dengan tabel pemeriksaan.</p>`,
    },
    {
      title: "Langkah 1: view staging",
      html: `<p>Staging dibuat sebagai view, satu untuk setiap tabel sumber yang dipakai, dengan nama yang sama: <code>stg.orders</code> dari <code>app.orders</code>, <code>stg.customer_snapshot</code> dari <code>raw.customer_snapshot</code>, dan seterusnya. Ada delapan: orders, order_items, payments, cities, categories, products, customers, dan customer_snapshot. Aturannya:</p>
<ul><li><b>Ambil hanya kolom yang dipakai.</b> Email dan telepon pelanggan tidak dibawa. Keduanya tidak dipakai analisis di proyek ini, dan makin sedikit data pribadi yang dibawa, makin sedikit yang harus dijaga di lapisan berikutnya. Nama pelanggan tetap dibawa karena dipakai dimensi pelanggan. Ini keputusan bab ini, bukan aturan umum.</li>
<li><b>Rapikan teks.</b> Nama memakai <code>trim</code>; kode seperti <code>channel</code>, <code>status</code>, dan <code>method</code> memakai <code>lower(trim(…))</code>; <code>sku</code> memakai <code>upper(trim(…))</code>. Hasil hitungan: saat ini perapian itu tidak mengubah satu baris pun di tabel sumbernya. Perapian tetap ditulis supaya kalau sumber mulai mengirim 'Web ' atau 'SUCCESS', laporan per channel tidak pecah menjadi kelompok baru.</li>
<li><b>Hitung kolom turunan sekali.</b> <code>order_date</code> (<code>order_ts::date</code>), <code>paid_date</code>, <code>gross_amount</code> (qty × unit_price), dan <code>net_amount</code> (gross dikurangi discount) dihitung di staging, sehingga semua lapisan berikutnya memakai rumus yang sama.</li></ul>
<p>Kenapa view, bukan tabel? View tidak menyalin data, isinya selalu sama dengan sumber terbaru, dan kalau aturan perapiannya salah, cukup view-nya yang diganti. Harganya, query view dihitung ulang setiap kali dipakai. Untuk data sebesar TokoKita, seluruh gudang data tetap terbangun dalam hitungan detik; untuk sumber yang jauh lebih besar, staging bisa dibuat sebagai tabel.</p>`,
      examples: [{ setup: STG, sql: "select order_id, line_no, qty, unit_price, discount, gross_amount, net_amount\nfrom stg.order_items\nwhere order_id = 100001\norder by line_no;", note: "Kolom gross_amount dan net_amount tidak ada di app.order_items. Keduanya dihitung oleh view, sekali, untuk semua lapisan sesudahnya." }],
    },
    {
      title: "Langkah 2–4: tabel yang harus dibuat",
      html: `<p>Tulis grain setiap tabel sebagai kalimat sebelum menulis SQL. Tabel berikut adalah definisi yang diperiksa di soal; jumlah barisnya dihitung dari hasil rujukan.</p>
<div class="tw"><table class="t"><tr><th>Tabel</th><th>Grain</th><th>Kunci</th><th>Dibaca dari</th><th>Aturan</th><th>Baris</th></tr>
<tr><td><code>dw.dim_date</code></td><td>1 tanggal</td><td><code>date_key</code> YYYYMMDD</td><td><code>generate_series</code></td><td>1 Januari 2024 sampai 31 Desember 2025, ditambah baris -1 'Belum terjadi'</td><td>732</td></tr>
<tr><td><code>dw.dim_product</code></td><td>1 produk</td><td><code>product_sk</code> (identity), <code>product_id</code> unik</td><td><code>stg.products</code>, <code>stg.categories</code> dua kali</td><td>SCD tipe 1 dengan upsert; unknown member -1</td><td>151</td></tr>
<tr><td><code>dw.dim_customer</code></td><td>1 versi pelanggan</td><td><code>customer_sk</code> (identity always)</td><td><code>stg.customer_snapshot</code>, <code>stg.cities</code>, <code>stg.customers</code></td><td>SCD tipe 2 atas kota dan segmen; unknown member -1</td><td>1.947</td></tr>
<tr><td><code>dw.fact_order_line</code></td><td>1 produk di 1 pesanan</td><td><code>(order_id, line_no)</code></td><td><code>stg.order_items</code>, <code>stg.orders</code></td><td>Point-in-time join pada tanggal pesan; kunci yang tidak ditemukan diisi -1</td><td>28.495</td></tr>
<tr><td><code>dw.fact_payment</code></td><td>1 transaksi pembayaran</td><td><code>payment_id</code></td><td><code>stg.payments</code>, <code>stg.orders</code></td><td>Versi pelanggan pada tanggal bayar</td><td>11.715</td></tr>
<tr><td><code>mart.sales_monthly</code></td><td>1 bulan pesanan</td><td><code>(year, month)</code></td><td>fakta isi pesanan, <code>dim_date</code>, <code>dim_customer</code></td><td><code>customer_count</code> menghitung <code>customer_id</code>, bukan versi</td><td>22</td></tr></table></div>
<p>Aturan tanggal SCD tipe 2 tetap sama: versi pertama berlaku mulai <code>signup_date</code>, versi berikutnya mulai tanggal potret pertama yang menunjukkan nilai baru, <code>valid_to</code> sehari sebelum versi berikutnya, dan 9999-12-31 untuk versi terbaru. Hasilnya 1.946 versi untuk 1.500 pelanggan, ditambah unknown member.</p>
<p>Urutannya mengikuti bab load bertahap: dimensi dulu, baru fakta, baru mart. Di data ini setiap baris fakta menemukan pasangannya, jadi tidak ada baris fakta berkunci -1. Kunci -1 tetap disiapkan untuk muatan berikutnya.</p>`,
    },
    {
      title: "Langkah 5: kumpulan uji kualitas",
      html: `<p>Pola uji sama dengan bab uji kualitas data: setiap uji menghitung baris pelanggar, hasilnya disimpan di <code>dq.hasil_uji</code> (<code>nama_uji</code>, <code>jumlah_pelanggar</code>, <code>hasil</code>). Bedanya, yang diuji sekarang tabel buatanmu sendiri:</p>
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
<tr><td><code>rekonsiliasi_mart_net_amount</code></td><td>bulan di mart yang <code>net_amount</code>-nya beda dengan jumlah di fakta</td></tr></table></div>
<p>Pada gudang data rujukan, kesepuluh uji lulus. Supaya kamu bisa melihat uji yang gagal, soal langkah 5 memakai gudang data yang sengaja dirusak, dan soal berikutnya memakai fakta yang dimuat dengan JOIN ke <code>dw.dim_customer</code> tanpa syarat tanggal. Pada fakta itu, isinya 37.695 baris, bukan 28.495, dan nilai bersihnya Rp 7.640.847.400, bukan Rp 5.782.717.000. Yang gagal hanya uji unique. Uji mart tetap lulus, karena mart dihitung dari fakta yang sama-sama salah. Cocok antara dua lapisan buatanmu sendiri belum membuktikan isinya benar; karena itu rubrik di bawah juga membandingkan total dengan sumber.</p>`,
      examples: [{ setup: WAREHOUSE, sql: `${QUALITY}\n\nselect * from dq.hasil_uji;`, note: "Semua jumlah_pelanggar 0. Simpan hasil ini di README sebagai bukti uji." }],
    },
    {
      title: "Langkah 6: rekonsiliasi dengan finance",
      html: `<p>Pemecahan selisihnya sama dengan bab rekonsiliasi: selisih (finance dikurangi mart) dipecah menjadi ongkos kirim pesanan yang dibayar, pesanan batal, pesanan belum dibayar, dan beda bulan bayar. Bedanya, angkanya dihitung dari tabel gudang datamu sendiri: nilai pesanan dari <code>dw.fact_order_line</code>, uang masuk dari <code>dw.fact_payment</code> berstatus success, bulan dari <code>dw.dim_date</code>, serta status dan ongkos kirim dari <code>stg.orders</code>. Hasilnya disimpan sebagai view <code>dq.rekonsiliasi_finance</code>, sehingga laporan selisih ikut terbarui setiap kali gudang data dimuat ulang.</p>
<p>Hasil untuk 22 bulan: selisih seluruhnya −Rp 213.285.700. Ongkos kirim menyumbang +Rp 141.943.000, pesanan batal −Rp 353.685.100, dan pesanan belum dibayar −Rp 1.543.600 (hanya Oktober 2025). Beda bulan bayar berjumlah 0 untuk seluruh periode, karena uangnya hanya pindah bulan. Kolom <code>belum_terjelaskan</code> bernilai 0 di semua bulan. Angka ini sama dengan hasil bab rekonsiliasi yang dihitung langsung dari <code>app.*</code>, jadi gudang datamu tidak kehilangan dan tidak menambah uang.</p>`,
    },
    {
      title: "Dokumentasi kolom dengan COMMENT",
      html: `<p><b>Komentar objek</b> adalah keterangan teks yang disimpan database untuk tabel, view, atau kolom. Perintahnya:</p>
<pre class="sql"><code>comment on table mart.sales_monthly is 'keterangan tabel';
comment on column mart.sales_monthly.net_amount is 'keterangan kolom';</code></pre>
<p>Menurut dokumentasi PostgreSQL, setiap objek hanya menyimpan satu komentar. COMMENT baru untuk objek yang sama menggantinya, dan NULL atau teks kosong menghapusnya. Komentar ikut terhapus saat objeknya dihapus. Semua pengguna yang tersambung ke database bisa membaca semua komentar, jadi jangan menulis informasi rahasia di dalamnya.</p>
<p>Komentar dibaca dengan dua fungsi. <code>col_description(tabel, nomor_kolom)</code> mengembalikan komentar satu kolom. <code>obj_description(tabel, 'pg_class')</code> mengembalikan komentar tabel atau view; <code>pg_class</code> adalah katalog tempat PostgreSQL mencatat tabel dan view. Tabelnya ditulis sebagai <code>'mart.sales_monthly'::regclass</code>: tipe <code>regclass</code> mengubah nama tabel menjadi nomor pengenal internalnya, yang dibutuhkan kedua fungsi itu. Daftar kolom diambil dari <code>information_schema.columns</code>, view katalog standar SQL dengan satu baris per kolom. Nomor kolom untuk <code>col_description</code> diambil dari kolom <code>ordinal_position</code>-nya, yaitu urutan kolom di tabel. Untuk tabel di bab ini pasangan itu tepat, dan contoh di bawah membuktikannya: setiap kolom mendapat keterangannya sendiri.</p>
<p>Isi komentar yang baik menyebut arti bisnis, rumus, dan sumbernya, misalnya "Nilai bersih dalam rupiah: gross_amount dikurangi discount, tanpa ongkos kirim". Dari komentar ini, kamus data di README bisa dibuat dengan satu query, sehingga dokumentasi dan tabel tidak saling tertinggal.</p>`,
      examples: [{ setup: WAREHOUSE, sql: `${COMMENTS}\n\nselect c.column_name,\n       col_description('mart.sales_monthly'::regclass, c.ordinal_position::integer) as keterangan\nfrom information_schema.columns as c\nwhere c.table_schema = 'mart' and c.table_name = 'sales_monthly'\norder by c.ordinal_position;`, note: "Hasilnya kamus data mart.sales_monthly: satu baris per kolom beserta keterangannya." }],
    },
    {
      title: "Rubrik penilaian",
      html: `<p>Proyekmu dinilai dengan empat kriteria. Setiap kriteria punya cara pemeriksaan yang bisa diulang orang lain:</p>
<div class="tw"><table class="t"><tr><th>Kriteria</th><th>Cara memeriksa</th></tr>
<tr><td>Grain unik</td><td>Jumlah baris sama dengan jumlah nilai grain berbeda di setiap tabel fakta dan mart; uji unique lulus.</td></tr>
<tr><td>Total cocok dengan sumber</td><td>Total <code>net_amount</code> dan <code>amount</code> sama dengan total yang dihitung langsung dari <code>app.*</code>, bukan dari lapisan buatanmu; rekonsiliasi finance tanpa sisa yang belum terjelaskan.</td></tr>
<tr><td>Setiap kolom terdokumentasi</td><td>Query ke <code>information_schema.columns</code> dengan <code>col_description</code> tidak menemukan satu pun kolom di <code>dw</code> dan <code>mart</code> tanpa komentar.</td></tr>
<tr><td>Keputusan desain dijelaskan</td><td><b>Dokumen keputusan desain</b> mencatat setiap pilihan penting: apa yang dipilih, alternatifnya, alasannya, dan bukti dari data.</td></tr></table></div>
<p>Contoh isi dokumen keputusan desain: star schema, bukan one big table, dengan alasan dari bab model untuk BI; staging sebagai view; email dan telepon tidak dibawa; SCD tipe 1 untuk produk dan tipe 2 untuk kota dan segmen pelanggan, beserta aturan tanggalnya; unknown member -1; ongkos kirim tidak masuk fakta isi pesanan karena grain-nya per pesanan; pembayaran menjadi fakta sendiri karena satu pesanan bisa punya nol, satu, atau dua pembayaran; dan penjelasan kenapa mart berbeda dengan finance. Kalau suatu alasan adalah asumsimu, tulis sebagai asumsi.</p>`,
    },
    {
      title: "Menyusun proyek portofolio di GitHub",
      html: `<p>GitHub adalah layanan penyimpanan proyek yang bisa dibuka siapa saja lewat browser. Satu proyek disimpan sebagai <b>repositori</b> (<i>repo</i>), yaitu folder proyek beserta riwayat perubahannya. Susun proyekmu seperti ini:</p>
<pre class="sql"><code>${esc(FOLDERS)}</code></pre>
<p>Berkas <code>sql/</code> diberi nomor sesuai urutan menjalankannya. Setiap berkas berisi jawabanmu untuk satu langkah. <b>README</b> adalah berkas yang pertama kali dibaca orang, jadi isinya:</p>
<ol><li>Tujuan proyek dalam dua atau tiga kalimat.</li>
<li>Diagram arsitektur seperti di bagian arsitektur di atas, ditulis sebagai teks di dalam blok kode.</li>
<li>Daftar tabel dengan grain, kunci, dan jumlah barisnya, ditambah kamus data dari komentar kolom.</li>
<li>Cara menjalankan: urutan berkas <code>sql/</code>, dan bahwa berkas itu dijalankan di database PostgreSQL yang berisi data TokoKita.</li>
<li>Hasil: isi <code>dq.hasil_uji</code> dan ringkasan <code>dq.rekonsiliasi_finance</code>, ditambah tautan ke dokumen keputusan desain.</li></ol>
<p>Untuk sekarang, setiap berkas bisa dicoba di soal langkah yang sesuai di bab ini. Bagian 3 menambahkan alat yang belum diajarkan: Git (alat pencatat riwayat perubahan berkas, untuk mengunggah repo ke GitHub), PostgreSQL di laptop, dan Docker (alat untuk menjalankan proyek di komputer mana pun dengan satu perintah). Bagian 4 mengajarkan Python untuk menulis skrip pipeline, dan Bagian 5 menambahkan orkestrasi (penjadwalan pipeline otomatis), dbt (dikenalkan di bab model untuk BI), serta uji otomatis setiap kali kode dikirim ke GitHub. Proyek ini dirancang supaya bisa ditambah langkah demi langkah dengan alat-alat itu; misalnya, setiap view staging kelak menjadi satu model dbt, dan kumpulan uji menjadi uji dbt.</p>`,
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
    "Gudang data dibangun berlapis: <code>app</code>/<code>raw</code> → <code>stg</code> (view) → <code>dw</code> (star schema) → <code>mart</code>, dengan hasil pemeriksaan di <code>dq</code>. Setiap lapisan hanya membaca lapisan tepat di atasnya.",
    "Staging memilih kolom yang dipakai, merapikan teks, dan menghitung kolom turunan sekali, sehingga semua tabel sesudahnya memakai rumus yang sama.",
    "Tulis grain dan kunci setiap tabel dulu. Muat dimensi, lalu fakta, lalu mart.",
    "Kumpulan uji di <code>dq.hasil_uji</code> menjaga grain, kunci, nilai, SCD tipe 2, kesegaran, dan kecocokan antarlapisan. Cocok antarlapisan belum cukup; bandingkan juga total dengan sumber.",
    "<code>dq.rekonsiliasi_finance</code> memecah selisih finance dan mart per penyebab dari tabel gudang data sendiri, sampai sisa yang belum terjelaskan 0.",
    "<code>COMMENT ON</code> menyimpan keterangan tabel dan kolom; <code>col_description</code> dan <code>obj_description</code> membacanya, sehingga kamus data bisa dibuat dengan query.",
    "Portofolio: folder <code>sql/</code> bernomor, README dengan diagram, tabel, cara menjalankan, dan hasil uji, serta dokumen keputusan desain dengan bukti dari data.",
  ],
  drills,
};
