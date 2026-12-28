// Soal bab adv-02. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const DOK = `create schema latihan;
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
export const RESPONS = `respons = '[{"order_id": 100001, "status": "completed", "pelanggan": {"customer_id": 151, "channel": "web"}, "items": [{"line_no": 1, "product_id": 74, "qty": 1, "unit_price": 31900, "discount": 0}, {"line_no": 2, "product_id": 25, "qty": 1, "unit_price": 296900, "discount": 0}]}, {"order_id": 100002, "status": "completed", "pelanggan": {"customer_id": 322, "channel": "web"}, "items": [{"line_no": 1, "product_id": 74, "qty": 1, "unit_price": 31900, "discount": 3200}, {"line_no": 2, "product_id": 82, "qty": 1, "unit_price": 160900, "discount": 16100}, {"line_no": 3, "product_id": 26, "qty": 1, "unit_price": 268900, "discount": 26900}]}, {"order_id": 100003, "status": "completed", "pelanggan": {"customer_id": 633, "channel": "android"}, "items": [{"line_no": 1, "product_id": 61, "qty": 1, "unit_price": 84900, "discount": 0}, {"line_no": 2, "product_id": 67, "qty": 1, "unit_price": 92900, "discount": 0}, {"line_no": 3, "product_id": 85, "qty": 1, "unit_price": 111900, "discount": 0}]}]'`;

// Kiriman buatan dari aplikasi yang skemanya berubah-ubah (bukan data TokoKita).
export const KIRIMAN = `kiriman = [
    '{"order_id": 200001, "status": "completed", "shipping_fee": 15000}',
    '{"order_id": 200002, "status": "completed", "shipping_fee": "18000"}',
    '{"order_id": 200003, "status": "cancelled"}',
    '{"order_id": 200004, "state": "completed", "shipping_fee": 12000}',
    '{"order_id": 200005, "status": "shipped", "shipping_fee": null, "voucher": {"code": "HEMAT10"}}',
]`;

