// Bab 9 Python: proyek yang bisa dipakai rekan. src layout, pyproject.toml, uv dan uv.lock, versi dan wheel,
// argparse, pengaturan (environment, .env, TOML, YAML), Ruff, mypy, pre-commit, pytest (fixture, monkeypatch,
// caplog, mock, coverage, unit dan integration test, menulis tes lebih dulu).
// Kasus: skrip pemuat harga pemasok dari bab kode yang rapi dijadikan proyek "tokoharga".
// Daftar klaim dan URL: docs/riset/2026-12-28-sumber-py-09.md.
import { drills } from "./soal/py-09.js";

// Proyek kecil yang dipakai contoh pytest. Isinya sudah ditampilkan di halaman sebelumnya.
const PROYEK = String.raw`from pathlib import Path

akar = Path("/kerja/tokoharga")
(akar / "src/tokoharga").mkdir(parents=True)
(akar / "tests").mkdir()
(akar / "pyproject.toml").write_text('''
[tool.pytest.ini_options]
pythonpath = ["src"]
markers = ["integration: menyentuh berkas data asli"]
''', encoding="utf-8")
(akar / "src/tokoharga/__init__.py").write_text("", encoding="utf-8")
(akar / "src/tokoharga/bersih.py").write_text('''
def baca_harga(teks):
    t = teks.replace("Rp", "").strip().removesuffix(",00")
    if t == "":
        raise ValueError("harga kosong")
    return int(t.replace(".", "").replace(",", ""))
''', encoding="utf-8")
`;

// Pembantu menjalankan pytest di Dojo dan mencetak baris penting saja.
const JALANKAN = String.raw`import io
import re
import sys
import pytest

def jalankan(*argumen):
    buf = io.StringIO()
    lama = sys.stdout
    sys.stdout = buf
    try:
        kode = pytest.main(["-q", "-p", "no:cacheprovider", *argumen])
    finally:
        sys.stdout = lama
    for baris in buf.getvalue().splitlines():
        if baris.startswith(("E ", "FAILED")) or " passed" in baris or " failed" in baris:
            print(re.sub(r" in [0-9.]+s.*", "", baris))
    print("kode keluar:", int(kode))
`;

const SIAP = PROYEK + JALANKAN;
const SIAP_KET = "proyek <code>/kerja/tokoharga</code> (paket <code>bersih.py</code> berisi <code>baca_harga</code>) dan fungsi <code>jalankan()</code>";

