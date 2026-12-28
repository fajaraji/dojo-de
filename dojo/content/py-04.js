// Bab 4 Python: berkas teks dan encoding, with open(), modul csv, modul json, JSON Lines, pathlib, dan os.environ.
// Fakta tentang Python dipertahankan dari versi sebelumnya bab ini, yang dicek lewat Context7: /python/cpython
// (functions.rst, tutorial/inputoutput.rst, tutorial/errors.rst, library/csv.rst, library/json.rst, library/pathlib.rst,
// library/os.rst, howto/unicode.rst, library/codecs.rst, glossary.rst, whatsnew/3.15.rst).
// Angka data dihitung dengan tools/query.mjs dan dengan menjalankan contoh di Pyodide.
// Kasus: berkas yang masuk setiap pagi, dari pemasok (CSV) dan dari aplikasi (JSON).
import { drills } from "./soal/py-04.js";

export default {
  id: "py-04",
  part: "python",
  title: "Berkas: CSV, JSON, dan pathlib",
  topik: "open, with, encoding, utf-8-sig, csv, json, JSON Lines, pathlib, shutil, gzip, zipfile, os.environ",
  lead: "Setiap pagi ada berkas yang masuk: daftar harga dari pemasok dalam bentuk CSV, dan data pesanan dari aplikasi dalam bentuk JSON. Di bab ini kamu membukanya, membacanya tanpa huruf rusak, membersihkannya, lalu menyimpan hasilnya.",
  minutes: 140,
  goals: [
    "Menjelaskan apa itu encoding, dan kenapa selalu menulis <code>encoding=\"utf-8\"</code> saat membuka berkas.",
    "Membuka berkas dengan <code>with open(...)</code> dalam mode baca, tulis, dan tambah, lalu membacanya baris demi baris.",
    "Membaca dan menulis CSV dengan modul <code>csv</code>, lalu mengubah teks menjadi angka sendiri.",
    "Menghitung pesanan per status dari <code>/data/app/orders.csv</code> tanpa pandas, dan mencocokkannya dengan SQL.",
    "Membersihkan berkas harga pemasok yang berantakan lalu menyimpannya sebagai CSV baru.",
    "Membaca dan menulis JSON, termasuk JSON bertingkat dan JSON Lines.",
    "Mengenali berkas berpenanda BOM, menjelaskan apa yang dilakukan <code>with</code>, dan menulis CSV dengan pemisah lain.",
    "Menyusun dokumen JSON bertingkat dari beberapa berkas, dan membaca kunci yang tidak selalu ada.",
    "Memindahkan, menyalin, dan mengecilkan berkas dengan <code>shutil</code>, <code>gzip</code>, dan <code>zipfile</code>.",
    "Menyusun alamat berkas dengan <code>pathlib.Path</code> dan membaca konfigurasi dari variabel lingkungan dengan <code>os.environ</code>.",
  ],
  terms: [
    { term: "csv", def: "<i>Comma-separated values</i>: berkas teks berisi tabel. Satu baris teks = satu baris data, nilai antarkolom dipisah koma, dan baris pertama biasanya berisi nama kolom (<i>header</i>)." },
    { term: "json", def: "<i>JavaScript Object Notation</i>: format teks untuk data bertingkat, berisi objek <code>{\"kunci\": nilai}</code> dan larik <code>[nilai, nilai]</code>. Format ini banyak dipakai API untuk mengirim data." },
    { term: "encoding", def: "Aturan untuk mengubah karakter teks menjadi byte (angka 0–255) yang disimpan di disk, dan sebaliknya. Berkas yang ditulis dengan satu encoding harus dibaca dengan encoding yang sama." },
    { term: "utf-8", def: "Encoding yang bisa menyimpan semua karakter Unicode. Huruf dan angka biasa (ASCII) memakai 1 byte, karakter lain 2 sampai 4 byte. Menurut dokumentasi Python, UTF-8 sudah menjadi standar de facto, termasuk di hampir semua halaman web." },
    { term: "mode berkas", def: "Huruf di argumen kedua <code>open()</code> yang menentukan cara berkas dibuka: <code>\"r\"</code> baca, <code>\"w\"</code> tulis (isi lama dihapus), <code>\"a\"</code> tambah di akhir." },
    { term: "json lines", def: "Berkas berisi satu objek JSON per baris, biasanya berakhiran <code>.jsonl</code>. Bisa dibaca dan ditambah baris demi baris tanpa memuat seluruh berkas." },
    { term: "konfigurasi", def: "Nilai yang mengatur perilaku program tetapi bisa berbeda di setiap tempat program dijalankan, misalnya alamat server database atau password. Disimpan di luar kode." },
    { term: "context manager", def: "Benda yang dipakai bersama <code>with</code>: punya pekerjaan saat masuk dan saat keluar blok, misalnya berkas yang menutup dirinya." },
    { term: "BOM", def: "<i>Byte order mark</i>: tiga byte penanda di awal sebagian berkas UTF-8. <code>encoding=\"utf-8-sig\"</code> melewatinya." },
  ],
  introduces: ["py:with","py:open()","py:import csv","py:import json","py:import pathlib","py:import os","py:import tempfile","py:import contextlib","py:import shutil","py:import gzip","py:import zipfile"],
  sections: [
    {
      title: "Harganya kok jadi Â£?",
      isi: [
        `<p>Pagi ini ada catatan harga dari pemasok di Inggris, dan di layar tim pembelian muncul huruf aneh. Kejadiannya bisa kamu tiru (catatan ini contoh buatan): tulis berkasnya, lalu baca dengan cara yang salah.</p>`,
        { lang: "py", code: `with open("/kerja/catatan_harga.txt", "w", encoding="utf-8") as f:
    f.write("Harga: £12,50\\n")

with open("/kerja/catatan_harga.txt", encoding="cp1252") as f:
    print(f.read().strip())

with open("/kerja/catatan_harga.txt", encoding="utf-8") as f:
    print(f.read().strip())`, note: "Baris pertama keluaran rusak: <code>Â£12,50</code>. Baris kedua benar. Berkasnya sama, yang berbeda hanya cara membacanya." },
        `<p><code>open()</code> membuka berkas, dan <code>f</code> sesudah <code>as</code> adalah nama untuk berkas yang terbuka itu. <code>f.write()</code> menulis teks, <code>f.read()</code> membaca seluruh isinya. <code>\\n</code> adalah tanda ganti baris.</p>
<p>Di disk, teks tidak disimpan sebagai huruf, melainkan sebagai <b>byte</b>, angka 0 sampai 255. Aturan yang mengubah huruf menjadi byte dan sebaliknya disebut <b>encoding</b>. Berkas tadi ditulis dengan <b>UTF-8</b> lalu dibaca dengan <code>cp1252</code>, encoding Windows lama. Kenapa jadi dua huruf, bisa dihitung:</p>`,
        { lang: "py", code: `print(len("Bandung"), len("Bandung".encode("utf-8")))
print(len("£12,50"), len("£12,50".encode("utf-8")))`, note: "<code>.encode()</code> memperlihatkan byte-nya. \"Bandung\" 7 huruf dan 7 byte. \"£12,50\" 6 huruf tetapi 7 byte, karena £ memakai 2 byte. <code>cp1252</code> membaca dua byte itu sebagai dua huruf." },
        `<p>UTF-8 bisa menyimpan semua karakter Unicode (standar penomoran huruf). Huruf Latin tanpa tanda, angka, dan tanda baca biasa memakai 1 byte, karakter lain 2 sampai 4 byte.</p>
<p>Ini penting di Windows. Di Python 3.14, kalau <code>encoding</code> tidak ditulis, Python memakai <i>locale encoding</i>, yaitu bawaan sistem. Di Windows itu ANSI code page, misalnya <code>cp1252</code>. Mulai Python 3.15 bawaannya UTF-8. Dokumentasi Python menyarankan selalu menuliskannya, jadi di bab ini setiap <code>open()</code> teks memakai <code>encoding="utf-8"</code>.</p>
<aside class="jebak"><p>Sebagian program Windows, misalnya Notepad menurut dokumentasi Python, menaruh tiga byte penanda di awal berkas UTF-8, disebut <i>BOM</i> (<i>byte order mark</i>). Kalau nama kolom pertama diawali karakter aneh, baca dengan <code>encoding="utf-8-sig"</code>, yang melewati penanda itu kalau ada.</p></aside>`,
      ],
      cek: {
        q: "Berkas pemasok berisi <code>Kafé</code> dan terbaca <code>KafÃ©</code>. Rekanmu mengusulkan mengganti <code>Ã©</code> menjadi <code>é</code> dengan <code>.replace()</code>. Apa saranmu?",
        opsi: [
          { t: "Setuju, hasilnya langsung benar", kenapa: "Huruf lain yang juga rusak akan lolos, dan setiap huruf baru butuh satu baris tambalan." },
          { t: "Baca ulang dengan encoding yang benar", benar: true, kenapa: "Kerusakan terjadi saat membaca. Dengan <code>encoding=\"utf-8\"</code>, semua huruf benar sekaligus." },
          { t: "Buka dengan mode <code>\"w\"</code> lalu baca lagi", kenapa: "Mode itu menghapus isi berkas, sehingga datanya hilang." },
        ],
      },
      latihan: ["py-04-03"],
    },
    {
      title: "Kolom row_no tiba-tiba tidak ada",
      isi: [
        `<p>Tim pembelian menyimpan ulang daftar pemasok dengan program di Windows, dan skripmu berhenti dengan <code>KeyError: 'row_no'</code>. Kolomnya jelas terlihat di layar. Kejadiannya bisa ditiru: tulis berkas dengan penanda di depan, lalu baca seperti biasa.</p>`,
        { lang: "py", code: `import csv

with open("/kerja/dari_windows.csv", "w", encoding="utf-8-sig", newline="") as f:
    f.write("row_no,price_text\\n1,Rp 63.900\\n")

with open("/kerja/dari_windows.csv", encoding="utf-8", newline="") as f:
    pembaca = csv.DictReader(f)
    print(pembaca.fieldnames)

with open("/kerja/dari_windows.csv", "rb") as f:
    print(f.read(10))`, note: "Nama kolom pertama sebenarnya <code>'\\ufeffrow_no'</code>: ada satu karakter tak terlihat di depannya. Baris terakhir membaca byte mentah (mode <code>\"rb\"</code>, tanpa encoding). Tiga byte pertama <code>\\xef\\xbb\\xbf</code> adalah BOM." },
        `<p>Dengan <code>utf-8-sig</code>, penanda itu dilewati saat membaca, dan ditambahkan saat menulis. Membaca berkas <b>tanpa</b> penanda pakai <code>utf-8-sig</code> juga aman, karena hanya dilewati kalau ada.</p>`,
        { lang: "py", code: `import csv

with open("/kerja/dari_windows.csv", "w", encoding="utf-8-sig", newline="") as f:
    f.write("row_no,price_text\\n1,Rp 63.900\\n")

with open("/kerja/dari_windows.csv", encoding="utf-8-sig", newline="") as f:
    for b in csv.DictReader(f):
        print(b["row_no"], b["price_text"])`, note: "Sekarang kunci <code>row_no</code> ditemukan." },
        `<div class="tw"><table class="t"><tr><th>Kejadian</th><th>Pakai</th></tr>
<tr><td>membaca berkas yang mungkin disimpan program Windows seperti Notepad</td><td><code>utf-8-sig</code></td></tr>
<tr><td>menulis berkas untuk program Windows yang meminta penanda itu</td><td><code>utf-8-sig</code></td></tr>
<tr><td>berkas untuk program lain atau API</td><td><code>utf-8</code> tanpa penanda</td></tr></table></div>`,
      ],
      cek: {
        q: "Kamu membaca CSV dan nama kolom pertamanya tercetak <code>\\ufeffrow_no</code>. Apa perbaikan yang tepat?",
        opsi: [
          { t: "Ubah semua kode menjadi <code>b[\"\\ufeffrow_no\"]</code>", kenapa: "Kode itu akan gagal pada berkas berikutnya yang tidak berpenanda." },
          { t: "Buka dengan <code>encoding=\"utf-8-sig\"</code>", benar: true, kenapa: "Penanda dilewati, dan berkas tanpa penanda tetap terbaca benar." },
          { t: "Buka dengan <code>encoding=\"cp1252\"</code>", kenapa: "cp1252 akan membaca tiga byte itu sebagai huruf aneh." },
        ],
      },
      latihan: ["py-04-17"],
    },
    {
      title: "Catatan penerimaan kemarin kok kosong?",
      isi: [
        `<p>Skripmu mencatat setiap berkas yang diterima. Pagi ini catatan itu tinggal satu baris. Penyebabnya ada di argumen kedua <code>open()</code>, yang disebut <b>mode berkas</b>. Bentuk umumnya <code>open(alamat, mode, encoding=...)</code>:</p>
<div class="tw"><table class="t"><tr><th>Mode</th><th>Arti</th><th>Kalau berkas sudah ada</th></tr>
<tr><td><code>"r"</code></td><td>baca (bawaan)</td><td>dibaca dari awal; kalau tidak ada, error <code>FileNotFoundError</code></td></tr>
<tr><td><code>"w"</code></td><td>tulis</td><td><b>isi lama dihapus</b> lebih dulu</td></tr>
<tr><td><code>"a"</code></td><td>tambah (<i>append</i>)</td><td>tulisan baru masuk di akhir</td></tr></table></div>`,
        { lang: "py", code: `with open("/kerja/terima.txt", "w", encoding="utf-8") as f:
    f.write("harga_pemasok.csv\\n")

with open("/kerja/terima.txt", "a", encoding="utf-8") as f:
    f.write("pesanan_app.json\\n")

with open("/kerja/terima.txt", encoding="utf-8") as f:
    print(f.read())
print("sudah ditutup:", f.closed)

with open("/kerja/terima.txt", "w", encoding="utf-8") as f:
    f.write("mulai lagi\\n")
with open("/kerja/terima.txt", encoding="utf-8") as f:
    print(f.read())`, note: "Mode <code>\"a\"</code> menambah baris kedua. Membuka lagi dengan <code>\"w\"</code> menghapus keduanya, tinggal \"mulai lagi\"." },
        `<p><code>f.write(teks)</code> tidak menambah ganti baris sendiri, jadi tulis <code>\\n</code>. Tulisan juga ditampung dulu di memori (disebut <i>buffer</i>), sehingga bisa belum sampai ke disk sebelum berkas ditutup. <code>with</code> mengurusnya: begitu blok yang menjorok selesai, berkas ditutup, <b>termasuk kalau ada error di tengahnya</b>. Di Dojo, tulis berkasmu di folder <code>/kerja</code>, yang sudah menjadi direktori kerja.</p>
<h3>Membaca baris demi baris</h3>
<p><code>f.read()</code> memuat seluruh berkas ke memori. Untuk berkas yang besar sekali, ulangi berkasnya dengan <code>for</code>: tiap putaran mengambil satu baris, dan baris sebelumnya tidak disimpan. Coba pada berkas pemasok pagi ini:</p>`,
        { lang: "py", code: `jumlah = 0
with open("/data/raw/supplier_price_upload.csv", encoding="utf-8") as f:
    for baris in f:
        if jumlah < 3:
            print(baris.strip())
        jumlah = jumlah + 1
print("baris teks:", jumlah)`, note: "62 baris teks: 1 baris nama kolom (<i>header</i>) dan 61 baris data. Setiap baris masih membawa <code>\\n</code>, yang dibuang <code>.strip()</code>. <code>.startswith(awalan)</code> memeriksa apakah sebuah baris diawali teks tertentu." },
      ],
      cek: {
        q: "Skripmu jalan setiap pagi dan harus menambahkan satu baris ke log yang sama. Besok pagi log itu harus masih berisi catatan hari ini. Mode apa?",
        opsi: [
          { t: "<code>\"w\"</code>, karena kita sedang menulis", kenapa: "Setiap pagi catatan lama terhapus." },
          { t: "<code>\"a\"</code>", benar: true, kenapa: "Isi lama dibiarkan, baris baru masuk di akhir." },
          { t: "<code>\"r\"</code>, lalu <code>write</code>", kenapa: "Mode baca tidak mengizinkan menulis, jadi <code>write</code> memunculkan error." },
        ],
      },
      latihan: ["py-04-01", "py-04-04"],
    },
    {
      title: "with bukan hanya untuk berkas",
      isi: [
        `<p>Rekanmu bertanya apa sebenarnya yang dilakukan <code>with</code>. Jawabannya: ia bekerja dengan <b>context manager</b>, sebuah benda yang punya pekerjaan "saat masuk" dan "saat keluar". Berkas yang dibuka termasuk di dalamnya: saat keluar, ia menutup diri. Tanpa <code>with</code>, kamu menulisnya sendiri dengan <code>try</code> dan <code>finally</code>:</p>`,
        { lang: "py", code: `f = open("/kerja/a.txt", "w", encoding="utf-8")
try:
    f.write("halo\\n")
finally:
    f.close()
print(f.closed)

with open("/kerja/a.txt", "a", encoding="utf-8") as f:
    f.write("lagi\\n")
print(f.closed)`, note: "Keduanya True: berkas sudah ditutup. Versi <code>with</code> lebih pendek dan tidak bisa lupa." },
        `<p>Banyak benda lain bisa dipakai dengan <code>with</code>: berkas zip, folder sementara, dan koneksi database. Apa yang dikerjakan saat bloknya selesai berbeda-beda, jadi baca dokumentasinya. Pada <code>sqlite3</code>, misalnya, <code>with</code> menyimpan atau membatalkan transaksi tetapi tidak menutup koneksinya. Contoh yang berguna di pipeline adalah <code>tempfile.TemporaryDirectory</code>: folder kerja yang dihapus otomatis saat blok selesai, juga kalau ada error di tengahnya.</p>`,
        { lang: "py", code: `import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as folder:
    catatan = Path(folder) / "antara.txt"
    catatan.write_text("sementara", encoding="utf-8")
    print(catatan.read_text(encoding="utf-8"))
    print(catatan.exists())

print(catatan.exists())`, note: "Di dalam blok berkasnya ada (True). Sesudah blok, foldernya sudah hilang (False). <code>write_text()</code> dan <code>read_text()</code> adalah jalan pintas Path untuk membaca atau menulis seluruh isi sekaligus." },
        `<p><code>contextlib.suppress(FileNotFoundError)</code> adalah context manager lain: error jenis yang disebut ditelan, dan blok berakhir. Pakai hanya kalau error itu memang wajar, misalnya menghapus berkas yang mungkin belum ada.</p>`,
        { lang: "py", code: `import contextlib
from pathlib import Path

with contextlib.suppress(FileNotFoundError):
    Path("/kerja/tidak_ada.txt").unlink()
print("lanjut")`, note: "<code>.unlink()</code> menghapus berkas. Berkasnya tidak ada, tetapi program tetap lanjut." },
      ],
      cek: {
        q: "Di tengah blok <code>with open(...) as f:</code> terjadi <code>ValueError</code>. Apa yang terjadi pada berkas?",
        opsi: [
          { t: "Tetap terbuka sampai program selesai", kenapa: "with menjalankan pekerjaan keluarnya walaupun ada error." },
          { t: "Ditutup, lalu error diteruskan", benar: true, kenapa: "Menutup berkas tidak menelan error, jadi programmu tetap tahu ada masalah." },
          { t: "Ditutup dan error hilang", kenapa: "Berkas tidak menelan error. Itu hanya dilakukan context manager seperti suppress." },
        ],
      },
      latihan: ["py-04-18"],
    },
    {
      title: "Harga 34,900 terpotong jadi dua",
      isi: [
        `<p>Berkas pemasok ini <b>CSV</b>: tabel berbentuk teks, nilai antarkolom dipisah koma. Kalau begitu, pecah saja tiap baris di komanya? Coba pada baris 8:</p>`,
        { lang: "py", code: `import csv

baris = '8,"TK10476 ","34,900",29/09/2025,CV Mekar Abadi'
print(len(baris.split(",")), baris.split(","))
for kolom in csv.reader([baris]):
    print(len(kolom), kolom)`, note: "<code>.split(\",\")</code> memberi 6 potong, padahal kolomnya 5: harga <code>34,900</code> terbelah dan tanda kutipnya ikut. <code>csv.reader</code> memberi 5 kolom yang benar." },
        `<p>Di CSV, nilai yang berisi koma dibungkus kutip ganda, dan kutip di dalam nilai ditulis dua kali (<code>""</code>). Modul bawaan <code>csv</code> paham aturan itu. <code>csv.reader</code> menerima berkas atau list berisi teks, dan setiap barisnya menjadi list.</p>
<p>Lebih enak lagi <code>csv.DictReader</code>: baris header dipakai sebagai nama kolom, dan setiap baris berikutnya menjadi dict. Kamu menulis <code>b["price_text"]</code>, bukan <code>b[2]</code>, sehingga kode tetap benar walaupun urutan kolomnya berubah. Kalau sebuah baris lebih pendek dari header, kolom yang kurang diisi None.</p>`,
        { lang: "py", code: `import csv

with open("/data/raw/supplier_price_upload.csv", encoding="utf-8", newline="") as f:
    for b in csv.DictReader(f):
        if b["row_no"] == "2" or b["row_no"] == "8":
            print(b["row_no"], [b["price_text"]], b["price_text"] == "", b["price_text"] is None)`, note: "Baris 2 harganya kosong: yang terbaca teks kosong <code>''</code>, bukan None. Nomor baris pun teks, jadi dibandingkan dengan <code>\"2\"</code>." },
        `<p>Dua hal yang wajib diingat. <b>Semua nilai terbaca sebagai teks</b>, termasuk angka, jadi kamu sendiri yang memakai <code>int()</code> atau <code>float()</code>. Dan sel kosong menjadi <code>''</code>.</p>
<p>Perhatikan juga <code>newline=""</code>. Dokumentasi Python memintanya untuk membaca dan menulis CSV, karena modul <code>csv</code> mengurus ganti baris sendiri. Tanpa itu, nilai berkutip yang berisi ganti baris tidak terbaca benar, dan di Windows hasil tulisan mendapat karakter <code>\\r</code> ekstra di tiap baris.</p>`,
      ],
      cek: {
        q: "Dari <code>DictReader</code>, baris 1 punya <code>row_no</code> \"1\" dan baris 8 \"8\". Kamu menulis <code>b[\"row_no\"] + b[\"row_no\"]</code> untuk baris 8. Apa hasilnya?",
        opsi: [
          { t: "16", kenapa: "Itu kalau nilainya angka. Modul <code>csv</code> tidak mengubah tipe." },
          { t: "Teks \"88\"", benar: true, kenapa: "Teks ditambah teks disambung. Pakai <code>int()</code> dulu kalau mau menjumlah." },
          { t: "<code>TypeError</code>", kenapa: "Menambah teks dengan teks sah. Error baru muncul kalau teks ditambah angka." },
        ],
      },
      latihan: ["py-04-02", "py-04-07"],
    },
    {
      title: "Bisa kirim berkas yang sudah bersih?",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Buyer, chat</b><p>Can you turn this morning's supplier file into a clean CSV? Please keep every row, even the ones with a missing price.</p></blockquote>
<p>Kata penentunya <i>keep every row</i>: tidak ada baris yang dibuang, termasuk yang harganya kosong. Isinya perlu dirapikan dulu. Contoh yang ada di berkas: kode <code>" tk-10931"</code>, <code>"TK10812 "</code>, dan <code>TK-10280</code>; harga <code>Rp 63.900</code>, <code>229.900</code>, <code>"34,900"</code>, <code>"Rp141.900,00"</code>, <code>192900</code>; pemasok <code>" pt sumber elektronik"</code> dan <code>"CV MEKAR ABADI "</code>.</p>`,
        { tabel: "select row_no, sku_text, price_text, effective_date_text, supplier from raw.supplier_price_upload where row_no in (1, 2, 8, 9, 11) order by row_no",
          judul: "Lima dari 61 baris", kolom: ["Baris", "Kode produk", "Harga", "Berlaku", "Pemasok"] },
        `<p>Kode produk berspasi dan berhuruf kecil, harga punya beberapa gaya, tanggal ada dua format (27 baris <code>DD/MM/YYYY</code>, sisanya <code>YYYY-MM-DD</code>), dan nama pemasok tidak seragam. Titik dan koma di harga dianggap pemisah ribuan, dan <code>,00</code> di ujung dianggap sen nol. Keputusan ini sudah dicek ke data: pada 56 baris yang harganya terisi dan kodenya ada di <code>app.products</code>, hasilnya 94% sampai 112% dari harga daftar produk (<code>list_price</code>). Kalau titik dianggap desimal, <code>229.900</code> menjadi 229,9 rupiah, jauh dari harga produknya.</p>
<p>Dua metode teks baru: <code>.removesuffix(akhiran)</code> membuang akhiran kalau ada, <code>.removeprefix(awalan)</code> membuang awalan kalau ada. <code>.startswith()</code> memeriksa awalan. Untuk menulis, <code>csv.DictWriter(f, fieldnames=[...])</code> kebalikan dari DictReader: <code>fieldnames</code> menentukan urutan kolom, <code>.writeheader()</code> menulis header. Kalau datamu berbentuk list, ada <code>csv.writer(f)</code> dengan <code>.writerow(list)</code>, yang memberi kutip sendiri pada nilai berisi koma.</p>`,
        { lang: "py", code: `import csv

def bersihkan_sku(teks):
    sku = teks.strip().upper()
    if not sku.startswith("TK-"):
        sku = "TK-" + sku.removeprefix("TK")
    return sku

def bersihkan_harga(teks):
    t = teks.replace("Rp", "").strip().removesuffix(",00")
    if t == "" or t == "N/A":
        return None
    return int(t.replace(".", "").replace(",", ""))

def bersihkan_tanggal(teks):
    t = teks.strip()
    if "/" in t:
        bagian = t.split("/")
        t = f"{bagian[2]}-{bagian[1]}-{bagian[0]}"
    return t

hasil = []
with open("/data/raw/supplier_price_upload.csv", encoding="utf-8", newline="") as f:
    for b in csv.DictReader(f):
        hasil.append({
            "row_no": int(b["row_no"]),
            "sku": bersihkan_sku(b["sku_text"]),
            "harga": bersihkan_harga(b["price_text"]),
            "tanggal_berlaku": bersihkan_tanggal(b["effective_date_text"]),
            "pemasok": b["supplier"].strip().upper(),
        })

kolom = ["row_no", "sku", "harga", "tanggal_berlaku", "pemasok"]
with open("/kerja/harga_bersih.csv", "w", encoding="utf-8", newline="") as f:
    penulis = csv.DictWriter(f, fieldnames=kolom)
    penulis.writeheader()
    for h in hasil:
        penulis.writerow(h)

print("ditulis:", len(hasil), "tanpa harga:", len([h for h in hasil if h["harga"] is None]))
with open("/kerja/harga_bersih.csv", encoding="utf-8", newline="") as f:
    for nomor, baris in enumerate(f):
        if nomor < 4:
            print(baris.strip())`, note: "61 baris ditulis, satu tanpa harga (baris 2), dan None ditulis sebagai sel kosong. Tidak ada tanda N/A di berkas hari ini; pemeriksaannya disiapkan untuk kiriman berikutnya." },
        `<p>Berkas ini juga berisi kode produk yang dikirim dua kali. Di soal, kamu menghitung berapa kode yang benar-benar berbeda.</p>`,
      ],
      cek: {
        q: "Untuk harga kosong, rekanmu mengusulkan menulis <code>0</code> supaya kolomnya selalu angka. Apa risikonya?",
        opsi: [
          { t: "Tidak ada, 0 dan kosong artinya sama", kenapa: "0 berarti harganya nol rupiah. Kosong berarti harganya belum diketahui." },
          { t: "Produknya terlihat gratis di laporan", benar: true, kenapa: "Biarkan kosong dan laporkan barisnya, supaya pemasok bisa melengkapi." },
          { t: "<code>DictWriter</code> menolak angka 0", kenapa: "Angka 0 bisa ditulis seperti angka lain." },
        ],
      },
      latihan: ["py-04-13", "py-04-08"],
    },
    {
      title: "Sistem tujuan minta titik koma, dan kolomnya berlebih",
      isi: [
        `<p>Sistem tujuan hanya mau berkas yang dipisah titik koma, karena angkanya memakai koma desimal. Selain <code>DictReader</code>, modul <code>csv</code> punya <code>reader</code> dan <code>writer</code> yang bekerja dengan list, dan keduanya menerima <code>delimiter</code>.</p>`,
        { lang: "py", code: `import csv

with open("/kerja/pisah.csv", "w", encoding="utf-8", newline="") as f:
    penulis = csv.writer(f, delimiter=";")
    penulis.writerow(["sku", "harga", "catatan"])
    penulis.writerow(["TK-10931", "63,9", 'ukuran 6"; hijau'])

with open("/kerja/pisah.csv", encoding="utf-8", newline="") as f:
    print(f.read().strip())

with open("/kerja/pisah.csv", encoding="utf-8", newline="") as f:
    pembaca = csv.reader(f, delimiter=";")
    header = next(pembaca)
    baris = next(pembaca)
    print(header)
    print(baris[2])`, note: "Nilai yang berisi titik koma atau kutip dibungkus otomatis, dan kutip di dalamnya digandakan. <code>next(pembaca)</code> mengambil satu baris berikutnya, di sini header lalu baris pertama." },
        `<p>Dengan <code>reader</code> kamu mengambil kolom menurut nomor (<code>baris[2]</code>), sehingga urutan kolom yang berubah merusak hasil tanpa pesan. Karena itu <code>DictReader</code> lebih aman untuk berkas dari luar.</p>
<h3>DictWriter pemilih kolom</h3>
<p><code>DictWriter</code> menolak dict yang punya kunci di luar <code>fieldnames</code>. Itu melindungimu dari kolom yang diam-diam hilang. Kalau memang hanya sebagian kolom yang dikirim, tulis <code>extrasaction="ignore"</code>. Kunci yang tidak ada di dict diisi <code>restval</code> (bawaannya kosong).</p>`,
        { lang: "py", code: `import csv

baris = {"sku": "TK-10931", "harga": 63900, "catatan": "cek"}
with open("/kerja/pilih.csv", "w", encoding="utf-8", newline="") as f:
    penulis = csv.DictWriter(f, fieldnames=["sku", "harga", "gudang"],
                             extrasaction="ignore", restval="-")
    penulis.writeheader()
    penulis.writerow(baris)

with open("/kerja/pilih.csv", encoding="utf-8", newline="") as f:
    print(f.read())`, note: "Kolom <code>catatan</code> tidak ikut, kolom <code>gudang</code> diisi tanda pengganti." },
        { lang: "py", code: `import csv

with open("/kerja/x.csv", "w", encoding="utf-8", newline="") as f:
    csv.DictWriter(f, fieldnames=["sku"]).writerow({"sku": "TK-1", "harga": 1})`, galat: "ValueError" },
      ],
      cek: {
        q: "<code>DictWriter</code> menerima dict dengan satu kunci lebih banyak daripada <code>fieldnames</code>, tanpa <code>extrasaction</code>. Apa hasilnya?",
        opsi: [
          { t: "Kolom tambahan ditulis di ujung", kenapa: "Kolom yang ditulis hanya yang ada di fieldnames, tidak pernah bertambah." },
          { t: "Error <code>ValueError</code>", benar: true, kenapa: "Bawaan extrasaction adalah raise, supaya data tidak hilang tanpa diketahui." },
          { t: "Kunci itu dibuang diam-diam", kenapa: "Kunci dibuang diam-diam hanya kalau kamu menulis extrasaction=\"ignore\" sendiri." },
        ],
      },
      latihan: ["py-04-19", "py-04-20"],
    },
    {
      title: "Apakah berkasnya lengkap?",
      isi: [
        `<p>Aplikasi juga mengirim ekspor semua pesanan, <code>orders.csv</code>. Sebelum dipakai, atasanmu ingin bukti bahwa isinya cocok dengan database. Caranya: hitung per status dari berkas, lalu bandingkan dengan SQL. Mulai dari delapan pesanan Sabtu yang kecil.</p>`,
        { lang: "py", code: `import csv

jumlah = {}
ongkir = {}
with open("/data/app/orders.csv", encoding="utf-8", newline="") as f:
    for b in csv.DictReader(f):
        nomor = int(b["order_id"])
        if nomor >= 104487 and nomor <= 104494:
            s = b["status"]
            jumlah[s] = jumlah.get(s, 0) + 1
            ongkir[s] = ongkir.get(s, 0) + int(b["shipping_fee"])

for s in sorted(jumlah):
    print(s, jumlah[s], ongkir[s])`, note: "Ketiga ongkir itu berjumlah 84000, sama dengan hasil SQL untuk delapan pesanan ini." },
        `<p><code>.get(s, 0) + 1</code> adalah cara menghitung per kelompok yang sudah kamu kenal, dan <code>int()</code> wajib karena ongkir terbaca sebagai teks. Kalau <code>int(...)</code> dilupakan, <code>0 + \"15000\"</code> memberi <code>TypeError</code>, dan <code>\"15000\" + \"15000\"</code> menyambung menjadi <code>\"1500015000\"</code>. Kunci dibaca menurut nama, <code>baris[\"status\"]</code>, bukan <code>baris[4]</code>. Angka kecilnya cocok, jadi buang syarat nomornya dan hitung seluruh berkas:</p>`,
        { lang: "py", code: `import csv

jumlah = {}
with open("/data/app/orders.csv", encoding="utf-8", newline="") as f:
    for b in csv.DictReader(f):
        jumlah[b["status"]] = jumlah.get(b["status"], 0) + 1

for s in sorted(jumlah, key=lambda s: jumlah[s], reverse=True):
    print(s, jumlah[s])
print(sum(jumlah.values()))`, note: "<code>key=lambda s: jumlah[s]</code> membuat urutannya menurut jumlah, bukan abjad. Totalnya 12007, sama dengan <code>select count(*) from app.orders</code>. Apakah itu memang semua pesanan? Tanyakan ke database:" },
        { sql: `select status, count(*) as jumlah
from app.orders
group by status
order by jumlah desc`, note: "Lima angkanya sama persis. Itu bukti cepat bahwa berkas yang kamu baca tidak terpotong." },
        `<aside class="kerja"><p>Mencocokkan hitungan berkas dengan sumbernya sebelum data dipakai adalah kebiasaan yang murah. Kalau beda, kamu tahu pagi itu juga, bukan setelah laporan dikirim.</p></aside>`,
      ],
      cek: {
        q: "Hitunganmu dari berkas 11.000 pesanan, sedangkan database 12.007. Skripmu selesai tanpa error. Apa langkah pertamamu?",
        opsi: [
          { t: "Pakai saja, karena tidak ada error", kenapa: "Berkas yang terpotong tetap bisa dibaca tanpa error." },
          { t: "Periksa dulu apakah ekspornya lengkap", benar: true, kenapa: "Selisih sebanyak itu harus dijelaskan dulu sebelum datanya dipakai." },
          { t: "Tambahkan 1.007 pesanan ke hasil", kenapa: "Menambal angka menyembunyikan masalah. Kamu tidak tahu pesanan mana yang hilang." },
        ],
      },
      latihan: ["py-04-05", "py-04-06"],
    },
    {
      title: "Aplikasi mengirim pesanan dalam JSON",
      isi: [
        `<p>Kiriman dari aplikasi bentuknya lain. Satu pesanan berisi beberapa barang, dan itu sulit dimuat dalam satu baris tabel. Untuk data bertingkat seperti ini dipakai <b>JSON</b>, format teks yang banyak dipakai API (alamat web yang mengirim data ke program). Ini pesanan 104490:</p>`,
        { lang: "py", code: `import json

teks = """{"order_id": 104490, "status": "completed", "voucher_code": "GRATISONGKIR",
 "handled_by": null, "shipping_fee": 0, "items": [
   {"product_name": "Earphone Bluetooth Satria Biru", "qty": 1, "unit_price": 450900},
   {"product_name": "Wajan Anti Lengket 26cm Cendana Hijau", "qty": 1, "unit_price": 339900},
   {"product_name": "Toples Kaca 1L Lumbung", "qty": 3, "unit_price": 147900}]}"""

pesanan = json.loads(teks)
print(type(pesanan), pesanan["handled_by"])
print(pesanan["items"][1]["product_name"])
total = 0
for b in pesanan["items"]:
    total += b["qty"] * b["unit_price"]
print(total)`, note: "Total barangnya 1234500. Teks bertanda kutip tiga boleh berbaris-baris." },
        `<p><code>json.loads</code> mengubah teks JSON menjadi nilai Python. Objek <code>{…}</code> menjadi dict, larik <code>[…]</code> menjadi list, <code>null</code> menjadi None, <code>true</code> dan <code>false</code> menjadi True dan False, dan angka langsung menjadi int atau float. <code>pesanan["items"][1]["product_name"]</code> dibaca: kunci items, barang kedua, kunci product_name.</p>
<h3>Menyimpan kembali</h3>
<p>Arah sebaliknya <code>json.dumps(nilai)</code>. Yang berakhiran <i>s</i> (<i>string</i>) bekerja dengan teks, yang tanpa <i>s</i> (<code>json.dump(nilai, f)</code>, <code>json.load(f)</code>) dengan berkas.</p>`,
        { lang: "py", code: `import json

data = {"order_id": 104490, "catatan": "Harga £12", "handled_by": None}
print(json.dumps(data))

with open("/kerja/pesanan.json", "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2, ensure_ascii=False)
with open("/kerja/pesanan.json", encoding="utf-8") as f:
    print(f.read())
with open("/kerja/pesanan.json", encoding="utf-8") as f:
    print(json.load(f)["handled_by"])`, note: "Tanpa <code>ensure_ascii=False</code>, £ ditulis sebagai kode <code>\\u00a3</code>. <code>indent=2</code> membuatnya menjorok rapi. None menjadi <code>null</code> lalu kembali None." },
        `<p>JSON hanya menerima kutip ganda. Teks berkutip tunggal membuat <code>loads</code> gagal dengan <code>JSONDecodeError</code> (sejenis ValueError). Tanggal dari <code>datetime</code> membuat <code>dumps</code> gagal dengan TypeError, jadi ubah dulu dengan <code>str()</code>.</p>`,
      ],
      cek: {
        q: "Aplikasi mengirim <code>\"voucher_code\": null</code>, sedangkan ekspor CSV untuk pesanan yang sama punya sel kosong. Kamu memeriksa <code>if voucher is None</code>. Apa yang terjadi?",
        opsi: [
          { t: "Benar untuk keduanya", kenapa: "Sel kosong CSV terbaca <code>''</code>, yang bukan None." },
          { t: "Benar untuk JSON, salah untuk CSV", benar: true, kenapa: "Samakan dulu, misalnya <code>voucher or None</code>, karena teks kosong dianggap False." },
          { t: "Salah untuk keduanya", kenapa: "<code>json.loads</code> memang mengubah <code>null</code> menjadi None." },
        ],
      },
      latihan: ["py-04-09", "py-04-10"],
    },
    {
      title: "Satu pesanan dari tiga berkas",
      isi: [
        `<p>Layanan pelanggan minta pesanan 100002 dalam satu dokumen JSON, seperti yang dikirim API. Datanya tersebar di tiga berkas CSV: <code>orders</code>, <code>order_items</code>, dan <code>products</code>, persis seperti tiga tabel di database. Kamu menyatukannya di Python.</p>`,
        { lang: "py", code: `import csv
import json

nama = {}
with open("/data/app/products.csv", encoding="utf-8", newline="") as f:
    for p in csv.DictReader(f):
        nama[p["product_id"]] = p["product_name"]

with open("/data/app/orders.csv", encoding="utf-8", newline="") as f:
    for o in csv.DictReader(f):
        if o["order_id"] == "100002":
            pesanan = {"order_id": 100002, "voucher_code": o["voucher_code"] or None,
                       "shipping_fee": int(o["shipping_fee"]), "items": []}
            break

with open("/data/app/order_items.csv", encoding="utf-8", newline="") as f:
    for i in csv.DictReader(f):
        if i["order_id"] == "100002":
            pesanan["items"].append({"product_name": nama[i["product_id"]],
                                     "qty": int(i["qty"]),
                                     "unit_price": int(float(i["unit_price"]))})

with open("/kerja/pesanan_100002.json", "w", encoding="utf-8") as f:
    json.dump(pesanan, f, indent=2, ensure_ascii=False)
with open("/kerja/pesanan_100002.json", encoding="utf-8") as f:
    dokumen = json.load(f)
print(dokumen["voucher_code"], len(dokumen["items"]))
print(dokumen["items"][1]["product_name"])`, note: "Dict <code>nama</code> menggantikan JOIN ke produk. <code>o[\"voucher_code\"] or None</code> mengubah sel kosong menjadi None, yang ditulis sebagai <code>null</code> di JSON. <code>int(float(...))</code> dipakai karena harga di CSV bisa berbentuk desimal seperti <code>31900.00</code>." },
        `<h3>Kunci yang tidak selalu ada</h3>
<p>Respons API sering tidak seragam: <code>address</code> ada di satu pesanan, tidak ada di pesanan lain. Rantai <code>["a"]["b"]</code> berhenti dengan <code>KeyError</code>. <code>.get()</code> dengan pengganti dict kosong membuat rantai tetap jalan.</p>`,
        { lang: "py", code: `respons = [{"order_id": 1, "address": {"city": "Medan"}},
           {"order_id": 2},
           {"order_id": 3, "address": None}]
for r in respons:
    alamat = r.get("address") or {}
    print(r["order_id"], alamat.get("city", "tidak diisi"))`, note: "Baris ketiga punya <code>address</code> bernilai null. <code>r.get(\"address\", {})</code> saja tidak cukup di situ, karena kuncinya ada dengan isi None. Karena itu dipakai <code>or {}</code>." },
        `<div class="tw"><table class="t"><tr><th>JSON</th><th>Python</th></tr>
<tr><td>objek <code>{"a": 1}</code></td><td>dict</td></tr>
<tr><td>larik <code>[1, 2]</code></td><td>list (tuple juga ditulis sebagai larik)</td></tr>
<tr><td>teks <code>"web"</code></td><td>str</td></tr>
<tr><td>angka bulat, desimal</td><td>int, float</td></tr>
<tr><td><code>true</code>, <code>false</code></td><td>True, False</td></tr>
<tr><td><code>null</code></td><td>None</td></tr></table></div>`,
      ],
      cek: {
        q: "Sebuah respons punya <code>{\"address\": null}</code>. Apa hasil <code>r.get(\"address\", {}).get(\"city\")</code>?",
        opsi: [
          { t: "None", kenapa: "get() pertama mengembalikan None yang tersimpan, bukan dict kosong." },
          { t: "<code>AttributeError</code>", benar: true, kenapa: "None tidak punya .get(). Tulis <code>(r.get(\"address\") or {})</code>." },
          { t: "Teks kosong", kenapa: "Tidak ada yang membuat teks kosong di sini." },
        ],
      },
      latihan: ["py-04-21"],
    },
    {
      title: "Pesanan hari ini terus bertambah",
      isi: [
        `<p>Sepanjang 31 Oktober 2025, aplikasi terus menambah pesanan. Satu berkas JSON biasa berisi satu nilai utuh, dan menurut dokumentasi Python, memanggil <code>json.dump</code> berkali-kali ke berkas yang sama menghasilkan berkas yang tidak sah.</p>
<p>Jalan keluarnya <b>JSON Lines</b>: setiap baris satu objek JSON lengkap, biasanya dengan akhiran <code>.jsonl</code>. Menambah data cukup dengan mode <code>"a"</code>, dan membacanya baris demi baris dengan <code>json.loads</code>.</p>`,
        { lang: "py", code: `import csv
import json

with open("/data/app/orders.csv", encoding="utf-8", newline="") as f_in, \\
     open("/kerja/pesanan_2025-10-31.jsonl", "w", encoding="utf-8") as f_out:
    for o in csv.DictReader(f_in):
        if o["order_ts"].startswith("2025-10-31"):
            baris = {"order_id": int(o["order_id"]), "status": o["status"]}
            f_out.write(json.dumps(baris) + "\\n")

jumlah = 0
per_status = {}
with open("/kerja/pesanan_2025-10-31.jsonl", encoding="utf-8") as f:
    for nomor, baris in enumerate(f):
        objek = json.loads(baris)
        if nomor == 0:
            print(baris.strip())
        jumlah = jumlah + 1
        per_status[objek["status"]] = per_status.get(objek["status"], 0) + 1
print(jumlah, per_status)`, note: "Satu baris berkas adalah satu objek JSON utuh, jadi baris pertama bisa dibaca tanpa menunggu sisanya. Dari 17 pesanan hari itu, 14 masih berjalan: 11 processing dan 3 shipped. Angka 17 cocok dengan <code>select count(*) from app.orders where order_ts::date = date '2025-10-31'</code>." },
        `<p>Dua hal baru di kodenya. Satu <code>with</code> boleh membuka dua berkas, dipisah koma. Garis miring terbalik di ujung baris menyambung pernyataan ke baris berikutnya.</p>
<p>Pembacaannya hanya memegang satu baris pada satu waktu, jadi cara ini tetap jalan ketika berkasnya membesar. Kalau mau memeriksa berkas seperti ini dari terminal, <code>python -m json.tool</code> punya opsi <code>--json-lines</code>.</p>`,
      ],
      cek: {
        q: "Rekanmu membaca berkas <code>.jsonl</code> berisi 17 baris dengan <code>json.load(f)</code>. Apa yang terjadi?",
        opsi: [
          { t: "Mendapat list berisi 17 dict", kenapa: "<code>json.load</code> mengharapkan satu nilai JSON di seluruh berkas." },
          { t: "Error <code>JSONDecodeError</code>", benar: true, kenapa: "Setelah objek pertama masih ada teks. Ulangi per baris dengan <code>json.loads</code>." },
          { t: "Hanya pesanan pertama yang terbaca", kenapa: "Sisanya tidak dibuang diam-diam; Python menolaknya dengan error." },
        ],
      },
      latihan: ["py-04-11"],
    },
    {
      title: "Skripnya jalan di laptopmu. Di server?",
      isi: [
        `<p>Besok skrip ini dipindah ke server, dengan folder dan database yang lain. Alamat berkas yang disusun dari potongan teks mudah salah, misalnya <code>\"/data\" + \"app\"</code> tanpa garis miring, jadi pakai <code>Path</code> dari modul <code>pathlib</code>: <code>from pathlib import Path</code>.</p>`,
        { lang: "py", code: `from pathlib import Path

berkas = Path("/data") / "raw" / "supplier_price_upload.csv"
print(berkas.name, berkas.stem, berkas.suffix, berkas.parent)
print(berkas.exists())
for p in sorted(Path("/data/raw").glob("*.csv")):
    print(p.stem)

keluaran = Path("/kerja") / "bersih" / "2025-10-31"
keluaran.mkdir(parents=True, exist_ok=True)
with open(keluaran / "ringkas.txt", "w", encoding="utf-8") as f:
    f.write("selesai\\n")
print(sorted(Path("/kerja/bersih").glob("*/*.txt")))`, note: "Tanda <code>/</code> menyambung bagian alamat. <code>.stem</code> nama tanpa akhiran, <code>.suffix</code> akhirannya. Cara yang sama menyusun <code>Path(\"/data\") / \"app\" / \"orders.csv\"</code> atau <code>/kerja/laporan</code>. <code>/data/raw</code> berisi 5 berkas CSV." },
        `<p><code>.glob("*.csv")</code> mencari berkas sesuai pola, <code>*</code> berarti "teks apa pun". Urutannya tidak dijamin, jadi bungkus dengan <code>sorted()</code>. <code>.mkdir(parents=True, exist_ok=True)</code> membuat folder beserta induknya dan diam kalau sudah ada, seperti <code>mkdir -p</code> di Linux. Tanpa <code>exist_ok=True</code>, folder yang sudah ada memunculkan <code>FileExistsError</code>. Di Windows, Path menerima <code>/</code> maupun <code>\\</code>.</p>
<h3>Yang berbeda di tiap komputer</h3>
<p>Alamat database dan password tidak boleh ditulis di kode. Nilai seperti itu disebut <b>konfigurasi</b>, dan biasanya disimpan di variabel lingkungan, yang di bab Terminal kamu atur dengan <code>$env:NAMA = "nilai"</code>. Python membacanya lewat <code>os.environ</code>, yang berperilaku seperti dict berisi teks. Menurut dokumentasi Python, isinya diambil saat modul <code>os</code> pertama kali dimuat, dan di Windows nama variabelnya menjadi huruf besar. <code>os.getcwd()</code> memberi direktori kerja saat ini. Bentuk umumnya <code>os.environ.get(\"NAMA\", \"bawaan\")</code> untuk nilai yang boleh kosong, dan <code>os.environ[\"NAMA\"]</code> untuk yang wajib.</p>`,
        { lang: "py", code: `import os

host = os.environ.get("TOKOKITA_DB_HOST", "localhost")
print("host:", host)
print("password diatur?", "TOKOKITA_DB_PASSWORD" in os.environ)
os.environ["TOKOKITA_DB_HOST"] = "db-uji"
print("host:", os.environ.get("TOKOKITA_DB_HOST", "localhost"))
print("direktori kerja:", os.getcwd())`, note: "<code>.get()</code> memberi nilai bawaan kalau variabel tidak ada. Mengubah <code>os.environ</code> hanya berlaku untuk program ini dan program yang dijalankannya, bukan jendela PowerShell-mu." },
        `<p>Untuk nilai yang wajib ada, pakai kurung siku, supaya program berhenti dengan <code>KeyError</code> yang jelas. Simpan sebagai <code>muat_harga.py</code> di laptopmu:</p>`,
        { lang: "file", filename: "muat_harga.py", code: `import os

host = os.environ.get("TOKOKITA_DB_HOST", "localhost")
password = os.environ["TOKOKITA_DB_PASSWORD"]  # KeyError kalau belum diatur

print(f"Menyambung ke {host} dengan password {len(password)} karakter")`, note: "Password tidak tertulis di berkas ini dan tidak dicetak, hanya panjangnya." },
        { lang: "shell", code: `$env:TOKOKITA_DB_PASSWORD = "ganti-dengan-password-latihanmu"
python muat_harga.py`, note: "Variabel berlaku di jendela PowerShell itu saja. Di bash: <code>export TOKOKITA_DB_PASSWORD=...</code>." },
        `<aside class="jebak"><p><b>Jangan menulis password, token, atau kunci API di kode.</b> Menurut dokumentasi GitHub, rahasia yang sudah di-commit menjadi bagian riwayat Git dan tetap bisa dibaca walaupun dihapus kemudian, sehingga harus dicabut dan diganti. Kalau memakai berkas <code>.env</code>, cantumkan di <code>.gitignore</code>.</p></aside>`,
      ],
      cek: {
        q: "Skripmu menulis <code>password = os.environ.get(\"TOKOKITA_DB_PASSWORD\", \"Rahasia123\")</code>. Apa masalahnya?",
        opsi: [
          { t: "Tidak ada, password diambil dari variabel lingkungan", kenapa: "Nilai bawaannya tetap password yang tertulis di kode dan masuk ke Git." },
          { t: "Password aslinya tetap tertulis di kode", benar: true, kenapa: "Untuk nilai wajib, pakai <code>os.environ[\"…\"]</code> tanpa nilai bawaan." },
          { t: "<code>os.environ.get</code> tidak menerima nilai bawaan", kenapa: "Menerima. Justru itu yang membuat rahasianya terselip di kode." },
        ],
      },
      latihan: ["py-04-12", "py-04-14"],
    },
    {
      title: "Berkas yang sudah diproses jangan diproses lagi",
      isi: [
        `<p>Skripmu membaca semua CSV di folder <code>masuk</code>. Besok pagi berkas kemarin masih di sana dan akan dihitung dua kali. Kebiasaan yang umum: sesudah berhasil, pindahkan ke folder <code>arsip</code>. Modul <code>shutil</code> menyalin, memindahkan, dan menghapus berkas serta folder.</p>`,
        { lang: "py", code: `import shutil
from pathlib import Path

masuk = Path("/kerja/masuk")
arsip = Path("/kerja/arsip")
masuk.mkdir(exist_ok=True)
arsip.mkdir(exist_ok=True)
(masuk / "harga_1.csv").write_text("sku\\nTK-10931\\n", encoding="utf-8")

for berkas in sorted(masuk.glob("*.csv")):
    shutil.copy(berkas, arsip / ("salinan_" + berkas.name))
    shutil.move(berkas, arsip / berkas.name)

print(sorted(p.name for p in arsip.glob("*")))
print(list(masuk.glob("*")))`, note: "<code>copy</code> meninggalkan aslinya, <code>move</code> memindahkannya. Folder <code>masuk</code> sekarang kosong. <code>write_text()</code> di sini hanya menyiapkan berkas contoh." },
        `<p><code>shutil.copy</code> menyalin isi dan izin berkas; <code>shutil.copy2</code> berusaha menyalin keterangan lain juga, seperti waktu diubah. <code>shutil.rmtree(folder)</code> menghapus folder <b>beserta seluruh isinya</b>, tanpa keranjang sampah. Periksa dulu isi variabel alamatnya sebelum memanggilnya.</p>`,
        { lang: "py", code: `import shutil
from pathlib import Path

tmp = Path("/kerja/tmp/a")
tmp.mkdir(parents=True, exist_ok=True)
(tmp / "x.txt").write_text("x", encoding="utf-8")
shutil.rmtree("/kerja/tmp")
print(Path("/kerja/tmp").exists())`, note: "False: folder dan isinya sudah hilang." },
        `<aside class="jebak"><p>Pindahkan <b>sesudah</b> pemuatan berhasil, bukan sebelum. Kalau skrip gagal di tengah dan berkasnya sudah di arsip, data hari itu hilang dari antrean.</p></aside>`,
      ],
      cek: {
        q: "Urutan mana yang paling aman untuk berkas harian?",
        opsi: [
          { t: "Pindahkan ke arsip, lalu baca dan muat", kenapa: "Kalau pemuatan gagal, berkas tampak sudah selesai." },
          { t: "Baca dan muat, lalu pindahkan kalau berhasil", benar: true, kenapa: "Berkas yang gagal tetap di folder masuk dan bisa diulang." },
          { t: "Hapus berkas sesudah dibaca", kenapa: "Kalau ada kesalahan ditemukan minggu depan, sumbernya sudah tidak ada." },
        ],
      },
      latihan: ["py-04-22"],
    },
    {
      title: "Berkasnya terlalu besar untuk dilampirkan",
      isi: [
        `<p>Berkas teks berisi banyak pengulangan, sehingga bisa dikecilkan jauh. Ada dua bentuk yang sering kamu temui. <b>gzip</b> (akhiran <code>.gz</code>) mengecilkan <b>satu</b> berkas. <b>zip</b> (akhiran <code>.zip</code>) membungkus <b>beberapa</b> berkas dalam satu arsip.</p>`,
        { lang: "py", code: `import gzip
from pathlib import Path

asli = Path("/data/app/orders.csv")
kecil = Path("/kerja/orders.csv.gz")
with gzip.open(kecil, "wt", encoding="utf-8") as f:
    f.write(asli.read_text(encoding="utf-8"))

print(kecil.stat().st_size < asli.stat().st_size / 3)
with gzip.open(kecil, "rt", encoding="utf-8") as f:
    print(f.readline().strip())`, note: "Hasilnya di bawah sepertiga ukuran asli (True), dan baris pertamanya masih terbaca tanpa membuka manual. <code>\"wt\"</code> dan <code>\"rt\"</code> berarti tulis dan baca sebagai teks. Tanpa <code>t</code>, gzip.open bekerja dengan byte. <code>.stat().st_size</code> ukuran berkas dalam byte, <code>.readline()</code> membaca satu baris." },
        `<p>Modul <code>csv</code> (lewat <code>gzip.open</code>) dan banyak alat data bisa membaca berkas gzip. Untuk zip, pakai <code>zipfile.ZipFile</code>:</p>`,
        { lang: "py", code: `import zipfile

with zipfile.ZipFile("/kerja/kirim.zip", "w", compression=zipfile.ZIP_DEFLATED) as z:
    z.write("/data/app/cities.csv", arcname="cities.csv")
    z.writestr("catatan.txt", "2025-10-31\\n")

with zipfile.ZipFile("/kerja/kirim.zip") as z:
    print(z.namelist())
    print(z.read("catatan.txt"))`, note: "<code>arcname</code> menentukan nama di dalam arsip, supaya folder <code>/data/app</code> tidak ikut. <code>read()</code> memberi byte, sehingga tercetak <code>b'...'</code>." },
        `<p>Bawaan <code>ZipFile</code> hanya menyimpan tanpa mengecilkan (<code>ZIP_STORED</code>), jadi sebut <code>ZIP_DEFLATED</code>. <code>extractall()</code> membongkar seluruh isi: jangan dipakai pada arsip dari sumber yang tidak kamu percaya sebelum isinya diperiksa dengan <code>namelist()</code>. <code>shutil.make_archive()</code> membuat zip dari satu folder sekaligus.</p>`,
        { lang: "py", code: `import shutil
from pathlib import Path

folder = Path("/kerja/paket")
folder.mkdir(exist_ok=True)
(folder / "a.txt").write_text("a", encoding="utf-8")
hasil = shutil.make_archive("/kerja/paket_kirim", "zip", folder)
print(hasil)`, note: "Argumen pertama nama tanpa akhiran, lalu format, lalu folder asalnya. Hasilnya alamat berkas zip yang dibuat." },
      ],
      cek: {
        q: "Kamu membuat zip dengan <code>ZipFile(nama, \"w\")</code> tanpa <code>compression</code>. Apa yang kamu dapat?",
        opsi: [
          { t: "Zip yang mengecilkan berkas seperti biasa", kenapa: "Bawaannya adalah ZIP_STORED, yang menyimpan berkas tanpa mengecilkannya sama sekali." },
          { t: "Zip berisi berkas utuh tanpa pengecilan", benar: true, kenapa: "Tanpa pengaturan, isinya hanya disimpan. Sebut <code>compression=zipfile.ZIP_DEFLATED</code> supaya benar-benar dikecilkan." },
          { t: "Error, karena compression wajib", kenapa: "compression boleh tidak diisi, dan Python memakai nilai bawaannya." },
        ],
      },
      latihan: ["py-04-23", "py-04-24"],
    },
  ],
  perintah: [
    { kelompok: "Berkas teks", bentuk: "with open(alamat, mode, encoding=\"utf-8\") as f:", arti: "Membuka berkas dan menutupnya otomatis. Mode r baca, w menghapus isi lama, a menambah." },
    { bentuk: "f.write(teks)\nf.read()\nf.readline()\nfor baris in f:", arti: "Menulis (tanpa ganti baris otomatis), membaca seluruh isi, satu baris, atau per baris." },
    { bentuk: "open(alamat, \"rb\")", arti: "Membaca byte mentah, tanpa encoding." },
    { bentuk: "teks.encode(\"utf-8\")\nteks.startswith(awalan)", arti: "Melihat byte teks, dan memeriksa awalannya." },
    { bentuk: "teks.removesuffix(akhiran)\nteks.removeprefix(awalan)", arti: "Membuang akhiran atau awalan kalau ada." },
    { kelompok: "CSV", bentuk: "import csv\nfor b in csv.DictReader(f):", arti: "Setiap baris menjadi dict. Semua nilai teks, sel kosong ''. Buka dengan newline=\"\"." },
    { bentuk: "import csv\npembaca = csv.reader(f, delimiter=\";\")\nnext(pembaca)", arti: "Setiap baris menjadi list; next() mengambil satu baris." },
    { bentuk: "import csv\nw = csv.writer(f)\nw.writerow(daftar)", arti: "Menulis baris dari list; nilai berisi pemisah dibungkus kutip." },
    { bentuk: "import csv\nw = csv.DictWriter(f, fieldnames=[...], extrasaction=\"ignore\", restval=\"\")\nw.writeheader()\nw.writerow(kamus)", arti: "Menulis dari dict. Tanpa extrasaction, kunci berlebih memberi ValueError." },
    { kelompok: "JSON", bentuk: "import json\njson.loads(teks)\njson.load(f)", arti: "Teks atau berkas JSON menjadi dict dan list." },
    { bentuk: "import json\njson.dumps(nilai)\njson.dump(nilai, f, indent=2, ensure_ascii=False)", arti: "Menjadi teks atau ditulis ke berkas. Tanggal harus diubah dengan str() dulu." },
    { bentuk: "dokumen[\"items\"][1][\"product_name\"]\n(d.get(\"a\") or {}).get(\"b\")", arti: "Mengambil nilai bertingkat, dan cara aman kalau kuncinya kosong atau null." },
    { bentuk: "import json\nfor baris in f:\n    objek = json.loads(baris)", arti: "JSON Lines: satu objek per baris, bisa ditambah dengan mode a." },
    { kelompok: "Alamat dan folder", bentuk: "from pathlib import Path\nPath(\"/data\") / \"raw\"", arti: "Menyusun alamat. .name, .stem, .suffix, .parent mengambil bagiannya." },
    { bentuk: "p.exists()\np.glob(\"*.csv\")\np.mkdir(parents=True, exist_ok=True)", arti: "Memeriksa, mencari sesuai pola (urutkan dengan sorted), dan membuat folder." },
    { bentuk: "p.read_text(encoding=\"utf-8\")\np.write_text(teks, encoding=\"utf-8\")\np.unlink()\np.stat().st_size", arti: "Baca dan tulis sekaligus, hapus berkas, ukuran dalam byte." },
    { bentuk: "import shutil\nshutil.copy(a, b)\nshutil.move(a, b)\nshutil.rmtree(folder)", arti: "Menyalin, memindahkan, menghapus folder beserta isinya tanpa bisa dibatalkan." },
    { bentuk: "import shutil\nshutil.make_archive(nama, \"zip\", folder)", arti: "Membuat zip dari satu folder." },
    { bentuk: "import gzip\ngzip.open(berkas, \"wt\", encoding=\"utf-8\")", arti: "Mengecilkan satu berkas. rt membaca sebagai teks; bawaannya byte." },
    { bentuk: "import zipfile\nzipfile.ZipFile(nama, \"w\", compression=zipfile.ZIP_DEFLATED)", arti: "Arsip beberapa berkas: .write, .writestr, .namelist, .read. Tanpa compression tidak mengecilkan." },
    { kelompok: "Lain-lain", bentuk: "import tempfile\nwith tempfile.TemporaryDirectory() as folder:", arti: "Folder sementara yang terhapus sendiri." },
    { bentuk: "import contextlib\nwith contextlib.suppress(FileNotFoundError):", arti: "Menelan jenis error tertentu di dalam blok." },
    { bentuk: "import os\nos.environ.get(\"NAMA\", \"bawaan\")\nos.environ[\"NAMA\"]\nos.getcwd()", arti: "Konfigurasi dari variabel lingkungan dan folder kerja. Rahasia tidak ditulis di kode." },
    { kelompok: "Di terminal", bentuk: "$env:NAMA = \"nilai\"\npython skrip.py\npython -m json.tool --json-lines", arti: "Mengatur variabel (PowerShell), menjalankan skrip, memeriksa JSON Lines.", lain: true },
  ],
  tsql: [],
  summary: [
    "Selalu tulis <code>encoding=\"utf-8\"</code> di <code>open()</code>. Di Python 3.14 di Windows, bawaannya ANSI code page (misalnya cp1252), bukan UTF-8.",
    "<code>with open(...) as f:</code> menutup berkas begitu blok selesai, termasuk saat error. Mode <code>\"w\"</code> menghapus isi lama, <code>\"a\"</code> menambah di akhir.",
    "Ulangi objek berkas dengan <code>for</code> untuk membaca baris demi baris tanpa memuat seluruh berkas ke memori.",
    "Modul <code>csv</code> memahami nilai berkutip. Buka berkas dengan <code>newline=\"\"</code>. Semua nilai terbaca sebagai teks, dan sel kosong menjadi <code>''</code>, bukan None.",
    "<code>json.loads</code>/<code>json.load</code> membaca, <code>json.dumps</code>/<code>json.dump</code> menulis. <code>null</code> ↔ None, <code>true</code> ↔ True. Pakai <code>indent</code> dan <code>ensure_ascii=False</code> untuk teks yang mudah dibaca.",
    "JSON Lines menyimpan satu objek JSON per baris, sehingga bisa ditambah dan dibaca baris demi baris.",
    "<code>Path</code> menyusun alamat dengan <code>/</code>, dan punya <code>.exists()</code>, <code>.glob()</code>, <code>.mkdir(parents=True, exist_ok=True)</code>, <code>.stem</code>, <code>.suffix</code>.",
    "<code>utf-8-sig</code> melewati BOM. <code>with</code> bekerja dengan context manager apa pun.",
    "<code>DictWriter</code> menolak kunci berlebih kecuali <code>extrasaction=\"ignore\"</code>. Pemisah lain diatur dengan <code>delimiter</code>.",
    "Pindahkan berkas sesudah berhasil dimuat. <code>gzip</code> untuk satu berkas, <code>zipfile</code> (dengan <code>ZIP_DEFLATED</code>) untuk banyak.",
    "Konfigurasi dan rahasia dibaca dari <code>os.environ</code>, tidak ditulis di kode.",
  ],
  drills,
};
