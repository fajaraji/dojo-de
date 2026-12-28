// Bagian 7, bab 5: merilis perubahan tanpa merusak yang sudah jalan. Kasusnya mengganti nama kolom shipping_fee
// menjadi delivery_fee padahal lima pemakai masih membaca dan menulis nama lama.
// Daftar klaim dan URL: docs/riset/2026-12-28-sumber-adv-05.md. Angka data dihitung dengan tools/query.mjs.
import { drills, SIAP_PESANAN, SIAP_DUA_KOLOM, SIAP_SEMUA } from "./soal/adv-05.js";

const SEBUTAN_PESANAN = "tabel <code>pesanan</code> (salinan delapan pesanan)";
const SEBUTAN_DUA = "tabel <code>pesanan</code> dengan dua kolom ongkir dan trigger penyamanya";
const SEBUTAN_SEMUA = "tabel <code>pesanan</code> berisi 12.007 pesanan, kolom <code>delivery_fee</code> masih kosong";

const TRIGGER = `create function samakan_ongkir() returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    new.delivery_fee := coalesce(new.delivery_fee, new.shipping_fee);
    new.shipping_fee := coalesce(new.shipping_fee, new.delivery_fee);
  elsif new.delivery_fee is distinct from old.delivery_fee then
    new.shipping_fee := new.delivery_fee;
  elsif new.shipping_fee is distinct from old.shipping_fee then
    new.delivery_fee := new.shipping_fee;
  end if;
  return new;
end $$;

create trigger samakan_ongkir before insert or update on pesanan
  for each row execute function samakan_ongkir();`;

const FLYWAY_V = `-- Langkah expand: hanya menambah, tidak membuang apa pun.
alter table pesanan add column delivery_fee numeric(12,2);`;

const LIQUIBASE = `--liquibase formatted sql

--changeset rina:2026-10-31-tambah-delivery-fee
alter table pesanan add column delivery_fee numeric(12,2);
--rollback alter table pesanan drop column delivery_fee;`;

const ALEMBIC = `"""tambah delivery_fee ke pesanan"""
from alembic import op
import sqlalchemy as sa

revision = "7c1a9f2b4d10"
down_revision = "3f8e0b6a2c55"


def upgrade() -> None:
    op.add_column("pesanan", sa.Column("delivery_fee", sa.Numeric(12, 2)))


def downgrade() -> None:
    op.drop_column("pesanan", "delivery_fee")`;

const RUNNER = `import hashlib
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("create table riwayat (versi text primary key, sidik text)")

migrasi = [
    ("V001", "create table pesanan (order_id integer, shipping_fee integer)"),
    ("V002", "alter table pesanan add column delivery_fee integer"),
]

def naikkan(daftar):
    for versi, sql in daftar:
        sidik = hashlib.sha256(sql.encode()).hexdigest()[:8]
        lama = db.execute("select sidik from riwayat where versi = ?", (versi,)).fetchone()
        if lama is None:
            db.execute(sql)
            db.execute("insert into riwayat values (?, ?)", (versi, sidik))
            print(versi, "dijalankan")
        elif lama[0] == sidik:
            print(versi, "dilewati, sudah pernah")
        else:
            print(versi, "DITOLAK: isinya berubah sejak dijalankan")
            return

print("Pertama kali:")
naikkan(migrasi)
print("Diulang:")
naikkan(migrasi)
print("Setelah V001 disunting orang:")
migrasi[0] = ("V001", "create table pesanan (order_id integer, ongkir integer)")
naikkan(migrasi)`;

const WORKFLOW = `name: rilis
on:
  push:
    branches: [main]

permissions:
  contents: read
  id-token: write          # boleh meminta token OIDC

concurrency: rilis-prod    # dua rilis tidak berjalan bersamaan

jobs:
  staging:
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - run: echo "pasang ke staging, lalu smoke test"

  prod:
    needs: staging         # hanya jalan kalau staging lulus
    runs-on: ubuntu-latest
    environment: prod      # menunggu persetujuan di sini
    steps:
      - uses: azure/login@v3
        with:
          client-id: \${{ secrets.AZURE_CLIENT_ID }}
          tenant-id: \${{ secrets.AZURE_TENANT_ID }}
          subscription-id: \${{ secrets.AZURE_SUBSCRIPTION_ID }}
      - run: echo "pasang ke prod, lalu smoke test"`;

const DEPLOYMENT = `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-laporan
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api-laporan
  template:
    metadata:
      labels:
        app: api-laporan
    spec:
      containers:
      - name: api
        image: ghcr.io/tokokita/api-laporan:2026.10.31-1
        ports:
        - containerPort: 8080
        readinessProbe:
          httpGet:
            path: /siap
            port: 8080
        livenessProbe:
          httpGet:
            path: /hidup
            port: 8080`;

const SERVICE = `apiVersion: v1
kind: Service
metadata:
  name: api-laporan
spec:
  selector:
    app: api-laporan
  ports:
  - protocol: TCP
    port: 80
    targetPort: 8080`;

const CRONJOB = `apiVersion: batch/v1
kind: CronJob
metadata:
  name: muat-pesanan
spec:
  schedule: "0 2 * * *"
  timeZone: "Asia/Jakarta"
  concurrencyPolicy: Forbid
  startingDeadlineSeconds: 3600
  jobTemplate:
    spec:
      backoffLimit: 2
      template:
        spec:
          restartPolicy: Never
          containers:
          - name: muat
            image: ghcr.io/tokokita/muat-pesanan:2026.10.31-1
            envFrom:
            - configMapRef:
                name: muat-pesanan-atur
            - secretRef:
                name: muat-pesanan-rahasia`;

const CONFIG = `apiVersion: v1
kind: ConfigMap
metadata:
  name: muat-pesanan-atur
data:
  DB_HOST: db-prod.internal
  JUMLAH_PER_BATCH: "4000"
---
apiVersion: v1
kind: Secret
metadata:
  name: muat-pesanan-rahasia
type: Opaque
stringData:
  DB_PASSWORD: ganti-lewat-sistem-rahasia`;

const HELM = `# values-prod.yaml : angka yang berbeda untuk prod
replicas: 3
image:
  tag: 2026.10.31-1
db:
  host: db-prod.internal

# templates/deployment.yaml (potongan) : cetakan yang membaca angka di atas
# replicas: {{ .Values.replicas }}
# image: ghcr.io/tokokita/api-laporan:{{ .Values.image.tag }}`;

