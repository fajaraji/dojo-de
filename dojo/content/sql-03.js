// Bab 3 SQL: kolom hitungan, tipe data, CASE, COALESCE, NULLIF, dan DISTINCT.
import { drills } from "./soal/sql-03.js";

export default {
  id: "sql-03",
  part: "sql",
  title: "Kolom hitungan, CASE, dan nilai kosong",
  topik: "Ekspresi, tipe data, ROUND, CAST, CASE, COALESCE, NULLIF, dan DISTINCT",
  lead: "Bagian keuangan memeriksa nota dua pesanan, dan angka yang mereka minta tidak tersimpan di tabel mana pun. Di bab ini kamu belajar menghitungnya sendiri, memberi label, mengisi bagian nota yang kosong, dan menghindari hitungan yang salah tanpa pesan error.",
  minutes: 70,
  goals: [
    "Membuat kolom baru dari hasil hitungan kolom lain.",
    "Mengenali tipe data utama dan menghindari jebakan pembagian bilangan bulat.",
    "Mengubah tipe data dengan <code>CAST</code> atau <code>::</code>, dan membulatkan angka dengan <code>ROUND</code>.",
    "Mengelompokkan nilai dengan <code>CASE WHEN</code>.",
    "Mengganti NULL dengan <code>COALESCE</code>, membuat NULL dengan <code>NULLIF</code>, dan menghapus baris kembar dengan <code>DISTINCT</code>.",
  ],
  terms: [
    { term: "ekspresi", def: "Rumus yang menghasilkan sebuah nilai untuk setiap baris, misalnya <code>qty * unit_price</code>." },
    { term: "tipe data", def: "Jenis isi sebuah kolom atau nilai, misalnya bilangan bulat, angka desimal, teks, tanggal, atau benar/salah. Tipe menentukan operasi apa yang bisa dilakukan." },
    { term: "konversi tipe", def: "Mengubah nilai dari satu tipe ke tipe lain, misalnya teks '2025-10-01' menjadi tanggal. Disebut juga <i>casting</i>." },
    { term: "DISTINCT", def: "Kata yang menghapus baris kembar dari hasil query, sehingga setiap kombinasi nilai hanya muncul sekali." },
  ],
  introduces: ["ROUND()", "CAST()", "::", "CASE", "WHEN", "THEN", "ELSE", "END", "COALESCE()", "NULLIF()", "DISTINCT"],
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
        `<p>Operatornya <code>+</code>, <code>-</code>, <code>*</code>, <code>/</code> (bagi), dan <code>%</code> (sisa bagi). Kali, bagi, dan sisa bagi dikerjakan sebelum tambah dan kurang, seperti di pelajaran matematika. Kalau ragu, atau supaya pembaca tidak menebak, pakai tanda kurung.</p>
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
        `<p>Kalau dua bilangan bulat dibagi, PostgreSQL membuang angka di belakang koma. Tidak ada error, jadi mudah lolos. Di nota kita, matras Tono berjumlah 3 dan butuh satu setengah kotak, tetapi <code>qty / 2</code> menjawab 1.</p>
<p>Penyebabnya ada di <b>tipe data</b>, yaitu jenis isi sebuah kolom:</p>
<div class="tw"><table class="t"><tr><th>Tipe</th><th>Isi</th><th>Contoh</th></tr>
<tr><td><code>integer</code> (<code>int</code>)</td><td>bilangan bulat</td><td><code>qty</code>, <code>order_id</code></td></tr>
<tr><td><code>numeric(12,2)</code></td><td>desimal yang tepat: paling banyak 12 digit, 2 di belakang koma</td><td><code>unit_price</code>, <code>discount</code></td></tr>
<tr><td><code>text</code></td><td>teks</td><td><code>status</code></td></tr>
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
<p><code>CASE</code> membuat nilai baru berdasarkan syarat. Database memeriksa dari atas ke bawah, berhenti di syarat pertama yang benar, dan memakai <code>ELSE</code> kalau tidak ada yang benar.</p>`,
        { sql: "select order_id, shipping_fee,\n       case\n         when shipping_fee = 0 then 'gratis'\n         when shipping_fee <= 10000 then 'biasa'\n         else 'mahal'\n       end as label_ongkir\nfrom app.orders\nwhere order_id between 104487 and 104494\norder by order_id;",
          note: "104490 gratis, tiga pesanan dengan ongkir 9.000 biasa, empat sisanya mahal. Nota Putri (9.000) berlabel biasa, nota Tono (18.000) mahal." },
        `<p>Urutan WHEN menentukan jawaban. Bandingkan:</p>`,
        { judul: "Urutan WHEN", banding: [
          { nama: "Gratis diperiksa dulu", sql: "select order_id, shipping_fee,\n       case when shipping_fee = 0 then 'gratis'\n            when shipping_fee <= 10000 then 'biasa'\n            else 'mahal' end as label_ongkir\nfrom app.orders\nwhere order_id between 104490 and 104492\norder by order_id;",
            t: "<p>104490 (ongkir 0) berhenti di syarat pertama: gratis.</p>" },
          { nama: "Biasa diperiksa dulu", sql: "select order_id, shipping_fee,\n       case when shipping_fee <= 10000 then 'biasa'\n            when shipping_fee = 0 then 'gratis'\n            else 'mahal' end as label_ongkir\nfrom app.orders\nwhere order_id between 104490 and 104492\norder by order_id;",
            t: "<p>Angka 0 juga kurang dari 10.000, jadi 104490 berhenti di 'biasa'. Label 'gratis' tidak akan pernah muncul, dan tidak ada error.</p>" },
        ] },
        `<p>Tanpa ELSE, nilai yang tidak cocok dengan syarat mana pun menjadi NULL tanpa peringatan. Tulis ELSE, walaupun isinya hanya 'lainnya'. Isi THEN dan ELSE juga harus sejenis: kalau satu berisi kata dan yang lain angka, query-nya gagal.</p>`,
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
  tsql: [
    { pg: "coalesce(a, b)", tsql: "coalesce(a, b) atau isnull(a, b)", note: "ISNULL hanya menerima dua nilai, dan dokumentasi PostgreSQL tidak memuat fungsi ISNULL(a, b). COALESCE menerima banyak nilai dan berlaku di keduanya." },
    { pg: "case when … then … else … end", tsql: "case when … then … else … end, atau iif(syarat, a, b)", note: "IIF adalah singkatan khas SQL Server untuk CASE dengan satu syarat." },
    { pg: "nilai::date", tsql: "cast(nilai as date) atau convert(date, nilai)", note: "Di SQL Server, :: bukan tanda konversi tipe (tanda itu dipakai untuk keperluan lain), jadi pakai CAST atau CONVERT." },
    { pg: "7 / 2 = 3", tsql: "7 / 2 = 3", note: "Pembagian bilangan bulat juga terpotong di SQL Server." },
    { pg: "cast(round(2.7) as integer) = 3", tsql: "cast(2.7 as int) = 2, cast(round(2.7, 0) as int) = 3", note: "Di SQL Server, mengubah angka desimal menjadi int membuang angka di belakang koma. Kalau yang dimaksud pembulatan, tulis ROUND lebih dulu di kedua dialek." },
    { pg: "round(3.456, 1) = 3.5", tsql: "round(3.456, 1) = 3.500", note: "Di SQL Server, ROUND mempertahankan jumlah digit di belakang koma dan mengisinya dengan nol." },
    { pg: "text, numeric, boolean", tsql: "varchar/nvarchar, decimal, bit", note: "Nama tipe data berbeda; isinya serupa." },
  ],
  summary: [
    "SELECT bisa berisi ekspresi (rumus) seperti <code>qty * unit_price - discount</code>. Beri alias supaya judul kolomnya jelas.",
    "Pembagian dua bilangan bulat membuang angka di belakang koma. Jadikan salah satunya desimal: <code>7 / 2.0</code> atau <code>7::numeric / 2</code>.",
    "<code>CAST(x AS tipe)</code> dan <code>x::tipe</code> mengubah tipe data; <code>ROUND(x, n)</code> membulatkan.",
    "<code>CASE WHEN</code> diperiksa dari atas ke bawah dan berhenti di syarat pertama yang benar. Tanpa ELSE, hasilnya NULL.",
    "Hitungan dengan NULL hasilnya NULL. <code>COALESCE</code> mengganti NULL; <code>NULLIF(x, 0)</code> mencegah pembagian dengan nol.",
    "<code>DISTINCT</code> menghapus baris kembar dan berlaku untuk semua kolom di SELECT.",
  ],
  drills,
};
