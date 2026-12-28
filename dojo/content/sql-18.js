// Bab 18 bagian lanjutan: transaksi, lock, dan isolasi. Percobaan dua sesi ditampilkan sebagai peragaan.
import { drills } from "./soal/sql-18.js";

const STOK = `create schema latihan;
create table latihan.stok (
  sku    text primary key,
  produk text,
  jumlah integer,
  versi  integer not null default 1
);
insert into latihan.stok (sku, produk, jumlah) values
  ('A1', 'Earphone Bluetooth', 5),
  ('B2', 'Wajan Anti Lengket', 2),
  ('C3', 'Toples Kaca 1L', 10);`;

const ANTREAN = `create schema latihan;
create table latihan.antrean (
  id         integer primary key,
  tugas      text,
  status     text default 'menunggu',
  petugas    text
);
insert into latihan.antrean (id, tugas) values
  (1, 'kirim struk'), (2, 'kirim struk'), (3, 'buat label'), (4, 'buat label');`;

const SIAP_STOK = "tabel latihan karangan <code>latihan.stok</code> berisi tiga barang (A1 sisa 5, B2 sisa 2, C3 sisa 10)";
const SIAP_ANTREAN = "tabel latihan karangan <code>latihan.antrean</code> berisi empat tugas yang menunggu";

// Peragaan dua sesi: setiap langkah berisi apa yang dilakukan Sesi A, Sesi B, dan isi tabel sesudahnya.
const peragaan = (judul, langkah) => ({
  judul: `${judul} (peragaan, tidak dijalankan di halaman ini)`,
  langkah: langkah.map(([a, b, isi, ket]) => ({
    t: `<div class="tw"><table class="t"><tr><th>Sesi A</th><th>Sesi B</th></tr><tr><td>${a || "menunggu giliran"}</td><td>${b || "menunggu giliran"}</td></tr></table></div><p><b>Isi tabel sesudah langkah ini:</b> ${isi}.${ket ? " " + ket : ""}</p>`,
  })),
});

