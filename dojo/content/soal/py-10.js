// Soal bab py-10. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
  { id: "py-10-01", kind: "order", prompt: "Susun langkah mengambil data dengan DB-API.", options: ["<code>execute</code> SQL", "<code>connect</code>", "<code>close</code>", "<code>cursor</code>", "<code>fetchall</code>", "<code>rollback</code> sebelum membaca"], answer: [1, 3, 0, 4, 2],
    why: "Koneksi dulu, lalu cursor, jalankan SQL, ambil hasil, tutup. rollback tidak diperlukan untuk membaca.", hint: "Semuanya berawal dari koneksi." },
  { id: "py-10-02", kind: "py", prompt: "Lengkapi kode supaya baris benar-benar tersimpan di berkas. Kode pemeriksa di bagian bawah membuka koneksi baru dan harus mencetak <code>1</code>.",
    start: `import sqlite3

a = sqlite3.connect("t.db")
a.execute("CREATE TABLE harga (sku TEXT)")
a.execute("INSERT INTO harga VALUES ('TK-10931')")
a.close()

b = sqlite3.connect("t.db")
print(b.execute("SELECT count(*) FROM harga").fetchone()[0])`,
    solution: `import sqlite3

a = sqlite3.connect("t.db")
a.execute("CREATE TABLE harga (sku TEXT)")
a.execute("INSERT INTO harga VALUES ('TK-10931')")
a.commit()
a.close()

b = sqlite3.connect("t.db")
print(b.execute("SELECT count(*) FROM harga").fetchone()[0])`,
    why: "Tanpa <code>commit()</code>, INSERT hilang saat koneksi ditutup, sehingga hasilnya 0.", hint: "Sisipkan satu baris sebelum close." },
  { id: "py-10-03", kind: "py", prompt: "Ambil hasil query per 4 baris dengan <code>fetchmany</code> sampai habis, dan cetak ukuran setiap potongan. Keluaran: <code>4</code>, <code>4</code>, <code>2</code>.",
    start: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE t (n INTEGER)")
db.executemany("INSERT INTO t VALUES (?)", [(i,) for i in range(10)])
cur = db.execute("SELECT n FROM t")
print(len(cur.fetchmany(4)))`,
    solution: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE t (n INTEGER)")
db.executemany("INSERT INTO t VALUES (?)", [(i,) for i in range(10)])
cur = db.execute("SELECT n FROM t")
while potong := cur.fetchmany(4):
    print(len(potong))`,
    why: "List kosong dianggap False, sehingga <code>while</code> berhenti saat hasil habis.", hint: "Ulangi selama fetchmany tidak kosong." },
  { id: "py-10-04", kind: "choice", prompt: "SQL dirakit dengan <code>\"... WHERE nama = '\" + nama + \"'\"</code>. Isian <code>x' OR '1'='1</code> menyebabkan apa?",
    options: ["Semua baris tabel ikut terambil", "Error sintaks dan tidak ada data", "Hanya baris bernama x yang terambil", "Tabelnya terhapus"], answer: 0,
    why: "Syaratnya menjadi <code>nama = 'x' OR '1'='1'</code>. Bagian kanan selalu benar, jadi semua baris lolos.", hint: "Tulis kalimat SQL lengkapnya." },
  { id: "py-10-05", kind: "py", prompt: "Fungsi <code>cari</code> rawan SQL injection dan gagal untuk nama berkutip. Perbaiki dengan parameter. Keluaran: <code>[(1,)]</code> lalu <code>[]</code>.",
    start: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE p (id INTEGER, nama TEXT)")
db.execute("INSERT INTO p VALUES (?, ?)", (1, "Toko O'Neil"))

def cari(nama):
    return db.execute("SELECT id FROM p WHERE nama = '" + nama + "'").fetchall()

print(cari("Toko O'Neil"))
print(cari("x' OR '1'='1"))`,
    solution: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE p (id INTEGER, nama TEXT)")
db.execute("INSERT INTO p VALUES (?, ?)", (1, "Toko O'Neil"))

def cari(nama):
    return db.execute("SELECT id FROM p WHERE nama = ?", (nama,)).fetchall()

print(cari("Toko O'Neil"))
print(cari("x' OR '1'='1"))`,
    why: "Dengan parameter, isian tidak pernah menjadi bagian perintah. Nama berkutip ditemukan, dan isian jahat hanya dicari sebagai nama.", hint: "Tulis ? dan kirim (nama,)." },
  { id: "py-10-06", kind: "multi", prompt: "Mana yang aman dari SQL injection?", options: ["<code>execute(\"... = ?\", (x,))</code>", "<code>execute(f\"... = '{x}'\")</code>", "<code>execute(\"... = :x\", {\"x\": x})</code>", "<code>execute(\"... = '\" + x.strip() + \"'\")</code>"], answer: [0, 2],
    why: "Hanya parameter yang memisahkan nilai dari perintah. f-string dan penyambungan menempelkan nilai, dan strip tidak membuang kutip.", hint: "Cari yang mengirim nilai terpisah." },
  { id: "py-10-07", kind: "number", prompt: "Di satu transaksi: 3 <code>INSERT</code> berhasil, <code>INSERT</code> ke-4 gagal, errornya ditangkap, lalu dipanggil <code>commit()</code>. Berapa baris tersimpan?",
    answerPy: `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE t (n INTEGER PRIMARY KEY)")
try:
    for n in (1, 2, 3, 1):
        db.execute("INSERT INTO t VALUES (?)", (n,))
except sqlite3.IntegrityError:
    pass
db.commit()
print(db.execute("SELECT count(*) FROM t").fetchone()[0])`,
    why: "Kegagalan satu perintah tidak membatalkan yang sebelumnya. commit menyimpan ketiganya, sehingga tabel setengah jadi.", hint: "Siapa yang membatalkan tiga baris pertama kalau tidak ada rollback?" },
  { id: "py-10-08", kind: "choice", prompt: "Di <code>sqlite3</code>, apa yang dilakukan <code>with conn:</code> saat blok selesai tanpa error?",
    options: ["Menutup koneksi", "Commit, koneksi tetap terbuka", "Rollback", "Commit lalu menutup"], answer: 1,
    why: "Context manager koneksi sqlite3 mengurus transaksi saja.", hint: "with di sini mengurus transaksi." },
  { id: "py-10-09", kind: "py", prompt: "Ganti perulangan dengan satu <code>executemany</code> dan cetak <code>rowcount</code>-nya. Keluaran: <code>3</code>.",
    start: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE t (sku TEXT, harga INTEGER)")
baris = [("a", 1), ("b", 2), ("c", 3)]
for b in baris:
    cur = db.execute("INSERT INTO t VALUES (?, ?)", b)
print(cur.rowcount)`,
    solution: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE t (sku TEXT, harga INTEGER)")
baris = [("a", 1), ("b", 2), ("c", 3)]
cur = db.executemany("INSERT INTO t VALUES (?, ?)", baris)
print(cur.rowcount)`,
    why: "executemany menjalankan SQL yang sama untuk setiap tuple, dan rowcount menjumlah baris yang terkena.", hint: "Argumen keduanya seluruh list." },
  { id: "py-10-10", kind: "py", prompt: "Jadikan muatan aman diulang dengan <code>ON CONFLICT</code>: harga baru menimpa yang lama. Keluaran: <code>[('a', 15), ('b', 2)]</code>.",
    start: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE t (sku TEXT PRIMARY KEY, harga INTEGER)")
SQL = "INSERT OR IGNORE INTO t VALUES (?, ?)"
db.executemany(SQL, [("a", 10), ("b", 2)])
db.executemany(SQL, [("a", 15)])
print(db.execute("SELECT * FROM t ORDER BY sku").fetchall())`,
    solution: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE t (sku TEXT PRIMARY KEY, harga INTEGER)")
SQL = "INSERT INTO t VALUES (?, ?) ON CONFLICT (sku) DO UPDATE SET harga = excluded.harga"
db.executemany(SQL, [("a", 10), ("b", 2)])
db.executemany(SQL, [("a", 15)])
print(db.execute("SELECT * FROM t ORDER BY sku").fetchall())`,
    why: "Kode awal mengabaikan baris yang bentrok, sehingga harga tetap 10. DO UPDATE dengan excluded memakai harga baru.", hint: "DO UPDATE SET harga = excluded.harga." },
  { id: "py-10-11", kind: "py", prompt: "Baca tabel per 3 baris dengan <code>pd.read_sql</code> dan <code>chunksize</code>, lalu cetak total kolom <code>n</code>. Keluaran: <code>28</code>.",
    start: `import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE t (n INTEGER)")
db.executemany("INSERT INTO t VALUES (?)", [(i,) for i in range(8)])

df = pd.read_sql("SELECT n FROM t LIMIT 3", db)
print(int(df["n"].sum()))`,
    solution: `import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE t (n INTEGER)")
db.executemany("INSERT INTO t VALUES (?)", [(i,) for i in range(8)])

total = 0
for potong in pd.read_sql("SELECT n FROM t", db, chunksize=3):
    total += int(potong["n"].sum())
print(total)`,
    why: "Dengan chunksize hasilnya diulang dengan for, satu DataFrame per potongan.", hint: "Jumlahkan sambil mengulang." },
  { id: "py-10-12", kind: "match", prompt: "Pilih <code>if_exists</code> untuk setiap kebutuhan.", rows: ["Menambah transaksi hari ini ke tabel yang ada", "Mengisi ulang tabel tanpa membuang kuncinya", "Membuat ulang tabel staging tiap jalan", "Gagal kalau tabel ternyata sudah ada"],
    choices: ["<code>append</code>", "<code>delete_rows</code>", "<code>replace</code>", "<code>fail</code>"], answer: [0, 1, 2, 3],
    why: "append menambah, delete_rows mengosongkan lalu mengisi, replace membuang tabelnya, dan fail menolak.", hint: "Mana yang membuang struktur tabel?" },
  { id: "py-10-13", kind: "choice", prompt: "Di psycopg 3, mana bentuk yang benar untuk mencari harga di atas 100000?",
    options: ["<code>execute(\"... &gt; %s\", (100000,))</code>", "<code>execute(\"... &gt; %d\", (100000,))</code>", "<code>execute(\"... &gt; '%s'\", (100000,))</code>", "<code>execute(\"... &gt; %s\" % 100000)</code>"], answer: 0,
    why: "Tempat kosongnya selalu %s tanpa kutip, nilai dikirim sebagai argumen kedua. Bentuk dengan % menempelkan nilai ke SQL.", hint: "Satu huruf untuk semua jenis." },
  { id: "py-10-14", kind: "yesno", prompt: "Koneksi pyodbc ke SQL Server dengan ODBC Driver 18.", statements: ["Enkripsi sambungan aktif secara bawaan.", "<code>TrustServerCertificate=yes</code> membuat sertifikat server tetap diperiksa.", "<code>fast_executemany</code> aktif secara bawaan."], answer: [true, false, false],
    why: "Driver 18 memakai Encrypt=yes secara bawaan. TrustServerCertificate=yes justru melewati pemeriksaan. fast_executemany harus dinyalakan sendiri.", hint: "Dua pernyataan salah." },
  { id: "py-10-15", kind: "choice", prompt: "Password database berisi <code>@</code>. Cara paling aman membuat URL SQLAlchemy?",
    options: ["<code>URL.create(...)</code> dengan <code>password=</code>", "Menyambung teks URL dengan <code>+</code>", "Mengganti password dengan yang lebih pendek", "Memberi kutip di sekitar password dalam URL"], answer: 0,
    why: "URL.create menerima karakter khusus apa adanya. Di teks URL, karakter itu harus disandikan.", hint: "Ada fungsi pembuat URL." },
  { id: "py-10-16", kind: "choice", prompt: "Fungsi <code>muat(berkas)</code> memanggil <code>create_engine</code> di dalamnya dan dipanggil 200 kali. Apa masalahnya?",
    options: ["200 pool dibuat, koneksi tidak dipakai ulang", "Engine kedua ditolak", "Tabel dibuat 200 kali", "Parameter tidak bisa dipakai"], answer: 0,
    why: "Setiap engine punya pool sendiri. Buat sekali, lalu kirim sebagai argumen.", hint: "Di mana pool disimpan?" },
  { id: "py-10-17", kind: "match", prompt: "Pasangkan kejadian dengan pengaturannya.", rows: ["Server tidak menjawab saat menyambung ke PostgreSQL", "Satu query PostgreSQL berjalan berjam-jam", "SQLite menunggu kunci dilepas", "Semua koneksi pool sedang dipinjam"],
    choices: ["<code>connect_timeout</code>", "<code>statement_timeout</code>", "<code>sqlite3.connect(timeout=)</code>", "<code>pool_timeout</code>"], answer: [0, 1, 2, 3],
    why: "Masing-masing membatasi penantian yang berbeda.", hint: "Menyambung, menjalankan, menunggu kunci, menunggu pinjaman." },
  { id: "py-10-18", kind: "multi", prompt: "Apa syarat coba ulang otomatis yang aman untuk muatan?", options: ["Mengulang seluruh transaksi", "Muatan menghasilkan hal yang sama kalau dijalankan dua kali", "Mencoba tanpa batas sampai berhasil", "Hanya untuk error yang sifatnya sementara", "Menghapus tabel sebelum setiap percobaan di luar transaksi"], answer: [0, 1, 3],
    why: "Percobaan tanpa batas menutupi kerusakan permanen, dan menghapus di luar transaksi bisa meninggalkan tabel kosong.", hint: "Tiga benar." },
  { id: "py-10-19", kind: "py", prompt: "Tambahkan <code>__post_init__</code> yang memunculkan <code>ValueError(\"qty\")</code> kalau <code>qty</code> kurang dari 1. Keluaran: <code>ditolak qty</code>.",
    start: `from dataclasses import dataclass

@dataclass(frozen=True)
class Item:
    sku: str
    qty: int

try:
    Item("TK-10931", 0)
    print("diterima")
except ValueError as e:
    print("ditolak", e)`,
    solution: `from dataclasses import dataclass

@dataclass(frozen=True)
class Item:
    sku: str
    qty: int

    def __post_init__(self):
        if self.qty < 1:
            raise ValueError("qty")

try:
    Item("TK-10931", 0)
    print("diterima")
except ValueError as e:
    print("ditolak", e)`,
    why: "__post_init__ dipanggil sesudah objek diisi, jadi tempat yang tepat untuk menolak isi yang salah.", hint: "Metode itu menerima self saja." },
  { id: "py-10-20", kind: "explain", level: "wawancara", prompt: "Pewawancara bertanya: <i>\"How do you load a daily file into a database from Python so that it is safe to rerun?\"</i> (Artinya: Bagaimana kamu memuat berkas harian ke database dari Python supaya aman dijalankan ulang?) Jawab dalam 5–8 kalimat.",
    model: "Saya periksa setiap baris dulu dan menyimpan yang ditolak beserta alasannya. Baris yang sah saya muat ke tabel staging dengan parameter, bukan teks yang disambung, memakai cara cepat seperti COPY atau fast_executemany kalau datanya besar. Dari staging saya upsert ke tabel tujuan berdasarkan kunci bisnis, dalam satu transaksi, sehingga gagal di tengah tidak meninggalkan setengah data dan menjalankan ulang tidak menggandakan. Kalau berkas lama bisa datang belakangan, upsert hanya menimpa kalau tanggalnya lebih baru. Password diambil dari environment, sambungan dan query diberi batas waktu, dan error sementara seperti deadlock dicoba ulang untuk seluruh transaksi dengan jeda yang membesar. Jumlah dibaca, ditolak, dan dimuat dicatat ke log.",
    why: "Jawaban yang baik menyebut idempoten lewat kunci dan upsert, transaksi, parameter, validasi, dan penanganan kegagalan.", hint: "Ikuti data dari berkas sampai tabel." },
  { id: "py-10-21", kind: "multi", level: "wawancara", prompt: "Review kode muatan menemukan: password di dalam berkas, SQL disambung dengan f-string, <code>commit()</code> sesudah setiap baris, tanpa batas waktu. Perbaikan mana yang tepat?",
    options: ["Password dibaca dari environment", "Nilai dikirim sebagai parameter", "Satu transaksi untuk satu muatan", "Menambah <code>print</code> sesudah setiap baris", "Mengganti semua <code>execute</code> dengan <code>fetchall</code>"], answer: [0, 1, 2],
    why: "Ketiganya menutup risiko nyata. Batas waktu juga perlu ditambahkan. print per baris dan fetchall tidak memperbaiki apa pun.", hint: "Cocokkan satu perbaikan dengan satu temuan." },
  { id: "py-10-22", kind: "choice", level: "wawancara", prompt: "Koneksi putus tepat saat <code>commit</code>. Kamu tidak tahu apakah server sudah menyimpan. Rancangan mana yang membuat hal itu tidak berbahaya?",
    options: ["Muatan idempoten, lalu dijalankan ulang", "Menganggap gagal dan menyisipkan lagi dengan INSERT biasa", "Menganggap berhasil dan lanjut", "Memperbesar pool"], answer: 0,
    why: "Kalau menjalankan ulang menghasilkan hal yang sama, tidak penting apakah percobaan pertama sempat tersimpan.", hint: "Apa sifat upsert?" },
];
