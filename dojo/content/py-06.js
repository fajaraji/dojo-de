// Bab 6 Python: pandas 2. Tipe data (str pandas 3, to_numeric, Int64), teks (.str), tanggal (to_datetime, .dt, resample),
// drop_duplicates, validasi sederhana, dan Parquet (to_parquet/read_parquet, pyarrow.parquet).
// Fakta dicek di situs resmi: pandas 3.0 (pandas.pydata.org/pandas-docs/version/3.0/), pyarrow (arrow.apache.org/docs/python),
// Parquet (parquet.apache.org/docs), Python (docs.python.org/3.14), Delta Lake (docs.delta.io), Fabric dan DP-700
// (learn.microsoft.com). Daftar klaim dan URL: docs/riset/2026-11-27-sumber-py-06.md.
// Kasus: daftar harga kiriman pemasok (raw.supplier_price_upload, 61 baris). Potongan kecilnya baris 1, 2, 3, 8, 11, 24, 55.
import { drills, BERSIH } from "./soal/py-06.js";

const CONTOH = `import pandas as pd

u = pd.read_csv("/data/raw/supplier_price_upload.csv")
contoh = u[u["row_no"].isin([1, 2, 3, 8, 11, 24, 55])]
`;

export default {
  id: "py-06",
  part: "python",
  title: "pandas 2: data kotor, tanggal, dan Parquet",
  topik: ".str, to_numeric, Int64, to_datetime, resample, drop_duplicates, Parquet, pyarrow",
  lead: "Daftar harga dari pemasok yang pernah kamu bersihkan baris demi baris sekarang dikerjakan dengan pandas. Di bab ini kamu mengikuti satu berkas itu dari teks mentah sampai tersimpan sebagai berkas Parquet, sambil menangkap kesalahan yang menghasilkan angka salah tanpa error.",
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
    { term: "parquet", def: "Format berkas yang menyimpan data per kolom, lengkap dengan tipe setiap kolom. Isinya bukan teks (disebut berkas biner), jadi tidak bisa dibaca dengan Notepad." },
    { term: "format kolumnar", def: "Cara menyimpan tabel kolom demi kolom, bukan baris demi baris, sehingga pembaca bisa mengambil kolom yang dibutuhkan saja." },
    { term: "row group", def: "Potongan baris di dalam berkas Parquet. Setiap row group berisi satu column chunk untuk setiap kolom." },
    { term: "lakehouse", def: "Penyimpanan berkas dalam jumlah besar (data lake) yang tabelnya bisa di-query seperti gudang data. Dibahas nanti di bab tentang Parquet dan Delta Lake." },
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
        `<p>Tanpa dibersihkan sama sekali, 44 dari 61 harga gagal diubah. Kolom <code>handled_by</code> di <code>app.orders</code> (nomor staf yang menangani pesanan) mengalami hal yang sama: karena 10589 pesanan tidak ditangani staf, ia dibaca <code>float64</code>, dan <code>astype("Int64")</code> mengembalikannya ke bilangan bulat. Nomor yang sangat besar bahkan bisa berubah nilainya kalau disimpan sebagai pecahan.</p>`,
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
        { lang: "py", code: `${BERSIH}
print(bersih["berlaku_mulai"].dt.month.value_counts().sort_index())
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
      latihan: ["py-06-03", "py-06-06", "py-06-08"],
    },
    {
      title: "Baris 55 terasa pernah dilihat",
      isi: [
        `<p>Baris 24 dan 55 isinya sama: kode, harga, dan tanggal. Di SQL dulu kamu menghapus kembaran seperti itu dan menyimpan nomor baris terkecil. Di pandas: <code>drop_duplicates(subset=[…], keep=…)</code>.</p>`,
        { lang: "py", code: `${BERSIH}
unik = bersih.drop_duplicates(subset=["sku", "harga", "berlaku_mulai"], keep="first")
print("tersisa:", len(unik), "dari", len(bersih))
print("terbuang:", sorted(set(bersih["row_no"]) - set(unik["row_no"])))`, note: "Tujuh baris terbuang (55 sampai 61), tersisa 54. Kolom <code>sku</code> yang sudah dirapikan penting: baris 24 dan 55 baru kembar setelah dibersihkan." },
        `<p><code>subset</code> menentukan kolom yang dibandingkan; tanpa <code>subset</code>, semua kolom. <code>keep="first"</code> (bawaan) menyimpan yang pertama, <code>"last"</code> yang terakhir, <code>False</code> membuang semua yang punya kembaran. Hasilnya tabel baru.</p>
<h3>Ambil versi terbaru</h3>
<p>Permintaan yang sangat sering: "untuk setiap pemasok, kirim barang yang harganya paling baru berlaku." Urutkan menurut tanggal, lalu <code>keep="last"</code>. Nama pemasok dirapikan dan baris dobel dibuang dulu.</p>`,
        { lang: "py", code: `${BERSIH}
bersih["pemasok"] = u["supplier"].str.strip().str.upper()
unik = bersih.drop_duplicates(subset=["sku", "harga", "berlaku_mulai"], keep="first")
urut = unik.sort_values(["berlaku_mulai", "row_no"])
terbaru = urut.drop_duplicates(subset="pemasok", keep="last")
print(terbaru[["pemasok", "row_no", "berlaku_mulai"]].to_string(index=False))`, note: "Satu baris per pemasok, yaitu yang tanggal berlakunya paling akhir. <code>sort_values</code> dengan <code>row_no</code> sebagai penentu membuat hasil yang seri pasti." },
        `<p>Pola yang sama dipakai untuk potret pelanggan (<code>raw.customer_snapshot</code>): satu baris per pelanggan, versi terbaru sampai tanggal tertentu.</p>`,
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
        { lang: "py", code: `${BERSIH}
p = pd.read_csv("/data/app/products.csv")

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
      title: "Simpan ke CSV, lalu tipenya hilang lagi",
      isi: [
        `<p>Hasil bersih mau disimpan. Kalau kamu menulis CSV, sebagian kerja tadi hilang lagi. Coba tulis, baca lagi, lalu lihat tipenya.</p>`,
        { lang: "py", code: `${BERSIH}
bersih["harga"] = bersih["harga"].astype("Int64")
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
        `<p>Setiap potongan kolom dipadatkan (dikompresi) sendiri, secara bawaan dengan cara bernama <code>snappy</code>. Menurut dokumentasi pandas, teknik kompresinya memperkecil berkas sambil tetap cepat dibaca.</p>`,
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
        { lang: "py", code: `${BERSIH}
import pyarrow.parquet as pq

bersih.to_parquet("/kerja/harga.parquet", index=False)
print(pd.read_parquet("/kerja/harga.parquet", columns=["sku", "harga"]).shape)

meta = pq.read_metadata("/kerja/harga.parquet")
print("baris:", meta.num_rows, "| kolom:", meta.num_columns, "| row group:", meta.num_row_groups)
st = meta.row_group(0).column(0).statistics
print("row_no min:", st.min, "| max:", st.max, "| kosong:", st.null_count)
skema = pq.ParquetFile("/kerja/harga.parquet").schema_arrow
print(skema.field("sku").type, "|", skema.field("berlaku_mulai").type)`, note: "Dua kolom saja yang dibaca. Metadata mencatat 61 baris, 4 kolom, 1 row group, dan nomor baris 1 sampai 61." },
        `<p><code>read_metadata</code> memberi <code>num_rows</code>, <code>num_columns</code>, dan <code>num_row_groups</code>. <code>.row_group(i).column(j).statistics</code> memberi statistik satu column chunk, dengan <code>i</code> dan <code>j</code> mulai dari 0. <code>.schema_arrow</code> adalah daftar kolom beserta tipe Arrow-nya, dan <code>.field("nama").type</code> mengambil tipe satu kolom: <code>large_string</code> untuk teks, <code>timestamp[us]</code> untuk tanggal-jam.</p>`,
        `<p>Menurut dokumentasi pyarrow, pembacaan dengan saringan bisa melewati seluruh row group berdasarkan statistik min dan max, karena row group itu pasti tidak berisi data yang dicari.</p>
<h3>Kenapa ini penting untuk lakehouse</h3>
<p>Delta Lake menyimpan isi tabel sebagai berkas Parquet, ditambah catatan transaksi di folder <code>_delta_log</code> yang mencatat setiap perubahan. Di Microsoft Fabric, mesin-mesin analitik menyimpan data di OneLake (tempat penyimpanan Fabric) dalam format Delta Parquet, dan Delta adalah format tabel bawaan lakehouse. Panduan belajar ujian DP-700 memuat keterampilan mengoptimalkan tabel lakehouse. Delta Lake dan Fabric dibahas rinci di bab-bab cloud.</p>`,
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
