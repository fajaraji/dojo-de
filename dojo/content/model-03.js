// Bab 3 Data Modeling: membangun tabel dimensi (surrogate key, unknown member, dimensi tanggal, SCD tipe 0/1/2/3).
// Kasus: Eko Harahap (pelanggan 1305) pindah kota, dan penjualan lama ikut pindah di laporan.
// Setiap latihan dijalankan di transaksi yang dibatalkan, jadi skema dw dibuat ulang di setup setiap contoh dan soal.
import { drills, DW_DATE, PRODUCT_UPSERT, DW_PRODUCT, DW_CUSTOMER } from "./soal/model-03.js";

const POTRET_EKO = "select snapshot_date, city_name, segment\nfrom raw.customer_snapshot as s\njoin app.cities as c on c.city_id = s.city_id\nwhere customer_id = 1305\norder by snapshot_date";

const LAG_EKO = `with potret as (
  select snapshot_date, city_id, segment,
         lag(city_id) over (order by snapshot_date) as kota_sebelumnya,
         lag(segment) over (order by snapshot_date) as segmen_sebelumnya
  from raw.customer_snapshot
  where customer_id = 1305
)`;

const AWAL_EKO = `${LAG_EKO},
awal_versi as (
  select snapshot_date, city_id, segment
  from potret
  where kota_sebelumnya is null
     or city_id <> kota_sebelumnya
     or segment <> segmen_sebelumnya
)`;