export default {
  id: "py-09",
  part: "python",
  title: "Proyek Python yang bisa dirawat tim",
  topik: "src layout, pyproject.toml, uv, argparse, .env, TOML, YAML, Ruff, mypy, pre-commit, pytest",
  lead: "Skrip pemuat harga pemasok hanya jalan di laptopmu, dan minggu depan rekanmu yang harus merawatnya. Di bab ini satu berkas skrip itu kamu ubah menjadi proyek yang bisa dipasang, diatur, diperiksa, dan dites oleh orang lain.",
  minutes: 260,
  goals: [
    "Menyusun proyek dengan folder <code>src/</code> dan <code>pyproject.toml</code>, lalu memasangnya dengan <code>uv</code> atau <code>venv</code> dan <code>pip</code>.",
    "Menjelaskan gunanya berkas lock, dan kapan memakai <code>uv sync --locked</code>.",
    "Memberi nomor versi dengan semantic versioning dan membuat wheel.",
    "Menerima argumen dengan <code>argparse</code> dan membaca pengaturan dari environment, <code>.env</code>, TOML, dan YAML.",
    "Memasang Ruff, mypy, dan pre-commit, serta membaca pesannya.",
    "Menulis tes dengan fixture, <code>monkeypatch</code>, <code>caplog</code>, dan mock, membaca laporan coverage, dan menulis tes lebih dulu.",
  ],
  terms: [
    { term: "src layout", def: "Susunan proyek yang menaruh kode paket di dalam folder <code>src/</code>, terpisah dari tes dan berkas pengaturan." },
    { term: "pyproject.toml", def: "Berkas pengaturan standar proyek Python: nama, versi, kebutuhan pustaka, dan pengaturan alat." },
    { term: "lock file", def: "Berkas berisi versi persis setiap pustaka yang terpasang, supaya komputer lain memasang yang sama." },
    { term: "wheel", def: "Berkas <code>.whl</code>: paket Python siap pasang." },
    { term: "semantic versioning", def: "Aturan nomor versi MAJOR.MINOR.PATCH: perubahan yang merusak, fitur baru, dan perbaikan." },
    { term: "linter", def: "Alat yang membaca kode tanpa menjalankannya dan melaporkan kemungkinan kesalahan." },
    { term: "formatter", def: "Alat yang menulis ulang tata letak kode (spasi, baris, kutip) menurut satu gaya." },
    { term: "mock", def: "Benda tiruan di dalam tes yang menggantikan fungsi atau objek asli dan mencatat bagaimana ia dipanggil." },
    { term: "integration test", def: "Tes yang menjalankan beberapa bagian bersama, termasuk berkas atau database sungguhan." },
    { term: "coverage", def: "Ukuran baris kode mana yang ikut dijalankan saat tes." },
  ],
  introduces: ["py:import argparse", "py:import tomllib", "py:import unittest"],
  sections: [
    {
      title: "Di laptopku jalan, di laptop rekanku tidak",
      topik: "venv, pip",
      isi: [
        `<p>Skrip <code>muat_harga.py</code> dari bab <a href="#py-07">kode yang rapi</a> sudah berbulan-bulan jalan di laptopmu. Sekarang rekan baru diminta merawatnya.</p>
<blockquote class="tiket" lang="en"><b>Data team lead, chat</b><p>Can Rina run the price loader on her machine by Friday? She should not need you to set it up.</p></blockquote>
<p>Kata yang menentukan adalah <i>on her machine</i> (di komputernya) dan <i>should not need you</i> (tanpa bantuanmu). Mengirim satu berkas <code>.py</code> tidak cukup. Rina tidak tahu versi Python yang dipakai, pustaka apa yang harus dipasang, versi berapa, dan perintah apa yang menjalankannya.</p>
<p>Alat yang sudah kamu kenal adalah <b>venv</b> dan <b>pip</b>. <code>venv</code> membuat <i>virtual environment</i>: folder berisi Python dan pustaka milik satu proyek, supaya proyek lain tidak ikut berubah. <code>pip</code> memasang pustaka ke folder itu.</p>`,
        { lang: "shell", code: "py -m venv .venv\n.venv\\Scripts\\Activate.ps1\npy -m pip install pandas pytest\npy -m pip freeze > requirements.txt", note: "Baris kedua mengaktifkan environment, sehingga <code>py</code> dan <code>pip</code> sesudahnya memakai folder <code>.venv</code>. <code>pip freeze</code> menulis daftar pustaka yang terpasang beserta versinya." },
        `<p>Ini sudah membantu, tetapi masih ada lubang. <code>requirements.txt</code> dibuat hanya kalau kamu ingat menjalankan <code>pip freeze</code>. Pustaka yang kamu pasang sesudahnya tidak tercatat, dan di komputer orang lain baris <code>import</code>-nya berhenti dengan <code>ModuleNotFoundError</code>. Daftar itu juga memuat apa saja yang kebetulan terpasang, tanpa membedakan yang benar-benar dipakai kode dan yang dulu kamu coba lalu lupa. Dokumentasi pip sendiri menyebut <code>freeze</code> melaporkan yang terpasang, bukan menghitung pemecahan kebutuhan.</p>
<p>Yang dibutuhkan proyek supaya bisa diserahkan:</p>
<div class="tw"><table class="t"><tr><th>Pertanyaan Rina</th><th>Jawabannya disimpan di</th></tr>
<tr><td>Kodenya yang mana?</td><td>folder <code>src/</code></td></tr>
<tr><td>Butuh pustaka apa?</td><td><code>pyproject.toml</code></td></tr>
<tr><td>Versi persisnya?</td><td>berkas lock</td></tr>
<tr><td>Cara menjalankan?</td><td>perintah di <code>pyproject.toml</code> dan <code>README.md</code></td></tr>
<tr><td>Masih benar setelah diubah?</td><td>folder <code>tests/</code></td></tr></table></div>`,
      ],
      cek: {
        q: "Rekanmu memasang dari <code>requirements.txt</code> yang kamu buat bulan lalu. Sesudahnya kamu menambah satu pustaka baru tanpa membuat ulang berkasnya. Apa yang ia alami?",
        opsi: [
          { t: "Error saat import pustaka baru", benar: true, kenapa: "Berkasnya tidak tahu apa-apa tentang pustaka yang dipasang sesudah ia dibuat." },
          { t: "pip memasangnya sendiri saat skrip jalan", kenapa: "Python tidak memasang apa pun saat import. Ia hanya gagal kalau modulnya tidak ada." },
          { t: "Tidak ada masalah karena venv menyalinnya", kenapa: "venv milikmu ada di laptopmu. Ia tidak ikut terkirim bersama requirements.txt." },
        ],
      },
      latihan: ["py-09-01"],
    },
    {
      title: "Satu berkas panjang mau dipecah",
      topik: "src/, package, __init__.py",
      isi: [
        `<p>Skripmu berisi pembersih harga, pembaca pengaturan, dan bagian utama, semuanya dalam satu berkas. Rina hanya ingin membetulkan aturan harga, tetapi harus menggulir semuanya. Pecah menurut tugas.</p>
<p>Satu berkas <code>.py</code> disebut <b>module</b>. Folder berisi modul yang bisa di-import bersama disebut <b>package</b> (paket). Berkas <code>__init__.py</code> di dalamnya menandai folder itu sebagai paket, dan boleh kosong. Susunan yang dipakai proyek ini:</p>
<pre>tokoharga/
  pyproject.toml
  README.md
  src/
    tokoharga/
      __init__.py
      bersih.py      aturan harga dan kode produk
      pengaturan.py  membaca pengaturan
      cli.py         argumen dari terminal dan fungsi main
  tests/
    test_bersih.py</pre>
<p>Susunan dengan kode paket di dalam <code>src/</code> disebut <b>src layout</b>. Lawannya, <i>flat layout</i>, menaruh folder <code>tokoharga/</code> langsung di akar proyek. Bedanya penting. Saat kamu menjalankan <code>py -m pytest</code> dari akar proyek, Python ikut mencari modul di folder itu. Jadi di flat layout <code>import tokoharga</code> langsung berhasil walaupun paketnya belum pernah dipasang. Di laptopmu semua lulus, lalu di komputer rekan ada berkas yang ternyata tidak ikut terpasang. Di src layout paket harus dipasang dulu, sehingga yang dites adalah hasil pasangnya.</p>
<p>Contoh ini menaruh satu modul di <code>demo/src/</code>, lalu mencoba import sebelum dan sesudah Python tahu letak <code>src/</code>. <code>sys.path</code> adalah daftar folder tempat Python mencari modul. <code>mkdir(parents=True)</code> membuat folder beserta induknya.</p>`,
        { lang: "py", code: String.raw`import sys
from pathlib import Path

# modulnya akan berada di /kerja/demo/src/harga.py
sumber = Path("/kerja/demo/src")
sumber.mkdir(parents=True)
(sumber / "harga.py").write_text('def rapikan(teks):\n    return teks.strip().upper()\n', encoding="utf-8")

try:
    import harga
except ModuleNotFoundError as e:
    print("sebelum:", e)

sys.path.insert(0, "/kerja/demo/src")
import harga
print("sesudah:", harga.rapikan(" tk-10931 "))
sys.path.remove("/kerja/demo/src")`, note: "Import pertama gagal karena Python tidak mencari di dalam <code>src/</code>. Di proyek sungguhan kamu tidak mengubah <code>sys.path</code>: paketnya dipasang dalam mode <i>editable</i>, artinya yang dipasang adalah penunjuk ke folder sumbermu, sehingga perubahan kode langsung terpakai." },
        `<p>Import antarmodul di dalam paket ditulis dengan nama paketnya, misalnya <code>from tokoharga.bersih import baca_harga</code>. Berkas <code>bersih.py</code> yang dipakai sepanjang bab ini isinya fungsi <code>baca_harga</code> yang sudah kamu kenal:</p>`,
        { lang: "file", filename: "src/tokoharga/bersih.py", code: `"""Aturan membersihkan data dari pemasok."""


def baca_harga(teks: str) -> int:
    """Mengubah teks harga pemasok menjadi rupiah.

    Args:
        teks: misalnya "Rp141.900,00" atau "34,900".

    Raises:
        ValueError: kalau teksnya kosong atau bukan angka.
    """
    t = teks.replace("Rp", "").strip().removesuffix(",00")
    if t == "":
        raise ValueError("harga kosong")
    return int(t.replace(".", "").replace(",", ""))`, note: "Teks bertanda kutip tiga adalah <b>docstring</b>. Yang di baris paling atas menjelaskan modul, yang di bawah <code>def</code> menjelaskan fungsi: apa hasilnya, masukan seperti apa, dan error apa yang bisa muncul. Tulisan <code>: str</code> dan <code>-&gt; int</code> adalah type hint, catatan jenis masukan dan hasil." },
      ],
      cek: {
        q: "Di flat layout semua tesmu lulus. Rina memasang paketnya dan mendapat <code>ModuleNotFoundError</code> untuk satu submodul. Kenapa src layout akan membantu?",
        opsi: [
          { t: "Tesmu dipaksa memakai paket yang terpasang", benar: true, kenapa: "Berkas yang tidak ikut terpasang akan ketahuan di laptopmu sendiri, sebelum sampai ke rekan." },
          { t: "Python lebih cepat mencari di folder src", kenapa: "Nama src tidak punya arti khusus bagi Python, dan tidak mengubah kecepatan." },
          { t: "src membuat pustaka terpasang otomatis", kenapa: "Pustaka dipasang oleh pip atau uv berdasarkan pyproject.toml, bukan oleh susunan folder." },
        ],
      },
      latihan: ["py-09-02"],
    },
    {
      title: "Di mana daftar kebutuhannya ditulis?",
      topik: "pyproject.toml, TOML, penentu versi",
      isi: [
        `<p>Folder sudah rapi, tetapi Python belum tahu nama proyekmu, pustaka yang dibutuhkan, dan perintah untuk menjalankannya. Semuanya ditulis di satu berkas, <code>pyproject.toml</code>, di akar proyek.</p>
<p>Formatnya <b>TOML</b>: baris <code>kunci = nilai</code>, dikelompokkan di bawah judul dalam kurung siku yang disebut tabel. Teks diberi kutip, daftar memakai <code>[...]</code>, dan <code>#</code> memulai komentar.</p>`,
        { lang: "file", filename: "pyproject.toml", code: `[project]
name = "tokoharga"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = [
    "pandas>=3.0",
]

[project.scripts]
muat-harga = "tokoharga.cli:main"

[dependency-groups]
dev = ["pytest", "ruff", "mypy"]

[build-system]
requires = ["uv_build>=0.14,<0.15"]
build-backend = "uv_build"`, note: "<code>[project]</code> memuat identitas proyek: <code>name</code> dan <code>version</code> wajib ada. <code>[project.scripts]</code> membuat perintah terminal bernama <code>muat-harga</code> yang memanggil fungsi <code>main</code> di <code>tokoharga/cli.py</code> tanpa argumen. <code>[dependency-groups]</code> berisi alat untuk pengembang, yang tidak ikut dibutuhkan pemakai. <code>[build-system]</code> menyebut alat yang merakit paketnya." },
        `<p>Teks seperti <code>pandas&gt;=3.0</code> adalah <b>penentu versi</b>. Bentuk yang sering muncul:</p>
<div class="tw"><table class="t"><tr><th>Ditulis</th><th>Artinya</th></tr>
<tr><td><code>pandas&gt;=3.0</code></td><td>3.0 atau yang lebih baru, termasuk 4.0</td></tr>
<tr><td><code>pandas~=3.0</code></td><td>sama dengan <code>&gt;=3.0, ==3.*</code>: 3.x saja</td></tr>
<tr><td><code>pandas~=3.0.2</code></td><td><code>&gt;=3.0.2, ==3.0.*</code>: 3.0.x saja</td></tr>
<tr><td><code>pandas==3.0.2</code></td><td>tepat versi itu</td></tr>
<tr><td><code>pandas&gt;=3.0,&lt;4</code></td><td>koma berarti "dan"</td></tr></table></div>
<p>Di <code>pyproject.toml</code> tulis rentang yang longgar tetapi aman. Versi persis diurus berkas lock. Berkas TOML juga bisa dibaca dari Python dengan modul bawaan <code>tomllib</code>, yang mengubahnya menjadi dict:</p>`,
        { lang: "py", code: String.raw`import tomllib

teks = """
[project]
name = "tokoharga"
version = "0.1.0"
dependencies = ["pandas>=3.0"]
"""

data = tomllib.loads(teks)
print(data["project"]["name"], data["project"]["version"])
print(data["project"]["dependencies"])`, note: "Judul <code>[project]</code> menjadi kunci dict, dan daftar menjadi list. Untuk berkas, pakai <code>tomllib.load(f)</code> dengan berkas yang dibuka mode <code>\"rb\"</code> (byte). <code>tomllib</code> hanya membaca, tidak bisa menulis TOML." },
        `<p>Tanpa uv, proyek yang punya <code>pyproject.toml</code> dipasang dengan <code>py -m pip install -e .</code> di dalam venv. Titik berarti folder ini, dan <code>-e</code> berarti mode editable.</p>`,
      ],
      cek: {
        q: "Tim tidak mau pandas versi 4 terpasang diam-diam, tetapi versi 3.1 boleh. Mana yang ditulis?",
        opsi: [
          { t: "<code>pandas~=3.0</code>", benar: true, kenapa: "Sama dengan >=3.0 dan ==3.*, jadi 3.1 boleh dan 4.0 tidak." },
          { t: "<code>pandas&gt;=3.0</code>", kenapa: "Versi 4.0 juga memenuhi syarat ini." },
          { t: "<code>pandas==3.0</code>", kenapa: "Hanya 3.0 persis. Versi 3.1 ditolak." },
        ],
      },
      latihan: ["py-09-03", "py-09-04"],
    },
    {
      title: "Lima perintah untuk mulai. Bisakah satu?",
      topik: "uv, uv init, uv add, uv run, uvx",
      isi: [
        `<p>Dengan venv dan pip, Rina harus membuat environment, mengaktifkannya, memasang pustaka, memasang paketmu, lalu menjalankannya. <b>uv</b> adalah alat dari Astral yang mengerjakan semua itu: mengurus environment, kebutuhan pustaka, berkas lock, dan menjalankan perintah. Di bab ini uv dibaca saja di sini dan dicoba di laptop.</p>
<p>Di Windows, dokumentasinya memberi pilihan <code>winget</code>, pemasang PowerShell, atau <code>pipx</code>:</p>`,
        { lang: "shell", code: "winget install --id=astral-sh.uv -e", note: "Sesudah terpasang, buka terminal baru supaya perintah <code>uv</code> dikenali." },
        `<p>Proyek baru dibuat dengan <code>uv init</code>. Bawaannya sudah berbentuk paket dengan src layout.</p>`,
        { lang: "shell", code: "uv init tokoharga\ncd tokoharga\nuv add \"pandas>=3.0\"\nuv add --dev pytest ruff mypy\nuv run tokoharga\nuv run pytest", note: "<code>uv init</code> membuat <code>pyproject.toml</code>, <code>README.md</code>, <code>.python-version</code>, dan <code>src/tokoharga/__init__.py</code>. <code>uv add</code> menulis kebutuhan ke <code>pyproject.toml</code> sekaligus memasangnya. <code>--dev</code> memasukkannya ke kelompok <code>dev</code>. <code>uv run</code> menjalankan perintah di dalam environment proyek, tanpa mengaktifkan apa pun. <code>uv init</code> sudah mendaftarkan perintah bernama <code>tokoharga</code> di <code>[project.scripts]</code>. <code>uv run pytest</code> baru berguna sesudah ada berkas tes." },
        `<p>Untuk memakai nama <code>muat-harga</code>, ganti isi <code>[project.scripts]</code> seperti di halaman sebelumnya, lalu jalankan <code>uv run muat-harga</code>. Untuk menghapus kebutuhan ada <code>uv remove pandas</code>.</p>
<p>Environment proyek berada di folder <code>.venv</code> di sebelah <code>pyproject.toml</code>. Jangan memasang ke sana dengan <code>uv pip install</code>: pustakanya tidak tercatat di proyek, dan akan hilang saat disinkronkan. Jangan pula memasukkan <code>.venv</code> ke Git.</p>
<p>Ada juga <code>uvx</code>, singkatan dari <code>uv tool run</code>. <code>uvx ruff check</code> menjalankan Ruff di environment sementara yang terpisah dari proyek. Cocok untuk mencoba alat. Untuk pytest dan mypy pakai <code>uv run</code>, karena keduanya harus melihat pustaka proyekmu.</p>
<div class="tw"><table class="t"><tr><th>Pekerjaan</th><th>venv dan pip</th><th>uv</th></tr>
<tr><td>Buat environment</td><td><code>py -m venv .venv</code></td><td>otomatis</td></tr>
<tr><td>Tambah pustaka</td><td><code>pip install x</code>, lalu catat sendiri</td><td><code>uv add x</code></td></tr>
<tr><td>Jalankan</td><td>aktifkan dulu, lalu panggil</td><td><code>uv run ...</code></td></tr>
<tr><td>Versi persis</td><td><code>pip freeze</code></td><td><code>uv.lock</code></td></tr></table></div>
<p>venv dan pip tetap perlu kamu kuasai: keduanya ikut bersama Python, dan banyak server serta Dockerfile masih memakainya.</p>`,
      ],
      cek: {
        q: "Kamu butuh pustaka <code>requests</code> di proyek, dan rekan harus ikut mendapatkannya. Apa yang kamu jalankan?",
        opsi: [
          { t: "<code>uv add requests</code>", benar: true, kenapa: "Pustakanya tertulis di pyproject.toml dan uv.lock, jadi rekan mendapat yang sama." },
          { t: "<code>uv pip install requests</code>", kenapa: "Terpasang di .venv milikmu saja, tanpa tercatat di proyek." },
          { t: "<code>uvx requests</code>", kenapa: "uvx menjalankan alat di environment terpisah. Proyekmu tidak mendapat apa-apa." },
        ],
      },
      latihan: ["py-09-05"],
    },
    {
      title: "Kode sama, hasil Jumat beda dengan Senin",
      topik: "uv.lock, uv sync, --locked, --frozen",
      isi: [
        `<p>Senin kamu memasang proyek dan semua tes lulus. Jumat rekanmu memasang proyek yang sama dan satu tes gagal. Kodenya tidak berubah. Yang berubah: salah satu pustaka mengeluarkan versi baru, dan <code>pandas&gt;=3.0</code> mengizinkannya.</p>
<p>Obatnya <b>lock file</b>, berkas <code>uv.lock</code>. Isinya versi persis setiap pustaka, termasuk pustaka yang dibawa oleh pustaka lain. uv membuatnya sendiri. Masukkan ke Git dan jangan diedit dengan tangan. Berkas ini berlaku untuk berbagai sistem operasi, jadi satu berkas cukup untuk laptop Windows dan server Linux.</p>
<p>Ada dua langkah yang berbeda namanya. <b>Lock</b> berarti menghitung versi dan menulisnya ke <code>uv.lock</code>. <b>Sync</b> berarti membuat isi <code>.venv</code> sama dengan berkas lock. <code>uv run</code> melakukan keduanya sendiri sebelum menjalankan perintah.</p>`,
        { lang: "shell", code: "uv sync\nuv sync --locked\nuv run --frozen pytest\nuv lock --upgrade-package pandas", note: "Baris pertama: pasang persis menurut lock, dan buang pustaka yang tidak terdaftar. Baris kedua: sama, tetapi gagal kalau <code>uv.lock</code> tidak cocok lagi dengan <code>pyproject.toml</code>. Baris ketiga: pakai lock apa adanya tanpa memeriksa cocok atau tidak. Baris keempat: naikkan hanya pandas." },
        `<div class="tw"><table class="t"><tr><th>Situasi</th><th>Pakai</th><th>Kalau lock sudah basi</th></tr>
<tr><td>Bekerja sehari-hari</td><td><code>uv run</code> atau <code>uv sync</code></td><td>lock diperbarui</td></tr>
<tr><td>CI (mesin yang menguji otomatis) dan server</td><td><code>uv sync --locked</code></td><td>gagal, sehingga ketahuan</td></tr>
<tr><td>Tidak boleh menyentuh lock sama sekali</td><td><code>--frozen</code></td><td>tidak diperiksa</td></tr></table></div>
<p>Kalau timmu belum memakai uv, padanannya <code>pip freeze &gt; requirements.txt</code> lalu <code>pip install -r requirements.txt</code>. Hasilnya daftar versi dari satu komputer, yang kamu perbarui sendiri.</p>
<aside class="jebak"><p><code>uv.lock</code> yang tidak di-commit membuat setiap orang menghitung versinya sendiri, dan masalah Senin lawan Jumat kembali.</p></aside>`,
      ],
      cek: {
        q: "Rekanmu menambah pustaka di <code>pyproject.toml</code> dengan mengetik, lalu lupa memperbarui lock. Perintah mana di CI yang akan memberi tahu?",
        opsi: [
          { t: "<code>uv sync --locked</code>", benar: true, kenapa: "Ia menolak kalau lock tidak cocok dengan pyproject.toml." },
          { t: "<code>uv sync --frozen</code>", kenapa: "frozen memakai lock tanpa memeriksanya, jadi pustaka baru terlewat tanpa pesan di langkah ini." },
          { t: "<code>uv run pytest</code>", kenapa: "uv run memperbarui lock sendiri, sehingga CI lulus dengan versi yang belum pernah ditinjau." },
        ],
      },
      latihan: ["py-09-06"],
    },
    {
      title: "Rina minta versi yang minggu lalu",
      topik: "semantic versioning, wheel, sdist, uv build",
      isi: [
        `<p>Perbaikanmu kemarin ternyata mengubah hasil hitungan. Tim keuangan minta yang lama dulu. "Yang lama" itu yang mana? Karena itu setiap rilis diberi nomor versi.</p>
<p><b>Semantic versioning</b> memakai tiga angka, MAJOR.MINOR.PATCH:</p>
<div class="tw"><table class="t"><tr><th>Yang berubah</th><th>Angka yang naik</th><th>Contoh dari 1.4.2</th></tr>
<tr><td>Perbaikan bug, pemakaian tetap sama</td><td>PATCH</td><td>1.4.3</td></tr>
<tr><td>Fitur baru, pemakaian lama tetap jalan</td><td>MINOR, PATCH kembali 0</td><td>1.5.0</td></tr>
<tr><td>Pemakaian lama rusak, misalnya argumen diganti nama</td><td>MAJOR, sisanya 0</td><td>2.0.0</td></tr></table></div>
<p>Versi <code>0.x.y</code> berarti masih tahap awal: apa pun boleh berubah. Versi <code>1.0.0</code> menandai cara pakainya sudah dijanjikan. Nomornya ditulis di <code>version</code> pada <code>pyproject.toml</code>, lalu commit itu diberi tag Git, misalnya <code>v0.2.0</code>.</p>
<p>Membandingkan versi sebagai teks memberi jawaban salah, karena teks dibandingkan huruf demi huruf:</p>`,
        { lang: "py", code: `def angka(versi):
    return tuple(int(bagian) for bagian in versi.split("."))

print("1.10.0" > "1.9.0")
print(angka("1.10.0") > angka("1.9.0"))
print(sorted(["1.9.0", "1.10.0", "1.2.3"], key=angka))`, tebak: "Menurut Python, teks 1.10.0 lebih besar daripada teks 1.9.0?", note: "Sebagai teks, karakter <code>1</code> di posisi ketiga lebih kecil daripada <code>9</code>, sehingga hasilnya False. Sebagai pasangan angka, 10 lebih besar daripada 9. Fungsi ini hanya untuk versi tiga angka biasa." },
        `<p>Untuk membagikan satu versi, paketnya dirakit. <code>uv build</code> menaruh dua berkas di folder <code>dist/</code>:</p>`,
        { lang: "shell", code: "uv build\npy -m pip install dist\\tokoharga-0.1.0-py3-none-any.whl", note: "Berkas <code>.whl</code> disebut <b>wheel</b>: arsip berisi berkas siap pasang. <code>py3-none-any</code> berarti untuk Python 3 di sistem apa pun. Berkas <code>.tar.gz</code> yang ikut dibuat disebut <i>sdist</i>, arsip kode sumber yang harus dirakit dulu saat dipasang." },
        `<p>Wheel dipasang di komputer yang hanya perlu menjalankan, tanpa menyalin repo. Rekan yang akan mengubah kodenya cukup <code>git clone</code> lalu <code>uv sync</code>.</p>`,
      ],
      cek: {
        q: "Versi sekarang 1.3.4. Kamu mengganti nama opsi <code>--tanggal</code> menjadi <code>--date</code>, sehingga jadwal lama gagal. Versi berikutnya?",
        opsi: [
          { t: "2.0.0", benar: true, kenapa: "Pemakaian lama rusak, jadi MAJOR naik dan angka di bawahnya kembali nol." },
          { t: "1.4.0", kenapa: "MINOR untuk tambahan yang tidak merusak pemakaian lama." },
          { t: "1.3.5", kenapa: "PATCH hanya untuk perbaikan yang cara pakainya tetap sama." },
        ],
      },
      latihan: ["py-09-07", "py-09-08"],
    },
    {
      title: "Tanggalnya mau diganti tanpa membuka kode",
      topik: "argparse",
      isi: [
        `<p>Skripmu selalu memuat harga "hari ini". Tim pembelian minta memuat ulang tanggal 30 Oktober. Mengubah kode untuk itu berbahaya. Nilai seperti ini diberikan lewat <b>argumen</b> di terminal: <code>muat-harga harga.csv --tanggal 2025-10-30</code>.</p>
<p>Kamu sudah bisa membaca <code>sys.argv</code>, tetapi mengurai opsi sendiri cepat rumit. Modul bawaan <b>argparse</b> mengerjakannya: kamu mendaftarkan argumen yang diterima, ia mengurai, memeriksa, dan membuat teks bantuan.</p>
<p>Di Dojo tidak ada terminal, jadi daftar argumennya diberikan langsung ke <code>parse_args([...])</code>. Di laptop tulis <code>parse_args()</code> tanpa isi, dan ia membaca dari terminal.</p>`,
        { lang: "py", code: `import argparse

def buat_parser():
    parser = argparse.ArgumentParser(prog="muat-harga",
                                     description="Memuat daftar harga pemasok.")
    parser.add_argument("berkas", help="berkas CSV dari pemasok")
    parser.add_argument("--tanggal", default="2025-10-31", help="tanggal berlaku")
    parser.add_argument("--batas", type=int, default=0, help="jumlah baris gagal yang ditoleransi")
    return parser

args = buat_parser().parse_args(["harga.csv", "--batas", "5"])
print(args.berkas, args.tanggal, args.batas)
print(type(args.batas).__name__)`, note: "Argumen tanpa <code>--</code> adalah argumen <b>posisi</b> dan wajib diisi. Yang berawalan <code>--</code> adalah opsi dan boleh dilewati, lalu nilainya diambil dari <code>default</code>. Semua yang datang dari terminal berupa teks, jadi <code>type=int</code> mengubahnya menjadi bilangan. Tanda minus di nama opsi menjadi garis bawah: <code>--batas-gagal</code> dibaca <code>args.batas_gagal</code>." },
        `<p>Bentuk <code>cli.py</code> yang lazim: <code>main</code> menerima daftar argumen dengan bawaan <code>None</code>. Kalau <code>None</code>, argparse membaca dari terminal, sehingga perintah <code>muat-harga</code> dari <code>[project.scripts]</code> bekerja. Tes bisa mengirim daftar sendiri.</p>`,
        { lang: "file", filename: "src/tokoharga/cli.py", code: `"""Memuat daftar harga pemasok."""

import argparse


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="muat-harga", description=__doc__)
    parser.add_argument("berkas")
    parser.add_argument("--tanggal", default="2025-10-31")
    args = parser.parse_args(argv)
    print("memuat", args.berkas, "untuk", args.tanggal)
    return 0`, note: "<code>__doc__</code> adalah docstring modul, jadi penjelasan di atas berkas sekaligus muncul di bantuan. <code>list[str] | None</code> dibaca: list berisi teks, atau None." },
      ],
      cek: {
        q: "Parser punya <code>add_argument(\"--batas\", default=0)</code> tanpa <code>type</code>. Dengan <code>--batas 5</code>, apa isi <code>args.batas</code>?",
        opsi: [
          { t: "Teks <code>\"5\"</code>", benar: true, kenapa: "Tanpa type, nilai dari terminal dibiarkan sebagai teks." },
          { t: "Bilangan <code>5</code>", kenapa: "argparse tidak menebak jenis dari default. Perlu type=int." },
          { t: "Bilangan <code>0</code>", kenapa: "Default dipakai hanya kalau opsinya tidak disebut." },
        ],
      },
      latihan: ["py-09-09"],
    },
    {
      title: "Rina salah ketik argumen. Apa yang ia lihat?",
      topik: "choices, store_true, --help, kode keluar 2",
      isi: [
        `<p>Argumen datang dari manusia dan dari penjadwal, jadi pasti suatu saat salah. Parser yang baik menolak di awal, sebelum satu baris pun dimuat.</p>
<p>Dua tambahan yang sering dipakai: <code>choices</code> membatasi nilai yang boleh, dan <code>action="store_true"</code> membuat saklar yang bernilai True kalau disebut dan False kalau tidak. Saklar <code>--coba</code> berarti memeriksa tanpa menyimpan, sering disebut <i>dry run</i>.</p>
<p>Kalau argumennya salah, argparse menulis pesan ke <b>stderr</b> (jalur keluaran khusus pesan error, terpisah dari keluaran biasa) dan menghentikan program dengan kode keluar 2. Contoh ini menangkap <code>SystemExit</code> dan mengalihkan stderr supaya pesannya terlihat:</p>`,
        { lang: "py", code: `import argparse
import sys

sys.stderr = sys.stdout

parser = argparse.ArgumentParser(prog="muat-harga")
parser.add_argument("berkas")
parser.add_argument("--format", choices=["csv", "json"], default="csv")
parser.add_argument("--coba", action="store_true", help="periksa saja, jangan simpan")

print(parser.parse_args(["a.csv"]))
print(parser.parse_args(["a.csv", "--coba"]).coba)

try:
    parser.parse_args(["a.csv", "--format", "xml"])
except SystemExit as e:
    print("kode keluar:", e.code)

try:
    parser.parse_args(["--coba"])
except SystemExit as e:
    print("kode keluar:", e.code)`, note: "Pesan pertama menyebut nilai yang boleh, pesan kedua menyebut argumen yang kurang. Baris <code>usage:</code> dirakit dari daftar argumenmu. Kode keluar 2 membuat penjadwal mencatat jalan itu sebagai gagal." },
        `<p>Opsi <code>-h</code> dan <code>--help</code> ditambahkan sendiri. Isinya diambil dari <code>description</code> dan <code>help</code> setiap argumen, jadi itu dokumentasi pertama yang dibaca Rina:</p>`,
        { lang: "py", code: `import argparse

parser = argparse.ArgumentParser(prog="muat-harga", description="Memuat daftar harga pemasok.")
parser.add_argument("berkas", help="berkas CSV dari pemasok")
parser.add_argument("--coba", action="store_true", help="periksa saja, jangan simpan")

parser.print_help()`, note: "<code>print_help()</code> mencetak teks yang sama dengan <code>muat-harga --help</code>. Tanda kurung siku di baris <code>usage</code> berarti boleh tidak diisi." },
      ],
      cek: {
        q: "Penjadwal memanggil <code>muat-harga --coba</code> tanpa nama berkas. Apa yang terjadi?",
        opsi: [
          { t: "Berhenti dengan kode 2 sebelum fungsi lain jalan", benar: true, kenapa: "parse_args menolak argumen posisi yang hilang dan keluar sebelum mengembalikan apa pun." },
          { t: "Jalan dengan <code>args.berkas</code> berisi None", kenapa: "Itu perilaku opsi berawalan -- tanpa default. Argumen posisi di sini wajib." },
          { t: "Berhenti dengan kode 0 sambil mencetak bantuan", kenapa: "Kode 0 hanya untuk --help. Argumen yang salah memberi 2." },
        ],
      },
      latihan: ["py-09-10"],
    },
    {
      title: "Laptop dan server butuh pengaturan yang beda",
      topik: "environment variable, .env, urutan prioritas",
      isi: [
        `<p>Di laptopmu database ada di <code>localhost</code>, di server di alamat lain, dan passwordnya tidak boleh masuk Git. Nilai yang berbeda per komputer disimpan di <b>environment variable</b> (variabel lingkungan), yang kamu baca dengan <code>os.environ</code>.</p>
<p>Mengetik <code>$env:...</code> setiap membuka terminal merepotkan. Kebiasaannya, tulis di berkas <code>.env</code> di akar proyek, satu <code>NAMA=nilai</code> per baris. Berkas itu dimasukkan ke <code>.gitignore</code>, dan yang di-commit adalah <code>.env.example</code> berisi nama variabel tanpa nilai rahasia, supaya Rina tahu apa yang harus diisi.</p>
<p>Python tidak membaca <code>.env</code> sendiri. Pilihannya: <code>uv run --env-file .env muat-harga ...</code>, atau pustaka <code>python-dotenv</code> dengan <code>load_dotenv()</code>. Keduanya tidak menimpa variabel yang sudah ada di environment (kecuali <code>load_dotenv(override=True)</code>), sehingga nilai dari server menang atas berkas. Contoh berikut meniru aturan itu dengan beberapa baris kode, hanya untuk bentuk berkas yang sederhana:</p>`,
        { lang: "py", code: `import os
from pathlib import Path

Path(".env").write_text("""# pengaturan laptop, jangan di-commit
TOKO_DB_HOST=localhost
TOKO_BATAS=5
""", encoding="utf-8")

def muat_env(alamat):
    for baris in Path(alamat).read_text(encoding="utf-8").splitlines():
        if baris and not baris.startswith("#"):
            nama, nilai = baris.split("=", 1)
            os.environ.setdefault(nama, nilai)

os.environ.pop("TOKO_DB_HOST", None)
os.environ["TOKO_BATAS"] = "20"
muat_env(".env")

print(os.environ["TOKO_DB_HOST"])
print(os.environ["TOKO_BATAS"])
os.environ.pop("TOKO_DB_HOST")
os.environ.pop("TOKO_BATAS")`, note: "<code>setdefault</code> mengisi hanya kalau belum ada. <code>TOKO_DB_HOST</code> datang dari berkas, sedangkan <code>TOKO_BATAS</code> tetap 20 dari environment. <code>split(\"=\", 1)</code> memotong di tanda sama dengan pertama saja, karena nilai boleh memuat <code>=</code>. Dua baris terakhir merapikan lagi environment." },
        `<p>Biasanya satu nilai bisa datang dari beberapa tempat. Tentukan urutannya sekali, dari yang paling kuat:</p>
<ol class="alur"><li>argumen terminal <small>sekali jalan</small></li><li>environment <small>per komputer</small></li><li>berkas pengaturan <small>per proyek</small></li><li>nilai bawaan <small>di kode</small></li></ol>`,
        { lang: "py", code: `def pilih(argumen, nama_env, dari_berkas, bawaan, env):
    for nilai in (argumen, env.get(nama_env), dari_berkas):
        if nilai is not None:
            return int(nilai)
    return bawaan

env = {"TOKO_BATAS": "20"}
print(pilih(None, "TOKO_BATAS", 3, 0, env))
print(pilih(7, "TOKO_BATAS", 3, 0, env))
print(pilih(None, "TOKO_BATAS", 3, 0, {}))`, note: "Hasilnya 20 (environment mengalahkan berkas), 7 (argumen mengalahkan semuanya), dan 3 (tinggal berkas). Pemeriksaannya <code>is not None</code>, supaya nilai 0 yang sengaja diisi tidak dianggap kosong. Dict <code>env</code> dikirim sebagai argumen supaya mudah dites." },
      ],
      cek: {
        q: "Server sudah mengisi <code>TOKO_DB_HOST</code>. Berkas <code>.env</code> yang tidak sengaja ikut tersalin berisi <code>TOKO_DB_HOST=localhost</code>, dan dimuat dengan <code>load_dotenv()</code>. Host mana yang dipakai?",
        opsi: [
          { t: "Yang dari server", benar: true, kenapa: "Bawaannya tidak menimpa variabel yang sudah ada." },
          { t: "<code>localhost</code>", kenapa: "Itu terjadi hanya kalau ditulis load_dotenv(override=True)." },
          { t: "Error karena nilainya bentrok", kenapa: "Tidak ada error. Salah satu dipakai menurut aturan tadi." },
        ],
      },
      latihan: ["py-09-11", "py-09-12"],
    },
    {
      title: "Daftar pemasok dan aturannya taruh di mana?",
      topik: "tomllib, TOML, YAML, safe_load",
      isi: [
        `<p>Ada pengaturan yang bukan rahasia dan sama di semua komputer: daftar pemasok, batas baris gagal, pemisah CSV. Menumpuknya di environment membuat berantakan. Taruh di berkas pengaturan yang ikut di-commit.</p>`,
        { lang: "py", code: `import tomllib
from pathlib import Path

Path("toko.toml").write_text("""
batas_gagal = 5
pemasok_utama = "CV Mekar Abadi"

[csv]
pemisah = ","
kolom = ["row_no", "sku_text", "price_text"]
""", encoding="utf-8")

with open("toko.toml", "rb") as f:
    atur = tomllib.load(f)

print(atur["batas_gagal"] + 1)
print(atur["csv"]["kolom"])`, note: "TOML membedakan jenis: <code>5</code> menjadi bilangan, sehingga bisa langsung dijumlah, dan teks harus diberi kutip. Berkasnya dibuka mode <code>\"rb\"</code>." },
        `<p>Format lain yang akan sering kamu temui adalah <b>YAML</b>: dipakai alat seperti GitHub Actions (pemeriksa otomatis di GitHub), Docker Compose, dan pre-commit. Isinya sama-sama pasangan kunci dan nilai, tetapi susunannya ditentukan oleh <b>lekukan spasi</b>. Tab tidak boleh dipakai untuk lekukan.</p>`,
        { lang: "file", filename: "toko.yaml", code: `batas_gagal: 5
pemasok_utama: CV Mekar Abadi
csv:
  pemisah: ","
  kolom:
    - row_no
    - sku_text
    - price_text
mode_ketat: on`, note: "Isinya sama dengan TOML di atas, ditambah satu baris. Tanda <code>-</code> memulai satu isi daftar. Menurut contoh di dokumentasi PyYAML, <code>on</code> dan <code>off</code> tanpa kutip dibaca sebagai True dan False. Kalau yang dimaksud teks, beri kutip." },
        `<p>YAML tidak ada di pustaka bawaan Python. Yang lazim adalah PyYAML (<code>pip install pyyaml</code>), dibaca di sini:</p>
<pre>import yaml

with open("toko.yaml", encoding="utf-8") as f:
    atur = yaml.safe_load(f)</pre>
<p>Pakai <code>safe_load</code>. Dokumentasi PyYAML memperingatkan bahwa <code>yaml.load</code> pada data yang tidak dipercaya bisa memanggil fungsi Python apa pun.</p>
<div class="tw"><table class="t"><tr><th></th><th>TOML</th><th>YAML</th></tr>
<tr><td>Pembaca bawaan Python</td><td><code>tomllib</code></td><td>tidak ada, pasang PyYAML</td></tr>
<tr><td>Susunan</td><td>judul <code>[tabel]</code></td><td>lekukan spasi</td></tr>
<tr><td>Teks</td><td>wajib dikutip</td><td>boleh tanpa kutip, bisa salah tebak</td></tr>
<tr><td>Cocok untuk</td><td>pengaturan proyek Pythonmu</td><td>alat yang memang meminta YAML</td></tr></table></div>`,
      ],
      cek: {
        q: "Di berkas YAML tertulis <code>saklar: off</code>, padahal program mengharapkan teks <code>off</code>. Perbaikannya?",
        opsi: [
          { t: "Tulis <code>saklar: \"off\"</code>", benar: true, kenapa: "Kutip memaksa YAML membacanya sebagai teks." },
          { t: "Ganti spasi lekukan dengan tab", kenapa: "Tab dilarang untuk lekukan, dan jenis nilai tidak ada urusannya." },
          { t: "Ganti <code>safe_load</code> dengan <code>load</code>", kenapa: "Membuka risiko keamanan tanpa menyelesaikan masalah jenis." },
        ],
      },
      latihan: ["py-09-13"],
    },
    {
      title: "Review kode habis untuk urusan spasi",
      topik: "Ruff, linter, formatter",
      isi: [
        `<p>Komentar pertama Rina di pull request-mu: "ada import yang tidak dipakai". Komentar kedua: "kutipnya campur". Hal seperti ini lebih baik diperiksa mesin, supaya review manusia membahas logika.</p>
<p><b>Ruff</b> mengerjakan dua hal. Sebagai <b>linter</b> ia membaca kode tanpa menjalankannya dan melaporkan kemungkinan kesalahan. Sebagai <b>formatter</b> ia merapikan tata letak (format): spasi, pemotongan baris panjang, kutip. Bentuk format-nya mengikuti gaya Black.</p>`,
        { lang: "shell", code: "uv run ruff check\nuv run ruff check --fix\nuv run ruff format\nuv run ruff format --check", note: "<code>check</code> melaporkan, <code>check --fix</code> membetulkan yang aman dibetulkan otomatis. <code>format</code> menulis ulang berkas. <code>format --check</code> tidak mengubah apa pun dan keluar dengan kode 1 kalau ada berkas yang belum rapi, jadi cocok untuk CI." },
        `<p>Contoh keluaran dari tutorial resmi Ruff:</p>
<pre>src/numbers/calculate.py:3:8: F401 [*] \`os\` imported but unused
Found 1 error.
[*] 1 fixable with \`--fix\`.</pre>
<p>Bacanya: berkas, baris 3, kolom 8, kode aturan <code>F401</code>, lalu penjelasannya. Tanda <code>[*]</code> berarti bisa dibetulkan otomatis. Huruf di kode menunjukkan kelompok aturan, misalnya <code>F</code> untuk kesalahan seperti nama yang tidak dipakai atau tidak dikenal. Kalau satu baris memang harus begitu, matikan aturannya di baris itu dengan komentar <code># noqa: F401</code>. Sebut kodenya, karena <code># noqa</code> tanpa kode mematikan semua aturan di baris itu.</p>
<p>Pengaturannya di <code>pyproject.toml</code>:</p>`,
        { lang: "file", filename: "pyproject.toml (bagian Ruff)", code: `[tool.ruff]
line-length = 88

[tool.ruff.lint]
extend-select = ["I"]`, note: "Panjang baris bawaannya 88. <code>extend-select</code> menambah kelompok aturan di atas bawaan. <code>I</code> memeriksa urutan import, yang tidak dikerjakan formatter." },
        `<p>Ruff hanya membaca teks kode. Aturan harga yang salah tetapi ditulis rapi akan lolos. Untuk itu ada tes.</p>`,
      ],
      cek: {
        q: "<code>ruff format --check</code> keluar dengan kode 1. Apa artinya?",
        opsi: [
          { t: "Ada berkas yang tata letaknya belum sesuai", benar: true, kenapa: "Tidak ada yang diubah. Jalankan ruff format untuk merapikannya." },
          { t: "Ada bug di logika kode", kenapa: "Formatter hanya mengurus tata letak, bukan arti kode." },
          { t: "Berkasnya sudah dirapikan otomatis", kenapa: "Dengan --check tidak ada berkas yang ditulis." },
        ],
      },
      latihan: ["py-09-14"],
    },
    {
      title: "Fungsi minta teks, dikirimi angka",
      topik: "mypy, type hint",
      isi: [
        `<p>Rekanmu memanggil <code>baca_harga(63900)</code> karena mengira angka juga diterima. Errornya baru muncul tengah malam, saat baris itu dijalankan. Ruff tidak memeriksa kecocokan jenis.</p>
<p><b>mypy</b> membaca type hint di kodemu dan memeriksa setiap pemanggilan tanpa menjalankannya. Pesannya berbunyi seperti contoh di dokumentasi mypy: <code>Argument 1 to "greeting" has incompatible type "int"; expected "str"</code>. Di proyekmu, baris yang salah akan dilaporkan dengan nama fungsimu.</p>`,
        { lang: "shell", code: "uv run mypy src", note: "Jalankan dari akar proyek. Argumennya folder atau berkas yang diperiksa." },
        `<p>Satu hal yang sering mengecoh: bawaannya, mypy <b>tidak</b> memeriksa isi fungsi yang sama sekali tidak punya type hint. Laporan bersih di proyek tanpa hint tidak berarti apa-apa. Opsi <code>--strict</code> menyalakan banyak pemeriksaan tambahan, termasuk menolak fungsi tanpa hint. Untuk kode lama, itu terlalu keras sekaligus, jadi tim biasanya mengetatkan paket demi paket:</p>`,
        { lang: "file", filename: "pyproject.toml (bagian mypy)", code: `[tool.mypy]
warn_unused_ignores = true

[[tool.mypy.overrides]]
module = "tokoharga.bersih"
disallow_untyped_defs = true`, note: "<code>disallow_untyped_defs</code> menolak fungsi tanpa hint, di sini hanya untuk modul <code>bersih</code>. Kurung siku ganda berarti blok ini boleh ditulis berkali-kali: satu blok <code>[[tool.mypy.overrides]]</code> untuk satu kelompok modul, masing-masing dengan aturannya sendiri." },
        `<p>Kalau ada baris yang benar tetapi tidak bisa dipahami mypy, tandai <code># type: ignore[arg-type]</code> dengan kode error yang tertulis di pesannya. <code>warn_unused_ignores</code> melaporkan tanda seperti itu yang sudah tidak diperlukan.</p>
<div class="tw"><table class="t"><tr><th>Alat</th><th>Menangkap</th><th>Menjalankan kode?</th></tr>
<tr><td>Ruff</td><td>import menganggur, nama tak dikenal, tata letak</td><td>tidak</td></tr>
<tr><td>mypy</td><td>jenis nilai yang tidak cocok</td><td>tidak</td></tr>
<tr><td>pytest</td><td>hasil yang salah</td><td>ya</td></tr></table></div>`,
      ],
      cek: {
        q: "mypy melaporkan tanpa masalah, padahal fungsi <code>def hitung(x):</code> mengirim teks ke <code>sum</code>. Kenapa bisa lolos?",
        opsi: [
          { t: "Fungsi tanpa hint tidak diperiksa isinya", benar: true, kenapa: "Itu bawaannya. Beri hint, atau nyalakan disallow_untyped_defs." },
          { t: "mypy menunggu program dijalankan", kenapa: "mypy tidak pernah menjalankan kodemu." },
          { t: "Kesalahan jenis itu urusan Ruff", kenapa: "Ruff tidak memeriksa kecocokan jenis seperti mypy." },
        ],
      },
      latihan: ["py-09-15"],
    },
    {
      title: "Lupa menjalankan Ruff sebelum commit",
      topik: "pre-commit, git hook",
      isi: [
        `<p>Alatnya sudah ada, tetapi masih bergantung pada ingatan. Git bisa menjalankan program tepat sebelum commit dibuat, lewat yang disebut <i>hook</i>. <b>pre-commit</b> adalah alat yang memasang dan mengatur hook itu dari satu berkas yang ikut di-commit.</p>`,
        { lang: "file", filename: ".pre-commit-config.yaml", code: `repos:
- repo: https://github.com/astral-sh/ruff-pre-commit
  rev: v0.17.8
  hooks:
    - id: ruff-check
      args: [ --fix ]
    - id: ruff-format`, note: "<code>repo</code> sumber hook, <code>rev</code> versinya yang dikunci, <code>id</code> nama pemeriksaan. Angka di <code>rev</code> adalah contoh dari README ruff-pre-commit; lihat rilis terbaru saat memasang. <code>ruff-check</code> dengan <code>--fix</code> ditaruh sebelum <code>ruff-format</code>, karena hasil perbaikannya perlu dirapikan lagi." },
        { lang: "shell", code: "uv add --dev pre-commit\nuv run pre-commit install\nuv run pre-commit run --all-files", note: "<code>install</code> memasang hook ke <code>.git/hooks/pre-commit</code>, sekali di setiap komputer. <code>run --all-files</code> memeriksa semua berkas, berguna saat hook baru ditambahkan." },
        `<p>Sesudah terpasang, <code>git commit</code> menjalankan hook pada berkas yang kamu ubah saja. Kalau ada hook yang gagal atau mengubah berkas, commit dibatalkan. Periksa perubahannya, <code>git add</code> lagi, lalu commit ulang.</p>
<p>Melewati satu hook bisa dengan variabel <code>SKIP</code>, di PowerShell <code>$env:SKIP = "ruff-format"</code>. <code>git commit --no-verify</code> melewati semuanya. Karena bisa dilewati, dan karena <code>install</code> harus dijalankan di tiap komputer, hook hanya pertolongan pertama. Pemeriksaan yang sama tetap dijalankan di CI, seperti yang akan kamu lakukan di GitHub dengan <code>ruff check</code>, <code>ruff format --check</code>, <code>mypy</code>, dan <code>pytest</code>.</p>
<p>Hook sebaiknya cepat. Lint dan format cocok. Tes yang lama lebih cocok di CI.</p>`,
      ],
      cek: {
        q: "Rina baru meng-clone repo yang punya <code>.pre-commit-config.yaml</code>, lalu commit kode berantakan tanpa hambatan. Kenapa?",
        opsi: [
          { t: "Ia belum menjalankan <code>pre-commit install</code>", benar: true, kenapa: "Berkas pengaturan ikut ter-clone, tetapi hook Git harus dipasang di tiap komputer." },
          { t: "pre-commit hanya jalan di server", kenapa: "Hook berjalan di komputer yang membuat commit." },
          { t: "Hook hanya memeriksa commit pertama", kenapa: "Hook yang terpasang jalan di setiap commit." },
        ],
      },
      latihan: ["py-09-16"],
    },
    {
      title: "Setiap tes menyiapkan berkas yang sama",
      topik: "fixture, conftest.py, yield, scope",
      isi: [
        `<p>Beberapa tes sama-sama butuh berkas CSV kecil berisi harga. Kalau kode pembuatnya disalin ke setiap tes, semua salinannya harus diubah saat kolomnya bertambah.</p>
<p>Kamu sudah memakai fixture bawaan <code>tmp_path</code>. Sekarang buat sendiri. <b>Fixture</b> adalah fungsi penyiap bahan, ditandai <code>@pytest.fixture</code>. Tes memintanya dengan menulis nama fungsi itu sebagai parameter. Kalau ditaruh di <code>tests/conftest.py</code>, semua berkas tes di folder itu bisa memakainya tanpa import.</p>
<p>Contoh di bab ini menjalankan tes lewat fungsi <code>jalankan()</code> yang sudah disiapkan. Ia memanggil <code>pytest.main</code> seperti di bab kode yang rapi, lalu mencetak baris pentingnya saja. Di laptop kamu cukup mengetik <code>uv run pytest</code>.</p>
<p>Di dalam fixture, <code>yield</code> menyerahkan bahan kepada tes. Kode sesudah <code>yield</code> jalan setelah tes selesai, untuk beres-beres, misalnya menutup koneksi.</p>`,
        { lang: "py", setup: SIAP, siap: SIAP_KET, code: `Path("/kerja/tokoharga/tests/conftest.py").write_text('''
import pytest

@pytest.fixture
def berkas_harga(tmp_path):
    berkas = tmp_path / "harga.csv"
    berkas.write_text("row_no,price_text\\\\n1,Rp 63.900\\\\n2,229.900\\\\n", encoding="utf-8")
    yield berkas
    berkas.unlink()
''', encoding="utf-8")

Path("/kerja/tokoharga/tests/test_berkas.py").write_text('''
import csv
from tokoharga.bersih import baca_harga

def test_jumlah_baris(berkas_harga):
    assert len(berkas_harga.read_text(encoding="utf-8").splitlines()) == 3

def test_total(berkas_harga):
    with open(berkas_harga, encoding="utf-8") as f:
        total = sum(baca_harga(b["price_text"]) for b in csv.DictReader(f))
    assert total == 293800
''', encoding="utf-8")

jalankan("/kerja/tokoharga/tests/test_berkas.py")`, note: "Dua tes lulus, dan keduanya mendapat berkas baru. <code>unlink()</code> menghapus berkas. Sebenarnya <code>tmp_path</code> sudah diurus pytest; penghapusan di sini hanya memperlihatkan letak kode beres-beres. Pengaturan <code>pythonpath = [\"src\"]</code> di <code>pyproject.toml</code> contoh ini membuat paket bisa di-import tanpa dipasang. Di proyek yang dipasang dengan uv hal itu tidak perlu." },
        `<h3>Berapa kali fixture dibuat?</h3>
<p>Diatur dengan <code>scope</code>. Bawaannya <code>"function"</code>: dibuat ulang untuk setiap tes. Pilihan lain <code>"class"</code>, <code>"module"</code> (sekali per berkas tes), <code>"package"</code>, dan <code>"session"</code> (sekali untuk seluruh jalan), misalnya <code>@pytest.fixture(scope="session")</code>.</p>
<p>Scope lebar cocok untuk bahan yang mahal disiapkan dan hanya dibaca. Kalau tes mengubahnya, hasil satu tes bocor ke tes lain dan urutan jalan jadi menentukan hasil. Ada juga <code>autouse=True</code>, yang membuat fixture dipakai semua tes tanpa diminta. Pakai jarang-jarang, karena dari tesnya tidak kelihatan.</p>`,
      ],
      cek: {
        q: "Fixture ber-<code>scope=\"session\"</code> mengembalikan list. Satu tes menambah isi ke list itu. Apa yang dilihat tes berikutnya?",
        opsi: [
          { t: "List yang sudah bertambah", benar: true, kenapa: "Dengan scope session objeknya dibuat sekali dan dipakai bersama." },
          { t: "List asli, karena tiap tes terpisah", kenapa: "Itu berlaku untuk scope bawaan, function." },
          { t: "Error karena fixture dipakai dua kali", kenapa: "Memakai fixture yang sama di banyak tes justru tujuannya." },
        ],
      },
      latihan: ["py-09-17"],
    },
    {
      title: "Tes lulus di laptopmu, gagal di laptop Rina",
      topik: "monkeypatch, tmp_path, caplog",
      isi: [
        `<p>Tesmu memanggil fungsi yang membaca <code>TOKO_BATAS</code>. Di laptopmu variabel itu kebetulan terisi, di laptop Rina tidak. Tes yang baik mengatur sendiri semua yang ia butuhkan.</p>
<p>Fixture bawaan <b>monkeypatch</b> mengubah sesuatu untuk sementara, lalu mengembalikannya sendiri sesudah tes selesai. <code>setenv</code> dan <code>delenv</code> untuk environment, <code>setattr</code> untuk mengganti fungsi atau atribut, <code>chdir</code> untuk pindah folder.</p>
<p>Fixture <b>caplog</b> menangkap catatan logging, sehingga kamu bisa memastikan peringatan benar-benar dicatat. <code>caplog.records</code> berisi catatannya satu per satu, <code>caplog.text</code> seluruhnya sebagai teks, dan <code>caplog.set_level</code> mengatur level terendah yang ditangkap.</p>`,
        { lang: "py", setup: SIAP, siap: SIAP_KET, code: `Path("/kerja/tokoharga/src/tokoharga/pengaturan.py").write_text('''
import logging
import os

logger = logging.getLogger(__name__)

def batas_gagal():
    teks = os.environ.get("TOKO_BATAS")
    if teks is None:
        logger.warning("TOKO_BATAS kosong, pakai 0")
        return 0
    return int(teks)
''', encoding="utf-8")

Path("/kerja/tokoharga/tests/test_pengaturan.py").write_text('''
from tokoharga.pengaturan import batas_gagal

def test_dari_environment(monkeypatch):
    monkeypatch.setenv("TOKO_BATAS", "20")
    assert batas_gagal() == 20

def test_kosong_dicatat(monkeypatch, caplog):
    monkeypatch.delenv("TOKO_BATAS", raising=False)
    assert batas_gagal() == 0
    assert "TOKO_BATAS kosong" in caplog.text
    assert caplog.records[0].levelname == "WARNING"
''', encoding="utf-8")

jalankan("/kerja/tokoharga/tests/test_pengaturan.py")`, note: "<code>raising=False</code> berarti tidak apa-apa kalau variabelnya memang belum ada. Kedua tes lulus, apa pun isi environment komputer yang menjalankannya." },
        `<p>Tiga fixture bawaan yang paling sering dipakai pipeline: <code>tmp_path</code> untuk berkas, <code>monkeypatch</code> untuk environment dan pengganti, <code>caplog</code> untuk log. Jangan menulis tes yang membuat berkas di folder proyek atau mengubah <code>os.environ</code> langsung, karena sisanya terbawa ke tes berikutnya.</p>`,
      ],
      cek: {
        q: "Tes perlu <code>TOKO_DB_HOST=uji</code> hanya selama tes itu. Cara yang aman?",
        opsi: [
          { t: "<code>monkeypatch.setenv(\"TOKO_DB_HOST\", \"uji\")</code>", benar: true, kenapa: "Nilai lama dikembalikan sendiri, juga kalau tesnya gagal." },
          { t: "<code>os.environ[\"TOKO_DB_HOST\"] = \"uji\"</code>", kenapa: "Nilainya tertinggal untuk semua tes sesudahnya." },
          { t: "Mengubah berkas <code>.env</code> sebelum tes", kenapa: "Mengubah berkas milik komputer itu, dan bisa lupa dikembalikan." },
        ],
      },
      latihan: ["py-09-18"],
    },
    {
      title: "Bagaimana mengetes kode yang memanggil layanan kurs?",
      topik: "mock, Mock, return_value, side_effect",
      isi: [
        `<p>Harga pemasok dari Inggris dikonversi dengan kurs yang diambil dari layanan di internet. Tes yang benar-benar memanggilnya lambat, gagal saat internet mati, dan hasilnya berubah tiap hari. Ganti layanannya dengan tiruan.</p>
<p><b>Mock</b> dari modul <code>unittest.mock</code> adalah benda tiruan yang bisa dipanggil. <code>return_value</code> menentukan jawabannya, <code>side_effect</code> membuatnya memunculkan error atau menjawab berbeda tiap panggilan, dan sesudahnya ia bisa ditanya bagaimana ia dipanggil.</p>
<p>Supaya bisa ditiru, fungsinya menerima pengambil kurs sebagai parameter:</p>`,
        { lang: "py", code: `from unittest.mock import Mock

def harga_rupiah(pound, ambil_kurs):
    for percobaan in range(3):
        try:
            return round(pound * ambil_kurs("GBP"))
        except ConnectionError:
            if percobaan == 2:
                raise

kurs = Mock(return_value=20000)
print(harga_rupiah(12.5, kurs))
kurs.assert_called_once_with("GBP")

putus = Mock(side_effect=[ConnectionError(), ConnectionError(), 20000])
print(harga_rupiah(12.5, putus), putus.call_count)

mati = Mock(side_effect=ConnectionError("layanan mati"))
try:
    harga_rupiah(12.5, mati)
except ConnectionError as e:
    print(e, mati.call_count)`, note: "Kurs 20000 di sini angka karangan untuk tes. <code>assert_called_once_with</code> gagal kalau tiruan dipanggil nol kali, dua kali, atau dengan argumen lain. Dengan daftar di <code>side_effect</code>, tiap panggilan mengambil satu isi: dua gagal lalu berhasil, sehingga coba ulang terbukti bekerja tanpa mematikan internet." },
        `<h3>Meniru yang tidak dikirim sebagai parameter</h3>
<p>Kalau fungsinya memanggil langsung, ganti namanya dengan <code>monkeypatch.setattr</code> atau <code>unittest.mock.patch</code>. Aturannya: tiru nama <b>di tempat ia dipakai</b>. Kalau <code>cli.py</code> menulis <code>from tokoharga.kurs import ambil_kurs</code>, yang ditiru adalah <code>tokoharga.cli.ambil_kurs</code>, karena <code>cli</code> sudah memegang namanya sendiri.</p>
<p>Mock biasa menerima panggilan apa pun, juga yang salah jumlah argumennya. <code>create_autospec(fungsi_asli)</code> membuat tiruan yang menolak argumen yang tidak cocok dengan aslinya.</p>
<aside class="jebak"><p>Tiruan hanya membuktikan kodemu memperlakukan jawaban dengan benar. Ia tidak membuktikan layanan aslinya menjawab dalam bentuk itu.</p></aside>`,
      ],
      cek: {
        q: "<code>laporan.py</code> berisi <code>from kurs import ambil_kurs</code>. Tes meniru <code>kurs.ambil_kurs</code> setelah <code>laporan</code> di-import, dan fungsi asli tetap terpanggil. Apa yang harus ditiru?",
        opsi: [
          { t: "<code>laporan.ambil_kurs</code>", benar: true, kenapa: "laporan memegang namanya sendiri sejak di-import." },
          { t: "<code>ambil_kurs</code> di berkas tes", kenapa: "Nama di berkas tes tidak dipakai oleh laporan." },
          { t: "<code>kurs</code> seluruh modulnya", kenapa: "laporan tidak lagi mencari lewat modul kurs." },
        ],
      },
      latihan: ["py-09-19", "py-09-20"],
    },
    {
      title: "Semua tes lulus, muatannya tetap gagal",
      topik: "unit test, integration test, marker",
      isi: [
        `<p>Semua tes <code>baca_harga</code> lulus, tetapi muatan semalam gagal: nama kolom di berkas asli tidak sama dengan yang dibayangkan. Tes yang ada hanya menguji potongan kecil sendiri-sendiri.</p>
<p><b>Unit test</b> menguji satu fungsi, tanpa berkas asli, database, atau jaringan. <b>Integration test</b> menjalankan beberapa bagian bersama dengan benda sungguhan. Unit test cepat dan menunjuk tepat ke penyebab. Integration test lebih lambat, tetapi menangkap kesalahan di sambungan antarbagian. Contohnya, fungsi pembaca menghasilkan kolom <code>harga</code>, sedangkan fungsi penyimpan mencari kolom <code>price</code>. Masing-masing lulus unit test, dan baru gagal saat dijalankan bersama.</p>
<p>Tandai tes yang lambat dengan <b>marker</b> supaya bisa dipilih. Nama markernya didaftarkan dulu:</p>`,
        { lang: "file", filename: "pyproject.toml (bagian pytest)", code: `[tool.pytest.ini_options]
pythonpath = ["src"]
markers = ["integration: menyentuh berkas data asli"]` },
        `<p>Opsi <code>-m integration</code> menjalankan yang bertanda, <code>-m "not integration"</code> sisanya.</p>`,
        { lang: "py", setup: SIAP, siap: SIAP_KET, code: `Path("/kerja/tokoharga/tests/test_muat.py").write_text('''
import csv
import pytest
from tokoharga.bersih import baca_harga

def test_satu_harga():
    assert baca_harga("Rp 63.900") == 63900

@pytest.mark.integration
def test_berkas_pemasok_asli():
    dimuat, ditolak = 0, 0
    with open("/data/raw/supplier_price_upload.csv", encoding="utf-8", newline="") as f:
        for baris in csv.DictReader(f):
            try:
                baca_harga(baris["price_text"])
                dimuat += 1
            except ValueError:
                ditolak += 1
    assert (dimuat, ditolak) == (60, 1)
''', encoding="utf-8")

berkas = "/kerja/tokoharga/tests/test_muat.py"
jalankan("-m", "not integration", berkas)
jalankan("-m", "integration", berkas)`, note: "Masing-masing menjalankan satu tes dan menyisihkan satu (<i>deselected</i>). Tes kedua memeriksa seluruh 61 baris berkas pemasok: 60 terbaca, 1 kosong." },
        `<div class="tw"><table class="t"><tr><th></th><th>Unit test</th><th>Integration test</th></tr>
<tr><td>Yang dipakai</td><td>nilai buatan, mock</td><td>berkas, database uji, layanan uji</td></tr>
<tr><td>Jumlah</td><td>banyak</td><td>sedikit, di sambungan penting</td></tr>
<tr><td>Kapan jalan</td><td>setiap simpan atau commit</td><td>di CI, sebelum digabung</td></tr></table></div>
<p>Integration test tidak boleh menyentuh data produksi. Pakai berkas contoh atau database khusus tes.</p>`,
      ],
      cek: {
        q: "Fungsi muatmu benar di semua unit test, tetapi gagal karena tipe kolom di database berbeda. Tes jenis apa yang akan menangkapnya?",
        opsi: [
          { t: "Integration test ke database uji", benar: true, kenapa: "Perbedaan itu hanya muncul saat kode bertemu database sungguhan." },
          { t: "Unit test tambahan dengan mock", kenapa: "Mock menjawab sesuai bayanganmu, termasuk bayangan tipe yang salah." },
          { t: "Pemeriksaan mypy yang ketat", kenapa: "mypy hanya membaca kode Python, tidak tahu isi database." },
        ],
      },
      latihan: ["py-09-21"],
    },
    {
      title: "Bagian mana yang belum pernah dites?",
      topik: "coverage, pytest-cov",
      isi: [
        `<p>Rina bertanya: tesnya sudah cukup? Jumlah tes tidak menjawab itu. Yang bisa diukur adalah baris kode mana yang pernah dijalankan selama tes. Ukuran itu disebut <b>coverage</b>.</p>
<p>Alatnya plugin <code>pytest-cov</code>. Di Dojo alat ini tidak ada, jadi dibaca.</p>`,
        { lang: "shell", code: "uv add --dev pytest-cov\nuv run pytest --cov=tokoharga --cov-report=term-missing", note: "<code>--cov=</code> menyebut paket yang diukur. <code>term-missing</code> menambah kolom nomor baris yang tidak dijalankan." },
        `<p>Bentuk laporannya, dari dokumentasi pytest-cov:</p>
<pre>Name                 Stmts   Miss  Cover   Missing
myproj/myproj          257     13    94%   24-26, 99, 149, 233-236, 297-298, 369-370
TOTAL                  353     20    94%</pre>
<p><code>Stmts</code> jumlah pernyataan yang bisa dijalankan, <code>Miss</code> yang tidak pernah jalan, <code>Cover</code> persentasenya, <code>Missing</code> nomor barisnya. Baris pertama: 13 dari 257 terlewat, jadi 244 jalan, yaitu 94,9 persen. Contoh di dokumentasi itu mencetak 94%. Kenapa bukan 95% tidak dijelaskan di sana.</p>
<p>Baca kolom <code>Missing</code> lebih dulu. Baris yang terlewat sering berupa jalur error: berkas tidak ada, harga kosong, koneksi putus. Justru itu yang terjadi jam dua pagi.</p>
<p>Ada juga <b>branch coverage</b> (opsi <code>--branch</code> pada <code>coverage run</code>), yang memeriksa apakah setiap cabang <code>if</code> pernah diambil ke dua arah. Satu <code>if</code> tanpa <code>else</code> bisa barisnya 100 persen dijalankan, padahal keadaan "syaratnya salah" tidak pernah dicoba.</p>
<aside class="jebak"><p>Coverage mencatat baris yang dijalankan, bukan yang diperiksa. Tes tanpa satu pun <code>assert</code> tetap menaikkan angkanya. Angka tinggi tidak membuktikan hasilnya benar.</p></aside>`,
      ],
      cek: {
        q: "Coverage modulmu 100 persen. Apa yang pasti benar?",
        opsi: [
          { t: "Setiap baris pernah dijalankan saat tes", benar: true, kenapa: "Hanya itu yang diukur coverage baris." },
          { t: "Setiap hasil fungsi sudah diperiksa", kenapa: "Baris bisa dijalankan tanpa assert apa pun." },
          { t: "Kodenya bebas dari bug", kenapa: "Masukan yang tidak pernah dicoba tetap bisa merusak baris yang sama." },
        ],
      },
      latihan: ["py-09-22"],
    },
    {
      title: "Aturan baru dari tim pembelian: tulis tesnya dulu",
      topik: "TDD, merah lalu hijau",
      isi: [
        `<p>Pesan baru: ada pemasok yang menulis <code>63,9rb</code>, artinya 63.900. Kamu bisa langsung mengubah fungsinya, atau menulis dulu tes yang menggambarkan hasil yang diinginkan. Cara kedua disebut <b>TDD</b> (<i>test-driven development</i>): menulis tes lebih dulu.</p>
<ol class="alur"><li>Merah <small>tulis tes, lihat gagal</small></li><li>Hijau <small>kode secukupnya sampai lulus</small></li><li>Rapikan <small>tes tetap hijau</small></li></ol>
<p>Putaran merah. Tesnya memakai <code>parametrize</code>, yang sudah kamu kenal: satu fungsi tes dijalankan untuk setiap pasangan teks dan harapan. Fungsinya belum diubah:</p>`,
        { lang: "py", setup: SIAP, siap: SIAP_KET, code: `Path("/kerja/tokoharga/tests/test_rb.py").write_text('''
import pytest
from tokoharga.bersih import baca_harga

@pytest.mark.parametrize("teks,harapan", [("63,9rb", 63900), ("150rb", 150000), ("Rp 63.900", 63900)])
def test_harga(teks, harapan):
    assert baca_harga(teks) == harapan
''', encoding="utf-8")

jalankan("/kerja/tokoharga/tests/test_rb.py")`, note: "Dua gagal karena <code>int()</code> tidak bisa membaca huruf, satu lulus. Gagal yang seperti ini perlu dilihat: ia membuktikan tesnya benar-benar memeriksa sesuatu. Tes yang langsung lulus sebelum kodenya ada patut dicurigai." },
        `<p>Putaran hijau. Tambahkan aturan untuk akhiran <code>rb</code>: koma menjadi tanda desimal, lalu dikali seribu.</p>`,
        { lang: "py", setup: SIAP + `
TES = '''
import pytest
from tokoharga.bersih import baca_harga

@pytest.mark.parametrize("teks,harapan", [("63,9rb", 63900), ("150rb", 150000), ("Rp 63.900", 63900)])
def test_harga(teks, harapan):
    assert baca_harga(teks) == harapan
'''
`, siap: SIAP_KET + ", serta teks tes <code>TES</code> yang sama", code: `Path("/kerja/tokoharga/src/tokoharga/bersih.py").write_text('''
def baca_harga(teks):
    t = teks.replace("Rp", "").strip().removesuffix(",00")
    if t == "":
        raise ValueError("harga kosong")
    if t.endswith("rb"):
        return round(float(t.removesuffix("rb").replace(",", ".")) * 1000)
    return int(t.replace(".", "").replace(",", ""))
''', encoding="utf-8")

Path("/kerja/tokoharga/tests/test_rb.py").write_text(TES, encoding="utf-8")
jalankan("/kerja/tokoharga/tests/test_rb.py")`, note: "Tiga lulus. Tes lama ikut dijalankan lagi setiap kali, jadi aturan baru yang merusak aturan lama langsung ketahuan. <code>round</code> dipakai karena hitungan desimal bisa meleset sedikit." },
        `<p>TDD paling enak untuk aturan yang jelas masukan dan hasilnya, seperti pembersihan data. Untuk menjelajah data yang belum kamu pahami, coba dulu, baru tulis tesnya. Kebiasaan yang selalu layak: setiap bug dibuatkan dulu satu tes yang gagal, baru diperbaiki, supaya bug yang sama tidak kembali.</p>`,
      ],
      cek: {
        q: "Kamu menulis tes untuk bug yang dilaporkan, dan tes itu langsung lulus sebelum kode diubah. Apa langkahmu?",
        opsi: [
          { t: "Periksa lagi tesnya, ia belum menangkap bugnya", benar: true, kenapa: "Tes untuk sebuah bug harus gagal dulu, kalau tidak ia tidak membuktikan apa pun." },
          { t: "Tutup laporannya, bugnya sudah hilang", kenapa: "Bisa jadi masukan di tes tidak sama dengan yang memicu bug." },
          { t: "Ubah kodenya tetap, lalu commit", kenapa: "Tanpa tes yang gagal kamu tidak tahu perubahanmu memperbaiki apa." },
        ],
      },
      latihan: ["py-09-23"],
    },
  ],
  perintah: [
    { kelompok: "Proyek dan environment", bentuk: "py -m venv .venv\n.venv\\Scripts\\Activate.ps1\npy -m pip install -e .", arti: "Membuat environment, mengaktifkannya, lalu memasang proyek ini dalam mode editable.", lain: true },
    { bentuk: "uv init NAMA\nuv add PAKET\nuv add --dev PAKET\nuv remove PAKET", arti: "Membuat proyek dan mencatat kebutuhan di pyproject.toml. Jangan memasang ke .venv proyek dengan uv pip install.", lain: true },
    { bentuk: "uv run PERINTAH\nuv run --env-file .env PERINTAH", arti: "Menjalankan di environment proyek tanpa mengaktifkannya.", lain: true },
    { bentuk: "uv sync --locked\nuv lock --upgrade-package PAKET", arti: "Memasang menurut uv.lock dan gagal kalau basi; menaikkan versi satu pustaka.", lain: true },
    { bentuk: "uv build", arti: "Merakit wheel dan sdist ke folder dist/.", lain: true },
    { kelompok: "Argumen dan pengaturan", bentuk: "import argparse\nparser = argparse.ArgumentParser(prog=nama, description=teks)\nparser.add_argument(\"--opsi\", type=int, default=0, help=teks)\nargs = parser.parse_args(argv)", arti: "Menerima argumen terminal. Tanpa type, nilainya teks. Argumen salah membuat program keluar dengan kode 2." },
    { bentuk: "parser.add_argument(\"--format\", choices=[\"csv\", \"json\"])\nparser.add_argument(\"--coba\", action=\"store_true\")", arti: "Membatasi nilai, dan membuat saklar True atau False." },
    { bentuk: "import tomllib\nwith open(alamat, \"rb\") as f:\n    atur = tomllib.load(f)", arti: "Membaca TOML menjadi dict. Berkas dibuka mode rb." },
    { bentuk: "os.environ.setdefault(nama, nilai)", arti: "Mengisi variabel lingkungan hanya kalau belum ada." },
    { kelompok: "Pemeriksa kode", bentuk: "uv run ruff check --fix\nuv run ruff format --check\nuv run mypy src\nuv run pre-commit install", arti: "Lint, periksa format, periksa jenis, dan pasang hook commit.", lain: true },
    { kelompok: "Tes", bentuk: "@pytest.fixture\ndef nama(tmp_path):\n    yield bahan", arti: "Penyiap bahan tes; kode sesudah yield untuk beres-beres. Taruh di conftest.py supaya dipakai banyak berkas." },
    { bentuk: "monkeypatch.setenv(nama, nilai)\nmonkeypatch.delenv(nama, raising=False)\nmonkeypatch.setattr(objek, nama, pengganti)", arti: "Perubahan sementara yang dikembalikan sesudah tes." },
    { bentuk: "caplog.text\ncaplog.records", arti: "Catatan logging yang tertangkap selama tes." },
    { bentuk: "from unittest.mock import Mock\ntiruan = Mock(return_value=nilai, side_effect=daftar)\ntiruan.assert_called_once_with(argumen)", arti: "Benda tiruan yang menjawab sesuai aturanmu dan mencatat panggilannya." },
    { bentuk: "@pytest.mark.integration\npytest -m \"not integration\"", arti: "Menandai tes dan memilih mana yang dijalankan.", lain: true },
    { bentuk: "pytest --cov=PAKET --cov-report=term-missing", arti: "Melaporkan baris yang tidak pernah dijalankan tes (perlu pytest-cov).", lain: true },
  ],
  tsql: [],
  summary: [
    "Proyek yang bisa diserahkan punya kode di <code>src/</code>, kebutuhan di <code>pyproject.toml</code>, versi persis di <code>uv.lock</code>, dan tes di <code>tests/</code>.",
    "Di CI dan server pakai <code>uv sync --locked</code>.",
    "Argumen untuk sekali jalan, environment untuk per komputer dan rahasia, TOML untuk pengaturan proyek yang ikut di-commit.",
    "Ruff memeriksa tulisan, mypy memeriksa jenis, pytest memeriksa hasil. pre-commit mempercepat umpan balik, CI yang menjadi penjaga.",
    "Tes mengatur sendiri lingkungannya, dan bug baru diawali dengan tes yang gagal.",
  ],
  drills,
};
