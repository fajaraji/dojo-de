// Bab 7 Python (tiket Y07, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md): logging, struktur skrip
// (main, __name__, sys.argv, sys.exit), class dan exception buatan sendiri, re, io.StringIO, dan pytest.
// Fakta Python dicek dengan WebFetch ke docs.python.org/3.14 (howto/logging, library/logging, library/logging.handlers,
// library/sys, library/__main__, library/re, library/io, library/exceptions, tutorial/classes, tutorial/errors, glossary);
// fakta pytest ke docs.pytest.org/en/stable (getting-started, how-to/usage, how-to/assert, how-to/parametrize,
// how-to/tmp_path, how-to/fixtures, how-to/cache, reference/exit-codes). Catatan sumber: docs/riset/2026-11-27-sumber-py-07.md.
// Angka data dihitung dengan tools/query.mjs dan dengan menjalankan kode di Pyodide.
export default {
  id: "py-07",
  part: "python",
  title: "Kode yang rapi: logging, pytest, struktur skrip",
  minutes: 75,
  goals: [
    "Menjelaskan kenapa skrip yang berjalan otomatis butuh <code>logging</code>, bukan <code>print</code>, lalu mengatur level, format, dan tujuan log dengan <code>basicConfig</code>.",
    "Menulis log ke berkas dan memakai <code>logging.getLogger(__name__)</code>.",
    "Menyusun skrip dari fungsi kecil, fungsi <code>main()</code>, dan blok <code>if __name__ == \"__main__\":</code>.",
    "Membaca argumen dengan <code>sys.argv</code> dan mengakhiri program dengan kode keluar yang benar lewat <code>sys.exit</code>.",
    "Membuat <code>class</code> kecil untuk konfigurasi dan exception buatan sendiri.",
    "Memeriksa dan mengambil bagian teks dengan modul <code>re</code>.",
    "Memakai <code>io.StringIO</code> sebagai berkas di memori.",
    "Menulis unit test dengan pytest: fungsi <code>test_</code>, <code>assert</code>, <code>pytest.raises</code>, <code>parametrize</code>, dan <code>tmp_path</code>.",
  ],
  terms: [
    { term: "logging", def: "Mencatat kejadian selama program berjalan (apa yang dibaca, berapa baris, apa yang gagal) ke tempat yang bisa dibaca kemudian, misalnya berkas log. Setiap catatan punya level kepentingan." },
    { term: "unit test", def: "Kode kecil yang memanggil satu fungsi dengan masukan tertentu lalu memeriksa hasilnya sama dengan yang diharapkan. Dijalankan otomatis setiap kali kode berubah." },
    { term: "level log", def: "Tingkat kepentingan sebuah catatan log: DEBUG, INFO, WARNING, ERROR, CRITICAL. Catatan di bawah level yang diatur tidak dicatat." },
    { term: "class", def: "Cetakan untuk membuat objek buatan sendiri. Satu class mengumpulkan data (atribut) dan fungsi yang bekerja pada data itu (metode)." },
    { term: "regular expression", def: "Pola teks yang ditulis dengan aturan khusus, misalnya <code>TK-[0-9]{5}</code>, untuk memeriksa apakah teks cocok dengan bentuk tertentu atau mengambil bagian teks. Di Python dipakai lewat modul <code>re</code>." },
    { term: "fixture", def: "Di pytest: penyedia bahan untuk tes, misalnya folder sementara <code>tmp_path</code>. Tes memintanya dengan menulis nama fixture sebagai parameter fungsi tes." },
  ],
  introduces: ["py:import logging","py:import pytest","py:class","py:import io","py:import sys","py:import re"],
  sections: [
    {
      title: "Kenapa print tidak cukup",
      html: `<p>Skrip yang kamu tulis sejauh ini kamu jalankan sendiri, lalu hasilnya kamu baca di layar. Skrip pipeline berbeda: ia dijalankan otomatis oleh penjadwal, sering tengah malam, dan tidak ada yang membaca layarnya. Kalau besok pagi angka laporan salah, kamu perlu tahu apa yang terjadi semalam: berkas mana yang dibaca, berapa baris, baris mana yang ditolak, dan di langkah mana program berhenti.</p>
<p><b>Logging</b> adalah mencatat kejadian seperti itu ke tempat yang bisa dibaca kemudian. Modul bawaan <code>logging</code> memberi hal yang tidak dimiliki <code>print</code>: setiap catatan punya <b>level</b> (tingkat kepentingan), catatan bisa disaring menurut level tanpa mengubah kode, dan tujuan serta formatnya diatur di satu tempat. Dokumentasi Python membagi tugasnya begini: <code>print()</code> untuk menampilkan hasil biasa sebuah program, logging untuk melaporkan kejadian selama program berjalan, misalnya untuk memantau atau menyelidiki kesalahan.</p>
<p>Bab ini juga memakai modul bawaan <code>sys</code>, yang memberi akses ke bagian-bagian interpreter (program yang menjalankan kode Python). <code>sys.stdout</code> adalah <i>standard output</i> (keluaran standar), tempat <code>print()</code> menulis. <code>sys.stderr</code> adalah <i>standard error</i>, tempat Python menulis pesan error. Menurut dokumentasi, logging menulis ke <code>sys.stderr</code> kalau tujuannya tidak diatur. Di Dojo hanya keluaran standar yang ditampilkan, jadi contoh di bab ini mengarahkan log ke <code>sys.stdout</code> dengan <code>stream=sys.stdout</code>.</p>`,
      examples: [{ lang: "py", code: `import logging
import sys

logging.basicConfig(stream=sys.stdout)

logging.warning("berkas pemasok berisi %d baris", 61)
logging.info("pesan INFO ini tidak tampil")
print("selesai")`, note: "Format bawaannya <code>LEVEL:nama logger:pesan</code>. <code>root</code> adalah nama logger utama. Pesan INFO tidak tampil karena level bawaan adalah WARNING. Angka 61 adalah jumlah baris <code>raw.supplier_price_upload</code>." }],
    },
    {
      title: "Level log dan basicConfig",
      html: `<p>Ada lima level standar, dari yang paling ringan:</p>
<div class="tw"><table class="t"><tr><th>Level</th><th>Angka</th><th>Dipakai untuk</th></tr>
<tr><td><code>DEBUG</code></td><td>10</td><td>rincian untuk mencari penyebab masalah</td></tr>
<tr><td><code>INFO</code></td><td>20</td><td>tanda bahwa program berjalan sesuai harapan, misalnya "dibaca 12.007 baris"</td></tr>
<tr><td><code>WARNING</code></td><td>30</td><td>ada hal tak terduga, tetapi program masih bekerja</td></tr>
<tr><td><code>ERROR</code></td><td>40</td><td>masalah serius: satu tugas gagal dikerjakan</td></tr>
<tr><td><code>CRITICAL</code></td><td>50</td><td>masalah sangat serius: program mungkin tidak bisa lanjut</td></tr></table></div>
<p>Level bawaan adalah WARNING: hanya catatan WARNING ke atas yang dicatat. <b>Logger</b> adalah objek pencatat: setiap catatan lewat sebuah logger. Fungsi seperti <code>logging.warning()</code> memakai satu logger bawaan yang disebut logger utama (<code>root</code>). <code>logging.basicConfig(...)</code> mengatur logger utama dengan argumen bernama: <code>level</code> (level terendah yang dicatat), <code>format</code> (bentuk setiap baris), dan <code>stream</code> (tujuan tulisan).</p>
<p>Dua aturan dari dokumentasi Python: panggil <code>basicConfig</code> sebelum mencatat apa pun, dan <code>basicConfig</code> tidak berbuat apa-apa kalau logger utama sudah diatur, kecuali diberi <code>force=True</code>. Fungsi seperti <code>logging.info()</code> memanggil <code>basicConfig()</code> sendiri kalau belum dipanggil, sehingga pengaturanmu yang datang sesudahnya diabaikan. Di Dojo pengaturan logging dikembalikan ke awal setiap kali kode dijalankan.</p>
<p>Nilai di pesan ditulis dengan gaya <code>%</code>: <code>logging.info("dibaca %d baris", n)</code>. <code>%d</code> diganti bilangan bulat dan <code>%s</code> diganti teks. Menurut dokumentasi, penggabungan ini ditunda sampai benar-benar perlu, jadi pesan yang tidak dicatat tidak membuang waktu.</p>`,
      examples: [{ lang: "py", code: `import csv
import logging
import sys

logging.basicConfig(level=logging.INFO, stream=sys.stdout, format="%(levelname)s %(message)s")

jumlah = {}
with open("/data/app/orders.csv", encoding="utf-8", newline="") as f:
    for baris in csv.DictReader(f):
        jumlah[baris["status"]] = jumlah.get(baris["status"], 0) + 1
        logging.debug("pesanan %s dibaca", baris["order_id"])

logging.info("dibaca %d pesanan", sum(jumlah.values()))
if jumlah.get("cancelled", 0) > 0:
    logging.warning("%d pesanan dibatalkan", jumlah["cancelled"])
print(logging.INFO, logging.getLevelName(logging.WARNING))`, note: "12.007 pesanan, 747 di antaranya dibatalkan, sama dengan hitungan SQL di bab sebelumnya. 12.007 catatan DEBUG tidak dicatat karena levelnya INFO. Ganti <code>logging.INFO</code> dengan <code>logging.DEBUG</code> kalau ingin melihatnya, lalu kembalikan: catatan sebanyak itu membuat log sulit dibaca." }],
    },
    {
      title: "Logger per modul, format, dan berkas log",
      html: `<p>Dokumentasi Python menyarankan setiap modul membuat logger sendiri: <code>logger = logging.getLogger(__name__)</code>. <code>__name__</code> berisi nama modul, sehingga dari nama logger di log kamu langsung tahu modul mana yang mencatat. Memanggil <code>getLogger</code> dengan nama yang sama selalu mengembalikan logger yang sama. Kode di Dojo dijalankan sebagai skrip, jadi di sini <code>__name__</code> bernilai <code>"__main__"</code>.</p>
<p>Isi <code>format</code> memakai nama atribut catatan: <code>%(asctime)s</code> waktu catatan, <code>%(levelname)s</code> level, <code>%(name)s</code> nama logger, <code>%(message)s</code> pesan. <code>datefmt</code> mengatur bentuk waktu dengan kode yang sama dengan <code>time.strftime()</code>, misalnya <code>%Y-%m-%d %H:%M:%S</code>.</p>
<p>Untuk menulis log ke berkas, beri <code>filename</code> dan <code>encoding="utf-8"</code>. Mode bawaannya <code>"a"</code>: log dari setiap run ditambahkan di akhir berkas. <code>filemode="w"</code> membuat setiap run mulai dari berkas kosong. <code>filename</code> dan <code>stream</code> tidak boleh dipakai bersama (ValueError). Untuk menulis ke berkas dan layar sekaligus, berikan daftar <i>handler</i> (penerus catatan ke satu tujuan) lewat <code>handlers=[...]</code>.</p>
<p>Di dalam <code>except</code>, <code>logger.exception("pesan")</code> mencatat pesan dengan level ERROR beserta traceback-nya. Dokumentasi meminta metode ini hanya dipanggil dari dalam penanganan exception.</p>`,
      examples: [{ lang: "py", code: `import logging
import sys

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
    handlers=[logging.FileHandler("/kerja/muat_harga.log", encoding="utf-8"),
              logging.StreamHandler(sys.stdout)],
)
logger = logging.getLogger(__name__)

for row_no, teks in [(1, "Rp 63.900"), (2, ""), (3, "229.900")]:
    try:
        harga = int(teks.replace("Rp", "").replace(".", "").strip())
        logger.info("baris %d: harga %d", row_no, harga)
    except ValueError:
        logger.exception("baris %d: harga tidak bisa dibaca", row_no)

print("--- isi berkas log, baris pertama ---")
with open("/kerja/muat_harga.log", encoding="utf-8") as f:
    print(f.readline().strip())`, note: "Setiap catatan dikirim ke dua tujuan: berkas dan layar. Baris 2 <code>raw.supplier_price_upload</code> memang tanpa harga, jadi <code>int(\"\")</code> gagal dan <code>logger.exception</code> mencatat traceback-nya. Waktu di awal baris berbeda setiap kali kamu menjalankan contoh ini." }],
    },
    {
      title: "Struktur skrip: fungsi kecil, main(), dan __name__",
      html: `<p>Skrip yang rapi tersusun dari fungsi kecil (satu tugas per fungsi, seperti di bab fungsi), satu fungsi <code>main()</code> yang menjalankan langkah-langkahnya berurutan, dan di paling bawah:</p>
<pre>if __name__ == "__main__":
    main()</pre>
<p>Kenapa begitu: Python mengisi <code>__name__</code> dengan <code>"__main__"</code> kalau berkas dijalankan langsung sebagai skrip, dan dengan nama modulnya kalau berkas di-<code>import</code>. Jadi kode di dalam blok itu hanya berjalan saat berkas dijalankan, bukan saat fungsinya dipinjam oleh berkas lain, misalnya oleh berkas tes. Dokumentasi Python menyarankan isi blok ini sesedikit mungkin, dan pekerjaan utamanya diletakkan di fungsi <code>main</code>. Variabel di dalam <code>main</code> juga tetap lokal, tidak tersebar ke seluruh modul.</p>
<p>Contoh di bawah menulis modul kecil ke <code>/kerja</code> dengan <code>Path.write_text</code> (menulis seluruh teks ke berkas sekaligus), lalu meng-<code>import</code>-nya. Folder <code>/kerja</code> sudah bisa dipakai untuk import di Dojo.</p>`,
      examples: [{ lang: "py", code: `from pathlib import Path

Path("/kerja/rapikan.py").write_text('''
def bersihkan_pemasok(teks):
    return teks.strip().upper()

def main():
    print("rapikan.py dijalankan sebagai skrip")

print("isi rapikan.py dibaca, __name__ =", __name__)
if __name__ == "__main__":
    main()
''', encoding="utf-8")

import rapikan

print(rapikan.bersihkan_pemasok(" pt sumber elektronik"))
print("__name__ di skrip ini:", __name__)`, note: "Saat di-import, <code>__name__</code> modul itu berisi <code>rapikan</code>, jadi <code>main()</code> tidak dipanggil. Fungsi <code>bersihkan_pemasok</code> tetap bisa dipakai. Nama pemasok itu berasal dari baris 2 <code>raw.supplier_price_upload</code>." }],
    },
    {
      title: "Argumen dan kode keluar: sys.argv dan sys.exit",
      html: `<p><code>sys.argv</code> adalah list argumen baris perintah. Kalau kamu menjalankan <code>py hitung_baris.py data.csv</code>, isinya <code>["hitung_baris.py", "data.csv"]</code>: elemen pertama nama skrip, sisanya argumen. Di Dojo tidak ada baris perintah, jadi <code>sys.argv</code> hanya berisi <code>['']</code>.</p>
<p>Di bab Terminal kamu sudah belajar <b>kode keluar</b>: 0 berarti berhasil, angka lain berarti gagal, dan penjadwal hanya melihat angka ini. <code>sys.exit(kode)</code> menghentikan program dengan kode itu. Menurut dokumentasi Python:</p>
<ul><li>0 dianggap berhasil, angka lain dianggap gagal. Sebagian besar sistem meminta angka 0–127.</li>
<li><code>sys.exit()</code> tanpa argumen atau <code>sys.exit(None)</code> sama dengan 0.</li>
<li><code>sys.exit("pesan")</code> menulis pesan ke stderr dan keluar dengan kode 1. Program di Unix (keluarga sistem operasi yang mencakup Linux) biasanya memakai 2 untuk salah tulis argumen dan 1 untuk error lain.</li>
<li><code>sys.exit</code> bekerja dengan memunculkan exception <code>SystemExit</code>, jadi blok <code>finally</code> tetap dijalankan.</li></ul>
<p>Pola yang disarankan dokumentasi: <code>main</code> mengembalikan kode keluar, lalu <code>sys.exit(main())</code>. Hati-hati: kalau <code>main</code> mengembalikan teks, program keluar dengan kode 1. Supaya <code>main</code> mudah dicoba, terima argumen sebagai parameter <code>argv</code>, lalu berikan <code>sys.argv[1:]</code> (semua argumen kecuali nama skrip) saat dijalankan. Di Dojo, <code>sys.exit</code> ditangkap mesin latihan dan kodenya ditampilkan di atas keluaran.</p>`,
      examples: [
        { lang: "py", code: `import csv
import logging
import sys

logger = logging.getLogger(__name__)

def hitung_pesanan(tanggal):
    with open("/data/app/orders.csv", encoding="utf-8", newline="") as f:
        return len([o for o in csv.DictReader(f) if o["order_ts"].startswith(tanggal)])

def main(argv):
    if len(argv) != 1:
        logger.error("pemakaian: py hitung_pesanan.py YYYY-MM-DD")
        return 2
    logger.info("pesanan %s: %d", argv[0], hitung_pesanan(argv[0]))
    return 0

if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, stream=sys.stdout, format="%(levelname)s %(message)s")
    print("sys.argv di Dojo:", sys.argv)
    print("tanpa argumen:", main([]))
    sys.exit(main(["2025-10-30"]))`, note: "Tanpa argumen, <code>main</code> mencatat cara pakai dan mengembalikan 2. Dengan tanggal 2025-10-30, ada 18 pesanan dan kodenya 0, sehingga Dojo melaporkan kode keluar 0 (berhasil)." },
        { lang: "file", filename: "hitung_baris.py", code: `"""Menghitung baris sebuah berkas teks. Pemakaian: py hitung_baris.py NAMA_BERKAS"""
import logging
import sys
from pathlib import Path

logger = logging.getLogger(__name__)


def hitung_baris(alamat):
    with open(alamat, encoding="utf-8") as f:
        return sum(1 for baris in f)


def main(argv):
    if len(argv) != 1:
        logger.error("pemakaian: py hitung_baris.py NAMA_BERKAS")
        return 2
    alamat = Path(argv[0])
    if not alamat.exists():
        logger.error("berkas tidak ada: %s", alamat)
        return 1
    logger.info("%s: %d baris", alamat.name, hitung_baris(alamat))
    return 0


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    sys.exit(main(sys.argv[1:]))`, note: "Simpan sebagai <code>hitung_baris.py</code> di satu folder. <code>basicConfig</code> diletakkan di blok <code>__main__</code>: pengaturan log adalah urusan program yang dijalankan, bukan urusan modul yang di-import. Karena <code>stream</code> tidak diatur, log ditulis ke stderr." },
        { lang: "shell", code: `py hitung_baris.py hitung_baris.py
$LASTEXITCODE
py hitung_baris.py tidak_ada.csv
$LASTEXITCODE`, note: "Skrip menghitung baris dirinya sendiri, lalu kode keluarnya 0. Untuk berkas yang tidak ada, log ERROR muncul dan <code>$LASTEXITCODE</code> berisi 1." },
      ],
    },
    {
      title: "class: data dan fungsi dalam satu wadah",
      html: `<p><b>Class</b> adalah cetakan untuk membuat objek buatan sendiri. Satu class mengumpulkan data dan fungsi yang bekerja pada data itu. Kamu sudah memakai objek dari class buatan orang lain, misalnya <code>Path</code>. Untuk data engineer, class sederhana cukup untuk dua keperluan: mengumpulkan konfigurasi, dan membuat exception sendiri (bagian berikutnya).</p>
<ul><li><code>class Konfigurasi:</code> mendefinisikan class. Nama class biasanya diawali huruf besar.</li>
<li>Fungsi di dalam class disebut <b>metode</b>. Metode <code>__init__</code> dipanggil otomatis saat objek dibuat dengan <code>Konfigurasi(...)</code>, dan argumennya diteruskan ke <code>__init__</code>.</li>
<li>Parameter pertama setiap metode menerima objeknya sendiri. Namanya <code>self</code> menurut kebiasaan; bagi Python nama itu tidak istimewa.</li>
<li><code>self.tanggal = tanggal</code> menyimpan <b>atribut</b>, yaitu nilai yang menempel pada objek dan dibaca dengan titik: <code>k.tanggal</code>.</li>
<li>Memanggil <code>k.berkas("orders")</code> sama dengan <code>Konfigurasi.berkas(k, "orders")</code>.</li></ul>
<p>Isi atribut di <code>__init__</code> lewat <code>self</code>. Dokumentasi Python memperingatkan: list atau dict yang ditulis langsung di badan class dipakai bersama oleh semua objek dari class itu, sehingga isinya bisa tercampur.</p>`,
      examples: [{ lang: "py", code: `from pathlib import Path

class Konfigurasi:
    """Pengaturan satu kali jalan: folder data dan tanggal yang diproses."""

    def __init__(self, folder_data, tanggal, level_log="INFO"):
        self.folder_data = Path(folder_data)
        self.tanggal = tanggal
        self.level_log = level_log

    def berkas(self, tabel):
        return self.folder_data / (tabel + ".csv")

harian = Konfigurasi("/data/app", "2025-10-31")
uji = Konfigurasi("/data/raw", "2025-10-30", level_log="DEBUG")

print(harian.tanggal, harian.level_log, harian.berkas("orders"))
print(uji.tanggal, uji.level_log, uji.berkas("web_events"))
print(harian.berkas("orders").exists(), type(harian).__name__)`, note: "Dua objek dari class yang sama menyimpan atributnya masing-masing. <code>level_log</code> punya nilai bawaan, seperti parameter fungsi biasa." }],
    },
    {
      title: "Exception buatan sendiri",
      html: `<p>Menurut dokumentasi Python, program boleh menamai exception-nya sendiri dengan membuat class baru, yang diturunkan dari <code>Exception</code> secara langsung atau tidak langsung. Namanya biasanya diakhiri <code>Error</code>. Class seperti ini biasanya dibiarkan sederhana: cukup docstring.</p>
<p>Nama di dalam kurung adalah class induk: <code>class HargaKosongError(ValueError):</code> berarti HargaKosongError adalah turunan ValueError. <code>except</code> menangkap exception dari class yang disebut dan semua turunannya, jadi <code>except ValueError</code> juga menangkap HargaKosongError, tetapi tidak sebaliknya.</p>
<p>Gunanya: pemanggil bisa membedakan jenis masalah. Harga kosong mungkin cukup dicatat sebagai WARNING lalu barisnya dilewati, sedangkan harga yang tidak bisa dibaca adalah ERROR yang perlu dilaporkan ke pemasok.</p>`,
      examples: [{ lang: "py", code: `class HargaKosongError(ValueError):
    """Sel harga di berkas pemasok kosong."""

def baca_harga(teks):
    t = teks.replace("Rp", "").strip().removesuffix(",00")
    if t == "":
        raise HargaKosongError("harga kosong")
    return int(t.replace(".", "").replace(",", ""))

for teks in ["Rp 63.900", "", "Rp 12.9OO"]:
    try:
        print(teks, "->", baca_harga(teks))
    except HargaKosongError as e:
        print("dilewati:", e)
    except ValueError as e:
        print("ditolak:", e)

print(isinstance(HargaKosongError("x"), ValueError))`, note: "<code>except</code> diperiksa dari atas. Teks kosong ditangkap <code>except HargaKosongError</code>. \"Rp 12.9OO\" (contoh salah ketik buatan, huruf O) membuat <code>int()</code> memunculkan ValueError biasa, yang ditangkap blok kedua." }],
    },
    {
      title: "Pola teks dengan re",
      html: `<p><b><i>Regular expression</i></b> (sering disingkat <i>regex</i>) adalah pola teks dengan aturan khusus. Modul <code>re</code> memakainya untuk memeriksa bentuk teks dan mengambil bagiannya. Unsur yang paling sering dipakai:</p>
<div class="tw"><table class="t"><tr><th>Pola</th><th>Arti</th></tr>
<tr><td><code>TK-</code></td><td>huruf dan tanda biasa cocok dengan dirinya sendiri</td></tr>
<tr><td><code>[0-9]</code>, <code>[A-Z]</code></td><td>satu karakter dari rentang itu; <code>[^0-9]</code> satu karakter yang <b>bukan</b> angka</td></tr>
<tr><td><code>{5}</code>, <code>{2,4}</code></td><td>unsur sebelumnya tepat 5 kali, atau 2 sampai 4 kali</td></tr>
<tr><td><code>?</code>, <code>+</code></td><td>unsur sebelumnya 0 atau 1 kali; 1 kali atau lebih</td></tr>
<tr><td><code>.</code></td><td>satu karakter apa pun (kecuali ganti baris)</td></tr></table></div>
<p>Jadi <code>TK-?[0-9]{5}</code> berarti TK, tanda minus yang boleh tidak ada, lalu tepat lima angka. Ada juga <code>\\d</code> untuk angka, tetapi menurut dokumentasi <code>\\d</code> juga cocok dengan angka dari aksara lain (misalnya angka Arab), sehingga bab ini memakai <code>[0-9]</code>.</p>
<p>Tiga fungsi pencocokan, semuanya mengembalikan objek <code>Match</code> atau <code>None</code>: <code>re.fullmatch</code> (seluruh teks harus cocok), <code>re.match</code> (cocok di awal teks), dan <code>re.search</code> (cocok di mana saja). Untuk validasi, pakai <code>fullmatch</code>. Tulis pola sebagai teks mentah <code>r"..."</code>: di teks mentah, garis miring terbalik tidak diolah Python, sehingga sampai ke <code>re</code> apa adanya. <code>re.IGNORECASE</code> mengabaikan beda huruf besar dan kecil. <code>re.compile(pola)</code> menyimpan pola yang dipakai berulang kali.</p>`,
      examples: [{ lang: "py", code: `import csv
import re

POLA_SKU = re.compile(r"TK-?[0-9]{5}", re.IGNORECASE)

for teks in ["TK-10553", "TK10812", "tk-10931", "TK-1093", "TK-10553X"]:
    print(teks, POLA_SKU.fullmatch(teks) is not None)
print(re.search(r"[0-9]{5}", "TK-10553X"), re.match(r"[0-9]{5}", "TK-10553X"))

mentah = rapi = 0
with open("/data/raw/supplier_price_upload.csv", encoding="utf-8", newline="") as f:
    for b in csv.DictReader(f):
        if POLA_SKU.fullmatch(b["sku_text"]):
            mentah = mentah + 1
        if POLA_SKU.fullmatch(b["sku_text"].strip()):
            rapi = rapi + 1
print("cocok apa adanya:", mentah, "cocok setelah strip:", rapi)`, note: "<code>search</code> menemukan 10553 di tengah teks; <code>match</code> gagal karena teks diawali TK. Dari 61 baris berkas pemasok, hanya 26 SKU yang cocok apa adanya, karena sisanya punya spasi di tepi. Setelah <code>.strip()</code>, ke-61 SKU cocok dengan pola." }],
    },
    {
      title: "Mengambil bagian teks: grup, findall, sub",
      html: `<p>Bagian pola di dalam tanda kurung disebut <b>grup</b>. Setelah cocok, <code>m.group(1)</code> berisi teks yang cocok dengan grup pertama, <code>m.group(2)</code> grup kedua, dan <code>m.group(0)</code> seluruh teks yang cocok. Dengan grup, tanggal <code>29/09/2025</code> bisa diubah menjadi <code>2025-09-29</code> tanpa memecah teks dengan tangan.</p>
<p><code>re.findall(pola, teks)</code> mengembalikan list semua bagian yang cocok (atau isi grupnya, kalau pola punya satu grup). <code>re.sub(pola, ganti, teks)</code> mengganti semua bagian yang cocok.</p>
<p>Kesalahan umum: membuang semua yang bukan angka dengan <code>re.sub(r"[^0-9]", "", teks)</code>. Untuk <code>Rp141.900,00</code> hasilnya 14190000, seratus kali harga sebenarnya, karena dua angka nol sen ikut terbawa. Pola yang terlalu longgar menghasilkan data salah tanpa pesan error.</p>`,
      examples: [{ lang: "py", code: `import csv
import re

POLA_DMY = re.compile(r"([0-9]{2})/([0-9]{2})/([0-9]{4})")
POLA_PRODUK = re.compile(r"/produk/(TK-[0-9]{5})")

def tanggal_iso(teks):
    m = POLA_DMY.fullmatch(teks)
    if m:
        return m.group(3) + "-" + m.group(2) + "-" + m.group(1)
    return teks

print(tanggal_iso("29/09/2025"), tanggal_iso("2025-09-16"))
print(re.findall(r"[0-9]+", "Rp141.900,00"), re.sub(r"[^0-9]", "", "Rp141.900,00"))

halaman_produk = 0
sku_dilihat = set()
with open("/data/raw/web_events.csv", encoding="utf-8", newline="") as f:
    for e in csv.DictReader(f):
        m = POLA_PRODUK.fullmatch(e["page"])
        if m:
            halaman_produk = halaman_produk + 1
            sku_dilihat.add(m.group(1))
print(halaman_produk, len(sku_dilihat))`, note: "Kolom <code>page</code> di <code>raw.web_events</code> berisi <code>/</code>, <code>/cari</code>, <code>/keranjang</code>, <code>/checkout</code>, atau <code>/produk/</code> diikuti SKU. Ada 11.372 aktivitas di halaman produk untuk 150 SKU berbeda, dan ke-150 SKU itu ada di <code>app.products</code>." }],
    },
    {
      title: "io.StringIO: teks yang berperilaku seperti berkas",
      html: `<p>Modul <code>io</code> mengurus baca-tulis teks dan byte. <code>io.StringIO</code> adalah aliran teks di memori: objek dengan metode <code>read()</code>, <code>write()</code>, dan perulangan baris seperti objek berkas, tetapi isinya disimpan di memori, bukan di disk. <code>io.StringIO("teks awal")</code> berisi teks awal, siap dibaca dari depan. <code>.getvalue()</code> mengembalikan seluruh isinya sebagai satu teks.</p>
<p>Dua pemakaian yang sering:</p>
<ul><li><b>Menguji fungsi pembaca berkas tanpa membuat berkas.</b> Kalau fungsi menerima objek berkas (bukan alamat berkas), kamu bisa memberinya <code>io.StringIO</code> berisi tiga baris contoh.</li>
<li><b>Menangkap keluaran.</b> <code>print(..., file=buf)</code> menulis ke <code>buf</code>, bukan ke layar. Keluaran fungsi orang lain bisa ditangkap dengan mengganti <code>sys.stdout</code> sementara. Dokumentasi Python menyarankan menyimpan aliran lama sebelum menggantinya, lalu mengembalikannya; <code>finally</code> memastikan pengembalian itu tetap terjadi walaupun ada error.</li></ul>`,
      examples: [{ lang: "py", code: `import csv
import io
import sys

def hitung_per_status(f):
    jumlah = {}
    for baris in csv.DictReader(f):
        jumlah[baris["status"]] = jumlah.get(baris["status"], 0) + 1
    return jumlah

contoh = io.StringIO("order_id,status\\n1,completed\\n2,cancelled\\n3,completed\\n")
print(hitung_per_status(contoh))

with open("/data/app/orders.csv", encoding="utf-8", newline="") as f:
    print(hitung_per_status(f)["returned"])

buf = io.StringIO()
print("ke buffer", file=buf)
lama = sys.stdout
sys.stdout = buf
try:
    print("tertangkap juga")
finally:
    sys.stdout = lama
print(buf.getvalue().strip())`, note: "Fungsi yang sama membaca teks contoh di memori dan berkas sungguhan. Ada 319 pesanan returned. Dua baris terakhir tidak tampil di layar saat ditulis; isinya baru terlihat lewat <code>getvalue()</code>." }],
    },
    {
      title: "Unit test dengan pytest",
      html: `<p><b><i>Unit test</i></b> adalah kode kecil yang memanggil satu fungsi dengan masukan tertentu lalu memeriksa hasilnya. Di bab fungsi kamu sudah membandingkan hasil dengan <code>==</code> lalu membaca True/False sendiri. Unit test melakukan hal yang sama, tetapi otomatis: semua pemeriksaan dijalankan dengan satu perintah, dan yang gagal dilaporkan beserta nilainya.</p>
<p><b>pytest</b> adalah pustaka pihak ketiga untuk menulis dan menjalankan tes. Aturannya:</p>
<ul><li>Tes ditulis di berkas bernama <code>test_*.py</code> atau <code>*_test.py</code>, dalam fungsi yang namanya diawali <code>test</code>.</li>
<li>Pemeriksaan memakai <code>assert</code> biasa. Kalau gagal, pytest menampilkan nilai di kedua sisi perbandingan.</li>
<li>Di bab error, <code>assert</code> tidak disarankan untuk validasi data di produksi. Di berkas tes, <code>assert</code> justru alat utamanya.</li></ul>
<p>Di laptop, pytest dijalankan dari PowerShell (bagian terakhir). Di Dojo, tulis berkas ke <code>/kerja</code>, lalu panggil <code>pytest.main([...])</code>. Menurut dokumentasi pytest, fungsi ini mengembalikan kode keluar, tidak memunculkan SystemExit. <code>-q</code> membuat laporan ringkas. <code>-p no:</code> mematikan satu <i>plugin</i> (tambahan pytest); <code>cacheprovider</code> adalah plugin yang menyimpan catatan run sebelumnya di folder <code>.pytest_cache</code>, yang tidak dibutuhkan di sini. Dokumentasi juga mengingatkan bahwa memanggil <code>pytest.main()</code> berkali-kali dalam satu proses tidak disarankan, karena berkas yang sudah di-import tidak dibaca ulang; Dojo membuang modul di <code>/kerja</code> sebelum setiap run.</p>
<p>Lama waktu jalan berubah setiap run, jadi soal di bab ini hanya mencetak kode keluar dan jumlah tes lulus.</p>`,
      examples: [{ lang: "py", code: `import io
import sys
from pathlib import Path

import pytest

Path("/kerja/harga.py").write_text('''
import re

POLA_SKU = re.compile(r"TK-?([0-9]{5})", re.IGNORECASE)

def bersihkan_sku(teks):
    m = POLA_SKU.fullmatch(teks.strip())
    if m is None:
        raise ValueError("SKU tidak dikenali: " + teks)
    return "TK-" + m.group(1)
''', encoding="utf-8")

Path("/kerja/test_harga.py").write_text('''
from harga import bersihkan_sku

def test_huruf_kecil_dan_spasi():
    assert bersihkan_sku(" tk-10931") == "TK-10931"

def test_tanpa_minus():
    assert bersihkan_sku("TK10812 ") == "TK-10812"

def test_harapan_salah():
    assert bersihkan_sku("TK-10553") == "TK10553"
''', encoding="utf-8")

buf = io.StringIO()
lama = sys.stdout
sys.stdout = buf
try:
    kode = pytest.main(["-q", "-p", "no:cacheprovider", "/kerja/test_harga.py"])
finally:
    sys.stdout = lama
print(buf.getvalue())
print("kode keluar:", kode)`, note: "Tes ketiga sengaja salah: harapannya tanpa tanda minus. pytest menampilkan kedua nilai, nama tes yang gagal, dan ringkasan <code>1 failed, 2 passed</code>. Kode keluar 1 berarti ada tes yang gagal. Perbaiki harapannya menjadi <code>\"TK-10553\"</code> lalu jalankan lagi untuk melihat kode 0." }],
    },
    {
      title: "pytest.raises, parametrize, dan tmp_path",
      html: `<p><b>Memeriksa error.</b> Tes juga harus memastikan fungsi menolak data rusak. <code>with pytest.raises(ValueError):</code> lulus hanya kalau kode di dalam bloknya memunculkan ValueError. Tulis <code>as info</code> untuk memeriksa exception-nya: <code>info.value</code> adalah objek exception itu. <code>pytest.raises</code> juga punya argumen <code>match</code>, pola regex yang dicocokkan ke pesan error dengan <code>re.search</code>.</p>
<p><b>Banyak contoh, satu tes.</b> Baris berawalan <code>@</code> tepat di atas <code>def</code> disebut <i>decorator</i>: fungsi yang mengubah fungsi di bawahnya. <code>@pytest.mark.parametrize("masukan,harapan", [...])</code> menjalankan tes sekali untuk setiap tuple di list, dan setiap putaran dilaporkan sebagai tes tersendiri.</p>
<p><b>Folder sementara.</b> Pytest menyediakan <b>fixture</b>, yaitu bahan siap pakai untuk tes. Tes memintanya dengan menulis nama fixture sebagai parameter. Fixture <code>tmp_path</code> memberi folder sementara berbentuk <code>Path</code> yang berbeda untuk setiap tes, cocok untuk menguji fungsi yang membaca atau menulis berkas tanpa menyentuh data asli.</p>`,
      examples: [{ lang: "py", code: `import io
import re
import sys
from pathlib import Path

import pytest

Path("/kerja/harga.py").write_text('''
class HargaKosongError(ValueError):
    """Sel harga kosong."""

def baca_harga(teks):
    t = teks.replace("Rp", "").strip().removesuffix(",00")
    if t == "":
        raise HargaKosongError("harga kosong")
    return int(t.replace(".", "").replace(",", ""))

def hitung_baris(alamat):
    with open(alamat, encoding="utf-8") as f:
        return sum(1 for baris in f)
''', encoding="utf-8")

Path("/kerja/test_harga.py").write_text('''
import pytest
from harga import HargaKosongError, baca_harga, hitung_baris

@pytest.mark.parametrize("masukan,harapan", [
    ("Rp 63.900", 63900), ("229.900", 229900), ("34,900", 34900),
    ("Rp141.900,00", 141900), ("192900", 192900),
])
def test_bentuk_harga(masukan, harapan):
    assert baca_harga(masukan) == harapan

def test_harga_kosong():
    with pytest.raises(HargaKosongError) as info:
        baca_harga("   ")
    assert "kosong" in str(info.value)

def test_hitung_baris(tmp_path):
    berkas = tmp_path / "contoh.csv"
    berkas.write_text("sku,harga\\\\nTK-10931,63900\\\\n", encoding="utf-8")
    assert hitung_baris(berkas) == 2
''', encoding="utf-8")

buf = io.StringIO()
lama = sys.stdout
sys.stdout = buf
try:
    kode = pytest.main(["-q", "-p", "no:cacheprovider", "/kerja/test_harga.py"])
finally:
    sys.stdout = lama
print("kode keluar:", kode)
print(re.search(r"[0-9]+ passed", buf.getvalue()).group(0))`, note: "Lima bentuk harga di parametrize diambil dari berkas pemasok TokoKita. Ditambah dua tes lain, ada 7 tes yang lulus. <code>re.search</code> mengambil bagian <code>7 passed</code> dari laporan, tanpa lama waktu yang berubah-ubah." }],
    },
    {
      title: "pytest di laptop",
      html: `<p>Pasang pytest dengan pip, seperti pandas di bab fungsi: <code>py -m pip install pytest</code>. Lalu dari folder proyek jalankan <code>py -m pytest</code>. Pytest mencari berkas <code>test_*.py</code> dan <code>*_test.py</code> di folder itu beserta subfoldernya. Menurut dokumentasi, <code>python -m pytest</code> hampir sama dengan perintah <code>pytest</code>, bedanya folder saat ini ditambahkan ke daftar tempat Python mencari modul, sehingga <code>from rapikan import ...</code> di berkas tes menemukan <code>rapikan.py</code>. Dokumentasi pytest juga menunjukkan susunan proyek dengan tes di folder <code>tests/</code>, terpisah dari kode.</p>
<p>Pytest juga mengembalikan kode keluar, jadi penjadwal atau pemeriksa otomatis bisa tahu hasilnya:</p>
<div class="tw"><table class="t"><tr><th>Kode</th><th>Arti</th></tr>
<tr><td>0</td><td>semua tes terkumpul dan lulus</td></tr>
<tr><td>1</td><td>tes dijalankan, sebagian gagal</td></tr>
<tr><td>2</td><td>dihentikan oleh pengguna</td></tr>
<tr><td>3</td><td>error internal</td></tr>
<tr><td>4</td><td>salah pemakaian perintah pytest</td></tr>
<tr><td>5</td><td>tidak ada tes yang ditemukan</td></tr></table></div>`,
      examples: [
        { lang: "file", filename: "rapikan.py", code: `import re

POLA_SKU = re.compile(r"TK-?([0-9]{5})", re.IGNORECASE)


def bersihkan_sku(teks):
    """Merapikan kode produk pemasok menjadi bentuk TK-12345."""
    m = POLA_SKU.fullmatch(teks.strip())
    if m is None:
        raise ValueError("SKU tidak dikenali: " + teks)
    return "TK-" + m.group(1)`, note: "Simpan di folder baru, misalnya <code>latihan-pytest</code>." },
        { lang: "file", filename: "test_rapikan.py", code: `import pytest

from rapikan import bersihkan_sku


@pytest.mark.parametrize("masukan,harapan", [
    (" tk-10931", "TK-10931"),
    ("TK10812 ", "TK-10812"),
    ("TK-10553", "TK-10553"),
])
def test_bentuk_sku(masukan, harapan):
    assert bersihkan_sku(masukan) == harapan


def test_sku_terlalu_pendek():
    with pytest.raises(ValueError):
        bersihkan_sku("TK-1093")`, note: "Simpan di folder yang sama dengan <code>rapikan.py</code>. Ada 4 tes: 3 dari parametrize dan 1 untuk SKU rusak." },
        { lang: "shell", code: `cd $HOME\\latihan-pytest
py -m pip install pytest
py -m pytest -q
$LASTEXITCODE`, note: "Keluarannya diakhiri <code>4 passed</code> dan lama waktu jalan, lalu <code>$LASTEXITCODE</code> berisi 0." },
      ],
    },
  ],
  tsql: [],
  summary: [
    "Skrip yang berjalan otomatis mencatat kejadiannya dengan <code>logging</code>, bukan <code>print</code>. Level: DEBUG &lt; INFO &lt; WARNING (bawaan) &lt; ERROR &lt; CRITICAL.",
    "<code>logging.basicConfig(level=..., format=..., stream=... atau filename=...)</code> dipanggil sekali, sebelum catatan pertama. Logger per modul: <code>logging.getLogger(__name__)</code>.",
    "Skrip rapi: fungsi kecil, <code>main(argv)</code> yang mengembalikan kode keluar, dan <code>if __name__ == \"__main__\": sys.exit(main(sys.argv[1:]))</code>.",
    "Kode keluar 0 berarti berhasil; angka lain berarti gagal. Penjadwal hanya melihat angka ini.",
    "<code>class</code> mengumpulkan data (atribut, diisi di <code>__init__</code> lewat <code>self</code>) dan metode. Exception buatan sendiri: <code>class NamaError(ValueError):</code>.",
    "<code>re.fullmatch</code> untuk validasi, grup <code>(...)</code> dan <code>m.group(n)</code> untuk mengambil bagian teks. Tulis pola sebagai <code>r\"...\"</code>.",
    "<code>io.StringIO</code> berperilaku seperti berkas di memori: untuk menguji fungsi pembaca berkas dan menangkap keluaran.",
    "pytest menjalankan fungsi <code>test_*</code> di berkas <code>test_*.py</code>. Pakai <code>assert</code>, <code>pytest.raises</code>, <code>@pytest.mark.parametrize</code>, dan fixture <code>tmp_path</code>. Di laptop: <code>py -m pytest</code>.",
  ],
  drills: [
    { id: "py-07-01", kind: "choice", prompt: "Skrip memanggil <code>logging.basicConfig(level=logging.INFO)</code>, lalu <code>logging.debug(\"a\")</code>, <code>logging.info(\"b\")</code>, <code>logging.warning(\"c\")</code>, dan <code>logging.error(\"d\")</code>. Pesan mana yang dicatat?",
      options: ["Hanya a", "a, b, c, dan d", "b, c, dan d", "Hanya c dan d"], answer: 2,
      why: "Level INFO (20) berarti catatan INFO ke atas yang dicatat: INFO, WARNING (30), dan ERROR (40). DEBUG (10) di bawahnya, jadi dibuang. Tanpa <code>level</code>, bawaannya WARNING, dan hanya c dan d yang dicatat.",
      hint: "Urutkan levelnya dari angka terkecil." },
    { id: "py-07-02", kind: "choice", prompt: "Berkas <code>muat_harga.py</code> diakhiri <code>if __name__ == \"__main__\": main()</code>. Berkas tes menulis <code>from muat_harga import baca_harga</code>. Apa yang terjadi saat berkas tes di-import?",
      options: ["main() ikut dijalankan, karena seluruh berkas dibaca", "main() tidak dijalankan, karena saat di-import __name__ berisi \"muat_harga\", bukan \"__main__\"", "Error, karena berkas yang punya main() tidak bisa di-import", "baca_harga tidak bisa dipakai sebelum main() dijalankan"], answer: 1,
      why: "Python mengisi <code>__name__</code> dengan \"__main__\" hanya untuk berkas yang dijalankan langsung. Saat di-import, isinya nama modul, jadi syaratnya salah dan <code>main()</code> tidak dipanggil. Fungsi-fungsinya tetap terdefinisi dan bisa dipakai tes.",
      hint: "Apa isi <code>__name__</code> sebuah modul yang di-import?" },
    { id: "py-07-03", kind: "choice", prompt: "Penjadwal menjalankan <code>py muat_harian.py</code> setiap malam. Di dalam skrip, semua error ditangkap dengan <code>except Exception as e: print(\"gagal:\", e)</code>, lalu skrip selesai normal. Semalam berkas sumber tidak ada. Apa yang dicatat penjadwal?",
      options: ["Gagal, karena pesan \"gagal\" tercetak", "Berhasil, karena skrip selesai normal dengan kode keluar 0", "Gagal, karena Python selalu mengembalikan kode 1 kalau ada exception", "Tidak tercatat apa pun"], answer: 1,
      why: "Penjadwal tidak membaca teks keluaran, hanya kode keluar. Exception yang sudah ditangkap tidak mengubah kode keluar, jadi skrip selesai dengan 0. Perbaikannya: catat errornya dengan <code>logger.exception</code> atau <code>logger.error</code>, lalu kembalikan kode bukan 0 dari <code>main</code> dan akhiri dengan <code>sys.exit(main(...))</code>.",
      hint: "Ingat bab Terminal: apa satu-satunya hal yang dilihat penjadwal?" },
    { id: "py-07-04", kind: "py", prompt: "Atur logging dengan <code>basicConfig</code>: level INFO, tujuan <code>sys.stdout</code>, format <code>%(levelname)s:%(message)s</code>. Baca <code>/data/app/orders.csv</code>, lalu catat dua pesan: INFO <code>pesanan dibaca: N</code> (jumlah semua pesanan) dan WARNING <code>pesanan dibatalkan: N</code> (status <code>cancelled</code>). Keluaran yang diharapkan dua baris, misalnya <code>INFO:pesanan dibaca: 100</code>. Jangan memakai <code>print</code>.",
      start: `import csv
import logging
import sys

logging.basicConfig()

total = 0
batal = 0
with open("/data/app/orders.csv", encoding="utf-8", newline="") as f:
    for baris in csv.DictReader(f):
        total = total + 1
        if baris["status"] == "cancelled":
            batal = batal + 1

logging.info("pesanan dibaca: %d", total)
logging.warning("pesanan dibatalkan: %d", batal)`,
      solution: `import csv
import logging
import sys

logging.basicConfig(level=logging.INFO, stream=sys.stdout, format="%(levelname)s:%(message)s")

total = 0
batal = 0
with open("/data/app/orders.csv", encoding="utf-8", newline="") as f:
    for baris in csv.DictReader(f):
        total = total + 1
        if baris["status"] == "cancelled":
            batal = batal + 1

logging.info("pesanan dibaca: %d", total)
logging.warning("pesanan dibatalkan: %d", batal)`,
      why: "Kode awal tidak mengatur level (INFO dibuang) dan tujuan (log ditulis ke stderr, yang tidak ditampilkan Dojo). Hasilnya <code>INFO:pesanan dibaca: 12007</code> dan <code>WARNING:pesanan dibatalkan: 747</code>.",
      hint: "Isi tiga argumen bernama di <code>basicConfig</code>: <code>level</code>, <code>stream</code>, <code>format</code>." },
    { id: "py-07-05", kind: "py", prompt: "Kode di bawah seharusnya mencatat ketiga pesan ke <code>/kerja/muat.log</code>, tetapi berkasnya hanya berisi satu baris. Perbaiki tanpa mengubah ketiga baris pencatatan. Kode pemeriksa akan mencetak isi berkas log.",
      start: `import logging

logging.basicConfig(filename="/kerja/muat.log", encoding="utf-8", format="%(levelname)s %(message)s")

logging.info("mulai membaca berkas pemasok")
logging.warning("baris 2 tanpa harga, dilewati")
logging.info("selesai: 60 baris dimuat")`,
      solution: `import logging

logging.basicConfig(filename="/kerja/muat.log", encoding="utf-8", format="%(levelname)s %(message)s", level=logging.INFO)

logging.info("mulai membaca berkas pemasok")
logging.warning("baris 2 tanpa harga, dilewati")
logging.info("selesai: 60 baris dimuat")`,
      check: `with open("/kerja/muat.log", encoding="utf-8") as f:
    print(f.read().strip())`,
      why: "Tanpa <code>level</code>, logger utama memakai WARNING, jadi kedua pesan INFO dibuang dan hanya baris WARNING yang tersimpan. Tambahkan <code>level=logging.INFO</code>. Angkanya sesuai berkas pemasok: dari 61 baris, hanya baris 2 yang harganya kosong.",
      hint: "Level bawaan logging adalah WARNING." },
    { id: "py-07-06", kind: "py", prompt: "Tulis fungsi <code>main(argv)</code>. <code>argv</code> adalah list argumen tanpa nama skrip. Aturannya: (1) kalau jumlah argumen bukan 1, catat ERROR <code>pemakaian: hitung_pesanan.py YYYY-MM-DD</code> lalu kembalikan 2; (2) kalau argumennya tidak cocok seluruhnya dengan pola <code>[0-9]{4}-[0-9]{2}-[0-9]{2}</code>, catat ERROR <code>tanggal tidak valid: </code> diikuti argumennya, lalu kembalikan 2; (3) selain itu, hitung pesanan di <code>/data/app/orders.csv</code> yang <code>order_ts</code>-nya diawali tanggal itu, catat INFO <code>pesanan TANGGAL: N</code>, lalu kembalikan 0. Pengaturan logging sudah ada. Jangan menulis blok <code>if __name__</code> di soal ini: kode pemeriksa akan memanggil <code>main</code> dengan beberapa argumen dan mencetak kode keluarnya.",
      start: `import csv
import logging
import re
import sys

logging.basicConfig(level=logging.INFO, stream=sys.stdout, format="%(levelname)s %(message)s")
logger = logging.getLogger(__name__)

def main(argv):
    return 0
`,
      solution: `import csv
import logging
import re
import sys

logging.basicConfig(level=logging.INFO, stream=sys.stdout, format="%(levelname)s %(message)s")
logger = logging.getLogger(__name__)

def hitung_pesanan(tanggal):
    with open("/data/app/orders.csv", encoding="utf-8", newline="") as f:
        return len([o for o in csv.DictReader(f) if o["order_ts"].startswith(tanggal)])

def main(argv):
    if len(argv) != 1:
        logger.error("pemakaian: hitung_pesanan.py YYYY-MM-DD")
        return 2
    tanggal = argv[0]
    if re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", tanggal) is None:
        logger.error("tanggal tidak valid: %s", tanggal)
        return 2
    logger.info("pesanan %s: %d", tanggal, hitung_pesanan(tanggal))
    return 0
`,
      check: `for argumen in [["2025-10-31"], [], ["31/10/2025"], ["2025-10-30"]]:
    print("kode keluar:", main(argumen))`,
      why: "Salah pakai argumen memberi kode 2, sesuai kebiasaan program Unix yang disebut dokumentasi <code>sys.exit</code>. Ada 17 pesanan pada 2025-10-31 dan 18 pada 2025-10-30. Di laptop, skrip ini diakhiri <code>if __name__ == \"__main__\": sys.exit(main(sys.argv[1:]))</code>.",
      hint: "Periksa <code>len(argv)</code> dulu, lalu <code>re.fullmatch(pola, argv[0]) is None</code>. Pindahkan hitungan ke fungsi kecil sendiri." },
    { id: "py-07-07", kind: "py", prompt: "Buat class <code>Konfigurasi</code>. <code>__init__(self, folder_data, tanggal)</code> menyimpan <code>folder_data</code> sebagai <code>Path</code> dan <code>tanggal</code> apa adanya. Metode <code>berkas(self, tabel)</code> mengembalikan <code>folder_data / (tabel + \".csv\")</code>. Metode <code>ada(self, tabel)</code> mengembalikan True kalau berkas itu ada. Kode pemeriksa akan membuat dua objek dan mencetak atribut serta hasil metodenya.",
      start: `from pathlib import Path

class Konfigurasi:
    def __init__(self, folder_data, tanggal):
        folder_data = Path(folder_data)
`,
      solution: `from pathlib import Path

class Konfigurasi:
    def __init__(self, folder_data, tanggal):
        self.folder_data = Path(folder_data)
        self.tanggal = tanggal

    def berkas(self, tabel):
        return self.folder_data / (tabel + ".csv")

    def ada(self, tabel):
        return self.berkas(tabel).exists()
`,
      check: `k = Konfigurasi("/data/app", "2025-10-31")
k2 = Konfigurasi("/data/raw", "2025-10-30")
print(k.tanggal, k.berkas("orders"))
print(k.ada("orders"), k.ada("pelanggan"))
print(k2.tanggal, k2.berkas("web_events"), k2.ada("web_events"))`,
      why: "Atribut harus disimpan lewat <code>self</code>; di kode awal, <code>folder_data = ...</code> hanya membuat variabel lokal yang hilang setelah <code>__init__</code> selesai. Metode <code>ada</code> boleh memanggil metode lain lewat <code>self</code>. Tidak ada berkas <code>pelanggan.csv</code>; tabel pelanggan bernama <code>customers</code>.",
      hint: "Tulis <code>self.folder_data = ...</code> dan <code>self.tanggal = ...</code>, lalu dua metode dengan parameter pertama <code>self</code>." },
    { id: "py-07-08", kind: "py", prompt: "Buat exception <code>HargaKosongError</code>, turunan <code>ValueError</code>. Lengkapi <code>baca_harga</code> supaya memunculkan <code>HargaKosongError(\"harga kosong\")</code> kalau teks harganya kosong setelah dirapikan. Lalu baca <code>/data/raw/supplier_price_upload.csv</code>: tangkap HargaKosongError, kumpulkan <code>row_no</code> baris yang kosong, dan hitung baris yang lolos. Cetak dua baris: <code>lolos: N</code> dan <code>kosong: [daftar row_no sebagai int]</code>.",
      start: `import csv

def baca_harga(teks):
    t = teks.replace("Rp", "").strip().removesuffix(",00")
    return int(t.replace(".", "").replace(",", ""))

lolos = 0
kosong = []
with open("/data/raw/supplier_price_upload.csv", encoding="utf-8", newline="") as f:
    for b in csv.DictReader(f):
        baca_harga(b["price_text"])
        lolos = lolos + 1
print("lolos:", lolos)
print("kosong:", kosong)`,
      solution: `import csv

class HargaKosongError(ValueError):
    """Sel harga di berkas pemasok kosong."""

def baca_harga(teks):
    t = teks.replace("Rp", "").strip().removesuffix(",00")
    if t == "":
        raise HargaKosongError("harga kosong")
    return int(t.replace(".", "").replace(",", ""))

lolos = 0
kosong = []
with open("/data/raw/supplier_price_upload.csv", encoding="utf-8", newline="") as f:
    for b in csv.DictReader(f):
        try:
            baca_harga(b["price_text"])
            lolos = lolos + 1
        except HargaKosongError:
            kosong.append(int(b["row_no"]))
print("lolos:", lolos)
print("kosong:", kosong)`,
      check: `print(isinstance(HargaKosongError("x"), ValueError))`,
      why: "Kode awal berhenti di baris 2 dengan ValueError dari <code>int(\"\")</code>, pesan yang tidak menjelaskan apa-apa. Dengan exception sendiri, pemanggil bisa melewati baris kosong secara sengaja. Hasilnya <code>lolos: 60</code> dan <code>kosong: [2]</code>: dari 61 baris, hanya baris 2 yang harganya kosong.",
      hint: "<code>class HargaKosongError(ValueError):</code> cukup berisi docstring. Bungkus pemanggilan <code>baca_harga</code> dengan try/except." },
    { id: "py-07-09", kind: "py", prompt: "Kolom <code>effective_date_text</code> di <code>/data/raw/supplier_price_upload.csv</code> berisi tanggal DD/MM/YYYY atau YYYY-MM-DD. Dengan <code>re.fullmatch</code> dan grup, hitung baris per format, lalu ubah semua tanggal ke YYYY-MM-DD. Cetak tiga baris: <code>dd/mm/yyyy: N</code>, <code>yyyy-mm-dd: N</code>, lalu lima tanggal hasil ubahan dari 5 baris pertama berkas, dipisah spasi.",
      start: `import csv
import re

dmy = 0
ymd = 0
hasil = []
with open("/data/raw/supplier_price_upload.csv", encoding="utf-8", newline="") as f:
    for b in csv.DictReader(f):
        hasil.append(b["effective_date_text"])
print("dd/mm/yyyy:", dmy)
print("yyyy-mm-dd:", ymd)
print(" ".join(hasil[:5]))`,
      solution: `import csv
import re

POLA_DMY = re.compile(r"([0-9]{2})/([0-9]{2})/([0-9]{4})")
POLA_YMD = re.compile(r"[0-9]{4}-[0-9]{2}-[0-9]{2}")

dmy = 0
ymd = 0
hasil = []
with open("/data/raw/supplier_price_upload.csv", encoding="utf-8", newline="") as f:
    for b in csv.DictReader(f):
        teks = b["effective_date_text"]
        m = POLA_DMY.fullmatch(teks)
        if m:
            dmy = dmy + 1
            teks = m.group(3) + "-" + m.group(2) + "-" + m.group(1)
        elif POLA_YMD.fullmatch(teks):
            ymd = ymd + 1
        hasil.append(teks)
print("dd/mm/yyyy:", dmy)
print("yyyy-mm-dd:", ymd)
print(" ".join(hasil[:5]))`,
      why: "Grup 1, 2, dan 3 menangkap hari, bulan, dan tahun, lalu disusun ulang. Ada 27 baris DD/MM/YYYY dan 34 baris YYYY-MM-DD (total 61, tidak ada bentuk lain), sama dengan <code>select count(*) from raw.supplier_price_upload where effective_date_text ~ '^[0-9]{2}/[0-9]{2}/[0-9]{4}$'</code>. Lima tanggal pertama: 2025-09-29 2025-09-16 2025-09-02 2025-09-05 2025-09-01.",
      hint: "Buat pola <code>([0-9]{2})/([0-9]{2})/([0-9]{4})</code>. Kalau cocok, susun <code>m.group(3) + \"-\" + m.group(2) + \"-\" + m.group(1)</code>." },
    { id: "py-07-10", kind: "number", prompt: "Di <code>/data/raw/web_events.csv</code>, berapa aktivitas yang kolom <code>page</code>-nya cocok seluruhnya dengan pola <code>/produk/TK-[0-9]{5}</code>?",
      answerPy: `import csv
import re

pola = re.compile(r"/produk/TK-[0-9]{5}")
jumlah = 0
with open("/data/raw/web_events.csv", encoding="utf-8", newline="") as f:
    for e in csv.DictReader(f):
        if pola.fullmatch(e["page"]):
            jumlah = jumlah + 1
print(jumlah)`,
      why: "Ada 11.372 aktivitas di halaman produk, semuanya ber-<code>event_type</code> view. Hasilnya sama dengan <code>select count(*) from raw.web_events where page ~ '^/produk/TK-[0-9]{5}$'</code>. Di PostgreSQL, <code>^</code> dan <code>$</code> menandai awal dan akhir teks, sama dengan efek <code>fullmatch</code>.",
      hint: "<code>re.compile</code> polanya sekali, lalu hitung baris yang <code>fullmatch</code>-nya bukan None." },
    { id: "py-07-11", kind: "py", prompt: "Ubah <code>hitung_per_status</code> supaya menerima <b>objek berkas</b> <code>f</code> (bukan membuka berkas sendiri), lalu mengembalikan dict <code>{status: jumlah}</code>. Kode pemeriksa akan memanggilnya dengan <code>io.StringIO</code> berisi teks CSV kecil, lalu dengan berkas <code>/data/app/orders.csv</code>.",
      start: `import csv
import io

def hitung_per_status(f):
    jumlah = {}
    with open("/data/app/orders.csv", encoding="utf-8", newline="") as berkas:
        for baris in csv.DictReader(berkas):
            jumlah[baris["status"]] = jumlah.get(baris["status"], 0) + 1
    return jumlah
`,
      solution: `import csv
import io

def hitung_per_status(f):
    jumlah = {}
    for baris in csv.DictReader(f):
        jumlah[baris["status"]] = jumlah.get(baris["status"], 0) + 1
    return jumlah
`,
      check: `print(hitung_per_status(io.StringIO("order_id,status\\n1,completed\\n2,cancelled\\n3,completed\\n")))
with open("/data/app/orders.csv", encoding="utf-8", newline="") as f:
    print(sorted(hitung_per_status(f).items()))`,
      why: "Fungsi yang menerima objek berkas bisa diuji dengan teks contoh di memori, tanpa membuat berkas dan tanpa bergantung pada data besar. Kode awal mengabaikan <code>f</code>, sehingga hasil untuk teks contoh salah. Untuk berkas sungguhan: cancelled 747, completed 10879, processing 13, returned 319, shipped 49.",
      hint: "Buang <code>with open(...)</code> dan berikan <code>f</code> langsung ke <code>csv.DictReader</code>." },
    { id: "py-07-12", kind: "py", prompt: "Modul <code>/kerja/harga.py</code> (sudah disiapkan) berisi <code>bersihkan_sku</code> seperti di contoh pytest. Tulis <code>/kerja/test_harga.py</code> berisi tepat tiga tes yang lulus: <code>\" tk-10931\"</code> menjadi <code>\"TK-10931\"</code>, <code>\"TK10812 \"</code> menjadi <code>\"TK-10812\"</code>, dan <code>\"TK-10553\"</code> tetap <code>\"TK-10553\"</code>. Bagian yang menjalankan pytest sudah ada dan mencetak <code>kode keluar: N</code> dan <code>lulus: N</code>.",
      setup: `from pathlib import Path
Path("/kerja/harga.py").write_text('''
import re

POLA_SKU = re.compile(r"TK-?([0-9]{5})", re.IGNORECASE)

def bersihkan_sku(teks):
    m = POLA_SKU.fullmatch(teks.strip())
    if m is None:
        raise ValueError("SKU tidak dikenali: " + teks)
    return "TK-" + m.group(1)
''', encoding="utf-8")`,
      start: `import io
import re
import sys
from pathlib import Path

import pytest

Path("/kerja/test_harga.py").write_text('''
from harga import bersihkan_sku

def test_huruf_kecil():
    assert bersihkan_sku(" tk-10931") == "tk-10931"
''', encoding="utf-8")

buf = io.StringIO()
lama = sys.stdout
sys.stdout = buf
try:
    kode = pytest.main(["-q", "-p", "no:cacheprovider", "/kerja/test_harga.py"])
finally:
    sys.stdout = lama
m = re.search(r"([0-9]+) passed", buf.getvalue())
print("kode keluar:", kode)
print("lulus:", m.group(1) if m else 0)`,
      solution: `import io
import re
import sys
from pathlib import Path

import pytest

Path("/kerja/test_harga.py").write_text('''
from harga import bersihkan_sku

def test_huruf_kecil():
    assert bersihkan_sku(" tk-10931") == "TK-10931"

def test_tanpa_minus():
    assert bersihkan_sku("TK10812 ") == "TK-10812"

def test_sudah_rapi():
    assert bersihkan_sku("TK-10553") == "TK-10553"
''', encoding="utf-8")

buf = io.StringIO()
lama = sys.stdout
sys.stdout = buf
try:
    kode = pytest.main(["-q", "-p", "no:cacheprovider", "/kerja/test_harga.py"])
finally:
    sys.stdout = lama
m = re.search(r"([0-9]+) passed", buf.getvalue())
print("kode keluar:", kode)
print("lulus:", m.group(1) if m else 0)`,
      why: "Tes di kode awal mengharapkan huruf kecil, padahal fungsi mengubahnya ke huruf besar, jadi tesnya gagal (kode 1). Setiap tes adalah fungsi bernama <code>test_...</code> berisi satu <code>assert</code>. Tiga tes lulus memberi kode keluar 0. Kalau mau melihat laporan lengkapnya, cetak <code>buf.getvalue()</code>.",
      hint: "Perbaiki harapan tes pertama, lalu tambahkan dua fungsi <code>test_</code> lagi di dalam teks berkas tes." },
    { id: "py-07-13", kind: "py", level: "wawancara", prompt: "Pertanyaan wawancara: \"Laporan harga pemasok kemarin menunjukkan satu produk seharga Rp 14 juta, padahal biasanya Rp 141 ribu. Bagaimana kamu mencari dan mencegah bug seperti ini?\" Berkas tes <code>/kerja/test_pemasok.py</code> (sudah disiapkan) menguji <code>bersihkan_harga</code> dengan lima bentuk harga dari berkas pemasok. Kode awal menulis modul <code>/kerja/pemasok.py</code> yang punya bug, lalu menjalankan pytest. Perbaiki fungsi di teks modul itu sampai semua tes lulus.",
      setup: `from pathlib import Path
Path("/kerja/test_pemasok.py").write_text('''
import pytest
from pemasok import bersihkan_harga

@pytest.mark.parametrize("masukan,harapan", [
    ("Rp 63.900", 63900),
    ("229.900", 229900),
    ("34,900", 34900),
    ("Rp141.900,00", 141900),
    ("192900", 192900),
])
def test_bentuk_harga(masukan, harapan):
    assert bersihkan_harga(masukan) == harapan
''', encoding="utf-8")`,
      start: `import io
import re
import sys
from pathlib import Path

import pytest

Path("/kerja/pemasok.py").write_text('''
import re

def bersihkan_harga(teks):
    return int(re.sub(r"[^0-9]", "", teks))
''', encoding="utf-8")

buf = io.StringIO()
lama = sys.stdout
sys.stdout = buf
try:
    kode = pytest.main(["-q", "-p", "no:cacheprovider", "/kerja/test_pemasok.py"])
finally:
    sys.stdout = lama
m = re.search(r"([0-9]+) passed", buf.getvalue())
print("kode keluar:", kode)
print("lulus:", m.group(1) if m else 0)`,
      solution: `import io
import re
import sys
from pathlib import Path

import pytest

Path("/kerja/pemasok.py").write_text('''
import re

def bersihkan_harga(teks):
    t = teks.strip().removesuffix(",00")
    return int(re.sub(r"[^0-9]", "", t))
''', encoding="utf-8")

buf = io.StringIO()
lama = sys.stdout
sys.stdout = buf
try:
    kode = pytest.main(["-q", "-p", "no:cacheprovider", "/kerja/test_pemasok.py"])
finally:
    sys.stdout = lama
m = re.search(r"([0-9]+) passed", buf.getvalue())
print("kode keluar:", kode)
print("lulus:", m.group(1) if m else 0)`,
      why: "Kode awal memberi 1 gagal dan 4 lulus: <code>Rp141.900,00</code> menjadi 14190000 karena dua angka nol sen ikut terbawa. Buang <code>,00</code> dulu, baru buang karakter bukan angka. Jawaban wawancara yang baik: ambil contoh nilai yang salah dari data asli, jadikan tes yang gagal, perbaiki fungsinya sampai tes lulus, lalu simpan tes itu supaya bug yang sama tidak kembali tanpa ketahuan. Tambahkan juga pemeriksaan rentang di pipeline, misalnya mencatat WARNING kalau harga jauh dari <code>list_price</code>.",
      hint: "Cetak <code>buf.getvalue()</code> untuk melihat kasus mana yang gagal dan nilainya. Ingat <code>.removesuffix(\",00\")</code> dari bab berkas." },
    { id: "py-07-14", kind: "py", prompt: "Modul <code>/kerja/harga.py</code> (sudah disiapkan) berisi <code>HargaKosongError</code> dan <code>baca_harga</code> seperti di contoh. Tulis <code>/kerja/test_harga.py</code> berisi dua tes: <code>test_angka</code> memastikan <code>baca_harga(\"Rp 63.900\")</code> bernilai 63900, dan <code>test_kosong</code> memakai <code>pytest.raises(HargaKosongError)</code> untuk memastikan <code>baca_harga(\"\")</code> memunculkan exception itu. Bagian yang menjalankan pytest sudah ada.",
      setup: `from pathlib import Path
Path("/kerja/harga.py").write_text('''
class HargaKosongError(ValueError):
    """Sel harga kosong."""

def baca_harga(teks):
    t = teks.replace("Rp", "").strip().removesuffix(",00")
    if t == "":
        raise HargaKosongError("harga kosong")
    return int(t.replace(".", "").replace(",", ""))
''', encoding="utf-8")`,
      start: `import io
import re
import sys
from pathlib import Path

import pytest

Path("/kerja/test_harga.py").write_text('''
from harga import HargaKosongError, baca_harga

def test_angka():
    assert baca_harga("Rp 63.900") == 63900

def test_kosong():
    assert baca_harga("") == 0
''', encoding="utf-8")

buf = io.StringIO()
lama = sys.stdout
sys.stdout = buf
try:
    kode = pytest.main(["-q", "-p", "no:cacheprovider", "/kerja/test_harga.py"])
finally:
    sys.stdout = lama
m = re.search(r"([0-9]+) passed", buf.getvalue())
print("kode keluar:", kode)
print("lulus:", m.group(1) if m else 0)`,
      solution: `import io
import re
import sys
from pathlib import Path

import pytest

Path("/kerja/test_harga.py").write_text('''
import pytest
from harga import HargaKosongError, baca_harga

def test_angka():
    assert baca_harga("Rp 63.900") == 63900

def test_kosong():
    with pytest.raises(HargaKosongError):
        baca_harga("")
''', encoding="utf-8")

buf = io.StringIO()
lama = sys.stdout
sys.stdout = buf
try:
    kode = pytest.main(["-q", "-p", "no:cacheprovider", "/kerja/test_harga.py"])
finally:
    sys.stdout = lama
m = re.search(r"([0-9]+) passed", buf.getvalue())
print("kode keluar:", kode)
print("lulus:", m.group(1) if m else 0)`,
      why: "Di kode awal, <code>baca_harga(\"\")</code> memunculkan HargaKosongError di dalam tes, sehingga tes gagal (kode 1, lulus 1). <code>with pytest.raises(...)</code> mengubahnya: tes lulus justru kalau exception itu muncul, dan gagal kalau tidak muncul. Berkas tes perlu <code>import pytest</code> sendiri.",
      hint: "Tulis <code>with pytest.raises(HargaKosongError):</code> lalu panggil <code>baca_harga(\"\")</code> di dalam bloknya." },
    { id: "py-07-15", kind: "paste", prompt: "Pasang pytest di laptopmu, lalu tampilkan versinya. Tempel keluaran perintah terakhir.",
      command: `py -m pip install pytest
py -m pytest --version`,
      expect: String.raw`^\s*pytest \d+\.\d+`,
      sampleOutput: "pytest 9.0.2",
      why: "Keluaran <code>pytest</code> diikuti nomor versi berarti pytest terpasang untuk Python yang dipanggil <code>py</code>. Versi di laptopmu boleh lebih baru dari versi di Dojo.",
      hint: "Kalau muncul pesan <code>No module named pytest</code>, perintah pertama belum berhasil. Baca pesan errornya, lalu jalankan lagi." },
    { id: "py-07-16", kind: "paste", prompt: "Buat folder <code>latihan-pytest</code> di folder pengguna, simpan <code>rapikan.py</code> dan <code>test_rapikan.py</code> dari bagian \"pytest di laptop\" ke sana, lalu jalankan tes. Tempel seluruh keluarannya.",
      command: `cd $HOME\\latihan-pytest
py -m pytest -q
$LASTEXITCODE`,
      expect: String.raw`^\s*4 passed\b[\s\S]*^\s*0\s*$`,
      sampleOutput: `....                                                                     [100%]
4 passed in 0.02s
0`,
      why: "Empat titik berarti empat tes lulus: tiga dari parametrize dan satu untuk SKU rusak. Kode keluar 0 berarti semua tes terkumpul dan lulus.",
      hint: "Kalau muncul <code>no tests ran</code> dan kode 5, pytest tidak menemukan berkas tes. Pastikan nama berkasnya <code>test_rapikan.py</code> dan kamu berada di folder yang benar." },
    { id: "py-07-17", kind: "paste", prompt: "Simpan <code>hitung_baris.py</code> dari bagian sys.argv ke sebuah folder, lalu jalankan dengan tiga cara di bawah dari folder itu. Tempel seluruh keluarannya.",
      command: `py hitung_baris.py hitung_baris.py
$LASTEXITCODE
py hitung_baris.py tidak_ada.csv
$LASTEXITCODE
py hitung_baris.py
$LASTEXITCODE`,
      expect: String.raw`^INFO hitung_baris\.py: \d+ baris\s*$[\s\S]*^0\s*$[\s\S]*^ERROR berkas tidak ada: tidak_ada\.csv\s*$[\s\S]*^1\s*$[\s\S]*^ERROR pemakaian:.*$[\s\S]*^2\s*$`,
      sampleOutput: `INFO hitung_baris.py: 28 baris
0
ERROR berkas tidak ada: tidak_ada.csv
1
ERROR pemakaian: py hitung_baris.py NAMA_BERKAS
2`,
      why: "Satu skrip memberi tiga kode keluar: 0 berhasil, 1 berkas tidak ada, dan 2 salah pemakaian. Penjadwal yang menjalankan skrip ini bisa membedakan berhasil dan gagal dari angka itu saja, tanpa membaca log.",
      hint: "Kalau <code>$LASTEXITCODE</code> selalu 0, periksa baris terakhir skrip: harus <code>sys.exit(main(sys.argv[1:]))</code>, bukan <code>main(sys.argv[1:])</code> saja." },
    { id: "py-07-18", kind: "explain", prompt: "Skrip harian yang memuat harga pemasok akan dijalankan penjadwal setiap malam. Jelaskan dengan kalimatmu sendiri apa saja yang sebaiknya dicatat di log (beserta levelnya), di mana lognya disimpan, dan kenapa skrip harus mengembalikan kode keluar yang benar.",
      model: "Saya mencatat dengan logging, bukan print, ke berkas log dengan format yang memuat waktu, level, dan nama logger, supaya besok pagi bisa dibaca dan diurutkan. INFO untuk langkah normal: berkas apa yang dibaca, berapa baris dibaca, berapa yang dimuat. WARNING untuk hal tak terduga yang tidak menghentikan proses, misalnya baris 2 tanpa harga dilewati, beserta nomor barisnya. ERROR, lewat logger.exception di dalam except, untuk kegagalan seperti berkas sumber tidak ada, supaya traceback-nya ikut tersimpan. DEBUG hanya dinyalakan saat mencari masalah. Penjadwal tidak membaca log, hanya kode keluar. Jadi main mengembalikan 0 kalau berhasil dan angka lain kalau gagal, lalu skrip diakhiri sys.exit(main(...)), supaya penjadwal bisa memberi peringatan saat tugas gagal.",
      hint: "Bayangkan kamu membuka log besok pagi karena angka laporan salah. Informasi apa yang kamu butuhkan, dan apa yang dilihat penjadwal?" },
  ],
};
