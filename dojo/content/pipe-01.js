// Bab 1 pipeline: extract/transform/load, ETL lawan ELT di Python, idempoten (append lawan replace, tulis ulang partisi,
// upsert, sidik berkas), struktur folder, log waktu dan jumlah baris, watermark.
// Kasus: tim keuangan minta ringkasan bulanan mart.sales_monthly disegarkan setiap pagi.
// Potongan kecilnya delapan pesanan 104487–104494, lalu pesanan 111445, 111456, 111470, 112008 untuk upsert.
// Catatan sumber: docs/riset/2026-11-27-sumber-pipe-01.md. Angka data dicocokkan dengan tools/query.mjs.
import { drills, LOGGING } from "./soal/pipe-01.js";

const DELAPAN = `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
items = pd.read_csv("/data/app/order_items.csv")
orders = orders[orders["order_id"].between(104487, 104494)]
items = items[items["order_id"].isin(orders["order_id"])].copy()

def ringkas(orders, items):
    items["net_amount"] = items["qty"] * items["unit_price"] - items["discount"]
    gabung = items.merge(orders, on="order_id", validate="many_to_one")
    gabung["bulan"] = gabung["order_ts"].str[:7]
    return gabung.groupby("bulan").agg(
        order_count=("order_id", "nunique"),
        qty=("qty", "sum"),
        net_amount=("net_amount", "sum"),
    ).reset_index()`;

const PIPELINE = `import hashlib
import json
from pathlib import Path
import pandas as pd

STAGING = Path("/kerja/staging_orders.parquet")
STATE = Path("/kerja/state.json")
KOLOM = ["order_id", "customer_id", "order_ts", "channel", "status", "shipping_fee", "voucher_code", "updated_at"]

def sidik(path):
    with open(path, "rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()

def baca_orders(path):
    df = pd.read_csv(path)[KOLOM]
    df["updated_at"] = pd.to_datetime(df["updated_at"], format="%Y-%m-%d %H:%M:%S")
    return df

def simpan_state(state):
    with open(STATE, "w", encoding="utf-8") as f:
        json.dump(state, f)

def muatan_pertama():
    awal = baca_orders("/data/app/orders.csv")
    awal.to_parquet(STAGING, index=False)
    simpan_state({"watermark": str(awal["updated_at"].max()), "sidik": []})
    print("muatan pertama:", len(awal), "baris")

def jalankan(berkas_baru):
    if not STAGING.exists():
        muatan_pertama()
    with open(STATE, encoding="utf-8") as f:
        state = json.load(f)
    kode = sidik(berkas_baru)
    if kode in state["sidik"]:
        print("dilewati, isinya sudah pernah diproses")
        return
    lama = pd.read_parquet(STAGING)
    baru = baca_orders(berkas_baru)
    baru = baru[baru["updated_at"] >= pd.Timestamp(state["watermark"])]
    hasil = pd.concat([lama, baru], ignore_index=True).sort_values("updated_at")
    hasil = hasil.drop_duplicates(subset="order_id", keep="last")
    hasil.to_parquet(STAGING, index=False)
    state["watermark"] = str(hasil["updated_at"].max())
    state["sidik"].append(kode)
    simpan_state(state)
    print("diproses:", len(baru), "baris masuk, staging", len(hasil), "baris, watermark", state["watermark"])`;