export default {
  id: "model-03",
  part: "model",
  title: "Membangun dimensi",
  topik: "surrogate key, unknown member, dimensi tanggal, dan SCD",
  lead: "Seorang pelanggan pindah kota, lalu angka penjualan tahun lalu ikut pindah bersamanya. Di bab ini kamu membangun tabel-tabel dimensi yang menyimpan riwayat seperti itu, punya nomor kuncinya sendiri, dan tetap benar saat dimuat ulang.",
  minutes: 130,
  goals: [
    "Menjelaskan natural key (disebut juga business key) dan surrogate key, serta kapan surrogate key dibutuhkan.",
    "Menambahkan unknown member supaya baris fakta yang dimensinya belum ada tetap terhitung.",
    "Membangun dimensi tanggal dengan <code>generate_series</code>, lalu memakainya sebagai role-playing dimension.",
    "Mengenali degenerate dimension dan junk dimension.",
    "Memilih SCD tipe 0, 1, 2, atau 3 untuk setiap kolom, lalu membangun dimensi SCD tipe 1 dan tipe 2 yang aman dimuat ulang.",
    "Mendeteksi perubahan dengan hash, dan mengenali SCD tipe 4 dan 6.",
    "Menambahkan tahun fiskal, minggu ISO, dan hari libur ke dimensi tanggal.",
  ],
  terms: [
    { term: "surrogate key", def: "Kunci bilangan bulat yang dibuat gudang data sendiri untuk setiap baris dimensi, tanpa arti bisnis. Tabel fakta merujuk ke dimensi lewat kunci ini." },
    { term: "natural key", def: "Kunci yang berasal dari sistem sumber, misalnya <code>product_id</code> dan <code>customer_id</code> dari aplikasi TokoKita." },
    { term: "business key", def: "Nama lain natural key, terutama kalau nilainya bermakna bagi pengguna bisnis, misalnya SKU produk yang tertulis di kemasan." },
    { term: "unknown member", def: "Baris khusus di tabel dimensi, biasanya dengan surrogate key -1, untuk baris fakta yang dimensinya tidak ditemukan." },
    { term: "dimensi tanggal", def: "Tabel dimensi dengan satu baris per tanggal kalender, berisi bagian-bagian tanggal (tahun, kuartal, nama bulan, nama hari, akhir pekan) yang siap dipakai untuk menyaring dan mengelompokkan." },
    { term: "role-playing dimension", def: "Satu tabel dimensi yang dipakai beberapa kali oleh satu tabel fakta dengan peran berbeda, misalnya dimensi tanggal sebagai tanggal pesan, tanggal kirim, dan tanggal terima." },
    { term: "degenerate dimension", def: "Kolom dimensi yang disimpan langsung di tabel fakta tanpa tabel dimensi sendiri, karena tidak punya keterangan lain. Contohnya nomor pesanan." },
    { term: "junk dimension", def: "Satu tabel dimensi kecil yang menampung gabungan beberapa kolom penanda bernilai sedikit, misalnya channel, status, dan pakai voucher atau tidak." },
    { term: "SCD", def: "<i>Slowly changing dimension</i>, dimensi yang isinya berubah pelan-pelan, misalnya pelanggan pindah kota. Jenis SCD (tipe 0, 1, 2, 3) menentukan cara perubahan itu disimpan." },
    { term: "SCD tipe 0", def: "Nilai tidak pernah diubah setelah dimuat, misalnya tanggal daftar pelanggan." },
    { term: "SCD tipe 1", def: "Nilai baru menimpa nilai lama. Riwayatnya hilang." },
    { term: "SCD tipe 2", def: "Setiap perubahan disimpan sebagai baris baru dengan rentang tanggal berlaku (<code>valid_from</code>, <code>valid_to</code>) dan penanda versi terbaru (<code>is_current</code>). Riwayat lengkap tersimpan." },
    { term: "SCD tipe 3", def: "Nilai sebelumnya disimpan di kolom tambahan di baris yang sama, misalnya segmen sekarang dan segmen awal tahun. Riwayat yang tersimpan terbatas, sebanyak kolom tambahan yang disediakan." },
    { term: "SCD tipe 4", def: "Menurut Kimball, kolom yang sangat sering berubah dipisah ke dimensi kecil tersendiri (<i>mini-dimension</i>). Ada juga yang memakai istilah ini untuk tabel riwayat terpisah." },
    { term: "SCD tipe 6", def: "Gabungan tipe 1, 2, dan 3: satu baris per versi, ditambah kolom nilai terbaru yang ditimpa di semua versi." },
    { term: "hash", def: "Sidik jari berpanjang tetap yang dihitung dari sebuah nilai, misalnya dengan <code>md5</code>. Dipakai untuk mendeteksi apakah gabungan kolom berubah." },
    { term: "tahun fiskal", def: "Tahun buku perusahaan, yang boleh mulai di bulan selain Januari." },
    { term: "minggu ISO", def: "Penomoran minggu standar ISO 8601: minggu mulai Senin, dan minggu 1 adalah minggu yang memuat 4 Januari." },
    { term: "kolom identity", def: "Kolom yang terisi otomatis dengan nomor urut setiap kali baris baru dimasukkan. Dipakai untuk membuat surrogate key." },
  ],
  introduces: ["GENERATED BY DEFAULT", "GENERATED ALWAYS", "MD5()", "CONCAT_WS()"],
  sections: [
    {
      title: "Penjualan Tangerang pindah ke Banjarmasin",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Finance team, chat</b><p>A customer moved, and our 2024 sales by city changed with him. Old sales must stay in the city where they happened.</p></blockquote>
<p><i>Old sales must stay</i> adalah kalimat yang menentukan: angka tahun lalu tidak boleh berubah hanya karena orangnya sekarang tinggal di tempat lain. Pelanggannya Eko Harahap, nomor 1305, yang juga membuat pesanan 104487.</p>
<p>Tabel <code>app.customers</code> hanya menyimpan keadaan terbaru, yaitu Banjarmasin. Untungnya tim data juga menyimpan potret pelanggan setiap akhir bulan di <code>raw.customer_snapshot</code>. Ini sepuluh potret Eko sepanjang 2025:</p>`,
        { tabel: POTRET_EKO, judul: "Potret Eko Harahap", kolom: ["Tanggal potret", "Kota", "Segmen"], sorot: [1, 2] },
        `<p>Di potret Januari ia masih tinggal di Tangerang. Sejak potret 28 Februari 2025 ia di Banjarmasin. Padahal Eko punya 7 pesanan di tahun 2024, semuanya sebelum pindah.</p>
<p>Tabel pelanggan di gudang data adalah <b>dimensi</b>, dan isinya berubah pelan-pelan. Dimensi seperti ini disebut <b>SCD</b> (<i>slowly changing dimension</i>). Ada dua cara utama menyimpan perubahannya. Klik keduanya dan lihat ke kota mana penjualan 2024 Eko masuk:</p>`,
        { judul: "Kota untuk pesanan Eko tahun 2024", banding: [
          { nama: "Tipe 1: timpa", sql: "with pelanggan (customer_id, kota) as (\n  values (1305, 'Banjarmasin')\n)\nselect p.kota, count(*) as pesanan,\n       sum((select sum(qty * unit_price - discount)\n            from app.order_items as i\n            where i.order_id = o.order_id)) as nilai_barang\nfrom app.orders as o\njoin pelanggan as p on p.customer_id = o.customer_id\nwhere o.order_ts < '2025-01-01'\ngroup by p.kota;", t: "<p>Kota lama ditimpa kota baru, jadi tinggal satu baris. Tujuh pesanan senilai 2.673.500 tercatat di Banjarmasin. Cara ini disebut <b>SCD tipe 1</b>.</p>" },
          { nama: "Tipe 2: baris baru", sql: "with pelanggan (customer_id, kota, valid_from, valid_to) as (\n  values (1305, 'Tangerang', date '2023-07-19', date '2025-02-27'),\n         (1305, 'Banjarmasin', date '2025-02-28', date '9999-12-31')\n)\nselect p.kota, count(*) as pesanan,\n       sum((select sum(qty * unit_price - discount)\n            from app.order_items as i\n            where i.order_id = o.order_id)) as nilai_barang\nfrom app.orders as o\njoin pelanggan as p\n  on p.customer_id = o.customer_id\n and o.order_ts::date between p.valid_from and p.valid_to\nwhere o.order_ts < '2025-01-01'\ngroup by p.kota;", t: "<p>Baris lama disimpan, baris baru ditambahkan, dan masing-masing diberi rentang tanggal berlaku. Tujuh pesanan yang sama tercatat di Tangerang. Cara ini disebut <b>SCD tipe 2</b>.</p>" },
        ] },
        `<p>Permintaan keuangan hanya bisa dipenuhi tipe 2. Dengan tipe 1, riwayatnya sudah hilang dari tabel, jadi tidak ada query yang bisa mengembalikannya.</p>`,
      ],
      cek: {
        q: "Ternyata nama Eko salah ketik sejak ia mendaftar. Semua laporan, termasuk yang lama, harus memakai nama yang benar. Apa yang kamu lakukan?",
        opsi: [
          { t: "Menimpa nilai lama dengan yang benar (tipe 1)", benar: true, kenapa: "Ini koreksi, bukan kejadian di dunia nyata. Nilai yang salah tidak perlu diingat, dan laporan lama memang harus ikut berubah." },
          { t: "Menambah baris baru yang berlaku mulai hari ini (tipe 2)", kenapa: "Penjualan lama tetap menunjuk ke baris yang salah ketik, seolah nama itu dulu benar." },
          { t: "Membiarkannya, supaya angka lama tidak berubah", kenapa: "Yang diminta tidak berubah adalah tempat kejadian penjualan. Salah ketik bukan bagian dari sejarah." },
        ],
      },
      latihan: ["model-03-02"],
    },
    {
      title: "Apakah semua kolom perlu riwayat?",
      isi: [
        `<p>Rekanmu mengusulkan: simpan riwayat untuk semua kolom saja. Aman, tetapi tabelnya cepat membesar, dan sebagian kolom memang tidak boleh atau tidak perlu punya riwayat. Jenis SCD dipilih <b>per kolom</b>, bukan per tabel. Satu dimensi boleh mencampurnya:</p>
<div class="tw"><table class="t"><tr><th>Jenis</th><th>Kalau nilainya berubah</th><th>Contoh di pelanggan TokoKita</th></tr>
<tr><td><b>SCD tipe 0</b></td><td>Tidak pernah diubah setelah dimuat</td><td><code>signup_date</code>, tanggal daftar</td></tr>
<tr><td><b>SCD tipe 1</b></td><td>Ditimpa, laporan lama ikut berubah</td><td>Koreksi salah ketik, atau kolom yang riwayatnya tidak dianalisis</td></tr>
<tr><td><b>SCD tipe 2</b></td><td>Baris baru dengan rentang tanggal</td><td>Kota dan segmen, karena laporan butuh keadaan saat kejadian</td></tr>
<tr><td><b>SCD tipe 3</b></td><td>Nilai sebelumnya disimpan di kolom tambahan di baris yang sama</td><td><code>segment</code> dan <code>segmen_awal_2025</code></td></tr></table></div>
<p>Dokumentasi Microsoft Fabric menyebut tipe 1, 2, dan 3 sebagai jenis yang paling umum.</p>
<p>Tipe 3 paling mudah dipahami dengan melihat bentuknya. Eko naik dari Reguler ke Silver, jadi satu barisnya berisi keadaan dulu dan sekarang:</p>`,
        { sql: "select customer_id,\n       max(segment) filter (where snapshot_date = '2025-01-31') as segmen_awal_2025,\n       max(segment) filter (where snapshot_date = '2025-10-31') as segment\nfrom raw.customer_snapshot\nwhere customer_id = 1305\ngroup by customer_id;", note: "Satu baris: Reguler di kolom segmen_awal_2025, Silver di kolom segment. FILTER membuat tiap MAX hanya melihat potret dari satu tanggal." },
        `<p>Tipe 3 cocok untuk membandingkan sebelum dan sesudah satu perubahan besar. Perubahan yang lebih lama hilang, dan dokumentasi Fabric menyebutnya jarang dipakai serta menyarankan menimbang tipe 2 lebih dulu.</p>
<p>Kalau query itu dijalankan untuk semua pelanggan, 270 di antaranya tidak punya potret 31 Januari karena baru mendaftar sesudah tanggal itu, sehingga <code>segmen_awal_2025</code>-nya NULL.</p>`,
      ],
      cek: {
        q: "Direktur hanya ingin membandingkan wilayah penjualan lama dan baru sesudah satu kali penataan ulang wilayah. Wilayah lama sebelum itu tidak diperlukan. Mana yang paling pas?",
        opsi: [
          { t: "Tipe 3: kolom wilayah sekarang dan wilayah lama", benar: true, kenapa: "Yang dibutuhkan persis dua nilai, dan keduanya bisa dipilih di laporan tanpa menambah baris." },
          { t: "Tipe 1: timpa dengan wilayah baru", kenapa: "Wilayah lama hilang, jadi perbandingan yang diminta tidak bisa dibuat." },
          { t: "Tipe 0: jangan pernah diubah", kenapa: "Wilayah barunya tidak akan pernah masuk ke tabel." },
        ],
      },
      latihan: ["model-03-11"],
    },
    {
      title: "Eko sekarang punya dua baris",
      isi: [
        `<p>Kamu memilih tipe 2 untuk kota. Percobaan pertama: buat tabel pelanggan dengan <code>customer_id</code> sebagai primary key, lalu masukkan kedua versi Eko.</p>`,
        { sql: "create schema dw;\ncreate table dw.pelanggan_coba (\n  customer_id integer primary key,\n  city_name text not null\n);\ninsert into dw.pelanggan_coba values\n  (1305, 'Tangerang'),\n  (1305, 'Banjarmasin');", galat: "23505" },
        `<p>Ditolak, karena nomor 1305 muncul dua kali. Nomor yang datang dari aplikasi seperti ini disebut <b>natural key</b>. Menurut dokumentasi Microsoft Fabric, ia kadang disebut <b>business key</b>, dan nilainya bisa bermakna bagi pengguna bisnis, misalnya SKU produk yang tertulis di kemasan. Keduanya dibuat di luar gudang data.</p>
<p>Yang kamu butuhkan adalah nomor buatan gudang data sendiri, satu untuk setiap baris, tanpa arti bisnis. Namanya <b>surrogate key</b>. PostgreSQL bisa mengisinya otomatis lewat <b>kolom identity</b>:</p>`,
        { sql: "create schema dw;\ncreate table dw.pelanggan_coba (\n  customer_sk integer generated by default as identity primary key,\n  customer_id integer not null,\n  city_name text not null\n);\ninsert into dw.pelanggan_coba (customer_id, city_name) values\n  (1305, 'Tangerang'),\n  (1305, 'Banjarmasin');\nselect * from dw.pelanggan_coba\norder by customer_sk;", note: "customer_sk tidak ditulis di INSERT, jadi PostgreSQL memberi 1 dan 2. Nomor pelanggannya tetap 1305 di kedua baris." },
        `<p>Tabel fakta (tabel berisi kejadian, misalnya penjualan) menyimpan <code>customer_sk</code>, bukan <code>customer_id</code>. Dengan begitu tiap penjualan menunjuk ke satu versi pelanggan. Ada dua alasan lain, yang berlaku walaupun tidak ada riwayat:</p>
<ul><li><b>Sumber bisa lebih dari satu.</b> Kalau kelak pelanggan juga datang dari sistem lain yang penomorannya juga mulai dari 1, nomor 15 dari dua sistem adalah dua orang berbeda.</li>
<li><b>Nomor sumber bisa berubah atau dipakai ulang.</b> Sistem sumber bisa menghapus data lalu memberikan nomornya ke data baru, sedangkan gudang data menyimpan riwayat bertahun-tahun.</li></ul>
<p>Kata <code>by default</code> berarti nomor boleh diisi sendiri kalau perlu. Pasangannya, <code>generated always</code>, menolak nomor yang kamu isi sendiri. Kalau sesekali tetap perlu, tambahkan <code>overriding system value</code> di perintah INSERT, yang artinya "pakai nomor dariku, bukan dari sistem".</p>
<p>Semua tabel bab ini disimpan di skema <code>dw</code> (<i>data warehouse</i>, gudang data). Mesin latihan membatalkan setiap perintah setelah selesai, jadi contoh dan soal selalu membuat tabelnya lagi.</p>`,
      ],
      cek: {
        q: "Rekanmu ingin memakai gabungan <code>customer_id</code> dan <code>city_name</code> sebagai kunci, supaya tidak perlu nomor baru. Kapan ini gagal untuk tabel riwayat?",
        opsi: [
          { t: "Saat pelanggan pindah lalu kembali ke kota lama", benar: true, kenapa: "Versi ketiga punya gabungan yang sama dengan versi pertama. Surrogate key tidak punya masalah ini." },
          { t: "Saat dua pelanggan tinggal di kota yang sama", kenapa: "Nomor pelanggannya berbeda, jadi gabungannya tetap berbeda." },
          { t: "Tidak pernah, gabungan dua kolom selalu unik", kenapa: "Gabungan hanya unik kalau datanya tidak pernah mengulang pasangan yang sama. Riwayat bisa mengulangnya." },
        ],
      },
      latihan: ["model-03-01"],
    },
    {
      title: "Sepuluh potret, berapa versi?",
      isi: [
        `<p>Eko punya sepuluh potret, tetapi ia tidak berubah sepuluh kali. Versi baru hanya perlu saat kota atau segmennya berbeda dari potret sebelumnya. Kerjakan untuk Eko dulu, sebab hasilnya bisa kamu periksa dengan mata:</p>`,
        { judul: "Dari potret menjadi versi", langkah: [
          { t: "<p>Mulai dari sepuluh potretnya. Dengan mata, kamu melihat dua perubahan: kota di baris 2, segmen di baris 9.</p>", tabel: POTRET_EKO },
          { t: "<p><code>lag</code> menaruh nilai potret sebelumnya di sebelah setiap baris. Baris pertama tidak punya sebelumnya, jadi NULL. Kotanya tercatat sebagai nomor: 4 Tangerang, 20 Banjarmasin.</p>", sql: `${LAG_EKO}\nselect p.snapshot_date, p.city_id, p.kota_sebelumnya,\n       p.segment, p.segmen_sebelumnya\nfrom potret as p\norder by p.snapshot_date;` },
          { t: "<p>Simpan hanya potret yang memulai versi: yang pertama, atau yang kota atau segmennya berbeda. Tersisa tiga baris.</p>", sql: `${AWAL_EKO}\nselect * from awal_versi\norder by snapshot_date;` },
          { t: "<p><code>lead</code> mengambil tanggal awal versi berikutnya. Versi itu berakhir sehari sebelumnya. Versi terakhir belum punya penerus, jadi diisi tanggal jauh di depan, 9999-12-31.</p>", sql: `${AWAL_EKO}\nselect city_id, segment, snapshot_date as mulai,\n       coalesce(lead(snapshot_date) over (order by snapshot_date) - 1,\n                date '9999-12-31') as sampai\nfrom awal_versi\norder by mulai;` },
        ] },
        `<p>Hasilnya tiga versi: Tangerang Reguler, Banjarmasin Reguler, lalu Banjarmasin Silver.</p>
<p>Untuk seluruh pelanggan, tambahkan <code>partition by customer_id</code> di dalam <code>over</code>, supaya potret seseorang tidak dibandingkan dengan potret orang lain. Sebelum itu, kenali datanya dengan hitungan penuh:</p>
<ul><li>13.782 baris, 1.500 pelanggan, 10 tanggal potret dari 31 Januari sampai 31 Oktober 2025. Jumlah pelanggan per potret naik dari 1.230 menjadi 1.500.</li>
<li>Tidak ada potret yang bolong di tengah, tidak ada pelanggan muncul dua kali di satu tanggal, dan tidak ada NULL.</li>
<li>Kota berubah 160 kali dan segmen 288 kali. Ada 446 potret dengan setidaknya satu perubahan, milik 407 pelanggan.</li>
<li>Nama tidak pernah berubah. Email berubah 46 kali, tetapi email tidak disimpan di dimensi ini karena tidak dipakai untuk analisis.</li>
<li>Potret 31 Oktober 2025 sama persis dengan <code>app.customers</code> untuk kota, segmen, nama, dan email.</li></ul>`,
      ],
      cek: {
        q: "Rekanmu menulis <code>lag(city_id) over (order by snapshot_date)</code> untuk semua pelanggan, tanpa <code>partition by</code>. Apa akibatnya?",
        opsi: [
          { t: "Kota satu pelanggan dibandingkan dengan kota pelanggan lain", benar: true, kenapa: "Baris sebelumnya bisa milik siapa saja yang dipotret di tanggal itu, sehingga muncul banyak perubahan palsu." },
          { t: "PostgreSQL menolak query-nya", kenapa: "Tanpa partisi, seluruh tabel dianggap satu jendela. Itu sah, jadi tidak ada error." },
          { t: "Hasilnya sama, karena tiap pelanggan punya tanggal sendiri", kenapa: "Semua pelanggan dipotret di tanggal yang sama, jadi barisnya saling bercampur saat diurutkan." },
        ],
      },
      latihan: ["model-03-12", "model-03-15"],
    },
    {
      title: "Dua puluh kolom, bagaimana tahu ada yang berubah?",
      isi: [
        `<p>Rekanmu melirik syarat <code>city_id &lt;&gt; kota_sebelumnya or segment &lt;&gt; segmen_sebelumnya</code> dan bertanya, "Kalau dimensinya punya dua puluh kolom, apa kamu tulis dua puluh perbandingan?" Ada cara lain: rangkai nilai kolom-kolom itu menjadi satu teks, lalu hitung <b>hash</b>-nya, yaitu sidik jari pendek berpanjang tetap. Nilai yang sama selalu memberi sidik jari yang sama, jadi cukup membandingkan satu kolom.</p>
<p><code>concat_ws</code> merangkai teks dengan pemisah di antaranya (huruf <i>ws</i> dari <i>with separator</i>), dan <code>md5</code> menghitung sidik jarinya, 32 karakter:</p>`,
        { sql: "select snapshot_date, city_id, segment,\n       md5(concat_ws('|', city_id, segment)) as sidik\nfrom raw.customer_snapshot\nwhere customer_id = 1305\norder by snapshot_date;",
          note: "Sidik jarinya hanya berganti di potret 28 Februari (kota) dan 30 September (segmen)." },
        `<p>Di seluruh data, membandingkan sidik jari dengan potret sebelumnya menemukan 446 potret yang berubah, sama dengan hitungan dua perbandingan kolom. Di gudang data, sidik jari disimpan sebagai kolom di dimensi, lalu dibandingkan dengan sidik jari data yang baru datang.</p>
<p>Ada dua jebakan. Pertama, pemisah wajib dipakai, karena tanpa itu pasangan yang berbeda bisa menjadi teks yang sama. Kedua, <code>concat_ws</code> melewati NULL:</p>`,
        { sql: "select concat('ab', 'c') as tanpa_pemisah_1,\n       concat('a', 'bc') as tanpa_pemisah_2,\n       concat_ws('|', 'a', null, 'b') as dengan_null,\n       concat_ws('|', 'a', 'b') as tanpa_null;",
          tebak: "Apakah pasangan kolom pertama dan kedua berbeda? Dan pasangan ketiga dan keempat?",
          note: "Keduanya kembar: abc dan a|b. Ganti NULL dengan penanda lebih dulu, misalnya coalesce(kolom, '?'), supaya posisi kosong ikut tercatat." },
        `<aside class="tips"><p>Hash dipakai untuk mendeteksi perubahan, bukan untuk menyembunyikan data: nilai yang mudah ditebak bisa dicocokkan kembali dengan mencoba-coba.</p></aside>`,
      ],
      cek: {
        q: "Sidik jari dihitung dari <code>concat_ws('|', telepon, email)</code>. Seorang pelanggan yang semula hanya punya telepon <code>x</code> kini hanya punya email <code>x</code>. Apa risikonya?",
        opsi: [
          { t: "Perubahannya tidak terdeteksi, karena teksnya sama", benar: true, kenapa: "NULL dilewati, sehingga kedua keadaan menjadi teks x. Beri penanda untuk NULL sebelum dirangkai." },
          { t: "Query gagal karena salah satu kolom NULL", kenapa: "concat_ws menerima NULL dan hanya melewatinya." },
          { t: "Sidik jarinya menjadi NULL untuk baris itu", kenapa: "Yang NULL hanya argumennya. Teks hasil rangkaiannya tetap ada." },
        ],
      },
      latihan: ["model-03-18", "model-03-19"],
    },
    {
      title: "Di kota mana Eko saat memesan?",
      isi: [
        `<p>Masih ada satu lubang. Potret baru ada mulai Januari 2025, sedangkan pesanan sudah ada sejak Januari 2024, termasuk 104487. Data tidak bisa mengatakan di mana Eko tinggal sebelum potret pertama. Bab ini memilih dua aturan, dan keduanya adalah keputusan, bukan fakta:</p>
<ol><li>Versi baru berlaku mulai tanggal potret pertama yang menunjukkan nilai barunya, karena baru pada tanggal itu nilainya pasti diketahui.</li>
<li>Versi pertama berlaku sejak <code>signup_date</code>, memakai nilai potret pertama. Tidak ada pesanan yang dibuat sebelum pelanggannya mendaftar.</li></ol>
<p>Langkah tadi dan dua aturan ini dijalankan untuk semua pelanggan, lalu hasilnya disimpan di <code>dw.dim_customer</code>. Untuk contoh di bawah, halaman ini sudah membuatkan tabelnya. Perintahnya kamu tulis sendiri di soal bagian ini. Baris Eko:</p>`,
        { setup: DW_CUSTOMER, sql: "select city_name, segment, valid_from, valid_to, is_current\nfrom dw.dim_customer\nwhere customer_id = 1305\norder by valid_from;", note: "Tiga versi yang bersambung tanpa celah dan tanpa tumpang tindih. Kolom is_current hanya true di versi terbaru." },
        `<p>Seluruh tabel berisi 1.946 baris untuk 1.500 pelanggan: 1.093 pelanggan punya 1 versi, 371 punya 2, 33 punya 3, dan 3 punya 4.</p>
<p>Sekarang permintaan keuangan bisa dijawab. Di daftar delapan pesanan Sabtu itu, 104487 tertulis milik Eko dari Banjarmasin, tetapi itu kotanya sekarang. Pilih versi yang rentangnya memuat tanggal pesanan:</p>`,
        { setup: DW_CUSTOMER, sql: "select o.order_id, o.order_ts::date as tanggal_pesan,\n       d.city_name as kota_saat_pesan, d.segment as segmen_saat_pesan\nfrom app.orders as o\njoin dw.dim_customer as d\n  on d.customer_id = o.customer_id\n and o.order_ts::date between d.valid_from and d.valid_to\nwhere o.order_id in (104487, 107157, 107469, 111458)\norder by o.order_ts;", note: "Pesanan 104487 dan 107157 jatuh di Tangerang. Pesanan 107469 (2 Maret 2025) di Banjarmasin Reguler, dan 111458 (3 Oktober) di Banjarmasin Silver." },
        `<p>Secara keseluruhan, 1.049 dari 12.007 pesanan dibuat saat pelanggannya tinggal di kota lain daripada sekarang. Untuk keadaan terbaru saja, cukup <code>where d.is_current</code>.</p>
<aside class="jebak"><p>Jangan membuat versi dengan <code>group by</code> kota dan segmen lalu <code>min(snapshot_date)</code>. Ada 10 pelanggan yang kembali ke kombinasi lama, misalnya pelanggan 127: Surabaya, lalu Banjarmasin, lalu Surabaya lagi. Dua masa di Surabaya akan menyatu menjadi satu, dan rentangnya salah. <code>lag</code> membandingkan potret yang berurutan, jadi keduanya tetap terpisah.</p></aside>`,
      ],
      cek: {
        q: "Kamu menggabungkan pesanan ke <code>dw.dim_customer</code> hanya dengan <code>d.customer_id = o.customer_id</code>, tanpa syarat tanggal. Apa yang terjadi pada total penjualan?",
        opsi: [
          { t: "Membengkak, karena pesanan Eko terhitung tiga kali", benar: true, kenapa: "Setiap pesanan cocok dengan semua versi pelanggannya. Syarat tanggal yang membuatnya tinggal satu." },
          { t: "Tetap sama, karena database memilih versi terbaru", kenapa: "JOIN tidak memilih apa pun. Semua baris yang memenuhi syarat ikut." },
          { t: "Berkurang, karena pelanggan berversi banyak dibuang", kenapa: "Tidak ada baris yang dibuang. Justru barisnya bertambah." },
        ],
      },
      latihan: ["model-03-13", "model-03-14", "model-03-16"],
    },
    {
      title: "Kota saat itu dan kota sekarang, di satu baris?",
      isi: [
        `<p>Tim keuangan puas dengan angka per kota saat memesan. Tim pemasaran minta hal lain: penjualan lama Eko dikelompokkan menurut kotanya <i>sekarang</i>, karena mereka mau mengirim promosi. Dengan tipe 2 keduanya bisa: setiap versi lama dipasangkan dengan versi terbaru pelanggan yang sama.</p>`,
        { setup: DW_CUSTOMER, sql: "select d.valid_from, d.city_name as kota_saat_itu,\n       k.city_name as kota_sekarang\nfrom dw.dim_customer as d\njoin dw.dim_customer as k\n  on k.customer_id = d.customer_id and k.is_current\nwhere d.customer_id = 1305\norder by d.valid_from;",
          note: "Kalau kolom kota_sekarang ini disimpan di tabel dimensi dan ditimpa di semua versi setiap kali pelanggan pindah, hasilnya disebut SCD tipe 6." },
        `<p><b>SCD tipe 6</b> menggabungkan tipe 1, 2, dan 3: baris baru untuk riwayat (tipe 2), ditambah kolom nilai terbaru (bentuknya seperti tipe 3) yang ditimpa di semua baris (tipe 1). Cara mengingat angkanya: 1 + 2 + 3 = 6. Bayarannya, satu perpindahan mengubah banyak baris lama.</p>
<p>Ada satu lagi yang kadang disebut orang: <b>SCD tipe 4</b>. Menurut Kimball, kolom yang berubah sangat sering dipisah ke dimensi kecil tersendiri (<i>mini-dimension</i>), misalnya kelompok umur dan tingkat belanja, dan tabel fakta menyimpan kunci kedua dimensi. Di sebagian tempat, "tipe 4" berarti memindahkan riwayat ke tabel terpisah. Tanyakan dulu arti yang dipakai timmu.</p>`,
        `<p>Contoh lain bahwa rentang tanggal bekerja: pelanggan 127 punya empat versi dan pernah kembali ke kota lamanya.</p>`,
        { setup: DW_CUSTOMER, sql: "select city_name, segment, valid_from, valid_to, is_current\nfrom dw.dim_customer\nwhere customer_id = 127\norder by valid_from;",
          note: "Rentangnya bersambung. Pesanan 111412, dibuat 30 September 2025, jatuh pada masa ia tercatat di Banjarmasin, walaupun sekarang di Surabaya." },
      ],
      cek: {
        q: "Laporan bonus wilayah harus mengikuti wilayah saat penjualan terjadi, sedangkan daftar kirim brosur harus memakai alamat terbaru. Dimensi mana yang melayani keduanya?",
        opsi: [
          { t: "Tipe 2 yang juga menyimpan kolom alamat terbaru", benar: true, kenapa: "Versi lama menjaga keadaan saat penjualan, dan kolom terbaru melayani brosur. Ini tipe 6." },
          { t: "Tipe 1 yang menimpa alamat", kenapa: "Alamat saat penjualan hilang, jadi bonus dihitung salah." },
          { t: "Tipe 0 yang tidak pernah berubah", kenapa: "Brosur terkirim ke alamat pertama, bukan yang terbaru." },
        ],
      },
      latihan: ["model-03-20", "model-03-21"],
    },
    {
      title: "Nama produk di pesanan Eko diperbaiki",
      isi: [
        `<p>Pesanan 104487 berisi 2 buah Pelindung Layar Arunika (produk 38). Misalkan tim katalog memperbaiki namanya. Riwayat nama tidak dipakai siapa pun, jadi dimensi produk memakai tipe 1.</p>
<p>Dimensi dimuat ulang setiap hari, sehingga perintahnya harus <b>idempoten</b> (aman diulang). Kamu sudah punya alatnya dari bab mengubah data: <code>insert … on conflict do update</code>. Contoh ini mengganti nama di sumber, lalu memuat <b>dua kali</b>:</p>`,
        { setup: DW_PRODUCT, sql: `update app.products\nset product_name = 'Pelindung Layar Arunika Bening'\nwhere product_id = 38;\n${PRODUCT_UPSERT}\n${PRODUCT_UPSERT}\nselect product_sk, product_id, product_name,\n       (select count(*) from dw.dim_product) as jumlah_baris\nfrom dw.dim_product\nwhere product_id = 38;`, note: "Tetap satu baris untuk produk 38, dengan nama baru dan product_sk lama. Jumlah seluruh baris tetap 151." },
        `<p>Kunci yang tidak berubah itu penting, karena baris fakta lama sudah menyimpannya. <code>merge</code> dengan <code>when matched then update</code> dan <code>when not matched then insert</code> memberi hasil yang sama.</p>
<p>Penghitung identity tetap maju untuk setiap baris yang dicoba dimasukkan, termasuk yang berakhir sebagai UPDATE. Setelah muatan pertama dan satu kali pemuatan ulang, produk baru berikutnya mendapat nomor 301, bukan 151. Celah seperti ini wajar. Jangan menghitung apa pun dari angka surrogate key.</p>
<h3>Baris ke-151 itu siapa?</h3>
<p>Produknya 150, barisnya 151. Yang satu lagi disiapkan untuk data yang tidak punya pasangan. Contoh nyatanya berkas harga pemasok, <code>raw.supplier_price_upload</code> (61 baris). Setelah kodenya dirapikan seperti di <a href="#sql-04">bab 4</a>, baris 51 sampai 54 (TK-99000, TK-99013, TK-99026, TK-99039) tidak ada di <code>app.products</code>.</p>
<p>Kalau dibiarkan tanpa kunci, JOIN biasa membuang keempatnya dan total tidak cocok lagi dengan sumber. Karena itu dimensi diberi satu baris khusus, "Produk tidak diketahui", dengan kunci -1. Namanya <b>unknown member</b>. Kuncinya diisi dengan <code>coalesce(product_sk, -1)</code>: pakai kunci produk kalau ketemu, kalau tidak -1.</p>`,
        { setup: DW_PRODUCT, sql: "select u.row_no, u.sku_text,\n       coalesce(d.product_sk, -1) as product_sk\nfrom raw.supplier_price_upload as u\nleft join dw.dim_product as d\n  on d.sku = 'TK-' || substring(replace(upper(trim(u.sku_text)), '-', '') from 3)\nwhere u.row_no between 49 and 55\norder by u.row_no;", note: "Baris 51–54 mendapat -1. Di laporan, keempatnya terkumpul di kelompok Produk tidak diketahui, sehingga langsung terlihat untuk diperiksa." },
      ],
      cek: {
        q: "Pemuatan harian rekanmu mengosongkan <code>dw.dim_product</code>, lalu mengisinya lagi. Nama dan jumlah produknya benar. Apa yang rusak?",
        opsi: [
          { t: "Surrogate key bisa berganti, sehingga fakta lama menunjuk ke kunci yang salah", benar: true, kenapa: "Identity memberi nomor baru pada muatan berikutnya. Baris fakta masih menyimpan nomor lama." },
          { t: "Tidak ada, asal isinya sama dengan sumber", kenapa: "Isi boleh sama, tetapi nomor yang dirujuk tabel fakta ikut berubah." },
          { t: "Unknown member tidak bisa dibuat dua kali", kenapa: "Sesudah tabel kosong, baris -1 bisa dimasukkan lagi. Masalahnya ada pada kunci produk lain." },
        ],
      },
      latihan: ["model-03-07", "model-03-08", "model-03-09"],
    },
    {
      title: "Apakah Eko memesan di akhir pekan?",
      isi: [
        `<p>Tim pemasaran bertanya apakah pesanan 104487 dibuat di akhir pekan. Jawabannya bisa dihitung dari tanggalnya, tetapi rumus itu akan ditulis ulang di setiap laporan. Lebih baik dihitung sekali dan disimpan: <b>dimensi tanggal</b>, satu baris per tanggal kalender. Ini isinya untuk minggu pesanan Eko:</p>`,
        { sql: "select to_char(d, 'YYYYMMDD')::integer as date_key,\n       d::date as full_date,\n       to_char(d, 'FMDay') as day_name,\n       extract(isodow from d) as day_of_week,\n       extract(isodow from d) in (6, 7) as is_weekend\nfrom generate_series(date '2024-09-16', date '2024-09-22',\n                     interval '1 day') as d\norder by date_key;", note: "Jawaban untuk tim pemasaran: ya. 21 September hari Sabtu, dan <code>is_weekend</code>-nya true. Laporan mana pun tinggal membaca kolom itu." },
        `<p><code>date_key</code> adalah bilangan bulat berbentuk YYYYMMDD: mudah dibaca, dan urutannya sama dengan urutan tanggal. Dokumentasi Microsoft Fabric menyebut kunci tanggal (dan kunci jam) sebagai satu-satunya pengecualian dari aturan surrogate key tanpa arti.</p>
<p><code>extract(isodow from d)</code> memberi 1 (Senin) sampai 7 (Minggu). <code>FMDay</code> dan <code>FMMonth</code> memberi nama hari dan bulan dalam bahasa Inggris, dan awalan FM membuang spasi pengisi (tanpa FM, nama dipanjangkan menjadi 9 karakter). Awalan TM, misalnya <code>TMMonth</code>, memakai bahasa yang diatur di server lewat <code>lc_time</code>. Di halaman ini hasilnya tetap bahasa Inggris.</p>
<p>Tabel penuhnya, <code>dw.dim_date</code>, berisi 1 Januari 2024 sampai 31 Desember 2025 (731 hari). Rentang itu dipilih dari data: kejadian di aplikasi ada di antara 1 Januari 2024 dan 31 Oktober 2025, dan data susulan <code>raw.orders_batch2</code> sampai 8 November 2025. Hari libur atau masa promosi cukup ditambahkan sebagai kolom di satu tempat ini.</p>
<h3>Satu tabel, tiga peran</h3>
<p>Satu pesanan punya tanggal pesan, tanggal kirim, dan tanggal terima. Tidak perlu tiga tabel: <code>dw.dim_date</code> di-JOIN beberapa kali dengan alias berbeda. Pemakaian begini disebut <b>role-playing dimension</b>.</p>`,
        { setup: DW_DATE, sql: "select o.order_id, tp.day_name as hari_pesan,\n       tk.day_name as hari_kirim, tt.day_name as hari_terima\nfrom app.orders as o\njoin app.shipments as s on s.order_id = o.order_id\njoin dw.dim_date as tp on tp.full_date = o.order_ts::date\njoin dw.dim_date as tk on tk.full_date = s.shipped_ts::date\nleft join dw.dim_date as tt on tt.full_date = s.delivered_ts::date\nwhere o.order_id = 104487;", note: "Dipesan dan dikirim hari Sabtu, diterima hari Minggu. Alias tp, tk, dan tt merujuk ke tabel yang sama." },
        `<p>Di seluruh data, 1.608 pesanan dibuat di hari kerja tetapi dikirim di akhir pekan. Dari 11.247 pengiriman, 49 masih di jalan, sehingga tanggal terimanya kosong. Untuk keadaan begitu, dimensi tanggal bisa diberi baris khusus, misalnya <code>date_key</code> -1 berlabel "belum terjadi".</p>`,
      ],
      cek: {
        q: "Laporan keterlambatan memakai <code>join dw.dim_date as tt</code> untuk tanggal terima, bukan <code>left join</code>. Apa yang hilang?",
        opsi: [
          { t: "Pengiriman yang masih di jalan", benar: true, kenapa: "Tanggal terimanya NULL, jadi tidak punya pasangan di dimensi tanggal dan barisnya terbuang." },
          { t: "Pengiriman yang diterima di akhir pekan", kenapa: "Sabtu dan Minggu ada di dimensi tanggal, karena isinya semua tanggal kalender." },
          { t: "Tidak ada, dimensi tanggalnya lengkap", kenapa: "Lengkap untuk tanggal. NULL bukan tanggal, jadi tetap tidak cocok dengan baris mana pun." },
        ],
      },
      latihan: ["model-03-04", "model-03-05", "model-03-06"],
    },
    {
      title: "Tahun buku, minggu ke berapa, dan hari libur",
      isi: [
        `<p>Tim keuangan menambah permintaan: angka per <b>tahun fiskal</b> (tahun buku perusahaan, yang tidak harus mulai Januari), per minggu, dan terpisah untuk hari libur. Semua ini tidak bisa ditebak dari tanggal saja oleh pembaca laporan, jadi masuk ke dimensi tanggal.</p>
<p>Untuk latihan, anggap tahun buku TokoKita mulai 1 April dan dinamai menurut tahun saat ia berakhir (aturan tiruan; tanyakan aturan aslinya ke tim keuangan). Menambah 9 bulan ke tanggal memberi tahun itu. Nomor minggu memakai standar <b>ISO 8601</b>, atau <b>minggu ISO</b>: minggu mulai Senin, dan minggu 1 adalah minggu yang memuat 4 Januari.</p>`,
        { sql: "select d::date as tanggal,\n       to_char(d, 'FMDay') as hari,\n       extract(year from d + interval '9 months') as tahun_fiskal,\n       extract(week from d) as minggu_iso,\n       extract(isoyear from d) as tahun_iso,\n       extract(year from d) as tahun_kalender\nfrom generate_series(date '2024-12-28', date '2025-01-02',\n                     interval '1 day') as d\norder by d;",
          tebak: "30 Desember 2024 masuk minggu ke berapa, dan tahun apa?",
          note: "30 Desember 2024 adalah minggu 1 tahun ISO 2025. Karena itu minggu_iso harus dipasangkan dengan tahun_iso. Kalau dipasangkan dengan tahun kalender, penjualan 30 dan 31 Desember 2024 menyatu dengan minggu 1 Januari 2024." },
        `<p>Hari libur tidak bisa dihitung dengan rumus: libur keagamaan berpindah tanggal dan keputusan pemerintah bisa berubah. Simpan daftarnya sebagai tabel kecil, lalu gabungkan sekali saat membangun dimensi. Ini tiga contoh libur bertanggal tetap:</p>`,
        { sql: "with libur (tanggal, nama) as (\n  values (date '2025-01-01', 'Tahun Baru'),\n         (date '2025-08-17', 'Kemerdekaan'),\n         (date '2025-12-25', 'Natal')\n)\nselect d::date as tanggal, l.nama,\n       l.tanggal is not null as hari_libur\nfrom generate_series(date '2025-08-15', date '2025-08-18',\n                     interval '1 day') as d\nleft join libur as l on l.tanggal = d::date\norder by d;",
          note: "Hanya 17 Agustus yang bertanda. LEFT JOIN menjaga hari biasa tetap ada." },
        `<p>Di <code>dw.dim_date</code> penuh, kolom <code>fiscal_year</code>, <code>iso_week</code>, <code>iso_year</code>, dan <code>is_holiday</code> diisi sekali. Kuncinya tetap <code>date_key</code>, misalnya 20251031 untuk 31 Oktober 2025. Untuk menyaring dan mengelompokkan, pakai kolom-kolom itu, bukan mengurai angka kuncinya.</p>`,
      ],
      cek: {
        q: "Laporan mingguan mengelompokkan menurut <code>extract(year from d)</code> dan <code>extract(week from d)</code>. Di awal tahun angkanya aneh. Apa perbaikannya?",
        opsi: [
          { t: "Pasangkan nomor minggu dengan <code>isoyear</code>", benar: true, kenapa: "Minggu ISO bisa menjadi milik tahun yang berbeda dari tahun kalendernya di sekitar pergantian tahun." },
          { t: "Mulai minggu dari hari Minggu saja", kenapa: "Itu mengganti definisi minggu, dan nomornya tetap dipasangkan dengan tahun yang salah." },
          { t: "Buang tanggal 29 sampai 31 Desember", kenapa: "Penjualan hari-hari itu hilang dari laporan." },
        ],
      },
      latihan: ["model-03-22", "model-03-23"],
    },
    {
      title: "Nomor pesanan dan status ditaruh di mana?",
      isi: [
        `<p>Tabel fakta isi pesanan akan menyimpan kunci pelanggan, produk, dan tanggal. Untuk pesanan 104487 masih tersisa nomor pesanannya sendiri, ditambah tiga penanda: <code>channel</code> android, <code>status</code> completed, dan tanpa voucher.</p>
<p>Nomor pesanan berguna untuk melacak baris ke pesanan asalnya. Keterangan lainnya (pelanggan, tanggal) sudah punya dimensi, jadi tabel "dimensi pesanan" tidak akan berisi apa-apa. Nomornya disimpan langsung di tabel fakta, dan kolom seperti itu disebut <b>degenerate dimension</b>.</p>
<p>Tiga penanda tadi nilainya sedikit: channel 3, status 5, voucher ya atau tidak. Tiga tabel dimensi mini terlalu berlebihan, dan tiga kolom teks di tabel fakta memboroskan tempat. Gabungannya bisa ditampung di satu tabel kecil, satu baris per kombinasi, dengan satu kunci. Namanya <b>junk dimension</b>.</p>`,
        { sql: "select channel, status,\n       voucher_code is not null as pakai_voucher,\n       count(*) as pesanan\nfrom app.orders\ngroup by channel, status, voucher_code is not null\norder by channel, status, pakai_voucher;", note: "Setiap baris hasil adalah calon baris junk dimension. Pesanan 104487 termasuk baris android, completed, false." },
        `<p>Kombinasi yang mungkin ada 3 × 5 × 2 = 30, tetapi data hanya berisi 28: pesanan processing yang memakai voucher dari android dan ios tidak pernah terjadi. Menurut dokumentasi Microsoft Fabric, junk dimension biasanya diisi semua kombinasi yang mungkin, supaya pesanan baru dengan kombinasi itu tetap menemukan kuncinya. Soal di bab ini cukup memakai kombinasi yang muncul di data.</p>`,
      ],
      cek: {
        q: "Junk dimension-mu hanya berisi 28 kombinasi yang pernah muncul. Besok masuk pesanan android berstatus processing dengan voucher. Apa yang terjadi saat tabel fakta dimuat?",
        opsi: [
          { t: "Kunci kombinasinya tidak ditemukan", benar: true, kenapa: "Baris itu tidak punya pasangan. Isi semua 30 kombinasi sejak awal, atau tambahkan kombinasi baru sebelum memuat fakta." },
          { t: "PostgreSQL menambahkan kombinasinya sendiri", kenapa: "Tidak ada baris yang muncul sendiri. Kamu yang harus memasukkannya." },
          { t: "Pesanan itu memakai kunci kombinasi yang paling mirip", kenapa: "JOIN hanya mencocokkan nilai yang persis sama, tidak ada pencocokan mirip." },
        ],
      },
      latihan: ["model-03-03", "model-03-10"],
    },
  ],
  perintah: [
    { kelompok: "Surrogate key", bentuk: "kolom integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY", arti: "Nomor urut otomatis yang masih boleh diisi sendiri. Celah nomor itu wajar." },
    { bentuk: "kolom integer GENERATED ALWAYS AS IDENTITY", arti: "Nomor urut otomatis yang menolak isian sendiri." },
    { bentuk: "INSERT INTO tabel (kolom_sk, …) OVERRIDING SYSTEM VALUE\nVALUES (nomor, …)", arti: "Memaksa mengisi kolom GENERATED ALWAYS." },
    { bentuk: "INSERT INTO dim (kunci_sk, nama) VALUES (-1, 'Tidak diketahui')", arti: "Baris unknown member untuk fakta yang dimensinya tidak ketemu." },
    { bentuk: "COALESCE(d.kunci_sk, -1)\nFROM fakta AS f LEFT JOIN dim AS d ON d.natural_key = f.natural_key", arti: "Mengarahkan baris tanpa pasangan ke unknown member. JOIN biasa akan membuangnya." },
    { kelompok: "Dimensi tanggal", bentuk: "SELECT d::date FROM generate_series(date 'awal', date 'akhir', interval '1 day') AS d", arti: "Satu baris per tanggal. Rentangnya cek dulu dari data." },
    { bentuk: "to_char(d, 'YYYYMMDD')::integer", arti: "Membuat date_key berbentuk angka." },
    { bentuk: "EXTRACT(year | quarter | month | isodow FROM d)", arti: "Bagian tanggal. isodow: Senin = 1, Minggu = 7." },
    { bentuk: "to_char(d, 'FMMonth'), to_char(d, 'FMDay')", arti: "Nama bulan dan hari dalam bahasa Inggris, tanpa spasi pengisi." },
    { bentuk: "FROM fakta AS f\nJOIN dim_date AS pesan ON pesan.date_key = f.order_date_key\nJOIN dim_date AS kirim ON kirim.date_key = f.ship_date_key", arti: "Role-playing: satu dimensi di-JOIN dua kali dengan alias berbeda." },
    { kelompok: "Mendeteksi perubahan", bentuk: "MD5(CONCAT_WS('|', kolom1, kolom2))", arti: "Sidik jari gabungan kolom. CONCAT_WS melewati NULL, jadi beri penanda dengan COALESCE lebih dulu." },
    { kelompok: "Junk dimension", bentuk: "SELECT ROW_NUMBER() OVER (ORDER BY a, b) AS kunci, a, b\nFROM (SELECT DISTINCT a, b FROM sumber) AS x", arti: "Satu baris per gabungan penanda yang ada di data." },
    { kelompok: "Tahun fiskal dan minggu", bentuk: "EXTRACT(year FROM d + interval '9 months')", arti: "Tahun fiskal yang mulai April dan dinamai menurut tahun berakhirnya. Sesuaikan jumlah bulannya." },
    { bentuk: "EXTRACT(week FROM d), EXTRACT(isoyear FROM d)", arti: "Minggu ISO dan tahunnya. Selalu dipakai berpasangan." },
    { bentuk: "LEFT JOIN libur AS l ON l.tanggal = d.full_date", arti: "Menandai hari libur dari tabel daftar libur." },
    { kelompok: "SCD tipe 1", bentuk: "INSERT INTO dim (natural_key, nama) SELECT … \nON CONFLICT (natural_key) DO UPDATE SET nama = excluded.nama", arti: "Menimpa nilai lama. natural_key harus UNIQUE. Surrogate key tidak berubah." },
    { bentuk: "MERGE INTO dim AS t USING sumber AS s ON t.natural_key = s.natural_key\nWHEN MATCHED THEN UPDATE SET nama = s.nama\nWHEN NOT MATCHED THEN INSERT (natural_key, nama) VALUES (s.natural_key, s.nama)", arti: "Hasil yang sama dengan upsert di atas." },
    { kelompok: "SCD tipe 2", bentuk: "LAG(kolom) OVER (PARTITION BY natural_key ORDER BY tanggal)", arti: "Nilai baris sebelumnya, untuk mendeteksi perubahan. Tanpa PARTITION BY, antar pelanggan tercampur." },
    { bentuk: "LEAD(valid_from) OVER (PARTITION BY natural_key ORDER BY valid_from) - 1", arti: "Tanggal akhir versi. Versi terakhir diisi 9999-12-31 dengan COALESCE." },
    { bentuk: "JOIN dim AS d ON d.natural_key = f.natural_key\nAND f.tanggal BETWEEN d.valid_from AND d.valid_to", arti: "Mengambil versi yang berlaku saat kejadian." },
    { bentuk: "WHERE d.is_current", arti: "Hanya versi terbaru." },
    { kelompok: "SCD tipe 6", bentuk: "JOIN dim AS k ON k.natural_key = d.natural_key AND k.is_current", arti: "Memasangkan setiap versi dengan versi terbarunya." },
    { bentuk: "HASHBYTES('SHA2_256', CONCAT_WS('|', kolom1, kolom2))", arti: "Sidik jari di SQL Server (CONCAT_WS mulai 2017). Di sana NULL juga dilewati.", lain: true },
    { kelompok: "SQL Server", bentuk: "kolom int IDENTITY(1, 1)", arti: "Nomor urut otomatis.", lain: true },
    { bentuk: "SET IDENTITY_INSERT tabel ON", arti: "Mengizinkan mengisi kolom identity sendiri. Matikan lagi sesudahnya.", lain: true },
    { bentuk: "DATEPART(weekday, d), DATENAME(month, d)", arti: "Bagian dan nama tanggal. weekday bergantung pada DATEFIRST.", lain: true },
    { bentuk: "MERGE … WHEN NOT MATCHED BY TARGET THEN INSERT …;", arti: "Cabang tambah di MERGE. Wajib diakhiri titik koma.", lain: true },
  ],
  tsql: [
    { pg: "product_sk integer generated by default as identity", tsql: "product_sk int identity(1, 1)", note: "Angka pertama adalah nomor awal, angka kedua adalah langkahnya; kalau tidak ditulis, bawaannya (1, 1). Satu tabel hanya boleh punya satu kolom identity. Menurut dokumentasi, identity tidak menjamin nomor unik (pakai PRIMARY KEY atau UNIQUE), tidak menjamin nomor berurutan tanpa celah, dan nomor yang terbuang tidak dipakai ulang." },
    { pg: "insert into … (product_sk, …) values (-1, …)", tsql: "set identity_insert dw.dim_product on; insert into dw.dim_product (product_sk, …) values (-1, …); set identity_insert dw.dim_product off;", note: "Di SQL Server, kolom identity hanya bisa diisi sendiri setelah SET IDENTITY_INSERT ON, dan daftar kolom wajib ditulis. Dalam satu sesi, hanya satu tabel yang boleh dalam keadaan ON." },
    { pg: "date, timestamp", tsql: "date, datetime2", note: "Tipe date di SQL Server mencakup 0001-01-01 sampai 9999-12-31, jadi 9999-12-31 aman dipakai sebagai valid_to. datetime2 punya rentang tanggal yang sama, dengan ketelitian pecahan detik bawaan 7 digit." },
    { pg: "extract(quarter from d), extract(month from d)", tsql: "datepart(quarter, d), datepart(month, d)", note: "DATEPART menghasilkan int. EXTRACT di PostgreSQL menghasilkan numeric; nilainya diubah otomatis saat dimasukkan ke kolom integer." },
    { pg: "extract(isodow from d)", tsql: "datepart(weekday, d)", note: "Hasilnya bergantung pada DATEFIRST, pengaturan hari mana yang menjadi awal minggu. Untuk bahasa U.S. English awal minggunya hari Minggu, jadi Minggu = 1 dan Sabtu = 7. Supaya Senin = 1 seperti isodow, jalankan SET DATEFIRST 1 lebih dulu. Pengaturan ini hanya berlaku untuk sambungan itu." },
    { pg: "to_char(d, 'FMMonth'), to_char(d, 'FMDay')", tsql: "datename(month, d), datename(weekday, d)", note: "DATENAME menghasilkan nvarchar. Perilakunya berbeda dari pola Month dan Day: nama bulan atau harinya mengikuti bahasa sesi (SET LANGUAGE) dan bahasa bawaan login, jadi hasilnya bukan bahasa Inggris kalau bahasa sesinya bukan bahasa Inggris." },
    { pg: "to_char(d, 'YYYYMMDD')::integer", tsql: "datepart(year, d) * 10000 + datepart(month, d) * 100 + datepart(day, d)", note: "Menghasilkan bilangan bulat YYYYMMDD langsung dari angka tahun, bulan, dan hari." },
    { pg: "generate_series(date '2024-01-01', date '2025-12-31', interval '1 day')", tsql: "select dateadd(day, value, cast('2024-01-01' as date)) from generate_series(0, 730)", note: "Seperti di bab CTE, GENERATE_SERIES di SQL Server (mulai 2022) hanya menerima angka. DATEADD dengan masukan date menghasilkan date." },
    { pg: "insert … on conflict (product_id) do update set …", tsql: "merge dw.dim_product as t using (…) as s on t.product_id = s.product_id when matched then update set … when not matched by target then insert (…) values (…);", note: "Dokumentasi sintaks INSERT di SQL Server tidak memuat ON CONFLICT; padanannya MERGE. MERGE wajib diakhiri titik koma. Kalau satu baris tujuan cocok dengan lebih dari satu baris sumber saat UPDATE, SQL Server menolak perintahnya. PostgreSQL juga punya MERGE dengan aturan serupa." },
    { pg: "awal_berikutnya - 1", tsql: "dateadd(day, -1, awal_berikutnya)", note: "Nilai date di SQL Server tidak bisa dikurangi angka dengan tanda minus; pakai DATEADD dengan angka negatif." },
    { pg: "is_current boolean", tsql: "is_current bit", note: "Daftar tipe data SQL Server tidak memuat boolean. Menurut dokumentasinya, bit (1, 0, atau NULL) dipakai untuk menyimpan nilai benar atau salah." },
    { pg: "SCD tipe 1 dan tipe 2 dengan SQL (INSERT … ON CONFLICT, LAG, LEAD)", tsql: "SQL biasa, atau Slowly Changing Dimension transformation di SSIS", note: "SSIS punya langkah siap pakai untuk dimensi yang berubah. Di sana kolom tipe 1 disebut changing attribute, tipe 2 historical attribute, dan kolom yang tidak boleh berubah (seperti tipe 0) fixed attribute. Menurut dokumentasinya, langkah itu tidak mendukung tipe 3." },
  ],
  summary: [
    "Natural key dan business key berasal dari luar gudang data. Surrogate key dibuat gudang data sendiri, karena sumber bisa banyak, nomor sumber bisa dipakai ulang, dan SCD tipe 2 butuh banyak baris per pelanggan.",
    "Kolom identity mengisi surrogate key otomatis. Celah nomor itu wajar; jangan memberi arti pada angkanya.",
    "Unknown member (kunci -1) menampung baris fakta yang dimensinya tidak ditemukan, supaya total tetap cocok dengan sumber.",
    "Dimensi tanggal dibuat dengan <code>generate_series</code> dari rentang yang dicek dengan query, dengan <code>date_key</code> berbentuk YYYYMMDD.",
    "Role-playing: satu dimensi tanggal di-JOIN beberapa kali dengan alias berbeda. Degenerate: nomor pesanan di tabel fakta tanpa tabel dimensi. Junk: gabungan penanda kecil dalam satu dimensi.",
    "SCD tipe 0 tidak berubah, tipe 1 menimpa, tipe 2 menambah baris dengan <code>valid_from</code>, <code>valid_to</code>, dan <code>is_current</code>, tipe 3 menyimpan nilai sebelumnya di kolom lain.",
    "SCD tipe 2 dibangun dengan LAG untuk mendeteksi perubahan dan LEAD untuk menutup rentang. Versi yang berlaku saat kejadian dicari dengan <code>between valid_from and valid_to</code>.",
    "Hash (md5 atas concat_ws) membandingkan banyak kolom sekaligus; NULL dan pemisah harus diurus.",
    "Tipe 4 memisahkan kolom yang sering berubah; tipe 6 menyimpan riwayat sekaligus nilai terbaru.",
    "Tahun fiskal, minggu ISO (dengan tahun ISO), dan hari libur disimpan di dimensi tanggal.",
  ],
  drills,
};
