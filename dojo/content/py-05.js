// Bab 5 Python: pandas 1. DataFrame dan Series, membaca CSV, memilih kolom, filter baris, loc/iloc, kolom baru,
// urutan, groupby + agg, NaN, merge (validate, indicator), baris berlipat, drop_duplicates.
// Fakta tentang pandas dicek di dokumentasi resmi pandas 3.0 (pandas.pydata.org/pandas-docs/version/3.0/), NumPy di
// numpy.org/doc/2.4, dan Python di docs.python.org/3.14. Daftar klaim dan URL: docs/riset/2026-11-27-sumber-py-05.md.
// Kasus: hitungan SQL untuk delapan pesanan Sabtu, 21 September 2024 (104487–104494) dikerjakan ulang dengan pandas.
import { drills } from "./soal/py-05.js";

const SABTU = `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
sabtu = orders[orders["order_id"].between(104487, 104494)]
`;

export default {
  id: "py-05",
  part: "python",
  title: "pandas 1: DataFrame, filter, kelompok, gabung",
  topik: "read_csv, info, filter, query, loc, iloc, copy, sort_values, groupby, agg, isna, fillna, merge, concat, KeyError",
  lead: "Data engineer senior memintamu mengulang hitungan hari Sabtu yang dulu kamu kerjakan dengan SQL, kali ini dari berkas CSV dengan Python. Di bab ini kamu membaca, menyaring, mengelompokkan, dan menggabung tabel dengan pandas, lalu mencocokkan setiap angka dengan jawaban SQL-nya.",
  minutes: 150,
  goals: [
    "Membaca CSV menjadi DataFrame dengan <code>pd.read_csv</code>, lalu memeriksa ukuran, nama kolom, dan tipe kolomnya.",
    "Memilih kolom dan menyaring baris dengan syarat (<code>&amp;</code>, <code>|</code>, <code>~</code>, <code>isin</code>, <code>between</code>), serta memakai <code>loc</code> dan <code>iloc</code>.",
    "Menulis syarat panjang dengan <code>query</code>, dan tahu kapan perlu <code>copy()</code>.",
    "Menumpuk tabel dengan <code>pd.concat</code> dan menemukan sebab <code>KeyError</code> atau jenis yang tidak cocok.",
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
    { term: "label baris", def: "Nama atau nomor setiap baris DataFrame (index). Tidak ikut dinomori ulang saat baris disaring." },
    { term: "copy-on-write", def: "Aturan pandas 3: hasil pemilihan baris atau kolom selalu berperilaku sebagai salinan, sehingga mengubahnya tidak mengubah tabel asal." },
    { term: "anti-join", def: "Mengambil baris satu tabel yang tidak punya pasangan di tabel lain, padanan NOT EXISTS di SQL." },
  ],
  introduces: ["py:import pandas","py:import numpy"],
  sections: [
    {
      title: "Bisakah pesanan dibuka tanpa database?",
      isi: [
        `<p>Data engineer senior mengirim pesan: "Skrip laporan kita nanti membaca berkas CSV, bukan database. Coba ulang angka Sabtu kemarin dari berkasnya." Di bab sebelumnya kamu membaca CSV baris demi baris dengan modul <code>csv</code> dan menjumlah sendiri dengan dict. Ada alat yang lebih ringkas.</p>
<p><b>pandas</b> adalah pustaka pihak ketiga untuk data berbentuk tabel. Kebiasaan yang dipakai dokumentasinya: <code>import pandas as pd</code>. Lalu <code>pd.read_csv()</code> membaca satu berkas sekaligus.</p>`,
        { lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
print(orders.shape)
print(list(orders.columns))
print(orders[["order_id", "channel", "status", "shipping_fee"]].head(3))`, note: "<code>shape</code> berisi (jumlah baris, jumlah kolom): 12007 pesanan dan 9 kolom. <code>head(3)</code> mengambil 3 baris pertama, seperti LIMIT 3. Tanpa angka, <code>head()</code> mengambil 5. Angka 0, 1, 2 di kiri adalah label baris." },
        `<p>Hasil <code>read_csv</code> disebut <b>DataFrame</b>: tabel dengan baris dan kolom berlabel, dan setiap kolom boleh beda jenis. Label barisnya disebut <i>index</i>. Ini bukan index database: di pandas ia hanya nama atau nomor baris, dan kalau tidak ditentukan isinya 0, 1, 2, dan seterusnya.</p>
<p>Satu kolom dari DataFrame disebut <b>Series</b>, deretan nilai dengan label yang sama. <code>orders["status"]</code> memberi Series. <code>orders[["status"]]</code>, dengan list nama kolom di dalam kurung siku, memberi DataFrame, walaupun isinya satu kolom. Series punya metode hitung seperti <code>.sum()</code>, <code>.mean()</code> (rata-rata), <code>.min()</code>, <code>.max()</code>, dan <code>.count()</code> (jumlah nilai yang tidak kosong).</p>
<h3>Periksa tipe kolomnya</h3>
<p>Jenis isi setiap kolom disebut <b>dtype</b>. <code>read_csv</code> menebaknya dari isi berkas.</p>`,
        { lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
print(orders.dtypes)
customers = pd.read_csv("/data/app/customers.csv")
print(customers["phone"].head(3).tolist())
print(customers["phone"].isna().sum())`, note: "<code>int64</code> bilangan bulat, <code>float64</code> angka desimal, <code>str</code> teks. <code>.tolist()</code> mengubah Series menjadi list biasa." },
        `<p>Dua hal janggal. Pertama, <code>handled_by</code> (nomor karyawan) bertipe <code>float64</code>. Sel CSV yang kosong dibaca sebagai <b>NaN</b>, penanda "kosong" di pandas, dan kolom bilangan bulat yang punya NaN berubah menjadi desimal. Kedua, telepon pelanggan 1 di database tertulis <code>087883032573</code>, di sini menjadi <code>87883032573.0</code>. Isinya hanya angka (dan 65 sel kosong), jadi pandas menganggapnya angka dan 0 di depan hilang. Biasakan memeriksa dtype setiap selesai membaca berkas.</p>
<details class="lanjut"><summary>Alat periksa lain</summary><p><code>orders.info()</code> mencetak jumlah baris, dtype, dan jumlah nilai tidak kosong per kolom. <code>orders.describe()</code> menghitung statistik kolom angka: jumlah, rata-rata, ukuran sebaran (simpangan baku), minimum, kuartil (batas seperempat, setengah, tiga perempat data yang diurutkan), dan maksimum. Kolom teks tidak ikut secara bawaan.</p>
<p>Di pandas 3.0, tipe teks bernama <code>str</code>. Versi sebelumnya memakai <code>object</code>, jadi kode lama yang memeriksa <code>dtype == object</code> tidak cocok lagi. Kalau tabelnya lebih dari 60 baris atau lebar, <code>print(df)</code> memotongnya dengan "...". <code>print(df.to_string(index=False))</code> mencetak teks tanpa label baris, dan di mesin Dojo mencetak semua baris.</p></details>`,
      ],
      cek: {
        q: "Berkas pemasok punya kolom kode barang seperti <code>00125</code>, semuanya angka. Setelah <code>read_csv</code> biasa, apa yang patut kamu curigai?",
        opsi: [
          { t: "Kodenya terbaca sebagai angka, sehingga nol depan hilang", benar: true, kenapa: "Ini kejadian yang sama dengan nomor telepon tadi. Cek dtype-nya sebelum memakai kolom itu." },
          { t: "Kodenya terbaca sebagai teks, sehingga tidak bisa diurutkan", kenapa: "Kalau isinya hanya angka, pandas menebaknya sebagai angka, dan teks pun tetap bisa diurutkan." },
          { t: "Berkasnya ditolak karena ada angka yang diawali nol", kenapa: "Tidak ada penolakan. Berkas terbaca tanpa peringatan, dan itu yang membuatnya berbahaya." },
        ],
      },
      latihan: ["py-05-03", "py-05-01"],
    },
    {
      title: "Seberapa lengkap isi berkasnya?",
      topik: "info, describe, head, tail, unique",
      isi: [
        `<p>Sebelum mengirim angka apa pun, data engineer senior bertanya: "Berapa baris yang kolom vouchernya kosong? Ongkir paling mahal berapa?" Kamu tidak perlu menggulir 12007 baris. <code>info()</code> meringkas setiap kolom: berapa sel yang terisi (<code>Non-Null Count</code>) dan jenisnya (<code>Dtype</code>).</p>`,
        { lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
orders.info()`, note: "<code>voucher_code</code> hanya terisi 2040 dari 12007 baris, jadi 9967 pesanan tanpa voucher, sama dengan <code>count(*) filter (where voucher_code is null)</code> di SQL. <code>handled_by</code> terisi 1418. <code>info()</code> mencetak sendiri, tanpa <code>print</code>." },
        `<p><code>describe()</code> menghitung statistik setiap kolom angka: <code>count</code> (sel terisi), <code>mean</code> (rata-rata), <code>std</code> (simpangan baku, ukuran seberapa jauh nilai menyebar), <code>min</code>, <code>25%</code>, <code>50%</code>, <code>75%</code>, dan <code>max</code>. Angka <code>50%</code> adalah nilai tengah: separuh baris ada di bawahnya. Kolom teks tidak ikut secara bawaan.</p>`,
        { lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
print(orders[["shipping_fee", "handled_by"]].describe())`, note: "Ongkir terbesar 35000, nilai tengahnya 12000. Angka seperti <code>min</code> negatif atau <code>max</code> yang tidak masuk akal biasanya ketahuan di sini." },
        `<h3>Memilih kolom</h3>
<p>Satu nama di dalam kurung siku, <code>orders["status"]</code>, memberi Series. List nama, <code>orders[["order_id", "status"]]</code>, memberi DataFrame, padanan <code>SELECT order_id, status</code>. Bedanya terasa saat kamu memanggil metode: Series punya <code>.sum()</code>, <code>.max()</code>, <code>.unique()</code> (daftar nilai yang berbeda), dan lain-lain.</p>`,
        { lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
print(type(orders["status"]).__name__, type(orders[["status"]]).__name__)
print(orders["status"].unique().tolist())
print(orders["shipping_fee"].sum(), orders["shipping_fee"].max())
print(orders[["order_id", "status"]].tail(3).to_string(index=False))`, note: "Ada lima status. Total ongkir 151132000, sama dengan <code>select sum(shipping_fee) from app.orders</code>. <code>tail(3)</code> mengambil 3 baris terakhir, kebalikan <code>head(3)</code>." },
      ],
      cek: {
        q: "<code>info()</code> menunjukkan sebuah kolom tanggal kirim terisi 300 dari 1000 baris. Apa arti 300 itu?",
        opsi: [
          { t: "Ada 700 sel kosong di kolom itu", benar: true, kenapa: "Non-Null Count menghitung sel yang berisi. Sisanya dari jumlah baris adalah yang kosong." },
          { t: "Ada 300 tanggal yang berbeda", kenapa: "Itu hasil nunique. info() menghitung sel terisi, termasuk nilai yang berulang." },
          { t: "Berkasnya baru terbaca 300 baris", kenapa: "Jumlah baris berkas tertulis terpisah di bagian atas keluaran info()." },
        ],
      },
      latihan: ["py-05-17"],
    },
    {
      title: "Mana delapan pesanan hari Sabtu?",
      isi: [
        `<p>Dua belas ribu baris terlalu banyak untuk dicek dengan tangan. Yang kamu perlukan hanya nomor 104487 sampai 104494. Di SQL itu satu WHERE. Bandingkan:</p>`,
        { judul: "Syarat yang sama, dua cara", banding: [
          { nama: "SQL", sql: `select order_id, channel, status, shipping_fee
from app.orders
where order_id between 104487 and 104494
order by order_id`, t: "<p>WHERE memilih baris, SELECT memilih kolom.</p>" },
          { nama: "pandas", lang: "py", code: `${SABTU}
kolom = ["order_id", "channel", "status", "shipping_fee"]
print(sabtu[kolom].to_string(index=False))`, t: "<p><code>between</code> menghasilkan syarat, <code>orders[syarat]</code> mengambil barisnya.</p>" },
        ] },
        `<p><code>orders["order_id"].between(104487, 104494)</code> tidak memberi satu True atau False. Ia memberi satu Series berisi True/False untuk <b>setiap</b> baris. Series seperti ini disebut <b>mask boolean</b>, dan <code>orders[mask]</code> mengambil baris yang True. Kedua batas <code>between</code> ikut, sama dengan BETWEEN. Untuk daftar nilai ada <code>.isin([...])</code>, padanan IN.</p>
<p>Syarat digabung dengan <code>&amp;</code> (dan), <code>|</code> (atau), <code>~</code> (bukan), dan setiap syarat <b>wajib</b> dikurung.</p>`,
        { lang: "py", code: `${SABTU}
web_selesai = sabtu[(sabtu["channel"] == "web") & (sabtu["status"] == "completed")]
print(web_selesai["order_id"].tolist())
print(sabtu["status"].isin(["cancelled", "returned"]).sum())
print((~(sabtu["status"] == "completed")).sum())`, note: "Web yang selesai: 104491 dan 104493. Batal atau retur: 3 pesanan. <code>.sum()</code> pada mask menghitung True, karena True dihitung 1." },
        `<p>Kalau kamu menulis <code>and</code> seperti di Python biasa:</p>`,
        { lang: "py", code: `${SABTU}
print(sabtu[(sabtu["channel"] == "web") and (sabtu["status"] == "completed")])`, galat: "ValueError" },
        `<p><code>and</code> meminta satu jawaban benar atau salah dari tiap sisi, padahal Series berisi delapan jawaban. Lupa kurung juga bermasalah: Python menghitung <code>&amp;</code> sebelum <code>==</code>, jadi artinya berubah.</p>
<p>Ada juga <code>df.query("status == 'completed' and channel == 'web'")</code> yang menulis syarat sebagai teks. Di dalamnya <code>and</code> boleh, dan variabel Python diawali <code>@</code>, misalnya <code>"shipping_fee &gt; @batas"</code>.</p>`,
      ],
      cek: {
        q: "Kamu menulis <code>sabtu[sabtu[\"shipping_fee\"].between(9000, 12000)]</code>. Pesanan berongkir tepat 12000 bagaimana?",
        opsi: [
          { t: "Ikut terambil, karena batas atas termasuk", benar: true, kenapa: "between menyertakan kedua batas, sama seperti BETWEEN di SQL." },
          { t: "Tidak ikut, karena batas atas tidak termasuk", kenapa: "Itu aturan slicing list dan range, bukan between." },
          { t: "Error, karena 12000 sudah ada di dalam data", kenapa: "Batas yang sama dengan nilai data adalah hal biasa." },
        ],
      },
      latihan: ["py-05-02", "py-05-04", "py-05-05"],
    },
    {
      title: "Syarat yang sama, untuk setahun penuh",
      topik: "isin, between, ~, query",
      isi: [
        `<p>Delapan baris sudah cocok. Sekarang layanan pelanggan minta hitungan yang sama untuk seluruh tabel: berapa pesanan web yang selesai, dan berapa yang batal atau diretur? Kodenya sama, hanya <code>sabtu</code> diganti <code>orders</code>. <code>len()</code> menghitung barisnya.</p>`,
        { lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
web_selesai = orders[(orders["status"] == "completed") & (orders["channel"] == "web")]
print(len(web_selesai))
print(orders["status"].isin(["cancelled", "returned"]).sum())
print(orders["shipping_fee"].between(10000, 15000).sum())
print((~(orders["status"] == "completed")).sum())`, note: "Hasilnya 3838, 1066, 4865, dan 1128, sama dengan query SQL-nya. Ongkir di rentang 10000 sampai 15000 hanya 12000 (3875 pesanan) dan 15000 (990 pesanan). Yang tepat 15000 ikut, karena kedua batas <code>between</code> termasuk." },
        `<h3>query: syarat ditulis sebagai teks</h3>
<p>Tiga syarat dengan kurung dan nama tabel yang diulang cepat menjadi sulit dibaca. <code>df.query("...")</code> menerima syarat sebagai teks. Di dalamnya nama kolom ditulis tanpa <code>df[...]</code>, <code>and</code>, <code>or</code>, <code>not</code>, dan <code>in</code> boleh dipakai, dan variabel Python diawali <code>@</code>.</p>`,
        { lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
batas = 20000
print(len(orders.query("status == 'completed' and channel == 'web'")))
print(len(orders.query("shipping_fee > @batas")))
print(len(orders.query("status in ['cancelled', 'returned']")))`, note: "Baris pertama 3838 dan baris ketiga 1066, sama dengan cara mask di atas. Tanpa <code>@</code>, pandas mencari <code>batas</code> sebagai nama kolom dan gagal." },
        `<p>Pilih mask biasa di kode yang dirawat tim, karena nama kolom yang salah ketik lebih mudah dicari. <code>query</code> enak dipakai saat menjelajah data dan saat syaratnya panjang.</p>
<aside class="jebak"><p>Lupa kurung: <code>orders["status"] == "completed" &amp; orders["channel"] == "web"</code> dibaca Python sebagai <code>orders["status"] == ("completed" &amp; orders["channel"]) == "web"</code>, karena <code>&amp;</code> dihitung sebelum <code>==</code>. Kurung setiap syarat.</p></aside>`,
      ],
      cek: {
        q: "Variabel <code>minimum = 100000</code> mau dipakai di <code>query</code> untuk kolom <code>amount</code>. Mana yang benar?",
        opsi: [
          { t: "<code>df.query(\"amount &gt;= @minimum\")</code>", benar: true, kenapa: "Tanda @ menyuruh pandas mengambil variabel Python, bukan kolom." },
          { t: "<code>df.query(\"amount &gt;= minimum\")</code>", kenapa: "Tanpa @, minimum dicari sebagai nama kolom dan tidak ketemu." },
          { t: "<code>df.query(amount &gt;= minimum)</code>", kenapa: "query menerima teks. Di sini Python mencoba mencari variabel amount lebih dulu." },
        ],
      },
      latihan: ["py-05-18"],
    },
    {
      title: "Ongkir pesanan batal mau dinolkan",
      isi: [
        `<p>Tim keuangan bilang ongkir pesanan batal jangan masuk laporan. Kamu ambil pesanan batalnya, lalu menulis nol ke kolomnya. Apakah tabel aslinya ikut berubah?</p>`,
        { lang: "py", code: `${SABTU}
batal = sabtu[sabtu["status"] == "cancelled"]
batal["shipping_fee"] = 0
print(batal["shipping_fee"].sum())
print(sabtu["shipping_fee"].sum())`, tebak: "Angka kedua 84000 atau 75000?", note: "<code>batal</code> berubah menjadi 0, tetapi <code>sabtu</code> tetap 84000. Di pandas 3.0, hasil pemilihan baris selalu berperilaku sebagai salinan. Aturan ini bernama <i>Copy-on-Write</i>." },
        `<p>Menulis bertingkat seperti <code>sabtu[mask]["shipping_fee"] = 0</code> juga tidak pernah mengubah <code>sabtu</code> (pandas memberi peringatan <code>ChainedAssignmentError</code>). Kalau memang mau mengubah, lakukan dalam satu langkah dengan <code>loc</code>: <code>df.loc[baris, kolom] = nilai</code>.</p>`,
        { lang: "py", code: `${SABTU}
sabtu = sabtu.copy()
sabtu.loc[sabtu["status"] == "cancelled", "shipping_fee"] = 0
print(sabtu["shipping_fee"].sum())`, note: "Sekarang 75000. <code>.copy()</code> menyatakan terang-terangan bahwa <code>sabtu</code> tabel sendiri." },
        `<h3>loc memakai label, iloc memakai posisi</h3>
<p>Setelah disaring, baris tidak dinomori ulang. Pesanan batal masih membawa label lamanya dari <code>orders</code>. <code>df.loc[baris, kolom]</code> mencari <b>label</b>, sedangkan <code>df.iloc[baris, kolom]</code> mencari <b>posisi</b> 0, 1, 2.</p>`,
        { lang: "py", code: `${SABTU}
label = sabtu.index.tolist()
print(label[:3])
print(sabtu.iloc[0]["order_id"], sabtu.loc[label[0], "order_id"])
print(sabtu.loc[label[0]:label[2], "order_id"].tolist())
print(sabtu.iloc[0:2]["order_id"].tolist())`, note: "Label pertama bukan 0. <code>iloc[0]</code> dan <code>loc[label pertama]</code> menunjuk 104487. Potongan <code>loc</code> menyertakan label akhir (3 pesanan), sedangkan <code>iloc[0:2]</code> tidak menyertakan posisi 2 (2 pesanan), seperti slicing list." },
      ],
      cek: {
        q: "Setelah menyaring, kamu menulis <code>web = sabtu[sabtu[\"channel\"] == \"web\"]</code> lalu <code>web.loc[0]</code>. Label 0 tidak ada di hasil saringan. Apa yang terjadi?",
        opsi: [
          { t: "Error, karena loc mencari label, bukan urutan", benar: true, kenapa: "Label baris tetap yang lama. Untuk baris pertama, pakai iloc[0]." },
          { t: "Baris web pertama keluar, seperti list", kenapa: "Itu perilaku iloc. loc tidak menghitung posisi." },
          { t: "Baris paling atas dari orders yang keluar", kenapa: "Saringan sudah membuang baris itu; loc tidak kembali ke tabel asal." },
        ],
      },
    },
    {
      title: "Tabel asliku ikut berubah",
      topik: "copy, Copy-on-Write",
      isi: [
        `<p>Rekanmu membuat "cadangan" sebelum mencoba menolkan ongkir: <code>cadangan = contoh</code>. Sesudah mencoba, cadangannya ikut nol. Ternyata <code>=</code> tidak menyalin apa pun. Dua nama itu menunjuk tabel yang sama, seperti list di Python.</p>`,
        { lang: "py", code: `import pandas as pd

contoh = pd.DataFrame({"order_id": [104487, 104492], "shipping_fee": [12000, 9000]})
cadangan = contoh
salinan = contoh.copy()

contoh.loc[1, "shipping_fee"] = 0
print(cadangan["shipping_fee"].tolist())
print(salinan["shipping_fee"].tolist())
print(cadangan is contoh, salinan is contoh)`, note: "<code>pd.DataFrame({...})</code> membuat tabel kecil dari dict: kunci menjadi nama kolom. <code>cadangan</code> ikut berubah, <code>salinan</code> tidak. <code>is</code> bertanya apakah dua nama menunjuk benda yang sama." },
        `<p>Hal yang sama terjadi saat tabel dikirim ke fungsi. Fungsi menerima tabel yang sama, bukan salinannya.</p>`,
        { lang: "py", code: `import pandas as pd

def nolkan(df):
    df["shipping_fee"] = 0

def nolkan_aman(df):
    df = df.copy()
    df["shipping_fee"] = 0
    return df

contoh = pd.DataFrame({"shipping_fee": [12000, 9000]})
baru = nolkan_aman(contoh)
print(contoh["shipping_fee"].tolist(), baru["shipping_fee"].tolist())
nolkan(contoh)
print(contoh["shipping_fee"].tolist())`, note: "<code>nolkan</code> mengubah tabel pemanggilnya tanpa memberi tahu. <code>nolkan_aman</code> bekerja di salinan dan mengembalikannya." },
        `<p>Sebaliknya, hasil <b>pemilihan</b> baris atau kolom, misalnya <code>contoh["shipping_fee"]</code> atau <code>contoh[mask]</code>, selalu berperilaku sebagai salinan. Itu aturan <b>Copy-on-Write</b> yang tadi. Di pandas lama, sebagian hasil pemilihan masih tersambung ke tabel asal dan memunculkan peringatan <code>SettingWithCopyWarning</code>; kalau melihatnya di forum, itu dari versi lama.</p>
<div class="tw"><table class="t"><tr><th>Yang ditulis</th><th>Mengubah hasil b mengubah a?</th></tr>
<tr><td><code>b = a</code></td><td>Ya, keduanya satu tabel</td></tr>
<tr><td><code>b = a.copy()</code></td><td>Tidak</td></tr>
<tr><td><code>b = a[mask]</code> atau <code>b = a["kolom"]</code></td><td>Tidak</td></tr></table></div>`,
      ],
      cek: {
        q: "Fungsi <code>bersihkan(df)</code> di skripmu menambah kolom ke <code>df</code>. Pemanggilnya tidak boleh ikut berubah. Apa yang kamu tambahkan di awal fungsi?",
        opsi: [
          { t: "<code>df = df.copy()</code>", benar: true, kenapa: "Sesudah baris itu, nama df di dalam fungsi menunjuk salinan." },
          { t: "<code>asli = df</code>", kenapa: "Itu hanya nama kedua untuk tabel yang sama." },
          { t: "Tidak perlu apa-apa, ada Copy-on-Write", kenapa: "Copy-on-Write berlaku pada hasil pemilihan, bukan pada tabel yang dikirim ke fungsi." },
        ],
      },
      latihan: ["py-05-19"],
    },
    {
      title: "Barang apa yang paling besar nilainya?",
      isi: [
        `<p>Direktur ingin tahu baris belanja terbesar hari itu. Nilai satu baris tidak tersimpan di <code>app.order_items</code>, harus dihitung: <code>qty * unit_price - discount</code>. Diskonnya dalam rupiah, bukan persen.</p>`,
        { lang: "py", code: `import pandas as pd

items = pd.read_csv("/data/app/order_items.csv")
items["line_total"] = items["qty"] * items["unit_price"] - items["discount"]
sabtu = items[items["order_id"].between(104487, 104494)]

teratas = sabtu.sort_values("line_total", ascending=False).head(3)
print(teratas[["order_id", "product_id", "qty", "line_total"]].to_string(index=False))
print(len(sabtu), sabtu["line_total"].sum())`, note: "Baris teratas milik 104493: 520400. Hari itu ada 14 baris isi pesanan senilai 3061200, sama dengan hitungan SQL." },
        `<p><code>items["line_total"] = …</code> membuat kolom baru, dan ruas kanannya dihitung untuk semua baris sekaligus. Cara ini disebut <b>operasi vektor</b>. Kamu tidak perlu <code>for</code>. Menurut dokumentasi pandas, mengulang baris satu per satu umumnya lambat.</p>
<p><code>sort_values("line_total", ascending=False)</code> mengurutkan dari besar ke kecil, seperti ORDER BY … DESC. Tanpa <code>ascending=False</code>, urutannya kecil ke besar. <code>head(3)</code> mengambil tiga teratas, seperti LIMIT 3. Beberapa kolom ditulis sebagai list, misalnya <code>sort_values(["brand", "list_price"])</code>.</p>
<aside class="jebak"><p>Nilai yang sama besar tidak punya urutan pasti. Di daftar produk, produk 8 dan 20 sama-sama berharga 505900, dan urutan bawaan <code>sort_values</code> tidak <i>stabil</i>, artinya urutan asal baris yang seri tidak dijaga (hanya <code>kind="mergesort"</code> dan <code>kind="stable"</code> yang menjaganya). Tambahkan kolom kedua sebagai penentu.</p></aside>
<p>Untuk seluruh tabel, <code>items["line_total"].sum()</code> memberi 5782717000.</p>`,
      ],
      cek: {
        q: "Kamu mau 5 produk termahal dari daftar harga, dan dua produk di urutan 5 dan 6 harganya persis sama. Apa yang paling aman?",
        opsi: [
          { t: "Urutkan juga menurut nomor produk sebagai penentu", benar: true, kenapa: "Hasilnya jadi pasti: siapa yang masuk lima besar tidak bergantung pada kebetulan." },
          { t: "Percaya bahwa urutan berkas selalu dipertahankan", kenapa: "Urutan bawaan sort_values tidak menjamin itu." },
          { t: "Pakai head(6) lalu hapus baris terakhir", kenapa: "Baris mana yang terakhir di antara yang seri tetap tidak pasti." },
        ],
      },
      latihan: ["py-05-06"],
    },
    {
      title: "Daftar harga untuk tim pemasaran",
      topik: "rename, drop, sort_values banyak kolom",
      isi: [
        `<p>Tim pemasaran minta tiga produk termahal, tanpa kolom teknis, dengan judul kolom berbahasa Indonesia. Produk ada di <code>products.csv</code>.</p>`,
        { lang: "py", code: `import pandas as pd

products = pd.read_csv("/data/app/products.csv")
termahal = products.sort_values("list_price", ascending=False).head(3)
rapi = termahal[["product_name", "list_price"]].rename(
    columns={"product_name": "Produk", "list_price": "Harga"})
print(rapi.to_string(index=False))`, note: "Sama dengan <code>order by list_price desc limit 3</code>. <code>rename(columns={lama: baru})</code> seperti <code>AS</code> di SQL, dan hasilnya tabel baru." },
        `<p>Kalau yang dibuang lebih sedikit daripada yang disimpan, <code>drop(columns=[...])</code> lebih pendek. Nama yang tidak ada membuat <code>drop</code> berhenti dengan <code>KeyError</code>, sedangkan <code>rename</code> diam saja: salah ketik di <code>rename</code> tidak mengubah apa-apa dan tidak memberi tanda.</p>`,
        { lang: "py", code: `import pandas as pd

products = pd.read_csv("/data/app/products.csv")
ringkas = products.drop(columns=["sku", "category_id", "is_active", "created_at"])
urut = ringkas.sort_values(["brand", "list_price"], ascending=[True, False])
print(urut.head(4).to_string(index=False))`, note: "Diurutkan per merek dari A ke Z, lalu di dalam satu merek dari harga termahal. <code>ascending</code> boleh berupa list, satu untuk setiap kolom, seperti <code>order by brand asc, list_price desc</code>." },
      ],
      cek: {
        q: "Setelah <code>df.rename(columns={\"harga\": \"Harga\"})</code> di baris tersendiri, <code>df.columns</code> masih berisi <code>harga</code>. Kenapa?",
        opsi: [
          { t: "Hasil rename tidak disimpan ke variabel", benar: true, kenapa: "rename mengembalikan tabel baru. Tulis df = df.rename(...)." },
          { t: "Nama kolom hanya bisa diganti saat membaca", kenapa: "Nama kolom bisa diganti kapan saja, asal hasilnya disimpan." },
          { t: "Huruf besar dan kecil dianggap sama", kenapa: "Di pandas, harga dan Harga adalah dua nama berbeda." },
        ],
      },
      latihan: ["py-05-20"],
    },
    {
      title: "Berapa ongkir setiap channel?",
      isi: [
        `<p>Pertanyaan yang dulu dijawab GROUP BY: berapa pesanan dan total ongkir per channel pada hari itu?</p>`,
        { judul: "GROUP BY berdampingan dengan groupby", banding: [
          { nama: "SQL", sql: `select channel, count(*) as jumlah, sum(shipping_fee) as total_ongkir
from app.orders
where order_id between 104487 and 104494
group by channel
order by channel`, t: "<p>Satu baris per channel.</p>" },
          { nama: "pandas", lang: "py", code: `${SABTU}
per_channel = sabtu.groupby("channel").agg(
    jumlah=("order_id", "size"),
    total_ongkir=("shipping_fee", "sum"),
).reset_index()
print(per_channel.to_string(index=False))`, t: "<p>android 3, ios 1, web 4. Ongkirnya 36000, 0, dan 48000.</p>" },
        ] },
        `<p><code>groupby("channel")</code> membagi baris per nilai channel. <code>.agg()</code> lalu meringkas tiap kelompok. Bentuk <code>nama_hasil=("kolom", "fungsi")</code> disebut <i>named aggregation</i>: nama di kiri menjadi nama kolom hasil. Fungsi yang sering dipakai: <code>"sum"</code>, <code>"mean"</code>, <code>"min"</code>, <code>"max"</code>, <code>"count"</code> (nilai tidak kosong), <code>"size"</code> (semua baris), dan <code>"nunique"</code> (jumlah nilai berbeda).</p>
<p>Setelah digroup, channel menjadi label baris. <code>.reset_index()</code> mengembalikannya menjadi kolom biasa.</p>
<p>Ada dua jalan pintas. <code>s.value_counts()</code> menghitung baris per nilai, dari yang terbanyak. <code>s.nunique()</code> menghitung nilai berbeda, seperti COUNT DISTINCT.</p>`,
        { lang: "py", code: `${SABTU}
for channel, n in sabtu["channel"].value_counts().items():
    print(channel, n)
print(sabtu["channel"].nunique())
print(orders["customer_id"].nunique())`, note: "<code>.items()</code> memberi pasangan (nilai, jumlah). Hari itu ada 3 channel. Di seluruh tabel ada 1410 pelanggan yang pernah memesan." },
      ],
      cek: {
        q: "Kamu ingin tahu berapa pelanggan berbeda yang memesan di tiap channel. Fungsi mana di dalam <code>agg</code>?",
        opsi: [
          { t: "<code>\"nunique\"</code> pada <code>customer_id</code>", benar: true, kenapa: "Pelanggan yang memesan dua kali tetap dihitung satu." },
          { t: "<code>\"size\"</code> pada <code>customer_id</code>", kenapa: "Itu menghitung baris pesanan, sehingga pelanggan berulang terhitung berkali-kali." },
          { t: "<code>\"count\"</code> pada <code>customer_id</code>", kenapa: "count hanya membuang yang kosong. Kembarannya tetap dihitung." },
        ],
      },
      latihan: ["py-05-07", "py-05-08", "py-05-12"],
    },
    {
      title: "Rata-rata ongkir setiap channel, setahun penuh",
      topik: "groupby dua kolom, mean, round, size, reset_index",
      isi: [
        `<p>Direktur memperluas pertanyaannya: dari pesanan yang selesai, berapa jumlah, total, dan rata-rata ongkir tiap channel sepanjang data?</p>`,
        { lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
selesai = orders[orders["status"] == "completed"]
per_channel = selesai.groupby("channel").agg(
    jumlah=("order_id", "size"),
    total_ongkir=("shipping_fee", "sum"),
    rata_ongkir=("shipping_fee", "mean"),
).reset_index()
print(per_channel.round(2).to_string(index=False))`, note: "android 4904, ios 2137, web 3838, sama dengan <code>select channel, count(*), sum(shipping_fee), round(avg(shipping_fee), 2) … group by channel</code>. <code>round(2)</code> membulatkan semua kolom angka menjadi dua desimal." },
        `<h3>Dua kolom sebagai kunci</h3>
<p>Beri list ke <code>groupby</code> untuk kelompok per gabungan nilai. <code>.size()</code> menghitung baris tiap gabungan, dan <code>reset_index(name="jumlah")</code> mengembalikan kunci menjadi kolom sambil memberi nama kolom hitungannya.</p>`,
        { lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
hasil = orders.groupby(["channel", "status"]).size().reset_index(name="jumlah")
print(hasil.head(6).to_string(index=False))`, note: "Android punya lima status, jadi baris keenam sudah milik ios. Tanpa <code>reset_index</code>, channel dan status menjadi label baris bertingkat, yang lebih repot disaring." },
        `<aside class="kerja"><p>Sebelum mengirim ringkasan, cocokkan jumlahnya: 4904 + 2137 + 3838 = 10879 harus sama dengan banyak pesanan yang selesai. Kalau tidak sama, ada baris yang hilang atau berlipat.</p></aside>`,
      ],
      cek: {
        q: "Kamu ingin satu baris per pasangan channel dan status, dengan total ongkirnya. Mana yang benar?",
        opsi: [
          { t: "<code>groupby([\"channel\", \"status\"])</code> lalu <code>agg</code>", benar: true, kenapa: "List kunci membuat satu kelompok per pasangan nilai." },
          { t: "<code>groupby(\"channel\", \"status\")</code> lalu <code>agg</code>", kenapa: "Dua kunci harus dibungkus satu list. Argumen kedua groupby bukan nama kolom." },
          { t: "<code>groupby(\"channel\")</code> lalu <code>groupby(\"status\")</code>", kenapa: "Hasil groupby pertama tidak bisa dikelompokkan lagi dengan cara itu." },
        ],
      },
      latihan: ["py-05-21"],
    },
    {
      title: "Tujuh pesanan hilang dari laporan voucher",
      isi: [
        `<p>Tim pemasaran minta jumlah pesanan per voucher untuk hari Sabtu. Kamu pakai <code>groupby</code> seperti tadi, dan hasilnya hanya satu baris berisi satu pesanan. Delapan pesanan masuk, ke mana tujuh lainnya?</p>`,
        { lang: "py", code: `${SABTU}
print(sabtu.groupby("voucher_code").size())
print()
print(sabtu.groupby("voucher_code", dropna=False).size())`, note: "Hasil pertama hanya GRATISONGKIR. Hasil kedua menambah kelompok NaN berisi 7." },
        `<p>Tujuh pesanan itu tidak memakai voucher, jadi selnya NaN. Di SQL, GROUP BY membuat satu kelompok untuk NULL. <code>groupby</code> di pandas <b>membuang</b> kunci kosong secara bawaan, dan <code>value_counts()</code> juga. Beri <code>dropna=False</code> kalau yang kosong perlu dihitung. Di seluruh tabel, kelompok yang hilang berisi 9967 pesanan.</p>
<h3>Mencari yang kosong</h3>
<p>Kamu mungkin tergoda menulis <code>== np.nan</code>. <code>np</code> adalah nama pendek untuk NumPy, pustaka hitung angka yang dipakai pandas di dalamnya.</p>`,
        { lang: "py", code: `import numpy as np
import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
v = orders["voucher_code"]
print(np.nan == np.nan, (v == np.nan).sum(), v.isna().sum())
print(v.iloc[0], v.iloc[0] is None)`, note: "Perbandingan dengan NaN selalu False, jadi <code>== np.nan</code> menemukan 0 baris, sedangkan <code>isna()</code> menemukan 9967. <code>is None</code> juga False." },
        `<p><code>.isna()</code> adalah padanan IS NULL, <code>.notna()</code> padanan IS NOT NULL. Di pandas 3.0, None di kolom teks pun diubah menjadi NaN. Untuk mengganti yang kosong dengan teks yang jelas, pakai <code>.fillna()</code>, padanan COALESCE.</p>`,
        { lang: "py", code: `${SABTU}
isi = sabtu["voucher_code"].fillna("TANPA VOUCHER")
for kode, n in isi.value_counts().items():
    print(kode, n)`, note: "Sekarang jumlahnya 7 + 1 = 8, sama dengan jumlah pesanan. <code>.sum()</code> dan <code>.mean()</code> melewati NaN, seperti SUM dan AVG." },
      ],
      cek: {
        q: "Kamu menjumlah hasil <code>groupby(\"handled_by\").size()</code> untuk delapan pesanan dan mendapat 2, bukan 8. Pesanan yang tidak dibantu agen kosong di kolom itu. Penjelasannya?",
        opsi: [
          { t: "Baris berkolom kosong dibuang oleh groupby", benar: true, kenapa: "Hanya dua pesanan yang punya nomor agen. Tambahkan dropna=False kalau yang lain perlu muncul." },
          { t: "Enam pesanan itu belum selesai dibaca", kenapa: "Berkas sudah terbaca penuh; yang hilang terjadi saat mengelompokkan." },
          { t: "Kolom desimal tidak bisa dikelompokkan", kenapa: "groupby bisa memakai kolom angka, termasuk desimal." },
        ],
      },
      latihan: ["py-05-14", "py-05-16"],
    },
    {
      title: "Totalnya cocok, tetapi salah",
      isi: [
        `<p>Tim keuangan hanya mau ongkir dari pesanan yang pembayarannya berhasil (<code>status</code> <code>success</code> di <code>app.payments</code>). Kamu menggabungkan dua tabel dengan <code>merge</code>, padanan JOIN, lalu menjumlah. Hasilnya 84000, persis total ongkir delapan pesanan. Padahal pembayaran 104492 berstatus <code>refunded</code>: pesanannya batal dan uangnya dikembalikan.</p>`,
        { lang: "py", code: `${SABTU}
payments = pd.read_csv("/data/app/payments.csv")
sukses = payments[payments["status"] == "success"]

gabung = sabtu.merge(sukses, on="order_id")
print(len(sabtu), len(gabung))
print(gabung["shipping_fee"].sum())
print(gabung[gabung["order_id"] == 104491][["order_id", "method", "shipping_fee"]].to_string(index=False))`, note: "Barisnya 8 dan totalnya 84000, seolah tidak ada yang berubah. Padahal 104491 dibayar dua kali (ewallet dan transfer_va), jadi ongkirnya 9000 terjumlah dua kali, sementara 9000 milik 104492 memang hilang. Keduanya saling menutupi." },
        `<p><code>kiri.merge(kanan, on="kolom")</code> menggabung dua DataFrame lewat kolom kunci. Bawaannya <code>how="inner"</code> (INNER JOIN), dan <code>how="left"</code> sama dengan LEFT JOIN. Kolom lain yang namanya sama di kedua tabel diberi akhiran <code>_x</code> dan <code>_y</code>, seperti <code>status_x</code> dan <code>status_y</code> di sini.</p>
<p>Merge tidak error saat baris berlipat. Kalau kamu yakin satu pesanan hanya punya satu pembayaran, katakan itu dengan <code>validate=</code> supaya dugaanmu diperiksa sebelum digabung:</p>`,
        { lang: "py", code: `${SABTU}
payments = pd.read_csv("/data/app/payments.csv")

try:
    sabtu.merge(payments, on="order_id", validate="one_to_one")
except Exception as e:
    print(type(e).__name__)`, note: "Merge berhenti dengan <code>MergeError</code>, karena 104491 muncul dua kali di <code>payments</code>. Kamu tahu dugaanmu salah sebelum angkanya sempat dipakai." },
        `<p><code>"one_to_one"</code> berarti kunci harus unik di kedua tabel, <code>"many_to_one"</code> berarti unik di tabel kanan (misalnya isi pesanan digabung ke <code>app.products</code>). Di seluruh data ada 227 pesanan dengan dua pembayaran.</p>
<p>Kalau yang dibutuhkan hanya "punya pembayaran atau tidak", saring saja, jangan digabung:</p>`,
        { lang: "py", code: `${SABTU}
payments = pd.read_csv("/data/app/payments.csv")
sukses = payments[payments["status"] == "success"]
dibayar = sabtu[sabtu["order_id"].isin(sukses["order_id"])]
print(len(dibayar), dibayar["shipping_fee"].sum())`, note: "Tujuh pesanan, ongkir 75000. Ini padanan WHERE EXISTS." },
        `<h3>Membuang kembaran</h3>
<p><code>df.drop_duplicates()</code> membuang baris yang sama persis. <code>subset="kolom"</code> membandingkan kolom itu saja. <code>keep="first"</code> (bawaan) menyimpan kemunculan pertama, <code>"last"</code> yang terakhir, dan <code>False</code> membuang semuanya. Hasilnya tabel baru. Karena "pertama" mengikuti urutan baris, urutkan dulu kalau urutannya penting. Kolom <code>order_ts</code> berupa teks berbentuk <code>YYYY-MM-DD HH:MM:SS</code> (tahun, bulan, hari, jam, menit, detik), jadi urutan teksnya sama dengan urutan waktu.</p>`,
      ],
      cek: {
        q: "Rekanmu menggabung <code>orders</code> dengan <code>order_items</code> lalu menjumlah <code>shipping_fee</code>. Angkanya terlalu besar. Apa penyebabnya?",
        opsi: [
          { t: "Ongkir terulang di setiap baris barang pesanannya", benar: true, kenapa: "Pesanan berisi tiga barang menjadi tiga baris, dan ongkirnya ikut tiga kali." },
          { t: "merge membulatkan angka ongkir ke atas", kenapa: "Merge tidak mengubah nilai, hanya menyusun baris." },
          { t: "Kolom ongkir berubah menjadi teks", kenapa: "Teks akan menggabung huruf, bukan memberi angka yang sedikit lebih besar." },
        ],
      },
      latihan: ["py-05-13", "py-05-10"],
    },
    {
      title: "Seberapa besar melesetnya untuk seluruh data?",
      topik: "merge, isin, how=\"left_anti\"",
      isi: [
        `<p>Di hari Sabtu dua kesalahan saling menutupi. Tim keuangan bertanya: kalau merge polos, tanpa memeriksa pesanan yang dibayar dua kali, dipakai untuk semua pesanan, berapa besar ongkir yang terhitung berlipat?</p>`,
        { lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
payments = pd.read_csv("/data/app/payments.csv")

salah = orders.merge(payments, on="order_id")
print(len(salah), salah["shipping_fee"].sum())

benar = orders[orders["order_id"].isin(payments["order_id"])]
print(len(benar), benar["shipping_fee"].sum())`, note: "Merge memberi 11715 baris dan ongkir 147559000. Tanpa baris berlipat: 11488 pesanan dan ongkir 144809000, jadi yang terhitung dua kali 2750000. Keduanya cocok dengan SQL: <code>join</code> biasa dan <code>where exists</code>. Di sini pembayaran berstatus apa pun ikut. Angka untuk tim keuangan hanya memakai yang <code>success</code>: 11254 pesanan dengan ongkir 141943000." },
        `<p>Sisa pesanannya, yang tidak punya pembayaran sama sekali, diambil dengan <code>how="left_anti"</code>: baris kiri yang tidak punya pasangan di kanan. Cara ini ada sejak pandas 3.0.</p>`,
        { lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
payments = pd.read_csv("/data/app/payments.csv")
belum = orders.merge(payments[["order_id"]], on="order_id", how="left_anti")
print(len(belum))
for status, n in belum["status"].value_counts().items():
    print(status, n)`, note: "519 pesanan tanpa pembayaran: 513 dibatalkan, 4 dikirim, 2 diproses. 11488 + 519 = 12007, seluruh pesanan." },
      ],
      cek: {
        q: "Setelah merge ada 11715 baris, padahal hanya 11488 pesanan yang punya pembayaran. Dari mana 227 baris tambahannya?",
        opsi: [
          { t: "Sebagian pesanan punya lebih dari satu pembayaran", benar: true, kenapa: "Ada 227 pesanan dengan dua pembayaran, dan setiap pesanan itu disalin menjadi dua baris." },
          { t: "Inner merge menyimpan baris tanpa pasangan", kenapa: "Inner merge justru membuang baris yang tidak punya pasangan." },
          { t: "merge membuat baris kosong sebagai pengganti", kenapa: "Inner merge tidak menambah baris kosong." },
        ],
      },
      latihan: ["py-05-26"],
    },
    {
      title: "Merek mana yang omzetnya paling besar?",
      topik: "merge, validate=\"many_to_one\", left_on, suffixes",
      isi: [
        `<p>Direktur ingin omzet per merek. Nilai barang ada di <code>order_items</code>, nama mereknya di <code>products</code>. Banyak baris barang menunjuk satu produk, jadi hubungan yang kamu harapkan adalah <code>many_to_one</code>: banyak di kiri, satu di kanan.</p>`,
        { lang: "py", code: `import pandas as pd

items = pd.read_csv("/data/app/order_items.csv")
products = pd.read_csv("/data/app/products.csv")
items["line_total"] = items["qty"] * items["unit_price"] - items["discount"]

gabung = items.merge(products[["product_id", "brand"]], on="product_id",
                     how="inner", validate="many_to_one")
print(len(items), len(gabung))
per_merek = gabung.groupby("brand").agg(
    baris=("line_total", "size"), omzet=("line_total", "sum")).reset_index()
print(per_merek.sort_values("omzet", ascending=False).head(3).to_string(index=False))`, note: "Jumlah baris tetap 28495, jadi tidak ada yang berlipat atau hilang. Tiga merek teratas: Lumbung, Cendana, Kirana." },
        `<p>Kalau nama kunci di kedua tabel berbeda, pakai <code>left_on</code> dan <code>right_on</code>. Kalau ada kolom bukan kunci yang namanya kembar, <code>suffixes=</code> memberi akhiran yang lebih jelas daripada <code>_x</code> dan <code>_y</code>.</p>`,
        { lang: "py", code: `import pandas as pd

pesanan = pd.DataFrame({"order_id": [104487], "status": ["completed"]})
bayar = pd.DataFrame({"pesanan_id": [104487], "status": ["success"]})
gabung = pesanan.merge(bayar, left_on="order_id", right_on="pesanan_id",
                       suffixes=("_pesanan", "_bayar"))
print(list(gabung.columns))`, note: "Kolom kuncinya tetap dua-duanya, dan kedua <code>status</code> kini bisa dibedakan." },
      ],
      cek: {
        q: "Kamu menulis <code>validate=\"many_to_one\"</code> dan merge berhenti dengan <code>MergeError</code>. Tabel mana yang kuncinya berulang?",
        opsi: [
          { t: "Tabel kanan", benar: true, kenapa: "many_to_one mengizinkan kunci berulang di kiri, tetapi menuntut unik di kanan." },
          { t: "Tabel kiri", kenapa: "Di kiri memang boleh berulang pada many_to_one." },
          { t: "Keduanya harus diperiksa", kenapa: "Hanya keunikan tabel kanan yang dituntut oleh pilihan ini." },
        ],
      },
      latihan: ["py-05-22"],
    },
    {
      title: "Pesanan pertama setiap pelanggan",
      topik: "drop_duplicates, subset, keep",
      isi: [
        `<p>Tim pemasaran ingin tahu lewat channel mana pelanggan pertama kali berbelanja. Satu pelanggan punya banyak pesanan, dan yang dibutuhkan hanya yang paling awal.</p>
<p><code>df.drop_duplicates()</code> membuang baris yang sama persis. <code>subset="kolom"</code> membandingkan kolom itu saja. <code>keep="first"</code> (bawaan) menyimpan kemunculan pertama, <code>"last"</code> yang terakhir, dan <code>False</code> membuang semua yang punya kembaran.</p>`,
        { lang: "py", code: `import pandas as pd

contoh = pd.DataFrame({"customer_id": [7, 7, 9], "order_id": [1, 2, 3]})
print(contoh.drop_duplicates(subset="customer_id")["order_id"].tolist())
print(contoh.drop_duplicates(subset="customer_id", keep="last")["order_id"].tolist())
print(contoh.drop_duplicates(subset="customer_id", keep=False)["order_id"].tolist())
print(len(contoh))`, note: "Tabel aslinya tetap 3 baris; hasilnya tabel baru." },
        `<p>"Pertama" mengikuti urutan baris, jadi urutkan dulu menurut waktu. <code>order_ts</code> berupa teks berbentuk tahun-bulan-hari jam-menit-detik, sehingga urutan teksnya sama dengan urutan waktu.</p>`,
        { lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
pertama = orders.sort_values(["order_ts", "order_id"]).drop_duplicates(subset="customer_id")
print(len(pertama))
for channel, n in pertama["channel"].value_counts().items():
    print(channel, n)`, note: "1410 baris, satu per pelanggan. Padanannya <code>row_number() over (partition by customer_id order by order_ts, order_id) = 1</code>." },
      ],
      cek: {
        q: "Kamu butuh pesanan <b>terbaru</b> setiap pelanggan. Sesudah <code>sort_values(\"order_ts\")</code>, mana yang dipakai?",
        opsi: [
          { t: "<code>drop_duplicates(\"customer_id\", keep=\"last\")</code>", benar: true, kenapa: "Urutan naik menaruh yang terbaru paling belakang, dan keep=\"last\" menyimpannya." },
          { t: "<code>drop_duplicates(\"customer_id\")</code>", kenapa: "Bawaannya menyimpan yang pertama, yaitu pesanan paling lama." },
          { t: "<code>drop_duplicates(keep=\"last\")</code>", kenapa: "Tanpa subset, semua kolom dibandingkan, dan tidak ada dua pesanan yang sama persis." },
        ],
      },
      latihan: ["py-05-15"],
    },
    {
      title: "Dua ekspor, satu tabel",
      topik: "concat, ignore_index, axis",
      isi: [
        `<p>Tim keuangan mengirim pembayaran dalam dua berkas: ekspor lama dan ekspor baru. Kolomnya hampir sama. <code>merge</code> menyambung tabel ke samping lewat kunci. Untuk menumpuk baris, pakai <code>pd.concat([...])</code>, padanan <code>UNION ALL</code>. Tabelnya diberikan sebagai satu list.</p>`,
        { lang: "py", code: `import pandas as pd

lama = pd.DataFrame({"order_id": [104487, 104488], "amount": [123800, 323500]})
baru = pd.DataFrame({"order_id": [104489], "amount": [181900], "method": ["ewallet"]})

semua = pd.concat([lama, baru])
print(semua)
print(pd.concat([lama, baru], ignore_index=True).index.tolist())`, note: "Kolom dicocokkan menurut <b>nama</b>. Baris dari berkas lama tidak punya <code>method</code>, jadi berisi NaN. Label barisnya terulang (0, 1, 0); <code>ignore_index=True</code> menomori ulang." },
        `<p>Nama kolom yang beda satu huruf dianggap kolom lain, dan jenis yang beda ikut tercampur tanpa error. Samakan dulu dengan <code>rename</code>, lalu periksa <code>dtypes</code>.</p>`,
        { lang: "py", code: `import pandas as pd

lama = pd.DataFrame({"order_id": [104487], "amount": [123800]})
baru = pd.DataFrame({"Order_ID": [104489], "amount": ["181900"]})
kotor = pd.concat([lama, baru], ignore_index=True)
print(kotor)
print(kotor.dtypes)`, note: "Ada dua kolom kunci yang setengah kosong, dan <code>amount</code> menjadi <code>object</code>, jenis untuk isi campuran. Keduanya tidak memunculkan peringatan." },
        `<p><code>concat</code> tidak membuang kembaran, sama seperti <code>UNION ALL</code>. Kalau dua ekspor memuat baris yang sama, sambung <code>.drop_duplicates()</code> sesudahnya. <code>axis=1</code> menempelkan tabel ke samping menurut label baris, bukan menurut kunci, jadi untuk data dari sumber berbeda pakai <code>merge</code>.</p>`,
      ],
      cek: {
        q: "Dua berkas penjualan harian dengan kolom yang sama mau dijadikan satu tabel. Apa yang dipakai?",
        opsi: [
          { t: "<code>pd.concat([a, b], ignore_index=True)</code>", benar: true, kenapa: "Baris b ditumpuk di bawah baris a, dan labelnya dinomori ulang." },
          { t: "<code>a.merge(b, on=\"order_id\")</code>", kenapa: "Merge hanya menyimpan nomor pesanan yang ada di keduanya, dan menambah kolom ke samping." },
          { t: "<code>pd.concat([a, b], axis=1)</code>", kenapa: "Itu menempel ke samping, sehingga kolomnya kembar dan barisnya tidak bertambah." },
        ],
      },
      latihan: ["py-05-23"],
    },
    {
      title: "KeyError: kolom yang tidak ketemu",
      topik: "KeyError, columns",
      isi: [
        `<p>Skrip yang kemarin jalan hari ini berhenti dengan <code>KeyError</code>. Artinya pandas diminta mencari sebuah nama (kolom atau label baris) dan tidak menemukannya. Baca <b>baris paling bawah</b> pesan error: di situ tertulis nama yang dicari.</p>`,
        { lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
print(orders["Status"].head())`, galat: "KeyError", note: "Kolomnya <code>status</code>, huruf kecil. Huruf besar, spasi di ujung nama, dan salah eja membuat nama dianggap berbeda." },
        `<p>Cara mencarinya selalu sama: cetak nama kolom yang sebenarnya, sebagai list supaya spasi tersembunyi kelihatan.</p>`,
        { lang: "py", code: `import pandas as pd

contoh = pd.DataFrame({"order_id": [104487], "status ": ["completed"]})
print(list(contoh.columns))
for kolom in ["order_id", "status"]:
    print(kolom, kolom in contoh.columns)
contoh = contoh.rename(columns={"status ": "status"})
print(contoh["status"].tolist())`, note: "Nama kedua punya spasi di belakang. <code>in contoh.columns</code> memeriksa apakah sebuah kolom ada." },
        `<div class="tw"><table class="t"><tr><th>Ditulis</th><th>Penyebab KeyError</th></tr>
<tr><td><code>df["a", "b"]</code></td><td>Kurung sikunya kurang: dicari satu kolom bernama <code>('a', 'b')</code>. Tulis <code>df[["a", "b"]]</code></td></tr>
<tr><td><code>df[["a", "x"]]</code></td><td><code>x</code> tidak ada; pesannya <code>"['x'] not in index"</code></td></tr>
<tr><td><code>groupby</code>, <code>sort_values</code>, <code>merge(on=…)</code></td><td>Nama kolom kunci salah, atau kolomnya sudah hilang di langkah sebelumnya</td></tr>
<tr><td><code>df.loc[0]</code></td><td>Tidak ada label baris 0 sesudah disaring. Pakai <code>iloc[0]</code></td></tr></table></div>
<p>Menulis <code>orders.Status</code> dengan titik menghasilkan <code>AttributeError</code>, bukan <code>KeyError</code>, untuk kesalahan yang sama.</p>`,
      ],
      cek: {
        q: "<code>df[\"order_id\", \"channel\"]</code> memunculkan <code>KeyError</code>, padahal kedua kolom ada. Perbaikannya?",
        opsi: [
          { t: "Beri list: dua pasang kurung siku", benar: true, kenapa: "Kurung dalam membuat list nama, kurung luar memilih kolom." },
          { t: "Ganti koma dengan tanda &amp;", kenapa: "&amp; dipakai untuk menggabung syarat, bukan memilih kolom." },
          { t: "Baca ulang berkasnya dari awal", kenapa: "Datanya tidak bermasalah. Cara memintanya yang salah." },
        ],
      },
      latihan: ["py-05-24"],
    },
    {
      title: "Angka yang ternyata teks",
      topik: "TypeError, ValueError, astype",
      isi: [
        `<p>Daftar nomor pesanan dari layanan pelanggan sudah dibaca, tetapi nomor yang jelas ada di data tidak ketemu. Kolom mereka berisi <b>teks</b> <code>"104487"</code>, sedangkan punyamu angka <code>104487</code>. Keduanya tidak pernah sama, dan pandas tidak memberi peringatan.</p>`,
        { lang: "py", code: `import pandas as pd

keluhan = pd.DataFrame({"order_id": ["104487", "104488"]})
print(keluhan["order_id"].isin([104487]).sum())
print(keluhan["order_id"].astype("int64").isin([104487]).sum())`, note: "Hasil pertama 0, hasil kedua 1. <code>.astype(\"int64\")</code> mengubah jenis satu kolom menjadi bilangan bulat." },
        `<p>Di operasi lain, ketidakcocokan yang sama memunculkan error. <code>merge</code> menolaknya dengan jelas:</p>`,
        { lang: "py", code: `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
keluhan = pd.DataFrame({"order_id": ["104487", "104488"]})
keluhan.merge(orders, on="order_id")`, galat: "ValueError", note: "Pesannya menyebut dua jenis yang bertemu, <code>str</code> dan <code>int64</code>, dan nama kuncinya." },
        `<div class="tw"><table class="t"><tr><th>Yang dilakukan</th><th>Yang terjadi</th></tr>
<tr><td>kolom teks <code>==</code> angka, atau <code>isin</code></td><td>Diam, semuanya False</td></tr>
<tr><td>kolom teks <code>&gt;</code> angka</td><td><code>TypeError</code></td></tr>
<tr><td>kolom teks <code>+</code> angka</td><td><code>TypeError</code></td></tr>
<tr><td><code>.sum()</code> pada kolom teks</td><td>Diam, teksnya disambung</td></tr>
<tr><td><code>merge</code> teks dengan angka</td><td><code>ValueError</code></td></tr></table></div>
<p>Kebalikannya juga bisa: menyambung huruf ke kolom angka, <code>"Rp " + orders["shipping_fee"]</code>, gagal. Ubah dulu dengan <code>.astype(str)</code>. Error lain yang sering muncul: <code>ValueError</code> berpesan <code>truth value of a Series is ambiguous</code> (memakai <code>and</code> atau <code>if</code> pada satu kolom), dan <code>AttributeError</code> (nama metode atau kolom salah eja).</p>`,
      ],
      cek: {
        q: "Hasil <code>isin</code> untuk daftar ID dari berkas lain selalu 0, tanpa error. Apa yang pertama kamu periksa?",
        opsi: [
          { t: "<code>dtype</code> kedua kolom yang dibandingkan", benar: true, kenapa: "Teks dan angka tidak pernah sama, dan isin diam saja soal itu." },
          { t: "Apakah berkasnya sudah diurutkan", kenapa: "isin tidak bergantung pada urutan." },
          { t: "Apakah label barisnya sama", kenapa: "isin membandingkan nilai, bukan label baris." },
        ],
      },
      latihan: ["py-05-25"],
    },
    {
      title: "Laporan untuk tim keuangan",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Finance team, chat</b><p>Please send the shipping fee per channel for Saturday, 21 Sept. Count each order once and only if it has a successful payment. Also list the orders without one.</p></blockquote>
<p>Tiga kata menentukan. <i>Once</i>: jangan sampai berlipat. <i>Successful</i>: hanya status <code>success</code>, jadi uang yang dikembalikan (<code>refunded</code>) tidak dihitung. <i>Without</i>: pesanan yang tidak punya pasangan, padanan NOT EXISTS.</p>
<p>Untuk yang terakhir, gabungkan dengan <code>how="left"</code> dan <code>indicator=True</code>. pandas menambah kolom <code>_merge</code> berisi asal setiap baris: <code>both</code> (ada di kedua tabel), <code>left_only</code> (hanya di kiri), atau <code>right_only</code> (hanya di kanan). Mengambil <code>left_only</code> disebut <b>anti-join</b>. Kunci di kanan dibuat unik dulu supaya tidak berlipat.</p>`,
        { lang: "py", code: `${SABTU}
payments = pd.read_csv("/data/app/payments.csv")
sukses = payments[payments["status"] == "success"]
dibayar = sukses[["order_id"]].drop_duplicates()

cek = sabtu.merge(dibayar, on="order_id", how="left",
                  indicator=True, validate="one_to_one")
lunas = cek[cek["_merge"] == "both"]
laporan = lunas.groupby("channel").agg(ongkir=("shipping_fee", "sum")).reset_index()
print(laporan.to_string(index=False))
print(cek.loc[cek["_merge"] == "left_only", "order_id"].tolist())`, note: "Jumlahnya 75000, bukan 84000. Ongkir 104492 (9000) tidak ikut, karena pembayarannya dikembalikan dan tidak berstatus success." },
        `<p>Sejak pandas 3.0 ada juga <code>how="left_anti"</code> yang langsung memberi baris kiri tanpa pasangan. <code>indicator</code> berguna karena kolom <code>_merge</code> menunjukkan asal setiap baris.</p>
<p>Sebelum mengirim, cocokkan 75000 dengan SQL: dari delapan pesanan itu, ambil yang punya pembayaran <code>success</code> (syarat <code>exists</code>), lalu jumlahkan <code>shipping_fee</code>-nya. Kamus padanannya:</p>
<div class="tw"><table class="t"><tr><th>SQL</th><th>pandas</th></tr>
<tr><td><code>SELECT a, b</code></td><td><code>df[["a", "b"]]</code></td></tr>
<tr><td><code>BETWEEN</code>, <code>IN</code>, <code>NOT</code></td><td><code>.between(x, y)</code>, <code>.isin([...])</code>, <code>~</code></td></tr>
<tr><td><code>UNION ALL</code></td><td><code>pd.concat([a, b])</code></td></tr>
<tr><td><code>AS</code></td><td><code>.rename(columns={...})</code></td></tr>
<tr><td><code>WHERE … AND …</code></td><td><code>df[(…) &amp; (…)]</code></td></tr>
<tr><td><code>IS NULL</code>, <code>COALESCE</code></td><td><code>.isna()</code>, <code>.fillna()</code></td></tr>
<tr><td><code>ORDER BY a DESC LIMIT n</code></td><td><code>.sort_values("a", ascending=False).head(n)</code></td></tr>
<tr><td><code>GROUP BY</code></td><td><code>.groupby("a").agg(…)</code>; NULL ikut hanya dengan <code>dropna=False</code></td></tr>
<tr><td><code>COUNT(DISTINCT a)</code></td><td><code>df["a"].nunique()</code></td></tr>
<tr><td><code>JOIN</code>, <code>LEFT JOIN</code></td><td><code>.merge(on=…)</code>, <code>how="left"</code></td></tr>
<tr><td><code>NOT EXISTS</code></td><td><code>indicator=True</code>, lalu <code>left_only</code></td></tr>
<tr><td><code>DISTINCT</code></td><td><code>.drop_duplicates()</code></td></tr></table></div>`,
      ],
      cek: {
        q: "Keuangan meminta daftar pelanggan yang belum pernah memesan. Setelah <code>customers.merge(pesanan, how=\"left\", indicator=True)</code>, baris mana yang kamu ambil?",
        opsi: [
          { t: "Yang <code>_merge</code>-nya <code>left_only</code>", benar: true, kenapa: "Pelanggan ada di kiri, tetapi tidak punya pasangan di tabel pesanan." },
          { t: "Yang <code>_merge</code>-nya <code>both</code>", kenapa: "Itu justru pelanggan yang sudah pernah memesan." },
          { t: "Yang <code>_merge</code>-nya <code>right_only</code>", kenapa: "Itu pesanan tanpa pelanggan, dan left merge tidak menghasilkannya." },
        ],
      },
      latihan: ["py-05-09"],
    },
  ],
  perintah: [
    { kelompok: "Membaca dan memeriksa", bentuk: "import pandas as pd\nimport numpy as np", arti: "Nama pendek yang lazim untuk pandas dan NumPy." },
    { bentuk: "df = pd.read_csv(\"berkas.csv\")", arti: "Membaca CSV menjadi DataFrame. Jenis kolom ditebak, jadi periksa sesudahnya." },
    { bentuk: "df = pd.DataFrame({\"kolom\": [nilai, nilai]})", arti: "Membuat tabel kecil dari dict, enak untuk mencoba sesuatu." },
    { bentuk: "df.shape\ndf.columns\ndf.dtypes", arti: "Jumlah baris dan kolom, nama kolom, jenis kolom. Tanpa tanda kurung." },
    { bentuk: "df.head(n)\ndf.tail(n)", arti: "n baris pertama atau terakhir, bawaannya 5." },
    { bentuk: "df.info()\ndf.describe()", arti: "Sel terisi per kolom, dan statistik kolom angka." },
    { bentuk: "print(df.to_string(index=False))", arti: "Mencetak tabel sebagai teks tanpa label baris." },
    { kelompok: "Memilih kolom dan baris", bentuk: "df[\"kolom\"]\ndf[[\"a\", \"b\"]]", arti: "Satu nama memberi Series, list nama memberi DataFrame." },
    { bentuk: "df[df[\"kolom\"] == nilai]", arti: "Menyaring baris dengan mask boolean, padanan WHERE." },
    { bentuk: "df[(syarat1) & (syarat2)]\ndf[(syarat1) | (syarat2)]\ndf[~syarat]", arti: "Dan, atau, bukan. Setiap syarat dikurung; and dan or memunculkan error." },
    { bentuk: "df[\"kolom\"].isin([a, b])\ndf[\"kolom\"].between(a, b)", arti: "Padanan IN dan BETWEEN. Kedua batas between ikut." },
    { bentuk: "df.query(\"kolom > @batas and status == 'x'\")", arti: "Syarat sebagai teks. Variabel Python diawali @." },
    { bentuk: "df.loc[label_atau_mask, \"kolom\"]", arti: "Memilih menurut label. Potongan label menyertakan batas akhir." },
    { bentuk: "df.iloc[posisi, posisi]", arti: "Memilih menurut posisi mulai 0, batas akhir tidak ikut." },
    { kelompok: "Mengubah", bentuk: "df.loc[mask, \"kolom\"] = nilai", arti: "Mengisi dalam satu langkah. df[mask][\"kolom\"] = nilai tidak mengubah df." },
    { bentuk: "df[\"baru\"] = df[\"a\"] * df[\"b\"]", arti: "Kolom baru dihitung sekaligus untuk semua baris." },
    { bentuk: "salinan = df.copy()", arti: "Membuat tabel terpisah. salinan = df hanya memberi nama kedua." },
    { bentuk: "df = df.rename(columns={\"lama\": \"baru\"})\ndf = df.drop(columns=[\"kolom\"])", arti: "Mengganti nama atau membuang kolom. Simpan hasilnya." },
    { bentuk: "df[\"kolom\"].astype(\"int64\")\ndf[\"kolom\"].astype(str)", arti: "Mengubah jenis satu kolom." },
    { kelompok: "Urutan dan ringkasan", bentuk: "df.sort_values([\"a\", \"b\"], ascending=[True, False]).head(n)", arti: "Padanan ORDER BY dan LIMIT. Tambah kolom penentu untuk nilai yang seri." },
    { bentuk: "df[\"kolom\"].sum()  .mean()  .min()  .max()  .count()", arti: "Hitungan satu kolom. NaN dilewati." },
    { bentuk: "df[\"kolom\"].unique()\ndf[\"kolom\"].nunique()\ndf[\"kolom\"].value_counts()", arti: "Daftar nilai berbeda, banyaknya, dan jumlah baris per nilai." },
    { bentuk: "df.groupby(\"kunci\").agg(nama=(\"kolom\", \"sum\")).reset_index()", arti: "Padanan GROUP BY. Fungsi: sum, mean, min, max, count, size, nunique." },
    { bentuk: "df.groupby([\"a\", \"b\"], dropna=False).size().reset_index(name=\"jumlah\")", arti: "Dua kunci, dan kunci kosong tetap dihitung." },
    { kelompok: "Nilai kosong", bentuk: "df[\"kolom\"].isna()\ndf[\"kolom\"].notna()\ndf[\"kolom\"].fillna(nilai)", arti: "Padanan IS NULL, IS NOT NULL, dan COALESCE. == np.nan selalu False." },
    { kelompok: "Menggabung", bentuk: "kiri.merge(kanan, on=\"kunci\", how=\"left\", validate=\"many_to_one\")", arti: "Padanan JOIN. validate menghentikan merge kalau kunci tidak seunik dugaanmu." },
    { bentuk: "kiri.merge(kanan, left_on=\"a\", right_on=\"b\", suffixes=(\"_kiri\", \"_kanan\"))", arti: "Kunci bernama beda, dan akhiran untuk kolom kembar." },
    { bentuk: "kiri.merge(kanan, on=\"kunci\", how=\"left\", indicator=True)\nkiri.merge(kanan, on=\"kunci\", how=\"left_anti\")", arti: "Anti-join: saring _merge == \"left_only\", atau langsung left_anti." },
    { bentuk: "pd.concat([a, b], ignore_index=True)", arti: "Menumpuk baris, kolom dicocokkan menurut nama. Tidak membuang kembaran." },
    { bentuk: "df.drop_duplicates(subset=\"kolom\", keep=\"first\")", arti: "Membuang kembaran. keep: first, last, atau False. Urutkan dulu kalau urutan penting." },
  ],
  tsql: [],
  summary: [
    "<code>info()</code> dan <code>describe()</code> memberi gambaran isi berkas. <code>query</code> menulis syarat sebagai teks, dan <code>copy()</code> membuat tabel terpisah; <code>b = a</code> tidak menyalin.",
    "<code>pd.concat</code> menumpuk baris. <code>KeyError</code> berarti nama tidak ketemu, dan teks tidak pernah sama dengan angka.",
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
