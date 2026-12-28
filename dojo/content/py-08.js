// Python di kode produksi. Kasus: pemuat pesanan TokoKita yang mulai berantakan.
// Semua contoh Python dijalankan oleh pemeriksa. Pesan mypy dikutip dari dokumentasi mypy (tidak dijalankan).
// Catatan sumber: docs/riset/2026-12-28-sumber-py-08.md.
import { drills } from "./soal/py-08.js";

const ITEMS = "/data/app/order_items.csv";

export default {
  id: "py-08",
  part: "python",
  title: "Python di kode produksi: class, generator, decorator, type hint",
  topik: "class, property, pewarisan, komposisi, iterator, generator, yield, batched, context manager, closure, decorator, dataclass, Enum, type hint, mypy, Protocol",
  lead: "Skrip pemuat pesanan TokoKita tumbuh menjadi puluhan fungsi yang saling mengoper folder, tanggal, dan koneksi. Di bab ini kamu merapikannya satu masalah demi satu masalah, dengan alat yang dipakai di kode tim data.",
  minutes: 180,
  goals: [
    "Membuat class untuk hal yang dipakai bersama, dengan <code>__init__</code>, metode, atribut, dan <code>property</code>.",
    "Memilih antara pewarisan dan komposisi.",
    "Menulis generator dengan <code>yield</code> dan membuktikan hemat memorinya dengan <code>tracemalloc</code>.",
    "Memuat data per 500 baris dengan <code>itertools.batched</code>.",
    "Membuat context manager dan decorator sendiri, misalnya untuk coba ulang.",
    "Menyatakan bentuk data dengan <code>dataclass</code> dan <code>Enum</code>, lalu menulis type hint yang bisa diperiksa mypy.",
    "Menukar sumber data saat menguji dengan <code>Protocol</code>.",
    "Mengenali kapan fungsi biasa sudah cukup.",
  ],
  terms: [
    { term: "property", def: "Metode yang dibaca seperti atribut, tanpa tanda kurung. Nilainya dihitung saat dibaca." },
    { term: "pewarisan", def: "Class baru yang mengambil isi class lain lalu menambah atau mengganti sebagian. Disebut juga inheritance." },
    { term: "komposisi", def: "Objek yang menyimpan objek lain sebagai atribut dan menyuruhnya bekerja. Disebut juga composition." },
    { term: "iterator", def: "Objek yang memberi nilai satu per satu lewat <code>next()</code>, lalu memunculkan StopIteration kalau habis." },
    { term: "generator", def: "Iterator yang dibuat dari fungsi ber-<code>yield</code>. Nilainya dibuat satu per satu saat diminta." },
    { term: "closure", def: "Fungsi di dalam fungsi yang tetap mengingat variabel fungsi luarnya sesudah fungsi luar selesai." },
    { term: "decorator", def: "Fungsi yang menerima sebuah fungsi dan mengembalikan penggantinya, dipasang dengan <code>@nama</code>." },
    { term: "type hint", def: "Keterangan tipe di kode, misalnya <code>def f(x: int) -> str</code>. Python tidak memaksakannya saat berjalan." },
    { term: "protocol", def: "Daftar metode yang harus dimiliki sebuah objek, tanpa mewajibkannya mewarisi class tertentu." },
    { term: "enum", def: "Tipe dengan daftar pilihan tetap, misalnya status pesanan." },
  ],
  introduces: ["py:yield", "py:import sqlite3", "py:import tracemalloc", "py:import itertools", "py:import time", "py:import functools", "py:import dataclasses", "py:import enum", "py:import typing", "py:import abc"],
  sections: [
    {
      title: "Setiap fungsi mengoper folder dan koneksi yang sama",
      topik: "class, __init__, self, atribut, metode",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Senior data engineer, code review</b><p>This works, but every function takes the same three arguments. Can you group what belongs together?</p></blockquote>
<p><i>Group what belongs together</i> berarti: kumpulkan yang memang satu kesatuan. Kode pemuatmu sekarang kira-kira begini: <code>muat_pesanan(conn, folder, tanggal)</code>, <code>hitung_total(conn, folder, tanggal)</code>, <code>lapor(conn, folder, tanggal)</code>. Tambah satu pengaturan, dan semua fungsi ikut berubah.</p>
<p>Di <a href="#py-07">bab kode rapi</a> kamu memakai <b>class</b> untuk mengumpulkan pengaturan. Sekarang class itu juga memegang sesuatu yang dibuka sekali dan dipakai berkali-kali: koneksi database. <code>sqlite3</code> adalah database kecil yang ikut dalam Python. Di sini cukup empat perintah: <code>connect</code> membuka, <code>execute</code> menjalankan SQL, <code>fetchone</code> mengambil satu baris hasil, <code>close</code> menutup. <code>":memory:"</code> berarti database hanya di memori.</p>`,
        { lang: "py", code: `import sqlite3

class Pemuat:
    """Pengaturan dan koneksi yang dipakai bersama selama satu kali jalan."""

    def __init__(self, tanggal, alamat_db=":memory:"):
        self.tanggal = tanggal
        self.conn = sqlite3.connect(alamat_db)
        self.conn.execute("CREATE TABLE pesanan (order_id INTEGER, ongkir INTEGER)")

    def simpan(self, order_id, ongkir):
        self.conn.execute("INSERT INTO pesanan VALUES (?, ?)", (order_id, ongkir))

    def total_ongkir(self):
        return self.conn.execute("SELECT sum(ongkir) FROM pesanan").fetchone()[0]

    def tutup(self):
        self.conn.close()

p = Pemuat("2024-09-21")
p.simpan(104487, 12000)
p.simpan(104488, 9000)
print(p.tanggal, p.total_ongkir())
p.tutup()`, note: "Ongkir dua pesanan pertama dari delapan pesanan Sabtu: 12.000 + 9.000." },
        `<p>Bacalah dari bawah: <code>Pemuat("2024-09-21")</code> membuat <b>objek</b>. Python memanggil <code>__init__</code> otomatis, dan <code>self</code> adalah objek yang sedang dibuat. <code>self.conn = ...</code> menyimpan <b>atribut</b>, data milik objek itu. Fungsi di dalam class disebut <b>metode</b>. <code>p.simpan(104487, 12000)</code> sama dengan <code>Pemuat.simpan(p, 104487, 12000)</code>, jadi <code>self</code> diisi <code>p</code>.</p>
<p>Koneksi dibuat sekali di <code>__init__</code> dan dipakai semua metode, tanpa dioper. Tanda <code>?</code> diisi dari tuple di argumen kedua, bukan dirangkai sendiri ke dalam teks SQL.</p>
<aside class="jebak"><p>Lupa <code>self.</code> di dalam metode (<code>conn.execute(...)</code>) memunculkan <code>NameError</code>: nama itu hanya ada sebagai atribut objek.</p></aside>`,
      ],
      cek: {
        q: "Ada dua objek, <code>a = Pemuat(\"2024-09-21\")</code> dan <code>b = Pemuat(\"2024-09-22\")</code>. Kamu memanggil <code>a.simpan(1, 5000)</code>. Apa isi database <code>b</code>?",
        opsi: [
          { t: "Kosong", benar: true, kenapa: "Setiap objek menjalankan <code>__init__</code> sendiri, jadi punya koneksi dan tabel sendiri." },
          { t: "Berisi satu baris yang sama", kenapa: "Metode bekerja pada <code>self</code>, yaitu <code>a</code>, bukan pada semua objek." },
          { t: "Error, karena <code>b</code> belum diberi data", kenapa: "Tabelnya sudah dibuat di <code>__init__</code>; isinya saja yang belum ada." },
        ],
      },
      latihan: ["py-08-01", "py-08-02"],
    },
    {
      title: "Dua nilai yang harus selalu cocok",
      topik: "property",
      isi: [
        `<p>Objek pesananmu menyimpan <code>barang</code>, <code>ongkir</code>, dan <code>total</code>. Suatu hari ongkir diubah dan <code>total</code> lupa dihitung ulang. Nilai yang bisa dihitung dari nilai lain lebih aman tidak disimpan.</p>`,
        { lang: "py", code: `class Pesanan:
    def __init__(self, barang, ongkir):
        self.barang = barang
        self.ongkir = ongkir

    @property
    def total(self):
        return self.barang + self.ongkir

p = Pesanan(314500, 9000)
print(p.total)
p.ongkir = 0
print(p.total)`, note: "Angka pesanan 104488. <code>p.total</code> dibaca tanpa kurung, tetapi dihitung setiap kali." },
        `<p><code>@property</code> mengubah metode menjadi atribut baca-saja. Tanpa bagian kedua yang disebut <i>setter</i>, menulisinya gagal:</p>`,
        { lang: "py", code: `class Pesanan:
    def __init__(self, barang, ongkir):
        self.barang = barang
        self.ongkir = ongkir

    @property
    def total(self):
        return self.barang + self.ongkir

p = Pesanan(314500, 9000)
p.total = 1`, galat: "AttributeError" },
        `<p>Setter berguna untuk menolak nilai yang tidak masuk akal:</p>`,
        { lang: "py", code: `class Pesanan:
    def __init__(self, ongkir):
        self.ongkir = ongkir          # lewat setter di bawah

    @property
    def ongkir(self):
        return self._ongkir

    @ongkir.setter
    def ongkir(self, nilai):
        if nilai < 0:
            raise ValueError("ongkir negatif")
        self._ongkir = nilai

p = Pesanan(9000)
try:
    p.ongkir = -1
except ValueError as e:
    print("ditolak:", e)
print(p.ongkir)`, note: "Garis bawah di <code>_ongkir</code> hanya kesepakatan: jangan disentuh dari luar class." },
        `<aside class="tips"><p>Pakai property untuk perhitungan murah. Yang membaca <code>p.total</code> tidak menduga ada query database di belakangnya; untuk itu pakai metode, misalnya <code>p.muat_total()</code>.</p></aside>`,
      ],
      cek: {
        q: "Kamu menulis <code>p.total()</code> padahal <code>total</code> adalah property yang mengembalikan angka. Apa yang terjadi?",
        opsi: [
          { t: "Error: angka tidak bisa dipanggil", benar: true, kenapa: "<code>p.total</code> sudah menghasilkan angka, lalu <code>()</code> mencoba memanggil angka itu (TypeError)." },
          { t: "Sama saja dengan <code>p.total</code>", kenapa: "Kurung memanggil nilai yang didapat dari property, dan angka bukan fungsi." },
          { t: "Total dihitung dua kali", kenapa: "Perhitungannya sekali, lalu pemanggilan angka itu gagal." },
        ],
      },
      latihan: ["py-08-03"],
    },
    {
      title: "Sumber CSV dan sumber JSON: hampir sama",
      topik: "pewarisan, komposisi",
      isi: [
        `<p>Pesanan datang dari CSV, koreksi dari daftar JSON. Keduanya perlu dihitung jumlah barisnya dengan cara yang sama, hanya cara membacanya berbeda. <b>Pewarisan</b> (<i>inheritance</i>) menulis bagian yang sama sekali saja:</p>`,
        { lang: "py", code: `import csv, io, json

class Sumber:
    def baris(self):
        raise NotImplementedError

    def jumlah(self):
        return len(self.baris())

class SumberCsv(Sumber):
    def __init__(self, teks):
        self.teks = teks

    def baris(self):
        return list(csv.DictReader(io.StringIO(self.teks)))

class SumberJson(Sumber):
    def __init__(self, teks):
        self.teks = teks

    def baris(self):
        return json.loads(self.teks)

a = SumberCsv("order_id,ongkir\\n104487,12000\\n104488,9000\\n")
b = SumberJson('[{"order_id": 104489, "ongkir": 15000}]')
print(a.jumlah(), b.jumlah())
print(isinstance(a, Sumber))`, note: "<code>class SumberCsv(Sumber)</code> berarti SumberCsv mewarisi Sumber. <code>jumlah()</code> ditulis sekali dan memanggil <code>baris()</code> milik class anak." },
        `<p>Kalau anak menulis <code>__init__</code> sendiri padahal induknya juga punya, panggil dulu punya induk dengan <code>super().__init__(...)</code>, supaya atribut induk ikut terisi.</p>
<h3>Atau cukup "punya"</h3>
<p>Pemuat butuh sumber. Apakah <code>Pemuat</code> sebaiknya mewarisi <code>SumberCsv</code>? Tidak: pemuat <i>bukan</i> sebuah sumber, ia <i>memakai</i> sumber. Menyimpan objek lain sebagai atribut disebut <b>komposisi</b>:</p>`,
        { lang: "py", code: `class Sumber:
    def __init__(self, baris):
        self.isi = baris

    def baris(self):
        return self.isi

class Pemuat:
    def __init__(self, sumber):
        self.sumber = sumber

    def total_ongkir(self):
        return sum(b["ongkir"] for b in self.sumber.baris())

p = Pemuat(Sumber([{"ongkir": 12000}, {"ongkir": 9000}]))
print(p.total_ongkir())`, note: "Sumbernya bisa diganti tanpa menyentuh <code>Pemuat</code>." },
        `<div class="tw"><table class="t"><tr><th>Tanya</th><th>Pakai</th></tr>
<tr><td>Apakah B <i>adalah</i> sejenis A, dan bisa dipakai di mana A dipakai?</td><td>pewarisan</td></tr>
<tr><td>Apakah B hanya <i>memakai</i> A untuk bekerja?</td><td>komposisi</td></tr></table></div>
<p>Saat ragu, komposisi lebih aman: mengganti satu bagian tidak mengubah urutan pewarisan class. Pewarisan dua atau tiga tingkat membuat pembaca harus membuka banyak berkas untuk tahu metode mana yang jalan.</p>`,
      ],
      cek: {
        q: "Class <code>Laporan</code> butuh mengirim email, dan kamu punya class <code>PengirimEmail</code>. Mana yang lebih tepat?",
        opsi: [
          { t: "<code>Laporan</code> menyimpan pengirim sebagai atribut", benar: true, kenapa: "Laporan memakai pengirim; saat diuji pengirimnya bisa diganti yang palsu." },
          { t: "<code>Laporan(PengirimEmail)</code> mewarisinya", kenapa: "Laporan bukan sejenis pengirim email, dan urutan pewarisannya jadi sulit diubah." },
          { t: "Salin isi <code>PengirimEmail</code> ke <code>Laporan</code>", kenapa: "Kode kembar harus diperbaiki di dua tempat." },
        ],
      },
      latihan: ["py-08-04"],
    },
    {
      title: "for itu sebenarnya apa?",
      topik: "iterator, next, StopIteration",
      isi: [
        `<p>Sebelum membuat sumber yang hemat memori, lihat apa yang dikerjakan <code>for</code>. Ia meminta <b>iterator</b> dari sebuah koleksi dengan <code>iter()</code>, lalu memanggil <code>next()</code> berulang-ulang sampai muncul <code>StopIteration</code>.</p>`,
        { lang: "py", code: `status = ["completed", "returned", "cancelled"]
it = iter(status)
print(next(it))
print(next(it))
print(next(it))
print(next(it, "habis"))`, note: "<code>next(it, bawaan)</code> memberi nilai bawaan kalau sudah habis; tanpa itu muncul <code>StopIteration</code>." },
        `<p>Iterator punya satu sifat yang penting: ia <b>hanya sekali jalan</b>. Kalau sudah habis, ia tetap habis.</p>`,
        { lang: "py", code: `angka = iter([104487, 104488])
print(list(angka))
print(list(angka))`, note: "Baris kedua list kosong, tanpa error. Ini sumber bug sunyi: hitungan kedua menghasilkan nol." },
        `<p>Berkas yang dibuka juga iterator: <code>for baris in f</code> membaca satu baris setiap putaran, tanpa memuat seluruh berkas. List, sebaliknya, bisa diulang berkali-kali karena setiap <code>for</code> meminta iterator baru.</p>
<p>Class-mu sendiri bisa dibuat bisa diputar dengan metode <code>__iter__</code>, tetapi cara yang paling ringkas ada di halaman berikutnya.</p>`,
      ],
      cek: {
        q: "<code>baris = open(\"/data/app/orders.csv\")</code>. Kamu menghitung <code>sum(1 for _ in baris)</code> dua kali berturut-turut. Hasil kedua?",
        opsi: [
          { t: "0", benar: true, kenapa: "Berkas sudah terbaca sampai akhir; iteratornya habis." },
          { t: "Sama dengan yang pertama", kenapa: "Berkas tidak otomatis kembali ke awal." },
          { t: "Error <code>StopIteration</code>", kenapa: "<code>for</code> menangkap StopIteration diam-diam, jadi hasilnya nol." },
        ],
      },
      latihan: ["py-08-05"],
    },
    {
      title: "Berkas yang tidak muat: berikan satu per satu",
      topik: "generator, yield",
      isi: [
        `<p>Fungsi biasa membaca semua baris ke list lalu mengembalikannya. Untuk berkas besar, list itu yang memenuhi memori. Dengan <code>yield</code>, fungsi memberikan satu nilai lalu <b>berhenti sebentar</b>, dan lanjut saat diminta lagi.</p>`,
        { lang: "py", code: `def baca_status():
    print("mulai")
    yield "completed"
    print("lanjut")
    yield "returned"
    print("selesai")

g = baca_status()
print("dibuat")
print(next(g))
print(next(g))
print(next(g, "habis"))`, tebak: "Kata apa yang tercetak lebih dulu: mulai atau dibuat?", note: "<b>dibuat</b> lebih dulu. Memanggil fungsi ber-<code>yield</code> tidak menjalankan isinya; ia hanya membuat <b>generator</b>. Isinya jalan saat <code>next</code> pertama, sampai <code>yield</code>, lalu berhenti." },
        `<p>Generator adalah iterator, jadi langsung bisa dipakai di <code>for</code>, <code>sum</code>, atau <code>max</code>. Bentuk untuk membaca CSV:</p>`,
        { lang: "py", code: `import csv

def baca_baris(path):
    with open(path, newline="") as f:
        for baris in csv.DictReader(f):
            yield baris

def hanya_batal(baris):
    for b in baris:
        if b["status"] == "cancelled":
            yield b

batal = hanya_batal(baca_baris("/data/app/orders.csv"))
print(sum(1 for _ in batal))`, note: "747 pesanan batal. Dua generator disambung seperti pipa di terminal: baris mengalir satu per satu, tidak ada list besar." },
        `<p>Kalau isinya cuma meneruskan iterator lain, tulis <code>yield from</code>. Versi pendek tanpa <code>def</code> juga ada: <code>(x for x in data if x)</code> dengan kurung biasa adalah <i>generator expression</i>.</p>
<aside class="jebak"><p>Generator sekali jalan. Kalau hasilnya perlu dipakai dua kali, simpan dalam list (dan terima biaya memorinya) atau panggil fungsinya lagi.</p></aside>`,
      ],
      cek: {
        q: "Apa yang dicetak <code>print(baca_baris(\"/data/app/orders.csv\"))</code>?",
        opsi: [
          { t: "Keterangan bahwa itu objek generator", benar: true, kenapa: "Belum ada yang diminta, jadi belum ada baris yang dibaca." },
          { t: "Semua baris berkas", kenapa: "Itu baru terjadi kalau diubah menjadi list, misalnya <code>list(...)</code>." },
          { t: "Baris pertama saja", kenapa: "Baris pertama keluar lewat <code>next()</code> atau <code>for</code>." },
        ],
      },
      latihan: ["py-08-06", "py-08-07"],
    },
    {
      title: "Benarkah lebih hemat? Ukur",
      topik: "tracemalloc",
      isi: [
        `<p>Klaim "hemat memori" harus bisa dibuktikan. Modul <code>tracemalloc</code> mencatat memori yang dipakai objek Python. <code>start()</code> mulai mencatat, <code>get_traced_memory()</code> memberi pasangan (pemakaian sekarang, puncak) dalam byte, <code>stop()</code> berhenti.</p>
<p>Data: <code>order_items.csv</code> dengan 28.495 baris. Kita menjumlah <code>qty</code> dua cara.</p>`,
        { lang: "py", code: `import csv
import tracemalloc

def semua(path):
    with open(path, newline="") as f:
        return list(csv.DictReader(f))

def satu_satu(path):
    with open(path, newline="") as f:
        yield from csv.DictReader(f)

def ukur(nama, sumber):
    tracemalloc.start()
    total = sum(int(b["qty"]) for b in sumber("${ITEMS}"))
    _, puncak = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    print(nama, total, round(puncak / 1_000_000, 1), "MB")

ukur("list", semua)
ukur("generator", satu_satu)`, note: "Totalnya sama: 41.206. Puncak memorinya berbeda puluhan kali. Angka MB bisa sedikit berbeda di komputermu." },
        `<p>Puncak generator hampir tidak bergantung pada jumlah baris: yang hidup cuma satu baris dan jumlah sementaranya. List tumbuh mengikuti berkas, jadi berkas seratus kali lebih besar butuh memori sekitar seratus kali lebih besar.</p>
<div class="tw"><table class="t"><tr><th>Pakai list kalau</th><th>Pakai generator kalau</th></tr>
<tr><td>datanya kecil, dipakai berulang, atau perlu diurutkan</td><td>datanya besar, dibaca sekali, atau bisa berhenti di tengah</td></tr></table></div>
<p>Mengurutkan, <code>len()</code>, dan akses nomor ke-500 memaksa semua data hadir, jadi generator tidak menolong untuk itu.</p>`,
      ],
      cek: {
        q: "Kamu memakai generator, tetapi lalu menulis <code>rows = sorted(baca_baris(path), key=...)</code>. Apa akibatnya pada memori?",
        opsi: [
          { t: "Semua baris tetap dimuat", benar: true, kenapa: "<code>sorted</code> harus mengumpulkan seluruh nilai sebelum bisa mengurutkan." },
          { t: "Tetap hemat karena sumbernya generator", kenapa: "Hasil <code>sorted</code> adalah list berisi semua baris." },
          { t: "Error, generator tidak bisa diurutkan", kenapa: "<code>sorted</code> menerima iterator apa pun." },
        ],
      },
      latihan: ["py-08-08"],
    },
    {
      title: "Muat per 500 baris",
      topik: "itertools.batched",
      isi: [
        `<p>Pipeline biasanya memuat database per kelompok, misalnya 500 baris lalu disimpan, bukan satu baris per kiriman. Kalau seluruh berkas dijadikan satu kiriman, memorinya penuh lagi. Jalan tengahnya: potong aliran menjadi kelompok. Di <a href="#py-03">bab fungsi</a> kamu memotong list dengan slicing. Untuk generator, yang tidak bisa dipotong, ada <code>itertools.batched</code> (sejak Python 3.12):</p>`,
        { lang: "py", code: `from itertools import batched

nomor = range(104487, 104495)
for kelompok in batched(nomor, 3):
    print(kelompok)`, note: "Delapan nomor menjadi kelompok tuple berisi 3, 3, dan 2. Kelompok terakhir boleh lebih kecil." },
        `<p>Sekarang pada berkas item: baca bertahap, masukkan per 500 ke sqlite3.</p>`,
        { lang: "py", code: `import csv, sqlite3
from itertools import batched

def baca(path):
    with open(path, newline="") as f:
        for b in csv.DictReader(f):
            yield (b["order_id"], b["qty"])

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE item (order_id INTEGER, qty INTEGER)")
kiriman = 0
for kelompok in batched(baca("${ITEMS}"), 500):
    conn.executemany("INSERT INTO item VALUES (?, ?)", kelompok)
    conn.commit()
    kiriman += 1
print(kiriman, "kiriman")
print(conn.execute("SELECT count(*), sum(qty) FROM item").fetchone())
conn.close()`, note: "28.495 baris menjadi 57 kiriman: 56 berisi 500 dan satu berisi 495. <code>executemany</code> menjalankan satu perintah untuk setiap baris di kelompok, dan <code>commit</code> menyimpan permanen." },
        `<p>Sesudah <code>commit</code> per kelompok, kegagalan di kiriman ke-40 menyisakan 39 kiriman pertama di tabel. Itu pilihan: pakai satu <code>commit</code> di akhir kalau pemuatan harus semua atau tidak sama sekali. <code>batched(..., strict=True)</code> (sejak 3.13) menolak kalau kelompok terakhir tidak penuh, jarang cocok untuk berkas.</p>`,
      ],
      cek: {
        q: "<code>batched(range(1001), 500)</code> menghasilkan berapa kelompok, dan berapa isi yang terakhir?",
        opsi: [
          { t: "3 kelompok, terakhir 1", benar: true, kenapa: "500, 500, dan sisa 1." },
          { t: "2 kelompok, sisa dibuang", kenapa: "Sisa tidak dibuang; ia menjadi kelompok terakhir yang lebih kecil." },
          { t: "3 kelompok, semuanya 500", kenapa: "Tidak ada baris tambahan untuk mengisi kelompok terakhir." },
        ],
      },
      latihan: ["py-08-09"],
    },
    {
      title: "Koneksi yang selalu harus ditutup",
      topik: "context manager, __enter__, __exit__",
      isi: [
        `<p>Di <a href="#py-04">bab berkas</a>, <code>with</code> menutup berkas walau ada error. Objek <code>Pemuat</code> punya <code>tutup()</code>, tetapi kalau baris di tengahnya gagal, <code>tutup()</code> terlewat. Objek yang punya dua metode khusus ini disebut <b>context manager</b>. Beri class-mu dua metode itu: <code>__enter__</code> (saat masuk blok) dan <code>__exit__</code> (saat keluar, apa pun yang terjadi).</p>`,
        { lang: "py", code: `class Sambungan:
    def __enter__(self):
        print("buka")
        return self

    def __exit__(self, jenis, nilai, jejak):
        print("tutup, error:", jenis.__name__ if jenis else None)
        return False

try:
    with Sambungan() as s:
        print("bekerja")
        raise ValueError("baris rusak")
except ValueError as e:
    print("di luar:", e)`, note: "Urutannya: buka, bekerja, tutup, lalu error diteruskan ke luar. Nilai yang dikembalikan <code>__enter__</code> menjadi <code>s</code>." },
        `<p><code>__exit__</code> menerima tiga hal tentang error: jenisnya, objeknya, dan jejaknya, atau tiga <code>None</code> kalau tidak ada. Mengembalikan <code>False</code> (atau tidak mengembalikan apa pun) meneruskan error. Mengembalikan <code>True</code> <b>menelan</b> error, jadi jangan lakukan tanpa alasan jelas.</p>
<p>Satu jebakan nyata: <code>with conn:</code> pada koneksi <code>sqlite3</code> mengurus <i>transaksi</i> (commit atau rollback), bukan menutup koneksinya.</p>`,
        { lang: "py", code: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE t (x INTEGER)")
with conn:
    conn.execute("INSERT INTO t VALUES (1)")
print(conn.execute("SELECT count(*) FROM t").fetchone()[0])
conn.close()`, note: "Query sesudah blok masih jalan, artinya koneksi belum tertutup. <code>close()</code> ditulis sendiri." },
      ],
      cek: {
        q: "<code>__exit__</code>-mu mengakhiri dengan <code>return True</code>. Di dalam blok <code>with</code> muncul <code>KeyError</code>. Apa yang terjadi?",
        opsi: [
          { t: "Error ditelan, program lanjut sesudah blok", benar: true, kenapa: "True berarti error sudah ditangani. Pemanggil tidak pernah tahu." },
          { t: "Error diteruskan ke pemanggil", kenapa: "Itu perilaku <code>False</code> atau tanpa return." },
          { t: "Blok diulang dari awal", kenapa: "<code>with</code> tidak mengulang apa pun." },
        ],
      },
      latihan: ["py-08-10"],
    },
    {
      title: "Cara pendek membuat context manager",
      topik: "contextmanager",
      isi: [
        `<p>Menulis class context manager untuk satu pasangan buka-tutup terasa panjang. <code>contextlib.contextmanager</code> mengubah fungsi ber-<code>yield</code> menjadi context manager: kode sebelum <code>yield</code> berjalan saat masuk, sesudahnya saat keluar.</p>`,
        { lang: "py", code: `from contextlib import contextmanager
import sqlite3

@contextmanager
def database(alamat):
    conn = sqlite3.connect(alamat)
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

with database(":memory:") as conn:
    conn.execute("CREATE TABLE t (x INTEGER)")
    conn.execute("INSERT INTO t VALUES (12000)")
    print(conn.execute("SELECT sum(x) FROM t").fetchone()[0])`, note: "Nilai yang di-<code>yield</code> menjadi <code>conn</code>. Kalau blok berhasil: <code>commit</code>; kalau gagal: <code>rollback</code> (batalkan) lalu teruskan error; selalu <code>close</code>." },
        `<p>Kalau error muncul di dalam blok, ia dilemparkan kembali <b>di titik <code>yield</code></b>. Tanpa <code>try</code>/<code>finally</code>, baris sesudah <code>yield</code> tidak pernah jalan:</p>`,
        { lang: "py", code: `from contextlib import contextmanager

@contextmanager
def rapuh():
    print("buka")
    yield
    print("tutup")

try:
    with rapuh():
        raise ValueError("gagal")
except ValueError:
    print("error sampai di luar")`, note: "Kata <b>tutup</b> tidak tercetak. Sumber daya bocor tanpa suara." },
        `<p>Di dalam <code>contextmanager</code>, kalau kamu menangkap error dengan <code>except</code>, lempar lagi dengan <code>raise</code>; kalau tidak, error dianggap sudah ditangani. Pakai class kalau ada banyak keadaan atau metode; pakai fungsi ini untuk buka-tutup sederhana.</p>`,
      ],
      cek: {
        q: "Fungsi ber-<code>@contextmanager</code> memanggil <code>file.close()</code> tepat sesudah <code>yield</code>, tanpa <code>finally</code>. Kapan berkasnya tertinggal terbuka?",
        opsi: [
          { t: "Saat blok <code>with</code> memunculkan error", benar: true, kenapa: "Error muncul di titik yield, dan baris sesudahnya dilewati." },
          { t: "Selalu, apa pun yang terjadi", kenapa: "Kalau blok berhasil, eksekusi lanjut sesudah yield dan berkas ditutup." },
          { t: "Tidak pernah, decorator menutupnya", kenapa: "Decorator tidak tahu apa yang harus ditutup." },
        ],
      },
      latihan: ["py-08-11"],
    },
    {
      title: "Fungsi yang mengingat",
      topik: "closure",
      isi: [
        `<p>Kamu butuh fungsi pembulat ongkir dengan kelipatan berbeda untuk dua gudang. Menulis dua fungsi kembar tidak perlu. Fungsi bisa membuat fungsi:</p>`,
        { lang: "py", code: `def pembulat(kelipatan):
    def bulatkan(angka):
        return round(angka / kelipatan) * kelipatan
    return bulatkan

ke_ribuan = pembulat(1000)
ke_lima_ratus = pembulat(500)
print(ke_ribuan(12345))
print(ke_lima_ratus(12345))`, note: "<code>bulatkan</code> tetap ingat <code>kelipatan</code> milik panggilan yang membuatnya, walau <code>pembulat</code> sudah selesai." },
        `<p>Fungsi dalam yang membawa variabel dari fungsi luarnya disebut <b>closure</b>. Bentuk umumnya: fungsi luar menerima pengaturan, mendefinisikan fungsi dalam yang memakainya, lalu mengembalikan fungsi dalam itu tanpa memanggilnya. Saat mencari sebuah nama, Python melihat isi fungsi itu sendiri dulu, lalu fungsi yang membungkusnya, lalu nama di luar semua fungsi, dan terakhir nama bawaan Python (<a href="#py-03">bab fungsi</a>).</p>
<p>Fungsi dalam boleh membaca variabel luar, tetapi menulisinya butuh kata <code>nonlocal</code>:</p>`,
        { lang: "py", code: `def penghitung():
    jumlah = 0
    def tambah():
        nonlocal jumlah
        jumlah += 1
        return jumlah
    return tambah

gagal = penghitung()
print(gagal(), gagal(), gagal())`, note: "Tanpa <code>nonlocal</code>, <code>jumlah += 1</code> dianggap variabel baru di <code>tambah</code>. Untuk menambah 1, Python harus membaca nilainya dulu, padahal variabel baru itu belum diisi, sehingga muncul <code>UnboundLocalError</code>." },
        `<p>Closure cocok untuk satu pekerjaan dengan sedikit ingatan. Kalau ingatannya banyak atau pekerjaannya lebih dari satu, class lebih jelas. Kegunaan besarnya ada di halaman berikut: decorator.</p>`,
      ],
      cek: {
        q: "<code>a = pembulat(1000)</code> lalu <code>b = pembulat(100)</code>. Berapa <code>a(1250)</code>?",
        opsi: [
          { t: "1000", benar: true, kenapa: "<code>a</code> menyimpan kelipatan 1000 sendiri; membuat <code>b</code> tidak mengubahnya." },
          { t: "1300", kenapa: "Itu pembulatan ke ratusan (<code>b</code>), yang tidak memengaruhi <code>a</code>." },
          { t: "1200", kenapa: "1250 dibagi 1000 adalah 1,25 yang dibulatkan 1, lalu dikali 1000." },
        ],
      },
      latihan: ["py-08-12"],
    },
    {
      title: "Catat lamanya setiap fungsi tanpa menyalin kode",
      topik: "decorator, functools.wraps, *args, **kwargs",
      isi: [
        `<p>Tim ingin tahu fungsi mana yang lambat. Menempelkan penghitung waktu ke sepuluh fungsi satu per satu membosankan. Buat satu fungsi yang <b>membungkus</b> fungsi lain:</p>`,
        { lang: "py", code: `import functools
import time

def ukur_waktu(fungsi):
    @functools.wraps(fungsi)
    def pembungkus(*args, **kwargs):
        mulai = time.perf_counter()
        hasil = fungsi(*args, **kwargs)
        lama = time.perf_counter() - mulai
        print(fungsi.__name__, "selesai, waktu tercatat:", lama >= 0)
        return hasil
    return pembungkus

@ukur_waktu
def total_ongkir(daftar):
    """Jumlah ongkir."""
    return sum(daftar)

print(total_ongkir([12000, 9000, 15000]))
print(total_ongkir.__name__, "|", total_ongkir.__doc__)`, note: "Yang dicetak hanya apakah waktunya tercatat, karena angkanya berbeda di setiap jalan. Di kode nyata cetak <code>lama</code> itu sendiri, atau tulis ke log." },
        `<p><code>@ukur_waktu</code> di atas <code>def</code> sama dengan <code>total_ongkir = ukur_waktu(total_ongkir)</code>. Fungsi semacam ini disebut <b>decorator</b>. Di dalamnya:</p>
<ul><li><code>*args, **kwargs</code> menampung argumen apa pun lalu meneruskannya.</li>
<li><code>return hasil</code> mengembalikan hasil fungsi asli. Lupa baris ini membuat semua fungsi yang didekorasi mengembalikan <code>None</code>.</li>
<li><code>functools.wraps</code> menyalin nama dan docstring fungsi asli ke pembungkus. Tanpa itu <code>__name__</code> menjadi <code>pembungkus</code> di log dan pesan error.</li></ul>`,
        { lang: "py", code: `def tanpa_wraps(fungsi):
    def pembungkus(*args):
        return fungsi(*args)
    return pembungkus

@tanpa_wraps
def hitung():
    """Hitung sesuatu."""

print(hitung.__name__, hitung.__doc__)`, note: "Nama asli dan docstring hilang." },
      ],
      cek: {
        q: "Pembungkus decorator-mu memanggil <code>fungsi(*args, **kwargs)</code> tetapi tidak punya <code>return</code>. Apa hasil fungsi yang didekorasi?",
        opsi: [
          { t: "<code>None</code>", benar: true, kenapa: "Hasil aslinya dihitung lalu dibuang; pembungkus mengembalikan None." },
          { t: "Hasil aslinya", kenapa: "Pemanggil menerima nilai dari pembungkus, bukan dari fungsi asli." },
          { t: "Error saat didefinisikan", kenapa: "Kode tetap sah; salahnya baru terlihat saat dipakai." },
        ],
      },
      latihan: ["py-08-13", "py-08-14"],
    },
    {
      title: "Server sesekali menolak. Coba lagi",
      topik: "decorator berargumen",
      isi: [
        `<p>Panggilan ke sistem lain kadang gagal sekali lalu berhasil. Kamu ingin mencoba ulang, dengan jumlah percobaan yang bisa diatur: <code>@coba_ulang(3)</code>. Decorator berargumen butuh satu lapis lagi, jadi ada tiga fungsi. Yang terluar, <code>coba_ulang</code>, menerima angkanya dan mengembalikan decorator. Decorator itu menerima fungsimu dan mengembalikan pembungkus. Pembungkus itulah yang mencoba ulang.</p>`,
        { lang: "py", code: `import functools

def coba_ulang(kali, jenis=ConnectionError):
    def dekorator(fungsi):
        @functools.wraps(fungsi)
        def pembungkus(*args, **kwargs):
            for percobaan in range(1, kali + 1):
                try:
                    return fungsi(*args, **kwargs)
                except jenis as e:
                    print("percobaan", percobaan, "gagal:", e)
                    if percobaan == kali:
                        raise
        return pembungkus
    return dekorator

riwayat = []

@coba_ulang(3)
def kirim(nomor):
    riwayat.append(nomor)
    if len(riwayat) < 3:
        raise ConnectionError("server sibuk")
    return "terkirim"

print(kirim(104490))`, note: "Gagal dua kali, berhasil di percobaan ketiga." },
        `<p><code>jenis</code> membatasi error yang boleh dicoba ulang. Coba ulang untuk <code>ConnectionError</code> masuk akal, begitu juga <code>TimeoutError</code>, yang muncul saat jawaban tidak datang sampai batas waktunya. Untuk <code>KeyError</code> tidak, karena data yang salah akan tetap salah tiga kali.</p>
<p>Di kode produksi, beri jeda antar percobaan dan perbesar jedanya (1, 2, 4 detik) dengan <code>time.sleep</code>, supaya server yang kewalahan tidak dihantam terus. Dan pastikan operasinya aman diulang: mengirim ulang "tambah 12.000" bisa menambah dua kali.</p>`,
      ],
      cek: {
        q: "<code>kirim</code> memakai <code>@coba_ulang(3)</code> dan selalu memunculkan <code>ConnectionError</code>. Apa yang terjadi sesudah percobaan ketiga?",
        opsi: [
          { t: "Error diteruskan ke pemanggil", benar: true, kenapa: "Pada percobaan terakhir pembungkus menjalankan <code>raise</code>." },
          { t: "Fungsi mengembalikan <code>None</code> diam-diam", kenapa: "Itu baru terjadi kalau baris <code>raise</code> pada percobaan terakhir dihilangkan." },
          { t: "Mencoba terus sampai berhasil", kenapa: "Perulangannya berhenti sesudah sebanyak angka <code>kali</code>." },
        ],
      },
      latihan: ["py-08-15"],
    },
    {
      title: "Bentuk satu pesanan, ditulis sekali",
      topik: "dataclass, frozen",
      isi: [
        `<p>Pesanan dioper sebagai dict. Salah ketik <code>p["ongkr"]</code> baru ketahuan di baris itu, dan tidak ada tempat yang menyatakan kolom apa saja yang ada. <code>dataclass</code> menulis <code>__init__</code>, <code>__repr__</code> (tampilan saat dicetak), dan <code>__eq__</code> (perbandingan) untukmu:</p>`,
        { lang: "py", code: `from dataclasses import dataclass

@dataclass(frozen=True)
class Pesanan:
    order_id: int
    ongkir: int
    channel: str = "web"

a = Pesanan(104487, 12000, "android")
b = Pesanan(104487, 12000, "android")
print(a)
print(a == b)
print(len({a, b}))`, note: "Dua objek berisi sama dianggap sama, dan himpunan (<code>set</code>) menyimpannya satu kali. Itu karena <code>frozen=True</code> bersama <code>eq</code> membuat objeknya bisa jadi kunci." },
        `<p><code>frozen=True</code> melarang mengubah atribut setelah dibuat:</p>`,
        { lang: "py", code: `from dataclasses import dataclass

@dataclass(frozen=True)
class Pesanan:
    order_id: int
    ongkir: int

p = Pesanan(104487, 12000)
try:
    p.ongkir = 0
except AttributeError as e:
    print(type(e).__name__ + ":", e)`, note: "Errornya <code>FrozenInstanceError</code>, turunan <code>AttributeError</code>, jadi tertangkap oleh <code>except AttributeError</code>." },
        `<p>Untuk "mengubah", buat objek baru dengan <code>dataclasses.replace(p, ongkir=0)</code>. Dua jebakan: tipe di dataclass <b>tidak diperiksa</b> (<code>Pesanan("abc", 1)</code> diterima), dan nilai bawaan yang bisa berubah seperti list ditolak. Tulis <code>field(default_factory=list)</code> supaya setiap objek mendapat list sendiri.</p>`,
        { lang: "py", code: `from dataclasses import dataclass, field, replace

@dataclass(frozen=True)
class Kiriman:
    nomor: list = field(default_factory=list)
    ongkir: int = 0

k = Kiriman(ongkir="bukan angka")
print(k)
print(replace(k, ongkir=9000).ongkir)`, note: "Teks diterima sebagai ongkir. Tipe di sana hanya keterangan." },
      ],
      cek: {
        q: "<code>@dataclass</code> biasa (tanpa frozen) menulis <code>ongkir: int</code>. Kamu membuat <code>Pesanan(1, \"12000\")</code>. Apa yang terjadi?",
        opsi: [
          { t: "Objek dibuat, ongkir berisi teks", benar: true, kenapa: "Anotasi tipe di dataclass tidak diperiksa saat program berjalan." },
          { t: "Error tipe saat dibuat", kenapa: "Itu perilaku pustaka pemeriksa data, bukan dataclass." },
          { t: "Teks otomatis diubah menjadi angka", kenapa: "Dataclass menyimpan nilai apa adanya, tanpa konversi." },
        ],
      },
      latihan: ["py-08-16"],
    },
    {
      title: "Status hanya boleh lima macam",
      topik: "Enum",
      isi: [
        `<p>Tabel pesanan memakai lima status: completed, cancelled, returned, processing, shipped. Di kode, <code>if p.status == "complated"</code> (salah ketik) tidak pernah benar dan tidak pernah error. <b>Enum</b> menyatakan daftar pilihan tetap:</p>`,
        { tabel: "select status, count(*) from app.orders group by status order by 2 desc", judul: "Status di app.orders", kolom: ["Status", "Pesanan"] },
        { lang: "py", code: `from enum import Enum

class Status(Enum):
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    RETURNED = "returned"
    PROCESSING = "processing"
    SHIPPED = "shipped"

s = Status("completed")        # dari teks di berkas
print(s, s.value, s.name)
print(s == Status.COMPLETED)
print(s == "completed")
print(len(Status))`, note: "<code>Status(\"completed\")</code> mencari anggota menurut nilainya. <code>s == \"completed\"</code> salah (False): anggota Enum bukan teks." },
        `<p>Nilai yang tidak dikenal langsung ditolak, di titik data masuk, bukan nanti di laporan:</p>`,
        { lang: "py", code: `from enum import Enum

class Status(Enum):
    COMPLETED = "completed"

Status("complated")`, galat: "ValueError" },
        `<p>Kalau anggotanya harus bisa dipakai sebagai teks, misalnya ditulis ke JSON atau dibandingkan langsung, pakai <code>StrEnum</code> (sejak Python 3.11). <code>auto()</code> mengisi nilainya otomatis: di <code>StrEnum</code> berupa nama anggota berhuruf kecil.</p>`,
        { lang: "py", code: `from enum import StrEnum, auto

class Channel(StrEnum):
    WEB = auto()
    ANDROID = auto()
    IOS = auto()

print(list(Channel))
print(Channel.IOS == "ios")`, note: "Anggota bisa dibandingkan dengan teks biasa." },
      ],
      cek: {
        q: "Berkas berisi status <code>\"Completed\"</code> (huruf besar C). <code>Status(baris[\"status\"])</code> akan?",
        opsi: [
          { t: "Memunculkan ValueError", benar: true, kenapa: "Pencarian menurut nilai harus persis; rapikan dulu dengan <code>.lower()</code>." },
          { t: "Menghasilkan <code>Status.COMPLETED</code>", kenapa: "Enum tidak mengabaikan huruf besar-kecil." },
          { t: "Menghasilkan <code>None</code>", kenapa: "Enum tidak mengembalikan None untuk nilai tak dikenal." },
        ],
      },
      latihan: ["py-08-17"],
    },
    {
      title: "Keterangan tipe yang bisa diperiksa mesin",
      topik: "type hint, mypy",
      isi: [
        `<p>Rekanmu memanggil fungsimu dengan teks padahal kamu mengharapkan angka, dan baru ketahuan jam dua pagi. <b>Type hint</b> menulis tipe yang diharapkan di kepala fungsi: sesudah nama parameter, dan sesudah tanda panah untuk hasilnya. Type hint adalah keterangan untuk pembaca dan alat pemeriksa:</p>`,
        { lang: "py", code: `def total(ongkir: list[int], biaya: int = 0) -> int:
    return sum(ongkir) + biaya

print(total([12000, 9000]))
print(total([1.5, 2.5]))
try:
    print(total("abc"))
except TypeError as e:
    print("TypeError:", e)`, note: "Baris kedua lolos walau isinya angka desimal, padahal tertulis <code>list[int]</code>. Baris ketiga gagal karena <code>sum</code> tidak bisa menjumlahkan huruf, bukan karena type hint. Python tidak memaksakan tipe saat program jalan." },
        `<div class="tw"><table class="t"><tr><th>Tulisan</th><th>Artinya</th></tr>
<tr><td><code>x: int</code></td><td>x bertipe int</td></tr>
<tr><td><code>-> str</code></td><td>fungsi mengembalikan str; <code>-> None</code> tidak mengembalikan apa-apa</td></tr>
<tr><td><code>list[int]</code>, <code>dict[str, int]</code></td><td>list berisi int; dict kunci str, nilai int</td></tr>
<tr><td><code>str | None</code></td><td>boleh teks atau kosong</td></tr></table></div>
<p><b>mypy</b> adalah program yang membaca kode <i>tanpa menjalankannya</i> dan melaporkan ketidakcocokan tipe. Pasang dengan <code>pip install mypy</code>, jalankan <code>mypy program.py</code>. Halaman ini tidak menjalankan mypy, jadi contoh dan pesan di bawah dikutip dari dokumentasi mypy:</p>
<pre>def greeting(name: str) -> str:
    return 'Hello ' + name

greeting(3)         # Argument 1 to "greeting" has incompatible type "int"; expected "str"

def func(x: int) -> str:
    return x + 1    # Incompatible return value type (got "int", expected "str")  [return-value]</pre>
<pre>def first(x: list[int]) -> int: ...
t = (5, 4)
print(first(t))     # Argument 1 to "first" has incompatible type "tuple[int, int]";
                    #   expected "list[int]"  [arg-type]</pre>
<p>Kurung siku di akhir adalah kode error. Ada juga <code>[assignment]</code> (nilai tipe lain dimasukkan ke variabel atau atribut) dan <code>[union-attr]</code> (memakai metode yang hanya ada di salah satu pilihan tipe, misalnya lupa memeriksa <code>None</code>).</p>
<aside class="jebak"><p>Fungsi <b>tanpa</b> keterangan tipe tidak diperiksa mypy secara bawaan. "mypy lulus" pada kode tanpa hint hampir tidak berarti apa-apa; tambahkan <code>--check-untyped-defs</code> (isi fungsi tanpa keterangan tipe ikut diperiksa) atau <code>--strict</code> (menyalakan sekumpulan aturan ketat, termasuk menolak fungsi tanpa keterangan tipe).</p></aside>`,
      ],
      cek: {
        q: "Fungsi <code>def f(x: int) -> None</code> dipanggil <code>f(\"5\")</code> dan dijalankan dengan <code>python</code> biasa. Apa yang terjadi?",
        opsi: [
          { t: "Jalan, kecuali isi fungsinya gagal sendiri", benar: true, kenapa: "Type hint tidak diperiksa saat jalan; yang memeriksa adalah mypy atau editor." },
          { t: "Python langsung menolak dengan TypeError", kenapa: "Python mengabaikan type hint saat fungsi dipanggil." },
          { t: "Teks diubah menjadi int", kenapa: "Python meneruskan nilainya apa adanya, tanpa konversi." },
        ],
      },
      latihan: ["py-08-18"],
    },
    {
      title: "Menguji tanpa database sungguhan",
      topik: "Protocol, ABC",
      isi: [
        `<p>Fungsi laporan mengambil pesanan dari database. Untuk mengujinya kamu tidak mau menyalakan database: cukup sumber palsu berisi tiga baris. Yang penting bagi laporan hanya satu hal: objeknya punya metode <code>ambil()</code>. <b>Protocol</b> menuliskan syarat itu:</p>`,
        { lang: "py", code: `from typing import Protocol

class SumberPesanan(Protocol):
    def ambil(self) -> list[dict]: ...

def total_ongkir(sumber: SumberPesanan) -> int:
    return sum(p["ongkir"] for p in sumber.ambil())

class SumberPalsu:
    def ambil(self) -> list[dict]:
        return [{"ongkir": 12000}, {"ongkir": 9000}, {"ongkir": 15000}]

assert total_ongkir(SumberPalsu()) == 36000
print("lulus")`, note: "<code>SumberPalsu</code> tidak mewarisi apa pun. Cukup bentuknya cocok. Cara berpikir ini disebut <i>duck typing</i>: yang penting bisa apa, bukan keturunan siapa." },
        `<p>Di kode asli ada <code>SumberDatabase</code> dengan metode yang sama. <code>total_ongkir</code> tidak berubah. mypy memeriksa bahwa objek yang dioper memang punya <code>ambil</code> dengan tipe yang cocok; saat berjalan, tidak ada pemeriksaan.</p>
<p>Kebutuhan "harus mewarisi dan wajib menulis metode" dipenuhi <b>ABC</b> (<i>abstract base class</i>) dari modul <code>abc</code>:</p>`,
        { lang: "py", code: `from abc import ABC, abstractmethod

class Sumber(ABC):
    @abstractmethod
    def ambil(self): ...

class Lupa(Sumber):
    pass

Lupa()`, galat: "TypeError" },
        `<div class="tw"><table class="t"><tr><th></th><th>Protocol</th><th>ABC</th></tr>
<tr><td>Perlu mewarisi?</td><td>tidak</td><td>ya</td></tr>
<tr><td>Kapan ketahuan kurang metode?</td><td>saat diperiksa mypy, atau saat metode itu dipanggil</td><td>saat objek dibuat</td></tr>
<tr><td>Cocok untuk</td><td>class milik pustaka lain, sumber palsu di tes</td><td>keluarga class buatanmu dengan kode bersama</td></tr></table></div>`,
      ],
      cek: {
        q: "Kamu ingin memakai class dari pustaka lain yang sudah punya metode <code>ambil()</code>, tanpa mengubahnya. Pilihan yang pas?",
        opsi: [
          { t: "Protocol", benar: true, kenapa: "Cukup bentuknya cocok. Class buatan orang lain tidak perlu diubah." },
          { t: "ABC, dan class pustaka itu mewarisinya", kenapa: "Kamu harus mengubah kode pustaka atau membuat pembungkus tambahan." },
          { t: "Dataclass dengan <code>frozen</code>", kenapa: "Itu untuk menyimpan data, bukan menyatakan kemampuan." },
        ],
      },
      latihan: ["py-08-19"],
    },
    {
      title: "Kapan fungsi biasa sudah cukup",
      topik: "memilih alat",
      isi: [
        `<p>Sesudah punya banyak alat, godaannya memakai semuanya. Untuk banyak pekerjaan, fungsi biasa sudah cukup. Contoh yang tidak perlu class:</p>`,
        { lang: "py", code: `class PenghitungOngkir:
    def hitung(self, daftar):
        return sum(daftar)

def total_ongkir(daftar):
    return sum(daftar)

print(PenghitungOngkir().hitung([12000, 9000]))
print(total_ongkir([12000, 9000]))`, note: "Sama hasilnya. Class itu tidak menyimpan apa pun, jadi hanya menambah kata yang harus dibaca." },
        `<div class="tw"><table class="t"><tr><th>Tanda masalah</th><th>Alat</th></tr>
<tr><td>data dan koneksi yang sama dioper ke banyak fungsi</td><td>class</td></tr>
<tr><td>nilai turunan yang harus selalu cocok</td><td>property</td></tr>
<tr><td>berkas lebih besar dari memori, dibaca sekali</td><td>generator</td></tr>
<tr><td>sesuatu harus selalu ditutup atau dibatalkan</td><td>context manager</td></tr>
<tr><td>hal yang sama ditempel ke banyak fungsi (waktu, coba ulang)</td><td>decorator</td></tr>
<tr><td>data berbentuk pasti yang tidak boleh diubah</td><td>dataclass frozen</td></tr>
<tr><td>pilihan tetap</td><td>Enum</td></tr>
<tr><td>sumber harus bisa diganti saat dites</td><td>Protocol</td></tr>
<tr><td>tidak satu pun di atas</td><td>fungsi biasa</td></tr></table></div>
<p>Balasan untuk code review di awal bab bisa berbunyi: <i>"I grouped the connection and the run date into a Pemuat class. The pure calculations stay as plain functions, so they're easy to test."</i> (Koneksi dan tanggal jalan sudah dikumpulkan di class Pemuat. Hitungan yang tidak menyimpan apa pun tetap fungsi biasa, supaya mudah diuji.)</p>`,
      ],
      cek: {
        q: "Kamu menulis fungsi yang mengubah teks <code>\"Rp 63.900\"</code> menjadi angka, tanpa menyimpan apa pun. Bentuk yang paling pas?",
        opsi: [
          { t: "Fungsi biasa", benar: true, kenapa: "Masukan jadi keluaran, tanpa keadaan yang perlu diingat." },
          { t: "Class dengan satu metode", kenapa: "Menambah satu lapisan yang tidak menyimpan apa pun." },
          { t: "Generator", kenapa: "Tidak ada deretan nilai yang diberikan satu per satu." },
        ],
      },
      latihan: ["py-08-20"],
    },
  ],
  perintah: [
    { kelompok: "Class", bentuk: "class Nama:\n    def __init__(self, a):\n        self.a = a\n    def metode(self): ...", arti: "Cetakan objek: atribut lewat self, metode menerima self." },
    { bentuk: "@property\ndef total(self): ...\n@total.setter\ndef total(self, nilai): ...", arti: "Metode yang dibaca seperti atribut. Tanpa setter, tidak bisa ditulisi." },
    { bentuk: "class Anak(Induk):\n    def __init__(self):\n        super().__init__()", arti: "Pewarisan. Pakai komposisi kalau hubungannya \"memakai\", bukan \"sejenis\"." },
    { kelompok: "Aliran data", bentuk: "it = iter(koleksi)\nnext(it, bawaan)", arti: "Iterator: sekali jalan." },
    { bentuk: "def f():\n    yield nilai\n    yield from lain", arti: "Generator: nilai dibuat saat diminta." },
    { bentuk: "from itertools import batched\nfor k in batched(data, 500): ...", arti: "Kelompok berukuran tetap; yang terakhir bisa lebih kecil." },
    { bentuk: "import tracemalloc\ntracemalloc.start()\nsekarang, puncak = tracemalloc.get_traced_memory()\ntracemalloc.stop()", arti: "Mengukur memori objek Python, dalam byte." },
    { bentuk: "import sqlite3\nconn = sqlite3.connect(\":memory:\")\nconn.executemany(sql, baris)\nconn.commit()\nconn.close()", arti: "Database kecil bawaan Python. with conn tidak menutup koneksi." },
    { kelompok: "Buka-tutup dan pembungkus", bentuk: "def __enter__(self): ...\ndef __exit__(self, jenis, nilai, jejak): ...", arti: "Context manager dari class. return True menelan error." },
    { bentuk: "@contextmanager\ndef nama():\n    try:\n        yield x\n    finally:\n        ...", arti: "Context manager dari fungsi. Selalu pakai finally." },
    { bentuk: "def luar(a):\n    def dalam():\n        nonlocal a\n    return dalam", arti: "Closure: fungsi yang mengingat variabel luarnya." },
    { bentuk: "import functools\ndef dek(f):\n    @functools.wraps(f)\n    def w(*args, **kwargs):\n        return f(*args, **kwargs)\n    return w", arti: "Decorator. Jangan lupa return." },
    { bentuk: "import time\ntime.perf_counter()\ntime.sleep(detik)", arti: "Mengukur lama dan memberi jeda." },
    { kelompok: "Bentuk data dan tipe", bentuk: "from dataclasses import dataclass, field, replace\n@dataclass(frozen=True)\nclass P:\n    x: int\n    isi: list = field(default_factory=list)", arti: "Class data yang tidak bisa diubah. Tipe tidak diperiksa." },
    { bentuk: "from enum import Enum, StrEnum, auto\nclass S(Enum):\n    A = \"a\"\nS(\"a\")", arti: "Pilihan tetap; nilai tak dikenal memunculkan ValueError." },
    { bentuk: "def f(x: int, y: list[str] | None = None) -> str: ...", arti: "Type hint. Diperiksa mypy, bukan Python saat jalan." },
    { bentuk: "from typing import Protocol\nclass Sumber(Protocol):\n    def ambil(self) -> list: ...", arti: "Syarat bentuk tanpa pewarisan." },
    { bentuk: "from abc import ABC, abstractmethod\nclass Induk(ABC):\n    @abstractmethod\n    def ambil(self): ...", arti: "Wajib diwarisi dan diisi; kalau tidak, objek tidak bisa dibuat." },
    { bentuk: "mypy program.py\nmypy --strict program.py", arti: "Memeriksa tipe tanpa menjalankan.", lain: true },
  ],
  tsql: [],
  summary: [
    "Class mengumpulkan data dan koneksi yang dipakai bersama; property menghitung nilai turunan.",
    "Pewarisan untuk \"sejenis\", komposisi untuk \"memakai\".",
    "Generator memberi nilai satu per satu; buktikan hemat memori dengan <code>tracemalloc</code>. <code>batched</code> memotongnya per kiriman.",
    "Context manager menjamin penutupan; decorator menempelkan hal yang sama ke banyak fungsi.",
    "<code>dataclass(frozen=True)</code> dan <code>Enum</code> menyatakan bentuk data; type hint diperiksa mypy, bukan saat jalan.",
    "Kalau tidak ada masalah yang dipecahkan alat ini, tulis fungsi biasa.",
  ],
  jebakan: [
    "Iterator dan generator hanya sekali jalan; hitungan kedua menghasilkan nol.",
    "<code>@contextmanager</code> tanpa <code>finally</code> tidak menutup apa pun saat ada error.",
    "<code>with conn:</code> di sqlite3 tidak menutup koneksi.",
    "Type hint dan anotasi dataclass tidak diperiksa saat program jalan.",
  ],
  sumber: [
    { judul: "Python: itertools.batched", url: "https://docs.python.org/3/library/itertools.html#itertools.batched" },
    { judul: "Python: dataclasses", url: "https://docs.python.org/3/library/dataclasses.html" },
    { judul: "Python: enum", url: "https://docs.python.org/3/library/enum.html" },
    { judul: "Python: contextlib", url: "https://docs.python.org/3/library/contextlib.html" },
    { judul: "Python: functools", url: "https://docs.python.org/3/library/functools.html" },
    { judul: "Python: typing.Protocol", url: "https://docs.python.org/3/library/typing.html#typing.Protocol" },
    { judul: "Python: abc", url: "https://docs.python.org/3/library/abc.html" },
    { judul: "mypy: getting started", url: "https://mypy.readthedocs.io/en/stable/getting_started.html" },
    { judul: "mypy: error codes", url: "https://mypy.readthedocs.io/en/stable/error_code_list.html" },
  ],
  drills,
};
