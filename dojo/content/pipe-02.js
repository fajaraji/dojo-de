// Bagian 5, bab 2: Mengambil data dari API (tiket L02, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta alat dicek ke situs resmi dengan WebFetch (Context7 tidak dipakai, kuota habis; disetujui pemilik kursus 27 Nov 2026):
// docs.python.org/3.14 (urllib.request, urllib.parse, urllib.error, json, datetime, time), requests.readthedocs.io,
// developer.mozilla.org (HTTP, status, Retry-After), docs.github.com (REST API, rate limit, paginasi), learn.microsoft.com (Fabric).
// Catatan sumber: docs/riset/2026-11-27-sumber-pipe-02.md. Angka TokoKita dihitung dengan tools/query.mjs dan Pyodide.
// Kasus: tim lain mengelola toko online dan hanya memberi API. Kamu harus mengambil pesanan 31 Oktober 2025 (17 pesanan).

// API tiruan untuk latihan di browser (Python di browser tidak bisa mengakses internet).
// Disisipkan lewat `setup`, jadi tidak dihitung sebagai kode pengguna.
import { drills, API_TIRUAN, KIRIM_TIRUAN, RATE_LIMIT_GITHUB } from "./soal/pipe-02.js";

export default {
  id: "pipe-02",
  part: "pipeline",
  title: "Mengambil data dari API",
  topik: "HTTP GET dan POST, query string, urllib, requests, curl, OpenAPI, paginasi, kode status, retry, rate limit, session, lapisan raw, API key",
  lead: "Pesanan hari ini harus kamu ambil dari sistem yang dipegang tim lain, dan satu-satunya pintunya sebuah API. API itu memberi data sedikit demi sedikit, kadang lambat, dan membatasi jumlah permintaan. Di akhir bab semua pesanan sampai di tempatmu, lengkap dan tidak dobel.",
  minutes: 130,
  goals: [
    "Menjelaskan apa itu API, permintaan dan respons HTTP, metode GET, header, kode status, dan body JSON.",
    "Menyusun URL dengan query string memakai <code>urllib.parse</code>, lalu memanggil API dengan <code>urllib.request</code> dan pustaka <code>requests</code>.",
    "Mengambil semua data dari API berhalaman dengan tiga cara paginasi: nomor halaman, offset, dan cursor.",
    "Mengulang permintaan yang gagal sementara dengan jeda yang bertambah (backoff), dan menghormati batas permintaan (kode 429 dan header <code>Retry-After</code>).",
    "Menyimpan respons mentah apa adanya sebelum diubah, supaya data bisa diolah ulang tanpa memanggil API lagi.",
    "Membaca API key dari variabel lingkungan, bukan menulisnya di kode.",
    "Mengirim data dengan POST, dan menjelaskan metode mana yang aman diulang.",
    "Mencoba endpoint dengan <code>curl.exe</code> dan membaca dokumen OpenAPI.",
    "Memakai session requests dengan pengulangan otomatis.",
  ],
  terms: [
    { term: "api", def: "<i>Application Programming Interface</i>: kumpulan aturan yang membuat sebuah program bisa dipakai oleh program lain, bukan oleh manusia lewat layar. Di bab ini, API web: program lain mengirim permintaan HTTP ke sebuah alamat dan menerima data, biasanya JSON." },
    { term: "paginasi", def: "Cara API membagi hasil yang banyak menjadi beberapa halaman. Pemanggil meminta halaman demi halaman (dengan nomor halaman, offset, atau cursor) sampai semua data terambil." },
    { term: "http", def: "<i>Hypertext Transfer Protocol</i>: aturan pertukaran pesan di web. Klien mengirim permintaan (<i>request</i>), server membalas dengan respons (<i>response</i>)." },
    { term: "endpoint", def: "Satu alamat di sebuah API yang melayani satu jenis data, misalnya <code>/v1/products</code> untuk daftar produk." },
    { term: "query string", def: "Bagian URL sesudah tanda <code>?</code>, berisi pasangan <code>kunci=nilai</code> yang dipisah <code>&amp;</code>, misalnya <code>?page=2&amp;per_page=50</code>." },
    { term: "kode status", def: "Angka tiga digit di awal respons HTTP yang menyatakan hasil permintaan: 2xx berhasil, 4xx kesalahan di pihak klien, 5xx kesalahan di pihak server." },
    { term: "header", def: "Baris tambahan berbentuk <code>Nama: nilai</code> di permintaan atau respons HTTP, misalnya jenis isi atau sisa kuota permintaan. Nama header tidak membedakan huruf besar dan kecil." },
    { term: "rate limit", def: "Batas jumlah permintaan yang boleh dikirim ke sebuah API dalam waktu tertentu, misalnya 60 permintaan per jam. Kalau dilewati, API membalas dengan kode 429 atau 403." },
    { term: "backoff", def: "Cara mengulang permintaan yang gagal dengan jeda yang makin lama, misalnya 1, 2, lalu 4 detik, supaya server yang sedang sibuk tidak makin terbebani." },
    { term: "cursor", def: "Penanda posisi yang dikirim API bersama satu halaman data, lalu dikirim balik oleh pemanggil untuk meminta halaman berikutnya. Kalau penandanya kosong, data sudah habis." },
    { term: "api key", def: "Kode rahasia yang membuktikan siapa pemanggil API. Diperlakukan seperti password: tidak ditulis di kode dan tidak di-commit." },
    { term: "curl", def: "Program kecil di terminal untuk mengirim permintaan HTTP, dipakai untuk mencoba sebuah API. Di Windows PowerShell 5.1 tulis <code>curl.exe</code>." },
    { term: "openapi", def: "Bentuk baku (berkas JSON atau YAML) untuk menjelaskan sebuah API: alamat, parameter, jawaban, dan cara membuktikan identitas." },
    { term: "session", def: "Objek di requests yang menyimpan header, data masuk, dan cookie bersama, serta memakai ulang sambungan, untuk banyak permintaan ke server yang sama." },
  ],
  introduces: ["py:import urllib", "py:import requests"],
  sections: [
    {
      title: "Pesanannya ada, tetapi databasenya bukan punyamu",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Ops lead, chat</b><p>Can you pull all of today's orders from the shop API? It returns them in pages and it can be slow. Please don't lose any.</p></blockquote>
<p>Yang menentukan: <i>all</i> (semua, bukan sebagian), <i>in pages</i> (datanya datang per halaman), <i>slow</i> (lambat), dan <i>don't lose any</i> (tidak boleh ada yang hilang). Hari ini 31 Oktober 2025.</p>
<p>Sistem toko online dipegang tim lain, dan kamu tidak diberi akses ke databasenya. Yang diberikan adalah <b>API</b> (<i>Application Programming Interface</i>): pintu yang dibuat untuk dipakai program, bukan manusia lewat layar. Bayangkan loket. Kamu tidak masuk ke gudang, kamu menyebut apa yang diminta dan petugas menyerahkannya.</p>
<p>Percakapan di loket itu mengikuti <b>HTTP</b> (<i>Hypertext Transfer Protocol</i>), aturan pertukaran pesan di web. Programmu (<i>klien</i>) mengirim <b>permintaan</b> (<i>request</i>), lalu penyedia data (<i>server</i>) membalas dengan <b>respons</b> (<i>response</i>).</p>
<div class="tw"><table class="t"><tr><th>Permintaan berisi</th><th>Contoh</th></tr>
<tr><td>metode (jenis tindakan)</td><td><code>GET</code> meminta data tanpa mengubah apa pun, <code>POST</code> mengirim data</td></tr>
<tr><td>alamat</td><td>data mana yang diminta</td></tr>
<tr><td><b>header</b> (keterangan tambahan <code>Nama: nilai</code>)</td><td><code>Accept: application/json</code>, artinya "balas dengan JSON"</td></tr>
<tr><td><i>body</i> (isi)</td><td>hanya pada metode seperti POST</td></tr></table></div>
<p>Respons berisi <b>kode status</b> (angka tiga digit, 200 artinya berhasil), header, dan body berisi datanya. Server tidak mengingat permintaanmu sebelumnya, jadi setiap permintaan harus membawa semua yang dibutuhkan.</p>
<p>Python di Dojo berjalan di browser dan tidak bisa mengakses internet. Karena itu ada <b>API tiruan</b> yang dipakai lewat fungsi <code>ambil(url)</code>: kalau berhasil ia mengembalikan body sebagai teks JSON. Minta lima pesanan hari ini:</p>`,
        { lang: "py", siap: "API tiruan, dipanggil lewat <code>ambil(url)</code>", setup: API_TIRUAN, code: `import json

teks = ambil("https://api.tokokita.example/v1/orders?date=2025-10-31&limit=5")
data = json.loads(teks)
for p in data["data"]:
    print(p["order_id"], p["order_ts"][11:16], p["channel"], p["status"])`, note: "Lima pesanan, 111991 sampai 111995, lengkap dengan jam, channel, dan status. <code>json.loads</code> mengubah teks menjadi dict, dan daftar pesanannya ada di kunci <code>data</code>." },
        `<p>Satu alamat yang melayani satu jenis data disebut <b><i>endpoint</i></b>. API tiruan punya dua, <code>/v1/orders</code> (pesanan) dan <code>/v1/products</code> (produk). Alamat lain dibalas kode 404, artinya tidak ditemukan.</p>
<details class="lanjut"><summary>Daftar lengkap yang dilayani API tiruan</summary><ul><li><code>/v1/orders?date=2025-10-31&amp;limit=5&amp;cursor=...</code>: pesanan satu tanggal, urut nomor. Kuncinya <code>data</code> dan <code>next_cursor</code>.</li>
<li><code>/v1/products?page=1&amp;per_page=20</code>: produk urut <code>product_id</code>. Kuncinya <code>data</code>, <code>page</code>, <code>per_page</code>, <code>total</code>, <code>total_pages</code>.</li>
<li><code>/v1/products?offset=0&amp;limit=20</code>: produk yang sama, diminta dengan cara lain. Kuncinya <code>data</code>, <code>offset</code>, <code>limit</code>, <code>total</code>.</li></ul></details>`,
      ],
      cek: {
        q: "Rekanmu ingin programnya hanya <b>membaca</b> daftar pesanan lewat API. Metode mana yang ia pakai?",
        opsi: [
          { t: "GET, karena hanya meminta data", benar: true, kenapa: "GET meminta data dan tidak mengubah apa pun di server, sehingga aman diulang." },
          { t: "POST, karena pesanannya banyak", kenapa: "Metode dipilih menurut tindakannya, bukan banyaknya data. POST mengirim data ke server." },
          { t: "Tidak perlu metode, cukup alamat", kenapa: "Setiap permintaan HTTP punya metode. Fungsi seperti ambil memakai GET di balik layar." },
        ],
      },
    },
    {
      title: "Apa arti alamat sepanjang itu?",
      isi: [
        `<p>Alamat yang tadi kamu kirim bisa dibaca potong demi potong:</p>
<pre>https://api.tokokita.example/v1/orders?date=2025-10-31&amp;limit=5
\\___/   \\__________________/\\________/ \\_______________________/
scheme          host            path          query string</pre>
<ul><li><code>https</code> (<i>scheme</i>) adalah HTTP yang dienkripsi: isinya diacak sehingga tidak terbaca pihak lain di perjalanan.</li>
<li><i>Host</i> adalah nama server, dan <i>path</i> menyebut data mana di server itu.</li>
<li>Sesudah <code>?</code> ada <b><i>query string</i></b>: pasangan <code>kunci=nilai</code> yang dipisah <code>&amp;</code>. Di sini kamu meminta tanggal tertentu, lima baris saja.</li></ul>
<p>Menyambung alamat dengan tangan terlihat mudah sampai nilainya mengandung spasi atau <code>&amp;</code>. Tim gudang, misalnya, mencari produk "sapu lantai &amp; pel". Bandingkan dua cara ini:</p>`,
        { judul: "Menyusun query string", banding: [
          { nama: "Disambung sendiri", lang: "py", code: `import urllib.parse

url = "https://api.tokokita.example/v1/products/search?q=" + "sapu lantai & pel"
print(urllib.parse.parse_qs(urllib.parse.urlparse(url).query))`, t: "<p>Server hanya menerima <code>'sapu lantai '</code>. Tanda <code>&amp;</code> dibaca sebagai pemisah pasangan, jadi kata \"pel\" tercecer.</p>" },
          { nama: "Pakai urlencode", lang: "py", code: `import urllib.parse

url = "https://api.tokokita.example/v1/products/search?" + urllib.parse.urlencode({"q": "sapu lantai & pel"})
print(url)
print(urllib.parse.parse_qs(urllib.parse.urlparse(url).query))`, t: "<p>Spasi menjadi <code>+</code> dan <code>&amp;</code> menjadi <code>%26</code>, sehingga server menerima kalimat utuh. Kode berawalan <code>%</code> ini disebut <i>percent-encoding</i>. Tanda <code>/</code> di dalam nilai menjadi <code>%2F</code>.</p>" },
        ] },
        `<p><code>import urllib.parse</code> memuat modul bawaan Python untuk urusan alamat. Tiga fungsinya cukup untuk sehari-hari: <code>urlencode(dict)</code> membuat query string, <code>urlparse(url)</code> memecah alamat, dan <code>parse_qs(teks)</code> mengubah query string kembali menjadi dict.</p>
<p>Di alamat sungguhan bentuknya sama, misalnya <code>https://api.github.com/repos/python/cpython/tags?per_page=10&amp;page=2</code>: host <code>api.github.com</code>, path <code>/repos/python/cpython/tags</code>, dan query string meminta halaman 2 berisi 10 tag.</p>`,
        { lang: "py", code: `import urllib.parse

pilihan = {"date": "2025-10-31", "limit": 5}
url = "https://api.tokokita.example/v1/orders?" + urllib.parse.urlencode(pilihan)
bagian = urllib.parse.urlparse(url)
print(url)
print(bagian.scheme, bagian.netloc, bagian.path)
print(urllib.parse.parse_qs(bagian.query))`, note: "<code>.netloc</code> adalah host. Di hasil <code>parse_qs</code>, setiap nilai berupa list berisi teks (angka 5 kembali sebagai <code>'5'</code>), karena satu kunci boleh muncul lebih dari sekali." },
      ],
      cek: {
        q: "Kamu menyusun <code>\"?nama=\" + nama</code>, dan <code>nama</code> berisi <code>Toko A&amp;B</code>. Apa yang diterima server?",
        opsi: [
          { t: "nama berisi \"Toko A\", sisanya terpotong", benar: true, kenapa: "Tanda & memulai pasangan baru, jadi huruf B dibaca sebagai kunci lain." },
          { t: "nama berisi \"Toko A&B\", sama persis", kenapa: "Itu hasilnya kalau nilainya lewat urlencode, yang mengubah & menjadi %26." },
          { t: "Error Python saat teksnya disambung", kenapa: "Bagi Python ini sambungan teks biasa. Kesalahannya baru terasa di server, tanpa pesan apa pun." },
        ],
      },
      latihan: ["pipe-02-04"],
    },
    {
      title: "Bagaimana kalau server-nya sungguhan?",
      isi: [
        `<p>API tiruan tidak butuh internet. Di laptop, permintaanmu benar-benar pergi ke server lain, jadi latihannya memakai API publik GitHub. Inilah bentuk asli satu pertukaran, diambil 26 November 2026 dan dipendekkan:</p>
<pre>GET /rate_limit HTTP/1.1
Host: api.github.com
User-Agent: latihan-dojo
Accept: application/vnd.github+json

HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 58

{"resources":{"core":{"limit":60,"remaining":58,"reset":1795723585,"used":2}, ...}}</pre>
<p>Modul bawaan <code>urllib.request</code> mengirimnya tanpa memasang apa pun. <code>Request</code> menyiapkan permintaan, dan metodenya GET kalau tidak ada data yang dikirim. Di Dojo kamu hanya bisa sampai tahap menyiapkan:</p>`,
        { lang: "py", code: `import urllib.request

permintaan = urllib.request.Request(
    "https://api.github.com/repos/python/cpython",
    headers={"Accept": "application/vnd.github+json", "User-Agent": "latihan-dojo"},
)
print(permintaan.get_method(), permintaan.full_url)
print(permintaan.header_items())`, note: "Nama header tampil sebagai <code>User-agent</code>. Tidak masalah, karena nama header tidak membedakan huruf besar dan kecil. GitHub menolak permintaan tanpa <code>User-Agent</code> (nama program pemanggil)." },
        `<p>Yang mengirim adalah <code>urlopen(permintaan, timeout=30)</code>. <i>Timeout</i> adalah batas menunggu dalam detik. <code>.read()</code> mengembalikan <b>bytes</b> (deretan byte), yang bisa langsung diberikan ke <code>json.loads</code> kalau isinya JSON. Untuk mendapat teksnya, pakai <code>.decode("utf-8")</code>, kebalikan <code>.encode()</code>. Jadi <code>ambil</code> yang kamu pakai sejak tadi meniru <code>urlopen(...).read().decode("utf-8")</code>, lengkap dengan error aslinya. Simpan berkas ini:</p>`,
        { lang: "file", filename: "cek_repo.py", code: `import json
import urllib.error
import urllib.request

url = "https://api.github.com/repos/python/cpython"
permintaan = urllib.request.Request(url, headers={
    "Accept": "application/vnd.github+json",
    "User-Agent": "latihan-dojo",
})

try:
    with urllib.request.urlopen(permintaan, timeout=30) as respons:
        print("status:", respons.status)
        print("sisa kuota:", respons.headers["X-RateLimit-Remaining"])
        data = json.loads(respons.read())
except urllib.error.HTTPError as err:
    print("ditolak server:", err.code, err.reason)
except (urllib.error.URLError, TimeoutError) as err:
    print("jaringan bermasalah:", err)
else:
    print(data["full_name"], data["default_branch"], data["stargazers_count"])`, note: "Kode 4xx atau 5xx membuat <code>urlopen</code> melempar <code>HTTPError</code>, sedangkan server yang tidak bisa dihubungi melempar <code>URLError</code>. Tulis <code>HTTPError</code> lebih dulu. Ia termasuk jenis <code>URLError</code>, jadi kalau <code>URLError</code> ditulis duluan, bagian <code>HTTPError</code> tidak pernah kebagian. Server yang tersambung tetapi terlalu lama menjawab melempar <code>TimeoutError</code>, yang tidak termasuk keduanya." },
        { lang: "shell", code: `py cek_repo.py`, keluaran: `status: 200
sisa kuota: 46
python/cpython main 78473`, note: "Angka kuota dan jumlah bintang di laptopmu pasti berbeda." },
        `<p>Banyak tim memakai <b>requests</b>, pustaka pihak ketiga yang lebih ringkas, dipakai lewat <code>import requests</code>. Dokumentasi Python sendiri menyarankannya. Ia tidak tersedia di Dojo.</p>`,
        { lang: "shell", code: `py -m pip install requests
py -m pip show requests`, note: "Perintah kedua menampilkan nama dan versi paket, misalnya <code>Version: 2.34.2</code>." },
        { lang: "file", filename: "cek_kuota.py", code: `import requests

r = requests.get(
    "https://api.github.com/rate_limit",
    headers={"Accept": "application/vnd.github+json", "User-Agent": "latihan-dojo"},
    timeout=30,
)
r.raise_for_status()
core = r.json()["resources"]["core"]
print("status:", r.status_code)
print("batas:", core["limit"], "sisa:", core["remaining"], "terpakai:", core["used"])
print("header sisa:", r.headers["x-ratelimit-remaining"])`, note: "Jalankan dengan <code>py cek_kuota.py</code>. <code>r.text</code> berisi body sebagai teks, dan <code>r.json()</code> mengubahnya menjadi dict atau list. Opsi <code>params={...}</code> menjadi query string, seperti <code>urlencode</code>; kunci bernilai None tidak dikirim." },
        `<aside class="jebak"><p>Berbeda dengan urllib, requests tidak otomatis error saat menerima 4xx atau 5xx. Panggil <code>r.raise_for_status()</code>, yang melempar <code>requests.exceptions.HTTPError</code>. Berhasilnya <code>r.json()</code> juga bukan bukti, karena server bisa mengirim pesan error berbentuk JSON. Dan selalu isi <code>timeout</code>: tanpanya permintaan bisa menunggu tanpa akhir.</p></aside>`,
      ],
      cek: {
        q: "Sebuah program memakai <code>requests.get</code> tanpa <code>raise_for_status()</code>. Server membalas 500 dengan body JSON berisi pesan error. Apa yang terjadi?",
        opsi: [
          { t: "Program lanjut dan mengolah pesan error itu", benar: true, kenapa: "requests tidak melempar error sendiri, dan r.json() tetap berhasil membaca JSON apa pun." },
          { t: "requests otomatis mengulang permintaannya", kenapa: "Secara bawaan requests tidak mengulang permintaan yang gagal." },
          { t: "Program berhenti dengan HTTPError", kenapa: "Itu perilaku urlopen, atau requests sesudah raise_for_status() dipanggil." },
        ],
      },
      latihan: ["pipe-02-13", "pipe-02-14", "pipe-02-15"],
    },
    {
      title: "Dapat 200. Apa saja yang ikut datang?",
      isi: [
        `<p>Sebelum mengandalkan API itu, kamu memeriksa satu respons sampai rinci. Berapa produk yang ada, dan berbentuk apa isi yang datang? API tiruan juga melayani produk, dengan ukuran halaman yang kamu tentukan lewat <code>per_page</code>:</p>`,
        { lang: "py", siap: "API tiruan, dipanggil lewat <code>ambil(url)</code>", setup: API_TIRUAN, code: `import json
import urllib.error

teks = ambil("https://api.tokokita.example/v1/products?page=1&per_page=2")
data = json.loads(teks)
print(data["total"], data["total_pages"], data["data"][0]["product_name"])

try:
    ambil("https://api.tokokita.example/v1/customers")
except urllib.error.HTTPError as err:
    print("gagal:", err.code, err.reason, err.headers["content-type"])`, note: "Ada 150 produk, dan dengan 2 per halaman berarti 75 halaman. Endpoint <code>/v1/customers</code> tidak ada, jadi dibalas 404. Nama header ditulis huruf kecil tetapi tetap ditemukan." },
        { sql: `select count(*) as produk, count(*) filter (where is_active) as aktif from app.products;`, note: "Angka pembanding dari tim pemilik API: 150 produk, 141 di antaranya masih dijual. <code>total</code> dari API cocok dengan 150." },
        `<p>Header <code>Content-Type</code> menyatakan jenis isi body, misalnya <code>application/json; charset=utf-8</code>: datanya JSON, hurufnya disimpan sebagai UTF-8. Dokumentasi web Mozilla (disebut <b>MDN</b>) adalah rujukan yang biasa dipakai untuk arti header dan kode status. Body datang sebagai <b>bytes</b>. <code>json.loads</code> menerimanya langsung asalkan encoding-nya UTF-8, UTF-16, atau UTF-32, sedangkan <code>.decode("utf-8")</code> mengubahnya menjadi teks:</p>`,
        { lang: "py", code: `import json

body = b'{"full_name": "python/cpython", "default_branch": "main"}'
data = json.loads(body)
print(type(body), data["default_branch"])
print(body.decode("utf-8"))`, note: "<code>b'...'</code> menulis bytes langsung di kode. Bentuk inilah yang dikembalikan <code>.read()</code>." },
      ],
      cek: {
        q: "API mengembalikan 200, tetapi <code>Content-Type</code>-nya <code>text/html</code>, padahal kamu menunggu JSON. Apa yang paling masuk akal?",
        opsi: [
          { t: "Periksa isinya, bisa jadi halaman web", benar: true, kenapa: "Misalnya halaman login atau halaman gangguan. Kode 200 tidak menjamin isinya data yang diminta." },
          { t: "Ubah header itu lalu jalankan json.loads", kenapa: "Header respons dikirim server. Mengubah salinannya tidak mengubah isinya." },
          { t: "Abaikan, karena kode 200 sudah cukup", kenapa: "Kalau isinya bukan JSON, program akan gagal saat membacanya, atau lebih buruk, menyimpan isi yang salah." },
        ],
      },
      latihan: ["pipe-02-19"],
    },
    {
      title: "Mencoba dulu dari terminal dengan curl",
      isi: [
        `<p>Sebelum menulis kode, rekan yang lebih senior mencoba endpoint-nya langsung dari terminal dengan <b>curl</b>, program kecil untuk mengirim permintaan HTTP. Windows sudah membawanya. Di Windows PowerShell 5.1, kata <code>curl</code> adalah nama lain untuk perintah PowerShell <code>Invoke-WebRequest</code>, yang pilihannya berbeda. Karena itu tulis <code>curl.exe</code>.</p>`,
        { lang: "shell", code: `curl.exe -s -i -H "User-Agent: latihan-dojo" https://api.github.com/rate_limit`, keluaran: `HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 26
X-RateLimit-Used: 34
...

{"resources":{"code_search":{"limit":60,"remaining":26, ...`, note: "Dipotong. <code>-i</code> menampilkan header respons, <code>-s</code> menyembunyikan bilah kemajuan, <code>-H</code> menambah header. Sisa kuota di laptopmu pasti berbeda." },
        `<div class="tw"><table class="t"><tr><th>Pilihan</th><th>Gunanya</th></tr>
<tr><td><code>-i</code></td><td>tampilkan header respons bersama isinya</td></tr>
<tr><td><code>-s</code> / <code>-S</code></td><td>diam, dan tetap tampilkan pesan kalau gagal</td></tr>
<tr><td><code>-H "Nama: nilai"</code></td><td>tambah header, boleh berkali-kali</td></tr>
<tr><td><code>-d data</code></td><td>kirim data dengan metode POST, jenisnya dianggap isian formulir</td></tr>
<tr><td><code>--json data</code></td><td>kirim JSON: POST dengan header jenis isi dan <code>Accept</code> JSON</td></tr>
<tr><td><code>-X METODE</code></td><td>ganti metode, misalnya <code>-X DELETE</code></td></tr>
<tr><td><code>-o berkas</code></td><td>simpan isi ke berkas</td></tr>
<tr><td><code>-L</code></td><td>ikuti pengalihan alamat (3xx)</td></tr>
<tr><td><code>-f</code></td><td>kode 400 ke atas membuat curl gagal (kode keluar 22)</td></tr>
<tr><td><code>--max-time 30</code></td><td>batas waktu seluruh permintaan, dalam detik</td></tr>
<tr><td><code>--retry 3</code></td><td>ulangi otomatis untuk timeout, 408, 429, dan 5xx tertentu</td></tr>
<tr><td><code>-u nama</code></td><td>nama pengguna; password ditanyakan curl</td></tr></table></div>
<p>Tanpa <code>-f</code>, curl menganggap 404 sebagai keberhasilan menerima jawaban. Ini penting di skrip terjadwal:</p>`,
        { lang: "shell", code: `curl.exe -s -f -H "User-Agent: latihan-dojo" https://api.github.com/repos/python/tidak-ada-xyz
$LASTEXITCODE`, keluaran: `22`, note: "Alamat itu tidak ada (404). <code>-f</code> membuat tidak ada isi yang tercetak dan kode keluarnya 22, yang tersimpan di <code>$LASTEXITCODE</code>." },
      ],
      cek: {
        q: "Skrip malam memakai <code>curl.exe -s -o data.json</code> untuk mengunduh. Server membalas 500. Apa akibatnya?",
        opsi: [
          { t: "Berkas berisi pesan error, skrip jalan terus", benar: true, kenapa: "Tanpa <code>-f</code>, curl menyimpan apa pun yang diterima dan selesai dengan kode 0." },
          { t: "curl berhenti dengan kode keluar 22", kenapa: "Kode 22 muncul kalau <code>-f</code> dipakai." },
          { t: "curl mengulang sampai berhasil sendiri", kenapa: "Pengulangan baru ada kalau <code>--retry</code> ditulis." },
        ],
      },
      latihan: ["pipe-02-20"],
    },
    {
      title: "Daftar endpoint-nya ada di mana?",
      isi: [
        `<p>"Alamatnya apa saja, parameternya apa?" Tim pemilik API yang rapi memberi <b>OpenAPI</b>: satu berkas (JSON atau YAML, format teks yang susunannya memakai lekukan) yang menjelaskan API dengan bentuk baku, sehingga bisa dibaca orang maupun program. Banyak alat menampilkannya sebagai halaman dokumentasi.</p>`,
        { lang: "file", filename: "openapi.yaml", code: `openapi: 3.1.0
info:
  title: Toko API
  version: "1.0"
paths:
  /v1/orders:
    get:
      parameters:
        - name: date
          in: query
          required: true
          schema: { type: string, format: date }
        - name: limit
          in: query
          required: false
          schema: { type: integer }
      responses:
        "200":
          description: Daftar pesanan
        "401":
          description: Kunci tidak ada atau salah
components:
  securitySchemes:
    kunci:
      type: http
      scheme: bearer
security:
  - kunci: []`, note: "Contoh buatan untuk API tiruan. <code>paths</code> berisi alamat, lalu metode, <code>parameters</code> (<code>in: query</code> berarti di query string, <code>required</code> wajib atau tidak), dan <code>responses</code> per kode status. <code>components</code> menyimpan bagian yang dipakai ulang, misalnya cara membuktikan identitas." },
        `<p>Karena bentuknya baku, program bisa membacanya. Ini versi JSON dari potongan di atas, dan Python mendaftar endpoint beserta parameter wajibnya:</p>`,
        { lang: "py", code: `import json

spek = json.loads("""{"openapi": "3.1.0", "paths": {"/v1/orders": {"get": {"parameters": [
  {"name": "date", "in": "query", "required": true},
  {"name": "limit", "in": "query", "required": false}],
  "responses": {"200": {}, "401": {}}}}}}""")

for alamat, operasi in spek["paths"].items():
    for metode, isi in operasi.items():
        wajib = [p["name"] for p in isi["parameters"] if p["required"]]
        print(metode.upper(), alamat, "wajib:", wajib, "jawaban:", list(isi["responses"]))`, note: "Satu endpoint, <code>date</code> wajib diisi, dan jawabannya bisa 200 atau 401." },
        `<aside class="kerja"><p>Minta berkas OpenAPI-nya sebelum menebak dari contoh. Kalau tidak ada, tulis sendiri catatan singkat: alamat, parameter, cara paginasi, batas, dan contoh respons.</p></aside>`,
      ],
      cek: {
        q: "Di OpenAPI tertulis parameter <code>date</code> dengan <code>required: true</code>. Apa artinya untuk programmu?",
        opsi: [
          { t: "Setiap permintaan harus menyertakannya", benar: true, kenapa: "Tanpa parameter wajib, permintaanmu dianggap salah." },
          { t: "Server mengisinya sendiri kalau kosong", kenapa: "Itu perilaku nilai bawaan, bukan parameter wajib." },
          { t: "Nilainya harus dikirim di header", kenapa: "Tempatnya ditentukan <code>in</code>, di sini <code>query</code>." },
        ],
      },
      latihan: ["pipe-02-21"],
    },
    {
      title: "Sekarang kamu yang mengirim data",
      isi: [
        `<p>Tim gudang minta pipeline-mu mencatat balik ke sistem toko: "paket sudah diterima gudang". Sampai sekarang kamu hanya membaca dengan GET. Untuk mengirim data dipakai <b>POST</b>, dengan isi di <i>body</i>. Metode lain yang akan kamu temui:</p>
<div class="tw"><table class="t"><tr><th>Metode</th><th>Gunanya</th><th>Diulang menghasilkan keadaan sama?</th></tr>
<tr><td><code>GET</code></td><td>membaca</td><td>ya</td></tr>
<tr><td><code>POST</code></td><td>mengirim data, sering membuat sesuatu yang baru</td><td>tidak</td></tr>
<tr><td><code>PUT</code></td><td>mengganti seluruh isi satu data</td><td>ya</td></tr>
<tr><td><code>PATCH</code></td><td>mengubah sebagian</td><td>tidak dijamin</td></tr>
<tr><td><code>DELETE</code></td><td>menghapus</td><td>ya</td></tr></table></div>
<p>Kode status jawabannya juga beragam: <code>201 Created</code> berarti sesuatu dibuat, <code>204 No Content</code> berarti berhasil tanpa isi balasan (jadi jangan panggil <code>json.loads</code> pada isinya).</p>
<p>Di <code>urllib</code>, permintaan menjadi POST begitu <code>Request</code> diberi <code>data</code> berupa bytes. Beri <code>Content-Type</code> sendiri, karena tanpa itu urllib menganggapnya isian formulir. Fungsi <code>kirim</code> di bawah adalah API tiruan yang menerima permintaan itu:</p>`,
        { lang: "py", siap: "API tiruan penerima, dipanggil lewat <code>kirim(permintaan)</code>", setup: KIRIM_TIRUAN, code: `import json
import urllib.request

isi = json.dumps({"order_id": 111991, "catatan": "paket diterima gudang"}).encode("utf-8")
permintaan = urllib.request.Request(
    "https://api.tokokita.example/v1/notes",
    data=isi,
    headers={"Content-Type": "application/json"},
)
print(permintaan.get_method(), permintaan.get_header("Content-type"))

for coba in [1, 2]:
    status, teks = kirim(permintaan)
    print(status, teks)
print("catatan tersimpan:", len(TERSIMPAN))`, note: "Dikirim dua kali, tercipta dua catatan dengan nomor berbeda. Itu sebabnya POST tidak boleh diulang otomatis begitu saja setelah timeout: kamu tidak tahu apakah kiriman pertama sudah diterima." },
        `<p>Dengan requests, bentuknya lebih pendek: <code>json=</code> mengubah dict menjadi JSON dan mengisi <code>Content-Type</code> sendiri.</p>
<pre>import requests

r = requests.post("https://api.contoh.test/v1/notes", json={"order_id": 111991}, timeout=30)
r.raise_for_status()
print(r.status_code)</pre>
<aside class="jebak"><p>Sebelum mengulang POST yang gagal, pastikan dulu apakah datanya sudah masuk, atau tanyakan ke pemilik API apakah ada cara aman untuk mengulang, misalnya kunci unik per kiriman.</p></aside>`,
      ],
      cek: {
        q: "Permintaan POST pembuatan pesanan kehabisan waktu tanpa jawaban. Apa risikonya kalau langsung diulang?",
        opsi: [
          { t: "Pesanannya bisa tercipta dua kali", benar: true, kenapa: "Server mungkin sudah memproses kiriman pertama, hanya jawabannya yang tidak sampai." },
          { t: "Server menolak karena metodenya sama", kenapa: "Server tidak menolak POST hanya karena pernah diterima." },
          { t: "Tidak ada, pengulangan selalu aman", kenapa: "Itu berlaku untuk GET, bukan untuk POST yang membuat data." },
        ],
      },
      latihan: ["pipe-02-22", "pipe-02-23"],
    },
    {
      title: "Ada 17 pesanan, kenapa yang datang cuma 5?",
      isi: [
        `<p>Kembali ke tiket. Kamu tadi menerima lima pesanan, padahal di layar tim operasional hari ini ada 17 pesanan. Tidak ada error sama sekali. API memang jarang mengirim semuanya sekaligus: hasilnya dibagi menjadi halaman, dan kamu meminta halaman demi halaman. Cara ini disebut <b>paginasi</b>.</p>
<p>Respons pesanan tadi membawa satu kunci lagi, <code>next_cursor</code>. Itu penanda "tadi sampai di sini", seperti pembatas buku. Penanda ini disebut <b>cursor</b>. Kirim balik di permintaan berikutnya, dan berhenti kalau isinya kosong (di JSON tertulis <code>null</code>, di Python menjadi None). Kamu tidak perlu memahami isinya.</p>`,
        { lang: "py", siap: "API tiruan, dipanggil lewat <code>ambil(url)</code>", setup: API_TIRUAN, code: `import json

pesanan = []
cursor = None
for putaran in range(20):
    url = "https://api.tokokita.example/v1/orders?date=2025-10-31&limit=5"
    if cursor is not None:
        url = url + "&cursor=" + cursor
    data = json.loads(ambil(url))
    pesanan.extend(data["data"])
    cursor = data["next_cursor"]
    print(len(data["data"]), cursor)
    if cursor is None:
        break
print("pesanan:", len(pesanan), pesanan[0]["order_id"], pesanan[-1]["order_id"])`, tebak: "Berapa permintaan yang dibutuhkan untuk 17 pesanan?", note: "Empat permintaan: 5, 5, 5, lalu 2. Di halaman terakhir cursornya None, tanda data habis. Totalnya 17 pesanan, 111991 sampai 112007." },
        `<p><code>range(20)</code> adalah pagar jaga-jaga. Kalau API salah dan terus mengirim halaman, loop tetap berhenti. Akibatnya, kalau datanya memang lebih dari 20 halaman, naikkan pagarnya, dan periksa apakah cursor terakhir benar-benar None.</p>
<h3>Cursor bukan satu-satunya cara</h3>
<p>Endpoint produk memakai nomor halaman: <code>page=1</code>, <code>page=2</code>, dengan ukuran <code>per_page</code> (paling banyak 100 di sini, lebih dari itu dibalas 400). Responsnya menyebut <code>total_pages</code>, jadi kamu tahu kapan selesai:</p>`,
        { lang: "py", siap: "API tiruan, dipanggil lewat <code>ambil(url)</code>", setup: API_TIRUAN, code: `import json

semua = []
halaman = 1
while halaman <= 50:
    data = json.loads(ambil(f"https://api.tokokita.example/v1/products?page={halaman}&per_page=40"))
    semua.extend(data["data"])
    print("halaman", halaman, "isi", len(data["data"]))
    if halaman >= data["total_pages"]:
        break
    halaman = halaman + 1
print("produk:", len(semua), "permintaan:", len(CATATAN))`, note: "150 produk dibagi per 40 menjadi 40, 40, 40, dan 30: empat permintaan. <code>CATATAN</code> adalah daftar alamat yang sudah diterima API tiruan." },
      ],
      cek: {
        q: "Pipeline-mu hanya meminta halaman pertama dari 4 halaman. Bagaimana kamu akan tahu datanya kurang?",
        opsi: [
          { t: "Dengan membandingkan jumlah baris", benar: true, kenapa: "Halaman pertama dibalas 200 seperti biasa. Hanya hitungan, total_pages, atau next_cursor yang menunjukkan masih ada sisa." },
          { t: "Dari pesan error di halaman pertama", kenapa: "Tidak ada error. Server menjawab persis yang diminta, yaitu satu halaman." },
          { t: "Dari kode status yang bukan 200", kenapa: "Halaman yang berhasil tetap berkode 200 walaupun masih ada halaman lain." },
        ],
      },
      latihan: ["pipe-02-08", "pipe-02-06", "pipe-02-09"],
    },
    {
      title: "Pesanan baru masuk saat kamu masih mengambil",
      isi: [
        `<p>Ada cara paginasi ketiga, <b>offset</b>: kamu menyebut berapa baris yang dilewati (<code>offset</code>) dan berapa yang diambil (<code>limit</code>). Offset naik sebesar limit setiap putaran, dan berhenti saat mencapai <code>total</code>. Kelihatannya rapi. Sekarang bayangkan pesanan diurutkan dari yang terbaru, diambil 3 per permintaan:</p>`,
        { judul: "Offset saat datanya bergerak", langkah: [
          { t: "<p><b>Permintaan pertama</b>, <code>offset=0</code>. Kamu mendapat posisi 0 sampai 2.</p>",
            tabel: "select * from (values (0, 112007, 'diambil'), (1, 112006, 'diambil'), (2, 112005, 'diambil'), (3, 112004, ''), (4, 112003, ''), (5, 112002, '')) t(posisi, order_id, permintaan_1) order by 1" },
          { t: "<p><b>Pesanan 112008 masuk</b> (angka contoh, data TokoKita berhenti di 112007). Ia menempati posisi paling depan, dan semua yang lain mundur satu.</p>",
            tabel: "select * from (values (0, 112008), (1, 112007), (2, 112006), (3, 112005), (4, 112004), (5, 112003), (6, 112002)) t(posisi, order_id) order by 1" },
          { t: "<p><b>Permintaan kedua</b>, <code>offset=3</code>. Posisi 3 sekarang berisi 112005, yang sudah kamu punya.</p>",
            tabel: "select * from (values (3, 112005, 'diambil lagi'), (4, 112004, 'diambil'), (5, 112003, 'diambil'), (6, 112002, 'belum')) t(posisi, order_id, permintaan_2) order by 1" },
        ] },
        { lang: "py", code: `pesanan = [112007, 112006, 112005, 112004, 112003, 112002]

hasil = pesanan[0:3]
pesanan.insert(0, 112008)
hasil = hasil + pesanan[3:6]
print(hasil)
print("kembar:", len(hasil) - len(set(hasil)))`, note: "<code>insert(0, nilai)</code> menaruh nilai di depan list. 112005 muncul dua kali, dan dua permintaan yang tadinya cukup sekarang meninggalkan 112002." },
        `<p>Kebalikannya juga terjadi: kalau sebuah baris di depan dihapus, semua maju satu dan satu baris terlewat. Nomor halaman sama rentannya, karena sama-sama menghitung posisi. Cursor di API tiruan menyimpan <code>order_id</code> terakhir yang sudah dikirim, bukan posisi, sehingga baris baru di depan tidak menggesernya. Kalau API hanya menyediakan offset, minta urutan yang tetap (misalnya menurut id) dan periksa id kembar sesudah semua terambil.</p>
<p>Ada API yang menyiapkan alamat halaman berikutnya untukmu. GitHub menaruhnya di header <code>Link</code>: alamat yang bertanda <code>rel="next"</code> adalah halaman berikutnya, dan <code>rel="last"</code> halaman terakhir. requests membacanya menjadi dict <code>r.links</code>:</p>
<pre>Link: &lt;https://api.github.com/repositories/81598961/tags?per_page=10&amp;page=2&gt;; rel="next",
      &lt;https://api.github.com/repositories/81598961/tags?per_page=10&amp;page=69&gt;; rel="last"</pre>
<p>Kalau header itu tidak ada, semua hasil muat di satu halaman atau endpoint-nya tidak berhalaman. Di GitHub, <code>per_page</code> untuk sebagian besar endpoint paling banyak 100.</p>`,
        { lang: "file", filename: "tag_cpython.py", code: `import requests

url = "https://api.github.com/repos/python/cpython/tags"
params = {"per_page": 10}
headers = {"Accept": "application/vnd.github+json", "User-Agent": "latihan-dojo"}
total = 0
for halaman in range(1, 4):
    r = requests.get(url, params=params, headers=headers, timeout=30)
    r.raise_for_status()
    tag = r.json()
    total = total + len(tag)
    print("halaman", halaman, ":", len(tag), "tag, pertama", tag[0]["name"])
    if "next" not in r.links:
        break
    url = r.links["next"]["url"]
    params = None
print("total tag:", total)
print("sisa kuota:", r.headers["x-ratelimit-remaining"])`, note: "Sengaja berhenti di 3 halaman supaya kuota tidak habis. Alamat dari header Link sudah berisi query string lengkap, jadi <code>params</code> dikosongkan sesudah halaman pertama." },
        { lang: "shell", code: `py tag_cpython.py`, keluaran: `halaman 1 : 10 tag, pertama v3.16.0a2
halaman 2 : 10 tag, pertama v3.15.0b2
halaman 3 : 10 tag, pertama v3.14.10
total tag: 30
sisa kuota: 42`, note: "Nama tag di laptopmu bisa berbeda, karena repo terus mendapat tag baru." },
      ],
      cek: {
        q: "Data diurutkan dari yang terbaru dan diambil dengan offset. Sesudah halaman pertama, satu baris di halaman itu <b>dihapus</b>. Apa akibatnya?",
        opsi: [
          { t: "Satu baris terlewat di halaman berikutnya", benar: true, kenapa: "Baris di belakang maju satu posisi, sehingga baris pertama halaman kedua pindah ke wilayah yang sudah kamu lewati." },
          { t: "Satu baris terambil dua kali di halaman kedua", kenapa: "Itu akibat baris baru masuk di depan. Penghapusan menggeser ke arah sebaliknya." },
          { t: "Tidak ada akibat, karena barisnya sudah diambil", kenapa: "Baris yang dihapus memang sudah kamu punya, tetapi posisi baris lain ikut berubah." },
        ],
      },
      latihan: ["pipe-02-07", "pipe-02-16", "pipe-02-03"],
    },
    {
      title: "Permintaan ketiga tidak dijawab. Ulangi saja?",
      isi: [
        `<p>"It can be slow", kata tiketnya. Suatu pagi server membalas 503, percobaan berikutnya kehabisan waktu. Kalau programmu langsung berhenti, pesanan hari itu tidak masuk. Kalau ia mengulang tanpa pikir, ada kegagalan yang tidak akan pernah berubah. Kode statusnya yang memberi tahu:</p>
<div class="tw"><table class="t"><tr><th>Kode</th><th>Arti</th><th>Diulang?</th></tr>
<tr><td>200 OK</td><td>berhasil</td><td>tidak perlu</td></tr>
<tr><td>400 Bad Request</td><td>permintaanmu salah, misalnya pilihan tidak dikenal</td><td>tidak, perbaiki permintaannya</td></tr>
<tr><td>401 Unauthorized</td><td>belum terbukti siapa kamu (kunci tidak ada atau salah)</td><td>tidak, perbaiki kuncinya</td></tr>
<tr><td>403 Forbidden</td><td>tidak punya hak akses</td><td>tidak, kecuali API menyatakan itu batas permintaan</td></tr>
<tr><td>404 Not Found</td><td>yang diminta tidak ada</td><td>tidak</td></tr>
<tr><td>429 Too Many Requests</td><td>terlalu banyak permintaan</td><td>ya, sesudah menunggu</td></tr>
<tr><td>500, 502, 503, 504</td><td>server gagal, belum siap, atau perantaranya tidak mendapat jawaban</td><td>ya, sesudah menunggu</td></tr></table></div>
<p>Kelompoknya: 1xx informasi, 2xx berhasil, 3xx pengalihan ke alamat lain, 4xx salah di pihakmu, 5xx salah di pihak server. Jadi yang diulang hanya 429, 5xx, dan jaringan putus atau timeout.</p>
<p>Jedanya dibuat bertambah, 1 lalu 2 lalu 4 detik, supaya server yang kewalahan sempat pulih. Ini disebut <b><i>backoff</i></b> (lengkapnya backoff eksponensial, karena jedanya dikali dua). Aturan lainnya: kalau respons membawa header <code>Retry-After</code>, pakai angkanya; batasi jumlah percobaan; dan sesudah percobaan terakhir gagal, lempar error-nya supaya pipeline berhenti dengan jelas.</p>
<p>API tiruan di bawah diatur gagal tiga kali: 503, jaringan putus, lalu 429 dengan <code>Retry-After: 5</code>. Fungsi menunggu diberikan lewat argumen <code>tidur</code>. Di laptop nilainya <code>time.sleep</code>, di sini diganti pencatat jeda supaya kamu tidak benar-benar menunggu.</p>`,
        { lang: "py", siap: "API tiruan yang gagal tiga kali dulu: 503, jaringan putus, lalu 429", setup: API_TIRUAN + `\nGANGGUAN.extend([503, "putus", (429, 5)])`, code: `import json
import time
import urllib.error

def ambil_dengan_retry(url, maks_coba=5, jeda_awal=1, tidur=time.sleep):
    jeda = jeda_awal
    for coba in range(1, maks_coba + 1):
        try:
            return ambil(url)
        except urllib.error.HTTPError as err:
            if err.code != 429 and err.code < 500:
                raise
            if coba == maks_coba:
                raise
            tunggu = jeda
            if err.headers.get("Retry-After") is not None:
                tunggu = int(err.headers["Retry-After"])
            print(f"coba {coba} gagal: {err.code}, tunggu {tunggu} detik")
        except (urllib.error.URLError, TimeoutError) as err:
            if coba == maks_coba:
                raise
            tunggu = jeda
            print(f"coba {coba} gagal: {err}, tunggu {tunggu} detik")
        tidur(tunggu)
        jeda = jeda * 2

jeda_tercatat = []
teks = ambil_dengan_retry("https://api.tokokita.example/v1/orders?date=2025-10-31&limit=5", tidur=jeda_tercatat.append)
print("berhasil:", len(json.loads(teks)["data"]), "pesanan; jeda:", jeda_tercatat)

try:
    ambil_dengan_retry("https://api.tokokita.example/v1/customers", tidur=jeda_tercatat.append)
except urllib.error.HTTPError as err:
    print("tidak diulang:", err.code)`, note: "Jedanya 1, 2, lalu 5: di percobaan ketiga angka dari <code>Retry-After</code> mengalahkan 4. Percobaan keempat berhasil. Alamat yang salah (404) langsung dilempar tanpa jeda. <code>TimeoutError</code> ditulis bersama <code>URLError</code> karena server yang terlalu lama menjawab melempar error jenis itu. Kode ini hanya menangani <code>Retry-After</code> berisi detik." },
        `<p>Mengulang hanya aman untuk permintaan yang <i>idempoten</i>: dikirim berapa kali pun, keadaan akhir server sama. GET, PUT, dan DELETE begitu, POST biasanya tidak. requests sendiri tidak mengulang permintaan, kecuali dipasangi kelas <code>Retry</code> dari pustaka urllib3.</p>`,
      ],
      cek: {
        q: "Semalam pipeline gagal dengan <code>401 Unauthorized</code>, sesudah mengulang 5 kali. Apa yang perlu diubah di programnya?",
        opsi: [
          { t: "401 tidak diulang, langsung dilaporkan", benar: true, kenapa: "Kunci yang salah tetap salah di percobaan kelima. Mengulang hanya menunda kabar buruknya." },
          { t: "Jumlah percobaannya dinaikkan jadi 10", kenapa: "Permintaan yang sama dengan kunci yang sama akan ditolak sebanyak apa pun dicoba." },
          { t: "Jedanya diperpanjang jadi beberapa menit", kenapa: "Menunggu membantu kalau server sibuk atau kuota habis, bukan kalau kuncinya ditolak." },
        ],
      },
      latihan: ["pipe-02-01", "pipe-02-10"],
    },
    {
      title: "Ratusan permintaan ke server yang sama",
      isi: [
        `<p>Tim operasional sekarang minta data sebulan penuh. Itu ratusan permintaan ke satu server. Menulis header dan aturan ulang di setiap panggilan membosankan dan mudah terlewat. <b>Session</b> di requests menyimpan pengaturan bersama untuk banyak permintaan: header, data masuk, dan cookie (catatan kecil yang dikirim server lalu dibawa balik). Sambungan ke server yang sama juga dipakai ulang, sehingga tidak perlu disambung dari awal setiap kali.</p>
<p>Pengulangan otomatis bisa dipasang di session lewat <code>Retry</code> dari pustaka urllib3, yang dipakai requests di dalamnya. Tanpa dipasang, requests tidak mengulang permintaan yang gagal.</p>`,
        { lang: "file", filename: "sesi.py", code: `import requests
from requests.adapters import HTTPAdapter
from urllib3.util import Retry

aturan = Retry(total=3, backoff_factor=1, status_forcelist=[429, 500, 502, 503, 504])

with requests.Session() as s:
    s.headers.update({"Accept": "application/vnd.github+json", "User-Agent": "latihan-dojo"})
    s.mount("https://", HTTPAdapter(max_retries=aturan))
    for alamat in ["https://api.github.com/rate_limit", "https://api.github.com/repos/python/cpython"]:
        r = s.get(alamat, timeout=30)
        r.raise_for_status()
        print(r.status_code, r.headers["x-ratelimit-remaining"], r.request.headers["User-Agent"])`, note: "<code>total=3</code> paling banyak tiga pengulangan, <code>backoff_factor</code> mengatur jeda yang berlipat dua, <code>status_forcelist</code> kode yang diulang. <code>mount</code> memasang aturan untuk alamat berawalan <code>https://</code>. Keluar dari blok <code>with</code> menutup session." },
        { lang: "shell", code: `py sesi.py`, keluaran: `200 26 latihan-dojo
200 25 latihan-dojo`, note: "Header <code>User-Agent</code> yang diatur sekali ikut di kedua permintaan. Sisa kuota di laptopmu berbeda." },
        `<aside class="jebak"><p>Secara bawaan <code>Retry</code> tidak mengulang POST (hanya metode yang aman diulang seperti GET, PUT, dan DELETE). Ia juga mengikuti <code>Retry-After</code> untuk kode 413, 429, dan 503. Jangan menambahkan POST ke daftar yang diulang tanpa memastikan server aman menerimanya dua kali.</p></aside>`,
      ],
      cek: {
        q: "Kamu memasang <code>Retry</code> pada session, tetapi POST yang dibalas 503 tidak pernah diulang. Kenapa?",
        opsi: [
          { t: "POST tidak ada di daftar metode yang diulang", benar: true, kenapa: "Bawaannya hanya metode yang aman diulang. POST harus ditambahkan dengan sengaja lewat <code>allowed_methods</code>." },
          { t: "Session hanya bisa dipakai untuk GET", kenapa: "Session bisa mengirim metode apa pun." },
          { t: "Kode 503 tidak boleh diulang sama sekali", kenapa: "503 lazimnya diulang sesudah menunggu." },
        ],
      },
      latihan: ["pipe-02-24"],
    },
    {
      title: "Berapa kali sejam kamu boleh bertanya?",
      isi: [
        `<p>Sore itu kamu menjalankan <code>tag_cpython.py</code> berulang-ulang, lalu tiba-tiba semua permintaan ditolak. Tidak ada yang rusak. Hampir semua API membatasi jumlah permintaan dalam waktu tertentu, dan batas ini disebut <b>rate limit</b>.</p>
<p>Di GitHub aturannya begini:</p>
<ul><li>Tanpa login, 60 permintaan per jam, dihitung per alamat IP (alamat komputermu di internet). Di kantor, banyak orang sering berbagi satu alamat, jadi kuotanya terbagi.</li>
<li>Dengan <i>personal access token</i> (kode akses pribadi), 5.000 per jam.</li>
<li>Header <code>x-ratelimit-limit</code> (batas), <code>x-ratelimit-remaining</code> (sisa), <code>x-ratelimit-used</code> (terpakai), dan <code>x-ratelimit-reset</code> (kapan kuota pulih) memberi tahu posisimu.</li></ul>
<p>Waktu pulih ditulis sebagai jumlah detik sejak 1 Januari 1970 UTC (waktu standar dunia, 7 jam di belakang WIB). Ubah menjadi tanggal dengan <code>dt.datetime.fromtimestamp</code>. Argumen <code>dt.UTC</code> membuat hasilnya UTC; tanpanya, yang keluar waktu lokal laptopmu.</p>`,
        { lang: "py", siap: "variabel <code>respons</code>, jawaban <code>/rate_limit</code> dari GitHub", setup: RATE_LIMIT_GITHUB, code: `import datetime as dt
import json

core = json.loads(respons)["resources"]["core"]
print("batas", core["limit"], "sisa", core["remaining"], "terpakai", core["used"])
print("pulih pada", dt.datetime.fromtimestamp(core["reset"], dt.UTC))`, note: "<code>respons</code> adalah body asli dari <code>/rate_limit</code> yang kamu lihat tadi. Sisa 58 dari 60, dan kuotanya pulih pukul 20:06:25 UTC pada 26 November 2026. Memanggil <code>/rate_limit</code> sendiri tidak mengurangi kuota." },
        `<h3>Kalau sudah terlanjur dibatasi</h3>
<p>GitHub membalas 403 atau 429. Urutan yang dianjurkan:</p>
<ul><li>Ada <code>retry-after</code>: jangan mengulang sebelum sekian detik itu lewat.</li>
<li>Sisa kuota 0: tunggu sampai waktu di <code>x-ratelimit-reset</code>.</li>
<li>Tidak ada keterangan: tunggu minimal satu menit, lalu perpanjang jedanya kalau masih gagal.</li></ul>
<p>Terus mengirim saat dibatasi bisa membuat programmu diblokir. Di standar HTTP, <code>Retry-After</code> boleh berisi jumlah detik (<code>Retry-After: 30</code>) atau tanggal dan jam, dan juga dipakai pada respons 503.</p>
<p>Cara paling murah menghemat kuota adalah meminta halaman besar. Untuk 150 produk, <code>per_page=100</code> butuh 2 permintaan, sedangkan <code>per_page=1</code> butuh 150, jauh melewati 60.</p>`,
      ],
      cek: {
        q: "Respons berisi <code>403</code>, sisa kuota 0, tanpa <code>retry-after</code>. Kapan sebaiknya programmu mencoba lagi?",
        opsi: [
          { t: "Sesudah waktu di x-ratelimit-reset", benar: true, kenapa: "Header itu menyebut kapan kuota pulih. Sebelum waktu itu, setiap permintaan akan ditolak lagi." },
          { t: "Segera, karena 403 bukan 429", kenapa: "GitHub memakai 403 maupun 429 untuk batas permintaan, jadi lihat sisa kuotanya." },
          { t: "Tidak usah, 403 itu soal hak akses", kenapa: "Biasanya begitu, tetapi sisa kuota 0 menunjukkan ini batas permintaan." },
        ],
      },
      latihan: ["pipe-02-02", "pipe-02-05"],
    },
    {
      title: "Siap dijadwalkan tiap pagi?",
      isi: [
        `<p>Programmu sudah mengambil 17 pesanan. Data engineer senior bertanya dua hal: "Kalau minggu depan hitunganmu ternyata salah, dari mana kamu mengulang? Dan kuncinya kamu taruh di mana?"</p>
<h3>Simpan aslinya dulu</h3>
<p>Tulis body setiap respons <b>persis seperti yang dikirim</b> ke berkas, sebelum diubah. Tempat ini sering disebut lapisan <i>raw</i> atau <i>landing</i> (tempat data mendarat). Kalau aturan pengolahanmu salah, cukup olah ulang berkasnya tanpa memakai kuota lagi. Susunan foldernya biasanya <code>raw/&lt;nama data&gt;/&lt;tanggal&gt;/</code>, misalnya <code>raw/products/2025-10-31/page_1.json</code>. Data di sumber bisa berubah, dan berkas mentah menjadi bukti apa yang dikirim waktu itu.</p>`,
        { lang: "py", siap: "API tiruan, dipanggil lewat <code>ambil(url)</code>", setup: API_TIRUAN, code: `import json
from pathlib import Path

folder = Path("/kerja/raw/orders/2025-10-31")
folder.mkdir(parents=True, exist_ok=True)
cursor = None
for halaman in range(1, 21):
    url = "https://api.tokokita.example/v1/orders?date=2025-10-31&limit=5"
    if cursor is not None:
        url = url + "&cursor=" + cursor
    teks = ambil(url)
    with open(folder / f"page_{halaman}.json", "w", encoding="utf-8") as f:
        f.write(teks)
    cursor = json.loads(teks)["next_cursor"]
    if cursor is None:
        break

jumlah = {}
for p in sorted(folder.glob("page_*.json")):
    with open(p, encoding="utf-8") as f:
        for o in json.load(f)["data"]:
            jumlah[o["status"]] = jumlah.get(o["status"], 0) + 1
print([p.name for p in sorted(folder.glob("*.json"))])
print(jumlah)`, note: "Empat berkas, lalu hitungan status dibaca dari berkas, bukan dari API: 3 cancelled, 11 processing, 3 shipped, total 17. Nama berkas memakai tanggal dan nomor halaman, jadi menjalankan ulang tanggal yang sama menimpa berkas bernama sama. Hati-hati kalau hasil ulangnya lebih sedikit, misalnya tiga halaman: <code>page_4.json</code> yang lama tertinggal dan ikut terhitung. Cara yang lebih aman, simpan setiap pengambilan di folder sendiri yang bernama jam pengambilannya, lalu olah folder yang terakhir saja. Bukti lama pun tidak tertimpa." },
        `<p>Di Microsoft Fabric, berkas mentah seperti ini masuk folder <b>Files</b> di lakehouse, sedangkan tabel Delta ada di <b>Tables</b>. Pipeline Fabric punya kegiatan bernama <i>Copy</i> yang menyalin data dari satu sumber ke tujuan. Kalau sumbernya API, pakai <i>konektor REST</i>: ia mengerti paginasi dan bisa menyalin respons JSON apa adanya.</p>
<h3>Kuncinya jangan di kode</h3>
<p>Banyak API meminta bukti siapa pemanggilnya, berupa <b>API key</b> atau token, biasanya di header <code>Authorization: Bearer &lt;token&gt;</code>. Perlakukan seperti password. Baca dari variabel lingkungan dengan <code>os.environ["NAMA"]</code>, yang berhenti dengan KeyError kalau belum diatur, dan jangan mencetak isinya. Fungsi <code>ambil</code> di halaman ini menerima header lewat parameter kedua, <code>headers</code>:</p>`,
        { lang: "py", siap: "API tiruan yang meminta kunci, dan variabel lingkungan <code>TOKOKITA_API_KEY</code>", setup: API_TIRUAN + `\nKUNCI_API = "tk-uji-5c1d"\nimport os\nos.environ["TOKOKITA_API_KEY"] = "tk-uji-5c1d"`, code: `import json
import os
import urllib.error

kunci = os.environ["TOKOKITA_API_KEY"]
url = "https://api.tokokita.example/v1/orders?date=2025-10-31&limit=5"

try:
    ambil(url)
except urllib.error.HTTPError as err:
    print("tanpa kunci:", err.code, err.reason)

teks = ambil(url, headers={"Authorization": "Bearer " + kunci})
print("dengan kunci:", len(json.loads(teks)["data"]), "pesanan")`, note: "Di contoh ini API tiruan mewajibkan kunci, dan variabelnya sudah disiapkan. Tanpa header, balasannya 401. Kuncinya sendiri tidak pernah tercetak." },
        { lang: "shell", code: `$env:GITHUB_TOKEN = "tempel-token-latihanmu-di-sini"
py cek_kuota_token.py`, note: "Variabel hanya berlaku di jendela PowerShell itu. <code>cek_kuota_token.py</code> adalah salinan <code>cek_kuota.py</code> ditambah <code>import os</code> dan <code>\"Authorization\": \"Bearer \" + os.environ[\"GITHUB_TOKEN\"]</code> di dict headers. Kalau tokennya benar, batasnya menjadi 5000. Di bash: <code>export GITHUB_TOKEN=...</code>." },
        `<aside class="kerja"><p>Jangan pernah commit token, termasuk ke repo privat. Di GitHub, pilih token <i>fine-grained</i> (haknya bisa diatur rinci) dengan hak sesedikit mungkin dan masa berlaku pendek. Kalau bocor: buat yang baru, ganti di semua tempat pemakainya, lalu hapus yang lama.</p></aside>`,
      ],
      cek: {
        q: "Token terlanjur ikut ter-commit ke repo privat tim. Apa tindakan yang benar?",
        opsi: [
          { t: "Ganti token, lalu hapus token lama", benar: true, kenapa: "Token sudah ada di riwayat Git. Hanya token yang sudah dihapus yang tidak bisa dipakai lagi." },
          { t: "Hapus barisnya, lalu commit lagi", kenapa: "Commit lama tetap menyimpan token itu dan bisa dibuka siapa pun yang punya akses." },
          { t: "Biarkan saja, repo itu privat", kenapa: "Semua orang dengan akses repo, dan setiap salinannya, ikut memegang token." },
        ],
      },
      latihan: ["pipe-02-11", "pipe-02-17", "pipe-02-12"],
    },
  ],
  perintah: [
    { kelompok: "Alamat", bentuk: "import urllib.parse\nurllib.parse.urlencode(dict)\nurllib.parse.urlparse(url)\nurllib.parse.parse_qs(teks)", arti: "Menyusun dan memecah query string. Jangan menyambung teks sendiri." },
    { kelompok: "Permintaan dengan urllib", bentuk: "import urllib.request\nurllib.request.Request(url, headers={...})\nurllib.request.Request(url, data=bytes, headers={...})\nurllib.request.urlopen(permintaan, timeout=30)", arti: "Request dengan data menjadi POST. urlopen melempar error untuk 4xx dan 5xx." },
    { bentuk: "respons.status\nrespons.headers[nama]\nrespons.read()\nbytes.decode(\"utf-8\")", arti: "Membaca kode status, header, dan isi respons (bytes).", lain: true },
    { bentuk: "except urllib.error.HTTPError as err:\nexcept urllib.error.URLError as err:", arti: "HTTPError lebih dulu, karena ia termasuk URLError. Tambahkan TimeoutError untuk server yang terlalu lama menjawab.", lain: true },
    { kelompok: "requests", bentuk: "import requests\nrequests.get(url, params={...}, headers={...}, timeout=30)\nrequests.post(url, json=data, timeout=30)", arti: "Selalu isi timeout. json= mengirim JSON." },
    { bentuk: "r.status_code\nr.raise_for_status()\nr.json()\nr.text\nr.headers[nama]\nr.links", arti: "Tanpa raise_for_status, 4xx dan 5xx tidak menghentikan program.", lain: true },
    { bentuk: "with requests.Session() as s:\n    s.headers.update({...})\n    s.mount(\"https://\", HTTPAdapter(max_retries=Retry(total=3, backoff_factor=1, status_forcelist=[...])))\n    s.get(url, timeout=30)", arti: "Pengaturan dan pengulangan bersama untuk banyak permintaan. POST tidak diulang secara bawaan.", lain: true },
    { kelompok: "Terminal", bentuk: "curl.exe -s -i -H \"Nama: nilai\" URL\ncurl.exe -f --max-time 30 --retry 3 -o berkas -L URL\ncurl.exe --json \"@data.json\" URL\ncurl.exe -u nama -X DELETE URL", arti: "Mencoba endpoint tanpa menulis kode. Di PowerShell 5.1 tulis curl.exe, karena curl adalah nama lain Invoke-WebRequest.", lain: true },
    { bentuk: "$env:NAMA = \"nilai\"\nexport NAMA=nilai", arti: "Mengisi variabel lingkungan di PowerShell dan di bash.", lain: true },
    { bentuk: "py -m pip install requests\npy -m pip show requests", arti: "Memasang pustaka dan melihat versinya.", lain: true },
    { kelompok: "Kunci dan penyimpanan", bentuk: "os.environ[\"NAMA\"]\nheaders={\"Authorization\": \"Bearer \" + token}", arti: "Token dibaca dari variabel lingkungan dan dikirim di header. Jangan dicetak atau di-commit.", lain: true },
    { bentuk: "open(path, \"w\", encoding=\"utf-8\").write(teks)\nfolder.glob(\"page_*.json\")", arti: "Menyimpan respons mentah per halaman, lalu membacanya kembali.", lain: true },
    { bentuk: "dt.datetime.fromtimestamp(detik, dt.UTC)\ntime.sleep(detik)", arti: "Mengubah waktu pulih menjadi tanggal, dan menunggu sebelum mengulang.", lain: true },
  ],
  tsql: [],
  summary: [
    "API web menerima permintaan HTTP (metode, URL, header) dan membalas dengan kode status, header, dan body, biasanya JSON. GET mengambil data tanpa mengubah apa pun.",
    "Susun query string dengan <code>urllib.parse.urlencode</code>, jangan menyambung teks sendiri.",
    "<code>urllib.request.urlopen(Request(url, headers=...), timeout=...)</code> melempar HTTPError untuk 4xx/5xx, URLError untuk masalah jaringan, dan TimeoutError kalau server terlalu lama menjawab. requests butuh <code>raise_for_status()</code> dan <code>timeout</code>.",
    "Paginasi: nomor halaman, offset, atau cursor. Selalu tentukan syarat berhenti dan batas halaman maksimum. Offset bisa menggandakan atau melewatkan baris kalau data berubah.",
    "Ulangi hanya 429, 5xx, dan jaringan putus, dengan jeda yang dikali dua, batas percobaan, dan <code>Retry-After</code> kalau ada. 4xx lain langsung dilaporkan.",
    "Simpan body respons apa adanya ke lapisan raw sebelum diubah, dengan nama berkas yang tetap supaya pipeline idempoten.",
    "API key dibaca dari variabel lingkungan dan dikirim di header Authorization; tidak ditulis di kode, tidak dicetak, tidak di-commit.",
    "POST mengirim data dan tidak aman diulang begitu saja; GET, PUT, dan DELETE aman diulang.",
    "<code>curl.exe -i</code> untuk mencoba endpoint, <code>-f</code> supaya kode 4xx/5xx membuatnya gagal. Dokumen OpenAPI menjelaskan alamat, parameter, dan jawaban.",
    "Session requests menyimpan pengaturan bersama; pengulangan otomatis dipasang lewat <code>Retry</code> dan tidak mencakup POST secara bawaan.",
  ],
  drills,
};