export const drills = [
    {
      id: "adv-02-01", kind: "choice",
      prompt: "Aplikasi TokoKita ingin menyimpan keranjang belanja sementara. Keranjang selalu diambil lewat nomor pelanggan dan harus hilang sendiri kalau tidak disentuh selama 30 menit. Jenis database mana yang paling sesuai?",
      options: ["Database graf seperti Neo4j", "Key-value store seperti Redis", "Wide-column seperti Cassandra", "Tabel fakta di gudang data"],
      answer: 1,
      why: "Aksesnya selalu lewat satu kunci (nomor pelanggan) dan datanya sementara. Redis membaca per kunci dengan cepat, dan <code>SET ... EX 1800</code> membuat kunci hilang sendiri setelah 30 menit. Supaya 30 menit itu dihitung dari sentuhan terakhir, aplikasi menjalankan <code>EXPIRE kunci 1800</code> setiap kali keranjang dibuka.",
      hint: "Perhatikan cara datanya diambil dan berapa lama data itu perlu hidup.",
    },
    {
      id: "adv-02-02", kind: "choice",
      prompt: "Kamu merancang koleksi <code>pesanan</code> di MongoDB untuk TokoKita. Setiap pesanan punya 1 sampai 5 barang yang selalu ditampilkan bersama pesanannya, dan satu pelanggan bisa punya puluhan pesanan. Desain mana yang sesuai pedoman MongoDB?",
      options: [
        "Salin data pelanggan ke tiap pesanan, barang di koleksi terpisah",
        "Barang disisipkan di pesanan, pelanggan cukup customer_id-nya",
        "Semua pesanan disisipkan di dalam satu dokumen pelanggan",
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
        "Pelanggan itu pasti melihat ulasannya sendiri",
        "Semua pengguna di semua wilayah langsung melihat ulasan itu",
        "Ulasan baru terlihat setelah K versi atau T detik",
      ],
      answer: 1,
      why: "Tingkat bawaan akun Cosmos DB adalah Session: di dalam satu sesi klien, pembacaan selalu menghormati tulisan sesi itu sendiri. Pengguna lain di sesi berbeda bisa melihatnya sedikit lebih lambat. Langsung terlihat oleh semua orang adalah janji tingkat Strong, yang bukan bawaan.",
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
      prompt: "Tabel <code>latihan.pesanan_dok</code> menyimpan satu pesanan per baris, sebagai dokumen jsonb di kolom <code>doc</code>. Query ini ingin menghitung dokumen berstatus <code>completed</code>, tetapi error. Perbaiki.",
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
      hint: "Lihat contoh dokumen pesanan 104490 di bagian tentang tiga barangnya, lalu sesuaikan kuncinya.",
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
    {
      id: "adv-02-17", kind: "choice",
      prompt: "Tabel DynamoDB menyimpan pesanan dengan partition key <code>customer_id</code> dan sort key <code>order_ts</code>. Pertanyaan mana yang paling murah dijawab?",
      options: ["Pesanan terbaru milik satu pelanggan", "Semua pesanan berstatus dibatalkan", "Total omzet seluruh pelanggan", "Pesanan termahal sepanjang bulan"],
      answer: 0,
      why: "Menyebut partition key memungkinkan Query, dan sort key sudah mengurutkan menurut waktu. Tiga pertanyaan lain harus membaca seluruh tabel.",
      hint: "Mana yang menyebut partition key?",
    },
    {
      id: "adv-02-18", kind: "explain",
      prompt: "Jelaskan kenapa di Cassandra data yang sama boleh disalin ke beberapa tabel, dan apa bebannya bagi aplikasi.",
      model: "Cassandra tidak punya JOIN, dan query hanya cepat kalau menyebut partition key, jadi setiap pola pertanyaan mendapat tabel yang dirancang untuknya dengan salinan data. Bebannya, aplikasi harus menulis ke semua salinan dan menjaganya tidak berbeda, serta ruang penyimpanan bertambah.",
      hint: "Pikirkan cara Cassandra menemukan baris.",
    },
    {
      id: "adv-02-19", kind: "choice",
      prompt: "Kebutuhan mana yang paling cocok untuk Neo4j?",
      options: ["Menelusuri akun yang saling terhubung berlapis", "Menyimpan sesi login yang cepat kedaluwarsa", "Menjumlahkan penjualan harian per kota", "Mencari kata di ribuan deskripsi barang"],
      answer: 0,
      why: "Graf kuat untuk menelusuri hubungan. Sesi cocok di Redis, penjumlahan di gudang data, dan pencarian kata di mesin pencari.",
      hint: "Graf menyimpan hubungan secara langsung.",
    },
    {
      id: "adv-02-20", kind: "py",
      prompt: "Buat inverted index dari nama barang di <code>/data/app/products.csv</code> (huruf kecil, dipisah spasi), lalu cetak nomor barang yang memuat kata <code>sapu</code> <b>dan</b> <code>lantai</code> sebagai satu list urut.",
      start: `import csv

index = {}
with open("/data/app/products.csv", encoding="utf-8", newline="") as f:
    for p in csv.DictReader(f):
        for kata in p["product_name"].lower().split():
            index.setdefault(kata, set()).add(int(p["product_id"]))

print(sorted(index["sapu"] | index["sinar"]))`,
      solution: `import csv

index = {}
with open("/data/app/products.csv", encoding="utf-8", newline="") as f:
    for p in csv.DictReader(f):
        for kata in p["product_name"].lower().split():
            index.setdefault(kata, set()).add(int(p["product_id"]))

print(sorted(index["sapu"] & index["lantai"]))`,
      why: "Hasilnya [73, 76, 79, 82], empat Sapu Lantai. <code>&amp;</code> mengambil irisan (harus ada di keduanya), sedangkan <code>|</code> gabungan.",
      hint: "Dua himpunan digabung dengan syarat \"dan\".",
    },
    {
      id: "adv-02-21", kind: "choice",
      prompt: "Kamu memilih shard key untuk tabel aktivitas web yang sangat besar. Query rutin selalu menyebut pelanggan. Pilihan mana yang paling masuk akal?",
      options: ["customer_id, karena banyak nilai dan sering dipakai", "event_type, karena nilainya hanya beberapa", "event_ts, karena tanggalnya selalu bertambah", "tidak perlu shard key, cukup tambah server"],
      answer: 0,
      why: "customer_id punya banyak nilai dan dipakai di query. event_type terlalu sedikit nilainya, dan event_ts membuat tulisan baru menumpuk di satu shard.",
      hint: "Cari nilai yang banyak, merata, dan dipakai saat membaca.",
    },
    {
      id: "adv-02-22", kind: "explain", level: "wawancara",
      prompt: "Pertanyaan wawancara: \"Apa itu teorema CAP, dan apa pilihanmu untuk data stok saat jaringan antarserver putus?\"",
      model: "CAP: saat jaringan antarserver terbelah, sistem terdistribusi tidak bisa sekaligus menjamin semua server menampilkan data yang sama (consistency) dan tetap menjawab setiap permintaan (availability). Toleransi terhadap putusnya jaringan tidak bisa ditawar. Untuk stok dan pembayaran saya memilih menolak sementara demi angka yang benar (CP), karena menjual barang yang tidak ada lebih mahal diperbaiki. Untuk data seperti jumlah suka saya memilih tetap melayani (AP). Saat jaringan normal keduanya bisa didapat.",
      hint: "Bedakan keadaan normal dan keadaan jaringan putus.",
    },
  ];
