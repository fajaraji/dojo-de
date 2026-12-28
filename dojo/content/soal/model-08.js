// Soal bab model-08. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.

// Nilai setiap pesanan selesai, dan jembatan ke cara bayar dengan bobot (porsi uang tiap cara bayar).
export const BAYAR = `create schema latihan;
create table latihan.fakta_pesanan as
select o.order_id, sum(i.qty * i.unit_price - i.discount) + o.shipping_fee as nilai
from app.orders o
join app.order_items i using (order_id)
where o.status = 'completed'
group by o.order_id, o.shipping_fee;

create table latihan.jembatan_bayar as
select order_id, method, amount / sum(amount) over (partition by order_id) as bobot
from app.payments
where status = 'success';`;

// Closure table (tabel penutup) pegawai: satu baris untuk setiap pasangan atasan dan bawahan, langsung atau tidak.
export const ATASAN = `create schema latihan;
create table latihan.rantai as
with recursive r as (
  select staff_id as atasan_id, staff_id as bawahan_id, 0 as jarak from app.staff
  union all
  select r.atasan_id, s.staff_id, r.jarak + 1
  from r join app.staff s on s.manager_id = r.bawahan_id
)
select * from r;`;

// Eko Harahap (pelanggan 1305): tiga versi SCD tipe 2 dari raw.customer_snapshot, dan pesanannya.
export const EKO = `create schema latihan;
create table latihan.dim_pelanggan (
  pelanggan_sk int primary key, customer_id int, kota text, segmen text,
  valid_from date, valid_to date, is_current boolean
);
insert into latihan.dim_pelanggan values
  (1, 1305, 'Tangerang',   'Reguler', '2023-07-19', '2025-02-27', false),
  (2, 1305, 'Banjarmasin', 'Reguler', '2025-02-28', '2025-09-29', false),
  (3, 1305, 'Banjarmasin', 'Silver',  '2025-09-30', '9999-12-31', true);

create table latihan.fakta_eko as
select o.order_id, o.customer_id, d.pelanggan_sk, o.order_ts::date as tanggal,
       sum(i.qty * i.unit_price - i.discount) as nilai
from app.orders o
join app.order_items i using (order_id)
join latihan.dim_pelanggan d
  on d.customer_id = o.customer_id and o.order_ts::date between d.valid_from and d.valid_to
where o.customer_id = 1305
group by o.order_id, o.customer_id, d.pelanggan_sk, o.order_ts;`;

export const KURS = `create schema latihan;
create table latihan.kurs (tanggal date, mata_uang text, ke_idr numeric(12,2), primary key (tanggal, mata_uang));
insert into latihan.kurs values
  ('2025-10-01', 'IDR', 1), ('2025-10-02', 'IDR', 1),
  ('2025-10-01', 'GBP', 21000), ('2025-10-02', 'GBP', 22000),
  ('2025-10-01', 'USD', 16000), ('2025-10-02', 'USD', 16500);
create table latihan.penjualan_luar (id int, tanggal date, mata_uang text, jumlah_asli numeric(12,2));
insert into latihan.penjualan_luar values
  (1, '2025-10-01', 'IDR', 150000), (2, '2025-10-01', 'GBP', 10),
  (3, '2025-10-02', 'GBP', 10), (4, '2025-10-02', 'USD', 20);`;

export const STOK = `create schema latihan;
create table latihan.stok_rentang (
  product_id int, stok int, berlaku_dari date, berlaku_sampai date, is_current boolean
);
insert into latihan.stok_rentang values
  (1, 40, '2025-10-01', '2025-10-05', false),
  (1, 35, '2025-10-06', '2025-10-19', false),
  (1, 50, '2025-10-20', '9999-12-31', true),
  (55, 12, '2025-10-01', '2025-10-12', false),
  (55, 8, '2025-10-13', '9999-12-31', true);`;