export default {
  id: "adv-05",
  part: "advanced",
  title: "Merilis perubahan tanpa merusak yang sudah jalan",
  topik: "expand and contract, migrasi skema, dev/staging/prod, blue-green, canary, feature flag, rollback, Kubernetes, Helm, GitOps",
  lead: "Satu nama kolom mau diganti, padahal lima orang dan program memakainya setiap hari. Di bab ini kamu belajar merilis perubahan seperti itu tanpa seorang pun terganggu, dan membaca berkas yang menjalankan pekerjaan tim di server.",
  minutes: 200,
  goals: [
    "Mengganti nama kolom yang sedang dipakai dengan pola tambah dulu, buang belakangan, tanpa satu pun query rusak.",
    "Menulis dan membaca migrasi skema Flyway, Liquibase, dan Alembic, dan memilih di antaranya.",
    "Menjelaskan beda dev, staging, dan prod serta memisahkan konfigurasi dari kode.",
    "Menaikkan artifact yang sama dari staging ke prod, dengan persetujuan dan login OIDC tanpa rahasia tersimpan.",
    "Menulis smoke test, dan memilih antara blue-green, canary, dan feature flag.",
    "Memutuskan kapan rollback dan kapan roll forward, terutama kalau datanya sudah berubah.",
    "Membaca berkas YAML Kubernetes tim: Pod, Deployment, Service, CronJob, ConfigMap, Secret, dan mengenali KubernetesExecutor, Helm, serta GitOps.",
  ],
  terms: [
    { term: "kompatibel mundur", def: "Perubahan yang tidak merusak pemakai lama: program yang ditulis sebelum perubahan itu tetap jalan sesudahnya, tanpa diubah." },
    { term: "migrasi skema", def: "Satu perubahan struktur database (menambah, mengubah, atau membuang tabel dan kolom) yang ditulis sebagai berkas bernomor, disimpan di Git, dan dijalankan sekali di setiap database." },
    { term: "expand and contract", def: "Cara mengubah sesuatu yang sedang dipakai dalam dua babak: tambah yang baru di samping yang lama (expand), pindahkan semua pemakai, lalu buang yang lama (contract)." },
    { term: "lingkungan", def: "Salinan lengkap sistem untuk keperluan berbeda: dev untuk mencoba, staging untuk gladi bersih yang mirip prod, prod (production) yang dipakai orang sungguhan." },
    { term: "artifact", def: "Barang jadi hasil membangun kode, misalnya image container atau berkas wheel, yang disimpan bernomor dan dipasang apa adanya di lingkungan mana pun." },
    { term: "smoke test", def: "Pemeriksaan singkat sesudah memasang sesuatu untuk memastikan hal paling dasar masih jalan, sebelum orang lain memakainya." },
    { term: "blue-green", def: "Cara rilis dengan dua salinan: yang satu melayani, yang lain disiapkan dan diuji, lalu lalu lintas dipindahkan ke yang baru." },
    { term: "canary", def: "Cara rilis dengan memberikan versi baru kepada sebagian kecil pemakai atau data dulu, memantaunya, lalu memperluas sedikit demi sedikit." },
    { term: "feature flag", def: "Saklar di pengaturan yang menyalakan atau mematikan satu fitur tanpa memasang ulang kode." },
    { term: "rollback", def: "Mengembalikan sistem ke versi sebelumnya." },
    { term: "roll forward", def: "Memperbaiki masalah dengan merilis versi baru yang lebih baik, bukan mundur." },
    { term: "kubernetes", def: "Sistem yang menjalankan container di sekumpulan mesin dan terus menjaga keadaannya sama dengan yang tertulis di berkas pengaturan. Sering disingkat K8s." },
    { term: "pod", def: "Satuan terkecil yang dijalankan Kubernetes: satu atau beberapa container yang hidup, mati, dan berbagi jaringan bersama." },
    { term: "manifest", def: "Berkas YAML yang menyatakan objek Kubernetes yang kamu inginkan, berisi <code>apiVersion</code>, <code>kind</code>, <code>metadata</code>, dan <code>spec</code>." },
    { term: "helm", def: "Pengelola paket untuk Kubernetes. Paketnya disebut chart, dan satu pemasangan chart disebut release." },
    { term: "gitops", def: "Cara kerja yang menjadikan repo Git satu-satunya catatan keadaan yang diinginkan, dan sebuah program terus menyamakan sistem nyata dengannya." },
    { term: "oidc", def: "OpenID Connect. Di GitHub Actions, cara job membuktikan dirinya ke cloud dengan token berumur pendek, sehingga tidak ada password cloud yang disimpan." },
  ],
  introduces: ["py:import base64"],
  sections: [
    {
      title: "Ganti nama satu kolom. Apa sulitnya?",
      topik: "perubahan yang merusak, kompatibel mundur, RENAME COLUMN",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Data lead, ticket</b><p>Please rename <code>shipping_fee</code> to <code>delivery_fee</code> in the orders table. Nobody using it should notice.</p></blockquote>
<p>Kalimat terakhir yang menentukan: tidak seorang pun boleh merasakan apa-apa. Tim keuangan dulu pernah bingung dengan nama <code>shipping_fee</code> (<a href="#sql-01">bab 1</a>), jadi nama barunya masuk akal. Tetapi kolom itu dipakai lima pihak:</p>
<div class="tw"><table class="t"><tr><th>Pemakai</th><th>Yang dilakukannya</th></tr>
<tr><td>Laporan bulanan tim keuangan</td><td>membaca, menjumlahkan ongkir</td></tr>
<tr><td>Query tim pemasaran</td><td>membaca, mencari pesanan bebas ongkir</td></tr>
<tr><td>View untuk dashboard</td><td>membaca</td></tr>
<tr><td>Pipeline muat pesanan malam hari</td><td>menulis baris baru</td></tr>
<tr><td>Skrip ekspor ke mitra kurir</td><td>membaca</td></tr></table></div>
<p>Semua contoh memakai salinan delapan pesanan yang sudah kamu kenal, bernama <code>pesanan</code>. Database latihan membatalkan semua perubahan setelah setiap contoh, jadi kamu bebas mengubahnya. Perintah yang paling jelas untuk ganti nama adalah <code>ALTER TABLE ... RENAME COLUMN</code>. Jalankan, lalu lihat apa yang terjadi pada laporan tim keuangan:</p>`,
        { sql: SIAP_PESANAN + "\n\nalter table pesanan rename column shipping_fee to delivery_fee;\n\n-- query lama milik tim keuangan\nselect sum(shipping_fee) from pesanan;", galat: "42703",
          note: "Kode 42703 berarti kolom tidak ada. Perintah ganti namanya sukses, query yang rusak adalah milik orang lain, dan kamu baru tahu dari pesan mereka." },
        `<p>Perubahan seperti ini disebut <b>perubahan yang merusak</b> (<a href="#pipe-09">bab kualitas data</a>). Lawannya <b>kompatibel mundur</b>: pemakai lama tetap jalan tanpa diubah.</p>
<div class="tw"><table class="t"><tr><th>Perubahan</th><th>Kompatibel mundur?</th><th>Alasan</th></tr>
<tr><td>Menambah kolom yang boleh kosong</td><td>Ya, pada umumnya</td><td>Query lama tidak menyebutnya. Kecuali yang memakai <code>select *</code> dan mengandalkan urutan kolom.</td></tr>
<tr><td>Menambah tabel atau view</td><td>Ya</td><td>Tidak ada yang bergantung padanya.</td></tr>
<tr><td>Menambah kolom NOT NULL tanpa nilai bawaan</td><td>Tidak</td><td>Penulis lama tidak mengisinya, jadi INSERT ditolak.</td></tr>
<tr><td>Mengganti nama atau membuang kolom</td><td>Tidak</td><td>Query yang menyebut nama lama gagal.</td></tr>
<tr><td>Mengganti tipe atau satuan (rupiah menjadi ribuan)</td><td>Tidak</td><td>Bisa gagal, atau lebih buruk: jalan dengan angka salah tanpa error.</td></tr></table></div>
<p>PostgreSQL punya satu kejutan: <b>view</b> tetap jalan setelah ganti nama, karena view menyimpan rujukan ke kolomnya, bukan teks namanya.</p>`,
        { sql: SIAP_PESANAN + "\ncreate view dasbor_ongkir as select channel, sum(shipping_fee) as ongkir from pesanan group by channel;\n\nalter table pesanan rename column shipping_fee to delivery_fee;\n\nselect * from dasbor_ongkir order by channel;",
          note: "Dashboard selamat, padahal tim keuangan dan pipeline tidak. Karena sebagian selamat, orang sering mengira semuanya selamat. Jangan jadikan view yang jalan sebagai bukti perubahanmu aman." },
      ],
      cek: {
        q: "Kamu mengganti nama kolom, lalu memeriksa bahwa semua view di database masih bisa di-select. Apakah perubahanmu sudah terbukti aman?",
        opsi: [
          { t: "Belum, query di luar database belum diperiksa", benar: true, kenapa: "Skrip, pipeline, dan notebook menyimpan teks query dengan nama lama. PostgreSQL tidak tahu apa-apa tentang mereka." },
          { t: "Sudah, karena view ikut diperbarui otomatis", kenapa: "Itu benar untuk view saja. Teks query di luar database tidak ikut berubah." },
          { t: "Sudah, asalkan tidak ada error saat ALTER", kenapa: "ALTER hanya memeriksa database. Pemakai baru gagal saat mereka menjalankan query-nya." },
        ],
      },
      latihan: ["adv-05-01"],
    },
    {
      title: "Bagaimana mengganti nama tanpa mematikan yang lama?",
      topik: "expand and contract, ADD COLUMN, lock",
      isi: [
        `<p>Caranya: jangan mengganti. Tambahkan kolom baru di sebelah kolom lama, pindahkan pemakai satu per satu, dan buang yang lama setelah tidak ada yang memakainya. Pola ini disebut <b>expand and contract</b>: dilebarkan dulu dengan yang baru (<i>expand</i>), lalu disempitkan lagi dengan membuang yang lama (<i>contract</i>).</p>
<ol class="alur"><li>Expand <small>tambah kolom baru</small></li><li>Dual write <small>isi keduanya</small></li><li>Backfill <small>isi baris lama</small></li><li>Pindahkan <small>pemakai, satu per satu</small></li><li>Contract <small>buang kolom lama</small></li></ol>
<p>Lima pihak tadi tidak perlu pindah di hari yang sama. Laporan keuangan bisa pindah Senin, skrip kurir bulan depan. Setiap langkah dirilis sendiri, dan setiap langkah bisa dibatalkan tanpa kehilangan data, kecuali yang terakhir.</p>`,
        { sql: SIAP_PESANAN + "\n\nalter table pesanan add column delivery_fee numeric(12,2);\n\nselect order_id, shipping_fee, delivery_fee from pesanan order by order_id limit 4;",
          note: "Kolom baru ada, isinya NULL. Query lama tidak terganggu sama sekali." },
        `<p><code>ADD COLUMN</code> tanpa nilai bawaan hanya mengubah catatan struktur, tidak menulis ulang baris. Menurut dokumentasi PostgreSQL, dengan nilai bawaan yang tetap pun tabel tidak perlu ditulis ulang. Yang memaksa tulis ulang misalnya nilai bawaan yang berubah-ubah seperti <code>clock_timestamp()</code>.</p>
<p>Tetapi cepat bukan berarti tanpa kunci. <code>ALTER TABLE</code> mengambil kunci paling kuat (<code>ACCESS EXCLUSIVE</code>, <a href="#sql-18">bab lock</a>) kecuali disebut lain, jadi ia menunggu query yang sedang berjalan, dan selama menunggu, query baru antre di belakangnya. Di prod, biasakan membatasi waktu tunggu:</p>
<pre class="sql"><code>set lock_timeout = '3s';
alter table pesanan add column delivery_fee numeric(12,2);</code></pre>
<p>Kalau kunci tidak didapat dalam 3 detik, perintahnya gagal dan bisa dicoba lagi nanti. Lebih baik gagal daripada menahan seluruh toko. Contoh ini hanya untuk dibaca: di sini kamu satu-satunya pengguna, jadi tidak ada yang bisa mengunci.</p>`,
      ],
      cek: {
        q: "Rekanmu ingin menambah kolom baru sebagai <code>NOT NULL</code> tanpa nilai bawaan, pada tabel yang sedang menerima pesanan. Apa yang akan terjadi?",
        opsi: [
          { t: "Ditolak, karena baris lama tidak punya nilainya", benar: true, kenapa: "PostgreSQL tidak bisa memenuhi NOT NULL untuk baris yang sudah ada. Di tabel kosong pun penulis lama nanti gagal INSERT karena tidak mengisinya." },
          { t: "Berhasil, dan baris lama diisi angka nol", kenapa: "PostgreSQL tidak mengarang nilai. Tanpa DEFAULT tidak ada yang bisa dipakai untuk mengisi." },
          { t: "Berhasil, dan NOT NULL baru berlaku untuk baris baru", kenapa: "Constraint berlaku untuk semua baris. Menunda pemeriksaan baris lama adalah urusan CHECK dengan NOT VALID, yang dibahas saat contract." },
        ],
      },
      latihan: ["adv-05-02"],
    },
    {
      title: "Pipeline masih menulis kolom lama. Bagaimana?",
      topik: "dual write, trigger",
      isi: [
        `<p>Besok pagi pipeline memasukkan pesanan baru dan hanya mengisi <code>shipping_fee</code>. Tim yang sudah pindah membaca <code>delivery_fee</code> dan melihat kosong. Selama masa peralihan, kedua kolom harus selalu sama, siapa pun yang menulis. Menulis ke dua tempat sekaligus disebut <b>dual write</b>.</p>
<p>Menyuruh semua penulis mengisi dua kolom berarti mengubah semuanya dulu, padahal justru itu yang belum bisa. Lebih aman database sendiri yang menyamakan, memakai <b>trigger</b> (<a href="#sql-17">bab trigger</a>): fungsi yang dipanggil otomatis sebelum baris ditulis.</p>`,
        { lang: "file", filename: "samakan-ongkir.sql", code: TRIGGER, note: "<code>new</code> adalah baris yang akan disimpan, <code>old</code> adalah isinya sebelum diubah. <code>is distinct from</code> membandingkan yang boleh NULL (<a href=\"#sql-02\">bab 2</a>)." },
        `<p>Baca dari <code>if</code>. Saat INSERT, kolom yang kosong disalin dari yang terisi. Saat UPDATE, kolom yang baru berubah menang dan menyalin ke yang lain. Sekarang pipeline lama dan aplikasi baru menulis bergantian, dan keduanya tetap terbaca:</p>`,
        { sql: SIAP_DUA_KOLOM + "\n\n-- pipeline lama: hanya tahu shipping_fee\ninsert into pesanan (order_id, order_ts, channel, status, shipping_fee)\nvalues (900001, '2025-10-31 20:00', 'web', 'completed', 9000);\n\n-- aplikasi baru: hanya tahu delivery_fee\nupdate pesanan set delivery_fee = 20000 where order_id = 104487;\n\nselect order_id, shipping_fee, delivery_fee from pesanan where order_id in (104487, 900001) order by order_id;",
          siap: SEBUTAN_DUA,
          note: "Persiapannya adalah dua potong SQL: salinan delapan pesanan, lalu <code>add column</code> dan trigger di atas. Kedua baris punya nilai sama di kedua kolom, walau masing-masing ditulis lewat satu kolom saja." },
        `<aside class="jebak"><p>Kalau satu UPDATE mengubah kedua kolom dengan angka berbeda, trigger ini memenangkan <code>delivery_fee</code> tanpa error. Itu keputusan yang harus kamu tulis di tiket, bukan kebetulan. Hapus juga trigger ini di langkah contract, supaya tidak tertinggal.</p></aside>
<p>Cara lain untuk dual write: ubah kode penulis supaya mengisi dua kolom. Pilih itu kalau penulisnya hanya satu dan milikmu sendiri. Trigger dipilih kalau penulisnya banyak atau tidak semuanya bisa kamu ubah.</p>`,
      ],
      cek: {
        q: "Kamu lupa menangani UPDATE dan trigger-mu hanya untuk INSERT. Aplikasi lama mengubah <code>shipping_fee</code> pesanan yang sudah ada. Apa yang dibaca tim yang sudah pindah?",
        opsi: [
          { t: "Angka lama di <code>delivery_fee</code>", benar: true, kenapa: "Tidak ada yang menyalin perubahan itu. Dua kolom berbeda tanpa error, dan baru ketahuan kalau dibandingkan." },
          { t: "Angka baru, karena kolomnya sudah terhubung", kenapa: "Dua kolom tidak punya hubungan apa pun. Yang menyamakannya hanya trigger." },
          { t: "Error, karena kedua kolom tidak cocok", kenapa: "Tidak ada constraint yang memeriksa kesamaan itu, jadi tidak ada error." },
        ],
      },
      latihan: ["adv-05-03"],
    },
    {
      title: "Dua belas ribu pesanan lama masih kosong",
      topik: "backfill, per batch, verifikasi",
      isi: [
        `<p>Trigger hanya menangani tulisan baru. Di tabel asli ada 12.007 pesanan yang <code>delivery_fee</code>-nya NULL. Mengisi data lama untuk perubahan baru disebut <b>backfill</b> (<a href="#model-05">bab load bertahap</a>).</p>
<p>Satu UPDATE untuk semuanya memang singkat. Tetapi di tabel jutaan baris ia mengunci banyak baris lama sekali, dan kalau gagal di tengah, seluruhnya batal. Lebih aman mengisinya per potongan nomor pesanan (<b>batch</b>), masing-masing di transaksi sendiri. Syarat <code>delivery_fee is null</code> membuatnya aman diulang.</p>`,
        { sql: SIAP_SEMUA + "\n\n-- batch pertama: nomor 100001 sampai 104000\nupdate pesanan set delivery_fee = shipping_fee\nwhere order_id between 100001 and 104000\n  and delivery_fee is null;\n\nselect count(*) as semua,\n       count(delivery_fee) as sudah_terisi,\n       count(*) - count(delivery_fee) as belum\nfrom pesanan;",
          siap: SEBUTAN_SEMUA,
          note: "Dengan potongan 4.000 nomor, batch pertama mengisi 4.000 baris dan menyisakan 8.007. Batch berikutnya 104001 sampai 108000, lalu 108001 sampai 112000, lalu sisanya 7 baris: empat potongan." },
        `<p>Di prod, program kecil menjalankan batch demi batch, berhenti sebentar di antaranya supaya aplikasi tetap kebagian, dan bisa dilanjutkan dari mana saja. Setelah selesai, <b>jangan percaya, buktikan</b>:</p>`,
        { sql: SIAP_SEMUA + "\nupdate pesanan set delivery_fee = shipping_fee;\n\nselect count(*) filter (where delivery_fee is distinct from shipping_fee) as baris_beda,\n       sum(shipping_fee) as total_lama,\n       sum(delivery_fee) as total_baru\nfrom pesanan;",
          siap: SEBUTAN_SEMUA,
          note: "Hasil yang kamu inginkan: 0 baris beda, dan kedua total sama, 151.132.000. Simpan hasil query ini di tiket sebagai bukti sebelum melanjutkan." },
        `<aside class="kerja"><p>Jalankan pemeriksaan selisih ini lagi beberapa hari kemudian, bukan hanya tepat setelah backfill. Selisih yang muncul belakangan menunjukkan ada penulis yang lewat jalan yang tidak kamu tangani, misalnya pemuatan massal yang mematikan trigger.</p></aside>`,
      ],
      cek: {
        q: "Backfill-mu berhenti di batch kedua karena koneksi putus. Kamu menjalankan ulang dari batch pertama. Apa yang terjadi dengan batch pertama?",
        opsi: [
          { t: "Tidak ada baris yang berubah", benar: true, kenapa: "Syarat <code>delivery_fee is null</code> membuat baris yang sudah terisi dilewati, sehingga mengulang aman." },
          { t: "Baris diisi dua kali dan angkanya berlipat", kenapa: "Yang dilakukan adalah menyalin, bukan menambah. Itu pun sudah disaring syarat IS NULL." },
          { t: "Error, karena kolomnya sudah terisi", kenapa: "UPDATE ke baris yang sudah terisi tidak ditolak database." },
        ],
      },
      latihan: ["adv-05-04"],
    },
    {
      title: "Kapan kolom lama boleh dibuang?",
      topik: "contract, DROP COLUMN, SET NOT NULL, NOT VALID",
      isi: [
        `<p>Sekarang pindahkan pemakai satu per satu: laporan keuangan diubah, diuji, dirilis, lalu query pemasaran, dan seterusnya. Kolom lama baru dibuang kalau <b>tidak ada lagi yang membacanya</b>. Cara mencari bukti:</p>
<ul><li>cari teks <code>shipping_fee</code> di semua repo tim (kode, skrip, berkas dbt, dashboard);</li>
<li>tanya pemilik query yang tidak ada di repo, misalnya yang tersimpan di laptop sendiri;</li>
<li>cari view dan fungsi di database yang masih menyebutnya (<a href="#model-10">bab analisis dampak</a>).</li></ul>
<p>Kalau ragu, matikan dulu sebelum menghapus: buang trigger <code>samakan_ongkir</code>, ganti nama kolom lama menjadi <code>shipping_fee_lama</code> selama seminggu, dan lihat siapa yang berteriak. Triggernya harus dibuang lebih dulu. Ia mencari kolom bernama <code>shipping_fee</code>, jadi kalau masih terpasang, semua INSERT dan UPDATE pesanan gagal, termasuk dari pemakai yang sudah pindah. Coba urutan ini di staging sebelum di prod.</p>
<p>Sesudah itu rilis contract. Contoh ini langsung membuang kolomnya:</p>`,
        { sql: SIAP_DUA_KOLOM + "\nupdate pesanan set delivery_fee = shipping_fee;\n\nalter table pesanan add constraint delivery_fee_terisi check (delivery_fee is not null) not valid;\nalter table pesanan validate constraint delivery_fee_terisi;\nalter table pesanan alter column delivery_fee set not null;\nalter table pesanan drop constraint delivery_fee_terisi;\n\ndrop trigger samakan_ongkir on pesanan;\ndrop function samakan_ongkir();\nalter table pesanan drop column shipping_fee;\n\nselect column_name, is_nullable\nfrom information_schema.columns\nwhere table_name = 'pesanan'\norder by ordinal_position;",
          siap: SEBUTAN_DUA,
          note: "Kolom lama hilang, kolom baru wajib terisi. Urutannya penting: trigger dibuang sebelum kolomnya. CHECK bantuannya juga dibuang, karena tugasnya sudah diambil NOT NULL." },
        `<p>Kenapa tiga langkah untuk NOT NULL? <code>SET NOT NULL</code> biasanya memindai seluruh tabel sambil memegang kunci terkuat. <code>CHECK ... NOT VALID</code> dipasang tanpa memindai dan langsung berlaku untuk tulisan baru. <code>VALIDATE CONSTRAINT</code> lalu memeriksa baris lama dengan kunci yang lebih ringan (tulisan tetap jalan). Syaratnya, kedua perintah itu ada di transaksi yang berbeda, artinya di berkas migrasi yang berbeda. Kalau disatukan, kunci terkuat dari perintah pertama dipegang sampai akhir dan tulisan tetap tertahan. Di browser contohnya disatukan supaya bisa dijalankan sekali. Setelah CHECK sah terbukti, <code>SET NOT NULL</code> tidak perlu memindai lagi.</p>
<p>Mulai PostgreSQL 18, CHECK bantuan itu tidak wajib: <code>alter table pesanan add constraint ongkir_isi not null delivery_fee not valid;</code> lalu <code>validate constraint ongkir_isi</code>. Cara tiga langkah di atas tetap perlu kamu kenal, karena banyak database di kantor masih memakai versi yang lebih lama.</p>
<p><code>DROP COLUMN</code> cepat karena kolomnya hanya disembunyikan; ruang di disk baru dipakai lagi saat baris ditulis ulang. View yang masih memakai kolom itu membuat DROP ditolak, kecuali kamu menambah <code>CASCADE</code>, yang ikut menghapus view itu. Jangan menambah CASCADE tanpa membaca daftar yang akan hilang.</p>`,
        { sql: SIAP_PESANAN + "\ncreate view dasbor_ongkir as select channel, sum(shipping_fee) as ongkir from pesanan group by channel;\n\nalter table pesanan drop column shipping_fee;", galat: "2BP01",
          note: "Database menolak karena view bergantung pada kolom itu. Ini penjaga gratis, tetapi hanya untuk objek di dalam database." },
      ],
      cek: {
        q: "Semua view sudah memakai <code>delivery_fee</code> dan DROP berhasil tanpa CASCADE. Keesokan harinya skrip ekspor kurir gagal. Apa yang terlewat?",
        opsi: [
          { t: "Pencarian pemakai di luar database", benar: true, kenapa: "Database hanya bisa menolak untuk objek yang ia simpan sendiri. Skrip menyimpan nama lama sebagai teks di berkasnya." },
          { t: "Menambahkan CASCADE saat DROP", kenapa: "CASCADE menghapus objek yang bergantung, tidak memperbaiki skrip siapa pun." },
          { t: "Menunggu ruang disk dibebaskan", kenapa: "Ruang disk tidak ada hubungannya dengan skrip yang gagal." },
        ],
      },
      latihan: ["adv-05-05"],
    },
    {
      title: "Perubahan ini dicatat di mana? Flyway",
      topik: "migrasi skema, Flyway, tabel riwayat, checksum",
      isi: [
        `<p>Langkah-langkah tadi harus dijalankan di dev, lalu staging, lalu prod, persis sama. Kalau diketik tangan, cepat atau lambat ada yang terlewat. Jawabannya <b>migrasi skema</b>: setiap perubahan menjadi satu berkas bernomor di Git, dan sebuah alat mencatat di tabel riwayat mana yang sudah dijalankan di database itu.</p>
<p><b>Flyway</b> memakai SQL biasa. Nama berkas menentukan urutan: <code>V</code>, nomor versi, dua garis bawah, keterangan, lalu <code>.sql</code>.</p>`,
        { lang: "file", filename: "V002__tambah_delivery_fee.sql", code: FLYWAY_V, note: "Berkas ini dibaca Flyway, bukan dijalankan di sini. Awalan dan pemisahnya bisa diubah di pengaturan." },
        `<div class="tw"><table class="t"><tr><th>Perintah</th><th>Gunanya</th></tr>
<tr><td><code>flyway migrate</code></td><td>Menjalankan berkas yang belum tercatat.</td></tr>
<tr><td><code>flyway info</code></td><td>Menunjukkan yang sudah dan yang menunggu.</td></tr>
<tr><td><code>flyway validate</code></td><td>Membandingkan berkas di repo dengan catatan di database.</td></tr>
<tr><td><code>flyway baseline</code></td><td>Menandai database lama sebagai sudah sampai versi tertentu.</td></tr>
<tr><td><code>flyway repair</code></td><td>Membuang catatan yang gagal dan menyelaraskan checksum.</td></tr>
<tr><td><code>flyway undo</code></td><td>Membatalkan migrasi terakhir. Menurut dokumentasi resmi, butuh tingkat Teams (berbayar).</td></tr>
<tr><td><code>flyway clean</code></td><td>Menghapus semua objek. Bawaannya dimatikan (<code>cleanDisabled = true</code>); jangan dinyalakan di prod.</td></tr></table></div>
<p>Riwayatnya disimpan di tabel <code>flyway_schema_history</code>, lengkap dengan <b>checksum</b>, yaitu sidik isi berkas. Karena itu berkas yang sudah dijalankan tidak boleh disunting: Flyway akan melaporkan sidik yang tidak cocok. Kalau butuh perubahan, tulis berkas baru. Ada juga migrasi ulangan <code>R__nama.sql</code>, tanpa nomor, yang dijalankan lagi setiap kali isinya berubah, sesudah semua migrasi bernomor. Cocok untuk view dan fungsi.</p>
<p>Cara kerjanya bisa kamu lihat dengan tiruan kecil ini:</p>`,
        { lang: "py", code: RUNNER,
          note: "Ini tiruan untuk memahami gagasannya, bukan Flyway. Sidiknya dipakai untuk tahu bahwa V001 disunting setelah dijalankan." },
      ],
      cek: {
        q: "Migrasi <code>V003</code> sudah jalan di prod. Kamu menemukan salah ketik di tipe kolomnya. Apa yang kamu lakukan?",
        opsi: [
          { t: "Menulis berkas <code>V004</code> yang memperbaiki", benar: true, kenapa: "Riwayat tiap database tetap benar, dan semua lingkungan menjalankan urutan yang sama." },
          { t: "Menyunting <code>V003</code> lalu menjalankan migrate", kenapa: "Sidiknya berubah sehingga validate menolak, dan database yang sudah menjalankannya tidak akan mengulang." },
          { t: "Mengubah kolom langsung dengan tangan di prod", kenapa: "Dev dan staging tidak ikut berubah, dan tidak ada catatan yang menjelaskan perbedaannya." },
        ],
      },
      latihan: ["adv-05-06"],
    },
    {
      title: "Liquibase dan Alembic: apa bedanya?",
      topik: "Liquibase, Alembic, changeset, revision, autogenerate",
      isi: [
        `<p>Tim lain mungkin memakai alat lain dengan gagasan yang sama.</p>
<p><b>Liquibase</b> menyusun perubahan dalam <b>changelog</b> berisi <b>changeset</b>. Changelog bisa SQL, XML, YAML, atau JSON. Setiap changeset dikenali dari gabungan <code>author</code>, <code>id</code>, dan lokasi berkas. Catatan yang sudah dijalankan ada di tabel <code>DATABASECHANGELOG</code>, dan tabel <code>DATABASECHANGELOGLOCK</code> mencegah dua proses mengubah database bersamaan.</p>`,
        { lang: "file", filename: "changelog.sql", code: LIQUIBASE, note: "Bentuk formatted SQL: baris komentar khusus menandai changeset dan cara membatalkannya." },
        `<p><code>liquibase update</code> menjalankan yang belum jalan. <code>liquibase rollback --tag=...</code> membatalkan sampai penanda tertentu (ada juga <code>rollback-count</code> menurut jumlah). Untuk changelog XML, YAML, atau JSON, pembatalan banyak perubahan (misalnya <code>addColumn</code>) dibuatkan otomatis; untuk formatted SQL kamu harus menulis <code>--rollback</code> sendiri. Lisensi di repositori resminya sekarang <b>FSL-1.1-ALv2</b>: kode boleh dipakai, tetapi bukan untuk membuat produk pesaing. Periksa sebelum memilih.</p>
<p><b>Alembic</b> adalah alat migrasi untuk proyek Python yang memakai SQLAlchemy (<a href="#py-10">bab Python dan database</a>). Migrasinya berkas Python berisi <code>upgrade()</code> dan <code>downgrade()</code>:</p>`,
        { lang: "file", filename: "versions/7c1a_tambah_delivery_fee.py", code: ALEMBIC, note: "<code>down_revision</code> menunjuk migrasi sebelumnya, sehingga urutannya berupa rantai, bukan nomor urut. Perlu Alembic terpasang, jadi hanya dibaca di sini." },
        `<div class="tw"><table class="t"><tr><th>Perintah Alembic</th><th>Gunanya</th></tr>
<tr><td><code>alembic init alembic</code></td><td>Membuat folder migrasi.</td></tr>
<tr><td><code>alembic revision -m "pesan"</code></td><td>Membuat berkas migrasi kosong.</td></tr>
<tr><td><code>alembic upgrade head</code></td><td>Naik sampai versi terbaru.</td></tr>
<tr><td><code>alembic downgrade -1</code></td><td>Mundur satu versi.</td></tr>
<tr><td><code>alembic current</code> / <code>history</code></td><td>Versi sekarang / daftar versi. Versi dicatat di tabel <code>alembic_version</code>.</td></tr></table></div>
<aside class="jebak"><p><code>alembic revision --autogenerate</code> membandingkan model Python dengan database, tetapi <b>tidak bisa mengenali ganti nama</b>. Dokumentasinya menyebut ganti nama muncul sebagai buang kolom lalu tambah kolom. Kalau dijalankan apa adanya, data di kolom lama hilang. Selalu baca hasilnya.</p></aside>
<div class="tw"><table class="t"><tr><th>Pilih</th><th>Kalau</th></tr>
<tr><td>Flyway</td><td>tim ingin SQL biasa dan aturan sederhana</td></tr>
<tr><td>Liquibase</td><td>butuh banyak jenis database, atau changelog terstruktur dengan pembatalan</td></tr>
<tr><td>Alembic</td><td>aplikasi Python dengan SQLAlchemy</td></tr></table></div>
<p>Di proyek dbt, tabel dibuat dbt sendiri (<a href="#pipe-04">bab dbt</a>); alat migrasi mengurus tabel yang tidak dibuat dbt, misalnya database aplikasi.</p>`,
      ],
      cek: {
        q: "Kamu mengganti nama atribut di model SQLAlchemy lalu menjalankan autogenerate. Apa yang harus kamu lakukan dengan berkas hasilnya?",
        opsi: [
          { t: "Mengganti buang-dan-tambah dengan perintah ganti nama", benar: true, kenapa: "Atau lebih baik, pakai expand and contract dengan dua migrasi. Berkas apa adanya akan membuang data." },
          { t: "Langsung menjalankannya, alatnya membaca model", kenapa: "Alat itu tidak tahu bahwa dua nama adalah kolom yang sama." },
          { t: "Menghapus bagian downgrade supaya aman", kenapa: "Masalahnya di upgrade, yang membuang kolom." },
        ],
      },
      latihan: ["adv-05-07"],
    },
    {
      title: "Sudah jalan di laptopku. Di mana lagi harus jalan?",
      topik: "dev, staging, prod, konfigurasi per lingkungan",
      isi: [
        `<p>Migrasi yang lolos di laptop bisa gagal di prod: di sana ada data sungguhan yang tidak kamu duga, dan jumlahnya jauh lebih banyak. Karena itu sistem punya beberapa salinan, masing-masing disebut satu <b>lingkungan</b>:</p>
<div class="tw"><table class="t"><tr><th>Lingkungan</th><th>Dipakai untuk</th><th>Data</th><th>Kalau rusak</th></tr>
<tr><td>dev (development)</td><td>menulis dan mencoba</td><td>contoh kecil atau karangan</td><td>tidak ada yang rugi</td></tr>
<tr><td>staging</td><td>gladi bersih sebelum rilis, semirip mungkin dengan prod</td><td>salinan yang disamarkan, atau ukuran mirip</td><td>rilis ditunda</td></tr>
<tr><td>prod (production)</td><td>dipakai pelanggan dan tim</td><td>sungguhan</td><td>orang terdampak</td></tr></table></div>
<p>Jangan menyalin data pelanggan mentah ke dev; samarkan dulu (<a href="#adv-04">bab keamanan</a>). Pengaturan yang berbeda antar lingkungan disebut <b>konfigurasi per lingkungan</b>: alamat database, nama bucket, batas, dan saklar. Kodenya harus sama. Konfigurasi ditaruh di luar kode, di environment variable atau berkas pengaturan (<a href="#py-09">bab proyek Python</a>), sehingga satu barang yang sama bisa dipasang di mana saja. Rahasia seperti password tidak masuk berkas pengaturan, melainkan ke penyimpanan rahasia.</p>`,
        { lang: "py", code: `PENGATURAN = {
    "dev":     {"db_host": "localhost",        "per_batch": 100,  "kirim_email": False},
    "staging": {"db_host": "db-staging.internal", "per_batch": 4000, "kirim_email": False},
    "prod":    {"db_host": "db-prod.internal",  "per_batch": 4000, "kirim_email": True},
}

def muat_pengaturan(env):
    nama = env.get("APP_ENV")
    if nama not in PENGATURAN:
        raise ValueError(f"APP_ENV harus salah satu dari {sorted(PENGATURAN)}, bukan {nama!r}")
    return {"lingkungan": nama, **PENGATURAN[nama]}

print(muat_pengaturan({"APP_ENV": "staging"}))
try:
    muat_pengaturan({})
except ValueError as e:
    print("Ditolak:", e)`,
          note: "Program nyata membaca <code>os.environ</code>; di sini dipakai dict supaya hasilnya bisa dilihat. Kalau <code>APP_ENV</code> tidak diisi, program berhenti. Itu jauh lebih aman daripada diam-diam memakai prod." },
        `<p>Di proyek Terraform (<a href="#adv-03">bab Terraform</a>), satu kode dipakai dengan nilai variable yang berbeda per lingkungan. Di dbt, lingkungan disebut target. Gagasannya sama: konfigurasi per lingkungan dipilih saat menjalankan, bukan ditulis mati di dalam kode. Kesalahan yang sering terjadi adalah menyalin seluruh berkas kode untuk tiap lingkungan, lalu perbaikan hanya masuk ke salah satunya.</p>`,
      ],
      cek: {
        q: "Program pipeline memakai <code>env.get(\"APP_ENV\", \"prod\")</code>. Seorang rekan menjalankannya di laptop tanpa mengisi apa pun. Apa risikonya?",
        opsi: [
          { t: "Programnya menulis ke database sungguhan", benar: true, kenapa: "Nilai cadangan prod membuat kelalaian kecil berakibat besar. Bawaan yang aman adalah berhenti, atau dev." },
          { t: "Programnya berhenti dengan pesan error", kenapa: "Ada nilai cadangan, jadi tidak ada error." },
          { t: "Programnya berjalan di dev secara otomatis", kenapa: "Cadangan yang tertulis adalah prod, bukan dev." },
        ],
      },
      latihan: ["adv-05-08"],
    },
    {
      title: "Yang dinaikkan ke prod, apakah sama dengan yang diuji?",
      topik: "artifact, container registry, digest",
      isi: [
        `<p>Staging lulus hari Senin. Hari Rabu kamu membangun ulang kode yang sama untuk prod, dan ada pustaka yang baru terbit versinya kemarin. Yang masuk prod bukan yang diuji. Aturannya: <b>bangun sekali, pasang berkali-kali</b>. Hasil bangunan yang disimpan dan diberi nomor disebut <b>artifact</b>.</p>
<div class="tw"><table class="t"><tr><th>Jenis artifact</th><th>Disimpan di</th></tr>
<tr><td>Image container (<a href="#tools-03">bab Docker</a>)</td><td><b>container registry</b>, misalnya GitHub Container Registry (<code>ghcr.io</code>), Docker Hub, atau Azure Container Registry</td></tr>
<tr><td>Berkas wheel Python</td><td>package index milik tim</td></tr>
<tr><td>Laporan tes, berkas hasil sementara</td><td>artifact GitHub Actions</td></tr></table></div>
<p>Di GitHub Actions, artifact bawaannya disimpan 90 hari (bisa diubah: 1 sampai 90 hari untuk repo publik, sampai 400 hari untuk private). Artifact berbeda dengan cache: cache hanya mempercepat dan boleh hilang, artifact adalah hasil yang dipakai.</p>
<p>Nama image berbentuk <code>ghcr.io/namespace/nama:tag</code>. <b>Tag</b> seperti <code>latest</code> bisa dipindah ke isi lain. Yang tidak bisa berubah adalah <b>digest</b>, sidik dari isinya: <code>nama@sha256:...</code>. Gagasannya seperti ini:</p>`,
        { lang: "py", code: `import hashlib

def digest(isi):
    return "sha256:" + hashlib.sha256(isi).hexdigest()[:12]

image_senin = b"kode versi 1 + pustaka 2.4"
image_rabu = b"kode versi 1 + pustaka 2.5"
tag = {"latest": digest(image_senin)}
print("Diuji :", tag["latest"])

tag["latest"] = digest(image_rabu)       # tag dipindah
print("Rabu  :", tag["latest"])
print("Sama? :", digest(image_senin) == tag["latest"])`,
          note: "Kodenya sama, pustakanya berbeda, digest-nya berbeda. Di berkas pemasangan prod, tulis tag yang unik per bangunan (misalnya tanggal dan nomor) atau digest, bukan <code>latest</code>." },
        `<p>Untuk mendorong image dari GitHub Actions cukup memakai <code>GITHUB_TOKEN</code>, kunci akses sementara yang dibuat GitHub setiap kali workflow berjalan. Kamu tidak perlu membuat token sendiri. Beri izinnya di workflow dengan <code>permissions: packages: write</code>. Menarik image dengan digest: <code>docker pull ghcr.io/namespace/nama@sha256:...</code>.</p>`,
      ],
      cek: {
        q: "Berkas prod menunjuk <code>api:latest</code>. Seseorang mendorong versi percobaan ke tag itu. Apa yang terjadi saat pod prod berikutnya dibuat?",
        opsi: [
          { t: "Bisa jadi menarik versi percobaan itu", benar: true, kenapa: "Tag bisa dipindah, jadi berkas yang sama menghasilkan isi berbeda. Digest mencegahnya." },
          { t: "Tetap versi yang diuji, tag sudah dikunci", kenapa: "Tag bukan kunci. Hanya digest yang tidak bisa berubah." },
          { t: "Ditolak, karena tag sudah dipakai", kenapa: "Mendorong ke tag yang sama memang diizinkan." },
        ],
      },
      latihan: ["adv-05-09"],
    },
    {
      title: "Siapa yang boleh menekan tombol prod?",
      topik: "environment, approval, persetujuan, OIDC",
      isi: [
        `<p>Pipeline CI (<a href="#pipe-05">bab CI</a>) bisa dilanjutkan sampai memasang ke server. Untuk prod, timmu biasanya meminta satu orang menyetujui dulu. Persetujuan seperti ini sering disebut <i>approval</i>. Di GitHub Actions caranya lewat <b>environment</b>, yaitu pengaturan bernama (misalnya <code>prod</code>) di repo yang memegang aturan dan rahasianya sendiri: job yang menulis <code>environment: prod</code> berhenti menunggu aturan environment itu terpenuhi.</p>`,
        { lang: "file", filename: ".github/workflows/rilis.yml", code: WORKFLOW, note: "Dibaca di sini. <code>needs</code> membuat prod menunggu staging. <code>concurrency</code> mencegah dua rilis bertabrakan." },
        `<div class="tw"><table class="t"><tr><th>Aturan environment</th><th>Rincian</th></tr>
<tr><td>Required reviewers</td><td>Sampai 6 orang atau tim, cukup <b>satu</b> yang menyetujui. Bisa dilarang menyetujui rilis sendiri.</td></tr>
<tr><td>Wait timer</td><td>Menunda 1 sampai 43.200 menit (30 hari).</td></tr>
<tr><td>Deployment branches and tags</td><td>Membatasi cabang mana yang boleh memasang.</td></tr>
<tr><td>Environment secrets</td><td>Baru bisa dibaca job setelah disetujui.</td></tr></table></div>
<p>Menurut dokumentasi GitHub saat bab ini ditulis, paket Free, Pro, dan Team hanya menyediakan required reviewers dan wait timer untuk repo <b>publik</b>. Untuk repo private, baca halaman resmi "Deployments and environments" sebelum menjanjikannya kepada tim.</p>
<h3>Login ke cloud tanpa password tersimpan</h3>
<p>Cara lama menyimpan password cloud berumur panjang sebagai secret. Kalau bocor, berlaku sampai ada yang menggantinya. Dengan <b>OIDC</b>, setiap job meminta token baru dari GitHub yang berisi klaim tentang dirinya, misalnya <code>sub</code> berbentuk <code>repo:organisasi/repo:environment:prod</code> (repo yang dibuat sesudah 15 Juli 2026 memakai format yang memuat nomor ID). Cloud memeriksa klaim itu terhadap aturan kepercayaan yang kamu buat, lalu memberi token akses yang hanya berlaku untuk satu job. Tidak ada password cloud yang disimpan.</p>
<p>Workflow hanya perlu <code>permissions: id-token: write</code>. Izin itu hanya boleh meminta token; hak di cloud ditentukan oleh peran yang diberikan ke identitas itu. Batasi aturannya sampai environment atau cabang tertentu, supaya repo atau cabang lain tidak bisa meminta akses.</p>`,
      ],
      cek: {
        q: "Aturan kepercayaan di cloud kamu buat mengizinkan semua job dari repo itu. Apa risikonya?",
        opsi: [
          { t: "Job di cabang percobaan bisa memperoleh akses prod", benar: true, kenapa: "Token cloud diberikan kepada siapa saja yang klaimnya cocok. Batasi klaim <code>sub</code> ke environment prod." },
          { t: "Password cloud tersimpan di repo", kenapa: "Dengan OIDC tidak ada password yang disimpan. Masalahnya ada pada luasnya aturan." },
          { t: "Token tidak pernah kedaluwarsa", kenapa: "Token tetap hanya berlaku untuk satu job." },
        ],
      },
      latihan: ["adv-05-10"],
    },
    {
      title: "Sudah terpasang. Apakah benar-benar jalan?",
      topik: "smoke test",
      isi: [
        `<p>Perintah pemasangan selesai tanpa error, lalu lima menit kemudian dashboard kosong. Sukses memasang hanya berarti berkasnya sampai, belum berarti aplikasinya bisa membaca database. <b>Smoke test</b> adalah pemeriksaan singkat sesudah pemasangan: menjawab "apakah hal paling dasar jalan?" dalam hitungan detik. Untuk data, biasanya query yang gagal kalau sesuatu jelas rusak.</p>`,
        { sql: SIAP_DUA_KOLOM + "\nupdate pesanan set delivery_fee = shipping_fee;\n\nselect 'ada barisnya' as periksa, count(*) > 0 as lulus from pesanan\nunion all\nselect 'kolom baru terisi', count(*) = count(delivery_fee) from pesanan\nunion all\nselect 'kolom lama dan baru sama', not bool_or(delivery_fee is distinct from shipping_fee) from pesanan\nunion all\nselect 'tidak ada ongkir minus', not bool_or(delivery_fee < 0) from pesanan;",
          siap: SEBUTAN_DUA,
          note: "Empat baris, semuanya <code>true</code>. Di pipeline, skrip membaca hasilnya dan keluar dengan kode selain 0 kalau ada yang <code>false</code>, sehingga rilis berhenti (<a href=\"#tools-01\">bab terminal</a>)." },
        `<p>Smoke test berbeda dengan uji lengkap. Ia harus cepat dan tidak mengubah data sungguhan. Uji mendalam (unit test, uji data) tetap di CI, sebelum pemasangan. Jalankan smoke test di staging <b>dan</b> di prod. Kalau layanannya API, smoke test memanggil satu endpoint kesehatan dan satu permintaan yang membaca data.</p>
<aside class="jebak"><p>Smoke test yang hanya memeriksa "tidak ada error" lolos walau tabelnya kosong. Sertakan pemeriksaan jumlah baris, atau bandingkan dengan angka sebelum rilis.</p></aside>`,
      ],
      cek: {
        q: "Setelah rilis, endpoint kesehatan API menjawab 200, tetapi tabel laporan yang baru dimuat kosong. Smoke test mana yang menangkapnya?",
        opsi: [
          { t: "Memeriksa jumlah baris tabel laporan", benar: true, kenapa: "Endpoint kesehatan hanya membuktikan programnya hidup. Isi datanya harus diperiksa sendiri." },
          { t: "Memeriksa proses API masih berjalan", kenapa: "Prosesnya memang berjalan. Masalahnya ada di data." },
          { t: "Menjalankan ulang pemasangan", kenapa: "Itu memasang ulang, bukan memeriksa apa pun." },
        ],
      },
      latihan: ["adv-05-11"],
    },
    {
      title: "Bisakah diganti tanpa jeda sama sekali?",
      topik: "blue-green, view sebagai saklar",
      isi: [
        `<p>Tim keuangan minta aturan ongkir baru: pesanan yang dikembalikan tidak ikut dihitung. Kalau tabel laporannya ditimpa lalu ternyata salah, dashboard terlanjur menunjukkan angka keliru. <b>Blue-green</b>: siapkan versi baru (hijau) di samping yang sedang melayani (biru), uji, lalu pindahkan saklarnya. Untuk data, saklarnya bisa sebuah view.</p>`,
        { sql: "create table ongkir_biru as\n  select channel, sum(shipping_fee) as ongkir from app.orders\n  where order_ts >= '2025-10-01' and status <> 'cancelled' group by channel;\ncreate table ongkir_hijau as\n  select channel, sum(shipping_fee) as ongkir from app.orders\n  where order_ts >= '2025-10-01' and status not in ('cancelled','returned') group by channel;\ncreate view ongkir as select * from ongkir_biru;\n\n-- uji hijau sebelum menukar: bandingkan\nselect channel, b.ongkir as biru, h.ongkir as hijau, b.ongkir - h.ongkir as selisih\nfrom ongkir_biru b join ongkir_hijau h using (channel)\norder by channel;",
          note: "Selisihnya harus bisa dijelaskan: itu ongkir pesanan yang dikembalikan. Kalau tidak bisa, jangan tukar." },
        `<p>Menukarnya satu perintah: <code>create or replace view ongkir as select * from ongkir_hijau;</code>. Pemakai membaca nama <code>ongkir</code> yang sama, tidak tahu ada perpindahan. Kembali ke biru cukup menjalankan perintah yang sama dengan <code>ongkir_biru</code>, selama tabel biru belum dibuang. <code>CREATE OR REPLACE VIEW</code> mensyaratkan nama, urutan, dan tipe kolom lama tetap sama; kolom baru hanya boleh ditambah di ujung.</p>
<p>Untuk aplikasi, blue-green berarti dua kumpulan server yang sama. Setelah hijau lulus diuji, lalu lintas dipindah, semua sekaligus atau bertahap. Harganya: selama peralihan kamu membayar dua salinan, dan database yang dipakai bersama tetap harus kompatibel mundur, karena biru dan hijau membaca tabel yang sama. Di situlah expand and contract dibutuhkan lagi.</p>`,
      ],
      cek: {
        q: "Dalam blue-green aplikasi, versi hijau mengganti nama kolom di database yang juga dipakai biru. Apa yang terjadi?",
        opsi: [
          { t: "Biru gagal begitu kolom berganti", benar: true, kenapa: "Database-nya satu. Blue-green tidak melindungi dari perubahan skema yang merusak." },
          { t: "Tidak apa-apa, biru punya salinan sendiri", kenapa: "Biasanya hanya server aplikasinya yang digandakan, databasenya tidak." },
          { t: "Kembali ke biru tetap aman kapan saja", kenapa: "Biru tidak bisa membaca nama baru, jadi kembali ke biru tidak menyelesaikan." },
        ],
      },
      latihan: ["adv-05-12"],
    },
    {
      title: "Coba ke sedikit orang dulu",
      topik: "canary, feature flag",
      isi: [
        `<p>Tim pemasaran mau membebaskan ongkir sampai 10.000, dan aturan itu akan diterapkan di aplikasi. Kalau ternyata keliru, lebih baik 5 dari 100 pelanggan yang terkena daripada semua. <b>Canary</b>: berikan versi baru ke sebagian kecil, pantau, lalu perbesar. Pembagiannya harus tetap untuk orang yang sama, supaya seorang pelanggan tidak melihat dua perilaku.</p>`,
        { lang: "py", code: `import hashlib

def kelompok(customer_id):
    sidik = hashlib.sha256(str(customer_id).encode()).hexdigest()
    return int(sidik[:8], 16) % 100        # angka 0 sampai 99

def pakai_aturan_baru(customer_id, persen):
    return kelompok(customer_id) < persen

pelanggan = range(1, 1501)                  # 1.500 pelanggan terdaftar
for persen in (5, 25, 100):
    jumlah = sum(pakai_aturan_baru(c, persen) for c in pelanggan)
    print(f"{persen:>3}% -> {jumlah} pelanggan")`,
          note: "Jumlahnya mendekati persentase yang diminta, tidak persis. Pelanggan yang masuk kelompok 5% tetap masuk saat diperbesar ke 25%, karena angkanya tidak berubah." },
        `<p>Antara satu tahap dan berikutnya perlu waktu tunggu (disebut <i>bake time</i>), dalam hitungan jam atau hari, supaya masalah yang muncul pelan sempat terlihat. Tentukan dari awal angka yang dipantau dan batas yang membuat rilis dihentikan.</p>
<h3>Feature flag: saklar tanpa rilis</h3>
<p><b>Feature flag</b> memisahkan memasang kode dari menyalakannya. Kodenya sudah di prod, tetapi mati sampai pengaturannya diubah:</p>`,
        { sql: "create table flags (nama text primary key, nyala boolean);\ninsert into flags values ('bebas_ongkir_baru', false);\n\nwith aturan as (select nyala from flags where nama = 'bebas_ongkir_baru')\nselect order_id, shipping_fee as ongkir_lama,\n       case when aturan.nyala and shipping_fee <= 10000 then 0 else shipping_fee end as ongkir_dipakai\nfrom app.orders cross join aturan\nwhere order_id between 104487 and 104494\norder by order_id;",
          note: "Saklarnya mati, jadi kedua kolom sama. Mengubah nilainya menjadi <code>true</code> langsung membebaskan ongkir sampai 10.000, tanpa memasang ulang apa pun. Mematikannya lagi sama mudahnya." },
        `<p>Flag yang sudah permanen harus dibuang dari kode. Flag yang menumpuk membuat tidak ada yang tahu perilaku mana yang sedang jalan. Layanan seperti Azure App Configuration menyediakan pengelola flag dan riwayat perubahan.</p>
<div class="tw"><table class="t"><tr><th>Cara</th><th>Yang dipisah</th><th>Pilih kalau</th></tr>
<tr><td>Blue-green</td><td>dua salinan penuh</td><td>ingin tukar dan kembali dengan cepat</td></tr>
<tr><td>Canary</td><td>sebagian lalu lintas atau data</td><td>ingin membatasi korban dan punya angka untuk dipantau</td></tr>
<tr><td>Feature flag</td><td>pemasangan dan penyalaan</td><td>fitur perlu dinyalakan atau dimatikan kapan saja</td></tr></table></div>`,
      ],
      cek: {
        q: "Canary 5% dipilih acak setiap kali permintaan datang, bukan menurut nomor pelanggan. Apa masalahnya?",
        opsi: [
          { t: "Satu pelanggan bisa bergantian melihat dua perilaku", benar: true, kenapa: "Pengalaman yang berubah-ubah membingungkan dan membuat gejala sulit dilacak." },
          { t: "Persentasenya tidak mungkin sekitar 5%", kenapa: "Secara rata-rata tetap sekitar 5%. Masalahnya konsistensi per orang." },
          { t: "Tidak bisa diperbesar menjadi 25%", kenapa: "Angkanya bisa diperbesar, hanya pengalaman tiap orang tidak tetap." },
        ],
      },
      latihan: ["adv-05-13"],
    },
    {
      title: "Ternyata salah. Mundur atau maju?",
      topik: "rollback, roll forward, cadangan",
      isi: [
        `<p>Rilis sudah di prod dan ada yang salah. Dua jalan: <b>rollback</b> (kembali ke versi sebelumnya) atau <b>roll forward</b> (maju dengan perbaikan, misalnya hotfix atau mematikan flag).</p>
<div class="tw"><table class="t"><tr><th>Yang dirilis</th><th>Rollback</th><th>Catatan</th></tr>
<tr><td>Kode aplikasi</td><td>mudah: pasang artifact sebelumnya</td><td>asalkan skema masih cocok dengan kode lama</td></tr>
<tr><td>Saklar flag</td><td>mudah: matikan</td><td>tanpa rilis</td></tr>
<tr><td>Menambah kolom atau tabel</td><td>bisa: biarkan atau buang</td><td>isi yang sudah ditulis ke sana ikut hilang kalau dibuang</td></tr>
<tr><td>Membuang kolom atau tabel</td><td>tidak bisa, datanya hilang</td><td>ambil dari cadangan, atau maju</td></tr>
<tr><td>Data yang sudah diubah UPDATE atau DELETE</td><td>hanya lewat cadangan atau point-in-time restore</td><td>semua tulisan sesudahnya ikut terkena</td></tr></table></div>
<p>Perhatikan baris yang datanya sudah berubah. <code>alembic downgrade</code> yang membuat ulang kolom yang dibuang menghasilkan kolom kosong, bukan datanya. Karena itulah contract ditunda sampai benar-benar yakin, dan sebelum membuang data, ambil salinannya:</p>`,
        { sql: SIAP_PESANAN + "\n\ncreate table cadangan_ongkir as select order_id, shipping_fee from pesanan;\nalter table pesanan drop column shipping_fee;\n\n-- ternyata masih dipakai: kembalikan dari cadangan\nalter table pesanan add column shipping_fee numeric(12,2);\nupdate pesanan p set shipping_fee = c.shipping_fee from cadangan_ongkir c where c.order_id = p.order_id;\n\nselect sum(shipping_fee) as total, count(shipping_fee) as baris from pesanan;",
          note: "84.000 dari 8 baris, seperti semula. Pesanan yang masuk sesudah cadangan diambil tidak ada di cadangan itu." },
        `<p>Aturan praktis: rollback kalau versi lama masih cocok dengan data sekarang dan kamu bisa melakukannya dengan cepat. Roll forward kalau data sudah berubah bentuk, atau perbaikannya lebih kecil daripada mundur. Tentukan sebelum rilis, bukan saat panik: tulis di tiket "kalau gagal, kami lakukan X". Untuk database yang punya <i>point-in-time restore</i> (memulihkan ke keadaan pada jam tertentu), tanyakan berapa lama proses pemulihannya, dan coba sesekali.</p>`,
      ],
      cek: {
        q: "Rilis membuang kolom lama. Sejam kemudian ada masalah, dan pesanan baru sudah masuk sejak itu. Kenapa <code>downgrade</code> saja tidak cukup?",
        opsi: [
          { t: "Kolom dibuat ulang tetapi kosong", benar: true, kenapa: "Perintah struktur tidak menyimpan isi kolom yang dibuang. Datanya harus datang dari cadangan." },
          { t: "Downgrade menghapus pesanan baru", kenapa: "Menambah kolom tidak menghapus baris." },
          { t: "Downgrade tidak bisa dijalankan sesudah sejam", kenapa: "Tidak ada batas waktu seperti itu." },
        ],
      },
      latihan: ["adv-05-14"],
    },
    {
      title: "Di mana aplikasi tim sebenarnya berjalan? Pod dan Deployment",
      topik: "Kubernetes, pod, Deployment, kubectl",
      isi: [
        `<p>Kamu diminta melihat kenapa rilis <code>api-laporan</code> gagal. Berkasnya bukan skrip, melainkan YAML untuk <b>Kubernetes</b>. Kubernetes (K8s) menjalankan container di sekumpulan mesin yang disebut <b>cluster</b>. Setiap mesinnya <b>node</b>, dan bagian yang mengatur disebut control plane. Kamu tidak memerintah langkah demi langkah. Kamu menulis keadaan yang diinginkan, dan Kubernetes terus menyamakan kenyataan dengannya: container yang mati dinyalakan lagi.</p>
<p>Satuan terkecil yang dijalankan bukan container, melainkan <b>pod</b>: satu atau beberapa container yang berbagi jaringan dan hidup bersama. Pod itu sementara, bisa hilang kapan saja. Karena itu jarang dibuat sendiri; yang dibuat adalah <b>Deployment</b>, yang menjaga sekian salinan pod. Ini berkas tim:</p>`,
        { lang: "file", filename: "deployment.yaml", code: DEPLOYMENT, note: "Berkas ini dibaca, bukan dipasang. Kamu tidak perlu punya cluster untuk memahaminya." },
        `<p>Setiap <b>manifest</b> (berkas YAML yang menyatakan satu objek) punya empat bagian: <code>apiVersion</code>, <code>kind</code> (jenis objek), <code>metadata</code> (nama), dan <code>spec</code> (yang diinginkan). Di sini: tiga pod (<code>replicas: 3</code>), dibuat menurut <code>template</code>. <code>selector</code> harus cocok dengan <code>labels</code> di template; begitulah Deployment tahu pod mana miliknya.</p>
<p><b>Probe</b> adalah pertanyaan rutin ke container. <code>readinessProbe</code> yang gagal membuat pod tidak diberi lalu lintas, tanpa dinyalakan ulang. <code>livenessProbe</code> yang gagal membuat container dinyalakan ulang. Kalau liveness terlalu galak saat server sibuk, pod yang sehat ikut dibunuh berulang kali.</p>
<p>Mengganti <code>image</code> memulai pergantian bertahap (<code>RollingUpdate</code>, bawaannya). Bawaan <code>maxSurge</code> dan <code>maxUnavailable</code> sama-sama 25%: yang pertama dibulatkan ke atas, yang kedua ke bawah. Untuk 3 salinan berarti boleh 1 pod tambahan dan 0 yang tidak tersedia. Jadi selalu ada 3 yang melayani, asalkan pod baru lulus readiness. Riwayat 10 revisi disimpan (<code>revisionHistoryLimit</code>) untuk kembali.</p>`,
        { lang: "shell", code: `kubectl apply -f deployment.yaml
kubectl rollout status deployment/api-laporan
kubectl get pods
kubectl describe pod nama-pod
kubectl logs nama-pod --previous
kubectl rollout history deployment/api-laporan
kubectl rollout undo deployment/api-laporan`,
          note: "Butuh akses ke cluster. <code>describe</code> menunjukkan kejadian (misalnya image tidak ditemukan), <code>logs --previous</code> menunjukkan log container sebelum dinyalakan ulang." },
        `<div class="tw"><table class="t"><tr><th>Status yang sering muncul</th><th>Artinya</th><th>Periksa</th></tr>
<tr><td><code>Pending</code></td><td>pod belum berjalan, sering belum ada node yang muat</td><td><code>describe</code></td></tr>
<tr><td><code>ImagePullBackOff</code></td><td>image tidak bisa ditarik</td><td>nama, tag, izin registry</td></tr>
<tr><td><code>CrashLoopBackOff</code></td><td>container mati berulang; jeda nyala ulang membesar 10, 20, 40 detik sampai 5 menit</td><td><code>logs --previous</code></td></tr></table></div>`,
      ],
      cek: {
        q: "Deployment punya 3 salinan dengan pengaturan bawaan. Versi baru gagal lulus <code>readinessProbe</code>. Apa yang terjadi?",
        opsi: [
          { t: "Pergantian tertahan, tiga pod lama tetap melayani", benar: true, kenapa: "Dengan maxUnavailable 0 pod untuk 3 salinan, pod lama tidak dimatikan sebelum pod baru siap." },
          { t: "Semua pod lama dimatikan lebih dulu, layanan mati", kenapa: "Itu strategi Recreate, bukan bawaan RollingUpdate." },
          { t: "Kubernetes otomatis mengembalikan versi lama", kenapa: "Bawaannya tidak membatalkan sendiri. Kamu yang menjalankan <code>rollout undo</code>." },
        ],
      },
      latihan: ["adv-05-15"],
    },
    {
      title: "Bagaimana alamatnya tetap, dan jam dua pagi siapa yang menjalankan?",
      topik: "Service, CronJob",
      isi: [
        `<p>Pod datang dan pergi, dan setiap pod punya alamat sendiri. Program lain butuh satu alamat yang tetap. Itu <b>Service</b>: memilih pod lewat label, lalu membagi lalu lintas ke pod yang siap.</p>`,
        { lang: "file", filename: "service.yaml", code: SERVICE, note: "<code>port</code> adalah pintu Service, <code>targetPort</code> pintu di dalam container." },
        `<p>Di dalam cluster, program lain cukup memanggil <code>http://api-laporan</code>. Jenis bawaan Service adalah <code>ClusterIP</code>: hanya bisa diakses dari dalam cluster. <code>NodePort</code> membuka port di setiap node, <code>LoadBalancer</code> meminta pengimbang beban dari penyedia cloud.</p>
<h3>Pekerjaan berjadwal: CronJob</h3>
<p>Pipeline malam hari tidak perlu hidup terus. <b>CronJob</b> membuat <b>Job</b> (pekerjaan sekali jalan yang membuat pod sampai selesai) menurut jadwal cron (<a href="#tools-05">bab cron</a>).</p>`,
        { lang: "file", filename: "cronjob.yaml", code: CRONJOB, note: "Baca jadwalnya: setiap pukul 02.00 waktu Jakarta. <code>envFrom</code> mengisi environment variable dari ConfigMap dan Secret di halaman berikutnya." },
        `<div class="tw"><table class="t"><tr><th>Pengaturan</th><th>Bawaan</th><th>Arti</th></tr>
<tr><td><code>timeZone</code></td><td>zona waktu kube-controller-manager</td><td>Isi selalu. Tanpa ini "jam dua" bisa berarti jam dua UTC (waktu patokan dunia), yaitu jam sembilan pagi di Jakarta.</td></tr>
<tr><td><code>concurrencyPolicy</code></td><td><code>Allow</code></td><td><code>Forbid</code> melewati jadwal kalau yang lama belum selesai, <code>Replace</code> menggantikannya.</td></tr>
<tr><td><code>startingDeadlineSeconds</code></td><td>tanpa batas</td><td>Terlambat lebih dari ini, jadwal itu dilewati.</td></tr>
<tr><td><code>successfulJobsHistoryLimit</code></td><td>3</td><td>Job sukses yang disimpan.</td></tr>
<tr><td><code>failedJobsHistoryLimit</code></td><td>1</td><td>Job gagal yang disimpan.</td></tr></table></div>
<p><code>restartPolicy</code> bawaan pod adalah <code>Always</code>, yang tidak cocok untuk Job: tulis <code>Never</code> atau <code>OnFailure</code>. Dokumentasi resmi juga mengingatkan bahwa satu jadwal bisa menghasilkan dua Job, atau tidak sama sekali. Jadi pekerjaannya harus idempoten (<a href="#model-05">bab load bertahap</a>).</p>`,
      ],
      cek: {
        q: "Muat pesanan biasanya 20 menit, suatu malam macet 26 jam. Jadwal harian dengan <code>concurrencyPolicy</code> bawaan. Apa yang terjadi di jam dua berikutnya?",
        opsi: [
          { t: "Job baru jalan bersamaan dengan yang lama", benar: true, kenapa: "Bawaannya <code>Allow</code>. Dua muatan menulis bersamaan. <code>Forbid</code> mencegahnya." },
          { t: "Job baru dilewati sampai yang lama selesai", kenapa: "Itu perilaku <code>Forbid</code>, bukan bawaannya." },
          { t: "Job lama dihentikan, yang baru mulai", kenapa: "Itu perilaku <code>Replace</code>, yang harus kamu pilih sendiri." },
        ],
      },
      latihan: ["adv-05-16"],
    },
    {
      title: "Alamat database dan password ditaruh di mana?",
      topik: "ConfigMap, Secret",
      isi: [
        `<p>Image yang sama harus bisa dipasang di staging dan prod, jadi pengaturan tidak boleh ada di dalamnya. Kubernetes punya dua objek untuk itu: <b>ConfigMap</b> untuk pengaturan biasa, <b>Secret</b> untuk rahasia.</p>`,
        { lang: "file", filename: "config.yaml", code: CONFIG, note: "Password di berkas ini hanya penanda. Jangan commit Secret berisi password asli." },
        `<p>ConfigMap bisa dibaca pod sebagai environment variable, sebagai berkas di folder, sebagai argumen perintah, atau lewat API Kubernetes. Ukurannya maksimal 1 MiB. Ada jebakan: mengubah ConfigMap <b>tidak</b> mengubah environment variable pod yang sudah jalan; pod harus dibuat ulang (<code>kubectl rollout restart deployment/nama</code>). Yang dipasang sebagai folder berkas diperbarui setelah jeda. Pengecualiannya <code>subPath</code>, yaitu memasang satu berkas saja dari ConfigMap: berkas seperti itu tidak ikut diperbarui.</p>
<p>Secret bukan brankas. Nilai di bidang <code>data</code> hanya di-<b>base64</b>, yaitu cara menulis byte sebagai huruf, bukan enkripsi:</p>`,
        { lang: "py", code: `import base64

tersimpan = base64.b64encode(b"rahasia-db-prod").decode()
print(tersimpan)
print(base64.b64decode(tersimpan).decode())`,
          note: "Siapa pun yang melihat teks pertama bisa membalikkannya. Menurut dokumentasi resmi, Secret secara bawaan disimpan di etcd (penyimpanan cluster) tanpa enkripsi, dan siapa pun yang boleh membuat pod di namespace itu bisa membacanya." },
        `<p>Yang disarankan: nyalakan enkripsi saat disimpan, batasi hak baca Secret, dan pertimbangkan penyimpanan rahasia di luar cluster seperti Key Vault (<a href="#cloud-01">bab cloud</a>). <code>stringData</code> di contoh menerima teks biasa, lalu Kubernetes menyimpannya dalam bentuk base64.</p>`,
      ],
      cek: {
        q: "Rekanmu berkata: Secret aman di-commit karena isinya sudah diacak jadi base64. Apa jawabanmu?",
        opsi: [
          { t: "Base64 bisa dibalik siapa saja, itu bukan enkripsi", benar: true, kenapa: "Tidak ada kunci sama sekali. Perlakukan berkas itu seperti password terbuka." },
          { t: "Aman, asalkan repo-nya private", kenapa: "Semua yang punya akses repo, termasuk riwayatnya, bisa membacanya." },
          { t: "Aman, karena Kubernetes mengenkripsinya", kenapa: "Bawaannya tidak mengenkripsi, dan berkas di Git bukan milik Kubernetes." },
        ],
      },
      latihan: ["adv-05-17"],
    },
    {
      title: "KubernetesExecutor, Helm, dan GitOps: tiga istilah di rapat tim",
      topik: "KubernetesExecutor, Helm, chart, GitOps, Argo CD",
      isi: [
        `<p>Di rapat, data engineer senior berkata, "pindahkan ke KubernetesExecutor, bungkus dengan Helm, rilis lewat GitOps". Satu per satu.</p>
<p><b>KubernetesExecutor</b> adalah salah satu executor Airflow (<a href="#pipe-07">bab Airflow lanjutan</a>). Setiap task berjalan di pod sendiri yang dibuat saat task antre dan selesai saat task selesai. Task yang butuh image atau memori berbeda bisa diatur lewat <code>pod_template_file</code> atau <code>executor_config</code> per task. Dibanding CeleryExecutor, tidak perlu Redis, tetapi butuh akses cluster. Celery, dengan pekerja yang sudah menyala, biasanya lebih cepat memulai task; KubernetesExecutor cocok kalau kebutuhan task sangat beragam atau task berjalan lama.</p>
<p><b>Helm</b> adalah pengelola paket Kubernetes. Daripada menyalin YAML per lingkungan, YAML dibuat sebagai cetakan (<b>chart</b>) yang diisi nilai. Satu pemasangan chart disebut <b>release</b>.</p>`,
        { lang: "file", filename: "chart", code: HELM, note: "Versi Helm terbaru saat bab ini ditulis adalah Helm 4." },
        { lang: "shell", code: `helm repo add nama-repo https://contoh.example/charts
helm install api ./chart -f values-prod.yaml
helm upgrade api ./chart -f values-prod.yaml --set image.tag=2026.11.01-1
helm history api
helm rollback api 1
helm list`,
          note: "Kalau <code>-f</code> dan <code>--set</code> mengisi hal yang sama, <code>--set</code> menang. Setiap install, upgrade, dan rollback menambah nomor revisi." },
        `<p><b>GitOps</b> membalik arah pemasangan. Bukan pipeline yang mendorong ke cluster, melainkan program di dalam cluster (misalnya Argo CD) yang menarik isi repo Git dan menyamakan cluster dengannya. Empat prinsip OpenGitOps: keadaan ditulis deklaratif, disimpan berversi, ditarik otomatis, dan terus dicocokkan. Rilis menjadi pull request yang mengubah tag image, dan rollback berarti membatalkan commit itu.</p>
<p>Di Argo CD, keadaan di Git disebut target, keadaan nyata disebut live, dan <code>OutOfSync</code> berarti keduanya beda. Sinkronisasi otomatis, <code>selfHeal</code> (membetulkan perubahan tangan di cluster), dan <code>prune</code> (menghapus yang sudah tidak ada di Git) semuanya <b>mati</b> secara bawaan. Jadi di Argo CD bawaan, perubahan di Git baru terpasang setelah seseorang menekan Sync.</p>
<p>Untuk tim kecil, GitOps dan Helm bisa terlalu banyak. Satu CronJob dan satu skrip pemasangan yang tercatat di Git sudah cukup. Tambahkan alatnya saat masalahnya muncul, misalnya YAML tiga lingkungan yang terus berbeda.</p>`,
      ],
      cek: {
        q: "Argo CD dipasang dengan pengaturan bawaan. Seseorang mengubah jumlah replica langsung dengan <code>kubectl</code>. Apa yang terjadi?",
        opsi: [
          { t: "Tidak otomatis dikembalikan, hanya ditandai berbeda", benar: true, kenapa: "selfHeal mati secara bawaan. Argo CD menunjukkan perbedaannya sampai ada yang menyinkronkan." },
          { t: "Langsung dikembalikan ke angka di Git", kenapa: "Itu perilaku kalau <code>selfHeal</code> dinyalakan." },
          { t: "Angka di Git ikut diubah mengikuti cluster", kenapa: "Arah GitOps dari Git ke cluster, bukan sebaliknya." },
        ],
      },
      latihan: ["adv-05-18"],
    },
  ],
  perintah: [
    { kelompok: "Mengubah skema dengan aman", bentuk: "ALTER TABLE tabel ADD COLUMN kolom tipe", arti: "Langkah expand. Cepat, tetapi tetap butuh kunci; batasi dengan lock_timeout.", lain: true },
    { bentuk: "ALTER TABLE tabel RENAME COLUMN lama TO baru", arti: "Merusak pemakai lama di luar database.", lain: true },
    { bentuk: "CREATE TRIGGER nama BEFORE INSERT OR UPDATE ON tabel FOR EACH ROW EXECUTE FUNCTION fn()", arti: "Menyamakan dua kolom selama peralihan.", lain: true },
    { bentuk: "UPDATE tabel SET baru = lama WHERE id BETWEEN a AND b AND baru IS NULL", arti: "Backfill per batch, aman diulang.", lain: true },
    { bentuk: "ALTER TABLE t ADD CONSTRAINT n CHECK (k IS NOT NULL) NOT VALID\nALTER TABLE t VALIDATE CONSTRAINT n\nALTER TABLE t ALTER COLUMN k SET NOT NULL", arti: "Mewajibkan kolom tanpa memindai sambil memegang kunci terkuat. ADD dan VALIDATE di transaksi yang berbeda.", lain: true },
    { bentuk: "ALTER TABLE tabel DROP COLUMN kolom", arti: "Langkah contract. Data kolom hilang; view yang memakainya membuat perintah ditolak.", lain: true },
    { bentuk: "CREATE OR REPLACE VIEW nama AS select ...", arti: "Saklar blue-green untuk data. Kolom lama harus tetap sama.", lain: true },
    { kelompok: "Alat migrasi", bentuk: "flyway migrate | info | validate | baseline | repair", arti: "Menjalankan dan memeriksa berkas V<nomor>__nama.sql. undo butuh tingkat Teams.", lain: true },
    { bentuk: "liquibase update\nliquibase rollback --tag=nama", arti: "Menjalankan dan membatalkan changeset.", lain: true },
    { bentuk: "alembic revision -m \"pesan\"\nalembic upgrade head\nalembic downgrade -1", arti: "Migrasi Python. Autogenerate tidak mengenali ganti nama.", lain: true },
    { kelompok: "Python", bentuk: "import base64\nbase64.b64encode(byte)\nbase64.b64decode(teks)", arti: "Menulis byte sebagai huruf dan membaliknya. Bukan enkripsi." },
    { kelompok: "Kubernetes dan Helm", bentuk: "kubectl apply -f berkas.yaml", arti: "Menyatakan keadaan yang diinginkan.", lain: true },
    { bentuk: "kubectl get pods\nkubectl describe pod nama\nkubectl logs nama --previous", arti: "Mencari penyebab pod bermasalah.", lain: true },
    { bentuk: "kubectl rollout status | history | undo | restart deployment/nama", arti: "Memantau, mundur, atau membuat ulang pod.", lain: true },
    { bentuk: "helm install | upgrade | rollback | history | list", arti: "Memasang chart sebagai release. --set mengalahkan -f.", lain: true },
  ],
  tsql: [],
  summary: [
    "Perubahan yang merusak (ganti nama, buang kolom, ganti tipe) dirilis dengan expand and contract: tambah, samakan (dual write), backfill per batch, pindahkan pemakai, baru buang.",
    "View di PostgreSQL ikut ganti nama, tetapi query di luar database tidak. Cari pemakai di repo dan tanya orangnya sebelum membuang.",
    "Migrasi skema ditulis sebagai berkas bernomor (Flyway, Liquibase, Alembic). Berkas yang sudah dijalankan tidak disunting. Autogenerate Alembic membaca ganti nama sebagai buang dan tambah.",
    "dev, staging, prod memakai kode dan artifact yang sama; yang berbeda konfigurasinya. Bangun sekali, pasang dengan tag unik atau digest.",
    "Prod dilindungi persetujuan environment dan login OIDC tanpa password tersimpan; setiap rilis diikuti smoke test.",
    "Blue-green menukar dua salinan, canary memperluas bertahap, feature flag memisahkan memasang dari menyalakan.",
    "Rollback mudah untuk kode dan flag, tidak untuk data yang sudah berubah atau dibuang. Putuskan rencananya sebelum rilis.",
    "Kubernetes: Deployment menjaga pod, Service memberi alamat tetap, CronJob menjadwalkan, ConfigMap dan Secret menyimpan pengaturan (Secret bukan enkripsi). Helm mencetak YAML, GitOps menyamakan cluster dengan Git.",
  ],
  drills,
};
