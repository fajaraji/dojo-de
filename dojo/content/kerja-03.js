// Bagian kerja di tim data, bab 3: privasi, hukum, dan etika data (tiket D15).
// Pasal dibaca 28 Desember 2026 di legislation.gov.uk dan salinan UU 27/2022 (peraturan.go.id, peraturan.bpk.go.id).
// Halaman ico.org.uk menolak diambil otomatis; lihat docs/riset/2026-12-28-sumber-kerja-03.md.
// Angka data dihitung dengan tools/query.mjs.
import { drills, SIAP_HAPUS } from "./soal/kerja-03.js";

const SEBUTAN_HAPUS = "penghapusan dan penyamaran data pelanggan 579 dari halaman sebelumnya";

const DPIA = `# DPIA (draft): scoring customers for a "buy now, pay later" offer

## 1. What we will do, and why
Use 12 months of order history to score each customer. Purpose: decide who is offered later payment.

## 2. Is it needed, and is it proportionate?
Order totals and payment results are needed. Name, email and phone are not used for scoring.

## 3. Risks to people
- A customer is refused unfairly and cannot find out why.
- Customers in smaller regions have less data and get worse scores.
- The score table leaks.

## 4. Measures
- A person reviews every refusal.
- Compare approval rates by region before launch and every month.
- Access limited to two roles; scores deleted after 12 months.

## 5. Decision
Remaining risk: medium. Data protection lead: ______   Date: ______`;

const BALASAN = `Subject: Your request to delete your data

Hi Teguh,

We have deleted your browsing history and removed your name, email and phone number from your profile.

We have kept your order and payment records, because we must keep them for accounting and tax.
They are used for that purpose only.

Copies in our backups will be overwritten on the normal schedule and will not be used for anything else.

If you disagree, you can complain to us, and to the Information Commissioner's Office.`;

