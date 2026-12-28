// Soal bab py-06. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const BERSIH = `import pandas as pd

u = pd.read_csv("/data/raw/supplier_price_upload.csv")
sku = "TK-" + u["sku_text"].str.strip().str.upper().str.replace("-", "", regex=False).str[2:]
teks = (u["price_text"].str.removesuffix(",00")
        .str.replace("Rp", "", regex=False).str.replace(" ", "", regex=False)
        .str.replace(".", "", regex=False).str.replace(",", "", regex=False))
harga = pd.to_numeric(teks, errors="coerce")
tgl = pd.to_datetime(u["effective_date_text"], format="%d/%m/%Y", errors="coerce").fillna(
      pd.to_datetime(u["effective_date_text"], format="%Y-%m-%d", errors="coerce"))
bersih = pd.DataFrame({"row_no": u["row_no"], "sku": sku, "harga": harga, "berlaku_mulai": tgl})`;

export const drills = [
    { id: "py-06-01", kind: "choice", prompt: "Kenapa <code>pd.read_parquet(path, columns=[\"status\"])</code> bisa jauh lebih cepat daripada membaca CSV yang sama lalu memilih kolom <code>status</code>?",
      options: ["Data disimpan per kolom, kolom lain dilewati", "Parquet selalu berisi lebih sedikit baris", "CSV tidak bisa dibaca pandas tanpa pyarrow", "Parquet menyimpan data sebagai teks biasa"], answer: 0,
      why: "Di Parquet setiap kolom disimpan di column chunk sendiri, dan metadata di akhir berkas mencatat letaknya. Pembaca langsung melompat ke kolom yang diminta. CSV ditulis baris demi baris, sehingga semua baris harus dibaca utuh.", hint: "Ingat arti format kolumnar." },
    { id: "py-06-02", kind: "choice", prompt: "Apa hasil <code>pd.to_numeric(pd.Series([\"12\", \"abc\"]), errors=\"coerce\")</code>?",
      options: ["Error ValueError", "12.0 dan NaN, bertipe float64", "12 dan \"abc\", bertipe str", "Hanya satu baris: 12"], answer: 1,
      why: "Dengan <code>errors=\"coerce\"</code>, teks yang tidak bisa diubah menjadi NaN. Karena ada NaN, hasilnya bertipe float64. Jumlah baris tidak berubah.", hint: "coerce artinya memaksa: yang gagal diganti penanda kosong." },
    { id: "py-06-03", kind: "choice", prompt: "Kolom tanggal berisi '29/09/2025' dan '2025-09-02'. Kode <code>pd.to_datetime(kolom, format=\"mixed\", dayfirst=True)</code> dijalankan tanpa error. Bagaimana '2025-09-02' dibaca?",
      options: ["2 September 2025", "9 Februari 2025", "NaT", "Error"], answer: 1,
      why: "<code>format=\"mixed\"</code> menebak setiap baris sendiri-sendiri, dan <code>dayfirst=True</code> mengutamakan hari di depan. Hasilnya '2025-09-02' dibaca 9 Februari, tanpa error. Di berkas pemasok, 17 tanggal salah baca dengan cara ini. Tulis format untuk setiap bentuk dengan <code>format=</code>.", hint: "Perhatikan apa yang diutamakan dayfirst saat format ditebak per baris." },
    { id: "py-06-04", kind: "py", prompt: "Dari <code>/data/raw/supplier_price_upload.csv</code>, rapikan <code>sku_text</code> ke bentuk <code>TK-12345</code> (buang spasi, huruf besar, buang tanda minus, ambil mulai posisi 2, pasang lagi <code>TK-</code>). Cetak dua baris: jumlah kode unik hasil perapian, lalu kode bersih baris pertama berkas (row_no 1).",
      start: `import pandas as pd

u = pd.read_csv("/data/raw/supplier_price_upload.csv")
sku = u["sku_text"].str.upper()
print(sku.nunique())
print(sku[0])`,
      solution: `import pandas as pd

