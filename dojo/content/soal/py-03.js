// Soal bab py-03. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
const UPLOAD = `upload = [
    (1, ' tk-10931', 'Rp 63.900', '29/09/2025', 'CV Mekar Abadi'),
    (2, 'TK-10280', '', '2025-09-16', ' pt sumber elektronik'),
    (3, 'TK10812 ', '229.900', '2025-09-02', 'PT Rumah Sejahtera'),
    (4, ' tk-10098', 'Rp 370.900', '05/09/2025', 'CV Mekar Abadi'),
    (5, 'TK11029 ', 'Rp 13.900', '01/09/2025', 'CV Mekar Abadi'),
    (6, 'TK10623 ', 'Rp 155.900', '2025-09-23', 'CV Mekar Abadi'),
    (7, ' tk-10357', '192900', '2025-10-07', 'PT Sumber Elektronik'),
    (8, 'TK10476 ', '34,900', '29/09/2025', 'CV Mekar Abadi'),
    (9, 'tk-10413', 'Rp 46.900', '07/10/2025', ' pt sumber elektronik'),
    (10, 'TK-10553', '103900', '2025-10-04', 'PT Rumah Sejahtera'),
    (11, 'TK10231 ', 'Rp141.900,00', '2025-09-30', 'PT Sumber Elektronik'),
    (12, ' tk-11043', '55.900', '11/10/2025', 'CV MEKAR ABADI '),
    (13, 'tk-10063', '223,900', '19/09/2025', ' pt sumber elektronik'),
    (14, 'TK-10329', '112.900', '2025-09-06', 'PT Sumber Elektronik'),
    (15, 'TK-10749', '72900', '2025-10-03', 'PT Rumah Sejahtera'),
    (16, ' tk-10959', 'Rp 159.900', '25/09/2025', ' pt sumber elektronik'),
    (17, 'tk-10980', 'Rp 16.900', '11/09/2025', 'PT Sumber Elektronik'),
    (18, 'TK10490 ', 'Rp 79.900', '2025-09-02', 'CV Mekar Abadi'),
    (19, 'TK10672 ', 'Rp100.900,00', '2025-10-08', 'PT Rumah Sejahtera'),
    (20, 'TK-10294', '43900', '2025-09-07', 'CV Mekar Abadi'),
    (21, ' tk-10441', 'Rp105.900,00', '11/09/2025', 'PT Sumber Elektronik'),
    (22, 'TK-11022', 'Rp 57.900', '2025-09-15', ' pt sumber elektronik'),
    (23, ' tk-10924', '100,900', '2025-09-30', 'CV MEKAR ABADI '),
    (24, ' tk-10364', '139,900', '30/09/2025', ' pt sumber elektronik'),
    (25, ' tk-10665', '165900', '2025-09-16', ' pt sumber elektronik'),
    (26, ' tk-10525', '33900', '26/09/2025', 'CV Mekar Abadi'),
    (27, 'TK10238 ', 'Rp 101.900', '2025-10-02', 'PT Rumah Sejahtera'),
    (28, ' tk-10315', '46,900', '17/09/2025', 'PT Sumber Elektronik'),
    (29, 'TK-10392', 'Rp343.900,00', '09/10/2025', 'CV Mekar Abadi'),
    (30, 'tk-10266', 'Rp59.900,00', '2025-09-08', 'CV MEKAR ABADI '),
    (31, ' tk-10847', '57,900', '19/09/2025', 'CV MEKAR ABADI '),
    (32, 'tk-10399', 'Rp 140.900', '02/09/2025', 'CV MEKAR ABADI '),
    (33, 'tk-10588', 'Rp 103.900', '2025-10-06', 'CV MEKAR ABADI '),
    (34, 'TK10602 ', '37,900', '2025-09-04', 'PT Sumber Elektronik'),
    (35, ' tk-10434', '152900', '23/09/2025', ' pt sumber elektronik'),
    (36, 'TK-10056', 'Rp510.900,00', '2025-09-03', 'PT Sumber Elektronik'),
    (37, 'TK-10756', '211.900', '25/09/2025', 'CV Mekar Abadi'),
    (38, ' tk-10581', 'Rp178.900,00', '2025-09-01', ' pt sumber elektronik'),
    (39, ' tk-10966', '132,900', '2025-09-04', 'CV MEKAR ABADI '),
    (40, ' tk-10700', 'Rp 140.900', '02/09/2025', ' pt sumber elektronik'),
    (41, ' tk-10770', 'Rp 147.900', '2025-09-23', ' pt sumber elektronik'),
    (42, 'TK-10917', 'Rp 59.900', '2025-09-21', 'CV MEKAR ABADI '),
    (43, 'tk-10994', 'Rp 26.900', '2025-09-14', 'CV MEKAR ABADI '),
    (44, 'tk-10791', 'Rp85.900,00', '2025-09-09', 'PT Sumber Elektronik'),
    (45, 'TK10070 ', '306900', '30/09/2025', 'CV Mekar Abadi'),
    (46, ' tk-10217', 'Rp234.900,00', '09/09/2025', 'CV Mekar Abadi'),
    (47, ' tk-10609', 'Rp 32.900', '05/09/2025', ' pt sumber elektronik'),
    (48, 'tk-10728', 'Rp114.900,00', '04/09/2025', ' pt sumber elektronik'),
    (49, 'tk-10574', '155900', '10/10/2025', 'CV Mekar Abadi'),
    (50, 'TK-10182', 'Rp 284.900', '2025-09-18', ' pt sumber elektronik'),
    (51, 'TK-99000', 'Rp 49.900', '2025-09-15', ' pt sumber elektronik'),
    (52, 'TK-99013', 'Rp74.900,00', '2025-09-15', 'PT Sumber Elektronik'),
    (53, 'TK-99026', '99.900', '2025-09-15', 'PT Sumber Elektronik'),
    (54, 'TK-99039', '124.900', '2025-09-15', ' pt sumber elektronik'),
    (55, ' tk-10364', '139,900', '30/09/2025', ' pt sumber elektronik'),
    (56, ' tk-10966', '132,900', '2025-09-04', 'CV Mekar Abadi'),
    (57, ' tk-11043', '55.900', '11/10/2025', 'PT Rumah Sejahtera'),
    (58, 'TK10525 ', '33900', '26/09/2025', 'CV MEKAR ABADI '),
    (59, ' tk-10231', 'Rp141.900,00', '2025-09-30', ' pt sumber elektronik'),
    (60, 'TK10266 ', 'Rp59.900,00', '2025-09-08', 'CV MEKAR ABADI '),
    (61, 'TK-10791', 'Rp85.900,00', '2025-09-09', 'PT Rumah Sejahtera'),
]
`;

