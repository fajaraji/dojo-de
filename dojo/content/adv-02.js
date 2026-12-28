// Bagian 7, bab 2: NoSQL. Kasusnya katalog barang yang isiannya berbeda-beda dan keranjang belanja.
// Fakta alat berasal dari versi sebelumnya; daftar klaim dan URL: docs/riset/2026-11-27-sumber-adv-02.md.
// Isian tambahan barang (baterai_jam, warna, bahan, halaman, dan seterusnya) adalah karangan untuk latihan.

import { drills, DOK, RESPONS, KIRIMAN } from "./soal/adv-02.js";

// Lima barang dari delapan pesanan bersama, masing-masing dengan isian sendiri.
const KATALOG = `with katalog (product_id, nama, isian) as (
  values
    (1,   'Earphone Bluetooth Satria Biru',        '{"baterai_jam": 20, "warna": "biru"}'::jsonb),
    (55,  'Wajan Anti Lengket 26cm Cendana Hijau', '{"diameter_cm": 26, "warna": "hijau"}'),
    (71,  'Toples Kaca 1L Lumbung',                '{"volume_liter": 1, "bahan": "kaca"}'),
    (118, 'Matras Yoga 6mm Prima Hijau',           '{"tebal_mm": 6, "warna": "hijau"}'),
    (137, 'Buku Belajar SQL Lumbung Putih',        '{"halaman": 240}')
)`;

// Sama dengan tabel latihan.pesanan_dok di soal, tetapi hanya untuk delapan pesanan bersama.
const DELAPAN = DOK.replace("latihan.pesanan_dok", "latihan.delapan_dok")
  .replace(/where o\.order_ts[\s\S]*;$/, "where o.order_id between 104487 and 104494;");