u = pd.read_csv("/data/raw/supplier_price_upload.csv")
sku = "TK-" + u["sku_text"].str.strip().str.upper().str.replace("-", "", regex=False).str[2:]
print(sku.nunique())
print(sku[0])`,
      why: "Rangkaian <code>.str.strip().str.upper().str.replace(\"-\", \"\", regex=False).str[2:]</code> sama dengan rumus SQL bab teks dan tanggal. Hasilnya 54 kode unik, dan ' tk-10931' menjadi TK-10931.", hint: "Kode awal hanya mengubah huruf. Spasi dan tanda minus yang tidak seragam masih membuat kode yang sama terhitung berbeda." },
    { id: "py-06-05", kind: "py", prompt: "Ubah <code>price_text</code> di <code>/data/raw/supplier_price_upload.csv</code> menjadi angka: buang <code>,00</code> di akhir, buang \"Rp\", spasi, titik, dan koma, lalu <code>pd.to_numeric(…, errors=\"coerce\")</code>. Cetak tiga baris: jumlah harga yang terisi, jumlah yang kosong, dan total harga sebagai bilangan bulat (<code>int(...)</code>).",
      start: `import pandas as pd

u = pd.read_csv("/data/raw/supplier_price_upload.csv")
harga = pd.to_numeric(u["price_text"], errors="coerce")
print(harga.count())
print(harga.isna().sum())
print(int(harga.sum()))`,
      solution: `import pandas as pd

u = pd.read_csv("/data/raw/supplier_price_upload.csv")
teks = (u["price_text"].str.removesuffix(",00")
        .str.replace("Rp", "", regex=False).str.replace(" ", "", regex=False)
        .str.replace(".", "", regex=False).str.replace(",", "", regex=False))
harga = pd.to_numeric(teks, errors="coerce")
print(harga.count())
print(harga.isna().sum())
print(int(harga.sum()))`,
      why: "Tanpa dibersihkan, 44 harga gagal diubah. Sesudah dibersihkan, 60 harga terisi, 1 kosong (baris 2), dan totalnya 7.499.000, sama dengan SUM di SQL. <code>removesuffix</code> harus dijalankan sebelum koma dibuang; kalau tidak, 'Rp141.900,00' menjadi 14190000.", hint: "Urutannya penting: buang ',00' dulu, baru tanda-tanda lain." },
    { id: "py-06-06", kind: "py", prompt: "Ubah <code>effective_date_text</code> di <code>/data/raw/supplier_price_upload.csv</code> menjadi tanggal. Ada dua format: DD/MM/YYYY dan YYYY-MM-DD. Pakai <code>format=</code> untuk keduanya dan <code>errors=\"coerce\"</code>, lalu gabungkan dengan <code>fillna</code>. Cetak tiga baris: jumlah tanggal kosong, tanggal paling awal, dan tanggal paling akhir (cetak langsung hasil <code>min()</code> dan <code>max()</code>).",
      start: `import pandas as pd

u = pd.read_csv("/data/raw/supplier_price_upload.csv")
tgl = pd.to_datetime(u["effective_date_text"], format="%d/%m/%Y", errors="coerce")
print(tgl.isna().sum())
print(tgl.min())
print(tgl.max())`,
      solution: `import pandas as pd

u = pd.read_csv("/data/raw/supplier_price_upload.csv")
teks = u["effective_date_text"]
tgl = pd.to_datetime(teks, format="%d/%m/%Y", errors="coerce").fillna(
      pd.to_datetime(teks, format="%Y-%m-%d", errors="coerce"))
print(tgl.isna().sum())
print(tgl.min())
print(tgl.max())`,
      why: "Format pertama mengisi tanggal berformat DD/MM/YYYY dan membuat sisanya NaT. <code>fillna</code> mengisi NaT itu dari hasil format kedua. Hasilnya 0 kosong, dari 2025-09-01 sampai 2025-10-11.", hint: "Hasil kode awal masih punya NaT untuk tanggal berformat YYYY-MM-DD." },
    { id: "py-06-07", kind: "py", prompt: "Baca <code>/data/app/orders.csv</code>. Ubah <code>handled_by</code> menjadi bilangan bulat yang boleh kosong. Cetak dua baris: dtype kolom itu sesudah diubah, lalu jumlah nilai kosongnya.",
      start: `import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
print(o["handled_by"].dtype)
print(o["handled_by"].isna().sum())`,
      solution: `import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
o["handled_by"] = o["handled_by"].astype("Int64")
print(o["handled_by"].dtype)
print(o["handled_by"].isna().sum())`,
      why: "<code>astype(\"Int64\")</code> (huruf I besar) mengubah float64 menjadi Int64. Nilai kosong tetap ada (10.589) dan tampil sebagai &lt;NA&gt;.", hint: "Tipe bilangan bulat yang boleh kosong ditulis dengan huruf besar di depan." },
    { id: "py-06-08", kind: "py", prompt: "Dari <code>/data/app/orders.csv</code>, hitung jumlah pesanan per bulan untuk pesanan sejak 1 Januari 2025, memakai <code>order_ts</code> (ubah dulu ke tanggal dengan <code>format=\"%Y-%m-%d %H:%M:%S\"</code>). Cetak satu baris: jumlah per bulan, urut dari Januari, sebagai list Python (<code>.tolist()</code>).",
      start: `import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
