// Bagian 5, bab 2: Mengambil data dari API (tiket L02, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta alat dicek ke situs resmi dengan WebFetch (Context7 tidak dipakai, kuota habis; disetujui pemilik kursus 27 Nov 2026):
// docs.python.org/3.14 (urllib.request, urllib.parse, urllib.error, json, datetime, time), requests.readthedocs.io,
// developer.mozilla.org (HTTP, status, Retry-After), docs.github.com (REST API, rate limit, paginasi), learn.microsoft.com (Fabric).
// Catatan sumber: docs/riset/2026-11-27-sumber-pipe-02.md. Angka TokoKita dihitung dengan tools/query.mjs dan Pyodide.

// API tiruan untuk latihan di browser (Python di browser tidak bisa mengakses internet).
// Disisipkan lewat `setup`, jadi tidak dihitung sebagai kode pengguna.
import { drills, API_TIRUAN, RATE_LIMIT_GITHUB } from "./soal/pipe-02.js";

export default {
  id: "pipe-02",
  part: "pipeline",
  title: "Mengambil data dari API",
  minutes: 75,
  goals: [
    "Menjelaskan apa itu API, permintaan dan respons HTTP, metode GET, header, kode status, dan body JSON.",
    "Menyusun URL dengan query string memakai <code>urllib.parse</code>, lalu memanggil API dengan <code>urllib.request</code> dan pustaka <code>requests</code>.",
    "Mengambil semua data dari API berhalaman dengan tiga cara paginasi: nomor halaman, offset, dan cursor.",
    "Mengulang permintaan yang gagal sementara dengan jeda yang bertambah (backoff), dan menghormati batas permintaan (kode 429 dan header <code>Retry-After</code>).",
    "Menyimpan respons mentah apa adanya sebelum diubah, supaya data bisa diolah ulang tanpa memanggil API lagi.",
    "Membaca API key dari variabel lingkungan, bukan menulisnya di kode.",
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
  ],
  introduces: ["py:import urllib", "py:import requests"],
  sections: [
    {
      title: "API, permintaan, dan respons HTTP",
      html: `<p>Banyak data hanya tersedia lewat <b>API</b> (<i>Application Programming Interface</i>): aturan yang membuat sebuah program bisa dipakai oleh program lain, bukan oleh manusia lewat layar. Contohnya data kurs dari bank, status pengiriman dari kurir, atau pesanan dari marketplace. Di bab ini, API berarti API web: programmu mengirim pesan ke sebuah alamat di internet, lalu menerima data, biasanya dalam bentuk JSON.</p>
<p>Pesan itu mengikuti <b>HTTP</b> (<i>Hypertext Transfer Protocol</i>), aturan pertukaran pesan di web. Pengirim disebut <i>klien</i> (programmu), penerima disebut <i>server</i>. Klien mengirim <b>permintaan</b> (<i>request</i>), server membalas dengan <b>respons</b> (<i>response</i>). Menurut MDN (dokumentasi web dari Mozilla), permintaan berisi:</p>
<ul><li><b>Metode</b>: jenis tindakan. <code>GET</code> meminta data dan tidak mengubah apa pun di server. <code>POST</code> mengirim data, misalnya membuat pesanan baru.</li>
<li><b>Alamat</b> yang diminta (bagian berikutnya membahasnya).</li>
<li><b><i>Header</i></b>: baris tambahan berbentuk <code>Nama: nilai</code>, misalnya <code>Accept: application/json</code> (klien meminta jawaban JSON).</li>
<li><b><i>Body</i></b> (isi), hanya untuk metode seperti POST.</li></ul>
<p>Respons berisi <b>kode status</b> (angka tiga digit yang menyatakan hasilnya), header, dan body berisi data. Setiap permintaan berdiri sendiri: server tidak mengingat permintaanmu sebelumnya, jadi setiap permintaan harus membawa semua yang dibutuhkan, termasuk kunci akses.</p>
<p>Contoh pertukaran dengan API publik GitHub, diambil 26 November 2026 dan dipendekkan:</p>
<pre>GET /rate_limit HTTP/1.1
Host: api.github.com
User-Agent: latihan-dojo
Accept: application/vnd.github+json

HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 58

{"resources":{"core":{"limit":60,"remaining":58,"reset":1795723585,"used":2}, ...}}</pre>
<p>Satu alamat di API yang melayani satu jenis data disebut <b><i>endpoint</i></b>, misalnya <code>/rate_limit</code> di atas.</p>`,
      examples: [],
    },
    {
      title: "URL dan query string",
      html: `<p>Alamat permintaan ditulis sebagai URL. Ambil contoh <code>https://api.github.com/repos/python/cpython/tags?per_page=10&amp;page=2</code>:</p>
<ul><li><code>https</code> adalah <i>scheme</i>: aturan yang dipakai. <code>https</code> adalah HTTP yang dienkripsi (isinya diacak sehingga tidak bisa dibaca pihak lain di perjalanan).</li>
<li><code>api.github.com</code> adalah nama server (<i>host</i>).</li>
<li><code>/repos/python/cpython/tags</code> adalah <i>path</i>: data mana yang diminta di server itu.</li>
<li>Sesudah tanda <code>?</code> ada <b><i>query string</i></b>: pasangan <code>kunci=nilai</code> yang dipisah <code>&amp;</code>. Di sinilah pilihan seperti nomor halaman ditulis.</li></ul>
<p>Spasi, <code>&amp;</code>, dan beberapa tanda lain tidak boleh ditulis apa adanya di query string, karena akan dibaca sebagai bagian aturan URL. Tanda itu harus diubah menjadi kode berawalan <code>%</code> (<i>percent-encoding</i>). Jangan menyusunnya sendiri dengan menyambung teks. Modul bawaan <code>urllib.parse</code> (muat dengan <code>import urllib.parse</code>) menyediakan:</p>
<ul><li><code>urllib.parse.urlencode(dict)</code>: dict menjadi query string. Menurut dokumentasi Python, spasi menjadi <code>+</code> dan <code>/</code> menjadi <code>%2F</code>.</li>
<li><code>urllib.parse.urlparse(url)</code>: memecah URL menjadi bagian-bagiannya (<code>.scheme</code>, <code>.netloc</code> untuk host, <code>.path</code>, <code>.query</code>).</li>
<li><code>urllib.parse.parse_qs(teks)</code>: query string menjadi dict. Nilainya selalu list, karena satu kunci boleh muncul lebih dari sekali.</li></ul>`,
      examples: [{ lang: "py", code: `import urllib.parse

pilihan = {"q": "sapu lantai & pel", "page": 2, "per_page": 50}
print(urllib.parse.urlencode(pilihan))

url = "https://api.tokokita.example/v1/products/search?" + urllib.parse.urlencode(pilihan)
bagian = urllib.parse.urlparse(url)
print(bagian.scheme, bagian.netloc, bagian.path)
print(urllib.parse.parse_qs(bagian.query))`, note: "Spasi menjadi <code>+</code> dan <code>&amp;</code> di dalam nilai menjadi <code>%26</code>, sehingga server tidak salah mengira ada kunci baru. <code>parse_qs</code> mengembalikan teks aslinya, dan setiap nilai berupa list berisi teks (angka 2 kembali sebagai <code>'2'</code>). Alamat <code>api.tokokita.example</code> adalah alamat buatan untuk latihan." }],
    },
    {
      title: "Kode status dan header respons",
      html: `<p>MDN membagi <b>kode status</b> menjadi lima kelompok: 1xx informasi, 2xx berhasil, 3xx pengalihan ke alamat lain, 4xx kesalahan di pihak klien, dan 5xx kesalahan di pihak server. Yang paling sering ditemui:</p>
<div class="tw"><table class="t"><tr><th>Kode</th><th>Arti (MDN)</th><th>Diulang?</th></tr>
<tr><td>200 OK</td><td>permintaan berhasil</td><td>tidak perlu</td></tr>
<tr><td>400 Bad Request</td><td>permintaan dianggap salah, misalnya pilihan yang tidak dikenal</td><td>tidak; perbaiki permintaannya</td></tr>
<tr><td>401 Unauthorized</td><td>belum terbukti siapa pemanggilnya (kunci tidak ada atau salah)</td><td>tidak; perbaiki kuncinya</td></tr>
<tr><td>403 Forbidden</td><td>tidak punya hak akses</td><td>tidak, kecuali API menyatakan itu batas permintaan</td></tr>
<tr><td>404 Not Found</td><td>data yang diminta tidak ditemukan</td><td>tidak</td></tr>
<tr><td>429 Too Many Requests</td><td>terlalu banyak permintaan dalam waktu tertentu</td><td>ya, sesudah menunggu</td></tr>
<tr><td>500, 502, 503, 504</td><td>server gagal, sedang tidak siap, atau perantaranya tidak mendapat jawaban</td><td>ya, sesudah menunggu</td></tr></table></div>
<p>Aturan umumnya: 4xx berarti permintaanmu yang salah, jadi mengulangnya akan gagal lagi, kecuali 429. 5xx dan jaringan putus sering bersifat sementara.</p>
<p>Header respons membawa keterangan penting. <code>Content-Type</code> menyatakan jenis isi body. API GitHub juga mengirim sisa kuota di <code>X-RateLimit-Remaining</code>. Nama header tidak membedakan huruf besar dan kecil, jadi <code>x-ratelimit-remaining</code> sama dengan <code>X-RateLimit-Remaining</code>.</p>`,
      examples: [],
    },
    {
      title: "Memanggil API dengan urllib.request",
      html: `<p>Modul bawaan <code>urllib.request</code> mengirim permintaan HTTP tanpa memasang apa pun:</p>
<ul><li><code>urllib.request.Request(url, headers={...})</code> menyiapkan permintaan. Menurut dokumentasi Python, metodenya GET kalau tidak ada data yang dikirim.</li>
<li><code>urllib.request.urlopen(permintaan, timeout=30)</code> mengirimnya dan mengembalikan respons yang bisa dipakai dengan <code>with</code>. Respons punya <code>.status</code> (kode status), <code>.headers</code>, dan <code>.read()</code>. <i>Timeout</i> adalah batas waktu menunggu dalam detik; kalau tidak diisi, dipakai pengaturan bawaan global Python.</li>
<li><code>.read()</code> mengembalikan <b>bytes</b> (deretan byte), bukan teks. Menurut dokumentasi Python, <code>json.loads</code> menerima bytes asalkan encoding-nya UTF-8, UTF-16, atau UTF-32. Untuk mendapatkan teks, pakai <code>.decode("utf-8")</code>, kebalikan dari <code>.encode()</code>.</li></ul>
<p>Kalau server membalas dengan kode 4xx atau 5xx, <code>urlopen</code> tidak mengembalikan respons, melainkan melempar <code>urllib.error.HTTPError</code>. Exception ini punya <code>.code</code> (kode status), <code>.reason</code> (teks alasannya), dan <code>.headers</code>. Masalah jaringan, misalnya server tidak bisa dihubungi, melempar <code>urllib.error.URLError</code>. Karena HTTPError adalah turunan URLError, tulis <code>except urllib.error.HTTPError</code> lebih dulu.</p>
<p>Python di Dojo berjalan di browser dan <b>tidak bisa mengakses internet</b>, jadi contoh di bawah hanya menyiapkan permintaan tanpa mengirimnya. Pemanggilan sungguhan dijalankan di laptop dengan berkas <code>cek_repo.py</code>. Dokumentasi GitHub mewajibkan header <code>User-Agent</code> (nama program pemanggil); permintaan tanpa header itu ditolak. urllib sudah menambahkannya sendiri, tetapi nama yang menjelaskan programmu lebih baik. GitHub juga menyarankan <code>Accept: application/vnd.github+json</code>.</p>`,
      examples: [
        { lang: "py", code: `import json
import urllib.request

permintaan = urllib.request.Request(
    "https://api.github.com/repos/python/cpython",
    headers={"Accept": "application/vnd.github+json", "User-Agent": "latihan-dojo"},
)
print(permintaan.get_method(), permintaan.full_url)
print(permintaan.header_items())

body = b'{"full_name": "python/cpython", "default_branch": "main"}'
data = json.loads(body)
print(type(body), data["default_branch"])
print(body.decode("utf-8"))`, note: "<code>get_method()</code> menunjukkan GET karena tidak ada data yang dikirim. Request menyimpan nama header sebagai <code>User-agent</code>; karena nama header tidak membedakan huruf besar dan kecil, server tetap mengenalinya. <code>b'...'</code> adalah cara menulis bytes langsung di kode; bentuk inilah yang dikembalikan <code>.read()</code>. Kolom <code>full_name</code> dan <code>default_branch</code> ada di respons asli endpoint ini." },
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
except urllib.error.URLError as err:
    print("jaringan bermasalah:", err.reason)
else:
    print(data["full_name"], data["default_branch"], data["stargazers_count"])`, note: "Simpan di folder latihanmu. Blok <code>else</code> hanya berjalan kalau tidak ada error, jadi <code>data</code> pasti sudah terisi." },
        { lang: "shell", code: `py cek_repo.py`, note: "Keluarannya, misalnya: <code>status: 200</code>, <code>sisa kuota: 46</code>, lalu <code>python/cpython main 78473</code>. Jumlah bintang dan sisa kuota di laptopmu pasti berbeda." },
      ],
    },
    {
      title: "Pustaka requests di laptop",
      html: `<p><b>requests</b> adalah pustaka pihak ketiga untuk HTTP. Dokumentasi Python sendiri menyarankannya untuk antarmuka HTTP yang lebih nyaman. Pasang dengan <code>py -m pip install requests</code>. Pustaka ini tidak tersedia di Dojo.</p>
<ul><li><code>requests.get(url, params={...}, headers={...}, timeout=30)</code>. <code>params</code> diubah menjadi query string, seperti <code>urlencode</code>. Kunci yang nilainya None tidak ikut dikirim.</li>
<li><code>r.status_code</code> adalah kode status. Berbeda dengan urllib, respons 4xx/5xx <b>tidak</b> otomatis menjadi exception. Panggil <code>r.raise_for_status()</code>, yang melempar <code>requests.exceptions.HTTPError</code> untuk 4xx dan 5xx.</li>
<li><code>r.json()</code> mengubah body JSON menjadi dict atau list. Dokumentasi requests mengingatkan: berhasilnya <code>r.json()</code> tidak berarti permintaannya berhasil, karena server bisa mengirim JSON berisi pesan error bersama kode 500.</li>
<li><code>r.headers</code> seperti dict yang tidak membedakan huruf besar dan kecil. <code>r.text</code> adalah body sebagai teks.</li>
<li><b>Selalu isi <code>timeout</code>.</b> Menurut dokumentasi requests, tanpa timeout permintaan tidak pernah berhenti menunggu, dan hampir semua kode produksi seharusnya memakainya.</li></ul>
<p>Endpoint <code>GET /rate_limit</code> GitHub menampilkan sisa kuotamu, dan menurut dokumentasi GitHub memanggilnya tidak mengurangi kuota.</p>`,
      examples: [
        { lang: "shell", code: `py -m pip install requests
py -m pip show requests`, note: "<code>pip show</code> menampilkan nama dan versi paket yang terpasang, misalnya <code>Version: 2.34.2</code>." },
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
print("header sisa:", r.headers["x-ratelimit-remaining"])`, note: "Jalankan dengan <code>py cek_kuota.py</code>. Tanpa token, batasnya 60. Nama header ditulis huruf kecil tetapi tetap ditemukan." },
      ],
    },
    {
      title: "API tiruan untuk latihan di Dojo",
      html: `<p>Karena Python di Dojo tidak bisa mengakses internet, latihan memakai <b>API tiruan</b> TokoKita yang sudah disiapkan di belakang layar. Fungsinya <code>ambil(url, headers=None)</code>, dan perilakunya meniru <code>urlopen(...).read().decode("utf-8")</code>:</p>
<ul><li>Kalau berhasil, <code>ambil</code> mengembalikan body sebagai teks JSON.</li>
<li>Kalau gagal, <code>ambil</code> melempar <code>urllib.error.HTTPError</code> asli (dengan <code>.code</code> dan <code>.headers</code>) atau <code>urllib.error.URLError</code> untuk jaringan putus.</li></ul>
<p>Endpoint-nya di host <code>api.tokokita.example</code>:</p>
<ul><li><code>/v1/products?page=1&amp;per_page=20</code>: produk dari <code>app.products</code>, urut <code>product_id</code>, dengan kunci <code>data</code>, <code>page</code>, <code>per_page</code>, <code>total</code>, <code>total_pages</code>. <code>per_page</code> lebih dari 100 dibalas 400.</li>
<li><code>/v1/products?offset=0&amp;limit=20</code>: data yang sama dengan cara offset, dengan kunci <code>data</code>, <code>offset</code>, <code>limit</code>, <code>total</code>.</li>
<li><code>/v1/orders?date=2025-10-31&amp;limit=5&amp;cursor=...</code>: pesanan pada satu tanggal dari <code>app.orders</code>, urut <code>order_id</code>, dengan kunci <code>data</code> dan <code>next_cursor</code>.</li>
<li>Alamat lain dibalas 404.</li></ul>
<p>Di beberapa soal, API tiruan sengaja dibuat gagal lebih dulu, dan prompt soalnya menyebut kegagalannya.</p>`,
      examples: [{ lang: "py", setup: API_TIRUAN, code: `import json
import urllib.error

teks = ambil("https://api.tokokita.example/v1/products?page=1&per_page=2")
print(teks)
data = json.loads(teks)
print(data["total"], data["total_pages"], data["data"][0]["product_name"])

try:
    ambil("https://api.tokokita.example/v1/customers")
except urllib.error.HTTPError as err:
    print("gagal:", err.code, err.reason, err.headers["Content-Type"])`, note: "Halaman 1 berisi 2 produk dari total 150, sama dengan <code>select count(*) from app.products</code>, sehingga ada 75 halaman. Produk pertama, Earphone Bluetooth Satria Biru, adalah <code>product_id</code> 1. Endpoint <code>/v1/customers</code> tidak ada, jadi dibalas 404." }],
    },
    {
      title: "Paginasi: nomor halaman, offset, dan cursor",
      html: `<p>API jarang mengirim ribuan baris sekaligus. Hasilnya dibagi menjadi halaman, dan pemanggil meminta halaman demi halaman. Cara ini disebut <b>paginasi</b>. Ada tiga bentuk yang umum:</p>
<ul><li><b>Nomor halaman</b>: <code>page=1</code>, <code>page=2</code>, dan seterusnya, dengan ukuran <code>per_page</code>. Berhenti kalau halaman kosong atau nomor halaman melewati <code>total_pages</code>.</li>
<li><b>Offset</b>: <code>offset</code> adalah jumlah baris yang dilewati, <code>limit</code> adalah jumlah baris per permintaan. Offset naik sebesar limit setiap putaran. Berhenti kalau offset sudah mencapai <code>total</code>.</li>
<li><b>Cursor</b>: setiap respons membawa penanda posisi, misalnya <code>next_cursor</code>. Kirim penanda itu di permintaan berikutnya, dan berhenti kalau penandanya kosong (<code>null</code>). Isi cursor tidak perlu dipahami; cukup dikirim balik.</li></ul>
<p>Apa pun bentuknya, beri batas jumlah halaman maksimum. Kalau API salah dan terus mengirim halaman, loop-mu tetap berhenti.</p>
<p>API GitHub memakai nomor halaman (<code>page</code>, <code>per_page</code>; untuk sebagian besar endpoint maksimal 100) dan menaruh alamat halaman berikutnya di header <code>Link</code> dengan tanda <code>rel="next"</code>. Kalau header itu tidak ada, endpoint-nya tidak berhalaman, atau semua hasil muat di satu halaman. requests membaca header itu menjadi dict <code>r.links</code>:</p>
<pre>Link: &lt;https://api.github.com/repositories/81598961/tags?per_page=10&amp;page=2&gt;; rel="next",
      &lt;https://api.github.com/repositories/81598961/tags?per_page=10&amp;page=69&gt;; rel="last"</pre>`,
      examples: [
        { lang: "py", setup: API_TIRUAN, code: `import json

semua = []
halaman = 1
while halaman <= 50:
    data = json.loads(ambil(f"https://api.tokokita.example/v1/products?page={halaman}&per_page=40"))
    semua.extend(data["data"])
    print("halaman", halaman, "isi", len(data["data"]))
    if halaman >= data["total_pages"]:
        break
    halaman = halaman + 1
print("produk:", len(semua), "permintaan:", len(CATATAN))`, note: "Dengan 40 produk per halaman, 150 produk butuh 4 permintaan: 40, 40, 40, 30. <code>while halaman &lt;= 50</code> adalah batas maksimum jaga-jaga. <code>CATATAN</code> adalah daftar URL yang sudah diminta ke API tiruan." },
        { lang: "py", setup: API_TIRUAN, code: `import json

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
print("pesanan:", len(pesanan), pesanan[0]["order_id"], pesanan[-1]["order_id"])`, note: "Ada 17 pesanan pada 31 Oktober 2025 (order_id 111991 sampai 112007), sama dengan <code>select count(*) from app.orders where order_ts::date = date '2025-10-31'</code>. Halaman terakhir berisi 2 pesanan dan <code>next_cursor</code>-nya None, tanda data habis." },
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
print("sisa kuota:", r.headers["x-ratelimit-remaining"])`, note: "Mengikuti alamat <code>rel=\"next\"</code> sampai 3 halaman saja, supaya kuota 60 per jam tidak habis. Alamat dari header Link sudah berisi query string lengkap, jadi <code>params</code> dikosongkan sesudah halaman pertama." },
      ],
    },
    {
      title: "Kenapa offset bisa melewatkan atau menggandakan baris",
      html: `<p>Nomor halaman dan offset menghitung posisi baris saat permintaan diterima. Kalau ada baris baru masuk di depan selama kamu masih mengambil halaman, semua baris bergeser satu posisi. Akibatnya satu baris terambil dua kali. Kalau ada baris yang dihapus, satu baris terlewat. Contoh di bawah menirukannya dengan list: pesanan diurutkan dari yang terbaru, lalu pesanan baru masuk sesudah halaman pertama diambil.</p>
<p>Cursor pada API tiruan menyimpan <code>order_id</code> terakhir yang sudah dikirim, bukan nomor urut, sehingga pergeseran seperti ini tidak memengaruhi halaman berikutnya. Kalau API hanya menyediakan offset, pastikan urutannya tetap (misalnya menurut id) dan periksa id kembar sesudah semua halaman terambil.</p>`,
      examples: [{ lang: "py", code: `pesanan = [112007, 112006, 112005, 112004, 112003, 112002]

def halaman_offset(data, offset, limit):
    return data[offset:offset + limit]

hasil = halaman_offset(pesanan, 0, 3)
pesanan.insert(0, 112008)
hasil = hasil + halaman_offset(pesanan, 3, 3)
print(hasil)
print("kembar:", len(hasil) - len(set(hasil)))`, note: "<code>insert(0, nilai)</code> menaruh nilai di posisi paling depan list. Sesudah pesanan 112008 masuk, offset 3 dimulai dari 112005 lagi, jadi 112005 terambil dua kali. Dua halaman tadinya cukup untuk keenam pesanan, sekarang 112002 belum terambil. Angka 112008 hanya contoh; data TokoKita berhenti di 112007." }],
    },
    {
      title: "Batas permintaan (rate limit)",
      html: `<p>Hampir semua API membatasi jumlah permintaan dalam waktu tertentu. Batas ini disebut <b>rate limit</b>. Fakta dari dokumentasi GitHub:</p>
<ul><li>Tanpa login, batasnya 60 permintaan per jam, dihitung per alamat IP (alamat jaringan komputermu di internet) asal permintaan. Di jaringan kantor, banyak orang berbagi satu alamat IP, jadi kuotanya terbagi.</li>
<li>Dengan <i>personal access token</i> (token akses pribadi), batasnya 5.000 permintaan per jam.</li>
<li>Header <code>x-ratelimit-limit</code> (batas per jam), <code>x-ratelimit-remaining</code> (sisa), <code>x-ratelimit-used</code> (terpakai), dan <code>x-ratelimit-reset</code> (waktu kuota pulih, dalam detik sejak 1 Januari 1970 UTC; UTC adalah waktu standar dunia, 7 jam di belakang WIB).</li>
<li>Kalau batas terlewati, GitHub membalas 403 atau 429. Kalau ada header <code>retry-after</code>, jangan mengulang sebelum sekian detik itu lewat. Kalau sisa kuota 0, tunggu sampai waktu di <code>x-ratelimit-reset</code>. Kalau tidak ada keterangan, tunggu minimal satu menit, dan kalau terus gagal, buat jedanya bertambah secara eksponensial. Terus mengirim permintaan saat dibatasi bisa membuat programmu diblokir.</li></ul>
<p>MDN menjelaskan <code>429 Too Many Requests</code> sebagai tanda klien mengirim terlalu banyak permintaan, dan respons ini boleh membawa header <code>Retry-After</code>. Isinya bisa jumlah detik (<code>Retry-After: 30</code>) atau tanggal dan jam. Header yang sama juga dipakai di respons 503 untuk menyatakan berapa lama layanan diperkirakan tidak tersedia.</p>
<p>Waktu reset bisa dibaca dengan <code>dt.datetime.fromtimestamp(angka, dt.UTC)</code>. Menurut dokumentasi Python, tanpa argumen kedua hasilnya waktu lokal laptopmu; <code>dt.UTC</code> membuatnya waktu UTC.</p>`,
      examples: [{ lang: "py", setup: RATE_LIMIT_GITHUB, code: `import datetime as dt
import json

core = json.loads(respons)["resources"]["core"]
print("batas", core["limit"], "sisa", core["remaining"], "terpakai", core["used"])
print("pulih pada", dt.datetime.fromtimestamp(core["reset"], dt.UTC))`, note: "<code>respons</code> adalah body asli <code>GET https://api.github.com/rate_limit</code> tanpa token yang diambil 26 November 2026 (dipendekkan). Kuota pulih pukul 20:06:25 UTC hari itu." }],
    },
    {
      title: "Retry dengan jeda bertambah (backoff)",
      html: `<p><b>Retry</b> berarti mengulang permintaan yang gagal. Hanya kegagalan sementara yang layak diulang: 429, 5xx, dan jaringan putus atau timeout. Kegagalan 400, 401, 403 biasa, dan 404 tidak akan berubah kalau diulang, jadi langsung dilaporkan.</p>
<p>Jeda antarpercobaan dibuat bertambah, misalnya 1, 2, lalu 4 detik, setiap kali dikali dua. Cara ini disebut <b><i>backoff</i></b> eksponensial. Server yang kewalahan diberi waktu pulih. Tiga aturan lagi:</p>
<ul><li>Kalau ada <code>Retry-After</code>, pakai angkanya sebagai jeda.</li>
<li>Batasi jumlah percobaan. Sesudah percobaan terakhir gagal, lempar error-nya supaya pipeline berhenti dengan jelas, bukan diam-diam kehilangan data.</li>
<li>Ulangi hanya permintaan GET atau permintaan lain yang aman diulang. Menurut MDN, GET bersifat idempoten: mengulangnya tidak mengubah apa pun di server.</li></ul>
<p>Di contoh, fungsi untuk menunggu diberikan sebagai argumen <code>tidur</code>. Di laptop nilainya <code>time.sleep</code>; di latihan diganti fungsi yang hanya mencatat jeda, supaya tidak perlu benar-benar menunggu. API tiruan diatur gagal tiga kali: 503, jaringan putus, lalu 429 dengan <code>Retry-After: 5</code>.</p>
<p>Menurut dokumentasinya, requests tidak mengulang permintaan yang gagal kecuali dipasangi kelas <code>Retry</code> dari pustaka urllib3. Menulis sendiri seperti di bawah membuat aturannya terlihat jelas.</p>`,
      examples: [{ lang: "py", setup: API_TIRUAN + `\nGANGGUAN.extend([503, "putus", (429, 5)])`, code: `import json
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
        except urllib.error.URLError as err:
            if coba == maks_coba:
                raise
            tunggu = jeda
            print(f"coba {coba} gagal: {err.reason}, tunggu {tunggu} detik")
        tidur(tunggu)
        jeda = jeda * 2

jeda_tercatat = []
teks = ambil_dengan_retry("https://api.tokokita.example/v1/products?page=1&per_page=5", tidur=jeda_tercatat.append)
print("berhasil:", len(json.loads(teks)["data"]), "produk; jeda:", jeda_tercatat)

try:
    ambil_dengan_retry("https://api.tokokita.example/v1/customers", tidur=jeda_tercatat.append)
except urllib.error.HTTPError as err:
    print("tidak diulang:", err.code)`, note: "Percobaan 1 gagal 503 (tunggu 1), percobaan 2 jaringan putus (tunggu 2), percobaan 3 kena 429 dan memakai Retry-After 5 alih-alih 4, percobaan 4 berhasil. 404 langsung dilempar tanpa jeda. Kode ini hanya menangani Retry-After berisi detik, bentuk yang dikirim API tiruan." }],
    },
    {
      title: "Simpan respons mentah apa adanya",
      html: `<p>Begitu respons diterima, simpan dulu body-nya <b>persis seperti yang dikirim</b> ke berkas, sebelum diubah apa pun. Lapisan ini sering disebut <i>raw</i> atau <i>landing</i> (tempat data mendarat). Alasannya:</p>
<ul><li>Kalau aturan transformasi salah, kamu cukup mengolah ulang berkas mentah. API tidak perlu dipanggil lagi, dan kuota tidak terbuang.</li>
<li>Data di API bisa berubah atau hilang. Berkas mentah menjadi bukti apa yang dikirim sumber pada waktu itu.</li>
<li>Saat ada angka aneh, respons aslinya bisa dibuka.</li></ul>
<p>Beri nama berkas yang bisa ditebak, misalnya <code>raw/products/2025-10-31/page_1.json</code>: tanggal pengambilan dan nomor halaman. Kalau pipeline dijalankan ulang untuk tanggal yang sama, berkas yang sama ditimpa, bukan ditambah, sehingga pipeline tetap idempoten. Catat juga keterangannya (URL, jumlah baris) di berkas terpisah.</p>
<p>Kaitannya dengan DP-700: menurut dokumentasi Microsoft, lakehouse di Fabric punya dua folder utama, <b>Tables</b> untuk tabel Delta dan <b>Files</b> untuk berkas lain. Konektor REST di aktivitas Copy pipeline Fabric mendukung paginasi, dan bisa menyalin respons JSON apa adanya.</p>`,
      examples: [{ lang: "py", setup: API_TIRUAN, code: `import json
from pathlib import Path

folder = Path("/kerja/raw/products/2025-10-31")
folder.mkdir(parents=True, exist_ok=True)
keterangan = []
halaman = 1
while halaman <= 50:
    url = f"https://api.tokokita.example/v1/products?page={halaman}&per_page=50"
    teks = ambil(url)
    berkas = folder / f"page_{halaman}.json"
    with open(berkas, "w", encoding="utf-8") as f:
        f.write(teks)
    data = json.loads(teks)
    keterangan.append({"url": url, "berkas": berkas.name, "baris": len(data["data"])})
    if halaman >= data["total_pages"]:
        break
    halaman = halaman + 1
with open(folder / "_keterangan.json", "w", encoding="utf-8") as f:
    json.dump(keterangan, f, indent=2)

aktif = 0
for p in sorted(folder.glob("page_*.json")):
    with open(p, encoding="utf-8") as f:
        aktif = aktif + len([x for x in json.load(f)["data"] if x["is_active"]])
print([k["berkas"] for k in keterangan], "aktif:", aktif)`, note: "Teks respons ditulis lebih dulu, baru diubah menjadi dict. Tahap berikutnya (menghitung produk aktif) membaca dari berkas mentah, bukan dari API. Ada 141 produk aktif, sama dengan <code>select count(*) from app.products where is_active</code>." }],
    },
    {
      title: "Rahasia: API key dari variabel lingkungan",
      html: `<p>Banyak API meminta bukti siapa pemanggilnya, berupa <b>API key</b> atau token (kode rahasia). Biasanya dikirim di header <code>Authorization: Bearer &lt;token&gt;</code>; dokumentasi GitHub menerima bentuk <code>Bearer</code> maupun <code>token</code>.</p>
<p>Dokumentasi GitHub menegaskan: jangan pernah menulis token di kode, dan jangan mengirim token yang tidak dienkripsi ke repo mana pun, termasuk repo privat. Perlakukan token seperti password. Seperti di bab Berkas, baca dari variabel lingkungan dengan <code>os.environ</code>. Pakai <code>os.environ["NAMA"]</code> supaya program berhenti dengan KeyError kalau kuncinya belum diatur, dan jangan mencetak isinya.</p>
<p>Untuk GitHub, dokumentasinya menyarankan token <i>fine-grained</i> (hak aksesnya bisa dipilih rinci) dengan hak sesedikit mungkin dan tanggal kedaluwarsa sependek yang kamu perlukan. Kalau token bocor: buat token baru, ganti di semua tempat yang memakainya, lalu hapus token lama.</p>`,
      examples: [
        { lang: "py", setup: API_TIRUAN + `\nKUNCI_API = "tk-uji-5c1d"\nimport os\nos.environ["TOKOKITA_API_KEY"] = "tk-uji-5c1d"`, code: `import json
import os
import urllib.error

kunci = os.environ["TOKOKITA_API_KEY"]
url = "https://api.tokokita.example/v1/products?page=1&per_page=3"

try:
    ambil(url)
except urllib.error.HTTPError as err:
    print("tanpa kunci:", err.code, err.reason)

teks = ambil(url, headers={"Authorization": "Bearer " + kunci})
print("dengan kunci:", len(json.loads(teks)["data"]), "produk")
print("panjang kunci:", len(kunci))`, note: "Di contoh ini API tiruan mewajibkan kunci, dan variabel lingkungan <code>TOKOKITA_API_KEY</code> sudah diatur di belakang layar. Tanpa header Authorization, API membalas 401. Yang dicetak hanya panjang kuncinya." },
        { lang: "shell", code: `$env:GITHUB_TOKEN = "tempel-token-latihanmu-di-sini"
py cek_kuota_token.py`, note: "Variabel hanya berlaku di jendela PowerShell itu. <code>cek_kuota_token.py</code> adalah salinan <code>cek_kuota.py</code> dengan tambahan <code>import os</code> di baris pertama dan <code>\"Authorization\": \"Bearer \" + os.environ[\"GITHUB_TOKEN\"]</code> di dict headers. Kalau tokennya benar, batas di <code>/rate_limit</code> menjadi 5000. Di bash: <code>export GITHUB_TOKEN=...</code>." },
      ],
    },
  ],
  tsql: [],
  summary: [
    "API web menerima permintaan HTTP (metode, URL, header) dan membalas dengan kode status, header, dan body, biasanya JSON. GET mengambil data tanpa mengubah apa pun.",
    "Susun query string dengan <code>urllib.parse.urlencode</code>, jangan menyambung teks sendiri.",
    "<code>urllib.request.urlopen(Request(url, headers=...), timeout=...)</code> melempar HTTPError untuk 4xx/5xx dan URLError untuk masalah jaringan. requests butuh <code>raise_for_status()</code> dan <code>timeout</code>.",
    "Paginasi: nomor halaman, offset, atau cursor. Selalu tentukan syarat berhenti dan batas halaman maksimum. Offset bisa menggandakan atau melewatkan baris kalau data berubah.",
    "Ulangi hanya 429, 5xx, dan jaringan putus, dengan jeda yang dikali dua, batas percobaan, dan <code>Retry-After</code> kalau ada. 4xx lain langsung dilaporkan.",
    "Simpan body respons apa adanya ke lapisan raw sebelum diubah, dengan nama berkas yang tetap supaya pipeline idempoten.",
    "API key dibaca dari variabel lingkungan dan dikirim di header Authorization; tidak ditulis di kode, tidak dicetak, tidak di-commit.",
  ],
  drills,
};
