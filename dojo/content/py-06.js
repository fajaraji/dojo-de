// Bab 6 Python: pandas 2. Tipe data (str pandas 3, to_numeric, Int64), teks (.str), tanggal (to_datetime, .dt, resample),
// drop_duplicates, validasi sederhana, dan Parquet (to_parquet/read_parquet, pyarrow.parquet).
// Fakta dicek di situs resmi: pandas 3.0 (pandas.pydata.org/pandas-docs/version/3.0/), pyarrow (arrow.apache.org/docs/python),
// Parquet (parquet.apache.org/docs), Python (docs.python.org/3.14), Delta Lake (docs.delta.io), Fabric
// (learn.microsoft.com). Daftar klaim dan URL: docs/riset/2026-11-27-sumber-py-06.md.
// Kasus: daftar harga kiriman pemasok (raw.supplier_price_upload, 61 baris). Potongan kecilnya baris 1, 2, 3, 8, 11, 24, 55.
import { drills, BERSIH } from "./soal/py-06.js";

const CONTOH = `import pandas as pd

u = pd.read_csv("/data/raw/supplier_price_upload.csv")
contoh = u[u["row_no"].isin([1, 2, 3, 8, 11, 24, 55])]
`;

const SUDAH = "<code>pd</code>, <code>u</code> (isi berkas pemasok), <code>sku</code> (kode yang sudah rapi), dan <code>bersih</code> (kolom <code>row_no</code>, <code>sku</code>, <code>harga</code>, <code>berlaku_mulai</code>), kode yang sama dengan contoh terakhir di halaman “Bagaimana harga menjadi angka?”";

