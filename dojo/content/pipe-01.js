// Bab 1 pipeline: arti pipeline, ETL lawan ELT di Python, struktur folder (raw/staging/mart, medallion),
// extract → transform → load (Parquet dan database), idempoten (tulis ulang partisi, upsert, sidik berkas dengan hashlib),
// mencatat waktu dan jumlah baris (time, logging), load bertahap dengan watermark.
// Klaim tentang alat dicek ke situs dokumentasi resmi (docs.python.org, pandas.pydata.org, arrow.apache.org,
// learn.microsoft.com, docs.sqlalchemy.org, psycopg.org) dan ke docstring pandas 3.0.2 di mesin; daftar lengkapnya di
// docs/riset/2026-11-27-sumber-pipe-01.md. Angka data dihitung dengan Python di Pyodide dan dicocokkan dengan tools/query.mjs.
import { drills, LOGGING, MART_FUNCS } from "./soal/pipe-01.js";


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
  drills,
};
