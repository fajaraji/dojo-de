// Bagian 8, bab 2: CV, LinkedIn, dan GitHub untuk data engineer (tiket R02, ditulis ulang V07).
// Fakta dicek dengan WebFetch ke situs resmi pada 27 Nov 2026 (Context7 tidak dipakai, kuota habis; disetujui pemilik kursus):
// nationalcareers.service.gov.uk, gov.uk, linkedin.com/help, docs.github.com, learn.microsoft.com.
// Catatan sumber: docs/riset/2026-11-27-sumber-career-02.md. Angka TokoKita dihitung dengan tools/query.mjs dan Pyodide.
// Sari adalah tokoh contoh, bukan orang sungguhan. Iklan lowongannya juga contoh.
import { drills } from "./soal/career-02.js";

// Selisih nilai pesanan dengan laporan keuangan, dipecah per penyebab (sama dengan Capstone A).
const SELISIH = `with pesanan as (
  select o.order_id, o.status, o.shipping_fee,
         sum(i.qty * i.unit_price - i.discount) as barang,
         exists (select 1 from app.payments as p
                 where p.order_id = o.order_id and p.status = 'success') as dibayar
  from app.orders as o
  join app.order_items as i on i.order_id = o.order_id
  group by o.order_id, o.status, o.shipping_fee
),
pecah as (
  select sum(shipping_fee) filter (where status <> 'cancelled' and dibayar) as ongkir,
         -sum(barang) filter (where status = 'cancelled') as batal,
         -sum(barang) filter (where status <> 'cancelled' and not dibayar) as belum_bayar
  from pesanan
)
select v.penyebab, v.rupiah
from pecah,
lateral (values
  (1, 'ongkos kirim yang dibayar', ongkir),
  (2, 'pesanan batal', batal),
  (3, 'pesanan belum dibayar', belum_bayar),
  (4, 'seluruh selisih', ongkir + batal + belum_bayar)
) as v(urutan, penyebab, rupiah)
order by v.urutan`;

