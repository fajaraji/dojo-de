// Soal bab career-02. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
    {
      id: "career-02-01", kind: "choice",
      prompt: "Mana poin pencapaian CV yang paling kuat menurut rumus aksi + alat + hasil terukur?",
      options: [
        "Responsible for the data warehouse, daily reports, and dashboards for the team.",
        "Hard-working team player with a strong passion for data and modern technology.",
        "Built a PostgreSQL star schema with 10 data-quality tests for 28,495 order lines.",
        "Improved the quality of company data a lot by using many modern data tools.",
      ],
      answer: 2,
      why: "Kalimat yang diawali <i>Built</i> punya kata kerja aksi, alat (PostgreSQL, star schema), dan hasil yang bisa diperiksa (10 uji, 28,495 baris). <i>Responsible for…</i> hanya menyebut tanggung jawab, <i>Hard-working team player…</i> berisi sifat pribadi tanpa bukti, dan <i>Improved data quality a lot…</i> tidak menyebut alat maupun angka.",
      hint: "Cari kalimat yang menjawab: apa yang dikerjakan, dengan apa, dan berapa hasilnya.",
    },
    {
      id: "career-02-02", kind: "choice",
      prompt: "Menurut panduan CV National Careers Service (UK), mana yang <b>tidak</b> perlu dicantumkan di CV?",
      options: [
        "Tautan ke profil jejaring kerja, misalnya LinkedIn",
        "Tanggal lahir dan status pernikahan",
        "Riwayat kerja, dimulai dari yang terbaru",
        "Riwayat pendidikan",
      ],
      answer: 1,
      why: "Panduan itu menulis bahwa umur, tanggal lahir, status pernikahan, dan kewarganegaraan tidak perlu dicantumkan. Tautan profil jejaring kerja justru disebut sebagai bagian dari kontak, dan riwayat kerja serta pendidikan adalah bagian wajib.",
      hint: "Dua dari pilihan itu adalah bagian CV yang disebut panduan; satu lagi bagian dari kontak.",
    },
    {
      id: "career-02-03", kind: "choice",
      prompt: "Akun GitHub-mu bernama <code>sari-de</code>. Kamu membuat repo privat <code>sari-de</code> berisi README.md yang sudah diisi, tetapi tidak muncul di profilmu. Kenapa?",
      options: [
        "README harus bernama PROFILE.md",
        "Repo profile README harus publik",
        "Nama repo harus diawali tanda @",
        "Profile README hanya tersedia untuk akun berbayar",
      ],
      answer: 1,
      why: "Dokumentasi GitHub menyebut empat syarat: nama repo sama dengan nama akun, repo publik, README.md ada di folder utama, dan berkasnya tidak kosong. Repo ini privat, jadi syarat kedua tidak terpenuhi.",
      hint: "Periksa keempat syarat satu per satu.",
    },
    {
      id: "career-02-04", kind: "choice",
      prompt: "Kamu baru sadar commit kemarin di repo portofolio publikmu berisi <code>.env</code> dengan kata sandi database latihan. Menurut dokumentasi GitHub, apa langkah <b>pertama</b>?",
      options: [
        "Hapus .env dengan commit baru, lalu selesai",
        "Jadikan repo privat, lalu selesai",
        "Cabut atau ganti kata sandi itu",
        "Ganti nama repo supaya tautan lamanya mati",
      ],
      answer: 2,
      why: "Rahasia yang sudah terlihat harus dianggap bocor. Dokumentasi GitHub menyebut mencabut atau mengganti rahasia sebagai langkah pertama, karena commit lama masih ada di riwayat dan bisa saja sudah tersalin di clone atau fork orang lain. Setelah itu baru masukkan .env ke .gitignore.",
      hint: "Apa yang membuat rahasia yang sudah terbaca orang lain tidak bisa dipakai lagi?",
    },
    {
      id: "career-02-05", kind: "choice",
      prompt: "Kamu masih bekerja di kantor sekarang dan ingin memasang Open to Work di LinkedIn tanpa bingkai #OpenToWork di foto. Pilihan mana yang sesuai, dan apa batasnya menurut LinkedIn?",
      options: [
        "All LinkedIn Members; statusmu dijamin tersembunyi dari orang di kantormu",
        "Recruiters only; dilihat pengguna LinkedIn Recruiter, rahasianya tidak dijamin penuh",
        "Recruiters only; statusmu dijamin tidak terlihat oleh siapa pun di kantormu",
        "Open to Work tidak bisa dipasang selama kamu masih bekerja",
      ],
      answer: 1,
      why: "Bingkai #OpenToWork hanya dipasang untuk pilihan All LinkedIn Members. Recruiters only membatasi tampilan untuk pengguna LinkedIn Recruiter. LinkedIn berusaha menyembunyikannya dari perekrut di kantormu sekarang, tetapi menulis bahwa kerahasiaan sepenuhnya tidak bisa dijamin.",
      hint: "Dua pilihan membuat perekrut bisa melihat statusmu; salah satunya memasang bingkai di foto.",
    },
    {
      id: "career-02-06", kind: "choice",
      prompt: "Perekrut membuka tautan sertifikasi Microsoft yang kamu tempel di CV, tetapi tidak bisa melihat apa pun. Menurut Microsoft Learn, apa penyebab yang paling mungkin?",
      options: [
        "Sertifikasi Microsoft tidak bisa dibagikan",
        "Profil Microsoft Learn-mu dalam mode Private",
        "Tautan berbagi hanya berlaku 24 jam",
        "Perekrut harus punya sertifikasi yang sama",
      ],
      answer: 1,
      why: "Microsoft Learn menulis bahwa mode Private menyembunyikan nama dan pencapaianmu dan mencegah orang lain membuka profilmu walaupun kamu membagikannya. Supaya kredensial bisa diverifikasi, profil harus publik.",
      hint: "Periksa pengaturan privasi profil.",
    },
    {
      id: "career-02-07", kind: "py",
      prompt: "Hitung dari <code>/data/app/orders.csv</code> jumlah semua pesanan dan jumlah pesanan berstatus <code>cancelled</code>, lalu persentasenya (dibulatkan 1 desimal dengan <code>round</code>). Cetak satu baris poin CV, dan hasilnya harus persis seperti ini: <code>- Flagged 747 cancelled orders (6.2% of 12,007 orders) for the revenue reconciliation.</code> Angkanya harus dihitung dari data, bukan ditulis langsung; jumlah semua pesanan memakai pemisah ribuan koma.",
      start: `import pandas as pd

pesanan = pd.read_csv("/data/app/orders.csv")
total = len(pesanan)
print(total)`,
      solution: `import pandas as pd

pesanan = pd.read_csv("/data/app/orders.csv")
total = len(pesanan)
batal = len(pesanan[pesanan["status"] == "cancelled"])
persen = round(batal / total * 100, 1)
print(f"- Flagged {batal:,} cancelled orders ({persen}% of {total:,} orders) for the revenue reconciliation.")`,
      why: "Ada 747 pesanan cancelled dari 12.007 pesanan, atau 6,2%, sama dengan <code>select count(*) filter (where status = 'cancelled') from app.orders</code>. Angka di CV yang dihitung dari kode bisa kamu tunjukkan saat ditanya pewawancara.",
      hint: "Saring baris dengan <code>pesanan[pesanan[\"status\"] == \"cancelled\"]</code>, lalu pakai <code>:,</code> di f-string untuk pemisah ribuan.",
    },
    {
      id: "career-02-08", kind: "py",
      prompt: "Dua variabel sudah disiapkan: <code>draf</code> berisi draf README, dan <code>wajib</code> berisi daftar judul yang harus ada. Untuk setiap judul di <code>wajib</code>, sesuai urutannya, cetak <code>&lt;judul&gt;: ada</code> atau <code>&lt;judul&gt;: tidak ada</code>. Judul dicocokkan dengan baris draf yang diawali <code>#</code>, setelah spasi di tepi dibuang, <b>tanpa membedakan huruf besar dan kecil</b>. Baris terakhir: <code>lengkap</code> kalau semua ada, atau <code>kurang N</code> (N = jumlah judul yang tidak ada).",
      setup: `draf = """# tokokita-dw
## Problem
TokoKita needs one trusted monthly revenue number.
## architecture
raw -> staging -> dw -> mart
## How To Run
Run the files in sql/ in order.
"""
wajib = ["## Problem", "## Architecture", "## How to run", "## Results"]`,
      start: `judul = [b.strip() for b in draf.splitlines() if b.startswith("#")]
kurang = 0
for w in wajib:
    if w in judul:
        print(w + ": ada")
    else:
        print(w + ": tidak ada")
        kurang = kurang + 1
print("lengkap" if kurang == 0 else f"kurang {kurang}")`,
      solution: `judul = [b.strip().lower() for b in draf.splitlines() if b.startswith("#")]
kurang = 0
for w in wajib:
    if w.lower() in judul:
        print(w + ": ada")
    else:
        print(w + ": tidak ada")
        kurang = kurang + 1
print("lengkap" if kurang == 0 else f"kurang {kurang}")`,
      why: "Kode awal membandingkan huruf persis, sehingga <code>## architecture</code> dan <code>## How To Run</code> dianggap tidak ada. Setelah kedua sisi diubah dengan <code>.lower()</code>, hanya <code>## Results</code> yang kurang, jadi baris terakhir <code>kurang 1</code>.",
      hint: "Ubah judul di draf dan judul wajib ke huruf kecil sebelum dibandingkan.",
    },
    {
      id: "career-02-09", kind: "number",
      prompt: "Kamu ingin menulis poin CV tentang nilai penjualan pesanan yang selesai. Hitung nilai bersih (<code>qty * unit_price - discount</code> di <code>order_items</code>) untuk pesanan berstatus <code>completed</code> di <code>orders</code>. Jawab dalam <b>juta rupiah</b>, dibulatkan 1 desimal.",
      answerPy: `import pandas as pd

pesanan = pd.read_csv("/data/app/orders.csv")
baris = pd.read_csv("/data/app/order_items.csv")
gabung = baris.merge(pesanan[["order_id", "status"]], on="order_id")
selesai = gabung[gabung["status"] == "completed"]
bersih = (selesai["qty"] * selesai["unit_price"] - selesai["discount"]).sum()
print(round(bersih / 1000000, 1))`,
      why: "Nilai bersihnya Rp 5.244.095.600, atau 5.244,1 juta, sama dengan query SQL yang menggabungkan <code>app.order_items</code> dan <code>app.orders</code> lalu menyaring status completed. Di CV bahasa Inggris ditulis misalnya <i>Rp 5,244.1 million</i>.",
      hint: "Gabungkan order_items dengan kolom status dari orders memakai <code>merge</code> pada <code>order_id</code>, saring completed, lalu jumlahkan.",
    },
    {
      id: "career-02-10", kind: "paste",
      prompt: "Masuk ke folder repo portofolio Capstone A-mu di laptop (ganti nama foldernya kalau berbeda), lalu tampilkan alamat remote. Tempel keluarannya.",
      command: `cd $HOME\\tokokita-dw
git remote -v`,
      expect: String.raw`(?=[\s\S]*^origin\s+(https://github\.com/|git@github\.com:)\S+\s+\(fetch\)\s*$)(?=[\s\S]*^origin\s+(https://github\.com/|git@github\.com:)\S+\s+\(push\)\s*$)`,
      sampleOutput: `origin  https://github.com/nama-kamu/tokokita-dw.git (fetch)
origin  https://github.com/nama-kamu/tokokita-dw.git (push)`,
      why: "Dua baris origin dengan alamat github.com menandakan repo lokalmu terhubung ke GitHub, untuk mengambil (fetch) maupun mengirim (push). Alamat inilah yang kamu tulis di CV dan LinkedIn.",
      hint: "Kalau keluarannya kosong, repo belum punya remote. Buat repo kosong di GitHub, lalu jalankan git remote add origin URL seperti di bab Git.",
    },
    {
      id: "career-02-11", kind: "paste",
      prompt: "Masih di folder repo portofolio: tampilkan semua berkas yang dicatat Git. Soal ini lulus kalau <code>README.md</code> dan berkas lisensi (<code>LICENSE</code>, <code>LICENSE.md</code>, atau <code>LICENSE.txt</code>) ada di daftar, dan <code>.env</code> tidak ada. Tempel keluarannya.",
      command: `git ls-files`,
      expect: String.raw`(?<![\s\S])(?![\s\S]*^\.env\s*$)(?=[\s\S]*^LICENSE(\.md|\.txt)?\s*$)[\s\S]*^README\.md\s*$`,
      sampleOutput: `.env.example
.gitignore
LICENSE
README.md
docs/keputusan-desain.md
hasil/hasil_uji.md
hasil/rekonsiliasi.md
sql/01_staging.sql
sql/02_dim_date.sql`,
      why: "Berkas yang muncul di git ls-files ikut terunggah ke GitHub dan bisa dibaca siapa pun. README.md dan lisensi harus ada; .env tidak boleh. .env.example boleh, karena isinya hanya nama pengaturan tanpa nilai rahasia.",
      hint: "Kalau .env muncul, keluarkan dengan git rm --cached .env, tambahkan .env ke .gitignore, commit, dan ganti kata sandinya. Kalau lisensi belum ada, tambahkan dari halaman repo di GitHub.",
    },
    {
      id: "career-02-12", kind: "paste",
      prompt: "Tampilkan lima commit terakhir repo portofolio. Perekrut yang membuka repomu melihat pesan-pesan ini. Tempel keluarannya.",
      command: `git log --oneline -5`,
      expect: String.raw`^[0-9a-f]{7,40} (\([^)]*\) )?[A-Z][^\n]*$`,
      sampleOutput: `9c41e2a (HEAD -> main, origin/main) Add reconciliation results to README
5b7d0f3 Add data-quality tests for fact tables
2e9a6c1 Document every column with COMMENT ON
71f0b8d Load fact_order_line from staging views
0a3c5e9 Add staging views`,
      why: "Setiap baris berisi hash pendek dan judul commit. Judul berbahasa Inggris dalam bentuk perintah, seperti yang diajarkan di bab Git, menunjukkan kebiasaan kerja yang rapi kepada orang yang membaca riwayat repomu.",
      hint: "Kalau muncul fatal: not a git repository, kamu belum berada di folder repo; pindah dulu dengan cd.",
    },
    {
      id: "career-02-13", kind: "explain",
      prompt: "Tulis dua poin pencapaian berbahasa Inggris untuk proyek Capstone A di CV-mu dengan rumus aksi + alat + hasil terukur. Pakai angka dari bab ini atau angka yang kamu hitung sendiri, lalu jelaskan dalam bahasa Indonesia dari mana setiap angka berasal.",
      model: "Contoh jawaban (bukan satu-satunya yang benar): (1) Built a PostgreSQL star schema (3 dimensions, 2 fact tables) for 28,495 order lines from 12,007 orders. (2) Reconciled 22 months of revenue with finance reports and explained the full Rp 213,285,700 gap, with zero unexplained difference. Asal angka: 28.495 dan 12.007 adalah count(*) app.order_items dan app.orders; 22 adalah jumlah bulan di raw.finance_monthly; Rp 213.285.700 adalah total laporan keuangan dikurangi nilai bersih semua baris pesanan, yang di Capstone A dipecah menjadi ongkos kirim, pesanan batal, dan pesanan belum dibayar sampai sisa 0. Setiap poin diawali kata kerja lampau, menyebut alat, dan berisi angka yang bisa saya tunjukkan query-nya.",
      hint: "Mulai dengan kata kerja seperti built, reconciled, automated, atau documented. Setiap angka harus bisa kamu tunjukkan query atau kodenya.",
    },
    {
      id: "career-02-14", kind: "explain", level: "wawancara",
      prompt: "Perekrut dari perusahaan UK bertanya: \"Do you have the right to work in the UK?\" (Artinya: Apakah kamu punya izin bekerja di Inggris?) Kamu tinggal di Indonesia dan tidak punya izin kerja UK. Jelaskan apa yang kamu jawab dan kenapa.",
      model: "Contoh jawaban (bukan satu-satunya yang benar): saya menjawab jujur, misalnya \"No, I don't. I live in Jakarta, Indonesia, and I'm looking for a fully remote role that I can do from here. Is that possible for this position?\" Right to work adalah izin sah untuk bekerja di UK, dan menurut gov.uk pemberi kerja wajib memeriksanya sebelum mempekerjakan seseorang di UK, jadi mengaku punya izin padahal tidak akan ketahuan dan merusak kepercayaan. Pertanyaan balik membantu perekrut memastikan apakah posisinya bisa dikerjakan dari luar UK dan dalam bentuk hubungan kerja apa, misalnya karyawan atau kontraktor. Soal pajak dan isi kontrak, saya tidak menebak; saya tanyakan ke ahlinya sebelum menandatangani.",
      hint: "Bedakan bekerja di UK dan bekerja jarak jauh dari Indonesia. Jujur dulu, lalu tanyakan apakah posisinya bisa dikerjakan dari tempatmu.",
    },
    {
      id: "career-02-15", kind: "explain", level: "wawancara",
      prompt: "Pewawancara membaca CV-mu dan bertanya: \"Your CV says you reconciled 22 months of revenue with finance. How do you know your numbers are correct?\" (Artinya: CV-mu menyebut kamu mencocokkan pendapatan 22 bulan dengan tim keuangan. Dari mana kamu tahu angkamu benar?) Jelaskan apa yang kamu jawab.",
      model: "Contoh jawaban (bukan satu-satunya yang benar): saya tidak hanya membandingkan dua tabel buatan saya sendiri, karena keduanya bisa sama-sama salah. Pertama, saya mencocokkan total nilai bersih di tabel fakta dengan total yang dihitung langsung dari tabel sumber app.order_items, yaitu Rp 5.782.717.000. Kedua, saya menjalankan 10 uji kualitas otomatis, misalnya kunci unik per baris pesanan dan tidak ada kunci dimensi yang kosong; semuanya lulus. Ketiga, selisih dengan laporan keuangan, −Rp 213.285.700, saya pecah per penyebab: ongkos kirim yang dibayar, pesanan batal, dan pesanan belum dibayar, sampai sisa yang belum terjelaskan 0 di setiap bulan. Query dan hasilnya ada di repo GitHub, jadi siapa pun bisa menjalankannya ulang.",
      hint: "Sebutkan pembanding dari sumber, uji otomatis, dan pemecahan selisih per penyebab, beserta angkanya.",
    },
    { id: "career-02-16", kind: "match",
      prompt: "Cocokkan setiap keadaan dengan bentuk hubungan kerjanya.",
      rows: ["Perusahaan klien mengatur pekerjaanmu, penyedia lain jadi pemberi kerja resmi di negaramu", "Agen membayarmu lewat perusahaan perantara di UK", "Kamu mengirim tagihan dan membayar pajakmu sendiri", "Kontrak kerja langsung, dengan cuti berbayar"],
      choices: ["Employer of record", "Umbrella company", "Self-employed", "Karyawan tetap"], answer: [0, 1, 2, 3],
      why: "EOR dan umbrella company sama-sama menjadi pemberi kerja; bedanya EOR dipakai untuk mempekerjakan di negara lain, umbrella company sering dipakai agen di UK.",
      hint: "Perhatikan siapa yang menggaji." },
    { id: "career-02-17", kind: "choice",
      prompt: "Menurut gov.uk, siapa yang biasanya menentukan apakah aturan IR35 berlaku?",
      options: ["Klien yang memakai jasanya", "Pekerja, lewat pernyataan di CV", "Kantor pajak sebelum kontrak dimulai", "Agen perekrutan di setiap kasus"], answer: 0,
      why: "Biasanya klien. Untuk klien usaha kecil di luar sektor pemerintah, perantara si pekerja yang menentukan.",
      hint: "Siapa yang tahu cara kerjanya sehari-hari?" },
    { id: "career-02-18", kind: "yesno",
      prompt: "Sari tinggal dan bekerja sepenuhnya di Indonesia untuk klien UK. Benar atau salah menurut halaman yang dikutip?",
      statements: ["HMRC menulis pajak UK kecil kemungkinan berlaku untuk pekerja non-penduduk yang bekerja di luar UK.", "Halaman itu membebaskannya dari pajak Indonesia.", "Kalau tidak terkena pajak UK, aturan off-payroll tidak berlaku."], answer: [true, false, true],
      why: "Halaman UK hanya berbicara tentang pajak UK. Pajak Indonesia ditanyakan ke DJP atau konsultan.",
      hint: "Pisahkan pajak UK dan pajak Indonesia." },
    { id: "career-02-19", kind: "order",
      prompt: "Susun tingkat ini dari penyaringan paling dasar ke pemeriksaan paling dalam. Satu butir bukan tingkat pemeriksaan.",
      options: ["DV", "BPSS", "CV", "SC"], answer: [1, 3, 0],
      why: "BPSS penyaringan dasar, SC untuk akses SECRET, DV untuk akses TOP SECRET. CV bukan pemeriksaan keamanan.",
      hint: "DV paling dalam." },
    { id: "career-02-20", kind: "choice",
      prompt: "Panduan pemerintah UK menyebut masa tinggal di UK yang dibutuhkan untuk pemeriksaan clearance biasanya ...",
      options: ["3 sampai 10 tahun, tergantung tingkat", "Tepat 1 tahun untuk semua tingkat", "Tidak dibutuhkan sama sekali", "Selalu 20 tahun atau lebih"], answer: 0,
      why: "Panduan itu menulis rentang 3 sampai 10 tahun, dan kurangnya masa tinggal tidak selalu menggugurkan.",
      hint: "Jawabannya rentang." },
    { id: "career-02-21", kind: "multi",
      prompt: "Mana yang benar tentang Skilled Worker visa (diperiksa 28 Desember 2026)?",
      options: ["Butuh certificate of sponsorship", "Bahasa Inggris minimal B2", "Tidak butuh tawaran kerja", "Kode 2133 menyebut data engineers"], answer: [0, 1, 3],
      why: "Tawaran kerja dari pemberi kerja yang disetujui wajib ada. Yang tidak butuh tawaran kerja adalah Global Talent.",
      hint: "Tiga benar." },
    { id: "career-02-22", kind: "choice",
      prompt: "Pukul 10:00 di London pada bulan Juli sama dengan pukul berapa WIB?",
      options: ["14:00", "16:00", "17:00", "18:00"], answer: 1,
      why: "Di musim panas, WIB enam jam lebih dulu daripada London: 10:00 menjadi 16:00.",
      hint: "09:00 London di Juli adalah 15:00 WIB." },
    { id: "career-02-23", kind: "match",
      prompt: "Cocokkan kalimat iklan dengan tindakanmu sebagai pelamar dari Indonesia.",
      rows: ["Remote (UK only)", "Work from anywhere, core hours 10am to 2pm UK time", "Applicants must have the right to work in the UK"],
      choices: ["Lewati", "Hitung jam bersama ke WIB", "Tanyakan dulu, jangan mengaku punya izin"], answer: [0, 1, 2],
      why: "Syarat lokasi menutup lowongan; jam bersama perlu dihitung; izin kerja ditanyakan dengan jujur.",
      hint: "Baca kata only dan must." },
    { id: "career-02-24", kind: "choice",
      prompt: "Apa arti \"median gaji £70.000\" dari 1.466 iklan?",
      options: ["Setengah iklan di bawah, setengah di atasnya", "Gaji rata-rata dari seluruh pekerja UK", "Gaji yang pasti kamu terima saat mulai", "Gaji paling tinggi yang pernah diiklankan"], answer: 0,
      why: "Median adalah nilai tengah dari iklan yang mencantumkan gaji, bukan janji untukmu.",
      hint: "Median = tengah." },
    { id: "career-02-25", kind: "explain", level: "wawancara",
      prompt: "Perekrut UK menulis: <i>What are your salary expectations, and which days and hours can you work?</i> Tulis balasan pendek dalam bahasa Inggris.",
      model: "Thank you. I am based in Jakarta (WIB). I can overlap with UK mornings, from 9am UK time until 1pm in summer. Could you share the salary range for this role and how I would be employed (contractor or EOR)? (Terima kasih. Saya di Jakarta. Saya bisa bekerja bersamaan dengan pagi UK. Bisakah Anda berbagi rentang gajinya dan bentuk hubungan kerjanya?)",
      hint: "Sebut zona waktu, jam yang sanggup, lalu tanyakan rentang dan bentuk kontrak." },
  ];
