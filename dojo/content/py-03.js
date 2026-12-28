// Bab 3 Python: fungsi, modul standar, dan penanganan error.
// Perilaku Python dan pip dipertahankan dari versi sebelumnya bab ini; contoh Python-nya dijalankan lewat --rekam.
// Kasus: daftar harga kiriman pemasok (raw.supplier_price_upload, 61 baris). Potongan kecilnya baris 1, 2, 3, 8, 11, 12.
import { drills } from "./soal/py-03.js";

const BERSIHKAN_HARGA = `def bersihkan_harga(teks):
    """Mengubah teks harga pemasok menjadi rupiah (int)."""
    t = teks.strip()
    if t == "":
        raise ValueError("harga kosong")
    if t.endswith(",00"):
        t = t[:-3]
    t = t.replace("Rp", "").replace(" ", "").replace(".", "").replace(",", "")
    try:
        return int(t)
    except ValueError:
        raise ValueError(f"harga tidak bisa dibaca: {teks}")
`;

export default {
  id: "py-03",
  part: "python",
  title: "Fungsi, modul, dan penanganan error",
  topik: "def, return, *args, **kwargs, scope, docstring, lambda, map, filter, import, datetime, zoneinfo, math, random, try, except, raise, error sendiri",
  lead: "Pemasok mengirim daftar harga baru, dan setiap orang menulis harga dengan gayanya sendiri. Di bab ini kamu membungkus aturan pembersihannya dalam fungsi, membaca pesan error saat program berhenti, lalu memproses seluruh berkas tanpa tersandung di baris rusak pertama.",
  minutes: 150,
  goals: [
    "Membuat fungsi dengan <code>def</code>, parameter, nilai bawaan, argumen bernama, dan <code>return</code>, termasuk mengembalikan beberapa nilai sekaligus.",
    "Menghindari argumen bawaan yang berubah, menerima argumen tak terbatas dengan <code>*args</code> dan <code>**kwargs</code>, dan menjelaskan urutan pencarian nama.",
    "Menulis docstring, membaca dan menulis tanggal dengan kode format, dan menghitung waktu lintas zona.",
    "Membuat jenis error sendiri dan menyimpan penyebab aslinya dengan <code>from</code>.",
    "Menulis fungsi kecil yang hasilnya hanya bergantung pada masukannya, sehingga mudah dicoba dan diuji.",
    "Memakai <code>lambda</code> untuk <code>sorted(key=...)</code>, serta <code>map</code>, <code>filter</code>, <code>any</code>, dan <code>all</code>.",
    "Memakai modul standar <code>math</code>, <code>datetime</code>, dan <code>random</code>, dan membedakannya dari pustaka pihak ketiga yang dipasang dengan pip.",
    "Membaca traceback, menangani error dengan <code>try</code>/<code>except</code>/<code>else</code>/<code>finally</code>, dan membuat error sendiri dengan <code>raise</code>.",
    "Memvalidasi data mentah baris per baris dan mengumpulkan baris yang gagal, tanpa berhenti di baris gagal pertama.",
  ],
  terms: [
    { term: "fungsi python", def: "Blok kode bernama yang dibuat dengan <code>def</code>. Fungsi menerima nilai lewat parameter, menjalankan isinya setiap kali dipanggil, dan mengembalikan hasil dengan <code>return</code>." },
    { term: "modul", def: "Berkas berisi kode Python (fungsi, variabel) yang bisa dipakai program lain lewat <code>import</code>. Nama modul adalah nama berkasnya tanpa akhiran <code>.py</code>." },
    { term: "exception", def: "Error yang terjadi saat program berjalan, misalnya <code>ValueError</code>. Kalau tidak ditangani dengan <code>try</code>/<code>except</code>, program berhenti dan Python mencetak traceback." },
    { term: "parameter", def: "Nama di dalam kurung <code>def</code> yang menampung nilai masukan fungsi. Nilai yang dikirim saat fungsi dipanggil disebut argumen." },
    { term: "fungsi murni", def: "Fungsi yang hasilnya hanya bergantung pada argumennya dan tidak mengubah apa pun di luar dirinya. Masukan yang sama selalu memberi hasil yang sama." },
    { term: "traceback", def: "Laporan yang dicetak Python saat terjadi error: urutan baris kode yang sedang dijalankan, dengan jenis error dan pesannya di baris paling bawah." },
    { term: "pustaka pihak ketiga", def: "Paket Python buatan pihak lain yang tidak ikut terpasang bersama Python, misalnya pandas. Dipasang dari PyPI dengan pip." },
    { term: "docstring", def: "Teks bertanda kutip tiga di baris pertama isi fungsi yang menjelaskan tugasnya. Bisa dibaca lewat <code>__doc__</code>." },
    { term: "ruang lingkup", def: "Wilayah tempat sebuah nama dikenal (<i>scope</i>). Python mencari: lokal, pembungkus, global, lalu bawaan." },
    { term: "naive", def: "Nilai waktu tanpa keterangan zona. Kebalikannya <i>aware</i>, yang membawa zona." },
  ],
  introduces: ["py:def","py:return","py:lambda","py:import math","py:import datetime","py:import random","py:try","py:except","py:finally","py:raise","py:assert","py:isinstance()","py:map()","py:filter()","py:any()","py:all()","py:global","py:class"],
  sections: [
    {
      title: "Lima salinan, satu yang salah",
      isi: [
        `<p>Tim pembelian menerima daftar harga baru dari pemasok, 61 baris, dan minta harganya dijadikan angka. Lihat dulu lima barisnya:</p>`,
        { tabel: "select row_no, sku_text, price_text from raw.supplier_price_upload where row_no in (1, 3, 8, 11, 12) order by row_no",
          judul: "Lima baris kiriman pemasok", kolom: ["Baris", "Kode produk", "Harga"], sorot: [4] },
        `<p>Kamu menulis pembersihan untuk baris pertama, lalu menyalinnya empat kali. Coba cari salinan yang berbeda sebelum melihat hasilnya:</p>`,
        { lang: "py", code: `h1 = int("Rp 63.900".replace(",00", "").replace("Rp", "").replace(" ", "").replace(".", "").replace(",", ""))
h3 = int("229.900".replace(",00", "").replace("Rp", "").replace(" ", "").replace(".", "").replace(",", ""))
h8 = int("34,900".replace(",00", "").replace("Rp", "").replace(" ", "").replace(".", "").replace(",", ""))
h11 = int("Rp141.900,00".replace("Rp", "").replace(" ", "").replace(".", "").replace(",", ""))
h12 = int("55.900".replace(",00", "").replace("Rp", "").replace(" ", "").replace(".", "").replace(",", ""))
print(h1, h3, h8, h11, h12)`, note: "Angka keempat 14190000, seratus kali lipat dari 141900. Salinan untuk baris 11 lupa membuang <code>,00</code>, dan Python tidak protes karena hasilnya tetap bilangan." },
        `<p>Obatnya adalah menulis aturan itu <b>satu kali</b>, memberinya nama, lalu memanggil nama itu. Blok kode bernama seperti ini disebut <b>fungsi</b>, atau lengkapnya fungsi Python.</p>`,
        { lang: "py", code: `def bersihkan_harga(teks):
    """Mengubah teks harga pemasok menjadi rupiah."""
    t = teks.replace(",00", "").replace("Rp", "").replace(" ", "")
    return int(t.replace(".", "").replace(",", ""))

print(bersihkan_harga("Rp 63.900"))
print(bersihkan_harga("34,900"))
print(bersihkan_harga("Rp141.900,00"))`, note: "Hasilnya 63900, 34900, dan 141900. Kalau aturannya salah, kamu cukup memperbaiki satu tempat." },
        `<p><code>def</code> diikuti nama fungsi, kurung berisi <b>parameter</b>, lalu titik dua. Isinya menjorok. <code>teks</code> adalah parameter, yaitu nama yang menampung nilai masukan. Nilai yang kamu kirim, misalnya <code>"34,900"</code>, disebut <i>argumen</i>. <code>return</code> menghentikan fungsi dan mengirim hasilnya ke tempat fungsi dipanggil. Bentuk umumnya <code>nama_fungsi(argumen)</code>. Menulis <code>def</code> belum menjalankan isinya. Isinya baru berjalan saat dipanggil dengan nama dan tanda kurung.</p>
<p>Teks bertanda kutip tiga di baris pertama isi fungsi disebut <b>docstring</b> (bentuknya <code>"""..."""</code>): penjelasan singkat tugas fungsi. Rekan yang membuka kodemu langsung tahu gunanya, dan ada alat yang mengumpulkannya menjadi halaman dokumentasi.</p>
<h3>Satu fungsi, satu tugas</h3>
<p>Kode produk juga berantakan, jadi ia mendapat fungsi sendiri. <code>.strip()</code> membuang spasi di ujung, <code>.upper()</code> menjadikan huruf besar, dan <code>[2:]</code> mengambil teks mulai karakter ketiga.</p>`,
        { lang: "py", code: `def bersihkan_sku(teks):
    rapi = teks.strip().upper().replace("-", "")
    return "TK-" + rapi[2:]

print(bersihkan_sku(" tk-10931") == "TK-10931")
print(bersihkan_sku("TK10812 ") == "TK-10812")`, note: "Dua <code>True</code>: hasilnya sama dengan yang kamu harapkan." },
        `<p>Kedua fungsi ini <b>fungsi murni</b>: hasilnya hanya bergantung pada argumen, dan tidak mengubah apa pun di luar dirinya. Karena itu ia bisa dicoba dengan beberapa contoh nilai, tanpa menjalankan program lain.</p>`,
      ],
      cek: {
        q: "Format harga pemasok berubah, dan aturan pembersihan harus ditambah satu langkah. Di programmu ada satu fungsi <code>bersihkan_harga</code> yang dipanggil di lima tempat. Berapa tempat yang kamu ubah?",
        opsi: [
          { t: "Lima, di setiap panggilan", kenapa: "Panggilan hanya mengirim argumen. Aturannya tidak tertulis di sana." },
          { t: "Satu, di isi fungsi", benar: true, kenapa: "Kelima panggilan menjalankan isi yang sama, jadi semuanya ikut berubah." },
          { t: "Enam, fungsi dan semua panggilannya", kenapa: "Selama nama dan parameternya tetap, panggilan tidak perlu disentuh." },
        ],
      },
      latihan: ["py-03-03"],
    },
    {
      title: "Kenapa hasilnya None?",
      isi: [
        `<p>Rekanmu membuat fungsi yang menambahkan ongkir 9.000 ke sebuah harga, lalu ingin memakai hasilnya untuk hitungan berikutnya. Yang ia dapat justru <code>None</code>:</p>`,
        { lang: "py", code: `def harga_web(harga):
    print(harga + 9000)

hasil = harga_web(63900)
print(hasil)`, tebak: "Baris apa saja yang tercetak?", note: "72900 dicetak oleh fungsi. <code>None</code> dicetak oleh baris terakhir. Fungsi tanpa <code>return</code> tetap mengembalikan sesuatu, yaitu None, sehingga hasilnya tidak bisa dijumlahkan." },
        `<p>Di <i>pipeline</i>, yaitu rangkaian langkah otomatis yang mengambil, merapikan, lalu menyimpan data, biasakan fungsi mengembalikan hasil dengan <code>return</code>. Pemanggilnya yang memutuskan mau dicetak atau disimpan.</p>
<p>Satu <code>return</code> boleh membawa beberapa nilai dipisah koma. Python membungkusnya menjadi satu tuple, yang bisa langsung dibongkar:</p>`,
        { lang: "py", code: `def rentang_harga(daftar):
    return min(daftar), max(daftar)

termurah, termahal = rentang_harga([63900, 229900, 34900, 141900, 55900])
print(termurah, termahal)`, note: "Jumlah nama di kiri harus sama dengan jumlah nilai yang dikembalikan." },
        `<h3>Parameter yang boleh tidak diisi</h3>
<p>Parameter bisa diberi <b>nilai bawaan</b> dengan <code>=</code>. Parameter seperti itu ditulis sesudah parameter yang wajib.</p>`,
        { lang: "py", code: `def total_bayar(harga, qty=1, ongkir=0):
    return harga * qty + ongkir

print(total_bayar(63900))
print(total_bayar(63900, 2))
print(total_bayar(63900, ongkir=15000))`, note: "Angka tanpa nama diisi menurut posisi: <code>total_bayar(63900, 1, 15000)</code> sama hasilnya dengan yang ketiga. <code>ongkir=15000</code> adalah <i>argumen bernama</i>. Ia lebih jelas daripada angka telanjang, boleh ditulis dalam urutan apa pun, tetapi harus sesudah argumen yang tanpa nama." },
        `<aside class="jebak"><p>Jangan memakai list atau dict sebagai nilai bawaan, misalnya <code>daftar=[]</code>. List itu dibuat <b>sekali saja</b>, saat <code>def</code> dijalankan, lalu dipakai bersama oleh semua panggilan, sehingga isi lama ikut terbawa. Tulis <code>daftar=None</code>, lalu di dalam fungsi <code>if daftar is None: daftar = []</code>.</p></aside>
<h3>Variabel di dalam fungsi</h3>
<p>Variabel yang diisi di dalam fungsi hanya ada di sana. Wilayah tempat sebuah nama dikenal disebut <b>ruang lingkup</b> (<i>scope</i>).</p>`,
        { lang: "py", code: `batas = 100000

def mahal(harga):
    return harga > batas

def ubah_batas():
    batas = 50000
    return batas

print(mahal(141900))
print(ubah_batas(), batas)`, note: "<code>mahal</code> boleh membaca <code>batas</code> dari luar. <code>ubah_batas</code> membuat variabel baru bernama sama, sehingga yang di luar tetap 100000." },
      ],
      cek: {
        q: "Kamu menulis fungsi <code>ongkir_total(daftar)</code> yang menjumlah ongkir dengan benar, lalu menutupnya dengan <code>print(total)</code>. Apa isi <code>x</code> setelah <code>x = ongkir_total([12000, 9000])</code>?",
        opsi: [
          { t: "21000", kenapa: "Angka itu tampil di layar, tetapi tidak dikirim kembali ke pemanggil." },
          { t: "None", benar: true, kenapa: "Tanpa <code>return</code>, fungsi mengembalikan None. Ganti <code>print</code> dengan <code>return</code>." },
          { t: "Error, karena fungsi wajib punya return", kenapa: "Python mengizinkan fungsi tanpa <code>return</code>. Itu sebabnya kesalahan ini mudah lolos." },
        ],
      },
      latihan: ["py-03-01", "py-03-04"],
    },
    {
      title: "Daftar gagal yang membawa isi kemarin",
      isi: [
        `<p>Rekanmu membuat fungsi pencatat baris rusak. Parameter <code>daftar</code> diberi nilai bawaan list kosong, supaya pemanggil boleh tidak mengisinya. Dua panggilan yang tidak ada hubungannya ternyata saling tercampur:</p>`,
        { lang: "py", code: `def catat(no_baris, daftar=[]):
    daftar.append(no_baris)
    return daftar

a = catat(2)
b = catat(9)
print(a)
print(b)
print(a is b)`, tebak: "Apa isi <code>a</code> setelah panggilan kedua?", note: "Keduanya <code>[2, 9]</code>, dan <code>a is b</code> True: satu list yang sama." },
        `<p>Nilai bawaan dibuat <b>satu kali</b>, ketika baris <code>def</code> dijalankan, bukan setiap kali fungsi dipanggil. Angka dan teks aman karena tidak bisa diubah. List, dict, dan set bisa diubah, sehingga isinya menumpuk. Jebakan ini disebut <b>argumen bawaan yang berubah</b> (<i>mutable default argument</i>) dan sering ditanyakan saat wawancara. Perbaikannya: pakai <code>None</code> sebagai tanda "tidak diisi", lalu buat list baru di dalam fungsi.</p>`,
        { lang: "py", code: `def catat(no_baris, daftar=None):
    if daftar is None:
        daftar = []
    daftar.append(no_baris)
    return daftar

print(catat(2))
print(catat(9))
print(catat(12, [8]))`, note: "Sekarang setiap panggilan tanpa daftar mendapat list baru. Panggilan ketiga menambah ke list yang dikirim." },
        `<h3>Argumen berupa list juga dipakai bersama</h3>
<p>Fungsi menerima benda yang sama, bukan salinannya. Kalau fungsi mengubah list yang dikirim, pemanggil ikut melihat perubahannya.</p>`,
        { lang: "py", code: `def tambah_ongkir(daftar):
    daftar.append(9000)
    return sum(daftar)

belanja = [63900]
print(tambah_ongkir(belanja))
print(belanja)`, note: "<code>belanja</code> berubah menjadi <code>[63900, 9000]</code>. Kalau tidak dimaksudkan, hitung tanpa mengubah: <code>sum(daftar) + 9000</code>." },
      ],
      cek: {
        q: "Fungsi mana yang aman dari isi panggilan sebelumnya?",
        opsi: [
          { t: "<code>def f(x, d={}):</code>", kenapa: "Dict kosong itu dibuat sekali dan dipakai bersama semua panggilan." },
          { t: "<code>def f(x, d=None):</code>, dict dibuat di dalam", benar: true, kenapa: "Setiap panggilan tanpa d membuat dict baru." },
          { t: "<code>def f(x, d=set()):</code>", kenapa: "set juga bisa diubah, jadi masalahnya sama." },
        ],
      },
      latihan: ["py-03-16", "py-03-13"],
    },
    {
      title: "Fungsi yang menerima berapa pun nilai",
      isi: [
        `<p>Tim pembelian kadang mengirim dua harga, kadang tujuh. Kamu tidak tahu jumlahnya saat menulis fungsi. Tanda bintang di depan parameter mengumpulkan semua argumen posisi menjadi satu tuple. Namanya biasanya <code>*args</code>, tetapi bintangnya yang penting.</p>`,
        { lang: "py", code: `def total_harga(*args):
    print(args)
    return sum(args)

print(total_harga(63900, 34900))
print(total_harga(63900, 34900, 229900))`, note: "<code>args</code> berupa tuple berisi semua nilai yang dikirim." },
        `<p>Dua bintang, biasanya <code>**kwargs</code> (<i>keyword arguments</i>), mengumpulkan argumen bernama yang tidak punya parameter sendiri menjadi satu dict.</p>`,
        { lang: "py", code: `def buat_baris(sku, **kwargs):
    baris = {"sku": sku}
    baris.update(kwargs)
    return baris

print(buat_baris("TK-10931", harga=63900, pemasok="PT SUMBER ELEKTRONIK"))`, note: "<code>sku</code> diisi parameter biasa, sisanya masuk <code>kwargs</code>. <code>.update()</code> memasukkan semua pasangan dict itu ke <code>baris</code>." },
        `<p>Kebalikannya, saat <b>memanggil</b>, bintang membongkar: <code>*</code> membongkar list menjadi argumen posisi, <code>**</code> membongkar dict menjadi argumen bernama.</p>`,
        { lang: "py", code: `def total_bayar(harga, qty=1, ongkir=0):
    return harga * qty + ongkir

angka = [63900, 2]
pengaturan = {"ongkir": 9000}
print(total_bayar(*angka, **pengaturan))
print({**{"ongkir": 9000}, **{"ongkir": 0, "qty": 2}})`, note: "Panggilan pertama sama dengan <code>total_bayar(63900, 2, ongkir=9000)</code>. Baris terakhir menggabung dua dict: kunci yang sama dimenangkan yang ditulis belakangan." },
        `<p>Urutan parameter: yang biasa, lalu <code>*args</code>, lalu <code>**kwargs</code>. Jangan memakai keduanya kalau nama parameternya sebenarnya kamu tahu: salah ketik <code>ongkr=9000</code> akan diterima <code>**kwargs</code> tanpa keluhan.</p>`,
      ],
      cek: {
        q: "<code>def f(*args, **kwargs):</code> dipanggil dengan <code>f(1, 2, qty=3)</code>. Apa isi <code>args</code> dan <code>kwargs</code>?",
        opsi: [
          { t: "<code>[1, 2, 3]</code> dan <code>{}</code>", kenapa: "qty dikirim dengan nama, jadi masuk kwargs. args juga tuple, bukan list." },
          { t: "<code>(1, 2)</code> dan <code>{'qty': 3}</code>", benar: true, kenapa: "Argumen tanpa nama menjadi tuple, yang bernama menjadi dict." },
          { t: "<code>(1, 2, 3)</code> dan <code>{'qty': 3}</code>", kenapa: "Satu nilai tidak masuk ke dua tempat." },
        ],
      },
      latihan: ["py-03-17", "py-03-18"],
    },
    {
      title: "Dari mana fungsi mengambil nilai sebuah nama?",
      isi: [
        `<p>Rekanmu menghitung jumlah baris rusak dengan variabel di luar fungsi, lalu menambahnya dari dalam. Programnya berhenti:</p>`,
        { lang: "py", code: `rusak = 0

def tandai():
    rusak = rusak + 1

tandai()`, galat: "UnboundLocalError" },
        `<p>Karena di dalam fungsi ada <code>rusak = …</code>, Python menganggap <code>rusak</code> milik fungsi itu di <b>seluruh</b> isinya. Sisi kanan lalu membaca nama lokal yang belum diisi. Wilayah tempat sebuah nama berlaku disebut <b>scope</b> (ruang lingkup, atau jangkauan). Python mencari sebuah nama dalam urutan ini, yang dikenal dengan singkatan <b>LEGB</b>:</p>
<div class="tw"><table class="t"><tr><th>Urutan</th><th>Tempat</th></tr>
<tr><td>1. <i>Local</i></td><td>di dalam fungsi yang sedang berjalan</td></tr>
<tr><td>2. <i>Enclosing</i></td><td>di fungsi yang membungkus fungsi itu</td></tr>
<tr><td>3. <i>Global</i></td><td>di tingkat teratas berkas</td></tr>
<tr><td>4. <i>Built-in</i></td><td>nama bawaan Python seperti <code>len</code></td></tr></table></div>`,
        { lang: "py", code: `tarif = 9000

def luar():
    tarif = 12000
    def dalam():
        return tarif
    return dalam()

print(luar(), tarif)`, note: "<code>dalam()</code> tidak punya <code>tarif</code> sendiri, jadi mengambil milik fungsi pembungkusnya (12000). Nilai global tetap 9000." },
        `<p><code>global rusak</code> di awal fungsi membuat penugasan mengubah variabel luar. Cara itu jarang dipakai, karena perubahan tersembunyi sulit dilacak. Lebih baik fungsi mengembalikan nilai.</p>`,
        { lang: "py", code: `rusak = 0

def tandai_global():
    global rusak
    rusak += 1

def tandai(jumlah):
    return jumlah + 1

tandai_global()
rusak = tandai(rusak)
print(rusak)`, note: "Dua panggilan menambah 1 masing-masing, jadi 2. Cara kedua terlihat jelas dari baris pemanggilnya." },
        `<aside class="jebak"><p>Jangan memakai nama bawaan untuk variabel, misalnya <code>list</code> atau <code>sum</code>. Nama globalmu menutupi yang bawaan, sehingga pemanggilan <code>sum(…)</code> sesudahnya gagal.</p></aside>`,
      ],
      cek: {
        q: "<code>x = 1</code>, lalu <code>def f(): x = 2</code>, lalu <code>f()</code> dan <code>print(x)</code>. Apa yang tercetak?",
        opsi: [
          { t: "2", kenapa: "Penugasan di dalam fungsi membuat variabel lokal baru, kecuali diberi global." },
          { t: "1", benar: true, kenapa: "x lokal hilang setelah fungsi selesai. x global tidak disentuh." },
          { t: "UnboundLocalError", kenapa: "Itu terjadi kalau fungsi membaca x sebelum mengisinya." },
        ],
      },
      latihan: ["py-03-19", "py-03-20"],
    },
    {
      title: "Fungsi yang menjelaskan dirinya sendiri",
      isi: [
        `<p>Tiga bulan lagi rekanmu akan memakai <code>bersihkan_harga</code> tanpa sempat membaca isinya. Docstring adalah tempat menuliskan janjinya: apa yang diterima, apa yang dikembalikan, kapan gagal. Docstring tersimpan di fungsi itu sendiri dan bisa dibaca lewat <code>nama_fungsi.__doc__</code>, atau <code>help(nama_fungsi)</code> di terminal Python.</p>`,
        { lang: "py", code: `def bersihkan_harga(teks):
    """Ubah teks harga pemasok menjadi rupiah (int).

    teks: misalnya "Rp 63.900" atau "34,900".
    Gagal dengan ValueError kalau teksnya bukan angka.
    """
    t = teks.replace(",00", "").replace("Rp", "").replace(" ", "")
    return int(t.replace(".", "").replace(",", ""))

print(bersihkan_harga.__doc__)`, note: "Docstring harus menjadi baris pertama di dalam fungsi, sebelum kode lain. Kalau bukan baris pertama, <code>__doc__</code> bernilai None." },
        `<p>Beda dengan komentar <code>#</code>: komentar menjelaskan <i>bagaimana</i> sebuah baris bekerja dan tidak bisa diambil program. Docstring menjelaskan <i>untuk apa</i> fungsi itu, dan alat pembuat dokumentasi membacanya. Kebiasaan yang umum: baris pertama satu kalimat singkat, lalu baris kosong, lalu rincian. Jangan sekadar mengulang nama fungsinya.</p>`,
      ],
      cek: {
        q: "Docstring ditulis di bawah baris <code>t = teks.strip()</code>. Apa isi <code>fungsi.__doc__</code>?",
        opsi: [
          { t: "Teks itu, karena masih di dalam fungsi", kenapa: "Python hanya menganggap teks di baris pertama isi fungsi sebagai docstring." },
          { t: "None", benar: true, kenapa: "Teks di tengah hanyalah nilai yang tidak dipakai." },
          { t: "Error", kenapa: "Python tidak menolaknya. Diam-diam tidak dianggap docstring." },
        ],
      },
      latihan: ["py-03-21"],
    },
    {
      title: "Sejak kapan harga baru berlaku?",
      isi: [
        `<p>Kolom tanggal berlaku di berkas yang sama ternyata punya dua gaya: <code>29/09/2025</code> di baris 1, <code>2025-09-16</code> di baris 2. Selama masih teks, tanggal tidak bisa dikurangi atau dibandingkan dengan benar.</p>
<p>Alat untuk tanggal tidak perlu kamu tulis sendiri. Python membawa banyak berkas kode siap pakai yang disebut <b>modul</b>. Tulis <code>import nama_modul</code>, lalu panggil isinya dengan titik. Untuk tanggal, modulnya <code>datetime</code>, dan dokumentasi Python menyarankan memberinya nama pendek dengan <code>import datetime as dt</code>.</p>`,
        { lang: "py", code: `import datetime as dt

def baca_tanggal(teks):
    if "/" in teks:
        return dt.datetime.strptime(teks, "%d/%m/%Y").date()
    return dt.date.fromisoformat(teks)

print(baca_tanggal("29/09/2025"))
print(baca_tanggal("2025-09-16"))`, note: "Keduanya keluar dengan bentuk yang sama, tahun-bulan-hari." },
        `<p>Bacaannya: kalau teksnya mengandung garis miring, baca dengan <code>strptime</code>. <code>%d</code> berarti hari dua angka, <code>%m</code> bulan, <code>%Y</code> tahun empat angka. Hasilnya tanggal beserta jam, jadi <code>.date()</code> membuang jamnya. Ini padanan <code>TO_DATE(teks, 'DD/MM/YYYY')</code> di SQL. Teks bergaya tahun-bulan-hari (format <i>ISO</i>) cukup dibaca <code>date.fromisoformat</code>.</p>
<h3>Menghitung dengan tanggal</h3>
<p>Ada tiga jenis nilai yang sering dipakai: <code>date</code> (tanggal saja), <code>datetime</code> (tanggal dan jam), dan <code>timedelta</code> (lama waktu). Anggap hari ini 31 Oktober 2025:</p>`,
        { lang: "py", code: `import datetime as dt

hari_ini = dt.date(2025, 10, 31)
print(hari_ini.replace(day=1))
print(hari_ini - dt.timedelta(days=7))
print((hari_ini - dt.date(2025, 9, 29)).days)
print(hari_ini.strftime("%d-%m-%Y"))
print(dt.datetime(2025, 10, 31, 8, 30) + dt.timedelta(hours=2))`, note: "Berturut-turut: awal bulan lewat <code>x.replace(day=1)</code> (padanan <code>DATE_TRUNC('month', x)</code>), seminggu sebelumnya (<code>x - interval '7 days'</code>, di Python <code>x - dt.timedelta(days=7)</code>), 32 hari sejak harga baris 1 berlaku, tanggal yang diubah menjadi teks dengan <code>.strftime(format)</code> (padanan <code>TO_CHAR</code>), dan jam 8.30 ditambah dua jam." },
        `<p>Satu perbedaan dengan SQL: <code>timedelta</code> tidak mengenal bulan atau tahun. Satuannya <code>weeks</code>, <code>days</code>, <code>hours</code>, <code>minutes</code>, <code>seconds</code>, <code>milliseconds</code>, dan <code>microseconds</code>. Jadi <code>interval '1 month'</code> tidak punya padanan langsung.</p>`,
      ],
      cek: {
        q: "Sebuah berkas berisi tanggal <code>05/09/2025</code> yang maksudnya 5 September. Rekanmu membacanya dengan <code>strptime(teks, \"%m/%d/%Y\")</code>. Apa akibatnya?",
        opsi: [
          { t: "Error, karena format tidak cocok", kenapa: "05 sah sebagai bulan dan 09 sah sebagai hari, jadi tidak ada yang ditolak." },
          { t: "Terbaca 9 Mei 2025 tanpa peringatan", benar: true, kenapa: "Python mengikuti format yang kamu tulis. Pastikan urutan hari dan bulan ke pengirimnya." },
          { t: "Terbaca 5 September, Python menebak sendiri", kenapa: "<code>strptime</code> tidak menebak. Ia hanya mengikuti kode format." },
        ],
      },
      latihan: ["py-03-08", "py-03-07", "py-03-12"],
    },
    {
      title: "Setiap sistem menulis tanggalnya sendiri",
      isi: [
        `<p>Selain dua gaya di berkas pemasok, sistem lain mengirim <code>21-Sep-2024 17.41</code>. Kode format dipakai di dua arah: <code>strptime</code> membaca teks menjadi tanggal (<i>parse</i>), <code>strftime</code> menulis tanggal menjadi teks (<i>format</i>).</p>
<div class="tw"><table class="t"><tr><th>Kode</th><th>Artinya</th><th>Contoh</th></tr>
<tr><td><code>%d</code> <code>%m</code></td><td>hari dan bulan, dua angka</td><td><code>21</code>, <code>09</code></td></tr>
<tr><td><code>%Y</code> <code>%y</code></td><td>tahun empat atau dua angka</td><td><code>2024</code>, <code>24</code></td></tr>
<tr><td><code>%H</code> <code>%M</code> <code>%S</code></td><td>jam 24, menit, detik</td><td><code>17</code>, <code>41</code>, <code>00</code></td></tr>
<tr><td><code>%b</code> <code>%B</code></td><td>nama bulan singkat dan penuh (bahasa Inggris di pengaturan bawaan)</td><td><code>Sep</code>, <code>September</code></td></tr></table></div>`,
        { lang: "py", code: `import datetime as dt

waktu = dt.datetime.strptime("21-Sep-2024 17.41", "%d-%b-%Y %H.%M")
print(waktu)
print(waktu.date(), waktu.hour)
print(waktu.strftime("%d/%m/%Y %H:%M"))
print(waktu.isoformat())`, note: "Tanda baca di format harus sama persis dengan di teks. <code>isoformat()</code> menulis format ISO, pilihan aman untuk disimpan atau dikirim, karena urutan teksnya sama dengan urutan waktunya, selama semua nilainya memakai zona waktu yang sama." },
        `<p>Teks yang tidak cocok dengan format memberi <code>ValueError</code>, sehingga bisa masuk daftar baris gagal. Bandingkan tanggal sebagai tanggal, bukan teks: <code>"29/09/2025" &lt; "05/10/2025"</code> sebagai teks salah, karena teks dibandingkan huruf per huruf.</p>`,
        { lang: "py", code: `import datetime as dt

a = dt.datetime.strptime("29/09/2025", "%d/%m/%Y").date()
b = dt.datetime.strptime("05/10/2025", "%d/%m/%Y").date()
print("29/09/2025" < "05/10/2025")
print(a < b, (b - a).days)`, note: "Sebagai teks False, padahal 29 September memang lebih dulu. Sebagai tanggal True, selisihnya 6 hari." },
      ],
      cek: {
        q: "Teks <code>\"2025-09-16 08:30\"</code> dibaca dengan format <code>\"%Y-%m-%d\"</code>. Apa yang terjadi?",
        opsi: [
          { t: "Jamnya diabaikan", kenapa: "Seluruh teks harus cocok dengan format." },
          { t: "ValueError, ada teks yang tersisa", benar: true, kenapa: "Tambahkan <code>%H:%M</code> ke formatnya, atau potong teksnya dulu." },
          { t: "Jamnya menjadi 00:00", kenapa: "Python tidak membuang sisa teks diam-diam." },
        ],
      },
      latihan: ["py-03-22", "py-03-23"],
    },
    {
      title: "Jam 9 di London itu jam berapa di Jakarta?",
      isi: [
        `<p>Rekan di Inggris menulis jadwal pengiriman <code>09:00</code>. Nilai <code>datetime</code> tanpa zona waktu disebut <b>naive</b>: ia hanya angka jam, tanpa keterangan jam di mana. Yang membawa zona disebut <b>aware</b>. Untuk menghitung lintas negara, pakai yang aware.</p>`,
        { lang: "py", code: `import datetime as dt

wib = dt.timezone(dt.timedelta(hours=7))
utc = dt.timezone.utc

jakarta = dt.datetime(2025, 10, 31, 9, 0, tzinfo=wib)
print(jakarta)
print(jakarta.astimezone(utc))`, note: "<code>+07:00</code> menunjukkan selisih dari UTC, waktu acuan dunia. <code>.astimezone()</code> mengubah tampilan jam untuk saat yang sama: 09.00 WIB adalah 02.00 UTC." },
        `<p>Selisih tetap seperti itu cukup untuk Jakarta, yang tidak berubah sepanjang tahun. London berubah: di musim panas jamnya maju satu jam. Modul <code>zoneinfo</code> tahu aturan itu berdasarkan nama zona seperti <code>Europe/London</code>. Kode berikut dibaca di sini saja, karena mesin latihan tidak membawa data zona waktu. Hasilnya dari komputer yang memasang data itu:</p>`,
        { lang: "file", filename: "zona.py", code: `import datetime as dt
from zoneinfo import ZoneInfo

london = ZoneInfo("Europe/London")
jakarta = ZoneInfo("Asia/Jakarta")

for bulan in (1, 7):
    jadwal = dt.datetime(2025, bulan, 15, 9, 0, tzinfo=london)
    print(jadwal.astimezone(jakarta))`, note: "Keluarannya <code>2025-01-15 16:00:00+07:00</code> lalu <code>2025-07-15 15:00:00+07:00</code>. Jam 09.00 London yang sama menjadi 16.00 di Januari dan 15.00 di Juli." },
        `<p><code>zoneinfo</code> mengambil data zona dari sistem operasi. Windows tidak punya data itu, jadi pasang paket <code>tzdata</code> dengan <code>py -m pip install tzdata</code>. Tanpa data, muncul <code>ZoneInfoNotFoundError</code>.</p>
<aside class="kerja"><p>Kebiasaan yang umum: simpan waktu dalam UTC, ubah ke zona setempat hanya saat ditampilkan. Jangan mencampur naive dengan aware. Membandingkan dengan <code>&lt;</code> atau <code>&gt;</code> dan mengurangkan keduanya ditolak dengan <code>TypeError</code>, sedangkan <code>==</code> diam-diam memberi False.</p></aside>`,
      ],
      cek: {
        q: "Server menyimpan waktu pesanan naive tanpa catatan zona. Apa risikonya?",
        opsi: [
          { t: "Tidak ada, Python tahu zona komputernya", kenapa: "Nilai naive tidak menyimpan zona apa pun, dan komputer yang membacanya bisa berbeda." },
          { t: "Jamnya bisa dibaca sebagai zona yang salah", benar: true, kenapa: "Angka 09.00 bisa berarti WIB, UTC, atau London. Selisihnya sampai 7 jam." },
          { t: "Tanggalnya tidak bisa dikurangi", kenapa: "Dua nilai naive bisa dikurangi. Masalahnya pada maknanya." },
        ],
      },
      latihan: ["py-03-24"],
    },
    {
      title: "Barang mana yang paling mahal?",
      isi: [
        `<p>Tim pembelian ingin daftar harga baru diurutkan dari yang termahal. <code>sorted()</code> pada pasangan (kode, harga) akan mengurutkan menurut kode, karena isi pertama tuple itu kodenya. Kamu perlu memberi tahu bagian mana yang dibandingkan.</p>`,
        { lang: "py", code: `harga_baru = [("TK-10931", 63900), ("TK-10812", 229900), ("TK-10476", 34900),
              ("TK-10231", 141900), ("TK-11043", 55900)]

for sku, harga in sorted(harga_baru, key=lambda baris: baris[1], reverse=True):
    print(sku, harga)`, note: "TK-10812 (229900) di atas, TK-10476 (34900) paling bawah." },
        `<p><code>lambda baris: baris[1]</code> adalah fungsi kecil tanpa nama. Sebelum titik dua tertulis nama parameternya, sesudahnya nilai yang dikembalikan. Bentuk umumnya <code>lambda parameter: ekspresi</code>. Jadi ini sama dengan fungsi yang menerima <code>baris</code> lalu menjalankan <code>return baris[1]</code>. <code>sorted</code> memanggilnya untuk setiap isi, lalu mengurutkan menurut hasilnya. <code>reverse=True</code> membaliknya menjadi besar ke kecil.</p>
<h3>Fungsi lain yang menerima fungsi</h3>
<p>Baris 2 berkas pemasok harganya kosong. Sebelum mengubah teks menjadi angka, yang kosong perlu disisihkan.</p>`,
        { lang: "py", code: `teks_harga = ["63900", "", "229900", "34900"]

terisi = list(filter(lambda t: t != "", teks_harga))
angka = list(map(int, terisi))
print(terisi)
print(angka)
print([int(t) for t in teks_harga if t != ""])`, note: "<code>filter</code> menyimpan isi yang lolos syarat, <code>map</code> menjalankan <code>int</code> pada setiap isi. Baris terakhir memberi hasil yang sama dengan comprehension." },
        `<p>Bentuk umumnya <code>map(f, data)</code> dan <code>filter(f, data)</code>. <code>map</code> dan <code>filter</code> belum menghasilkan list, jadi bungkus dengan <code>list()</code>. Kalau kamu mengubah dan menyaring sekaligus, comprehension lebih ringkas.</p>
<p>Kalau yang dibutuhkan hanya jawaban ya atau tidak, ada <code>any(data)</code> (minimal satu benar) dan <code>all(data)</code> (semuanya benar).</p>`,
        { lang: "py", code: `teks_harga = ["63900", "", "229900", "34900"]

print(any([t == "" for t in teks_harga]))
print(all([t != "" for t in teks_harga]))
print(any([]), all([]))`, note: "Ada yang kosong, jadi <code>True</code> lalu <code>False</code>. Untuk list kosong, <code>any</code> memberi False dan <code>all</code> memberi True." },
      ],
      cek: {
        q: "Kamu memeriksa <code>all([h &gt; 0 for h in angka])</code> sebelum mengirim harga ke sistem, dan hasilnya <code>True</code>. Ternyata <code>angka</code> kosong karena berkasnya gagal terbaca. Apa pelajarannya?",
        opsi: [
          { t: "<code>all</code> rusak, seharusnya False", kenapa: "Ini perilaku yang memang ditetapkan: tidak ada isi yang melanggar syarat." },
          { t: "Periksa juga bahwa list-nya berisi, misalnya dengan <code>len()</code>", benar: true, kenapa: "<code>all</code> hanya menjawab apakah ada yang melanggar, bukan apakah ada datanya." },
          { t: "Ganti <code>all</code> dengan <code>any</code>", kenapa: "<code>any</code> cukup dengan satu harga positif, padahal kamu ingin semuanya positif." },
        ],
      },
      latihan: ["py-03-05", "py-03-06"],
    },
    {
      title: "61 baris, dikirim 25 sekali jalan",
      isi: [
        `<p>Sistem tujuan hanya menerima 25 baris per kiriman, dan satu kiriman disebut <b>batch</b>. 61 dibagi 25 adalah 2,44, jadi perlu 3 batch: sisa 11 baris tetap butuh kiriman sendiri. Membulatkan ke atas tersedia di modul <code>math</code>.</p>`,
        { lang: "py", code: `import math
from math import floor

print(math.ceil(61 / 25))
print(floor(61 / 25))
print(0.1 + 0.2 == 0.3, math.isclose(0.1 + 0.2, 0.3))`, note: "<code>ceil</code> membulatkan ke atas (3), <code>floor</code> ke bawah (2). <code>from math import floor</code> mengambil satu nama, sehingga dipanggil tanpa <code>math.</code> Bentuk umumnya <code>math.ceil(x)</code>, <code>math.floor(x)</code>, <code>math.isclose(a, b)</code>; <code>from math import ceil</code> bekerja sama untuk <code>ceil</code>." },
        `<p>Baris terakhir menunjukkan hal lain: bilangan pecahan (<code>float</code>) disimpan sebagai perkiraan, sehingga <code>0.1 + 0.2 == 0.3</code> bernilai False. Untuk membandingkan dua float, pakai <code>math.isclose</code>.</p>
<h3>Beberapa baris untuk dicek manual</h3>
<p>Atasanmu ingin mencocokkan lima baris acak dengan berkas asli. Modul <code>random</code> bisa memilihnya.</p>`,
        { lang: "py", code: `import random

random.seed(2025)
print(random.sample(range(1, 62), 5))

random.seed(2025)
print(random.sample(range(1, 62), 5))
print(random.randint(1, 61))`, note: "Dua baris pertama sama persis. <code>sample</code> memilih 5 nomor berbeda, <code>randint</code> satu bilangan dari 1 sampai 61, termasuk keduanya." },
        `<p><i>Seed</i> adalah nilai awal pembuat angka acak. Bentuknya <code>random.seed(angka)</code>, <code>random.sample(data, k)</code> (k isi berbeda), dan <code>random.randint(a, b)</code>. Seed yang sama memberi pilihan yang sama, sehingga rekanmu bisa memeriksa baris yang sama. Kalau versi Python-nya berbeda, pilihan <code>sample</code> bisa ikut berbeda. Dokumentasi Python hanya menjamin fungsi <code>random()</code> tetap memberi angka yang sama. Untuk password atau token (kode rahasia untuk masuk ke sistem), jangan pakai <code>random</code>. Dokumentasi Python menyarankan modul <code>secrets</code>.</p>
<h3>Yang sudah ada, dan yang harus dipasang</h3>
<p><code>math</code>, <code>datetime</code>, dan <code>random</code> termasuk <b>pustaka standar</b>: ikut terpasang bersama Python. <b>Pustaka pihak ketiga</b> dibuat pihak lain, misalnya pandas untuk data berbentuk tabel. Ia diambil dari <b>PyPI</b> (<i>Python Package Index</i>, gudang paket publik) dengan <b>pip</b>, program pemasang paket yang ikut di penginstal resmi Python. Di mesin latihan Dojo tidak ada yang perlu dipasang. Di laptop Windows perintahnya berbentuk <code>py -m pip …</code>:</p>`,
        { lang: "shell", code: `py -m pip --version
py -m pip install pandas
py -m pip install "pandas==3.0.2"
py -m pip list`, note: "Baris kedua memasang versi terbaru, baris ketiga versi tertentu supaya laptopmu dan server sama. Tanda kutip ganda dianjurkan di Windows. <code>pip list</code> menampilkan paket yang terpasang. Di Linux dan macOS, awalannya <code>python -m pip ...</code>." },
      ],
      cek: {
        q: "Kamu menulis <code>jumlah_batch = 61 // 25</code> untuk menentukan berapa kali mengirim. Apa yang terjadi?",
        opsi: [
          { t: "Terkirim 3 batch, semua baris sampai", kenapa: "<code>//</code> membulatkan ke bawah, jadi hasilnya 2." },
          { t: "Hanya 2 batch, 11 baris terakhir tidak terkirim", benar: true, kenapa: "Dua batch memuat 50 baris. Pakai <code>math.ceil(61 / 25)</code>." },
          { t: "Error, karena hasilnya tidak bulat", kenapa: "<code>//</code> selalu memberi hasil yang sudah dibulatkan ke bawah." },
        ],
      },
      latihan: ["py-03-11"],
    },
    {
      title: "Program berhenti. Baris mana yang salah?",
      isi: [
        `<p>Rekanmu menulis ulang fungsi harga dan lupa langkah <code>,00</code>. Kali ini ia tidak menghapus koma, sehingga programnya berhenti:</p>`,
        { lang: "py", code: `def bersihkan_harga(teks):
    t = teks.replace("Rp", "").replace(" ", "").replace(".", "")
    return int(t)

print(bersihkan_harga("Rp 63.900"))
print(bersihkan_harga("Rp141.900,00"))`, galat: "ValueError" },
        `<p>Error yang muncul saat program berjalan disebut <b>exception</b>. Laporan seperti di atas disebut <b>traceback</b>, dan cara membacanya dari bawah ke atas:</p>
<ol><li>Baris paling bawah: jenisnya <code>ValueError</code>, dan <code>int()</code> menerima teks <code>'141900,00'</code> yang bukan bilangan bulat.</li>
<li>Di atasnya: tempat kejadiannya, baris 3 di dalam <code>bersihkan_harga</code>.</li>
<li>Paling atas: siapa yang memanggil, baris 6 di kode utama (<code>&lt;module&gt;</code>).</li></ol>
<p>Di bawah setiap <code>File</code> tercetak isi baris kodenya. Di mesin latihan, nama berkasnya selalu <code>kodemu.py</code>. Di laptop, yang tampil nama berkasmu sendiri.</p>
<h3>Cetak nilai antaranya</h3>
<p>Kalau pesannya belum cukup, jalankan langkahnya satu per satu di luar fungsi:</p>`,
        { lang: "py", code: `teks = "Rp141.900,00"
t = teks.replace("Rp", "").replace(" ", "").replace(".", "")
print(t)
print(t.endswith(",00"))
print(int(t[:-3]))`, note: "<code>141900,00</code> masih membawa buntutnya. <code>.endswith()</code> memeriksa akhiran teks, dan <code>t[:-3]</code> membuang tiga karakter terakhir." },
        `<p>Jenis exception yang sering kamu temui:</p>
<div class="tw"><table class="t"><tr><th>Jenis</th><th>Artinya</th></tr>
<tr><td><code>ValueError</code></td><td>nilainya tidak sesuai, misalnya teks bukan angka</td></tr>
<tr><td><code>TypeError</code></td><td>jenis nilainya salah, misalnya teks ditambah angka</td></tr>
<tr><td><code>NameError</code></td><td>nama variabel belum ada</td></tr>
<tr><td><code>KeyError</code></td><td>kunci tidak ada di dict</td></tr>
<tr><td><code>ZeroDivisionError</code></td><td>membagi dengan nol</td></tr></table></div>`,
      ],
      cek: {
        q: "Traceback-mu berakhir dengan <code>KeyError: 'harga'</code>, dan di atasnya ada tiga baris <code>File</code>. Dari mana kamu mulai membaca?",
        opsi: [
          { t: "Dari baris <code>File</code> paling atas, karena itu yang pertama dijalankan", kenapa: "Itu hanya titik awal pemanggilan. Kesalahannya biasanya terlihat di bawah." },
          { t: "Dari baris paling bawah, lalu naik", benar: true, kenapa: "Di bawah ada jenis dan pesannya (kunci <code>harga</code> tidak ada), lalu baris di atasnya menunjukkan tempatnya." },
          { t: "Langsung tambahkan <code>try</code> di kode utama", kenapa: "Itu menutupi gejala sebelum kamu tahu dict mana yang kekurangan kunci." },
        ],
      },
    },
    {
      title: "Bagaimana kalau harganya memang tidak terbaca?",
      isi: [
        `<p>Ada teks yang tidak bisa diselamatkan aturan apa pun: harga kosong, atau salah ketik seperti <code>Rp 12.9OO</code> (huruf O, contoh buatan). Program harus bisa mencoba, gagal, lalu meneruskan. Untuk itu ada <code>try</code> dan <code>except</code>.</p>`,
        { lang: "py", code: `def ke_angka(teks):
    hasil = None
    try:
        hasil = int(teks)
    except ValueError as err:
        print("gagal:", err)
    else:
        print("berhasil:", hasil)
    finally:
        print("  selesai diperiksa")
    return hasil

print(ke_angka("192900"))
print(ke_angka("Rp 63.900"))`, note: "Teks pertama menjalankan <code>try</code>, <code>else</code>, lalu <code>finally</code>. Teks kedua gagal di <code>int()</code>, jadi yang jalan <code>except</code> lalu <code>finally</code>, dan hasilnya None." },
        `<p><code>else</code> hanya berjalan kalau tidak ada error. <code>finally</code> selalu berjalan, biasanya untuk membereskan sesuatu seperti menutup koneksi. <code>as err</code> menyimpan exception-nya supaya pesannya bisa dicatat. Beberapa jenis ditangkap sekaligus dengan <code>except (ValueError, TypeError):</code>.</p>
<aside class="jebak"><p>Selalu sebut jenisnya. <code>except:</code> kosong menangkap <i>semua</i> error, termasuk salah ketik nama variabel (<code>NameError</code>), sehingga kesalahan di kodemu sendiri (<i>bug</i>) ikut tersembunyi.</p></aside>
<h3>Membuat error sendiri dengan raise</h3>
<p><code>raise</code> memunculkan exception dengan pesan pilihanmu. Sebutkan apa yang salah beserta nilainya. Di dalam <code>except</code> pun boleh, untuk mengganti pesan bawaan dengan yang lebih jelas.</p>`,
        { lang: "py", code: `${BERSIHKAN_HARGA}
for teks in ["Rp141.900,00", "", "Rp 12.9OO"]:
    try:
        print(bersihkan_harga(teks))
    except ValueError as err:
        print("ditolak:", err)`, note: "Yang pertama menjadi 141900. Dua lainnya ditolak dengan alasan yang bisa langsung dipahami." },
        `<h3>assert dan isinstance</h3>
<p><code>isinstance(nilai, jenis)</code> memeriksa jenis sebuah nilai, misalnya <code>isinstance(63900, int)</code>, dan jenisnya boleh tuple seperti <code>(int, float)</code>. <code>assert kondisi, "pesan"</code> menghasilkan <code>AssertionError</code> kalau kondisinya salah.</p>`,
        { lang: "py", code: `hasil = 229900
assert isinstance(hasil, int), "hasil harus int"
print(isinstance(hasil, (int, float)), isinstance("229900", int))
print(isinstance(True, int))`, note: "<code>assert</code> lolos tanpa suara. Baris terakhir True, karena di Python <code>bool</code> termasuk jenis <code>int</code>: True bernilai 1 dan False bernilai 0." },
        `<p>Pakai <code>assert</code> untuk pemeriksaan saat mencoba kode, bukan untuk menyaring data di produksi (sistem yang dipakai sungguhan). Kalau Python dijalankan dengan pilihan <code>-O</code> (optimasi), semua <code>assert</code> dibuang. Untuk data, pakai <code>if</code> dan <code>raise</code>.</p>`,
      ],
      cek: {
        q: "Di dalam <code>try</code> kamu memanggil <code>bersihkan_harg(teks)</code> (salah ketik, kurang huruf a) dan menutupnya dengan <code>except ValueError:</code>. Apa yang terjadi?",
        opsi: [
          { t: "Baris itu dicatat sebagai harga rusak", kenapa: "Salah nama memunculkan <code>NameError</code>, yang tidak ditangkap <code>except ValueError</code>." },
          { t: "Program berhenti dengan <code>NameError</code>", benar: true, kenapa: "Itu yang kamu mau: kesalahan di kodemu terlihat, tidak menyamar sebagai data rusak." },
          { t: "Python memanggil fungsi yang namanya paling mirip", kenapa: "Python tidak menebak nama. Nama yang tidak ada adalah error." },
        ],
      },
      latihan: ["py-03-02", "py-03-09", "py-03-14"],
    },
    {
      title: "Supaya harga rusak tidak tertukar dengan bug",
      isi: [
        `<p><code>except ValueError</code> menangkap dua hal yang berbeda: harga pemasok yang rusak, dan <code>ValueError</code> dari kesalahan di kodemu sendiri. Kamu bisa membuat jenis error sendiri, sehingga yang ditangkap hanya kejadian yang kamu maksud.</p>
<p>Jenis error adalah sebuah <b>kelas</b> (<i>class</i>): cetakan untuk membuat nilai. Di sini kamu cukup memakai bentuk paling pendeknya. <code>class HargaRusak(Exception): pass</code> berarti "buat jenis error baru bernama HargaRusak, turunan dari <code>Exception</code> (error umum Python), tanpa tambahan apa pun".</p>`,
        { lang: "py", code: `class HargaRusak(Exception):
    pass

def baca_harga(teks):
    t = teks.replace("Rp", "").replace(".", "").strip()
    if t == "":
        raise HargaRusak("harga kosong")
    return int(t)

for teks in ["Rp 63.900", ""]:
    try:
        print(baca_harga(teks))
    except HargaRusak as err:
        print("ditolak:", err)`, note: "Harga kosong ditangkap sebagai <code>HargaRusak</code>. Error lain tetap menghentikan program, sehingga kesalahan kodemu terlihat." },
        `<p>Saat error lama diganti dengan error sendiri, tambahkan <code>from err</code>. Traceback lalu menyebut error lama sebagai sebab langsung, dan nilainya bisa diperiksa lewat <code>.__cause__</code>. Tanpa <code>from</code>, error lama tetap tampil, tetapi hanya dengan keterangan bahwa error baru terjadi saat menangani yang lama, seolah-olah error baru itu bug di penanganannya.</p>`,
        { lang: "py", code: `class HargaRusak(Exception):
    pass

def baca_harga(teks):
    try:
        return int(teks)
    except ValueError as err:
        raise HargaRusak(f"harga tidak bisa dibaca: {teks!r}") from err

try:
    baca_harga("12.9OO")
except HargaRusak as err:
    print(err)
    print(type(err.__cause__).__name__)`, note: "<code>{teks!r}</code> menulis teks beserta tanda kutipnya, sehingga spasi atau huruf aneh kelihatan. <code>__cause__</code> berisi ValueError asli." },
        `<p>Di pinggir pipeline kadang ada <code>except Exception as err:</code> yang mencatat lalu <code>raise</code> lagi (tanpa nama, supaya error yang sama diteruskan). Menangkap <code>Exception</code> lalu diam saja membuat pipeline tampak sukses padahal datanya hilang.</p>`,
      ],
      cek: {
        q: "Kenapa <code>raise HargaRusak(...) from err</code> lebih baik daripada tanpa <code>from err</code>?",
        opsi: [
          { t: "Program tidak berhenti", kenapa: "from tidak mengubah apakah error ditangkap." },
          { t: "Error lama ditandai sebagai sebabnya", benar: true, kenapa: "Traceback menyebut error lama sebagai sebab langsung, jadi pembacanya tahu penggantian itu disengaja." },
          { t: "Pesannya otomatis diterjemahkan", kenapa: "Pesan hanya yang kamu tulis." },
        ],
      },
      latihan: ["py-03-25", "py-03-26"],
    },
    {
      title: "Semua baris, satu kali jalan",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Purchasing team, chat</b><p>Please load the new supplier price list. Don't stop at the first bad row. Send us every rejected row with the reason.</p></blockquote>
<p>Kata penentunya <i>every rejected row</i>: setiap baris yang ditolak, beserta <i>reason</i> (alasannya). Kalau program berhenti di baris rusak pertama, kamu hanya tahu satu masalah, memperbaikinya, menjalankan ulang, lalu berhenti lagi.</p>
<p>Jalan keluarnya dua list, <code>bersih</code> dan <code>gagal</code>, dan <code>try</code> yang ditaruh <b>di dalam</b> perulangan. Contoh ini memakai enam baris, ditulis langsung di kode: lima yang tadi, ditambah baris 2.</p>`,
        { lang: "py", code: `${BERSIHKAN_HARGA}
upload = [
    (1, "Rp 63.900"),
    (2, ""),
    (3, "229.900"),
    (8, "34,900"),
    (11, "Rp141.900,00"),
    (12, "55.900"),
]

bersih, gagal = [], []
for no, teks in upload:
    try:
        bersih.append((no, bersihkan_harga(teks)))
    except ValueError as err:
        gagal.append((no, str(err)))

print(f"lolos: {len(bersih)}, gagal: {len(gagal)}")
for no, pesan in gagal:
    print(f"baris {no}: {pesan}")
print(bersih)`, note: "Lima baris lolos, baris 2 ditolak dengan alasan <code>harga kosong</code>, dan baris 3 sampai 12 tetap diproses. <code>str(err)</code> mengambil teks pesannya." },
        `<p>Daftar <code>gagal</code> itulah yang dikirim balik ke tim pembelian. Di soal terakhir bagian ini kamu menjalankan pola yang sama pada seluruh 61 baris, dengan kode produk dan tanggal ikut dibersihkan.</p>
<aside class="kerja"><p>Pertanyaan yang wajar muncul saat kodemu diperiksa rekan: "Kalau satu baris rusak, baris lain bagaimana?" Siapkan jawabannya dengan mencetak jumlah lolos dan gagal. Keduanya harus berjumlah sama dengan jumlah baris masuk: di sini 5 + 1 = 6.</p></aside>`,
      ],
      cek: {
        q: "Rekanmu menaruh <code>try</code> di luar, membungkus seluruh perulangan <code>for</code>. Berkasnya punya satu baris rusak di urutan kedua. Apa hasilnya?",
        opsi: [
          { t: "Sama saja: baris 2 dicatat, sisanya diproses", kenapa: "Setelah masuk <code>except</code>, Python tidak kembali ke dalam perulangan." },
          { t: "Baris 1 lolos, baris 2 dicatat, baris sesudahnya tidak diproses", benar: true, kenapa: "Exception keluar dari seluruh isi <code>try</code>, termasuk perulangannya." },
          { t: "Tidak ada baris yang lolos sama sekali", kenapa: "Baris 1 sudah masuk ke <code>bersih</code> sebelum error terjadi." },
        ],
      },
      latihan: ["py-03-10", "py-03-15"],
    },
  ],
  perintah: [
    { kelompok: "Fungsi", bentuk: "def nama(parameter, pilihan=bawaan):\n    return hasil", arti: "Membuat fungsi. Tanpa return, hasilnya None." },
    { bentuk: "nama_fungsi(nilai, nama=nilai)", arti: "Argumen posisi dulu, lalu argumen bernama." },
    { bentuk: "return a, b\nx, y = nama_fungsi()", arti: "Mengembalikan beberapa nilai sebagai tuple lalu membongkarnya." },
    { bentuk: "def f(x, daftar=None):\n    if daftar is None:\n        daftar = []", arti: "Cara aman untuk nilai bawaan berupa list, dict, atau set." },
    { bentuk: "def f(*args, **kwargs):\nf(*daftar, **pengaturan)", arti: "Mengumpulkan argumen tambahan, atau membongkar saat memanggil." },
    { bentuk: "global nama", arti: "Membuat penugasan di fungsi mengubah variabel global. Jarang diperlukan." },
    { bentuk: "\"\"\"Docstring.\"\"\"\nnama_fungsi.__doc__", arti: "Penjelasan fungsi, harus baris pertama isinya." },
    { bentuk: "lambda parameter: ekspresi", arti: "Fungsi kecil tanpa nama, biasanya untuk key=." },
    { bentuk: "map(f, data)\nfilter(f, data)", arti: "Menjalankan f pada setiap isi, atau menyaring. Bungkus dengan list()." },
    { bentuk: "any(data)\nall(data)", arti: "Ada satu yang benar, atau semuanya. all([]) True." },
    { kelompok: "Modul", bentuk: "import math\nfrom math import ceil\nimport datetime as dt", arti: "Mengambil modul, satu nama dari modul, atau memberi nama pendek." },
    { bentuk: "import math\nmath.ceil(x), math.floor(x), math.isclose(a, b)", arti: "Bulat ke atas, ke bawah, dan membandingkan float." },
    { bentuk: "import random\nrandom.seed(angka), random.sample(data, k), random.randint(a, b)", arti: "Pilihan acak yang bisa diulang dengan seed. Bukan untuk kata sandi." },
    { kelompok: "Tanggal dan waktu", bentuk: "import datetime as dt\ndt.datetime.strptime(teks, \"%d/%m/%Y\")\ndt.date.fromisoformat(teks)", arti: "Membaca teks menjadi tanggal. Format harus cocok penuh." },
    { bentuk: "nilai.strftime(format)\nnilai.isoformat()", arti: "Menulis tanggal menjadi teks." },
    { bentuk: "dt.date(2025, 10, 31).replace(day=1)\nhari - dt.timedelta(days=7)\n(b - a).days", arti: "Awal bulan, mundur sekian hari, selisih hari. timedelta tidak mengenal bulan." },
    { bentuk: "dt.timezone(dt.timedelta(hours=7))\nwaktu.astimezone(dt.timezone.utc)", arti: "Zona dengan selisih tetap, dan pindah tampilan zona." },
    { bentuk: "from zoneinfo import ZoneInfo\nZoneInfo(\"Europe/London\")", arti: "Zona bernama yang tahu jam musim panas. Di Windows perlu paket tzdata.", lain: true },
    { kelompok: "Error", bentuk: "try:\n    ...\nexcept ValueError as err:\n    ...\nelse:\n    ...\nfinally:\n    ...", arti: "else jalan kalau berhasil, finally selalu jalan. Sebut jenis errornya." },
    { bentuk: "except (ValueError, TypeError):", arti: "Menangkap beberapa jenis sekaligus." },
    { bentuk: "raise ValueError(\"pesan\")\nraise HargaRusak(\"pesan\") from err", arti: "Memunculkan error; from menandai error lama sebagai sebabnya." },
    { bentuk: "class HargaRusak(Exception):\n    pass", arti: "Jenis error buatan sendiri." },
    { bentuk: "assert syarat, \"pesan\"", arti: "Pemeriksaan saat mencoba kode; hilang dengan python -O." },
    { bentuk: "isinstance(nilai, (int, float))", arti: "Memeriksa jenis. True juga dianggap int." },
    { kelompok: "Paket (PowerShell)", bentuk: "py -m pip --version\npy -m pip install \"pandas==3.0.2\"\npy -m pip list", arti: "Memeriksa pip, memasang versi tertentu, melihat yang terpasang.", lain: true },
  ],
  tsql: [],
  summary: [
    "<code>def</code> membuat fungsi; <code>return</code> mengirim hasil. Fungsi tanpa <code>return</code> mengembalikan <code>None</code>.",
    "Nilai bawaan membuat argumen boleh tidak diisi; argumen bernama membuat panggilan jelas. Jangan memakai list atau dict sebagai nilai bawaan.",
    "<code>return a, b</code> mengembalikan tuple yang bisa dibongkar ke beberapa variabel.",
    "Variabel yang diisi di dalam fungsi bersifat lokal. Fungsi murni yang kecil mudah dicoba dan diperbaiki.",
    "Nilai bawaan dibuat sekali; pakai <code>None</code> untuk list atau dict. <code>*args</code> tuple, <code>**kwargs</code> dict. Nama dicari lokal, pembungkus, global, bawaan.",
    "Docstring di baris pertama menjelaskan janji fungsi. Simpan waktu dalam UTC; <code>zoneinfo</code> menangani jam musim panas.",
    "Jenis error sendiri (<code>class X(Exception): pass</code>) memisahkan data rusak dari bug; <code>from err</code> menandai penyebabnya.",
    "<code>lambda</code> cocok untuk <code>sorted(key=...)</code>. <code>any</code> dan <code>all</code> memeriksa kumpulan nilai; comprehension sering lebih jelas daripada <code>map</code>/<code>filter</code>.",
    "Pustaka standar (<code>math</code>, <code>datetime</code>, <code>random</code>) langsung bisa di-import; pustaka pihak ketiga dipasang dengan <code>py -m pip install</code>.",
    "<code>replace(day=1)</code> dan <code>timedelta</code> adalah padanan <code>DATE_TRUNC</code> dan <code>INTERVAL</code>; <code>strptime</code>/<code>strftime</code> padanan <code>TO_DATE</code>/<code>TO_CHAR</code>.",
    "Baca traceback dari bawah. Tangkap exception yang spesifik, <code>raise</code> dengan pesan yang jelas, dan kumpulkan baris gagal alih-alih berhenti di baris pertama.",
  ],
  drills,
};
