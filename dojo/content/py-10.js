// Bab 10 Python: Python bicara dengan database. DB-API lewat sqlite3 (dijalankan), parameter dan SQL injection,
// transaksi, executemany, upsert, pandas read_sql dan to_sql, lalu psycopg, pyodbc, SQLAlchemy, dan Pydantic
// (dibaca), connection pool, rahasia, timeout, coba ulang. Kasus: memuat daftar harga pemasok ke database.
// Daftar klaim dan URL: docs/riset/2026-12-28-sumber-py-10.md.
import { drills } from "./soal/py-10.js";

// Database latihan dengan tabel harga dari berkas pemasok. Cara mengisinya dijelaskan di halaman 1 sampai 7.
const HARGA = `import csv
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE harga (sku TEXT PRIMARY KEY, harga INTEGER NOT NULL, pemasok TEXT)")
with open("/data/raw/supplier_price_upload.csv", encoding="utf-8", newline="") as f:
    for b in csv.DictReader(f):
        t = b["price_text"].replace("Rp", "").strip().removesuffix(",00")
        if t:
            db.execute("INSERT INTO harga VALUES (?, ?, ?) ON CONFLICT(sku) DO UPDATE SET harga = excluded.harga, pemasok = excluded.pemasok",
                       ("TK-" + b["sku_text"].strip()[-5:], int(t.replace(".", "").replace(",", "")), b["supplier"].strip()))
db.commit()
`;
const HARGA_KET = "database <code>db</code> di memori dengan tabel <code>harga(sku, harga, pemasok)</code> dari berkas pemasok";

const PELANGGAN = HARGA + `
db.execute("CREATE TABLE customers (customer_id INTEGER, full_name TEXT, email TEXT)")
with open("/data/app/customers.csv", encoding="utf-8", newline="") as f:
    db.executemany("INSERT INTO customers VALUES (?, ?, ?)",
                   [(p["customer_id"], p["full_name"], p["email"]) for p in csv.DictReader(f)])
db.commit()
`;
const PELANGGAN_KET = HARGA_KET + ", ditambah tabel <code>customers</code> berisi 1.500 pelanggan";

