// Bagian 5, bab 5: uji kualitas data otomatis dan CI dengan GitHub Actions (tiket L05, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta alat dicek ke situs resmi dengan WebFetch (Context7 tidak dipakai, kuota habis): docs.github.com, docs.pytest.org,
// docs.getdbt.com, pip.pypa.io, learn.microsoft.com. Catatan sumber: docs/riset/2026-11-27-sumber-pipe-05.md.
// Tambahan 28 Des: catatan sumber 2026-12-28-sumber-pipe-05.md.
// Angka data dihitung dengan tools/query.mjs dan dengan menjalankan kode di Pyodide.
import { drills } from "./soal/pipe-05.js";

export default {
  id: "pipe-05",
  part: "pipeline",
  title: "Uji kualitas otomatis dan CI dengan GitHub Actions",
  topik: "uji data, pemeriksaan kualitas, sys.exit, unit test, CI, GitHub Actions, workflow_dispatch, secrets, matrix, artifact, cache, service container",
  lead: "Pipeline harga pemasok berjalan sukses, tetapi daftar harga yang terkirim salah. Di akhir bab kamu bisa membuat pipeline berhenti sebelum data buruk dimuat, dan membuat GitHub menguji kode pemeriksanya di setiap perubahan.",
  minutes: 130,
  goals: [
    "Menjelaskan beda uji data (memeriksa data setiap kali pipeline jalan) dan unit test (memeriksa kode dengan masukan buatan).",
    "Menulis pemeriksaan jumlah baris, nilai kosong, duplikat, nilai yang diizinkan, rentang nilai, referensi, dan kesegaran data dengan pandas.",
    "Menghentikan pipeline dengan kode keluar bukan nol kalau ada pemeriksaan yang gagal.",
    "Menulis pemeriksaan kualitas sebagai query SQL yang harus mengembalikan 0 baris.",
    "Membuat workflow GitHub Actions yang menjalankan pytest di setiap push dan pull request, lalu membaca hasilnya di tab Actions.",
    "Menjelaskan cara menjalankan dbt test di CI dengan database PostgreSQL sementara.",
    "Menjalankan workflow manual atau terjadwal, menyimpan secret, menguji banyak versi dengan matrix, serta memakai artifact dan cache.",
  ],
  terms: [
    { term: "ci", def: "<i>Continuous integration</i>: kebiasaan sering menggabungkan perubahan kode ke repo bersama, dan setiap perubahan otomatis diuji oleh mesin, sehingga kesalahan cepat ketahuan." },
    { term: "uji data", def: "Pemeriksaan otomatis terhadap data sungguhan setiap kali pipeline jalan, misalnya tidak ada nilai kosong, tidak ada duplikat, dan data cukup baru. Di dbt disebut <i>data test</i>." },
    { term: "kesegaran data", def: "Seberapa baru data terakhir yang masuk, diukur dari selisih waktu antara baris terbaru dan waktu pemeriksaan. Disebut juga <i>freshness</i>." },
    { term: "github actions", def: "Layanan GitHub untuk menjalankan perintah otomatis, misalnya tes, setiap kali terjadi sesuatu di repo, seperti push atau pull request." },
    { term: "workflow", def: "Proses otomatis di GitHub Actions, ditulis sebagai berkas YAML di folder <code>.github/workflows</code> repo. Isinya satu job atau lebih." },
    { term: "runner", def: "Mesin yang menjalankan job sebuah workflow. Runner milik GitHub dibuat baru untuk setiap kali workflow jalan." },
    { term: "service container", def: "Container tambahan, misalnya database PostgreSQL, yang dinyalakan GitHub Actions selama job berjalan supaya tes bisa memakai database sungguhan." },
    { term: "secret", def: "Nilai rahasia yang disimpan GitHub di luar berkas repo dan dibaca workflow saat berjalan." },
    { term: "matrix", def: "Pengaturan yang membuat satu job dijalankan untuk setiap kombinasi nilai, misalnya beberapa versi Python." },
    { term: "artifact", def: "Berkas hasil sebuah run yang disimpan GitHub supaya bisa diunduh." },
    { term: "cache", def: "Simpanan hasil unduhan atau hitungan yang dipakai lagi pada run berikutnya, dikenali lewat sebuah kunci." },
  ],
  introduces: [],
  sections: [
    {
      title: "Pipeline-nya sukses. Kenapa laporannya salah?",
      isi: [
        `<p>Semalam pipeline harga pemasok berjalan sampai selesai tanpa satu pun error, lalu daftar harga baru terkirim ke tim pemasaran. Pagi ini mereka membalas:</p>
<blockquote class="tiket" lang="en"><b>Marketing team, email</b><p>Some products in the price list don't exist in our catalog and at least one has no price. The job says success. Can you stop this from happening again?</p></blockquote>
<p><i>The job says success</i> berarti programnya tidak macet, isinya yang salah. <i>Stop this from happening again</i> berarti membetulkan berkas pagi ini saja tidak cukup: harus ada yang memeriksa setiap kali. Lima baris dari 61 baris berkas pemasok sudah cukup untuk melihat masalahnya:</p>`,
        { tabel: "select row_no, sku_text, price_text, effective_date_text, supplier from raw.supplier_price_upload where row_no in (1, 2, 24, 51, 55) order by row_no",
          judul: "Lima baris dari raw.supplier_price_upload", kolom: ["Baris", "Kode produk", "Harga", "Berlaku", "Pemasok"], sorot: [2, 4],
          tambah: { judul: "Ada apa?", isi: ["wajar", "harga kosong, nama pemasok beda tulisan", "sama persis dengan baris 55", "kode tidak ada di katalog", "sama persis dengan baris 24"] } },
        `<p>Database dan Python menerima kelima baris itu, karena semuanya teks yang sah. Yang tahu bahwa harga tidak boleh kosong hanya kamu dan tim pemakai datanya. Aturan seperti itu harus ditulis sebagai <b>uji data</b>: pemeriksaan terhadap data sungguhan setiap kali pipeline jalan.</p>
<p>Ini beda dengan <b>unit test</b> dari bab pytest, yang menguji kode dengan masukan buatan. Unit test membuktikan kodemu benar, tetapi tidak pernah melihat berkas yang dikirim pemasok besok. Enam pertanyaan yang paling sering dipakai:</p>
<div class="tw"><table class="t"><tr><th>Pemeriksaan</th><th>Pertanyaannya</th><th>Contoh TokoKita</th></tr>
<tr><td>Jumlah baris</td><td>Datanya datang, jumlahnya masuk akal?</td><td>berkas pemasok tidak kosong</td></tr>
<tr><td>Tidak kosong</td><td>Kolom wajib terisi?</td><td><code>price_text</code> berisi harga</td></tr>
<tr><td>Unik</td><td>Tidak ada yang dobel?</td><td>satu baris per produk, harga, dan tanggal</td></tr>
<tr><td>Nilai diizinkan dan rentang</td><td>Termasuk daftar atau batas yang disepakati?</td><td>nama pemasok salah satu dari tiga</td></tr>
<tr><td>Referensi</td><td>Kodenya ada di tabel induk?</td><td><code>sku</code> ada di <code>app.products</code></td></tr>
<tr><td>Kesegaran</td><td>Data terbarunya cukup baru?</td><td>aktivitas web terakhir belum lewat 24 jam</td></tr></table></div>
<p>Empat di antaranya sama dengan tes bawaan dbt: <code>not_null</code>, <code>unique</code>, <code>accepted_values</code>, dan <code>relationships</code>. Batas angkanya (berapa baris minimal, berapa jam paling lama) disepakati dengan pemakai data. Angka di bab ini hanya contoh.</p>`,
      ],
      cek: {
        q: "Semua unit test fungsi pembersihmu lulus, lalu pemasok mengirim berkas yang separuh harganya kosong. Apa yang terjadi kalau tidak ada uji data?",
        opsi: [
          { t: "Pipeline jalan terus dan harga kosong ikut dimuat", benar: true, kenapa: "Unit test tidak menyentuh berkas itu, dan sel kosong bukan error bagi program." },
          { t: "Unit test gagal karena datanya rusak", kenapa: "Unit test memakai data buatan di berkas tes, jadi hasilnya sama apa pun isi berkas pemasok." },
          { t: "Python berhenti dengan error di baris kosong", kenapa: "pandas membaca sel kosong sebagai nilai kosong tanpa keluhan." },
        ],
      },
      latihan: ["pipe-05-01", "pipe-05-14"],
    },
    {
      title: "Bisakah komputer yang membaca 61 baris itu?",
      isi: [
        `<p>Lima baris masih bisa dibaca mata. Seluruh berkas, setiap malam, tidak. Tulis setiap pemeriksaan sebagai fungsi kecil yang mengembalikan <b>jumlah baris yang gagal</b>. Angka 0 berarti lolos.</p>
<ul><li><code>isna()</code> menandai nilai kosong.</li>
<li><code>duplicated()</code> menandai baris yang sudah muncul sebelumnya. Yang muncul tiga kali mendapat dua tanda.</li>
<li><code>~kolom.isin(daftar)</code> menandai nilai di luar daftar. Untuk referensi, daftarnya diambil dari tabel induk.</li></ul>
<p>Kode produk dirapikan dulu, karena <code>' tk-10931'</code> dan <code>TK-10931</code> adalah produk yang sama.</p>`,
        { lang: "py", code: `import pandas as pd

def cek_tidak_kosong(df, kolom):
    return int(df[kolom].isna().sum())

def cek_unik(df, kolom):
    return int(df.duplicated(subset=kolom).sum())

def cek_nilai_diizinkan(df, kolom, diizinkan):
    return int((~df[kolom].isin(diizinkan)).sum())

def cek_referensi(df, kolom, induk, kolom_induk):
    return int((~df[kolom].isin(induk[kolom_induk])).sum())

u = pd.read_csv("/data/raw/supplier_price_upload.csv")
p = pd.read_csv("/data/app/products.csv")
u["sku"] = "TK-" + u["sku_text"].str.strip().str.upper().str.replace("-", "", regex=False).str[2:]

hasil = {
    "jumlah baris minimal 1": 0 if len(u) >= 1 else 1,
    "price_text tidak kosong": cek_tidak_kosong(u, "price_text"),
    "baris tidak dobel": cek_unik(u, ["sku", "price_text", "effective_date_text"]),
    "supplier diizinkan": cek_nilai_diizinkan(u, "supplier", ["CV Mekar Abadi", "PT Sumber Elektronik", "PT Rumah Sejahtera"]),
    "sku ada di app.products": cek_referensi(u, "sku", p, "sku"),
}
for nama, gagal in hasil.items():
    print(f"{nama}: {gagal} baris gagal")
print("baris diperiksa:", len(u))`,
          note: "Dari 61 baris: 1 harga kosong (baris 2), 7 baris dobel, 29 nama pemasok yang tulisannya tidak persis sama dengan daftar (misalnya ' pt sumber elektronik' dan 'CV MEKAR ABADI '), dan 4 kode produk yang tidak ada di app.products (baris 51–54). int(...) mengubah hasil sum() pandas menjadi bilangan bulat biasa." },
        `<p>Aturan yang sama pada data lain bisa lolos semua, misalnya <code>event_id</code> yang unik di <code>raw.web_events</code>. Itu bukan alasan membuang pemeriksaannya: besok datanya bisa berbeda.</p>`,
      ],
      cek: {
        q: "<code>cek_unik</code> menerima empat baris: A, A, A, B. Berapa yang dikembalikan?",
        opsi: [
          { t: "2", benar: true, kenapa: "Kemunculan pertama tidak ditandai. Dua kemunculan A sesudahnya ditandai." },
          { t: "3", kenapa: "Itu jumlah baris bernilai A. duplicated() membiarkan yang pertama." },
          { t: "1", kenapa: "Itu jumlah nilai yang dobel, bukan jumlah baris yang ditandai." },
        ],
      },
      latihan: ["pipe-05-03", "pipe-05-04"],
    },
    {
      title: "Sudah dicetak GAGAL, kenapa harganya tetap dimuat?",
      isi: [
        `<p>Rekanmu memasang pemeriksaan itu, dan besoknya daftar yang salah terkirim lagi. Lognya berisi tulisan GAGAL, tetapi tidak ada yang membaca log jam dua pagi, dan skripnya terus jalan ke langkah muat.</p>
<p>Pemeriksaan yang gagal harus <b>menghentikan</b> pipeline. Caranya dengan <b>kode keluar</b> dari bab terminal: <code>sys.exit(1)</code> mengakhiri skrip dengan kode 1. Program yang menjalankan tugas otomatis hanya melihat angka itu untuk memutuskan berhasil atau tidak.</p>`,
        { lang: "py", code: `import sys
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
print("Semua lolos, data dimuat")`,
          note: "Ketiga pemeriksaan gagal (1, 29, dan 4 baris), jadi skrip berhenti di sys.exit(1). Baris terakhir tidak pernah tercetak, dan Dojo melaporkan kode keluar 1. Tidak ada yang dimuat." },
        `<aside class="jebak"><p><code>try/except</code> yang menelan semua error membuat skrip tetap keluar dengan kode 0. Dari luar, pipeline terlihat berhasil, persis keluhan tim pemasaran.</p></aside>`,
      ],
      cek: {
        q: "Skrip menemukan 4 kode asing, mencetak peringatan, lalu selesai normal. Apa yang dilihat penjadwal?",
        opsi: [
          { t: "Tugas berhasil, karena kode keluarnya 0", benar: true, kenapa: "Penjadwal tidak membaca teks. Tanpa sys.exit bukan nol, tugasnya dianggap sukses." },
          { t: "Tugas gagal, karena ada kata GAGAL di log", kenapa: "Tulisan di log hanya untuk manusia. Penjadwal membaca kode keluar." },
          { t: "Tugas ditunda sampai peringatannya dibaca", kenapa: "Tidak ada mekanisme seperti itu. Skrip selesai, langkah berikutnya jalan." },
        ],
      },
    },
    {
      title: "Bisakah diperiksa tanpa Python?",
      isi: [
        `<p>Data yang sudah ada di database bisa diperiksa dengan SQL. Triknya: tulis query yang <b>mengembalikan baris yang gagal</b>. Hasil 0 baris berarti lolos. Tes dbt bekerja persis begitu, dan tes buatan sendiri, berupa berkas <code>.sql</code> di folder <code>tests</code>, disebut <i>singular test</i>. Karena yang dikembalikan barisnya, kamu langsung tahu apa yang harus dibetulkan.</p>`,
        { sql: `select 'TK-' || substring(replace(upper(trim(sku_text)), '-', '') from 3) as sku_bersih,
       price_text, effective_date_text, count(*) as jumlah
from raw.supplier_price_upload
group by 1, 2, 3
having count(*) > 1
order by 1`,
          note: "Tes duplikat: 7 kombinasi muncul dua kali, termasuk pasangan baris 24 dan 55. Hasilnya tidak kosong, jadi tes gagal." },
        `<p>Sekarang harga kosong. Yang pertama terpikir pasti <code>price_text is null</code>. Coba hitung keduanya:</p>`,
        { sql: `select count(*) filter (where price_text is null) as pakai_is_null,
       count(*) filter (where price_text is null or trim(price_text) = '') as pakai_trim
from raw.supplier_price_upload`,
          tebak: "Baris 2 harganya tampak kosong. Apakah is null menemukannya?",
          note: "is null memberi 0, seolah semua harga terisi. Harga baris 2 tersimpan sebagai teks kosong '', bukan NULL. Dengan trim(price_text) = '' hasilnya 1. Di CSV keduanya sama-sama sel kosong, sehingga pandas membacanya sebagai NaN." },
      ],
      cek: {
        q: "Tes SQL-mu untuk nilai diizinkan mengembalikan 0 baris. Artinya?",
        opsi: [
          { t: "Tidak ada baris yang melanggar, tes lolos", benar: true, kenapa: "Query itu mencari pelanggar. Tidak menemukan satu pun berarti aturannya dipenuhi." },
          { t: "Tabelnya kosong, tes gagal", kenapa: "Query tidak bisa membedakan itu. Karena itu jumlah baris diperiksa terpisah." },
          { t: "Query-nya salah, karena tes harus mengembalikan baris", kenapa: "Baris hanya muncul kalau ada yang rusak. Kosong adalah hasil yang diharapkan." },
        ],
      },
      latihan: ["pipe-05-06", "pipe-05-07"],
    },
    {
      title: "Semua baris benar. Kenapa angkanya angka kemarin?",
      isi: [
        `<p>Ada kegagalan yang tidak terlihat dari isi baris mana pun. Lihat data aktivitas web:</p>`,
        { tabel: "select count(*) as baris, count(*) - count(distinct event_id) as dobel, count(*) filter (where event_type not in ('view', 'search', 'add_to_cart', 'checkout', 'purchase')) as jenis_asing, count(*) filter (where customer_id not in (select customer_id from app.customers)) as pelanggan_asing, max(event_ts) as terakhir from raw.web_events",
          judul: "raw.web_events lolos pemeriksaan isi", kolom: ["Baris", "Dobel", "Jenis asing", "Pelanggan asing", "Aktivitas terakhir"] },
        `<p>Tidak ada <code>event_id</code> dobel, tidak ada <code>event_type</code> di luar lima jenis, tidak ada pelanggan asing. Nol di mana-mana. Tetapi kalau sumbernya berhenti mengirim sejak kemarin, semua hitungan itu tetap nol, dan laporan memakai data lama tanpa ada yang sadar. Yang menangkapnya adalah <b>kesegaran data</b> (<i>freshness</i>): selisih waktu antara baris terbaru dan waktu pemeriksaan.</p>
<p>Selisih dua waktu di pandas bertipe <code>Timedelta</code>, artinya lama waktu. <code>pd.Timedelta(hours=24)</code> adalah 24 jam, dan <code>.total_seconds()</code> mengubah lama waktu menjadi detik. Anggap pipeline berjalan 31 Oktober 2025 pukul 06:00.</p>`,
        { lang: "py", code: `import pandas as pd

ev = pd.read_csv("/data/raw/web_events.csv")
ev["event_ts"] = pd.to_datetime(ev["event_ts"], format="%Y-%m-%d %H:%M:%S")
terakhir = ev["event_ts"].max()
waktu_jalan = pd.Timestamp("2025-10-31 06:00:00")
umur = waktu_jalan - terakhir
print("aktivitas terakhir:", terakhir)
print("umur data:", umur)
print("umur dalam jam:", round(umur.total_seconds() / 3600, 1))
print("segar (maksimal 24 jam):", umur <= pd.Timedelta(hours=24))
print("segar (maksimal 6 jam):", umur <= pd.Timedelta(hours=6))`,
          note: "Aktivitas terakhir 30 Okt 2025 pukul 20:46:27, jadi umurnya 9 jam 13 menit 33 detik. Lolos aturan 24 jam, gagal aturan 6 jam. Data yang sama bisa lolos atau gagal, jadi batasnya harus disepakati dulu." },
      ],
      cek: {
        q: "Tim keuangan memakai laporan setiap pagi. Sumber pembayaran diam sejak kemarin siang. Pemeriksaan mana yang berbunyi?",
        opsi: [
          { t: "Kesegaran, asal batasnya lebih pendek dari lama diamnya", benar: true, kenapa: "Waktu baris terbaru tertinggal. Batas yang terlalu longgar akan membiarkannya lolos." },
          { t: "Unik, karena data kemarin terbaca dua kali", kenapa: "Barisnya tidak bertambah, jadi tidak ada yang dobel." },
          { t: "Tidak kosong, karena pembayaran hari ini belum terisi", kenapa: "Baris yang belum datang tidak punya kolom untuk diperiksa." },
        ],
      },
      latihan: ["pipe-05-02"],
    },
    {
      title: "Siapa yang memeriksa si pemeriksa?",
      isi: [
        `<p>Rekanmu menulis <code>cek_tidak_kosong</code> dengan membandingkan ke teks <code>""</code>. Di pandas sel kosong adalah NaN, bukan teks kosong, jadi fungsinya selalu menjawab 0. Uji datanya hijau setiap malam dan tidak menangkap apa pun.</p>
<p>Fungsi pemeriksaan juga kode. Uji dia dengan unit test, memakai DataFrame kecil yang jawabannya bisa kamu hitung sendiri. Seperti di bab pytest, pytest mencari berkas <code>test_*.py</code> dan fungsi berawalan <code>test</code>. Kode keluarnya 0 kalau semua lulus, 1 kalau ada yang gagal.</p>`,
        { lang: "py", code: `import pandas as pd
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
print("kode keluar pytest:", int(kode))`,
          note: "Ketiganya lulus, kode keluar 0. Tes ketiga mencatat aturan yang mudah terlupa: nilai yang muncul tiga kali dihitung 2 baris kembar. Opsi -p no:cacheprovider mematikan folder cache pytest." },
        `<p>Jadi ada dua penjaga dengan tugas berbeda: unit test menjaga kode, uji data menjaga data.</p>`,
      ],
      cek: {
        q: "Unit test untuk <code>cek_referensi</code> memakai tabel induk berisi satu kode dan data berisi dua kode, salah satunya asing. Apa yang harus di-assert?",
        opsi: [
          { t: "Hasilnya 1", benar: true, kenapa: "Jawabannya diketahui dari data buatan: satu kode tidak ada di induk." },
          { t: "Hasilnya sama dengan jumlah kode asing di berkas pemasok hari ini", kenapa: "Berkas pemasok berubah setiap hari, jadi tesnya bisa gagal walau fungsinya benar." },
          { t: "Fungsinya selesai tanpa error", kenapa: "Fungsi yang selalu menjawab 0 juga selesai tanpa error." },
        ],
      },
      latihan: ["pipe-05-05"],
    },
    {
      title: "Bagaimana kalau orang lupa menjalankan tesnya?",
      isi: [
        `<p>Unit test itu baru berguna kalau dijalankan setiap kali kode berubah, dan orang lupa. Serahkan ke mesin. Kebiasaan sering menggabungkan commit ke repo bersama, lalu mengujinya otomatis setiap kali, disebut <b>CI</b> (<i>continuous integration</i>). Kesalahan ketahuan cepat, saat perubahan yang harus diperiksa masih sedikit.</p>
<p><b>GitHub Actions</b> adalah layanan CI milik GitHub. Kamu menulis <b>workflow</b>: berkas YAML di folder <code>.github/workflows</code> repo, berakhiran <code>.yml</code> atau <code>.yaml</code>. Sebuah <i>event</i> (kejadian, misalnya push) memicunya. Isinya <i>job</i>, kumpulan langkah (<i>step</i>) di satu mesin bernama <b>runner</b>. Beberapa job berjalan bersamaan, langkah di dalam satu job berurutan. Runner GitHub (Ubuntu Linux, Windows, atau macOS) selalu mesin virtual baru, jadi workflow harus menyiapkan semuanya: ambil kode, pasang Python, pasang paket, jalankan tes.</p>
<p>Repo latihannya berisi empat berkas. <code>cek_kualitas.py</code> berisi kodenya, <code>test_cek_kualitas.py</code> tesnya, <code>requirements.txt</code> daftar paketnya, dan <code>uji.yml</code> workflow-nya, di folder <code>.github\\workflows</code> (nama <code>.github</code> diawali titik). Simpan dengan VS Code:</p>`,
        { lang: "file", filename: "cek_kualitas.py", code: `import pandas as pd


def cek_tidak_kosong(df, kolom):
    return int(df[kolom].isna().sum())


def cek_unik(df, kolom):
    return int(df[kolom].duplicated().sum())


def cek_nilai_diizinkan(df, kolom, diizinkan):
    return int((~df[kolom].isin(diizinkan)).sum())`,
          note: "Modul fungsi pemeriksaan." },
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
    assert cek_nilai_diizinkan(df, "status", ["shipped", "completed"]) == 1`,
          note: "Tiga unit test dengan data buatan, jadi CI tidak butuh berkas data. Data memang tidak boleh masuk repo." },
        { lang: "file", filename: "requirements.txt", code: `pandas
pytest`,
          note: "Satu nama paket per baris. pip install -r requirements.txt memasang semuanya sekaligus." },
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
        run: pytest -q`,
          note: "Indentasi memakai spasi, bukan tab. Runner-nya Ubuntu, jadi perintahnya python dan pip, bukan py -m pip seperti di Windows." },
        `<p><code>on: [push, pull_request]</code> berarti salah satu dari dua kejadian itu cukup: ada commit dikirim, atau pull request dibuka, diperbarui, atau dibuka kembali. <code>uses</code> menjalankan <i>action</i>, langkah siap pakai buatan orang lain: <code>actions/checkout</code> mengambil isi repo, <code>actions/setup-python</code> memasang Python. <code>run</code> menjalankan perintah shell (tanda <code>|</code> berarti beberapa baris), <code>with</code> memberi masukan ke action, <code>name</code> memberi label.</p>
<p>Teks sesudah <code>@</code> adalah versi action, dan dokumentasi GitHub sangat menyarankan selalu ditulis. Saat bab ini ditulis, contoh di dokumentasi GitHub memakai <code>checkout@v6</code> dan <code>setup-python@v5</code>, sedangkan halaman repo keduanya sudah menyebut v7. Periksa halaman repo sebelum menyalin.</p>`,
      ],
      cek: {
        q: "Di mana berkas tes dan paket berada saat runner mulai bekerja?",
        opsi: [
          { t: "Belum ada, sampai langkah workflow mengambil dan memasangnya", benar: true, kenapa: "Runner selalu mesin baru, jadi checkout dan pip install harus ditulis sendiri." },
          { t: "Sudah ada, disalin dari laptopmu saat push", kenapa: "Push hanya mengirim ke GitHub. Runner tidak tahu apa-apa tentang laptopmu." },
          { t: "Tersisa dari run sebelumnya di mesin yang sama", kenapa: "Setiap run memakai mesin virtual baru, tanpa sisa apa pun." },
        ],
      },
      latihan: ["pipe-05-09", "pipe-05-10"],
    },
    {
      title: "Tanda silang merah di GitHub. Lalu apa?",
      isi: [
        `<p>Jalankan tes di laptop dulu. Kalau lulus, commit dan push, lalu setiap push memicu workflow.</p>`,
        { lang: "shell", code: String.raw`cd $HOME\latihan-ci
py -m pip install pandas pytest
py -m pytest -q
"__pycache__/" | Out-File .gitignore -Encoding ascii
git add .
git commit -m "Add data quality checks and CI workflow"
git push -u origin main`,
          note: "Remote origin sudah harus terpasang, seperti di bab Git. -q membuat keluaran pytest ringkas. Baris .gitignore membuat Git mengabaikan __pycache__, folder yang dibuat Python sendiri saat tes berjalan dan tidak perlu ikut ke repo. Yang tampil di atas hanya keluaran pytest-nya.",
          keluaran: String.raw`...                                                                      [100%]
3 passed in 0.41s` },
        `<p>Di halaman repo, klik tab <b>Actions</b>, pilih workflow di panel kiri, klik nama run, lalu klik job <code>uji</code>. Langkah yang gagal terbuka sendiri. Hasilnya <i>success</i>, <i>failure</i>, <i>canceled</i> (dibatalkan), atau <i>neutral</i> (tidak berhasil dan tidak gagal). Secara bawaan, sesudah satu langkah gagal, langkah berikutnya tidak jalan. Pada pull request, hasilnya tampil di halaman pull request, jadi peninjau melihatnya sebelum menggabungkan. Branch <code>main</code> juga bisa dilindungi di pengaturan repo: dengan aturan bernama <i>require status checks</i>, pull request tidak bisa digabung sebelum pemeriksaan yang diwajibkan lulus.</p>
<h3>Tes dbt juga bisa jalan di sana</h3>
<p>Tes dbt adalah query, jadi butuh database, dan runner baru tidak punya. GitHub Actions bisa menyalakan <b>service container</b>: container tambahan, di sini PostgreSQL, yang hidup selama job berjalan. Ini butuh runner Linux, dan database dihubungi di <code>localhost</code> port 5432. Kata sandinya diambil dari <i>secret</i> GitHub, nilai rahasia yang disimpan di Settings repo, lalu dibaca <code>profiles.yml</code> lewat <code>env_var</code>.</p>`,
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
        run: dbt build`,
          note: "Contoh untuk dibaca. --health-cmd pg_isready membuat job menunggu sampai PostgreSQL siap. dbt build menjalankan model dan tes sesuai urutan ketergantungan. requirements.txt di repo ini berisi paket dbt dan adapter PostgreSQL dari bab dbt, dan folder utama proyek berisi profiles.yml. Berkas itu boleh ikut ke repo karena tidak memuat kata sandinya, hanya env_var('DBT_PASSWORD')." },
        `<p>Database di CI selalu mulai kosong. Jadi sebelum <code>dbt build</code> perlu satu langkah yang memuat data contoh kecil (tidak ditulis di contoh ini), dan hanya data itu yang diuji. Data produksi diuji di pipeline terjadwal, misalnya dari Airflow. Jadi permintaan tim pemasaran dijawab di dua tempat: uji data menghentikan berkas buruk saat pipeline jalan, dan CI menjaga kode pemeriksanya setiap kali diubah.</p>
<aside class="kerja"><p>Microsoft Fabric punya jalur bawaan untuk ini, namanya <i>deployment pipelines</i>: isi workspace dipindahkan dari pengembangan ke uji, lalu ke produksi.</p></aside>`,
      ],
      cek: {
        q: "Langkah Jalankan pytest berwarna merah di pull request rekanmu. Apa yang kamu lakukan sebagai peninjau?",
        opsi: [
          { t: "Buka lognya, lalu minta diperbaiki sebelum digabung", benar: true, kenapa: "Log menyebut tes mana yang gagal dan nilai yang diharapkan. Perubahan yang merusak tes jangan masuk main." },
          { t: "Gabungkan dulu, tesnya diperbaiki di commit berikutnya", kenapa: "main jadi berisi kode rusak, dan pipeline malam bisa memakainya." },
          { t: "Jalankan ulang terus sampai warnanya hijau", kenapa: "Tes yang memeriksa data buatan akan memberi hasil yang sama setiap kali." },
        ],
      },
      latihan: ["pipe-05-11", "pipe-05-12"],
    },
    {
      title: "Jumat sore mau dites ulang, tetapi tidak ada yang di-push",
      isi: [
        `<p>Workflow tadi hanya jalan saat push atau pull request. Kadang kamu mau menjalankannya sendiri, misalnya sesudah pemasok mengubah format, atau setiap pagi. Dua pemicu untuk itu: <code>workflow_dispatch</code> (dijalankan manual) dan <code>schedule</code> (terjadwal). Keduanya hanya berlaku kalau berkas workflow ada di branch utama (<code>main</code>).</p>`,
        { lang: "file", filename: ".github/workflows/manual.yml", code: `name: Uji manual dan harian

on:
  workflow_dispatch:
    inputs:
      batas_jam:
        description: "Umur data maksimal (jam)"
        type: number
        default: 24
  schedule:
    - cron: "0 1 * * 1-5"

jobs:
  uji:
    runs-on: ubuntu-latest
    steps:
      - run: echo "batas: \${{ inputs.batas_jam || 24 }} jam"`, note: "<code>|| 24</code> adalah nilai cadangan. <code>inputs</code> hanya terisi kalau workflow dijalankan manual, jadi pada jalan terjadwal ia kosong dan <code>default: 24</code> di atas tidak dipakai. Lima kolom cron sama seperti di bab Airflow: menit, jam, tanggal, bulan, hari. Waktunya UTC, jadi pukul 01:00 UTC sama dengan 08:00 WIB. <code>1-5</code> berarti Senin sampai Jumat. Jarak jadwal paling pendek 5 menit." },
        `<p>Cara menjalankannya: tab <b>Actions</b>, pilih workflow, klik <b>Run workflow</b>, pilih branch, isi masukan. Dari terminal bisa juga, dengan GitHub CLI (alat baris perintah <code>gh</code> dari GitHub):</p>`,
        { lang: "shell", code: String.raw`gh workflow run manual.yml -f batas_jam=6
gh run watch`, note: "<code>-f</code> mengisi masukan. <code>gh run watch</code> memantau run sampai selesai. Butuh izin tulis di repo." },
        `<p>Pemicu juga bisa dipersempit. <code>on: push:</code> dengan <code>branches: [main]</code> hanya untuk push ke <code>main</code>, dan <code>paths: ['**.py']</code> hanya kalau ada berkas Python yang berubah.</p>`,
      ],
      cek: {
        q: "Workflow dengan <code>workflow_dispatch</code> baru ada di branch fiturmu. Tombol Run workflow tidak muncul. Kenapa?",
        opsi: [
          { t: "Berkasnya belum ada di branch utama", benar: true, kenapa: "Pemicu manual hanya dikenali dari berkas di branch utama." },
          { t: "Masukannya belum diberi nilai bawaan", kenapa: "Nilai bawaan tidak menentukan apakah tombolnya tampil." },
          { t: "Tombol itu hanya untuk workflow terjadwal", kenapa: "Tombol itu justru khusus pemicu manual workflow_dispatch." },
        ],
      },
      latihan: ["pipe-05-16"],
    },
    {
      title: "Kata sandi database jangan sampai terbaca di repo",
      isi: [
        `<p>Workflow dbt tadi memakai <code>secrets.DB_PASSWORD</code>. <b>Secret</b> adalah nilai rahasia yang disimpan GitHub di luar berkas. Cara membuatnya: di repo buka <b>Settings</b>, lalu <b>Secrets and variables</b>, lalu <b>Actions</b>, lalu <b>New repository secret</b>. Atau dari terminal:</p>`,
        { lang: "shell", code: String.raw`gh secret set DB_PASSWORD
gh secret list`, note: "Perintah pertama menanyakan nilainya, sehingga tidak tersimpan di riwayat terminal. Yang kedua hanya menampilkan nama." },
        `<p>Di workflow, secret dibaca lewat <code>\${{ secrets.NAMA }}</code> dan biasanya diteruskan sebagai variabel lingkungan. Kodemu tinggal membacanya:</p>`,
        { lang: "py", code: `import os

os.environ["DB_PASSWORD"] = "contoh-rahasia"

sandi = os.environ.get("DB_PASSWORD")
if not sandi:
    raise SystemExit("DB_PASSWORD belum diisi")
print("panjang sandi:", len(sandi))`, note: "Baris <code>os.environ[...] =</code> hanya meniru runner di halaman ini. Jangan mencetak nilai rahasianya; cukup panjangnya atau bahwa ia ada." },
        `<p>Secret yang belum diisi menjadi teks kosong, jadi periksa seperti di atas. Workflow yang dipicu dari repo hasil <i>fork</i> (salinan repo milik orang lain) tidak mendapat secret, sehingga kode asing tidak bisa mencurinya. Pengecualiannya pemicu <code>pull_request_target</code>: ia tetap mendapat secret walaupun pull request-nya datang dari fork. Jangan menjalankan kode dari fork dengan pemicu itu.</p>`,
      ],
      cek: {
        q: "Pull request dari fork orang lain membuat langkah yang butuh database gagal karena sandinya kosong. Apa penjelasannya?",
        opsi: [
          { t: "Secret tidak diberikan ke run dari fork", benar: true, kenapa: "Ini perlindungan supaya kode asing tidak bisa membaca rahasiamu." },
          { t: "Secret hilang setelah dipakai satu kali", kenapa: "Secret tetap tersimpan sampai kamu menghapus atau menggantinya." },
          { t: "Runner tidak mendukung variabel lingkungan", kenapa: "Variabel lingkungan bekerja biasa di runner GitHub." },
        ],
      },
      latihan: ["pipe-05-17"],
    },
    {
      title: "Lulus di Python 3.13. Bagaimana di 3.12 milik rekanmu?",
      isi: [
        `<p>Tesmu lulus di runner berisi Python 3.13, tetapi rekanmu masih memakai 3.12 di Windows. Kamu bisa menyalin job untuk tiap pasangan, dan itu cepat jadi panjang. Cara yang rapi adalah <b>matrix</b>: satu job ditulis sekali, lalu GitHub menjalankannya untuk setiap kombinasi nilai yang kamu daftar.</p>`,
        { lang: "file", filename: ".github/workflows/matrix.yml", code: `name: Uji banyak versi

on: [pull_request]

jobs:
  uji:
    runs-on: \${{ matrix.os }}
    strategy:
      fail-fast: false
      matrix:
        os: [ubuntu-latest, windows-latest]
        python: ["3.12", "3.13"]
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-python@v7
        with:
          python-version: \${{ matrix.python }}
      - run: pip install -r requirements.txt
      - run: pytest -q
  lapor:
    needs: uji
    runs-on: ubuntu-latest
    steps:
      - run: echo "semua kombinasi lulus"`, note: "Dua nilai os kali dua versi Python menjadi empat job. <code>fail-fast: false</code> membuat satu kombinasi yang gagal tidak membatalkan yang lain. <code>needs: uji</code> membuat job <code>lapor</code> menunggu job <code>uji</code> berhasil; tanpa <code>needs</code>, job berjalan bersamaan." },
        { lang: "py", code: `os_list = ["ubuntu-latest", "windows-latest"]
python_list = ["3.12", "3.13"]
for os_name in os_list:
    for versi in python_list:
        print(os_name, versi)`, note: "Daftar empat kombinasi yang dibuat matrix. Menambah satu sumbu berisi tiga nilai membuatnya dua belas job, jadi pakai seperlunya." },
      ],
      cek: {
        q: "Matrix punya 3 versi Python dan 2 database. Berapa job yang dibuat?",
        opsi: [
          { t: "6 job", benar: true, kenapa: "Setiap versi dipasangkan dengan setiap database." },
          { t: "5 job", kenapa: "Sumbu matrix dikalikan, bukan dijumlahkan." },
          { t: "1 job", kenapa: "Matrix membuat satu job untuk setiap kombinasi." },
        ],
      },
      latihan: ["pipe-05-18"],
    },
    {
      title: "Daftar baris yang gagal hilang bersama runner-nya",
      isi: [
        `<p>Tes berhenti, tetapi daftar baris bermasalah tertulis di berkas pada runner, dan runner dibuang sesudah job selesai. Orang yang membuka log hanya melihat angka. Simpan berkas itu sebagai <b>artifact</b>: berkas hasil run yang bisa diunduh dari halaman run, lama sesudah runner-nya hilang.</p>`,
        { lang: "py", code: `import pandas as pd

u = pd.read_csv("/data/raw/supplier_price_upload.csv")
gagal = u[u["price_text"].isna()]
gagal.to_csv("baris_gagal.csv", index=False)
print(len(gagal), "baris ditulis")
print(pd.read_csv("baris_gagal.csv")[["row_no", "sku_text"]].to_string(index=False))`, note: "Skrip pemeriksa menulis baris yang gagal, dan langkah berikutnya mengunggah berkasnya. Ini untuk workflow yang menjalankan skrip pemeriksa seperti di atas. Workflow latihanmu hanya menjalankan pytest dengan data buatan, jadi tidak menghasilkan berkas itu." },
        { lang: "file", filename: ".github/workflows/cek-harga.yml (tambahan langkah)", code: `      - name: Simpan baris yang gagal
        if: \${{ failure() }}
        uses: actions/upload-artifact@v7
        with:
          name: baris-gagal
          path: baris_gagal.csv
          retention-days: 7`, note: "<code>if: \${{ failure() }}</code> membuat langkah ini jalan hanya kalau langkah sebelumnya gagal. Tanpa syarat itu, ia dilewati sesudah kegagalan. <code>retention-days</code> lama penyimpanannya. Data pelanggan jangan disimpan sebagai artifact." },
      ],
      cek: {
        q: "Langkah unggah tidak diberi <code>if</code>, lalu pytest gagal. Apa yang terjadi pada artifact?",
        opsi: [
          { t: "Tidak diunggah, karena langkahnya dilewati", benar: true, kenapa: "Secara bawaan, langkah sesudah kegagalan tidak dijalankan." },
          { t: "Diunggah seperti biasa oleh runner", kenapa: "Runner tidak mengunggah berkas tanpa langkah yang berjalan." },
          { t: "Tersimpan sampai run berikutnya dimulai", kenapa: "Setiap run memakai runner baru tanpa sisa berkas lama." },
        ],
      },
      latihan: ["pipe-05-19"],
    },
    {
      title: "Setiap run memasang pandas dari nol",
      isi: [
        `<p>Runner baru tidak menyimpan paket, jadi setiap run mengunduh ulang. <b>Cache</b> menyimpan hasil unduhan antar run dengan sebuah kunci. Untuk pip, cukup satu baris di <code>setup-python</code>:</p>`,
        { lang: "file", filename: ".github/workflows/uji.yml (bagian Python)", code: `      - uses: actions/setup-python@v7
        with:
          python-version: "3.13"
          cache: "pip"
      - run: pip install -r requirements.txt`, note: "Kuncinya dibentuk dari isi <code>requirements.txt</code>. Kalau berkas itu berubah, kuncinya berubah dan paket diunduh ulang. Untuk folder lain ada action <code>actions/cache</code>, dengan <code>path</code>, <code>key</code>, dan <code>hashFiles(...)</code>." },
        { lang: "py", code: `import hashlib

def kunci(isi):
    return "pip-" + hashlib.sha256(isi.encode()).hexdigest()[:8]

lama = kunci("pandas\\npytest\\n")
sama = kunci("pandas\\npytest\\n")
baru = kunci("pandas\\npytest\\nrequests\\n")
print(lama == sama, lama == baru)`, note: "Isi sama menghasilkan kunci sama (cache dipakai), isi berubah menghasilkan kunci baru (dibuat cache baru)." },
        `<p>Cache bukan tempat penyimpanan tetap: yang tidak dipakai lebih dari 7 hari dihapus, dan jumlahnya dibatasi per repo. Workflow harus tetap benar walau cache kosong. Jangan simpan rahasia di cache.</p>`,
      ],
      cek: {
        q: "Kamu menambah paket baru di <code>requirements.txt</code>. Apa yang terjadi pada cache pip?",
        opsi: [
          { t: "Kuncinya berubah, lalu cache baru dibuat", benar: true, kenapa: "Kunci dihitung dari isi berkas, sehingga perubahan isi memberi kunci baru." },
          { t: "Cache lama dipakai, paket baru tidak terpasang", kenapa: "pip install tetap memasang paket yang belum ada." },
          { t: "Workflow berhenti sampai cache dihapus manual", kenapa: "Cache yang tidak cocok cukup diabaikan, tanpa campur tanganmu." },
        ],
      },
      latihan: ["pipe-05-20"],
    },
  ],
  perintah: [
    { kelompok: "Pemeriksaan data", bentuk: "df[kolom].isna().sum()\ndf.duplicated(subset=kolom).sum()\n~df[kolom].isin(daftar)\nsys.exit(1)", arti: "Menghitung baris gagal dan menghentikan pipeline.", lain: true },
    { bentuk: "select ... group by ... having count(*) > 1\ncount(*) filter (where kolom is null or trim(kolom) = '')", arti: "Pemeriksaan sebagai query yang harus mengembalikan 0 baris.", lain: true },
    { kelompok: "Unit test", bentuk: "pytest -q\ndef test_nama(): assert hasil == harapan", arti: "Menguji fungsi pemeriksa dengan data buatan.", lain: true },
    { kelompok: "Workflow", bentuk: ".github/workflows/nama.yml\non: [push, pull_request]\njobs / runs-on / steps\nuses: actions/checkout@...\nrun: perintah", arti: "Kerangka GitHub Actions.", lain: true },
    { kelompok: "Pemicu", bentuk: "workflow_dispatch:\n  inputs: ...\nschedule:\n  - cron: \"0 1 * * 1-5\"\npush: branches: [main]\npaths: ['**.py']", arti: "Manual, terjadwal (UTC), atau dipersempit ke branch dan berkas tertentu.", lain: true },
    { bentuk: "gh workflow run berkas.yml -f nama=nilai\ngh run watch", arti: "Menjalankan dan memantau dari terminal.", lain: true },
    { kelompok: "Rahasia", bentuk: "gh secret set NAMA\ngh secret list\n${{ secrets.NAMA }}", arti: "Menyimpan dan membaca nilai rahasia.", lain: true },
    { kelompok: "Job", bentuk: "strategy:\n  fail-fast: false\n  matrix:\n    python: [\"3.12\", \"3.13\"]\n${{ matrix.python }}\nneeds: uji", arti: "Satu job untuk banyak kombinasi, dan urutan antar job.", lain: true },
    { kelompok: "Hasil dan kecepatan", bentuk: "if: ${{ failure() }}\nuses: actions/upload-artifact@v7\ncache: \"pip\"\nservices: postgres:", arti: "Menyimpan berkas hasil, menyimpan unduhan, dan menyalakan database sementara.", lain: true },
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
    "workflow_dispatch dan schedule menjalankan workflow tanpa push; keduanya dibaca dari branch utama, dan jadwal memakai UTC.",
    "Rahasia disimpan sebagai secret, matrix menguji banyak versi, artifact menyimpan hasil, cache mempercepat pemasangan.",
    "dbt test di CI butuh database: service container PostgreSQL, dengan kata sandi dari secret GitHub.",
  ],
  drills,
};