export default {
  id: "career-02",
  part: "career",
  title: "CV, LinkedIn, GitHub, dan melamar kerja UK dari Indonesia",
  topik: "CV, poin pencapaian, README proyek, profil GitHub, LinkedIn, kredensial sertifikasi, izin kerja, jenis kontrak, IR35, security clearance, visa, zona waktu, gaji",
  lead: "Kamu menemukan lowongan data engineer jarak jauh di perusahaan UK. Di bab ini kamu menyiapkan lamarannya dari awal sampai terkirim: CV, bukti di GitHub, profil LinkedIn, dan jawaban jujur soal izin kerja.",
  minutes: 110,
  goals: [
    "Menyusun CV berbahasa Inggris mengikuti panduan resmi National Careers Service (UK): bagian yang dimuat dan data pribadi yang tidak dicantumkan.",
    "Menulis poin pencapaian dengan rumus aksi + alat + hasil terukur, dengan angka yang dihitung sendiri dari data proyek.",
    "Membedakan, berdasarkan halaman gov.uk, bekerja di UK sebagai karyawan (butuh izin kerja) dan bekerja jarak jauh dari luar UK, tanpa menebak aturan hukum atau pajak.",
    "Mengatur headline, bagian Featured, dan Open to Work di LinkedIn.",
    "Menyiapkan profil GitHub: profile README, repo yang di-pin, README proyek yang lengkap, tanpa rahasia, dan dengan lisensi.",
    "Membagikan bukti sertifikasi dari profil Microsoft Learn supaya bisa diverifikasi orang lain.",
    "Membedakan karyawan tetap, kontraktor, umbrella company, dan employer of record, serta membaca tulisan IR35 di iklan.",
    "Mengenali syarat security clearance, visa, jam kerja, dan lokasi di iklan sebelum melamar, dan menyebut gaji dengan sumber.",
  ],
  terms: [
    { term: "kontraktor", def: "Orang yang dikontrak untuk pekerjaan atau masa tertentu. Status hukumnya bisa karyawan, <i>worker</i>, atau bekerja sendiri." },
    { term: "employer of record", def: "Perusahaan yang secara resmi mempekerjakan dan menggajimu atas nama perusahaan lain yang mengatur pekerjaanmu sehari-hari." },
    { term: "IR35", def: "Aturan pajak UK (<i>off-payroll working</i>) untuk orang yang bekerja lewat perantara miliknya tetapi sebenarnya seperti karyawan klien." },
    { term: "security clearance", def: "Izin setelah pemeriksaan latar belakang untuk mengakses informasi atau tempat yang dilindungi. Harus disponsori pihak yang membutuhkannya." },
    { term: "median", def: "Angka tengah: separuh nilai ada di atasnya, separuh di bawahnya." },
    { term: "cv", def: "<i>Curriculum vitae</i>: dokumen ringkas berisi kontak, perkenalan singkat, riwayat pendidikan, riwayat kerja, dan keahlianmu, yang dikirim saat melamar kerja." },
    { term: "perekrut", def: "Orang yang mencari dan menyaring kandidat untuk sebuah lowongan, baik dari perusahaan itu sendiri maupun dari agen perekrutan. Dalam bahasa Inggris: <i>recruiter</i>." },
    { term: "poin pencapaian", def: "Satu baris di CV yang menyebut apa yang kamu kerjakan, dengan alat apa, dan hasilnya dalam angka yang bisa diperiksa." },
    { term: "right to work", def: "Izin sah untuk bekerja di UK. Pemberi kerja di UK wajib memeriksanya sebelum mempekerjakan seseorang di UK." },
    { term: "profile readme", def: "Berkas README.md di repo publik yang namanya sama dengan nama akun GitHub-mu. Isinya tampil di halaman profil GitHub." },
    { term: "lisensi", def: "Berkas di repo yang menyatakan apa yang boleh dilakukan orang lain terhadap kodemu, misalnya menyalin, mengubah, atau membagikannya." },
    { term: "kredensial", def: "Bukti resmi bahwa kamu memenuhi syarat suatu sertifikasi. Di Microsoft Learn, kredensial yang sah diberi tanda Online Verifiable." },
  ],
  introduces: [],
  sections: [
    {
      title: "Ada lowongan. Apa yang akan dibuka perekrut?",
      isi: [
        `<p>Sari, tokoh contoh kita, baru menyelesaikan proyek TokoKita di kursus ini. Ia tinggal di Indonesia, dan suatu pagi menemukan iklan ini (iklannya juga contoh):</p>
<blockquote class="tiket" lang="en"><b>Data Engineer (remote), job advert</b><p>You will look after our daily sales pipeline. We need SQL and Python, and someone who checks their numbers. Applicants must have the right to work in the UK. Send your CV and a link to something you have built.</p></blockquote>
<p><i>Someone who checks their numbers</i> berarti mereka mencari orang yang bisa membuktikan angkanya benar. <i>A link to something you have built</i> berarti cerita saja tidak cukup, harus ada yang bisa dibuka. Kalimat tentang <i>right to work</i> (izin bekerja) dibahas di bagian <i>right to work</i>, sebelum lamaran dikirim.</p>
<p>Orang yang menyaring lamaran disebut <b>perekrut</b> (<i>recruiter</i>). Ada tiga tempat yang bisa ia buka, dan ketiganya harus menceritakan hal yang sama:</p>
<div class="tw"><table class="t"><tr><th>Tempat</th><th>Apa itu</th><th>Isi punya Sari</th></tr>
<tr><td><b>CV</b></td><td><i>Curriculum vitae</i>: dokumen ringkas yang dikirim untuk satu lowongan</td><td>Siapa dia dan apa yang sudah dikerjakan</td></tr>
<tr><td>LinkedIn</td><td>Jejaring profesional daring. Profilnya bisa ditemukan perekrut walaupun kamu belum melamar</td><td>Cerita yang sama, ditambah sertifikasi</td></tr>
<tr><td>GitHub</td><td>Tempat repo-mu</td><td>Bukti: gudang data TokoKita (Capstone A) dan proyek portofolio (Capstone B)</td></tr></table></div>
<p>CV dan profilnya ditulis dalam bahasa Inggris, karena sasarannya perusahaan UK. Nasihat di bab ini ada dua jenis:</p>
<ul><li><b>Fakta</b>: diambil dari halaman resmi (pemerintah UK, LinkedIn, GitHub, Microsoft), diperiksa 27 November 2026, dan bagian kerja, visa, clearance, serta gaji pada 28 Desember 2026.</li>
<li><b>Saran</b>: pendapat penulis kursus. Boleh kamu tolak kalau iklan lowongan meminta hal lain.</li></ul>
<p>Angka gaji dan jumlah lowongan hanya ditulis di bagian yang punya sumber yang bisa kamu buka. Kebiasaan "perusahaan UK pada umumnya" tidak ditulis, karena tidak ada sumber resmi yang bisa dikutip.</p>`,
      ],
      cek: {
        q: "CV Sari menulis \"3 years of Spark\", sedangkan di LinkedIn tertulis ia baru mulai belajar data bulan lalu. Apa masalahnya?",
        opsi: [
          { t: "Kedua cerita bertabrakan, jadi keduanya diragukan", benar: true, kenapa: "Perekrut bisa membuka keduanya. Kalau tidak cocok, ia tidak tahu mana yang benar, dan bukti lain ikut dipertanyakan." },
          { t: "Tidak apa-apa, LinkedIn dan CV dibaca orang berbeda", kenapa: "Kamu tidak bisa mengatur siapa membuka apa. Anggap orang yang sama membaca keduanya." },
          { t: "Cukup hapus LinkedIn supaya tidak bisa dibandingkan", kenapa: "Masalahnya angka di CV yang tidak benar. Menyembunyikan pembanding tidak membuatnya benar." },
        ],
      },
    },
    {
      title: "Draf CV pertama Sari masih memuat tanggal lahir",
      isi: [
        `<p>Draf pertama Sari memuat foto, tanggal lahir, status menikah, dan kewarganegaraan. Sebelum mengirim, ia mencocokkannya dengan panduan CV dari <b>National Careers Service</b>, layanan karier resmi pemerintah UK (<code>nationalcareers.service.gov.uk</code>).</p>
<p><b>Yang dimuat</b> (fakta): kontak, perkenalan, riwayat pendidikan, riwayat kerja, dan referensi.</p>
<ul><li><b>Kontak</b>: nama, nomor telepon, email, dan tautan profil jejaring kerja seperti LinkedIn.</li>
<li><b>Perkenalan</b> (<i>personal statement</i>): beberapa baris tentang siapa kamu dan apa yang ingin kamu kerjakan.</li>
<li><b>Riwayat kerja</b>: yang terbaru paling atas. Tulis pemberi kerja, jabatan, tanggal, dan pekerjaanmu, biasanya 2 sampai 3 baris per pekerjaan.</li>
<li><b>Urutan</b>: kalau pengalaman kerjamu masih sedikit, pendidikan boleh langsung sesudah perkenalan. Kalau banyak, riwayat kerja boleh didahulukan.</li>
<li><b>Referensi</b> (orang yang bersedia ditanyai tentangmu): muat hanya kalau orangnya sudah setuju. Jangan tulis kontaknya, cukup <i>references available on request</i> (diberikan kalau diminta).</li></ul>
<p><b>Yang tidak dicantumkan</b>: umur, tanggal lahir, status pernikahan, dan kewarganegaraan. Jadi tiga baris Sari dibuang. Halaman itu tidak membahas foto, jadi ikuti permintaan iklan kalau ada.</p>
<p>Sisanya: pakai huruf yang jelas (Arial, Times New Roman, atau Calibri), ukuran 11 atau lebih, dengan judul bagian dan butir. Sesuaikan isinya dengan syarat di setiap iklan. Untuk lamaran pertama, keahlian dari proyek boleh menjadi isi utama. Jumlah halaman tidak disebut. Saran penulis: seringkas mungkin.</p>
<p>Saran penulis untuk kerja jarak jauh: tulis kota, negara, dan zona waktumu, misalnya WIB. Tim membutuhkannya untuk mengatur jam rapat.</p>`,
        { lang: "file", filename: "cv-outline.md", code: `SARI CONTOH
Jakarta, Indonesia (WIB) | +62 812 0000 0000 | sari@example.com
linkedin.com/in/sari-contoh | github.com/sari-de

PROFILE
Data engineer focused on SQL, Python and Microsoft Fabric. I build tested,
documented pipelines and data warehouses, and I am looking for a remote
data engineering role with a UK team.

SKILLS
SQL (PostgreSQL, T-SQL) | Python (pandas, pytest) | Git, GitHub Actions
Docker | Airflow | dbt | Microsoft Fabric (Lakehouse, Warehouse)

PROJECTS
TokoKita data warehouse, practice project (PostgreSQL)   github.com/sari-de/tokokita-dw
- (poin pencapaian 1)
- (poin pencapaian 2)

EXPERIENCE
(jabatan) - (pemberi kerja), (bulan tahun) - present
- (poin pencapaian)

EDUCATION
(gelar), (kampus), (tahun)

CERTIFICATIONS
(nama sertifikasi) - (tautan buktinya)

References available on request.`, note: "Semua isinya contoh. Ganti dengan datamu, dan hapus yang tidak benar untukmu: keahlian yang belum kamu pakai, atau sertifikasi yang belum lulus. <i>Practice project</i> menyatakan terus terang bahwa TokoKita proyek latihan." },
      ],
      cek: {
        q: "Kamu baru selesai belajar, belum punya pekerjaan di bidang data, tetapi punya dua proyek. Susunan mana yang mengikuti panduan?",
        opsi: [
          { t: "Kosongkan CV sampai punya pengalaman kerja", kenapa: "Panduan menyebut keahlian dari proyek boleh menjadi isi utama untuk lamaran pertama." },
          { t: "Tulis proyek sebagai pekerjaan di sebuah perusahaan", kenapa: "Itu mengarang pengalaman. Perekrut bisa memeriksanya, dan kamu akan ditanya detailnya." },
          { t: "Pendidikan sesudah perkenalan, proyek ditulis jelas", benar: true, kenapa: "Pengalaman sedikit membuat pendidikan boleh naik, dan proyek menunjukkan keahlian yang diminta." },
        ],
      },
      latihan: ["career-02-02"],
    },
    {
      title: "\"Responsible for data warehouse.\" Apa yang kurang?",
      isi: [
        `<p>Di bawah proyek TokoKita, Sari menulis satu baris: <i>Responsible for data warehouse</i> (bertanggung jawab atas gudang data). Baris seperti ini disebut <b>poin pencapaian</b> kalau ia menjawab tiga hal. Rumusnya (saran penulis): <b>kata kerja aksi</b> + <b>alat</b> + <b>hasil terukur</b>, yaitu angka yang bisa diperiksa orang lain. Perbaiki sedikit demi sedikit:</p>`,
        { judul: "Dari lemah menjadi kuat", langkah: [
          { t: "<p><i>Responsible for data warehouse.</i></p><p>Hanya menyebut tanggung jawab. Pembaca tidak tahu apa yang dikerjakan.</p>" },
          { t: "<p><i>Built a data warehouse.</i></p><p>Ada aksi: <i>built</i> (membangun). Kata kerjanya berbentuk lampau karena pekerjaannya sudah selesai. Contoh lain: <i>automated, reduced, reconciled, documented</i>.</p>" },
          { t: "<p><i>Built a PostgreSQL star schema (3 dimensions, 2 fact tables).</i></p><p>Ada alat dan bentuk hasilnya.</p>" },
          { t: "<p>Sekarang ukurannya. Angkanya dihitung dari data proyek, seperti di tabel ini, bukan dikira-kira.</p>",
            tabel: "select 'pesanan' as isi, count(*) as jumlah_baris from app.orders union all select 'baris pesanan', count(*) from app.order_items order by 2" },
          { t: "<p><i>Built a PostgreSQL star schema (3 dimensions, 2 fact tables) for 28,495 order lines from 12,007 orders.</i></p><p>Dalam bahasa Inggris pemisah ribuan memakai koma.</p>" },
        ] },
        `<p>Poin kedua menjawab permintaan iklan, <i>checks their numbers</i>. Nilai semua baris pesanan Rp 5.782.717.000, sedangkan laporan keuangan 22 bulan hanya Rp 5.569.431.300. Di Capstone A selisihnya dipecah sampai habis:</p>`,
        { tabel: SELISIH, judul: "Selisih laporan keuangan dikurangi nilai pesanan", sorot: [4], catatan: "Nilai pesanan di sini berarti <code>sum(qty * unit_price - discount)</code> atas baris pesanan. Angka negatif berarti uang itu dihitung di pesanan, tetapi tidak ada di laporan keuangan. Baris 4 adalah jumlah baris 1 sampai 3, dan sama dengan 5.569.431.300 dikurangi 5.782.717.000." },
        `<p>Dua poinnya bisa disusun dengan Python, sehingga angkanya tidak mungkin salah ketik:</p>`,
        { lang: "py", code: `import pandas as pd

pesanan = pd.read_csv("/data/app/orders.csv")
baris = pd.read_csv("/data/app/order_items.csv")
keuangan = pd.read_csv("/data/raw/finance_monthly.csv")

bersih = int((baris["qty"] * baris["unit_price"] - baris["discount"]).sum())
selisih = int(keuangan["gross_sales"].sum()) - bersih

print(f"- Built a PostgreSQL star schema (3 dimensions, 2 fact tables) for {len(baris):,} order lines from {len(pesanan):,} orders.")
print(f"- Reconciled {len(keuangan)} months of revenue with finance reports and explained the full Rp {abs(selisih):,} gap.")`, note: "<code>:,</code> di f-string memberi pemisah ribuan koma, dan <code>abs</code> membuang tanda minus. <i>Reconciled</i> berarti mencocokkan dua sumber dan menjelaskan bedanya." },
        `<p>Untuk CV-mu sendiri, ganti dengan pekerjaan dan angkamu. Menulis <i>improved performance by 80%</i> tanpa tahu 80% dari apa akan menyulitkanmu saat ditanya pewawancara.</p>`,
      ],
      cek: {
        q: "Sari ingin menambah poin: <i>Made the pipeline much faster.</i> Ia tidak pernah mengukur lamanya. Apa yang sebaiknya ia lakukan?",
        opsi: [
          { t: "Tulis \"80% faster\" supaya terlihat ada angkanya", kenapa: "Angka karangan tidak bisa dipertahankan saat ditanya, dan merusak kepercayaan pada angka lain." },
          { t: "Ukur sebelum dan sesudah, atau tulis hasil lain", benar: true, kenapa: "Kalau waktunya tidak pernah diukur, pakai hasil yang memang bisa dibuktikan, misalnya jumlah uji yang lulus." },
          { t: "Biarkan, kata \"much\" sudah cukup menjelaskan", kenapa: "Pembaca tidak tahu seberapa cepat, dan tidak bisa memeriksanya." },
        ],
      },
      latihan: ["career-02-01", "career-02-07", "career-02-09"],
    },
    {
      title: "Perekrut mengklik tautan repo. Apa yang ia baca?",
      isi: [
        `<p>Di CV, Sari menaruh tautan ke repo <code>tokokita-dw</code>. Yang pertama tampil di sana adalah README. Menurut dokumentasi GitHub, README biasanya menjelaskan apa yang dikerjakan proyek, kenapa berguna, cara memulai, tempat mencari bantuan, dan siapa pengurusnya. GitHub mencarinya di folder <code>.github</code>, lalu folder utama, lalu <code>docs</code>, dan membuat daftar isi dari judul-judulnya (baris berawalan <code>#</code>).</p>
<p>Saran penulis untuk proyek data, empat bagian dengan judul bahasa Inggris: <b>Problem</b> (masalah bisnisnya, dua atau tiga kalimat), <b>Architecture</b> (alur data, misalnya <code>raw → staging → dw → mart</code>, dan alatnya), <b>How to run</b> (perintah dari <code>git clone</code> sampai hasil pertama), dan <b>Results</b> (angka hasil dan buktinya). Draf Sari bisa diperiksa dengan kode:</p>`,
        { lang: "py", code: `draf = """# tokokita-dw
## Problem
TokoKita needs one trusted monthly revenue number.
## Architecture
raw -> staging -> dw -> mart (PostgreSQL)
## How to run
docker compose up -d
DB_PASSWORD=rahasia123
"""

wajib = ["## Problem", "## Architecture", "## How to run", "## Results"]
judul = [b.strip().lower() for b in draf.splitlines() if b.startswith("#")]
for w in wajib:
    print(w, "ada" if w.lower() in judul else "TIDAK ADA")

for nomor, b in enumerate(draf.splitlines(), start=1):
    if "password" in b.lower():
        print("baris", nomor, "mungkin berisi rahasia")`, note: "Dua temuan: <code>## Results</code> belum ada, dan baris 8 memuat kata sandi. Judul dibandingkan dalam huruf kecil. Mencari kata \"password\" hanya penyaring kasar, tidak menemukan semua bentuk rahasia." },
        `<p>Temuan kedua lebih gawat. Repo publik bisa dibaca siapa saja, termasuk riwayatnya. <b>Push protection</b> di GitHub menahan push yang berisi rahasia, dan aktif bawaan untuk akun pribadi saat push ke repo publik, tetapi hanya untuk jenis rahasia yang dikenalinya. Kalau rahasia sudah terlanjur di-commit, langkah pertama adalah <b>mencabut atau mengganti</b> rahasia itu. Menulis ulang riwayat saja tidak cukup, karena clone dan fork (salinan repo di akun lain) masih menyimpan commit lama.</p>
<p>Berikutnya <b>lisensi</b>: pernyataan tentang apa yang boleh dilakukan orang lain dengan kodemu. Tanpa lisensi berlaku hak cipta bawaan, jadi orang lain tidak boleh menyalin, membagikan, atau membuat turunannya. Berkasnya (<code>LICENSE.txt</code> atau <code>LICENSE.md</code>) ditaruh di folder utama. GitHub membuat <code>choosealicense.com</code> untuk membantu memilih, dan mengingatkan bahwa mereka bukan pengacara. Terakhir, periksa apa saja yang ikut terkirim:</p>`,
        { lang: "shell", code: `cd $HOME\\tokokita-dw
git ls-files`, note: "Menampilkan semua berkas yang dicatat Git. <code>README.md</code> dan berkas lisensi harus ada. <code>.env</code> dan folder data tidak boleh ada." },
      ],
      cek: {
        q: "Repo publikmu tidak punya berkas lisensi. Orang lain ingin memakai kodemu di proyek mereka. Menurut dokumentasi GitHub, bagaimana statusnya?",
        opsi: [
          { t: "Bebas dipakai, karena reponya publik", kenapa: "Publik berarti bisa dilihat. Hak menyalin tidak ikut diberikan." },
          { t: "Tidak boleh disalin atau dibagikan", benar: true, kenapa: "Tanpa lisensi berlaku hak cipta bawaan, jadi semua hak tetap padamu." },
          { t: "Boleh, asalkan namamu dicantumkan", kenapa: "Syarat seperti itu hanya berlaku kalau lisensinya menuliskannya." },
        ],
      },
      latihan: ["career-02-08", "career-02-04", "career-02-11"],
    },
    {
      title: "Sebelum README dibaca, apa yang tampil di profil?",
      isi: [
        `<p>Perekrut juga bisa tiba di halaman profil, bukan langsung di satu repo. Sari membukanya dalam mode penyamaran (tanpa login) dan hanya melihat daftar repo latihan.</p>
<p>Bagian paling atas bisa diisi dengan <b>profile README</b>. Menurut dokumentasi GitHub, isinya tampil kalau empat syarat terpenuhi:</p>
<ol><li>Nama repo sama persis dengan nama akun.</li><li>Repo itu publik.</li><li>Ada <code>README.md</code> di folder utama.</li><li>Berkasnya tidak kosong.</li></ol>
<p>Cara membuatnya: tombol + di kanan atas, <b>New repository</b>, isi nama sama dengan akunmu, pilih <b>Public</b>, aktifkan <b>Add README</b>, lalu <b>Create repository</b>. GitHub mengisinya dengan templat awal.</p>`,
        { lang: "file", filename: "README.md (repo sari-de/sari-de)", code: `# Hi, I'm Sari

Data engineer based in Jakarta, Indonesia (WIB), looking for a remote role with a UK team.

- Tools: SQL (PostgreSQL, T-SQL), Python, dbt, Airflow, Microsoft Fabric
- Featured project: [TokoKita data warehouse](https://github.com/sari-de/tokokita-dw)
  - practice project: star schema, 10 automated data-quality tests, revenue reconciled with finance
- LinkedIn: [linkedin.com/in/sari-contoh](https://www.linkedin.com/in/sari-contoh)`, note: "10 adalah jumlah uji kualitas di Capstone A. Ganti nama, tautan, dan alat dengan milikmu." },
        `<p><b>Pin</b> (menyematkan) membuat repo tampil di bagian <b>Pinned</b>. Kamu bisa memilih sampai enam repo dan gist (potongan kode yang disimpan di GitHub), lewat <b>Customize your pins</b> lalu <b>Save pins</b>. Saran penulis: pin Capstone A dan B lebih dulu, lalu repo lain yang README-nya sudah lengkap. Profile README cukup beberapa baris.</p>
<p>Perekrut yang membuka repo juga bisa melihat riwayat commit. Periksa juga bahwa repo di laptop memang tersambung ke GitHub:</p>`,
        { lang: "shell", code: `git remote -v
git log --oneline -5`, note: "Jalankan di folder repo. Baris pertama menampilkan alamat remote, yang kedua lima commit terakhir." },
      ],
      cek: {
        q: "Akunmu <code>budi-data</code>. Kamu membuat repo publik bernama <code>profil</code> berisi README.md. Kenapa isinya tidak muncul di halaman profil?",
        opsi: [
          { t: "Nama repo harus sama dengan nama akun", benar: true, kenapa: "Reponya harus bernama <code>budi-data</code>. Tiga syarat lain sudah terpenuhi." },
          { t: "Repo itu belum di-pin di profil", kenapa: "Pin membuat repo tampil di bagian Pinned, bukan menampilkan isinya sebagai profile README." },
          { t: "Repo itu belum punya berkas lisensi", kenapa: "Lisensi tidak termasuk empat syarat profile README." },
        ],
      },
      latihan: ["career-02-03", "career-02-10", "career-02-12"],
    },
    {
      title: "Apakah LinkedIn menceritakan hal yang sama?",
      isi: [
        `<p>Profil LinkedIn Sari masih berbunyi <i>Student</i>. Tiga bagian perlu dibetulkan, menurut halaman bantuan LinkedIn.</p>
<p><b>Headline</b> adalah teks di bawah namamu. Ia tampil di hasil pencarian, biasanya dibuat otomatis dari jabatan terbaru, dan boleh diganti: ikon <b>Me</b>, kartu profil, ikon <b>Edit</b> di bagian perkenalan, kolom <b>Headline</b>, <b>Save</b>. Saran penulis: peran + alat utama + bukti, misalnya <i>Data Engineer | SQL, Python, PostgreSQL | TokoKita data warehouse (practice project)</i>.</p>
<p><b>Featured</b> adalah etalase hasil kerja di profil: unggahan, artikel, tautan, atau media. Tambahkan lewat <b>Add profile section</b>, <b>Recommended</b>, <b>Add Featured</b>. Saran penulis: taruh tautan Capstone A dan Capstone B, serta sertifikasi kalau kamu punya.</p>
<p><b>Open to Work</b> menandai bahwa kamu sedang mencari kerja. Kamu mengisi jabatan, jenis lokasi kerja, lokasi, tanggal mulai, dan jenis pekerjaan, lalu memilih siapa yang melihat:</p>`,
        { judul: "Siapa yang melihat tanda Open to Work?", banding: [
          { nama: "All LinkedIn Members", t: "<p>Semua anggota melihatnya, termasuk orang di kantormu sekarang. Fotomu diberi bingkai #OpenToWork.</p>" },
          { nama: "Recruiters only", t: "<p>Hanya pengguna LinkedIn Recruiter (layanan LinkedIn untuk perekrut). LinkedIn berusaha menyembunyikannya dari mereka yang di kantormu, tetapi menulis bahwa kerahasiaannya tidak bisa dijamin penuh.</p>" },
          { nama: "Visible only to you", t: "<p>Hanya kamu. Perekrut tidak melihatnya. LinkedIn memakai isianmu untuk menyesuaikan saran lowongan.</p>" },
        ] },
        `<h3>Sertifikasi yang bisa diperiksa</h3>
<p>Kalau kamu punya sertifikasi, sertakan bukti yang bisa diperiksa orang lain. Bukti sertifikasi Microsoft, misalnya, disebut <b>kredensial</b> dan tersimpan di profil Microsoft Learn-mu. Bagikan lewat ikon profil, <b>Profile</b>, <b>Credentials</b>, tab <b>Certifications</b>, <b>View certification details</b>, <b>Share</b>. Microsoft menyarankan LinkedIn, unggahan media sosial tentang karier, atau tanda tangan email.</p>
<ul><li>Profil Learn harus publik. Mode <b>Private</b> menyembunyikan nama dan pencapaian, jadi tautanmu tidak bisa dibuka orang lain.</li>
<li>Kredensial yang sah bertanda <b>Online Verifiable</b>.</li>
<li>Ujian yang lulus bukan kredensial. Ia tampil di <i>transcript</i> (daftar semua kredensial dan ujianmu), yang bisa dibagikan lewat <b>Share link</b> atau disimpan sebagai PDF.</li>
<li>Sertifikasi tingkat <i>associate</i> (kata Associate tertulis di akhir namanya) diperbarui tiap tahun, gratis, dengan lulus asesmen daring, yang dibuka enam bulan sebelum masa berlakunya habis. Kalau lulus, masa berlakunya bertambah satu tahun.</li></ul>
<p>Saran penulis: tempel tautannya di CV dan Featured, lalu buka di jendela penyamaran untuk memastikan orang lain bisa melihatnya. Angka dan kalimat di LinkedIn harus sama dengan CV.</p>`,
      ],
      cek: {
        q: "Sari punya satu sertifikasi Microsoft dan ingin buktinya bisa diperiksa perekrut dari tautan di CV. Apa yang ia lakukan?",
        opsi: [
          { t: "Menempel foto layar halaman nilai ujiannya", kenapa: "Gambar tidak bisa diverifikasi, dan ujian bukan kredensial." },
          { t: "Membuat profil Learn publik lalu menempel tautannya", benar: true, kenapa: "Dengan profil publik, perekrut bisa membuka kredensial bertanda Online Verifiable." },
          { t: "Menyimpan transcript sebagai PDF di laptopnya", kenapa: "PDF di laptop tidak bisa dibuka perekrut dari CV." },
        ],
      },
      latihan: ["career-02-05", "career-02-06"],
    },
    {
      title: "Iklannya meminta right to work di UK. Bolehkah Sari melamar?",
      isi: [
        `<p>CV sudah rapi, repo sudah siap. Tinggal satu kalimat di iklan: <i>Applicants must have the right to work in the UK.</i> <b>Right to work</b> adalah izin sah untuk bekerja di UK, dan Sari tidak punya.</p>
<p>Ada dua keadaan yang berbeda. Yang ditulis di sini hanya isi halaman resmi pemerintah UK (gov.uk). Ini <b>bukan nasihat hukum atau pajak</b>.</p>
<p><b>Pindah dan bekerja di UK.</b> gov.uk menulis bahwa kamu mungkin perlu visa untuk datang berkunjung, belajar, atau bekerja. Contoh visa kerja: <i>Skilled Worker visa</i>, untuk pekerjaan yang memenuhi syarat dengan pemberi kerja yang disetujui Home Office (kementerian dalam negeri UK). Kamu butuh <i>certificate of sponsorship</i> (surat sponsor) dari pemberi kerja itu. Pemberi kerja di UK juga wajib memeriksa right to work pelamar sebelum mempekerjakannya.</p>
<p><b>Tetap di Indonesia dan bekerja jarak jauh.</b> Halaman tadi membahas orang yang bekerja <b>di</b> UK, bukan dari luar UK. Bentuk hubunganmu dengan perusahaan ditentukan kontrak. Dua istilah yang mungkin kamu temui:</p>
<ul><li><i>Employee</i> (karyawan): bekerja untuk pemberi kerja dengan hak dan kewajiban karyawan.</li>
<li><i>Self-employed</i> (bekerja lepas): menurut gov.uk, ia menjalankan usahanya sendiri dan menanggung untung ruginya. Tandanya antara lain mengirim <i>invoice</i> (tagihan) untuk pekerjaan yang selesai, membayar pajak sendiri, dan tidak mendapat cuti berbayar.</li></ul>
<p>Kata <i>contractor</i> di iklan belum menjawab yang mana. Menurut gov.uk, statusnya bisa <i>self-employed</i>, tetapi bisa juga karyawan atau <i>worker</i>. Halaman berikutnya membahasnya.</p>
<p>Itu definisi hukum UK. Untuk keadaanmu sendiri, tanyakan pajak ke Direktorat Jenderal Pajak atau konsultan pajak, dan baca kontrak bersama ahli hukum sebelum menandatanganinya.</p>
<p>Saran penulis: tanyakan dulu ke perekrut sebelum melamar, dan jangan pernah mengaku punya right to work. Pesan Sari:</p>
<blockquote lang="en"><p>Hi, I live in Jakarta, Indonesia, and I don't have the right to work in the UK. Can this role be done fully remotely from Indonesia?</p></blockquote>
<p>Artinya: saya tinggal di Jakarta dan tidak punya izin kerja UK; apakah posisi ini bisa dikerjakan sepenuhnya dari Indonesia? Kalimatnya jujur, pendek, dan bisa dijawab ya atau tidak.</p>
<h3>Sebelum menekan kirim</h3>
<ul><li>Jawaban perekrut sudah ada, dan posisinya memang bisa dari tempatmu.</li>
<li>CV disesuaikan dengan iklan, tanpa data yang tidak perlu.</li>
<li>Setiap angka bisa kamu tunjukkan query atau kodenya.</li>
<li>Tautan repo, LinkedIn, dan sertifikasi terbuka di jendela penyamaran.</li></ul>`,
      ],
      cek: {
        q: "Perekrut menjawab: posisinya bisa dari Indonesia, sebagai contractor yang self-employed. Menurut halaman gov.uk tentang status kerja, apa yang patut Sari perhatikan?",
        opsi: [
          { t: "Haknya sama dengan karyawan tetap di UK", kenapa: "Self-employed menjalankan usaha sendiri, dan antara lain tidak mendapat cuti berbayar." },
          { t: "Pajaknya pasti dipotong oleh perusahaan", kenapa: "Salah satu tanda self-employed adalah membayar pajak sendiri. Aturan untuk Sari perlu ditanyakan ke ahlinya." },
          { t: "Kontraknya dibaca bersama ahli hukum dulu", benar: true, kenapa: "Kontrak menentukan bentuk hubungan kerja, dan definisi gov.uk itu menurut hukum UK." },
        ],
      },
      latihan: ["career-02-13", "career-02-14"],
    },
    {
      title: "\"Outside IR35\", \"via EOR\", \"permanent\". Kamu ditawari yang mana?",
      topik: "karyawan tetap, kontraktor, umbrella company, employer of record",
      isi: [
        `<p>Minggu berikutnya Sari melihat tiga iklan untuk pekerjaan yang mirip. Yang satu menulis <i>permanent</i>, yang satu <i>contract</i>, yang satu <i>hired through an EOR</i>. Kata-kata itu menentukan siapa yang menggajimu dan hak apa yang kamu punya.</p>
<div class="tw"><table class="t"><tr><th>Bentuk</th><th>Kontraknya dengan siapa</th><th>Ciri</th></tr>
<tr><td><b>Karyawan tetap</b> (<i>permanent employee</i>)</td><td>Perusahaan yang memakai tenagamu</td><td>Kontrak kerja, atasan mengatur pekerjaan, cuti berbayar, tidak bisa mengirim orang lain menggantikanmu</td></tr>
<tr><td><b>Kontraktor</b> (<i>contractor</i>)</td><td>Perusahaan, agen, atau lewat usahamu sendiri</td><td>Dikontrak untuk pekerjaan atau masa tertentu. Menurut gov.uk, kontraktor bisa berstatus karyawan, <i>worker</i>, atau <i>self-employed</i></td></tr>
<tr><td><i>Umbrella company</i></td><td>Perusahaan perantara itu</td><td>Menurut gov.uk: usaha yang sering dipakai agen perekrutan untuk membayar pekerja sementara. Perusahaan itulah pemberi kerjamu dan yang membayarmu</td></tr>
<tr><td><b>Employer of record</b> (EOR)</td><td>Perusahaan EOR</td><td>Penyedia EOR menjadi pemberi kerja resmi di negaramu dan mengurus gaji serta pajak; perusahaan klien mengatur pekerjaan sehari-hari</td></tr></table></div>
<p>Penjelasan EOR di atas diambil dari halaman istilah milik Deel, salah satu penyedia EOR, jadi itu uraian penjual tentang layanannya sendiri, bukan definisi pemerintah. Cara kerjanya bisa berbeda antar penyedia. Pertanyaan untuk perekrut: <i>Which company will be my legal employer, and in which country?</i> (perusahaan mana pemberi kerja resmi saya, dan di negara mana?).</p>
<p>Gov.uk juga menyebut tanda-tanda <i>self-employed</i>: mengajukan penawaran harga untuk mendapat pekerjaan, tidak diawasi langsung saat bekerja, mengirim tagihan, membayar pajaknya sendiri, dan tidak mendapat cuti sakit atau cuti berbayar. Status dalam hukum ketenagakerjaan bisa berbeda dari status untuk pajak, kata halaman yang sama (diperiksa 28 Desember 2026).</p>`,
      ],
      cek: { q: "Iklan menulis bahwa kamu akan dipekerjakan lewat EOR. Apa yang paling tepat kamu tanyakan lebih dulu?", opsi: [
        { t: "Siapa pemberi kerja resminya dan di negara mana", benar: true, kenapa: "Itu menentukan kontrak, gaji, pajak, dan cuti yang berlaku untukmu." },
        { t: "Berapa banyak baris di tabel terbesar mereka", kenapa: "Itu pertanyaan teknis, tidak menjawab bentuk hubungan kerjanya." },
        { t: "Apakah mereka memakai Python atau SQL Server", kenapa: "Berguna nanti, tetapi tidak menjelaskan siapa yang mempekerjakanmu." },
      ] },
      latihan: ["career-02-16"],
    },
    {
      title: "\"Outside IR35\". Apakah itu berlaku untuk Sari?",
      topik: "IR35, off-payroll working, pajak",
      isi: [
        `<p>Di iklan kontrak, Sari menemukan tulisan <i>outside IR35</i> dan <i>inside IR35</i>. <b>IR35</b> adalah sebutan untuk aturan pajak UK yang juga disebut <i>off-payroll working</i> (bekerja di luar daftar gaji). Menurut gov.uk, aturan itu berlaku kalau seorang pekerja memberi jasa ke klien lewat perantara miliknya sendiri (misalnya perusahaan kecilnya), padahal seandainya ia memberi jasa langsung, ia akan dianggap karyawan klien itu.</p>
<p>Istilah di iklan: <i>inside IR35</i> berarti klien memutuskan aturan itu berlaku, <i>outside IR35</i> berarti tidak. Siapa yang menentukan? Menurut gov.uk, biasanya klien. Kalau kliennya usaha kecil di luar sektor pemerintah, perantara si pekerja yang menentukan.</p>
<h3>Kalau kamu tinggal di Indonesia</h3>
<p>Manual HMRC (kantor pajak UK), halaman ESM10025, menulis bahwa pekerja yang bukan penduduk pajak UK dan bekerja di luar UK kecil kemungkinan terkena pajak UK atau <i>National Insurance</i> (iuran jaminan sosial UK), dan kalau tidak terkena, aturan off-payroll tidak berlaku. Kata "kecil kemungkinan" itu penting: bukan jaminan, dan tergantung keadaanmu. Kalau kamu pernah bekerja dari UK atau tinggal di sana, jawabannya bisa lain.</p>
<p>Itu soal pajak UK. Kewajiban pajakmu di Indonesia tetap ada dan ditentukan aturan Indonesia; UK dan Indonesia punya perjanjian penghindaran pajak berganda (berlaku sejak 1994). Tanyakan ke Direktorat Jenderal Pajak atau konsultan pajak. Halaman-halaman ini diperiksa 28 Desember 2026, dan aturan pajak bisa berubah.</p>`,
      ],
      cek: { q: "Sari tinggal di Indonesia dan hanya bekerja dari sana untuk klien UK. Apa yang bisa ia simpulkan dari halaman ESM10025?", opsi: [
        { t: "Pajak UK kecil kemungkinan berlaku, tetap perlu dicek", benar: true, kenapa: "Halaman itu memakai kata unlikely, dan pajak Indonesia tidak dibahas di sana." },
        { t: "Ia pasti bebas pajak di kedua negara", kenapa: "Halaman UK tidak membahas pajak Indonesia sama sekali." },
        { t: "Kontrak inside IR35 otomatis berlaku padanya", kenapa: "Menurut halaman itu, kalau tidak terkena pajak UK, aturannya tidak berlaku." },
      ] },
      latihan: ["career-02-17", "career-02-18"],
    },
    {
      title: "\"Must be eligible for SC clearance.\" Bisakah Sari?",
      topik: "security clearance: BPSS, CTC, SC, DV",
      isi: [
        `<p>Beberapa iklan data menyebut <i>security cleared</i> atau <i>SC cleared</i>. Ini tidak jarang: dari 2.331 lowongan tetap "Data Engineer" di UK selama enam bulan sampai 27 Desember 2026, 13,9% menyebut <i>Security Cleared</i> dan 9,8% <i>SC Cleared</i> (IT Jobs Watch, situs statistik lowongan swasta). Di antara lowongan yang menawarkan kerja jarak jauh atau campuran, angkanya lebih tinggi: 23,4% dan 16,6%.</p>
<p><b>Security clearance</b> adalah izin yang diberikan setelah pemeriksaan latar belakang, supaya seseorang boleh mengakses informasi atau tempat yang dilindungi. Tingkatnya di halaman gov.uk:</p>
<div class="tw"><table class="t"><tr><th>Tingkat</th><th>Singkatnya</th></tr>
<tr><td><b>BPSS</b> (<i>Baseline Personnel Security Standard</i>)</td><td>Penyaringan sebelum bekerja, bukan clearance: identitas, izin kerja di UK, riwayat kerja, catatan pidana yang masih berlaku</td></tr>
<tr><td><b>CTC</b> (<i>Counter Terrorist Check</i>)</td><td>Untuk posisi di dekat tokoh yang berisiko atau bahan yang bernilai bagi teroris. Dibangun di atas BPSS</td></tr>
<tr><td><b>SC</b> (<i>Security Check</i>)</td><td>Akses sering dan lama ke aset berklasifikasi SECRET (rahasia), ditambah cek riwayat kredit</td></tr>
<tr><td><b>DV</b> (<i>Developed Vetting</i>)</td><td>Akses sering ke aset TOP SECRET (sangat rahasia), dengan wawancara rinci dan pemeriksaan keuangan penuh</td></tr></table></div>
<p>Dua aturan yang menentukan bagi pelamar dari luar UK:</p>
<ul><li><b>Kamu tidak bisa mengurusnya sendiri.</b> Harus ada <b>sponsor</b>, biasanya petugas keamanan atau bagian personalia pemberi kerja, yang menyatakan posisinya memang butuh clearance. Clearance itu milik pihak yang mensponsori, bukan milikmu.</li>
<li><b>Lama tinggal di UK.</b> Panduan pemerintah (<i>HMG Personnel Security Controls</i>) menulis bahwa pemeriksaan yang bermakna butuh masa tinggal di UK yang cukup, biasanya 3 sampai 10 tahun tergantung tingkatnya, tanpa merinci angka per tingkat. Panduan itu juga menulis bahwa kurangnya masa tinggal di UK tidak selalu menggugurkan.</li></ul>
<p>Bagi Sari yang belum pernah tinggal di UK, saran penulis: anggap lowongan seperti itu tertutup, kecuali perekrut menyatakan sebaliknya secara tertulis. Tanyakan: <i>I have never lived in the UK. Is clearance still possible for this role?</i> (saya belum pernah tinggal di UK, apakah clearance masih mungkin?). Fakta di halaman ini diperiksa 28 Desember 2026.</p>`,
      ],
      cek: { q: "Temanmu berkata akan mendaftar SC clearance sendiri dulu supaya lamarannya lebih menarik. Apa yang salah?", opsi: [
        { t: "Clearance butuh sponsor dari pihak yang membutuhkannya", benar: true, kenapa: "Perorangan tidak bisa memulai prosesnya sendiri." },
        { t: "SC hanya berlaku untuk posisi di kepolisian", kenapa: "SC dipakai di banyak posisi yang butuh akses ke informasi rahasia." },
        { t: "SC diberikan otomatis setelah lulus BPSS", kenapa: "BPSS hanya penyaringan awal; SC pemeriksaan tambahan." },
      ] },
      latihan: ["career-02-19", "career-02-20"],
    },
    {
      title: "Kalau mau pindah ke UK, jalur mana?",
      topik: "Skilled Worker visa, Global Talent visa",
      isi: [
        `<p>Sari ingin tahu seandainya suatu hari ia pindah. Dua visa sering disebut untuk orang data. Angka di bawah dibaca di gov.uk pada 28 Desember 2026. Aturan visa sering berubah, jadi buka halamannya lagi sebelum memutuskan apa pun.</p>
<div class="tw"><table class="t"><tr><th></th><th>Skilled Worker visa</th><th>Global Talent visa (teknologi digital)</th></tr>
<tr><td>Butuh tawaran kerja?</td><td>Ya, dari pemberi kerja yang disetujui Home Office, dengan <i>certificate of sponsorship</i></td><td>Tidak</td></tr>
<tr><td>Untuk siapa</td><td>Pekerjaan yang ada di daftar pekerjaan yang memenuhi syarat</td><td>Pemimpin atau calon pemimpin di bidangnya, dinilai lewat <i>endorsement</i> (surat dukungan) dari Tech Nation</td></tr>
<tr><td>Gaji minimum</td><td>£41.700 setahun atau tarif pekerjaan itu (<i>going rate</i>), mana yang lebih tinggi; sebagian kasus boleh mulai £33.400</td><td>Tidak ada syarat gaji</td></tr>
<tr><td>Bahasa Inggris</td><td>Minimal B2 di skala CEFR (skala tingkat bahasa Eropa)</td><td>Tidak ada syarat bahasa</td></tr>
<tr><td>Biaya utama</td><td>Permohonan dari luar UK sampai 3 tahun £819, ditambah biaya kesehatan biasanya £1.035 per tahun, dan dana tabungan minimal £1.270</td><td>£766 (£561 endorsement + £205 visa), ditambah biaya kesehatan biasanya £1.035 per tahun</td></tr></table></div>
<p>Di daftar kode pekerjaan Skilled Worker, kode 2133 (analis bisnis IT, arsitek, dan perancang sistem) menyebut <i>data engineers</i> dan digolongkan <i>higher skilled</i>. Data analyst (kode 3544) digolongkan <i>medium skilled</i>, yang hanya memenuhi syarat kalau ada di daftar tambahan pemerintah. Endorsement Global Talent biasanya diputuskan 5 sampai 8 minggu.</p>`,
      ],
      cek: { q: "Sari belum punya tawaran kerja di UK, tetapi ingin tahu jalur mana yang tidak mensyaratkannya. Jawaban yang benar?", opsi: [
        { t: "Global Talent, asal lolos endorsement", benar: true, kenapa: "Visa itu tidak butuh tawaran kerja, tetapi penilaiannya untuk pemimpin atau calon pemimpin." },
        { t: "Skilled Worker, asal bahasa Inggrisnya B2", kenapa: "Skilled Worker tetap butuh sponsor dari pemberi kerja." },
        { t: "Keduanya mensyaratkan tawaran kerja", kenapa: "Gov.uk menulis Global Talent tidak membutuhkannya." },
      ] },
      latihan: ["career-02-21"],
    },
    {
      title: "Rapat tim pukul 09:00 di London. Jam berapa di rumahmu?",
      topik: "zona waktu, jam musim panas",
      isi: [
        `<p>Perekrut menulis: <i>We have a daily stand-up at 9am UK time.</i> (rapat singkat harian pukul 09:00 waktu UK). Jam Inggris berubah dua kali setahun: dimajukan 1 jam pada Minggu terakhir Maret dan dimundurkan pada Minggu terakhir Oktober (gov.uk). Waktu Indonesia Barat tidak ikut berubah. Database bisa menghitungnya:</p>`,
        { sql: `select bulan,
       (waktu_london at time zone 'Europe/London') at time zone 'Asia/Jakarta' as waktu_jakarta
from (values ('Januari', timestamp '2027-01-11 09:00'),
             ('Juli',    timestamp '2027-07-12 09:00')) as v(bulan, waktu_london)`, note: "Rapat 09:00 London jatuh pukul 16:00 WIB di Januari dan 15:00 WIB di Juli. <code>at time zone</code> pertama membaca jam itu sebagai jam London, yang kedua mengubahnya ke jam Jakarta." },
        `<p>Di 2027 jam UK berubah pada 28 Maret dan 31 Oktober. Dari situ hitung jam kerjamu: kalau tim ingin 4 jam bersama mulai pukul 09:00 London, di WIB itu 15:00 sampai 19:00 saat musim panas, dan 16:00 sampai 20:00 saat musim dingin. Tulis jam yang benar-benar sanggup kamu jalani, lalu sebutkan di lamaran.</p>`,
      ],
      cek: { q: "Kamu hanya bisa daring sampai 19:00 WIB. Tim minta 09:00 sampai 13:00 waktu London. Apa akibatnya?", opsi: [
        { t: "Cukup saat musim panas, kurang satu jam di musim dingin", benar: true, kenapa: "Di musim dingin 13:00 London sama dengan 20:00 WIB." },
        { t: "Selalu cukup sepanjang tahun", kenapa: "Selisihnya berubah saat jam UK dimundurkan." },
        { t: "Tidak pernah cukup sama sekali", kenapa: "Di musim panas 13:00 London sama dengan 19:00 WIB." },
      ] },
      latihan: ["career-02-22"],
    },
    {
      title: "\"Remote\" di iklan: boleh dari Indonesia?",
      topik: "membaca iklan lowongan, remote",
      isi: [
        `<p>Sari melihat tulisan <i>Remote</i> dan hampir langsung melamar. Kata itu belum berarti "dari negara mana pun". Baca seluruh iklan dan cari kalimat seperti ini (contoh, dengan terjemahan):</p>
<div class="tw"><table class="t"><tr><th>Kalimat di iklan</th><th>Artinya dan yang harus dilakukan</th></tr>
<tr><td lang="en">Remote (UK only)</td><td>Jarak jauh, tetapi harus di UK. Lewati.</td></tr>
<tr><td lang="en">Must have the right to work in the UK</td><td>Harus punya izin kerja UK. Tanyakan dulu; jangan mengaku punya.</td></tr>
<tr><td lang="en">Hybrid, two days a week in our London office</td><td>Harus datang ke kantor. Lewati selama kamu di Indonesia.</td></tr>
<tr><td lang="en">SC clearance required</td><td>Lihat halaman security clearance di atas.</td></tr>
<tr><td lang="en">We hire in any country where our EOR operates</td><td>Perusahaan bisa mempekerjakan di negara lain lewat EOR. Tanyakan apakah Indonesia termasuk.</td></tr>
<tr><td lang="en">Work from anywhere, core hours 10am to 2pm UK time</td><td>Lokasi bebas, tetapi jam bersama ditentukan. Hitung ke WIB.</td></tr></table></div>
<p>Baca juga urutan syarat: <i>must have</i> (wajib) berbeda dari <i>nice to have</i> (nilai tambah). Kamu tidak perlu punya semua yang <i>nice to have</i>. Kalau iklan diam soal negara, tanyakan dengan satu kalimat: <i>Can this role be done from Indonesia?</i></p>
<p>Satu peringatan: jangan pernah membayar untuk "diproses" atau membeli peralatan dari toko yang ditunjuk "perekrut" sebelum ada kontrak. Saran penulis: anggap permintaan uang dari pelamar sebagai tanda penipuan, dan periksa perusahaannya di situs resminya.</p>`,
      ],
      cek: { q: "Iklan menulis \"Remote\" di judul, lalu di bawahnya \"Applicants must be based in the UK\". Apa yang paling tepat?", opsi: [
        { t: "Anggap terbatas untuk UK, tanyakan bila ragu", benar: true, kenapa: "Syarat rinci di badan iklan lebih menentukan daripada label di judul." },
        { t: "Melamar, karena judulnya sudah Remote", kenapa: "Label Remote tidak membatalkan syarat lokasi di bawahnya." },
        { t: "Menulis alamat UK palsu di CV", kenapa: "Itu kebohongan yang akan terbongkar saat pemeriksaan izin kerja." },
      ] },
      latihan: ["career-02-23"],
    },
    {
      title: "Berapa gaji yang masuk akal disebut?",
      topik: "rentang gaji",
      isi: [
        `<p>Perekrut bertanya: <i>What are your salary expectations?</i> (berapa harapan gajimu?). Jawab dengan angka yang punya sumber. Dua sumber yang bisa dibuka (dibaca 28 Desember 2026):</p>
<div class="tw"><table class="t"><tr><th>Sumber</th><th>Peran</th><th>Angka per tahun</th></tr>
<tr><td><a href="https://www.itjobswatch.co.uk/jobs/uk/data%20engineer.do">IT Jobs Watch</a> (swasta), enam bulan sampai 27 Desember 2026, 1.466 iklan bergaji</td><td>Data Engineer tetap, UK</td><td>Median £70.000. Separuh tengah £55.000 sampai £85.000</td></tr>
<tr><td><a href="https://www.itjobswatch.co.uk/jobs/work%20from%20home/data%20engineer.do">IT Jobs Watch</a>, lowongan jarak jauh atau campuran</td><td>Data Engineer tetap</td><td>Median £70.000, seperempat terbawah £55.000, seperempat teratas £80.000</td></tr>
<tr><td><a href="https://nationalcareers.service.gov.uk/job-profiles/database-administrator">National Careers Service</a> (pemerintah)</td><td><i>Database administrator</i></td><td>£28.000 (awal) sampai £62.000 (berpengalaman)</td></tr>
<tr><td><a href="https://nationalcareers.service.gov.uk/job-profiles/software-developer">National Careers Service</a></td><td><i>Software developer</i></td><td>£30.000 sampai £75.000</td></tr></table></div>
<p><b>Median</b> adalah angka tengah: separuh iklan menawarkan lebih, separuh kurang. National Careers Service tidak punya profil khusus data engineer saat diperiksa.</p>
<p>Baca angka itu dengan hati-hati: itu gaji iklan untuk orang yang bekerja di UK atau dengan syarat UK, dan median itu tidak memisahkan pemula dari yang berpengalaman. Data itu tidak menyebut berapa yang dibayar ke orang di Indonesia, dan "jarak jauh" di situ belum tentu berarti dari luar UK. Saran penulis: tanya dulu rentang anggaran mereka, <i>Could you share the salary range for this role?</i>, sebelum menyebut angkamu.</p>`,
      ],
      cek: { q: "Sari menulis harapan gaji £70.000 karena itu median di IT Jobs Watch. Apa yang ia lewatkan?", opsi: [
        { t: "Median itu dari iklan UK, belum tentu cocok untuk pemula di luar UK", benar: true, kenapa: "Median mencampur semua tingkat pengalaman dan lokasi kerja di UK." },
        { t: "Median selalu angka gaji paling tinggi", kenapa: "Median angka tengah, bukan yang tertinggi." },
        { t: "Angka dalam pound tidak boleh ditulis", kenapa: "Menyebut mata uang yang dipakai iklan itu wajar." },
      ] },
      latihan: ["career-02-24", "career-02-25"],
    },
  ],
  perintah: [
    { kelompok: "Memeriksa repo sebelum dibagikan", bentuk: "git ls-files", arti: "Melihat berkas yang ikut terkirim. .env dan folder data tidak boleh ada.", lain: true },
    { bentuk: "git remote -v\ngit log --oneline -5", arti: "Memastikan repo tersambung ke GitHub dan pesan commit terbaru jelas.", lain: true },
    { kelompok: "Angka untuk CV dan jadwal", bentuk: "print(f\"{len(tabel):,}\")", arti: "Menulis angka dengan pemisah ribuan koma, sesuai kebiasaan bahasa Inggris.", lain: true },
    { bentuk: "(waktu at time zone 'Europe/London') at time zone 'Asia/Jakarta'", arti: "Mengubah jam London menjadi jam Jakarta, termasuk perubahan musim panas.", lain: true },
  ],
  tsql: [],
  summary: [
    "CV, LinkedIn, dan GitHub menceritakan hal yang sama dengan angka yang sama. Fakta diambil dari halaman resmi; saran ditandai sebagai saran.",
    "Panduan National Careers Service: kontak, perkenalan, pendidikan, riwayat kerja, referensi. Jangan cantumkan umur, tanggal lahir, status pernikahan, atau kewarganegaraan. Pengalaman terbaru di atas, 2–3 baris per pekerjaan.",
    "Poin pencapaian = kata kerja aksi + alat + hasil terukur, dengan angka yang kamu hitung sendiri dari data proyek.",
    "GitHub: profile README di repo publik bernama sama dengan akunmu, pin sampai enam repo dan gist, README berisi Problem, Architecture, How to run, Results.",
    "Rahasia yang terlanjur di-commit harus dicabut atau diganti. Tanpa lisensi, orang lain tidak boleh menyalin atau membagikan kodemu.",
    "LinkedIn: headline tampil di hasil pencarian, Featured memamerkan hasil kerja, Open to Work bisa untuk semua anggota, hanya perekrut, atau hanya kamu.",
    "Bukti sertifikasi Microsoft dibagikan dari profil Microsoft Learn yang publik dan bertanda Online Verifiable. Tingkat associate diperbarui gratis setiap tahun.",
    "Karyawan tetap, kontraktor, umbrella company, dan employer of record berbeda soal siapa yang mempekerjakan dan menggajimu.",
    "Security clearance butuh sponsor dan biasanya masa tinggal di UK 3 sampai 10 tahun. Skilled Worker butuh sponsor; Global Talent tidak butuh tawaran kerja.",
    "Baca syarat lokasi, izin, dan jam di badan iklan, bukan hanya label Remote. Sebut gaji dengan sumber.",
    "Bekerja di UK butuh izin kerja (misalnya Skilled Worker visa) dan pemeriksaan right to work. Bekerja jarak jauh dari Indonesia ditentukan oleh kontrak; pertanyaan hukum dan pajak dibawa ke ahlinya.",
  ],
  sumber: [
    { judul: "gov.uk: status kerja", url: "https://www.gov.uk/employment-status" },
    { judul: "gov.uk: IR35", url: "https://www.gov.uk/guidance/understanding-off-payroll-working-ir35" },
    { judul: "HMRC: pekerja di luar UK (ESM10025)", url: "https://www.gov.uk/hmrc-internal-manuals/employment-status-manual/esm10025" },
    { judul: "gov.uk: umbrella company", url: "https://www.gov.uk/guidance/working-through-an-umbrella-company" },
    { judul: "Deel: employer of record", url: "https://www.deel.com/glossary/employer-of-record/" },
    { judul: "gov.uk: tingkat clearance", url: "https://www.gov.uk/government/publications/united-kingdom-security-vetting-clearance-levels/national-security-vetting-clearance-levels" },
    { judul: "gov.uk: HMG Personnel Security Controls", url: "https://www.gov.uk/government/publications/hmg-personnel-security-controls/hmg-personnel-security-controls-html" },
    { judul: "gov.uk: Skilled Worker visa", url: "https://www.gov.uk/skilled-worker-visa" },
    { judul: "gov.uk: Global Talent visa", url: "https://www.gov.uk/global-talent-digital-technology" },
    { judul: "gov.uk: perubahan jam", url: "https://www.gov.uk/when-do-the-clocks-change" },
    { judul: "IT Jobs Watch: Data Engineer", url: "https://www.itjobswatch.co.uk/jobs/uk/data%20engineer.do" },
  ],
  drills,
};
