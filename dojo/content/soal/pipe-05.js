// Soal bab pipe-05. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
    {
      id: "pipe-05-01", kind: "choice",
      prompt: "Semua unit test untuk fungsi pembersih data lulus. Besok pagi pemasok mengirim berkas berisi 200 baris dengan kode produk yang tidak dikenal. Apa yang menangkap masalah ini?",
      options: [
        "Unit test yang sudah ada, karena unit test menjalankan kode",
        "Uji data yang mencocokkan kode dengan <code>app.products</code> setiap pipeline jalan",
        "Tidak ada; kalau kode benar, data pasti benar",
        "Riwayat Git, karena setiap perubahan kode tercatat di sana",
      ],
      answer: 1,
      why: "Unit test memakai data buatan yang sudah ditulis sebelumnya, jadi tidak pernah melihat berkas besok. Pemeriksaan referensi pada data sungguhan setiap kali pipeline jalan yang menangkap kode produk asing.",
      hint: "Data mana yang dipakai unit test, dan data mana yang datang besok?",
    },
    {
      id: "pipe-05-02", kind: "choice",
      prompt: "Dasbor penjualan pagi ini menampilkan angka kemarin, padahal tidak ada error. Ternyata sumber data berhenti mengirim sejak kemarin siang. Pemeriksaan apa yang paling tepat untuk menangkapnya?",
      options: ["Unik", "Tidak kosong", "Kesegaran data", "Nilai diizinkan"],
      answer: 2,
      why: "Baris yang ada tetap benar: tidak dobel, tidak kosong, nilainya sah. Yang salah adalah tidak ada baris baru. Pemeriksaan kesegaran membandingkan waktu baris terbaru dengan waktu pemeriksaan.",
      hint: "Masalahnya bukan isi baris, tetapi waktu baris terbaru.",
    },
    {
      id: "pipe-05-03", kind: "py",
      prompt: "Lengkapi fungsi <code>cek_nilai_diizinkan(df, kolom, diizinkan)</code> supaya mengembalikan jumlah baris yang nilainya <b>tidak</b> ada di daftar <code>diizinkan</code> (bilangan bulat Python). Nilai kosong juga dihitung gagal. Kode di bawahnya mencetak dua baris: <code>supplier: N</code> untuk berkas pemasok dan <code>status: N</code> untuk <code>raw.orders_batch2</code>.",
      start: `import pandas as pd

def cek_nilai_diizinkan(df, kolom, diizinkan):
    return 0

u = pd.read_csv("/data/raw/supplier_price_upload.csv")
b = pd.read_csv("/data/raw/orders_batch2.csv")
print("supplier:", cek_nilai_diizinkan(u, "supplier", ["CV Mekar Abadi", "PT Sumber Elektronik", "PT Rumah Sejahtera"]))
print("status:", cek_nilai_diizinkan(b, "status", ["processing", "shipped", "completed", "cancelled", "returned"]))`,
      solution: `import pandas as pd

def cek_nilai_diizinkan(df, kolom, diizinkan):
    return int((~df[kolom].isin(diizinkan)).sum())

u = pd.read_csv("/data/raw/supplier_price_upload.csv")
b = pd.read_csv("/data/raw/orders_batch2.csv")
print("supplier:", cek_nilai_diizinkan(u, "supplier", ["CV Mekar Abadi", "PT Sumber Elektronik", "PT Rumah Sejahtera"]))
print("status:", cek_nilai_diizinkan(b, "status", ["processing", "shipped", "completed", "cancelled", "returned"]))`,
      check: `print("uji kecil:", cek_nilai_diizinkan(pd.DataFrame({"x": ["a", "b", None]}), "x", ["a"]))`,
      why: "<code>isin</code> menandai nilai yang ada di daftar, dan <code>~</code> membaliknya. Nilai kosong tidak ada di daftar, jadi ikut terhitung gagal. Berkas pemasok punya 29 nama yang tidak persis sama dengan daftar (spasi di awal/akhir atau huruf besar), sedangkan semua 365 status di <code>raw.orders_batch2</code> sah.",
      hint: "Gabungkan <code>isin</code>, <code>~</code>, <code>sum()</code>, dan <code>int()</code> seperti pemeriksaan referensi di bab ini.",
    },
    {
      id: "pipe-05-04", kind: "py",
      prompt: "Pemeriksaan rentang dengan aturan contoh: harga di berkas pemasok harus berada di antara 0,9 dan 1,1 kali <code>list_price</code> produknya (batas ikut). Hanya periksa baris yang rasionya terisi (harga terisi dan kode produk dikenal). Cetak dua baris: <code>diperiksa: N</code> dan <code>di luar rentang: N [daftar row_no]</code>, dengan daftar row_no dari <code>.tolist()</code> dalam urutan berkas.",
      start: `import pandas as pd

u = pd.read_csv("/data/raw/supplier_price_upload.csv")
p = pd.read_csv("/data/app/products.csv")
u["sku"] = "TK-" + u["sku_text"].str.strip().str.upper().str.replace("-", "", regex=False).str[2:]
teks = (u["price_text"].str.removesuffix(",00")
        .str.replace("Rp", "", regex=False).str.replace(" ", "", regex=False)
        .str.replace(".", "", regex=False).str.replace(",", "", regex=False))
u["harga"] = pd.to_numeric(teks, errors="coerce")
g = u.merge(p[["sku", "list_price"]], on="sku", how="left")
rasio = g["harga"] / g["list_price"]
# tulis pemeriksaannya di sini
`,
      solution: `import pandas as pd

u = pd.read_csv("/data/raw/supplier_price_upload.csv")
p = pd.read_csv("/data/app/products.csv")
u["sku"] = "TK-" + u["sku_text"].str.strip().str.upper().str.replace("-", "", regex=False).str[2:]
teks = (u["price_text"].str.removesuffix(",00")
        .str.replace("Rp", "", regex=False).str.replace(" ", "", regex=False)
        .str.replace(".", "", regex=False).str.replace(",", "", regex=False))
u["harga"] = pd.to_numeric(teks, errors="coerce")
g = u.merge(p[["sku", "list_price"]], on="sku", how="left")
rasio = g["harga"] / g["list_price"]
terisi = ~rasio.isna()
di_luar = terisi & ~rasio.between(0.9, 1.1)
print("diperiksa:", int(terisi.sum()))
print("di luar rentang:", int(di_luar.sum()), g.loc[di_luar, "row_no"].tolist())`,
      why: "Dari 61 baris, 5 rasionya kosong: baris 2 (harga kosong) dan baris 51–54 (kode tidak dikenal). Sisanya 56 diperiksa, dan 5 di luar rentang: baris 6, 7, 10, 35, dan 45. Rasio kelimanya antara 1,106 dan 1,122, jadi semuanya di atas batas atas. Tanpa syarat <code>terisi</code>, <code>~between</code> juga menandai kelima baris NaN, karena NaN tidak berada di rentang mana pun, sehingga hasilnya 10.",
      hint: "<code>rasio.between(0.9, 1.1)</code> menyertakan kedua batas. Gabungkan dengan <code>~rasio.isna()</code> memakai <code>&amp;</code>.",
    },
    {
      id: "pipe-05-05", kind: "py",
      prompt: "Berkas tes <code>test_cek.py</code> sudah ada di folder kerja dan gagal. Perbaiki isi <code>cek.py</code> yang ditulis kode di bawah supaya <code>cek_tidak_kosong(df, kolom)</code> mengembalikan jumlah nilai kosong (NaN atau None) di kolom itu. Pemeriksa lalu menjalankan pytest dan mencetak <code>kode keluar pytest: N</code> dan <code>ada tes gagal: True/False</code>.",
      setup: `import pandas as pd
from pathlib import Path
Path("test_cek.py").write_text('''import pandas as pd
from cek import cek_tidak_kosong


def test_angka_kosong():
    df = pd.DataFrame({"harga": [1000, None, 2500]})
    assert cek_tidak_kosong(df, "harga") == 1


def test_teks_kosong():
    df = pd.DataFrame({"sku": ["TK-10001", None, None]})
    assert cek_tidak_kosong(df, "sku") == 2
''', encoding="utf-8")`,
      start: `from pathlib import Path

Path("cek.py").write_text('''
def cek_tidak_kosong(df, kolom):
    return int((df[kolom] == "").sum())
''', encoding="utf-8")`,
      solution: `from pathlib import Path

Path("cek.py").write_text('''
def cek_tidak_kosong(df, kolom):
    return int(df[kolom].isna().sum())
''', encoding="utf-8")`,
      check: `import io
import sys
import pytest
asli = sys.stdout
sys.stdout = io.StringIO()
kode = pytest.main(["-q", "-p", "no:cacheprovider", "test_cek.py"])
laporan = sys.stdout.getvalue()
sys.stdout = asli
print("kode keluar pytest:", int(kode))
print("ada tes gagal:", "failed" in laporan)`,
      why: "Nilai kosong di pandas adalah NaN (atau None di kolom teks), bukan teks kosong <code>\"\"</code>. Membandingkan dengan <code>\"\"</code> menghasilkan 0 di kedua tes. <code>isna()</code> menandai keduanya, sehingga kedua tes lulus dan kode keluarnya 0.",
      hint: "Fungsi pandas mana yang menandai NaN dan None?",
    },
    {
      id: "pipe-05-06", kind: "sql",
      prompt: "Tulis tes referensi sebagai query yang mengembalikan baris gagal: baris <code>raw.supplier_price_upload</code> yang kode bersihnya tidak ada di <code>app.products</code>. Kode bersih = <code>'TK-'</code> disambung teks <code>sku_text</code> yang sudah dibuang spasinya, dijadikan huruf besar, dibuang tanda minusnya, lalu diambil mulai karakter ke-3. Kolom: <code>row_no</code>, <code>sku_bersih</code>, urut menurut <code>row_no</code>.",
      start: "select row_no,\n       'TK-' || substring(replace(upper(trim(sku_text)), '-', '') from 3) as sku_bersih\nfrom raw.supplier_price_upload\n",
      solution: `select row_no,
       'TK-' || substring(replace(upper(trim(sku_text)), '-', '') from 3) as sku_bersih
from raw.supplier_price_upload
where 'TK-' || substring(replace(upper(trim(sku_text)), '-', '') from 3) not in (select sku from app.products)
order by row_no`,
      ordered: true,
      why: "Hasilnya 4 baris (51–54, kode TK-99000 sampai TK-99039). Karena tidak kosong, tes ini gagal, dan barisnya langsung menunjukkan apa yang harus ditanyakan ke pemasok. Alias <code>sku_bersih</code> tidak bisa dipakai di WHERE, jadi rumusnya ditulis ulang.",
      hint: "Tambahkan WHERE dengan NOT IN ke subquery yang mengambil semua sku dari app.products.",
    },
    {
      id: "pipe-05-07", kind: "sql",
      prompt: "Buat ringkasan pemeriksaan berkas pemasok dalam satu baris dengan kolom <code>jumlah_baris</code>, <code>harga_kosong</code> (NULL atau teks kosong setelah di-trim), <code>supplier_tidak_baku</code> (supplier tidak persis sama dengan salah satu dari 'CV Mekar Abadi', 'PT Sumber Elektronik', 'PT Rumah Sejahtera'), dan <code>kode_asing</code> (kode bersih seperti soal sebelumnya tidak ada di <code>app.products</code>).",
      start: "select count(*) as jumlah_baris\nfrom raw.supplier_price_upload",
      solution: `select count(*) as jumlah_baris,
       count(*) filter (where price_text is null or trim(price_text) = '') as harga_kosong,
       count(*) filter (where supplier not in ('CV Mekar Abadi', 'PT Sumber Elektronik', 'PT Rumah Sejahtera')) as supplier_tidak_baku,
       count(*) filter (where 'TK-' || substring(replace(upper(trim(sku_text)), '-', '') from 3) not in (select sku from app.products)) as kode_asing
from raw.supplier_price_upload`,
      checkNames: true,
      why: "Hasilnya 61, 1, 29, 4, sama dengan pemeriksaan pandas di bab ini. Dengan <code>price_text is null</code> saja, harga_kosong menjadi 0 karena baris 2 berisi teks kosong, bukan NULL.",
      hint: "Satu <code>count(*) filter (where ...)</code> untuk setiap pemeriksaan.",
    },
    {
      id: "pipe-05-08", kind: "sql", level: "wawancara",
      prompt: "Pipeline berjalan 1 November 2025 pukul 06:00. Tulis tes kesegaran untuk lima tabel: <code>app.orders</code> (<code>order_ts</code>), <code>app.payments</code> (<code>paid_ts</code>), <code>app.shipments</code> (<code>shipped_ts</code>), <code>app.returns</code> (<code>return_ts</code>), dan <code>raw.web_events</code> (<code>event_ts</code>). Tampilkan hanya tabel yang waktu terbarunya lebih tua dari 24 jam sebelum waktu jalan, dengan kolom <code>nama_tabel</code> (misalnya 'app.orders') dan <code>data_terakhir</code>, urut menurut <code>nama_tabel</code>.",
      start: "select 'app.orders' as nama_tabel, max(order_ts) as data_terakhir from app.orders",
      solution: `with terakhir as (
  select 'app.orders' as nama_tabel, max(order_ts) as data_terakhir from app.orders
  union all select 'app.payments', max(paid_ts) from app.payments
  union all select 'app.shipments', max(shipped_ts) from app.shipments
  union all select 'app.returns', max(return_ts) from app.returns
  union all select 'raw.web_events', max(event_ts) from raw.web_events
)
select nama_tabel, data_terakhir
from terakhir
where data_terakhir < timestamp '2025-11-01 06:00' - interval '24 hours'
order by nama_tabel`,
      ordered: true,
      why: "Dua tabel gagal: app.returns (terakhir 30 Okt 2025 03.59.59) dan raw.web_events (30 Okt 2025 20.46.27). Di wawancara, sebutkan juga bahwa batasnya berbeda per tabel: batas yang cocok untuk tiap tabel harus disepakati dengan pemakai datanya. Asumsi saya, pengembalian barang tidak terjadi setiap jam sehingga batas 24 jam mungkin terlalu ketat untuk app.returns, sedangkan pesanan dan pembayaran lebih sering terjadi sehingga batas itu lebih cocok.",
      hint: "Kumpulkan waktu terbaru setiap tabel dengan UNION ALL di dalam CTE, lalu saring dengan <code>timestamp '...' - interval '24 hours'</code>.",
    },
    {
      id: "pipe-05-09", kind: "choice",
      prompt: "Di mana berkas workflow GitHub Actions harus disimpan supaya dijalankan?",
      options: [
        "<code>workflows/uji.yml</code> di folder utama repo",
        "<code>.github/workflows/uji.yml</code>",
        "<code>.github/uji.txt</code>",
        "Di pengaturan akun GitHub, bukan di repo",
      ],
      answer: 1,
      why: "Dokumentasi GitHub mewajibkan berkas workflow disimpan di folder <code>.github/workflows</code> repo, dengan akhiran <code>.yml</code> atau <code>.yaml</code>. Karena ada di repo, workflow ikut tercatat di Git dan ditinjau lewat pull request seperti kode lain.",
      hint: "Nama foldernya diawali titik.",
    },
    {
      id: "pipe-05-10", kind: "paste",
      prompt: "Buat repo kosong bernama <code>latihan-ci</code> di GitHub (tanpa README), seperti di bab Git. Di laptop, buat folder <code>latihan-ci</code> berisi empat berkas dari bagian \"Bagaimana kalau orang lupa menjalankan tesnya?\" (<code>cek_kualitas.py</code>, <code>test_cek_kualitas.py</code>, <code>requirements.txt</code>, <code>.github\\workflows\\uji.yml</code>). Jalankan perintah di bawah (ganti NAMA-AKUN), lalu tempel keluaran perintah terakhir.",
      command: `cd $HOME\\latihan-ci
git init -b main
git remote add origin https://github.com/NAMA-AKUN/latihan-ci.git
py -m pytest -q
"__pycache__/" | Out-File .gitignore -Encoding ascii
git add .
git commit -m "Add data quality checks and CI workflow"
git push -u origin main
git log --oneline -1`,
      expect: String.raw`^[0-9a-f]{7,40} \(HEAD -> main, origin/main[^)]*\) Add data quality checks and CI workflow\s*$`,
      sampleOutput: "4c1d2e9 (HEAD -> main, origin/main) Add data quality checks and CI workflow",
      why: "Penanda <code>origin/main</code> di samping <code>HEAD -> main</code> membuktikan commit sudah sampai di GitHub. Push inilah yang memicu workflow pertama.",
      hint: "Kalau <code>origin/main</code> tidak muncul, push belum berhasil: baca pesan error <code>git push</code>. Kalau pytest di laptop gagal, perbaiki dulu sebelum commit. Buat folder workflow dengan <code>mkdir .github</code> lalu <code>mkdir .github\\workflows</code>.",
    },
    {
      id: "pipe-05-11", kind: "paste",
      prompt: "Buka repo <code>latihan-ci</code> di GitHub, klik tab <b>Actions</b>, klik run \"Add data quality checks and CI workflow\", klik job <code>uji</code>, lalu buka langkah <b>Jalankan pytest</b>. Salin baris-baris log langkah itu dan tempel di sini.",
      command: "(tidak ada perintah: salin log langkah Jalankan pytest dari tab Actions)",
      expect: String.raw`(?<![\s\S])(?![\s\S]*\bfailed\b)[\s\S]*\b3 passed\b`,
      sampleOutput: `...                                                                      [100%]
3 passed in 0.41s`,
      why: "Log runner berisi keluaran pytest yang sama dengan di laptop: tiga titik untuk tiga tes lulus, lalu ringkasan <code>3 passed</code>. Artinya mesin Ubuntu yang baru berhasil mengambil kode, memasang paket, dan menjalankan tes tanpa bantuan laptopmu.",
      hint: "Kalau run belum muncul, tunggu beberapa detik lalu muat ulang halaman. Kalau langkah Pasang paket gagal, periksa isi <code>requirements.txt</code>.",
    },
    {
      id: "pipe-05-12", kind: "paste",
      prompt: "Buat CI gagal dengan sengaja. Ubah angka di <code>test_unik_menghitung_baris_kembar</code> dari <code>== 3</code> menjadi <code>== 5</code>, commit, dan push. Di tab Actions, buka run baru dan tempel log langkah <b>Jalankan pytest</b>. Setelah itu kembalikan angkanya ke 3, commit, dan push lagi.",
      command: `git add test_cek_kualitas.py
git commit -m "Break unique test on purpose"
git push`,
      expect: String.raw`(?=[\s\S]*^FAILED \S*test_cek_kualitas\.py::test_unik_menghitung_baris_kembar)(?=[\s\S]*\b1 failed\b)`,
      sampleOutput: `.F.                                                                      [100%]
=================================== FAILURES ===================================
______________________ test_unik_menghitung_baris_kembar _______________________

    def test_unik_menghitung_baris_kembar():
        df = pd.DataFrame({"order_id": [1, 2, 2, 3, 3, 3]})
>       assert cek_unik(df, "order_id") == 5
E       AssertionError: assert 3 == 5

test_cek_kualitas.py:13: AssertionError
=========================== short test summary info ============================
FAILED test_cek_kualitas.py::test_unik_menghitung_baris_kembar - AssertionErr...
1 failed, 2 passed in 0.52s`,
      why: "pytest keluar dengan kode 1 karena satu tes gagal, sehingga langkah dan job ditandai gagal. Langkah yang gagal otomatis terbuka di log. Baris <code>assert 3 == 5</code> menunjukkan nilai sebenarnya (3) dan nilai yang diharapkan tes (5). Di pull request, hasil gagal ini terlihat oleh peninjau sebelum perubahan digabung.",
      hint: "Kalau run masih berhasil, pastikan perubahan tersimpan sebelum <code>git add</code>, dan cek dengan <code>git log --oneline -1</code> bahwa commit baru sudah dikirim.",
    },
    {
      id: "pipe-05-13", kind: "choice", level: "wawancara",
      prompt: "Pewawancara bertanya: \"Kamu ingin <code>dbt build</code> berjalan di GitHub Actions setiap ada pull request. Apa yang dibutuhkan job itu yang tidak dibutuhkan job pytest biasa?\"",
      options: [
        "Tidak ada; dbt test bisa jalan tanpa database",
        "Database yang bisa dihubungi, dengan kata sandi dari secret GitHub",
        "Runner Windows, karena dbt hanya jalan di Windows",
        "Salinan data produksi lengkap yang di-commit ke repo",
      ],
      answer: 1,
      why: "Tes dbt adalah query yang dijalankan di database, jadi job butuh database. GitHub Actions bisa menyalakan service container PostgreSQL, dan menurut dokumentasi GitHub service container butuh runner Linux. Kata sandi disimpan sebagai secret. Data produksi tidak boleh masuk repo.",
      hint: "Tes dbt adalah query. Query butuh apa?",
    },
    {
      id: "pipe-05-14", kind: "explain",
      prompt: "Jelaskan dengan kalimatmu sendiri kenapa pipeline butuh uji data walaupun semua unit test di CI sudah lulus.",
      model: "Unit test di CI memeriksa kode dengan data buatan yang sudah saya tulis sebelumnya, jadi tes itu membuktikan fungsi saya menghitung dengan benar. Data sungguhan datang setiap hari dan bisa berubah tanpa ada perubahan kode: pemasok menulis nama berbeda, ada kode produk baru, ada baris dobel, atau sumbernya berhenti mengirim. Hal itu hanya tertangkap kalau data itu sendiri diperiksa setiap kali pipeline jalan, misalnya jumlah baris, nilai kosong, duplikat, nilai diizinkan, referensi, dan kesegaran. Kalau pemeriksaan gagal, pipeline berhenti sebelum data rusak sampai ke laporan.",
      hint: "Bandingkan kapan masing-masing tes jalan dan data apa yang dipakainya.",
    },
    {
      id: "pipe-05-15", kind: "explain", level: "wawancara",
      prompt: "Pewawancara bertanya: \"Pipeline harianmu memuat berkas harga dari pemasok ke tabel produk. Bagaimana kamu memastikan data buruk tidak sampai ke tabel itu, dan bagaimana timmu tahu kalau kode pipeline-nya rusak?\"",
      model: "Untuk data, saya menjalankan pemeriksaan sebelum memuat: berkas tidak kosong, harga terisi dan bisa diubah menjadi angka, tidak ada baris dobel, kode produk ada di tabel produk, nama pemasok termasuk daftar yang disepakati, harga berada dalam rentang yang wajar dibanding harga sekarang, dan tanggal berlakunya masuk akal. Setiap pemeriksaan mengembalikan jumlah baris gagal beserta barisnya, dan kalau ada yang gagal, skrip keluar dengan kode bukan nol sehingga penjadwal menandai task gagal dan memberi tahu tim; baris gagal disimpan untuk ditanyakan ke pemasok. Untuk kode, fungsi pembersih dan pemeriksaan punya unit test dengan pytest, dan GitHub Actions menjalankannya di setiap push dan pull request. Dengan aturan status check wajib, pull request tidak bisa digabung ke main kalau tesnya gagal. Kalau timnya memakai dbt, pemeriksaan yang sama bisa ditulis sebagai tes dbt dan dijalankan di CI dengan service container PostgreSQL.",
      hint: "Pisahkan dua masalah: data yang buruk (diperiksa setiap kali jalan) dan kode yang rusak (diperiksa setiap kali berubah).",
    },
    { id: "pipe-05-16", kind: "choice", prompt: "Jadwal <code>cron: \"0 1 * * 1-5\"</code> di GitHub Actions. Kapan workflow jalan menurut WIB (UTC+7)?",
      options: ["Senin sampai Jumat pukul 08:00", "Senin sampai Jumat pukul 01:00", "Setiap hari pukul 08:00", "Setiap 1 sampai 5 menit"], answer: 0,
      why: "Jadwal dibaca sebagai UTC. Pukul 01:00 UTC adalah 08:00 WIB, dan 1-5 berarti Senin sampai Jumat.",
      hint: "Tambahkan 7 jam." },
    { id: "pipe-05-17", kind: "py", prompt: "Lengkapi <code>ambil(env, nama)</code>: kembalikan nilai <code>env[nama]</code>, atau teks <code>\"KOSONG\"</code> kalau nama itu tidak ada atau nilainya teks kosong.",
      start: `def ambil(env, nama):
    return env[nama]`,
      solution: `def ambil(env, nama):
    return env.get(nama) or "KOSONG"`,
      check: `print(ambil({"DB_PASSWORD": "abc"}, "DB_PASSWORD"), ambil({"DB_PASSWORD": ""}, "DB_PASSWORD"), ambil({}, "DB_PASSWORD"))`,
      why: "Secret yang belum diisi menjadi teks kosong. <code>get</code> menangani nama yang tidak ada, dan <code>or</code> menangani teks kosong.",
      hint: "Pakai <code>env.get(nama)</code> lalu <code>or</code>." },
    { id: "pipe-05-18", kind: "number", prompt: "Matrix berisi 3 versi Python dan 3 sistem operasi. Berapa job yang dibuat?",
      answerPy: `print(3 * 3)`,
      why: "Setiap versi dipasangkan dengan setiap sistem operasi, jadi 3 kali 3.",
      hint: "Kalikan, jangan jumlahkan." },
    { id: "pipe-05-19", kind: "choice", prompt: "Berkas mana yang paling pantas diunggah sebagai artifact setelah tes gagal?",
      options: ["Laporan baris yang gagal", "Berkas berisi kata sandi", "Folder <code>.git</code> repo", "Seluruh data pelanggan"], answer: 0,
      why: "Artifact bisa diunduh siapa pun yang punya akses run, jadi isinya cukup yang membantu mencari sebab, tanpa rahasia dan data pribadi.",
      hint: "Apa yang membantu memperbaiki, dan aman dibagikan?" },
    { id: "pipe-05-20", kind: "choice", prompt: "Kenapa workflow tidak boleh bergantung pada cache?",
      options: ["Cache bisa dihapus kapan saja oleh GitHub", "Cache hanya bisa dibaca dari laptop", "Cache mengubah hasil tes secara acak", "Cache membuat secret menjadi terbuka"], answer: 0,
      why: "Cache yang lama tidak dipakai dihapus dan jumlahnya dibatasi, jadi run harus tetap benar walau cache kosong.",
      hint: "Cache adalah percepatan, bukan penyimpanan." },
  ];
