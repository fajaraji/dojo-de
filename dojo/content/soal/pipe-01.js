// Soal bab pipe-01. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const LOGGING = `logging.basicConfig(stream=sys.stdout, level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("pipeline")`;

export const MART_FUNCS = `def extract():
    mulai = time.perf_counter()
    orders = pd.read_csv("/data/app/orders.csv")
    items = pd.read_csv("/data/app/order_items.csv")
    log.info(f"extract: orders {len(orders)} baris, order_items {len(items)} baris, {time.perf_counter() - mulai:.2f} detik")
    return orders, items

def transform(orders, items):
    mulai = time.perf_counter()
    o = orders[["order_id", "customer_id", "order_ts"]].copy()
    o["order_ts"] = pd.to_datetime(o["order_ts"], format="%Y-%m-%d %H:%M:%S")
    i = items.copy()
    i["gross_amount"] = i["qty"] * i["unit_price"]
    i["net_amount"] = i["gross_amount"] - i["discount"]
    g = i.merge(o, on="order_id", how="inner", validate="many_to_one")
    g["year"] = g["order_ts"].dt.year
    g["month"] = g["order_ts"].dt.month
    mart = g.groupby(["year", "month"]).agg(
        order_count=("order_id", "nunique"),
        customer_count=("customer_id", "nunique"),
        qty=("qty", "sum"),
        gross_amount=("gross_amount", "sum"),
        discount=("discount", "sum"),
        net_amount=("net_amount", "sum"),
    ).reset_index()
    log.info(f"transform: {len(g)} baris isi pesanan -> {len(mart)} bulan, {time.perf_counter() - mulai:.2f} detik")
    return mart`;

