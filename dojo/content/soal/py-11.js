// Soal bab py-11. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
const ITEMS = `import pyarrow
import pandas as pd

items = pd.read_csv("/data/app/order_items.csv")
`;

export const drills = [
  { id: "py-11-01", kind: "number", prompt: "Tabel 250 ribu baris memakai 40 MB. Dengan kolom yang sama, berapa <b>GB</b> perkiraan untuk 200 juta baris? (1 GB = 1000 MB)", answerPy: `print(int(40 / 250_000 * 200_000_000 / 1000))`, why: "40 MB / 250 ribu = 160 byte per baris. Kali 200 juta = 32000 MB = 32 GB.", hint: "Hitung byte per baris dulu." },
  { id: "py-11-02", kind: "choice", prompt: "Apa yang ditambahkan <code>deep=True</code> pada <code>memory_usage</code>?", options: ["Isi objek di balik kolom object ikut dihitung", "Berkas di disk ikut dihitung", "Salinan sementara saat merge ikut dihitung", "Memori semua program lain ikut dihitung"], answer: 0, why: "Tanpa deep, kolom object hanya dihitung penunjuknya.", hint: "Lihat apa isi kolom object." },
  { id: "py-11-03", kind: "py", prompt: "Baca <code>/data/app/orders.csv</code>. Ubah <code>channel</code> menjadi <code>category</code>, lalu cetak daftar kategorinya dengan <code>print(kat.cat.categories.tolist())</code>.", start: `import pyarrow
import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
`, solution: `import pyarrow
import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
kat = orders["channel"].astype("category")
print(kat.cat.categories.tolist())`, why: "Daftar kategori disimpan sekali, urut abjad: android, ios, web.", hint: "<code>astype(\"category\")</code>" },
  { id: "py-11-04", kind: "multi", prompt: "Mana yang benar tentang mengecilkan tipe angka? Pilih semua yang benar.", options: ["int16 memuat paling besar 32767", "Perkalian pada int8 bisa meluap tanpa error", "downcast menjamin data bulan depan pasti muat", "int32 memakai setengah byte int64"], answer: [0, 1, 3], why: "downcast hanya melihat nilai yang ada sekarang.", hint: "Satu pernyataan menjanjikan masa depan." },
  { id: "py-11-05", kind: "py", prompt: "Baca hanya kolom <code>qty</code> dan <code>unit_price</code> dari <code>/data/app/order_items.csv</code> dengan <code>usecols</code>, lalu cetak <code>list(df.columns)</code> dan <code>len(df)</code> (dua baris).", start: `import pyarrow
import pandas as pd
`, solution: `import pyarrow
import pandas as pd

df = pd.read_csv("/data/app/order_items.csv", usecols=["qty", "unit_price"])
print(list(df.columns))
print(len(df))`, why: "Kolom lain tidak pernah masuk DataFrame. Urutan kolom mengikuti berkas.", hint: "<code>usecols=[...]</code>" },
  { id: "py-11-06", kind: "py", prompt: "Hitung total <code>qty</code> di <code>/data/app/order_items.csv</code> dengan membaca <code>chunksize=5000</code>, tanpa membaca seluruh berkas sekaligus. Cetak totalnya saja.", start: `import pyarrow
import pandas as pd

total = 0
`, solution: `import pyarrow
import pandas as pd

total = 0
for potongan in pd.read_csv("/data/app/order_items.csv", usecols=["qty"], chunksize=5000):
    total += int(potongan["qty"].sum())
print(total)`, why: "Total dari setiap potongan tinggal dijumlah.", hint: "Satu <code>for</code>, tambahkan <code>sum()</code> setiap potongan." },
  { id: "py-11-07", kind: "number", prompt: "Dengan <code>chunksize</code> atau cara apa pun: berapa banyak <code>product_id</code> <b>berbeda</b> di <code>order_items.csv</code>?", answerPy: `${ITEMS}
print(items["product_id"].nunique())`, why: "Kalau dipotong, gabungkan nilainya dalam set, jangan menjumlah nunique per potongan.", hint: "<code>set.update</code> per potongan." },
  { id: "py-11-08", kind: "choice", prompt: "Kenapa <code>ds.dataset(...).to_table(filter=ds.field(\"bulan\") == \"2025-10\")</code> pada data berpartisi bulan bisa cepat?", options: ["Folder bulan lain tidak dibuka sama sekali", "Semua berkas dimuat lalu disaring di pandas", "Hasilnya sudah disimpan sejak penulisan", "Parquet hanya menyimpan bulan terakhir"], answer: 0, why: "Nama folder partisi sudah cukup untuk membuang yang tidak cocok.", hint: "Perhatikan nama foldernya." },
  { id: "py-11-09", kind: "choice", prompt: "Kolom mana di keluaran cProfile yang berisi waktu di dalam fungsi itu saja?", options: ["tottime", "cumtime", "ncalls", "percall sesudah cumtime"], answer: 0, why: "cumtime termasuk fungsi yang dipanggilnya.", hint: "total time di fungsi itu sendiri." },
  { id: "py-11-10", kind: "match", prompt: "Pasangkan operasi dengan pertumbuhan waktunya (rata-rata).", rows: ["x in sebuah_set", "x in sebuah_list", "sorted(sebuah_list)", "untuk setiap baris, cari di list semua baris"], choices: ["O(1)", "O(n)", "O(n log n)", "O(n²)"], answer: [0, 1, 2, 3], why: "Pencarian di list satu per satu; dilakukan untuk setiap baris menjadi kuadrat.", hint: "Bayangkan data dikali sepuluh." },
  { id: "py-11-11", kind: "py", prompt: "Dengan array NumPy <code>qty</code> dan <code>harga</code>, cetak total <code>qty * harga</code> hanya untuk baris ber-<code>qty</code> minimal 2. Tanpa perulangan.", start: `import numpy as np

qty = np.array([2, 1, 3, 1, 4])
harga = np.array([55900, 64900, 46900, 166900, 9900])
`, solution: `import numpy as np

qty = np.array([2, 1, 3, 1, 4])
harga = np.array([55900, 64900, 46900, 166900, 9900])
print((qty * harga)[qty >= 2].sum())`, why: "Syarat menghasilkan mask yang memilih elemen: 111800 + 140700 + 39600 = 292100.", hint: "<code>a[qty &gt;= 2].sum()</code>" },
  { id: "py-11-12", kind: "order", prompt: "Susun rencana Polars lazy untuk menghitung kejadian Oktober per jenis dari CSV.", options: ["pl.scan_csv", "filter tanggal", "group_by lalu agg", "collect", "pl.read_csv lalu to_pandas"], answer: [0, 1, 2, 3], why: "read_csv membaca semuanya lebih dulu, jadi tidak lazy.", hint: "Satu pilihan tidak dipakai." },
  { id: "py-11-13", kind: "yesno", prompt: "Tentang DuckDB.", statements: ["Ia bisa menanyai berkas Parquet tanpa memuatnya dulu ke pandas", "Ia membutuhkan server database yang dijalankan terpisah", "Join besar bisa menumpahkan sebagian data ke disk"], answer: [true, false, true], why: "DuckDB berjalan di dalam proses Python.", hint: "Ingat di mana ia berjalan." },
  { id: "py-11-14", kind: "multi", prompt: "Mana yang I/O-bound? Pilih semua.", options: ["Mengunduh 500 berkas", "Menunggu hasil query dari server database", "Menghitung hash jutaan teks dengan perulangan Python", "Memanggil API kurs 100 kali"], answer: [0, 1, 3], why: "Menghitung hash di Python memakai prosesor, bukan menunggu.", hint: "Yang mana prosesornya menganggur?" },
  { id: "py-11-15", kind: "choice", prompt: "Di Python dengan GIL, pekerjaan mana yang paling diuntungkan oleh thread?", options: ["Memanggil banyak layanan lewat jaringan", "Menjumlah jutaan angka dengan loop Python", "Mengurai teks besar dengan Python murni", "Menghitung bilangan prima dengan loop"], answer: 0, why: "Saat menunggu jaringan, thread melepas GIL.", hint: "Kapan GIL dilepas?" },
  { id: "py-11-16", kind: "choice", prompt: "Mana yang <b>tidak</b> bisa dikirim sebagai fungsi ke <code>ProcessPoolExecutor</code>?", options: ["lambda x: x * 2", "fungsi def di tingkat modul", "fungsi bawaan len", "fungsi dari modul yang di-import"], answer: 0, why: "lambda tidak bisa di-pickle.", hint: "Proses lain harus bisa menemukannya berdasarkan nama." },
  { id: "py-11-17", kind: "py", prompt: "Jalankan <code>kali(2)</code>, <code>kali(3)</code>, <code>kali(4)</code> bersamaan dengan <code>asyncio.gather</code>, lalu cetak list hasilnya.", start: `import asyncio

async def kali(x):
    await asyncio.sleep(0.05)
    return x * 10
`, solution: `import asyncio

async def kali(x):
    await asyncio.sleep(0.05)
    return x * 10

print(await asyncio.gather(kali(2), kali(3), kali(4)))`, why: "gather mengembalikan hasil sesuai urutan masukan: [20, 30, 40].", hint: "<code>await asyncio.gather(...)</code>" },
  { id: "py-11-18", kind: "number", level: "wawancara", prompt: "100 permintaan, masing-masing 2 detik, dibatasi <code>Semaphore(10)</code>, semuanya berjalan lewat <code>gather</code>. Kira-kira berapa <b>detik</b> totalnya?", answerPy: `print(100 // 10 * 2)`, why: "Sepuluh gelombang berisi 10 permintaan, masing-masing 2 detik.", hint: "Hitung banyaknya gelombang." },
  { id: "py-11-19", kind: "explain", level: "wawancara", prompt: "Pewawancara: <i>\"A pandas job runs out of memory on a 40 GB file. Walk me through what you would do.\"</i> (Artinya: Sebuah job pandas kehabisan memori untuk berkas 40 GB. Ceritakan langkah-langkahmu.)", model: "Ukur dulu dengan sampel: memory_usage(deep=True) per baris dan puncak memori. Baca hanya kolom yang perlu (usecols), tentukan dtype, category untuk teks berulang. Kalau hasilnya ringkasan, olah per potongan (chunksize atau pyarrow.dataset), simpan jumlah dan banyak. Ubah sumber menjadi Parquet berpartisi. Untuk join atau agregasi berat pakai DuckDB atau Polars lazy, atau hitung di database. Kalau tidak cukup di satu mesin, baru mesin terdistribusi. Buktikan hasilnya sama pada sampel.", hint: "Ukur, kecilkan, potong, ganti alat." },
  { id: "py-11-20", kind: "explain", level: "wawancara", prompt: "Pewawancara: <i>\"What is the GIL, and when would you use threads, processes or asyncio?\"</i> (Artinya: Apa itu GIL, dan kapan kamu memakai thread, proses, atau asyncio?)", model: "GIL adalah kunci di CPython biasa yang membuat hanya satu thread menjalankan kode Python pada satu saat; dilepas saat menunggu I/O. Untuk I/O-bound dengan pustaka biasa pakai ThreadPoolExecutor; untuk sangat banyak sambungan dengan pustaka async pakai asyncio; untuk CPU-bound Python murni pakai ProcessPoolExecutor, atau lebih baik pindahkan hitungan ke NumPy, DuckDB, atau Polars. Versi free-threaded tanpa GIL ada sejak 3.13 tetapi bukan bawaan.", hint: "Definisi, lalu pilih menurut jenis pekerjaan." },
  { id: "py-11-21", kind: "order", level: "wawancara", prompt: "Skrip lambat. Susun langkah yang benar.", options: ["Profil untuk menemukan bagian yang lambat", "Tentukan bagian itu menunggu atau menghitung", "Perbaiki dengan cara yang sesuai, lalu ukur lagi", "Tambahkan thread di semua fungsi"], answer: [0, 1, 2], why: "Menambah thread tanpa mengukur sering tidak berefek dan menambah risiko.", hint: "Satu langkah tidak dipakai." },
  { id: "py-11-22", kind: "py", level: "wawancara", prompt: "Baca <code>/data/app/orders.csv</code> dengan <code>chunksize=3000</code> dan hanya kolom <code>channel</code>. Hitung banyak pesanan per channel, lalu cetak satu baris per channel, urut abjad: <code>channel jumlah</code>.", start: `import pyarrow
import pandas as pd

hitung = {}
`, solution: `import pyarrow
import pandas as pd

hitung = {}
for potongan in pd.read_csv("/data/app/orders.csv", usecols=["channel"], chunksize=3000):
    for channel, n in potongan["channel"].value_counts().items():
        hitung[channel] = hitung.get(channel, 0) + n
for channel in sorted(hitung):
    print(channel, hitung[channel])`, why: "Hitungan per potongan dijumlahkan ke satu dict yang ukurannya sebesar banyaknya channel, bukan banyaknya baris.", hint: "<code>hitung.get(kunci, 0) + n</code>" },
  { id: "py-11-23", kind: "yesno", level: "wawancara", prompt: "Rekanmu merangkum rencananya. Benar atau salah?", statements: ["Thread mempercepat unduhan banyak berkas walau ada GIL", "Menjadikan kolom yang semua nilainya unik sebagai category menghemat memori", "Menyimpan data sebagai Parquet berpartisi membantu kalau query menyaring menurut kolom partisinya"], answer: [true, false, true], why: "Saat menunggu jaringan GIL dilepas. Kolom unik membuat daftar kategori sebesar datanya.", hint: "Ingat event_ts." },
];
