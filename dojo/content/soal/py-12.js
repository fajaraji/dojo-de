// Soal bab py-12. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
const SIAP = `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
items = pd.read_csv("/data/app/order_items.csv")
items["nilai"] = items["qty"] * items["unit_price"] - items["discount"]
per_pesanan = items.groupby("order_id", as_index=False)["nilai"].sum()
pesanan = orders.merge(per_pesanan, on="order_id")
sabtu = pesanan[pesanan["order_id"].between(104487, 104494)]
`;

export const drills = [
  { id: "py-12-01", kind: "py", prompt: "Untuk delapan pesanan di <code>sabtu</code>, cetak list <code>order_id</code> yang <code>nilai</code>-nya <b>di atas rata-rata channelnya sendiri</b>. Pakai <code>transform</code>. Cetak dengan <code>print(hasil.tolist())</code>.", start: SIAP, solution: `${SIAP}
rata = sabtu.groupby("channel")["nilai"].transform("mean")
hasil = sabtu.loc[sabtu["nilai"] > rata, "order_id"]
print(hasil.tolist())`, why: "Rata-rata android 142200, web 350025, ios 1234500. Yang lebih besar: 104489, 104492, dan 104493. Pesanan ios tunggal sama dengan rata-ratanya, jadi tidak ikut.", hint: "<code>transform(\"mean\")</code> sejajar dengan baris asal." },
  { id: "py-12-02", kind: "match", prompt: "Pasangkan kebutuhan dengan <code>method</code> di <code>rank</code>.",
    rows: ["Nomor urut unik untuk setiap baris", "Seri berbagi nomor, nomor berikutnya melompat", "Seri berbagi nomor, tanpa lompatan", "Seri mendapat rata-rata posisinya"],
    choices: ["first", "min", "dense", "average"], answer: [0, 1, 2, 3],
    why: "first = ROW_NUMBER, min = RANK, dense = DENSE_RANK, average adalah bawaan pandas.", hint: "Bayangkan tiga nilai kembar." },
  { id: "py-12-03", kind: "number", prompt: "Di seluruh tabel <code>pesanan</code>, beri peringkat <code>shipping_fee</code> dari yang terbesar dengan <code>method=\"dense\"</code>. Berapa nomor peringkat paling besar yang keluar (artinya: berapa nilai ongkir yang berbeda)?",
    answerPy: `${SIAP}
print(int(pesanan["shipping_fee"].rank(method="dense", ascending=False).max()))`, why: "Peringkat dense terbesar sama dengan banyaknya nilai berbeda, sama dengan <code>select count(distinct shipping_fee) from app.orders</code>.", hint: "<code>rank(...).max()</code>" },
  { id: "py-12-04", kind: "py", prompt: "Cetak <code>order_id</code> pesanan bernilai terbesar di setiap <code>status</code> pada <code>sabtu</code>, sebagai list, urut menurut nama status (cancelled, completed, returned). Pakai <code>idxmax</code>.", start: SIAP, solution: `${SIAP}
label = sabtu.groupby("status")["nilai"].idxmax()
print(sabtu.loc[label, "order_id"].tolist())`, why: "<code>groupby</code> mengurutkan kuncinya, <code>idxmax</code> memberi label baris, dan <code>loc</code> mengambil nomor pesanannya: 104492, 104490, 104488.", hint: "Label dari idxmax dipakai di <code>loc</code>." },
  { id: "py-12-05", kind: "py", prompt: "Urutkan <code>sabtu</code> menurut <code>order_ts</code>. Cetak <code>order_id</code> pertama yang membuat total berjalan <code>nilai</code> mencapai <b>2 juta atau lebih</b>.", start: SIAP, solution: `${SIAP}
t = sabtu.sort_values("order_ts")
lewat = t[t["nilai"].cumsum() >= 2000000]
print(lewat["order_id"].iloc[0])`, why: "Total berjalannya 1968400 sesudah 104491 dan 2116300 sesudah 104492, jadi jawabannya 104492.", hint: "Saring dengan <code>cumsum() &gt;= ...</code>, lalu ambil yang pertama." },
  { id: "py-12-06", kind: "choice", prompt: "Deret <code>[100, 120, 90]</code>. Apa isi elemen terakhir <code>pct_change()</code>?", options: ["-0.25", "-30", "0.75", "-0.33"], answer: 0, why: "(90 - 120) / 120 = -0,25. pandas memberi pecahan, bukan persen.", hint: "Selisih dibagi nilai <b>sebelumnya</b>." },
  { id: "py-12-07", kind: "number", prompt: "Hitung omzet (<code>nilai</code>, semua status) per tanggal untuk seluruh bulan September 2025, lalu cari <b>kenaikan terbesar</b> dari satu tanggal ke tanggal berikutnya dengan <code>diff()</code>. Berapa rupiah?",
    answerPy: `${SIAP}
s = pesanan[pesanan["order_ts"].str.startswith("2025-09")]
harian = s.groupby(s["order_ts"].str[:10])["nilai"].sum()
print(int(harian.diff().max()))`, why: "Kelompokkan per 10 huruf pertama <code>order_ts</code> (tanggal), <code>diff()</code>, lalu <code>max()</code>. September 2025 punya penjualan setiap hari, jadi baris sebelumnya memang hari sebelumnya.", hint: "<code>str[:10]</code> memberi tanggal." },
  { id: "py-12-08", kind: "multi", prompt: "Mana yang benar tentang jendela di pandas? Pilih semua yang benar.", options: ["rolling(7) kosong sampai ada tujuh nilai", "rolling(\"7D\") menghitung menurut tanggal, bukan jumlah baris", "expanding().sum() sama isinya dengan cumsum()", "rolling mengurutkan data menurut tanggal sendiri"], answer: [0, 1, 2], why: "rolling tidak mengurutkan apa pun. Untuk jendela waktu, index harus sudah terurut.", hint: "Salah satu pernyataan menganggap pandas mengurutkan." },
  { id: "py-12-09", kind: "py", prompt: "Dari <code>pesanan</code>, buat <code>pivot_table</code> jumlah <code>nilai</code> dengan baris <code>channel</code> dan kolom <code>status</code>. Cetak hanya kolom <code>returned</code>: <code>print(tabel[\"returned\"])</code>.", start: SIAP, solution: `${SIAP}
tabel = pesanan.pivot_table(index="channel", columns="status", values="nilai", aggfunc="sum", fill_value=0)
print(tabel["returned"])`, why: "<code>aggfunc=\"sum\"</code> wajib ditulis, karena bawaannya rata-rata.", hint: "index, columns, values, aggfunc." },
  { id: "py-12-10", kind: "choice", prompt: "Kapan <code>pivot</code> berhenti dengan <code>ValueError</code>?", options: ["Ada pasangan baris dan kolom yang muncul dua kali", "Ada sel hasil yang tidak punya data", "Kolom nilainya berisi angka desimal", "Jumlah kolom hasil lebih dari sepuluh"], answer: 0, why: "Sel tanpa data menjadi NaN tanpa error. Pasangan kembar yang membuatnya gagal.", hint: "pivot tidak menghitung apa pun." },
  { id: "py-12-11", kind: "py", prompt: "Lebur tabel target ini menjadi kolom <code>bulan</code>, <code>channel</code>, <code>target</code>, lalu cetak dengan <code>print(panjang.to_string(index=False))</code>.", start: `import pandas as pd

lebar = pd.DataFrame({"bulan": ["2025-11", "2025-12"], "android": [120, 150], "web": [80, 90]})
`, solution: `import pandas as pd

lebar = pd.DataFrame({"bulan": ["2025-11", "2025-12"], "android": [120, 150], "web": [80, 90]})
panjang = lebar.melt(id_vars="bulan", var_name="channel", value_name="target")
print(panjang.to_string(index=False))`, why: "<code>id_vars</code> tetap, nama kolom lain masuk <code>channel</code>, isinya masuk <code>target</code>.", hint: "<code>melt</code> dengan <code>var_name</code> dan <code>value_name</code>." },
  { id: "py-12-12", kind: "yesno", prompt: "<code>h</code> adalah hasil <code>groupby([\"channel\", \"status\"])[\"nilai\"].sum()</code>. Nilai tiap pernyataan.", statements: ["h.unstack() menjadikan status sebagai kolom", "h.reset_index() memberi tiga kolom biasa", "h.loc[\"web\"] memberi total web berupa satu angka"], answer: [true, true, false], why: "<code>h.loc[\"web\"]</code> memberi Series berisi satu baris per status. Untuk satu angka, jumlahkan.", hint: "unstack menaikkan tingkat paling dalam." },
  { id: "py-12-13", kind: "number", prompt: "Dengan <code>pd.crosstab</code> dan <code>normalize=\"index\"</code>, berapa <b>persen</b> pesanan channel <code>ios</code> yang berstatus <code>cancelled</code>? Bulatkan satu desimal.",
    answerPy: `${SIAP}
t = pd.crosstab(pesanan["channel"], pesanan["status"], normalize="index") * 100
print(round(float(t.loc["ios", "cancelled"]), 1))`, why: "normalize=\"index\" membagi setiap baris dengan total barisnya.", hint: "<code>t.loc[\"ios\", \"cancelled\"]</code>" },
  { id: "py-12-14", kind: "py", prompt: "Kelompokkan <code>shipping_fee</code> seluruh <code>pesanan</code> dengan <code>cut</code>: 0 (tepat) sampai 10000 = <code>murah</code>, di atas 10000 = <code>mahal</code>. Cetak <code>print(kelas.value_counts(sort=False))</code>.", start: SIAP, solution: `${SIAP}
kelas = pd.cut(pesanan["shipping_fee"], [0, 10000, float("inf")], labels=["murah", "mahal"], include_lowest=True)
print(kelas.value_counts(sort=False))`, why: "Tanpa <code>include_lowest=True</code>, ongkir 0 menjadi NaN dan hilang dari hitungan.", hint: "Perhatikan batas paling kiri." },
  { id: "py-12-15", kind: "number", prompt: "Batasi <code>nilai</code> semua pesanan di persentil ke-95 (<code>clip</code> dengan hasil <code>quantile(0.95)</code>). Berapa rata-rata sesudahnya? Bulatkan ke rupiah.",
    answerPy: `${SIAP}
v = pesanan["nilai"]
print(round(float(v.clip(upper=v.quantile(0.95)).mean())))`, why: "quantile memberi batas, clip memangkas nilai di atasnya tanpa membuang baris.", hint: "<code>v.clip(upper=v.quantile(0.95))</code>" },
  { id: "py-12-16", kind: "py", prompt: "Petakan <code>status</code> seluruh <code>pesanan</code> dengan <code>map</code> dan dict <code>{\"completed\": \"ok\", \"cancelled\": \"batal\"}</code>. Cetak berapa baris yang menjadi kosong.", start: SIAP, solution: `${SIAP}
baru = pesanan["status"].map({"completed": "ok", "cancelled": "batal"})
print(baru.isna().sum())`, why: "Returned, processing, dan shipped tidak ada di dict: 319 + 13 + 49 = 381 baris.", hint: "<code>isna().sum()</code>" },
  { id: "py-12-17", kind: "choice", prompt: "Kenapa <code>a + b</code> jauh lebih cepat daripada <code>df.apply(..., axis=1)</code>?", options: ["Satu operasi untuk seluruh kolom, tanpa memanggil Python per baris", "apply menyalin berkas CSV dari disk setiap baris", "Operasi kolom hanya menghitung sebagian baris", "apply selalu mengurutkan tabel sebelum bekerja"], answer: 0, why: "Biaya apply datang dari membuat objek per baris dan memanggil fungsi Python berulang kali.", hint: "Bandingkan berapa kali Python dipanggil." },
  { id: "py-12-18", kind: "order", level: "wawancara", prompt: "Susun rangkaian untuk laporan \"omzet pesanan selesai per channel, terbesar dulu\".", options: ["query(\"status == 'completed'\")", "groupby(\"channel\", as_index=False).agg(omzet=(\"nilai\", \"sum\"))", "sort_values(\"omzet\", ascending=False)", "dropna pada seluruh kolom voucher_code"], answer: [0, 1, 2], why: "Saring dulu, ringkas, lalu urutkan. Membuang baris tanpa voucher akan menghilangkan sebagian besar pesanan.", hint: "Satu langkah tidak diperlukan." },
  { id: "py-12-19", kind: "multi", prompt: "Di pandas 3.0, mana yang mengubah isi <code>df</code>? Pilih semua yang benar.", options: ["df.loc[df[\"a\"] > 0, \"b\"] = 1", "df[\"b\"] = df[\"b\"].fillna(0)", "df[df[\"a\"] > 0][\"b\"] = 1", "s = df[\"b\"]; s.iloc[0] = 9"], answer: [0, 1], why: "Dua yang lain mengubah salinan.", hint: "Ubah lewat nama tabel, satu langkah." },
  { id: "py-12-20", kind: "py", prompt: "Ratakan data ini menjadi satu baris per barang dengan kolom <code>sku</code>, <code>qty</code>, <code>order_id</code>, lalu cetak <code>print(hasil.to_string(index=False))</code>.", start: `import pandas as pd

data = [{"order_id": 1, "items": [{"sku": "A", "qty": 2}, {"sku": "B", "qty": 1}]},
        {"order_id": 2, "items": [{"sku": "A", "qty": 5}]}]
`, solution: `import pandas as pd

data = [{"order_id": 1, "items": [{"sku": "A", "qty": 2}, {"sku": "B", "qty": 1}]},
        {"order_id": 2, "items": [{"sku": "A", "qty": 5}]}]
hasil = pd.json_normalize(data, record_path="items", meta=["order_id"])
print(hasil.to_string(index=False))`, why: "<code>record_path</code> menunjuk list yang dijadikan baris, <code>meta</code> membawa nomor pesanannya.", hint: "<code>pd.json_normalize</code> dengan <code>record_path</code> dan <code>meta</code>." },
  { id: "py-12-21", kind: "choice", prompt: "Harga berlaku mulai 1 Mei (10000) dan 1 Juni (12000). Dengan <code>merge_asof</code> bawaan, harga apa yang didapat pesanan 1 Juni pukul 00.00 dan 31 Mei?", options: ["12000 dan 10000", "10000 dan 10000", "12000 dan 12000", "kosong dan 10000"], answer: 0, why: "Arah bawaan backward dan tanggal yang sama persis ikut (allow_exact_matches=True).", hint: "Yang terakhir sebelum atau sama." },
  { id: "py-12-22", kind: "explain", level: "wawancara", prompt: "Pewawancara: <i>\"Your pandas job reports monthly sales that don't match the finance figures. How do you investigate?\"</i> (Artinya: Job pandas-mu melaporkan penjualan bulanan yang tidak cocok dengan angka tim keuangan. Bagaimana kamu menyelidikinya?)", model: "Pastikan dulu definisinya sama: tanggal apa (tanggal pesan atau tanggal bayar), status apa, termasuk ongkir atau tidak. Hitung ulang dengan definisi keuangan, lalu cocokkan per bulan dengan merge how=\"outer\", indicator=True, dan validate=\"one_to_one\". Lihat bulan yang left_only atau right_only dan yang selisihnya bukan nol. Untuk satu bulan yang beda, turun ke tingkat pesanan atau pembayaran dengan cara yang sama, dan cek baris berlipat sesudah merge (validate), NaN yang dibuang groupby, serta baris di batas bulan.", hint: "Definisi, cocokkan per kunci, lalu turun ke baris." },
  { id: "py-12-23", kind: "explain", level: "wawancara", prompt: "Pewawancara: <i>\"A teammate uses apply with axis=1 everywhere. The job got slow as data grew. What would you change?\"</i> (Artinya: Seorang rekan memakai apply dengan axis=1 di mana-mana. Job-nya melambat saat data bertambah. Apa yang kamu ubah?)", model: "Ukur dulu untuk memastikan apply memang bagian yang lambat. Ganti dengan operasi kolom: aritmetika antar kolom, np.where atau np.select untuk syarat, cut untuk rentang, .str dan .dt untuk teks dan tanggal, map(dict) untuk padanan, merge untuk mencari nilai di tabel lain, transform untuk angka per kelompok. Buktikan hasilnya sama dengan equals pada sampel. apply disisakan untuk aturan yang tidak punya bentuk kolom.", hint: "Sebutkan padanan untuk setiap jenis pekerjaan." },
  { id: "py-12-24", kind: "py", level: "wawancara", prompt: "Untuk pesanan selesai bulan September dan Oktober 2025, hitung omzet per <code>channel</code> per bulan, lalu cetak persen perubahan Oktober terhadap September untuk setiap channel (1 desimal): <code>print(persen.round(1))</code>, dengan <code>persen</code> berupa Series berindex channel.", start: SIAP, solution: `${SIAP}
s = pesanan[(pesanan["status"] == "completed") & (pesanan["order_ts"] >= "2025-09-01")]
lebar = s.pivot_table(index="channel", columns=s["order_ts"].str[:7], values="nilai", aggfunc="sum")
persen = (lebar["2025-10"] / lebar["2025-09"] - 1) * 100
persen.name = None
persen.index.name = "channel"
print(persen.round(1))`, why: "Ubah ke bentuk lebar, lalu bagi dua kolom. <code>pct_change</code> per kelompok juga bisa. android turun 13,3, ios naik 9,2, web turun 5,0.", hint: "Satu kolom per bulan memudahkan pembagian." },
  { id: "py-12-25", kind: "py", level: "wawancara", prompt: "Dari <code>/data/app/orders.csv</code>, ambil pesanan <b>pertama</b> setiap channel (<code>order_ts</code> paling awal, kalau sama ambil <code>order_id</code> terkecil). Cetak kolom <code>channel</code> dan <code>order_id</code>, urut channel, dengan <code>to_string(index=False)</code>.", start: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
`, solution: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
pertama = orders.sort_values(["order_ts", "order_id"]).drop_duplicates("channel")
print(pertama.sort_values("channel")[["channel", "order_id"]].to_string(index=False))`, why: "Urutkan dulu, lalu sisakan baris pertama tiap channel. Padanan SQL-nya row_number() = 1.", hint: "<code>sort_values</code> lalu <code>drop_duplicates</code>." },
  { id: "py-12-26", kind: "choice", level: "wawancara", prompt: "Nilai <code>[100, 90, 90, 80]</code> diberi peringkat dengan <code>rank(method=\"dense\", ascending=False)</code>. Berapa peringkat nilai 80?", options: ["3", "4", "2", "3,5"], answer: 0, why: "dense tidak meloncati nomor sesudah nilai kembar: 1, 2, 2, 3.", hint: "Bandingkan dengan DENSE_RANK di SQL." },
];
