// Bab 6 SQL: menggabung tabel dengan JOIN, primary key, foreign key, dan jebakan baris berlipat.
import { drills } from "./soal/sql-06.js";

export default {
  id: "sql-06",
  part: "sql",
  title: "Menggabung tabel: JOIN",
  topik: "JOIN, ON, LEFT JOIN, primary key, foreign key, dan baris berlipat",
  lead: "Tim gudang mau mencetak label kiriman, tetapi tabel pesanan hanya menyimpan nomor pelanggan. Di bab ini kamu belajar menempelkan data dari tabel lain, menjaga agar tidak ada baris yang hilang, dan mengenali kapan angkanya membengkak.",
  minutes: 140,
  goals: [
    "Menjelaskan primary key, foreign key, dan relasi satu-ke-banyak di data TokoKita.",
    "Menggabung dua tabel atau lebih dengan <code>JOIN … ON</code>, memakai alias tabel dan <code>USING</code>.",
    "Memilih <code>INNER JOIN</code>, <code>LEFT JOIN</code>, <code>RIGHT JOIN</code>, <code>FULL JOIN</code>, atau <code>CROSS JOIN</code> sesuai pertanyaan.",
    "Mencari baris yang tidak punya pasangan (anti-join) dan menggabung tabel dengan dirinya sendiri (self join).",
    "Mengenali baris berlipat (<i>fan-out</i>) dan menjumlahkan angka tanpa berlipat.",
    "Menyaring dengan semi-join, menggabung dengan syarat rentang, dan membaca hubungan banyak-ke-banyak.",
    "Menjelaskan kenapa <code>NATURAL JOIN</code> dihindari.",
  ],
  terms: [
    { term: "join", def: "Perintah untuk menggabung baris dari dua tabel menjadi satu baris hasil, berdasarkan syarat yang ditulis setelah ON. Kata Inggris <i>join</i> berarti menggabung." },
    { term: "primary key", def: "Kolom (atau gabungan kolom) yang nilainya unik dan tidak boleh kosong, sehingga menjadi tanda pengenal setiap baris. Disebut juga kunci utama. Satu tabel paling banyak punya satu primary key." },
    { term: "foreign key", def: "Kolom yang nilainya harus ada di primary key tabel lain (atau tabel yang sama), atau di kolom lain yang nilainya dijamin unik. Database menolak nilai yang tidak punya pasangan. Disebut juga kunci tamu." },
    { term: "relasi satu-ke-banyak", def: "Hubungan dua tabel ketika satu baris di tabel pertama bisa punya banyak baris pasangan di tabel kedua, misalnya satu pesanan dengan banyak baris barang." },
    { term: "alias tabel", def: "Nama pendek untuk sebuah tabel di dalam satu query, misalnya <code>app.orders as o</code>." },
    { term: "outer join", def: "Nama kelompok untuk LEFT JOIN, RIGHT JOIN, dan FULL JOIN: join yang tetap menyimpan baris tanpa pasangan dan mengisi kolom pasangannya dengan NULL." },
    { term: "anti-join", def: "Pola untuk mencari baris yang tidak punya pasangan: LEFT JOIN, lalu ambil baris yang primary key tabel kanannya NULL." },
    { term: "self join", def: "Join sebuah tabel dengan dirinya sendiri, memakai dua alias berbeda, misalnya karyawan dengan atasannya." },
    { term: "baris berlipat", def: "Baris yang tersalin beberapa kali karena join dengan tabel yang punya banyak pasangan, sehingga SUM dan COUNT ikut berlipat. Dalam bahasa Inggris disebut <i>fan-out</i>." },
    { term: "semi-join", def: "Menyaring satu tabel menurut adanya pasangan di tabel lain, tanpa menggandakan barisnya." },
    { term: "banyak-ke-banyak", def: "Hubungan ketika satu baris di tiap tabel bisa berpasangan dengan banyak baris di tabel lain, misalnya pesanan dan produk lewat tabel penghubung." },
  ],
  introduces: ["JOIN", "INNER JOIN", "ON", "LEFT JOIN", "RIGHT JOIN", "FULL JOIN", "CROSS JOIN", "USING", "NATURAL JOIN"],
  sections: [
    {
      title: "Label kiriman tidak punya nama",
      isi: [
        `<p>Tim gudang mengirim permintaan untuk delapan pesanan Sabtu itu:</p>
<blockquote class="tiket" lang="en"><b>Warehouse team, chat</b><p>We need shipping labels for those eight orders. Each label should show the customer's name and city.</p></blockquote>
<p><i>Those eight orders</i> berarti nomor 104487 sampai 104494. <i>Name and city</i> berarti nama dan kota pelanggan. Masalahnya, tabel pesanan tidak menyimpan keduanya, hanya nomor pelanggan:</p>`,
        { tabel: "select order_id, customer_id from app.orders where order_id in (104487,104489,104492) order by order_id",
          judul: "app.orders, tiga pesanan", kolom: ["Nomor pesanan", "Nomor pelanggan"] },
        `<p>Itu disengaja. Nama pelanggan cukup disimpan sekali di <code>app.customers</code>, bukan diulang di setiap pesanan. Supaya kedua tabel bisa dihubungkan, setiap tabel di skema <code>app</code> punya <b>primary key</b> (kunci utama): kolom yang nilainya unik dan tidak boleh kosong. Di <code>app.orders</code> itu <code>order_id</code>. Primary key boleh gabungan beberapa kolom, seperti <code>order_id</code> dan <code>line_no</code> di <code>app.order_items</code>.</p>
<p>Kolom <code>customer_id</code> di pesanan adalah <b>foreign key</b> (kunci tamu): nilainya harus ada di primary key tabel lain, yaitu <code>app.customers</code>, dan database menolak nomor yang tidak terdaftar. Satu pelanggan bisa punya banyak pesanan. Hubungan itu disebut <b>relasi satu-ke-banyak</b>.</p>
<p>Menempelkan baris dari dua tabel menjadi satu baris disebut <b>join</b>. Klik langkahnya:</p>`,
        { judul: "Mencari pasangan untuk tiga pesanan", langkah: [
          { t: "<p>Tiga pesanan, hanya dengan nomor pelanggan.</p>", tabel: "select order_id, customer_id from app.orders where order_id in (104487,104489,104492) order by order_id" },
          { t: "<p>Di tabel pelanggan ada tiga orang dengan nomor itu.</p>", tabel: "select customer_id, full_name from app.customers where customer_id in (1305,1039,129) order by customer_id" },
          { t: "<p>Untuk pesanan 104487, database mencari pelanggan bernomor 1305 dan menempelkan namanya di samping pesanan.</p>", tabel: "select o.order_id, o.customer_id, c.full_name from app.orders o join app.customers c using (customer_id) where o.order_id = 104487" },
          { t: "<p>Hal yang sama untuk dua pesanan lain. Hasilnya satu tabel baru dengan tiga baris.</p>", tabel: "select o.order_id, o.customer_id, c.full_name from app.orders o join app.customers c using (customer_id) where o.order_id in (104487,104489,104492) order by o.order_id" },
        ] },
        `<p>Di SQL, <code>JOIN</code> menyebut tabel kedua, dan <code>ON</code> menyebut syarat pasangannya. Database memasangkan baris tabel kiri (ditulis sebelum JOIN) dengan baris tabel kanan (sesudah JOIN), lalu menyimpan pasangan yang syaratnya benar.</p>`,
        { sql: "select app.orders.order_id, app.customers.full_name\nfrom app.orders\njoin app.customers on app.customers.customer_id = app.orders.customer_id\nwhere app.orders.order_id between 104487 and 104494\norder by app.orders.order_id;",
          note: "Delapan label bernama. Nama kolom ditulis lengkap karena <code>customer_id</code> ada di kedua tabel. <code>JOIN</code> sama dengan <code>INNER JOIN</code>: hanya baris yang punya pasangan yang disimpan." },
      ],
      cek: {
        q: "Seorang pelanggan punya 3 pesanan. Kamu menjalankan <code>app.orders</code> JOIN <code>app.customers</code> untuk pelanggan itu. Berapa kali namanya muncul?",
        opsi: [
          { t: "Sekali, karena orangnya satu", kenapa: "Hasil join punya satu baris untuk setiap pasangan yang cocok, dan setiap pesanan cocok dengan pelanggan itu." },
          { t: "Tiga kali, sekali per pesanan", benar: true, kenapa: "Setiap pesanan mendapat pasangan, jadi namanya ditempel di ketiga baris. Itu wajar di relasi satu-ke-banyak." },
          { t: "Sembilan kali, semua dipasangkan", kenapa: "ON membatasi pasangan ke pesanan milik pelanggan itu. Pelanggannya sendiri hanya satu baris." },
        ],
      },
      latihan: ["sql-06-03"],
    },
    {
      title: "Kotanya di tabel yang mana?",
      isi: [
        `<p>Label butuh kota, dan kota ada di <code>app.cities</code>. Pelanggan menyimpan <code>city_id</code>, jadi jalurnya pesanan, pelanggan, lalu kota. JOIN bisa disambung.</p>
<p>Menulis <code>app.orders.order_id</code> terus-menerus melelahkan. <b>Alias tabel</b> adalah nama pendek untuk tabel dalam satu query: <code>from app.orders as o</code>. Kata AS boleh dihilangkan. Setelah alias dipasang, nama asli tabel tidak boleh dipakai lagi di query itu.</p>`,
        { sql: "select o.order_id, c.full_name, ci.city_name\nfrom app.orders as o\njoin app.customers as c on c.customer_id = o.customer_id\njoin app.cities as ci on ci.city_id = c.city_id\nwhere o.order_id between 104487 and 104494\norder by o.order_id;",
          note: "JOIN kedua memakai kolom dari hasil JOIN pertama (<code>c.city_id</code>). Dua pesanan menuju Medan: 104489 dan 104493." },
        `<p>Apa yang terjadi kalau kamu lupa memberi alias di depan kolom yang namanya kembar?</p>`,
        { sql: "select customer_id, full_name\nfrom app.orders as o\njoin app.customers as c on c.customer_id = o.customer_id\nwhere o.order_id = 104487;", galat: "42702" },
        `<p>Pesannya <code>column reference "customer_id" is ambiguous</code>. <i>Ambiguous</i> berarti bisa berarti dua hal. PostgreSQL tidak tahu <code>customer_id</code> yang mana. Biasakan menulis alias di depan <i>setiap</i> kolom saat ada join, walaupun namanya tidak kembar. Pembaca query langsung tahu asalnya.</p>
<p>Sebaliknya, memakai nama asli sesudah alias dipasang juga ditolak:</p>`,
        { sql: "select app.orders.order_id\nfrom app.orders as o\nwhere o.order_id = 104487;", galat: "42P01" },
        `<p>Kalau kolom penghubung bernama sama di kedua tabel, syaratnya bisa ditulis lebih pendek dengan <code>USING</code> (memakai): <code>join app.payments using (order_id)</code> sama dengan <code>on p.order_id = o.order_id</code>. Bedanya, kolom penghubung hanya muncul sekali di <code>select *</code> dan boleh ditulis tanpa alias. Kolom kembar lain tetap butuh alias, misalnya <code>status</code>: status pesanan dan status pembayaran artinya berbeda.</p>`,
        { sql: "select order_id, o.status as status_pesanan, p.method, p.amount, p.status as status_bayar\nfrom app.orders as o\njoin app.payments as p using (order_id)\nwhere order_id = 104492;",
          note: "Pesanan 104492 berstatus <code>cancelled</code> dan uangnya <code>refunded</code> (dikembalikan). Dua kolom <code>status</code>, dua cerita." },
      ],
      cek: {
        q: "Query memakai <code>from app.customers as c</code>, lalu menulis <code>app.customers.full_name</code> di SELECT. Apa yang terjadi?",
        opsi: [
          { t: "Berjalan, alias dan nama asli sama saja", kenapa: "Setelah alias dipasang, nama asli tabel tidak dikenali lagi di query itu." },
          { t: "Ditolak: pakai <code>c.full_name</code>", benar: true, kenapa: "Alias menggantikan nama tabel di query tersebut." },
          { t: "Berjalan, tetapi namanya muncul dua kali", kenapa: "PostgreSQL tidak menggandakan kolom karena cara menulisnya. Query ini malah gagal." },
        ],
      },
      latihan: ["sql-06-04"],
    },
    {
      title: "Satu kata NATURAL dan semua pembayaran hilang",
      isi: [
        `<p>Rekanmu punya jalan pintas: <code>natural join</code>, tanpa ON dan tanpa USING. Ia menggabungkan pesanan dengan pembayaran dan mendapat hasil kosong. Padahal kamu tahu hampir semua pesanan punya pembayaran.</p>`,
        { sql: "select count(*) as jumlah_baris\nfrom app.orders\nnatural join app.payments;", note: "0 baris. Tidak ada error." },
        { sql: "select count(*) as jumlah_baris\nfrom app.orders\njoin app.payments using (order_id);", note: "11.715 baris, satu untuk setiap pembayaran." },
        `<p><code>NATURAL JOIN</code> membuat sendiri daftar USING dari <b>semua</b> kolom yang namanya sama di kedua tabel. Di sini ada dua: <code>order_id</code> dan <code>status</code>. Status pesanan berisi nilai seperti <code>completed</code>, status pembayaran berisi <code>success</code> atau <code>refunded</code>. Keduanya tidak pernah sama, jadi tidak ada pasangan.</p>
<p>Kadang hasilnya tidak kosong, hanya berkurang, dan itu lebih berbahaya. Isi pesanan dan pengembalian barang sama-sama punya <code>order_id</code>, <code>line_no</code>, dan <code>qty</code>:</p>`,
        { sql: "select count(*) as jumlah_baris\nfrom app.order_items\nnatural join app.returns;", note: "311 baris. Yang tersisa hanya pengembalian yang jumlahnya sama dengan jumlah yang dibeli." },
        { sql: "select count(*) as jumlah_baris\nfrom app.order_items\njoin app.returns using (order_id, line_no);", note: "370 baris, seluruh pengembalian. USING boleh berisi beberapa kolom sekaligus, sesuai kunci gabungannya." },
        `<p>Ada dua bahaya lain. Kalau tidak ada satu pun kolom bernama sama, NATURAL JOIN diam-diam memasangkan setiap baris dengan semua baris di tabel satunya. Dan kalau besok ada yang menambah kolom bernama sama ke salah satu tabel, misalnya <code>updated_at</code>, syarat gabungannya berubah tanpa satu huruf pun di query-mu berubah.</p>
<aside class="kerja"><p>Di kode yang disimpan, tulis syaratnya sendiri dengan ON atau USING. NATURAL JOIN perlu kamu kenali saat membaca query orang lain, bukan untuk dipakai.</p></aside>`,
      ],
      cek: {
        q: "Dua tabel sama-sama punya kolom <code>customer_id</code> dan <code>created_at</code>. Apa yang dicocokkan <code>natural join</code>?",
        opsi: [
          { t: "Hanya <code>customer_id</code>, karena itu kuncinya", kenapa: "NATURAL JOIN tidak tahu soal kunci. Ia melihat nama kolom saja." },
          { t: "Kedua kolom sekaligus", benar: true, kenapa: "Semua nama yang sama masuk syarat, sehingga pasangan harus cocok di keduanya." },
          { t: "Kolom pertama yang namanya sama", kenapa: "Semua kolom yang sama namanya dipakai, bukan hanya yang pertama." },
        ],
      },
      latihan: ["sql-06-14"],
    },
    {
      title: "Satu label hilang",
      isi: [
        `<p>Gudang juga ingin nama kurir di label. Kurir ada di <code>app.shipments</code>, jadi kamu menambah satu JOIN. Hitung barisnya:</p>`,
        { sql: "select o.order_id, s.courier\nfrom app.orders as o\njoin app.shipments as s on s.order_id = o.order_id\nwhere o.order_id between 104487 and 104494\norder by o.order_id;",
          tebak: "Ada delapan pesanan. Berapa baris yang keluar?",
          note: "Tujuh. Pesanan 104492 batal dan tidak pernah dikirim, jadi tidak punya baris di <code>app.shipments</code>. INNER JOIN membuang baris tanpa pasangan, tanpa pesan apa pun." },
        `<p><code>LEFT JOIN</code> menyimpan <b>semua</b> baris tabel kiri (<i>left</i>). Yang punya pasangan digabung seperti biasa. Yang tidak punya pasangan tetap muncul sekali, dengan semua kolom tabel kanan berisi NULL.</p>`,
        { sql: "select o.order_id, o.status, s.courier\nfrom app.orders as o\nleft join app.shipments as s on s.order_id = o.order_id\nwhere o.order_id between 104487 and 104494\norder by o.order_id;",
          note: "Delapan baris. 104492 kembali, dengan kurir NULL. Gudang tahu labelnya tidak perlu dicetak, dan kamu tidak perlu menebak ke mana ia pergi." },
        `<p>LEFT JOIN, RIGHT JOIN, dan FULL JOIN disebut <b>outer join</b> (gabungan luar), karena ikut menyimpan baris tanpa pasangan. Kata OUTER boleh ditulis: <code>left outer join</code> sama dengan <code>left join</code>.</p>
<h3>Mencari yang tidak punya pasangan</h3>
<p>Kalau baris tanpa pasangan bisa dilihat dari NULL-nya, mereka juga bisa dicari. Tim pemasaran bertanya: pelanggan mana yang belum pernah memesan? Pola ini disebut <b>anti-join</b>: LEFT JOIN, lalu ambil hanya baris yang kolom kanannya NULL.</p>`,
        { sql: "select c.customer_id, c.full_name, c.signup_date\nfrom app.customers as c\nleft join app.orders as o on o.customer_id = c.customer_id\nwhere o.order_id is null\norder by c.customer_id;",
          note: "90 pelanggan belum pernah memesan, mendaftar antara 20 Juli 2024 dan 29 September 2025." },
        `<p>Periksa kolom yang tidak mungkin NULL di tabel kanan, biasanya primary key-nya. Untuk <code>app.orders</code> itu <code>order_id</code>. Kalau yang kamu periksa <code>o.voucher_code</code>, pelanggan yang pernah memesan tanpa voucher ikut terhitung "belum pernah memesan".</p>
<p>LEFT JOIN tidak pernah mengurangi baris tabel kiri. <code>app.customers</code> berisi 1.500 baris, dan LEFT JOIN ke pesanan menghasilkan 12.097: 12.007 pesanan ditambah 90 pelanggan tanpa pesanan. Saat menghitung, pakai <code>COUNT(kolom_kanan)</code>, karena <code>COUNT(*)</code> menghitung baris NULL itu sebagai 1.</p>`,
      ],
      cek: {
        q: "Kamu mencari pesanan yang belum dikirim dengan <code>app.orders</code> LEFT JOIN <code>app.shipments</code>. Di tabel kiriman, <code>delivered_ts</code> baru terisi saat paket sampai. Syarat mana yang tepat?",
        opsi: [
          { t: "<code>where s.order_id is null</code>", benar: true, kenapa: "Kolom kunci di tabel kanan hanya NULL kalau tidak ada pasangan." },
          { t: "<code>where s.delivered_ts is null</code>", kenapa: "Kolom ini juga kosong untuk kiriman yang sudah berangkat tetapi belum sampai, jadi mereka ikut terambil." },
          { t: "<code>where o.order_id is null</code>", kenapa: "Itu kolom tabel kiri. LEFT JOIN menyimpan semua baris kiri, jadi nilainya tidak pernah NULL." },
        ],
      },
      latihan: ["sql-06-02", "sql-06-05", "sql-06-09"],
    },
    {
      title: "Siapa saja yang pernah membeli pelindung layar?",
      isi: [
        `<p>Tim pemasaran mau mengirim penawaran ke semua pelanggan yang pernah membeli produk nomor 38, Pelindung Layar Arunika. Kamu menggabungkan pesanan dengan isi pesanan lalu mengambil nomor pelanggannya:</p>`,
        { sql: "select count(*) as baris,\n       count(distinct o.customer_id) as pelanggan\nfrom app.orders as o\njoin app.order_items as i on i.order_id = o.order_id\nwhere i.product_id = 38;",
          note: "161 baris tetapi hanya 147 pelanggan. Ada yang membeli lebih dari sekali, dan ia akan menerima dua surat." },
        `<p>Pertanyaannya "siapa yang <i>pernah</i>", bukan "berapa kali". Ambil setiap orang sekali dengan DISTINCT. Cara ini menjawab pertanyaan jenis semi-join:</p>`,
        { sql: "select distinct o.customer_id\nfrom app.orders as o\njoin app.order_items as i on i.order_id = o.order_id\nwhere i.product_id = 38\norder by o.customer_id\nlimit 5;", note: "Lima nomor pertama dari 147." },
        `<p>Pola ini disebut <b>semi-join</b>: menyaring satu tabel menurut ada atau tidaknya pasangan di tabel lain, tanpa mengambil datanya dan tanpa menggandakan barisnya. Lawannya adalah anti-join dari halaman sebelumnya.</p>
<div class="tw"><table class="t"><tr><th>Pertanyaan</th><th>Nama pola</th><th>Cara di bab ini</th></tr>
<tr><td>Siapa yang punya pasangan?</td><td>semi-join</td><td><code>JOIN</code> lalu <code>DISTINCT</code></td></tr>
<tr><td>Siapa yang tidak punya pasangan?</td><td>anti-join</td><td><code>LEFT JOIN</code> lalu <code>IS NULL</code></td></tr></table></div>
<aside class="jebak"><p>DISTINCT membuang baris yang sama persis. Kalau kamu ikut menampilkan <code>o.order_id</code>, setiap pesanan menjadi baris berbeda dan pelanggan yang sama muncul berulang lagi. Tampilkan hanya kolom milik tabel yang disaring.</p></aside>`,
      ],
      cek: {
        q: "Query <code>select distinct c.customer_id, o.order_id</code> dari pelanggan JOIN pesanan. Kenapa satu pelanggan masih muncul berkali-kali?",
        opsi: [
          { t: "DISTINCT berlaku untuk gabungan kedua kolom", benar: true, kenapa: "Nomor pesanannya berbeda-beda, jadi setiap baris dianggap berbeda." },
          { t: "DISTINCT tidak berlaku sesudah JOIN", kenapa: "DISTINCT berlaku untuk hasil apa pun, termasuk hasil join." },
          { t: "DISTINCT hanya membaca kolom pertama", kenapa: "Seluruh kolom di SELECT diperbandingkan." },
        ],
      },
      latihan: ["sql-06-15"],
    },
    {
      title: "Hanya kurir JNE, tetapi semua pesanan tetap tampil",
      isi: [
        `<p>Petugas JNE datang jam tiga. Gudang minta daftar delapan pesanan, dengan nama kurir hanya kalau kurirnya JNE, supaya sisanya bisa disisihkan. Syarat <code>s.courier = 'JNE'</code> bisa ditulis di dua tempat. Bandingkan:</p>`,
        { judul: "Di mana menulis syarat kurir?", banding: [
          { nama: "Di WHERE", sql: "select o.order_id, s.courier\nfrom app.orders as o\nleft join app.shipments as s on s.order_id = o.order_id\nwhere o.order_id between 104487 and 104494\n  and s.courier = 'JNE'\norder by o.order_id;",
            t: "<p>Tinggal empat baris. WHERE bekerja sesudah join, sehingga baris dengan kurir lain atau NULL dibuang. LEFT JOIN-nya jadi percuma.</p>" },
          { nama: "Di ON", sql: "select o.order_id, s.courier\nfrom app.orders as o\nleft join app.shipments as s on s.order_id = o.order_id\n  and s.courier = 'JNE'\nwhere o.order_id between 104487 and 104494\norder by o.order_id;",
            t: "<p>Delapan baris. ON bekerja saat mencari pasangan: kurir selain JNE dianggap tidak cocok, tetapi pesanannya tetap disimpan dengan NULL.</p>" },
        ] },
        `<p>Di INNER JOIN, letak syarat tambahan tidak mengubah hasil. Di outer join, mengubah. Aturannya: syarat untuk <b>tabel kanan</b> LEFT JOIN ditaruh di ON, syarat untuk tabel kiri (seperti nomor pesanan di sini) di WHERE. Satu pengecualian, yaitu anti-join dari halaman sebelumnya: syarat <code>IS NULL</code>-nya ditulis di WHERE, karena NULL itu baru ada sesudah join.</p>
<p>Salah menaruh syarat paling merugikan di laporan yang harus memuat semua orang. Atasan minta jumlah pesanan yang ditangani setiap karyawan di Oktober 2025. Ada 25 karyawan:</p>`,
        { sql: "select count(distinct s.staff_id) as jumlah_karyawan, count(o.order_id) as jumlah_pesanan\nfrom app.staff as s\nleft join app.orders as o on o.handled_by = s.staff_id\n  and o.order_ts >= '2025-10-01' and o.order_ts < '2025-11-01';", note: "Syarat tanggal di ON: 25 karyawan, 65 pesanan." },
        { sql: "select count(distinct s.staff_id) as jumlah_karyawan, count(o.order_id) as jumlah_pesanan\nfrom app.staff as s\nleft join app.orders as o on o.handled_by = s.staff_id\nwhere o.order_ts >= '2025-10-01' and o.order_ts < '2025-11-01';", note: "Syarat tanggal di WHERE: hanya 14 karyawan. Pesanannya tetap 65, tetapi 11 karyawan dengan 0 pesanan lenyap dari laporan." },
      ],
      cek: {
        q: "Laporannya harus memuat <b>semua</b> pelanggan. Pesanan yang ditampilkan hanya yang berstatus <code>completed</code>, dan pelanggan yang tidak punya pesanan seperti itu tetap muncul. Di mana <code>o.status = 'completed'</code> ditulis?",
        opsi: [
          { t: "Di WHERE, karena itu penyaring", kenapa: "WHERE membuang pelanggan yang o.status-nya NULL, sehingga mereka hilang dari laporan." },
          { t: "Di ON, sebagai syarat pasangan", benar: true, kenapa: "Pesanan lain tidak dipasangkan, tetapi setiap pelanggan tetap muncul." },
          { t: "Sama saja, ON atau WHERE", kenapa: "Itu benar hanya untuk INNER JOIN. Di LEFT JOIN hasilnya berbeda." },
        ],
      },
      latihan: ["sql-06-08", "sql-06-07"],
    },
    {
      title: "Ongkir 84.000 tiba-tiba jadi 93.000",
      isi: [
        `<p>Bagian keuangan meminta satu tabel: ongkir setiap pesanan dengan pembayarannya. Sebagai pegangan, kamu tahu total ongkir delapan pesanan itu 84.000. Kamu menggabungkan pesanan dengan pembayaran, lalu menjumlahkan:</p>`,
        { sql: "select sum(o.shipping_fee) as total_ongkir\nfrom app.orders as o\njoin app.payments as p on p.order_id = o.order_id\nwhere o.order_id between 104487 and 104494;",
          tebak: "Total ongkir aslinya 84.000. Berapa yang keluar?",
          note: "93.000. Tidak ada error, angkanya terlihat masuk akal, dan salah." },
        `<p>Ikuti tiga pesanan supaya terlihat asalnya:</p>`,
        { judul: "Dari mana tambahan 9.000?", langkah: [
          { t: "<p>Tiga pesanan, satu baris per pesanan. Ongkirnya 0 + 9.000 + 9.000 = 18.000.</p>", tabel: "select order_id, shipping_fee from app.orders where order_id in (104490,104491,104492) order by order_id" },
          { t: "<p>Di tabel pembayaran, 104491 punya dua baris: ia membayar dengan dompet digital lalu transfer.</p>", tabel: "select order_id, method, amount from app.payments where order_id in (104490,104491,104492) order by payment_id" },
          { t: "<p>JOIN membuat satu baris untuk setiap pasangan. Baris pesanan 104491 disalin dua kali, termasuk ongkirnya.</p>", tabel: "select o.order_id, o.shipping_fee, p.method, p.amount from app.orders o join app.payments p using (order_id) where o.order_id in (104490,104491,104492) order by p.payment_id" },
          { t: "<p>SUM menjumlahkan semua baris yang ada, termasuk salinannya: 0 + 9.000 + 9.000 + 9.000 = 27.000, bukan 18.000.</p>", tabel: "select sum(o.shipping_fee) as total_ongkir from app.orders o join app.payments p using (order_id) where o.order_id in (104490,104491,104492)" },
        ] },
        `<p>Itulah <b>baris berlipat</b>, dalam bahasa Inggris <i>fan-out</i>. Penyebabnya grain (arti satu baris) berubah. Sebelum join, satu baris adalah satu pesanan. Sesudahnya, satu baris adalah satu pembayaran, dan data pesanan ikut tersalin.</p>
<p>Gabungkan dengan isi pesanan, yang jumlah barisnya lebih banyak lagi, dan angkanya membengkak lebih jauh:</p>`,
        { sql: "select count(*) as jumlah_baris, sum(o.shipping_fee) as total_ongkir\nfrom app.orders as o\njoin app.order_items as oi on oi.order_id = o.order_id\nwhere o.order_id between 104487 and 104494;",
          note: "14 baris barang dari 8 pesanan, dan ongkirnya 132.000. 104490 punya 3 barang tetapi ongkirnya 0, jadi salinannya kebetulan tidak menambah apa pun." },
        `<aside class="jebak"><p><code>sum(distinct o.shipping_fee)</code> bukan obatnya. DISTINCT membuang <i>nilai</i> yang sama, bukan baris yang tersalin. Di delapan pesanan ini hasilnya 54.000, padahal yang benar 84.000: ongkir 9.000 (tiga pesanan) dan 12.000 (dua pesanan) masing-masing hanya dihitung satu kali.</p></aside>`,
      ],
      cek: {
        q: "Pesanan A punya ongkir 10.000 dan 3 baris barang. Setelah <code>orders</code> JOIN <code>order_items</code>, berapa <code>sum(shipping_fee)</code> untuk A?",
        opsi: [
          { t: "10.000", kenapa: "SUM menjumlahkan setiap baris hasil join, dan ongkir ikut tersalin di ketiganya." },
          { t: "30.000", benar: true, kenapa: "Satu baris pesanan menjadi tiga, satu untuk setiap barang, masing-masing membawa ongkir penuh." },
          { t: "3.333, karena ongkir dibagi rata", kenapa: "Database tidak membagi nilai antar salinan. Ia menyalin nilai aslinya." },
        ],
      },
      latihan: ["sql-06-13"],
    },
    {
      title: "Bagaimana tahu kalau sudah berlipat?",
      isi: [
        `<p>Ketika dua tabel yang sama-sama "banyak" digabung, salinannya berkali lipat. Pesanan 104491 punya 2 barang dan 2 pembayaran. Gabungkan keduanya dan hasilnya 2 × 2 = 4 baris:</p>`,
        { tabel: "select oi.line_no, oi.qty * oi.unit_price - oi.discount, p.method, p.amount from app.order_items oi join app.payments p using (order_id) where oi.order_id = 104491 order by 1, 3",
          judul: "Barang × pembayaran, pesanan 104491", kolom: ["Baris barang", "Nilai barang", "Cara bayar", "Jumlah bayar"],
          catatan: "Setiap nilai barang muncul dua kali, setiap jumlah bayar juga dua kali." },
        `<p>Cara mengenalinya: bandingkan jumlah baris dengan jumlah barang dan pembayaran yang <i>berbeda</i>. Kalau jumlah baris lebih besar dari <code>count(distinct …)</code> suatu tabel, baris tabel itu tersalin.</p>`,
        { sql: "select count(*) as jumlah_baris,\n       count(distinct oi.line_no) as jumlah_barang,\n       count(distinct p.payment_id) as jumlah_pembayaran,\n       sum(oi.qty * oi.unit_price - oi.discount) as nilai_barang_berlipat,\n       sum(p.amount) as pembayaran_berlipat\nfrom app.order_items as oi\njoin app.payments as p on p.order_id = oi.order_id\nwhere oi.order_id = 104491;",
          note: "4 baris untuk 2 barang dan 2 pembayaran. Nilai barang terbaca 281.400 (aslinya 140.700) dan pembayaran 299.400 (aslinya 149.700)." },
        `<p>Kedua angka itu kebetulan benar kalau dibagi 2. Jangan mengandalkan itu: pesanan lain punya jumlah barang dan pembayaran yang berbeda, jadi pembaginya juga berbeda. Cara yang benar untuk pesanan mana pun adalah menjumlahkan setiap tabel "banyak" sendiri-sendiri:</p>`,
        { sql: "select sum(qty * unit_price - discount) as nilai_barang\nfrom app.order_items\nwhere order_id = 104491;", note: "Tidak ada join, jadi tidak ada salinan: 140.700." },
        { sql: "select sum(amount) as total_bayar\nfrom app.payments\nwhere order_id = 104491;", note: "149.700, yaitu nilai barang tadi ditambah ongkir 9.000." },
        `<p>Kecocokan "pembayaran = nilai barang + ongkir" ini berlaku di seluruh 11.488 pesanan yang punya pembayaran, jadi bisa dipakai sebagai pemeriksa. Kalau total yang kamu hitung tidak cocok dengan sumbernya, curigai baris berlipat.</p>
<p>Kalau laporannya minta kedua total dalam satu tabel, caranya ada di <a href="#sql-07">bab 9</a>: setiap tabel diringkas dulu menjadi satu baris per pesanan, baru digabung.</p>`,
        `<aside class="kerja"><p>Sebelum menyerahkan angka dari query ber-join, bandingkan dengan SUM dari tabel asalnya. Satu query tambahan, dan salahnya ketahuan di mejamu, bukan di rapat.</p></aside>`,
      ],
      cek: {
        q: "Join menghasilkan <code>count(*)</code> = 30 dan <code>count(distinct p.payment_id)</code> = 10. Apa artinya untuk <code>sum(p.amount)</code>?",
        opsi: [
          { t: "Aman, karena pembayarannya 10", kenapa: "SUM menjumlahkan 30 baris, bukan 10 pembayaran yang berbeda." },
          { t: "Setiap pembayaran tersalin, jadi totalnya membengkak", benar: true, kenapa: "Ada tiga kali lebih banyak baris daripada pembayaran. Kalau salinannya tidak rata, lipatannya tidak sama di setiap pembayaran." },
          { t: "Ada 20 pembayaran yang hilang", kenapa: "Baris yang lebih banyak berarti salinan, bukan kehilangan." },
        ],
      },
      latihan: ["sql-06-01", "sql-06-11"],
    },
    {
      title: "Satu produk di banyak pesanan, satu pesanan banyak produk",
      isi: [
        `<p>Gudang ingin daftar barang per pesanan beserta namanya. Satu pesanan bisa berisi beberapa produk, dan satu produk bisa ada di banyak pesanan. Hubungan seperti ini disebut <b>banyak-ke-banyak</b>. Database menyimpannya lewat tabel penghubung, di sini <code>app.order_items</code>: setiap barisnya satu pasangan pesanan dan produk.</p>`,
        { sql: "select o.order_id, pr.product_name\nfrom app.orders as o\njoin app.order_items as i on i.order_id = o.order_id\njoin app.products as pr on pr.product_id = i.product_id\nwhere o.order_id in (104487, 104488, 104490)\norder by o.order_id, pr.product_name;",
          note: "Pesanan 104490 punya tiga baris. Jumlah baris mengikuti tabel penghubung, bukan jumlah pesanan atau produk." },
        `<p>Pada hubungan banyak-ke-banyak, tidak ada kunci yang bisa ditaruh di salah satu dari dua tabel utama: kolom <code>product_id</code> di pesanan hanya muat satu produk. Karena itu pasangannya disimpan di tabel penghubung.</p>`,
        `<h3>Menggabung lewat kolom yang tidak unik</h3>
<p>Kalau kedua sisi punya nilai kembar, setiap baris kiri berpasangan dengan setiap baris kanan yang nilainya sama. Contoh: pasangkan delapan pesanan dengan delapan pesanan itu sendiri menurut channel.</p>`,
        { sql: "select count(*) as jumlah_baris\nfrom app.orders as a\njoin app.orders as b on b.channel = a.channel\nwhere a.order_id between 104487 and 104494\n  and b.order_id between 104487 and 104494;",
          note: "26 baris. Android 3 × 3 = 9, ios 1 × 1 = 1, web 4 × 4 = 16." },
        `<p>Di data besar, satu nilai yang sering muncul bisa membuat hasil jutaan baris. Sebelum join, periksa apakah kolom penghubungnya unik di salah satu sisi: <code>group by kolom having count(*) &gt; 1</code> harus kosong.</p>
<h3>NULL tidak pernah berpasangan</h3>`,
        { sql: "select a.order_id, b.order_id as pasangan, a.voucher_code\nfrom app.orders as a\njoin app.orders as b on b.voucher_code = a.voucher_code\nwhere a.order_id between 104487 and 104494\n  and b.order_id between 104487 and 104494\norder by a.order_id;",
          note: "Hanya 104490, satu-satunya yang memakai voucher. Tujuh pesanan lain punya NULL, dan <code>NULL = NULL</code> tidak benar, jadi mereka tidak berpasangan satu sama lain." },
      ],
      cek: {
        q: "Tabel kiri punya 3 baris bernilai 'web' dan tabel kanan punya 4 baris bernilai 'web'. Berapa baris hasil join menurut kolom itu?",
        opsi: [
          { t: "4, mengikuti tabel yang lebih besar", kenapa: "Setiap baris kiri berpasangan dengan seluruh baris kanan yang cocok." },
          { t: "7, jumlah kedua tabel", kenapa: "Join memasangkan baris, tidak menumpuknya." },
          { t: "12, setiap pasangan yang cocok", benar: true, kenapa: "3 baris kiri dikali 4 baris kanan." },
        ],
      },
      latihan: ["sql-06-17"],
    },
    {
      title: "Siapa agen yang membantu, dan siapa atasannya?",
      isi: [
        `<p>Layanan pelanggan ingin menelepon agen yang membantu dua pesanan di daftarmu: 104491 dan 104494. Kolom <code>handled_by</code> menyimpan nomor karyawan di <code>app.staff</code>. Ini foreign key yang boleh NULL, karena kebanyakan pesanan tidak dibantu siapa pun. Atasan agen itu juga karyawan: kolom <code>manager_id</code> di <code>app.staff</code> merujuk ke <code>staff_id</code> di tabel yang sama.</p>
<p>Jadi <code>app.staff</code> harus dipakai dua kali, sekali sebagai agen dan sekali sebagai atasan. Join sebuah tabel dengan dirinya sendiri (<i>self</i>) disebut <b>self join</b>. Aliasnya wajib, supaya database tahu peran mana yang kamu maksud.</p>`,
        { sql: "select o.order_id, k.full_name as agen, a.full_name as atasan\nfrom app.orders as o\njoin app.staff as k on k.staff_id = o.handled_by\njoin app.staff as a on a.staff_id = k.manager_id\nwhere o.order_id between 104487 and 104494\norder by o.order_id;",
          note: "Dua baris. Enam pesanan lain punya <code>handled_by</code> NULL, sehingga JOIN biasa membuangnya. Atasan Vina Firmansyah (agen 104491) adalah Rizky Wibowo, dan atasan Rina Kusuma (104494) adalah Intan Sembiring." },
        `<p>Kalau yang diminta daftar semua karyawan beserta atasannya, pakai LEFT JOIN. Direktur tidak punya atasan (<code>manager_id</code> NULL), sehingga JOIN biasa akan menghilangkannya: 24 baris, bukan 25.</p>`,
        { sql: "select k.staff_id, k.full_name, k.role, a.full_name as nama_atasan\nfrom app.staff as k\nleft join app.staff as a on a.staff_id = k.manager_id\nwhere k.staff_id <= 5\norder by k.staff_id;",
          note: "Hadi Halim (Direktur) tampil dengan atasan NULL." },
      ],
      cek: {
        q: "Query self join memakai <code>app.staff as k</code> dan <code>app.staff as a</code> dengan <code>a.staff_id = k.manager_id</code>. Kolom mana yang berisi nama atasan?",
        opsi: [
          { t: "<code>k.full_name</code>", kenapa: "Baris k adalah karyawan yang manager_id-nya kita pakai untuk mencari, jadi namanya adalah nama bawahan." },
          { t: "<code>a.full_name</code>", benar: true, kenapa: "Baris a dipilih karena staff_id-nya sama dengan manager_id karyawan, jadi a adalah atasannya." },
          { t: "<code>a.manager_id</code>", kenapa: "Itu nomor atasan dari si atasan, bukan sebuah nama." },
        ],
      },
      latihan: ["sql-06-06"],
    },
    {
      title: "Produk ini masuk golongan harga yang mana?",
      isi: [
        `<p>Tim pemasaran memberi aturan: harga di bawah 100.000 itu "hemat", 100.000 sampai 299.999 "menengah", sisanya "premium". Aturannya sering berubah, jadi mereka menyimpannya di tabel kecil, bukan di dalam query. Tabelnya tidak punya kunci yang sama dengan produk. Yang cocok adalah harga yang <b>berada di dalam rentang</b>, dan ON boleh berisi syarat seperti itu.</p>`,
        { sql: "select p.product_id, p.list_price, g.nama\nfrom app.products as p\njoin golongan as g on p.list_price between g.dari and g.sampai\nwhere p.product_id in (1, 38, 55, 71)\norder by p.product_id;",
          setup: "create temp table golongan (nama text, dari numeric, sampai numeric);\ninsert into golongan values ('hemat', 0, 99999), ('menengah', 100000, 299999), ('premium', 300000, 999999999);",
          note: "Setiap produk mendapat satu golongan, karena rentangnya tidak bertumpuk dan tidak berlubang." },
        `<p>ON tidak harus memakai tanda sama dengan. Syaratnya apa pun yang bernilai benar atau salah: <code>between</code>, <code>&gt;=</code>, atau gabungan dengan AND. Pola ini juga dipakai untuk rentang tanggal, misalnya pesanan yang jatuh di dalam masa promo.</p>
<p>Sekarang lihat apa jadinya kalau batasnya bertumpuk. BETWEEN memasukkan kedua ujungnya:</p>`,
        { sql: "select p.product_id, p.list_price, g.nama\nfrom app.products as p\njoin golongan as g on p.list_price between g.dari and g.sampai\nwhere p.product_id = 38\norder by g.nama;",
          setup: "create temp table golongan (nama text, dari numeric, sampai numeric);\ninsert into golongan values ('hemat', 0, 100000), ('menengah', 50000, 299999);",
          note: "Satu produk muncul dua kali. Jumlah barang dan rupiah yang dihitung dari hasil ini ikut berlipat." },
        `<aside class="jebak"><p>Rentang yang berlubang membuat baris hilang tanpa error, karena INNER JOIN membuang yang tidak berpasangan. Periksa jumlah baris sebelum dan sesudah join, atau pakai LEFT JOIN dan cari nama golongan yang NULL.</p></aside>`,
      ],
      cek: {
        q: "Golongan 'A' berisi 0 sampai 50.000 dan 'B' 50.000 sampai 100.000, memakai BETWEEN. Berapa baris untuk produk seharga tepat 50.000?",
        opsi: [
          { t: "Satu, masuk golongan pertama", kenapa: "Database tidak memilih yang pertama. Setiap pasangan yang cocok menjadi baris." },
          { t: "Dua, satu untuk A dan satu untuk B", benar: true, kenapa: "BETWEEN menyertakan kedua ujung, jadi 50.000 cocok dengan keduanya." },
          { t: "Nol, karena berada di batas", kenapa: "Ujung rentang termasuk di dalamnya." },
        ],
      },
      latihan: ["sql-06-16"],
    },
    {
      title: "Daftar mana yang punya lebih banyak?",
      isi: [
        `<p>Atasan minta perbandingan dua daftar, karyawan dan pesanan: berapa pesanan tanpa agen, dan berapa karyawan yang tidak pernah menangani pesanan? Kali ini baris tanpa pasangan dari <i>kedua</i> sisi penting.</p>
<p><code>RIGHT JOIN</code> kebalikan LEFT JOIN: yang disimpan semua baris tabel kanan (<i>right</i>). <code>a right join b</code> sama dengan <code>b left join a</code>, jadi kamu cukup menulis LEFT JOIN dan menaruh tabel yang harus lengkap di kiri. <code>FULL JOIN</code> (gabungan penuh, boleh ditulis <code>full outer join</code>) menyimpan semua baris dari kedua tabel.</p>`,
        { sql: "select case\n         when s.staff_id is null then 'pesanan tanpa agen'\n         when o.order_id is null then 'karyawan tanpa pesanan'\n         else 'cocok'\n       end as kelompok,\n       count(*) as jumlah_baris\nfrom app.staff as s\nfull join app.orders as o on o.handled_by = s.staff_id\ngroup by 1;",
          note: "10.589 pesanan tanpa agen, 10 karyawan tanpa pesanan (nomor 1 sampai 10: direktur, manajer, supervisor), dan 1.418 pasangan cocok." },
        `<p>Label gudang tadi juga bisa ditulis terbalik. Hasilnya sama, hanya urutan tabelnya dibalik:</p>`,
        { sql: "select o.order_id, s.courier\nfrom app.shipments as s\nright join app.orders as o on o.order_id = s.order_id\nwhere o.order_id between 104487 and 104494\norder by o.order_id;",
          note: "Delapan baris, sama seperti LEFT JOIN dari pesanan ke kiriman." },
        `<h3>Semua kombinasi</h3>
<p><code>CROSS JOIN</code> (gabungan silang) memasangkan setiap baris kiri dengan setiap baris kanan, tanpa syarat. Jumlah barisnya hasil kali: 24 kota dikali 25 karyawan menjadi 600. Kegunaannya membuat kerangka semua kombinasi, misalnya tarif untuk setiap pasangan kota asal dan tujuan. Seluruhnya:</p>`,
        { sql: "select count(*) as jumlah_baris\nfrom app.cities\ncross join app.staff;", note: "24 × 25 = 600." },
        `<p>Untuk kota di Sulawesi saja:</p>`,
        { sql: "select asal.city_name as kota_asal, tujuan.city_name as kota_tujuan\nfrom app.cities as asal\ncross join app.cities as tujuan\nwhere asal.island = 'Sulawesi' and tujuan.island = 'Sulawesi'\norder by 1, 2;",
          note: "Makassar dan Manado, 2 × 2 = 4 pasangan, termasuk kota dengan dirinya sendiri." },
        `<p>Menulis dua tabel dipisah koma (<code>from app.cities, app.staff</code>) juga menghasilkan semua kombinasi. Kalau syarat penggabungnya lupa ditulis di WHERE, hasilnya bisa jutaan baris tanpa error. Sebaliknya, JOIN tanpa ON ditolak dengan <i>syntax error</i> (kesalahan tata bahasa SQL).</p>`,
      ],
      cek: {
        q: "Gudang punya daftar paket di sistem A dan di sistem B, dan ingin melihat paket yang hanya ada di salah satunya. Join mana yang paling cocok?",
        opsi: [
          { t: "FULL JOIN, lalu ambil yang salah satu sisinya NULL", benar: true, kenapa: "Baris tanpa pasangan dari kedua sistem tetap muncul." },
          { t: "LEFT JOIN dari A ke B", kenapa: "Ini menemukan paket yang hanya ada di A. Paket yang hanya ada di B tidak pernah terlihat." },
          { t: "INNER JOIN, lalu hitung yang cocok", kenapa: "INNER JOIN membuang justru paket yang sedang dicari, yaitu yang tidak punya pasangan." },
        ],
      },
      latihan: ["sql-06-12"],
    },
  ],
  perintah: [
    { kelompok: "Bentuk dasar", bentuk: "from tabel_a as a\njoin tabel_b as b on b.kunci = a.kunci", arti: "Hanya baris yang punya pasangan." },
    { bentuk: "inner join tabel_b on syarat", arti: "Sama dengan join." },
    { bentuk: "join tabel_b using (kolom1, kolom2)", arti: "Untuk kolom bernama sama di kedua tabel. Kolom itu muncul sekali." },
    { bentuk: "natural join tabel_b", arti: "Memakai semua kolom bernama sama. Hindari di kode yang disimpan." },
    { kelompok: "Menyimpan baris tanpa pasangan", bentuk: "left join tabel_b on syarat\nleft outer join tabel_b on syarat", arti: "Semua baris kiri; kolom kanan NULL kalau tidak ada pasangan." },
    { bentuk: "right join tabel_b on syarat", arti: "Semua baris kanan." },
    { bentuk: "full join tabel_b on syarat", arti: "Semua baris dari kedua sisi." },
    { bentuk: "cross join tabel_b", arti: "Semua kombinasi, jumlahnya hasil kali." },
    { kelompok: "Pola yang sering dipakai", bentuk: "left join b on b.k = a.k and b.kolom = nilai", arti: "Syarat tabel kanan di ON, supaya baris kiri tidak hilang." },
    { bentuk: "left join b on b.k = a.k\nwhere b.kunci is null", arti: "Anti-join: yang tidak punya pasangan." },
    { bentuk: "select distinct a.kolom\nfrom a\njoin b on b.k = a.k", arti: "Semi-join: yang punya pasangan, masing-masing sekali." },
    { bentuk: "join tabel as atasan on atasan.id = k.atasan_id", arti: "Self join, wajib dua alias." },
    { bentuk: "join rentang as r on a.nilai between r.dari and r.sampai", arti: "Syarat rentang. Rentang bertumpuk menggandakan baris." },
    { bentuk: "count(*) vs count(distinct kunci)", arti: "Memeriksa apakah baris tersalin." },
  ],
  tsql: [
    { pg: "join … on … / inner join … on …", tsql: "join … on … / inner join … on …", note: "Sama. INNER boleh dihilangkan di kedua dialek." },
    { pg: "left join, right join, full join", tsql: "left join, right join, full join", note: "Sama. Kata OUTER boleh ditulis atau tidak." },
    { pg: "cross join", tsql: "cross join", note: "Sama. FROM dua tabel dipisah koma juga menghasilkan semua kombinasi di SQL Server." },
    { pg: "join app.payments using (order_id)", tsql: "join app.payments as p on p.order_id = o.order_id", note: "USING tidak ada di dokumentasi FROM milik SQL Server. Di sana syarat join selalu ditulis dengan ON, kecuali CROSS JOIN yang memang tanpa syarat." },
    { pg: "from app.orders as o", tsql: "from app.orders as o", note: "Sama. AS boleh dihilangkan, dan setelah alias dipasang, nama asli tabel tidak boleh dipakai lagi di query itu." },
    { pg: "syarat di ON atau WHERE pada outer join", tsql: "sama", note: "Di kedua dialek, syarat di ON diterapkan sebelum join, syarat di WHERE setelah join." },
    { pg: "primary key, foreign key", tsql: "primary key, foreign key", note: "Konsepnya sama: satu tabel paling banyak satu primary key, kolomnya tidak boleh NULL, dan foreign key menolak nilai yang tidak ada di tabel rujukan." },
    { pg: "natural join", tsql: "tidak ada", note: "Halaman FROM di dokumentasi SQL Server tidak memuat NATURAL JOIN. Tulis syaratnya dengan ON." },
  ],
  summary: [
    "Primary key adalah tanda pengenal unik setiap baris. Foreign key adalah kolom yang merujuk ke primary key tabel lain. Join yang umum memasangkan keduanya.",
    "<code>JOIN</code> (sama dengan <code>INNER JOIN</code>) hanya menyimpan baris yang punya pasangan. <code>LEFT JOIN</code> menyimpan semua baris tabel kiri; kolom kanan yang tidak punya pasangan diisi NULL.",
    "Beri alias pada setiap tabel dan tulis alias di depan setiap kolom. <code>USING (kolom)</code> boleh dipakai kalau nama kolom penghubungnya sama.",
    "Pada outer join, syarat untuk tabel kanan ditaruh di ON. Kalau ditaruh di WHERE, baris tanpa pasangan ikut terbuang dan hasilnya seperti INNER JOIN. Pengecualiannya <code>IS NULL</code> pada anti-join, yang memang harus di WHERE.",
    "Anti-join: LEFT JOIN lalu <code>WHERE kanan.primary_key IS NULL</code>. Self join: satu tabel dengan dua alias.",
    "<code>FULL JOIN</code> menyimpan baris tanpa pasangan dari kedua sisi. <code>CROSS JOIN</code> membuat semua kombinasi; jumlah barisnya hasil kali.",
    "Menggabung dua tabel \"banyak\" sekaligus membuat baris berlipat, dan SUM ikut berlipat. Periksa dengan COUNT(*) lawan COUNT(DISTINCT primary key), dan jumlahkan setiap tabel sendiri-sendiri.",
    "Semi-join menyaring yang punya pasangan tanpa menggandakan baris. ON boleh berisi syarat rentang.",
    "<code>NATURAL JOIN</code> memakai semua kolom bernama sama, sehingga hasilnya bisa kosong atau berkurang tanpa error.",
  ],
  drills,
};
