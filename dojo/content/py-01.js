// Bab 1 Python: nilai, variabel, tipe, operator, teks, dan konversi tipe.
// Fakta tentang Python dicek lewat Context7: /python/cpython (dokumentasi resmi Python 3), /python/peps (PEP 8),
// /websites/pyodide_en_stable (Pyodide), /websites/postgresql (ROUND di PostgreSQL), /microsoftdocs/fabric-docs (notebook Fabric).
// Kasus: pelanggan pesanan 104493 bertanya kenapa ia membayar 745.100.
import { drills } from "./soal/py-01.js";

export default {
  id: "py-01",
  part: "python",
  title: "Python dasar: nilai, variabel, tipe, operator",
  topik: "print, variabel, tipe data, operator hitung, round, f-string, metode teks, int, is None",
  lead: "Seorang pelanggan bertanya kenapa tagihannya sekian, dan layanan pelanggan minta rinciannya ditulis rapi. Di bab ini kamu menulis program pertamamu dengan Python: menghitung tagihan itu, memeriksanya, lalu menyusunnya menjadi pesan yang bisa dikirim.",
  minutes: 60,
  goals: [
    "Menjelaskan kapan data engineer memakai Python di samping SQL.",
    "Menjalankan Python di Dojo, dan tahu cara memasangnya di laptop Windows.",
    "Mencetak hasil dengan <code>print()</code> dan memeriksa tipe nilai dengan <code>type()</code>.",
    "Menyimpan nilai di variabel dengan nama yang mengikuti PEP 8.",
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
  ],
  introduces: ["py:print()","py:type()","py:int()","py:float()","py:str()","py:bool()","py:round()","py:abs()","py:len()","py:True","py:False","py:None","py:and","py:or","py:not","py:in","py:is","py:f-string"],
  sections: [
    {
      title: "Tono bertanya: kenapa saya ditagih 745.100?",
      isi: [
        `<p>Tono Tanjung dari Medan menghubungi layanan pelanggan. Ia membayar 745.100 rupiah untuk pesanan 104493 dan ingin tahu dari mana angkanya. Isi pesanannya dua baris, ditambah ongkir 18.000:</p>`,
        { tabel: "select p.product_name, oi.qty, oi.unit_price::int, oi.discount::int from app.order_items oi join app.products p using (product_id) where oi.order_id = 104493 order by oi.line_no",
          judul: "Isi pesanan 104493", kolom: ["Barang", "Jumlah", "Harga satuan", "Potongan"] },
        `<p>Hitungannya: dua earphone dikurangi potongan, ditambah tiga matras, ditambah ongkir. Kali ini kamu menghitungnya dengan <b>Python</b>, sebuah bahasa pemrograman. Kamu menulis perintah baris demi baris, lalu Python menjalankannya dari atas ke bawah.</p>`,
        { lang: "py", code: `print("Tagihan pesanan 104493")
# 2 earphone dikurangi potongan, 3 matras, lalu ongkir
print(2 * 273900 - 27400 + 3 * 68900 + 18000)`, note: "Cocok dengan uang yang dibayar Tono: 745100. Tanda <code>*</code> berarti kali, dan perkalian dikerjakan sebelum tambah dan kurang." },
        `<p><code>print()</code> mencetak isi tanda kurung ke layar. Ini <b>fungsi bawaan</b>, yaitu fungsi yang sudah tersedia tanpa perlu kamu buat. Teks ditulis di antara tanda kutip, boleh kutip satu atau kutip dua. Angka ditulis tanpa titik ribuan. Baris yang diawali <code>#</code> adalah <i>komentar</i>, catatan untuk pembaca kode yang diabaikan Python.</p>
<p>SQL bekerja di dalam database. Python dipakai data engineer untuk pekerjaan di luarnya: membaca berkas kiriman sistem lain, mengambil data dari API (alamat web yang mengirim data kalau diminta program), dan menjalankan langkah yang sama setiap hari tanpa diketik ulang. Python tidak menggantikan SQL.</p>
<p>Di Dojo, kodemu dijalankan oleh <b>Pyodide</b>: Python resmi (CPython) yang dipindahkan ke WebAssembly, format program yang bisa dijalankan browser. Versinya 3.14. Pemuatan pertama perlu ditunggu sebentar, dan setiap contoh atau soal dijalankan dari awal.</p>
<h3>Kalau mau mencobanya di laptop</h3>
<p>Di Windows, pasang <b>Python install manager</b>, alat resmi dari tim Python, dari python.org/downloads atau Microsoft Store (keduanya sama). Setelah itu buka PowerShell baru. Kalau belum ada Python sama sekali, mengetik <code>python</code> saja juga memasang versi stabil terbaru.</p>`,
        { lang: "shell", code: "py install 3.14\npython --version\npy list", note: "Baris pertama memasang Python 3.14, versi yang sama dengan Dojo. Baris kedua mencetak versinya, misalnya <code>Python 3.14.2</code>. Baris ketiga menampilkan semua versi yang terpasang." },
        `<aside class="kerja"><p>Notebook di Microsoft Fabric (dokumen berisi sel kode yang dijalankan satu per satu) mendukung kernel Python, yaitu mesin yang menjalankan kodenya. PySpark, Python untuk mesin pengolah data besar Spark, juga didukung. Ini berguna kalau kamu mengejar DP-700, ujian sertifikasi data engineer untuk Fabric.</p></aside>`,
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
<li>Kata yang sudah punya arti di Python, misalnya <code>None</code>, <code>True</code>, <code>and</code>, dan <code>is</code>, tidak bisa dipakai.</li></ul>
<p><b>PEP 8</b>, panduan gaya resmi Python, menyarankan huruf kecil dengan kata dipisah garis bawah: <code>harga_matras</code>, bukan <code>HargaMatras</code>. Gaya ini sering disebut <i>snake_case</i> dan sama dengan nama kolom TokoKita seperti <code>shipping_fee</code>. Nilai yang tidak akan diubah ditulis huruf besar semua, seperti <code>ONGKIR</code>.</p>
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
      title: "Berapa rata-rata harga per barang?",
      isi: [
        `<p>Tono membeli lima barang: dua earphone dan tiga matras. Layanan pelanggan ingin tahu rata-rata harganya, dan bagian gudang ingin tahu berapa kantong yang dibutuhkan kalau satu kantong memuat dua barang.</p>
<p>Selain <code>+</code>, <code>-</code>, dan <code>*</code>, Python punya tanda hitung lain. Tanda seperti ini disebut <b>operator</b>:</p>
<div class="tw"><table class="t"><tr><th>Tanda</th><th>Arti</th><th>Contoh</th><th>Hasil</th></tr>
<tr><td><code>/</code></td><td>bagi, hasilnya selalu angka desimal</td><td><code>7 / 2</code></td><td><code>3.5</code></td></tr>
<tr><td><code>//</code></td><td>bagi lalu dibulatkan ke bawah</td><td><code>7 // 2</code></td><td><code>3</code></td></tr>
<tr><td><code>%</code></td><td>sisa bagi</td><td><code>7 % 2</code></td><td><code>1</code></td></tr>
<tr><td><code>**</code></td><td>pangkat</td><td><code>10 ** 3</code></td><td><code>1000</code></td></tr></table></div>`,
        { lang: "py", code: `nilai_barang = 727100
jumlah_barang = 5

print(nilai_barang / jumlah_barang)
print(nilai_barang // jumlah_barang)
print(jumlah_barang // 2, jumlah_barang % 2)`, note: "Rata-ratanya 145420.0 dengan <code>/</code>, dan 145420 dengan <code>//</code>. Baris terakhir: dua kantong penuh, sisa satu barang. Dua nilai yang dipisah koma di dalam <code>print()</code> dicetak dengan satu spasi di antaranya." },
        `<p>Di PostgreSQL, <code>7 / 2</code> antara dua bilangan bulat hasilnya 3. Di Python hasilnya 3.5. Kalau kamu memang ingin hasil bulat, pakai <code>//</code>.</p>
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
<p>Angka bertitik otomatis menjadi float. <code>True</code>, <code>False</code>, dan <code>None</code> diawali huruf besar.</p>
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
        `<p>Untuk pesan singkat, layanan pelanggan ingin menulis tagihan "sekitar 745.000". <code>round(angka, n)</code> membulatkan ke n digit di belakang titik. Kalau n negatif, yang dibulatkan digit di depan titik: <code>-3</code> berarti ribuan. Tanpa n, hasilnya bilangan bulat (int).</p>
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
      title: "Menyusun balasan untuk Tono",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Customer service lead, chat</b><p>Please send Mr Tanjung a short breakdown of order 104493, with the total in rupiah. If there is no voucher, say so.</p></blockquote>
<p><i>Breakdown</i> berarti rincian baris demi baris, bukan satu angka saja. <i>In rupiah</i> berarti angkanya ditulis seperti rupiah, dengan titik ribuan. <i>Say so</i> berarti kalau tidak ada voucher, tulis bahwa memang tidak ada.</p>
<p>Percobaan pertama, menempelkan teks dan angka:</p>`,
        { lang: "py", code: `total = 745100
print("Total: " + total)`, galat: "TypeError" },
        `<p>Pesan asli Python diawali kata <code>Traceback</code>, jejak letak error-nya. Baca baris terakhirnya dulu: di situ jenis error dan penyebabnya. Yang ini <code>TypeError</code>, karena Python tidak mengubah angka menjadi teks diam-diam. <code>str()</code> mengubahnya atas permintaanmu. Cara yang lebih rapi adalah <b>f-string</b>: teks diawali huruf <code>f</code>, dan isi kurung kurawal <code>{}</code> dihitung lalu dimasukkan ke teks. Sesudah titik dua di dalam kurawal, kamu bisa mengatur tampilan angka: <code>{total:,}</code> memberi pemisah ribuan, <code>{total:,.2f}</code> menambah dua angka desimal, dan <code>{persen:.1f}</code> menyisakan satu desimal.</p>`,
        { lang: "py", code: `total = 745100
persen_potongan = 27400 / 754500 * 100

print("Total: " + str(total))
print(f"Total: {total:,}")
print(f"Total: {total:,.2f}")
print(f"Potongan: {persen_potongan:.1f}%")`, note: "754.500 adalah nilai barang sebelum dipotong. Pemisah ribuan bawaan Python adalah koma: 745,100." },
        `<p>Rupiah memakai titik. Ganti komanya dengan <code>.replace(a, b)</code>, yang mengganti setiap <code>a</code> menjadi <code>b</code>. Fungsi yang menempel pada sebuah nilai dan dipanggil dengan titik seperti ini disebut <b>metode</b>.</p>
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
print("2025-09-16".split("-"))`, note: "Hasil <code>.split()</code> tampil di dalam kurung siku: beberapa teks yang berurutan." },
        `<h3>Mengubah ke tipe lain</h3>
<p><code>float()</code> mengubah ke angka desimal, <code>str()</code> ke teks, dan <code>bool()</code> ke True atau False. <code>int()</code> dari float <b>membuang</b> angka di belakang titik, tidak membulatkan. Teks <code>"12.5"</code> atau teks kosong <code>""</code> ditolak <code>int()</code> dengan <code>ValueError</code>, dan <code>float("Rp 63.900")</code> juga. Teks kosong itu nyata: <code>price_text</code> di baris kedua tabel pemasok.</p>`,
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
        `<p>Sebelum menekan kirim, kamu ingin memastikan tiga hal: angkanya sama dengan angka Tono, pesanannya memang tanpa voucher, dan barangnya benar earphone Bluetooth. Perbandingan menghasilkan <code>True</code> atau <code>False</code>: <code>==</code> sama, <code>!=</code> tidak sama, lalu <code>&lt; &gt; &lt;= &gt;=</code>. Syarat digabung dengan <code>and</code>, <code>or</code>, dan <code>not</code>, seperti AND, OR, NOT di SQL. Urutannya <code>not</code>, lalu <code>and</code>, lalu <code>or</code>.</p>`,
        { lang: "py", code: `total = 745100
nama_barang = "Earphone Bluetooth Kirana"

print(total == 745100)
print(500000 <= total <= 1000000)
print(total > 500000 and not total != 745100)
print("Bluetooth" in nama_barang, "bluetooth" in nama_barang)
print("Matras" not in nama_barang)`, note: "Perbandingan berantai di baris kedua sama dengan BETWEEN. <code>in</code> mencari teks di dalam teks, seperti <code>LIKE '%…%'</code>, dan membedakan huruf besar kecil. Untuk mengabaikannya seperti ILIKE, pakai <code>.lower()</code> dulu." },
        `<h3>Voucher yang tidak ada</h3>
<p><code>voucher_code</code> pesanan 104493 kosong di database (NULL). Di Python nilai itu menjadi <code>None</code>, diperiksa dengan <code>is None</code> atau <code>is not None</code>. <code>==</code> memeriksa apakah nilainya sama, sedangkan <code>is</code> apakah dua nama menunjuk benda yang sama persis. None hanya ada satu di seluruh program, dan PEP 8 menyarankan selalu memakai <code>is</code>. Berbeda dengan <code>NULL = NULL</code> di SQL, <code>None == None</code> hasilnya True. Untuk angka dan teks, tetap pakai <code>==</code>.</p>
<p>Untuk menulis "tanpa voucher", pakai <code>or</code>. <code>x or y</code> memberi <code>x</code> kalau x dianggap benar, dan <code>y</code> kalau tidak. Yang dianggap salah: <code>False</code>, <code>None</code>, angka nol, dan teks kosong.</p>`,
        { lang: "py", code: `voucher = None
total_rp = f"{745100:,}".replace(",", ".")

print(voucher is None, voucher is not None)
print(f"Total: Rp {total_rp}")
print(f"Voucher: {voucher or 'TANPA VOUCHER'}")`, note: "Balasanmu siap: total dengan titik ribuan, dan keterangan bahwa tidak ada voucher." },
        `<aside class="jebak"><p><code>or</code> mirip COALESCE, tetapi juga mengganti <code>0</code> dan <code>""</code>. Ada 772 pesanan yang ongkirnya memang 0, dan <code>ongkir or 15000</code> akan mengubahnya menjadi 15000.</p></aside>`,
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
    "Periksa None dengan <code>is None</code>. <code>x or pengganti</code> mirip COALESCE, tetapi juga mengganti 0 dan teks kosong.",
  ],
  drills,
};
