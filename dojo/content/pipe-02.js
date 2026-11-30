// Bagian 5, bab 2: Mengambil data dari API (tiket L02, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta alat dicek ke situs resmi dengan WebFetch (Context7 tidak dipakai, kuota habis; disetujui pemilik kursus 27 Nov 2026):
// docs.python.org/3.14 (urllib.request, urllib.parse, urllib.error, json, datetime, time), requests.readthedocs.io,
// developer.mozilla.org (HTTP, status, Retry-After), docs.github.com (REST API, rate limit, paginasi), learn.microsoft.com (Fabric).
// Catatan sumber: docs/riset/2026-11-27-sumber-pipe-02.md. Angka TokoKita dihitung dengan tools/query.mjs dan Pyodide.

// API tiruan untuk latihan di browser (Python di browser tidak bisa mengakses internet).
// Disisipkan lewat `setup`, jadi tidak dihitung sebagai kode pengguna.
const API_TIRUAN = `
import csv as _csv, json as _json, math as _math
import urllib.parse as _up, urllib.error as _ue
from email.message import Message as _Message

with open("/data/app/products.csv", encoding="utf-8", newline="") as _f:
    _PRODUK = [{"product_id": int(p["product_id"]), "sku": p["sku"], "product_name": p["product_name"],
                "list_price": float(p["list_price"]), "is_active": p["is_active"] == "true"} for p in _csv.DictReader(_f)]
with open("/data/app/orders.csv", encoding="utf-8", newline="") as _f:
    _PESANAN = sorted(({"order_id": int(o["order_id"]), "order_ts": o["order_ts"], "channel": o["channel"],
                        "status": o["status"]} for o in _csv.DictReader(_f)), key=lambda o: o["order_id"])

GANGGUAN = []
CATATAN = []
KUNCI_API = None
_ALASAN = {400: "Bad Request", 401: "Unauthorized", 404: "Not Found", 429: "Too Many Requests",
           500: "Internal Server Error", 502: "Bad Gateway", 503: "Service Unavailable", 504: "Gateway Timeout"}

def _galat(url, kode, tambahan=None):
    h = _Message()
    h["Content-Type"] = "application/json"
    for k, v in (tambahan or {}).items():
        h[k] = v
    return _ue.HTTPError(url, kode, _ALASAN[kode], h, None)

def ambil(url, headers=None):
    CATATAN.append(url)
    if GANGGUAN:
        g = GANGGUAN.pop(0)
        if g == "putus":
            raise _ue.URLError("timed out")
        if isinstance(g, tuple):
            raise _galat(url, g[0], {"Retry-After": str(g[1])})
        raise _galat(url, g)
    if KUNCI_API is not None and (headers or {}).get("Authorization") != "Bearer " + KUNCI_API:
        raise _galat(url, 401)
    u = _up.urlparse(url)
    q = {k: v[0] for k, v in _up.parse_qs(u.query).items()}
    if u.netloc != "api.tokokita.example":
        raise _ue.URLError("host tidak dikenal: " + u.netloc)
    if u.path == "/v1/products":
        if "offset" in q or "limit" in q:
            o, l = int(q.get("offset", 0)), int(q.get("limit", 20))
            if l > 100:
                raise _galat(url, 400)
            body = {"data": _PRODUK[o:o + l], "offset": o, "limit": l, "total": len(_PRODUK)}
        else:
            p, n = int(q.get("page", 1)), int(q.get("per_page", 20))
            if n > 100 or p < 1:
                raise _galat(url, 400)
            body = {"data": _PRODUK[(p - 1) * n:p * n], "page": p, "per_page": n, "total": len(_PRODUK),
                    "total_pages": _math.ceil(len(_PRODUK) / n)}
        return _json.dumps(body)
    if u.path == "/v1/orders":
        tgl, l = q.get("date", "2025-10-31"), int(q.get("limit", 5))
        semua = [o for o in _PESANAN if o["order_ts"].startswith(tgl)]
        mulai = 0
        if "cursor" in q:
            akhir = int(q["cursor"].removeprefix("c"))
            mulai = len([o for o in semua if o["order_id"] <= akhir])
        isi = semua[mulai:mulai + l]
        lanjut = "c" + str(isi[-1]["order_id"]) if mulai + l < len(semua) else None
        return _json.dumps({"data": isi, "next_cursor": lanjut})
    raise _galat(url, 404)
`;