export const drills = [
  { id: "model-08-01", kind: "number", setup: BAYAR,
    prompt: "Dengan <code>latihan.fakta_pesanan</code> dan <code>latihan.jembatan_bayar</code>, berapa total <code>nilai</code> kalau keduanya di-JOIN begitu saja (tanpa bobot)?",
    answerSql: "select sum(f.nilai) from latihan.fakta_pesanan f join latihan.jembatan_bayar b using (order_id)",
    why: "Pesanan yang dibayar dua cara muncul dua kali, sehingga totalnya lebih besar daripada total sebenarnya (5.381.224.600).",
    hint: "sum(nilai) sesudah JOIN ke jembatan." },
  { id: "model-08-02", kind: "sql", setup: BAYAR,
    prompt: "Tampilkan <code>method</code> dan penjualan berbobot (<code>nilai * bobot</code>, dibulatkan ke rupiah penuh sesudah dijumlah) dari <code>latihan.fakta_pesanan</code> dan <code>latihan.jembatan_bayar</code>. Beri nama kolomnya <code>penjualan</code>.",
    solution: "select b.method, round(sum(f.nilai * b.bobot)) as penjualan from latihan.fakta_pesanan f join latihan.jembatan_bayar b using (order_id) group by b.method",
    why: "Bobot membagi nilai pesanan ke tiap cara bayar, sehingga jumlah seluruh baris sama dengan total asli.",
    hint: "sum(f.nilai * b.bobot), dikelompokkan per method." },
  { id: "model-08-03", kind: "choice",
    prompt: "Tabel jembatan menghubungkan rekening dengan beberapa pemilik tanpa bobot. Laporan saldo per pemilik dijumlah jadi total bank. Apa yang salah?",
    options: ["Saldo rekening bersama terhitung untuk tiap pemilik", "Pemilik yang punya dua rekening hilang", "Saldo berubah jadi negatif", "Total selalu lebih kecil dari aslinya"],
    answer: 0,
    why: "Tanpa bobot, satu baris fakta menempel ke beberapa baris dimensi. Angka per pemilik masuk akal sendiri, tetapi penjumlahannya berlipat.",
    hint: "Ingat 104491." },
  { id: "model-08-04", kind: "sql",
    prompt: "Cari kategori yang berada tepat di bawah kategori paling atas (induknya tidak punya induk lagi) dan tidak punya anak. Tampilkan <code>category_name</code> saja.",
    solution: "select c.category_name from app.categories c join app.categories p on p.category_id = c.parent_id where p.parent_id is null and not exists (select 1 from app.categories k where k.parent_id = c.category_id)",
    why: "Itulah ragged (tidak rata): sebagian cabang berhenti di tingkat dua, sebagian di tingkat tiga.",
    hint: "Gabungkan kategori dengan induknya, lalu pastikan tidak ada anak." },
  { id: "model-08-05", kind: "number", setup: ATASAN,
    prompt: "Dari <code>latihan.rantai</code>, berapa orang bawahan (langsung maupun tidak) yang dimiliki manajer nomor 2? Jangan hitung dirinya sendiri.",
    answerSql: "select count(*) from latihan.rantai where atasan_id = 2 and jarak > 0",
    why: "Closure table menyimpan semua pasangan, jadi tidak perlu rekursi saat bertanya. jarak = 0 adalah diri sendiri.",
    hint: "where atasan_id = 2 and jarak > 0" },
  { id: "model-08-06", kind: "sql", setup: ATASAN,
    prompt: "Untuk setiap manajer (<code>role = 'Manajer'</code>), tampilkan <code>full_name</code> dan jumlah pesanan yang ditangani (<code>app.orders.handled_by</code>) oleh dia dan semua bawahannya, sebagai <code>pesanan</code>.",
    solution: "select s.full_name, count(o.order_id) as pesanan from app.staff s join latihan.rantai r on r.atasan_id = s.staff_id join app.orders o on o.handled_by = r.bawahan_id where s.role = 'Manajer' group by s.staff_id, s.full_name",
    why: "Manajer cukup dijoin ke rantai dengan atasan_id, lalu pesanan dijoin dengan bawahan_id. Baris jarak 0 ikut menghitung pesanan yang ditangani manajernya sendiri.",
    hint: "staff → rantai (atasan_id) → orders (handled_by = bawahan_id)." },
  { id: "model-08-07", kind: "choice",
    prompt: "Di dimensi pelanggan, profil belanja berubah hampir setiap minggu. Apa yang paling tepat menurut Kimball?",
    options: ["Pisahkan profil ke mini-dimension sendiri", "Tambah baris SCD tipe 2 setiap perubahan", "Timpa saja di dimensi pelanggan", "Simpan profil di tabel terpisah tanpa kunci"],
    answer: 0,
    why: "SCD tipe 2 untuk atribut yang sering berubah membuat dimensi membengkak. Mini-dimension kecil dan tabel fakta menyimpan kuncinya.",
    hint: "SCD tipe 4." },
  { id: "model-08-08", kind: "match",
    prompt: "Pasangkan kebutuhan dengan jenis SCD.",
    rows: ["Kota saat daftar tidak boleh berubah", "Koreksi ejaan nama, semua laporan ikut berubah", "Penjualan lama tetap di kota lama", "Satu baris per versi ditambah kolom kota terkini"],
    choices: ["Tipe 0", "Tipe 1", "Tipe 2", "Tipe 6"], answer: [0, 1, 2, 3],
    why: "0 tidak berubah, 1 menimpa, 2 menambah baris, 6 adalah tipe 2 ditambah nilai terkini yang ditimpa di semua baris.",
    hint: "Lihat tabel perbandingan." },
  { id: "model-08-09", kind: "sql", setup: EKO,
    prompt: "Pandangan <b>as-is</b> (keadaan sekarang): dengan <code>latihan.fakta_eko</code> dan <code>latihan.dim_pelanggan</code>, tampilkan <code>kota</code> dan total <code>nilai</code> (sebagai <code>total</code>) semua pesanan Eko menurut kota yang sekarang.",
    solution: "select d.kota, sum(f.nilai) as total from latihan.fakta_eko f join latihan.dim_pelanggan d on d.customer_id = f.customer_id and d.is_current group by d.kota",
    why: "Join lewat customer_id (kunci tetap) dan hanya baris is_current. Semua pesanan jatuh ke Banjarmasin.",
    hint: "Join dengan customer_id dan is_current, bukan pelanggan_sk." },
  { id: "model-08-10", kind: "choice",
    prompt: "Apa yang disimpan tabel fakta pada SCD tipe 7?",
    options: ["Kunci tetap dan surrogate key versi, keduanya", "Hanya surrogate key versi", "Hanya kunci tetap", "Kolom kota terkini"],
    answer: 0,
    why: "Dengan dua kunci, laporan bisa memilih: join surrogate key untuk keadaan saat kejadian, atau kunci tetap plus baris terkini untuk keadaan sekarang.",
    hint: "Dua cara pandang, dua kunci." },
  { id: "model-08-11", kind: "choice",
    prompt: "Tabel fakta pesanan punya tanggal pesan, tanggal kirim, dan tanggal terima, semuanya menunjuk dimensi tanggal. Apa sebutannya?",
    options: ["Role-playing dimension", "Junk dimension", "Degenerate dimension", "Outrigger"], answer: 0,
    why: "Satu tabel dimensi tanggal dipakai beberapa kali dengan peran berbeda.",
    hint: "Satu tabel, banyak peran." },
  { id: "model-08-12", kind: "choice",
    prompt: "Dimensi pelanggan menyimpan kunci tanggal daftar yang menunjuk dimensi tanggal. Ini contoh apa?",
    options: ["Outrigger dimension", "Junk dimension", "Degenerate dimension", "Bridge table"], answer: 0,
    why: "Outrigger adalah dimensi yang ditunjuk oleh dimensi lain, bukan langsung oleh tabel fakta.",
    hint: "Dimensi menunjuk dimensi." },
  { id: "model-08-13", kind: "number",
    prompt: "Berapa produk yang aktif (<code>is_active</code>) tetapi tidak terjual sama sekali (pesanan <code>completed</code>) antara 1 sampai 7 Oktober 2025?",
    answerSql: "select count(*) from app.products p where p.is_active and not exists (select 1 from app.order_items i join app.orders o using (order_id) where i.product_id = p.product_id and o.status = 'completed' and o.order_ts >= '2025-10-01' and o.order_ts < '2025-10-08')",
    why: "Daftar produk aktif adalah tabel cakupan (apa yang mungkin terjadi). Kurangi dengan yang benar-benar terjadi untuk menemukan yang tidak terjadi.",
    hint: "not exists atas pesanan minggu itu." },
  { id: "model-08-14", kind: "sql", setup: KURS,
    prompt: "Dari <code>latihan.penjualan_luar</code> dan <code>latihan.kurs</code> (kurs pada tanggal penjualan), tampilkan <code>mata_uang</code> dan total dalam rupiah (<code>total_idr</code>).",
    solution: "select p.mata_uang, sum(p.jumlah_asli * k.ke_idr) as total_idr from latihan.penjualan_luar p join latihan.kurs k on k.tanggal = p.tanggal and k.mata_uang = p.mata_uang group by p.mata_uang",
    why: "Kurs digabung dengan tanggal dan mata uang, lalu baru dijumlah. Jumlah asli hanya boleh dijumlah dalam satu mata uang.",
    hint: "Join memakai dua kolom: tanggal dan mata_uang." },
  { id: "model-08-15", kind: "multi",
    prompt: "Mana yang benar untuk fakta multi mata uang? Pilih semua yang benar.",
    options: ["Simpan jumlah dalam mata uang asli", "Simpan jumlah dalam satu mata uang baku", "Jumlahkan GBP dan USD asli dalam satu total", "Simpan mata uang asli sebagai dimensi atau kunci"],
    answer: [0, 1, 3],
    why: "Menjumlahkan angka dalam mata uang berbeda menghasilkan angka tanpa arti.",
    hint: "Ada satu yang mencampur." },
  { id: "model-08-16", kind: "number",
    prompt: "Penjualan 3 karton dan 5 lusin buku. 1 karton 48 buah, 1 lusin 12 buah. Berapa buah seluruhnya?",
    answerSql: "select 3 * 48 + 5 * 12",
    why: "Konversikan dulu semua ke satuan baku (buah) sebelum dijumlah.",
    hint: "Ubah ke satuan baku dulu." },
  { id: "model-08-17", kind: "choice",
    prompt: "Bank punya rekening tabungan, kartu kredit, dan pinjaman dengan angka yang berbeda. Cara Kimball untuk ini?",
    options: ["Fakta umum untuk semua, plus fakta khusus tiap jenis", "Satu fakta lebar berisi semua kolom, sebagian kosong", "Hanya fakta khusus, tanpa yang umum", "Dimensi sampah berisi semua jenis"],
    answer: 0,
    why: "Ini pola supertype dan subtype (core dan custom): irisan angka di fakta umum, angka khusus di fakta masing-masing.",
    hint: "Umum di atas, khusus di bawah." },
  { id: "model-08-18", kind: "sql", setup: STOK,
    prompt: "Dari <code>latihan.stok_rentang</code>, tampilkan <code>product_id</code> dan <code>stok</code> yang berlaku pada 15 Oktober 2025.",
    solution: "select product_id, stok from latihan.stok_rentang where date '2025-10-15' between berlaku_dari and berlaku_sampai",
    why: "Baris yang berlaku adalah yang rentangnya memuat tanggal itu. Tidak perlu satu baris per hari.",
    hint: "where tanggal between berlaku_dari and berlaku_sampai" },
  { id: "model-08-19", kind: "choice",
    prompt: "Mengapa baris stok dengan rentang tanggal tidak boleh dijumlah begitu saja untuk semua waktu?",
    options: ["Stok adalah angka saldo, bukan kejadian", "Rentangnya selalu tumpang tindih", "Kolomnya tidak bertipe angka", "Database tidak mengizinkan SUM pada tanggal"],
    answer: 0,
    why: "Saldo semi-additive: boleh dijumlah antar produk pada satu tanggal, tidak antar waktu.",
    hint: "Ingat semi-additive." },
  { id: "model-08-20", kind: "order", level: "wawancara",
    prompt: "Urutkan langkah merancang penghubung banyak-ke-banyak antara fakta pesanan dan cara bayar.",
    options: ["Pastikan grain fakta: satu baris satu pesanan", "Buat jembatan: satu baris per pasangan pesanan dan cara bayar", "Hitung bobot yang berjumlah 1 per pesanan", "Uji total berbobot sama dengan total asli", "Salin nilai pesanan ke setiap cara bayar tanpa bobot"],
    answer: [0, 1, 2, 3],
    why: "Menyalin nilai tanpa bobot adalah sumber angka berlipat.",
    hint: "Grain, jembatan, bobot, uji." },
  { id: "model-08-21", kind: "explain", level: "wawancara",
    prompt: "Pewawancara: <i>\"A payment-method report shows more revenue than finance reports. The orders can be paid with two methods. What happened and how do you fix it?\"</i> (Artinya: Laporan cara bayar menunjukkan pendapatan lebih besar daripada laporan keuangan. Satu pesanan bisa dibayar dengan dua cara. Apa yang terjadi, dan bagaimana memperbaikinya?)",
    model: "Ada hubungan banyak-ke-banyak antara pesanan dan cara bayar. Join biasa menyalin nilai pesanan ke setiap cara bayar, sehingga pesanan yang dibayar dua cara terhitung dua kali. Perbaikannya: tabel jembatan dengan bobot yang berjumlah 1 per pesanan (misalnya porsi uang tiap cara), lalu sum(nilai * bobot). Buktikan dengan mencocokkan total berbobot dengan total pesanan dari tim keuangan. Kalau yang ditanyakan \"berapa pesanan yang memakai cara X\", pakai hitungan tanpa bobot, tetapi jangan dijumlah antar cara.",
    hint: "Banyak-ke-banyak, bobot, uji total." },
  { id: "model-08-22", kind: "yesno", level: "wawancara",
    prompt: "Nilai setiap pernyataan.",
    statements: ["Junk dimension menampung penanda bernilai sedikit", "Degenerate dimension punya tabel dimensi sendiri", "Snowflake menormalisasi dimensi menjadi beberapa tabel"],
    answer: [true, false, true],
    why: "Degenerate dimension (misalnya nomor pesanan) tinggal di tabel fakta tanpa tabel dimensi.",
    hint: "Satu pernyataan salah." },
  { id: "model-08-23", kind: "choice", level: "wawancara",
    prompt: "Laporan omzet per kategori tingkat 1, 2, dan 3 salah karena sebagian cabang hanya dua tingkat. Perbaikan yang umum di gudang data?",
    options: ["Ulang nama induk di kolom tingkat yang kosong", "Hapus kategori yang cabangnya pendek", "Biarkan NULL di tingkat 3 tanpa keterangan", "Pindahkan semua produk ke tingkat 1"],
    answer: 0,
    why: "Mengulang nilai induk membuat total di tiap tingkat tetap utuh. Menghapus atau memindahkan mengubah data.",
    hint: "Ragged hierarchy." },
];
