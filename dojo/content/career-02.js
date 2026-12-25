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
  title: "CV, LinkedIn, dan GitHub untuk data engineer",
  topik: "CV, poin pencapaian, README proyek, profil GitHub, LinkedIn, kredensial DP-700, izin kerja",
  lead: "Kamu menemukan lowongan data engineer jarak jauh di perusahaan UK. Di bab ini kamu menyiapkan lamarannya dari awal sampai terkirim: CV, bukti di GitHub, profil LinkedIn, dan jawaban jujur soal izin kerja.",
  minutes: 60,
  goals: [
    "Menyusun CV berbahasa Inggris mengikuti panduan resmi National Careers Service (UK): bagian yang dimuat dan data pribadi yang tidak dicantumkan.",
    "Menulis poin pencapaian dengan rumus aksi + alat + hasil terukur, dengan angka yang dihitung sendiri dari data proyek.",
    "Membedakan, berdasarkan halaman gov.uk, bekerja di UK sebagai karyawan (butuh izin kerja) dan bekerja jarak jauh dari luar UK, tanpa menebak aturan hukum atau pajak.",
    "Mengatur headline, bagian Featured, dan Open to Work di LinkedIn.",
    "Menyiapkan profil GitHub: profile README, repo yang di-pin, README proyek yang lengkap, tanpa rahasia, dan dengan lisensi.",
    "Membagikan sertifikasi DP-700 dari profil Microsoft Learn supaya bisa diverifikasi orang lain.",
  ],
  terms: [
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
<p><i>Someone who checks their numbers</i> berarti mereka mencari orang yang bisa membuktikan angkanya benar. <i>A link to something you have built</i> berarti cerita saja tidak cukup, harus ada yang bisa dibuka. Kalimat tentang <i>right to work</i> (izin bekerja) dibahas di bagian terakhir, sebelum lamaran dikirim.</p>
<p>Orang yang menyaring lamaran disebut <b>perekrut</b> (<i>recruiter</i>). Ada tiga tempat yang bisa ia buka, dan ketiganya harus menceritakan hal yang sama:</p>
<div class="tw"><table class="t"><tr><th>Tempat</th><th>Apa itu</th><th>Isi punya Sari</th></tr>
<tr><td><b>CV</b></td><td><i>Curriculum vitae</i>: dokumen ringkas yang dikirim untuk satu lowongan</td><td>Siapa dia dan apa yang sudah dikerjakan</td></tr>
<tr><td>LinkedIn</td><td>Jejaring profesional daring. Profilnya bisa ditemukan perekrut walaupun kamu belum melamar</td><td>Cerita yang sama, ditambah sertifikasi</td></tr>
<tr><td>GitHub</td><td>Tempat repo-mu</td><td>Bukti: gudang data TokoKita (Capstone A) dan proyek portofolio (Capstone B)</td></tr></table></div>
<p>CV dan profilnya ditulis dalam bahasa Inggris, karena sasarannya perusahaan UK. Nasihat di bab ini ada dua jenis:</p>
<ul><li><b>Fakta</b>: diambil dari halaman resmi (pemerintah UK, LinkedIn, GitHub, Microsoft), diperiksa 27 November 2026.</li>
<li><b>Saran</b>: pendapat penulis kursus. Boleh kamu tolak kalau iklan lowongan meminta hal lain.</li></ul>
<p>Angka gaji, jumlah lowongan, dan kebiasaan "perusahaan UK pada umumnya" tidak ditulis, karena tidak ada sumber resmi yang bisa dikutip.</p>`,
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
Microsoft Certified: Fabric Data Engineer Associate (DP-700) - (tautan berbagi Microsoft Learn)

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
        { tabel: SELISIH, judul: "Selisih laporan keuangan dikurangi nilai pesanan", sorot: [4], catatan: "Angka negatif berarti uang itu dihitung di pesanan, tetapi tidak ada di laporan keuangan. Baris 4 adalah jumlah baris 1 sampai 3, dan sama dengan 5.569.431.300 dikurangi 5.782.717.000." },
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
<p>Saran penulis untuk proyek data, empat bagian dengan judul bahasa Inggris: <b>Problem</b> (masalah bisnisnya, dua atau tiga kalimat), <b>Architecture</b> (alur data dan alatnya), <b>How to run</b> (perintah dari <code>git clone</code> sampai hasil pertama), dan <b>Results</b> (angka hasil dan buktinya). Draf Sari bisa diperiksa dengan kode:</p>`,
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
<p><b>Headline</b> adalah teks di bawah namamu. Ia tampil di hasil pencarian, biasanya dibuat otomatis dari jabatan terbaru, dan boleh diganti: ikon <b>Me</b>, kartu profil, ikon <b>Edit</b> di bagian perkenalan, kolom <b>Headline</b>, <b>Save</b>. Saran penulis: peran + alat utama + bukti, misalnya <i>Data Engineer | SQL, Python, Microsoft Fabric | DP-700</i> (tulis DP-700 hanya setelah lulus).</p>
<p><b>Featured</b> adalah etalase hasil kerja di profil: unggahan, artikel, tautan, atau media. Tambahkan lewat <b>Add profile section</b>, <b>Recommended</b>, <b>Add Featured</b>. Saran penulis: taruh tautan Capstone A, Capstone B, dan sertifikasimu.</p>
<p><b>Open to Work</b> menandai bahwa kamu sedang mencari kerja. Kamu mengisi jabatan, jenis lokasi kerja, lokasi, tanggal mulai, dan jenis pekerjaan, lalu memilih siapa yang melihat:</p>`,
        { judul: "Siapa yang melihat tanda Open to Work?", banding: [
          { nama: "All LinkedIn Members", t: "<p>Semua anggota melihatnya, termasuk orang di kantormu sekarang. Fotomu diberi bingkai #OpenToWork.</p>" },
          { nama: "Recruiters only", t: "<p>Hanya pengguna LinkedIn Recruiter (layanan LinkedIn untuk perekrut). LinkedIn berusaha menyembunyikannya dari mereka yang di kantormu, tetapi menulis bahwa kerahasiaannya tidak bisa dijamin penuh.</p>" },
          { nama: "Visible only to you", t: "<p>Hanya kamu. Perekrut tidak melihatnya. LinkedIn memakai isianmu untuk menyesuaikan saran lowongan.</p>" },
        ] },
        `<h3>Sertifikasi yang bisa diperiksa</h3>
<p>Lulus ujian DP-700 memberi sertifikasi <b>Microsoft Certified: Fabric Data Engineer Associate</b>. Buktinya disebut <b>kredensial</b>, tersimpan di profil Microsoft Learn-mu. Bagikan lewat ikon profil, <b>Profile</b>, <b>Credentials</b>, tab <b>Certifications</b>, <b>View certification details</b>, <b>Share</b>. Microsoft menyarankan LinkedIn, unggahan media sosial tentang karier, atau tanda tangan email.</p>
<ul><li>Profil Learn harus publik. Mode <b>Private</b> menyembunyikan nama dan pencapaian, jadi tautanmu tidak bisa dibuka orang lain.</li>
<li>Kredensial yang sah bertanda <b>Online Verifiable</b>.</li>
<li>Ujian yang lulus bukan kredensial. Ia tampil di <i>transcript</i> (daftar semua kredensial dan ujianmu), yang bisa dibagikan lewat <b>Share link</b> atau disimpan sebagai PDF.</li>
<li>Sertifikasi tingkat associate diperbarui tiap tahun, gratis, dengan lulus asesmen daring, yang dibuka enam bulan sebelum masa berlakunya habis. Kalau lulus, masa berlakunya bertambah satu tahun.</li></ul>
<p>Saran penulis: tempel tautannya di CV dan Featured, lalu buka di jendela penyamaran untuk memastikan orang lain bisa melihatnya. Angka dan kalimat di LinkedIn harus sama dengan CV.</p>`,
      ],
      cek: {
        q: "Sari lulus DP-700 dan ingin buktinya bisa diperiksa perekrut dari tautan di CV. Apa yang ia lakukan?",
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
<li><i>Contractor</i> atau <i>self-employed</i> (bekerja lepas): menurut gov.uk, ia menjalankan usahanya sendiri dan menanggung untung ruginya. Tandanya antara lain mengirim <i>invoice</i> (tagihan) untuk pekerjaan yang selesai, membayar pajak sendiri, dan tidak mendapat cuti berbayar.</li></ul>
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
        q: "Perekrut menjawab: posisinya bisa dari Indonesia, sebagai contractor. Menurut halaman gov.uk tentang status kerja, apa yang patut Sari perhatikan?",
        opsi: [
          { t: "Haknya sama dengan karyawan tetap di UK", kenapa: "Self-employed menjalankan usaha sendiri, dan antara lain tidak mendapat cuti berbayar." },
          { t: "Pajaknya pasti dipotong oleh perusahaan", kenapa: "Salah satu tanda self-employed adalah membayar pajak sendiri. Aturan untuk Sari perlu ditanyakan ke ahlinya." },
          { t: "Kontraknya dibaca bersama ahli hukum dulu", benar: true, kenapa: "Kontrak menentukan bentuk hubungan kerja, dan halaman gov.uk tidak membahas kerja dari luar UK." },
        ],
      },
      latihan: ["career-02-13", "career-02-14"],
    },
  ],
  tsql: [],
  summary: [
    "CV, LinkedIn, dan GitHub menceritakan hal yang sama dengan angka yang sama. Fakta diambil dari halaman resmi; saran ditandai sebagai saran.",
    "Panduan National Careers Service: kontak, perkenalan, pendidikan, riwayat kerja, referensi. Jangan cantumkan umur, tanggal lahir, status pernikahan, atau kewarganegaraan. Pengalaman terbaru di atas, 2–3 baris per pekerjaan.",
    "Poin pencapaian = kata kerja aksi + alat + hasil terukur, dengan angka yang kamu hitung sendiri dari data proyek.",
    "GitHub: profile README di repo publik bernama sama dengan akunmu, pin sampai enam repo dan gist, README berisi Problem, Architecture, How to run, Results.",
    "Rahasia yang terlanjur di-commit harus dicabut atau diganti. Tanpa lisensi, orang lain tidak boleh menyalin atau membagikan kodemu.",
    "LinkedIn: headline tampil di hasil pencarian, Featured memamerkan hasil kerja, Open to Work bisa untuk semua anggota, hanya perekrut, atau hanya kamu.",
    "Kredensial DP-700 dibagikan dari profil Microsoft Learn yang publik, bertanda Online Verifiable, dan diperbarui gratis setiap tahun.",
    "Bekerja di UK butuh izin kerja (misalnya Skilled Worker visa) dan pemeriksaan right to work. Bekerja jarak jauh dari Indonesia ditentukan oleh kontrak; pertanyaan hukum dan pajak dibawa ke ahlinya.",
  ],
  drills,
};