o["order_ts"] = pd.to_datetime(o["order_ts"], format="%Y-%m-%d %H:%M:%S")
`,
      solution: `import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
o["order_ts"] = pd.to_datetime(o["order_ts"], format="%Y-%m-%d %H:%M:%S")
o25 = o[o["order_ts"] >= "2025-01-01"]
print(o25.resample("MS", on="order_ts")["order_id"].count().tolist())`,
      why: "<code>resample(\"MS\", on=\"order_ts\")</code> mengelompokkan per awal bulan, seperti <code>date_trunc('month', order_ts)</code>. Hasilnya 10 angka, dari 546 (Januari) sampai 590 (Oktober). <code>groupby(o25[\"order_ts\"].dt.month)</code> juga memberi angka yang sama, karena datanya hanya satu tahun.", hint: "Saring baris 2025 dulu, lalu pakai resample dengan on=." },
    { id: "py-06-09", kind: "py", level: "wawancara", prompt: "Pertanyaan wawancara: \"Dari tabel potret pelanggan, ambil keadaan setiap pelanggan per 30 Juni 2025, yaitu versi terbaru setiap pelanggan dari potret sampai tanggal itu.\" Kode di bawah memberi jumlah per segmen yang salah. Perbaiki. Cetak dua baris: jumlah pelanggan, lalu jumlah per segmen sebagai dict (<code>value_counts().sort_index().to_dict()</code>).",
      start: `import pandas as pd

s = pd.read_csv("/data/raw/customer_snapshot.csv")
s["snapshot_date"] = pd.to_datetime(s["snapshot_date"], format="%Y-%m-%d")
juni = s[s["snapshot_date"] <= "2025-06-30"].sort_values("snapshot_date")
hasil = juni.drop_duplicates(subset="customer_id")
print(len(hasil))
print(hasil["segment"].value_counts().sort_index().to_dict())`,
      solution: `import pandas as pd

s = pd.read_csv("/data/raw/customer_snapshot.csv")
s["snapshot_date"] = pd.to_datetime(s["snapshot_date"], format="%Y-%m-%d")
juni = s[s["snapshot_date"] <= "2025-06-30"].sort_values("snapshot_date")
hasil = juni.drop_duplicates(subset="customer_id", keep="last")
print(len(hasil))
print(hasil["segment"].value_counts().sort_index().to_dict())`,
      why: "Bawaan <code>keep</code> adalah \"first\", jadi kode awal mengambil potret paling lama setiap pelanggan. Setelah diurutkan menurut tanggal, <code>keep=\"last\"</code> mengambil yang terbaru: 1.394 pelanggan, Gold 129, Reguler 856, Silver 409, sama dengan potret 30 Juni di SQL. Di wawancara, sebut juga bahwa urutan harus ditentukan dengan sort, bukan dari urutan berkas.", hint: "Jumlah pelanggannya sudah benar; yang salah adalah versi mana yang disimpan." },
    { id: "py-06-10", kind: "py", prompt: "Berkas pemasok yang sudah dirapikan tersedia di DataFrame <code>bersih</code> (kolom <code>row_no</code>, <code>sku</code>, <code>harga</code>, <code>berlaku_mulai</code>; dibuat otomatis). Buang baris dobel menurut <code>sku</code>, <code>harga</code>, dan <code>berlaku_mulai</code>, simpan baris yang muncul pertama. Cetak dua baris: jumlah baris yang tersisa, lalu total harga sebagai bilangan bulat.",
      setup: BERSIH,
      start: `print(len(bersih))
print(int(bersih["harga"].sum()))`,
      solution: `unik = bersih.drop_duplicates(subset=["sku", "harga", "berlaku_mulai"], keep="first")