export default {
  id: "kerja-03",
  part: "kerja",
  title: "Privasi, hukum, dan etika data",
  topik: "data pribadi, UK GDPR, UU PDP, dasar hukum, salinan data, hak dihapus, kebocoran 72 jam, DPIA, open data, pengenalan ulang, bias",
  lead: "Seorang pelanggan menulis: \"Tolong hapus data saya.\" Dari satu email itu kamu belajar aturan apa yang berlaku, di mana datanya tersimpan, apa yang boleh dan tidak boleh dihapus, dan kejadian lain yang akan kamu temui di tim data.",
  minutes: 150,
  goals: [
    "Mengenali data pribadi, data kategori khusus, controller, dan processor.",
    "Memilih dasar hukum pemrosesan dan menjelaskan masa simpan serta minimisasi data.",
    "Menangani permintaan salinan data dan permintaan hapus dengan SQL yang bisa dibuktikan.",
    "Menyebut batas waktu pelaporan kebocoran di Inggris dan Indonesia.",
    "Menjelaskan kapan DPIA dibuat, dan apa yang diperiksa sebelum membeli atau menggabungkan data.",
    "Memakai open data sesuai lisensinya dan memeriksa bias pada data.",
  ],
  terms: [
    { term: "UK GDPR", def: "Aturan perlindungan data umum yang berlaku di Inggris Raya, berasal dari GDPR Uni Eropa dan sudah diubah oleh undang-undang Inggris." },
    { term: "Data Protection Act 2018", def: "Undang-undang Inggris yang melengkapi UK GDPR, mengatur juga penegakan hukum dan dinas intelijen. Disingkat DPA 2018." },
    { term: "UU PDP", def: "Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi di Indonesia." },
    { term: "ICO", def: "Information Commissioner's Office, regulator perlindungan data dan keterbukaan informasi di Inggris. Naskah UK GDPR yang sekarang memakai nama Information Commission. Di bab ini dipakai sebutan ICO." },
    { term: "controller", def: "Pihak yang menentukan untuk apa dan bagaimana data pribadi diproses." },
    { term: "processor", def: "Pihak yang memproses data pribadi atas nama controller." },
    { term: "dasar hukum", def: "Alasan yang diakui undang-undang untuk memproses data pribadi. Dalam bahasa Inggris: <i>lawful basis</i>." },
    { term: "subject access request", def: "Permintaan seseorang untuk mengetahui dan mendapat salinan data tentang dirinya. Disingkat SAR." },
    { term: "DPIA", def: "Data protection impact assessment: penilaian tertulis tentang risiko sebuah pemrosesan bagi orang, dibuat sebelum dimulai." },
    { term: "anonimisasi", def: "Mengubah data sampai orangnya tidak bisa lagi dikenali dengan cara yang wajar dipakai." },
    { term: "lisensi", def: "Izin tertulis yang menyebut apa yang boleh dan tidak boleh dilakukan dengan sebuah data atau karya, dan syaratnya." },
    { term: "legal hold", def: "Perintah internal untuk tidak menghapus data tertentu karena ada atau diperkirakan ada perkara hukum." },
    { term: "bias", def: "Kecondongan yang membuat hasil tidak adil atau tidak mewakili, misalnya karena data suatu kelompok jauh lebih sedikit." },
  ],
  introduces: [],
  sections: [
    {
      title: "\"Tolong hapus data saya\": aturan mana yang berlaku?",
      topik: "data pribadi, UK GDPR, UU PDP",
      isi: [
        `<p><b>Catatan penting: bab ini bukan nasihat hukum.</b> Isinya bekal supaya kamu mengenali masalah dan bertanya ke orang yang tepat, biasanya petugas perlindungan data atau penasihat hukum perusahaan. Pasal dibaca pada 28 Desember 2026. Hukum berubah, jadi buka lagi naskahnya sebelum mengambil keputusan.</p>`,
        `<p>Email masuk pada 31 Oktober 2025 dari pelanggan bernomor 579: <i>"Hi, please delete all my data."</i> (Halo, tolong hapus semua data saya.) Inilah yang ia tinggalkan di tabel pelanggan:</p>`,
        { tabel: "select c.customer_id, c.full_name, c.email, c.phone, ci.city_name, c.signup_date from app.customers c join app.cities ci using (city_id) where c.customer_id = 579", judul: "Baris pelanggan 579 (data karangan)" },
        `<p><b>Data pribadi</b> (<i>personal data</i>) menurut UK GDPR adalah informasi apa pun tentang orang yang teridentifikasi atau bisa diidentifikasi, langsung atau tidak langsung. Nama dan email jelas termasuk. Nomor pelanggan juga, selama bisa ditelusuri ke orangnya. UU PDP memakai pengertian yang serupa: data orang yang teridentifikasi atau dapat diidentifikasi, sendiri atau digabung dengan informasi lain.</p>
<p>Kata <b>pemrosesan</b> (<i>processing</i>) mencakup hampir semua tindakan pada data: mengumpulkan, menyimpan, membaca, mengirim, sampai menghapus. Jadi query SELECT milikmu juga pemrosesan.</p>`,
        { judul: "Tiga naskah yang akan sering kamu dengar", banding: [
          { nama: "UK GDPR", t: "Aturan umum di Inggris Raya: prinsip, dasar hukum, hak orang, kewajiban organisasi, denda." },
          { nama: "Data Protection Act 2018", t: "Melengkapi UK GDPR, dan mengatur bagian lain seperti pemrosesan untuk penegakan hukum." },
          { nama: "UU PDP (Nomor 27 Tahun 2022)", t: "Aturan Indonesia. Pasal 74 memberi waktu penyesuaian paling lama dua tahun sejak diundangkan pada 17 Oktober 2022." },
        ] },
        `<p>Jadi kalau ada yang menyebut <b>Data Protection Act 2018</b>, ia biasanya bicara tentang pasangan UK GDPR: misalnya syarat tambahan untuk data tertentu, atau tindak pidana seperti mengenali ulang data yang sudah disamarkan.</p>
<p>Aturan Indonesia masih bergerak. Peraturan pelaksananya, PP Nomor 33 Tahun 2026, mulai berlaku 16 Januari 2027. Menurut ringkasan firma hukum, isinya merinci tenggat, penilaian dampak, petugas pelindungan data, transfer ke luar negeri, dan cara menghitung denda. Lembaga pengawasnya belum terbentuk menurut berita sampai November 2026. Jadi sebelum memakai pasal UU PDP dari bab ini untuk pekerjaan sungguhan, cek juga apa kata PP itu.</p>
<p>Mana yang berlaku untukmu bergantung pada di mana organisasi berada, data siapa yang diproses, dan untuk apa. Bekerja dari Indonesia untuk perusahaan Inggris bisa menyentuh keduanya. Jangan memutuskan sendiri: tanyakan.</p>`,
        `<p>Sebagian data diperlakukan lebih ketat. UK GDPR menyebutnya <b>special category</b> (kategori khusus): asal ras atau etnis, pandangan politik, keyakinan agama atau filsafat, keanggotaan serikat pekerja, data genetik, biometrik untuk mengenali orang, kesehatan, dan kehidupan atau orientasi seksual. Memprosesnya dilarang kecuali ada pengecualian, misalnya persetujuan eksplisit, di samping dasar hukum biasa.</p>
<p>UU PDP membaginya lain. Data <b>spesifik</b> meliputi kesehatan, biometrik, genetika, catatan kejahatan, data anak, dan data keuangan pribadi. Agama di Pasal 4 justru tercantum di data <b>umum</b>. Jadi satu kolom bisa punya perlakuan berbeda di dua negara.</p>`,
      ],
      cek: {
        q: "Tabel berisi nomor pelanggan dan riwayat belanja, tanpa nama. Apakah itu data pribadi?",
        opsi: [
          { t: "Ya, karena nomornya bisa ditelusuri ke orangnya", benar: true, kenapa: "Orang yang bisa diidentifikasi secara tidak langsung tetap dihitung." },
          { t: "Tidak, karena tidak ada nama dan email", kenapa: "Nama bukan syarat. Cukup bisa ditelusuri." },
          { t: "Hanya kalau datanya disimpan di luar negeri", kenapa: "Tempat penyimpanan tidak mengubah apakah orangnya bisa dikenali." },
        ],
      },
      latihan: ["kerja-03-01", "kerja-03-02"],
    },
    {
      title: "Layanan pengirim email minta seluruh daftar pelanggan",
      topik: "controller, processor",
      isi: [
        `<p>Pemasaran mendaftar ke layanan pengirim email dan memintamu mengunggah seluruh tabel pelanggan. Sebelum menjawab, tentukan peran tiap pihak. TokoKita yang memutuskan untuk apa daftar dipakai, jadi TokoKita adalah <b>controller</b>. Layanan email yang bekerja atas perintah TokoKita adalah <b>processor</b>. Di UU PDP istilahnya Pengendali Data Pribadi dan Prosesor Data Pribadi.</p>
<p>Menurut UK GDPR Article 28, hubungan itu harus diikat kontrak tertulis. Isinya antara lain:</p>
<ul><li>processor hanya memproses sesuai perintah tertulis controller;</li>
<li>orang yang memegang data terikat kerahasiaan, dan keamanannya memadai;</li>
<li>processor lain hanya dipakai dengan izin tertulis;</li>
<li>processor membantu menjawab permintaan orang dan menangani kebocoran;</li>
<li>di akhir layanan, data dihapus atau dikembalikan.</li></ul>
<p>UU PDP Pasal 51 juga meminta prosesor bekerja berdasarkan perintah pengendali, dan mendapat persetujuan tertulis sebelum melibatkan prosesor lain. Kalau prosesor bertindak di luar perintah, tanggung jawabnya pindah kepadanya.</p>`,
        `<p>Sebagai data engineer, ada dua hal yang bisa kamu lakukan. Pertama, tanyakan apakah kontrak pemrosesan datanya sudah ada. Kedua, kirim hanya kolom yang dibutuhkan. Untuk mengirim promo, nomor telepon, kota, dan tanggal daftar tidak perlu ikut:</p>`,
        { sql: `select customer_id, email
from app.customers
where customer_id in (47, 242, 579)
order by customer_id;`, note: "Daftar tiga baris sebagai contoh. Kolom yang tidak dikirim tidak bisa bocor di tempat penerima." },
        `<p>Controller dan processor juga diwajibkan menyimpan catatan kegiatan pemrosesan (Article 30): tujuan, jenis data, penerima, transfer, batas hapus, dan keamanan. Organisasi dengan kurang dari 250 karyawan umumnya dikecualikan, kecuali pemrosesannya berisiko, rutin, atau menyangkut data kategori khusus. Pelanggan diproses rutin, jadi jangan berharap pada pengecualian itu.</p>`,
      ],
      cek: {
        q: "Layanan email diam-diam memakai daftar pelanggan TokoKita untuk menawarkan produknya sendiri. Perannya menjadi apa untuk pemakaian itu?",
        opsi: [
          { t: "Controller, karena ia menentukan tujuannya sendiri", benar: true, kenapa: "Article 28 memperlakukan processor yang menentukan tujuan sendiri sebagai controller untuk pemrosesan itu." },
          { t: "Tetap processor, karena datanya dari TokoKita", kenapa: "Peran mengikuti siapa yang menentukan tujuan, bukan asal datanya." },
          { t: "Tidak punya peran apa pun", kenapa: "Ia memproses data pribadi, jadi ada kewajibannya." },
        ],
      },
      latihan: ["kerja-03-03"],
    },
    {
      title: "Pemasaran ingin mengirim promo. Atas dasar apa?",
      topik: "lawful basis, consent, legitimate interests",
      isi: [
        `<p>Sebelum data diproses, controller harus punya <b>dasar hukum</b> (<i>lawful basis</i>). UK GDPR Article 6 yang dibaca hari ini memuat:</p>
<ul><li><b>Persetujuan</b> (<i>consent</i>).</li>
<li><b>Kontrak</b>: perlu untuk menjalankan perjanjian dengan orang itu.</li>
<li><b>Kewajiban hukum</b>.</li>
<li><b>Kepentingan vital</b>: menyelamatkan nyawa.</li>
<li><b>Tugas publik</b>.</li>
<li><b>Recognised legitimate interest</b>: daftar tujuan tertentu, seperti mencegah kejahatan atau menanggapi keadaan darurat. Ditambahkan oleh Data (Use and Access) Act 2025.</li>
<li><b>Legitimate interests</b> (kepentingan yang sah): kepentingan organisasi atau pihak lain, selama tidak dikalahkan oleh hak dan kepentingan orangnya.</li></ul>
<p>UU PDP Pasal 20 punya enam dasar yang mirip, dengan persetujuan yang harus sah secara eksplisit, dan kepentingan sah lainnya yang memperhatikan tujuan, kebutuhan, dan keseimbangan.</p>`,
        `<p><b>Consent</b> di UK GDPR harus diberikan bebas, spesifik, berdasarkan informasi, dan jelas, lewat pernyataan atau tindakan tegas. Kotak yang sudah tercentang bukan tindakan orangnya. Orang boleh menariknya kapan saja, dan menarik harus semudah memberi. Kamu juga harus bisa membuktikan persetujuan itu, jadi simpan kapan, lewat apa, dan teks yang dilihat orang.</p>
<p>Di UU PDP Pasal 40, kalau persetujuan ditarik, pemrosesan dihentikan paling lambat 3 x 24 jam.</p>
<p><b>Legitimate interests</b> biasanya diuji dengan tiga pertanyaan yang ditulis: apa kepentingannya, apakah pemrosesan ini memang perlu, dan apakah kepentingan orangnya tidak mengalahkannya. Article 6 menyebut pemasaran langsung sebagai contoh yang mungkin termasuk. Namun Article 21 memberi orang hak menolak pemasaran langsung kapan saja, tanpa harus memberi alasan, dan sesudah itu datanya tidak boleh dipakai untuk pemasaran. </p>
<p>Email promosi ke perorangan di Inggris punya aturan tambahan: <b>PECR</b>, aturan privasi untuk komunikasi elektronik. Regulation 22 meminta persetujuan lebih dulu, dengan satu kelonggaran yang biasa disebut <i>soft opt-in</i>. Syaratnya tiga: alamatnya didapat saat orang itu membeli atau menawar barangmu, isinya hanya barang serupa milikmu sendiri, dan ia diberi cara mudah untuk menolak sejak awal dan di setiap email. Sesudah ia menolak, promosi berikutnya tidak boleh dikirim.</p>`,
        { lang: "file", filename: "lawful-basis-record.md", code: `Purpose: monthly offers by email
Lawful basis: consent (checkbox, unticked by default)
Evidence: timestamp, form version, wording shown
Withdraw: unsubscribe link in every email, takes effect the same day
Review: every 12 months`, note: "Artinya: tujuan, dasar yang dipilih, bukti persetujuan, cara menarik, dan kapan ditinjau. Catatan pendek seperti ini yang dicari saat ada pertanyaan." },
      ],
      cek: {
        q: "Pelanggan menolak email promosi. Apa yang harus terjadi di pipeline pengiriman?",
        opsi: [
          { t: "Ia dikeluarkan dari daftar promo", benar: true, kenapa: "Hak menolak pemasaran langsung berlaku kapan saja, tanpa timbang-menimbang." },
          { t: "Ia tetap dikirimi sampai memberi alasan", kenapa: "Article 21 tidak meminta alasan untuk pemasaran langsung." },
          { t: "Akunnya dihapus seluruhnya", kenapa: "Menolak promo bukan permintaan hapus. Pesanannya tetap diproses." },
        ],
      },
      latihan: ["kerja-03-04", "kerja-03-18"],
    },
    {
      title: "\"Simpan saja semuanya, siapa tahu berguna\"",
      topik: "data minimisation, storage limitation, retention, legal hold",
      isi: [
        `<p>Di TokoKita, potret pelanggan disimpan setiap bulan dan tidak pernah dibersihkan. Lihat banyaknya salinan untuk satu orang:</p>`,
        { sql: `select count(*) as salinan,
       min(snapshot_date) as paling_lama,
       max(snapshot_date) as terbaru
from raw.customer_snapshot
where customer_id = 579;`, note: "Sepuluh salinan berisi nama dan email untuk satu pelanggan. Setiap salinan adalah satu tempat lagi yang harus dijaga, dicari saat diminta, dan bisa bocor." },
        `<p>UK GDPR Article 5 menetapkan prinsip. Yang paling sering mengenai pekerjaanmu:</p>
<ul><li><b>Sah, adil, dan terbuka</b>.</li>
<li><b>Pembatasan tujuan</b>: dikumpulkan untuk tujuan yang jelas.</li>
<li><b>Data minimisation</b> (minimisasi data): cukup, relevan, dan terbatas pada yang perlu.</li>
<li><b>Akurat</b>.</li>
<li><b>Storage limitation</b> (masa simpan): tidak disimpan dalam bentuk yang mengenali orang lebih lama daripada perlu.</li>
<li><b>Keamanan</b>, dan <b>akuntabilitas</b>: controller harus bisa menunjukkan bahwa prinsip itu dipatuhi.</li></ul>
<p>Kata <b>retention</b> akan sering kamu lihat di pengaturan alat, misalnya <i>retention period</i> (lama disimpan sebelum dibuang).</p>
<p>Minimisasi data berarti bertanya sebelum menambah kolom: untuk apa? Masa simpan ditulis dalam jadwal <b>retention</b> (retensi): jenis data, lama disimpan, alasan, dan cara membuangnya. Undang-undang jarang memberi satu angka untuk semua, jadi angkanya diputuskan bersama bisnis dan hukum, lalu dijalankan otomatis.</p>`,
        { lang: "file", filename: "retention.md", code: `data                      keep                         why                  how it ends
web events                13 months                    compare with last year   delete job, monthly
customer snapshots        12 months                    reporting history        delete job, monthly
orders and payments       as required by tax law       legal obligation         ask finance and legal
support chat exports      90 days                      resolve complaints       delete job, weekly`, note: "Angkanya contoh karangan, bukan aturan. Yang penting setiap baris punya alasan dan ada yang menjalankannya." },
        `<p>Ada satu rem. Kalau ada sengketa atau pemeriksaan, data terkait tidak boleh ikut terhapus oleh jadwal. Perintah menahannya disebut <b>legal hold</b>. UK GDPR Article 17(3) memang mengecualikan data yang perlu untuk mengajukan atau membela klaim hukum dari penghapusan, dan UU PDP Pasal 44 menyebut syarat pemusnahan yang berkaitan dengan proses hukum. Tugas terjadwal yang menghapus data perlu cara mengecualikan baris yang ditahan, dan legal hold harus punya pemilik serta tanggal tinjau supaya tidak berlaku selamanya.</p>`,
      ],
      cek: {
        q: "Jadwal retensi berkata potret lama dihapus, tetapi tim hukum memberi legal hold untuk satu pelanggan. Apa yang dilakukan job penghapus?",
        opsi: [
          { t: "Melewati data yang ditahan, menghapus sisanya", benar: true, kenapa: "Legal hold menahan data yang disebut saja, sementara jadwal tetap berlaku untuk yang lain." },
          { t: "Menghapus semuanya sesuai jadwal", kenapa: "Itu menghilangkan bukti yang harus dijaga." },
          { t: "Berhenti total untuk semua data selamanya", kenapa: "Menahan semuanya melanggar masa simpan untuk data yang tidak terkait." },
        ],
      },
    },
    {
      title: "\"Kirim semua yang kalian tahu tentang saya\"",
      topik: "subject access request, satu bulan",
      isi: [
        `<p>Sebelum meminta dihapus, banyak orang lebih dulu meminta salinan. Itu <b>subject access request</b> (permintaan akses oleh orang yang datanya diproses). Permintaannya boleh datang lewat jalur apa pun, termasuk chat, tanpa formulir dan tanpa menyebut pasal. Di UK GDPR Article 15, orang berhak mendapat konfirmasi, salinan datanya, serta keterangan: tujuan, jenis data, penerima, lama simpan, asal data kalau bukan dari dirinya, dan hak-haknya. Controller cukup melakukan pencarian yang wajar dan sebanding, dan salinan tidak boleh merugikan hak orang lain (misalnya memuat nama pelanggan lain).</p>
<p>Waktunya diatur Article 12A: <b>satu bulan</b> (<i>one month</i>) sejak permintaan diterima, atau sejak identitas yang diminta masuk. Kalau permintaannya rumit atau banyak, bisa ditambah dua bulan, asal orangnya diberi tahu beserta alasannya dalam bulan pertama. Kalau controller wajar membutuhkan keterangan untuk mengetahui data apa yang dimaksud, waktu menunggu jawabannya tidak dihitung. Biasanya gratis.</p>
<p>Di Indonesia batasnya jauh lebih pendek: UU PDP Pasal 32 meminta akses diberikan paling lambat <b>3 x 24 jam</b> sejak permintaan diterima.</p>`,
        `<p>Tugasmu biasanya mengumpulkan datanya. Cari semua kolom yang menunjuk orang, jangan menebak dari ingatan:</p>`,
        { sql: `select table_schema, table_name, column_name
from information_schema.columns
where table_schema in ('app', 'raw')
  and column_name in ('customer_id', 'email', 'full_name', 'phone')
order by table_schema, table_name, column_name;`, note: "Sebelas baris. staff juga punya full_name, tetapi itu nama karyawan, bukan pelanggan ini. Pencarian berdasarkan nama kolom hanya titik awal: kolom catatan bebas, berkas ekspor, log, dan salinan di laptop juga perlu diperiksa." },
        `<p>Kalau database tidak bisa memberi tahu semuanya, daftar di katalog data (lihat <a href="#adv-04">keamanan dan tata kelola</a>) membantu.</p>
<p>Andaikan pelanggan 579 lebih dulu meminta salinan datanya, dan kantormu sudah memastikan bahwa yang berlaku UK GDPR. Balasan pertama yang sopan:</p>`,
        { lang: "file", filename: "reply-sar.md", code: `Hi Teguh, we received your request for a copy of your data on 20 October 2025.
To protect your data, please confirm it from the email address on your account.
We will send your copy within one month of that confirmation.`, note: "Artinya: permintaan salinan diterima, mohon konfirmasi dari email akun, salinan dikirim dalam satu bulan sejak konfirmasi. Meminta keterangan tambahan hanya kalau memang ada keraguan yang wajar. Kalau yang berlaku UU PDP, janji satu bulan ini terlalu lama: tenggatnya 3 x 24 jam." },
      ],
      cek: {
        q: "Permintaan salinan datang lewat chat layanan pelanggan, tanpa menyebut pasal apa pun. Apa yang dilakukan?",
        opsi: [
          { t: "Catat sebagai permintaan akses dan teruskan", benar: true, kenapa: "Article 15 memberi hak, dan tidak mensyaratkan formulir atau nomor pasal. Waktunya sudah berjalan." },
          { t: "Abaikan sampai dikirim lewat formulir resmi", kenapa: "Formulir boleh membantu, tetapi tidak boleh menjadi syarat." },
          { t: "Balas bahwa data tidak bisa dibagikan", kenapa: "Orang berhak atas data tentang dirinya." },
        ],
      },
      latihan: ["kerja-03-05", "kerja-03-06"],
    },
    {
      title: "Bolehkah dihapus semuanya?",
      topik: "right to erasure, hak dihapus",
      isi: [
        `<p>Hak meminta penghapusan disebut <b>right to erasure</b> (hak dihapus). Menurut UK GDPR Article 17, berlaku antara lain kalau datanya tidak lagi diperlukan, persetujuan ditarik dan tidak ada dasar lain, orangnya menolak dan tidak ada alasan yang lebih kuat, datanya diproses melawan hukum, atau hukum mewajibkan penghapusan. Tidak berlaku sejauh data masih perlu untuk, misalnya, memenuhi kewajiban hukum, tugas publik, kesehatan masyarakat, riset atau statistik tertentu, kebebasan berekspresi, atau klaim hukum.</p>
<p>UU PDP Pasal 8 memberi hak mengakhiri, menghapus, atau memusnahkan data sesuai aturan, dan Pasal 43 mewajibkan penghapusan antara lain atas permintaan orangnya. Pasal 45 meminta pengendali memberi tahu bahwa penghapusan sudah dilakukan.</p>
<p>Jadi jawabannya jarang "semua hilang". Lihat pesanan pelanggan 579:</p>`,
        { sql: `select o.order_id, o.order_ts, o.status, p.status as bayar
from app.orders as o
join app.payments as p using (order_id)
where o.customer_id = 579
order by o.order_ts;`, note: "Empat pesanan selesai dan dibayar, yang terbaru 22 Oktober 2025, sembilan hari sebelum emailnya. Catatan transaksi biasanya wajib disimpan untuk pembukuan dan pajak. Berapa lama: tanyakan ke bagian keuangan dan hukum, jangan ditebak." },
        `<p>Ada juga kendala teknis: tabel <code>orders</code> menunjuk ke <code>customers</code> lewat foreign key, jadi menghapus baris pelanggan akan ditolak database. Keputusan untuk kasus ini:</p>`,
        { judul: "Nasib tiap tempat data", banding: [
          { nama: "Dihapus", t: "Riwayat penelusuran di web_events: hanya untuk analisis, tidak wajib disimpan." },
          { nama: "Disamarkan", t: "Nama, email, dan telepon di customers dan customer_snapshot. Barisnya tetap ada supaya pesanan tetap menunjuk sesuatu." },
          { nama: "Disimpan", t: "Pesanan dan pembayaran, untuk pembukuan dan pajak, tidak dipakai untuk pemasaran." },
        ] },
        `<p>Catat keputusan itu beserta alasannya dan siapa yang menyetujui. Kalau datanya sudah pernah dikirim ke pihak lain, misalnya layanan email, mereka juga perlu diberi tahu.</p>`,
      ],
      cek: {
        q: "Mengapa baris pesanan pelanggan 579 tidak ikut dihapus?",
        opsi: [
          { t: "Masih perlu untuk kewajiban hukum seperti pembukuan", benar: true, kenapa: "Article 17(3) mengecualikan pemrosesan yang perlu untuk memenuhi kewajiban hukum." },
          { t: "Pesanan tidak termasuk data pribadi", kenapa: "Pesanan yang terhubung ke orang tetap data pribadi." },
          { t: "Database tidak bisa menghapus baris pesanan", kenapa: "Database bisa. Yang menentukan adalah kewajiban menyimpannya." },
        ],
      },
    },
    {
      title: "Menghapus, menyamarkan, lalu membuktikan",
      topik: "erasure, bukti",
      isi: [
        `<p>Sekarang dikerjakan. Di database sungguhan, apit semua perintah ini dengan <code>BEGIN</code> dan <code>COMMIT</code> (satu transaksi) supaya tidak berhenti di tengah. Di sini keduanya tidak ditulis, karena setiap contoh di Dojo sudah dijalankan di dalam satu transaksi yang dibatalkan sesudahnya:</p>`,
        { sql: `update app.customers
set full_name = 'Dihapus', email = 'dihapus-579@invalid.example', phone = null,
    signup_date = date_trunc('month', signup_date)::date
where customer_id = 579;

update raw.customer_snapshot
set full_name = 'Dihapus', email = 'dihapus-579@invalid.example'
where customer_id = 579;

delete from raw.web_events where customer_id = 579;

select full_name, email, phone, signup_date
from app.customers
where customer_id = 579;`, note: "Email pengganti memakai domain <code>.example</code>, yang dicadangkan untuk contoh, jadi tidak ada surat yang bisa sampai. signup_date ikut ditumpulkan menjadi awal bulan, karena gabungan kota dan tanggal daftar persis bisa menunjuk satu orang. Sesudah ditumpulkan pun masih hanya dua pelanggan di kota itu yang mendaftar pada bulan tersebut, jadi risikonya berkurang, belum hilang." },
        `<p>Lalu buktikan. Cari nama dan email lama di semua tempat, dan pastikan jumlahnya nol, sementara pesanannya masih utuh:</p>`,
        { sql: `select 'customers' as tempat, count(*) as sisa
from app.customers
where email ilike 'teguh.hakim579@%' or (customer_id = 579 and full_name <> 'Dihapus')
union all
select 'customer_snapshot', count(*)
from raw.customer_snapshot
where email ilike 'teguh.hakim579@%' or (customer_id = 579 and full_name <> 'Dihapus')
union all
select 'web_events', count(*) from raw.web_events where customer_id = 579
union all
select 'orders (disimpan)', count(*) from app.orders where customer_id = 579;`, setup: SIAP_HAPUS, siap: SEBUTAN_HAPUS, note: "Tiga nol dan empat pesanan. Simpan hasil pemeriksaan ini beserta tanggalnya sebagai bukti. Query ini memuat email lama, jadi yang disimpan sebagai bukti hasilnya saja. Menyalin email lama ke catatan berarti menyimpannya lagi." },
        `<p>Database yang hidup belum semuanya. <b>Cadangan</b> (backup) tidak selalu bisa diubah. Praktik yang biasa: cadangan dibiarkan tertimpa sesuai jadwal, tidak dipakai untuk keperluan lain, dan ada daftar penghapusan yang dijalankan lagi kalau cadangan itu dipulihkan. Jelaskan ini kepada orangnya. Berkas ekspor, spreadsheet, dan salinan di layanan lain juga harus dibersihkan.</p>
<p>Data yang masih tersambung ke nomor 579 tetap <b>pseudonim</b>, bukan anonim: kamu masih bisa tahu itu orang yang sama. Cara membuat samaran dengan hash sudah dibahas di <a href="#adv-04">keamanan dan tata kelola</a>.</p>`,
        { lang: "file", filename: "reply-erasure.md", code: BALASAN, note: "Isinya: apa yang dihapus, apa yang disimpan dan kenapa, apa yang terjadi pada cadangan, dan ke mana mengadu. Contoh ini memakai UK GDPR, jadi tempat mengadunya ICO. Kalau yang berlaku UU PDP, tanyakan ke bagian hukum lembaga mana yang disebut." },
      ],
      cek: {
        q: "Cadangan minggu lalu dipulihkan sesudah penghapusan. Apa yang harus terjadi?",
        opsi: [
          { t: "Penghapusan itu dijalankan lagi", benar: true, kenapa: "Cadangan berisi data lama, jadi daftar permintaan hapus harus diterapkan ulang." },
          { t: "Tidak perlu apa-apa, permintaannya sudah selesai", kenapa: "Datanya hidup lagi dan bisa dipakai." },
          { t: "Semua cadangan lain dihapus hari itu juga", kenapa: "Itu menghilangkan perlindungan bagi semua data lain." },
        ],
      },
      latihan: ["kerja-03-08", "kerja-03-10"],
    },
    {
      title: "Ekspor pelanggan ternyata bisa diunduh siapa saja",
      topik: "kebocoran, 72 jam, ICO",
      isi: [
        `<p>Jumat sore, seorang rekan menemukan berkas CSV berisi email pelanggan di tautan publik. <b>Kebocoran data pribadi</b> (<i>personal data breach</i>) di UK GDPR adalah pelanggaran keamanan yang berakibat data hancur, hilang, berubah, terungkap, atau diakses tanpa hak, sengaja maupun tidak. Tidak harus ada peretas.</p>
<p>UK GDPR Article 33 dan 34:</p>
<ul><li>Controller melapor ke regulator (ICO) tanpa menunda, dan kalau bisa dalam <b>72 jam</b> sejak mengetahui, kecuali kebocorannya tidak mungkin menimbulkan risiko bagi orang. Terlambat harus disertai alasan.</li>
<li>Kalau risikonya <b>tinggi</b>, orang yang terkena juga diberi tahu dengan bahasa yang jelas, tanpa menunda. Ada pengecualian, misalnya datanya terenkripsi sehingga tidak terbaca.</li>
<li>Processor memberi tahu controller tanpa menunda.</li>
<li>Semua kebocoran dicatat, termasuk yang tidak dilaporkan.</li></ul>
<p>UU PDP Pasal 46: pemberitahuan tertulis paling lambat <b>3 x 24 jam</b> kepada Subjek Data Pribadi dan lembaga, memuat data yang terungkap, kapan dan bagaimana, serta upaya penanganan dan pemulihan.</p>`,
        `<p>Jam 72 itu dihitung terus, melewati akhir pekan. Kalau tim mengetahui pukul 16.40 UTC hari Jumat:</p>`,
        { lang: "py", code: `from datetime import datetime, timedelta, timezone

tahu = datetime(2025, 10, 31, 16, 40, tzinfo=timezone.utc)
batas = tahu + timedelta(hours=72)
wib = timezone(timedelta(hours=7))

print("batas UTC:", batas.strftime("%A %d %B %H:%M"))
print("batas WIB:", batas.astimezone(wib).strftime("%A %d %B %H:%M"))`, note: "Batasnya Senin sore di London dan Senin menjelang tengah malam di Jakarta. Menunggu hari kerja berarti membuang hampir seluruh waktunya." },
        `<p>Tugasmu bukan memutuskan apakah dilaporkan. Tugasmu: hentikan kebocorannya (cabut tautan), jangan hapus log, beri tahu petugas perlindungan data saat itu juga, lalu kumpulkan fakta. Laporan boleh bertahap kalau faktanya belum lengkap.</p>`,
        { lang: "file", filename: "breach-facts.md", code: `Found: Fri 31 Oct 2025 16:40 UTC, by a colleague
What: CSV export with customer emails, public link
How many people: not yet known (file being checked)
Exposed since: link created 24 Oct 2025 (from audit log)
Downloads: checking access logs
Done: public link removed 16:52 UTC
Next update: 19:00 UTC`, note: "Faktanya karangan untuk contoh. Tulis yang belum diketahui sebagai belum diketahui." },
        `<p>Denda UK GDPR bertingkat (Article 83). Untuk pelanggaran kewajiban seperti keamanan dan pelaporan: sampai £8.700.000 atau 2% omzet tahunan dunia, mana yang lebih tinggi. Untuk pelanggaran prinsip dan hak orang: sampai £17.500.000 atau 4%. UU PDP Pasal 57 menyebut sanksi administratif, dengan denda paling tinggi 2% dari pendapatan atau penerimaan tahunan terhadap variabel pelanggaran.</p>`,
      ],
      cek: {
        q: "Kapan hitungan 72 jam di UK GDPR mulai?",
        opsi: [
          { t: "Saat organisasi mengetahui kebocorannya", benar: true, kenapa: "Article 33 menghitung sejak controller mengetahui." },
          { t: "Saat penyelidikan selesai", kenapa: "Informasi boleh menyusul bertahap. Hitungan tidak menunggu." },
          { t: "Saat hari kerja berikutnya dimulai", kenapa: "Article 33 menyebut 72 jam, bukan hari kerja." },
        ],
      },
      latihan: ["kerja-03-09", "kerja-03-11"],
    },
    {
      title: "Proyek baru: menilai siapa boleh bayar belakangan",
      topik: "DPIA",
      isi: [
        `<p>Bisnis ingin memberi skor ke setiap pelanggan untuk menawarkan bayar belakangan. Sebelum menulis pipeline, tanyakan apakah perlu <b>DPIA</b> (<i>data protection impact assessment</i>, penilaian dampak perlindungan data). UK GDPR Article 35 mewajibkannya sebelum pemrosesan yang kemungkinan berisiko tinggi bagi orang, terutama dengan teknologi baru, antara lain penilaian otomatis yang luas dan berdampak hukum atau serupa, data kategori khusus atau catatan pidana dalam skala besar, dan pemantauan sistematis area publik dalam skala besar.</p>
<p>Isinya paling sedikit: uraian pemrosesan dan tujuannya, penilaian perlu dan sebanding, risiko bagi orang, dan langkah untuk menguranginya. Kalau sesudah semua langkah risikonya masih tinggi, controller harus berkonsultasi dengan regulator sebelum mulai (Article 36). Regulator punya waktu sampai delapan minggu untuk memberi saran tertulis, bisa diperpanjang enam minggu. Masukkan itu ke jadwal proyek.</p>
<p>UU PDP Pasal 34 juga mewajibkan penilaian dampak untuk risiko tinggi, dengan contoh yang lebih panjang, termasuk penskoran, pemrosesan data skala besar, dan pencocokan atau penggabungan kelompok data.</p>`,
        { lang: "file", filename: "dpia-bnpl.md", code: DPIA, note: "Contoh pendek karangan. DPIA asli biasanya lebih panjang dan ditinjau lagi kalau risikonya berubah." },
        `<p>Sumbanganmu sebagai data engineer: daftar kolom yang masuk, dari mana asalnya, ke mana mengalir, siapa yang bisa mengakses, berapa lama disimpan, dan bagaimana dihapus. Orang lain tidak tahu hal-hal itu sebaik kamu.</p>
<p>Perhatikan juga keputusan otomatis. Data (Use and Access) Act 2025 mengubah aturannya di UK GDPR (Article 22A sampai 22D): lebih banyak keputusan otomatis diperbolehkan, dengan pengaman seperti memberi tahu orangnya, membiarkannya membantah, dan meminta campur tangan manusia. UU PDP Pasal 10 memberi hak keberatan atas keputusan yang hanya otomatis dan berdampak signifikan.</p>`,
      ],
      cek: {
        q: "Kapan DPIA dibuat?",
        opsi: [
          { t: "Sebelum pemrosesan berisiko tinggi dimulai", benar: true, kenapa: "Tujuannya mengubah rancangan sebelum orang terkena dampaknya." },
          { t: "Sesudah ada keluhan pertama", kenapa: "Saat keluhan datang, orangnya sudah terlanjur terkena dampaknya." },
          { t: "Hanya sekali saat perusahaan didirikan", kenapa: "Penilaian mengikuti setiap pemrosesan dan ditinjau saat risikonya berubah." },
        ],
      },
      latihan: ["kerja-03-12"],
    },
    {
      title: "\"Kita beli saja data umur dan penghasilan mereka\"",
      topik: "enrichment, sumber data yang etis",
      isi: [
        `<p>Menambahkan data dari luar ke data milik sendiri disebut <b>enrichment</b> (pengayaan). Sebelum membeli, anggap penjualnya belum terbukti benar. Data yang dibeli tetap data pribadi, dan TokoKita menjadi controller atas pemakaiannya.</p>
<p>UK GDPR Article 14 mengatur data yang tidak didapat dari orangnya sendiri. Orang itu harus diberi tahu, antara lain siapa controller-nya, tujuan, dasar hukum, jenis data, dan <b>asal datanya</b>, dalam waktu wajar, paling lambat <b>satu bulan</b>, atau pada komunikasi pertama kalau lebih dulu. Ada pengecualian, misalnya kalau itu memerlukan usaha yang tidak sebanding, dengan pengaman tambahan.</p>`,
        { lang: "file", filename: "data-source-check.md", code: `1. Who collected the data, from whom, and when?
2. What were people told at the time? Show the wording.
3. Which lawful basis allows us to receive and use it for this purpose?
4. Can the seller prove consent where it is needed?
5. Is there special category data, or data about children?
6. How are objections and deletions passed to us?
7. Do we need this column at all?`, note: "Tujuh pertanyaan sebelum membeli. Kalau penjual hanya menjawab \"semua sudah sesuai aturan\" tanpa bukti, jangan pakai." },
        `<p>Memilih <b>sumber data yang etis</b> berarti menuntut lebih daripada izin hukum. Tanyakan: apakah orang akan terkejut kalau tahu datanya dipakai begini? Apakah ada kelompok yang dirugikan? Apakah dikumpulkan dengan memaksa atau menipu? Kalau salah satu jawabannya ya, itu bukan sumber data yang etis, sekalipun penjualnya punya kontrak. Mengambil data dari situs dengan robot juga tunduk pada syarat situs, hak cipta, dan aturan data pribadi, sehingga "bisa diunduh" tidak sama dengan "boleh dipakai".</p>
<p>Data yang pindah ke luar negeri disebut <b>transfer</b>. Kalau penyedia menyimpan data di Singapura atau Amerika, periksa dulu. UK GDPR Article 44A membolehkan transfer kalau negara atau pengaturannya disetujui lewat peraturan (adequacy), ada pengaman seperti klausul kontrak baku (Article 46), atau ada pengecualian untuk keadaan tertentu (Article 49). UU PDP Pasal 56: negara penerima harus punya pelindungan setara atau lebih tinggi. Kalau tidak, harus ada pelindungan memadai yang mengikat. Kalau itu juga tidak ada, perlu persetujuan orangnya.</p>`,
      ],
      cek: {
        q: "Penjual data berkata semua datanya sah, tanpa menunjukkan apa pun. Apa langkahmu?",
        opsi: [
          { t: "Minta bukti asal dan persetujuan, tahan dulu", benar: true, kenapa: "Kewajiban menunjukkan kepatuhan ada padamu sebagai controller, bukan selesai dengan janji penjual." },
          { t: "Muat datanya, tanggung jawabnya ada pada penjual", kenapa: "Memakai data membuatmu ikut bertanggung jawab." },
          { t: "Muat datanya lalu hapus kolom nama", kenapa: "Masih bisa dikenali, dan asalnya tetap tidak jelas." },
        ],
      },
    },
    {
      title: "Data publik gratis, asal tahu lisensinya",
      topik: "open data, lisensi, data administratif, data riset, Freedom of Information",
      isi: [
        `<p>Kamu ingin menambahkan jumlah penduduk per wilayah. <b>Open data</b> (data terbuka) adalah data yang boleh dipakai dan dibagikan siapa saja, dengan syarat ringan yang ditulis di <b>lisensi</b>, yaitu izin tertulis yang menyebut apa yang boleh dan tidak boleh dilakukan. Data yang bisa diunduh tanpa lisensi belum tentu boleh dipakai.</p>
<p>Portal open data biasanya menampilkan lisensi di halaman setiap berkas. Kalau open data itu akan masuk pipeline, simpan nama berkas, tanggal unduh, dan lisensinya.</p>
<p>Banyak data pemerintah Inggris memakai <b>Open Government Licence</b> versi 3.0 (OGL). Kamu boleh menyalin, menyebarkan, mengubah, dan memakainya untuk tujuan komersial, asal mencantumkan sumber. Kalau penyedianya tidak menentukan kalimat, teks bawaannya: <i>Contains public sector information licensed under the Open Government Licence v3.0.</i> Lisensi itu tidak mencakup data pribadi, logo dan lambang, serta hak milik pihak ketiga.</p>
<p>Lisensi lain yang akan kamu jumpai, misalnya Creative Commons, punya syarat berbeda, ada yang melarang pemakaian komersial. Baca lisensinya dan simpan catatannya di samping datanya:</p>`,
        { lang: "py", code: `sumber = [
    {"nama": "population.csv", "lisensi": "OGL v3.0", "kredit": "Contains public sector information"},
    {"nama": "postcodes_scraped.csv", "lisensi": None, "kredit": None},
]

for s in sumber:
    if s["lisensi"] is None:
        print(s["nama"], "-> tahan: tidak ada lisensi")
    else:
        print(s["nama"], "-> boleh, cantumkan:", s["kredit"])`, note: "Contoh karangan. Pemeriksaan seperti ini bisa dijalankan sebelum berkas masuk pipeline." },
        `<p>Dua istilah lain:</p>
<ul><li><b>Data administratif</b>: data yang lahir dari menjalankan layanan, misalnya pendaftaran sekolah, kunjungan rumah sakit, atau pajak. Tidak dibuat untuk riset, jadi sering tidak lengkap dan tidak rapi.</li>
<li><b>Data riset</b>: dikumpulkan atau disiapkan untuk menjawab pertanyaan penelitian. Data administratif bisa menjadi data riset sesudah disamarkan dan diakses dengan pengaman, misalnya di <i>trusted research environment</i>: sistem tertutup yang hanya bisa dipakai peneliti yang disetujui. Program data administratif Inggris Raya, ADR UK, memakai cara ini.</li></ul>
<p>Jangan campur dua hak meminta informasi. <b>Freedom of Information</b> Act 2000 memberi siapa pun hak meminta informasi yang dipegang badan publik, dengan batas jawaban paling lambat 20 hari kerja (ada pengecualian). Skotlandia punya undang-undangnya sendiri. Permintaan data tentang dirinya sendiri adalah subject access request. Keduanya berbeda jalur. Kalau kamu bekerja untuk badan publik, permintaan Freedom of Information bisa sampai ke mejamu sebagai tugas mengambil angka: teruskan ke petugas yang menangani, karena hitungan harinya sudah berjalan.</p>`,
      ],
      cek: {
        q: "Data berlisensi OGL v3.0 ingin dipakai di produk berbayar. Boleh?",
        opsi: [
          { t: "Boleh, dengan mencantumkan sumbernya", benar: true, kenapa: "OGL membolehkan pemakaian komersial dengan atribusi." },
          { t: "Tidak boleh untuk komersial", kenapa: "Teks OGL v3.0 membolehkan pemakaian komersial." },
          { t: "Boleh tanpa syarat apa pun", kenapa: "Atribusi tetap wajib, dan data pribadi tidak tercakup." },
        ],
      },
      latihan: ["kerja-03-13"],
    },
    {
      title: "Nama sudah dihapus, orangnya masih ketemu",
      topik: "anonimisasi, pseudonimisasi, pengenalan ulang",
      isi: [
        `<p>Analis luar meminta data pelanggan "anonim": kota, segmen, dan tanggal daftar, tanpa nama. Hitung berapa orang yang menjadi satu-satunya pemilik gabungan nilainya:</p>`,
        { sql: `select 'kota + tanggal daftar' as gabungan,
       count(*) filter (where n = 1) as orang_unik,
       sum(n) as semua_orang
from (select count(*) as n from app.customers group by city_id, signup_date) as a
union all
select 'kota + segmen + tahun daftar',
       count(*) filter (where n = 1),
       sum(n)
from (select count(*) as n from app.customers
      group by city_id, segment, date_trunc('year', signup_date)) as b;`, note: "1375 dari 1500 orang tunggal pada gabungan pertama, hanya 20 pada gabungan kedua. Walaupun kolom segmen ditambahkan, mengganti tanggal lengkap dengan tahunnya saja sudah menurunkan orang tunggal sebanyak itu. Tetapi belum nol." },
        `<p>Orang yang tahu temannya tinggal di Balikpapan dan mendaftar pada tanggal tertentu bisa menemukan barisnya, lalu membaca seluruh belanjanya. Menggabungkan data dengan sumber lain memperbesar peluang itu. Dua istilah yang sering tertukar:</p>`,
        { judul: "Pseudonim atau anonim?", banding: [
          { nama: "Pseudonimisasi", t: "Pengenal diganti kode, informasi pengembalinya disimpan terpisah. Masih data pribadi." },
          { nama: "Anonimisasi", t: "Orangnya tidak bisa lagi dikenali dengan cara yang wajar dipakai. Kalau berhasil, bukan lagi data pribadi." },
        ] },
        `<p>Cara mengurangi risiko: kurangi kolom, tumpulkan nilai (tanggal menjadi tahun, kota menjadi pulau), gabungkan kelompok kecil, dan bagikan hasil hitungan alih-alih baris. Lalu uji, dengan membayangkan orang yang cukup cakap dan berniat mencari seseorang memakai internet dan sumber terbuka. Panduan ICO menyebutnya <i>motivated intruder test</i>. Uji lagi kalau ada sumber data baru.</p>
<p>Jadi pertanyaan untuk analis luar tadi: apakah pseudonimisasi cukup untuk tujuannya (datanya tetap data pribadi, jadi perlu dasar hukum dan kontrak), atau ia bisa bekerja dengan hasil anonimisasi berupa jumlah per kelompok?</p>
<p>Data Protection Act 2018 pasal 171 membuat pengenalan ulang data yang sudah disamarkan, dengan sengaja atau ceroboh dan tanpa izin controller, sebagai tindak pidana, dengan beberapa pembelaan. Jadi jangan iseng "mencoba menebak siapa ini" pada data kerja. Kalau perlu menguji, minta izin tertulis dulu.</p>`,
      ],
      cek: {
        q: "Sebuah berkas tanpa nama berisi kota, tanggal daftar, dan riwayat belanja. Aman disebut anonim?",
        opsi: [
          { t: "Belum, banyak baris bisa menunjuk satu orang", benar: true, kenapa: "1375 dari 1500 pelanggan punya gabungan kota dan tanggal daftar yang tidak dimiliki orang lain." },
          { t: "Ya, karena nama sudah dibuang", kenapa: "Nama bukan satu-satunya jalan mengenali orang." },
          { t: "Ya, kalau berkasnya dikirim terenkripsi", kenapa: "Enkripsi melindungi di perjalanan. Penerima tetap bisa membacanya." },
        ],
      },
      latihan: ["kerja-03-07", "kerja-03-14"],
    },
    {
      title: "Modelnya hanya mengenal pelanggan yang tercatat",
      topik: "bias, etika",
      isi: [
        `<p>Tim ingin model rekomendasi dari riwayat penelusuran. Periksa dulu siapa yang punya riwayat itu, per wilayah:</p>`,
        { sql: `select ci.island,
       count(*) as pelanggan,
       count(w.customer_id) as punya_riwayat,
       round(100.0 * count(w.customer_id) / count(*), 1) as persen
from app.customers as c
join app.cities as ci using (city_id)
left join (select distinct customer_id from raw.web_events) as w using (customer_id)
group by ci.island
order by pelanggan desc;`, note: "Jawa 1030 pelanggan, sedangkan Nusa Tenggara 15 orang dan hanya 2 yang punya riwayat. Angka sekecil itu juga membuat persentasenya goyah." },
        `<p><b>Bias</b> adalah kecondongan yang membuat hasil tidak adil atau tidak mewakili. Asalnya bisa dari data (kelompok tertentu jarang tercatat), dari keputusan masa lalu yang direkam lalu diulang oleh model, dari menggabungkan kelompok sampai perbedaannya hilang, atau dari kolom pengganti, misalnya kode pos yang diam-diam mewakili penghasilan atau etnis.</p>
<p>Kerangka etika data dan AI pemerintah Inggris mengartikan keadilan sebagai menghindari bias dan dampak yang tidak adil, sambil memperhatikan hambatan akses. Yang bisa kamu lakukan:</p>
<ul><li>tulis siapa yang tidak ada di data dan kenapa;</li>
<li>bandingkan hasil per kelompok, bukan hanya angka keseluruhan;</li>
<li>periksa kolom yang bisa menjadi pengganti data sensitif;</li>
<li>sediakan jalur manusia untuk membantah keputusan;</li>
<li>ulangi pemeriksaan berkala, karena data berubah.</li></ul>`,
        { lang: "file", filename: "bias-note.md", code: `Data used: web events, 450 of 1500 customers
Missing: customers who only order, smaller regions have very few records
Risk: recommendations reflect mostly Java
Check before launch: compare click and order rates by island
Owner: analytics lead`, note: "Catatan pendek yang ikut bersama model, supaya pemakainya tahu batasnya." },
      ],
      cek: {
        q: "Angka keseluruhan model bagus. Apakah itu cukup untuk menyatakan tidak bias?",
        opsi: [
          { t: "Belum, hasil per kelompok perlu dibandingkan", benar: true, kenapa: "Kelompok kecil bisa jauh lebih buruk tanpa mengubah angka keseluruhan." },
          { t: "Cukup, karena rata-ratanya tinggi", kenapa: "Rata-rata yang tinggi bisa menyembunyikan kelompok kecil yang hasilnya buruk." },
          { t: "Cukup, kalau kolom etnis tidak dipakai", kenapa: "Kolom lain, misalnya kode pos, bisa diam-diam menjadi pengganti etnis." },
        ],
      },
      latihan: ["kerja-03-15"],
    },
  ],
  perintah: [],
  tsql: [],
  summary: [
    "Data pribadi mencakup apa pun yang bisa ditelusuri ke orang, langsung atau lewat gabungan.",
    "Controller menentukan tujuan, processor bekerja atas perintahnya lewat kontrak tertulis.",
    "Pilih dasar hukum sebelum memproses, ambil kolom seperlunya, dan tetapkan masa simpan.",
    "Salinan data: satu bulan di UK GDPR, 3 x 24 jam di UU PDP.",
    "Hapus, samarkan, atau simpan per tempat, lalu buktikan dengan query. Cadangan dan ekspor ikut dipikirkan.",
    "Kebocoran: 72 jam ke regulator di Inggris, 3 x 24 jam ke orangnya dan lembaga di Indonesia.",
    "Risiko tinggi butuh DPIA; data dari luar butuh bukti asal; data terbuka butuh lisensi.",
    "Membuang nama belum berarti anonim. Periksa juga siapa yang hilang dari data.",
  ],
  jebakan: [
    "Persetujuan bukan satu-satunya dasar hukum.",
    "Hak dihapus punya pengecualian; tidak semua baris hilang.",
    "Hash atau nomor samaran masih data pribadi.",
    "Unduhan bebas belum berarti berlisensi bebas.",
  ],
  sumber: [
    { judul: "UK GDPR Article 4: definisi", url: "https://www.legislation.gov.uk/eur/2016/679/article/4" },
    { judul: "UK GDPR Article 5: prinsip", url: "https://www.legislation.gov.uk/eur/2016/679/article/5" },
    { judul: "UK GDPR Article 6: dasar hukum", url: "https://www.legislation.gov.uk/eur/2016/679/article/6" },
    { judul: "UK GDPR Article 9: kategori khusus", url: "https://www.legislation.gov.uk/eur/2016/679/article/9" },
    { judul: "UK GDPR Article 14: data dari sumber lain", url: "https://www.legislation.gov.uk/eur/2016/679/article/14" },
    { judul: "UK GDPR Article 15: hak akses", url: "https://www.legislation.gov.uk/eur/2016/679/article/15" },
    { judul: "UK GDPR Article 17: hak dihapus", url: "https://www.legislation.gov.uk/eur/2016/679/article/17" },
    { judul: "UK GDPR Article 28: processor", url: "https://www.legislation.gov.uk/eur/2016/679/article/28" },
    { judul: "UK GDPR Article 33: lapor kebocoran", url: "https://www.legislation.gov.uk/eur/2016/679/article/33" },
    { judul: "UK GDPR Article 35: DPIA", url: "https://www.legislation.gov.uk/eur/2016/679/article/35" },
    { judul: "UK GDPR Article 83: denda", url: "https://www.legislation.gov.uk/eur/2016/679/article/83" },
    { judul: "Data (Use and Access) Act 2025 pasal 76 (Article 12A)", url: "https://www.legislation.gov.uk/ukpga/2025/18/section/76" },
    { judul: "Data Protection Act 2018 pasal 171", url: "https://www.legislation.gov.uk/ukpga/2018/12/section/171" },
    { judul: "Freedom of Information Act 2000 pasal 10", url: "https://www.legislation.gov.uk/ukpga/2000/36/section/10" },
    { judul: "UU 27/2022 Pelindungan Data Pribadi (BPK)", url: "https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022" },
    { judul: "Open Government Licence v3.0", url: "https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/" },
    { judul: "GOV.UK: Data and AI Ethics Framework", url: "https://www.gov.uk/government/publications/data-ethics-framework/data-and-ai-ethics-framework" },
    { judul: "ADR UK: data administratif", url: "https://www.adruk.org/about-us/what-is-administrative-data/" },
    { judul: "ADR UK: trusted research environments", url: "https://www.adruk.org/data-access/trusted-research-environments/" },
    { judul: "Hukumonline: PP 33/2026 berlaku mulai 16 Januari 2027", url: "https://pro.hukumonline.com/a/lt6a97c3fe4527c/pemerintah-akhirnya-terbitkan-kerangka-implementasi-pelindungan-data-pribadi--berlaku-mulai-16-januari-2027" },
    { judul: "PECR 2003, regulation 22 (email pemasaran)", url: "https://www.legislation.gov.uk/uksi/2003/2426/regulation/22" },
    { judul: "ICO: anonymisation", url: "https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-sharing/anonymisation/how-do-we-ensure-anonymisation-is-effective/" },
  ],
  drills,
};
