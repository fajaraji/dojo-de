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
  topik: "if, for, while, list, tuple, dict, set, comprehension, enumerate, zip",
  lead: "Tim operasional TokoKita memintamu memeriksa delapan pesanan hari Sabtu: mana yang harus ditindaklanjuti, berapa ongkirnya per channel, dan dari kota mana saja pembelinya. Di SQL kamu menjawabnya dengan WHERE dan GROUP BY. Di bab ini kamu menjawabnya dengan Python, sambil belajar membuat program memilih dan mengulang.",
  minutes: 75,
  goals: [
    "Memilih blok kode yang dijalankan dengan <code>if</code>, <code>elif</code>, dan <code>else</code>, dan menulis indentasi dengan benar.",
    "Mengulang kode dengan <code>for</code> dan <code>while</code>, lalu mengendalikannya dengan <code>break</code> dan <code>continue</code>.",
    "Menyimpan dan mengolah data dengan list, tuple, dict, dan set.",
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
    { term: "kunci", def: "Bagian pasangan di dict yang dipakai untuk mencari nilainya. Disebut juga <i>key</i>." },
    { term: "comprehension", def: "Cara singkat membuat list atau dict dari sebuah perulangan dalam satu baris, misalnya <code>[x for x in data if x &gt; 0]</code>." },
    { term: "list of dict", def: "List yang setiap isinya sebuah dict. Setiap dict mewakili satu baris data, dengan nama kolom sebagai kunci." },
  ],
  introduces: ["py:if","py:elif","py:else","py:for","py:while","py:break","py:continue","py:range()","py:list()","py:dict()","py:set()","py:tuple()","py:enumerate()","py:zip()","py:sorted()","py:sum()","py:min()","py:max()","py:comprehension","py:pass"],
  sections: [
    {
      title: "104492 dibatalkan. Apa yang harus dilakukan?",
      isi: [
        `<p>Tim operasional mengirim delapan pesanan hari Sabtu, 21 September 2024, dan minta setiap pesanan diberi tindak lanjut. Yang selesai tidak perlu apa-apa, yang batal uangnya dikembalikan, yang dikembalikan (<code>returned</code>) barangnya diperiksa.</p>`,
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
        `<p>Slicing tidak pernah memberi error ini: <code>ongkir[6:100]</code> cukup mengembalikan dua isi terakhir.</p>
<h3>Mengubah list</h3>
<p>Selain <code>.append(x)</code>, ada <code>.extend(koleksi)</code> yang menambah semua isi koleksi lain, dan <code>.pop()</code> yang membuang isi terakhir sambil mengembalikannya (<code>.pop(0)</code> yang pertama). Satu posisi diganti dengan <code>daftar[i] = nilai</code>. Hati-hati dengan <code>=</code>, karena ia tidak menyalin list.</p>`,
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
<p><b>dict</b> (<i>dictionary</i>) menyimpan pasangan <b>kunci</b> dan nilai di antara kurung kurawal. Nilai diambil dengan <code>p["status"]</code>, ditambah atau diubah dengan <code>p["kunci"] = nilai</code>. Kunci selalu unik: menyimpan ke kunci yang sudah ada menimpa nilai lamanya. Teks dan angka bisa jadi kunci, list dan dict tidak.</p>`,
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
<p>Satu baris tabel menjadi satu dict, dan semuanya ditaruh dalam list. Bentuk ini disebut <b>list of dict</b>. Data JSON (format teks yang umum dikirim API) juga terbaca begini: menurut dokumentasi Python, objek JSON (pasangan nama dan nilai di dalam <code>{}</code>) menjadi dict, dan array JSON (daftar di dalam <code>[]</code>) menjadi list.</p>`,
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
        `<blockquote class="tiket" lang="en"><b>Operations manager, chat</b><p>Can you give me the number of orders and the total shipping fee per channel for that Saturday? Skip anything that was cancelled.</p></blockquote>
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
    hitung[c] = hitung.get(c, 0) + 1
    total[c] = total.get(c, 0) + p["shipping_fee"]

for c, n in sorted(hitung.items()):
    print(c, n, total[c])`, note: "Android tinggal 2 pesanan karena 104492 batal, dan ongkirnya 12000 + 15000 = 27000. Dict <code>hitung</code> bekerja seperti <code>count(*)</code>, dict <code>total</code> seperti <code>sum(shipping_fee)</code>." },
        `<p><code>.items()</code> memberi pasangan (kunci, nilai). Kalau hanya butuh salah satunya, pakai <code>.keys()</code> untuk kunci atau <code>.values()</code> untuk nilai. Sejak Python 3.7, dict menyimpan urutan saat kunci dimasukkan, sedangkan PostgreSQL tidak menjamin urutan tanpa ORDER BY.</p>
<h3>tuple: pasangan yang tidak bisa diubah</h3>
<p>Setiap pasangan dari <code>.items()</code> adalah <b>tuple</b>: urutan seperti list, tetapi isinya tidak bisa diubah setelah dibuat (mencobanya memberi <code>TypeError</code>). Tuple juga bisa jadi kunci dict. Isinya bisa dibongkar ke beberapa variabel sekaligus, seperti <code>c, n</code> di atas. <code>sorted()</code> membandingkan tuple dari isi pertama, lalu isi kedua kalau yang pertama sama.</p>`,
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
      title: "Laporan pendek untuk manajer",
      isi: [
        `<p>Manajer minta laporan singkat: ongkir yang benar-benar dibayar (yang gratis dibuang), ringkasannya, dan daftar bernomor pesanan web. Menyaring lalu mengumpulkan ke list baru sering sekali dilakukan, jadi Python punya cara singkatnya: <b>comprehension</b>.</p>
<p>Bacanya <code>[nilai for x in koleksi if syarat]</code>: untuk setiap <code>x</code> yang lolos syarat, ambil nilainya. Bagian <code>if</code> boleh tidak ada. Untuk dict, tulis <code>{kunci: nilai for x in koleksi}</code>.</p>`,
        { lang: "py", code: `ongkir = [12000, 9000, 15000, 0, 9000, 9000, 18000, 12000]

berbayar = []
for f in ongkir:
    if f > 0:
        berbayar.append(f)
print(berbayar)
print([f for f in ongkir if f > 0])
print({k: len(k) for k in ["web", "android", "ios"]})`, note: "Dua baris pertama keluaran sama persis: comprehension hanya menulis <code>for</code> dan <code>.append()</code> tadi dalam satu baris. Seperti SQL, bagian <code>if</code> adalah WHERE dan bagian depan adalah SELECT." },
        `<h3>sum(), min(), max()</h3>
<p>Padanan SUM, MIN, dan MAX. Bedanya pada koleksi kosong: <code>sum([])</code> memberi 0, sedangkan <code>min([])</code> dan <code>max([])</code> gagal dengan <code>ValueError</code>, kecuali diberi <code>default=</code>, nilai yang dipakai kalau koleksinya kosong.</p>`,
        { lang: "py", code: `berbayar = [12000, 9000, 15000, 9000, 9000, 18000, 12000]
print(sum(berbayar), min(berbayar), max(berbayar))
print(sum([]), max([], default=0))`, note: "Jumlahnya 84000 dalam tujuh pesanan." },
        `<h3>enumerate() dan zip()</h3>
<p>Nomor pesanan web ada di satu list, ongkirnya di list lain. <code>zip(a, b)</code> memasangkan isi keduanya menurut posisi: pertama dengan pertama, kedua dengan kedua.</p>`,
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
<p><b>set</b> (himpunan) adalah koleksi tanpa nilai kembar dan tanpa urutan. Buat dengan <code>{"Medan", "Depok"}</code> atau <code>set(koleksi)</code> yang sekaligus membuang kembaran. <code>{}</code> kosong adalah dict, jadi set kosong ditulis <code>set()</code>. Tambah nilai dengan <code>.add()</code>.</p>`,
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
    "Data baris dibawa sebagai list of dict. WHERE setara if di dalam for, GROUP BY setara dict penghitung, DISTINCT setara set.",
  ],
  drills,
};