print(len(unik))
print(int(unik["harga"].sum()))`,
      why: "Tersisa 54 baris, sama dengan hasil DELETE di bab SQL \"Mengubah data dengan aman\". Total harga turun dari 7.499.000 menjadi 6.848.700 karena tujuh salinan (baris 55–61) tidak lagi terhitung dua kali.", hint: "Pakai subset berisi tiga kolom; keep=\"first\" adalah bawaan, tetapi tulis saja supaya jelas." },
    { id: "py-06-11", kind: "py", prompt: "DataFrame <code>bersih</code> (berkas pemasok yang sudah dirapikan) dibuat otomatis. Tulis ke <code>/kerja/harga.parquet</code> tanpa index, lalu baca lagi hanya kolom <code>sku</code> dan <code>harga</code>. Cetak dua baris: <code>shape</code> hasil bacaan, lalu dtype kolom <code>harga</code>.",
      setup: BERSIH,
      start: `import pandas as pd

bersih.to_csv("/kerja/harga.csv", index=False)
baca = pd.read_csv("/kerja/harga.csv")
print(baca.shape)
print(baca["harga"].dtype)`,
      solution: `import pandas as pd

bersih.to_parquet("/kerja/harga.parquet", index=False)
baca = pd.read_parquet("/kerja/harga.parquet", columns=["sku", "harga"])
print(baca.shape)
print(baca["harga"].dtype)`,
      why: "<code>columns=</code> hanya membaca dua kolom, jadi shape-nya (61, 2). Tipe <code>float64</code> tersimpan di berkas Parquet, sehingga tidak perlu ditebak ulang.", hint: "to_parquet untuk menulis, read_parquet dengan columns= untuk membaca." },
    { id: "py-06-12", kind: "py", prompt: "Berkas <code>/kerja/orders.parquet</code> (isi <code>app.orders</code>) dibuat otomatis. Tanpa membaca datanya dengan pandas, pakai <code>pyarrow.parquet</code> untuk mencetak tiga baris: jumlah baris, jumlah kolom, lalu jumlah nilai kosong (<code>null_count</code>) kolom <code>handled_by</code> di row group pertama. <code>handled_by</code> adalah kolom ke-8 (nomor posisi 7).",
      setup: `import pandas as pd
pd.read_csv("/data/app/orders.csv").to_parquet("/kerja/orders.parquet", index=False)`,
      start: `import pyarrow.parquet as pq

meta = pq.read_metadata("/kerja/orders.parquet")
`,
      solution: `import pyarrow.parquet as pq

meta = pq.read_metadata("/kerja/orders.parquet")
print(meta.num_rows)
print(meta.num_columns)
print(meta.row_group(0).column(7).statistics.null_count)`,
      why: "Metadata Parquet mencatat 12.007 baris dan 9 kolom, dan statistik column chunk <code>handled_by</code> mencatat 10.589 nilai kosong. Semua angka ini dibaca dari akhir berkas, tanpa membaca isi kolomnya.", hint: "read_metadata → num_rows, num_columns; row_group(0).column(7).statistics → null_count." },
    { id: "py-06-13", kind: "number", prompt: "Di berkas pemasok, berapa baris dari pemasok <b>CV Mekar Abadi</b> (huruf besar-kecil dan spasi di tepi diabaikan) yang <b>lolos</b> ketiga pemeriksaan sekaligus: harga terisi setelah dibersihkan, kode produk bersih ada di <code>app.products.sku</code>, dan bukan baris dobel (kode bersih, <code>price_text</code>, dan <code>effective_date_text</code> sama dengan salah satu baris di atasnya)?",
      answerPy: `${BERSIH}
