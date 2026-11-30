// Bagian 6, bab 4: Parquet dan Delta Lake di praktik (tiket C04, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta alat dicek ke situs resmi dengan WebFetch (27 Nov 2026): parquet.apache.org/docs, arrow.apache.org/docs/python,
// docs.delta.io, spesifikasi protokol Delta di github.com/delta-io/delta (PROTOCOL.md), dan learn.microsoft.com/fabric.
// Catatan sumber: docs/riset/2026-11-27-sumber-cloud-04.md. Angka data dihitung dengan Pyodide (pyarrow 22) dan tools/query.mjs.
// Paket deltalake tidak ada di browser: isi _delta_log di bab ini adalah TIRUAN untuk belajar, ditulis sendiri dengan Python.

// Membuat tabel tiruan berbentuk Delta: berkas Parquet + folder _delta_log berisi dua versi (versi 0: tulis, versi 1: MERGE).
const TIRUAN = `import json
import os
from pathlib import Path
import pandas as pd

KOLOM = ["order_id", "customer_id", "order_ts", "channel", "status", "shipping_fee", "updated_at"]
tabel = Path("/kerja/orders_delta")
log = tabel / "_delta_log"
log.mkdir(parents=True, exist_ok=True)

def tulis_berkas(df, nama):
    df.to_parquet(tabel / nama, index=False)
    stats = {"numRecords": len(df),
             "minValues": {"order_id": int(df["order_id"].min())},
             "maxValues": {"order_id": int(df["order_id"].max())}}
    return {"add": {"path": nama, "partitionValues": {}, "size": os.path.getsize(tabel / nama),
                    "modificationTime": 0, "dataChange": True, "stats": json.dumps(stats)}}

def commit(versi, aksi):
    with open(log / f"{versi:020d}.json", "w", encoding="utf-8") as f:
        for a in aksi:
            f.write(json.dumps(a) + "\\n")

o = pd.read_csv("/data/app/orders.csv")[KOLOM]
commit(0, [
    {"commitInfo": {"operation": "WRITE"}},
    {"protocol": {"minReaderVersion": 1, "minWriterVersion": 2}},
    {"metaData": {"id": "tiruan-1", "format": {"provider": "parquet", "options": {}},
                  "schemaString": json.dumps(KOLOM), "partitionColumns": [], "configuration": {}}},
    tulis_berkas(o[o["order_ts"] < "2025-01-01"], "part-0000.parquet"),
    tulis_berkas(o[o["order_ts"] >= "2025-01-01"], "part-0001.parquet"),
])

lama = pd.read_parquet(tabel / "part-0001.parquet")
b = pd.read_csv("/data/raw/orders_batch2.csv")[KOLOM]
gabung = pd.concat([lama[~lama["order_id"].isin(b["order_id"])], b]).sort_values("order_id")
commit(1, [
    {"commitInfo": {"operation": "MERGE"}},
    {"remove": {"path": "part-0001.parquet", "deletionTimestamp": 0, "dataChange": True}},
    tulis_berkas(gabung, "part-0002.parquet"),
])`;

// Membaca tabel tiruan pada versi tertentu dengan memutar ulang log.
const PUTAR = `def berkas_aktif(versi):
    aktif = set()
    for p in sorted(log.glob("*.json"))[: versi + 1]:
        with open(p, encoding="utf-8") as f:
            for baris in f:
                aksi = json.loads(baris)
                if "add" in aksi:
                    aktif.add(aksi["add"]["path"])
                if "remove" in aksi:
                    aktif.discard(aksi["remove"]["path"])
    return sorted(aktif)

def baca(versi):
    return pd.concat([pd.read_parquet(tabel / p) for p in berkas_aktif(versi)])`;

