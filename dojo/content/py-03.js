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
  topik: "def, return, lambda, map, filter, import, datetime, math, random, try, except, raise",
  lead: "Pemasok mengirim daftar harga baru, dan setiap orang menulis harga dengan gayanya sendiri. Di bab ini kamu membungkus aturan pembersihannya dalam fungsi, membaca pesan error saat program berhenti, lalu memproses seluruh berkas tanpa tersandung di baris rusak pertama.",
  minutes: 90,
  goals: [
    "Membuat fungsi dengan <code>def</code>, parameter, nilai bawaan, argumen bernama, dan <code>return</code>, termasuk mengembalikan beberapa nilai sekaligus.",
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
  ],
  introduces: ["py:def","py:return","py:lambda","py:import math","py:import datetime","py:import random","py:try","py:except","py:finally","py:raise","py:assert","py:isinstance()","py:map()","py:filter()","py:any()","py:all()"],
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
        `<p><code>def</code> diikuti nama fungsi, kurung berisi <b>parameter</b>, lalu titik dua. Isinya menjorok. <code>teks</code> adalah parameter, yaitu nama yang menampung nilai masukan. Nilai yang kamu kirim, misalnya <code>"34,900"</code>, disebut <i>argumen</i>. <code>return</code> menghentikan fungsi dan mengirim hasilnya ke tempat fungsi dipanggil. Menulis <code>def</code> belum menjalankan isinya. Isinya baru berjalan saat dipanggil dengan nama dan tanda kurung.</p>
<p>Teks bertanda kutip tiga di baris pertama isi fungsi disebut <b>docstring</b>: penjelasan singkat tugas fungsi. Rekan yang membuka kodemu langsung tahu gunanya, dan ada alat yang mengumpulkannya menjadi halaman dokumentasi.</p>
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
print(total_bayar(63900, ongkir=15000))`, note: "<code>ongkir=15000</code> adalah <i>argumen bernama</i>. Ia lebih jelas daripada angka telanjang, boleh ditulis dalam urutan apa pun, tetapi harus sesudah argumen yang tanpa nama." },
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
      latihan: ["py-03-01", "py-03-04", "py-03-13"],
    },
    {
      title: "Sejak kapan harga baru berlaku?",
      isi: [
        `<p>Kolom tanggal berlaku di berkas yang sama ternyata punya dua gaya: <code>29/09/2025</code> di baris 1, <code>2025-09-16</code> di baris 2. Selama masih teks, tanggal tidak bisa dikurangi atau dibandingkan dengan benar.</p>
<p>Alat untuk tanggal tidak perlu kamu tulis sendiri. Python membawa banyak berkas kode siap pakai yang disebut <b>modul</b>. Tulis <code>import</code> diikuti namanya, lalu panggil isinya dengan titik. Untuk tanggal, modulnya <code>datetime</code>, dan dokumentasi Python menyarankan memberinya nama pendek dengan <code>import datetime as dt</code>.</p>`,
        { lang: "py", code: `import datetime as dt

def baca_tanggal(teks):
    if "/" in teks:
        return dt.datetime.strptime(teks, "%d/%m/%Y").date()
    return dt.date.fromisoformat(teks)

print(baca_tanggal("29/09/2025"))
print(baca_tanggal("2025-09-16"))`, note: "Keduanya keluar dengan bentuk yang sama, tahun-bulan-hari." },
        `<p>Bacaannya: kalau teksnya mengandung garis miring, baca dengan <code>strptime</code>. <code>%d</code> berarti hari dua angka, <code>%m</code> bulan, <code>%Y</code> tahun empat angka. Hasilnya tanggal beserta jam, jadi <code>.date()</code> membuang jamnya. Ini padanan <code>TO_DATE</code> di SQL. Teks bergaya tahun-bulan-hari (format <i>ISO</i>) cukup dibaca <code>date.fromisoformat</code>.</p>
<h3>Menghitung dengan tanggal</h3>
<p>Ada tiga jenis nilai yang sering dipakai: <code>date</code> (tanggal saja), <code>datetime</code> (tanggal dan jam), dan <code>timedelta</code> (lama waktu). Anggap hari ini 31 Oktober 2025:</p>`,
        { lang: "py", code: `import datetime as dt

hari_ini = dt.date(2025, 10, 31)
print(hari_ini.replace(day=1))
print(hari_ini - dt.timedelta(days=7))
print((hari_ini - dt.date(2025, 9, 29)).days)
print(hari_ini.strftime("%d-%m-%Y"))
print(dt.datetime(2025, 10, 31, 8, 30) + dt.timedelta(hours=2))`, note: "Berturut-turut: awal bulan (padanan <code>DATE_TRUNC('month', …)</code>), seminggu sebelumnya (<code>- interval '7 days'</code>), 32 hari sejak harga baris 1 berlaku, tanggal yang diubah menjadi teks (padanan <code>TO_CHAR</code>), dan jam 8.30 ditambah dua jam." },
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
      title: "Barang mana yang paling mahal?",
      isi: [
        `<p>Tim pembelian ingin daftar harga baru diurutkan dari yang termahal. <code>sorted()</code> pada pasangan (kode, harga) akan mengurutkan menurut kode, karena isi pertama tuple itu kodenya. Kamu perlu memberi tahu bagian mana yang dibandingkan.</p>`,
        { lang: "py", code: `harga_baru = [("TK-10931", 63900), ("TK-10812", 229900), ("TK-10476", 34900),
              ("TK-10231", 141900), ("TK-11043", 55900)]

for sku, harga in sorted(harga_baru, key=lambda baris: baris[1], reverse=True):
    print(sku, harga)`, note: "TK-10812 (229900) di atas, TK-10476 (34900) paling bawah." },
        `<p><code>lambda baris: baris[1]</code> adalah fungsi kecil tanpa nama. Sebelum titik dua tertulis nama parameternya, sesudahnya nilai yang dikembalikan. Jadi ini sama dengan fungsi yang menerima <code>baris</code> lalu menjalankan <code>return baris[1]</code>. <code>sorted</code> memanggilnya untuk setiap isi, lalu mengurutkan menurut hasilnya. <code>reverse=True</code> membaliknya menjadi besar ke kecil.</p>
<h3>Fungsi lain yang menerima fungsi</h3>
<p>Baris 2 berkas pemasok harganya kosong. Sebelum mengubah teks menjadi angka, yang kosong perlu disisihkan.</p>`,
        { lang: "py", code: `teks_harga = ["63900", "", "229900", "34900"]

terisi = list(filter(lambda t: t != "", teks_harga))
angka = list(map(int, terisi))
print(terisi)
print(angka)
print([int(t) for t in teks_harga if t != ""])`, note: "<code>filter</code> menyimpan isi yang lolos syarat, <code>map</code> menjalankan <code>int</code> pada setiap isi. Baris terakhir memberi hasil yang sama dengan comprehension." },
        `<p><code>map</code> dan <code>filter</code> belum menghasilkan list, jadi bungkus dengan <code>list()</code>. Menurut pendapat penulis kursus, comprehension lebih enak dibaca kalau kamu mengubah dan menyaring sekaligus.</p>
<p>Kalau yang dibutuhkan hanya jawaban ya atau tidak, ada <code>any()</code> (minimal satu benar) dan <code>all()</code> (semuanya benar).</p>`,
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
print(0.1 + 0.2 == 0.3, math.isclose(0.1 + 0.2, 0.3))`, note: "<code>ceil</code> membulatkan ke atas (3), <code>floor</code> ke bawah (2). <code>from math import floor</code> mengambil satu nama, sehingga dipanggil tanpa <code>math.</code>" },
        `<p>Baris terakhir menunjukkan hal lain: bilangan pecahan (<code>float</code>) disimpan sebagai perkiraan, sehingga <code>0.1 + 0.2 == 0.3</code> bernilai False. Untuk membandingkan dua float, pakai <code>math.isclose</code>.</p>
<h3>Beberapa baris untuk dicek manual</h3>
<p>Atasanmu ingin mencocokkan lima baris acak dengan berkas asli. Modul <code>random</code> bisa memilihnya.</p>`,
        { lang: "py", code: `import random

random.seed(2025)
print(random.sample(range(1, 62), 5))

random.seed(2025)
print(random.sample(range(1, 62), 5))
print(random.randint(1, 61))`, note: "Dua baris pertama sama persis. <code>sample</code> memilih 5 nomor berbeda, <code>randint</code> satu bilangan dari 1 sampai 61, termasuk keduanya." },
        `<p><i>Seed</i> adalah nilai awal pembuat angka acak. Seed yang sama memberi pilihan yang sama, sehingga rekanmu bisa memeriksa baris yang sama. Kalau versi Python-nya berbeda, pilihan <code>sample</code> bisa ikut berbeda. Dokumentasi Python hanya menjamin fungsi <code>random()</code> tetap memberi angka yang sama. Untuk password atau token (kode rahasia untuk masuk ke sistem), jangan pakai <code>random</code>. Dokumentasi Python menyarankan modul <code>secrets</code>.</p>
<h3>Yang sudah ada, dan yang harus dipasang</h3>
<p><code>math</code>, <code>datetime</code>, dan <code>random</code> termasuk <b>pustaka standar</b>: ikut terpasang bersama Python. <b>Pustaka pihak ketiga</b> dibuat pihak lain, misalnya pandas untuk data berbentuk tabel. Ia diambil dari <b>PyPI</b> (<i>Python Package Index</i>, gudang paket publik) dengan <b>pip</b>, program pemasang paket yang ikut di penginstal resmi Python. Di mesin latihan Dojo tidak ada yang perlu dipasang. Di laptop Windows:</p>`,
        { lang: "shell", code: `py -m pip --version
py -m pip install pandas
py -m pip install "pandas==3.0.2"
py -m pip list`, note: "Baris kedua memasang versi terbaru, baris ketiga versi tertentu supaya laptopmu dan server sama. Tanda kutip ganda dianjurkan di Windows. <code>pip list</code> menampilkan paket yang terpasang. Di Linux dan macOS, awalannya <code>python -m pip</code>." },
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
<p><code>isinstance(nilai, jenis)</code> memeriksa jenis sebuah nilai, dan jenisnya boleh tuple seperti <code>(int, float)</code>. <code>assert kondisi, "pesan"</code> menghasilkan <code>AssertionError</code> kalau kondisinya salah.</p>`,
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
  tsql: [],
  summary: [
    "<code>def</code> membuat fungsi; <code>return</code> mengirim hasil. Fungsi tanpa <code>return</code> mengembalikan <code>None</code>.",
    "Nilai bawaan membuat argumen boleh tidak diisi; argumen bernama membuat panggilan jelas. Jangan memakai list atau dict sebagai nilai bawaan.",
    "<code>return a, b</code> mengembalikan tuple yang bisa dibongkar ke beberapa variabel.",
    "Variabel yang diisi di dalam fungsi bersifat lokal. Fungsi murni yang kecil mudah dicoba dan diperbaiki.",
    "<code>lambda</code> cocok untuk <code>sorted(key=...)</code>. <code>any</code> dan <code>all</code> memeriksa kumpulan nilai; comprehension sering lebih jelas daripada <code>map</code>/<code>filter</code>.",
    "Pustaka standar (<code>math</code>, <code>datetime</code>, <code>random</code>) langsung bisa di-import; pustaka pihak ketiga dipasang dengan <code>py -m pip install</code>.",
    "<code>replace(day=1)</code> dan <code>timedelta</code> adalah padanan <code>DATE_TRUNC</code> dan <code>INTERVAL</code>; <code>strptime</code>/<code>strftime</code> padanan <code>TO_DATE</code>/<code>TO_CHAR</code>.",
    "Baca traceback dari bawah. Tangkap exception yang spesifik, <code>raise</code> dengan pesan yang jelas, dan kumpulkan baris gagal alih-alih berhenti di baris pertama.",
  ],
  drills,
};
