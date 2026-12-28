// Bab 1 Python: nilai, variabel, tipe, operator, teks, dan konversi tipe.
// Fakta tentang Python dicek lewat Context7: /python/cpython (dokumentasi resmi Python 3), /python/peps (PEP 8),
// /websites/pyodide_en_stable (Pyodide), /websites/postgresql (ROUND di PostgreSQL), /microsoftdocs/fabric-docs (notebook Fabric).
// Kasus: pelanggan pesanan 104493 bertanya kenapa ia membayar 745.100.
import { drills } from "./soal/py-01.js";

export default {
  id: "py-01",
  part: "python",
  title: "Python dasar: nilai, variabel, tipe, operator",
  topik: "print, variabel, tipe data, operator hitung, round, Decimal, f-string, metode teks, int, is None",
  lead: "Seorang pelanggan bertanya kenapa tagihannya sekian, dan layanan pelanggan minta rinciannya ditulis rapi. Di bab ini kamu menulis program pertamamu dengan Python: menghitung tagihan itu, memeriksanya, lalu menyusunnya menjadi pesan yang bisa dikirim.",
  minutes: 90,
  goals: [
    "Menjelaskan kapan data engineer memakai Python di samping SQL.",
    "Menjalankan Python di Dojo, dan tahu cara memasangnya di laptop Windows.",
    "Mencetak hasil dengan <code>print()</code> dan memeriksa tipe nilai dengan <code>type()</code>.",
    "Menyimpan nilai di variabel dengan nama yang mengikuti PEP 8.",
    "Membaca jenis error Python dan menemukan penyebabnya dari baris terakhir pesannya.",
    "Menghitung uang berpecahan dengan <code>Decimal</code> dan aturan pembulatan yang ditentukan.",
    "Menerjemahkan aturan SQL (CAST, COALESCE, LIKE, IS NULL) ke Python dengan hasil yang sama.",
    "Menghitung dengan operator hitung, lalu membulatkan dengan <code>round()</code> dan tahu bedanya dengan ROUND di PostgreSQL.",
    "Membandingkan nilai, menggabung syarat dengan <code>and</code>, <code>or</code>, dan <code>not</code>, dan memeriksa None dengan <code>is</code>.",
    "Merapikan teks dengan f-string dan metode teks, lalu mengubah teks menjadi angka.",
  ],
  terms: [
    { term: "variabel", def: "Nama yang menunjuk ke sebuah nilai, misalnya <code>ongkir = 15000</code>. Nilainya bisa diganti kapan saja dengan tanda <code>=</code>." },
    { term: "tipe data python", def: "Jenis sebuah nilai di Python, yang menentukan operasi apa yang bisa dilakukan. Tipe dasarnya int (bilangan bulat), float (angka desimal), str (teks), bool (True/False), dan NoneType (hanya berisi None)." },
    { term: "fungsi bawaan", def: "Fungsi yang sudah tersedia di Python tanpa perlu dibuat atau dipasang, misalnya <code>print()</code>, <code>type()</code>, dan <code>len()</code>." },
    { term: "pyodide", def: "Python resmi (CPython) yang dipindahkan ke WebAssembly, sehingga bisa berjalan di browser. Dojo memakainya untuk menjalankan kode Python-mu." },
    { term: "metode", def: "Fungsi yang menempel pada sebuah nilai dan dipanggil dengan titik, misalnya <code>sku.upper()</code>." },
    { term: "f-string", def: "Teks yang diawali huruf <code>f</code>, misalnya <code>f\"Ongkir {ongkir}\"</code>. Isi kurung kurawal dihitung lalu dimasukkan ke teks." },
    { term: "pembulatan ke genap", def: "Aturan <code>round()</code> di Python: kalau nilai tepat di tengah dua kandidat, dipilih kandidat yang genap. <code>round(2.5)</code> menjadi 2. Disebut juga <i>banker's rounding</i>." },
    { term: "Decimal", def: "Jenis angka desimal dari modul <code>decimal</code> yang menyimpan angka persis seperti ditulis, misalnya <code>Decimal(\"0.1\")</code>. Dipakai untuk uang berpecahan." },
    { term: "falsy", def: "Sebutan untuk nilai yang dianggap salah saat dipakai sebagai syarat, misalnya <code>False</code>, <code>None</code>, nol, dan teks kosong. Kebalikannya <i>truthy</i>, nilai yang dianggap benar." },
    { term: "Traceback", def: "Pesan error Python yang menunjukkan jejak letak kesalahan. Baris terakhirnya berisi jenis error dan penyebabnya." },
    { term: "notebook", def: "Dokumen berisi sel kode yang dijalankan satu per satu. Hasil setiap sel muncul tepat di bawahnya." },
  ],
  introduces: ["py:print()","py:type()","py:int()","py:float()","py:str()","py:bool()","py:round()","py:abs()","py:len()","py:True","py:False","py:None","py:and","py:or","py:not","py:in","py:is","py:f-string","py:import decimal"],
  sections: [
    {
      title: "Tono bertanya: kenapa saya ditagih 745.100?",
      isi: [
        `<p>Tono Tanjung dari Medan menghubungi layanan pelanggan. Ia membayar 745.100 rupiah untuk pesanan 104493 dan ingin tahu dari mana angkanya. Isi pesanannya dua baris di tabel <code>app.order_items</code>, ditambah ongkir 18.000:</p>`,
        { tabel: "select p.product_name, oi.qty, oi.unit_price::int, oi.discount::int from app.order_items oi join app.products p using (product_id) where oi.order_id = 104493 order by oi.line_no",
          judul: "Isi pesanan 104493", kolom: ["Barang", "Jumlah", "Harga satuan", "Potongan"] },
        `<p>Hitungannya: dua earphone dikurangi potongan, ditambah tiga matras, ditambah ongkir. Kali ini kamu menghitungnya dengan <b>Python</b>, sebuah bahasa pemrograman. Kamu menulis perintah baris demi baris, lalu Python menjalankannya dari atas ke bawah.</p>`,
        { lang: "py", code: `print("Tagihan pesanan 104493")
# 2 earphone dikurangi potongan, 3 matras, lalu ongkir
print(2 * 273900 - 27400 + 3 * 68900 + 18000)`, note: "Cocok dengan uang yang dibayar Tono: 745100. Tanda <code>*</code> berarti kali, dan perkalian dikerjakan sebelum tambah dan kurang." },
        `<p><code>print()</code> mencetak isi tanda kurung ke layar. Ini <b>fungsi bawaan</b>, yaitu fungsi yang sudah tersedia tanpa perlu kamu buat. Teks ditulis di antara tanda kutip, boleh kutip satu (<code>'...'</code>) atau kutip dua (<code>"..."</code>). Angka ditulis tanpa titik ribuan. Baris yang diawali <code>#</code> adalah <i>komentar</i>, catatan untuk pembaca kode yang diabaikan Python.</p>
<p>SQL bekerja di dalam database. Python dipakai data engineer untuk pekerjaan di luarnya: membaca berkas kiriman sistem lain, mengambil data dari API (alamat web yang mengirim data kalau diminta program), dan menjalankan langkah yang sama setiap hari tanpa diketik ulang. Python tidak menggantikan SQL.</p>
<p>Di Dojo, kodemu dijalankan oleh <b>Pyodide</b>: Python resmi (CPython) yang dipindahkan ke WebAssembly, format program yang bisa dijalankan browser. Versinya 3.14. Pemuatan pertama perlu ditunggu sebentar, dan setiap contoh atau soal dijalankan dari awal.</p>
<h3>Kalau mau mencobanya di laptop</h3>
<p>Di Windows, pasang <b>Python install manager</b>, alat resmi dari tim Python, dari python.org/downloads atau Microsoft Store (keduanya sama). Setelah itu buka PowerShell baru. Kalau belum ada Python sama sekali, mengetik <code>python</code> saja juga memasang versi stabil terbaru.</p>`,
        { lang: "shell", code: "py install 3.14\npython --version\npy list", note: "Baris pertama memasang Python 3.14, versi yang sama dengan Dojo. Baris kedua mencetak versinya, misalnya <code>Python 3.14.2</code>. Baris ketiga menampilkan semua versi yang terpasang." },
        `<aside class="kerja"><p>Notebook di Microsoft Fabric (dokumen berisi sel kode yang dijalankan satu per satu) mendukung kernel Python, yaitu mesin yang menjalankan kodenya. PySpark, Python untuk mesin pengolah data besar Spark, juga didukung.</p></aside>`,
      ],
      cek: {
        q: "Rekanmu menulis <code>print(\"2 * 273900\")</code>, lengkap dengan tanda kutipnya. Apa yang tampil di layar?",
        opsi: [
          { t: "547800", kenapa: "Itu hasilnya kalau tanpa kutip. Di dalam kutip, Python tidak menghitung apa pun." },
          { t: "2 * 273900", benar: true, kenapa: "Semua yang di antara tanda kutip adalah teks, jadi dicetak apa adanya." },
          { t: "Error, karena teks tidak bisa dikali", kenapa: "Tidak ada perkalian di sini. Tanda bintangnya hanya huruf di dalam teks." },
        ],
      },
    },
    {
      title: "Bagaimana kalau potongannya ternyata salah?",
      isi: [
        `<p>Layanan pelanggan bertanya: kalau potongan 27.400 itu tidak ada, berapa tagihannya? Di baris panjang tadi, kamu harus mencari angka mana yang potongan. Lebih enak kalau setiap angka punya nama.</p>
<p>Nama yang menunjuk ke sebuah nilai disebut <b>variabel</b>. Tanda <code>=</code> berarti "simpan nilai di kanan ke nama di kiri", bukan "sama dengan".</p>`,
        { lang: "py", code: `harga_earphone = 273900
harga_matras = 68900
potongan = 27400
ONGKIR = 18000

nilai_barang = 2 * harga_earphone - potongan + 3 * harga_matras
print(nilai_barang)
print(nilai_barang + ONGKIR)

potongan = 0
print(nilai_barang + ONGKIR)`, tebak: "Baris terakhir ditulis setelah potongan diganti menjadi 0. Angka berapa yang keluar?",
          note: "727100 adalah nilai barang, 745100 adalah tagihan. Baris terakhir tetap 745100. <code>nilai_barang</code> sudah dihitung sebelum <code>potongan</code> diganti, dan Python tidak menghitungnya ulang sendiri." },
        `<p>Ini beda dengan rumus di spreadsheet. Untuk mendapat tagihan baru, baris <code>nilai_barang = …</code> harus dijalankan lagi setelah <code>potongan</code> diubah.</p>`,
        { lang: "py", code: `potongan = 0
nilai_barang = 2 * 273900 - potongan + 3 * 68900
print(nilai_barang + 18000)`, note: "Tanpa potongan, tagihannya 772500, lebih mahal 27.400." },
        `<h3>Aturan memberi nama</h3>
<ul><li>Boleh berisi huruf, angka, dan garis bawah <code>_</code>, tetapi tidak boleh diawali angka. <code>ongkir2</code> boleh, <code>2ongkir</code> tidak.</li>
<li>Huruf besar dan kecil dibedakan: <code>Ongkir</code> dan <code>ongkir</code> adalah dua variabel.</li>
<li>Kata kunci Python, misalnya <code>None</code>, <code>True</code>, <code>and</code>, dan <code>is</code>, tidak bisa dipakai. Nama fungsi bawaan seperti <code>print</code> bisa dipakai tanpa error, tetapi jangan: sesudah itu fungsi aslinya tidak bisa dipanggil lagi.</li></ul>
<p><b>PEP 8</b>, panduan gaya resmi Python, menyarankan huruf kecil dengan kata dipisah garis bawah: <code>harga_matras</code>, bukan <code>HargaMatras</code>. Jadi tulis <code>harga_satuan</code>, bukan <code>HargaSatuan</code> atau <code>hargasatuan</code>. Gaya ini sering disebut <i>snake_case</i> dan sama dengan nama kolom TokoKita seperti <code>shipping_fee</code>. Nilai yang tidak akan diubah ditulis huruf besar semua, seperti <code>ONGKIR</code> atau <code>ONGKIR_STANDAR</code>. Nilai tetap seperti itu disebut <i>konstanta</i>.</p>
<p>Variabel boleh diberi nilai baru kapan saja, bahkan dengan tipe lain, misalnya angka diganti teks. Python tidak melarang, jadi kamu yang menjaganya.</p>`,
      ],
      cek: {
        q: "Kamu menulis <code>ongkir = 18000</code>, lalu <code>total = 727100 + ongkir</code>, lalu <code>ongkir = 0</code>, lalu <code>print(total)</code>. Apa yang dicetak?",
        opsi: [
          { t: "727100, karena ongkir sekarang 0", kenapa: "<code>total</code> menyimpan hasil hitungan, bukan rumusnya. Mengubah <code>ongkir</code> sesudahnya tidak menyentuhnya." },
          { t: "745100", benar: true, kenapa: "Penjumlahan dikerjakan saat baris itu dijalankan, ketika ongkir masih 18000." },
          { t: "Error, karena ongkir diberi nilai dua kali", kenapa: "Memberi nilai baru ke variabel adalah hal biasa di Python." },
        ],
      },
      latihan: ["py-01-16"],
    },
    {
      title: "Program berhenti sebelum sempat menghitung",
      isi: [
        `<p>Kamu mengetik ulang hitungan matras dengan terburu-buru, dan yang keluar bukan angka, melainkan pesan error.</p>`,
        { lang: "py", code: `harga_matras = 68900
print(3 * harga_matrass)`, galat: "NameError" },
        `<p>Di laptop, pesan asli Python diawali kata <code>Traceback</code>, yaitu jejak letak error-nya: nama berkas dan nomor baris. Baca baris <b>terakhirnya</b> dulu. Di situ ada jenis error dan penyebabnya. <code>NameError</code> berarti kamu menyebut nama yang belum pernah diberi nilai. Di sini huruf s-nya dobel. Salah huruf besar juga begitu: <code>Harga_matras</code> dan <code>harga_matras</code> adalah dua nama.</p>
<p>Jenis kedua muncul kalau bentuk kalimat kodenya salah, misalnya lupa koma atau kurung tutup:</p>`,
        { lang: "py", code: `print("Mulai menghitung")
print("Total" 745100)`, galat: "SyntaxError", note: "Perhatikan bahwa baris pertama tidak ikut tercetak. Python membaca seluruh kode dulu, dan kalau bentuknya salah, tidak satu baris pun dijalankan." },
        `<p><code>SyntaxError</code> berarti Python tidak mengerti susunan kodenya. Error lain baru muncul saat barisnya dijalankan, jadi baris-baris di atasnya sempat bekerja. Ini lima jenis yang akan kamu temui di bab ini:</p>
<div class="tw"><table class="t"><tr><th>Jenis</th><th>Artinya</th><th>Contoh penyebab</th></tr>
<tr><td><code>SyntaxError</code></td><td>susunan kode salah</td><td>koma, titik dua, kurung, atau tanda kutip kurang</td></tr>
<tr><td><code>NameError</code></td><td>nama belum dikenal</td><td>salah ketik nama variabel</td></tr>
<tr><td><code>TypeError</code></td><td>jenis nilainya tidak cocok untuk operasi itu</td><td>teks ditambah angka</td></tr>
<tr><td><code>ValueError</code></td><td>jenisnya cocok, isinya tidak</td><td><code>int("dua")</code></td></tr>
<tr><td><code>ZeroDivisionError</code></td><td>membagi dengan nol</td><td>rata-rata dari nol pesanan</td></tr></table></div>`,
      ],
      cek: {
        q: "Skripmu punya sepuluh baris <code>print()</code>. Baris kesembilan kurang satu kurung tutup. Berapa baris yang sempat tercetak?",
        opsi: [
          { t: "Delapan, semua yang di atasnya", kenapa: "Itu perilaku error yang muncul saat baris dijalankan, misalnya NameError. Kurung yang kurang adalah salah susunan." },
          { t: "Tidak satu pun", benar: true, kenapa: "Salah susunan ketahuan saat Python membaca seluruh kode, sebelum baris pertama dijalankan." },
          { t: "Sembilan, lalu berhenti di baris terakhir", kenapa: "Python tidak melompati baris yang rusak." },
        ],
      },
      latihan: ["py-01-17", "py-01-18"],
    },
    {
      title: "Berapa rata-rata harga per barang?",
      isi: [
        `<p>Tono membeli lima barang: dua earphone dan tiga matras. Layanan pelanggan ingin tahu rata-rata harganya, dan bagian gudang ingin tahu berapa kantong yang dibutuhkan kalau satu kantong memuat dua barang.</p>
<p>Selain <code>+</code>, <code>-</code>, dan <code>*</code>, Python punya tanda hitung lain. Tanda seperti ini disebut <b>operator</b>:</p>
<div class="tw"><table class="t"><tr><th>Tanda</th><th>Arti</th><th>Contoh</th><th>Hasil</th></tr>
<tr><td><code>+ - *</code></td><td>tambah, kurang, kali</td><td><code>31900 + 296900</code></td><td><code>328800</code></td></tr>
<tr><td><code>/</code></td><td>bagi, hasilnya selalu angka desimal</td><td><code>7 / 2</code></td><td><code>3.5</code></td></tr>
<tr><td><code>//</code></td><td>bagi lalu dibulatkan ke bawah</td><td><code>7 // 2</code></td><td><code>3</code></td></tr>
<tr><td><code>%</code></td><td>sisa bagi</td><td><code>7 % 2</code></td><td><code>1</code></td></tr>
<tr><td><code>**</code></td><td>pangkat</td><td><code>10 ** 3</code></td><td><code>1000</code></td></tr></table></div>`,
        { lang: "py", code: `nilai_barang = 727100
jumlah_barang = 5

print(nilai_barang / jumlah_barang)
print(nilai_barang // jumlah_barang)
print(jumlah_barang // 2, jumlah_barang % 2)`, note: "Rata-ratanya 145420.0 dengan <code>/</code>, dan 145420 dengan <code>//</code>. Baris terakhir: dua kantong penuh, sisa satu barang. Dua nilai yang dipisah koma di dalam <code>print()</code> dicetak dengan satu spasi di antaranya." },
        `<p>Di PostgreSQL, <code>7 / 2</code> antara dua bilangan bulat hasilnya 3. Di Python hasilnya 3.5. Pembagian yang pas pun tetap desimal: <code>10 / 2</code> menjadi <code>5.0</code>. Kalau kamu memang ingin hasil bulat, pakai <code>//</code>.</p>
<p><code>//</code> membulatkan ke bawah, bukan ke arah nol. Jadi <code>-7 // 2</code> adalah <code>-4</code>, bukan -3.</p>
<p>Urutan hitungnya: <code>**</code> lebih dulu, lalu <code>* / // %</code>, lalu <code>+ -</code>. Kalau ragu, pakai tanda kurung. Membagi dengan nol menghentikan program dengan error <code>ZeroDivisionError</code>.</p>`,
        { lang: "py", code: `print(727100 + 18000 / 5)
print((727100 + 18000) / 5)
print(-7 // 2, 10 ** 3)`, note: "Baris pertama hanya membagi ongkirnya: 730700.0. Baris kedua menjumlah dulu, baru membagi: 149020.0, rata-rata per barang termasuk ongkir." },
      ],
      cek: {
        q: "Gudang punya 29 matras dan satu kardus memuat 6. Berapa kardus yang terisi penuh, dan bagaimana menuliskannya?",
        opsi: [
          { t: "<code>29 / 6</code>", kenapa: "Hasilnya angka desimal 4,83. Kardus tidak bisa terisi 0,83 bagian lalu disebut penuh." },
          { t: "<code>29 % 6</code>", kenapa: "Ini sisanya, 5 matras yang tidak masuk kardus penuh." },
          { t: "<code>29 // 6</code>", benar: true, kenapa: "Hasilnya 4: pembagian yang dibulatkan ke bawah." },
        ],
      },
      latihan: ["py-01-01", "py-01-05", "py-01-04"],
    },
    {
      title: "Dari mana datangnya .0 itu?",
      isi: [
        `<p>Rata-rata tadi tercetak <code>145420.0</code>, padahal pembagiannya pas. Bagi Python, <code>145420.0</code> dan <code>145420</code> adalah dua jenis nilai. Jenis sebuah nilai disebut <b>tipe data Python</b>, dan fungsi bawaan <code>type()</code> menyebutkannya.</p>`,
        { lang: "py", code: `print(type(727100))
print(type(727100 / 5))
print(type("727100"))
print(type(True))
print(type(None))`, note: "Kata <i>class</i> di keluaran cukup dibaca \"tipe\". <code>/</code> menghasilkan <code>float</code> walaupun pembagiannya pas. <code>\"727100\"</code> yang berkutip adalah teks, bukan angka." },
        `<div class="tw"><table class="t"><tr><th>Tipe</th><th>Isi</th><th>Contoh</th><th>Di PostgreSQL</th></tr>
<tr><td><code>int</code></td><td>bilangan bulat</td><td><code>18000</code></td><td><code>integer</code></td></tr>
<tr><td><code>float</code></td><td>angka desimal perkiraan</td><td><code>145420.0</code></td><td><code>double precision</code></td></tr>
<tr><td><code>str</code></td><td>teks (<i>string</i>)</td><td><code>"TK-10070"</code></td><td><code>text</code></td></tr>
<tr><td><code>bool</code></td><td>benar atau salah</td><td><code>True</code>, <code>False</code></td><td><code>boolean</code></td></tr>
<tr><td><code>NoneType</code></td><td>hanya satu nilai, <code>None</code>: tidak ada nilainya</td><td><code>None</code></td><td>NULL</td></tr></table></div>
<p>Angka bertitik seperti <code>450900.0</code> otomatis menjadi float, dan <code>"15000"</code> tetap str walaupun isinya angka. Contoh bool di data TokoKita: kolom <code>is_active</code> di <code>app.products</code>. <code>True</code>, <code>False</code>, dan <code>None</code> diawali huruf besar.</p>
<h3>Kenapa tipe perlu diperhatikan</h3>
<p>Tipe menentukan apa yang dilakukan sebuah tanda. Tebak dulu yang ini:</p>`,
        { lang: "py", code: `print(5 + 5)
print("5" + "5")`, tebak: "Dua baris ini tampak hampir sama. Apa keluarannya?",
          note: "10, lalu 55. Pada angka, <code>+</code> menjumlahkan. Pada teks, <code>+</code> menempelkan teks kedua di belakang teks pertama, seperti <code>||</code> di SQL." },
        `<aside class="jebak"><p>Angka dari berkas atau formulir sering datang sebagai teks. Kalau total tagihanmu tiba-tiba panjang sekali, periksa tipenya dengan <code>type()</code>.</p></aside>`,
      ],
      cek: {
        q: "Program menerima ongkir <code>\"18000\"</code> sebagai teks, lalu menjalankan <code>print(ongkir + ongkir)</code>. Apa yang tampil?",
        opsi: [
          { t: "36000", kenapa: "Itu hasil kalau ongkirnya angka. Teks tidak dijumlahkan walaupun isinya angka." },
          { t: "1800018000", benar: true, kenapa: "Dua teks ditempelkan berurutan. Tidak ada error, sehingga kesalahan seperti ini mudah lolos." },
          { t: "Error, karena teks tidak bisa dipakai dengan <code>+</code>", kenapa: "Teks dengan teks boleh. Python menempelkannya." },
        ],
      },
      latihan: ["py-01-03"],
    },
    {
      title: "Tono bilang: bulatkan saja ke ribuan",
      isi: [
        `<p>Untuk pesan singkat, layanan pelanggan ingin menulis tagihan "sekitar 745.000". <code>round(angka, n)</code> membulatkan ke n digit di belakang titik. Kalau n negatif, yang dibulatkan digit di depan titik: <code>-3</code> berarti ribuan. Tanpa n, yaitu <code>round(angka)</code>, hasilnya bilangan bulat (int). Contoh lain: <code>round(63900, -3)</code> menjadi 64000.</p>
<p><code>abs()</code> membuang tanda minus, berguna untuk selisih yang bisa positif atau negatif.</p>`,
        { lang: "py", code: `total = 745100
kira_kira = round(total, -3)
print(kira_kira)
print(abs(kira_kira - total))`, note: "Dibulatkan menjadi 745000. Selisihnya -100, dan <code>abs()</code> menampilkannya sebagai 100." },
        `<h3>Kalau angkanya tepat di tengah</h3>
<p>Di sekolah, 2,5 dibulatkan menjadi 3. Menurut dokumentasi Python, <code>round()</code> memilih kandidat yang <b>genap</b> kalau nilainya tepat di tengah. Aturan ini disebut <b>pembulatan ke genap</b> (<i>banker's rounding</i>).</p>`,
        { lang: "py", code: `print(round(0.5), round(1.5), round(2.5), round(3.5))
print(round(12500, -3), round(13500, -3))`, note: "0.5 dan 2.5 sama-sama di tengah, dan keduanya jatuh ke angka genap: 0 dan 2. Di ribuan pun begitu: 12500 turun ke 12000, sedangkan 13500 naik ke 14000." },
        `<p>PostgreSQL membulatkan nilai tengah menjauhi nol untuk tipe numeric. Kalau hitungan Python dibandingkan dengan laporan SQL, selisih kecil bisa datang dari sini.</p>`,
        { sql: "select round(2.5) as dua_setengah,\n       round(12500, -3) as ribuan;", note: "3 dan 13000, sedangkan Python memberi 2 dan 12000." },
        `<h3>Float menyimpan perkiraan</h3>
<p>Komputer menyimpan float dalam biner (susunan 0 dan 1), sehingga kebanyakan angka desimal tidak tersimpan tepat. Untuk memeriksa apakah dua nilai sama, tulis dua tanda <code>==</code>.</p>`,
        { lang: "py", code: `print(round(2.675, 2))
print(0.1 + 0.2)
print(0.1 + 0.2 == 0.3)
print(round(0.1 + 0.2, 2) == 0.3)`, note: "<code>2.675</code> tersimpan sedikit di bawah 2.675, jadi hasilnya 2.67. <code>0.1 + 0.2</code> menjadi 0.30000000000000004, sehingga tidak sama dengan 0.3. Setelah dibulatkan, baru sama." },
        `<p>Dokumentasi Python menegaskan ini bukan kesalahan Python, melainkan cara float menyimpan angka. Simpan rupiah sebagai int, yang selalu tepat berapa pun besarnya.</p>`,
      ],
      cek: {
        q: "Laporan SQL menulis ongkir rata-rata yang tepat 10.500 sebagai 11.000 setelah <code>round(10500, -3)</code>. Skrip Python dengan perintah yang sama memberi angka lain. Berapa, dan kenapa?",
        opsi: [
          { t: "10000, karena Python memilih kandidat genap", benar: true, kenapa: "10500 tepat di tengah 10000 dan 11000. Python memilih 10 ribu karena 10 genap." },
          { t: "11000, karena Python dan PostgreSQL selalu sama", kenapa: "Keduanya berbeda persis pada nilai tengah seperti ini." },
          { t: "10500, karena int tidak bisa dibulatkan", kenapa: "<code>round()</code> dengan n negatif membulatkan int ke puluhan, ratusan, atau ribuan." },
        ],
      },
      latihan: ["py-01-02", "py-01-12", "py-01-13"],
    },
    {
      title: "Tim keuangan minta pembulatan yang pasti",
      isi: [
        `<p>Tim keuangan sedang mencoba-coba: kalau TokoKita mengenakan biaya layanan 0,5% dari nilai barang Tono sebelum potongan (754.500), berapa rupiah biayanya, dengan setengah rupiah <b>selalu dibulatkan ke atas</b>?</p>`,
        { lang: "py", code: `biaya = 754500 * 0.005
print(biaya)
print(round(biaya))`, note: "Hasil hitungannya 3772.5, dan <code>round()</code> memilih 3772 karena genap. Aturan tim keuangan meminta 3773." },
        `<p>Untuk uang yang punya pecahan, Python menyediakan <code>Decimal</code>: angka desimal yang disimpan persis seperti kamu menulisnya, mirip tipe numeric di PostgreSQL. Ia tidak langsung tersedia. Kamu harus memintanya dulu dari <b>modul</b> <code>decimal</code>, yaitu kumpulan kode siap pakai yang ikut terpasang bersama Python. Baris <code>from decimal import Decimal</code> berarti "ambil <code>Decimal</code> dari modul <code>decimal</code>".</p>`,
        { lang: "py", code: `from decimal import Decimal, ROUND_HALF_UP

biaya = Decimal("754500") * Decimal("0.005")
print(biaya)
print(biaya.quantize(Decimal("1"), rounding=ROUND_HALF_UP))`, note: "<code>.quantize(Decimal(\"1\"), …)</code> berarti bulatkan sampai bentuknya seperti angka 1, yaitu tanpa desimal. <code>ROUND_HALF_UP</code> membawa nilai tengah menjauhi nol, jadi 3773. Untuk dua desimal, pakai <code>Decimal(\"0.01\")</code>." },
        `<h3>Tulis angkanya sebagai teks</h3>
<p>Ada dua jebakan. Pertama, <code>Decimal</code> yang dibuat dari float ikut membawa ketidaktepatan float. Kedua, <code>Decimal</code> tidak mau dihitung bersama float.</p>`,
        { lang: "py", code: `from decimal import Decimal

print(Decimal(0.1))
print(Decimal("0.1"))
print(Decimal("0.1") + Decimal("0.2") == Decimal("0.3"))`, note: "Baris pertama menampakkan nilai yang sebenarnya disimpan float 0.1. Dari teks, nilainya tepat, sehingga perbandingan terakhir True." },
        { lang: "py", code: `from decimal import Decimal

print(Decimal("754500") * 0.005)`, galat: "TypeError" },
        `<p>Error ini disengaja oleh pembuatnya, supaya angka perkiraan tidak menyusup ke hitungan uang. Menghitung <code>Decimal</code> bersama int boleh.</p>
<div class="tw"><table class="t"><tr><th>Pakai</th><th>Untuk</th></tr>
<tr><td><code>int</code></td><td>rupiah utuh, jumlah barang, nomor</td></tr>
<tr><td><code>Decimal</code></td><td>uang dengan pecahan, persen, kurs, dan aturan pembulatan yang ditentukan keuangan</td></tr>
<tr><td><code>float</code></td><td>ukuran yang boleh sedikit meleset, misalnya rata-rata lama pengiriman</td></tr></table></div>`,
      ],
      cek: {
        q: "Rekanmu menulis <code>harga = Decimal(2.675)</code> lalu membulatkannya ke dua desimal dengan <code>ROUND_HALF_UP</code>. Hasilnya 2.67, bukan 2.68. Kenapa?",
        opsi: [
          { t: "<code>ROUND_HALF_UP</code> membawa nilai tengah ke genap", kenapa: "Aturan ke genap milik <code>round()</code> dan pengaturan bawaan Decimal. HALF_UP membawa nilai tengah menjauhi nol." },
          { t: "Float-nya sudah sedikit di bawah 2.675", benar: true, kenapa: "Decimal menyalin nilai float apa adanya. Tulis <code>Decimal(\"2.675\")</code>." },
          { t: "Decimal hanya menyimpan dua desimal", kenapa: "Decimal menyimpan semua angka yang diberikan kepadanya." },
        ],
      },
      latihan: ["py-01-19", "py-01-20"],
    },
    {
      title: "Menyusun balasan untuk Tono",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Customer service lead, chat</b><p>Please send Mr Tanjung a short breakdown of order 104493, with the total in rupiah. If there is no voucher, say so.</p></blockquote>
<p><i>Breakdown</i> berarti rincian baris demi baris, bukan satu angka saja. <i>In rupiah</i> berarti angkanya ditulis seperti rupiah, dengan titik ribuan. <i>Say so</i> berarti kalau tidak ada voucher, tulis bahwa memang tidak ada.</p>
<p>Percobaan pertama, menempelkan teks dan angka:</p>`,
        { lang: "py", code: `total = 745100
print("Total: " + total)`, galat: "TypeError" },
        `<p>Pesan asli Python diawali kata <code>Traceback</code>, jejak letak error-nya. Baca baris terakhirnya dulu: di situ jenis error dan penyebabnya. Yang ini <code>TypeError</code>, karena Python tidak mengubah angka menjadi teks diam-diam. <code>str()</code> mengubahnya atas permintaanmu. Cara yang lebih rapi adalah <b>f-string</b>: teks diawali huruf <code>f</code>, dan isi kurung kurawal <code>{}</code> dihitung lalu dimasukkan ke teks. Sesudah titik dua di dalam kurawal, kamu bisa mengatur tampilan angka: <code>{total:,}</code> memberi pemisah ribuan, <code>{total:,.2f}</code> menambah dua angka desimal (bentuk umumnya <code>{harga:,.2f}</code>, hasilnya seperti <code>450,900.00</code>), dan <code>{persen:.1f}</code> menyisakan satu desimal.</p>`,
        { lang: "py", code: `total = 745100
persen_potongan = 27400 / 754500 * 100

print("Total: " + str(total))
print(f"Total: {total:,}")
print(f"Total: {total:,.2f}")
print(f"Potongan: {persen_potongan:.1f}%")`, note: "754.500 adalah nilai barang sebelum dipotong. Pemisah ribuan bawaan Python adalah koma: 745,100." },
        `<p>Rupiah memakai titik. Ganti komanya dengan <code>.replace(a, b)</code>, yang mengganti setiap <code>a</code> menjadi <code>b</code>. Fungsi yang menempel pada sebuah nilai dan dipanggil dengan titik seperti ini disebut <b>metode</b>. Bentuk umumnya <code>nilai.metode()</code>.</p>
<p>Satu fungsi bawaan lagi, <code>len()</code>, menghitung jumlah karakter termasuk spasi, seperti LENGTH di SQL. Berguna kalau pesan dibatasi panjangnya.</p>`,
        { lang: "py", code: `total = 745100
total_rp = f"{total:,}".replace(",", ".")
pesan = f"Halo Pak Tono, total pesanan 104493 Rp {total_rp}."
print(pesan)
print(len("Tono Tanjung"), len(pesan))`, note: "<code>len(\"Tono Tanjung\")</code> bernilai 12: sebelas huruf dan satu spasi." },
      ],
      cek: {
        q: "Kamu menulis <code>print(\"Total: {total:,}\")</code> tanpa huruf <code>f</code>, dengan <code>total = 745100</code>. Apa yang diterima Tono?",
        opsi: [
          { t: "Total: 745,100", kenapa: "Itu hasil f-string. Tanpa huruf <code>f</code>, kurawal tidak punya arti khusus." },
          { t: "Total: {total:,}", benar: true, kenapa: "Teks biasa dicetak apa adanya, termasuk kurawalnya. Tidak ada error, jadi periksa pesannya sebelum dikirim." },
          { t: "Error, karena total tidak diubah menjadi teks", kenapa: "Tidak ada penggabungan teks dengan angka di sini. Seluruhnya satu teks." },
        ],
      },
      latihan: ["py-01-11", "py-01-06"],
    },
    {
      title: "Rinciannya harus lurus seperti struk",
      isi: [
        `<p>Balasan satu baris sudah jadi, tetapi permintaannya <i>breakdown</i>: baris demi baris. Kalau label dan angkanya tidak lurus, Tono susah membacanya. Format di f-string bisa memberi <b>lebar kolom</b>. Sesudah titik dua, <code>&lt;14</code> berarti rata kiri dalam 14 karakter, dan <code>&gt;10,</code> berarti rata kanan dalam 10 karakter dengan pemisah ribuan. Pemisahnya koma, jadi di ujung setiap baris ada <code>.replace(",", ".")</code> dari halaman sebelumnya.</p>`,
        { lang: "py", code: `print(f"{'Earphone x2':<14}{547800:>10,}".replace(",", "."))
print(f"{'Potongan':<14}{-27400:>10,}".replace(",", "."))
print(f"{'Matras x3':<14}{206700:>10,}".replace(",", "."))
print(f"{'Ongkir':<14}{18000:>10,}".replace(",", "."))
print("-" * 24)
print(f"{'Total':<14}{745100:>10,}".replace(",", "."))`, note: "547.800 dikurangi 27.400, ditambah 206.700 dan 18.000, pas 745.100. <code>\"-\" * 24</code> mengulang tanda minus 24 kali: teks boleh dikali bilangan bulat. Teks di dalam kurawal memakai kutip satu supaya tidak tertukar dengan kutip dua di luarnya." },
        `<p>Beberapa format lain yang sering dipakai di pekerjaan:</p>
<div class="tw"><table class="t"><tr><th>Tulisan</th><th>Gunanya</th><th>Hasil</th></tr>
<tr><td><code>f"{104493:08d}"</code></td><td>diisi nol di depan sampai 8 digit, untuk kode dokumen</td><td><code>00104493</code></td></tr>
<tr><td><code>f"{0.0363:.1%}"</code></td><td>dikali 100, satu desimal, tanda persen</td><td><code>3.6%</code></td></tr>
<tr><td><code>f"{745100:_}"</code></td><td>pemisah ribuan garis bawah</td><td><code>745_100</code></td></tr>
<tr><td><code>f"{'TK':^6}"</code></td><td>di tengah, dalam 6 karakter</td><td>dua spasi, <code>TK</code>, dua spasi</td></tr>
<tr><td><code>f"{total=}"</code></td><td>mencetak nama dan nilainya, untuk memeriksa kode</td><td><code>total=745100</code></td></tr></table></div>`,
        { lang: "py", code: `total = 745100
print(f"INV-{104493:08d}")
print(f"{27400 / 754500:.1%}")
print(f"{total=} {total * 2=}")
print("Halo Pak Tono,\\nberikut rinciannya.")
print("""Terima kasih.
TokoKita""")`, note: "<code>\\n</code> di dalam teks berarti pindah baris. Teks yang diapit tiga tanda kutip boleh ditulis dalam beberapa baris sekaligus." },
        `<aside class="jebak"><p>Format hanya mengubah tampilan. <code>f"{3772.5:.0f}"</code> menampilkan 3772, tetapi nilai di variabelnya tetap 3772.5.</p></aside>`,
      ],
      cek: {
        q: "Kamu ingin persen potongan <code>0.0363</code> tampil sebagai <code>3.6%</code>. Mana yang tepat?",
        opsi: [
          { t: "<code>f\"{x:.1f}%\"</code>", kenapa: "Ini mencetak 0.0%, karena angkanya belum dikali 100." },
          { t: "<code>f\"{x:.1%}\"</code>", benar: true, kenapa: "Format <code>%</code> mengalikan 100 sendiri lalu menambah tandanya." },
          { t: "<code>f\"{x * 100:.1%}\"</code>", kenapa: "Dikali 100 dua kali, hasilnya 363.0%." },
        ],
      },
      latihan: ["py-01-21", "py-01-22"],
    },
    {
      title: "Tono menyalin angka dari dompet digitalnya",
      isi: [
        `<p>Tono membalas dengan menempelkan angka dari aplikasi dompetnya: <code>" Rp 745.100"</code>, lengkap dengan spasi di depan. Kamu ingin mencocokkannya dengan hitunganmu. <code>int()</code> mengubah teks menjadi bilangan bulat, seperti CAST di SQL:</p>`,
        { lang: "py", code: `dari_tono = " Rp 745.100"
print(int(dari_tono))`, galat: "ValueError" },
        `<p><code>ValueError</code> berarti teksnya tidak berbentuk angka. Buang dulu yang mengganggu dengan metode teks:</p>
<div class="tw"><table class="t"><tr><th>Metode</th><th>Arti</th><th>Di SQL</th></tr>
<tr><td><code>.strip()</code></td><td>membuang spasi di awal dan akhir</td><td>TRIM</td></tr>
<tr><td><code>.replace(a, b)</code></td><td>mengganti setiap <code>a</code> dengan <code>b</code></td><td>REPLACE</td></tr>
<tr><td><code>.upper()</code>, <code>.lower()</code></td><td>huruf besar semua, huruf kecil semua</td><td>UPPER, LOWER</td></tr>
<tr><td><code>.split(pemisah)</code></td><td>memecah teks di setiap pemisah; tanpa pemisah, di spasi</td><td>mirip SPLIT_PART</td></tr></table></div>`,
        { lang: "py", code: `dari_tono = " Rp 745.100"
bersih = dari_tono.replace("Rp", "").replace(".", "").strip()
angka = int(bersih)
print(angka, type(angka))
print(dari_tono)`, note: "Metode dijalankan dari kiri ke kanan. Teks aslinya tidak berubah: baris terakhir masih mencetak spasi dan Rp. Metode teks membuat teks baru, jadi simpan hasilnya ke variabel." },
        `<p>Teks seperti ini ada di data sungguhan. Tabel <code>raw.supplier_price_upload</code> berisi harga dari pemasok dengan format campur aduk:</p>`,
        { lang: "py", code: `print(" tk-10931".strip().upper())
print(" pt sumber elektronik".strip().upper())
print("TK-10931".lower())
print("2025-09-16".split("-"))`, note: "Hasil <code>.split()</code> tampil di dalam kurung siku: beberapa teks yang berurutan, misalnya <code>['2025', '09', '16']</code>. Tanggal itu berasal dari kolom <code>effective_date_text</code>." },
        `<h3>Mengubah ke tipe lain</h3>
<p><code>float(x)</code> mengubah ke angka desimal, <code>str(x)</code> ke teks, dan <code>bool()</code> ke True atau False. <code>int()</code> dari float <b>membuang</b> angka di belakang titik, tidak membulatkan. Teks <code>"12.5"</code> atau teks kosong <code>""</code> ditolak <code>int()</code> dengan <code>ValueError</code>, dan <code>float("Rp 63.900")</code> juga. Teks kosong itu nyata: <code>price_text</code> di baris kedua tabel pemasok.</p>`,
        { lang: "py", code: `print(int(" 42 "), int(63.9), float("63.9"), str(15000) + "!")
print(bool(0), bool(""), bool("0"), bool(None))`, note: "<code>int(63.9)</code> memberi 63, bukan 64. Di baris kedua, angka <code>0</code> dianggap False, tetapi teks <code>\"0\"</code> dianggap True karena teksnya tidak kosong." },

      ],
      cek: {
        q: "Harga dari pemasok berisi <code>\"370.900\"</code>, artinya 370.900 rupiah. Kamu menjalankan <code>float(\"370.900\")</code>. Apa yang terjadi?",
        opsi: [
          { t: "Error <code>ValueError</code>, karena ada titik", kenapa: "Satu titik adalah tanda desimal yang sah bagi Python, jadi tidak ada error." },
          { t: "Hasilnya 370.9, seribu kali lebih kecil, tanpa error", benar: true, kenapa: "Python membaca titik sebagai koma desimal. Buang titik ribuannya dulu dengan <code>.replace(\".\", \"\")</code>." },
          { t: "Hasilnya 370900.0", kenapa: "Python tidak tahu bahwa titik itu pemisah ribuan gaya Indonesia." },
        ],
      },
      latihan: ["py-01-07", "py-01-08", "py-01-14"],
    },
    {
      title: "Periksa dulu sebelum dikirim",
      isi: [
        `<p>Sebelum menekan kirim, kamu ingin memastikan tiga hal: angkanya sama dengan angka Tono, pesanannya memang tanpa voucher, dan barangnya benar earphone Bluetooth. Perbandingan menghasilkan <code>True</code> atau <code>False</code>: <code>==</code> sama, <code>!=</code> tidak sama, lalu <code>&lt; &gt; &lt;= &gt;=</code>. Perbandingan boleh dirangkai: <code>100000 &lt;= harga &lt;= 500000</code>. Syarat digabung dengan <code>and</code>, <code>or</code>, dan <code>not</code>, seperti AND, OR, NOT di SQL. Urutannya <code>not</code>, lalu <code>and</code>, lalu <code>or</code>.</p>`,
        { lang: "py", code: `total = 745100
nama_barang = "Earphone Bluetooth Kirana"

print(total == 745100)
print(500000 <= total <= 1000000)
print(total > 500000 and not total != 745100)
print("Bluetooth" in nama_barang, "bluetooth" in nama_barang)
print("Matras" not in nama_barang)`, note: "Perbandingan berantai di baris kedua sama dengan BETWEEN. <code>in</code> mencari teks di dalam teks, seperti <code>LIKE '%...%'</code>, dan membedakan huruf besar kecil, jadi <code>\"bluetooth\" in \"Earphone Bluetooth\"</code> hasilnya False. Untuk mengabaikannya seperti ILIKE, pakai <code>.lower()</code> dulu." },
        `<h3>Voucher yang tidak ada</h3>
<p><code>voucher_code</code> pesanan 104493 kosong di database (NULL). Di Python nilai itu menjadi <code>None</code>, diperiksa dengan <code>is None</code> atau <code>is not None</code>. <code>==</code> memeriksa apakah nilainya sama, sedangkan <code>is</code> apakah dua nama menunjuk benda yang sama persis. None hanya ada satu di seluruh program, dan PEP 8 menyarankan selalu memakai <code>is</code>. Berbeda dengan <code>NULL = NULL</code> di SQL, <code>None == None</code> hasilnya True. Untuk angka dan teks, tetap pakai <code>==</code>.</p>
<p>Untuk menulis "tanpa voucher", pakai <code>or</code>. <code>x or y</code> memberi <code>x</code> kalau x dianggap benar, dan <code>y</code> kalau tidak. Yang dianggap salah di bab ini: <code>False</code>, <code>None</code>, angka nol (<code>0</code> dan <code>0.0</code>), dan teks kosong <code>""</code>. Daftar yang kosong juga, dan itu dibahas di bab berikutnya. Teks berisi dan angka selain nol dianggap benar. Orang Python menyebutnya <b>truthy</b> (dianggap benar) dan <b>falsy</b> (dianggap salah). <code>and</code> juga mengembalikan salah satu nilainya, bukan selalu True atau False. Bentuk umumnya <code>x or nilai_pengganti</code>, misalnya <code>voucher or "TANPA VOUCHER"</code>.</p>`,
        { lang: "py", code: `voucher = None
total_rp = f"{745100:,}".replace(",", ".")

print(voucher is None, voucher is not None)
print(f"Total: Rp {total_rp}")
print(f"Voucher: {voucher or 'TANPA VOUCHER'}")`, note: "Balasanmu siap: total dengan titik ribuan, dan keterangan bahwa tidak ada voucher." },
        `<aside class="jebak"><p><code>or</code> mirip COALESCE, tetapi juga mengganti <code>0</code> dan <code>""</code>. Di <code>app.orders</code> ada 772 pesanan yang ongkirnya memang 0, dan <code>ongkir or 15000</code> akan mengubahnya menjadi 15000.</p></aside>`,
      ],
      cek: {
        q: "Pesanan 104490 gratis ongkir, jadi <code>ongkir = 0</code>. Apa hasil <code>ongkir or 15000</code>?",
        opsi: [
          { t: "0, karena ongkirnya ada isinya", kenapa: "Bagi <code>or</code>, angka 0 dianggap salah, walaupun nilainya ada." },
          { t: "15000", benar: true, kenapa: "Sisi kiri dianggap salah, jadi sisi kanan yang diberikan. Ongkir gratis berubah menjadi 15000." },
          { t: "True", kenapa: "<code>or</code> mengembalikan salah satu dari dua nilai, bukan selalu True atau False." },
        ],
      },
      latihan: ["py-01-09", "py-01-10", "py-01-15"],
    },
    {
      title: "Menerjemahkan aturan dari SQL",
      isi: [
        `<p>Data engineer senior memberimu beberapa aturan yang selama ini ditulis di SQL dan sekarang harus dijalankan di skrip Python, sebelum data masuk database. Ia berpesan: hasilnya harus sama, termasuk untuk nilai kosong. Ini yang sudah kamu kenal:</p>`,
        { sql: "select cast('68900' as int) * 3 as kali,\n       'TK' || '-10931' as kode,\n       7 / 2 as bagi,\n       coalesce(null, 'TANPA VOUCHER') as voucher,\n       null = null as sama_null;" },
        `<p>Dan ini versi Python-nya, baris demi baris dalam urutan yang sama:</p>`,
        { lang: "py", code: `voucher = None

print(int("68900") * 3)
print("TK" + "-10931")
print(7 // 2)
print(voucher or "TANPA VOUCHER")
print(voucher == None)`, note: "Empat baris pertama sama dengan hasil SQL. Baris terakhir berbeda: SQL memberi NULL, Python memberi True. Tulisan yang benar tetap <code>voucher is None</code>." },
        `<div class="tw"><table class="t"><tr><th>PostgreSQL</th><th>Python</th><th>Yang harus diingat</th></tr>
<tr><td><code>CAST(x AS int)</code>, <code>x::int</code></td><td><code>int(x)</code></td><td><code>int("12.5")</code> ditolak. Untuk angka berdesimal hasilnya beda: 63.9 menjadi 64 di PostgreSQL (dibulatkan) dan 63 di Python (desimalnya dibuang).</td></tr>
<tr><td><code>ROUND(x, n)</code></td><td><code>round(x, n)</code></td><td>Nilai tengah: PostgreSQL menjauhi nol, Python ke genap.</td></tr>
<tr><td><code>7 / 2</code> (hasil 3)</td><td><code>7 // 2</code></td><td><code>7 / 2</code> di Python 3.5. Untuk angka minus hasilnya beda: <code>-7 / 2</code> di PostgreSQL -3, <code>-7 // 2</code> di Python -4.</td></tr>
<tr><td><code>'TK' || '-10931'</code></td><td><code>"TK" + "-10931"</code></td><td>Angka harus diubah dengan <code>str()</code> atau lewat f-string.</td></tr>
<tr><td>NULL, <code>IS NULL</code>, <code>IS NOT NULL</code></td><td><code>None</code>, <code>is None</code>, <code>is not None</code></td><td><code>None == None</code> True.</td></tr>
<tr><td><code>COALESCE(x, 'y')</code></td><td><code>x or "y"</code></td><td><code>or</code> juga mengganti 0 dan teks kosong.</td></tr>
<tr><td><code>=</code>, <code>&lt;&gt;</code></td><td><code>==</code>, <code>!=</code></td><td>Satu <code>=</code> di Python berarti menyimpan.</td></tr>
<tr><td><code>BETWEEN a AND b</code></td><td><code>a &lt;= x &lt;= b</code></td><td>Kedua ujung ikut.</td></tr>
<tr><td><code>LIKE '%Bluetooth%'</code></td><td><code>"Bluetooth" in x</code></td><td>Membedakan huruf besar kecil. Untuk ILIKE, pakai <code>x.lower()</code> dulu.</td></tr>
<tr><td>UPPER, LOWER, TRIM, REPLACE, LENGTH</td><td><code>.upper()</code>, <code>.lower()</code>, <code>.strip()</code>, <code>.replace()</code>, <code>len()</code></td><td>Metode membuat teks baru.</td></tr></table></div>`,
      ],
      cek: {
        q: "Aturan lamanya <code>coalesce(shipping_fee, 15000)</code>: ongkir yang kosong dianggap 15.000. Mana terjemahan Python yang hasilnya sama untuk semua nilai, termasuk ongkir 0?",
        opsi: [
          { t: "<code>ongkir or 15000</code>", kenapa: "Ongkir 0 ikut diganti menjadi 15000, padahal coalesce membiarkannya." },
          { t: "Periksa <code>ongkir is None</code>, ganti hanya kalau True", benar: true, kenapa: "Hanya nilai yang benar-benar kosong yang diganti, sama dengan coalesce." },
          { t: "<code>ongkir == None or 15000</code>", kenapa: "Ini menghasilkan True atau 15000, bukan ongkirnya." },
        ],
      },
      latihan: ["py-01-23", "py-01-24"],
    },
  ],
  perintah: [
    { kelompok: "Menampilkan dan memeriksa", bentuk: "print(nilai_1, nilai_2)", arti: "Mencetak nilai, dipisah satu spasi. Teks di dalam kutip dicetak apa adanya, tidak dihitung." },
    { bentuk: "type(nilai)", arti: "Menyebut tipe nilai: int, float, str, bool, atau NoneType. Pakai saat angka ternyata berupa teks." },
    { bentuk: "len(teks)", arti: "Jumlah karakter, termasuk spasi." },
    { bentuk: "# komentar", arti: "Catatan yang diabaikan Python." },
    { kelompok: "Variabel dan nilai", bentuk: "nama_variabel = nilai", arti: "Menyimpan hasil, bukan rumus. Nama memakai snake_case; konstanta huruf besar semua." },
    { bentuk: "True, False, None", arti: "Dua nilai bool dan nilai kosong. Huruf depannya besar." },
    { kelompok: "Hitungan", bentuk: "a + b - c * d", arti: "Tambah, kurang, kali. Pada teks, + menempelkan; teks * bilangan mengulang." },
    { bentuk: "a / b", arti: "Bagi, hasilnya selalu float." },
    { bentuk: "a // b, a % b", arti: "Hasil bagi dibulatkan ke bawah, dan sisanya." },
    { bentuk: "a ** n", arti: "Pangkat." },
    { bentuk: "round(angka)\nround(angka, n)", arti: "Membulatkan; nilai tengah ke genap. n negatif membulatkan ke ribuan dan seterusnya." },
    { bentuk: "abs(angka)", arti: "Nilai tanpa tanda minus." },
    { bentuk: "from decimal import Decimal, ROUND_HALF_UP\nDecimal(\"0.005\")", arti: "Angka desimal tepat untuk uang berpecahan. Tulis angkanya sebagai teks, jangan dari float." },
    { bentuk: "nilai.quantize(Decimal(\"0.01\"), rounding=ROUND_HALF_UP)", arti: "Membulatkan Decimal ke dua desimal, nilai tengah menjauhi nol." },
    { kelompok: "Perbandingan dan logika", bentuk: "a == b, a != b, a < b, a <= b, a > b, a >= b", arti: "Menghasilkan True atau False. Satu = menyimpan, dua == membandingkan." },
    { bentuk: "a <= x <= b", arti: "Perbandingan berantai, seperti BETWEEN." },
    { bentuk: "syarat_1 and syarat_2\nsyarat_1 or syarat_2\nnot syarat", arti: "Urutannya not, and, lalu or. and dan or mengembalikan salah satu nilainya." },
    { bentuk: "nilai or pengganti", arti: "Nilai pengganti untuk yang kosong. Juga mengganti 0 dan teks kosong." },
    { bentuk: "potongan in teks\npotongan not in teks", arti: "Mencari teks di dalam teks. Membedakan huruf besar kecil." },
    { bentuk: "x is None\nx is not None", arti: "Cara memeriksa None. Jangan memakai is untuk angka dan teks." },
    { kelompok: "Teks", bentuk: "f\"teks {ekspresi}\"", arti: "Memasukkan hasil hitungan ke teks. Tanpa huruf f, kurawalnya tercetak apa adanya." },
    { bentuk: "f\"{x:,}\"  f\"{x:,.2f}\"  f\"{x:.1%}\"", arti: "Pemisah ribuan, dua desimal, persen." },
    { bentuk: "f\"{x:>10}\"  f\"{x:<10}\"  f\"{x:^10}\"  f\"{x:08d}\"  f\"{x=}\"", arti: "Lebar kolom (kanan, kiri, tengah), isian nol, dan cetak nama beserta nilainya." },
    { bentuk: "\"baris 1\\nbaris 2\"", arti: "Pindah baris di dalam teks. Teks panjang boleh diapit tiga kutip." },
    { bentuk: "teks.strip()\nteks.upper()\nteks.lower()", arti: "Membuang spasi di ujung, huruf besar, huruf kecil. Membuat teks baru, aslinya tetap." },
    { bentuk: "teks.replace(lama, baru)", arti: "Mengganti setiap potongan lama dengan yang baru." },
    { bentuk: "teks.split(pemisah)", arti: "Memecah teks menjadi beberapa teks berurutan." },
    { kelompok: "Mengubah tipe", bentuk: "int(x)", arti: "Menjadi bilangan bulat. Dari float, desimalnya dibuang. Teks \"12.5\" ditolak." },
    { bentuk: "float(x), str(x), bool(x)", arti: "Menjadi desimal, teks, atau True/False. bool(\"0\") True karena teksnya tidak kosong." },
    { kelompok: "Di laptop (PowerShell)", bentuk: "py install 3.14\npython --version\npy list", arti: "Memasang Python, melihat versinya, dan melihat versi yang terpasang.", lain: true },
  ],
  tsql: [],
  summary: [
    "Python melengkapi SQL untuk berkas, API, dan otomatisasi. Di Dojo, Python berjalan di browser lewat Pyodide; di laptop, pasang lewat Python install manager.",
    "Variabel menyimpan hasil, bukan rumus. Nama memakai snake_case sesuai PEP 8. <code>=</code> menyimpan, <code>==</code> membandingkan.",
    "Tipe dasar: int, float, str, bool, dan None. Periksa dengan <code>type()</code>. <code>\"5\" + \"5\"</code> menjadi <code>\"55\"</code>.",
    "<code>/</code> selalu menghasilkan float, <code>//</code> membagi lalu membulatkan ke bawah, <code>%</code> sisa bagi, <code>**</code> pangkat.",
    "<code>round()</code> membulatkan nilai tengah ke genap (<code>round(2.5)</code> = 2), berbeda dengan ROUND numeric di PostgreSQL (3).",
    "Float menyimpan perkiraan: <code>0.1 + 0.2 == 0.3</code> False. Simpan rupiah sebagai int.",
    "f-string dengan <code>:,</code> merapikan angka. Metode teks membuat teks baru. <code>int()</code> dan <code>float()</code> gagal dengan ValueError kalau teksnya bukan angka.",
    "<code>NameError</code> nama salah, <code>SyntaxError</code> susunan salah (tidak ada baris yang jalan), <code>TypeError</code> jenis tidak cocok, <code>ValueError</code> isi tidak cocok.",
    "Uang berpecahan dengan aturan pembulatan tertentu dihitung dengan <code>Decimal(\"…\")</code> dan <code>quantize()</code>.",
    "Format f-string bisa mengatur lebar kolom, isian nol, persen, dan <code>{nama=}</code>.",
    "Periksa None dengan <code>is None</code>. <code>x or pengganti</code> mirip COALESCE, tetapi juga mengganti 0 dan teks kosong.",
  ],
  drills,
};
