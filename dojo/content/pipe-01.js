// Bab 1 pipeline: arti pipeline, ETL lawan ELT di Python, struktur folder (raw/staging/mart, medallion),
// extract → transform → load (Parquet dan database), idempoten (tulis ulang partisi, upsert, sidik berkas dengan hashlib),
// mencatat waktu dan jumlah baris (time, logging), load bertahap dengan watermark.
// Klaim tentang alat dicek ke situs dokumentasi resmi (docs.python.org, pandas.pydata.org, arrow.apache.org,
// learn.microsoft.com, docs.sqlalchemy.org, psycopg.org) dan ke docstring pandas 3.0.2 di mesin; daftar lengkapnya di
// docs/riset/2026-11-27-sumber-pipe-01.md. Angka data dihitung dengan Python di Pyodide dan dicocokkan dengan tools/query.mjs.

const LOGGING = `logging.basicConfig(stream=sys.stdout, level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("pipeline")`;

const MART_FUNCS = `def extract():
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

const PIPELINE = `import hashlib
import json
import logging
import sys
import time
from pathlib import Path
import pandas as pd

${LOGGING}

DASAR = Path("/kerja/tokokita")
STAGING = DASAR / "staging" / "orders.parquet"
STATE = DASAR / "_state" / "state.json"
KOLOM = ["order_id", "customer_id", "order_ts", "channel", "status", "shipping_fee", "voucher_code", "updated_at"]

