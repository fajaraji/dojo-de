// Bab 8 SQL: CTE (WITH), CTE berantai, WITH RECURSIVE untuk hierarki, dan generate_series untuk deret angka dan tanggal.
import { drills } from "./soal/sql-08.js";

export default {
  id: "sql-08",
  part: "sql",
  title: "CTE dan query panjang",
  topik: "WITH (CTE), WITH RECURSIVE, dan generate_series",
  lead: "Kamu mewarisi query laporan yang tidak bisa dibaca siapa pun. Di bab ini kamu menulis ulang query itu menjadi langkah-langkah bernama, lalu melayani permintaan lanjutannya: total per kategori utama, susunan tim, dan laporan harian tanpa tanggal yang bolong.",
  minutes: 80,
  goals: [
    "Memberi nama pada satu langkah query dengan <code>WITH</code> (CTE), lalu memakainya seperti tabel.",
    "Memecah query panjang menjadi beberapa CTE berantai yang dibaca dari atas ke bawah, dan membandingkannya dengan subquery.",
    "Menelusuri hierarki (kategori bertingkat, atasan dan bawahan) dengan <code>WITH RECURSIVE</code>, lengkap dengan kolom kedalaman.",
    "Mengenali rekursi tanpa ujung dan memberinya batas.",
    "Membuat deret angka dan tanggal dengan <code>generate_series</code>, lalu menampilkan tanggal tanpa data sebagai 0.",
  ],
  terms: [
    { term: "CTE", def: "<i>Common Table Expression</i> (ungkapan tabel bersama): hasil sebuah query yang diberi nama di bagian <code>WITH</code>, lalu dipakai seperti tabel oleh query yang sama. Nama itu hanya berlaku sampai query tersebut selesai." },
    { term: "cte berantai", def: "Beberapa CTE di dalam satu <code>WITH</code>, dipisah koma, ketika CTE yang ditulis belakangan memakai CTE yang ditulis sebelumnya." },
    { term: "hierarki", def: "Susunan bertingkat antara induk dan anak, misalnya kategori dan subkategori, atau atasan dan bawahan. Di tabel biasanya disimpan sebagai kolom yang merujuk ke tabel itu sendiri, seperti <code>parent_id</code> atau <code>manager_id</code>." },
    { term: "akar dan daun", def: "Di sebuah hierarki, akar adalah baris paling atas yang tidak punya induk; daun adalah baris paling bawah yang tidak punya anak." },
    { term: "rekursif", def: "Merujuk ke dirinya sendiri. Query rekursif memakai hasilnya sendiri untuk menghasilkan baris berikutnya, berulang sampai tidak ada baris baru." },
    { term: "anchor", def: "Bagian awal <code>WITH RECURSIVE</code>, sebelum <code>UNION ALL</code>. Dijalankan sekali dan menghasilkan baris pertama. Kata Inggris <i>anchor</i> berarti jangkar." },
    { term: "bagian rekursif", def: "Bagian <code>WITH RECURSIVE</code> sesudah <code>UNION ALL</code> yang merujuk ke nama CTE itu sendiri. Dijalankan berulang; setiap putaran hanya memakai baris yang baru dihasilkan putaran sebelumnya." },
    { term: "kedalaman", def: "Tingkat sebuah baris di hierarki, dihitung dari titik awal rekursi, misalnya 1 untuk akar, 2 untuk anaknya, dan seterusnya." },
    { term: "deret", def: "Urutan nilai dengan jarak tetap, misalnya 1, 2, 3, atau tanggal 1 di setiap bulan. Di PostgreSQL dibuat dengan <code>generate_series</code>." },
  ],
  introduces: ["WITH", "WITH RECURSIVE", "GENERATE_SERIES()"],
  sections: [
    {
      title: "Laporan warisan yang tidak bisa dibaca",
      isi: [
        `<p>Rekan yang dulu mengurus laporan per channel (web, android, ios) sudah pindah tim. Yang ia tinggalkan query ini. Isinya sudah dikecilkan ke delapan pesanan Sabtu, 21 September 2024, supaya bisa dicek dengan tangan:</p>`,
        { sql: "select x.channel, count(*) as pesanan, sum(x.a) as nilai_barang,\n       sum(x.s) as ongkir, sum(coalesce(x.b, 0)) as tercatat_dibayar\nfrom (select t.channel, t.shipping_fee as s, t2.a, t3.b\n      from (select order_id, channel, shipping_fee from app.orders\n            where order_id in (select order_id from app.orders\n                               where order_id between 104487 and 104494)) as t\n      join (select order_id, sum(qty * unit_price - discount) as a\n            from app.order_items group by order_id) as t2\n        on t2.order_id = t.order_id\n      left join (select order_id, sum(amount) as b\n                 from app.payments group by order_id) as t3\n        on t3.order_id = t.order_id) as x\ngroup by x.channel\norder by x.channel;",
          note: "Angkanya benar. Tetapi coba cari tahu apa isi <code>t3.b</code>: kamu harus membongkar kurungnya satu per satu. Kolom <code>tercatat_dibayar</code> menjumlahkan semua pembayaran, termasuk yang kemudian dikembalikan." },
        `<blockquote class="tiket" lang="en"><b>Finance team, chat</b><p>Nobody can follow this report query. Please make it readable, but the numbers must not change.</p></blockquote>
<p><i>Readable</i> berarti orang lain bisa mengikutinya. <i>Must not change</i> berarti hasil versi barumu harus sama persis, jadi tiga baris di atas adalah kunci jawabanmu.</p>
<p>Query itu hanya bisa dibaca mulai dari kurung paling dalam. Dengan <code>WITH</code>, sebuah potongan bisa diangkat ke atas dan diberi nama. Mulai dari yang paling mudah, nilai barang per pesanan:</p>`,
        { sql: "with barang as (\n  select order_id, sum(qty * unit_price - discount) as total_barang\n  from app.order_items\n  group by order_id\n)\nselect order_id, total_barang\nfrom barang\nwhere order_id between 104487 and 104494\norder by order_id;",
          note: "Baca dari atas: buat sesuatu bernama barang, lalu ambil isinya seperti dari tabel." },
        `<p>Hasil bernama seperti itu disebut <b>CTE</b>, singkatan dari <i>Common Table Expression</i> (ungkapan tabel bersama). Menurut dokumentasi PostgreSQL, ia seperti tabel sementara yang hanya ada selama satu query. Setelah query selesai, namanya hilang:</p>`,
        { sql: "select * from barang;", galat: "42P01" },
        `<p>Namanya ditulis tanpa skema, karena ia bukan tabel tersimpan. Pilih nama yang menjelaskan isinya: <code>barang</code>, bukan <code>t2</code>.</p>`,
      ],
      cek: {
        q: "Rekanmu membuat CTE <code>pesanan_sabtu</code> pagi tadi. Sore ini ia menjalankan <code>select count(*) from pesanan_sabtu</code> saja dan mendapat error. Kenapa?",
        opsi: [
          { t: "Nama CTE hanya berlaku di query yang menuliskan WITH-nya", benar: true, kenapa: "Begitu query itu selesai, namanya hilang. Ia harus menulis ulang bagian WITH." },
          { t: "Datanya sudah berubah sejak pagi", kenapa: "CTE tidak menyimpan data sama sekali, jadi perubahan data tidak membuat namanya hilang." },
          { t: "Ia lupa menulis skema di depan nama CTE", kenapa: "CTE tidak berada di skema mana pun. Menambahkan skema malah membuat PostgreSQL mencari tabel sungguhan." },
        ],
      },
      latihan: ["sql-08-01", "sql-08-03"],
    },
    {
      title: "Menulis ulang langkah demi langkah",
      isi: [
        `<p>Sisanya menyusul. Satu <code>WITH</code> boleh berisi banyak CTE yang dipisah koma, dan kata WITH hanya ditulis sekali. CTE yang di bawah boleh memakai yang di atasnya. Susunan itu disebut <b>CTE berantai</b>. Arah sebaliknya tidak boleh: CTE biasa tidak bisa merujuk ke CTE yang ditulis sesudahnya.</p>
<p>Query warisan tadi sebenarnya empat langkah:</p>
<ol class="alur"><li>pesanan <small>yang dilaporkan</small></li><li>barang <small>per pesanan</small></li><li>bayar <small>per pesanan</small></li><li>gabung <small>lalu ringkas</small></li></ol>`,
        { sql: "with pesanan as (\n  select order_id, channel, shipping_fee\n  from app.orders\n  where order_id between 104487 and 104494\n),\nbarang as (\n  select order_id, sum(qty * unit_price - discount) as total_barang\n  from app.order_items\n  group by order_id\n),\nbayar as (\n  select order_id, sum(amount) as total_bayar\n  from app.payments\n  group by order_id\n),\nper_pesanan as (\n  select p.channel, p.shipping_fee, b.total_barang, y.total_bayar\n  from pesanan as p\n  join barang as b on b.order_id = p.order_id\n  left join bayar as y on y.order_id = p.order_id\n)\nselect channel, count(*) as pesanan,\n       sum(total_barang) as nilai_barang,\n       sum(shipping_fee) as ongkir,\n       sum(coalesce(total_bayar, 0)) as tercatat_dibayar\nfrom per_pesanan\ngroup by channel\norder by channel;",
          note: "Tiga baris yang sama persis dengan query warisan. Langkah per_pesanan memakai tiga CTE di atasnya." },
        `<p>Perhatikan <code>barang</code> dan <code>bayar</code>. Keduanya sudah satu baris per pesanan sebelum digabung, jadi tidak ada angka yang berlipat. Pesanan 100132, misalnya, punya 3 barang dan 2 pembayaran, dan angkanya tetap 323.600 untuk barang dan 338.600 untuk pembayaran. LEFT JOIN menjaga pesanan tanpa pembayaran, dan COALESCE mengubah NULL menjadi 0.</p>
<p>Langkah yang sama bisa dipakai untuk memeriksa seluruh data: apakah total bayar sama dengan nilai barang ditambah ongkir? Hasilnya cocok untuk semua 11.488 pesanan yang punya pembayaran. 519 pesanan lain belum punya pembayaran sama sekali.</p>
<aside class="kerja"><p>Saat menulis ulang query orang lain, simpan hasil versi lama, lalu cocokkan baris demi baris. Query yang lebih rapi tetapi angkanya beda belum selesai.</p></aside>`,
      ],
      cek: {
        q: "Di <code>WITH</code>-mu, CTE <code>per_pesanan</code> memakai <code>barang</code>, tetapi <code>barang</code> kamu tulis di bawahnya. Apa yang terjadi?",
        opsi: [
          { t: "Jalan seperti biasa, karena PostgreSQL membaca semuanya dulu", kenapa: "Tanpa kata RECURSIVE, sebuah CTE hanya bisa melihat CTE yang ditulis sebelumnya." },
          { t: "Ditolak, karena nama <code>barang</code> belum dikenal", benar: true, kenapa: "Pindahkan <code>barang</code> ke atas <code>per_pesanan</code>. Urutan tulisannya adalah urutan kerjanya." },
          { t: "Kolom dari <code>barang</code> terisi NULL", kenapa: "Nama yang tidak dikenal memunculkan error. Database tidak menggantinya dengan NULL." },
        ],
      },
      latihan: ["sql-08-04"],
    },
    {
      title: "Bukankah subquery juga bisa?",
      isi: [
        `<p>Rekanmu melihat versi barumu dan bertanya apa bedanya dengan tabel turunan dari <a href="#sql-07">bab 9</a>. Hasilnya memang bisa sama. Bedanya di cara membaca:</p>
<ul><li><b>Urutan.</b> Subquery dibaca dari dalam ke luar, CTE dari atas ke bawah.</li>
<li><b>Nama.</b> CTE punya nama yang menjelaskan isinya. Alias subquery sering cuma satu huruf.</li>
<li><b>Dipakai ulang.</b> Satu CTE boleh dipakai berkali-kali. Subquery harus disalin setiap kali.</li></ul>
<p>Butir terakhir paling terasa saat keuangan bertanya lagi: dari semua pelanggan, berapa yang pesanannya di atas rata-rata?</p>`,
        { sql: "with per_pelanggan as (\n  select customer_id, count(*) as jumlah_pesanan\n  from app.orders\n  group by customer_id\n)\nselect count(*) as di_atas_rata,\n       (select round(avg(jumlah_pesanan), 2)\n        from per_pelanggan) as rata_rata\nfrom per_pelanggan\nwhere jumlah_pesanan > (select avg(jumlah_pesanan) from per_pelanggan);",
          note: "Dari 1.410 pelanggan yang pernah memesan, 502 berada di atas rata-rata 8,52 pesanan. per_pelanggan ditulis sekali dan dipakai tiga kali." },
        `<p>Soal kecepatan: menurut dokumentasi PostgreSQL, CTE bukan rekursif yang dipakai sekali biasanya digabung ke query utama, sehingga dikerjakan seperti subquery. CTE yang dipakai lebih dari sekali dihitung terpisah satu kali. Jadi pilih CTE terutama karena lebih mudah dibaca.</p>
<h3>Mengintip satu langkah</h3>
<p>Kalau angka akhirnya aneh, ganti sementara query utama dengan <code>select *</code> dari satu langkah. Langkah lain tidak perlu disentuh:</p>`,
        { sql: "with barang as (\n  select order_id, sum(qty * unit_price - discount) as total_barang\n  from app.order_items\n  group by order_id\n)\n-- query utama sementara: mengintip isi langkah barang\nselect * from barang\norder by order_id\nlimit 5;",
          note: "Setelah isinya benar, kembalikan query utama. Biasakan juga satu CTE untuk satu tujuan, dan tahu arti satu baris di setiap langkah." },
      ],
      cek: {
        q: "Total per channel di laporanmu tiba-tiba dua kali lipat. Laporan itu terdiri dari empat CTE. Langkah pertama yang paling berguna?",
        opsi: [
          { t: "Tampilkan tiap CTE bergantian dan periksa apakah satu barisnya benar satu pesanan", benar: true, kenapa: "Angka berlipat hampir selalu berarti ada langkah yang grain-nya tidak seperti dugaanmu. Mengintip per langkah menunjuk tempatnya." },
          { t: "Tambahkan <code>distinct</code> di query utama", kenapa: "Ini menyembunyikan gejala. Dua pesanan yang nilainya kebetulan sama bisa ikut terbuang." },
          { t: "Ganti semua CTE menjadi subquery", kenapa: "Hasilnya tetap sama salahnya, dan sekarang lebih sulit diperiksa." },
        ],
      },
    },
    {
      title: "Earphone itu masuk kelompok apa?",
      isi: [
        `<p>Laporan yang sudah rapi membuat keuangan minta lebih: nilai barang per <b>kategori utama</b>, misalnya Elektronik. Masalahnya, produk tidak dicatat langsung di Elektronik. Earphone induknya Audio, dan Audio induknya Elektronik. Tabel <code>app.categories</code> menyimpannya di kolom <code>parent_id</code>, yang menunjuk ke baris lain di tabel yang sama.</p>
<p>Susunan induk dan anak begini disebut <b>hierarki</b>. Yang paling atas (<code>parent_id</code> NULL) disebut <b>akar</b>, yang paling bawah tanpa anak disebut <b>daun</b>. Pasangan istilah itu, akar dan daun, dipakai di hierarki apa pun.</p>
<p>Self join dari <a href="#sql-06">bab 6</a> hanya naik satu tingkat, padahal kedalaman cabang tidak sama dan bisa bertambah. Jalan keluarnya CTE yang boleh memakai hasilnya sendiri: <b>rekursif</b>, artinya merujuk ke dirinya sendiri. Lihat dulu jalannya untuk keluarga Elektronik:</p>`,
        { judul: "Menuruni Elektronik putaran demi putaran", langkah: [
          { t: "<p><b>Anchor</b> (jangkar), yaitu query awal yang dijalankan sekali. Di sini: ambil Elektronik.</p>", tabel: "select category_id, category_name, parent_id from app.categories where category_id = 1", kolom: ["Nomor", "Kategori", "Induk"] },
          { t: "<p>Putaran 1: cari yang induknya baris dari langkah sebelumnya (1). Dapat Audio dan Aksesoris HP.</p>", tabel: "select category_id, category_name, parent_id from app.categories where parent_id = 1 order by category_id", kolom: ["Nomor", "Kategori", "Induk"] },
          { t: "<p>Putaran 2: cari anak dari 2 dan 5 saja, yaitu baris yang baru didapat. Elektronik tidak diperiksa lagi.</p>", tabel: "select category_id, category_name, parent_id from app.categories where parent_id in (2, 5) order by category_id", kolom: ["Nomor", "Kategori", "Induk"] },
          { t: "<p>Putaran 3: tidak ada kategori yang induknya 3, 4, 6, atau 7. Tidak ada baris baru, jadi berhenti. Hasil akhirnya gabungan semua putaran: 7 baris.</p>" },
        ] },
        `<p>Dalam SQL, anchor dan <b>bagian rekursif</b> disambung <code>UNION ALL</code> di dalam <code>WITH RECURSIVE</code>:</p>`,
        { sql: "with recursive pohon as (\n  select category_id, category_name, 1 as kedalaman\n  from app.categories\n  where category_id = 1            -- anchor\n  union all\n  select c.category_id, c.category_name, p.kedalaman + 1\n  from app.categories as c         -- bagian rekursif\n  join pohon as p on c.parent_id = p.category_id\n)\nselect category_id, category_name, kedalaman\nfrom pohon\norder by kedalaman, category_id;",
          note: "Tujuh baris. Kolom kedalaman dibawa dari putaran ke putaran dan ditambah 1 setiap turun satu tingkat." },
        `<p>Di dalam bagian rekursif, nama <code>pohon</code> tidak berisi semua hasil. Isinya hanya baris dari putaran sebelumnya. Dokumentasi PostgreSQL menyebut tempat itu tabel kerja.</p>`,
      ],
      cek: {
        q: "Kamu mengganti anchor menjadi <code>where category_id = 5</code> (Aksesoris HP). Apa yang keluar?",
        opsi: [
          { t: "Aksesoris HP beserta Elektronik di atasnya", kenapa: "Syarat join-nya mencari anak (<code>c.parent_id = p.category_id</code>), jadi penelusuran hanya turun." },
          { t: "Aksesoris HP, Charger & Kabel, dan Casing & Pelindung", benar: true, kenapa: "Anchor menentukan titik mulai, lalu setiap putaran turun ke anaknya sampai tidak ada lagi." },
          { t: "Seluruh 22 kategori", kenapa: "Hanya keturunan dari baris anchor yang bisa dicapai. Akar lain tidak pernah tersentuh." },
        ],
      },
      latihan: ["sql-08-02"],
    },
    {
      title: "Nilai barang per kategori utama",
      isi: [
        `<p>Sekarang mulai dari <i>semua</i> akar sekaligus, dan bawa nama akarnya ke setiap keturunan tanpa diubah. Dengan begitu setiap kategori tahu keluarga mana ia berasal. Setelah itu tinggal digabung ke produk dan isi delapan pesanan:</p>`,
        { sql: "with recursive pohon as (\n  select category_id, category_name as utama\n  from app.categories\n  where parent_id is null\n  union all\n  select c.category_id, p.utama\n  from app.categories as c\n  join pohon as p on c.parent_id = p.category_id\n)\nselect p.utama, sum(oi.qty * oi.unit_price - oi.discount) as nilai_barang\nfrom app.order_items as oi\njoin app.products as pr on pr.product_id = oi.product_id\njoin pohon as p on p.category_id = pr.category_id\nwhere oi.order_id between 104487 and 104494\ngroup by p.utama\norder by nilai_barang desc;",
          note: "Lima kategori utama. Jumlahkan kelimanya: 3.061.200, sama dengan 426.600 + 1.234.500 + 1.400.100 di laporan per channel." },
        `<p>Cocok dengan laporan lama, jadi penelusurannya tidak melewatkan atau menggandakan barang.</p>
<p>Kamu juga bisa menyusun <b>jalur</b> lengkap untuk memeriksa pohonnya, dengan menyambung nama di setiap putaran:</p>`,
        { sql: "with recursive pohon as (\n  select category_id, 1 as kedalaman, category_name as jalur\n  from app.categories\n  where parent_id is null\n  union all\n  select c.category_id, p.kedalaman + 1,\n         p.jalur || ' > ' || c.category_name\n  from app.categories as c\n  join pohon as p on c.parent_id = p.category_id\n)\nselect kedalaman, jalur\nfrom pohon\norder by jalur;",
          note: "22 baris, sama dengan jumlah kategori: 5 di kedalaman 1, 10 di kedalaman 2, dan 7 di kedalaman 3. Diurutkan menurut jalur, setiap anak tampil di bawah induknya." },
        `<p>Hanya Elektronik dan Rumah Tangga yang sampai tiga tingkat. Kesehatan &amp; Kecantikan, Olahraga, dan Buku &amp; Alat Tulis berhenti di dua. Ke-150 produk ada di kategori daun, dan query rekursif menanganinya tanpa perlu tahu dalamnya lebih dulu.</p>`,
      ],
      cek: {
        q: "Rekanmu menghitung nilai per kategori utama dengan dua self join (produk ke kategori, lalu induk, lalu induknya). Apa risikonya?",
        opsi: [
          { t: "Cabang yang hanya dua tingkat atau yang kelak empat tingkat bisa hilang atau salah label", benar: true, kenapa: "Jumlah join dipatok di query, sedangkan kedalaman data tidak. Kesalahannya muncul tanpa error." },
          { t: "Tidak ada, hasilnya selalu sama dengan rekursif", kenapa: "Sama hanya kalau setiap cabang persis sedalam jumlah join dan ditulis dengan benar. Data kategori tidak menjamin itu." },
          { t: "PostgreSQL menolak self join dua kali", kenapa: "Self join berapa kali pun sah. Masalahnya ada pada hasil, bukan pada sintaks." },
        ],
      },
      latihan: ["sql-08-07"],
    },
    {
      title: "Siapa atasan agen yang membantu pesanan itu?",
      isi: [
        `<p>Pesanan 104494 dibantu agen nomor 22. Keuangan ingin tahu rantai atasannya sampai direktur. Tabel <code>app.staff</code> juga hierarki: <code>manager_id</code> menunjuk ke atasan langsung, di tabel yang sama. Susunannya 1 direktur, 3 manajer, 6 supervisor, dan 15 agen.</p>
<p>Kali ini arahnya <b>naik</b>. Yang dicari karyawan yang nomornya sama dengan <code>manager_id</code> baris sebelumnya:</p>`,
        { sql: "with recursive rantai as (\n  select staff_id, full_name, role, manager_id, 0 as naik\n  from app.staff\n  where staff_id = 22\n  union all\n  select s.staff_id, s.full_name, s.role, s.manager_id, r.naik + 1\n  from app.staff as s\n  join rantai as r on s.staff_id = r.manager_id\n)\nselect naik, full_name, role\nfrom rantai\norder by naik;",
          note: "Empat baris: Rina Kusuma, Intan Sembiring, Galih Siregar, lalu Hadi Halim. Berhenti di direktur, karena manager_id-nya NULL dan tidak ada karyawan yang cocok dengan NULL." },
        `<p>Kalau yang ditanya kebalikannya, "siapa saja anak buah manajer Oki Kurniawan (nomor 2)?", cukup balik syarat join-nya:</p>`,
        { judul: "Arah join menentukan arah jalan", banding: [
          { nama: "Turun ke bawahan", sql: "with recursive tim as (\n  select staff_id, full_name, manager_id, 0 as tingkat\n  from app.staff\n  where staff_id = 2\n  union all\n  select s.staff_id, s.full_name, s.manager_id, t.tingkat + 1\n  from app.staff as s\n  join tim as t on s.manager_id = t.staff_id\n)\nselect tingkat, full_name\nfrom tim\norder by tingkat, staff_id;", t: "<p><code>s.manager_id = t.staff_id</code>: cari yang atasannya baris sebelumnya. Delapan baris: Oki sendiri, 2 supervisor, 5 agen.</p>" },
          { nama: "Naik ke atasan", sql: "with recursive tim as (\n  select staff_id, full_name, manager_id, 0 as tingkat\n  from app.staff\n  where staff_id = 2\n  union all\n  select s.staff_id, s.full_name, s.manager_id, t.tingkat + 1\n  from app.staff as s\n  join tim as t on s.staff_id = t.manager_id\n)\nselect tingkat, full_name\nfrom tim\norder by tingkat;", t: "<p><code>s.staff_id = t.manager_id</code>: cari atasan baris sebelumnya. Hanya Oki dan direktur.</p>" },
        ] },
      ],
      cek: {
        q: "Kamu ingin semua bawahan Sinta Syahputra (nomor 5) tanpa Sinta sendiri, dengan bawahan langsung bertingkat 1. Anchor mana yang tepat, dengan bagian rekursif yang turun?",
        opsi: [
          { t: "<code>where manager_id = 5</code>, dengan <code>1 as tingkat</code>", benar: true, kenapa: "Anchor langsung berisi bawahan pertama, jadi Sinta tidak ikut dan tingkatnya mulai dari 1." },
          { t: "<code>where staff_id = 5</code>, dengan <code>1 as tingkat</code>", kenapa: "Sinta sendiri ikut sebagai tingkat 1, dan bawahan langsungnya menjadi tingkat 2." },
          { t: "<code>where manager_id is null</code>, dengan <code>1 as tingkat</code>", kenapa: "Itu mulai dari direktur, sehingga seluruh karyawan ikut terambil." },
        ],
      },
      latihan: ["sql-08-06", "sql-08-09"],
    },
    {
      title: "Query-nya tidak mau selesai",
      isi: [
        `<p>Rekursi hanya berhenti kalau suatu putaran tidak menghasilkan baris. Kalau itu tidak pernah terjadi, query berputar tanpa ujung. Dokumentasi PostgreSQL mengingatkan hal ini dan tidak menyebut batas putaran bawaan. Query berikut lupa syarat berhentinya. Jangan dijalankan; di Dojo ia dihentikan setelah 15 detik:</p>
<pre>-- JANGAN DIJALANKAN: tidak berujung
with recursive angka (n) as (
  select 1
  union all
  select n + 1 from angka
)
select n from angka;</pre>
<p>Tambahkan <code>where n &lt; 5</code> di bagian rekursif, maka hasilnya 1 sampai 5. (<code>angka (n)</code> memberi nama kolom CTE.)</p>
<p>Penyebab lain datang dari data. Misalnya salah input membuat 1 beratasan 3, 3 beratasan 2, dan 2 beratasan 1. Penelusuran atasan tidak pernah sampai ke NULL. Data <code>app.staff</code> tidak begitu, jadi contoh ini membuat data berputar sendiri:</p>`,
        { sql: "with recursive atasan (staff_id, manager_id) as (\n  select 1, 3\n  union all select 2, 1\n  union all select 3, 2\n),\nputaran as (\n  select 1 as staff_id, 0 as kedalaman\n  union all\n  select a.manager_id, p.kedalaman + 1\n  from atasan as a\n  join putaran as p on a.staff_id = p.staff_id\n  where p.kedalaman < 6\n)\nselect staff_id, kedalaman\nfrom putaran;",
          note: "1, 3, 2, 1, 3, 2, 1. Berhenti hanya karena batas kedalaman. CTE atasan sendiri tidak rekursif; kata RECURSIVE cukup ditulis sekali setelah WITH." },
        `<p>Itulah cara aman yang berlaku di semua database: bawa kolom kedalaman, lalu batasi di WHERE bagian rekursif, dengan angka yang jelas di atas tingkat yang wajar (karyawan TokoKita hanya empat tingkat). Kalau hasilnya menyentuh batas, curigai datanya.</p>
<p>Mengganti <code>UNION ALL</code> dengan <code>UNION</code> membuang baris yang sama persis, sehingga bisa menghentikan putaran. Tetapi begitu ada kolom kedalaman atau jalur, setiap baris berbeda dan UNION tidak menolong. PostgreSQL juga punya kata kunci <code>CYCLE</code> untuk mendeteksi putaran.</p>`,
      ],
      cek: {
        q: "Query atasanmu memakai <code>union</code> (tanpa ALL) dan kolom <code>kedalaman</code>. Datanya ternyata berputar. Apa yang terjadi?",
        opsi: [
          { t: "Berhenti, karena UNION membuang karyawan yang sudah muncul", kenapa: "UNION membandingkan seluruh baris. Karyawan yang sama dengan kedalaman berbeda dianggap baris baru." },
          { t: "Tetap berputar, karena kedalaman membuat tiap baris unik", benar: true, kenapa: "Tambahkan batas kedalaman di WHERE. Itu satu-satunya syarat berhenti yang pasti di query ini." },
          { t: "Ditolak sebelum dijalankan", kenapa: "PostgreSQL tidak memeriksa isi data sebelum menjalankan, dan menerima UNION di query rekursif." },
        ],
      },
      latihan: ["sql-08-11"],
    },
    {
      title: "Tanggal tanpa pesanan menghilang",
      isi: [
        `<p>Permintaan terakhir: jumlah pesanan yang ditangani agen (<code>handled_by</code> terisi) untuk setiap tanggal Oktober 2025. Ada 65 pesanan seperti itu. Dengan GROUP BY saja, hasilnya hanya 26 baris, padahal Oktober punya 31 hari. GROUP BY tidak bisa membuat kelompok untuk tanggal yang tidak punya baris, dan grafik dari hasil itu akan melompati lima hari.</p>
<p>Kamu butuh daftar tanggal yang tidak bergantung pada data. <code>generate_series(awal, akhir, langkah)</code> menghasilkan satu baris untuk setiap nilai dari awal sampai akhir. Urutan seperti itu disebut <b>deret</b>, dan karena berupa baris, ia ditulis di FROM:</p>`,
        { sql: "select n\nfrom generate_series(0, 100, 25) as n;", note: "0, 25, 50, 75, 100. Untuk angka, langkah boleh tidak ditulis (bawaannya 1). Langkah 0 ditolak, dan awal yang lebih besar dari akhir dengan langkah positif menghasilkan nol baris." },
        `<p>Untuk tanggal, langkahnya wajib interval. Daftar fungsi di dokumentasi PostgreSQL tidak memuat versi untuk tipe date: awal dan akhir diubah ke timestamptz (<a href="#sql-04">bab 4</a>), jadi tambahkan <code>::date</code>. Contoh satu tahun:</p>`,
        { sql: "select bulan::date as bulan\nfrom generate_series(date '2025-01-01', date '2025-12-01',\n                     interval '1 month') as bulan;", note: "12 baris. November dan Desember ada walaupun data TokoKita berhenti 31 Oktober 2025." },
        `<p>Sekarang gabungkan: deret tanggal sebagai kerangka di kiri, ringkasan pesanan di kanan, lalu NULL diubah menjadi 0.</p>`,
        { sql: "with tanggal as (\n  select d::date as tgl\n  from generate_series(date '2025-10-01', date '2025-10-31',\n                       interval '1 day') as d\n),\nditangani as (\n  select order_ts::date as tgl, count(*) as jumlah\n  from app.orders\n  where handled_by is not null\n    and order_ts >= '2025-10-01' and order_ts < '2025-11-01'\n  group by order_ts::date\n)\nselect t.tgl, coalesce(d.jumlah, 0) as jumlah_pesanan\nfrom tanggal as t\nleft join ditangani as d on d.tgl = t.tgl\norder by t.tgl;",
          note: "31 baris. Tanggal 3, 8, 11, 15, dan 26 Oktober kini tampil dengan 0." },
      ],
      cek: {
        q: "Kamu menulis <code>from ditangani as d left join tanggal as t on d.tgl = t.tgl</code>. Apa hasilnya?",
        opsi: [
          { t: "31 baris, sama saja dengan sebelumnya", kenapa: "LEFT JOIN mempertahankan semua baris tabel kiri. Kalau kirinya ringkasan, tanggal tanpa pesanan tidak ada di sana." },
          { t: "26 baris, tanggal kosong tetap hilang", benar: true, kenapa: "Kerangka tanggal harus berada di kiri, supaya semua tanggalnya dipertahankan." },
          { t: "Error, karena CTE tidak boleh di kiri LEFT JOIN", kenapa: "CTE dipakai seperti tabel biasa di posisi mana pun." },
        ],
      },
      latihan: ["sql-08-05", "sql-08-10"],
    },
  ],
  tsql: [
    { pg: "with nama as (select …) select … from nama", tsql: ";with nama as (select …) select … from nama", note: "Bentuknya sama. Dokumentasi SQL Server mensyaratkan pernyataan sebelum WITH diakhiri titik koma kalau keduanya ada dalam satu kumpulan perintah (<i>batch</i>). Karena itu banyak orang menulis titik koma tepat di depan WITH, supaya aman walaupun pernyataan sebelumnya lupa diberi titik koma." },
    { pg: "with a as (…), b as (select … from a) select …", tsql: "with a as (…), b as (select … from a) select …", note: "Sama: CTE dipisah koma, dan hanya boleh merujuk ke CTE yang ditulis sebelumnya." },
    { pg: "order by di dalam CTE", tsql: "tidak boleh, kecuali bersama TOP atau OFFSET/FETCH", note: "PostgreSQL mengizinkan ORDER BY di dalam CTE. Di kedua dialek, urutan hasil akhir tetap ditentukan oleh ORDER BY di query utama." },
    { pg: "with recursive nama as (…)", tsql: "with nama as (…)", note: "Sintaks WITH di dokumentasi SQL Server tidak memuat kata RECURSIVE. CTE menjadi rekursif kalau merujuk ke dirinya sendiri." },
    { pg: "anchor union all bagian_rekursif", tsql: "anchor union all bagian_rekursif", note: "Di SQL Server hanya UNION ALL yang boleh di antara anchor dan bagian rekursif. Bagian rekursif juga tidak boleh memakai GROUP BY, DISTINCT, TOP, LEFT/RIGHT JOIN, atau subquery." },
    { pg: "p.jalur || ' > ' || c.category_name", tsql: "cast(p.jalur + ' > ' + c.category_name as varchar(500))", note: "SQL Server mewajibkan tipe data setiap kolom di bagian rekursif sama persis dengan di anchor. Contoh di dokumentasi resminya membungkus kolom teks di kedua bagian dengan CONVERT(VARCHAR(255), …)." },
    { pg: "dokumentasi tidak menyebut batas putaran bawaan", tsql: "batas bawaan 100 putaran: … option (maxrecursion 500)", note: "Di SQL Server, query berhenti dengan error kalau rekursi melewati 100 putaran. OPTION (MAXRECURSION n) ditulis di akhir query utama, bukan di dalam CTE; n antara 0 dan 32.767, dan 0 berarti tanpa batas. Di PostgreSQL, batas harus kamu tulis sendiri di WHERE." },
    { pg: "select n from generate_series(1, 5) as n", tsql: "select value from generate_series(1, 5)", note: "GENERATE_SERIES baru ada sejak SQL Server 2022 (16.x), dan database-nya harus memakai tingkat kompatibilitas (<i>compatibility level</i>) minimal 160, yaitu tingkat milik SQL Server 2022. Pengecualiannya, pengaturan ALLOW_BUILTIN_TVF_IN_ALL_COMPAT_LEVELS, hanya berlaku di layanan cloud Microsoft (Azure SQL Database dan SQL database di Microsoft Fabric), bukan di SQL Server yang dipasang sendiri, dan masih berstatus pratinjau (<i>preview</i>, belum versi final). Database yang dipindah dari versi lama tetap memakai tingkat lamanya; cek dengan select name, compatibility_level from sys.databases. Kolom hasilnya selalu bernama value." },
    { pg: "generate_series(date '2025-01-01', date '2025-12-01', interval '1 month')", tsql: "select dateadd(month, value, cast('2025-01-01' as date)) from generate_series(0, 11)", note: "GENERATE_SERIES di SQL Server hanya menerima angka (tinyint, smallint, int, bigint, decimal, numeric), tidak menerima tanggal. Buat deret angka, lalu tambahkan ke tanggal awal dengan DATEADD. Di versi sebelum 2022, deret biasanya dibuat dengan CTE rekursif; ingat batas 100 putarannya." },
    { pg: "CTE dipakai beberapa kali", tsql: "CTE dipakai beberapa kali", note: "Dokumentasi SQL Server menyebut hasil CTE tidak disimpan: setiap kali nama CTE dipakai, query-nya dijalankan ulang. PostgreSQL menghitung CTE yang dipakai lebih dari sekali satu kali saja." },
  ],
  summary: [
    "CTE (<code>WITH nama AS (…)</code>) memberi nama pada hasil sebuah query. Nama itu dipakai seperti tabel, tetapi hanya berlaku di query yang sama.",
    "Beberapa CTE dipisah koma dalam satu WITH; CTE yang ditulis belakangan boleh memakai yang ditulis sebelumnya.",
    "Pecah query panjang menjadi langkah bernama dengan grain yang jelas. Periksa setiap langkah dengan <code>select * from nama_langkah limit 5</code>.",
    "CTE dan subquery bisa memberi hasil yang sama. CTE dipilih karena dibaca dari atas ke bawah dan bisa dipakai ulang.",
    "<code>WITH RECURSIVE</code> terdiri dari anchor (dijalankan sekali) dan bagian rekursif (diulang sampai tidak ada baris baru), disambung UNION ALL.",
    "Arah join di bagian rekursif menentukan arah penelusuran: naik ke atasan atau turun ke bawahan.",
    "Rekursi tanpa ujung terjadi kalau bagian rekursif selalu menghasilkan baris. Bawa kolom kedalaman dan batasi di WHERE.",
    "<code>generate_series</code> membuat deret angka atau tanggal. LEFT JOIN dari deret tanggal ke ringkasan data menampilkan tanggal tanpa data sebagai 0.",
  ],
  drills,
};
