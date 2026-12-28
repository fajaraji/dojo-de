// Bab 11 Python: data yang lebih besar dari memori. Ukur, kecilkan, potong, ganti alat, lalu menunggu melawan menghitung.
// Perilaku yang bisa dijalankan dibuktikan di Pyodide (Python 3.14, pandas 3.0, pyarrow 22). Polars, DuckDB, thread, dan proses
// hanya dibaca. Daftar klaim dan URL: docs/riset/2026-12-28-sumber-py-11.md.
// Kasus: skrip rekan yang mengolah ekspor kejadian web membuat laptopnya macet.
import { drills } from "./soal/py-11.js";

const EV = `import pyarrow
import pandas as pd

ev = pd.read_csv("/data/raw/web_events.csv")
`;

const BESAR = `import pyarrow
import pandas as pd

ev = pd.read_csv("/data/raw/web_events.csv")
pd.concat([ev] * 20).to_csv("besar.csv", index=False)
`;

export default {
  id: "py-11",
  part: "python",
  title: "Data yang lebih besar dari memori",
  topik: "memory_usage, category, NumPy, chunksize, tracemalloc, pyarrow.dataset, timeit, cProfile, O(n), Polars, DuckDB, GIL, thread, multiprocessing, concurrent.futures, asyncio",
  lead: "Skrip rekanmu yang mengolah ekspor kejadian web membuat laptopnya berhenti merespons. Di bab ini kamu mengukur dulu, lalu mengecilkan data, memotongnya, memilih alat yang tepat, dan memutuskan kapan pekerjaan perlu dibagi ke beberapa thread, proses, atau coroutine.",
  minutes: 240,
  goals: [
    "Mengukur memori DataFrame dengan <code>memory_usage(deep=True)</code> dan memperkirakan ukuran untuk data yang lebih besar.",
    "Mengecilkan data dengan <code>category</code>, tipe angka NumPy yang pas, dan membaca kolom seperlunya.",
    "Mengolah berkas besar per potongan dengan <code>chunksize</code> dan <code>pyarrow.dataset</code>, serta menggabungkan hasilnya dengan benar.",
    "Mencari bagian lambat dengan <code>timeit</code> dan <code>cProfile</code>, dan menjelaskan O(1), O(n), dan O(n²) dari percobaan.",
    "Membaca kode Polars dan DuckDB, dan menentukan kapan pantas pindah dari pandas.",
    "Membedakan pekerjaan yang banyak menunggu dari yang banyak menghitung, lalu memilih thread, proses, atau <code>asyncio</code>.",
  ],
  terms: [
    { term: "RAM", def: "Memori kerja komputer. Data yang sedang diolah pandas harus muat di sini. Jauh lebih cepat daripada disk, dan jauh lebih kecil." },
    { term: "downcast", def: "Mengganti tipe angka dengan tipe yang lebih kecil yang masih memuat semua nilainya." },
    { term: "vektorisasi", def: "Menulis hitungan sebagai operasi pada seluruh deretan angka sekaligus, sehingga perulangannya berjalan di dalam pustaka, bukan di kode Python." },
    { term: "profiler", def: "Alat yang mencatat berapa kali setiap fungsi dipanggil dan berapa lama, untuk menemukan bagian yang lambat." },
    { term: "lazy", def: "Cara kerja yang hanya mencatat langkah, dan baru mengerjakannya saat hasil diminta." },
    { term: "I/O-bound", def: "Pekerjaan yang waktunya habis untuk menunggu masukan atau keluaran: jaringan, disk, database." },
    { term: "CPU-bound", def: "Pekerjaan yang waktunya habis untuk menghitung di prosesor." },
    { term: "GIL", def: "<i>Global Interpreter Lock</i>: kunci di Python (CPython) biasa yang membuat hanya satu thread menjalankan kode Python pada satu saat." },
    { term: "thread", def: "Jalur kerja di dalam satu program. Semua thread berbagi memori yang sama." },
    { term: "coroutine", def: "Fungsi yang ditulis dengan <code>async def</code> dan bisa berhenti sementara di <code>await</code> supaya pekerjaan lain jalan." },
  ],
  introduces: ["py:async", "py:await", "py:import asyncio", "py:import timeit", "py:import cProfile", "py:import pstats"],
  sections: [
    {
      title: "Laptop rekanmu berhenti merespons",
      topik: "memory_usage, deep=True",
      isi: [
        `<p>Rekanmu mengirim pesan: "Skrip laporanku jalan untuk data dua bulan. Begitu kuberi ekspor beberapa tahun, laptopku macet." pandas menaruh seluruh tabel di <b>RAM</b>, memori kerja komputer. Kalau tabelnya lebih besar daripada RAM yang tersisa, komputer mulai meminjam disk yang jauh lebih lambat, atau skripnya berhenti dengan <code>MemoryError</code>.</p>
<p>Sebelum mengubah apa pun, ukur. <code>memory_usage(deep=True)</code> memberi jumlah byte setiap kolom. Data latihan hanya 23559 kejadian, jadi kita hitung byte per baris lalu mengalikannya.</p>`,
        { lang: "py", code: `${EV}
per_kolom = ev.memory_usage(deep=True)
print(per_kolom)
total = per_kolom.sum()
print(len(ev), total)
per_baris = total / len(ev)
print(round(per_baris))
print(round(per_baris * 100_000_000 / 1e9, 1), "GB untuk 100 juta baris")`, note: "Sekitar 75 byte per baris. Seratus juta baris berarti 7,5 GB hanya untuk menyimpan tabelnya, belum termasuk salinan sementara saat diolah. <code>1e9</code> berarti satu miliar byte, dan garis bawah di <code>100_000_000</code> hanya pemisah ribuan." },
        `<p>Baris <code>Index</code> adalah memori label baris. <code>df.info(memory_usage="deep")</code> menampilkan angka totalnya. Saat <code>read_csv</code>, <code>merge</code>, atau <code>sort_values</code> bekerja, sering ada lebih dari satu salinan data di RAM, jadi puncaknya lebih tinggi daripada ukuran tabel jadinya. Perkiraan kasar ini cukup untuk memutuskan: muat dengan longgar, mepet, atau tidak muat.</p>
<aside class="tips"><p>Contoh di bab ini memulai dengan <code>import pyarrow</code> supaya pandas pasti menyimpan teks dengan pyarrow. Di laptop tanpa pyarrow, teks disimpan dengan cara lain yang lebih boros, jadi angkamu bisa berbeda.</p></aside>`,
      ],
      cek: {
        q: "Tabel 1 juta baris memakai 200 MB. Ekspor tahunan berisi 60 juta baris dengan kolom yang sama. Laptopmu punya RAM 16 GB. Apa kesimpulannya?",
        opsi: [
          { t: "Sekitar 12 GB, terlalu mepet untuk diolah utuh", benar: true, kenapa: "60 kali 200 MB adalah 12 GB, dan sistem serta salinan sementara juga butuh tempat." },
          { t: "Aman, karena 12 GB masih di bawah 16 GB", kenapa: "Sistem operasi memakai sebagian RAM, dan merge atau sort membuat salinan." },
          { t: "Tidak bisa diperkirakan sebelum dibaca", kenapa: "Byte per baris dari sampel memberi perkiraan yang cukup untuk memutuskan." },
        ],
      },
      latihan: ["py-11-01"],
    },
    {
      title: "Kolom mana yang paling rakus?",
      topik: "memory_usage, deep, object, str",
      isi: [
        `<p>Dari daftar tadi, <code>event_ts</code> memakai 636093 byte, sedangkan <code>event_id</code> 188472 byte. Kolom teks hampir selalu yang paling boros. Kolom angka <code>int64</code> memakai tepat 8 byte per baris: 23559 × 8 = 188472.</p>
<p>Kenapa ada <code>deep=True</code>? Kode lama, atau pandas tanpa pyarrow, bisa menyimpan teks sebagai tipe <code>object</code>: kolomnya hanya berisi penunjuk 4 atau 8 byte ke teks yang disimpan di tempat lain. Tanpa <code>deep=True</code>, teksnya tidak ikut dihitung.</p>`,
        { lang: "py", code: `${EV}
lama = ev.astype({"event_type": object, "page": object, "event_ts": object})
print(lama.memory_usage().sum())
print(lama.memory_usage(deep=True).sum())
print(ev.memory_usage(deep=True).sum())`, note: "Untuk kolom <code>object</code> yang sama, tanpa <code>deep</code> hanya 659724 byte, dengan <code>deep</code> 2978843. Tipe <code>str</code> dengan pyarrow hanya 1777334. Mesin Dojo adalah Python 32-bit, jadi penunjuknya 4 byte; di laptop 64-bit angka <code>object</code> lebih besar." },
        `<div class="tw"><table class="t"><tr><th>Yang dilihat</th><th>Artinya</th></tr>
<tr><td><code>memory_usage()</code></td><td>Byte per kolom; isi teks bertipe <code>object</code> tidak dihitung</td></tr>
<tr><td><code>memory_usage(deep=True)</code></td><td>Ikut menghitung isi setiap objek. Lebih lambat, tetapi jujur</td></tr></table></div>
<p>Jadi biasakan selalu <code>deep=True</code>. Ada tiga cara mengecilkan, dan dicoba satu per satu di tiga halaman berikutnya: teks berulang, angka yang tipenya kebesaran, dan kolom yang tidak perlu.</p>`,
      ],
      cek: {
        q: "Rekanmu bilang tabelnya hanya 80 MB menurut <code>df.memory_usage().sum()</code>, padahal prosesnya memakai gigabyte. Banyak kolomnya bertipe <code>object</code>. Kenapa?",
        opsi: [
          { t: "Isi teksnya tidak dihitung tanpa <code>deep=True</code>", benar: true, kenapa: "Yang dihitung hanya penunjuknya, sedangkan teksnya berada di tempat lain." },
          { t: "<code>memory_usage</code> menghitung dalam kilobyte", kenapa: "Angka yang dikembalikan satuannya byte, bukan kilobyte." },
          { t: "Kolom <code>object</code> disimpan di disk", kenapa: "Semua kolom DataFrame berada di RAM." },
        ],
      },
      latihan: ["py-11-02"],
    },
    {
      title: "Teks yang sama ditulis dua puluh ribu kali",
      topik: "category, cat.codes, cat.categories",
      isi: [
        `<p><code>event_type</code> hanya punya lima nilai berbeda, tetapi teksnya disimpan ulang di 23559 baris. Tipe <code>category</code> menyimpan daftar nilai <b>sekali</b>, lalu setiap baris hanya berisi nomor kecil.</p>`,
        { lang: "py", code: `${EV}
kat = ev["event_type"].astype("category")
print(kat.cat.categories.tolist())
print(kat.head(4).tolist())
print(kat.cat.codes.head(4).tolist(), kat.cat.codes.dtype)
for nama in ["event_type", "page", "event_ts"]:
    print(nama, ev[nama].nunique(), ev[nama].memory_usage(deep=True), ev[nama].astype("category").memory_usage(deep=True))`, note: "Nomor 4 berarti <code>view</code>, nilai kelima di daftar (hitungan mulai 0). <code>event_type</code> turun dari 320902 menjadi 23709 byte (keduanya termasuk 72 byte label baris) dan <code>page</code> (154 nilai) dari 443467 menjadi 50867. <code>event_ts</code> hampir semuanya unik, dan sebagai category justru <b>lebih besar</b>." },
        `<p>Aturan praktisnya: pakai <code>category</code> untuk kolom yang nilainya sedikit dan berulang (status, channel, jenis kejadian, kode kota). Jangan untuk kolom yang hampir unik, karena daftarnya sebesar datanya ditambah nomornya. Bisa langsung diminta saat membaca: <code>read_csv(..., dtype={"event_type": "category"})</code>.</p>
<p>Dua hal yang sering mengejutkan. Menulis nilai yang tidak ada di daftar ditolak, dan menumpuk dua kolom category dengan daftar berbeda mengembalikannya menjadi teks biasa.</p>`,
        { lang: "py", code: `import pyarrow
import pandas as pd

a = pd.Series(["view", "search"], dtype="category")
try:
    a.iloc[0] = "refund"
except TypeError as e:
    print("TypeError")
a = a.cat.add_categories(["refund"])
a.iloc[0] = "refund"
print(a.tolist())

b = pd.Series(["purchase"], dtype="category")
print(pd.concat([a, b]).dtype)`, note: "<code>add_categories</code> mendaftarkan nilai baru lebih dulu. Hasil <code>concat</code> bertipe <code>str</code>, jadi penghematannya hilang tanpa pesan. Pada <code>groupby</code> kolom category, kategori yang tidak punya baris tidak ditampilkan secara bawaan di pandas 3.0 (<code>observed=True</code>)." },
      ],
      cek: {
        q: "Kolom mana yang paling diuntungkan menjadi <code>category</code>?",
        opsi: [
          { t: "Metode bayar di 50 juta baris, 4 nilai berbeda", benar: true, kenapa: "Daftarnya kecil dan setiap baris tinggal menyimpan nomor." },
          { t: "Nomor transaksi di 50 juta baris, semuanya unik", kenapa: "Daftar nilainya sebesar kolomnya sendiri, ditambah nomor per baris." },
          { t: "Catatan bebas dari pelanggan, hampir tak pernah sama", kenapa: "Teks yang jarang berulang tidak menghemat apa pun." },
        ],
      },
      latihan: ["py-11-03"],
    },
    {
      title: "Angka kecil tidak butuh delapan byte",
      topik: "NumPy, int8, int16, int32, nbytes, to_numeric downcast",
      isi: [
        `<p>Kolom angka di pandas disimpan sebagai array <b>NumPy</b>, pustaka hitung angka di balik pandas. Array adalah deretan nilai dengan tipe yang sama dan ukuran yang tetap per nilai. <code>nbytes</code> menunjukkan total byte-nya.</p>`,
        { lang: "py", code: `import numpy as np

a = np.arange(1_000_000, dtype="int64")
print(a.dtype, a.nbytes)
print(a.astype("int32").nbytes)
for tipe in ["int8", "int16", "int32"]:
    print(tipe, np.iinfo(tipe).min, np.iinfo(tipe).max)`, note: "<code>np.arange(n)</code> membuat deretan 0 sampai n-1, seperti <code>range</code>. Angka di belakang <code>int</code> adalah banyaknya bit: <code>int16</code> memakai 2 byte dan memuat sampai 32767." },
        `<p><code>pd.to_numeric(..., downcast="integer")</code> memilih tipe bulat terkecil yang memuat semua nilai <b>yang ada sekarang</b>.</p>`,
        { lang: "py", code: `${EV}
for nama in ["event_id", "customer_id"]:
    kecil = pd.to_numeric(ev[nama], downcast="integer")
    print(nama, ev[nama].max(), ev[nama].dtype, ev[nama].memory_usage(index=False), kecil.dtype, kecil.memory_usage(index=False))`, note: "Keduanya turun dari 188472 menjadi 47118 byte. Tetapi <code>event_id</code> sudah 23559 dari batas 32767: ekspor bulan depan tidak akan muat lagi di <code>int16</code>." },
        `<p>Bahaya yang lebih besar: hitungan pada tipe kecil bisa <b>meluap diam-diam</b>. Hasil yang melewati batas berputar ke angka negatif, tanpa error.</p>`,
        { lang: "py", code: `import pandas as pd

qty = pd.Series([1, 2, 3], dtype="int8")
print((qty * 100).tolist())
print((qty.astype("int32") * 100).tolist())`, note: "200 tidak muat di <code>int8</code> (batas 127), sehingga keluar -56. Downcast hanya untuk kolom yang batasnya kamu tahu, misalnya kode atau umur, dan jangan untuk kolom uang yang akan dijumlah atau dikalikan." },
      ],
      cek: {
        q: "Kolom <code>stok</code> diubah ke <code>int16</code> karena nilai terbesarnya 30000. Skrip lalu menghitung <code>stok * 2</code>. Apa risikonya?",
        opsi: [
          { t: "Hasil di atas 32767 meluap tanpa peringatan", benar: true, kenapa: "60000 tidak muat, dan angkanya berputar menjadi negatif." },
          { t: "pandas otomatis menaikkan tipenya", kenapa: "Perkalian dengan angka tetap mempertahankan tipe kolom." },
          { t: "Skrip berhenti dengan <code>OverflowError</code>", kenapa: "Luapan pada operasi array tidak memunculkan error." },
        ],
      },
      latihan: ["py-11-04"],
    },
    {
      title: "Kolom yang tidak dipakai, tidak usah dibaca",
      topik: "usecols, dtype, parse_dates",
      isi: [
        `<p>Laporan rekanmu hanya butuh pelanggan dan jenis kejadian. <code>event_ts</code> dan <code>page</code> tidak dipakai, tetapi ikut dimuat. Kolom paling murah adalah kolom yang tidak pernah dibaca.</p>`,
        { lang: "py", code: `${EV}
hemat = pd.read_csv("/data/raw/web_events.csv",
                    usecols=["customer_id", "event_type"],
                    dtype={"customer_id": "int32", "event_type": "category"})
print(ev.memory_usage(deep=True).sum(), hemat.memory_usage(deep=True).sum())
print(round(ev.memory_usage(deep=True).sum() / hemat.memory_usage(deep=True).sum()))
print(hemat["event_type"].value_counts())`, note: "Dari 1,78 MB menjadi sekitar 0,12 MB, kira-kira 15 kali lebih kecil, dengan jawaban yang sama. Ini berlaku juga untuk 100 juta baris." },
        `<div class="tw"><table class="t"><tr><th>Argumen <code>read_csv</code></th><th>Gunanya</th></tr>
<tr><td><code>usecols=[...]</code></td><td>Hanya kolom ini yang dimuat</td></tr>
<tr><td><code>dtype={...}</code></td><td>Tipe ditentukan sejak membaca, bukan diubah sesudahnya</td></tr>
<tr><td><code>parse_dates=[...]</code></td><td>Tanggal menjadi tipe tanggal (8 byte), lebih kecil daripada teksnya</td></tr>
<tr><td><code>nrows=n</code></td><td>Hanya n baris pertama, untuk mencoba-coba</td></tr></table></div>
<p>Berkas <b>Parquet</b> (kamu sudah bertemu di <a href="#py-06">pandas 2</a>) menyimpan data per kolom, sehingga <code>read_parquet(..., columns=[...])</code> benar-benar hanya membaca kolom itu dari disk. CSV tetap harus dibaca baris demi baris walaupun kolomnya dibuang.</p>`,
      ],
      cek: {
        q: "Berkas CSV 20 GB punya 80 kolom, dan laporanmu memakai 4. Apa langkah pertama yang paling murah?",
        opsi: [
          { t: "Beri <code>usecols</code> berisi 4 kolom itu", benar: true, kenapa: "76 kolom lain tidak pernah masuk ke DataFrame." },
          { t: "Baca semua, lalu <code>drop</code> yang tidak perlu", kenapa: "Semuanya sudah terlanjur dimuat ke RAM sebelum dibuang." },
          { t: "Pindah ke komputer dengan RAM dua kali lipat", kenapa: "Mahal dan belum tentu perlu, karena sebagian besar data tidak dipakai." },
        ],
      },
      latihan: ["py-11-05"],
    },
    {
      title: "Masih tidak muat: baca sepotong demi sepotong",
      topik: "chunksize, tracemalloc",
      isi: [
        `<p>Sesudah dikecilkan, ekspor beberapa tahun masih lebih besar daripada RAM. Kalau yang diminta hanya ringkasan, seluruh baris tidak perlu ada di memori sekaligus. <code>read_csv(..., chunksize=20000)</code> tidak mengembalikan DataFrame, melainkan iterator: setiap putaran <code>for</code> memberi DataFrame berisi 20000 baris berikutnya.</p>
<p>Data latihan terlalu kecil untuk memperlihatkan bedanya, jadi contoh ini membuat <code>besar.csv</code> berisi 20 salinannya. Puncak memori diukur dengan <code>tracemalloc</code>, seperti di bab <a href="#py-08">class dan generator</a>.</p>`,
        { lang: "py", code: `${BESAR}
import tracemalloc

tracemalloc.start()
utuh = pd.read_csv("besar.csv", usecols=["customer_id"])["customer_id"].value_counts()
_, puncak_utuh = tracemalloc.get_traced_memory()
tracemalloc.stop()

tracemalloc.start()
total = None
for potongan in pd.read_csv("besar.csv", usecols=["customer_id"], chunksize=20000):
    hitung = potongan["customer_id"].value_counts()
    total = hitung if total is None else total.add(hitung, fill_value=0)
_, puncak_potong = tracemalloc.get_traced_memory()
tracemalloc.stop()

print(int(utuh.sum()), int(total.sum()))
print(utuh.sort_index().tolist() == total.sort_index().astype(int).tolist())
print("puncak potongan kurang dari seperlima:", puncak_potong < puncak_utuh / 5)`, note: "471180 baris diolah dua cara dengan hasil yang sama. Di mesin penulis puncaknya sekitar 14 MB melawan 1,8 MB. <code>add(..., fill_value=0)</code> menjumlah dua hitungan menurut pelanggan, dan menganggap pelanggan yang belum ada sebagai 0." },
        `<p>Pola umumnya: baca potongan, saring atau ringkas, simpan <b>hasil kecilnya</b>, buang potongannya. Mengumpulkan semua potongan ke dalam list lalu <code>pd.concat</code> hanya aman kalau tiap potongan sudah disaring jauh lebih kecil.</p>
<aside class="jebak"><p><code>tracemalloc</code> hanya melihat memori yang dipesan lewat Python dan NumPy. Teks bertipe <code>str</code> yang disimpan pyarrow tidak ikut terhitung. Itu sebabnya contoh ini memakai kolom angka. Untuk ukuran DataFrame, pakai <code>memory_usage(deep=True)</code>; untuk seluruh proses, lihat Task Manager.</p></aside>`,
      ],
      cek: {
        q: "Kamu memakai <code>chunksize</code>, tetapi setiap potongan ditaruh ke list dan digabung di akhir tanpa disaring. Apa hasilnya?",
        opsi: [
          { t: "Memori tetap penuh, karena semua baris terkumpul", benar: true, kenapa: "Memotong hanya menolong kalau yang disimpan lebih kecil daripada yang dibaca." },
          { t: "Memori hemat, karena dibaca bertahap", kenapa: "Potongan yang disimpan di list tetap berada di RAM." },
          { t: "Sebagian baris hilang di sambungan potongan", kenapa: "Potongan tidak tumpang tindih dan tidak ada yang hilang." },
        ],
      },
      latihan: ["py-11-06"],
    },
    {
      title: "Angka per potongan tidak bisa langsung dijumlah",
      topik: "chunksize, mean, nunique",
      isi: [
        `<p>Rekanmu menghitung "pelanggan unik" per potongan lalu menjumlahkannya, dan mendapat angka yang jauh lebih besar daripada jumlah pelanggan. Tidak semua ringkasan bisa digabung begitu saja.</p>`,
        { lang: "py", code: `${EV}
salah = 0
unik = set()
for potongan in pd.read_csv("/data/raw/web_events.csv", chunksize=10000):
    n = potongan["customer_id"].nunique()
    print(len(potongan), n)
    salah += n
    unik.update(potongan["customer_id"])
print(salah, len(unik), ev["customer_id"].nunique())`, note: "Jumlah per potongan 1065, padahal pelanggannya 450: orang yang muncul di tiga potongan terhitung tiga kali. Kumpulkan nilainya dalam <code>set</code>. <code>set</code> ini sebesar banyaknya nilai unik, bukan banyaknya baris." },
        `<p>Rata-rata juga begitu: rata-rata dari rata-rata potongan salah kalau potongannya tidak sama besar. Simpan <b>jumlah dan banyaknya</b>, lalu bagi di akhir.</p>`,
        { lang: "py", code: `import pandas as pd

potongan = [pd.Series([10, 10, 10, 10]), pd.Series([100])]
print(sum(p.mean() for p in potongan) / len(potongan))
jumlah = sum(p.sum() for p in potongan)
banyak = sum(p.count() for p in potongan)
print(jumlah / banyak)`, note: "Cara pertama 55, yang benar 28." },
        `<div class="tw"><table class="t"><tr><th>Ringkasan</th><th>Yang disimpan per potongan</th></tr>
<tr><td>jumlah, banyak, maksimum, minimum</td><td>angkanya, lalu digabung dengan operasi yang sama</td></tr>
<tr><td>rata-rata</td><td>jumlah dan banyak</td></tr>
<tr><td>jumlah per kelompok</td><td>Series per kelompok, digabung dengan <code>add(fill_value=0)</code></td></tr>
<tr><td>nilai unik</td><td><code>set</code></td></tr>
<tr><td>median, persentil, duplikat lintas potongan, join dua tabel besar</td><td>sulit; pakai DuckDB, Polars, atau database</td></tr></table></div>`,
      ],
      cek: {
        q: "Penjualan harian dibaca per potongan. Mana yang <b>tidak</b> bisa didapat dengan menggabung hasil potongan secara sederhana?",
        opsi: [
          { t: "Median nilai transaksi", benar: true, kenapa: "Median butuh urutan seluruh nilai; median dari median bukan median keseluruhan." },
          { t: "Total nilai transaksi", kenapa: "Total setiap potongan tinggal dijumlahkan menjadi satu." },
          { t: "Nilai transaksi terbesar", kenapa: "Ambil terbesar dari setiap potongan, lalu terbesar dari semuanya." },
        ],
      },
      latihan: ["py-11-07"],
    },
    {
      title: "Hanya butuh Oktober, kenapa September ikut dibaca?",
      topik: "pyarrow.dataset, partisi, filter, columns, to_batches",
      isi: [
        `<p>Laporan bulan Oktober membaca seluruh berkas, lalu membuang September. <b>pyarrow.dataset</b> memperlakukan satu folder berisi banyak berkas Parquet sebagai satu tabel. Folder yang dipecah menurut nilai kolom disebut <b>partisi</b>; gaya nama <code>bulan=2025-10</code> disebut gaya <i>hive</i>.</p>`,
        { lang: "py", code: `${EV}
import os
import pyarrow as pa
import pyarrow.dataset as ds

tabel = pa.Table.from_pandas(ev.assign(bulan=ev["event_ts"].str[:7]), preserve_index=False)
ds.write_dataset(tabel, "kejadian", format="parquet", partitioning=["bulan"], partitioning_flavor="hive")
for folder, _, berkas in sorted(os.walk("kejadian")):
    print(folder, berkas)

data = ds.dataset("kejadian", format="parquet", partitioning="hive")
saring = (ds.field("bulan") == "2025-10") & (ds.field("event_type") == "checkout")
hasil = data.to_table(columns=["customer_id"], filter=saring)
print(data.count_rows(), hasil.num_rows)`, note: "Dari 23559 baris, hanya 628 yang dikembalikan. Folder <code>bulan=2025-09</code> tidak dibuka sama sekali karena sudah gugur dari namanya, dan dari berkas Oktober hanya kolom yang diminta yang dibaca." },
        `<p>Sintaks <code>filter</code> memakai <code>ds.field("kolom")</code> yang dibandingkan dengan <code>==</code>, <code>&gt;=</code>, dan digabung dengan <code>&amp;</code> atau <code>|</code>, dengan kurung. Kalau hasil saringan pun masih besar, <code>to_batches</code> memberinya per potongan, mirip <code>chunksize</code>.</p>`,
        { lang: "py", code: `${EV}
import pyarrow as pa
import pyarrow.compute as pc
import pyarrow.dataset as ds

ds.write_dataset(pa.Table.from_pandas(ev, preserve_index=False), "datar", format="parquet")
data = ds.dataset("datar", format="parquet")
jumlah = 0
for batch in data.to_batches(columns=["customer_id"], filter=ds.field("event_type") == "purchase", batch_size=5000):
    jumlah += batch.num_rows
print(jumlah)`, note: "835 pembelian, dihitung tanpa pernah memegang seluruh tabel. <code>batch_size</code> adalah batas atas baris per potongan." },
        `<p>Partisi dipilih menurut kolom yang paling sering disaring, biasanya tanggal atau bulan. Jangan memakai kolom dengan ribuan nilai (nomor pelanggan), karena hasilnya ribuan berkas kecil yang lambat dibuka.</p>`,
      ],
      cek: {
        q: "Data transaksi tiga tahun hampir selalu ditanyakan per bulan. Partisi mana yang paling berguna?",
        opsi: [
          { t: "Menurut bulan transaksi", benar: true, kenapa: "Saringan bulan membuang sebagian besar folder tanpa membukanya." },
          { t: "Menurut nomor transaksi", kenapa: "Setiap baris menjadi folder sendiri, jauh lebih lambat." },
          { t: "Menurut nilai rupiah", kenapa: "Hampir semua nilai berbeda, dan jarang disaring persis." },
        ],
      },
      latihan: ["py-11-08"],
    },
    {
      title: "Lambatnya di baris yang mana?",
      topik: "timeit, cProfile, pstats, ncalls, tottime, cumtime",
      isi: [
        `<p>Data sudah muat, tetapi skripnya memakan waktu lama. Jangan menebak bagian yang lambat. Untuk membandingkan dua potongan kecil, pakai <code>timeit</code>: ia menjalankan kodenya berulang kali dan memberi waktu totalnya.</p>`,
        { lang: "py", code: `import timeit

lama = min(timeit.repeat(lambda: "".join([str(i) for i in range(1000)]), number=200, repeat=5))
print(lama > 0)`, note: "<code>number</code> = berapa kali dijalankan dalam satu percobaan, <code>repeat</code> = berapa percobaan. Ambil <b>yang paling kecil</b>: angka yang lebih besar biasanya gangguan program lain. Cetak <code>lama</code> untuk melihat detiknya; nilainya berbeda di tiap komputer. Di terminal bentuknya <code>python -m timeit \"kode\"</code>." },
        `<p>Untuk skrip utuh, pakai <b>profiler</b> <code>cProfile</code>. Ia mencatat setiap fungsi: berapa kali dipanggil dan berapa lama. Ini skrip rekanmu yang mencari jumlah barang per pesanan satu demi satu:</p>`,
        { lang: "py", code: `import pyarrow
import pandas as pd
import cProfile
import pstats

items = pd.read_csv("/data/app/order_items.csv")

def qty_pesanan(nomor):
    return items[items["order_id"] == nomor]["qty"].sum()

def laporan(daftar):
    return [qty_pesanan(n) for n in daftar]

profil = cProfile.Profile()
profil.enable()
laporan(items["order_id"].unique()[:200])
profil.disable()

for (berkas, baris, nama), angka in sorted(pstats.Stats(profil).stats.items(), key=lambda x: x[0][2]):
    if nama in ("laporan", "qty_pesanan"):
        print(nama, "dipanggil", angka[1], "kali")`, note: "<code>qty_pesanan</code> dipanggil 200 kali, dan setiap panggilan menyaring seluruh 28495 baris. Kode ini hanya mencetak jumlah panggilan. Untuk tabel lengkapnya, ganti perulangan terakhir dengan <code>pstats.Stats(profil).sort_stats(\"cumulative\").print_stats(8)</code>." },
        `<p>Contoh bentuk keluarannya, dari satu kali jalan di mesin penulis (angkamu akan berbeda):</p>
<pre>   ncalls  tottime  percall  cumtime  percall filename:lineno(function)
        1    0.000    0.000    0.194    0.194 &lt;exec&gt;:10(laporan)
      200    0.003    0.000    0.193    0.001 &lt;exec&gt;:7(qty_pesanan)
      601    0.003    0.000    0.144    0.000 pandas/core/frame.py:4337(__getitem__)
      200    0.001    0.000    0.101    0.001 pandas/core/frame.py:4406(_getitem_bool_array)</pre>
<p>Baca dari atas: hampir seluruh waktu <code>laporan</code> ada di <code>qty_pesanan</code>, dan sebagian besarnya di <code>__getitem__</code>, yaitu penyaringan tabel dengan kurung siku.</p>
<div class="tw"><table class="t"><tr><th>Kolom</th><th>Arti</th></tr>
<tr><td><code>ncalls</code></td><td>Berapa kali dipanggil</td></tr>
<tr><td><code>tottime</code></td><td>Waktu di dalam fungsi itu saja, tanpa fungsi yang dipanggilnya</td></tr>
<tr><td><code>cumtime</code></td><td>Waktu termasuk semua yang dipanggilnya. Urutkan dengan ini untuk mencari biang keladi</td></tr></table></div>
<p>Di terminal: <code>python -m cProfile -s cumulative skrip.py</code>. Obatnya di sini: satu <code>groupby</code>, sekali jalan.</p>`,
        { lang: "py", code: `import pyarrow
import pandas as pd
import timeit

items = pd.read_csv("/data/app/order_items.csv")
nomor = items["order_id"].unique()[:200]

def satu_satu():
    return [items[items["order_id"] == n]["qty"].sum() for n in nomor]

def sekali():
    return items.groupby("order_id")["qty"].sum().loc[nomor].tolist()

print(satu_satu() == sekali())
lambat = min(timeit.repeat(satu_satu, number=1, repeat=3))
cepat = min(timeit.repeat(sekali, number=1, repeat=3))
print("groupby lebih dari 5 kali lebih cepat:", lambat > 5 * cepat)`, note: "Jawabannya sama. Semakin banyak pesanan yang dicari, semakin jauh selisihnya." },
      ],
      cek: {
        q: "Di keluaran profiler, fungsi <code>utama</code> punya <code>cumtime</code> 12 detik dan <code>tottime</code> 0,01 detik. Apa artinya?",
        opsi: [
          { t: "Waktunya habis di fungsi yang dipanggil <code>utama</code>", benar: true, kenapa: "Telusuri baris di bawahnya yang tottime atau cumtime-nya besar." },
          { t: "<code>utama</code> sendiri yang harus ditulis ulang", kenapa: "tottime yang kecil berarti isinya sendiri hampir tidak memakan waktu." },
          { t: "Profiler salah hitung dan perlu diulang", kenapa: "Wajar cumtime jauh lebih besar daripada tottime." },
        ],
      },
      latihan: ["py-11-09"],
    },
    {
      title: "Daftar seratus kali lebih panjang, berapa kali lebih lama?",
      topik: "O(1), O(n), O(n²), list, set, dict",
      isi: [
        `<p>Skrip rekanmu memeriksa <code>if nomor in daftar_batal</code> untuk setiap baris. Untuk seribu nomor tidak terasa. Untuk ratusan ribu, skripnya seperti berhenti. Coba ukur pencarian nilai yang <b>tidak ada</b> di list dan di set.</p>`,
        { lang: "py", code: `import timeit

waktu = {}
for n in [1000, 100000]:
    daftar = list(range(n))
    himpunan = set(daftar)
    waktu[n] = (min(timeit.repeat(lambda: -1 in daftar, number=200, repeat=5)),
                min(timeit.repeat(lambda: -1 in himpunan, number=100000, repeat=5)))

print("list naik lebih dari 20 kali:", waktu[100000][0] > 20 * waktu[1000][0])
print("set naik kurang dari 5 kali:", waktu[100000][1] < 5 * waktu[1000][1])`, note: "Saat ditulis, list 100 kali lebih panjang membuat pencariannya sekitar 100 kali lebih lama, sedangkan set hampir sama. Cetak <code>waktu</code> untuk melihat angkamu." },
        `<p>List diperiksa satu per satu dari depan. Set dan dict menghitung letak nilai dari isinya, lalu langsung melihat ke sana. Cara menuliskan pertumbuhan ini disebut notasi <b>O besar</b>: bagaimana waktu bertambah kalau banyak data (n) bertambah.</p>
<div class="tw"><table class="t"><tr><th>Notasi</th><th>Data 10 kali lebih banyak</th><th>Contoh</th></tr>
<tr><td>O(1)</td><td>waktu kira-kira tetap</td><td><code>x in set</code>, <code>dict[kunci]</code></td></tr>
<tr><td>O(n)</td><td>10 kali lebih lama</td><td><code>x in list</code>, <code>sum</code>, satu perulangan</td></tr>
<tr><td>O(n log n)</td><td>sedikit lebih dari 10 kali</td><td><code>sorted</code>, <code>sort_values</code></td></tr>
<tr><td>O(n²)</td><td>100 kali lebih lama</td><td>perulangan di dalam perulangan, <code>x in list</code> untuk setiap baris</td></tr></table></div>
<p>Rata-rata pencarian di set dan dict O(1). Perbaikan untuk skrip tadi satu baris: ubah daftarnya menjadi set sebelum perulangan.</p>`,
        { lang: "py", code: `${EV}
pembeli = set(ev.loc[ev["event_type"] == "purchase", "customer_id"])
checkout = ev.loc[ev["event_type"] == "checkout", "customer_id"]
print(sum(1 for c in set(checkout) if c not in pembeli))
print((~checkout.drop_duplicates().isin(pembeli)).sum())`, note: "Pelanggan yang pernah checkout tetapi tidak pernah membeli, dihitung dengan set Python dan dengan <code>isin</code> milik pandas. Keduanya memakai pencarian berbasis hash, bukan menelusuri daftar." },
      ],
      cek: {
        q: "Sebuah fungsi butuh 2 detik untuk 10 ribu baris dan memakai perulangan di dalam perulangan atas baris yang sama. Kira-kira berapa untuk 100 ribu baris?",
        opsi: [
          { t: "Sekitar 200 detik", benar: true, kenapa: "O(n²): data 10 kali lipat, waktu 100 kali lipat." },
          { t: "Sekitar 20 detik", kenapa: "Itu berlaku untuk O(n), satu perulangan saja." },
          { t: "Tetap sekitar 2 detik", kenapa: "Itu O(1), waktu tidak bergantung pada banyak data." },
        ],
      },
      latihan: ["py-11-10"],
    },
    {
      title: "Perulangan Python atau NumPy?",
      topik: "NumPy, vektorisasi, mask",
      isi: [
        `<p>Perulangan Python dan operasi array sama-sama O(n), tetapi biaya per barisnya sangat berbeda. Array NumPy menyimpan angka berderet, dan perulangannya dikerjakan di dalam kode C. Menulis hitungan seperti itu disebut <b>vektorisasi</b>.</p>`,
        { lang: "py", code: `import numpy as np
import timeit

a = np.arange(1_000_000, dtype="int64")
daftar = list(range(1_000_000))

def pakai_loop():
    total = 0
    for x in daftar:
        total += x * 2
    return total

def pakai_numpy():
    return int((a * 2).sum())

print(pakai_loop() == pakai_numpy(), pakai_numpy())
loop = min(timeit.repeat(pakai_loop, number=1, repeat=3))
vek = min(timeit.repeat(pakai_numpy, number=1, repeat=3))
print("numpy lebih dari 5 kali lebih cepat:", loop > 5 * vek)`, note: "Jawaban sama persis. Di mesin penulis sekitar 0,04 detik melawan 0,002 detik. <code>dtype=\"int64\"</code> sengaja ditulis: mesin Dojo 32-bit, dan tanpa itu jumlahnya meluap seperti di halaman tipe angka." },
        `<p>Vektorisasi dipakai setiap kali hitungan yang sama berlaku untuk semua baris. Kalau hasil satu baris bergantung pada hasil baris sebelumnya dengan aturan rumit, perulangan kadang tetap diperlukan.</p>
<p>Bentuk vektorisasi yang paling sering dipakai: hitungan antar deretan (<code>a * b</code>), syarat yang menghasilkan deretan True dan False (<code>mask</code>, lalu <code>a[mask]</code>), <code>np.where(syarat, x, y)</code> untuk dua pilihan, dan <code>sum</code>, <code>mean</code>, <code>max</code>.</p>`,
        { lang: "py", code: `import numpy as np

qty = np.array([2, 0, 5, 1])
harga = np.array([55900, 64900, 46900, 166900])
omzet = qty * harga
print(omzet)
print(omzet[qty > 1].sum())
print(np.where(qty == 0, "habis", "ada"))`, note: "Tidak ada satu pun <code>for</code>." },
        `<p>Harga yang dibayar: hitungan antara seperti <code>a * 2</code> membuat array baru sebesar aslinya. Untuk data besar, saring dulu baru hitung, atau olah per potongan.</p>`,
      ],
      cek: {
        q: "Skripmu menghitung <code>for i in range(len(a)): hasil.append(a[i] + b[i])</code> pada dua array 10 juta angka. Apa yang paling tepat?",
        opsi: [
          { t: "Ganti dengan <code>a + b</code>", benar: true, kenapa: "Sekali operasi di kode C, tanpa 10 juta putaran Python." },
          { t: "Ganti <code>range</code> dengan <code>enumerate</code>", kenapa: "Perulangannya tetap dijalankan satu per satu oleh Python." },
          { t: "Ubah array menjadi list lebih dulu", kenapa: "List malah lebih boros memori dan tetap diulang di Python." },
        ],
      },
      latihan: ["py-11-11"],
    },
    {
      title: "Polars: tulis dulu rencananya, baru jalankan",
      topik: "Polars, scan_csv, lazy, collect, explain, sink_parquet",
      isi: [
        `<p>Data engineer senior menyarankan <b>Polars</b>, pustaka DataFrame lain. Ia tidak ada di mesin Dojo, jadi kodenya dibaca di sini dan dijalankan di laptop (<code>pip install polars</code>). Keistimewaannya cara kerja <b>lazy</b>: perintah hanya menyusun rencana, dan data baru dibaca saat <code>collect()</code>.</p>`,
        { lang: "file", filename: "ringkas_polars.py", code: `import polars as pl

rencana = (
    pl.scan_csv("web_events.csv")
    .filter(pl.col("event_ts") >= "2025-10-01")
    .group_by("event_type")
    .agg(pl.len().alias("n"), pl.col("customer_id").n_unique().alias("pelanggan"))
    .sort("n", descending=True)
)
print(rencana.explain())
hasil = rencana.collect(engine="streaming")
print(hasil)`, note: "<code>scan_csv</code> tidak membaca isi berkas. Karena seluruh rencana diketahui, Polars bisa menggeser saringan ke saat membaca (<i>predicate pushdown</i>) dan hanya mengambil kolom yang dipakai (<i>projection pushdown</i>). <code>explain()</code> mencetak rencananya. Pilihan <code>engine</code> pada <code>collect</code> di atas membuatnya mengolah per potongan; menurut catatan rilis Polars 2, ini sudah menjadi pilihan otomatis untuk query lazy." },
        `<p>Padanan yang bisa kamu jalankan di sini, dengan pandas. Angkanya yang akan dikeluarkan kode Polars di atas:</p>`,
        { lang: "py", code: `${EV}
okt = ev[ev["event_ts"] >= "2025-10-01"]
hasil = (okt.groupby("event_type", as_index=False)
         .agg(n=("event_id", "size"), pelanggan=("customer_id", "nunique"))
         .sort_values("n", ascending=False))
print(hasil.to_string(index=False))`, note: "Di pandas, seluruh berkas sudah dimuat sebelum <code>filter</code> dijalankan. Itu bedanya." },
        `<div class="tw"><table class="t"><tr><th>Polars</th><th>pandas</th></tr>
<tr><td><code>pl.scan_csv</code> lalu <code>collect()</code></td><td><code>pd.read_csv</code> (langsung dibaca)</td></tr>
<tr><td><code>filter(pl.col("x") &gt; 0)</code></td><td><code>df[df["x"] &gt; 0]</code></td></tr>
<tr><td><code>group_by(...).agg(...)</code></td><td><code>groupby(...).agg(...)</code></td></tr>
<tr><td><code>with_columns(...)</code></td><td><code>assign(...)</code></td></tr></table></div>
<p>Untuk hasil yang pun tidak muat di RAM, <code>rencana.sink_parquet("hasil.parquet")</code> menuliskannya langsung ke berkas. Tidak semua operasi bisa diolah per potongan; yang tidak bisa dikerjakan di memori seperti biasa. Polars tidak punya label baris, jadi kode pandas tidak bisa disalin mentah-mentah.</p>`,
      ],
      cek: {
        q: "Kapan data dari <code>pl.scan_csv(\"besar.csv\").filter(...)</code> benar-benar diolah?",
        opsi: [
          { t: "Saat <code>collect()</code> atau <code>sink_...</code> dipanggil", benar: true, kenapa: "Sebelumnya hanya rencana yang disusun." },
          { t: "Saat baris <code>scan_csv</code> dijalankan", kenapa: "Itu cara read_csv. scan_csv hanya mencatat." },
          { t: "Saat baris <code>filter</code> dijalankan", kenapa: "filter pada LazyFrame hanya menambah langkah ke rencana." },
        ],
      },
      latihan: ["py-11-12"],
    },
    {
      title: "DuckDB: SQL langsung di atas berkas",
      topik: "DuckDB, memory_limit, temp_directory",
      isi: [
        `<p>Kamu sudah lancar SQL. <b>DuckDB</b> adalah database analitik yang berjalan di dalam program Python, tanpa server, dan bisa langsung menanyai berkas CSV atau Parquet. Ia juga tidak ada di mesin Dojo (<code>pip install duckdb</code> di laptop).</p>`,
        { lang: "file", filename: "ringkas_duckdb.py", code: `import duckdb

con = duckdb.connect()
con.execute("SET memory_limit = '2GB'")
hasil = con.sql("""
    SELECT event_type, count(*) AS n, count(DISTINCT customer_id) AS pelanggan
    FROM 'web_events.csv'
    WHERE event_ts >= '2025-10-01'
    GROUP BY event_type
    ORDER BY n DESC
""").df()
print(hasil)`, note: "Nama berkas ditulis di <code>FROM</code>. <code>.df()</code> mengubah hasilnya menjadi DataFrame pandas. <code>duckdb.connect(\"analisis.db\")</code> menyimpan tabel ke berkas, dan tanpa nama semuanya hilang saat program selesai. DataFrame yang ada di variabel juga bisa ditanyai: <code>FROM ev</code>." },
        `<p>Query yang sama, dijalankan di PostgreSQL di sini, memberi angka yang akan keluar:</p>`,
        { sql: `select event_type, count(*) as n, count(distinct customer_id) as pelanggan
from raw.web_events
where event_ts >= '2025-10-01'
group by event_type
order by n desc`, note: "Sama dengan hasil pandas di halaman sebelumnya." },
        `<p>Secara bawaan DuckDB boleh memakai sampai 80 persen RAM. Kalau GROUP BY, JOIN, ORDER BY, atau window function butuh lebih, ia menumpahkan sebagian ke disk di folder sementara (<code>temp_directory</code>). Beberapa operasi berat sekaligus, atau <code>string_agg</code> besar, masih bisa kehabisan memori.</p>
<div class="tw"><table class="t"><tr><th>Keadaan</th><th>Pilihan yang masuk akal</th></tr>
<tr><td>Muat longgar di RAM</td><td>pandas</td></tr>
<tr><td>Muat kalau kolom dan tipe dibenahi</td><td>pandas dengan <code>usecols</code>, <code>dtype</code>, <code>category</code></td></tr>
<tr><td>Ringkasan sederhana atas berkas besar</td><td><code>chunksize</code> atau <code>pyarrow.dataset</code></td></tr>
<tr><td>Join dan agregasi besar di satu komputer</td><td>DuckDB atau Polars</td></tr>
<tr><td>Data sudah di database atau gudang data</td><td>hitung di sana dengan SQL, ambil hasilnya saja</td></tr>
<tr><td>Tidak cukup lagi di satu komputer</td><td>mesin terdistribusi, yaitu banyak komputer yang bekerja bersama, misalnya Spark</td></tr></table></div>`,
      ],
      cek: {
        q: "Kamu perlu JOIN dua berkas Parquet masing-masing 30 GB di laptop 16 GB, lalu menjumlah per bulan. Pilihan pertama yang wajar?",
        opsi: [
          { t: "DuckDB, menanyai kedua berkas dengan SQL", benar: true, kenapa: "Ia membaca seperlunya dan bisa menumpahkan ke disk saat join besar." },
          { t: "pandas, baca keduanya lalu <code>merge</code>", kenapa: "Dua berkas itu jauh lebih besar daripada RAM." },
          { t: "pandas dengan <code>chunksize</code> pada keduanya", kenapa: "Join antara dua sumber yang sama-sama dipotong rumit, karena pasangannya bisa di potongan mana pun." },
        ],
      },
      latihan: ["py-11-13"],
    },
    {
      title: "Skripnya menunggu atau menghitung?",
      topik: "I/O-bound, CPU-bound",
      isi: [
        `<p>Tugas lain datang: skrip mengambil kurs untuk 100 tanggal dari sebuah layanan, lalu menghitung ulang nilai jutaan baris. Total 4 menit, dan seseorang mengusulkan "pakai thread saja". Sebelum membagi pekerjaan, cari tahu waktunya habis untuk apa.</p>
<p><b>I/O-bound</b>: waktu habis <b>menunggu</b> jaringan, disk, atau database. Prosesor menganggur. <b>CPU-bound</b>: waktu habis <b>menghitung</b>, prosesor sibuk penuh.</p>`,
        { judul: "Tiga permintaan kurs, masing-masing menunggu 2 detik", langkah: [
          { t: "<p><b>Satu per satu.</b> Setiap permintaan menunggu yang sebelumnya selesai.</p><div class=\"tw\"><table class=\"t\"><tr><th>Permintaan</th><th>detik 0–2</th><th>2–4</th><th>4–6</th></tr><tr><td>A</td><td>menunggu</td><td></td><td></td></tr><tr><td>B</td><td></td><td>menunggu</td><td></td></tr><tr><td>C</td><td></td><td></td><td>menunggu</td></tr></table></div>" },
          { t: "<p><b>Menunggu bersama.</b> Ketiganya dikirim dulu, lalu ditunggu bareng. Selesai dalam 2 detik.</p><div class=\"tw\"><table class=\"t\"><tr><th>Permintaan</th><th>detik 0–2</th></tr><tr><td>A</td><td>menunggu</td></tr><tr><td>B</td><td>menunggu</td></tr><tr><td>C</td><td>menunggu</td></tr></table></div>" },
          { t: "<p><b>Tiga hitungan 2 detik di satu inti prosesor.</b> Tidak ada yang bisa ditunggu bersama. Bergantian tetap 6 detik.</p><div class=\"tw\"><table class=\"t\"><tr><th>Inti</th><th>0–2</th><th>2–4</th><th>4–6</th></tr><tr><td>1</td><td>hitung A</td><td>hitung B</td><td>hitung C</td></tr></table></div>" },
          { t: "<p><b>Tiga hitungan di tiga inti.</b> Baru selesai dalam 2 detik.</p><div class=\"tw\"><table class=\"t\"><tr><th>Inti</th><th>0–2</th></tr><tr><td>1</td><td>hitung A</td></tr><tr><td>2</td><td>hitung B</td></tr><tr><td>3</td><td>hitung C</td></tr></table></div>" },
        ] },
        `<div class="tw"><table class="t"><tr><th>Jenis</th><th>Contoh</th><th>Alat yang cocok</th></tr>
<tr><td>I/O-bound</td><td>meminta data dari layanan lain lewat jaringan (API), mengunduh berkas, menunggu query</td><td>thread atau <code>asyncio</code></td></tr>
<tr><td>CPU-bound</td><td>mengurai jutaan baris dengan Python murni, mengompres</td><td>beberapa proses, atau pindahkan hitungan ke NumPy, DuckDB, Polars</td></tr></table></div>
<p>Cara cepat menebak: jalankan sambil membuka Task Manager. Prosesor hampir diam berarti menunggu; satu inti penuh berarti menghitung. Profiler juga menunjukkannya: waktu besar di fungsi jaringan berarti menunggu.</p>`,
      ],
      cek: {
        q: "Skrip memuat 500 berkas dari penyimpanan jarak jauh. Prosesor hampir tidak terpakai selama itu. Ini jenis apa?",
        opsi: [
          { t: "I/O-bound", benar: true, kenapa: "Waktunya habis menunggu jaringan, jadi menunggu banyak sekaligus akan menolong." },
          { t: "CPU-bound", kenapa: "Kalau begitu prosesornya sibuk, bukan diam." },
          { t: "Keduanya sama berat", kenapa: "Prosesor yang diam menunjukkan hitungan bukan masalahnya." },
        ],
      },
      latihan: ["py-11-14"],
    },
    {
      title: "Pakai thread saja, bisa?",
      topik: "thread, ThreadPoolExecutor, concurrent.futures, GIL",
      isi: [
        `<p>Usul rekanmu: pakai beberapa <b>thread</b>, jalur kerja di dalam satu program yang berbagi memori yang sama. Mesin Dojo di browser tidak bisa membuat thread (ia berhenti dengan <code>RuntimeError: can't start new thread</code>), jadi kode ini dibaca dan dijalankan di laptop. Cara yang paling rapi ada di modul <code>concurrent.futures</code>: sebuah kolam berisi beberapa pekerja.</p>`,
        { lang: "file", filename: "ambil_kurs.py", code: `import time
from concurrent.futures import ThreadPoolExecutor, as_completed

def ambil_kurs(tanggal):
    time.sleep(2)              # pengganti permintaan jaringan
    return tanggal, 20100

tanggal = ["2025-10-01", "2025-10-02", "2025-10-03"]

with ThreadPoolExecutor(max_workers=8) as kolam:
    for hasil in kolam.map(ambil_kurs, tanggal):   # urutan sesuai masukan
        print(hasil)

with ThreadPoolExecutor(max_workers=8) as kolam:
    tugas = [kolam.submit(ambil_kurs, t) for t in tanggal]
    for selesai in as_completed(tugas):            # urutan sesuai yang selesai
        print(selesai.result())`, note: "Setiap kolam selesai dalam sekitar 2 detik, bukan 6. <code>map</code> mengembalikan hasil menurut urutan masukan, <code>submit</code> memberi <i>Future</i> (janji hasil), dan <code>result()</code> melempar lagi error yang terjadi di thread. Tanpa <code>max_workers</code>, bawaannya min(32, jumlah prosesor + 4)." },
        `<p>Kenapa thread tidak mempercepat hitungan? Python biasa punya <b>GIL</b> (<i>Global Interpreter Lock</i>): hanya satu thread boleh menjalankan kode Python pada satu saat. Saat sebuah thread menunggu jaringan atau disk, ia melepas GIL, sehingga thread lain jalan.</p>`,
        { judul: "Dua thread di bawah GIL", langkah: [
          { t: "<p><b>Menunggu jaringan.</b> Kunci dilepas selama menunggu, jadi keduanya menunggu bersamaan.</p><div class=\"tw\"><table class=\"t\"><tr><th>Waktu</th><th>Thread 1</th><th>Thread 2</th></tr><tr><td>1</td><td>kirim (pegang GIL)</td><td>antre</td></tr><tr><td>2</td><td>menunggu (lepas)</td><td>kirim (pegang GIL)</td></tr><tr><td>3</td><td>menunggu</td><td>menunggu</td></tr></table></div>" },
          { t: "<p><b>Menghitung.</b> Keduanya butuh kunci terus, jadi bergantian. Total waktunya tidak lebih cepat daripada satu thread.</p><div class=\"tw\"><table class=\"t\"><tr><th>Waktu</th><th>Thread 1</th><th>Thread 2</th></tr><tr><td>1</td><td>hitung</td><td>antre</td></tr><tr><td>2</td><td>antre</td><td>hitung</td></tr><tr><td>3</td><td>hitung</td><td>antre</td></tr></table></div>" },
        ] },
        `<p>Sebagian pustaka yang ditulis dalam C melepas GIL saat bekerja berat, misalnya saat mengompres atau menghitung hash. Python 3.13 dan 3.14 juga menyediakan versi <i>free-threaded</i> tanpa GIL, tetapi itu pemasangan terpisah dan bukan bawaan.</p>
<p>Memori yang dibagi punya bahaya: dua thread mengubah variabel yang sama bisa saling menimpa. Hindari variabel bersama, kembalikan hasil lewat <code>return</code>. Kalau harus, lindungi dengan <code>threading.Lock()</code>.</p>`,
      ],
      cek: {
        q: "Dengan Python biasa, skrip menghitung angka prima besar memakai 8 thread di laptop 8 inti. Apa yang terjadi?",
        opsi: [
          { t: "Hampir tidak lebih cepat daripada satu thread", benar: true, kenapa: "GIL membuat hanya satu thread menjalankan kode Python pada satu saat." },
          { t: "Sekitar 8 kali lebih cepat", kenapa: "Itu hanya berlaku kalau setiap inti bisa menjalankan kode Python sendiri, seperti pada proses." },
          { t: "Selalu gagal dengan error GIL", kenapa: "GIL tidak membuat error, hanya membuat thread bergantian." },
        ],
      },
      latihan: ["py-11-15"],
    },
    {
      title: "Hitungannya berat: pakai beberapa proses",
      topik: "multiprocessing, ProcessPoolExecutor, __main__, pickle",
      isi: [
        `<p>Tugas berikutnya: mengurai 40 berkas log besar dengan Python murni. Itu CPU-bound, dan thread tidak menolong. Jalankan beberapa <b>proses</b>: masing-masing program Python terpisah dengan memori dan GIL sendiri. Cara kerja ini disebut <i>multiprocessing</i>. Modul <code>multiprocessing</code> menyediakan bagian-bagian dasarnya (<code>Process</code>, <code>Pool</code>, antrean), sedangkan <code>ProcessPoolExecutor</code> dari <code>concurrent.futures</code> membungkusnya sehingga semudah thread. Mulailah dari <code>ProcessPoolExecutor</code>. Mesin Dojo tidak bisa membuat proses.</p>`,
        { lang: "file", filename: "urai_log.py", code: `from concurrent.futures import ProcessPoolExecutor

def hitung_error(nama_berkas):
    with open(nama_berkas, encoding="utf-8") as f:
        return sum(1 for baris in f if " ERROR " in baris)

def utama():
    berkas = [f"log-{i}.txt" for i in range(40)]
    with ProcessPoolExecutor(max_workers=4) as kolam:
        print(sum(kolam.map(hitung_error, berkas)))

if __name__ == "__main__":
    utama()`, note: "Setiap proses menerima nama berkas, bukan isinya, dan mengembalikan satu angka kecil. Itu pola yang baik: kirim sedikit, kembalikan sedikit." },
        `<p>Tiga aturan yang membuat orang tersandung:</p>
<ol><li><code>if __name__ == "__main__":</code> wajib. Di Windows dan macOS proses baru dimulai dengan cara <i>spawn</i>: ia menjalankan Python dari awal dan meng-import berkasmu lagi. Di Linux, sejak Python 3.14 bawaannya <i>forkserver</i>, yang juga meng-import. Tanpa penjaga itu, proses anak ikut menjalankan bagian utama skrip.</li>
<li>Fungsi dan argumen harus bisa di-<i>pickle</i>, yaitu diubah menjadi byte untuk dikirim antar proses. Fungsi di tingkat modul bisa; <code>lambda</code> tidak.</li>
<li>Menyalin DataFrame besar ke proses lain mahal. Di Windows paling banyak 61 pekerja untuk <code>ProcessPoolExecutor</code>; bawaannya sebanyak prosesor.</li></ol>`,
        { judul: "Empat proses, delapan berkas", langkah: [
          { t: "<p>Menyalakan proses butuh waktu sendiri sebelum ada hasil.</p><div class=\"tw\"><table class=\"t\"><tr><th>Proses</th><th>awal</th><th>putaran 1</th><th>putaran 2</th></tr><tr><td>1</td><td>menyala</td><td>berkas 1</td><td>berkas 5</td></tr><tr><td>2</td><td>menyala</td><td>berkas 2</td><td>berkas 6</td></tr><tr><td>3</td><td>menyala</td><td>berkas 3</td><td>berkas 7</td></tr><tr><td>4</td><td>menyala</td><td>berkas 4</td><td>berkas 8</td></tr></table></div>" },
          { t: "<p>Untuk pekerjaan yang hanya beberapa milidetik, ongkos menyalakan dan mengirim data lebih besar daripada hasilnya. Proses cocok untuk pekerjaan yang tiap potongannya berat.</p>" },
        ] },
      ],
      cek: {
        q: "Proses anak di skripmu ikut menjalankan bagian utama, mencoba memulai proses lagi, lalu berhenti dengan error. Apa yang paling mungkin kurang?",
        opsi: [
          { t: "Penjaga <code>if __name__ == \"__main__\":</code>", benar: true, kenapa: "Proses baru meng-import berkasmu dan ikut menjalankan bagian utama." },
          { t: "Pengaturan <code>max_workers=1</code>", kenapa: "Jumlah pekerja tidak membereskan bagian utama yang dijalankan ulang." },
          { t: "GIL harus dimatikan dulu", kenapa: "Setiap proses punya GIL sendiri, jadi tidak perlu dimatikan." },
        ],
      },
      latihan: ["py-11-16"],
    },
    {
      title: "Satu thread, banyak yang ditunggu",
      topik: "asyncio, async def, await, gather",
      isi: [
        `<p>Untuk ratusan permintaan jaringan ada cara tanpa thread tambahan: <code>asyncio</code>. Seperti satu pelayan untuk banyak meja: ia tidak berdiri menunggu dapur, melainkan melayani meja lain dulu. Fungsi <code>async def</code> disebut <b>coroutine</b>, dan <code>await</code> menandai titik "sambil menunggu ini, kerjakan yang lain".</p>`,
        { lang: "py", code: `import asyncio

log = []

async def ambil(nama, detik):
    log.append("mulai " + nama)
    await asyncio.sleep(detik)     # pengganti menunggu jaringan
    log.append("selesai " + nama)
    return nama.upper()

hasil = await asyncio.gather(ambil("a", 0.2), ambil("b", 0.1))
print(log)
print(hasil)`, note: "Keduanya mulai sebelum ada yang selesai, dan <code>b</code> selesai lebih dulu. <code>gather</code> tetap mengembalikan hasil menurut urutan masukan. Total waktunya kira-kira 0,2 detik, bukan 0,3." },
        `<p>Memanggil <code>ambil("a", 0.2)</code> saja <b>tidak menjalankan</b> apa pun; hasilnya objek coroutine yang harus di-<code>await</code>. Di mesin Dojo (dan di Jupyter) <code>await</code> boleh ditulis di tingkat paling atas. Di berkas <code>.py</code> biasa, bungkus dalam <code>async def utama()</code> lalu panggil <code>asyncio.run(utama())</code>.</p>
<p>Kesalahan paling sering: memasukkan pekerjaan yang <b>menahan</b> ke dalam coroutine. Selama tidak sampai ke <code>await</code>, tidak ada yang lain yang bisa jalan.</p>`,
        { lang: "py", code: `import asyncio
import time

log = []

def sibuk(detik):
    akhir = time.perf_counter() + detik
    while time.perf_counter() < akhir:
        pass

async def menahan(nama):
    log.append("mulai " + nama)
    sibuk(0.05)
    log.append("selesai " + nama)

await asyncio.gather(menahan("a"), menahan("b"))
print(log)`, note: "Sekarang berurutan: <code>b</code> baru mulai setelah <code>a</code> selesai, walau memakai <code>gather</code>. Di Python biasa, <code>time.sleep</code> atau pustaka jaringan biasa di dalam coroutine juga menahan semua tugas lain seperti ini. Contoh ini memakai perulangan sibuk karena di mesin Dojo <code>time.sleep</code> tetap memberi giliran ke tugas lain, jadi akibatnya tidak akan terlihat. Pakai pustaka yang mendukung <code>await</code>, atau lempar ke thread dengan <code>await asyncio.to_thread(fungsi, argumen)</code> (dijalankan di laptop)." },
      ],
      cek: {
        q: "Di dalam coroutine kamu memanggil fungsi unduh biasa (tanpa <code>await</code>) yang butuh 3 detik. Apa akibatnya pada coroutine lain?",
        opsi: [
          { t: "Semuanya ikut berhenti selama 3 detik", benar: true, kenapa: "Hanya satu thread yang menjalankan semuanya, dan ia sedang tertahan." },
          { t: "Coroutine lain tetap jalan seperti biasa", kenapa: "Pergantian hanya terjadi di await." },
          { t: "Python memindahkannya ke thread lain", kenapa: "Tidak otomatis. Untuk itu ada asyncio.to_thread." },
        ],
      },
      latihan: ["py-11-17"],
    },
    {
      title: "Seratus permintaan sekaligus ditolak server",
      topik: "asyncio.Semaphore, timeout, TaskGroup, return_exceptions, to_thread",
      isi: [
        `<p>Kamu mengirim 100 permintaan bersamaan, dan server membalas dengan penolakan karena terlalu banyak. Batasi yang berjalan pada satu saat dengan <code>asyncio.Semaphore(n)</code>: hanya n coroutine boleh berada di dalam bloknya.</p>`,
        { lang: "py", code: `import asyncio

batas = asyncio.Semaphore(2)
aktif = 0
terbanyak = 0

async def ambil(i):
    global aktif, terbanyak
    async with batas:
        aktif += 1
        terbanyak = max(terbanyak, aktif)
        await asyncio.sleep(0.05)
        aktif -= 1
    return i

hasil = await asyncio.gather(*(ambil(i) for i in range(6)))
print(hasil, terbanyak)`, note: "Enam permintaan, paling banyak dua sekaligus. Tanda <code>*</code> menyebar isi kumpulan menjadi argumen." },
        `<p>Dua penjaga lagi. <code>asyncio.timeout(detik)</code> membatalkan yang terlalu lama. Secara bawaan, <code>gather</code> melempar error pertama ke pemanggil sementara tugas lain tetap berjalan; <code>return_exceptions=True</code> mengumpulkan error sebagai hasil.</p>`,
        { lang: "py", code: `import asyncio

async def gagal():
    raise ValueError("kurs tidak ditemukan")

try:
    async with asyncio.timeout(0.1):
        await asyncio.sleep(5)
except TimeoutError:
    print("habis waktu")

print(await asyncio.gather(asyncio.sleep(0.01, "ok"), gagal(), return_exceptions=True))

try:
    async with asyncio.TaskGroup() as grup:
        lain = grup.create_task(asyncio.sleep(5))
        grup.create_task(gagal())
except* ValueError as kumpulan:
    print(len(kumpulan.exceptions), lain.cancelled())`, note: "<code>TaskGroup</code> (sejak Python 3.11) menunggu semua tugasnya; kalau satu gagal, sisanya <b>dibatalkan</b>, dan errornya dibungkus dalam <code>ExceptionGroup</code>: satu error yang isinya kumpulan error, karena beberapa tugas bisa gagal bersamaan. <code>except* ValueError</code> mengambil semua <code>ValueError</code> dari kumpulan itu." },
        `<div class="tw"><table class="t"><tr><th>Keadaan</th><th>Pilihan</th></tr>
<tr><td>Beberapa puluh panggilan, pustaka biasa</td><td><code>ThreadPoolExecutor</code></td></tr>
<tr><td>Ratusan atau ribuan sambungan, pustaka yang mendukung <code>await</code></td><td><code>asyncio</code></td></tr>
<tr><td>Menghitung berat dengan Python murni</td><td><code>ProcessPoolExecutor</code></td></tr>
<tr><td>Menghitung tabel besar</td><td>operasi kolom, DuckDB, atau Polars lebih dulu</td></tr></table></div>
<blockquote class="tiket" lang="en"><b>Tech lead, chat</b><p>The nightly FX job is too slow. Find out whether it is waiting or computing before you parallelise anything, and keep us under the provider's rate limit.</p></blockquote>
<p><i>Parallelise</i> berarti membagi supaya berjalan bersamaan, <i>provider</i> penyedia layanan kurs, dan <i>rate limit</i> batas banyak permintaan. Kata penentunya <i>before</i>: ukur dulu. <i>Under the rate limit</i> berarti jumlah yang berjalan harus dibatasi, dengan <code>Semaphore</code> atau <code>max_workers</code>, dan kalau batasnya per menit, permintaan juga perlu diberi jeda.</p>`,
      ],
      cek: {
        q: "Penyedia kurs hanya mengizinkan 5 sambungan sekaligus. Kamu punya 300 tanggal dengan <code>asyncio</code>. Apa yang dipakai?",
        opsi: [
          { t: "<code>Semaphore(5)</code> di sekitar setiap permintaan", benar: true, kenapa: "Ke-300 tugas boleh dibuat, tetapi hanya lima yang sedang bertanya." },
          { t: "<code>gather</code> langsung pada ke-300 tugas", kenapa: "Semuanya berjalan bersamaan dan melewati batas." },
          { t: "<code>timeout(5)</code> di sekitar <code>gather</code>", kenapa: "Itu membatasi lama menunggu, bukan jumlah sambungan." },
        ],
      },
      latihan: ["py-11-18"],
    },
  ],
  perintah: [
    { kelompok: "Mengukur", bentuk: "df.memory_usage(deep=True)\ndf.info(memory_usage=\"deep\")", arti: "Byte per kolom atau total. Tanpa deep, isi teks object tidak dihitung." },
    { bentuk: "tracemalloc.start()\nsekarang, puncak = tracemalloc.get_traced_memory()\ntracemalloc.stop()", arti: "Puncak memori Python dan NumPy. Memori pyarrow tidak ikut." },
    { bentuk: "import timeit\ntimeit.repeat(fungsi, number=n, repeat=5)", arti: "Mengukur potongan kecil. Ambil nilai terkecil." },
    { bentuk: "import cProfile\nimport pstats\nprofil = cProfile.Profile()\nprofil.enable()\nprofil.disable()\npstats.Stats(profil).sort_stats(\"cumulative\").print_stats(10)", arti: "Profil fungsi: ncalls, tottime, cumtime." },
    { kelompok: "Mengecilkan", bentuk: "s.astype(\"category\")\ns.cat.codes\ns.cat.add_categories([\"baru\"])", arti: "Teks berulang disimpan sebagai nomor. Jangan untuk kolom yang hampir unik." },
    { bentuk: "pd.to_numeric(s, downcast=\"integer\")\narr.astype(\"int32\")\narr.nbytes\nnp.iinfo(\"int16\").max", arti: "Tipe angka yang lebih kecil. Hitungan di tipe kecil bisa meluap diam-diam." },
    { bentuk: "pd.read_csv(f, usecols=[\"a\"], dtype={\"a\": \"int32\"}, parse_dates=[\"t\"], nrows=1000)", arti: "Membaca seperlunya." },
    { kelompok: "Memotong", bentuk: "for potongan in pd.read_csv(f, chunksize=20000): ...", arti: "Satu DataFrame per putaran. Simpan hasil kecil saja." },
    { bentuk: "ds.write_dataset(tabel, folder, format=\"parquet\", partitioning=[\"bulan\"], partitioning_flavor=\"hive\")", arti: "Menulis Parquet berpartisi." },
    { bentuk: "data = ds.dataset(folder, format=\"parquet\", partitioning=\"hive\")\ndata.to_table(columns=[\"a\"], filter=ds.field(\"a\") > 0)\ndata.to_batches(columns=[\"a\"], batch_size=5000)", arti: "Membaca hanya partisi, baris, dan kolom yang perlu." },
    { kelompok: "Alat lain (dibaca)", lain: true, bentuk: "pl.scan_csv(f).filter(...).group_by(\"k\").agg(...).collect(engine=\"streaming\")", arti: "Polars lazy: rencana dulu, dijalankan saat collect." },
    { lain: true, bentuk: "duckdb.sql(\"SELECT ... FROM 'berkas.parquet'\").df()", arti: "SQL langsung di atas berkas atau DataFrame." },
    { kelompok: "Membagi pekerjaan", lain: true, bentuk: "with ThreadPoolExecutor(max_workers=8) as kolam:\n    hasil = list(kolam.map(fungsi, daftar))", arti: "Thread, untuk pekerjaan yang menunggu." },
    { lain: true, bentuk: "if __name__ == \"__main__\":\n    with ProcessPoolExecutor() as kolam: ...", arti: "Proses, untuk hitungan berat. Penjaga __main__ wajib." },
    { bentuk: "import asyncio\nasync def f():\n    await asyncio.sleep(1)\nasyncio.run(f())", arti: "Coroutine dan titik tunggunya." },
    { bentuk: "await asyncio.gather(*tugas, return_exceptions=True)\nasync with asyncio.TaskGroup() as grup: ...", arti: "Menunggu banyak tugas." },
    { bentuk: "async with asyncio.Semaphore(5): ...\nasync with asyncio.timeout(10): ...", arti: "Membatasi banyaknya dan lamanya." },
  ],
  tsql: [],
  summary: [
    "Ukur dulu: <code>memory_usage(deep=True)</code> untuk tabel, <code>timeit</code> dan <code>cProfile</code> untuk waktu.",
    "Kecilkan: kolom seperlunya, <code>category</code> untuk teks berulang, tipe angka yang pas tanpa membuatnya meluap.",
    "Potong: <code>chunksize</code> atau <code>pyarrow.dataset</code>. Simpan jumlah dan banyak, bukan rata-rata.",
    "Ganti alat: DuckDB atau Polars di satu komputer, database kalau datanya sudah di sana.",
    "O(1) di set dan dict, O(n) di list. Perulangan di dalam perulangan adalah O(n²).",
    "Menunggu: thread atau asyncio. Menghitung: proses, atau pindahkan hitungan ke pustaka.",
    "GIL membuat thread bergantian menjalankan kode Python.",
    "Di asyncio, pekerjaan yang menahan menghentikan semuanya.",
  ],
  drills,
};
