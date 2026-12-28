// Bagian 6, bab 11: AWS untuk data engineer.
// Fakta AWS dicek di docs.aws.amazon.com (28 Des 2026); sumber per klaim: docs/riset/2026-12-28-sumber-cloud-11.md.
import { drills } from "./soal/cloud-11.js";

export default {
  id: "cloud-11",
  part: "cloud",
  title: "AWS untuk data engineer",
  topik: "account, Region, IAM, S3, Lambda, EventBridge, Step Functions, MWAA, AWS Glue, EMR, Athena, Redshift, Iceberg, Kinesis, MSK, DMS, Lake Formation, Secrets Manager, KMS, CloudWatch, CloudTrail, VPC, boto3, Free Tier",
  lead: "Permintaannya sama dengan di Azure: setiap malam satu berkas pesanan harus sampai ke gudang data. Kali ini kamu membangun jalurnya di AWS, satu layanan demi satu layanan, dan memastikan tagihannya tidak mengejutkan.",
  minutes: 160,
  goals: [
    "Membaca satu policy IAM baris demi baris dan menebak apakah sebuah permintaan diizinkan.",
    "Menata data di S3 (prefix, storage class, versioning, event) dan memprosesnya dengan Lambda, Glue, atau EMR.",
    "Menjadwalkan dan merangkai pekerjaan dengan EventBridge, Step Functions, atau MWAA.",
    "Menanyakan data lewat Athena dan Redshift, termasuk partisi, COPY, UNLOAD, DISTKEY, dan SORTKEY.",
    "Menyebut tugas Kinesis, Firehose, MSK, DMS, Lake Formation, KMS, CloudWatch, CloudTrail, dan VPC.",
    "Membaca kode boto3 dan mencegah tagihan yang tidak disengaja di akun latihan.",
  ],
  terms: [
    { term: "root user", def: "Identitas pertama sebuah account AWS, dibuat dari alamat email pendaftaran. Ia bisa melakukan apa saja, jadi jangan dipakai untuk kerja harian." },
    { term: "policy", def: "Dokumen JSON yang menyatakan tindakan apa pada benda apa yang diizinkan atau ditolak." },
    { term: "role", def: "Identitas IAM tanpa kata sandi tetap. Siapa pun yang diizinkan boleh memakainya sebentar dan mendapat kredensial sementara." },
    { term: "prefix", def: "Awalan nama objek di S3, misalnya orders/year=2024/. Tampak seperti folder, padahal bagian dari nama." },
    { term: "storage class", def: "Kelas penyimpanan sebuah objek S3. Menentukan harga simpan, harga baca, dan lama minimum." },
    { term: "versioning", def: "Pengaturan bucket yang menyimpan setiap versi objek, sehingga yang tertimpa atau terhapus masih bisa diambil." },
    { term: "job bookmark", def: "Catatan AWS Glue tentang data yang sudah diproses, supaya jalan berikutnya hanya memproses yang baru." },
    { term: "partition projection", def: "Fitur Athena yang menghitung daftar partisi dari aturan di pengaturan tabel, tanpa mencatat partisi satu per satu." },
    { term: "shard", def: "Satu jalur di Kinesis Data Streams dengan jatah baca dan tulis tetap." },
    { term: "KMS key", def: "Kunci enkripsi yang dikelola AWS Key Management Service. Layanan lain memakainya untuk mengunci data." },
  ],
  introduces: [],
  sections: [
    {
      title: "Permintaan yang sama, kali ini di AWS. Ditaruh di mana dulu?",
      topik: "account, Region, Availability Zone, root user",
      isi: [
        `<p>Padanan layanan AWS sudah kamu lihat sekilas di <a href="#cloud-06">peta AWS dan GCP</a>. Sekarang satu per satu. Tiketnya hampir sama dengan yang di Azure, hanya tujuannya berbeda.</p>
<blockquote class="tiket" lang="en"><b>Move the daily orders file to AWS</b><p>Every night our office server writes one CSV with yesterday's orders. Please land it in AWS and load it into the warehouse, without anyone copying it by hand.</p></blockquote>
<p>Isinya pesanan satu hari. Untuk Sabtu 21 September 2024 ada 19 pesanan, delapan di antaranya ini.</p>`,
        { tabel: "select order_id, order_ts, channel, status, shipping_fee from app.orders where order_id between 104487 and 104494 order by order_id", judul: "Sebagian isi berkas 21 September 2024" },
        `<p>Sebelum membuat apa pun, kamu perlu tiga hal.</p>
<ol class="alur">
<li><b>AWS account</b>: wadah semua yang kamu buat dan wadah tagihannya. Perusahaan sering punya beberapa account, misalnya satu untuk percobaan dan satu untuk produksi.</li>
<li><b>Region</b>: wilayah tempat benda dibuat, misalnya Singapore (<code>ap-southeast-1</code>) atau Jakarta (<code>ap-southeast-3</code>). Sebagian Region menyala sejak awal. Region yang diperkenalkan sesudah 20 Maret 2019, termasuk Jakarta, harus diaktifkan dulu.</li>
<li><b>Availability Zone</b>: lokasi terpisah di dalam satu Region. Tiap Region punya beberapa. Kalau satu lokasi terganggu, salinan di lokasi lain masih jalan.</li>
</ol>
<p>Hari pertama, account baru hanya punya <b>root user</b>, identitas yang dibuat dari email pendaftaran dan bisa melakukan apa saja. Dokumentasi AWS meminta kamu tidak memakainya untuk kerja harian. Pasang verifikasi dua langkah (<i>multi-factor authentication</i>) padanya, lalu buat identitas terpisah untuk bekerja.</p>
<aside class="jebak"><b>Jebakan:</b> membuat bucket di Region yang salah, lalu memuat datanya ke gudang di Region lain. Data yang menyeberang Region bisa dikenai biaya transfer, dan sebagian layanan hanya bisa bekerja dengan data di Region yang sama. Pilih Region sekali di awal, lalu tulis di dokumen proyek.</aside>`,
      ],
      cek: {
        q: "Kamu butuh server basis data yang tetap jalan saat satu lokasi pusat data terganggu. Sebarannya minimal di mana?",
        opsi: [
          { t: "Dua Availability Zone di Region yang sama", benar: true, kenapa: "Availability Zone dibuat terpisah dari kegagalan zone lain, sehingga salinan di zone kedua tetap jalan." },
          { t: "Dua account berbeda pada lokasi pusat data yang persis sama", kenapa: "Account hanya memisahkan izin dan tagihan. Lokasi fisiknya tetap satu." },
          { t: "Satu zone, dengan dua subnet yang berbeda di dalamnya", kenapa: "Subnet berada di dalam satu zone, jadi ikut mati bersama zone itu." },
        ],
      },
      latihan: ["cloud-11-01"],
    },
    {
      title: "Pipeline hanya boleh membaca berkas mentah. Bagaimana menuliskannya?",
      topik: "IAM, policy JSON",
      isi: [
        `<p>Di AWS, izin ditulis sebagai dokumen JSON bernama <b>policy</b>, dan diurus oleh <b>IAM</b> (<i>Identity and Access Management</i>, layanan identitas dan izin). Inilah policy untuk pipeline pesanan.</p>`,
        { lang: "file", filename: "baca-pesanan-mentah.json", code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DaftarIsiBucket",
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::tokokita-raw"
    },
    {
      "Sid": "BacaPesananSaja",
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::tokokita-raw/orders/*"
    }
  ]
}`, note: "Baca dari atas. Policy identitas seperti ini ditempel ke user atau role." },
        `<ul>
<li><code>Version</code>: versi bahasa policy. Tulis <code>2012-10-17</code>. Ini bukan tanggal kamu menulisnya.</li>
<li><code>Statement</code>: daftar aturan. Urutannya tidak berpengaruh.</li>
<li><code>Sid</code>: nama aturan, supaya mudah dibaca.</li>
<li><code>Effect</code>: <code>Allow</code> atau <code>Deny</code>.</li>
<li><code>Action</code>: tindakan, ditulis layanan:nama tindakan.</li>
<li><code>Resource</code>: benda yang dikenai. <code>arn</code> (<i>Amazon Resource Name</i>) adalah alamat lengkap sebuah benda di AWS. <code>*</code> berarti apa saja.</li>
<li><code>Condition</code> (tidak dipakai di sini): syarat tambahan, misalnya hanya dari jaringan tertentu.</li>
</ul>
<p>Perhatikan bedanya: <code>ListBucket</code> menunjuk bucket-nya, sedangkan <code>GetObject</code> menunjuk objek di dalamnya (<code>/orders/*</code>). Salah menunjuk adalah penyebab umum "akses ditolak".</p>
<h3>Cara AWS memutuskan</h3>
<p>Awalnya semua ditolak. <code>Allow</code> membuka pintu. <code>Deny</code> yang cocok mengalahkan <code>Allow</code> mana pun. Pahami lewat tiruan kecil di Python ini. Di sini tanda <code>*</code> di ujung alamat ditiru dengan "diawali dengan". Yang asli jauh lebih rumit, tetapi urutan putusannya sama.</p>`,
        { lang: "py", code: `aturan = [
    ("Allow", "s3:GetObject", "arn:aws:s3:::tokokita-raw/orders/"),
    ("Deny",  "s3:GetObject", "arn:aws:s3:::tokokita-raw/orders/gaji/"),
]

def boleh(aksi, sumber):
    cocok = [e for e, a, r in aturan if aksi == a and sumber.startswith(r)]
    if "Deny" in cocok:
        return "ditolak (Deny)"
    return "boleh" if "Allow" in cocok else "ditolak (tidak ada Allow)"

dasar = "arn:aws:s3:::tokokita-raw/"
for aksi, objek in [("s3:GetObject", "orders/2024-09-21.csv"),
                    ("s3:GetObject", "orders/gaji/rahasia.csv"),
                    ("s3:PutObject", "orders/2024-09-21.csv")]:
    print(aksi, objek, "->", boleh(aksi, dasar + objek))`, note: "Tiga permintaan, tiga putusan." },
        `<aside class="kerja"><b>Di kerja:</b> mulai dari izin sesempit mungkin, lalu tambah kalau ada pesan ditolak. Menulis <code>"Action": "s3:*"</code> pada <code>"Resource": "*"</code> memang membuat semuanya lancar, dan juga membuat satu pipeline yang bocor bisa menghapus semua bucket.</aside>`,
      ],
      cek: {
        q: "Sebuah identitas punya Allow untuk s3:DeleteObject pada orders/*, dan Deny untuk tindakan yang sama pada orders/arsip/*. Bolehkah menghapus orders/arsip/a.csv?",
        opsi: [
          { t: "Tidak, Deny yang cocok mengalahkan Allow", benar: true, kenapa: "Kedua aturan cocok, dan Deny selalu menang." },
          { t: "Boleh, karena Allow ditulis lebih dulu daripada Deny di dalam dokumen itu", kenapa: "Urutan di dalam Statement tidak berpengaruh sama sekali." },
          { t: "Boleh, karena Allow-nya lebih umum dan karena itu lebih kuat", kenapa: "Luas sempitnya aturan tidak menentukan. Cakupan yang cocok dengan Deny sudah cukup untuk ditolak." },
        ],
      },
      latihan: ["cloud-11-02", "cloud-11-03"],
    },
    {
      title: "Pipeline butuh izin, tetapi kuncinya disimpan di mana?",
      topik: "IAM role, trust policy, access key",
      isi: [
        `<p>Cara lama: buat IAM user untuk pipeline, lalu taruh <i>access key</i> (pasangan kunci berumur panjang untuk program) di berkas konfigurasi. Kunci itu bisa ikut ter-commit ke Git atau tersalin ke laptop.</p>
<p>Cara yang dianjurkan: <b>role</b>. Role tidak punya kredensial tetap. Saat layanan memakainya (<i>assume</i>), ia mendapat kredensial sementara yang kedaluwarsa sendiri. Account baru hanya berisi role bawaan AWS, misalnya untuk AWS Support. Role untuk pipeline kamu buat sendiri.</p>
<p>Satu role punya dua dokumen berbeda.</p>
<div class="tw"><table class="t"><thead><tr><th>Dokumen</th><th>Menjawab</th></tr></thead><tbody>
<tr><td><i>Trust policy</i></td><td>Siapa boleh memakai role ini?</td></tr>
<tr><td><i>Permissions policy</i></td><td>Setelah dipakai, boleh melakukan apa?</td></tr>
</tbody></table></div>`,
        { lang: "file", filename: "trust-lambda.json", code: `{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "Service": "lambda.amazonaws.com" },
    "Action": "sts:AssumeRole"
  }]
}`, note: "Layanan Lambda boleh memakai role ini. STS (Security Token Service) adalah layanan yang menerbitkan kredensial sementara." },
        `<p>Lalu permissions policy halaman sebelumnya ditempel ke role yang sama. Lambda dengan role ini bisa membaca <code>orders/</code>, tanpa satu kata sandi pun di kode. Role seperti ini untuk sebuah layanan disebut <i>service role</i>.</p>
<p>Kalau satu role memakai role lain (<i>role chaining</i>), masa berlaku kredensialnya paling lama satu jam. Untuk manusia, AWS menganjurkan masuk lewat sistem identitas kantor (<i>federation</i>), dan IAM user hanya untuk kasus yang tidak bisa memakai itu.</p>
<aside class="jebak"><b>Jebakan:</b> memberi role izin lewat permissions policy, lalu heran kenapa layanan tidak bisa memakainya. Trust policy-nya belum menyebut layanan itu.</aside>`,
      ],
      cek: {
        q: "Lambda dan role sudah punya izin baca S3, tetapi saat dijalankan muncul pesan bahwa role tidak bisa dipakai Lambda. Bagian mana yang dicek?",
        opsi: [
          { t: "Trust policy role itu", benar: true, kenapa: "Trust policy menentukan siapa boleh memakai role. Lambda harus disebut di sana." },
          { t: "Permissions policy, karena izin baca S3 yang belum cukup luas untuk bucket itu", kenapa: "Pesannya soal memakai role, bukan soal membaca objek." },
          { t: "Kelas penyimpanan dari objek yang sedang dibaca oleh fungsi", kenapa: "Kelas penyimpanan tidak ada hubungannya dengan siapa yang boleh memakai role." },
        ],
      },
      latihan: ["cloud-11-04"],
    },
    {
      title: "Berkasnya mendarat di S3. Seperti apa nama yang baik?",
      topik: "S3, bucket, prefix",
      isi: [
        `<p>S3 menyimpan berkas sebagai <i>objek</i> di dalam <b>bucket</b> (wadah dengan nama unik). Setiap objek punya <i>key</i>, yaitu nama lengkapnya. Contoh:</p>
<pre>s3://tokokita-raw/orders/year=2024/month=09/day=21/orders.csv</pre>
<p><code>tokokita-raw</code> adalah bucket. Sisanya adalah key. Bagian awal key, misalnya <code>orders/year=2024/</code>, disebut <b>prefix</b>. Tanda <code>/</code> tidak membuat folder sungguhan. Konsol S3 hanya menampilkannya seperti folder.</p>
<h3>Kenapa bentuk key-nya begitu</h3>
<ul>
<li>Pola <code>nama=nilai</code> (gaya Hive) dikenali Glue dan Athena sebagai <i>partisi</i>: kolom yang nilainya tersirat dari lokasi berkas.</li>
<li>Query yang menyaring satu hari hanya perlu membaca satu prefix.</li>
<li>Menurut dokumentasi S3, satu prefix sanggup minimal 3.500 permintaan tulis atau 11.000 permintaan baca per detik. Untuk berkas harian kamu tidak akan mendekatinya.</li>
</ul>
<h3>Daftar isi dibaca per 1.000</h3>
<p>Kalau kamu meminta daftar objek, S3 mengembalikan paling banyak 1.000 per panggilan. Program yang hanya memanggil sekali akan kehilangan sisanya. Tiruannya:</p>`,
        { lang: "py", code: `objek = ["orders/berkas_%04d.csv" % i for i in range(2500)]

def daftar(mulai=0, batas=1000):
    potong = objek[mulai:mulai + batas]
    lagi = mulai + batas < len(objek)
    return potong, lagi

sekali, _ = daftar()
print("sekali panggil:", len(sekali))

semua, mulai, lagi = [], 0, True
while lagi:
    potong, lagi = daftar(mulai)
    semua += potong
    mulai += len(potong)
print("sampai habis:", len(semua))`, note: "Satu panggilan berhenti di 1.000. Loop mengambil semuanya." },
        `<aside class="tips"><b>Tips:</b> pakai nama bucket per lapisan (<code>raw</code>, <code>bersih</code>) atau satu bucket dengan prefix per lapisan. Yang penting, izin IAM bisa dibatasi per prefix, seperti pada halaman policy.</aside>`,
      ],
      cek: {
        q: "Di S3, apa sebenarnya orders/year=2024/ pada key itu?",
        opsi: [
          { t: "Bagian awal nama objek, yaitu prefix", benar: true, kenapa: "Key adalah satu nama utuh. Prefix hanyalah awalannya." },
          { t: "Folder sungguhan yang harus dibuat dulu sebelum berkas bisa ditaruh di dalamnya", kenapa: "S3 tidak butuh folder dibuat dulu. Nama itu sudah cukup." },
          { t: "Bucket kecil di dalam bucket besar, dengan izinnya sendiri", kenapa: "Bucket tidak bisa berisi bucket lain." },
        ],
      },
      latihan: ["cloud-11-05"],
    },
    {
      title: "Setelah setahun, apakah berkas lama masih perlu semahal yang baru?",
      topik: "storage class, lifecycle",
      isi: [
        `<p>Setiap objek punya <b>storage class</b>. Yang dingin lebih murah disimpan, tetapi ada syaratnya.</p>
<div class="tw"><table class="t"><thead><tr><th>Kelas</th><th>Untuk</th><th>Syarat</th></tr></thead><tbody>
<tr><td>STANDARD (bawaan)</td><td>dibaca sering</td><td>tidak ada</td></tr>
<tr><td>INTELLIGENT_TIERING</td><td>pola baca tidak diketahui</td><td>ada biaya pemantauan; objek di bawah 128 KB tidak dipindah otomatis</td></tr>
<tr><td>STANDARD_IA</td><td>jarang dibaca</td><td>lama minimum 30 hari, biaya baca, ukuran tagih minimal 128 KB</td></tr>
<tr><td>ONEZONE_IA</td><td>jarang dan bisa dibuat ulang</td><td>hanya satu Availability Zone</td></tr>
<tr><td>GLACIER_IR</td><td>arsip yang sesekali dibaca cepat</td><td>lama minimum 90 hari</td></tr>
<tr><td>GLACIER (Flexible)</td><td>arsip</td><td>90 hari, harus dihidupkan dulu (menit sampai jam)</td></tr>
<tr><td>DEEP_ARCHIVE</td><td>arsip jangka panjang</td><td>180 hari, harus dihidupkan dulu (jam)</td></tr>
</tbody></table></div>
<p>Kamu tidak memindahkan berkas satu per satu. <b>Lifecycle</b> adalah aturan di bucket yang memindahkan (<i>transition</i>) atau menghapus (<i>expiration</i>) objek menurut umurnya. Aturan berlaku untuk objek lama dan baru.</p>
<p>Ada satu bawaan yang mudah terlewat: lifecycle tidak memindahkan objek di bawah 128 KB. Anggap semua berkas di contoh ini lebih besar dari itu.</p>
<p>Misalkan ada satu berkas per tanggal pesanan, dan hari ini 31 Oktober 2025. Berapa berkas di tiap kelas kalau aturannya: pindah ke STANDARD_IA setelah 30 hari, GLACIER_IR setelah 90, DEEP_ARCHIVE setelah 365?</p>`,
        { sql: `with berkas as (select distinct order_ts::date as tanggal from app.orders)
select case
         when date '2025-10-31' - tanggal < 30  then '1 STANDARD'
         when date '2025-10-31' - tanggal < 90  then '2 STANDARD_IA'
         when date '2025-10-31' - tanggal < 365 then '3 GLACIER_IR'
         else '4 DEEP_ARCHIVE'
       end as kelas, count(*) as berkas
from berkas group by 1 order by 1;`, note: "Hitungan pindahan aturan itu atas 670 tanggal pesanan." },
        `<aside class="jebak"><b>Jebakan:</b> berharap ribuan berkas kecil ikut pindah ke kelas dingin. Bawaannya berkas di bawah 128 KB tidak pindah. Kamu bisa memaksanya dengan saringan ukuran di aturan lifecycle, tetapi setiap perpindahan ditagih per objek, dan STANDARD_IA menagih berkas kecil seolah-olah 128 KB. Lebih baik gabungkan dulu berkas kecilnya. Kalau berkas akan dibaca lagi besok, biarkan di STANDARD.</aside>`,
      ],
      cek: {
        q: "Berkas pesanan dipakai ulang tiap hari selama sebulan, lalu nyaris tidak pernah. Aturan mana yang masuk akal?",
        opsi: [
          { t: "Pindah ke kelas yang lebih dingin setelah 30 hari", benar: true, kenapa: "Sebulan pertama dibaca sering di STANDARD, sesudahnya murah disimpan." },
          { t: "Langsung tulis ke DEEP_ARCHIVE sejak hari pertama karena paling murah", kenapa: "Membacanya harus dihidupkan dulu berjam-jam, padahal dipakai tiap hari." },
          { t: "Hapus setelah 30 hari, karena berkasnya sudah dimuat ke gudang", kenapa: "Tidak ada yang meminta penghapusan, dan mentahnya mungkin perlu untuk memuat ulang." },
        ],
      },
      latihan: ["cloud-11-06"],
    },
    {
      title: "Berkas hari ini tertimpa versi kosong. Masih bisa diambil?",
      topik: "versioning, delete marker, enkripsi default",
      isi: [
        `<p>Skrip kantor gagal dan menimpa berkas pesanan dengan berkas kosong. Kalau bucket tidak menyimpan versi, isi lama sudah hilang.</p>
<p><b>Versioning</b> mati secara bawaan. Setelah dinyalakan, ia bisa ditangguhkan (<i>suspended</i>), tetapi tidak bisa kembali ke keadaan "belum pernah". Dengan versioning:</p>
<ul>
<li>Menimpa membuat versi baru, yang lama tetap ada.</li>
<li>Menghapus hanya menambah <i>delete marker</i> (tanda hapus). Objek tampak hilang, padahal versinya masih ada.</li>
<li>Setiap versi ditagih sebagai objek penuh.</li>
</ul>`,
        { lang: "py", code: `riwayat = {}

def tulis(kunci, isi):
    riwayat.setdefault(kunci, []).append(isi)

def hapus(kunci):
    riwayat.setdefault(kunci, []).append(None)   # None = delete marker

def baca(kunci):
    versi = riwayat.get(kunci, [])
    return versi[-1] if versi and versi[-1] is not None else "NoSuchKey"

tulis("orders.csv", "19 pesanan")
tulis("orders.csv", "")
print("sekarang, panjang isinya:", len(baca("orders.csv")))
print("versi sebelumnya:", riwayat["orders.csv"][0])
hapus("orders.csv")
print("setelah dihapus:", baca("orders.csv"), "| versi tersimpan:", len(riwayat["orders.csv"]))`, note: "Tiruan versioning. Di S3 sungguhan, versi lama diambil dengan VersionId." },
        `<p>Supaya tagihan tidak membengkak, pasang aturan lifecycle untuk menghapus versi lama (<i>noncurrent version expiration</i>) setelah sekian hari.</p>
<p>Soal enkripsi: sejak 5 Januari 2023, objek baru di S3 otomatis terenkripsi dengan SSE-S3 (kunci dikelola S3), tanpa biaya tambahan.</p>
<aside class="tips"><b>Tips:</b> di halaman KMS nanti kamu akan lihat kapan orang memakai kunci sendiri.</aside>`,
      ],
      cek: {
        q: "Bucket memakai versioning, lalu seseorang menghapus orders.csv. Apa yang terjadi?",
        opsi: [
          { t: "Muncul delete marker, versi lamanya masih tersimpan", benar: true, kenapa: "Penghapusan biasa hanya menambah tanda hapus." },
          { t: "Semua versi berkas itu dihapus permanen dan tidak bisa dipulihkan lagi oleh siapa pun", kenapa: "Itu terjadi kalau menghapus versi tertentu, bukan penghapusan biasa." },
          { t: "Permintaan ditolak, karena bucket ber-versioning tidak bisa dihapus isinya", kenapa: "Permintaan diterima, hanya hasilnya berupa tanda hapus." },
        ],
      },
      latihan: ["cloud-11-07"],
    },
    {
      title: "Berkasnya tiba. Siapa yang memberi tahu?",
      topik: "S3 event notification, Lambda",
      isi: [
        `<p>Daripada memeriksa bucket tiap menit, minta S3 memberi tahu. <b>S3 event notification</b> mengirim pesan saat objek dibuat atau dihapus ke Amazon SNS, Amazon SQS, Lambda, atau EventBridge. Antrean SQS jenis FIFO tidak bisa menjadi tujuan langsung; lewat EventBridge bisa.</p>
<p>Pengiriman dijamin <i>setidaknya sekali</i>. Artinya, satu berkas sesekali bisa memicu dua kali. Kodemu harus aman kalau dijalankan dua kali.</p>
<p><b>Lambda</b> menjalankan potongan kode tanpa server yang kamu urus. Ia menerima pesan itu sebagai <code>event</code>.</p>`,
        { lang: "py", code: `from urllib.parse import unquote_plus

event = {"Records": [
    {"s3": {"bucket": {"name": "tokokita-raw"},
            "object": {"key": "orders/year%3D2024/month%3D09/day%3D21/orders.csv"}}}
]}

def handler(event, context):
    hasil = []
    for r in event["Records"]:
        bucket = r["s3"]["bucket"]["name"]
        key = unquote_plus(r["s3"]["object"]["key"])
        partisi = dict(p.split("=") for p in key.split("/") if "=" in p)
        hasil.append((bucket, partisi["year"] + "-" + partisi["month"] + "-" + partisi["day"]))
    return hasil

print(handler(event, None))`, note: "Bentuk handler Lambda: fungsi yang menerima event dan context. Nama objek di pesan S3 dikirim dalam bentuk kode URL, jadi tanda <code>=</code> tertulis <code>%3D</code>. <code>unquote_plus</code> mengembalikannya ke bentuk asal; tanpa itu, tanggalnya tidak ketemu." },
        `<p>Batas Lambda yang perlu kamu ingat (dokumentasi Lambda, dibaca 28 Desember 2026): satu pemanggilan paling lama 30 menit, memori 128 sampai 10.240 MB, dan CPU mengikuti besar memori. Muat data besar bukan tugasnya; untuk itu ada Glue dan EMR.</p>
<aside class="jebak"><b>Jebakan:</b> Lambda menulis hasil ke bucket yang sama dengan yang memicunya, lalu hasilnya memicu lagi, tanpa henti. Tulis ke bucket lain atau prefix yang tidak dipantau.</aside>`,
      ],
      cek: {
        q: "Fungsi yang dipicu berkas tiba menambahkan baris ke tabel. Kenapa harus aman dijalankan dua kali?",
        opsi: [
          { t: "Pengirimannya setidaknya sekali, jadi bisa terulang", benar: true, kenapa: "Sesekali satu kejadian dikirim dua kali, dan tanpa pengaman barisnya berganda." },
          { t: "Karena S3 selalu memanggil setiap fungsi tepat dua kali untuk setiap berkas", kenapa: "Biasanya sekali. Pengulangan hanya sesekali." },
          { t: "Karena Lambda membagi satu berkas ke dua mesin yang berbeda", kenapa: "Satu pemanggilan diproses satu lingkungan." },
        ],
      },
      latihan: ["cloud-11-08"],
    },
    {
      title: "Siapa yang membangunkan pipeline jam dua pagi, dan bagaimana urutannya?",
      topik: "EventBridge, Step Functions, MWAA",
      isi: [
        `<p>Ada dua pertanyaan: kapan mulai, dan apa urutannya.</p>
<h3>EventBridge: pemicunya</h3>
<p><b>EventBridge</b> menyalurkan <i>event</i> (catatan kejadian) antar layanan. Ada <i>event bus</i> (satu sumber ke banyak tujuan), <i>pipes</i> (satu sumber ke satu tujuan), dan <i>Scheduler</i> untuk jadwal cron atau sekali jalan. Untuk bus, AWS kini menganjurkan jenis <i>Custom Event Bus</i> bagi aplikasi baru; jenis lama dengan aturan (<i>rules</i>) masih tersedia.</p>
<h3>Step Functions: urutannya</h3>
<p><b>Step Functions</b> merangkai langkah dalam sebuah <i>state machine</i>, ditulis JSON.</p>`,
        { lang: "file", filename: "malam.asl.json", code: `{
  "StartAt": "CekBerkas",
  "States": {
    "CekBerkas": { "Type": "Task",
      "Resource": "arn:aws:states:::lambda:invoke",
      "Parameters": { "FunctionName": "cek-berkas" },
      "Retry": [{ "ErrorEquals": ["States.ALL"], "MaxAttempts": 3 }],
      "Next": "JalankanGlue" },
    "JalankanGlue": { "Type": "Task",
      "Resource": "arn:aws:states:::glue:startJobRun.sync",
      "Parameters": { "JobName": "bersihkan-pesanan" },
      "End": true }
  }
}`, note: "Cek dulu, coba ulang sampai 3 kali, baru jalankan Glue dan tunggu selesai (.sync)." },
        `<div class="tw"><table class="t"><thead><tr><th></th><th>Standard (bawaan)</th><th>Express</th></tr></thead><tbody>
<tr><td>Lama maksimum</td><td>1 tahun</td><td>5 menit</td></tr>
<tr><td>Jaminan</td><td>tepat sekali (kecuali kamu pasang Retry)</td><td>setidaknya sekali untuk yang asinkron</td></tr>
<tr><td>Ditagih menurut</td><td>jumlah perpindahan langkah</td><td>jumlah jalan, lama, dan memori</td></tr>
</tbody></table></div>
<p>Jenisnya tidak bisa diubah sesudah dibuat.</p>
<h3>MWAA: kalau timmu sudah pakai Airflow</h3>
<p><b>MWAA</b> (<i>Managed Workflows for Apache Airflow</i>) menjalankan Airflow tanpa kamu mengurus servernya. Berkas DAG ditaruh di bucket S3, worker bertambah sesuai batas yang kamu pasang, dan lognya masuk CloudWatch. Pilih Step Functions untuk alur yang terutama memanggil layanan AWS, dan MWAA kalau kodenya sudah berbentuk DAG Airflow.</p>`,
      ],
      cek: {
        q: "Alur malammu memanggil Glue, menunggu satu jam, lalu memuat gudang. Jenis Step Functions mana?",
        opsi: [
          { t: "Standard", benar: true, kenapa: "Express berhenti di 5 menit, sedangkan alur ini lebih lama." },
          { t: "Express, karena ia paling murah untuk pekerjaan malam yang jarang dijalankan", kenapa: "Express tidak bisa berjalan lebih dari 5 menit." },
          { t: "Tidak ada, karena Step Functions tidak bisa menunggu pekerjaan lain selesai", kenapa: "Standard mendukung pola .sync yang menunggu selesai." },
        ],
      },
      latihan: ["cloud-11-09", "cloud-11-10"],
    },
    {
      title: "Kolom apa saja isi berkas-berkas itu, dan siapa yang mencatatnya?",
      topik: "AWS Glue, Glue Data Catalog, crawler",
      isi: [
        `<p>Athena dan Redshift perlu tahu nama kolom, tipe, dan letak berkas. Catatan itu disimpan di <b>Glue Data Catalog</b>, buku alamat data milik <b>AWS Glue</b> (layanan penggabung dan pengolah data tanpa server). Setiap account punya satu katalog per Region, berisi database dan tabel. Tabelnya hanya catatan; berkasnya tetap di S3.</p>
<p><b>Crawler</b> memindai lokasi data, mengenali format dan skema, lalu menulis atau memperbarui tabel di katalog. Kamu menunjuknya ke <code>s3://tokokita-raw/orders/</code>, dan karena key bergaya <code>year=/month=/day=</code>, tabelnya berpartisi.</p>
<p>Tiruan sederhana cara crawler menebak tipe dari isi berkas:</p>`,
        { lang: "py", code: `import csv, io

berkas = """order_id,order_ts,channel,shipping_fee
104487,2024-09-21 11:16:05,android,12000
104488,2024-09-21 13:03:34,web,9000
"""

def tipe(nilai):
    if all(v.isdigit() for v in nilai):
        return "bigint"
    if all(len(v) == 19 and v[4] == "-" for v in nilai):
        return "timestamp"
    return "string"

baris = list(csv.DictReader(io.StringIO(berkas)))
for kolom in baris[0]:
    print(kolom, "->", tipe([b[kolom] for b in baris]))`, note: "Crawler sungguhan mengenali bentuk berkas dengan <i>classifier</i> (aturan pengenal format), bawaan atau buatanmu, dan bisa salah menebak." },
        `<aside class="jebak"><b>Jebakan:</b> membiarkan crawler menebak ulang setiap malam, lalu suatu hari satu nilai aneh mengubah tipe kolom dan laporan rusak. Untuk tabel yang penting, tulis skemanya sendiri dan pakai crawler hanya untuk menemukan partisi baru, atau jangan pakai sama sekali.</aside>`,
      ],
      cek: {
        q: "Apa isi Glue Data Catalog untuk tabel pesanan mentah?",
        opsi: [
          { t: "Catatan kolom, tipe, format, dan lokasi berkas", benar: true, kenapa: "Katalog menyimpan metadata. Datanya tetap di S3." },
          { t: "Salinan seluruh baris pesanan supaya query jadi cepat dibaca", kenapa: "Katalog tidak menyalin baris apa pun. Query tetap membaca berkasnya di S3." },
          { t: "Kata sandi basis data dan kunci enkripsi untuk berkasnya", kenapa: "Katalog tidak menyimpan rahasia. Kata sandi disimpan di Secrets Manager dan kunci di KMS." },
        ],
      },
      latihan: ["cloud-11-11"],
    },
    {
      title: "Berkasnya kotor. Siapa membersihkan, dan bagaimana tidak mengulang yang sudah?",
      topik: "Glue job, DPU, job bookmark",
      isi: [
        `<p><b>Glue job</b> menjalankan kode pengolah data tanpa kamu menyiapkan server. Jenisnya Spark (PySpark atau Scala), Spark Streaming, dan Python shell. Ukurannya ditentukan lewat jenis worker: satu DPU (<i>data processing unit</i>) setara 4 vCPU dan 16 GB memori, dan G.1X adalah 1 DPU per worker. Glue ditagih menurut DPU dan lama jalan.</p>
<p>Dua bawaan yang sering mengejutkan: batas waktu job pada Glue 5.0 ke atas adalah 480 menit, dan jalan bersamaan maksimum 1.</p>
<h3>Job bookmark</h3>
<p>Besok job dijalankan lagi. Tanpa pengaman, berkas kemarin diolah ulang. <b>Job bookmark</b> mencatat apa yang sudah diproses, dan <b>mati</b> secara bawaan. Untuk S3 ia memakai waktu terakhir berkas diubah, jadi berkas yang diubah akan diproses lagi. Untuk database (lewat JDBC) ia memakai kolom penanda yang naik. Di skrip, tiga hal wajib ada: <code>job.init</code> di awal, <code>transformation_ctx</code> di setiap pembacaan (nama pengenal supaya Glue tahu catatan ini milik pembacaan yang mana), dan <code>job.commit</code> di akhir untuk menyimpan catatannya.</p>`,
        { lang: "py", code: `berkas = [("21.csv", 100), ("22.csv", 200), ("23.csv", 300)]   # (nama, waktu diubah)
tanda = 0

def jalankan(berkas):
    global tanda
    baru = [n for n, t in berkas if t > tanda]
    tanda = max([t for _, t in berkas] + [tanda])
    return baru

print("jalan 1:", jalankan(berkas))
berkas.append(("24.csv", 400))
print("jalan 2:", jalankan(berkas))
berkas[0] = ("21.csv", 500)   # berkas lama diperbaiki
print("jalan 3:", jalankan(berkas))`, note: "Tiruan bookmark untuk S3." },
        `<p>Perintah <code>aws glue reset-job-bookmark --job-name bersihkan-pesanan</code> mengulang dari awal. Reset tidak menghapus hasil di tujuan, jadi bersihkan dulu kalau tidak mau baris ganda.</p>`,
      ],
      cek: {
        q: "Berkas kemarin diperbaiki dan diunggah ulang. Apa yang dilakukan job bookmark untuk sumber S3?",
        opsi: [
          { t: "Memprosesnya lagi, karena waktu ubahnya lebih baru", benar: true, kenapa: "Bookmark S3 melihat waktu terakhir diubah." },
          { t: "Mengabaikannya, karena nama berkas itu sudah pernah tercatat di bookmark", kenapa: "Yang dibandingkan waktu ubah, bukan hanya nama." },
          { t: "Menghentikan job dengan pesan galat sampai bookmark di-reset", kenapa: "Tidak ada galat. Berkas dianggap baru." },
        ],
      },
      latihan: ["cloud-11-12", "cloud-11-13"],
    },
    {
      title: "Datanya besar sekali dan timmu butuh Spark sendiri. Glue saja cukup?",
      topik: "EMR, EMR Serverless",
      isi: [
        `<p><b>EMR</b> menjalankan kerangka big data terbuka seperti Apache Spark dan Hadoop sebagai cluster terkelola. Bentuk pemakaiannya: di atas EC2 (kamu memilih mesinnya), di atas EKS (Kubernetes), atau <b>EMR Serverless</b>.</p>
<p>Di EMR Serverless kamu membuat <i>application</i> dengan versi rilis EMR dan kerangkanya (Spark atau Hive), lalu mengirim <i>job run</i>. Layanan menentukan dan melepas pekerja sendiri. Kalau butuh mulai dalam hitungan detik, ada <i>pre-initialized capacity</i> (pekerja yang sudah disiapkan); itu tetap memakai sumber daya walau menganggur.</p>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pilihan pertama</th></tr></thead><tbody>
<tr><td>Satu berkas kecil, logika pendek, di bawah 30 menit</td><td>Lambda</td></tr>
<tr><td>ETL Spark harian, tanpa mau mengurus cluster</td><td>Glue job</td></tr>
<tr><td>Kendali penuh atas versi, pustaka, dan mesin; banyak pekerjaan Spark</td><td>EMR</td></tr>
</tbody></table></div>
<p>Untuk berkas pesanan TokoKita (puluhan baris sehari, atau 12.007 baris seluruh riwayat), Spark berlebihan. Lambda atau satu query Athena cukup. Jangan memilih alat paling besar hanya karena ada di lowongan.</p>
<aside class="kerja"><b>Di kerja:</b> cluster EMR di EC2 yang lupa dimatikan tetap ditagih. Pasang penghentian otomatis saat menganggur dan jadwal hapus.</aside>`,
      ],
      cek: {
        q: "Tim ingin Spark dengan versi pustaka tertentu, tanpa merawat mesin. Pilihan yang wajar?",
        opsi: [
          { t: "EMR Serverless", benar: true, kenapa: "Ia menjalankan Spark tanpa kamu mengelola cluster, dengan versi rilis yang dipilih." },
          { t: "Satu fungsi Lambda dengan memori paling besar untuk seluruh Spark", kenapa: "Lambda bukan untuk cluster Spark." },
          { t: "Menambah dua crawler Glue supaya pemrosesan berjalan lebih cepat", kenapa: "Crawler hanya mencatat skema, bukan mengolah data." },
        ],
      },
      latihan: ["cloud-11-14"],
    },
    {
      title: "Analis mau bertanya langsung ke berkas. Kenapa tagihannya besar?",
      topik: "Athena, partisi, partition projection, MSCK REPAIR, biaya pindai",
      isi: [
        `<p><b>Athena</b> menjalankan SQL langsung ke berkas di S3, tanpa server. Ia ditagih menurut data yang dipindai (dibaca). Untuk berkas terkompresi, yang dihitung ukuran terkompresinya. Jadi makin sedikit yang dibaca, makin murah.</p>
<p>Tiga cara menghematnya: <b>partisi</b> (saring tanggal, hanya prefix itu yang dibaca), format kolom seperti Parquet (hanya kolom yang dipakai), dan kompresi.</p>`,
        { sql: `select 'tanpa saringan' as query, count(*) as baris_dibaca from app.orders
union all
select 'hanya Oktober 2025', count(*) from app.orders
 where order_ts >= '2025-10-01' and order_ts < '2025-11-01';`, note: "Kalau berkas dipartisi per bulan, query Oktober hanya membaca 590 dari 12.007 baris." },
        `<h3>Katalog tidak tahu partisi baru</h3>
<p>Berkas hari ini masuk ke <code>day=31/</code>, tetapi katalog belum mencatat partisinya. Pilihannya: <code>ALTER TABLE ADD PARTITION</code>, crawler, <code>MSCK REPAIR TABLE orders</code> (hanya menambah partisi bergaya <code>nama=nilai</code>, tidak menghapus yang hilang, dan lambat untuk tabel besar), atau <b>partition projection</b>.</p>
<p>Dengan partition projection, kamu menulis aturan (misalnya tanggal dari 2024-01-01 sampai sekarang) di pengaturan tabel, dan Athena menghitung sendiri partisinya. Fitur ini hanya dipakai Athena; Redshift Spectrum dan EMR tetap memakai catatan katalog. Kalau lebih dari separuh partisi hitungan itu kosong, pakai partisi biasa.</p>`,
        { lang: "file", filename: "tabel-athena.sql", code: `CREATE EXTERNAL TABLE orders (order_id bigint, channel string, shipping_fee int)
PARTITIONED BY (dt string)
STORED AS PARQUET
LOCATION 's3://tokokita-bersih/orders/'
TBLPROPERTIES (
  'projection.enabled' = 'true',
  'projection.dt.type' = 'date',
  'projection.dt.format' = 'yyyy-MM-dd',
  'projection.dt.range' = '2024-01-01,NOW',
  'storage.location.template' = 's3://tokokita-bersih/orders/dt=\${dt}/'
);`, note: "Athena tidak bisa dijalankan di halaman ini; contoh untuk dibaca." },
        `<aside class="tips"><b>Tips:</b> di <i>workgroup</i> Athena kamu bisa memasang batas data pindai per query (minimal 10 MB). Query yang melewati batas dibatalkan.</aside>`,
      ],
      cek: {
        q: "Partisi hari ini tidak muncul di hasil query. Tabel tanpa partition projection. Langkah yang tepat?",
        opsi: [
          { t: "Daftarkan partisinya, misalnya ALTER TABLE ADD PARTITION", benar: true, kenapa: "Berkas sudah ada di S3, hanya katalog yang belum tahu." },
          { t: "Unggah ulang berkasnya sampai Athena akhirnya melihat berkas itu sendiri", kenapa: "Mengunggah ulang tidak menambah catatan partisi." },
          { t: "Ganti format berkas dari Parquet ke CSV agar lebih mudah ditemukan", kenapa: "Format tidak berhubungan dengan pencatatan partisi." },
        ],
      },
      latihan: ["cloud-11-15", "cloud-11-16"],
    },
    {
      title: "Data bersih harus masuk gudang dan keluar lagi. Lewat apa?",
      topik: "Redshift, COPY, UNLOAD, Redshift Serverless, Spectrum",
      isi: [
        `<p>Berkas bersih sudah ada di S3. Direktur membaca laporannya dari gudang data, dan gudang data di AWS bernama <b>Redshift</b>. Ada dua bentuk: cluster yang kamu atur sendiri, dan <b>Redshift Serverless</b> yang menambah dan mengurangi kapasitas sendiri. Di Serverless, <i>namespace</i> memegang data dan <i>workgroup</i> memegang komputasi.</p>
<h3>Memuat dengan COPY</h3>`,
        { lang: "file", filename: "muat.sql", code: `COPY staging.orders
FROM 's3://tokokita-bersih/orders/dt=2024-09-21/'
IAM_ROLE 'arn:aws:iam::123456789012:role/redshift-muat'
FORMAT AS PARQUET;`, note: "Tabel harus sudah ada. Role dipakai sebagai izin, bukan access key. 123456789012 adalah nomor account contoh." },
        `<p><b>COPY</b> memuat banyak berkas secara paralel dari prefix atau dari <i>manifest</i> (daftar berkas). Jauh lebih cepat daripada <code>INSERT</code> baris per baris.</p>
<h3>Mengeluarkan dengan UNLOAD</h3>`,
        { lang: "file", filename: "keluar.sql", code: `UNLOAD ('select * from mart.penjualan_harian')
TO 's3://tokokita-ekspor/penjualan/'
IAM_ROLE 'arn:aws:iam::123456789012:role/redshift-muat'
FORMAT PARQUET
PARTITION BY (bulan);`, note: "Bawaannya teks dipisah |, ditulis paralel menjadi beberapa berkas, dan gagal kalau menimpa berkas yang ada kecuali memakai ALLOWOVERWRITE." },
        `<h3>Spectrum: tanya berkas tanpa memuat</h3>
<p><b>Spectrum</b> membuat tabel luar (<i>external table</i>) yang menunjuk berkas di S3, memakai Glue Data Catalog. Cocok untuk riwayat lama yang jarang ditanya.</p>
<h3>Biaya Serverless</h3>
<p>Kapasitas diukur dalam RPU (<i>Redshift Processing Unit</i>, 1 RPU setara 16 GB memori). Menurut dokumentasi, kapasitas dasar bawaannya <b>128 RPU</b>; bisa diatur dari 4. Tagihan komputasi dihitung per detik dengan minimum 60 detik saat ada query, penyimpanan ditagih terpisah. Untuk latihan, turunkan kapasitas dasar dan pasang batas RPU-jam. Koneksi yang mengirim query pemeriksaan (misalnya <code>SELECT 1</code> dari connection pool) juga ikut ditagih.</p>`,
      ],
      cek: {
        q: "Riwayat 5 tahun jarang ditanya dan sudah ada di S3 sebagai Parquet. Cara paling hemat menanyakannya dari Redshift?",
        opsi: [
          { t: "Buat external table dan baca lewat Spectrum", benar: true, kenapa: "Berkas dibaca di tempat tanpa disalin ke penyimpanan gudang." },
          { t: "Muat semuanya dengan COPY, lalu simpan selamanya di tabel gudang", kenapa: "Kamu membayar penyimpanan gudang untuk data yang jarang dipakai." },
          { t: "Ubah semua berkas menjadi satu berkas teks besar tanpa kompresi", kenapa: "Itu memperbesar data yang harus dibaca." },
        ],
      },
      latihan: ["cloud-11-17"],
    },
    {
      title: "Gudangnya cepat untuk satu tabel, lambat saat digabung. Apa yang salah?",
      topik: "DISTKEY, SORTKEY",
      isi: [
        `<p>Redshift membagi baris ke banyak bagian komputasi (<i>slice</i>). Cara bagi disebut gaya distribusi.</p>
<ul>
<li><code>AUTO</code> (bawaan): Redshift memilih, biasanya ALL untuk tabel kecil lalu KEY atau EVEN.</li>
<li><code>EVEN</code>: bergiliran.</li>
<li><code>KEY</code> dengan <b>DISTKEY</b>: baris bernilai sama pada kolom itu berada di slice yang sama, sehingga join pada kolom itu tidak perlu memindah data.</li>
<li><code>ALL</code>: salinan penuh di setiap node (mesin di dalam gudang), untuk tabel kecil yang jarang berubah.</li>
</ul>
<p>Kunci yang tidak rata membuat satu slice kerja sendirian. Coba dengan 4 slice tiruan pada <code>app.order_items</code>.</p>`,
        { sql: `select abs(hashtext(product_id::text)::bigint) % 4 as slice,
       count(*) as baris
from app.order_items
group by 1 order by 1;`, note: "Kunci product_id: slice terbanyak berisi lebih dari dua kali slice tersedikit, karena produk 137 sendiri muncul 3.429 kali." },
        { sql: `select abs(hashtext(order_id::text)::bigint) % 4 as slice,
       count(*) as baris
from app.order_items
group by 1 order by 1;`, note: "Kunci order_id: hampir rata. Rumus hash Redshift berbeda, tetapi gejalanya sama." },
        `<h3>SORTKEY</h3>
<p>Redshift menyimpan data dalam blok 1 MB dan mencatat nilai terkecil dan terbesar tiap blok. Kalau tabel diurutkan menurut <b>SORTKEY</b> (misalnya tanggal), blok yang jelas tidak relevan dilewati. Tiruan dengan blok 1.000 baris:</p>`,
        { sql: `with urut as (
  select (row_number() over (order by order_ts) - 1) / 1000 as blok, order_ts from app.orders
), acak as (
  select (row_number() over (order by md5(order_id::text)) - 1) / 1000 as blok, order_ts from app.orders
), ringkas as (
  select 'diurutkan tanggal' as susunan, blok, min(order_ts) as mn, max(order_ts) as mx from urut group by blok
  union all
  select 'acak', blok, min(order_ts), max(order_ts) from acak group by blok
)
select susunan, count(*) as blok,
       count(*) filter (where mx >= '2025-10-01' and mn < '2025-11-01') as dibaca
from ringkas group by susunan order by susunan desc;`, note: "Untuk Oktober 2025: 2 blok dari 13 bila terurut, 12 dari 13 bila acak." },
        `<p>Susunan <i>compound</i> (bawaan) paling berguna kalau saringanmu memakai kolom pertama dalam urutan. Pilihan <code>AUTO</code> disarankan kalau kamu tidak yakin.</p>`,
      ],
      cek: {
        q: "Dua tabel besar sering digabung pada order_id. Pilihan DISTKEY yang masuk akal?",
        opsi: [
          { t: "order_id pada kedua tabel", benar: true, kenapa: "Baris yang akan bertemu sudah berada di slice yang sama, dan sebarannya rata." },
          { t: "status, karena hanya ada lima nilai sehingga mudah diingat semua orang", kenapa: "Sedikit nilai membuat sebarannya sangat timpang." },
          { t: "Tanggal pesanan pada satu tabel dan product_id pada tabel lain", kenapa: "Kunci berbeda membuat data harus dipindah saat join." },
        ],
      },
      latihan: ["cloud-11-18", "cloud-11-19"],
    },
    {
      title: "Berkas sering diperbarui. Bisakah S3 berperilaku seperti tabel?",
      topik: "Apache Iceberg, S3 Tables",
      isi: [
        `<p>Berkas biasa di S3 tidak bisa "diubah satu baris": kamu menulis ulang berkasnya, dan pembaca bisa melihat keadaan setengah jadi. <b>Apache Iceberg</b> menambahkan lapisan catatan di atas berkas: daftar berkas mana yang berlaku sekarang. Dengan itu tabel mendukung transaksi, perubahan skema, perubahan partisi, dan melihat keadaan lama (<i>time travel</i>).</p>
<p><b>S3 Tables</b> adalah jenis bucket khusus (<i>table bucket</i>) untuk tabel Iceberg. AWS menjalankan perawatannya otomatis: menggabungkan berkas kecil (<i>compaction</i>), membereskan snapshot lama, dan menghapus berkas yang tidak dirujuk. Athena, Redshift, dan Spark bisa membacanya, terutama setelah disambungkan ke Glue Data Catalog.</p>
<p>Ide dasarnya bisa ditiru: setiap perubahan menghasilkan daftar berkas baru, yang lama tetap ada.</p>`,
        { lang: "py", code: `berkas = {"a.parquet": [104487, 104488], "b.parquet": [104489]}
snapshot = [["a.parquet", "b.parquet"]]

berkas["a2.parquet"] = [104487]          # 104488 dihapus: tulis ulang berkas a
snapshot.append(["a2.parquet", "b.parquet"])

def isi(nomor):
    return sorted(x for f in snapshot[nomor] for x in berkas[f])

print("sekarang:", isi(-1))
print("sebelum hapus:", isi(0))`, note: "Pembaca selalu melihat satu daftar utuh, bukan keadaan setengah jadi." },
        `<p>Perlu S3 Tables? Kalau kamu sudah menulis tabel Iceberg di bucket biasa, kamu yang harus merawatnya. S3 Tables memindahkan perawatan itu ke AWS. Untuk satu berkas harian yang hanya ditambah, tabel biasa berpartisi sudah cukup.</p>`,
      ],
      cek: {
        q: "Apa yang dikerjakan S3 Tables yang tidak otomatis di bucket biasa berisi tabel Iceberg?",
        opsi: [
          { t: "Perawatan tabel seperti menggabungkan berkas kecil", benar: true, kenapa: "Perawatan itu dijalankan layanan secara otomatis." },
          { t: "Menulis query SQL untuk analis berdasarkan nama kolomnya", kenapa: "Query tetap ditulis oleh kamu atau analis. S3 Tables hanya menyimpan dan merawat tabelnya." },
          { t: "Mengubah berkas CSV mentah menjadi laporan bergambar", kenapa: "Ia hanya menyimpan dan merawat tabel." },
        ],
      },
      latihan: ["cloud-11-20"],
    },
    {
      title: "Klik pelanggan harus sampai sekarang, bukan besok pagi",
      topik: "Kinesis Data Streams, Firehose, MSK, shard",
      isi: [
        `<p>Halaman web mencatat <code>view</code>, <code>add_to_cart</code>, dan seterusnya di <code>raw.web_events</code>. Untuk alirannya ada tiga layanan.</p>
<div class="tw"><table class="t"><thead><tr><th>Layanan</th><th>Gunanya</th></tr></thead><tbody>
<tr><td><b>Kinesis Data Streams</b></td><td>menampung aliran; banyak pembaca boleh membaca</td></tr>
<tr><td><b>Firehose</b> (Amazon Data Firehose)</td><td>mengantar aliran ke S3, Redshift, atau tabel Iceberg tanpa kamu menulis pembaca</td></tr>
<tr><td><b>MSK</b></td><td>Apache Kafka terkelola, kalau tim sudah memakai Kafka</td></tr>
</tbody></table></div>
<p>Aliran Kinesis terdiri atas <b>shard</b>. Setiap shard menerima sampai 1.000 record atau 1 MB per detik, dan mengeluarkan sampai 2 MB per detik. Record punya <i>partition key</i>; hash MD5 dari kuncinya menentukan shard, jadi record dengan kunci sama berurutan di shard yang sama. Mode <i>on-demand</i> mengatur jumlah shard sendiri; mode <i>provisioned</i> kamu yang menetapkan. Data disimpan 24 jam secara bawaan, bisa sampai 365 hari.</p>`,
        { lang: "py", code: `import hashlib, math

def shard_dari(kunci, jumlah):
    angka = int(hashlib.md5(kunci.encode()).hexdigest(), 16)
    return angka * jumlah // 2**128

for kunci in ["pelanggan-322", "pelanggan-7", "pelanggan-322"]:
    print(kunci, "-> shard", shard_dari(kunci, 4))

rekaman_per_detik, ukuran_kb = 6000, 0.5
butuh = max(math.ceil(rekaman_per_detik / 1000), math.ceil(rekaman_per_detik * ukuran_kb / 1024))
print("shard provisioned yang dibutuhkan:", butuh)`, note: "Dua kunci berbeda boleh mendarat di shard yang sama. Angka 6.000 record per detik hanyalah contoh hitung." },
        `<p><b>Firehose</b> menampung dulu sampai 5 MB atau 300 detik (bawaan), mana yang lebih dulu, lalu menulis satu berkas. Itulah sebabnya datanya baru terlihat beberapa menit kemudian, dan sebaliknya ia tidak membuat jutaan berkas kecil.</p>
<p><b>MSK</b> mengurus pembuatan dan pemeliharaan cluster Kafka, sedangkan topik, producer, dan consumer tetap kamu urus seperti Kafka biasa. Ada pilihan <i>MSK Serverless</i> tanpa mengatur kapasitas broker.</p>`,
      ],
      cek: {
        q: "Tim hanya ingin menyimpan semua klik ke S3, tanpa menulis program pembaca. Layanan mana?",
        opsi: [
          { t: "Firehose", benar: true, kenapa: "Ia mengantar aliran ke S3 sendiri." },
          { t: "MSK, lalu tim menulis consumer Java sendiri yang menulis berkasnya", kenapa: "Itu berarti menulis dan merawat pembaca." },
          { t: "Kinesis Data Streams saja, tanpa pembaca apa pun di belakangnya", kenapa: "Data hanya tertahan di aliran lalu kedaluwarsa." },
        ],
      },
      latihan: ["cloud-11-21", "cloud-11-22"],
    },
    {
      title: "Sumbernya database aplikasi. Bagaimana perubahannya terbawa?",
      topik: "RDS, DynamoDB, DMS, CDC",
      isi: [
        `<p>Pesanan sebenarnya lahir di database aplikasi. Dua layanan yang sering muncul:</p>
<ul>
<li><b>RDS</b>: database relasional terkelola (PostgreSQL, MySQL, MariaDB, SQL Server, Oracle, Db2). AWS mengurus cadangan, tambalan, dan pemulihan; kamu tetap menyetel query.</li>
<li><b>DynamoDB</b>: database NoSQL (tidak berbentuk tabel relasional dengan kolom tetap). Setiap tabel punya <i>partition key</i>, kadang ditambah <i>sort key</i>. Perubahannya bisa dialirkan lewat DynamoDB Streams, disimpan 24 jam.</li>
</ul>
<h3>DMS: menyalin lalu mengikuti</h3>
<p><b>DMS</b> (<i>Database Migration Service</i>) memindahkan data dari satu database ke tujuan lain. <i>Full load</i> menyalin isi awal, lalu <b>CDC</b> (<i>change data capture</i>, menangkap perubahan) membaca log transaksi sumber dan menerapkan perubahannya. Di PostgreSQL ia memakai <i>logical replication slot</i>; di MySQL butuh binary log berbentuk baris. CDC-nya tidak seketika, dan keterlambatannya tidak dijamin.</p>
<p>Menerapkan perubahan ke tabel tujuan berarti mengambil versi terbaru tiap kunci, dan membuang yang terhapus.</p>`,
        { sql: `with perubahan(urutan, order_id, op, status) as (
  values (1, 104487, 'insert', 'processing'),
         (2, 104488, 'insert', 'processing'),
         (3, 104487, 'update', 'completed'),
         (4, 104488, 'delete', null)
), terakhir as (
  select *, row_number() over (partition by order_id order by urutan desc) as nomor
  from perubahan
)
select order_id, status from terakhir where nomor = 1 and op <> 'delete';`, note: "104487 diperbarui, 104488 hilang." },
        `<aside class="jebak"><b>Jebakan:</b> CDC dari database yang tidak menyimpan lognya cukup lama. Kalau tugas DMS berhenti semalam dan log lama sudah dibuang, kamu harus menyalin ulang dari awal. Di PostgreSQL masalahnya terbalik: replication slot menahan log sampai dibaca, jadi tugas yang lama berhenti bisa memenuhi disk database sumber.</aside>`,
      ],
      cek: {
        q: "Kamu ingin gudang tetap mengikuti perubahan status pesanan di database PostgreSQL. Mana yang cocok?",
        opsi: [
          { t: "DMS dengan full load lalu CDC", benar: true, kenapa: "Isi awal disalin, sesudahnya perubahan dibaca dari log." },
          { t: "Menyalin ulang seluruh tabel tiap menit lewat crawler Glue", kenapa: "Crawler tidak menyalin data, dan salin penuh tiap menit boros." },
          { t: "Mengaktifkan versioning pada bucket yang dipakai aplikasi", kenapa: "Versioning bucket tidak membaca perubahan database." },
        ],
      },
      latihan: ["cloud-11-23"],
    },
    {
      title: "Analis boleh lihat pesanan, tetapi tidak nomor telepon",
      topik: "Lake Formation, izin kolom dan baris",
      isi: [
        `<p>Dengan IAM saja, izin S3 bekerja per objek. Analis yang boleh membaca berkas pelanggan akan melihat semua kolomnya. <b>Lake Formation</b> menambahkan lapisan izin di atas Glue Data Catalog, gaya <code>GRANT</code> dan <code>REVOKE</code> database, sampai tingkat kolom, baris, dan sel.</p>
<p>Izin itu ditegakkan saat data dibaca lewat layanan yang terintegrasi, misalnya Athena, Redshift Spectrum, EMR, dan Glue. Lake Formation menambah model IAM, tidak menggantikannya, dan bisa dinyalakan bertahap lewat <i>hybrid access mode</i>: sebagian orang dan tabel memakai izin Lake Formation, sisanya tetap memakai izin IAM yang lama.</p>
<p>PostgreSQL juga punya izin per kolom, jadi gagasannya bisa kamu coba di sini. Role <code>analis</code> hanya diberi tiga kolom:</p>`,
        { sql: `create role analis;
grant usage on schema app to analis;
grant select (customer_id, full_name, segment) on app.customers to analis;

set role analis;
select customer_id, full_name, segment
from app.customers
order by customer_id limit 5;`, note: "<code>set role</code> membuat kita bertindak sebagai analis. Tiga kolom yang diizinkan terbaca seperti biasa." },
        `<p>Sekarang analis mencoba membaca nomor telepon:</p>`,
        { setup: `create role analis;
grant usage on schema app to analis;
grant select (customer_id, full_name, segment) on app.customers to analis;
set role analis;`, siap: "role analis dengan izin tiga kolom", sql: `select full_name, phone
from app.customers
limit 5;`, galat: "42501", note: "Ditolak, karena <code>phone</code> tidak termasuk izinnya. Di Lake Formation izinnya juga diberikan per kolom, hanya saja dicatat di katalog dan berlaku untuk berkas di S3." },
        `<h3>Yang sering keliru</h3>
<ul>
<li>Kalau analis masih punya izin IAM <code>s3:GetObject</code> ke bucket mentah, ia bisa membaca berkasnya langsung, di luar Lake Formation. Cabut izin itu.</li>
<li>Menyembunyikan kolom di laporan saja tidak cukup. Datanya masih bisa ditanya lewat query.</li>
</ul>
<p>Untuk ribuan tabel ada <i>LF-Tags</i>: label yang ditempel ke database, tabel, atau kolom, lalu izin diberikan per label.</p>`,
      ],
      cek: {
        q: "Kolom phone disembunyikan lewat Lake Formation, tetapi analis masih bisa membaca nomor telepon. Penyebab yang paling mungkin?",
        opsi: [
          { t: "Ia masih punya akses langsung ke berkas di S3", benar: true, kenapa: "Membaca berkas langsung melewati lapisan Lake Formation." },
          { t: "Athena tidak bisa memakai izin Lake Formation sama sekali untuk tabel", kenapa: "Athena termasuk layanan yang terintegrasi." },
          { t: "Izin kolom baru berlaku setelah tabelnya dimuat ulang dari awal", kenapa: "Tidak ada syarat memuat ulang." },
        ],
      },
      latihan: ["cloud-11-24"],
    },
    {
      title: "Kata sandi database dan kunci enkripsinya disimpan di mana?",
      topik: "Secrets Manager, KMS",
      isi: [
        `<p>DMS dan Redshift butuh kata sandi database. Jangan menulisnya di kode. <b>Secrets Manager</b> menyimpan rahasia (untuk Redshift, DMS, dan database lain), dan program mengambilnya saat jalan. Ia juga bisa <i>rotation</i>: mengganti rahasia berkala (memakai fungsi Lambda, kecuali untuk rotasi yang dikelola layanan).</p>
<h3>KMS: kunci untuk mengunci data</h3>
<p><b>KMS</b> (<i>Key Management Service</i>) menyimpan kunci enkripsi yang dipakai layanan lain. Ada tiga jenis <b>KMS key</b>.</p>
<div class="tw"><table class="t"><thead><tr><th>Jenis</th><th>Siapa mengatur</th><th>Biaya</th></tr></thead><tbody>
<tr><td>AWS owned</td><td>AWS, tidak terlihat di account-mu</td><td>gratis</td></tr>
<tr><td>AWS managed (<code>aws/s3</code>, dst.)</td><td>layanan AWS; kamu bisa melihat</td><td>tanpa iuran bulanan, pemakaian bisa ditagih</td></tr>
<tr><td>Customer managed</td><td>kamu (izin, rotasi, penghapusan)</td><td>iuran bulanan plus pemakaian</td></tr>
</tbody></table></div>
<p>Secrets Manager sendiri mengunci isinya dengan KMS key. Pakai kunci buatan sendiri kalau kamu harus mengatur siapa boleh membuka, atau membuktikannya ke auditor. Siapa pun yang membaca data terenkripsi dengan kunci itu juga butuh izin memakai kuncinya.</p>
<aside class="jebak"><b>Jebakan:</b> menghapus kunci yang masih dipakai. Data yang dikunci dengannya tidak bisa dibuka lagi. Penghapusan KMS key dijadwalkan dengan masa tunggu 7 sampai 30 hari (bawaannya 30). Pakai masa itu untuk memeriksa siapa yang masih memakainya.</aside>`,
      ],
      cek: {
        q: "Skrip memerlukan kata sandi database yang diganti tiap bulan. Cara terbaik?",
        opsi: [
          { t: "Ambil dari Secrets Manager saat skrip jalan", benar: true, kenapa: "Rotasi tidak mengharuskan kode diubah." },
          { t: "Tulis di berkas config yang ikut disimpan bersama kode di repositori", kenapa: "Itu membocorkan rahasia dan harus diubah tiap rotasi." },
          { t: "Simpan di nama bucket supaya hanya skrip yang tahu letaknya", kenapa: "Nama bucket bukan tempat rahasia." },
        ],
      },
      latihan: ["cloud-11-25"],
    },
    {
      title: "Pipeline merah semalam. Siapa yang mengubah apa?",
      topik: "CloudWatch, CloudTrail",
      isi: [
        `<p>Dua layanan, dua pertanyaan.</p>
<div class="tw"><table class="t"><thead><tr><th></th><th>CloudWatch</th><th>CloudTrail</th></tr></thead><tbody>
<tr><td>Menjawab</td><td>apa yang dikerjakan program, dan seberapa sehat</td><td>siapa melakukan tindakan apa di account</td></tr>
<tr><td>Isinya</td><td>log, angka (<i>metrics</i>), alarm</td><td>event API: dari konsol, CLI, SDK</td></tr>
</tbody></table></div>
<p>Di <b>CloudWatch</b> Logs, log ditata sebagai <i>log group</i> (satu aplikasi) berisi <i>log stream</i> (satu sumber). Masa simpan (<i>retention</i>) diatur per log group; atur sendiri supaya log tidak menumpuk. Buat <i>alarm</i> pada jumlah galat Lambda atau kegagalan Glue, lalu kirim lewat SNS.</p>
<p><b>CloudTrail</b> menyediakan <i>Event history</i>: 90 hari terakhir event pengelolaan di satu Region, bisa dicari, gratis dilihat. Untuk menyimpan lebih lama atau mencatat akses objek S3 (<i>data events</i>), buat <i>trail</i> yang menulis ke bucket; data events dan penyimpanan punya biaya.</p>
<h3>Contoh penyelidikan</h3>
<p>Berkas 21 September hilang. CloudWatch menunjukkan Lambda gagal dengan <code>NoSuchKey</code>. CloudTrail menjawab siapa yang memanggil <code>DeleteObject</code>, asalkan data events sudah dinyalakan. Kalau belum, tidak ada catatannya, jadi nyalakan sebelum dibutuhkan.</p>`,
      ],
      cek: {
        q: "Kamu mau tahu siapa menghapus aturan lifecycle bucket kemarin. Ke mana dulu?",
        opsi: [
          { t: "Event history CloudTrail", benar: true, kenapa: "Perubahan pengaturan bucket adalah event pengelolaan, tersimpan 90 hari." },
          { t: "CloudWatch Logs milik fungsi Lambda yang memproses berkasnya", kenapa: "Log fungsi tidak mencatat perubahan pengaturan bucket." },
          { t: "Glue Data Catalog, karena ia mencatat semua tindakan di account", kenapa: "Katalog hanya mencatat skema data." },
        ],
      },
      latihan: ["cloud-11-26"],
    },
    {
      title: "Database di jaringan pribadi. Bagaimana Glue menjangkaunya, dan kenapa NAT mahal?",
      topik: "VPC, subnet, security group, gateway endpoint",
      isi: [
        `<p>Job Glue harus mengambil data dari database yang tidak boleh terlihat dari internet. Untuk itu kamu perlu mengenal <b>VPC</b> (<i>Virtual Private Cloud</i>), jaringan virtual milikmu di AWS. Data engineer tidak perlu menguasai semuanya, cukup empat bagian.</p>
<ul>
<li><b>Subnet</b>: rentang alamat di dalam VPC, berada di satu Availability Zone. Subnet publik punya jalur ke internet, subnet pribadi tidak.</li>
<li><b>Route table</b>: menentukan ke mana lalu lintas diarahkan.</li>
<li><b>Security group</b>: pintu pada benda itu sendiri, misalnya "RDS hanya menerima port 5432 dari security group Glue".</li>
<li><b>Endpoint</b>: jalan pribadi ke layanan AWS tanpa lewat internet.</li>
</ul>
<p>Kalau job Glue dipasang di subnet pribadi untuk menjangkau RDS, ia tetap perlu jalan ke S3. Lewat <i>NAT gateway</i> (pintu keluar ke internet) bisa, tetapi NAT gateway ditagih. <b>Gateway endpoint</b> untuk S3 tidak dikenai biaya tambahan dan cukup ditambahkan ke route table.</p>
<p>Membuat VPC tidak dikenai biaya, tetapi beberapa komponennya (NAT gateway, alamat IPv4 publik) ditagih.</p>
<aside class="jebak"><b>Jebakan:</b> mengekspos RDS ke internet dengan aturan <code>0.0.0.0/0</code> supaya "cepat jalan". Taruh RDS di subnet pribadi.</aside>`,
      ],
      cek: {
        q: "Job di subnet pribadi hanya perlu membaca dan menulis S3. Cara termurah menghubungkannya?",
        opsi: [
          { t: "Gateway endpoint S3", benar: true, kenapa: "Tanpa biaya tambahan dan tanpa lewat internet." },
          { t: "NAT gateway baru khusus untuk lalu lintas ke S3 setiap malam", kenapa: "Berfungsi, tetapi NAT gateway ditagih." },
          { t: "Memberi RDS alamat publik supaya job bisa lewat sana", kenapa: "Itu membuka database tanpa menyelesaikan jalur ke S3." },
        ],
      },
      latihan: ["cloud-11-27"],
    },
    {
      title: "Bagaimana semua itu dikerjakan dari Python?",
      topik: "boto3",
      isi: [
        `<p>Tidak semua hal dikerjakan lewat klik di konsol. Skrip di kantor yang mengunggah berkas malam ini memakai <b>boto3</b>, pustaka Python resmi untuk AWS. Ia tidak tersedia di halaman ini, jadi bacalah. Kredensialnya tidak ditulis di kode: boto3 mengambil dari role tempat program jalan, atau dari profil di komputermu.</p>`,
        { lang: "file", filename: "muat_harian.py", code: `import boto3

s3 = boto3.client("s3", region_name="ap-southeast-1")
s3.upload_file("orders.csv", "tokokita-raw",
               "orders/year=2024/month=09/day=21/orders.csv")

# daftar semua objek, per 1.000, sampai habis
halaman = s3.get_paginator("list_objects_v2")
for h in halaman.paginate(Bucket="tokokita-raw", Prefix="orders/"):
    for objek in h.get("Contents", []):
        print(objek["Key"], objek["Size"])

athena = boto3.client("athena", region_name="ap-southeast-1")
q = athena.start_query_execution(
    QueryString="select count(*) from orders where dt = '2024-09-21'",
    QueryExecutionContext={"Database": "tokokita"},
    WorkGroup="latihan",
)
status = athena.get_query_execution(QueryExecutionId=q["QueryExecutionId"])
print(status["QueryExecution"]["Status"]["State"])`, note: "<code>start_query_execution</code> hanya memulai. Hasilnya belum siap; program harus menanyakan status sampai SUCCEEDED atau FAILED. Tempat menyimpan hasil query di S3 diatur di workgroup (kelompok pengaturan Athena)." },
        `<p>Cara baca: <code>boto3.client("s3")</code> membuat sambungan ke satu layanan, lalu setiap tindakan menjadi satu metode. <i>Paginator</i> mengurus potongan 1.000 seperti di halaman prefix.</p>
<p>Menunggu status ditiru di sini:</p>`,
        { lang: "py", code: `jawaban = iter(["QUEUED", "RUNNING", "RUNNING", "SUCCEEDED"])

def status_query():
    return next(jawaban)

panggilan = 0
while True:
    s = status_query()
    panggilan += 1
    if s in ("SUCCEEDED", "FAILED", "CANCELLED"):
        break
print(s, "setelah", panggilan, "kali tanya")`, note: "Di program asli, beri jeda di antara pertanyaan supaya tidak membanjiri layanan." },
      ],
      cek: {
        q: "Skripmu mencetak hasil Athena tepat setelah start_query_execution, dan hasilnya kosong. Kenapa?",
        opsi: [
          { t: "Query masih berjalan, status harus ditunggu dulu", benar: true, kenapa: "Panggilan itu hanya memulai query." },
          { t: "Athena menolak semua query yang dikirim lewat pustaka Python resmi", kenapa: "Athena menerima query dari boto3." },
          { t: "Berkasnya terlalu kecil sehingga Athena tidak membacanya", kenapa: "Ukuran kecil tidak membuat hasil kosong." },
        ],
      },
      latihan: ["cloud-11-28"],
    },
    {
      title: "Kamu mau latihan sendiri. Bagaimana tidak kena tagihan?",
      topik: "Free Tier, AWS Budgets, pembersihan",
      isi: [
        `<p>Menurut dokumentasi AWS (dibaca 28 Desember 2026), saat mendaftar kamu memilih paket <b>Free account plan</b> atau <b>Paid account plan</b>. Pelanggan baru menerima kredit 100 dolar AS, dan bisa mendapat sampai 100 dolar lagi dengan menyelesaikan kegiatan. Ini disebut <b>Free Tier</b>.</p>
<ul>
<li>Free account plan: tidak ada tagihan selama belum naik ke paket berbayar, dan berakhir setelah 6 bulan atau saat kredit habis, mana yang lebih dulu. Sebagian layanan dan pembelian tidak tersedia.</li>
<li>Paid account plan: kredit dipakai dulu, sesudahnya kamu ditagih harga biasa.</li>
</ul>
<p>Syarat bisa berubah, jadi baca <a href="https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier.html">halaman resminya</a> sebelum mendaftar.</p>
<p>Kredit Free Tier bukan uang tak terbatas, jadi pasang pagar dari hari pertama.</p>
<h3>Pagar</h3>
<ol class="alur">
<li>Buat <b>AWS Budgets</b> bulanan kecil dengan peringatan email. Ingat: datanya diperbarui sampai tiga kali sehari, biasanya selang 8 sampai 12 jam, jadi peringatan bisa terlambat.</li>
<li>Kenali yang menagih saat menganggur: cluster EMR dan Redshift, RDS, NAT gateway, MWAA, shard Kinesis provisioned.</li>
<li>Setelah latihan, hapus: cluster, database (termasuk snapshot), NAT gateway, aliran, isi bucket beserta versi lamanya.</li>
<li>Beri tag nama proyek supaya sisa mudah dicari.</li>
</ol>
<p>Contoh hitung dengan angka karangan (bukan harga AWS): kalau sesuatu menghabiskan 0,50 dolar per jam dan lupa dimatikan seminggu, habisnya sekian.</p>`,
        { sql: `select 0.50 * 24 * 7 as dolar_seminggu;`, note: "84 dolar dalam seminggu, hampir seluruh kredit awal." },
        `<aside class="kerja"><b>Di kerja:</b> sebelum menyalakan sesuatu, cari halaman harganya dan hitung untuk sehari penuh, bukan untuk lima menit latihanmu.</aside>`,
      ],
      cek: {
        q: "Kamu memasang budget 5 dolar. Apakah itu menghentikan tagihan pada 5 dolar?",
        opsi: [
          { t: "Tidak, budget hanya memperingatkan dan datanya bisa terlambat", benar: true, kenapa: "Penghentian butuh tindakan tambahan, dan angka budget tertinggal beberapa jam." },
          { t: "Ya, semua layanan langsung dimatikan begitu angka 5 dolar tercapai", kenapa: "Budget tidak mematikan layanan secara bawaan." },
          { t: "Ya, AWS menolak semua permintaan baru setelah angka itu terlewati", kenapa: "Tidak ada penolakan otomatis seperti itu untuk layanan data." },
        ],
      },
      latihan: ["cloud-11-29"],
    },
  ],
  perintah: [],
  tsql: [],
  summary: [
    "Account adalah wadah tagihan, Region adalah wilayah, dan Availability Zone adalah lokasi terpisah di dalam Region. Jangan kerja harian dengan root user.",
    "IAM memutuskan: semua ditolak dulu, Allow membuka, Deny yang cocok selalu menang. Beri layanan sebuah role, bukan access key.",
    "Di S3, nama berkas adalah key. Prefix bergaya year=/month= menjadi partisi. Lifecycle memindah kelas penyimpanan, versioning menyelamatkan yang tertimpa.",
    "Event S3 terkirim setidaknya sekali. Lambda untuk pekerjaan pendek, Glue untuk ETL, EMR kalau butuh Spark yang kamu atur.",
    "EventBridge memicu, Step Functions atau MWAA mengurutkan.",
    "Athena ditagih menurut data dipindai. Redshift: COPY untuk masuk, UNLOAD untuk keluar, DISTKEY dan SORTKEY untuk kecepatan.",
    "Kinesis menampung aliran, Firehose mengantar ke S3, MSK adalah Kafka terkelola. DMS membawa perubahan database.",
    "Lake Formation mengatur kolom dan baris, KMS dan Secrets Manager menjaga rahasia, CloudWatch melihat program, CloudTrail melihat tindakan.",
    "Pasang budget, dan hapus yang menagih saat menganggur.",
  ],
  drills,
};