export default {
  id: "py-10",
  part: "python",
  title: "Python bicara dengan database",
  topik: "DB-API, sqlite3, parameter, SQL injection, commit, executemany, upsert, read_sql, to_sql, psycopg, pyodbc, SQLAlchemy, Pydantic",
  lead: "Daftar harga pemasok sudah bisa kamu bersihkan dengan Python. Sekarang hasilnya harus masuk ke database, tanpa bisa dibobol, tanpa setengah jadi, dan aman kalau dijalankan dua kali.",
  minutes: 250,
  goals: [
    "Membuka koneksi, menjalankan SQL, dan mengambil hasil dengan aturan DB-API yang sama di <code>sqlite3</code>, <code>psycopg</code>, dan <code>pyodbc</code>.",
    "Menutup celah SQL injection dengan parameter.",
    "Mengatur transaksi dengan <code>commit</code> dan <code>rollback</code>, dan memuat ulang tanpa baris ganda dengan <code>ON CONFLICT</code>.",
    "Memindahkan data antara database dan pandas dengan <code>read_sql</code> dan <code>to_sql</code>.",
    "Membaca kode <code>psycopg</code>, <code>pyodbc</code>, SQLAlchemy, dan Pydantic.",
    "Menaruh password di environment, memasang batas waktu, dan mencoba ulang hanya pada error yang layak.",
  ],
  terms: [
    { term: "DB-API", def: "Aturan baku Python (PEP 249) untuk pustaka database: connect, cursor, execute, fetch, commit, rollback." },
    { term: "driver", def: "Pustaka yang menghubungkan Python dengan satu jenis database, misalnya psycopg untuk PostgreSQL." },
    { term: "cursor", def: "Objek yang menjalankan satu perintah SQL dan menyimpan posisi pembacaan hasilnya." },
    { term: "parameter query", def: "Nilai yang dikirim terpisah dari teks SQL, ditandai tempatnya dengan ? atau %s." },
    { term: "connection string", def: "Satu teks berisi alamat server, nama database, dan cara masuk." },
    { term: "connection pool", def: "Kumpulan koneksi terbuka yang dipinjam lalu dikembalikan, supaya tidak membuka koneksi baru setiap kali." },
    { term: "ORM", def: "Pustaka yang memetakan baris tabel menjadi objek Python." },
  ],
  introduces: [],
  sections: [
    {
      title: "Harganya sudah bersih. Bagaimana sampai ke database?",
      topik: "DB-API, connect, cursor, execute, fetchall",
      isi: [
        `<p>Tim pembelian ingin harga pemasok bisa ditanya dengan SQL, bukan dibuka sebagai berkas.</p>
<blockquote class="tiket" lang="en"><b>Purchasing team, chat</b><p>Can you get the supplier prices into the database, so we can query them ourselves? Running it twice must not double anything.</p></blockquote>
<p>Kalimat kedua sama pentingnya dengan yang pertama: <i>must not double anything</i>, tidak boleh ada yang tercatat dua kali.</p>
<p>Di bab <a href="#py-08">Python di kode produksi</a> kamu sudah memakai <code>sqlite3</code>, database kecil yang ikut dalam Python. Pustaka penghubung ke sebuah database disebut <b>driver</b>. Kebanyakan driver Python mengikuti aturan yang sama, namanya <b>DB-API</b> (PEP 249). Jadi yang kamu latih di sini berlaku juga untuk PostgreSQL dan SQL Server.</p>
<ol class="alur"><li>connect <small>buka koneksi</small></li><li>cursor <small>minta penunjuk</small></li><li>execute <small>jalankan SQL</small></li><li>fetch <small>ambil hasil</small></li><li>commit <small>simpan</small></li><li>close <small>tutup</small></li></ol>`,
        { lang: "py", code: `import sqlite3

conn = sqlite3.connect(":memory:")
cur = conn.cursor()
cur.execute("CREATE TABLE harga (sku TEXT PRIMARY KEY, harga INTEGER)")
cur.execute("INSERT INTO harga VALUES ('TK-10931', 63900)")
cur.execute("INSERT INTO harga VALUES ('TK-10812', 229900)")
conn.commit()

cur.execute("SELECT sku, harga FROM harga ORDER BY harga DESC")
print([kolom[0] for kolom in cur.description])
print(cur.fetchall())
conn.close()`, note: "<code>fetchall()</code> mengambil semua baris hasil sebagai list berisi tuple, satu tuple per baris. <code>cur.description</code> memuat nama kolom hasil, berguna untuk menulis judul CSV. <code>\":memory:\"</code> membuat database yang hilang saat koneksi ditutup; dengan nama berkas seperti <code>\"toko.db\"</code> datanya tersimpan." },
        `<p><b>Cursor</b> adalah objek yang menjalankan perintah dan mengingat sampai mana hasilnya sudah dibaca. <code>sqlite3</code> juga menyediakan jalan pintas <code>conn.execute(...)</code>, yang membuat cursor untukmu dan mengembalikannya. Jalan pintas itu tambahan milik <code>sqlite3</code>, jadi di driver lain jangan menganggapnya selalu ada.</p>`,
      ],
      cek: {
        q: "Kamu menjalankan <code>INSERT</code> lewat <code>execute</code> pada database berkas, lalu menutup koneksi tanpa <code>commit()</code>. Apa isi tabel saat dibuka lagi?",
        opsi: [
          { t: "Baris itu tidak ada", benar: true, kenapa: "Dengan pengaturan bawaan sqlite3, INSERT membuka transaksi yang belum disimpan, dan menutup koneksi tidak menyimpannya." },
          { t: "Baris itu ada, execute langsung menyimpan", kenapa: "Menyimpan butuh commit, kecuali koneksinya diatur autocommit." },
          { t: "Tabelnya rusak", kenapa: "Transaksi yang tidak disimpan dibuang utuh, database tetap sehat." },
        ],
      },
      latihan: ["py-10-01", "py-10-02"],
    },
    {
      title: "Hasilnya sejuta baris. Diambil semua sekaligus?",
      topik: "fetchone, fetchmany, iterasi cursor, row_factory",
      isi: [
        `<p><code>fetchall()</code> menaruh semua baris di memori sekaligus. Untuk 53 harga tidak masalah. Untuk jutaan baris, laptopmu yang kehabisan memori. Cursor bisa diambil sedikit demi sedikit:</p>
<div class="tw"><table class="t"><tr><th>Metode</th><th>Hasil</th><th>Kalau habis</th></tr>
<tr><td><code>fetchone()</code></td><td>satu baris (tuple)</td><td><code>None</code></td></tr>
<tr><td><code>fetchmany(n)</code></td><td>list paling banyak n baris</td><td>list kosong</td></tr>
<tr><td><code>fetchall()</code></td><td>list semua sisanya</td><td>list kosong</td></tr></table></div>`,
        { lang: "py", setup: HARGA, siap: HARGA_KET, code: `cur = db.execute("SELECT sku, harga FROM harga ORDER BY sku")
print(cur.fetchone())
print(cur.fetchmany(2))
print(len(cur.fetchall()))
print(cur.fetchone(), cur.fetchmany(2))`, note: "Ketiganya melanjutkan dari posisi terakhir: satu baris, dua baris berikutnya, lalu sisanya. Sesudah habis, <code>fetchone</code> memberi <code>None</code> dan <code>fetchmany</code> memberi list kosong. Tanpa angka, <code>fetchmany()</code> hanya mengambil satu baris, karena bawaan <code>cur.arraysize</code> adalah 1." },
        `<p>Cara yang paling sering dipakai untuk hasil besar: ulangi per potongan dengan <code>fetchmany</code> sampai kosong, atau langsung <code>for</code> pada cursor.</p>`,
        { lang: "py", setup: HARGA, siap: HARGA_KET, code: `cur = db.execute("SELECT sku, harga FROM harga ORDER BY sku")
potongan = 0
total = 0
while baris := cur.fetchmany(20):
    potongan += 1
    total += len(baris)
print(potongan, total)

db.row_factory = sqlite3.Row
for r in db.execute("SELECT sku, harga FROM harga ORDER BY harga DESC LIMIT 2"):
    print(r["sku"], r["harga"])`, note: "<code>:=</code> mengisi variabel sekaligus memeriksanya: list kosong dianggap False, sehingga perulangan berhenti. 53 baris terbagi menjadi 20, 20, dan 13. <code>row_factory</code> adalah pengaturan koneksi yang menentukan bentuk setiap baris hasil. Dengan <code>sqlite3.Row</code>, kolom dipanggil dengan nama (<code>r[\"sku\"]</code>), bukan nomor urut, sehingga kode tidak rusak saat urutan kolomnya berubah. Pengaturan ini khas <code>sqlite3</code>." },
      ],
      cek: {
        q: "Tabel berisi 45 baris. Kamu memanggil <code>fetchmany(20)</code> empat kali. Berapa isi panggilan ketiga dan keempat?",
        opsi: [
          { t: "5 baris, lalu list kosong", benar: true, kenapa: "Dua panggilan pertama mengambil 40, tersisa 5, sesudahnya habis." },
          { t: "20 baris, lalu <code>None</code>", kenapa: "Sisanya hanya 5, dan fetchmany yang habis memberi list kosong, bukan None." },
          { t: "5 baris, lalu error", kenapa: "Membaca cursor yang sudah habis tidak memunculkan error." },
        ],
      },
      latihan: ["py-10-03"],
    },
    {
      title: "Nama pemasok bertanda kutip, dan tabel pelanggan bocor",
      topik: "SQL injection",
      isi: [
        `<p>Rekanmu membuat pencarian harga menurut nama pemasok. Kalimat SQL-nya disambung dari teks:</p>`,
        { lang: "py", setup: HARGA, siap: HARGA_KET, code: `def cari(pemasok):
    sql = "SELECT sku, harga FROM harga WHERE pemasok = '" + pemasok + "' ORDER BY sku"
    return db.execute(sql).fetchall()

print(cari("PT Rumah Sejahtera")[:2])
try:
    cari("Toko O'Neil")
except sqlite3.OperationalError as e:
    print("error:", e)`, tebak: "Apa yang terjadi pada nama yang memuat tanda kutip?" },
        `<p>Pencarian pertama berjalan. Yang kedua gagal: kutip di <code>O'Neil</code> menutup teks SQL lebih cepat, dan sisanya, <code>Neil'</code>, dibaca sebagai perintah. Artinya, isi variabel bisa <b>mengubah perintahnya</b>. Kamu sudah mengenal nama untuk ini dari bab <a href="#sql-17">kode yang disimpan di database</a>: SQL injection.</p>
<p>Sekarang bayangkan isian itu datang dari orang yang berniat jahat. Database latihan ini juga punya tabel pelanggan:</p>`,
        { lang: "py", setup: PELANGGAN, siap: PELANGGAN_KET, code: `def cari(pemasok):
    sql = "SELECT sku, harga FROM harga WHERE pemasok = '" + pemasok + "' ORDER BY sku"
    return db.execute(sql).fetchall()

isian = "x' UNION SELECT full_name, email FROM customers WHERE customer_id <= 3 --"
for baris in cari(isian):
    print(baris)`, note: "Halaman pencarian harga mengeluarkan nama dan email pelanggan. <code>x'</code> menutup teksnya, <code>UNION SELECT</code> menempelkan hasil query lain (jumlah kolomnya disamakan, dua), dan <code>--</code> menjadikan sisa kalimat asli sebagai komentar. Tanpa <code>WHERE</code> itu, seluruh 1.500 pelanggan ikut keluar." },
        `<p><code>execute</code> di <code>sqlite3</code> menolak dua perintah sekaligus, jadi menempelkan <code>; DROP TABLE</code> tidak jalan di sini. Contoh di atas menunjukkan itu tidak cukup: satu perintah <code>SELECT</code> saja sudah bisa membocorkan seluruh tabel. Membuang tanda kutip sendiri juga bukan jalan keluar, karena selalu ada celah yang terlewat.</p>`,
      ],
      cek: {
        q: "Rekanmu berkata pencariannya aman karena yang mengisi hanya pegawai kantor. Apa jawaban terbaik?",
        opsi: [
          { t: "Nama berkutip pun merusaknya, dan isian bisa datang dari mana saja", benar: true, kenapa: "Masalahnya ada di cara SQL dirakit, bukan pada siapa pengisinya hari ini. Fungsi yang sama kelak bisa dipanggil dari berkas atau situs." },
          { t: "Aman, asal database hanya bisa diakses dari kantor", kenapa: "Pembatasan jaringan tidak mencegah isian yang mengubah perintah dari dalam." },
          { t: "Aman kalau ditambah pemeriksaan panjang teks", kenapa: "Serangan bisa pendek, misalnya x' OR '1'='1." },
        ],
      },
      latihan: ["py-10-04"],
    },
    {
      title: "Bagaimana menutup celahnya?",
      topik: "parameter, placeholder, ?, :nama",
      isi: [
        `<p>Obat SQL injection bukan membersihkan teksnya, melainkan tidak menempel nilai ke dalam teks SQL. Tulis <b>tempat kosong</b> di SQL, lalu kirim nilainya terpisah. Database menerima perintah dan data lewat dua jalur, sehingga isi data tidak pernah dibaca sebagai perintah. Nilai seperti ini disebut <b>parameter query</b>.</p>`,
        { lang: "py", setup: PELANGGAN, siap: PELANGGAN_KET, code: `def cari(pemasok):
    return db.execute("SELECT sku, harga FROM harga WHERE pemasok = ? ORDER BY sku",
                      (pemasok,)).fetchall()

print(len(cari("PT Rumah Sejahtera")))
print(cari("Toko O'Neil"))
print(cari("x' UNION SELECT full_name, email FROM customers --"))

sql = "SELECT count(*) FROM harga WHERE pemasok = :nama AND harga > :min"
print(db.execute(sql, {"nama": "PT Rumah Sejahtera", "min": 100000}).fetchone())`, note: "Kedua isian bermasalah tadi sekarang hanya dicari sebagai nama pemasok, dan tidak ada yang cocok: list kosong. <code>?</code> diisi menurut urutan dari tuple. <code>:nama</code> diisi menurut kunci dari dict, lebih mudah dibaca kalau parameternya banyak." },
        `<p>Tiga kesalahan yang sering:</p>
<div class="tw"><table class="t"><tr><th>Ditulis</th><th>Yang terjadi</th></tr>
<tr><td><code>execute(sql, (pemasok))</code></td><td>Tanpa koma itu bukan tuple. Teksnya dianggap deretan huruf, dan jumlah parameternya tidak cocok.</td></tr>
<tr><td><code>"... = '?'"</code></td><td>Tanda tanya di dalam kutip hanyalah teks, bukan tempat isian.</td></tr>
<tr><td><code>f"... = '{pemasok}'"</code></td><td>f-string menempel nilai ke SQL. Sama bahayanya dengan <code>+</code>.</td></tr></table></div>
<h3>Nama tabel tidak bisa jadi parameter</h3>
<p>Tempat kosong hanya untuk <b>nilai</b>. <code>SELECT * FROM ?</code> adalah kesalahan sintaks. Kalau nama tabel atau kolom memang harus dipilih pemakai, cocokkan dengan daftar yang kamu tulis sendiri:</p>`,
        { lang: "py", code: `URUTAN = {"sku": "sku", "harga": "harga DESC"}

def buat_sql(urut):
    if urut not in URUTAN:
        raise ValueError("urutan tidak dikenal: " + urut)
    return "SELECT sku, harga FROM harga ORDER BY " + URUTAN[urut]

print(buat_sql("harga"))
try:
    buat_sql("harga; DROP TABLE harga")
except ValueError as e:
    print(e)`, note: "Yang masuk ke SQL hanya teks dari kamusmu sendiri. Isian pemakai cuma dipakai untuk memilih." },
      ],
      cek: {
        q: "<code>db.execute(\"SELECT * FROM harga WHERE sku = ?\", \"TK-10931\")</code> memunculkan error jumlah parameter. Kenapa?",
        opsi: [
          { t: "Teksnya dibaca sebagai delapan parameter", benar: true, kenapa: "Teks adalah deretan karakter. Bungkus menjadi tuple: (\"TK-10931\",)." },
          { t: "SKU mengandung tanda minus", kenapa: "Isi parameter tidak pernah dibaca sebagai SQL, apa pun karakternya." },
          { t: "Tanda ? harus diberi kutip", kenapa: "Diberi kutip justru menjadikannya teks biasa." },
        ],
      },
      latihan: ["py-10-05", "py-10-06"],
    },
    {
      title: "Skrip mati di tengah muatan. Apa yang tersimpan?",
      topik: "transaksi, commit, rollback",
      isi: [
        `<p>Muatan berhenti di baris ke-3 karena harganya melanggar aturan tabel. Dua baris pertama sudah masuk. Kalau dibiarkan, tabel berisi setengah daftar harga, dan tidak ada yang tahu.</p>
<p>Kamu sudah mengenal <b>transaksi</b>: sekumpulan perubahan yang disimpan semuanya atau dibuang semuanya. Di DB-API, <code>commit()</code> menyimpan dan <code>rollback()</code> membuang. <code>sqlite3</code> dengan pengaturan bawaannya membuka transaksi sendiri sebelum <code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code>, atau <code>REPLACE</code>.</p>`,
        { lang: "py", code: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE harga (sku TEXT PRIMARY KEY, harga INTEGER CHECK (harga > 0))")
baris = [("TK-10931", 63900), ("TK-10812", 229900), ("TK-10476", -5)]

try:
    for b in baris:
        db.execute("INSERT INTO harga VALUES (?, ?)", b)
except sqlite3.IntegrityError as e:
    print("gagal:", e)

print("sebelum rollback:", db.execute("SELECT count(*) FROM harga").fetchone()[0])
db.rollback()
print("sesudah rollback:", db.execute("SELECT count(*) FROM harga").fetchone()[0])`, note: "Error di baris ketiga tidak membatalkan dua baris sebelumnya dengan sendirinya. Keduanya masih menunggu di transaksi, dan akan ikut tersimpan kalau ada <code>commit()</code> belakangan. <code>rollback()</code> membuangnya. <code>IntegrityError</code> adalah error untuk aturan data yang dilanggar." },
        `<p>Bentuk yang benar: <code>commit()</code> di akhir jalur berhasil, <code>rollback()</code> di jalur gagal, lalu error-nya diteruskan dengan <code>raise</code> supaya program keluar sebagai gagal.</p>
<pre>try:
    muat(db, baris)
    db.commit()
except Exception:
    db.rollback()
    raise</pre>
<p>Seberapa besar satu transaksi? Satu <code>commit</code> di akhir berarti semua atau tidak sama sekali. <code>commit</code> per 500 baris menyisakan potongan yang sudah masuk, sehingga muatannya harus aman diulang.</p>`,
      ],
      cek: {
        q: "Muatanmu <code>DELETE</code> semua harga lalu <code>INSERT</code> yang baru, dan <code>INSERT</code> gagal. Supaya harga lama tetap ada, apa syaratnya?",
        opsi: [
          { t: "Keduanya satu transaksi, di-rollback saat gagal", benar: true, kenapa: "DELETE yang belum di-commit ikut dibatalkan." },
          { t: "commit sesudah DELETE supaya aman", kenapa: "Penghapusannya jadi permanen sebelum data baru masuk." },
          { t: "Memakai fetchall sebelum INSERT", kenapa: "Membaca hasil tidak ada urusannya dengan menyimpan atau membatalkan." },
        ],
      },
      latihan: ["py-10-07"],
    },
    {
      title: "Apakah with menutup koneksinya?",
      topik: "with, contextlib.closing",
      isi: [
        `<p>Di berkas, <code>with open(...)</code> menutup berkas. Wajar menduga <code>with</code> pada koneksi menutup koneksi. Di <code>sqlite3</code> tidak: <code>with conn:</code> mengurus <b>transaksi</b>. Blok berhasil berarti <code>commit</code>, blok yang memunculkan error berarti <code>rollback</code>. Koneksinya tetap terbuka.</p>`,
        { lang: "py", code: `import sqlite3
from contextlib import closing

with closing(sqlite3.connect(":memory:")) as db:
    db.execute("CREATE TABLE harga (sku TEXT PRIMARY KEY, harga INTEGER)")

    with db:
        db.execute("INSERT INTO harga VALUES (?, ?)", ("TK-10931", 63900))

    try:
        with db:
            db.execute("INSERT INTO harga VALUES (?, ?)", ("TK-10812", 229900))
            db.execute("INSERT INTO harga VALUES (?, ?)", ("TK-10931", 1))
    except sqlite3.IntegrityError as e:
        print("dibatalkan:", e)

    print(db.execute("SELECT sku FROM harga").fetchall())

try:
    db.execute("SELECT 1")
except sqlite3.ProgrammingError as e:
    print(e)`, note: "Blok kedua gagal karena SKU ganda, sehingga TK-10812 yang sudah dimasukkan di blok itu ikut dibatalkan. Yang tersisa hanya TK-10931. <code>closing</code> dari bab berkas memanggil <code>close()</code> saat blok luar selesai, dan sesudahnya koneksi tidak bisa dipakai." },
        `<p>Arti <code>with</code> berbeda antar driver, jadi selalu cek dokumentasinya:</p>
<div class="tw"><table class="t"><tr><th>Driver</th><th>Keluar dari <code>with</code> koneksi</th><th>Koneksi ditutup?</th></tr>
<tr><td><code>sqlite3</code></td><td>commit, atau rollback kalau error</td><td>tidak</td></tr>
<tr><td><code>psycopg</code> (versi 3)</td><td>transaksi diselesaikan</td><td>ya</td></tr>
<tr><td><code>pyodbc</code></td><td>commit, atau rollback kalau error (selama autocommit mati)</td><td>tidak</td></tr></table></div>
<p>Koneksi yang lupa ditutup menumpuk di server, yang membatasi jumlah koneksi sekaligus.</p>`,
      ],
      cek: {
        q: "Skrip memanggil <code>with sqlite3.connect(\"toko.db\") as db:</code> di dalam perulangan 500 kali. Apa masalahnya?",
        opsi: [
          { t: "500 koneksi dibuka dan tidak ditutup oleh with", benar: true, kenapa: "with hanya mengurus transaksi. Pakai closing, atau buka sekali di luar perulangan." },
          { t: "Data tidak pernah tersimpan", kenapa: "Setiap blok yang berhasil di-commit." },
          { t: "Berkas database terhapus tiap putaran", kenapa: "connect membuka berkas yang sudah ada, tidak menghapusnya." },
        ],
      },
      latihan: ["py-10-08"],
    },
    {
      title: "Lima ribu baris, satu per satu?",
      topik: "executemany, rowcount",
      isi: [
        `<p>Memanggil <code>execute</code> di dalam <code>for</code> bekerja, tetapi membuat Python bolak-balik untuk setiap baris. Untuk satu perintah dengan banyak nilai, DB-API punya <code>executemany(sql, daftar)</code>: SQL-nya satu, daftarnya berisi satu tuple per baris. Kamu sudah memakainya bersama <code>batched</code>.</p>`,
        { lang: "py", code: `import csv
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE unggahan (row_no INTEGER, sku_text TEXT, price_text TEXT)")

with open("/data/raw/supplier_price_upload.csv", encoding="utf-8", newline="") as f:
    baris = [(b["row_no"], b["sku_text"], b["price_text"]) for b in csv.DictReader(f)]

cur = db.executemany("INSERT INTO unggahan VALUES (?, ?, ?)", baris)
db.commit()
print(len(baris), cur.rowcount)
print(db.execute("SELECT count(*) FROM unggahan WHERE price_text = ''").fetchone()[0])`, note: "<code>rowcount</code> memberi jumlah baris yang terkena, di sini sama dengan panjang daftar: 61. Daftar yang dikirim boleh berupa list atau generator, sehingga berkas besar tidak perlu dimuat seluruhnya." },
        `<p>Tiga batasan yang perlu diingat:</p>
<ul><li><code>executemany</code> di <code>sqlite3</code> hanya untuk perintah yang mengubah data, seperti <code>INSERT</code>. Hasil <code>SELECT</code> atau <code>RETURNING</code> tidak bisa diambil lewat sana.</li>
<li>Kalau satu baris gagal, baris sebelumnya masih menunggu di transaksi. Tetap perlu <code>rollback</code> atau <code>with db:</code>.</li>
<li>Cepat tidaknya bergantung pada driver. Sebagian driver masih mengirim satu per satu ke server. Untuk server, ada cara khusus yang lebih cepat: <code>COPY</code> di PostgreSQL dan <code>fast_executemany</code> di SQL Server.</li></ul>`,
      ],
      cek: {
        q: "<code>executemany</code> berisi 1.000 baris gagal di baris ke-700, di dalam <code>with db:</code>. Berapa baris yang tersimpan?",
        opsi: [
          { t: "Tidak ada", benar: true, kenapa: "Error keluar dari blok with, sehingga seluruh transaksi di-rollback." },
          { t: "699", kenapa: "Itu akan terjadi kalau sesudah gagal masih dipanggil commit." },
          { t: "999, hanya yang rusak dilewati", kenapa: "executemany berhenti di error pertama dan tidak melewatinya." },
        ],
      },
      latihan: ["py-10-09"],
    },
    {
      title: "Berkas yang sama dimuat dua kali",
      topik: "upsert, ON CONFLICT, excluded",
      isi: [
        `<p>Penjadwal mengulang muatan sesudah gagal. Dengan <code>INSERT</code> biasa, kejadian kedua menghasilkan error kunci ganda, atau baris dobel kalau tabelnya tanpa kunci. Yang kamu mau: baris baru disisipkan, baris lama diperbarui. Itu <b>upsert</b>, yang sudah kamu pakai di PostgreSQL. SQLite memakai bentuk yang hampir sama:</p>
<pre>INSERT INTO harga (sku, harga) VALUES (?, ?)
ON CONFLICT (sku) DO UPDATE SET harga = excluded.harga
WHERE excluded.harga &lt;&gt; harga.harga</pre>
<p><code>ON CONFLICT (sku)</code> menyebut kunci yang bentrok, jadi <code>sku</code> harus <code>PRIMARY KEY</code> atau unik. Kalau tidak, SQLite menolaknya dengan pesan <code>ON CONFLICT clause does not match any PRIMARY KEY or UNIQUE constraint</code>. <code>excluded</code> adalah baris yang gagal disisipkan. <code>WHERE</code> di akhir membuat baris yang harganya sama tidak disentuh.</p>`,
        { lang: "py", code: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE harga (sku TEXT PRIMARY KEY, harga INTEGER)")
UPSERT = """INSERT INTO harga (sku, harga) VALUES (?, ?)
ON CONFLICT (sku) DO UPDATE SET harga = excluded.harga
WHERE excluded.harga <> harga.harga"""

def muat(baris):
    with db:
        n = db.executemany(UPSERT, baris).rowcount
    print("berubah:", n, "isi:", db.execute("SELECT * FROM harga ORDER BY sku").fetchall())

muat([("TK-10812", 229900), ("TK-10931", 63900)])
muat([("TK-10812", 229900), ("TK-10931", 63900)])
muat([("TK-10812", 219900), ("TK-10931", 63900), ("TK-10476", 34900)])`, note: "Muatan pertama menambah 2 baris. Yang kedua mengubah 0: aman diulang. Yang ketiga mengubah 1 harga dan menambah 1 baris, jadi 2." },
        `<p>Hati-hati kalau sumbernya <code>SELECT</code>, bukan <code>VALUES</code>: SQLite meminta <code>SELECT</code> itu punya <code>WHERE</code>, walaupun hanya <code>WHERE true</code>, karena tanpa itu kata <code>ON</code> bisa dibaca sebagai bagian dari join.</p>
<p>Kalau satu berkas memuat SKU yang sama dua kali, yang diproses belakangan menang. Berkas pemasok kita begitu: 60 baris berharga, tetapi hanya 53 SKU berbeda. Aturan "yang mana menang" harus disepakati, misalnya menurut tanggal berlaku, lalu barisnya diurutkan sebelum dimuat.</p>`,
      ],
      cek: {
        q: "Tabel tanpa <code>PRIMARY KEY</code> atau unik di <code>sku</code>, lalu kamu menulis <code>ON CONFLICT (sku)</code>. Apa yang terjadi?",
        opsi: [
          { t: "Perintahnya ditolak", benar: true, kenapa: "Database tidak punya kunci yang bisa bentrok, jadi ON CONFLICT (sku) tidak berarti apa-apa." },
          { t: "Baris dobel tetap dicegah", kenapa: "Yang mencegah dobel adalah kunci uniknya, bukan kalimat ON CONFLICT." },
          { t: "Berubah menjadi INSERT biasa diam-diam", kenapa: "SQLite memeriksa sasaran konflik dan menolaknya." },
        ],
      },
      latihan: ["py-10-10"],
    },
    {
      title: "Analis minta hasilnya sebagai DataFrame",
      topik: "pandas.read_sql, params, chunksize",
      isi: [
        `<p>Daripada <code>fetchall</code> lalu menyusun DataFrame sendiri, berikan query dan koneksinya ke <code>pd.read_sql</code>. Parameternya tetap terpisah lewat <code>params=</code>.</p>`,
        { lang: "py", setup: HARGA, siap: HARGA_KET, code: `import pandas as pd

df = pd.read_sql(
    "SELECT pemasok, count(*) AS jumlah, max(harga) AS termahal FROM harga "
    "WHERE harga > ? GROUP BY pemasok ORDER BY jumlah DESC, pemasok LIMIT 3",
    db, params=(100000,))
print(df.to_string(index=False))`, note: "Nama kolom DataFrame diambil dari query. Nama pemasok di berkas asli tidak seragam (huruf besar kecil), jadi muncul sebagai kelompok yang berbeda; rapikan dengan cara di bab data kotor sebelum dipakai untuk laporan." },
        `<p>Dari koneksi DB-API biasa, pandas hanya mendukung <code>sqlite3</code>. Untuk PostgreSQL atau SQL Server, pandas meminta objek dari pustaka SQLAlchemy atau koneksi ADBC, jenis driver lain.</p>
<h3>Hasil besar: chunksize</h3>
<p>Dengan <code>chunksize=n</code>, <code>read_sql</code> tidak mengembalikan satu DataFrame, melainkan urutan DataFrame yang masing-masing paling banyak n baris. Gabungkan hasilnya sambil jalan:</p>`,
        { lang: "py", code: `import csv
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE item (qty INTEGER)")
with open("/data/app/order_items.csv", encoding="utf-8", newline="") as f:
    db.executemany("INSERT INTO item VALUES (?)", [(b["qty"],) for b in csv.DictReader(f)])

jumlah_baris = 0
total_qty = 0
for potong in pd.read_sql("SELECT qty FROM item", db, chunksize=5000):
    jumlah_baris += len(potong)
    total_qty += int(potong["qty"].sum())
    print(len(potong), end=" ")
print()
print(jumlah_baris, total_qty)
print(db.execute("SELECT count(*), sum(qty) FROM item").fetchone())`, note: "Enam potongan: lima berisi 5000 dan satu berisi sisanya. Hasil gabungannya sama dengan hitungan SQL di baris terakhir. Untuk jumlah dan total, biarkan database yang menghitung; <code>chunksize</code> dipakai kalau setiap baris memang harus diolah di Python." },
      ],
      cek: {
        q: "Kamu menulis <code>df = pd.read_sql(q, db, chunksize=1000)</code> lalu <code>df.head()</code>, dan mendapat error. Kenapa?",
        opsi: [
          { t: "Hasilnya urutan DataFrame, bukan satu DataFrame", benar: true, kenapa: "Ulangi dengan for, atau hilangkan argumen chunksize." },
          { t: "head tidak bisa dipakai pada hasil SQL", kenapa: "DataFrame dari read_sql sama saja dengan DataFrame lain." },
          { t: "chunksize hanya untuk berkas CSV", kenapa: "read_sql juga menerima argumen chunksize, seperti read_csv." },
        ],
      },
      latihan: ["py-10-11"],
    },
    {
      title: "Menulis DataFrame ke tabel tanpa menimpa yang salah",
      topik: "to_sql, if_exists, tabel staging",
      isi: [
        `<p>Arah sebaliknya: <code>df.to_sql("nama_tabel", conn)</code>. Dua bawaan yang perlu kamu ubah atau pahami: <code>index=True</code> menulis nomor baris sebagai kolom tambahan, dan <code>if_exists="fail"</code> menolak kalau tabelnya sudah ada.</p>
<div class="tw"><table class="t"><tr><th><code>if_exists</code></th><th>Kalau tabel sudah ada</th></tr>
<tr><td><code>"fail"</code> (bawaan)</td><td>error <code>ValueError</code></td></tr>
<tr><td><code>"append"</code></td><td>baris ditambahkan</td></tr>
<tr><td><code>"replace"</code></td><td>tabel dibuang lalu dibuat ulang: tipe, kunci, dan index lama ikut hilang</td></tr>
<tr><td><code>"delete_rows"</code></td><td>semua baris dihapus, tabelnya tetap, lalu diisi</td></tr></table></div>`,
        { lang: "py", code: `import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
df = pd.DataFrame({"sku": ["TK-10812"], "harga": [229900]})

df.to_sql("coba", db)
print(db.execute("SELECT * FROM coba").fetchall())
try:
    df.to_sql("coba", db, index=False)
except ValueError as e:
    print(e)

db.rollback()
print("sesudah rollback:", db.execute("SELECT count(*) FROM coba").fetchone()[0])`, note: "Baris pertama keluaran punya kolom tambahan di depan, yaitu index 0. Percobaan kedua ditolak. Baris terakhir penting: dengan koneksi <code>sqlite3</code>, pandas menyimpan sendiri, sehingga <code>rollback</code> sesudahnya tidak membatalkan apa pun." },
        `<p>Karena itu, untuk tabel yang penting jangan menulis langsung. Tulis ke <b>tabel sementara</b> (sering disebut staging) dengan <code>replace</code>, lalu pindahkan dengan satu upsert di dalam transaksi:</p>`,
        { lang: "py", setup: HARGA, siap: HARGA_KET, code: `import pandas as pd

baru = pd.DataFrame({"sku": ["TK-10931", "TK-99999"], "harga": [65900, 10000], "pemasok": ["CV Mekar Abadi", "CV Uji"]})
baru.to_sql("staging_harga", db, index=False, if_exists="replace")

with db:
    db.execute("""INSERT INTO harga (sku, harga, pemasok)
        SELECT sku, harga, pemasok FROM staging_harga WHERE true
        ON CONFLICT (sku) DO UPDATE SET harga = excluded.harga, pemasok = excluded.pemasok""")

print(db.execute("SELECT sku, harga FROM harga WHERE sku IN ('TK-10931', 'TK-99999') ORDER BY sku").fetchall())
print(db.execute("SELECT count(*) FROM harga").fetchone()[0])`, note: "Satu harga diperbarui dan satu SKU baru masuk, jadi dari 53 menjadi 54 baris. <code>WHERE true</code> diperlukan SQLite seperti dijelaskan di halaman upsert. Kalau perintah itu gagal, tabel <code>harga</code> tidak berubah sama sekali." },
        `<p><code>chunksize=</code> pada <code>to_sql</code> memecah pengiriman, dan <code>method="multi"</code> memasukkan banyak baris dalam satu <code>INSERT</code>. Ukur sebelum memakai, karena pengaruhnya berbeda di setiap database.</p>`,
      ],
      cek: {
        q: "Tabel <code>harga</code> punya kunci utama. Rekanmu memakai <code>to_sql(\"harga\", db, if_exists=\"replace\")</code> untuk memperbarui. Akibatnya?",
        opsi: [
          { t: "Tabel dibuat ulang tanpa kunci utama", benar: true, kenapa: "replace membuang tabel lama. Yang baru disusun pandas dari DataFrame." },
          { t: "Hanya baris yang sama diperbarui", kenapa: "Itu upsert. Fungsi to_sql tidak pernah mencocokkan baris." },
          { t: "Ditolak karena tabelnya sudah ada", kenapa: "Itu perilaku fail, yaitu nilai bawaannya." },
        ],
      },
      latihan: ["py-10-12"],
    },
    {
      title: "Server tim ternyata PostgreSQL",
      topik: "psycopg, %s, COPY",
      isi: [
        `<p>Rekanmu bilang harga harus masuk ke server tim, yang ternyata PostgreSQL, bukan berkas di laptop. Untuk PostgreSQL, driver yang lazim adalah <b>psycopg</b> versi 3 (<code>pip install "psycopg[binary]"</code>). Server dan driver ini tidak ada di Dojo, jadi kodenya dibaca. Alurnya sama dengan yang sudah kamu latih, dengan dua perbedaan besar: tempat kosongnya <code>%s</code>, dan alamatnya berupa server sungguhan.</p>`,
        { lang: "file", filename: "muat_pg.py", code: `import os

import psycopg

UPSERT = """INSERT INTO harga (sku, harga) VALUES (%s, %s)
ON CONFLICT (sku) DO UPDATE SET harga = excluded.harga"""

with psycopg.connect(os.environ["TOKO_PG_DSN"]) as conn:
    with conn.cursor() as cur:
        cur.executemany(UPSERT, baris)
        cur.execute("SELECT harga FROM harga WHERE sku = %s", ("TK-10931",))
        print(cur.fetchone())`, note: "<code>TOKO_PG_DSN</code> berisi <b>connection string</b>, satu teks berisi alamat dan cara masuk, misalnya <code>host=db.kantor port=5432 dbname=toko user=loader connect_timeout=10</code>, dan password lewat <code>PGPASSWORD</code> atau berkas <code>.pgpass</code>. Keluar dari <code>with</code> luar menyelesaikan transaksi (commit, atau rollback kalau error) dan menutup koneksi." },
        `<p>Tempat kosong psycopg ditulis <code>%s</code> untuk semua tipe, juga angka dan tanggal, atau <code>%(sku)s</code> kalau nilainya dikirim sebagai dict. Jangan memakai <code>%d</code> dan jangan memberinya kutip. <code>%s</code> di sini bukan pemformatan teks Python: nilainya tetap dikirim lewat argumen kedua. Nama tabel disusun dengan modul <code>psycopg.sql</code>, bukan disambung.</p>
<h3>COPY untuk banyak baris</h3>
<p><code>COPY</code> adalah perintah PostgreSQL untuk mengalirkan banyak baris sekaligus. Menurut dokumentasi PostgreSQL, untuk memuat banyak baris cara ini hampir selalu lebih cepat daripada <code>INSERT</code>.</p>`,
        { lang: "file", filename: "salin_pg.py", code: `with conn.cursor() as cur:
    cur.execute("CREATE TEMP TABLE staging_harga (sku text, harga integer)")
    with cur.copy("COPY staging_harga (sku, harga) FROM STDIN") as copy:
        for sku, harga in baris:
            copy.write_row((sku, harga))
    cur.execute("""INSERT INTO harga (sku, harga)
        SELECT sku, harga FROM staging_harga
        ON CONFLICT (sku) DO UPDATE SET harga = excluded.harga""")`, note: "<code>COPY</code> tidak mengenal <code>ON CONFLICT</code>, jadi polanya sama dengan halaman sebelumnya: salin ke tabel sementara, lalu upsert. <code>FROM STDIN</code> berarti data datang dari program. Kalau ada error di dalam blok, baris yang sudah disalin dibuang." },
      ],
      cek: {
        q: "Kode sqlite <code>WHERE sku = ?</code> dipindahkan ke psycopg. Apa yang harus diubah?",
        opsi: [
          { t: "Ganti <code>?</code> menjadi <code>%s</code>", benar: true, kenapa: "Bentuk tempat kosong berbeda antar driver, nilainya tetap dikirim terpisah." },
          { t: "Ganti menjadi <code>'%s'</code>", kenapa: "Tempat kosong tidak boleh diberi kutip." },
          { t: "Sambung nilainya dengan f-string", kenapa: "Membuka lagi celah SQL injection." },
        ],
      },
      latihan: ["py-10-13"],
    },
    {
      title: "Gudang datanya di SQL Server",
      topik: "pyodbc, connection string, fast_executemany",
      isi: [
        `<p>Tim keuangan memakai SQL Server, dan harga yang sama harus masuk ke sana. Untuk SQL Server dan Azure SQL, pilihan yang banyak dipakai adalah <b>pyodbc</b>, yang berbicara lewat <i>ODBC</i>, standar lama untuk menghubungi database. Selain <code>pip install pyodbc</code>, komputernya perlu program <i>ODBC Driver for SQL Server</i> dari Microsoft. Microsoft juga punya driver baru bernama <code>mssql-python</code>. Keduanya dibaca saja di sini.</p>`,
        { lang: "file", filename: "muat_mssql.py", code: `import os

import pyodbc

teks = (
    "Driver={ODBC Driver 18 for SQL Server};"
    "Server=" + os.environ["TOKO_SQL_SERVER"] + ";"
    "Database=toko;"
    "UID=loader;"
    "PWD=" + os.environ["TOKO_SQL_PASSWORD"] + ";"
    "Encrypt=yes;TrustServerCertificate=no;"
)
conn = pyodbc.connect(teks, timeout=10)
try:
    cur = conn.cursor()
    cur.fast_executemany = True
    cur.executemany("INSERT INTO staging_harga (sku, harga) VALUES (?, ?)", baris)
    conn.commit()
finally:
    conn.close()`, note: "<code>timeout=10</code> pada <code>connect</code> membatasi lamanya menyambung. Autocommit pyodbc bawaannya mati, jadi <code>commit</code> tetap wajib." },
        `<p>Teks berisi alamat dan cara masuk itu disebut <b>connection string</b>: pasangan <code>Kunci=nilai</code> dipisah titik koma.</p>
<div class="tw"><table class="t"><tr><th>Kunci</th><th>Isi</th></tr>
<tr><td><code>Driver</code></td><td>nama ODBC driver yang terpasang</td></tr>
<tr><td><code>Server</code>, <code>Database</code></td><td>alamat server dan nama database</td></tr>
<tr><td><code>UID</code>, <code>PWD</code></td><td>nama dan password login SQL</td></tr>
<tr><td><code>Trusted_Connection=yes</code></td><td>masuk memakai akun Windows, tanpa UID dan PWD</td></tr>
<tr><td><code>Encrypt</code></td><td>enkripsi sambungan. Driver 18 bawaannya <code>yes</code>.</td></tr>
<tr><td><code>TrustServerCertificate</code></td><td><code>yes</code> berarti sertifikat server tidak diperiksa</td></tr></table></div>
<p>Error sertifikat di laptop sering "diselesaikan" dengan <code>TrustServerCertificate=yes</code>. Sambungannya tetap terenkripsi, tetapi kamu tidak lagi yakin sedang bicara dengan server yang benar. Untuk server produksi, pasang sertifikat yang sah.</p>
<h3>fast_executemany</h3>
<p>Bawaannya mati, dan <code>executemany</code> mengirim baris satu demi satu. Dengan <code>cur.fast_executemany = True</code> nilainya dikirim bersama, jauh lebih sedikit bolak-balik. Wiki pyodbc menganjurkannya untuk driver ODBC dari Microsoft dan mengingatkan bahwa daftar yang sangat besar memakan banyak memori, jadi kirim per potongan. Sesudah <code>executemany</code>, <code>rowcount</code> tidak memberi jumlah baris; hitung dengan query.</p>`,
      ],
      cek: {
        q: "Memuat 200.000 baris dengan pyodbc ke SQL Server memakan waktu lama. Perubahan paling kecil yang patut dicoba?",
        opsi: [
          { t: "<code>fast_executemany = True</code>, dikirim per potongan", benar: true, kenapa: "Baris dikirim bersama, dan potongan menjaga memori." },
          { t: "<code>autocommit=True</code> supaya tiap baris langsung tersimpan", kenapa: "Menambah pekerjaan per baris dan menghilangkan semua-atau-tidak." },
          { t: "Mengganti <code>?</code> dengan teks yang disambung", kenapa: "Berbahaya, dan bukan sumber lambatnya." },
        ],
      },
      latihan: ["py-10-14"],
    },
    {
      title: "Satu cara menulis untuk dua database",
      topik: "SQLAlchemy, create_engine, URL, text, engine.begin",
      isi: [
        `<p>Skripmu harus jalan ke PostgreSQL di satu proyek dan ke SQL Server di proyek lain, dan pandas meminta objek SQLAlchemy. <b>SQLAlchemy</b> adalah pustaka di atas driver. Ia punya dua lapisan: <i>Core</i> untuk menjalankan SQL, dan <i>ORM</i> yang memetakan baris tabel menjadi objek Python. Untuk pipeline data, Core biasanya cukup. Di Dojo tidak ada, jadi dibaca.</p>`,
        { lang: "file", filename: "muat_sa.py", code: `import os

import pandas as pd
from sqlalchemy import URL, create_engine, text

url = URL.create(
    "postgresql+psycopg",
    username="loader",
    password=os.environ["TOKO_PG_PASSWORD"],
    host="db.kantor",
    database="toko",
)
engine = create_engine(url, pool_pre_ping=True)

with engine.begin() as conn:
    conn.execute(
        text("INSERT INTO harga (sku, harga) VALUES (:sku, :harga)"),
        [{"sku": "TK-10931", "harga": 63900}, {"sku": "TK-10812", "harga": 229900}],
    )

with engine.connect() as conn:
    df = pd.read_sql(text("SELECT * FROM harga WHERE harga > :min"), conn,
                     params={"min": 100000})` },
        `<p><code>create_engine</code> menyiapkan <b>engine</b>, pengelola koneksi. Ia belum menyambung sampai pertama kali dipakai. Alamatnya berpola <code>database+driver://nama:password@host:port/database</code>. Kalau password memuat <code>@</code> atau <code>/</code>, teks URL biasa salah dibaca; <code>URL.create</code> menerimanya apa adanya.</p>
<div class="tw"><table class="t"><tr><th>Bentuk</th><th>Akhir blok</th></tr>
<tr><td><code>engine.begin()</code></td><td>commit kalau berhasil, rollback kalau error</td></tr>
<tr><td><code>engine.connect()</code></td><td>rollback, kecuali kamu memanggil <code>conn.commit()</code></td></tr></table></div>
<p><code>text()</code> menandai teks SQL, dengan tempat kosong <code>:nama</code> di database mana pun. Memberi list berisi banyak dict berarti <code>executemany</code>. Untuk SQL Server, awalan URL-nya <code>mssql+pyodbc://</code>, dengan nama ODBC driver di bagian <code>?driver=</code>, dan <code>create_engine</code> menerima <code>fast_executemany=True</code>.</p>`,
      ],
      cek: {
        q: "Kode memakai <code>with engine.connect() as conn:</code>, menjalankan <code>INSERT</code>, lalu keluar blok tanpa error. Baris tidak ada di tabel. Kenapa?",
        opsi: [
          { t: "Belum ada <code>conn.commit()</code>", benar: true, kenapa: "connect membatalkan transaksi saat koneksi dilepas. Pakai begin, atau panggil commit." },
          { t: "text() hanya untuk SELECT", kenapa: "text dipakai untuk perintah SQL apa pun." },
          { t: "Engine belum menyambung", kenapa: "Ia menyambung saat pertama dipakai, dan INSERT tadi sudah dipakai." },
        ],
      },
      latihan: ["py-10-15"],
    },
    {
      title: "Koneksi dibuka ulang ribuan kali",
      topik: "connection pool, pool_size, pool_pre_ping",
      isi: [
        `<p>Membuka koneksi ke server itu mahal: menyambung lewat jaringan, mengenkripsi, memeriksa password. Skrip yang membuka koneksi baru untuk setiap berkas menghabiskan waktunya di situ. <b>Connection pool</b> menyimpan beberapa koneksi terbuka. Kamu meminjam satu, memakainya, lalu mengembalikannya.</p>
<p>Tiruan kecil ini memperlihatkan idenya, tanpa batas jumlah dan tanpa pemeriksaan:</p>`,
        { lang: "py", code: `import sqlite3

dibuat = 0
cadangan = []

def pinjam():
    global dibuat
    if cadangan:
        return cadangan.pop()
    dibuat += 1
    return sqlite3.connect(":memory:")

for nomor in range(100):
    conn = pinjam()
    conn.execute("SELECT 1").fetchone()
    cadangan.append(conn)

print("pekerjaan: 100, koneksi dibuat:", dibuat)`, note: "Seratus pekerjaan berurutan cukup dengan satu koneksi. Pool sungguhan juga membatasi jumlah, membatalkan transaksi yang tertinggal saat koneksi dikembalikan, dan menangani koneksi mati. Jangan menulis connection pool sendiri untuk dipakai sungguhan." },
        `<p>Engine SQLAlchemy sudah punya connection pool. Pengaturannya diberikan ke <code>create_engine</code>:</p>
<div class="tw"><table class="t"><tr><th>Argumen</th><th>Arti</th><th>Bawaan</th></tr>
<tr><td><code>pool_size</code></td><td>koneksi yang disimpan</td><td>5</td></tr>
<tr><td><code>max_overflow</code></td><td>tambahan saat ramai</td><td>10</td></tr>
<tr><td><code>pool_timeout</code></td><td>detik menunggu koneksi kosong sebelum error</td><td>30</td></tr>
<tr><td><code>pool_recycle</code></td><td>ganti koneksi yang lebih tua dari sekian detik</td><td>mati (-1)</td></tr>
<tr><td><code>pool_pre_ping</code></td><td>uji koneksi sebelum dipinjamkan</td><td>mati</td></tr></table></div>
<p>Buat engine <b>sekali</b> per program, bukan di dalam fungsi yang dipanggil berulang, karena setiap engine punya pool sendiri. <code>pool_pre_ping=True</code> menolong kalau server memutus koneksi yang lama diam atau baru dinyalakan ulang. Ia tidak menolong koneksi yang putus di tengah transaksi.</p>`,
      ],
      cek: {
        q: "Muatan malam gagal dengan koneksi putus di perintah pertama, sesudah database dinyalakan ulang sore hari. Program jalan terus sejak pagi. Pengaturan mana yang menolong?",
        opsi: [
          { t: "<code>pool_pre_ping=True</code>", benar: true, kenapa: "Koneksi mati ketahuan saat diuji, lalu diganti sebelum dipinjamkan." },
          { t: "<code>pool_size</code> yang lebih besar", kenapa: "Lebih banyak koneksi lama yang sama-sama mati." },
          { t: "<code>pool_timeout</code> yang lebih lama", kenapa: "Itu lama menunggu koneksi kosong, bukan memeriksa hidup atau matinya." },
        ],
      },
      latihan: ["py-10-16"],
    },
    {
      title: "Password-nya ditaruh di mana?",
      topik: "environment, timeout",
      isi: [
        `<p>Review kodemu menemukan <code>password="rahasia123"</code> di skrip. Begitu masuk Git, ia tersimpan di riwayat walaupun kemudian dihapus. Seperti di bab proyek, rahasia datang dari environment (atau dari layanan penyimpan rahasia milik tim), dan program berhenti dengan jelas kalau tidak ada.</p>`,
        { lang: "py", code: `import os

def ambil_wajib(nama, env):
    nilai = env.get(nama)
    if not nilai:
        raise RuntimeError("variabel " + nama + " belum diisi")
    return nilai

try:
    ambil_wajib("TOKO_SQL_PASSWORD", {})
except RuntimeError as e:
    print(e)

sambungan = {"host": "db.kantor", "user": "loader", "password": ambil_wajib("P", {"P": "contoh-saja"})}
print({k: ("***" if k == "password" else v) for k, v in sambungan.items()})`, note: "Pesan errornya menyebut nama variabel yang kurang, tanpa pernah mencetak nilai. Saat mencatat pengaturan ke log, samarkan password seperti baris terakhir. <code>env</code> dikirim sebagai argumen supaya mudah dites; program sungguhan mengirim <code>os.environ</code>." },
        `<p>Beri program akun database sendiri dengan hak secukupnya, misalnya hanya menulis ke tabel staging dan harga. Kalau passwordnya bocor, kerusakannya terbatas.</p>
<h3>Batas waktu</h3>
<p>Tanpa batas waktu, muatan bisa menggantung sampai pagi. Ada dua batas yang berbeda: lama <b>menyambung</b> dan lama <b>satu perintah</b>.</p>
<div class="tw"><table class="t"><tr><th>Driver</th><th>Menyambung</th><th>Perintah</th></tr>
<tr><td><code>psycopg</code></td><td><code>connect_timeout=10</code> (detik) di connection string</td><td><code>SET statement_timeout = '5min'</code> di sesi; bawaannya 0, tanpa batas</td></tr>
<tr><td><code>pyodbc</code></td><td><code>pyodbc.connect(..., timeout=10)</code></td><td><code>conn.timeout = 300</code>; bawaannya 0, tanpa batas</td></tr>
<tr><td><code>sqlite3</code></td><td colspan="2"><code>connect(..., timeout=5.0)</code>: lama menunggu kunci dilepas, bawaannya 5 detik</td></tr></table></div>
<p>Pilih batas dari kebiasaan: kalau muatan biasanya 40 detik, batas 5 menit memberi ruang tanpa membiarkannya menggantung semalaman.</p>`,
      ],
      cek: {
        q: "Muatan sudah tersambung, lalu satu query menunggu kunci tanpa henti. <code>connect_timeout=10</code> sudah dipasang. Kenapa tidak membantu?",
        opsi: [
          { t: "Itu hanya membatasi saat menyambung", benar: true, kenapa: "Untuk perintah yang lama, pasang statement_timeout." },
          { t: "Angkanya dalam menit, belum habis", kenapa: "Satuan connect_timeout adalah detik, bukan menit." },
          { t: "Batas waktu hanya berlaku di sqlite3", kenapa: "PostgreSQL dan SQL Server juga punya, dengan nama berbeda." },
        ],
      },
      latihan: ["py-10-17"],
    },
    {
      title: "Database sedang sibuk. Coba lagi?",
      topik: "coba ulang, backoff, OperationalError",
      isi: [
        `<p>Muatan malam kadang gagal dengan <code>database is locked</code> atau koneksi putus, lalu berhasil kalau dijalankan lagi. Itu kegagalan <b>sementara</b>, layak dicoba ulang otomatis. SKU ganda atau salah ketik nama kolom tidak akan sembuh walau dicoba seratus kali.</p>
<p>Di SQLite, kamu bisa meniru keadaan sibuk dengan dua koneksi ke berkas yang sama. Koneksi pertama sedang menulis, koneksi kedua mencoba menulis juga:</p>`,
        { lang: "py", code: `import sqlite3
import time

penulis = sqlite3.connect("toko.db")
penulis.execute("CREATE TABLE harga (sku TEXT PRIMARY KEY, harga INTEGER)")
penulis.commit()
penulis.execute("BEGIN IMMEDIATE")

pemuat = sqlite3.connect("toko.db", timeout=0)

for percobaan in range(1, 6):
    try:
        with pemuat:
            pemuat.execute("INSERT INTO harga VALUES (?, ?) ON CONFLICT (sku) DO NOTHING",
                           ("TK-10931", 63900))
        print("berhasil di percobaan", percobaan)
        break
    except sqlite3.OperationalError as e:
        print("percobaan", percobaan, "gagal:", e)
        if percobaan == 2:
            penulis.commit()
        time.sleep(0.05 * 2 ** (percobaan - 1))

penulis.close()
pemuat.close()`, note: "<code>BEGIN IMMEDIATE</code> mengambil hak tulis, dan <code>timeout=0</code> membuat koneksi kedua langsung gagal tanpa menunggu. Di percobaan kedua penulis pertama selesai, sehingga percobaan ketiga berhasil. Jedanya berlipat dua (0,05 detik, 0,1, 0,2), disebut <i>backoff</i>, supaya database yang sibuk tidak makin dibebani. Di kode sungguhan jeda dan batas percobaannya dipakai lewat decorator coba ulang yang sudah kamu buat." },
        `<p>Tiga syarat coba ulang yang aman:</p>
<ul><li><b>Ulangi seluruh transaksi</b>, bukan perintah terakhir saja. Sebelum mencoba lagi, batalkan sisanya dengan <code>rollback()</code> atau lewat blok <code>with</code>, karena perintah yang gagal belum tentu membatalkan perubahan sebelumnya.</li>
<li><b>Muatannya idempoten</b>, aman dijalankan dua kali, misalnya dengan upsert. Koneksi bisa putus tepat sesudah server menyimpan.</li>
<li><b>Hanya error tertentu, dengan batas.</b> Di PostgreSQL yang layak diulang antara lain kode <code>40001</code> (benturan antar transaksi) dan <code>40P01</code> (deadlock).</li></ul>
<p>Sesudah percobaan habis, biarkan error-nya keluar supaya penjadwal mencatat gagal.</p>`,
      ],
      cek: {
        q: "Error mana yang masuk akal dicoba ulang otomatis?",
        opsi: [
          { t: "Deadlock dengan transaksi lain", benar: true, kenapa: "Sifatnya sementara: percobaan berikutnya biasanya lolos." },
          { t: "Kolom yang tidak ada di tabel", kenapa: "Kesalahan di kode, hasilnya sama setiap kali." },
          { t: "Harga negatif yang ditolak CHECK", kenapa: "Datanya yang salah, mengulang tidak mengubahnya." },
        ],
      },
      latihan: ["py-10-18"],
    },
    {
      title: "Baris aneh harus ditolak sebelum masuk",
      topik: "dataclass, __post_init__, Pydantic",
      isi: [
        `<p>Database menolak harga negatif kalau ada <code>CHECK</code>, tetapi menolak seluruh kiriman, dan pesannya tidak menyebut baris berkas yang mana. Periksa di Python dulu: setiap baris dijadikan objek yang <b>tidak bisa dibuat</b> kalau isinya salah.</p>
<p><code>dataclass</code> (<a href="#py-08">bab class</a>) membuatkan class dari daftar kolom beserta tipenya, dan <code>frozen=True</code> membuat objeknya tidak bisa diubah sesudah dibuat. Tipe yang kamu tulis di sana tidak diperiksa saat program jalan. Pemeriksaan ditulis sendiri di metode <code>__post_init__</code>, yang dipanggil otomatis sesudah objek diisi:</p>`,
        { lang: "py", code: `import re
from dataclasses import dataclass

@dataclass(frozen=True)
class Harga:
    sku: str
    harga: int

    def __post_init__(self):
        if not re.fullmatch(r"TK-[0-9]{5}", self.sku):
            raise ValueError("sku tidak dikenal: " + self.sku)
        if not isinstance(self.harga, int) or self.harga <= 0:
            raise ValueError("harga harus bilangan bulat positif: " + str(self.harga))

sah, ditolak = [], []
for nomor, (sku, harga) in enumerate([("TK-10931", 63900), ("10931", 63900), ("TK-10812", "229900"), ("TK-10476", -5)], 1):
    try:
        sah.append(Harga(sku, harga))
    except ValueError as e:
        ditolak.append((nomor, str(e)))

print(len(sah), "sah")
for d in ditolak:
    print(d)`, note: "Satu baris sah, tiga ditolak dengan nomor dan alasannya. Daftar <code>ditolak</code> itulah yang dikirim balik ke pemasok, sementara baris yang sah tetap dimuat." },
        `<p><b>Pydantic</b> adalah pustaka pihak ketiga yang membuat pemeriksaan seperti ini dari type hint saja. Di Dojo tidak ada, jadi dibaca:</p>`,
        { lang: "file", filename: "model.py", code: `from pydantic import BaseModel, Field, ValidationError


class Harga(BaseModel):
    sku: str = Field(pattern=r"^TK-[0-9]{5}$")
    harga: int = Field(gt=0)


try:
    Harga.model_validate({"sku": "TK-10812", "harga": -5})
except ValidationError as e:
    print(e)`, note: "<code>Field(gt=0)</code> berarti harus lebih besar dari nol. <code>ValidationError</code> menyebut setiap kolom yang salah sekaligus, dengan nama kolom, alasan, dan nilai yang diterima." },
        `<p>Satu perbedaan penting: bawaannya Pydantic <b>mengubah</b> nilai yang bisa diubah, misalnya teks <code>"229900"</code> diterima sebagai bilangan 229900. Contoh <code>dataclass</code> di atas menolaknya. Kalau tidak mau ada pengubahan diam-diam, Pydantic punya mode ketat (<i>strict</i>). Kolom berlebih juga diabaikan, kecuali diatur <code>extra="forbid"</code>.</p>`,
      ],
      cek: {
        q: "<code>Harga</code> versi dataclass tanpa <code>__post_init__</code> dibuat dengan <code>harga=\"gratis\"</code>. Apa yang terjadi?",
        opsi: [
          { t: "Objeknya jadi, berisi teks itu", benar: true, kenapa: "Type hint di dataclass hanya keterangan, tidak diperiksa saat jalan." },
          { t: "TypeError karena harga harus int", kenapa: "Python tidak memeriksa type hint." },
          { t: "Teksnya diubah menjadi 0", kenapa: "dataclass tidak mengubah nilai apa pun." },
        ],
      },
      latihan: ["py-10-19"],
    },
    {
      title: "Menyatukan: muatan yang aman diulang",
      topik: "validasi, staging, transaksi, upsert",
      isi: [
        `<p>Sekarang tiket tim pembelian bisa dijawab utuh. Urutannya:</p>
<ol class="alur"><li>Baca <small>CSV</small></li><li>Periksa <small>pisahkan yang rusak</small></li><li>Urutkan <small>yang terbaru menang</small></li><li>Upsert <small>satu transaksi</small></li><li>Laporkan <small>hitung dan cek</small></li></ol>
<p>Tanggal di berkas punya dua bentuk, <code>29/09/2025</code> dan <code>2025-09-16</code>, jadi keduanya disamakan dulu sebelum dipakai mengurutkan.</p>`,
        { lang: "py", code: `import csv
import sqlite3
from contextlib import closing
from datetime import datetime

def tanggal(teks):
    bentuk = "%d/%m/%Y" if "/" in teks else "%Y-%m-%d"
    return datetime.strptime(teks, bentuk).date().isoformat()

def baca(alamat):
    sah, ditolak = [], []
    with open(alamat, encoding="utf-8", newline="") as f:
        for b in csv.DictReader(f):
            t = b["price_text"].replace("Rp", "").strip().removesuffix(",00")
            if not t:
                ditolak.append(b["row_no"])
                continue
            sah.append(("TK-" + b["sku_text"].strip()[-5:], int(t.replace(".", "").replace(",", "")),
                        tanggal(b["effective_date_text"].strip())))
    return sorted(sah, key=lambda r: r[2]), ditolak

def muat(db, baris):
    with db:
        db.executemany("""INSERT INTO harga (sku, harga, berlaku) VALUES (?, ?, ?)
            ON CONFLICT (sku) DO UPDATE SET harga = excluded.harga, berlaku = excluded.berlaku
            WHERE excluded.berlaku >= harga.berlaku""", baris)
    return db.execute("SELECT count(*), sum(harga) FROM harga").fetchone()

with closing(sqlite3.connect("toko.db")) as db:
    db.execute("CREATE TABLE IF NOT EXISTS harga (sku TEXT PRIMARY KEY, harga INTEGER CHECK (harga > 0), berlaku TEXT)")
    baris, ditolak = baca("/data/raw/supplier_price_upload.csv")
    print("sah:", len(baris), "ditolak baris:", ditolak)
    pertama = muat(db, baris)
    kedua = muat(db, baris)
    print("sesudah muat 1:", pertama)
    print("sesudah muat 2:", kedua)
    print("sama:", pertama == kedua)`, note: "60 baris sah dan baris 2 ditolak. Muatan kedua menghasilkan jumlah dan total harga yang sama persis: aman diulang. <code>WHERE excluded.berlaku &gt;= harga.berlaku</code> membuat berkas lama yang termuat belakangan tidak menimpa harga yang lebih baru. Tanggal ditulis tahun-bulan-hari, sehingga urutan teksnya sama dengan urutan waktu." },
        `<p>Di server sungguhan susunannya tetap sama: koneksi dari environment dengan batas waktu, muatan lewat tabel staging, satu transaksi, coba ulang untuk error sementara, dan angka hasil dicatat ke log. Yang berganti hanya drivernya.</p>`,
      ],
      cek: {
        q: "Apa yang membuat muatan ini menghasilkan tabel yang sama saat dijalankan dua kali?",
        opsi: [
          { t: "Upsert pada kunci SKU", benar: true, kenapa: "Baris yang sudah ada diperbarui dengan nilai yang sama, bukan ditambah." },
          { t: "Database-nya berkas, bukan memori", kenapa: "Itu hanya membuat datanya bertahan, tidak mencegah dobel." },
          { t: "executemany menyaring baris ganda", kenapa: "executemany menjalankan perintah untuk setiap baris apa adanya." },
        ],
      },
      latihan: ["py-10-20"],
    },
  ],
  perintah: [
    { kelompok: "DB-API (sqlite3)", bentuk: "conn = sqlite3.connect(alamat, timeout=5.0)\ncur = conn.cursor()\ncur.execute(sql, parameter)\nconn.commit()\nconn.rollback()\nconn.close()", arti: "Alur dasar. Tanpa commit perubahan hilang." },
    { bentuk: "cur.fetchone()\ncur.fetchmany(n)\ncur.fetchall()", arti: "Satu baris, n baris, atau semua sisanya. Habis: None atau list kosong." },
    { bentuk: "cur.executemany(sql, daftar_baris)", arti: "Satu perintah untuk banyak baris." },
    { bentuk: "execute(\"... WHERE a = ?\", (nilai,))\nexecute(\"... WHERE a = :a\", {\"a\": nilai})", arti: "Parameter. Jangan menyambung teks SQL, dan jangan memberi kutip pada tempat kosong." },
    { bentuk: "with conn:\n    ...", arti: "Commit kalau berhasil, rollback kalau error. Tidak menutup koneksi sqlite3; pakai contextlib.closing." },
    { bentuk: "INSERT INTO t (k, v) VALUES (?, ?)\nON CONFLICT (k) DO UPDATE SET v = excluded.v", arti: "Upsert. k harus unik.", lain: true },
    { kelompok: "pandas", bentuk: "pd.read_sql(sql, conn, params=(nilai,), chunksize=n)", arti: "Query menjadi DataFrame, atau urutan DataFrame kalau chunksize diisi." },
    { bentuk: "df.to_sql(\"tabel\", conn, index=False, if_exists=\"append\")", arti: "DataFrame ke tabel. replace membuang tabel lama beserta kuncinya." },
    { kelompok: "Database server (dibaca)", bentuk: "psycopg.connect(dsn)\ncur.execute(\"... = %s\", (nilai,))\ncur.copy(\"COPY t (a) FROM STDIN\")", arti: "PostgreSQL. with pada koneksi menyelesaikan transaksi dan menutupnya.", lain: true },
    { bentuk: "pyodbc.connect(connection_string, timeout=10)\ncur.fast_executemany = True", arti: "SQL Server. Tempat kosong ?, autocommit bawaannya mati.", lain: true },
    { bentuk: "engine = create_engine(url, pool_pre_ping=True)\nwith engine.begin() as conn:\n    conn.execute(text(sql), params)", arti: "SQLAlchemy. Buat engine sekali per program.", lain: true },
  ],
  tsql: [],
  summary: [
    "Semua driver DB-API punya alur yang sama: connect, cursor, execute, fetch, commit atau rollback, close.",
    "Nilai selalu dikirim sebagai parameter. Nama tabel dipilih dari daftar buatanmu sendiri.",
    "Satu muatan satu transaksi, dan upsert membuatnya aman diulang.",
    "Password datang dari environment, sambungan dan perintah diberi batas waktu, dan coba ulang hanya untuk error sementara.",
    "Periksa setiap baris sebelum dimuat, dan laporkan yang ditolak beserta alasannya.",
  ],
  drills,
};
