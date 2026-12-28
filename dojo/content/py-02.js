// Bab 2 Python: alur program (if, for, while, break, continue, pass) dan koleksi (list, tuple, dict, set),
// enumerate, zip, sum/min/max, comprehension, list of dict, dan padanannya di SQL.
// Fakta tentang Python dicek lewat Context7 (/python/cpython: Doc/tutorial/controlflow.rst,
// Doc/tutorial/datastructures.rst, Doc/tutorial/introduction.rst, Doc/builtins/functions.rst, Doc/builtins/stdtypes.rst);
// fakta tentang PostgreSQL lewat Context7 (/websites/postgresql/18).
// Kasus: delapan pesanan Sabtu, 21 September 2024 (order_id 104487–104494).
import { drills } from "./soal/py-02.js";

export default {
  id: "py-02",
  part: "python",
  title: "Alur program dan koleksi: if, for, list, dict, set",
  topik: "if, match, for, while, list, tuple, dict, set, salinan, sorted key=, Counter, defaultdict, comprehension, enumerate, zip",
  lead: "Tim operasional TokoKita memintamu memeriksa delapan pesanan dari satu hari Sabtu: mana yang harus ditindaklanjuti, berapa ongkirnya per channel, dan dari kota mana saja pembelinya. Di SQL kamu menjawabnya dengan WHERE dan GROUP BY. Di bab ini kamu menjawabnya dengan Python, sambil belajar membuat program memilih dan mengulang.",
  minutes: 130,
  goals: [
    "Memilih blok kode yang dijalankan dengan <code>if</code>, <code>elif</code>, dan <code>else</code>, dan menulis indentasi dengan benar.",
    "Mengulang kode dengan <code>for</code> dan <code>while</code>, lalu mengendalikannya dengan <code>break</code> dan <code>continue</code>.",
    "Menyimpan dan mengolah data dengan list, tuple, dict, dan set.",
    "Mencocokkan satu nilai dengan beberapa kemungkinan lewat <code>match</code>.",
    "Menyisipkan, membuang, dan mencari isi list, serta mengiris dengan langkah.",
    "Menjelaskan nilai yang bisa dan tidak bisa diubah, dan memilih antara salinan dangkal dan salinan dalam.",
    "Mengurutkan menurut kunci tertentu dengan <code>key=</code>, serta menghitung dan mengelompokkan dengan <code>Counter</code> dan <code>defaultdict</code>.",
    "Memakai <code>enumerate()</code>, <code>zip()</code>, <code>sum()</code>, <code>min()</code>, <code>max()</code>, <code>sorted()</code>, dan comprehension.",
    "Mengolah data baris berbentuk list of dict, dan mengenali padanannya dengan WHERE, GROUP BY, DISTINCT, UNION, INTERSECT, dan EXCEPT di SQL.",
  ],
  terms: [
    { term: "list", def: "Koleksi berurutan yang ditulis di antara kurung siku, misalnya <code>[15000, 18000]</code>. Isinya bisa diubah, ditambah, dan boleh kembar." },
    { term: "dict", def: "Koleksi pasangan kunci dan nilai, misalnya <code>{\"web\": 3}</code>. Kunci dalam satu dict selalu unik. Singkatan dari <i>dictionary</i>." },
    { term: "indentasi", def: "Jarak menjorok di awal baris. Python memakainya untuk menentukan baris mana yang termasuk satu blok. Disarankan 4 spasi per tingkat." },
    { term: "perulangan", def: "Blok kode yang dijalankan berulang kali, dengan <code>for</code> atau <code>while</code>. Disebut juga <i>loop</i>." },
    { term: "indeks", def: "Nomor posisi isi sebuah list atau tuple. Dimulai dari 0; indeks negatif dihitung dari belakang." },
    { term: "slicing", def: "Mengambil sebagian list dengan <code>daftar[awal:akhir]</code>. Posisi awal ikut, posisi akhir tidak." },
    { term: "tuple", def: "Koleksi berurutan yang isinya dipisah koma, biasanya di dalam kurung biasa, misalnya <code>(\"web\", 3)</code>. Isinya tidak bisa diubah setelah dibuat." },
    { term: "set", def: "Koleksi tanpa nilai kembar dan tanpa urutan, misalnya <code>{151, 322}</code>. Disebut juga himpunan." },
    { term: "mutable", def: "Nilai yang isinya bisa diubah di tempat: list, dict, set. Kebalikannya <i>immutable</i>: int, float, str, bool, tuple, dan None." },
    { term: "salinan dangkal", def: "Wadah baru yang isinya masih benda yang sama, misalnya hasil <code>daftar.copy()</code>. <code>copy.deepcopy()</code> menyalin sampai ke dalam." },
    { term: "kunci", def: "Bagian pasangan di dict yang dipakai untuk mencari nilainya. Disebut juga <i>key</i>." },
    { term: "comprehension", def: "Cara singkat membuat list atau dict dari sebuah perulangan dalam satu baris, misalnya <code>[x for x in data if x &gt; 0]</code>." },
    { term: "list of dict", def: "List yang setiap isinya sebuah dict. Setiap dict mewakili satu baris data, dengan nama kolom sebagai kunci." },
  ],
  introduces: ["py:if","py:elif","py:else","py:for","py:while","py:break","py:continue","py:range()","py:list()","py:dict()","py:set()","py:tuple()","py:enumerate()","py:zip()","py:sorted()","py:sum()","py:min()","py:max()","py:comprehension","py:pass","py:match","py:case","py:del","py:import copy","py:import operator","py:import collections"],
  sections: [
    {
      title: "104492 dibatalkan. Apa yang harus dilakukan?",
      isi: [
        `<p>Tim operasional mengirim delapan dari 19 pesanan hari Sabtu, 21 September 2024, dan minta setiap pesanan diberi tindak lanjut. Yang selesai tidak perlu apa-apa, yang batal uangnya dikembalikan, yang dikembalikan (<code>returned</code>) barangnya diperiksa.</p>`,
        { tabel: "select order_id, channel, status, shipping_fee::int from app.orders where order_id between 104487 and 104494 order by order_id",
          judul: "Delapan pesanan Sabtu", kolom: ["Nomor", "Channel", "Status", "Ongkir"], sorot: [6] },
        `<p>Sampai sekarang programmu menjalankan setiap baris dari atas ke bawah. Kali ini sebagian baris hanya boleh jalan kalau syaratnya terpenuhi. Mulai dari satu pesanan, 104492:</p>`,
        { lang: "py", code: `status = "cancelled"

if status == "completed":
    print("Tidak perlu apa-apa")
elif status == "cancelled":
    print("Kembalikan uang pelanggan")
    print("Catat di laporan pengembalian uang")
else:
    print("Periksa barang yang kembali")
print("Selesai diperiksa")`, note: "Syarat <code>if</code> salah, syarat <code>elif</code> benar, jadi dua baris di bawahnya dijalankan dan <code>else</code> dilewati. Baris terakhir tidak menjorok, sehingga selalu dijalankan." },
        `<p><code>if</code> berarti "kalau". <code>elif</code> (singkatan <i>else if</i>) berarti "kalau tidak, kalau". <code>else</code> menangkap semua sisanya. Python memeriksa dari atas dan menjalankan <b>hanya blok pertama</b> yang syaratnya benar. <code>elif</code> boleh banyak atau tidak ada, dan <code>else</code> boleh tidak ditulis.</p>
<p>Ketiga baris itu diakhiri titik dua, dan baris di bawahnya menjorok ke dalam. Jarak menjorok ini disebut <b>indentasi</b>, dan itulah cara Python tahu baris mana yang termasuk satu blok. PEP 8 menyarankan 4 spasi per tingkat, tanpa tab. Kalau lupa menjorokkan:</p>`,
        { lang: "py", code: `status = "cancelled"
if status == "cancelled":
print("Kembalikan uang pelanggan")`, galat: "IndentationError" },
        `<p>Kadang sebuah blok belum ada isinya, misalnya tindak lanjut untuk barang yang dikembalikan belum diputuskan. Python menolak blok kosong, jadi tulis <code>pass</code>, pernyataan yang tidak melakukan apa-apa.</p>`,
        { lang: "py", code: `status = "returned"
if status == "returned":
    pass  # belum diputuskan
print("Lanjut")`, note: "Yang tercetak hanya <code>Lanjut</code>." },
      ],
      cek: {
        q: "Programmu punya blok <code>if ongkir &lt; 15000:</code> yang mencetak <code>murah</code>, disusul <code>elif ongkir == 0:</code> yang mencetak <code>gratis</code>. Pesanan 104490 berongkir 0. Apa yang tercetak?",
        opsi: [
          { t: "gratis", kenapa: "Python tidak sampai ke <code>elif</code>, karena syarat di atasnya sudah benar." },
          { t: "murah", benar: true, kenapa: "0 lebih kecil dari 15000, jadi blok pertama dijalankan dan sisanya dilewati. Taruh syarat yang lebih sempit di atas." },
          { t: "murah, lalu gratis", kenapa: "Dalam satu rangkaian if dan elif, paling banyak satu blok yang dijalankan." },
        ],
      },
      latihan: ["py-02-17"],
    },
    {
      title: "Lima status, lima baris elif?",
      isi: [
        `<p>Tabel <code>app.orders</code> punya lebih dari tiga status. Kalau semua syaratmu memeriksa <b>satu</b> nilai yang sama terhadap beberapa kemungkinan, menulis <code>status ==</code> berulang-ulang melelahkan. Sejak Python 3.10 ada <code>match</code>. Kamu menyebut nilainya sekali, lalu menulis satu <code>case</code> untuk setiap kemungkinan.</p>`,
        { lang: "py", code: `status = "returned"

match status:
    case "completed" | "shipped":
        print("Tidak perlu apa-apa")
    case "cancelled":
        print("Kembalikan uang pelanggan")
    case "returned":
        print("Periksa barang yang kembali")
    case _:
        print("Status tidak dikenal:", status)`, note: "Python membandingkan dari atas dan menjalankan hanya <code>case</code> pertama yang cocok. Tanda <code>|</code> di sini berarti atau. <code>case _</code> cocok dengan apa saja, jadi ia seperti <code>else</code>." },
        `<p>Kalau tidak ada <code>case</code> yang cocok dan <code>case _</code> tidak ditulis, tidak ada yang dijalankan dan tidak ada error. Di pekerjaan data, tulis selalu <code>case _</code> supaya nilai baru yang tidak diduga kelihatan.</p>`,
        { lang: "py", code: `status = "Completed"

match status:
    case "completed":
        print("selesai")
    case _:
        print("tidak dikenal:", status)`, note: "Huruf C besar membuatnya tidak cocok. Samakan dulu dengan <code>status.lower()</code> kalau sumber datanya tidak seragam." },
        `<div class="tw"><table class="t"><tr><th>Pakai</th><th>Kalau</th></tr>
<tr><td><code>if</code>/<code>elif</code></td><td>syaratnya berupa rentang atau gabungan, misalnya <code>ongkir &gt; 10000 and channel == "web"</code></td></tr>
<tr><td><code>match</code></td><td>satu nilai dicocokkan dengan beberapa nilai tertentu, seperti <code>CASE status WHEN …</code> di SQL</td></tr></table></div>`,
      ],
      cek: {
        q: "Kamu menulis <code>match channel:</code> dengan <code>case \"web\":</code> dan <code>case \"ios\":</code> saja. Datanya berisi <code>\"android\"</code>. Apa yang terjadi?",
        opsi: [
          { t: "Program berhenti dengan error", kenapa: "match tidak menganggap ketidakcocokan sebagai kesalahan." },
          { t: "Tidak ada blok yang jalan, program lanjut", benar: true, kenapa: "Karena itu pesanan android bisa hilang dari laporan tanpa ketahuan. Tambahkan <code>case _</code>." },
          { t: "Blok <code>case \"ios\"</code> jalan karena paling bawah", kenapa: "Hanya case yang cocok yang dijalankan." },
        ],
      },
      latihan: ["py-02-18"],
    },
    {
      title: "Sekarang kedelapan pesanan",
      isi: [
        `<p>Menyalin blok tadi delapan kali tidak masuk akal. Kumpulkan dulu datanya. <b>list</b> adalah koleksi berurutan yang ditulis di antara kurung siku. Lalu suruh Python mengulang untuk setiap isinya.</p>
<p>Mengulang sebuah blok berkali-kali disebut <b>perulangan</b> (<i>loop</i>). <code>for</code> mengambil isi list satu per satu, menyimpannya di variabel sesudah kata <code>for</code>, lalu menjalankan blok yang menjorok.</p>`,
        { lang: "py", code: `ongkir = [12000, 9000, 15000, 0, 9000, 9000, 18000, 12000]
total = 0
for fee in ongkir:
    total += fee
    print("Tambah", fee, "menjadi", total)
print("Total ongkir:", total)`, note: "<code>total += fee</code> singkatan dari <code>total = total + fee</code>. Total 84000, sama dengan <code>sum(shipping_fee)</code> di SQL. Baris terakhir tidak menjorok, jadi jalan sekali setelah perulangan selesai." },
        `<p><code>range()</code> membuat deretan bilangan bulat untuk diulang. <code>range(4)</code> berisi 0, 1, 2, 3. <code>range(1, 4)</code> berisi 1, 2, 3. Angka ketiga adalah langkahnya, jadi <code>range(0, 10, 3)</code> berisi 0, 3, 6, 9. Angka akhir <b>tidak pernah</b> ikut.</p>`,
        { lang: "py", code: `for i in range(1, 4):
    print("Putaran", i)
print(list(range(3)))`, note: "<code>list()</code> mengubah koleksi lain menjadi list, di sini <code>[0, 1, 2]</code>." },
        `<p>Kadang kamu perlu membangun list baru dari hasil pemeriksaan. Mulai dengan list kosong <code>[]</code>, lalu tambahkan dengan <code>.append()</code>:</p>`,
        { lang: "py", code: `status = ["completed", "returned", "completed", "completed",
          "completed", "cancelled", "completed", "returned"]
masalah = []
for s in status:
    if s != "completed":
        masalah.append(s)
print(masalah)
print(len(masalah))`, note: "Tiga pesanan perlu ditindaklanjuti: dua retur, satu batal. <code>len()</code> menghitung isinya. Isi <code>if</code> yang berada di dalam <code>for</code> menjorok dua tingkat." },
        `<p>Di <code>if</code>, sebuah koleksi bisa ditanyakan langsung. List, dict, set, dan teks yang kosong dianggap salah (<i>falsy</i>), yang berisi dianggap benar (<i>truthy</i>). Jadi <code>if masalah:</code> berarti "kalau ada isinya", tanpa perlu menulis <code>len(masalah) &gt; 0</code>.</p>`,
        { lang: "py", code: `masalah = []
if not masalah:
    print("Tidak ada yang perlu ditindaklanjuti")
masalah.append(104492)
if masalah:
    print("Perlu ditindaklanjuti:", masalah)` },
      ],
      cek: {
        q: "Rekanmu menulis <code>total = 0</code> di <b>dalam</b> blok <code>for</code>, sebelum <code>total += fee</code>. Apa isi <code>total</code> setelah perulangan atas delapan ongkir tadi?",
        opsi: [
          { t: "84000", kenapa: "Itu kalau <code>total = 0</code> di luar perulangan." },
          { t: "12000", benar: true, kenapa: "Setiap putaran total dikembalikan ke 0, jadi yang tersisa hanya ongkir pesanan terakhir." },
          { t: "0", kenapa: "Setelah dijadikan 0, fee putaran terakhir masih ditambahkan." },
        ],
      },
      latihan: ["py-02-01", "py-02-02"],
    },
    {
      title: "Mana yang pertama, mana yang terakhir?",
      isi: [
        `<p>Atasanmu minta ongkir pesanan pertama, terakhir, dan beberapa di antaranya. Setiap isi list punya <b>indeks</b>, nomor posisi yang mulai dari <b>0</b>. Indeks negatif dihitung dari belakang. Mengambil sebagian list disebut <b>slicing</b>: <code>daftar[awal:akhir]</code>, awal ikut, akhir tidak.</p>`,
        { lang: "py", code: `ongkir = [12000, 9000, 15000, 0, 9000, 9000, 18000, 12000]
print(ongkir[0], ongkir[-1])
print(ongkir[1:3])
print(ongkir[:2])
print(ongkir[-2:])
print(9000 in ongkir)`, note: "<code>[1:3]</code> mengambil indeks 1 dan 2. <code>[:2]</code> mulai dari awal, <code>[-2:]</code> dua isi terakhir. Hasil slicing selalu list baru." },
        `<p>Delapan isi berarti indeks 0 sampai 7. Meminta indeks 8 gagal dengan <code>IndexError</code>:</p>`,
        { lang: "py", code: `ongkir = [12000, 9000, 15000, 0, 9000, 9000, 18000, 12000]
print(ongkir[8])`, galat: "IndexError" },
        `<p>Kesalahan yang sama muncul untuk <code>ongkir[8]</code> di list delapan isi karena indeks mulai dari 0; pada list enam isi, <code>ongkir[6]</code> sudah gagal. Slicing tidak pernah memberi error ini: <code>ongkir[6:100]</code> cukup mengembalikan dua isi terakhir.</p>
<h3>Mengubah list</h3>
<p>Selain <code>.append(x)</code>, ada <code>.extend(koleksi)</code> yang menambah semua isi koleksi lain, dan <code>.pop()</code> yang membuang isi terakhir sambil mengembalikannya (<code>.pop(0)</code> yang pertama). Satu posisi diganti dengan <code>daftar[i] = nilai_baru</code>. Hati-hati dengan <code>=</code>, karena ia tidak menyalin list: <code>cadangan = kanal</code> hanya memberi nama kedua, sedangkan <code>kanal[:]</code> atau <code>kanal.copy()</code> membuat salinan.</p>`,
        { lang: "py", code: `channel = ["android", "web"]
channel.extend(["android", "ios"])
terakhir = channel.pop()
print(terakhir, channel)

cadangan = channel
salinan = channel[:]
channel.append("web")
print(cadangan)
print(salinan)`, note: "<code>cadangan</code> ikut bertambah karena ia list yang sama. <code>salinan</code> (bisa juga <code>channel.copy()</code>) list baru yang tidak berubah." },
        `<h3>Mengurutkan</h3>
<p><code>sorted(koleksi)</code> membuat list baru yang urut. <code>.sort()</code> mengurutkan list itu sendiri dan mengembalikan <code>None</code>. Keduanya menerima <code>reverse=True</code> untuk besar ke kecil. Teks diurutkan menurut nomor Unicode hurufnya (standar penomoran huruf).</p>`,
        { lang: "py", code: `ongkir = [15000, 9000, 0, 12000]
print(sorted(ongkir, reverse=True))
print(ongkir)
hasil = ongkir.sort()
print(hasil, ongkir)`, note: "<code>sorted()</code> membiarkan aslinya. Setelah <code>.sort()</code>, <code>ongkir</code> berubah dan <code>hasil</code> berisi None." },
      ],
      cek: {
        q: "Dari list delapan ongkir, kamu ingin tiga pesanan terakhir. Mana yang tepat?",
        opsi: [
          { t: "<code>ongkir[-3:]</code>", benar: true, kenapa: "Mulai dari isi ketiga dari belakang sampai ujung." },
          { t: "<code>ongkir[-3]</code>", kenapa: "Ini satu nilai saja, yaitu isi ketiga dari belakang." },
          { t: "<code>ongkir[5:7]</code>", kenapa: "Posisi akhir tidak ikut, jadi hanya indeks 5 dan 6. Pesanan terakhir tertinggal." },
        ],
      },
      latihan: ["py-02-05", "py-02-06"],
    },
    {
      title: "Antrean gudang: sisipkan, buang, cari",
      isi: [
        `<p>Gudang menyusun antrean kemas berisi nomor pesanan. Lalu datang perubahan: 104490 minta didahulukan, 104492 batal. Selain <code>.append()</code> dan <code>.pop()</code>, list punya alat untuk itu:</p>
<div class="tw"><table class="t"><tr><th>Tulisan</th><th>Gunanya</th></tr>
<tr><td><code>daftar.insert(i, x)</code></td><td>menyisipkan <code>x</code> di posisi <code>i</code>; yang lain bergeser</td></tr>
<tr><td><code>daftar.remove(x)</code></td><td>membuang <code>x</code> yang pertama ditemukan; kalau tidak ada, <code>ValueError</code></td></tr>
<tr><td><code>del daftar[i]</code></td><td>membuang isi di posisi <code>i</code></td></tr>
<tr><td><code>daftar.index(x)</code></td><td>posisi <code>x</code> yang pertama; kalau tidak ada, <code>ValueError</code></td></tr>
<tr><td><code>daftar.count(x)</code></td><td>berapa kali <code>x</code> muncul</td></tr></table></div>`,
        { lang: "py", code: `antrean = [104487, 104488, 104489, 104492]
antrean.insert(0, 104490)
antrean.remove(104492)
print(antrean)
print(antrean.index(104488), antrean.count(104492))
del antrean[-1]
print(antrean)`, note: "Setelah 104490 disisipkan di depan, 104488 ada di indeks 2. <code>del</code> membuang isi terakhir tanpa mengembalikannya; <code>.pop()</code> mengembalikannya." },
        `<p><code>.remove()</code> mencari <b>nilai</b>, sedangkan <code>del</code> dan <code>.pop()</code> memakai <b>posisi</b>. Kalau tidak yakin nilainya ada, periksa dulu dengan <code>in</code>:</p>`,
        { lang: "py", code: `antrean = [104487, 104488]
if 104492 in antrean:
    antrean.remove(104492)
print(antrean)
antrean.remove(104492)`, galat: "ValueError", note: "Pemeriksaan dengan <code>in</code> membuat baris di dalam <code>if</code> dilewati. Baris terakhir tidak diperiksa dulu, sehingga gagal." },
        `<aside class="jebak"><p>Jangan membuang isi list sambil mengulanginya dengan <code>for</code> atas list yang sama. Isinya bergeser dan ada yang terlewat. Buat list baru berisi yang mau disimpan.</p></aside>`,
      ],
      cek: {
        q: "<code>antrean = [104487, 104488, 104489]</code>. Kamu ingin membuang pesanan nomor 104488. Mana yang tepat?",
        opsi: [
          { t: "<code>antrean.pop(104488)</code>", kenapa: "pop() meminta posisi. Tidak ada posisi 104488, jadi IndexError." },
          { t: "<code>antrean.remove(104488)</code>", benar: true, kenapa: "remove() mencari nilai yang sama lalu membuangnya, di posisi mana pun." },
          { t: "<code>del antrean[104488]</code>", kenapa: "del juga memakai posisi, jadi Python mencari posisi ke-104488 yang tidak ada." },
        ],
      },
      latihan: ["py-02-19"],
    },
    {
      title: "Ambil berselang, terbalik, atau per tiga",
      isi: [
        `<p>Slicing punya angka ketiga: <code>daftar[awal:akhir:langkah]</code>. Ini sama dengan langkah di <code>range()</code>.</p>`,
        { lang: "py", code: `nomor = [104487, 104488, 104489, 104490, 104491, 104492, 104493, 104494]
print(nomor[::2])
print(nomor[1::2])
print(nomor[::-1])
print(nomor[5:1:-2])`, note: "<code>[::2]</code> mengambil setiap isi kedua mulai dari awal, <code>[1::2]</code> mulai dari yang kedua. Langkah <code>-1</code> membalik urutan. Dengan langkah negatif, awal harus di kanan akhir, dan posisi akhir tetap tidak ikut." },
        `<p>Teks bisa diiris dengan cara yang sama, karena teks juga urutan karakter. Ini sering dipakai untuk memotong tanggal atau kode:</p>`,
        { lang: "py", code: `tanggal = "2024-09-21"
sku = "TK-10931"
print(tanggal[:4], tanggal[5:7], tanggal[-2:])
print(sku[3:])
print(ord("T") > ord("t"))`, note: "Hasil irisan teks tetap teks, jadi <code>\"09\"</code> belum menjadi angka 9. Baris terakhir: <code>ord()</code> memberi nomor Unicode sebuah huruf. Huruf besar bernomor lebih kecil daripada huruf kecil, sehingga False." },
        `<h3>Mengirim per kelompok kecil</h3>
<p>Banyak layanan membatasi jumlah data sekali kirim. Gabungkan <code>range()</code> berlangkah dengan slicing, sehingga setiap putaran mengambil satu potongan. Potongan terakhir boleh lebih pendek, karena slicing tidak pernah gagal saat melewati ujung: <code>nomor[6:100]</code> hanya berisi dua isi terakhir.</p>`,
        { lang: "py", code: `nomor = [104487, 104488, 104489, 104490, 104491, 104492, 104493, 104494]
for awal in range(0, len(nomor), 3):
    print("Kirim:", nomor[awal:awal + 3])
print(nomor[4:100])`, note: "Delapan pesanan menjadi tiga kiriman: 3, 3, lalu 2. Pekerjaan per potongan ini sering disebut <i>batch</i>." },
      ],
      cek: {
        q: "Apa isi <code>\"2024-09-21\"[::-1]</code>?",
        opsi: [
          { t: "<code>21-09-2024</code>", kenapa: "Yang dibalik urutan karakternya, bukan urutan bagian tanggalnya." },
          { t: "<code>12-90-4202</code>", benar: true, kenapa: "Setiap karakter dibaca dari belakang." },
          { t: "Error, karena teks tidak bisa dibalik", kenapa: "Teks bisa diiris seperti list, termasuk dengan langkah negatif." },
        ],
      },
      latihan: ["py-02-20", "py-02-21"],
    },
    {
      title: "Berhenti begitu ketemu",
      isi: [
        `<p>Gudang hanya perlu tahu pesanan retur <b>pertama</b> untuk dicek hari ini. Memeriksa sisanya tidak perlu. <code>break</code> menghentikan perulangan terdalam saat itu juga.</p>`,
        { lang: "py", code: `status = ["completed", "returned", "completed", "completed",
          "completed", "cancelled", "completed", "returned"]
for s in status:
    if s == "returned":
        print("Ketemu retur, berhenti")
        break
    print("Lewat:", s)`, note: "Pesanan pertama lewat, pesanan kedua (104488) retur, lalu perulangan berhenti. Enam pesanan sesudahnya tidak pernah diperiksa." },
        `<p>Kebalikannya <code>continue</code>: lewati sisa blok dan langsung ke putaran berikutnya.</p>`,
        { lang: "py", code: `status = ["completed", "returned", "completed", "completed",
          "completed", "cancelled", "completed", "returned"]
selesai = 0
for s in status:
    if s != "completed":
        continue
    selesai += 1
print("Pesanan selesai:", selesai)`, note: "Tiga pesanan dilewati, hasilnya 5." },
        `<h3>while: ulang selama syaratnya benar</h3>
<p><code>for</code> berjalan sebanyak isi koleksi. <code>while</code> mengulang <b>selama syaratnya True</b>, cocok kalau jumlah putaran belum diketahui, misalnya "coba sambungkan lagi, paling banyak tiga kali". Contoh ini mencari posisi retur pertama:</p>`,
        { lang: "py", code: `status = ["completed", "returned", "completed", "completed"]
i = 0
while i < len(status):
    if status[i] == "returned":
        break
    i += 1
print("Retur pertama di indeks", i)`, note: "Indeks 1, yaitu pesanan kedua (104488). <code>i += 1</code> menjamin syarat suatu saat menjadi False." },
        { lang: "py", code: `percobaan = 1
batas = 3
while percobaan <= batas:
    print(f"Percobaan ke-{percobaan}")
    percobaan += 1
print("Berhenti di", percobaan)`, note: "<code>percobaan += 1</code> membuat syaratnya akhirnya False setelah putaran ketiga. Inilah bentuk \"coba paling banyak tiga kali\"." },
        `<aside class="jebak"><p>Kalau tidak ada yang mengubah syaratnya, <code>while</code> berputar tanpa ujung. Halaman ini menghentikan kode yang berjalan lebih dari 15 detik.</p></aside>
<p>Kedua perintah itu, <code>break</code> dan <code>continue</code>, bisa dipakai di <code>for</code> maupun <code>while</code>.</p>`,
      ],
      cek: {
        q: "Kamu memeriksa delapan pesanan dengan <code>for</code> untuk mengirim email ke <b>semua</b> yang retur. Kamu menulis <code>break</code> setelah mengirim email. Apa akibatnya?",
        opsi: [
          { t: "Semua pesanan retur tetap dapat email", kenapa: "<code>break</code> mengakhiri perulangan, bukan hanya putaran itu." },
          { t: "Hanya pesanan retur pertama yang dapat email", benar: true, kenapa: "Setelah 104488, perulangan berhenti, sehingga 104494 tidak pernah diperiksa." },
          { t: "Tidak ada email yang terkirim", kenapa: "Baris kirim dijalankan sebelum <code>break</code>, jadi satu email sempat terkirim." },
        ],
      },
      latihan: ["py-02-04"],
    },
    {
      title: "Satu pesanan punya banyak keterangan",
      isi: [
        `<p>List ongkir dan list status terpisah gampang tertukar urutannya. Lebih aman kalau keterangan satu pesanan disatukan, dan setiap nilai punya nama.</p>
<p><b>dict</b> (<i>dictionary</i>) menyimpan pasangan <b>kunci</b> dan nilai di antara kurung kurawal. Bentuknya <code>{"kunci": nilai}</code>. Nilai diambil dengan <code>d["kunci"]</code>, misalnya <code>p["status"]</code>, dan ditambah atau diubah dengan <code>d["kunci_baru"] = nilai</code>. <code>.get(kunci)</code> memberi None kalau tidak ada, <code>.get(kunci, nilai_bawaan)</code> memberi pengganti yang kamu pilih. Kunci selalu unik: menyimpan ke kunci yang sudah ada menimpa nilai lamanya. Teks dan angka bisa jadi kunci, list dan dict tidak.</p>`,
        { lang: "py", code: `p = {"order_id": 104490, "status": "completed", "channel": "ios"}
p["shipping_fee"] = 0
print(p["status"])
print(p.get("voucher_code"))
print(p.get("voucher_code", "tanpa voucher"))
print("channel" in p)
print(p)`, note: "Kunci <code>voucher_code</code> belum ada, tetapi <code>.get()</code> tidak error: ia memberi None, atau nilai pengganti yang kamu tulis. <code>in</code> memeriksa apakah kuncinya ada." },
        `<p>Dengan kurung siku, kunci yang tidak ada membuat program berhenti:</p>`,
        { lang: "py", code: `p = {"order_id": 104490, "status": "completed"}
print(p["voucher_code"])`, galat: "KeyError" },
        `<h3>Delapan dict dalam satu list</h3>
<p>Satu baris tabel, misalnya dari <code>app.orders</code> atau <code>app.products</code>, menjadi satu dict, dan semuanya ditaruh dalam list. Bentuk ini disebut <b>list of dict</b>. Data JSON (format teks yang umum dikirim API) juga terbaca begini: menurut dokumentasi Python, objek JSON (pasangan nama dan nilai di dalam <code>{}</code>) menjadi dict, dan array JSON (daftar di dalam <code>[]</code>) menjadi list.</p>`,
        { lang: "py", code: `pesanan = [
    {"order_id": 104487, "status": "completed", "shipping_fee": 12000},
    {"order_id": 104488, "status": "returned",  "shipping_fee": 9000},
    {"order_id": 104489, "status": "completed", "shipping_fee": 15000},
    {"order_id": 104490, "status": "completed", "shipping_fee": 0},
    {"order_id": 104491, "status": "completed", "shipping_fee": 9000},
    {"order_id": 104492, "status": "cancelled", "shipping_fee": 9000},
    {"order_id": 104493, "status": "completed", "shipping_fee": 18000},
    {"order_id": 104494, "status": "returned",  "shipping_fee": 12000},
]
for p in pesanan:
    if p["status"] != "completed":
        print(p["order_id"], p["status"])`, note: "Sama dengan <code>SELECT order_id, status … WHERE status &lt;&gt; 'completed'</code>. <code>for</code> membaca baris, <code>if</code> berperan sebagai WHERE. Yang keluar: 104488, 104492, dan 104494." },
      ],
      cek: {
        q: "Hanya sebagian pesanan punya kunci <code>voucher_code</code>. Kamu mau mencetak voucher setiap pesanan tanpa membuat program berhenti. Mana yang tepat?",
        opsi: [
          { t: "<code>p[\"voucher_code\"]</code>", kenapa: "Pesanan pertama yang tidak punya kunci itu memicu <code>KeyError</code>." },
          { t: "<code>p.get(\"voucher_code\", \"tanpa voucher\")</code>", benar: true, kenapa: "Yang tidak punya voucher mendapat tanda pengganti, dan perulangan jalan terus." },
          { t: "<code>p.voucher_code</code>", kenapa: "Kunci dict tidak diambil dengan titik. Python akan mengatakan dict tidak punya atribut itu." },
        ],
      },
      latihan: ["py-02-03"],
    },
    {
      title: "Berapa pesanan di setiap channel?",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Operations manager, chat</b><p>Can you give me the number of orders and the total shipping fee per channel for those eight Saturday orders? Skip anything that was cancelled.</p></blockquote>
<p><i>Per channel</i> berarti satu angka untuk setiap channel, seperti GROUP BY. <i>Skip</i> berarti pesanan batal dibuang dulu, seperti WHERE. Untuk menghitung per kelompok, pakai dict yang kuncinya nama channel dan nilainya jumlah. Ikuti isinya:</p>`,
        { judul: "Isi dict di setiap putaran", langkah: [
          { t: "<p>Mulai dengan dict kosong: <code>hitung = {}</code>.</p>" },
          { t: "<p>104487 dari android. Kunci <code>android</code> belum ada, jadi <code>hitung.get(\"android\", 0)</code> memberi 0, lalu ditambah 1: <code>{'android': 1}</code>.</p>" },
          { t: "<p>104488 dari web, kunci baru lagi: <code>{'android': 1, 'web': 1}</code>.</p>" },
          { t: "<p>104489 dari android. Kali ini kuncinya sudah ada, jadi nilai lama 1 ditambah 1: <code>{'android': 2, 'web': 1}</code>.</p>" },
          { t: "<p>Setelah delapan putaran: <code>{'android': 3, 'web': 4, 'ios': 1}</code>. Pesanan batal masih ikut di sini.</p>" },
        ] },
        `<p>Untuk manajer, pakai list of dict seperti di bagian sebelumnya, kali ini dengan channel-nya. Pesanannya tetap 104487 sampai 104494, berurutan. Nomornya tidak ikut ditulis karena tidak dipakai menghitung. Pesanan batal dilewati dengan <code>continue</code>:</p>`,
        { lang: "py", code: `pesanan = [
    {"channel": "android", "status": "completed", "shipping_fee": 12000},
    {"channel": "web",     "status": "returned",  "shipping_fee": 9000},
    {"channel": "android", "status": "completed", "shipping_fee": 15000},
    {"channel": "ios",     "status": "completed", "shipping_fee": 0},
    {"channel": "web",     "status": "completed", "shipping_fee": 9000},
    {"channel": "android", "status": "cancelled", "shipping_fee": 9000},
    {"channel": "web",     "status": "completed", "shipping_fee": 18000},
    {"channel": "web",     "status": "returned",  "shipping_fee": 12000},
]

hitung = {}
total = {}
for p in pesanan:
    if p["status"] == "cancelled":
        continue
    c = p["channel"]
    hitung[c] = hitung.get(c, 0) + 1  # pola .get(kunci, 0)
    total[c] = total.get(c, 0) + p["shipping_fee"]

for c, n in sorted(hitung.items()):
    print(c, n, total[c])`, note: "Android tinggal 2 pesanan karena 104492 batal, dan ongkirnya 12000 + 15000 = 27000. Dict <code>hitung</code> bekerja seperti <code>count(*)</code>, dict <code>total</code> seperti <code>sum(shipping_fee)</code>." },
        `<p>Hasil kodenya sama dengan <code>SELECT channel, count(*) FROM app.orders WHERE status &lt;&gt; 'cancelled' GROUP BY channel</code> untuk delapan pesanan itu, dan <code>sorted()</code> berperan seperti <code>ORDER BY channel</code>. <code>.items()</code> memberi pasangan (kunci, nilai). Kalau hanya butuh salah satunya, pakai <code>.keys()</code> untuk kunci atau <code>.values()</code> untuk nilai. Sejak Python 3.7, dict menyimpan urutan saat kunci dimasukkan, sedangkan PostgreSQL tidak menjamin urutan tanpa ORDER BY.</p>
<h3>tuple: pasangan yang tidak bisa diubah</h3>
<p>Setiap pasangan dari <code>.items()</code> adalah <b>tuple</b>: urutan seperti list, tetapi isinya tidak bisa diubah setelah dibuat (mencobanya memberi <code>TypeError</code>). Tuple juga bisa jadi kunci dict. Isinya bisa dibongkar ke beberapa variabel sekaligus, seperti <code>c, n</code> di atas, atau <code>kanal, jumlah = ("web", 3)</code>. Jumlah variabel di kiri harus sama dengan jumlah isinya. <code>sorted()</code> membandingkan tuple dari isi pertama, lalu isi kedua kalau yang pertama sama.</p>`,
        { lang: "py", code: `pasangan = ("web", 4)
c, n = pasangan
print(c, n)
print(tuple(["ios", 1]))
print(sorted([("web", 4), ("android", 3), ("android", 1)]))
print(dict([("web", 4), ("ios", 1)]))`, note: "<code>tuple()</code> membuat tuple dari koleksi lain, <code>dict()</code> membuat dict dari pasangan." },
      ],
      cek: {
        q: "Kamu menulis <code>hitung[c] += 1</code> di dalam perulangan, dengan <code>hitung = {}</code> di awal. Apa yang terjadi?",
        opsi: [
          { t: "Berjalan, semua channel dihitung dari 0", kenapa: "Python tidak menganggap kunci yang belum ada bernilai 0." },
          { t: "Berhenti dengan <code>KeyError</code> di putaran pertama", benar: true, kenapa: "Untuk menambah 1, nilai lama harus dibaca dulu, padahal kuncinya belum ada. Pakai <code>.get(c, 0)</code>." },
          { t: "Semua jumlahnya menjadi 1", kenapa: "Itu terjadi kalau kamu menulis <code>hitung[c] = 1</code>." },
        ],
      },
      latihan: ["py-02-07", "py-02-14"],
    },
    {
      title: "Salinannya diubah, aslinya ikut berubah",
      isi: [
        `<p>Rekanmu mau mencoba ongkir promo di salinan data pesanan. Sesudahnya, laporan dari data asli ikut salah. Penyebabnya ada pada perbedaan dua golongan nilai.</p>
<div class="tw"><table class="t"><tr><th>Golongan</th><th>Tipe</th><th>Artinya</th></tr>
<tr><td>bisa diubah (<i>mutable</i>)</td><td>list, dict, set</td><td>isinya dapat diganti di tempat</td></tr>
<tr><td>tidak bisa diubah (<i>immutable</i>)</td><td>int, float, str, bool, tuple, None</td><td>untuk "mengubah", dibuat nilai baru</td></tr></table></div>
<p>Variabel hanyalah nama yang menunjuk ke nilai. <code>b = a</code> tidak menyalin apa pun, hanya memberi nama kedua. Pada nilai yang bisa diubah, perubahan lewat satu nama terlihat lewat nama lain.</p>`,
        { lang: "py", code: `a = 15000
b = a
b += 3000
print(a, b)

x = [15000]
y = x
y.append(3000)
print(x, y)
print(x is y, x == [15000, 3000], x is [15000, 3000])`, note: "int tidak bisa diubah, jadi <code>b += 3000</code> membuat angka baru dan <code>a</code> tetap. List diubah di tempat, jadi <code>x</code> ikut. <code>is</code> menanyakan \"bendanya sama?\", <code>==</code> menanyakan \"isinya sama?\"." },
        `<h3>Salinan dangkal dan salinan dalam</h3>
<p><code>daftar.copy()</code>, <code>daftar[:]</code>, dan <code>dict.copy()</code> membuat wadah baru, tetapi isinya masih benda yang sama. Ini disebut <b>salinan dangkal</b>. Pada list of dict, dict di dalamnya tidak ikut disalin. <code>copy.deepcopy()</code> menyalin sampai ke dalam.</p>`,
        { lang: "py", code: `import copy

asli = [{"order_id": 104490, "shipping_fee": 0}]
dangkal = asli.copy()
dalam = copy.deepcopy(asli)

dangkal[0]["shipping_fee"] = 9999
print(asli[0]["shipping_fee"], dalam[0]["shipping_fee"])`, note: "<code>import copy</code> meminta modul <code>copy</code>, kumpulan kode siap pakai bawaan Python. Mengubah lewat salinan dangkal ikut mengubah asli (9999), sedangkan salinan dalam tetap 0." },
        `<p>Kalau yang kamu ubah hanya satu tingkat, <code>[dict(p) for p in asli]</code> juga cukup: <code>dict(p)</code> menyalin satu dict.</p>
<p>Karena tidak bisa diubah, tuple dan teks aman dijadikan kunci dict. List tidak bisa jadi kunci.</p>`,
      ],
      cek: {
        q: "<code>a = [1, 2]</code>, <code>b = a[:]</code>, lalu <code>b.append(3)</code>. Berapa isi <code>a</code>?",
        opsi: [
          { t: "<code>[1, 2, 3]</code>", kenapa: "Itu terjadi kalau ditulis <code>b = a</code>." },
          { t: "<code>[1, 2]</code>", benar: true, kenapa: "Slicing membuat list baru, jadi menambah ke <code>b</code> tidak menyentuh <code>a</code>." },
          { t: "<code>[1, 3]</code>", kenapa: "append menambah di ujung, tidak mengganti isi." },
        ],
      },
      latihan: ["py-02-22", "py-02-23"],
    },
    {
      title: "Channel mana yang paling banyak pesanannya?",
      isi: [
        `<p>Manajer tidak mau urutan abjad. Ia mau yang terbanyak di atas. <code>sorted()</code> menerima <code>key=</code>: fungsi yang dipanggil untuk setiap isi, dan hasilnya yang dibandingkan. Tulis <b>nama</b> fungsinya tanpa tanda kurung.</p>`,
        { lang: "py", code: `hitung = {"android": 3, "web": 4, "ios": 1}
print(sorted(hitung))
print(sorted(hitung, key=len))
print(sorted(hitung, key=hitung.get, reverse=True))
print(max(hitung, key=hitung.get), min(hitung, key=hitung.get))`, note: "Mengurutkan dict berarti mengurutkan kuncinya. <code>key=len</code> mengurutkan menurut panjang nama. <code>key=hitung.get</code> mengurutkan menurut jumlahnya, jadi web di depan. <code>max()</code> dan <code>min()</code> menerima <code>key=</code> yang sama." },
        `<p>Untuk list of dict, pakai <code>itemgetter</code> dari modul <code>operator</code>. <code>itemgetter("shipping_fee")</code> membuat fungsi yang mengambil kunci itu dari satu dict.</p>`,
        { lang: "py", code: `from operator import itemgetter

pesanan = [
    {"order_id": 104487, "channel": "android", "shipping_fee": 12000},
    {"order_id": 104490, "channel": "ios", "shipping_fee": 0},
    {"order_id": 104493, "channel": "web", "shipping_fee": 18000},
    {"order_id": 104494, "channel": "web", "shipping_fee": 12000},
]
for p in sorted(pesanan, key=itemgetter("shipping_fee"), reverse=True):
    print(p["order_id"], p["shipping_fee"])
print(sorted(pesanan, key=itemgetter("channel", "order_id"))[0])`, note: "104487 dan 104494 sama-sama 12000 dan tetap dalam urutan asalnya. Pengurutan Python menjaga urutan isi yang sama nilainya (disebut <i>stable</i>). Dua kunci di <code>itemgetter</code> berarti urutkan menurut channel, lalu nomor pesanan." },
        { lang: "py", code: `kota = ["medan", "Depok", "Banjarmasin"]
print(sorted(kota))
print(sorted(kota, key=str.lower))`, note: "Tanpa <code>key=</code>, huruf besar mendahului huruf kecil. <code>key=str.lower</code> membandingkan versi huruf kecilnya, tanpa mengubah isi listnya." },
      ],
      cek: {
        q: "Kenapa <code>sorted(kota, key=len())</code> gagal?",
        opsi: [
          { t: "Karena <code>len</code> tidak boleh dipakai sebagai key", kenapa: "len justru sering dipakai sebagai key, asal ditulis tanpa kurung." },
          { t: "Kurungnya memanggil <code>len</code> saat itu juga, tanpa isi", benar: true, kenapa: "key= butuh fungsinya untuk dipanggil nanti, bukan hasil memanggilnya sekarang." },
          { t: "Karena <code>sorted()</code> hanya untuk angka", kenapa: "sorted() mengurutkan teks juga, menurut nomor Unicode hurufnya." },
        ],
      },
      latihan: ["py-02-24", "py-02-25"],
    },
    {
      title: "Ada cara lebih pendek untuk menghitung dan mengelompokkan",
      isi: [
        `<p>Pola <code>hitung.get(c, 0) + 1</code> begitu sering dipakai sehingga Python menyediakannya siap pakai di modul <code>collections</code>: <code>Counter</code>. Beri ia sebuah koleksi, dan ia menghitung berapa kali setiap nilai muncul.</p>`,
        { lang: "py", code: `from collections import Counter

channel = ["android", "web", "android", "ios", "web", "android", "web", "web"]
hitung = Counter(channel)
print(hitung["web"], hitung["toko"])
print(hitung.most_common(2))`, note: "Kunci yang belum ada bernilai 0, bukan KeyError. <code>most_common(2)</code> memberi dua pasangan terbanyak, dari yang terbesar." },
        `<p>Kalau yang dikumpulkan bukan jumlah, melainkan isinya, pakai <code>defaultdict</code>. Kamu memberi fungsi pembuat nilai awal. <code>defaultdict(list)</code> membuat list kosong untuk kunci baru, <code>defaultdict(int)</code> membuat 0.</p>`,
        { lang: "py", code: `from collections import defaultdict

pasangan = [("android", 104487), ("web", 104488), ("android", 104489),
            ("ios", 104490), ("web", 104491)]
per_channel = defaultdict(list)
total = defaultdict(int)
for channel, nomor in pasangan:
    per_channel[channel].append(nomor)
    total[channel] += 1

print(dict(per_channel))
print(dict(total))`, note: "Tidak perlu memeriksa apakah kuncinya sudah ada. <code>dict()</code> di dalam <code>print()</code> hanya merapikan tampilannya." },
        `<p>Hati-hati: sekadar membaca <code>per_channel["toko"]</code> dengan kurung siku sudah membuat kunci <code>toko</code>. Untuk bertanya saja, pakai <code>in</code> atau <code>.get()</code>.</p>
<div class="tw"><table class="t"><tr><th>Kebutuhan</th><th>Pakai</th></tr>
<tr><td>berapa kali setiap nilai muncul</td><td><code>Counter</code></td></tr>
<tr><td>kumpulkan isi per kelompok</td><td><code>defaultdict(list)</code></td></tr>
<tr><td>jumlahkan angka per kelompok</td><td><code>defaultdict(int)</code> atau <code>.get(k, 0)</code></td></tr></table></div>`,
      ],
      cek: {
        q: "<code>d = defaultdict(list)</code>, lalu kamu menulis <code>print(d[\"toko\"])</code>. Apa yang terjadi?",
        opsi: [
          { t: "KeyError, karena kuncinya belum ada", kenapa: "Itu perilaku dict biasa. defaultdict tidak melempar error untuk kunci baru." },
          { t: "Tercetak <code>[]</code>, dan kunci <code>toko</code> kini ada", benar: true, kenapa: "defaultdict membuat nilai awal begitu kunci baru dibaca dengan kurung siku." },
          { t: "Tercetak <code>None</code>", kenapa: "Nilai awalnya dibuat oleh <code>list</code>, yaitu list kosong." },
        ],
      },
      latihan: ["py-02-26", "py-02-27"],
    },
    {
      title: "Laporan pendek untuk manajer",
      isi: [
        `<p>Manajer minta laporan singkat: ongkir yang benar-benar dibayar (yang gratis dibuang), ringkasannya, dan daftar bernomor pesanan web. Menyaring lalu mengumpulkan ke list baru sering sekali dilakukan, jadi Python punya cara singkatnya: <b>comprehension</b>.</p>
<p>Bentuknya <code>[ekspresi for x in koleksi if syarat]</code>, dan ekspresi berarti potongan kode yang menghasilkan nilai. Bacanya <code>[nilai for x in koleksi if syarat]</code>: untuk setiap <code>x</code> yang lolos syarat, ambil nilainya. Bagian <code>if</code> boleh tidak ada. Untuk dict, tulis <code>{kunci: nilai for x in koleksi}</code>.</p>`,
        { lang: "py", code: `ongkir = [12000, 9000, 15000, 0, 9000, 9000, 18000, 12000]

berbayar = []
for f in ongkir:
    if f > 0:
        berbayar.append(f)
print(berbayar)
print([f for f in ongkir if f > 0])
print({k: len(k) for k in ["web", "android", "ios"]})`, note: "Dua baris pertama keluaran sama persis: comprehension hanya menulis <code>for</code> dan <code>.append()</code> tadi dalam satu baris. Seperti SQL, bagian <code>if</code> adalah WHERE dan bagian depan adalah SELECT." },
        `<p>Bagian depan boleh menghitung sesuatu, misalnya <code>f // 1000</code> untuk ongkir dalam ribuan. Terjemahan SQL-nya: <code>SELECT order_id</code> menjadi <code>[p["order_id"] for p in pesanan]</code>, <code>WHERE status = 'completed'</code> menjadi <code>if p["status"] == "completed"</code>, <code>DISTINCT</code> menjadi <code>set()</code>, dan <code>ORDER BY</code> menjadi <code>sorted()</code>. Comprehension dengan kurung kurawal tanpa titik dua membuat set.</p>`,
        { lang: "py", code: `ongkir = [15000, 18000, 0, 12000, 0]
print([f // 1000 for f in ongkir if f > 0])
print({f // 1000 for f in ongkir})`, note: "Baris pertama list <code>[15, 18, 12]</code>. Baris kedua set: dua angka 0 menjadi satu, dan urutannya tidak dijamin." },
        `<h3>sum(), min(), max()</h3>
<p>Padanan SUM, MIN, dan MAX. Bedanya pada koleksi kosong: <code>sum([])</code> memberi 0, sedangkan <code>min([])</code> dan <code>max([])</code> gagal dengan <code>ValueError</code>, kecuali diberi <code>default=</code>, nilai yang dipakai kalau koleksinya kosong.</p>`,
        { lang: "py", code: `berbayar = [12000, 9000, 15000, 9000, 9000, 18000, 12000]
print(sum(berbayar), min(berbayar), max(berbayar))
print(sum([]), max([], default=0))`, note: "Jumlahnya 84000 dalam tujuh pesanan." },
        `<h3>enumerate() dan zip()</h3>
<p><code>enumerate(koleksi)</code> dan <code>zip(a, b)</code> sering dipakai bersama. Nomor pesanan web ada di satu list, ongkirnya di list lain. <code>zip(a, b)</code> memasangkan isi keduanya menurut posisi: pertama dengan pertama, kedua dengan kedua.</p>`,
        { lang: "py", code: `web = [104488, 104491, 104493, 104494]
fee = [9000, 9000, 18000, 12000]
for order, f in zip(web, fee):
    print(order, f)
print(list(zip(["a", "b", "c"], [1, 2])))`, note: "Baris terakhir menunjukkan jebakannya: <code>zip()</code> berhenti di koleksi terpendek, sehingga <code>'c'</code> hilang tanpa peringatan." },
        `<p>Manajer minta daftarnya bernomor. <code>enumerate()</code> memberi nomor urut di setiap putaran, mulai 0 atau sesuai <code>start=</code>. Pasangan dari <code>zip()</code> dibongkar di dalam kurung, <code>(order, f)</code>:</p>`,
        { lang: "py", code: `web = [104488, 104491, 104493, 104494]
fee = [9000, 9000, 18000, 12000]
for no, (order, f) in enumerate(zip(web, fee), start=1):
    print(f"{no}. {order}: {f}")`, note: "Tanpa <code>start=1</code>, daftarnya mulai dari 0." },
      ],
      cek: {
        q: "Kamu memasangkan 8 nomor pesanan dengan list ongkir yang hanya berisi 7 nilai lewat <code>zip()</code>. Apa yang terjadi?",
        opsi: [
          { t: "Error karena panjangnya berbeda", kenapa: "<code>zip()</code> biasa tidak memeriksa panjang." },
          { t: "Pesanan kedelapan dipasangkan dengan None", kenapa: "Tidak ada nilai pengisi otomatis." },
          { t: "Hanya 7 pasangan, pesanan terakhir hilang diam-diam", benar: true, kenapa: "Periksa panjang kedua list dengan <code>len()</code> sebelum memasangkannya." },
        ],
      },
      latihan: ["py-02-10", "py-02-11", "py-02-09"],
    },
    {
      title: "Kota mana yang muncul di web dan android?",
      isi: [
        `<p>Pertanyaan terakhir datang dari tim pemasaran: kota mana saja yang memesan lewat web, lewat android, dan lewat keduanya? Kota Medan muncul di dua pesanan, sehingga perlu dibuang kembarannya.</p>
<p><b>set</b> (himpunan) adalah koleksi tanpa nilai kembar dan tanpa urutan. Buat dengan <code>{"Medan", "Depok"}</code> atau <code>set(koleksi)</code> yang sekaligus membuang kembaran. <code>{}</code> kosong adalah dict, jadi set kosong ditulis <code>set()</code>. Tambah nilai dengan <code>.add(x)</code>.</p>`,
        { lang: "py", code: `kota = ["Banjarmasin", "Depok", "Medan", "Denpasar",
        "Tangerang", "Semarang", "Medan", "Surabaya"]
print(len(kota), len(set(kota)))`, note: "Delapan pesanan, tujuh kota: padanan <code>count(distinct …)</code>." },
        `<p>Dua set bisa digabung dan dibandingkan:</p>
<div class="tw"><table class="t"><tr><th>Tanda</th><th>Isinya</th><th>Di SQL</th></tr>
<tr><td><code>a | b</code></td><td>ada di salah satu atau keduanya</td><td>UNION</td></tr>
<tr><td><code>a &amp; b</code></td><td>ada di keduanya</td><td>INTERSECT</td></tr>
<tr><td><code>a - b</code></td><td>ada di <code>a</code>, tidak di <code>b</code></td><td>EXCEPT</td></tr></table></div>
<p>Ketiga perintah SQL itu juga membuang baris kembar kalau tidak ditulis ALL, sama dengan set.</p>`,
        { lang: "py", code: `web = {"Depok", "Tangerang", "Medan", "Surabaya"}
android = {"Banjarmasin", "Medan", "Semarang"}

print(sorted(web & android))
print(sorted(web - android))
print(sorted(web | android))`, note: "Hanya Medan yang ada di keduanya (Tono lewat web, Oki lewat android). Depok, Surabaya, dan Tangerang hanya di web." },
        `<p>Perhatikan <code>sorted()</code> di atas. Set tidak berurutan, jadi mencetaknya langsung bisa memberi urutan yang tidak kamu duga. Kalau urutan penting, urutkan dulu.</p>`,
      ],
      cek: {
        q: "Kamu ingin daftar kota unik, tetapi urutannya tetap seperti kemunculan pertama. Rekanmu mengusulkan <code>list(set(kota))</code>. Bagaimana menurutmu?",
        opsi: [
          { t: "Tepat, hasilnya urut seperti aslinya", kenapa: "Set tidak menyimpan urutan, jadi urutannya bisa berubah." },
          { t: "Kembarannya hilang, tetapi urutannya tidak terjamin", benar: true, kenapa: "Kalau urutan asli penting, simpan sendiri dengan list sambil mengingat yang sudah dilihat di set." },
          { t: "Error, karena set tidak bisa diubah menjadi list", kenapa: "<code>list()</code> menerima set dan membuat list darinya." },
        ],
      },
      latihan: ["py-02-08", "py-02-12", "py-02-13"],
    },
  ],
  perintah: [
    { kelompok: "Memilih", bentuk: "if syarat:\n    ...\nelif syarat_lain:\n    ...\nelse:\n    ...", arti: "Hanya blok pertama yang benar yang dijalankan. Blok ditandai titik dua dan 4 spasi." },
    { bentuk: "match nilai:\n    case \"a\" | \"b\":\n        ...\n    case _:\n        ...", arti: "Mencocokkan satu nilai. Tanpa case _, nilai tak dikenal dilewati diam-diam." },
    { bentuk: "pass", arti: "Isi untuk blok yang belum ada isinya." },
    { kelompok: "Mengulang", bentuk: "for x in koleksi:", arti: "Mengulang untuk setiap isi, sesuai urutan." },
    { bentuk: "range(akhir)\nrange(awal, akhir, langkah)", arti: "Deretan bilangan bulat. Angka akhir tidak ikut." },
    { bentuk: "while syarat:", arti: "Mengulang selama syarat True. Harus ada yang membuatnya False." },
    { bentuk: "break\ncontinue", arti: "Keluar dari perulangan, atau lompat ke putaran berikutnya." },
    { kelompok: "list", bentuk: "[a, b, c]\nlist(koleksi)", arti: "Koleksi berurutan yang bisa diubah." },
    { bentuk: "daftar[i]\ndaftar[awal:akhir:langkah]", arti: "Indeks mulai 0, negatif dari belakang. Irisan tidak menyertakan akhir, dan [::-1] membalik." },
    { bentuk: "daftar.append(x)\ndaftar.extend(koleksi)\ndaftar.insert(i, x)", arti: "Menambah di ujung satu atau banyak, atau menyisipkan." },
    { bentuk: "daftar.pop()\ndaftar.remove(x)\ndel daftar[i]", arti: "Membuang menurut posisi (pop, del) atau menurut nilai (remove)." },
    { bentuk: "daftar.index(x)\ndaftar.count(x)", arti: "Posisi pertama dan jumlah kemunculan." },
    { bentuk: "daftar.sort(reverse=True)\nsorted(koleksi, key=fungsi, reverse=True)", arti: ".sort() mengubah aslinya dan mengembalikan None. sorted() membuat list baru." },
    { bentuk: "ord(huruf)", arti: "Nomor Unicode sebuah huruf, dasar urutan teks." },
    { kelompok: "tuple, dict, set", bentuk: "(a, b)\ntuple(koleksi)\nx, y = pasangan", arti: "Urutan yang tidak bisa diubah, bisa dibongkar ke beberapa variabel." },
    { bentuk: "{\"kunci\": nilai}\ndict(pasangan)\nd[\"kunci\"] = nilai", arti: "Pasangan kunci dan nilai. Mengambil kunci yang tidak ada dengan kurung siku: KeyError." },
    { bentuk: "d.get(kunci, nilai_bawaan)\nkunci in d", arti: "Mengambil tanpa error, dan memeriksa ada tidaknya." },
    { bentuk: "d.keys()\nd.values()\nd.items()", arti: "Kunci, nilai, dan pasangan untuk diulang." },
    { bentuk: "{a, b}\nset(koleksi)\ns.add(x)", arti: "Tanpa kembar dan tanpa urutan. Set kosong ditulis set()." },
    { bentuk: "a | b, a & b, a - b", arti: "Gabungan, irisan, selisih, seperti UNION, INTERSECT, EXCEPT." },
    { kelompok: "Menyalin", bentuk: "daftar.copy()\ndaftar[:]", arti: "Salinan dangkal: dict di dalamnya tetap dipakai bersama." },
    { bentuk: "import copy\ncopy.deepcopy(data)", arti: "Salinan sampai ke dalam." },
    { kelompok: "Meringkas", bentuk: "[ekspresi for x in koleksi if syarat]\n{kunci: nilai for x in koleksi}", arti: "Comprehension list dan dict." },
    { bentuk: "sum(koleksi)\nmin(koleksi, default=0)\nmax(koleksi, key=fungsi)", arti: "Total, terkecil, terbesar. Koleksi kosong membuat min dan max gagal tanpa default=." },
    { bentuk: "len(koleksi)\nx in koleksi", arti: "Jumlah isi dan pemeriksaan keanggotaan." },
    { bentuk: "enumerate(koleksi, start=1)", arti: "Memberi nomor urut di setiap putaran." },
    { bentuk: "zip(a, b)", arti: "Memasangkan menurut posisi; berhenti di yang terpendek." },
    { bentuk: "from operator import itemgetter\nsorted(data, key=itemgetter(\"kolom\"))", arti: "Mengurutkan list of dict menurut satu atau beberapa kunci." },
    { bentuk: "from collections import Counter\nCounter(koleksi).most_common(n)", arti: "Menghitung kemunculan; kunci yang tidak ada bernilai 0." },
    { bentuk: "from collections import defaultdict\ndefaultdict(list)", arti: "Dict yang membuat nilai awal untuk kunci baru, bahkan saat hanya dibaca." },
  ],
  tsql: [],
  summary: [
    "<code>if</code>/<code>elif</code>/<code>else</code> menjalankan blok pertama yang syaratnya True. Blok ditandai titik dua dan indentasi 4 spasi; salah indentasi memberi IndentationError. <code>pass</code> mengisi blok kosong.",
    "<code>for</code> mengulang isi koleksi sesuai urutannya; <code>range(awal, akhir, langkah)</code> tidak menyertakan angka akhir. <code>while</code> mengulang selama syaratnya True, jadi pastikan syaratnya bisa menjadi False.",
    "<code>break</code> keluar dari perulangan terdalam, <code>continue</code> lompat ke putaran berikutnya.",
    "list berurutan dan bisa diubah: indeks mulai 0, <code>-1</code> isi terakhir, slicing <code>[awal:akhir]</code> tanpa posisi akhir. <code>=</code> tidak menyalin list; pakai <code>[:]</code> atau <code>.copy()</code>.",
    "<code>sorted()</code> membuat list urut baru; <code>.sort()</code> mengubah list itu sendiri dan mengembalikan None.",
    "tuple tidak bisa diubah dan bisa dibongkar ke beberapa variabel. dict menyimpan kunci unik dengan urutan masuk; <code>.get(kunci, bawaan)</code> menghindari KeyError.",
    "set membuang nilai kembar dan tidak berurutan. <code>|</code>, <code>&amp;</code>, <code>-</code> setara UNION, INTERSECT, EXCEPT.",
    "<code>enumerate()</code> memberi nomor urut, <code>zip()</code> memasangkan koleksi dan berhenti di yang terpendek. <code>min()</code>/<code>max()</code> pada koleksi kosong error kecuali diberi <code>default=</code>.",
    "<code>match</code> mencocokkan satu nilai; <code>case _</code> menangkap sisanya.",
    "list, dict, set bisa diubah, dan <code>=</code> hanya memberi nama kedua. <code>.copy()</code> salinan dangkal, <code>copy.deepcopy()</code> salinan dalam.",
    "<code>key=</code> menentukan dasar urutan. <code>Counter</code> menghitung, <code>defaultdict(list)</code> mengelompokkan.",
    "Data baris dibawa sebagai list of dict. WHERE setara if di dalam for, GROUP BY setara dict penghitung, DISTINCT setara set.",
  ],
  drills,
};
