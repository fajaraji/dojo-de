// Soal bab pipe-02. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const API_TIRUAN = `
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
        if g == "lama":
            raise TimeoutError("The read operation timed out")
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
export const RATE_LIMIT_GITHUB = `respons = '{"resources": {"core": {"limit": 60, "remaining": 58, "reset": 1795723585, "used": 2}, "search": {"limit": 10, "remaining": 10, "reset": 1795720052, "used": 0}}, "rate": {"limit": 60, "remaining": 58, "reset": 1795723585, "used": 2}}'`;

// API penerima tiruan untuk POST: setiap kiriman yang sah membuat catatan baru.
export const KIRIM_TIRUAN = `
import json as _json

TERSIMPAN = []

def kirim(permintaan):
    if permintaan.get_method() != "POST":
        return 405, "metode tidak diizinkan"
    if permintaan.get_header("Content-type") != "application/json":
        return 415, "Content-Type harus application/json"
    data = _json.loads(permintaan.data)
    data["id"] = len(TERSIMPAN) + 1
    TERSIMPAN.append(data)
    return 201, _json.dumps(data)
`;

export const drills = [
    { id: "pipe-02-01", kind: "choice", prompt: "Pipeline-mu memanggil API dan menerima empat jenis kegagalan. Mana yang <b>layak diulang</b> otomatis sesudah menunggu?",
      options: ["404", "401", "503", "400"], answer: 2,
      why: "503 berarti server sedang tidak siap, biasanya sementara. 404, 401, dan 400 menyatakan permintaanmu yang salah (data tidak ada, kunci salah, pilihan salah); mengulang permintaan yang sama akan gagal lagi.",
      hint: "Kelompok 4xx kesalahan siapa, kelompok 5xx kesalahan siapa?" },
    { id: "pipe-02-02", kind: "choice", prompt: "API membalas <code>429 Too Many Requests</code> dengan header <code>Retry-After: 30</code>. Apa yang sebaiknya dilakukan programmu?",
      options: ["Langsung mengulang permintaan, karena 429 hanya peringatan", "Menunggu 30 detik, lalu mengulang permintaan", "Menghentikan pipeline dan menghapus data yang sudah diambil", "Mengganti metode GET menjadi POST"], answer: 1,
      why: "Retry-After pada respons 429 menyatakan berapa lama harus menunggu sebelum mengirim permintaan baru. Dokumentasi GitHub juga meminta tidak mengulang sebelum sekian detik itu lewat; terus mengirim saat dibatasi bisa membuat programmu diblokir.",
      hint: "Baca lagi arti header Retry-After." },
    { id: "pipe-02-03", kind: "choice", level: "wawancara", prompt: "Pewawancara bertanya: \"Kamu mengambil pesanan dari API dengan <code>offset</code> dan <code>limit</code>, urut dari yang terbaru. Selama proses, pesanan baru terus masuk. Apa risikonya, dan apa solusinya?\"",
      options: ["Tidak ada risiko, karena offset selalu menunjuk baris yang sama di setiap permintaan", "Baris bergeser, bisa dobel atau terlewat; pakai cursor atau urutan tetap menurut id", "API akan membalas 500 untuk setiap halaman, karena datanya berubah di tengah jalan", "Risikonya hanya kuota permintaan habis, jadi cukup perbesar limit di setiap permintaan"], answer: 1,
      why: "Offset menghitung posisi baris saat permintaan diterima. Baris baru di depan menggeser semua posisi satu langkah, sehingga satu baris terambil lagi di halaman berikutnya; baris yang dihapus membuat satu baris terlewat. Cursor menunjuk ke baris terakhir yang sudah diambil, sehingga tidak terpengaruh pergeseran posisi. Kalau hanya ada offset, pakai urutan tetap menurut id lalu periksa id kembar.",
      hint: "Ingat peragaan offset: apa yang terjadi sesudah 112008 masuk?" },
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
    { id: "pipe-02-06", kind: "py", setup: API_TIRUAN, prompt: "Fungsi <code>ambil(url)</code> untuk API tiruan sudah disiapkan, dan balasannya teks JSON. Ambil semua produk lewat paginasi nomor halaman: <code>https://api.tokokita.example/v1/products?page=N&amp;per_page=40</code>, mulai <code>page=1</code>, berhenti sesudah halaman ke-<code>total_pages</code>. Cetak dua baris: <code>produk: N</code> (jumlah semua produk) dan <code>aktif: N</code> (jumlah produk dengan <code>is_active</code> True).",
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
    { id: "pipe-02-07", kind: "py", setup: API_TIRUAN, prompt: "Fungsi <code>ambil(url)</code> untuk API tiruan sudah disiapkan. Ambil semua produk dengan paginasi offset: <code>https://api.tokokita.example/v1/products?offset=O&amp;limit=70</code>, mulai <code>offset=0</code>, naikkan offset sebesar 70 setiap putaran, berhenti kalau offset sudah mencapai <code>total</code> dari respons. Hitung sendiri jumlah permintaan. Cetak tiga baris: <code>permintaan: N</code>, <code>produk: N</code>, dan <code>id terakhir: N</code> (<code>product_id</code> produk terakhir).",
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
    { id: "pipe-02-08", kind: "py", setup: API_TIRUAN, prompt: "Fungsi <code>ambil(url)</code> untuk API tiruan sudah disiapkan. Ambil semua pesanan tanggal 31 Oktober 2025 dengan paginasi cursor: mulai dari <code>https://api.tokokita.example/v1/orders?date=2025-10-31&amp;limit=5</code>, lalu tambahkan <code>&amp;cursor=</code> + nilai <code>next_cursor</code> dari respons sebelumnya, sampai <code>next_cursor</code> bernilai None. Cetak <code>permintaan: N</code>, <code>pesanan: N</code>, lalu jumlah pesanan per <code>status</code> satu per baris dengan format <code>status jumlah</code>, urut abjad menurut status.",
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
    { id: "pipe-02-09", kind: "number", setup: API_TIRUAN, prompt: "Rekanmu menulis loop paginasi nomor halaman yang baru berhenti kalau <code>data</code> di respons kosong, tanpa melihat <code>total_pages</code>. Untuk nomor halaman sesudah yang terakhir, API tiruan membalas <code>data</code> kosong. Dengan <code>per_page=40</code> di API tiruan, berapa permintaan yang dikirim loop itu sampai berhenti? Kalau mau mencobanya, fungsi <code>ambil(url)</code> sudah disiapkan.",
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
      prompt: "Pertanyaan wawancara: \"Bagaimana pipeline-mu menangani API yang kadang gagal?\" Tulis <code>ambil_dengan_retry(url, maks_coba=4, jeda_awal=1, tidur=time.sleep)</code> yang memanggil <code>ambil(url)</code> dengan aturan: (1) <code>urllib.error.HTTPError</code> berkode 429 atau 500 ke atas, <code>urllib.error.URLError</code> lain (jaringan putus), dan <code>TimeoutError</code> (server terlalu lama menjawab), diulang; (2) HTTPError lain langsung dilempar ulang tanpa menunggu; (3) jeda dimulai dari <code>jeda_awal</code> dan dikali dua sesudah setiap kegagalan, tetapi kalau error punya header <code>Retry-After</code>, jeda kali itu memakai angka dari header; (4) setiap jeda dijalankan dengan memanggil <code>tidur(detik)</code>; (5) kalau percobaan ke-<code>maks_coba</code> gagal, error-nya dilempar ulang tanpa menunggu. Fungsimu tidak perlu mencetak apa pun; kode pemeriksa akan memanggilnya dengan beberapa pola kegagalan dan mencetak jeda yang tercatat.",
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
        except (urllib.error.URLError, TimeoutError):
            if coba == maks_coba:
                raise
            tunggu = jeda
        tidur(tunggu)
        jeda = jeda * 2`,
      check: `import json
import urllib.error

URL = "https://api.tokokita.example/v1/products?page=1&per_page=5"
for pola in [[503, "putus", 502], ["lama"], [(429, 7), 500], [503, 503, 503, 503], [404]]:
    GANGGUAN.clear()
    GANGGUAN.extend(pola)
    jeda = []
    try:
        teks = ambil_dengan_retry(URL, tidur=jeda.append)
        print(pola, "berhasil", len(json.loads(teks)["data"]), jeda)
    except urllib.error.HTTPError as err:
        print(pola, "menyerah", err.code, jeda)
    except TimeoutError:
        print(pola, "TimeoutError tidak ditangkap", jeda)`,
      why: "Hasil yang benar: [503, 'putus', 502] berhasil dengan jeda [1, 2, 4]; ['lama'] berhasil dengan jeda [1]; [(429, 7), 500] berhasil dengan jeda [7, 2] (Retry-After 7 dipakai sekali, sedangkan hitungan backoff tetap berjalan 1 lalu 2); empat kali 503 menyerah dengan jeda [1, 2, 4] tanpa menunggu sesudah percobaan terakhir; 404 menyerah tanpa jeda. Di wawancara, sebut juga: hanya kegagalan sementara yang diulang, jumlah percobaan dibatasi, dan kegagalan akhir dilaporkan supaya pipeline berhenti dengan jelas.",
      hint: "Tangkap <code>urllib.error.HTTPError</code> lebih dulu, baru <code>urllib.error.URLError</code>, karena HTTPError adalah turunan URLError. <code>TimeoutError</code> bukan turunan keduanya, jadi sebutkan juga. Contoh retry di atas hampir sama; bedanya, di soal ini fungsi tidak mencetak apa pun." },
    { id: "pipe-02-11", kind: "py", setup: API_TIRUAN, prompt: "Fungsi <code>ambil(url)</code> untuk API tiruan sudah disiapkan. Ambil semua halaman produk dengan <code>per_page=50</code> (berhenti sesudah halaman ke-<code>total_pages</code>). Untuk setiap halaman, tulis teks respons <b>apa adanya</b> ke <code>/kerja/raw/products/2025-10-31/page_N.json</code> (N = nomor halaman) sebelum diubah dengan <code>json.loads</code>. Buat foldernya kalau belum ada. Cetak <code>produk: N</code>. Kode pemeriksa lalu mencetak nama berkas di folder itu dan memeriksa apakah isinya sama persis dengan respons API.",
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
    { id: "pipe-02-14", kind: "paste", prompt: "Simpan berkas <code>cek_repo.py</code> di atas, jalankan, lalu tempel keluarannya. Program ini memanggil API GitHub sungguhan memakai pustaka standar.",
      command: `py cek_repo.py`,
      expect: String.raw`^status:\s*200\s*$[\s\S]*^sisa kuota:\s*\d+\s*$[\s\S]*^python/cpython main \d+\s*$`,
      sampleOutput: `status: 200
sisa kuota: 46
python/cpython main 78473`,
      why: "Status 200 berarti permintaan berhasil. Sisa kuota diambil dari header X-RateLimit-Remaining dan turun satu setiap kali program dijalankan. Baris terakhir berasal dari body JSON: full_name, default_branch, dan jumlah bintang.",
      hint: "Kalau muncul <code>ditolak server: 403</code> atau <code>429</code>, kuota alamat IP-mu sedang habis; tunggu sampai jam berikutnya. Kalau <code>jaringan bermasalah</code>, periksa koneksi internet atau pengaturan jaringan kantor." },
    { id: "pipe-02-15", kind: "paste", prompt: "Simpan dan jalankan <code>cek_kuota.py</code> di atas. Tempel keluarannya.",
      command: `py cek_kuota.py`,
      expect: String.raw`^status:\s*200\s*$[\s\S]*^batas:\s*(60|5000)\s+sisa:\s*\d+\s+terpakai:\s*\d+\s*$[\s\S]*^header sisa:\s*\d+\s*$`,
      sampleOutput: `status: 200
batas: 60 sisa: 58 terpakai: 2
header sisa: 58`,
      why: "Tanpa token, batasnya 60 permintaan per jam per alamat IP. Endpoint /rate_limit tidak mengurangi kuota, jadi kamu bisa memakainya untuk memeriksa sisa kuota sebelum menjalankan pipeline. Header ditulis dengan huruf kecil di kode, tetapi tetap ditemukan karena r.headers tidak membedakan huruf besar dan kecil.",
      hint: "Kalau muncul <code>ModuleNotFoundError: No module named 'requests'</code>, kerjakan dulu soal pemasangan requests." },
    { id: "pipe-02-16", kind: "paste", prompt: "Simpan dan jalankan <code>tag_cpython.py</code> di atas. Program ini mengikuti header Link sampai 3 halaman. Tempel keluarannya.",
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
    { id: "pipe-02-19", kind: "py", prompt: "<code>body</code> berisi bytes JSON, sudah disiapkan. Cetak satu baris: nilai kunci <code>total</code> dan jumlah halaman kalau setiap halaman berisi 20 data (bulatkan ke atas).",
      setup: `body = b'{"total": 150, "per_page": 20}'`,
      start: `import json

data = json.loads(body)
print(data["total"], data["total"] // data["per_page"])`,
      solution: `import json
import math

data = json.loads(body)
print(data["total"], math.ceil(data["total"] / data["per_page"]))`,
      why: "150 dibagi 20 adalah 7,5, jadi butuh 8 halaman. <code>//</code> membuang pecahannya dan menghilangkan halaman terakhir.",
      hint: "Pakai <code>math.ceil</code>, atau tambahkan <code>per_page - 1</code> sebelum <code>//</code>." },
    { id: "pipe-02-20", kind: "choice", prompt: "Kamu mengetik <code>curl -H \"Accept: application/json\" URL</code> di Windows PowerShell 5.1 dan muncul error soal parameter. Apa sebabnya?",
      options: ["<code>curl</code> di situ adalah nama lain Invoke-WebRequest", "Windows tidak bisa mengirim header HTTP", "Alamat URL harus ditulis dengan huruf besar", "Header harus diletakkan sesudah URL"], answer: 0,
      why: "Di PowerShell 5.1, <code>curl</code> adalah alias <code>Invoke-WebRequest</code>, yang pilihannya lain. Tulis <code>curl.exe</code>.",
      hint: "Perhatikan perintah apa yang sebenarnya dijalankan." },
    { id: "pipe-02-21", kind: "py", prompt: "<code>spek</code> berisi potongan OpenAPI sebagai dict, sudah disiapkan. Cetak setiap alamat di <code>paths</code>, satu per baris, diurutkan.",
      setup: `spek = {"openapi": "3.1.0", "paths": {"/v1/products": {"get": {}}, "/v1/orders": {"get": {}}, "/v1/notes": {"post": {}}}}`,
      start: `for alamat in spek:
    print(alamat)`,
      solution: `for alamat in sorted(spek["paths"]):
    print(alamat)`,
      why: "Alamat ada di dalam kunci <code>paths</code>, bukan di tingkat teratas. <code>sorted</code> mengurutkan kuncinya.",
      hint: "Ambil <code>spek[\"paths\"]</code> lalu urutkan." },
    { id: "pipe-02-22", kind: "choice", prompt: "Manakah permintaan yang aman diulang otomatis setelah jaringan putus?",
      options: ["GET daftar pesanan", "POST membuat pesanan baru", "POST mengirim pembayaran", "PATCH menambah saldo 10.000"], answer: 0,
      why: "GET hanya membaca. POST dan PATCH bisa membuat perubahan kedua kalau kiriman pertama sebenarnya sudah diterima.",
      hint: "Cari yang tidak mengubah apa pun di server." },
    { id: "pipe-02-23", kind: "py", prompt: "Lengkapi permintaan supaya API menerimanya: kirim dict <code>{\"order_id\": 111995, \"catatan\": \"dikemas\"}</code> sebagai JSON ke <code>https://api.tokokita.example/v1/notes</code> dengan header <code>Content-Type</code> yang benar, lalu cetak status balasannya.",
      setup: KIRIM_TIRUAN,
      start: `import json
import urllib.request

permintaan = urllib.request.Request("https://api.tokokita.example/v1/notes")
status, teks = kirim(permintaan)
print(status)`,
      solution: `import json
import urllib.request

isi = json.dumps({"order_id": 111995, "catatan": "dikemas"}).encode("utf-8")
permintaan = urllib.request.Request("https://api.tokokita.example/v1/notes", data=isi,
                                    headers={"Content-Type": "application/json"})
status, teks = kirim(permintaan)
print(status)`,
      why: "Dengan <code>data</code>, metode menjadi POST. Tanpa header <code>Content-Type</code> yang benar, API tiruan membalas 415. Berhasil berarti 201.",
      hint: "Ubah dict ke JSON, lalu <code>.encode(\"utf-8\")</code>, dan beri <code>data=</code> serta <code>headers=</code>." },
    { id: "pipe-02-24", kind: "choice", prompt: "Apa keuntungan memakai <code>requests.Session</code> untuk seribu permintaan ke server yang sama?",
      options: ["Sambungan dipakai ulang dan header diatur sekali", "Kuota rate limit server menjadi dua kali lipat", "Semua permintaan dikirim serentak tanpa kode tambahan", "Error dari server diabaikan dengan sendirinya"], answer: 0,
      why: "Session menyimpan pengaturan bersama dan memakai ulang sambungan. Batas kuota ditentukan server, permintaan tetap berurutan, dan error tetap harus diperiksa.",
      hint: "Apa yang disimpan sebuah session?" },
  ];
