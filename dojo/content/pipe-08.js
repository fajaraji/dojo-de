// Bab pipeline: sumber data yang berantakan. SFTP, checksum, robots.txt, HTML, XML, log, Excel, PDF, webhook, OAuth,
// GraphQL, Avro, ORC, JSON bersarang, schema drift, karantina, dead-letter, dan alat ELT terkelola.
// Sumber dan klaim: docs/riset/2026-12-28-sumber-pipe-08.md.
import { drills } from "./soal/pipe-08.js";

const TANDA = `import hashlib
import hmac

RAHASIA = b"rahasia-latihan"

def tanda_tangan(badan):
    return "sha256=" + hmac.new(RAHASIA, badan, hashlib.sha256).hexdigest()
`;

const KOTAK = `def terima(db, id_kejadian, order_id, status, waktu):
    cur = db.execute("insert into kejadian values (?, ?, ?, ?) on conflict (id_kejadian) do nothing",
                     (id_kejadian, order_id, status, waktu))
    return "disimpan" if cur.rowcount == 1 else "kembar, diabaikan"

import sqlite3
db = sqlite3.connect(":memory:")
db.execute("create table kejadian (id_kejadian text primary key, order_id integer, status text, waktu text)")
`;

const HALAMAN_GQL = `import json
import pandas as pd

o = pd.read_csv("/data/app/orders.csv")
o = o[o["order_ts"].str.startswith("2025-10-31")].sort_values("order_id")

def kirim(badan):
    """Tiruan server GraphQL: isi query diabaikan, yang dipakai hanya variables."""
    v = badan["variables"]
    if v["first"] > 100:
        return {"errors": [{"message": "first paling banyak 100"}]}
    sisa = o[o["order_id"] > int(v.get("after") or 0)]
    hal = sisa.head(v["first"])
    edges = [{"cursor": str(r.order_id), "node": {"orderId": int(r.order_id), "status": r.status}} for r in hal.itertuples()]
    akhir = edges[-1]["cursor"] if edges else None
    return {"data": {"orders": {"edges": edges, "pageInfo": {"hasNextPage": len(sisa) > len(hal), "endCursor": akhir}}}}
`;

