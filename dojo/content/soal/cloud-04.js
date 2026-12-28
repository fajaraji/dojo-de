// Soal bab cloud-04. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const TIRUAN = `import json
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

export const drills = [
    { id: "cloud-04-01", kind: "choice", prompt: "Statistik <code>order_ts</code> di sebuah berkas Parquet: row group 0 = 1 Jan–26 Mei 2024, row group 1 = 26 Mei–21 Okt 2024, row group 2 = 21 Okt 2024–3 Mar 2025, row group 3 = 3 Mar–15 Jul 2025, row group 4 = 15 Jul–31 Okt 2025. Query mencari pesanan 1–31 Desember 2024. Row group mana yang harus dibaca?",
      options: ["Hanya row group 2", "Row group 1 dan 2", "Semua row group, karena statistik hanya dipakai untuk kolom partisi", "Tidak ada; statistik sudah berisi jawabannya"], answer: 0,
      why: "Hanya rentang row group 2 (21 Okt 2024–3 Mar 2025) yang beririsan dengan Desember 2024. Row group lain pasti tidak berisi baris itu, jadi dilewati. Statistik hanya memberi batas, bukan isi baris, sehingga row group 2 tetap harus dibaca.",
      hint: "Bandingkan rentang min–max setiap row group dengan rentang yang dicari." },
    { id: "cloud-04-02", kind: "choice", prompt: "<code>_delta_log</code> sebuah tabel berisi: versi 0 <code>add a.parquet</code>, <code>add b.parquet</code>; versi 1 <code>remove b.parquet</code>, <code>add c.parquet</code>; versi 2 <code>add d.parquet</code>. Berkas mana yang dibaca query biasa (versi terbaru)?",
      options: ["a, b, c, d", "a, c, d", "c dan d saja", "d saja, karena versi 2 yang terbaru"], answer: 1,
      why: "Isi tabel dihitung dengan memutar ulang log dari versi 0: a dan b masuk, b keluar dan c masuk, lalu d masuk. Hasilnya a, c, d. Berkas b masih ada di disk sampai VACUUM, tetapi bukan bagian tabel.",
      hint: "Ikuti aksi add dan remove berurutan dari versi 0." },
    { id: "cloud-04-03", kind: "choice", prompt: "Tabel Delta <code>orders</code> diubah setiap hari. Kamu menjalankan <code>VACUUM orders</code> dengan retensi bawaan. Apa akibatnya?",
      options: ["Semua versi lama di log dihapus, jadi DESCRIBE HISTORY kosong", "Berkas yang tidak dirujuk lagi dan lebih tua dari 7 hari dihapus", "Berkas kecil digabung menjadi berkas besar", "Tidak ada; VACUUM hanya menampilkan daftar berkas"], answer: 1,
      why: "VACUUM menghapus berkas data, bukan berkas log, dengan retensi bawaan 7 hari. Versi lama yang berkasnya sudah dihapus tidak bisa dibaca atau di-RESTORE. Menggabung berkas adalah tugas OPTIMIZE; hanya menampilkan daftar adalah <code>VACUUM ... DRY RUN</code>.",
      hint: "VACUUM membersihkan berkas yang sudah di-remove." },
    { id: "cloud-04-04", kind: "choice", prompt: "Di workspace Fabric yang baru dibuat, tim BI mengeluh laporan Direct Lake di atas tabel <code>sales</code> lambat. Pernyataan mana yang benar tentang V-Order?",
      options: ["V-Order selalu aktif di semua workspace dan tidak bisa dimatikan", "V-Order nonaktif di workspace baru; bisa diterapkan dengan <code>OPTIMIZE sales VORDER</code>", "V-Order mengubah berkas menjadi format milik Microsoft yang hanya bisa dibaca Fabric", "V-Order mempercepat tulisan sekitar 15%"], answer: 1,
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
    {
      id: "cloud-04-15", kind: "choice",
      prompt: "Analis hanya menjumlahkan satu kolom dari miliaran baris. Format mana yang paling tidak cocok?",
      options: ["Avro", "Parquet", "ORC", "Tabel Delta"],
      answer: 0,
      why: "Avro menyimpan per record, jadi pembaca harus melewati seluruh isi baris untuk mengambil satu kolom. Tiga lainnya berbasis kolom.",
      hint: "Cari yang menyimpan per baris.",
    },
    {
      id: "cloud-04-16", kind: "choice",
      prompt: "Di hasil table_changes, satu pesanan yang statusnya diubah muncul sebagai apa?",
      options: ["Dua baris: sebelum dan sesudah diubah", "Satu baris berjenis insert", "Satu baris berjenis delete", "Tidak muncul sama sekali"],
      answer: 0,
      why: "Delta mencatat update_preimage dan update_postimage. Ambil postimage kalau hanya butuh keadaan terbaru.",
      hint: "Ada dua nilai _change_type untuk update.",
    },
    {
      id: "cloud-04-17", kind: "choice",
      prompt: "Data pribadi seorang pelanggan harus benar-benar hilang dari berkas, pada tabel yang memakai deletion vector. Urutan yang benar sesudah DELETE?",
      options: ["REORG APPLY (PURGE), lalu VACUUM sesudah masa simpan lewat", "VACUUM saja, tepat sesudah DELETE selesai", "Menyalakan change data feed", "Menjalankan DESCRIBE HISTORY"],
      answer: 0,
      why: "DELETE hanya menandai. REORG menulis ulang berkas tanpa baris itu, dan VACUUM menghapus berkas lama yang sudah melewati masa simpan (bawaan 7 hari). Sebelum itu datanya masih ada di disk.",
      hint: "Tulis ulang dulu, baru buang berkas lama.",
    },
    {
      id: "cloud-04-18", kind: "choice",
      prompt: "Pola query berubah dari filter per tanggal menjadi per pelanggan, di tabel dengan liquid clustering. Apa yang kamu lakukan?",
      options: ["ALTER TABLE ... CLUSTER BY, lalu OPTIMIZE", "Membuat ulang folder partisi per pelanggan", "Menghapus _delta_log", "Menjalankan RESTORE ke versi 0"],
      answer: 0,
      why: "Kolom pengelompokan bisa diganti lewat ALTER TABLE. OPTIMIZE FULL menyusun ulang juga data lama.",
      hint: "Ganti dulu propertinya.",
    },
    {
      id: "cloud-04-19", kind: "choice",
      prompt: "Data perubahan masuk terus-menerus dan harus cepat tercatat di tabel Hudi. Jenis tabel mana?",
      options: ["Merge on Read", "Copy on Write", "Snapshot", "Hidden partitioning"],
      answer: 0,
      why: "Merge on Read menulis perubahan ke berkas catatan lebih dulu, sehingga menulisnya lebih cepat, dengan ongkos membaca sedikit lebih lambat.",
      hint: "Pertukarkan ongkos membaca dengan menulis cepat.",
    },
  ];
