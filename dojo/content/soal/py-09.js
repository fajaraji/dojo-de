// Soal bab py-09. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
  { id: "py-09-01", kind: "multi", prompt: "Rekan baru hanya menerima berkas <code>muat_harga.py</code>. Informasi apa yang hilang sehingga ia belum tentu bisa menjalankannya?",
    options: ["Versi Python yang dipakai", "Pustaka dan versinya", "Perintah untuk menjalankannya", "Warna tema editor penulisnya", "Jumlah baris di berkas"], answer: [0, 1, 2],
    why: "Versi Python, kebutuhan pustaka, dan cara menjalankan harus tertulis di proyek. Tema editor dan jumlah baris tidak memengaruhi apakah kode jalan.",
    hint: "Pikirkan apa yang akan ditanyakan rekanmu di chat." },
  { id: "py-09-02", kind: "match", prompt: "Pasangkan setiap berkas dengan tempatnya di proyek ber-src layout.", rows: ["<code>bersih.py</code>, aturan harga", "<code>test_bersih.py</code>", "<code>pyproject.toml</code>", "<code>__init__.py</code> milik paket"],
    choices: ["akar proyek", "<code>src/tokoharga/</code>", "<code>tests/</code>"], answer: [1, 2, 0, 1],
    why: "Kode paket beserta __init__.py ada di src/nama_paket/, tes terpisah di tests/, dan pyproject.toml di akar supaya alat menemukannya.",
    hint: "Kode yang dipasang ada di bawah src." },
  { id: "py-09-03", kind: "py", prompt: "Teks TOML sudah ada di variabel <code>teks</code>. Cetak nama proyek, lalu jumlah kebutuhan di <code>dependencies</code>, masing-masing satu baris.",
    start: `import tomllib

teks = """
[project]
name = "tokoharga"
dependencies = ["pandas>=3.0", "pyarrow"]
"""

print(teks)`,
    solution: `import tomllib

teks = """
[project]
name = "tokoharga"
dependencies = ["pandas>=3.0", "pyarrow"]
"""

data = tomllib.loads(teks)
print(data["project"]["name"])
print(len(data["project"]["dependencies"]))`,
    why: "<code>tomllib.loads</code> mengubah teks menjadi dict. Tabel <code>[project]</code> menjadi kunci <code>\"project\"</code>, dan daftar menjadi list. Keluarannya <code>tokoharga</code> lalu <code>2</code>.",
    hint: "Untuk teks pakai loads, bukan load." },
  { id: "py-09-04", kind: "choice", prompt: "Di <code>pyproject.toml</code> tertulis <code>muat-harga = \"tokoharga.cli:main\"</code> di bawah <code>[project.scripts]</code>. Apa yang terjadi saat pemakai mengetik <code>muat-harga</code>?",
    options: ["Berkas <code>main.py</code> dijalankan", "Fungsi <code>main</code> di modul <code>tokoharga.cli</code> dipanggil", "Semua berkas di <code>src/</code> dijalankan berurutan", "Tes proyek dijalankan"], answer: 1,
    why: "Sebelah kiri nama perintah, sebelah kanan <code>paket.modul:fungsi</code>. Fungsinya dipanggil tanpa argumen, sehingga <code>main</code> membaca argumen terminal lewat argparse.",
    hint: "Tanda titik dua memisahkan modul dan fungsi." },
  { id: "py-09-05", kind: "order", prompt: "Susun langkah memulai proyek baru dengan uv dari nol sampai tes jalan.",
    options: ["<code>uv add --dev pytest</code>", "<code>uv init tokoharga</code>", "<code>uv run pytest</code>", "<code>cd tokoharga</code>", "<code>uv pip install pytest --system</code>"], answer: [1, 3, 0, 2],
    why: "Buat proyek, masuk foldernya, catat pytest sebagai alat pengembang, lalu jalankan di environment proyek. <code>--system</code> memasang di luar proyek dan tidak tercatat.",
    hint: "Satu langkah tidak dipakai." },
  { id: "py-09-06", kind: "yesno", prompt: "Proyek memakai uv dan <code>uv.lock</code> ikut di-commit.", statements: ["<code>uv.lock</code> boleh diedit dengan tangan untuk mengganti versi.", "<code>uv sync --locked</code> gagal kalau lock tidak cocok dengan <code>pyproject.toml</code>.", "Satu <code>uv.lock</code> dipakai bersama oleh laptop Windows dan server Linux."], answer: [false, true, true],
    why: "Versi dinaikkan dengan perintah seperti <code>uv lock --upgrade-package</code>, bukan dengan mengetik. Lock bersifat lintas sistem operasi.",
    hint: "Siapa yang mengelola berkas lock?" },
  { id: "py-09-07", kind: "choice", prompt: "Versi sekarang 2.1.3. Kamu menambah opsi baru <code>--coba</code>. Semua cara pakai lama tetap jalan. Versi berikutnya?",
    options: ["2.1.4", "2.2.0", "3.0.0", "2.1.3.1"], answer: 1,
    why: "Fitur baru yang tidak merusak menaikkan MINOR, dan PATCH kembali nol.",
    hint: "Tambahan atau perbaikan?" },
  { id: "py-09-08", kind: "py", prompt: "Lengkapi <code>terbaru(daftar)</code> sehingga mengembalikan versi tertinggi dari daftar teks MAJOR.MINOR.PATCH. Keluaran yang diharapkan: <code>1.12.0</code>.",
    start: `def terbaru(daftar):
    return max(daftar)

print(terbaru(["1.9.3", "1.12.0", "1.2.10"]))`,
    solution: `def terbaru(daftar):
    return max(daftar, key=lambda v: tuple(int(x) for x in v.split(".")))

print(terbaru(["1.9.3", "1.12.0", "1.2.10"]))`,
    why: "<code>max</code> biasa membandingkan teks huruf demi huruf dan memilih <code>1.9.3</code>. Dengan <code>key</code> yang mengubah versi menjadi pasangan angka, 12 lebih besar daripada 9.",
    hint: "max menerima argumen key." },
  { id: "py-09-09", kind: "py", prompt: "Lengkapi parser: argumen posisi <code>berkas</code>, dan opsi <code>--batas</code> bertipe bilangan bulat dengan bawaan 0. Kode di bawahnya harus mencetak <code>harga.csv 6</code>.",
    start: `import argparse

parser = argparse.ArgumentParser()
parser.add_argument("berkas")
parser.add_argument("--batas", default=0)

args = parser.parse_args(["harga.csv", "--batas", "5"])
print(args.berkas, args.batas * 2 if isinstance(args.batas, str) else args.batas + 1)`,
    solution: `import argparse

parser = argparse.ArgumentParser()
parser.add_argument("berkas")
parser.add_argument("--batas", type=int, default=0)

args = parser.parse_args(["harga.csv", "--batas", "5"])
print(args.berkas, args.batas * 2 if isinstance(args.batas, str) else args.batas + 1)`,
    why: "Tanpa <code>type=int</code>, <code>args.batas</code> berisi teks <code>\"5\"</code> dan hitungannya menghasilkan <code>55</code>. Dengan <code>type=int</code> nilainya 5, dan 5 + 1 = 6.",
    hint: "Semua yang datang dari terminal berupa teks." },
  { id: "py-09-10", kind: "number", prompt: "Parser menerima <code>--format</code> dengan <code>choices=[\"csv\", \"json\"]</code>. Program dijalankan dengan <code>--format xml</code>. Berapa kode keluarnya?",
    answerPy: `import argparse
import sys
sys.stderr = sys.stdout
import io
buf, lama = io.StringIO(), sys.stderr
sys.stderr = buf
p = argparse.ArgumentParser()
p.add_argument("--format", choices=["csv", "json"])
try:
    p.parse_args(["--format", "xml"])
except SystemExit as e:
    kode = e.code
sys.stderr = lama
print(kode)`,
    why: "argparse keluar dengan kode 2 untuk argumen yang salah. Penjadwal mencatatnya sebagai gagal karena bukan 0.",
    hint: "Bukan 1." },
  { id: "py-09-11", kind: "py", prompt: "Lengkapi <code>host(env)</code>: kembalikan isi <code>TOKO_DB_HOST</code> dari dict <code>env</code>, atau <code>localhost</code> kalau tidak ada. Keluaran: <code>localhost</code> lalu <code>db-prod</code>.",
    start: `def host(env):
    return env["TOKO_DB_HOST"]

print(host({}))
print(host({"TOKO_DB_HOST": "db-prod"}))`,
    solution: `def host(env):
    return env.get("TOKO_DB_HOST", "localhost")

print(host({}))
print(host({"TOKO_DB_HOST": "db-prod"}))`,
    why: "<code>get</code> dengan nilai bawaan tidak error saat kuncinya tidak ada. Mengirim <code>env</code> sebagai argumen membuat fungsinya mudah dites; di program sungguhan kirim <code>os.environ</code>.",
    hint: "dict punya metode yang menerima nilai bawaan." },
  { id: "py-09-12", kind: "choice", prompt: "Berkas mana yang <b>di-commit</b> ke Git supaya rekan tahu variabel apa yang harus diisi?",
    options: ["<code>.env</code> berisi nilai asli", "<code>.env.example</code> berisi nama tanpa rahasia", "<code>.gitignore</code> berisi password", "Tidak ada, rekan bertanya saja"], answer: 1,
    why: "<code>.env</code> berisi rahasia dan diabaikan Git. <code>.env.example</code> memberi daftar nama variabel dan contoh nilai yang aman.",
    hint: "Yang rahasia tidak pernah masuk repo." },
  { id: "py-09-13", kind: "match", prompt: "Pasangkan pengaturan dengan tempat yang paling cocok.", rows: ["Password database di server", "Daftar kolom wajib, sama untuk semua orang", "Memuat ulang tanggal kemarin sekali ini", "Alamat database di laptopmu"],
    choices: ["argumen terminal", "environment atau <code>.env</code>", "berkas TOML yang di-commit"], answer: [1, 2, 0, 1],
    why: "Rahasia dan nilai per komputer ke environment, aturan proyek yang sama untuk semua ke TOML, dan pilihan sekali jalan ke argumen.",
    hint: "Tanyakan: berubah per apa? Per jalan, per komputer, atau per proyek?" },
  { id: "py-09-14", kind: "choice", prompt: "CI harus gagal kalau ada berkas yang belum rapi, tanpa mengubah berkasnya. Perintah mana?",
    options: ["<code>ruff format</code>", "<code>ruff format --check</code>", "<code>ruff check --fix</code>", "<code>ruff check --watch</code>"], answer: 1,
    why: "<code>--check</code> tidak menulis apa pun dan memberi kode keluar 1 kalau ada berkas yang akan berubah.",
    hint: "Di CI kamu ingin laporan, bukan perubahan." },
  { id: "py-09-15", kind: "choice", prompt: "Kode lama 40 berkas hampir tanpa type hint. Langkah mana yang paling masuk akal untuk mulai memakai mypy?",
    options: ["Nyalakan <code>--strict</code> untuk semuanya hari ini", "Beri hint pada modul yang paling sering dipakai, lalu ketatkan per modul", "Beri <code># type: ignore</code> di setiap baris", "Tunggu sampai semua berkas punya hint"], answer: 1,
    why: "Dokumentasi mypy menyebut <code>--strict</code> terlalu keras untuk basis kode besar yang sudah ada. Mengetatkan per modul memberi manfaat sejak awal.",
    hint: "Sedikit demi sedikit." },
  { id: "py-09-16", kind: "order", prompt: "Susun yang terjadi dan kamu lakukan saat hook format mengubah berkas waktu commit.",
    options: ["Hook jalan dan merapikan berkas", "Kamu menjalankan <code>git add</code> lagi", "<code>git commit</code>", "Commit dibatalkan", "Commit diulang dan berhasil", "Kamu menghapus folder <code>.git</code>"], answer: [2, 0, 3, 1, 4],
    why: "Hook berjalan sebelum commit dibuat. Kalau ia mengubah berkas, commit batal, perubahannya perlu di-add, lalu commit diulang.",
    hint: "Semuanya berawal dari satu perintah git." },
  { id: "py-09-17", kind: "choice", prompt: "Fixture memuat berkas besar yang hanya dibaca oleh 40 tes di banyak berkas tes. Scope mana yang cocok?",
    options: ["<code>function</code>", "<code>session</code>", "<code>class</code>", "Tidak bisa memakai fixture"], answer: 1,
    why: "<code>session</code> memuat sekali untuk seluruh jalan tes. Aman karena tes hanya membaca.",
    hint: "Berapa kali berkas itu perlu dimuat?" },
  { id: "py-09-18", kind: "py", prompt: "Tes ini gagal di komputer yang tidak punya <code>TOKO_BATAS</code>. Lengkapi dengan <code>monkeypatch</code> sehingga nilainya 7 selama tes. Keluaran: <code>1 passed</code>.",
    start: `import io
import re
import sys
from pathlib import Path

import pytest

Path("/kerja/test_batas.py").write_text('''
import os

def test_batas(monkeypatch):
    assert int(os.environ.get("TOKO_BATAS", "0")) == 7
''', encoding="utf-8")

buf, lama = io.StringIO(), sys.stdout
sys.stdout = buf
try:
    pytest.main(["-q", "-p", "no:cacheprovider", "/kerja/test_batas.py"])
finally:
    sys.stdout = lama
print(re.search(r"[0-9]+ (passed|failed)", buf.getvalue()).group(0))`,
    solution: `import io
import re
import sys
from pathlib import Path

import pytest

Path("/kerja/test_batas.py").write_text('''
import os

def test_batas(monkeypatch):
    monkeypatch.setenv("TOKO_BATAS", "7")
    assert int(os.environ.get("TOKO_BATAS", "0")) == 7
''', encoding="utf-8")

buf, lama = io.StringIO(), sys.stdout
sys.stdout = buf
try:
    pytest.main(["-q", "-p", "no:cacheprovider", "/kerja/test_batas.py"])
finally:
    sys.stdout = lama
print(re.search(r"[0-9]+ (passed|failed)", buf.getvalue()).group(0))`,
    why: "<code>monkeypatch.setenv</code> mengisi variabel hanya selama tes itu, sehingga hasilnya sama di komputer mana pun.",
    hint: "monkeypatch.setenv(nama, nilai), dan nilainya berupa teks." },
  { id: "py-09-19", kind: "py", prompt: "Buat <code>tiruan</code> yang gagal sekali dengan <code>ConnectionError</code> lalu menjawab 20000. Kode di bawahnya harus mencetak <code>20000 2</code>.",
    start: `from unittest.mock import Mock

def ambil_dengan_ulang(ambil):
    try:
        return ambil()
    except ConnectionError:
        return ambil()

tiruan = Mock(return_value=20000)
print(ambil_dengan_ulang(tiruan), tiruan.call_count)`,
    solution: `from unittest.mock import Mock

def ambil_dengan_ulang(ambil):
    try:
        return ambil()
    except ConnectionError:
        return ambil()

tiruan = Mock(side_effect=[ConnectionError(), 20000])
print(ambil_dengan_ulang(tiruan), tiruan.call_count)`,
    why: "Daftar di <code>side_effect</code> dipakai satu per panggilan. Isi berupa exception dimunculkan, isi lain dikembalikan.",
    hint: "Bukan return_value, tetapi yang menerima daftar." },
  { id: "py-09-20", kind: "choice", prompt: "Tes dengan mock lulus, tetapi di produksi layanan kurs mengembalikan teks, bukan angka. Kenapa tesnya tidak menangkap?",
    options: ["Mock menjawab sesuai yang kamu tulis, bukan sesuai layanan asli", "pytest tidak bisa membandingkan teks", "Mock selalu mengembalikan None", "Tesnya perlu dijalankan dua kali"], answer: 0,
    why: "Tiruan mewakili bayanganmu tentang layanan. Kecocokan dengan layanan asli perlu integration test.",
    hint: "Dari mana tiruan tahu bentuk jawaban asli?" },
  { id: "py-09-21", kind: "match", prompt: "Unit test atau integration test?", rows: ["Memeriksa <code>baca_harga(\"34,900\")</code>", "Memuat CSV ke database uji lalu menghitung barisnya", "Memeriksa coba ulang dengan mock", "Menjalankan perintah <code>muat-harga</code> pada berkas contoh sampai tersimpan"],
    choices: ["unit test", "integration test"], answer: [0, 1, 0, 1],
    why: "Unit test memeriksa satu fungsi dengan nilai atau tiruan. Yang memakai database atau menjalankan alur utuh adalah integration test.",
    hint: "Apakah menyentuh benda sungguhan?" },
  { id: "py-09-22", kind: "number", prompt: "Laporan coverage satu modul: <code>Stmts 40</code>, <code>Miss 6</code>. Berapa persen baris yang dijalankan tes?",
    answerSql: "select (40 - 6) * 100 / 40",
    why: "Yang jalan 40 - 6 = 34 dari 40, yaitu 85 persen.",
    hint: "Miss adalah yang tidak jalan." },
  { id: "py-09-23", kind: "order", prompt: "Susun satu putaran menulis tes lebih dulu untuk sebuah bug.",
    options: ["Perbaiki kode secukupnya", "Tulis tes yang menggambarkan hasil yang benar", "Jalankan semua tes dan pastikan lulus", "Jalankan tes dan lihat ia gagal", "Hapus tes yang gagal"], answer: [1, 3, 0, 2],
    why: "Merah dulu (tes gagal membuktikan ia menangkap bug), lalu hijau. Tes yang gagal tidak dihapus.",
    hint: "Merah dulu, baru hijau." },
  { id: "py-09-24", kind: "explain", level: "wawancara", prompt: "Pewawancara bertanya: <i>\"How would you turn a one-off Python script into something your team can maintain?\"</i> (Artinya: Bagaimana kamu mengubah skrip Python sekali pakai menjadi sesuatu yang bisa dirawat tim?) Jawab dalam 5–8 kalimat.",
    model: "Saya mulai dengan memecah skrip menjadi paket di folder src dan menulis kebutuhan, versi Python, serta perintah jalannya di pyproject.toml. Versi persis dikunci dengan berkas lock yang di-commit, dan CI memasang dengan uv sync --locked. Pengaturan yang berbeda per komputer dan rahasia diambil dari environment, dengan .env.example sebagai petunjuk, sedangkan aturan bersama ada di berkas TOML. Argumen terminal ditangani argparse supaya ada bantuan dan argumen salah ditolak. Ruff dan mypy berjalan lewat pre-commit dan diulang di CI. Aturan bisnis diberi unit test, sambungan ke berkas dan database diberi integration test. Rilis diberi nomor versi menurut semantic versioning.",
    why: "Jawaban yang baik menyebut susunan, kebutuhan dan lock, pengaturan, pemeriksaan otomatis, tes, dan versi, masing-masing dengan alasannya.",
    hint: "Ikuti urutan pertanyaan rekan baru: kode, kebutuhan, cara jalan, cara tahu masih benar." },
  { id: "py-09-25", kind: "multi", level: "wawancara", prompt: "CI sebuah proyek hijau, tetapi muatan malam di server gagal dengan pustaka yang versinya berbeda dan password yang kosong. Perbaikan mana yang menyasar penyebabnya?",
    options: ["Server memasang dengan <code>uv sync --locked</code>", "Program berhenti dengan pesan jelas kalau variabel wajib kosong", "Menulis password di <code>pyproject.toml</code>", "Menghapus <code>uv.lock</code> supaya selalu dapat versi terbaru", "Menaikkan persentase coverage"], answer: [0, 1],
    why: "Versi yang berbeda diselesaikan dengan memasang menurut lock. Password kosong harus ketahuan di awal dengan pesan jelas. Menaruh rahasia di repo berbahaya, menghapus lock memperparah, dan coverage tidak menyentuh keduanya.",
    hint: "Ada dua gejala, cari satu obat untuk masing-masing." },
  { id: "py-09-26", kind: "choice", level: "wawancara", prompt: "Rekan menambah aturan harga baru tanpa tes, lalu aturan lama rusak di produksi. Kebiasaan mana yang paling langsung mencegahnya?",
    options: ["Tes aturan lama dan baru yang wajib lulus di CI", "Formatter dijalankan sebelum commit", "Menaikkan versi MAJOR", "Menambah docstring di fungsi"], answer: 0,
    why: "Hanya tes yang menjalankan fungsi dan memeriksa hasilnya. CI memastikan tes itu dijalankan walaupun penulisnya lupa.",
    hint: "Alat mana yang benar-benar memeriksa hasil?" },
];