export const drills = [
    { id: "pipe-01-01", kind: "choice", prompt: "Skrip Python menyalin <code>orders_batch2.csv</code> apa adanya ke tabel <code>raw.orders_batch2</code> di PostgreSQL. Pembersihan dan perhitungan ringkasan dikerjakan sesudahnya dengan query SQL di database. Pola apa ini?",
      options: ["ETL", "ELT", "Bukan keduanya, karena memakai Python", "Load bertahap"], answer: 1,
      why: "Data dimuat apa adanya lebih dulu (extract, load), lalu diubah di tempat penyimpanannya dengan SQL (transform). Itu ELT. Kalau Python yang membersihkan dan hanya hasil akhirnya yang dimuat, polanya ETL.",
      hint: "Perhatikan di mana transform dikerjakan: sebelum atau sesudah data masuk database." },
    { id: "pipe-01-02", kind: "choice", prompt: "Pipeline harian menulis ringkasan ke database dengan <code>df.to_sql(\"sales_monthly\", con, if_exists=\"append\", index=False)</code>. Suatu hari jadwalnya tidak sengaja jalan dua kali. Apa akibatnya?",
      options: ["Error karena tabel sudah ada", "Tidak ada akibat, pandas melewati baris yang sudah ada", "Setiap baris hari itu tersimpan dua kali, tanpa pesan error", "Tabel dikosongkan lalu diisi sekali"], answer: 2,
      why: "<code>\"append\"</code> hanya menambah baris; pandas tidak memeriksa apakah baris yang sama sudah ada. Error hanya muncul dengan <code>\"fail\"</code>, dan pengosongan terjadi dengan <code>\"replace\"</code> atau <code>\"delete_rows\"</code>. Contoh SQLite di bab ini memberi 2 baris dari 1 baris sumber.",
      hint: "Ingat hasil tabel <code>sales_append</code> di contoh." },
    { id: "pipe-01-03", kind: "choice", prompt: "Pipeline bertahap menyimpan watermark baru ke <code>state.json</code> <b>sebelum</b> menulis berkas staging. Penulisan staging lalu gagal karena disk penuh, dan pipeline dijalankan ulang besok. Apa yang terjadi pada baris yang gagal ditulis?",
      options: ["Dibaca ulang besok, karena watermark tidak berpengaruh", "Hilang, karena sudah terlewati watermark", "Tertulis dua kali besok", "Pipeline besok berhenti dengan error"], answer: 1,
      why: "Besok, pipeline hanya mengambil baris dengan <code>updated_at &gt;= watermark</code>. Watermark sudah digeser, padahal datanya belum tersimpan, sehingga baris itu terlewat tanpa error. Simpan watermark setelah data berhasil ditulis.",
      hint: "Watermark menentukan baris mana yang diambil pada putaran berikutnya." },
    { id: "pipe-01-04", kind: "py", prompt: "Lengkapi fungsi <code>extract</code>: baca <code>/data/app/orders.csv</code> dan <code>/data/app/order_items.csv</code>, lalu tulis satu log INFO untuk setiap berkas dengan format <code>&lt;nama&gt;: &lt;jumlah&gt; baris</code>, misalnya <code>orders: 100 baris</code>. Pengaturan logging sudah ada, sehingga keluarannya berbentuk <code>INFO orders: ... baris</code> lalu <code>INFO order_items: ... baris</code>.",
      start: `import logging
import sys
import pandas as pd

${LOGGING}

def extract():
    orders = pd.read_csv("/data/app/orders.csv")
    items = pd.read_csv("/data/app/order_items.csv")
    return orders, items

orders, items = extract()`,
      solution: `import logging
import sys
import pandas as pd

${LOGGING}

def extract():
    orders = pd.read_csv("/data/app/orders.csv")
    log.info(f"orders: {len(orders)} baris")
    items = pd.read_csv("/data/app/order_items.csv")
    log.info(f"order_items: {len(items)} baris")
    return orders, items

orders, items = extract()`,
      why: "<code>log.info</code> mencatat pesan bertingkat INFO; format <code>%(levelname)s %(message)s</code> menambahkan kata INFO di depannya. Hasilnya 12007 dan 28495 baris, sama dengan <code>count(*)</code> kedua tabel.",
      hint: "Panggil <code>log.info(f\"...\")</code> setelah setiap <code>read_csv</code>, dengan <code>len()</code> DataFrame-nya." },
    { id: "pipe-01-05", kind: "py", prompt: "Hitung ringkasan bulanan dari <code>/data/app/orders.csv</code> dan <code>/data/app/order_items.csv</code> dengan aturan <code>mart.sales_monthly</code>: semua isi pesanan apa pun statusnya, bulan menurut <code>order_ts</code>, nilai bersih <code>qty * unit_price - discount</code>. Cetak dua baris: jumlah bulan, lalu untuk Oktober 2025 jumlah pesanan berbeda, jumlah pelanggan berbeda, dan total nilai bersih, dipisah spasi.",
      start: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
items = pd.read_csv("/data/app/order_items.csv")
items["net_amount"] = items["qty"] * items["unit_price"] - items["discount"]
`,
      solution: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
items = pd.read_csv("/data/app/order_items.csv")
items["net_amount"] = items["qty"] * items["unit_price"] - items["discount"]
orders["order_ts"] = pd.to_datetime(orders["order_ts"], format="%Y-%m-%d %H:%M:%S")
g = items.merge(orders[["order_id", "customer_id", "order_ts"]], on="order_id", validate="many_to_one")
g["year"] = g["order_ts"].dt.year
g["month"] = g["order_ts"].dt.month
mart = g.groupby(["year", "month"]).agg(
    order_count=("order_id", "nunique"),
    customer_count=("customer_id", "nunique"),
    net_amount=("net_amount", "sum"),
).reset_index()
okt = mart[(mart["year"] == 2025) & (mart["month"] == 10)].iloc[0]
print(len(mart))
print(okt["order_count"], okt["customer_count"], okt["net_amount"])`,
      why: "Gabung isi pesanan dengan pesanan untuk mendapat tanggal dan pelanggan, lalu ringkas per tahun dan bulan dengan <code>nunique</code> untuk hitungan berbeda. Hasilnya 22 bulan dan <code>590 454 274329100</code>, sama dengan <code>mart.sales_monthly</code> di Capstone A.",
      hint: "Merge dengan <code>orders[[\"order_id\", \"customer_id\", \"order_ts\"]]</code>, ambil <code>.dt.year</code> dan <code>.dt.month</code>, lalu <code>groupby([\"year\", \"month\"]).agg(...)</code>." },
    { id: "pipe-01-06", kind: "py", prompt: "DataFrame <code>mart</code> berisi 2 baris dan sudah disiapkan. Fungsi <code>muat</code> menyimpannya ke tabel <code>sales</code> di SQLite, dan dipanggil dua kali, seperti pipeline yang jalan dua kali. Ubah isinya supaya idempoten: setelah dua kali, tabelnya tetap berisi 2 baris. Kode pemeriksa mencetak jumlah baris tabel itu.",
      setup: `import sqlite3
import pandas as pd
mart = pd.DataFrame({"year": [2025, 2025], "month": [9, 10], "order_count": [544, 590]})`,
      start: `import sqlite3

def muat(df, con):
    df.to_sql("sales", con, if_exists="append", index=False)

con = sqlite3.connect("/kerja/gudang.db")
muat(mart, con)
muat(mart, con)`,
      solution: `import sqlite3

def muat(df, con):
    df.to_sql("sales", con, if_exists="replace", index=False)

con = sqlite3.connect("/kerja/gudang.db")
muat(mart, con)
muat(mart, con)`,
      check: `print(pd.read_sql("select count(*) as baris from sales", con)["baris"].iloc[0])`,
      why: "<code>\"replace\"</code> menghapus tabel lalu mengisinya lagi, sehingga hasil putaran kedua sama dengan putaran pertama. <code>\"delete_rows\"</code> juga lulus: isi tabel dikosongkan lalu diisi lagi. Dengan <code>\"append\"</code>, isinya 4 baris.",
      hint: "Ganti nilai <code>if_exists</code>. Baca lagi tabel pilihannya di bagian tentang jadwal yang jalan dua kali." },
    { id: "pipe-01-07", kind: "py", prompt: "DataFrame <code>dua_bulan</code> berisi pesanan September dan Oktober 2025 dan sudah disiapkan. Kode di bawah menulisnya sebagai Parquet berpartisi per bulan, dua kali. Perbaiki penulisannya supaya dataset tidak berisi baris dobel. Kode pemeriksa mencetak jumlah berkas dan jumlah baris yang terbaca.",
      setup: `import pandas as pd
from pathlib import Path
o = pd.read_csv("/data/app/orders.csv")
o["bulan"] = o["order_ts"].str[:7]
dua_bulan = o[o["bulan"].isin(["2025-09", "2025-10"])][["order_id", "bulan", "status"]]`,
      start: `for putaran in [1, 2]:
    dua_bulan.to_parquet("/kerja/pesanan", partition_cols=["bulan"], index=False)`,
      solution: `for putaran in [1, 2]:
    dua_bulan.to_parquet("/kerja/pesanan", partition_cols=["bulan"], index=False,
                         existing_data_behavior="delete_matching")`,
      check: `print(len(list(Path("/kerja/pesanan").glob("*/*.parquet"))), len(pd.read_parquet("/kerja/pesanan")))`,
      why: "Tanpa pilihan itu, setiap putaran menambah berkas bernama acak di setiap folder bulan: 4 berkas dan 2268 baris. Dengan <code>existing_data_behavior=\"delete_matching\"</code>, folder bulan yang ditulis dihapus dulu: 2 berkas dan 1134 baris.",
      hint: "Ada satu argumen tambahan untuk <code>to_parquet</code> yang diteruskan ke pyarrow." },
    { id: "pipe-01-08", kind: "py", prompt: "Lengkapi <code>sidik(path)</code> supaya mengembalikan sidik SHA-256 berkas sebagai teks heksadesimal. Kode pemeriksa membuat salinan <code>orders_batch2.csv</code> bernama lain dan berkas yang satu hurufnya diubah, lalu mencetak tiga nilai dalam satu baris: panjang sidik, apakah sidik salinan sama dengan asli, dan apakah sidik berkas yang diubah sama dengan asli.",
      start: `import hashlib

def sidik(path):
    with open(path, encoding="utf-8") as f:
        return f.read()[:64]`,
      solution: `import hashlib

def sidik(path):
    with open(path, "rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()`,
      check: `asal = "/data/raw/orders_batch2.csv"
with open(asal, "rb") as f:
    isi = f.read()
with open("/kerja/salinan.csv", "wb") as f:
    f.write(isi)
with open("/kerja/diubah.csv", "wb") as f:
    f.write(isi.replace(b"completed", b"Completed", 1))
print(len(sidik(asal)), sidik("/kerja/salinan.csv") == sidik(asal), sidik("/kerja/diubah.csv") == sidik(asal))`,
      why: "Kode awal hanya mengambil 64 huruf pertama berkas, sehingga perubahan di bagian lain tidak terlihat dan berkas yang diubah dianggap sama. <code>file_digest</code> menghitung dari seluruh isi, dan berkas harus dibuka dalam mode biner. Hasil yang benar: <code>64 True False</code>.",
      hint: "Buka dengan <code>\"rb\"</code>, lalu <code>hashlib.file_digest(f, \"sha256\").hexdigest()</code>." },
    { id: "pipe-01-09", kind: "py", prompt: "Watermark tersimpan di <code>/kerja/state.json</code> (sudah disiapkan). Baca watermark itu, ambil baris <code>/data/raw/orders_batch2.csv</code> dengan <code>updated_at &gt;=</code> watermark, lalu simpan watermark baru (nilai <code>updated_at</code> terbesar dari baris yang diambil, sebagai teks) ke berkas yang sama. Cetak satu baris: jumlah baris yang diambil, spasi, lalu watermark baru. Kode pemeriksa lalu mencetak isi watermark di berkas.",
      setup: `import json
with open("/kerja/state.json", "w", encoding="utf-8") as f:
    json.dump({"watermark": "2025-10-31 23:20:33"}, f)`,
      start: `import json
import pandas as pd

b = pd.read_csv("/data/raw/orders_batch2.csv")
b["updated_at"] = pd.to_datetime(b["updated_at"], format="%Y-%m-%d %H:%M:%S")
`,
      solution: `import json
import pandas as pd

b = pd.read_csv("/data/raw/orders_batch2.csv")
b["updated_at"] = pd.to_datetime(b["updated_at"], format="%Y-%m-%d %H:%M:%S")
with open("/kerja/state.json", encoding="utf-8") as f:
    wm = pd.Timestamp(json.load(f)["watermark"])
ambil = b[b["updated_at"] >= wm]
baru = str(ambil["updated_at"].max())
with open("/kerja/state.json", "w", encoding="utf-8") as f:
    json.dump({"watermark": baru}, f)
print(len(ambil), baru)`,
      check: `with open("/kerja/state.json", encoding="utf-8") as f:
    print(json.load(f)["watermark"])`,
      why: "<code>pd.Timestamp</code> mengubah teks watermark menjadi nilai tanggal-jam yang bisa dibandingkan dengan kolom <code>updated_at</code>. Semua 365 baris lolos, dan watermark baru <code>2025-11-08 00:02:00</code>. Kalau tidak ada baris yang lolos, <code>max()</code> menghasilkan NaT, jadi pipeline sungguhan hanya menggeser watermark kalau ada baris yang diambil.",
      hint: "Baca dengan <code>json.load</code>, ubah dengan <code>pd.Timestamp(...)</code>, saring dengan <code>&gt;=</code>, lalu tulis lagi dengan <code>json.dump</code>." },
    { id: "pipe-01-10", kind: "py", prompt: "Upsert pesanan: gabung <code>/data/app/orders.csv</code> (versi lama) dan <code>/data/raw/orders_batch2.csv</code> (versi baru) memakai kolom di <code>KOLOM</code>, sehingga setiap <code>order_id</code> hanya punya versi dengan <code>updated_at</code> terbesar. Cetak satu baris: jumlah pesanan hasil upsert dan jumlah pesanan berstatus <code>returned</code>, dipisah spasi.",
      start: `import pandas as pd

KOLOM = ["order_id", "customer_id", "order_ts", "channel", "status", "shipping_fee", "voucher_code", "updated_at"]
lama = pd.read_csv("/data/app/orders.csv")[KOLOM]
baru = pd.read_csv("/data/raw/orders_batch2.csv")[KOLOM]
hasil = pd.concat([lama, baru], ignore_index=True)
print(len(hasil), (hasil["status"] == "returned").sum())`,
      solution: `import pandas as pd

KOLOM = ["order_id", "customer_id", "order_ts", "channel", "status", "shipping_fee", "voucher_code", "updated_at"]
lama = pd.read_csv("/data/app/orders.csv")[KOLOM]
baru = pd.read_csv("/data/raw/orders_batch2.csv")[KOLOM]
hasil = pd.concat([lama, baru], ignore_index=True)
hasil["updated_at"] = pd.to_datetime(hasil["updated_at"], format="%Y-%m-%d %H:%M:%S")
hasil = hasil.sort_values("updated_at").drop_duplicates(subset="order_id", keep="last")
print(len(hasil), (hasil["status"] == "returned").sum())`,
      why: "Kode awal hanya menyambung, sehingga 75 pesanan koreksi muncul dua kali (12372 baris). Setelah diurutkan menurut <code>updated_at</code> dan disisakan versi terakhir, hasilnya <code>12297 334</code>: 290 pesanan baru masuk, dan 15 pesanan berubah menjadi returned.",
      hint: "Urutkan menurut <code>updated_at</code>, lalu <code>drop_duplicates(subset=\"order_id\", keep=\"last\")</code>." },
    { id: "pipe-01-11", kind: "number", prompt: "Setelah upsert seperti soal sebelumnya, berapa pesanan yang dipesan (<code>order_ts</code>) pada November 2025?",
      answerPy: `import pandas as pd

KOLOM = ["order_id", "customer_id", "order_ts", "channel", "status", "shipping_fee", "voucher_code", "updated_at"]
hasil = pd.concat([pd.read_csv("/data/app/orders.csv")[KOLOM], pd.read_csv("/data/raw/orders_batch2.csv")[KOLOM]], ignore_index=True)
hasil = hasil.sort_values("updated_at").drop_duplicates(subset="order_id", keep="last")
print((hasil["order_ts"].str[:7] == "2025-11").sum())`,
      why: "250, dan semuanya datang dari batch2, karena pesanan terakhir di app.orders bertanggal 31 Oktober 2025. Batch2 membawa 290 pesanan baru. Sisanya, 40 pesanan, ternyata bertanggal Oktober, dan itulah alasan bulan yang sudah dilaporkan kadang harus dihitung ulang.",
      hint: "Ambil 7 huruf pertama <code>order_ts</code> (tahun-bulan) dan hitung yang bernilai <code>2025-11</code>." },
    { id: "pipe-01-12", kind: "py", level: "wawancara", prompt: "Pertanyaan wawancara: \"Bagaimana kamu membuktikan pipeline-mu tidak kehilangan atau menggandakan data?\" Kerjakan rekonsiliasi (pencocokan angka sumber dan tujuan) untuk mart bulanan: hitung <code>mart</code> dengan <code>transform</code> (sudah disiapkan), lalu cetak tiga baris: <code>sumber: &lt;total nilai bersih semua baris order_items&gt;</code>, <code>mart: &lt;total net_amount mart&gt;</code>, dan <code>cocok: True</code> atau <code>cocok: False</code>.",
      setup: `import logging
import sys
import time
import pandas as pd

${LOGGING}
log.setLevel(logging.WARNING)

${MART_FUNCS}

orders, items = extract()
mart = transform(orders, items)`,
      start: `print("cocok:", True)`,
      solution: `sumber = (items["qty"] * items["unit_price"] - items["discount"]).sum()
tujuan = mart["net_amount"].sum()
print("sumber:", sumber)
print("mart:", tujuan)
print("cocok:", sumber == tujuan)`,
      why: "Total nilai bersih tidak boleh berubah hanya karena dikelompokkan per bulan. Hasilnya 5782717000 di kedua sisi, sama dengan <code>select sum(qty * unit_price - discount) from app.order_items</code>. Di wawancara, sebutkan juga jumlah baris yang dibaca dan ditulis setiap tahap di log, dan pemeriksaan ini dijalankan setiap kali pipeline selesai, bukan sekali saja.",
      hint: "Hitung total dari <code>items</code> langsung, lalu bandingkan dengan <code>mart[\"net_amount\"].sum()</code>." },
    { id: "pipe-01-13", kind: "explain", level: "wawancara", prompt: "Pertanyaan wawancara: \"Pipeline harianmu gagal di tengah jalan, lalu dijalankan ulang. Bagaimana kamu merancangnya supaya hasilnya tidak dobel dan tidak ada data yang hilang?\" Jawab dengan kalimatmu sendiri.",
      model: "Saya membuat setiap langkah idempoten, sehingga menjalankan ulang selalu aman. Hasil per periode ditulis ulang, bukan ditambah: partisi bulan ditimpa (misalnya dengan delete_matching), atau tabel database diisi lewat tabel bantu lalu delete-insert atau upsert dalam satu transaksi. Data yang bisa dikoreksi di-upsert dengan kunci, menyisakan versi dengan waktu perubahan terbaru. Untuk load bertahap, watermark dan daftar sidik berkas baru disimpan setelah data berhasil ditulis, sehingga kalau gagal, putaran berikutnya mengambil baris yang sama lagi; karena pemuatannya upsert, baris yang terbaca ulang tidak menjadi dobel. Salinan mentah di lapisan raw tidak pernah diubah, jadi semuanya bisa dibangun ulang. Terakhir, setiap tahap mencatat jumlah baris, dan hasil akhirnya direkonsiliasi dengan sumber.",
      hint: "Sebutkan cara menulis hasil, cara menangani koreksi, kapan watermark disimpan, dan cara membuktikan hasilnya benar." },
    { id: "pipe-01-14", kind: "explain", prompt: "Rekanmu mengusulkan: \"Supaya hemat tempat, setelah dibersihkan, berkas di folder raw kita timpa saja dengan versi bersihnya.\" Jelaskan kenapa usul ini berisiko.",
      model: "Lapisan raw (bronze) adalah salinan asli yang menjadi acuan. Kalau aturan pembersihan ternyata salah, misalnya format tanggal salah dibaca, data yang benar hanya bisa didapat lagi dari salinan aslinya. Kalau raw sudah ditimpa, kesalahannya permanen dan tidak bisa dibangun ulang. Salinan asli juga dibutuhkan untuk membuktikan apa yang sebenarnya dikirim sumber, dan untuk mengenali kiriman ulang lewat sidik berkas. Dokumentasi Microsoft Fabric menulis hal yang sama untuk bronze: data disimpan persis seperti saat datang, tanpa perubahan.",
      hint: "Pikirkan apa yang terjadi kalau aturan pembersihannya besok ternyata salah." },
    { id: "pipe-01-15", kind: "choice", prompt: "Kamu ingin log mencatat jam berapa pipeline dimulai, dalam bentuk yang dibaca orang. Perintah mana yang dipakai?",
      options: ["<code>time.perf_counter()</code>", "<code>time.strftime(\"%Y-%m-%d %H:%M:%S\")</code>", "<code>time.sleep(1)</code>", "<code>time.file_digest()</code>"], answer: 1,
      why: "<code>strftime</code> mengubah waktu saat ini menjadi teks sesuai format. <code>perf_counter</code> hanya stopwatch tanpa arti tanggal, <code>sleep</code> menahan skrip, dan <code>file_digest</code> ada di <code>hashlib</code>, bukan <code>time</code>.",
      hint: "Yang diminta teks tanggal dan jam, bukan durasi." },
    { id: "pipe-01-16", kind: "py", prompt: "DataFrame <code>items</code> (dari <code>order_items.csv</code>) sudah disiapkan. Cetak satu baris: total nilai kotor (<code>qty * unit_price</code>), total potongan, dan total nilai bersih, dipisah spasi.",
      setup: `import pandas as pd
items = pd.read_csv("/data/app/order_items.csv")`,
      start: `bersih = items["qty"] * items["unit_price"]
print(bersih.sum())`,
      solution: `kotor = items["qty"] * items["unit_price"]
potongan = items["discount"]
print(kotor.sum(), potongan.sum(), (kotor - potongan).sum())`,
      why: "Nilai kotor adalah jumlah barang dikali harga, potongan dijumlah terpisah, dan nilai bersih adalah selisih keduanya. Kode awal menamai nilai kotor sebagai bersih.",
      hint: "Hitung <code>kotor</code> dan <code>items[\"discount\"]</code> terpisah, lalu kurangkan." },
    { id: "pipe-01-17", kind: "py", prompt: "<code>gabung</code> berisi kolom <code>updated_at</code> campuran teks dan tanggal, sudah disiapkan. Seragamkan kolom itu menjadi tanggal-jam, urutkan, lalu cetak nilai terbesarnya.",
      setup: `import pandas as pd
gabung = pd.concat([pd.DataFrame({"updated_at": ["2025-11-01 08:00:00"]}),
                    pd.DataFrame({"updated_at": [pd.Timestamp("2025-10-30 09:00:00")]})], ignore_index=True)`,
      start: `print(gabung.sort_values("updated_at")["updated_at"].iloc[-1])`,
      solution: `gabung["updated_at"] = pd.to_datetime(gabung["updated_at"], format="%Y-%m-%d %H:%M:%S")
print(gabung.sort_values("updated_at")["updated_at"].iloc[-1])`,
      why: "Teks dan tanggal tidak bisa dibandingkan. Setelah <code>pd.to_datetime</code>, keduanya tanggal-jam dan urutannya benar: nilai terbesar 2025-11-01 08:00:00.",
      hint: "Ubah dulu kolomnya dengan <code>pd.to_datetime(..., format=...)</code>." },
    { id: "pipe-01-18", kind: "py", prompt: "<code>harga</code> berisi kiriman kecil, sudah disiapkan. Baris tanpa harga ditolak. Dari yang lolos, sisakan satu baris per <code>sku</code> (yang terakhir). Cetak satu baris: jumlah masuk, ditolak, dobel, dan dimuat, dipisah spasi.",
      setup: `import pandas as pd
harga = pd.DataFrame({"sku": ["A", "B", "A", "C", "D"], "harga": [100.0, None, 120.0, 90.0, None]})`,
      start: `dimuat = harga.drop_duplicates(subset="sku", keep="last")
print(len(harga), 0, 0, len(dimuat))`,
      solution: `ditolak = harga[harga["harga"].isna()]
baik = harga[harga["harga"].notna()]
dimuat = baik.drop_duplicates(subset="sku", keep="last")
print(len(harga), len(ditolak), len(baik) - len(dimuat), len(dimuat))`,
      why: "Dua baris tanpa harga ditolak, satu baris A digabung, dua yang dimuat: 5 = 2 + 1 + 2. Penyaringan harus dilakukan sebelum membuang dobel, supaya versi tanpa harga tidak menggantikan versi yang berisi.",
      hint: "Pisahkan dulu baris dengan <code>isna()</code>, baru <code>drop_duplicates</code> pada sisanya." },
    { id: "pipe-01-19", kind: "choice", prompt: "Kenapa kiriman dimuat ke tabel sementara dulu, bukan langsung ke tabel tujuan?",
      options: ["Supaya bisa diperiksa sebelum menyentuh tujuan", "Supaya database tidak perlu kunci unik", "Supaya baris dobel terhapus dengan sendirinya", "Supaya tujuan otomatis punya cadangan"], answer: 0,
      why: "Tabel sementara memberi tempat memeriksa dan membersihkan, lalu satu <code>MERGE</code> memindahkannya. Kunci unik tetap dibutuhkan untuk upsert, dobel tidak hilang sendiri, dan tabel sementara bukan cadangan tujuan.",
      hint: "Pikirkan apa yang terjadi kalau kirimannya ternyata cacat." },
    { id: "pipe-01-20", kind: "py", prompt: "Hitung total <code>qty</code> dari <code>/data/app/order_items.csv</code> dengan membaca per potongan berisi 5000 baris. Cetak satu baris: jumlah potongan dan total <code>qty</code>.",
      start: `import pandas as pd

potong = pd.read_csv("/data/app/order_items.csv", nrows=5000)
print(1, potong["qty"].sum())`,
      solution: `import pandas as pd

jumlah = 0
total = 0
for potong in pd.read_csv("/data/app/order_items.csv", chunksize=5000):
    jumlah += 1
    total += potong["qty"].sum()
print(jumlah, total)`,
      why: "<code>chunksize</code> memberi potongan berurutan sampai berkas habis; total dikumpulkan dari setiap potongan. <code>nrows</code> hanya membaca bagian pertama.",
      hint: "Pakai <code>for potong in pd.read_csv(..., chunksize=5000)</code>." },
    { id: "pipe-01-21", kind: "py", prompt: "Fungsi <code>jeda_berikut(percobaan, dasar)</code> mengembalikan lama tunggu setelah percobaan ke sekian yang gagal. Untuk <code>dasar</code> 1: percobaan 1 menunggu 1, percobaan 2 menunggu 2, percobaan 3 menunggu 4. Cetak <code>print([jeda_berikut(n, 1) for n in range(1, 5)])</code>.",
      start: `def jeda_berikut(percobaan, dasar):
    return dasar * percobaan

print([jeda_berikut(n, 1) for n in range(1, 5)])`,
      solution: `def jeda_berikut(percobaan, dasar):
    return dasar * 2 ** (percobaan - 1)

print([jeda_berikut(n, 1) for n in range(1, 5)])`,
      why: "Jeda berlipat dua: 1, 2, 4, 8. Kode awal hanya bertambah tetap (1, 2, 3, 4).",
      hint: "Pakai pangkat: <code>2 ** (percobaan - 1)</code>." },
    { id: "pipe-01-22", kind: "choice", prompt: "Skrip harus memakai password database yang berbeda di laptop dan di server. Di mana password itu disimpan?",
      options: ["Di variabel lingkungan", "Di dalam kode, ditulis langsung", "Sebagai nilai default argumen", "Di berkas CSV di folder raw"], answer: 0,
      why: "Variabel lingkungan menempel pada tempat skrip dijalankan dan tidak ikut tersimpan di Git. Password di kode atau di nilai default ikut tersimpan di repositori, dan folder raw berisi data kiriman.",
      hint: "Pikirkan apa yang ikut masuk ke Git." },
  ];