def sidik(path):
    with open(path, "rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()

def baca_orders(path):
    df = pd.read_csv(path)[KOLOM]
    for kolom in ["order_ts", "updated_at"]:
        df[kolom] = pd.to_datetime(df[kolom], format="%Y-%m-%d %H:%M:%S")
    return df

def simpan_state(state):
    STATE.parent.mkdir(parents=True, exist_ok=True)
    with open(STATE, "w", encoding="utf-8") as f:
        json.dump(state, f, indent=2)

def muatan_pertama():
    awal = baca_orders("/data/app/orders.csv")
    STAGING.parent.mkdir(parents=True, exist_ok=True)
    awal.to_parquet(STAGING, index=False)
    simpan_state({"watermark": str(awal["updated_at"].max()), "berkas_diproses": []})
    log.info(f"muatan pertama: {len(awal)} baris dari app.orders")

def jalankan(berkas_baru):
    mulai = time.perf_counter()
    if not STAGING.exists():
        muatan_pertama()
    with open(STATE, encoding="utf-8") as f:
        state = json.load(f)
    kode = sidik(berkas_baru)
    if kode in state["berkas_diproses"]:
        log.info(f"dilewati: isi {berkas_baru} sudah pernah diproses")
        return
    lama = pd.read_parquet(STAGING)
    baru = baca_orders(berkas_baru)
    wm = pd.Timestamp(state["watermark"])
    baru = baru[baru["updated_at"] >= wm]
    hasil = pd.concat([lama, baru], ignore_index=True).sort_values("updated_at")
    hasil = hasil.drop_duplicates(subset="order_id", keep="last").sort_values("order_id")
    hasil.to_parquet(STAGING, index=False)
    if len(baru) > 0:
        state["watermark"] = str(hasil["updated_at"].max())
    state["berkas_diproses"].append(kode)
    simpan_state(state)
    log.info(f"staging.orders: {len(lama)} lama + {len(baru)} masuk = {len(hasil)} baris, "
             f"watermark {state['watermark']}, {time.perf_counter() - mulai:.2f} detik")`;

export default {
  id: "pipe-01",
  part: "pipeline",
  title: "Pipeline ETL/ELT di Python",
  minutes: 90,
  goals: [
    "Menjelaskan arti pipeline dan tiga tahapnya: extract, transform, load.",
    "Membedakan ETL dan ELT saat pipeline ditulis dengan Python, dan menyusun folder proyek per lapisan (raw/staging/mart atau bronze/silver/gold).",
    "Membangun ulang ringkasan bulanan <code>mart.sales_monthly</code> dari capstone dengan pandas, lalu mencocokkan angkanya.",
    "Menyimpan hasil sebagai Parquet dan memuatnya ke database dengan <code>to_sql</code>.",
    "Membuat pipeline idempoten: menulis ulang partisi, upsert dengan pandas, dan mengenali berkas yang sudah diproses dengan <code>hashlib</code>.",
    "Mencatat waktu dan jumlah baris setiap tahap dengan <code>time</code> dan <code>logging</code>.",
    "Memuat data secara bertahap dengan watermark yang disimpan di berkas JSON.",
  ],
  terms: [
    { term: "pipeline", def: "Rangkaian langkah otomatis yang mengambil data dari sumber, mengubahnya, lalu menyimpannya di tujuan, biasanya dijalankan terjadwal. Di bab ini, satu skrip Python berisi fungsi extract, transform, dan load." },
    { term: "idempoten pipeline", def: "Sifat pipeline yang aman dijalankan ulang: dijalankan sekali, dua kali, atau diulang setelah gagal di tengah, isi tujuannya sama dan tidak ada baris dobel." },
    { term: "partisi", def: "Potongan data yang disimpan terpisah menurut nilai satu kolom, misalnya satu folder untuk setiap bulan. Pembaca bisa mengambil satu partisi saja, dan pipeline bisa menulis ulang satu partisi tanpa menyentuh yang lain." },
    { term: "sidik berkas", def: "Teks pendek yang dihitung dari seluruh isi berkas dengan fungsi hash (misalnya SHA-256). Isi yang sama selalu memberi sidik yang sama; satu byte berbeda memberi sidik yang berbeda." },
    { term: "mode biner", def: "Cara membuka berkas dengan huruf <code>\"b\"</code> di mode (<code>\"rb\"</code>, <code>\"wb\"</code>): isinya dibaca dan ditulis sebagai byte apa adanya, tanpa encoding." },
  ],
  introduces: ["py:import hashlib", "py:import time", "py:import sqlite3"],
  sections: [
    {
      title: "Apa itu pipeline",
      html: `<p>Di bab load bertahap, <b>pipeline</b> diartikan sebagai rangkaian langkah otomatis yang memindahkan data dari sumber ke tujuan, biasanya terjadwal. Di sana semua langkahnya ditulis dengan SQL. Di bab ini langkah yang sama ditulis dengan Python, karena banyak sumber data bukan tabel database: berkas CSV kiriman partner, JSON dari aplikasi, atau berkas yang ditaruh di folder bersama.</p>
<p>Setiap pipeline punya tiga tahap:</p>
<ol><li><b>Extract</b> (mengambil): membaca data dari sumber. Di Dojo, <code>/data/app/*.csv</code> adalah salinan tabel aplikasi TokoKita, dan <code>/data/raw/*.csv</code> adalah berkas mentah yang diterima apa adanya.</li>
<li><b>Transform</b> (mengubah): membersihkan, menyeragamkan tipe, menggabung, dan meringkas, di sini dengan pandas.</li>
<li><b>Load</b> (memuat): menyimpan hasil ke tujuan, berupa berkas Parquet atau tabel database.</li></ol>
<p>Di kode, setiap tahap ditulis sebagai satu fungsi. Dengan begitu tiap tahap bisa diuji sendiri, dan log (catatan proses) bisa menyebut tahap mana yang gagal.</p>`,
    },
    {
      title: "ETL dan ELT di Python",
      html: `<p>Bab gudang data membedakan ETL (data diubah sebelum dimuat) dan ELT (data dimuat apa adanya, lalu diubah di tempat penyimpanannya). Dengan Python, keduanya terlihat seperti ini:</p>
<ul><li><b>ETL</b>: skrip membaca sumber, mengubahnya dengan pandas, lalu hanya menulis hasil akhirnya. Contohnya skrip yang membaca pesanan dan isi pesanan, lalu langsung menulis ringkasan bulanan.</li>
<li><b>ELT</b>: Python hanya mengambil dan memuat. Berkas disalin apa adanya ke lapisan raw atau ke tabel <code>raw</code> di database, lalu perubahan dikerjakan dengan SQL di database, seperti di Capstone A.</li></ul>
<p>Di pekerjaan nyata keduanya sering digabung. Pipeline di bab ini menyimpan salinan mentah lebih dulu (seperti ELT), lalu mengubahnya dengan pandas (seperti ETL). Salinan mentah itu yang membuat pembersihan bisa diulang kalau aturannya ternyata salah.</p>`,
    },
    {
      title: "Struktur folder proyek",
      html: `<p>Tidak ada aturan baku untuk folder pipeline. Yang ada adalah <b>konvensi</b> (kebiasaan yang disepakati tim): satu folder per lapisan, dengan nama yang sama seperti skema di gudang data.</p>
<pre>tokokita/
  raw/2025-11-08/orders_batch2.csv   salinan apa adanya, satu folder per tanggal terima
  staging/orders.parquet             data yang sudah dirapikan dan bertipe benar
  mart/sales_monthly.parquet         ringkasan siap pakai untuk laporan
  _state/state.json                  catatan pipeline: watermark dan berkas yang sudah diproses
  pipeline.py                        kode pipeline</pre>
<p>Nama lain yang sering dipakai adalah lapisan medallion. Menurut dokumentasi Microsoft Fabric, arsitektur medallion adalah pola desain untuk menata data di lakehouse, dan menjadi pendekatan yang direkomendasikan untuk Fabric. Lapisannya <i>bronze</i> (data disimpan persis seperti saat datang, tanpa perubahan), <i>silver</i> (kesalahan diperbaiki, format diseragamkan, duplikat dibuang), dan <i>gold</i> (data disusun untuk laporan dan dasbor). Dokumentasi itu menyarankan setiap lapisan berada di lakehouse atau warehouse sendiri. Jadi <code>raw</code>, <code>staging</code>, dan <code>mart</code> di laptopmu kira-kira sama dengan bronze, silver, dan gold.</p>
<p>Contoh di bawah membuat folder lapisan dan menyalin berkas mentah ke <code>raw</code> dalam <b>mode biner</b>: mode <code>"rb"</code> (baca) dan <code>"wb"</code> (tulis). Menurut dokumentasi Python, berkas yang dibuka dengan <code>"b"</code> dibaca sebagai <code>bytes</code> tanpa diubah encoding-nya, dan argumen <code>encoding</code> tidak ditulis. Salinannya sama persis dengan aslinya sampai byte terakhir. Tanggal <code>2025-11-08</code> hanya contoh tanggal terima.</p>`,
      examples: [{ lang: "py", code: `import os
from pathlib import Path

DASAR = Path("/kerja/tokokita")
for lapisan in ["raw", "staging", "mart", "_state"]:
    (DASAR / lapisan).mkdir(parents=True, exist_ok=True)

asal = Path("/data/raw/orders_batch2.csv")
tujuan = DASAR / "raw" / "2025-11-08" / asal.name
tujuan.parent.mkdir(parents=True, exist_ok=True)
with open(asal, "rb") as f_in, open(tujuan, "wb") as f_out:
    isi = f_in.read()
    f_out.write(isi)

print(type(isi), isi[:30])
print(sorted(p.name for p in DASAR.glob("*")))
print(os.path.getsize(asal), os.path.getsize(tujuan))`, note: "<code>isi</code> bertipe <code>bytes</code>; awalan <code>b'...'</code> menandai nilai byte, bukan teks. Kedua berkas berukuran 26.947 byte. Salinan di <code>raw</code> tidak pernah diubah oleh tahap berikutnya." }],
    },
    {
      title: "Extract: membaca sumber, mencatat waktu dan jumlah baris",
      html: `<p>Hal pertama yang ditanyakan saat pipeline bermasalah adalah "berapa baris yang terbaca, dan berapa lama?". Jawabannya harus ada di log setiap tahap.</p>
<p>Modul bawaan <code>time</code> punya dua jam:</p>
<ul><li><code>time.perf_counter()</code>: menurut dokumentasi Python, jam dengan resolusi tertinggi untuk mengukur durasi pendek. Titik nolnya tidak ditentukan, jadi hanya selisih dua panggilan yang bermakna. Pakai ini untuk durasi.</li>
<li><code>time.time()</code>: jumlah detik sejak <i>epoch</i> (1 Januari 1970 pukul 00:00 UTC, yaitu waktu standar dunia), sebagai bilangan pecahan. Cocok untuk mencatat kapan proses dimulai, bukan untuk mengukur durasi. <code>time.strftime(format)</code> mengubah waktu lokal saat ini menjadi teks.</li></ul>
<p>Log ditulis dengan modul <code>logging</code> dari bab sebelumnya. <code>basicConfig(stream=sys.stdout, ...)</code> mengarahkan log ke keluaran biasa supaya tampil bersama hasil <code>print</code>; <code>%(levelname)s</code> diganti tingkat pesan (misalnya INFO), dan <code>%(message)s</code> diganti isi pesan.</p>`,
      examples: [{ lang: "py", code: `import logging
import sys
import time
import pandas as pd

${LOGGING}

log.info(f"mulai: {time.strftime('%Y-%m-%d %H:%M:%S')}")
mulai = time.perf_counter()
orders = pd.read_csv("/data/app/orders.csv")
items = pd.read_csv("/data/app/order_items.csv")
log.info(f"extract: orders {len(orders)} baris, order_items {len(items)} baris, {time.perf_counter() - mulai:.2f} detik")`, note: "Jumlah barisnya 12.007 dan 28.495, sama dengan <code>count(*)</code> di <code>app.orders</code> dan <code>app.order_items</code>. Waktu mulai dan durasinya berbeda setiap kali dijalankan. <code>:.2f</code> di f-string membulatkan ke 2 angka desimal." }],
    },
    {
      title: "Sumber JSON: tipe kolom bisa berubah sendiri",
      html: `<p>Sumber berbentuk JSON Lines (satu objek JSON per baris) dibaca dengan <code>pd.read_json(path, lines=True)</code>. Menurut dokumentasi pandas, <code>lines=True</code> membaca berkas sebagai satu objek JSON per baris. Kebalikannya, <code>df.to_json(path, orient="records", lines=True)</code> menulis setiap baris DataFrame sebagai satu objek.</p>
<p>Contoh di bawah menulis <code>orders_batch2</code> sebagai JSON Lines, seperti kiriman sebuah aplikasi, lalu membacanya kembali. Isinya sama, tetapi tipenya tidak. <code>read_json</code> mencoba mengubah kolom yang namanya tampak seperti tanggal; menurut dokumentasinya, termasuk nama yang berakhiran <code>_at</code>. Jadi <code>updated_at</code> menjadi tanggal, sedangkan <code>order_ts</code> tetap teks. Dari CSV, keduanya teks.</p>
<p>Akibatnya: kalau dua sumber digabung tanpa menyeragamkan tipe, satu kolom bisa berisi teks dan tanggal bercampur, dan pengurutan atau perbandingannya gagal. Karena itu tahap transform selalu mengubah tipe sendiri dengan <code>pd.to_datetime(..., format=...)</code>, apa pun sumbernya.</p>`,
      examples: [{ lang: "py", code: `import pandas as pd

b = pd.read_csv("/data/raw/orders_batch2.csv")
b.to_json("/kerja/orders_batch2.jsonl", orient="records", lines=True)
with open("/kerja/orders_batch2.jsonl", encoding="utf-8") as f:
    print(f.readline().strip())

dari_json = pd.read_json("/kerja/orders_batch2.jsonl", lines=True)
print(len(b), len(dari_json))
print(pd.DataFrame({"dari CSV": b.dtypes, "dari JSON": dari_json.dtypes}))`, note: "<code>f.readline()</code> membaca satu baris saja. Kedua sumber berisi 365 baris. Perhatikan kolom <code>updated_at</code>: <code>str</code> dari CSV, <code>datetime64[us]</code> dari JSON." }],
    },
    {
      title: "Transform: membangun ulang mart.sales_monthly",
      html: `<p>Di Capstone A, <code>mart.sales_monthly</code> dibangun dengan SQL: satu baris per bulan tanggal pesanan, berisi jumlah pesanan berbeda, pelanggan berbeda, barang, nilai kotor (<code>qty * unit_price</code>), potongan, dan nilai bersih (kotor dikurangi potongan, tanpa ongkos kirim), dari semua isi pesanan apa pun statusnya. Fungsi <code>transform</code> di bawah menghitung hal yang sama dengan pandas: tambah kolom nilai, gabung isi pesanan dengan pesanan, ambil tahun dan bulan, lalu ringkas.</p>
<p>Dua kebiasaan penting di sini. <code>validate="many_to_one"</code> membuat merge berhenti kalau satu pesanan ternyata muncul dua kali di tabel pesanan, sehingga jumlah baris tidak berlipat tanpa ketahuan. Lalu hasilnya dicocokkan dengan angka yang sudah diketahui benar. Mart di capstone berisi 22 bulan, dan Oktober 2025 berisi 590 pesanan, 454 pelanggan, dan nilai bersih Rp274.329.100. Angka ini dihitung ulang dengan query untuk bab ini.</p>`,
      examples: [
        { lang: "py", code: `import logging
import sys
import time
import pandas as pd

${LOGGING}

${MART_FUNCS}

orders, items = extract()
mart = transform(orders, items)
print(len(mart))
print(mart.tail(2).to_string(index=False))`, note: "22 baris. Oktober 2025: 590 pesanan, 454 pelanggan, 1.924 barang, nilai bersih 274.329.100, sama dengan baris terakhir <code>mart.sales_monthly</code>." },
        { sql: `select extract(year from o.order_ts) as year, extract(month from o.order_ts) as month,
       count(distinct o.order_id) as order_count, count(distinct o.customer_id) as customer_count,
       sum(oi.qty) as qty, sum(oi.qty * oi.unit_price - oi.discount) as net_amount
from app.order_items as oi
join app.orders as o on o.order_id = oi.order_id
group by 1, 2
order by 1 desc, 2 desc
limit 2;`, note: "Query padanannya langsung dari tabel aplikasi. Di capstone, semua pesanan menemukan pasangan di dimensi tanggal, pelanggan, dan produk, sehingga hasilnya sama dengan mart." },
      ],
    },
    {
      title: "Load: Parquet dan database",
      html: `<p>Tujuan paling sederhana adalah berkas Parquet: <code>mart.to_parquet(path, index=False)</code>. Menulis ke alamat yang sama menimpa berkas lama, jadi menjalankannya dua kali tetap memberi 22 baris.</p>
<p>Untuk memuat ke database, pandas punya <code>df.to_sql(nama_tabel, con, if_exists=..., index=False)</code>. Menurut dokumentasi pandas, <code>con</code> bisa berupa <i>engine</i> SQLAlchemy (pustaka penghubung Python ke banyak jenis database) atau koneksi <code>sqlite3</code>. Pilihan <code>if_exists</code> menentukan apa yang terjadi kalau tabel sudah ada: <code>"fail"</code> (bawaan) memberi error, <code>"replace"</code> menghapus tabel lalu mengisinya lagi, <code>"append"</code> menambah baris, dan <code>"delete_rows"</code> mengosongkan isinya lalu mengisi lagi.</p>
<p>Contoh di bawah memakai SQLite, database ringan yang menurut dokumentasi Python disimpan di disk dan tidak butuh proses server terpisah. Modul <code>sqlite3</code> ikut terpasang di Python, sehingga bisa dicoba di sini. <code>pd.read_sql(query, con)</code> membaca hasil query menjadi DataFrame. Perhatikan <code>"append"</code>: dijalankan dua kali, barisnya dobel tanpa pesan error.</p>
<p>Di laptop, container PostgreSQL <code>pg18</code> dari bab PostgreSQL di laptop dihubungi lewat SQLAlchemy dengan driver psycopg (pustaka penghubung Python ke PostgreSQL). Pasang keduanya dengan <code>py -m pip install sqlalchemy "psycopg[binary]"</code>; tanda kutip di sekitar <code>psycopg[binary]</code> mengikuti dokumentasi psycopg. Alamat koneksinya berbentuk <code>postgresql+psycopg://pengguna:password@host:port/database</code>. Menurut dokumentasi SQLAlchemy, karakter khusus di password, termasuk <code>@</code>, harus ditulis dalam bentuk kode URL (misalnya <code>@</code> menjadi <code>%40</code>). Password diambil dari variabel lingkungan, bukan ditulis di kode:</p>
<pre>import os
from sqlalchemy import create_engine

engine = create_engine(f"postgresql+psycopg://postgres:{os.environ['TOKOKITA_DB_PASSWORD']}@localhost:5432/tokokita")
mart.to_sql("sales_monthly_py", engine, if_exists="replace", index=False)</pre>
<p><code>"replace"</code> aman diulang, tetapi selalu menulis seluruh tabel. Untuk mengganti satu bulan saja, pola yang umum adalah memuat hasil Python ke tabel bantu dengan <code>"replace"</code>, lalu menjalankan delete-insert atau upsert dengan SQL di dalam satu transaksi, seperti di bab load bertahap.</p>`,
      examples: [{ lang: "py", code: `import sqlite3
import pandas as pd

mart = pd.DataFrame({"year": [2025, 2025], "month": [9, 10],
                     "order_count": [544, 590], "net_amount": [259738400, 274329100]})
con = sqlite3.connect("/kerja/gudang.db")

for putaran in [1, 2]:
    mart.to_sql("sales_append", con, if_exists="append", index=False)
    mart.to_sql("sales_replace", con, if_exists="replace", index=False)

print(pd.read_sql("select count(*) as baris from sales_append", con))
print(pd.read_sql("select count(*) as baris from sales_replace", con))
con.close()`, note: "Setelah dua putaran, <code>sales_append</code> berisi 4 baris dan <code>sales_replace</code> 2 baris. Angka September dan Oktober diambil dari <code>mart.sales_monthly</code>." }],
    },
    {
      title: "Idempoten: tulis ulang partisi",
      html: `<p>Pipeline dijalankan ulang lebih sering dari yang dibayangkan: jadwal jalan dua kali, proses gagal di tengah lalu diulang, atau satu bulan perlu dihitung ulang. <b>Idempoten pipeline</b> berarti semua itu aman: isi tujuannya sama, tanpa baris dobel. Ada tiga cara yang dibahas di bab ini. Yang pertama adalah menulis ulang partisi.</p>
<p><b>Partisi</b> adalah potongan data yang disimpan terpisah menurut nilai satu kolom. <code>to_parquet(folder, partition_cols=["bulan"])</code> membuat satu subfolder per nilai, misalnya <code>bulan=2025-10/</code>. Jebakannya: menurut dokumentasi pyarrow, nama berkas di dalam subfolder memakai kode acak (<i>guid</i>) kalau tidak ditentukan, dan perilaku bawaannya (<code>"overwrite_or_ignore"</code>) mengabaikan data yang sudah ada dan hanya menimpa berkas yang namanya sama. Jadi menulis dua kali menghasilkan dua berkas per bulan, dan pembaca menghitung semuanya dua kali.</p>
<p>Perbaikannya: <code>existing_data_behavior="delete_matching"</code>, yang diteruskan pandas ke pyarrow. Menurut dokumentasi pyarrow, dengan pilihan ini folder partisi yang akan ditulis dihapus seluruhnya lebih dulu. Partisi yang tidak ikut ditulis tetap utuh, sehingga mengirim data Oktober saja hanya mengganti folder Oktober.</p>`,
      examples: [{ lang: "py", code: `import pandas as pd
from pathlib import Path

o = pd.read_csv("/data/app/orders.csv")
o["bulan"] = o["order_ts"].str[:7]
dua_bulan = o[o["bulan"].isin(["2025-09", "2025-10"])][["order_id", "bulan", "status"]]

for putaran in [1, 2]:
    dua_bulan.to_parquet("/kerja/salah", partition_cols=["bulan"], index=False)
    dua_bulan.to_parquet("/kerja/benar", partition_cols=["bulan"], index=False,
                         existing_data_behavior="delete_matching")

print("sumber:", len(dua_bulan), "baris")
for folder in ["/kerja/salah", "/kerja/benar"]:
    berkas = sorted(Path(folder).glob("*/*.parquet"))
    print(folder, len(berkas), "berkas,", len(pd.read_parquet(folder)), "baris")`, note: "Sumbernya 1.134 pesanan September dan Oktober 2025. Folder <code>salah</code> berisi 4 berkas dan 2.268 baris; folder <code>benar</code> berisi 2 berkas dan 1.134 baris." }],
    },
    {
      title: "Idempoten: upsert dengan pandas",
      html: `<p>Cara kedua untuk data yang bisa dikoreksi, seperti pesanan yang statusnya berubah. Upsert berarti tambah kalau kuncinya belum ada, ganti kalau sudah ada. Di pandas langkahnya tiga:</p>
<ol><li><code>pd.concat([lama, baru], ignore_index=True)</code> menyambung dua DataFrame ke bawah. <code>ignore_index=True</code> memberi nomor baris baru 0, 1, 2, dan seterusnya.</li>
<li>Urutkan menurut waktu perubahan <code>updated_at</code>.</li>
<li><code>drop_duplicates(subset="order_id", keep="last")</code> menyisakan versi terakhir, yaitu versi terbaru, untuk setiap pesanan.</li></ol>
<p><code>raw.orders_batch2</code> berisi 365 baris: 290 pesanan baru dan 75 koreksi status. Kolomnya sama dengan <code>app.orders</code>, tanpa <code>handled_by</code>. Karena itu hanya kolom yang ada di kedua sumber yang dipakai; kalau tidak, 75 pesanan koreksi akan kehilangan nilai <code>handled_by</code>-nya. Hasilnya 12.297 pesanan. Menjalankan upsert sekali lagi dengan berkas yang sama tidak mengubah apa pun, berbeda dengan sekadar menyambung yang menambah 365 baris setiap kali.</p>`,
      examples: [{ lang: "py", code: `import pandas as pd

KOLOM = ["order_id", "customer_id", "order_ts", "channel", "status", "shipping_fee", "voucher_code", "updated_at"]
lama = pd.read_csv("/data/app/orders.csv")[KOLOM]
baru = pd.read_csv("/data/raw/orders_batch2.csv")[KOLOM]
for df in [lama, baru]:
    df["updated_at"] = pd.to_datetime(df["updated_at"], format="%Y-%m-%d %H:%M:%S")

def upsert(lama, baru, kunci):
    gabung = pd.concat([lama, baru], ignore_index=True).sort_values("updated_at")
    return gabung.drop_duplicates(subset=kunci, keep="last")

sekali = upsert(lama, baru, "order_id")
dua_kali = upsert(sekali, baru, "order_id")
print(len(lama), len(baru), len(sekali), len(dua_kali))
print((sekali["status"] == "returned").sum(), (dua_kali["status"] == "returned").sum())
print("disambung dua kali:", len(pd.concat([lama, baru, baru])))`, note: "12.007 + 365 menjadi 12.297, sekali maupun dua kali. Pesanan returned bertambah dari 319 menjadi 334 karena 15 koreksi. Menyambung tanpa upsert memberi 12.737 baris." }],
    },
    {
      title: "Idempoten: sidik berkas dengan hashlib",
      html: `<p>Cara ketiga menjawab pertanyaan "berkas ini sudah pernah diproses belum?". Nama berkas tidak bisa dipercaya: partner bisa mengirim ulang isi yang sama dengan nama baru, atau isi baru dengan nama lama. Yang dibandingkan adalah isinya, lewat <b>sidik berkas</b>: hasil fungsi <i>hash</i> (fungsi yang mengubah data sepanjang apa pun menjadi teks pendek berukuran tetap).</p>
<p>Modul bawaan <code>hashlib</code> menyediakan algoritma seperti SHA-256; menurut dokumentasinya, <code>sha256</code> selalu tersedia. <code>hashlib.file_digest(f, "sha256")</code> (sejak Python 3.11) menghitung sidik dari berkas yang dibuka dalam mode biner. <code>.hexdigest()</code> memberi hasilnya sebagai teks berisi angka heksadesimal (0–9 dan a–f), 64 karakter untuk SHA-256.</p>
<p>Pipeline menyimpan daftar sidik berkas yang sudah selesai diproses. Sebelum memproses berkas, sidiknya dihitung; kalau sudah ada di daftar, berkas dilewati.</p>`,
      examples: [{ lang: "py", code: `import hashlib

def sidik(path):
    with open(path, "rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()

asal = "/data/raw/orders_batch2.csv"
with open(asal, "rb") as f:
    isi = f.read()
with open("/kerja/kiriman_ulang.csv", "wb") as f:
    f.write(isi)
with open("/kerja/satu_huruf_beda.csv", "wb") as f:
    f.write(isi.replace(b"completed", b"Completed", 1))

print(sidik(asal))
print(len(sidik(asal)))
print(sidik("/kerja/kiriman_ulang.csv") == sidik(asal))
print(sidik("/kerja/satu_huruf_beda.csv") == sidik(asal))`, note: "Berkas bernama lain dengan isi yang sama memberi sidik yang sama (True). Mengganti satu huruf saja memberi sidik yang berbeda (False). <code>isi.replace(b\"completed\", b\"Completed\", 1)</code> mengganti kemunculan pertama saja; awalan <code>b</code> menandai nilai byte." }],
    },
    {
      title: "Load bertahap dengan watermark",
      html: `<p>Bab load bertahap menyimpan watermark di tabel <code>etl.load_watermark</code>. Pipeline Python menyimpannya di berkas JSON, misalnya <code>_state/state.json</code>. Langkahnya sama:</p>
<ol><li>Baca watermark. Saat pertama kali, isinya <code>updated_at</code> terbesar di <code>app.orders</code>: 31 Oktober 2025 pukul 23:20:33.</li>
<li>Ambil baris sumber dengan <code>updated_at &gt;= watermark</code>. Tanda <code>&gt;=</code> dipakai bersama upsert, sehingga baris yang waktunya sama dengan watermark dibaca ulang tanpa menjadi dobel.</li>
<li>Upsert ke staging dan tulis berkasnya.</li>
<li><b>Baru setelah itu</b> simpan watermark baru dan sidik berkasnya. Kalau urutannya terbalik dan penulisan gagal, baris itu tidak akan pernah diambil lagi.</li></ol>
<p>Fungsi <code>jalankan</code> di bawah menggabungkan semua cara di bab ini. Pada pemanggilan pertama, staging belum ada, jadi pipeline memuat penuh <code>app.orders</code> lebih dulu. Lalu 365 baris batch2 masuk dengan upsert, dan watermark bergeser ke 8 November 2025 pukul 00:02. Pemanggilan kedua dengan berkas yang sama langsung dilewati karena sidiknya sudah tercatat. Kalau partner mengirim ulang isi yang sama dengan nama lain, sidiknya sama dan berkas itu juga dilewati.</p>`,
      examples: [{ lang: "py", code: `${PIPELINE}

jalankan("/data/raw/orders_batch2.csv")
jalankan("/data/raw/orders_batch2.csv")

hasil = pd.read_parquet(STAGING)
oktober = hasil[(hasil["order_ts"] >= "2025-10-01") & (hasil["order_ts"] < "2025-11-01")]
print(len(hasil), len(oktober))
with open(STATE, encoding="utf-8") as f:
    print(json.load(f)["watermark"])`, note: "Staging berisi 12.297 pesanan, 630 di antaranya dipesan Oktober 2025 (sebelumnya 590), karena batch2 membawa 40 pesanan baru yang tanggal pesanannya (order_ts) di Oktober 2025 (25 sampai 31 Oktober), tetapi belum ada di app.orders. Angka ini sama dengan hasil bab load bertahap." }],
    },
    {
      title: "Di pekerjaan dan di DP-700",
      html: `<p>Pola di bab ini muncul di panduan ujian DP-700. Domain "Ingest and transform data" memuat kemampuan merancang dan menerapkan <i>full and incremental data loads</i> (load penuh dan load bertahap), serta menangani data dobel, kosong, dan terlambat datang. Panduan itu juga menyebut <i>notebook</i> (dokumen berisi sel kode) sebagai salah satu pilihan untuk transformasi data, dan kemampuan memilih antara <i>pipeline</i> Fabric dan notebook.</p>
<p>Saranku untuk wawancara kerja: kalau ditanya "apa yang terjadi kalau pipeline-mu dijalankan dua kali?", jawab dengan cara yang benar-benar kamu pakai: tulis ulang partisi, upsert dengan kunci, sidik berkas, dan watermark yang disimpan setelah data tertulis.</p>`,
    },
  ],
  tsql: [],
  summary: [
    "Pipeline = extract → transform → load. Tulis setiap tahap sebagai fungsi, dan catat jumlah baris serta durasinya di log.",
    "ETL mengubah data di Python sebelum dimuat; ELT memuat apa adanya lalu mengubahnya dengan SQL. Simpan selalu salinan mentah di lapisan raw (bronze).",
    "Folder per lapisan (raw/staging/mart atau bronze/silver/gold) adalah konvensi, bukan aturan baku.",
    "<code>time.perf_counter()</code> untuk durasi; <code>time.time()</code> dan <code>time.strftime()</code> untuk mencatat waktu.",
    "Seragamkan tipe kolom sendiri dengan <code>pd.to_datetime(..., format=...)</code>: CSV dan JSON bisa memberi tipe yang berbeda untuk kolom yang sama.",
    "<code>to_sql(..., if_exists=\"append\")</code> dan <code>to_parquet(..., partition_cols=...)</code> menggandakan data kalau diulang. Pakai <code>\"replace\"</code>, <code>existing_data_behavior=\"delete_matching\"</code>, atau tabel bantu + SQL dalam satu transaksi.",
    "Upsert di pandas: <code>concat</code> → urutkan menurut <code>updated_at</code> → <code>drop_duplicates(subset=kunci, keep=\"last\")</code>.",
    "Sidik SHA-256 dari <code>hashlib.file_digest</code> mengenali isi berkas yang sudah diproses, apa pun namanya.",
    "Watermark: baca, ambil <code>&gt;=</code>, upsert, tulis data, baru simpan watermark baru.",
  ],
  drills: [
    { id: "pipe-01-01", kind: "choice", prompt: "Skrip Python menyalin <code>orders_batch2.csv</code> apa adanya ke tabel <code>raw.orders_batch2</code> di PostgreSQL. Pembersihan dan perhitungan ringkasan dikerjakan sesudahnya dengan query SQL di database. Pola apa ini?",
      options: ["ETL", "ELT", "Bukan keduanya, karena memakai Python", "Load bertahap"], answer: 1,
      why: "Data dimuat apa adanya lebih dulu (extract, load), lalu diubah di tempat penyimpanannya dengan SQL (transform). Itu ELT. Kalau Python yang membersihkan dan hanya hasil akhirnya yang dimuat, polanya ETL.",
      hint: "Perhatikan di mana transform dikerjakan: sebelum atau sesudah data masuk database." },
    { id: "pipe-01-02", kind: "choice", prompt: "Pipeline harian menulis ringkasan ke database dengan <code>df.to_sql(\"sales_monthly\", con, if_exists=\"append\", index=False)</code>. Suatu hari jadwalnya tidak sengaja jalan dua kali. Apa akibatnya?",
      options: ["Error karena tabel sudah ada", "Tidak ada akibat, pandas melewati baris yang sudah ada", "Setiap baris hari itu tersimpan dua kali, tanpa pesan error", "Tabel dikosongkan lalu diisi sekali"], answer: 2,
      why: "<code>\"append\"</code> hanya menambah baris; pandas tidak memeriksa apakah baris yang sama sudah ada. Error hanya muncul dengan <code>\"fail\"</code>, dan pengosongan terjadi dengan <code>\"replace\"</code> atau <code>\"delete_rows\"</code>. Contoh SQLite di bab ini memberi 4 baris dari 2 baris sumber.",
      hint: "Ingat hasil tabel <code>sales_append</code> di contoh." },
    { id: "pipe-01-03", kind: "choice", prompt: "Pipeline bertahap menyimpan watermark baru ke <code>state.json</code> <b>sebelum</b> menulis berkas staging. Penulisan staging lalu gagal karena disk penuh, dan pipeline dijalankan ulang besok. Apa yang terjadi pada baris yang gagal ditulis?",
      options: ["Dibaca ulang besok, karena watermark tidak berpengaruh", "Hilang: watermark sudah melewatinya, jadi baris itu tidak diambil lagi", "Tertulis dua kali besok", "Pipeline besok berhenti dengan error"], answer: 1,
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
    { id: "pipe-01-06", kind: "py", prompt: "Fungsi <code>muat</code> dipanggil dua kali, seperti pipeline yang jalan dua kali. Ubah isinya supaya idempoten: setelah dua kali, tabel <code>sales</code> di SQLite tetap berisi 2 baris. Kode pemeriksa mencetak jumlah baris tabel itu.",
      setup: `import sqlite3
import pandas as pd
mart = pd.DataFrame({"year": [2025, 2025], "month": [9, 10], "order_count": [544, 590]})`,
      start: `def muat(df, con):
    df.to_sql("sales", con, if_exists="append", index=False)

con = sqlite3.connect("/kerja/gudang.db")
muat(mart, con)
muat(mart, con)`,
      solution: `def muat(df, con):
    df.to_sql("sales", con, if_exists="replace", index=False)

con = sqlite3.connect("/kerja/gudang.db")
muat(mart, con)
muat(mart, con)`,
      check: `print(pd.read_sql("select count(*) as baris from sales", con)["baris"].iloc[0])`,
      why: "<code>\"replace\"</code> menghapus tabel lalu mengisinya lagi, sehingga hasil putaran kedua sama dengan putaran pertama. <code>\"delete_rows\"</code> juga lulus: isi tabel dikosongkan lalu diisi lagi. Dengan <code>\"append\"</code>, isinya 4 baris.",
      hint: "Ganti nilai <code>if_exists</code>. Baca lagi daftar pilihannya di bagian Load." },
    { id: "pipe-01-07", kind: "py", prompt: "Kode di bawah menulis pesanan September dan Oktober 2025 sebagai Parquet berpartisi per bulan, dua kali. Perbaiki penulisannya supaya dataset tidak berisi baris dobel. Kode pemeriksa mencetak jumlah berkas dan jumlah baris yang terbaca.",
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
    { id: "pipe-01-09", kind: "py", prompt: "Watermark tersimpan di <code>/kerja/state.json</code> (sudah disiapkan). Baca watermark itu, ambil baris <code>/data/raw/orders_batch2.csv</code> dengan <code>updated_at &gt;=</code> watermark, lalu simpan watermark baru (nilai <code>updated_at</code> terbesar dari baris yang diambil, sebagai teks) ke berkas yang sama. Cetak satu baris: jumlah baris yang diambil dan watermark baru, dipisah spasi. Kode pemeriksa lalu mencetak isi watermark di berkas.",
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
    { id: "pipe-01-11", kind: "number", prompt: "Setelah upsert seperti soal sebelumnya, berapa pesanan yang dipesan (<code>order_ts</code>) pada Oktober 2025?",
      answerPy: `import pandas as pd

KOLOM = ["order_id", "customer_id", "order_ts", "channel", "status", "shipping_fee", "voucher_code", "updated_at"]
hasil = pd.concat([pd.read_csv("/data/app/orders.csv")[KOLOM], pd.read_csv("/data/raw/orders_batch2.csv")[KOLOM]], ignore_index=True)
hasil = hasil.sort_values("updated_at").drop_duplicates(subset="order_id", keep="last")
print((hasil["order_ts"].str[:7] == "2025-10").sum())`,
      why: "630. Sebelum batch2 ada 590 pesanan Oktober; batch2 membawa 40 pesanan baru ber-order_ts Oktober 2025 yang belum ada di app.orders. Inilah alasan periode yang sudah dilaporkan kadang harus dihitung ulang.",
      hint: "Ambil 7 huruf pertama <code>order_ts</code> (tahun-bulan) dan hitung yang bernilai <code>2025-10</code>." },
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
  ],
};