export default {
  id: "cloud-04",
  part: "cloud",
  title: "Parquet dan Delta Lake di praktik",
  minutes: 75,
  goals: [
    "Menjelaskan susunan berkas Parquet (row group, column chunk, page, metadata) dan membacanya dengan <code>pyarrow.parquet</code>.",
    "Menjelaskan encoding kamus dan kompresi, lalu membandingkan ukuran berkas dengan beberapa kodek.",
    "Menunjukkan bagaimana statistik min/max membuat pembaca melewati row group, dan kenapa urutan data menentukan hasilnya.",
    "Menulis dan membaca dataset berpartisi folder (<code>year=2025/month=10</code>) dengan <code>pyarrow.dataset</code>.",
    "Mengenali masalah berkas kecil dan cara mengatasinya.",
    "Menjelaskan Delta Lake sebagai Parquet + <code>_delta_log</code>: commit JSON, ACID, schema enforcement dan evolution, time travel, MERGE, OPTIMIZE, VACUUM, Z-order, dan V-Order di Fabric.",
  ],
  terms: [
    { term: "column chunk", def: "Potongan satu kolom di dalam satu row group berkas Parquet. Isinya disimpan berdampingan di berkas." },
    { term: "page", def: "Bagian terkecil sebuah column chunk di Parquet. Kompresi dan encoding diterapkan per page." },
    { term: "encoding kamus", def: "<i>Dictionary encoding</i>: nilai berbeda di sebuah column chunk disimpan sekali di daftar (kamus), lalu setiap baris hanya menyimpan nomor urut nilainya di kamus." },
    { term: "kodek kompresi", def: "Cara memadatkan byte supaya berkas lebih kecil, misalnya snappy, gzip, atau zstd. Parquet memadatkan setiap page dengan kodek yang dipilih saat menulis." },
    { term: "predicate pushdown", def: "Syarat filter (predikat) diserahkan ke pembaca berkas, sehingga bagian berkas yang pasti tidak memenuhi syarat tidak dibaca sama sekali." },
    { term: "partisi folder", def: "Cara membagi dataset menjadi folder menurut nilai kolom, misalnya <code>year=2025/month=10</code>. Bentuk <code>nama=nilai</code> ini disebut gaya Hive." },
    { term: "masalah berkas kecil", def: "Dataset terpecah menjadi sangat banyak berkas kecil, sehingga sebagian besar isinya metadata dan pembaca harus membuka banyak berkas." },
    { term: "transaction log", def: "Folder <code>_delta_log</code> di tabel Delta: berkas JSON bernomor, satu per versi tabel, berisi daftar perubahan (aksi) yang di-commit." },
    { term: "schema enforcement", def: "Penolakan tulisan yang kolom atau tipenya tidak cocok dengan skema tabel Delta." },
    { term: "schema evolution", def: "Perubahan skema tabel Delta yang diizinkan secara sadar, misalnya menambah kolom baru dengan opsi <code>mergeSchema</code>." },
    { term: "vacuum", def: "Perintah Delta yang menghapus berkas data yang tidak lagi dipakai tabel dan lebih tua dari batas retensi (bawaan 7 hari)." },
    { term: "optimize", def: "Perintah Delta yang menggabungkan banyak berkas kecil menjadi berkas yang lebih besar tanpa mengubah isi tabel." },
    { term: "z-order", def: "Pilihan <code>OPTIMIZE ... ZORDER BY (kolom)</code> yang menyusun ulang baris supaya nilai yang mirip berada di berkas yang sama, sehingga lebih banyak berkas bisa dilewati." },
    { term: "v-order", def: "Optimasi tata letak berkas Parquet milik Microsoft Fabric yang diterapkan saat menulis. Berkasnya tetap Parquet biasa." },
  ],
  introduces: [],
  sections: [
    {
      title: "Isi berkas Parquet: row group, column chunk, page",
      html: `<p>Di bab pandas 2 kamu sudah menulis Parquet, membaca sebagian kolom, dan melihat statistik dengan <code>pq.read_metadata</code>. Bab ini membongkar isinya lebih dalam, lalu naik ke Delta Lake. Menurut dokumentasi Parquet, susunannya bertingkat:</p>
<ul><li>Satu berkas berisi satu atau lebih <b>row group</b>.</li>
<li>Satu row group berisi tepat satu <b>column chunk</b> (potongan kolom) untuk setiap kolom.</li>
<li>Satu column chunk berisi satu atau lebih <b>page</b>. Page adalah satuan terkecil untuk kompresi dan encoding.</li></ul>
<p>Metadata berkas ditulis <b>sesudah</b> data, di akhir berkas. Alasannya menurut dokumentasi: supaya berkas bisa ditulis dalam satu kali jalan, tanpa kembali ke awal. Metadata ini mencatat letak setiap column chunk dan statistiknya.</p>
<p>Kali ini berkas ditulis lewat pyarrow langsung. <code>pa.Table.from_pandas(df, preserve_index=False)</code> mengubah DataFrame menjadi tabel Arrow tanpa ikut menyimpan index pandas. <code>pq.write_table(tabel, path, row_group_size=n)</code> menulisnya dengan paling banyak <code>n</code> baris per row group. Tanpa <code>row_group_size</code>, pyarrow memakai paling banyak 1.048.576 (1024 × 1024) baris per row group, jadi data pesanan TokoKita muat dalam satu row group.</p>`,
      examples: [{ lang: "py", code: `import pandas as pd
import pyarrow as pa
import pyarrow.parquet as pq

o = pd.read_csv("/data/app/orders.csv")
o["order_ts"] = pd.to_datetime(o["order_ts"], format="%Y-%m-%d %H:%M:%S")
tabel = pa.Table.from_pandas(o, preserve_index=False)
pq.write_table(tabel, "/kerja/orders.parquet", row_group_size=2500)

meta = pq.read_metadata("/kerja/orders.parquet")
print("row group:", meta.num_row_groups)
for i in range(meta.num_row_groups):
    rg = meta.row_group(i)
    st = rg.column(2).statistics
    print(i, rg.num_rows, "baris | order_ts", st.min, "s.d.", st.max)`,
        note: "12.007 pesanan terbagi menjadi 5 row group: empat berisi 2.500 baris dan yang terakhir 2.007 baris. <code>order_ts</code> adalah kolom ke-3 (posisi 2). Karena berkas CSV sudah urut menurut <code>order_id</code> dan nomor pesanan naik seiring waktu, setiap row group mencakup rentang tanggal sendiri: row group 0 dari 1 Januari sampai 26 Mei 2024, row group 4 dari 15 Juli sampai 31 Oktober 2025." }],
    },
    {
      title: "Encoding dan kompresi",
      html: `<p><b>Encoding</b> di Parquet adalah cara menyusun nilai menjadi byte sebelum dipadatkan. Tiga yang terlihat di metadata:</p>
<ul><li><code>PLAIN</code>: nilai ditulis berurutan apa adanya. Semua pembaca wajib memahaminya.</li>
<li><code>RLE_DICTIONARY</code>: <b>encoding kamus</b>. Nilai berbeda di column chunk disimpan sekali di <i>dictionary page</i>, dan setiap baris hanya menyimpan nomor urutnya di kamus. Kalau kamus terlalu besar, penulis kembali ke PLAIN.</li>
<li><code>RLE</code>: gabungan <i>run length encoding</i> (nilai yang berulang ditulis sekali beserta jumlah ulangannya) dan <i>bit-packing</i> (angka kecil disimpan dengan bit sesedikit mungkin). Dipakai antara lain untuk nomor urut kamus.</li></ul>
<p>Sesudah itu setiap page dipadatkan dengan <b>kodek kompresi</b>. Parquet mendukung antara lain snappy, gzip, brotli, zstd, dan lz4. Menurut dokumentasi pyarrow, bawaannya snappy; snappy umumnya berkinerja lebih baik, sedangkan gzip bisa menghasilkan berkas lebih kecil. Kodek diatur dengan <code>compression=</code>, dan encoding kamus dengan <code>use_dictionary=</code> (bawaan True).</p>`,
      examples: [{ lang: "py", code: `import os
import pandas as pd
import pyarrow as pa
import pyarrow.parquet as pq

tabel = pa.Table.from_pandas(pd.read_csv("/data/app/orders.csv"), preserve_index=False)
for kodek in ["none", "snappy", "zstd", "gzip"]:
    pq.write_table(tabel, f"/kerja/o_{kodek}.parquet", compression=kodek)
    print(kodek, os.path.getsize(f"/kerja/o_{kodek}.parquet"), "byte")

pq.write_table(tabel, "/kerja/tanpa_kamus.parquet", use_dictionary=False)
for nama in ["o_snappy", "tanpa_kamus"]:
    for posisi in [4, 0]:
        kol = pq.read_metadata(f"/kerja/{nama}.parquet").row_group(0).column(posisi)
        print(nama, kol.path_in_schema, kol.encodings, kol.total_compressed_size, "byte")`,
        note: "Di mesin Dojo: tanpa kompresi 760.394 byte, snappy 352.799, zstd 237.645, gzip 232.154 byte. Kolom <code>status</code> (12.007 baris, hanya 5 nilai berbeda) cukup 2.489 byte dengan kamus, dan 10.382 byte tanpa kamus. Untuk <code>order_id</code>, yang semua nilainya berbeda, kamus justru membuatnya lebih besar: 69.201 byte dengan kamus, 48.136 byte tanpa. Tanpa kamus, <code>RLE</code> tetap muncul karena menurut dokumentasi Parquet RLE juga dipakai untuk data pendukung di setiap page (<i>definition level</i>), bukan hanya untuk kamus." }],
    },
    {
      title: "Melewati row group dengan statistik",
      html: `<p>Statistik min/max di metadata dipakai untuk <b>predicate pushdown</b>: syarat filter diserahkan ke pembaca berkas, dan row group yang rentang min–max-nya tidak mungkin memenuhi syarat dilewati tanpa dibaca. Dokumentasi pyarrow menyebut statistik per row group ini membantu pembaca melewati data yang tidak relevan.</p>
<p>Modul <code>pyarrow.dataset</code> (biasa dimuat sebagai <code>ds</code>) memperlihatkannya. <code>ds.dataset(path, format="parquet")</code> membuka berkas atau folder tanpa membaca datanya. Syarat ditulis dengan <code>ds.field("kolom")</code>, digabung dengan <code>&amp;</code>. Setiap berkas adalah satu <i>fragment</i>; <code>fragment.split_by_row_group(filter=...)</code> mengembalikan row group yang lolos menurut statistik.</p>
<p>Hasilnya bergantung pada urutan data. Kalau baris diurutkan menurut kolom lain, setiap row group berisi tanggal dari awal sampai akhir, sehingga tidak ada yang bisa dilewati.</p>`,
      examples: [{ lang: "py", code: `import pandas as pd
import pyarrow as pa
import pyarrow.parquet as pq
import pyarrow.dataset as ds

o = pd.read_csv("/data/app/orders.csv")
o["order_ts"] = pd.to_datetime(o["order_ts"], format="%Y-%m-%d %H:%M:%S")
pq.write_table(pa.Table.from_pandas(o, preserve_index=False), "/kerja/urut.parquet", row_group_size=2500)
pq.write_table(pa.Table.from_pandas(o.sort_values("customer_id"), preserve_index=False),
               "/kerja/acak.parquet", row_group_size=2500)

oktober = (ds.field("order_ts") >= pd.Timestamp("2025-10-01")) & (ds.field("order_ts") < pd.Timestamp("2025-11-01"))
for nama in ["urut", "acak"]:
    d = ds.dataset(f"/kerja/{nama}.parquet", format="parquet")
    fragmen = next(iter(d.get_fragments()))
    lolos = fragmen.split_by_row_group(filter=oktober)
    print(nama, "| row group dibaca:", len(lolos), "dari", fragmen.num_row_groups,
          "| baris Oktober 2025:", d.to_table(filter=oktober).num_rows)`,
        note: "Berkas yang urut menurut waktu hanya perlu membaca 1 dari 5 row group. Berkas yang diurutkan menurut <code>customer_id</code> harus membaca kelimanya. Hasil query sama, 590 pesanan, sama dengan <code>select count(*) from app.orders where order_ts &gt;= '2025-10-01'</code>. Pelajarannya: urutkan data menurut kolom yang paling sering difilter sebelum menulis." }],
    },
    {
      title: "Partisi folder gaya Hive",
      html: `<p>Statistik bekerja di dalam satu berkas. Untuk dataset besar, data juga dibagi menjadi banyak berkas di folder bernama <code>kolom=nilai</code>, misalnya <code>year=2025/month=10/</code>. Ini disebut <b>partisi folder</b> gaya Hive (nama sistem gudang data Apache Hive yang memakai bentuk ini). Jangan disamakan dengan partisi di window function; yang ini membagi berkas, bukan baris hasil query.</p>
<p><code>ds.write_dataset(tabel, folder, format="parquet", partitioning=["year", "month"], partitioning_flavor="hive")</code> menulis satu folder per kombinasi nilai. Kolom partisi tidak disimpan di dalam berkas; nilainya hanya ada di nama folder. Saat dibaca dengan <code>ds.dataset(folder, partitioning="hive")</code>, nilai itu dikembalikan sebagai kolom. Kalau filter menyebut kolom partisi, berkas di folder lain tidak dibuka sama sekali. Kalau folder tujuan sudah berisi data, <code>write_dataset</code> bawaannya menolak menulis (error).</p>
<p><code>Path.rglob("*.parquet")</code> mencari berkas di folder itu dan semua subfoldernya.</p>`,
      examples: [{ lang: "py", code: `from pathlib import Path
import pandas as pd
import pyarrow as pa
import pyarrow.dataset as ds

o = pd.read_csv("/data/app/orders.csv")
o["order_ts"] = pd.to_datetime(o["order_ts"], format="%Y-%m-%d %H:%M:%S")
o["year"] = o["order_ts"].dt.year
o["month"] = o["order_ts"].dt.month
ds.write_dataset(pa.Table.from_pandas(o, preserve_index=False), "/kerja/orders", format="parquet",
                 partitioning=["year", "month"], partitioning_flavor="hive")

berkas = sorted(Path("/kerja/orders").rglob("*.parquet"))
print(len(berkas), "berkas, contoh:", berkas[0])

d = ds.dataset("/kerja/orders", format="parquet", partitioning="hive")
okt = (ds.field("year") == 2025) & (ds.field("month") == 10)
print("berkas dibuka:", len(list(d.get_fragments(filter=okt))))
hasil = d.to_table(filter=okt, columns=["order_id", "status"]).to_pandas()
print(len(hasil), hasil["status"].value_counts().to_dict())`,
        note: "22 berkas, satu per bulan dari Januari 2024 sampai Oktober 2025. Nama bulan tidak diberi nol di depan (<code>month=1</code>). Filter Oktober 2025 hanya membuka 1 berkas dan menghasilkan 590 pesanan: completed 482, shipped 49, cancelled 33, returned 13, processing 13, sama dengan GROUP BY status di SQL. Nama berkas bawaan adalah <code>part-0.parquet</code>." }],
    },
    {
      title: "Masalah berkas kecil",
      html: `<p>Partisi yang terlalu halus memecah data menjadi berkas yang sangat kecil. Setiap berkas membawa metadata dan skema sendiri, dan pembaca harus membuka setiap berkas satu per satu. Dokumentasi pyarrow menyebut partisi yang terlalu halus sering menghasilkan berkas kecil yang isinya sebagian besar metadata, dan memberi dua pedoman: hindari berkas lebih kecil dari 20 MB atau lebih besar dari 2 GB, dan hindari lebih dari 10.000 partisi. <code>write_dataset</code> juga menolak menulis ke lebih dari 1.024 partisi sekaligus (<code>max_partitions</code>), dan pesan error itulah yang muncul kalau pesanan dua tahun dipartisi per tanggal dan channel.</p>
<p>Pilih kolom partisi yang nilainya sedikit dan sering dipakai di filter, misalnya tahun dan bulan. Kalau berkas kecil sudah terlanjur banyak, gabungkan menjadi berkas yang lebih besar. Di Delta Lake, penggabungan ini dikerjakan perintah OPTIMIZE (dibahas di bawah).</p>`,
      examples: [{ lang: "py", code: `import os
from pathlib import Path
import pandas as pd
import pyarrow as pa
import pyarrow.parquet as pq
import pyarrow.dataset as ds

o = pd.read_csv("/data/app/orders.csv")
o = o[o["order_ts"] >= "2025-10-01"].copy()
o["order_date"] = o["order_ts"].str[:10]
tabel = pa.Table.from_pandas(o, preserve_index=False).replace_schema_metadata(None)

ds.write_dataset(tabel, "/kerja/per_hari", format="parquet",
                 partitioning=["order_date", "channel"], partitioning_flavor="hive")
pq.write_table(tabel, "/kerja/satu.parquet")

def ringkas(berkas):
    total = sum(os.path.getsize(p) for p in berkas)
    meta = sum(pq.read_metadata(p).serialized_size for p in berkas)
    print(f"{len(berkas)} berkas | {total} byte | rata-rata {total // len(berkas)} byte | metadata {round(meta / total * 100)}%")

ringkas(sorted(Path("/kerja/per_hari").rglob("*.parquet")))
ringkas([Path("/kerja/satu.parquet")])`,
        note: "590 pesanan Oktober 2025 dipartisi per tanggal (31 hari) dan channel (3) menjadi 93 berkas, total 258.583 byte, dan 64% isinya metadata. Data yang sama dalam satu berkas hanya 21.740 byte. <code>serialized_size</code> adalah ukuran metadata di akhir berkas. <code>replace_schema_metadata(None)</code> membuang catatan pandas di skema supaya perbandingannya adil." }],
    },
    {
      title: "Delta Lake: Parquet + _delta_log",
      html: `<p>Folder Parquet biasa punya kelemahan: kalau proses tulis gagal di tengah, pembaca bisa melihat sebagian berkas baru, dan tidak ada catatan berkas mana yang sah. <b>Delta Lake</b> menambahkan <b>transaction log</b> di folder <code>_delta_log</code>. Menurut spesifikasi protokol Delta:</p>
<ul><li>Setiap versi tabel adalah satu berkas JSON bernama nomor versi dengan 20 digit, misalnya <code>00000000000000000000.json</code> untuk versi 0.</li>
<li>Isinya satu aksi per baris (JSON Lines). Aksi utama: <code>metaData</code> (skema dan kolom partisi), <code>protocol</code> (versi protokol), <code>add</code> (berkas data masuk tabel, lengkap dengan ukuran dan statistik), <code>remove</code> (berkas keluar dari tabel), dan <code>commitInfo</code> (keterangan operasi).</li>
<li>Keadaan tabel pada suatu versi dihitung dengan memutar ulang aksi dari versi 0 secara berurutan. Berkas yang terakhir di-add dan belum di-remove adalah isi tabel.</li></ul>
<p>Commit adalah satuan atomik: penulis lebih dulu menulis berkas data baru, lalu menambahkan satu berkas log. Sebelum berkas log ada, pembaca tidak melihat apa pun. Inilah dasar transaksi <b>ACID</b> di Delta. Kalau dua penulis bentrok, dokumentasi Delta menyebut penulis yang kalah gagal dengan error, bukan merusak tabel. Pembaca tetap melihat keadaan tabel yang utuh sejak awal query.</p>
<p>Paket Delta Lake tidak tersedia di mesin Python Dojo. Contoh di bawah adalah <b>tiruan untuk belajar</b>: log ditulis sendiri dengan Python, mengikuti bentuk aksi di spesifikasi tetapi disederhanakan (misalnya <code>schemaString</code> asli berisi skema lengkap bertipe, bukan daftar nama kolom). Versi 0 menulis pesanan TokoKita sebagai dua berkas (2024 dan 2025). Versi 1 menggabungkan batch susulan <code>raw.orders_batch2</code>: 75 pesanan lama berubah status dan 290 pesanan baru, semuanya bertanggal 2025. <code>pd.concat([a, b])</code> menumpuk dua DataFrame menjadi satu.</p>`,
      examples: [{ lang: "py", code: `${TIRUAN}

# --- membaca log tiruan ---
${PUTAR}

for p in sorted(log.glob("*.json")):
    print(p.name)
with open(log / "00000000000000000001.json", encoding="utf-8") as f:
    for baris in f:
        print(baris.strip()[:100])
for v in [0, 1]:
    df = baca(v)
    print("versi", v, berkas_aktif(v), len(df), "baris |", (df["status"] == "completed").sum(), "completed")`,
        note: "Versi 1 hanya mengganti berkas 2025 (<code>remove</code> part-0001, <code>add</code> part-0002); berkas 2024 tidak disentuh karena tidak ada baris 2024 yang berubah. Versi 0 berisi 12.007 baris dan 10.879 completed; versi 1 berisi 12.297 baris dan 10.937 completed, sama dengan hasil SQL yang menggabungkan <code>app.orders</code> dan <code>raw.orders_batch2</code>. Ingat: ini tiruan, bukan keluaran Delta sungguhan." }],
    },
    {
      title: "Time travel, riwayat, dan VACUUM",
      html: `<p>Karena berkas lama tidak langsung dihapus, versi lama tetap bisa dibaca. Di Spark SQL: <code>SELECT ... FROM orders VERSION AS OF 0</code> atau <code>TIMESTAMP AS OF '2025-11-01'</code>. Di PySpark: <code>spark.read.format("delta").option("versionAsOf", 0).load(path)</code>. <code>DESCRIBE HISTORY orders</code> menampilkan versi, waktu, dan operasi, dari yang terbaru. Menurut dokumentasi Delta, riwayat log disimpan 30 hari secara bawaan, dan <code>RESTORE TABLE orders TO VERSION AS OF 0</code> mengembalikan tabel ke versi lama.</p>
<p>Berkas yang sudah di-remove tetap memakan ruang. <b>VACUUM</b> menghapus berkas data yang tidak lagi dirujuk tabel dan lebih tua dari batas retensi, bawaannya 7 hari. Berkas log tidak dihapus. VACUUM tidak berjalan otomatis. Akibatnya penting: time travel ke versi yang berkasnya sudah dihapus tidak bisa lagi, dan RESTORE ke versi itu gagal. Di Fabric, permintaan maintenance dari portal atau API dengan retensi di bawah 7 hari ditolak secara bawaan.</p>`,
      examples: [
        { lang: "py", setup: TIRUAN, code: `${PUTAR}

print("berkas di disk:", sorted(p.name for p in tabel.glob("*.parquet")))
print("versi 0 masih bisa dibaca:", len(baca(0)), "baris")

# VACUUM tiruan: hapus berkas yang sudah di-remove dan tidak dipakai versi terbaru
for p in tabel.glob("*.parquet"):
    if p.name not in berkas_aktif(1):
        os.remove(p)
        print("dihapus:", p.name)
try:
    baca(0)
except FileNotFoundError:
    print("versi 0 tidak bisa dibaca lagi: berkasnya sudah dihapus")
print("versi 1:", len(baca(1)), "baris")`,
          note: "Sebelum VACUUM tiruan, ketiga berkas ada di disk dan versi 0 terbaca. Sesudahnya part-0001 hilang, sehingga versi 0 gagal dibaca, sedangkan versi terbaru tetap utuh. Log versi 0 masih ada, tetapi log saja tidak cukup tanpa berkas datanya." },
        { lang: "file", filename: "riwayat_orders.sql", code: `-- Jalankan per sel di notebook Fabric (awali sel dengan %%sql). orders adalah tabel Delta di lakehouse.
DESCRIBE HISTORY orders;

SELECT status, count(*) FROM orders VERSION AS OF 0 GROUP BY status;
SELECT status, count(*) FROM orders TIMESTAMP AS OF '2025-11-01' GROUP BY status;

RESTORE TABLE orders TO VERSION AS OF 0;

VACUUM orders DRY RUN;            -- hanya menampilkan berkas yang akan dihapus
VACUUM orders;                    -- retensi bawaan 7 hari
VACUUM orders RETAIN 168 HOURS;   -- 168 jam = 7 hari, ditulis eksplisit`, note: "<code>DRY RUN</code> menampilkan daftar berkas tanpa menghapus, cara aman sebelum VACUUM sungguhan. RESTORE sendiri dicatat sebagai versi baru di log." },
      ],
    },
    {
      title: "Schema enforcement dan schema evolution",
      html: `<p>Delta memeriksa setiap tulisan terhadap skema tabel (<b>schema enforcement</b>). Menurut dokumentasi Delta, semua kolom DataFrame harus ada di tabel dan tipenya harus cocok; kalau tidak, tulisan gagal dengan error. Ini mencegah kolom asing atau tipe yang salah masuk diam-diam.</p>
<p>Kalau kolom baru memang diinginkan, izinkan secara sadar dengan <code>.option("mergeSchema", "true")</code> (<b>schema evolution</b>): kolom yang ada di data tetapi belum ada di tabel ditambahkan. Untuk mengganti skema seluruhnya dipakai <code>overwriteSchema</code>. Contohnya batch susulan yang membawa kolom <code>voucher_code</code>, sedangkan tabel tiruan di atas tidak punya kolom itu.</p>`,
      examples: [{ lang: "file", filename: "muat_batch.py", code: `# Sel PySpark (%%pyspark) di notebook Fabric. Seperti contoh di dokumentasi Fabric, objek spark dipakai langsung.
# Anggap tabel Delta orders_tiruan sudah ada dengan kolom yang sama (nama dan tipe) seperti batch, kecuali voucher_code.
batch = spark.read.option("header", True).option("inferSchema", True).csv("Files/raw/orders_batch2.csv")

# Gagal: batch punya kolom voucher_code yang tidak ada di tabel (schema enforcement)
batch.write.format("delta").mode("append").saveAsTable("orders_tiruan")

# Berhasil: kolom voucher_code ditambahkan ke tabel (schema evolution)
batch.write.format("delta").mode("append").option("mergeSchema", "true").saveAsTable("orders_tiruan")`, note: "<code>header</code> memakai baris pertama sebagai nama kolom, dan <code>inferSchema</code> menebak tipe dari isi berkas (keduanya bawaannya false). Tanpa <code>inferSchema</code>, semua kolom terbaca sebagai teks, dan tipe yang tidak cocok dengan tabel juga membuat tulisan gagal. Mode <code>append</code> menambah data secara atomik; <code>overwrite</code> mengganti seluruh isi tabel secara atomik. Jalur <code>Files/raw/...</code> hanya contoh letak berkas; sesuaikan dengan lakehouse-mu." }],
    },
    {
      title: "MERGE untuk upsert",
      html: `<p>MERGE di Delta bekerja seperti MERGE di bab SQL "Mengubah data dengan aman": baris sumber yang kuncinya cocok mengubah baris tujuan, dan yang tidak cocok ditambahkan. Bedanya ada di penyimpanan: berkas Parquet tidak diubah di tempat. Berkas yang berisi baris yang berubah ditulis ulang sebagai berkas baru (<code>add</code>), dan berkas lama dikeluarkan (<code>remove</code>), persis seperti versi 1 tiruan di atas.</p>
<p>Dokumentasi Delta memperingatkan: MERGE bisa gagal kalau lebih dari satu baris sumber cocok dengan baris tujuan yang sama. Buang dulu baris dobel di sumber. Di <code>raw.orders_batch2</code>, setiap <code>order_id</code> hanya muncul sekali.</p>`,
      examples: [{ lang: "file", filename: "merge_orders.sql", code: `MERGE INTO orders AS t
USING orders_batch2 AS s
ON t.order_id = s.order_id
WHEN MATCHED THEN
  UPDATE SET t.status = s.status, t.updated_at = s.updated_at
WHEN NOT MATCHED THEN
  INSERT (order_id, customer_id, order_ts, channel, status, shipping_fee, updated_at)
  VALUES (s.order_id, s.customer_id, s.order_ts, s.channel, s.status, s.shipping_fee, s.updated_at);`, note: "Dengan data TokoKita, 75 baris cocok (diubah) dan 290 baris baru (ditambahkan), sehingga tabel berisi 12.297 baris. Menjalankannya dua kali tidak menambah baris lagi, karena putaran kedua semua kunci sudah cocok." }],
    },
    {
      title: "OPTIMIZE, Z-order, V-Order, dan perawatan di Fabric",
      html: `<p><b>OPTIMIZE</b> menggabungkan berkas kecil menjadi berkas yang lebih besar. Menurut dokumentasi Delta, isi tabel tidak berubah (query sebelum dan sesudahnya memberi hasil sama), menjalankannya ulang tidak berpengaruh, dan <code>OPTIMIZE orders WHERE ...</code> membatasinya ke sebagian partisi. Berkas lama tetap ada sampai VACUUM. Di Fabric, target ukuran berkas OPTIMIZE bawaannya 1 GB. Fabric juga punya <i>auto compaction</i>, yaitu OPTIMIZE otomatis sesudah tulisan kalau terdeteksi terlalu banyak berkas kecil; Microsoft menganjurkannya sebagai cara bawaan untuk sebagian besar beban muat data.</p>
<p><b>Z-order</b> (<code>OPTIMIZE orders ZORDER BY (customer_id)</code>) menyusun ulang baris supaya nilai yang mirip berkumpul di berkas yang sama, sehingga statistik min/max per berkas bisa melewati lebih banyak berkas. Ini gagasan yang sama dengan contoh berkas "urut" lawan "acak" tadi. Cocok untuk kolom yang sering difilter dan nilainya banyak. Efeknya melemah setiap kolom ditambah, dan Z-order tidak idempoten: setiap kali dijalankan, berkas disusun ulang lagi.</p>
<p><b>V-Order</b> adalah optimasi milik Fabric saat menulis Parquet: penataan row group, encoding, dan kompresi supaya mesin Fabric membaca lebih cepat. Berkasnya tetap Parquet standar. Menurut dokumentasi Fabric, menulis menjadi lebih lambat, rata-rata sekitar 15%, dan V-Order <b>nonaktif secara bawaan di workspace baru</b>. Aktifkan dengan <code>spark.sql.parquet.vorder.default=true</code>, properti tabel <code>delta.parquet.vorder.enabled</code>, profil sumber daya <code>readHeavyforSpark</code>, atau <code>OPTIMIZE orders VORDER</code>. Di portal Fabric, klik kanan tabel di Lakehouse explorer (panel daftar tabel dan berkas lakehouse) lalu pilih Maintenance untuk menjalankan OPTIMIZE (dengan pilihan V-Order) dan VACUUM. Hal-hal ini termasuk materi ujian DP-700.</p>`,
      examples: [{ lang: "file", filename: "rawat_orders.sql", code: `-- Sel %%sql di notebook Fabric
OPTIMIZE orders;                                   -- gabungkan berkas kecil
OPTIMIZE orders WHERE year = 2025;                 -- hanya partisi tertentu (tabel berpartisi year)
OPTIMIZE orders ZORDER BY (customer_id);           -- susun ulang menurut customer_id
OPTIMIZE orders ZORDER BY (customer_id) VORDER;    -- urutannya: gabung, Z-order, lalu V-Order

SET spark.sql.parquet.vorder.default=TRUE;         -- tulisan berikutnya di sesi ini memakai V-Order
ALTER TABLE orders SET TBLPROPERTIES("delta.parquet.vorder.enabled" = "true");`, note: "Mengubah properti tabel hanya berpengaruh pada tulisan berikutnya; berkas lama tetap seperti saat ditulis sampai di-OPTIMIZE. Hasil OPTIMIZE (jumlah berkas ditambah dan dibuang) juga tercatat di <code>DESCRIBE HISTORY</code>." }],
    },
  ],
  tsql: [],
  summary: [
    "Berkas Parquet: row group → column chunk per kolom → page. Metadata dan statistik min/max ada di akhir berkas.",
    "Encoding kamus dan RLE memadatkan kolom yang nilainya berulang; kodek (snappy bawaan pyarrow, zstd, gzip) memadatkan setiap page.",
    "Statistik min/max membuat pembaca melewati row group, tetapi hanya kalau data diurutkan menurut kolom yang difilter.",
    "Partisi folder gaya Hive (<code>year=2025/month=10</code>) membuat filter kolom partisi tidak membuka berkas di folder lain. Pilih kolom bernilai sedikit; partisi terlalu halus menimbulkan masalah berkas kecil.",
    "Delta Lake = berkas Parquet + <code>_delta_log</code>. Setiap commit adalah satu berkas JSON berisi aksi add/remove/metaData/commitInfo; isi tabel didapat dengan memutar ulang log.",
    "Schema enforcement menolak kolom atau tipe yang tidak cocok; <code>mergeSchema</code> mengizinkan kolom baru secara sadar.",
    "Time travel: <code>VERSION AS OF</code> / <code>TIMESTAMP AS OF</code>. VACUUM (retensi bawaan 7 hari) menghapus berkas lama, sehingga versi yang memerlukannya tidak bisa dibaca lagi.",
    "MERGE menulis ulang berkas yang berisi baris yang berubah. OPTIMIZE menggabungkan berkas kecil; Z-order mengelompokkan nilai mirip; V-Order di Fabric nonaktif secara bawaan di workspace baru.",
  ],
  drills: [
    { id: "cloud-04-01", kind: "choice", prompt: "Statistik <code>order_ts</code> di sebuah berkas Parquet: row group 0 = 1 Jan–26 Mei 2024, row group 1 = 26 Mei–21 Okt 2024, row group 2 = 21 Okt 2024–3 Mar 2025, row group 3 = 3 Mar–15 Jul 2025, row group 4 = 15 Jul–31 Okt 2025. Query mencari pesanan 1–31 Desember 2024. Row group mana yang harus dibaca?",
      options: ["Hanya row group 2", "Row group 1 dan 2", "Semua row group, karena statistik hanya dipakai untuk kolom partisi", "Tidak ada; statistik sudah berisi jawabannya"], answer: 0,
      why: "Hanya rentang row group 2 (21 Okt 2024–3 Mar 2025) yang beririsan dengan Desember 2024. Row group lain pasti tidak berisi baris itu, jadi dilewati. Statistik hanya memberi batas, bukan isi baris, sehingga row group 2 tetap harus dibaca.",
      hint: "Bandingkan rentang min–max setiap row group dengan rentang yang dicari." },
    { id: "cloud-04-02", kind: "choice", prompt: "<code>_delta_log</code> sebuah tabel berisi: versi 0 <code>add a.parquet</code>, <code>add b.parquet</code>; versi 1 <code>remove b.parquet</code>, <code>add c.parquet</code>; versi 2 <code>add d.parquet</code>. Berkas mana yang dibaca query biasa (versi terbaru)?",
      options: ["a, b, c, d", "a, c, d", "c dan d saja", "d saja, karena versi 2 yang terbaru"], answer: 1,
      why: "Isi tabel dihitung dengan memutar ulang log dari versi 0: a dan b masuk, b keluar dan c masuk, lalu d masuk. Hasilnya a, c, d. Berkas b masih ada di disk sampai VACUUM, tetapi bukan bagian tabel.",
      hint: "Ikuti aksi add dan remove berurutan dari versi 0." },
    { id: "cloud-04-03", kind: "choice", prompt: "Tabel Delta <code>orders</code> diubah setiap hari. Kamu menjalankan <code>VACUUM orders</code> dengan retensi bawaan. Apa akibatnya?",
      options: ["Semua versi lama di log dihapus, jadi DESCRIBE HISTORY kosong", "Berkas data yang tidak lagi dirujuk tabel dan lebih tua dari 7 hari dihapus; time travel ke versi yang memerlukan berkas itu tidak bisa lagi", "Berkas kecil digabung menjadi berkas besar", "Tidak ada; VACUUM hanya menampilkan daftar berkas"], answer: 1,
      why: "VACUUM menghapus berkas data, bukan berkas log, dengan retensi bawaan 7 hari. Versi lama yang berkasnya sudah dihapus tidak bisa dibaca atau di-RESTORE. Menggabung berkas adalah tugas OPTIMIZE; hanya menampilkan daftar adalah <code>VACUUM ... DRY RUN</code>.",
      hint: "VACUUM membersihkan berkas yang sudah di-remove." },
    { id: "cloud-04-04", kind: "choice", prompt: "Soal gaya DP-700: di workspace Fabric yang baru dibuat, tim BI mengeluh laporan Direct Lake di atas tabel <code>sales</code> lambat. Pernyataan mana yang benar tentang V-Order?",
      options: ["V-Order selalu aktif di semua workspace dan tidak bisa dimatikan", "V-Order nonaktif secara bawaan di workspace baru; bisa diterapkan ke berkas yang ada dengan <code>OPTIMIZE sales VORDER</code>", "V-Order mengubah berkas menjadi format milik Microsoft yang hanya bisa dibaca Fabric", "V-Order mempercepat tulisan sekitar 15%"], answer: 1,
      why: "Menurut dokumentasi Fabric, V-Order untuk tulisan Spark nonaktif secara bawaan di workspace baru supaya tulisan lebih cepat. Berkasnya tetap Parquet standar, dan menulis dengan V-Order rata-rata sekitar 15% lebih lambat, bukan lebih cepat. <code>OPTIMIZE ... VORDER</code> menulis ulang berkas dengan V-Order.",
      hint: "V-Order adalah pertukaran: tulisan lebih lambat, bacaan lebih cepat." },
    { id: "cloud-04-05", kind: "choice", prompt: "Tabel pesanan berisi 50 juta baris dan hampir semua laporan memfilter per bulan. Kolom partisi folder mana yang paling masuk akal?",
      options: ["<code>order_id</code>", "<code>customer_id</code>", "<code>year</code> dan <code>month</code>", "<code>order_ts</code> sampai detik"], answer: 2,
      why: "Kolom partisi sebaiknya bernilai sedikit dan sering dipakai di filter. Tahun dan bulan memberi 12 folder per tahun. <code>order_id</code>, <code>customer_id</code>, atau <code>order_ts</code> menghasilkan ribuan sampai jutaan folder berisi berkas kecil, melewati pedoman pyarrow (hindari lebih dari 10.000 partisi).",
      hint: "Hitung kira-kira berapa folder yang dihasilkan setiap pilihan." },
    { id: "cloud-04-06", kind: "py", prompt: "Tulis <code>/data/app/orders.csv</code> ke <code>/kerja/orders.parquet</code> dengan paling banyak 3.000 baris per row group. Lalu dengan <code>pq.read_metadata</code>, cetak jumlah row group di baris pertama, kemudian satu baris per row group berformat <code>nomor min max</code> dari statistik <code>order_id</code> (kolom posisi 0), misalnya <code>0 100001 103000</code>.",
      start: `import pandas as pd
import pyarrow as pa
import pyarrow.parquet as pq

tabel = pa.Table.from_pandas(pd.read_csv("/data/app/orders.csv"), preserve_index=False)
pq.write_table(tabel, "/kerja/orders.parquet")
meta = pq.read_metadata("/kerja/orders.parquet")
print(meta.num_row_groups)`,
      solution: `import pandas as pd
import pyarrow as pa
import pyarrow.parquet as pq

tabel = pa.Table.from_pandas(pd.read_csv("/data/app/orders.csv"), preserve_index=False)
pq.write_table(tabel, "/kerja/orders.parquet", row_group_size=3000)
meta = pq.read_metadata("/kerja/orders.parquet")
print(meta.num_row_groups)
for i in range(meta.num_row_groups):
    st = meta.row_group(i).column(0).statistics
    print(i, st.min, st.max)`,
      why: "Dengan <code>row_group_size=3000</code>, 12.007 baris menjadi 5 row group: 100001–103000, 103001–106000, 106001–109000, 109001–112000, dan 112001–112007 (7 baris). Tanpa argumen itu, semua baris masuk satu row group.",
      hint: "Tambahkan <code>row_group_size=3000</code> di <code>write_table</code>, lalu ulangi <code>range(meta.num_row_groups)</code>." },
    { id: "cloud-04-07", kind: "py", prompt: "Berkas <code>/kerja/orders.parquet</code> (pesanan TokoKita, 2.500 baris per row group) sudah disiapkan. Dengan <code>pyarrow.dataset</code>, hitung berapa row group yang lolos statistik untuk syarat <code>order_id &gt;= 110000</code> (pakai <code>split_by_row_group</code>), lalu berapa baris yang memenuhi syarat. Cetak dua angka, masing-masing satu baris.",
      setup: `import pandas as pd
import pyarrow as pa
import pyarrow.parquet as pq
pq.write_table(pa.Table.from_pandas(pd.read_csv("/data/app/orders.csv"), preserve_index=False), "/kerja/orders.parquet", row_group_size=2500)`,
      start: `import pyarrow.dataset as ds

d = ds.dataset("/kerja/orders.parquet", format="parquet")
fragmen = next(iter(d.get_fragments()))
print(fragmen.num_row_groups)
print(d.to_table().num_rows)`,
      solution: `import pyarrow.dataset as ds

d = ds.dataset("/kerja/orders.parquet", format="parquet")
syarat = ds.field("order_id") >= 110000
fragmen = next(iter(d.get_fragments()))
print(len(fragmen.split_by_row_group(filter=syarat)))
print(d.to_table(filter=syarat).num_rows)`,
      why: "Row group 3 berisi 107501–110000; nilai maksimumnya 110000 memenuhi syarat, jadi row group itu ikut dibaca walaupun hanya satu barisnya yang lolos. Row group 4 (110001–112007) juga dibaca. Hasilnya 2 row group dan 2.008 baris, sama dengan <code>select count(*) from app.orders where order_id &gt;= 110000</code>.",
      hint: "Buat syarat dengan <code>ds.field(\"order_id\") &gt;= 110000</code> dan berikan ke <code>split_by_row_group(filter=...)</code> dan <code>to_table(filter=...)</code>." },
    { id: "cloud-04-08", kind: "py", prompt: "Tulis pesanan TokoKita sebagai dataset Parquet berpartisi folder gaya Hive menurut <code>channel</code> ke <code>/kerja/per_channel</code>. Cetak nama folder di bawahnya satu per baris, urut abjad (misalnya <code>channel=android</code>), lalu jumlah baris yang dibaca dengan filter <code>channel == \"ios\"</code>.",
      start: `from pathlib import Path
import pandas as pd
import pyarrow as pa
import pyarrow.dataset as ds

tabel = pa.Table.from_pandas(pd.read_csv("/data/app/orders.csv"), preserve_index=False)
ds.write_dataset(tabel, "/kerja/per_channel", format="parquet")
for p in sorted(Path("/kerja/per_channel").glob("*")):
    print(p.name)`,
      solution: `from pathlib import Path
import pandas as pd
import pyarrow as pa
import pyarrow.dataset as ds

tabel = pa.Table.from_pandas(pd.read_csv("/data/app/orders.csv"), preserve_index=False)
ds.write_dataset(tabel, "/kerja/per_channel", format="parquet",
                 partitioning=["channel"], partitioning_flavor="hive")
for p in sorted(Path("/kerja/per_channel").glob("*")):
    print(p.name)
d = ds.dataset("/kerja/per_channel", format="parquet", partitioning="hive")
print(d.to_table(filter=ds.field("channel") == "ios").num_rows)`,
      why: "Tiga folder: <code>channel=android</code>, <code>channel=ios</code>, <code>channel=web</code>. Filter ios hanya membuka folder ios dan memberi 2.361 baris, sama dengan hitungan per channel di SQL. Tanpa <code>partitioning</code>, semua baris masuk satu berkas <code>part-0.parquet</code>.",
      hint: "Tambahkan <code>partitioning=[\"channel\"]</code> dan <code>partitioning_flavor=\"hive\"</code>, lalu baca dengan <code>partitioning=\"hive\"</code>." },
    { id: "cloud-04-09", kind: "py", prompt: "Folder <code>/kerja/per_hari</code> berisi pesanan Oktober 2025 yang dipartisi per tanggal dan channel (sudah disiapkan). Gabungkan isinya menjadi satu berkas <code>/kerja/oktober.parquet</code>, seperti yang dikerjakan OPTIMIZE. Cetak tiga baris: jumlah berkas Parquet di <code>/kerja/per_hari</code>, jumlah row group di berkas gabungan, dan jumlah barisnya.",
      setup: `import pandas as pd
import pyarrow as pa
import pyarrow.dataset as ds
_o = pd.read_csv("/data/app/orders.csv")
_o = _o[_o["order_ts"] >= "2025-10-01"].copy()
_o["order_date"] = _o["order_ts"].str[:10]
ds.write_dataset(pa.Table.from_pandas(_o, preserve_index=False), "/kerja/per_hari", format="parquet",
                 partitioning=["order_date", "channel"], partitioning_flavor="hive")`,
      start: `from pathlib import Path
import pyarrow.parquet as pq
import pyarrow.dataset as ds

print(len(list(Path("/kerja/per_hari").glob("*.parquet"))))`,
      solution: `from pathlib import Path
import pyarrow.parquet as pq
import pyarrow.dataset as ds

print(len(list(Path("/kerja/per_hari").rglob("*.parquet"))))
semua = ds.dataset("/kerja/per_hari", format="parquet", partitioning="hive").to_table()
pq.write_table(semua, "/kerja/oktober.parquet")
meta = pq.read_metadata("/kerja/oktober.parquet")
print(meta.num_row_groups)
print(meta.num_rows)`,
      why: "<code>glob(\"*.parquet\")</code> hanya mencari di folder teratas, padahal berkasnya ada dua tingkat di bawah; <code>rglob</code> mencari di semua subfolder. Ada 93 berkas kecil; setelah digabung menjadi 1 berkas dengan 1 row group berisi 590 baris. Kolom partisi <code>order_date</code> dan <code>channel</code> ikut tersimpan sebagai kolom biasa di berkas gabungan.",
      hint: "Baca seluruh folder dengan <code>ds.dataset(..., partitioning=\"hive\").to_table()</code>, lalu tulis dengan <code>pq.write_table</code>." },
    { id: "cloud-04-10", kind: "py", level: "wawancara", prompt: "Pertanyaan wawancara: \"Bagaimana mesin Delta tahu berkas mana yang termasuk tabel, dan bagaimana ia bisa menghitung jumlah baris tanpa membaca berkas Parquet?\" Tabel tiruan <code>/kerja/orders_delta</code> dengan dua versi log sudah disiapkan (variabel <code>log</code> menunjuk ke folder <code>_delta_log</code>). Putar ulang log sampai versi tertentu: simpan aksi <code>add</code> per path, buang path yang di-<code>remove</code>. Untuk versi 0 dan versi 1, cetak satu baris berformat <code>versi daftar_berkas jumlah_baris</code>, dengan daftar berkas urut abjad (list Python) dan jumlah baris dari <code>numRecords</code> di <code>stats</code> (ingat, <code>stats</code> berupa teks JSON).",
      setup: TIRUAN,
      start: `import json

def isi_tabel(versi):
    aktif = {}
    return aktif

for v in [0, 1]:
    aktif = isi_tabel(v)
    print(v, sorted(aktif), 0)`,
      solution: `import json

def isi_tabel(versi):
    aktif = {}
    for p in sorted(log.glob("*.json"))[: versi + 1]:
        with open(p, encoding="utf-8") as f:
            for baris in f:
                aksi = json.loads(baris)
                if "add" in aksi:
                    aktif[aksi["add"]["path"]] = aksi["add"]
                if "remove" in aksi:
                    aktif.pop(aksi["remove"]["path"], None)
    return aktif

for v in [0, 1]:
    aktif = isi_tabel(v)
    jumlah = sum(json.loads(a["stats"])["numRecords"] for a in aktif.values())
    print(v, sorted(aktif), jumlah)`,
      why: "Jawaban wawancara: isi tabel adalah berkas yang di-add dan belum di-remove setelah log diputar ulang dari versi 0; berkas lain di folder diabaikan. Aksi <code>add</code> membawa statistik per berkas (jumlah baris, min, max), sehingga jumlah baris bisa dihitung dari log saja: versi 0 berisi part-0000 dan part-0001 dengan 12.007 baris, versi 1 berisi part-0000 dan part-0002 dengan 12.297 baris. Statistik yang sama dipakai untuk melewati berkas saat query. <code>dict.pop(kunci, None)</code> membuang kunci tanpa error kalau kunci itu tidak ada.",
      hint: "Ulangi berkas log yang sudah diurutkan sampai <code>versi + 1</code>, baca baris demi baris dengan <code>json.loads</code>, dan ubah <code>stats</code> dengan <code>json.loads</code> juga." },
    { id: "cloud-04-11", kind: "py", prompt: "Schema enforcement tiruan. Tabel tiruan <code>/kerja/orders_delta</code> sudah disiapkan (variabel <code>log</code> menunjuk ke <code>_delta_log</code>). Ambil daftar kolom tabel dari aksi <code>metaData</code> di berkas log versi 0 (<code>schemaString</code> berisi teks JSON daftar nama kolom), lalu bandingkan dengan kolom <code>/data/raw/orders_batch2.csv</code>. Cetak dua baris: <code>kolom baru: [...]</code> (ada di batch, tidak ada di tabel) dan <code>kolom hilang: [...]</code> (ada di tabel, tidak ada di batch), masing-masing list urut abjad.",
      setup: TIRUAN,
      start: `import json
import pandas as pd

batch = pd.read_csv("/data/raw/orders_batch2.csv")
print("kolom baru:", [])
print("kolom hilang:", [])`,
      solution: `import json
import pandas as pd

with open(log / "00000000000000000000.json", encoding="utf-8") as f:
    for baris in f:
        aksi = json.loads(baris)
        if "metaData" in aksi:
            kolom_tabel = json.loads(aksi["metaData"]["schemaString"])

batch = pd.read_csv("/data/raw/orders_batch2.csv")
print("kolom baru:", sorted(set(batch.columns) - set(kolom_tabel)))
print("kolom hilang:", sorted(set(kolom_tabel) - set(batch.columns)))`,
      why: "Batch susulan membawa <code>voucher_code</code>, yang tidak ada di tabel tiruan; tidak ada kolom tabel yang hilang. Delta sungguhan akan menolak append batch ini sampai kamu memutuskan: buang kolom itu, atau izinkan dengan <code>mergeSchema</code>. <code>schemaString</code> asli berisi skema lengkap dengan tipe, bukan hanya nama kolom.",
      hint: "Cari baris log yang punya kunci <code>metaData</code>, lalu <code>json.loads</code> isi <code>schemaString</code>. Selisih dua set memberi kolom yang berbeda." },
    { id: "cloud-04-12", kind: "number", prompt: "Batch susulan <code>/data/raw/orders_batch2.csv</code> di-MERGE ke pesanan TokoKita (<code>/data/app/orders.csv</code>) dengan kunci <code>order_id</code>. Berapa pesanan yang <b>ditambahkan</b> (tidak cocok) dan bertanggal November 2025?",
      answerPy: `import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
b = pd.read_csv("/data/raw/orders_batch2.csv")
baru = b[~b["order_id"].isin(o["order_id"])]
print(baru["order_ts"].str.startswith("2025-11").sum())`,
      why: "Dari 365 baris batch, 75 cocok dengan pesanan lama dan 290 baru. Dari 290 pesanan baru, 250 bertanggal November 2025 dan 40 bertanggal Oktober 2025. Kalau tabel dipartisi per bulan, MERGE ini menulis ulang berkas Oktober dan membuat folder November baru.",
      hint: "Saring baris batch yang <code>order_id</code>-nya tidak ada di pesanan lama dengan <code>~...isin(...)</code>, lalu hitung yang <code>order_ts</code>-nya diawali 2025-11." },
    { id: "cloud-04-13", kind: "explain", prompt: "Sebuah pipeline menambahkan data ke tabel Delta setiap menit, dan setelah sebulan query di atas tabel itu makin lambat. Jelaskan dengan kalimatmu sendiri kenapa itu terjadi dan dua cara mengatasinya.",
      model: "Setiap tulisan menambah berkas Parquet baru yang kecil, jadi setelah sebulan tabel terdiri dari puluhan ribu berkas kecil. Setiap berkas membawa metadata sendiri dan harus dibuka satu per satu, sehingga waktu baca lebih banyak habis untuk membuka berkas daripada membaca data. Ini masalah berkas kecil. Cara pertama: jalankan OPTIMIZE secara terjadwal untuk menggabungkan berkas kecil menjadi berkas besar (di Fabric targetnya 1 GB), lalu VACUUM supaya berkas lama yang sudah tidak dipakai benar-benar dihapus. Cara kedua: aktifkan auto compaction supaya penggabungan terjadi otomatis setelah tulisan, atau kurangi frekuensi tulis dengan mengumpulkan data lebih lama sebelum ditulis. Partisi juga jangan terlalu halus.",
      hint: "Pikirkan berapa berkas yang terbentuk dalam sebulan, dan perintah Delta yang menggabungkan berkas." },
    { id: "cloud-04-14", kind: "explain", level: "wawancara", prompt: "Pertanyaan wawancara: \"Analis tidak sengaja menjalankan UPDATE yang salah di tabel Delta kemarin. Bagaimana kamu memulihkannya, dan apa yang bisa membuat pemulihan itu gagal?\"",
      model: "Setiap perubahan di Delta menjadi versi baru di _delta_log, dan berkas lama tidak langsung dihapus. Pertama saya lihat DESCRIBE HISTORY untuk menemukan versi sebelum UPDATE yang salah. Lalu saya periksa isinya dengan SELECT ... VERSION AS OF n, dan kalau benar, saya jalankan RESTORE TABLE ... TO VERSION AS OF n. RESTORE sendiri tercatat sebagai versi baru, jadi bisa ditelusuri. Pemulihan gagal kalau berkas data versi itu sudah dihapus oleh VACUUM (retensi bawaan 7 hari) atau dihapus manual, atau kalau riwayat log sudah lewat masa simpannya (bawaan 30 hari). Karena itu jangan memperpendek retensi VACUUM tanpa alasan kuat.",
      hint: "Sebut perintah untuk melihat riwayat, membaca versi lama, mengembalikan tabel, dan perintah yang bisa menghapus berkas lama." },
  ],
};
