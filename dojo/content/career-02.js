// Bagian 8, bab 2: CV, LinkedIn, dan GitHub untuk data engineer (tiket R02, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta dicek dengan WebFetch ke situs resmi (Context7 tidak dipakai, kuota habis; disetujui pemilik kursus 27 Nov 2026):
// nationalcareers.service.gov.uk, gov.uk, linkedin.com/help, docs.github.com, learn.microsoft.com.
// Catatan sumber: docs/riset/2026-11-27-sumber-career-02.md. Angka TokoKita dihitung dengan tools/query.mjs dan Pyodide.
import { drills } from "./soal/career-02.js";

export default {
  id: "career-02",
  part: "career",
  title: "CV, LinkedIn, dan GitHub untuk data engineer",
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
      title: "Tiga tempat, satu cerita",
      html: `<p>Bab ini membahas tiga tempat yang bisa dibuka <b>perekrut</b> (<i>recruiter</i>, orang yang menyaring kandidat) saat kamu melamar kerja sebagai data engineer: <b>CV</b>, profil LinkedIn, dan profil GitHub. Ketiganya harus menceritakan hal yang sama: siapa kamu, apa yang sudah kamu bangun, dan bukti bahwa hasilnya benar.</p>
<ul><li><b>CV</b> (<i>curriculum vitae</i>) adalah dokumen ringkas yang kamu kirim untuk satu lowongan.</li>
<li><b>LinkedIn</b> adalah jejaring profesional daring. Profilmu bisa ditemukan perekrut walaupun kamu belum melamar.</li>
<li><b>GitHub</b> menyimpan bukti kerjamu: repo Capstone A (gudang data TokoKita) dan Capstone B (proyek portofolio dari bab sebelumnya).</li></ul>
<p>Bab ini menulis semuanya dalam bahasa Inggris, karena sasarannya perusahaan UK. Aturan di bab ini dibagi dua jenis, dan selalu ditandai:</p>
<ul><li><b>Fakta</b>: diambil dari halaman resmi (pemerintah UK, LinkedIn, GitHub, Microsoft). Alamat halamannya ada di catatan sumber bab ini.</li>
<li><b>Saran</b>: pendapat penulis kursus. Saran boleh kamu tolak kalau iklan lowongan meminta hal lain.</li></ul>
<p>Bab ini tidak memuat angka gaji, jumlah lowongan, atau kebiasaan "perusahaan UK pada umumnya", karena tidak ada sumber resmi yang bisa dikutip untuk itu.</p>`,
      examples: [],
    },
    {
      title: "CV gaya UK menurut National Careers Service",
      html: `<p>National Careers Service adalah layanan karier resmi pemerintah UK (situs <code>nationalcareers.service.gov.uk</code>). Halaman panduan bagian CV-nya menulis hal berikut.</p>
<p><b>Bagian yang dimuat</b> (fakta): kontak, perkenalan, riwayat pendidikan, riwayat kerja, dan referensi. Kalau kamu baru mulai berkarier atau pengalaman kerjamu sedikit, pendidikan boleh diletakkan langsung setelah perkenalan. Kalau pengalaman kerjamu banyak, riwayat kerja boleh didahulukan.</p>
<ul><li><b>Kontak</b>: nama, nomor telepon, email, dan tautan ke profil jejaring kerjamu (misalnya LinkedIn).</li>
<li><b>Yang tidak dicantumkan</b>: umur, tanggal lahir, status pernikahan, dan kewarganegaraan. Halaman itu tidak membahas foto; ikuti permintaan iklan lowongan kalau ada.</li>
<li><b>Perkenalan</b> (<i>personal statement</i>): beberapa baris pendek tentang siapa kamu dan apa yang ingin kamu kerjakan.</li>
<li><b>Riwayat kerja</b>: pengalaman terbaru ditulis paling atas. Untuk setiap pekerjaan: nama pemberi kerja, jabatan, tanggal, dan apa yang kamu kerjakan, biasanya 2 sampai 3 baris.</li>
<li><b>Referensi</b>: halaman itu menyuruh memuat bagian referensi hanya kalau ada orang yang sudah setuju menjadi referensimu (misalnya atasan, guru, atau tokoh masyarakat yang mengenalmu). Jangan menulis kontak orang itu di CV; cukup tulis bahwa referensi tersedia kalau diminta (<i>references available on request</i>).</li>
<li><b>Huruf</b>: jenis huruf yang jelas seperti Arial, Times New Roman, atau Calibri, ukuran 11 atau lebih. Pakai judul bagian dan butir.</li>
<li><b>Sesuaikan untuk setiap lowongan</b>: baca deskripsi dan syarat wajib di iklan, lalu tonjolkan keahlian yang diminta. Untuk lamaran kerja pertama, keahlian dari proyek boleh menjadi isi utama.</li></ul>
<p>Halaman itu <b>tidak</b> menyebut jumlah halaman CV. Saran penulis: tulis seringkas mungkin, dan buang semua baris yang tidak berhubungan dengan lowongan.</p>
<p>Saran penulis untuk pelamar kerja jarak jauh dari Indonesia: di bagian kontak, tulis kota dan negara tempatmu tinggal serta zona waktumu (misalnya WIB). Ini bukan kewarganegaraan, tetapi informasi yang dibutuhkan tim untuk mengatur jam rapat.</p>
<p>Contoh susunan di bawah memakai bahasa Inggris dan proyek kursus ini. Ganti isinya dengan datamu sendiri.</p>`,
      examples: [
        { lang: "file", filename: "cv-outline.md", code: `NAMA KAMU
Jakarta, Indonesia (WIB) | +62 812 0000 0000 | nama@example.com
linkedin.com/in/nama-kamu | github.com/nama-kamu

PROFILE
Data engineer focused on SQL, Python and Microsoft Fabric. I build tested,
documented pipelines and data warehouses, and I am looking for a remote
data engineering role with a UK team.

SKILLS
SQL (PostgreSQL, T-SQL) | Python (pandas, pytest) | Git, GitHub Actions
Docker | Airflow | dbt | Microsoft Fabric (Lakehouse, Warehouse)

PROJECTS
TokoKita data warehouse (PostgreSQL)              github.com/nama-kamu/tokokita-dw
- (poin pencapaian 1)
- (poin pencapaian 2)

EXPERIENCE
(jabatan) - (pemberi kerja), (bulan tahun) - present
- (poin pencapaian)

EDUCATION
(gelar), (kampus), (tahun)

CERTIFICATIONS
Microsoft Certified: Fabric Data Engineer Associate (DP-700) - (tautan berbagi Microsoft Learn)

References available on request.`, note: "Kerangka isi saja; tata letak akhirnya kamu buat di pengolah kata. Tidak ada umur, tanggal lahir, status pernikahan, atau kewarganegaraan. Tulis sertifikasi hanya kalau sudah lulus." },
      ],
    },
    {
      title: "Poin pencapaian: aksi + alat + hasil terukur",
      html: `<p>Setiap butir di bagian proyek dan pengalaman adalah <b>poin pencapaian</b>. Rumus yang dipakai bab ini (saran penulis):</p>
<p><b>kata kerja aksi</b> (apa yang kamu lakukan) + <b>alat</b> (dengan apa) + <b>hasil terukur</b> (angka yang bisa diperiksa orang lain).</p>
<ul><li>Lemah: <i>Responsible for data warehouse.</i> Tidak ada aksi, alat, atau hasil.</li>
<li>Kuat: <i>Built a PostgreSQL star schema (3 dimensions, 2 fact tables) for 28,495 order lines from 12,007 orders.</i></li></ul>
<p>Kata kerja aksi ditulis dalam bentuk lampau untuk pekerjaan yang sudah selesai: <i>built, automated, reduced, reconciled, documented</i>.</p>
<p>Angka di poin pencapaian harus kamu <b>hitung sendiri</b> dari data proyek, bukan dikira-kira. Pewawancara bisa bertanya "bagaimana kamu tahu angka itu benar?", dan kamu harus bisa menunjukkan query atau kodenya. Contoh di bawah menghitung angka Capstone A dari berkas CSV TokoKita, lalu menyusun dua poin pencapaian dengan f-string.</p>
<p>Angka yang dipakai: 12.007 pesanan, 28.495 baris pesanan, nilai bersih Rp 5.782.717.000, dan 22 bulan laporan keuangan. Selisih laporan keuangan dikurangi nilai bersih pesanan adalah −Rp 213.285.700. Di Capstone A, selisih ini dipecah habis menjadi ongkos kirim (+Rp 141.943.000), pesanan batal (−Rp 353.685.100), dan pesanan belum dibayar (−Rp 1.543.600), dengan sisa yang belum terjelaskan 0. Ketiga angka itu memang berjumlah −Rp 213.285.700.</p>
<p>Kesalahan umum: menulis angka yang tidak bisa dibuktikan, seperti <i>improved performance by 80%</i> tanpa tahu 80% dari apa. Lebih baik angka kecil yang benar daripada angka besar yang tidak bisa kamu jelaskan.</p>`,
      examples: [
        { lang: "py", code: `import pandas as pd

pesanan = pd.read_csv("/data/app/orders.csv")
baris = pd.read_csv("/data/app/order_items.csv")
keuangan = pd.read_csv("/data/raw/finance_monthly.csv")

bersih = int((baris["qty"] * baris["unit_price"] - baris["discount"]).sum())
selisih = int(keuangan["gross_sales"].sum()) - bersih
print(len(pesanan), len(baris), len(keuangan), bersih, selisih)

print(f"- Built a PostgreSQL star schema (3 dimensions, 2 fact tables) for {len(baris):,} order lines from {len(pesanan):,} orders.")
print(f"- Reconciled {len(keuangan)} months of revenue with finance reports and explained the full Rp {abs(selisih):,} gap.")`, note: "Baris pertama mencetak 12007 28495 22 5782717000 -213285700, sama dengan hasil query <code>count(*)</code> dan <code>sum(qty * unit_price - discount)</code> di SQL. <code>:,</code> di f-string memberi pemisah ribuan berupa koma, sesuai penulisan angka dalam bahasa Inggris." },
      ],
    },
    {
      title: "Bekerja untuk perusahaan UK dari Indonesia",
      html: `<p>Ada dua keadaan yang berbeda. Bagian ini hanya memuat apa yang tertulis di halaman resmi pemerintah UK (gov.uk). Ini <b>bukan nasihat hukum atau pajak</b>.</p>
<p><b>1. Pindah dan bekerja di UK.</b> Halaman gov.uk "Check if you need a UK visa" menulis bahwa kamu mungkin perlu visa untuk datang ke UK untuk berkunjung, belajar, atau bekerja. Contoh visa kerja: <i>Skilled Worker visa</i>. Menurut gov.uk, visa ini membolehkanmu datang atau tinggal di UK untuk melakukan pekerjaan yang memenuhi syarat dengan pemberi kerja yang disetujui Home Office (kementerian dalam negeri UK), dan kamu butuh <i>certificate of sponsorship</i> (surat sponsor) dari pemberi kerja itu. Pemberi kerja di UK juga wajib memeriksa <b><i>right to work</i></b> (izin sah bekerja di UK) seorang pelamar sebelum mempekerjakannya.</p>
<p><b>2. Tetap tinggal di Indonesia dan bekerja jarak jauh.</b> Halaman gov.uk yang dikutip di atas membahas orang yang bekerja <b>di</b> UK; halaman-halaman itu tidak membahas orang yang bekerja dari luar UK. Bentuk hubunganmu dengan perusahaan ditentukan oleh kontrak. Dua istilah yang mungkin kamu temui di iklan:</p>
<ul><li><i>Employee</i> (karyawan): bekerja untuk pemberi kerja dengan hak dan kewajiban karyawan.</li>
<li><i>Contractor</i> atau <i>self-employed</i> (bekerja lepas): menurut halaman gov.uk tentang status kerja, orang yang bekerja lepas menjalankan usahanya sendiri dan bertanggung jawab atas untung ruginya. Tanda-tandanya antara lain mengirim tagihan (<i>invoice</i>) untuk pekerjaan yang sudah selesai, membayar pajak sendiri, dan tidak mendapat cuti berbayar.</li></ul>
<p>Definisi itu adalah definisi hukum UK. Untuk keadaanmu sendiri: tanyakan pajak ke Direktorat Jenderal Pajak atau konsultan pajak, dan baca kontrak bersama ahli hukum sebelum menandatanganinya.</p>
<p>Saran penulis: kalau iklan lowongan menulis syarat seperti <i>must have the right to work in the UK</i>, tanyakan ke perekrut apakah posisi itu bisa dikerjakan dari Indonesia, sebelum melamar. Jangan pernah mengaku punya right to work kalau tidak punya.</p>`,
      examples: [],
    },
    {
      title: "LinkedIn: headline, Featured, dan Open to Work",
      html: `<p>Tiga bagian profil LinkedIn yang paling berguna untuk mencari kerja, menurut halaman bantuan resmi LinkedIn:</p>
<ul><li><b>Headline</b>: teks di bawah namamu di bagian atas profil. Menurut LinkedIn, headline tampil di hasil pencarian, biasanya dibuat otomatis dari jabatan terbarumu, dan boleh berbeda dari jabatan itu. Ubah lewat ikon Me → kartu profil → ikon Edit di bagian perkenalan → kolom Headline → Save.</li>
<li><b>Featured</b>: bagian untuk memamerkan contoh hasil kerja kepada orang yang membuka profilmu. Isinya boleh unggahan LinkedIn, artikel, tautan ke situs luar, atau media (gambar, dokumen, presentasi, video). Tambahkan lewat Add profile section → Recommended → Add Featured.</li>
<li><b>Open to Work</b>: tanda bahwa kamu sedang mencari kerja. Kamu bisa mengisi jabatan yang dicari, jenis lokasi kerja, lokasi, tanggal mulai, dan jenis pekerjaan. Ada tiga pilihan siapa yang melihat: <i>All LinkedIn Members</i> (semua anggota, termasuk orang di kantormu sekarang, dan fotomu diberi bingkai #OpenToWork), <i>Recruiters only</i> (hanya orang yang memakai layanan LinkedIn Recruiter), atau <i>Visible only to you</i> (hanya kamu; preferensimu dipakai LinkedIn untuk menyesuaikan rekomendasi lowongan, perekrut tidak melihatnya). LinkedIn menulis bahwa mereka mengambil langkah untuk mencegah pengguna LinkedIn Recruiter di kantormu sekarang melihat minat kariermu, tetapi tidak bisa menjamin kerahasiaannya sepenuhnya.</li></ul>
<p>Saran penulis untuk isinya:</p>
<ul><li>Headline: peran + alat utama + bukti, misalnya <i>Data Engineer | SQL, Python, Microsoft Fabric | DP-700</i>. Tulis DP-700 hanya setelah lulus.</li>
<li>Featured: tautan ke repo Capstone A dan Capstone B di GitHub, ditambah tautan berbagi sertifikasi dari Microsoft Learn.</li>
<li>Angka dan kalimat di LinkedIn sama dengan CV, supaya ceritamu tidak berbeda di dua tempat.</li></ul>`,
      examples: [],
    },
    {
      title: "Profil GitHub: profile README dan repo yang di-pin",
      html: `<p><b>Profile README</b> adalah teks yang tampil di bagian atas halaman profil GitHub-mu. Menurut dokumentasi GitHub, isinya tampil kalau keempat syarat ini terpenuhi:</p>
<ol><li>Nama repo sama persis dengan nama akun GitHub-mu.</li>
<li>Repo itu publik.</li>
<li>Ada berkas <code>README.md</code> di folder utama repo.</li>
<li>Berkas itu tidak kosong.</li></ol>
<p>Cara membuatnya: tombol + di kanan atas → New repository → nama repo sama dengan nama akunmu → Public → aktifkan Add README → Create repository. GitHub mengisi README itu dengan templat sebagai bahan awal.</p>
<p><b>Pin</b> (menyematkan) membuat repo tampil di bagian Pinned di profilmu. Menurut dokumentasi GitHub, kamu bisa memilih sampai enam repo dan gist (potongan kode yang disimpan di GitHub) sekaligus, lewat Customize your pins → Save pins.</p>
<p>Saran penulis: profile README cukup tiga sampai lima baris (peran yang kamu cari, alat utama, tautan ke proyek terbaik). Pin Capstone A dan Capstone B lebih dulu, lalu repo lain yang README-nya sudah lengkap. Repo latihan yang belum selesai jangan di-pin.</p>`,
      examples: [
        { lang: "file", filename: "README.md (repo nama-kamu/nama-kamu)", code: `# Hi, I'm Nama Kamu

Data engineer based in Jakarta, Indonesia (WIB), looking for a remote role with a UK team.

- Tools: SQL (PostgreSQL, T-SQL), Python, dbt, Airflow, Microsoft Fabric
- Featured project: [TokoKita data warehouse](https://github.com/nama-kamu/tokokita-dw)
  - star schema, 10 automated data-quality tests, revenue reconciled with finance
- LinkedIn: [linkedin.com/in/nama-kamu](https://www.linkedin.com/in/nama-kamu)`, note: "Contoh profile README. Ganti nama-kamu dengan nama akun GitHub-mu. Angka 10 adalah jumlah uji kualitas di Capstone A." },
      ],
    },
    {
      title: "README proyek: masalah, arsitektur, cara menjalankan, hasil",
      html: `<p>Menurut dokumentasi GitHub, README biasanya menjelaskan apa yang dikerjakan proyek, kenapa berguna, cara memulai, tempat mencari bantuan, dan siapa yang mengurusnya. GitHub mencari README di folder <code>.github</code>, lalu folder utama, lalu folder <code>docs</code>, dan otomatis membuat daftar isi dari judul-judul bagian di berkas Markdown (format teks berakhiran <code>.md</code>, tempat baris berawalan <code>#</code> menjadi judul dan <code>##</code> menjadi subjudul).</p>
<p>Untuk proyek portofolio data, saran penulis: empat bagian wajib, dengan judul bahasa Inggris:</p>
<ol><li><b>Problem</b>: masalah bisnis yang diselesaikan, dua atau tiga kalimat.</li>
<li><b>Architecture</b>: diagram alur data (misalnya <code>raw → staging → dw → mart</code>) dan alat yang dipakai di setiap langkah.</li>
<li><b>How to run</b>: perintah yang bisa disalin, dari <code>git clone</code> sampai hasil pertama.</li>
<li><b>Results</b>: angka hasil dan bukti, misalnya hasil uji kualitas dan rekonsiliasi.</li></ol>
<p>Sebelum repo dibagikan, kamu bisa memeriksa drafnya dengan Python: apakah keempat judul ada, dan apakah tidak ada baris yang berisi kata sandi.</p>`,
      examples: [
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
        print("baris", nomor, "mungkin berisi rahasia")`, note: "Hasilnya: tiga judul ada, <code>## Results</code> tidak ada, dan baris 8 berisi kata sandi. Judul dibandingkan setelah diubah ke huruf kecil, supaya <code>## How To Run</code> tetap terhitung. Pemeriksaan kata \"password\" hanya penyaring kasar; ia tidak menemukan semua bentuk rahasia." },
      ],
    },
    {
      title: "Jangan commit rahasia, dan beri lisensi",
      html: `<p>Repo portofolio itu publik, jadi siapa pun bisa membaca isinya dan seluruh riwayatnya. Di bab Git kamu sudah memakai <code>.gitignore</code> untuk <code>.env</code> dan folder data. Dua fakta tambahan dari dokumentasi GitHub:</p>
<ul><li><b>Push protection</b> (perlindungan saat push) memblokir push yang berisi rahasia sebelum rahasia itu masuk ke repo. Untuk akun pribadi, fitur ini aktif secara bawaan dan menghentikan push rahasia ke repo publik. Menurut halaman itu, perlindungan ini hanya berlaku untuk jenis rahasia yang didukungnya, jadi tetap periksa sendiri.</li>
<li>Kalau rahasia terlanjur di-commit, langkah pertama adalah <b>mencabut atau mengganti</b> rahasia itu. Menulis ulang riwayat saja tidak cukup, karena salinan repo dan fork (salinan repo milik akun lain) orang lain masih menyimpan commit lama.</li></ul>
<p><b>Lisensi</b> menyatakan apa yang boleh dilakukan orang lain terhadap kodemu. Menurut dokumentasi GitHub, tanpa lisensi berlaku hukum hak cipta bawaan: kamu memegang semua hak atas kodemu, dan orang lain tidak boleh menyalin, membagikan, atau membuat karya turunan darinya. Berkas lisensi diletakkan di folder utama repo, dengan nama seperti <code>LICENSE.txt</code> atau <code>LICENSE.md</code>. GitHub membuat situs <code>choosealicense.com</code> untuk membantu memilih lisensi. GitHub juga menulis bahwa mereka bukan pengacara, jadi untuk pertanyaan hukum tanyakan ke ahlinya.</p>
<p>Saran penulis: untuk repo portofolio yang boleh dibaca dan dicoba orang, pilih lisensi dari choosealicense.com saat membuat repo, dan baca dulu ringkasan setiap lisensi di situs itu.</p>`,
      examples: [
        { lang: "shell", code: `cd $HOME\\tokokita-dw
git ls-files
git remote -v
git log --oneline -5`, note: "git ls-files menampilkan semua berkas yang dicatat Git. Pastikan README.md dan berkas lisensi ada di daftar, sedangkan .env dan folder data tidak ada. git remote -v memastikan repo terhubung ke GitHub, dan git log --oneline -5 menampilkan lima commit terakhir: perekrut yang membuka repomu melihat pesan commit ini." },
      ],
    },
    {
      title: "Menampilkan sertifikasi DP-700 dari Microsoft Learn",
      html: `<p>Lulus ujian DP-700 memberi sertifikasi <b>Microsoft Certified: Fabric Data Engineer Associate</b>. Bukti resminya disebut <b>kredensial</b>, dan disimpan di profil Microsoft Learn-mu. Menurut halaman Microsoft Learn tentang berbagi kredensial:</p>
<ul><li><b>Cara berbagi</b>: ikon profil → Profile → Credentials → tab Certifications → View certification details → Share. Microsoft menyarankan membagikannya di profil LinkedIn, unggahan media sosial terkait karier, atau tautan di tanda tangan email.</li>
<li><b>Supaya bisa diverifikasi</b>, profil Learn-mu harus dalam mode publik. Mode Private menyembunyikan nama dan pencapaianmu, sehingga orang lain tidak bisa membuka profilmu walaupun kamu membagikan tautannya.</li>
<li>Kredensial yang sudah diverifikasi diberi tanda <b>Online Verifiable</b>.</li>
<li><b>Ujian bukan kredensial.</b> Ujian yang sudah lulus tidak bisa dibagikan seperti sertifikasi, tetapi tampil di <i>transcript</i> (daftar semua kredensial dan ujianmu). Transcript bisa dibagikan lewat Share link atau disimpan sebagai PDF.</li>
<li><b>Masa berlaku</b>: sertifikasi tingkat associate diperbarui setiap tahun secara gratis dengan lulus asesmen daring sebelum masa berlakunya habis. Asesmennya bisa diambil kapan saja selama jendela kelayakan enam bulan, dan jika lulus masa berlaku diperpanjang satu tahun.</li></ul>
<p>Saran penulis: tempel tautan berbagi itu di bagian sertifikasi CV dan di bagian Featured LinkedIn, lalu buka tautannya di jendela browser penyamaran (tanpa login) untuk memastikan orang lain benar-benar bisa melihatnya.</p>`,
      examples: [],
    },
  ],
  tsql: [],
  summary: [
    "CV, LinkedIn, dan GitHub menceritakan hal yang sama dengan angka yang sama. Fakta diambil dari halaman resmi; saran ditandai sebagai saran.",
    "Panduan National Careers Service: kontak, perkenalan, pendidikan, riwayat kerja, referensi. Jangan cantumkan umur, tanggal lahir, status pernikahan, atau kewarganegaraan. Pengalaman terbaru di atas, 2–3 baris per pekerjaan.",
    "Poin pencapaian = kata kerja aksi + alat + hasil terukur, dengan angka yang kamu hitung sendiri dari data proyek.",
    "Bekerja di UK butuh izin kerja (misalnya Skilled Worker visa) dan pemeriksaan right to work. Bekerja jarak jauh dari Indonesia ditentukan oleh kontrak; pertanyaan hukum dan pajak dibawa ke ahlinya.",
    "LinkedIn: headline tampil di hasil pencarian, Featured memamerkan hasil kerja, Open to Work punya pilihan semua anggota atau hanya perekrut.",
    "GitHub: profile README di repo publik bernama sama dengan akunmu, pin sampai enam repo dan gist, README berisi Problem, Architecture, How to run, Results.",
    "Rahasia yang terlanjur di-commit harus dicabut atau diganti. Tanpa lisensi, orang lain tidak boleh menyalin atau membagikan kodemu.",
    "Kredensial DP-700 dibagikan dari profil Microsoft Learn yang publik, bertanda Online Verifiable, dan diperbarui gratis setiap tahun.",
  ],
  drills,
};