export default {
  id: "pipe-01",
  part: "pipeline",
  title: "Pipeline ETL/ELT di Python",
  topik: "extract, transform, load, to_sql, partisi Parquet, upsert, hashlib, time, watermark",
  lead: "Tim keuangan minta ringkasan penjualan bulanan yang segar setiap pagi. Di bab ini kamu menulis skripnya, menjalankannya dua kali untuk melihat apa yang rusak, lalu membuatnya aman diulang dan hanya mengambil data yang baru.",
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
      title: "Ringkasan bulanan, setiap pagi",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Finance team, chat</b><p>Can you refresh the monthly sales summary every morning? It must still be correct if the job runs twice.</p></blockquote>
<p>Dua hal yang menentukan: <i>every morning</i> (setiap pagi, jadi tanpa kamu) dan <i>still correct if the job runs twice</i> (tetap benar walau jalan dua kali). Ringkasan yang diminta sudah kamu kenal dari capstone: <code>mart.sales_monthly</code>, satu baris per bulan.</p>
<p>Mulai dari delapan pesanan Sabtu 21 September 2024. Isinya 14 baris barang, dan inilah nilai tiap pesanannya:</p>`,
        { tabel: "select o.order_id, o.status, sum(oi.qty)::int as qty, sum(oi.qty * oi.unit_price - oi.discount)::bigint as net from app.orders o join app.order_items oi on oi.order_id = o.order_id where o.order_id between 104487 and 104494 group by o.order_id, o.status order by o.order_id",
          judul: "Delapan pesanan", kolom: ["Nomor", "Status", "Barang", "Nilai bersih (Rp)"] },
        `<p>Nilai bersih berarti <code>qty * unit_price - discount</code>, tanpa ongkir, dan semua status ikut dihitung. Skripnya punya tiga tahap. <b>Extract</b> (mengambil) membaca sumber, <b>transform</b> (mengubah) menggabung dan meringkas, <b>load</b> (memuat) menyimpan hasil. Rangkaian otomatis seperti ini disebut <b>pipeline</b>.</p>
<ol class="alur"><li>Extract <small>baca CSV</small></li><li>Transform <small>gabung, ringkas</small></li><li>Load <small>simpan hasil</small></li></ol>
<p>Di Dojo, <code>/data/app/*.csv</code> adalah salinan tabel aplikasi, dan <code>/data/raw/*.csv</code> adalah berkas mentah yang diterima apa adanya. Dua tahap pertama untuk delapan pesanan:</p>`,
        { lang: "py", code: `${DELAPAN}

hasil = ringkas(orders, items)
print(hasil.to_string(index=False))`, note: "Satu baris untuk September 2024: 8 pesanan, 24 barang, nilai bersih 3.061.200, sama dengan jumlah tabel di atas. <code>validate=\"many_to_one\"</code> membuat merge berhenti kalau satu pesanan muncul dua kali di tabel pesanan, supaya baris tidak berlipat diam-diam." },
        `<h3>Di mana mengubahnya?</h3>
<p>Di bab gudang data ada dua urutan. <b>ETL</b>: Python membaca, mengubah, lalu hanya menulis hasil akhir, seperti contoh di atas. <b>ELT</b>: Python hanya menyalin berkas apa adanya ke tabel <code>raw</code> di database, lalu SQL yang mengubahnya, seperti di Capstone A. Pekerjaan nyata sering mencampur keduanya: simpan salinan mentah dulu, baru ubah dengan pandas.</p>`,
      ],
      cek: {
        q: "Aturan pembulatan di ringkasan ternyata salah dan harus dihitung ulang untuk tiga bulan lalu. Skripmu hanya menulis hasil akhir, tanpa menyimpan salinan data mentah. Apa risikonya?",
        opsi: [
          { t: "Tidak ada risiko, hasil akhir bisa dibalik", kenapa: "Angka yang sudah diringkas tidak bisa dipecah kembali menjadi baris barang." },
          { t: "Data lama mungkin sudah berubah di sumber", benar: true, kenapa: "Tanpa salinan mentah, kamu tidak bisa membangun ulang dari keadaan yang sama persis." },
          { t: "Skrip akan menolak berjalan dua kali", kenapa: "Skrip tidak tahu apa pun tentang salinan mentah. Ia tetap berjalan." },
        ],
      },
      latihan: ["pipe-01-01"],
    },
    {
      title: "Jadwalnya jalan dua kali. Angkanya?",
      isi: [
        `<p>Hasil ringkasan harus disimpan di database. Pandas punya <code>df.to_sql(nama_tabel, con, if_exists=..., index=False)</code>. Di sini dipakai SQLite, database ringan yang disimpan di satu berkas tanpa server, lewat modul bawaan <code>sqlite3</code>. <code>con</code> bisa berupa koneksi <code>sqlite3</code> atau <i>engine</i> SQLAlchemy (pustaka penghubung Python ke banyak jenis database).</p>
<p>Pilihan yang paling terasa wajar adalah <code>"append"</code>: tambahkan saja baris baru. Jalankan pemuatannya dua kali, seperti jadwal yang tidak sengaja dobel:</p>`,
        { lang: "py", code: `${DELAPAN}

import sqlite3

hasil = ringkas(orders, items)
con = sqlite3.connect("/kerja/gudang.db")
for putaran in [1, 2]:
    hasil.to_sql("sales_append", con, if_exists="append", index=False)
    hasil.to_sql("sales_replace", con, if_exists="replace", index=False)

for tabel in ["sales_append", "sales_replace"]:
    cek = pd.read_sql(f"select count(*) as baris, sum(net_amount) as total from {tabel}", con)
    print(tabel, cek["baris"][0], "baris, total", cek["total"][0])
con.close()`, tebak: "Berapa total di tabel pertama?", note: "<code>sales_append</code> berisi 2 baris dan totalnya 6.122.400, dua kali lipat, tanpa pesan error. <code>sales_replace</code> tetap 1 baris dan 3.061.200. <code>pd.read_sql</code> membaca hasil query menjadi DataFrame." },
        `<div class="tw"><table class="t"><tr><th><code>if_exists</code></th><th>Kalau tabel sudah ada</th></tr>
<tr><td><code>"fail"</code> (bawaan)</td><td>error</td></tr>
<tr><td><code>"replace"</code></td><td>tabel dihapus, lalu diisi lagi</td></tr>
<tr><td><code>"append"</code></td><td>baris ditambahkan</td></tr>
<tr><td><code>"delete_rows"</code></td><td>isinya dikosongkan, lalu diisi lagi</td></tr></table></div>
<p>Sifat "dijalankan sekali atau berkali-kali, hasilnya sama" disebut <b>idempoten pipeline</b>. Itu yang diminta tim keuangan. Jadwal bisa jalan dua kali, atau proses gagal di tengah lalu diulang.</p>
<p><code>"replace"</code> aman diulang tetapi selalu menulis seluruh tabel. Untuk mengganti satu bulan saja, pola umumnya memuat hasil ke tabel bantu dengan <code>"replace"</code>, lalu delete-insert atau upsert dengan SQL dalam satu transaksi, seperti di bab load bertahap.</p>`,
      ],
      cek: {
        q: "Rekanmu memakai <code>if_exists=\"append\"</code> dan beralasan: \"Jadwal kami tidak pernah jalan dua kali.\" Kapan asumsi itu paling mudah runtuh?",
        opsi: [
          { t: "Saat proses gagal di tengah lalu diulang orang", benar: true, kenapa: "Sebagian baris mungkin sudah masuk, dan putaran ulang menambahkannya lagi." },
          { t: "Saat tabel tujuan sudah berisi banyak baris", kenapa: "Ukuran tabel tidak membuat <code>append</code> memeriksa apa pun atau berubah." },
          { t: "Saat pandas diperbarui ke versi yang lebih baru", kenapa: "Arti <code>append</code> tetap menambah baris di tabel yang sudah ada." },
        ],
      },
      latihan: ["pipe-01-02", "pipe-01-06"],
    },
    {
      title: "Berapa baris terbaca, berapa lama?",
      isi: [
        `<p>Besok pagi ringkasannya terlihat aneh, dan yang pertama ditanyakan: berapa baris yang terbaca, dan prosesnya berapa lama? Jawabannya harus ada di log setiap tahap, memakai <code>logging</code> dari bab sebelumnya.</p>
<p>Modul bawaan <code>time</code> punya dua cara mengukur waktu. <code>time.perf_counter()</code> dipakai untuk durasi, seperti stopwatch: panggil sebelum dan sesudah, lalu hitung selisihnya. Angkanya sendiri tidak berarti apa-apa. <code>time.time()</code> memberi detik sejak 1 Januari 1970 00:00 UTC (waktu standar dunia), cocok untuk mencatat kapan proses dimulai, dan <code>time.strftime(format)</code> mengubah waktu saat ini menjadi teks.</p>
<p>Sekarang seluruh data, dengan tiap tahap jadi satu fungsi supaya bisa diuji sendiri:</p>`,
        { lang: "py", code: `import logging
import sys
import time
import pandas as pd

${LOGGING}

def extract():
    orders = pd.read_csv("/data/app/orders.csv")
    items = pd.read_csv("/data/app/order_items.csv")
    log.info(f"extract: orders {len(orders)}, order_items {len(items)}")
    return orders, items

def transform(orders, items):
    items["net_amount"] = items["qty"] * items["unit_price"] - items["discount"]
    orders["order_ts"] = pd.to_datetime(orders["order_ts"], format="%Y-%m-%d %H:%M:%S")
    gabung = items.merge(orders[["order_id", "customer_id", "order_ts"]], on="order_id", validate="many_to_one")
    gabung["year"] = gabung["order_ts"].dt.year
    gabung["month"] = gabung["order_ts"].dt.month
    mart = gabung.groupby(["year", "month"]).agg(
        order_count=("order_id", "nunique"),
        customer_count=("customer_id", "nunique"),
        qty=("qty", "sum"),
        net_amount=("net_amount", "sum"),
    ).reset_index()
    log.info(f"transform: {len(gabung)} baris barang -> {len(mart)} bulan")
    return mart

mulai = time.perf_counter()
orders, items = extract()
mart = transform(orders, items)
durasi = time.perf_counter() - mulai
log.info("selesai di bawah 60 detik: %s", durasi < 60)
print(mart.tail(2).to_string(index=False))`, note: "Ada 12.007 pesanan dan 28.495 baris barang menjadi 22 bulan. Oktober 2025: 590 pesanan, 454 pelanggan, nilai bersih 274.329.100. Di pekerjaan, lamanya ikut dicatat, misalnya <code>log.info(\"selesai dalam %.2f detik\", durasi)</code>; <code>%.2f</code> berarti dua angka di belakang koma. Di sini tidak dicetak, karena angkanya berubah tiap kali jalan." },
        `<p>Cocokkan dengan angka yang sudah diketahui benar. Query langsung ke tabel aplikasi:</p>`,
        { sql: `select extract(year from o.order_ts) as year, extract(month from o.order_ts) as month,
       count(distinct o.order_id) as order_count, count(distinct o.customer_id) as customer_count,
       sum(oi.qty) as qty, sum(oi.qty * oi.unit_price - oi.discount) as net_amount
from app.order_items as oi
join app.orders as o on o.order_id = oi.order_id
group by 1, 2
order by 1 desc, 2 desc
limit 2;`, note: "Sama persis dengan dua baris terakhir hasil pandas." },
        `<h3>Kalau sumbernya JSON</h3>
<p>Aplikasi lain mengirim JSON Lines (satu objek JSON per baris). Tulis dengan <code>df.to_json(path, orient="records", lines=True)</code>, baca dengan <code>pd.read_json(path, lines=True)</code>. <code>orient="records"</code> berarti satu baris tabel menjadi satu objek.</p>`,
        { lang: "py", code: `import pandas as pd

b = pd.read_csv("/data/raw/orders_batch2.csv")
b.to_json("/kerja/batch2.jsonl", orient="records", lines=True)
dari_json = pd.read_json("/kerja/batch2.jsonl", lines=True)
print(len(b), len(dari_json))
print(b["updated_at"].dtype, dari_json["updated_at"].dtype)
print(b["order_ts"].dtype, dari_json["order_ts"].dtype)`, note: "Isinya sama, 365 baris, tetapi <code>updated_at</code> menjadi tanggal dari JSON dan teks dari CSV. <code>read_json</code> mengubah kolom yang namanya tampak seperti tanggal, termasuk yang berakhiran <code>_at</code>, sedangkan <code>order_ts</code> tetap teks. Karena itu transform selalu mengubah tipe sendiri dengan <code>pd.to_datetime(..., format=...)</code>." },
      ],
      cek: {
        q: "Log semalam menunjukkan <code>extract: orders 12007, order_items 0</code>, lalu <code>transform</code> selesai tanpa error. Apa yang sebaiknya kamu pikirkan?",
        opsi: [
          { t: "Aman, karena tidak ada error sama sekali", kenapa: "Merge dengan tabel kosong tetap berjalan dan hasilnya kosong, tanpa keluhan." },
          { t: "Berkas barang kosong atau salah, ringkasannya tidak bisa dipakai", benar: true, kenapa: "Jumlah barislah yang membongkarnya. Pipeline baik berhenti kalau sumbernya kosong." },
          { t: "Durasinya perlu dicatat lebih teliti", kenapa: "Masalahnya ada di isi sumber, bukan di lamanya proses." },
        ],
      },
      latihan: ["pipe-01-04", "pipe-01-05"],
    },
    {
      title: "Berkas hasilnya ditaruh di mana?",
      isi: [
        `<p>Rekanmu membuka folder proyek dan menemukan <code>data_final_v2.csv</code> dan <code>data_final_v3_benar.csv</code>. Folder pipeline tidak punya aturan baku, hanya <b>konvensi</b> (kebiasaan yang disepakati tim): satu folder per lapisan.</p>
<pre>tokokita/
  raw/2025-11-08/orders_batch2.csv   salinan apa adanya, per tanggal terima
  staging/orders.parquet             sudah dirapikan, tipe benar
  mart/sales_monthly.parquet         ringkasan siap pakai
  _state/state.json                  watermark dan berkas yang sudah diproses
  pipeline.py                        kode</pre>
<p>Nama lain yang sering dipakai adalah lapisan medallion. Menurut Microsoft Fabric, ini pola menata data di lakehouse dan cara yang direkomendasikan untuk Fabric: <i>bronze</i> (persis seperti saat datang), <i>silver</i> (kesalahan diperbaiki, format seragam, duplikat dibuang), <i>gold</i> (disusun untuk laporan). Jadi <code>raw</code>, <code>staging</code>, <code>mart</code> kira-kira sama dengan ketiganya, dan dokumentasinya menyarankan tiap lapisan di lakehouse atau warehouse sendiri.</p>
<p>Salinan di <code>raw</code> dibuat dalam <b>mode biner</b>: <code>"rb"</code> untuk baca, <code>"wb"</code> untuk tulis. Isinya berupa <code>bytes</code>, tidak diubah encoding, dan <code>encoding</code> tidak ditulis. Salinannya sama sampai byte terakhir.</p>`,
        { lang: "py", code: `from pathlib import Path

asal = Path("/data/raw/orders_batch2.csv")
tujuan = Path("/kerja/tokokita/raw/2025-11-08") / asal.name
tujuan.parent.mkdir(parents=True, exist_ok=True)

with open(asal, "rb") as f_in, open(tujuan, "wb") as f_out:
    isi = f_in.read()
    f_out.write(isi)

print(type(isi), isi[:30])
print(asal.stat().st_size, tujuan.stat().st_size)`, note: "Awalan <code>b'...'</code> menandai byte, bukan teks. Keduanya 26.947 byte. Tanggal folder hanya contoh tanggal terima. <code>raw</code> tidak pernah diubah tahap berikutnya." },
        `<p>Hasil akhir paling sederhana disimpan sebagai Parquet dengan <code>mart.to_parquet(path, index=False)</code>. Menulis ke alamat yang sama menimpa berkas lama, jadi aman diulang.</p>
<h3>Ke PostgreSQL di laptop</h3>
<p>Container <code>pg18</code> dari bab PostgreSQL di laptop dihubungi lewat SQLAlchemy dengan driver psycopg (penghubung Python ke PostgreSQL): <code>py -m pip install sqlalchemy "psycopg[binary]"</code>. Alamatnya <code>postgresql+psycopg://pengguna:password@host:port/database</code>. Karakter khusus di password ditulis sebagai kode URL, misalnya <code>@</code> menjadi <code>%40</code>. Password diambil dari variabel lingkungan, bukan ditulis di kode.</p>
<pre>import os
from sqlalchemy import create_engine

engine = create_engine(f"postgresql+psycopg://postgres:{os.environ['TOKOKITA_DB_PASSWORD']}@localhost:5432/tokokita")
mart.to_sql("sales_monthly_py", engine, if_exists="replace", index=False)</pre>`,
      ],
      cek: {
        q: "Aturan pembersihan tanggal ternyata membaca hari dan bulan terbalik. Folder mana yang membuat kamu bisa memperbaikinya tanpa meminta ulang data ke partner?",
        opsi: [
          { t: "<code>mart</code>, karena sudah diringkas", kenapa: "Ringkasan sudah memakai tanggal yang salah dan tidak bisa dipecah kembali." },
          { t: "<code>raw</code>, karena isinya belum diubah", benar: true, kenapa: "Dari salinan asli, tahap staging dan mart bisa dijalankan lagi dengan aturan baru." },
          { t: "<code>_state</code>, karena mencatat semuanya", kenapa: "Isinya hanya catatan pipeline, bukan data pesanan." },
        ],
      },
      latihan: ["pipe-01-14"],
    },
    {
      title: "Satu folder per bulan, lalu barisnya dobel",
      isi: [
        `<p>Tim keuangan sering hanya butuh Oktober. Supaya satu bulan bisa ditulis ulang tanpa menyentuh yang lain, data dipecah menjadi <b>partisi</b>: <code>to_parquet(folder, partition_cols=["bulan"])</code> membuat satu subfolder per bulan, misalnya <code>bulan=2025-10/</code>.</p>
<p>Ada jebakan. Nama berkas di dalam subfolder memakai kode acak, dan perilaku bawaan pyarrow (<code>"overwrite_or_ignore"</code>) hanya menimpa berkas bernama sama. Putaran kedua menambah berkas baru di samping yang lama. Perbaikannya <code>existing_data_behavior="delete_matching"</code>, yang diteruskan pandas ke pyarrow: folder partisi yang akan ditulis dihapus lebih dulu, sedangkan partisi lain tetap utuh.</p>`,
        { lang: "py", code: `import pandas as pd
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
    berkas = list(Path(folder).glob("*/*.parquet"))
    print(folder, len(berkas), "berkas,", len(pd.read_parquet(folder)), "baris")`, note: "Sumbernya 1.134 pesanan September dan Oktober 2025. <code>salah</code> berisi 4 berkas dan 2.268 baris, <code>benar</code> 2 berkas dan 1.134 baris." },
      ],
      cek: {
        q: "Kamu hanya mengirim data Oktober ke dataset berpartisi dengan <code>delete_matching</code>. Apa yang terjadi pada folder <code>bulan=2025-09</code>?",
        opsi: [
          { t: "Ikut dihapus, karena tidak ada di kiriman", kenapa: "Yang dihapus hanya folder yang akan ditulis, bukan yang tidak disebut." },
          { t: "Tetap utuh, hanya Oktober yang diganti", benar: true, kenapa: "Karena itu partisi cocok untuk menghitung ulang satu bulan saja." },
          { t: "Error, karena partisinya tidak lengkap", kenapa: "Menulis sebagian partisi adalah pemakaian yang wajar." },
        ],
      },
      latihan: ["pipe-01-07"],
    },
    {
      title: "Ada 75 pesanan yang statusnya dikoreksi",
      isi: [
        `<p>Kiriman <code>raw.orders_batch2</code> berisi 365 baris: 290 pesanan baru dan 75 koreksi pesanan lama. Kalau disambung begitu saja, pesanan yang dikoreksi muncul dua kali. Yang dibutuhkan: tambah kalau nomornya belum ada, ganti kalau sudah ada. Ini yang disebut upsert. Coba dengan beberapa nomor:</p>`,
        { judul: "Upsert empat pesanan", langkah: [
          { t: "<p>Data lama di staging, tiga pesanan:</p>", tabel: "select order_id, status, to_char(updated_at, 'YYYY-MM-DD HH24:MI') as updated_at from app.orders where order_id in (111445, 111456, 111470) order by order_id" },
          { t: "<p>Kiriman baru: dua koreksi dan satu pesanan baru.</p>", tabel: "select order_id, status, to_char(updated_at, 'YYYY-MM-DD HH24:MI') as updated_at from raw.orders_batch2 where order_id in (111445, 111456, 112008) order by order_id" },
          { t: "<p><code>concat</code> menumpuk keduanya: enam baris, dua nomor muncul dua kali. Urutkan menurut <code>updated_at</code> supaya versi terbaru ada di bawah.</p>", tabel: "select order_id, status, to_char(updated_at, 'YYYY-MM-DD HH24:MI') as updated_at from (select order_id, status, updated_at from app.orders where order_id in (111445, 111456, 111470) union all select order_id, status, updated_at from raw.orders_batch2 where order_id in (111445, 111456, 112008)) x order by updated_at" },
          { t: "<p><code>drop_duplicates(subset=\"order_id\", keep=\"last\")</code> menyisakan versi paling bawah per nomor. Hasilnya empat pesanan, dua di antaranya sekarang <code>returned</code>.</p>", tabel: "select distinct on (order_id) order_id, status, to_char(updated_at, 'YYYY-MM-DD HH24:MI') as updated_at from (select order_id, status, updated_at from app.orders where order_id in (111445, 111456, 111470) union all select order_id, status, updated_at from raw.orders_batch2 where order_id in (111445, 111456, 112008)) x order by order_id, updated_at desc" },
        ] },
        `<p>Untuk seluruh data, hanya kolom yang ada di kedua sumber yang dipakai. Batch2 tidak punya <code>handled_by</code>, jadi kalau kolom itu dibiarkan, 75 pesanan koreksi kehilangan nilainya.</p>`,
        { lang: "py", code: `import pandas as pd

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
print("disambung dua kali:", len(pd.concat([lama, baru, baru])))`, note: "12.007 + 365 menjadi 12.297, sekali maupun dua kali. Pesanan returned naik dari 319 ke 334 karena 15 koreksi. Menyambung tanpa upsert memberi 12.737 baris. <code>ignore_index=True</code> memberi nomor baris baru." },
      ],
      cek: {
        q: "Rekanmu menulis <code>drop_duplicates(subset=\"order_id\", keep=\"last\")</code> tanpa mengurutkan menurut <code>updated_at</code>. Kiriman baru disambung di bawah data lama. Kapan hasilnya salah?",
        opsi: [
          { t: "Selalu, karena pandas mengacak urutan", kenapa: "<code>concat</code> menjaga urutan: baris lama di atas, kiriman di bawah." },
          { t: "Saat kiriman berisi versi yang lebih tua", benar: true, kenapa: "Versi lama itu ada di bawah dan menang, padahal data di staging lebih baru." },
          { t: "Saat ada pesanan yang benar-benar baru", kenapa: "Pesanan baru tidak punya pasangan, jadi tetap disimpan." },
        ],
      },
      latihan: ["pipe-01-10"],
    },
    {
      title: "Partner mengirim ulang berkas dengan nama baru",
      isi: [
        `<p>Partner mengirim <code>orders_batch2_revisi.csv</code>. Ternyata isinya sama persis dengan yang kemarin. Nama berkas tidak bisa dipercaya: isi sama bisa bernama baru, isi baru bisa bernama lama. Yang dibandingkan isinya.</p>
<p>Fungsi <i>hash</i> mengubah data sepanjang apa pun menjadi teks pendek berukuran tetap. Hasilnya disebut <b>sidik berkas</b>. Modul bawaan <code>hashlib</code> menyediakan SHA-256, yang selalu tersedia. <code>hashlib.file_digest(f, "sha256")</code> (sejak Python 3.11) menghitung dari berkas yang dibuka dalam mode biner, dan <code>.hexdigest()</code> menjadikannya teks heksadesimal (0–9 dan a–f), 64 karakter.</p>`,
        { lang: "py", code: `import hashlib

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
print(sidik("/kerja/satu_huruf_beda.csv") == sidik(asal))`, note: "Nama lain, isi sama: True. Satu huruf diganti (hanya kemunculan pertama): False." },
        `<p>Pipeline menyimpan daftar sidik berkas yang sudah selesai diproses. Sidik yang sudah ada di daftar berarti berkasnya dilewati.</p>`,
      ],
      cek: {
        q: "Pipeline menandai berkas sebagai selesai berdasarkan namanya. Partner memperbaiki satu angka dan mengirim lagi dengan nama yang sama. Apa akibatnya?",
        opsi: [
          { t: "Perbaikannya dilewati tanpa suara", benar: true, kenapa: "Namanya sudah tercatat, padahal isinya baru. Sidik isi akan membedakannya." },
          { t: "Perbaikannya diproses seperti berkas baru", kenapa: "Kalau yang dicek nama, nama yang sama dianggap berkas yang sama." },
          { t: "Pipeline berhenti dengan error", kenapa: "Tidak ada yang salah menurut pipeline, jadi tidak ada error." },
        ],
      },
      latihan: ["pipe-01-08"],
    },
    {
      title: "Besok cukup ambil yang berubah",
      isi: [
        `<p>Membaca ulang semua pesanan setiap pagi makin lama makin berat. Bab load bertahap menyimpan titik terakhir yang sudah diambil, <b>watermark</b>, di tabel <code>etl.load_watermark</code>. Di Python, cukup sebuah berkas JSON. Urutannya:</p>
<ol class="alur"><li>Baca watermark</li><li>Ambil <code>updated_at &gt;=</code> watermark</li><li>Upsert dan tulis</li><li>Baru simpan watermark</li></ol>
<p>Saat pertama kali, isinya <code>updated_at</code> terbesar di <code>app.orders</code>: 31 Oktober 2025 pukul 23:20:33. Tanda <code>&gt;=</code> dipakai bersama upsert, jadi baris pada waktu yang sama boleh terbaca ulang tanpa menjadi dobel. Watermark disimpan <b>paling akhir</b>: kalau disimpan dulu dan penulisan gagal, baris itu tidak akan pernah diambil lagi.</p>
<p>Kode di bawah menggabungkan sidik, upsert, dan watermark. Panggilan kedua sengaja memakai berkas yang sama:</p>`,
        { lang: "py", code: `${PIPELINE}

jalankan("/data/raw/orders_batch2.csv")
jalankan("/data/raw/orders_batch2.csv")

hasil = pd.read_parquet(STAGING)
oktober = hasil["order_ts"].str[:7] == "2025-10"
print(len(hasil), oktober.sum())`, note: "Panggilan pertama memuat <code>app.orders</code> penuh, lalu 365 baris batch2 masuk, watermark ke 8 November 2025 00:02. Panggilan kedua dilewati. Oktober 2025 kini 630 pesanan, bukan 590: batch2 membawa 40 pesanan baru bertanggal 25 sampai 29 Oktober. Angka ringkasan yang sudah dilaporkan bisa berubah." },
        `<aside class="kerja"><p>Pola ini muncul di ujian DP-700 (bagian memasukkan dan mengubah data): load penuh dan bertahap, data dobel, kosong, dan terlambat, serta memilih <i>pipeline</i> Fabric atau <i>notebook</i> (dokumen berisi sel kode). Saran saya untuk wawancara: jawab "bagaimana kalau jalan dua kali?" dengan cara yang benar-benar kamu pakai.</p></aside>`,
      ],
      cek: {
        q: "Pipeline menyimpan watermark baru sebelum menulis staging, lalu penulisannya gagal karena disk penuh. Besok diulang. Apa yang terjadi?",
        opsi: [
          { t: "Baris semalam terlewat tanpa error", benar: true, kenapa: "Watermark sudah melewati mereka, jadi tidak diambil lagi." },
          { t: "Baris semalam diambil dua kali", kenapa: "Yang terjadi kebalikannya: baris itu sudah di bawah watermark baru." },
          { t: "Pipeline berhenti dan memberi tahu", kenapa: "Tidak ada yang mendeteksi selisih ini tanpa pencocokan angka." },
        ],
      },
      latihan: ["pipe-01-09", "pipe-01-11", "pipe-01-03"],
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