export default {
  id: "py-06",
  part: "python",
  title: "pandas 2: data kotor, tanggal, dan Parquet",
  topik: ".str, to_numeric, Int64, to_datetime, resample, read_csv, encoding, on_bad_lines, dropna, drop_duplicates, to_csv, Parquet, pyarrow",
  lead: "Daftar harga dari pemasok yang pernah kamu bersihkan baris demi baris sekarang dikerjakan dengan pandas. Di bab ini kamu mengikuti satu berkas itu dari teks mentah sampai tersimpan sebagai berkas Parquet, sambil menangkap kesalahan yang menghasilkan angka salah tanpa error.",
  minutes: 180,
  goals: [
    "Merapikan kolom teks dengan metode <code>.str</code>: <code>strip</code>, <code>upper</code>, <code>replace</code>, <code>removesuffix</code>, dan potongan posisi.",
    "Mengubah teks ke angka dan tanggal dengan <code>pd.to_numeric</code> dan <code>pd.to_datetime</code>, lalu menghitung baris yang gagal diubah.",
    "Memilih tipe data yang tepat: <code>str</code> di pandas 3, <code>float64</code>, dan bilangan bulat yang boleh kosong <code>Int64</code>.",
    "Meringkas data per bulan dengan <code>.dt</code> dan <code>resample</code>, dan mencocokkannya dengan DATE_TRUNC di SQL.",
    "Membuang baris dobel dengan <code>drop_duplicates(subset=, keep=)</code>, termasuk aturan \"ambil versi terbaru\".",
    "Membaca CSV yang tidak standar dengan <code>sep</code>, <code>decimal</code>, <code>thousands</code>, <code>na_values</code>, <code>parse_dates</code>, <code>usecols</code>, <code>dtype</code>, <code>encoding</code>, dan <code>on_bad_lines</code>.",
    "Membuat laporan baris yang ditolak beserta alasannya, lalu menulisnya sebagai CSV.",
    "Menulis dan membaca Parquet, membandingkan ukurannya dengan CSV, dan membaca metadata berkas dengan <code>pyarrow.parquet</code>.",
  ],
  terms: [
    { term: "data kotor", def: "Data yang isinya benar tetapi cara penulisannya tidak seragam: spasi berlebih, huruf besar/kecil bercampur, format angka atau tanggal berbeda-beda, sel kosong, atau baris dobel." },
    { term: "dtype", def: "Tipe data sebuah kolom pandas, misalnya <code>int64</code>, <code>float64</code>, <code>str</code>, atau <code>datetime64[us]</code>. Singkatan dari <i>data type</i>." },
    { term: "NaN", def: "Penanda nilai kosong yang dipakai pandas untuk kolom angka dan kolom <code>str</code>. Singkatan dari <i>not a number</i>." },
    { term: "NaT", def: "Penanda nilai kosong untuk kolom tanggal di pandas. Singkatan dari <i>not a time</i>." },
    { term: "Int64", def: "Tipe bilangan bulat pandas yang boleh berisi nilai kosong (ditampilkan <code>&lt;NA&gt;</code>), sehingga kolom bilangan bulat tidak berubah menjadi pecahan." },
    { term: "parquet", def: "Format berkas yang menyimpan data per kolom, lengkap dengan tipe setiap kolom. Isinya bukan teks (disebut berkas biner), jadi tidak bisa dibaca dengan Notepad." },
    { term: "format kolumnar", def: "Cara menyimpan tabel kolom demi kolom, bukan baris demi baris, sehingga pembaca bisa mengambil kolom yang dibutuhkan saja." },
    { term: "row group", def: "Potongan baris di dalam berkas Parquet. Setiap row group berisi satu column chunk untuk setiap kolom." },
    { term: "lakehouse", def: "Penyimpanan berkas dalam jumlah besar (data lake) yang tabelnya bisa di-query seperti gudang data. Dibahas nanti di bab tentang Parquet dan Delta Lake." },
    { term: "pemisah", def: "Tanda yang memisahkan kolom di berkas teks, misalnya koma atau titik koma. Di read_csv disebut lewat sep." },
    { term: "encoding", def: "Aturan menyimpan huruf sebagai byte, misalnya UTF-8 atau cp1252. Salah pilih membuat huruf beraksen rusak atau error." },
    { term: "pola teks", def: "Aturan penulisan untuk mencari teks (regular expression), misalnya \\d+ untuk satu digit atau lebih." },
  ],
  introduces: ["py:import pyarrow"],
  sections: [
    {
      title: "Harga sudah masuk. Kenapa totalnya aneh?",
      isi: [
        `<p>Tim pembelian mengirim ulang daftar harga pemasok, berkas yang sama dengan yang kamu bersihkan dengan fungsi dulu, dan minta total harganya. Kamu membacanya dengan pandas, lalu menjumlah kolom harga. Coba tebak dulu hasilnya.</p>`,
        { tabel: "select row_no, sku_text, price_text, effective_date_text from raw.supplier_price_upload where row_no in (1, 2, 3, 8, 11, 24, 55) order by row_no",
          judul: "Tujuh baris yang kita ikuti", kolom: ["Baris", "Kode produk", "Harga", "Berlaku mulai"] },
        { lang: "py", code: `${CONTOH}
print(contoh.dtypes)
print(contoh["price_text"].sum())`, tebak: "Apa yang keluar dari sum()?", note: "Tidak ada error. Hasilnya teks panjang: harga-harga itu cuma ditempel berurutan. Sel kosong di baris 2 dilewati." },
        `<p><code>read_csv</code> menebak tipe setiap kolom, dan tipe itu disebut <b>dtype</b>. <code>row_no</code> terbaca sebagai angka (<code>int64</code>), empat kolom lain bertipe <code>str</code>. Sejak pandas 3.0, teks otomatis bertipe <code>str</code>, yang hanya boleh berisi teks atau kosong. Di mesin Dojo ia disimpan dengan pyarrow (pustaka Apache Arrow untuk Python).</p>
<p>Harga terbaca teks karena isinya campur: <code>Rp 63.900</code>, <code>34,900</code>, <code>Rp141.900,00</code>. Data seperti ini disebut <b>data kotor</b>: isinya benar, cara menulisnya tidak seragam.</p>
<h3>Seluruh berkas</h3>`,
        { lang: "py", code: `import pandas as pd

u = pd.read_csv("/data/raw/supplier_price_upload.csv")
print(len(u), "baris")
print(u.isna().sum())`, note: "61 baris, dan hanya satu sel kosong: harga di baris 2. Sel kosong di CSV dibaca sebagai <b>NaN</b>, penanda kosong di pandas." },
        `<aside class="tips"><p>Kalau tebakan <code>read_csv</code> salah, tentukan sendiri saat membaca: <code>pd.read_csv(path, dtype={"phone": "str"})</code> menjaga nol di depan nomor telepon pelanggan, yang di bab sebelumnya hilang karena dibaca sebagai angka (<code>087883032573</code> tetap utuh).</p></aside>`,
      ],
      cek: {
        q: "Sebuah kolom jumlah barang berisi <code>3</code>, <code>5</code>, dan satu teks <code>dua</code>. Kamu menjalankan <code>read_csv</code>, lalu <code>.sum()</code>. Apa yang patut kamu waspadai?",
        opsi: [
          { t: "Kolomnya menjadi teks, dan sum menempelkan isinya", benar: true, kenapa: "Satu nilai bukan angka membuat seluruh kolom dibaca sebagai teks. Tidak ada error, hanya hasil yang aneh." },
          { t: "Teksnya dilewati, sehingga total angkanya tetap benar", kenapa: "pandas tidak memilih-milih: seluruh kolom menjadi teks." },
          { t: "read_csv berhenti dengan error di baris bermasalah", kenapa: "Berkas tetap terbaca tanpa peringatan. Periksa dtype setelah membaca." },
        ],
      },
    },
    {
      title: "Berapa barang berbeda di berkas ini?",
      isi: [
        `<p>Sebelum menyentuh harga, hitung dulu barangnya. Pemasok menulis kode produk sesukanya: <code> tk-10931</code> (ada spasi di depan), <code>TK10812</code> (tanpa tanda minus, dan di berkas masih diikuti spasi: <code>'TK10812 '</code>). Komputer menganggap setiap tulisan sebagai kode yang berbeda.</p>
<p>Kolom <code>str</code> punya metode teks lewat <code>.str</code>. Metode itu jalan untuk semua baris sekaligus, dan yang kosong dilewati. Polanya sama dengan yang kamu pakai di SQL: <code>.str.strip()</code> = TRIM, <code>.str.upper()</code> = UPPER, <code>.str.replace("-", "", regex=False)</code> = REPLACE, dan <code>.str[2:]</code> mengambil teks mulai posisi 2 (karakter ketiga), seperti SUBSTRING.</p>`,
        { lang: "py", code: `${CONTOH}
sku = "TK-" + contoh["sku_text"].str.strip().str.upper().str.replace("-", "", regex=False).str[2:]
print(pd.DataFrame({"mentah": contoh["sku_text"], "bersih": sku}).to_string(index=False))`, note: "Metode dirangkai dari kiri ke kanan: buang spasi, huruf besar, buang minus, ambil sesudah <code>TK</code>, lalu pasang lagi <code>TK-</code>. Baris 24 dan 55 sekarang jelas kembar." },
        `<p><code>regex=False</code> menyuruh pandas membaca teks yang dicari apa adanya, bukan sebagai pola khusus (<i>regular expression</i>).</p>`,
        { lang: "py", code: `import pandas as pd

u = pd.read_csv("/data/raw/supplier_price_upload.csv")
sku = "TK-" + u["sku_text"].str.strip().str.upper().str.replace("-", "", regex=False).str[2:]
print(u["sku_text"].nunique(), sku.nunique())
print(u["supplier"].nunique(), u["supplier"].str.strip().str.upper().nunique())`, note: "Kode berbeda turun dari 58 menjadi 54, sama dengan <code>count(distinct …)</code> di SQL. Nama pemasok pun turun dari 5 tulisan menjadi 3." },
      ],
      cek: {
        q: "Kamu menulis <code>u[\"sku_text\"].str.upper()</code> saja, lalu menghitung kode unik. Kenapa angkanya masih terlalu besar?",
        opsi: [
          { t: "Spasi dan tanda minus masih membedakan tulisan", benar: true, kenapa: "Huruf sudah seragam, tetapi TK10812 dengan spasi di ujung tetap teks lain dari TK-10812." },
          { t: "upper mengubah angka di dalam kode menjadi huruf", kenapa: "Huruf besar hanya berlaku untuk huruf. Angka tidak berubah." },
          { t: "nunique menghitung setiap baris sebagai unik", kenapa: "nunique menghitung nilai berbeda, bukan baris." },
        ],
      },
      latihan: ["py-06-04"],
    },
    {
      title: "Bagaimana harga menjadi angka?",
      isi: [
        `<p>Total tadi salah karena harga masih teks. Aturannya sama seperti fungsimu dulu: buang <code>,00</code> di akhir lebih dulu, baru "Rp", spasi, titik, dan koma. <code>.str.removesuffix(",00")</code> membuang akhiran itu hanya kalau ada.</p>`,
        { lang: "py", code: `${CONTOH}
teks = (contoh["price_text"].str.removesuffix(",00")
        .str.replace("Rp", "", regex=False).str.replace(" ", "", regex=False)
        .str.replace(".", "", regex=False).str.replace(",", "", regex=False))
harga = pd.to_numeric(teks, errors="coerce")
print(harga)`, note: "Enam harga menjadi angka, dan baris 2 yang memang kosong tetap NaN. Tipenya <code>float64</code> (angka desimal). Angka di kiri adalah label baris dari tabel asal." },
        `<p><code>pd.to_numeric</code> mengubah teks menjadi angka. Dengan <code>errors="coerce"</code> (memaksa), teks yang gagal diubah menjadi NaN, bukan menghentikan program. Jadi kamu bisa menghitung yang gagal lalu memeriksanya. Cara lain, <code>astype("float64")</code>, langsung gagal dengan <code>ValueError</code> kalau ada satu saja yang bukan angka.</p>`,
        { lang: "py", code: `${CONTOH}
contoh["price_text"].astype("float64")`, galat: "ValueError" },
        `<h3>Rupiah tidak perlu desimal</h3>
<p>Hasilnya <code>float64</code>, karena penanda kosong NaN disimpan sebagai bilangan pecahan. Satu sel kosong saja membuat seluruh kolom bulat ikut menjadi pecahan. Tipe <b>Int64</b> (huruf I besar) adalah bilangan bulat yang boleh kosong. Kosongnya tampil sebagai <code>&lt;NA&gt;</code>.</p>`,
        { lang: "py", code: `${BERSIH}
bersih["harga"] = bersih["harga"].astype("Int64")
print(bersih["harga"].head(3))
print("terisi:", bersih["harga"].count(), "| kosong:", bersih["harga"].isna().sum())
print("total:", bersih["harga"].sum())`, note: "Sekarang 61 baris diproses: 60 harga terisi, 1 kosong, total 7499000. Sama dengan <code>sum(harga)</code> di SQL." },
        `<p>Tanpa dibersihkan sama sekali, 43 dari 61 harga gagal diubah dan 1 memang kosong. Dari 17 yang lolos, 7 malah salah tanpa pesan apa pun: <code>229.900</code> terbaca 229.9, seribu kali lebih kecil. Kolom <code>handled_by</code> di <code>app.orders</code> (nomor staf yang menangani pesanan) mengalami hal yang sama: karena 10589 pesanan tidak ditangani staf, ia dibaca <code>float64</code>, dan <code>astype("Int64")</code> mengembalikannya ke bilangan bulat. Nomor yang sangat besar bahkan bisa berubah nilainya kalau disimpan sebagai pecahan.</p>`,
      ],
      cek: {
        q: "Rekanmu membuang koma <b>sebelum</b> memotong <code>,00</code>. Apa nasib <code>Rp141.900,00</code>?",
        opsi: [
          { t: "Menjadi 14190000, seratus kali lipat", benar: true, kenapa: "Koma sudah hilang, jadi akhiran <code>,00</code> tidak ditemukan dan dua nol itu ikut menjadi angka." },
          { t: "Menjadi NaN karena formatnya rusak", kenapa: "Sisanya tetap angka, sehingga tidak ada yang gagal. Itu yang berbahaya." },
          { t: "Tetap 141900, urutan tidak penting", kenapa: "Urutan penting: setiap langkah mengubah teks yang dilihat langkah berikutnya." },
        ],
      },
      latihan: ["py-06-02", "py-06-05", "py-06-07"],
    },
    {
      title: "Sejak kapan harganya berlaku?",
      isi: [
        `<p>Kolom tanggal punya dua gaya: <code>29/09/2025</code> dan <code>2025-09-16</code>. Ada jalan pintas yang kelihatannya pas: <code>format="mixed"</code> menebak setiap baris, dan <code>dayfirst=True</code> berarti "utamakan hari di depan". Lihat baris 3, yang berbunyi <code>2025-09-02</code>.</p>`,
        { lang: "py", code: `${CONTOH}
teks = contoh["effective_date_text"]
tebak = pd.to_datetime(teks, format="mixed", dayfirst=True)
print(pd.DataFrame({"teks": teks, "dibaca": tebak}).to_string(index=False))`, note: "Baris 3 (<code>2025-09-02</code>) terbaca 9 Februari, bukan 2 September. Tidak ada error." },
        `<p>Di seluruh berkas, cara ini salah membaca 17 tanggal. Tanpa <code>format=</code> pun buruk: pandas menebak dari nilai pertama yang terisi, lalu berhenti dengan error di baris 2. Jalan yang benar: tulis <code>format=</code> untuk tiap gaya. <code>%d</code> hari, <code>%m</code> bulan, <code>%Y</code> tahun empat angka. Yang tidak cocok menjadi <b>NaT</b> (<i>not a time</i>, tanggal kosong), lalu <code>fillna</code> mengisinya dari hasil format kedua.</p>`,
        { lang: "py", code: `import pandas as pd

u = pd.read_csv("/data/raw/supplier_price_upload.csv")
teks = u["effective_date_text"]
tgl = pd.to_datetime(teks, format="%d/%m/%Y", errors="coerce").fillna(
      pd.to_datetime(teks, format="%Y-%m-%d", errors="coerce"))
print(tgl.dtype, "| kosong:", tgl.isna().sum())
print("paling awal:", tgl.min(), "| paling akhir:", tgl.max())`, note: "Semua 61 tanggal terbaca, dari 1 September sampai 11 Oktober 2025. <code>datetime64[us]</code> artinya tanggal-jam dengan satuan mikrodetik (sepersejuta detik), bawaan pandas 3." },
        `<h3>Berapa harga mulai berlaku tiap bulan?</h3>
<p>Tanggal asli punya metode lewat <code>.dt</code>, misalnya <code>.dt.year</code> (tahun) dan <code>.dt.month</code> (nomor bulan), setara EXTRACT. Untuk meringkas per bulan, pakai <code>resample("MS", on="kolom")</code>: <code>"MS"</code> (<i>month start</i>) mengelompokkan per bulan dan melabelinya dengan tanggal 1, seperti <code>date_trunc('month', …)</code>. <code>on=</code> menyebut kolom tanggalnya.</p>`,
        { lang: "py", setup: BERSIH, siap: SUDAH, code: `print(bersih["berlaku_mulai"].dt.month.value_counts().sort_index())
print(bersih.resample("MS", on="berlaku_mulai")["row_no"].count())`, note: "Dua cara, angka sama: 50 baris berlaku di September dan 11 di Oktober. Untuk <code>app.orders</code>, pola yang sama setelah <code>to_datetime</code> memberi jumlah pesanan per bulan." },
      ],
      cek: {
        q: "Sebuah berkas berisi <code>2025-10-07</code>. Kamu membacanya dengan <code>format=\"mixed\", dayfirst=True</code> tanpa error. Apa langkah yang benar?",
        opsi: [
          { t: "Tulis format tiap gaya secara terang-terangan", benar: true, kenapa: "Dengan format yang jelas, tahun-bulan-hari tidak pernah ditukar." },
          { t: "Percayai hasilnya karena tidak ada error", kenapa: "Kesalahan baca tanggal tidak memunculkan error. Itu jebakannya." },
          { t: "Hapus saja semua baris bertanda minus", kenapa: "Tanggalnya sah. Yang salah cara membacanya." },
        ],
      },
      latihan: ["py-06-03", "py-06-06"],
    },
    {
      title: "Berapa pesanan masuk setiap bulan?",
      topik: "to_datetime, .dt, resample",
      isi: [
        `<p>Tim pembelian lalu bertanya soal penjualan: "Berapa pesanan per bulan tahun ini?" Kolom <code>order_ts</code> di <code>orders.csv</code> masih teks, jadi ubah dulu. Bentuknya tahun-bulan-hari jam:menit:detik, ditulis <code>"%Y-%m-%d %H:%M:%S"</code> (<code>%H</code> jam, <code>%M</code> menit, <code>%S</code> detik).</p>`,
        { lang: "py", code: `import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
o["order_ts"] = pd.to_datetime(o["order_ts"], format="%Y-%m-%d %H:%M:%S")
print(o["order_ts"].dt.year.value_counts().sort_index())

o25 = o[o["order_ts"] >= "2025-01-01"]
per_bulan = o25.resample("MS", on="order_ts")["order_id"].count()
print(per_bulan)`, note: "6387 pesanan di 2024 dan 5620 di 2025. Jumlah per bulan 2025 (546 di Januari sampai 590 di Oktober) sama dengan <code>select date_trunc('month', order_ts), count(*) … group by 1</code>. Sesudah kolomnya bertipe tanggal, syarat bisa ditulis <code>&gt;= \"2025-01-01\"</code>." },
        `<p><code>.dt.year</code> memberi tahun tiap baris, lalu <code>value_counts()</code> menghitungnya. <code>resample</code> memberi satu baris per bulan, termasuk bulan yang pesanannya nol, sehingga lubang di data kelihatan.</p>`,
      ],
      cek: {
        q: "Kamu menjalankan <code>resample(\"MS\", on=\"order_ts\")</code> saat <code>order_ts</code> masih teks. Apa yang harus dibereskan?",
        opsi: [
          { t: "Ubah kolomnya ke tanggal dengan to_datetime", benar: true, kenapa: "resample mengelompokkan menurut waktu, jadi kolomnya harus bertipe tanggal." },
          { t: "Urutkan teksnya dulu dari yang terlama", kenapa: "Teks yang terurut tetap teks. resample tetap tidak bisa memakainya." },
          { t: "Ganti \"MS\" dengan nama bulan yang dicari", kenapa: "\"MS\" adalah ukuran kelompok, yaitu per bulan, bukan nama bulan." },
        ],
      },
      latihan: ["py-06-08"],
    },
    {
      title: "Kiriman berikutnya dibuka, dan langsung error",
      topik: "sep=, skiprows, header, names",
      isi: [
        `<p>Pemasok lain mengirim berkas sendiri. Baris pertamanya judul laporan, dan pemisah kolomnya titik koma, bukan koma. Berkas contohnya kita tulis dulu ke folder <code>/kerja</code> supaya bisa dibaca.</p>`,
        { lang: "py", code: `import pandas as pd

open("/kerja/pemasok.csv", "w").write("""LAPORAN HARGA
sku;harga;stok
TK-10812;1.234,50;5
TK-10931;34.900,00;-
TK-11002;12.000,00;tidak ada
""")
try:
    pd.read_csv("/kerja/pemasok.csv")
except Exception as e:
    print(type(e).__name__)
    print(e)`, note: "Errornya <code>ParserError</code>, artinya berkas tidak bisa dipecah menjadi kolom. Pemisah bawaan <code>read_csv</code> adalah koma. Baris judul terbaca sebagai satu kolom, lalu baris ketiga yang punya koma di harganya dianggap dua kolom." },
        `<p>Beri tahu bentuk berkasnya: <code>sep=";"</code> untuk pemisah, dan <code>skiprows=1</code> untuk melewati satu baris di atas judul kolom.</p>`,
        { lang: "py", code: `import pandas as pd

open("/kerja/pemasok.csv", "w").write("""LAPORAN HARGA
sku;harga;stok
TK-10812;1.234,50;5
TK-10931;34.900,00;-
TK-11002;12.000,00;tidak ada
""")
p = pd.read_csv("/kerja/pemasok.csv", sep=";", skiprows=1)
print(p.to_string(index=False))
print(p.dtypes)`, note: "Tabelnya sudah benar, tetapi <code>harga</code> dan <code>stok</code> masih teks." },
        `<p>Berkas tanpa baris judul kolom dibaca dengan <code>header=None</code> dan <code>names=[...]</code>. Tanpa itu, baris data pertama dipakai sebagai nama kolom dan hilang dari data.</p>`,
        { lang: "py", code: `import pandas as pd

open("/kerja/polos.csv", "w").write("TK-10812,100\\nTK-10931,200\\n")
print(len(pd.read_csv("/kerja/polos.csv")))
print(pd.read_csv("/kerja/polos.csv", header=None, names=["sku", "harga"]))`, note: "Cara pertama hanya menyisakan 1 baris data dari 2, tanpa error." },
      ],
      cek: {
        q: "Berkas dibaca tanpa error, tetapi hasilnya hanya satu kolom bernama <code>sku;harga;stok</code>. Apa yang kurang?",
        opsi: [
          { t: "Parameter <code>sep=\";\"</code>", benar: true, kenapa: "Tanpa sep, pandas mencari koma, sehingga seluruh baris menjadi satu kolom." },
          { t: "Parameter <code>skiprows=1</code>", kenapa: "Melewati baris tidak mengubah pemisah kolom." },
          { t: "Parameter <code>header=None</code>", kenapa: "Itu soal baris judul, bukan soal cara memisah kolom." },
        ],
      },
      latihan: ["py-06-15"],
    },
    {
      title: "1.234,50 itu seribu atau satu koma dua?",
      topik: "decimal, thousands, na_values, keep_default_na",
      isi: [
        `<p>Di berkas itu titik memisahkan ribuan dan koma menandai desimal, kebiasaan Indonesia. Bawaan pandas kebalikannya. Daripada membersihkan teks sendiri, sebutkan saat membaca: <code>thousands="."</code> dan <code>decimal=","</code>. Kata yang dipakai pemasok untuk "kosong" disebut lewat <code>na_values</code>.</p>`,
        { lang: "py", code: `import pandas as pd

open("/kerja/pemasok.csv", "w").write("""sku;harga;stok
TK-10812;1.234,50;5
TK-10931;34.900,00;-
TK-11002;12.000,00;tidak ada
""")
p = pd.read_csv("/kerja/pemasok.csv", sep=";", decimal=",", thousands=".",
                na_values=["-", "tidak ada"])
print(p.to_string(index=False))
print(p.dtypes)`, note: "Sekarang <code>harga</code> dan <code>stok</code> berupa angka. <code>-</code> dan <code>tidak ada</code> menjadi NaN. <code>stok</code> bertipe <code>float64</code> karena ada yang kosong." },
        `<h3>Teks yang otomatis dianggap kosong</h3>
<p>Tanpa diminta pun pandas sudah menganggap beberapa tulisan sebagai kosong, antara lain <code>NA</code>, <code>N/A</code>, <code>null</code>, <code>NaN</code>, dan sel tanpa isi. Ini menggigit kalau <code>NA</code> adalah data sungguhan, misalnya kode negara Namibia.</p>`,
        { lang: "py", code: `import pandas as pd

open("/kerja/negara.csv", "w").write("kode,nama\\nNA,Namibia\\nID,Indonesia\\n,belum diisi\\n")
print(pd.read_csv("/kerja/negara.csv")["kode"].isna().sum())
aman = pd.read_csv("/kerja/negara.csv", keep_default_na=False, na_values=[""])
print(aman["kode"].tolist())`, note: "Cara bawaan menghitung 2 sel kosong, padahal yang benar-benar kosong hanya 1. <code>keep_default_na=False</code> mematikan daftar bawaan, lalu <code>na_values</code> menyebut sendiri apa yang dianggap kosong." },
      ],
      cek: {
        q: "Berkas berisi harga <code>1.500</code> yang berarti seribu lima ratus. Dibaca dengan bawaan, apa jadinya?",
        opsi: [
          { t: "Terbaca 1.5, tanpa error", benar: true, kenapa: "Bawaan menganggap titik sebagai tanda desimal. Sebutkan thousands untuk berkas seperti ini." },
          { t: "Berhenti dengan ParserError", kenapa: "Bentuknya angka yang sah, jadi tidak ada yang menolak." },
          { t: "Terbaca sebagai teks utuh", kenapa: "1.500 adalah angka desimal yang sah menurut bawaan pandas." },
        ],
      },
      latihan: ["py-06-16"],
    },
    {
      title: "Tanggal dibaca sekalian saat membuka berkas",
      topik: "parse_dates, date_format",
      isi: [
        `<p><code>read_csv</code> bisa mengubah tanggal langsung: <code>parse_dates=["kolom"]</code> menyebut kolomnya, dan <code>date_format=</code> menyebut bentuknya. Coba dulu tanpa <code>date_format</code>, pada berkas berisi 1 dan 2 Oktober dalam bentuk hari/bulan/tahun.</p>`,
        { lang: "py", code: `import pandas as pd

open("/kerja/tgl.csv", "w").write("no,berlaku\\n1,01/10/2025\\n2,02/10/2025\\n")
salah = pd.read_csv("/kerja/tgl.csv", parse_dates=["berlaku"])
benar = pd.read_csv("/kerja/tgl.csv", parse_dates=["berlaku"], date_format="%d/%m/%Y")
print(salah["berlaku"].dt.month.tolist())
print(benar["berlaku"].dt.month.tolist())`, tebak: "Bulan berapa yang terbaca tanpa date_format?", note: "Tanpa bentuk yang disebut, 1 dan 2 Oktober terbaca sebagai Januari dan Februari. Tidak ada error maupun peringatan." },
        `<p>Ada kejutan kedua. Kalau ada nilai yang tidak bisa diubah, <code>parse_dates</code> tidak berhenti: kolomnya <b>tetap teks</b>.</p>`,
        { lang: "py", code: `import pandas as pd

open("/kerja/tgl.csv", "w").write("no,berlaku\\n1,2025-10-01\\n2,besok\\n")
t = pd.read_csv("/kerja/tgl.csv", parse_dates=["berlaku"])
print(t["berlaku"].dtype)
tgl = pd.to_datetime(t["berlaku"], format="%Y-%m-%d", errors="coerce")
print(t.loc[tgl.isna(), "no"].tolist())`, note: "Jenisnya masih <code>str</code>. Dengan <code>to_datetime</code> dan <code>errors=\"coerce\"</code>, baris yang rusak bisa ditunjuk." },
        `<div class="tw"><table class="t"><tr><th>Cara</th><th>Pakai saat</th></tr>
<tr><td><code>parse_dates</code> + <code>date_format</code></td><td>Berkas dipercaya dan bentuk tanggalnya satu</td></tr>
<tr><td>Baca sebagai teks, lalu <code>to_datetime(…, format=, errors="coerce")</code></td><td>Data kotor, kamu perlu tahu baris mana yang gagal</td></tr></table></div>`,
      ],
      cek: {
        q: "Sesudah <code>read_csv(…, parse_dates=[\"tgl\"])</code>, <code>.dt.month</code> malah memunculkan error. Apa penyebab yang paling mungkin?",
        opsi: [
          { t: "Ada nilai rusak sehingga kolomnya tetap teks", benar: true, kenapa: "parse_dates diam saja saat gagal. Periksa dtype setelah membaca." },
          { t: "parse_dates hanya mengubah nama kolom", kenapa: "parse_dates mengubah isi menjadi tanggal kalau semua nilainya cocok." },
          { t: "Atribut .dt hanya ada untuk kolom angka", kenapa: ".dt justru untuk kolom bertipe tanggal." },
        ],
      },
      latihan: ["py-06-17"],
    },
    {
      title: "Ambil kolom yang perlu, dengan tipe yang benar",
      topik: "usecols, dtype=, nrows",
      isi: [
        `<p>Berkas dari sistem lain sering berisi puluhan kolom. <code>usecols=[...]</code> membaca yang disebut saja, <code>dtype={...}</code> menetapkan tipenya sejak awal, dan <code>nrows=</code> membaca beberapa baris pertama untuk mengintip berkas besar.</p>
<p>Contoh paling terasa adalah telepon pelanggan. Di <a href="#py-05">bab sebelumnya</a>, nol di depannya hilang karena dibaca sebagai angka.</p>`,
        { lang: "py", code: `import pandas as pd

tebak = pd.read_csv("/data/app/customers.csv")
paksa = pd.read_csv("/data/app/customers.csv", usecols=["customer_id", "phone"],
                    dtype={"phone": "str"})
print(tebak["phone"].head(3).tolist())
print(paksa["phone"].head(3).tolist())
print(paksa.shape, paksa["phone"].isna().sum())
print(pd.read_csv("/data/app/customers.csv", nrows=2).shape[0])`, note: "Telepon pelanggan 1 kembali menjadi <code>087883032573</code>. 65 telepon kosong tetap NaN. Nama di <code>usecols</code> yang tidak ada di berkas memunculkan <code>ValueError</code>." },
        `<p><code>dtype</code> juga menjadi penjaga: <code>dtype={"qty": "int64"}</code> membuat pembacaan gagal dengan <code>ValueError</code> kalau ada teks seperti <code>x</code> di kolom itu. Untuk kolom bulat yang boleh kosong, tulis <code>"Int64"</code>.</p>`,
      ],
      cek: {
        q: "Kolom kode pos diisi angka, sebagian diawali nol. Bagaimana membacanya?",
        opsi: [
          { t: "<code>dtype={\"kode_pos\": \"str\"}</code>", benar: true, kenapa: "Teks disimpan apa adanya, termasuk nol di depan." },
          { t: "<code>dtype={\"kode_pos\": \"Int64\"}</code>", kenapa: "Itu tetap angka, jadi nol di depan hilang." },
          { t: "<code>usecols=[\"kode_pos\"]</code>", kenapa: "usecols hanya memilih kolom, tidak mengubah cara menebak tipenya." },
        ],
      },
      latihan: ["py-06-18"],
    },
    {
      title: "Namanya jadi CafÃ©",
      topik: "encoding, UnicodeDecodeError",
      isi: [
        `<p>Di <a href="#py-04">bab berkas</a> kamu sudah bertemu encoding: cara huruf disimpan sebagai byte. Berkas yang disimpan Excel lama di Windows sering memakai <code>cp1252</code>, sedangkan <code>read_csv</code> menganggap berkas berbentuk UTF-8.</p>`,
        { lang: "py", code: `import pandas as pd

open("/kerja/excel.csv", "w", encoding="cp1252").write("sku,nama\\nTK-1,Café\\n")
pd.read_csv("/kerja/excel.csv")`, galat: "UnicodeDecodeError" },
        `<p>Sebutkan encoding yang benar. Kesalahan sebaliknya lebih licik: berkas UTF-8 yang dibaca sebagai <code>cp1252</code> tidak error, hurufnya saja yang rusak.</p>`,
        { lang: "py", code: `import pandas as pd

open("/kerja/excel.csv", "w", encoding="cp1252").write("sku,nama\\nTK-1,Café\\n")
open("/kerja/utf8.csv", "w", encoding="utf-8").write("sku,nama\\nTK-1,Café\\n")
print(pd.read_csv("/kerja/excel.csv", encoding="cp1252")["nama"][0])
print(pd.read_csv("/kerja/utf8.csv", encoding="cp1252")["nama"][0])`, note: "Baris pertama benar, baris kedua menjadi <code>CafÃ©</code>. Tanyakan encoding ke pengirim; menebak lalu tidak memeriksa huruf beraksen adalah cara data rusak masuk ke laporan." },
      ],
      cek: {
        q: "Nama produk di laporan tampil sebagai <code>CrÃ¨me</code>. Apa yang terjadi?",
        opsi: [
          { t: "Berkas UTF-8 dibaca dengan encoding lain", benar: true, kenapa: "Satu huruf beraksen disimpan UTF-8 sebagai dua byte, lalu tiap byte dibaca sebagai huruf sendiri." },
          { t: "Berkas cp1252 dibaca sebagai UTF-8", kenapa: "Itu biasanya memunculkan UnicodeDecodeError, bukan huruf ganda." },
          { t: "Kolomnya perlu diubah menjadi str", kenapa: "Kolomnya sudah teks. Yang salah cara byte diterjemahkan." },
        ],
      },
      latihan: ["py-06-19"],
    },
    {
      title: "Satu baris kelebihan koma",
      topik: "on_bad_lines",
      isi: [
        `<p>Nama barang <code>Teh, hijau</code> ditulis tanpa tanda kutip. Baris itu jadi punya kolom lebih banyak daripada judulnya, dan seluruh berkas ditolak.</p>`,
        { lang: "py", code: `import pandas as pd

open("/kerja/rusak.csv", "w").write("sku,nama,harga\\nTK-1,Kopi,100\\nTK-2,Teh, hijau,200\\nTK-3,Gula\\nTK-4,Susu,400\\n")
try:
    pd.read_csv("/kerja/rusak.csv")
except Exception as e:
    print(type(e).__name__)
    print(e)`, note: "Pesannya menyebut nomor baris dan jumlah kolom yang ditemukan." },
        `<p><code>on_bad_lines</code> mengatur baris yang kolomnya <b>kelebihan</b>: <code>"error"</code> (bawaan), <code>"warn"</code> (lewati dan beri peringatan), atau <code>"skip"</code> (lewati diam-diam). Baris yang kolomnya <b>kurang</b> bukan baris rusak bagi pandas: ia diisi NaN. Kalau ingin menyimpan baris yang dibuang, beri sebuah fungsi dengan <code>engine="python"</code>.</p>`,
        { lang: "py", code: `import pandas as pd

open("/kerja/rusak.csv", "w").write("sku,nama,harga\\nTK-1,Kopi,100\\nTK-2,Teh, hijau,200\\nTK-3,Gula\\nTK-4,Susu,400\\n")
ditolak = []
def catat(potongan):
    ditolak.append(potongan)
    return None

t = pd.read_csv("/kerja/rusak.csv", on_bad_lines=catat, engine="python")
print(t.to_string(index=False))
print(ditolak)`, note: "Fungsi menerima isi baris sebagai list. Mengembalikan <code>None</code> berarti baris itu dibuang. Baris TK-3 masuk dengan harga kosong." },
        `<aside class="jebak"><p><code>"skip"</code> menghilangkan data tanpa jejak. Kalau terpaksa dipakai, bandingkan jumlah baris hasil dengan jumlah baris berkas.</p></aside>`,
      ],
      cek: {
        q: "Laporan harian memakai <code>on_bad_lines=\"skip\"</code>. Totalnya pelan-pelan lebih kecil daripada catatan gudang. Apa yang sebaiknya diubah?",
        opsi: [
          { t: "Catat baris yang ditolak, lalu laporkan", benar: true, kenapa: "Baris bermasalah bisa diperbaiki pengirim hanya kalau ada yang melihatnya." },
          { t: "Tambahkan sep=\",\" supaya lebih tegas", kenapa: "Koma sudah bawaan. Masalahnya ada di isi baris." },
          { t: "Baca berkasnya dua kali lalu dijumlahkan", kenapa: "Itu menggandakan data yang lolos, bukan menemukan yang hilang." },
        ],
      },
      latihan: ["py-06-20"],
    },
    {
      title: "Sel kosong: dibuang atau diisi?",
      topik: "dropna, fillna, astype",
      isi: [
        `<p>Berkas sudah terbaca. Sekarang ada sel kosong, dan keputusannya milik orang yang memakai angkanya: dibuang barisnya, diisi, atau dibiarkan. <code>dropna()</code> membuang baris yang punya kosong di kolom mana pun, <code>dropna(subset=[...])</code> hanya memperhatikan kolom tertentu, dan <code>fillna</code> mengisi.</p>`,
        { lang: "py", code: `import pandas as pd

t = pd.DataFrame({"sku": ["TK-1", "TK-2", None], "harga": [100.0, None, 300.0], "stok": [5, None, None]})
print(len(t), len(t.dropna()), len(t.dropna(subset=["sku"])))
print(t.fillna({"stok": 0}).to_string(index=False))`, note: "Dari 3 baris, <code>dropna()</code> polos menyisakan 1 saja. <code>fillna</code> dengan dict mengisi kolom yang disebut, sisanya tetap kosong." },
        `<p>Jangan mengisi harga kosong dengan 0 tanpa bertanya: rata-rata dan total ikut berubah, dan "belum ada harga" menjadi "gratis".</p>
<h3>Mengubah tipe kolom yang punya kosong</h3>
<p><code>astype("int64")</code> menolak kolom yang masih punya NaN. <code>"Int64"</code> menerimanya. Dua hal lain tentang <code>astype</code> yang sering mengejutkan:</p>`,
        { lang: "py", code: `import pandas as pd

kosong = pd.Series([5.0, None])
try:
    kosong.astype("int64")
except ValueError:
    print("int64 menolak NaN")
print(kosong.astype("Int64").tolist())
print(pd.Series([1.9, -1.9]).astype("int64").tolist())
print(pd.Series(["False", ""]).astype("bool").tolist())`, note: "Desimal dipotong, bukan dibulatkan. Dan teks <code>\"False\"</code> menjadi True, karena setiap teks yang tidak kosong dianggap benar." },
      ],
      cek: {
        q: "Kolom <code>stok</code> berisi 3 angka dan 1 NaN, dan hasil akhirnya harus bilangan bulat tanpa mengarang angka. Apa yang dipakai?",
        opsi: [
          { t: "<code>astype(\"Int64\")</code>", benar: true, kenapa: "Kosongnya tetap kosong, dan angka lainnya bulat." },
          { t: "<code>fillna(0).astype(\"int64\")</code>", kenapa: "Itu mengarang stok nol untuk data yang tidak diketahui." },
          { t: "<code>astype(\"int64\")</code>", kenapa: "int64 tidak bisa menyimpan NaN, jadi muncul error." },
        ],
      },
      latihan: ["py-06-21"],
    },
    {
      title: "Nama barang yang ditulis sesukanya",
      topik: ".str.contains, split, extract, lower, len, fullmatch",
      isi: [
        `<p>Selain kode, nama barang dari pemasok juga berantakan. Tim gudang ingin mencari semua barang kopi dan mengambil beratnya.</p>`,
        { lang: "py", code: `import pandas as pd

nama = pd.Series(["  Kopi  Arabika 200g ", "teh HIJAU 25 kantong", None])
rapi = nama.str.strip().str.replace(r"\\s+", " ", regex=True).str.lower()
print(rapi.tolist())
print(rapi.str.contains("kopi", na=False).tolist())
print(rapi.str.len().tolist())`, note: "<code>r\"\\s+\"</code> adalah pola untuk satu spasi atau lebih, sehingga <code>regex=True</code>. <code>na=False</code> membuat sel kosong dijawab False, supaya hasilnya aman dipakai sebagai mask." },
        `<p><code>.str.split(" ", n=1, expand=True)</code> memecah teks menjadi beberapa kolom. <code>.str.extract(pola)</code> mengambil bagian yang cocok dengan pola di dalam tanda kurung. <code>\\d+</code> berarti satu digit atau lebih. Aturan penulisan seperti itu disebut <b>pola teks</b>.</p>`,
        { lang: "py", code: `import pandas as pd

nama = pd.Series(["kopi arabika 200g", "teh hijau 25 kantong"])
print(nama.str.split(" ", n=1, expand=True))
print(nama.str.extract(r"(\\d+)g")[0].tolist())

kode = pd.Series(["TK-10812", "TK-1081"])
print(kode.str.fullmatch(r"TK-\\d{5}").tolist())`, note: "Hasil <code>extract</code> berupa teks, dan NaN kalau tidak cocok. <code>fullmatch</code> memeriksa apakah <b>seluruh</b> teks sesuai pola: <code>\\d{5}</code> berarti tepat lima digit." },
      ],
      cek: {
        q: "<code>df[df[\"nama\"].str.contains(\"kopi\")]</code> gagal karena kolomnya punya sel kosong. Apa yang ditambahkan?",
        opsi: [
          { t: "<code>na=False</code> di dalam contains", benar: true, kenapa: "Sel kosong dijawab False, sehingga semua jawaban berupa True atau False." },
          { t: "<code>regex=False</code> di dalam contains", kenapa: "Itu mengatur cara membaca pola, bukan sel kosong." },
          { t: "<code>.str.strip()</code> sesudah contains", kenapa: "contains menghasilkan True/False, bukan teks yang bisa dirapikan." },
        ],
      },
      latihan: ["py-06-22"],
    },
    {
      title: "Baris 55 terasa pernah dilihat",
      isi: [
        `<p>Baris 24 dan 55 isinya sama: kode, harga, dan tanggal. Di SQL dulu kamu menghapus kembaran seperti itu dan menyimpan nomor baris terkecil. Di pandas: <code>drop_duplicates(subset=[…], keep=…)</code>.</p>`,
        { lang: "py", setup: BERSIH, siap: SUDAH, code: `unik = bersih.drop_duplicates(subset=["sku", "harga", "berlaku_mulai"], keep="first")
print("tersisa:", len(unik), "dari", len(bersih))
print("terbuang:", sorted(set(bersih["row_no"]) - set(unik["row_no"])))`, note: "Tujuh baris terbuang (55 sampai 61), tersisa 54. Kolom <code>sku</code> yang sudah dirapikan penting: baris 24 dan 55 baru kembar setelah dibersihkan." },
        `<p><code>subset</code> menentukan kolom yang dibandingkan; tanpa <code>subset</code>, semua kolom. <code>keep="first"</code> (bawaan) menyimpan yang pertama, <code>"last"</code> yang terakhir, <code>False</code> membuang semua yang punya kembaran. Hasilnya tabel baru.</p>
<h3>Ambil versi terbaru</h3>
<p>Permintaan yang sangat sering: "untuk setiap pemasok, kirim barang yang harganya paling baru berlaku." Urutkan menurut tanggal, lalu <code>keep="last"</code>. Nama pemasok dirapikan dan baris dobel dibuang dulu.</p>`,
        { lang: "py", setup: BERSIH, siap: SUDAH, code: `bersih["pemasok"] = u["supplier"].str.strip().str.upper()
unik = bersih.drop_duplicates(subset=["sku", "harga", "berlaku_mulai"], keep="first")
urut = unik.sort_values(["berlaku_mulai", "row_no"])
terbaru = urut.drop_duplicates(subset="pemasok", keep="last")
print(terbaru[["pemasok", "row_no", "berlaku_mulai"]].to_string(index=False))`, note: "Satu baris per pemasok, yaitu yang tanggal berlakunya paling akhir. <code>sort_values</code> dengan <code>row_no</code> sebagai penentu membuat hasil yang seri pasti." },
        `<p>Pola yang sama dipakai untuk potret pelanggan (<code>raw.customer_snapshot</code>): satu baris per pelanggan, versi terbaru sampai tanggal tertentu. Di sini sampai 30 Juni 2025.</p>`,
        { lang: "py", code: `import pandas as pd

s = pd.read_csv("/data/raw/customer_snapshot.csv")
s["snapshot_date"] = pd.to_datetime(s["snapshot_date"], format="%Y-%m-%d")
juni = s[s["snapshot_date"] <= "2025-06-30"].sort_values("snapshot_date")

terbaru = juni.drop_duplicates(subset="customer_id", keep="last")
terlama = juni.drop_duplicates(subset="customer_id", keep="first")
print("pelanggan:", len(terbaru))
print("terbaru:", terbaru["segment"].value_counts().sort_index().to_dict())
print("salah pilih keep:", terlama["segment"].value_counts().sort_index().to_dict())`, note: "1394 pelanggan sampai 30 Juni. Dengan <code>keep=\"last\"</code>: Gold 129, Reguler 856, Silver 409, sama dengan potret 30 Juni di SQL. Dengan <code>keep=\"first\"</code> setiap pelanggan diambil dari potret pertamanya: Gold 122, Reguler 954, Silver 318. Tidak ada error, hanya angkanya lain." },
      ],
      cek: {
        q: "Kamu mengambil versi terbaru tiap pelanggan dengan <code>drop_duplicates(subset=\"customer_id\")</code> tanpa menyebut <code>keep</code>, pada data urut tanggal naik. Apa yang kamu dapat?",
        opsi: [
          { t: "Versi terlama setiap pelanggan", benar: true, kenapa: "Bawaan keep adalah first, yaitu baris paling atas, yang tanggalnya paling tua." },
          { t: "Versi terbaru setiap pelanggan", kenapa: "Itu terjadi kalau kamu menulis keep=\"last\"." },
          { t: "Hanya pelanggan tanpa kembaran", kenapa: "Itu perilaku keep=False, bukan bawaan." },
        ],
      },
      latihan: ["py-06-10", "py-06-09"],
    },
    {
      title: "Berapa baris yang boleh dipakai?",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Purchasing team, chat</b><p>Please load the new price list into the lakehouse. Report how many rows fail each check, and keep the data types.</p></blockquote>
<p><i>Each check</i> berarti setiap pemeriksaan dilaporkan sendiri-sendiri, bukan hanya totalnya. <i>Keep the data types</i> berarti angka tetap angka dan tanggal tetap tanggal saat disimpan. <b>Lakehouse</b> adalah penyimpanan berkas besar (<i>data lake</i>) yang tabelnya bisa di-query seperti gudang data.</p>
<p>Tiga pemeriksaan: harga terisi, kode produk ada di katalog (<code>app.products</code>), dan bukan baris dobel. Setiap pemeriksaan menghasilkan Series True/False. Gabungkan dengan <code>|</code> (atau), balik dengan <code>~</code> (bukan), dan <code>.sum()</code> menghitung True. <code>.isin(daftar)</code> mirip IN, dan <code>.duplicated()</code> menandai kembaran dengan aturan <code>keep</code> yang sama (<code>.duplicated(subset=…)</code> kalau hanya sebagian kolom).</p>`,
        { lang: "py", setup: BERSIH, siap: SUDAH, code: `p = pd.read_csv("/data/app/products.csv")

harga_kosong = bersih["harga"].isna()
sku_asing = ~bersih["sku"].isin(p["sku"])
dobel = pd.DataFrame({"s": sku, "h": u["price_text"], "t": u["effective_date_text"]}).duplicated()
gagal = harga_kosong | sku_asing | dobel
print("harga kosong:", harga_kosong.sum())
print("kode tidak dikenal:", sku_asing.sum(), bersih.loc[sku_asing, "row_no"].tolist())
print("dobel:", dobel.sum())
print("gagal:", gagal.sum(), "| lolos:", (~gagal).sum())`, note: "1 harga kosong, 4 kode tidak dikenal (baris 51 sampai 54), 7 dobel. Tidak ada baris yang gagal di dua pemeriksaan, jadi 12 gagal dan 49 lolos." },
        `<p>Kalau satu baris gagal di dua pemeriksaan, jumlah total gagal lebih kecil daripada jumlah ketiga angka. Karena itu laporkan keduanya.</p>`,
      ],
      cek: {
        q: "Laporanmu: harga kosong 3, kode asing 5, dobel 2, tetapi total gagal hanya 8, bukan 10. Apa penjelasannya?",
        opsi: [
          { t: "Ada baris yang gagal di lebih dari satu pemeriksaan", benar: true, kenapa: "Gabungan dengan atau menghitung setiap baris sekali, walau ia melanggar dua aturan." },
          { t: "Operator | menjumlahkan lalu membuang sisanya", kenapa: "| menggabung True/False per baris, tidak menjumlah." },
          { t: "Perhitungan sum melewati dua nilai kosong", kenapa: "Series True/False di sini tidak punya nilai kosong." },
        ],
      },
      latihan: ["py-06-13"],
    },
    {
      title: "Baris yang ditolak harus bisa dikembalikan",
      topik: "laporan baris ditolak, to_csv",
      isi: [
        `<p>Tim pembelian membalas laporanmu: "12 baris gagal. Yang mana, dan kenapa?" Angka saja tidak bisa ditindaklanjuti. Kirim barisnya, lengkap dengan alasan, dalam bentuk asli supaya pemasok mengenalinya.</p>`,
        { lang: "py", setup: BERSIH, siap: SUDAH, code: `p = pd.read_csv("/data/app/products.csv")
dobel = pd.DataFrame({"s": sku, "h": u["price_text"], "t": u["effective_date_text"]}).duplicated()

alasan = pd.Series("", index=u.index)
alasan.loc[bersih["harga"].isna()] += "harga kosong; "
alasan.loc[~bersih["sku"].isin(p["sku"])] += "kode tidak dikenal; "
alasan.loc[dobel] += "baris dobel; "

ditolak = u[alasan != ""].copy()
ditolak["alasan"] = alasan[alasan != ""].str.removesuffix("; ")
lolos = bersih[alasan == ""]
ditolak.to_csv("/kerja/ditolak.csv", index=False)
print(len(lolos), "+", len(ditolak), "=", len(u))
print(ditolak["alasan"].value_counts().to_string())`, note: "<code>pd.Series(\"\", index=u.index)</code> membuat kolom teks kosong dengan label yang sama dengan <code>u</code>. Baris yang gagal di dua pemeriksaan akan memuat dua alasan. Jumlah lolos dan ditolak harus sama dengan jumlah baris masuk." },
        `<h3>Mengatur CSV yang ditulis</h3>
<p><code>index=False</code> membuang label baris; tanpa itu muncul kolom tanpa nama yang terbaca kembali sebagai <code>Unnamed: 0</code>. Parameter lain menyesuaikan dengan penerimanya.</p>`,
        { lang: "py", code: `import pandas as pd

t = pd.DataFrame({"sku": ["TK-1", "TK-2"], "berlaku": pd.to_datetime(["2025-09-29", None])})
t.to_csv("/kerja/kirim.csv", sep=";", index=False, na_rep="KOSONG",
         date_format="%d/%m/%Y", encoding="utf-8-sig")
print(open("/kerja/kirim.csv", encoding="utf-8-sig").read())`, note: "<code>sep</code> memilih pemisah, <code>na_rep</code> menulis sesuatu untuk sel kosong, <code>date_format</code> mengatur bentuk tanggal, dan <code>utf-8-sig</code> menambah tanda di awal berkas supaya Excel mengenali UTF-8." },
      ],
      cek: {
        q: "Penerima membuka CSV-mu dan menemukan kolom pertama tanpa judul berisi 0, 1, 2. Apa penyebabnya?",
        opsi: [
          { t: "<code>index=False</code> tidak ditulis", benar: true, kenapa: "Label baris DataFrame ikut ditulis sebagai kolom." },
          { t: "<code>sep</code> tidak ditulis", kenapa: "Tanpa sep, pemisahnya koma. Itu tidak menambah kolom." },
          { t: "<code>na_rep</code> tidak ditulis", kenapa: "Itu hanya mengatur tulisan untuk sel kosong." },
        ],
      },
      latihan: ["py-06-23"],
    },
    {
      title: "Simpan ke CSV, lalu tipenya hilang lagi",
      isi: [
        `<p>Hasil bersih mau disimpan. Kalau kamu menulis CSV, sebagian kerja tadi hilang lagi. Coba tulis, baca lagi, lalu lihat tipenya.</p>`,
        { lang: "py", setup: BERSIH, siap: SUDAH, code: `bersih["harga"] = bersih["harga"].astype("Int64")
bersih.to_csv("/kerja/harga.csv", index=False)
bersih.to_parquet("/kerja/harga.parquet", engine="pyarrow", index=False)

dari_csv = pd.read_csv("/kerja/harga.csv")
dari_pq = pd.read_parquet("/kerja/harga.parquet")
print(pd.DataFrame({"dari CSV": dari_csv.dtypes, "dari Parquet": dari_pq.dtypes}))`, note: "Dari CSV, <code>harga</code> kembali <code>float64</code> dan tanggal kembali teks. Dari Parquet, <code>Int64</code> dan <code>datetime64[us]</code> utuh." },
        `<p>CSV adalah teks yang ditulis baris demi baris dan tidak menyimpan tipe. <b>Parquet</b> adalah format berkas sumber terbuka dari proyek Apache. Isinya bukan teks (disebut berkas biner), dan datanya disimpan per kolom (<b>format kolumnar</b>), beserta tipe tiap kolom. <code>df.to_parquet(path, engine="pyarrow", index=False)</code> menulis, <code>pd.read_parquet(path)</code> membaca. <code>index=False</code> mencegah label baris ikut tertulis.</p>
<h3>Bagaimana dengan ukurannya?</h3>
<p>Berkas 61 baris terlalu kecil untuk dibandingkan. Pakai seluruh <code>app.orders</code>:</p>`,
        { lang: "py", code: `import os
import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
for kolom in ["order_ts", "updated_at"]:
    o[kolom] = pd.to_datetime(o[kolom], format="%Y-%m-%d %H:%M:%S")
o["handled_by"] = o["handled_by"].astype("Int64")
o.to_csv("/kerja/orders.csv", index=False)
o.to_parquet("/kerja/orders.parquet", index=False)
csv = os.path.getsize("/kerja/orders.csv")
pq_ = os.path.getsize("/kerja/orders.parquet")
print(f"CSV: {csv} byte | Parquet: {pq_} byte | {round(pq_ / csv * 100)}%")`, note: "<code>os.path.getsize</code> memberi ukuran berkas dalam byte. Di mesin Dojo, Parquet sekitar 35% ukuran CSV untuk data ini." },
        `<p>Setiap potongan kolom dipadatkan (dikompresi) sendiri, secara bawaan dengan cara bernama <code>snappy</code>. Menurut dokumentasi pandas, teknik kompresinya memperkecil berkas sambil tetap cepat dibaca. Cara lain dipilih dengan <code>compression=</code>: <code>"gzip"</code>, <code>"zstd"</code>, atau <code>None</code> (tidak dipadatkan).</p>`,
        { lang: "py", code: `import os
import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
for cara in ["snappy", "gzip", "zstd", None]:
    o.to_parquet("/kerja/o.parquet", index=False, compression=cara)
    print(cara, os.path.getsize("/kerja/o.parquet"))`, note: "Untuk data ini <code>gzip</code> dan <code>zstd</code> lebih kecil daripada <code>snappy</code>, dan tanpa pemadatan ukurannya lebih dari dua kali <code>snappy</code>. Berkas yang lebih kecil biasanya butuh kerja prosesor lebih banyak saat ditulis." },
      ],
      cek: {
        q: "Analis mengeluh: tanggal di berkas CSV-mu harus diurai ulang setiap kali dibuka. Apa yang kamu ubah?",
        opsi: [
          { t: "Simpan sebagai Parquet, tipe ikut tersimpan", benar: true, kenapa: "Parquet mencatat tipe setiap kolom, jadi pembaca tidak menebak." },
          { t: "Tulis CSV dengan index=False dan nama kolom", kenapa: "CSV tetap teks. index hanya menghilangkan label baris." },
          { t: "Urutkan baris menurut tanggal sebelum ditulis", kenapa: "Urutan tidak mengubah tipe yang dibaca." },
        ],
      },
      latihan: ["py-06-11"],
    },
    {
      title: "Analis hanya butuh dua kolom",
      isi: [
        `<p>Analis membuka berkas harga Parquet-mu hanya untuk melihat kode produk dan harga. Apakah seluruh berkas harus dibaca? Tidak: karena setiap kolom disimpan terpisah, <code>pd.read_parquet(path, columns=[…])</code> mengambil yang diminta saja. Menurut dokumentasi pyarrow, ini bisa jauh lebih cepat daripada membaca seluruh berkas. Contoh tabel lebar di dokumentasi pandas memakai sekitar sepersepuluh memori. Di CSV, nilai semua kolom satu baris berdampingan, jadi tiap baris tetap harus dilewati utuh.</p>
<p>Berkas Parquet terbagi menjadi <b>row group</b> (potongan baris), dan di dalamnya ada satu <i>column chunk</i> (potongan kolom) per kolom. Catatan tentang isinya, disebut <b>metadata</b>, ditulis di akhir berkas: daftar kolom dan tipenya, letak tiap column chunk, dan statistik seperti nilai terkecil, terbesar, serta jumlah kosong. Modul <code>pyarrow.parquet</code> membacanya tanpa membaca data.</p>`,
        { lang: "py", setup: BERSIH, siap: SUDAH, code: `import pyarrow.parquet as pq

bersih.to_parquet("/kerja/harga.parquet", index=False)
print(pd.read_parquet("/kerja/harga.parquet", columns=["sku", "harga"]).shape)

meta = pq.read_metadata("/kerja/harga.parquet")
print("baris:", meta.num_rows, "| kolom:", meta.num_columns, "| row group:", meta.num_row_groups)
st = meta.row_group(0).column(0).statistics
print("row_no min:", st.min, "| max:", st.max, "| kosong:", st.null_count)
skema = pq.ParquetFile("/kerja/harga.parquet").schema_arrow
print(skema.field("sku").type, "|", skema.field("berlaku_mulai").type)`, note: "Dua kolom saja yang dibaca. Metadata mencatat 61 baris, 4 kolom, 1 row group, dan nomor baris 1 sampai 61." },
        `<p><code>read_metadata</code> memberi <code>num_rows</code>, <code>num_columns</code>, dan <code>num_row_groups</code>. <code>.row_group(i).column(j).statistics</code> memberi statistik satu column chunk, dengan <code>i</code> dan <code>j</code> mulai dari 0. <code>.schema_arrow</code> adalah daftar kolom beserta tipe Arrow-nya, dan <code>.field("nama").type</code> mengambil tipe satu kolom: <code>large_string</code> untuk teks, <code>timestamp[us]</code> untuk tanggal-jam.</p>`,
        `<p>Untuk seluruh <code>app.orders</code>, catatan yang sama menjawab rentang nomor pesanan tanpa membaca datanya:</p>`,
        { lang: "py", code: `import pandas as pd
import pyarrow.parquet as pq

o = pd.read_csv("/data/app/orders.csv")
o["order_ts"] = pd.to_datetime(o["order_ts"], format="%Y-%m-%d %H:%M:%S")
o.to_parquet("/kerja/orders.parquet", index=False)

meta = pq.read_metadata("/kerja/orders.parquet")
print("baris:", meta.num_rows, "| kolom:", meta.num_columns, "| row group:", meta.num_row_groups)
st = meta.row_group(0).column(0).statistics
print("order_id min:", st.min, "| max:", st.max, "| kosong:", st.null_count)
skema = pq.ParquetFile("/kerja/orders.parquet").schema_arrow
for nama in ["order_id", "order_ts", "status"]:
    print(nama, skema.field(nama).type)`, note: "12007 baris, 9 kolom, dan nomor pesanan 100001 sampai 112007." },
        `<p>Menurut dokumentasi pyarrow, pembacaan dengan saringan bisa melewati seluruh row group berdasarkan statistik min dan max, karena row group itu pasti tidak berisi data yang dicari.</p>
<h3>Kenapa ini penting untuk lakehouse</h3>
<p>Delta Lake menyimpan isi tabel sebagai berkas Parquet, ditambah catatan transaksi di folder <code>_delta_log</code> yang mencatat setiap perubahan. Di Microsoft Fabric, mesin-mesin analitik menyimpan data di OneLake (tempat penyimpanan Fabric) dalam format Delta Parquet, dan Delta adalah format tabel bawaan lakehouse. Delta Lake dan Fabric dibahas rinci di bab-bab cloud.</p>`,
      ],
      cek: {
        q: "Kamu hanya butuh kolom <code>status</code> dari berkas Parquet berisi puluhan kolom. Apa yang paling hemat?",
        opsi: [
          { t: "read_parquet dengan columns=[\"status\"]", benar: true, kenapa: "Hanya potongan kolom status yang dibaca dari berkas." },
          { t: "Baca seluruh berkas, lalu buang kolom lain", kenapa: "Semua kolom sudah terlanjur dibaca ke memori." },
          { t: "Ubah dulu ke CSV supaya lebih ringan", kenapa: "CSV harus dibaca baris utuh dan kehilangan tipe." },
        ],
      },
      latihan: ["py-06-01", "py-06-12", "py-06-14"],
    },
  ],
  perintah: [
    { kelompok: "Membaca CSV", bentuk: "pd.read_csv(path, sep=\";\", skiprows=1)", arti: "Pemisah selain koma, dan melewati baris di atas judul kolom." },
    { bentuk: "pd.read_csv(path, header=None, names=[\"a\", \"b\"])", arti: "Berkas tanpa judul kolom. Tanpa header=None, baris pertama hilang menjadi judul." },
    { bentuk: "pd.read_csv(path, decimal=\",\", thousands=\".\")", arti: "Angka bergaya 1.234,50. Bawaannya titik desimal." },
    { bentuk: "pd.read_csv(path, na_values=[\"-\"], keep_default_na=False)", arti: "Menentukan tulisan yang berarti kosong. Tanpa keep_default_na=False, NA dan null juga dianggap kosong." },
    { bentuk: "pd.read_csv(path, parse_dates=[\"tgl\"], date_format=\"%d/%m/%Y\")", arti: "Mengubah tanggal saat membaca. Kalau ada yang gagal, kolomnya tetap teks." },
    { bentuk: "pd.read_csv(path, usecols=[\"a\"], dtype={\"a\": \"str\"}, nrows=100)", arti: "Kolom tertentu, tipe yang ditetapkan, dan hanya baris pertama." },
    { bentuk: "pd.read_csv(path, encoding=\"cp1252\")", arti: "Encoding selain UTF-8, misalnya berkas dari Excel lama di Windows." },
    { bentuk: "pd.read_csv(path, on_bad_lines=\"warn\")\npd.read_csv(path, on_bad_lines=fungsi, engine=\"python\")", arti: "Baris yang kolomnya kelebihan: error (bawaan), warn, skip, atau diserahkan ke fungsimu." },
    { kelompok: "Teks dan angka", bentuk: "df[\"k\"].str.strip()\ndf[\"k\"].str.upper()  .str.lower()\ndf[\"k\"].str[2:]  .str.len()", arti: "Membuang spasi tepi, mengubah huruf, memotong, dan menghitung panjang. Sel kosong tetap kosong." },
    { bentuk: "df[\"k\"].str.replace(\"-\", \"\", regex=False)\ndf[\"k\"].str.removesuffix(\",00\")", arti: "Mengganti teks apa adanya, dan membuang akhiran hanya kalau ada." },
    { bentuk: "df[\"k\"].str.contains(\"kopi\", na=False)\ndf[\"k\"].str.fullmatch(r\"TK-\\d{5}\")", arti: "True atau False per baris. na=False menjawab sel kosong dengan False." },
    { bentuk: "df[\"k\"].str.split(\" \", n=1, expand=True)\ndf[\"k\"].str.extract(r\"(\\d+)\")", arti: "Memecah menjadi kolom, atau mengambil bagian yang cocok pola." },
    { bentuk: "pd.to_numeric(kolom, errors=\"coerce\")", arti: "Teks menjadi angka. Yang gagal menjadi NaN, jadi bisa dihitung." },
    { bentuk: "kolom.astype(\"Int64\")\nkolom.astype(\"float64\")", arti: "Mengganti tipe. int64 menolak NaN, Int64 menerimanya, dan desimal ke bulat dipotong." },
    { kelompok: "Tanggal", bentuk: "pd.to_datetime(kolom, format=\"%d/%m/%Y\", errors=\"coerce\")", arti: "Teks menjadi tanggal. Selalu tulis format; yang gagal menjadi NaT." },
    { bentuk: "kolom.dt.year  .dt.month", arti: "Mengambil bagian tanggal." },
    { bentuk: "df.resample(\"MS\", on=\"tgl\")[\"k\"].count()", arti: "Ringkasan per bulan. Kolom on harus bertipe tanggal." },
    { kelompok: "Kosong, dobel, dan pemeriksaan", bentuk: "df.isna().sum()\ndf.dropna(subset=[\"k\"])\ndf.fillna({\"k\": 0})", arti: "Menghitung, membuang, dan mengisi sel kosong. dropna() polos sering membuang terlalu banyak." },
    { bentuk: "df.duplicated(subset=[\"k\"])\ndf.drop_duplicates(subset=[\"k\"], keep=\"last\")", arti: "Menandai atau membuang kembaran. Urutkan dulu untuk mengambil versi terbaru." },
    { kelompok: "Menyimpan", bentuk: "df.to_csv(path, index=False, sep=\";\", na_rep=\"\", date_format=\"%Y-%m-%d\", encoding=\"utf-8-sig\")", arti: "Menulis CSV. CSV tidak menyimpan tipe kolom." },
    { bentuk: "df.to_parquet(path, engine=\"pyarrow\", index=False, compression=\"snappy\")", arti: "Menulis Parquet, tipe ikut tersimpan." },
    { bentuk: "pd.read_parquet(path, columns=[\"a\", \"b\"])", arti: "Membaca Parquet, hanya kolom yang diminta." },
    { bentuk: "import pyarrow.parquet as pq\npq.read_metadata(path)\npq.ParquetFile(path).schema_arrow", arti: "Membaca jumlah baris, statistik, dan tipe tanpa membaca datanya." },
  ],
  tsql: [],
  summary: [
    "Lihat dulu dtype dan nilai kosong setiap kolom. Di pandas 3, teks bertipe <code>str</code> dan sel kosong menjadi NaN.",
    "Rangkai metode <code>.str</code> (strip, upper, replace dengan <code>regex=False</code>, removesuffix, potongan posisi) untuk menyeragamkan teks.",
    "<code>pd.to_numeric(…, errors=\"coerce\")</code> dan <code>pd.to_datetime(…, format=…, errors=\"coerce\")</code> mengubah nilai yang gagal menjadi NaN/NaT, sehingga baris gagal bisa dihitung.",
    "Selalu tulis <code>format=</code> untuk tanggal. <code>format=\"mixed\"</code> + <code>dayfirst=True</code> bisa salah membaca tanggal tanpa error.",
    "<code>Int64</code> menjaga bilangan bulat yang boleh kosong. <code>resample(\"MS\", on=…)</code> setara DATE_TRUNC per bulan.",
    "\"Ambil versi terbaru\" = urutkan menurut tanggal, lalu <code>drop_duplicates(subset=kunci, keep=\"last\")</code>.",
    "Sebutkan bentuk berkas saat membaca: <code>sep</code>, <code>decimal</code>, <code>thousands</code>, <code>na_values</code>, <code>encoding</code>, dan <code>dtype</code>. <code>parse_dates</code> tanpa <code>date_format</code> bisa salah membaca hari dan bulan.",
    "Baris yang dibuang harus tercatat: simpan beserta alasannya, dan cocokkan jumlah lolos + ditolak dengan jumlah masuk.",
    "Parquet menyimpan tipe kolom, dikompresi per kolom (di contoh bab ini sekitar 35% ukuran CSV), bisa dibaca per kolom, dan menjadi dasar Delta Lake dan OneLake.",
  ],
  drills,
};
