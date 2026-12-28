// Fungsi teks dan membersihkan data mentah. Lanjutannya, fungsi tanggal dan zona waktu, ada di sql-21.
import { drills } from "./soal/sql-04.js";

export default {
  id: "sql-04",
  part: "sql",
  title: "Membersihkan teks dari data mentah",
  topik: "TRIM, UPPER, REPLACE, SUBSTRING, LEFT, LPAD, SPLIT_PART, CONCAT_WS, dan kawan-kawannya",
  lead: "Pemasok mengirim daftar harga baru, dan isinya berantakan: spasi nyasar, kode produk ditulis macam-macam, harga ditulis lima cara. Di bab ini kamu membereskan teksnya satu per satu.",
  minutes: 90,
  goals: [
    "Merapikan teks dengan <code>UPPER</code>, <code>LOWER</code>, <code>TRIM</code>, dan <code>REPLACE</code>.",
    "Menggabung dan memotong teks dengan <code>||</code>, <code>CONCAT</code>, <code>SUBSTRING</code>, <code>LEFT</code>, <code>POSITION</code>, dan <code>SPLIT_PART</code>.",
    "Membersihkan data mentah yang formatnya tidak seragam, selangkah demi selangkah.",
    "Memotong, memberi bantalan, dan membersihkan tepi teks dengan <code>LEFT</code>, <code>RIGHT</code>, <code>SUBSTRING</code>, <code>LPAD</code>, dan <code>LTRIM</code>.",
  ],
  terms: [
    { term: "fungsi", def: "Perintah bernama yang menerima nilai di dalam tanda kurung dan mengembalikan hasil, misalnya <code>UPPER(full_name)</code>." },
    { term: "data mentah", def: "Data apa adanya dari sumbernya (berkas, sistem lain), sebelum dirapikan. Di TokoKita ada di skema <code>raw</code>." },
  ],
  introduces: ["UPPER()", "LOWER()", "TRIM()", "LENGTH()", "SUBSTRING()", "LEFT()", "REPLACE()", "POSITION()", "SPLIT_PART()", "||", "CONCAT()",
    "RIGHT()", "LPAD()", "RPAD()", "LTRIM()", "RTRIM()", "INITCAP()", "CONCAT_WS()", "SUBSTR()", "STRPOS()"],
  sections: [
    {
      title: "Berkas harga dari pemasok sudah masuk",
      isi: [
        `<p>Bagian pembelian meneruskan sebuah berkas harga dari pemasok, lengkap dengan pesan ini:</p>
<blockquote class="tiket" lang="en"><b>Purchasing team, email</b><p>Please clean up the new supplier price file and match it to our product codes. Keep the original file untouched.</p></blockquote>
<p><i>Clean up</i> berarti rapikan isinya. <i>Match it to our product codes</i> berarti kode di berkas harus bisa dicocokkan dengan kode produk kita. <i>Keep the original file untouched</i> berarti berkas aslinya tidak boleh diubah.</p>
<p>Berkas itu sudah dimuat apa adanya ke tabel <code>raw.supplier_price_upload</code>, 61 baris. Data seperti ini disebut <b>data mentah</b>: belum dirapikan sama sekali. Ini enam barisnya:</p>`,
        { tabel: "select row_no, sku_text, price_text, effective_date_text, supplier from raw.supplier_price_upload where row_no in (1,2,3,8,11,12) order by row_no",
          judul: "Enam baris dari berkas pemasok", kolom: ["Baris", "Kode produk", "Harga", "Mulai berlaku", "Pemasok"],
          catatan: "Semua kolom bertipe teks, kecuali nomor baris berkas (row_no) yang berupa bilangan bulat." },
        `<p>Harganya ditulis dengan banyak cara (di baris lain ada juga bentuk polos seperti <code>192900</code>), baris 2 bahkan kosong, dan tanggalnya dua format. Ada juga yang tidak kelihatan di layar: spasi di awal atau di akhir kode.</p>
<p>Untuk membongkarnya, pakai <b>fungsi</b>, yaitu perintah bernama yang menerima nilai di dalam tanda kurung lalu mengembalikan hasil. Kamu sudah memakai ROUND dan COALESCE. <code>length(x)</code> menghitung jumlah karakter, spasi ikut dihitung. <code>trim(x)</code> membuang spasi di awal dan akhir teks, spasi di tengah dibiarkan.</p>`,
        { sql: "select row_no,\n       sku_text,\n       length(sku_text) as panjang,\n       length(trim(sku_text)) as panjang_tanpa_spasi\nfrom raw.supplier_price_upload\nwhere row_no in (1, 2, 3, 8, 11, 12)\norder by row_no;",
          note: "Baris 2 panjangnya sama di kedua kolom, jadi bersih. Lima baris lain menyusut satu karakter: ada spasi yang selama ini tidak terlihat. Fungsi dikerjakan dari yang paling dalam, jadi <code>trim</code> dulu, baru <code>length</code>." },
        `<p>Fungsi tidak mengubah isi tabel. Hasilnya hanya ada di hasil query, jadi berkas aslinya tetap utuh.</p>`,
      ],
      cek: {
        q: "Misalkan di layar ada dua sel yang sama-sama terbaca <code>TK10476</code>, tetapi <code>=</code> menganggap keduanya berbeda. Pemeriksaan apa yang paling cepat memberi petunjuk?",
        opsi: [
          { t: "Bandingkan <code>length</code> kedua nilai itu", benar: true, kenapa: "Spasi di awal atau akhir tidak terlihat, tetapi ikut dihitung. Panjang yang berbeda langsung membongkarnya." },
          { t: "Urutkan tabel menurut nomor baris", kenapa: "Urutan baris tidak memperlihatkan karakter yang tersembunyi di dalam teks." },
          { t: "Ubah isi tabel dengan mengetik ulang nilainya", kenapa: "Data mentah jangan ditimpa. Lagipula kamu belum tahu apa yang berbeda." },
        ],
      },
      latihan: ["sql-04-12"],
    },
    {
      title: "Kenapa TK10812 tidak ketemu di katalog?",
      isi: [
        `<p>Kamu mencoba mencocokkan baris 3 ke katalog, dengan kode persis seperti di berkas:</p>`,
        { sql: "select sku, product_name\nfrom app.products\nwhere sku = 'TK10812 ';", note: "Kosong. Katalog menulis kode sebagai <code>TK-10812</code>: ada tanda minus, tanpa spasi.", expectEmpty: true },
        `<p>Jadi setiap kode harus dibuat berbentuk <code>TK-</code> diikuti lima angka. Ada tiga fungsi tambahan untuk itu. <code>upper(x)</code> mengubah teks menjadi huruf besar semua. <code>replace(x, 'lama', 'baru')</code> mengganti setiap potongan 'lama' dengan 'baru', dan kalau 'baru' berupa teks kosong <code>''</code> potongan itu terhapus. <code>substring(x from awal)</code> mengambil teks mulai dari karakter ke-awal sampai habis, dihitung dari 1. Untuk membatasi panjangnya, tambahkan <code>for panjang</code>. Lalu <code>||</code> menyambung dua teks.</p>
<p>Ikuti baris 1 dari awal:</p>`,
        { judul: "Merapikan ' tk-10931'", langkah: [
          { t: "<p>Teks asli. Ada spasi di depan dan hurufnya kecil.</p>", tabel: "select sku_text from raw.supplier_price_upload where row_no = 1" },
          { t: "<p><code>trim</code> membuang spasi.</p>", tabel: "select trim(sku_text) as hasil from raw.supplier_price_upload where row_no = 1" },
          { t: "<p><code>upper</code> menyeragamkan huruf.</p>", tabel: "select upper(trim(sku_text)) as hasil from raw.supplier_price_upload where row_no = 1" },
          { t: "<p><code>replace</code> membuang semua tanda minus. Kode yang punya minus dan yang tidak sekarang sama bentuknya.</p>", tabel: "select replace(upper(trim(sku_text)), '-', '') as hasil from raw.supplier_price_upload where row_no = 1" },
          { t: "<p><code>substring … from 3</code> melewati dua huruf 'TK', lalu <code>'TK-' ||</code> memasangnya lagi dengan satu minus.</p>", tabel: "select 'TK-' || substring(replace(upper(trim(sku_text)), '-', '') from 3) as hasil from raw.supplier_price_upload where row_no = 1" },
        ] },
        `<p>Sekarang pakai resep yang sama untuk keenam baris:</p>`,
        { sql: "select row_no, sku_text,\n       'TK-' || substring(replace(upper(trim(sku_text)), '-', '') from 3) as sku_bersih\nfrom raw.supplier_price_upload\nwhere row_no in (1, 2, 3, 8, 11, 12)\norder by row_no;",
          note: "Enam kode, satu bentuk. Baca dari dalam ke luar: trim, upper, replace, substring, lalu sambung." },
        `<p>Pertanyaan tadi terjawab: <code>'TK10812 '</code> menjadi <code>TK-10812</code>. Kalau WHERE dihapus, seluruh 61 baris ikut dirapikan.</p>`,
      ],
      cek: {
        q: "Rekanmu menulis <code>replace(sku_text, ' ', '')</code> sebagai pengganti <code>trim(sku_text)</code>. Apa bedanya untuk teks <code>' TK 10812 '</code>?",
        opsi: [
          { t: "Tidak ada, keduanya membuang spasi", kenapa: "Berbeda untuk spasi di tengah. TRIM hanya menyentuh tepi." },
          { t: "replace juga membuang spasi di tengah", benar: true, kenapa: "REPLACE mengganti semua kemunculan. Hasilnya 'TK10812', sedangkan TRIM menghasilkan 'TK 10812'." },
          { t: "trim juga membuang tanda minus", kenapa: "TRIM yang ditulis seperti ini hanya membuang spasi di awal dan akhir." },
        ],
      },
      latihan: ["sql-04-04"],
    },
    {
      title: "Gudang hanya mau lima angka di belakang",
      isi: [
        `<p>Alat pemindai di gudang hanya menerima angka, tanpa <code>TK-</code>. Petugas gudang minta: kirim lima angka terakhir dari setiap kode produk. Ada tiga fungsi untuk memotong teks, dan semuanya menghitung karakter mulai dari 1.</p>
<p><code>left(x, n)</code> mengambil n karakter dari depan (<i>left</i> berarti kiri), <code>right(x, n)</code> mengambil n karakter dari belakang (<i>right</i> berarti kanan), dan <code>substring</code> mengambil dari posisi mana saja.</p>`,
        { sql: "select sku,\n       left(sku, 2) as depan,\n       right(sku, 5) as belakang,\n       substring(sku from 4) as dari_ke4,\n       substring(sku from 4 for 3) as tiga_dari_ke4\nfrom app.products\nwhere product_id in (1, 2, 3)\norder by product_id;",
          note: "<code>right(sku, 5)</code> dan <code>substring(sku from 4)</code> memberi hasil sama di sini karena setiap kode panjangnya 8 karakter. Kalau panjang kode tidak sama, hasilnya akan berbeda." },
        `<p>SUBSTRING punya beberapa cara tulis yang artinya sama. Kamu akan menemukan semuanya di query buatan orang lain:</p>`,
        { sql: "select sku,\n       substring(sku from 4 for 3) as gaya_from_for,\n       substring(sku, 4, 3) as gaya_koma,\n       substr(sku, 4, 3) as nama_pendek,\n       substring(sku for 2) as tanpa_from,\n       substring(sku from '[0-9]+') as deretan_angka\nfrom app.products\nwhere product_id = 1;",
          note: "Tiga kolom pertama sama. Tanpa <code>from</code>, potongan dimulai dari karakter ke-1. Bentuk terakhir berbeda: isinya pola, bukan posisi. <code>[0-9]</code> berarti satu angka dan <code>+</code> berarti satu atau lebih, jadi yang diambil deretan angka pertama." },
        `<h3>Angka minus: buang, bukan ambil</h3>
<p>Di PostgreSQL, <code>left</code> dan <code>right</code> menerima angka minus. Artinya menjadi "semua karakter kecuali sekian": <code>left(x, -3)</code> membuang tiga karakter terakhir, dan <code>right(x, -3)</code> membuang tiga karakter pertama.</p>`,
        { sql: "select sku,\n       left(sku, -3) as tanpa_3_di_belakang,\n       right(sku, -3) as tanpa_3_di_depan\nfrom app.products\nwhere product_id = 1;",
          note: "<code>TK-10007</code> menjadi <code>TK-10</code> dan <code>10007</code>." },
        `<aside class="jebak"><p>Posisi ditulis pasti, jadi salah hitung satu karakter tidak memunculkan error. <code>substring(sku from 3)</code> pada <code>TK-10007</code> menghasilkan <code>-10007</code>, lengkap dengan tanda minus. Selalu lihat hasilnya di beberapa baris.</p></aside>`,
      ],
      cek: {
        q: "Nomor nota berbentuk <code>INV-2025-000917</code>. Panjang bagian belakang selalu 6 angka, tetapi huruf di depannya kelak bisa lebih panjang dari <code>INV</code>. Cara mana yang tetap benar?",
        opsi: [
          { t: "<code>right(nota, 6)</code>", benar: true, kenapa: "Potongan dihitung dari belakang, jadi panjang bagian depan tidak berpengaruh." },
          { t: "<code>substring(nota from 10)</code>", kenapa: "Posisi 10 hanya benar selama bagian depannya sepanjang sekarang." },
          { t: "<code>left(nota, -6)</code>", kenapa: "Itu membuang enam angka terakhir, kebalikan dari yang diminta." },
        ],
      },
      latihan: ["sql-04-13", "sql-04-14"],
    },
    {
      title: "Nomor pesanan di label harus 8 angka",
      isi: [
        `<p>Mesin cetak label gudang hanya membaca nomor sepanjang 8 angka. Pesanan 104487 baru 6 angka, jadi perlu ditambah nol di depan. <code>lpad(x, panjang, isian)</code> menambah isian di <b>kiri</b> sampai panjangnya pas (<i>left pad</i>, bantalan kiri). <code>rpad</code> menambahnya di kanan. Keduanya bekerja pada teks, jadi angka diubah dulu dengan <code>::text</code>.</p>`,
        { sql: "select order_id,\n       lpad(order_id::text, 8, '0') as nomor_label,\n       rpad(channel, 8, '.') as channel_rata\nfrom app.orders\nwhere order_id in (104487, 104490, 104494)\norder by order_id;",
          note: "<code>104487</code> menjadi <code>00104487</code>. <code>web</code> dan <code>ios</code> diberi titik sampai 8 karakter, sehingga kolomnya rata kalau dicetak dengan huruf selebar sama." },
        `<h3>Kalau teksnya sudah terlalu panjang</h3>
<p>LPAD dan RPAD juga <b>memotong</b>. Teks yang lebih panjang dari ukuran yang diminta dipangkas dari kanan, tanpa error:</p>`,
        { sql: "select lpad('7', 5, '0') as pendek,\n       lpad('123456', 5, '0') as kepanjangan,\n       lpad('7', 5) as tanpa_isian;",
          note: "<code>123456</code> menjadi <code>12345</code>: angka terakhirnya hilang. Tanpa isian, yang dipakai spasi." },
        `<aside class="jebak"><p>Nomor yang terpotong menjadi nomor lain yang terlihat sah. Sebelum memakai <code>lpad</code> pada nomor identitas, pastikan nilai terpanjang di data tidak melebihi ukuran yang kamu tulis.</p></aside>`,
      ],
      cek: {
        q: "Kode karyawan harus 4 angka. Kamu menulis <code>lpad(staff_id::text, 4, '0')</code>. Kelak ada karyawan nomor 10250. Apa yang keluar untuknya?",
        opsi: [
          { t: "<code>10250</code>, dibiarkan apa adanya", kenapa: "LPAD selalu menghasilkan tepat sepanjang yang diminta." },
          { t: "<code>1025</code>, angka terakhirnya terpotong", benar: true, kenapa: "Teks lebih dari 4 karakter dipangkas dari kanan, tanpa peringatan." },
          { t: "Error karena melebihi 4 karakter", kenapa: "Tidak ada error. Itu sebabnya kesalahan ini susah terlihat." },
        ],
      },
      latihan: ["sql-04-15"],
    },
    {
      title: "Spasi sudah dibuang, lalu nol dan titik di tepi?",
      isi: [
        `<p>Berkas berikutnya dari pemasok punya kode seperti <code>000123</code> dan catatan seperti <code>..segera..</code>. <code>trim</code> ternyata bisa membuang karakter lain, bukan hanya spasi. Ada tiga arah:</p>
<div class="tw"><table class="t"><tr><th>Bentuk</th><th>Sisi yang dibersihkan</th></tr>
<tr><td><code>trim(x)</code> atau <code>trim(both … from x)</code></td><td>depan dan belakang</td></tr>
<tr><td><code>ltrim(x)</code> atau <code>trim(leading … from x)</code></td><td>depan saja</td></tr>
<tr><td><code>rtrim(x)</code> atau <code>trim(trailing … from x)</code></td><td>belakang saja</td></tr></table></div>
<p><i>Leading</i> berarti yang di depan, <i>trailing</i> yang di belakang, <i>both</i> keduanya. PostgreSQL juga punya <code>btrim(x, karakter)</code>, sama dengan trim dua sisi.</p>`,
        { sql: "select ltrim('000123', '0') as nol_depan,\n       trim(leading '0' from '000123') as cara_panjang,\n       rtrim('12,500', '0') as nol_belakang,\n       trim(both '.' from '..segera..') as titik_dua_sisi,\n       ltrim('  kode  ') || '|' as hanya_depan,\n       rtrim('  kode  ') || '|' as hanya_belakang;",
          note: "Tanda <code>|</code> disambung supaya spasi yang tersisa kelihatan. <code>rtrim('12,500', '0')</code> membuang nol di ujung dan menghasilkan <code>12,5</code>." },
        `<h3>Yang dibuang adalah daftar karakter, bukan sebuah kata</h3>
<p>Isian kedua dibaca sebagai kumpulan karakter. Selama karakter di tepi ada di kumpulan itu, ia dibuang, dalam urutan apa pun.</p>`,
        { sql: "select rtrim('Rp141.900,00', ',0') as buang_ekor,\n       rtrim('1.000,00', ',0') as kebablasan,\n       trim('Rp 63.900', 'Rp ') as buang_rp;",
          note: "Baris pertama tampak berhasil (<code>Rp141.9</code>), padahal nol milik angka 900 ikut terbuang. <code>1.000,00</code> menjadi <code>1.</code>. Hanya bagian <code>Rp </code> di depan yang aman di contoh ketiga." },
        `<aside class="jebak"><p>Jangan membuang akhiran <code>,00</code> dengan <code>rtrim</code>. Cara yang aman adalah memeriksa dulu dengan <code>like '%,00'</code> lalu memotong tiga karakter, seperti di halaman berikutnya.</p></aside>`,
      ],
      cek: {
        q: "Apa hasil <code>rtrim('2000', '0')</code>?",
        opsi: [
          { t: "<code>200</code>, satu nol terakhir", kenapa: "Pembuangan diulang selama karakter di ujung masih ada di daftar." },
          { t: "<code>2</code>, semua nol di ujung", benar: true, kenapa: "Ketiga nol di belakang ada di daftar, jadi semuanya dibuang sampai bertemu angka 2." },
          { t: "Teks kosong, karena ada angka nol", kenapa: "Hanya karakter di ujung yang diperiksa. Angka 2 tidak ada di daftar, jadi berhenti di sana." },
        ],
      },
      latihan: ["sql-04-16"],
    },
    {
      title: "Harga \"Rp141.900,00\" harus jadi angka",
      isi: [
        `<p>Bagian pembelian akan membandingkan harga baru dengan harga lama, jadi teks seperti <code>Rp141.900,00</code> harus menjadi angka 141900. Caranya: buang <code>Rp</code>, spasi, titik, dan koma, lalu ubah tipenya dengan <code>::numeric</code>.</p>
<p>Ada satu jebakan. Ekor <code>,00</code> itu dua angka di belakang koma. Kalau koma dibuang begitu saja, kedua nol itu menempel ke harga. Fungsi <code>left(x, n)</code> mengambil n karakter pertama, jadi <code>left(price_text, length(price_text) - 3)</code> memotong tiga karakter terakhir.</p>`,
        { judul: "Baris 11: kapan ',00' dibuang?", banding: [
          { nama: "Langsung buang semua tanda", sql: "select price_text,\n       replace(replace(replace(replace(price_text,\n         'Rp', ''), ' ', ''), '.', ''), ',', '') as hasil\nfrom raw.supplier_price_upload\nwhere row_no = 11;",
            t: "<p>Hasilnya 14190000, seratus kali lipat. Tidak ada error yang memperingatkanmu.</p>" },
          { nama: "Potong ,00 dulu", sql: "select price_text,\n       replace(replace(replace(replace(\n         case when price_text like '%,00' then left(price_text, length(price_text) - 3) else price_text end,\n         'Rp', ''), ' ', ''), '.', ''), ',', '') as hasil\nfrom raw.supplier_price_upload\nwhere row_no = 11;",
            t: "<p>CASE memotong ,00 hanya kalau teksnya berakhiran itu, baru sisanya dibersihkan. Hasilnya 141900.</p>" },
        ] },
        `<p>Perhatikan <code>34,900</code> di baris 8: di situ koma adalah pemisah ribuan, jadi memang boleh dibuang. Itu sebabnya syaratnya persis <code>'%,00'</code>.</p>
<p>Lalu baris 2, yang harganya kosong. Teks kosong (<code>''</code>, teks tanpa satu huruf pun) <i>bukan</i> NULL. Syarat <code>is not null</code> tetap meloloskannya, dan mengubahnya ke angka gagal:</p>`,
        { sql: "select price_text::numeric\nfrom raw.supplier_price_upload\nwhere row_no = 2;", galat: "22P02" },
        `<p><code>nullif(x, '')</code> dari <a href="#sql-03">bab 3</a> mengubah teks kosong menjadi NULL, dan NULL boleh diubah ke angka. Ini resep lengkapnya:</p>`,
        { sql: "select row_no, price_text,\n       nullif(replace(replace(replace(replace(\n         case when price_text like '%,00' then left(price_text, length(price_text) - 3) else price_text end,\n         'Rp', ''), ' ', ''), '.', ''), ',', ''), '')::numeric as harga\nfrom raw.supplier_price_upload\nwhere row_no in (1, 2, 3, 8, 11, 12)\norder by row_no;",
          note: "Baris 2 menjadi NULL, artinya harga belum diketahui. Lima baris lain menjadi angka biasa: 63900, 229900, 34900, 141900, dan 55900." },
      ],
      cek: {
        q: "Bulan depan pemasok mengirim harga <code>Rp99.900,50</code>. Apa yang terjadi dengan resep di atas?",
        opsi: [
          { t: "Menjadi 99900, lima puluh sennya dibuang", kenapa: "Pemotongan hanya berlaku untuk teks berakhiran ',00'. ',50' tidak cocok." },
          { t: "Menjadi 9990050 tanpa error", benar: true, kenapa: "Koma ikut dibuang dan angka 50 menempel. Karena itu selalu periksa semua variasi setiap kali berkas baru datang." },
          { t: "Query gagal karena ada koma", kenapa: "Semua koma sudah dibuang oleh REPLACE, jadi konversinya berhasil, dengan nilai yang salah." },
        ],
      },
      latihan: ["sql-04-08"],
    },
    {
      title: "Label harga baris 2 hilang",
      isi: [
        `<p>Tim gudang minta label rak berbunyi "Harga: …" untuk setiap baris. Kamu menyambung teks dengan <code>||</code>, dan satu label lenyap:</p>`,
        { sql: "select row_no,\n       'Harga: ' || nullif(price_text, '') as label_operator,\n       concat('Harga: ', nullif(price_text, '')) as label_concat\nfrom raw.supplier_price_upload\nwhere row_no in (1, 2, 3)\norder by row_no;",
          tebak: "Harga baris 2 kosong, lalu dibuat NULL oleh nullif. Apa isi kedua labelnya?",
          note: "Di baris 2, <code>label_operator</code> menjadi NULL, seluruhnya. <code>label_concat</code> tetap berisi <code>Harga: </code>." },
        `<p>Dengan <code>||</code>, satu bagian yang NULL membuat seluruh hasilnya NULL. Fungsi <code>concat(a, b, …)</code> menerima banyak nilai sekaligus dan menganggap NULL sebagai teks kosong.</p>
<p>Tidak ada yang "lebih benar". <code>Harga: </code> tanpa angka juga membingungkan, jadi sering lebih baik mengganti NULL dengan kalimat memakai <code>coalesce</code>, misalnya <code>'Harga: ' || coalesce(nullif(price_text, ''), 'belum ada')</code>.</p>
<p>Masalah yang sama muncul di data pelanggan. Layanan pelanggan minta daftar "nama - telepon", padahal pelanggan nomor 4 dan 9 tidak punya telepon:</p>`,
        { sql: "select customer_id,\n       full_name || ' - ' || phone as pakai_operator,\n       concat(full_name, ' - ', phone) as pakai_concat\nfrom app.customers\nwhere customer_id in (3, 4, 9)\norder by customer_id;",
          note: "Di <code>pakai_operator</code>, nama pelanggan 4 dan 9 ikut hilang. Di <code>pakai_concat</code> namanya tetap tampil, diikuti tanda minus menggantung." },
      ],
      cek: {
        q: "Laporan alamat digabung dengan <code>street || ', ' || city</code>. Sebagian pelanggan tidak punya <code>street</code>, tetapi punya kota. Apa yang muncul untuk mereka?",
        opsi: [
          { t: "Hanya nama kotanya", kenapa: "Itu yang terjadi dengan CONCAT, plus koma di depan. Operator || tidak melewati NULL." },
          { t: "Sel kosong (NULL), kotanya ikut hilang", benar: true, kenapa: "Satu bagian NULL membuat seluruh sambungan NULL. Pakai COALESCE atau CONCAT." },
          { t: "Teks 'NULL, ' diikuti kota", kenapa: "NULL tidak pernah ditulis sebagai teks 'NULL' saat disambung." },
        ],
      },
      latihan: ["sql-04-01", "sql-04-09"],
    },
    {
      title: "Satu baris alamat label, tanpa koma menggantung",
      isi: [
        `<p>Label gudang berbunyi "nama | telepon | email". Dengan <code>concat</code>, pelanggan tanpa telepon mendapat pemisah ganda. <code>concat_ws(pemisah, a, b, …)</code> menaruh pemisah di antara nilai dan <b>melewati</b> nilai NULL beserta pemisahnya. <i>ws</i> singkatan dari <i>with separator</i>, dengan pemisah.</p>`,
        { sql: "select customer_id,\n       concat(full_name, ' | ', phone, ' | ', email) as pakai_concat,\n       concat_ws(' | ', full_name, phone, email) as pakai_concat_ws\nfrom app.customers\nwhere customer_id in (3, 4)\norder by customer_id;",
          note: "Pelanggan 4 tidak punya telepon. Di kolom <code>concat</code> ada dua pemisah berdempetan, di <code>concat_ws</code> hanya satu." },
        `<h3>Teks kosong tidak dilewati</h3>
<p>Yang dilewati hanya NULL. Teks kosong <code>''</code> tetap dianggap nilai, sehingga pemisahnya muncul:</p>`,
        { sql: "select concat_ws(', ', 'Jalan Melati', null, 'Depok') as dengan_null,\n       concat_ws(', ', 'Jalan Melati', '', 'Depok') as dengan_teks_kosong,\n       concat_ws(', ', 'Jalan Melati', nullif('', ''), 'Depok') as kosong_dijadikan_null;",
          note: "Data dari berkas sering berisi <code>''</code>, bukan NULL. Bungkus dengan <code>nullif(kolom, '')</code> supaya pemisahnya tidak ganda." },
        `<p>Untuk dua bagian dengan tanda baca yang berbeda, <code>||</code> tetap paling jelas, misalnya <code>full_name || ' (' || segment || ')'</code>:</p>`,
        { sql: "select full_name || ' (' || segment || ')' as nama_dan_golongan\nfrom app.customers\nwhere customer_id in (3, 4)\norder by customer_id;",
          note: "Kedua kolom ini selalu terisi untuk dua pelanggan itu, jadi <code>||</code> aman." },
      ],
      cek: {
        q: "Alamat terdiri dari jalan, kecamatan, dan kota. Kecamatan sering NULL. Cara mana yang menghasilkan alamat rapi tanpa koma ganda?",
        opsi: [
          { t: "<code>jalan || ', ' || kecamatan || ', ' || kota</code>", kenapa: "Satu NULL membuat seluruh alamat hilang." },
          { t: "<code>concat(jalan, ', ', kecamatan, ', ', kota)</code>", kenapa: "Kecamatan kosong meninggalkan dua koma berurutan." },
          { t: "<code>concat_ws(', ', jalan, kecamatan, kota)</code>", benar: true, kenapa: "Nilai NULL dilewati bersama pemisahnya." },
        ],
      },
      latihan: ["sql-04-17"],
    },
    {
      title: "Sebenarnya ada berapa pemasok?",
      isi: [
        `<p>Kolom pemasok di enam baris tadi terlihat punya beberapa nama. Bagian pembelian bertanya: berkas ini gabungan dari berapa pemasok? Kalau kamu menghitung nama apa adanya, jawabannya lima, padahal sebagian hanya beda huruf dan spasi.</p>
<p><code>lower(x)</code> mengubah teks menjadi huruf kecil semua. Dipasangkan dengan <code>trim</code>, variasi yang sama menyatu:</p>`,
        { judul: "Sebelum dan sesudah dirapikan", banding: [
          { nama: "Apa adanya", sql: "select distinct supplier\nfrom raw.supplier_price_upload\norder by supplier;",
            t: "<p>Lima nama. Ada <code> pt sumber elektronik</code> (spasi di depan, huruf kecil) di samping <code>PT Sumber Elektronik</code>.</p>" },
          { nama: "trim + lower", sql: "select distinct lower(trim(supplier)) as pemasok\nfrom raw.supplier_price_upload\norder by pemasok;",
            t: "<p>Tiga pemasok. DISTINCT dari <a href=\"#sql-03\">bab 3</a> menganggap dua teks sama hanya kalau persis sama, jadi rapikan dulu.</p>" },
        ] },
        `<p>Pertanyaan susulan: mana yang PT dan mana yang CV? Bentuk usaha itu kata pertama di nama. <code>position('cari' in x)</code> memberi posisi pertama teks yang dicari, atau 0 kalau tidak ada. <code>split_part(x, pemisah, n)</code> memecah teks di setiap pemisah lalu mengambil bagian ke-n.</p>`,
        { sql: "select row_no,\n       position(' ' in trim(supplier)) as posisi_spasi,\n       split_part(upper(trim(supplier)), ' ', 1) as bentuk_usaha\nfrom raw.supplier_price_upload\nwhere row_no in (1, 2, 3, 8, 11, 12)\norder by row_no;",
          note: "Di keenam baris ini spasi pertama ada di posisi 3, sesudah dua huruf. Kata pertama setelah dipecah di spasi adalah CV atau PT." },
        `<p>Cara yang sama dipakai untuk email. <b>Domain</b> email adalah alamat penyedianya, bagian sesudah tanda @. Untuk tiga pelanggan dari delapan pesanan Sabtu itu:</p>`,
        { sql: "select email,\n       split_part(email, '@', 1) as nama_akun,\n       split_part(email, '@', 2) as domain\nfrom app.customers\nwhere customer_id in (1305, 1422, 129)\norder by customer_id;",
          note: "Bagian ke-1 sebelum @, bagian ke-2 sesudahnya. Dua pelanggan memakai <code>mail.example</code>, satu memakai <code>surel.example</code>." },
        `<aside class="tips"><p><code>TRIM</code> dulu sebelum memotong. Kalau teks diawali spasi, <code>split_part(x, ' ', 1)</code> mengembalikan teks kosong, karena sebelum spasi pertama memang tidak ada apa-apa.</p></aside>`,
      ],
      cek: {
        q: "Kamu menjalankan <code>split_part(' pt sumber elektronik', ' ', 1)</code>, tanpa trim. Apa hasilnya?",
        opsi: [
          { t: "<code>pt</code>", kenapa: "Itu hasilnya sesudah trim. Di teks ini, sebelum spasi pertama belum ada huruf." },
          { t: "Teks kosong", benar: true, kenapa: "Spasi di depan menjadi pemisah pertama, sehingga bagian ke-1 tidak berisi apa pun. Tidak ada error." },
          { t: "Error karena diawali spasi", kenapa: "PostgreSQL menerima teks apa pun. Hasilnya hanya tidak seperti yang kamu harapkan." },
        ],
      },
      latihan: ["sql-04-03"],
    },
    {
      title: "Nama pemasok harus tampil rapi di surat",
      isi: [
        `<p>Surat ke pemasok tidak boleh menulis <code>CV MEKAR ABADI</code> di satu tempat dan <code> pt sumber elektronik</code> di tempat lain. <code>initcap(x)</code> membuat huruf pertama setiap kata menjadi besar dan sisanya kecil.</p>`,
        { sql: "select row_no, supplier,\n       initcap(trim(supplier)) as rapi\nfrom raw.supplier_price_upload\nwhere row_no in (2, 3, 12)\norder by row_no;",
          note: "Lihat hasilnya: <code>Pt Sumber Elektronik</code> dan <code>Cv Mekar Abadi</code>. INITCAP tidak tahu bahwa PT dan CV adalah singkatan." },
        `<p>Perbaikannya: besarkan singkatan secara terpisah, atau ganti sesudah INITCAP dengan <code>replace</code>.</p>`,
        { sql: "select row_no,\n       replace(replace(initcap(trim(supplier)), 'Pt ', 'PT '), 'Cv ', 'CV ') as rapi\nfrom raw.supplier_price_upload\nwhere row_no in (2, 3, 12)\norder by row_no;",
          note: "<code>replace</code> membedakan huruf besar dan kecil, jadi hanya bentuk hasil INITCAP yang diganti." },
        `<aside class="jebak"><p>INITCAP cocok untuk tampilan, bukan untuk nama orang yang sudah benar. <code>McDonald</code> menjadi <code>Mcdonald</code>. Jangan menimpa nama asli dengan hasilnya.</p></aside>
<h3>Mengambil kata dari belakang</h3>
<p><code>split_part</code> menerima nomor minus untuk menghitung dari belakang: <code>-1</code> berarti bagian terakhir. Ini berguna kalau jumlah katanya tidak tetap. <code>strpos(x, 'cari')</code> adalah cara lain menulis <code>position('cari' in x)</code>, dengan urutan isian terbalik.</p>`,
        { sql: "select full_name,\n       split_part(full_name, ' ', 1) as kata_pertama,\n       split_part(full_name, ' ', -1) as kata_terakhir,\n       strpos(full_name, ' ') as posisi_spasi\nfrom app.customers\nwhere customer_id in (1305, 1422)\norder by customer_id;",
          note: "Kalau pemisah tidak ada sama sekali, <code>split_part(x, ' ', 1)</code> mengembalikan seluruh teks, dan bagian ke-2 berupa teks kosong." },
      ],
      cek: {
        q: "Apa hasil <code>initcap('PT sumber JAYA')</code>?",
        opsi: [
          { t: "<code>PT Sumber Jaya</code>", kenapa: "INITCAP tidak mempertahankan huruf besar yang sudah ada di tengah kata." },
          { t: "<code>Pt Sumber Jaya</code>", benar: true, kenapa: "Huruf pertama tiap kata dibesarkan, sisanya dikecilkan, termasuk huruf T di PT." },
          { t: "<code>PT sumber JAYA</code>", kenapa: "Teksnya pasti berubah, karena setiap kata diproses." },
        ],
      },
      latihan: ["sql-04-18"],
    },
  ],
  perintah: [
    { kelompok: "Huruf dan panjang", bentuk: "upper(x), lower(x)", arti: "Huruf besar semua atau kecil semua. Isi tabel tidak berubah." },
    { bentuk: "initcap(x)", arti: "Huruf pertama tiap kata besar, sisanya kecil. Singkatan seperti PT menjadi Pt." },
    { bentuk: "length(x)", arti: "Jumlah karakter, spasi ikut dihitung." },
    { kelompok: "Membersihkan tepi dan mengganti", bentuk: "trim(x)\ntrim(both 'karakter' from x)\ntrim(leading 'karakter' from x)\ntrim(trailing 'karakter' from x)", arti: "Membuang spasi, atau karakter yang disebut, dari tepi teks. Daftarnya kumpulan karakter, bukan satu kata." },
    { bentuk: "ltrim(x, 'karakter'), rtrim(x, 'karakter')", arti: "Hanya tepi kiri atau kanan. rtrim(x, ',0') juga memakan nol milik angkanya." },
    { bentuk: "replace(x, 'lama', 'baru')", arti: "Mengganti semua kemunculan. Membedakan huruf besar dan kecil." },
    { kelompok: "Memotong", bentuk: "left(x, n), right(x, n)", arti: "n karakter dari depan atau belakang. n minus berarti membuang sekian karakter." },
    { bentuk: "substring(x from awal for panjang)\nsubstring(x, awal, panjang)\nsubstr(x, awal, panjang)\nsubstring(x from awal)\nsubstring(x for panjang)", arti: "Potongan dari posisi mana saja, dihitung dari 1." },
    { bentuk: "substring(x from 'pola')", arti: "Potongan pertama yang cocok dengan pola, misalnya '[0-9]+' untuk deretan angka." },
    { bentuk: "split_part(x, 'pemisah', n)", arti: "Bagian ke-n. n minus dihitung dari belakang." },
    { bentuk: "position('cari' in x)\nstrpos(x, 'cari')", arti: "Posisi pertama teks yang dicari, 0 kalau tidak ada." },
    { kelompok: "Menyambung dan memberi bantalan", bentuk: "a || b", arti: "Menyambung. Satu bagian NULL membuat seluruhnya NULL." },
    { bentuk: "concat(a, b, …)", arti: "Menyambung, NULL dianggap teks kosong." },
    { bentuk: "concat_ws('pemisah', a, b, …)", arti: "Menyambung dengan pemisah. NULL dilewati, teks kosong tidak." },
    { bentuk: "lpad(x, panjang, 'isian'), rpad(x, panjang, 'isian')", arti: "Menambah isian di kiri atau kanan. Teks yang kepanjangan dipotong dari kanan tanpa error." },
  ],
  tsql: [
    { pg: "length(x)", tsql: "len(x)", note: "LEN di SQL Server tidak menghitung spasi di akhir teks." },
    { pg: "a || b", tsql: "a + b, atau concat(a, b); a || b mulai SQL Server 2025", note: "Dengan + dan ||, hasilnya NULL kalau salah satu bagiannya NULL. CONCAT menganggap NULL sebagai teks kosong, sama seperti di PostgreSQL." },
    { pg: "position('@' in email)", tsql: "charindex('@', email)", note: "Sama-sama menulis teks yang dicari lebih dulu; CHARINDEX memakai koma, bukan IN." },
    { pg: "split_part(email, '@', 2)", tsql: "substring(email, charindex('@', email) + 1, len(email))", note: "Dokumentasi fungsi teks SQL Server tidak memuat SPLIT_PART. STRING_SPLIT ada, tapi menghasilkan baris, bukan kolom." },
    { pg: "concat_ws(', ', a, b)", tsql: "concat_ws(', ', a, b)", note: "Ada sejak SQL Server 2017, juga melewati NULL." },
    { pg: "trim(leading '0' from x)", tsql: "trim(leading '0' from x)", note: "LEADING, TRAILING, dan BOTH baru ada sejak SQL Server 2022, dengan tingkat kompatibilitas database 160." },
  ],
  summary: [
    "Fungsi bisa dibungkus fungsi lain; yang paling dalam dikerjakan lebih dulu.",
    "<code>TRIM</code>, <code>UPPER</code>/<code>LOWER</code>, dan <code>REPLACE</code> adalah alat utama untuk menyeragamkan teks.",
    "<code>||</code> menghasilkan NULL kalau ada bagian yang NULL; <code>CONCAT</code> menganggap NULL sebagai teks kosong.",
    "<code>LEFT</code>, <code>RIGHT</code>, <code>SUBSTRING</code> memotong; <code>LPAD</code> memberi bantalan dan bisa memotong diam-diam.",
    "<code>CONCAT_WS</code> melewati NULL, jadi tidak ada pemisah yang menggantung.",
    "Lihat dulu semua variasi isi kolomnya, baru tulis pembersihnya. Data aslinya jangan pernah ditimpa.",
  ],
  drills,
};
