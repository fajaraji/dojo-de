// Soal bab model-01. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const SETUP_LEBAR = `create schema latihan;
create table latihan.pesanan_lebar as
select o.order_id, o.order_ts::date as tgl_pesan, c.customer_id, c.full_name as nama_pelanggan,
       ci.city_name as kota, ci.province as provinsi, o.shipping_fee
from app.orders o
join app.customers c on c.customer_id = o.customer_id
join app.cities ci on ci.city_id = c.city_id
where c.customer_id <= 10;
update latihan.pesanan_lebar set kota = 'Malang' where customer_id = 3 and tgl_pesan >= '2025-06-01';
update latihan.pesanan_lebar set kota = 'Medan' where order_id = 110744;`;

export const drills = [
    { id: "model-01-17", kind: "choice", prompt: "Di TokoKita, pekerjaan mana yang termasuk OLTP?",
      options: ["Mengubah status satu pesanan saat kurir menyerahkan paket", "Menghitung pesanan per bulan per channel sejak Januari 2025", "Mencari sepuluh produk terlaris sepanjang tahun", "Membandingkan penjualan antar pulau selama dua tahun"], answer: 0,
      why: "OLTP adalah perintah kecil dan cepat yang melayani aplikasi: di sini hanya satu pesanan yang diubah. Tiga pilihan lain membaca dan meringkas banyak baris, yaitu OLAP.", hint: "Pekerjaan mana yang hanya menyentuh satu baris?" },
    { id: "model-01-01", kind: "choice", prompt: `Tabel berikut melanggar bentuk normal yang mana?<div class="tw"><table class="t"><tr><th>order_id</th><th>daftar_sku</th></tr><tr><td>100001</td><td>TK-10518, TK-10175</td></tr><tr><td>100004</td><td>TK-10329</td></tr></table></div>`,
      options: ["1NF, karena satu sel berisi lebih dari satu nilai", "2NF, karena kuncinya gabungan", "3NF, karena daftar_sku ditentukan oleh kolom lain", "Tidak melanggar apa pun"], answer: 0,
      why: "1NF mensyaratkan setiap sel berisi satu nilai. Kolom daftar_sku berisi daftar kode produk yang dipisah koma.", hint: "Lihat isi satu sel di kolom daftar_sku." },
    { id: "model-01-02", kind: "choice", prompt: "Sebuah tabel isi pesanan punya kunci gabungan <code>(order_id, line_no)</code> dan kolom <code>product_id</code>, <code>qty</code>, serta <code>order_ts</code> (waktu pesanan). Kolom mana yang melanggar 2NF?",
      options: ["product_id", "qty", "order_ts", "line_no"], answer: 2,
      why: "Waktu pesanan hanya ditentukan oleh order_id, yaitu sebagian kunci gabungan. product_id dan qty berbeda untuk setiap baris di dalam pesanan, jadi ditentukan oleh seluruh kunci.", hint: "Kolom mana yang nilainya sama untuk semua baris di dalam satu pesanan?" },
    { id: "model-01-03", kind: "choice", prompt: "Tabel pelanggan berkunci <code>customer_id</code> berisi kolom <code>full_name</code>, <code>city_id</code>, <code>city_name</code>, dan <code>province</code>. Bentuk normal mana yang dilanggar, dan kenapa?",
      options: ["1NF, karena ada nilai NULL", "2NF, karena kuncinya hanya satu kolom", "3NF, karena city_name dan province ditentukan oleh city_id, bukan oleh customer_id", "Tidak melanggar apa pun"], answer: 2,
      why: "city_name dan province ditentukan oleh city_id, yang bukan kunci tabel ini. Itu pelanggaran 3NF. Penyelesaiannya: simpan hanya city_id, lalu taruh nama kota dan provinsi di tabel kota, seperti app.customers dan app.cities.", hint: "Kalau city_id diketahui, kolom apa saja yang sudah pasti nilainya?" },
    { id: "model-01-04", kind: "choice", level: "wawancara", prompt: "Sebuah tim memuat berkas pemasok apa adanya ke skema <code>raw</code> di gudang data, lalu membersihkannya dengan query SQL di gudang data itu. Pola apa ini?",
      options: ["ETL", "ELT", "OLTP", "Normalisasi"], answer: 1,
      why: "Data dimuat (load) dulu dalam keadaan mentah, baru diubah (transform) di dalam gudang data. Urutannya extract, load, transform: ELT.", hint: "Perhatikan urutan: dibersihkan sebelum atau sesudah dimuat?" },
    { id: "model-01-05", kind: "choice", prompt: "Tabel <code>raw.orders_batch2</code> berisi ekstrak pesanan yang diterima awal November 2025, apa adanya. Dalam pembagian medallion, tabel ini termasuk lapisan mana?",
      options: ["Bronze", "Silver", "Gold", "Bukan bagian dari gudang data"], answer: 0,
      why: "Data yang disalin apa adanya dari sumber berada di lapisan raw, yang di pembagian medallion disebut bronze.", hint: "Apakah datanya sudah dibersihkan?" },
    { id: "model-01-06", kind: "sql", prompt: "Buktikan bahwa setiap pesanan paling banyak punya satu pengiriman: dari <code>app.shipments</code>, tampilkan jumlah baris dan jumlah <code>order_id</code> yang berbeda.",
      solution: "select count(*) as baris, count(distinct order_id) as pesanan from app.shipments",
      why: "Kalau ada pesanan yang dikirim dua kali, jumlah baris akan lebih besar daripada jumlah order_id berbeda. Keduanya 11.247.", hint: "count(*) dan count(distinct order_id)" },
    { id: "model-01-07", kind: "sql", prompt: "Untuk pelanggan nomor 1 sampai 10, tampilkan <code>customer_id</code>, <code>full_name</code>, nama kota, dan provinsi tempat tinggalnya.",
      solution: "select c.customer_id, c.full_name, ci.city_name, ci.province from app.customers c join app.cities ci on ci.city_id = c.city_id where c.customer_id <= 10",
      why: "Nama kota dan provinsi tidak disimpan di app.customers (supaya memenuhi 3NF). Keduanya diambil dari app.cities lewat city_id.", hint: "join app.cities on city_id" },
    { id: "model-01-08", kind: "sql", prompt: "Untuk pelanggan nomor 1 sampai 10, tampilkan <code>customer_id</code>, <code>full_name</code>, dan jumlah pesanannya.",
      solution: "select c.customer_id, c.full_name, count(o.order_id) as jumlah_pesanan from app.customers c join app.orders o on o.customer_id = c.customer_id where c.customer_id <= 10 group by c.customer_id, c.full_name",
      why: "Satu pelanggan bisa punya banyak pesanan (relasi satu-ke-banyak), jadi pesanannya digabung lalu dihitung per pelanggan. Pelanggan nomor 3, misalnya, punya 21 pesanan.", hint: "join app.orders, lalu group by customer_id dan full_name." },
    { id: "model-01-09", kind: "sql", prompt: "Tampilkan <code>order_id</code> dan jumlah pembayaran untuk setiap pesanan yang punya lebih dari satu pembayaran di <code>app.payments</code>.",
      solution: "select order_id, count(*) as jumlah_pembayaran from app.payments group by order_id having count(*) > 1",
      why: "Ini bukti bahwa relasi pesanan ke pembayaran satu-ke-banyak: ada 227 pesanan dengan dua pembayaran.", hint: "group by order_id, lalu saring kelompoknya dengan having." },
    { id: "model-01-10", kind: "sql", prompt: "Dari <code>raw.supplier_price_upload</code>, tampilkan nama pemasok yang sudah dirapikan (spasi di awal dan akhir dibuang, lalu diubah ke huruf besar semua) dan jumlah baris untuk setiap nama itu.",
      solution: "select upper(trim(supplier)) as pemasok, count(*) as baris from raw.supplier_price_upload group by upper(trim(supplier))",
      why: "Ini langkah dari lapisan raw ke staging. Lima tulisan berbeda menjadi tiga nama setelah TRIM dan UPPER.", hint: "Kelompokkan berdasarkan upper(trim(supplier)), bukan berdasarkan supplier." },
    { id: "model-01-11", kind: "sql", level: "menengah", setup: SETUP_LEBAR, prompt: "Tabel tiruan <code>latihan.pesanan_lebar</code> (dibuat otomatis untuk soal ini, sama dengan contoh di bab ini) menyimpan kota dan provinsi pelanggan di setiap pesanan. Tampilkan <code>order_id</code>, <code>kota</code>, <code>provinsi</code>, dan provinsi menurut <code>app.cities</code>, untuk baris yang provinsinya tidak sama dengan provinsi kota itu di <code>app.cities</code>.",
      solution: "select p.order_id, p.kota, p.provinsi, ci.province from latihan.pesanan_lebar p join app.cities ci on ci.city_name = p.kota where p.provinsi <> ci.province",
      why: "Gabungkan tabel lebar dengan tabel acuannya lewat nama kota, lalu cari yang provinsinya berbeda. Hasilnya pesanan 110744: Medan tercatat di Sumatera Selatan.", hint: "join app.cities on ci.city_name = p.kota, lalu where p.provinsi <> ci.province" },
    { id: "model-01-12", kind: "fix", setup: SETUP_LEBAR, prompt: "Query ini mencari pelanggan di <code>latihan.pesanan_lebar</code> yang tercatat di lebih dari satu kota. Hasilnya memuat Indah Pane, padahal kota Indah Pane tidak pernah diubah. Perbaiki supaya hasilnya berisi kolom <code>customer_id</code>, <code>nama_pelanggan</code>, dan <code>jumlah_kota</code>.",
      start: "select nama_pelanggan, count(distinct kota) as jumlah_kota\nfrom latihan.pesanan_lebar\ngroup by nama_pelanggan\nhaving count(distinct kota) > 1;",
      solution: "select customer_id, nama_pelanggan, count(distinct kota) as jumlah_kota from latihan.pesanan_lebar group by customer_id, nama_pelanggan having count(distinct kota) > 1",
      why: "Pelanggan nomor 6 dan 10 sama-sama bernama Indah Pane, tinggal di Malang dan Bandung. Mengelompokkan berdasarkan nama menggabungkan dua orang berbeda. Kelompokkan berdasarkan kunci, yaitu customer_id.", hint: "Apakah nama bisa membedakan dua pelanggan?" },
    { id: "model-01-13", kind: "number", setup: SETUP_LEBAR, prompt: "Pelanggan nomor 9 pindah kota. Berapa baris di <code>latihan.pesanan_lebar</code> yang harus diubah supaya datanya tetap konsisten? (Di <code>app.customers</code>, cukup satu baris.)",
      answerSql: "select count(*) from latihan.pesanan_lebar where customer_id = 9",
      why: "select count(*) from latihan.pesanan_lebar where customer_id = 9. Setiap pesanan membawa salinan kota, jadi semua 25 barisnya harus diubah.", hint: "Hitung baris milik pelanggan nomor 9." },
    { id: "model-01-14", kind: "number", prompt: "Berapa pelanggan di <code>app.customers</code> yang tidak punya satu pun pesanan di <code>app.orders</code>?",
      answerSql: "select count(*) from app.customers c left join app.orders o on o.customer_id = c.customer_id where o.order_id is null",
      why: "select count(*) from app.customers c left join app.orders o on o.customer_id = c.customer_id where o.order_id is null. LEFT JOIN mempertahankan semua pelanggan; yang tidak punya pasangan pesanan mendapat order_id NULL.", hint: "left join app.orders, lalu cari yang order_id-nya NULL." },
    { id: "model-01-15", kind: "explain", prompt: "Jelaskan dengan kalimatmu sendiri relasi antara <code>app.orders</code>, <code>app.order_items</code>, <code>app.payments</code>, dan <code>app.shipments</code>: kolom apa yang menghubungkannya, dan apakah relasinya satu-ke-satu atau satu-ke-banyak? Sebutkan query yang bisa membuktikannya.",
      model: "Keempat tabel terhubung lewat order_id. Satu pesanan punya satu atau lebih baris di app.order_items (satu-ke-banyak, kuncinya order_id dan line_no). Satu pesanan bisa punya nol, satu, atau dua pembayaran di app.payments (satu-ke-banyak). Satu pesanan punya paling banyak satu baris di app.shipments, karena order_id adalah kunci utama di sana (satu-ke-satu, dan pesanan yang dibatalkan atau belum dikirim tidak punya baris). Buktinya: count(*) dibanding count(distinct order_id) di setiap tabel, atau group by order_id having count(*) > 1.",
      hint: "Lihat diagram ER dan kunci utama setiap tabel." },
    { id: "model-01-16", kind: "explain", level: "wawancara", prompt: "Pertanyaan wawancara: apa beda OLTP dan OLAP, dan kenapa perusahaan memisahkan gudang data dari database aplikasi?",
      model: "OLTP melayani aplikasi: banyak perintah kecil yang menambah, mengubah, atau membaca sedikit baris, harus cepat, dan menyimpan keadaan terbaru dalam tabel yang ternormalisasi. OLAP melayani analisis: query yang membaca dan meringkas banyak baris, sering memakai riwayat bertahun-tahun. Gudang data dipisahkan karena query analisis yang berat bisa memperlambat aplikasi, karena data perlu digabung dari banyak sumber dan dirapikan, dan karena database aplikasi menimpa nilai lama sehingga riwayatnya hilang.",
      hint: "Bandingkan pemakai, bentuk perintah, dan data yang disimpan." },
  ];
