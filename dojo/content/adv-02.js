// Bagian 7, bab 2: NoSQL (tiket K02, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta alat dicek ke situs dokumentasi resmi dengan WebFetch (27 Nov 2026), bukan Context7 (kuota habis, disetujui pemilik kursus).
// Daftar klaim dan URL: docs/riset/2026-11-27-sumber-adv-02.md. Angka TokoKita dihitung dengan query dan Python di mesin.

// Tabel bantu untuk contoh dan soal: setiap pesanan Oktober 2025 sebagai satu dokumen jsonb.
const DOK = `create schema latihan;
create table latihan.pesanan_dok as
select o.order_id,
  jsonb_build_object(
    'order_id', o.order_id, 'customer_id', o.customer_id, 'channel', o.channel,
    'status', o.status, 'voucher_code', o.voucher_code,
    'items', (select jsonb_agg(jsonb_build_object('line_no', i.line_no, 'product_id', i.product_id, 'qty', i.qty,
                                                  'unit_price', i.unit_price::int, 'discount', i.discount::int) order by i.line_no)
              from app.order_items i where i.order_id = o.order_id)) as doc
from app.orders o
where o.order_ts >= date '2025-10-01' and o.order_ts < date '2025-11-01';`;

// Respons API buatan untuk soal Python: pesanan 100001 sampai 100003, isinya sama dengan app.orders dan app.order_items.
const RESPONS = `respons = '[{"order_id": 100001, "status": "completed", "pelanggan": {"customer_id": 151, "channel": "web"}, "items": [{"line_no": 1, "product_id": 74, "qty": 1, "unit_price": 31900, "discount": 0}, {"line_no": 2, "product_id": 25, "qty": 1, "unit_price": 296900, "discount": 0}]}, {"order_id": 100002, "status": "completed", "pelanggan": {"customer_id": 322, "channel": "web"}, "items": [{"line_no": 1, "product_id": 74, "qty": 1, "unit_price": 31900, "discount": 3200}, {"line_no": 2, "product_id": 82, "qty": 1, "unit_price": 160900, "discount": 16100}, {"line_no": 3, "product_id": 26, "qty": 1, "unit_price": 268900, "discount": 26900}]}, {"order_id": 100003, "status": "completed", "pelanggan": {"customer_id": 633, "channel": "android"}, "items": [{"line_no": 1, "product_id": 61, "qty": 1, "unit_price": 84900, "discount": 0}, {"line_no": 2, "product_id": 67, "qty": 1, "unit_price": 92900, "discount": 0}, {"line_no": 3, "product_id": 85, "qty": 1, "unit_price": 111900, "discount": 0}]}]'`;

// Kiriman buatan dari aplikasi yang skemanya berubah-ubah (bukan data TokoKita).
const KIRIMAN = `kiriman = [
    '{"order_id": 200001, "status": "completed", "shipping_fee": 15000}',
    '{"order_id": 200002, "status": "completed", "shipping_fee": "18000"}',
    '{"order_id": 200003, "status": "cancelled"}',
    '{"order_id": 200004, "state": "completed", "shipping_fee": 12000}',
    '{"order_id": 200005, "status": "shipped", "shipping_fee": null, "voucher": {"code": "HEMAT10"}}',
]`;

