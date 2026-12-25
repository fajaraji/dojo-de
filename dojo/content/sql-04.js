// Bab 4 SQL: fungsi teks, fungsi tanggal, dan membersihkan data mentah.
import { drills } from "./soal/sql-04.js";

export default {
  id: "sql-04",
  part: "sql",
  title: "Teks, tanggal, dan membersihkan data mentah",
  topik: "TRIM, UPPER, REPLACE, SPLIT_PART, TO_DATE, DATE_TRUNC, dan kawan-kawannya",
  lead: "Pemasok mengirim daftar harga baru, dan isinya berantakan: spasi nyasar, harga ditulis lima cara, tanggal dua format. Di bab ini kamu membereskannya satu per satu sampai berkasnya bisa dipakai.",
  minutes: 80,
  goals: [
    "Merapikan teks dengan <code>UPPER</code>, <code>LOWER</code>, <code>TRIM</code>, dan <code>REPLACE</code>.",
    "Menggabung dan memotong teks dengan <code>||</code>, <code>CONCAT</code>, <code>SUBSTRING</code>, <code>LEFT</code>, <code>POSITION</code>, dan <code>SPLIT_PART</code>.",
    "Mengolah tanggal dengan <code>DATE_TRUNC</code>, <code>EXTRACT</code>, <code>INTERVAL</code>, dan pengurangan tanggal.",
    "Mengubah teks menjadi tanggal dengan <code>TO_DATE</code>, dan tanggal menjadi teks dengan <code>TO_CHAR</code>.",
    "Membersihkan data mentah yang formatnya tidak seragam, selangkah demi selangkah.",
  ],
  terms: [
    { term: "fungsi", def: "Perintah bernama yang menerima nilai di dalam tanda kurung dan mengembalikan hasil, misalnya <code>UPPER(full_name)</code>." },
    { term: "data mentah", def: "Data apa adanya dari sumbernya (berkas, sistem lain), sebelum dirapikan. Di TokoKita ada di skema <code>raw</code>." },
    { term: "format ISO", def: "Cara menulis tanggal tahun-bulan-tanggal, misalnya 2025-10-31. Bisa diurutkan dan dibandingkan dengan benar." },
    { term: "interval", def: "Nilai berupa lama waktu, misalnya 3 hari atau 2 jam. Dipakai untuk menambah atau mengurangi tanggal." },
  ],
  introduces: ["UPPER()", "LOWER()", "TRIM()", "LENGTH()", "SUBSTRING()", "LEFT()", "REPLACE()", "POSITION()", "SPLIT_PART()", "||", "CONCAT()",
    "CURRENT_DATE", "NOW()", "DATE_TRUNC()", "EXTRACT()", "INTERVAL", "AGE()", "TO_CHAR()", "TO_DATE()"],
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
      title: "Harga mana yang paling baru berlaku?",
      isi: [
        `<p>Kamu mengurutkan enam baris menurut kolom tanggal untuk mencari harga terbaru. Hasilnya aneh. Coba bandingkan:</p>`,
        { judul: "Mengurutkan teks vs mengurutkan tanggal", banding: [
          { nama: "Sebagai teks", sql: "select row_no, effective_date_text\nfrom raw.supplier_price_upload\nwhere row_no in (1, 2, 3, 8, 11, 12)\norder by effective_date_text desc;",
            t: "<p>29/09/2025 tampil paling atas, padahal 11/10/2025 lebih baru dan malah di bawah. Teks dibandingkan karakter demi karakter dari kiri.</p>" },
          { nama: "Sebagai tanggal", sql: "select row_no,\n       case\n         when effective_date_text like '__/__/____' then to_date(effective_date_text, 'DD/MM/YYYY')\n         else to_date(effective_date_text, 'YYYY-MM-DD')\n       end as berlaku_mulai\nfrom raw.supplier_price_upload\nwhere row_no in (1, 2, 3, 8, 11, 12)\norder by berlaku_mulai desc;",
            t: "<p>Baris 12 (11 Oktober) di atas, baris 3 (2 September) di bawah. Urutannya benar.</p>" },
        ] },
        `<p><code>to_date(teks, 'pola')</code> membaca teks menjadi tanggal. Polanya memberi tahu urutan bagiannya: <code>DD</code> tanggal, <code>MM</code> bulan, <code>YYYY</code> tahun. Berkas ini punya dua bentuk, jadi CASE memilih polanya. Di dalam <code>like</code>, setiap <code>_</code> mewakili satu karakter, sehingga <code>'__/__/____'</code> cocok dengan bentuk seperti 29/09/2025.</p>
<p>Bentuk tahun-bulan-tanggal seperti 2025-09-16 disebut <b>format ISO</b>. Bentuk itu aman diurutkan walaupun masih teks. Bentuk DD/MM/YYYY tidak: kamu bisa membuktikannya dengan <code>select '01/12/2024' &lt; '15/02/2023'</code>, yang menghasilkan true. Jadi simpan dan bandingkan tanggal sebagai tipe <code>date</code> atau <code>timestamp</code>.</p>
<h3>Arah sebaliknya: tanggal menjadi teks</h3>
<p>Laporan untuk bagian pembelian minta tanggal ditulis seperti di Indonesia. <code>to_char(tanggal, 'pola')</code> menghasilkan teks. Selain tiga pola tadi, ada <code>HH24:MI</code> untuk jam dan menit. Ini untuk pesanan 104487:</p>`,
        { sql: "select order_ts,\n       to_char(order_ts, 'YYYY-MM') as bulan_teks,\n       to_char(order_ts, 'DD/MM/YYYY HH24:MI') as format_indonesia\nfrom app.orders\nwhere order_id = 104487;",
          note: "Dua kolom terakhir berupa teks. Pakai TO_CHAR untuk tampilan akhir saja, karena teks itu tidak bisa dihitung selisihnya." },
      ],
      cek: {
        q: "Sebuah laporan menyimpan tanggal sebagai teks <code>to_char(order_ts, 'DD/MM/YYYY')</code> lalu memakai <code>order by</code> pada teks itu. Apa akibatnya?",
        opsi: [
          { t: "Urutannya mengikuti tanggal dalam bulan, bukan waktu", benar: true, kenapa: "Teks dibandingkan dari kiri, jadi '01/12/2024' muncul sebelum '15/02/2023'." },
          { t: "Urutannya benar, karena tahun ikut tertulis", kenapa: "Tahun ada di ujung kanan, baru dibandingkan setelah tanggal dan bulan sama." },
          { t: "Query gagal, teks tidak bisa diurutkan", kenapa: "Teks bisa diurutkan tanpa error. Itu sebabnya kesalahan ini sering lolos." },
        ],
      },
      latihan: ["sql-04-05"],
    },
    {
      title: "Sudah berapa hari harga baru itu berlaku?",
      isi: [
        `<p>Hari ini di cerita kita tanggal 31 Oktober 2025. Bagian pembelian ingin tahu harga mana di berkas yang sudah berlaku lebih dari sebulan, karena itu yang harus segera dimasukkan ke katalog.</p>
<p>Tanggal dikurangi tanggal menghasilkan jumlah hari, berupa bilangan bulat. Menambah lama waktu ditulis dengan <b>interval</b>, misalnya <code>interval '30 days'</code>. Satuan lain: <code>'2 hours'</code>, <code>'1 month'</code>, <code>'1 year'</code>. Kata <code>date</code> di depan teks memberi tahu PostgreSQL bahwa teks itu tanggal. Baris 1, 8, dan 12 semuanya ditulis DD/MM/YYYY, jadi polanya cukup satu:</p>`,
        { sql: "select row_no,\n       date '2025-10-31' - to_date(effective_date_text, 'DD/MM/YYYY') as hari_berlaku,\n       (to_date(effective_date_text, 'DD/MM/YYYY') + interval '30 days')::date as genap_30_hari\nfrom raw.supplier_price_upload\nwhere row_no in (1, 8, 12)\norder by row_no;",
          note: "Baris 1 dan 8 sudah 32 hari, baris 12 baru 20 hari. Tanggal ditambah interval menghasilkan timestamp, jadi <code>::date</code> membuang jamnya." },
        `<h3>Kenapa bukan tanggal hari ini sungguhan?</h3>
<p><code>current_date</code> memberi tanggal hari ini, dan <code>now()</code> tanggal beserta jam sekarang. Di pekerjaan keduanya dipakai untuk syarat seperti "pesanan 7 hari terakhir". Data TokoKita berhenti pada 31 Oktober 2025, jadi kalau latihan memakai current_date, jawabannya berubah setiap hari. Karena itu dipakai <code>date '2025-10-31'</code>. Untuk tanggal berjam, tulis <code>timestamp '2025-10-31 08:00:00'</code>.</p>`,
        { sql: "select current_date as hari_ini_sebenarnya,\n       now() as sekarang,\n       date '2025-10-31' as hari_ini_di_latihan;", note: "Dua kolom pertama mengikuti jam dan zona waktu komputermu. Kolom ketiga selalu sama." },
        `<p>Kolom bertipe <code>timestamp</code> di TokoKita tidak menyimpan zona waktu, dan kamus data juga tidak menyebutnya. Di kursus ini, anggap semuanya WIB (Waktu Indonesia Barat, tujuh jam di depan UTC, waktu acuan dunia). Sistem nyata sering memakai <code>timestamptz</code>, yang menyimpan satu titik waktu yang pasti (dalam UTC) lalu menampilkannya sesuai zona yang sedang dipakai, misalnya WIB atau WITA. Hati-hati membandingkan data dari dua sistem yang zonanya berbeda.</p>
<h3>Pertanyaan sampingan: berapa lama kiriman di jalan?</h3>
<p>Tabel <code>app.shipments</code> mencatat dua waktu untuk setiap paket: <code>shipped_ts</code> saat diserahkan ke kurir dan <code>delivered_ts</code> saat diterima.</p>
<p>Untuk kolom tanggal-dan-jam, ubah dulu dengan <code>::date</code> kalau yang dibutuhkan jumlah hari. Kalau dua timestamp dikurangi langsung, hasilnya interval, misalnya <code>2 days 05:00:00</code>. <code>age(a, b)</code> menulis selisih dalam tahun, bulan, dan hari, cocok untuk umur atau lama menjadi pelanggan.</p>`,
        { sql: "select order_id,\n       delivered_ts::date - shipped_ts::date as hari_kirim,\n       delivered_ts - shipped_ts as lama_tepat\nfrom app.shipments\nwhere order_id in (104487, 104489, 104493)\norder by order_id;",
          note: "104489 tercatat 3 hari, padahal lamanya 2 hari 5 jam. <code>hari_kirim</code> menghitung pergantian tanggal, <code>lama_tepat</code> menghitung jam." },
        { sql: "select full_name, signup_date,\n       age(date '2025-10-31', signup_date) as lama_jadi_pelanggan\nfrom app.customers\nwhere customer_id = 1305;", note: "Eko Harahap, pemesan 104487, sudah menjadi pelanggan 2 tahun (years), 3 bulan (mons), dan 12 hari (days)." },
      ],
      cek: {
        q: "Paket dikirim 1 Oktober pukul 23:00 dan sampai 2 Oktober pukul 01:00. Apa hasil <code>delivered_ts::date - shipped_ts::date</code>?",
        opsi: [
          { t: "0, karena belum genap sehari", kenapa: "Jamnya sudah dibuang oleh ::date, jadi yang dihitung hanya selisih tanggal." },
          { t: "1, walaupun hanya dua jam", benar: true, kenapa: "Tanggalnya berganti sekali. Kalau yang ditanyakan lama sebenarnya, kurangkan timestamp-nya langsung." },
          { t: "Interval 2 jam", kenapa: "Itu hasil kalau timestamp dikurangi langsung, tanpa ::date." },
        ],
      },
      latihan: ["sql-04-10", "sql-04-07"],
    },
    {
      title: "Harga ini masuk laporan bulan yang mana?",
      isi: [
        `<p>Permintaan terakhir: tandai setiap harga dengan bulan mulai berlakunya, September atau Oktober. Ada dua alat. <code>date_trunc('month', x)</code> memotong tanggal ke awal bulan. <code>extract(month from x)</code> mengambil satu bagian sebagai angka.</p>`,
        { sql: "select row_no,\n       date_trunc('month', case when effective_date_text like '__/__/____' then to_date(effective_date_text, 'DD/MM/YYYY') else to_date(effective_date_text, 'YYYY-MM-DD') end)::date as bulan,\n       extract(month from case when effective_date_text like '__/__/____' then to_date(effective_date_text, 'DD/MM/YYYY') else to_date(effective_date_text, 'YYYY-MM-DD') end) as nomor_bulan\nfrom raw.supplier_price_upload\nwhere row_no in (1, 2, 3, 8, 11, 12)\norder by row_no;",
          note: "Lima baris jatuh di 2025-09-01 (bulan 9), dan baris 12 di 2025-10-01 (bulan 10). <code>date_trunc</code> menyimpan tahunnya, <code>extract</code> hanya angka bulannya." },
        `<p><code>date_trunc</code> juga menerima <code>'year'</code>, <code>'quarter'</code>, <code>'week'</code>, dan <code>'day'</code>. Untuk kolom timestamp seperti <code>order_ts</code> hasilnya juga timestamp, jadi tambahkan <code>::date</code> kalau hanya butuh tanggalnya. <code>extract</code> bisa mengambil <code>year</code>, <code>month</code>, <code>day</code>, <code>hour</code>, atau <code>dow</code> (hari dalam minggu, 0 = Minggu sampai 6 = Sabtu):</p>`,
        { sql: "select order_id, order_ts,\n       date_trunc('month', order_ts)::date as bulan,\n       extract(year from order_ts) as tahun,\n       extract(hour from order_ts) as jam,\n       extract(dow from order_ts) as hari_ke\nfrom app.orders\nwhere order_id in (104487, 104490, 104494)\norder by order_id;",
          note: "Kolom <code>bulan</code> sama untuk ketiganya, jadi di laporan bulanan mereka masuk kelompok yang sama. <code>hari_ke</code> 6 berarti Sabtu." },
        `<h3>Menggabungkan semua langkah</h3>
<p>Pembersihan berkas tadi mengikuti lima langkah:</p>
<ol><li>Lihat dulu semua variasi setiap kolom, jangan menebak.</li><li>Seragamkan teksnya dengan TRIM, UPPER atau LOWER, dan REPLACE.</li><li>Ubah ke tipe yang benar. Teks kosong jadikan NULL dengan NULLIF sebelum <code>::numeric</code>, dan tanggal dibaca dengan TO_DATE.</li><li>Periksa hasilnya berdampingan dengan teks asli.</li><li>Jangan pernah menimpa data mentah. Bersihkan di query atau tabel baru, supaya selalu bisa diulang.</li></ol>`,
        { sql: "select row_no,\n       'TK-' || substring(replace(upper(trim(sku_text)), '-', '') from 3) as sku,\n       nullif(replace(replace(replace(replace(\n         case when price_text like '%,00' then left(price_text, length(price_text) - 3) else price_text end,\n         'Rp', ''), ' ', ''), '.', ''), ',', ''), '')::numeric as harga,\n       case when effective_date_text like '__/__/____' then to_date(effective_date_text, 'DD/MM/YYYY')\n            else to_date(effective_date_text, 'YYYY-MM-DD') end as berlaku_mulai,\n       lower(trim(supplier)) as pemasok\nfrom raw.supplier_price_upload\nwhere row_no in (1, 2, 3, 8, 11, 12)\norder by row_no;",
          note: "Enam baris rapi: kode, harga berupa angka, tanggal, dan nama pemasok. Hapus WHERE untuk seluruh berkas." },
        `<p>Sebelum diserahkan, periksa hasil penuhnya. Berkas berisi 61 baris tetapi hanya 54 kode berbeda: sebagian tertulis dua kali, misalnya baris 55 mengulang baris 24. Empat kode di baris 51 sampai 54, yaitu TK-99000, TK-99013, TK-99026, dan TK-99039, tidak ada di katalog. Laporkan keduanya ke bagian pembelian, jangan dihapus diam-diam.</p>`,
      ],
      cek: {
        q: "Kamu diminta angka bulan setiap pesanan Januari 2024 dan Januari 2025 untuk laporan per bulan. Apa risiko memakai <code>extract(month from order_ts)</code> saja?",
        opsi: [
          { t: "Januari dari kedua tahun menjadi angka 1 yang sama", benar: true, kenapa: "Tahunnya hilang, jadi dua bulan berbeda tercampur. date_trunc mempertahankan tahun." },
          { t: "Hasilnya teks, sehingga urutannya salah", kenapa: "EXTRACT menghasilkan angka, bukan teks." },
          { t: "Jam pesanan ikut terbawa ke hasil", kenapa: "EXTRACT hanya mengambil bagian yang diminta, yaitu bulan." },
        ],
      },
      latihan: ["sql-04-02", "sql-04-06"],
    },
  ],
  tsql: [
    { pg: "length(x)", tsql: "len(x)", note: "LEN di SQL Server tidak menghitung spasi di akhir teks." },
    { pg: "a || b", tsql: "a + b, atau concat(a, b); a || b mulai SQL Server 2025", note: "Dengan + dan ||, hasilnya NULL kalau salah satu bagiannya NULL. CONCAT menganggap NULL sebagai teks kosong, sama seperti di PostgreSQL." },
    { pg: "position('@' in email)", tsql: "charindex('@', email)", note: "Sama-sama menulis teks yang dicari lebih dulu; CHARINDEX memakai koma, bukan IN." },
    { pg: "split_part(email, '@', 2)", tsql: "substring(email, charindex('@', email) + 1, len(email))", note: "Dokumentasi fungsi teks SQL Server tidak memuat SPLIT_PART. STRING_SPLIT ada, tapi menghasilkan baris, bukan kolom." },
    { pg: "now(), current_date", tsql: "getdate(), cast(getdate() as date)", note: "Dokumentasi T-SQL terbaru juga memuat current_date (hasilnya bertipe date); kalau SQL Server tempatmu bekerja belum mengenalnya, pakai cast(getdate() as date). getdate() bertipe datetime dan tidak menyertakan zona waktu, sedangkan now() di PostgreSQL bertipe timestamptz." },
    { pg: "order_ts + interval '3 days'", tsql: "dateadd(day, 3, order_ts)", note: "" },
    { pg: "tanggal_b - tanggal_a", tsql: "datediff(day, tanggal_a, tanggal_b)", note: "Di SQL Server, nilai bertipe date tidak bisa dikurangi dengan tanda minus. Pakai DATEDIFF untuk mendapat jumlah hari." },
    { pg: "date_trunc('month', x)", tsql: "datetrunc(month, x), atau datefromparts(year(x), month(x), 1)", note: "DATETRUNC baru ada sejak SQL Server 2022." },
    { pg: "extract(year from x)", tsql: "year(x), atau datepart(year, x)", note: "" },
    { pg: "to_char(x, 'YYYY-MM')", tsql: "format(x, 'yyyy-MM')", note: "Pola huruf di FORMAT berbeda: yyyy untuk tahun, MM untuk bulan." },
    { pg: "to_date(x, 'DD/MM/YYYY')", tsql: "try_convert(date, x, 103)", note: "Angka 103 adalah kode format DD/MM/YYYY. TRY_CONVERT menghasilkan NULL kalau gagal, bukan error." },
  ],
  summary: [
    "Fungsi bisa dibungkus fungsi lain; yang paling dalam dikerjakan lebih dulu.",
    "<code>TRIM</code>, <code>UPPER</code>/<code>LOWER</code>, dan <code>REPLACE</code> adalah alat utama untuk menyeragamkan teks.",
    "<code>||</code> menghasilkan NULL kalau ada bagian yang NULL; <code>CONCAT</code> menganggap NULL sebagai teks kosong.",
    "Tanggal dikurangi tanggal menghasilkan jumlah hari; tambahkan <code>interval</code> untuk menggeser tanggal.",
    "<code>DATE_TRUNC('month', x)</code> dipakai untuk mengelompokkan per bulan; <code>EXTRACT</code> mengambil satu bagian tanggal sebagai angka.",
    "Bandingkan tanggal sebagai tanggal, bukan teks. Pakai <code>TO_DATE</code> untuk membaca format lain, dan <code>TO_CHAR</code> hanya untuk tampilan.",
    "Bersihkan data mentah selangkah demi selangkah, dan jangan pernah menimpa data aslinya.",
  ],
  drills,
};