export default {
  id: "adv-02",
  part: "advanced",
  title: "NoSQL",
  topik: "NoSQL, DynamoDB, Cassandra, Neo4j, Elasticsearch, sharding, CAP, database dokumen, jsonb, json_normalize, MongoDB, Redis, konsistensi",
  lead: "Tim aplikasi TokoKita punya dua keluhan: setiap jenis barang butuh isian sendiri, dan keranjang belanja harus muncul seketika. Kamu akan mencoba jawabannya dengan lima barang dan delapan pesanan yang sudah kamu kenal.",
  minutes: 130,
  goals: [
    "Menjelaskan apa itu NoSQL dan kenapa database jenis ini ada di samping database relasional.",
    "Membedakan empat jenis NoSQL (dokumen, key-value, wide-column, graf) beserta contoh produk dan kegunaannya.",
    "Memutuskan kapan data disisipkan (embed) dan kapan dirujuk (referensi) di model dokumen, dengan contoh pesanan TokoKita.",
    "Menyusun dan membaca dokumen JSON di PostgreSQL dengan <code>jsonb</code>, <code>-&gt;</code>, <code>-&gt;&gt;</code>, <code>@&gt;</code>, <code>jsonb_build_object</code>, dan <code>jsonb_agg</code>.",
    "Mengenali risiko skema fleksibel saat mengekstrak data, lalu meratakan dokumen bersarang dengan <code>pandas.json_normalize</code>.",
    "Membandingkan DynamoDB, Cassandra, Neo4j, dan Elasticsearch, lalu memilih shard key dan menjelaskan teorema CAP.",
    "Menjelaskan konsistensi kuat lawan eventual dan lima tingkat konsistensi Azure Cosmos DB.",
    "Menjalankan MongoDB dan Redis di laptop dengan image Docker resmi, dan tahu kapan tetap memilih database relasional.",
  ],
  terms: [
    { term: "nosql", def: "Sebutan untuk database nonrelasional: database yang tidak menyimpan data sebagai tabel relasional berskema tetap. Jenis utamanya database dokumen, key-value, wide-column, dan graf." },
    { term: "database dokumen", def: "Database NoSQL yang menyimpan data sebagai dokumen, biasanya berbentuk JSON, berisi kunci, nilai, list, dan objek bersarang. Contoh: MongoDB dan Azure Cosmos DB for NoSQL." },
    { term: "key-value store", def: "Database NoSQL yang menyimpan setiap nilai di bawah satu kunci unik dan terutama dibaca lewat kunci itu. Contoh: Redis." },
    { term: "wide-column", def: "Disebut juga column-family: database NoSQL yang menyimpan baris berkolom jarang, dengan kolom yang dikelompokkan dalam column family. Contoh: Apache Cassandra dan HBase." },
    { term: "database graf", def: "Database NoSQL yang menyimpan data sebagai simpul (node) dan hubungan (edge), keduanya boleh membawa keterangan (properti), misalnya tanggal. Contoh: Neo4j." },
    { term: "embed", def: "Di model dokumen: menyisipkan data terkait di dalam dokumen induknya, misalnya barang pesanan di dalam dokumen pesanan." },
    { term: "referensi", def: "Di model dokumen: menyimpan data terkait di dokumen atau koleksi lain, lalu menyimpan nomornya saja, mirip foreign key." },
    { term: "skema fleksibel", def: "Sifat database dokumen: dokumen di satu koleksi tidak wajib punya kunci atau tipe data yang sama." },
    { term: "jsonb", def: "Tipe data PostgreSQL untuk JSON yang disimpan dalam bentuk biner terurai. Lebih cepat diolah daripada tipe json, dan mendukung operator seperti @>." },
    { term: "replika", def: "Salinan data yang sama di server lain. Database terdistribusi menyalin setiap tulisan ke beberapa replika." },
    { term: "konsistensi kuat", def: "Jaminan bahwa setiap pembacaan mengembalikan versi data terbaru yang sudah di-commit, dari replika mana pun." },
    { term: "eventual consistency", def: "Jaminan paling lemah: replika akhirnya sama, tetapi sebuah pembacaan bisa mengembalikan nilai lama, bahkan lebih lama dari yang pernah dibaca sebelumnya." },
    { term: "sharding", def: "Membagi baris atau dokumen ke beberapa server; tiap server memegang satu bagian yang disebut shard." },
    { term: "shard key", def: "Kolom atau kunci yang nilainya menentukan di shard mana sebuah data disimpan. Di DynamoDB dan Cosmos DB disebut partition key." },
    { term: "teorema cap", def: "Saat sambungan antarserver putus, sistem terdistribusi harus memilih antara angka yang selalu sama (consistency) atau tetap menjawab setiap permintaan (availability)." },
    { term: "inverted index", def: "Daftar dari setiap kata ke dokumen yang memuatnya, dasar pencarian teks." },
  ],
  introduces: [],
  sections: [
    {
      title: "Lima barang, lima isian yang berbeda. Kolomnya mau berapa?",
      isi: [
        `<blockquote class="tiket" lang="en"><b>App team, chat</b><p>Every product type needs its own details. And the cart has to show up the moment a customer opens it.</p></blockquote>
<p>Dua potongan kalimat menentukan jawabannya. <i>Its own details</i> berarti isiannya berbeda untuk setiap jenis barang. <i>The moment</i> berarti keranjang harus muncul seketika.</p>
<p>Mulai dari yang pertama. Ambil lima barang dari delapan pesanan Sabtu itu. Misalkan tim katalog ingin mencatat daya tahan baterai earphone, diameter wajan, isi toples, tebal matras, dan jumlah halaman buku. Di <code>app.products</code> belum ada kolom seperti itu, jadi nilainya di bab ini karangan. Kalau setiap isian menjadi satu kolom, hasilnya begini:</p>`,
        { tabel: `${KATALOG}
select nama, isian ->> 'baterai_jam' as baterai, isian ->> 'diameter_cm' as diameter, isian ->> 'volume_liter' as volume, isian ->> 'tebal_mm' as tebal, isian ->> 'halaman' as halaman
from katalog order by product_id`, judul: "Satu kolom untuk setiap isian", kolom: ["Barang", "Baterai (jam)", "Diameter (cm)", "Volume (liter)", "Tebal (mm)", "Halaman"] },
        `<p>Dari 25 kotak isian, hanya 5 yang terisi. Setiap jenis barang baru juga berarti mengubah tabel dulu, karena database relasional meminta bentuk tabel ditetapkan sebelum data masuk. Cara itu disebut <i>schema-on-write</i> (skema diperiksa saat menulis). Imbalannya besar: constraint dijaga, dan transaksi ACID bisa mencakup banyak baris dan banyak tabel.</p>
<p>Ada database yang memilih kompromi lain. Sebutannya <b>NoSQL</b>, yaitu database <b>nonrelasional</b>. Menurut panduan arsitektur Azure, database jenis ini dioptimalkan untuk skema yang fleksibel, <i>horizontal scale</i> (menambah kapasitas dengan menambah server, bukan memperbesar satu server), dan pola akses tertentu. Sebagai gantinya, sebagian sifat relasional dilonggarkan, misalnya kekakuan skema dan cakupan transaksi.</p>
<p>Panduan yang sama membagi database nonrelasional yang utama menjadi empat jenis:</p>
<div class="tw"><table class="t"><tr><th>Jenis</th><th>Bentuk data</th><th>Contoh produk</th><th>Kegunaan</th></tr>
<tr><td><b>Database dokumen</b></td><td>Dokumen, biasanya JSON, berisi nilai, list, dan objek bersarang. Dokumen sejenis dikumpulkan dalam <i>koleksi</i>, padanan tabel</td><td>MongoDB, Azure Cosmos DB for NoSQL</td><td>Katalog produk, manajemen konten, profil</td></tr>
<tr><td><b>Key-value store</b></td><td>Satu nilai per kunci unik, dibaca lewat kunci</td><td>Redis, Azure Managed Redis</td><td><i>Cache</i> (salinan cepat data yang sering dibaca), sesi, profil pengguna</td></tr>
<tr><td><b>Wide-column</b> (<i>column-family</i>)</td><td>Baris berkolom jarang, kolom dikelompokkan dalam <i>column family</i></td><td>Apache Cassandra, HBase</td><td>Data sensor perangkat IoT (<i>Internet of Things</i>), personalisasi</td></tr>
<tr><td><b>Database graf</b></td><td>Simpul (<i>node</i>) dan hubungan (<i>edge</i>), keduanya boleh membawa keterangan (<i>properti</i>)</td><td>Neo4j, ekstensi graf di SQL Server</td><td>Jejaring sosial, jaringan penipuan, rantai pasok</td></tr></table></div>
<p>Satu produk bisa mendukung lebih dari satu jenis (<i>multimodel</i>). Azure Cosmos DB, misalnya, punya API (antarmuka untuk program) untuk dokumen, MongoDB, Cassandra, Gremlin (graf), dan Table (key-value).</p>
<p>Katalog tadi cocok dengan baris pertama, keranjang dengan baris kedua. Kamu akan mencoba keduanya.</p>
<details class="lanjut"><summary>Seperti apa wide-column dan graf?</summary><p><b>Apache Cassandra</b> (wide-column) merancang tabel dari query. Ia tidak mendukung JOIN, jadi semua kolom yang dibutuhkan satu query dikumpulkan di satu tabel, dan data yang sama boleh disalin ke beberapa tabel. Contohnya tabel untuk pertanyaan "pesanan terbaru pelanggan X":</p>
<pre>CREATE TABLE pesanan_per_pelanggan (
    customer_id int,
    order_ts timestamp,
    order_id int,
    status text,
    PRIMARY KEY ((customer_id), order_ts, order_id)
) WITH CLUSTERING ORDER BY (order_ts DESC, order_id DESC);</pre>
<p>Bagian pertama <i>primary key</i>, yang ada di kurung dalam, adalah <b>kunci partisi</b>. Ia menentukan di partisi mana baris disimpan. Kolom sesudahnya disebut <b>kolom clustering</b>, yang mengurutkan baris di dalam partisi. Jadi semua pesanan satu pelanggan ada di satu tempat, sudah urut dari yang terbaru. <code>order_id</code> ikut di kunci supaya setiap pesanan punya kunci sendiri: di Cassandra, menulis kunci yang sudah ada menimpa baris lama tanpa pesan error, jadi tanpa itu dua pesanan pada detik yang sama tinggal satu.</p>
<p><b>Database graf</b> seperti Neo4j menyimpan simpul (misalnya Pelanggan dan Produk), hubungan bernama yang punya arah (misalnya MEMBELI), dan properti di keduanya. Bahasa query-nya bernama Cypher. Ia kuat untuk menelusuri hubungan berlapis, misalnya mencari akun-akun yang memakai alamat dan kartu yang sama.</p></details>`,
      ],
      cek: {
        q: "Layanan pelanggan ingin tahu akun mana saja yang terhubung lewat alamat atau kartu yang sama, sampai beberapa lapis. Jenis mana yang paling cocok?",
        opsi: [
          { t: "Database graf", benar: true, kenapa: "Pertanyaannya menelusuri hubungan demi hubungan, dan itu yang disimpan langsung oleh database graf." },
          { t: "Key-value store", kenapa: "Ia cepat kalau kamu sudah tahu kuncinya. Di sini justru hubungan antarakun yang sedang dicari." },
          { t: "Database dokumen", kenapa: "Dokumen enak untuk data yang dibaca utuh, bukan untuk melompat dari satu akun ke akun lain berlapis-lapis." },
        ],
      },
    },
    {
      title: "Bisakah satu kolom menampung isian yang berbeda-beda?",
      isi: [
        `<p>Bisa, dan kamu tidak perlu memasang apa pun. PostgreSQL punya tipe <b>jsonb</b>: satu kolom yang setiap barisnya berisi dokumen JSON sendiri. Di contoh ini kolomnya bernama <code>isian</code>, dan <code>::jsonb</code> mengubah teks menjadi dokumen.</p>`,
        { sql: `${KATALOG}
select nama,
       isian ->> 'warna' as warna,
       isian ->> 'halaman' as halaman
from katalog
order by product_id`, note: "<code>-&gt;&gt; 'warna'</code> berarti ambil nilai kunci <code>warna</code> sebagai teks. Toples dan buku tidak punya kunci itu, jadi hasilnya NULL, bukan error." },
        `<p>Ada dua operator pengambil. <code>-&gt;</code> mengembalikan jsonb, sedangkan <code>-&gt;&gt;</code> mengembalikan teks biasa. Kalau di dalam kurung siku JSON ada deretan nilai (larik), <code>-&gt; 0</code> mengambil elemen pertama, dan angka negatif menghitung dari belakang.</p>
<p>Untuk menyaring ada <code>@&gt;</code>, dibaca "memuat": benar kalau setiap kunci dan nilai di sebelah kanan ada di dokumen sebelah kiri. Operator <code>?</code> hanya bertanya apakah sebuah kunci ada.</p>`,
        { sql: `${KATALOG}
select nama,
       isian @> '{"warna": "hijau"}' as berwarna_hijau,
       isian ? 'halaman' as punya_halaman
from katalog
order by product_id`, note: "Wajan dan matras bernilai <code>true</code> di kolom pertama. Hanya buku yang punya kunci <code>halaman</code>." },
        `<p>Dua operator itu gampang tertukar. Ini yang terjadi kalau kamu memakai <code>-></code> di <code>WHERE</code>:</p>`,
        { sql: `${KATALOG}
select nama
from katalog
where isian -> 'warna' = 'hijau'`, galat: "22P02" },
        `<p><code>-&gt;</code> memberi jsonb, sehingga PostgreSQL membaca <code>'hijau'</code> di kanan sebagai teks JSON juga. Teks JSON harus berkutip ganda, jadi ditolak. Ganti dengan <code>-&gt;&gt;</code>, lalu hasilnya wajan dan matras.</p>
<h3>json atau jsonb?</h3>
<p>PostgreSQL punya dua tipe. <code>json</code> menyimpan salinan persis teks masukan, termasuk spasi, urutan kunci, dan kunci dobel, lalu mengurainya lagi setiap kali diolah. <code>jsonb</code> menyimpan bentuk biner yang sudah diurai: sedikit lebih lambat saat ditulis, jauh lebih cepat saat diolah. Dokumentasi PostgreSQL menyarankan jsonb untuk sebagian besar aplikasi.</p>`,
        { sql: `select '{"b": 1, "a": 2, "a": 3}'::json::text as sebagai_json,
       '{"b": 1, "a": 2, "a": 3}'::jsonb::text as sebagai_jsonb`, note: "jsonb tidak menyimpan urutan kunci, dan dari dua kunci <code>a</code> hanya nilai terakhir yang dipakai. Di halaman ini <code>::text</code> dipakai supaya isinya tampil di tabel hasil. Fungsi <code>jsonb_pretty()</code> juga mengubahnya menjadi teks, dengan baris yang menjorok supaya mudah dibaca." },
      ],
      cek: {
        q: "Kamu menulis <code>where isian -&gt;&gt; 'bahan' = 'kaca'</code> untuk kelima barang. Empat barang tidak punya kunci <code>bahan</code>. Apa yang terjadi?",
        opsi: [
          { t: "Keluar toples saja, tanpa error", benar: true, kenapa: "Kunci yang tidak ada menghasilkan NULL, dan baris bersyarat NULL tidak lolos WHERE." },
          { t: "Query gagal di barang pertama", kenapa: "Kunci yang hilang bukan error. Kamu hanya mendapat NULL." },
          { t: "Kelima barang ikut keluar", kenapa: "NULL tidak sama dengan 'kaca', jadi barang tanpa kunci itu tersaring." },
        ],
      },
      latihan: ["adv-02-06"],
    },
    {
      title: "Pesanan 104490: tiga barangnya disimpan di dalam atau di luar?",
      isi: [
        `<p>Tim aplikasi senang dengan katalognya, lalu bertanya soal pesanan. Di database relasional, pesanan 104490 tersebar di <code>app.orders</code>, <code>app.order_items</code>, dan <code>app.products</code>, lalu digabung dengan JOIN setiap kali ditampilkan. Database dokumen memakai prinsip lain. Dokumentasi MongoDB menulisnya begini: data yang diakses bersama sebaiknya disimpan bersama.</p>
<p>Coba susun sendiri dokumennya. <code>jsonb_build_object('kunci', nilai, ...)</code> membuat satu objek dari pasangan kunci dan nilai. <code>jsonb_agg(nilai order by ...)</code> mengumpulkan banyak baris menjadi satu larik. Tanpa ORDER BY di dalam kurungnya, urutan elemen tidak ditentukan.</p>`,
        { sql: `select jsonb_build_object(
  'order_id', o.order_id,
  'customer_id', o.customer_id,
  'voucher_code', o.voucher_code,
  'items', (select jsonb_agg(jsonb_build_object(
                     'product_name', p.product_name, 'qty', i.qty, 'unit_price', i.unit_price::int)
                   order by i.line_no)
            from app.order_items i
            join app.products p on p.product_id = i.product_id
            where i.order_id = o.order_id)
)::text as dokumen
from app.orders o
where o.order_id = 104490`, note: "Subquery mengumpulkan ketiga barang menjadi larik <code>items</code>, lalu larik itu ditaruh di dalam objek pesanan. Hasilnya satu baris: earphone, wajan, dan 3 toples ikut di dalamnya. <code>::int</code> membuang desimal ,00." },
        `<p>Di dokumen ini kamu baru saja mengambil dua keputusan.</p>
<ul><li>Barang ditaruh di dalam pesanan. Ini disebut <b>embed</b> (menyisipkan).</li>
<li>Pelanggan hanya ditulis nomornya, 784. Ini disebut <b>referensi</b>: data lengkapnya ada di tempat lain, mirip foreign key.</li></ul>
<p>MongoDB menyarankan embed untuk hubungan "punya" atau "berisi" yang dibaca bersama. Referensi dipakai kalau sisi anak sangat banyak, kalau data yang disisipkan bisa tumbuh tanpa batas, atau kalau sisi anak bisa berdiri sendiri. Cocokkan dengan data TokoKita:</p>
<ul><li><b>Barang pesanan: embed.</b> Selalu dibaca bersama pesanannya, dan sedikit: 1 sampai 5 baris per pesanan (12.007 pesanan, 28.495 baris barang).</li>
<li><b>Pelanggan: referensi.</b> Pelanggan tetap ada tanpa pesanan, dan bisa punya puluhan pesanan. Kalau datanya disalin ke setiap pesanan, satu kali pindah kota berarti mengubah puluhan dokumen.</li>
<li><b>Nama produk: pilihan.</b> Menyalinnya seperti di atas mempercepat tampilan. Tetapi dokumentasi MongoDB mengingatkan: kalau data salinan sering berubah, referensi bisa lebih baik.</li></ul>
<p>Jadi model dokumen tetap butuh desain, dan desainnya mengikuti cara aplikasi membaca data.</p>`,
      ],
      cek: {
        q: "Setiap barang punya ulasan pembeli, dan barang laris bisa mengumpulkan puluhan ribu ulasan. Di mana ulasan disimpan?",
        opsi: [
          { t: "Di koleksi sendiri, dengan nomor barangnya", benar: true, kenapa: "Ulasan sangat banyak dan terus bertambah, dua alasan untuk memakai referensi. Koleksi adalah kumpulan dokumen, padanan tabel." },
          { t: "Disisipkan di dalam dokumen barang itu", kenapa: "Dokumen barang akan tumbuh tanpa batas, dan setiap orang yang membuka barang ikut mengangkut semua ulasan." },
          { t: "Disalin ke setiap dokumen pesanan", kenapa: "Ulasan ditulis tentang barang, bukan bagian dari pesanan. Menyalinnya membuat banyak salinan yang harus dirawat." },
        ],
      },
      latihan: ["adv-02-02", "adv-02-08", "adv-02-09"],
    },
    {
      title: "Pesanan mana saja yang berisi Buku Belajar SQL?",
      isi: [
        `<p>Buku itu bernomor produk 137, dan sekarang ia tersembunyi di dalam larik <code>items</code>. Ini isi larik kedelapan pesanan Sabtu itu, diringkas menjadi nomor produknya saja:</p>`,
        { tabel: "select order_id, string_agg(product_id::text, ', ' order by line_no) as produk from app.order_items where order_id between 104487 and 104494 group by order_id order by order_id", judul: "Nomor produk di setiap pesanan", kolom: ["Pesanan", "Produk di dalam items"], sorot: [3, 8] },
        `<p>Dua pesanan: 104489 dan 104494. <code>@&gt;</code> bisa mencari ke dalam larik. Tulis potongan dokumen yang kamu cari, dan kunci lain di barang itu boleh ada. Contoh di bawah membaca tabel bantu <code>latihan.delapan_dok</code>, satu dokumen per pesanan di kolom <code>doc</code>, yang dibuat otomatis.</p>`,
        { setup: DELAPAN, sql: `select order_id
from latihan.delapan_dok
where doc @> '{"items": [{"product_id": 137}]}'
order by order_id`, note: "Hasilnya sama dengan hitungan mata." },
        `<p>Cocok, jadi pakai cara yang sama untuk sebulan penuh. Tabel <code>latihan.pesanan_dok</code> berisi 590 pesanan Oktober 2025. Kuncinya <code>order_id</code>, <code>customer_id</code>, <code>channel</code>, <code>status</code>, <code>voucher_code</code>, dan <code>items</code> (setiap barang berisi <code>line_no</code>, <code>product_id</code>, <code>qty</code>, <code>unit_price</code>, <code>discount</code>).</p>`,
        { setup: DOK, sql: `select count(*) as dokumen,
       count(*) filter (where doc @> '{"items": [{"product_id": 74}]}') as berisi_produk_74,
       count(*) filter (where doc ->> 'voucher_code' is null) as tanpa_voucher,
       count(*) filter (where doc ? 'voucher_code') as punya_kunci_voucher
from latihan.pesanan_dok`, note: "52 dokumen berisi produk 74. Ada 500 pesanan tanpa voucher, tetapi semua 590 dokumen tetap punya kunci <code>voucher_code</code>." },
        `<p>Dua angka terakhir menunjukkan beda yang sering terlewat. Di pesanan tanpa voucher, kuncinya ada dan nilainya JSON <code>null</code>. Kunci yang tidak ada sama sekali juga menghasilkan NULL lewat <code>-&gt;&gt;</code>. Kalau bedanya penting, pakai <code>?</code> atau <code>jsonb_typeof()</code>. Untuk pencarian di banyak dokumen, kolom jsonb bisa diberi index jenis GIN, yang dirancang untuk mencari kunci atau pasangan kunci dan nilai.</p>
<h3>Menghitung isi larik</h3>
<p>Berapa barang terjual per channel? <code>@&gt;</code> hanya menjawab ada atau tidak. Untuk menjumlahkan, larik dibongkar dulu dengan <code>jsonb_array_elements(larik)</code>: satu baris untuk setiap elemen. Fungsi ini ditulis di FROM dan boleh memakai kolom tabel yang disebut sebelumnya. Coba di satu pesanan:</p>`,
        { setup: DELAPAN, sql: `select d.order_id, (b ->> 'product_id')::int as produk, (b ->> 'qty')::int as qty
from latihan.delapan_dok d
cross join jsonb_array_elements(d.doc -> 'items') as b
where d.order_id = 104490
order by produk`, note: "Satu dokumen menjadi tiga baris, sama seperti JOIN ke <code>app.order_items</code>. <code>-&gt;&gt;</code> memberi teks, jadi diubah dengan <code>::int</code>." },
        { setup: DOK, sql: `select d.doc ->> 'channel' as channel,
       sum((b ->> 'qty')::int) as total_qty
from latihan.pesanan_dok d
cross join jsonb_array_elements(d.doc -> 'items') as b
group by d.doc ->> 'channel'
order by channel`, note: "Totalnya 1.924 barang, sama dengan <code>sum(qty)</code> dari <code>app.order_items</code> untuk pesanan Oktober 2025." },
      ],
      cek: {
        q: "Kamu membongkar <code>items</code> dengan <code>jsonb_array_elements</code>, lalu menjalankan <code>count(*)</code>. Apa yang sebenarnya terhitung?",
        opsi: [
          { t: "Baris barang di semua pesanan", benar: true, kenapa: "Sesudah dibongkar, satu baris mewakili satu barang di satu pesanan." },
          { t: "Pesanan yang ada di tabel", kenapa: "Itu hitungan sebelum dibongkar. Pesanan berisi tiga barang sekarang muncul tiga kali." },
          { t: "Jumlah unit yang terjual", kenapa: "Unit ada di <code>qty</code>. Tiga toples dalam satu baris tetap dihitung satu oleh count." },
        ],
      },
      latihan: ["adv-02-04", "adv-02-05", "adv-02-07"],
    },
    {
      title: "Aplikasi diperbarui, dan ongkirnya tidak bisa dijumlahkan",
      isi: [
        `<p>Sekarang giliranmu sebagai data engineer: dokumen dari aplikasi harus dimuat ke gudang data. Dokumentasi MongoDB menyebut bahwa secara bawaan, dokumen di satu koleksi tidak wajib punya kunci atau tipe yang sama. Inilah <b>skema fleksibel</b>. Kunci baru bisa muncul tanpa mengubah dokumen lama. Aturan bisa dipasang lewat <i>schema validation</i> (validasi skema), tetapi itu pilihan.</p>
<p>Lima dokumen buatan ini (bukan data TokoKita) meniru yang bisa kamu terima. <code>set()</code> mengumpulkan tipe apa saja yang pernah dipakai setiap kunci.</p>`,
        { lang: "py", code: `import json
import pandas as pd

${KIRIMAN}
dokumen = [json.loads(baris) for baris in kiriman]

jenis = {}
for d in dokumen:
    for kunci in d:
        if kunci not in jenis:
            jenis[kunci] = set()
        jenis[kunci].add(type(d[kunci]).__name__)
for kunci in sorted(jenis):
    print(kunci, sorted(jenis[kunci]))

df = pd.json_normalize(dokumen)
print(list(df.columns))
print(df[["order_id", "status", "state", "shipping_fee"]])
print(df["shipping_fee"].dtype)`, note: "<code>shipping_fee</code> punya tiga tipe: int, str, dan NoneType (dari JSON null). Di tabel pandas, teks <code>\"18000\"</code> tercetak sama persis dengan angka. Tipe kolomnya object (campuran), jadi menjumlahkannya tanpa dibersihkan akan gagal atau salah." },
        `<p>Satu keluaran itu memuat empat masalah yang perlu kamu cari di setiap kiriman: <b>kunci hilang</b> (200003), <b>tipe berubah</b> (200002), <b>nama kunci berubah</b> (<code>status</code> menjadi <code>state</code> di 200004), dan <b>struktur bersarang</b> (<code>voucher</code>, yang menjadi kolom <code>voucher.code</code>). Periksa <b>seluruh</b> dokumen, bukan beberapa contoh.</p>
<h3>Larik tidak rata sendiri</h3>
<p><code>pd.json_normalize</code> mengubah list dict menjadi DataFrame, dan objek bersarang menjadi kolom bertitik (pemisahnya bisa diganti dengan <code>sep</code>). Larik seperti <code>items</code> dibiarkan utuh, kecuali kamu memberi dua argumen: <code>record_path="items"</code> menjadikan setiap elemen satu baris, dan <code>meta=[...]</code> menyalin kunci dokumen induk ke setiap baris. Kunci bersarang ditulis sebagai list. Contohnya tiga dokumen pesanan dalam satu teks <code>respons</code>:</p>`,
        { lang: "py", siap: "variabel <code>respons</code>, teks JSON berisi tiga dokumen pesanan", setup: RESPONS, code: `import json
import pandas as pd

dokumen = json.loads(respons)
kepala = pd.json_normalize(dokumen)
print(list(kepala.columns))

barang = pd.json_normalize(dokumen, record_path="items", meta=["order_id", ["pelanggan", "channel"]])
print(barang[["order_id", "line_no", "product_id", "qty", "pelanggan.channel"]])
print(barang["order_id"].dtype)
barang["order_id"] = barang["order_id"].astype(int)
print((barang["qty"] * barang["unit_price"] - barang["discount"]).sum())`, note: "Tiga dokumen menjadi 8 baris, grain yang sama dengan <code>app.order_items</code>. Kolom dari <code>meta</code> bertipe object di pandas 3.0.2 ini, jadi ubah dengan <code>astype(int)</code>. Totalnya 1.034.000 rupiah." },
        `<p>Kalau kunci di <code>meta</code> tidak selalu ada, fungsi itu memberi KeyError. Argumen <code>errors="ignore"</code> mengabaikannya.</p>
<p>Data Cosmos DB juga bisa disalin terus-menerus ke Microsoft Fabric, namanya <b>mirroring</b>. Menurut dokumentasinya, kunci baru menjadi kolom baru, kunci yang hilang menjadi null, kunci yang diganti namanya menyisakan dua kolom (lama dan baru), dan tipe yang tidak bisa diubah menjadi null. Data bersarang tampil sebagai teks JSON. Di T-SQL, fungsi <code>OPENJSON</code> mengubah teks itu menjadi baris dan kolom.</p>`,
      ],
      cek: {
        q: "Kamu memeriksa 100 dokumen pertama dari satu juta. Semuanya punya <code>shipping_fee</code> berupa angka. Apa langkahmu?",
        opsi: [
          { t: "Periksa tipe dan kunci di seluruh dokumen", benar: true, kenapa: "Perubahan skema biasanya datang bersama versi aplikasi baru, yang bisa jadi tidak ada di awal data." },
          { t: "Muat saja, 100 dokumen sudah mewakili", kenapa: "Satu teks \"18000\" di antara sisanya sudah cukup untuk membuat total ongkir gagal atau salah." },
          { t: "Ubah semua nilai kosong menjadi nol", kenapa: "Ongkir nol berarti gratis, sedangkan kosong berarti tidak diketahui. Ini juga tidak membetulkan teks atau kunci yang berganti nama." },
        ],
      },
      latihan: ["adv-02-11", "adv-02-10", "adv-02-15"],
    },
    {
      title: "Coba di MongoDB sungguhan",
      isi: [
        `<p>Tim aplikasi memilih MongoDB untuk katalog. Jalankan dengan Docker, di laptop atau di codespace (<a href="#tools-03/4">bab 25</a>). Kalau belum ada, baca saja: bagian sesudahnya tidak bergantung pada latihan ini.</p>
<p>Image resminya bernama <code>mongo</code>, dan tag <code>9.0.8</code> adalah versi yang ditunjuk <code>latest</code> saat bab ini ditulis. Server mendengarkan di port 27017 dan menyimpan data di <code>/data/db</code>, jadi volume dipasang di folder itu. Image ini sudah membawa <code>mongosh</code>, program baris perintah MongoDB.</p>`,
        { lang: "shell", code: `docker run -d --name latihan-mongo -v latihan-mongodata:/data/db mongo:9.0.8
docker exec latihan-mongo mongosh --quiet --eval "db.runCommand({ ping: 1 })"`, note: "Tunggu beberapa detik setelah baris pertama. <code>--eval</code> menjalankan satu perintah JavaScript lalu mencetak hasilnya, dan <code>--quiet</code> melewati pesan pembuka. <code>{ ok: 1 }</code> berarti server siap." },
        `<p>Sekarang simpan earphone tadi. Kata sesudah <code>mongosh</code> adalah nama database.</p>`,
        { lang: "shell", code: `docker exec latihan-mongo mongosh tokokita --quiet --eval "db.katalog.insertOne({ _id: 1, nama: 'Earphone Bluetooth Satria Biru', baterai_jam: 20 })"`, keluaran: "{ acknowledged: true, insertedId: 1 }", note: "Koleksi <code>katalog</code> dibuat otomatis, tanpa CREATE TABLE. Kalau <code>_id</code> tidak diisi, MongoDB membuat ObjectId (nomor unik buatannya). <code>_id</code> yang sudah dipakai ditolak dengan error berkode E11000." },
        `<p>Untuk mencari ke dalam larik, MongoDB memakai nama bertitik (<i>dot notation</i>). <code>db.pesanan.countDocuments({ 'items.product_id': 82 })</code> menghitung dokumen yang larik <code>items</code>-nya punya <b>setidaknya satu</b> barang bernomor 82. Itu padanan <code>@&gt;</code> yang tadi kamu pakai.</p>
<p>Latihan ini tidak membuka port ke laptop, semuanya lewat <code>docker exec</code>. Di server sungguhan, variabel <code>MONGO_INITDB_ROOT_USERNAME</code> dan <code>MONGO_INITDB_ROOT_PASSWORD</code> membuat pengguna root (semua hak) di database admin dan menyalakan autentikasi, tetapi hanya saat volume masih kosong.</p>`,
        { lang: "shell", code: `docker rm -f latihan-mongo
docker volume rm latihan-mongodata`, note: "Jalankan sesudah semua soal MongoDB selesai. Container dihapus, lalu volume beserta datanya." },
      ],
      cek: {
        q: "Kamu menjalankan perintah <code>insertOne</code> untuk earphone dua kali. Apa yang terjadi pada yang kedua?",
        opsi: [
          { t: "Ditolak karena <code>_id</code> 1 sudah ada", benar: true, kenapa: "<code>_id</code> harus unik di satu koleksi, dan error-nya berkode E11000." },
          { t: "Tersimpan sebagai dokumen kedua", kenapa: "Itu terjadi kalau <code>_id</code> tidak diisi, karena MongoDB membuat nomor baru setiap kali." },
          { t: "Menimpa dokumen yang pertama", kenapa: "insertOne hanya menambah. Ia tidak mengganti dokumen yang sudah ada." },
        ],
      },
      latihan: ["adv-02-12", "adv-02-13"],
    },
    {
      title: "Keranjang pelanggan 322 harus muncul seketika",
      isi: [
        `<p>Tinggal potongan kedua dari permintaan tadi. Keranjang selalu diambil dengan satu cara, lewat nomor pelanggannya, dan tidak perlu disimpan selamanya. Itu pekerjaan <b>Redis</b>, yang menyimpan data di memori dan diakses lewat kunci. Dokumentasinya menyebut Redis bisa dipakai sebagai database, cache, mesin <i>streaming</i>, dan perantara pesan.</p>
<p>Image resminya <code>redis</code>, tag <code>8.12.0</code> (yang ditunjuk <code>latest</code> saat bab ini ditulis), dan datanya disimpan di <code>/data</code>. Halaman image mengingatkan bahwa mode perlindungan mati secara bawaan, sehingga port yang dibuka dengan <code>-p</code> bisa diakses tanpa password. Karena itu latihan ini tidak membuka port.</p>`,
        { lang: "shell", code: `docker run -d --name latihan-redis redis:8.12.0`, note: "Yang tercetak adalah id container yang panjang. Soal di bawah memulai dari perintah yang sama, jadi kalau container ini sudah jalan, lewati baris pertamanya." },
        { lang: "shell", code: `docker exec latihan-redis redis-cli PING
docker exec latihan-redis redis-cli SET keranjang:322 3 EX 600
docker exec latihan-redis redis-cli GET keranjang:322
docker exec latihan-redis redis-cli TTL keranjang:322`, keluaran: "PONG\nOK\n3\n600", note: "PING memastikan server menjawab. SET menyimpan nilai 3 di kunci <code>keranjang:322</code> dan <code>EX 600</code> menghapusnya setelah 600 detik. GET membaca nilainya, TTL memberi sisa umur dalam detik." },
        `<p>Nama kunci biasanya diberi awalan dengan titik dua, seperti <code>keranjang:322</code>. SET menimpa nilai lama. Dengan opsi <code>NX</code>, ia hanya menyimpan kalau kunci belum ada. Batas umur dihitung sejak SET, dan GET tidak memperpanjangnya. Untuk memulai hitungannya lagi, misalnya setiap kali keranjang dibuka, jalankan <code>EXPIRE keranjang:322 600</code>. TTL menjawab -1 kalau kunci tidak punya batas waktu dan -2 kalau kuncinya tidak ada.</p>
<p>Nilai paling dasar di Redis adalah <i>string</i> (deretan byte, maksimal 512 MB). Ada juga <i>hash</i> (pasangan field dan nilai, mirip dict), list, dan set.</p>
<p>Data di memori tetap bisa disimpan ke disk. Secara bawaan Redis memotret datanya berkala ke berkas <code>dump.rdb</code> (disebut RDB). Seberapa sering tergantung banyaknya perubahan: bawaannya tiap 1 jam kalau ada minimal 1 perubahan, 5 menit kalau minimal 100, dan 1 menit kalau minimal 10.000. Jadi di server yang sepi, perubahan sampai sekitar satu jam terakhir bisa hilang kalau server mati mendadak. Pilihan lain, AOF, mencatat setiap tulisan. Karena itu jangan jadikan Redis satu-satunya tempat data yang tidak boleh hilang, misalnya pembayaran.</p>
<p>Keluaran di atas tidak menulis <code>(integer)</code> di depan angka, karena <code>redis-cli</code> mencetak nilai mentah saat keluarannya bukan ke terminal, misalnya lewat <code>docker exec</code> tanpa <code>-t</code>.</p>`,
        { lang: "shell", code: `docker rm -f latihan-redis`, note: "Jalankan sesudah soal Redis selesai." },
      ],
      cek: {
        q: "Pelanggan meninggalkan keranjangnya 20 menit, padahal kuncinya disimpan dengan <code>EX 600</code>. Apa jawaban <code>GET</code>?",
        opsi: [
          { t: "Kosong, karena kuncinya sudah dihapus", benar: true, kenapa: "600 detik adalah 10 menit. Sesudah itu Redis membuang kuncinya sendiri." },
          { t: "Angka 3, sampai ada yang menghapusnya", kenapa: "Itu berlaku untuk kunci tanpa batas waktu, yang TTL-nya -1." },
          { t: "Angka -2, tanda kunci tidak ada", kenapa: "-2 adalah jawaban TTL, bukan GET." },
        ],
      },
      latihan: ["adv-02-01", "adv-02-14"],
    },
{
      title: "Tim AWS bertanya: bisakah keranjang dan pesanan disimpan di DynamoDB?",
      topik: "DynamoDB, partition key, sort key",
      isi: [
        `<p>Satu tim memakai AWS (layanan cloud milik Amazon) dan tidak mau mengurus server sendiri. Layanan mereka <b>Amazon DynamoDB</b>, database key-value dan dokumen yang dikelola AWS. Datanya disimpan sebagai <i>item</i> (padanan baris) di <i>table</i>, dan setiap item berisi <i>attribute</i> (padanan kolom). Di luar kunci utamanya, tidak ada skema yang harus ditetapkan.</p>
<p>Kunci utamanya dua pilihan. <b>Partition key</b> saja, atau partition key ditambah <b>sort key</b>. Partition key menentukan tempat simpan. Item dengan partition key sama disimpan berdampingan, urut menurut sort key. Untuk "pesanan milik pelanggan", partition key-nya <code>customer_id</code> dan sort key-nya <code>order_ts</code>.</p>
<p>Membacanya dengan <b>Query</b>, yang menyebut partition key. Ada juga <b>Scan</b>, yang membaca seluruh tabel lalu menyaring. Scan jauh lebih mahal, jadi rancang tabel supaya pertanyaan rutin bisa dijawab Query.</p>`,
        { lang: "shell", code: `aws dynamodb query \`
    --table-name pesanan_pelanggan \`
    --key-condition-expression "customer_id = :c" \`
    --expression-attribute-values file://nilai.json`, note: "Hanya dibaca: butuh akun AWS dan AWS CLI. <code>:c</code> adalah tempat nilai, dan isinya diambil dari berkas." },
        { lang: "file", filename: "nilai.json", code: `{":c": {"N": "322"}}`, note: "Setiap nilai diberi tanda tipe. <code>N</code> berarti angka, ditulis di dalam kutip." },
        `<p>Batas yang perlu diingat: satu item paling besar 400 KB, termasuk nama attribute-nya. Secara bawaan pembacaan bersifat <i>eventually consistent</i> (bisa sesaat melihat nilai lama). Meminta pembacaan kuat dengan <code>ConsistentRead</code> bisa, dengan biaya baca dua kali lipat, dan tidak berlaku di global secondary index (index tambahan dengan kunci yang berbeda).</p>
<p><b>Pakai</b> kalau pola bacanya sudah pasti lewat kunci dan trafiknya besar. <b>Jangan pakai</b> kalau pertanyaannya sering berubah-ubah, butuh JOIN, atau analisis seluruh data. Untuk analisis, muat datanya ke gudang data.</p>`,
      ],
      cek: {
        q: "Laporan harian butuh semua pesanan berstatus cancelled dari tabel yang partition key-nya <code>customer_id</code>. Apa yang terjadi kalau dijalankan langsung di DynamoDB?",
        opsi: [
          { t: "Seluruh tabel dipindai, mahal dan lambat", benar: true, kenapa: "Tanpa nilai partition key tidak bisa memakai Query, sehingga semua item dibaca." },
          { t: "Query biasa, karena status tersimpan", kenapa: "Query harus menyebut partition key. Status bukan kunci di tabel ini." },
          { t: "Ditolak, karena status tidak ada di skema", kenapa: "Attribute di luar kunci boleh ada tanpa dideklarasikan." },
        ],
      },
      latihan: ["adv-02-17"],
    },
    {
      title: "Tiga pesanan terbaru pelanggan 322, dari jutaan baris",
      topik: "Apache Cassandra, partition key, kolom clustering, ALLOW FILTERING",
      isi: [
        `<p>Halaman "riwayat pesanan" dibuka terus-menerus, dan selalu dengan pertanyaan yang sama: tiga pesanan terbaru milik satu pelanggan. Di PostgreSQL jawabannya begini:</p>`,
        { sql: `select order_id, order_ts, status
from app.orders
where customer_id = 322
order by order_ts desc
limit 3`, note: "Pelanggan 322 punya 23 pesanan. Yang tampil tiga terbaru." },
        `<p><b>Apache Cassandra</b> (wide-column) dibuat untuk pertanyaan seperti itu pada data yang sangat besar, di banyak server. Tabelnya dirancang dari pertanyaannya: partition key <code>customer_id</code>, lalu kolom clustering <code>order_ts</code> dan <code>order_id</code> yang menurun. Sintaks tabelnya ada di halaman pertama bab ini. Dengan rancangan itu, semua pesanan pelanggan 322 ada di satu tempat dan sudah urut.</p>`,
        { lang: "file", filename: "riwayat.cql", code: `SELECT order_id, order_ts, status
FROM pesanan_per_pelanggan
WHERE customer_id = 322
LIMIT 3;`, note: "Hanya dibaca. CQL adalah bahasa query Cassandra, mirip SQL." },
        `<p>Miripnya berhenti di sana. CQL tidak punya JOIN dan subquery. Partition key disebut dengan <code>=</code> atau <code>IN</code>. Kalau kamu menyaring kolom lain tanpa partition key, Cassandra menolak, kecuali kolom itu diberi index atau kamu menambahkan <code>ALLOW FILTERING</code>, yang berarti "pindai semuanya" dan waktunya sulit diperkirakan.</p>
<p>Kalau ada pertanyaan kedua, misalnya "pesanan per status", kamu membuat tabel kedua berisi salinan datanya. Dokumentasinya juga menyarankan menjaga partisi tidak terlalu besar: di bawah 100.000 nilai dan 100 MB.</p>
<p><b>Pakai</b> untuk tulisan yang sangat banyak dan pertanyaan yang sudah pasti, misalnya data sensor atau riwayat per pengguna. <b>Jangan pakai</b> kalau butuh JOIN, transaksi lintas banyak entitas, atau pertanyaan yang belum diketahui.</p>`,
      ],
      cek: {
        q: "Query <code>SELECT * FROM pesanan_per_pelanggan WHERE status = 'returned'</code> ditolak. Apa cara yang paling sehat kalau pertanyaan ini rutin?",
        opsi: [
          { t: "Buat tabel lain yang dirancang untuk status", benar: true, kenapa: "Di Cassandra satu pola pertanyaan biasanya mendapat tabelnya sendiri." },
          { t: "Tambahkan ALLOW FILTERING di aplikasi", kenapa: "Query jalan, tetapi memindai semua partisi dan waktunya sulit diperkirakan." },
          { t: "Gabungkan dengan tabel status lewat JOIN", kenapa: "CQL tidak mendukung JOIN, jadi cara ini tidak bisa ditulis sama sekali." },
        ],
      },
      latihan: ["adv-02-18"],
    },
    {
      title: "Pembeli Buku Belajar SQL itu juga membeli apa?",
      topik: "Neo4j, Cypher, node, relationship",
      isi: [
        `<p>Tim pemasaran ingin saran "pelanggan seperti kamu juga membeli". Pertanyaannya berupa lompatan: dari satu buku ke pembelinya, lalu dari pembelinya ke barang lain. Di SQL, setiap lompatan adalah JOIN lagi.</p>
<p><b>Neo4j</b> menyimpan hubungan itu langsung. Benda disebut <b>node</b> (simpul) dengan label, misalnya <code>:Pelanggan</code>. Hubungan disebut <b>relationship</b>, punya satu jenis dan arah. Keduanya boleh membawa properti. Bahasanya <b>Cypher</b>, yang menggambar pola: node dalam kurung, hubungan dalam kurung siku dengan panah.</p>`,
        { lang: "file", filename: "beli.cypher", code: `CREATE (p:Pelanggan {id: 974})-[:MEMBELI]->(b:Produk {id: 137});

MATCH (:Produk {id: 137})<-[:MEMBELI]-(p:Pelanggan)-[:MEMBELI]->(lain:Produk)
RETURN lain.id, count(p) AS pembeli
ORDER BY pembeli DESC;`, note: "Hanya dibaca. Perintah pertama membuat dua node dan satu hubungan. Yang kedua membaca pola: siapa membeli buku 137, lalu apa lagi yang ia beli." },
        `<p>Cocokkan dengan data. Dari delapan pesanan Sabtu itu, buku 137 dibeli pelanggan 1039 dan 974. Di PostgreSQL, barang lain yang dibeli <b>keduanya</b> sepanjang riwayat:</p>`,
        { sql: `select i.product_id, count(distinct o.customer_id) as pembeli
from app.orders as o
join app.order_items as i on i.order_id = o.order_id
where o.customer_id in (974, 1039) and i.product_id <> 137
group by i.product_id
having count(distinct o.customer_id) = 2
order by i.product_id`, note: "Daftar ini barang yang sama-sama pernah dibeli dua orang itu." },
        `<p><b>Pakai</b> database graf kalau pertanyaannya menelusuri hubungan berlapis, misalnya jaringan penipuan atau rekomendasi. <b>Jangan pakai</b> untuk menjumlahkan omzet seluruh toko atau sekadar membaca satu baris lewat kuncinya. Itu pekerjaan database lain.</p>`,
      ],
      cek: {
        q: "Laporan omzet bulanan seluruh toko sebaiknya dikerjakan di mana?",
        opsi: [
          { t: "Di gudang data, karena itu penjumlahan", benar: true, kenapa: "Tidak ada hubungan berlapis yang ditelusuri, hanya banyak baris yang dijumlahkan." },
          { t: "Di Neo4j, karena pesanan punya pelanggan", kenapa: "Punya hubungan tidak berarti pertanyaannya menelusuri hubungan." },
          { t: "Di Redis, karena paling cepat membaca", kenapa: "Cepat untuk satu kunci, bukan untuk menjumlahkan semua pesanan." },
        ],
      },
      latihan: ["adv-02-19"],
    },
    {
      title: "Pelanggan mengetik \"sapu sinar\". Barang mana yang muncul?",
      topik: "Elasticsearch, inverted index, match query",
      isi: [
        `<p>Kotak pencarian toko dibuat dengan <code>ILIKE '%sapu sinar%'</code>, dan hasilnya sering kosong kalau urutan katanya berbeda. Pencarian teks bekerja dengan cara lain: lebih dulu dibuat daftar "kata ini muncul di barang mana saja". Daftar itu disebut <b>inverted index</b> (index terbalik). Buat sendiri versi kecilnya:</p>`,
        { lang: "py", code: `import csv

index = {}
with open("/data/app/products.csv", encoding="utf-8", newline="") as f:
    for p in csv.DictReader(f):
        for kata in p["product_name"].lower().split():
            index.setdefault(kata, set()).add(int(p["product_id"]))

print("lantai:", sorted(index["lantai"]))
keduanya = index["sapu"] & index["sinar"]
salah_satu = index["sapu"] | index["sinar"]
print("sapu DAN sinar:", sorted(keduanya))
print("sapu ATAU sinar:", len(salah_satu), "barang")`, note: "Mencari sebuah kata cukup membuka satu entri, tanpa membaca semua nama barang. <code>&amp;</code> mengambil yang ada di kedua himpunan, <code>|</code> yang ada di salah satunya." },
        `<p><b>Elasticsearch</b> adalah mesin pencari yang memakai cara itu. Satu kumpulan data di sana disebut <b>index</b> (beda arti dengan index database), dan isinya dokumen JSON. Query <code>match</code> memecah teks pencarian menjadi kata, lalu secara bawaan memakai aturan ATAU. Dengan <code>operator: and</code>, semua kata harus ada.</p>`,
        { lang: "file", filename: "cari.txt", code: `GET /produk/_search
{
  "query": {
    "match": {
      "nama": { "query": "sapu sinar", "operator": "and" }
    }
  }
}`, note: "Hanya dibaca. Ini permintaan ke server Elasticsearch: cari di index produk, field nama." },
        `<p>Dokumen baru baru bisa dicari sesudah sekitar 1 detik, karena index diperbarui berkala. Itu yang disebut <i>near real-time</i>. Hasil pencarian diurutkan menurut kecocokan.</p>
<p><b>Pakai</b> untuk pencarian teks, saran pencarian, dan menelusuri log. <b>Jangan pakai</b> sebagai catatan utama transaksi atau untuk menggabung banyak tabel. Data aslinya tetap di database utama, lalu disalin ke mesin pencari.</p>`,
      ],
      cek: {
        q: "Query match \"sapu sinar\" tanpa <code>operator</code> mengembalikan banyak barang merek Sinar yang bukan sapu. Kenapa?",
        opsi: [
          { t: "Bawaannya cukup salah satu kata cocok", benar: true, kenapa: "Operator bawaan match adalah OR." },
          { t: "Index-nya belum diperbarui", kenapa: "Itu membuat barang baru belum muncul, bukan barang yang salah ikut muncul." },
          { t: "Elasticsearch tidak bisa membaca dua kata", kenapa: "Teksnya dipecah menjadi kata, dan keduanya dicari." },
        ],
      },
      latihan: ["adv-02-20"],
    },
    {
      title: "Satu server tidak cukup. Pesanan dibagi bagaimana?",
      topik: "sharding, shard key, hot partition",
      isi: [
        `<p>Andaikan pesanan TokoKita tumbuh seribu kali lipat. Data harus dibagi ke beberapa server. Membagi baris ke beberapa server disebut <b>sharding</b>, setiap server pemegang bagian disebut <b>shard</b>, dan kolom yang menentukan bagian mana disebut <b>shard key</b> (di DynamoDB dan Cosmos DB disebut partition key).</p>
<p>Coba sharding ke tiga shard dengan <code>customer_id</code>: nomor shard adalah sisa bagi nomor pelanggan dengan 3.</p>`,
        { sql: `select customer_id % 3 as shard, count(*) as pesanan
from app.orders
group by 1
order by 1`, note: "Tiga shard berisi 3.957, 3.920, dan 4.130 pesanan. Rata, karena pelanggannya banyak." },
        `<p>Sekarang pakai <code>channel</code> sebagai shard key. Nilainya cuma tiga, dan android saja sudah 5.426 dari 12.007 pesanan. Satu server jadi jauh lebih sibuk. Shard yang kebanjiran disebut <i>hot partition</i> (bagian panas), dan menambah server tidak menolong karena satu nilai tidak bisa dibelah.</p>
<div class="tw"><table class="t"><tr><th>Periksa calon shard key</th><th>Kenapa</th></tr>
<tr><td>Nilainya banyak</td><td>Nilai yang sedikit membatasi jumlah bagian</td></tr>
<tr><td>Tidak didominasi satu nilai</td><td>Nilai yang sering muncul menumpuk di satu server</td></tr>
<tr><td>Tidak terus naik</td><td>Tanggal atau nomor urut membuat semua tulisan baru masuk server yang sama. Pilihan lain: shard dari hash nilainya</td></tr>
<tr><td>Dipakai di pertanyaan rutin</td><td>Pada sharding, permintaan tanpa shard key dikirim ke semua shard (<i>scatter-gather</i>)</td></tr></table></div>
<p>Di MongoDB, program perantara bernama <code>mongos</code> mengarahkan query ke shard yang benar kalau shard key disebut. Di Azure Cosmos DB, satu nilai partition key paling banyak menyimpan 20 GB, dan nilainya tidak bisa diganti di tempat. Jadi pilih dengan hati-hati sejak awal.</p>`,
      ],
      cek: {
        q: "Pesanan di-shard menurut tanggal pesanan. Toko sedang ramai. Apa yang terjadi?",
        opsi: [
          { t: "Tulisan baru menumpuk di satu shard", benar: true, kenapa: "Tanggal terus naik, jadi semua pesanan hari ini jatuh ke bagian yang sama." },
          { t: "Tulisan terbagi rata ke semua shard", kenapa: "Yang rata adalah data lama, bukan tulisan yang sedang masuk." },
          { t: "Server menolak shard key bertipe tanggal", kenapa: "Tipenya boleh. Masalahnya pada arah nilainya yang selalu naik." },
        ],
      },
      latihan: ["adv-02-21"],
    },
    {
      title: "Kabel antara dua server putus. Penjualan diteruskan atau dihentikan?",
      topik: "CAP, partition tolerance",
      isi: [
        `<p>TokoKita menaruh salinan stok di dua server: Jakarta dan Surabaya. Stok toples tinggal 1. Lalu jaringan di antara keduanya putus. Pelanggan di Jakarta dan di Surabaya sama-sama menekan beli. Kedua server masih hidup, tetapi tidak bisa saling bertanya.</p>
<div class="tw"><table class="t"><tr><th>Pilihan</th><th>Yang terjadi pada toples terakhir</th><th>Harganya</th></tr>
<tr><td>Jaga angka tetap sama</td><td>Salah satu server menolak penjualan sampai tersambung lagi</td><td>Sebagian pelanggan tidak bisa membeli</td></tr>
<tr><td>Tetap melayani</td><td>Keduanya menjual, lalu stok tercatat minus satu</td><td>Satu pesanan harus dibatalkan dan diperbaiki</td></tr></table></div>
<p>Ini isi <b>teorema CAP</b>. Tiga hurufnya: <i>consistency</i> (semua orang melihat data yang sama pada saat yang sama), <i>availability</i> (setiap permintaan mendapat jawaban), dan <i>partition tolerance</i> (sistem tetap jalan walau sambungan antarserver putus). "Partition" di sini berarti jaringan terbelah, bukan partisi data.</p>
<p>Putusnya jaringan tidak bisa dicegah di sistem yang tersebar di banyak server. Jadi pilihan nyatanya ada saat itu terjadi: mengorbankan C (tetap melayani, disebut AP) atau A (menolak demi angka benar, disebut CP). Saat jaringan normal, keduanya bisa didapat sekaligus. Huruf C di sini juga beda dengan C di ACID, yang bicara soal aturan data tidak dilanggar.</p>
<p>Penggolongan produk sebagai CP atau AP hanya gambaran kasar, karena banyak database bisa diatur, misalnya tingkat konsistensi Cosmos DB di halaman berikut. Tanyakan per jenis data: stok dan pembayaran lebih aman menolak, sedangkan jumlah suka boleh tertinggal.</p>`,
      ],
      cek: {
        q: "Saat jaringan terbelah, halaman jumlah \"suka\" sebuah produk tetap menampilkan angka yang mungkin tertinggal. Pilihan apa yang diambil?",
        opsi: [
          { t: "Tetap tersedia, konsistensi dilonggarkan", benar: true, kenapa: "Pengguna tetap dijawab walau angkanya belum sama di semua server." },
          { t: "Konsisten, ketersediaan dikorbankan", kenapa: "Kalau begitu halaman menolak menjawab sampai jaringan pulih." },
          { t: "Keduanya penuh, tanpa ada yang dikorbankan", kenapa: "Selama jaringan terbelah, dua server tidak bisa memastikan angkanya sama sambil tetap melayani." },
        ],
      },
      latihan: ["adv-02-22"],
    },
    {
      title: "Ulasan baru belum muncul. Dan apa semua harus pindah?",
      isi: [
        `<p>Seorang pelanggan menulis ulasan, memuat ulang halaman, dan ulasannya belum ada. Database terdistribusi menyalin setiap tulisan ke beberapa <b>replika</b> (salinan di server lain) supaya tetap jalan saat satu server mati dan supaya dekat dengan pengguna. Salinan itu tidak sampai serentak. Jadi apa yang terlihat tergantung janji database-nya.</p>
<ul><li><b>Konsistensi kuat</b>: pembacaan selalu mengembalikan versi terbaru yang sudah di-commit (disimpan permanen). Bayarannya, menulis lebih lambat karena menunggu replika lain.</li>
<li><b>Eventual consistency</b>: replika akhirnya sama, tetapi pembacaan bisa mengembalikan nilai lama, bahkan lebih lama dari yang pernah dibaca sebelumnya. Cocok kalau urutan tidak penting, misalnya jumlah suka.</li></ul>
<p>Azure Cosmos DB menyediakan lima tingkat, dari yang terkuat:</p>
<ol><li><b>Strong</b>: selalu membaca tulisan terbaru yang sudah di-commit.</li>
<li><b>Bounded staleness</b>: ketertinggalan antarwilayah selalu di bawah batas yang kamu tentukan, yaitu K versi (jumlah perubahan) atau T detik.</li>
<li><b>Session</b>: di dalam satu sesi (satu rangkaian permintaan dari satu pengguna aplikasi), kamu selalu bisa membaca tulisanmu sendiri. Ini tingkat bawaan akun Cosmos DB, dan paling banyak dipakai.</li>
<li><b>Consistent prefix</b>: tulisan dalam satu transaksi selalu terlihat bersama, tidak pernah setengah.</li>
<li><b>Eventual</b>: tanpa jaminan urutan.</li></ol>
<p>Ini kena juga ke pipeline: ekstrak dari replika yang belum lengkap bisa melewatkan tulisan terbaru. Saat memakai watermark, ambil ulang rentang waktu yang sedikit tumpang-tindih, lalu buang baris dobel saat memuat.</p>
<h3>Apa semua harus pindah?</h3>
<p>Sesudah katalog dan keranjang berhasil, ada yang mengusulkan memindahkan semuanya. Panduan Azure memilih menurut kebutuhan:</p>
<div class="tw"><table class="t"><tr><th>Kebutuhan</th><th>Pilih</th></tr>
<tr><td>Transaksi ketat yang mencakup banyak entitas</td><td>Relasional</td></tr>
<tr><td>Bentuk data yang terus berubah, API berbasis JSON</td><td>Dokumen</td></tr>
<tr><td>Pembacaan per kunci yang sangat cepat, cache</td><td>Key-value</td></tr>
<tr><td>Data sensor berkolom banyak, jarang terisi, dan sering ditulis</td><td>Wide-column, atau database time series (khusus data berurutan waktu)</td></tr>
<tr><td>Penelusuran hubungan yang dalam</td><td>Graf</td></tr>
<tr><td>Mencari kata di dalam teks, hasil diurutkan menurut kecocokan</td><td>Mesin pencari, misalnya Elasticsearch</td></tr>
<tr><td>Analisis riwayat dalam jumlah besar</td><td>Analitik/OLAP</td></tr></table></div>
<p>Jadi pembayaran dan rekonsiliasi keuangan TokoKita tetap relasional, sedangkan katalog cocok menjadi dokumen. Panduan itu juga memberi tanda bahaya: kalau orang makin sering meminta gabungan data yang tidak direncanakan dari database dokumen, siapkan juga salinan relasional untuk dibaca.</p>
<p>Pilihannya tidak harus salah satu. PostgreSQL dengan jsonb dan SQL Server dengan fungsi JSON menyimpan kolom biasa dan dokumen di satu tabel. Untuk analisis, data NoSQL tetap dimuat ke gudang data atau lakehouse, misalnya lewat mirroring Cosmos DB ke OneLake.</p>`,
      ],
      cek: {
        q: "Akun Cosmos DB memakai tingkat bawaan. Pelanggan A menulis ulasan, dan pelanggan B membuka barang itu sedetik kemudian dari wilayah lain. Apa yang dijamin untuk B?",
        opsi: [
          { t: "B belum tentu melihat ulasan itu", benar: true, kenapa: "Jaminan membaca tulisan sendiri pada tingkat Session hanya berlaku di dalam sesi penulisnya, yaitu A." },
          { t: "B pasti langsung melihat ulasan itu", kenapa: "Itu janji tingkat Strong, yang bukan bawaan." },
          { t: "B melihatnya tepat setelah T detik", kenapa: "Batas K versi atau T detik milik Bounded staleness, bukan tingkat bawaan." },
        ],
      },
      latihan: ["adv-02-03"],
    },
  ],
  perintah: [
{ kelompok: "jsonb di PostgreSQL", bentuk: "doc -> 'kunci'", arti: "Nilai kunci sebagai jsonb. Membandingkannya dengan teks biasa gagal." },
    { bentuk: "doc ->> 'kunci'", arti: "Nilai kunci sebagai teks. Kunci yang tidak ada menghasilkan NULL." },
    { bentuk: "doc -> 'items' -> 1", arti: "Elemen kedua larik. Nomor mulai 0, angka negatif dari belakang." },
    { bentuk: "doc @> '{\"kunci\": nilai}'", arti: "True kalau dokumen memuat potongan itu, termasuk di dalam larik." },
    { bentuk: "doc ? 'kunci'", arti: "True kalau kuncinya ada, walaupun nilainya JSON null." },
    { bentuk: "jsonb_build_object('kunci1', nilai1, 'kunci2', nilai2, ...)", arti: "Membuat satu objek dari pasangan kunci dan nilai." },
    { bentuk: "jsonb_agg(nilai ORDER BY kolom)", arti: "Mengumpulkan banyak baris menjadi satu larik. Tanpa ORDER BY urutannya tidak tentu." },
    { bentuk: "CROSS JOIN jsonb_array_elements(doc -> 'items') AS b", arti: "Membongkar larik menjadi satu baris per elemen." },
    { bentuk: "jsonb_pretty(doc)", arti: "Teks JSON yang menjorok supaya mudah dibaca." },
    { bentuk: "jsonb_typeof(nilai)", arti: "Jenis nilai JSON, misalnya untuk membedakan null." },
    { kelompok: "Meratakan dokumen di pandas", bentuk: "pd.json_normalize(data)", arti: "List dict menjadi DataFrame; objek bersarang menjadi kolom bertitik. Larik dibiarkan utuh.", lain: true },
    { bentuk: "pd.json_normalize(data, record_path=\"items\", meta=[\"id\"], errors=\"ignore\")", arti: "Satu baris per elemen larik, kunci induk ikut disalin. errors=\"ignore\" mengabaikan kunci meta yang hilang.", lain: true },
    { kelompok: "MongoDB", bentuk: "mongosh namadb --quiet --eval \"perintah\"", arti: "Menjalankan satu perintah JavaScript.", lain: true },
    { bentuk: "db.pesanan.insertOne({...})", arti: "Menyimpan satu dokumen. _id yang sudah ada ditolak (E11000).", lain: true },
    { bentuk: "db.pesanan.countDocuments({ 'items.product_id': 82 })", arti: "Menghitung dokumen yang larik items-nya punya setidaknya satu barang itu.", lain: true },
    { kelompok: "Redis", bentuk: "SET kunci nilai EX detik", arti: "Menyimpan dengan batas waktu. Dengan NX hanya kalau kunci belum ada.", lain: true },
    { bentuk: "GET kunci", arti: "Membaca nilai.", lain: true },
    { bentuk: "EXPIRE kunci detik", arti: "Memulai lagi hitungan umur kunci.", lain: true },
    { bentuk: "TTL kunci", arti: "Sisa umur dalam detik; -1 tanpa batas, -2 kunci tidak ada.", lain: true },
    { kelompok: "Database NoSQL lain (dibaca saja)", bentuk: "aws dynamodb query --table-name tabel\n  --key-condition-expression \"kunci = :v\"\n  --expression-attribute-values file://nilai.json", arti: "Membaca item satu partition key di DynamoDB.", lain: true },
    { bentuk: "SELECT kolom FROM tabel WHERE partition_key = nilai LIMIT n;", arti: "Query CQL Cassandra. Tanpa partition key butuh ALLOW FILTERING, yang memindai semua.", lain: true },
    { bentuk: "CREATE (a:Label {id: 1})-[:JENIS]->(b:Label {id: 2})", arti: "Membuat node dan hubungan di Neo4j.", lain: true },
    { bentuk: "MATCH (a:Label)-[:JENIS]->(b) RETURN b", arti: "Mencari pola hubungan di Neo4j.", lain: true },
    { bentuk: "GET /index/_search\n{ \"query\": { \"match\": { \"field\": { \"query\": \"kata\", \"operator\": \"and\" } } } }", arti: "Pencarian teks di Elasticsearch. Tanpa operator, cukup satu kata cocok.", lain: true },
  ],
  tsql: [
    { pg: "kolom jsonb", tsql: "kolom json (SQL Server 2025, Azure SQL Database) atau nvarchar(max)", note: "Tipe <code>json</code> menyimpan dokumen dalam bentuk biner dan tersedia umum mulai SQL Server 2025. Versi lama menyimpan JSON sebagai teks <code>nvarchar</code>." },
    { pg: "doc ->> 'status'", tsql: "JSON_VALUE(doc, '$.status')", note: "JSON_VALUE mengambil nilai tunggal (skalar). Jalur ditulis dengan <code>$.</code> di depan." },
    { pg: "doc -> 'items'", tsql: "JSON_QUERY(doc, '$.items')", note: "JSON_QUERY mengambil objek atau larik, bukan nilai tunggal." },
    { pg: "cross join jsonb_array_elements(doc -> 'items')", tsql: "CROSS APPLY OPENJSON(doc, '$.items') WITH (qty int '$.qty', ...)", note: "OPENJSON mengubah larik menjadi baris, dan klausa WITH menentukan kolom beserta tipenya. OUTER APPLY menyimpan baris induk walaupun lariknya kosong." },
    { pg: "jsonb_build_object(...), jsonb_agg(...)", tsql: "SELECT ... FOR JSON PATH; JSON_ARRAYAGG(...)", note: "FOR JSON PATH mengubah hasil query menjadi teks JSON; alias bertitik seperti <code>\"info.name\"</code> membuat objek bersarang." },
    { pg: "doc @> '{...}'", tsql: "JSON_CONTAINS (SQL Server 2025)", note: "SQL Server 2025 menambah fungsi JSON_CONTAINS. Bab ini tidak membahas aturan pencocokannya; baca dokumentasi resminya sebelum memakai." },
  ],
  summary: [
    "DynamoDB dibaca lewat partition key; Cassandra merancang satu tabel per pertanyaan; Neo4j menelusuri hubungan; Elasticsearch mencari kata lewat inverted index.",
    "Sharding membagi data menurut shard key yang harus banyak nilainya, merata, dan dipakai saat membaca. Saat jaringan putus, CAP memaksa memilih konsisten atau tersedia.",
    "NoSQL = database nonrelasional, dioptimalkan untuk skema fleksibel, horizontal scale, dan pola akses tertentu. Jenis utamanya dokumen, key-value, wide-column, dan graf.",
    "Model dokumen: data yang dibaca bersama disimpan bersama. Embed untuk data milik induk yang kecil dan dibaca bersama (barang pesanan); referensi untuk data yang berdiri sendiri atau tumbuh tanpa batas (pelanggan).",
    "PostgreSQL: pakai <code>jsonb</code>. <code>-&gt;</code> memberi jsonb, <code>-&gt;&gt;</code> memberi teks, <code>@&gt;</code> memeriksa apakah dokumen memuat dokumen lain. <code>jsonb_build_object</code> dan <code>jsonb_agg(... order by ...)</code> menyusun dokumen dari tabel.",
    "<code>jsonb_array_elements</code> di FROM membongkar larik menjadi baris. JSON null, kunci yang hilang, dan NULL SQL perlu dibedakan.",
    "Skema fleksibel berarti kunci bisa hilang, berganti nama, atau berganti tipe. Periksa seluruh kiriman sebelum memuat.",
    "<code>pd.json_normalize(data, record_path=..., meta=[...])</code> meratakan dokumen bersarang menjadi satu baris per elemen larik.",
    "Konsistensi kuat selalu membaca tulisan terbaru; eventual bisa membaca nilai lama. Cosmos DB punya lima tingkat, dengan Session sebagai bawaan.",
    "Transaksi ketat lintas entitas dan laporan keuangan tetap relasional. Data NoSQL tetap dimuat ke gudang data atau lakehouse untuk analisis.",
  ],
  drills,
};