p = pd.read_csv("/data/app/products.csv")
dobel = pd.DataFrame({"s": sku, "h": u["price_text"], "t": u["effective_date_text"]}).duplicated()
gagal = bersih["harga"].isna() | ~bersih["sku"].isin(p["sku"]) | dobel
mekar = u["supplier"].str.strip().str.lower() == "cv mekar abadi"
print((~gagal & mekar).sum())`,
      why: "CV Mekar Abadi mengirim 25 baris, dalam dua cara penulisan: CV Mekar Abadi (14) dan CV MEKAR ABADI (11). Tiga di antaranya gagal, jadi 22 baris lolos.", hint: "Gabungkan tiga Series True/False dengan |, balik dengan ~, lalu gabungkan dengan syarat pemasok memakai &. Rapikan nama pemasok dengan .str.strip().str.lower()." },
    { id: "py-06-14", kind: "explain", level: "wawancara", prompt: "Pertanyaan wawancara: \"Data mentah dari sistem sumber akan disimpan di lakehouse dan dibaca berkali-kali oleh analis. Kenapa kamu menyimpannya sebagai Parquet, bukan CSV?\" Jawab dengan kalimatmu sendiri, sebut minimal tiga alasan.",
      model: "Pertama, Parquet menyimpan tipe setiap kolom, jadi tanggal tetap tanggal dan bilangan bulat yang boleh kosong tetap bilangan bulat. CSV hanya teks, sehingga setiap pembaca harus menebak tipe lagi dan bisa menebak berbeda. Kedua, Parquet menyimpan data per kolom dan mengompresi setiap kolom, sehingga berkasnya lebih kecil; di data pesanan TokoKita, Parquet sekitar 35% ukuran CSV. Ketiga, analis biasanya hanya butuh beberapa kolom. Parquet bisa dibaca per kolom, dan statistik min/max di metadata membuat pembaca bisa melewati row group yang tidak berisi data yang dicari, sehingga lebih cepat. Terakhir, Parquet adalah dasar Delta Lake dan OneLake di Microsoft Fabric, jadi formatnya langsung cocok dengan lakehouse.",
      hint: "Pikirkan tipe data, ukuran berkas, membaca sebagian kolom, dan alat yang dipakai di lakehouse." },
    { id: "py-06-15", kind: "py", prompt: "Kode awal menulis berkas bertitik koma dengan satu baris judul. Baca dengan benar, lalu cetak <code>print(t.shape)</code>: <code>(2, 3)</code>.", start: "import pandas as pd\n\nopen(\"/kerja/a.csv\", \"w\").write(\"LAPORAN\\nsku;qty;kota\\nTK-1;2;Medan\\nTK-2;5;Depok\\n\")\nt = pd.read_csv(\"/kerja/a.csv\")\nprint(t.shape)\n", solution: `import pandas as pd

open("/kerja/a.csv", "w").write("LAPORAN\\nsku;qty;kota\\nTK-1;2;Medan\\nTK-2;5;Depok\\n")
t = pd.read_csv("/kerja/a.csv", sep=";", skiprows=1)
print(t.shape)`, why: "<code>sep=\";\"</code> memisah kolom dengan benar dan <code>skiprows=1</code> melewati baris judul laporan.", hint: "Dua parameter: pemisah, dan jumlah baris yang dilewati." },
    { id: "py-06-16", kind: "py", prompt: "Berkas berisi angka bergaya <code>1.234,50</code> dan tanda <code>-</code> untuk kosong. Baca supaya kolom <code>harga</code> menjadi angka, lalu cetak dua baris: <code>t[\"harga\"].sum()</code> (<code>36134.5</code>) dan jumlah kosongnya (<code>1</code>).", start: "import pandas as pd\n\nopen(\"/kerja/b.csv\", \"w\").write(\"sku;harga\\nTK-1;1.234,50\\nTK-2;34.900,00\\nTK-3;-\\n\")\n", solution: `import pandas as pd

open("/kerja/b.csv", "w").write("sku;harga\\nTK-1;1.234,50\\nTK-2;34.900,00\\nTK-3;-\\n")
t = pd.read_csv("/kerja/b.csv", sep=";", decimal=",", thousands=".", na_values=["-"])
print(t["harga"].sum())
print(t["harga"].isna().sum())`, why: "<code>thousands</code> dan <code>decimal</code> menjelaskan gaya angkanya, dan <code>na_values</code> mengubah <code>-</code> menjadi NaN.", hint: "<code>sep</code>, <code>decimal</code>, <code>thousands</code>, dan <code>na_values</code>." },
    { id: "py-06-17", kind: "choice", prompt: "Berkas berisi <code>03/04/2025</code> yang berarti 3 April. <code>read_csv(…, parse_dates=[\"tgl\"])</code> tanpa <code>date_format</code> membacanya sebagai apa?", options: ["3 April 2025", "4 Maret 2025", "Teks apa adanya", "Error ValueError"], answer: 1, why: "Tanpa bentuk yang disebut, pandas menebak bulan di depan selama nilainya masuk akal, dan tidak memberi tanda apa pun. Tulis <code>date_format=\"%d/%m/%Y\"</code>.", hint: "03 bisa dibaca sebagai bulan." },
    { id: "py-06-18", kind: "py", prompt: "Baca <code>/data/app/customers.csv</code>, hanya kolom <code>customer_id</code> dan <code>phone</code>, dengan <code>phone</code> sebagai teks. Cetak telepon baris pertama: <code>087883032573</code>.", start: "import pandas as pd\n\n", solution: `import pandas as pd

