// Bab 3 SQL: kolom hitungan, tipe data, CASE, COALESCE, NULLIF, dan DISTINCT.
import { drills } from "./soal/sql-03.js";

export default {
  id: "sql-03",
  part: "sql",
  title: "Kolom hitungan, CASE, dan nilai kosong",
  topik: "Ekspresi, tipe data, ROUND, CAST, CASE, COALESCE, NULLIF, dan DISTINCT",
  lead: "Bagian keuangan memeriksa nota dua pesanan, dan angka yang mereka minta tidak tersimpan di tabel mana pun. Di bab ini kamu belajar menghitungnya sendiri, memberi label, mengisi bagian nota yang kosong, dan menghindari hitungan yang salah tanpa pesan error.",
  minutes: 120,
  goals: [
    "Membuat kolom baru dari hasil hitungan kolom lain.",
    "Mengenali tipe data utama dan menghindari jebakan pembagian bilangan bulat.",
    "Mengubah tipe data dengan <code>CAST</code> atau <code>::</code>, dan membulatkan angka dengan <code>ROUND</code>.",
    "Mengelompokkan nilai dengan <code>CASE WHEN</code>.",
    "Mengganti NULL dengan <code>COALESCE</code>, membuat NULL dengan <code>NULLIF</code>, dan menghapus baris kembar dengan <code>DISTINCT</code>.",
    "Membulatkan ke atas dan ke bawah dengan <code>CEIL</code> dan <code>FLOOR</code>, dan menghitung sisa bagi.",
    "Memilih <code>numeric</code> atau <code>double precision</code>, dan menangani teks yang gagal diubah menjadi angka.",
    "Memakai bentuk sederhana <code>CASE</code>, <code>GREATEST</code>, dan <code>LEAST</code>.",
  ],
  terms: [
    { term: "ekspresi", def: "Rumus yang menghasilkan sebuah nilai untuk setiap baris, misalnya <code>qty * unit_price</code>." },
    { term: "tipe data", def: "Jenis isi sebuah kolom atau nilai, misalnya bilangan bulat, angka desimal, teks, tanggal, atau benar/salah. Tipe menentukan operasi apa yang bisa dilakukan." },
    { term: "konversi tipe", def: "Mengubah nilai dari satu tipe ke tipe lain, misalnya teks '2025-10-01' menjadi tanggal. Disebut juga <i>casting</i>." },
    { term: "DISTINCT", def: "Kata yang menghapus baris kembar dari hasil query, sehingga setiap kombinasi nilai hanya muncul sekali." },
    { term: "sisa bagi", def: "Angka yang tersisa setelah pembagian bilangan bulat, misalnya 7 dibagi 2 bersisa 1. Ditulis dengan <code>%</code>. Disebut juga <i>modulo</i>." },
    { term: "angka perkiraan", def: "Tipe seperti <code>double precision</code> yang menyimpan nilai mendekati, bukan persis. Disebut juga <i>floating point</i>." },
  ],
  introduces: ["ROUND()", "CAST()", "::", "CASE", "WHEN", "THEN", "ELSE", "END", "COALESCE()", "NULLIF()", "DISTINCT", "CEIL()", "FLOOR()", "MOD()", "GREATEST()", "LEAST()"],
  sections: [
    {
      title: "Berapa seharusnya yang dibayar di nota ini?",
      isi: [
        `<p>Bagian keuangan TokoKita mengirim pesan tentang dua pesanan dari Sabtu, 21 September 2024: milik Putri Wibowo (104488) dan Tono Tanjung (104493).</p>
<blockquote class="tiket" lang="en"><b>Finance team, chat</b><p>Can you check the receipts for orders 104488 and 104493? For each line, show the gross amount, the discount and the net amount.</p></blockquote>
<p><i>For each line</i> berarti satu baris hasil untuk setiap jenis barang di nota. <i>Gross amount</i> adalah nilai kotor, yaitu jumlah barang dikali harga satuan. <i>Discount</i> adalah potongan harga. <i>Net amount</i> adalah nilai bersih: nilai kotor dikurangi potongan.</p>`,
        { tabel: "select i.order_id, p.product_name, i.qty, i.unit_price, i.discount from app.order_items i join app.products p on p.product_id = i.product_id where i.order_id in (104488, 104493) order by i.order_id, i.line_no",
          judul: "Isi dua nota", kolom: ["Pesanan", "Barang", "Jumlah", "Harga satuan", "Potongan"], sorot: [3] },
        `<p>Di <code>app.order_items</code>, isi pesanan disimpan sebagai jumlah (<code>qty</code>), harga satuan (<code>unit_price</code>), dan potongan (<code>discount</code>). Nilai kotor dan bersih tidak ada kolomnya. Kamu menulis rumusnya di SELECT. Rumus yang dihitung untuk setiap baris seperti ini disebut <b>ekspresi</b>.</p>`,
        { sql: "select order_id, line_no, qty, unit_price, discount,\n       qty * unit_price as nilai_kotor,\n       qty * unit_price - discount as nilai_bersih\nfrom app.order_items\nwhere order_id in (104488, 104493)\norder by order_id, line_no;",
          note: "Baris earphone: 2 kali 273.900 = 547.800, dikurangi potongan 27.400 menjadi 520.400. Tanpa AS, judul kolom hitungan hanya tertulis ?column?, karena PostgreSQL tidak tahu harus menamainya apa. Jadi beri alias." },
        `<p>Operatornya <code>+</code>, <code>-</code>, <code>*</code>, <code>/</code> (bagi), dan <code>%</code> (sisa bagi). Kali, bagi, dan sisa bagi dikerjakan sebelum tambah dan kurang, seperti di pelajaran matematika. Kalau ragu, atau supaya pembaca tidak menebak, pakai tanda kurung. Kurung di bagian yang memang dihitung lebih dulu, misalnya <code>(qty * unit_price) - discount</code>, tidak mengubah hasil, tetapi membuat maksud rumus terlihat.</p>
<p>Sekarang cocokkan dengan uang yang masuk. Jumlahkan nilai bersih tiap nota, lalu tambahkan ongkirnya: 9.000 untuk 104488 dan 18.000 untuk 104493.</p>
<details class="lanjut"><summary>Cocokkan hitunganmu</summary><p>104488: 194.700 + 119.800 = 314.500, ditambah ongkir 9.000 = 323.500. 104493: 520.400 + 206.700 = 727.100, ditambah ongkir 18.000 = 745.100. Di catatan pembayaran, kedua angka itu memang yang dibayar.</p></details>`,
      ],
      cek: {
        q: "Rekanmu menulis <code>qty * (unit_price - discount)</code> untuk nilai bersih baris earphone (2 barang, harga 273.900, potongan 27.400). Apa akibatnya?",
        opsi: [
          { t: "Potongan terhitung dua kali, sehingga nilainya terlalu kecil", benar: true, kenapa: "Kurung membuat potongan dikurangkan dari harga satuan lebih dulu, lalu dikali 2. Padahal potongan di tabel ini berlaku untuk seluruh baris." },
          { t: "Hasilnya sama, karena kurung tidak pernah mengubah hasil", kenapa: "Kurung mengubah urutan hitung. Hasilnya baru sama kalau bagian yang dikurungi memang dikerjakan lebih dulu juga tanpa kurung." },
          { t: "Query gagal karena tiga kolom dipakai dalam satu rumus", kenapa: "Satu ekspresi boleh memakai banyak kolom dari baris yang sama." },
        ],
      },
      latihan: ["sql-03-03", "sql-03-04", "sql-03-10"],
    },
    {
      title: "Kenapa tiga dibagi dua jadi satu?",
      isi: [
        `<p>Tim gudang mengemas dua barang per kotak dan bertanya berapa kotak untuk setiap baris nota. Sebelum lanjut, tebak dulu: apa hasil <code>7 / 2</code>?</p>`,
        { sql: "select 7 / 2 as bagi_bulat,\n       7 / 2.0 as bagi_desimal,\n       7 % 2 as sisa_bagi;",
          tebak: "Angka berapa yang muncul di kolom pertama?",
          note: "Hasilnya 3, lalu 3,5 (dengan nol panjang di belakang), dan 1. Query ini tidak memakai FROM karena tidak membaca tabel mana pun." },
        `<p>Kalau dua bilangan bulat dibagi, PostgreSQL membuang angka di belakang koma. Inilah <b>pembagian bilangan bulat</b>. Tidak ada error, jadi mudah lolos. Di nota kita, matras Tono berjumlah 3 dan butuh satu setengah kotak, tetapi <code>qty / 2</code> menjawab 1.</p>
<p>Penyebabnya ada di <b>tipe data</b>, yaitu jenis isi sebuah kolom:</p>
<div class="tw"><table class="t"><tr><th>Tipe</th><th>Isi</th><th>Contoh</th></tr>
<tr><td><code>integer</code> (<code>int</code>)</td><td>bilangan bulat</td><td><code>qty</code>, <code>order_id</code></td></tr>
<tr><td><code>numeric(12,2)</code></td><td>desimal yang tepat: paling banyak 12 digit, 2 di belakang koma</td><td><code>unit_price</code>, <code>discount</code></td></tr>
<tr><td><code>text</code></td><td>teks</td><td><code>status</code>, <code>full_name</code></td></tr>
<tr><td><code>date</code>, <code>timestamp</code></td><td>tanggal, dan tanggal dengan jam</td><td><code>signup_date</code>, <code>order_ts</code></td></tr>
<tr><td><code>boolean</code></td><td>benar atau salah</td><td><code>is_active</code></td></tr></table></div>
<p>Untuk uang selalu pakai <code>numeric</code>. Tipe <code>real</code> dan <code>double precision</code> hanya menyimpan nilai yang mendekati, jadi hasil hitungannya bisa meleset sedikit di digit belakang. Tipe setiap kolom ada di <a href="#kamus">Kamus data</a>.</p>
<p>Obatnya: ubah salah satu angka jadi desimal. Tulis <code>2.0</code>, atau lakukan <b>konversi tipe</b>, yaitu mengubah nilai dari satu tipe ke tipe lain. Penulisannya <code>CAST(nilai AS tipe)</code> (bentuk standar, ada juga di SQL Server) atau <code>nilai::tipe</code> (singkatan khas PostgreSQL).</p>`,
        { sql: "select order_id, line_no, qty,\n       qty / 2 as kotak_salah,\n       qty::numeric / 2 as kotak\nfrom app.order_items\nwhere order_id in (104488, 104493)\norder by order_id, line_no;",
          note: "Bandingkan dua kolom terakhir pada baris berjumlah 3: yang pertama 1, yang kedua 1,5." },
        `<p>Konversi juga dipakai di nota untuk hal lain. Nota hanya perlu tanggal, tanpa jam, dan ongkir tanpa angka di belakang koma:</p>`,
        { sql: "select order_id,\n       order_ts::date as tanggal_nota,\n       cast(shipping_fee as integer) as ongkir_bulat\nfrom app.orders\nwhere order_id in (104488, 104493)\norder by order_id;",
          note: "order_ts::date membuang jam. cast(… as integer) mengubah ongkir dari numeric menjadi bilangan bulat. Kalau angkanya punya desimal, bulatkan dulu dengan ROUND (bagian berikutnya), supaya cara pembulatannya jelas dan sama di PostgreSQL dan SQL Server." },
      ],
      cek: {
        q: "Laporan menghitung <code>qty / 12</code> untuk mengubah jumlah barang jadi lusin (satu lusin berisi 12), lalu semua hasilnya 0 padahal qty antara 1 dan 3. Perbaikan mana yang tepat?",
        opsi: [
          { t: "Tulis <code>qty / 12.0</code>", benar: true, kenapa: "Salah satu angka jadi desimal, sehingga hasil bagi menyimpan angka di belakang koma." },
          { t: "Bungkus hasilnya dengan <code>cast(qty / 12 as numeric)</code>", kenapa: "Pembagian bulat sudah terjadi di dalam kurung. Mengubah tipe sesudahnya hanya mengubah 0 menjadi 0,00." },
          { t: "Tambahkan <code>order by qty</code>", kenapa: "Mengurutkan tidak mengubah hitungan sama sekali." },
        ],
      },
      latihan: ["sql-03-01"],
    },
    {
      title: "Berapa kotak yang harus disiapkan gudang?",
      isi: [
        `<p>Gudang mengisi paling banyak dua barang per kotak. Untuk baris berjumlah 3, pembagian <code>3 / 2.0</code> memberi 1,5 kotak, padahal kotak tidak bisa setengah. Yang dibutuhkan 2 kotak, jadi hasilnya dibulatkan <b>ke atas</b>. Fungsinya <code>CEIL</code> (juga ditulis <code>ceiling</code>). Kebalikannya <code>FLOOR</code>, membulatkan ke bawah.</p>`,
        { sql: "select order_id, line_no, qty,\n       ceil(qty / 2.0) as kotak_dibutuhkan,\n       floor(qty / 2.0) as kotak_penuh\nfrom app.order_items\nwhere order_id in (104488, 104493)\norder by order_id, line_no;",
          note: "Baris berjumlah 3 butuh 2 kotak, dan hanya 1 yang penuh. Baris berjumlah 2 menghasilkan 1 di kedua kolom." },
        `<p><code>ROUND(1.5)</code> juga menghasilkan 2 di sini, tetapi <code>ROUND(1.2)</code> menghasilkan 1, sehingga kotaknya kurang. Untuk "harus cukup" pakai CEIL, untuk "yang sudah penuh" pakai FLOOR.</p>
<p>Untuk angka negatif, "ke atas" berarti ke angka yang lebih besar, yaitu mendekati nol. Ada juga <code>trunc</code>, yang hanya membuang angka di belakang koma:</p>`,
        { sql: "select ceil(-2.1) as ke_atas, floor(-2.1) as ke_bawah, trunc(-2.1) as potong_saja;", note: "CEIL memberi -2, FLOOR memberi -3, dan TRUNC membuang desimalnya saja sehingga -2." },
        `<p>Kesalahan yang sering terjadi: menulis <code>ceil(qty / 2)</code>. Pembagian bilangan bulat terjadi lebih dulu, sehingga 3 / 2 sudah menjadi 1 sebelum CEIL sempat membulatkan.</p>`,
      ],
      cek: {
        q: "Kamu harus menghitung jumlah halaman laporan untuk 101 baris dengan 20 baris per halaman. Rumus mana yang tepat?",
        opsi: [
          { t: "<code>ceil(101 / 20.0)</code>", benar: true, kenapa: "101 / 20.0 = 5,05, dibulatkan ke atas menjadi 6 halaman." },
          { t: "<code>ceil(101 / 20)</code>", kenapa: "101 / 20 sudah terpotong menjadi 5, sehingga satu baris tidak mendapat halaman." },
          { t: "<code>round(101 / 20.0)</code>", kenapa: "5,05 dibulatkan menjadi 5, jadi satu baris tertinggal." },
        ],
      },
      latihan: ["sql-03-12", "sql-03-13"],
    },
    {
      title: "Barang yang tidak masuk kotak penuh",
      isi: [
        `<p>Gudang bertanya lagi: berapa barang yang tersisa setelah semua kotak penuh? Itu <b>sisa bagi</b>. Tulisnya <code>%</code>, atau fungsi <code>mod(a, b)</code>. Keduanya sama.</p>`,
        { sql: "select order_id, line_no, qty,\n       qty / 2 as kotak_penuh,\n       qty % 2 as sisa,\n       mod(qty, 2) as sisa_juga\nfrom app.order_items\nwhere order_id in (104488, 104493)\norder by order_id, line_no;",
          note: "Untuk 3 barang: 1 kotak penuh, sisa 1. Di sini pembagian bilangan bulat justru yang dimau." },
        `<p>Pegangannya: <code>(a / b) * b + (a % b)</code> kembali menjadi a, untuk bilangan bulat. Dua kegunaan lain yang sering dipakai:</p>
<ul><li><b>Genap atau ganjil.</b> <code>order_id % 2 = 0</code> berarti nomornya genap.</li>
<li><b>Membagi pekerjaan.</b> Kalau ada 4 orang, <code>order_id % 4</code> memberi angka 0 sampai 3, satu untuk setiap orang.</li></ul>`,
        { sql: "select order_id,\n       order_id % 4 as petugas\nfrom app.orders\nwhere order_id between 104487 and 104494\norder by order_id;", note: "Delapan pesanan terbagi rata, dua untuk setiap angka." },
        `<p>Untuk bilangan negatif, sisa bagi mengikuti tanda angka yang dibagi: <code>-7 % 2</code> menghasilkan -1, bukan 1. Kalau pembaginya 0, query gagal seperti pembagian biasa.</p>`,
      ],
      cek: {
        q: "Apa hasil <code>17 % 5</code>?",
        opsi: [
          { t: "2", benar: true, kenapa: "17 = 3 kali 5 ditambah 2." },
          { t: "3", kenapa: "3 adalah hasil bagi bilangan bulatnya, bukan sisanya." },
          { t: "3,4", kenapa: "Itu hasil pembagian desimal. Tanda % hanya memberi sisa." },
        ],
      },
      latihan: ["sql-03-14"],
    },
    {
      title: "Kenapa 0,1 + 0,2 tidak sama dengan 0,3?",
      isi: [
        `<p>Rekanmu menyimpan harga di tipe <code>double precision</code> karena "angkanya desimal", lalu rekap keuangan meleset. PostgreSQL punya dua keluarga angka desimal. <code>numeric</code> menyimpan digit persis. <code>real</code> dan <code>double precision</code> adalah <b>angka perkiraan</b>: nilai disimpan dalam bentuk biner, dan banyak desimal tidak bisa ditulis persis di sana.</p>`,
        { sql: "select 0.1::double precision + 0.2::double precision as pakai_double,\n       0.1::numeric + 0.2::numeric as pakai_numeric,\n       0.1::double precision + 0.2::double precision = 0.3 as sama_dengan_nol_koma_tiga;",
          note: "Kolom pertama 0.30000000000000004, kolom kedua 0.3, dan perbandingannya false." },
        `<p>Selisih sekecil itu menumpuk kalau dijumlah ribuan kali, dan perbandingan dengan <code>=</code> bisa gagal. Sepuluh angka 0,1 yang dijumlahkan sebagai double precision tidak genap 1:</p>`,
        { tabel: "select sum(x::double precision)::text, sum(x::numeric)::text from (select '0.1' as x from generate_series(1, 10)) t", judul: "Sepuluh kali 0,1", kolom: ["double precision", "numeric"] },
        `<p>Aturan praktisnya:</p>
<div class="tw"><table class="t"><tr><th>Dipakai untuk</th><th>Tipe</th></tr>
<tr><td>Uang, harga, diskon, jumlah yang harus cocok sampai sen terakhir</td><td><code>numeric</code></td></tr>
<tr><td>Pengukuran dan perhitungan ilmiah yang toleran selisih kecil, misalnya suhu atau jarak</td><td><code>double precision</code></td></tr></table></div>
<p><code>numeric</code> lebih lambat daripada angka perkiraan, tetapi untuk laporan keuangan ketepatan yang menang. Ada satu perbedaan lagi saat membulatkan angka yang tepat di tengah: <code>round</code> pada numeric membulatkan .5 menjauhi nol, sedangkan pada double precision hasilnya bisa berbeda di mesin lain.</p>`,
        { sql: "select round(2.5::numeric) as numeric_25,\n       round(2.5::double precision) as double_25;", note: "Di sini numeric memberi 3 dan double precision memberi 2." },
      ],
      cek: {
        q: "Kolom harga akan dipakai menghitung tagihan. Tipe mana yang kamu pilih?",
        opsi: [
          { t: "<code>numeric(12,2)</code>", benar: true, kenapa: "Angkanya disimpan persis, jadi total tagihan tidak meleset." },
          { t: "<code>double precision</code>", kenapa: "Nilainya hanya mendekati, dan selisihnya bisa muncul di total." },
          { t: "<code>integer</code> tanpa desimal", kenapa: "Sen atau pecahan harga akan hilang saat disimpan." },
        ],
      },
      latihan: ["sql-03-15"],
    },
    {
      title: "Harga dari pemasok datang sebagai teks",
      isi: [
        `<p>Berkas harga pemasok dimuat ke <code>raw.supplier_price_upload</code>. Kolom <code>price_text</code> bertipe teks, isinya beragam. Sebelum dipakai, harus diubah menjadi angka.</p>`,
        { sql: "select row_no, price_text\nfrom raw.supplier_price_upload\nwhere row_no in (2, 3, 4, 7, 8)\norder by row_no;", note: "Ada yang kosong, ada Rp, ada koma, ada titik." },
        `<p>Satu nilai yang tidak bisa diubah menggagalkan seluruh query:</p>`,
        { sql: "select row_no, cast(price_text as numeric) as harga\nfrom raw.supplier_price_upload\nwhere row_no in (3, 4);", galat: "22P02" },
        `<p>Yang lebih berbahaya justru yang <b>tidak</b> error. Teks <code>'229.900'</code> berarti dua ratus dua puluh sembilan ribu sembilan ratus di Indonesia, tetapi <code>CAST</code> membaca titik sebagai tanda desimal:</p>`,
        { sql: "select '229.900'::numeric as jadi_angka;", note: "Hasilnya 229.900, artinya 229,9 rupiah, seribu kali terlalu kecil." },
        `<p>Sebelum mengubah, periksa dulu mana yang bisa diubah. PostgreSQL punya <code>pg_input_is_valid(teks, 'tipe')</code> yang menjawab benar atau salah tanpa menggagalkan query:</p>`,
        { sql: "select row_no, price_text,\n       pg_input_is_valid(price_text, 'numeric') as bisa_diubah\nfrom raw.supplier_price_upload\nwhere row_no in (2, 3, 4, 7, 8)\norder by row_no;", note: "Yang true hanya berarti bisa diubah, bukan hasilnya benar. 229.900 tetap true." },
        { tabel: "select count(*) as baris, count(*) filter (where pg_input_is_valid(price_text, 'numeric')) as bisa, count(*) filter (where pg_input_is_valid(price_text, 'numeric') and price_text like '%.%') as bertitik from raw.supplier_price_upload", judul: "Seluruh berkas pemasok", kolom: ["Baris", "Bisa diubah", "Di antaranya bertitik"] },
        `<p>SQL Server punya fungsi yang langsung menghasilkan NULL saat gagal, <code>TRY_CAST</code>:</p>
<pre class="sql"><code>-- SQL Server
select row_no, try_cast(price_text as decimal(12,2)) as harga
from raw.supplier_price_upload;</code></pre>
<p>Nilai yang gagal menjadi NULL, sehingga query tetap berjalan. Konversi yang memang tidak diizinkan antara dua tipe tetap error. NULL hasil <code>TRY_CAST</code> harus kamu hitung dan laporkan, jangan dibiarkan hilang diam-diam. PostgreSQL tidak punya <code>TRY_CAST</code>.</p>`,
      ],
      cek: {
        q: "Kamu mengubah <code>'34,900'</code> dengan <code>cast(... as numeric)</code> di PostgreSQL. Apa yang terjadi?",
        opsi: [
          { t: "Query gagal dengan error", benar: true, kenapa: "Koma bukan tanda desimal yang diterima, jadi nilainya ditolak." },
          { t: "Hasilnya 34900", kenapa: "CAST tidak menebak bahwa koma adalah pemisah ribuan." },
          { t: "Hasilnya NULL", kenapa: "CAST di PostgreSQL tidak mengembalikan NULL saat gagal. Yang seperti itu TRY_CAST di SQL Server." },
        ],
      },
      latihan: ["sql-03-16"],
    },
    {
      title: "Potongannya berapa persen?",
      isi: [
        `<p>Keuangan membalas: "Potongan 27.400 itu berapa persen?" Rumusnya potongan dibagi nilai kotor, dikali 100. Karena <code>discount</code> bertipe numeric, pembagiannya tidak terpotong, tetapi hasilnya <code>5.0018…</code> dengan ekor panjang.</p>
<p><code>ROUND(angka, n)</code> membulatkan menjadi n digit di belakang koma. Tanpa n, hasilnya bilangan bulat.</p>`,
        { sql: "select order_id, line_no, discount,\n       qty * unit_price as nilai_kotor,\n       round(discount / (qty * unit_price) * 100, 1) as persen_diskon\nfrom app.order_items\nwhere order_id in (104488, 104493)\norder by order_id, line_no;",
          note: "Earphone mendapat 5,0 persen. Kurung di (qty * unit_price) memastikan pembaginya nilai kotor, bukan hanya qty." },
        `<p>Perhatikan posisi ROUND: membungkus seluruh hasil hitungan, bukan salah satu angkanya. Bulatkan di langkah terakhir, supaya angka yang sudah dibulatkan tidak dipakai lagi dalam hitungan.</p>
<p>ROUND tidak bisa menyelamatkan angka yang sudah hilang. <code>round(qty / 12, 2)</code> membulatkan 0, karena pembagian bilangan bulat terjadi lebih dulu.</p>`,
      ],
      cek: {
        q: "Kamu menulis <code>discount / qty * unit_price * 100</code> untuk persen potongan. Apa yang salah?",
        opsi: [
          { t: "Pembaginya hanya qty, lalu hasilnya dikali harga", benar: true, kenapa: "Bagi dan kali dikerjakan dari kiri ke kanan. Beri kurung pada <code>(qty * unit_price)</code> supaya nilai kotor yang jadi pembagi." },
          { t: "Persen tidak bisa dihitung tanpa ROUND", kenapa: "ROUND hanya merapikan tampilan. Urutan hitungnya yang salah." },
          { t: "Pembagian dengan discount selalu terpotong", kenapa: "Kolom discount bertipe numeric, jadi pembagiannya desimal." },
        ],
      },
      latihan: ["sql-03-09", "sql-03-08"],
    },
    {
      title: "Ongkir mana yang gratis, biasa, dan mahal?",
      isi: [
        `<p>Atasan keuangan tidak mau membaca angka ongkir satu per satu. Di laporannya cukup tertulis <b>gratis</b> (0), <b>biasa</b> (sampai 10.000), atau <b>mahal</b>. Aturan batas itu keputusan mereka, bukan aturan database.</p>
<p><code>CASE</code> membuat nilai baru berdasarkan syarat. Database memeriksa dari atas ke bawah, berhenti di syarat pertama yang benar, dan memakai <code>ELSE</code> kalau tidak ada yang benar. Bentuk umumnya:</p>
<pre class="sql"><code>case
  when syarat_1 then hasil_1
  when syarat_2 then hasil_2
  else hasil_lain
end</code></pre>`,
        { sql: "select order_id, shipping_fee,\n       case\n         when shipping_fee = 0 then 'gratis'\n         when shipping_fee <= 10000 then 'biasa'\n         else 'mahal'\n       end as label_ongkir\nfrom app.orders\nwhere order_id between 104487 and 104494\norder by order_id;",
          note: "104490 gratis, tiga pesanan dengan ongkir 9.000 biasa, empat sisanya mahal. Nota Putri (9.000) berlabel biasa, nota Tono (18.000) mahal." },
        `<p>Urutan WHEN menentukan jawaban. Bandingkan:</p>`,
        { judul: "Urutan WHEN", banding: [
          { nama: "Gratis diperiksa dulu", sql: "select order_id, shipping_fee,\n       case when shipping_fee = 0 then 'gratis'\n            when shipping_fee <= 10000 then 'biasa'\n            else 'mahal' end as label_ongkir\nfrom app.orders\nwhere order_id between 104490 and 104492\norder by order_id;",
            t: "<p>104490 (ongkir 0) berhenti di syarat pertama: gratis.</p>" },
          { nama: "Biasa diperiksa dulu", sql: "select order_id, shipping_fee,\n       case when shipping_fee <= 10000 then 'biasa'\n            when shipping_fee = 0 then 'gratis'\n            else 'mahal' end as label_ongkir\nfrom app.orders\nwhere order_id between 104490 and 104492\norder by order_id;",
            t: "<p>Angka 0 juga kurang dari 10.000, jadi 104490 berhenti di 'biasa'. Label 'gratis' tidak akan pernah muncul, dan tidak ada error.</p>" },
        ] },
        `<p>Tanpa ELSE, nilai yang tidak cocok dengan syarat mana pun menjadi NULL tanpa peringatan. Tulis ELSE, walaupun isinya hanya 'lainnya'. Contoh: untuk kelas harga produk, lima belas produk termurah semuanya di bawah 50.000 (yang termahal di antaranya 37.900) sehingga berlabel 'murah', sedangkan produk seharga 137.900 jatuh di kelas 'sedang'. Isi THEN dan ELSE juga harus sejenis: kalau satu berisi kata dan yang lain angka, query-nya gagal.</p>`,
      ],
      cek: {
        q: "Produk seharga 24.900 harus berlabel 'murah' (di bawah 50.000). Kamu menulis <code>when list_price &lt; 200000 then 'sedang'</code> sebelum <code>when list_price &lt; 50000 then 'murah'</code>. Apa labelnya?",
        opsi: [
          { t: "'sedang'", benar: true, kenapa: "24.900 sudah memenuhi syarat pertama, jadi pemeriksaan berhenti di sana." },
          { t: "'murah', karena syaratnya paling cocok", kenapa: "Database tidak mencari syarat yang paling cocok. Ia memakai yang benar pertama." },
          { t: "NULL, karena dua syarat sama-sama benar", kenapa: "Dua syarat benar tidak masalah. Yang tertulis lebih dulu menang." },
        ],
      },
      latihan: ["sql-03-05"],
    },
    {
      title: "Status pesanan diminta dalam bahasa Indonesia",
      isi: [
        `<p>Keuangan ingin kolom status tertulis dalam bahasa Indonesia. Semua syaratnya hanya "kolom ini sama dengan nilai itu". Menulis <code>status = </code> berulang-ulang terasa mubazir, jadi ada bentuk pendek: <b>CASE sederhana</b>. Kolomnya ditulis sekali setelah <code>case</code>, lalu setiap <code>when</code> diisi nilai, bukan syarat.</p>`,
        { sql: "select order_id, status,\n       case status\n         when 'completed' then 'selesai'\n         when 'cancelled' then 'batal'\n         when 'returned' then 'diretur'\n         else 'lainnya'\n       end as status_indonesia\nfrom app.orders\nwhere order_id between 104487 and 104494\norder by order_id;",
          note: "Database membandingkan status dengan setiap nilai, dari atas, dan berhenti di yang sama." },
        `<p>Bentuk ini hanya bisa menguji <b>kesamaan</b>. Untuk "lebih dari" atau "antara", pakai bentuk dengan syarat, seperti di halaman sebelumnya.</p>
<aside class="jebak"><p><code>when null</code> di bentuk sederhana tidak pernah cocok, karena perbandingan dengan NULL hasilnya tidak diketahui.</p></aside>`,
        { judul: "Menangani voucher kosong", banding: [
          { nama: "when null", sql: "select order_id,\n       case voucher_code\n         when null then 'tanpa'\n         else 'ada'\n       end as voucher\nfrom app.orders\nwhere order_id between 104489 and 104490\norder by order_id;",
            t: "<p>104489 tidak punya voucher, tetapi tertulis 'ada'. Tidak ada error.</p>" },
          { nama: "when voucher_code is null", sql: "select order_id,\n       case\n         when voucher_code is null then 'tanpa'\n         else 'ada'\n       end as voucher\nfrom app.orders\nwhere order_id between 104489 and 104490\norder by order_id;",
            t: "<p>Dengan bentuk bersyarat dan <code>is null</code>, 104489 tertulis 'tanpa'.</p>" },
        ] },
      ],
      cek: {
        q: "Kamu ingin label 'besar' untuk ongkir di atas 12.000. Bentuk mana yang bisa dipakai?",
        opsi: [
          { t: "<code>case when shipping_fee > 12000 then 'besar' end</code>", benar: true, kenapa: "Perbandingan \"lebih dari\" butuh bentuk dengan syarat." },
          { t: "<code>case shipping_fee when > 12000 then 'besar' end</code>", kenapa: "Bentuk sederhana hanya menerima nilai setelah when." },
          { t: "<code>case shipping_fee when 12000 then 'besar' end</code>", kenapa: "Ini hanya cocok untuk ongkir yang tepat 12.000." },
        ],
      },
      latihan: ["sql-03-17"],
    },
    {
      title: "Kolom voucher di nota kok kosong?",
      isi: [
        `<p>Draf nota sudah jadi, lalu keuangan bertanya: "Kenapa kolom voucher ada yang tertulis NULL? Kami mau tulisan yang bisa dibaca." Di delapan pesanan Sabtu itu, hanya 104490 yang memakai voucher.</p>
<p><code>COALESCE(a, b, …)</code> mengembalikan nilai pertama yang tidak NULL. Kalau voucher terisi, itulah hasilnya. Kalau NULL, giliran teks pengganti.</p>`,
        { sql: "select order_id, voucher_code,\n       coalesce(voucher_code, 'tanpa voucher') as voucher\nfrom app.orders\nwhere order_id in (104488, 104490, 104493)\norder by order_id;",
          note: "Putri dan Tono mendapat tulisan 'tanpa voucher', sedangkan 104490 tetap GRATISONGKIR." },
        `<p>NULL punya sifat yang perlu diingat waktu berhitung: hitungan apa pun yang melibatkannya menghasilkan NULL. <code>10 + NULL</code> adalah NULL, karena salah satu nilainya tidak diketahui.</p>`,
        { sql: "select 10 + null as tanpa_pengganti,\n       10 + coalesce(null, 0) as dengan_pengganti;",
          note: "Di kolom kedua, <code>coalesce</code> mengganti NULL dengan 0 lebih dulu, jadi yang dihitung 10 + 0." },
        `<p>Hati-hati memilih pengganti. Angka 0 tepat kalau kosong berarti "tidak ada", misalnya tidak ada potongan. Kalau kosong berarti "belum diketahui", angka 0 membuat data terlihat lebih pasti daripada kenyataannya.</p>
<aside class="jebak"><p>COALESCE hanya mengganti di hasil query. Isi tabelnya tetap NULL.</p></aside>`,
      ],
      cek: {
        q: "Kolom <code>phone</code> pelanggan boleh kosong. Tim layanan pelanggan minta kolom itu berisi 'belum diisi' kalau kosong. Mana yang tepat?",
        opsi: [
          { t: "<code>coalesce(phone, 'belum diisi')</code>", benar: true, kenapa: "Nomor yang ada dipakai apa adanya, dan hanya yang NULL diganti." },
          { t: "<code>coalesce('belum diisi', phone)</code>", kenapa: "Argumen pertama tidak pernah NULL, jadi semua pelanggan tertulis 'belum diisi'." },
          { t: "<code>coalesce(phone, 0)</code>", kenapa: "PostgreSQL menolak query ini karena teks dan angka tidak bisa dicampur dalam satu COALESCE." },
        ],
      },
      latihan: ["sql-03-06", "sql-03-11"],
    },
    {
      title: "Satu pesanan membuat query gagal",
      isi: [
        `<p>Keuangan punya anggaran contoh 100.000 rupiah untuk menanggung ongkir, dan ingin tahu berapa kali ongkir tiap pesanan bisa ditanggung. Tinggal dibagi, lalu PostgreSQL berhenti:</p>`,
        { sql: "select order_id, shipping_fee,\n       100000 / shipping_fee as kali_ongkir\nfrom app.orders\nwhere order_id between 104487 and 104494\norder by order_id;", galat: "22012" },
        `<p>104490 ongkirnya 0, dan pembagian dengan nol tidak punya jawaban. Satu baris seperti itu menggagalkan seluruh query. Di seluruh data ada 772 pesanan berongkir 0, semuanya memakai voucher GRATISONGKIR.</p>
<p><code>NULLIF(a, b)</code> menghasilkan NULL kalau a sama dengan b, dan a kalau tidak sama. Ini kebalikan arah COALESCE. Bungkus pembaginya: ongkir 0 menjadi NULL, lalu hasil bagi dengan NULL juga NULL, dan query jalan terus.</p>`,
        { sql: "select order_id, shipping_fee,\n       round(100000 / nullif(shipping_fee, 0), 2) as kali_ongkir\nfrom app.orders\nwhere order_id between 104487 and 104494\norder by order_id;",
          note: "Pesanan 104490 kosong di kolom terakhir, tujuh yang lain terisi. Ongkir 9.000 milik Putri bisa ditanggung 11,11 kali." },
        `<p>NULL di situ memberi tahu pembaca "tidak bisa dihitung". Jangan buru-buru menggantinya dengan 0. Pembaca akan mengira anggarannya tidak cukup untuk satu kali kirim pun, padahal ongkirnya memang gratis.</p>`,
      ],
      cek: {
        q: "Kamu menghitung <code>diskon / nilai_kotor</code> untuk semua baris, dan ada baris yang nilai kotornya 0. Mana yang paling aman?",
        opsi: [
          { t: "<code>diskon / nullif(nilai_kotor, 0)</code>", benar: true, kenapa: "Baris dengan pembagi 0 menghasilkan NULL, dan baris lain tetap dihitung." },
          { t: "<code>coalesce(diskon / nilai_kotor, 0)</code>", kenapa: "Pembagian dengan nol sudah gagal sebelum COALESCE sempat bekerja." },
          { t: "<code>round(diskon / nilai_kotor, 2)</code>", kenapa: "ROUND membulatkan hasil. Tidak ada hasil kalau pembagiannya sendiri gagal." },
        ],
      },
    },
    {
      title: "Potongan ongkir maksimal, tagihan minimal",
      isi: [
        `<p>Tim pemasaran ingin mensimulasikan subsidi ongkir: potong paling banyak 10.000 per pesanan, dan sisanya dibayar pelanggan, tidak boleh negatif. Kamu butuh "yang lebih kecil dari dua angka" dan "yang lebih besar dari dua angka". Fungsinya <code>LEAST</code> dan <code>GREATEST</code>. Keduanya membandingkan beberapa nilai <b>dalam satu baris</b>.</p>`,
        { sql: "select order_id, shipping_fee,\n       least(shipping_fee, 10000) as subsidi,\n       greatest(shipping_fee - 10000, 0) as dibayar\nfrom app.orders\nwhere order_id between 104487 and 104494\norder by order_id;",
          note: "Ongkir 18.000: subsidi 10.000 dan dibayar 8.000. Ongkir 9.000: subsidi 9.000 dan dibayar 0, karena greatest menahan angka negatif." },
        `<p>Hal yang sama bisa ditulis dengan <code>CASE</code>, hanya lebih panjang: <code>case when shipping_fee &lt; 10000 then shipping_fee else 10000 end</code> setara dengan <code>least(shipping_fee, 10000)</code>.</p>
<h3>NULL dilewati</h3>
<p>Berbeda dengan hitungan biasa, GREATEST dan LEAST di PostgreSQL mengabaikan NULL. Hasilnya NULL hanya kalau semuanya NULL.</p>`,
        { sql: "select greatest(5, null, 2) as terbesar,\n       least(5, null, 2) as terkecil,\n       5 + null as tambah;", note: "Terbesar 5 dan terkecil 2, sedangkan penjumlahan tetap NULL." },
        `<p>Ini menguntungkan atau menjebak tergantung maksud. Kalau NULL berarti "belum diketahui", <code>greatest(diskon, 0)</code> mengubahnya jadi 0 tanpa peringatan. Di SQL Server, GREATEST dan LEAST ada sejak versi 2022, dan NULL juga diabaikan. Database lain bisa berbeda, karena standar SQL mengembalikan NULL kalau salah satunya NULL.</p>
<p>Ingat juga bahwa GREATEST dan LEAST bekerja ke samping, di antara kolom atau angka pada satu baris. Keduanya tidak mencari nilai terbesar dari seluruh isi kolom.</p>`,
      ],
      cek: {
        q: "Apa hasil <code>least(null, 7)</code> di PostgreSQL?",
        opsi: [
          { t: "7", benar: true, kenapa: "NULL diabaikan, jadi satu-satunya nilai yang tersisa adalah 7." },
          { t: "NULL", kenapa: "Itu berlaku untuk hitungan biasa, atau kalau semua argumennya NULL." },
          { t: "0", kenapa: "LEAST tidak menganggap NULL sebagai nol." },
        ],
      },
      latihan: ["sql-03-18"],
    },
    {
      title: "Channel apa saja yang dipakai pesanan itu?",
      isi: [
        `<p>Permintaan terakhir dari keuangan cukup singkat: daftar channel (jalur pesanan) yang dipakai di delapan pesanan Sabtu itu, masing-masing ditulis sekali saja. Kata <code>DISTINCT</code>, ditulis tepat setelah SELECT, menghapus baris yang kembar. Klik ketiganya:</p>`,
        { judul: "Tanpa DISTINCT, lalu dengan DISTINCT", banding: [
          { nama: "Tanpa DISTINCT", sql: "select channel\nfrom app.orders\nwhere order_id between 104487 and 104494\norder by channel;",
            t: "<p>Delapan baris, satu untuk setiap pesanan. Nama channel yang sama muncul berkali-kali.</p>" },
          { nama: "DISTINCT channel", sql: "select distinct channel\nfrom app.orders\nwhere order_id between 104487 and 104494\norder by channel;",
            t: "<p>Tiga baris: android, ios, web. Ini yang diminta keuangan.</p>" },
          { nama: "DISTINCT channel, status", sql: "select distinct channel, status\nfrom app.orders\nwhere order_id between 104487 and 104494\norder by channel, status;",
            t: "<p>Lima pasangan yang benar-benar muncul. Channel android muncul dua kali karena punya dua status berbeda.</p>" },
        ] },
        `<p>Dari pilihan ketiga kelihatan bahwa DISTINCT berlaku untuk <b>seluruh kolom</b> di SELECT, bukan hanya yang pertama. Dua baris dianggap kembar hanya kalau semua kolomnya sama.</p>
<p>Hapus baris <code>where</code> di pilihan ketiga untuk melihat seluruh data: ada lima status pesanan, dan 15 pasangan channel dengan status.</p>
<aside class="kerja"><p>Kalau hasil query dobel dan kamu tidak tahu sebabnya, jangan menutupinya dengan DISTINCT. Cari dulu kenapa barisnya dobel.</p></aside>`,
      ],
      cek: {
        q: "Rekanmu menulis <code>select distinct channel, order_id from app.orders</code> supaya channel tidak berulang, tetapi hasilnya tetap 12.007 baris. Kenapa?",
        opsi: [
          { t: "Setiap <code>order_id</code> berbeda, jadi tidak ada baris yang kembar", benar: true, kenapa: "DISTINCT membandingkan seluruh baris hasil. Nomor yang unik membuat semuanya berbeda." },
          { t: "DISTINCT hanya bisa dipakai untuk satu kolom", kenapa: "DISTINCT boleh dipakai dengan banyak kolom. Ia menilai gabungannya." },
          { t: "DISTINCT harus ditulis di depan <code>order_id</code>", kenapa: "DISTINCT selalu ditulis setelah SELECT dan berlaku untuk semua kolom." },
        ],
      },
      latihan: ["sql-03-02", "sql-03-07"],
    },
  ],
  perintah: [
    { kelompok: "Kolom hitungan", bentuk: "SELECT kolom1 * kolom2 - kolom3 AS nama FROM tabel", arti: "Rumus dihitung per baris. Kali dan bagi dikerjakan sebelum tambah dan kurang." },
    { bentuk: "a / b\na % b\nmod(a, b)", arti: "Bagi, dan sisa bagi. Dua bilangan bulat dibagi membuang angka di belakang koma." },
    { kelompok: "Membulatkan", bentuk: "round(angka, n)\nround(angka)", arti: "Dibulatkan ke n digit desimal. Bulatkan di langkah terakhir." },
    { bentuk: "ceil(angka)\nfloor(angka)", arti: "Ke atas dan ke bawah. Jangan membagi bilangan bulat di dalamnya." },
    { bentuk: "trunc(angka)", arti: "Membuang angka di belakang koma, ke arah nol." },
    { bentuk: "greatest(a, b, c)\nleast(a, b, c)", arti: "Terbesar dan terkecil dalam satu baris. NULL diabaikan di PostgreSQL." },
    { kelompok: "Mengubah tipe", bentuk: "cast(nilai AS tipe)\nnilai::tipe", arti: "Teks yang tidak cocok membuat error. '229.900' dibaca 229,9." },
    { bentuk: "pg_input_is_valid(teks, 'numeric')", arti: "Benar kalau teks bisa diubah. Belum tentu hasilnya sesuai maksud." },
    { bentuk: "try_cast(kolom AS tipe)", arti: "SQL Server: NULL kalau konversi gagal.", lain: true },
    { kelompok: "Label dan nilai kosong", bentuk: "CASE WHEN syarat THEN hasil\n     ELSE lain\nEND", arti: "Syarat pertama yang benar menang. Tanpa ELSE hasilnya NULL." },
    { bentuk: "CASE kolom WHEN nilai THEN hasil ELSE lain END", arti: "Hanya untuk kesamaan. WHEN NULL tidak pernah cocok." },
    { bentuk: "coalesce(a, b, c)", arti: "Nilai pertama yang tidak NULL." },
    { bentuk: "nullif(a, b)", arti: "NULL kalau a sama dengan b. Dipakai untuk mencegah pembagian dengan nol." },
    { bentuk: "SELECT DISTINCT kolom1, kolom2 FROM tabel", arti: "Membuang baris kembar menurut semua kolom di SELECT." },
  ],
  tsql: [
    { pg: "coalesce(a, b)", tsql: "coalesce(a, b) atau isnull(a, b)", note: "ISNULL hanya menerima dua nilai, dan dokumentasi PostgreSQL tidak memuat fungsi ISNULL(a, b). COALESCE menerima banyak nilai dan berlaku di keduanya." },
    { pg: "case when … then … else … end", tsql: "case when … then … else … end, atau iif(syarat, a, b)", note: "IIF adalah singkatan khas SQL Server untuk CASE dengan satu syarat." },
    { pg: "nilai::date", tsql: "cast(nilai as date) atau convert(date, nilai)", note: "Di SQL Server, :: bukan tanda konversi tipe (tanda itu dipakai untuk keperluan lain), jadi pakai CAST atau CONVERT." },
    { pg: "7 / 2 = 3", tsql: "7 / 2 = 3", note: "Pembagian bilangan bulat juga terpotong di SQL Server." },
    { pg: "cast(round(2.7) as integer) = 3", tsql: "cast(2.7 as int) = 2, cast(round(2.7, 0) as int) = 3", note: "Di SQL Server, mengubah angka desimal menjadi int membuang angka di belakang koma. Kalau yang dimaksud pembulatan, tulis ROUND lebih dulu di kedua dialek." },
    { pg: "round(3.456, 1) = 3.5", tsql: "round(3.456, 1) = 3.500", note: "Di SQL Server, ROUND mempertahankan jumlah digit di belakang koma dan mengisinya dengan nol." },
    { pg: "ceil(a)", tsql: "ceiling(a)", note: "Di SQL Server namanya CEILING. FLOOR sama." },
    { pg: "a % b atau mod(a, b)", tsql: "a % b", note: "Operator % ada di keduanya." },
    { pg: "greatest(a, b), least(a, b)", tsql: "greatest(a, b), least(a, b)", note: "Tersedia sejak SQL Server 2022 (16.x), dan NULL diabaikan." },
    { pg: "pg_input_is_valid(teks, 'numeric')", tsql: "try_cast(teks as decimal(12,2)) is not null", note: "TRY_CAST menghasilkan NULL saat gagal. Konversi yang tidak diizinkan tetap error." },
    { pg: "double precision", tsql: "float", note: "Sama-sama angka perkiraan. Dokumentasi SQL Server menyarankan tidak memakainya untuk data keuangan." },
    { pg: "text, numeric, boolean", tsql: "varchar/nvarchar, decimal, bit", note: "Nama tipe data berbeda; isinya serupa." },
  ],
  summary: [
    "SELECT bisa berisi ekspresi (rumus) seperti <code>qty * unit_price - discount</code>. Beri alias supaya judul kolomnya jelas.",
    "Pembagian dua bilangan bulat membuang angka di belakang koma. Jadikan salah satunya desimal: <code>7 / 2.0</code> atau <code>7::numeric / 2</code>.",
    "<code>CAST(x AS tipe)</code> dan <code>x::tipe</code> mengubah tipe data; <code>ROUND(x, n)</code> membulatkan.",
    "<code>CASE WHEN</code> diperiksa dari atas ke bawah dan berhenti di syarat pertama yang benar. Tanpa ELSE, hasilnya NULL.",
    "Hitungan dengan NULL hasilnya NULL. <code>COALESCE</code> mengganti NULL; <code>NULLIF(x, 0)</code> mencegah pembagian dengan nol.",
    "<code>DISTINCT</code> menghapus baris kembar dan berlaku untuk semua kolom di SELECT.",
    "<code>CEIL</code> membulatkan ke atas, <code>FLOOR</code> ke bawah; <code>%</code> memberi sisa bagi; <code>GREATEST</code> dan <code>LEAST</code> memilih di dalam satu baris.",
    "Uang disimpan sebagai <code>numeric</code>, bukan <code>double precision</code>. Teks yang tidak bisa diubah membuat <code>CAST</code> gagal.",
    "<code>CASE kolom WHEN nilai</code> hanya menguji kesamaan.",
  ],
  drills,
};
