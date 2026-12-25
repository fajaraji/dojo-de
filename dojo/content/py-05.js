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
  topik: "read_csv, filter, loc, iloc, sort_values, groupby, agg, isna, fillna, merge",
  lead: "Data engineer senior memintamu mengulang hitungan hari Sabtu yang dulu kamu kerjakan dengan SQL, kali ini dari berkas CSV dengan Python. Di bab ini kamu membaca, menyaring, mengelompokkan, dan menggabung tabel dengan pandas, lalu mencocokkan setiap angka dengan jawaban SQL-nya.",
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
      latihan: ["py-05-13", "py-05-10", "py-05-15"],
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