c = pd.read_csv("/data/app/customers.csv", usecols=["customer_id", "phone"], dtype={"phone": "str"})
print(c["phone"][0])`, why: "<code>usecols</code> memilih kolom dan <code>dtype</code> mencegah telepon ditebak sebagai angka.", hint: "<code>usecols=[...]</code> dan <code>dtype={...}</code>." },
    { id: "py-06-19", kind: "choice", prompt: "<code>read_csv</code> berhenti dengan <code>UnicodeDecodeError</code> pada berkas yang disimpan dari Excel lama di Windows. Langkah pertama yang wajar?", options: ["Coba encoding=\"cp1252\" lalu periksa hurufnya", "Tambahkan on_bad_lines=\"skip\" pada pembacaan", "Ubah semua kolom dengan astype(str)", "Hapus baris yang memuat huruf beraksen"], answer: 0, why: "Error itu soal cara byte diterjemahkan menjadi huruf. cp1252 adalah dugaan yang wajar untuk berkas seperti itu, dan hasilnya tetap harus dilihat.", hint: "Masalahnya pada penerjemahan byte menjadi huruf." },
    { id: "py-06-20", kind: "py", prompt: "Berkas punya satu baris yang kolomnya kelebihan. Baca dengan fungsi penampung (<code>engine=\"python\"</code>), lalu cetak jumlah baris yang lolos (<code>2</code>) dan jumlah yang ditolak (<code>1</code>).", start: "import pandas as pd\n\nopen(\"/kerja/c.csv\", \"w\").write(\"sku,nama\\nTK-1,Kopi\\nTK-2,Teh, hijau\\nTK-3,Gula\\n\")\nditolak = []\n", solution: `import pandas as pd

open("/kerja/c.csv", "w").write("sku,nama\\nTK-1,Kopi\\nTK-2,Teh, hijau\\nTK-3,Gula\\n")
ditolak = []

def catat(potongan):
    ditolak.append(potongan)
    return None

t = pd.read_csv("/kerja/c.csv", on_bad_lines=catat, engine="python")
print(len(t))
print(len(ditolak))`, why: "Fungsi dipanggil untuk setiap baris yang kolomnya kelebihan. Ia menyimpan isinya lalu mengembalikan <code>None</code> supaya baris itu dibuang.", hint: "Fungsi satu parameter yang memakai <code>append</code> dan mengembalikan <code>None</code>." },
    { id: "py-06-21", kind: "multi", prompt: "Kolom <code>qty</code> berisi 5.0, 2.0, dan NaN. Mana yang benar?", options: ["astype(\"int64\") memunculkan error", "astype(\"Int64\") menyimpan kosong sebagai <NA>", "dropna() mengisi kosong dengan 0", "sum() menghitung NaN sebagai galat"], answer: [0, 1], why: "int64 tidak punya tempat untuk kosong, sedangkan Int64 punya. dropna membuang baris, bukan mengisi, dan sum melewati NaN.", hint: "Pilih dua." },
    { id: "py-06-22", kind: "py", prompt: "Dari <code>nama</code>, ambil angka berat yang diikuti <code>g</code> dengan <code>str.extract</code>, ubah dengan <code>pd.to_numeric</code>, lalu cetak jumlahnya: <code>700.0</code>.", start: "import pandas as pd\n\nnama = pd.Series([\"Kopi 200g\", \"Gula 500g\", \"Teh 25 kantong\"])\n", solution: `import pandas as pd

nama = pd.Series(["Kopi 200g", "Gula 500g", "Teh 25 kantong"])
berat = pd.to_numeric(nama.str.extract(r"(\\d+)g")[0])
print(berat.sum())`, why: "Pola <code>(\\d+)g</code> hanya cocok dengan angka yang diikuti g. Teh tidak cocok sehingga NaN, dan <code>sum</code> melewatinya.", hint: "Hasil <code>extract</code> adalah tabel; ambil kolom <code>[0]</code>." },
    { id: "py-06-23", kind: "choice", prompt: "Dari 61 baris masuk, 49 lolos dan 11 ada di berkas penolakan. Apa artinya?", options: ["Ada satu baris yang hilang tanpa tercatat", "Satu baris lolos sekaligus ditolak", "Angka itu wajar untuk data dobel", "Berkas penolakan memuat judul kolom"], answer: 0, why: "49 + 11 = 60, bukan 61. Setiap baris masuk harus berakhir di salah satu tempat.", hint: "Jumlahkan keduanya." },
  ];
