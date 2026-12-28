// Bab SQL lanjutan: LATERAL, APPLY, DISTINCT ON, QUALIFY, TABLESAMPLE, dan regular expression.
import { drills } from "./soal/sql-16.js";

const IDX = "create index idx_orders_pelanggan on app.orders (customer_id, order_ts desc);\nanalyze app.orders;";
const SIAP_IDX = "index <code>idx_orders_pelanggan</code> pada <code>app.orders (customer_id, order_ts desc)</code>";
const TIGA = "(14, 784, 1375)";
const PASOK = "raw.supplier_price_upload";

export default {
  id: "sql-16",
  part: "lanjut",
  title: "Query untuk setiap baris dan teks berpola",
  topik: "LATERAL, APPLY, DISTINCT ON, QUALIFY, TABLESAMPLE, dan regular expression",
  lead: "\"Tiga pesanan terakhir setiap pelanggan\" kedengarannya sederhana, sampai kamu mencobanya. Di bab ini kamu menjalankan query kecil untuk setiap baris, lalu membaca dan membersihkan teks berantakan dengan pola yang bernama regular expression.",
  minutes: 180,
  goals: [
    "Menjalankan subquery untuk setiap baris dengan <code>LATERAL</code> dan <code>LEFT JOIN LATERAL</code>.",
    "Memilih antara <code>LATERAL</code>, <code>ROW_NUMBER</code>, dan <code>DISTINCT ON</code> dari ukuran data dan index yang ada.",
    "Membaca <code>CROSS APPLY</code>, <code>OUTER APPLY</code>, dan <code>QUALIFY</code> di query orang lain.",
    "Mengambil contoh acak dengan <code>TABLESAMPLE</code> dan tahu batasannya.",
    "Menulis pola regular expression dari satu tanda sampai pola gabungan.",
    "Memeriksa, mengganti, mengambil, menghitung, dan memecah teks dengan fungsi <code>regexp_</code>.",
    "Memilih antara <code>LIKE</code> dan regular expression.",
  ],
  terms: [
    { term: "lateral", def: "Sifat subquery atau fungsi di FROM yang boleh memakai kolom dari tabel di sebelah kirinya, dan dijalankan untuk setiap barisnya." },
    { term: "contoh acak", def: "Sebagian baris yang dipilih secara untung-untungan untuk mewakili seluruh tabel (bahasa Inggrisnya <i>sample</i>)." },
    { term: "regular expression", def: "Pola untuk mencari teks, disingkat <i>regex</i>. Huruf biasa mencocokkan dirinya sendiri, tanda khusus mewakili hal seperti \"satu angka\" atau \"satu atau lebih\"." },
    { term: "jangkar", def: "Tanda regex yang menunjuk tempat, bukan huruf: <code>^</code> untuk awal teks dan <code>$</code> untuk akhir." },
    { term: "kelas karakter", def: "Daftar huruf di dalam kurung siku yang berarti \"salah satu dari ini\", misalnya <code>[0-9]</code>." },
    { term: "pengulang", def: "Tanda yang menyebut berapa kali bagian sebelumnya boleh muncul, misalnya <code>+</code> atau <code>{5}</code> (bahasa Inggrisnya <i>quantifier</i>)." },
    { term: "grup tangkapan", def: "Bagian pola di dalam kurung biasa. Teks yang cocok dengannya disimpan dan bisa diambil (bahasa Inggrisnya <i>capture group</i>)." },
    { term: "rakus", def: "Sifat pengulang yang mengambil teks sepanjang mungkin (bahasa Inggrisnya <i>greedy</i>)." },
  ],
  introduces: ["LATERAL", "DISTINCT ON", "TABLESAMPLE", "~", "!~", "REGEXP_REPLACE()", "REGEXP_MATCH()", "REGEXP_SUBSTR()", "REGEXP_MATCHES()", "REGEXP_COUNT()", "REGEXP_SPLIT_TO_TABLE()", "REGEXP_LIKE()"],
  sections: [
    {
      title: "Tiga pesanan terakhir setiap pelanggan",
      topik: "ROW_NUMBER sebagai pembanding",
      isi: [
        `<p>Tiket baru masuk dari tim layanan pelanggan:</p>
<blockquote class="tiket" lang="en"><p>For each customer, show their three most recent orders.</p></blockquote>
<p>Artinya: untuk setiap pelanggan (<i>for each customer</i>), tampilkan tiga pesanan paling baru (<i>most recent</i>). <code>LIMIT 3</code> tidak bisa, karena ia memotong seluruh hasil, bukan per pelanggan. Kita coba untuk tiga pelanggan: nomor 14 (Andi, belum pernah memesan), 784 (Wulan), dan 1375 (Hendra).</p>
<p>Cara yang sudah kamu tahu dari <a href="#sql-09">bab window function</a>: beri nomor urut per pelanggan, lalu saring nomor 1 sampai 3.</p>`,
        { sql: `with urut as (\n  select customer_id, order_id, order_ts,\n         row_number() over (partition by customer_id order by order_ts desc) as ke\n  from app.orders\n  where customer_id in ${TIGA}\n)\nselect customer_id, order_id, order_ts::date as tanggal, ke\nfrom urut\nwhere ke <= 3\norder by customer_id, ke;`,
          note: "Enam baris: tiga untuk Wulan, tiga untuk Hendra. Andi tidak muncul karena tidak punya pesanan." },
        `<p>Cara ini benar. Ia memberi nomor pada <b>semua</b> pesanan setiap pelanggan, baru membuang yang lebih dari tiga. Ada cara lain yang berpikirnya seperti manusia: ambil pelanggan pertama, cari tiga pesanan terbarunya, lalu pindah ke pelanggan berikutnya.</p>`,
      ],
      cek: {
        q: "Kenapa <code>order by order_ts desc limit 3</code> saja tidak menjawab permintaan itu?",
        opsi: [
          { t: "Karena LIMIT tidak boleh dipakai bersama ORDER BY", kenapa: "Keduanya justru pasangan yang lazim untuk mengambil yang terbaru." },
          { t: "Karena LIMIT memotong seluruh hasil, bukan tiap pelanggan", benar: true, kenapa: "Hasilnya hanya tiga pesanan terbaru dari semua pelanggan." },
          { t: "Karena LIMIT selalu mengambil baris yang disimpan paling awal", kenapa: "Dengan ORDER BY, yang diambil ditentukan urutannya, bukan tempat simpannya." },
        ],
      },
      latihan: ["sql-16-01"],
    },
    {
      title: "Bisakah subquery dijalankan sekali untuk setiap pelanggan?",
      topik: "LATERAL",
      isi: [
        `<p>Ide paling wajar: taruh subquery di <code>FROM</code>, dan di dalamnya sebut pelanggan yang sedang diproses.</p>`,
        { sql: `select c.customer_id, t.order_id\nfrom app.customers c\ncross join (\n  select order_id from app.orders o\n  where o.customer_id = c.customer_id\n  order by order_ts desc\n  limit 3\n) t\nwhere c.customer_id in ${TIGA};`, galat: "42P01" },
        `<p>Database menolak. Subquery di <code>FROM</code> biasanya dihitung sendiri, terpisah, jadi ia tidak bisa melihat <code>c</code> di sebelahnya. Tambahkan satu kata, <code>LATERAL</code>, dan izin itu diberikan:</p>`,
        { sql: `select c.customer_id, c.full_name, t.order_id, t.order_ts::date as tanggal\nfrom app.customers c\ncross join lateral (\n  select order_id, order_ts\n  from app.orders o\n  where o.customer_id = c.customer_id\n  order by order_ts desc\n  limit 3\n) t\nwhere c.customer_id in ${TIGA}\norder by c.customer_id, t.order_ts desc;`,
          note: "Sama dengan hasil ROW_NUMBER tadi: enam baris. <code>ORDER BY</code> dan <code>LIMIT</code> di dalam subquery sekarang berlaku untuk satu pelanggan." },
        `<p>Cara membacanya: <b>untuk setiap baris</b> di <code>customers</code>, jalankan subquery dengan nilai <code>c.customer_id</code> milik baris itu, lalu tempelkan semua hasilnya ke baris tersebut. Satu baris kiri bisa menjadi nol, satu, atau banyak baris. Itu yang membedakannya dari subquery skalar (subquery yang hanya boleh menghasilkan satu nilai).</p>
<p>Bentuk umumnya <code>FROM a CROSS JOIN LATERAL (SELECT ... WHERE ... = a.kolom) t</code>. Alias <code>t</code> wajib ada. Menulis koma, <code>FROM a, LATERAL (...) t</code>, artinya sama.</p>`,
      ],
      cek: {
        q: "Di query LATERAL tadi, apa yang terjadi kalau baris <code>limit 3</code> diganti <code>limit 1</code>?",
        opsi: [
          { t: "Satu pesanan terbaru untuk setiap pelanggan", benar: true, kenapa: "LIMIT berada di dalam subquery yang dijalankan per pelanggan." },
          { t: "Satu baris saja untuk seluruh hasil query", kenapa: "Itu terjadi kalau LIMIT ditulis di ujung query luar." },
          { t: "Error, karena subquery LATERAL wajib menghasilkan banyak baris", kenapa: "Banyaknya baris dari subquery LATERAL bebas, termasuk nol dan satu." },
        ],
      },
      latihan: ["sql-16-02"],
    },
    {
      title: "Andi menghilang dari laporan",
      topik: "LEFT JOIN LATERAL",
      isi: [
        `<p>Layanan pelanggan protes: Andi tidak ada di daftar, padahal mereka ingin tahu juga siapa yang belum pernah memesan. Dengan <code>CROSS JOIN LATERAL</code>, baris kiri yang subquery-nya tidak menghasilkan apa pun ikut terbuang. Gantinya <code>LEFT JOIN LATERAL</code>:</p>`,
        { sql: `select c.customer_id, c.full_name, t.order_id\nfrom app.customers c\nleft join lateral (\n  select order_id, order_ts\n  from app.orders o\n  where o.customer_id = c.customer_id\n  order by order_ts desc\n  limit 3\n) t on true\nwhere c.customer_id in ${TIGA}\norder by c.customer_id, t.order_ts desc;`,
          note: "Tujuh baris: Andi muncul sekali dengan order_id NULL." },
        `<p>Aturannya sama dengan <code>LEFT JOIN</code> biasa dari <a href="#sql-06">bab JOIN</a>: baris kiri selalu dipertahankan. Bedanya di <code>ON true</code>. LEFT JOIN wajib punya syarat <code>ON</code>, padahal pencocokannya sudah dilakukan di dalam subquery lewat <code>o.customer_id = c.customer_id</code>. <code>true</code> berarti "semua hasil subquery boleh ditempel".</p>
<aside class="jebak"><p><b>Jangan taruh syarat tentang subquery di WHERE luar.</b> <code>where t.order_id &gt; 0</code> membuang baris NULL milik Andi, sehingga LEFT JOIN berubah lagi menjadi seperti CROSS JOIN.</p></aside>`,
      ],
      cek: {
        q: "Laporan harus memuat semua produk beserta dua penjualan terakhirnya, termasuk produk yang belum pernah terjual. Bentuk mana yang dipakai?",
        opsi: [
          { t: "<code>CROSS JOIN LATERAL (...) t</code>", kenapa: "Produk tanpa penjualan akan hilang dari hasil." },
          { t: "<code>LEFT JOIN LATERAL (...) t ON true</code>", benar: true, kenapa: "Semua produk dipertahankan, dan yang belum terjual berisi NULL." },
          { t: "<code>LEFT JOIN (...) t ON true</code>", kenapa: "Tanpa LATERAL, subquery tidak boleh memakai kolom produk." },
        ],
      },
      latihan: ["sql-16-03"],
    },
    {
      title: "LATERAL atau ROW_NUMBER: mana yang lebih cepat?",
      topik: "LATERAL, ROW_NUMBER, index",
      isi: [
        `<p>Dua cara menghasilkan jawaban yang sama, jadi bedanya ada di pekerjaan yang dilakukan database. <b>Index</b> (dari <a href="#sql-13">bab index</a>) sangat menentukan. Pasang index pada pelanggan lalu waktu pesanan, dan lihat rencananya untuk tiga pelanggan:</p>`,
        { sql: `explain (analyze, costs off, timing off, summary off, buffers off)\nselect c.customer_id, t.order_id\nfrom app.customers c\ncross join lateral (\n  select order_id from app.orders o\n  where o.customer_id = c.customer_id\n  order by order_ts desc limit 3\n) t\nwhere c.customer_id in ${TIGA};`, setup: IDX, siap: SIAP_IDX,
          note: "<code>Nested Loop</code> berarti: untuk setiap baris dari bagian pertama (pelanggan), jalankan bagian kedua sekali. <code>Index Only Scan</code> berarti jawabannya cukup dibaca dari index, tanpa membuka tabelnya. Di bagian kedua, index pesanan dipakai tiga kali (<code>loops=3</code>), sekali per pelanggan, dan setiap kali berhenti sesudah paling banyak 3 baris. Total hanya 6 baris." },
        `<p>Sekarang minta untuk <b>semua</b> 1.500 pelanggan. LATERAL mengulang pencarian di index 1.500 kali. ROW_NUMBER membaca 12.007 pesanan sekali jalan, memberi nomor, lalu membuang yang lebih dari tiga. Rata-rata tiap pelanggan hanya punya delapan pesanan, jadi yang dibuang tidak banyak.</p>
<div class="tw"><table class="t"><tr><th>Keadaan</th><th>Cenderung lebih cepat</th><th>Alasan</th></tr>
<tr><td>Sedikit baris kiri, tiap kelompok punya banyak baris, ada index</td><td><code>LATERAL</code></td><td>Hanya menyentuh baris yang diambil</td></tr>
<tr><td>Semua kelompok, tiap kelompok kecil</td><td><code>ROW_NUMBER</code></td><td>Satu kali baca, tanpa ribuan pencarian</td></tr>
<tr><td>Tidak ada index yang cocok</td><td><code>ROW_NUMBER</code></td><td>LATERAL bisa membaca seluruh tabel untuk setiap baris kiri</td></tr></table></div>
<p>Aturan itu dugaan awal yang baik, bukan hukum. Jalankan <code>EXPLAIN ANALYZE</code> di datamu sendiri. Index yang membantu LATERAL memuat kolom pencocok dulu, lalu kolom urutan: <code>(customer_id, order_ts desc)</code>.</p>`,
      ],
      cek: {
        q: "Tabel klik berisi 500 juta baris. Kamu perlu 5 klik terakhir dari 20 pelanggan tertentu, dan ada index <code>(customer_id, waktu)</code>. Pilihan yang masuk akal?",
        opsi: [
          { t: "LATERAL, karena cukup 20 pencarian pendek di index", benar: true, kenapa: "Tiap pelanggan hanya dibaca 5 baris, berapa pun besar tabelnya." },
          { t: "ROW_NUMBER atas seluruh tabel, lalu saring 20 pelanggan di akhir", kenapa: "Kalau penyaringan tidak didorong ke dalam, 500 juta baris diberi nomor sia-sia." },
          { t: "Keduanya pasti sama cepat karena hasilnya sama", kenapa: "Hasil sama tidak berarti pekerjaannya sama." },
        ],
      },
      latihan: ["sql-16-04"],
    },
    {
      title: "Kalau yang diminta hanya satu: pesanan terakhir",
      topik: "DISTINCT ON",
      isi: [
        `<p>Sekarang cukup <b>satu</b> pesanan terakhir per pelanggan. PostgreSQL punya jalan pintas: <code>DISTINCT ON (kolom)</code>. Ia menyisakan baris pertama dari setiap nilai kolom itu, menurut urutan di <code>ORDER BY</code>.</p>`,
        { sql: `select distinct on (customer_id)\n       customer_id, order_id, order_ts::date as tanggal, status\nfrom app.orders\nwhere customer_id in ${TIGA}\norder by customer_id, order_ts desc;`,
          note: "Dua baris. Diurutkan per pelanggan lalu dari yang terbaru, sehingga baris pertama tiap pelanggan adalah pesanan terakhirnya." },
        `<p>Dua aturan. Pertama, kolom di dalam <code>DISTINCT ON (...)</code> harus menjadi yang paling kiri di <code>ORDER BY</code>. Kedua, tanpa urutan yang jelas sesudahnya, "baris pertama" tidak bisa ditebak. Kalau dua pesanan punya waktu yang sama persis, tambahkan penentu urutan seperti <code>order_id desc</code>.</p>
<p>Jangan tertukar dengan <code>DISTINCT</code> biasa, yang membuang baris yang seluruh kolomnya kembar.</p>
<div class="tw"><table class="t"><tr><th>Kebutuhan</th><th>Pilihan</th></tr>
<tr><td>Satu baris per kelompok, di PostgreSQL</td><td><code>DISTINCT ON</code></td></tr>
<tr><td>Satu baris per kelompok, harus jalan di database lain juga, atau butuh nilai seri</td><td><code>ROW_NUMBER</code> atau <code>RANK</code></td></tr>
<tr><td>N baris per kelompok dengan N lebih dari 1</td><td><code>ROW_NUMBER</code> atau <code>LATERAL</code></td></tr></table></div>`,
      ],
      cek: {
        q: "Query <code>select distinct on (channel) channel, order_id from app.orders order by order_ts</code> gagal. Kenapa?",
        opsi: [
          { t: "DISTINCT ON hanya boleh untuk kolom bertipe angka", kenapa: "Tipe kolom di sana tidak dibatasi." },
          { t: "ORDER BY harus diawali channel", benar: true, kenapa: "Kolom DISTINCT ON harus sama dengan bagian paling kiri ORDER BY." },
          { t: "DISTINCT ON tidak boleh dipakai bersama ORDER BY", kenapa: "Justru ORDER BY yang menentukan baris mana yang disisakan." },
        ],
      },
      latihan: ["sql-16-05"],
    },
    {
      title: "Gudang minta satu label untuk setiap barang",
      topik: "LATERAL dengan generate_series",
      isi: [
        `<p>Pesanan 104490 berisi tiga macam barang dengan jumlah 1, 1, dan 3. Gudang mau lima label, satu per barang fisik. Perlu baris yang <b>diperbanyak</b> sebanyak isi kolom <code>qty</code>. <code>generate_series(1, n)</code> dari <a href="#sql-08">bab CTE</a> membuat deret 1 sampai n, dan boleh memakai kolom dari baris di sebelahnya:</p>`,
        { sql: "select i.line_no, i.qty, n as label_ke\nfrom app.order_items i\ncross join lateral generate_series(1, i.qty) as n\nwhere i.order_id = 104490\norder by i.line_no, n;",
          note: "Lima baris: baris 1 sekali, baris 2 sekali, baris 3 tiga kali." },
        `<p>Untuk fungsi, kata <code>LATERAL</code> boleh dihilangkan karena PostgreSQL mengizinkan isian di dalam kurung fungsi memakai kolom sebelah kirinya. Menuliskannya tetap membantu pembaca.</p>
<p>Pola yang sama membuat satu baris per hari untuk setiap masa berlaku, atau satu baris per cicilan dari satu kontrak. Fungsi buatanmu sendiri yang mengembalikan tabel juga bisa dipanggil begini, sekali per baris.</p>
<p>Perhatikan ukurannya. 1.000 baris dengan <code>qty</code> rata-rata 1,5 menjadi 1.500 baris. Satu baris berisi <code>qty = 1.000.000</code> karena salah ketik menjadi sejuta baris.</p>`,
      ],
      cek: {
        q: "Sebuah baris pesanan punya <code>qty = 0</code>. Dengan <code>CROSS JOIN LATERAL generate_series(1, qty)</code>, apa yang terjadi?",
        opsi: [
          { t: "Muncul satu label bernomor 0", kenapa: "Deret dari 1 sampai 0 kosong, tidak berisi 0." },
          { t: "Baris itu tidak muncul di hasil", benar: true, kenapa: "Deret kosong menghasilkan nol baris, dan CROSS JOIN membuang baris kirinya." },
          { t: "Query berhenti dengan error rentang terbalik", kenapa: "Deret yang batas akhirnya lebih kecil hanya menghasilkan nol baris." },
        ],
      },
      latihan: ["sql-16-06"],
    },
    {
      title: "Di SQL Server namanya APPLY",
      topik: "CROSS APPLY, OUTER APPLY",
      isi: [
        `<p>Rekanmu mengirim query T-SQL berisi <code>CROSS APPLY</code>. SQL Server tidak memakai kata LATERAL. Ia punya kata <code>APPLY</code> yang tugasnya sama: menjalankan sisi kanan untuk setiap baris sisi kiri. Contoh ini untuk dibaca.</p>
<pre class="code">-- T-SQL: padanan CROSS JOIN LATERAL
SELECT c.customer_id, t.order_id
FROM app.customers AS c
CROSS APPLY (
    SELECT TOP (3) order_id, order_ts
    FROM app.orders AS o
    WHERE o.customer_id = c.customer_id
    ORDER BY order_ts DESC
) AS t;</pre>
<p><code>TOP (3)</code> adalah <code>LIMIT 3</code> versi SQL Server. Tidak ada <code>ON true</code>.</p>
<div class="tw"><table class="t"><tr><th>PostgreSQL</th><th>SQL Server</th><th>Baris kiri tanpa hasil</th></tr>
<tr><td><code>CROSS JOIN LATERAL</code></td><td><code>CROSS APPLY</code></td><td>dibuang</td></tr>
<tr><td><code>LEFT JOIN LATERAL ... ON true</code></td><td><code>OUTER APPLY</code></td><td>dipertahankan, kolom kanan NULL</td></tr></table></div>
<p><code>OUTER APPLY</code> ditulis dengan bentuk yang sama, hanya kata pertamanya berbeda. Andi tetap muncul dengan <code>order_id</code> NULL:</p>
<pre class="code">-- T-SQL: padanan LEFT JOIN LATERAL ... ON true
SELECT c.customer_id, t.order_id
FROM app.customers AS c
OUTER APPLY (
    SELECT TOP (3) order_id
    FROM app.orders AS o
    WHERE o.customer_id = c.customer_id
    ORDER BY order_ts DESC
) AS t;</pre>
<p>APPLY juga dipakai untuk memanggil fungsi yang mengembalikan tabel, misalnya memecah teks dengan <code>STRING_SPLIT</code> (SQL Server 2016 ke atas):</p>
<pre class="code">-- T-SQL
SELECT p.product_id, s.value AS label
FROM produk_berlabel AS p
CROSS APPLY STRING_SPLIT(p.label, ',') AS s;</pre>
<p>Urutan baris hasil <code>STRING_SPLIT</code> tidak dijamin. Versi SQL Server 2022 dan Azure SQL punya isian ketiga: <code>STRING_SPLIT(teks, ',', 1)</code> menambah kolom <code>ordinal</code> berisi nomor urut setiap potongan, dan kolom itu bisa dipakai untuk mengurutkan.</p>`,
      ],
      cek: {
        q: "Kamu menerjemahkan <code>OUTER APPLY</code> ke PostgreSQL. Mana padanannya?",
        opsi: [
          { t: "<code>CROSS JOIN LATERAL</code>", kenapa: "Ini padanan CROSS APPLY, yang membuang baris kiri tanpa hasil." },
          { t: "<code>LEFT JOIN LATERAL ... ON true</code>", benar: true, kenapa: "Keduanya mempertahankan baris kiri dan mengisi NULL." },
          { t: "<code>FULL JOIN ... ON true</code>", kenapa: "FULL JOIN mempertahankan kedua sisi dan tidak menjalankan sisi kanan per baris." },
        ],
      },
      latihan: ["sql-16-07"],
    },
    {
      title: "Menyaring hasil window function tanpa subquery",
      topik: "QUALIFY",
      isi: [
        `<p>Di query pertama bab ini, <code>ROW_NUMBER</code> harus dibungkus CTE karena <code>WHERE</code> dikerjakan sebelum window function ada. Snowflake dan Fabric Data Warehouse punya klausa khusus untuk langkah itu: <code>QUALIFY</code>. PostgreSQL dan SQL Server tidak punya, jadi contoh ini untuk dibaca.</p>
<pre class="code">-- Snowflake, dan T-SQL di Fabric Data Warehouse
SELECT customer_id, order_id, order_ts
FROM orders
QUALIFY ROW_NUMBER() OVER (
    PARTITION BY customer_id ORDER BY order_ts DESC
) &lt;= 3;</pre>
<p>Ingat urutan pengerjaan query dari <a href="#sql-05">bab agregasi</a>, lalu sisipkan QUALIFY sesudah window function:</p>
<ol class="alur"><li>FROM, WHERE <small>ambil dan saring baris</small></li><li>GROUP BY, HAVING <small>ringkas dan saring kelompok</small></li><li>window function <small>beri nomor</small></li><li>QUALIFY <small>saring menurut nomor</small></li><li>ORDER BY <small>urutkan</small></li></ol>
<p>Hubungannya seperti HAVING dengan GROUP BY: HAVING menyaring hasil agregasi, QUALIFY menyaring hasil window function. Di Fabric ada dua batas menurut dokumentasinya: syaratnya harus memuat sedikitnya satu window function, dan <code>UPDATE</code> serta <code>DELETE</code> tidak menerima QUALIFY.</p>
<p>Di PostgreSQL dan SQL Server, bungkus dengan CTE atau subquery:</p>`,
        { sql: `select customer_id, order_id\nfrom (\n  select customer_id, order_id,\n         row_number() over (partition by customer_id order by order_ts desc) as ke\n  from app.orders\n  where customer_id in ${TIGA}\n) t\nwhere ke <= 2\norder by customer_id, ke;`,
          note: "Padanan <code>QUALIFY ... &lt;= 2</code>: nomor dihitung di dalam, disaring di luar." },
      ],
      cek: {
        q: "Syarat mana yang tepat ditaruh di <code>QUALIFY</code>?",
        opsi: [
          { t: "Hanya pesanan berstatus completed", kenapa: "Itu syarat per baris sebelum dinomori, tempatnya WHERE." },
          { t: "Hanya pelanggan dengan lebih dari 5 pesanan menurut GROUP BY", kenapa: "Itu syarat tentang kelompok, tempatnya HAVING." },
          { t: "Hanya baris bernomor 1 menurut <code>ROW_NUMBER()</code>", benar: true, kenapa: "Nomornya baru ada sesudah window function dihitung." },
        ],
      },
      latihan: ["sql-16-08"],
    },
    {
      title: "Coba dulu di sebagian kecil data",
      topik: "TABLESAMPLE",
      isi: [
        `<p>Kamu ingin memeriksa query baru pada sebagian pesanan yang tersebar, bukan 100 pertama saja (tanpa urutan, itu cenderung baris yang tersimpan paling awal). <code>TABLESAMPLE</code> mengambil <b>contoh acak</b>, dengan angka dalam persen.</p>`,
        { sql: "select count(*) as baris, min(order_id) as terkecil, max(order_id) as terbesar\nfrom app.orders tablesample bernoulli (1) repeatable (42);",
          note: "Sekitar 1 persen dari 12.007, di sini 133 baris, tersebar dari awal sampai akhir. <code>repeatable (42)</code> membuat contoh yang sama keluar lagi selama tabelnya tidak berubah. Tanpa itu, setiap jalan berbeda." },
        { sql: "select count(*) as baris\nfrom app.orders tablesample system (1) repeatable (42);",
          note: "Nol baris, padahal sama-sama 1 persen." },
        `<p>Bedanya ada pada satuan yang diundi. <code>BERNOULLI</code> mengundi tiap <b>baris</b>, sehingga harus membaca seluruh tabel. <code>SYSTEM</code> mengundi tiap <b>halaman</b> simpanan (potongan berisi banyak baris) lalu mengambil semua baris di halaman terpilih. Jauh lebih cepat untuk tabel raksasa, tetapi barisnya berkelompok, dan di tabel kecil bisa tidak ada halaman yang terpilih sama sekali.</p>
<p>Contoh diambil <b>sebelum</b> <code>WHERE</code>. Jadi <code>tablesample bernoulli (1) where status = 'returned'</code> berarti "1 persen baris, lalu saring", dan hasilnya bisa sangat sedikit. TABLESAMPLE hanya untuk tabel dan materialized view, bukan view biasa. Di SQL Server hanya ada <code>TABLESAMPLE SYSTEM</code>, dan angkanya boleh berupa <code>PERCENT</code> atau <code>ROWS</code>, sama-sama perkiraan. Jangan memakai contoh acak untuk angka laporan.</p>`,
      ],
      cek: {
        q: "Contoh acak 1 persen dari tabel besar harus sama setiap kali diuji ulang. Apa yang ditambahkan?",
        opsi: [
          { t: "<code>ORDER BY random()</code>", kenapa: "Itu mengacak urutan secara berbeda setiap kali, dan membaca seluruh tabel." },
          { t: "<code>REPEATABLE (angka)</code> sesudah TABLESAMPLE", benar: true, kenapa: "Benih yang sama memberi contoh yang sama selama tabel tidak berubah." },
          { t: "<code>LIMIT</code> dengan jumlah baris tetap", kenapa: "LIMIT tidak membuat pilihan barisnya tetap." },
        ],
      },
      latihan: ["sql-16-09"],
    },
    {
      title: "Berkas pemasok: SKU-nya ditulis sesukanya",
      topik: "regular expression, operator ~",
      isi: [
        `<p>Berkas harga dari pemasok yang kamu bersihkan di <a href="#sql-04">bab 4</a> masih bermasalah. SKU (kode barang) yang benar berbentuk <code>TK-</code> lalu lima angka, tetapi isinya beraneka:</p>`,
        { tabel: `select row_no, sku_text, price_text from ${PASOK} where row_no in (1,2,3,8,11,13,30) order by row_no`, judul: "Tujuh baris dari 61", kolom: ["Baris", "SKU", "Harga"] },
        `<p><code>LIKE 'TK-_____'</code> hanya bisa berkata "lima karakter apa saja". Ia tidak bisa berkata "lima <b>angka</b>". Untuk itu ada <b>regular expression</b>, pola teks yang lebih tajam. Di PostgreSQL operatornya <code>~</code>, dibaca "cocok dengan pola".</p>`,
        { sql: `select sku_text,\n       sku_text ~ 'TK' as ada_tk\nfrom ${PASOK}\nwhere row_no in (1, 2, 3)\norder by row_no;`,
          note: "Huruf biasa mencocokkan dirinya sendiri. Pola <code>TK</code> cocok kalau dua huruf itu muncul di <b>mana saja</b> di dalam teks, dengan huruf besar." },
        `<p>Bedanya dengan LIKE: LIKE harus menutup <b>seluruh</b> teks, sehingga perlu <code>%TK%</code>. Regex cukup cocok di sebagian, kecuali kamu memintanya sebaliknya. Baris 1 berisi <code>tk</code> huruf kecil, jadi tidak cocok.</p>`,
      ],
      cek: {
        q: "Apa hasil <code>'PESAN-TK-10007' ~ 'TK'</code>?",
        opsi: [
          { t: "False, karena teksnya tidak diawali TK", kenapa: "Tanpa jangkar, pola boleh ditemukan di tengah." },
          { t: "True, karena TK muncul di dalam teks", benar: true, kenapa: "Regex mencari di mana saja selama tidak diikat ke awal atau akhir." },
          { t: "Error, karena pola harus memakai %", kenapa: "Tanda % adalah milik LIKE, bukan regex." },
        ],
      },
      latihan: ["sql-16-10"],
    },
    {
      title: "Satu tanda, satu arti",
      topik: "^, $, titik, kelas karakter, \\d, \\s",
      isi: [
        `<p>Sekarang pelajari tandanya satu per satu. <code>^</code> berarti awal teks dan <code>$</code> berarti akhir. Keduanya disebut <b>jangkar</b> karena menunjuk tempat, bukan huruf.</p>`,
        { sql: "select teks,\n       teks ~ '^TK' as diawali,\n       teks ~ '7$' as diakhiri_7,\n       teks ~ 'T.1' as titik,\n       teks ~ '[0-9]' as ada_angka,\n       teks ~ '[^0-9]' as ada_bukan_angka\nfrom (values ('TK-10007'), (' tk-10931'), ('10280')) as t(teks);",
          note: "Baca per kolom. Titik mewakili satu karakter apa saja, jadi <code>T.1</code> butuh T, satu karakter, lalu 1. Di <code>TK-10007</code> ada T, K, lalu strip, bukan 1, sehingga false." },
        `<p>Kurung siku berisi daftar pilihan untuk <b>satu</b> karakter, disebut <b>kelas karakter</b>. <code>[0-9]</code> satu angka, <code>[a-z]</code> satu huruf kecil, <code>[TK]</code> huruf T atau K. Tanda <code>^</code> yang berada <b>di dalam</b> kurung siku berarti "selain": <code>[^0-9]</code> adalah satu karakter bukan angka. Itu beda dari <code>^</code> di luar kurung.</p>
<p>Ada singkatan untuk kelas yang sering dipakai:</p>
<div class="tw"><table class="t"><tr><th>Ditulis</th><th>Cocok dengan satu</th><th>Kebalikannya</th></tr>
<tr><td><code>\\d</code></td><td>angka</td><td><code>\\D</code> bukan angka</td></tr>
<tr><td><code>\\s</code></td><td>spasi, tab, atau ganti baris</td><td><code>\\S</code></td></tr>
<tr><td><code>\\w</code></td><td>huruf, angka, atau garis bawah</td><td><code>\\W</code></td></tr></table></div>`,
        { sql: `select sku_text,\n       sku_text ~ '^\\s' as diawali_spasi,\n       sku_text ~ '[a-z]' as ada_huruf_kecil\nfrom ${PASOK}\nwhere row_no in (1, 3, 9, 13)\norder by row_no;`,
          note: "Spasi di depan tidak kelihatan di tabel, tetapi <code>^\\s</code> menemukannya." },
      ],
      cek: {
        q: "Teks mana yang cocok dengan <code>^[^0-9]</code>?",
        opsi: [
          { t: "<code>TK-10007</code>", benar: true, kenapa: "Karakter pertamanya T, yang bukan angka." },
          { t: "<code>10007-TK</code>", kenapa: "Karakter pertamanya adalah angka 1." },
          { t: "<code>99</code>", kenapa: "Karakter pertamanya adalah angka 9." },
        ],
      },
      latihan: ["sql-16-11"],
    },
    {
      title: "Berapa kali boleh muncul?",
      topik: "pengulang *, +, ?, {n}, dan tanda yang di-escape",
      isi: [
        `<p>Menulis <code>\\d\\d\\d\\d\\d</code> untuk lima angka itu melelahkan. Tanda <b>pengulang</b> ditaruh sesudah satu karakter, kelas, atau kelompok, dan menyebut berapa kali ia boleh muncul.</p>
<div class="tw"><table class="t"><tr><th>Tanda</th><th>Artinya</th><th>Contoh</th></tr>
<tr><td><code>?</code></td><td>nol atau satu kali</td><td><code>TK-?1</code> cocok <code>TK1</code> dan <code>TK-1</code></td></tr>
<tr><td><code>+</code></td><td>satu kali atau lebih</td><td><code>\\d+</code> deretan angka</td></tr>
<tr><td><code>*</code></td><td>nol kali atau lebih</td><td><code>\\s*</code> spasi boleh tidak ada</td></tr>
<tr><td><code>{5}</code></td><td>tepat 5 kali</td><td><code>\\d{5}</code></td></tr>
<tr><td><code>{2,4}</code></td><td>2 sampai 4 kali</td><td><code>\\d{2,4}</code></td></tr></table></div>`,
        { sql: "select teks,\n       teks ~ '^TK-?\\d{5}$' as pola\nfrom (values ('TK-10007'), ('TK10812'), ('TK-100'), ('TK-10007X')) as t(teks);",
          note: "Jangkar <code>^</code> dan <code>$</code> membuat pola harus menutup seluruh teks: <code>TK-10007X</code> ditolak karena ada sisa X." },
        `<h3>Kalau yang dicari tandanya sendiri</h3>
<p>Titik, <code>+</code>, <code>?</code>, <code>(</code>, dan lain-lain punya arti khusus. Untuk mencarinya sebagai huruf biasa, beri garis miring terbalik di depannya (disebut <b>escape</b>): <code>\\.</code> berarti titik sungguhan.</p>`,
        { sql: "select '63x900' ~ '63.900' as titik_apa_saja,\n       '63x900' ~ '63\\.900' as titik_sungguhan;",
          note: "Kolom pertama true karena titik mewakili x. Di kolom kedua hanya titik yang diterima." },
        `<p>Di PostgreSQL bawaan, garis miring di dalam tanda kutip tunggal biasa diteruskan apa adanya ke regex, jadi <code>'\\d'</code> cukup ditulis satu garis miring.</p>`,
      ],
      cek: {
        q: "Pola <code>^Rp ?\\d+$</code> menerima teks mana?",
        opsi: [
          { t: "<code>Rp 63.900</code>", kenapa: "Ada titik di tengah, sedangkan \\d+ hanya menerima angka." },
          { t: "<code>Rp63900</code>", benar: true, kenapa: "Spasi boleh tidak ada karena ?, lalu deretan angka sampai akhir." },
          { t: "<code>Rp  63900</code> (dua spasi)", kenapa: "? hanya mengizinkan nol atau satu spasi." },
        ],
      },
      latihan: ["sql-16-12"],
    },
    {
      title: "Menggabungkan tanda untuk memeriksa satu kolom",
      topik: "|, kurung, ~*, !~",
      isi: [
        `<p>Harga di berkas datang dalam beberapa gaya: <code>192900</code>, <code>229.900</code>, <code>34,900</code>, <code>Rp 63.900</code>, <code>Rp141.900,00</code>, dan kosong. Tiga alat tambahan untuk menggabungkan pola:</p>
<ul><li><code>a|b</code> berarti <code>a</code> atau <code>b</code>.</li>
<li><code>( )</code> mengelompokkan, sehingga pengulang atau <code>|</code> berlaku untuk seluruh isinya.</li>
<li><code>~*</code> cocok tanpa peduli huruf besar kecil. <code>!~</code> dan <code>!~*</code> berarti "tidak cocok".</li></ul>`,
        { sql: `select count(*) as baris,\n       count(*) filter (where sku_text ~ '^TK-\\d{5}$') as sku_rapi,\n       count(*) filter (where sku_text ~* '^\\s*tk-?\\d{5}\\s*$') as sku_bisa_diperbaiki,\n       count(*) filter (where price_text !~ '^(Rp ?)?\\d{1,3}([.,]?\\d{3})?(,00)?$') as harga_aneh\nfrom ${PASOK};`,
          note: "Dari 61 baris hanya 16 SKU sudah rapi, tetapi semua 61 bisa diperbaiki: spasi di tepi, huruf kecil, atau strip yang hilang." },
        `<p>Bacakan pola harga: awal teks, lalu boleh ada <code>Rp</code> (dengan atau tanpa satu spasi sesudahnya), lalu 1 sampai 3 angka, lalu boleh ada tiga angka lagi yang dipisah titik atau koma atau tanpa pemisah, lalu boleh ada <code>,00</code>, lalu akhir teks.</p>`,
        { sql: `select row_no, price_text\nfrom ${PASOK}\nwhere price_text !~ '^(Rp ?)?\\d{1,3}([.,]?\\d{3})?(,00)?$'\norder by row_no;`,
          note: "Satu baris, yang harganya kosong. Pola validasi menunjukkan baris yang harus ditanyakan ke pemasok." },
        `<aside class="kerja"><p><b>Uji pola dengan contoh yang harus lolos dan yang harus ditolak.</b> Pola yang terlalu longgar lolos tanpa terlihat, sedangkan yang terlalu ketat membuang data sah. Tulis juga bentuk yang dianggap sah, karena orang berikutnya harus bisa membacanya.</p></aside>`,
      ],
      cek: {
        q: "Apa beda <code>^TK|ID$</code> dengan <code>^(TK|ID)$</code>?",
        opsi: [
          { t: "Tidak beda, kurung hanya untuk keterbacaan", kenapa: "Kurung mengubah cakupan tanda |." },
          { t: "Yang pertama menerima teks berawalan TK atau berakhiran ID", benar: true, kenapa: "Tanpa kurung, | memisahkan seluruh pola di kiri dan kanannya. Versi berkurung hanya menerima persis TK atau ID." },
          { t: "Yang pertama tidak sah karena tidak punya kurung", kenapa: "Pola itu sah, hanya artinya lain." },
        ],
      },
      latihan: ["sql-16-13"],
    },
    {
      title: "Bukan hanya memeriksa: perbaiki teksnya",
      topik: "REGEXP_REPLACE, grup tangkapan, bendera",
      isi: [
        `<p><code>regexp_replace(teks, pola, pengganti, bendera)</code> mengganti bagian yang cocok. Untuk harga, buang dulu <code>,00</code> di ujung, lalu buang semua yang bukan angka:</p>`,
        { sql: `select price_text,\n       regexp_replace(regexp_replace(price_text, ',00$', ''), '\\D', '', 'g') as angka\nfrom ${PASOK}\nwhere row_no in (1, 3, 8, 11)\norder by row_no;`,
          note: "Huruf <code>g</code> (global) berarti ganti <b>semua</b> yang cocok. Tanpa <code>g</code>, PostgreSQL hanya mengganti yang pertama." },
        `<div class="tw"><table class="t"><tr><th>Bendera</th><th>Artinya</th></tr>
<tr><td><code>g</code></td><td>semua kecocokan, bukan hanya yang pertama</td></tr>
<tr><td><code>i</code></td><td>abaikan huruf besar kecil</td></tr></table></div>
<h3>Grup tangkapan</h3>
<p>Bagian pola di dalam <code>( )</code> juga <b>disimpan</b>. Itu disebut <b>grup tangkapan</b>. Di teks pengganti, <code>\\1</code> berarti isi grup pertama, <code>\\2</code> grup kedua, dan <code>\\&amp;</code> seluruh kecocokan. Dengan ini tanggal hari/bulan/tahun bisa disusun ulang:</p>`,
        { sql: `select effective_date_text as asli,\n       regexp_replace(effective_date_text,\n                      '^(\\d{2})/(\\d{2})/(\\d{4})$', '\\3-\\2-\\1') as iso\nfrom ${PASOK}\nwhere row_no in (1, 2)\norder by row_no;`,
          note: "Baris 1 berubah menjadi tahun-bulan-tanggal. Baris 2 sudah berbentuk itu, pola tidak cocok, dan teks dikembalikan apa adanya." },
        `<p>Teks yang tidak cocok dikembalikan <b>utuh</b>, tanpa error. Itu nyaman, tetapi baris aneh lolos diam-diam. Periksa dulu dengan <code>~</code>, baru ubah. Untuk SKU: buang spasi dan jadikan huruf besar, lalu sisipkan strip dengan grup: <code>regexp_replace(upper(trim(sku_text)), '^TK-?(\\d{5})$', 'TK-\\1')</code>.</p>`,
      ],
      cek: {
        q: "Apa hasil <code>regexp_replace('a1b2c3', '\\d', 'X')</code> di PostgreSQL?",
        opsi: [
          { t: "<code>aXbXcX</code>", kenapa: "Itu hasil kalau diberi bendera g." },
          { t: "<code>aXb2c3</code>", benar: true, kenapa: "Tanpa bendera g hanya kecocokan pertama yang diganti." },
          { t: "<code>X</code>", kenapa: "Hanya bagian yang cocok yang diganti, bukan seluruh teks." },
        ],
      },
      latihan: ["sql-16-14"],
    },
    {
      title: "Ambil potongannya saja",
      topik: "REGEXP_MATCH, REGEXP_SUBSTR",
      isi: [
        `<p>Catatan klik toko menyimpan alamat halaman, misalnya <code>/produk/TK-10427</code>. Tim produk ingin kode barangnya sebagai kolom. <code>regexp_substr(teks, pola)</code> mengambil bagian pertama yang cocok:</p>`,
        { sql: "select page,\n       regexp_substr(page, 'TK-\\d{5}') as sku\nfrom raw.web_events\nwhere event_id between 1 and 5\norder by event_id;",
          note: "Halaman yang tidak memuat kode menghasilkan NULL." },
        `<p><code>regexp_match(teks, pola)</code> mirip, tetapi hasilnya <b>array</b> (daftar nilai, dari <a href="#sql-15">bab pivot dan statistik</a>). Kalau pola punya grup tangkapan, isi array adalah grup-grupnya:</p>`,
        { sql: "select regexp_match('TK-10427', '^([A-Z]+)-(\\d+)$') as bagian,\n       (regexp_match('TK-10427', '^([A-Z]+)-(\\d+)$'))[2] as nomor;",
          note: "Grup pertama huruf, grup kedua angka. <code>[2]</code> mengambil isi kedua. Kalau tidak cocok, hasilnya NULL." },
        `<div class="tw"><table class="t"><tr><th>Kebutuhan</th><th>Pakai</th></tr>
<tr><td>Seluruh potongan yang cocok, satu kali</td><td><code>regexp_substr</code> (PostgreSQL 15 ke atas)</td></tr>
<tr><td>Beberapa bagian sekaligus lewat grup</td><td><code>regexp_match</code></td></tr></table></div>
<p>Di PostgreSQL lama, <code>(regexp_match(...))[1]</code> menggantikan <code>regexp_substr</code>. Cara <code>substring(teks from 'pola')</code> dari <a href="#sql-04">bab 4</a> juga masih jalan.</p>`,
      ],
      cek: {
        q: "Apa isi <code>regexp_match('2025-10-31', '(\\d{4})-(\\d{2})')</code>?",
        opsi: [
          { t: "Array berisi <code>2025</code> dan <code>10</code>", benar: true, kenapa: "Ada dua grup, jadi array berisi dua potongan." },
          { t: "Teks <code>2025-10</code>", kenapa: "Itu hasil regexp_substr. regexp_match memberi array." },
          { t: "Array berisi <code>2025</code>, <code>10</code>, dan <code>31</code>", kenapa: "31 tidak termasuk pola mana pun." },
        ],
      },
      latihan: ["sql-16-15"],
    },
    {
      title: "Satu kotak berisi banyak barang",
      topik: "REGEXP_MATCHES, REGEXP_COUNT, REGEXP_SPLIT_TO_TABLE",
      isi: [
        `<p>Agen mengetik catatan seperti <code>"2x TK-10007, 1x TK-10014"</code> di satu kolom. Ada tiga pertanyaan: berapa kodenya, apa saja, dan bagaimana memecah daftar itu menjadi baris.</p>`,
        { sql: "select regexp_count('2x TK-10007, 1x TK-10014', 'TK-\\d{5}') as banyak_kode;",
          note: "<code>regexp_count</code> menghitung berapa kali pola ditemukan (PostgreSQL 15 ke atas)." },
        { sql: "select m[1] as jumlah, m[2] as sku\nfrom regexp_matches('2x TK-10007, 1x TK-10014',\n                    '(\\d+)x (TK-\\d{5})', 'g') as m;",
          note: "Dengan bendera <code>g</code>, <code>regexp_matches</code> memberi satu baris untuk tiap kecocokan. Tiap baris berupa array grup." },
        { sql: "select regexp_split_to_table('merah, biru;hijau ,kuning', '\\s*[,;]\\s*') as warna;",
          note: "<code>regexp_split_to_table</code> memotong di setiap pemisah (tanda yang memisahkan satu barang dari barang berikutnya) yang cocok. Polanya berarti koma atau titik koma, beserta spasi di sekitarnya." },
        `<p>Jangan tertukar: <code>regexp_match</code> (tanpa s) hanya memberi kecocokan pertama sebagai satu array. <code>regexp_matches</code> memberi baris, dan baris sumber tanpa kecocokan <b>hilang</b> kalau dipakai di <code>FROM</code> biasa. <code>regexp_split_to_array</code> adalah saudaranya yang memberi array.</p>`,
      ],
      cek: {
        q: "Kamu ingin tiap tag di teks <code>a,b,c</code> menjadi satu baris. Pilihan yang tepat?",
        opsi: [
          { t: "<code>regexp_match(t, ',')</code>", kenapa: "Ini hanya mengembalikan koma pertama sebagai array." },
          { t: "<code>regexp_split_to_table(t, ',')</code>", benar: true, kenapa: "Fungsi ini memotong di setiap koma dan memberi satu baris per potongan." },
          { t: "<code>regexp_count(t, ',')</code>", kenapa: "Ini memberi angka banyaknya koma." },
        ],
      },
      latihan: ["sql-16-16"],
    },
    {
      title: "Kenapa polanya mengambil terlalu banyak?",
      topik: "rakus (greedy) dan tidak rakus",
      isi: [
        `<p>Deskripsi produk dari pemasok berisi penanda <code>&lt;b&gt;</code>. Kamu mau membuang penandanya dengan pola "kurung sudut, apa saja, kurung sudut". Lihat yang diambil:</p>`,
        { sql: "select regexp_substr('<b>Baru</b> dan murah', '<.+>') as rakus,\n       regexp_substr('<b>Baru</b> dan murah', '<.+?>') as tidak_rakus;",
          note: "Yang pertama mengambil dari kurung sudut pertama sampai yang <b>terakhir</b>. Yang kedua berhenti di penutup pertama." },
        `<p>Pengulang seperti <code>+</code> dan <code>*</code> <b>rakus</b>: mengambil sepanjang mungkin selama pola masih cocok. Tambahkan <code>?</code> sesudahnya (<code>+?</code>, <code>*?</code>, <code>{n,m}?</code>) supaya mengambil sesedikit mungkin. Ini <code>?</code> yang berbeda arti dari "nol atau satu".</p>
<p>Cara lain yang sering lebih jelas: sebut karakter yang <b>tidak boleh</b> dilewati, <code>&lt;[^&gt;]+&gt;</code>. Artinya kurung sudut, lalu apa saja selain kurung sudut penutup.</p>`,
        { sql: "select regexp_replace('<b>Baru</b> dan murah', '<[^>]+>', '', 'g') as bersih;",
          note: "Penanda hilang, teks tersisa utuh." },
        `<p>PostgreSQL punya aturan sendiri: pengulang <b>pertama</b> menentukan apakah seluruh cocokannya dibuat sependek atau sepanjang mungkin. Contohnya di teks <code>abc123</code>: pola <code>[a-z]+[0-9]+</code> mengambil <code>abc123</code>, sedangkan <code>[a-z]+?[0-9]+</code> hanya mengambil <code>abc1</code>, walaupun <code>[0-9]+</code> di belakangnya rakus. Jadi hindari mencampur keduanya dalam satu pola, atau coba dulu di contoh kecil. Untuk HTML atau JSON (format data bertingkat) sungguhan, pakai alat yang memahami formatnya, bukan regex.</p>`,
      ],
      cek: {
        q: "Teks <code>[a] dan [b]</code>. Pola mana yang mengambil <code>[a]</code> saja?",
        opsi: [
          { t: "<code>\\[.+\\]</code>", kenapa: "Rakus: mengambil dari [ pertama sampai ] terakhir." },
          { t: "<code>\\[[^\\]]+\\]</code>", benar: true, kenapa: "Isinya tidak boleh memuat ], jadi berhenti di penutup pertama." },
          { t: "<code>[.+]</code>", kenapa: "Ini kelas karakter: satu titik atau satu tanda tambah." },
        ],
      },
      latihan: ["sql-16-17"],
    },
    {
      title: "Regex atau LIKE, dan bagaimana di SQL Server?",
      topik: "REGEXP_LIKE",
      isi: [
        `<p>Tim lain memakai SQL Server dan bertanya apakah polamu bisa dipindahkan. Di PostgreSQL 15 ke atas ada fungsi <code>regexp_like</code> yang sama artinya dengan <code>~</code>:</p>`,
        { sql: `select count(*) filter (where regexp_like(sku_text, 'tk', 'i')) as tanpa_peduli_huruf,\n       count(*) filter (where regexp_like(sku_text, 'tk')) as huruf_persis\nfrom ${PASOK};`,
          note: "Bendera <code>i</code> membuat semua 61 cocok. Tanpa bendera, hanya yang ditulis huruf kecil." },
        `<p><b>SQL Server 2025</b> (versi 17) juga punya <code>REGEXP_LIKE</code>, beserta <code>REGEXP_REPLACE</code>, <code>REGEXP_SUBSTR</code>, <code>REGEXP_INSTR</code>, <code>REGEXP_COUNT</code>, <code>REGEXP_MATCHES</code>, dan <code>REGEXP_SPLIT_TO_TABLE</code>. Azure SQL Database juga. Di Fabric Data Warehouse yang tersedia baru fungsi yang menghasilkan satu nilai, dan statusnya masih pratinjau (preview); yang menghasilkan tabel belum ada. SQL Server 2022 dan yang lebih lama tidak punya regex.</p>
<pre class="code">-- T-SQL, SQL Server 2025
SELECT sku_text
FROM supplier_price_upload
WHERE REGEXP_LIKE(sku_text, '^TK-\\d{5}$');</pre>
<p>Hal yang perlu dicek sebelum memindahkan pola:</p>
<ul><li><code>REGEXP_LIKE</code>, <code>REGEXP_MATCHES</code>, dan <code>REGEXP_SPLIT_TO_TABLE</code> butuh <b>tingkat kecocokan</b> database (<i>compatibility level</i>, pengaturan yang menentukan fitur versi mana yang aktif) 170 atau lebih. <code>REGEXP_REPLACE</code>, <code>REGEXP_SUBSTR</code>, <code>REGEXP_INSTR</code>, dan <code>REGEXP_COUNT</code> jalan di tingkat mana pun.</li>
<li>Mesin regexnya berbeda (pustaka RE2). Penanda batas kata di sana <code>\\b</code>, sedangkan di PostgreSQL <code>\\y</code>, <code>\\m</code>, dan <code>\\M</code>.</li>
<li><code>REGEXP_REPLACE</code> di SQL Server mengganti <b>semua</b> kecocokan secara bawaan. Di PostgreSQL bawaannya hanya yang pertama.</li>
<li>Regex di SQL Server tidak mengikuti aturan bahasa kolom (collation). Huruf besar kecil diatur lewat bendera, bawaannya dibedakan.</li></ul>
<h3>Ringkasan tanda</h3>
<div class="tw"><table class="t"><tr><th>Tanda</th><th>Arti di regex</th><th>Padanan LIKE</th></tr>
<tr><td><code>.</code></td><td>satu karakter apa saja</td><td><code>_</code></td></tr>
<tr><td><code>.*</code></td><td>apa saja, sepanjang apa pun</td><td><code>%</code></td></tr>
<tr><td><code>^</code> <code>$</code></td><td>awal dan akhir teks</td><td>tidak perlu, LIKE sudah menutup seluruh teks</td></tr>
<tr><td><code>[0-9]</code> <code>[^0-9]</code> <code>\\d</code> <code>\\s</code> <code>\\w</code></td><td>kelas karakter</td><td>tidak ada</td></tr>
<tr><td><code>?</code> <code>+</code> <code>*</code> <code>{n,m}</code></td><td>berapa kali</td><td>tidak ada</td></tr>
<tr><td><code>|</code> <code>( )</code></td><td>pilihan dan kelompok</td><td>tidak ada</td></tr></table></div>
<p>Pakai <code>LIKE</code> kalau cukup "diawali", "diakhiri", atau "mengandung": lebih mudah dibaca. Pakai regex kalau bentuk teksnya yang diperiksa. Soal kecepatan, index biasa (B-tree) di PostgreSQL bisa membantu <code>LIKE 'TK%'</code> dan <code>~ '^TK'</code> karena awalnya pasti, asalkan database mengurutkan teks menurut kode karakternya (aturan urutan bernama C) atau index-nya dibuat dengan pilihan <code>text_pattern_ops</code>, yang khusus untuk pencarian awalan. Ia tidak membantu pola tanpa awalan pasti seperti <code>LIKE '%TK'</code>.</p>`,
      ],
      cek: {
        q: "Aplikasimu jalan di SQL Server 2022. Bagaimana memakai pola <code>REGEXP_LIKE</code> yang sudah kamu tulis di PostgreSQL?",
        opsi: [
          { t: "Pindahkan apa adanya, sintaksnya sama", kenapa: "SQL Server 2022 belum punya fungsi regex." },
          { t: "Tidak bisa di versi itu, pakai cara lain atau naikkan versi", benar: true, kenapa: "Regex baru ada mulai SQL Server 2025, selain di Azure SQL." },
          { t: "Ganti namanya menjadi LIKE, polanya tetap", kenapa: "LIKE tidak mengenal \\d, ^, atau pengulang." },
        ],
      },
      latihan: ["sql-16-18"],
    },
  ],
  jebakan: [
    "Subquery biasa di <code>FROM</code> tidak bisa melihat tabel di kirinya. Tambahkan <code>LATERAL</code>.",
    "<code>CROSS JOIN LATERAL</code> membuang baris kiri tanpa hasil.",
    "<code>DISTINCT ON</code> tanpa urutan yang lengkap memilih baris yang tidak bisa ditebak.",
    "<code>TABLESAMPLE SYSTEM</code> bisa memberi nol baris di tabel kecil.",
    "Tanpa <code>^</code> dan <code>$</code>, pola cocok di sebagian teks sudah cukup.",
    "Titik berarti karakter apa saja. Titik sungguhan ditulis <code>\\.</code>.",
    "<code>regexp_replace</code> di PostgreSQL hanya mengganti yang pertama tanpa bendera <code>g</code>.",
  ],
  perintah: [
    { kelompok: "Query per baris", bentuk: "FROM a CROSS JOIN LATERAL (SELECT ... WHERE b.k = a.k ORDER BY x LIMIT n) t", arti: "n baris per baris a. Yang tanpa hasil dibuang." },
    { bentuk: "FROM a LEFT JOIN LATERAL (SELECT ...) t ON true", arti: "Sama, tetapi semua baris a dipertahankan." },
    { bentuk: "FROM a CROSS JOIN LATERAL generate_series(1, a.n) AS s", arti: "Memperbanyak baris sebanyak isi kolom." },
    { bentuk: "SELECT DISTINCT ON (k) ... ORDER BY k, x DESC", arti: "Satu baris pertama per k. ORDER BY harus diawali k." },
    { bentuk: "FROM tabel TABLESAMPLE BERNOULLI (persen) REPEATABLE (benih)", arti: "Contoh acak per baris. SYSTEM mengundi per halaman." },
    { kelompok: "Regular expression", bentuk: "teks ~ 'pola'\nteks ~* 'pola'", arti: "Cocok. Versi * mengabaikan huruf besar kecil." },
    { bentuk: "teks !~ 'pola'", arti: "Tidak cocok." },
    { bentuk: "REGEXP_LIKE(teks, pola, 'i')", arti: "Sama dengan ~*. PostgreSQL 15 ke atas." },
    { bentuk: "REGEXP_REPLACE(teks, pola, pengganti, 'g')", arti: "Mengganti. \\1 untuk grup pertama. Tanpa g hanya yang pertama." },
    { bentuk: "REGEXP_SUBSTR(teks, pola)", arti: "Potongan pertama yang cocok, atau NULL." },
    { bentuk: "REGEXP_MATCH(teks, pola)", arti: "Array grup tangkapan dari kecocokan pertama." },
    { bentuk: "REGEXP_MATCHES(teks, pola, 'g')", arti: "Satu baris per kecocokan." },
    { bentuk: "REGEXP_COUNT(teks, pola)", arti: "Banyaknya kecocokan." },
    { bentuk: "REGEXP_SPLIT_TO_TABLE(teks, pola)", arti: "Memecah teks menjadi baris di setiap pemisah." },
    { kelompok: "Mesin lain", bentuk: "CROSS APPLY (SELECT TOP (n) ...) t", arti: "SQL Server: padanan CROSS JOIN LATERAL.", lain: true },
    { bentuk: "OUTER APPLY (SELECT ...) t", arti: "SQL Server: padanan LEFT JOIN LATERAL.", lain: true },
    { bentuk: "QUALIFY ROW_NUMBER() OVER (...) = 1", arti: "Snowflake: menyaring hasil window function.", lain: true },
  ],
  tsql: [
    { pg: "cross join lateral (... limit 3)", tsql: "CROSS APPLY (SELECT TOP (3) ...) t", note: "TOP menggantikan LIMIT." },
    { pg: "left join lateral (...) t on true", tsql: "OUTER APPLY (...) t", note: "Tanpa ON." },
    { pg: "select ... from (select ..., row_number() over (...) as ke from t) x where ke = 1", tsql: "SELECT ... FROM t QUALIFY ROW_NUMBER() OVER (...) = 1", note: "Hanya di Fabric Data Warehouse. Di SQL Server dan Azure SQL Database tetap pakai CTE atau subquery." },
    { pg: "teks ~ '^TK'", tsql: "REGEXP_LIKE(teks, '^TK')", note: "SQL Server 2025, compatibility level 170." },
    { pg: "regexp_replace(t, p, r, 'g')", tsql: "REGEXP_REPLACE(t, p, r)", note: "SQL Server mengganti semua secara bawaan." },
  ],
  summary: [
    "<code>LATERAL</code> menjalankan subquery untuk setiap baris kiri.",
    "Pilih <code>LATERAL</code>, <code>ROW_NUMBER</code>, atau <code>DISTINCT ON</code> dari banyaknya kelompok, besarnya kelompok, dan index, lalu ukur.",
    "<code>APPLY</code> adalah ejaan SQL Server untuk LATERAL. <code>QUALIFY</code> di Snowflake dan Fabric Data Warehouse menggantikan subquery di sekeliling window function.",
    "<code>TABLESAMPLE</code> untuk mencoba, bukan untuk melaporkan.",
    "Regex: jangkar, kelas, pengulang, lalu gabungkan. Uji dengan contoh sah dan contoh salah.",
    "<code>~</code> memeriksa, <code>regexp_replace</code> memperbaiki, <code>regexp_substr</code> dan <code>regexp_match</code> mengambil, <code>regexp_split_to_table</code> memecah.",
  ],
  sumber: [
    { judul: "PostgreSQL: LATERAL", url: "https://www.postgresql.org/docs/18/queries-table-expressions.html" },
    { judul: "PostgreSQL: DISTINCT ON dan TABLESAMPLE", url: "https://www.postgresql.org/docs/current/sql-select.html" },
    { judul: "PostgreSQL: index untuk pola", url: "https://www.postgresql.org/docs/18/indexes-types.html" },
    { judul: "PostgreSQL: pencocokan pola", url: "https://www.postgresql.org/docs/18/functions-matching.html" },
    { judul: "SQL Server: FROM, APPLY, TABLESAMPLE", url: "https://learn.microsoft.com/en-us/sql/t-sql/queries/from-transact-sql?view=sql-server-ver17" },
    { judul: "SQL Server: regular expression", url: "https://learn.microsoft.com/en-us/sql/relational-databases/regular-expressions/overview?view=sql-server-ver17" },
    { judul: "Fabric Data Warehouse: QUALIFY", url: "https://learn.microsoft.com/en-us/sql/t-sql/queries/select-qualify-clause-transact-sql?view=fabric" },
    { judul: "Fabric Data Warehouse: perintah T-SQL yang tersedia", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/tsql-surface-area" },
    { judul: "Snowflake: QUALIFY", url: "https://docs.snowflake.com/en/sql-reference/constructs/qualify" },
  ],
  drills,
};
