// Bagian 6, bab 4: Parquet dan Delta Lake di praktik (tiket C04, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta alat dicek ke situs resmi dengan WebFetch (27 Nov 2026): parquet.apache.org/docs, arrow.apache.org/docs/python,
// docs.delta.io, spesifikasi protokol Delta di github.com/delta-io/delta (PROTOCOL.md), dan learn.microsoft.com/fabric.
// Catatan sumber: docs/riset/2026-11-27-sumber-cloud-04.md. Angka data dihitung dengan Pyodide (pyarrow 22) dan tools/query.mjs.
// Paket deltalake tidak ada di browser: isi _delta_log di bab ini adalah TIRUAN untuk belajar, ditulis sendiri dengan Python.

// Membuat tabel tiruan berbentuk Delta: berkas Parquet + folder _delta_log berisi dua versi (versi 0: tulis, versi 1: MERGE).
import { drills, TIRUAN } from "./soal/cloud-04.js";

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
  topik: "row group, statistik min/max, partisi folder, _delta_log, time travel, schema, MERGE, OPTIMIZE, VACUUM, V-Order",
  lead: "Tabel pesanan TokoKita disimpan sebagai berkas, dan keluhan datang satu per satu: query membaca terlalu banyak, berkasnya ribuan, datanya tertimpa, kolomnya bertambah. Di akhir bab kamu bisa menjawab setiap keluhan dengan fitur Parquet atau Delta Lake yang tepat.",
  minutes: 100,
  goals: [
    "Membedakan Parquet, ORC, dan Avro, dan mengenali Delta, Iceberg, serta Hudi.",
    "Memakai change data feed, deletion vector, dan liquid clustering, beserta batasannya.",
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
    { term: "orc", def: "Format berkas kolom dari dunia Hive. Datanya dibagi menjadi stripe, dengan statistik untuk melewati bagian yang tidak perlu." },
    { term: "avro", def: "Format berkas biner yang menyimpan data per record (baris) bersama skemanya, sering dipakai untuk pesan antarsistem." },
    { term: "change data feed", def: "Fitur Delta yang mencatat perubahan per baris (insert, sebelum dan sesudah update, delete) sejak dinyalakan." },
    { term: "deletion vector", def: "Catatan baris mana di sebuah berkas Parquet yang dianggap terhapus, sehingga berkasnya tidak perlu ditulis ulang saat itu juga." },
    { term: "liquid clustering", def: "Cara Delta mengelompokkan baris menurut kolom pilihan, pengganti partisi dan Z-order, yang kolomnya bisa diganti belakangan." },
    { term: "format tabel", def: "Lapisan catatan di atas berkas data, seperti Delta Lake, Apache Iceberg, dan Apache Hudi, yang membuat kumpulan berkas berperilaku seperti tabel." },
    { term: "v-order", def: "Optimasi tata letak berkas Parquet milik Microsoft Fabric yang diterapkan saat menulis. Berkasnya tetap Parquet biasa." },
  ],
  introduces: [],
  sections: [
    {
      title: "Query-nya hanya butuh ongkir. Kenapa membaca semuanya?",
      isi: [
        `<p>Tim keuangan menjumlahkan ongkir dari ekspor CSV pesanan, dan komputernya membaca nomor pelanggan, waktu, channel, dan status juga. Di CSV tidak ada pilihan lain: satu baris teks berisi semua kolom. Ini delapan pesanan yang akan kita ikuti:</p>`,
        { tabel: "select order_id, channel, status, shipping_fee from app.orders where order_id between 104487 and 104494 order by order_id",
          judul: "Delapan pesanan, Sabtu 21 September 2024", kolom: ["Nomor", "Channel", "Status", "Ongkir"] },
        `<p>Di bab pandas 2 kamu sudah menulis Parquet dan membaca sebagian kolomnya. Itu bisa karena susunannya bertingkat. Baris dipotong menjadi kelompok baris bernama <b>row group</b>. Di dalam satu row group, nilai tiap kolom disimpan berdampingan, sebagai satu <b>column chunk</b> per kolom. Setiap column chunk dibagi lagi menjadi satu atau lebih <b>page</b>, satuan terkecil untuk pemadatan.</p>
<ol class="alur"><li>Berkas <small>1 atau lebih row group</small></li><li>Row group <small>1 column chunk per kolom</small></li><li>Column chunk <small>1 atau lebih page</small></li></ol>
<p>Di akhir berkas ada catatan tentang isinya, disebut metadata: letak setiap column chunk dan statistiknya. Letaknya di akhir supaya berkas bisa ditulis sekali jalan tanpa kembali ke awal. Pembaca melihat catatan itu dulu, lalu hanya mengambil potongan <code>shipping_fee</code>.</p>
<p>Lihat susunan itu pada seluruh pesanan. <code>pa.Table.from_pandas(df, preserve_index=False)</code> mengubah DataFrame menjadi tabel Arrow (bentuk tabel milik pyarrow) tanpa index pandas, lalu <code>pq.write_table</code> menuliskannya:</p>`,
        { lang: "py", code: `import pandas as pd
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
    print(i, rg.num_rows, "baris | order_ts", st.min, "s.d.", st.max)`, note: "12.007 pesanan menjadi 5 row group: empat berisi 2.500 baris, yang terakhir 2.007. <code>order_ts</code> ada di posisi 2 (kolom ke-3). Row group 0 mencakup 1 Januari sampai 26 Mei 2024, row group 4 dari 15 Juli sampai 31 Oktober 2025, karena CSV-nya sudah urut menurut nomor pesanan yang naik seiring waktu." },
        `<p><code>row_group_size</code> membatasi jumlah baris per row group. Tanpa itu, pyarrow memakai paling banyak 1.048.576 (1024 × 1024) baris, sehingga seluruh pesanan TokoKita masuk satu row group.</p>
<h3>Kenapa berkasnya juga lebih kecil?</h3>
<p>Kolom <code>status</code> mengulang kata yang sama ribuan kali. Parquet bisa menyimpan setiap kata sekali di sebuah daftar, lalu tiap baris cukup menyimpan nomornya. Ini <b>encoding kamus</b> (di metadata tertulis <code>RLE_DICTIONARY</code>). <code>RLE</code> menulis nilai berulang sekali beserta jumlah ulangannya dan memakai bit sesedikit mungkin, sedangkan <code>PLAIN</code> menulis nilai apa adanya. Sesudah disusun begitu, setiap page dipadatkan dengan <b>kodek kompresi</b>, misalnya snappy (bawaan pyarrow), zstd, gzip, brotli, atau lz4.</p>`,
        { lang: "py", code: `import os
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
        print(nama, kol.path_in_schema, kol.encodings, kol.total_compressed_size, "byte")`, note: "Di mesin Dojo: tanpa kompresi 760.394 byte, snappy 352.799, zstd 237.645, gzip 232.154. Kolom <code>status</code> (hanya 5 nilai) 2.489 byte dengan kamus dan 10.382 tanpa. Untuk <code>order_id</code> yang semua nilainya berbeda, kamus justru memperbesar: 69.201 lawan 48.136. <code>RLE</code> tetap muncul tanpa kamus karena juga dipakai untuk catatan pendukung di setiap page." },
        `<p>Dokumentasi pyarrow menyebut snappy umumnya berkinerja lebih baik, sedangkan gzip bisa menghasilkan berkas lebih kecil. Pilih kodek dengan <code>compression=</code>, dan matikan kamus dengan <code>use_dictionary=False</code> (bawaannya True). Kalau daftar kamus terlalu besar, penulis kembali ke PLAIN.</p>`,
      ],
      cek: {
        q: "Sebuah berkas Parquet punya 6 kolom dan 4 row group. Ada berapa column chunk untuk kolom <code>shipping_fee</code>?",
        opsi: [
          { t: "4, satu di setiap row group", benar: true, kenapa: "Setiap row group berisi tepat satu column chunk untuk setiap kolom, jadi kolom itu punya satu potongan per row group." },
          { t: "1, karena satu kolom disimpan utuh berdampingan", kenapa: "Kolom disimpan berdampingan hanya di dalam satu row group. Row group berikutnya punya potongannya sendiri." },
          { t: "24, satu untuk setiap pasangan kolom dan row group", kenapa: "24 adalah jumlah column chunk seluruh berkas. Yang ditanya satu kolom saja." },
        ],
      },
      latihan: ["cloud-04-06"],
    },
    {
      title: "Ongkir di atas 12.000: perlukah membuka semua potongan?",
      isi: [
        `<p>Misalkan delapan pesanan tadi ditulis dengan 2 baris per row group. Metadata mencatat nilai terkecil (min) dan terbesar (max) setiap potongan:</p>`,
        { tabel: "select 'row group ' || ((order_id - 104487) / 2) as rg, min(order_id) || ' dan ' || max(order_id) as pesanan, min(shipping_fee) as terkecil, max(shipping_fee) as terbesar from app.orders where order_id between 104487 and 104494 group by 1 order by 1",
          judul: "Catatan ongkir per row group", kolom: ["Row group", "Berisi pesanan", "Ongkir min", "Ongkir max"] },
        `<p>Kamu mencari ongkir di atas 12.000. Tanpa melihat isinya, row group mana yang pasti boleh dilewati?</p>
<details class="lanjut"><summary>Cocokkan jawabanmu</summary><p>Row group 0 (max 12.000) dan row group 2 (max 9.000) tidak mungkin berisi ongkir di atas 12.000. Row group 1 dan 3 harus dibaca, dan di sanalah pesanan 104489 (15.000) dan 104493 (18.000) berada.</p></details>
<p>Menyerahkan syarat filter ke pembaca berkas supaya ia bisa melewati potongan seperti ini disebut <b>predicate pushdown</b> (predikat = syarat). Di pyarrow, modul <code>pyarrow.dataset</code> (disingkat <code>ds</code>) mengerjakannya. Syarat ditulis dengan <code>ds.field("kolom")</code> dan digabung dengan <code>&amp;</code>. <code>ds.dataset</code> membuka berkas tanpa membaca datanya, dan <code>split_by_row_group(filter=...)</code> menyebut row group yang lolos. Sekarang cari pesanan Oktober 2025 di seluruh data, yang ditulis dengan dua urutan berbeda:</p>`,
        { lang: "py", code: `import pandas as pd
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
          "| baris Oktober 2025:", d.to_table(filter=oktober).num_rows)`, tebak: "Berkas kedua berisi pesanan yang sama, hanya diurutkan menurut nomor pelanggan. Apakah jumlah row group yang dibaca sama?",
          note: "Di pyarrow, satu berkas di dalam dataset disebut <i>fragment</i>, dan <code>split_by_row_group</code> memecahnya menjadi row group yang lolos syarat. Berkas yang urut waktu cukup membaca 1 dari 5 row group. Yang diurutkan menurut <code>customer_id</code> harus membaca kelimanya, karena setiap row group berisi tanggal dari awal sampai akhir. Hasilnya tetap sama, 590 pesanan, sama dengan <code>select count(*) from app.orders where order_ts &gt;= '2025-10-01'</code>." },
        `<aside class="tips"><p>Urutkan data menurut kolom yang paling sering difilter sebelum menulisnya. Statistik hanya berguna kalau rentang tiap potongan sempit.</p></aside>`,
      ],
      cek: {
        q: "Statistik sebuah row group untuk <code>shipping_fee</code> adalah min 0 dan max 15.000. Query mencari ongkir tepat 12.000. Apa yang dilakukan pembaca?",
        opsi: [
          { t: "Membacanya, karena 12.000 mungkin ada di situ", benar: true, kenapa: "Min dan max hanya batas. Angka di antaranya bisa ada, bisa tidak, jadi potongannya harus diperiksa." },
          { t: "Melewatinya, karena 12.000 bukan nilai min atau max", kenapa: "Kalau begitu banyak baris yang benar akan hilang. Nilai di tengah rentang tetap mungkin ada." },
          { t: "Langsung menjawab ada, tanpa membaca", kenapa: "Statistik tidak menyebut nilai apa saja yang ada di antara kedua batas." },
        ],
      },
      latihan: ["cloud-04-01", "cloud-04-07"],
    },
    {
      title: "Bisakah berkas lain tidak dibuka sama sekali?",
      isi: [
        `<p>Laporan bulanan selalu meminta satu bulan. Statistik membantu di dalam berkas, tetapi pembaca masih harus membuka berkasnya. Cara yang lebih tegas: pisahkan data ke folder menurut nilai kolom, misalnya <code>year=2025/month=10/</code>. Ini disebut <b>partisi folder</b> gaya Hive, mengikuti bentuk yang dipakai sistem gudang data Apache Hive. Bedanya dengan partisi di window function: yang ini membagi berkas, bukan baris hasil query.</p>`,
        { lang: "py", code: `from pathlib import Path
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
print(len(hasil), hasil["status"].value_counts().to_dict())`, note: "22 berkas, satu per bulan dari Januari 2024 sampai Oktober 2025, masing-masing bernama <code>part-0.parquet</code>. Filter Oktober 2025 membuka 1 berkas saja: 590 pesanan, yaitu completed 482, shipped 49, cancelled 33, returned 13, processing 13." },
        `<p><code>partitioning=["year", "month"]</code> dengan <code>partitioning_flavor="hive"</code> membuat satu folder per kombinasi nilai. Nama bulan tidak diberi nol di depan (<code>month=1</code>). Kolom partisi tidak disimpan di dalam berkas. Nilainya hanya ada di nama folder, dan dikembalikan sebagai kolom saat dibaca dengan <code>partitioning="hive"</code>. Filter pada kolom itu membuat folder lain tidak disentuh. <code>Path.rglob("*.parquet")</code> mencari berkas di semua subfolder.</p>
<p>Kalau folder tujuan sudah berisi data, <code>write_dataset</code> bawaannya menolak dengan error.</p>`,
      ],
      cek: {
        q: "Tabel dipartisi menurut <code>year</code> dan <code>month</code>. Analis memfilter <code>channel = 'ios'</code> saja. Berapa folder bulan yang harus dibuka?",
        opsi: [
          { t: "Semuanya, karena nama folder tidak memuat channel", benar: true, kenapa: "Partisi hanya memangkas pekerjaan kalau filternya menyebut kolom partisi. Untuk channel, setiap bulan bisa berisi baris yang dicari." },
          { t: "Hanya folder bulan terbaru", kenapa: "Tidak ada syarat waktu, jadi pesanan ios dari bulan mana pun termasuk jawaban." },
          { t: "Tidak satu pun, cukup membaca metadata foldernya", kenapa: "Folder tidak menyimpan hitungan per channel. Isi berkasnya harus dibaca." },
        ],
      },
      latihan: ["cloud-04-05", "cloud-04-08"],
    },
    {
      title: "Folder berisi ribuan berkas kecil",
      isi: [
        `<p>Rekanmu senang dengan partisi, lalu membaginya lebih halus: per tanggal dan per channel. Minggu depannya ia mengeluh pembacaan malah lambat. Ukur pesanan Oktober 2025 dalam dua susunan:</p>`,
        { lang: "py", code: `import os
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
ringkas([Path("/kerja/satu.parquet")])`, note: "590 pesanan yang sama: 93 berkas (31 hari kali 3 channel) berjumlah 258.583 byte dengan 64% di antaranya metadata, lawan satu berkas 21.740 byte. <code>serialized_size</code> adalah ukuran metadata di akhir berkas, dan <code>replace_schema_metadata(None)</code> membuang catatan pandas supaya perbandingannya adil." },
        `<p>Setiap berkas membawa skema dan metadata sendiri, dan harus dibuka satu per satu. Ini yang disebut <b>masalah berkas kecil</b>. Pedoman dokumentasi pyarrow: hindari berkas lebih kecil dari 20 MB atau lebih besar dari 2 GB, dan hindari lebih dari 10.000 partisi. <code>write_dataset</code> sendiri menolak lebih dari 1.024 partisi sekaligus (<code>max_partitions</code>), error yang akan kamu temui kalau pesanan dua tahun dipartisi per tanggal dan channel.</p>
<p>Jadi pilih kolom partisi yang nilainya sedikit dan sering dipakai di filter. Kalau berkas kecil sudah terlanjur banyak, gabungkan. Di Delta Lake, penggabungan itu dikerjakan perintah bernama OPTIMIZE.</p>`,
      ],
      cek: {
        q: "Tabel 2 GB dipartisi menurut <code>customer_id</code> yang punya 1.000 nilai. Kira-kira apa yang akan kamu dapat?",
        opsi: [
          { t: "Query per pelanggan dan semua query lain sama-sama jadi cepat", kenapa: "Query untuk satu pelanggan memang hanya membuka satu folder. Query lain harus membuka ratusan atau ribuan berkas kecil." },
          { t: "Sekitar 1.000 folder berisi berkas kecil, jauh di bawah pedoman 20 MB", benar: true, kenapa: "2 GB dibagi 1.000 hanya sekitar 2 MB per folder. Metadata dan pembukaan berkas mulai mendominasi." },
          { t: "Pemuatan ditolak karena pelanggan terlalu banyak untuk Parquet", kenapa: "Parquet tidak membatasi jumlah folder. Batas 1.024 partisi milik <code>write_dataset</code>, dan 1.000 masih di bawahnya. Jadi pemuatannya berhasil, dan masalahnya baru terasa saat dibaca." },
        ],
      },
      latihan: ["cloud-04-09"],
    },
    {
      title: "Partner mengirim berkas .avro dan .orc. Apa itu?",
      isi: [
        `<p>Partner logistik tidak mengirim CSV lagi. Folder mereka berisi berkas <code>.avro</code> dan sisa ekspor lama berakhiran <code>.orc</code>. Sebelum membaca, kamu perlu tahu bentuk penyimpanannya.</p>
<p>Bayangkan delapan pesanan tadi. Ada dua cara menuliskannya ke berkas: <b>per baris</b> (seluruh pesanan 104487, lalu seluruh pesanan 104488) atau <b>per kolom</b> (semua status, lalu semua ongkir). Parquet dan <b>ORC</b> menyimpan per kolom. <b>Avro</b> menyimpan per record, yaitu per baris.</p>
<div class="tw"><table class="t"><tr><th></th><th>Parquet</th><th>ORC</th><th>Avro</th></tr>
<tr><td>Susunan</td><td>Per kolom, dalam row group</td><td>Per kolom, dalam <i>stripe</i> (sekitar 64 MB secara bawaan)</td><td>Per record, berurutan</td></tr>
<tr><td>Skema</td><td>Di metadata berkas</td><td>Di dalam berkas</td><td>Ditulis dalam JSON dan disimpan bersama datanya</td></tr>
<tr><td>Kuat di</td><td>Analitik: membaca sedikit kolom dari banyak baris</td><td>Analitik, lahir di dunia Hive</td><td>Menulis dan mengirim record utuh satu per satu</td></tr></table></div>
<p>ORC dibuat pada 2013 untuk mempercepat Hive, dan juga menyimpan statistik supaya bagian yang tidak perlu bisa dilewati. Avro menarik saat skema berubah: pembaca punya dua skema, milik penulis dan milik dirinya, lalu mencocokkan kolom menurut nama. Itulah sebabnya Avro sering dipakai untuk pesan yang dikirim antarsistem.</p>
<p>Aturan praktisnya: terima data mentah dalam format apa pun yang dikirim, lalu simpan tabel analitik sebagai Parquet atau Delta. Jangan menerjemahkan akhiran berkas menjadi tebakan: baca skemanya.</p>`,
      ],
      cek: {
        q: "Sistem kasir mengirim pesanan satu per satu begitu transaksi selesai, dan skemanya sesekali bertambah kolom. Format apa yang paling pas untuk pesan itu?",
        opsi: [
          { t: "Avro", benar: true, kenapa: "Menyimpan record utuh dan membawa skemanya, sehingga pembaca bisa menyesuaikan." },
          { t: "Parquet", kenapa: "Format kolom paling efisien kalau banyak baris ditulis sekaligus, bukan satu pesanan per berkas." },
          { t: "ORC", kenapa: "Sama seperti Parquet, ORC format kolom untuk analitik." },
        ],
      },
      latihan: ["cloud-04-15"],
    },
    {
      title: "Proses tulis mati di tengah. Berkas mana yang sah?",
      isi: [
        `<p>Proses malam yang memperbarui pesanan mati separuh jalan. Folder sekarang berisi berkas lama dan sebagian berkas baru, dan folder Parquet biasa tidak punya catatan mana yang berlaku. <b>Delta Lake</b> menambahkan catatan itu: folder <code>_delta_log</code>, disebut <b>transaction log</b>. Ikuti untuk delapan pesanan kita:</p>`,
        { judul: "Delapan pesanan sebagai tabel Delta", langkah: [
          { t: "<p><b>Versi 0.</b> Data ditulis sebagai dua berkas. Lalu satu berkas log mencatat keduanya dengan aksi <code>add</code> (masuk tabel). Nama log adalah nomor versi dalam 20 digit.</p>",
            tabel: "select * from (values ('00000000000000000000.json', 'add', 'part-0000.parquet', '104487 sampai 104490'), ('00000000000000000000.json', 'add', 'part-0001.parquet', '104491 sampai 104494')) t(log, aksi, berkas, isi)" },
          { t: "<p><b>Ubah satu status.</b> Berkas Parquet tidak diedit di tempat. Penulis lebih dulu menulis <code>part-0002.parquet</code> berisi empat baris yang sudah dibetulkan. Belum ada log baru, jadi pembaca masih melihat versi 0.</p>" },
          { t: "<p><b>Versi 1.</b> Satu berkas log baru muncul, sekaligus: <code>remove</code> yang lama, <code>add</code> yang baru.</p>",
            tabel: "select * from (values ('00000000000000000001.json', 'remove', 'part-0001.parquet'), ('00000000000000000001.json', 'add', 'part-0002.parquet')) t(log, aksi, berkas)" },
          { t: "<p><b>Membaca.</b> Putar ulang log dari versi 0. Yang pernah di-add dan belum di-remove adalah isi tabel. <code>part-0001</code> masih ada di disk, tetapi bukan bagian tabel.</p>",
            tabel: "select * from (values (0, 'part-0000, part-0001'), (1, 'part-0000, part-0002')) t(versi, berkas_yang_dibaca)" },
        ] },
        `<p>Perubahan baru berlaku saat berkas log-nya ada. Berhasil seluruhnya atau tidak terlihat sama sekali: itulah dasar transaksi <b>ACID</b> di Delta. Penulis yang bentrok gagal dengan error, bukan merusak tabel, dan pembaca tetap melihat keadaan utuh sejak awal query-nya.</p>
<p>Isi log adalah satu aksi per baris dalam JSON (JSON Lines): <code>metaData</code> (skema dan kolom partisi), <code>protocol</code> (versi protokol), <code>add</code> (berkas, ukuran, statistik), <code>remove</code>, dan <code>commitInfo</code> (keterangan operasi).</p>
<p>Delta Lake tidak tersedia di mesin Python Dojo. Kode di bawah adalah <b>tiruan untuk belajar</b>, ditulis sendiri mengikuti bentuk aksi di spesifikasi dan disederhanakan (<code>schemaString</code> asli berisi skema lengkap bertipe). Versi 0 menulis seluruh pesanan sebagai dua berkas, 2024 dan 2025. Versi 1 menggabungkan data susulan <code>raw.orders_batch2</code> (data yang datang belakangan): 75 pesanan lama berubah status dan 290 pesanan baru, semuanya bertanggal 2025. <code>pd.concat([a, b])</code> menumpuk dua DataFrame.</p>`,
        { lang: "py", code: `${TIRUAN}

# --- membaca log tiruan ---
${PUTAR}

for p in sorted(log.glob("*.json")):
    print(p.name)
with open(log / "00000000000000000001.json", encoding="utf-8") as f:
    for baris in f:
        print(baris.strip()[:60])
for v in [0, 1]:
    df = baca(v)
    print("versi", v, berkas_aktif(v), len(df), "baris |", (df["status"] == "completed").sum(), "completed")`, note: "Versi 1 hanya mengganti berkas 2025 (<code>remove</code> part-0001, <code>add</code> part-0002), karena tidak ada pesanan 2024 yang berubah. Versi 0: 12.007 baris, 10.879 completed. Versi 1: 12.297 baris, 10.937 completed. Ingat, ini tiruan, bukan keluaran Delta sungguhan." },
      ],
      cek: {
        q: "Penulis sudah selesai menulis tiga berkas Parquet baru ke folder tabel Delta, lalu mati sebelum membuat berkas log. Apa yang dilihat pembaca?",
        opsi: [
          { t: "Tabel versi sebelumnya, tanpa tiga berkas itu", benar: true, kenapa: "Pembaca hanya mengikuti log. Berkas yang tidak pernah di-add bukan bagian tabel." },
          { t: "Data lama ditambah isi tiga berkas baru", kenapa: "Itu yang terjadi di folder Parquet biasa. Delta tidak membaca berkas hanya karena ia ada di folder." },
          { t: "Error, sampai seseorang menghapus tiga berkas itu", kenapa: "Tabelnya tetap sehat. Berkas tanpa catatan di log itu diabaikan." },
        ],
      },
      latihan: ["cloud-04-02", "cloud-04-10"],
    },
    {
      title: "Datanya tertimpa. Bisakah melihat yang kemarin?",
      isi: [
        `<p>Seorang analis menjalankan UPDATE yang salah, dan bertanya dengan suara pelan apakah angka kemarin masih ada. Di tabel Delta, sering kali masih, karena berkas lama tidak langsung dihapus. Membaca versi lama disebut <i>time travel</i>. Di Spark SQL ditulis <code>VERSION AS OF 0</code> atau <code>TIMESTAMP AS OF '2025-11-01'</code>, dan di PySpark <code>spark.read.format("delta").option("versionAsOf", 0).load(path)</code>.</p>`,
        { lang: "file", filename: "riwayat_orders.sql", code: `-- Jalankan per sel di notebook Fabric (awali sel dengan %%sql). orders adalah tabel Delta di lakehouse.
DESCRIBE HISTORY orders;

SELECT status, count(*) FROM orders VERSION AS OF 0 GROUP BY status;
SELECT status, count(*) FROM orders TIMESTAMP AS OF '2025-11-01' GROUP BY status;

RESTORE TABLE orders TO VERSION AS OF 0;

VACUUM orders DRY RUN;            -- hanya menampilkan berkas yang akan dihapus
VACUUM orders;                    -- retensi bawaan 7 hari
VACUUM orders RETAIN 168 HOURS;   -- 168 jam = 7 hari, ditulis eksplisit`, note: "Contoh untuk dibaca. <code>DESCRIBE HISTORY</code> menampilkan versi, waktu, dan operasi, dari yang terbaru. <code>RESTORE</code> mengembalikan tabel, dan tercatat sebagai versi baru. <code>DRY RUN</code> hanya menampilkan berkas yang akan dihapus." },
        `<p>Riwayat log disimpan 30 hari secara bawaan. Ada satu perintah yang bisa memutus jalan pulang: <b>VACUUM</b>. Ia menghapus berkas data yang tidak lagi dirujuk tabel dan lebih tua dari batas retensi (masa simpan), bawaannya 7 hari. Berkas log tidak dihapus, dan VACUUM tidak berjalan sendiri. Tiruannya bisa kamu jalankan:</p>`,
        { lang: "py", siap: "tabel tiruan <code>/kerja/orders_delta</code> dengan dua versi log", setup: TIRUAN, code: `${PUTAR}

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
print("versi 1:", len(baca(1)), "baris")`, note: "Sebelum VACUUM tiruan ada tiga berkas dan versi 0 terbaca. Sesudah part-0001 hilang, versi 0 gagal dibaca, sedangkan versi terbaru utuh. Log versi 0 masih ada, tetapi log tanpa berkas datanya tidak cukup." },
        `<p>Akibatnya, time travel dan RESTORE ke versi yang berkasnya sudah dihapus akan gagal. Di Fabric, permintaan perawatan dari portal atau API dengan retensi di bawah 7 hari ditolak secara bawaan.</p>`,
      ],
      cek: {
        q: "UPDATE yang salah terjadi 3 hari lalu. Belum ada VACUUM. Apa langkah pertamamu yang paling aman?",
        opsi: [
          { t: "Lihat DESCRIBE HISTORY, lalu periksa versi sebelum UPDATE", benar: true, kenapa: "Membaca versi lama tidak mengubah apa pun. Setelah yakin versinya benar, baru jalankan RESTORE." },
          { t: "Jalankan VACUUM supaya berkas hasil UPDATE yang salah hilang", kenapa: "VACUUM menghapus berkas yang tidak lagi dirujuk, yaitu justru berkas lama yang kamu butuhkan kalau sudah cukup tua." },
          { t: "Langsung RESTORE ke versi 0", kenapa: "Versi 0 adalah keadaan paling awal. Semua perubahan yang benar sesudahnya ikut hilang dari tabel." },
        ],
      },
      latihan: ["cloud-04-03", "cloud-04-14"],
    },
    {
      title: "Sumber mengirim kolom baru",
      isi: [
        `<p>Pagi ini data susulan datang membawa kolom <code>voucher_code</code>, yang tidak ada di tabelmu. Delta memeriksa setiap tulisan terhadap skema tabel: kolomnya harus dikenal dan tipenya cocok, kalau tidak tulisan gagal dengan error. Pemeriksaan ini disebut <b>schema enforcement</b>. Kalau kolom baru memang diinginkan, izinkan secara sadar. Itu <b>schema evolution</b>:</p>`,
        { lang: "file", filename: "muat_batch.py", code: `# Sel PySpark (%%pyspark) di notebook Fabric. Seperti contoh di dokumentasi Fabric, objek spark dipakai langsung.
# Anggap tabel Delta orders_tiruan sudah ada dengan kolom yang sama (nama dan tipe) seperti batch, kecuali voucher_code.
batch = spark.read.option("header", True).option("inferSchema", True).csv("Files/raw/orders_batch2.csv")

# Gagal: batch punya kolom voucher_code yang tidak ada di tabel (schema enforcement)
batch.write.format("delta").mode("append").saveAsTable("orders_tiruan")

# Berhasil: kolom voucher_code ditambahkan ke tabel (schema evolution)
batch.write.format("delta").mode("append").option("mergeSchema", "true").saveAsTable("orders_tiruan")`, note: "Contoh untuk dibaca. <code>mergeSchema</code> menambahkan kolom yang belum ada di tabel. Untuk mengganti skema seluruhnya dipakai <code>overwriteSchema</code>. <code>header</code> dan <code>inferSchema</code> bawaannya false; tanpa <code>inferSchema</code> semua kolom terbaca sebagai teks, dan tipe yang tidak cocok juga membuat tulisan gagal. Di tabel Delta, <code>append</code> (menambah data) dan <code>overwrite</code> (mengganti seluruh isi) sama-sama atomik: berhasil utuh atau tidak mengubah apa pun." },
        `<p>Data susulan itu juga berisi pesanan lama yang statusnya berubah. Kalau di-append, pesanan itu jadi dobel. Pakai MERGE, sama seperti di bab mengubah data dengan aman: kunci yang cocok diubah, yang tidak cocok ditambahkan. Di contoh ini, berkas susulan tadi sudah dimuat menjadi tabel <code>orders_batch2</code>.</p>`,
        { lang: "file", filename: "merge_orders.sql", code: `MERGE INTO orders AS t
USING orders_batch2 AS s
ON t.order_id = s.order_id
WHEN MATCHED THEN
  UPDATE SET t.status = s.status, t.updated_at = s.updated_at
WHEN NOT MATCHED THEN
  INSERT (order_id, customer_id, order_ts, channel, status, shipping_fee, updated_at)
  VALUES (s.order_id, s.customer_id, s.order_ts, s.channel, s.status, s.shipping_fee, s.updated_at);`, note: "Contoh untuk dibaca. Dengan data TokoKita, 75 baris cocok dan diubah, 290 baris baru ditambahkan, sehingga tabel berisi 12.297 baris. Dijalankan lagi, jumlah baris tidak bertambah karena semua kunci sudah cocok." },
        `<p>Di balik layar sama seperti peragaan tadi: berkas yang memuat baris berubah ditulis ulang (<code>add</code>) dan yang lama dikeluarkan (<code>remove</code>).</p>
<aside class="jebak"><p>MERGE bisa gagal kalau lebih dari satu baris sumber cocok dengan baris tujuan yang sama. Buang dulu baris dobel di sumber. Di <code>raw.orders_batch2</code>, setiap <code>order_id</code> muncul sekali.</p></aside>`,
      ],
      cek: {
        q: "Pipeline append-mu gagal karena sumber menambah kolom <code>referral</code>. Belum ada yang tahu apa isinya. Apa yang paling bertanggung jawab?",
        opsi: [
          { t: "Pasang <code>mergeSchema</code> permanen supaya tidak gagal lagi", kenapa: "Sesudah itu kolom apa pun, termasuk salah ketik, masuk ke tabel tanpa ada yang memeriksa." },
          { t: "Tanyakan arti kolom itu, baru putuskan diambil atau dibuang", benar: true, kenapa: "Penolakan itu memang tugas schema enforcement. Perubahan skema sebaiknya keputusan, bukan kejadian." },
          { t: "Ganti mode menjadi <code>overwrite</code> supaya skemanya mengikuti data baru", kenapa: "Overwrite membuang isi tabel dan menggantinya dengan data susulan saja." },
        ],
      },
      latihan: ["cloud-04-11", "cloud-04-12"],
    },
    {
      title: "Pipeline hilir hanya mau baris yang berubah",
      isi: [
        `<p>Tim gudang mengisi ulang laporannya setiap malam dengan membaca seluruh tabel pesanan, lebih dari 12.000 baris, padahal yang berubah hanya beberapa ratus. Delta bisa mencatat perubahan per baris. Fiturnya bernama <b>change data feed</b> (umpan data perubahan), dan harus dinyalakan dulu per tabel.</p>`,
        { lang: "file", filename: "cdf.sql", code: `ALTER TABLE orders SET TBLPROPERTIES (delta.enableChangeDataFeed = true);

-- perubahan dari versi 2 sampai 5, ujungnya ikut
SELECT * FROM table_changes('orders', 2, 5);`, note: "Contoh untuk dibaca. Di PySpark: <code>spark.read.format(\"delta\").option(\"readChangeFeed\", \"true\").option(\"startingVersion\", 2)</code>. Cap waktu juga bisa dipakai menggantikan nomor versi." },
        `<p>Setiap baris hasilnya membawa tiga kolom tambahan: <code>_change_type</code> (<code>insert</code>, <code>update_preimage</code> yaitu isi sebelum diubah, <code>update_postimage</code> yaitu sesudahnya, dan <code>delete</code>), <code>_commit_version</code>, dan <code>_commit_timestamp</code>. Tiruannya dengan pandas, memakai data susulan yang sama dengan MERGE tadi:</p>`,
        { lang: "py", code: `import pandas as pd

lama = pd.read_csv("/data/app/orders.csv")
susulan = pd.read_csv("/data/raw/orders_batch2.csv")

cocok = susulan["order_id"].isin(lama["order_id"])
perubahan = pd.concat([
    lama[lama["order_id"].isin(susulan["order_id"])].assign(_change_type="update_preimage"),
    susulan[cocok].assign(_change_type="update_postimage"),
    susulan[~cocok].assign(_change_type="insert"),
])
print(perubahan["_change_type"].value_counts().sort_index().to_string())`, note: "Ini tiruan, bukan keluaran Delta. 75 pesanan lama tampil dua kali (sebelum dan sesudah), 290 pesanan baru sekali." },
        `<aside class="jebak"><p>Hanya perubahan <b>sesudah</b> fitur dinyalakan yang tercatat; meminta versi yang lebih lama memunculkan error. Berkas perubahan disimpan di folder <code>_change_data</code> dan mengikuti masa simpan tabel, jadi VACUUM ikut menghapusnya. Pipeline yang berhenti terlalu lama bisa kehilangan jejak.</p></aside>`,
      ],
      cek: {
        q: "Kamu baru menyalakan change data feed hari ini. Tim gudang meminta perubahan sejak bulan lalu. Apa jawabanmu?",
        opsi: [
          { t: "Tidak tersedia, karena yang dicatat hanya sesudah dinyalakan", benar: true, kenapa: "Untuk periode lama, muat ulang dari tabelnya, lalu baca feed mulai hari ini." },
          { t: "Tersedia, karena _delta_log sudah mencatat setiap baris", kenapa: "Log mencatat berkas yang ditambah dan dikeluarkan, bukan daftar perubahan per baris." },
          { t: "Tersedia, asalkan VACUUM belum pernah dijalankan", kenapa: "Berkas lama yang masih ada tidak membuat perubahan lama menjadi feed. Fiturnya belum aktif waktu itu." },
        ],
      },
      latihan: ["cloud-04-16"],
    },
    {
      title: "Menghapus satu baris menulis ulang berkas 1 GB?",
      isi: [
        `<p>Layanan pelanggan minta satu pesanan uji dihapus. Berkas Parquet tidak bisa diedit, jadi cara biasa menulis ulang seluruh berkas yang memuat baris itu. Kalau berkasnya besar, menghapus satu baris terasa mahal.</p>
<p><b>Deletion vector</b> adalah catatan kecil berisi baris mana di sebuah berkas yang dianggap sudah dihapus. Berkas aslinya tidak ditulis ulang; pembaca melewati baris yang ditandai.</p>`,
        { lang: "file", filename: "deletion_vector.sql", code: `ALTER TABLE orders SET TBLPROPERTIES ('delta.enableDeletionVectors' = true);

DELETE FROM orders WHERE order_id = 104492;    -- baris hanya ditandai

REORG TABLE orders APPLY (PURGE);              -- tulis ulang berkas tanpa baris bertanda`, note: "Contoh untuk dibaca. Sesudah REORG, berkas lama baru benar-benar hilang dari disk setelah masa simpannya lewat (bawaan 7 hari) dan VACUUM dijalankan." },
        `<p>Konsekuensinya:</p>
<ul><li>Baris yang ditandai masih ada di disk. Untuk penghapusan data pribadi, jalankan <code>REORG … APPLY (PURGE)</code>, tunggu sampai masa simpan berkas lama lewat (bawaan 7 hari), lalu jalankan VACUUM. VACUUM yang dijalankan langsung sesudah REORG belum membuang berkas lamanya, jadi jangan melapor "sudah terhapus" sebelum langkah terakhir selesai.</li>
<li>Berkas juga ditulis ulang tanpa baris bertanda oleh OPTIMIZE, tetapi OPTIMIZE tidak menjamin semua tanda diterapkan.</li>
<li>Menyalakannya menaikkan versi protokol tabel. Alat yang belum mendukung deletion vector tidak bisa membaca tabel itu, jadi periksa dulu siapa saja pembacanya.</li></ul>`,
      ],
      cek: {
        q: "Sesudah DELETE dengan deletion vector, ukuran folder tabel tidak berkurang. Kenapa?",
        opsi: [
          { t: "Barisnya hanya ditandai; berkas aslinya masih utuh", benar: true, kenapa: "Perlu REORG … APPLY (PURGE) atau penulisan ulang lain, lalu VACUUM sesudah masa simpannya lewat." },
          { t: "DELETE gagal diam-diam di tabel yang memakai fitur ini", kenapa: "DELETE berhasil: query tidak lagi melihat barisnya." },
          { t: "Deletion vector menyimpan salinan seluruh berkas", kenapa: "Ia hanya catatan kecil berisi baris mana yang dihapus." },
        ],
      },
      latihan: ["cloud-04-17"],
    },
    {
      title: "Sebulan kemudian tabelnya lambat lagi",
      isi: [
        `<p>Setiap tulisan menambah berkas, dan keluhan berkas kecil kembali, sekarang di tabel Delta. <b>OPTIMIZE</b> menggabungkan berkas kecil menjadi berkas yang lebih besar. Isi tabel tidak berubah, dan kalau langsung dijalankan sekali lagi tidak ada yang digabung lagi. Kamu bisa membatasinya dengan <code>WHERE</code> ke sebagian partisi. Berkas lama tetap ada sampai VACUUM.</p>`,
        { lang: "file", filename: "rawat_orders.sql", code: `-- Sel %%sql di notebook Fabric
OPTIMIZE orders;                                   -- gabungkan berkas kecil
OPTIMIZE orders WHERE year = 2025;                 -- satu partisi saja, kalau tabelnya dipartisi per year
OPTIMIZE orders ZORDER BY (customer_id);           -- susun ulang menurut customer_id
OPTIMIZE orders ZORDER BY (customer_id) VORDER;    -- urutannya: gabung, Z-order, lalu V-Order

SET spark.sql.parquet.vorder.default=TRUE;         -- tulisan berikutnya di sesi ini memakai V-Order
ALTER TABLE orders SET TBLPROPERTIES("delta.parquet.vorder.enabled" = "true");`, note: "Contoh untuk dibaca. Hasil OPTIMIZE (berkas ditambah dan dibuang) tercatat di <code>DESCRIBE HISTORY</code>. Properti tabel hanya berpengaruh ke tulisan berikutnya; berkas lama tetap sampai di-OPTIMIZE." },
        `<p>Di Fabric, target ukuran berkas OPTIMIZE bawaannya 1 GB. Ada juga <i>auto compaction</i>, OPTIMIZE otomatis sesudah tulisan kalau berkas kecil terlalu banyak. Microsoft menganjurkannya sebagai pilihan utama untuk sebagian besar pemuatan data, tetapi kamu harus menyalakannya dulu, lewat <code>spark.databricks.delta.autoCompact.enabled</code> atau properti tabel.</p>
<p><b>Z-order</b> (<code>ZORDER BY (customer_id)</code>) mengumpulkan nilai yang mirip di berkas yang sama, sehingga lebih banyak berkas bisa dilewati. Gagasannya sama dengan berkas urut lawan acak tadi. Cocok untuk kolom yang sering difilter dan nilainya banyak. Efeknya melemah setiap kolom ditambah. Berbeda dari OPTIMIZE biasa, setiap kali dijalankan berkasnya disusun ulang lagi.</p>
<p><b>V-Order</b> adalah cara Fabric menata row group, encoding, dan kompresi saat menulis supaya mesinnya membaca lebih cepat. Berkasnya tetap Parquet standar. Menulis menjadi rata-rata sekitar 15% lebih lambat, dan di workspace baru V-Order <b>nonaktif secara bawaan</b>. Aktifkan lewat <code>spark.sql.parquet.vorder.default=true</code>, properti tabel <code>delta.parquet.vorder.enabled</code>, profil sumber daya (paket pengaturan siap pakai) <code>readHeavyforSpark</code>, atau <code>OPTIMIZE orders VORDER</code>. Di portal, klik kanan tabel di Lakehouse explorer (panel daftar tabel dan berkas) lalu pilih Maintenance untuk OPTIMIZE dan VACUUM.</p>
<blockquote class="tiket" lang="en"><b>Practice question</b><p>Reports read a Delta table in a new Fabric workspace slowly. You need to improve read performance for existing files. Writes may become slower. What should you run?</p></blockquote>
<p>Tiga potongan menentukan. <i>Existing files</i>: mengubah pengaturan saja tidak cukup, berkas yang ada harus ditulis ulang. <i>Read performance</i> dan <i>writes may become slower</i> adalah pertukaran V-Order. Jawabannya <code>OPTIMIZE</code> dengan <code>VORDER</code>.</p>`,
      ],
      cek: {
        q: "Tim menjalankan <code>OPTIMIZE orders</code> tiap malam, tetapi ruang penyimpanan terus naik. Kenapa?",
        opsi: [
          { t: "Berkas lama masih disimpan sampai ada VACUUM", benar: true, kenapa: "Untuk sementara data yang sama ada dua kali. VACUUM membuang berkas lama sesudah lewat masa retensi." },
          { t: "OPTIMIZE menggandakan isi tabel setiap dijalankan", kenapa: "Isi tabel tidak berubah. Yang bertambah adalah berkas di disk, bukan baris di tabel." },
          { t: "Log transaksi menyimpan salinan seluruh data", kenapa: "Log hanya mencatat aksi dan statistik berkas, bukan isi baris." },
        ],
      },
      latihan: ["cloud-04-04", "cloud-04-13"],
    },
    {
      title: "Kolom filternya berubah. Partisi dan Z-order dibuat ulang?",
      isi: [
        `<p>Tahun lalu laporan memfilter per bulan, sekarang per pelanggan. Partisi folder sudah tertanam di susunan berkas, dan mengubahnya berarti menulis ulang tabel. Delta punya cara yang lebih luwes, <b>liquid clustering</b>: kamu menyebut kolom pengelompokan, Delta yang mengatur penempatan barisnya, dan kolomnya boleh diganti belakangan.</p>`,
        { lang: "file", filename: "liquid.sql", code: `CREATE TABLE orders_lc (order_id INT, customer_id INT, order_ts TIMESTAMP, status STRING)
USING DELTA CLUSTER BY (customer_id);

OPTIMIZE orders_lc;                                  -- mengelompokkan data baru
ALTER TABLE orders_lc CLUSTER BY (order_ts);         -- ganti kolom pengelompokan
OPTIMIZE orders_lc FULL;                             -- susun ulang seluruh data lama
ALTER TABLE orders_lc CLUSTER BY NONE;               -- matikan`, note: "Contoh untuk dibaca. Pengelompokan baru berlaku saat OPTIMIZE berjalan." },
        `<div class="tw"><table class="t"><tr><th></th><th>Partisi folder</th><th>Z-order</th><th>Liquid clustering</th></tr>
<tr><td>Ditentukan di</td><td>Susunan folder</td><td>Saat OPTIMIZE</td><td>Properti tabel</td></tr>
<tr><td>Ganti kolom</td><td>Tulis ulang tabel</td><td>Jalankan lagi dengan kolom lain</td><td>ALTER TABLE, lalu OPTIMIZE</td></tr>
<tr><td>Bisa digabung?</td><td>Dengan Z-order</td><td>Dengan partisi</td><td>Tidak dengan keduanya</td></tr></table></div>
<p>Batasnya: paling banyak 4 kolom pengelompokan, dan butuh Delta Lake 3.1 atau lebih baru. Perintah <code>OPTIMIZE … FULL</code> baru ada sejak Delta 3.3, jadi periksa versi Delta di platformmu. Pilih kolom yang sering difilter; statistik secara bawaan hanya dikumpulkan untuk 32 kolom pertama, jadi kolom pengelompokan sebaiknya termasuk di situ.</p>`,
      ],
      cek: {
        q: "Tabel sudah memakai partisi year. Kamu ingin menambah liquid clustering pada customer_id. Apa yang terjadi?",
        opsi: [
          { t: "Tidak bisa digabung dengan partisi", benar: true, kenapa: "Liquid clustering tidak kompatibel dengan partisi maupun ZORDER. Pilih salah satu." },
          { t: "Bisa, clustering bekerja di dalam setiap folder", kenapa: "Itu cara kerja Z-order bersama partisi. Liquid clustering tidak mendukungnya." },
          { t: "Bisa, asal customer_id dijadikan kolom partisi juga", kenapa: "Justru partisi yang tidak bisa dipakai bersamanya." },
        ],
      },
      latihan: ["cloud-04-18"],
    },
    {
      title: "Lowongan itu menyebut Iceberg dan Hudi. Sama dengan Delta?",
      isi: [
        `<p>Di lowongan kamu membaca "Iceberg or Hudi experience". Keduanya menjawab masalah yang sama dengan Delta: berkas data biasa ditambah catatan yang menentukan berkas mana yang sah, sehingga ada transaksi dan versi. Ketiganya disebut <b>format tabel</b> terbuka.</p>
<p><b>Apache Iceberg</b> mencatat keadaan tabel sebagai <b>snapshot</b>. Berkas metadata menunjuk daftar <i>manifest</i>, dan manifest mendaftar berkas data. Setiap perubahan menulis metadata baru lalu menggantinya sekaligus. Ciri yang sering disebut adalah <b>hidden partitioning</b>: kamu cukup menulis aturan seperti "per hari dari kolom waktu", lalu Iceberg menghitung nilainya sendiri. Penanya tidak perlu tahu kolom partisinya, berbeda dari folder gaya Hive. Nama tabel dicatat oleh sebuah <i>catalog</i> (daftar tabel), misalnya Hive atau AWS Glue. Mesin yang membacanya antara lain Spark, Trino, dan Flink.</p>
<p><b>Apache Hudi</b> (dibaca "hoodie") menekankan <b>upsert</b> dan penghapusan yang hemat, serta membaca hanya yang berubah (<i>incremental query</i>). Ada dua jenis tabel:</p>
<div class="tw"><table class="t"><tr><th>Jenis</th><th>Saat baris berubah</th><th>Cocok untuk</th></tr>
<tr><td><b>Copy on Write</b></td><td>Berkas dasar baru ditulis, seperti Delta tanpa deletion vector</td><td>Lebih banyak membaca daripada menulis</td></tr>
<tr><td><b>Merge on Read</b></td><td>Perubahan ditulis ke berkas catatan, digabung saat dibaca, lalu dipadatkan berkala</td><td>Data masuk terus dan harus cepat tercatat</td></tr></table></div>
<p>Memilih di antaranya jarang soal mana yang paling bagus. Yang menentukan: platform yang dipakai tim dan mesin apa saja yang harus membacanya. Di Fabric dan Databricks, bawaannya Delta.</p>`,
      ],
      cek: {
        q: "Apa persamaan paling dasar Delta, Iceberg, dan Hudi?",
        opsi: [
          { t: "Berkas data ditambah catatan yang menentukan versi tabel", benar: true, kenapa: "Catatan itu yang memberi transaksi, riwayat, dan perubahan yang aman." },
          { t: "Semuanya menyimpan data di dalam database server", kenapa: "Ketiganya berbasis berkas, biasanya di penyimpanan objek." },
          { t: "Semuanya hanya bisa dibaca oleh Spark", kenapa: "Iceberg, misalnya, juga dibaca Trino dan Flink." },
        ],
      },
      latihan: ["cloud-04-19"],
    },
  ],
  perintah: [
    { kelompok: "Parquet dengan pyarrow", bentuk: "pa.Table.from_pandas(df, preserve_index=False)", arti: "Mengubah DataFrame menjadi tabel Arrow tanpa index pandas.", lain: true },
    { bentuk: "pq.write_table(tabel, path, row_group_size=n, compression=\"snappy\", use_dictionary=True)", arti: "Menulis Parquet. n membatasi baris per row group; bawaan kodek snappy.", lain: true },
    { bentuk: "pq.read_metadata(path).row_group(i).column(j).statistics", arti: "Statistik min/max per column chunk.", lain: true },
    { kelompok: "Dataset dan partisi", bentuk: "ds.dataset(path, format=\"parquet\")", arti: "Membuka berkas atau folder tanpa membaca datanya.", lain: true },
    { bentuk: "ds.field(\"kolom\") >= nilai", arti: "Menyusun syarat filter; gabung dengan &.", lain: true },
    { bentuk: "fragment.split_by_row_group(filter=syarat)", arti: "Row group yang lolos menurut statistik.", lain: true },
    { bentuk: "ds.write_dataset(tabel, folder, format=\"parquet\", partitioning=[kolom], partitioning_flavor=\"hive\")", arti: "Menulis folder kolom=nilai. Menolak folder yang sudah berisi.", lain: true },
    { bentuk: "ds.dataset(folder, partitioning=\"hive\")", arti: "Membaca folder partisi; kolom partisi kembali sebagai kolom.", lain: true },
    { kelompok: "Delta: riwayat", bentuk: "SELECT ... FROM orders VERSION AS OF 0", arti: "Membaca versi lama. TIMESTAMP AS OF untuk menurut waktu.", lain: true },
    { bentuk: "spark.read.format(\"delta\").option(\"versionAsOf\", 0).load(path)", arti: "Time travel dari PySpark.", lain: true },
    { bentuk: "DESCRIBE HISTORY orders", arti: "Daftar versi dan operasinya.", lain: true },
    { bentuk: "RESTORE TABLE orders TO VERSION AS OF 0", arti: "Mengembalikan tabel; gagal kalau berkasnya sudah di-VACUUM.", lain: true },
    { bentuk: "VACUUM orders [DRY RUN] [RETAIN 168 HOURS]", arti: "Menghapus berkas lama. Bawaan 7 hari; jalankan DRY RUN dulu.", lain: true },
    { kelompok: "Delta: menulis dan mengubah", bentuk: "df.write.format(\"delta\").mode(\"append\").option(\"mergeSchema\", \"true\").saveAsTable(\"t\")", arti: "Mengizinkan kolom baru. overwriteSchema mengganti skema. Sumber bisa berkas seperti Files/raw/... .", lain: true },
    { bentuk: "MERGE INTO t USING s ON t.k = s.k WHEN MATCHED THEN UPDATE SET ... WHEN NOT MATCHED THEN INSERT ...", arti: "Upsert. Gagal kalau beberapa baris sumber cocok ke satu baris tujuan.", lain: true },
    { kelompok: "Delta: fitur tabel", bentuk: "ALTER TABLE t SET TBLPROPERTIES (delta.enableChangeDataFeed = true)", arti: "Mulai mencatat perubahan per baris; tidak berlaku mundur.", lain: true },
    { bentuk: "SELECT * FROM table_changes('t', 2, 5)", arti: "Membaca perubahan antara dua versi, ujungnya ikut.", lain: true },
    { bentuk: "ALTER TABLE t SET TBLPROPERTIES ('delta.enableDeletionVectors' = true)", arti: "DELETE menandai baris. Menaikkan versi protokol.", lain: true },
    { bentuk: "REORG TABLE t APPLY (PURGE)", arti: "Menulis ulang berkas tanpa baris bertanda; ikuti dengan VACUUM sesudah masa simpan lewat.", lain: true },
    { bentuk: "CREATE TABLE t (...) USING DELTA CLUSTER BY (kolom)", arti: "Liquid clustering, paling banyak 4 kolom.", lain: true },
    { bentuk: "ALTER TABLE t CLUSTER BY (kolom) | CLUSTER BY NONE", arti: "Mengganti atau mematikan pengelompokan.", lain: true },
    { kelompok: "Delta: perawatan", bentuk: "OPTIMIZE orders WHERE year = 2025", arti: "Menggabungkan berkas kecil, bisa dibatasi ke partisi.", lain: true },
    { bentuk: "OPTIMIZE orders ZORDER BY (customer_id)", arti: "Mengumpulkan nilai mirip. Disusun ulang setiap dijalankan.", lain: true },
    { bentuk: "OPTIMIZE orders VORDER", arti: "Menulis ulang dengan V-Order (Fabric).", lain: true },
    { bentuk: "SET spark.sql.parquet.vorder.default=TRUE", arti: "V-Order untuk tulisan berikutnya di sesi ini.", lain: true },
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
    "Parquet dan ORC menyimpan per kolom; Avro per record bersama skemanya. Delta, Iceberg, dan Hudi adalah format tabel di atas berkas.",
    "Change data feed mencatat perubahan per baris sejak dinyalakan. Deletion vector menandai baris terhapus. Liquid clustering menggantikan partisi dan Z-order.",
    "MERGE menulis ulang berkas yang berisi baris yang berubah. OPTIMIZE menggabungkan berkas kecil; Z-order mengelompokkan nilai mirip; V-Order di Fabric nonaktif secara bawaan di workspace baru.",
  ],
  drills,
};
