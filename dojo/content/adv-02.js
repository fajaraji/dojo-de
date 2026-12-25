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
  topik: "NoSQL, database dokumen, jsonb, json_normalize, MongoDB, Redis, konsistensi",
  lead: "Tim aplikasi TokoKita punya dua keluhan: setiap jenis barang butuh isian sendiri, dan keranjang belanja harus muncul seketika. Kamu akan mencoba jawabannya dengan lima barang dan delapan pesanan yang sudah kamu kenal.",
  minutes: 75,
  goals: [
    "Menjelaskan apa itu NoSQL dan kenapa database jenis ini ada di samping database relasional.",
    "Membedakan empat jenis NoSQL (dokumen, key-value, wide-column, graf) beserta contoh produk dan kegunaannya.",
    "Memutuskan kapan data disisipkan (embed) dan kapan dirujuk (referensi) di model dokumen, dengan contoh pesanan TokoKita.",
    "Menyusun dan membaca dokumen JSON di PostgreSQL dengan <code>jsonb</code>, <code>-&gt;</code>, <code>-&gt;&gt;</code>, <code>@&gt;</code>, <code>jsonb_build_object</code>, dan <code>jsonb_agg</code>.",
    "Mengenali risiko skema fleksibel saat mengekstrak data, lalu meratakan dokumen bersarang dengan <code>pandas.json_normalize</code>.",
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
    PRIMARY KEY ((customer_id), order_ts)
) WITH CLUSTERING ORDER BY (order_ts DESC);</pre>
<p>Bagian pertama <i>primary key</i>, yang ada di kurung dalam, adalah <b>kunci partisi</b>. Ia menentukan di partisi mana baris disimpan. Kolom sesudahnya disebut <b>kolom clustering</b>, yang mengurutkan baris di dalam partisi. Jadi semua pesanan satu pelanggan ada di satu tempat, sudah urut dari yang terbaru.</p>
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
<p>Di DP-700 kamu akan bertemu <b>mirroring</b> Azure Cosmos DB ke Fabric. Menurut dokumentasinya, kunci baru menjadi kolom baru, kunci yang hilang menjadi null, kunci yang diganti namanya menyisakan dua kolom (lama dan baru), dan tipe yang tidak bisa diubah menjadi null. Data bersarang tampil sebagai teks JSON. Di T-SQL, fungsi <code>OPENJSON</code> mengubah teks itu menjadi baris dan kolom.</p>`,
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
        `<p>Nama kunci biasanya diberi awalan dengan titik dua, seperti <code>keranjang:322</code>. SET menimpa nilai lama. Dengan opsi <code>NX</code>, ia hanya menyimpan kalau kunci belum ada. TTL menjawab -1 kalau kunci tidak punya batas waktu dan -2 kalau kuncinya tidak ada.</p>
<p>Nilai paling dasar di Redis adalah <i>string</i> (deretan byte, maksimal 512 MB). Ada juga <i>hash</i> (pasangan field dan nilai, mirip dict), list, dan set.</p>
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
  tsql: [
    { pg: "kolom jsonb", tsql: "kolom json (SQL Server 2025, Azure SQL Database) atau nvarchar(max)", note: "Tipe <code>json</code> menyimpan dokumen dalam bentuk biner dan tersedia umum mulai SQL Server 2025. Versi lama menyimpan JSON sebagai teks <code>nvarchar</code>." },
    { pg: "doc ->> 'status'", tsql: "JSON_VALUE(doc, '$.status')", note: "JSON_VALUE mengambil nilai tunggal (skalar). Jalur ditulis dengan <code>$.</code> di depan." },
    { pg: "doc -> 'items'", tsql: "JSON_QUERY(doc, '$.items')", note: "JSON_QUERY mengambil objek atau larik, bukan nilai tunggal." },
    { pg: "cross join jsonb_array_elements(doc -> 'items')", tsql: "CROSS APPLY OPENJSON(doc, '$.items') WITH (qty int '$.qty', ...)", note: "OPENJSON mengubah larik menjadi baris, dan klausa WITH menentukan kolom beserta tipenya. OUTER APPLY menyimpan baris induk walaupun lariknya kosong." },
    { pg: "jsonb_build_object(...), jsonb_agg(...)", tsql: "SELECT ... FOR JSON PATH; JSON_ARRAYAGG(...)", note: "FOR JSON PATH mengubah hasil query menjadi teks JSON; alias bertitik seperti <code>\"info.name\"</code> membuat objek bersarang." },
    { pg: "doc @> '{...}'", tsql: "JSON_CONTAINS (SQL Server 2025)", note: "SQL Server 2025 menambah fungsi JSON_CONTAINS. Bab ini tidak membahas aturan pencocokannya; baca dokumentasi resminya sebelum memakai." },
  ],
  summary: [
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