// Body respons GET https://api.github.com/rate_limit tanpa token, diambil 26 Nov 2026 (bagian core dan search).
const RATE_LIMIT_GITHUB = `respons = '{"resources": {"core": {"limit": 60, "remaining": 58, "reset": 1795723585, "used": 2}, "search": {"limit": 10, "remaining": 10, "reset": 1795720052, "used": 0}}, "rate": {"limit": 60, "remaining": 58, "reset": 1795723585, "used": 2}}'`;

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
  drills: [
    { id: "pipe-02-01", kind: "choice", prompt: "Pipeline-mu memanggil API dan menerima empat jenis kegagalan. Mana yang <b>layak diulang</b> otomatis sesudah menunggu?",
      options: ["404 Not Found", "401 Unauthorized", "503 Service Unavailable", "400 Bad Request"], answer: 2,
      why: "503 berarti server sedang tidak siap, biasanya sementara. 404, 401, dan 400 menyatakan permintaanmu yang salah (data tidak ada, kunci salah, pilihan salah); mengulang permintaan yang sama akan gagal lagi.",
      hint: "Kelompok 4xx kesalahan siapa, kelompok 5xx kesalahan siapa?" },
    { id: "pipe-02-02", kind: "choice", prompt: "API membalas <code>429 Too Many Requests</code> dengan header <code>Retry-After: 30</code>. Apa yang sebaiknya dilakukan programmu?",
      options: ["Langsung mengulang permintaan, karena 429 hanya peringatan", "Menunggu 30 detik, lalu mengulang permintaan", "Menghentikan pipeline dan menghapus data yang sudah diambil", "Mengganti metode GET menjadi POST"], answer: 1,
      why: "Retry-After pada respons 429 menyatakan berapa lama harus menunggu sebelum mengirim permintaan baru. Dokumentasi GitHub juga meminta tidak mengulang sebelum sekian detik itu lewat; terus mengirim saat dibatasi bisa membuat programmu diblokir.",
      hint: "Baca lagi arti header Retry-After." },
    { id: "pipe-02-03", kind: "choice", level: "wawancara", prompt: "Pewawancara bertanya: \"Kamu mengambil pesanan dari API dengan <code>offset</code> dan <code>limit</code>, urut dari yang terbaru. Selama proses, pesanan baru terus masuk. Apa risikonya, dan apa solusinya?\"",
      options: ["Tidak ada risiko, offset selalu konsisten", "Baris bergeser sehingga ada yang terambil dua kali atau terlewat; pakai cursor kalau API menyediakannya, atau urutan tetap menurut id lalu periksa id kembar", "API akan membalas 500 untuk setiap halaman", "Risikonya hanya kuota habis; cukup perbesar limit"], answer: 1,
      why: "Offset menghitung posisi baris saat permintaan diterima. Baris baru di depan menggeser semua posisi satu langkah, sehingga satu baris terambil lagi di halaman berikutnya; baris yang dihapus membuat satu baris terlewat. Cursor menunjuk ke baris terakhir yang sudah diambil, sehingga tidak terpengaruh pergeseran posisi.",
      hint: "Coba lagi contoh di bagian tentang offset: apa yang terjadi sesudah 112008 masuk?" },
    { id: "pipe-02-04", kind: "py", prompt: "Susun URL pencarian produk dengan <code>urllib.parse.urlencode</code>: alamat dasar <code>https://api.tokokita.example/v1/products/search</code>, lalu <code>?</code>, lalu query string dari dict <code>{\"q\": \"sapu lantai\", \"page\": 2, \"per_page\": 50}</code> dengan urutan kunci itu. Cetak URL lengkapnya.",
      start: `import urllib.parse

dasar = "https://api.tokokita.example/v1/products/search"
pilihan = {"q": "sapu lantai", "page": 2, "per_page": 50}
print(dasar + "?q=" + pilihan["q"] + "&page=2&per_page=50")`,
      solution: `import urllib.parse

dasar = "https://api.tokokita.example/v1/products/search"
pilihan = {"q": "sapu lantai", "page": 2, "per_page": 50}
print(dasar + "?" + urllib.parse.urlencode(pilihan))`,
      why: "Kode awal menulis spasi apa adanya, sehingga URL-nya tidak sah. urlencode mengubah spasi menjadi + dan menyambung pasangan kunci=nilai dengan &amp;, sesuai urutan kunci dict. Hasilnya <code>...search?q=sapu+lantai&amp;page=2&amp;per_page=50</code>.",
      hint: "<code>urllib.parse.urlencode(pilihan)</code> menghasilkan query string tanpa tanda <code>?</code>." },
    { id: "pipe-02-05", kind: "py", setup: RATE_LIMIT_GITHUB, prompt: "Variabel <code>respons</code> berisi body asli <code>GET https://api.github.com/rate_limit</code> (teks JSON). Ambil bagian <code>resources</code> → <code>core</code>, lalu cetak satu baris: <code>batas 60 sisa 58 terpakai 2</code> dengan angka dari data. Jangan memakai bagian <code>rate</code>, karena dokumentasi GitHub menyatakan bagian itu akan dihentikan.",
      start: `import json

print(respons["resources"])`,
      solution: `import json

core = json.loads(respons)["resources"]["core"]
print("batas", core["limit"], "sisa", core["remaining"], "terpakai", core["used"])`,
      why: "<code>respons</code> masih teks, jadi ubah dulu dengan <code>json.loads</code>. Sesudah itu rangkai kunci <code>[\"resources\"][\"core\"]</code>. Kode awal error karena teks tidak bisa diambil dengan kunci.",
      hint: "Rangkai <code>json.loads(respons)[\"resources\"][\"core\"]</code>, lalu ambil tiga kuncinya." },
    { id: "pipe-02-06", kind: "py", setup: API_TIRUAN, prompt: "Dengan API tiruan, ambil semua produk lewat paginasi nomor halaman: <code>https://api.tokokita.example/v1/products?page=N&amp;per_page=40</code>, mulai <code>page=1</code>, berhenti sesudah halaman ke-<code>total_pages</code>. Cetak dua baris: <code>produk: N</code> (jumlah semua produk) dan <code>aktif: N</code> (jumlah produk dengan <code>is_active</code> True).",
      start: `import json

data = json.loads(ambil("https://api.tokokita.example/v1/products?page=1&per_page=40"))
semua = data["data"]
print("produk:", len(semua))
print("aktif:", len([p for p in semua if p["is_active"]]))`,
      solution: `import json

semua = []
halaman = 1
while halaman <= 50:
    data = json.loads(ambil(f"https://api.tokokita.example/v1/products?page={halaman}&per_page=40"))
    semua.extend(data["data"])
    if halaman >= data["total_pages"]:
        break
    halaman = halaman + 1
print("produk:", len(semua))
print("aktif:", len([p for p in semua if p["is_active"]]))`,
      why: "Kode awal hanya mengambil halaman pertama (40 produk). Dengan loop sampai <code>total_pages</code> (4 halaman), hasilnya 150 produk dan 141 aktif, sama dengan <code>select count(*), count(*) filter (where is_active) from app.products</code>. Kesalahan ini sering terjadi: API mengembalikan 200 untuk halaman pertama, jadi tidak ada error yang memberi tahu bahwa datanya belum lengkap.",
      hint: "Ulangi dengan <code>while</code>, tambahkan <code>data[\"data\"]</code> ke list, dan hentikan kalau <code>halaman &gt;= data[\"total_pages\"]</code>." },
    { id: "pipe-02-07", kind: "py", setup: API_TIRUAN, prompt: "Ambil semua produk dengan paginasi offset: <code>https://api.tokokita.example/v1/products?offset=O&amp;limit=70</code>, mulai <code>offset=0</code>, naikkan offset sebesar 70 setiap putaran, berhenti kalau offset sudah mencapai <code>total</code> dari respons. Hitung sendiri jumlah permintaan. Cetak tiga baris: <code>permintaan: N</code>, <code>produk: N</code>, dan <code>id terakhir: N</code> (<code>product_id</code> produk terakhir).",
      start: `import json

offset = 0
semua = []
permintaan = 0
`,
      solution: `import json

offset = 0
semua = []
permintaan = 0
while True:
    data = json.loads(ambil(f"https://api.tokokita.example/v1/products?offset={offset}&limit=70"))
    permintaan = permintaan + 1
    semua.extend(data["data"])
    offset = offset + 70
    if offset >= data["total"] or permintaan >= 50:
        break
print("permintaan:", permintaan)
print("produk:", len(semua))
print("id terakhir:", semua[-1]["product_id"])`,
      why: "Offset 0, 70, dan 140 memberi 70, 70, dan 10 produk, jadi 3 permintaan untuk 150 produk. Sesudah permintaan ketiga offset menjadi 210, melewati total 150, dan loop berhenti tanpa meminta halaman kosong. Syarat <code>permintaan &gt;= 50</code> adalah batas jaga-jaga.",
      hint: "Di dalam <code>while True</code>: ambil, tambah penghitung, perpanjang list, naikkan offset, lalu <code>break</code> kalau <code>offset &gt;= data[\"total\"]</code>." },
    { id: "pipe-02-08", kind: "py", setup: API_TIRUAN, prompt: "Ambil semua pesanan tanggal 31 Oktober 2025 dengan paginasi cursor: mulai dari <code>https://api.tokokita.example/v1/orders?date=2025-10-31&amp;limit=5</code>, lalu tambahkan <code>&amp;cursor=</code> + nilai <code>next_cursor</code> dari respons sebelumnya, sampai <code>next_cursor</code> bernilai None. Cetak <code>permintaan: N</code>, <code>pesanan: N</code>, lalu jumlah pesanan per <code>status</code> satu per baris dengan format <code>status jumlah</code>, urut abjad menurut status.",
      start: `import json

data = json.loads(ambil("https://api.tokokita.example/v1/orders?date=2025-10-31&limit=5"))
print("permintaan:", 1)
print("pesanan:", len(data["data"]))`,
      solution: `import json

pesanan = []
cursor = None
permintaan = 0
while permintaan < 50:
    url = "https://api.tokokita.example/v1/orders?date=2025-10-31&limit=5"
    if cursor is not None:
        url = url + "&cursor=" + cursor
    data = json.loads(ambil(url))
    permintaan = permintaan + 1
    pesanan.extend(data["data"])
    cursor = data["next_cursor"]
    if cursor is None:
        break

jumlah = {}
for o in pesanan:
    jumlah[o["status"]] = jumlah.get(o["status"], 0) + 1
print("permintaan:", permintaan)
print("pesanan:", len(pesanan))
for status in sorted(jumlah):
    print(status, jumlah[status])`,
      why: "Ada 4 permintaan (5, 5, 5, dan 2 pesanan) untuk 17 pesanan: cancelled 3, processing 11, shipped 3. Angkanya sama dengan <code>select status, count(*) from app.orders where order_ts::date = date '2025-10-31' group by status</code>. Cursor tidak dihitung sendiri; nilainya selalu diambil dari respons terakhir.",
      hint: "Simpan <code>data[\"next_cursor\"]</code> ke variabel, lalu pakai untuk menyusun URL putaran berikutnya. Berhenti kalau nilainya None." },
    { id: "pipe-02-09", kind: "number", setup: API_TIRUAN, prompt: "Rekanmu menulis loop paginasi nomor halaman yang baru berhenti kalau <code>data</code> di respons kosong, tanpa melihat <code>total_pages</code>. Dengan <code>per_page=40</code> di API tiruan, berapa permintaan yang dikirim loop itu sampai berhenti?",
      answerPy: `import json

halaman = 1
while halaman <= 50:
    data = json.loads(ambil(f"https://api.tokokita.example/v1/products?page={halaman}&per_page=40"))
    if not data["data"]:
        break
    halaman = halaman + 1
print(len(CATATAN))`,
      why: "Empat halaman berisi data (40, 40, 40, 30), lalu loop masih harus meminta halaman 5 untuk mengetahui bahwa halaman itu kosong. Jadi 5 permintaan. Memakai <code>total_pages</code> atau <code>total</code> menghemat satu permintaan, yang terasa kalau kuotanya 60 per jam.",
      hint: "Hitung halaman yang berisi data untuk 150 produk, lalu tambahkan permintaan yang menemukan halaman kosong." },
    { id: "pipe-02-10", kind: "py", level: "wawancara", setup: API_TIRUAN,
      prompt: "Pertanyaan wawancara: \"Bagaimana pipeline-mu menangani API yang kadang gagal?\" Tulis <code>ambil_dengan_retry(url, maks_coba=4, jeda_awal=1, tidur=time.sleep)</code> yang memanggil <code>ambil(url)</code> dengan aturan: (1) <code>urllib.error.HTTPError</code> berkode 429 atau 500 ke atas, dan <code>urllib.error.URLError</code> lain (jaringan putus), diulang; (2) HTTPError lain langsung dilempar ulang tanpa menunggu; (3) jeda dimulai dari <code>jeda_awal</code> dan dikali dua sesudah setiap kegagalan, tetapi kalau error punya header <code>Retry-After</code>, jeda kali itu memakai angka dari header; (4) setiap jeda dijalankan dengan memanggil <code>tidur(detik)</code>; (5) kalau percobaan ke-<code>maks_coba</code> gagal, error-nya dilempar ulang tanpa menunggu. Fungsimu tidak perlu mencetak apa pun; kode pemeriksa akan memanggilnya dengan beberapa pola kegagalan dan mencetak jeda yang tercatat.",
      start: `import time
import urllib.error

def ambil_dengan_retry(url, maks_coba=4, jeda_awal=1, tidur=time.sleep):
    return ambil(url)
`,
      solution: `import time
import urllib.error

def ambil_dengan_retry(url, maks_coba=4, jeda_awal=1, tidur=time.sleep):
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
        except urllib.error.URLError:
            if coba == maks_coba:
                raise
            tunggu = jeda
        tidur(tunggu)
        jeda = jeda * 2`,
      check: `import json
import urllib.error

URL = "https://api.tokokita.example/v1/products?page=1&per_page=5"
for pola in [[503, "putus", 502], [(429, 7), 500], [503, 503, 503, 503], [404]]:
    GANGGUAN.clear()
    GANGGUAN.extend(pola)
    jeda = []
    try:
        teks = ambil_dengan_retry(URL, tidur=jeda.append)
        print(pola, "berhasil", len(json.loads(teks)["data"]), jeda)
    except urllib.error.HTTPError as err:
        print(pola, "menyerah", err.code, jeda)`,
      why: "Hasil yang benar: [503, 'putus', 502] berhasil dengan jeda [1, 2, 4]; [(429, 7), 500] berhasil dengan jeda [7, 2] (Retry-After 7 dipakai sekali, sedangkan hitungan backoff tetap berjalan 1 lalu 2); empat kali 503 menyerah dengan jeda [1, 2, 4] tanpa menunggu sesudah percobaan terakhir; 404 menyerah tanpa jeda. Di wawancara, sebut juga: hanya kegagalan sementara yang diulang, jumlah percobaan dibatasi, dan kegagalan akhir dilaporkan supaya pipeline berhenti dengan jelas.",
      hint: "Tangkap <code>urllib.error.HTTPError</code> lebih dulu, baru <code>urllib.error.URLError</code>, karena HTTPError adalah turunan URLError. Contoh di bagian retry hampir sama; bedanya, di soal ini fungsi tidak mencetak apa pun." },
    { id: "pipe-02-11", kind: "py", setup: API_TIRUAN, prompt: "Ambil semua halaman produk dengan <code>per_page=50</code> (berhenti sesudah halaman ke-<code>total_pages</code>). Untuk setiap halaman, tulis teks respons <b>apa adanya</b> ke <code>/kerja/raw/products/2025-10-31/page_N.json</code> (N = nomor halaman) sebelum diubah dengan <code>json.loads</code>. Buat foldernya kalau belum ada. Cetak <code>produk: N</code>. Kode pemeriksa lalu mencetak nama berkas di folder itu dan memeriksa apakah isinya sama persis dengan respons API.",
      start: `import json
from pathlib import Path

folder = Path("/kerja/raw/products/2025-10-31")
semua = []
data = json.loads(ambil("https://api.tokokita.example/v1/products?page=1&per_page=50"))
with open(folder / "page_1.json", "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2)
print("produk:", len(data["data"]))`,
      solution: `import json
from pathlib import Path

folder = Path("/kerja/raw/products/2025-10-31")
folder.mkdir(parents=True, exist_ok=True)
semua = []
halaman = 1
while halaman <= 50:
    teks = ambil(f"https://api.tokokita.example/v1/products?page={halaman}&per_page=50")
    with open(folder / f"page_{halaman}.json", "w", encoding="utf-8") as f:
        f.write(teks)
    data = json.loads(teks)
    semua.extend(data["data"])
    if halaman >= data["total_pages"]:
        break
    halaman = halaman + 1
print("produk:", len(semua))`,
      check: `from pathlib import Path

for p in sorted(Path("/kerja/raw/products/2025-10-31").glob("*.json")):
    nomor = p.stem.removeprefix("page_")
    with open(p, encoding="utf-8") as f:
        sama = f.read() == ambil("https://api.tokokita.example/v1/products?page=" + nomor + "&per_page=50")
    print(p.name, "sama persis:", sama)`,
      why: "Hasilnya 150 produk dalam tiga berkas page_1 sampai page_3. Kode awal punya tiga masalah: folder belum dibuat (FileNotFoundError), hanya halaman pertama yang diambil, dan yang ditulis adalah dict yang sudah diolah ulang dengan <code>json.dump</code>, bukan teks asli dari API. Lapisan raw harus menyimpan apa yang benar-benar dikirim sumber.",
      hint: "Buat folder dengan <code>mkdir(parents=True, exist_ok=True)</code>. Di dalam loop, tulis <code>teks</code> dengan <code>f.write(teks)</code> sebelum <code>json.loads(teks)</code>." },
    { id: "pipe-02-12", kind: "py", setup: API_TIRUAN + `\nKUNCI_API = "tk-uji-9b2e"\nimport os\nos.environ["TOKOKITA_API_KEY"] = "tk-uji-9b2e"`,
      prompt: "API tiruan di soal ini mewajibkan header <code>Authorization: Bearer &lt;kunci&gt;</code>. Kode di bawah menulis kunci langsung di kode, dan kuncinya sudah diganti sehingga permintaan ditolak 401. Perbaiki: baca kunci dari variabel lingkungan <code>TOKOKITA_API_KEY</code> (sudah diatur) dengan <code>os.environ</code>, lalu cetak jumlah produk di halaman pertama. Jangan mencetak kuncinya.",
      start: `import json

KUNCI = "kunci-lama-123"
teks = ambil("https://api.tokokita.example/v1/products?page=1&per_page=5",
             headers={"Authorization": "Bearer " + KUNCI})
print(len(json.loads(teks)["data"]))`,
      solution: `import json
import os

kunci = os.environ["TOKOKITA_API_KEY"]
teks = ambil("https://api.tokokita.example/v1/products?page=1&per_page=5",
             headers={"Authorization": "Bearer " + kunci})
print(len(json.loads(teks)["data"]))`,
      why: "Kunci di kode tersimpan di riwayat Git, terbaca semua orang yang punya akses repo, dan setiap pergantian kunci memaksa kode diubah. Dengan <code>os.environ[\"TOKOKITA_API_KEY\"]</code>, kunci diatur di luar kode, dan kode yang sama bisa jalan di laptop dan server dengan kunci berbeda. Hasilnya 5.",
      hint: "<code>import os</code>, lalu ganti teks kunci dengan <code>os.environ[\"TOKOKITA_API_KEY\"]</code>." },
    { id: "pipe-02-13", kind: "paste", prompt: "Di laptop, pasang pustaka requests, lalu tampilkan keterangannya. Tempel keluaran perintah kedua (jumlah dan isi baris lain boleh berbeda).",
      command: `py -m pip install requests
py -m pip show requests`,
      expect: String.raw`^Name:\s*requests\s*$[\s\S]*^Version:\s*\d+\.\d+`,
      sampleOutput: `Name: requests
Version: 2.34.2
Summary: Python HTTP for Humans.
Requires: certifi, charset_normalizer, idna, urllib3`,
      why: "Baris Name dan Version membuktikan requests terpasang di Python yang dipakai perintah <code>py</code>. Baris Requires menunjukkan pustaka lain yang ikut terpasang, termasuk urllib3 yang dipakai requests untuk mengirim permintaan.",
      hint: "Kalau muncul <i>WARNING: Package(s) not found</i>, perintah pertama gagal. Baca pesan error-nya, lalu jalankan lagi." },
    { id: "pipe-02-14", kind: "paste", prompt: "Simpan berkas <code>cek_repo.py</code> dari bagian urllib.request, jalankan, lalu tempel keluarannya. Script ini memanggil API GitHub sungguhan memakai pustaka standar.",
      command: `py cek_repo.py`,
      expect: String.raw`^status:\s*200\s*$[\s\S]*^sisa kuota:\s*\d+\s*$[\s\S]*^python/cpython main \d+\s*$`,
      sampleOutput: `status: 200
sisa kuota: 46
python/cpython main 78473`,
      why: "Status 200 berarti permintaan berhasil. Sisa kuota diambil dari header X-RateLimit-Remaining dan turun satu setiap kali script dijalankan. Baris terakhir berasal dari body JSON: full_name, default_branch, dan jumlah bintang.",
      hint: "Kalau muncul <code>ditolak server: 403</code> atau <code>429</code>, kuota alamat IP-mu sedang habis; tunggu sampai jam berikutnya. Kalau <code>jaringan bermasalah</code>, periksa koneksi internet atau pengaturan jaringan kantor." },
    { id: "pipe-02-15", kind: "paste", prompt: "Simpan dan jalankan <code>cek_kuota.py</code> dari bagian requests. Tempel keluarannya.",
      command: `py cek_kuota.py`,
      expect: String.raw`^status:\s*200\s*$[\s\S]*^batas:\s*(60|5000)\s+sisa:\s*\d+\s+terpakai:\s*\d+\s*$[\s\S]*^header sisa:\s*\d+\s*$`,
      sampleOutput: `status: 200
batas: 60 sisa: 58 terpakai: 2
header sisa: 58`,
      why: "Tanpa token, batasnya 60 permintaan per jam per alamat IP. Endpoint /rate_limit tidak mengurangi kuota, jadi kamu bisa memakainya untuk memeriksa sisa kuota sebelum menjalankan pipeline. Header ditulis dengan huruf kecil di kode, tetapi tetap ditemukan karena r.headers tidak membedakan huruf besar dan kecil.",
      hint: "Kalau muncul <code>ModuleNotFoundError: No module named 'requests'</code>, kerjakan dulu soal pemasangan requests." },
    { id: "pipe-02-16", kind: "paste", prompt: "Simpan dan jalankan <code>tag_cpython.py</code> dari bagian paginasi. Script mengikuti header Link sampai 3 halaman. Tempel keluarannya.",
      command: `py tag_cpython.py`,
      expect: String.raw`^halaman 1 : 10 tag, pertama v\S+\s*$[\s\S]*^halaman 3 : 10 tag, pertama v\S+\s*$[\s\S]*^total tag:\s*30\s*$`,
      sampleOutput: `halaman 1 : 10 tag, pertama v3.16.0a2
halaman 2 : 10 tag, pertama v3.15.0b2
halaman 3 : 10 tag, pertama v3.14.10
total tag: 30
sisa kuota: 42`,
      why: "Setiap halaman berisi 10 tag sesuai <code>per_page</code>. Halaman 2 dan 3 diminta memakai alamat dari <code>r.links[\"next\"]</code>, bukan dengan menyusun URL sendiri. Nama tag pertama di laptopmu bisa berbeda, karena repo terus mendapat tag baru.",
      hint: "Kalau berhenti di halaman 1, periksa apakah <code>url = r.links[\"next\"][\"url\"]</code> dan <code>params = None</code> ada di dalam loop." },
    { id: "pipe-02-17", kind: "explain", prompt: "Jelaskan dengan kalimatmu sendiri kenapa respons API disimpan mentah apa adanya ke lapisan raw sebelum diubah, bukan langsung diubah lalu dimuat ke tabel.",
      model: "Berkas mentah adalah salinan persis apa yang dikirim sumber pada waktu itu. Kalau aturan transformasi ternyata salah, saya cukup mengolah ulang berkas mentah tanpa memanggil API lagi, jadi kuota tidak terbuang dan data yang sudah berubah atau dihapus di sumber tetap tersedia. Berkas mentah juga menjadi bukti saat ada angka yang dipertanyakan, karena saya bisa membuka respons aslinya. Dengan nama berkas yang tetap per tanggal dan halaman, menjalankan ulang pipeline menimpa berkas yang sama sehingga hasilnya idempoten.",
      hint: "Pikirkan apa yang terjadi kalau minggu depan kamu menemukan bug di kode transformasi." },
    { id: "pipe-02-18", kind: "explain", level: "wawancara", prompt: "Pewawancara bertanya: \"Rancang pipeline harian yang mengambil semua pesanan kemarin dari API marketplace berhalaman, dengan batas 60 permintaan per jam dan API key. Apa saja yang kamu perhatikan?\"",
      model: "Pertama, kunci API dibaca dari variabel lingkungan atau tempat penyimpanan rahasia, tidak ditulis di kode dan tidak dicetak di log. Saya memakai filter tanggal di query string supaya hanya data kemarin yang diambil, dengan paginasi cursor kalau tersedia, karena offset bisa menggandakan atau melewatkan baris saat data berubah. Loop paginasi punya syarat berhenti yang jelas dan batas halaman maksimum. Setiap permintaan memakai timeout. Kegagalan sementara (429, 5xx, jaringan putus) diulang dengan backoff dan jumlah percobaan terbatas, dan saya menghormati Retry-After serta header sisa kuota; 4xx lain langsung menghentikan pipeline dengan pesan jelas. Setiap halaman disimpan mentah apa adanya ke folder raw per tanggal sebelum diubah, sehingga transformasi bisa diulang tanpa memanggil API, dan menjalankan ulang tanggal yang sama menimpa berkas yang sama. Terakhir, saya mencocokkan jumlah baris dengan total dari API kalau ada, dan memeriksa id kembar.",
      hint: "Urutkan dari rahasia, cara meminta data, menangani kegagalan, menyimpan, sampai memeriksa hasil." },
  ],
};