export default {
  id: "adv-02",
  part: "advanced",
  title: "NoSQL",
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
    { term: "database graf", def: "Database NoSQL yang menyimpan data sebagai simpul (node) dan hubungan (edge), keduanya boleh punya properti. Contoh: Neo4j." },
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
      title: "Kenapa ada NoSQL",
      html: `<p>Database relasional seperti PostgreSQL dan SQL Server menyimpan data di tabel yang sudah dinormalisasi. Skemanya ditentukan sebelum data masuk, disebut <i>schema-on-write</i> (skema diperiksa saat menulis). Database relasional menjaga constraint dan mendukung transaksi ACID yang mencakup banyak baris dan banyak tabel.</p>
<p><b>NoSQL</b> adalah sebutan untuk database <b>nonrelasional</b>. Menurut panduan arsitektur Azure, database jenis ini dioptimalkan untuk tiga hal: skema yang fleksibel, <i>horizontal scale</i> (menambah kapasitas dengan menambah server, bukan memperbesar satu server), dan pola akses tertentu. Sebagai gantinya, sebagian sifat relasional dilonggarkan, misalnya kekakuan skema dan cakupan transaksi.</p>
<p>Bab ini melihat NoSQL dari sisi data engineer: aplikasi menyimpan data di MongoDB atau Redis, lalu pipeline-mu mengekstraknya ke gudang data.</p>`,
    },
    {
      title: "Empat jenis NoSQL",
      html: `<p>Panduan arsitektur Azure membagi database nonrelasional utama menjadi empat jenis:</p>
<div class="tw"><table class="t"><tr><th>Jenis</th><th>Bentuk data</th><th>Contoh produk</th><th>Kegunaan yang disebut dokumentasi</th></tr>
<tr><td><b>Dokumen</b></td><td>Dokumen semi-terstruktur, biasanya JSON, berisi nilai, list, dan objek bersarang</td><td>MongoDB, Azure Cosmos DB for NoSQL</td><td>Katalog produk, manajemen konten, profil</td></tr>
<tr><td><b>Key-value</b></td><td>Satu nilai per kunci unik; dibaca lewat kunci</td><td>Redis, Azure Managed Redis</td><td><i>Cache</i> (salinan cepat data yang sering dibaca), sesi, profil pengguna</td></tr>
<tr><td><b>Wide-column</b> (<i>column-family</i>)</td><td>Baris berkolom jarang; kolom dikelompokkan dalam <i>column family</i></td><td>Apache Cassandra, HBase</td><td>Telemetri perangkat IoT (<i>Internet of Things</i>), personalisasi</td></tr>
<tr><td><b>Graf</b></td><td>Simpul (<i>node</i>) dan hubungan (<i>edge</i>), keduanya boleh punya properti</td><td>Neo4j; ekstensi graf di SQL Server</td><td>Jejaring sosial, jaringan penipuan, rantai pasok</td></tr></table></div>
<p>Satu produk bisa mendukung lebih dari satu jenis (<i>multimodel</i>). Contohnya Azure Cosmos DB, yang punya API untuk dokumen, MongoDB, Cassandra, Gremlin (graf), dan Table (key-value).</p>`,
    },
    {
      title: "Model dokumen: embed atau referensi",
      html: `<p>Di TokoKita yang relasional, satu pesanan tersebar di beberapa tabel: <code>app.orders</code> (kepala pesanan), <code>app.order_items</code> (barang), dan <code>app.products</code> (nama produk). Laporan menggabungkannya dengan JOIN.</p>
<p>Database dokumen memakai prinsip lain. Dokumentasi MongoDB menulisnya begini: data yang diakses bersama sebaiknya disimpan bersama. Hubungan antardata dimodelkan dengan dua cara:</p>
<ul><li><b>Embed</b> (menyisipkan): data terkait ditaruh di dalam dokumen induknya. MongoDB menyarankannya untuk hubungan "punya" atau "berisi", dan untuk data yang dibaca bersama.</li>
<li><b>Referensi</b>: data terkait disimpan di dokumen lain, dan induknya hanya menyimpan nomornya, mirip foreign key. MongoDB menyarankannya kalau sisi anak sangat banyak, kalau data yang disisipkan bisa tumbuh tanpa batas, atau kalau sisi anak bisa berdiri sendiri tanpa induknya.</li></ul>
<p>Terapkan ke TokoKita dengan data:</p>
<ul><li><b>Barang pesanan: embed.</b> Barang selalu dibaca bersama pesanannya, dan jumlahnya kecil: setiap pesanan punya 1 sampai 5 baris barang (12.007 pesanan, 28.495 baris barang).</li>
<li><b>Pelanggan: referensi.</b> Pelanggan ada tanpa pesanan, dan satu pelanggan bisa punya banyak pesanan, paling banyak 35. Menyalin data pelanggan ke setiap pesanan berarti mengubah puluhan dokumen saat ia pindah kota.</li>
<li><b>Nama produk: pilihan.</b> Menyalinnya ke dokumen pesanan mempercepat tampilan. Namun dokumentasi MongoDB mengingatkan: kalau data salinan sering berubah, referensi bisa jadi pilihan yang lebih baik.</li></ul>
<p>Jadi model dokumen tetap butuh desain, tetapi desainnya mengikuti cara aplikasi membaca data.</p>`,
    },
    {
      title: "jsonb di PostgreSQL",
      html: `<p>PostgreSQL bisa menyimpan dokumen JSON di kolom biasa, jadi kamu bisa mencoba model dokumen tanpa memasang database baru. Ada dua tipe:</p>
<ul><li><code>json</code> menyimpan salinan persis teks masukan, termasuk spasi, urutan kunci, dan kunci dobel. Teks itu diurai ulang setiap kali diolah.</li>
<li><code>jsonb</code> menyimpan JSON dalam bentuk biner yang sudah diurai. Sedikit lebih lambat saat ditulis, tetapi jauh lebih cepat saat diolah. Spasi dan urutan kunci tidak disimpan, dan kalau ada kunci dobel, hanya nilai terakhir yang dipakai. Dokumentasi PostgreSQL menyarankan sebagian besar aplikasi memakai <code>jsonb</code>.</li></ul>
<p>Tiga operator dasar:</p>
<ul><li><code>-&gt; 'kunci'</code> mengambil nilai kunci sebagai <code>jsonb</code>. <code>-&gt; 0</code> mengambil elemen pertama larik (nomor mulai dari 0; angka negatif menghitung dari belakang).</li>
<li><code>-&gt;&gt; 'kunci'</code> mengambil nilai yang sama sebagai <code>text</code>. Pakai ini untuk membandingkan atau mengubah tipe dengan <code>::int</code>.</li>
<li><code>a @&gt; b</code> bernilai true kalau dokumen <code>a</code> <b>memuat</b> dokumen <code>b</code>: setiap kunci dan nilai di <code>b</code> ada di <code>a</code>, dengan struktur yang sama.</li></ul>
<p>Kalau kunci tidak ada, operator pengambil mengembalikan NULL, bukan error. Di mesin Dojo, kolom bertipe <code>jsonb</code> diubah dulu ke teks dengan <code>::text</code> supaya isinya tampil di tabel hasil. Fungsi <code>jsonb_pretty()</code> juga mengubahnya menjadi teks berjorok.</p>`,
      examples: [
        { sql: `select '{"order_id": 100002, "status": "completed", "items": [{"qty": 1}, {"qty": 2}]}'::jsonb -> 'items' -> 1 ->> 'qty' as qty_barang_kedua,
       '{"b": 1, "a": 2, "a": 3}'::jsonb::text as urutan_dan_kunci_dobel,
       '{"status": "completed", "channel": "web"}'::jsonb @> '{"channel": "web"}' as memuat,
       '{"status": "completed"}'::jsonb ->> 'voucher_code' as kunci_tidak_ada`, note: "<code>-&gt; 'items' -&gt; 1</code> mengambil barang kedua, lalu <code>-&gt;&gt; 'qty'</code> mengambil qty-nya sebagai teks \"2\". Kolom kedua menunjukkan jsonb membuang urutan kunci dan memakai nilai terakhir dari kunci dobel: hasilnya <code>{\"a\": 3, \"b\": 1}</code>. Kunci yang tidak ada menghasilkan NULL." },
      ],
    },
    {
      title: "Menyusun pesanan TokoKita sebagai dokumen",
      html: `<p>Dua fungsi untuk membuat JSON dari baris tabel:</p>
<ul><li><code>jsonb_build_object('kunci1', nilai1, 'kunci2', nilai2, ...)</code> membuat satu objek dari pasangan kunci dan nilai.</li>
<li><code>jsonb_agg(nilai order by ...)</code> adalah fungsi agregasi yang mengumpulkan nilai banyak baris menjadi satu larik JSON. Tanpa ORDER BY di dalam kurungnya, urutan elemen tidak ditentukan.</li></ul>
<p>Contoh di bawah membuat dokumen pesanan 100002 dengan barang yang disisipkan. Subquery skalar mengumpulkan barangnya menjadi larik <code>items</code>, sedangkan nama produk ikut disalin.</p>`,
      examples: [
        { sql: `select jsonb_build_object(
  'order_id', o.order_id,
  'status', o.status,
  'customer_id', o.customer_id,
  'items', (select jsonb_agg(jsonb_build_object(
                     'line_no', i.line_no, 'product_name', p.product_name,
                     'qty', i.qty, 'unit_price', i.unit_price::int, 'discount', i.discount::int)
                   order by i.line_no)
            from app.order_items i
            join app.products p on p.product_id = i.product_id
            where i.order_id = o.order_id)
)::text as dokumen
from app.orders o
where o.order_id = 100002`, note: "Satu baris berisi seluruh pesanan: 3 barang, yang kedua Sapu Lantai Sinar. <code>customer_id</code> hanya nomor (referensi), sedangkan barangnya disisipkan. Urutan kunci di hasil berbeda dari urutan penulisan karena jsonb tidak menyimpan urutan kunci. <code>::int</code> membuang angka desimal ,00 supaya angkanya ringkas." },
      ],
    },
    {
      title: "Mencari dan membongkar dokumen",
      html: `<p>Contoh berikut memakai tabel bantu <code>latihan.pesanan_dok</code> yang dibuat otomatis: satu dokumen untuk setiap pesanan Oktober 2025, 590 dokumen. Kunci dokumennya <code>order_id</code>, <code>customer_id</code>, <code>channel</code>, <code>status</code>, <code>voucher_code</code>, dan <code>items</code> (larik berisi <code>line_no</code>, <code>product_id</code>, <code>qty</code>, <code>unit_price</code>, <code>discount</code>).</p>
<p><code>@&gt;</code> bisa mencari ke dalam larik: <code>doc @&gt; '{"items": [{"product_id": 74}]}'</code> berarti "ada barang dengan product_id 74", walaupun barang itu punya kunci lain. Menurut dokumentasi PostgreSQL, kolom jsonb bisa diberi index jenis GIN, yang dirancang untuk mencari kunci atau pasangan kunci-nilai di banyak dokumen.</p>
<p>Untuk mengubah larik menjadi baris, pakai <code>jsonb_array_elements(larik)</code>: satu baris per elemen. Fungsi ini ditulis di FROM, dan argumennya boleh memakai kolom dari tabel yang disebut sebelumnya. Hasilnya sama dengan JOIN ke <code>app.order_items</code>.</p>
<p>Bedakan JSON <code>null</code> dari kunci yang hilang. <code>voucher_code</code> pesanan tanpa voucher bernilai JSON <code>null</code> (kuncinya ada). Kunci yang tidak ada sama sekali juga menghasilkan NULL lewat <code>-&gt;&gt;</code>. Pakai operator <code>?</code> (apakah kunci ada) atau <code>jsonb_typeof()</code> kalau perbedaannya penting.</p>`,
      examples: [
        { setup: DOK, sql: `select count(*) as dokumen,
       count(*) filter (where doc @> '{"items": [{"product_id": 74}]}') as berisi_produk_74,
       count(*) filter (where doc ->> 'voucher_code' is null) as tanpa_voucher,
       count(*) filter (where doc ? 'voucher_code') as punya_kunci_voucher
from latihan.pesanan_dok`, note: "Dari 590 dokumen, 52 berisi produk 74. Ada 500 pesanan tanpa voucher, tetapi semua 590 dokumen tetap punya kunci <code>voucher_code</code>: nilai NULL dari tabel menjadi JSON null, bukan kunci yang hilang." },
        { setup: DOK, sql: `select d.doc ->> 'channel' as channel,
       sum((b ->> 'qty')::int) as total_qty
from latihan.pesanan_dok d
cross join jsonb_array_elements(d.doc -> 'items') as b
group by d.doc ->> 'channel'
order by channel`, note: "Setiap dokumen dipecah menjadi satu baris per barang. Totalnya 1.924 barang, sama dengan <code>sum(qty)</code> dari <code>app.order_items</code> untuk pesanan Oktober 2025. <code>-&gt;&gt;</code> memberi teks, jadi qty diubah dengan <code>::int</code> sebelum dijumlahkan." },
      ],
    },
    {
      title: "Skema fleksibel dan risikonya bagi data engineer",
      html: `<p>Dokumentasi MongoDB: secara bawaan, dokumen di satu koleksi (kumpulan dokumen, padanan tabel) tidak wajib punya kunci atau tipe data yang sama. Kunci baru bisa ditambahkan tanpa mengubah dokumen lama. Aturan tetap bisa dipasang lewat <i>schema validation</i> (validasi skema), tetapi itu pilihan, bukan bawaan.</p>
<p>Bagi data engineer yang mengekstrak data, akibatnya:</p>
<ul><li><b>Kunci hilang</b> di sebagian dokumen, misalnya pesanan lama yang dibuat sebelum kunci itu ada.</li>
<li><b>Tipe berubah</b>: angka di satu dokumen, teks di dokumen lain.</li>
<li><b>Nama kunci berubah</b>: <code>status</code> menjadi <code>state</code> setelah aplikasi diperbarui.</li>
<li><b>Struktur bersarang</b> yang harus diratakan sebelum masuk tabel.</li></ul>
<p>Jadi periksa isi kiriman sebelum memuatnya: hitung kunci dan tipe di <b>seluruh</b> dokumen, bukan di beberapa contoh. Contoh di bawah memakai lima dokumen buatan (bukan data TokoKita). Perhatikan bahwa pandas mencetak teks <code>"18000"</code> sama persis dengan angka 18000.</p>
<p>Kaitannya dengan DP-700: <b>mirroring</b> Azure Cosmos DB ke Fabric menangani hal yang sama. Menurut dokumentasinya, kunci baru menjadi kolom baru, kunci yang hilang menjadi null, kunci yang diganti namanya menyisakan dua kolom (lama dan baru), dan tipe yang tidak bisa diubah menjadi null. Data bersarang tampil sebagai teks JSON yang dibongkar dengan <code>OPENJSON</code> di T-SQL.</p>`,
      examples: [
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
print(df["shipping_fee"].dtype)`, note: "<code>shipping_fee</code> punya tiga tipe: int, str, dan NoneType (dari JSON null). <code>state</code> hanya muncul di satu dokumen. Objek bersarang <code>voucher</code> menjadi kolom <code>voucher.code</code>. Kolom <code>shipping_fee</code> bertipe object (campuran), jadi menjumlahkannya tanpa dibersihkan akan gagal atau salah." },
      ],
    },
    {
      title: "Meratakan dokumen dengan pandas.json_normalize",
      html: `<p><code>pd.json_normalize(data)</code> mengubah list dict (hasil <code>json.loads</code>) menjadi DataFrame. Objek bersarang menjadi kolom bernama dengan titik, misalnya <code>pelanggan.channel</code>; pemisahnya bisa diganti dengan argumen <code>sep</code>.</p>
<p>Larik di dalam dokumen, seperti <code>items</code>, tidak diratakan otomatis. Pakai dua argumen:</p>
<ul><li><code>record_path="items"</code>: setiap elemen larik menjadi satu baris.</li>
<li><code>meta=[...]</code>: kunci dokumen induk yang ikut disalin ke setiap baris. Kunci bersarang ditulis sebagai list, misalnya <code>["pelanggan", "channel"]</code>.</li></ul>
<p>Hasilnya sama dengan <i>grain</i> <code>app.order_items</code>: satu baris per barang per pesanan. Kalau kunci di <code>meta</code> tidak selalu ada, <code>json_normalize</code> membuat KeyError; <code>errors="ignore"</code> mengabaikan KeyError itu.</p>`,
      examples: [
        { lang: "py", setup: RESPONS, code: `import json
import pandas as pd

dokumen = json.loads(respons)
kepala = pd.json_normalize(dokumen)
print(list(kepala.columns))

barang = pd.json_normalize(dokumen, record_path="items", meta=["order_id", ["pelanggan", "channel"]])
print(barang[["order_id", "line_no", "product_id", "qty", "pelanggan.channel"]])
print(barang["order_id"].dtype)
barang["order_id"] = barang["order_id"].astype(int)
print((barang["qty"] * barang["unit_price"] - barang["discount"]).sum())`, note: "Tanpa <code>record_path</code>, <code>items</code> tetap satu kolom berisi list. Dengan <code>record_path</code>, 3 dokumen menjadi 8 baris, sama dengan baris <code>app.order_items</code> untuk pesanan 100001 sampai 100003. Kolom dari <code>meta</code> bertipe object di pandas 3.0.2 ini, jadi ubah dengan <code>astype(int)</code>. Totalnya 1.034.000 rupiah." },
      ],
    },
    {
      title: "MongoDB di laptop",
      html: `<p><b>MongoDB</b> adalah database dokumen. Image resminya di Docker Hub bernama <code>mongo</code>; tag <code>9.0.8</code> adalah versi yang ditunjuk <code>latest</code> saat bab ini ditulis. Server mendengarkan di port 27017 dan menyimpan data di <code>/data/db</code> di dalam container, jadi pasang volume di folder itu. Image ini sudah membawa <code>mongosh</code>, program baris perintah MongoDB.</p>
<ul><li><code>mongosh --eval "..."</code> menjalankan satu perintah JavaScript lalu mencetak hasilnya. <code>--quiet</code> melewati pesan pembuka.</li>
<li>Nama database ditulis sesudah <code>mongosh</code>, misalnya <code>mongosh tokokita</code>.</li>
<li><code>db.pesanan.insertOne({...})</code> menyimpan satu dokumen ke koleksi <code>pesanan</code>. Koleksi dibuat otomatis kalau belum ada. Kalau <code>_id</code> tidak diisi, MongoDB membuat ObjectId (nomor unik buatan MongoDB); <code>_id</code> yang sudah dipakai ditolak dengan error berkode E11000.</li>
<li><code>db.pesanan.countDocuments({ 'items.product_id': 82 })</code> menghitung dokumen yang larik <code>items</code>-nya punya <b>setidaknya satu</b> barang dengan product_id 82. Penulisan dengan titik ini disebut <i>dot notation</i>.</li></ul>
<p>Variabel <code>MONGO_INITDB_ROOT_USERNAME</code> dan <code>MONGO_INITDB_ROOT_PASSWORD</code> membuat pengguna root (semua hak) di database admin dan menyalakan autentikasi, tetapi hanya saat volume masih kosong. Latihan di bawah tidak membuka port ke laptop dan hanya diakses lewat <code>docker exec</code>.</p>`,
      examples: [
        { lang: "shell", code: `docker run -d --name latihan-mongo -v latihan-mongodata:/data/db mongo:9.0.8
docker exec latihan-mongo mongosh --quiet --eval "db.runCommand({ ping: 1 })"`, note: "Tunggu beberapa detik setelah baris pertama. Baris kedua mencetak <code>{ ok: 1 }</code> kalau server sudah siap." },
        { lang: "shell", code: `docker rm -f latihan-mongo
docker volume rm latihan-mongodata`, note: "Bersih-bersih setelah semua latihan selesai: container dihapus, lalu volume beserta datanya." },
      ],
    },
    {
      title: "Key-value: Redis",
      html: `<p><b>Redis</b> menyimpan data di memori dan diakses lewat kunci. Dokumentasinya menyebut Redis bisa dipakai sebagai database, cache, mesin <i>streaming</i>, dan perantara pesan. Nilai paling dasarnya <i>string</i> (deretan byte, maksimal 512 MB). Ada juga <i>hash</i> (pasangan field dan nilai, mirip dict), list, dan set.</p>
<ul><li><code>SET kunci nilai</code> menyimpan nilai dan menimpa nilai lama. <code>EX 600</code> membuat kunci kedaluwarsa setelah 600 detik; <code>NX</code> hanya menyimpan kalau kunci belum ada.</li>
<li><code>GET kunci</code> membaca nilai. <code>TTL kunci</code> memberi sisa umur dalam detik: -1 kalau kunci tidak punya batas waktu, -2 kalau kunci tidak ada.</li></ul>
<p>Nama kunci biasanya diberi awalan dengan titik dua, misalnya <code>keranjang:322</code> untuk keranjang pelanggan 322. Batas waktu cocok untuk keranjang belanja: data hilang sendiri kalau tidak dipakai.</p>
<p>Image resminya <code>redis</code>; tag <code>8.12.0</code> adalah versi yang ditunjuk <code>latest</code> saat bab ini ditulis. Data disimpan di <code>/data</code>. Halaman image mengingatkan bahwa mode perlindungan mati secara bawaan, sehingga port yang dibuka dengan <code>-p</code> bisa diakses tanpa password. Karena itu latihan ini tidak membuka port. Saat keluarannya tidak ke terminal, misalnya lewat <code>docker exec</code> tanpa <code>-t</code>, <code>redis-cli</code> mencetak nilai mentah tanpa tulisan <code>(integer)</code>.</p>`,
      examples: [
        { lang: "shell", code: `docker run -d --name latihan-redis redis:8.12.0
docker exec latihan-redis redis-cli PING
docker exec latihan-redis redis-cli SET keranjang:322 3 EX 600
docker exec latihan-redis redis-cli TTL keranjang:322
docker rm -f latihan-redis`, note: "PING dijawab PONG. SET dijawab OK, dan TTL mencetak sisa detik, misalnya 600. Baris terakhir menghapus container setelah selesai mencoba." },
      ],
    },
    {
      title: "Wide-column dan graf",
      html: `<p><b>Apache Cassandra</b> (wide-column) memodelkan data berdasarkan query. Menurut dokumentasinya, Cassandra tidak mendukung JOIN, jadi semua kolom yang dibutuhkan satu query dikumpulkan di satu tabel. Data yang sama boleh disalin ke beberapa tabel, satu tabel per pola query. Bagian pertama <i>primary key</i> adalah <b>kunci partisi</b>, yang menentukan di partisi mana baris disimpan. Kolom sesudahnya adalah <b>kolom clustering</b>, yang mengurutkan baris di dalam partisi.</p>
<pre>CREATE TABLE pesanan_per_pelanggan (
    customer_id int,
    order_ts timestamp,
    order_id int,
    status text,
    PRIMARY KEY ((customer_id), order_ts)
) WITH CLUSTERING ORDER BY (order_ts DESC);</pre>
<p>Tabel ini menjawab satu pertanyaan dengan cepat: "pesanan terbaru pelanggan X". Semua pesanan satu pelanggan ada di satu partisi, sudah urut dari yang terbaru.</p>
<p><b>Database graf</b> seperti Neo4j menyimpan simpul (misalnya Pelanggan, Produk), hubungan bernama yang punya arah (misalnya MEMBELI), dan properti di keduanya. Bahasa query Neo4j bernama Cypher. Jenis ini kuat untuk pertanyaan yang menelusuri hubungan berlapis, misalnya akun-akun yang memakai alamat dan kartu yang sama.</p>`,
    },
    {
      title: "Konsistensi: kuat lawan eventual",
      html: `<p>Database terdistribusi menyalin setiap tulisan ke beberapa <b>replika</b> supaya tetap jalan saat satu server mati dan supaya dekat dengan pengguna. Salinan itu tidak sampai ke semua replika pada saat yang sama, sehingga muncul pertanyaan: kalau kamu membaca dari replika lain, apa yang kamu lihat?</p>
<ul><li><b>Konsistensi kuat</b>: pembacaan selalu mengembalikan versi terbaru yang sudah di-commit (disimpan permanen oleh transaksi). Bayarannya, menulis lebih lambat karena harus menunggu replika lain.</li>
<li><b>Eventual consistency</b>: replika akhirnya sama, tetapi sebuah pembacaan bisa mengembalikan nilai lama, bahkan lebih lama dari yang pernah dibaca sebelumnya. Dokumentasi Azure menyebutnya cocok kalau urutan tidak penting, misalnya jumlah suka.</li></ul>
<p>Azure Cosmos DB menyediakan lima tingkat, dari terkuat:</p>
<ol><li><b>Strong</b>: selalu membaca tulisan terbaru yang sudah di-commit.</li>
<li><b>Bounded staleness</b>: ketertinggalan antarwilayah selalu di bawah batas, K versi atau T detik.</li>
<li><b>Session</b>: di dalam satu sesi klien, kamu selalu bisa membaca tulisanmu sendiri. Ini tingkat bawaan akun Cosmos DB, dan menurut dokumentasinya paling banyak dipakai.</li>
<li><b>Consistent prefix</b>: tulisan yang dikirim bersama dalam satu transaksi selalu terlihat bersama, tidak pernah setengah.</li>
<li><b>Eventual</b>: tanpa jaminan urutan.</li></ol>
<p>Akibatnya bagi data engineer: ekstrak dari replika yang belum lengkap bisa melewatkan tulisan terbaru. Saran: saat memakai watermark, ambil ulang jendela waktu yang sedikit tumpang-tindih, lalu buang baris dobel saat memuat.</p>`,
    },
    {
      title: "Kapan tetap memilih relasional",
      html: `<p>Panduan arsitektur Azure memberi pedoman pemilihan berdasarkan kebutuhan:</p>
<div class="tw"><table class="t"><tr><th>Kebutuhan</th><th>Pilih</th></tr>
<tr><td>Transaksi ketat yang mencakup banyak entitas</td><td>Relasional</td></tr>
<tr><td>Bentuk data yang terus berubah, API berbasis JSON</td><td>Dokumen</td></tr>
<tr><td>Pembacaan per kunci yang sangat cepat, cache</td><td>Key-value</td></tr>
<tr><td>Telemetri lebar, jarang, dan banyak ditulis</td><td>Wide-column atau database time series (khusus data berurutan waktu)</td></tr>
<tr><td>Penelusuran hubungan yang dalam</td><td>Graf</td></tr>
<tr><td>Analisis riwayat dalam jumlah besar</td><td>Analitik/OLAP</td></tr></table></div>
<p>Panduan yang sama menyebut tanda bahaya: kalau query JOIN dadakan di database dokumen terus bertambah, tambahkan model relasional untuk membaca. Pembayaran dan rekonsiliasi keuangan TokoKita butuh transaksi yang mencakup banyak tabel dan constraint, jadi tetap relasional. Katalog produk dengan atribut yang berbeda per kategori cocok untuk dokumen.</p>
<p>Pilihannya juga tidak harus salah satu. PostgreSQL dengan <code>jsonb</code> dan SQL Server dengan fungsi JSON menyimpan kolom relasional dan dokumen di tabel yang sama. Untuk analisis, data dari NoSQL tetap dimuat ke gudang data atau lakehouse, misalnya lewat mirroring Cosmos DB ke OneLake.</p>`,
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
  drills: [
    {
      id: "adv-02-01", kind: "choice",
      prompt: "Aplikasi TokoKita ingin menyimpan keranjang belanja sementara. Keranjang selalu diambil lewat nomor pelanggan dan harus hilang sendiri kalau tidak disentuh selama 30 menit. Jenis database mana yang paling sesuai?",
      options: ["Database graf", "Key-value store seperti Redis, dengan batas waktu kedaluwarsa", "Wide-column seperti Cassandra", "Tabel fakta di gudang data"],
      answer: 1,
      why: "Aksesnya selalu lewat satu kunci (nomor pelanggan) dan datanya sementara. Redis membaca per kunci dengan cepat, dan <code>SET ... EX 1800</code> membuat kunci kedaluwarsa sendiri setelah 30 menit.",
      hint: "Perhatikan cara datanya diambil dan berapa lama data itu perlu hidup.",
    },
    {
      id: "adv-02-02", kind: "choice",
      prompt: "Kamu merancang koleksi <code>pesanan</code> di MongoDB untuk TokoKita. Setiap pesanan punya 1 sampai 5 barang yang selalu ditampilkan bersama pesanannya, dan satu pelanggan bisa punya puluhan pesanan. Desain mana yang sesuai pedoman MongoDB?",
      options: [
        "Sisipkan data pelanggan lengkap di setiap pesanan, dan simpan barang di koleksi terpisah",
        "Sisipkan barang di dalam dokumen pesanan, dan simpan pelanggan sebagai referensi (customer_id)",
        "Sisipkan semua pesanan di dalam satu dokumen pelanggan",
        "Simpan setiap kolom tabel relasional sebagai koleksi sendiri",
      ],
      answer: 1,
      why: "Barang adalah bagian dari pesanan, jumlahnya kecil, dan dibaca bersama, jadi disisipkan. Pelanggan bisa berdiri sendiri dan punya banyak pesanan; menyalinnya ke setiap pesanan berarti mengubah banyak dokumen saat datanya berubah. Menyisipkan semua pesanan di dokumen pelanggan membuat dokumen tumbuh tanpa batas.",
      hint: "Ingat tiga alasan memakai referensi: sisi anak sangat banyak, tumbuh tanpa batas, atau bisa berdiri sendiri.",
    },
    {
      id: "adv-02-03", kind: "choice",
      prompt: "Akun Azure Cosmos DB memakai tingkat konsistensi bawaannya. Pelanggan menulis ulasan, lalu memuat ulang halaman di sesi yang sama. Apa yang dijamin?",
      options: [
        "Tidak ada jaminan; ulasannya mungkin belum terlihat",
        "Pelanggan itu pasti melihat ulasannya sendiri, karena tingkat bawaannya Session (membaca tulisan sendiri di dalam satu sesi)",
        "Semua pengguna di semua wilayah langsung melihat ulasan itu, karena bawaannya Strong",
        "Ulasan baru terlihat setelah K versi atau T detik",
      ],
      answer: 1,
      why: "Tingkat bawaan akun Cosmos DB adalah Session: di dalam satu sesi klien, pembacaan selalu menghormati tulisan sesi itu sendiri. Pengguna lain di sesi berbeda bisa melihatnya sedikit lebih lambat.",
      hint: "Tingkat bawaan Cosmos DB adalah tingkat ketiga dari lima.",
    },
    {
      id: "adv-02-04", kind: "sql",
      setup: DOK,
      prompt: "Tabel <code>latihan.pesanan_dok</code> (kolom <code>order_id</code> dan <code>doc</code> bertipe jsonb) berisi dokumen pesanan Oktober 2025. Tampilkan <code>order_id</code> dan <code>customer_id</code> (sebagai bilangan bulat, diambil dari dokumen) untuk dokumen dengan channel <code>ios</code> dan status <code>returned</code>, urut menurut order_id.",
      start: "select order_id\nfrom latihan.pesanan_dok\n",
      solution: `select order_id, (doc ->> 'customer_id')::int as customer_id
from latihan.pesanan_dok
where doc ->> 'channel' = 'ios'
  and doc ->> 'status' = 'returned'
order by order_id`,
      ordered: true,
      why: "<code>-&gt;&gt;</code> mengambil nilai sebagai teks, sehingga bisa dibandingkan dengan teks biasa dan diubah ke int dengan <code>::int</code>. Cara lain untuk syaratnya: <code>doc @&gt; '{\"channel\": \"ios\", \"status\": \"returned\"}'</code>.",
      hint: "Pakai <code>doc -&gt;&gt; 'channel'</code> dan <code>doc -&gt;&gt; 'status'</code> di WHERE.",
    },
    {
      id: "adv-02-05", kind: "sql",
      setup: DOK,
      prompt: "Dengan operator <code>@&gt;</code>, hitung dokumen di <code>latihan.pesanan_dok</code> yang berisi barang dengan <code>product_id</code> 82. Tampilkan satu kolom berisi jumlahnya.",
      start: "select count(*)\nfrom latihan.pesanan_dok\nwhere ",
      solution: `select count(*) as jumlah
from latihan.pesanan_dok
where doc @> '{"items": [{"product_id": 82}]}'`,
      why: "Dokumen di kanan <code>@&gt;</code> cukup memuat bagian yang dicari: larik <code>items</code> dengan satu objek berisi <code>product_id</code> 82. Barang lain dan kunci lain di objek itu boleh ada. Nilai 82 ditulis sebagai angka JSON, bukan teks \"82\".",
      hint: "Tulis dokumen pencarian sebagai teks JSON: <code>'{\"items\": [{\"product_id\": ...}]}'</code>.",
    },
    {
      id: "adv-02-06", kind: "fix",
      setup: DOK,
      prompt: "Query ini ingin menghitung dokumen berstatus <code>completed</code>, tetapi error. Perbaiki.",
      start: `select count(*) as jumlah
from latihan.pesanan_dok
where doc -> 'status' = 'completed'`,
      solution: `select count(*) as jumlah
from latihan.pesanan_dok
where doc ->> 'status' = 'completed'`,
      why: "<code>-&gt;</code> mengembalikan jsonb, sehingga teks <code>'completed'</code> di kanan ikut dibaca sebagai JSON dan ditolak karena teks JSON harus berkutip ganda. <code>-&gt;&gt;</code> mengembalikan teks biasa. Hasilnya 482 dokumen.",
      hint: "Operator mana yang mengembalikan text?",
    },
    {
      id: "adv-02-07", kind: "sql",
      setup: DOK,
      prompt: "Bongkar larik <code>items</code> di <code>latihan.pesanan_dok</code> dengan <code>jsonb_array_elements</code>. Tampilkan <code>status</code> (teks dari dokumen) dan <code>nilai_barang</code>, yaitu jumlah <code>qty * unit_price - discount</code> semua barang, per status, urut menurut status.",
      start: `select d.doc ->> 'status' as status
from latihan.pesanan_dok d
`,
      solution: `select d.doc ->> 'status' as status,
       sum((b ->> 'qty')::int * (b ->> 'unit_price')::int - (b ->> 'discount')::int) as nilai_barang
from latihan.pesanan_dok d
cross join jsonb_array_elements(d.doc -> 'items') as b
group by d.doc ->> 'status'
order by status`,
      ordered: true,
      why: "<code>jsonb_array_elements</code> menghasilkan satu baris per barang, dan argumennya boleh memakai kolom <code>d.doc</code> dari tabel sebelumnya. Setiap nilai diambil sebagai teks lalu diubah ke int sebelum dihitung. Total semua status 274.329.100, sama dengan hitungan dari <code>app.order_items</code> untuk Oktober 2025.",
      hint: "<code>cross join jsonb_array_elements(d.doc -&gt; 'items') as b</code>, lalu ambil <code>b -&gt;&gt; 'qty'</code> dan seterusnya.",
    },
    {
      id: "adv-02-08", kind: "sql",
      prompt: "Susun dokumen pesanan 100003 dari <code>app.orders</code> dan <code>app.order_items</code>. Dokumen berisi kunci <code>order_id</code>, <code>status</code>, dan <code>items</code>: larik objek dengan kunci <code>line_no</code>, <code>product_id</code>, dan <code>qty</code>, urut menurut line_no. Semua angka apa adanya dari tabel. Tampilkan satu kolom: dokumen yang diubah ke teks dengan <code>::text</code>.",
      start: `select jsonb_build_object('order_id', o.order_id)::text as dokumen
from app.orders o
where o.order_id = 100003`,
      solution: `select jsonb_build_object(
  'order_id', o.order_id,
  'status', o.status,
  'items', (select jsonb_agg(jsonb_build_object('line_no', i.line_no, 'product_id', i.product_id, 'qty', i.qty) order by i.line_no)
            from app.order_items i
            where i.order_id = o.order_id)
)::text as dokumen
from app.orders o
where o.order_id = 100003`,
      why: "Subquery skalar mengumpulkan barang dengan <code>jsonb_agg(... order by i.line_no)</code> menjadi satu larik, lalu larik itu menjadi nilai kunci <code>items</code>. Urutan kunci yang kamu tulis tidak berpengaruh, karena jsonb selalu menyusun ulang kuncinya. Pesanan ini punya 3 barang: produk 61, 67, dan 85.",
      hint: "Lihat contoh pesanan 100002 di bagian \"Menyusun pesanan TokoKita sebagai dokumen\", lalu kurangi kuncinya.",
    },
    {
      id: "adv-02-09", kind: "number",
      prompt: "Alasan pelanggan dijadikan referensi, bukan disisipkan: satu pelanggan bisa punya banyak pesanan. Berapa pesanan terbanyak yang dimiliki satu pelanggan di <code>app.orders</code>?",
      answerSql: `select max(jumlah) from (select count(*) as jumlah from app.orders group by customer_id) as x`,
      why: "Hitung pesanan per pelanggan, lalu ambil maksimumnya: 35. Kalau data pelanggan disalin ke setiap pesanan, perubahan alamat pelanggan itu harus ditulis ke 35 dokumen.",
      hint: "GROUP BY customer_id di dalam subquery, lalu MAX di luar.",
    },
    {
      id: "adv-02-10", kind: "py",
      setup: RESPONS,
      prompt: "Variabel <code>respons</code> (sudah disiapkan) berisi teks JSON tiga dokumen pesanan dengan larik <code>items</code>. Ubah dengan <code>json.loads</code>, ratakan dengan <code>pd.json_normalize</code> memakai <code>record_path=\"items\"</code> dan <code>meta=[\"order_id\"]</code>, lalu cetak dua baris: jumlah baris DataFrame, dan total <code>qty * unit_price - discount</code> sebagai bilangan bulat.",
      start: `import json
import pandas as pd

dokumen = json.loads(respons)
df = pd.json_normalize(dokumen)
print(len(df))`,
      solution: `import json
import pandas as pd

dokumen = json.loads(respons)
df = pd.json_normalize(dokumen, record_path="items", meta=["order_id"])
print(len(df))
print(int((df["qty"] * df["unit_price"] - df["discount"]).sum()))`,
      why: "Tanpa <code>record_path</code>, hasilnya 3 baris (satu per dokumen) dan <code>items</code> tetap berupa list. Dengan <code>record_path=\"items\"</code>, setiap barang menjadi satu baris: 8 baris, sama dengan <code>app.order_items</code> untuk pesanan 100001 sampai 100003. Totalnya 1034000.",
      hint: "Tambahkan <code>record_path</code> dan <code>meta</code> ke <code>pd.json_normalize</code>.",
    },
    {
      id: "adv-02-11", kind: "py",
      setup: KIRIMAN,
      prompt: "Variabel <code>kiriman</code> (sudah disiapkan) berisi lima teks JSON pesanan dari aplikasi yang skemanya berubah-ubah. Periksa seluruh dokumen, lalu cetak dua baris: <code>tanpa status:</code> diikuti order_id dokumen yang tidak punya kunci <code>status</code>, dan <code>ongkir bermasalah:</code> diikuti order_id dokumen yang <code>shipping_fee</code>-nya tidak ada atau bukan int. Pisahkan order_id dengan koma tanpa spasi, urut seperti di kiriman, misalnya <code>tanpa status: 200009</code>.",
      start: `import json

dokumen = [json.loads(baris) for baris in kiriman]
`,
      solution: `import json

dokumen = [json.loads(baris) for baris in kiriman]
tanpa_status = [str(d["order_id"]) for d in dokumen if "status" not in d]
ongkir = [str(d["order_id"]) for d in dokumen if not isinstance(d.get("shipping_fee"), int)]
print("tanpa status: " + ",".join(tanpa_status))
print("ongkir bermasalah: " + ",".join(ongkir))`,
      why: "Dokumen 200004 memakai kunci <code>state</code>, bukan <code>status</code>. Ongkir bermasalah ada di 200002 (teks \"18000\"), 200003 (kunci tidak ada), dan 200005 (null). <code>d.get(\"shipping_fee\")</code> memberi None untuk kunci yang hilang, dan <code>isinstance</code> menolak teks dan None sekaligus.",
      hint: "<code>\"status\" not in d</code> memeriksa kunci. Untuk tipe, pakai <code>isinstance(nilai, int)</code>.",
    },
    {
      id: "adv-02-12", kind: "paste",
      prompt: "Jalankan MongoDB dengan image resmi, lalu pastikan servernya menjawab. Tempel keluaran perintah kedua.",
      command: `docker run -d --name latihan-mongo -v latihan-mongodata:/data/db mongo:9.0.8
docker exec latihan-mongo mongosh --quiet --eval "db.runCommand({ ping: 1 })"`,
      expect: String.raw`\{\s*ok:\s*1\s*\}`,
      sampleOutput: "{ ok: 1 }",
      why: "Perintah <code>ping</code> hanya memeriksa bahwa server menjawab. <code>{ ok: 1 }</code> berarti MongoDB di container sudah siap menerima perintah.",
      hint: "Kalau muncul pesan sambungan ditolak (ECONNREFUSED), server belum selesai menyala: tunggu beberapa detik lalu ulangi baris kedua. Kalau nama latihan-mongo sudah dipakai, hapus dulu dengan <code>docker rm -f latihan-mongo</code>.",
    },
    {
      id: "adv-02-13", kind: "paste",
      prompt: "Masih dengan container latihan-mongo: simpan dokumen pesanan 100002 dengan barang yang disisipkan, lalu hitung dokumen yang punya barang dengan product_id 82. Tempel seluruh keluarannya.",
      command: `docker exec latihan-mongo mongosh tokokita --quiet --eval "db.pesanan.insertOne({ _id: 100002, status: 'completed', customer_id: 322, items: [ { line_no: 1, product_id: 74, qty: 1 }, { line_no: 2, product_id: 82, qty: 1 }, { line_no: 3, product_id: 26, qty: 1 } ] })"
docker exec latihan-mongo mongosh tokokita --quiet --eval "db.pesanan.countDocuments({ 'items.product_id': 82 })"`,
      expect: String.raw`(?=[\s\S]*insertedId:\s*100002)[\s\S]*^\s*1\s*$`,
      sampleOutput: "{ acknowledged: true, insertedId: 100002 }\n1",
      why: "<code>insertOne</code> membuat database <code>tokokita</code> dan koleksi <code>pesanan</code> sendiri, lalu melaporkan <code>_id</code> dokumen yang disimpan. <code>'items.product_id': 82</code> cocok dengan dokumen yang larik items-nya punya setidaknya satu barang bernomor produk 82, jadi hasilnya 1.",
      hint: "Kalau muncul E11000 duplicate key, dokumen 100002 sudah tersimpan dari percobaan sebelumnya; jalankan baris kedua saja dan tempel keluarannya bersama baris <code>insertedId</code> dari percobaan pertama.",
    },
    {
      id: "adv-02-14", kind: "paste",
      prompt: "Jalankan Redis dengan image resmi, simpan keranjang pelanggan 322 yang kedaluwarsa dalam 600 detik, lalu baca nilai dan sisa umurnya. Tempel seluruh keluarannya.",
      command: `docker run -d --name latihan-redis redis:8.12.0
docker exec latihan-redis redis-cli PING
docker exec latihan-redis redis-cli SET keranjang:322 3 EX 600
docker exec latihan-redis redis-cli GET keranjang:322
docker exec latihan-redis redis-cli TTL keranjang:322`,
      expect: String.raw`^PONG\s*$[\s\S]*^OK\s*$[\s\S]*^"?3"?\s*$[\s\S]*^(\(integer\)\s*)?(600|5\d\d)\s*$`,
      sampleOutput: "4f1c2a9e0b7d5c3e8a6f1b2d4c7e9a0b3d5f7e1c2a4b6d8f0e2c4a6b8d0f2e4\nPONG\nOK\n3\n600",
      why: "PONG berarti server menjawab. SET dengan <code>EX 600</code> menyimpan nilai 3 di bawah kunci <code>keranjang:322</code> dengan batas umur 600 detik, dan TTL melaporkan sisanya. Setelah 600 detik, GET akan memberi nilai kosong karena kuncinya sudah hilang.",
      hint: "Baris pertama mencetak id container yang panjang; itu normal. Kalau TTL mencetak -2, kuncinya tidak ada: periksa ejaan kunci di perintah SET dan TTL.",
    },
    {
      id: "adv-02-15", kind: "explain",
      prompt: "Jelaskan dengan kalimatmu sendiri kenapa skema fleksibel di database dokumen menjadi risiko bagi data engineer, dan apa yang kamu lakukan sebelum memuat data dari database seperti itu ke gudang data.",
      model: "Di database dokumen, setiap dokumen boleh punya kunci dan tipe yang berbeda. Aplikasi bisa menambah kunci, mengganti nama kunci, atau mengubah angka menjadi teks tanpa memberi tahu tim data. Akibatnya, saat diekstrak, kolom bisa tiba-tiba kosong, berganti nama, atau berisi campuran tipe, sehingga hitungan diam-diam salah atau pemuatan gagal. Sebelum memuat, saya memeriksa seluruh kiriman: kunci apa saja yang ada, berapa dokumen yang tidak punya kunci wajib, dan tipe apa saja di setiap kunci. Dokumen yang melanggar aturan dipisahkan dan dilaporkan, nilai diubah ke tipe yang benar secara eksplisit, dan struktur bersarang diratakan dengan aturan yang tertulis. Kalau bisa, saya juga meminta tim aplikasi memasang validasi skema untuk kunci yang penting.",
      hint: "Pikirkan empat perubahan: kunci hilang, tipe berubah, nama kunci berubah, dan data bersarang.",
    },
    {
      id: "adv-02-16", kind: "explain", level: "wawancara",
      prompt: "Pertanyaan wawancara: \"Tim aplikasi TokoKita ingin memindahkan semua data, termasuk pesanan dan pembayaran, dari PostgreSQL ke MongoDB karena dianggap lebih modern. Apa pendapatmu sebagai data engineer?\"",
      model: "Saya akan mulai dari pola akses dan kebutuhan datanya, bukan dari label modern. Pembayaran dan rekonsiliasi keuangan butuh transaksi yang mencakup beberapa tabel dan constraint yang ketat, dan pedoman arsitektur Azure menyarankan database relasional untuk transaksi lintas entitas seperti itu. Pesanan dengan barangnya memang cocok dibentuk sebagai dokumen karena selalu dibaca bersama, tetapi PostgreSQL sudah bisa menyimpannya di kolom jsonb tanpa pindah database. Bagian yang bentuknya sering berubah, misalnya atribut produk per kategori, bisa dipertimbangkan untuk model dokumen. Dari sisi data, pemindahan berarti pipeline ekstrak harus siap menghadapi skema fleksibel: kunci hilang, tipe berubah, dan data bersarang. Untuk laporan, data tetap dimuat ke gudang data atau lakehouse. Usul saya: tetapkan dulu masalah apa yang mau diselesaikan, lalu pilih model per bagian data, bukan memindahkan semuanya sekaligus.",
      hint: "Pisahkan data per kebutuhan: transaksi keuangan, pesanan yang dibaca utuh, dan data yang bentuknya sering berubah.",
    },
  ],
};