// fungsi bantu yang sudah jadi untuk soal validasi
const FUNGSI_BANTU = `import datetime as dt

def bersihkan_sku(teks):
    rapi = teks.strip().upper().replace("-", "")
    return "TK-" + rapi[2:]

def bersihkan_harga(teks):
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

def baca_tanggal(teks):
    if "/" in teks:
        return dt.datetime.strptime(teks, "%d/%m/%Y").date()
    return dt.date.fromisoformat(teks)
`;

export const drills = [
    { id: "py-03-01", kind: "choice", prompt: "Apa yang tercetak oleh kode ini?<pre>def cetak_total(a, b):\n    print(a + b)\n\nhasil = cetak_total(2, 3)\nprint(hasil)</pre>",
      options: ["5 lalu 5", "5 lalu None", "None saja", "Error, karena tidak ada return"], answer: 1,
      why: "cetak_total mencetak 5, tetapi tidak punya return, sehingga nilai kembaliannya None. print(hasil) mencetak None.",
      hint: "Bedakan apa yang dicetak dengan apa yang dikembalikan." },
    { id: "py-03-02", kind: "choice", prompt: "Kamu memanggil <code>int(teks)</code> untuk teks harga dari pemasok, dan ingin menangani teks yang bukan angka. Mana yang paling tepat?",
      options: ["<code>except:</code> tanpa jenis, supaya semua error tertangkap", "<code>except ValueError:</code>", "<code>finally:</code> saja, tanpa except", "Tidak perlu ditangani; biarkan program berhenti diam-diam"], answer: 1,
      why: "int() menghasilkan ValueError untuk teks yang bukan bilangan bulat. except tanpa jenis juga menangkap error lain, misalnya salah ketik nama variabel, sehingga bug ikut tersembunyi. finally tidak menangani error; error tetap muncul setelah finally selesai.",
      hint: "Tangkap hanya jenis error yang memang kamu perkirakan." },
    { id: "py-03-03", kind: "py", prompt: "Buat fungsi <code>bersihkan_sku(teks)</code> yang merapikan kode produk pemasok menjadi bentuk <code>TK-12345</code>: buang spasi di awal dan akhir, ubah ke huruf besar, buang semua tanda minus, lalu gabungkan <code>\"TK-\"</code> dengan angka sesudah dua huruf pertama. Pemeriksa akan memanggil fungsimu untuk <code>' tk-10931'</code>, <code>'TK10812 '</code>, dan <code>'TK-10553'</code>, lalu mencetak hasilnya, satu per baris.",
      start: "def bersihkan_sku(teks):\n    rapi = teks.strip()\n    return rapi\n",
      solution: "def bersihkan_sku(teks):\n    rapi = teks.strip().upper().replace(\"-\", \"\")\n    return \"TK-\" + rapi[2:]\n",
      check: "print(bersihkan_sku(' tk-10931'))\nprint(bersihkan_sku('TK10812 '))\nprint(bersihkan_sku('TK-10553'))",
      why: "strip() membuang spasi, upper() menyeragamkan huruf, replace(\"-\", \"\") membuang tanda minus sehingga semua bentuk menjadi TK12345. rapi[2:] mengambil angkanya, lalu digabung dengan \"TK-\".",
      hint: "Sambung method dengan titik: teks.strip().upper().replace(...). Lalu \"TK-\" + rapi[2:]." },
    { id: "py-03-04", kind: "py", prompt: "Buat fungsi <code>ringkas_harga(daftar)</code> yang mengembalikan tiga nilai sekaligus: jumlah elemen, harga termurah, dan harga termahal, dalam urutan itu. Pemeriksa akan menjalankan <code>n, lo, hi = ringkas_harga([63900, 229900, 13900])</code> lalu <code>print(n, lo, hi)</code>, kemudian <code>print(ringkas_harga([5000]))</code>. Keluaran yang diharapkan: <code>3 13900 229900</code> lalu <code>(1, 5000, 5000)</code>.",
      start: "def ringkas_harga(daftar):\n    print(len(daftar), min(daftar), max(daftar))\n",
      solution: "def ringkas_harga(daftar):\n    return len(daftar), min(daftar), max(daftar)\n",
      check: "n, lo, hi = ringkas_harga([63900, 229900, 13900])\nprint(n, lo, hi)\nprint(ringkas_harga([5000]))",
      why: "return dengan beberapa nilai yang dipisah koma mengembalikan satu tuple. Tuple itu bisa dibongkar ke tiga variabel, atau dicetak utuh dengan tanda kurung.",
      hint: "Ganti print dengan return. Nilai dipisah koma." },
    { id: "py-03-05", kind: "py", prompt: "Variabel <code>harga_baru</code> berisi pasangan (kode produk, harga) dari enam baris <code>raw.supplier_price_upload</code> yang sudah dirapikan. Urutkan dari harga termahal dengan <code>sorted</code> dan <code>lambda</code>, lalu cetak 3 teratas, satu per baris, dengan format <code>kode harga</code> (dipisah satu spasi), misalnya <code>TK-10056 510900</code>.",
      start: "harga_baru = [(\"TK-10931\", 63900), (\"TK-10812\", 229900), (\"TK-10098\", 370900), (\"TK-10357\", 192900), (\"TK-10392\", 343900), (\"TK-10056\", 510900)]\n\nurut = sorted(harga_baru)\nfor sku, harga in urut[:3]:\n    print(sku, harga)\n",
      solution: "harga_baru = [(\"TK-10931\", 63900), (\"TK-10812\", 229900), (\"TK-10098\", 370900), (\"TK-10357\", 192900), (\"TK-10392\", 343900), (\"TK-10056\", 510900)]\n\nurut = sorted(harga_baru, key=lambda baris: baris[1], reverse=True)\nfor sku, harga in urut[:3]:\n    print(sku, harga)\n",
      why: "Tanpa key, sorted mengurutkan menurut kode produk. key=lambda baris: baris[1] memakai harga sebagai dasar urutan, dan reverse=True membuatnya dari besar ke kecil. urut[:3] mengambil tiga elemen pertama.",
      hint: "sorted(harga_baru, key=lambda baris: ..., reverse=True)" },
    { id: "py-03-06", kind: "py", prompt: "Dari <code>teks_harga = [\"63900\", \"\", \"229900\", \"13900\", \"\"]</code>, cetak tiga baris: (1) list angka (int) dari teks yang tidak kosong, memakai <code>filter</code> lalu <code>map</code>; (2) hasil <code>any</code>: apakah ada teks kosong; (3) hasil <code>all</code>: apakah semua angka di baris 1 lebih besar dari 10000. Keluaran: <code>[63900, 229900, 13900]</code>, <code>True</code>, <code>True</code>.",
      start: "teks_harga = [\"63900\", \"\", \"229900\", \"13900\", \"\"]\n",
      solution: "teks_harga = [\"63900\", \"\", \"229900\", \"13900\", \"\"]\nangka = list(map(int, filter(lambda t: t != \"\", teks_harga)))\nprint(angka)\nprint(any([t == \"\" for t in teks_harga]))\nprint(all([h > 10000 for h in angka]))\n",
      why: "filter membuang teks kosong, map(int, ...) mengubah sisanya ke int, dan list(...) membuat hasilnya bisa dicetak. any bernilai True kalau minimal satu elemen benar; all bernilai True kalau semuanya benar.",
      hint: "Bungkus dari dalam ke luar: list(map(int, filter(lambda t: ..., teks_harga)))." },
    { id: "py-03-07", kind: "py", prompt: "Pakai <code>import datetime as dt</code>. Anggap hari ini <code>dt.date(2025, 10, 31)</code>. Cetak tiga baris: (1) awal bulan hari ini, (2) tanggal 7 hari sebelum hari ini, (3) hari ini dalam format teks <code>31/10/2025</code> memakai <code>strftime</code>. Keluaran: <code>2025-10-01</code>, <code>2025-10-24</code>, <code>31/10/2025</code>.",
      start: "import datetime as dt\n\nhari_ini = dt.date(2025, 10, 31)\n",
      solution: "import datetime as dt\n\nhari_ini = dt.date(2025, 10, 31)\nprint(hari_ini.replace(day=1))\nprint(hari_ini - dt.timedelta(days=7))\nprint(hari_ini.strftime(\"%d/%m/%Y\"))\n",
      why: "replace(day=1) setara dengan DATE_TRUNC('month', ...) untuk tanggal. Mengurangi timedelta(days=7) setara dengan - interval '7 days'. strftime(\"%d/%m/%Y\") setara dengan TO_CHAR(..., 'DD/MM/YYYY').",
      hint: "replace(day=1), dt.timedelta(days=7), dan strftime(\"%d/%m/%Y\")." },
    { id: "py-03-08", kind: "py", prompt: "Kolom <code>effective_date_text</code> di <code>raw.supplier_price_upload</code> memakai dua format: <code>DD/MM/YYYY</code> dan <code>YYYY-MM-DD</code>. Buat fungsi <code>baca_tanggal(teks)</code> yang mengembalikan nilai <code>date</code> untuk kedua format. Pemeriksa akan mencetak <code>baca_tanggal('29/09/2025')</code>, <code>baca_tanggal('2025-09-16')</code>, dan nama jenis hasilnya, satu per baris. Keluaran: <code>2025-09-29</code>, <code>2025-09-16</code>, <code>date</code>.",
      start: "import datetime as dt\n\ndef baca_tanggal(teks):\n    return dt.date.fromisoformat(teks)\n",
      solution: "import datetime as dt\n\ndef baca_tanggal(teks):\n    if \"/\" in teks:\n        return dt.datetime.strptime(teks, \"%d/%m/%Y\").date()\n    return dt.date.fromisoformat(teks)\n",
      check: "print(baca_tanggal('29/09/2025'))\nprint(baca_tanggal('2025-09-16'))\nprint(type(baca_tanggal('01/09/2025')).__name__)",
      why: "Teks yang mengandung '/' dibaca dengan strptime dan format %d/%m/%Y. strptime menghasilkan datetime, jadi .date() membuang jamnya. Teks ISO dibaca dengan date.fromisoformat.",
      hint: "if \"/\" in teks: pakai strptime(..., \"%d/%m/%Y\").date(); selain itu fromisoformat." },
    { id: "py-03-09", kind: "py", level: "menengah", prompt: "Buat fungsi <code>bersihkan_harga(teks)</code> yang mengembalikan harga sebagai int. Aturannya: (1) buang spasi di awal dan akhir; (2) kalau hasilnya kosong, <code>raise ValueError(\"harga kosong\")</code>; (3) kalau berakhiran <code>,00</code>, buang tiga karakter terakhir; (4) buang <code>Rp</code>, spasi, titik, dan koma; (5) ubah ke int; kalau gagal, <code>raise ValueError</code> dengan pesan <code>harga tidak bisa dibaca: </code> diikuti teks aslinya. Pemeriksa akan mencetak hasil untuk <code>'Rp 63.900'</code>, <code>'Rp141.900,00'</code>, dan <code>'34,900'</code>, lalu pesan error untuk <code>''</code> dan <code>'Rp 12.9OO'</code> (contoh salah ketik buatan). Keluaran: <code>63900</code>, <code>141900</code>, <code>34900</code>, <code>harga kosong</code>, <code>harga tidak bisa dibaca: Rp 12.9OO</code>.",
      start: "def bersihkan_harga(teks):\n    t = teks.strip()\n    # lanjutkan di sini\n    return int(t)\n",
      solution: "def bersihkan_harga(teks):\n    t = teks.strip()\n    if t == \"\":\n        raise ValueError(\"harga kosong\")\n    if t.endswith(\",00\"):\n        t = t[:-3]\n    t = t.replace(\"Rp\", \"\").replace(\" \", \"\").replace(\".\", \"\").replace(\",\", \"\")\n    try:\n        return int(t)\n    except ValueError:\n        raise ValueError(f\"harga tidak bisa dibaca: {teks}\")\n",
      check: "print(bersihkan_harga('Rp 63.900'))\nprint(bersihkan_harga('Rp141.900,00'))\nprint(bersihkan_harga('34,900'))\nfor t in ['', 'Rp 12.9OO']:\n    try:\n        bersihkan_harga(t)\n    except ValueError as err:\n        print(err)",
      why: "',00' harus dibuang sebelum koma dihapus; kalau tidak, '141.900,00' menjadi 14190000. Pesan error yang menyebut teks aslinya memudahkan orang lain mencari baris yang salah.",
      hint: "Urutannya penting: cek kosong, buang ',00', baru replace satu per satu. Bungkus int(t) dengan try/except ValueError." },
    { id: "py-03-10", kind: "py", level: "menengah", setup: UPLOAD + "\n" + FUNGSI_BANTU,
      prompt: "Variabel <code>upload</code> sudah berisi 61 baris <code>raw.supplier_price_upload</code> sebagai list tuple <code>(row_no, sku_text, price_text, effective_date_text, supplier)</code>, misalnya <code>(1, ' tk-10931', 'Rp 63.900', '29/09/2025', 'CV Mekar Abadi')</code>. Fungsi <code>bersihkan_sku</code>, <code>bersihkan_harga</code>, dan <code>baca_tanggal</code> dari bab ini juga sudah tersedia; <code>bersihkan_harga</code> menghasilkan <code>ValueError</code> untuk harga yang tidak bisa dibaca. Proses setiap baris dengan ketiga fungsi itu. Kumpulkan baris yang gagal (nomor baris dan pesan error), jangan berhenti di baris gagal pertama. Cetak <code>lolos: X, gagal: Y</code>, lalu untuk setiap baris gagal cetak <code>baris N: pesan</code>.",
      start: "bersih, gagal = [], []\nfor baris in upload:\n    no, sku, harga, tanggal, pemasok = baris\n    bersih.append((no, bersihkan_sku(sku), bersihkan_harga(harga), baca_tanggal(tanggal)))\nprint(f\"lolos: {len(bersih)}, gagal: {len(gagal)}\")\n",
      solution: "bersih, gagal = [], []\nfor baris in upload:\n    no, sku, harga, tanggal, pemasok = baris\n    try:\n        bersih.append((no, bersihkan_sku(sku), bersihkan_harga(harga), baca_tanggal(tanggal)))\n    except ValueError as err:\n        gagal.append((no, str(err)))\nprint(f\"lolos: {len(bersih)}, gagal: {len(gagal)}\")\nfor no, pesan in gagal:\n    print(f\"baris {no}: {pesan}\")\n",
      why: "Kode awal berhenti di baris 2 karena harganya kosong. Dengan try/except di dalam for, baris gagal dicatat lalu perulangan lanjut. Hasilnya 60 baris lolos dan 1 baris gagal (baris 2: harga kosong).",
      hint: "Letakkan try di dalam for, bukan di luar. Di except, tambahkan (no, str(err)) ke gagal." },
    { id: "py-03-11", kind: "py", prompt: "Pakai <code>import random</code>. Panggil <code>random.seed(2025)</code>, lalu pilih 5 nomor baris dari 1 sampai 61 dengan <code>random.sample(range(1, 62), 5)</code> dan simpan ke variabel <code>contoh</code>. Cetak <code>contoh</code>, lalu cetak <code>sorted(contoh)</code>. Jangan memanggil fungsi random lain di antaranya.",
      start: "import random\n\ncontoh = random.sample(range(1, 62), 5)\nprint(contoh)\nprint(sorted(contoh))\n",
      solution: "import random\n\nrandom.seed(2025)\ncontoh = random.sample(range(1, 62), 5)\nprint(contoh)\nprint(sorted(contoh))\n",
      why: "Dengan seed yang sama, random.sample memberi pilihan yang sama setiap kali dijalankan di versi Python yang sama. Tanpa seed, pilihannya berubah setiap kali kode dijalankan.",
      hint: "random.seed(2025) harus dipanggil sebelum random.sample." },
    { id: "py-03-12", kind: "number", prompt: "Di <code>raw.supplier_price_upload</code>, tanggal berlaku paling awal adalah 1 September 2025 dan paling akhir 11 Oktober 2025. Berapa hari jaraknya (tanggal akhir dikurangi tanggal awal)? Hitung dengan <code>datetime</code>.",
      answerPy: "import datetime as dt\nprint((dt.date(2025, 10, 11) - dt.date(2025, 9, 1)).days)",
      why: "Tanggal dikurangi tanggal menghasilkan timedelta; .days berisi jumlah harinya: (dt.date(2025, 10, 11) - dt.date(2025, 9, 1)).days = 40.",
      hint: "(tanggal_akhir - tanggal_awal).days" },
    { id: "py-03-13", kind: "choice", level: "wawancara", prompt: "Apa yang tercetak oleh kode ini?<pre>def catat(no_baris, daftar=[]):\n    daftar.append(no_baris)\n    return daftar\n\nprint(catat(2))\nprint(catat(8))</pre>",
      options: ["[2] lalu [8]", "[2] lalu [2, 8]", "[2, 8] lalu [2, 8]", "Error, karena daftar tidak boleh diubah"], answer: 1,
      why: "Nilai bawaan dibuat sekali saat def dijalankan, lalu dipakai bersama oleh semua panggilan. Panggilan kedua menambah 8 ke list yang sama. Perbaikannya: daftar=None, lalu di dalam fungsi if daftar is None: daftar = [].",
      hint: "Kapan list [] di nilai bawaan dibuat: setiap panggilan, atau sekali saja?" },
    { id: "py-03-14", kind: "explain", level: "wawancara", prompt: "Rekan kerjamu memvalidasi data di pipeline produksi dengan <code>assert harga &gt; 0, \"harga harus positif\"</code>. Jelaskan risikonya dan apa yang sebaiknya dipakai.",
      model: "assert ditujukan untuk pemeriksaan saat mengembangkan kode. Kalau Python dijalankan dengan pilihan -O, semua assert dibuang, sehingga harga nol atau negatif lolos tanpa pemberitahuan. Untuk validasi data, tulis if harga <= 0: raise ValueError(f\"harga harus positif: {harga}\"). Cara ini selalu berjalan, jenis error-nya jelas, dan pesannya memuat nilai yang salah. Pemanggil juga bisa menangkap ValueError untuk mengumpulkan baris yang gagal.",
      hint: "Apa yang terjadi pada assert kalau Python dijalankan dengan -O?" },
    { id: "py-03-15", kind: "explain", prompt: "Kenapa saat memvalidasi berkas pemasok lebih baik mengumpulkan semua baris yang gagal daripada menghentikan program di baris gagal pertama? Dan kenapa aturan pembersihan sebaiknya dipecah menjadi fungsi kecil?",
      model: "Kalau program berhenti di baris gagal pertama, kita hanya tahu satu masalah, lalu harus memperbaiki dan menjalankan ulang berkali-kali. Dengan mengumpulkan baris gagal beserta pesannya, satu kali jalan sudah memberi daftar lengkap yang bisa dikirim ke pemasok, sementara baris yang benar tetap diproses. Fungsi kecil yang murni (misalnya bersihkan_harga, baca_tanggal) bisa dicoba sendiri dengan beberapa contoh nilai, mudah dibaca, dan kalau format pemasok berubah cukup satu fungsi yang diperbaiki.",
      hint: "Pikirkan berapa kali program harus dijalankan ulang, dan apa yang perlu diubah kalau formatnya berubah." },
  { id: "py-03-16", kind: "py", prompt: "Perbaiki fungsi ini supaya setiap panggilan tanpa <code>daftar</code> mulai dari list kosong. Keluarannya <code>[1]</code> lalu <code>[2]</code>.", start: "def catat(x, daftar=[]):\n    daftar.append(x)\n    return daftar\n\nprint(catat(1))\nprint(catat(2))\n", solution: `def catat(x, daftar=None):
    if daftar is None:
        daftar = []
    daftar.append(x)
    return daftar

print(catat(1))
print(catat(2))`, why: "Nilai bawaan dibuat sekali saat <code>def</code>. Dengan <code>None</code>, list baru dibuat di setiap panggilan.", hint: "Jadikan None sebagai tanda belum diisi." },
  { id: "py-03-17", kind: "py", prompt: "Buat fungsi <code>jumlahkan(*angka)</code> yang mengembalikan totalnya. Cetak <code>jumlahkan(63900, 34900)</code> lalu <code>jumlahkan()</code>: <code>98800</code> dan <code>0</code>.", start: "def jumlahkan(*angka):\n", solution: `def jumlahkan(*angka):
    return sum(angka)

print(jumlahkan(63900, 34900))
print(jumlahkan())`, why: "<code>angka</code> menjadi tuple; <code>sum()</code> atas tuple kosong memberi 0.", hint: "Kumpulan argumennya sudah berupa tuple." },
  { id: "py-03-18", kind: "choice", level: "wawancara", prompt: "<code>opsi = {\"qty\": 2}</code>. Bagaimana meneruskannya sebagai argumen bernama ke <code>f</code>?", options: ["<code>f(opsi)</code>", "<code>f(*opsi)</code>", "<code>f(**opsi)</code>"], answer: 2, why: "<code>**</code> membongkar dict menjadi argumen bernama. <code>*</code> hanya memberi kuncinya sebagai argumen posisi.", hint: "Satu bintang untuk list, dua untuk dict." },
  { id: "py-03-19", kind: "choice", prompt: "Kenapa <code>n = n + 1</code> di dalam fungsi memberi <code>UnboundLocalError</code> saat <code>n</code> hanya ada di luar?", options: ["n dianggap lokal tetapi belum diisi", "Variabel luar tidak bisa dibaca", "Angka tidak bisa ditambah di dalam fungsi"], answer: 0, why: "Penugasan di dalam fungsi membuat n lokal di seluruh isi fungsi, sehingga sisi kanan membaca nama kosong.", hint: "Lihat aturan LEGB." },
  { id: "py-03-20", kind: "py", prompt: "Ubah <code>tambah</code> supaya menerima jumlah lama dan mengembalikan yang baru, tanpa <code>global</code>. Cetak <code>2</code> setelah dua panggilan.", start: "n = 0\n\ndef tambah(jumlah):\n    pass\n", solution: `n = 0

def tambah(jumlah):
    return jumlah + 1

n = tambah(n)
n = tambah(n)
print(n)`, why: "Nilai masuk lewat parameter dan keluar lewat return, jadi tidak ada perubahan tersembunyi.", hint: "Simpan hasil panggilan ke n." },
  { id: "py-03-21", kind: "py", prompt: "Tambahkan docstring <code>Hitung ongkir.</code> ke fungsi <code>ongkir</code>, lalu cetak <code>__doc__</code>-nya.", start: "def ongkir():\n    return 9000\n", solution: `def ongkir():
    """Hitung ongkir."""
    return 9000

print(ongkir.__doc__)`, why: "Docstring harus baris pertama di dalam fungsi.", hint: "Tiga tanda kutip, tepat di bawah baris def." },
  { id: "py-03-22", kind: "py", prompt: "Baca <code>\"21-09-2024 17.41\"</code> menjadi datetime, lalu cetak dalam bentuk <code>2024-09-21 17:41:00</code>.", start: "import datetime as dt\nteks = \"21-09-2024 17.41\"\n", solution: `import datetime as dt
teks = "21-09-2024 17.41"
print(dt.datetime.strptime(teks, "%d-%m-%Y %H.%M"))`, why: "Format harus cocok dengan tanda baca teks: tanda hubung, spasi, dan titik.", hint: "%d, %m, %Y, %H, %M." },
  { id: "py-03-23", kind: "choice", prompt: "Format mana yang menulis <code>16/09/25</code> dari tanggal 16 September 2025?", options: ["<code>%d/%m/%Y</code>", "<code>%m/%d/%y</code>", "<code>%d/%m/%y</code>"], answer: 2, why: "<code>%y</code> huruf kecil memberi tahun dua angka, dan urutannya hari lalu bulan.", hint: "Perhatikan huruf besar-kecil pada y." },
  { id: "py-03-24", kind: "py", prompt: "Cetak waktu <code>2025-10-31 14:00</code> WIB (selisih +7) dalam UTC. Keluarannya <code>2025-10-31 07:00:00+00:00</code>.", start: "import datetime as dt\n", solution: `import datetime as dt
wib = dt.timezone(dt.timedelta(hours=7))
waktu = dt.datetime(2025, 10, 31, 14, 0, tzinfo=wib)
print(waktu.astimezone(dt.timezone.utc))`, why: "<code>.astimezone()</code> mengubah jam ke zona tujuan untuk saat yang sama.", hint: "Buat zona +7 dengan timedelta, lalu astimezone." },
  { id: "py-03-25", kind: "py", prompt: "Buat error <code>StokKurang</code>, lalu munculkan di <code>ambil()</code> kalau <code>minta</code> lebih besar dari <code>stok</code> dengan pesan <code>stok kurang</code>. Tangkap dan cetak pesannya.", start: "stok = 3\nminta = 5\n", solution: `stok = 3
minta = 5

class StokKurang(Exception):
    pass

def ambil(stok, minta):
    if minta > stok:
        raise StokKurang("stok kurang")
    return stok - minta

try:
    ambil(stok, minta)
except StokKurang as err:
    print(err)`, why: "Jenis error sendiri hanya menangkap kejadian yang dimaksud.", hint: "class StokKurang(Exception): pass" },
  { id: "py-03-26", kind: "choice", level: "wawancara", prompt: "Kenapa <code>except Exception: pass</code> di dalam pipeline berbahaya?", options: ["Error hilang diam-diam dan data tampak beres", "Python menolak menjalankannya", "Programnya jadi lebih lambat"], answer: 0, why: "Semua error biasa ditelan, termasuk bug. Catat lalu teruskan, atau tangkap jenis yang spesifik.", hint: "Apa yang terlihat oleh orang yang menjalankan?" },
];
