// Soal bab py-05. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
    { id: "py-05-01", kind: "choice", prompt: "<code>orders</code> adalah DataFrame. Apa tipe <code>orders[\"status\"]</code> dan <code>orders[[\"status\"]]</code>?", options: ["Keduanya Series", "Series, lalu DataFrame", "DataFrame, lalu Series", "Keduanya DataFrame"], answer: 1, why: "Satu nama kolom di dalam kurung siku memberi Series (satu kolom). List nama kolom, walaupun isinya satu, memberi DataFrame.", hint: "Perhatikan jumlah kurung siku." },
    { id: "py-05-02", kind: "choice", prompt: "Apa yang terjadi saat <code>orders[(orders[\"status\"] == \"completed\") and (orders[\"channel\"] == \"web\")]</code> dijalankan?", options: ["Memberi 3838 pesanan web yang selesai", "Berhenti dengan error ValueError", "Memberi semua pesanan", "Memberi DataFrame kosong"], answer: 1, why: "<code>and</code> meminta satu nilai True/False dari setiap sisi, padahal Series berisi banyak nilai. pandas menolaknya dengan ValueError berpesan The truth value of a Series is ambiguous. Pakai <code>&amp;</code>, dengan kurung di setiap syarat.", hint: "Operator gabungan syarat di pandas berbeda dengan di Python biasa." },
    { id: "py-05-03", kind: "py", prompt: "Baca <code>/data/app/orders.csv</code> ke variabel <code>orders</code>. Cetak dua baris: (1) <code>orders.shape</code>, yaitu <code>(12007, 9)</code>; (2) list tiga nama kolom pertama, yaitu <code>['order_id', 'customer_id', 'order_ts']</code>.", start: "import pandas as pd\n\n", solution: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
print(orders.shape)
print(list(orders.columns)[:3])`, why: "<code>shape</code> berisi (jumlah baris, jumlah kolom). <code>columns</code> diubah menjadi list dengan <code>list()</code>, lalu dipotong dengan slicing <code>[:3]</code>.", hint: "<code>pd.read_csv(alamat)</code>, lalu <code>shape</code> dan <code>columns</code>." },
    { id: "py-05-04", kind: "py", prompt: "Hitung pesanan berstatus <code>returned</code> yang dibuat lewat channel <code>android</code>. Cetak satu angka: <code>154</code>.", start: "import pandas as pd\n\norders = pd.read_csv(\"/data/app/orders.csv\")\n", solution: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
mask = (orders["status"] == "returned") & (orders["channel"] == "android")
print(mask.sum())`, why: "Dua syarat digabung dengan <code>&amp;</code>, masing-masing diberi kurung. Jumlah True di mask sama dengan jumlah baris yang cocok; <code>len(orders[mask])</code> juga benar. SQL: <code>select count(*) from app.orders where status = 'returned' and channel = 'android'</code> memberi 154.", hint: "Buat mask dengan <code>&amp;</code>, lalu hitung True-nya." },
    { id: "py-05-05", kind: "py", prompt: "Hitung pesanan yang ongkirnya (<code>shipping_fee</code>) dari 20000 sampai 30000 (kedua batas ikut) DAN statusnya <code>completed</code> atau <code>returned</code>. Pakai <code>between</code> dan <code>isin</code>. Cetak satu angka: <code>1326</code>.", start: "import pandas as pd\n\norders = pd.read_csv(\"/data/app/orders.csv\")\n", solution: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
mask = orders["shipping_fee"].between(20000, 30000) & orders["status"].isin(["completed", "returned"])
print(mask.sum())`, why: "<code>between(20000, 30000)</code> menyertakan kedua batas, seperti BETWEEN. <code>isin</code> sama dengan IN. Hasilnya sama dengan <code>where shipping_fee between 20000 and 30000 and status in ('completed', 'returned')</code>.", hint: "<code>between</code> dan <code>isin</code> sudah menghasilkan mask, jadi tinggal digabung dengan <code>&amp;</code>." },
    { id: "py-05-06", kind: "py", prompt: "Dari <code>/data/app/order_items.csv</code>, buat kolom <code>line_total</code> = <code>qty * unit_price - discount</code>. Cetak dua baris: (1) jumlah <code>line_total</code> untuk <code>product_id</code> 137 (<code>810317700</code>); (2) jumlah <code>qty</code> produk itu (<code>4920</code>).", start: "import pandas as pd\n\nitems = pd.read_csv(\"/data/app/order_items.csv\")\n", solution: `import pandas as pd

items = pd.read_csv("/data/app/order_items.csv")
items["line_total"] = items["qty"] * items["unit_price"] - items["discount"]
produk = items[items["product_id"] == 137]
print(produk["line_total"].sum())
print(produk["qty"].sum())`, why: "Kolom baru dihitung dengan operasi vektor untuk semua 28495 baris sekaligus, lalu disaring. SQL: <code>select sum(qty * unit_price - discount), sum(qty) from app.order_items where product_id = 137</code>.", hint: "Buat kolomnya dulu, saring baris produk 137, lalu <code>.sum()</code> dua kolom." },
    { id: "py-05-07", kind: "py", prompt: "Kelompokkan <code>orders</code> per <code>status</code> dengan named aggregation: kolom <code>jumlah</code> (banyak baris) dan <code>total_ongkir</code> (jumlah <code>shipping_fee</code>). Jadikan <code>status</code> kolom biasa, urutkan menurut <code>status</code> (A–Z), lalu cetak dengan <code>print(hasil.to_string(index=False))</code>. Kolomnya berurutan: status, jumlah, total_ongkir.", start: "import pandas as pd\n\norders = pd.read_csv(\"/data/app/orders.csv\")\n", solution: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
hasil = orders.groupby("status").agg(
    jumlah=("order_id", "size"),
    total_ongkir=("shipping_fee", "sum"),
).reset_index().sort_values("status")
print(hasil.to_string(index=False))`, why: "Named aggregation memberi nama kolom hasil langsung. <code>reset_index()</code> memindahkan <code>status</code> dari index menjadi kolom. Padanannya <code>select status, count(*), sum(shipping_fee) from app.orders group by status order by status</code>: cancelled 747, completed 10879, processing 13, returned 319, shipped 49.", hint: "<code>.agg(jumlah=(\"order_id\", \"size\"), total_ongkir=(\"shipping_fee\", \"sum\"))</code>." },
    { id: "py-05-08", kind: "py", prompt: "Dari <code>/data/app/payments.csv</code>, hitung jumlah transaksi per <code>method</code> dengan <code>value_counts()</code>. Cetak satu baris per cara bayar, format <code>method jumlah</code> (dipisah satu spasi), urut dari yang terbanyak. Baris pertama <code>ewallet 4112</code>.", start: "import pandas as pd\n\npayments = pd.read_csv(\"/data/app/payments.csv\")\n", solution: `import pandas as pd

payments = pd.read_csv("/data/app/payments.csv")
for method, n in payments["method"].value_counts().items():
    print(method, n)`, why: "<code>value_counts()</code> mengurutkan dari jumlah terbanyak. <code>.items()</code> memberi pasangan (nilai, jumlah) seperti dict, sehingga bisa dicetak dengan <code>for</code>. SQL: <code>select method, count(*) from app.payments group by method order by 2 desc</code>.", hint: "<code>for kunci, n in series.items():</code>" },
    { id: "py-05-09", kind: "py", prompt: "Cari pelanggan di <code>/data/app/customers.csv</code> yang belum pernah memesan (tidak ada di <code>orders</code>), dengan left merge dan <code>indicator=True</code>. Cetak dua baris: (1) jumlahnya (<code>90</code>); (2) list 5 <code>customer_id</code> terkecil (<code>[14, 18, 37, 46, 54]</code>).", start: "import pandas as pd\n\ncustomers = pd.read_csv(\"/data/app/customers.csv\")\norders = pd.read_csv(\"/data/app/orders.csv\")\n", solution: `import pandas as pd

customers = pd.read_csv("/data/app/customers.csv")
orders = pd.read_csv("/data/app/orders.csv")
pemesan = orders[["customer_id"]].drop_duplicates()
cek = customers.merge(pemesan, on="customer_id", how="left", indicator=True)
belum = cek[cek["_merge"] == "left_only"]
print(len(belum))
print(belum["customer_id"].sort_values().head(5).tolist())`, why: "Kunci di kanan dibuat unik dulu supaya tidak ada baris berlipat. Baris <code>left_only</code> adalah pelanggan tanpa pesanan, padanan <code>where not exists (select 1 from app.orders o where o.customer_id = c.customer_id)</code>.", hint: "Merge <code>how=\"left\"</code>, <code>indicator=True</code>, lalu saring <code>_merge == \"left_only\"</code>." },
    { id: "py-05-10", kind: "py", level: "wawancara", prompt: "Kode ini dimaksudkan menghitung total ongkir pesanan yang punya minimal satu pembayaran berstatus <code>success</code>, tetapi hasilnya 144693000, terlalu besar. Perbaiki supaya mencetak angka yang benar: <code>141943000</code>.", start: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
payments = pd.read_csv("/data/app/payments.csv")
sukses = payments[payments["status"] == "success"]
gabung = orders.merge(sukses, on="order_id")
print(gabung["shipping_fee"].sum())
`, solution: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
payments = pd.read_csv("/data/app/payments.csv")
sukses = payments[payments["status"] == "success"]
dibayar = orders[orders["order_id"].isin(sukses["order_id"])]
print(dibayar["shipping_fee"].sum())`, why: "Ada 227 pesanan yang punya dua pembayaran success. Merge menyalin pesanan itu dua kali, sehingga ongkirnya terjumlah dua kali (baris berlipat). <code>isin</code> hanya menyaring <code>orders</code>, jadi setiap pesanan dihitung sekali. Cara lain: merge dengan <code>sukses[[\"order_id\"]].drop_duplicates()</code>. SQL padanannya <code>where order_id in (select order_id from app.payments where status = 'success')</code>.", hint: "Satu pesanan bisa punya dua pembayaran. Pakai cara yang tidak menambah baris <code>orders</code>." },
    { id: "py-05-11", kind: "py", level: "wawancara", prompt: "Untuk setiap <code>brand</code>, cari 2 produk dengan omzet terbesar. Omzet sebuah produk = jumlah <code>qty * unit_price - discount</code> dari semua barisnya di <code>order_items</code>. Brand diambil dari <code>products</code>. Hasilnya DataFrame <code>hasil</code> dengan kolom <code>brand</code>, <code>product_id</code>, <code>omzet</code>, urut menurut brand (A–Z) lalu omzet (terbesar dulu). Cetak dengan <code>print(hasil.to_string(index=False))</code>.", start: "import pandas as pd\n\nitems = pd.read_csv(\"/data/app/order_items.csv\")\nproducts = pd.read_csv(\"/data/app/products.csv\")\n", solution: `import pandas as pd

items = pd.read_csv("/data/app/order_items.csv")
products = pd.read_csv("/data/app/products.csv")
items["line_total"] = items["qty"] * items["unit_price"] - items["discount"]
gabung = items.merge(products[["product_id", "brand"]], on="product_id", validate="many_to_one")
per_produk = gabung.groupby(["brand", "product_id"]).agg(omzet=("line_total", "sum")).reset_index()
teratas = per_produk.sort_values("omzet", ascending=False).groupby("brand").head(2)
hasil = teratas.sort_values(["brand", "omzet"], ascending=[True, False])
print(hasil.to_string(index=False))`, why: "Langkahnya: hitung omzet per (brand, produk), urutkan dari omzet terbesar, lalu <code>groupby(\"brand\").head(2)</code> mengambil 2 baris pertama setiap brand. Padanan SQL-nya <code>row_number() over (partition by brand order by omzet desc) &lt;= 2</code>. Hasilnya sama dengan query itu: misalnya Lumbung produk 137 (810.317.700) dan 71. Tidak ada omzet seri di dua posisi teratas setiap brand, jadi hasilnya pasti.", hint: "groupby dua kolom untuk omzet, urutkan, lalu <code>.groupby(\"brand\").head(2)</code>. Urutkan ulang untuk dicetak." },
    { id: "py-05-12", kind: "number", prompt: "Berapa pelanggan unik yang pernah membuat pesanan lewat kanal <code>ios</code>? Hitung dengan pandas.", answerPy: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
print(orders.loc[orders["channel"] == "ios", "customer_id"].nunique())`, why: "Saring baris ios, lalu <code>nunique()</code> pada <code>customer_id</code>: 1007. Sama dengan <code>select count(distinct customer_id) from app.orders where channel = 'ios'</code>.", hint: "<code>loc[mask, \"customer_id\"]</code> lalu <code>nunique()</code>." },
    { id: "py-05-13", kind: "choice", prompt: "Apa yang terjadi pada <code>orders.merge(payments, on=\"order_id\", validate=\"one_to_one\")</code> dengan data TokoKita?", options: ["Berhasil, 12007 baris", "Berhasil, 11715 baris", "Berhenti dengan error MergeError", "Baris kembar dibuang otomatis"], answer: 2, why: "<code>validate</code> memeriksa keunikan kunci sebelum merge. 227 pesanan punya dua pembayaran, jadi <code>order_id</code> di <code>payments</code> tidak unik dan merge dihentikan. Tanpa <code>validate</code>, merge berhasil dengan 11715 baris berlipat.", hint: "<code>one_to_one</code> menuntut kunci unik di kedua tabel." },
    { id: "py-05-14", kind: "py", prompt: "Ganti voucher kosong di <code>orders</code> dengan teks <code>TANPA VOUCHER</code>, lalu hitung jumlah pesanan per voucher dengan <code>value_counts()</code>. Cetak satu baris per voucher, format <code>kode jumlah</code>, urut dari yang terbanyak. Baris pertama <code>TANPA VOUCHER 9967</code>.", start: "import pandas as pd\n\norders = pd.read_csv(\"/data/app/orders.csv\")\n", solution: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
for kode, n in orders["voucher_code"].fillna("TANPA VOUCHER").value_counts().items():
    print(kode, n)`, why: "Tanpa <code>fillna</code>, <code>value_counts()</code> membuang NaN dan pesanan tanpa voucher tidak terhitung. <code>fillna</code> mirip <code>coalesce(voucher_code, 'TANPA VOUCHER')</code>. Hasilnya TANPA VOUCHER 9967, HEMAT10 1044, GRATISONGKIR 772, RAMADAN25 224.", hint: "<code>.fillna(\"TANPA VOUCHER\")</code> sebelum <code>.value_counts()</code>." },
    { id: "py-05-15", kind: "py", prompt: "Ambil pesanan pertama setiap pelanggan: urutkan <code>orders</code> menurut <code>order_ts</code> lalu <code>order_id</code>, kemudian buang <code>customer_id</code> kembar dengan <code>drop_duplicates</code>. Cetak jumlah barisnya (<code>1410</code>), lalu satu baris per kanal pesanan pertama itu, format <code>kanal jumlah</code>, urut dari yang terbanyak.", start: "import pandas as pd\n\norders = pd.read_csv(\"/data/app/orders.csv\")\n", solution: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
pertama = orders.sort_values(["order_ts", "order_id"]).drop_duplicates(subset="customer_id")
print(len(pertama))
for kanal, n in pertama["channel"].value_counts().items():
    print(kanal, n)`, why: "<code>drop_duplicates(subset=\"customer_id\")</code> menyimpan kemunculan pertama (bawaan <code>keep=\"first\"</code>). Karena data sudah diurutkan, yang tersimpan adalah pesanan paling awal. Hasilnya android 664, web 476, ios 270, sama dengan query <code>row_number() over (partition by customer_id order by order_ts, order_id) = 1</code>.", hint: "Urutkan dulu, baru <code>drop_duplicates(subset=...)</code>." },
    { id: "py-05-16", kind: "explain", level: "wawancara", prompt: "<code>orders.groupby(\"voucher_code\").size()</code> memberi 3 baris, sedangkan <code>select voucher_code, count(*) from app.orders group by voucher_code</code> memberi 4 baris. Jelaskan penyebabnya dan cara menyamakan hasilnya. Jelaskan juga kenapa <code>(orders[\"voucher_code\"] == np.nan).sum()</code> memberi 0.", model: "Sel voucher yang kosong dibaca pandas sebagai NaN. Secara bawaan <code>groupby</code> membuang kunci NaN (<code>dropna=True</code>), sedangkan GROUP BY di SQL membuat satu kelompok untuk NULL. Hasil SQL punya baris keempat untuk 9967 pesanan tanpa voucher. Untuk menyamakan, pakai <code>groupby(\"voucher_code\", dropna=False)</code>, atau ganti NaN dengan <code>fillna</code> dulu. <code>== np.nan</code> memberi 0 karena NaN tidak pernah sama dengan apa pun, termasuk dirinya sendiri, seperti <code>= NULL</code> di SQL. Nilai kosong dicari dengan <code>isna()</code>.", hint: "Apa yang dilakukan groupby pada kunci kosong secara bawaan? Dan apa hasil <code>np.nan == np.nan</code>?" },
    { id: "py-05-17", kind: "choice", prompt: "<code>df.info()</code> menulis 500 baris, dan kolom <code>email</code> punya Non-Null Count 480. Apa artinya?", options: ["Ada 20 email yang kosong", "Ada 20 email yang kembar", "Ada 480 email yang berbeda", "Ada 480 email yang sah"], answer: 0, why: "Non-Null Count menghitung sel terisi. 500 - 480 = 20 sel kosong. info() tidak memeriksa kembar atau benar tidaknya isi.", hint: "Non-null artinya tidak kosong." },
    { id: "py-05-18", kind: "py", prompt: "Dengan <code>query</code>, hitung pesanan berchannel <code>ios</code> yang ongkirnya lebih dari isi variabel <code>batas</code>. Cetak satu angka: <code>169</code>.", start: "import pandas as pd\n\norders = pd.read_csv(\"/data/app/orders.csv\")\nbatas = 20000\n", solution: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
batas = 20000
print(len(orders.query("channel == 'ios' and shipping_fee > @batas")))`, why: "Di dalam teks query, <code>and</code> boleh dipakai dan <code>@batas</code> mengambil variabel Python.", hint: "Teksnya memakai tanda kutip tunggal untuk <code>'ios'</code>, dan <code>@</code> untuk variabel." },
    { id: "py-05-19", kind: "choice", prompt: "Sesudah <code>b = a</code> lalu <code>b[\"x\"] = 0</code>, apa isi kolom <code>x</code> di <code>a</code>?", options: ["Tetap seperti semula", "Ikut menjadi 0", "Menjadi kosong (NaN)", "Kolomnya hilang"], answer: 1, why: "<code>=</code> tidak menyalin; a dan b menunjuk tabel yang sama. Pakai <code>b = a.copy()</code> kalau a harus utuh.", hint: "Apakah tanda sama dengan membuat salinan?" },
    { id: "py-05-20", kind: "py", prompt: "Dari <code>/data/app/products.csv</code>, ambil 3 produk termurah (urutkan menurut <code>list_price</code> lalu <code>product_id</code>), pilih <code>product_id</code> dan <code>list_price</code>, ganti namanya menjadi <code>id</code> dan <code>harga</code>, lalu cetak dengan <code>print(hasil.to_string(index=False))</code>.", start: "import pandas as pd\n\nproducts = pd.read_csv(\"/data/app/products.csv\")\n", solution: `import pandas as pd

products = pd.read_csv("/data/app/products.csv")
murah = products.sort_values(["list_price", "product_id"]).head(3)
hasil = murah[["product_id", "list_price"]].rename(columns={"product_id": "id", "list_price": "harga"})
print(hasil.to_string(index=False))`, why: "Urutan naik adalah bawaan, <code>product_id</code> menjadi penentu kalau harganya seri, dan <code>rename</code> mengembalikan tabel baru.", hint: "<code>sort_values([...]).head(3)</code>, pilih dua kolom, lalu <code>rename(columns={...})</code>." },
    { id: "py-05-21", kind: "py", prompt: "Hitung jumlah pesanan per gabungan <code>channel</code> dan <code>status</code>, hanya untuk status <code>cancelled</code>. Hasilnya kolom <code>channel</code>, <code>status</code>, <code>jumlah</code>. Cetak dengan <code>print(hasil.to_string(index=False))</code>.", start: "import pandas as pd\n\norders = pd.read_csv(\"/data/app/orders.csv\")\n", solution: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
batal = orders[orders["status"] == "cancelled"]
hasil = batal.groupby(["channel", "status"]).size().reset_index(name="jumlah")
print(hasil.to_string(index=False))`, why: "Saring dulu, kelompokkan dengan list dua kunci, lalu <code>reset_index(name=\"jumlah\")</code>. Android 346 dan ios 144 sama dengan hitungan SQL.", hint: "<code>groupby([...]).size().reset_index(name=...)</code>." },
    { id: "py-05-22", kind: "choice", prompt: "Setiap pesanan punya satu pelanggan, dan satu pelanggan bisa punya banyak pesanan. Untuk <code>orders.merge(customers, on=\"customer_id\")</code>, nilai <code>validate</code> mana yang sesuai?", options: ["one_to_one", "one_to_many", "many_to_one", "many_to_many"], answer: 2, why: "Kiri (pesanan) berulang, kanan (pelanggan) unik. one_to_one akan gagal; many_to_many tidak memeriksa apa pun.", hint: "Sebut sisi kiri dulu, lalu kanan." },
    { id: "py-05-23", kind: "py", prompt: "Kode awal menumpuk dua tabel, tetapi nama kolomnya beda. Samakan <code>ID</code> menjadi <code>order_id</code>, tumpuk dengan <code>concat</code> dan <code>ignore_index=True</code>, buang baris yang sama persis, lalu cetak <code>print(hasil.to_string(index=False))</code>.", start: "import pandas as pd\n\na = pd.DataFrame({\"order_id\": [104487, 104488], \"amount\": [123800, 323500]})\nb = pd.DataFrame({\"ID\": [104488, 104489], \"amount\": [323500, 181900]})\n", solution: `import pandas as pd

a = pd.DataFrame({"order_id": [104487, 104488], "amount": [123800, 323500]})
b = pd.DataFrame({"ID": [104488, 104489], "amount": [323500, 181900]})
b = b.rename(columns={"ID": "order_id"})
hasil = pd.concat([a, b], ignore_index=True).drop_duplicates()
print(hasil.to_string(index=False))`, why: "Tanpa rename ada dua kolom kunci yang setengah kosong. concat tidak membuang kembaran, jadi drop_duplicates disambung sesudahnya.", hint: "Tiga langkah: <code>rename</code>, <code>pd.concat</code>, <code>drop_duplicates</code>." },
    { id: "py-05-24", kind: "py", prompt: "Kode ini berhenti dengan <code>KeyError</code>. Perbaiki supaya mencetak jumlah pesanan android: <code>5426</code>.", start: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
print((orders["Channel"] == "android").sum())
`, solution: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
print((orders["channel"] == "android").sum())`, why: "Nama kolom dibedakan huruf besar dan kecilnya. <code>list(orders.columns)</code> menunjukkan nama aslinya.", hint: "Baris terakhir pesan error menyebut nama yang dicari." },
    { id: "py-05-25", kind: "py", prompt: "<code>dicari</code> berisi nomor pesanan sebagai teks. Hitung berapa yang ada di <code>orders</code>. Cetak satu angka: <code>2</code>.", start: "import pandas as pd\n\norders = pd.read_csv(\"/data/app/orders.csv\")\ndicari = pd.Series([\"104487\", \"104494\", \"999999\"])\n", solution: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
dicari = pd.Series(["104487", "104494", "999999"])
print(dicari.astype("int64").isin(orders["order_id"]).sum())`, why: "Teks tidak pernah sama dengan angka, jadi ubah dulu jenisnya dengan <code>astype</code>. <code>pd.Series([...])</code> membuat satu kolom dari list.", hint: "<code>.astype(\"int64\")</code> sebelum <code>isin</code>." },
    { id: "py-05-26", kind: "number", prompt: "Berapa pelanggan berbeda yang punya minimal satu pesanan tanpa pembayaran? Gabungkan <code>orders</code> dengan <code>payments</code> memakai <code>how=\"left_anti\"</code>, lalu hitung <code>customer_id</code> yang berbeda.", answerPy: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
payments = pd.read_csv("/data/app/payments.csv")
belum = orders.merge(payments[["order_id"]], on="order_id", how="left_anti")
print(belum["customer_id"].nunique())`, why: "<code>left_anti</code> menyisakan 519 pesanan tanpa pembayaran, lalu <code>nunique</code> menghitung pelanggannya satu kali masing-masing.", hint: "Ada 519 pesanan tanpa pembayaran, tetapi satu pelanggan bisa punya lebih dari satu." },
  ];
