// Bab 7 SQL: subquery, EXISTS, ANY/ALL, tabel turunan, dan operasi himpunan.
import { drills } from "./soal/sql-07.js";

export default {
  id: "sql-07",
  part: "sql",
  title: "Subquery, EXISTS, dan operasi himpunan",
  topik: "subquery, IN, EXISTS, ANY, ALL, tabel turunan, UNION, INTERSECT, dan EXCEPT",
  lead: "Tim pemasaran sedang menyusun program pelanggan kembali, dan setiap syarat penerimanya butuh jawaban dari query lain dulu. Di bab ini kamu belajar menaruh query di dalam query, menghindari satu jebakan yang membuat hasilnya kosong, dan menggabung dua daftar.",
  minutes: 125,
  goals: [
    "Menulis subquery skalar di WHERE dan SELECT, dan subquery untuk <code>IN</code>.",
    "Membandingkan pasangan kolom dengan <code>(kolom1, kolom2) in (subquery)</code>.",
    "Menulis subquery berkorelasi, serta memakai <code>EXISTS</code> dan <code>NOT EXISTS</code> untuk mencari baris yang punya atau tidak punya pasangan.",
    "Menjelaskan kenapa <code>NOT IN</code> memberi hasil kosong kalau subquery berisi NULL, dan cara menghindarinya.",
    "Membandingkan nilai dengan banyak hasil subquery memakai <code>ANY</code> dan <code>ALL</code>.",
    "Memakai tabel turunan (subquery di FROM) untuk meringkas hasil ringkasan, dan untuk menjumlah dua tabel \"banyak\" tanpa angka berlipat.",
    "Menggabung dan membandingkan hasil dua query dengan <code>UNION</code>, <code>UNION ALL</code>, <code>INTERSECT</code>, dan <code>EXCEPT</code>.",
    "Memakai <code>INTERSECT ALL</code> dan <code>EXCEPT ALL</code> saat banyaknya salinan baris penting, dan membandingkan dua tabel dua arah.",
  ],
  terms: [
    { term: "subquery", def: "Query SELECT yang ditulis di dalam query lain, di dalam tanda kurung. Query yang membungkusnya disebut query luar. Disebut juga query dalam." },
    { term: "subquery skalar", def: "Subquery yang menghasilkan tepat satu baris dan satu kolom, yaitu satu nilai. Boleh dipakai di mana pun sebuah nilai boleh ditulis." },
    { term: "subquery berkorelasi", def: "Subquery yang memakai kolom dari query luar, sehingga hasilnya bergantung pada baris luar yang sedang diperiksa. Secara konsep dihitung ulang untuk setiap baris query luar." },
    { term: "tabel turunan", def: "Subquery yang ditulis di FROM dan dipakai seperti tabel biasa. Tabelnya hanya ada selama query berjalan. Dalam bahasa Inggris disebut <i>derived table</i>." },
    { term: "mencocokkan pasangan kolom", def: "Membandingkan dua kolom sekaligus sebagai satu nilai, ditulis <code>(a, b) in (select x, y …)</code>. Nilai a harus cocok dengan x dan b dengan y di baris yang sama." },
    { term: "operasi himpunan", def: "Perintah yang menggabung atau membandingkan baris hasil dua query: <code>UNION</code>, <code>UNION ALL</code>, <code>INTERSECT</code>, dan <code>EXCEPT</code>. Kedua query harus punya jumlah kolom yang sama dan tipe data yang cocok." },
  ],
  introduces: ["SUBQUERY", "EXISTS", "NOT EXISTS", "ANY", "ALL", "UNION", "UNION ALL", "INTERSECT", "EXCEPT"],
  sections: [
    {
      title: "Siapa yang belanjanya di atas rata-rata?",
      isi: [
        `<p>Tim pemasaran menyusun program <b>pelanggan kembali</b>: hadiah kecil supaya pembeli mau belanja lagi. Calon pertamanya pemilik delapan pesanan Sabtu, 21 September 2024. Pertanyaan mereka: pembayaran mana di antara delapan itu yang lebih besar dari rata-rata semua pembayaran yang berhasil?</p>
<p>Kamu bisa menjalankan satu query untuk rata-ratanya, mencatat angkanya, lalu menyalinnya ke query kedua:</p>`,
        { sql: "select round(avg(amount), 2) as rata_rata\nfrom app.payments\nwhere status = 'success';", note: "485.099,84. Angka ini berubah setiap ada pembayaran baru, jadi salinanmu cepat basi." },
        `<p>Lebih baik query pertama itu ditaruh langsung di dalam query kedua, di antara tanda kurung. Query di dalam query seperti ini disebut <b>subquery</b>, dan yang membungkusnya disebut <i>query luar</i>.</p>`,
        { sql: "select order_id, amount\nfrom app.payments\nwhere order_id between 104487 and 104494\n  and amount > (select avg(amount)\n                from app.payments\n                where status = 'success')\norder by order_id;",
          note: "Baca dari dalam kurung: hitung rata-ratanya (485.099,84), lalu simpan pembayaran yang lebih besar dari angka itu. Hasilnya dua: 104490 (1.234.500) dan 104493 (745.100)." },
        `<p>Subquery ini menghasilkan tepat satu baris dan satu kolom, jadi satu nilai. Namanya <b>subquery skalar</b> (<i>skalar</i> berarti nilai tunggal). Ia boleh ditulis di mana pun sebuah nilai boleh ditulis, juga di SELECT dan di dalam rumus:</p>`,
        { sql: "select order_id, amount,\n       round(amount - (select avg(amount) from app.payments\n                       where status = 'success'), 2) as selisih\nfrom app.payments\nwhere order_id between 104487 and 104494\norder by order_id, payment_id;", note: "Selisih negatif berarti di bawah rata-rata. Sembilan baris, dan rata-rata yang sama dipakai di setiap baris." },
        `<p>Kalau subquery skalar ternyata menghasilkan lebih dari satu baris, PostgreSQL menolak:</p>`,
        { sql: "select order_id, amount\nfrom app.payments\nwhere amount > (select amount from app.payments\n                where order_id = 104491);", galat: "21000" },
        `<p>Pesanan 104491 punya dua pembayaran, jadi database tidak tahu harus membandingkan dengan yang mana. Sebaliknya, subquery skalar yang tidak menghasilkan baris sama sekali tidak memunculkan error. Nilainya dianggap NULL.</p>`,
        `<p>Pola yang sama dipakai untuk daftar produk: produk yang harganya di atas rata-rata semua produk. Rata-rata dari 150 produk adalah 146.373,33, dan 50 produk berada di atasnya.</p>`,
        { sql: "select product_id, product_name, list_price,\n       (select round(avg(list_price), 2) from app.products) as rata_rata\nfrom app.products\nwhere list_price > (select avg(list_price) from app.products)\norder by list_price desc;", note: "50 baris. Subquery yang sama boleh ditulis dua kali, sekali untuk ditampilkan dan sekali untuk menyaring." },
      ],
      cek: {
        q: "Kamu menulis <code>amount &gt; (select amount from app.payments where order_id = 999999)</code>, padahal pesanan itu tidak ada. Apa hasilnya?",
        opsi: [
          { t: "Query ditolak karena pesanannya tidak ditemukan", kenapa: "Subquery tanpa baris bukan error. Yang ditolak adalah subquery skalar dengan lebih dari satu baris." },
          { t: "Tidak ada baris yang lolos, tanpa pesan apa pun", benar: true, kenapa: "Nilai subquery-nya NULL. Perbandingan dengan NULL hasilnya tidak diketahui, sehingga WHERE membuang semua baris." },
          { t: "Semua baris lolos, karena tidak ada batasnya", kenapa: "NULL bukan nol. Membandingkan dengan NULL tidak pernah menghasilkan benar." },
        ],
      },
      latihan: ["sql-07-03"],
    },
    {
      title: "Siapa yang sudah belanja lagi?",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Marketing team, chat</b><p>Of the eight customers from that Saturday, who ordered again in October 2025? List each person once.</p></blockquote>
<p><i>Ordered again in October</i> berarti punya pesanan bertanggal Oktober 2025. <i>Once</i> berarti satu baris per orang, walaupun ia memesan berkali-kali.</p>
<p>Di <a href="#sql-02">bab 2</a> kamu memakai <code>IN</code> dengan daftar yang diketik sendiri. Daftar itu juga bisa datang dari subquery. Boleh banyak baris, asal satu kolom. Di bawah ini nomor delapan pelanggan diketik, sedangkan daftar pemesan Oktober diambil dari query:</p>`,
        { sql: "select c.customer_id, c.full_name\nfrom app.customers as c\nwhere c.customer_id in (1305, 1422, 1039, 784, 1375, 129, 778, 974)\n  and c.customer_id in (\n    select o.customer_id\n    from app.orders as o\n    where o.order_ts >= '2025-10-01' and o.order_ts < '2025-11-01'\n  );", note: "Hanya Eko Harahap." },
        `<p>Kenapa bukan JOIN? Coba bandingkan:</p>`,
        { judul: "Orang yang sama, dua cara", banding: [
          { nama: "Dengan JOIN", sql: "select c.customer_id, c.full_name\nfrom app.customers as c\njoin app.orders as o on o.customer_id = c.customer_id\nwhere c.customer_id in (1305, 1422, 1039, 784, 1375, 129, 778, 974)\n  and o.order_ts >= '2025-10-01' and o.order_ts < '2025-11-01';", t: "<p>Eko muncul dua kali, karena ia memesan dua kali di bulan itu. JOIN menghasilkan satu baris untuk setiap pasangan yang cocok.</p>" },
          { nama: "Dengan IN", sql: "select c.customer_id, c.full_name\nfrom app.customers as c\nwhere c.customer_id in (1305, 1422, 1039, 784, 1375, 129, 778, 974)\n  and c.customer_id in (select o.customer_id from app.orders as o\n                        where o.order_ts >= '2025-10-01'\n                          and o.order_ts < '2025-11-01');", t: "<p>IN hanya bertanya \"ada di daftar atau tidak\". Baris pelanggan tidak pernah disalin.</p>" },
        ] },
        `<p>Untuk seluruh pelanggan, selisihnya besar: JOIN menghasilkan 590 baris, padahal orangnya hanya 454. Pakai JOIN kalau kamu butuh kolom dari kedua tabel. Kalau hanya butuh "siapa yang punya pasangan", IN cukup.</p>
<aside class="jebak"><p><b>Tulis alias di depan setiap kolom subquery.</b> <code>where product_id in (select product_id from app.categories)</code> tidak error, padahal <code>app.categories</code> tidak punya kolom <code>product_id</code>. Kalau sebuah kolom tidak ada di tabel subquery, database mencarinya di tabel query luar. Syaratnya jadi selalu benar (tabel itu berisi 22 baris), dan semua 150 produk lolos. Dengan <code>select c.product_id from app.categories as c</code>, kesalahannya langsung ditolak: <code>column c.product_id does not exist</code>.</p></aside>`,
      ],
      cek: {
        q: "Manajer minta daftar produk yang pernah dibeli, satu baris per produk, hanya nama produknya. Tabel <code>app.order_items</code> memuat banyak baris per produk. Cara mana yang langsung memberi hasil itu?",
        opsi: [
          { t: "<code>app.products</code> di-JOIN ke <code>app.order_items</code>", kenapa: "Setiap produk muncul sebanyak baris penjualannya, jadi namanya berulang." },
          { t: "<code>product_id in (select oi.product_id from app.order_items as oi)</code> pada <code>app.products</code>", benar: true, kenapa: "Query luar membaca produk, dan IN hanya memeriksa keberadaannya. Tiap produk muncul sekali." },
          { t: "<code>product_name in (select oi.product_id from app.order_items as oi)</code>", kenapa: "Ini membandingkan nama dengan nomor produk. Kolom di kiri IN dan isi daftar harus hal yang sama." },
        ],
      },
      latihan: ["sql-07-04"],
    },
    {
      title: "Kapan mereka terakhir datang?",
      isi: [
        `<p>Tujuh orang tidak muncul di daftar Oktober. Sebelum dikirimi hadiah, pemasaran ingin tahu tiap orang dari delapan itu sudah berapa kali memesan dan kapan terakhir kali.</p>
<p>Kali ini subquery-nya tidak bisa dijalankan sendirian, karena jawabannya berbeda untuk setiap pelanggan. Ia harus "melihat" baris pelanggan yang sedang diperiksa di luar:</p>`,
        { sql: "select c.full_name,\n       (select count(*) from app.orders as o\n        where o.customer_id = c.customer_id) as jumlah_pesanan,\n       (select max(o.order_ts) from app.orders as o\n        where o.customer_id = c.customer_id) as terakhir\nfrom app.customers as c\nwhere c.customer_id in (1305, 1422, 1039, 784, 1375, 129, 778, 974)\norder by terakhir;", note: "Wulan Kusuma paling lama tidak datang: terakhir Januari 2025. Eko paling baru: Oktober 2025." },
        `<p>Perhatikan <code>c.customer_id</code> di dalam kurung. <code>c</code> adalah alias milik query luar. Saat memeriksa baris Eko, subquery menghitung pesanan Eko. Saat pindah ke baris Putri, ia menghitung pesanan Putri. Subquery yang memakai kolom query luar disebut <b>subquery berkorelasi</b> (<i>korelasi</i> berarti hubungan).</p>
<p>Pelanggan yang belum pernah memesan akan mendapat 0 di kolom hitungan dan NULL di kolom <code>terakhir</code>, karena COUNT atas nol baris menghasilkan 0 sedangkan MAX menghasilkan NULL.</p>
<h3>Di dalam WHERE</h3>
<p>Subquery berkorelasi juga bisa menyaring. Misalnya, barang hadiah harus lebih mahal dari rata-rata <i>kategorinya sendiri</i>. Tabel produk dipakai dua kali, jadi alias wajib: <code>p</code> di luar, <code>p2</code> di dalam.</p>`,
        { sql: "select p.product_id, p.product_name, p.category_id, p.list_price\nfrom app.products as p\nwhere p.list_price > (\n  select avg(p2.list_price)\n  from app.products as p2\n  where p2.category_id = p.category_id\n)\norder by p.category_id, p.list_price desc;", note: "67 produk. Rata-rata pembandingnya berganti mengikuti kategori baris yang sedang diperiksa." },
      ],
      cek: {
        q: "Di query produk di atas, rekanmu menghapus baris <code>where p2.category_id = p.category_id</code>. Apa yang berubah?",
        opsi: [
          { t: "Setiap produk dibandingkan dengan rata-rata semua produk", benar: true, kenapa: "Tanpa hubungan ke <code>p</code>, subquery menghasilkan satu angka yang sama untuk semua baris. Ia berhenti menjadi berkorelasi, dan hasilnya 50 produk, bukan 67." },
          { t: "Query gagal karena subquery mengembalikan banyak baris", kenapa: "AVG tanpa GROUP BY selalu menghasilkan satu baris, berapa pun baris yang dibaca." },
          { t: "Tidak ada yang berubah, karena tabelnya sama", kenapa: "Tabelnya sama, tetapi baris yang dirata-ratakan berbeda: semua produk, bukan yang sekategori." },
        ],
      },
      latihan: ["sql-07-05"],
    },
    {
      title: "Pesanan terakhirnya yang nomor berapa?",
      isi: [
        `<p>Pemasaran membalas: tanggal terakhir saja belum cukup, mereka mau nomor pesanan dan statusnya, supaya bisa menyebut pesanan itu di pesan hadiah.</p>
<p><code>max(order_ts)</code> memberi tanggalnya, tetapi nomor dan status ada di baris yang sama dengan tanggal itu. Jadi yang dicari adalah <i>baris</i> yang pasangan pelanggan dan waktunya sama dengan pasangan hasil ringkasan. Caranya disebut <b>mencocokkan pasangan kolom</b>. IN bisa membandingkan dua kolom sekaligus: tulis keduanya dalam kurung di kiri, dan subquery menghasilkan dua kolom dengan urutan yang sama.</p>`,
        { sql: "select c.full_name, o.order_id, o.order_ts, o.status\nfrom app.orders as o\njoin app.customers as c on c.customer_id = o.customer_id\nwhere o.customer_id in (1305, 1422, 1039, 784, 1375, 129, 778, 974)\n  and (o.customer_id, o.order_ts) in (\n    select customer_id, max(order_ts)\n    from app.orders\n    group by customer_id\n  )\norder by o.order_ts;", note: "Delapan baris, satu untuk setiap orang. Wulan Kusuma paling lama: pesanan 106912, 30 Januari 2025." },
        `<p>Bacanya: simpan pesanan yang (pelanggannya, waktunya) ada di daftar (pelanggan, waktu terbaru). Kalau dua kolomnya dipisah menjadi dua IN, yaitu <code>customer_id in (…) and order_ts in (…)</code>, hasilnya bisa salah: waktu terakhir milik orang lain yang kebetulan sama dengan waktu pesanan lama orang ini akan ikut lolos, karena pasangannya tidak diperiksa.</p>
<aside class="jebak"><p>Kalau satu pelanggan punya dua pesanan pada waktu yang persis sama, keduanya ikut keluar. Di data ini tidak terjadi: 1.410 baris untuk 1.410 pelanggan yang pernah memesan. Di data lain, periksa dulu.</p></aside>
<p>SQL Server tidak punya bentuk ini. Di sana, di kiri IN hanya boleh satu nilai, jadi orang memakai EXISTS (bagian berikutnya) dengan dua syarat.</p>`,
      ],
      cek: {
        q: "Mengapa <code>(customer_id, order_ts) in (select customer_id, max(order_ts) …)</code> lebih aman daripada dua IN terpisah untuk tiap kolom?",
        opsi: [
          { t: "Karena dua nilai itu diperiksa sebagai satu pasangan dari baris yang sama", benar: true, kenapa: "Waktu terbaru hanya berlaku untuk pelanggan pemiliknya. Dua IN terpisah bisa mencocokkan waktu milik orang lain." },
          { t: "Karena dua IN terpisah membuat PostgreSQL menolak query", kenapa: "Query-nya jalan tanpa error. Bahayanya justru di situ: hasilnya bisa salah diam-diam." },
          { t: "Karena IN dengan satu kolom tidak boleh memakai subquery", kenapa: "Boleh, dan sudah kamu pakai dengan daftar pemesan Oktober." },
        ],
      },
      latihan: ["sql-07-15"],
    },
    {
      title: "Yang belum kembali: cukup ada atau tidak",
      isi: [
        `<p>Penerima hadiah ternyata hanya mereka yang <i>belum</i> belanja di Oktober. Jumlah pesanannya tidak penting. Yang ditanyakan cuma: adakah satu saja?</p>
<p><code>EXISTS (subquery)</code> bernilai benar kalau subquery menghasilkan minimal satu baris (<i>exists</i> berarti ada). <code>NOT EXISTS</code> kebalikannya. Isi kolom yang dipilih tidak diperiksa, jadi kebiasaannya menulis <code>select 1</code>.</p>`,
        { sql: "select c.full_name\nfrom app.customers as c\nwhere c.customer_id in (1305, 1422, 1039, 784, 1375, 129, 778, 974)\n  and not exists (\n    select 1\n    from app.orders as o\n    where o.customer_id = c.customer_id\n      and o.order_ts >= '2025-10-01' and o.order_ts < '2025-11-01'\n  )\norder by c.full_name;", note: "Tujuh nama: semuanya kecuali Eko." },
        `<p>Bacanya seperti kalimat: ambil pelanggan yang <b>tidak ada</b> pesanannya di bulan Oktober. Syarat <code>o.customer_id = c.customer_id</code> yang menghubungkan, jadi ini juga subquery berkorelasi. Tanpa baris itu, pertanyaannya berubah menjadi "adakah pesanan Oktober, milik siapa pun?".</p>
<p>Ini cara kedua menulis pencarian "yang tidak punya pasangan", yang di <a href="#sql-06">bab 6</a> kamu tulis dengan LEFT JOIN. Contohnya, kategori yang tidak punya satu produk pun:</p>`,
        { sql: "select k.category_id, k.category_name\nfrom app.categories as k\nwhere not exists (\n  select 1\n  from app.products as p\n  where p.category_id = k.category_id\n)\norder by k.category_id;", note: "Sembilan kategori, semuanya kategori induk. Produk dicatat di kategori yang lebih rinci. Earphone, misalnya, ada di bawah Audio." },
        `<p>EXISTS tanpa NOT bekerja sama. Pelanggan yang pernah memesan lewat aplikasi iOS di Oktober 2025 ada 122 orang, dan seperti IN, masing-masing muncul sekali.</p>`,
        `<p>Pola yang sama menjawab pertanyaan gudang: produk mana yang tidak terjual sama sekali di Oktober 2025? Tanggal pesanan ada di <code>app.orders</code>, jadi subquery menggabung dua tabel.</p>`,
        { sql: "select p.product_id, p.product_name, p.is_active\nfrom app.products as p\nwhere not exists (\n  select 1\n  from app.order_items as oi\n  join app.orders as o on o.order_id = oi.order_id\n  where oi.product_id = p.product_id\n    and o.order_ts >= '2025-10-01' and o.order_ts < '2025-11-01'\n)\norder by p.product_id;", note: "13 produk. Sembilan di antaranya sudah tidak dijual (is_active false), empat masih dijual. Semua 150 produk pernah terjual di waktu lain." },
      ],
      cek: {
        q: "Kamu ingin pelanggan yang pernah punya pesanan batal. Subquery-mu <code>exists (select 1 from app.orders as o where o.status = 'cancelled')</code>. Siapa yang keluar?",
        opsi: [
          { t: "Pelanggan yang pernah membatalkan pesanan", kenapa: "Untuk itu subquery harus merujuk ke pelanggan di luar, lewat <code>o.customer_id = c.customer_id</code>." },
          { t: "Semua pelanggan", benar: true, kenapa: "Selama ada satu pesanan batal di seluruh tabel, EXISTS benar untuk setiap baris pelanggan." },
          { t: "Tidak ada, karena <code>select 1</code> tidak mengambil nama", kenapa: "EXISTS tidak membaca nilai kolomnya. Yang dilihat hanya ada atau tidaknya baris." },
        ],
      },
      latihan: ["sql-07-06"],
    },
    {
      title: "Daftar voucher yang kosong melompong",
      isi: [
        `<p>Pemasaran ingin menawarkan voucher yang <i>tidak</i> dipakai di delapan pesanan tadi. TokoKita punya tiga kode: GRATISONGKIR, HEMAT10, dan RAMADAN25. Yang terpakai Sabtu itu hanya GRATISONGKIR (pesanan 104490), jadi jawabannya jelas dua kode. Kamu menulisnya dengan NOT IN:</p>`,
        { sql: "select distinct voucher_code\nfrom app.orders\nwhere voucher_code is not null\n  and voucher_code not in (\n    select voucher_code\n    from app.orders\n    where order_id between 104487 and 104494\n  );", tebak: "Dua baris: HEMAT10 dan RAMADAN25. Benar?", note: "Nol baris. Tidak ada error, tidak ada peringatan.", expectEmpty: true },
        { judul: "Apa yang dihitung untuk HEMAT10", langkah: [
          { t: "<p>Jalankan subquery-nya sendirian. Isinya delapan nilai, dan tujuh di antaranya NULL.</p>", tabel: "select order_id, voucher_code from app.orders where order_id between 104487 and 104494 order by order_id", kolom: ["Nomor", "Voucher"], sorot: [4] },
          { t: "<p><code>x not in (a, b)</code> artinya <code>x &lt;&gt; a and x &lt;&gt; b</code>. Jadi untuk HEMAT10: <code>'HEMAT10' &lt;&gt; 'GRATISONGKIR'</code> (benar) dan <code>'HEMAT10' &lt;&gt; NULL</code>, tujuh kali.</p>" },
          { t: "<p>Membandingkan dengan NULL hasilnya <b>tidak diketahui</b> (logika tiga nilai dari <a href=\"#sql-02\">bab 2</a>). Benar <code>and</code> tidak diketahui = tidak diketahui. WHERE hanya menyimpan yang benar, jadi HEMAT10 terbuang. RAMADAN25 juga.</p>" },
          { t: "<p>GRATISONGKIR sendiri ada di daftar, jadi hasilnya salah. Tiga kode, tiga-tiganya tidak lolos.</p>" },
        ] },
        `<p>Secara umum: <code>x not in (a, b, NULL)</code> sama artinya dengan <code>x &lt;&gt; a and x &lt;&gt; b and x &lt;&gt; NULL</code>. Bagian terakhir selalu tidak diketahui, jadi tidak ada nilai x yang lolos.</p>
<p>Dua cara membetulkannya: buang NULL di dalam subquery, atau pakai <code>NOT EXISTS</code>, yang hanya bertanya apakah ada baris pasangan.</p>`,
        { judul: "Dua perbaikan", banding: [
          { nama: "Buang NULL", sql: "select distinct voucher_code\nfrom app.orders\nwhere voucher_code is not null\n  and voucher_code not in (\n    select voucher_code from app.orders\n    where order_id between 104487 and 104494\n      and voucher_code is not null\n  )\norder by voucher_code;", t: "<p>Daftarnya tinggal satu nilai, GRATISONGKIR. Hasilnya dua kode.</p>" },
          { nama: "NOT EXISTS", sql: "select distinct o.voucher_code\nfrom app.orders as o\nwhere o.voucher_code is not null\n  and not exists (\n    select 1 from app.orders as s\n    where s.order_id between 104487 and 104494\n      and s.voucher_code = o.voucher_code\n  )\norder by o.voucher_code;", t: "<p>Baris ber-NULL tidak pernah cocok dengan kode mana pun, jadi tidak berpengaruh. Hasilnya dua kode.</p>" },
        ] },
        `<p>Jebakan ini cocok dijadikan soal wawancara, karena query-nya jalan tanpa error. Contohnya: karyawan yang tidak pernah menangani pesanan. Kolom <code>handled_by</code> kosong di 10.589 pesanan, sehingga <code>staff_id not in (select handled_by …)</code> juga kosong, padahal orangnya ada 10. IN tanpa NOT aman di WHERE: yang cocok tetap benar.</p>`,
      ],
      cek: {
        q: "Kolom <code>customer_id</code> di <code>app.orders</code> tidak pernah NULL. Apakah <code>customer_id not in (select o.customer_id from app.orders as o)</code> terkena jebakan ini?",
        opsi: [
          { t: "Ya, NOT IN selalu memberi hasil kosong", kenapa: "Masalahnya NULL di dalam daftar, bukan NOT IN itu sendiri." },
          { t: "Tidak, selama daftarnya memang tanpa NULL", benar: true, kenapa: "Semua perbandingan punya jawaban pasti. Tetapi kalau suatu hari kolomnya boleh kosong, NOT EXISTS tetap bekerja." },
          { t: "Tidak bisa dipastikan tanpa menjalankannya", kenapa: "Bisa dipastikan dari struktur tabel: kolom yang tidak boleh kosong tidak menghasilkan NULL di daftar ini." },
        ],
      },
      latihan: ["sql-07-01", "sql-07-09"],
    },
    {
      title: "Hadiahnya harus lebih mahal dari isi nota",
      isi: [
        `<p>Wulan Hakim (pesanan 104494) membeli Tali Skipping 50.900 dan Buku Belajar SQL 166.900. Pemasaran minta hadiah diperiksa terhadap harga barang di notanya. Tanda <code>&gt;</code> biasa hanya menerima satu nilai, padahal di nota ada dua.</p>
<p>Tambahkan <code>ANY</code> atau <code>ALL</code> setelah tanda perbandingan:</p>
<ul><li><code>&gt; ANY (…)</code>: lebih besar dari <i>setidaknya satu</i> nilai, jadi lebih besar dari yang terkecil. <code>SOME</code> nama lain untuk ANY.</li>
<li><code>&gt; ALL (…)</code>: lebih besar dari <i>semua</i> nilai, jadi lebih besar dari yang terbesar.</li></ul>`,
        { sql: "select product_name, list_price,\n       list_price > any (select unit_price from app.order_items\n                         where order_id = 104494) as lebih_dari_salah_satu,\n       list_price > all (select unit_price from app.order_items\n                         where order_id = 104494) as lebih_dari_semua\nfrom app.products\nwhere product_id in (143, 118, 71, 1)\norder by list_price;", tebak: "Matras 64.900: lebih besar dari salah satu? Dari semua?", note: "Matras dan Toples hanya melewati Tali Skipping. Earphone melewati dua-duanya. Pulpen 46.900 tidak melewati apa pun." },
        `<p><code>= ANY</code> sama dengan IN, dan <code>&lt;&gt; ALL</code> sama dengan NOT IN, termasuk jebakan NULL-nya.</p>
<p>Contoh di seluruh daftar produk: harga produk kategori 7 (Casing &amp; Pelindung) berkisar 24.900 sampai 110.900. Ada 67 produk yang lebih mahal dari semuanya dan 145 yang lebih mahal dari setidaknya satu. Lima produk sisanya berharga 24.900 atau kurang.</p>
<h3>Kalau daftarnya kosong</h3>
<p>Kategori 1 (Elektronik) termasuk kategori induk tadi: tidak ada produk yang langsung tercatat di sana. Jadi "lebih mahal dari semua produk kategori 1" tidak punya pembanding:</p>`,
        { sql: "select count(*) filter (where list_price > all\n         (select list_price from app.products where category_id = 1)) as semua,\n       count(*) filter (where list_price > any\n         (select list_price from app.products where category_id = 1)) as salah_satu\nfrom app.products;", note: "150 dan 0. ALL atas nol baris bernilai benar (tidak ada yang mengalahkan), ANY atas nol baris bernilai salah." },
        `<p>Sebelum memakai ALL, pastikan subquery-nya berisi baris.</p>`,
      ],
      cek: {
        q: "Kategori 7 berisi produk dengan harga 24.900 sampai 110.900. Produk seharga 90.000 dibandingkan dengan <code>list_price &gt; all (select list_price from app.products where category_id = 7)</code>. Hasilnya?",
        opsi: [
          { t: "Benar, karena lebih mahal dari yang termurah", kenapa: "Itu arti ANY. ALL menuntut lebih mahal dari semuanya." },
          { t: "Salah, karena masih ada yang lebih mahal dari 90.000", benar: true, kenapa: "ALL baru benar kalau harganya di atas 110.900, nilai tertinggi di daftar itu." },
          { t: "Error, karena subquery menghasilkan banyak baris", kenapa: "Justru untuk itu ALL ada. Error baru muncul kalau <code>&gt;</code> ditulis tanpa ANY atau ALL." },
        ],
      },
      latihan: ["sql-07-14"],
    },
    {
      title: "Rata-rata berapa kali orang memesan?",
      isi: [
        `<p>Untuk menentukan siapa yang disebut "sering belanja", pemasaran butuh patokan. Delapan orang tadi memesan 12, 10, 10, 4, 7, 10, 11, dan 9 kali: totalnya 73, rata-ratanya 9,125. Berapa rata-rata seluruh pelanggan?</p>
<p>Ini ringkasan dari ringkasan: hitung dulu pesanan per pelanggan, baru dirata-rata. Menulis <code>avg(count(*))</code> ditolak dengan pesan <code>aggregate function calls cannot be nested</code> (fungsi agregasi tidak boleh bersarang):</p>`,
        { sql: "select avg(count(*))\nfrom app.orders\ngroup by customer_id;", galat: "42803" },
        `<p>Hasil query juga berbentuk tabel. Jadi taruh langkah pertama di FROM, lalu pakai seperti tabel biasa. Subquery di FROM disebut <b>tabel turunan</b> (<i>derived table</i>). Beri nama dengan alias, misalnya <code>as per_pelanggan</code> atau yang pendek <code>pp</code>.</p>`,
        { sql: "select count(*) as jumlah_pelanggan,\n       round(avg(pp.jumlah_pesanan), 2) as rata_rata_pesanan\nfrom (\n  select customer_id, count(*) as jumlah_pesanan\n  from app.orders\n  group by customer_id\n) as pp;", note: "1.410 pelanggan yang pernah memesan, rata-rata 8,52 pesanan. Delapan orang kita sedikit di atasnya. Alias pp wajib di SQL Server; di PostgreSQL 16 ke atas boleh dihilangkan, tetapi tulis saja." },
        `<p>Tabel turunan bisa di-JOIN, misalnya ke <code>app.customers</code> untuk rata-rata per segmen (tingkat keanggotaan): Gold 8,91, Silver 8,59, Reguler 8,41.</p>
<h3>Menyamakan grain sebelum menggabung</h3>
<p>Pesanan 104491 punya 2 barang senilai 140.700 dan 2 pembayaran senilai 149.700. Kalau ketiga tabel di-JOIN sekaligus, lahir 4 baris: barang terhitung 281.400 dan bayar 299.400. Ringkas dulu masing-masing menjadi satu baris per pesanan, baru gabungkan:</p>`,
        { sql: "select o.order_id, b.total_barang,\n       coalesce(p.total_bayar, 0) as total_bayar\nfrom app.orders as o\njoin (\n  select order_id, sum(qty * unit_price - discount) as total_barang\n  from app.order_items\n  group by order_id\n) as b on b.order_id = o.order_id\nleft join (\n  select order_id, sum(amount) as total_bayar\n  from app.payments\n  group by order_id\n) as p on p.order_id = o.order_id\nwhere o.order_id in (104491, 100132)\norder by o.order_id;", note: "Setiap angka sama dengan jumlah di tabel asalnya, berapa pun isi pesanannya: 104491 punya 2 barang dan 2 pembayaran, 100132 punya 3 barang dan 2 pembayaran." },
        `<p>Untuk pesanan 100132 hasilnya 323.600 (barang) dan 338.600 (bayar). LEFT JOIN dan COALESCE dipakai karena 519 pesanan tidak punya pembayaran. Tanpa LEFT, pesanan itu hilang dari laporan 12.007 pesanan.</p>`,
      ],
      cek: {
        q: "Kamu diminta rata-rata jumlah <b>barang</b> (qty) per pesanan. Di <code>app.order_items</code>, satu pesanan punya beberapa baris. Mana langkahnya?",
        opsi: [
          { t: "<code>avg(qty)</code> langsung dari <code>app.order_items</code>", kenapa: "Itu rata-rata qty per baris nota, bukan per pesanan." },
          { t: "Jumlahkan qty per <code>order_id</code> di tabel turunan, lalu rata-ratakan", benar: true, kenapa: "Tabel turunan menyamakan grain menjadi satu baris per pesanan sebelum AVG bekerja." },
          { t: "<code>avg(sum(qty))</code> dengan <code>group by order_id</code>", kenapa: "Fungsi agregasi tidak boleh bersarang. PostgreSQL menolaknya." },
        ],
      },
      latihan: ["sql-07-07", "sql-07-13"],
    },
    {
      title: "Dua daftar penerima, mau diapakan?",
      isi: [
        `<p>Akhirnya ada dua daftar dari delapan pesanan Sabtu itu. Daftar A, pemesan lewat web: Putri Wibowo, Hendra Halim, Tono Tanjung, Wulan Hakim. Daftar B, pemilik pesanan yang batal atau dikembalikan (status <code>cancelled</code> atau <code>returned</code>): Putri Wibowo, Budi Ramadhan, Wulan Hakim.</p>
<p>JOIN menempelkan kolom ke samping. <b>Operasi himpunan</b> bekerja ke bawah: hasil query kedua ditumpuk di bawah hasil pertama, atau dibandingkan dengannya. <i>Himpunan</i> di sini berarti kumpulan baris.</p>`,
        { judul: "Empat cara atas dua daftar yang sama", banding: [
          { nama: "UNION", sql: "select c.full_name from app.orders as o\njoin app.customers as c on c.customer_id = o.customer_id\nwhere o.order_id between 104487 and 104494 and o.channel = 'web'\nunion\nselect c.full_name from app.orders as o\njoin app.customers as c on c.customer_id = o.customer_id\nwhere o.order_id between 104487 and 104494\n  and o.status in ('cancelled', 'returned')\norder by full_name;", t: "<p>Semua nama dari A dan B, yang kembar ditulis sekali: 5 baris.</p>" },
          { nama: "UNION ALL", sql: "select c.full_name from app.orders as o\njoin app.customers as c on c.customer_id = o.customer_id\nwhere o.order_id between 104487 and 104494 and o.channel = 'web'\nunion all\nselect c.full_name from app.orders as o\njoin app.customers as c on c.customer_id = o.customer_id\nwhere o.order_id between 104487 and 104494\n  and o.status in ('cancelled', 'returned')\norder by full_name;", t: "<p>Ditumpuk apa adanya: 4 + 3 = 7 baris. Putri dan Wulan Hakim dua kali.</p>" },
          { nama: "INTERSECT", sql: "select c.full_name from app.orders as o\njoin app.customers as c on c.customer_id = o.customer_id\nwhere o.order_id between 104487 and 104494 and o.channel = 'web'\nintersect\nselect c.full_name from app.orders as o\njoin app.customers as c on c.customer_id = o.customer_id\nwhere o.order_id between 104487 and 104494\n  and o.status in ('cancelled', 'returned')\norder by full_name;", t: "<p>Yang ada di dua-duanya (<i>intersect</i> = beririsan): Putri dan Wulan Hakim.</p>" },
          { nama: "EXCEPT", sql: "select c.full_name from app.orders as o\njoin app.customers as c on c.customer_id = o.customer_id\nwhere o.order_id between 104487 and 104494 and o.channel = 'web'\nexcept\nselect c.full_name from app.orders as o\njoin app.customers as c on c.customer_id = o.customer_id\nwhere o.order_id between 104487 and 104494\n  and o.status in ('cancelled', 'returned')\norder by full_name;", t: "<p>A dikurangi B (<i>except</i> = kecuali): Hendra dan Tono. Kalau urutannya dibalik, hasilnya Budi.</p>" },
        ] },
        `<p>Aturannya: jumlah kolom kedua query sama, tipe datanya cocok di posisi yang sama. Nama kolom hasil ikut query pertama, dan ORDER BY ditulis sekali di akhir. Kalau dilanggar, pesannya <code>each UNION query must have the same number of columns</code> atau <code>UNION types integer and text cannot be matched</code>. Tanpa tanda kurung, INTERSECT dikerjakan lebih dulu, lalu UNION dan EXCEPT dari kiri ke kanan.</p>
<p>Di seluruh data: 1.097 pelanggan memesan di 2024 dan 1.352 di 2025. UNION memberi 1.410 (1.500 pelanggan terdaftar dikurangi 90 yang belum pernah memesan), UNION ALL 2.449, INTERSECT 1.039, dan EXCEPT (2024 kecuali 2025) 58. Dibalik, 313.</p>
<p>Operasi himpunan menganggap dua NULL sama, jadi NULL tidak mengosongkan hasilnya seperti pada NOT IN. Nomor semua karyawan EXCEPT nomor di <code>handled_by</code> tetap menemukan 10 karyawan yang tidak pernah menangani pesanan. Di pekerjaan ETL (memindahkan dan merapikan data antarsistem), cara ini dipakai untuk membandingkan kiriman data. <code>raw.orders_batch2</code> adalah kiriman susulan berisi 365 pesanan:</p>`,
        { sql: "select 'belum ada di app.orders' as kelompok, count(*) as jumlah\nfrom (select order_id from raw.orders_batch2\n      except\n      select order_id from app.orders) as baru\nunion all\nselect 'sudah ada di app.orders', count(*)\nfrom (select order_id from raw.orders_batch2\n      intersect\n      select order_id from app.orders) as lama;", note: "290 baru dan 75 yang sudah ada, pas 365." },
      ],
      cek: {
        q: "Gudang mengirim dua berkas daftar kode barang dan ingin semua barisnya digabung, termasuk kode yang berulang, karena tiap baris berarti satu kotak. Mana yang dipakai?",
        opsi: [
          { t: "<code>UNION</code>", kenapa: "UNION membuang baris kembar, sehingga kotak dengan kode yang sama hilang dari hitungan." },
          { t: "<code>UNION ALL</code>", benar: true, kenapa: "Semua baris dipertahankan. Jumlahnya tepat sama dengan jumlah baris kedua berkas." },
          { t: "<code>INTERSECT</code>", kenapa: "Ini hanya mengambil kode yang ada di kedua berkas, tanpa pengulangan." },
        ],
      },
      latihan: ["sql-07-02", "sql-07-08", "sql-07-10"],
    },
    {
      title: "Kenapa tumpukan barang dan pembayaran ditolak?",
      isi: [
        `<p>Layanan pelanggan ingin melihat pesanan Hendra, 104491, sebagai satu daftar: barang yang dibeli dan pembayarannya, ditumpuk. Percobaan pertama gagal:</p>`,
        { sql: "select order_id, product_id, qty from app.order_items where order_id = 104491\nunion all\nselect order_id, amount from app.payments where order_id = 104491;", galat: "42601" },
        `<p>Query pertama punya tiga kolom, query kedua dua. Penumpukan memasangkan kolom menurut <b>urutan</b>, bukan menurut nama, jadi jumlahnya harus sama. (Judul "salah tulis" di atas menyesatkan: yang benar adalah kalimat pesan aslinya.) Tipe data di setiap posisi juga harus bisa disamakan:</p>`,
        { sql: "select order_id from app.payments where order_id = 104491\nunion all\nselect method from app.payments where order_id = 104491;", galat: "42804" },
        `<p>Angka bulat dan angka desimal bisa digabung, karena yang bulat diubah menjadi desimal. Angka dan teks tidak. Kalau sebuah query tidak punya nilai untuk suatu kolom, isi dengan NULL, atau dengan teks tetap sebagai penanda. Beri NULL tipenya (<code>null::integer</code>) supaya PostgreSQL tidak menebak:</p>`,
        { sql: "select order_id as nomor, 'barang' as jenis,\n       product_id, qty * unit_price - discount as nilai\nfrom app.order_items where order_id = 104491\nunion all\nselect order_id, 'bayar', null::integer, amount\nfrom app.payments where order_id = 104491\norder by jenis, nilai;", note: "Empat baris: dua barang, lalu dua pembayaran. Nama kolom hasil (nomor, jenis, product_id, nilai) diambil dari query pertama, dan alias di query kedua tidak berpengaruh." },
        `<p>ORDER BY dan LIMIT di akhir berlaku untuk seluruh tumpukan. Kalau tiap bagian punya urutan dan batasnya sendiri, bungkus tiap query dengan kurung:</p>`,
        { sql: "(select 'terbesar' as ujung, order_id, amount\n from app.payments\n where order_id between 104487 and 104494\n order by amount desc limit 2)\nunion all\n(select 'terkecil', order_id, amount\n from app.payments\n where order_id between 104487 and 104494\n order by amount limit 2);", note: "Dua pembayaran terbesar (104490, 104493) lalu dua terkecil (keduanya milik 104491)." },
        `<aside class="jebak"><p>Tipe dan jumlah yang cocok tidak menjamin artinya cocok. Menumpuk <code>select city_name, province</code> dengan <code>select province, city_name</code> jalan tanpa error, tetapi dua kolomnya tertukar. Periksa urutan kolom di setiap query.</p></aside>`,
      ],
      cek: {
        q: "Dua query ditumpuk. Query pertama memilih <code>order_id, status</code>, query kedua memilih <code>status, order_id</code>. Apa yang terjadi?",
        opsi: [
          { t: "Ditolak karena tipenya tidak cocok di posisi yang sama", benar: true, kenapa: "Posisi pertama berisi angka di satu query dan teks di query lain. Pasangan mengikuti urutan, bukan nama." },
          { t: "Kolom dipasangkan menurut namanya, hasilnya benar", kenapa: "PostgreSQL tidak melihat nama. Yang dipakai hanya posisi." },
          { t: "Jalan, dan kolom hasilnya menjadi empat", kenapa: "Penumpukan tidak menambah kolom. Jumlah kolom hasil sama dengan query pertama." },
        ],
      },
      latihan: ["sql-07-16"],
    },
    {
      title: "Dicoret satu-satu: INTERSECT ALL dan EXCEPT ALL",
      isi: [
        `<p>Gudang punya pertanyaan yang tidak bisa dijawab EXCEPT biasa. Dari delapan pesanan Sabtu itu, channel semua pesanan adalah android 3, ios 1, web 4. Channel pesanan yang selesai (<code>completed</code>) adalah android 2, ios 1, web 2. Kalau pesanan selesai dicoret <i>satu per satu</i>, channel apa yang tersisa?</p>
<p>EXCEPT biasa menganggap setiap nilai cukup sekali. Android, ios, dan web ada di kedua daftar, jadi semuanya terhapus:</p>`,
        { sql: "select channel from app.orders\nwhere order_id between 104487 and 104494\nexcept\nselect channel from app.orders\nwhere order_id between 104487 and 104494 and status = 'completed';", note: "Nol baris, padahal tiga pesanan belum selesai.", expectEmpty: true },
        `<p>Tambahkan <code>ALL</code>. <code>EXCEPT ALL</code> mencoret satu baris untuk setiap baris pasangan, dan <code>INTERSECT ALL</code> menyimpan baris sebanyak yang dimiliki kedua daftar. Kalau sebuah nilai muncul m kali di daftar pertama dan n kali di daftar kedua:</p>
<div class="tw"><table class="t"><tr><th>Perintah</th><th>Jumlah salinan hasil</th><th>Contoh m = 4, n = 2</th></tr>
<tr><td><code>UNION ALL</code></td><td>m + n</td><td>6</td></tr>
<tr><td><code>INTERSECT ALL</code></td><td>yang lebih kecil dari m dan n</td><td>2</td></tr>
<tr><td><code>EXCEPT ALL</code></td><td>m − n, paling kecil 0</td><td>2</td></tr></table></div>`,
        { judul: "Semua pesanan dibanding yang selesai", banding: [
          { nama: "EXCEPT ALL", sql: "select channel from app.orders\nwhere order_id between 104487 and 104494\nexcept all\nselect channel from app.orders\nwhere order_id between 104487 and 104494 and status = 'completed'\norder by channel;", t: "<p>Tiga baris: android sekali, web dua kali. Itu channel tiga pesanan yang batal atau dikembalikan (104492, 104488, 104494).</p>" },
          { nama: "INTERSECT ALL", sql: "select channel from app.orders\nwhere order_id between 104487 and 104494\nintersect all\nselect channel from app.orders\nwhere order_id between 104487 and 104494 and status = 'completed'\norder by channel;", t: "<p>Lima baris: android dua, ios satu, web dua. Sama dengan isi daftar pesanan selesai.</p>" },
        ] },
        `<p>Pakai versi ALL kalau banyaknya baris punya arti, misalnya satu baris satu kotak atau satu pembayaran. Pakai versi tanpa ALL kalau yang ditanyakan hanya nilai apa saja yang ada. SQL Server tidak mencantumkan INTERSECT ALL dan EXCEPT ALL di sintaksnya.</p>`,
      ],
      cek: {
        q: "Daftar pertama berisi <code>A, A, A, B</code>, daftar kedua <code>A, B, B</code>. Apa hasil <code>EXCEPT ALL</code> (pertama kurang kedua)?",
        opsi: [
          { t: "Dua baris A", benar: true, kenapa: "A muncul 3 kali dan 1 kali, sisa 2. B muncul 1 kali dan 2 kali, sisanya 0, tidak bisa minus." },
          { t: "Kosong", kenapa: "Itu hasil EXCEPT tanpa ALL, karena A dan B ada di daftar kedua." },
          { t: "Dua A dan satu B yang minus", kenapa: "Sisa tidak pernah negatif. B hilang dari hasil." },
        ],
      },
      latihan: ["sql-07-17"],
    },
    {
      title: "Apa yang berubah di kiriman susulan?",
      isi: [
        `<p>Data engineer senior melihat angka 75 pesanan "sudah ada" di kiriman susulan dan bertanya: apa yang berubah dari 75 pesanan itu? Membandingkan nomor saja tidak cukup. Masukkan kolom yang mau diperiksa ke kedua query: baris dianggap sama hanya kalau <b>semua</b> kolomnya sama.</p>`,
        { sql: "select count(*) as baru_atau_berubah\nfrom (\n  select order_id, status from raw.orders_batch2\n  except\n  select order_id, status from app.orders\n) as beda;", note: "365: seluruh kiriman. 290 nomornya belum ada, dan 75 sisanya nomornya ada tetapi statusnya lain." },
        `<p>Untuk melihat nilai lama dan barunya berdampingan, pakai JOIN lewat nomor pesanan:</p>`,
        { sql: "select o.status as status_lama, r.status as status_baru, count(*) as jumlah\nfrom raw.orders_batch2 as r\njoin app.orders as o on o.order_id = r.order_id\nwhere r.status is distinct from o.status\ngroup by o.status, r.status\norder by jumlah desc;", note: "48 dari shipped ke completed, 15 dari completed ke returned, 12 dari processing ke shipped. Jumlahnya 75." },
        `<p>Cara memilih: EXCEPT memberi jawaban "baris mana yang berbeda" dengan sedikit ketikan dan menganggap dua NULL sama. JOIN dipakai kalau kamu perlu kedua nilainya, atau mau tahu kolom mana yang berbeda. Untuk memeriksa dua tabel yang seharusnya identik, jalankan EXCEPT ke <b>dua arah</b>: A kecuali B, lalu B kecuali A. Satu arah saja tidak melihat baris yang hanya ada di sisi lain.</p>
<aside class="kerja"><p>Tim data memakai pemeriksaan dua arah ini sesudah memindahkan tabel: kalau keduanya nol baris, isinya sama menurut kolom yang dipilih. Kalau tabel aslinya bisa berisi baris kembar, pakai <code>EXCEPT ALL</code>, karena EXCEPT biasa tidak melihat selisih jumlah salinan.</p></aside>`,
      ],
      cek: {
        q: "<code>A except B</code> mengembalikan nol baris. Apa yang bisa kamu simpulkan?",
        opsi: [
          { t: "Semua baris A ada di B; isi B belum tentu ada di A", benar: true, kenapa: "Arah sebaliknya belum diperiksa, jadi B boleh punya baris tambahan." },
          { t: "A dan B isinya sama persis", kenapa: "Perlu juga B except A. Kalau B punya baris ekstra, pemeriksaan ini tidak melihatnya." },
          { t: "B kosong", kenapa: "Justru kalau B kosong, seluruh baris A akan keluar." },
        ],
      },
      latihan: ["sql-07-18"],
    },
  ],
  perintah: [
    { kelompok: "Subquery sebagai nilai", bentuk: "SELECT kolom FROM tabel\nWHERE kolom > (SELECT AVG(kolom) FROM tabel)", arti: "Subquery skalar: satu baris, satu kolom. Lebih dari satu baris ditolak, nol baris menjadi NULL." },
    { bentuk: "SELECT kolom, (SELECT COUNT(*) FROM tabel2 AS b WHERE b.kunci = a.kunci) AS jumlah\nFROM tabel AS a", arti: "Subquery berkorelasi di SELECT. Dihitung untuk tiap baris luar. Selalu tulis alias di depan kolom." },
    { kelompok: "Daftar dan pasangan", bentuk: "WHERE kolom IN (SELECT kolom FROM tabel)", arti: "Benar kalau nilainya ada di daftar. Baris luar tidak disalin." },
    { bentuk: "WHERE (kolom1, kolom2) IN (SELECT x, y FROM tabel)", arti: "Mencocokkan dua kolom sebagai pasangan. Tidak ada di SQL Server." },
    { bentuk: "WHERE kolom NOT IN (SELECT kolom FROM tabel WHERE kolom IS NOT NULL)", arti: "Tanpa syarat IS NOT NULL, satu NULL di daftar mengosongkan seluruh hasil." },
    { bentuk: "WHERE EXISTS (SELECT 1 FROM tabel2 AS b WHERE b.kunci = a.kunci)", arti: "Benar kalau ada minimal satu baris pasangan." },
    { bentuk: "WHERE NOT EXISTS (SELECT 1 FROM tabel2 AS b WHERE b.kunci = a.kunci)", arti: "Baris tanpa pasangan. Aman terhadap NULL. Jangan lupa syarat penghubung." },
    { kelompok: "Membandingkan dengan banyak nilai", bentuk: "WHERE kolom > ALL (SELECT kolom FROM tabel)", arti: "Lebih besar dari nilai terbesar (seperti > MAX). Daftar kosong membuatnya selalu benar." },
    { bentuk: "WHERE kolom > ANY (SELECT kolom FROM tabel)", arti: "Lebih besar dari setidaknya satu, yaitu dari nilai terkecil. SOME sama dengan ANY. Daftar kosong membuatnya salah." },
    { bentuk: "WHERE kolom = ANY (SELECT kolom FROM tabel)", arti: "Sama dengan IN." },
    { bentuk: "WHERE kolom <> ALL (SELECT kolom FROM tabel)", arti: "Sama dengan NOT IN, termasuk jebakan NULL." },
    { kelompok: "Subquery di FROM", bentuk: "SELECT AVG(jumlah)\nFROM (SELECT kunci, COUNT(*) AS jumlah FROM tabel GROUP BY kunci) AS t", arti: "Tabel turunan untuk meringkas hasil ringkasan. Beri alias." },
    { kelompok: "Operasi himpunan", bentuk: "SELECT kolom FROM a\nUNION\nSELECT kolom FROM b", arti: "Gabungan tanpa baris kembar." },
    { bentuk: "SELECT kolom FROM a\nUNION ALL\nSELECT kolom FROM b", arti: "Gabungan dengan semua baris. Lebih murah, pakai kalau kembarnya boleh ada." },
    { bentuk: "SELECT kolom FROM a\nINTERSECT\nSELECT kolom FROM b", arti: "Baris yang ada di keduanya." },
    { bentuk: "SELECT kolom FROM a\nINTERSECT ALL\nSELECT kolom FROM b", arti: "Irisan dengan jumlah salinan terkecil dari keduanya." },
    { bentuk: "SELECT kolom FROM a\nEXCEPT\nSELECT kolom FROM b", arti: "Ada di a tetapi tidak di b. Urutan query penting." },
    { bentuk: "SELECT kolom FROM a\nEXCEPT ALL\nSELECT kolom FROM b", arti: "Mencoret satu salinan di a untuk tiap salinan di b." },
    { bentuk: "(SELECT kolom FROM a ORDER BY kolom LIMIT n)\nUNION ALL\n(SELECT kolom FROM b ORDER BY kolom LIMIT n)", arti: "Urutan dan batas per bagian memakai kurung. Tanpa kurung, ORDER BY berlaku untuk seluruh hasil." },
  ],
  tsql: [
    { pg: "(a, b) in (select x, y …)", tsql: "exists (select 1 … where x = a and y = b)", note: "IN di SQL Server hanya menerima satu nilai di kiri dan subquery satu kolom." },
    { pg: "intersect all, except all", tsql: "tidak tercantum di sintaks", note: "Halaman sintaks EXCEPT dan INTERSECT di SQL Server tidak memuat ALL." },
    { pg: "where list_price > (select avg(list_price) from …)", tsql: "sama", note: "Subquery skalar sama di kedua dialek. SQL Server juga menolak subquery skalar yang menghasilkan lebih dari satu nilai." },
    { pg: "x in (select …), x not in (select …)", tsql: "sama", note: "Jebakan NULL berlaku juga: dokumentasi SQL Server menyebut nilai NULL dari subquery yang dibandingkan dengan IN atau NOT IN menghasilkan UNKNOWN (tidak diketahui)." },
    { pg: "exists (select 1 …), not exists (select 1 …)", tsql: "sama", note: "Dokumentasi SQL Server biasa menulis <code>exists (select * …)</code>. Keduanya sama, karena kolom di subquery EXISTS tidak dipakai." },
    { pg: "> all (select …), > any (select …)", tsql: "sama", note: "SOME juga nama lain untuk ANY di SQL Server. <code>= ANY</code> sama dengan IN, <code>&lt;&gt; ALL</code> sama dengan NOT IN." },
    { pg: "from (select …) as t", tsql: "from (select …) as t", note: "PostgreSQL 16 ke atas mengizinkan alias tabel turunan dihilangkan. Dokumentasi FROM di SQL Server menyebut alias tabel turunan wajib (<i>required</i>)." },
    { pg: "order by di dalam subquery", tsql: "hanya boleh bersama TOP atau OFFSET … FETCH", note: "Di SQL Server, subquery hanya boleh memakai ORDER BY kalau ada TOP atau OFFSET … FETCH. ORDER BY di situ hanya menentukan baris mana yang diambil; urutan hasil akhir tetap ditentukan oleh ORDER BY di query utama." },
    { pg: "union, union all", tsql: "union, union all", note: "Sama. ORDER BY ditulis sekali di akhir, setelah query terakhir." },
    { pg: "intersect, except", tsql: "intersect, except", note: "Sama, termasuk urutan pengerjaan: INTERSECT lebih dulu, lalu EXCEPT dan UNION dari kiri ke kanan. Dua NULL dianggap sama. Nama kolom diambil dari query pertama. Dokumentasi sintaks INTERSECT dan EXCEPT di SQL Server tidak memuat bentuk INTERSECT ALL dan EXCEPT ALL, yang ada di PostgreSQL." },
    { pg: "kolom di subquery yang tidak ada di tabel subquery", tsql: "sama", note: "Di kedua dialek, kolom itu dicari di tabel query luar tanpa pesan error. Tulis alias di depan setiap kolom." },
  ],
  summary: [
    "Subquery adalah query di dalam tanda kurung di dalam query lain. Subquery skalar menghasilkan satu nilai; kalau hasilnya lebih dari satu baris, query ditolak.",
    "<code>IN (subquery)</code> dan <code>EXISTS</code> mencari baris yang punya pasangan tanpa menyalin baris query luar, berbeda dengan JOIN.",
    "Subquery berkorelasi memakai kolom query luar dan dihitung untuk setiap baris luar. Tulis alias di depan setiap kolom.",
    "<code>NOT IN</code> memberi hasil kosong kalau subquery berisi NULL. Pakai <code>NOT EXISTS</code>, atau buang NULL di subquery.",
    "<code>&gt; ALL</code> berarti lebih besar dari nilai terbesar, <code>&gt; ANY</code> lebih besar dari nilai terkecil. ALL atas subquery kosong selalu benar.",
    "<code>(a, b) in (select x, y …)</code> mencocokkan pasangan kolom dari baris yang sama.",
    "<code>INTERSECT ALL</code> dan <code>EXCEPT ALL</code> menghitung salinan baris. Untuk membandingkan dua tabel, jalankan EXCEPT dua arah.",
    "Tabel turunan (subquery di FROM) dipakai untuk meringkas hasil ringkasan dan untuk menyamakan grain sebelum JOIN. Selalu beri alias.",
    "<code>UNION</code> membuang baris kembar, <code>UNION ALL</code> tidak. <code>INTERSECT</code> mengambil irisan, <code>EXCEPT</code> mengambil selisih. Jumlah kolom dan tipe datanya harus cocok.",
  ],
  drills,
};
