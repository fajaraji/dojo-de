// Bab 6 Python: pandas 2 — membersihkan data mentah (raw.supplier_price_upload, raw.customer_snapshot),
// tipe data (str pandas 3, to_numeric, Int64), tanggal (to_datetime, .dt, resample), drop_duplicates,
// validasi sederhana, dan Parquet (to_parquet/read_parquet, pyarrow.parquet).
// Fakta dicek di situs resmi: pandas 3.0 (pandas.pydata.org/pandas-docs/version/3.0/), pyarrow (arrow.apache.org/docs/python),
// Parquet (parquet.apache.org/docs), Python (docs.python.org/3.14), Delta Lake (docs.delta.io), Fabric dan DP-700
// (learn.microsoft.com). Daftar klaim dan URL: docs/riset/2026-11-27-sumber-py-06.md.
// Angka dari data dihitung dengan kode Python di Pyodide dan dicocokkan dengan tools/query.mjs.
import { drills, BERSIH } from "./soal/py-06.js";

export default {
  id: "py-06",
  part: "python",
  title: "pandas 2: data kotor, tanggal, dan Parquet",
  minutes: 90,
  goals: [
    "Merapikan kolom teks dengan metode <code>.str</code>: <code>strip</code>, <code>upper</code>, <code>replace</code>, <code>removesuffix</code>, dan potongan posisi.",
    "Mengubah teks ke angka dan tanggal dengan <code>pd.to_numeric</code> dan <code>pd.to_datetime</code>, lalu menghitung baris yang gagal diubah.",
    "Memilih tipe data yang tepat: <code>str</code> di pandas 3, <code>float64</code>, dan bilangan bulat yang boleh kosong <code>Int64</code>.",
    "Meringkas data per bulan dengan <code>.dt</code> dan <code>resample</code>, dan mencocokkannya dengan DATE_TRUNC di SQL.",
    "Membuang baris dobel dengan <code>drop_duplicates(subset=, keep=)</code>, termasuk aturan \"ambil versi terbaru\".",
    "Menulis dan membaca Parquet, membandingkan ukurannya dengan CSV, dan membaca metadata berkas dengan <code>pyarrow.parquet</code>.",
  ],
  terms: [
    { term: "data kotor", def: "Data yang isinya benar tetapi cara penulisannya tidak seragam: spasi berlebih, huruf besar/kecil bercampur, format angka atau tanggal berbeda-beda, sel kosong, atau baris dobel." },
    { term: "dtype", def: "Tipe data sebuah kolom pandas, misalnya <code>int64</code>, <code>float64</code>, <code>str</code>, atau <code>datetime64[us]</code>. Singkatan dari <i>data type</i>." },
    { term: "NaN", def: "Penanda nilai kosong yang dipakai pandas untuk kolom angka dan kolom <code>str</code>. Singkatan dari <i>not a number</i>." },
    { term: "NaT", def: "Penanda nilai kosong untuk kolom tanggal di pandas. Singkatan dari <i>not a time</i>." },
    { term: "Int64", def: "Tipe bilangan bulat pandas yang boleh berisi nilai kosong (ditampilkan <code>&lt;NA&gt;</code>), sehingga kolom bilangan bulat tidak berubah menjadi pecahan." },
    { term: "parquet", def: "Format berkas biner yang menyimpan data per kolom, lengkap dengan tipe setiap kolom dan metadata di akhir berkas." },
    { term: "format kolumnar", def: "Cara menyimpan tabel kolom demi kolom, bukan baris demi baris, sehingga pembaca bisa mengambil kolom yang dibutuhkan saja." },
    { term: "row group", def: "Potongan baris di dalam berkas Parquet. Setiap row group berisi satu column chunk untuk setiap kolom." },
    { term: "lakehouse", def: "Penyimpanan berkas dalam jumlah besar (data lake) yang tabelnya bisa di-query seperti gudang data. Dibahas di Bagian 6." },
  ],
  introduces: ["py:import pyarrow"],
  sections: [
    {
      title: "Membaca data mentah dan melihat tipenya",
      html: `<p>Bab ini membersihkan berkas yang sama dengan bab SQL "Teks, tanggal, dan membersihkan data mentah": <code>raw.supplier_price_upload</code>, berkas harga dari pemasok. Isinya <b>data kotor</b>: datanya benar, tetapi cara penulisannya tidak seragam. Hasil akhirnya harus sama dengan hasil SQL.</p>
<p>Setiap kolom DataFrame punya <b>dtype</b> (<i>data type</i>, tipe data). <code>read_csv</code> menebak tipe dari isi berkas. Sejak pandas 3.0, kolom berisi teks otomatis bertipe <code>str</code>. Tipe ini hanya boleh berisi teks atau nilai kosong, dan di mesin Dojo disimpan dengan pyarrow (pustaka Apache Arrow untuk Python). Sel kosong di CSV dibaca sebagai <b>NaN</b> (<i>not a number</i>), penanda nilai kosong pandas.</p>`,
      examples: [
        { lang: "py", code: `import pandas as pd

u = pd.read_csv("/data/raw/supplier_price_upload.csv")
print(u.dtypes)
print(len(u), "baris")
print(u.isna().sum())
print(u.head(4))`,
          note: "Hanya <code>row_no</code> yang dibaca sebagai angka (<code>int64</code>); empat kolom lain bertipe <code>str</code>. Ada 61 baris dan satu sel kosong di <code>price_text</code> (baris 2), yang tampil sebagai NaN. Spasi di <code>'TK10812 '</code> (baris 3) ikut terbaca sebagai bagian dari teks." },
      ],
    },
    {
      title: "Menentukan tipe kolom saat membaca",
      html: `<p>Kalau tebakan <code>read_csv</code> salah, tentukan tipenya sendiri dengan parameter <code>dtype=</code>, berisi dict nama kolom → tipe. Contohnya kolom <code>phone</code> di <code>app.customers</code>. Di bab sebelumnya, kolom itu terbaca sebagai float64 dan angka 0 di depannya hilang. Dengan <code>dtype={"phone": "str"}</code>, isinya dibaca sebagai teks apa adanya. Sel kosong tetap menjadi NaN.</p>`,
      examples: [
        { lang: "py", code: `import pandas as pd

tebak = pd.read_csv("/data/app/customers.csv")
paksa = pd.read_csv("/data/app/customers.csv", dtype={"phone": "str"})
print(tebak["phone"].dtype, tebak["phone"].head(3).tolist())
print(paksa["phone"].dtype, paksa["phone"].head(3).tolist())
print("kosong:", paksa["phone"].isna().sum())`,
          note: "Dengan <code>dtype=</code>, telepon pelanggan 1 kembali menjadi <code>087883032573</code>, sama dengan isi database. 65 telepon kosong tetap NaN." },
      ],
    },
    {
      title: "Merapikan teks dengan .str",
      html: `<p>Kolom bertipe <code>str</code> punya kumpulan metode teks lewat <code>.str</code>. Setiap metode dijalankan untuk semua baris sekaligus, dan baris yang kosong dilewati (tetap NaN). Padanannya dengan bab SQL:</p>
<ul><li><code>.str.strip()</code> = TRIM, membuang spasi di awal dan akhir.</li>
<li><code>.str.upper()</code> = UPPER.</li>
<li><code>.str.replace("-", "", regex=False)</code> = REPLACE. Tulis <code>regex=False</code> supaya teks yang dicari dibaca apa adanya, bukan sebagai pola khusus (<i>regular expression</i>).</li>
<li><code>.str[2:]</code> mengambil potongan teks mulai posisi 2, seperti slicing pada list, setara SUBSTRING mulai karakter ke-3.</li></ul>
<p>Metode bisa dirangkai: hasil satu metode langsung menjadi masukan metode berikutnya.</p>`,
      examples: [
        { lang: "py", code: `import pandas as pd

u = pd.read_csv("/data/raw/supplier_price_upload.csv")
sku = "TK-" + u["sku_text"].str.strip().str.upper().str.replace("-", "", regex=False).str[2:]
print(pd.DataFrame({"mentah": u["sku_text"], "bersih": sku}).head(5))
print("kode unik mentah:", u["sku_text"].nunique())
print("kode unik bersih:", sku.nunique())`,
          note: "Rumusnya sama dengan bab SQL: buang spasi, huruf besar, buang tanda minus, ambil mulai karakter ke-3, lalu pasang lagi <code>TK-</code>. Sebelum dirapikan ada 58 kode berbeda; sesudahnya 54, sama dengan <code>count(distinct …)</code> di SQL." },
      ],
    },
    {
      title: "Teks menjadi angka: pd.to_numeric dan astype",
      html: `<p>Harga ditulis dalam enam bentuk, misalnya <code>'Rp 63.900'</code>, <code>'34,900'</code>, dan <code>'Rp141.900,00'</code>. Langkahnya sama dengan SQL: buang <code>,00</code> di akhir dengan <code>.str.removesuffix(",00")</code>, buang "Rp", spasi, titik, dan koma, lalu ubah ke angka.</p>
<p>Ada dua cara mengubah tipe. <code>astype("float64")</code> langsung gagal dengan <code>ValueError</code> kalau ada satu saja teks yang bukan angka. <code>pd.to_numeric(kolom, errors="coerce")</code> mengubah teks yang gagal menjadi NaN, sehingga kamu bisa menghitung baris yang gagal lalu memeriksanya. Hasilnya bertipe <code>float64</code> (bilangan pecahan), karena NaN adalah nilai pecahan.</p>`,
      examples: [
        { lang: "py", code: `import pandas as pd

u = pd.read_csv("/data/raw/supplier_price_upload.csv")
try:
    u["price_text"].astype("float64")
except ValueError as e:
    print("astype gagal:", e)

langsung = pd.to_numeric(u["price_text"], errors="coerce")
print("gagal tanpa dibersihkan:", langsung.isna().sum())

teks = (u["price_text"].str.removesuffix(",00")
        .str.replace("Rp", "", regex=False).str.replace(" ", "", regex=False)
        .str.replace(".", "", regex=False).str.replace(",", "", regex=False))
harga = pd.to_numeric(teks, errors="coerce")
print("gagal sesudah dibersihkan:", harga.isna().sum())
print("terisi:", harga.count(), "| total:", int(harga.sum()), "| tipe:", harga.dtype)`,
          note: "Tanpa dibersihkan, 44 dari 61 harga gagal diubah. Sesudah dibersihkan hanya 1 yang kosong, yaitu baris 2 yang memang tidak berisi harga. Jumlahnya 60 harga dengan total 7.499.000, sama dengan <code>count(harga)</code> dan <code>sum(harga)</code> di SQL." },
      ],
    },
    {
      title: "Bilangan bulat yang boleh kosong: Int64",
      html: `<p>Karena NaN adalah nilai pecahan, kolom bilangan bulat yang punya sel kosong dibaca sebagai <code>float64</code>. Contohnya <code>handled_by</code> di <code>app.orders</code> (nomor staf layanan pelanggan yang menangani pesanan). Nomor staf <code>3.0</code> terlihat aneh. Dokumentasi pandas juga mencatat bahwa sebagian bilangan bulat tidak bisa disimpan persis sebagai pecahan, jadi nomor yang sangat besar bisa berubah nilainya.</p>
<p>Tipe <b>Int64</b> (huruf I besar) adalah bilangan bulat yang boleh kosong. Nilai kosongnya ditampilkan <code>&lt;NA&gt;</code>. Ubah dengan <code>astype("Int64")</code>.</p>`,
      examples: [
        { lang: "py", code: `import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
print("sebelum:", o["handled_by"].dtype)
o["handled_by"] = o["handled_by"].astype("Int64")
print("sesudah:", o["handled_by"].dtype)
print("kosong:", o["handled_by"].isna().sum(), "dari", len(o))
print(o["handled_by"].dropna().head(3))`,
          note: "10.589 dari 12.007 pesanan tidak ditangani staf layanan pelanggan. Isinya tetap bilangan bulat, tanpa <code>.0</code>." },
      ],
    },
    {
      title: "Tanggal: pd.to_datetime dengan format",
      html: `<p><code>pd.to_datetime</code> mengubah teks menjadi tanggal bertipe <code>datetime64[us]</code>. Sejak pandas 3, teks tanggal dibaca dengan satuan mikrodetik (<code>us</code>, sepersejuta detik) secara bawaan; versi sebelumnya memakai nanodetik (sepermiliar detik). Tulis bentuk teksnya di <code>format=</code>, misalnya <code>"%d/%m/%Y"</code> untuk 29/09/2025 (<code>%d</code> hari, <code>%m</code> bulan, <code>%Y</code> tahun empat angka). Dengan <code>errors="coerce"</code>, teks yang tidak cocok menjadi <b>NaT</b> (<i>not a time</i>), penanda tanggal kosong.</p>
<p>Berkas pemasok memakai dua format. Caranya: baca dengan format pertama, baca lagi dengan format kedua, lalu isi yang kosong dari hasil pertama dengan hasil kedua memakai <code>fillna</code>.</p>
<p>Dua jalan pintas yang salah:</p>
<ul><li>Tanpa <code>format=</code>, pandas menebak format dari nilai pertama yang terisi, lalu memakai format itu untuk semua baris. Di berkas ini hasilnya error di baris 2.</li>
<li><code>format="mixed"</code> menebak format setiap baris sendiri-sendiri. <code>dayfirst=True</code> berarti "utamakan hari di depan", tetapi aturan ini tidak mutlak. Gabungan keduanya membaca '2025-09-02' sebagai 9 Februari, bukan 2 September, tanpa error sama sekali.</li></ul>`,
      examples: [
        { lang: "py", code: `import pandas as pd

u = pd.read_csv("/data/raw/supplier_price_upload.csv")
teks = u["effective_date_text"]
tgl = pd.to_datetime(teks, format="%d/%m/%Y", errors="coerce").fillna(
      pd.to_datetime(teks, format="%Y-%m-%d", errors="coerce"))
print(tgl.dtype, "| kosong:", tgl.isna().sum())
print("paling awal:", tgl.min(), "| paling akhir:", tgl.max())

tebak = pd.to_datetime(teks, format="mixed", dayfirst=True)
print("salah baca dengan mixed + dayfirst:", (tebak != tgl).sum())
print(teks[2], "dibaca", tebak[2])`,
          note: "Semua 61 tanggal terbaca, dari 1 September sampai 11 Oktober 2025, sama dengan MIN dan MAX di SQL. Cara <code>mixed</code> + <code>dayfirst</code> salah membaca 17 tanggal berformat YYYY-MM-DD yang harinya 12 atau kurang. Kesalahan ini tidak memunculkan error, jadi selalu tulis <code>format=</code>." },
      ],
    },
    {
      title: "Bagian tanggal dan ringkasan per bulan",
      html: `<p>Kolom tanggal punya metode lewat <code>.dt</code>, misalnya <code>.dt.year</code> (tahun) dan <code>.dt.month</code> (nomor bulan), setara EXTRACT di SQL.</p>
<p>Untuk meringkas per bulan, pakai <code>resample("MS", on="kolom")</code>. <code>"MS"</code> (<i>month start</i>) mengelompokkan baris per bulan dan memberi label tanggal 1 setiap bulan, sama seperti <code>date_trunc('month', …)</code>. <code>on=</code> menyebut kolom tanggal yang dipakai. Setelah itu tulis kolom dan cara meringkasnya, seperti pada <code>groupby</code>.</p>`,
      examples: [
        { lang: "py", code: `import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
o["order_ts"] = pd.to_datetime(o["order_ts"], format="%Y-%m-%d %H:%M:%S")
print(o["order_ts"].dt.year.value_counts().sort_index())

o25 = o[o["order_ts"] >= "2025-01-01"]
per_bulan = o25.resample("MS", on="order_ts")["order_id"].count()
print(per_bulan)`,
          note: "6.387 pesanan di 2024 dan 5.620 di 2025. Jumlah per bulan 2025 (546 di Januari sampai 590 di Oktober) sama persis dengan <code>select date_trunc('month', order_ts), count(*) … group by 1</code> di SQL." },
      ],
    },
    {
      title: "Baris dobel: drop_duplicates",
      html: `<p><code>drop_duplicates(subset=[…], keep=…)</code> membuang baris yang nilainya sama di kolom-kolom <code>subset</code>. Tanpa <code>subset</code>, semua kolom dibandingkan. <code>keep</code> menentukan baris mana yang disimpan: <code>"first"</code> (bawaan) menyimpan yang pertama, <code>"last"</code> yang terakhir, dan <code>False</code> membuang semua baris yang punya kembaran. Hasilnya DataFrame baru; DataFrame asal tidak berubah.</p>
<p>Di bab SQL "Mengubah data dengan aman", baris dobel berkas pemasok adalah baris yang kode bersih, teks harga, dan teks tanggalnya sama, dan baris bernomor terkecil disimpan. Di pandas: <code>keep="first"</code> pada data yang urut menurut <code>row_no</code>.</p>
<p>Aturan "ambil versi terbaru" dibuat dengan dua langkah: urutkan menurut tanggal, lalu <code>keep="last"</code>. Contohnya keadaan pelanggan per 30 Juni 2025 dari <code>raw.customer_snapshot</code>.</p>`,
      examples: [
        { lang: "py", code: `${BERSIH}

bersih["price_text"] = u["price_text"]
bersih["date_text"] = u["effective_date_text"]
unik = bersih.drop_duplicates(subset=["sku", "price_text", "date_text"], keep="first")
print("tersisa:", len(unik), "dari", len(bersih))
print("terbuang:", sorted(set(bersih["row_no"]) - set(unik["row_no"])))
print("total harga:", int(unik["harga"].sum()))`,
          note: "Tujuh baris terbuang, yaitu baris 55 sampai 61, dan tersisa 54. Hasilnya sama dengan DELETE di bab SQL. Teks harga dan teks tanggal asli ditambahkan sebagai kolom supaya aturannya persis sama dengan SQL." },
        { lang: "py", code: `import pandas as pd

s = pd.read_csv("/data/raw/customer_snapshot.csv")
s["snapshot_date"] = pd.to_datetime(s["snapshot_date"], format="%Y-%m-%d")
juni = s[s["snapshot_date"] <= "2025-06-30"].sort_values("snapshot_date")

terbaru = juni.drop_duplicates(subset="customer_id", keep="last")
terlama = juni.drop_duplicates(subset="customer_id", keep="first")
print("pelanggan:", len(terbaru))
print("terbaru:", terbaru["segment"].value_counts().sort_index().to_dict())
print("salah pilih keep:", terlama["segment"].value_counts().sort_index().to_dict())`,
          note: "Ada 1.394 pelanggan sampai 30 Juni. Dengan <code>keep=\"last\"</code>, jumlah per segmen (Gold 129, Reguler 856, Silver 409) sama dengan potret 30 Juni di SQL. Dengan <code>keep=\"first\"</code>, setiap pelanggan diambil dari potret pertamanya, sehingga jumlahnya berbeda: Gold 122, Reguler 954, Silver 318." },
      ],
    },
    {
      title: "Validasi sederhana: menghitung baris yang gagal",
      html: `<p>Sebelum data dipakai, hitung berapa baris yang gagal di setiap pemeriksaan. Setiap pemeriksaan menghasilkan Series berisi True/False. Gabungkan dengan <code>|</code> (atau) dan <code>&amp;</code> (dan), lalu balik dengan <code>~</code>. <code>.sum()</code> pada Series True/False menghitung jumlah True. <code>.isin(daftar)</code> bernilai True kalau nilainya ada di daftar, mirip IN di SQL. <code>.duplicated(subset=…)</code> menandai baris kembaran dengan aturan <code>keep</code> yang sama.</p>
<p>Laporkan jumlah per pemeriksaan, bukan hanya totalnya. Satu baris bisa gagal di lebih dari satu pemeriksaan, jadi totalnya bisa lebih kecil dari jumlah semua angka.</p>`,
      examples: [
        { lang: "py", code: `${BERSIH}
p = pd.read_csv("/data/app/products.csv")

harga_kosong = bersih["harga"].isna()
sku_asing = ~bersih["sku"].isin(p["sku"])
dobel = pd.DataFrame({"s": sku, "h": u["price_text"], "t": u["effective_date_text"]}).duplicated()
gagal = harga_kosong | sku_asing | dobel
print("harga kosong:", harga_kosong.sum())
print("kode tidak ada di app.products:", sku_asing.sum(), bersih.loc[sku_asing, "row_no"].tolist())
print("dobel:", dobel.sum())
print("gagal:", gagal.sum(), "| lolos:", (~gagal).sum())`,
          note: "1 harga kosong, 4 kode produk tidak dikenal (baris 51–54, angka yang sama dengan bab SQL), dan 7 baris dobel. Tidak ada baris yang gagal di dua pemeriksaan, jadi 12 baris gagal dan 49 lolos." },
      ],
    },
    {
      title: "Parquet: format kolumnar",
      html: `<p>CSV adalah teks biasa, ditulis baris demi baris. Berkas itu tidak menyimpan tipe kolom, sehingga setiap pembaca harus menebak lagi: tanggal kembali menjadi teks dan <code>Int64</code> kembali menjadi <code>float64</code>.</p>
<p><b>Parquet</b> adalah format berkas biner sumber terbuka dari proyek Apache. Datanya disimpan per kolom (<b>format kolumnar</b>):</p>
<ul><li>Berkas dibagi menjadi satu atau lebih <b>row group</b> (potongan baris). Setiap row group berisi satu <i>column chunk</i> (potongan kolom) untuk setiap kolom.</li>
<li>Metadata ditulis di akhir berkas, sesudah datanya: daftar kolom beserta tipenya, letak setiap column chunk, dan statistik setiap column chunk seperti nilai terkecil, terbesar, dan jumlah nilai kosong.</li>
<li>Setiap column chunk dikompresi (dipadatkan) sendiri. pandas memakai kompresi <code>snappy</code> kalau tidak diminta lain. Menurut dokumentasi pandas, Parquet memakai berbagai teknik kompresi untuk memperkecil berkas sambil tetap cepat dibaca.</li></ul>
<p>Tulis dengan <code>df.to_parquet(path, engine="pyarrow", index=False)</code> dan baca dengan <code>pd.read_parquet(path)</code>. Kalau <code>engine</code> tidak ditulis, pandas memakai pyarrow bila tersedia. <code>index=False</code> mencegah nomor baris DataFrame ikut ditulis sebagai kolom.</p>`,
      examples: [
        { lang: "py", code: `import os
import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
for kolom in ["order_ts", "updated_at"]:
    o[kolom] = pd.to_datetime(o[kolom], format="%Y-%m-%d %H:%M:%S")
o["handled_by"] = o["handled_by"].astype("Int64")

o.to_csv("/kerja/orders.csv", index=False)
o.to_parquet("/kerja/orders.parquet", engine="pyarrow", index=False)
csv = os.path.getsize("/kerja/orders.csv")
pq_ = os.path.getsize("/kerja/orders.parquet")
print(f"CSV: {csv} byte | Parquet: {pq_} byte | {round(pq_ / csv * 100)}% dari CSV")

dari_csv = pd.read_csv("/kerja/orders.csv")
dari_pq = pd.read_parquet("/kerja/orders.parquet")
print(pd.DataFrame({"dari CSV": dari_csv.dtypes, "dari Parquet": dari_pq.dtypes}))`,
          note: "Di mesin Dojo, CSV-nya 915.881 byte dan Parquet-nya 321.086 byte, sekitar 35%. Setelah dibaca ulang, Parquet mengembalikan <code>datetime64[us]</code> dan <code>Int64</code> persis seperti saat ditulis; CSV mengembalikan teks dan <code>float64</code>." },
      ],
    },
    {
      title: "Membaca sebagian kolom dan melihat metadata",
      html: `<p>Karena kolom disimpan terpisah, <code>pd.read_parquet(path, columns=[…])</code> hanya membaca kolom yang diminta. Menurut dokumentasi pyarrow, cara ini bisa jauh lebih cepat daripada membaca seluruh berkas, karena datanya tersusun per kolom. Contoh di dokumentasi pandas untuk tabel lebar memakai sekitar sepersepuluh memori dibanding membaca semua kolom lalu memilihnya. Di CSV, nilai semua kolom satu baris ditulis berdampingan dalam satu baris teks, jadi pembaca tetap harus melewati setiap baris utuh.</p>
<p>Metadata bisa dibaca tanpa membaca datanya dengan modul <code>pyarrow.parquet</code>:</p>
<ul><li><code>pq.read_metadata(path)</code> memberi <code>num_rows</code>, <code>num_columns</code>, dan <code>num_row_groups</code>.</li>
<li><code>.row_group(i).column(j).statistics</code> memberi nilai <code>min</code>, <code>max</code>, dan <code>null_count</code> sebuah column chunk. Menurut dokumentasi pyarrow, pembacaan dengan saringan bisa melewati seluruh row group berdasarkan statistik min/max ini, karena row group itu pasti tidak berisi data yang dicari.</li>
<li><code>pq.ParquetFile(path).schema_arrow</code> memberi skema (daftar kolom dan tipenya). <code>.field("nama").type</code> memberi tipe satu kolom.</li></ul>`,
      examples: [
        { lang: "py", code: `import pyarrow.parquet as pq
import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
o["order_ts"] = pd.to_datetime(o["order_ts"], format="%Y-%m-%d %H:%M:%S")
o.to_parquet("/kerja/orders.parquet", index=False)

sebagian = pd.read_parquet("/kerja/orders.parquet", columns=["order_id", "status"])
print(sebagian.shape)

meta = pq.read_metadata("/kerja/orders.parquet")
print("baris:", meta.num_rows, "| kolom:", meta.num_columns, "| row group:", meta.num_row_groups)
st = meta.row_group(0).column(0).statistics
print("order_id min:", st.min, "| max:", st.max, "| kosong:", st.null_count)

skema = pq.ParquetFile("/kerja/orders.parquet").schema_arrow
for nama in ["order_id", "order_ts", "status"]:
    print(nama, skema.field(nama).type)`,
          note: "Hanya 2 kolom yang dibaca. Metadata mencatat 12.007 baris, 9 kolom, 1 row group, dan nomor pesanan 100001–112007. Tipe <code>large_string</code> adalah tipe teks Arrow; <code>timestamp[us]</code> adalah tanggal-jam bersatuan mikrodetik." },
      ],
    },
    {
      title: "Parquet, lakehouse, dan Microsoft Fabric",
      html: `<p>Parquet adalah dasar penyimpanan modern untuk analitik. Delta Lake menyimpan isi tabel sebagai berkas Parquet, ditambah catatan transaksi (di folder <code>_delta_log</code> dalam folder tabel) yang mencatat setiap perubahan yang disimpan ke tabel. Di Microsoft Fabric, mesin-mesin analitik menyimpan data di OneLake dalam format Delta Parquet, dan Delta Lake adalah format tabel bawaan di <b>lakehouse</b>. Lakehouse adalah penyimpanan berkas dalam jumlah besar (<i>data lake</i>) yang tabelnya bisa di-query seperti gudang data. Panduan belajar ujian DP-700 memuat keterampilan mengoptimalkan tabel lakehouse.</p>
<p>Delta Lake dan Fabric dibahas rinci di Bagian 6. Untuk sekarang, cukup ingat: tabel di lakehouse pada dasarnya adalah kumpulan berkas Parquet seperti yang baru kamu tulis.</p>`,
    },
  ],
  tsql: [],
  summary: [
    "Lihat dulu dtype dan nilai kosong setiap kolom. Di pandas 3, teks bertipe <code>str</code> dan sel kosong menjadi NaN.",
    "Rangkai metode <code>.str</code> (strip, upper, replace dengan <code>regex=False</code>, removesuffix, potongan posisi) untuk menyeragamkan teks.",
    "<code>pd.to_numeric(…, errors=\"coerce\")</code> dan <code>pd.to_datetime(…, format=…, errors=\"coerce\")</code> mengubah nilai yang gagal menjadi NaN/NaT, sehingga baris gagal bisa dihitung.",
    "Selalu tulis <code>format=</code> untuk tanggal. <code>format=\"mixed\"</code> + <code>dayfirst=True</code> bisa salah membaca tanggal tanpa error.",
    "<code>Int64</code> menjaga bilangan bulat yang boleh kosong. <code>resample(\"MS\", on=…)</code> setara DATE_TRUNC per bulan.",
    "\"Ambil versi terbaru\" = urutkan menurut tanggal, lalu <code>drop_duplicates(subset=kunci, keep=\"last\")</code>.",
    "Parquet menyimpan tipe kolom, dikompresi per kolom (di contoh bab ini sekitar 35% ukuran CSV), bisa dibaca per kolom, dan menjadi dasar Delta Lake dan OneLake.",
  ],
  drills,
};
