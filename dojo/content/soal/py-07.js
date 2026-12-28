// Soal bab py-07. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
    { id: "py-07-01", kind: "choice", prompt: "Skrip memanggil <code>logging.basicConfig(level=logging.INFO)</code>, lalu <code>logging.debug(\"a\")</code>, <code>logging.info(\"b\")</code>, <code>logging.warning(\"c\")</code>, dan <code>logging.error(\"d\")</code>. Pesan mana yang dicatat?",
      options: ["Hanya a", "a, b, c, dan d", "b, c, dan d", "Hanya c dan d"], answer: 2,
      why: "Level INFO (20) berarti catatan INFO ke atas yang dicatat: INFO, WARNING (30), dan ERROR (40). DEBUG (10) di bawahnya, jadi dibuang. Tanpa <code>level</code>, bawaannya WARNING, dan hanya c dan d yang dicatat.",
      hint: "Urutkan levelnya dari angka terkecil." },
    { id: "py-07-02", kind: "choice", prompt: "Berkas <code>muat_harga.py</code> diakhiri <code>if __name__ == \"__main__\": main()</code>. Berkas tes menulis <code>from muat_harga import baca_harga</code>. Apa yang terjadi saat berkas tes di-import?",
      options: ["main() ikut dijalankan, karena seluruh berkas dibaca", "main() tidak dijalankan, karena __name__ berisi nama modul", "Error, karena berkas yang punya main() tidak bisa di-import", "baca_harga tidak bisa dipakai sebelum main() dijalankan"], answer: 1,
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
    { id: "py-07-16", kind: "paste", prompt: "Buat folder <code>latihan-pytest</code> di folder pengguna, simpan <code>rapikan.py</code> dan <code>test_rapikan.py</code> dari bagian terakhir bab ini ke sana, lalu jalankan tes. Tempel seluruh keluarannya.",
      command: `cd $HOME\\latihan-pytest
py -m pytest -q
$LASTEXITCODE`,
      expect: String.raw`^\s*4 passed\b[\s\S]*^\s*0\s*$`,
      sampleOutput: `....                                                                     [100%]
4 passed in 0.02s
0`,
      why: "Empat titik berarti empat tes lulus: tiga dari parametrize dan satu untuk SKU rusak. Kode keluar 0 berarti semua tes terkumpul dan lulus.",
      hint: "Kalau muncul <code>no tests ran</code> dan kode 5, pytest tidak menemukan berkas tes. Pastikan nama berkasnya <code>test_rapikan.py</code> dan kamu berada di folder yang benar." },
    { id: "py-07-17", kind: "paste", prompt: "Simpan <code>hitung_baris.py</code> dari bagian tentang kode keluar ke sebuah folder, lalu jalankan dengan tiga cara di bawah dari folder itu. Tempel seluruh keluarannya.",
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
    { id: "py-07-19", kind: "choice", prompt: "Kenapa <code>logging.info(\"dimuat %d\", n)</code> lebih disukai daripada <code>logging.info(f\"dimuat {n}\")</code>?", options: ["Teks baru dirakit kalau catatannya dipakai", "f-string tidak boleh dipakai di dalam logging", "%d membuat angkanya tersimpan di berkas", "Level INFO hanya menerima tanda persen"], answer: 0, why: "Dengan argumen terpisah, penggabungan teks ditunda sampai catatan lolos saringan level. f-string tetap bisa jalan, tetapi selalu dirakit.", hint: "Pikirkan catatan DEBUG yang jumlahnya ribuan." },
    { id: "py-07-20", kind: "py", prompt: "Logger <code>muat</code> sudah punya handler ke layar, tetapi pesan INFO tidak muncul. Perbaiki dengan satu baris supaya tercetak <code>INFO baris dimuat: 5</code>.", start: `import logging
import sys

logger = logging.getLogger("muat")
h = logging.StreamHandler(sys.stdout)
h.setFormatter(logging.Formatter("%(levelname)s %(message)s"))
logger.addHandler(h)

logger.info("baris dimuat: %d", 5)
`, solution: `import logging
import sys

logger = logging.getLogger("muat")
logger.setLevel(logging.INFO)
h = logging.StreamHandler(sys.stdout)
h.setFormatter(logging.Formatter("%(levelname)s %(message)s"))
logger.addHandler(h)

logger.info("baris dimuat: %d", 5)`, why: "Logger tanpa level mengikuti logger utama (WARNING), jadi INFO dibuang sebelum sampai ke handler.", hint: "Yang disaring lebih dulu adalah level logger." },
    { id: "py-07-21", kind: "py", prompt: "Lengkapi <code>baca</code> supaya error <code>int()</code> dibungkus menjadi <code>BarisRusakError(\"rusak\")</code> dengan error asli sebagai penyebab. Cetak <code>type(e.__cause__).__name__</code>: <code>ValueError</code>.", start: "class BarisRusakError(Exception):\n    \"\"\"Baris tidak terbaca.\"\"\"\n\ndef baca(teks):\n    return int(teks)\n\ntry:\n    baca(\"12x\")\nexcept BarisRusakError as e:\n    print(type(e.__cause__).__name__)\n", solution: `class BarisRusakError(Exception):
    """Baris tidak terbaca."""

def baca(teks):
    try:
        return int(teks)
    except ValueError as e:
        raise BarisRusakError("rusak") from e

try:
    baca("12x")
except BarisRusakError as e:
    print(type(e.__cause__).__name__)`, why: "<code>from e</code> mengisi <code>__cause__</code>, sehingga penyebab aslinya tetap terbaca.", hint: "<code>try</code>, <code>except ValueError as e</code>, lalu <code>raise ... from e</code>." },
    { id: "py-07-22", kind: "py", prompt: "Dengan grup bernama <code>sku</code> dan <code>fullmatch</code>, cetak <code>TK-10001</code> dari alamat <code>/produk/TK-10001</code>.", start: "import re\n\nalamat = \"/produk/TK-10001\"\n", solution: `import re

alamat = "/produk/TK-10001"
m = re.fullmatch(r"/produk/(?P<sku>TK-[0-9]{5})", alamat)
print(m.group("sku"))`, why: "<code>(?P&lt;sku&gt;...)</code> menamai grup, sehingga isinya diambil dengan nama.", hint: "Grupnya ditulis <code>(?P&lt;sku&gt;...)</code>." },
    { id: "py-07-23", kind: "choice", prompt: "Apa hasil <code>re.search(r\"\\[.*\\]\", \"[a] [b]\").group()</code>?", options: ["[a]", "[a] [b]", "a] [b", "Tidak ada yang cocok"], answer: 1, why: "<code>.*</code> mengambil sebanyak mungkin, sampai kurung tutup terakhir. Dengan <code>.*?</code> hasilnya <code>[a]</code>.", hint: "Pola ini rakus." },
    { id: "py-07-24", kind: "py", prompt: "Tangkap keluaran <code>laporan()</code> ke <code>io.StringIO</code>, lalu cetak jumlah barisnya: <code>2</code>. Kembalikan <code>sys.stdout</code> dengan <code>finally</code>.", start: "import io\nimport sys\n\ndef laporan():\n    print(\"dimuat 5\")\n    print(\"ditolak 1\")\n", solution: `import io
import sys

def laporan():
    print("dimuat 5")
    print("ditolak 1")

buf = io.StringIO()
lama = sys.stdout
sys.stdout = buf
try:
    laporan()
finally:
    sys.stdout = lama
print(len(buf.getvalue().splitlines()))`, why: "Selama <code>sys.stdout</code> diganti, <code>print</code> menulis ke buffer. <code>finally</code> mengembalikannya apa pun yang terjadi.", hint: "Simpan <code>sys.stdout</code> lama dulu." },
    { id: "py-07-25", kind: "choice", prompt: "Kamu hanya ingin menjalankan tes yang namanya memuat kata <code>sku</code>. Mana yang dipakai?", options: ["pytest -x sku", "pytest -k sku", "pytest -v sku", "pytest -q sku"], answer: 1, why: "<code>-k</code> menyaring menurut nama. <code>-x</code> berhenti di kegagalan pertama, <code>-v</code> dan <code>-q</code> hanya mengatur rincian laporan.", hint: "Huruf yang dipakai untuk menyaring nama." },
  ];
