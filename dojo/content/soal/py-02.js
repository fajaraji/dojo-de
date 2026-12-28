// Soal bab py-02. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
    { id: "py-02-01", kind: "choice", prompt: "Apa yang dicetak <code>print(list(range(2, 6)))</code>?",
      options: ["[2, 3, 4, 5]", "[2, 3, 4, 5, 6]", "[3, 4, 5, 6]", "[0, 1, 2, 3, 4, 5]"], answer: 0,
      why: "<code>range(2, 6)</code> mulai dari 2 dan berhenti sebelum 6. Angka akhir tidak pernah ikut.",
      hint: "Ingat aturan angka akhir di range(), sama dengan aturan posisi akhir di slicing." },
    { id: "py-02-02", kind: "py", prompt: "Untuk setiap nilai di <code>ongkir</code>, cetak satu baris berisi nilai itu, satu spasi, lalu labelnya: <code>gratis</code> kalau nilainya 0, <code>murah</code> kalau di bawah 12000, dan <code>biasa</code> untuk sisanya. Urutan baris sama dengan urutan list. Baris pertama harus <code>15000 biasa</code>.",
      start: `ongkir = [15000, 0, 9000, 12000, 18000]
for fee in ongkir:
    # tulis if, elif, else di sini
    pass`,
      solution: `ongkir = [15000, 0, 9000, 12000, 18000]
for fee in ongkir:
    if fee == 0:
        print(fee, "gratis")
    elif fee < 12000:
        print(fee, "murah")
    else:
        print(fee, "biasa")`,
      why: "Syarat diperiksa dari atas. 0 juga di bawah 12000, jadi syarat <code>fee == 0</code> harus ditulis lebih dulu; kalau urutannya dibalik, 0 diberi label murah. 12000 tidak di bawah 12000, jadi masuk <code>else</code>.",
      hint: "<code>print(fee, \"gratis\")</code> sudah memberi spasi di antara kedua nilai. Perhatikan urutan syarat untuk nilai 0." },
    { id: "py-02-03", kind: "py", prompt: "Cetak satu angka: jumlah <code>shipping_fee</code> dari pesanan yang <code>status</code>-nya <code>completed</code>. Ini padanan <code>select sum(shipping_fee) from ... where status = 'completed'</code>.",
      start: `pesanan = [
    {"order_id": 100001, "status": "completed", "shipping_fee": 15000},
    {"order_id": 100002, "status": "completed", "shipping_fee": 18000},
    {"order_id": 100005, "status": "cancelled", "shipping_fee": 18000},
    {"order_id": 100006, "status": "completed", "shipping_fee": 12000},
    {"order_id": 100009, "status": "completed", "shipping_fee": 0},
]
total = 0
`,
      solution: `pesanan = [
    {"order_id": 100001, "status": "completed", "shipping_fee": 15000},
    {"order_id": 100002, "status": "completed", "shipping_fee": 18000},
    {"order_id": 100005, "status": "cancelled", "shipping_fee": 18000},
    {"order_id": 100006, "status": "completed", "shipping_fee": 12000},
    {"order_id": 100009, "status": "completed", "shipping_fee": 0},
]
total = 0
for p in pesanan:
    if p["status"] == "completed":
        total += p["shipping_fee"]
print(total)`,
      why: "<code>if</code> di dalam <code>for</code> berperan seperti WHERE: hanya baris yang lolos syarat yang ditambahkan. Hasilnya 15000 + 18000 + 12000 + 0 = 45000.",
      hint: "Ulang setiap dict di <code>pesanan</code>, periksa <code>p[\"status\"]</code>, lalu tambahkan <code>p[\"shipping_fee\"]</code> ke <code>total</code>." },
    { id: "py-02-04", kind: "py", prompt: "Pakai <code>while</code> dan <code>break</code> untuk mencari indeks pertama di <code>ongkir</code> yang nilainya 0. Cetak satu baris: <code>Indeks pertama: </code> diikuti indeksnya.",
      start: `ongkir = [15000, 18000, 0, 12000, 0]
i = 0
while i < len(ongkir):
    i += 1
`,
      solution: `ongkir = [15000, 18000, 0, 12000, 0]
i = 0
while i < len(ongkir):
    if ongkir[i] == 0:
        break
    i += 1
print("Indeks pertama:", i)`,
      why: "Syarat <code>i &lt; len(ongkir)</code> menjamin perulangan berhenti walau tidak ada angka 0. <code>break</code> berhenti di indeks 2, sebelum <code>i += 1</code> dijalankan, jadi nilai <code>i</code> tetap 2. Indeks dimulai dari 0, sehingga angka 0 pertama (isi ketiga) ada di indeks 2.",
      hint: "Periksa <code>ongkir[i]</code> sebelum menambah <code>i</code>. Cetak sesudah perulangan." },
    { id: "py-02-05", kind: "py", prompt: "Dari list <code>kota</code>, cetak tiga baris: (1) list dua kota pertama, (2) kota terakhir sebagai teks, (3) list kota di indeks 2 sampai 4 (Depok, Tangerang, Bekasi). Baris pertama harus <code>['Jakarta', 'Bogor']</code>.",
      start: `kota = ["Jakarta", "Bogor", "Depok", "Tangerang", "Bekasi", "Bandung"]
`,
      solution: `kota = ["Jakarta", "Bogor", "Depok", "Tangerang", "Bekasi", "Bandung"]
print(kota[:2])
print(kota[-1])
print(kota[2:5])`,
      why: "<code>kota[:2]</code> mengambil indeks 0 dan 1. <code>kota[-1]</code> adalah isi terakhir dan hasilnya teks, bukan list. Supaya indeks 4 ikut, posisi akhir irisan harus 5.",
      hint: "Posisi akhir slicing tidak ikut, jadi tulis satu angka lebih besar dari indeks terakhir yang kamu mau." },
    { id: "py-02-06", kind: "choice", prompt: "Apa yang dicetak kode ini?<pre>ongkir = [18000, 12000, 15000]\nurut = ongkir.sort()\nprint(urut)</pre>",
      options: ["[12000, 15000, 18000]", "[18000, 12000, 15000]", "None", "Error, karena list tidak punya metode sort"], answer: 2,
      why: "<code>.sort()</code> mengurutkan list <code>ongkir</code> itu sendiri dan mengembalikan None. Isi <code>ongkir</code> menjadi urut, tetapi <code>urut</code> berisi None. Pakai <code>urut = sorted(ongkir)</code> untuk mendapat list urut yang baru.",
      hint: "Apa yang dikembalikan metode yang mengubah list di tempat?" },
    { id: "py-02-07", kind: "py", prompt: "Kode ini berhenti dengan <code>KeyError</code>. Perbaiki sehingga mencetak jumlah pesanan per channel, satu baris per channel: nama channel, spasi, lalu jumlahnya (misalnya <code>web 3</code>). Urutannya menurut kemunculan pertama channel di list.",
      start: `kanal = ["web", "web", "android", "ios", "android", "android", "web", "ios"]
hitung = {}
for k in kanal:
    hitung[k] += 1
for k, n in hitung.items():
    print(k, n)`,
      solution: `kanal = ["web", "web", "android", "ios", "android", "android", "web", "ios"]
hitung = {}
for k in kanal:
    hitung[k] = hitung.get(k, 0) + 1
for k, n in hitung.items():
    print(k, n)`,
      why: "<code>hitung[k] += 1</code> perlu membaca <code>hitung[k]</code> lebih dulu, padahal kunci itu belum ada saat kanal pertama kali muncul. <code>hitung.get(k, 0)</code> memberi 0 untuk kunci baru. dict menyimpan urutan masuk, jadi hasilnya web 3, android 3, ios 2.",
      hint: "Cari cara membaca nilai dict yang memberi angka bawaan kalau kuncinya belum ada." },
    { id: "py-02-08", kind: "py", prompt: "<code>bulan_1</code> dan <code>bulan_2</code> berisi nomor pelanggan yang berbelanja di dua bulan. Cetak tiga baris, masing-masing berupa list yang diurutkan dari kecil ke besar: (1) pelanggan yang berbelanja di salah satu atau kedua bulan, (2) pelanggan yang berbelanja di kedua bulan, (3) pelanggan yang hanya berbelanja di <code>bulan_1</code>.",
      start: `bulan_1 = [151, 322, 633, 151, 1291]
bulan_2 = [322, 369, 633, 211, 369]
`,
      solution: `bulan_1 = [151, 322, 633, 151, 1291]
bulan_2 = [322, 369, 633, 211, 369]
a = set(bulan_1)
b = set(bulan_2)
print(sorted(a | b))
print(sorted(a & b))
print(sorted(a - b))`,
      why: "<code>|</code>, <code>&amp;</code>, dan <code>-</code> adalah padanan UNION, INTERSECT, dan EXCEPT. <code>set()</code> membuang nilai kembar seperti 151 dan 369. Set tidak berurutan, jadi <code>sorted()</code> diperlukan supaya hasilnya selalu sama.",
      hint: "Ubah kedua list menjadi set dulu, lalu bungkus setiap hasil operasi dengan sorted()." },
    { id: "py-02-09", kind: "py", prompt: "Cetak satu baris per produk dengan format <code>nomor. nama: harga</code>, nomor mulai dari 1, urut sesuai list. Baris pertama harus <code>1. Earphone Bluetooth Satria Biru: 450900</code>. Pakai <code>enumerate()</code> dan <code>zip()</code>.",
      start: `produk = ["Earphone Bluetooth Satria Biru", "Earbuds TWS Cendana", "Headset Kabel Kirana"]
harga = [450900, 243900, 105900]
`,
      solution: `produk = ["Earphone Bluetooth Satria Biru", "Earbuds TWS Cendana", "Headset Kabel Kirana"]
harga = [450900, 243900, 105900]
for no, (nama, h) in enumerate(zip(produk, harga), start=1):
    print(f"{no}. {nama}: {h}")`,
      why: "<code>zip()</code> memasangkan nama dan harga menjadi tuple, lalu <code>enumerate(..., start=1)</code> menambahkan nomor urut mulai 1. Tuple pasangan dibongkar dengan <code>(nama, h)</code>. f-string membuat format titik dan titik dua tanpa spasi tambahan.",
      hint: "Isi enumerate di setiap putaran adalah (nomor, pasangan); pasangan itu sendiri tuple (nama, harga)." },
    { id: "py-02-10", kind: "py", prompt: "Dari <code>pesanan</code>, buat dua hasil dengan comprehension lalu cetak masing-masing di satu baris: (1) list <code>order_id</code> pesanan yang statusnya bukan <code>completed</code>, urut sesuai list; (2) dict dengan <code>order_id</code> sebagai kunci dan <code>shipping_fee</code> sebagai nilai, untuk pesanan <code>completed</code> saja, urut sesuai list.",
      start: `pesanan = [
    {"order_id": 100001, "status": "completed", "shipping_fee": 15000},
    {"order_id": 100005, "status": "cancelled", "shipping_fee": 18000},
    {"order_id": 100006, "status": "completed", "shipping_fee": 12000},
    {"order_id": 100049, "status": "returned", "shipping_fee": 12000},
]
`,
      solution: `pesanan = [
    {"order_id": 100001, "status": "completed", "shipping_fee": 15000},
    {"order_id": 100005, "status": "cancelled", "shipping_fee": 18000},
    {"order_id": 100006, "status": "completed", "shipping_fee": 12000},
    {"order_id": 100049, "status": "returned", "shipping_fee": 12000},
]
print([p["order_id"] for p in pesanan if p["status"] != "completed"])
print({p["order_id"]: p["shipping_fee"] for p in pesanan if p["status"] == "completed"})`,
      why: "Bagian <code>if</code> di comprehension menyaring baris seperti WHERE, dan ekspresi di depan <code>for</code> memilih nilai seperti SELECT. Dict comprehension memakai bentuk <code>kunci: nilai</code>.",
      hint: "Bentuknya <code>[ekspresi for p in pesanan if syarat]</code> dan <code>{kunci: nilai for p in pesanan if syarat}</code>." },
    { id: "py-02-11", kind: "py", prompt: "Cetak tiga baris: (1) jumlah semua <code>shipping_fee</code>, (2) nilai terkecil, (3) nilai terbesar, dari list <code>pesanan</code>. Pakai comprehension untuk mengambil kolom <code>shipping_fee</code>, lalu <code>sum()</code>, <code>min()</code>, dan <code>max()</code>.",
      start: `pesanan = [
    {"order_id": 100007, "shipping_fee": 12000},
    {"order_id": 100008, "shipping_fee": 12000},
    {"order_id": 100009, "shipping_fee": 0},
    {"order_id": 100010, "shipping_fee": 9000},
]
`,
      solution: `pesanan = [
    {"order_id": 100007, "shipping_fee": 12000},
    {"order_id": 100008, "shipping_fee": 12000},
    {"order_id": 100009, "shipping_fee": 0},
    {"order_id": 100010, "shipping_fee": 9000},
]
fees = [p["shipping_fee"] for p in pesanan]
print(sum(fees))
print(min(fees))
print(max(fees))`,
      why: "Comprehension mengambil satu kolom dari list of dict menjadi list angka, seperti <code>select shipping_fee</code>. Hasilnya 33000, 0, dan 12000. Data ini pesanan 100007–100010 di <code>app.orders</code>.",
      hint: "Ambil dulu list angkanya: <code>[p[\"shipping_fee\"] for p in pesanan]</code>." },
    { id: "py-02-12", kind: "number", prompt: "Daftar nomor pelanggan dari sebuah laporan: <code>[151, 322, 633, 151, 1291, 369, 322, 151, 211]</code>. Berapa pelanggan unik di daftar itu? Hitung dengan Python, lalu ketik angkanya.",
      answerPy: `print(len(set([151, 322, 633, 151, 1291, 369, 322, 151, 211])))`,
      why: "<code>set()</code> membuang nilai kembar (151 muncul tiga kali, 322 dua kali), lalu <code>len()</code> menghitung isinya: 151, 322, 633, 1291, 369, 211, yaitu 6. Ini padanan <code>count(distinct customer_id)</code>.",
      hint: "Buang dulu nilai kembarnya, lalu hitung isinya." },
    { id: "py-02-13", kind: "choice", prompt: "Kamu menjalankan <code>print({\"web\", \"ios\", \"android\"})</code>. Pernyataan mana yang benar?",
      options: ["Selalu tercetak dalam urutan web, ios, android", "Selalu tercetak urut abjad", "Ketiga nilai tercetak, tetapi urutannya tidak dijamin", "Error, karena set harus dibuat dengan set()"], answer: 2,
      why: "set tidak berurutan, jadi urutan saat dicetak atau diulang bisa berbeda dari urutan penulisan. Kurung kurawal berisi nilai membuat set; hanya <code>{}</code> yang kosong yang membuat dict. Pakai <code>sorted()</code> kalau urutannya penting.",
      hint: "Beda list dan set bukan hanya soal nilai kembar." },
    { id: "py-02-14", kind: "explain", prompt: "Jelaskan dengan kalimatmu sendiri kenapa pola <code>hitung[k] = hitung.get(k, 0) + 1</code> di dalam <code>for</code> setara dengan <code>GROUP BY k</code> dan <code>count(*)</code> di SQL. Sebutkan juga satu perbedaan urutan hasil di antara keduanya.",
      model: "Setiap putaran membaca satu baris. Kolom k dipakai sebagai kunci dict, dan karena kunci dict selalu unik, semua baris dengan nilai k yang sama masuk ke kunci yang sama, sama seperti GROUP BY mengumpulkan baris yang nilainya sama. Setiap baris menambah 1 ke kuncinya, jadi nilai akhirnya adalah jumlah baris per kelompok, seperti count(*). get(k, 0) memberi 0 untuk kelompok yang baru pertama kali muncul. Perbedaannya: dict menyimpan urutan kemunculan pertama setiap kunci, sedangkan PostgreSQL tidak menjamin urutan baris hasil GROUP BY tanpa ORDER BY. Di kedua tempat, urutan yang pasti harus diminta sendiri, dengan sorted() di Python atau ORDER BY di SQL.",
      hint: "Pikirkan apa yang terjadi pada dua baris dengan nilai k yang sama, dan apa yang dijamin dict soal urutan." },
    { id: "py-02-15", kind: "py", level: "wawancara",
      prompt: "Pertanyaan wawancara: \"Hapus nilai kembar dari sebuah list, tetapi pertahankan urutan kemunculan pertamanya.\" Cetak satu baris: list hasilnya. Untuk <code>kunjungan</code> di bawah, hasilnya diawali <code>[151, 322, ...</code>.",
      start: `kunjungan = [151, 322, 151, 633, 322, 1291, 151, 369]
`,
      solution: `kunjungan = [151, 322, 151, 633, 322, 1291, 151, 369]
sudah = set()
hasil = []
for c in kunjungan:
    if c in sudah:
        continue
    sudah.add(c)
    hasil.append(c)
print(hasil)`,
      why: "<code>set(kunjungan)</code> saja membuang nilai kembar, tetapi set tidak berurutan sehingga urutan aslinya tidak terjamin. Solusinya: set <code>sudah</code> mencatat nilai yang pernah dilihat, dan list <code>hasil</code> menyimpan urutan. Memeriksa <code>in</code> di set cepat, jadi cara ini cukup satu kali lewat data. Cara lain yang juga benar: <code>list(dict.fromkeys(kunjungan))</code>, karena dict menyimpan urutan masuk dan kuncinya unik.",
      hint: "Pakai dua wadah: satu untuk mengingat nilai yang sudah pernah muncul, satu untuk hasil berurutan." },
    { id: "py-02-16", kind: "py", level: "wawancara",
      prompt: "Pertanyaan wawancara (<i>two-sum</i>): \"Di list <code>harga</code> ada tepat satu pasangan barang yang jumlah harganya sama dengan <code>anggaran</code>. Cari indeks kedua barang itu.\" Cetak satu baris: indeks yang lebih kecil, satu spasi, lalu indeks yang lebih besar.",
      start: `harga = [105900, 243900, 450900, 183900, 99000]
anggaran = 427800
`,
      solution: `harga = [105900, 243900, 450900, 183900, 99000]
anggaran = 427800
posisi = {}
for i, h in enumerate(harga):
    pasangan = anggaran - h
    if pasangan in posisi:
        print(posisi[pasangan], i)
        break
    posisi[h] = i`,
      why: "Cara langsung memakai dua <code>for</code> bersarang dan memeriksa setiap pasangan, sehingga jumlah pemeriksaannya tumbuh sebanding kuadrat panjang list. Cara dengan dict cukup satu kali lewat: untuk setiap harga, hitung pasangan yang dibutuhkan (<code>anggaran - h</code>), lalu periksa apakah pasangan itu sudah pernah dilihat. dict <code>posisi</code> menyimpan harga sebagai kunci dan indeksnya sebagai nilai. Di sini 243900 + 183900 = 427800, jadi hasilnya <code>1 3</code>.",
      hint: "Saat berada di harga h, harga pasangan yang kamu cari adalah anggaran - h. Simpan harga yang sudah dilewati di dict beserta indeksnya." },
    { id: "py-02-17", kind: "py", prompt: "Pesanan 104494 diretur. Lengkapi program supaya mencetak satu baris sesuai <code>status</code>: <code>Tidak perlu apa-apa</code> untuk <code>completed</code>, <code>Kembalikan uang</code> untuk <code>cancelled</code>, dan <code>Periksa barang</code> untuk yang lain.", start: `status = "returned"
# tulis if, elif, else di sini
`, solution: `status = "returned"
if status == "completed":
    print("Tidak perlu apa-apa")
elif status == "cancelled":
    print("Kembalikan uang")
else:
    print("Periksa barang")`, why: "<code>returned</code> bukan completed dan bukan cancelled, jadi masuk <code>else</code>. Setiap baris <code>if</code>, <code>elif</code>, dan <code>else</code> diakhiri titik dua, dan isinya menjorok 4 spasi.", hint: "Dua syarat memakai <code>==</code>, sisanya ditangkap <code>else</code>." },
  { id: "py-02-18", kind: "py", prompt: "Variabel <code>channel</code> berisi <code>\"ios\"</code>. Dengan <code>match</code>, cetak <code>aplikasi</code> untuk <code>android</code> atau <code>ios</code>, <code>situs</code> untuk <code>web</code>, dan <code>lain</code> untuk yang lain.", start: "channel = \"ios\"\n", solution: `channel = "ios"
match channel:
    case "android" | "ios":
        print("aplikasi")
    case "web":
        print("situs")
    case _:
        print("lain")`, why: "<code>|</code> menggabung dua pola dalam satu case, dan <code>case _</code> menangkap sisanya.", hint: "Dua channel boleh ditulis dalam satu <code>case</code> dengan <code>|</code>." },
  { id: "py-02-19", kind: "py", prompt: "Dari <code>antrean</code>, buang 104492, lalu sisipkan 104490 di paling depan. Cetak listnya: <code>[104490, 104487, 104488]</code>.", start: "antrean = [104487, 104492, 104488]\n", solution: `antrean = [104487, 104492, 104488]
antrean.remove(104492)
antrean.insert(0, 104490)
print(antrean)`, why: "<code>.remove()</code> mencari nilai, dan <code>.insert(0, x)</code> menaruh di depan.", hint: "Satu metode membuang menurut nilai, satu lagi menyisipkan menurut posisi." },
  { id: "py-02-20", kind: "choice", prompt: "<code>x = [1, 2, 3, 4, 5]</code>. Apa isi <code>x[1::2]</code>?", options: ["[1, 3, 5]", "[2, 4]", "[2, 3]"], answer: 1, why: "Mulai dari indeks 1 (nilai 2), lalu melompat dua: 4.", hint: "Angka ketiga adalah langkah." },
  { id: "py-02-21", kind: "py", prompt: "Cetak potongan berisi 4 nomor dari <code>nomor</code>, satu potongan per baris: <code>[1, 2, 3, 4]</code>, <code>[5, 6, 7, 8]</code>, <code>[9, 10]</code>.", start: "nomor = list(range(1, 11))\n", solution: `nomor = list(range(1, 11))
for awal in range(0, len(nomor), 4):
    print(nomor[awal:awal + 4])`, why: "<code>range()</code> dengan langkah 4 memberi posisi awal 0, 4, 8. Potongan terakhir lebih pendek tanpa error.", hint: "Ulangi posisi awal dengan <code>range(0, len(nomor), 4)</code>." },
  { id: "py-02-22", kind: "choice", level: "wawancara", prompt: "Tipe mana yang <b>tidak bisa</b> diubah di tempat?", options: ["list", "dict", "tuple", "set"], answer: 2, why: "tuple immutable. list, dict, dan set mutable.", hint: "Yang bisa jadi kunci dict." },
  { id: "py-02-23", kind: "py", prompt: "Kode ini ikut mengubah data asli. Perbaiki dengan salinan dalam, sehingga mencetak <code>0</code> lalu <code>5000</code>.", start: "import copy\nasli = [{\"ongkir\": 0}]\nuji = asli\nuji[0][\"ongkir\"] = 5000\nprint(asli[0][\"ongkir\"])\nprint(uji[0][\"ongkir\"])\n", solution: `import copy
asli = [{"ongkir": 0}]
uji = copy.deepcopy(asli)
uji[0]["ongkir"] = 5000
print(asli[0]["ongkir"])
print(uji[0]["ongkir"])`, why: "<code>uji = asli</code> hanya nama kedua, dan <code>.copy()</code> saja masih berbagi dict di dalamnya. <code>deepcopy</code> menyalin dictnya juga.", hint: "Salinan dangkal belum cukup untuk list of dict." },
  { id: "py-02-24", kind: "py", prompt: "Cetak satu nilai: channel dengan jumlah terbanyak dari <code>hitung</code> (<code>web</code>).", start: "hitung = {\"android\": 3, \"web\": 4, \"ios\": 1}\n", solution: `hitung = {"android": 3, "web": 4, "ios": 1}
print(max(hitung, key=hitung.get))`, why: "<code>max()</code> atas dict memeriksa kuncinya, dan <code>key=hitung.get</code> membandingkan jumlahnya.", hint: "Pakai <code>max()</code> dengan <code>key=</code>." },
  { id: "py-02-25", kind: "py", prompt: "Urutkan <code>barang</code> menurut <code>harga</code> dari termurah, lalu cetak nama satu per baris.", start: "from operator import itemgetter\nbarang = [{\"nama\": \"Matras\", \"harga\": 68900}, {\"nama\": \"Earphone\", \"harga\": 273900}, {\"nama\": \"Tali\", \"harga\": 50900}]\n", solution: `from operator import itemgetter
barang = [{"nama": "Matras", "harga": 68900}, {"nama": "Earphone", "harga": 273900}, {"nama": "Tali", "harga": 50900}]
for b in sorted(barang, key=itemgetter("harga")):
    print(b["nama"])`, why: "<code>itemgetter(\"harga\")</code> mengambil harga dari setiap dict sebagai dasar urutan.", hint: "Pakai <code>sorted()</code> dengan <code>key=itemgetter(...)</code>." },
  { id: "py-02-26", kind: "py", prompt: "Dengan <code>Counter</code>, cetak dua pasangan terbanyak dari <code>status</code>.", start: "from collections import Counter\nstatus = [\"completed\", \"returned\", \"completed\", \"completed\", \"completed\", \"cancelled\", \"completed\", \"returned\"]\n", solution: `from collections import Counter
status = ["completed", "returned", "completed", "completed", "completed", "cancelled", "completed", "returned"]
print(Counter(status).most_common(2))`, why: "<code>most_common(2)</code> mengurutkan dari terbanyak: completed 5, returned 2.", hint: "Satu metode Counter memberi yang terbanyak." },
  { id: "py-02-27", kind: "choice", level: "wawancara", prompt: "Kapan <code>defaultdict(list)</code> lebih cocok daripada <code>Counter</code>?", options: ["Saat menghitung kemunculan", "Saat mengumpulkan isi per kelompok", "Saat membuang nilai kembar"], answer: 1, why: "Counter menyimpan jumlah. defaultdict(list) menyimpan daftar isi setiap kelompok. Membuang kembaran pakai set.", hint: "Apa yang disimpan di setiap kunci?" },
];
