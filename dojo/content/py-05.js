// Bab 5 Python: pandas 1. DataFrame dan Series, membaca CSV, memilih kolom, filter baris, loc/iloc, kolom baru,
// urutan, groupby + agg, merge (inner, left, validate, indicator), baris berlipat, drop_duplicates, NaN.
// Fakta tentang pandas dicek di dokumentasi resmi pandas 3.0 (pandas.pydata.org/pandas-docs/version/3.0/), NumPy di
// numpy.org/doc/2.4, dan Python di docs.python.org/3.14. Daftar klaim dan URL: docs/riset/2026-11-27-sumber-py-05.md.
// Setiap angka di teks dicocokkan dengan query SQL (tools/query.mjs) dan dengan kode yang dijalankan di Pyodide.
import { drills } from "./soal/py-05.js";

export default {
  id: "py-05",
  part: "python",
  title: "pandas 1: DataFrame, filter, kelompok, gabung",
  minutes: 75,
  goals: [
    "Membaca CSV menjadi DataFrame dengan <code>pd.read_csv</code>, lalu memeriksa ukuran, nama kolom, dan tipe kolomnya.",
    "Memilih kolom dan menyaring baris dengan syarat (<code>&amp;</code>, <code>|</code>, <code>~</code>, <code>isin</code>, <code>between</code>), serta memakai <code>loc</code> dan <code>iloc</code>.",
    "Membuat kolom baru dengan operasi vektor, lalu mengurutkan dan mengambil n baris teratas.",
    "Mengelompokkan data dengan <code>groupby</code> + <code>agg</code>, <code>value_counts</code>, dan <code>nunique</code>.",
    "Menggabung tabel dengan <code>merge</code>, mencegah baris berlipat dengan <code>validate=</code>, dan membuat anti-join dengan <code>indicator=</code>.",
    "Menangani nilai kosong (NaN) dengan <code>isna</code> dan <code>fillna</code>, dan mencocokkan setiap hasil dengan query SQL padanannya.",
  ],
  terms: [
    { term: "dataframe", def: "Struktur data dua dimensi di pandas: baris dan kolom berlabel, dan setiap kolom boleh bertipe berbeda. Mirip tabel SQL." },
    { term: "series", def: "Struktur data satu dimensi di pandas: deretan nilai bertipe sama dengan label baris (index). Satu kolom DataFrame adalah satu Series." },
    { term: "pandas", def: "Pustaka pihak ketiga Python untuk mengolah data berbentuk tabel: membaca berkas, menyaring, mengelompokkan, dan menggabung." },
    { term: "dtype", def: "Tipe data satu kolom pandas, misalnya <code>int64</code> (bilangan bulat), <code>float64</code> (angka desimal), <code>str</code> (teks), atau <code>bool</code>." },
    { term: "operasi vektor", def: "Operasi yang dijalankan pada seluruh kolom sekaligus, misalnya <code>df[\"qty\"] * df[\"unit_price\"]</code>, tanpa menulis perulangan per baris." },
    { term: "mask boolean", def: "Series berisi True/False, satu nilai per baris, yang dipakai untuk memilih baris: baris bernilai True diambil." },
    { term: "nan", def: "<i>Not a Number</i>, penanda nilai kosong di pandas, mirip NULL di SQL. <code>NaN == NaN</code> hasilnya False, jadi periksa dengan <code>isna()</code>." },
  ],
  introduces: ["py:import pandas","py:import numpy"],
  sections: [
    {
      title: "Kenapa pandas",
      html: `<p>Di bab sebelumnya kamu menghitung pesanan per status dengan modul csv dan dict. Caranya benar, tetapi panjang: setiap baris dibaca satu per satu, lalu dijumlahkan sendiri. <b>pandas</b> adalah pustaka pihak ketiga untuk data berbentuk tabel. Dengan pandas, pekerjaan seperti WHERE, GROUP BY, dan JOIN di SQL cukup ditulis satu baris.</p>
<p>Dua struktur data utamanya:</p>
<ul><li><b>DataFrame</b>: menurut dokumentasi pandas, struktur dua dimensi berlabel yang kolomnya boleh bertipe berbeda, mirip tabel SQL.</li>
<li><b>Series</b>: deretan nilai satu dimensi berlabel. Satu kolom DataFrame adalah satu Series.</li></ul>
<p>Label baris disebut <i>index</i>. Ini berbeda dengan index database di bab SQL: di pandas, index hanya nama atau nomor baris. Kalau tidak ditentukan, isinya 0, 1, 2, dan seterusnya.</p>
<p>Dokumentasi pandas menulis import dengan nama pendek <code>pd</code>, dan NumPy (pustaka hitung angka yang dipakai pandas di dalamnya) dengan <code>np</code>. Semua kode di bab ini mengikuti kebiasaan itu. <code>pd.read_csv()</code> membaca berkas CSV menjadi DataFrame.</p>`,
      examples: [{ lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
print(orders.shape)
print(list(orders.columns))
print(orders[["order_id", "channel", "status", "shipping_fee"]].head(3))`, note: "<code>shape</code> berisi (jumlah baris, jumlah kolom): 12007 pesanan dan 9 kolom, sama dengan <code>select count(*) from app.orders</code>. <code>head(3)</code> mengambil 3 baris pertama, seperti LIMIT 3. Tanpa angka, <code>head()</code> mengambil 5 baris. Angka 0, 1, 2 di kiri adalah index." }],
    },
    {
      title: "Melihat isi: dtypes, info, describe",
      html: `<p>Setiap kolom punya <b>dtype</b> (tipe data kolom). <code>read_csv</code> menebaknya dari isi berkas:</p>
<ul><li><code>int64</code>: bilangan bulat; <code>float64</code>: angka desimal; <code>bool</code>: True/False.</li>
<li><code>str</code>: teks. Ini tipe teks baru di pandas 3.0. Versi sebelumnya memakai <code>object</code>, jadi kode lama yang memeriksa <code>dtype == object</code> tidak cocok lagi.</li></ul>
<p>Sel kosong di CSV dibaca sebagai <b>NaN</b>, penanda nilai kosong di pandas. Kolom bilangan bulat yang punya NaN berubah menjadi float64. Itu sebabnya <code>handled_by</code> (nomor karyawan) bertipe float64.</p>
<p>Akibat tebakan tipe bisa lebih parah. Kolom <code>phone</code> di <code>app.customers</code> berisi teks seperti <code>087883032573</code>. Karena isinya hanya angka (dan 65 sel kosong), pandas membacanya sebagai float64, dan angka 0 di depan hilang. Cara memaksa tipe kolom dibahas di bab berikutnya. Untuk sekarang, biasakan memeriksa dtype setiap kali membaca berkas.</p>
<p><code>info()</code> mencetak ringkasan: jumlah baris, dtype, dan jumlah nilai yang tidak kosong per kolom. <code>describe()</code> menghitung statistik kolom angka: jumlah nilai, rata-rata, simpangan baku (ukuran sebaran nilai), minimum, kuartil (nilai batas seperempat, setengah, dan tiga perempat dari data yang diurutkan), dan maksimum. Menurut dokumentasi, kolom teks tidak ikut secara bawaan.</p>`,
      examples: [
        { lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
orders.info()`, note: "<code>voucher_code</code> hanya 2040 non-null: 9967 pesanan tanpa voucher, sama dengan <code>count(*) filter (where voucher_code is null)</code> di SQL. <code>handled_by</code> 1418 non-null dan bertipe float64." },
        { lang: "py", code: `import pandas as pd

customers = pd.read_csv("/data/app/customers.csv")
print(customers["phone"].dtype)
print(customers["phone"].head(3).tolist())
print(customers["phone"].isna().sum())`, note: "Di database, telepon pelanggan 1 tertulis <code>087883032573</code>. Di sini menjadi <code>87883032573.0</code>. <code>.tolist()</code> mengubah Series menjadi list biasa." },
      ],
    },
    {
      title: "Memilih kolom",
      html: `<p><code>df["status"]</code> (satu nama di dalam kurung siku) memberi satu kolom sebagai <b>Series</b>. <code>df[["order_id", "status"]]</code> (list nama kolom di dalam kurung siku) memberi <b>DataFrame</b> berisi kolom-kolom itu, seperti <code>SELECT order_id, status</code>. Bedanya penting, karena Series dan DataFrame punya metode yang berbeda.</p>
<p>Series punya metode hitung yang dipanggil dengan titik: <code>.sum()</code>, <code>.mean()</code> (rata-rata), <code>.min()</code>, <code>.max()</code>, <code>.count()</code> (jumlah nilai tidak kosong). Ini metode pandas, bukan fungsi bawaan <code>sum()</code> Python.</p>
<p><code>print(df)</code> memotong tabel yang panjang (lebih dari 60 baris, batas bawaan pandas) atau lebar, dan bagian yang dipotong diganti "...". Untuk mencetak tabel sebagai teks, pakai <code>print(df.to_string(index=False))</code>. <code>index=False</code> berarti label baris tidak ikut dicetak. Di mesin Dojo, <code>to_string</code> mencetak semua baris dan kolom.</p>`,
      examples: [{ lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
print(type(orders["status"]))
print(type(orders[["status"]]))
print(orders["shipping_fee"].sum(), orders["shipping_fee"].max())
print(orders[["order_id", "status"]].head(3).to_string(index=False))`, note: "Total ongkir 151.132.000 dan ongkir terbesar 35.000, sama dengan <code>select sum(shipping_fee), max(shipping_fee) from app.orders</code>." }],
    },
    {
      title: "Menyaring baris dengan syarat",
      html: `<p><code>orders["status"] == "completed"</code> tidak menghasilkan satu True/False, tetapi satu Series berisi True/False untuk setiap baris. Series ini disebut <b>mask boolean</b>. <code>orders[mask]</code> mengambil baris yang bernilai True, seperti WHERE.</p>
<p>Syarat digabung dengan <code>&amp;</code> (dan), <code>|</code> (atau), dan <code>~</code> (bukan), bukan dengan <code>and</code>, <code>or</code>, <code>not</code>. Menurut dokumentasi pandas, setiap syarat <b>wajib</b> diberi kurung: <code>(a == 1) &amp; (b == 2)</code>. Tanpa kurung, Python menghitung <code>&amp;</code> lebih dulu daripada <code>==</code>, jadi <code>a == 1 &amp; b == 2</code> dibaca sebagai <code>a == (1 &amp; b) == 2</code>, bukan yang dimaksud. Pada data pesanan, versi tanpa kurung langsung error. Memakai <code>and</code> juga error, dengan pesan <code>The truth value of a Series is ambiguous</code>: Python tidak tahu apakah satu Series berisi banyak nilai harus dianggap True atau False.</p>
<p>Dua metode lain:</p>
<ul><li><code>.isin([...])</code>: sama dengan IN.</li>
<li><code>.between(a, b)</code>: sama dengan BETWEEN, kedua batas ikut. Contoh di bawah membuktikannya: pesanan dengan ongkir tepat 15000 ikut terhitung.</li></ul>
<p><code>df.query("...")</code> adalah cara lain yang menulis syarat sebagai teks, misalnya <code>orders.query("status == 'completed' and channel == 'web'")</code>. Di dalam teks query, <code>and</code> boleh dipakai. Variabel Python di dalamnya diawali <code>@</code>, misalnya <code>"shipping_fee &gt; @batas"</code>.</p>`,
      examples: [{ lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
web_selesai = orders[(orders["status"] == "completed") & (orders["channel"] == "web")]
print(len(web_selesai))
print(orders["status"].isin(["cancelled", "returned"]).sum())
print(orders["shipping_fee"].between(10000, 15000).sum())
print((~(orders["status"] == "completed")).sum())
print(len(orders.query("status == 'completed' and channel == 'web'")))`, note: "Hasilnya 3838, 1066, 4865, 1128, dan 3838. Kelimanya sama dengan query SQL padanannya. <code>.sum()</code> pada mask menghitung jumlah True, karena True dihitung 1 dan False 0. Ongkir di rentang itu hanya 12000 (3875 pesanan) dan 15000 (990 pesanan); 3875 + 990 = 4865." }],
    },
    {
      title: "loc dan iloc",
      html: `<p>Ada dua cara memilih baris dan kolom sekaligus:</p>
<ul><li><code>df.loc[baris, kolom]</code> memilih berdasarkan <b>label</b> index dan nama kolom. Bagian baris boleh berupa mask boolean. Kalau dipotong dengan <code>loc[2:4]</code>, label akhir <b>ikut</b>, berbeda dengan slicing list.</li>
<li><code>df.iloc[baris, kolom]</code> memilih berdasarkan <b>posisi</b> (0, 1, 2, ...). <code>iloc[2:4]</code> mengambil posisi 2 dan 3, seperti slicing list.</li></ul>
<p>Setelah difilter, index tidak dinomori ulang. Pesanan batal pertama ada di label 4, jadi pada hasil filter <code>loc[4]</code> dan <code>iloc[0]</code> menunjuk baris yang sama.</p>
<p>Perubahan penting di pandas 3.0: <i>Copy-on-Write</i> menjadi satu-satunya mode. Artinya, hasil setiap pemilihan baris atau kolom selalu berperilaku sebagai salinan. Mengubah hasil itu tidak mengubah DataFrame asalnya. Akibatnya, penulisan bertingkat seperti <code>df[mask]["kolom"] = 0</code> tidak pernah mengubah <code>df</code> (pandas memberi peringatan <code>ChainedAssignmentError</code>). Ubah dalam satu langkah dengan <code>df.loc[mask, "kolom"] = 0</code>.</p>`,
      examples: [{ lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
batal = orders[orders["status"] == "cancelled"]
print(batal.index[:3].tolist())
print(batal.loc[4, "order_id"], batal.iloc[0]["order_id"])
print(orders.loc[2:4, "order_id"].tolist(), orders.iloc[2:4]["order_id"].tolist())

batal["shipping_fee"] = 0
print(batal["shipping_fee"].sum(), orders.loc[orders["status"] == "cancelled", "shipping_fee"].sum())`, note: "<code>loc[2:4]</code> memberi 3 pesanan, <code>iloc[2:4]</code> memberi 2. Baris terakhir: <code>batal</code> berubah menjadi 0, sedangkan ongkir pesanan batal di <code>orders</code> tetap 9.108.000." }],
    },
    {
      title: "Kolom baru dengan operasi vektor",
      html: `<p><code>df["baru"] = ...</code> membuat kolom baru. Ekspresi di kanan dihitung untuk seluruh kolom sekaligus. Cara ini disebut <b>operasi vektor</b>. Tidak perlu <code>for</code> per baris. Menurut dokumentasi pandas, perulangan per baris umumnya lambat, dan banyak operasi bisa dikerjakan dengan cara vektor memakai metode bawaan pandas atau fungsi NumPy.</p>
<p>Nilai satu baris <code>app.order_items</code> adalah <code>qty * unit_price - discount</code> (diskon dalam rupiah, bukan persen).</p>`,
      examples: [{ lang: "py", code: `import pandas as pd

items = pd.read_csv("/data/app/order_items.csv")
items["line_total"] = items["qty"] * items["unit_price"] - items["discount"]
print(items[["order_id", "qty", "unit_price", "discount", "line_total"]].head(3).to_string(index=False))
print(items["line_total"].sum())`, note: "Total 5.782.717.000, sama dengan <code>select sum(qty * unit_price - discount) from app.order_items</code>." }],
    },
    {
      title: "Mengurutkan dan mengambil n teratas",
      html: `<p><code>sort_values("kolom")</code> mengurutkan dari kecil ke besar, seperti ORDER BY. <code>ascending=False</code> membalik urutannya. Untuk beberapa kolom, beri list: <code>sort_values(["brand", "list_price"])</code>. Lalu <code>head(n)</code> mengambil n baris pertama, seperti LIMIT.</p>
<p>Hati-hati dengan nilai seri (sama besar). Produk 8 dan 20 sama-sama berharga 505.900. Cara urut bawaan <code>sort_values</code> tidak <i>stabil</i>: menurut dokumentasi, hanya <code>kind="mergesort"</code> dan <code>kind="stable"</code> yang menjaga urutan asal baris bernilai sama. Jadi kalau batas n jatuh di antara keduanya, jangan mengandalkan produk mana yang terambil. Tambahkan kolom kedua sebagai penentu, seperti di SQL.</p>`,
      examples: [{ lang: "py", code: `import pandas as pd

products = pd.read_csv("/data/app/products.csv")
termahal = products.sort_values("list_price", ascending=False).head(3)
print(termahal[["product_id", "product_name", "list_price"]].to_string(index=False))`, note: "Padanannya <code>select product_id, product_name, list_price from app.products order by list_price desc limit 3</code>." }],
    },
    {
      title: "Mengelompokkan: groupby dan agg",
      html: `<p><code>df.groupby("kolom")</code> membagi baris per nilai kolom itu, seperti GROUP BY. Setelahnya, <code>.agg()</code> menghitung ringkasan per kelompok. Bab ini memakai bentuk yang disebut dokumentasi pandas <i>named aggregation</i> (agregasi bernama), yaitu bentuk untuk mengatur nama kolom hasil: <code>nama_hasil=("kolom", "fungsi")</code>. Nama di kiri menjadi nama kolom hasil. Fungsi yang sering dipakai: <code>"sum"</code>, <code>"mean"</code>, <code>"min"</code>, <code>"max"</code>, <code>"count"</code> (nilai tidak kosong), <code>"size"</code> (semua baris, termasuk yang kosong), dan <code>"nunique"</code> (jumlah nilai unik, seperti COUNT DISTINCT).</p>
<p>Kunci kelompok menjadi index hasil. <code>.reset_index()</code> mengubahnya kembali menjadi kolom biasa.</p>
<p>Dua jalan pintas: <code>s.value_counts()</code> menghitung baris per nilai, urut dari yang terbanyak. <code>s.nunique()</code> menghitung jumlah nilai unik.</p>`,
      examples: [{ lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
selesai = orders[orders["status"] == "completed"]
per_kanal = selesai.groupby("channel").agg(
    jumlah=("order_id", "size"),
    total_ongkir=("shipping_fee", "sum"),
    rata_ongkir=("shipping_fee", "mean"),
).reset_index()
print(per_kanal.round(2).to_string(index=False))
print(orders["customer_id"].nunique())`, note: "Sama dengan <code>select channel, count(*), sum(shipping_fee), round(avg(shipping_fee), 2) from app.orders where status = 'completed' group by channel</code>: android 4904, ios 2137, web 3838. Ada 1410 pelanggan yang pernah memesan." }],
    },
    {
      title: "Kelompok kosong: groupby membuang NaN",
      html: `<p>Ini perbedaan penting dengan SQL. Di SQL, GROUP BY membuat satu kelompok untuk NULL. Menurut dokumentasi pandas, <code>groupby</code> secara bawaan <b>membuang</b> kunci NaN (<code>dropna=True</code>). <code>value_counts()</code> juga membuang NaN secara bawaan. Kalau kelompok kosong perlu dihitung, beri <code>dropna=False</code>.</p>`,
      examples: [{ lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
print(orders.groupby("voucher_code").size())
print(orders.groupby("voucher_code", dropna=False).size())`, note: "Hasil pertama hanya 3 kelompok voucher. Hasil kedua punya kelompok NaN berisi 9967 pesanan, sama dengan baris NULL di <code>select voucher_code, count(*) from app.orders group by voucher_code</code>." }],
    },
    {
      title: "Menggabung tabel: merge",
      html: `<p><code>kiri.merge(kanan, on="kolom", how="...")</code> menggabung dua DataFrame, seperti JOIN. <code>on</code> adalah kolom kunci yang sama di kedua tabel. <code>how</code> bawaannya <code>"inner"</code> (INNER JOIN); <code>"left"</code> sama dengan LEFT JOIN. Kolom bernama sama yang bukan kunci diberi akhiran <code>_x</code> dan <code>_y</code>.</p>
<p><code>validate=</code> memeriksa keunikan kunci <b>sebelum</b> merge. <code>"many_to_one"</code> berarti kunci di tabel kanan harus unik; <code>"one_to_one"</code> berarti unik di kedua tabel. Kalau syaratnya dilanggar, merge berhenti dengan error <code>MergeError</code>. Ini cara murah untuk memastikan grain hasil tidak berubah tanpa disadari.</p>`,
      examples: [{ lang: "py", code: `import pandas as pd

items = pd.read_csv("/data/app/order_items.csv")
products = pd.read_csv("/data/app/products.csv")
items["line_total"] = items["qty"] * items["unit_price"] - items["discount"]

gabung = items.merge(products[["product_id", "brand"]], on="product_id", how="inner", validate="many_to_one")
print(len(gabung))
per_merek = gabung.groupby("brand").agg(baris=("line_total", "size"), omzet=("line_total", "sum")).reset_index()
print(per_merek.sort_values("omzet", ascending=False).head(3).to_string(index=False))`, note: "Jumlah baris tetap 28495, sama dengan <code>app.order_items</code>: setiap produk hanya muncul sekali di <code>app.products</code>. Tiga merek teratas (Lumbung, Cendana, Kirana) sama dengan query JOIN + GROUP BY + ORDER BY + LIMIT 3." }],
    },
    {
      title: "Anti-join dengan indicator",
      html: `<p><code>indicator=True</code> menambah kolom <code>_merge</code> yang menunjukkan asal setiap baris: <code>both</code> (kunci ada di kedua tabel), <code>left_only</code> (hanya di kiri), atau <code>right_only</code> (hanya di kanan). Left merge lalu ambil <code>left_only</code> adalah <b>anti-join</b>, padanan NOT EXISTS. Sejak pandas 3.0, <code>merge</code> juga punya <code>how="left_anti"</code> yang langsung memberi baris kiri tanpa pasangan. Bab ini memakai <code>indicator</code> karena kolom <code>_merge</code> sekaligus menunjukkan asal setiap baris.</p>
<p>Kunci di tabel kanan dibuat unik dulu dengan <code>drop_duplicates()</code> (dibahas di bawah), supaya tidak ada baris berlipat.</p>`,
      examples: [{ lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
payments = pd.read_csv("/data/app/payments.csv")
dibayar = payments[["order_id"]].drop_duplicates()
cek = orders.merge(dibayar, on="order_id", how="left", indicator=True)
belum = cek[cek["_merge"] == "left_only"]
print(len(belum))
for status, n in belum["status"].value_counts().items():
    print(status, n)`, note: "519 pesanan tanpa pembayaran: 513 dibatalkan, 4 dikirim, 2 diproses. Sama dengan <code>select count(*) from app.orders o where not exists (select 1 from app.payments p where p.order_id = o.order_id)</code>." }],
    },
    {
      title: "Baris berlipat saat merge",
      html: `<p>Jebakan yang sama dengan bab JOIN SQL. Menurut kamus data, satu pesanan bisa punya dua pembayaran. Di <code>app.payments</code> ada 227 pesanan seperti itu. Kalau <code>orders</code> di-merge dengan <code>payments</code>, pesanan itu muncul dua kali, dan ongkirnya ikut terjumlah dua kali. Merge tidak error; angkanya saja yang salah.</p>
<p>Cara mencegahnya:</p>
<ul><li>Pasang <code>validate="one_to_one"</code> kalau kamu mengira kuncinya unik. Merge langsung gagal kalau dugaanmu salah.</li>
<li>Ringkas tabel "banyak" dulu, atau saring dengan <code>isin</code> tanpa merge.</li></ul>`,
      examples: [{ lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
payments = pd.read_csv("/data/app/payments.csv")

salah = orders.merge(payments, on="order_id")
print(len(salah), salah["shipping_fee"].sum())

benar = orders[orders["order_id"].isin(payments["order_id"])]
print(len(benar), benar["shipping_fee"].sum())

try:
    orders.merge(payments, on="order_id", validate="one_to_one")
except Exception as e:
    print(type(e).__name__)`, note: "Merge memberi 11715 baris dan ongkir 147.559.000. Yang benar 11488 pesanan dengan ongkir 144.809.000; selisihnya 2.750.000. Kedua angka sama dengan SQL: JOIN biasa memberi 147.559.000, dan <code>where exists</code> memberi 144.809.000." }],
    },
    {
      title: "Membuang baris kembar: drop_duplicates",
      html: `<p><code>df.drop_duplicates()</code> membuang baris yang sama persis di semua kolom. <code>subset=</code> membatasi kolom yang dibandingkan. <code>keep="first"</code> (bawaan) menyimpan kemunculan pertama, <code>"last"</code> yang terakhir, dan <code>False</code> membuang semuanya. Hasilnya DataFrame baru; yang asli tidak berubah.</p>
<p>Karena "pertama" mengikuti urutan baris, urutkan dulu. Contoh di bawah mengambil pesanan pertama setiap pelanggan, padanan <code>row_number() over (partition by customer_id order by order_ts, order_id) = 1</code>.</p>`,
      examples: [{ lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
pertama = orders.sort_values(["order_ts", "order_id"]).drop_duplicates(subset="customer_id")
print(len(pertama))
for kanal, n in pertama["channel"].value_counts().items():
    print(kanal, n)`, note: "1410 baris, satu per pelanggan: android 664, web 476, ios 270. Angkanya sama dengan query <code>row_number()</code> di atas. <code>order_ts</code> bertipe teks berformat <code>YYYY-MM-DD HH:MM:SS</code>, jadi urutan teksnya sama dengan urutan waktu." }],
    },
    {
      title: "NaN, None, isna, dan fillna",
      html: `<p>pandas memakai NaN untuk nilai kosong. Menurut panduan migrasi pandas 3.0, None di kolom teks juga diubah menjadi NaN. Jadi jangan memeriksa nilai kosong dengan <code>is None</code>.</p>
<p>NaN juga tidak sama dengan dirinya sendiri. Dokumentasi NumPy menulis <code>np.nan == np.nan</code> selalu False. Akibatnya, <code>df["voucher_code"] == np.nan</code> tidak menemukan satu baris pun, seperti <code>= NULL</code> di SQL. Pakai <code>.isna()</code> (seperti IS NULL) atau <code>.notna()</code> (IS NOT NULL).</p>
<p><code>.fillna(nilai)</code> mengganti NaN dengan nilai lain, seperti COALESCE. Fungsi hitung seperti <code>.sum()</code> dan <code>.mean()</code> melewati NaN secara bawaan, seperti SUM dan AVG di SQL.</p>`,
      examples: [{ lang: "py", code: `import numpy as np
import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
v = orders["voucher_code"]
print(np.nan == np.nan, (v == np.nan).sum(), v.isna().sum())
print(v.iloc[0], v.iloc[0] is None)
for kode, n in v.fillna("TANPA VOUCHER").value_counts().items():
    print(kode, n)`, note: "<code>(v == np.nan).sum()</code> memberi 0, sedangkan <code>isna()</code> menemukan 9967. Voucher pesanan pertama tercetak <code>nan</code>, dan <code>is None</code> memberi False." }],
    },
    {
      title: "Padanan SQL",
      html: `<div class="tw"><table class="t"><tr><th>SQL</th><th>pandas</th></tr>
<tr><td><code>SELECT a, b</code></td><td><code>df[["a", "b"]]</code></td></tr>
<tr><td><code>WHERE a = 1 AND b IN (...)</code></td><td><code>df[(df["a"] == 1) &amp; df["b"].isin([...])]</code></td></tr>
<tr><td><code>BETWEEN</code>, <code>NOT</code></td><td><code>.between(x, y)</code>, <code>~</code></td></tr>
<tr><td><code>IS NULL</code>, <code>COALESCE</code></td><td><code>.isna()</code>, <code>.fillna()</code></td></tr>
<tr><td><code>ORDER BY a DESC LIMIT n</code></td><td><code>.sort_values("a", ascending=False).head(n)</code></td></tr>
<tr><td><code>GROUP BY</code> + agregasi</td><td><code>.groupby("a").agg(nama=("kolom", "fungsi"))</code>; NULL ikut hanya dengan <code>dropna=False</code></td></tr>
<tr><td><code>COUNT(DISTINCT a)</code></td><td><code>df["a"].nunique()</code></td></tr>
<tr><td><code>JOIN</code>, <code>LEFT JOIN</code></td><td><code>.merge(..., on=..., how="inner")</code>, <code>how="left"</code></td></tr>
<tr><td><code>NOT EXISTS</code></td><td><code>how="left", indicator=True</code>, lalu <code>_merge == "left_only"</code></td></tr>
<tr><td><code>DISTINCT</code></td><td><code>.drop_duplicates()</code></td></tr></table></div>`,
    },
  ],
  tsql: [],
  summary: [
    "DataFrame adalah tabel berlabel; satu kolomnya adalah Series. <code>pd.read_csv</code> membaca CSV, sel kosong menjadi NaN.",
    "Periksa <code>shape</code>, <code>columns</code>, dan <code>dtypes</code> setiap kali membaca berkas. Kolom bulat yang punya NaN menjadi float64, dan teks berisi angka bisa kehilangan 0 di depan. Teks bertipe <code>str</code> di pandas 3.0.",
    "Filter dengan mask boolean: <code>&amp;</code>, <code>|</code>, <code>~</code>, dengan kurung di setiap syarat. <code>isin</code> = IN, <code>between</code> = BETWEEN (kedua batas ikut).",
    "<code>loc</code> memilih berdasarkan label (potongan menyertakan label akhir), <code>iloc</code> berdasarkan posisi. Dengan Copy-on-Write, ubah data dalam satu langkah: <code>df.loc[mask, \"kolom\"] = nilai</code>.",
    "Kolom baru dihitung dengan operasi vektor, tanpa perulangan. <code>sort_values</code> + <code>head(n)</code> = ORDER BY + LIMIT.",
    "<code>groupby().agg(nama=(\"kolom\", \"fungsi\"))</code> = GROUP BY. Bedanya, kunci NaN dibuang kecuali <code>dropna=False</code>.",
    "<code>merge</code> = JOIN. Pasang <code>validate=</code> untuk menangkap baris berlipat, dan <code>indicator=True</code> untuk anti-join.",
    "NaN tidak sama dengan dirinya sendiri: pakai <code>isna()</code>, bukan <code>== np.nan</code> atau <code>is None</code>. Cocokkan setiap angka dengan query SQL padanannya.",
  ],
  drills,
};
