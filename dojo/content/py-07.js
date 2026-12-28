// Bab 7 Python: logging, struktur skrip (main, __name__, sys.argv, sys.exit), class dan exception buatan sendiri,
// re, io.StringIO, dan pytest.
// Kasus: skrip pemuat harga pemasok dari bab fungsi (muat_harga.py) harus jalan sendiri setiap malam.
// Potongan kecilnya baris 1, 2, 3, 8, 11, 12 dari raw.supplier_price_upload (61 baris, hanya baris 2 tanpa harga).
// Catatan sumber: docs/riset/2026-11-27-sumber-py-07.md.
import { drills } from "./soal/py-07.js";

const UPLOAD = `upload = [(1, "Rp 63.900"), (2, ""), (3, "229.900"),
          (8, "34,900"), (11, "Rp141.900,00"), (12, "55.900")]`;

export default {
  id: "py-07",
  part: "python",
  title: "Kode yang rapi: logging, pytest, struktur skrip",
  topik: "logging, main, __name__, sys.argv, sys.exit, class, exception, re, io.StringIO, pytest",
  lead: "Skrip pemuat harga pemasok yang selama ini kamu jalankan sendiri diminta berjalan sendiri setiap malam. Di bab ini kamu membuatnya bisa ditinggal tidur: mencatat apa yang terjadi, melapor berhasil atau gagal, dan punya tes yang memberi tahu kalau aturannya rusak.",
  minutes: 165,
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
    { term: "handler", def: "Penerus catatan log ke satu tujuan, misalnya layar atau berkas. Satu logger bisa punya beberapa handler." },
    { term: "pola rakus", def: "Pola dengan * atau + yang mengambil teks sebanyak mungkin. Tambahkan ? supaya mengambil sesedikit mungkin." },
  ],
  introduces: ["py:import logging","py:import pytest","py:class","py:import io","py:import sys","py:import re"],
  sections: [
    {
      title: "Jam dua pagi, siapa yang membaca layarnya?",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Purchasing team, chat</b><p>Please run the price loader every night. If something goes wrong, we need to know what and when without opening your laptop.</p></blockquote>
<p>Yang menentukan adalah <i>every night</i> (setiap malam) dan <i>know what and when</i> (tahu apa yang terjadi dan kapan). Malam hari skripmu dijalankan <b>penjadwal</b>, program yang menyalakan skrip pada jam tertentu. Tidak ada orang di depan layar, jadi <code>print</code> saja tidak cukup.</p>
<p>Jalan keluarnya <b>logging</b>: mencatat kejadian selama program berjalan ke tempat yang bisa dibaca kemudian. Python membawa modul <code>logging</code> untuk itu. Coba dua catatan dulu:</p>`,
        { lang: "py", code: `import logging
import sys

logging.basicConfig(stream=sys.stdout)

logging.warning("baris 2 tanpa harga, dilewati")
logging.info("5 baris dimuat")
print("selesai")`, tebak: "Berapa baris yang tampil?", note: "Dua baris saja. Catatan <code>info</code> hilang. <code>WARNING:root:</code> di depan adalah format bawaan, berpola <code>LEVEL:nama pencatat:pesan</code>." },
        `<p>Setiap catatan punya <b>level log</b>, yaitu tingkat kepentingan. Dari yang paling ringan:</p>
<div class="tw"><table class="t"><tr><th>Level</th><th>Angka</th><th>Dipakai untuk</th></tr>
<tr><td><code>DEBUG</code></td><td>10</td><td>rincian untuk mencari penyebab masalah</td></tr>
<tr><td><code>INFO</code></td><td>20</td><td>program berjalan sesuai harapan</td></tr>
<tr><td><code>WARNING</code></td><td>30</td><td>ada hal tak terduga, program masih bekerja</td></tr>
<tr><td><code>ERROR</code></td><td>40</td><td>satu tugas gagal dikerjakan</td></tr>
<tr><td><code>CRITICAL</code></td><td>50</td><td>program mungkin tidak bisa lanjut</td></tr></table></div>
<p>Level bawaan adalah WARNING, jadi INFO dibuang. <code>logging.basicConfig</code> mengaturnya: <code>level</code> (level terendah yang dicatat), <code>format</code> (bentuk tiap baris), dan <code>stream</code> (tujuan tulisan). Modul <code>sys</code> memberi akses ke bagian dalam Python, termasuk dua tujuan tulisan: <code>sys.stdout</code> (keluaran standar, tempat <code>print</code> menulis) dan <code>sys.stderr</code> (tempat pesan error). Kalau tujuannya tidak diatur, logging menulis ke <code>stderr</code>. Di Dojo, tulisan ke <code>stderr</code> tampil di kotak terpisah dan tidak ikut dinilai, jadi contoh di bab ini memakai <code>stdout</code>.</p>
<p>Sekarang jalankan dengan level INFO pada enam baris daftar harga pemasok (nomor 1, 2, 3, 8, 11, dan 12 dari 61 baris):</p>`,
        { lang: "py", code: `import logging
import sys

logging.basicConfig(level=logging.INFO, stream=sys.stdout, format="%(levelname)s %(message)s")

${UPLOAD}

dimuat = 0
for row_no, teks in upload:
    logging.debug("memeriksa baris %d", row_no)
    if teks == "":
        logging.warning("baris %d tanpa harga, dilewati", row_no)
    else:
        dimuat = dimuat + 1
logging.info("%d dari %d baris dimuat", dimuat, len(upload))`, note: "Muncul satu WARNING untuk baris 2 dan satu INFO: 5 dari 6 baris dimuat. Enam catatan DEBUG dibuang. Nilai disisipkan dengan gaya <code>%d</code> (bilangan bulat) dan <code>%s</code> (teks), dan teksnya baru dirakit kalau catatannya benar-benar dipakai." },
        `<p>Panggil <code>basicConfig</code> <b>sebelum</b> catatan pertama. <code>logging.info()</code> dan kawan-kawannya memanggil <code>basicConfig()</code> sendiri kalau belum dipanggil, dan panggilanmu sesudahnya tidak berbuat apa-apa, kecuali diberi <code>force=True</code>. Di Dojo pengaturan ini dikembalikan ke awal setiap kali kode dijalankan.</p>`,
      ],
      cek: {
        q: "Kamu menulis <code>logging.info(\"mulai\")</code> di baris pertama, lalu <code>basicConfig(level=logging.INFO, ...)</code> di bawahnya. Semua catatan INFO tetap hilang. Kenapa?",
        opsi: [
          { t: "Panggilan pertama sudah mengatur logger dengan bawaan", benar: true, kenapa: "Pengaturan bawaan terlanjur dipasang dengan level WARNING, jadi <code>basicConfig</code> berikutnya diabaikan." },
          { t: "Level INFO hanya berlaku kalau tujuannya berupa berkas", kenapa: "Level tidak bergantung pada tujuan. Layar dan berkas diperlakukan sama." },
          { t: "Catatan INFO harus ditulis dengan <code>print</code>", kenapa: "<code>print</code> tidak punya level sama sekali, jadi tidak bisa disaring." },
        ],
      },
      latihan: ["py-07-01", "py-07-04"],
    },
    {
      title: "Dua belas ribu pesanan: apa yang layak dicatat?",
      topik: "logging.info, %s dan %d, print vs logging",
      isi: [
        `<p>Skrip malam yang lain membaca seluruh <code>app.orders</code>. Kalau setiap pesanan dicatat di level INFO, log satu malam berisi belasan ribu baris dan yang penting tenggelam. Kebiasaannya: rincian per baris di DEBUG, ringkasan di INFO, hal yang janggal di WARNING.</p>`,
        { lang: "py", code: `import csv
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
    logging.warning("%d pesanan dibatalkan", jumlah["cancelled"])`, note: "12007 pesanan dibaca, 747 di antaranya dibatalkan. Catatan DEBUG sebanyak 12007 buah tidak tampil. Ganti <code>logging.INFO</code> menjadi <code>logging.DEBUG</code> saat mencari penyebab masalah, lalu kembalikan." },
        `<p>Perhatikan cara nilainya disisipkan: <code>logging.info("dibaca %d pesanan", n)</code>, dengan nilai sebagai argumen terpisah, bukan f-string. Teksnya baru dirakit kalau catatan itu lolos saringan level, sehingga catatan yang dibuang hampir tidak memakan waktu.</p>
<div class="tw"><table class="t"><tr><th></th><th><code>print</code></th><th><code>logging</code></th></tr>
<tr><td>Untuk</td><td>menampilkan hasil program</td><td>melaporkan kejadian selama berjalan</td></tr>
<tr><td>Tingkat kepentingan</td><td>tidak ada</td><td>lima level</td></tr>
<tr><td>Mematikan rincian</td><td>menghapus baris kode</td><td>mengubah level</td></tr>
<tr><td>Tujuan dan bentuk</td><td>diatur tiap panggilan</td><td>diatur di satu tempat</td></tr></table></div>`,
      ],
      cek: {
        q: "Skrip memuat 50000 baris. Catatan mana yang paling masuk akal di level INFO?",
        opsi: [
          { t: "Jumlah baris dibaca, dimuat, dan ditolak", benar: true, kenapa: "Satu ringkasan cukup untuk tahu malam itu berjalan wajar." },
          { t: "Isi setiap baris yang sedang dibaca", kenapa: "Itu rincian untuk DEBUG. Di INFO, log menjadi terlalu panjang untuk dibaca." },
          { t: "Traceback untuk setiap baris kosong", kenapa: "Baris kosong yang sudah diperkirakan cukup satu peringatan, tanpa traceback." },
        ],
      },
      latihan: ["py-07-19"],
    },
    {
      title: "Log-nya hilang begitu jendelanya ditutup",
      isi: [
        `<p>Catatan di layar lenyap bersama layarnya. Besok pagi tim pembelian bertanya apa yang terjadi semalam, jadi catatan itu harus tinggal di sebuah berkas, lengkap dengan waktunya.</p>
<p>Beri <code>basicConfig</code> argumen <code>filename</code> dan <code>encoding="utf-8"</code>. Di <code>format</code>, <code>%(asctime)s</code> adalah waktu catatan, <code>%(levelname)s</code> level, <code>%(name)s</code> nama pencatat, dan <code>%(message)s</code> pesan. <code>datefmt</code> mengatur bentuk waktunya dengan kode yang sama dengan <code>time.strftime()</code>, misalnya <code>%Y-%m-%d %H:%M:%S</code>.</p>
<p>Objek yang mencatat disebut <b>logger</b>. Fungsi <code>logging.info()</code> memakai logger utama bernama <code>root</code>. Kebiasaan yang disarankan: setiap berkas kode membuat loggernya sendiri dengan <code>logging.getLogger(__name__)</code>. <code>__name__</code> berisi nama berkas kode itu, sehingga kamu tahu siapa yang mencatat. Nama yang sama selalu memberi logger yang sama.</p>
<p>Kali ini tiga baris pertama, dengan pembersihan yang sengaja terlalu sederhana untuk harga kosong:</p>`,
        { lang: "py", code: `import logging

logging.basicConfig(level=logging.INFO, filename="/kerja/muat_harga.log", encoding="utf-8",
                    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
                    datefmt="%Y-%m-%d %H:%M:%S")
logger = logging.getLogger(__name__)

for row_no, teks in [(1, "Rp 63.900"), (2, ""), (3, "229.900")]:
    try:
        harga = int(teks.replace("Rp", "").replace(".", "").strip())
        logger.info("baris %d: harga %d", row_no, harga)
    except ValueError:
        logger.exception("baris %d: harga tidak bisa dibaca", row_no)

with open("/kerja/muat_harga.log", encoding="utf-8") as f:
    for baris in f:
        if baris.startswith("20"):
            baris = baris[20:]  # buang waktu di awal baris
        print(baris.rstrip())`, note: "Baris 1 dan 3 tercatat INFO. Baris 2 tercatat ERROR, diikuti <b>traceback</b> yang menunjukkan <code>int('')</code> sebagai penyebabnya. Waktunya sengaja dibuang saat dicetak supaya hasil contoh ini tidak berubah-ubah. Di berkasnya, tiap catatan diawali tanggal dan jam." },
        `<p><code>logger.exception("pesan")</code> mencatat dengan level ERROR beserta traceback, dan hanya dipanggil dari dalam <code>except</code>. Di contoh tadi penyebabnya <code>int("")</code>.</p>
<h3>Berkasnya tidak ditimpa</h3>
<p>Mode bawaan berkas log adalah <code>"a"</code>: catatan setiap malam ditambahkan di akhir. <code>filemode="w"</code> membuat setiap run mulai dari berkas kosong. <code>filename</code> dan <code>stream</code> tidak boleh dipakai bersama (<code>ValueError</code>). Kalau mau berkas dan layar sekaligus, berikan daftar <b>handler</b> (penerus catatan ke satu tujuan):</p>
<pre>handlers=[logging.FileHandler("muat_harga.log", encoding="utf-8"),
          logging.StreamHandler(sys.stdout)]</pre>`,
      ],
      cek: {
        q: "Log malam ini sudah ada, tetapi rekanmu ingin juga log tiga malam lalu. Ternyata berkasnya hanya berisi catatan malam terakhir. Apa yang mungkin terjadi?",
        opsi: [
          { t: "Berkas log selalu ditimpa oleh Python", kenapa: "Bawaannya justru menambah di akhir berkas, dengan mode <code>a</code>." },
          { t: "Skripnya memakai <code>filemode=\"w\"</code>", benar: true, kenapa: "Mode <code>w</code> mengosongkan berkas di awal setiap run." },
          { t: "Level INFO membuang catatan lama", kenapa: "Level menyaring catatan saat dibuat, bukan menghapus isi berkas." },
        ],
      },
      latihan: ["py-07-05"],
    },
    {
      title: "Layar cukup ringkas, berkas harus lengkap",
      topik: "getLogger, handler, setLevel, Formatter",
      isi: [
        `<p>Data engineer senior ingin dua hal sekaligus: di layar hanya peringatan, di berkas semuanya. Untuk itu logger diberi dua <b>handler</b>, masing-masing dengan tujuan, level, dan bentuk sendiri.</p>`,
        { lang: "py", code: `import logging
import sys

logger = logging.getLogger("muat_harga")
logger.setLevel(logging.DEBUG)

layar = logging.StreamHandler(sys.stdout)
layar.setLevel(logging.WARNING)
layar.setFormatter(logging.Formatter("%(levelname)s %(message)s"))

berkas = logging.FileHandler("/kerja/muat.log", mode="w", encoding="utf-8")
berkas.setFormatter(logging.Formatter("%(levelname)s %(name)s: %(message)s"))

logger.addHandler(layar)
logger.addHandler(berkas)

logger.debug("memeriksa baris 1")
logger.info("baris 1 dimuat")
logger.warning("baris 2 tanpa harga")

print("--- isi berkas")
print(open("/kerja/muat.log", encoding="utf-8").read())`, note: "Layar hanya menampilkan WARNING. Berkas memuat ketiganya, lengkap dengan nama logger <code>muat_harga</code>." },
        `<p>Ada dua saringan berurutan. <b>Level logger</b> diperiksa lebih dulu: kalau logger dibiarkan tanpa level, ia mengikuti logger utama, yaitu WARNING, dan catatan INFO terbuang sebelum sampai ke handler mana pun. Lalu <b>level handler</b> menyaring lagi untuk tujuan itu saja. Lupa memasang <code>logger.setLevel</code> adalah penyebab umum berkas log yang kosong.</p>
<p>Pasang handler sekali saja, di awal program. Memasangnya dua kali pada logger yang sama membuat setiap catatan tercetak dua kali.</p>`,
      ],
      cek: {
        q: "Handler berkas diberi level DEBUG, tetapi catatan DEBUG tetap tidak masuk berkas. Apa yang paling mungkin terlewat?",
        opsi: [
          { t: "Level logger-nya belum diturunkan ke DEBUG", benar: true, kenapa: "Catatan dibuang di logger sebelum handler sempat melihatnya." },
          { t: "Berkas hanya menerima level WARNING ke atas", kenapa: "Berkas tidak punya aturan sendiri. Level ditentukan logger dan handler." },
          { t: "Formatter harus memuat kata DEBUG", kenapa: "Formatter mengatur bentuk baris, tidak menyaring apa pun." },
        ],
      },
      latihan: ["py-07-20"],
    },
    {
      title: "Rekanmu meng-import satu fungsi, seluruh skrip ikut jalan",
      isi: [
        `<p>Rekanmu ingin memakai pembersih harga dari <code>muat_harga.py</code> di skripnya sendiri. Begitu ia menulis <code>import muat_harga</code>, seluruh pemuatan ikut berjalan. Kode yang ditulis lepas di berkas dijalankan saat di-<code>import</code>.</p>
<p>Obatnya: kumpulkan langkah-langkahnya di fungsi <code>main()</code>, lalu tutup berkas dengan dua baris ini.</p>
<pre>if __name__ == "__main__":
    main()</pre>
<p>Python mengisi <code>__name__</code> dengan <code>"__main__"</code> kalau berkas dijalankan langsung, dan dengan nama modulnya kalau di-<code>import</code>. Jadi <code>main()</code> hanya berjalan saat berkasnya dijalankan.</p>
<p>Contoh di bawah menulis modul kecil ke folder kerja <code>/kerja</code> dengan <code>Path.write_text</code> (menulis seluruh teks ke berkas sekaligus), lalu meng-<code>import</code>-nya.</p>`,
        { lang: "py", code: `from pathlib import Path

Path("/kerja/muat_harga.py").write_text('''
def rapikan_nama(teks):
    return teks.strip().upper()

def main():
    print("memuat harga pemasok...")

print("modul dibaca, __name__ =", __name__)
if __name__ == "__main__":
    main()
''', encoding="utf-8")

import muat_harga

print(muat_harga.rapikan_nama(" pt sumber elektronik"))
print("__name__ di skrip ini:", __name__)`, note: "Saat di-import, <code>__name__</code> modul itu berisi <code>muat_harga</code>, jadi <code>memuat harga pemasok...</code> tidak tercetak. Fungsi <code>rapikan_nama</code> tetap bisa dipakai. Skrip yang sedang kamu jalankan sendiri bernilai <code>__main__</code>. Nama pemasok itu dari baris 2." },
        `<p>Isi blok <code>if</code> itu sesedikit mungkin, dan pekerjaan utamanya di <code>main</code>. Manfaat lainnya: variabel di dalam <code>main</code> tetap lokal. Di dalam <code>main</code> pun, langkah besar tetap dipecah menjadi fungsi kecil, satu tugas per fungsi.</p>`,
      ],
      cek: {
        q: "Berkas <code>muat_harga.py</code> sudah memakai <code>if __name__ == \"__main__\": main()</code>, tetapi di luar <code>if</code> masih ada satu baris yang menghapus tabel sementara. Apa yang terjadi saat berkas itu di-import?",
        opsi: [
          { t: "Baris itu ikut berjalan", benar: true, kenapa: "Yang dilindungi hanya isi blok <code>if</code>. Kode lepas di luarnya tetap dijalankan." },
          { t: "Baris itu dilewati juga", kenapa: "Syarat <code>__name__</code> hanya berlaku untuk baris yang menjorok di bawah <code>if</code>." },
          { t: "Import gagal dengan error", kenapa: "Python mengizinkan kode lepas. Akibatnya diam-diam, bukan error." },
        ],
      },
      latihan: ["py-07-02"],
    },
    {
      title: "Berkasnya tidak ada, tetapi penjadwal bilang berhasil",
      isi: [
        `<p>Suatu malam berkas pemasok belum dikirim. Skripmu menangkap errornya, mencetak "gagal", lalu selesai. Pagi harinya penjadwal menandai tugas itu <b>berhasil</b>. Penjadwal tidak membaca teks. Ia hanya melihat <b>kode keluar</b> yang sudah kamu kenal dari bab Terminal: 0 berhasil, angka lain gagal.</p>
<p><code>sys.exit(kode)</code> menghentikan program dengan kode itu. Nama berkas yang akan dimuat juga lebih baik dikirim dari luar. <code>sys.argv</code> adalah list argumen baris perintah: untuk <code>py muat_harga.py harga.csv</code> isinya <code>["muat_harga.py", "harga.csv"]</code>. Elemen pertama nama skrip, sisanya argumen.</p>
<p>Pola yang disarankan: <code>main</code> mengembalikan kode, lalu <code>sys.exit(main())</code>. Supaya <code>main</code> mudah dicoba, terima argumennya sebagai parameter: <code>sys.exit(main(sys.argv[1:]))</code>. <code>sys.argv[1:]</code> berarti semua argumen kecuali nama skrip. Di Dojo tidak ada baris perintah, jadi argumennya ditulis langsung.</p>`,
        { lang: "py", code: `import logging
import sys
from pathlib import Path

logging.basicConfig(level=logging.INFO, stream=sys.stdout, format="%(levelname)s %(message)s")

def main(argv):
    if len(argv) != 1:
        logging.error("pemakaian: py muat_harga.py NAMA_BERKAS")
        return 2
    if not Path(argv[0]).exists():
        logging.error("berkas tidak ada: %s", argv[0])
        return 1
    logging.info("berkas ditemukan: %s", argv[0])
    return 0

print("sys.argv di Dojo:", sys.argv)
print("tanpa argumen:", main([]))
print("berkas salah:", main(["/data/raw/harga_malam_ini.csv"]))
sys.exit(main(["/data/raw/supplier_price_upload.csv"]))`, note: "Tanpa argumen kodenya 2, berkas yang salah 1, dan berkas yang benar 0, sehingga Dojo melaporkan kode keluar 0. <code>sys.argv</code> di Dojo hanya berisi <code>['']</code>." },
        `<p>0 sampai 127 adalah rentang yang dimengerti sebagian besar sistem. <code>sys.exit()</code> atau <code>sys.exit(None)</code> sama dengan 0. <code>sys.exit("pesan")</code> menulis pesan ke <code>stderr</code> dan keluar dengan 1, jadi kalau <code>main</code> mengembalikan teks, programnya berakhir dengan kode 1. Program di Unix (keluarga sistem yang mencakup Linux) biasanya memakai 2 untuk salah tulis argumen dan 1 untuk error lain. Di balik layar, <code>sys.exit</code> memunculkan exception <code>SystemExit</code>, jadi blok <code>finally</code> tetap dijalankan.</p>
<p>Di laptop, versi kecilnya seperti ini. Simpan sebagai <code>hitung_baris.py</code>:</p>`,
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
    sys.exit(main(sys.argv[1:]))`, note: "<code>basicConfig</code> ada di blok <code>__main__</code>: pengaturan log urusan program yang dijalankan, bukan modul yang di-import. Tanpa <code>stream</code>, log ditulis ke <code>stderr</code>." },
        { lang: "shell", code: `py hitung_baris.py hitung_baris.py
$LASTEXITCODE
py hitung_baris.py tidak_ada.csv
$LASTEXITCODE`, note: "Skrip menghitung baris dirinya sendiri, lalu kode keluarnya 0. Untuk berkas yang tidak ada, log ERROR muncul dan <code>$LASTEXITCODE</code> berisi 1." },
      ],
      cek: {
        q: "Di akhir skrip tertulis <code>main(sys.argv[1:])</code> saja, tanpa <code>sys.exit</code>. <code>main</code> mengembalikan 1 karena berkas tidak ada. Apa yang dilihat penjadwal?",
        opsi: [
          { t: "Kode 1, karena <code>main</code> mengembalikan 1", kenapa: "Nilai kembalian fungsi tidak otomatis menjadi kode keluar program." },
          { t: "Kode 0, seolah semuanya berhasil", benar: true, kenapa: "Skrip selesai normal. Angka 1 itu dibuang karena tidak diteruskan ke <code>sys.exit</code>." },
          { t: "Kode 2, karena argumennya salah", kenapa: "Kode 2 hanya muncul kalau program sendiri memintanya atau cara panggilnya ditolak." },
        ],
      },
      latihan: ["py-07-03", "py-07-17"],
    },
    {
      title: "Harga kosong atau salah ketik: perlakuannya beda",
      isi: [
        `<p>Tim pembelian punya aturan: baris tanpa harga cukup dilewati, tetapi harga yang tidak terbaca, misalnya <code>Rp 12.9OO</code> dengan huruf O (contoh buatan), harus dilaporkan ke pemasok. Keduanya <code>ValueError</code> kalau hanya mengandalkan <code>int()</code>.</p>
<p>Kamu boleh menamai jenis error sendiri. Tulisannya <code>class NamaError(ValueError):</code>, artinya jenis baru yang merupakan turunan <code>ValueError</code>. Isinya cukup docstring, dan namanya biasa diakhiri <code>Error</code>. <code>except</code> menangkap jenis yang disebut beserta semua turunannya.</p>`,
        { lang: "py", code: `class HargaKosongError(ValueError):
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
        print("dilaporkan:", e)

print(isinstance(HargaKosongError("x"), ValueError))`, note: "Teks kosong ditangkap blok pertama. Huruf O membuat <code>int()</code> memunculkan <code>ValueError</code> biasa, yang jatuh ke blok kedua. <code>except</code> diperiksa dari atas, jadi jenis yang lebih khusus ditulis lebih dulu." },
        `<h3>class untuk mengumpulkan pengaturan</h3>
<p>Yang barusan kamu tulis adalah <b>class</b>: cetakan untuk membuat objek buatan sendiri, berisi data dan fungsi yang bekerja pada data itu. <code>Path</code> yang sudah kamu pakai juga class. Skrip malam butuh beberapa pengaturan (folder data, tanggal), dan class mengumpulkannya.</p>
<p><code>__init__</code> dipanggil otomatis saat objek dibuat. <code>self</code> adalah objek itu sendiri (nama <code>self</code> hanya kebiasaan). <code>self.tanggal = tanggal</code> menyimpan <b>atribut</b>, dibaca dengan titik. Fungsi di dalam class disebut <b>metode</b>. Membuat objek ditulis seperti memanggil fungsi: <code>Konfigurasi(...)</code>, dan argumennya diteruskan ke <code>__init__</code>.</p>`,
        { lang: "py", code: `from pathlib import Path

class Konfigurasi:
    """Pengaturan satu kali jalan: folder data dan tanggal."""

    def __init__(self, folder_data, tanggal, level_log="INFO"):
        self.folder_data = Path(folder_data)
        self.tanggal = tanggal
        self.level_log = level_log

    def berkas(self, tabel):
        return self.folder_data / (tabel + ".csv")

harian = Konfigurasi("/data/raw", "2025-10-31")
uji = Konfigurasi("/data/app", "2025-10-30", level_log="DEBUG")

print(harian.tanggal, harian.level_log, harian.berkas("supplier_price_upload"))
print(uji.tanggal, uji.level_log, uji.berkas("orders"))
print(harian.berkas("supplier_price_upload").exists())`, note: "Dua objek dari cetakan yang sama menyimpan isinya masing-masing. <code>harian.berkas(\"orders\")</code> sama dengan <code>Konfigurasi.berkas(harian, \"orders\")</code>: objeknya dikirim sebagai <code>self</code>." },
        `<aside class="jebak"><p>Isi atribut lewat <code>self</code> di <code>__init__</code>. List atau dict yang ditulis langsung di badan class dipakai bersama oleh semua objek dari class itu.</p></aside>`,
      ],
      cek: {
        q: "Rekanmu menulis <code>except ValueError</code> di atas <code>except HargaKosongError</code>. Baris tanpa harga masuk ke blok mana?",
        opsi: [
          { t: "Blok <code>HargaKosongError</code>, karena paling cocok", kenapa: "Python tidak mencari yang paling cocok. Ia mengambil blok pertama yang bisa menangkap." },
          { t: "Blok <code>ValueError</code>, blok bawahnya terlewat", benar: true, kenapa: "Turunan termasuk yang ditangkap induknya, dan urutan dibaca dari atas." },
          { t: "Keduanya, satu demi satu", kenapa: "Untuk satu exception hanya satu blok <code>except</code> yang dijalankan." },
        ],
      },
      latihan: ["py-07-07", "py-07-08"],
    },
    {
      title: "Error aslinya jangan sampai hilang",
      topik: "raise ... from, exc_info",
      isi: [
        `<p>Kamu membungkus error <code>int()</code> menjadi error yang lebih jelas, "baris 7 rusak". Besoknya pemasok bertanya: rusaknya di huruf yang mana? Kalau error asli dibuang, jawabannya hilang. Tulis <code>raise ErrorBaru(...) from e</code> supaya error lama ikut tersimpan sebagai penyebab.</p>`,
        { lang: "py", code: `class BarisRusakError(ValueError):
    """Satu baris berkas pemasok tidak bisa dibaca."""

def baca(row_no, teks):
    try:
        return int(teks.replace("Rp", "").replace(".", "").strip())
    except ValueError as e:
        raise BarisRusakError(f"baris {row_no} rusak") from e

try:
    baca(7, "Rp 12.9OO")
except BarisRusakError as e:
    print(e)
    print("penyebab:", e.__cause__)`, note: "<code>__cause__</code> menyimpan error asli, dan traceback akan mencetak keduanya." },
        `<p>Di log, traceback disertakan dengan <code>exc_info=True</code> pada level apa pun. <code>logger.exception</code> yang kamu pakai tadi adalah bentuk pendeknya untuk level ERROR.</p>`,
        { lang: "py", code: `import logging
import sys

logging.basicConfig(stream=sys.stdout, format="%(levelname)s %(message)s")

try:
    int("12.9OO")
except ValueError:
    logging.warning("baris 7 dilewati", exc_info=True)`, note: "Levelnya tetap WARNING, tetapi traceback-nya ikut, sehingga huruf yang salah kelihatan." },
      ],
      cek: {
        q: "Fungsimu menangkap <code>ValueError</code> lalu memunculkan error sendiri. Bagaimana menjaga pesan aslinya?",
        opsi: [
          { t: "<code>raise BarisRusakError(\"…\") from e</code>", benar: true, kenapa: "Error lama disimpan sebagai penyebab dan ikut tercetak." },
          { t: "<code>print(e)</code> lalu <code>raise</code> tanpa pesan", kenapa: "Tulisan di layar lenyap pada run otomatis, dan error barunya tidak membawa konteks." },
          { t: "Tidak perlu, pemanggil bisa menebak", kenapa: "Tanpa error asli, yang tersisa hanya kalimatmu sendiri." },
        ],
      },
      latihan: ["py-07-21"],
    },
    {
      title: "Kode produknya sah atau tidak?",
      isi: [
        `<p>Harga sudah bersih, kini kode produknya. Di berkas pemasok ada <code>" tk-10931"</code>, <code>"TK10812 "</code>, dan <code>"TK-10280"</code>. Kamu ingin satu aturan: huruf TK, tanda minus yang boleh tidak ada, lalu tepat lima angka.</p>
<p>Aturan bentuk teks seperti itu ditulis sebagai <b>regular expression</b> (sering disingkat <i>regex</i>), dan modul <code>re</code> yang menjalankannya. Aturanmu menjadi <code>TK-?[0-9]{5}</code>.</p>
<div class="tw"><table class="t"><tr><th>Pola</th><th>Arti</th></tr>
<tr><td><code>TK</code></td><td>huruf biasa cocok dengan dirinya sendiri</td></tr>
<tr><td><code>[0-9]</code>, <code>[^0-9]</code></td><td>satu angka; satu karakter yang bukan angka</td></tr>
<tr><td><code>[A-Z]</code></td><td>satu huruf besar dari A sampai Z</td></tr>
<tr><td><code>{5}</code>, <code>{2,4}</code></td><td>tepat 5 kali; 2 sampai 4 kali</td></tr>
<tr><td><code>?</code>, <code>+</code></td><td>0 atau 1 kali; 1 kali atau lebih</td></tr>
<tr><td><code>.</code></td><td>satu karakter apa pun (kecuali ganti baris)</td></tr></table></div>
<p>Tulis pola sebagai teks mentah <code>r"..."</code> supaya garis miring terbalik sampai ke <code>re</code> apa adanya. <code>re.compile(pola)</code> menyimpan pola yang dipakai berulang, dan <code>re.IGNORECASE</code> mengabaikan beda huruf besar kecil. <code>fullmatch</code> menuntut seluruh teks cocok, <code>match</code> hanya awalnya, <code>search</code> di mana saja. Ketiganya mengembalikan objek <code>Match</code> atau <code>None</code>.</p>`,
        { lang: "py", code: `import re

POLA_SKU = re.compile(r"TK-?[0-9]{5}", re.IGNORECASE)

for teks in [" tk-10931", "TK-10280", "TK10812 "]:
    apa_adanya = POLA_SKU.fullmatch(teks) is not None
    dirapikan = POLA_SKU.fullmatch(teks.strip()) is not None
    print("[" + teks + "]", apa_adanya, dirapikan)

print(re.search(r"[0-9]{5}", "TK-10553X"), re.match(r"[0-9]{5}", "TK-10553X"))`, note: "Kurung siku dipasang supaya spasinya kelihatan. Spasi di tepi membuat dua kode gagal sampai dibuang dengan <code>.strip()</code>. Di seluruh 61 baris hanya 26 yang cocok apa adanya, dan semuanya cocok setelah <code>strip</code>. <code>search</code> menemukan 10553 di tengah, <code>match</code> gagal karena teks diawali TK. Untuk validasi, pakai <code>fullmatch</code>." },
        `<h3>Mengambil bagiannya</h3>
<p>Tanda kurung di pola membuat <b>grup</b>. <code>m.group(1)</code> adalah isi grup pertama, dan <code>m.group(0)</code> seluruh teks yang cocok. Tanggal baris 1 (<code>29/09/2025</code>) bisa disusun ulang. <code>re.findall(pola, teks)</code> mengembalikan semua bagian yang cocok, dan <code>re.sub(pola, ganti, teks)</code> mengganti semuanya.</p>`,
        { lang: "py", code: `import re

m = re.fullmatch(r"([0-9]{2})/([0-9]{2})/([0-9]{4})", "29/09/2025")
print(m.group(3) + "-" + m.group(2) + "-" + m.group(1))

harga = "Rp141.900,00"
print(re.findall(r"[0-9]+", harga))
print(re.sub(r"[^0-9]", "", harga))`, note: "Baris terakhir menunjukkan jebakan: membuang semua yang bukan angka memberi 14190000, seratus kali harga sebenarnya, karena dua nol sen ikut terbawa. Tidak ada pesan error." },
        `<p>Ada juga <code>\\d</code> untuk angka, tetapi ia juga cocok dengan angka dari aksara lain, misalnya angka dalam tulisan Arab, sehingga bab ini memakai <code>[0-9]</code>.</p>`,
      ],
      cek: {
        q: "Kamu memvalidasi SKU dengan <code>re.search(r\"TK-?[0-9]{5}\", teks)</code>. Pemasok mengirim <code>TK-105530</code>, enam angka. Apa hasilnya?",
        opsi: [
          { t: "Ditolak, karena angkanya enam", kenapa: "<code>search</code> hanya mencari potongan yang cocok di mana saja." },
          { t: "Lolos, karena ada potongan yang cocok", benar: true, kenapa: "<code>TK-10553</code> ada di dalamnya. <code>fullmatch</code> akan menolaknya." },
          { t: "Error, karena teksnya kepanjangan", kenapa: "Pola yang tidak mencakup seluruh teks bukan error." },
        ],
      },
      latihan: ["py-07-06", "py-07-09", "py-07-10"],
    },
    {
      title: "Halaman produk mana yang dibuka?",
      topik: "(?P<nama>...), findall, finditer, sub dengan grup",
      isi: [
        `<p>Tim pemasaran bertanya: berapa aktivitas di situs yang membuka halaman produk, dan berapa produk berbeda? Kolom <code>page</code> di <code>raw.web_events</code> berisi <code>/</code>, <code>/cari</code>, <code>/keranjang</code>, <code>/checkout</code>, atau <code>/produk/</code> diikuti kode produk. Grup bisa diberi nama dengan <code>(?P&lt;sku&gt;...)</code>, supaya dibaca <code>m.group("sku")</code>.</p>`,
        { lang: "py", code: `import csv
import re

POLA_PRODUK = re.compile(r"/produk/(?P<sku>TK-[0-9]{5})")

jumlah = 0
sku_dilihat = set()
with open("/data/raw/web_events.csv", encoding="utf-8", newline="") as f:
    for e in csv.DictReader(f):
        m = POLA_PRODUK.fullmatch(e["page"])
        if m:
            jumlah = jumlah + 1
            sku_dilihat.add(m.group("sku"))

with open("/data/app/products.csv", encoding="utf-8", newline="") as f:
    katalog = {p["sku"] for p in csv.DictReader(f)}

print(jumlah, len(sku_dilihat), len(sku_dilihat - katalog))`, note: "11372 aktivitas di halaman produk, 150 produk berbeda, dan tidak ada kode yang di luar <code>app.products</code>." },
        `<p><code>re.findall</code> memberi list, dan kalau polanya punya lebih dari satu grup, tiap isinya berupa tuple. <code>re.finditer</code> memberi objek <code>Match</code> satu per satu, berguna kalau kamu perlu posisinya. Di teks pengganti <code>re.sub</code>, <code>\\3</code> berarti isi grup ketiga.</p>`,
        { lang: "py", code: `import re

print(re.findall(r"([0-9]+)x([0-9]+)", "2x50 3x10"))
for m in re.finditer(r"[0-9]+", "a1b22"):
    print(m.group(), m.start())
print(re.sub(r"([0-9]{2})/([0-9]{2})/([0-9]{4})", r"\\3-\\2-\\1", "kirim 29/09/2025"))`, note: "Baris terakhir mengubah tanggal di tengah kalimat menjadi tahun-bulan-hari." },
      ],
      cek: {
        q: "<code>re.findall(r\"([0-9]+)x([0-9]+)\", \"2x50\")</code> menghasilkan apa?",
        opsi: [
          { t: "<code>[('2', '50')]</code>", benar: true, kenapa: "Dua grup membuat setiap kecocokan menjadi tuple berisi teks." },
          { t: "<code>['2x50']</code>", kenapa: "Itu hasil kalau polanya tidak punya grup." },
          { t: "<code>[2, 50]</code>", kenapa: "re selalu mengembalikan teks, bukan angka, dan isinya dikelompokkan per kecocokan." },
        ],
      },
      latihan: ["py-07-22"],
    },
    {
      title: "Polanya terlalu rakus",
      topik: "^, $, |, \\s, *?, re.escape, re.split",
      isi: [
        `<p>Daftar kode dari gudang datang dengan pemisah campur: titik koma, koma, dan garis tegak. <code>re.split</code> memecah teks menurut pola. Tanda <code>\\s*</code> berarti nol spasi atau lebih, dan <code>[;,|]</code> berarti salah satu dari tiga tanda itu.</p>`,
        { lang: "py", code: `import re

print(re.split(r"[;,|]\\s*", "TK-10001; TK-10002,TK-10003|TK-10004"))
print(re.findall(r"\\b(?:kg|g)\\b", "2 kg 5 g gula"))
print(bool(re.search(r"^TK", "kode TK")), bool(re.search(r"g$", "200g")))`, note: "<code>^</code> berarti awal teks dan <code>$</code> akhir teks. <code>|</code> berarti atau, <code>\\b</code> batas kata, dan <code>(?:...)</code> mengelompokkan tanpa membuat grup yang disimpan." },
        `<p><code>*</code> dan <code>+</code> mengambil <b>sebanyak mungkin</b>. Tambahkan <code>?</code> di belakangnya supaya mengambil sesedikit mungkin. Titik di pola juga berarti "karakter apa saja"; <code>re.escape</code> membuat teks dari luar dibaca apa adanya.</p>`,
        { lang: "py", code: `import re

teks = "<kopi><teh>"
print(re.search(r"<.*>", teks).group())
print(re.search(r"<.*?>", teks).group())
print(bool(re.search("1.000", "1x000")), bool(re.search(re.escape("1.000"), "1x000")))`, note: "Pola rakus melahap sampai tanda <code>&gt;</code> terakhir. Titik tanpa <code>re.escape</code> cocok dengan huruf x." },
      ],
      cek: {
        q: "Kamu mencari harga <code>1.500</code> di dalam teks dengan <code>re.search(\"1.500\", teks)</code>. Apa risikonya?",
        opsi: [
          { t: "Teks seperti <code>1x500</code> ikut cocok", benar: true, kenapa: "Titik berarti karakter apa saja. Pakai <code>re.escape</code>, atau tulis <code>\\.</code> di pola <code>r\"...\"</code>." },
          { t: "Titik membuat pencarian selalu gagal", kenapa: "Titik juga cocok dengan titik, jadi 1.500 tetap ditemukan." },
          { t: "Hanya awal teks yang diperiksa", kenapa: "search memeriksa di mana saja. Yang memeriksa awal saja adalah match." },
        ],
      },
      latihan: ["py-07-23"],
    },
    {
      title: "Aturan diubah besok. Bagaimana tahu masih benar?",
      isi: [
        `<p>Fungsi yang membaca berkas sulit dicoba kalau harus selalu memakai berkas asli. Kalau fungsi menerima <b>objek berkas</b>, kamu bisa memberinya teks pendek di memori lewat <code>io.StringIO</code>. Ia punya <code>read()</code>, <code>write()</code>, dan bisa diulang per baris seperti berkas.</p>`,
        { lang: "py", code: `import csv
import io

def hitung_harga_terisi(f):
    terisi = 0
    for baris in csv.DictReader(f):
        if baris["price_text"] != "":
            terisi = terisi + 1
    return terisi

contoh = io.StringIO("row_no,price_text\\n1,Rp 63.900\\n2,\\n3,229.900\\n")
print(hitung_harga_terisi(contoh))

with open("/data/raw/supplier_price_upload.csv", encoding="utf-8", newline="") as f:
    print(hitung_harga_terisi(f))`, note: "Fungsi yang sama membaca teks tiga baris (hasil 2) dan berkas asli (60 dari 61 baris)." },
        `<p>Membandingkan hasil dengan mata tidak bisa diandalkan setiap malam. <b>Unit test</b> adalah kode kecil yang memanggil satu fungsi lalu memeriksa hasilnya secara otomatis. Alatnya <b>pytest</b>, pustaka yang dipasang dengan pip. Tes ditulis di berkas <code>test_*.py</code> atau <code>*_test.py</code>, dalam fungsi berawalan <code>test</code>, dengan <code>assert</code> biasa.</p>
<p>Di Dojo, tes dijalankan dengan <code>pytest.main([...])</code>, yang mengembalikan kode keluar. <code>-q</code> membuat laporan ringkas. <code>-p no:cacheprovider</code> mematikan satu tambahan pytest yang menyimpan catatan run sebelumnya di folder <code>.pytest_cache</code>. Laporannya ditangkap dengan mengganti <code>sys.stdout</code> dengan <code>StringIO</code> sebentar, lalu dikembalikan di <code>finally</code>. <code>.getvalue()</code> mengambil seluruh isinya. Cara lain menulis ke <code>StringIO</code> adalah <code>print(..., file=buf)</code>.</p>`,
        { lang: "py", code: `import io
import sys
from pathlib import Path

import pytest

Path("/kerja/sku.py").write_text('''
def bersihkan_sku(teks):
    rapi = teks.strip().upper().replace("-", "")
    return "TK-" + rapi[2:]
''', encoding="utf-8")

Path("/kerja/test_sku.py").write_text('''
from sku import bersihkan_sku

def test_huruf_kecil_dan_spasi():
    assert bersihkan_sku(" tk-10931") == "TK-10931"

def test_tanpa_minus():
    assert bersihkan_sku("TK10812 ") == "TK-10812"

def test_harapan_salah():
    assert bersihkan_sku("TK-10280") == "TK10280"
''', encoding="utf-8")

buf = io.StringIO()
lama = sys.stdout
sys.stdout = buf
try:
    kode = pytest.main(["-q", "-p", "no:cacheprovider", "/kerja/test_sku.py"])
finally:
    sys.stdout = lama

laporan = buf.getvalue()
for baris in laporan.splitlines():
    if baris.startswith("E ") or baris.startswith("FAILED"):
        print(baris)
print("kode keluar:", kode)`, note: "Tes ketiga sengaja salah, tanpa tanda minus. pytest menunjukkan kedua nilai, nama tes yang gagal, dan ringkasan <code>1 failed, 2 passed</code>. Kode keluar 1 berarti ada tes gagal. Contoh ini hanya mencetak baris penting dari laporan, karena laporan penuh memuat lama waktu jalan yang berubah tiap run." },
        `<p><code>pytest.main()</code> berkali-kali dalam satu proses tidak disarankan, karena berkas yang sudah di-import tidak dibaca ulang. Dojo membuang modul di <code>/kerja</code> sebelum setiap run.</p>`,
      ],
      cek: {
        q: "Kamu ingin menguji fungsi <code>hitung(alamat)</code> yang membuka berkas sendiri dengan <code>open(alamat)</code>, memakai <code>io.StringIO</code>. Apa yang terjadi kalau StringIO dikirim sebagai <code>alamat</code>?",
        opsi: [
          { t: "Berjalan, karena StringIO mirip berkas", kenapa: "Mirip berkas yang sudah terbuka, bukan alamat yang bisa dibuka." },
          { t: "Gagal, karena <code>open</code> butuh alamat", benar: true, kenapa: "Ubah fungsinya agar menerima objek berkas, lalu pemanggil yang membukanya." },
          { t: "Hasilnya 0 tanpa peringatan", kenapa: "<code>open</code> menolak objek itu dengan error, tidak diam-diam." },
        ],
      },
      latihan: ["py-07-11", "py-07-12"],
    },
    {
      title: "Keluaran yang tidak bisa dipegang",
      topik: "StringIO, print(file=), getvalue",
      isi: [
        `<p>Sebuah fungsi buatan rekanmu mencetak laporannya langsung ke layar. Kamu ingin memeriksa isinya di tes. Ada dua cara memakai <code>io.StringIO</code>: menyuruh <code>print</code> menulis ke sana lewat <code>file=</code>, atau, untuk fungsi yang tidak bisa diubah, mengganti <code>sys.stdout</code> sebentar.</p>`,
        { lang: "py", code: `import io
import sys

def laporan():
    print("baris dimuat: 5")

buf = io.StringIO()
print("ke buffer", file=buf)

lama = sys.stdout
sys.stdout = buf
try:
    laporan()
finally:
    sys.stdout = lama

print("isinya:", buf.getvalue().splitlines())`, note: "Dua tulisan pertama tidak muncul di layar saat ditulis; baru terlihat lewat <code>getvalue()</code>. <code>finally</code> memastikan <code>stdout</code> dikembalikan walau fungsinya error." },
        `<p><code>io.StringIO("teks awal")</code> juga bisa dibuat dengan isi, lalu dibaca dari depan. Ingat posisinya: setelah dibaca habis, pembacaan berikutnya kosong sampai kamu kembali ke awal dengan <code>seek(0)</code>.</p>`,
        { lang: "py", code: `import io

f = io.StringIO("a\\nb\\n")
print(f.read().splitlines())
print(f.read().splitlines())
f.seek(0)
print(f.readline().strip())`, note: "Berkas sungguhan juga begitu." },
      ],
      cek: {
        q: "Tes membaca <code>StringIO</code> yang sama dua kali, dan yang kedua kosong. Perbaikannya?",
        opsi: [
          { t: "Panggil <code>seek(0)</code> sebelum membaca lagi", benar: true, kenapa: "Posisi baca ada di akhir. seek(0) mengembalikannya ke awal." },
          { t: "Panggil <code>getvalue()</code> sebelum yang pertama", kenapa: "getvalue mengambil isi tanpa memindahkan posisi, jadi tidak mengubah apa-apa." },
          { t: "Buka dengan <code>open</code> sekali lagi", kenapa: "StringIO ada di memori, tidak punya alamat untuk dibuka." },
        ],
      },
      latihan: ["py-07-24"],
    },
    {
      title: "Bagaimana menguji bahwa data rusak memang ditolak?",
      isi: [
        `<p>Tes yang hanya memeriksa harga bagus melewatkan setengah pekerjaan: baris tanpa harga harus ditolak. <code>with pytest.raises(HargaKosongError):</code> lulus hanya kalau isi bloknya memunculkan error itu. Tambahkan <code>as info</code> untuk memeriksa exception-nya lewat <code>info.value</code>, atau argumen <code>match</code> (pola regex untuk pesan error).</p>
<p>Lima bentuk harga dari pemasok tidak perlu lima fungsi tes. <code>@pytest.mark.parametrize("masukan,harapan", [...])</code> menjalankan satu tes untuk setiap pasangan di list. Baris berawalan <code>@</code> di atas <code>def</code> disebut <i>decorator</i>: fungsi yang mengubah fungsi di bawahnya.</p>
<p>Untuk fungsi yang butuh berkas, minta <b>fixture</b> (bahan siap pakai dari pytest) dengan menulis namanya sebagai parameter. <code>tmp_path</code> memberi folder sementara berbentuk <code>Path</code>, berbeda untuk setiap tes.</p>`,
        { lang: "py", code: `import io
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
    ("Rp141.900,00", 141900), ("55.900", 55900),
])
def test_bentuk_harga(masukan, harapan):
    assert baca_harga(masukan) == harapan

def test_harga_kosong():
    with pytest.raises(HargaKosongError) as info:
        baca_harga("")
    assert "kosong" in str(info.value)

def test_hitung_baris(tmp_path):
    berkas = tmp_path / "contoh.csv"
    berkas.write_text("sku,harga", encoding="utf-8")
    assert hitung_baris(berkas) == 1
''', encoding="utf-8")

buf = io.StringIO()
lama = sys.stdout
sys.stdout = buf
try:
    kode = pytest.main(["-q", "-p", "no:cacheprovider", "/kerja/test_harga.py"])
finally:
    sys.stdout = lama
print("kode keluar:", kode)
print(re.search(r"[0-9]+ passed", buf.getvalue()).group(0))`, note: "Lima harga adalah teks harga baris 1, 3, 8, 11, dan 12. Ditambah dua tes lain, ada <code>7 passed</code> dengan kode 0." },
        `<h3>Di laptop</h3>
<p>Pasang dengan <code>py -m pip install pytest</code>. Dari folder proyek, <code>py -m pytest</code> mencari berkas tes di folder itu dan subfoldernya, dan menambahkan folder saat ini ke tempat Python mencari modul, sehingga <code>from rapikan import ...</code> di berkas tes menemukan <code>rapikan.py</code>. Menjalankan lewat <code>python -m pytest</code> atau <code>py -m pytest</code> inilah bedanya dengan perintah <code>pytest</code> saja. Banyak proyek menaruh tes di folder <code>tests/</code>. Kodenya: 0 semua lulus, 1 ada yang gagal, 2 dihentikan pengguna, 3 error di dalam pytest, 4 salah cara panggil, 5 tidak ada tes.</p>`,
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
        bersihkan_sku("TK-1093")`, note: "Simpan di folder yang sama. Ada 4 tes: 3 dari parametrize dan 1 untuk SKU rusak." },
        { lang: "shell", code: `cd $HOME\\latihan-pytest
py -m pip install pytest
py -m pytest -q
$LASTEXITCODE`, note: "Keluarannya diakhiri <code>4 passed</code> dan lama waktu jalan, lalu <code>$LASTEXITCODE</code> berisi 0." },
      ],
      cek: {
        q: "Rekanmu menghapus baris <code>raise HargaKosongError</code>, sehingga <code>baca_harga(\"\")</code> mengembalikan 0. Apa yang terjadi pada tes dengan <code>pytest.raises(HargaKosongError)</code>?",
        opsi: [
          { t: "Tetap lulus, karena tidak ada error", kenapa: "Justru sebaliknya: <code>raises</code> menuntut error itu muncul." },
          { t: "Gagal, karena error yang diharapkan tidak muncul", benar: true, kenapa: "Itulah gunanya: aturan yang hilang ketahuan sebelum data rusak masuk." },
          { t: "Dilewati oleh pytest", kenapa: "Pytest menjalankan semua tes yang dikumpulkan, tidak melewatinya sendiri." },
        ],
      },
      latihan: ["py-07-14", "py-07-15", "py-07-16"],
    },
    {
      title: "Angka desimal, dan menjalankan satu tes saja",
      topik: "pytest.approx, -v, -k, -x",
      isi: [
        `<p>Kamu menguji hasil hitungan desimal dan tesnya gagal, padahal angkanya kelihatan sama. <code>0.1 + 0.2</code> menghasilkan <code>0.30000000000000004</code>. Untuk angka desimal, bandingkan dengan <code>pytest.approx</code>, yang memberi toleransi sangat kecil.</p>
<p>Saat tes sudah banyak, pilih yang dijalankan: <code>-v</code> menyebut setiap tes, <code>-k kata</code> hanya tes yang namanya memuat kata itu, <code>-x</code> berhenti di kegagalan pertama, dan <code>berkas::nama_tes</code> menunjuk satu tes.</p>`,
        { lang: "py", code: `import io
import sys
from pathlib import Path

import pytest

Path("/kerja/test_angka.py").write_text('''
import pytest

def test_dengan_approx():
    assert 0.1 + 0.2 == pytest.approx(0.3)

def test_tanpa_approx():
    assert 0.1 + 0.2 == 0.3

def test_harga():
    assert 63900 * 2 == 127800
''', encoding="utf-8")

def jalankan(*argumen):
    buf = io.StringIO()
    lama = sys.stdout
    sys.stdout = buf
    try:
        kode = pytest.main(["-p", "no:cacheprovider", *argumen])
    finally:
        sys.stdout = lama
    ringkas = buf.getvalue().strip().splitlines()[-1]
    print(argumen[0], "-> kode", kode, ringkas.split(" in ")[0].strip("= "))

jalankan("-q", "/kerja/test_angka.py")
jalankan("-k", "harga", "/kerja/test_angka.py")
jalankan("-x", "/kerja/test_angka.py")
jalankan("/kerja/test_angka.py::test_harga")`, note: "Hanya baris ringkasan yang dicetak. <code>-k harga</code> menjalankan satu tes dan menyisihkan dua. <code>-x</code> berhenti setelah satu gagal, sehingga tes harga tidak sempat jalan. <code>*argumen</code> menerima berapa pun nilai, seperti di bab fungsi." },
      ],
      cek: {
        q: "Tes <code>assert total == 0.3</code> gagal dengan <code>total</code> bernilai <code>0.30000000000000004</code>. Apa yang diubah?",
        opsi: [
          { t: "<code>assert total == pytest.approx(0.3)</code>", benar: true, kenapa: "Selisih yang sangat kecil akibat cara komputer menyimpan desimal diabaikan." },
          { t: "<code>assert total &gt; 0.3</code>", kenapa: "Tes itu lolos untuk angka salah mana pun yang lebih besar." },
          { t: "<code>assert int(total) == 0</code>", kenapa: "Itu membuang semua desimal, sehingga 0.9 pun lolos." },
        ],
      },
      latihan: ["py-07-25"],
    },
  ],
  perintah: [
    { kelompok: "Modul yang dipakai", bentuk: "import logging\nimport sys\nimport re\nimport io\nimport pytest", arti: "pytest dipasang dengan pip; empat lainnya bawaan Python." },
    { kelompok: "Mencatat", bentuk: "logging.basicConfig(level=logging.INFO, stream=sys.stdout, format=\"%(levelname)s %(message)s\")", arti: "Mengatur logger utama, sekali, sebelum catatan pertama." },
    { bentuk: "logging.basicConfig(filename=\"a.log\", encoding=\"utf-8\", filemode=\"a\", datefmt=\"%Y-%m-%d %H:%M:%S\")", arti: "Menulis ke berkas. filemode w mengosongkan berkas tiap run; filename dan stream tidak boleh bersamaan." },
    { bentuk: "logging.debug(...)  .info(...)  .warning(...)  .error(...)  .critical(...)\nlogging.info(\"dibaca %d baris\", n)", arti: "Lima level. Nilai dikirim sebagai argumen, bukan f-string." },
    { bentuk: "logger = logging.getLogger(__name__)", arti: "Logger per modul, namanya muncul di log." },
    { bentuk: "logger.exception(\"pesan\")\nlogger.warning(\"pesan\", exc_info=True)", arti: "Menyertakan traceback. exception hanya di dalam except." },
    { bentuk: "h = logging.StreamHandler(sys.stdout)\nh = logging.FileHandler(\"a.log\", encoding=\"utf-8\")\nh.setLevel(logging.WARNING)\nh.setFormatter(logging.Formatter(\"%(message)s\"))\nlogger.addHandler(h)\nlogger.setLevel(logging.DEBUG)", arti: "Tujuan berbeda dengan level berbeda. Level logger disaring lebih dulu." },
    { kelompok: "Skrip yang berjalan sendiri", bentuk: "def main(argv):\n    ...\n    return 0\n\nif __name__ == \"__main__\":\n    sys.exit(main(sys.argv[1:]))", arti: "main hanya berjalan saat berkasnya dijalankan, dan kode keluarnya sampai ke penjadwal." },
    { bentuk: "sys.exit(kode)", arti: "0 berhasil, angka lain gagal. Teks sebagai argumen ditulis ke stderr dengan kode 1." },
    { bentuk: "py hitung_baris.py data.csv\n$LASTEXITCODE", arti: "Menjalankan dengan argumen, lalu melihat kode keluar di PowerShell.", lain: true },
    { kelompok: "class dan error sendiri", bentuk: "class Nama:\n    def __init__(self, a):\n        self.a = a\n\n    def metode(self):\n        return self.a", arti: "Cetakan objek. Isi atribut lewat self di __init__." },
    { bentuk: "class NamaError(ValueError):\n    \"\"\"Penjelasan.\"\"\"", arti: "Jenis error sendiri. except induknya juga menangkapnya." },
    { bentuk: "raise NamaError(\"pesan\") from e", arti: "Menyimpan error asli sebagai penyebab." },
    { kelompok: "Pola teks", bentuk: "import re\nPOLA = re.compile(r\"TK-?[0-9]{5}\", re.IGNORECASE)", arti: "Menyimpan pola yang dipakai berulang." },
    { bentuk: "re.fullmatch(pola, teks)\nre.match(pola, teks)\nre.search(pola, teks)", arti: "Seluruh teks, awal teks, atau di mana saja. Hasilnya Match atau None." },
    { bentuk: "m.group(0)  m.group(1)  m.group(\"nama\")\n(?P<nama>...)", arti: "Mengambil bagian yang cocok lewat grup bernomor atau bernama." },
    { bentuk: "re.findall(pola, teks)\nre.finditer(pola, teks)\nre.sub(pola, r\"\\3-\\2\", teks)\nre.split(pola, teks)\nre.escape(teks)", arti: "Semua kecocokan, penggantian, pemecahan, dan membaca teks apa adanya." },
    { bentuk: "[0-9]  [^0-9]  .  ^  $  |  \\s  \\b\n?  *  +  {5}  {2,4}  *?  +?", arti: "Unsur pola. * dan + rakus; tambah ? supaya sehemat mungkin." },
    { kelompok: "Berkas di memori", bentuk: "f = io.StringIO(\"teks\")\nf.read()  f.seek(0)  f.getvalue()\nprint(x, file=f)", arti: "Berperilaku seperti berkas, untuk tes dan menangkap keluaran." },
    { kelompok: "Tes", bentuk: "def test_nama():\n    assert hasil == harapan", arti: "Berkas test_*.py, fungsi berawalan test." },
    { bentuk: "with pytest.raises(NamaError, match=\"pola\") as info:\n    fungsi()", arti: "Lulus hanya kalau error itu muncul." },
    { bentuk: "@pytest.mark.parametrize(\"masukan,harapan\", [(1, 2), (3, 4)])", arti: "Satu fungsi tes untuk banyak pasangan." },
    { bentuk: "def test_x(tmp_path):\n    berkas = tmp_path / \"a.csv\"", arti: "Folder sementara yang berbeda untuk setiap tes." },
    { bentuk: "assert total == pytest.approx(0.3)", arti: "Membandingkan angka desimal dengan toleransi kecil." },
    { bentuk: "pytest.main([\"-q\", \"test_x.py\"])", arti: "Menjalankan tes dari kode, mengembalikan kode keluar." },
    { bentuk: "py -m pip install pytest\npy -m pytest -q\npy -m pytest -v -x -k harga\npy -m pytest test_x.py::test_nama", arti: "Di laptop: ringkas, rinci, berhenti di gagal pertama, menyaring nama, atau satu tes.", lain: true },
  ],
  tsql: [],
  summary: [
    "Skrip yang berjalan otomatis mencatat kejadiannya dengan <code>logging</code>, bukan <code>print</code>. Level: DEBUG &lt; INFO &lt; WARNING (bawaan) &lt; ERROR &lt; CRITICAL.",
    "<code>logging.basicConfig(level=..., format=..., stream=... atau filename=...)</code> dipanggil sekali, sebelum catatan pertama. Logger per modul: <code>logging.getLogger(__name__)</code>.",
    "Skrip rapi: fungsi kecil, <code>main(argv)</code> yang mengembalikan kode keluar, dan <code>if __name__ == \"__main__\": sys.exit(main(sys.argv[1:]))</code>.",
    "Kode keluar 0 berarti berhasil; angka lain berarti gagal. Penjadwal hanya melihat angka ini.",
    "Handler memberi tujuan dan level sendiri-sendiri. <code>raise … from e</code> dan <code>exc_info=True</code> menjaga penyebab asli tetap terbaca.",
    "Pola dengan <code>*</code> dan <code>+</code> rakus, titik cocok dengan apa saja, dan <code>pytest.approx</code> dipakai untuk angka desimal.",
    "<code>class</code> mengumpulkan data (atribut, diisi di <code>__init__</code> lewat <code>self</code>) dan metode. Exception buatan sendiri: <code>class NamaError(ValueError):</code>.",
    "<code>re.fullmatch</code> untuk validasi, grup <code>(...)</code> dan <code>m.group(n)</code> untuk mengambil bagian teks. Tulis pola sebagai <code>r\"...\"</code>.",
    "<code>io.StringIO</code> berperilaku seperti berkas di memori: untuk menguji fungsi pembaca berkas dan menangkap keluaran.",
    "pytest menjalankan fungsi <code>test_*</code> di berkas <code>test_*.py</code>. Pakai <code>assert</code>, <code>pytest.raises</code>, <code>@pytest.mark.parametrize</code>, dan fixture <code>tmp_path</code>. Di laptop: <code>py -m pytest</code>.",
  ],
  drills,
};
