// Bagian 5, bab 5: uji kualitas data otomatis dan CI dengan GitHub Actions (tiket L05, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta alat dicek ke situs resmi dengan WebFetch (Context7 tidak dipakai, kuota habis): docs.github.com, docs.pytest.org,
// docs.getdbt.com, pip.pypa.io, learn.microsoft.com. Catatan sumber: docs/riset/2026-11-27-sumber-pipe-05.md.
// Angka data dihitung dengan tools/query.mjs dan dengan menjalankan kode di Pyodide.
export default {
  id: "pipe-05",
  part: "pipeline",
  title: "Uji kualitas otomatis dan CI dengan GitHub Actions",
  minutes: 75,
  goals: [
    "Menjelaskan beda uji data (memeriksa data setiap kali pipeline jalan) dan unit test (memeriksa kode dengan masukan buatan).",
    "Menulis pemeriksaan jumlah baris, nilai kosong, duplikat, nilai yang diizinkan, rentang nilai, referensi, dan kesegaran data dengan pandas.",
    "Menghentikan pipeline dengan kode keluar bukan nol kalau ada pemeriksaan yang gagal.",
    "Menulis pemeriksaan kualitas sebagai query SQL yang harus mengembalikan 0 baris.",
    "Membuat workflow GitHub Actions yang menjalankan pytest di setiap push dan pull request, lalu membaca hasilnya di tab Actions.",
    "Menjelaskan cara menjalankan dbt test di CI dengan database PostgreSQL sementara.",
  ],
  terms: [
    { term: "ci", def: "<i>Continuous integration</i>: kebiasaan sering menggabungkan perubahan kode ke repo bersama, dan setiap perubahan otomatis diuji oleh mesin, sehingga kesalahan cepat ketahuan." },
    { term: "uji data", def: "Pemeriksaan otomatis terhadap data sungguhan setiap kali pipeline jalan, misalnya tidak ada nilai kosong, tidak ada duplikat, dan data cukup baru. Di dbt disebut <i>data test</i>." },
    { term: "kesegaran data", def: "Seberapa baru data terakhir yang masuk, diukur dari selisih waktu antara baris terbaru dan waktu pemeriksaan. Disebut juga <i>freshness</i>." },
    { term: "github actions", def: "Layanan GitHub untuk menjalankan perintah otomatis, misalnya tes, setiap kali terjadi sesuatu di repo, seperti push atau pull request." },
    { term: "workflow", def: "Proses otomatis di GitHub Actions, ditulis sebagai berkas YAML di folder <code>.github/workflows</code> repo. Isinya satu job atau lebih." },
    { term: "runner", def: "Mesin yang menjalankan job sebuah workflow. Runner milik GitHub dibuat baru untuk setiap kali workflow jalan." },
    { term: "service container", def: "Container tambahan, misalnya database PostgreSQL, yang dinyalakan GitHub Actions selama job berjalan supaya tes bisa memakai database sungguhan." },
  ],
  introduces: [],
  sections: [
    {
      title: "Uji data: memeriksa data, bukan kode",
      html: `<p>Di bab pytest kamu menulis <b>unit test</b>: kode diuji dengan masukan buatan yang hasilnya sudah kamu ketahui. Tes itu membuktikan <b>kode</b> benar. Tes itu tidak tahu apa-apa tentang berkas yang dikirim pemasok besok pagi.</p>
<p><b>Uji data</b> memeriksa <b>data sungguhan</b> setiap kali pipeline jalan. Kodenya bisa benar, tetapi datanya rusak: kolom kosong, baris dobel, kode produk yang tidak dikenal. Kalau tidak diperiksa, data rusak itu sampai ke laporan tanpa ada error.</p>
<p>Enam jenis pemeriksaan yang paling sering dipakai:</p>
<div class="tw"><table class="t"><tr><th>Pemeriksaan</th><th>Pertanyaannya</th><th>Contoh TokoKita</th></tr>
<tr><td>Jumlah baris</td><td>Apakah datanya datang, dan jumlahnya masuk akal?</td><td>berkas aktivitas hari ini tidak kosong</td></tr>
<tr><td>Tidak kosong</td><td>Apakah kolom wajib selalu terisi?</td><td><code>price_text</code> berisi harga</td></tr>
<tr><td>Unik</td><td>Apakah kunci tidak dobel?</td><td><code>event_id</code> muncul sekali</td></tr>
<tr><td>Nilai diizinkan dan rentang</td><td>Apakah nilainya termasuk daftar atau batas yang disepakati?</td><td><code>event_type</code> hanya lima jenis</td></tr>
<tr><td>Referensi</td><td>Apakah kodenya ada di tabel induk?</td><td><code>sku</code> ada di <code>app.products</code></td></tr>
<tr><td>Kesegaran</td><td>Apakah data terbarunya cukup baru?</td><td>aktivitas terakhir belum lewat 24 jam</td></tr></table></div>
<p>Empat di antaranya sama dengan tes bawaan dbt yang kamu pakai di bab dbt: <code>not_null</code>, <code>unique</code>, <code>accepted_values</code>, dan <code>relationships</code>. Batas angka (berapa baris minimal, berapa jam paling lama) adalah aturan bisnis yang disepakati dengan pemakai data. Angka di bab ini hanya contoh.</p>`,
      examples: [],
    },
    {
      title: "Pemeriksaan kualitas di Python",
      html: `<p>Tulis setiap pemeriksaan sebagai fungsi kecil yang mengembalikan <b>jumlah baris yang gagal</b>. Angka 0 berarti lolos. Bentuk ini mudah dilaporkan dan mudah diuji.</p>
<ul><li><code>isna()</code> menandai nilai kosong.</li>
<li><code>duplicated()</code> menandai baris yang nilainya sudah muncul sebelumnya. Nilai yang muncul tiga kali menghasilkan dua tanda.</li>
<li><code>~kolom.isin(daftar)</code> menandai nilai di luar daftar. Dipakai untuk nilai diizinkan dan untuk referensi, dengan daftar diambil dari tabel induk.</li></ul>
<p><code>int(...)</code> mengubah hasil <code>sum()</code> pandas menjadi bilangan bulat Python biasa supaya tercetak rapi.</p>`,
      examples: [{ lang: "py", code: `import pandas as pd

def cek_jumlah_baris(df, minimal):
    return 0 if len(df) >= minimal else 1

def cek_tidak_kosong(df, kolom):
    return int(df[kolom].isna().sum())

def cek_unik(df, kolom):
    return int(df[kolom].duplicated().sum())

def cek_nilai_diizinkan(df, kolom, diizinkan):
    return int((~df[kolom].isin(diizinkan)).sum())

def cek_referensi(df, kolom, induk, kolom_induk):
    return int((~df[kolom].isin(induk[kolom_induk])).sum())

ev = pd.read_csv("/data/raw/web_events.csv")
cust = pd.read_csv("/data/app/customers.csv")

hasil = {
    "jumlah baris minimal 1": cek_jumlah_baris(ev, 1),
    "event_id tidak kosong": cek_tidak_kosong(ev, "event_id"),
    "event_id unik": cek_unik(ev, "event_id"),
    "event_type diizinkan": cek_nilai_diizinkan(ev, "event_type", ["view", "search", "add_to_cart", "checkout", "purchase"]),
    "customer_id ada di app.customers": cek_referensi(ev, "customer_id", cust, "customer_id"),
}
for nama, gagal in hasil.items():
    print(f"{nama}: {gagal} baris gagal")
print("baris diperiksa:", len(ev))`, note: "Semua pemeriksaan pada 23.559 baris <code>raw.web_events</code> menghasilkan 0. Daftar lima jenis aktivitas diambil dari kamus data TokoKita. Hasil 0 di semua baris berarti data lolos, bukan berarti pemeriksaannya tidak perlu: besok datanya bisa berbeda." }],
    },
    {
      title: "Kesegaran data",
      html: `<p><b>Kesegaran data</b> diukur dari selisih waktu antara baris terbaru dan waktu pemeriksaan. Pemeriksaan ini menangkap masalah yang tidak terlihat dari isi baris: sumbernya berhenti mengirim, sehingga laporan memakai data kemarin tanpa ada yang sadar.</p>
<p>Selisih dua waktu di pandas bertipe <code>Timedelta</code> (lama waktu). <code>pd.Timedelta(hours=24)</code> membuat lama waktu 24 jam, dan <code>.total_seconds()</code> mengubahnya menjadi detik. Di contoh, misalkan pipeline berjalan 31 Oktober 2025 pukul 06.00.</p>`,
      examples: [{ lang: "py", code: `import pandas as pd

ev = pd.read_csv("/data/raw/web_events.csv")
ev["event_ts"] = pd.to_datetime(ev["event_ts"], format="%Y-%m-%d %H:%M:%S")
terakhir = ev["event_ts"].max()
waktu_jalan = pd.Timestamp("2025-10-31 06:00:00")
umur = waktu_jalan - terakhir
print("aktivitas terakhir:", terakhir)
print("umur data:", umur)
print("umur dalam jam:", round(umur.total_seconds() / 3600, 1))
print("segar (maksimal 24 jam):", umur <= pd.Timedelta(hours=24))
print("segar (maksimal 6 jam):", umur <= pd.Timedelta(hours=6))`, note: "Aktivitas terakhir tercatat 30 Okt 2025 pukul 20.46.27, jadi umurnya 9 jam 13 menit 33 detik. Data ini lolos aturan 24 jam tetapi gagal aturan 6 jam. Jadi batasnya harus disepakati dulu: data yang sama bisa lolos atau gagal." }],
    },
    {
      title: "Menghentikan pipeline kalau data buruk",
      html: `<p>Pemeriksaan yang hanya mencetak peringatan mudah terlewat. Pipeline sebaiknya <b>berhenti</b> sebelum memuat data yang gagal, dan memberi tahu sebabnya.</p>
<p>Caranya dengan <b>kode keluar</b> dari bab terminal: <code>sys.exit(1)</code> mengakhiri skrip dengan kode 1. Seperti dijelaskan di bab terminal, program yang menjalankan tugas otomatis hanya melihat kode keluar untuk memutuskan apakah tugas berhasil. Kode di bawah memeriksa berkas pemasok <code>raw.supplier_price_upload</code>.</p>
<p>Kesalahan umum: memakai <code>try/except</code> yang menelan semua error, lalu skrip tetap keluar dengan kode 0. Dari luar, pipeline terlihat berhasil.</p>`,
      examples: [{ lang: "py", code: `import sys
import pandas as pd

def cek_tidak_kosong(df, kolom):
    return int(df[kolom].isna().sum())

def cek_nilai_diizinkan(df, kolom, diizinkan):
    return int((~df[kolom].isin(diizinkan)).sum())

def cek_referensi(df, kolom, induk, kolom_induk):
    return int((~df[kolom].isin(induk[kolom_induk])).sum())

u = pd.read_csv("/data/raw/supplier_price_upload.csv")
p = pd.read_csv("/data/app/products.csv")
u["sku"] = "TK-" + u["sku_text"].str.strip().str.upper().str.replace("-", "", regex=False).str[2:]

hasil = {
    "price_text tidak kosong": cek_tidak_kosong(u, "price_text"),
    "supplier diizinkan": cek_nilai_diizinkan(u, "supplier", ["CV Mekar Abadi", "PT Sumber Elektronik", "PT Rumah Sejahtera"]),
    "sku ada di app.products": cek_referensi(u, "sku", p, "sku"),
}
gagal = {nama: n for nama, n in hasil.items() if n > 0}
for nama, n in hasil.items():
    print(f"{'GAGAL' if n else 'lolos'}  {nama}: {n} baris")

if gagal:
    print("Pipeline dihentikan:", len(gagal), "pemeriksaan gagal")
    sys.exit(1)
print("Semua lolos, data dimuat")`, note: "Ketiga pemeriksaan gagal: 1 harga kosong (baris 2), 29 nama pemasok yang penulisannya tidak persis sama dengan daftar (misalnya <code>' pt sumber elektronik'</code> dan <code>'CV MEKAR ABADI '</code>), dan 4 kode produk yang tidak ada di <code>app.products</code> (baris 51–54). Baris terakhir tidak pernah tercetak, dan Dojo melaporkan kode keluar 1." }],
    },
    {
      title: "Pemeriksaan sebagai SQL: query yang harus kosong",
      html: `<p>Pemeriksaan juga bisa ditulis sebagai query yang <b>mengembalikan baris yang gagal</b>. Hasil 0 baris berarti lolos. Ini cara dbt bekerja: menurut dokumentasi dbt, setiap tes adalah query <code>select</code> yang mengembalikan baris gagal. Tes buatan sendiri disebut <i>singular test</i>, berupa berkas <code>.sql</code> di folder <code>tests</code>.</p>
<p>Query yang mengembalikan barisnya, bukan hanya jumlahnya, langsung menunjukkan baris mana yang harus diperbaiki.</p>
<p>Kesalahan umum: memeriksa nilai kosong hanya dengan <code>is null</code>. Di tabel <code>raw.supplier_price_upload</code>, harga baris 2 tersimpan sebagai teks kosong <code>''</code>, bukan NULL. Di CSV keduanya sama-sama sel kosong, sehingga pandas membacanya sebagai NaN. Di SQL, tulis <code>price_text is null or trim(price_text) = ''</code>.</p>`,
      examples: [
        { sql: `select 'TK-' || substring(replace(upper(trim(sku_text)), '-', '') from 3) as sku_bersih,
       price_text, effective_date_text, count(*) as jumlah
from raw.supplier_price_upload
group by 1, 2, 3
having count(*) > 1
order by 1`, note: "Tes duplikat: 7 kombinasi muncul dua kali. Karena hasilnya tidak kosong, tes ini gagal." },
        { sql: `select event_id, event_type
from raw.web_events
where event_type not in ('view', 'search', 'add_to_cart', 'checkout', 'purchase')`, expectEmpty: true, note: "Tes nilai diizinkan: 0 baris, jadi lolos. Hasil yang sama dengan pemeriksaan pandas di atas." },
        { sql: `select count(*) filter (where price_text is null) as pakai_is_null,
       count(*) filter (where price_text is null or trim(price_text) = '') as pakai_trim
from raw.supplier_price_upload`, note: "Dengan <code>is null</code> saja hasilnya 0, seolah semua harga terisi. Dengan tambahan <code>trim(price_text) = ''</code> hasilnya 1." },
      ],
    },
    {
      title: "Unit test untuk fungsi pemeriksaan",
      html: `<p>Fungsi pemeriksaan juga kode, jadi juga bisa salah. Unit test memastikan fungsi itu menghitung dengan benar, memakai DataFrame kecil yang jawabannya sudah jelas. Dua jenis tes ini saling melengkapi: unit test menjaga kode, uji data menjaga data.</p>
<p>Seperti di bab pytest, pytest mencari berkas bernama <code>test_*.py</code> dan fungsi yang namanya diawali <code>test</code>. Kode keluarnya 0 kalau semua tes lulus dan 1 kalau ada tes yang gagal.</p>`,
      examples: [{ lang: "py", code: `import pandas as pd
import pytest
from pathlib import Path

Path("cek.py").write_text('''
def cek_unik(df, kolom):
    return int(df[kolom].duplicated().sum())
''', encoding="utf-8")

Path("test_cek.py").write_text('''
import pandas as pd
from cek import cek_unik

def test_tanpa_kembar():
    df = pd.DataFrame({"id": [1, 2, 3]})
    assert cek_unik(df, "id") == 0

def test_satu_kembar():
    df = pd.DataFrame({"id": [1, 2, 2]})
    assert cek_unik(df, "id") == 1

def test_tiga_nilai_sama():
    df = pd.DataFrame({"id": [7, 7, 7]})
    assert cek_unik(df, "id") == 2
''', encoding="utf-8")

kode = pytest.main(["-q", "-p", "no:cacheprovider", "test_cek.py"])
print("kode keluar pytest:", int(kode))`, note: "Ketiga tes lulus, jadi kode keluarnya 0. Tes ketiga mencatat aturan yang mudah terlupa: nilai yang muncul tiga kali dihitung sebagai 2 baris kembar. Opsi <code>-p no:cacheprovider</code> mematikan folder cache pytest, yang tidak dibutuhkan di sini." }],
    },
    {
      title: "CI dan GitHub Actions",
      html: `<p>Dokumentasi GitHub mendefinisikan <b>CI</b> (<i>continuous integration</i>) sebagai kebiasaan sering melakukan commit ke repo bersama. Setiap kali kode dikirim, kode itu bisa otomatis di-<i>build</i> (disiapkan untuk dijalankan) dan diuji. Commit yang sering membuat kesalahan cepat ketahuan, dan kode yang harus diperiksa ulang lebih sedikit.</p>
<p><b>GitHub Actions</b> adalah layanan CI milik GitHub. Istilahnya:</p>
<ul><li><b>Workflow</b>: proses otomatis, ditulis sebagai berkas YAML berakhiran <code>.yml</code> atau <code>.yaml</code> di folder <code>.github/workflows</code> repo.</li>
<li><b><i>Event</i></b> (kejadian): pemicu workflow, misalnya <code>push</code> (ada commit dikirim) atau <code>pull_request</code> (pull request dibuka atau diperbarui).</li>
<li><b><i>Job</i></b>: kumpulan langkah yang dijalankan di satu mesin. Kalau ada beberapa job, bawaannya berjalan bersamaan.</li>
<li><b><i>Step</i></b> (langkah): satu perintah shell, atau satu <i>action</i>. Langkah berjalan berurutan.</li>
<li><b><i>Action</i></b>: langkah siap pakai buatan orang lain, misalnya untuk mengambil isi repo atau memasang Python.</li>
<li><b>Runner</b>: mesin yang menjalankan job. GitHub menyediakan runner Ubuntu Linux, Windows, dan macOS. Setiap kali workflow jalan, GitHub memakai mesin virtual baru, jadi tidak ada sisa dari run sebelumnya.</li></ul>
<p>Karena runner selalu baru, workflow harus menyiapkan semuanya sendiri: mengambil kode, memasang Python, memasang paket, lalu menjalankan tes.</p>`,
      examples: [],
    },
    {
      title: "Workflow pertama: pytest di setiap push",
      html: `<p>Repo latihan berisi empat berkas: modul pemeriksaan, berkas tes, daftar paket, dan workflow. <code>requirements.txt</code> adalah daftar paket yang dipasang pip sekaligus dengan <code>pip install -r requirements.txt</code>, satu nama paket per baris. Simpan setiap berkas dengan VS Code. Berkas workflow ada di folder <code>.github\\workflows</code>; nama folder <code>.github</code> diawali titik.</p>
<p>Arti isi workflow:</p>
<ul><li><code>name</code>: nama workflow yang tampil di GitHub.</li>
<li><code>on: [push, pull_request]</code>: workflow jalan setiap ada push ke branch mana pun, dan setiap pull request dibuka, diperbarui dengan commit baru, atau dibuka kembali. Cukup salah satu event terjadi.</li>
<li><code>jobs</code> berisi satu job bernama <code>uji</code>. <code>runs-on: ubuntu-latest</code> memilih runner Ubuntu.</li>
<li><code>steps</code>: daftar langkah. <code>uses</code> menjalankan action, <code>run</code> menjalankan perintah shell, <code>with</code> memberi masukan ke action, dan <code>name</code> adalah label langkah di GitHub. Tanda <code>|</code> setelah <code>run:</code> berarti beberapa baris perintah, dijalankan di shell yang sama.</li>
<li><code>actions/checkout</code> mengambil isi repo ke runner. <code>actions/setup-python</code> memasang Python versi yang diminta.</li></ul>
<p>Teks setelah <code>@</code> adalah versi action. Dokumentasi GitHub sangat menyarankan versi selalu ditulis. Contoh di dokumentasi GitHub saat bab ini ditulis memakai <code>checkout@v6</code> dan <code>setup-python@v5</code>; halaman repo kedua action sudah menyebut v7. Periksa halaman repo action sebelum menyalin.</p>
<p>Secara bawaan, sebuah langkah hanya jalan kalau semua langkah sebelumnya berhasil. Kalau pytest keluar dengan kode 1, job gagal.</p>`,
      examples: [
        { lang: "file", filename: "cek_kualitas.py", code: `import pandas as pd


def cek_tidak_kosong(df, kolom):
    return int(df[kolom].isna().sum())


def cek_unik(df, kolom):
    return int(df[kolom].duplicated().sum())


def cek_nilai_diizinkan(df, kolom, diizinkan):
    return int((~df[kolom].isin(diizinkan)).sum())`, note: "Modul fungsi pemeriksaan, sama dengan contoh di atas." },
        { lang: "file", filename: "test_cek_kualitas.py", code: `import pandas as pd

from cek_kualitas import cek_nilai_diizinkan, cek_tidak_kosong, cek_unik


def test_tidak_kosong_menghitung_nilai_kosong():
    df = pd.DataFrame({"harga": [1000, None, 2500]})
    assert cek_tidak_kosong(df, "harga") == 1


def test_unik_menghitung_baris_kembar():
    df = pd.DataFrame({"order_id": [1, 2, 2, 3, 3, 3]})
    assert cek_unik(df, "order_id") == 3


def test_nilai_diizinkan():
    df = pd.DataFrame({"status": ["shipped", "dikirim", "completed"]})
    assert cek_nilai_diizinkan(df, "status", ["shipped", "completed"]) == 1`, note: "Tiga unit test. Datanya buatan, jadi CI tidak butuh berkas data. Data memang tidak boleh masuk repo." },
        { lang: "file", filename: "requirements.txt", code: `pandas
pytest`, note: "Paket yang dipasang di runner." },
        { lang: "file", filename: ".github/workflows/uji.yml", code: `name: Uji kualitas

on: [push, pull_request]

jobs:
  uji:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - name: Pasang Python
        uses: actions/setup-python@v5
        with:
          python-version: "3.13"
      - name: Pasang paket
        run: |
          python -m pip install --upgrade pip
          pip install -r requirements.txt
      - name: Jalankan pytest
        run: pytest -q`, note: "Indentasi YAML memakai spasi, bukan tab. Runner memakai Ubuntu, jadi perintahnya <code>python</code> dan <code>pip</code>, bukan <code>py -m pip</code> seperti di Windows. Versi Python 3.13 tercantum di contoh dokumentasi GitHub." },
      ],
    },
    {
      title: "Mengirim dan membaca hasil di tab Actions",
      html: `<p>Jalankan tes di laptop dulu. Kalau lulus, commit dan push. Setiap push memicu workflow.</p>
<p>Cara membaca hasilnya, menurut dokumentasi GitHub: buka halaman repo, klik tab <b>Actions</b>, pilih workflow di panel kiri, lalu klik nama run. Klik job <code>uji</code> untuk melihat log setiap langkah. Langkah yang gagal otomatis terbuka. Hasil setiap job dan langkah bisa <i>success</i> (berhasil), <i>failure</i> (gagal), <i>canceled</i> (dibatalkan), atau <i>neutral</i> (netral, tidak berhasil dan tidak gagal). Untuk pull request, GitHub menampilkan hasil tes di halaman pull request itu, sehingga peninjau tahu apakah perubahan merusak tes sebelum menggabungkannya.</p>
<p>Pemilik repo bisa mewajibkan hasil ini. Dengan aturan <i>require status checks</i> pada branch <code>main</code> (branch yang dilindungi), semua pemeriksaan wajib harus lulus sebelum pull request bisa digabung.</p>
<p>Untuk DP-700: panduan ujiannya memuat <i>Implement lifecycle management in Fabric</i>, yaitu mengatur version control dan <i>deployment pipelines</i> (jalur memindahkan isi workspace dari pengembangan ke produksi), serta menangani data dobel, kosong, dan terlambat. Prinsipnya sama dengan bab ini.</p>`,
      examples: [
        { lang: "shell", code: `cd $HOME\\latihan-ci
py -m pip install pandas pytest
py -m pytest -q
git add .
git commit -m "Add data quality checks and CI workflow"
git push -u origin main`, note: "<code>py -m pytest -q</code> menjalankan tes yang sama di laptop. <code>-q</code> membuat keluarannya ringkas. Setelah push, buka tab Actions di GitHub: run baru muncul dengan judul commit tadi." },
      ],
    },
    {
      title: "dbt test di CI",
      html: `<p>Tes dbt adalah query, jadi harus dijalankan di database. Runner yang baru tidak punya database, tetapi GitHub Actions bisa menyalakan <b>service container</b>: container PostgreSQL yang hidup selama job berjalan. Menurut dokumentasi GitHub, service container butuh runner Linux. Kalau job berjalan langsung di runner, database bisa dihubungi di <code>localhost</code> port 5432.</p>
<p>Alurnya: nyalakan PostgreSQL, pasang dbt dari <code>requirements.txt</code>, lalu jalankan <code>dbt build</code>. Menurut dokumentasi dbt, perintah ini menjalankan model dan tes sesuai urutan ketergantungannya. Kalau tes pada satu model gagal, model sesudahnya dilewati. <code>profiles.yml</code> membaca kata sandi lewat fungsi <code>env_var</code> dbt, dan nilainya diisi dari <i>secret</i> GitHub, yaitu nilai rahasia yang disimpan di Settings repo, bukan di berkas.</p>
<p>Karena database CI kosong, dbt hanya bisa menguji data yang dimuat di job itu, misalnya data contoh kecil. Untuk data produksi, tes dbt dijalankan di pipeline terjadwal, misalnya dari Airflow.</p>`,
      examples: [
        { lang: "file", filename: ".github/workflows/dbt.yml", code: `name: Uji dbt

on: [pull_request]

jobs:
  dbt:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres
        env:
          POSTGRES_PASSWORD: \${{ secrets.DB_PASSWORD }}
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-python@v5
        with:
          python-version: "3.13"
      - run: pip install -r requirements.txt
      - name: Jalankan model dan tes dbt
        env:
          DBT_PASSWORD: \${{ secrets.DB_PASSWORD }}
        run: dbt build`, note: "Contoh untuk dibaca. Bagian <code>services</code> mengikuti contoh PostgreSQL di dokumentasi GitHub: <code>--health-cmd pg_isready</code> membuat job menunggu sampai PostgreSQL siap. <code>\${{ secrets.DB_PASSWORD }}</code> mengambil secret bernama DB_PASSWORD. <code>requirements.txt</code> di repo ini berisi paket dbt dan adapter PostgreSQL yang kamu pasang di bab dbt. Folder utama proyek dbt juga berisi <code>profiles.yml</code> yang membaca <code>env_var('DBT_PASSWORD')</code>." },
      ],
    },
  ],
  tsql: [
    { pg: "count(*) filter (where price_text is null or trim(price_text) = '')", tsql: "sum(case when price_text is null or trim(price_text) = '' then 1 else 0 end)", note: "Sintaks COUNT di dokumentasi SQL Server tidak memuat FILTER, jadi pemeriksaan dihitung dengan SUM dan CASE." },
    { pg: "timestamp '2025-11-01 06:00' - interval '24 hours'", tsql: "dateadd(hour, -24, cast('2025-11-01 06:00' as datetime2))", note: "DATEADD menambahkan angka (boleh negatif) ke bagian tanggal yang disebut, di sini hour." },
    { pg: "'TK-' || substring(x from 3)", tsql: "concat('TK-', substring(x, 3, len(x)))", note: "SUBSTRING di SQL Server wajib diberi panjang." },
  ],
  summary: [
    "Unit test memeriksa kode dengan data buatan; uji data memeriksa data sungguhan setiap kali pipeline jalan. Keduanya dibutuhkan.",
    "Enam pemeriksaan dasar: jumlah baris, tidak kosong, unik, nilai diizinkan/rentang, referensi, dan kesegaran.",
    "Tulis pemeriksaan sebagai fungsi yang mengembalikan jumlah baris gagal; 0 berarti lolos.",
    "Kalau ada yang gagal, hentikan pipeline dengan <code>sys.exit(1)</code> supaya penjadwal tahu.",
    "Di SQL, pemeriksaan adalah query yang harus mengembalikan 0 baris, seperti tes dbt. Periksa juga teks kosong <code>''</code>, bukan hanya NULL.",
    "CI menjalankan tes otomatis di setiap push dan pull request. Workflow GitHub Actions ada di <code>.github/workflows/*.yml</code>.",
    "Runner selalu baru: workflow mengambil kode (checkout), memasang Python dan paket, lalu menjalankan pytest. Hasilnya dibaca di tab Actions.",
    "dbt test di CI butuh database: service container PostgreSQL, dengan kata sandi dari secret GitHub.",
  ],
  drills: [
    {
      id: "pipe-05-01", kind: "choice",
      prompt: "Semua unit test untuk fungsi pembersih data lulus. Besok pagi pemasok mengirim berkas berisi 200 baris dengan kode produk yang tidak dikenal. Apa yang menangkap masalah ini?",
      options: [
        "Unit test yang sudah ada, karena unit test menjalankan kode",
        "Uji data yang memeriksa kode produk terhadap <code>app.products</code> setiap kali pipeline jalan",
        "Tidak ada; kalau kode benar, data pasti benar",
        "Pesan commit yang baik",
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
      prompt: "Pipeline berjalan 1 November 2025 pukul 06.00. Tulis tes kesegaran untuk lima tabel: <code>app.orders</code> (<code>order_ts</code>), <code>app.payments</code> (<code>paid_ts</code>), <code>app.shipments</code> (<code>shipped_ts</code>), <code>app.returns</code> (<code>return_ts</code>), dan <code>raw.web_events</code> (<code>event_ts</code>). Tampilkan hanya tabel yang waktu terbarunya lebih tua dari 24 jam sebelum waktu jalan, dengan kolom <code>nama_tabel</code> (misalnya 'app.orders') dan <code>data_terakhir</code>, urut menurut <code>nama_tabel</code>.",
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
      prompt: "Buat repo kosong bernama <code>latihan-ci</code> di GitHub (tanpa README), seperti di bab Git. Di laptop, buat folder <code>latihan-ci</code> berisi empat berkas dari bagian \"Workflow pertama\" (<code>cek_kualitas.py</code>, <code>test_cek_kualitas.py</code>, <code>requirements.txt</code>, <code>.github\\workflows\\uji.yml</code>). Jalankan perintah di bawah (ganti NAMA-AKUN), lalu tempel keluaran perintah terakhir.",
      command: `cd $HOME\\latihan-ci
git init -b main
git remote add origin https://github.com/NAMA-AKUN/latihan-ci.git
py -m pytest -q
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
        "Database yang bisa dihubungi, misalnya service container PostgreSQL di runner Linux, plus kata sandi dari secret GitHub, bukan ditulis di berkas",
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
  ],
};
