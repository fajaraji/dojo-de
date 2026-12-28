// Soal bab py-04. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
    { id: "py-04-01", kind: "choice", prompt: "Berkas <code>/kerja/log.txt</code> sudah berisi 500 baris. Kamu menjalankan <code>with open(\"/kerja/log.txt\", \"w\", encoding=\"utf-8\") as f: f.write(\"baru\\n\")</code>. Apa isi berkas sesudahnya?",
      options: ["500 baris lama ditambah baris \"baru\" di akhir", "Hanya satu baris: \"baru\"", "Error, karena berkas sudah ada", "500 baris lama, karena berkas yang sudah ada tidak bisa ditulis ulang"], answer: 1,
      why: "Mode <code>\"w\"</code> menghapus isi berkas lebih dulu, baru menulis. Untuk menambah di akhir, pakai mode <code>\"a\"</code>.",
      hint: "Lihat tabel mode berkas: apa yang terjadi pada berkas yang sudah ada?" },
    { id: "py-04-02", kind: "choice", prompt: "Kamu membaca <code>/data/app/orders.csv</code> dengan <code>csv.DictReader</code>. Pesanan 100001 tidak memakai voucher (NULL di database). Apa nilai <code>baris[\"voucher_code\"]</code> untuk pesanan itu?",
      options: ["None", "'' (teks kosong)", "0", "'NULL'"], answer: 1,
      why: "Di CSV, NULL ditulis sebagai sel kosong, dan modul <code>csv</code> membaca sel kosong sebagai teks kosong <code>''</code>. Modul ini tidak mengubah tipe apa pun, jadi tidak ada None. Ubah sendiri dengan <code>baris[\"voucher_code\"] or None</code> kalau perlu.",
      hint: "Modul csv selalu mengembalikan teks." },
    { id: "py-04-03", kind: "choice", prompt: "Rekanmu menulis <code>open(\"data.csv\")</code> tanpa argumen encoding. Di laptopnya (Linux) berkas UTF-8 terbaca benar, tetapi di laptop Windows dengan Python 3.14 muncul huruf rusak. Kenapa?",
      options: ["Windows tidak bisa membaca berkas UTF-8", "Python memakai encoding bawaan Windows, bukan UTF-8", "Berkas CSV harus selalu dibuka dengan mode \"rb\"", "open() hanya bisa membaca berkas ASCII"], answer: 1,
      why: "Encoding bawaan <code>open()</code> di Python 3.14 bergantung pada sistem. Di Windows, itu ANSI code page, misalnya cp1252. Mulai Python 3.15 bawaannya UTF-8, tetapi dokumentasi Python menyarankan selalu menulis <code>encoding=\"utf-8\"</code> supaya hasilnya sama di semua versi.",
      hint: "Encoding apa yang dipakai open() kalau argumennya tidak ditulis?" },
    { id: "py-04-04", kind: "py", prompt: "Baca <code>/data/app/customers.csv</code> baris demi baris dengan <code>for</code> (tanpa modul csv), lalu cetak jumlah pelanggan, yaitu jumlah baris dikurangi 1 baris header. Cetak satu angka saja.",
      start: `jumlah = 0
with open("/data/app/customers.csv", encoding="utf-8") as f:
    pass
print(jumlah)`,
      solution: `jumlah = 0
with open("/data/app/customers.csv", encoding="utf-8") as f:
    for baris in f:
        jumlah = jumlah + 1
print(jumlah - 1)`,
      why: "Mengulang objek berkas memberi satu baris per putaran. Berkas punya 1.501 baris: 1 header dan 1.500 pelanggan, sama dengan <code>select count(*) from app.customers</code>.",
      hint: "Ganti <code>pass</code> dengan perulangan <code>for baris in f:</code> yang menambah penghitung, lalu kurangi 1 saat mencetak." },
    { id: "py-04-05", kind: "py", prompt: "Dengan <code>csv.DictReader</code>, hitung jumlah pesanan per <code>channel</code> di <code>/data/app/orders.csv</code>. Cetak satu baris per channel, diurutkan menurut nama channel (abjad), dengan format <code>channel jumlah</code>, misalnya <code>web 1234</code>.",
      start: `import csv

jumlah = {}
with open("/data/app/orders.csv", encoding="utf-8", newline="") as f:
    for baris in csv.DictReader(f):
        pass
`,
      solution: `import csv

jumlah = {}
with open("/data/app/orders.csv", encoding="utf-8", newline="") as f:
    for baris in csv.DictReader(f):
        jumlah[baris["channel"]] = jumlah.get(baris["channel"], 0) + 1
for channel in sorted(jumlah):
    print(channel, jumlah[channel])`,
      why: "Polanya sama dengan hitungan per status: <code>.get(kunci, 0) + 1</code>. Hasilnya android 5426, ios 2361, web 4220, sama dengan <code>select channel, count(*) from app.orders group by channel order by channel</code>.",
      hint: "<code>sorted(jumlah)</code> mengurutkan kunci dict." },
    { id: "py-04-06", kind: "py", prompt: "Hitung total <code>shipping_fee</code> untuk pesanan berstatus <code>completed</code> di <code>/data/app/orders.csv</code>. Cetak satu bilangan bulat tanpa pemisah ribuan.",
      start: `import csv

total = 0
with open("/data/app/orders.csv", encoding="utf-8", newline="") as f:
    for baris in csv.DictReader(f):
        if baris["status"] == "completed":
            total = total + baris["shipping_fee"]
print(total)`,
      solution: `import csv

total = 0
with open("/data/app/orders.csv", encoding="utf-8", newline="") as f:
    for baris in csv.DictReader(f):
        if baris["status"] == "completed":
            total = total + int(baris["shipping_fee"])
print(total)`,
      why: "Nilai dari CSV selalu teks. <code>0 + \"15000\"</code> membuat TypeError, jadi ubah dulu dengan <code>int()</code>. Hasilnya 137129000, sama dengan <code>select sum(shipping_fee) from app.orders where status = 'completed'</code>.",
      hint: "Jalankan kode awalnya dan baca pesan errornya." },
    { id: "py-04-07", kind: "py", prompt: "Kolom <code>is_active</code> di <code>/data/app/products.csv</code> berisi teks <code>true</code> atau <code>false</code>. Hitung produk yang masih aktif, lalu cetak satu angka. Hati-hati: <code>bool(\"false\")</code> bernilai True.",
      start: `import csv

aktif = 0
with open("/data/app/products.csv", encoding="utf-8", newline="") as f:
    for p in csv.DictReader(f):
        if bool(p["is_active"]):
            aktif = aktif + 1
print(aktif)`,
      solution: `import csv

aktif = 0
with open("/data/app/products.csv", encoding="utf-8", newline="") as f:
    for p in csv.DictReader(f):
        if p["is_active"] == "true":
            aktif = aktif + 1
print(aktif)`,
      why: "<code>bool()</code> pada teks hanya memeriksa apakah teks kosong. Teks \"false\" tidak kosong, jadi True, dan kode awal menghitung semua 150 produk. Bandingkan teksnya langsung. Hasilnya 141, sama dengan <code>select count(*) from app.products where is_active</code>.",
      hint: "Bandingkan isi teksnya dengan <code>==</code>." },
    { id: "py-04-08", kind: "py", prompt: "Baca <code>/data/app/cities.csv</code>, lalu tulis kota yang <code>island</code>-nya <code>Sulawesi</code> ke <code>/kerja/kota_sulawesi.csv</code> dengan <code>csv.DictWriter</code>. Kolomnya <code>city_id,city_name</code> (dengan header), urut seperti di berkas asal. Kode pemeriksa akan mencetak isi berkasmu; kodemu tidak perlu mencetak apa pun.",
      setup: `from pathlib import Path
Path("/kerja/kota_sulawesi.csv").unlink(missing_ok=True)`,
      start: `import csv

with open("/data/app/cities.csv", encoding="utf-8", newline="") as f:
    kota = [k for k in csv.DictReader(f) if k["island"] == "Sulawesi"]
`,
      solution: `import csv

with open("/data/app/cities.csv", encoding="utf-8", newline="") as f:
    kota = [k for k in csv.DictReader(f) if k["island"] == "Sulawesi"]

with open("/kerja/kota_sulawesi.csv", "w", encoding="utf-8", newline="") as f:
    penulis = csv.DictWriter(f, fieldnames=["city_id", "city_name"], extrasaction="ignore")
    penulis.writeheader()
    for k in kota:
        penulis.writerow(k)`,
      check: `with open("/kerja/kota_sulawesi.csv", encoding="utf-8", newline="") as f:
    print(f.read().strip())`,
      why: "Dict dari DictReader berisi kolom <code>province</code> dan <code>island</code> juga. DictWriter bawaannya menolak kunci yang tidak ada di <code>fieldnames</code> dengan ValueError; <code>extrasaction=\"ignore\"</code> membuat kunci lebih itu diabaikan. Cara lain: buat dict baru berisi dua kunci saja. Isinya 21 Makassar dan 22 Manado.",
      hint: "Buka berkas tujuan dengan mode \"w\" dan <code>newline=\"\"</code>, panggil <code>writeheader()</code>, lalu <code>writerow</code> untuk setiap kota." },
    { id: "py-04-09", kind: "py", prompt: "Variabel <code>respons</code> berisi teks JSON seperti yang dikirim API untuk pesanan 100002. Ubah menjadi dict, lalu cetak dalam satu baris: jumlah barang di <code>items</code> dan total <code>qty * unit_price - discount</code> semua barang, dipisah spasi. Contoh format: <code>3 415500</code>.",
      setup: `respons = '{"order_id": 100002, "status": "completed", "voucher_code": "HEMAT10", "items": [{"line_no": 1, "product_id": 74, "qty": 1, "unit_price": 31900, "discount": 3200}, {"line_no": 2, "product_id": 82, "qty": 1, "unit_price": 160900, "discount": 16100}, {"line_no": 3, "product_id": 26, "qty": 1, "unit_price": 268900, "discount": 26900}]}'`,
      start: `import json

data = respons
print(len(data["items"]))`,
      solution: `import json

data = json.loads(respons)
total = sum(b["qty"] * b["unit_price"] - b["discount"] for b in data["items"])
print(len(data["items"]), total)`,
      why: "<code>respons</code> masih teks; <code>json.loads</code> mengubahnya menjadi dict, dan <code>items</code> menjadi list berisi dict. Angka di JSON langsung menjadi int, jadi tidak perlu <code>int()</code>. Hasilnya 3 415500, sama dengan total baris pesanan 100002 di <code>app.order_items</code>.",
      hint: "Pakai <code>json.loads</code>, lalu ulangi <code>data[\"items\"]</code>." },
    { id: "py-04-10", kind: "py", prompt: "Cetak dict <code>{\"pemasok\": \"CV Mekar Abadi\", \"harga\": 63900, \"catatan\": \"dicek ✓\"}</code> sebagai teks JSON dengan indentasi 2 spasi, dan tanda ✓ ditulis apa adanya (bukan kode <code>\\u2713</code>).",
      start: `import json

data = {"pemasok": "CV Mekar Abadi", "harga": 63900, "catatan": "dicek ✓"}
print(json.dumps(data))`,
      solution: `import json

data = {"pemasok": "CV Mekar Abadi", "harga": 63900, "catatan": "dicek ✓"}
print(json.dumps(data, indent=2, ensure_ascii=False))`,
      why: "<code>indent=2</code> memberi satu kunci per baris dengan jorok 2 spasi. Tanpa <code>ensure_ascii=False</code>, karakter non-ASCII ditulis sebagai kode <code>\\u2713</code>.",
      hint: "Ada dua argumen yang perlu ditambahkan ke <code>json.dumps</code>." },
    { id: "py-04-11", kind: "py", prompt: "Dari <code>/data/raw/web_events.csv</code>, tulis setiap aktivitas ber-<code>event_type</code> <code>purchase</code> ke <code>/kerja/purchase.jsonl</code> sebagai JSON Lines, dengan kunci <code>event_id</code> (int) dan <code>customer_id</code> (int). Lalu baca berkas itu baris demi baris dengan <code>json.loads</code>, dan cetak dalam satu baris: jumlah baris dan <code>event_id</code> baris pertama, dipisah spasi.",
      start: `import csv
import json

with open("/data/raw/web_events.csv", encoding="utf-8", newline="") as f_in, \\
     open("/kerja/purchase.jsonl", "w", encoding="utf-8") as f_out:
    for e in csv.DictReader(f_in):
        pass
`,
      solution: `import csv
import json

with open("/data/raw/web_events.csv", encoding="utf-8", newline="") as f_in, \\
     open("/kerja/purchase.jsonl", "w", encoding="utf-8") as f_out:
    for e in csv.DictReader(f_in):
        if e["event_type"] == "purchase":
            f_out.write(json.dumps({"event_id": int(e["event_id"]), "customer_id": int(e["customer_id"])}) + "\\n")

jumlah = 0
pertama = None
with open("/kerja/purchase.jsonl", encoding="utf-8") as f:
    for baris in f:
        objek = json.loads(baris)
        if pertama is None:
            pertama = objek["event_id"]
        jumlah = jumlah + 1
print(jumlah, pertama)`,
      why: "Setiap baris ditulis sebagai satu teks JSON diikuti <code>\\n</code>. Hasilnya 835 13: ada 835 aktivitas purchase, dan yang pertama adalah event_id 13, sama dengan <code>select count(*), min(event_id) from raw.web_events where event_type = 'purchase'</code>.",
      hint: "Tulis dengan <code>f_out.write(json.dumps(...) + \"\\n\")</code>, lalu buka lagi berkasnya untuk dibaca." },
    { id: "py-04-12", kind: "py", prompt: "Dengan <code>pathlib.Path</code> dan <code>.glob</code>, cari semua berkas <code>.csv</code> di <code>/data/app</code>. Cetak nama berkas tanpa akhiran (<code>.stem</code>) satu per baris, urut abjad, lalu di baris terakhir cetak jumlah berkasnya.",
      start: `from pathlib import Path

folder = Path("/data/app")
`,
      solution: `from pathlib import Path

folder = Path("/data/app")
berkas = sorted(folder.glob("*.csv"))
for p in berkas:
    print(p.stem)
print(len(berkas))`,
      why: "Urutan hasil <code>glob</code> tidak dijamin, jadi diurutkan dengan <code>sorted</code>. Ada 11 berkas, satu per tabel skema <code>app</code>.",
      hint: "<code>sorted(folder.glob(\"*.csv\"))</code> memberi list Path yang sudah urut." },
    { id: "py-04-13", kind: "number", prompt: "Rapikan <code>sku_text</code> di <code>/data/raw/supplier_price_upload.csv</code> dengan aturan di contoh (buang spasi, huruf besar, pastikan berawalan <code>TK-</code>). Berapa kode produk (SKU) yang benar-benar berbeda di berkas itu?",
      answerPy: `import csv

def bersihkan_sku(teks):
    sku = teks.strip().upper()
    if not sku.startswith("TK-"):
        sku = "TK-" + sku.removeprefix("TK")
    return sku

with open("/data/raw/supplier_price_upload.csv", encoding="utf-8", newline="") as f:
    print(len(set(bersihkan_sku(b["sku_text"]) for b in csv.DictReader(f))))`,
      why: "Berkas punya 61 baris, tetapi setelah dirapikan hanya ada 54 SKU berbeda. Tujuh baris adalah kiriman dobel untuk SKU yang sama, dengan harga dan tanggal yang sama; sebagian nama pemasoknya berbeda, dan pemasok mana yang benar tidak diketahui dari data. Tanpa dirapikan, <code>\" tk-10364\"</code> dan <code>\"TK-10364\"</code> akan terhitung dua SKU.",
      hint: "Masukkan SKU yang sudah dirapikan ke sebuah set, lalu hitung isinya dengan <code>len()</code>." },
    { id: "py-04-14", kind: "explain", prompt: "Rekanmu menulis <code>password = \"Rahasia123\"</code> langsung di skrip pipeline, lalu meng-commit skrip itu ke Git. Jelaskan dengan kalimatmu sendiri kenapa ini berbahaya, dan bagaimana skrip sebaiknya mendapatkan password.",
      model: "Skrip di Git bisa dibaca siapa pun yang punya akses ke repositori, dan password itu tetap tersimpan di riwayat commit walaupun barisnya dihapus kemudian. Password juga sama di semua tempat skrip dijalankan, sehingga menggantinya berarti mengubah kode. Sebaiknya password disimpan di luar kode, misalnya di variabel lingkungan, lalu dibaca dengan <code>os.environ[\"TOKOKITA_DB_PASSWORD\"]</code>. Kalau memakai berkas <code>.env</code>, berkas itu dicantumkan di <code>.gitignore</code>. Password yang sudah terlanjur di-commit harus diganti.",
      hint: "Pikirkan siapa saja yang bisa membaca isi repositori dan riwayatnya." },
    { id: "py-04-15", kind: "py", level: "wawancara", prompt: "Pertanyaan wawancara: \"Berkas CSV kiriman partner kadang punya baris rusak. Bagaimana kamu memuatnya tanpa membuat seluruh proses gagal?\" Berkas <code>/kerja/pesanan_partner.csv</code> (sudah disiapkan) punya header <code>order_id,channel,shipping_fee</code>. Baca dengan <code>csv.reader</code>. Di kode awal, <code>next(pembaca)</code> mengambil baris pertama (judul kolom) supaya tidak ikut diperiksa. Baris dianggap rusak kalau jumlah kolomnya bukan 3, atau <code>shipping_fee</code>-nya tidak bisa diubah dengan <code>int()</code>. Cetak tiga baris: <code>bagus: N</code>, <code>rusak: N</code>, lalu <code>baris rusak: </code> diikuti nomor baris yang rusak (nomornya ada di <code>pembaca.line_num</code>, baris berkas yang sedang dibaca) dipisah koma tanpa spasi, misalnya <code>baris rusak: 3,7</code>.",
      setup: `with open("/kerja/pesanan_partner.csv", "w", encoding="utf-8", newline="") as f:
    f.write("order_id,channel,shipping_fee\\n100001,web,15000\\n100002,web\\n100003,android,15000\\n100004,ios,lima belas ribu\\n100005,web,18000,extra\\n100006,android,12000\\n")`,
      start: `import csv

bagus = 0
rusak = []
with open("/kerja/pesanan_partner.csv", encoding="utf-8", newline="") as f:
    pembaca = csv.reader(f)
    header = next(pembaca)
    for kolom in pembaca:
        bagus = bagus + 1
`,
      solution: `import csv

bagus = 0
rusak = []
with open("/kerja/pesanan_partner.csv", encoding="utf-8", newline="") as f:
    pembaca = csv.reader(f)
    header = next(pembaca)
    for kolom in pembaca:
        if len(kolom) != len(header):
            rusak.append(pembaca.line_num)
            continue
        try:
            int(kolom[2])
        except ValueError:
            rusak.append(pembaca.line_num)
            continue
        bagus = bagus + 1

print("bagus:", bagus)
print("rusak:", len(rusak))
print("baris rusak: " + ",".join(str(n) for n in rusak))`,
      why: "Prinsipnya: periksa setiap baris, pisahkan yang rusak, catat nomor barisnya, lalu lanjutkan. Jangan menghentikan seluruh muatan karena satu baris, tetapi juga jangan membuangnya diam-diam. Baris 3 kurang satu kolom, baris 5 ongkirnya bukan angka, dan baris 6 punya kolom lebih. Di pekerjaan nyata, baris rusak disimpan ke berkas terpisah dan jumlahnya dilaporkan. <code>line_num</code> menghitung baris teks yang sudah dibaca, termasuk header.",
      hint: "Periksa <code>len(kolom)</code> dulu, lalu bungkus <code>int(kolom[2])</code> dengan try/except ValueError. <code>\",\".join(...)</code> menggabung teks dengan koma." },
    { id: "py-04-16", kind: "py", level: "wawancara", prompt: "Pertanyaan wawancara: \"Berkas log aktivitas berukuran 20 GB, sedangkan memori laptopmu 8 GB. Bagaimana menghitung jumlah aktivitas per jenis?\" Kerjakan dengan <code>/data/raw/web_events.csv</code> sebagai gantinya: baca baris demi baris dengan <code>csv.DictReader</code> tanpa menyimpan baris ke list, hitung jumlah per <code>event_type</code>, lalu cetak <code>event_type jumlah</code> satu per baris, urut abjad menurut event_type.",
      start: `import csv

with open("/data/raw/web_events.csv", encoding="utf-8", newline="") as f:
    semua = list(csv.DictReader(f))
print(len(semua))`,
      solution: `import csv

jumlah = {}
with open("/data/raw/web_events.csv", encoding="utf-8", newline="") as f:
    for e in csv.DictReader(f):
        jumlah[e["event_type"]] = jumlah.get(e["event_type"], 0) + 1
for jenis in sorted(jumlah):
    print(jenis, jumlah[jenis])`,
      why: "<code>list(...)</code> memuat semua baris ke memori; dengan berkas 20 GB, program akan kehabisan memori. Mengulang pembaca baris demi baris hanya menyimpan satu baris dan dict hitungan yang kecil (5 kunci). Hasilnya add_to_cart 3092, checkout 1230, purchase 835, search 4109, view 14293, sama dengan <code>select event_type, count(*) from raw.web_events group by event_type</code>.",
      hint: "Hapus <code>list(...)</code>; ulangi <code>csv.DictReader(f)</code> langsung di dalam blok <code>with</code>." },
  { id: "py-04-17", kind: "py", prompt: "Kode ini gagal dengan <code>KeyError</code> karena berkasnya berpenanda BOM. Perbaiki sehingga mencetak <code>9</code>.", start: "import csv\nwith open(\"/kerja/u.csv\", \"w\", encoding=\"utf-8-sig\", newline=\"\") as f:\n    f.write(\"row_no\\n9\\n\")\nwith open(\"/kerja/u.csv\", encoding=\"utf-8\", newline=\"\") as f:\n    for b in csv.DictReader(f):\n        print(b[\"row_no\"])\n", solution: `import csv
with open("/kerja/u.csv", "w", encoding="utf-8-sig", newline="") as f:
    f.write("row_no\\n9\\n")
with open("/kerja/u.csv", encoding="utf-8-sig", newline="") as f:
    for b in csv.DictReader(f):
        print(b["row_no"])`, why: "<code>utf-8-sig</code> saat membaca melewati penanda di awal berkas.", hint: "Ubah encoding di bagian membaca." },
  { id: "py-04-18", kind: "choice", prompt: "Apa yang dijamin oleh <code>with</code> pada berkas?", options: ["Berkas ditutup walaupun ada error", "Berkas tidak pernah gagal dibaca", "Isi berkas dicadangkan"], answer: 0, why: "Context manager menjalankan pekerjaan keluarnya, yaitu menutup berkas, bagaimanapun blok itu berakhir. Ia tidak mencegah error dan tidak membuat cadangan.", hint: "Apa pekerjaan saat keluar?" },
  { id: "py-04-19", kind: "py", prompt: "Tulis ke <code>/kerja/s.csv</code> satu baris <code>a;b</code> dengan <code>csv.writer</code> berpemisah titik koma, lalu cetak isinya tanpa spasi di ujung: <code>a;b</code>.", start: "import csv\n", solution: `import csv
with open("/kerja/s.csv", "w", encoding="utf-8", newline="") as f:
    csv.writer(f, delimiter=";").writerow(["a", "b"])
with open("/kerja/s.csv", encoding="utf-8", newline="") as f:
    print(f.read().strip())`, why: "<code>delimiter</code> mengganti koma dengan titik koma.", hint: "csv.writer(f, delimiter=\";\")" },
  { id: "py-04-20", kind: "choice", level: "wawancara", prompt: "Data dari DictReader harus diteruskan dengan hanya 3 dari 8 kolomnya. Apa cara yang paling tepat?", options: ["<code>extrasaction=\"ignore\"</code> di DictWriter", "Menghapus baris yang punya kolom lebih", "Menulis semua kolom lalu minta penerima membuangnya"], answer: 0, why: "DictWriter hanya menulis kolom di fieldnames. Tanpa pengaturan itu, kunci berlebih memberi ValueError.", hint: "Apa yang membuat DictWriter menolak kunci tambahan?" },
  { id: "py-04-21", kind: "py", prompt: "Dari <code>respons</code>, cetak kota setiap pesanan, dengan <code>-</code> kalau tidak ada: <code>Medan</code>, <code>-</code>, <code>-</code>.", start: "respons = [{\"address\": {\"city\": \"Medan\"}}, {}, {\"address\": None}]\n", solution: `respons = [{"address": {"city": "Medan"}}, {}, {"address": None}]
for r in respons:
    print((r.get("address") or {}).get("city", "-"))`, why: "<code>or {}</code> menangani alamat yang tidak ada maupun bernilai None.", hint: "Ganti None dengan dict kosong sebelum get kedua." },
  { id: "py-04-22", kind: "py", prompt: "Pindahkan <code>/kerja/masuk/a.csv</code> (sudah dibuat di kode awal) ke <code>/kerja/arsip/</code> dengan <code>shutil</code>, lalu cetak <code>False True</code>: apakah asalnya masih ada, dan apakah salinan di arsip ada.", start: "import shutil\nfrom pathlib import Path\nPath(\"/kerja/masuk\").mkdir(exist_ok=True)\nPath(\"/kerja/arsip\").mkdir(exist_ok=True)\nPath(\"/kerja/masuk/a.csv\").write_text(\"x\", encoding=\"utf-8\")\n", solution: `import shutil
from pathlib import Path
Path("/kerja/masuk").mkdir(exist_ok=True)
Path("/kerja/arsip").mkdir(exist_ok=True)
Path("/kerja/masuk/a.csv").write_text("x", encoding="utf-8")
shutil.move("/kerja/masuk/a.csv", "/kerja/arsip/a.csv")
print(Path("/kerja/masuk/a.csv").exists(), Path("/kerja/arsip/a.csv").exists())`, why: "<code>move</code> memindahkan, sehingga berkas asal hilang.", hint: "Bukan copy." },
  { id: "py-04-23", kind: "py", prompt: "Tulis teks <code>halo</code> ke <code>/kerja/h.txt.gz</code> dengan <code>gzip</code>, lalu baca lagi dan cetak.", start: "import gzip\n", solution: `import gzip
with gzip.open("/kerja/h.txt.gz", "wt", encoding="utf-8") as f:
    f.write("halo")
with gzip.open("/kerja/h.txt.gz", "rt", encoding="utf-8") as f:
    print(f.read())`, why: "Mode <code>wt</code> dan <code>rt</code> memakai teks; tanpa t, gzip meminta byte.", hint: "gzip.open dengan mode wt lalu rt." },
  { id: "py-04-24", kind: "choice", level: "wawancara", prompt: "Kapan memilih <code>zip</code> daripada <code>gzip</code>?", options: ["Saat mengirim beberapa berkas jadi satu", "Saat hanya ada satu berkas CSV", "Saat isinya berupa teks biasa"], answer: 0, why: "gzip mengecilkan satu aliran data; zip adalah arsip berisi banyak berkas.", hint: "Berapa berkas yang bisa ditampung masing-masing?" },
];