export default {
  id: "pipe-08",
  part: "pipeline",
  title: "Sumber data yang berantakan: SFTP, web, log, XML, webhook",
  topik: "SFTP, scraping, XML, log, Excel, webhook, OAuth, GraphQL, Avro, ORC, schema drift, dead-letter",
  lead: "Data yang kamu butuhkan jarang datang dari satu database yang rapi. Ia datang sebagai berkas di server orang, halaman web, log, lampiran Excel, kiriman otomatis dari layanan lain, atau format biner. Di bab ini kamu menerima satu per satu, memeriksanya, dan memutuskan mana yang masuk dan mana yang ditahan.",
  minutes: 190,
  goals: [
    "Mengambil berkas lewat SFTP dengan kunci SSH dan memastikan berkasnya lengkap dengan checksum.",
    "Memeriksa robots.txt dan izin sebelum mengambil data dari halaman web, lalu membacanya dengan <code>html.parser</code>.",
    "Membaca XML yang memakai namespace, serta mengubah baris log menjadi kolom dengan regex.",
    "Menyebut batas Excel dan PDF, dan meminta sumber yang lebih baik dengan sopan.",
    "Menerima webhook dengan memeriksa tanda tangan HMAC, dan menahan kiriman kembar.",
    "Menjelaskan alur OAuth client credentials dan mengambil data GraphQL halaman demi halaman.",
    "Menjelaskan Avro dan ORC, meratakan JSON bersarang, menemukan schema drift, dan memisahkan baris rusak.",
    "Memutuskan kapan membeli alat seperti Airbyte atau Fivetran lebih masuk akal daripada membuat sendiri.",
  ],
  terms: [
    { term: "semi-terstruktur", def: "Data yang punya penanda nama untuk isinya, tetapi bentuknya boleh berbeda antar catatan, misalnya JSON dan XML." },
    { term: "tidak terstruktur", def: "Data tanpa kolom yang bisa dibaca program begitu saja, misalnya surat, foto, atau halaman PDF." },
    { term: "SFTP", def: "Cara memindahkan berkas lewat sambungan SSH yang terenkripsi. Bukan FTP biasa." },
    { term: "scraping", def: "Mengambil data dengan membaca halaman web yang dibuat untuk manusia, bukan lewat API." },
    { term: "robots.txt", def: "Berkas di akar situs yang meminta program otomatis menghindari alamat tertentu. Bukan kunci, hanya permintaan." },
    { term: "namespace", def: "Alamat pembeda di XML supaya dua unsur bernama sama dari pemilik berbeda tidak tertukar." },
    { term: "webhook", def: "Permintaan HTTP yang dikirim penyedia ke server milikmu setiap ada kejadian, sehingga kamu tidak perlu bertanya berulang." },
    { term: "HMAC", def: "Tanda tangan yang dihitung dari isi pesan dan kata rahasia bersama, untuk membuktikan pengirim dan keutuhan isi." },
    { term: "OAuth", def: "Aturan standar untuk memberi program izin akses lewat token, tanpa memberikan kata sandi pengguna." },
    { term: "client credentials", def: "Jenis alur OAuth untuk program yang bertindak atas namanya sendiri, tanpa manusia yang login." },
    { term: "access token", def: "Teks berumur pendek yang dilampirkan di setiap permintaan sebagai bukti izin." },
    { term: "GraphQL", def: "Cara membuat API dengan satu alamat, tempat pemanggil menulis sendiri kolom yang diinginkannya." },
    { term: "Avro", def: "Format biner per baris yang membawa skemanya, sering dipakai untuk pesan dan aliran data." },
    { term: "ORC", def: "Format biner per kolom dari keluarga Hadoop dan Hive, sejenis Parquet." },
    { term: "gzip", def: "Cara memampatkan satu berkas. Berkasnya berakhiran .gz." },
    { term: "checksum", def: "Teks pendek yang dihitung dari isi berkas. Isi berubah sedikit, teksnya berubah." },
    { term: "schema drift", def: "Bentuk data sumber berubah diam-diam: kolom hilang, bertambah, berganti nama, atau berganti tipe." },
    { term: "dead-letter", def: "Tempat menyimpan pesan yang gagal diproses berulang kali, supaya tidak menahan antrean dan tidak hilang." },
    { term: "ELT terkelola", def: "Layanan siap pakai yang menyalin data dari sumber ke gudang lewat penghubung yang sudah dibuat orang lain." },
  ],
  introduces: ["py:import html", "py:import xml", "py:import hmac"],
  sections: [
    {
      title: "Delapan sumber, satu laporan",
      topik: "data terstruktur, semi-terstruktur, tidak terstruktur",
      isi: [
        `<p>Senin pagi, kepala operasional mengirim pesan. Ia ingin satu laporan yang menggabungkan pesanan dengan status kiriman, harga dari pemasok, dan pembayaran. Tidak satu pun dari tambahan itu ada di database TokoKita.</p>`,
        `<blockquote class="tiket" lang="en"><b>Ops lead, chat</b><p>Can we have one morning report with courier status, supplier prices and payment confirmations? Each of them sends it their own way. Please make sure nothing silently goes missing.</p></blockquote>`,
        `<p>Kata yang menentukan adalah <b>each</b> (setiap pihak punya caranya sendiri) dan <b>silently</b> (diam-diam). Laporan yang gagal dan memberi tahu masih bisa diperbaiki. Laporan yang jalan dengan separuh data baru ketahuan setelah dipakai.</p>
<p>Kamu mendata dulu apa yang akan datang:</p>`,
        `<div class="tw"><table class="t"><tr><th>Dari siapa</th><th>Bentuk</th><th>Cara datang</th></tr><tr><td>Kurir</td><td>CSV terkompresi</td><td>kamu ambil dari server mereka</td></tr><tr><td>Toko pesaing</td><td>halaman web</td><td>kamu baca halamannya</td></tr><tr><td>Pemasok</td><td>XML, Excel, PDF</td><td>lampiran atau unduhan</td></tr><tr><td>Server toko online</td><td>log teks</td><td>berkas di server</td></tr><tr><td>Penyedia pembayaran</td><td>JSON</td><td>mereka kirim ke kamu</td></tr><tr><td>Partner besar</td><td>API, GraphQL, Avro</td><td>kamu minta dengan token</td></tr></table></div>`,
        `<p>Bentuk data menentukan seberapa banyak pekerjaanmu. CSV dan tabel database punya baris dan kolom yang pasti, disebut <b>terstruktur</b>. JSON, XML, dan log punya penanda nama untuk isinya, tetapi satu catatan boleh punya unsur yang tidak ada di catatan lain. Itu <b>semi-terstruktur</b>. PDF, foto struk, dan isi email bebas tidak punya kolom sama sekali: <b>tidak terstruktur</b>. Semakin longgar bentuknya, semakin banyak keputusan yang harus kamu buat sendiri.</p>`,
        `<aside class="kerja"><p><b>Aturan yang berlaku untuk semua sumber di bab ini.</b> Simpan dulu kiriman mentahnya apa adanya, dengan tanggal dan nama sumbernya, baru diolah. Kalau pengolahanmu keliru, kamu bisa mengulang tanpa meminta ulang. Kamu sudah memakai kebiasaan ini untuk respons API di <a href="#pipe-02">bab 2 pipeline</a>.</p></aside>`,
      ],
      cek: {
        q: "Pemasok mengirim daftar harga sebagai berkas JSON. Sebagian produk punya kunci diskon, sebagian tidak. Termasuk jenis apa?",
        opsi: [
          { t: "Semi-terstruktur", benar: true, kenapa: "Setiap nilai punya nama, tetapi daftar kuncinya boleh berbeda antar produk. Kodemu harus siap saat kuncinya tidak ada." },
          { t: "Terstruktur, sebab ada nama kuncinya", kenapa: "Nama kunci saja tidak menjamin setiap catatan punya kolom yang sama." },
          { t: "Tidak terstruktur", kenapa: "Program bisa mencari nilai lewat namanya, jadi datanya tidak sebebas teks surat." },
        ],
      },
      latihan: ["pipe-08-01"],
    },
    {
      title: "Berkas kurir menunggu di server mereka",
      topik: "SFTP, kunci SSH",
      isi: [
        `<p>Kurir tidak punya API. Setiap pukul satu malam mereka menaruh satu berkas di server, dan kamu yang mengambilnya. Alamatnya <code>sftp.kurir.example</code>, pintunya <b>SFTP</b> (SSH File Transfer Protocol): pemindahan berkas yang berjalan di dalam sambungan SSH, jadi isinya terenkripsi (diacak sehingga tidak terbaca di perjalanan). Namanya mirip, tetapi FTP biasa adalah aturan lain yang tidak dibuat dengan enkripsi.</p>
<p>Kamu sudah membuat pasangan kunci SSH di <a href="#tools-05">bab server Linux</a>. Di sini pipeline yang login, tanpa manusia, sehingga kunci itu dipakai sebagai berikut: kamu mengirim berkas <code>.pub</code> ke kurir, mereka memasangnya di akun <code>tokokita</code>, dan kunci pribadimu tetap di mesin pipeline dengan izin yang hanya bisa dibaca akun itu.</p>`,
        { lang: "shell", linux: true, code: `ssh-keygen -t ed25519 -f ~/.ssh/kurir -C "pipeline tokokita"
sftp -i ~/.ssh/kurir -P 22 tokokita@sftp.kurir.example`,
          note: "<code>-t ed25519</code> memilih jenis kuncinya, <code>-f</code> nama berkasnya. <code>-i</code> menunjuk kunci pribadi dan <code>-P</code> (huruf besar) port. Sesudah masuk, <code>ls</code> melihat isi folder, <code>get</code> mengambil, <code>put</code> mengirim, <code>bye</code> keluar. Kode ini dibaca di sini dan dijalankan di Git Bash atau server Linux." },
        `<p>Untuk jadwal otomatis, perintahnya ditulis di berkas lalu dijalankan dengan <code>-b</code> (mode batch: perintah dibaca dari daftar, tanpa orang):</p>`,
        { lang: "file", filename: "ambil_kurir.sftp", code: `cd keluar
ls -l
get status_2025-10-31.csv.gz masuk/
get status_2025-10-31.sha256 masuk/
bye`,
          note: "Jalankan dengan <code>sftp -i ~/.ssh/kurir -b ambil_kurir.sftp tokokita@sftp.kurir.example</code>. Dalam mode batch tidak ada orang yang mengetik kata sandi, jadi kunci wajib dipakai. Kalau <code>get</code>, <code>put</code>, <code>cd</code>, <code>ls</code>, atau <code>rm</code> gagal, sftp berhenti, sehingga penjadwalmu tahu ada masalah. Awali satu perintah dengan <code>-</code> kalau kegagalannya boleh dilewati." },
        `<p>Perintah lain yang sering dipakai: <code>rename lama baru</code>, <code>rm</code>, dan <code>reget</code> (atau <code>get -a</code>) untuk melanjutkan unduhan yang terputus.</p>
<h3>Jangan matikan pemeriksaan kunci server</h3>
<p>Saat pertama masuk, ssh bertanya apakah sidik jari kunci server itu kamu percaya, lalu menyimpannya di berkas <code>known_hosts</code>, di folder <code>.ssh</code> milik akun yang menjalankannya. Penjadwal tidak bisa menjawab pertanyaan, dan banyak tutorial menyarankan <code>StrictHostKeyChecking=no</code>. Dengan nilai itu, sambungan tetap diteruskan walaupun kunci server berubah, yang bisa berarti ada yang menyamar. Cocokkan sidik jari dari kurir sekali lewat telepon atau dokumen resmi, simpan ke <code>known_hosts</code> mesin pipeline, dan biarkan pengaturannya.</p>
<aside class="jebak"><p>Jangan pernah menaruh kunci pribadi di repository. Simpan di penyimpan rahasia atau di mesin pipeline saja, dan minta kurir membatasi akun itu ke satu folder.</p></aside>`,
      ],
      cek: {
        q: "Skrip pengambilan gagal dengan pesan bahwa kunci server berubah. Apa tindakan yang benar?",
        opsi: [
          { t: "Berhenti dan tanyakan ke kurir apakah server mereka diganti", benar: true, kenapa: "Perubahan bisa karena server dipasang ulang, bisa juga penyamar. Hanya pemiliknya yang bisa memastikan lewat jalur lain." },
          { t: "Tambahkan StrictHostKeyChecking=no", kenapa: "Sambungan akan diteruskan ke server mana pun, termasuk yang menyamar." },
          { t: "Hapus known_hosts lalu jalankan lagi", kenapa: "Menghapus catatan lama berarti percaya kunci baru tanpa memeriksanya." },
        ],
      },
      latihan: ["pipe-08-02"],
    },
    {
      title: "Berkasnya ada. Apakah sudah lengkap?",
      topik: "gzip, checksum, SHA-256",
      isi: [
        `<p>Suatu pagi laporan kiriman hanya berisi 40 dari 100 baris. Sambungan terputus saat berkas diunduh, dan program memuat apa yang ada. Berkas yang setengah jadi tidak terlihat berbeda dari berkas yang utuh.</p>
<p>Kurir mengirim dua hal. Berkas data yang dimampatkan dengan <b>gzip</b> (akhiran <code>.gz</code>), dan berkas kecil berisi <b>checksum</b>: teks hasil perhitungan dari isi berkas. Kamu sudah mengenal SHA-256 sebagai sidik berkas di <a href="#pipe-01">bab 1 pipeline</a>. Bedanya, kali ini angka pembandingnya datang dari pengirim.</p>`,
        { lang: "py", code: `import gzip
import hashlib

asli = "".join(f"{n},terkirim\\n" for n in range(104487, 104587))
mampat = gzip.compress(asli.encode())
janji = hashlib.sha256(mampat).hexdigest()
terpotong = mampat[:len(mampat) // 2]

print("asli", len(asli), "byte, gzip", len(mampat), "byte")
print("utuh cocok:", hashlib.sha256(mampat).hexdigest() == janji)
print("terpotong cocok:", hashlib.sha256(terpotong).hexdigest() == janji)
try:
    gzip.decompress(terpotong)
except (EOFError, OSError) as err:
    print("gzip menolak:", type(err).__name__)`,
          note: "Seratus baris itu menyusut jauh karena isinya berulang. Berkas yang terpotong gagal di dua pemeriksaan. Berkas gzip menyimpan pemeriksa sendiri, jadi isi yang rusak atau terpotong ditolak saat dibuka. Checksum dari pengirim menangkap lebih banyak: ia membandingkan berkasmu dengan berkas di pihak mereka, sehingga berkas utuh yang salah kirim pun ketahuan." },
        `<p><code>gzip.compress</code> dan <code>gzip.decompress</code> bekerja di memori. Untuk berkas, <code>gzip.open(path, "rt", encoding="utf-8")</code> memberi teks baris demi baris tanpa membuka semuanya sekaligus. pandas juga membaca <code>.csv.gz</code> langsung dari akhiran namanya.</p>
<h3>Tiga pemeriksaan sebelum memuat</h3>
<ol class="alur"><li>berkas penanda ada <small>pengirim selesai menulis</small></li><li>checksum cocok <small>isi tidak rusak</small></li><li>jumlah baris cocok <small>tidak ada yang kurang</small></li></ol>
<p>Pengirim yang baik menulis ke nama sementara, misalnya <code>.part</code>, lalu mengganti namanya setelah selesai, atau menaruh berkas penanda terakhir. Mintalah salah satunya. Tanpa itu kamu bisa mengambil berkas yang masih ditulis.</p>
<p>Checksum membuktikan berkas sama dengan yang dihitung pengirim. Ia tidak membuktikan isinya benar, dan tidak membuktikan siapa pengirimnya, karena siapa pun yang bisa mengganti berkas juga bisa mengganti angkanya.</p>`,
      ],
      cek: {
        q: "Checksum cocok, tetapi berkas kurir berisi 40 baris padahal berkas penanda menyebut 100. Apa yang paling mungkin?",
        opsi: [
          { t: "Pengirim sendiri menghasilkan 40 baris", benar: true, kenapa: "Checksum dihitung dari berkas yang ada di pihak pengirim. Kalau isinya sudah kurang di sana, angkanya tetap cocok, jadi jumlah baris perlu diperiksa terpisah." },
          { t: "Unduhanmu terputus di tengah", kenapa: "Unduhan yang terputus membuat checksum tidak cocok." },
          { t: "Berkas gzip rusak saat dibuka", kenapa: "Kalau rusak, gzip menolaknya atau checksum berbeda." },
        ],
      },
      latihan: ["pipe-08-03", "pipe-08-04"],
    },
    {
      title: "Harga pesaing ada di halaman web",
      topik: "scraping, robots.txt",
      isi: [
        `<p>Tim pemasaran minta harga toko sebelah setiap minggu. Mereka menampilkannya di halaman web, dan tidak ada tombol unduh. Mengambil data dengan membaca halaman seperti itu disebut <b>scraping</b>.</p>
<p>Sebelum menulis kode, jawab dulu: boleh atau tidak? Urutannya:</p>
<ol class="alur"><li>cari API atau unduhan resmi <small>paling stabil</small></li><li>baca syarat layanan <small>ada larangan otomatis?</small></li><li>baca robots.txt <small>bagian mana dihindari</small></li><li>tanya pemiliknya <small>kalau ragu</small></li></ol>
<p>Berkas <b>robots.txt</b> ada di akar situs. Isinya permintaan kepada program otomatis: alamat mana yang tidak boleh diambil. Standarnya (RFC 9309) menyatakan aturan itu bukan izin akses dan bukan pengaman. Situs tidak bisa memaksa lewat berkas ini, dan lolos dari robots.txt belum berarti kamu diizinkan secara hukum atau menurut syarat layanannya. Data pribadi punya aturan sendiri.</p>
<p>Python punya pembacanya di modul <code>urllib.robotparser</code>:</p>`,
        { lang: "py", code: `from urllib.robotparser import RobotFileParser

isi = """User-agent: *
Allow: /akun/bantuan/
Disallow: /akun/
Disallow: /cari
Crawl-delay: 10
"""
r = RobotFileParser()
r.parse(isi.splitlines())
for alamat in ["/harga", "/akun/saya", "/akun/bantuan/kontak", "/cari?q=sapu"]:
    print(alamat, r.can_fetch("tokokita-bot", "https://toko-sebelah.example" + alamat))
print("jeda diminta:", r.crawl_delay("tokokita-bot"), "detik")`,
          note: "<code>parse</code> menerima daftar baris. Di program sungguhan, <code>set_url(...)</code> lalu <code>read()</code> mengunduhnya. <code>can_fetch</code> menjawab per alamat, dengan nama program pemanggil (user agent)." },
        `<p>Aturan <code>Allow</code> ditaruh di atas <code>Disallow: /akun/</code> karena pustaka ini, di versi yang dipakai Dojo, memakai aturan pertama yang cocok, sedangkan RFC meminta aturan yang paling panjang cocok yang menang. Tulis aturan yang tidak bergantung urutan, dan jangan menganggap semua pustaka sama.</p>
<p>Standar itu juga mengatur kalau robots.txt tidak bisa diambil: kode 4xx berarti tidak ada batasan, sedangkan 5xx berarti anggap seluruh situs terlarang. Salinan yang kamu simpan sebaiknya tidak dipakai lebih dari 24 jam. <code>Crawl-delay</code> di atas tidak termasuk standar, tetapi menghormatinya adalah sopan santun yang murah.</p>
<aside class="kerja"><p>Kalau boleh mengambil: pakai user agent yang jujur dengan kontak tim, beri jeda, ambil hanya yang perlu, simpan halaman mentahnya, dan berhenti begitu pemilik situs memintanya.</p></aside>`,
      ],
      cek: {
        q: "robots.txt tidak melarang <code>/harga</code>, tetapi syarat layanan situs melarang pengambilan otomatis. Bolehkah dijalankan?",
        opsi: [
          { t: "Tidak, syarat layanan tetap berlaku", benar: true, kenapa: "robots.txt hanya permintaan teknis untuk program. Ia tidak membatalkan syarat yang melarang." },
          { t: "Boleh, robots.txt yang menentukan", kenapa: "Standarnya sendiri menyebut aturan itu bukan izin akses." },
          { t: "Boleh kalau jedanya panjang", kenapa: "Jeda mengurangi beban server, tidak mengubah larangan." },
        ],
      },
      latihan: ["pipe-08-05"],
    },
    {
      title: "Mengambil angka dari HTML",
      topik: "HTML, html.parser",
      isi: [
        `<p>Izin tertulis sudah didapat. Halaman harga berbentuk <b>HTML</b>: teks bertanda, dengan unsur seperti <code>&lt;td&gt;</code> (sel tabel) yang diapit tag pembuka dan penutup. Modul <code>html.parser</code> membaca tag satu per satu dan memanggil methodmu. Kamu membuat class turunan <code>HTMLParser</code>:</p>`,
        { lang: "py", code: `from html.parser import HTMLParser

class Harga(HTMLParser):
    def __init__(self):
        super().__init__()
        self.baris, self.sel = [], None

    def handle_starttag(self, tag, attrs):
        if tag == "tr":
            self.baris.append([])
        if tag == "td" and dict(attrs).get("class") in ("nama", "harga"):
            self.sel = ""

    def handle_data(self, data):
        if self.sel is not None:
            self.sel += data

    def handle_endtag(self, tag):
        if tag == "td" and self.sel is not None:
            self.baris[-1].append(self.sel.strip())
            self.sel = None

halaman = """<table>
<tr><th>Barang</th><th>Harga</th></tr>
<tr><td class="nama">Matras Yoga</td><td class="harga">Rp 189.000</td></tr>
<tr><td class="nama">Tali Skipping &amp; Tas</td><td class="harga">Rp 45.500</td></tr>
</table>"""

p = Harga()
p.feed(halaman)
for b in p.baris:
    if b:
        print(b[0], "|", int(b[1].replace("Rp", "").replace(".", "").strip()))`,
          note: "<code>attrs</code> datang sebagai daftar pasangan, maka diubah menjadi dict. <code>&amp;amp;</code> sudah diterjemahkan menjadi <code>&amp;</code> karena pengubahan itu aktif secara bawaan. Baris judul tidak berisi <code>td</code>, jadi daftarnya kosong dan dilewati. Titik ribuan dibuang sebelum menjadi angka." },
        `<p>Parser ini tidak memeriksa apakah tag penutup cocok dengan pembukanya, dan tidak memanggil penutup untuk unsur yang ditutup diam-diam. HTML yang berantakan bisa menghasilkan hasil aneh tanpa error.</p>
<h3>Halaman bisa berubah kapan saja</h3>
<p>Pemilik situs tidak berjanji apa pun soal struktur halamannya. Kalau mereka mengganti <code>class="harga"</code> menjadi <code>class="price"</code>, programmu tidak error. Ia hanya menemukan nol harga. Karena itu pipeline scraping wajib gagal keras kalau hasilnya kosong atau jumlahnya jauh berbeda dari biasanya.</p>
<p>Pustaka pihak ketiga seperti BeautifulSoup lebih nyaman untuk mencari unsur, tetapi rapuhnya sama, karena yang rapuh adalah ketergantungan pada tampilan.</p>`,
      ],
      cek: {
        q: "Skrip scraping kemarin mendapat 120 harga. Hari ini 0, tanpa error. Apa yang paling tepat dilakukan pipeline?",
        opsi: [
          { t: "Gagal dan memberi tahu pemilik pipeline", benar: true, kenapa: "Nol harga hampir pasti berarti halamannya berubah atau diblokir, dan data lama tidak boleh ditimpa dengan kosong." },
          { t: "Menyimpan hasil kosong apa adanya", kenapa: "Laporan akan menganggap pesaing tidak menjual apa pun, tanpa ada yang tahu." },
          { t: "Mengulang terus sampai dapat angka", kenapa: "Kalau struktur halaman berubah, mengulang tidak mengubah apa-apa dan membebani situs." },
        ],
      },
      latihan: ["pipe-08-06"],
    },
    {
      title: "Katalog pemasok datang sebagai XML",
      topik: "XML, namespace",
      isi: [
        `<p>Pemasok mengirim katalog berbentuk <b>XML</b>, teks bertanda seperti HTML tetapi namanya dibuat sendiri oleh pembuatnya. Unsur saling membungkus. Keterangan kecil ditulis sebagai atribut, misalnya <code>mata="IDR"</code>.</p>`,
        { lang: "file", filename: "katalog.xml", code: `<?xml version="1.0" encoding="UTF-8"?>
<k:katalog xmlns:k="urn:pemasok:katalog" xmlns:s="urn:pemasok:stok">
  <k:barang sku="TK-10007">
    <k:nama>Earphone Bluetooth</k:nama>
    <k:harga mata="IDR">310000</k:harga>
    <s:sisa>12</s:sisa>
  </k:barang>
  <k:barang sku="TK-10014">
    <k:nama>Earbuds TWS</k:nama>
    <k:harga mata="IDR">171000</k:harga>
  </k:barang>
</k:katalog>` },
        `<p>Awalan <code>k:</code> dan <code>s:</code> adalah singkatan untuk <b>namespace</b>, alamat pembeda yang ditulis di <code>xmlns:</code>. Tujuannya supaya <code>harga</code> milik pemasok tidak tertukar dengan <code>harga</code> milik pihak lain. Alamatnya tidak perlu bisa dibuka. Yang penting teksnya persis sama.</p>
<p>Modul <code>xml.etree.ElementTree</code> menulis ulang awalan menjadi bentuk <code>{alamat}nama</code>. Lebih enak memberi kamus awalan ke <code>findall</code> dan <code>find</code>:</p>`,
        { lang: "py", code: `import xml.etree.ElementTree as ET

xml = """<k:katalog xmlns:k="urn:pemasok:katalog" xmlns:s="urn:pemasok:stok">
<k:barang sku="TK-10007"><k:nama>Earphone Bluetooth</k:nama><k:harga mata="IDR">310000</k:harga><s:sisa>12</s:sisa></k:barang>
<k:barang sku="TK-10014"><k:nama>Earbuds TWS</k:nama><k:harga mata="IDR">171000</k:harga></k:barang>
</k:katalog>"""
akar = ET.fromstring(xml)
ns = {"k": "urn:pemasok:katalog", "s": "urn:pemasok:stok"}

print("tanpa namespace:", akar.findall("barang"))
print("tag asli:", akar[0].tag)
for b in akar.findall("k:barang", ns):
    harga = b.find("k:harga", ns)
    sisa = b.findtext("s:sisa", default="tidak ada", namespaces=ns)
    print(b.get("sku"), b.findtext("k:nama", namespaces=ns), int(harga.text), harga.get("mata"), sisa)`,
          note: "Baris pertama hasil memperlihatkan kesalahan yang sering terjadi: mencari <code>barang</code> tanpa awalan mengembalikan daftar kosong, tanpa error. <code>find</code> mengembalikan <code>None</code> kalau unsurnya tidak ada, jadi membaca <code>.text</code> darinya akan gagal. <code>findtext</code> dengan <code>default</code> lebih aman untuk unsur yang boleh hilang." },
        `<h3>Berkas besar dan berkas tidak dipercaya</h3>
<p><code>ET.parse(path)</code> memuat seluruh berkas ke memori. Untuk katalog besar, <code>ET.iterparse(path)</code> memberi unsur satu per satu saat tag penutupnya terbaca. Panggil <code>unsur.clear()</code> sesudah selesai, karena pohonnya tidak dibuang otomatis.</p>
<p>Dokumentasi Python memperingatkan bahwa XML dari pihak tak dipercaya bisa dipakai menyerang, misalnya "billion laughs": definisi kecil yang mengembang menjadi raksasa dan menghabiskan memori. Perbarui Python beserta pengurai XML di bawahnya (Expat), batasi ukuran berkas yang diterima, dan baca halaman keamanan XML sebelum menerima XML dari publik.</p>`,
      ],
      cek: {
        q: "<code>akar.findall(\"barang\")</code> mengembalikan daftar kosong padahal berkasnya penuh barang. Apa sebabnya yang paling mungkin?",
        opsi: [
          { t: "Unsurnya berada di namespace", benar: true, kenapa: "Nama lengkapnya {alamat}barang. Sertakan awalan dan kamus namespace saat mencari." },
          { t: "XML-nya terlalu besar untuk fromstring", kenapa: "Kalau kehabisan memori akan muncul error, bukan daftar kosong." },
          { t: "findall hanya mencari atribut", kenapa: "findall mencari unsur anak. Atribut dibaca dengan get." },
        ],
      },
      latihan: ["pipe-08-07"],
    },
    {
      title: "Log server: satu baris, banyak isi",
      topik: "log, regex",
      isi: [
        `<p>Tim toko online minta tahu halaman mana yang sering gagal. Sumbernya <b>log</b> server web: berkas teks, satu baris per permintaan. Bentuknya teratur tetapi bukan CSV. Contoh format "combined" yang umum dipakai Apache:</p>`,
        `<pre>127.0.0.1 - frank [10/Oct/2000:13:55:36 -0700] "GET /apache_pb.gif HTTP/1.0" 200 2326 "http://www.example.com/start.html" "Mozilla/4.08 [en] (Win98; I ;Nav)"</pre>`,
        `<p>Urutannya: alamat IP, dua keterangan identitas (tanda <code>-</code> berarti kosong), waktu dengan selisih zona, baris permintaan, kode status, ukuran dalam byte, halaman asal, dan program pemanggil. Nama ini sudah dipakai di dokumentasi resminya, tetapi setiap server boleh mengubah formatnya, jadi baca berkas pengaturannya.</p>
<p>Spasi muncul di dalam tanda kutip dan kurung siku, sehingga <code>split(" ")</code> memecah di tempat yang salah. Regex dengan grup bernama, yang kamu kenal dari <a href="#sql-16">bab regex</a>, lebih tepat:</p>`,
        { lang: "py", code: `import re

pola = re.compile(r'(?P<ip>\\S+) \\S+ \\S+ \\[(?P<waktu>[^\\]]+)\\] '
                  r'"(?P<metode>\\S+) (?P<path>\\S+) [^"]*" (?P<status>\\d{3}) (?P<byte>\\d+|-)')
baris = [
    '10.0.0.5 - - [31/Oct/2025:08:12:01 +0700] "GET /produk/TK-10427 HTTP/1.1" 200 5120',
    '10.0.0.9 - - [31/Oct/2025:08:12:09 +0700] "POST /checkout HTTP/1.1" 500 -',
    'Server dinyalakan ulang',
]
ditolak = []
for b in baris:
    m = pola.match(b)
    if not m:
        ditolak.append(b)
        continue
    d = m.groupdict()
    print(d["path"], d["status"], 0 if d["byte"] == "-" else int(d["byte"]))
print("tidak cocok:", ditolak)`,
          note: "<code>\\S+</code> berarti deretan tanpa spasi, <code>[^\\]]+</code> semua karakter sampai kurung siku tutup. Tanda <code>-</code> di kolom ukuran perlu diubah sendiri menjadi 0. Baris yang tidak cocok dikumpulkan, bukan dibuang diam-diam." },
        `<p>Hitung dan laporkan jumlah baris yang tidak cocok. Kalau biasanya 1 dari 10.000 lalu tiba-tiba separuh, format log berubah. Waktu di log membawa selisih zona (<code>+0700</code>), jadi ubah ke UTC sebelum digabung dengan data lain, seperti yang kamu pelajari tentang zona waktu.</p>
<p>Log bisa berisi alamat IP dan isi pencarian, yang bisa mengenali orang. Ambil kolom yang diperlukan saja, dan jangan menyalin log mentah ke tempat yang dibaca banyak orang.</p>`,
      ],
      cek: {
        q: "Kemarin 3 baris log tidak cocok dengan polamu. Hari ini 48.000 baris. Apa kesimpulan pertama yang masuk akal?",
        opsi: [
          { t: "Format log di server berubah", benar: true, kenapa: "Lonjakan sebesar itu biasanya berasal dari pengaturan format yang diganti. Bandingkan satu baris baru dengan polamu." },
          { t: "Regex-mu rusak karena dijalankan terlalu lama", kenapa: "Regex tidak berubah sendiri. Yang berubah hampir selalu datanya." },
          { t: "Server diserang, abaikan", kenapa: "Belum ada bukti serangan, dan baris yang diabaikan berarti data hilang." },
        ],
      },
      latihan: ["pipe-08-08"],
    },
    {
      title: "Keuangan mengirim Excel",
      topik: "Excel, xlsx",
      isi: [
        `<p>Tim keuangan membawa daftar harga pemasok dalam <b>Excel</b>. Berkas <code>.xlsx</code> sebenarnya sebuah arsip zip berisi banyak berkas XML. Lembar kerjanya salah satunya. Membuat bagian kecilnya sendiri memperlihatkan jebakannya:</p>`,
        { lang: "py", code: `import zipfile
import io
import xml.etree.ElementTree as ET
from datetime import date, timedelta

lembar = """<worksheet><sheetData>
<row r="1"><c r="A1" t="inlineStr"><is><t>SKU</t></is></c><c r="B1" t="inlineStr"><is><t>Berlaku</t></is></c></row>
<row r="2"><c r="A2" t="inlineStr"><is><t>TK-10007</t></is></c><c r="B2"><v>45961</v></c></row>
</sheetData></worksheet>"""
buf = io.BytesIO()
with zipfile.ZipFile(buf, "w") as z:
    z.writestr("xl/worksheets/sheet1.xml", lembar)

with zipfile.ZipFile(buf) as z:
    print(z.namelist())
    akar = ET.fromstring(z.read("xl/worksheets/sheet1.xml"))
nilai = akar.find(".//c[@r='B2']/v").text
print("isi sel B2:", nilai)
print("artinya:", date(1899, 12, 30) + timedelta(days=int(nilai)))`,
          note: "Di dalam berkas, tanggal tersimpan sebagai angka urut, bukan teks tanggal. Tampilan 31/10/2025 hanyalah format selnya. Angka mulai 1899-12-30 cocok dengan sistem tanggal 1900 untuk tanggal masa kini. Excel juga punya sistem 1904, dan selisih keduanya 1.462 hari, jadi salah memilih membuat tanggal meleset empat tahun." },
        `<p>Untuk membaca berkas asli, pakai <code>pandas.read_excel</code> dengan <code>sheet_name</code>, <code>header</code>, dan <code>dtype</code>. Ia memerlukan pustaka tambahan (misalnya openpyxl) yang tidak ada di Dojo, jadi bagian ini dibaca saja:</p>`,
        { lang: "file", filename: "baca_excel.py", code: `import pandas as pd

harga = pd.read_excel("harga.xlsx", sheet_name="Daftar", header=0, dtype={"SKU": str})` },
        `<h3>Batas yang perlu kamu ketahui</h3>
<div class="tw"><table class="t"><tr><th>Hal</th><th>Batasnya atau jebakannya</th></tr><tr><td>Ukuran lembar</td><td>1.048.576 baris dan 16.384 kolom. Data lebih dari itu tidak muat di satu lembar.</td></tr><tr><td>Presisi angka</td><td>15 digit. Nomor rekening panjang yang diketik sebagai angka kehilangan digit terakhirnya. Simpan sebagai teks.</td></tr><tr><td>Isi satu sel</td><td>32.767 karakter.</td></tr><tr><td>Tampilan manusia</td><td>Sel digabung, judul dua baris, warna sebagai keterangan, total di bawah data. Semua itu merusak pembacaan otomatis.</td></tr></table></div>
<p>Terima Excel kalau terpaksa, tetapi baca dengan aturan ketat: nama lembar tertentu, judul kolom yang harus persis, tipe setiap kolom, dan gagal kalau ada yang berbeda. Lebih baik lagi minta CSV atau, paling baik, akses API atau ekspor dari sistem asalnya.</p>`,
      ],
      cek: {
        q: "Nomor pelanggan 17 digit dari Excel masuk ke databasemu dengan dua digit terakhir menjadi nol. Di mana kemungkinan hilangnya?",
        opsi: [
          { t: "Di Excel, karena disimpan sebagai angka", benar: true, kenapa: "Excel hanya menyimpan 15 digit angka. Identitas harus diketik sebagai teks sejak awal, sebab digit yang hilang tidak bisa dipulihkan." },
          { t: "Di database, karena tipenya bigint", kenapa: "bigint menampung sampai 19 digit dengan utuh." },
          { t: "Di zip, saat berkas dimampatkan", kenapa: "Pemampatan tidak mengubah isi berkas." },
        ],
      },
      latihan: ["pipe-08-09"],
    },
    {
      title: "Pemasok lain hanya punya PDF",
      topik: "PDF",
      isi: [
        `<p>Pemasok kecil mengirim tagihan sebagai <b>PDF</b>. Di layar terlihat tabel rapi. Di dalam berkasnya tidak ada tabel: yang tersimpan adalah potongan teks beserta koordinatnya di halaman. Dokumentasi pustaka pypdf menyebutnya terus terang, PDF tidak punya lapisan makna. Ia tidak tahu mana judul, mana sel, mana catatan kaki.</p>
<p>Program yang mengekstrak harus menebak baris dari posisi. Tiruannya, dengan satu harga yang posisinya naik sedikit karena huruf tebal:</p>`,
        { lang: "py", code: `potongan = [  # (x, y, teks), y makin besar makin ke atas halaman
    (50, 700, "Matras"), (200, 700, "2"), (300, 700, "189.000"),
    (50, 680, "Tali"), (200, 680, "1"), (300, 683, "45.500"),
]
baris = {}
for x, y, teks in potongan:
    baris.setdefault(y, []).append((x, teks))
for y in sorted(baris, reverse=True):
    print(y, [t for x, t in sorted(baris[y])])`,
          note: "Harga 45.500 menjadi baris sendiri di y=683, terlepas dari nama barangnya. Pustaka sungguhan memberi toleransi, tetapi toleransi yang terlalu longgar menyatukan dua baris. Tidak ada angka yang pas untuk semua dokumen." },
        `<p>PDF hasil pindaian lebih parah lagi: isinya gambar, sehingga tidak ada teks untuk diambil. Butuh OCR (pengenalan huruf dari gambar), dan OCR bisa salah baca angka. pypdf menyatakan dirinya bukan OCR.</p>
<p>Membaca PDF dengan pypdf (dibaca, tidak jalan di Dojo):</p>`,
        { lang: "file", filename: "baca_pdf.py", code: `from pypdf import PdfReader

halaman = PdfReader("tagihan.pdf").pages[0]
print(halaman.extract_text())` },
        `<p>Yang keluar adalah teks, bukan tabel. Kalau angkanya dipakai untuk uang, tambahkan pemeriksaan: jumlah baris harus sama dengan total di dokumen, dan kalau tidak, tahan untuk diperiksa orang.</p>
<p>Sering kali jalan tercepat adalah meminta bentuk lain. Contoh pesan:</p>
<blockquote class="tiket" lang="en"><b>You, email</b><p>Hi, could you send this price list as a CSV or give us API access? PDF extraction can silently drop or misread numbers, and we'd rather not risk a wrong price on your products.</p></blockquote>
<p>Artinya: kami minta CSV atau API, karena ekstraksi PDF bisa diam-diam menghilangkan atau salah membaca angka. Alasan yang menyangkut kepentingan pemasok sendiri (harga barang mereka) lebih sering dikabulkan.</p>`,
      ],
      cek: {
        q: "Skripmu membaca tabel dari PDF pindaian dan hasilnya teks kosong. Apa penyebabnya?",
        opsi: [
          { t: "Halamannya gambar, tidak berisi teks", benar: true, kenapa: "Pindaian menyimpan gambar. Perlu OCR, dengan pemeriksaan hasil, atau minta berkas aslinya." },
          { t: "PDF-nya rusak dan harus diunduh ulang", kenapa: "Berkas rusak biasanya memunculkan error saat dibuka, bukan teks kosong." },
          { t: "Ada terlalu banyak halaman", kenapa: "Jumlah halaman tidak membuat teks satu halaman menjadi kosong." },
        ],
      },
      latihan: ["pipe-08-10"],
    },
    {
      title: "Penyedia pembayaran yang menghubungimu",
      topik: "webhook, HMAC",
      isi: [
        `<p>Status pembayaran berubah kapan saja. Bertanya setiap menit ke penyedia boros dan tetap terlambat. Sebagai gantinya mereka mengirim permintaan HTTP ke alamat milikmu setiap ada kejadian. Ini <b>webhook</b>: kebalikan dari API biasa, pengirim yang memulai.</p>
<p>Masalahnya, alamat itu terbuka. Siapa pun yang menemukannya bisa mengirim "pesanan 104491 lunas". Karena itu penyedia menandatangani setiap kiriman dengan <b>HMAC</b>: perhitungan dari isi pesan dan kata rahasia yang hanya kalian berdua tahu. Kamu menghitung ulang, lalu membandingkan.</p>
<p>Modul <code>hmac</code> menghitungnya. Nilai contoh ini berasal dari dokumentasi GitHub tentang memvalidasi webhook, jadi kamu bisa memeriksa kodemu benar:</p>`,
        { lang: "py", code: `import hashlib
import hmac

rahasia = b"It's a Secret to Everybody"
badan = b"Hello, World!"
hasil = "sha256=" + hmac.new(rahasia, badan, hashlib.sha256).hexdigest()
header = "sha256=757107ea0eb2509fc211221cce984b8a37570b6d7586c22c46f4379c8b043e17"

print(hasil)
print("sah:", hmac.compare_digest(hasil, header))`,
          note: "GitHub mengirim tanda tangan itu di header <code>X-Hub-Signature-256</code>. Penyedia lain memakai nama header dan susunan sendiri, jadi ikuti dokumentasi mereka." },
        `<p>HMAC berarti kode pemeriksa pesan berbasis hash: hash seperti SHA-256, dicampur kata rahasia. Checksum biasa bisa dihitung siapa saja, sedangkan HMAC hanya bisa dihitung oleh yang memegang rahasianya. Itu sebabnya HMAC membuktikan pengirim, dan checksum tidak.</p>
<p><code>compare_digest</code> dipakai, bukan <code>==</code>. Perbandingan biasa berhenti di karakter pertama yang berbeda, sehingga lama waktunya bocor dan bisa dipakai menebak tanda tangan. <code>compare_digest</code> dirancang tidak bocor lewat waktu.</p>
<h3>Tanda tangan dihitung dari byte mentah</h3>`,
        { lang: "py", setup: TANDA, siap: "fungsi <code>tanda_tangan(badan)</code> dengan kata rahasia latihan", code: `import json

mentah = b'{"order_id": 104491, "status": "success", "amount": 98800}'
header = tanda_tangan(mentah)
ulang = json.dumps(json.loads(mentah), separators=(",", ":")).encode()

print("byte asli sah:", hmac.compare_digest(tanda_tangan(mentah), header))
print("sesudah dibaca lalu ditulis ulang:", hmac.compare_digest(tanda_tangan(ulang), header))
print("isi diubah:", hmac.compare_digest(tanda_tangan(mentah.replace(b"98800", b"988000")), header))`,
          note: "JSON yang diurai lalu ditulis ulang isinya sama, tetapi byte-nya berbeda (spasi hilang), jadi tanda tangannya tidak cocok. Periksa byte persis seperti diterima, baru urai." },
      ],
      cek: {
        q: "Webhook sah selalu ditolak programmu. Kamu mengurai badan menjadi dict, lalu menghitung HMAC dari <code>json.dumps(dict)</code>. Apa yang harus diubah?",
        opsi: [
          { t: "Hitung dari byte yang diterima", benar: true, kenapa: "Susunan spasi dan urutan bisa berbeda setelah ditulis ulang, sedangkan penyedia menghitung dari byte aslinya." },
          { t: "Ganti compare_digest dengan ==", kenapa: "Teksnya memang berbeda, jadi == juga gagal, dan membuka celah waktu." },
          { t: "Buang tanda tangan dan percaya alamatnya", kenapa: "Siapa pun yang tahu alamatnya bisa mengirim kejadian palsu." },
        ],
      },
      latihan: ["pipe-08-11"],
    },
    {
      title: "Kiriman yang sama datang dua kali",
      topik: "webhook ulang, idempoten",
      isi: [
        `<p>Di hari sibuk, keuangan melihat pembayaran dobel. Penyedia mengirim kejadian yang sama dua kali karena balasanmu terlambat. Dokumentasi Stripe menyatakan kejadian yang sama bisa sampai lebih dari sekali, dan urutan kedatangan tidak dijamin. GitHub menganggap kiriman gagal kalau tidak dibalas 2xx dalam 10 detik.</p>
<p>Akibatnya, penerima yang baik menyimpan dan membalas dulu, lalu mengolah belakangan:</p>
<ol class="alur"><li>periksa tanda tangan <small>byte mentah</small></li><li>simpan mentahnya <small>ke antrean atau tabel</small></li><li>balas 2xx <small>cepat</small></li><li>olah <small>di belakang</small></li></ol>
<p>Kiriman kembar ditahan dengan kunci pada nomor kejadian. Upsert yang kamu kenal dari <a href="#sql-20">bab transaksi</a> cukup. Peragaan dengan <code>sqlite3</code>:</p>`,
        { lang: "py", code: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("create table kejadian (id_kejadian text primary key, order_id integer, status text, waktu text)")

def terima(db, id_kejadian, order_id, status, waktu):
    cur = db.execute("insert into kejadian values (?, ?, ?, ?) on conflict (id_kejadian) do nothing",
                     (id_kejadian, order_id, status, waktu))
    return "disimpan" if cur.rowcount == 1 else "kembar, diabaikan"

print(terima(db, "evt_1", 104491, "success", "2025-10-31 16:02"))
print(terima(db, "evt_1", 104491, "success", "2025-10-31 16:02"))
print(db.execute("select count(*) from kejadian").fetchone()[0])`,
          note: "Tanda <code>?</code> diisi dengan nilai oleh pustaka, jadi teks kiriman tidak pernah menjadi bagian perintah SQL. Nomor kejadian unik, sehingga kiriman kedua tidak menambah baris." },
        `<h3>Urutan yang terbalik</h3>
<p>Kalau <code>refunded</code> tiba sebelum <code>success</code>, menyimpan "status terakhir yang datang" menghasilkan status yang salah. Simpan semua kejadian dengan waktunya, lalu hitung status dari waktu kejadian terbaru. Stripe bahkan menyarankan tidak memakai waktu pembuatan kejadian di layanannya untuk menentukan urutan, jadi untuk keputusan penting, tanyakan status terkini lewat API.</p>`,
        { lang: "py", setup: KOTAK, siap: "database <code>db</code> dengan tabel <code>kejadian</code> dan fungsi <code>terima(...)</code>", code: `terima(db, "evt_2", 104492, "refunded", "2025-10-31 17:30")
terima(db, "evt_1", 104492, "success", "2025-10-31 17:01")
for baris in db.execute("select status, waktu from kejadian where order_id = 104492 order by waktu desc"):
    print(*baris)`,
          note: "Yang tiba belakangan adalah <code>success</code>, tetapi waktunya lebih lama. Baris teratas, <code>refunded</code>, yang benar." },
        `<h3>Kiriman lama yang diputar ulang</h3>
<p>Orang yang merekam satu kiriman sah bisa mengirimnya lagi. Stripe menyertakan waktu di header tanda tangan dan pustakanya menolak yang lebih tua dari 5 menit secara bawaan. GitHub memberi nomor kiriman di header <code>X-GitHub-Delivery</code> untuk dipakai sebagai kunci anti kembar. Dan selalu sediakan cara mengambil ulang kejadian yang terlewat, sebab server-mu pasti pernah mati.</p>`,
      ],
      cek: {
        q: "Penerima webhook-mu memproses pembayaran dulu (20 detik), baru membalas 200. Apa risikonya?",
        opsi: [
          { t: "Penyedia menganggap gagal lalu mengirim ulang", benar: true, kenapa: "Balasan yang lambat dianggap gagal, sehingga kejadian yang sama bisa diproses lagi. Balas dulu, olah kemudian." },
          { t: "Tanda tangannya kedaluwarsa setelah dihitung", kenapa: "Tanda tangan sudah diperiksa saat diterima." },
          { t: "Database menolak baris kedua sendiri", kenapa: "Database hanya menolak kalau ada kunci unik yang kamu pasang." },
        ],
      },
      latihan: ["pipe-08-12"],
    },
    {
      title: "Partner besar minta token, bukan kata sandi",
      topik: "OAuth, client credentials, access token",
      isi: [
        `<p>Partner marketplace punya API, tetapi tidak memberi kata sandi. Kamu didaftarkan sebagai aplikasi dan menerima <code>client_id</code> dan <code>client_secret</code>. Dengan keduanya programmu meminta <b>access token</b>, teks berumur pendek yang dilampirkan di setiap permintaan data. Aturan ini bagian dari <b>OAuth</b> 2.0.</p>
<p>Untuk program yang bertindak atas namanya sendiri, tanpa manusia yang login, alurnya disebut <b>client credentials</b>:</p>`,
        `<pre>pipeline                        server otorisasi            API data
   |  POST /token                       |                       |
   |  Basic client_id:secret            |                       |
   |  grant_type=client_credentials --> |                       |
   |  &lt;-- access_token, expires_in      |                       |
   |  GET /orders                                               |
   |  Authorization: Bearer access_token ---------------------> |
   |  &lt;-------------------------------------------- data        |</pre>`,
        `<p>Balasan token berisi <code>access_token</code>, <code>token_type</code> (biasanya <code>Bearer</code>, artinya pemegang token berhak), dan sebaiknya <code>expires_in</code> dalam detik. <code>scope</code> membatasi apa yang boleh dilakukan: minta sekecil mungkin. Di alur ini standarnya (RFC 6749) menyatakan <code>refresh_token</code> sebaiknya tidak diberikan, karena program tinggal meminta token baru. Alur ini hanya untuk aplikasi yang bisa menjaga rahasia, bukan aplikasi di ponsel atau browser.</p>`,
        { lang: "file", filename: "ambil_token.py", code: `import os
import requests

r = requests.post(
    "https://auth.partner.example/token",
    auth=(os.environ["PARTNER_ID"], os.environ["PARTNER_SECRET"]),
    data={"grant_type": "client_credentials", "scope": "orders.read"},
    timeout=30,
)
r.raise_for_status()
token = r.json()["access_token"]
pesanan = requests.get("https://api.partner.example/orders",
                       headers={"Authorization": f"Bearer {token}"}, timeout=30)`,
          note: "Rahasia diambil dari variabel lingkungan. <code>auth=(...)</code> mengirimnya lewat header <code>Authorization: Basic ...</code>, baris keterangan di permintaan HTTP. Isinya hanya diubah ke base64, tulisan yang bisa dibalik siapa saja, jadi alamatnya wajib HTTPS. Jangan menulis token di log. Kode ini untuk dibaca: menjalankannya butuh akun dari partner." },
        `<p>Access token diperlakukan seperti kata sandi sementara. Siapa pun yang memegang access token bisa memakainya sampai habis, jadi jangan menaruhnya di URL atau log.</p>
<p>Token tidak perlu diminta ulang untuk setiap permintaan. Simpan sampai hampir habis:</p>`,
        { lang: "py", code: `class Token:
    def __init__(self, minta, sekarang):
        self.minta, self.sekarang = minta, sekarang
        self.nilai, self.habis = None, 0

    def ambil(self):
        if self.sekarang() >= self.habis - 60:
            balasan = self.minta()
            self.nilai = balasan["access_token"]
            self.habis = self.sekarang() + balasan["expires_in"]
        return self.nilai

jam = [0]
diminta = []

def server_tiruan():
    diminta.append(jam[0])
    return {"access_token": f"tok-{len(diminta)}", "token_type": "Bearer", "expires_in": 3600}

t = Token(server_tiruan, lambda: jam[0])
for jam[0] in [0, 100, 3000, 3550, 3700]:
    print(jam[0], t.ambil())
print("diminta", len(diminta), "kali")`,
          note: "Jam dan server dibuat tiruan supaya bisa diuji tanpa menunggu satu jam. Selisih 60 detik mencegah token habis tepat di tengah permintaan. Kalau API tetap membalas 401 (tidak sah), buang token itu dan minta sekali lagi, jangan berulang tanpa henti." },
      ],
      cek: {
        q: "Token berlaku satu jam, dan pipeline melakukan 2.000 permintaan berurutan selama 20 menit. Berapa kali token sebaiknya diminta?",
        opsi: [
          { t: "Sekali", benar: true, kenapa: "Satu token cukup untuk seluruh rentang itu. Meminta per permintaan membebani server otorisasi dan bisa kena batas." },
          { t: "2.000 kali, satu per permintaan", kenapa: "Itu memboroskan waktu dan kuota tanpa menambah keamanan yang berarti." },
          { t: "Tidak pernah, pakai client_secret di API", kenapa: "API data menerima token. Secret hanya untuk server otorisasi." },
        ],
      },
      latihan: ["pipe-08-13"],
    },
    {
      title: "Partner yang lain memakai GraphQL",
      topik: "GraphQL, paginasi cursor",
      isi: [
        `<p>Partner lain memberi satu alamat saja. <b>GraphQL</b> membalik cara API biasa: bukan server yang menentukan kolom per endpoint, melainkan kamu yang menulis kolom mana yang diminta. Permintaannya POST berisi JSON dengan <code>query</code> (teks permintaan), <code>variables</code> (nilai yang disisipkan), dan <code>operationName</code> kalau satu teks berisi beberapa operasi.</p>`,
        { lang: "file", filename: "permintaan.graphql", code: `query Pesanan($first: Int!, $after: String) {
  orders(first: $first, after: $after) {
    edges { cursor node { orderId status } }
    pageInfo { hasNextPage endCursor }
  }
}` },
        `<p><code>$first</code> meminta jumlah baris per halaman, dan <code>$after</code> meminta baris sesudah sebuah cursor. Balasannya memakai pola "connection": <code>edges</code> berisi <code>node</code> (datanya) dan <code>cursor</code>, sedangkan <code>pageInfo</code> memberi tahu apakah masih ada halaman. Kamu sudah mengenal paginasi cursor di <a href="#pipe-02">bab API</a>. Di sini server tiruan menggantikan partner:</p>`,
        { lang: "py", setup: HALAMAN_GQL, siap: "server GraphQL tiruan <code>kirim(badan)</code> berisi pesanan 31 Oktober 2025", code: `query = "query Pesanan($first: Int!, $after: String) { ... }"
after, semua, halaman = None, [], 0
while True:
    balasan = kirim({"query": query, "variables": {"first": 5, "after": after}})
    if "errors" in balasan:
        raise RuntimeError(balasan["errors"])
    data = balasan["data"]["orders"]
    semua += [e["node"] for e in data["edges"]]
    halaman += 1
    if not data["pageInfo"]["hasNextPage"]:
        break
    after = data["pageInfo"]["endCursor"]

print(halaman, "halaman,", len(semua), "pesanan,", len({p["orderId"] for p in semua}), "nomor unik")`,
          note: "17 pesanan dalam empat halaman (5, 5, 5, lalu 2). Loop berhenti saat <code>hasNextPage</code> salah, bukan saat halaman terlihat pendek. Hitungan nomor unik memastikan tidak ada yang dobel." },
        `<h3>Status 200 belum berarti berhasil</h3>
<p>GraphQL bisa membalas dengan status 2xx walaupun ada error: selama kunci <code>data</code> tidak kosong, sebagian kolom boleh berhasil dan sebagian gagal, dengan rinciannya di <code>errors</code>. Jadi <code>raise_for_status()</code> saja tidak cukup:</p>`,
        { lang: "py", setup: HALAMAN_GQL, siap: "server GraphQL tiruan yang sama", code: `balasan = kirim({"query": "...", "variables": {"first": 500}})
print(sorted(balasan))
print(balasan["errors"][0]["message"])`,
          note: "Tidak ada kunci <code>data</code> sama sekali. Server ini tiruan, tetapi bentuk <code>errors</code> mengikuti standar GraphQL. Periksa <code>errors</code> di setiap balasan sebelum membaca <code>data</code>." },
        `<p>Partner juga biasanya membatasi seberapa dalam dan banyak yang boleh diminta. Minta hanya kolom yang dipakai, sebab itu yang membedakan GraphQL dari mengambil semuanya.</p>`,
      ],
      cek: {
        q: "Balasan berstatus 200 berisi <code>data</code> dengan 20 pesanan dan juga kunci <code>errors</code>. Apa yang sebaiknya dilakukan pipeline?",
        opsi: [
          { t: "Baca errors dulu dan putuskan sebelum memuat", benar: true, kenapa: "GraphQL bisa memberi hasil sebagian. Memuat tanpa memeriksa bisa menyimpan baris yang kolomnya hilang." },
          { t: "Muat semuanya karena statusnya 200", kenapa: "Status 2xx hanya menunjukkan permintaan diterima, bukan bahwa setiap kolom berhasil." },
          { t: "Anggap gagal total dan hapus datanya", kenapa: "Sebagian data bisa sah. Keputusannya tergantung kolom mana yang gagal." },
        ],
      },
      latihan: ["pipe-08-14"],
    },
    {
      title: "Data partner besar datang biner: Avro dan ORC",
      topik: "Avro, ORC",
      isi: [
        `<p>Berkas CSV dan JSON boros dan tidak menyimpan tipe: angka dan tanggal sama-sama teks. Partner yang mengirim jutaan baris memilih format biner. Dua yang akan kamu temui: Avro dan ORC.</p>
<h3>Avro: per baris, membawa skemanya</h3>
<p><b>Avro</b> menyimpan data baris demi baris. Skemanya ditulis dalam JSON, dan di berkas Avro (object container file) skema itu disimpan di bagian kepala, sehingga pembaca tidak perlu menebak. Datanya disusun dalam blok yang boleh dimampatkan, dipisah penanda supaya berkas besar bisa dipecah.</p>`,
        { lang: "file", filename: "pesanan.avsc", code: `{"type": "record", "name": "Pesanan", "fields": [
  {"name": "order_id", "type": "long"},
  {"name": "status",   "type": "string"},
  {"name": "voucher",  "type": ["null", "string"], "default": null}
]}` },
        `<p>Karena nama kolom ada di skema, data di dalamnya hanya nilai. Bilangan ditulis pendek dengan cara <b>zig-zag</b> (positif dan negatif berselang-seling) berpanjang berubah, teks ditulis panjang lalu isinya. Ditiru dengan Python, satu baris:</p>`,
        { lang: "py", code: `def angka(n):
    z = (n << 1) ^ (n >> 63)
    hasil = bytearray()
    while True:
        b = z & 0x7F
        z >>= 7
        hasil.append(b | 0x80 if z else b)
        if not z:
            return bytes(hasil)

def teks(s):
    b = s.encode()
    return angka(len(b)) + b

baris = angka(104491) + teks("completed") + angka(1) + teks("GRATISONGKIR")
print(baris.hex(" "))
print(len(baris), "byte")`,
          note: "Isi yang sama sebagai JSON tanpa spasi adalah 65 karakter, sedangkan di sini 27 byte. <code>angka(1)</code> di tengah memilih pilihan ke-2 (urutan 1) di daftar <code>[\"null\", \"string\"]</code>, yaitu string. Kalau vouchernya kosong, cukup <code>angka(0)</code>. Pustaka resmi (misalnya paket <code>avro</code>) mengerjakan ini untukmu." },
        `<p>Skema penulis dan pembaca boleh berbeda. Aturan pencocokannya (schema resolution): kolom yang hanya dimiliki penulis diabaikan, kolom yang hanya dimiliki pembaca diisi dari <code>default</code>-nya, dan kalau tidak punya default, gagal. Jadi kolom baru sebaiknya selalu punya default. Avro lazim untuk pesan antar layanan dan aliran data.</p>
<h3>ORC: per kolom, seperti Parquet</h3>
<p><b>ORC</b> menyimpan per kolom, dengan indeks ringkas di dalam berkas sehingga pembaca bisa melompati bagian yang tidak cocok dengan syaratnya. Ia lahir di Hive, bagian dari keluarga alat data besar Hadoop. Berkasnya dibagi beberapa <b>stripe</b>, potongan besar baris. <code>pyarrow</code> membacanya:</p>`,
        { lang: "py", code: `import io
import pyarrow as pa
import pyarrow.orc as orc

tabel = pa.table({"order_id": [104487, 104488], "status": ["completed", "returned"], "ongkir": [12000, 9000]})
buf = io.BytesIO()
orc.write_table(tabel, buf)

f = orc.ORCFile(io.BytesIO(buf.getvalue()))
print(f.schema)
print("baris", f.nrows, "stripe", f.nstripes)
print(f.read(columns=["status"]).to_pydict())`,
          note: "Skema dan tipenya ikut tersimpan, dan kamu bisa membaca satu kolom saja. Secara bawaan <code>pyarrow</code> menulis tanpa kompresi, jadi tambahkan <code>compression=\"zstd\"</code> atau lainnya kalau ukuran penting." },
        `<div class="tw"><table class="t"><tr><th>Format</th><th>Susunan</th><th>Dipilih kalau</th></tr><tr><td>CSV, JSON</td><td>teks per baris</td><td>sedikit data, perlu dibaca manusia</td></tr><tr><td>Avro</td><td>biner per baris, bawa skema</td><td>pesan dan aliran yang skemanya berubah</td></tr><tr><td>Parquet, ORC</td><td>biner per kolom</td><td>analitik yang membaca sedikit kolom dari banyak baris</td></tr></table></div>`,
      ],
      cek: {
        q: "Pemilik data menambah kolom di Avro tanpa default. Pembaca memakai skema baru untuk membaca berkas lama. Apa yang terjadi?",
        opsi: [
          { t: "Gagal dibaca", benar: true, kenapa: "Kolom yang hanya ada di skema pembaca harus punya default. Tanpa itu tidak ada nilai untuk mengisinya." },
          { t: "Kolomnya otomatis NULL", kenapa: "Avro tidak mengarang NULL. NULL hanya dipakai kalau kamu menulisnya sebagai default." },
          { t: "Kolom itu dihapus dari skema", kenapa: "Skema pembaca tidak berubah sendiri." },
        ],
      },
      latihan: ["pipe-08-15"],
    },
    {
      title: "Satu pesanan, kotak di dalam kotak",
      topik: "JSON bersarang, json_normalize",
      isi: [
        `<p>API partner mengirim pesanan sebagai JSON: pelanggan di dalam pesanan, dan daftar barang di dalam pesanan. Ini <b>JSON bersarang</b>. Gudangmu ingin tabel datar. Keputusan pertamanya: satu baris mewakili apa?</p>`,
        { lang: "py", code: `import pandas as pd

kiriman = [
    {"order_id": 104487, "customer": {"name": "Eko", "city": "Banjarmasin"}, "shipping_fee": 12000,
     "items": [{"sku": "A", "qty": 1}, {"sku": "B", "qty": 2}]},
    {"order_id": 104489, "customer": {"name": "Oki", "city": "Medan"}, "shipping_fee": 15000,
     "items": [{"sku": "C", "qty": 1}]},
]
pesanan = pd.json_normalize(kiriman)
print(list(pesanan.columns))
barang = pd.json_normalize(kiriman, record_path="items",
                           meta=["order_id", ["customer", "city"], "shipping_fee"])
print(barang.to_string(index=False))`,
          note: "Panggilan pertama meratakan kotak dict menjadi nama bertitik (<code>customer.city</code>), tetapi daftar barang tetap satu sel. Panggilan kedua memakai <code>record_path</code> untuk membuat satu baris per barang, dan <code>meta</code> membawa kolom induk. Ongkir 12.000 kini muncul dua kali." },
        `<p>Kamu baru saja meratakan JSON bersarang: setiap tingkat di dalam kotak harus diputuskan menjadi kolom atau menjadi baris. Jumlahkan <code>shipping_fee</code> di tabel barang dan hasilnya 39.000, padahal ongkir sebenarnya 27.000. Itu baris berlipat yang kamu kenal sejak JOIN. Pakai dua tabel: <code>pesanan</code> (1 baris per pesanan) dan <code>barang</code> (1 baris per barang), lalu hubungkan lewat <code>order_id</code>.</p>
<p>Kalau sebagian pesanan tidak punya kunci <code>meta</code>, bawaannya error <code>KeyError</code>. Isi <code>errors="ignore"</code> untuk mengisi kosong, tetapi hitung berapa yang kosong. <code>sep</code> mengganti titik menjadi garis bawah, dan <code>max_level</code> membatasi kedalaman.</p>
<p>Simpan juga JSON aslinya. Kalau partner menambah kunci baru, perataan yang kaku bisa membuangnya tanpa suara.</p>`,
      ],
      cek: {
        q: "Setelah diratakan per barang, total ongkir di laporan menjadi lebih besar dari tagihan kurir. Apa penyebabnya?",
        opsi: [
          { t: "Ongkir terulang di setiap baris barang", benar: true, kenapa: "Kolom milik pesanan diduplikasi per barang. Jumlahkan dari tabel pesanan." },
          { t: "json_normalize menambah angka saat meratakan", kenapa: "Ia menyalin nilai, tidak menghitung. Yang menggandakan adalah cara kamu menjumlahkannya." },
          { t: "Ada pesanan yang kembar di sumber", kenapa: "Bisa saja, tetapi ongkir berlipat sesuai jumlah barang lebih dulu dicurigai." },
        ],
      },
      latihan: ["pipe-08-16"],
    },
    {
      title: "Berkas yang masuk berubah bentuk",
      topik: "schema drift",
      isi: [
        `<p>Suatu pagi kolom hilang dari kiriman, dan pipeline tetap jalan dengan isi kosong. Perubahan bentuk data sumber tanpa pemberitahuan disebut <b>schema drift</b>. Contoh nyata di data TokoKita: kiriman kedua pesanan (<code>raw.orders_batch2</code>) tidak punya semua kolom tabel utama. Bandingkan daftarnya sebelum memuat:</p>`,
        { sql: `select column_name, 'hilang di batch' as keadaan
from (select column_name from information_schema.columns where table_schema = 'app' and table_name = 'orders'
      except
      select column_name from information_schema.columns where table_schema = 'raw' and table_name = 'orders_batch2') x;`,
          note: "Satu kolom, <code>handled_by</code>. Kalau pipeline memuat dengan menyebut nama kolom, kolom itu akan terisi kosong untuk 365 pesanan batch tanpa satu pun error." },
        `<p>Perubahan datang dalam beberapa jenis, dan reaksinya berbeda:</p>
<div class="tw"><table class="t"><tr><th>Perubahan</th><th>Reaksi yang aman</th></tr><tr><td>Kolom baru</td><td>catat, simpan mentahnya, beri tahu pemilik tabel</td></tr><tr><td>Kolom hilang atau berganti nama</td><td>tahan pemuatan</td></tr><tr><td>Tipe berubah (angka jadi teks)</td><td>tahan pemuatan</td></tr><tr><td>Arti berubah, nama sama (rupiah jadi ribuan)</td><td>hanya tertangkap oleh pemeriksaan isi</td></tr></table></div>`,
        { lang: "py", code: `kontrak = {"order_id": int, "status": str, "ongkir": int}
kiriman = [{"order_id": 104487, "status": "completed", "ongkir": 12000},
           {"order_id": 104488, "status": "returned", "ongkir": "9.000"},
           {"order_id": 104489, "status": "completed", "kurir": "JNE"}]

for k in kiriman:
    hilang = sorted(set(kontrak) - set(k))
    baru = sorted(set(k) - set(kontrak))
    salah = sorted(n for n, t in kontrak.items() if n in k and not isinstance(k[n], t))
    print(k["order_id"], "hilang", hilang, "baru", baru, "tipe", salah)`,
          note: "Daftar bentuk yang diharapkan ditulis satu kali, lalu setiap catatan dibandingkan. Baris kedua membawa ongkir teks, baris ketiga kehilangan <code>ongkir</code> dan menambah <code>kurir</code>." },
        `<p>Schema drift berbahaya karena diam: tidak ada error, hanya angka yang salah atau kosong. Untuk perubahan arti, periksa sebaran nilainya: rata-rata ongkir yang tiba-tiba seribu kali lebih kecil, atau nilai status baru. Aturan paling penting: pemeriksaan jalan <b>sebelum</b> data masuk ke tabel yang dipakai orang, bukan sesudah laporan salah dibaca.</p>`,
      ],
      cek: {
        q: "Sumber mengirim kolom baru <code>diskon</code> yang tidak ada di tabel tujuan. Apa sikap yang paling aman?",
        opsi: [
          { t: "Muat kolom lama, simpan mentahnya, beri tahu pemiliknya", benar: true, kenapa: "Data tidak hilang karena mentahnya tersimpan, dan keputusan menambah kolom dibuat sadar." },
          { t: "Buang kolom itu tanpa catatan", kenapa: "Kalau diskon ternyata memengaruhi angka, tidak ada yang tahu dan tidak ada yang bisa dipulihkan." },
          { t: "Tambahkan otomatis ke semua tabel turunan", kenapa: "Perubahan yang menyebar tanpa diperiksa bisa merusak laporan di hilir." },
        ],
      },
      latihan: ["pipe-08-17"],
    },
    {
      title: "Baris rusak: ditahan, bukan dibuang",
      topik: "karantina, dead-letter",
      isi: [
        `<p>Daftar harga pemasok (<code>raw.supplier_price_upload</code>) berisi 61 baris. Harganya ditulis sesukanya: <code>Rp 63.900</code>, <code>34,900</code>, ada juga yang kosong. Satu baris rusak tidak boleh menggagalkan 60 yang lain, dan tidak boleh hilang.</p>
<p>Baris yang tidak bisa dipakai dipindahkan ke <b>karantina</b>, tabel tersendiri yang menyimpan isi asli, alasan, dan waktu. Kamu mengenal idenya di <a href="#model-06">bab uji kualitas</a>.</p>`,
        { sql: `with bersih as (
  select row_no, sku_text, price_text,
         regexp_replace(regexp_replace(coalesce(price_text, ''), ',00$', ''), '[^0-9]', '', 'g') as angka
  from raw.supplier_price_upload
)
select case when angka = '' then 'karantina: harga kosong' else 'dimuat' end as nasib, count(*) as baris
from bersih
group by 1
order by 1;`,
          note: "Sen <code>,00</code> dibuang dulu, lalu semua yang bukan angka. 60 baris dimuat dan 1 ditahan, total 61, sama dengan yang masuk. Jumlah masuk harus selalu sama dengan jumlah dimuat ditambah jumlah ditahan." },
        `<h3>Untuk pesan: dead-letter</h3>
<p>Pesan dari webhook atau antrean yang gagal diproses sebaiknya tidak dicoba selamanya, karena ia menahan pesan di belakangnya. Setelah beberapa kali gagal, pindahkan ke <b>dead-letter</b>. Layanan antrean Amazon SQS menyediakannya: antrean terpisah, dan <code>maxReceiveCount</code> menentukan berapa kali pesan boleh diambil sebelum dipindahkan. Setelah penyebabnya dibetulkan, pesan bisa dipindahkan balik.</p>`,
        { lang: "py", code: `antrean = [{"id": "a", "amount": "98800"}, {"id": "b", "amount": "dua puluh"}, {"id": "c", "amount": "50900"}]
dead_letter, total = [], 0
for pesan in antrean:
    for coba in range(1, 4):
        try:
            total += int(pesan["amount"])
            break
        except ValueError as err:
            sebab = str(err)
    else:
        dead_letter.append({**pesan, "percobaan": coba, "sebab": sebab})

print("total", total)
print(dead_letter[0]["id"], dead_letter[0]["percobaan"], "kali")`,
          note: "<code>else</code> pada <code>for</code> jalan kalau loop selesai tanpa <code>break</code>. Pesan b dipindahkan setelah 3 percobaan, sedangkan a dan c tetap diproses. Mengulang hanya berguna untuk kesalahan sementara. Teks yang salah akan gagal terus, jadi error jenis ini boleh langsung dikirim ke dead-letter." },
        `<p>Karantina dan dead-letter hanya berguna kalau ada orang yang membacanya. Pasang peringatan saat isinya bertambah dan tunjuk siapa yang menindaklanjuti.</p>`,
      ],
      cek: {
        q: "Pemuatan 61 baris menemukan 1 baris rusak. Keputusan mana yang paling aman untuk laporan harga harian?",
        opsi: [
          { t: "Muat 60, tahan 1 dengan alasannya, beri tahu pemilik data", benar: true, kenapa: "Laporan tetap tersedia, baris rusak tidak hilang, dan ada orang yang memperbaikinya." },
          { t: "Buang baris rusak diam-diam", kenapa: "Totalnya kelihatan sah padahal ada barang yang hilang." },
          { t: "Isi harganya 0 lalu muat semua", kenapa: "Angka 0 terlihat seperti harga asli dan merusak hitungan." },
        ],
      },
      latihan: ["pipe-08-18", "pipe-08-19"],
    },
    {
      title: "Haruskah semua ini kamu tulis sendiri?",
      topik: "Airbyte, Fivetran, ELT terkelola",
      isi: [
        `<p>Manajer melihat daftar penghubung yang harus kamu rawat dan bertanya apakah tidak ada yang sudah jadi. Ada: <b>ELT terkelola</b>, layanan yang menyalin data dari sumber ke gudang lewat penghubung (connector) yang sudah dibuat. Dua nama yang sering muncul: <b>Airbyte</b> (perangkat sumber terbuka, bisa kamu jalankan di server sendiri atau disewa sebagai layanan di internet) dan <b>Fivetran</b> (layanan yang dijalankan dan dirawat penyedianya).</p>
<h3>Yang sudah mereka urus</h3>
<p>Login dan token, paginasi, batas permintaan, mengambil bertahap, jadwal, dan sebagian perubahan skema. Airbyte punya mode sinkronisasi dengan nama seperti <code>Full Refresh Overwrite</code> (ganti semua setiap kali) dan <code>Incremental Append + Deduped</code> (tambah yang baru lalu buang kembar). Ia juga punya pilihan untuk perubahan skema, misalnya "Approve all changes myself" (perubahan menunggu persetujuanmu) atau "Stop future syncs" (penyalinan berhenti begitu skema berubah). Fivetran punya tiga pilihan untuk tabel dan kolom baru: ambil semuanya (<code>ALLOW_ALL</code>, bawaannya), ambil kolom baru saja (<code>ALLOW_COLUMNS</code>), atau tolak semuanya (<code>BLOCK_ALL</code>).</p>
<h3>Membaca cara mereka menagih</h3>
<p>Fivetran menagih berdasarkan <b>Monthly Active Rows</b>: jumlah baris berbeda yang disalin dalam satu bulan kalender, dihitung dari kunci utamanya. Satu baris yang disalin berkali-kali dalam sebulan tetap dihitung sekali. Untuk tabel pesanan TokoKita, perkiraannya dari kolom <code>updated_at</code>:</p>`,
        { sql: `select to_char(updated_at, 'YYYY-MM') as bulan, count(distinct order_id) as pesanan_berubah
from app.orders
where updated_at >= '2025-08-01'
group by 1
order by 1;`,
          note: "Sekitar 550 sampai 650 pesanan per bulan perubahan terakhirnya jatuh di bulan itu. Ini batas bawah: <code>updated_at</code> hanya menyimpan perubahan terakhir, jadi pesanan yang berubah di Agustus lalu berubah lagi di Oktober hanya terhitung di Oktober. Tagihan sebenarnya mencakup semua tabel yang disalin, dan cara hitung serta harganya bisa berubah, jadi baca halaman harga resminya (docs: fivetran.com/docs/usage-based-pricing)." },
        `<div class="tw"><table class="t"><tr><th>Pilih membeli kalau</th><th>Pilih membuat kalau</th></tr><tr><td>sumbernya umum dan connector-nya sudah ada</td><td>sumbernya unik (server kurir, PDF, scraping)</td></tr><tr><td>waktu tim lebih mahal dari tagihan</td><td>volumenya besar sehingga tagihan melebihi biaya merawat</td></tr><tr><td>kamu mau data mentahnya saja dulu</td><td>perlu aturan bisnis rumit saat mengambil</td></tr><tr><td>data boleh lewat layanan pihak itu</td><td>aturan keamanan melarangnya</td></tr></table></div>
<p>Hitung biaya penuh, bukan hanya langganan: waktu membuat, memperbaiki saat API berubah, berjaga malam, dan orang yang harus tahu cara kerjanya. Membeli tidak menghapus tugasmu memeriksa data: kiriman yang salah dari sumber tetap tiba dengan rapi di gudangmu.</p>`,
      ],
      cek: {
        q: "Sumbernya aplikasi akuntansi yang umum, connector resminya tersedia, dan timmu dua orang. Apa rekomendasi yang paling masuk akal?",
        opsi: [
          { t: "Beli connector, lalu periksa datanya", benar: true, kenapa: "Merawat penghubung sendiri memakan waktu dua orang itu, padahal pekerjaannya sudah jadi. Uji data tetap tanggunganmu." },
          { t: "Tulis sendiri supaya lebih murah", kenapa: "Tagihan yang dihemat sering kalah oleh waktu perawatan saat API sumber berubah." },
          { t: "Ekspor manual ke Excel setiap pagi", kenapa: "Bergantung pada satu orang, rentan salah, dan tidak punya jejak yang bisa diperiksa." },
        ],
      },
      latihan: ["pipe-08-20"],
    },
  ],
  perintah: [
    { kelompok: "Berkas dan jaringan", bentuk: "sftp -i kunci -b perintah.sftp pengguna@host", arti: "Menjalankan daftar perintah SFTP tanpa manusia. Jangan mematikan pemeriksaan kunci server.", lain: true },
    { bentuk: "gzip.compress(byte)   gzip.decompress(byte)\ngzip.open(path, \"rt\", encoding=\"utf-8\")", arti: "Memampatkan dan membuka gzip. Berkas terpotong memunculkan error." },
    { bentuk: "hashlib.sha256(byte).hexdigest()", arti: "Checksum untuk dibandingkan dengan yang diberikan pengirim." },
    { kelompok: "Web, XML, dan log", bentuk: "r = RobotFileParser(); r.parse(baris)\nr.can_fetch(agen, url)", arti: "Menjawab apakah robots.txt mengizinkan alamat itu. Bukan izin hukum." },
    { bentuk: "class X(HTMLParser): handle_starttag, handle_data, handle_endtag\np.feed(html)", arti: "Membaca HTML tag demi tag. Tidak memeriksa pasangan tag." },
    { bentuk: "akar = ET.fromstring(teks)\nakar.findall(\"a:unsur\", {\"a\": \"urn:...\"})", arti: "Mencari unsur XML ber-namespace. Tanpa awalan hasilnya kosong." },
    { bentuk: "pola = re.compile(r\"(?P<nama>...)\")\npola.match(baris).groupdict()", arti: "Mengubah baris log menjadi kolom. Hitung baris yang tidak cocok." },
    { kelompok: "Webhook, token, dan format", bentuk: "hmac.new(rahasia, badan, hashlib.sha256).hexdigest()\nhmac.compare_digest(a, b)", arti: "Menghitung dan membandingkan tanda tangan. Pakai byte mentah." },
    { bentuk: "requests.post(url_token, auth=(id, secret), data={\"grant_type\": \"client_credentials\"})", arti: "Meminta access token. Secret diambil dari variabel lingkungan.", lain: true },
    { bentuk: "{\"query\": ..., \"variables\": {...}}", arti: "Badan POST GraphQL. Periksa kunci errors di setiap balasan.", lain: true },
    { bentuk: "orc.write_table(tabel, tujuan)\norc.ORCFile(sumber).read(columns=[...])", arti: "Menulis dan membaca ORC dengan pyarrow." },
    { bentuk: "pd.json_normalize(data, record_path=..., meta=[...])", arti: "Meratakan JSON bersarang. Kolom induk terulang per baris anak." },
  ],
  tsql: [],
  summary: [
    "Simpan kiriman mentah dulu, baru olah. Bentuk data (terstruktur, semi-terstruktur, tidak terstruktur) menentukan berapa banyak keputusan yang harus kamu buat.",
    "Berkas dari server orang: kunci SSH, pemeriksaan kunci server, checksum, penanda selesai, dan jumlah baris.",
    "Scraping dimulai dari izin, bukan dari kode. Hasil kosong harus membuat pipeline gagal.",
    "Excel dan PDF rapuh. Minta CSV atau API.",
    "Webhook: periksa HMAC dari byte mentah, balas cepat, tahan kembar, jangan percaya urutan.",
    "OAuth client credentials untuk program, token disimpan sampai hampir habis. GraphQL bisa memberi status 200 dengan errors.",
    "Schema drift diperiksa sebelum memuat. Yang rusak masuk karantina atau dead-letter, tidak dibuang.",
    "Beli connector untuk sumber umum, buat sendiri untuk yang unik, dan hitung biaya penuhnya.",
  ],
  lanjut: [],
  sumber: [
    { judul: "OpenSSH: sftp", url: "https://man.openbsd.org/sftp" },
    { judul: "RFC 9309: Robots Exclusion Protocol", url: "https://www.rfc-editor.org/rfc/rfc9309.html" },
    { judul: "Python: xml.etree.ElementTree", url: "https://docs.python.org/3/library/xml.etree.elementtree.html" },
    { judul: "GitHub: validating webhook deliveries", url: "https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries" },
    { judul: "Stripe: webhooks", url: "https://docs.stripe.com/webhooks" },
    { judul: "RFC 6749: OAuth 2.0", url: "https://www.rfc-editor.org/rfc/rfc6749#section-4.4" },
    { judul: "GraphQL: serving over HTTP", url: "https://graphql.org/learn/serving-over-http/" },
    { judul: "Apache Avro: specification", url: "https://avro.apache.org/docs/++version++/specification/" },
    { judul: "Excel: date systems", url: "https://support.microsoft.com/en-us/office/date-systems-in-excel-e7fe7167-48a9-4b96-bb53-5612a800b487" },
    { judul: "Fivetran: usage-based pricing", url: "https://fivetran.com/docs/usage-based-pricing" },
    { judul: "Airbyte: schema change management", url: "https://docs.airbyte.com/platform/using-airbyte/schema-change-management" },
  ],
  drills,
};
