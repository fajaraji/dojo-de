// Soal bab career-03. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
    { id: "career-03-01", kind: "choice", prompt: "Di kategori 13 (Alat Pembersih), harga termurah adalah 27.900 (1 produk), lalu 31.900 (2 produk), lalu 52.900 (1 produk), lalu 54.900. Pewawancara meminta \"semua produk dengan tiga harga termurah\". Kamu memberi nomor dengan <code>dense_rank() over (order by list_price)</code> lalu menyaring nomor &lt;= 3. Berapa baris hasilnya?",
      options: ["3", "4", "5", "12"], answer: 1,
      why: "DENSE_RANK memberi 1 untuk 27.900, 2 untuk kedua produk 31.900, dan 3 untuk 52.900, tanpa loncatan. Jadi ada 4 produk. Dengan RANK, produk 52.900 mendapat 4 sehingga hasilnya hanya 3 baris; dengan ROW_NUMBER juga 3 baris, tetapi satu harga hilang dari \"tiga harga termurah\".",
      hint: "Lihat contoh ongkir termurah: DENSE_RANK tidak meloncat setelah nilai seri." },
    { id: "career-03-02", kind: "choice", prompt: "Kamu menulis <code>select ... , row_number() over (partition by category_id order by list_price) as rn from app.products where rn &lt;= 3</code>. Apa yang terjadi di PostgreSQL?",
      options: ["Query berjalan dan memberi tiga produk termurah di setiap kategori", "Query ditolak, karena kolom rn belum ada saat WHERE dijalankan", "Query berjalan, tetapi syarat rn diabaikan begitu saja", "Query berjalan kalau ditambah GROUP BY category_id"], answer: 1,
      why: "Alias di SELECT belum dikenal di WHERE, dan menurut dokumentasi PostgreSQL window function hanya boleh dipakai di daftar SELECT dan ORDER BY. Polanya selalu dua tingkat: CTE (atau subquery) menghitung nomor, query luar menyaring.",
      hint: "Ingat urutan logis query: FROM, WHERE, GROUP BY, lalu SELECT." },
    { id: "career-03-03", kind: "choice", level: "wawancara", prompt: "Pipeline harian memuat penjualan 31 Oktober 2025 ke tabel ringkasan dengan INSERT. Pemuatan gagal di tengah, dijalankan ulang, dan sekarang dashboard menampilkan angka 31 Oktober dua kali lipat. Perbaikan mana yang membuat pemuatan idempoten?",
      options: ["Menambah jadwal supaya pipeline berjalan dua kali setiap hari", "Delete-insert per tanggal dalam satu transaksi, atau upsert", "Meminta tim dashboard membagi dua angka yang terlihat aneh", "Mengganti query dashboard dengan SELECT DISTINCT"], answer: 1,
      why: "Idempoten berarti dijalankan sekali atau berkali-kali, isi tabel tujuan akhirnya sama. Delete-insert per tanggal di satu transaksi, atau upsert dengan kunci tanggal, memenuhi itu. Pilihan lain hanya menutupi gejala di tempat lain.",
      hint: "Ingat pola load yang aman diulang di bab Load bertahap." },
    { id: "career-03-04", kind: "choice", prompt: "Menurut National Careers Service, apa yang termasuk bagian <b>Result</b> di metode STAR?",
      options: ["Tugas yang diberikan atasan kepadamu saat itu", "Hasil tindakanmu dan apa yang kamu pelajari", "Daftar alat yang kamu kuasai dan pakai di sana", "Keadaan tim sebelum kamu ikut bergabung"], answer: 1,
      why: "Situation adalah keadaan, Task adalah tugas, Action adalah tindakanmu, dan Result adalah hasilnya serta pelajaran yang kamu ambil. Hasil yang berupa angka (misalnya selisih yang turun menjadi Rp 0) lebih mudah dipercaya.",
      hint: "R = Result. Ada dua hal yang disebut di bagian ini." },
    { id: "career-03-05", kind: "sql", level: "wawancara", prompt: "N teratas per kelompok. Penjualan bersih = jumlah <code>qty * unit_price - discount</code> dari <code>app.order_items</code>, untuk pesanan yang dibuat 1 Juli sampai 30 September 2025 (menurut <code>order_ts</code>), tanpa pesanan berstatus cancelled. Untuk setiap kategori (<code>app.categories</code>, lewat <code>app.products.category_id</code>), tampilkan 2 produk dengan penjualan bersih terbesar. Kalau ada yang seri, semua yang seri ikut (pakai RANK). Kolom: <code>category_name</code>, <code>product_name</code>, <code>penjualan</code>, <code>peringkat</code>. Urutkan menurut category_name, lalu peringkat.",
      start: `with penjualan_produk as (
  select p.category_id, p.product_name,
         sum(oi.qty * oi.unit_price - oi.discount) as penjualan
  from app.orders as o
  join app.order_items as oi on oi.order_id = o.order_id
  join app.products as p on p.product_id = oi.product_id
  where o.status <> 'cancelled'
    and o.order_ts >= date '2025-07-01' and o.order_ts < date '2025-10-01'
  group by p.category_id, p.product_id, p.product_name
)
select * from penjualan_produk`,
      solution: `with penjualan_produk as (
  select p.category_id, p.product_name,
         sum(oi.qty * oi.unit_price - oi.discount) as penjualan
  from app.orders as o
  join app.order_items as oi on oi.order_id = o.order_id
  join app.products as p on p.product_id = oi.product_id
  where o.status <> 'cancelled'
    and o.order_ts >= date '2025-07-01' and o.order_ts < date '2025-10-01'
  group by p.category_id, p.product_id, p.product_name
),
berperingkat as (
  select category_id, product_name, penjualan,
         rank() over (partition by category_id order by penjualan desc) as peringkat
  from penjualan_produk
)
select c.category_name, b.product_name, b.penjualan, b.peringkat
from berperingkat as b
join app.categories as c on c.category_id = b.category_id
where b.peringkat <= 2
order by c.category_name, b.peringkat`,
      ordered: true,
      why: "Langkah 1 meringkas ke grain satu baris per produk. Langkah 2 memberi peringkat di dalam setiap kategori (PARTITION BY category_id). Langkah 3 menyaring di query luar, karena window function tidak boleh di WHERE. Hasilnya 26 baris: 13 kategori yang punya produk, masing-masing 2 produk, tanpa ada yang seri. Kelompokkan menurut product_id, bukan hanya nama, supaya dua produk dengan nama sama tidak tergabung.",
      hint: "Tambahkan CTE kedua dengan <code>rank() over (partition by category_id order by penjualan desc)</code>, lalu gabung ke app.categories dan saring peringkat <= 2." },
    { id: "career-03-06", kind: "sql", level: "wawancara", prompt: "Retensi 30 hari per channel. Pesanan berstatus cancelled tidak dihitung sama sekali. Ambil pelanggan yang pesanan pertamanya (di seluruh data, menurut <code>order_ts</code>) dibuat 1 Januari sampai 31 Maret 2025. Kelompokkan menurut <code>channel</code> pesanan pertama itu. Pelanggan dianggap kembali kalau pesanan berikutnya dibuat paling lambat 30 hari (<code>interval '30 days'</code>) setelah <code>order_ts</code> pesanan pertama. Kolom: <code>channel</code>, <code>pelanggan</code>, <code>kembali</code>, <code>persen</code> (kembali dibagi pelanggan dikali 100, dibulatkan 1 desimal). Urutkan menurut channel.",
      start: `with berurut as (
  select customer_id, order_ts, channel,
         row_number() over (partition by customer_id order by order_ts) as urutan
  from app.orders
  where status <> 'cancelled'
)
select * from berurut where urutan = 1 limit 10`,
      solution: `with berurut as (
  select customer_id, order_ts, channel,
         row_number() over (partition by customer_id order by order_ts) as urutan,
         lead(order_ts) over (partition by customer_id order by order_ts) as pesanan_berikut
  from app.orders
  where status <> 'cancelled'
),
pertama as (
  select * from berurut
  where urutan = 1
    and order_ts >= date '2025-01-01' and order_ts < date '2025-04-01'
)
select channel,
       count(*) as pelanggan,
       count(*) filter (where pesanan_berikut <= order_ts + interval '30 days') as kembali,
       round(100.0 * count(*) filter (where pesanan_berikut <= order_ts + interval '30 days') / count(*), 1) as persen
from pertama
group by channel
order by channel`,
      ordered: true,
      why: "Urutan pesanan dihitung dari seluruh data dulu, baru disaring ke Januari–Maret 2025. Kalau disaring lebih dulu, pelanggan lama yang pesanan pertamanya 2024 ikut terhitung sebagai pelanggan baru. LEAD mengambil waktu pesanan berikutnya; kalau tidak ada, hasilnya NULL dan perbandingan dengan NULL tidak bernilai true, sehingga tidak terhitung kembali. Hasilnya android 46 pelanggan (12 kembali, 26,1%), ios 25 (9, 36,0%), web 39 (11, 28,2%). Tidak ada pelanggan dengan dua pesanan di detik yang sama, jadi urutannya tidak seri.",
      hint: "Tambahkan <code>lead(order_ts) over (...)</code> di CTE pertama. Saring tanggal pesanan pertama di CTE kedua, lalu hitung dengan <code>count(*) filter (where ...)</code>." },
    { id: "career-03-07", kind: "sql", level: "wawancara", prompt: "Deduplikasi. Di <code>raw.supplier_price_upload</code>, rapikan SKU (kode produk) dengan aturan: <code>upper(trim(sku_text))</code>; kalau hasilnya tidak diawali <code>TK-</code>, ganti menjadi <code>'TK-'</code> disambung teks mulai karakter ketiga (misalnya <code>TK10812</code> menjadi <code>TK-10812</code>). Sisakan satu baris per SKU yang sudah dirapikan: baris dengan <code>row_no</code> terkecil. Kolom: <code>row_no</code>, <code>sku</code>, <code>price_text</code>, <code>supplier</code>.",
      start: `select row_no,
       upper(trim(sku_text)) as sku,
       price_text, supplier
from raw.supplier_price_upload`,
      solution: `with rapi as (
  select row_no,
         case when upper(trim(sku_text)) like 'TK-%' then upper(trim(sku_text))
              else 'TK-' || substring(upper(trim(sku_text)) from 3) end as sku,
         price_text, supplier
  from raw.supplier_price_upload
),
bernomor as (
  select *, row_number() over (partition by sku order by row_no) as urutan
  from rapi
)
select row_no, sku, price_text, supplier
from bernomor
where urutan = 1`,
      why: "Polanya: rapikan kuncinya dulu, beri nomor per kunci dengan ROW_NUMBER, lalu ambil nomor 1. Berkas punya 61 baris dan 54 SKU berbeda setelah dirapikan, jadi 7 baris terbuang. Di ketujuh pasangan itu, teks harga dan teks tanggalnya sama, tetapi untuk TK-10791 dan TK-11043 nama pemasoknya berbeda walaupun sudah dirapikan. Pemasok mana yang benar tidak diketahui dari data; di wawancara, sebut hal seperti ini sebagai pertanyaan untuk pemilik data. Menyimpan baris dengan nomor terkecil sama dengan aturan di bab Mengubah data dengan aman.",
      hint: "Pakai CASE dengan LIKE 'TK-%' dan SUBSTRING(... from 3) di CTE pertama, lalu <code>row_number() over (partition by sku order by row_no)</code>." },
    { id: "career-03-08", kind: "sql", level: "wawancara", prompt: "Jeda terpanjang. Pesanan berstatus cancelled tidak dihitung. Untuk setiap pelanggan, hitung jeda dalam hari antara dua pesanan berurutan (tanggal <code>order_ts::date</code> pesanan dikurangi tanggal pesanan sebelumnya milik pelanggan yang sama). Tampilkan 5 pelanggan dengan jeda terpanjang (jeda terbesar milik pelanggan itu): <code>customer_id</code> dan <code>jeda_hari</code>, urut dari jeda terbesar.",
      start: `select customer_id, order_ts::date as tanggal
from app.orders
where status <> 'cancelled'
order by customer_id, order_ts
limit 20`,
      solution: `with berurut as (
  select customer_id, order_ts::date as tanggal,
         lag(order_ts::date) over (partition by customer_id order by order_ts) as sebelumnya
  from app.orders
  where status <> 'cancelled'
)
select customer_id, max(tanggal - sebelumnya) as jeda_hari
from berurut
where sebelumnya is not null
group by customer_id
order by jeda_hari desc
limit 5`,
      ordered: true,
      why: "LAG mengambil tanggal pesanan sebelumnya di partisi pelanggan yang sama; untuk pesanan pertama hasilnya NULL dan barisnya dibuang. Dua nilai date dikurangi menghasilkan bilangan bulat hari. Hasilnya 1417 (599 hari), 883 (568), 501 (532), 1257 (520), dan 944 (519). Peringkat keenam 498 hari, jadi tidak ada yang seri di batas 5 besar.",
      hint: "<code>lag(order_ts::date) over (partition by customer_id order by order_ts)</code>, lalu MAX per pelanggan." },
    { id: "career-03-09", kind: "sql", level: "wawancara", prompt: "Total berjalan. Penjualan bersih harian = jumlah <code>qty * unit_price - discount</code> per tanggal <code>order_ts::date</code>, Oktober 2025, tanpa pesanan berstatus cancelled. Tampilkan <code>tanggal</code>, <code>penjualan</code>, <code>total_berjalan</code> (jumlah dari 1 Oktober sampai tanggal itu), dan <code>persen_bulan</code> (total_berjalan dibagi total Oktober dikali 100, dibulatkan 1 desimal). Urutkan menurut tanggal.",
      start: `select o.order_ts::date as tanggal,
       sum(oi.qty * oi.unit_price - oi.discount) as penjualan
from app.orders as o
join app.order_items as oi on oi.order_id = o.order_id
where o.status <> 'cancelled'
  and o.order_ts >= date '2025-10-01' and o.order_ts < date '2025-11-01'
group by o.order_ts::date
order by tanggal`,
      solution: `with harian as (
  select o.order_ts::date as tanggal,
         sum(oi.qty * oi.unit_price - oi.discount) as penjualan
  from app.orders as o
  join app.order_items as oi on oi.order_id = o.order_id
  where o.status <> 'cancelled'
    and o.order_ts >= date '2025-10-01' and o.order_ts < date '2025-11-01'
  group by o.order_ts::date
)
select tanggal, penjualan,
       sum(penjualan) over (order by tanggal) as total_berjalan,
       round(100 * sum(penjualan) over (order by tanggal) / sum(penjualan) over (), 1) as persen_bulan
from harian
order by tanggal`,
      ordered: true,
      why: "Ringkas dulu ke satu baris per tanggal, baru hitung total berjalan. Setelah ringkasan itu setiap tanggal unik, jadi frame bawaan (sampai baris setara terakhir) sama dengan sampai baris sekarang. <code>sum(...) over ()</code> tanpa ORDER BY menjumlah seluruh partisi, yaitu total Oktober Rp 255.701.600. Ke-31 tanggal punya penjualan, dan baris terakhir 100,0%.",
      hint: "Bungkus query awal sebagai CTE, lalu tambahkan <code>sum(penjualan) over (order by tanggal)</code> dan <code>sum(penjualan) over ()</code>." },
    { id: "career-03-10", kind: "number", level: "wawancara", prompt: "Memakai total berjalan dari soal sebelumnya: pada tanggal berapa di Oktober 2025 (jawab angka harinya saja, 1–31) total berjalan pertama kali mencapai minimal setengah dari total penjualan bersih Oktober?",
      answerSql: `with harian as (
  select o.order_ts::date as tanggal,
         sum(oi.qty * oi.unit_price - oi.discount) as penjualan
  from app.orders as o
  join app.order_items as oi on oi.order_id = o.order_id
  where o.status <> 'cancelled'
    and o.order_ts >= date '2025-10-01' and o.order_ts < date '2025-11-01'
  group by o.order_ts::date
),
berjalan as (
  select tanggal,
         sum(penjualan) over (order by tanggal) as total_berjalan,
         sum(penjualan) over () as total_bulan
  from harian
)
select extract(day from min(tanggal))
from berjalan
where total_berjalan >= total_bulan / 2`,
      why: "Tanggal 14 Oktober: total berjalannya Rp 130.657.700, yaitu 51,1% dari Rp 255.701.600. Sehari sebelumnya baru 47,8%. Window function tidak bisa disaring langsung, jadi hitung di CTE lalu ambil tanggal terkecil yang memenuhi syarat.",
      hint: "Saring baris dengan total_berjalan >= total_bulan / 2, lalu ambil MIN(tanggal)." },
    { id: "career-03-11", kind: "sql", level: "wawancara", prompt: "Corong aktivitas (<i>funnel</i>): berapa pelanggan yang sampai di setiap tahap, dari melihat, memasukkan ke keranjang, sampai membeli. Dari <code>raw.web_events</code>, untuk setiap bulan (tanggal 1 bulan itu, bertipe date, dari <code>event_ts</code>), hitung jumlah pelanggan berbeda yang punya aktivitas <code>view</code>, <code>add_to_cart</code>, dan <code>purchase</code>, lalu persen pelanggan purchase dibanding pelanggan view (dikali 100, dibulatkan 1 desimal). Kolom: <code>bulan</code>, <code>lihat</code>, <code>keranjang</code>, <code>beli</code>, <code>persen_beli</code>. Urutkan menurut bulan.",
      start: `select event_type, count(*)
from raw.web_events
group by event_type`,
      solution: `select date_trunc('month', event_ts)::date as bulan,
       count(distinct customer_id) filter (where event_type = 'view') as lihat,
       count(distinct customer_id) filter (where event_type = 'add_to_cart') as keranjang,
       count(distinct customer_id) filter (where event_type = 'purchase') as beli,
       round(100.0 * count(distinct customer_id) filter (where event_type = 'purchase')
             / count(distinct customer_id) filter (where event_type = 'view'), 1) as persen_beli
from raw.web_events
group by date_trunc('month', event_ts)::date
order by bulan`,
      ordered: true,
      why: "FILTER membuat beberapa hitungan dengan syarat berbeda dalam satu kali baca tabel. COUNT(DISTINCT customer_id) menghitung pelanggan, bukan aktivitas. Hasilnya September 2025: 409 lihat, 354 keranjang, 232 beli (56,7%); Oktober 2025: 414, 373, 229 (55,3%). Corong ini menghitung pelanggan yang punya setiap jenis aktivitas di bulan itu, tidak memeriksa urutannya; sebut definisi ini ke pewawancara.",
      hint: "<code>count(distinct customer_id) filter (where event_type = '...')</code> untuk setiap kolom, dikelompokkan per <code>date_trunc('month', event_ts)::date</code>." },
    { id: "career-03-12", kind: "fix", level: "wawancara", prompt: "Query ini seharusnya menampilkan setiap pelanggan bersegmen Gold (144 orang) beserta jumlah pesanannya di Oktober 2025 (semua status), termasuk yang jumlahnya 0. Ternyata hanya sebagian pelanggan yang muncul. Perbaiki. Kolom: <code>customer_id</code>, <code>jumlah_pesanan</code>.",
      start: `select c.customer_id, count(o.order_id) as jumlah_pesanan
from app.customers as c
left join app.orders as o on o.customer_id = c.customer_id
where c.segment = 'Gold'
  and o.order_ts >= date '2025-10-01' and o.order_ts < date '2025-11-01'
group by c.customer_id`,
      solution: `select c.customer_id, count(o.order_id) as jumlah_pesanan
from app.customers as c
left join app.orders as o
  on o.customer_id = c.customer_id
 and o.order_ts >= date '2025-10-01' and o.order_ts < date '2025-11-01'
where c.segment = 'Gold'
group by c.customer_id`,
      why: "Menurut dokumentasi PostgreSQL, syarat di ON diproses sebelum penggabungan, sedangkan syarat di WHERE sesudahnya. Pelanggan tanpa pesanan Oktober mendapat order_ts NULL dari LEFT JOIN, lalu dibuang oleh syarat tanggal di WHERE. Query awal hanya memberi 43 pelanggan; 101 pelanggan Gold tanpa pesanan Oktober hilang. Syarat tentang tabel kanan dipindah ke ON, syarat tentang tabel kiri (segment) tetap di WHERE. COUNT(o.order_id) memberi 0 untuk mereka.",
      hint: "Syarat tanggal itu milik tabel mana? Pindahkan ke tempat yang diproses sebelum penggabungan." },
    { id: "career-03-13", kind: "py", level: "wawancara", prompt: "Pertanyaan wawancara: \"Ini log pipeline semalam. Ringkas isinya.\" Berkas <code>/kerja/pipeline.log</code> (sudah disiapkan) berisi satu kejadian per baris: tanggal, jam, level, lalu pasangan <code>kunci=nilai</code> dipisah spasi. Ada baris kosong yang harus dilewati. Cetak: (1) jumlah baris per level, satu per baris dengan format <code>LEVEL jumlah</code>, urut abjad; (2) <code>baris extract: N</code>, dengan N hasil penjumlahan angka <code>rows</code> dari semua baris INFO yang <code>step</code>-nya diawali <code>extract_</code>; (3) <code>gagal: </code> diikuti nama step yang punya baris ERROR, tanpa dobel, urut abjad, dipisah koma tanpa spasi.",
      setup: `with open("/kerja/pipeline.log", "w", encoding="utf-8") as f:
    f.write("""2025-11-01 02:00:01 INFO step=extract_orders rows=12007
2025-11-01 02:00:04 INFO step=extract_order_items rows=28495
2025-11-01 02:00:07 WARNING step=extract_web_events pesan=coba_ulang_1
2025-11-01 02:00:12 INFO step=extract_web_events rows=23559
2025-11-01 02:00:15 INFO step=extract_payments rows=11715
2025-11-01 02:00:20 ERROR step=load_fact_payment pesan=koneksi_putus
2025-11-01 02:00:21 WARNING step=load_fact_payment pesan=coba_ulang_1
2025-11-01 02:00:30 ERROR step=load_fact_payment pesan=koneksi_putus
2025-11-01 02:00:31 INFO step=load_fact_order_line rows=28495

2025-11-01 02:00:40 INFO step=selesai
""")`,
      start: `jumlah = {}
baris_extract = 0
gagal = set()
with open("/kerja/pipeline.log", encoding="utf-8") as f:
    for baris in f:
        bagian = baris.split()
        print(bagian)
`,
      solution: `jumlah = {}
baris_extract = 0
gagal = set()
with open("/kerja/pipeline.log", encoding="utf-8") as f:
    for baris in f:
        bagian = baris.split()
        if len(bagian) < 4:
            continue
        level = bagian[2]
        isian = {}
        for p in bagian[3:]:
            kunci, nilai = p.split("=")
            isian[kunci] = nilai
        jumlah[level] = jumlah.get(level, 0) + 1
        if level == "INFO" and isian["step"].startswith("extract_"):
            baris_extract = baris_extract + int(isian.get("rows", 0))
        if level == "ERROR":
            gagal.add(isian["step"])

for level in sorted(jumlah):
    print(level, jumlah[level])
print("baris extract:", baris_extract)
print("gagal: " + ",".join(sorted(gagal)))`,
      why: "<code>.split()</code> tanpa pemisah memecah di setiap deretan spasi, dan menurut dokumentasi Python baris kosong menghasilkan list kosong, sehingga syarat <code>len(bagian) &lt; 4</code> melewatinya. Pasangan <code>kunci=nilai</code> diubah menjadi dict supaya kode tidak bergantung pada urutan kolom. Baris <code>step=selesai</code> tidak punya rows, jadi dipakai <code>.get(\"rows\", 0)</code>. Hasilnya ERROR 2, INFO 6, WARNING 2, baris extract 75776, gagal load_fact_payment. Angka rows di log buatan ini sama dengan jumlah baris tabel sumbernya (misalnya 12.007 pesanan). Set membuang nama step yang dobel.",
      hint: "Ambil level dari <code>bagian[2]</code>, ubah <code>bagian[3:]</code> menjadi dict dengan <code>p.split(\"=\")</code>, hitung dengan <code>.get(level, 0) + 1</code>." },
    { id: "career-03-14", kind: "py", level: "wawancara", prompt: "Pertanyaan wawancara: \"Kerjakan deduplikasi ini dengan Python biasa, tanpa pandas.\" Gabungkan <code>/data/app/orders.csv</code> dan <code>/data/raw/orders_batch2.csv</code> dengan <code>csv.DictReader</code>. Simpan satu baris per <code>order_id</code> di sebuah dict: baris dengan <code>updated_at</code> terbaru. Cetak jumlah pesanan unik di baris pertama, lalu jumlah per <code>status</code> dengan format <code>status jumlah</code>, urut abjad menurut status.",
      start: `import csv

terkini = {}
for alamat in ["/data/app/orders.csv", "/data/raw/orders_batch2.csv"]:
    with open(alamat, encoding="utf-8", newline="") as f:
        for baris in csv.DictReader(f):
            terkini[baris["order_id"]] = baris
print(len(terkini))`,
      solution: `import csv

terkini = {}
for alamat in ["/data/app/orders.csv", "/data/raw/orders_batch2.csv"]:
    with open(alamat, encoding="utf-8", newline="") as f:
        for baris in csv.DictReader(f):
            lama = terkini.get(baris["order_id"])
            if lama is None or baris["updated_at"] > lama["updated_at"]:
                terkini[baris["order_id"]] = baris

jumlah = {}
for baris in terkini.values():
    jumlah[baris["status"]] = jumlah.get(baris["status"], 0) + 1
print(len(terkini))
for status in sorted(jumlah):
    print(status, jumlah[status])`,
      why: "Kode awal selalu menimpa dengan baris yang dibaca terakhir, jadi hasilnya bergantung pada urutan berkas, bukan pada waktu perubahan. Bandingkan <code>updated_at</code> lebih dulu. Teks waktu berformat <code>YYYY-MM-DD HH:MM:SS</code> bisa dibandingkan langsung sebagai teks, karena urutan abjadnya sama dengan urutan waktu. Hasilnya 12297 pesanan: cancelled 747, completed 10937, processing 110, returned 334, shipped 169, sama dengan versi SQL di bab Ujian SQL gaya wawancara (ROW_NUMBER per order_id).",
      hint: "Ambil baris lama dengan <code>terkini.get(...)</code>; ganti hanya kalau belum ada atau <code>updated_at</code> baru lebih besar." },
    { id: "career-03-15", kind: "py", level: "wawancara", prompt: "Pertanyaan wawancara: \"Berapa nilai rata-rata pesanan per channel bulan lalu?\" Untuk Oktober 2025 (menurut <code>order_ts</code>), tanpa pesanan berstatus cancelled, hitung dengan pandas untuk setiap <code>channel</code>: jumlah pesanan (<code>pesanan</code>) dan rata-rata nilai per pesanan (<code>rata_rata</code>, dibulatkan ke rupiah bulat dan bertipe int). Nilai pesanan = jumlah <code>qty * unit_price - discount</code> barangnya. Cetak dengan <code>print(hasil.to_string(index=False))</code>; kolom <code>channel</code>, <code>pesanan</code>, <code>rata_rata</code>, urut menurut channel.",
      start: `import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
i = pd.read_csv("/data/app/order_items.csv")
o["order_ts"] = pd.to_datetime(o["order_ts"], format="%Y-%m-%d %H:%M:%S")
okt = o[(o["status"] != "cancelled") & (o["order_ts"] >= "2025-10-01") & (o["order_ts"] < "2025-11-01")]
i["nilai"] = i["qty"] * i["unit_price"] - i["discount"]
g = i.merge(okt[["order_id", "channel"]], on="order_id", how="inner", validate="many_to_one")

hasil = g.groupby("channel").agg(pesanan=("order_id", "size"), rata_rata=("nilai", "mean")).reset_index()
hasil["rata_rata"] = hasil["rata_rata"].round().astype(int)
print(hasil.to_string(index=False))`,
      solution: `import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
i = pd.read_csv("/data/app/order_items.csv")
o["order_ts"] = pd.to_datetime(o["order_ts"], format="%Y-%m-%d %H:%M:%S")
okt = o[(o["status"] != "cancelled") & (o["order_ts"] >= "2025-10-01") & (o["order_ts"] < "2025-11-01")]
i["nilai"] = i["qty"] * i["unit_price"] - i["discount"]
g = i.merge(okt[["order_id", "channel"]], on="order_id", how="inner", validate="many_to_one")

per_pesanan = g.groupby(["order_id", "channel"])["nilai"].sum().reset_index()
hasil = per_pesanan.groupby("channel").agg(pesanan=("order_id", "size"), rata_rata=("nilai", "mean")).reset_index()
hasil["rata_rata"] = hasil["rata_rata"].round().astype(int)
print(hasil.to_string(index=False))`,
      why: "Kode awal menghitung per baris barang: \"pesanan\"-nya sebenarnya jumlah baris barang, dan rata-ratanya rata-rata baris (android 202.723). Jumlahkan dulu per order_id (channel ikut sebagai kunci karena satu pesanan hanya punya satu channel), baru ringkas per channel. Hasilnya android 234 pesanan rata-rata 471.287, ios 120 / 439.402, web 203 / 456.612. Total pesanan 557, sama dengan angka Oktober di bagian Python.",
      hint: "Tambahkan satu langkah: <code>g.groupby([\"order_id\", \"channel\"])[\"nilai\"].sum().reset_index()</code>, lalu ringkas hasil itu per channel." },
    { id: "career-03-16", kind: "explain", level: "wawancara", prompt: "Soal desain model: \"Tim pemasaran TokoKita ingin melihat penjualan bersih per hari, per kategori produk, per kota dan segmen pelanggan <b>pada saat pesanan dibuat</b>, per channel, dan per kode voucher. Rancang star schema-nya.\" Jawab dengan urutan proses bisnis, grain, dimensi, fakta, dan cara membuktikan modelnya benar.",
      model: "Proses bisnis: penjualan barang (isi pesanan). Grain: satu baris per barang di dalam satu pesanan, sama dengan app.order_items (kunci order_id + line_no). Tabel fakta fact_order_line berisi kunci ke dimensi, order_id dan line_no sebagai degenerate dimension, lalu fakta qty, nilai kotor (qty * unit_price), discount, dan nilai bersih; ketiganya additive. Dimensi: dim_date (satu baris per tanggal, untuk per hari, bulan, akhir pekan); dim_product (produk beserta kategori dan kategori induknya, diratakan dari app.categories); dim_customer sebagai SCD tipe 2 dari raw.customer_snapshot, supaya kota dan segmen pada saat pesanan dibuat tetap tercatat, dihubungkan dengan point-in-time join menurut tanggal pesanan. Channel dan voucher_code bernilai sedikit dan tanpa keterangan lain, jadi bisa disimpan langsung di fakta atau digabung menjadi satu junk dimension; voucher kosong diberi nilai \"tanpa voucher\", bukan NULL. Status pesanan ikut disimpan supaya pemakai bisa memilih apakah pesanan cancelled dihitung. Bukti: jumlah baris fakta sama dengan app.order_items, total nilai bersih sama dengan sumbernya, tidak ada kunci dimensi kosong (baris unknown member -1 untuk yang tidak cocok), dan setiap pesanan hanya terhubung ke satu versi pelanggan.",
      hint: "Tetapkan grain sebelum kolom. Kata kunci \"pada saat pesanan dibuat\" menentukan jenis SCD dimensi pelanggan." },
    { id: "career-03-17", kind: "explain", level: "wawancara", prompt: "Soal desain pipeline: \"Rancang pipeline harian yang mengambil data kurir dari sebuah API (berhalaman, kadang gagal) dan data pesanan dari database aplikasi TokoKita, lalu menyiapkannya untuk dashboard pengiriman yang dibuka tim operasional setiap pagi pukul 08:00.\" Bahas kesembilan unsur rubrik: ingest, penyimpanan mentah, transformasi, kualitas, orkestrasi, idempoten, backfill, monitoring, dan biaya.",
      model: "Ingest: API diambil halaman demi halaman sampai habis, dengan coba ulang dan jeda yang makin panjang saat gagal, dan mematuhi batas permintaan; database diambil bertahap dengan watermark updated_at, ditambah jendela mundur beberapa hari untuk menangkap data terlambat. Penyimpanan mentah: setiap tarikan disimpan apa adanya (JSON Lines dari API, Parquet dari database) di lapisan raw dengan folder per tanggal, supaya bisa diproses ulang tanpa memanggil sumber lagi. Transformasi: staging merapikan tipe dan nama, lalu dimensi dan fakta pengiriman, lalu mart harian untuk dashboard, ditulis dengan SQL. Kualitas: kunci unik di staging, tidak ada order_id orphan, freshness (data terbaru tidak lebih tua dari kemarin), uji volume, dan rekonsiliasi jumlah pengiriman dengan database; uji yang gagal menghentikan langkah berikutnya supaya dashboard tidak menampilkan angka salah. Orkestrasi: satu DAG harian, misalnya pukul 05:00, dengan urutan ingest API dan ingest database paralel, lalu transformasi, lalu uji, lalu mart; di Fabric bisa berupa pipeline Data Factory yang dijadwalkan. Idempoten: setiap langkah memuat per tanggal dengan delete-insert dalam satu transaksi atau MERGE, sehingga menjalankan ulang tanggal yang sama tidak menggandakan baris. Backfill: pipeline menerima parameter tanggal, sehingga rentang lama bisa dijalankan ulang dari data mentah. Monitoring: log per langkah dengan jumlah baris, peringatan ke tim kalau gagal atau belum selesai pukul 07:30, dan tanda waktu \"data per\" di dashboard. Biaya: hanya mengambil data baru, membaca kolom yang perlu dari Parquet, dan menjadwalkan sekali sehari karena dashboard hanya dibuka pagi hari.",
      hint: "Jalani rubrik satu per satu. Untuk setiap unsur, sebut keputusannya dan alasannya." },
    { id: "career-03-18", kind: "explain", level: "wawancara", prompt: "Pertanyaan perilaku: <i>\"Tell me about a time you found a problem in the data. What did you do?\"</i> (Artinya: Ceritakan saat kamu menemukan masalah di data. Apa yang kamu lakukan?) Tulis jawaban dengan metode STAR dalam bahasa Inggris (5–8 kalimat), memakai pengalaman rekonsiliasi di kursus ini. Sebut terus terang bahwa ini proyek latihan. Tambahkan terjemahan singkat bahasa Indonesia kalau membantu.",
      model: "Situation: In a practice data warehouse project, the net sales total from order lines was Rp 5,782,717,000, while the finance report for the same 22 months showed Rp 5,569,431,300. Task: I had to explain the Rp 213,285,700 difference before anyone used the dashboard. Action: I first read the data dictionary and found that finance counts payments actually received, by payment month, including shipping fees. Then I quantified each definition difference with SQL: shipping fees, cancelled orders, unpaid orders, and orders paid in a different month. Result: the unexplained remainder was Rp 0 in all 22 months, and I saved the checks as a reconciliation report in the warehouse so they can be rerun. I learned to confirm what each number means before comparing it. (Terjemahan singkat: di proyek latihan, angka penjualan bersih dan laporan keuangan berbeda Rp 213.285.700; saya membaca kamus data, menghitung empat penyebab dengan SQL, sisa selisih menjadi Rp 0 di 22 bulan, dan pemeriksaannya disimpan sebagai laporan rekonsiliasi.)",
      hint: "Satu atau dua kalimat per huruf STAR. Bagian Result berisi angka dan pelajaran." },
    { id: "career-03-19", kind: "explain", level: "wawancara", prompt: "Pertanyaan penyaringan awal: <i>\"Walk me through a project you've built.\"</i> (Ceritakan langkah demi langkah sebuah proyek yang pernah kamu buat.) Tulis jawaban 5–7 kalimat dalam bahasa Inggris tentang Capstone A: tujuan, susunan lapisan, tabel utama, cara membuktikan hasilnya, dan satu keputusan desain beserta alasannya.",
      model: "I built a small data warehouse for TokoKita, a sample online shop, as the capstone of my data engineering course. The goal was to turn raw application tables into a monthly sales mart that a dashboard could trust. I organised it in layers: staging views as the only entry point from the source tables, then dimensions and fact tables, then the mart. The core tables are dim_date, dim_customer, dim_product, fact_order_line and fact_payment. One design decision was making the customer dimension SCD type 2, because marketing needed the customer's city and segment at the time of each order, not today's values. I proved the results with data quality tests and a reconciliation against the finance report, where every difference was explained. The code and a design decision document are in my GitHub repository. (Terjemahan singkat: proyek gudang data TokoKita berlapis staging, dimensi dan fakta, lalu mart; dimensi pelanggan SCD tipe 2 karena kota dan segmen saat pesanan dibutuhkan; hasil dibuktikan dengan uji kualitas dan rekonsiliasi.)",
      hint: "Urutan: tujuan, susunan, isi utama, satu keputusan dengan alasan, bukti, dan di mana hasilnya bisa dilihat." },
    { id: "career-03-20", kind: "explain", prompt: "Tulis tiga pertanyaan dalam bahasa Inggris yang akan kamu ajukan ke pewawancara untuk posisi data engineer jarak jauh di perusahaan Inggris. Untuk setiap pertanyaan, jelaskan dalam bahasa Indonesia kenapa jawabannya penting bagimu.",
      model: "1) \"What does a typical day look like for a data engineer on this team?\" Jawabannya menunjukkan berapa banyak waktu untuk membangun pipeline baru dan berapa banyak untuk memperbaiki yang rusak. 2) \"How do you find out when a pipeline fails or the data is wrong, and who fixes it?\" Jawabannya menunjukkan apakah ada uji kualitas dan monitoring, dan apakah ada jadwal jaga di luar jam kerja. 3) \"How does the team collaborate across time zones, and which hours overlap?\" Indonesia dan Inggris berbeda beberapa jam, jadi saya perlu tahu jam rapat bersama dan seberapa banyak pekerjaan dilakukan tanpa rapat langsung. Pertanyaan tambahan yang juga disebut National Careers Service: apakah ada pelatihan setelah mulai bekerja, dan kapan saya akan mendapat kabar.",
      hint: "Pilih pertanyaan yang jawabannya akan memengaruhi keputusanmu menerima tawaran, bukan pertanyaan yang jawabannya ada di situs perusahaan." },
    { id: "career-03-21", kind: "number",
      prompt: "Take-home: berapa penjualan bersih (<code>qty * unit_price - discount</code>) tanggal 31 Oktober 2025 menurut <code>order_ts</code>, tanpa pesanan cancelled?",
      answerSql: "select sum(i.qty * i.unit_price - i.discount) from app.orders as o join app.order_items as i on i.order_id = o.order_id where o.status <> 'cancelled' and o.order_ts >= date '2025-10-31' and o.order_ts < date '2025-11-01'",
      why: "Gabungkan pesanan ke barangnya, buang yang cancelled, batasi satu hari dengan batas atas eksklusif, lalu jumlahkan.",
      hint: "Batas tanggal: >= 31 Oktober dan < 1 November." },
    { id: "career-03-22", kind: "multi",
      prompt: "Mana yang pantas ditulis di catatan take-home?",
      options: ["Anggapan tentang pesanan batal", "Cara kamu memeriksa angkanya", "Password databasemu", "Apa yang akan dikerjakan bila ada waktu"], answer: [0, 1, 3],
      why: "Catatan menjelaskan pilihan, bukti, dan batasnya. Password tidak pernah ditulis.",
      hint: "Tiga benar." },
    { id: "career-03-23", kind: "number",
      prompt: "Berapa baris isi pesanan rata-rata per pesanan di seluruh data? Bulatkan 2 desimal.",
      answerSql: "select round((select count(*) from app.order_items)::numeric / (select count(*) from app.orders), 2)",
      why: "28.495 baris dibagi 12.007 pesanan. Angka seperti ini dipakai untuk memperkirakan tabel anak dari tabel induk.",
      hint: "Bagi jumlah baris kedua tabel." },
    { id: "career-03-24", kind: "choice",
      prompt: "Perkiraanmu 10 MB per tahun. Apa kesimpulan yang pantas?",
      options: ["Satu database sudah cukup untuk sekarang", "Wajib memakai Spark sejak hari pertama", "Data harus dihapus setiap minggu", "Semua tabel harus dipecah per jam"], answer: 0,
      why: "Ukuran sekecil itu tidak membutuhkan alat terdistribusi atau pemecahan tabel.",
      hint: "Bandingkan dengan ukuran laptopmu." },
    { id: "career-03-25", kind: "order",
      prompt: "Susun langkah menjawab soal rancangan pipeline. Satu butir adalah kesalahan.",
      options: ["Gambar sumber dan tujuan", "Tanyakan pemakai, kesegaran, sumber, ukuran", "Sebut alat paling banyak yang kamu tahu", "Tambahkan tes, jadwal, peringatan", "Isi lapisan raw, staging, fakta, dimensi"], answer: [1, 0, 4, 3],
      why: "Pertanyaan dulu, lalu gambar dari luar ke dalam, lalu pengaman. Daftar alat tanpa alasan tidak menjawab soal.",
      hint: "Bertanya sebelum menggambar." },
    { id: "career-03-26", kind: "choice",
      prompt: "Kesepakatan: data kemarin siap pukul 07:00. Pukul 09:00 belum ada dan run berstatus gagal. Apa yang dilakukan pertama?",
      options: ["Baca log dan beri tahu pemakai datanya", "Hapus tabel tujuan lalu buat ulang", "Ubah kesepakatan jadi pukul 10:00", "Tunggu run besok berjalan sendiri"], answer: 0,
      why: "Cari penyebab sambil memberi tahu pemakai bahwa angkanya terlambat.",
      hint: "Penyebab dan komunikasi." },
    { id: "career-03-27", kind: "explain", level: "wawancara",
      prompt: "<i>Your daily pipeline failed last night. Walk me through what you do.</i> Jawab dengan kalimat pendek.",
      model: "First I read the log and find the failing step. I tell the users the numbers are late. I fix the cause, then rerun the same date, which is safe because the load is idempotent. I check the row counts and freshness, then add a test for that failure. (Baca log, beri tahu pemakai, perbaiki, jalankan ulang, periksa, tambah tes.)",
      hint: "Ketahui, beri tahu, perbaiki, ulang, periksa, cegah." },
    { id: "career-03-28", kind: "match",
      prompt: "Cocokkan pertanyaan pewawancara dengan bagian wawancaranya.",
      rows: ["Tell me about a time a deadline was at risk.", "How big will this table be in a year?", "Show me the top two products per category.", "Do you have any questions for us?"],
      choices: ["Perilaku (STAR)", "Rancangan", "SQL", "Penutup"], answer: [0, 1, 2, 3],
      why: "Mengenali jenis pertanyaan membantumu memilih cara menjawabnya.",
      hint: "Baca kata kerjanya." },
    { id: "career-03-29", kind: "explain", level: "wawancara",
      prompt: "Campuran: <i>Marketing wants yesterday's sales by city every morning. How would you build it, and what could go wrong?</i> Tulis jawabanmu.",
      model: "I would ask how early they need it and where city comes from. Then: daily batch, raw, staging, a sales fact at order-line grain with customer and date dimensions. Tests on keys and totals, then the dashboard. Risks: late orders, status changes, a failed run, duplicate rows after a join. I would make the load idempotent and check freshness. (Tanya dulu, rancang batch harian, sebut grain, tes, risiko, idempoten dan kesegaran.)",
      hint: "Pertanyaan, rancangan, grain, tes, risiko." },
  ];
