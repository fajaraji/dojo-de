// Bagian cloud: PySpark untuk pekerjaan sehari-hari.
// Klaim Spark dan Delta Lake dibaca lewat Context7 (Spark 4.3, Delta Lake 4.3); sumber per klaim: docs/riset/2026-12-28-sumber-cloud-07.md.
import { drills } from "./soal/cloud-07.js";

const BACA_PESANAN = `import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
b = pd.read_csv("/data/raw/orders_batch2.csv")`;

const BACA_ITEM = `import pandas as pd

items = pd.read_csv("/data/app/order_items.csv")`;

export default {
  id: "cloud-07",
  part: "cloud",
  title: "PySpark untuk pekerjaan sehari-hari",
  topik: "StructType, mode baca, explode, window, dedup, semi dan anti join, MERGE Delta, partisi, Spark UI, skew, AQE, Structured Streaming, assertDataFrameEqual",
  lead: "Job malam TokoKita ditulis dengan PySpark, dan kamu yang memegangnya sekarang. Di akhir bab kamu bisa menulis tugas sehari-harinya, mencari penyebab job yang lambat, mengubahnya menjadi aliran, dan mengetesnya.",
  pembuka: "<p>Kamu sudah tahu dari <a href=\"#cloud-03\">bab Spark</a> apa itu driver, executor, partisi, task, shuffle, dan DataFrame. Di bab ini kode PySpark hanya untuk dibaca, karena Spark tidak jalan di browser. Setiap hasil angkanya dihitung dengan SQL atau pandas yang benar-benar jalan atas data TokoKita. Kalau ingin menjalankan Spark sungguhan tanpa memasang apa pun, pakai Databricks Free Edition, yang dibahas di <a href=\"#cloud-09\">bab Databricks</a>. Free Edition hanya punya compute serverless, sehingga Spark UI, <code>checkpoint()</code>, dan trigger selain <code>availableNow</code> tidak bisa dicoba di sana. Versi yang dibaca untuk bab ini: Apache Spark 4.3 dan Delta Lake 4.3.</p>",
  minutes: 150,
  goals: [
    "Membaca CSV dengan skema StructType dan memilih perlakuan untuk baris rusak.",
    "Meratakan JSON bersarang dengan from_json, getField, dan explode.",
    "Menulis window, dedup, semi join, anti join, pivot, dan pengisian nilai kosong di PySpark.",
    "Menerapkan perubahan ke tabel Delta dengan MERGE dan menulis hasil berpartisi tanpa menghapus yang lain.",
    "Membaca Spark UI dan memperbaiki join lambat dengan broadcast, AQE, dan salting.",
    "Memilih antara repartition, coalesce, cache, persist, dan checkpoint.",
    "Membaca job Structured Streaming: output mode, trigger, checkpoint, dan watermark.",
    "Menguji transformasi dengan pytest dan assertDataFrameEqual, lalu menjalankannya dengan spark-submit.",
  ],
  terms: [
    { term: "StructType", def: "Daftar kolom beserta tipenya untuk DataFrame Spark. Setiap kolom ditulis sebagai StructField(nama, tipe, boleh_null)." },
    { term: "skew", def: "Ketimpangan: sebagian kecil nilai kunci memiliki jauh lebih banyak baris daripada yang lain, sehingga satu task bekerja jauh lebih lama." },
    { term: "salting", def: "Menambahkan angka acak atau bergilir pada kunci yang ketimpang supaya barisnya tersebar ke beberapa partisi." },
    { term: "AQE", def: "Adaptive Query Execution: Spark menyesuaikan rencana saat query berjalan, memakai ukuran data yang sebenarnya." },
    { term: "spill", def: "Data sementara yang ditulis ke disk karena tidak muat di memori yang tersedia untuk task." },
    { term: "UDF", def: "User-defined function: fungsi buatan sendiri yang dipakai Spark seperti fungsi bawaan." },
    { term: "Spark UI", def: "Halaman web milik aplikasi Spark yang menunjukkan job, stage, task, dan ukuran data yang dipindahkan." },
    { term: "Structured Streaming", def: "Cara Spark mengolah data yang terus berdatangan dengan kode DataFrame yang hampir sama dengan olahan sekali jalan." },
    { term: "micro-batch", def: "Potongan kecil data yang baru datang, diolah sekali jalan. Structured Streaming bekerja sebagai rentetan micro-batch." },
    { term: "checkpoint", def: "Hasil sementara yang ditulis Spark ke penyimpanan. Langkah berikutnya mulai dari berkas itu, jadi rencana query yang panjang tidak ikut dibawa." },
  ],
  introduces: [],
  sections: [
    {
      title: "Berkas harga dari pemasok: berapa tipe kolomnya?",
      topik: "StructType, StructField, inferSchema",
      isi: [
        `<p>Tugas pertamamu di job malam: baca berkas harga yang dikirim pemasok, lalu simpan untuk dipakai besok. Isinya tidak rapi. Ini enam baris pertamanya:</p>`,
        { tabel: "select row_no, sku_text, price_text, effective_date_text from raw.supplier_price_upload where row_no <= 6 order by row_no", judul: "Berkas harga pemasok (enam baris pertama)", kolom: ["Baris", "SKU", "Harga (teks)", "Tanggal berlaku (teks)"] },
        `<p>Kolom harga berisi teks seperti <code>Rp 63.900</code>, <code>229.900</code>, dan kosong. Kalau kamu menulis <code>inferSchema=True</code>, Spark membaca berkas itu sekali untuk menebak tipenya, lalu membacanya lagi untuk memuat. Tebakannya bisa berubah saat isi berkas berubah, sehingga kolom yang kemarin angka, hari ini teks. Bawaan <code>inferSchema</code> adalah <code>false</code>: semua kolom CSV terbaca sebagai teks.</p>
<p>Untuk job yang berjalan setiap malam, tulis tipenya sendiri dengan <b>StructType</b>. Setiap kolom adalah <code>StructField(nama, tipe, boleh_null)</code>. Isian ketiga hanya keterangan: saat membaca berkas, Spark tetap menganggap semua kolom boleh kosong, jadi baris tanpa <code>row_no</code> tidak ditolak dan harus kamu periksa sendiri.</p>`,
        { lang: "file", filename: "baca_harga.py", code: `from pyspark.sql import SparkSession
from pyspark.sql.types import StructType, StructField, IntegerType, StringType

spark = SparkSession.builder.appName("tokokita-malam").getOrCreate()

skema = StructType([
    StructField("row_no", IntegerType(), False),
    StructField("sku_text", StringType(), True),
    StructField("price_text", StringType(), True),
    StructField("effective_date_text", StringType(), True),
    StructField("supplier", StringType(), True),
])
harga = spark.read.csv("landing/supplier_price.csv", header=True, schema=skema)
harga.printSchema()`, note: "Contoh untuk dibaca. Skema juga bisa ditulis sebagai teks, misalnya <code>schema=\"row_no INT, sku_text STRING\"</code>. Berkas dari pihak lain lebih aman dibaca sebagai teks dulu (lapisan mentah), baru diubah tipenya dengan aturan yang kamu tulis sendiri." },
        `<p>Kenapa harga tidak langsung dibaca sebagai angka? Coba lihat apa yang terjadi kalau teks harganya diubah paksa. Yang di bawah ini meniru pembacaan angka dengan pandas:</p>`,
        { lang: "py", code: `import pandas as pd

h = pd.read_csv("/data/raw/supplier_price_upload.csv", dtype=str)
t = h["price_text"]
angka = pd.to_numeric(t, errors="coerce")

print("jumlah baris:", len(h))
print("teksnya angka polos:", t.str.fullmatch(r"\\d+").sum())
print("jadi angka:", angka.notna().sum(), "| di antaranya di bawah 1000:", (angka < 1000).sum())
print(h.loc[angka < 1000, ["row_no", "price_text"]].head(2).to_string(index=False))`,
          note: "Dari 61 baris hanya 10 yang berupa angka polos. Teks seperti <code>229.900</code> lolos sebagai angka, tetapi nilainya menjadi 229,9 rupiah. Tidak ada error, hanya harga yang salah seribu kali lipat." },
      ],
      cek: {
        q: "Job malam membaca CSV pemasok dengan inferSchema=True. Suatu hari pemasok menaruh teks 'call' di satu baris kolom harga. Risiko apa yang paling tepat?",
        opsi: [
          { t: "Tipe kolom hasil tebakan bisa berubah", benar: true, kenapa: "Tebakan mengikuti isi berkas, jadi satu baris teks bisa membuat seluruh kolom harga terbaca sebagai teks dan langkah sesudahnya gagal atau salah." },
          { t: "Spark menolak berkas itu dengan pesan error", kenapa: "Menebak tipe tidak menolak apa pun. Ia memilih tipe yang bisa menampung semua nilai, biasanya teks." },
          { t: "Baris itu dibuang diam-diam oleh Spark", kenapa: "Membuang baris adalah perilaku mode DROPMALFORMED, bukan akibat dari menebak tipe." },
        ],
      },
      latihan: ["cloud-07-01"],
    },
    {
      title: "Satu baris rusak di tengah berkas: lanjut atau berhenti?",
      topik: "PERMISSIVE, DROPMALFORMED, FAILFAST, columnNameOfCorruptRecord",
      isi: [
        `<p>Kamu sudah menulis skema dengan harga bertipe angka bulat, dan sekarang harus memutuskan: kalau satu baris tidak cocok, apa yang terjadi? Pembaca CSV dan JSON Spark punya opsi <code>mode</code> dengan tiga nilai.</p>`,
        { judul: "Tiga mode untuk baris yang sama", banding: [
          { nama: "PERMISSIVE (bawaan)", t: "<p>Baris tetap masuk. Kolom yang tidak cocok diisi NULL. Teks aslinya disimpan di kolom <code>_corrupt_record</code> <b>hanya kalau</b> kolom itu kamu tulis di skema.</p>", lang: "py", code: `baris = ["1,TK-10931,63900", "2,TK-10280,", "3,TK10812,229.900", "4,TK-10098,call"]
for r in baris:
    no, sku, harga = r.split(",")
    cocok = harga == "" or harga.isdigit()
    nilai = int(harga) if harga.isdigit() else None
    print(no, sku, nilai, "" if cocok else "| rusak: " + r)` },
          { nama: "DROPMALFORMED", t: "<p>Baris yang rusak dibuang seluruhnya, tanpa error. Jumlah baris keluaran jadi lebih sedikit daripada berkasnya.</p>", lang: "py", code: `baris = ["1,TK-10931,63900", "2,TK-10280,", "3,TK10812,229.900", "4,TK-10098,call"]
masuk = [r for r in baris if r.split(",")[2] == "" or r.split(",")[2].isdigit()]
print(len(baris), "baris di berkas,", len(masuk), "baris masuk")
for r in masuk:
    print(r)` },
          { nama: "FAILFAST", t: "<p>Baris rusak pertama membuat job gagal. Cocok untuk berkas yang seharusnya selalu rapi, misalnya ekspor buatan timmu sendiri.</p>", lang: "py", code: `baris = ["1,TK-10931,63900", "2,TK-10280,", "3,TK10812,229.900", "4,TK-10098,call"]
for r in baris:
    harga = r.split(",")[2]
    if harga and not harga.isdigit():
        print("berhenti di baris:", r)
        break
    print("ok:", r)` },
        ] },
        `<p>Ketiga potongan di atas tiruan Python, bukan Spark. Teks kosong dianggap NULL, bukan rusak. Kode Spark-nya seperti ini:</p>`,
        { lang: "file", filename: "mode_baca.py", code: `skema = "row_no INT, sku_text STRING, price_int INT, _corrupt_record STRING"
harga = (spark.read
         .option("header", True)
         .option("mode", "PERMISSIVE")
         .option("columnNameOfCorruptRecord", "_corrupt_record")
         .schema(skema)
         .csv("landing/harga_tiga_kolom.csv"))
harga.cache()
rusak = harga.filter(harga["_corrupt_record"].isNotNull())
print(rusak.count())`, note: "Contoh untuk dibaca. Simpan baris rusak ke tabel karantina, bukan dibuang. <code>cache()</code> dipakai karena Spark membatasi query yang hanya menunjuk kolom <code>_corrupt_record</code> pada berkas mentah." },
        `<aside class="jebak"><p>Spark hanya mengurai kolom yang dipakai query. Karena itu <code>count()</code> polos bisa tidak menemukan baris rusak sama sekali. Periksa dengan memilih kolom yang bermasalah, atau hitung dari DataFrame yang sudah di-<code>cache()</code>.</p></aside>`,
      ],
      cek: {
        q: "Berkas partner berisi 10.000 baris. Tim keuangan menuntut tidak ada satu baris pun yang hilang tanpa jejak, tetapi job tidak boleh mati karena satu baris aneh. Mana pilihannya?",
        opsi: [
          { t: "PERMISSIVE dengan kolom untuk teks rusak", benar: true, kenapa: "Semua baris masuk, dan baris aneh bisa disaring lewat _corrupt_record untuk diperiksa orang." },
          { t: "DROPMALFORMED supaya job tetap hijau", kenapa: "Barisnya hilang tanpa jejak, persis yang dilarang tim keuangan." },
          { t: "FAILFAST supaya baris aneh segera ketahuan", kenapa: "Satu baris saja membuat job berhenti, dan 9.999 baris lain ikut tertunda." },
        ],
      },
      latihan: ["cloud-07-02"],
    },
    {
      title: "Satu pesanan datang sebagai JSON bertingkat",
      topik: "from_json, getField, getItem, explode, explode_outer",
      isi: [
        `<p>Aplikasi mengirim setiap pesanan sebagai satu baris teks JSON. Di dalamnya ada objek pelanggan dan daftar barang. Tim gudang ingin satu baris per barang. Ini isi yang dikirim untuk pesanan 104490:</p>
<pre>{"order_id": 104490, "customer": {"id": 784, "city": "Denpasar"},
 "items": [{"product_id": 1, "qty": 1, "price": 450900},
           {"product_id": 55, "qty": 1, "price": 339900},
           {"product_id": 71, "qty": 3, "price": 147900}]}</pre>
<p>Kalau dibaca sebagai teks biasa, semuanya satu kolom. <code>from_json</code> mengurainya menjadi kolom bertipe <i>struct</i> (kelompok kolom di dalam satu kolom) dan <i>array</i> (daftar). Setelah itu <code>getField("city")</code> mengambil isian struct, <code>getItem(0)</code> mengambil unsur pertama daftar, dan <code>explode</code> membuat satu baris untuk setiap unsur daftar.</p>`,
        { lang: "file", filename: "rata.py", code: `from pyspark.sql import functions as sf

skema = ("order_id INT, customer STRUCT<id: INT, city: STRING>, "
         "items ARRAY<STRUCT<product_id: INT, qty: INT, price: INT>>")
j = mentah.withColumn("d", sf.from_json("value", skema))

rata = (j.select(
            sf.col("d.order_id"),
            sf.col("d").getField("customer").getField("city").alias("kota"),
            sf.explode("d.items").alias("item"))
          .select("order_id", "kota", "item.product_id", "item.qty", "item.price"))
rata.show()`, note: "Contoh untuk dibaca. <code>mentah</code> adalah DataFrame berkolom <code>value</code> berisi teks JSON. <code>d.order_id</code> sama artinya dengan <code>getField(\"order_id\")</code>. Kalau berkasnya memang JSON per baris, <code>spark.read.schema(skema).json(path)</code> langsung memberi struct tanpa <code>from_json</code>." },
        `<p>Padanannya dengan pandas, supaya hasilnya bisa kamu lihat:</p>`,
        { lang: "py", code: `import json
import pandas as pd

teks = '''{"order_id": 104490, "customer": {"id": 784, "city": "Denpasar"},
 "items": [{"product_id": 1, "qty": 1, "price": 450900},
           {"product_id": 55, "qty": 1, "price": 339900},
           {"product_id": 71, "qty": 3, "price": 147900}]}'''

d = json.loads(teks)
print("kota:", d["customer"]["city"], "| barang pertama:", d["items"][0]["product_id"])

df = pd.DataFrame([d]).explode("items", ignore_index=True)
barang = pd.json_normalize(df["items"])
print(pd.concat([df[["order_id"]], barang], axis=1).to_string(index=False))`,
          note: "Satu pesanan menjadi tiga baris, satu per barang, dengan nomor pesanan yang berulang." },
        `<p>Ada satu jebakan: kalau daftarnya kosong atau NULL, <code>explode</code> <b>menghilangkan</b> baris pesanannya. <code>explode_outer</code> mempertahankannya dengan NULL. Pakai <code>explode_outer</code> kalau pesanan tanpa barang harus tetap terhitung.</p>`,
      ],
      cek: {
        q: "Setelah explode daftar barang, jumlah pesanan di hasil lebih sedikit daripada di sumber. Apa penyebab paling mungkin?",
        opsi: [
          { t: "Ada pesanan dengan daftar barang kosong", benar: true, kenapa: "explode tidak membuat baris untuk daftar kosong atau NULL, jadi pesanannya lenyap. Ganti dengan explode_outer." },
          { t: "explode menggabungkan barang yang sama", kenapa: "explode tidak menggabungkan apa pun. Setiap unsur daftar menjadi barisnya sendiri." },
          { t: "from_json selalu membuang baris pertama", kenapa: "from_json mengurai setiap baris. Teks yang gagal diurai menjadi NULL, bukan hilang dari tabel." },
        ],
      },
      latihan: ["cloud-07-03"],
    },
    {
      title: "Bersihkan SKU: fungsi bawaan atau fungsi buatan sendiri?",
      topik: "UDF, pandas_udf",
      isi: [
        `<p>SKU pemasok ditulis sesukanya: <code>  tk-10931</code>, <code>TK10812</code>. Bentuk yang benar adalah <code>TK-10812</code>. Rekanmu sudah menulis fungsi Python untuk itu dan ingin memakainya di Spark. Fungsi buatan sendiri yang dipakai Spark disebut <b>UDF</b> (user-defined function).</p>
<p>Sebelum membuat UDF, cari dulu fungsi bawaan. Fungsi bawaan dikerjakan di mesin Spark, sedangkan isi UDF dijalankan proses Python terpisah dan tidak terlihat oleh pengoptimal Spark, sehingga lebih lambat. Untuk SKU, tiga fungsi bawaan sudah cukup.</p>`,
        { lang: "file", filename: "sku.py", code: `from pyspark.sql import functions as sf
from pyspark.sql.types import StringType
import pandas as pd

# 1. Fungsi bawaan: pilihan pertama
bersih = harga.withColumn("sku",
    sf.regexp_replace(sf.upper(sf.trim("sku_text")), "^TK-?", "TK-"))

# 2. UDF biasa: satu nilai masuk, satu keluar
@sf.udf(returnType=StringType())
def rapikan(s):
    return None if s is None else "TK-" + s.strip().upper().replace("TK-", "").replace("TK", "")

# 3. pandas_udf: menerima Series berisi banyak nilai sekaligus
@sf.pandas_udf(StringType())
def rapikan_seri(s: pd.Series) -> pd.Series:
    return s.str.strip().str.upper().str.replace(r"^TK-?", "TK-", regex=True)

harga.select(rapikan("sku_text"), rapikan_seri("sku_text")).show()`, note: "Contoh untuk dibaca. Sejak Spark 4.2, UDF biasa memakai Arrow (format data kolom di memori) untuk mengirim nilai antara mesin Spark dan Python, tetapi fungsinya tetap dipanggil satu nilai per panggilan. <code>pandas_udf</code> memanggil fungsimu sekali untuk satu rombongan nilai." },
        `<p>Cara kerja <code>pandas_udf</code> bisa dilihat di pandas, karena isinya memang operasi pandas:</p>`,
        { lang: "py", code: `import pandas as pd

h = pd.read_csv("/data/raw/supplier_price_upload.csv", dtype=str)
sku = h["sku_text"].str.strip().str.upper().str.replace(r"^TK-?", "TK-", regex=True)

print("sebelum:", h["sku_text"].str.fullmatch(r"TK-\\d{5}").sum(), "dari", len(h), "berbentuk TK-12345")
print("sesudah:", sku.str.fullmatch(r"TK-\\d{5}").sum())
print(sku.head(3).to_list())`,
          note: "Membersihkan seluruh kolom sekaligus. Cara bawaan Spark (<code>trim</code>, <code>upper</code>, <code>regexp_replace</code>) memberi bentuk yang sama tanpa Python sama sekali." },
        `<div class="tw"><table class="t"><tr><th>Pilihan</th><th>Pakai kalau</th></tr>
<tr><td>Fungsi bawaan <code>sf.…</code></td><td>Selalu coba dulu</td></tr>
<tr><td><code>pandas_udf</code></td><td>Logika butuh pustaka Python, dan bisa dikerjakan per rombongan</td></tr>
<tr><td>UDF biasa</td><td>Logika hanya bisa satu nilai demi satu nilai, dan datanya tidak besar</td></tr></table></div>
<aside class="jebak"><p>UDF harus menangani <code>None</code> sendiri. Lupa memeriksanya membuat task gagal pada baris pertama yang kosong.</p></aside>`,
      ],
      cek: {
        q: "Kamu perlu huruf besar semua nama kota di 500 juta baris. Mana yang dipilih?",
        opsi: [
          { t: "sf.upper dari fungsi bawaan", benar: true, kenapa: "Dikerjakan di mesin Spark tanpa mengirim nilai ke Python, dan bisa dioptimalkan." },
          { t: "UDF biasa memakai str.upper", kenapa: "Jalan, tetapi setiap nilai harus dikirim ke Python dan dipanggil satu per satu." },
          { t: "pandas_udf memakai s.str.upper()", kenapa: "Lebih baik daripada UDF biasa, tetapi masih pindah ke Python padahal fungsi bawaan sudah ada." },
        ],
      },
      latihan: ["cloud-07-04"],
    },
    {
      title: "Produk terlaris di setiap kategori",
      topik: "Window.partitionBy, row_number",
      isi: [
        `<p>Tim pemasaran minta: "dua produk dengan barang terjual paling banyak di setiap kategori". <code>groupBy</code> memberi satu baris per kelompok, padahal yang diminta beberapa baris per kelompok. Ini pekerjaan window function yang sudah kamu kenal dari SQL. Di PySpark, jendelanya dibuat dulu sebagai objek dengan <code>Window.partitionBy(...).orderBy(...)</code>, lalu ditempel ke fungsi dengan <code>over</code>.</p>`,
        { lang: "file", filename: "terlaris.py", code: `from pyspark.sql import Window
from pyspark.sql import functions as sf

per_produk = (items.join(products.select("product_id", "category_id"), "product_id")
                   .groupBy("category_id", "product_id")
                   .agg(sf.sum("qty").alias("barang")))

jendela = Window.partitionBy("category_id").orderBy(sf.desc("barang"), "product_id")
dua = (per_produk
       .withColumn("urutan", sf.row_number().over(jendela))
       .filter(sf.col("urutan") <= 2))`, note: "Contoh untuk dibaca. <code>row_number</code> memberi nomor 1, 2, 3 tanpa nilai kembar. <code>rank</code> dan <code>dense_rank</code> memberi nomor sama untuk nilai yang sama, dengan atau tanpa lompatan." },
        { sql: `with per_produk as (
  select p.category_id, i.product_id, sum(i.qty) as barang
  from app.order_items i
  join app.products p on p.product_id = i.product_id
  group by p.category_id, i.product_id
),
nomor as (
  select *, row_number() over (partition by category_id order by barang desc, product_id) as urutan
  from per_produk
)
select category_id, product_id, barang, urutan
from nomor
where urutan <= 2
order by category_id, urutan
limit 6;`, note: "Padanan SQL. Enam baris pertama: tiga kategori, masing-masing dua produk teratas." },
        `<h3>Bingkai bawaan sama seperti di SQL</h3>
<p>Tanpa urutan, jendela mencakup seluruh kelompok. Dengan urutan, bingkai bawaannya dari awal kelompok sampai baris sekarang berdasarkan nilai (range), sehingga baris bernilai sama ikut terhitung sekaligus. Untuk total berjalan per baris, tulis batasnya: <code>.rowsBetween(Window.unboundedPreceding, Window.currentRow)</code>.</p>
<p>Pengurutan di jendela hampir selalu perlu menambah penentu urutan (di sini <code>product_id</code>). Tanpa itu, dua produk dengan jumlah sama bisa bertukar nomor antarpercobaan. Ingat juga bahwa <code>Window</code> yang tidak punya <code>partitionBy</code> mengumpulkan seluruh data ke satu partisi.</p>`,
      ],
      cek: {
        q: "Dua produk di satu kategori sama-sama terjual 40. Kode memakai row_number dengan orderBy barang menurun saja. Apa yang bisa terjadi?",
        opsi: [
          { t: "Keduanya bisa bertukar nomor antarjalan", benar: true, kenapa: "Tanpa penentu urutan, urutan di antara nilai seri tidak tetap, jadi hasil pipeline berubah padahal data sama." },
          { t: "Keduanya selalu mendapat nomor yang sama", kenapa: "Itu perilaku rank atau dense_rank. row_number selalu memberi nomor berbeda." },
          { t: "Spark menolak jendela tanpa nilai unik", kenapa: "Tidak ada penolakan. Kodenya jalan, hanya urutannya yang tidak terjamin." },
        ],
      },
      latihan: ["cloud-07-05"],
    },
    {
      title: "Batch susulan datang: pesanan yang sama muncul dua kali",
      topik: "dropDuplicates, row_number untuk memilih versi terbaru",
      isi: [
        `<p>Besoknya datang berkas susulan <code>orders_batch2</code> berisi 365 pesanan. Sebagian sudah ada di data lama, dengan status yang berubah. Kalau keduanya ditumpuk dengan <code>unionByName</code>, hasilnya 12.007 + 365 = 12.372 baris, padahal nomor pesanannya lebih sedikit.</p>`,
        { lang: "py", code: `import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
b = pd.read_csv("/data/raw/orders_batch2.csv")
semua = pd.concat([o, b], ignore_index=True)

print("baris gabungan:", len(semua), "| nomor pesanan unik:", semua["order_id"].nunique())
ganda = semua[semua["order_id"].duplicated(keep=False)]
print(ganda[ganda["order_id"] == 111920][["order_id", "status", "updated_at"]].to_string(index=False))`,
          note: "Ada 75 pesanan yang muncul dua kali. Contohnya 111920: versi lama <code>shipped</code>, versi susulan <code>completed</code>." },
        `<p><code>dropDuplicates(["order_id"])</code> membuang baris kembar, tetapi dokumentasinya tidak menyebut baris mana yang tersisa. Kalau yang kamu butuhkan adalah <b>versi terbaru</b>, tulis aturannya: beri nomor per pesanan menurut <code>updated_at</code> menurun, lalu ambil nomor 1.</p>`,
        { lang: "file", filename: "terbaru.py", code: `from pyspark.sql import Window
from pyspark.sql import functions as sf

semua = lama.unionByName(susulan)
jendela = Window.partitionBy("order_id").orderBy(sf.desc("updated_at"))
terbaru = (semua.withColumn("n", sf.row_number().over(jendela))
                .filter("n = 1")
                .drop("n"))

# cukup kalau baris kembar memang identik
tanpa_kembar = semua.dropDuplicates()`, note: "Contoh untuk dibaca. <code>dropDuplicates()</code> tanpa argumen hanya membuang baris yang seluruh kolomnya sama. Di PostgreSQL, saringan <code>n = 1</code> seperti ini ditulis dengan subquery. Snowflake, BigQuery, dan Databricks punya <code>QUALIFY</code>, saringan khusus untuk hasil window function." },
        { lang: "py", siap: "tabel <code>semua</code> berisi data lama dan susulan", setup: BACA_PESANAN + `\nsemua = pd.concat([o, b], ignore_index=True)`, code: `terbaru = (semua.sort_values("updated_at", ascending=False)
                .drop_duplicates("order_id"))
print(len(terbaru))
print(terbaru.loc[terbaru["order_id"] == 111920, "status"].item())`,
          note: "12.297 pesanan, dan 111920 berstatus <code>completed</code>. Pola urutkan lalu ambil yang pertama ini padanan <code>row_number</code> di atas." },
      ],
      cek: {
        q: "Rekanmu menulis semua.dropDuplicates([\"order_id\"]) untuk mengambil status terbaru. Apa masalahnya?",
        opsi: [
          { t: "Tidak ada jaminan versi terbaru yang tersisa", benar: true, kenapa: "dropDuplicates tidak diberi aturan urutan, jadi bisa saja versi lama yang bertahan. Pakai row_number menurut updated_at." },
          { t: "dropDuplicates menghapus seluruh pasangan kembar", kenapa: "Ia menyisakan satu baris untuk setiap nilai kunci, bukan membuang semuanya." },
          { t: "Kunci harus berupa semua kolom tabel", kenapa: "Kamu boleh memberi daftar kolom kunci. Masalahnya ada pada baris mana yang dipilih." },
        ],
      },
      latihan: ["cloud-07-06"],
    },
    {
      title: "Siapa yang belum pernah memesan?",
      topik: "left_semi, left_anti",
      isi: [
        `<p>Tim pemasaran meminta dua daftar pelanggan: yang pernah memesan (untuk program loyalitas) dan yang belum pernah (untuk voucher pertama). Kamu hanya perlu kolom pelanggan, bukan kolom pesanan.</p>
<p>PySpark punya dua jenis join khusus untuk ini. <code>left_semi</code> menyimpan baris kiri yang punya pasangan di kanan. <code>left_anti</code> menyimpan baris kiri yang tidak punya pasangan. Keduanya hanya mengembalikan kolom tabel kiri dan tidak pernah melipatgandakan baris, walaupun satu pelanggan punya 50 pesanan.</p>`,
        { lang: "file", filename: "pelanggan.py", code: `pernah = customers.join(orders, "customer_id", "left_semi")
belum = customers.join(orders, "customer_id", "left_anti")
print(pernah.count(), belum.count())`, note: "Contoh untuk dibaca. Argumen ketiga menentukan jenisnya. <code>semi</code> dan <code>anti</code> juga diterima sebagai nama pendeknya." },
        { sql: `select
  count(*) filter (where exists (select 1 from app.orders o where o.customer_id = c.customer_id)) as pernah,
  count(*) filter (where not exists (select 1 from app.orders o where o.customer_id = c.customer_id)) as belum,
  count(*) as semua
from app.customers c;`, note: "Padanan SQL memakai EXISTS dan NOT EXISTS. 1.410 pelanggan pernah memesan, 90 belum, dan jumlahnya 1.500." },
        `<p>Alternatif yang sering dipakai pemula adalah <code>inner join</code> lalu <code>distinct()</code>. Hasilnya bisa sama, tetapi Spark harus membuat baris berlipat dulu lalu membuang lagi, dan <code>distinct()</code> memicu shuffle tambahan.</p>
<aside class="jebak"><p>Untuk anti join, baris kiri yang kuncinya NULL tidak punya pasangan, jadi ikut tersimpan. Kalau itu tidak kamu inginkan, saring kuncinya dengan <code>isNotNull()</code> sebelum join.</p></aside>`,
      ],
      cek: {
        q: "Kamu ingin daftar produk yang pernah terjual, satu baris per produk, tanpa kolom dari tabel rincian pesanan. Join apa?",
        opsi: [
          { t: "left_semi dengan products di kiri", benar: true, kenapa: "Ia menyimpan produk yang punya pasangan, sekali saja, dengan kolom produk saja." },
          { t: "inner dengan products di kiri", kenapa: "Produk yang terjual 3.000 kali muncul 3.000 baris, jadi masih harus distinct dan lebih boros." },
          { t: "left_anti dengan products di kiri", kenapa: "Itu kebalikannya: produk yang belum pernah terjual." },
        ],
      },
      latihan: ["cloud-07-07"],
    },
    {
      title: "Laporan bulan per status: kolom-kolom yang berlubang",
      topik: "pivot, fillna",
      isi: [
        `<p>Direktur ingin satu tabel: baris bulan, kolom status, isinya jumlah pesanan. Bentuk "panjang" (satu baris per bulan dan status) harus diubah menjadi bentuk lebar. Di PySpark urutannya <code>groupBy</code>, <code>pivot</code>, lalu fungsi agregasi.</p>`,
        { lang: "file", filename: "laporan.py", code: `status = ["completed", "cancelled", "returned", "shipped", "processing"]

laporan = (orders
           .filter(sf.col("order_ts") >= "2025-07-01")
           .withColumn("bulan", sf.date_format("order_ts", "yyyy-MM"))
           .groupBy("bulan")
           .pivot("status", status)
           .agg(sf.count("order_id"))
           .fillna(0)
           .orderBy("bulan"))`, note: "Contoh untuk dibaca. Menyebut daftar nilai di <code>pivot</code> membuat nama kolom tetap dan menghindari satu job tambahan untuk mencari nilainya. Tanpa daftar, Spark menghitung nilai unik dulu dan menolak kalau lebih dari 10.000 (<code>spark.sql.pivotMaxValues</code>)." },
        `<p>Bulan yang tidak punya status tertentu menjadi NULL, bukan 0. <code>fillna(0)</code> (sama dengan <code>na.fill(0)</code>) mengisinya. Bentuk lain: <code>fillna({"voucher_code": "tanpa voucher"})</code> untuk kolom tertentu.</p>`,
        { lang: "py", code: `import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
o = o[o["order_ts"] >= "2025-07-01"]
o["bulan"] = o["order_ts"].str[:7]

lebar = o.pivot_table(index="bulan", columns="status", values="order_id", aggfunc="count")
print(lebar[["completed", "processing", "shipped"]].to_string())
print(lebar[["processing", "shipped"]].fillna(0).astype(int).to_string())`,
          note: "Pertama, bulan Juli sampai September berisi NaN untuk <code>processing</code> dan <code>shipped</code>. Kedua, sesudah diisi 0." },
        `<aside class="jebak"><p><code>fillna</code> hanya mengisi kolom yang tipenya cocok dengan nilai pengisinya. <code>fillna("-")</code> tidak menyentuh kolom angka, dan tidak memberi error. Cek dengan <code>printSchema()</code>.</p></aside>`,
      ],
      cek: {
        q: "Kamu menulis df.fillna(\"tidak ada\") pada kolom shipping_fee bertipe double. NULL di kolom itu tetap ada. Kenapa?",
        opsi: [
          { t: "Tipe pengisinya tidak cocok dengan kolom", benar: true, kenapa: "Teks tidak bisa mengisi kolom angka, jadi kolom itu diabaikan begitu saja." },
          { t: "fillna hanya bekerja setelah pivot", kenapa: "fillna bisa dipakai pada DataFrame mana pun." },
          { t: "NULL pada kolom double tidak bisa diisi", kenapa: "Bisa, asalkan nilai pengisinya angka." },
        ],
      },
      latihan: ["cloud-07-08"],
    },
    {
      title: "Perubahan hari ini harus masuk ke tabel, bukan menumpuk",
      topik: "DeltaTable, whenMatchedUpdate, whenNotMatchedInsertAll",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Ticket DE-482: apply today's order changes</b><p>Upsert the supplement batch into the orders table. Existing orders must show the latest status, new orders must be added, and re-running the job must not create duplicates.</p></blockquote>
<p>Kata penentunya ada di kalimat terakhir: <b>re-running ... must not create duplicates</b>. Artinya job boleh dijalankan dua kali dan hasilnya tetap sama, sehingga menambahkan baris begitu saja (append) tidak cukup. <b>Upsert</b> berarti ubah kalau sudah ada, tambah kalau belum.</p>`,
        `<p>Tabel pesanan disimpan sebagai tabel Delta (Parquet ditambah catatan perubahan, lihat <a href="#cloud-04">bab Parquet dan Delta</a>). Batch susulan tadi berisi 75 pesanan yang berubah dan 290 pesanan baru. Kalau kamu <code>append</code>, 75 pesanan jadi ganda. Yang dibutuhkan adalah upsert: ubah yang sudah ada, tambahkan yang belum. Di Delta namanya MERGE, dan dari Python dipakai lewat objek <code>DeltaTable</code>.</p>`,
        { lang: "file", filename: "gabung.py", code: `from delta.tables import DeltaTable

target = DeltaTable.forName(spark, "toko.orders")

(target.alias("t")
   .merge(susulan.alias("s"), "t.order_id = s.order_id")
   .whenMatchedUpdate(
       condition="s.updated_at > t.updated_at",
       set={"status": "s.status", "updated_at": "s.updated_at"})
   .whenNotMatchedInsertAll()
   .execute())`, note: "Contoh untuk dibaca. <code>condition</code> membuat job aman diulang: baris yang sudah diperbarui tidak cocok dengan syarat <code>s.updated_at &gt; t.updated_at</code> dan tidak disentuh. <code>whenMatchedUpdateAll()</code> mengganti semua kolom." },
        `<p>Syarat yang harus kamu jaga: di sumber, satu nomor pesanan hanya boleh muncul sekali. Kalau dua baris sumber cocok dengan satu baris target, MERGE yang mengubah baris itu gagal, karena tidak jelas versi mana yang dipakai. Bersihkan dulu dengan pola <code>row_number</code> dari halaman sebelumnya.</p>`,
        { lang: "py", siap: "tabel <code>o</code> (data lama) dan <code>b</code> (susulan)", setup: BACA_PESANAN, code: `target = o.set_index("order_id")
sumber = b.set_index("order_id")

cocok = sumber.index.intersection(target.index)
baru = sumber.index.difference(target.index)
lebih_baru = cocok[sumber.loc[cocok, "updated_at"] > target.loc[cocok, "updated_at"]]

target.loc[lebih_baru, ["status", "updated_at"]] = sumber.loc[lebih_baru, ["status", "updated_at"]]
target = pd.concat([target, sumber.loc[baru]])
print("diubah:", len(lebih_baru), "| ditambah:", len(baru), "| total:", len(target))`,
          note: "75 diubah, 290 ditambah, dan totalnya 12.297, sama dengan hasil dedup di halaman sebelumnya. Jalankan sekali lagi atas hasilnya, maka tidak ada yang berubah." },
        `<h3>Kalau baris harus hilang atau kolom bertambah</h3>
<p><code>whenMatchedDelete(condition=...)</code> menghapus baris yang cocok. <code>whenNotMatchedBySourceDelete()</code> menghapus baris target yang tidak ada di sumber, dan hanya masuk akal kalau sumbernya salinan penuh. Kolom baru di sumber tidak otomatis masuk: pakai <code>.withSchemaEvolution()</code> (Delta Lake 3.2 ke atas) kalau memang disengaja.</p>`,
      ],
      cek: {
        q: "MERGE gagal dengan pesan bahwa beberapa baris sumber cocok dengan satu baris target. Apa perbaikan yang tepat?",
        opsi: [
          { t: "Sisakan satu baris per kunci di sumber", benar: true, kenapa: "MERGE perlu tahu satu versi untuk setiap baris target. Ambil versi terbaru dengan row_number sebelum merge." },
          { t: "Pakai append supaya tidak ada pencocokan", kenapa: "Errornya hilang, tetapi tabel berisi pesanan ganda." },
          { t: "Ulangi MERGE sampai tidak gagal", kenapa: "Datanya sama, jadi hasilnya sama. Penyebabnya ada di sumber." },
        ],
      },
      latihan: ["cloud-07-09", "cloud-07-10"],
    },
    {
      title: "Menulis hasil tanpa menghapus bulan lain",
      topik: "partitionBy, mode overwrite, replaceWhere",
      isi: [
        `<p>Hasil olahan harus disimpan supaya query "pesanan Oktober 2025" tidak membaca semua bulan. <code>partitionBy("bulan")</code> membuat satu folder per bulan, seperti di <a href="#cloud-04">bab Parquet</a>. Setelah itu muncul pertanyaan kedua: besok bulan Oktober harus ditulis ulang karena ada koreksi. Apakah bulan lain ikut terhapus?</p>`,
        { lang: "file", filename: "tulis.py", code: `(hasil.write.format("delta")
      .mode("append")
      .partitionBy("bulan")
      .saveAsTable("toko.orders_bulanan"))

# menulis ulang HANYA Oktober 2025
(oktober.write.format("delta")
      .mode("overwrite")
      .option("replaceWhere", "bulan = '2025-10'")
      .saveAsTable("toko.orders_bulanan"))`, note: "Contoh untuk dibaca. Kalau ada baris di <code>oktober</code> yang tidak memenuhi syarat itu, penulisan ditolak." },
        `<p>Mode tulis yang dikenal Spark: <code>append</code>, <code>overwrite</code>, <code>ignore</code>, dan <code>error</code> (bawaan: gagal kalau sudah ada). <code>overwrite</code> tanpa keterangan tambahan mengganti <b>seluruh</b> isi tujuan. Untuk berkas Parquet biasa, pengaturan <code>spark.sql.sources.partitionOverwriteMode</code> bawaannya <code>STATIC</code>; nilai <code>dynamic</code> hanya mengganti folder partisi yang ikut ditulis. Untuk tabel Delta, sejak Delta Lake 4.3 dokumentasi menganjurkan <code>replaceWhere</code> atau <code>replaceUsing</code> dan menyebut cara dynamic itu sudah lama.</p>
<p>Kolom mana yang pantas dipartisi? Kolom dengan nilai sedikit dan sering dipakai menyaring. Dokumentasi Delta memberi dua patokan: jangan memakai kolom yang nilainya sangat banyak, dan partisi layak kalau setiap partisinya diperkirakan berisi paling sedikit 1 GB.</p>`,
        { sql: `select to_char(order_ts, 'YYYY-MM') as bulan, count(*) as pesanan, pg_size_pretty(sum(pg_column_size(o))) as ukuran
from app.orders o
where order_ts >= date '2025-08-01'
group by 1
order by 1;`, note: "Padanan SQL: berapa baris masuk tiap folder. Satu bulan TokoKita hanya puluhan kilobyte, jauh di bawah 1 GB. Di dunia nyata tabel sekecil ini tidak perlu dipartisi sama sekali." },
        `<aside class="kerja"><p>Sebelum memakai <code>overwrite</code> di tabel produksi, hitung dulu baris yang akan diganti dengan <code>count()</code> pada syarat yang sama.</p></aside>`,
      ],
      cek: {
        q: "Job menulis ulang data Oktober ke tabel Delta dengan mode overwrite saja, tanpa replaceWhere atau opsi lain. Apa hasilnya?",
        opsi: [
          { t: "Tabel hanya berisi data Oktober", benar: true, kenapa: "Overwrite mengganti seluruh isi tabel. Versi lama masih bisa diambil lewat time travel sampai berkasnya dibersihkan." },
          { t: "Hanya folder Oktober yang berubah", kenapa: "Itu yang terjadi dengan replaceWhere atau mode dynamic, bukan overwrite polos." },
          { t: "Penulisan ditolak karena tabel sudah ada", kenapa: "Penolakan itu perilaku mode error, yang menjadi bawaan kalau mode tidak ditulis." },
        ],
      },
      latihan: ["cloud-07-11"],
    },
    {
      title: "Job-nya selesai 40 menit. Di mana waktunya habis?",
      topik: "Spark UI, job, stage, task, spill",
      isi: [
        `<p>Besok pagi laporan telat. Kode belum kamu ubah, dan kamu tidak tahu bagian mana yang lambat. Jangan menebak: buka <b>Spark UI</b>, halaman web milik aplikasi yang sedang jalan. Alamat bawaannya port 4040 di mesin driver (<code>http://localhost:4040</code> di mode lokal). Di Databricks, Spark UI hanya ada untuk compute klasik (mesin yang kamu pilih sendiri). Compute serverless (mesinnya diurus Databricks) tidak punya Spark UI. Gantinya <i>query profile</i>, halaman yang menunjukkan langkah query beserta waktunya. Spark UI hilang saat aplikasi selesai. Supaya masih bisa dibuka sesudahnya, nyalakan <code>spark.eventLog.enabled</code> sejak awal: catatannya tersimpan, lalu dibaca lewat <i>history server</i>, program bawaan Spark untuk melihat aplikasi yang sudah selesai.</p>
<div class="tw"><table class="t"><tr><th>Tab</th><th>Isinya</th><th>Kamu cari</th></tr>
<tr><td>Jobs</td><td>Satu job per aksi, beserta stage-nya</td><td>Job mana yang paling lama</td></tr>
<tr><td>Stages</td><td>Ringkasan setiap stage dan task-nya</td><td>Shuffle read/write, spill, task yang jauh lebih lama</td></tr>
<tr><td>SQL / DataFrame</td><td>Rencana query dengan angka di setiap kotak</td><td>Langkah join yang dipakai dan baris yang keluar</td></tr>
<tr><td>Storage</td><td>DataFrame yang di-cache</td><td>Apakah cache benar-benar muat</td></tr>
<tr><td>Environment, Executors</td><td>Pengaturan dan kondisi executor</td><td>Konfigurasi yang dipakai, waktu GC (pembersihan memori)</td></tr></table></div>
<p>Satu <b>stage</b> adalah serangkaian langkah yang bisa dikerjakan tanpa shuffle. Setiap shuffle membuat batas stage, sehingga <code>groupBy</code> atau join biasa hampir selalu berarti stage baru.</p>`,
        { judul: "Cara membaca satu stage yang lambat", langkah: [
          { t: "<p>Buka tab Jobs, klik job paling lama, lalu klik stage yang paling lama di dalamnya.</p>" },
          { t: "<p>Di <b>Summary Metrics</b>, bandingkan durasi task median dengan yang terbesar. Kalau median 8 detik tetapi terbesar 12 menit, satu task memikul data jauh lebih banyak. Itu gejala <b>skew</b>. (Angka ini contoh bentuk, bukan hasil pengukuran.)</p>" },
          { t: "<p>Lihat <b>Shuffle spill (memory)</b> dan <b>Shuffle spill (disk)</b>. Kalau terisi, task menulis data sementara ke disk karena memorinya tidak cukup. Ini <b>spill</b>.</p>" },
          { t: "<p>Lihat <b>Shuffle Read Size / Records</b>. Data besar yang dipindahkan berarti ada join atau groupBy yang bisa dipangkas: saring lebih awal, pilih kolom seperlunya, atau broadcast tabel kecil.</p>" },
        ] },
        `<p>Penyebab spill biasanya partisi terlalu besar. Obatnya: tambah <code>spark.sql.shuffle.partitions</code> supaya setiap partisi lebih kecil, atasi skew, kurangi kolom yang dibawa, atau beri memori executor lebih besar. Spill bukan error: job tetap selesai, hanya jauh lebih lambat.</p>`,
      ],
      cek: {
        q: "Di satu stage, 199 task selesai dalam 10 detik dan 1 task berjalan 15 menit. Apa yang kamu curigai dulu?",
        opsi: [
          { t: "Satu partisi berisi jauh lebih banyak data", benar: true, kenapa: "Beda durasi sebesar itu antar task biasanya karena ukuran data yang tidak merata, yaitu skew." },
          { t: "Cluster kurang punya executor", kenapa: "Kalau executor kurang, banyak task akan antre, bukan hanya satu yang lama." },
          { t: "Kode Python terlalu panjang", kenapa: "Panjang kode tidak membuat satu task saja lambat." },
        ],
      },
      latihan: ["cloud-07-12"],
    },
    {
      title: "Join kecil yang menyeberang jaringan",
      topik: "broadcast, sf.broadcast, explain",
      isi: [
        `<p>Di tab SQL kamu melihat join antara rincian pesanan yang besar dan daftar produk yang hanya 150 baris memakai <b>SortMergeJoin</b>: kedua sisi di-shuffle, diurutkan, lalu dicocokkan. Untuk sisi sekecil itu lebih murah menyalin seluruh daftar produk ke setiap executor. Itu broadcast join, yang pernah kamu lihat di <a href="#cloud-03">bab Spark</a>.</p>
<p>Spark melakukannya sendiri kalau perkiraan ukuran sisi itu di bawah <code>spark.sql.autoBroadcastJoinThreshold</code> (bawaan 10 MB). Perkiraan bisa meleset, misalnya sesudah banyak filter, sehingga Spark memilih cara yang mahal. Kalau kamu tahu sisinya kecil, beri petunjuk:</p>`,
        { lang: "file", filename: "petunjuk.py", code: `from pyspark.sql import functions as sf

hasil = items.join(sf.broadcast(products), "product_id")
hasil.explain()          # cari BroadcastHashJoin

# di SQL bentuknya petunjuk di dalam komentar
items.createOrReplaceTempView("items")        # beri nama supaya dikenal SQL
products.createOrReplaceTempView("products")
spark.sql("""
  SELECT /*+ BROADCAST(p) */ i.order_id, p.brand
  FROM items i JOIN products p ON i.product_id = p.product_id
""")`, note: "Contoh untuk dibaca. Petunjuk lain: <code>MERGE</code> (urut lalu gabung), <code>SHUFFLE_HASH</code>, dan <code>SHUFFLE_REPLICATE_NL</code>. Kalau dua sisi diberi petunjuk berbeda, BROADCAST didahulukan. Petunjuk bisa diabaikan kalau jenis join-nya tidak mendukung." },
        `<p>Berapa yang dihemat? Ukur kasar dengan menghitung baris yang harus berpindah di kedua rencana, anggap ada 4 executor:</p>`,
        { lang: "py", siap: "tabel <code>items</code> dari rincian pesanan", setup: BACA_ITEM, code: `products = pd.read_csv("/data/app/products.csv")
executor = 4

shuffle = len(items) + len(products)          # dua sisi berpindah
broadcast = len(products) * executor          # satu salinan per executor
print("sort merge join:", shuffle, "baris berpindah")
print("broadcast join :", broadcast, "baris berpindah")`,
          note: "28.645 baris lawan 600. Ini hitungan kasar dalam baris, bukan byte, tetapi arahnya sama." },
        `<p>Jangan memaksa broadcast pada tabel besar: salinannya harus muat di memori driver (yang mengumpulkannya dulu) dan setiap executor. Kalau tidak muat, job gagal karena kehabisan memori. Menaikkan ambang broadcast juga menaikkan risiko itu, dan <code>-1</code> mematikan broadcast otomatis sama sekali.</p>`,
      ],
      cek: {
        q: "Kamu join tabel fakta 2 TB dengan tabel negara 300 baris, tetapi explain() masih menunjukkan SortMergeJoin. Langkah pertama?",
        opsi: [
          { t: "Beri petunjuk broadcast pada tabel negara", benar: true, kenapa: "Sisi kecilnya jelas muat di memori, dan shuffle atas 2 TB bisa dihindari." },
          { t: "Broadcast tabel fakta yang 2 TB", kenapa: "Sisi sebesar itu tidak muat di satu executor, apalagi driver." },
          { t: "Tambah partisi shuffle menjadi 10.000", kenapa: "Data tetap berpindah. Partisi tambahan hanya membuat potongannya lebih kecil." },
        ],
      },
      latihan: ["cloud-07-13"],
    },
    {
      title: "Satu produk menguasai seperdelapan baris",
      topik: "skew, salting",
      isi: [
        `<p>Join besar berikutnya punya satu task yang sangat lama. Kamu curiga ada kunci yang terlalu gemuk. Periksa jumlah baris per kunci sebelum menebak obatnya:</p>`,
        { sql: `select product_id, count(*) as baris,
       round(100.0 * count(*) / sum(count(*)) over (), 1) as persen
from app.order_items
group by product_id
order by baris desc
limit 3;`, note: "Produk 137 (Buku Belajar SQL) punya 3.429 dari 28.495 baris, sekitar 12%. Produk di urutan tengah hanya 95 baris." },
        `<p>Shuffle mengelompokkan baris menurut nilai kunci, jadi seluruh baris produk 137 masuk ke satu partisi, sebanyak apa pun partisi yang kamu sediakan. Bayangkan 8 partisi dengan pembagian sederhana <code>product_id % 8</code> (Spark memakai fungsi hash sendiri, tetapi gejalanya sama):</p>`,
        { lang: "py", siap: "tabel <code>items</code> dari rincian pesanan", setup: BACA_ITEM, code: `biasa = (items["product_id"] % 8).value_counts().sort_index()
print("tanpa salt :", biasa.to_list(), "| terbesar", biasa.max())

# salting: hanya produk 137 yang dipecah, mengikuti nomor pesanan
salt = pd.Series(0, index=items.index)
gemuk = items["product_id"] == 137
salt[gemuk] = items.loc[gemuk, "order_id"] % 8
asin = ((items["product_id"] + salt) % 8).value_counts().sort_index()
print("dengan salt:", asin.to_list(), "| terbesar", asin.max())`,
          note: "Partisi terbesar turun dari 7.149 baris menjadi 4.888, dan partisi terkecil naik dari 1.456 menjadi 1.910." },
        `<p><b>Salting</b> menambahkan angka (salt) pada kunci gemuk. Supaya join tetap cocok, sisi satunya harus digandakan untuk setiap nilai salt:</p>`,
        { lang: "file", filename: "salt.py", code: `from pyspark.sql import functions as sf

N = 8
besar = items.withColumn("salt",
    sf.when(sf.col("product_id") == 137, (sf.rand() * N).cast("int")).otherwise(0))

kecil = products.withColumn("salt",
    sf.explode(sf.when(sf.col("product_id") == 137, sf.sequence(sf.lit(0), sf.lit(N - 1)))
                 .otherwise(sf.array(sf.lit(0)))))

hasil = besar.join(kecil, ["product_id", "salt"]).drop("salt")`, note: "Contoh untuk dibaca. Untuk <code>groupBy</code>, caranya dua tahap: jumlahkan per (kunci, salt), lalu jumlahkan lagi per kunci. Ini hanya aman untuk hitungan yang bisa digabung seperti sum dan count, bukan median." },
        `<p>Salting menambah kode dan menggandakan baris sisi kecil. Jadi coba dulu broadcast dan AQE (halaman berikutnya), dan pakai salting hanya kalau keduanya belum cukup.</p>`,
      ],
      cek: {
        q: "Kamu menambah spark.sql.shuffle.partitions dari 200 ke 2.000, tetapi satu task tetap lama karena satu kunci sangat gemuk. Kenapa?",
        opsi: [
          { t: "Semua baris satu kunci tetap satu partisi", benar: true, kenapa: "Partisi tambahan hanya memisahkan kunci yang berbeda. Kunci yang sama selalu berkumpul." },
          { t: "Spark mengabaikan angka di atas 200", kenapa: "Angka berapa pun dipakai, dan 200 hanya nilai bawaannya." },
          { t: "Partisi tambahan butuh restart cluster", kenapa: "Pengaturan ini berlaku per sesi tanpa memulai ulang cluster." },
        ],
      },
      latihan: ["cloud-07-14"],
    },
    {
      title: "Bisakah Spark memperbaikinya sendiri?",
      topik: "Adaptive Query Execution (AQE), spark.sql.shuffle.partitions",
      isi: [
        `<p>Rekanmu berkata: "Sejak Spark 3.2 AQE menyala sendiri, jadi skew tidak perlu dipikirkan." Sebagian benar. <b>Adaptive Query Execution</b> (AQE) membuat Spark mengubah rencana <i>saat</i> query berjalan, sesudah ukuran data hasil shuffle diketahui. Aktif secara bawaan (<code>spark.sql.adaptive.enabled</code>).</p>
<div class="tw"><table class="t"><tr><th>Yang bisa dilakukan AQE</th><th>Pengaturan penting dan bawaannya</th></tr>
<tr><td>Menggabungkan partisi shuffle yang terlalu kecil</td><td><code>coalescePartitions.enabled</code> = true. Sasaran 64 MB (<code>advisoryPartitionSizeInBytes</code>) baru dipakai kalau <code>coalescePartitions.parallelismFirst</code> = false. Bawaannya true, dan yang dijaga hanya ukuran paling kecil 1 MB</td></tr>
<tr><td>Memecah partisi timpang pada sort merge join</td><td><code>skewJoin.enabled</code> = true; timpang kalau lebih dari 5 kali median <b>dan</b> lebih dari 256 MB</td></tr>
<tr><td>Mengubah sort merge join menjadi broadcast join</td><td>Terjadi kalau ukuran sebenarnya ternyata di bawah ambang broadcast</td></tr></table></div>
<p>Nama lengkap semua pengaturan itu diawali <code>spark.sql.adaptive</code>. Perhatikan syarat skew: partisi timpang harus <i>sekaligus</i> lebih dari 5 kali median dan lebih dari 256 MB. Partisi 100 MB di antara partisi 5 MB tidak dianggap timpang. Pemecahan itu juga hanya untuk join, bukan <code>groupBy</code>.</p>`,
        { lang: "py", siap: "tabel <code>items</code> dari rincian pesanan", setup: BACA_ITEM, code: `n = items["product_id"].value_counts()
median = n.median()
print("median baris per produk:", median)
print("produk 137:", n[137], "=", round(n[137] / median, 1), "kali median")`,
          note: "36 kali median, jauh di atas faktor 5. Tetapi seluruh tabel rincian pesanan kurang dari 2 MB, jauh di bawah 256 MB, jadi Spark tidak akan repot memecahnya." },
        `<h3>spark.sql.shuffle.partitions masih perlu diatur?</h3>
<p>Ini jumlah partisi sesudah shuffle, bawaannya 200. Dengan AQE, angka ini menjadi angka <i>awal</i>: partisi kecil digabungkan otomatis. Kalau datanya sangat besar, 200 bisa terlalu sedikit dan menimbulkan spill, jadi naikkan. Kalau datanya kecil, AQE sudah menggabungkan. Atur lewat <code>spark.conf.set("spark.sql.shuffle.partitions", 400)</code> sebelum query.</p>`,
      ],
      cek: {
        q: "Join dengan partisi terbesar 120 MB dan median 3 MB, AQE menyala dengan pengaturan bawaan. Apa yang terjadi pada partisi 120 MB?",
        opsi: [
          { t: "Tidak dipecah karena di bawah 256 MB", benar: true, kenapa: "Dua syarat harus terpenuhi: faktor 5 kali median dan ukuran di atas 256 MB. Yang kedua tidak terpenuhi." },
          { t: "Dipecah karena jauh di atas median", kenapa: "Faktor mediannya terpenuhi, tetapi syarat ukuran minimal belum." },
          { t: "Semua partisi digabung menjadi satu", kenapa: "Penggabungan hanya berlaku untuk partisi kecil yang bersebelahan, bukan untuk semua partisi." },
        ],
      },
      latihan: ["cloud-07-15"],
    },
    {
      title: "Dua ratus berkas kecil dari satu job",
      topik: "repartition, coalesce",
      isi: [
        `<p>Tabel hasil ditulis 200 berkas, masing-masing beberapa kilobyte, dan pembaca berikutnya lambat. Penyebabnya: setiap partisi menulis berkasnya sendiri. Kamu perlu mengubah jumlah partisi sebelum menulis. Ada dua cara, dan namanya mirip.</p>
<div class="tw"><table class="t"><tr><th></th><th><code>repartition(n)</code></th><th><code>coalesce(n)</code></th></tr>
<tr><td>Shuffle</td><td>Ya, semua data disebar ulang</td><td>Tidak, partisi bersebelahan digabung</td></tr>
<tr><td>Arah jumlah</td><td>Naik atau turun</td><td>Hanya turun</td></tr>
<tr><td>Ukuran hasil</td><td>Cenderung rata</td><td>Bisa timpang</td></tr>
<tr><td>Bentuk lain</td><td><code>repartition("bulan")</code> menurut kolom</td><td>Tidak ada</td></tr></table></div>`,
        { lang: "py", code: `partisi = [900, 850, 40, 30, 20, 60]     # baris di enam partisi

def coalesce(p, n):                        # gabung tetangga, tidak memindahkan antarkelompok
    lebar = len(p) // n
    return [sum(p[i:i + lebar]) for i in range(0, len(p), lebar)]

def repartition(p, n):                     # kocok seluruhnya, bagi rata
    total = sum(p)
    return [total // n + (1 if i < total % n else 0) for i in range(n)]

print("coalesce(3)   :", coalesce(partisi, 3))
print("repartition(3):", repartition(partisi, 3))`,
          note: "Tiruan Python. <code>coalesce</code> menghasilkan 1.750, 70, dan 80 baris. <code>repartition</code> menghasilkan tiga partisi berisi sekitar 633, dengan ongkos memindahkan data." },
        { lang: "file", filename: "rapikan.py", code: `besar.repartition(64).write.parquet("out/rata")
hasil_kecil.coalesce(4).write.parquet("out/sedikit")`, note: "Contoh untuk dibaca." },
        `<p><code>coalesce(1)</code> supaya keluarnya satu berkas tampak menarik, tetapi penggabungan drastis bisa membuat langkah-langkah sebelumnya ikut berjalan di satu node. <code>repartition(1)</code> menambah shuffle tetapi membiarkan langkah sebelumnya tetap paralel. Di tabel Delta, berkas kecil bisa dirapikan kemudian dengan OPTIMIZE (<a href="#cloud-04">bab Delta</a>).</p>
<p>Ada juga fungsi <code>sf.coalesce(a, b)</code>, yang artinya sama dengan <code>COALESCE</code> di SQL: nilai pertama yang bukan NULL. Sama nama, beda pekerjaan.</p>`,
      ],
      cek: {
        q: "Job menulis 500 partisi kecil dan kamu ingin 10 berkas tanpa shuffle tambahan. Pilih yang mana?",
        opsi: [
          { t: "coalesce(10)", benar: true, kenapa: "Ia menggabungkan partisi yang ada tanpa memindahkan seluruh data." },
          { t: "repartition(10)", kenapa: "Hasilnya lebih rata, tetapi menambah shuffle yang tidak diminta." },
          { t: "coalesce(1000)", kenapa: "coalesce tidak menaikkan jumlah partisi, dan arahnya juga salah." },
        ],
      },
      latihan: ["cloud-07-16"],
    },
    {
      title: "DataFrame dipakai tiga kali, dibaca tiga kali",
      topik: "cache, persist, unpersist, checkpoint",
      isi: [
        `<p>Di Spark UI kamu melihat berkas sumber dibaca tiga kali dalam satu job. Kamu memakai satu DataFrame hasil join untuk tiga keluaran berbeda. Karena evaluasinya malas, setiap aksi menghitung ulang seluruh rangkaian dari awal. <code>cache()</code> meminta Spark menyimpan hasilnya sesudah dihitung pertama kali.</p>`,
        { lang: "file", filename: "simpan.py", code: `from pyspark import StorageLevel

gabung = items.join(products, "product_id").cache()
gabung.count()                       # aksi pertama mengisi cache

gabung.groupBy("brand").count().write.parquet("out/merek")
gabung.groupBy("category_id").count().write.parquet("out/kategori")

besar = mentah.persist(StorageLevel.DISK_ONLY)
gabung.unpersist()                   # lepaskan kalau sudah selesai`, note: "Contoh untuk dibaca. <code>cache()</code> pada DataFrame memakai tingkat bawaan <code>MEMORY_AND_DISK_DESER</code>: di memori, dan sisanya ke disk. <code>persist(...)</code> memilih tingkat sendiri, misalnya hanya disk." },
        `<p>Bedanya dengan RDD (bentuk data lama Spark): bawaan RDD hanya memori, bawaan DataFrame memori lalu disk. Cache juga bukan gratis: memakai memori yang dibutuhkan langkah lain. Pakai kalau hasil yang sama dibaca lebih dari sekali, dan cek tab <b>Storage</b> di Spark UI.</p>
<h3>checkpoint memutus rantai</h3>
<p>Di pipeline berulang (misalnya memperbarui tabel dalam perulangan), rencana query makin panjang sampai lambat disusun. <code>checkpoint()</code> menulis hasil ke penyimpanan dan <b>membuang rencana lama</b>, sehingga langkah berikutnya mulai dari berkas itu. Siapkan foldernya dulu:</p>`,
        { lang: "file", filename: "putus.py", code: `spark.sparkContext.setCheckpointDir("out/checkpoint")

saldo = saldo_awal
for hari in range(1, 31):
    saldo = perbarui(saldo, hari)
    if hari % 10 == 0:
        saldo = saldo.checkpoint()      # bawaan: dikerjakan saat itu juga`, note: "Contoh untuk dibaca. <code>localCheckpoint()</code> menyimpan di executor, lebih cepat tetapi hilang kalau executor mati." },
        { sql: `with recursive rencana(hari, langkah) as (
  select 1, 3
  union all
  select hari + 1, case when hari % 10 = 0 then 3 else langkah + 3 end
  from rencana where hari < 30
)
select max(langkah) as rantai_terpanjang from rencana;`, note: "Tiruan hitungan: kalau setiap hari menambah 3 langkah ke rencana, checkpoint tiap 10 hari menjaga rantai paling panjang 30 langkah, bukan 90." },
      ],
      cek: {
        q: "Kapan cache() tidak memberi keuntungan?",
        opsi: [
          { t: "Hasilnya hanya dipakai satu kali", benar: true, kenapa: "Tidak ada perhitungan ulang yang dihindari, sementara memorinya tetap terpakai." },
          { t: "Hasilnya dipakai tiga aksi berbeda", kenapa: "Itu justru kasus yang menguntungkan, karena tiga aksi bisa membaca hasil yang tersimpan." },
          { t: "Sumbernya berkas Parquet besar", kenapa: "Format sumber tidak menentukan. Yang menentukan seberapa sering hasilnya dipakai ulang." },
        ],
      },
      latihan: ["cloud-07-17"],
    },
    {
      title: "Laporan harian harus jadi laporan per menit",
      topik: "readStream, writeStream, outputMode, trigger, checkpoint",
      isi: [
        `<p>Direktur ingin angka klik situs diperbarui terus. Data baru muncul sebagai berkas di folder <code>landing/klik</code>. Daripada menjalankan job berulang-ulang dan mencatat sendiri berkas mana yang sudah dibaca, pakai <b>Structured Streaming</b>: kodenya mirip DataFrame biasa, tetapi <code>read</code> menjadi <code>readStream</code> dan <code>write</code> menjadi <code>writeStream</code>. Spark mengolah data baru dalam potongan kecil bernama <b>micro-batch</b>.</p>`,
        { lang: "file", filename: "klik_stream.py", code: `from pyspark.sql import functions as sf

skema = "event_id LONG, customer_id INT, event_ts TIMESTAMP, event_type STRING, page STRING"
klik = spark.readStream.schema(skema).json("landing/klik")

per_tipe = klik.groupBy("event_type").count()

query = (per_tipe.writeStream
         .outputMode("complete")
         .trigger(processingTime="1 minute")
         .option("checkpointLocation", "out/cp/klik")
         .format("delta")
         .toTable("toko.klik_per_tipe"))
query.awaitTermination()`, note: "Contoh untuk dibaca. Sumber berkas butuh skema yang kamu tulis sendiri. <code>checkpointLocation</code> menyimpan posisi bacaan dan keadaan hitungan, supaya job yang mati melanjutkan, bukan mengulang dari nol." },
        { judul: "Tiga cara menuliskan hasil (outputMode)", banding: [
          { nama: "append (bawaan)", t: "<p>Hanya baris baru yang sudah final dan tidak akan berubah lagi. Untuk data tanpa agregasi, atau agregasi ber-watermark.</p>", lang: "py", code: `batch = [["view", "search"], ["view", "view"]]
for i, b in enumerate(batch, 1):
    print("batch", i, "-> ditulis:", b)` },
          { nama: "update", t: "<p>Hanya baris hasil yang berubah pada micro-batch ini.</p>", lang: "py", code: `total = {}
for i, b in enumerate([["view", "search"], ["view", "view"]], 1):
    berubah = sorted(set(b))
    for t in b:
        total[t] = total.get(t, 0) + 1
    print("batch", i, "-> ditulis:", {k: total[k] for k in berubah})` },
          { nama: "complete", t: "<p>Seluruh tabel hasil ditulis ulang setiap kali. Hanya untuk agregasi, dan keadaannya terus disimpan.</p>", lang: "py", code: `total = {}
for i, b in enumerate([["view", "search"], ["view", "view"]], 1):
    for t in b:
        total[t] = total.get(t, 0) + 1
    print("batch", i, "-> ditulis:", dict(sorted(total.items())))` },
        ] },
        `<div class="tw"><table class="t"><tr><th>trigger</th><th>Artinya</th></tr>
<tr><td>tanpa trigger</td><td>Micro-batch berikutnya mulai begitu yang sekarang selesai</td></tr>
<tr><td><code>processingTime="1 minute"</code></td><td>Setiap menit</td></tr>
<tr><td><code>availableNow=True</code></td><td>Olah semua yang tersedia lalu berhenti. Cocok untuk job terjadwal. <code>once=True</code> sudah usang</td></tr>
<tr><td><code>continuous="1 second"</code></td><td>Mode latensi rendah dengan operasi yang terbatas</td></tr></table></div>
<p>Untuk menulis dengan MERGE, pakai <code>foreachBatch</code>: fungsimu menerima setiap micro-batch sebagai DataFrame biasa beserta nomornya. Jaminan bawaannya paling sedikit sekali, jadi operasi di dalamnya harus aman diulang.</p>`,
      ],
      cek: {
        q: "Job streaming dimatikan lalu dinyalakan lagi dengan checkpointLocation yang sama. Apa yang terjadi?",
        opsi: [
          { t: "Ia melanjutkan dari posisi terakhir", benar: true, kenapa: "Posisi bacaan dan keadaan hitungan tersimpan di folder checkpoint." },
          { t: "Ia membaca ulang semua berkas dari awal", kenapa: "Itu yang terjadi kalau folder checkpoint dihapus atau diganti." },
          { t: "Ia menolak jalan karena folder sudah ada", kenapa: "Folder yang ada justru yang membuatnya bisa melanjutkan." },
        ],
      },
      latihan: ["cloud-07-18"],
    },
    {
      title: "Klik yang datang terlambat",
      topik: "withWatermark, window, event time",
      isi: [
        `<p>Ponsel pelanggan sempat kehilangan sinyal, dan klik jam 00:34 baru sampai sesudah klik jam 00:49. Kamu menghitung klik per 10 menit berdasarkan waktu kejadian (<i>event time</i>, lihat <a href="#adv-01">bab streaming</a>). Kalau Spark harus menunggu klik terlambat selamanya, keadaan hitungan tumbuh tanpa batas. <code>withWatermark</code> memberi tahu seberapa lama ia menunggu.</p>`,
        { lang: "file", filename: "jendela.py", code: `per_jendela = (klik
    .withWatermark("event_ts", "10 minutes")
    .groupBy(sf.window("event_ts", "10 minutes"))
    .count())

(per_jendela.writeStream
    .outputMode("append")
    .option("checkpointLocation", "out/cp/jendela")
    .toTable("toko.klik_per_10_menit"))`, note: "Contoh untuk dibaca. Dengan <code>append</code>, hasil satu jendela baru ditulis sesudah watermark melewati ujungnya, jadi hasilnya terlambat sekitar selama batas itu." },
        `<p>Watermark adalah waktu kejadian terbesar yang sudah dilihat dikurangi batas tunggu. Ikuti enam klik pertama di data TokoKita. Dua di antaranya sengaja dibuat datang paling akhir:</p>`,
        { lang: "py", code: `from datetime import datetime, timedelta

datang = ["00:38:33", "00:41:31", "00:43:41", "00:49:19", "00:34:17", "00:29:12"]
tunggu = timedelta(minutes=10)
terbesar = None
for jam in datang:
    t = datetime.fromisoformat("2025-09-01 " + jam)
    terbesar = max(terbesar or t, t)
    batas = terbesar - tunggu
    ujung = t.replace(minute=t.minute // 10 * 10, second=0) + timedelta(minutes=10)
    nasib = "dihitung" if ujung > batas else "jendela sudah ditutup"
    print(jam, "| jendela sampai", ujung.strftime("%H:%M"), "| watermark", batas.strftime("%H:%M:%S"), "|", nasib)`,
          note: "Yang dibandingkan dengan watermark adalah ujung jendelanya. Klik 00:34:17 terlambat 15 menit, tetapi jendelanya (sampai 00:40) belum ditutup, jadi masih dihitung. Jendela klik 00:29:12 berakhir 00:30, sebelum watermark 00:39:19, jadi sudah ditutup. Ini tiruan sederhana: Spark memperbarui watermark di antara micro-batch, bukan per baris." },
        `<p>Jaminannya satu arah. Dengan batas 10 menit, data yang terlambat <b>kurang dari</b> 10 menit pasti ikut dihitung. Data yang lebih terlambat tidak pasti dibuang: bisa saja masih terhitung. Jadi jangan bergantung pada watermark untuk membuang data dengan tepat.</p>
<p><code>withWatermark</code> juga dipakai untuk dedup aliran: <code>dropDuplicatesWithinWatermark(["event_id"])</code> membuang kembaran yang jaraknya tidak lebih dari batas itu.</p>`,
      ],
      cek: {
        q: "Batas watermark 10 menit, dan sebuah event terlambat 25 menit. Apa yang boleh kamu harapkan?",
        opsi: [
          { t: "Tidak ada jaminan ia ikut dihitung", benar: true, kenapa: "Jaminan hanya berlaku untuk keterlambatan di bawah batas. Di atasnya bisa dibuang, bisa tidak." },
          { t: "Pasti dibuang, jadi aman diabaikan", kenapa: "Dokumentasi tidak menjanjikan data sangat terlambat pasti dibuang." },
          { t: "Pasti dihitung karena tidak ada batas keras", kenapa: "Sesudah watermark melewatinya, keadaan jendela bisa sudah dibuang." },
        ],
      },
      latihan: ["cloud-07-19"],
    },
    {
      title: "Sebelum dikirim: buktikan transformasinya benar",
      topik: "assertDataFrameEqual, transform, pytest, spark-submit",
      isi: [
        `<p>Besok job-mu jalan tanpa kamu. Cara paling murah memastikan logika pembuang baris kembar tidak rusak saat diubah adalah tes dengan data kecil buatan tangan. Supaya bisa dites, tulis transformasi sebagai fungsi yang menerima DataFrame dan mengembalikan DataFrame, tanpa membaca berkas di dalamnya. Fungsi seperti itu juga bisa dirangkai dengan <code>df.transform(f)</code>.</p>`,
        { lang: "file", filename: "test_terbaru.py", code: `import pytest
from pyspark.sql import SparkSession, Window
from pyspark.sql import functions as sf
from pyspark.testing import assertDataFrameEqual

def terbaru(df):
    w = Window.partitionBy("order_id").orderBy(sf.desc("updated_at"))
    return df.withColumn("n", sf.row_number().over(w)).filter("n = 1").drop("n")

@pytest.fixture(scope="session")
def spark():
    return SparkSession.builder.master("local[2]").getOrCreate()

def test_ambil_versi_terbaru(spark):
    kolom = ["order_id", "status", "updated_at"]
    masuk = spark.createDataFrame(
        [(1, "shipped", "2025-10-01"), (1, "completed", "2025-10-02"), (2, "cancelled", "2025-10-01")], kolom)
    harapan = spark.createDataFrame(
        [(1, "completed", "2025-10-02"), (2, "cancelled", "2025-10-01")], kolom)
    assertDataFrameEqual(masuk.transform(terbaru), harapan)`, note: "Contoh untuk dibaca. <code>assertDataFrameEqual</code> ada sejak Spark 3.5. Bawaannya tidak memeriksa urutan baris (<code>checkRowOrder=False</code>), dan angka desimal dibandingkan dengan toleransi (<code>rtol</code>, <code>atol</code>). Kalau berbeda, pesannya menunjukkan baris yang tidak cocok." },
        `<p>Logika yang sama bisa dites di sini dengan Python biasa, tanpa Spark:</p>`,
        { lang: "py", code: `def terbaru(baris):
    pilih = {}
    for order_id, status, diubah in sorted(baris, key=lambda r: r[2]):
        pilih[order_id] = (order_id, status, diubah)
    return sorted(pilih.values())

masuk = [(1, "shipped", "2025-10-01"), (1, "completed", "2025-10-02"), (2, "cancelled", "2025-10-01")]
harapan = [(1, "completed", "2025-10-02"), (2, "cancelled", "2025-10-01")]
assert terbaru(masuk) == harapan
print("tes lulus:", terbaru(masuk))`,
          note: "Padanan tanpa Spark, hanya untuk memperlihatkan bentuk tesnya." },
        `<p>Di luar notebook, program dikirim ke cluster dengan <code>spark-submit</code>. Contohnya:</p>
<pre>spark-submit --master yarn --deploy-mode cluster \\
  --conf spark.sql.shuffle.partitions=400 \\
  --py-files lib.zip job_malam.py 2025-10-31</pre>
<p><code>--master</code> memilih cluster (<code>local[*]</code> untuk laptop), <code>--deploy-mode</code> menentukan di mana driver jalan (bawaan <code>client</code>, di mesin tempat kamu mengetik), <code>--conf</code> mengatur konfigurasi, dan <code>--py-files</code> membawa modul Python. Argumen sesudah nama berkas diteruskan ke programmu.</p>`,
      ],
      cek: {
        q: "Rekanmu menulis assertDataFrameEqual(hasil, harapan, checkRowOrder=True). Tesnya kadang gagal hanya karena urutan baris berbeda, padahal isinya sama dan urutan tidak penting. Apa yang kamu lakukan?",
        opsi: [
          { t: "Hapus checkRowOrder=True", benar: true, kenapa: "Bawaannya memang tidak memeriksa urutan, karena urutan baris DataFrame tidak dijamin tanpa orderBy." },
          { t: "Jalankan ulang tes sampai lulus", kenapa: "Tes yang hasilnya berubah-ubah tidak bisa dipercaya. Penyebabnya, urutan yang ikut diperiksa, masih ada." },
          { t: "Kurangi data uji menjadi satu baris", kenapa: "Tes satu baris tidak bisa menguji pemilihan di antara baris kembar." },
        ],
      },
      latihan: ["cloud-07-20"],
    },
  ],
  perintah: [
    { kelompok: "Membaca", bentuk: 'spark.read.csv(path, header=True, schema=skema)', arti: "Membaca CSV dengan tipe yang kamu tentukan. Tanpa skema, semua kolom teks kecuali inferSchema=True.", lain: true },
    { bentuk: 'StructType([StructField("kolom", IntegerType(), True)])', arti: "Skema eksplisit; argumen ketiga berarti boleh NULL, tetapi tidak dijaga saat membaca berkas.", lain: true },
    { bentuk: '.option("mode", "PERMISSIVE" | "DROPMALFORMED" | "FAILFAST")', arti: "Perlakuan baris rusak. Bawaan PERMISSIVE.", lain: true },
    { kelompok: "Data bersarang dan kolom", bentuk: 'sf.from_json("kolom", skema)', arti: "Teks JSON menjadi struct atau array.", lain: true },
    { bentuk: 'sf.col("s").getField("a")\nsf.col("arr").getItem(0)', arti: "Mengambil isian struct atau unsur daftar.", lain: true },
    { bentuk: 'sf.explode("arr")  /  sf.explode_outer("arr")', arti: "Satu baris per unsur. Versi outer mempertahankan daftar kosong.", lain: true },
    { bentuk: '@sf.udf(returnType=...)  /  @sf.pandas_udf(tipe)', arti: "Fungsi buatan sendiri; cari fungsi bawaan dulu.", lain: true },
    { kelompok: "Window, dedup, join", bentuk: 'Window.partitionBy("k").orderBy(sf.desc("x"))\nsf.row_number().over(jendela)', arti: "Nomor urut per kelompok. Tambahkan penentu urutan.", lain: true },
    { bentuk: 'df.dropDuplicates(["kolom"])', arti: "Menyisakan satu baris per kunci, tanpa janji baris mana.", lain: true },
    { bentuk: 'kiri.join(kanan, "k", "left_semi" | "left_anti")', arti: "Kolom kiri saja: yang punya atau tidak punya pasangan.", lain: true },
    { bentuk: 'df.groupBy("a").pivot("b", nilai).agg(...).fillna(0)', arti: "Bentuk lebar; fillna mengisi kolom yang tipenya cocok.", lain: true },
    { kelompok: "Delta", bentuk: 'DeltaTable.forName(spark, "t").merge(sumber, syarat)\n  .whenMatchedUpdate(condition=..., set=...)\n  .whenNotMatchedInsertAll().execute()', arti: "Upsert. Sumber harus satu baris per kunci.", lain: true },
    { bentuk: 'df.write.partitionBy("bulan").mode("append")\n.option("replaceWhere", "bulan = \'2025-10\'")', arti: "Menulis berpartisi; overwrite polos mengganti semuanya.", lain: true },
    { kelompok: "Kecepatan", bentuk: 'sf.broadcast(df)\nspark.conf.set("spark.sql.shuffle.partitions", 400)', arti: "Menyalin sisi kecil ke executor; mengatur jumlah partisi shuffle.", lain: true },
    { bentuk: 'df.repartition(n)  /  df.coalesce(n)', arti: "Sebar ulang dengan shuffle, atau gabung tanpa shuffle (hanya turun).", lain: true },
    { bentuk: 'df.cache()  /  df.persist(level)  /  df.unpersist()\ndf.checkpoint()', arti: "Menyimpan hasil untuk dipakai ulang; checkpoint juga memotong rencana lama.", lain: true },
    { kelompok: "Streaming dan menguji", bentuk: 'spark.readStream.schema(s).json(path)\ndf.writeStream.outputMode("append").trigger(availableNow=True)\n  .option("checkpointLocation", p).toTable("t")', arti: "Aliran dengan posisi tersimpan.", lain: true },
    { bentuk: '.withWatermark("ts", "10 minutes")\n.groupBy(sf.window("ts", "10 minutes"))', arti: "Menentukan berapa lama data terlambat ditunggu.", lain: true },
    { bentuk: 'assertDataFrameEqual(hasil, harapan)', arti: "Tes isi DataFrame; urutan baris tidak diperiksa secara bawaan.", lain: true },
    { bentuk: 'spark-submit --master ... --conf k=v job.py', arti: "Mengirim program ke cluster.", lain: true },
  ],
  tsql: [],
  summary: [
    "Untuk job rutin tulis skema sendiri dengan StructType; inferSchema membaca dua kali dan tebakannya bisa berubah.",
    "Mode baca: PERMISSIVE menyimpan baris rusak, DROPMALFORMED membuang diam-diam, FAILFAST menghentikan job.",
    "from_json membuka teks JSON, getField dan getItem mengambil bagiannya, explode_outer menjaga daftar kosong tetap ada.",
    "Fungsi bawaan lebih baik daripada UDF; kalau harus Python, pandas_udf bekerja per rombongan.",
    "Versi terbaru dipilih dengan row_number; MERGE menuntut sumber satu baris per kunci.",
    "overwrite polos mengganti semua; replaceWhere hanya bagian yang cocok.",
    "Spark UI: cari task yang jauh lebih lama (skew) dan spill, sebelum mengubah apa pun.",
    "Obat join lambat: broadcast, AQE (skew join hanya di atas faktor 5 dan 256 MB), lalu salting.",
    "repartition melakukan shuffle; coalesce menggabung tanpa shuffle. cache untuk dipakai ulang, checkpoint untuk memutus rantai.",
    "Streaming: checkpointLocation menyimpan posisi, watermark menjamin satu arah, dan transformasi dites dengan assertDataFrameEqual.",
  ],
  sumber: [
    { judul: "Spark: SQL performance tuning (AQE, broadcast, hints)", url: "https://spark.apache.org/docs/latest/sql-performance-tuning.html" },
    { judul: "Spark: Web UI", url: "https://spark.apache.org/docs/latest/web-ui.html" },
    { judul: "Spark: Structured Streaming", url: "https://spark.apache.org/docs/latest/streaming/apis-on-dataframes-and-datasets.html" },
    { judul: "Delta Lake: batch dan MERGE", url: "https://docs.delta.io/delta-update/" },
  ],
  drills,
};