export default {
  id: "sql-18",
  part: "lanjut",
  title: "Dua orang menulis bersamaan: transaksi, lock, dan isolasi",
  topik: "ACID, lima gejala bentrokan, tingkat isolasi, MVCC, lock, antrean, deadlock, dan cara mencari siapa menahan siapa",
  lead: "Stok tinggal lima, dua kasir masing-masing menjual satu, dan sistem bilang sisa empat. Di bab ini kamu belajar kenapa angka bisa hilang saat dua orang menulis bersamaan, pengaman apa yang disediakan database, berapa harganya, dan bagaimana mencari sesi yang menahan sesi lain.",
  minutes: 180,
  goals: [
    "Menjelaskan empat janji ACID dengan contoh stok dan saldo.",
    "Mengenali dirty read, non-repeatable read, phantom, lost update, dan write skew, serta tingkat isolasi mana yang mencegahnya di PostgreSQL dan SQL Server.",
    "Menjelaskan MVCC dan bedanya dengan pembacaan yang memakai lock.",
    "Memakai FOR UPDATE, NOWAIT, dan SKIP LOCKED, serta memilih antara cara optimistic dan pessimistic.",
    "Membaca pesan deadlock, mencegahnya, dan mencari siapa yang menahan siapa.",
  ],
  terms: [
    { term: "ACID", def: "Empat janji transaksi: semua atau tidak sama sekali, aturan tetap terjaga, tidak saling mengganggu, dan tidak hilang sesudah disimpan." },
    { term: "sesi", def: "Satu sambungan ke database beserta semua yang dikerjakannya. Dua jendela query berarti dua sesi." },
    { term: "tingkat isolasi", def: "Pengaturan seberapa jauh sebuah transaksi dilindungi dari perubahan transaksi lain yang berjalan bersamaan." },
    { term: "snapshot", def: "Potret data pada satu saat. Query yang memakainya melihat keadaan itu walaupun data sesudahnya berubah." },
    { term: "MVCC", def: "Cara database menyimpan beberapa versi sebuah baris, supaya pembaca memakai versi lama sementara penulis membuat versi baru." },
    { term: "lock", def: "Tanda bahwa sebuah baris atau tabel sedang dipakai, sehingga permintaan lain yang bertabrakan harus menunggu." },
    { term: "blocking", def: "Keadaan sebuah sesi berhenti menunggu lock yang dipegang sesi lain." },
    { term: "deadlock", def: "Dua sesi saling menunggu lock milik yang lain, sehingga tidak ada yang bisa maju sampai database membatalkan salah satunya." },
  ],
  introduces: ["FOR UPDATE", "SKIP LOCKED"],
  sections: [
    {
      title: "Stok lima, terjual dua, tercatat empat",
      topik: "ACID",
      isi: [
        `<p>Sore tadi dua kasir menjual satu earphone yang sama jenisnya, hampir bersamaan. Stoknya 5, seharusnya menjadi 3, tetapi sistem menulis 4. Tidak ada error di mana pun.</p>
<p>Kamu sudah mengenal transaksi di <a href="#sql-20">bab 16</a>: <code>begin</code>, lalu <code>commit</code> atau <code>rollback</code>. Janji lengkapnya disingkat <b>ACID</b>:</p>
<div class="tw"><table class="t"><tr><th>Huruf</th><th>Janji</th><th>Contoh di toko</th></tr>
<tr><td>Atomicity</td><td>semua langkah jadi, atau tidak satu pun</td><td>saldo pembeli berkurang dan pesanan tercatat, atau dua-duanya batal</td></tr>
<tr><td>Consistency</td><td>aturan yang dipasang tidak dilanggar</td><td>primary key dan CHECK tetap berlaku sesudah transaksi</td></tr>
<tr><td>Isolation</td><td>transaksi bersamaan tidak saling melihat pekerjaan setengah jadi</td><td>laporan tidak melihat saldo yang sudah dipotong tetapi belum dipindah</td></tr>
<tr><td>Durability</td><td>yang sudah di-COMMIT tidak hilang walau server mati</td><td>struk yang sudah keluar tetap tercatat besok pagi</td></tr></table></div>
<p>Kejadian kasir tadi soal huruf I. Huruf I punya beberapa <b>tingkat isolasi</b>: makin ketat, makin sedikit kejutan, tetapi makin banyak yang harus menunggu atau diulang. Database tidak memilih tingkat paling ketat sebagai bawaan, jadi kamu harus tahu apa yang tidak dijaga.</p>`,
        { sql: "select sku, produk, jumlah from latihan.stok order by sku;", setup: STOK, siap: SIAP_STOK,
          note: "Semua contoh bab ini memakai tabel karangan seperti ini. Halaman ini hanya punya satu sambungan, jadi percobaan dengan dua sesi ditampilkan sebagai peragaan. Untuk mencobanya sendiri dengan dua jendela di laptop, ikuti <a href=\"#tools-04\">bab 40</a>." },
      ],
      cek: {
        q: "Listrik mati tepat sesudah database menjawab COMMIT berhasil untuk sebuah penjualan. Huruf ACID mana yang menjamin penjualan itu masih ada?",
        opsi: [
          { t: "Durability", benar: true, kenapa: "Perubahan sudah dicatat ke penyimpanan tetap sebelum database menjawab berhasil." },
          { t: "Atomicity", kenapa: "Atomicity soal semua atau tidak sama sekali, bukan soal bertahan sesudah mati." },
          { t: "Isolation", kenapa: "Isolation mengatur hubungan antar transaksi yang berjalan bersamaan." },
        ],
      },
      latihan: ["sql-18-01"],
    },
    {
      title: "Laporan melihat saldo yang tidak pernah ada",
      topik: "dirty read, READ UNCOMMITTED",
      isi: [
        `<p>Budi memindahkan saldo dari dompet ke cashback. Transaksinya gagal dan dibatalkan. Anehnya, laporan yang dibuat pada saat yang sama mencatat saldo dompet yang sudah terpotong.</p>
<p><b>Dirty read</b> adalah membaca perubahan milik transaksi lain yang belum di-COMMIT. Kalau transaksi itu batal, kamu sudah melaporkan angka yang tidak pernah berlaku.</p>`,
        peragaan("Dirty read di SQL Server pada tingkat READ UNCOMMITTED", [
          ["<code>begin tran</code><br><code>update saldo set saldo = 70000</code> (dompet Budi, tadinya 100000)", "", "dompet = 70000, belum di-COMMIT", ""],
          ["", "<code>select saldo</code> pada READ UNCOMMITTED<br>hasil: 70000", "dompet = 70000, belum di-COMMIT", "Sesi B membaca angka yang belum sah."],
          ["<code>rollback</code>", "", "dompet = 100000", "Angka 70000 di laporan Sesi B tidak pernah ada."],
        ]),
        `<p>Tingkat yang mengizinkan ini bernama <b>READ UNCOMMITTED</b>. Di SQL Server ia benar-benar membaca data kotor (data yang belum di-COMMIT). PostgreSQL menerima namanya, tetapi memperlakukannya sama dengan <b>READ COMMITTED</b>, tingkat bawaannya: hanya perubahan yang sudah di-COMMIT yang terlihat. Jadi di PostgreSQL dirty read tidak bisa terjadi.</p>
<pre>-- T-SQL
SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;</pre>
<p>Orang memasangnya supaya laporan tidak ikut menunggu. Harganya angka yang bisa salah. Cara lain yang lebih aman ada di halaman MVCC.</p>`,
      ],
      cek: {
        q: "Di PostgreSQL kamu memasang <code>READ UNCOMMITTED</code> lalu membaca saldo yang sedang diubah sesi lain dan belum di-COMMIT. Apa yang kamu lihat?",
        opsi: [
          { t: "Nilai lama yang sudah di-COMMIT", benar: true, kenapa: "PostgreSQL memperlakukan tingkat ini seperti READ COMMITTED, sehingga perubahan mentah tidak terlihat." },
          { t: "Nilai baru yang belum di-COMMIT", kenapa: "Itu perilaku SQL Server; PostgreSQL tidak menyediakan dirty read." },
          { t: "Error karena tingkatnya tidak dikenal", kenapa: "Namanya diterima, hanya perilakunya yang disamakan dengan READ COMMITTED." },
        ],
      },
      latihan: ["sql-18-02"],
    },
    {
      title: "Satu laporan, dua angka berbeda",
      topik: "non-repeatable read",
      isi: [
        `<p>Laporan penutupan menghitung stok B2 di halaman pertama, lalu menghitungnya lagi di lampiran. Angkanya 2 dan 1. Keduanya pernah benar, hanya tidak pada saat yang sama.</p>
<p><b>Non-repeatable read</b> adalah membaca baris yang sama dua kali dalam satu transaksi dan mendapat isi berbeda, karena transaksi lain mengubah lalu meng-COMMIT-nya di antara kedua pembacaan.</p>`,
        peragaan("Non-repeatable read pada READ COMMITTED", [
          ["<code>begin</code><br><code>select jumlah ... sku = 'B2'</code><br>hasil: 2", "", "B2 = 2", ""],
          ["", "<code>update stok set jumlah = 1 where sku = 'B2'</code><br>(langsung di-COMMIT)", "B2 = 1", ""],
          ["<code>select jumlah ... sku = 'B2'</code><br>hasil: 1", "", "B2 = 1", "Di dalam transaksi yang sama, angkanya berubah."],
        ]),
        `<p>Di READ COMMITTED, setiap <b>perintah</b> mengambil snapshot (potret data) baru. Itu cukup untuk kebanyakan pekerjaan satu perintah. Untuk laporan yang terdiri dari beberapa query yang harus saling cocok, pakai <b>REPEATABLE READ</b>: di PostgreSQL seluruh transaksi memakai satu snapshot yang diambil saat query pertamanya.</p>
<pre>begin isolation level repeatable read;
select ... ;   -- semua melihat keadaan yang sama
select ... ;
commit;</pre>
<p>Kesalahan umum: mengira transaksi saja sudah cukup. <code>begin</code> tanpa menyebut tingkat tetap READ COMMITTED.</p>`,
      ],
      cek: {
        q: "Lima query laporan harus melihat data dari saat yang sama di PostgreSQL. Apa yang paling tepat?",
        opsi: [
          { t: "Satu transaksi REPEATABLE READ", benar: true, kenapa: "Seluruh query di dalamnya memakai snapshot yang sama, tanpa menahan penulis." },
          { t: "Satu transaksi READ COMMITTED", kenapa: "Setiap query di dalamnya mengambil snapshot baru, sehingga angkanya bisa berbeda." },
          { t: "Lima transaksi terpisah yang cepat", kenapa: "Secepat apa pun, sesi lain tetap bisa meng-COMMIT di antara dua query." },
        ],
      },
      latihan: ["sql-18-03"],
    },
    {
      title: "Jumlah barisnya bertambah di tengah jalan",
      topik: "phantom",
      isi: [
        `<p>Program pengisian ulang menghitung barang yang stoknya di bawah 3: ada 1. Sesaat kemudian ia mengambil daftarnya, dan yang keluar 2. Tidak ada baris lama yang berubah; ada baris <b>baru</b> yang cocok dengan syaratnya.</p>
<p>Itu <b>phantom</b> (baris hantu): query yang sama, dijalankan lagi dalam satu transaksi, menghasilkan sekumpulan baris yang berbeda karena sesi lain menambah atau menghapus baris yang cocok.</p>`,
        peragaan("Phantom pada READ COMMITTED", [
          ["<code>begin</code><br><code>select count(*) ... where jumlah &lt; 3</code><br>hasil: 1 (hanya B2)", "", "A1=5, B2=2, C3=10", ""],
          ["", "<code>insert into stok ('D4', ..., 1)</code><br>(di-COMMIT)", "A1=5, B2=2, C3=10, D4=1", ""],
          ["<code>select sku ... where jumlah &lt; 3</code><br>hasil: B2, D4", "", "A1=5, B2=2, C3=10, D4=1", "D4 muncul tanpa ada yang mengubah baris lama."],
        ]),
        `<p>Bedanya dengan non-repeatable read: di sana <b>isi</b> baris berubah, di sini <b>daftar</b> barisnya berubah.</p>
<p>Standar SQL mengizinkan phantom di REPEATABLE READ. PostgreSQL lebih ketat: snapshot-nya membuat phantom tidak muncul di tingkat itu. SQL Server pada REPEATABLE READ hanya menahan baris yang <b>sudah</b> dibaca, sehingga baris baru masih bisa masuk. Untuk menutupnya dipakai <b>SERIALIZABLE</b>, yang di SQL Server juga mengunci rentang nilai yang dibaca.</p>`,
      ],
      cek: {
        q: "Di SQL Server pada REPEATABLE READ, sesi lain menambah baris yang cocok dengan syarat query-mu. Bisakah terlihat saat query diulang?",
        opsi: [
          { t: "Bisa, karena hanya baris lama yang ditahan", benar: true, kenapa: "Lock pada baris yang sudah dibaca tidak menghalangi baris baru masuk ke rentang itu." },
          { t: "Tidak, semua penambahan ke tabel ditahan", kenapa: "Itu bukan perilaku REPEATABLE READ; menahan rentang baru dilakukan SERIALIZABLE." },
          { t: "Tidak, karena ia memakai snapshot", kenapa: "REPEATABLE READ di SQL Server memakai lock, bukan snapshot; snapshot adalah tingkat SNAPSHOT." },
        ],
      },
      latihan: ["sql-18-04"],
    },
    {
      title: "Penjualan yang hilang",
      topik: "lost update",
      isi: [
        `<p>Sekarang kejadian kasir di halaman pertama. Aplikasinya membaca stok, menghitung di program, lalu menulis hasilnya.</p>`,
        peragaan("Lost update: baca, hitung di aplikasi, tulis", [
          ["<code>select jumlah ... 'A1'</code><br>hasil: 5", "", "A1 = 5", ""],
          ["", "<code>select jumlah ... 'A1'</code><br>hasil: 5", "A1 = 5", ""],
          ["<code>update ... set jumlah = 4</code><br><code>commit</code>", "", "A1 = 4", ""],
          ["", "<code>update ... set jumlah = 4</code><br><code>commit</code>", "A1 = 4", "Dua barang terjual, stok hanya turun satu."],
        ]),
        `<p>Itu <b>lost update</b>: perubahan satu transaksi tertimpa oleh yang lain. Obat paling murah adalah tidak memisahkan baca dan tulis. Biarkan database menghitung di dalam UPDATE:</p>`,
        { setup: STOK, siap: SIAP_STOK,
          sql: "update latihan.stok set jumlah = jumlah - 1 where sku = 'A1' and jumlah >= 1;\nupdate latihan.stok set jumlah = jumlah - 1 where sku = 'A1' and jumlah >= 1;\n\nselect sku, jumlah from latihan.stok where sku = 'A1';",
          note: "Hasilnya 3. Di READ COMMITTED, UPDATE kedua yang datang bersamaan menunggu yang pertama selesai, lalu menghitung dari nilai terbaru. Syarat <code>jumlah &gt;= 1</code> mencegah stok minus; aplikasi cukup memeriksa apakah ada baris yang berubah." },
        `<p>Kalau hitungannya terlalu rumit untuk satu UPDATE, ada tiga pilihan: kunci barisnya saat dibaca, simpan nomor versi, atau pakai tingkat yang lebih ketat. Ketiganya dibahas di halaman-halaman berikut.</p>
<p>Di PostgreSQL, REPEATABLE READ tidak membiarkan Sesi B menimpa: UPDATE-nya ditolak dengan <code>could not serialize access due to concurrent update</code>.</p>`,
      ],
      cek: {
        q: "Cara mana yang membuat dua penjualan bersamaan pasti sama-sama terhitung pada READ COMMITTED?",
        opsi: [
          { t: "Satu UPDATE berisi jumlah = jumlah - 1", benar: true, kenapa: "Database membaca dan menulis dalam satu langkah, dan yang kedua menunggu lalu memakai nilai terbaru." },
          { t: "SELECT dulu, lalu UPDATE dengan angka jadi", kenapa: "Kedua sesi bisa membaca angka lama yang sama sebelum menulis." },
          { t: "Membungkus SELECT dan UPDATE dengan begin", kenapa: "Transaksi biasa tidak menahan sesi lain yang hanya membaca, jadi keduanya tetap bisa membaca 5." },
        ],
      },
      latihan: ["sql-18-05"],
    },
    {
      title: "Dua-duanya sah, hasilnya melanggar aturan",
      topik: "write skew",
      isi: [
        `<p>Aturan toko: Budi boleh memakai dompet sampai minus, asalkan dompet ditambah cashback tidak di bawah nol. Dompetnya 100.000, cashback-nya 50.000. Dua pembayaran datang bersamaan.</p>`,
        peragaan("Write skew pada REPEATABLE READ PostgreSQL", [
          ["<code>begin isolation level repeatable read</code><br>jumlahkan kedua saldo: 150.000", "", "dompet = 100.000, cashback = 50.000", ""],
          ["", "<code>begin isolation level repeatable read</code><br>jumlahkan kedua saldo: 150.000", "dompet = 100.000, cashback = 50.000", ""],
          ["potong <b>dompet</b> 120.000<br>(masih sisa 30.000 menurut hitungannya)", "", "dompet = -20.000 (belum di-COMMIT)", ""],
          ["", "potong <b>cashback</b> 120.000<br>(masih sisa 30.000 menurut hitungannya)", "cashback = -70.000 (belum di-COMMIT)", "Barisnya berbeda, jadi tidak ada yang menunggu."],
          ["<code>commit</code>", "<code>commit</code>", "dompet = -20.000, cashback = -70.000, jumlah = -90.000", "Aturan dilanggar, dan tidak ada error."],
        ]),
        `<p><b>Write skew</b>: dua transaksi membaca data yang sama, memutuskan berdasarkan data itu, lalu mengubah baris yang <b>berbeda</b>. Masing-masing sah, gabungannya tidak. Database tidak melihat tabrakan karena tidak ada satu baris pun yang ditulis dua kali.</p>
<p>Pencegahnya di PostgreSQL adalah <b>SERIALIZABLE</b>: hasilnya dijamin sama seperti kalau transaksi dijalankan bergiliran, dan salah satu dari dua transaksi ini akan dibatalkan. Cara lain: kunci semua baris yang menjadi dasar keputusan dengan FOR UPDATE, atau jadikan aturannya satu baris yang harus diubah kedua transaksi.</p>`,
      ],
      cek: {
        q: "Kenapa snapshot di REPEATABLE READ tidak mencegah write skew?",
        opsi: [
          { t: "Kedua transaksi mengubah baris yang berbeda", benar: true, kenapa: "Pemeriksaan tabrakan hanya terjadi kalau dua transaksi menulis baris yang sama." },
          { t: "Snapshot diambil ulang setiap perintah", kenapa: "Itu READ COMMITTED; di REPEATABLE READ snapshot-nya satu untuk seluruh transaksi." },
          { t: "Kedua transaksi membaca data kotor", kenapa: "Keduanya membaca data yang sudah di-COMMIT, hanya sama-sama sudah basi saat menulis." },
        ],
      },
      latihan: ["sql-18-06"],
    },
    {
      title: "Empat tingkat, dan satu tambahan",
      topik: "tingkat isolasi, SERIALIZABLE, SNAPSHOT",
      isi: [
        `<p>Rekanmu bertanya: "Kenapa tidak semua dipasang SERIALIZABLE saja?" Karena tingkat yang ketat dibayar dengan menunggu atau mengulang. Ini peta apa yang <b>masih bisa</b> terjadi.</p>
<div class="tw"><table class="t"><tr><th>PostgreSQL</th><th>dirty</th><th>non-repeatable</th><th>phantom</th><th>lost update</th><th>write skew</th></tr>
<tr><td>READ UNCOMMITTED</td><td colspan="5">sama dengan READ COMMITTED</td></tr>
<tr><td>READ COMMITTED (bawaan)</td><td>tidak</td><td>bisa</td><td>bisa</td><td>bisa</td><td>bisa</td></tr>
<tr><td>REPEATABLE READ</td><td>tidak</td><td>tidak</td><td>tidak</td><td>ditolak</td><td>bisa</td></tr>
<tr><td>SERIALIZABLE</td><td>tidak</td><td>tidak</td><td>tidak</td><td>ditolak</td><td>ditolak</td></tr></table></div>
<div class="tw"><table class="t"><tr><th>SQL Server</th><th>dirty</th><th>non-repeatable</th><th>phantom</th><th>lost update</th><th>write skew</th></tr>
<tr><td>READ UNCOMMITTED</td><td>bisa</td><td>bisa</td><td>bisa</td><td>bisa</td><td>bisa</td></tr>
<tr><td>READ COMMITTED (bawaan)</td><td>tidak</td><td>bisa</td><td>bisa</td><td>bisa</td><td>bisa</td></tr>
<tr><td>REPEATABLE READ</td><td>tidak</td><td>tidak</td><td>bisa</td><td>dicegah lock</td><td>dicegah lock, kecuali lewat baris baru</td></tr>
<tr><td>SNAPSHOT</td><td>tidak</td><td>tidak</td><td>tidak</td><td>ditolak</td><td>bisa</td></tr>
<tr><td>SERIALIZABLE</td><td>tidak</td><td>tidak</td><td>tidak</td><td>dicegah lock</td><td>dicegah lock</td></tr></table></div>
<p>"Ditolak" berarti salah satu transaksi mendapat error dan harus diulang. "Dicegah lock" berarti yang satu menunggu, atau keduanya saling menunggu lalu satu dibatalkan.</p>`,
        { sql: "set transaction isolation level serializable;\nshow transaction_isolation;",
          note: "Cara memasang tingkat di PostgreSQL: perintah pertama sesudah <code>begin</code>, atau <code>begin isolation level serializable</code>. Halaman ini sudah membuka transaksi untukmu." },
        `<p>Di SQL Server pakai <code>SET TRANSACTION ISOLATION LEVEL</code> untuk sambungan itu. <b>SNAPSHOT</b> harus diizinkan dulu di database: <code>ALTER DATABASE nama SET ALLOW_SNAPSHOT_ISOLATION ON;</code></p>
<p>Produk lain yang berbahasa T-SQL bisa berbeda. <b>Fabric Data Warehouse</b> selalu memakai snapshot isolation; perintah mengganti tingkat tidak didukung di sana.</p>`,
      ],
      cek: {
        q: "Di PostgreSQL, tingkat paling rendah yang mencegah write skew?",
        opsi: [
          { t: "SERIALIZABLE", benar: true, kenapa: "Hanya tingkat ini yang memeriksa ketergantungan baca dan tulis antar transaksi." },
          { t: "REPEATABLE READ", kenapa: "Snapshot-nya tetap, tetapi dua transaksi masih bisa menulis baris yang berbeda." },
          { t: "READ COMMITTED", kenapa: "Ini tingkat bawaan yang membiarkan hampir semua gejala kecuali dirty read." },
        ],
      },
      latihan: ["sql-18-07"],
    },
    {
      title: "Pembaca tidak menunggu penulis: dari mana angka lamanya?",
      topik: "MVCC, READ_COMMITTED_SNAPSHOT",
      isi: [
        `<p>Di PostgreSQL, laporan tetap bisa membaca stok yang sedang diubah, dan yang terlihat nilai lamanya. Berarti nilai lama itu masih disimpan. Lihat alamat fisik baris (<code>ctid</code>) sebelum dan sesudah UPDATE:</p>`,
        { setup: `${STOK}
create temp table sebelum as
select ctid as alamat from latihan.stok where sku = 'A1';`, siap: "tabel stok yang sama, dan alamat lama baris A1 dicatat di <code>sebelum</code>",
          sql: "update latihan.stok set jumlah = 4 where sku = 'A1';\n\nselect s.alamat as versi_lama, t.ctid as versi_baru\nfrom sebelum s, latihan.stok t\nwhere t.sku = 'A1';",
          note: "Alamatnya pindah: UPDATE menulis versi baris yang baru, dan versi lama tidak ditimpa." },
        `<p>Itulah <b>MVCC</b> (multiversion concurrency control): satu baris bisa punya beberapa versi, dan setiap query memilih versi yang cocok dengan snapshot-nya. Akibatnya pembacaan biasa tidak menahan penulisan, dan penulisan tidak menahan pembacaan. Harganya: versi lama menumpuk sampai dibersihkan proses bernama vacuum. Selama satu transaksi dibiarkan terbuka, versi lama yang mungkin masih ia butuhkan tidak bisa dibersihkan.</p>
<h3>Di SQL Server</h3>
<p>SQL Server yang dipasang di server sendiri, dengan pengaturan bawaannya, memakai lock untuk membaca: SELECT menunggu penulis yang belum selesai. Pengaturan database <code>READ_COMMITTED_SNAPSHOT</code> mengubahnya, sehingga READ COMMITTED membaca versi terakhir yang sudah di-COMMIT.</p>
<pre>ALTER DATABASE toko SET READ_COMMITTED_SNAPSHOT ON;</pre>
<p>Di Azure SQL Database dan SQL database di Fabric, pengaturan itu sudah ON. Perbedaan dengan SNAPSHOT: yang ini memotret per perintah, SNAPSHOT memotret per transaksi.</p>
<aside class="kerja"><p>Sebelum menyebut "laporan diblokir", cek dulu pengaturan database: <code>SELECT is_read_committed_snapshot_on FROM sys.databases</code>.</p></aside>`,
      ],
      cek: {
        q: "Apa akibat transaksi PostgreSQL yang dibiarkan terbuka berjam-jam terhadap versi baris lama?",
        opsi: [
          { t: "Versi lama tidak bisa dibersihkan", benar: true, kenapa: "Transaksi itu mungkin masih perlu melihatnya, sehingga vacuum menahannya dan tabel membengkak." },
          { t: "Semua pembacaan sesi lain berhenti", kenapa: "Pembacaan biasa tidak menunggu transaksi lain pada MVCC." },
          { t: "Versi lama otomatis menimpa yang baru", kenapa: "Versi baru tetap berlaku bagi transaksi yang mulai sesudah COMMIT." },
        ],
      },
      latihan: ["sql-18-08"],
    },
    {
      title: "Ditolak database, lalu diulang",
      topik: "SERIALIZABLE, SQLSTATE 40001, coba ulang",
      isi: [
        `<p>Kamu memasang SERIALIZABLE untuk pembayaran. Minggu depannya log berisi error <code>could not serialize access due to read/write dependencies among transactions</code>. Itu bukan kerusakan. Itu pengamannya bekerja.</p>`,
        peragaan("Pembayaran yang sama pada SERIALIZABLE", [
          ["<code>begin isolation level serializable</code><br>jumlah saldo: 150.000", "<code>begin isolation level serializable</code><br>jumlah saldo: 150.000", "dompet = 100.000, cashback = 50.000", ""],
          ["potong dompet 120.000<br><code>commit</code> berhasil", "", "dompet = -20.000, cashback = 50.000", ""],
          ["", "potong cashback 120.000<br><code>commit</code>: ERROR 40001", "dompet = -20.000, cashback = 50.000", "Transaksi B dibatalkan seluruhnya."],
          ["", "ulangi dari awal: jumlah saldo 30.000, pembayaran ditolak aplikasi", "dompet = -20.000, cashback = 50.000", "Aturan tetap terjaga."],
        ]),
        `<p>Kode errornya <code>40001</code>. Setiap error PostgreSQL punya kode lima karakter seperti ini, namanya <b>SQLSTATE</b>, supaya program mengenali jenis errornya tanpa membaca pesannya. Error ini bisa muncul di perintah mana pun atau saat COMMIT. Aplikasi wajib menangkapnya dan <b>mengulang seluruh transaksi</b>, termasuk pembacaan dan keputusannya, bukan hanya perintah yang gagal.</p>
<pre>ulangi paling banyak 3 kali:
    jalankan seluruh transaksi (baca, putuskan, tulis, COMMIT)
    berhasil                -> selesai
    error 40001 atau 40P01  -> ROLLBACK, lalu ulangi dari awal
    error lain              -> laporkan, jangan diulang</pre>
<p><code>40P01</code> adalah kode deadlock, yaitu dua transaksi yang saling menunggu. Kejadiannya kamu lihat di bagian "Saling menunggu" di bab ini.</p>
<p>Di SQL Server, padanannya error 3960 pada tingkat SNAPSHOT (baris yang mau kamu ubah sudah diubah orang lain sesudah snapshot-mu), dan error 1205 pada deadlock. Keduanya juga diselesaikan dengan mengulang transaksi.</p>
<p>Supaya jarang diulang: buat transaksinya pendek, dan jangan menunggu jawaban pengguna di tengah transaksi.</p>`,
      ],
      cek: {
        q: "Transaksi gagal dengan 40001 di perintah ketiga. Apa yang diulang?",
        opsi: [
          { t: "Seluruh transaksi dari pembacaan pertama", benar: true, kenapa: "Keputusan sebelumnya diambil dari data yang sudah usang, jadi harus dibaca ulang." },
          { t: "Hanya perintah ketiga", kenapa: "Transaksinya sudah dibatalkan, sehingga dua perintah sebelumnya pun tidak tersimpan." },
          { t: "Tidak perlu, cukup panggil COMMIT lagi", kenapa: "COMMIT pada transaksi yang gagal tidak menyimpan apa pun." },
        ],
      },
      latihan: ["sql-18-09"],
    },
    {
      title: "Siapa menunggu, dan apa yang ia tunggu",
      topik: "lock, blocking, row lock, table lock",
      isi: [
        `<p>UPDATE-mu diam dua menit. Tidak gagal, tidak selesai. Ia sedang <b>blocking</b>: menunggu <b>lock</b> milik sesi lain. Lock adalah tanda "sedang dipakai" yang otomatis dipasang database dan bertahan sampai transaksinya selesai.</p>
<p>Ada lock pada <b>baris</b> dan pada <b>tabel</b>. UPDATE mengunci baris yang diubahnya, ditambah lock ringan pada tabelnya supaya strukturnya tidak dibongkar.</p>`,
        { sql: "select * from app.products where product_id = 1 for update;\nupdate app.products set list_price = list_price where product_id = 1;\n\nselect mode, granted\nfrom pg_locks\nwhere relation = 'app.products'::regclass\norder by mode;",
          note: "<code>pg_locks</code> adalah daftar lock yang sedang dipegang atau ditunggu. Dua lock tabel ini ringan dan tidak bertabrakan dengan pembacaan. <code>granted</code> bernilai false berarti masih menunggu. Lock baris sendiri disimpan di dalam barisnya, jadi umumnya tidak tampil di sini." },
        `<div class="tw"><table class="t"><tr><th>Lock tabel</th><th>Diambil oleh</th><th>Menahan SELECT biasa?</th></tr>
<tr><td>ACCESS SHARE</td><td>SELECT</td><td>tidak</td></tr>
<tr><td>ROW SHARE</td><td>SELECT ... FOR UPDATE</td><td>tidak</td></tr>
<tr><td>ROW EXCLUSIVE</td><td>INSERT, UPDATE, DELETE</td><td>tidak</td></tr>
<tr><td>ACCESS EXCLUSIVE</td><td>DROP TABLE, TRUNCATE, VACUUM FULL, kebanyakan ALTER TABLE</td><td>ya</td></tr></table></div>
<p>Di PostgreSQL lock baris tidak menahan pembacaan biasa; ia menahan penulis lain atas baris yang sama. Satu ALTER TABLE yang singkat pun bisa membuat semua orang berhenti: ia antre di belakang transaksi panjang, lalu SELECT yang datang sesudahnya antre di belakang ALTER TABLE itu.</p>
<h3>Di SQL Server</h3>
<p>Namanya shared (S, untuk membaca), update (U), dan exclusive (X, untuk menulis). Kalau satu perintah mengambil banyak lock baris (sekitar 5.000), SQL Server bisa menggantinya dengan satu lock tabel; ini disebut lock escalation. <b>Fabric Data Warehouse</b> mengunci di tingkat tabel, sehingga dua sesi yang mengubah baris berbeda di tabel yang sama pun bisa bentrok.</p>`,
      ],
      cek: {
        q: "Sesi A sedang UPDATE satu baris di PostgreSQL dan belum COMMIT. Sesi B menjalankan SELECT atas baris itu. Apa yang terjadi?",
        opsi: [
          { t: "B membaca versi lama tanpa menunggu", benar: true, kenapa: "Lock baris tidak menahan pembacaan biasa, dan MVCC menyediakan versi yang sudah di-COMMIT." },
          { t: "B menunggu sampai A selesai", kenapa: "Itu terjadi kalau B ingin mengubah atau mengunci baris yang sama, bukan sekadar membaca." },
          { t: "B membaca nilai baru milik A", kenapa: "Itu dirty read, yang tidak ada di PostgreSQL." },
        ],
      },
      latihan: ["sql-18-10"],
    },
    {
      title: "Kunci dulu, baru hitung",
      topik: "FOR UPDATE, NOWAIT, lock_timeout, pessimistic",
      isi: [
        `<p>Penjualan yang butuh banyak pemeriksaan (stok, batas pembelian, voucher) tidak muat dalam satu UPDATE. Caranya: kunci barisnya sejak dibaca.</p>`,
        { setup: STOK, siap: SIAP_STOK,
          sql: "select sku, jumlah from latihan.stok\nwhere sku = 'B2'\nfor update;" },
        `<p><code>FOR UPDATE</code> membaca baris sekaligus menguncinya sampai transaksi selesai. Sesi lain yang meminta <code>FOR UPDATE</code>, UPDATE, atau DELETE atas baris itu menunggu. SELECT biasa tetap jalan. Cara "kunci dulu karena mengira akan bentrok" ini disebut <b>pessimistic</b> locking.</p>
<p>Bawaannya menunggu tanpa batas. Dua cara membatasinya:</p>
<pre>select ... for update nowait;   -- langsung error kalau sedang dikunci
set lock_timeout = '3s';        -- menyerah sesudah menunggu 3 detik</pre>
<p><code>NOWAIT</code> cocok kalau pengguna lebih baik diberi tahu "sedang diproses, coba lagi". <code>lock_timeout</code> cocok untuk skrip terjadwal; bawaannya 0, artinya tidak ada batas. Keduanya menghasilkan error yang membatalkan transaksi.</p>
<p>Kesalahan umum: menjalankan FOR UPDATE di luar <code>begin</code>. Lock langsung dilepas begitu perintah selesai, sehingga tidak melindungi apa pun. Untuk aturan yang bergantung pada beberapa baris, kunci <b>semua</b> baris yang dibaca, bukan hanya yang akan diubah.</p>
<h3>Di SQL Server</h3>
<p>Tidak ada FOR UPDATE di akhir query biasa. Dipakai petunjuk tabel:</p>
<pre>BEGIN TRAN;
SELECT jumlah FROM latihan.stok WITH (UPDLOCK, ROWLOCK) WHERE sku = 'B2';
UPDATE latihan.stok SET jumlah = jumlah - 1 WHERE sku = 'B2';
COMMIT;

SET LOCK_TIMEOUT 3000;                      -- milidetik; bawaan -1 = tanpa batas
SELECT ... FROM latihan.stok WITH (NOWAIT); -- tidak mau menunggu</pre>`,
      ],
      cek: {
        q: "Kapan lock dari <code>select ... for update</code> dilepas?",
        opsi: [
          { t: "Saat transaksinya di-COMMIT atau ROLLBACK", benar: true, kenapa: "Lock baris bertahan selama transaksi, bukan hanya selama perintah yang memasangnya." },
          { t: "Begitu baris selesai dibaca", kenapa: "Kalau begitu, ia tidak melindungi hitungan yang dilakukan sesudahnya." },
          { t: "Saat UPDATE atas baris itu selesai", kenapa: "UPDATE memperkuat penguncian; semuanya tetap dipegang sampai transaksi berakhir." },
        ],
      },
      latihan: ["sql-18-11"],
    },
    {
      title: "Empat pekerja, satu antrean, tanpa tugas ganda",
      topik: "SKIP LOCKED, READPAST",
      isi: [
        `<p>Tugas "kirim struk" menumpuk di satu tabel, dan empat program pekerja mengambilnya bersamaan. Kalau mereka hanya SELECT, satu struk terkirim empat kali. Kalau memakai FOR UPDATE biasa, tiga pekerja antre di baris yang sama.</p>
<p><code>FOR UPDATE SKIP LOCKED</code> melewati baris yang sedang dikunci dan mengambil yang berikutnya.</p>`,
        { setup: ANTREAN, siap: SIAP_ANTREAN,
          sql: "update latihan.antrean\nset status = 'dikerjakan', petugas = 'pekerja-1'\nwhere id = (\n  select id from latihan.antrean\n  where status = 'menunggu'\n  order by id\n  for update skip locked\n  limit 1\n)\nreturning id, tugas, petugas;",
          note: "Satu perintah: pilih tugas tertua yang belum dipegang siapa pun, tandai, dan kembalikan isinya." },
        peragaan("Dua pekerja mengambil bersamaan", [
          ["<code>begin</code>, ambil satu tugas<br>mendapat id 1", "", "1 dikunci A; 2, 3, 4 menunggu", ""],
          ["", "<code>begin</code>, ambil satu tugas<br>id 1 dilewati, mendapat id 2", "1 dikunci A; 2 dikunci B; 3, 4 menunggu", "Tidak ada yang menunggu."],
          ["<code>commit</code>", "<code>rollback</code> (pekerja B gagal)", "1 = dikerjakan; 2 kembali menunggu", "Tugas yang gagal otomatis kembali ke antrean."],
        ]),
        `<p>SKIP LOCKED sengaja memberi pandangan yang tidak utuh, jadi hanya untuk antrean, bukan untuk laporan. Ia tidak bisa dipakai bersama GROUP BY, DISTINCT, atau fungsi agregasi. Transaksi pekerja sebaiknya pendek; kalau tugasnya lama, COMMIT sesudah menandai, lalu catat batas waktu supaya tugas yang macet bisa diambil ulang.</p>
<h3>Di SQL Server</h3>
<p>Petunjuk <code>READPAST</code> melewati baris terkunci, biasanya digabung dengan <code>UPDLOCK</code>. Hanya berlaku pada tingkat READ COMMITTED atau REPEATABLE READ, dan melewati lock baris, bukan lock halaman.</p>
<pre>UPDATE TOP (1) a SET status = 'dikerjakan'
OUTPUT inserted.id
FROM latihan.antrean a WITH (UPDLOCK, READPAST, ROWLOCK)
WHERE status = 'menunggu';</pre>
<p><code>TOP (1)</code> di sini mengambil satu tugas mana saja, belum tentu yang tertua, karena <code>UPDATE</code> tidak menerima <code>ORDER BY</code>. Kalau urutannya penting, pilih dulu di dalam <code>WITH</code> (CTE) memakai <code>SELECT TOP (1) ... ORDER BY id</code> dengan petunjuk yang sama, lalu <code>UPDATE</code> CTE itu.</p>`,
      ],
      cek: {
        q: "Kenapa SKIP LOCKED tidak cocok untuk menghitung total saldo?",
        opsi: [
          { t: "Baris yang sedang dikunci tidak ikut terhitung", benar: true, kenapa: "Totalnya menjadi kurang secara diam-diam, tanpa tanda bahwa ada baris terlewat." },
          { t: "Ia membaca perubahan yang belum di-COMMIT", kenapa: "Baris terkunci justru dilewati, bukan dibaca mentah." },
          { t: "Ia menahan semua penulis sampai selesai", kenapa: "Ia hanya mengunci baris yang diambilnya sendiri." },
        ],
      },
      latihan: ["sql-18-12"],
    },
    {
      title: "Jangan kunci, periksa saja saat menyimpan",
      topik: "optimistic, nomor versi, rowversion",
      isi: [
        `<p>Staf gudang membuka layar koreksi stok, pergi makan siang, lalu menekan Simpan. Menahan lock selama itu akan menghentikan semua penjualan barang tersebut.</p>
<p><b>Optimistic</b> locking tidak mengunci apa pun saat membaca. Setiap baris punya <b>nomor versi</b>; saat menyimpan, syaratkan versinya masih sama seperti waktu dibaca, lalu naikkan.</p>`,
        { setup: STOK, siap: SIAP_STOK,
          sql: "-- layar dibuka: C3 berisi 10, versi 1\nupdate latihan.stok\nset jumlah = 9, versi = versi + 1\nwhere sku = 'C3' and versi = 1;   -- penjualan lain lebih dulu\n\nupdate latihan.stok\nset jumlah = 12, versi = versi + 1\nwhere sku = 'C3' and versi = 1;   -- Simpan dari layar lama\n\nselect sku, jumlah, versi from latihan.stok where sku = 'C3';",
          note: "Hasilnya 9, versi 2. UPDATE kedua tidak mengubah baris apa pun karena versinya sudah 2." },
        `<p>Kuncinya ada di aplikasi: kalau jumlah baris yang berubah <b>0</b>, itu bentrokan. Muat ulang datanya, tunjukkan ke pengguna, jangan dianggap berhasil. Kesalahan umum lain: ada satu jalur kode yang mengubah baris tanpa menaikkan versi.</p>
<div class="tw"><table class="t"><tr><th></th><th>Pessimistic</th><th>Optimistic</th></tr>
<tr><td>Cara</td><td>kunci saat membaca</td><td>periksa versi saat menulis</td></tr>
<tr><td>Cocok kalau</td><td>bentrokan sering, transaksi singkat</td><td>bentrokan jarang, ada jeda panjang (layar pengguna)</td></tr>
<tr><td>Ongkos bentrok</td><td>menunggu</td><td>mengulang pekerjaan</td></tr></table></div>
<h3>Di SQL Server</h3>
<p>Kolom bertipe <code>rowversion</code> diisi angka baru oleh database setiap kali baris ditambah atau diubah, jadi tidak bisa lupa dinaikkan.</p>
<pre>UPDATE latihan.stok SET jumlah = 12
WHERE sku = 'C3' AND rv = @rv_waktu_dibaca;
IF @@ROWCOUNT = 0 THROW 50002, 'data sudah diubah orang lain', 1;</pre>`,
      ],
      cek: {
        q: "UPDATE dengan syarat versi mengubah 0 baris. Apa artinya bagi aplikasi?",
        opsi: [
          { t: "Data sudah diubah pihak lain sejak dibaca", benar: true, kenapa: "Versinya tidak lagi cocok, atau barisnya sudah hilang, sehingga simpanan harus ditolak." },
          { t: "Simpan berhasil, nilainya kebetulan sama", kenapa: "Baris yang cocok tetap dihitung berubah walaupun nilainya sama." },
          { t: "Database sedang mengunci baris itu", kenapa: "Kalau dikunci, UPDATE akan menunggu, bukan langsung melaporkan 0 baris." },
        ],
      },
      latihan: ["sql-18-13"],
    },
    {
      title: "Saling menunggu: deadlock",
      topik: "deadlock, urutan yang sama, SQL Server 1205",
      isi: [
        `<p>Dua pemindahan stok berjalan: satu memindahkan dari A1 ke C3, satu dari C3 ke A1. Keduanya berhenti, lalu salah satunya gagal.</p>`,
        peragaan("Deadlock", [
          ["<code>update ... where sku = 'A1'</code>", "", "A1 dikunci A", ""],
          ["", "<code>update ... where sku = 'C3'</code>", "A1 dikunci A; C3 dikunci B", ""],
          ["<code>update ... where sku = 'C3'</code><br>menunggu B", "", "A menunggu C3", ""],
          ["", "<code>update ... where sku = 'A1'</code><br>menunggu A", "B menunggu A1: lingkaran tertutup", ""],
          ["lanjut, bisa <code>commit</code>", "<code>ERROR: deadlock detected</code>", "hanya perubahan A yang tersimpan", "Database memilih korban sendiri; kamu tidak bisa mengandalkan siapa."],
        ]),
        `<p>Itu <b>deadlock</b>. Database mendeteksinya sendiri dan membatalkan salah satu. Di PostgreSQL kodenya <code>40P01</code> dan pesannya berbentuk seperti ini (nomor prosesnya contoh):</p>
<pre>ERROR:  deadlock detected
DETAIL: Process 812 waits for ShareLock on transaction 5531; blocked by process 815.
        Process 815 waits for ShareLock on transaction 5530; blocked by process 812.
HINT:   See server log for query details.</pre>
<p>Bacanya per baris. <code>waits for ShareLock on transaction 5531</code> berarti menunggu transaksi nomor 5531 selesai. Jadi proses 812 menunggu transaksi milik 815, dan 815 menunggu milik 812. Query masing-masing ada di log server.</p>
<p>Pencegahnya: setiap program mengunci baris dengan <b>urutan yang sama</b>, misalnya selalu menurut <code>sku</code>.</p>
<pre>select * from latihan.stok where sku in ('C3', 'A1') order by sku for update;</pre>
<p>Urutan yang sama berarti: Sesi B pun mengambil A1 lebih dulu, sehingga ia hanya antre di A1 tanpa memegang C3, dan lingkaran tidak terbentuk. Ditambah: transaksi pendek, dan ulangi transaksi yang jadi korban.</p>
<h3>Di SQL Server</h3>
<p>Korbannya mendapat error 1205, "was deadlocked ... chosen as the deadlock victim. Rerun the transaction." Yang dipilih biasanya yang paling murah dibatalkan, kecuali diatur dengan <code>SET DEADLOCK_PRIORITY</code>. Gambar kejadiannya tercatat di sesi pemantau bawaan bernama <code>system_health</code>.</p>`,
      ],
      cek: {
        q: "Mana yang paling langsung mencegah dua pemindahan stok saling deadlock?",
        opsi: [
          { t: "Selalu kunci barang menurut urutan sku", benar: true, kenapa: "Kalau semua mengambil kunci dalam urutan sama, lingkaran saling tunggu tidak bisa terbentuk." },
          { t: "Memperpanjang lock_timeout", kenapa: "Menunggu lebih lama tidak melepaskan lingkaran yang sudah terbentuk." },
          { t: "Memakai READ UNCOMMITTED", kenapa: "Penulisan tetap mengambil lock, jadi deadlock antar penulis masih terjadi." },
        ],
      },
      latihan: ["sql-18-14"],
    },
    {
      title: "NOLOCK: cepat, tetapi angkanya boleh salah",
      topik: "NOLOCK",
      isi: [
        `<p>Di skrip laporan lama kamu menemukan <code>WITH (NOLOCK)</code> di setiap tabel. Kata pembuatnya: "supaya tidak diblokir". Sebulan sekali totalnya tidak cocok dengan keuangan, dan hilang saat dijalankan ulang.</p>
<p><code>NOLOCK</code> adalah petunjuk tabel SQL Server yang sama dengan READ UNCOMMITTED untuk tabel itu. Akibat yang disebut dokumentasinya:</p>
<div class="tw"><table class="t"><tr><th>Akibat</th><th>Contoh di laporan</th></tr>
<tr><td>membaca data yang kemudian dibatalkan</td><td>penjualan yang tidak pernah ada ikut dijumlah</td></tr>
<tr><td>baris terbaca dua kali</td><td>total lebih besar</td></tr>
<tr><td>baris terlewat</td><td>total lebih kecil</td></tr>
<tr><td>query gagal dengan error 601</td><td>laporan pagi tidak jadi</td></tr></table></div>
<pre>SELECT SUM(total) FROM penjualan WITH (NOLOCK);   -- hindari untuk angka resmi</pre>
<p>Ia juga tidak membebaskanmu dari semua penantian: perubahan struktur tabel tetap menahannya. Pada perintah UPDATE atau DELETE, petunjuk ini tidak berlaku untuk tabel yang diubah.</p>
<p>Gantinya kalau laporan sering menunggu penulis: nyalakan READ_COMMITTED_SNAPSHOT, atau jalankan laporan pada SNAPSHOT, atau laporkan dari salinan data. Kalau yang kamu butuhkan hanya perkiraan kasar saat memeriksa sesuatu, NOLOCK boleh, asal angkanya tidak dikirim ke siapa pun. PostgreSQL tidak menyediakan petunjuk seperti ini.</p>
<blockquote class="tiket" lang="en"><b>Finance analyst, chat</b><p>The daily total changes every time I refresh. Can the report stop using NOLOCK?</p></blockquote>
<p>Isinya: total harian berubah setiap kali laporannya dimuat ulang, dan analis itu minta laporannya berhenti memakai NOLOCK. Jawaban yang berguna menyebut penggantinya, bukan hanya menghapus kata NOLOCK, karena tanpa pengganti laporannya akan kembali menunggu.</p>`,
      ],
      cek: {
        q: "Laporan resmi di SQL Server sering diblokir penulis. Pilihan yang menjaga kebenaran angka?",
        opsi: [
          { t: "Menyalakan READ_COMMITTED_SNAPSHOT", benar: true, kenapa: "Pembaca memakai versi terakhir yang sudah di-COMMIT, tanpa menunggu penulis." },
          { t: "Menambah NOLOCK di semua tabel", kenapa: "Tidak menunggu, tetapi bisa membaca baris ganda, terlewat, atau batal." },
          { t: "Memasang SERIALIZABLE di laporan", kenapa: "Itu menambah lock dan membuat penulis ikut menunggu laporan." },
        ],
      },
      latihan: ["sql-18-15"],
    },
    {
      title: "Siapa yang menahan?",
      topik: "pg_stat_activity, pg_blocking_pids, pg_locks, sys.dm_tran_locks",
      isi: [
        `<p>Tim gudang melapor: "Semua simpan menggantung." Jangan menebak; tanyakan ke database. <code>pg_stat_activity</code> berisi satu baris per sesi, dan <code>pg_blocking_pids()</code> menyebut siapa yang menahan sesi itu. PID adalah nomor proses sesi.</p>`,
        { sql: "select state,\n       cardinality(pg_blocking_pids(pid)) as jumlah_penahan\nfrom pg_stat_activity\nwhere pid = pg_backend_pid();",
          note: "Di sini hanya ada satu sesi, yaitu kamu, sedang <code>active</code> dan tidak ditahan siapa pun." },
        `<p>Di server sungguhan, mulai dari query ini:</p>
<pre>select pid, pg_blocking_pids(pid) as ditahan_oleh,
       state, wait_event_type, now() - xact_start as lama_transaksi, query
from pg_stat_activity
where cardinality(pg_blocking_pids(pid)) > 0;</pre>
<p>Lalu lihat baris milik PID penahannya. Yang sering ditemukan: <code>state = 'idle in transaction'</code>, artinya seseorang membuka transaksi, mengubah sesuatu, lalu lupa. Kolom <code>query</code>-nya berisi perintah <b>terakhir</b>, belum tentu yang memasang lock. Untuk rincian lock-nya pakai <code>pg_locks</code> (cari <code>granted = false</code> untuk yang menunggu).</p>
<p>Membatalkan query, memutus sesi, dan batas waktu otomatisnya dipraktikkan di <a href="#tools-04">bab 40</a>. Memutus sesi orang lain membatalkan pekerjaannya, jadi hubungi pemiliknya dulu.</p>
<h3>Di SQL Server</h3>
<pre>SELECT session_id, blocking_session_id, wait_type, wait_time
FROM sys.dm_exec_requests
WHERE blocking_session_id &lt;&gt; 0;

SELECT request_session_id, resource_type, request_mode, request_status
FROM sys.dm_tran_locks
WHERE request_status = 'WAIT';</pre>
<p><code>sys.dm_tran_locks</code> memuat lock yang dipegang (GRANT) dan ditunggu (WAIT). Penahan yang sedang diam tidak muncul di <code>dm_exec_requests</code>, karena ia tidak menjalankan apa-apa; cari ia lewat nomor <code>blocking_session_id</code>. Melihat sesi orang lain butuh izin khusus, VIEW SERVER STATE (mulai SQL Server 2022: VIEW SERVER PERFORMANCE STATE).</p>`,
      ],
      cek: {
        q: "Sesi penahan berstatus <code>idle in transaction</code>. Apa artinya?",
        opsi: [
          { t: "Transaksinya terbuka tetapi tidak menjalankan apa pun", benar: true, kenapa: "Lock-nya tetap dipegang sampai ada COMMIT, ROLLBACK, atau sambungannya diputus." },
          { t: "Sesinya sudah selesai dan lock-nya bebas", kenapa: "Selama transaksi belum ditutup, semua lock-nya masih dipegang." },
          { t: "Query-nya sedang berjalan sangat lambat", kenapa: "Query yang berjalan berstatus active, bukan idle." },
        ],
      },
      latihan: ["sql-18-16"],
    },
    {
      title: "Menambah index tanpa menghentikan toko",
      topik: "CREATE INDEX CONCURRENTLY",
      isi: [
        `<p>Kamu ingin menambah index di tabel pesanan pada jam kerja. Perintah <code>create index</code> biasa mengizinkan pembacaan, tetapi <b>menahan semua INSERT, UPDATE, dan DELETE</b> sampai index selesai. Di tabel besar itu berarti kasir berhenti beberapa menit.</p>
<pre>create index concurrently idx_pesanan_waktu on app.orders (order_ts);</pre>
<p><code>CONCURRENTLY</code> membangun index sambil penulisan tetap jalan. Harganya:</p>
<div class="tw"><table class="t"><tr><th>Sifat</th><th>Akibat</th></tr>
<tr><td>tabel dipindai dua kali</td><td>lebih lama daripada cara biasa</td></tr>
<tr><td>menunggu transaksi yang sedang terbuka</td><td>satu transaksi lupa ditutup membuatnya menggantung</td></tr>
<tr><td>tidak boleh di dalam transaksi</td><td>jalankan sendirian, tidak bisa di halaman ini</td></tr>
<tr><td>kalau gagal, tertinggal index berstatus INVALID</td><td>tidak dipakai query tetapi tetap membebani penulisan</td></tr></table></div>
<p>Sesudahnya selalu periksa hasilnya:</p>
<pre>select indexrelid::regclass from pg_index where not indisvalid;</pre>
<p>Index yang INVALID dibuang dengan <code>drop index concurrently</code> lalu dibuat ulang, atau dibangun ulang dengan <code>reindex index concurrently</code>.</p>
<h3>Di SQL Server</h3>
<p>Padanannya pilihan <code>ONLINE = ON</code>. Tidak semua edisi SQL Server menyediakannya; di Azure SQL Database tersedia.</p>
<pre>CREATE INDEX idx_pesanan_waktu ON app.orders (order_ts) WITH (ONLINE = ON);</pre>`,
      ],
      cek: {
        q: "CREATE INDEX CONCURRENTLY gagal di tengah jalan. Apa yang perlu kamu lakukan?",
        opsi: [
          { t: "Membuang index INVALID yang tertinggal", benar: true, kenapa: "Index itu tetap diperbarui setiap penulisan padahal tidak dipakai query." },
          { t: "Tidak perlu apa-apa, otomatis terhapus", kenapa: "Cara ini tidak berjalan dalam satu transaksi, jadi sisanya tidak dibatalkan otomatis." },
          { t: "Menyalakan ulang server database", kenapa: "Menyalakan ulang tidak membuat index menjadi sah." },
        ],
      },
      latihan: ["sql-18-17"],
    },
  ],
  perintah: [
    { kelompok: "Tingkat isolasi", bentuk: "BEGIN ISOLATION LEVEL REPEATABLE READ", arti: "Memulai transaksi PostgreSQL pada tingkat tertentu.", lain: true },
    { bentuk: "SET TRANSACTION ISOLATION LEVEL SERIALIZABLE", arti: "Mengganti tingkat. Di PostgreSQL harus perintah pertama di transaksi.", lain: true },
    { bentuk: "ALTER DATABASE nama SET READ_COMMITTED_SNAPSHOT ON", arti: "T-SQL: READ COMMITTED membaca versi, tidak menunggu penulis.", lain: true },
    { kelompok: "Mengunci", bentuk: "SELECT kolom FROM tabel WHERE syarat FOR UPDATE", arti: "Membaca dan mengunci baris sampai transaksi selesai. Tambahkan NOWAIT supaya tidak menunggu." },
    { bentuk: "SELECT kolom FROM tabel WHERE syarat ORDER BY kolom FOR UPDATE SKIP LOCKED LIMIT 1", arti: "Mengambil satu tugas antrean yang belum dipegang sesi lain." },
    { bentuk: "SET lock_timeout = '3s'", arti: "Menyerah sesudah menunggu lock selama itu. Bawaannya 0 (tanpa batas).", lain: true },
    { bentuk: "SELECT kolom FROM tabel WITH (UPDLOCK, READPAST, NOLOCK, NOWAIT)", arti: "T-SQL: petunjuk tabel. Pakai satu atau beberapa yang cocok, jangan semuanya sekaligus; NOLOCK bertentangan dengan UPDLOCK.", lain: true },
    { bentuk: "UPDATE tabel SET kolom = x, versi = versi + 1 WHERE id = y AND versi = z", arti: "Optimistic locking: 0 baris berubah berarti bentrok." },
    { kelompok: "Memeriksa", bentuk: "SELECT pid, pg_blocking_pids(pid) FROM pg_stat_activity", arti: "Sesi beserta penahannya." },
    { bentuk: "SELECT locktype, mode, granted FROM pg_locks", arti: "Lock yang dipegang (true) dan ditunggu (false)." },
    { bentuk: "SELECT * FROM sys.dm_tran_locks WHERE request_status = 'WAIT'", arti: "T-SQL: lock yang sedang ditunggu.", lain: true },
    { kelompok: "Index", bentuk: "CREATE INDEX CONCURRENTLY nama ON tabel (kolom)", arti: "Membuat index tanpa menahan penulisan. Tidak boleh di dalam transaksi." },
  ],
  tsql: [
    { pg: "read uncommitted (sama dengan read committed)", tsql: "READ UNCOMMITTED / NOLOCK", note: "Hanya di SQL Server ia membaca data kotor." },
    { pg: "repeatable read (snapshot)", tsql: "SNAPSHOT", note: "REPEATABLE READ di SQL Server memakai lock dan masih mengizinkan phantom." },
    { pg: "for update", tsql: "WITH (UPDLOCK)", note: "Petunjuk di tabel, bukan di akhir query." },
    { pg: "for update skip locked", tsql: "WITH (UPDLOCK, READPAST)", note: "Untuk antrean." },
    { pg: "set lock_timeout = '3s'", tsql: "SET LOCK_TIMEOUT 3000", note: "T-SQL memakai milidetik." },
    { pg: "error 40001, 40P01 (deadlock)", tsql: "error 3960 (SNAPSHOT), 1205 (deadlock)", note: "Semuanya dijawab dengan mengulang transaksi." },
    { pg: "create index concurrently", tsql: "WITH (ONLINE = ON)", note: "Tergantung edisi SQL Server." },
  ],
  summary: [
    "ACID: semua atau tidak sama sekali, aturan terjaga, tidak saling mengganggu, tidak hilang.",
    "READ COMMITTED (bawaan) masih membiarkan non-repeatable read, phantom, lost update, dan write skew.",
    "Lost update paling murah dicegah dengan menghitung di dalam UPDATE.",
    "Write skew hanya dicegah SERIALIZABLE di PostgreSQL, atau dengan mengunci semua baris dasar keputusan.",
    "MVCC membuat pembaca tidak menunggu penulis di PostgreSQL; SQL Server butuh READ_COMMITTED_SNAPSHOT.",
    "Deadlock dicegah dengan urutan penguncian yang sama, dan korbannya diulang.",
    "Cari penahan lewat pg_blocking_pids atau blocking_session_id sebelum memutus siapa pun.",
  ],
  jebakan: [
    "Mengira begin saja sudah melindungi dari lost update.",
    "FOR UPDATE di luar transaksi langsung dilepas.",
    "UPDATE dengan versi yang mengubah 0 baris dianggap berhasil.",
    "NOLOCK dipakai untuk angka yang dikirim ke orang.",
  ],
  sumber: [
    { judul: "PostgreSQL: Transaction Isolation", url: "https://www.postgresql.org/docs/current/transaction-iso.html" },
    { judul: "PostgreSQL: Explicit Locking", url: "https://www.postgresql.org/docs/current/explicit-locking.html" },
    { judul: "SQL Server: locking dan row versioning", url: "https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-transaction-locking-and-row-versioning-guide" },
    { judul: "SQL Server: deadlock", url: "https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-deadlocks-guide" },
    { judul: "Fabric Data Warehouse: transaksi", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/transactions" },
  ],
  drills,
};
