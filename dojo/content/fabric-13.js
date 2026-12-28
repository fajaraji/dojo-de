// Bagian Fabric, dibuat dari bab persiapan ujian DP-700 yang faktanya diperiksa ke dokumentasi resmi pada 28 Des 2026. Daftar halaman resminya ada di sumber.
import { drills } from "./soal/fabric-13.js";

export default {
  id: "fabric-13",
  part: "fabric",
  title: "Tata kelola: label, endorsement, audit log, dan domain",
  topik: "Sensitivity label dan Microsoft Purview, Memasang sensitivity label secara manual, Label inheritance: saat dibuat, saat berubah, dan dari sumber data, Downstream inheritance, Default label policy dan mandatory label policy, Protected label: siapa yang boleh mengganti atau membuang label",
  lead: "Data TokoKita sekarang dipakai banyak orang, dan pertanyaannya berubah. Bukan lagi “bagaimana mengolahnya”, tapi “mana yang rahasia”, “mana yang boleh dipercaya”, “siapa yang menghapus report itu”, dan “siapa yang mengurus data penjualan”.",
  pembuka: `<p>Data TokoKita sekarang dipakai banyak orang, dan pertanyaannya berubah. Bukan lagi “bagaimana mengolahnya”, tapi “mana yang rahasia”, “mana yang boleh dipercaya”, “siapa yang menghapus report itu”, dan “siapa yang mengurus data penjualan”.</p>
<p>Bab ini menjawab empat pertanyaan itu satu per satu. Kamu akan menandai data sensitif, memberi tanda pada data yang layak dipakai, menelusuri jejak aktivitas orang, dan merapikan puluhan workspace menurut bidang bisnis. Banyak soal ujian di sini soal membedakan yang mirip, jadi perbandingannya sering kita taruh berdampingan.</p>`,
  minutes: 65,
  goals: [
    "Memasang tanda kerahasiaan pada item dan memperkirakan kapan tanda itu ikut menempel ke item lain.",
    "Memilih antara aturan label bawaan, aturan wajib, label terproteksi, dan kebijakan yang benar-benar memblokir akses.",
    "Tahu jalur ekspor mana yang masih melindungi data dan mana yang tidak.",
    "Memberi lencana Promoted, Certified, atau Master data, tahu siapa yang boleh, dan di mana orang menemukannya.",
    "Mencari siapa melakukan apa di audit log, termasuk melacak item yang dihapus.",
    "Menyalakan dan membaca catatan audit di dalam warehouse.",
    "Mengatur domain, subdomain, perannya, penugasan workspace, dan identitas milik workspace.",
  ],
  terms: [
    { term: "sensitivity label", def: "Tanda tingkat kerahasiaan dari Microsoft Purview yang ditempel pada item. Sendirian ia hanya menandai, tidak mengatur akses." },
    { term: "Microsoft Purview", def: "Layanan Microsoft untuk tata kelola, kepatuhan, dan perlindungan data; tempat label dibuat dan audit log dicari." },
    { term: "label inheritance", def: "Penerusan label secara otomatis dari satu item ke item lain, misalnya ke item baru yang dibuat dari item berlabel." },
    { term: "OneLake catalog", def: "Halaman pusat di Fabric untuk menemukan item, melihat keadaan tata kelolanya, dan mengatur keamanannya." },
    { term: "downstream inheritance", def: "Penerusan label dari item induk ke item turunan yang sudah ada saat label induk diganti." },
    { term: "default label policy", def: "Aturan di Purview yang memberi label otomatis pada item yang belum berlabel." },
    { term: "mandatory label policy", def: "Aturan di Purview yang memaksa orang memilih label sebelum menyimpan item." },
    { term: "protected label", def: "Label yang membawa aturan hak pakai; di item Fabric ia membatasi siapa yang boleh mengganti atau membuang label." },
    { term: "protection policy", def: "Aturan Purview yang memblokir akses ke item berlabel bagi semua orang di luar daftar yang diizinkan." },
    { term: "endorsement", def: "Lencana pada item yang memberi tahu bahwa item itu layak dipakai: Promoted, Certified, atau Master data." },
    { term: "Promoted", def: "Lencana bahwa pembuatnya menilai item siap dipakai; boleh dipasang siapa pun yang punya izin tulis." },
    { term: "Certified", def: "Lencana bahwa item lolos standar mutu organisasi; hanya peninjau yang ditunjuk Fabric administrator." },
    { term: "Master data", def: "Lencana untuk data inti yang menjadi satu sumber kebenaran; hanya orang yang ditunjuk Fabric administrator." },
    { term: "audit log", def: "Catatan siapa melakukan apa, kapan, pada item mana; dicari di Microsoft Purview." },
    { term: "SQL audit logs", def: "Catatan kejadian di dalam Warehouse atau SQL analytics endpoint; bawaannya mati." },
    { term: "subdomain", def: "Domain di dalam domain untuk pengelompokan yang lebih rinci." },
    { term: "domain admin", def: "Pengurus satu domain: deskripsi, contributor, penugasan workspace, pengaturan yang didelegasikan." },
    { term: "domain contributor", def: "Admin workspace yang diizinkan memasukkan workspace miliknya ke sebuah domain." },
    { term: "default domain", def: "Domain yang otomatis menerima workspace milik pengguna atau grup tertentu." },
    { term: "workspace identity", def: "Service principal milik sebuah workspace yang dibuat dan diurus Fabric, untuk akses tepercaya dan autentikasi connection." },
    { term: "trusted workspace access", def: "Cara Fabric mengakses storage Azure yang dijaga firewall: pemilik storage mengizinkan workspace tertentu, dan yang lain tetap ditolak." },
    { term: "resource instance rule", def: "Aturan di firewall storage Azure yang mengizinkan satu sumber daya tertentu, misalnya satu workspace Fabric." },
    { term: "outbound access protection", def: "Pengaturan workspace yang memblokir semua sambungan keluar, kecuali yang dikecualikan admin." },
    { term: "data connection rules", def: "Daftar connector yang diizinkan atau diblokir saat outbound access protection menyala, untuk Data Factory dan mirroring." },
  ],
  introduces: [],
  sections: [
    {
      title: "File Excel berisi data pelanggan itu rahasia atau tidak?",
      topik: "Sensitivity label dan Microsoft Purview",
      cakup: ["1.12"],
      isi: [
        `<p>Senin pagi, Dimas membuka daftar item di workspace TokoKita-Prod. Ada lakehouse <code>lh_silver</code> yang berisi nama dan kota pelanggan. Ada juga lakehouse kecil berisi data contoh untuk latihan. Dua-duanya tampak sama: nama, ikon, pemilik. Dimas bertanya, “Yang mana yang boleh saya pakai di slide untuk tamu dari luar?”</p>
<p>Tidak ada yang bisa menjawab hanya dengan melihat layarnya. Orang yang tahu isinya harus ditanya satu per satu. Lalu suatu hari ada yang salah tebak, dan daftar pelanggan ikut terkirim ke luar kantor.</p>
<p>Jalan keluarnya mirip cap “RAHASIA” di map kertas: tempelkan tanda tingkat kerahasiaan langsung pada itemnya. Di Fabric tanda ini bernama <dfn>sensitivity label</dfn>, yaitu label kerahasiaan. Contoh nama label yang sering dipakai organisasi: Public, General, Confidential. Nama dan urutannya ditentukan organisasimu sendiri, bukan oleh Fabric.</p>
<h3>Labelnya dibuat di mana?</h3>
<p>Bukan di Fabric. Kantor punya satu layanan Microsoft untuk urusan tata kelola, kepatuhan aturan, dan perlindungan data. Namanya <dfn>Microsoft Purview</dfn>. Bagian Purview yang mengurus label disebut Microsoft Purview Information Protection. Tim keamanan membuat label di sana, lalu <b>menerbitkannya</b> (publish), artinya menentukan siapa saja yang boleh memakai label itu. Label yang sama biasanya juga dipakai di Word, Excel, dan PowerPoint. Di Fabric kamu tinggal memilih.</p>
<p>Supaya label bisa dipakai di Fabric, tiga hal harus beres dulu:</p>
<ul>
<li>Organisasi punya lisensi untuk label Purview. Halaman resmi menyebut Microsoft 365 E3 atau E5 (paket langganan Microsoft untuk perusahaan).</li>
<li>Label sudah dibuat dan diterbitkan untuk pengguna yang bersangkutan.</li>
<li>Fabric administrator sudah menyalakan tenant setting <b>Allow users to apply sensitivity labels for content</b> dan memasukkan orangnya ke daftar yang boleh.</li>
</ul>
<h3>Yang dilakukan label, dan yang tidak</h3>
<p>Di sinilah orang paling sering keliru. Label menjawab pertanyaan “seberapa rahasia isinya?”. Label <b>tidak</b> otomatis menjawab “siapa yang boleh membukanya?”. Pertanyaan kedua dijawab oleh peran workspace dan izin item.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Label kerahasiaan</th><th>Peran dan izin</th></tr></thead><tbody>
<tr><td>Menjawab</td><td>Data ini seberapa sensitif?</td><td>Orang ini boleh berbuat apa?</td></tr>
<tr><td>Dibuat oleh</td><td>Tim keamanan di Purview.</td><td>Orang yang mengelola workspace atau item di Fabric.</td></tr>
<tr><td>Contoh</td><td><code>lh_silver</code> ditandai Confidential.</td><td>Dimas diberi peran Viewer di workspace.</td></tr>
</tbody></table></div>
<p>Jadi kalau <code>lh_silver</code> diberi label Confidential lalu tidak ada pengaturan lain, orang yang tadinya punya izin baca tetap bisa membacanya. Label bisa <i>ikut</i> mengatur akses hanya kalau organisasi menambahkan aturan khusus di Purview.</p>
<p>Lalu apa gunanya label polos? Tiga hal. Orang langsung tahu harus seberapa hati-hati. Tim keamanan bisa menghitung item mana yang sudah dan belum diberi label. Dan label itu bisa ikut menempel ke item lain serta ke sebagian file hasil ekspor, sehingga tandanya tidak hilang di jalan.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira memasang label Confidential sudah cukup untuk melindungi data. Label polos cuma tanda. Akses tetap ditentukan peran dan izin.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Kata “classify” atau “mark as confidential” di soal mengarah ke sensitivity label. Kata “prevent users from accessing” tidak bisa dijawab dengan label biasa saja: butuh izin, atau aturan proteksi di Purview. Pilihan “buat label baru di admin portal Fabric” selalu mencurigakan, karena label dibuat di Purview.</p></aside>
<details class="lanjut"><summary>Siapa saja dan data apa yang dipakai di bagian Fabric</summary>
<p>TokoKita di bagian ini menjual kopi, teh, dan bahan minuman. Datanya sengaja kecil supaya setiap angka bisa kamu hitung sendiri, jadi berbeda dengan database TokoKita yang kamu query di bab-bab SQL. Kode di bagian ini dibaca, bukan dijalankan di halaman, karena butuh Fabric.</p>
<ul><li><b>Bu Ratna</b>: pemilik toko, bertanya soal angka penjualan.</li><li><b>Dimas</b>: analis yang membuat laporan.</li><li><b>Sinta</b>: mengurus aplikasi toko dan databasenya.</li><li><b>Bayu</b>: admin Fabric di kantor.</li></ul>
<div class="tw"><table class="t"><tr><th>order_id</th><th>customer_id</th><th>order_date</th><th>status</th><th class="num">total_amount</th></tr>
<tr><td>1001</td><td>C01</td><td>2026-11-02</td><td>paid</td><td class="num">170.000</td></tr><tr><td>1002</td><td>C02</td><td>2026-11-02</td><td>paid</td><td class="num">30.000</td></tr><tr><td>1003</td><td>C01</td><td>2026-11-03</td><td>cancelled</td><td class="num">45.000</td></tr><tr><td>1004</td><td>C03</td><td>2026-11-03</td><td>paid</td><td class="num">255.000</td></tr><tr><td>1005</td><td>C02</td><td>2026-11-03</td><td>pending</td><td class="num">85.000</td></tr></table></div>
<p>Pelanggan: C01 Andi (Bandung), C02 Budi (Surabaya), C03 Citra (Medan). Produk: K01 Kopi Gayo 85.000, K02 Teh Melati 30.000, K03 Gula Aren 45.000.</p></details>`,
      ],
      cek: { q: "Lakehouse berisi data gaji sudah diberi label Confidential, tanpa aturan tambahan apa pun. Seorang Viewer di workspace yang sama ternyata masih bisa membaca tabelnya. Kenapa?", opsi: [
        { t: "Karena label cuma menandai tingkat kerahasiaan, sedangkan akses diatur peran dan izin.", benar: true, kenapa: "Betul. Untuk menutup aksesnya, ubah peran atau izinnya, atau minta tim keamanan membuat aturan proteksi untuk label itu." },
        { t: "Karena label baru berlaku setelah dibuat ulang di admin portal Fabric oleh administrator.", kenapa: "Label tidak dibuat di Fabric. Label berasal dari Purview, dan tanpa aturan proteksi ia memang tidak memblokir siapa pun." },
        { t: "Karena label Confidential hanya berlaku untuk report, bukan untuk item seperti lakehouse.", kenapa: "Label bisa dipasang pada item Fabric, termasuk lakehouse. Masalahnya ada pada apa yang bisa dilakukan label, bukan jenis itemnya." },
      ] },
      latihan: ["fabric-13-10"],
    },
    {
      title: "Kenapa pilihan labelnya abu-abu di layar Sinta?",
      topik: "Memasang sensitivity label secara manual",
      cakup: ["1.12"],
      isi: [
        `<p>Kamu meminta Sinta memberi label Confidential pada <code>lh_silver</code>. Sinta membuka lakehouse itu, mengklik penanda label di atas, dan pilihan Confidential tampil abu-abu. Tidak bisa diklik. “Tombolnya rusak?”</p>
<p>Tidak rusak. Memasang label punya syarat, dan salah satunya belum terpenuhi.</p>
<h3>Syarat memasang label</h3>
<div class="tw"><table class="t"><thead><tr><th>Syarat</th><th>Artinya</th></tr></thead><tbody>
<tr><td>Lisensi <b>Power BI Pro</b> atau <b>Premium Per User</b> (PPU)</td><td>Lisensi per orang untuk Power BI. Ini tambahan di luar lisensi Purview milik organisasi.</td></tr>
<tr><td>Izin <b>Edit</b> pada item</td><td>Kamu boleh mengubah item itu. Peran Viewer tidak cukup; peran Contributor ke atas memberinya.</td></tr>
<tr><td>Labelnya diterbitkan untukmu</td><td>Tim keamanan memasukkanmu ke aturan penerbitan label itu di Purview.</td></tr>
<tr><td>Kamu ada di daftar tenant setting</td><td>Fabric administrator mengizinkanmu memakai label di Fabric.</td></tr>
</tbody></table></div>
<p>Kalau label tampil abu-abu, dokumentasi menyarankan satu hal: kemungkinan kamu tidak punya hak memakai label itu, jadi hubungi tim dukungan teknis organisasi. Di kasus Sinta, label Confidential memang belum diterbitkan untuknya.</p>
<h3>Dua jalan memasangnya</h3>
<ol>
<li><b>Dari kepala item.</b> Di bagian atas halaman item ada penanda sensitivity. Klik, lalu pilih label dari menu kecil yang muncul (flyout menu).</li>
<li><b>Dari pengaturan item.</b> Buka item settings, cari bagian sensitivity, lalu pilih label.</li>
</ol>
<p>Semua item Fabric bisa diberi label secara manual. Ada juga jalan ketiga untuk yang ingin memasang banyak label sekaligus dengan program: REST API khusus admin Power BI (alamat web yang bisa dipanggil program) bisa menambah, mengubah, dan menghapus label untuk semua jenis item.</p>
<h3>Berapa banyak item yang sudah berlabel?</h3>
<p>Beberapa minggu setelah label dipakai, Bu Ratna bertanya, “Masih ada data kita yang belum ditandai?” Jawabannya ada di halaman tata kelola <dfn>OneLake catalog</dfn>, yaitu katalog item Fabric yang ikonnya ada di panel navigasi. Dari sana kamu bisa melihat item yang sudah dan belum berlabel, lalu memperbaiki yang kurang.</p>
<h3>Kapan pasang manual, kapan tidak cukup?</h3>
<p>Manual cocok untuk beberapa item penting yang kamu kenal isinya. Untuk ratusan item yang dibuat banyak orang, cara manual pasti bocor: ada saja yang lupa. Karena itu ada label yang menempel sendiri dan aturan yang memaksa.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Soal sering memberi pengguna dengan satu syarat yang hilang. Baca satu per satu: lisensinya Pro atau PPU? Perannya bisa mengubah item (bukan Viewer)? Labelnya sudah diterbitkan untuknya? Pilih perbaikan yang paling kecil, misalnya Contributor, bukan Admin.</p></aside>`,
      ],
      cek: { q: "User1 punya lisensi Pro, peran Viewer di workspace, dan label Confidential sudah diterbitkan untuknya. Ia harus bisa memasang label itu pada satu lakehouse. Perbaikan mana yang paling pas?", opsi: [
        { t: "Meminta tim keamanan menerbitkan label Confidential sekali lagi untuk User1.", kenapa: "Labelnya sudah diterbitkan. Menerbitkannya lagi tidak memberi User1 hak mengubah lakehouse." },
        { t: "Memberi User1 izin mengubah item, misalnya peran Contributor di workspace.", benar: true, kenapa: "Betul. Lisensi dan penerbitan sudah ada. Yang kurang hanya izin Edit, dan Contributor cukup." },
        { t: "Memberi User1 peran Admin, karena label hanya boleh dipasang oleh Admin.", kenapa: "Label tidak dibatasi untuk Admin. Izin Edit sudah cukup, jadi Admin kebesaran." },
      ] },
      latihan: ["fabric-13-01"],
    },
    {
      title: "Report baru kok sudah berlabel sebelum disentuh?",
      topik: "Label inheritance: saat dibuat, saat berubah, dan dari sumber data",
      cakup: ["1.12"],
      isi: [
        `<p>Dimas membuat report baru di atas semantic model penjualan yang berlabel Confidential. Ia belum memilih label apa pun. Tapi begitu report tersimpan, tandanya sudah Confidential.</p>
<p>Masuk akal, kan? Report itu menampilkan data dari model tadi. Kalau report-nya lahir tanpa tanda, data rahasia tiba-tiba punya pintu baru yang kelihatannya biasa saja. Jadi Fabric meneruskan tandanya. Penerusan label secara otomatis dari satu item ke item lain disebut <dfn>label inheritance</dfn>, atau pewarisan label.</p>
<h3>Waktu 1: item baru lahir dari item berlabel</h3>
<p>Ini yang dialami Dimas. Item baru langsung mewarisi label induknya pada saat dibuat. Ini terjadi <b>apa pun</b> pengaturan pewarisan lain di tenant. Berlaku untuk semua item Power BI, dan untuk sebagian item lain, misalnya:</p>
<div class="tw"><table class="t"><thead><tr><th>Item baru</th><th>Dibuat dari</th></tr></thead><tbody>
<tr><td>Pipeline</td><td>Lakehouse, notebook, atau KQL database</td></tr>
<tr><td>Notebook</td><td>Lakehouse</td></tr>
<tr><td>Shortcut lakehouse</td><td>Lakehouse</td></tr>
<tr><td>KQL queryset</td><td>KQL database</td></tr>
</tbody></table></div>
<p>Item yang dibuat otomatis oleh lakehouse atau warehouse mengambil label dari lakehouse atau warehouse induknya itu, bukan dari yang lebih jauh di hulu.</p>
<h3>Waktu 2: item yang sudah ada berubah atau tersambung</h3>
<p>Item lama juga bisa berganti label. Fabric mengecek ulang saat kamu mengubah isinya, menyambungkannya ke sumber data, atau menghubungkannya ke item lain. Contoh: notebook berlabel General kamu sambungkan ke lakehouse Confidential lewat layar Fabric, lalu notebook itu jadi Confidential.</p>
<p>Ada batasnya untuk item di luar Power BI (misalnya notebook): kalau yang kamu lakukan cuma mengubah item, pengecekan baru terpicu lewat perubahan seperti nama atau deskripsi, dari menu tertentu.</p>
<h3>Waktu 3: data datang dari sumber yang sudah berlabel</h3>
<p>Sinta punya Azure SQL Database (layanan database SQL di cloud Microsoft) yang kolomnya sudah diberi label lewat Purview. Kalau semantic model menarik data dari sana, label itu bisa terbawa. Syaratnya ketat, dan sering keluar sebagai jebakan:</p>
<ul>
<li>Hanya <b>semantic model Power BI</b> yang bisa mewarisi dari sumber data. Lakehouse atau warehouse tidak.</li>
<li>Sumber yang didukung: Azure SQL Database, Azure Synapse Analytics (layanan data warehouse di Azure), dan file Excel di OneDrive atau SharePoint Online (penyimpanan file Microsoft 365).</li>
<li>Semantic model harus memakai Import mode. Direct Lake, DirectQuery, dan sambungan langsung (live connection) tidak didukung.</li>
<li>Sambungan lewat gateway (jembatan ke jaringan kantor atau jaringan virtual) tidak didukung.</li>
<li>Fitur ini dinyalakan lewat tenant setting, dan pemakainya butuh lisensi Pro atau PPU.</li>
</ul>
<p>Kalau beberapa sumber punya label berbeda, yang paling ketat yang dipakai. Pewarisan ini terulang setiap kali model di-refresh (dimuat ulang).</p>
<h3>Dua aturan yang berlaku di semua pewarisan otomatis</h3>
<ul>
<li>Label yang dipasang <b>manual</b> oleh orang tidak pernah ditimpa.</li>
<li>Label yang lebih ketat tidak pernah diganti dengan yang lebih longgar.</li>
</ul>
<p>Satu syarat lagi: labelnya harus diterbitkan untuk <b>pemilik item</b> yang akan menerima. Kalau tidak, pewarisannya diam-diam tidak terjadi.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Pisahkan dulu di kepala: soal tentang item <i>baru</i> (selalu mewarisi), item <i>lama</i> yang induknya diganti label (tergantung pengaturan downstream), atau label dari <i>database sumber</i> (hanya semantic model Import).</p></aside>`,
      ],
      cek: { q: "Azure SQL Database TokoKita sudah diberi label Confidential. Mana yang bisa mewarisi label itu dari sumbernya?", opsi: [
        { t: "Semantic model Power BI dalam Direct Lake yang membaca tabel salinannya di lakehouse.", kenapa: "Pewarisan dari sumber data tidak didukung untuk Direct Lake, dan modelnya tidak tersambung langsung ke database itu." },
        { t: "Lakehouse yang diisi setiap malam oleh Pipeline dari database tersebut.", kenapa: "Menggoda, tapi pewarisan dari sumber data hanya untuk semantic model. Lakehouse perlu label dengan cara lain." },
        { t: "Semantic model Power BI dalam Import mode yang tersambung ke database tersebut.", benar: true, kenapa: "Betul. Hanya semantic model, dan harus Import mode. Fiturnya juga harus dinyalakan di tenant setting." },
      ] },
      latihan: ["fabric-13-02"],
    },
    {
      title: "Label induk diganti, apakah anaknya ikut?",
      topik: "Downstream inheritance",
      cakup: ["1.12"],
      isi: [
        `<p>Semantic model penjualan sudah lama punya lima report di atasnya, semuanya berlabel General. Pagi ini tim memutuskan model itu sekarang Confidential. Kamu mengganti labelnya. Pertanyaannya: apakah lima report lama itu ikut berubah, atau harus diubah satu per satu?</p>
<p>Ini berbeda dari report yang baru dibuat. Report lama sudah ada, jadi butuh jalan lain: label yang dipasang di induk “mengalir ke bawah” ke item yang dibangun darinya. Aliran ini disebut <dfn>downstream inheritance</dfn> (pewarisan ke hilir). Contoh arah hilirnya: dari semantic model ke report, dari report ke dashboard.</p>
<h3>Dua mode</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Dengan persetujuan pengguna</th><th>Otomatis penuh</th></tr></thead><tbody>
<tr><td>Yang dilihat pemasang label</td><td>Ada kotak centang di samping pilihan label. Bawaannya sudah tercentang.</td><td>Tidak ada kotak centang.</td></tr>
<tr><td>Kapan label mengalir</td><td>Kalau kotaknya dibiarkan tercentang.</td><td>Setiap kali label dipasang pada induk.</td></tr>
<tr><td>Syarat per item turunan</td><td>Dua hal, dicek per item turunan. (1) Kamu boleh mengedit item itu (Admin, Member, atau Contributor di workspace-nya). (2) Kamu berhak mengganti label lamanya. Contoh: di report tempat kamu cuma Viewer, label tidak berubah.</td><td>Izin edit dan hak pada label lama tidak diperiksa.</td></tr>
</tbody></table></div>
<p>Kalau kotak centangnya kamu hilangkan, label tidak mengalir ke mana pun.</p>
<p>Mode mana yang berlaku ditentukan administrator lewat tenant setting <b>Automatically apply sensitivity labels to downstream content</b>. Ada satu hal yang perlu kamu tahu: halaman resminya menyebut mode persetujuan sebagai bawaan, tetapi halaman yang sama juga menulis bahwa tenant setting otomatis penuh itu menyala secara bawaan begitu label diaktifkan. Dua kalimat itu tidak cocok. Kalau menyangkut tenant sungguhan, buka setting-nya dan lihat sendiri.</p>
<h3>Batas-batas yang sering jadi soal</h3>
<ul>
<li>Paling banyak <b>80 item</b> turunan. Kalau lebih dari 80, pewarisan ke hilir <b>tidak terjadi sama sekali</b>. Hanya item yang kamu pasangi label yang berubah.</li>
<li>Label yang dipasang manual di item turunan tidak ditimpa.</li>
<li>Label di item turunan tidak pernah diganti dengan yang lebih longgar.</li>
<li>Label yang berasal dari sumber data hanya mengalir otomatis ke hilir kalau mode otomatis penuh menyala.</li>
</ul>
<h3>Hitung sendiri</h3>
<p>Semantic model berlabel General punya empat report:</p>
<div class="tw"><table class="t"><thead><tr><th>Report</th><th>Label sekarang</th><th>Cara dipasang</th></tr></thead><tbody>
<tr><td>R1</td><td>General</td><td>Otomatis (warisan)</td></tr>
<tr><td>R2</td><td>Public</td><td>Manual</td></tr>
<tr><td>R3</td><td>Highly Confidential</td><td>Otomatis (warisan)</td></tr>
<tr><td>R4</td><td>belum ada</td><td>Belum dipasang</td></tr>
</tbody></table></div>
<p>Kamu memasang Confidential pada model, mode otomatis penuh. Urutan ketat di organisasi ini: Public, General, Confidential, Highly Confidential. Report mana yang menjadi Confidential?</p>
<details><summary>Lihat jawabannya</summary><p>R1 dan R4. R2 dipasang manual, jadi dibiarkan Public walau lebih longgar. R3 sudah lebih ketat, jadi tidak diturunkan.</p></details>
<h3>Item Fabric juga ikut?</h3>
<div class="tw"><table class="t"><thead><tr><th>Arah aliran</th><th>Didukung?</th></tr></thead><tbody>
<tr><td>Item Power BI ke item Power BI</td><td>Ya</td></tr>
<tr><td>Item Fabric ke item Fabric</td><td>Ya</td></tr>
<tr><td>Item Fabric ke item Power BI</td><td>Ya</td></tr>
<tr><td>Item Power BI ke item Fabric</td><td>Tidak</td></tr>
</tbody></table></div>`,
      ],
      cek: { q: "Sebuah semantic model punya 120 report turunan. Kamu mengganti labelnya menjadi Confidential dalam mode otomatis penuh. Apa yang terjadi?", opsi: [
        { t: "Hanya 80 report pertama yang menjadi Confidential, sisanya harus diubah manual.", kenapa: "Batasnya bukan potongan. Begitu jumlahnya lewat 80, tidak ada satu pun item turunan yang mendapat label lewat jalur ini." },
        { t: "Hanya semantic model yang berubah; tidak ada report yang ikut.", benar: true, kenapa: "Betul. Batasnya 80 item. Kalau terlewati, pewarisan ke hilir batal seluruhnya." },
        { t: "Semua 120 report berubah, karena mode otomatis penuh tidak punya batas.", kenapa: "Mode otomatis penuh melewati pemeriksaan izin, tetapi batas 80 item tetap ada." },
      ] },
      latihan: ["fabric-13-03"],
    },
    {
      title: "Bagaimana supaya tidak ada item yang lolos tanpa label?",
      topik: "Default label policy dan mandatory label policy",
      cakup: ["1.12"],
      isi: [
        `<p>Sebulan setelah label diperkenalkan, kamu menghitung: dari 40 item baru, cuma 12 yang diberi label. Bukan karena orang membangkang. Mereka lupa. Mengingatkan lewat pesan grup sudah dicoba, hasilnya sama.</p>
<p>Ada dua cara yang tidak bergantung pada ingatan orang. Dua-duanya berupa aturan yang dipasang tim keamanan di Purview.</p>
<h3>Cara pertama: isi otomatis</h3>
<p>Kalau orang tidak memilih, sistem yang memilihkan. Item baru langsung mendapat label yang sudah ditetapkan, misalnya General. Aturan ini namanya <dfn>default label policy</dfn> (aturan label bawaan). Item lama yang belum berlabel juga kebagian ketika diubah.</p>
<p>Perubahan apa yang memicunya berbeda menurut jenis item:</p>
<ul>
<li>Item Power BI: perubahan apa pun. Contoh: kamu ganti judul atau isi report lama, labelnya terpasang.</li>
<li>Item Fabric lain (lakehouse, pipeline, dan seterusnya): hanya perubahan keterangan seperti nama atau deskripsi, lewat menu kecil di bagian atas item. Contoh: ganti deskripsi lakehouse memicu label, menambah tabel di dalamnya tidak.</li>
<li>Item Fabric yang dibuat lewat jalur tanpa kotak dialog pembuatan yang jelas tidak mendapat label bawaan.</li>
</ul>
<h3>Cara kedua: paksa memilih</h3>
<p>Di sini sistem tidak memilihkan. Orang tidak bisa menyimpan item baru, atau menyimpan perubahan pada item yang belum berlabel, sebelum memilih label. Ini <dfn>mandatory label policy</dfn> (aturan label wajib). Label yang sudah terpasang juga tidak bisa dibuang.</p>
<p>Halaman aturan label wajib menulis bahwa semua jenis item didukung <b>kecuali</b>:</p>
<ul>
<li>Scorecard (item Power BI untuk melacak target)</li>
<li>Dataflow Gen1</li>
<li>Dataflow Gen2</li>
<li>Semantic model streaming dan dataflow streaming</li>
</ul>
<p>Halaman lain tentang perlindungan informasi menulis lebih ketat: penegakannya saat ini penuh hanya untuk item Power BI, dan untuk lakehouse, pipeline, serta warehouse item masih bisa disimpan tanpa label. Jadi jangan menjanjikan ke Bu Ratna bahwa aturan ini menutup semua celah di item Fabric.</p>
<h3>Siapa yang tidak kena</h3>
<p>Dua aturan ini sama-sama <b>tidak berlaku</b> untuk:</p>
<ul>
<li><b>Service principal</b> (identitas milik aplikasi, bukan orang).</li>
<li><b>API</b> (program yang memanggil Fabric lewat alamat web).</li>
<li><b>Tamu B2B</b>, yaitu pengguna dari organisasi lain yang diundang lewat Microsoft Entra B2B.</li>
</ul>
<p>Artinya, item yang dibuat script tengah malam bisa lahir tanpa label.</p>
<h3>Mana yang dipilih?</h3>
<div class="tw"><table class="t"><thead><tr><th>Kalau maunya</th><th>Pakai</th></tr></thead><tbody>
<tr><td>Tidak mengganggu orang, asal semua item baru punya tanda minimal.</td><td>Default label policy</td></tr>
<tr><td>Orang sadar memilih sendiri, tidak asal General.</td><td>Mandatory label policy</td></tr>
<tr><td>Item turunan ikut label induknya.</td><td>Pewarisan, bukan dua aturan ini.</td></tr>
</tbody></table></div>
<p>Dua aturan untuk Fabric dan Power BI ini terpisah dari aturan serupa untuk file dan email. Kalau seseorang terkena beberapa aturan penerbitan label sekaligus, label bawaannya diambil dari aturan berprioritas tertinggi. Administrator Microsoft 365 memilih label bawaan di portal Purview; keduanya juga bisa diatur lewat PowerShell (baris perintah Microsoft).</p>`,
      ],
      cek: { q: "TokoKita mewajibkan label lewat mandatory label policy. Sebuah program dengan service principal membuat lakehouse baru lewat API setiap malam. Apa yang terjadi?", opsi: [
        { t: "Pembuatan gagal setiap malam, karena program tidak bisa memilih label dari menu.", kenapa: "Masuk akal kalau aturannya berlaku untuk semua, tapi service principal dan API memang tidak terkena." },
        { t: "Lakehouse dibuat tanpa dipaksa berlabel, karena aturan ini tidak berlaku untuk program.", benar: true, kenapa: "Betul. Service principal dan API tidak tunduk pada default maupun mandatory label policy. Kalau perlu label, pasang dari program itu sendiri." },
        { t: "Lakehouse otomatis mendapat label paling ketat sampai seorang Admin menggantinya.", kenapa: "Tidak ada perilaku seperti itu. Aturan wajib meminta orang memilih, dan program tidak diminta apa-apa." },
      ] },
      latihan: ["fabric-13-04"],
    },
    {
      title: "Siapa saja boleh mencopot cap Confidential?",
      topik: "Protected label: siapa yang boleh mengganti atau membuang label",
      cakup: ["1.12"],
      isi: [
        `<p>Seorang Contributor kesal karena tidak bisa mengirim file keluar kantor. Ia berpikir, “Gampang, labelnya saya ganti jadi General dulu.” Kalau label boleh diganti siapa saja yang punya izin edit, cap rahasia tadi tidak ada artinya.</p>
<p>Untuk label yang penting, tim keamanan bisa menempelkan aturan hak pemakaian di Purview: siapa boleh membuka, mengubah, menyalin, dan seterusnya. Label yang membawa aturan perlindungan seperti ini disebut <dfn>protected label</dfn>.</p>
<h3>Apa yang diproteksi di Fabric?</h3>
<p>Perhatikan baik-baik, karena ini jebakan favorit. Di Fabric dan layanan Power BI, protected label <b>hanya</b> mengatur siapa yang boleh <b>mengganti atau membuang label itu</b>. Ia tidak membatasi siapa yang boleh membuka isinya. Orang dengan izin baca tetap bisa membaca.</p>
<p>Untuk bisa mengganti atau membuangnya, seseorang harus salah satu dari ini:</p>
<ul>
<li>Orang yang memasang label itu (dokumentasi menyebutnya RMS owner; RMS adalah layanan pengelola hak pakai di balik label).</li>
<li>Pemegang hak <b>OWNER</b> pada label.</li>
<li>Pemegang hak <b>EXPORT</b>.</li>
<li>Pemegang hak <b>EDIT</b> <i>dan</i> <b>EDITRIGHTSDATA</b> (dua-duanya).</li>
</ul>
<p>Hak-hak ini diberikan lewat aturan label di Purview, bukan lewat peran workspace.</p>
<h3>Coba tebak</h3>
<p>Label Confidential pada <code>wh_gold</code> dipasang manual oleh Bayu.</p>
<div class="tw"><table class="t"><thead><tr><th>Orang</th><th>Hak pada label</th><th>Bisa mengganti label?</th></tr></thead><tbody>
<tr><td>Bayu</td><td>Pemasang label</td><td>Bisa</td></tr>
<tr><td>Dimas</td><td>EDIT saja</td><td>Tidak</td></tr>
<tr><td>Sinta</td><td>EXPORT</td><td>Bisa</td></tr>
<tr><td>Kamu</td><td>EDIT dan EDITRIGHTSDATA</td><td>Bisa</td></tr>
</tbody></table></div>
<p>Kalau label yang sama menempel lewat pewarisan otomatis, baris Dimas berubah menjadi “Bisa”. Baris Bayu juga tidak berlaku lagi, karena label seperti itu tidak punya “pemasang”.</p>
<h3>Kalau labelnya menempel sendiri</h3>
<p>Label hasil pewarisan otomatis tidak dipasang oleh siapa pun. Tidak ada “pemasang” yang dijamin bisa membuangnya. Karena itu syaratnya dilonggarkan: cukup punya <b>salah satu</b> dari OWNER, EXPORT, atau EDIT saja.</p>
<p>Kalau tetap tidak ada orang yang punya hak itu, label tersebut tidak bisa diganti siapa pun, dan akses ke item bisa terancam. Fabric administrator bisa mencegahnya dengan menyalakan tenant setting <b>Allow workspace admins to override automatically applied sensitivity labels</b>: Admin workspace boleh menimpa label yang dipasang otomatis.</p>
<h3>Bedanya di Power BI Desktop</h3>
<p>Di aplikasi Power BI Desktop, protected label berbuat lebih jauh: isi file .pbix <b>dienkripsi</b> (diacak sehingga hanya orang berhak yang bisa membukanya). Jadi di file, label mengatur akses isi. Di item Fabric, tidak.</p>
<aside class="soal"><p><b>Di soal ujian.</b> “Who can change or remove the label” mengarah ke hak pakai label (protected label). “Who can open the item” mengarah ke peran, izin item, atau aturan proteksi khusus di Purview. Jangan tertukar.</p></aside>`,
      ],
      cek: { q: "Sebuah warehouse berlabel protected yang dipasang manual oleh Bayu. Sinta punya peran Contributor di workspace, tetapi tidak punya hak apa pun pada label itu. Apa yang bisa Sinta lakukan?", opsi: [
        { t: "Membaca datanya sesuai izinnya, tetapi tidak bisa mengganti atau membuang labelnya.", benar: true, kenapa: "Betul. Protected label di Fabric menjaga label, bukan isi item. Hak baca Sinta datang dari perannya." },
        { t: "Mengganti labelnya, karena peran Contributor memberi izin edit pada warehouse.", kenapa: "Izin edit cukup untuk label biasa. Protected label menambah syarat: pemasang label atau hak pakai tertentu." },
        { t: "Tidak bisa membuka warehouse sama sekali, karena tidak ada di daftar hak label.", kenapa: "Di Fabric, protected label tidak memblokir akses isi. Pemblokiran semacam itu butuh protection policy." },
      ] },
      latihan: ["fabric-13-06"],
    },
    {
      title: "Kalau label harus benar-benar mengunci pintu",
      topik: "Protection policy dari Purview",
      cakup: ["1.12"],
      isi: [
        `<p>Bu Ratna mendengar penjelasanmu lalu bilang, “Saya maunya yang berlabel Confidential itu cuma bisa dibuka tim data. Orang lain tidak, walaupun mereka anggota workspace.” Label biasa tidak sanggup. Protected label juga tidak.</p>
<p>Yang sanggup adalah aturan tambahan di Purview, namanya <dfn>protection policy</dfn> (kebijakan proteksi). Setiap aturan diikat ke satu label. Isinya daftar pengguna dan grup yang boleh tetap memakai izinnya pada item berlabel itu. <b>Semua orang lain diblokir.</b></p>
<h3>Baca kalimatnya pelan-pelan</h3>
<p>Aturan ini tidak <i>memberi</i> izin. Ia membiarkan orang yang terdaftar <i>mempertahankan</i> izin yang sudah mereka punya. Contoh:</p>
<div class="tw"><table class="t"><thead><tr><th>Orang</th><th>Izin pada lh_silver</th><th>Di daftar aturan?</th><th>Hasil setelah aturan aktif</th></tr></thead><tbody>
<tr><td>Kamu</td><td>Contributor</td><td>Ya</td><td>Tetap bisa</td></tr>
<tr><td>Dimas</td><td>Viewer</td><td>Tidak</td><td>Diblokir</td></tr>
<tr><td>Sinta</td><td>Tidak punya izin</td><td>Ya</td><td>Tetap tidak punya izin</td></tr>
</tbody></table></div>
<h3>Pengecualian: pemasang label</h3>
<p>Orang yang terakhir memasang label itu (label issuer) tidak diblokir dari item tersebut, walau namanya tidak ada di daftar. Kalau label pada item Fabric menempel otomatis dan tidak ada pemasangnya, pembuat item tidak ikut dibatasi.</p>
<h3>Syarat membuatnya</h3>
<ul>
<li>Pembuatnya minimal punya peran <b>Information Protection Admin</b> di Purview.</li>
<li>Labelnya harus dibuat dengan cakupan <b>Files &amp; other data assets</b> (file dan aset data) dan pengaturan proteksinya menyertakan <b>Control access</b> (kendali akses). Tidak semua label bisa dipakai.</li>
<li>Tenant setting <b>Allow users to apply sensitivity labels for content</b> menyala.</li>
</ul>
<h3>Cakupan dan batas</h3>
<div class="tw"><table class="t"><thead><tr><th>Hal</th><th>Aturannya</th></tr></thead><tbody>
<tr><td>Item yang didukung</td><td>Semua item Fabric asli (lakehouse, notebook, pipeline, dan seterusnya) serta semantic model. Report dan dashboard belum.</td></tr>
<tr><td>Jumlah aturan</td><td>Paling banyak 50 protection policy.</td></tr>
<tr><td>Anggota per aturan</td><td>Paling banyak 100 pengguna dan grup.</td></tr>
<tr><td>Tamu</td><td>Pengguna tamu atau luar organisasi tidak didukung.</td></tr>
<tr><td>Waktu mulai berlaku</td><td>Bisa sampai 24 jam setelah dibuat.</td></tr>
<tr><td>Alat rilis (dibahas di bab berikutnya)</td><td>Alat pemindah item antar-workspace dan penyimpan riwayat versi kode tidak memakai aturan ini. Keduanya hanya melihat izin workspace. Contoh: orang yang diblokir label tetapi punya izin workspace tidak dibatasi aturan ini di alat tersebut.</td></tr>
</tbody></table></div>
<p>Mau tahu siapa saja yang tertahan? Buka item di OneLake catalog lalu tab <b>Permissions</b>. Tab itu terlihat oleh Admin dan Member workspace, dan menandai orang yang dibatasi protection policy.</p>
<h3>Kapan dipakai, kapan tidak</h3>
<div class="tw"><table class="t"><thead><tr><th>Kalau kebutuhannya begini</th><th>Pakai</th></tr></thead><tbody>
<tr><td>Satu lakehouse hanya untuk tiga orang.</td><td>Atur peran workspace dan izin item. Tidak perlu aturan Purview.</td></tr>
<tr><td>Semua item berlabel Confidential di mana pun harus terbatas pada tim tertentu.</td><td>Protection policy.</td></tr>
<tr><td>Cukup mencegah orang menurunkan label.</td><td>Protected label.</td></tr>
</tbody></table></div>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira protection policy menambah orang baru yang boleh membuka item. Ia hanya menyaring. Yang tidak punya izin tetap tidak punya.</p></aside>`,
      ],
      cek: { q: "Protection policy untuk label Confidential mengizinkan grup Tim Data saja. Bayu, bukan anggota grup itu, memasang label Confidential pada sebuah notebook miliknya. Bisakah Bayu membuka notebook itu?", opsi: [
        { t: "Tidak, karena semua orang di luar Tim Data diblokir tanpa kecuali.", kenapa: "Ada satu kecuali: orang yang memasang label itu tidak diblokir." },
        { t: "Tidak, sampai 24 jam berlalu dan aturan selesai memeriksa item tersebut.", kenapa: "Jeda 24 jam menyangkut kapan aturan mulai berlaku, bukan syarat pemasang label untuk bisa masuk." },
        { t: "Ya, karena orang yang memasang label itu tidak terkena aturannya.", benar: true, kenapa: "Betul. Label issuer tidak diblokir walau tidak tercantum di aturan." },
      ] },
      latihan: ["fabric-13-08"],
    },
    {
      title: "File sudah keluar dari Fabric, capnya masih ikut?",
      topik: "Label dan enkripsi saat data diekspor",
      cakup: ["1.12"],
      isi: [
        `<p>Dimas mengekspor tabel pelanggan dari report berlabel Confidential. Sekali ke Excel, sekali lagi ke CSV. Dua file itu ia taruh di flashdisk. Kalau flashdisk-nya hilang, apa yang masih melindungi datanya?</p>
<p>Jawabannya beda untuk dua file itu. File Excel membawa capnya. File CSV cuma deretan teks, tidak punya tempat untuk menyimpan cap.</p>
<h3>Jalur yang membawa label</h3>
<p>Di jalur ekspor di bawah, label ikut terbawa ke file. Kalau label itu dibuat dengan enkripsi di Purview, pengunciannya ikut juga. Contoh: ekspor report Confidential ke Excel, file Excel-nya juga Confidential.</p>
<ul>
<li>Ekspor ke <b>Excel</b>, <b>PDF</b>, dan <b>PowerPoint</b>.</li>
<li><b>Analyze in Excel</b> dari Fabric, yaitu mengunduh file Excel yang tetap tersambung ke semantic model.</li>
<li><b>PivotTable</b> di Excel yang tersambung langsung ke semantic model, untuk pengguna Microsoft 365 E3 ke atas.</li>
<li><b>Download</b> menjadi file Power BI Desktop (<code>.pbix</code>) dari Fabric.</li>
</ul>
<p>Enkripsi artinya isi file diacak, dan hanya orang yang diberi hak oleh label yang bisa membukanya. Jadi kalau label Confidential TokoKita mengenkripsi, file Excel di flashdisk tadi tidak terbaca oleh penemunya.</p>
<h3>Jalur yang tidak membawa label</h3>
<div class="tw"><table class="t"><thead><tr><th>Jalur</th><th>Yang terjadi</th></tr></thead><tbody>
<tr><td>Ekspor ke <code>.csv</code> atau <code>.txt</code></td><td>Kendali akses dari label tidak didukung. File bisa dibaca siapa saja.</td></tr>
<tr><td>Data diakses dari tenant lain, misalnya lewat external data sharing (berbagi data ke organisasi lain)</td><td>Kendali akses dari label tidak didukung.</td></tr>
<tr><td>Ekspor dari item non-Power BI, misalnya KQL queryset</td><td>Saat ini tidak ada yang membawa label ke file hasil. Kalau itemnya berlabel, muncul peringatan.</td></tr>
</tbody></table></div>
<p>Jadi pewarisan label saat ekspor saat ini berlaku untuk item Power BI di jalur yang didukung saja.</p>
<h3>Protected .pbix: boleh apa?</h3>
<p>Seorang yang bisa membuka file .pbix terenkripsi dengan hak terbatas (lihat, ubah, simpan, salin) tetap dibatasi:</p>
<ul>
<li>Tidak bisa mengekspor ke format yang tidak mendukung label, misalnya CSV.</li>
<li>Tidak bisa menyimpan sebagai PBIP atau PBIT (dua format proyek dan templat Power BI).</li>
<li>Tidak bisa mengganti label pada file.</li>
<li>Hanya bisa menerbitkan ulang ke workspace asal file itu.</li>
</ul>
<aside class="soal"><p><b>Di soal ujian.</b> Kalau soal meminta data tetap terlindungi setelah keluar dari Fabric, lihat formatnya. Excel, PDF, dan PowerPoint: label ikut. CSV dan teks: tidak. Dan ingat enkripsi hanya ada kalau label itu memang dibuat dengan enkripsi.</p></aside>`,
      ],
      cek: { q: "Label Confidential TokoKita mengenkripsi file. Dimas harus mengirim data ke akuntan internal dan datanya harus tetap terlindungi di laptop si akuntan. Ekspor mana yang memenuhi itu?", opsi: [
        { t: "Ekspor ke CSV, karena file teks paling kecil dan labelnya tersimpan di nama file.", kenapa: "CSV tidak menyimpan label atau enkripsi apa pun. Nama file tidak melindungi isinya." },
        { t: "Ekspor ke Excel dari report, karena label dan enkripsinya ikut dengan file.", benar: true, kenapa: "Betul. Excel adalah jalur ekspor yang didukung, jadi perlindungan label menempel pada file." },
        { t: "Salin tabel ke file .txt, karena file itu tetap diperiksa oleh Fabric saat dibuka.", kenapa: "Begitu file teks ada di laptop, Fabric tidak memeriksa apa pun. Format itu tidak didukung." },
      ] },
      latihan: ["fabric-13-09"],
    },
    {
      title: "Lima tabel bernama penjualan, mana yang benar?",
      topik: "Endorsement: Promoted, Certified, Master data",
      cakup: ["1.13"],
      isi: [
        `<p>Bu Ratna butuh angka penjualan cepat-cepat. Dimas mencari “sales” dan menemukan lima item: <code>sales_test</code>, <code>sales_v2</code>, <code>sales_final</code>, <code>sales_dimas_coba</code>, dan <code>wh_gold</code>. Ia memilih <code>sales_final</code>, karena namanya paling meyakinkan. Ternyata itu salinan lama yang masih memasukkan pesanan batal.</p>
<p>Nama tidak bisa dipercaya. Yang dibutuhkan Dimas adalah tanda dari orang yang tahu: “Yang ini boleh dipakai.” Fabric punya lencana untuk itu, disebut <dfn>endorsement</dfn>. Item yang punya lencana tampil dengan tandanya, dan di sebagian daftar ditaruh paling atas.</p>
<h3>Tiga lencana, tiga kekuatan suara</h3>
<p>Lencana pertama artinya, “Pembuatnya merasa ini sudah siap dibagikan.” Ia disebut <dfn>Promoted</dfn>. Siapa pun yang punya <b>izin tulis</b> (write) pada item boleh memasangnya, termasuk pemilik item.</p>
<p>Lencana kedua lebih berat: “Peninjau resmi organisasi sudah memeriksanya, dan ini memenuhi standar mutu kita.” Namanya <dfn>Certified</dfn>. Siapa pun boleh <i>meminta</i> sertifikasi, tetapi yang boleh memasangnya hanya orang yang ditunjuk Fabric administrator.</p>
<p>Lencana ketiga untuk data yang dianggap satu-satunya sumber kebenaran, misalnya daftar pelanggan atau kode produk. Ini <dfn>Master data</dfn>. Pemasangnya juga hanya orang yang ditunjuk Fabric administrator.</p>
<div class="tw"><table class="t"><thead><tr><th>Lencana</th><th>Arti singkat</th><th>Siapa yang boleh memasang</th><th>Item yang bisa</th></tr></thead><tbody>
<tr><td>Promoted</td><td>Siap dibagikan dan dipakai ulang.</td><td>Siapa pun yang punya izin tulis pada item.</td><td>Semua item Fabric dan Power BI, kecuali dashboard Power BI.</td></tr>
<tr><td>Certified</td><td>Lolos standar mutu organisasi, bisa diandalkan.</td><td>Peninjau yang ditunjuk administrator, dan tetap butuh izin tulis.</td><td>Semua item Fabric dan Power BI, kecuali dashboard Power BI.</td></tr>
<tr><td>Master data</td><td>Sumber data inti yang dianggap benar.</td><td>Orang yang ditunjuk administrator, dan tetap butuh izin tulis.</td><td>Hanya item yang berisi data, misalnya lakehouse dan semantic model.</td></tr>
</tbody></table></div>
<p>Di TokoKita: kamu mempromosikan semantic model penjualan yang baru. Setelah Bayu, sebagai peninjau yang ditunjuk, memeriksanya, <code>wh_gold</code> mendapat Certified. Lakehouse yang menyimpan daftar pelanggan resmi mendapat Master data.</p>
<h3>Endorsement bukan label kerahasiaan</h3>
<p>Dua-duanya berupa tanda di item, jadi sering tertukar.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Endorsement</th><th>Sensitivity label</th></tr></thead><tbody>
<tr><td>Pertanyaannya</td><td>Bisakah item ini dipercaya?</td><td>Seberapa rahasia isinya?</td></tr>
<tr><td>Asalnya</td><td>Fabric.</td><td>Microsoft Purview.</td></tr>
<tr><td>Contoh</td><td>Certified</td><td>Confidential</td></tr>
</tbody></table></div>
<p>Satu item bisa sekaligus Certified dan Confidential. Lencana juga tidak memberi siapa pun hak membuka item: Certified tidak berarti semua orang boleh membacanya.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira Admin workspace otomatis boleh memasang Certified. Peran workspace tidak cukup. Harus ditunjuk oleh Fabric administrator.</p></aside>`,
      ],
      cek: { q: "Kamu pemilik sebuah lakehouse dan punya izin tulis, tetapi tidak ditunjuk sebagai peninjau. Lencana mana yang bisa kamu pasang sendiri?", opsi: [
        { t: "Promoted saja.", benar: true, kenapa: "Betul. Promoted cukup dengan izin tulis. Certified dan Master data butuh penunjukan." },
        { t: "Promoted dan Certified.", kenapa: "Certified hanya untuk orang yang ditunjuk Fabric administrator, walau kamu pemiliknya." },
        { t: "Ketiganya, karena pemilik item.", kenapa: "Menjadi pemilik tidak membuatmu peninjau resmi. Certified dan Master data tetap terkunci." },
      ] },
      latihan: ["fabric-13-11"],
    },
    {
      title: "Tombol Certified abu-abu, lalu harus ke mana?",
      topik: "Memasang, meminta, dan menyalakan sertifikasi",
      cakup: ["1.13"],
      isi: [
        `<p>Kamu yakin <code>wh_gold</code> sudah rapi dan pantas disertifikasi. Kamu buka pengaturannya, dan tombol Certified abu-abu. Di bawahnya ada tautan kecil: <b>How do I get content certified</b>.</p>
<p>Itu bukan kesalahan. Kamu belum ditunjuk sebagai peninjau, jadi Fabric mengarahkanmu ke jalur permintaan.</p>
<h3>Memasang lencana</h3>
<ol>
<li>Buka workspace tempat item itu, lalu buka <b>settings</b> item.</li>
<li>Buka bagian <b>Endorsement</b>.</li>
<li>Pilih <b>Promoted</b>, <b>Certified</b>, atau <b>Master data</b>.</li>
<li>Pilih <b>Apply</b>.</li>
</ol>
<p>Untuk semantic model, saat mempromosikan atau mensertifikasi mungkin muncul kotak <b>Make discoverable</b>. Kalau dicentang, orang yang belum punya akses bisa menemukan model itu (lalu meminta akses), tanpa otomatis boleh membuka datanya.</p>
<h3>Meminta, kalau kamu bukan peninjau</h3>
<p>Buka pengaturan item, bagian Endorsement, lalu klik tautan <b>How do I get content certified</b> atau <b>How do I get content endorsed as Master data</b>. Tautan itu membawa ke petunjuk yang disediakan organisasimu. Kalau kamu malah dikembalikan ke halaman dokumentasi, artinya administrator belum mengisi petunjuk apa pun, dan kamu perlu menghubungi Fabric administrator langsung.</p>
<h3>Lencana mana untuk kebutuhan mana</h3>
<div class="tw"><table class="t"><thead><tr><th>Kalau kebutuhannya begini</th><th>Pilih</th></tr></thead><tbody>
<tr><td>Report baru sudah bisa dipakai tim, belum perlu ditinjau siapa pun.</td><td>Promoted</td></tr>
<tr><td>Warehouse dipakai untuk angka resmi ke pemilik dan harus lolos pemeriksaan.</td><td>Certified</td></tr>
<tr><td>Daftar produk menjadi satu-satunya acuan kode produk.</td><td>Master data</td></tr>
<tr><td>Data harus ditandai rahasia.</td><td>Bukan lencana, tapi sensitivity label.</td></tr>
</tbody></table></div>
<p>Lencana bukan pekerjaan sekali jadi. Item yang berubah jauh setelah disertifikasi layak diperiksa ulang oleh peninjaunya. Itu kebiasaan yang saya sarankan, bukan aturan otomatis Fabric.</p>
<h3>Yang harus disiapkan administrator</h3>
<p>Certified dan Master data baru tersedia kalau Fabric administrator menyalakannya. Untuk sertifikasi, ia melakukan ini di tenant setting:</p>
<ul>
<li>Menyalakan sertifikasi.</li>
<li>Mengisi alamat dokumen aturan sertifikasi (opsional). Alamat ini menjadi tautan “Learn more” di pengaturan item.</li>
<li>Menentukan peninjau lewat <b>security group</b> (kelompok pengguna di Microsoft Entra ID). Nama orang satu per satu tidak bisa dimasukkan.</li>
<li>Bila perlu, memberi centang agar pengurus domain (orang yang mengelola satu bidang bisnis di Fabric) boleh mengganti pengaturan ini untuk bidangnya.</li>
</ul>
<p>Butir terakhir berarti tiap bidang bisnis bisa punya peninjau sendiri. Peninjau data keuangan tidak perlu menilai data gudang.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuk “only approved reviewers” atau “meets the organization's quality standards” mengarah ke Certified. “Single source of truth” atau “customer list / product codes” mengarah ke Master data. “Ready to share”, tanpa peninjau, mengarah ke Promoted.</p></aside>`,
      ],
      cek: { q: "Fabric administrator ingin tiga orang tertentu menjadi peninjau sertifikasi. Apa yang harus ia isi di pengaturan sertifikasi?", opsi: [
        { t: "Alamat email ketiga orang itu, satu per satu di kolom peninjau.", kenapa: "Kolom itu hanya menerima security group, bukan nama orang." },
        { t: "Peran Admin workspace untuk ketiga orang itu di workspace terkait.", kenapa: "Peran workspace tidak membuat seseorang menjadi peninjau sertifikasi." },
        { t: "Sebuah security group yang beranggotakan ketiga orang itu.", benar: true, kenapa: "Betul. Peninjau ditentukan lewat security group, lalu anggotanya boleh memakai tombol Certified." },
      ] },
      latihan: ["fabric-13-13"],
    },
    {
      title: "Di mana Dimas mencari data yang sudah diberi lencana?",
      topik: "OneLake catalog: Explore, Govern, Secure",
      cakup: ["1.13"],
      isi: [
        `<p>Lencananya sudah dipasang. Tapi Dimas masih membuka workspace satu per satu, mengira-ngira di mana data penjualan resmi disimpan. Lencana tidak ada gunanya kalau orang tidak menemukannya.</p>
<p>Tempat mencarinya adalah OneLake catalog: satu halaman pusat untuk menemukan item, melihat keadaan tata kelolanya, dan mengatur keamanannya. Buka lewat ikon OneLake di panel navigasi Fabric. Katalog ini juga tersedia di dalam Microsoft Teams dan Excel.</p>
<h3>Tiga tab</h3>
<div class="tw"><table class="t"><thead><tr><th>Tab</th><th>Untuk apa</th><th>Contoh di TokoKita</th></tr></thead><tbody>
<tr><td><b>Explore</b></td><td>Menemukan, menelusuri, dan memakai item. Terbuka secara bawaan.</td><td>Dimas memfilter item berlencana.</td></tr>
<tr><td><b>Govern</b></td><td>Melihat kesehatan tata kelola data yang kamu pegang, plus saran tindakan.</td><td>Kamu melihat berapa item belum berlabel.</td></tr>
<tr><td><b>Secure</b></td><td>Melihat dan mengatur peran workspace serta peran OneLake security dari satu tempat.</td><td>Bayu memeriksa siapa saja yang punya akses.</td></tr>
</tbody></table></div>
<h3>Explore: tempat lencana dipakai</h3>
<p>Daftar di Explore berisi item yang bisa kamu akses atau yang bisa kamu minta aksesnya. Kolomnya termasuk nama, jenis, pemilik, waktu refresh, lokasi (workspace), <b>Endorsement</b>, dan <b>Sensitivity</b>.</p>
<p>Ada filter siap pakai: <b>All Items</b>, <b>My items</b>, <b>Endorsed items</b>, dan <b>Favorites</b>. Di filter Endorsed items, item Certified ditaruh paling dulu, baru Promoted. Ada juga pemilih domain di atas, sehingga Dimas bisa melihat item Penjualan saja, dan pilihannya diingat di sesi berikutnya. Lalu ada filter menurut jenis item, workspace, dan tag (penanda buatan organisasi).</p>
<p>Dua jenis item bisa muncul walaupun kamu belum punya akses, supaya bisa kamu minta: semantic model yang dibuat discoverable, dan report yang model datanya melanggar aturan pencegahan kebocoran data yang membatasi akses.</p>
<h3>Govern: dua sudut pandang</h3>
<ul>
<li><b>My data estate</b>: hanya item yang bisa kamu edit (milikmu atau yang kamu punya izin tulisnya). Item yang cuma bisa kamu lihat tidak ikut.</li>
<li><b>All data in Fabric</b>: gambaran seluruh tenant. Ini untuk yang punya pandangan seluruh organisasi, seperti Fabric administrator. Datanya disegarkan sekali sehari, jadi perubahan bisa butuh sehari untuk kelihatan.</li>
</ul>
<p>Dari Govern kamu melihat berapa persen item yang berlabel, berapa yang sudah berlencana, dan rekomendasi perbaikan. Fitur ini sedang digelar bertahap per wilayah, jadi kalau belum ada, administrasinya masih lewat admin portal.</p>
<h3>Secure: siapa boleh apa</h3>
<p>Di Secure, halaman <b>View users</b> menampilkan orang dan peran mereka di banyak workspace sekaligus, dan <b>View security roles</b> menampilkan peran OneLake security. Untuk melihat data sebuah workspace, kamu perlu peran Admin atau Member di sana. Contributor dan Viewer hanya melihat informasi akses mereka sendiri.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Soal yang menanyakan “where can users find certified data” menunjuk ke OneLake catalog, tab Explore. “Improve governance” menunjuk ke Govern. “Manage security roles across items” menunjuk ke Secure.</p></aside>`,
      ],
      cek: { q: "Dimas ingin melihat semua item berlencana di organisasi yang bisa ia temukan, dengan yang paling terpercaya di atas. Ke mana?", opsi: [
        { t: "Tab Govern di OneLake catalog, lalu lihat kartu rekomendasi.", kenapa: "Govern tentang memperbaiki tata kelola data yang kamu pegang, bukan untuk menjelajah item." },
        { t: "Tab Explore di OneLake catalog, lalu pilih filter Endorsed items.", benar: true, kenapa: "Betul. Filter itu mengumpulkan item berlencana dari seluruh tenant yang bisa ditemukan, dengan Certified paling atas." },
        { t: "Tab Secure di OneLake catalog, lalu buka View security roles.", kenapa: "Secure mengurus peran dan akses, tidak menampilkan daftar item menurut lencana." },
      ] },
      latihan: ["fabric-13-15"],
    },
    {
      title: "Siapa yang mengubah ini, dan di mana kamu bisa mencarinya?",
      topik: "Audit log Fabric di Microsoft Purview Audit",
      cakup: ["1.14"],
      isi: [
        `<p>Selasa pagi, Dimas tidak bisa membuka report penjualan yang kemarin masih ada. Tidak ada pesan, tidak ada pengumuman. Bu Ratna bertanya, “Dihapus? Sama siapa?” Menebak-nebak dan menuduh orang di grup bukan jawaban.</p>
<p>Untungnya Fabric mencatat aktivitas pengguna: siapa melakukan apa, kapan, pada item mana. Catatan itu disebut <dfn>audit log</dfn>. Aktivitas Fabric masuk ke audit log Microsoft 365 yang sama dengan Exchange dan SharePoint, dan dibaca lewat Microsoft Purview (halaman <b>Audit</b>). Jadi bukan di workspace, dan bukan di Monitor hub.</p>
<h3>Siapa yang boleh membuka</h3>
<p>Yang penting: akses audit log datang dari <b>peran audit</b>, bukan dari peran workspace. Contoh: Admin workspace tanpa peran audit tidak bisa membukanya.</p>
<ul>
<li><b>View-Only Audit Logs</b>: cukup untuk mencari dan mengekspor.</li>
<li><b>Audit Logs</b>: bisa mencari juga. Versinya di pusat admin Exchange (pengaturan layanan email Microsoft 365) dipakai pula untuk menyalakan atau mematikan audit.</li>
</ul>
<p>Peran untuk mencari di portal diberikan di Purview, sedangkan untuk perintah PowerShell diberikan di pusat admin Exchange. Halaman Fabric hanya menyebut Audit Logs di Exchange Online.</p>
<h3>Cara mencari</h3>
<ol>
<li>Buka portal Microsoft Purview, pilih <b>Audit</b>.</li>
<li>Isi <b>Date and time range</b>. Bawaannya 7 hari terakhir, dalam UTC (waktu dunia; WIB adalah UTC+7).</li>
<li>Pilih aktivitas. Ada dua kolom: <b>Activities - friendly names</b> (pilih nama yang mudah dibaca dari daftar) dan <b>Activities - operations names</b> (ketik nama operasi persis; kalau salah ketik, hasilnya kosong).</li>
<li>Isi <b>Users</b> kalau mau membatasi ke orang tertentu. Kosong berarti semua pengguna dan akun layanan.</li>
<li>Isi <b>File, folder, or site</b> kalau mau mencari nama file, folder, atau alamat tertentu.</li>
<li>Pilih <b>Search</b>.</li>
</ol>
<p>Kalau filternya kamu gabungkan, hasilnya hanya yang cocok dengan <b>semua</b> syarat. Pencarian berjalan sebagai pekerjaan di latar belakang. Kamu boleh menutup browser, dan hasilnya disimpan 30 hari. Hasil bisa diekspor ke CSV, sampai 50.000 baris untuk paket dasarnya, Audit (Standard).</p>
<h3>Berapa lama catatannya disimpan?</h3>
<div class="tw"><table class="t"><thead><tr><th>Hal</th><th>Aturannya</th></tr></thead><tbody>
<tr><td>Bawaan untuk aktivitas Fabric</td><td>180 hari. Angka satu tahun yang sering disebut untuk lisensi E5 hanya bawaan untuk catatan Microsoft Entra ID, Exchange, SharePoint, dan OneDrive.</td></tr>
<tr><td>Lebih lama sampai 1 tahun</td><td>Pakai aturan retensi buatan sendiri, dan pengguna yang aktivitasnya dicatat harus berlisensi E5 atau tambahan yang setara.</td></tr>
<tr><td>Sampai 10 tahun</td><td>Butuh lisensi tambahan khusus retensi 10 tahun di atas E5.</td></tr>
<tr><td>Rentang pencarian di portal</td><td>Paling panjang 180 hari sekali cari.</td></tr>
</tbody></table></div>
<p>Catatan juga tidak muncul seketika. Untuk layanan inti Microsoft biasanya 60–90 menit, layanan lain bisa lebih lama, dan Microsoft tidak menjanjikan batas pasti. Jadi kalau penghapusannya baru lima menit lalu, jangan heran kalau belum ada.</p>
<aside class="soal"><p><b>Di soal ujian.</b> “Who deleted / shared / changed permissions” mengarah ke audit log di Purview. “Least privilege to search the audit log” mengarah ke <b>View-Only Audit Logs</b> (cukup untuk mencari), bukan peran workspace atau Fabric administrator.</p></aside>`,
      ],
      cek: { q: "Bayu adalah Admin di semua workspace TokoKita, tetapi halaman Audit di Purview tidak bisa ia buka. Apa yang kurang?", opsi: [
        { t: "Peran audit, misalnya Audit Logs, yang diberikan di luar Fabric.", benar: true, kenapa: "Betul. Akses ke audit log diberikan lewat peran audit di Purview atau Exchange Online, bukan peran workspace." },
        { t: "Peran Contributor di workspace yang itemnya hilang.", kenapa: "Bayu sudah Admin, lebih tinggi dari Contributor. Peran workspace tidak berpengaruh pada halaman Audit." },
        { t: "Izin Audit queries pada setiap warehouse.", kenapa: "Izin itu untuk catatan di dalam warehouse, bukan untuk halaman Audit di Purview." },
      ] },
      latihan: ["fabric-13-16"],
    },
    {
      title: "Kata kunci apa yang harus kamu ketik?",
      topik: "Nama operasi audit log dan bedanya dengan Monitor hub",
      cakup: ["1.14"],
      isi: [
        `<p>Halaman Audit terbuka. Kolom <b>Activities - operations names</b> minta nama operasi persis. “delete report” tidak menghasilkan apa-apa. Nama operasinya punya bentuk sendiri, satu kata tanpa spasi.</p>
<p>Daftar lengkapnya ada di halaman <b>Operation list</b> Fabric. Tidak perlu hafal semua. Yang sering dipakai seorang data engineer:</p>
<div class="tw"><table class="t"><thead><tr><th>Kalau mau tahu siapa yang…</th><th>Nama operasi</th></tr></thead><tbody>
<tr><td>membuat item</td><td><code>CreateArtifact</code></td></tr>
<tr><td>membuka atau membaca item</td><td><code>ReadArtifact</code> (untuk report Power BI: <code>ViewReport</code>)</td></tr>
<tr><td>mengubah item</td><td><code>UpdateArtifact</code></td></tr>
<tr><td>membagikan item</td><td><code>ShareArtifact</code></td></tr>
<tr><td>mengubah akses workspace</td><td><code>UpdateWorkspaceAccess</code> dan <code>UpdateFolderAccess</code> (dokumentasi menyebut yang kedua sebagai perubahan pengaturan akses workspace)</td></tr>
<tr><td>membuat atau mengubah peran OneLake security</td><td><code>CreateOrUpdateDataAccessRoles</code></td></tr>
<tr><td>memasang, mengganti, membuang label di item Power BI</td><td><code>SensitivityLabelApplied</code>, <code>SensitivityLabelChanged</code>, <code>SensitivityLabelRemoved</code></td></tr>
<tr><td>memberi lencana pada lakehouse atau item lain</td><td><code>SetLakehouseEndorsement</code>, <code>EditArtifactEndorsement</code></td></tr>
<tr><td>memindahkan item antar-workspace lewat jalur rilis bertahap</td><td><code>DeployAlmPipeline</code></td></tr>
<tr><td>menyambungkan workspace ke penyimpan versi kode, menyimpan perubahan ke sana, menarik perubahan darinya</td><td><code>ConnectToGit</code>, <code>CommitToGit</code>, <code>UpdateFromGit</code></td></tr>
</tbody></table></div>
<p>Kata <i>Artifact</i> di sini artinya item.</p>
<h3>Baca catatannya bersama</h3>
<p>Misalkan pencarian kemarin memberi empat baris ini (jamnya UTC):</p>
<div class="tw"><table class="t"><thead><tr><th>Jam</th><th>User</th><th>Operasi</th><th>Item</th></tr></thead><tbody>
<tr><td>01.10</td><td>Dimas</td><td><code>ReadArtifact</code></td><td>wh_gold</td></tr>
<tr><td>02.05</td><td>Sinta</td><td><code>ShareArtifact</code></td><td>lh_silver</td></tr>
<tr><td>02.30</td><td>Bayu</td><td><code>UpdateWorkspaceAccess</code></td><td>TokoKita-Prod</td></tr>
<tr><td>03.15</td><td>Sinta</td><td><code>UpdateArtifact</code></td><td>lh_silver</td></tr>
</tbody></table></div>
<p>Bu Ratna bertanya, “Siapa yang membagikan data pelanggan, dan jam berapa di sini?” Coba jawab dulu.</p>
<details><summary>Lihat jawabannya</summary><p>Baris <code>ShareArtifact</code> pada lh_silver: Sinta, pukul 02.05 UTC, yaitu 09.05 WIB. Baris <code>UpdateArtifact</code> jam 03.15 cuma perubahan item, bukan pembagian.</p></details>
<p>Jam UTC gampang bikin salah tuduh. Tambahkan 7 jam sebelum menceritakannya ke orang di Jakarta.</p>
<h3>Audit log atau Monitor hub?</h3>
<p>Ini pasangan yang paling sering tertukar.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Audit log</th><th>Monitor hub</th></tr></thead><tbody>
<tr><td>Menjawab</td><td>Siapa melakukan apa pada item?</td><td>Proses mana yang jalan, berhasil, atau gagal?</td></tr>
<tr><td>Contoh</td><td>Siapa yang menghapus lakehouse.</td><td>Pipeline jam 02.00 gagal.</td></tr>
<tr><td>Tempat</td><td>Microsoft Purview, halaman Audit.</td><td>Di dalam portal Fabric.</td></tr>
<tr><td>Butuh</td><td>Peran audit.</td><td>Akses ke item yang dipantau.</td></tr>
</tbody></table></div>
<p>Satu catatan lagi soal akses data. Membaca file lewat OneLake tidak lengkap tercatat di audit log Fabric. Untuk itu ada <b>OneLake diagnostics</b>: Admin workspace menyalakannya di pengaturan OneLake, dan catatan akses ditulis sebagai file JSON ke lakehouse pilihan. Sementara perubahan pengaturan OneLake, seperti peran keamanan atau pembagian item, tetap ada di audit log.</p>`,
      ],
      cek: { q: "Sebuah Pipeline gagal tadi malam dan Dimas ingin tahu di langkah mana. Ke mana ia mencari?", opsi: [
        { t: "Audit log di Purview, dengan operasi UpdateArtifact pada Pipeline tersebut.", kenapa: "Audit log mencatat tindakan orang pada item, bukan jalannya langkah-langkah di dalam Pipeline." },
        { t: "OneLake diagnostics, dengan membaca file JSON di lakehouse tujuan.", kenapa: "Itu catatan akses data ke OneLake, bukan status eksekusi Pipeline." },
        { t: "Monitor hub, karena di sana terlihat hasil setiap proses yang berjalan.", benar: true, kenapa: "Betul. Monitor hub untuk status proses. Audit log untuk siapa melakukan apa." },
      ] },
      latihan: ["fabric-13-18"],
    },
    {
      title: "Lakehouse hilang: DeleteArtifact-nya kok tidak ada?",
      topik: "Melacak item yang dihapus dan mencari lewat PowerShell",
      cakup: ["1.14"],
      isi: [
        `<p>Kamu mencari <code>DeleteArtifact</code> untuk mengetahui siapa yang menghapus lakehouse latihan kemarin. Kosong. Padahal lakehouse-nya jelas hilang. Apakah audit log-nya bolong?</p>
<p>Tidak. Fabric sekarang biasanya tidak langsung membuang item. Item yang dihapus masuk dulu ke <b>recycle bin</b> (tempat sampah) workspace. Pengaturannya bernama <i>item recovery</i>. Sekarang bawaannya menyala dengan masa simpan 3 hari, kecuali di tenant yang adminnya pernah sengaja mematikannya. Administrator bisa mengubah masa simpan dari 3 sampai 90 hari. Satu catatan: halaman resmi tentang workspace masih menandai recycle bin sebagai <b>preview</b> (masih uji coba, per Desember 2026), sama seperti yang kamu baca di <a href="#fabric-01">Bab 2</a>.</p>
<p>Akibatnya, penghapusan tercatat dengan nama berbeda:</p>
<div class="tw"><table class="t"><thead><tr><th>Kejadian</th><th>Item recovery menyala</th><th>Item recovery mati</th></tr></thead><tbody>
<tr><td>Pengguna menghapus item</td><td><code>ArtifactSoftDeleted</code></td><td><code>DeleteArtifact</code></td></tr>
<tr><td>Item dikembalikan dari recycle bin</td><td><code>ArtifactRecovered</code></td><td>Tidak bisa dikembalikan.</td></tr>
<tr><td>Item dibuang permanen (masa simpan habis atau dikosongkan)</td><td><code>DeleteArtifact</code></td><td>Tidak terjadi terpisah.</td></tr>
</tbody></table></div>
<p>Jadi untuk mencari <b>siapa yang menghapus</b>, masukkan <b>keduanya</b>: <code>ArtifactSoftDeleted</code> dan <code>DeleteArtifact</code>. Dan kalau masih dalam masa simpan, itemnya mungkin masih bisa dikembalikan: Contributor, Member, dan Admin workspace boleh memulihkan; hanya Admin yang boleh membuang permanen. Tidak semua jenis item mendukung ini. Lakehouse, warehouse, notebook, dan pipeline termasuk yang didukung.</p>
<h3>Runut satu kejadian</h3>
<p>Item recovery menyala dengan masa simpan 3 hari. Perhatikan urutan ini:</p>
<div class="tw"><table class="t"><thead><tr><th>Waktu</th><th>Yang terjadi</th><th>Yang tercatat</th></tr></thead><tbody>
<tr><td>Senin</td><td>Dimas menghapus lakehouse latihan.</td><td><code>ArtifactSoftDeleted</code></td></tr>
<tr><td>Selasa</td><td>Kamu memulihkannya dari recycle bin.</td><td><code>ArtifactRecovered</code></td></tr>
<tr><td>Rabu</td><td>Dimas menghapusnya lagi.</td><td><code>ArtifactSoftDeleted</code></td></tr>
<tr><td>Sabtu</td><td>Masa simpan habis, item dibuang.</td><td><code>DeleteArtifact</code></td></tr>
</tbody></table></div>
<p>Kalau kamu hanya mencari <code>DeleteArtifact</code>, yang terlihat cuma baris Sabtu, dan itu bukan tindakan Dimas menekan tombol hapus.</p>
<p>Sesudah dipulihkan, periksa pembagiannya. Item kembali dengan data dan pengaturannya, tetapi <b>izin share item tidak ikut dipulihkan</b>, jadi harus dibagikan ulang.</p>
<h3>Cari lewat baris perintah</h3>
<p>Kalau pencarian yang sama perlu diulang tiap minggu, pakai PowerShell. Sambungkan dulu ke Exchange Online, lalu jalankan perintah <code>Search-UnifiedAuditLog</code>:</p>
<pre class="file"><code>Search-UnifiedAuditLog -StartDate 11/1/2026 -EndDate 12/1/2026 -Operations ArtifactSoftDeleted,DeleteArtifact -ResultSize 5000</code></pre>
<p>Baca dari kiri. <code>-StartDate</code> dan <code>-EndDate</code> menentukan rentang: dari 1 November 00.00 sampai 1 Desember 00.00 waktu UTC, jadi seluruh bulan November. <code>-Operations</code> menyaring dua nama operasi sekaligus, dipisah koma. <code>-ResultSize 5000</code> meminta sampai 5.000 baris. Tanpa parameter itu, perintah ini hanya mengembalikan 100 baris pertama. Angka 5.000 adalah maksimumnya; untuk hasil lebih besar ada <code>-SessionCommand ReturnLargeSet</code> yang membaca bertahap sampai 50.000.</p>
<p>Ada juga <code>-UserIds</code> untuk membatasi ke akun tertentu.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Menyimpulkan “tidak ada yang menghapus” karena <code>DeleteArtifact</code> kosong. Saat item recovery menyala, penghapusan oleh orang tercatat sebagai <code>ArtifactSoftDeleted</code>.</p></aside>`,
      ],
      cek: { q: "Item recovery menyala. Seorang pengguna menghapus notebook 10 menit lalu, dan audit record-nya sudah masuk. Nama operasi mana yang kamu cari?", opsi: [
        { t: "DeleteArtifact, karena itu nama untuk setiap penghapusan item.", kenapa: "Saat item recovery menyala, DeleteArtifact baru dicatat ketika item dibuang permanen." },
        { t: "ArtifactSoftDeleted, karena item baru masuk ke recycle bin.", benar: true, kenapa: "Betul. Tindakan menghapus oleh pengguna tercatat sebagai soft delete." },
        { t: "ArtifactRecovered, karena item masih bisa dipulihkan.", kenapa: "Operasi itu dicatat saat item benar-benar dipulihkan, bukan saat dihapus." },
      ] },
      latihan: ["fabric-13-17"],
    },
    {
      title: "Siapa yang menjalankan GRANT itu?",
      topik: "SQL audit logs: menyalakan dan memilih kejadian",
      cakup: ["1.14"],
      isi: [
        `<p>Seminggu lalu seorang analis mendadak bisa membaca tabel gaji di <code>wh_gold</code>. Seseorang pasti menjalankan <code>GRANT</code>. Kamu cari di Purview, dan yang ada cuma aktivitas tingkat item. Perintah SQL di dalam warehouse tidak kelihatan di sana.</p>
<p>Warehouse punya buku catatan sendiri untuk kejadian di dalam database: percobaan login, perubahan izin, perubahan skema, sampai akses data. Namanya <dfn>SQL audit logs</dfn>. Berlaku untuk Warehouse dan SQL analytics endpoint. Satu hal yang menentukan: <b>bawaannya mati</b>. Kalau belum pernah dinyalakan, kejadian minggu lalu tidak tercatat, dan tidak bisa dibuat mundur.</p>
<h3>Menyalakannya</h3>
<ol>
<li>Di workspace, buka <b>Settings</b> pada warehouse.</li>
<li>Pilih halaman <b>SQL audit logs</b>.</li>
<li>Nyalakan <b>Save events to SQL audit logs</b>.</li>
<li>Di <b>Events to record</b>, pilih kejadian yang mau dicatat.</li>
<li>Opsional: isi <b>Predicate Expression</b> untuk menyaring kejadian yang tidak perlu.</li>
<li>Atur masa simpan (tahun, bulan, hari), lalu <b>Save</b>.</li>
</ol>
<p>Begitu dinyalakan lewat portal, bawaannya semua kejadian dicatat dan disimpan sembilan tahun. Kalau diatur lewat REST API, nilai <code>retentionDays: 0</code> berarti tanpa batas, dan halaman resmi menyebutnya sebagai bawaan. Dua halaman itu berbeda, jadi atur sendiri masa simpannya daripada mengandalkan bawaan.</p>
<h3>Nama kelompok kejadian</h3>
<p>Portal menampilkan nama ramah, sementara di belakangnya ada nama teknis (action group). Yang perlu kamu kenali:</p>
<div class="tw"><table class="t"><thead><tr><th>Kalau mau mencatat</th><th>Action group</th></tr></thead><tbody>
<tr><td>GRANT, REVOKE, DENY pada objek</td><td><code>DATABASE_OBJECT_PERMISSION_CHANGE_GROUP</code></td></tr>
<tr><td>GRANT, REVOKE, DENY pada schema</td><td><code>SCHEMA_OBJECT_PERMISSION_CHANGE_GROUP</code></td></tr>
<tr><td>Anggota database role ditambah atau dibuang</td><td><code>DATABASE_ROLE_MEMBER_CHANGE_GROUP</code></td></tr>
<tr><td>CREATE, ALTER, DROP pada objek</td><td><code>DATABASE_OBJECT_CHANGE_GROUP</code></td></tr>
<tr><td>Setiap perintah selesai dijalankan (teks SQL-nya ikut)</td><td><code>BATCH_COMPLETED_GROUP</code></td></tr>
<tr><td>Login gagal</td><td><code>FAILED_DATABASE_AUTHENTICATION_GROUP</code></td></tr>
<tr><td>Login berhasil</td><td><code>SUCCESSFUL_DATABASE_AUTHENTICATION_GROUP</code></td></tr>
<tr><td>Pengaturan audit diubah</td><td><code>AUDIT_CHANGE_GROUP</code></td></tr>
</tbody></table></div>
<p>Selain kelompok, kamu bisa mencatat aksi satuan pada satu objek: <code>SELECT</code>, <code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code>, <code>EXECUTE</code> (menjalankan stored procedure atau function), <code>RECEIVE</code>, dan <code>REFERENCES</code>.</p>
<h3>Menyaring kebisingan</h3>
<p>Catat seperlunya, karena log memakan ruang simpan. <b>Predicate expression</b> adalah saringan: yang tidak lolos tidak ditulis. Contoh: <code>NOT statement LIKE 'SELECT %'</code> membuang perintah <code>SELECT</code> rutin.</p>
<p>Saringan cuma bekerja pada kejadian yang sudah kamu pilih, jadi untuk menyaring teks SQL, <code>BATCH_COMPLETED_GROUP</code> harus aktif. Yang tersaring tidak bisa dicari lagi nanti. Panjang saringan paling banyak 3.000 karakter.</p>
<p>Satu kelemahan yang perlu diketahui: saat database sangat sibuk, fitur ini bisa membiarkan transaksi jalan tanpa mencatat semua kejadian. Fitur ini memang mengutamakan ketersediaan database.</p>`,
      ],
      cek: { q: "Warehouse belum pernah diubah pengaturan auditnya. Tim keamanan ingin mengetahui siapa yang akan menjalankan GRANT mulai sekarang. Langkah pertama?", opsi: [
        { t: "Jalankan fungsi pembaca audit untuk mengambil GRANT dari bulan lalu.", kenapa: "Tanpa audit menyala, belum ada catatan apa pun untuk dibaca." },
        { t: "Cari operasi ShareArtifact di Purview untuk warehouse tersebut.", kenapa: "ShareArtifact mencatat pembagian item, bukan perintah GRANT di dalam warehouse." },
        { t: "Nyalakan Save events to SQL audit logs di pengaturan warehouse.", benar: true, kenapa: "Betul. Bawaannya mati, jadi harus dinyalakan dulu sebelum ada yang bisa dibaca." },
      ] },
      latihan: ["fabric-13-21"],
    },
    {
      title: "Siapa yang boleh mengintip catatan warehouse?",
      topik: "SQL audit logs: izin, folder Audit, dan sys.fn_get_audit_file_v2",
      cakup: ["1.14"],
      isi: [
        `<p>Audit sudah menyala. Bu Ratna meminta Sari, auditor dari luar tim data, membaca siapa saja yang mengubah izin. Kamu tidak mau Sari bisa mematikan auditnya, apalagi menghapus data. Izin apa yang pas?</p>
<h3>Tiga pintu, tiga izin</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang dilakukan</th><th>Butuh</th><th>Siapa punya secara bawaan</th></tr></thead><tbody>
<tr><td>Mengatur dan membaca audit</td><td>Izin item <b>Audit queries</b> (Audit). Admin bisa memberikannya lewat dialog share atau Manage permissions.</td><td>Admin workspace.</td></tr>
<tr><td>Hanya membaca lewat T-SQL</td><td><code>VIEW DATABASE SECURITY AUDIT</code> di database. Tidak memberi akses ke file dan tidak bisa mengubah pengaturan audit.</td><td>Tidak ada; harus diberikan.</td></tr>
<tr><td>Membaca file log di folder Audit</td><td>Peran Admin, Member, atau Contributor, atau Viewer yang punya ReadAll.</td><td>Peran-peran itu.</td></tr>
</tbody></table></div>
<p>Untuk Sari, pilihan terkecil yang cukup adalah izin baca audit lewat T-SQL (tentu ia juga perlu bisa tersambung ke warehouse itu):</p>
<pre class="sql"><code>GRANT VIEW DATABASE SECURITY AUDIT TO [sari@tokokita.com];</code></pre>
<h3>Membaca catatannya</h3>
<p>Log disimpan sebagai file berekstensi <code>.XEL</code> di folder <b>Audit</b> milik warehouse di OneLake, dalam keadaan terenkripsi. Dari query editor, bacalah dengan fungsi ini:</p>
<pre class="sql"><code>SELECT *
FROM sys.fn_get_audit_file_v2(
    'https://onelake.blob.fabric.microsoft.com/&lt;workspaceId&gt;/&lt;warehouseId&gt;/Audit/sqldbauditlogs/',
    default, default,
    '2026-11-01T00:00:00Z', '2026-12-01T00:00:00Z');</code></pre>
<p>Baris kedua memanggil fungsinya, dan baris ketiga (alamat panjang itu) menunjuk folder log. Ganti <code>&lt;workspaceId&gt;</code> dan <code>&lt;warehouseId&gt;</code> dengan ID milikmu, yang terlihat di alamat browser. Kata <code>default</code> artinya “pakai nilai bawaannya”. Dua <code>default</code> di sini membiarkan fungsi membaca semua file tanpa titik mulai khusus. Dua waktu terakhir (UTC) membatasi hasil ke bulan November. Kalau kamu ingin semua catatan, ganti keduanya dengan <code>default</code>.</p>
<p>File <code>.XEL</code> juga bisa disalin lalu dibuka di SQL Server Management Studio (SSMS, aplikasi desktop untuk database SQL).</p>
<h3>Batas-batasnya</h3>
<ul>
<li>Menghapus warehouse ikut menghapus file auditnya. Kalau harus disimpan untuk kepatuhan, salin dulu ke tempat lain.</li>
<li>Tidak didukung di workspace pribadi (My workspace) dan di warehouse snapshot (salinan baca warehouse pada satu titik waktu).</li>
<li>Untuk SQL analytics endpoint: <code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code>, dan <code>MERGE</code> <b>tidak</b> tercatat, karena tabel lakehouse diubah oleh mesin lakehouse, bukan lewat endpoint. Folder file auditnya juga belum bisa dibuka langsung; baca lewat fungsi T-SQL di atas.</li>
</ul>
<h3>Dua audit, dua pertanyaan</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Audit log Fabric</th><th>SQL audit logs</th></tr></thead><tbody>
<tr><td>Cakupan</td><td>Aktivitas item di seluruh Fabric.</td><td>Kejadian di satu warehouse atau endpoint.</td></tr>
<tr><td>Bawaan</td><td>Sudah mencatat.</td><td>Mati.</td></tr>
<tr><td>Tempat baca</td><td>Purview Audit atau PowerShell.</td><td>T-SQL atau file di folder Audit.</td></tr>
<tr><td>Izin</td><td>Peran audit.</td><td>Audit queries, atau hak baca audit.</td></tr>
</tbody></table></div>`,
      ],
      cek: { q: "Sari harus membaca kejadian audit warehouse dengan T-SQL, tanpa bisa mengubah pengaturan audit. Apa yang kamu berikan?", opsi: [
        { t: "Peran Admin workspace, karena Admin sudah punya izin Audit secara bawaan.", kenapa: "Sari jadi bisa mengubah pengaturan audit dan seluruh workspace. Jauh melebihi kebutuhan." },
        { t: "Hak VIEW DATABASE SECURITY AUDIT lewat perintah GRANT di warehouse.", benar: true, kenapa: "Betul. Hak itu hanya untuk mengkueri log, tanpa akses file atau pengaturan." },
        { t: "Peran audit di Purview, karena semua catatan audit dibaca dari sana.", kenapa: "Peran audit Purview untuk audit log Fabric. Kejadian T-SQL di warehouse tersimpan di OneLake dan dibaca dengan fungsi SQL." },
      ] },
      latihan: ["fabric-13-23"],
    },
    {
      title: "Enam puluh workspace, mana yang punya tim penjualan?",
      topik: "Domain, subdomain, dan peran domain",
      cakup: ["1.2"],
      isi: [
        `<p>Kantor TokoKita tumbuh. Sekarang ada puluhan workspace: punya penjualan, keuangan, gudang, pemasaran. Dimas mencari data penjualan di OneLake catalog dan harus menyisir semuanya. Pemilik data keuangan juga protes: aturan yang cocok untuk tim pemasaran terlalu longgar untuk mereka.</p>
<p>Yang dibutuhkan adalah rak. Workspace dikelompokkan menurut bidang bisnis, lalu tiap rak punya pengurus dan sebagian aturan sendiri. Di Fabric rak itu namanya <b>domain</b>, yang sudah kamu kenal di <a href="#fabric-01">Bab 2</a>. Cara kerja ketika tiap bidang bisnis mengurus datanya sendiri sering disebut <i>data mesh</i>.</p>
<p>Begitu sebuah workspace dimasukkan ke domain, <b>semua item di dalamnya</b> ikut terhubung ke domain itu. Dimas tinggal memilih domain Penjualan di katalog.</p>
<aside class="tips"><p>Domain <b>tidak mengubah hak akses</b>. Siapa yang bisa menemukan, melihat, dan membuka item tetap ditentukan peran workspace dan izin item. Semua pengguna di tenant juga bisa melihat daftar domain, walaupun tidak punya peran di domain itu.</p></aside>
<h3>Rak di dalam rak</h3>
<p>Domain Penjualan ternyata terlalu besar: ada penjualan online dan penjualan grosir. Di dalam domain kamu bisa membuat bagian yang lebih kecil, namanya <dfn>subdomain</dfn>. Satu domain bisa punya sampai 100 subdomain, dan satu tenant paling banyak 10.000 domain dan subdomain digabung.</p>
<h3>Membuatnya</h3>
<ol>
<li>Fabric administrator membuka OneLake catalog, bagian <b>Govern</b>, lalu <b>Domains</b>, dan memilih <b>Create new domain</b>. Nama wajib diisi; pengurus domain boleh ditunjuk sekarang atau nanti.</li>
<li>Untuk subdomain, Fabric administrator atau pengurus domain itu membuka domainnya, memilih <b>New subdomain</b>, memberi nama, lalu <b>Create</b>.</li>
</ol>
<p>Di TokoKita: Fabric administrator membuat domain Penjualan dan menunjuk kepala tim data sebagai pengurusnya. Pengurus itu lalu membuat bagian Penjualan Online di dalamnya.</p>
<h3>Siapa mengurus apa</h3>
<p>Ada tiga peran. Fabric administrator (atau yang lebih tinggi) membuat, mengubah, menghapus domain, dan menunjuk dua peran lainnya. Peran kedua mengurus satu domain tertentu, biasanya pemilik bisnis atau ahlinya: <dfn>domain admin</dfn>. Peran ketiga adalah Admin workspace yang diizinkan memasukkan workspace-nya sendiri ke domain: <dfn>domain contributor</dfn>.</p>
<div class="tw"><table class="t"><thead><tr><th>Peran</th><th>Bisa</th><th>Tidak bisa</th></tr></thead><tbody>
<tr><td>Fabric administrator</td><td>Membuat, mengubah nama, menghapus domain; menunjuk domain admin dan contributor; memasukkan workspace ke domain.</td><td>Tidak ada batasan khusus di urusan domain.</td></tr>
<tr><td>Domain admin</td><td>Melihat dan mengubah hanya domain yang ia pegang: deskripsi, gambar, contributor, memasukkan workspace, pengaturan yang didelegasikan, membuat subdomain.</td><td>Menghapus domain, mengganti nama domain, menambah atau membuang domain admin lain.</td></tr>
<tr><td>Domain contributor</td><td>Memasukkan workspace yang ia Admin-i, atau mengganti domainnya, lewat pengaturan workspace itu.</td><td>Membuka tab Domains untuk admin.</td></tr>
</tbody></table></div>
<p>Subdomain <b>tidak punya domain admin sendiri</b>. Yang mengurusnya adalah domain admin dari domain induk.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira memindahkan workspace ke domain “Keuangan” otomatis mengunci datanya. Tidak. Itu cuma pengelompokan dan pintu untuk pengaturan tertentu.</p></aside>`,
      ],
      cek: { q: "Pemilik data gudang harus bisa memperbarui deskripsi domain Gudang dan menambah contributor, tetapi tidak boleh menghapus domain. Peran apa?", opsi: [
        { t: "Fabric administrator untuk tenant TokoKita.", kenapa: "Bisa melakukan semuanya, termasuk menghapus domain mana pun. Terlalu besar." },
        { t: "Domain admin untuk domain Gudang.", benar: true, kenapa: "Betul. Domain admin mengurus deskripsi dan contributor, tapi tidak bisa menghapus atau mengganti nama domain." },
        { t: "Domain contributor untuk domain Gudang.", kenapa: "Contributor hanya memasukkan workspace miliknya, tidak mengubah pengaturan domain." },
      ] },
      latihan: ["fabric-13-24"],
    },
    {
      title: "Memasukkan 20 workspace sekaligus, atau satu dari dalam?",
      topik: "Menghubungkan workspace ke domain",
      cakup: ["1.2"],
      isi: [
        `<p>Domain Penjualan sudah dibuat. Ada 20 workspace penjualan yang harus masuk. Kamu bisa membuka satu per satu, atau memasukkannya sekaligus. Jalan yang mana tergantung siapa kamu.</p>
<h3>Jalan 1: dari halaman domain (Fabric administrator atau domain admin)</h3>
<p>Buka domain atau subdomain, pilih <b>Assign workspaces</b>. Halaman domain ada di OneLake catalog, bagian Govern, lalu Domains (sebagian dokumentasi masih menyebutnya admin portal). Ada tiga cara memilih:</p>
<div class="tw"><table class="t"><thead><tr><th>Cara</th><th>Cocok kalau</th><th>Perhatikan</th></tr></thead><tbody>
<tr><td>Menurut <b>nama workspace</b></td><td>Nama workspace mengikuti pola yang jelas. Bisa memilih banyak sekaligus.</td><td>Workspace yang sudah di domain lain ditandai ikon.</td></tr>
<tr><td>Menurut <b>admin workspace</b></td><td>Semua workspace milik orang atau grup tertentu.</td><td>My workspace dikecualikan. Hanya workspace yang sudah ada; yang dibuat sesudahnya tidak ikut.</td></tr>
<tr><td>Menurut <b>capacity</b></td><td>Tiap bidang punya capacity sendiri.</td><td>My workspace dikecualikan. Hanya workspace yang sudah ada di capacity itu.</td></tr>
</tbody></table></div>
<p>Untuk mengeluarkan workspace, centang lalu pilih <b>Unassign</b>.</p>
<h3>Jalan 2: dari workspace itu sendiri (domain contributor yang juga Admin)</h3>
<p>Buka <b>Workspace settings</b> dan pilih domain di sana. Saat membuat workspace baru, panel <b>Create a workspace</b> juga punya isian <b>Assign the workspace to a domain (optional)</b>.</p>
<p>Ingat dua syaratnya berbarengan: ia contributor domain itu <b>dan</b> ber-peran Admin di workspace. Kurang satu, tidak bisa.</p>
<h3>Kalau workspace sudah punya domain</h3>
<p>Fabric administrator dan domain admin boleh memindahkannya ke domain lain hanya kalau tenant setting <b>Allow tenant and domain admins to override workspace assignments</b> (preview per Desember 2026) menyala. Kalau menyala, muncul peringatan, dan kamu boleh meneruskan. Halaman tenant setting menulis bahwa bawaannya menyala. Kalau dimatikan, mereka tidak bisa memindahkan workspace yang sudah bertuan ke domain lain.</p>
<h3>Cara mana yang dipakai?</h3>
<div class="tw"><table class="t"><thead><tr><th>Kalau kebutuhannya begini</th><th>Pakai</th></tr></thead><tbody>
<tr><td>20 workspace penjualan, namanya berawalan sama, harus masuk hari ini.</td><td>Assign workspaces menurut nama.</td></tr>
<tr><td>Semua workspace milik grup Tim Penjualan.</td><td>Assign workspaces menurut admin workspace.</td></tr>
<tr><td>Penjualan punya capacity sendiri.</td><td>Assign workspaces menurut capacity.</td></tr>
<tr><td>Satu workspace, dikerjakan pemiliknya tanpa akses ke halaman domain.</td><td>Workspace settings, oleh domain contributor.</td></tr>
<tr><td>Workspace yang dibuat bulan depan juga harus ikut.</td><td>Bukan Assign workspaces. Pakai penugasan otomatis per pengguna.</td></tr>
</tbody></table></div>
<h3>Jejaknya</h3>
<p>Membuat, mengubah, dan menghapus domain tercatat di audit log Fabric.</p>`,
      ],
      cek: { q: "Workspace WS1 sudah berada di domain Keuangan. Domain admin Penjualan ingin memindahkannya ke Penjualan tetapi ditolak. Apa yang kemungkinan besar terjadi?", opsi: [
        { t: "Tenant setting untuk menimpa penugasan domain oleh admin sedang dimatikan.", benar: true, kenapa: "Betul. Tanpa setting itu, admin tidak bisa memindahkan workspace yang sudah punya domain." },
        { t: "Domain admin tidak pernah boleh memasukkan workspace ke domainnya.", kenapa: "Domain admin boleh memasukkan workspace. Yang dibatasi adalah menimpa penugasan yang sudah ada." },
        { t: "WS1 harus dihapus dulu, karena workspace tidak bisa pindah domain.", kenapa: "Workspace bisa pindah domain. Menghapusnya sama sekali tidak perlu." },
      ] },
      latihan: ["fabric-13-26"],
    },
    {
      title: "Workspace baru Sinta otomatis masuk ke mana?",
      topik: "Default domain",
      cakup: ["1.2"],
      isi: [
        `<p>Tim aplikasi Sinta rajin membuat workspace baru untuk percobaan. Kamu sudah memasukkan yang lama ke domain Penjualan. Minggu berikutnya ada tiga workspace baru yang tidak punya domain. Kalau harus dimasukkan manual tiap kali, pasti ada yang tertinggal.</p>
<p>Kamu bisa bilang ke Fabric, “Kalau orang-orang ini membuat atau memegang workspace, taruh di domain Penjualan.” Domain yang ditetapkan untuk pengguna atau security group tertentu seperti itu disebut <dfn>default domain</dfn>. Subdomain juga bisa dijadikan default domain.</p>
<h3>Apa yang terjadi saat kamu menetapkannya</h3>
<ol>
<li>Fabric menyisir workspace yang sudah ada. Kalau Admin-nya termasuk daftar:
<ul><li>workspace yang <b>sudah punya</b> domain dibiarkan, penugasan lama tidak ditimpa;</li>
<li>workspace yang <b>belum punya</b> domain dimasukkan ke default domain.</li></ul></li>
<li>Setelah itu, setiap workspace <b>baru</b> yang dibuat orang di daftar otomatis masuk ke domain itu.</li>
<li>Orang di daftar umumnya otomatis menjadi domain contributor untuk workspace yang masuk lewat jalur ini.</li>
</ol>
<h3>Hitung sendiri</h3>
<p>Sinta ada di daftar default domain Penjualan. Ia Admin di tiga workspace:</p>
<div class="tw"><table class="t"><thead><tr><th>Workspace</th><th>Domain sekarang</th></tr></thead><tbody>
<tr><td>App-Dev</td><td>(tidak ada)</td></tr>
<tr><td>App-Finance</td><td>Keuangan</td></tr>
<tr><td>App-Lab</td><td>(tidak ada)</td></tr>
</tbody></table></div>
<p>Lalu ia membuat App-New. Di domain mana keempatnya berakhir?</p>
<details><summary>Lihat jawabannya</summary><p>App-Dev, App-Lab, dan App-New di Penjualan. App-Finance tetap di Keuangan, karena penugasan lama tidak ditimpa.</p></details>
<p>Yang bisa menetapkan default domain adalah Fabric administrator atau domain admin domain itu, di pengaturan domain tab <b>Default domain</b>.</p>
<h3>Bedanya dengan Assign workspaces</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Default domain</th><th>Assign workspaces menurut admin</th></tr></thead><tbody>
<tr><td>Workspace lama tanpa domain</td><td>Dimasukkan.</td><td>Dimasukkan.</td></tr>
<tr><td>Workspace lama yang sudah punya domain</td><td>Dibiarkan.</td><td>Bisa dipindah, dengan peringatan, kalau tenant setting penimpaan menyala.</td></tr>
<tr><td>Workspace yang dibuat kemudian</td><td>Ikut otomatis.</td><td>Tidak ikut.</td></tr>
</tbody></table></div>
<p>Jadi untuk merapikan sekali saja, pakai Assign workspaces. Untuk menjaga supaya tetap rapi, pasang default domain. Keduanya sering dipakai bersama.</p>
<aside class="soal"><p><b>Di soal ujian.</b> “New workspaces created by these users must be assigned automatically” mengarah ke default domain. “Assign existing workspaces now” cukup dengan Assign workspaces, yang tidak menyentuh workspace yang dibuat kemudian.</p></aside>`,
      ],
      cek: { q: "Default domain Gudang ditetapkan untuk grup Tim Gudang. Seorang anggotanya Admin di workspace yang sudah ada di domain Keuangan. Apa yang terjadi pada workspace itu?", opsi: [
        { t: "Dipindahkan ke Gudang, karena Admin-nya ada di daftar default domain.", kenapa: "Default domain tidak menimpa penugasan yang sudah ada." },
        { t: "Tetap di Keuangan, karena penugasan yang sudah ada dipertahankan.", benar: true, kenapa: "Betul. Hanya workspace tanpa domain dan workspace baru yang dimasukkan otomatis." },
        { t: "Masuk ke dua domain sekaligus, Keuangan dan Gudang.", kenapa: "Default domain tidak menambah domain kedua pada workspace yang sudah punya." },
      ] },
      latihan: ["fabric-13-27"],
    },
    {
      title: "Siapa saja yang boleh menaruh workspace ke domain Keuangan?",
      topik: "Domain settings, contributor, dan delegated settings",
      cakup: ["1.2"],
      isi: [
        `<p>Pemilik data keuangan kaget menemukan workspace percobaan orang pemasaran nongol di domain Keuangan. Ternyata bawaannya longgar: semua orang di organisasi yang menjadi Admin suatu workspace boleh memasukkannya ke domain itu. Ia ingin membatasi.</p>
<h3>Contributor</h3>
<p>Di <b>Domain settings</b>, tab <b>Contributors</b>, domain admin atau Fabric administrator memilih siapa yang boleh memasukkan workspace:</p>
<ul>
<li>Semua orang di organisasi (<b>bawaan</b>).</li>
<li>Hanya pengguna atau grup tertentu.</li>
<li>Hanya Fabric administrator dan domain admin domain tersebut.</li>
</ul>
<p>Saat mengubah ini di domain induk, ada pilihan <b>Apply these settings to subdomains of [nama domain]</b>. Dicentang: subdomain ikut berubah. Dibiarkan kosong: subdomain mempertahankan pengaturan contributor-nya sendiri.</p>
<h3>Semua tab Domain settings</h3>
<div class="tw"><table class="t"><thead><tr><th>Tab</th><th>Isinya</th><th>Ada di subdomain?</th></tr></thead><tbody>
<tr><td><b>General</b></td><td>Nama dan deskripsi. Domain admin hanya bisa mengubah deskripsi.</td><td>Ya</td></tr>
<tr><td><b>Image</b></td><td>Gambar atau warna domain, yang menjadi tema katalog saat domain dipilih.</td><td>Tidak</td></tr>
<tr><td><b>Admins</b></td><td>Menunjuk domain admin. Hanya Fabric administrator.</td><td>Tidak</td></tr>
<tr><td><b>Contributors</b></td><td>Siapa boleh memasukkan workspace.</td><td>Ya</td></tr>
<tr><td><b>Default domain</b></td><td>Pengguna dan grup untuk penugasan otomatis.</td><td>Ya</td></tr>
<tr><td><b>Delegated settings</b></td><td>Menimpa tenant setting tertentu khusus untuk domain.</td><td>Tidak</td></tr>
</tbody></table></div>
<h3>Delegated settings</h3>
<p>Sebagian tenant setting bisa “diturunkan” ke domain supaya tiap bidang bisnis punya aturannya sendiri. Dua contoh yang resmi:</p>
<ul>
<li><b>Label bawaan untuk domain</b> (preview per Desember 2026), di bagian <b>Information protection</b>, opsi <b>Set a default label for this domain</b>. Tenant setting <b>Domain admins can set default sensitivity labels for their domains</b> harus menyala.</li>
<li><b>Certification settings</b>: menyalakan atau mematikan sertifikasi item di domain itu, menentukan peninjaunya, dan memberi alamat dokumen aturannya. Centang <b>Override tenant admin selection</b> dulu.</li>
</ul>
<h3>Cara kerja label bawaan domain</h3>
<p>Label domain dipasang ketika item baru disimpan di workspace domain itu, atau ketika item tanpa label diubah dan disimpan. Untuk item yang sudah berlabel:</p>
<div class="tw"><table class="t"><thead><tr><th>Label yang sekarang menempel</th><th>Ditimpa label domain?</th></tr></thead><tbody>
<tr><td>Dipasang manual, prioritas apa pun</td><td>Tidak</td></tr>
<tr><td>Otomatis, prioritas lebih rendah</td><td>Ya</td></tr>
<tr><td>Otomatis, prioritas lebih tinggi</td><td>Tidak</td></tr>
<tr><td>Label bawaan dari aturan, prioritas lebih rendah</td><td>Ya</td></tr>
<tr><td>Label bawaan dari aturan, prioritas lebih tinggi</td><td>Tidak</td></tr>
</tbody></table></div>
<p>Prioritas di sini adalah urutan label yang ditentukan di Purview.</p>
<p>Dua batas lain. Pertama, label domain belum berlaku untuk report, semantic model, dataflow, dashboard, scorecard, dan beberapa jenis item lain. Contohnya, lakehouse baru di domain Keuangan bisa mendapat label ini, tetapi report baru tidak. Kedua, fitur ini belum mendukung dua alat rilis yang dibahas di bab berikutnya (pemindah item antar-workspace dan penyimpan riwayat versi kode).</p>`,
      ],
      cek: { q: "Domain Keuangan punya label bawaan Highly Confidential. Sebuah lakehouse di sana sudah diberi label General secara manual, lalu diubah dan disimpan. Labelnya sekarang apa?", opsi: [
        { t: "General, karena label yang dipasang manual tidak ditimpa label domain.", benar: true, kenapa: "Betul. Manual selalu dipertahankan, berapa pun prioritasnya." },
        { t: "Highly Confidential, karena label domain lebih tinggi prioritasnya.", kenapa: "Prioritas hanya menentukan untuk label otomatis atau bawaan aturan, bukan yang manual." },
        { t: "Kosong, karena dua aturan yang bertentangan saling membatalkan.", kenapa: "Tidak ada pembatalan seperti itu. Label manual tetap ada." },
      ] },
      latihan: ["fabric-13-28"],
    },
    {
      title: "Pipeline jalan pakai akun siapa, kalau Sinta resign?",
      topik: "Workspace identity",
      cakup: ["1.2"],
      isi: [
        `<p>Sambungan di TokoKita ke penyimpanan Azure memakai akun Sinta. Suatu hari Sinta pindah kerja, akunnya dinonaktifkan, dan proses malam berhenti. Lebih repot lagi, penyimpanannya dilindungi firewall (tembok jaringan yang hanya meloloskan pihak tertentu).</p>
<p>Yang dibutuhkan adalah identitas milik workspace, bukan milik orang. Namanya <dfn>workspace identity</dfn>: sebuah service principal (identitas untuk aplikasi) di Microsoft Entra ID yang dibuat dan diurus Fabric. Kata sandinya tidak pernah kamu pegang, karena Fabric mengelolanya sendiri.</p>
<h3>Membuatnya</h3>
<ol>
<li>Buka workspace, lalu <b>Workspace settings</b>.</li>
<li>Pilih tab <b>Workspace identity</b>.</li>
<li>Klik <b>+ Workspace identity</b>.</li>
</ol>
<p>Hanya <b>Admin workspace</b> yang bisa membuat dan menghapusnya. Tersedia di semua workspace kecuali My workspace, di ukuran capacity apa pun. Namanya sama dengan nama workspace, dan ikut berganti kalau workspace diganti nama.</p>
<h3>Dua kegunaan</h3>
<ul>
<li><b>Akses tepercaya</b> ke Azure Data Lake Storage Gen2 (ADLS Gen2) yang dilindungi firewall, lewat shortcut. Fitur ini butuh capacity Fabric berbayar (F SKU); capacity percobaan tidak cukup.</li>
<li><b>Autentikasi di connection</b>. Admin, Member, dan Contributor workspace bisa memilihnya saat mengatur connection.</li>
</ul>
<p>Identitas ini <b>tidak otomatis</b> mendapat peran workspace. Siapa pun yang diberi akses memakai identitas ini bisa bertindak sebagai identitas tersebut, jadi beri izin di sumber data sesedikit mungkin.</p>
<h3>Akun siapa yang sebaiknya dipakai?</h3>
<div class="tw"><table class="t"><thead><tr><th>Pilihan</th><th>Kelebihan</th><th>Risikonya</th></tr></thead><tbody>
<tr><td>Akun orang, misalnya akun Sinta.</td><td>Paling cepat disiapkan.</td><td>Berhenti saat akunnya dinonaktifkan atau kata sandinya berubah.</td></tr>
<tr><td>Service principal yang kamu buat sendiri.</td><td>Tidak bergantung pada orang.</td><td>Rahasia (secret) atau sertifikatnya harus kamu simpan dan ganti sendiri.</td></tr>
<tr><td>Workspace identity.</td><td>Tidak bergantung pada orang, dan kredensialnya diurus Fabric.</td><td>Hanya bisa dipakai pada sambungan yang mendukungnya, dan terikat pada workspace.</td></tr>
</tbody></table></div>
<p>Kapan tidak perlu? Kalau sumber datanya tidak mendukung login Microsoft Entra, identitas ini tidak bisa dipakai di sana.</p>
<h3>Menghapus</h3>
<p>Identitas yang dihapus <b>tidak bisa dikembalikan</b>, dan item yang bergantung padanya rusak. Kalau workspace-nya dihapus, identitasnya tidak langsung hilang: ia ikut terhapus saat workspace dibuang permanen (setelah masa retensi workspace). Kalau workspace itu dipulihkan, identitasnya tidak ikut kembali; kamu harus membuat yang baru.</p>
<h3>Untuk administrator</h3>
<p>Fabric administrator bisa melihat dan menghapus semua identitas lewat OneLake catalog, Govern, Configurations, <b>Fabric identities</b>. Bawaannya satu tenant bisa punya 10.000 workspace identity. Pembuatan dan penghapusannya tercatat di Purview Audit (cari “fabric identity”). Identitas ini tidak didukung untuk skenario lintas tenant atau tamu B2B.</p>`,
      ],
      cek: { q: "Proses malam harus membaca ADLS Gen2 yang dilindungi firewall tanpa memakai akun orang. Apa yang dibuat?", opsi: [
        { t: "Sebuah domain contributor untuk workspace tersebut, supaya aksesnya diwakili domain.", kenapa: "Domain contributor hanya soal memasukkan workspace ke domain, bukan autentikasi ke penyimpanan." },
        { t: "Sebuah workspace identity, lalu dipakai untuk akses tepercaya ke storage.", benar: true, kenapa: "Betul. Identitas milik workspace tidak bergantung pada akun orang, dan dipakai untuk akses tepercaya (butuh F SKU)." },
        { t: "Sebuah sensitivity label berenkripsi pada lakehouse tujuan.", kenapa: "Label menandai kerahasiaan. Label tidak memberi proses hak membaca storage." },
      ] },
      latihan: ["fabric-13-30"],
    },
    {
      title: "Storage-nya dijaga firewall. Bagaimana shortcut bisa masuk?",
      topik: "trusted workspace access, resource instance rule, dan firewall storage",
      cakup: ["2.6"],
      isi: [
        `<p>Pemasok gula TokoKita menaruh berkas stok di Azure Data Lake Storage miliknya. Dimas membuat shortcut ke sana, lalu ditolak. Izin akunnya sudah benar. Yang menolak adalah <dfn>firewall</dfn> storage itu: penjaga jaringan yang hanya meloloskan sambungan dari tempat yang terdaftar.</p>
<p>Membuka firewall untuk semua orang jelas bukan pilihan pemasok. Ada cara yang lebih sempit, namanya <dfn>trusted workspace access</dfn>. Pemilik storage menulis aturan "workspace Fabric yang ini boleh masuk", dan yang lain tetap ditolak. Aturan itu disebut <dfn>resource instance rule</dfn>.</p>
<h3>Empat hal yang disiapkan</h3>
<div class="tw"><table class="t"><tr><th>Yang disiapkan</th><th>Siapa yang mengerjakan</th></tr>
<tr><td>Workspace memakai capacity F yang dibeli. Capacity Trial tidak didukung.</td><td>Bayu, admin Fabric</td></tr>
<tr><td>Workspace punya <b>workspace identity</b> (halaman sebelumnya), dan identitas itu diberi peran Contributor lewat Manage access.</td><td>Bayu</td></tr>
<tr><td>Akun yang dipakai shortcut punya peran di storage. Untuk membaca cukup <b>Storage Blob Data Reader</b>.</td><td>Pemilik storage</td></tr>
<tr><td>Storage punya resource instance rule yang menyebut ID workspace TokoKita.</td><td>Pemilik storage</td></tr></table></div>
<p>Aturan terakhir tidak dibuat dari layar portal Azure. Halaman resminya memberi dua cara: ARM template (berkas JSON yang menjelaskan sumber daya Azure) atau PowerShell. Versi PowerShell-nya seperti ini:</p>
<pre class="file"><code>Add-AzStorageAccountNetworkRule \`
  -ResourceGroupName "rg-pemasok" -Name "stokpemasok" \`
  -TenantId "&lt;tenant ID TokoKita&gt;" \`
  -ResourceId "/subscriptions/00000000-0000-0000-0000-000000000000/resourcegroups/Fabric/providers/Microsoft.Fabric/workspaces/&lt;workspace ID&gt;"</code></pre>
<p>Deretan nol dan kata <code>Fabric</code> memang ditulis begitu. Yang diganti hanya nama grup, nama storage, tenant ID, dan workspace ID di ujung.</p>
<h3>Dua pintu yang berbeda</h3>
<p>Sesudah semuanya terpasang, permintaan Dimas melewati dua pemeriksaan. Firewall bertanya "ini datang dari workspace mana?". Lalu storage bertanya "akun ini boleh membaca?". Kalau salah satu menjawab tidak, shortcut tetap ditolak. Jadi waktu mencari sebabnya, periksa keduanya.</p>
<p>Cara membuat shortcut-nya sendiri tidak berubah. Sambungan pipeline ke storage yang sama juga bisa memakai jalur ini.</p>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> <i>firewall-enabled storage account</i> ditambah <i>only from a specific workspace</i> mengarah ke trusted workspace access, yaitu workspace identity dan resource instance rule.</p></aside>`,
      ],
      cek: { q: "Resource instance rule sudah menyebut workspace-mu, tetapi shortcut masih ditolak. Apa yang diperiksa berikutnya?", opsi: [
        { t: "Peran baca milik akun shortcut di storage itu", benar: true, kenapa: "Aturan firewall hanya membuka pintu jaringan. Akunnya tetap butuh peran seperti Storage Blob Data Reader." },
        { t: "Firewall storage, dibuka dulu untuk semua alamat", kenapa: "Itu membuka storage untuk siapa pun, padahal aturan untuk satu workspace sudah ada." },
        { t: "Capacity workspace, diganti ke Trial supaya lebih longgar", kenapa: "Capacity Trial justru tidak didukung untuk trusted workspace access." },
      ] },
      latihan: ["fabric-13-71"],
    },
    {
      title: "Apa yang mencegah notebook mengirim data ke luar?",
      topik: "perlindungan akses masuk dan keluar: outbound access protection, private link, gateway",
      isi: [
        `<p>Auditor bertanya ke Bayu: "Kalau seorang analis menulis notebook yang mengirim data pelanggan ke server pribadinya, apa yang mencegahnya?" Peran di workspace tidak menjawab itu, karena analis tersebut memang boleh membaca datanya.</p>
<p>Fitur yang menjawabnya bernama <dfn>outbound access protection</dfn>, perlindungan sambungan keluar. Begitu dinyalakan di sebuah workspace, semua sambungan keluar dari workspace itu diblokir. Admin workspace lalu membuat pengecualian untuk tujuan yang disetujui.</p>
<div class="tw"><table class="t"><tr><th>Bentuk pengecualian</th><th>Berlaku untuk</th><th>Isinya</th></tr>
<tr><td><dfn>Managed private endpoint</dfn></td><td>Data Engineering (notebook, Spark job definition, lakehouse) dan OneLake</td><td>Sambungan privat ke satu sumber tertentu</td></tr>
<tr><td><dfn>Data connection rules</dfn></td><td>Data Factory, mirrored database, mirrored catalog, dan Snowflake database</td><td>Connector mana yang diizinkan dan mana yang diblokir</td></tr></table></div>
<p>Contohnya, notebook TokoKita perlu membaca database pemasok. Bayu membuat satu managed private endpoint ke database itu. Notebook yang mencoba mengirim data ke alamat lain tidak bisa tersambung.</p>
<h3>Masuk atau keluar?</h3>
<p>Fitur jaringan Fabric gampang tertukar karena namanya mirip. Tanyakan dulu siapa yang memulai sambungan. Kalau orang membuka Fabric, itu arah masuk. Kalau Fabric yang menghubungi sumber lain, itu arah keluar.</p>
<div class="tw"><table class="t"><tr><th>Kebutuhan</th><th>Arah</th><th>Fitur</th></tr>
<tr><td>Fabric hanya boleh dibuka dari jaringan kantor</td><td>Masuk</td><td>Private link, untuk seluruh tenant atau satu workspace</td></tr>
<tr><td>Fabric hanya boleh dibuka dari perangkat yang dikelola kantor atau lokasi tertentu</td><td>Masuk</td><td>Conditional Access di Microsoft Entra</td></tr>
<tr><td>Mengambil data dari server di kantor</td><td>Keluar</td><td>On-premises data gateway</td></tr>
<tr><td>Mengambil data dari layanan Azure di jaringan virtual</td><td>Keluar</td><td>Virtual network data gateway</td></tr>
<tr><td>Notebook membaca sumber Azure yang ditutup dari internet</td><td>Keluar</td><td>Managed private endpoint</td></tr>
<tr><td>Shortcut ke storage yang dijaga firewall</td><td>Keluar</td><td>Trusted workspace access</td></tr>
<tr><td>Data tidak boleh dikirim ke tempat yang belum disetujui</td><td>Keluar</td><td>Outbound access protection</td></tr></table></div>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira private link sudah mencegah kebocoran. Private link mengatur siapa yang bisa masuk ke Fabric. Notebook di dalamnya masih bisa menghubungi alamat luar, kecuali sambungan keluarnya juga dibatasi.</p></aside>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> <i>prevent data exfiltration</i> (mencegah data dibawa keluar) mengarah ke outbound access protection. <i>Users can connect only from the corporate network</i> mengarah ke private link atau Conditional Access.</p></aside>`,
      ],
      cek: { q: "Outbound access protection sudah menyala. Pipeline Data Factory perlu menyalin dari satu sumber yang disetujui. Pengecualian apa yang dibuat?", opsi: [
        { t: "Managed private endpoint, sama seperti untuk notebook", kenapa: "Managed private endpoint berlaku untuk beban kerja Data Engineering dan OneLake." },
        { t: "Data connection rules yang mengizinkan connector itu", benar: true, kenapa: "Beban kerja Data Factory memakai data connection rules sebagai pengecualiannya." },
        { t: "Private link di tingkat workspace untuk pipeline itu", kenapa: "Private link mengatur siapa yang boleh masuk ke workspace, bukan ke mana workspace boleh keluar." },
      ] },
      latihan: ["fabric-13-72"],
    },
  ],
  perintah: [
    { kelompok: "Audit log Purview (PowerShell)", bentuk: "Search-UnifiedAuditLog -StartDate tgl -EndDate tgl -Operations Nama1,Nama2 -ResultSize 5000", arti: "Mencari audit record menurut rentang waktu dan nama operasi. Tanpa <code>-ResultSize</code> hanya 100 baris pertama yang kembali; paling banyak 5.000." },
    { bentuk: "-UserIds akun", arti: "Tambahan untuk membatasi pencarian ke akun tertentu." },
    { kelompok: "SQL audit logs di warehouse", bentuk: "GRANT VIEW DATABASE SECURITY AUDIT TO [akun];", arti: "Mengizinkan seseorang membaca catatan audit tanpa bisa mengubah pengaturannya." },
    { bentuk: "SELECT * FROM sys.fn_get_audit_file_v2('alamat folder Audit', default, default, 'waktu awal', 'waktu akhir');", arti: "Membaca berkas <code>.XEL</code> di folder Audit. Dua waktu terakhir (UTC) membatasi hasilnya." },
  ],
  tsql: [],
  summary: [
    "Label dibuat dan diterbitkan di Microsoft Purview; di Fabric kamu cuma memilihnya.",
    "Memasang label manual butuh lisensi Pro atau PPU, izin Edit pada item, dan label yang diterbitkan untukmu.",
    "Label biasa hanya menandai; yang memblokir akses adalah protection policy, sedangkan peran dan izin tetap mengatur hak.",
    "Pewarisan otomatis tidak menimpa label manual dan tidak melonggarkan label yang sudah lebih ketat.",
    "Downstream inheritance batal seluruhnya kalau item turunan lebih dari 80.",
    "Default dan mandatory label policy tidak berlaku untuk service principal, API, dan tamu B2B.",
    "Protected label mengatur siapa yang boleh mengganti atau membuang label: pemasangnya, atau pemegang OWNER, EXPORT, atau EDIT dan EDITRIGHTSDATA.",
    "Label dan enkripsinya ikut pada ekspor Excel, PDF, PowerPoint, dan unduhan .pbix, tidak pada CSV atau teks.",
    "Promoted cukup dengan izin tulis; Certified dan Master data juga butuh penunjukan dari Fabric administrator.",
    "OneLake catalog punya tab Explore untuk mencari, Govern untuk kesehatan tata kelola, dan Secure untuk peran.",
    "Audit log Fabric dicari di Purview Audit dengan peran audit; bawaan rentang 7 hari UTC, dan catatan Fabric disimpan 180 hari secara bawaan.",
    "Saat item recovery menyala, penghapusan tercatat ArtifactSoftDeleted; DeleteArtifact baru muncul saat dibuang permanen.",
    "SQL audit logs mati secara bawaan, diatur dengan izin Audit queries, dan dibaca dengan sys.fn_get_audit_file_v2.",
    "Domain hanya mengelompokkan workspace dan tidak mengubah akses; domain contributor harus juga Admin workspace.",
    "Default domain mengisi workspace tanpa domain dan workspace baru, tetapi tidak menimpa penugasan lama.",
    "Workspace identity dibuat Admin workspace, tidak otomatis punya peran, dan tidak bisa dikembalikan setelah dihapus.",
    "Trusted workspace access membuka storage berfirewall hanya untuk workspace yang disebut pemiliknya. Outbound access protection memblokir semua sambungan keluar, lalu pengecualiannya dibuat satu per satu.",
  ],
  jebakan: [
    "Label Confidential tidak otomatis mengunci data; hanya protection policy (atau enkripsi di file) yang membatasi akses.",
    "Protected label tidak membatasi siapa yang boleh membuka item Fabric, hanya siapa yang boleh mengganti labelnya.",
    "Certified adalah tanda mutu, sensitivity label adalah tanda kerahasiaan; satu item bisa punya keduanya.",
    "Admin workspace tidak otomatis boleh memberi Certified atau Master data.",
    "Admin workspace tidak otomatis bisa membuka audit log di Purview.",
    "Monitor hub menampilkan jalannya proses, bukan siapa melakukan apa.",
    "DeleteArtifact yang kosong bukan berarti tidak ada yang menghapus.",
    "Audit warehouse yang baru dinyalakan tidak bisa menceritakan kejadian sebelumnya.",
    "Menaruh workspace di domain tidak memberi atau mencabut hak siapa pun.",
  ],
  lanjut: [
    { judul: "Govern analytics data in Microsoft Fabric", url: "https://learn.microsoft.com/en-us/training/modules/fabric-govern-analytics-data/", menit: 44 },
    { judul: "Govern analytics data in Microsoft Fabric", url: "https://microsoftlearning.github.io/mslearn-fabric/Instructions/Labs/19b-govern-analytics-data.html", ket: "Butuh kapasitas Fabric (trial boleh). ±30 menit. Isinya endorsement, deskripsi, lineage, dan tab Govern." },
  ],
  sumber: [
    { judul: "Information protection in Fabric", url: "https://learn.microsoft.com/en-us/fabric/governance/information-protection" },
    { judul: "Apply sensitivity labels to Fabric items", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/apply-sensitivity-labels" },
    { judul: "Sensitivity label downstream inheritance", url: "https://learn.microsoft.com/en-us/fabric/governance/service-security-sensitivity-label-downstream-inheritance" },
    { judul: "Sensitivity label inheritance upon update", url: "https://learn.microsoft.com/en-us/fabric/governance/service-security-sensitivity-label-inheritance-upon-update" },
    { judul: "Sensitivity label inheritance from data sources", url: "https://learn.microsoft.com/en-us/fabric/governance/service-security-sensitivity-label-inheritance-from-data-sources" },
    { judul: "Default label policy", url: "https://learn.microsoft.com/en-us/fabric/governance/sensitivity-label-default-label-policy" },
    { judul: "Mandatory label policy", url: "https://learn.microsoft.com/en-us/fabric/governance/mandatory-label-policy" },
    { judul: "Protected sensitivity labels", url: "https://learn.microsoft.com/en-us/fabric/governance/protected-sensitivity-labels" },
    { judul: "Protection policies in Microsoft Fabric", url: "https://learn.microsoft.com/en-us/fabric/governance/protection-policies-overview" },
    { judul: "Endorsement overview", url: "https://learn.microsoft.com/en-us/fabric/governance/endorsement-overview" },
    { judul: "Endorse Fabric and Power BI items", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/endorsement-promote-certify" },
    { judul: "Enable item certification", url: "https://learn.microsoft.com/en-us/fabric/admin/endorsement-certification-enable" },
    { judul: "OneLake catalog overview", url: "https://learn.microsoft.com/en-us/fabric/governance/onelake-catalog-overview" },
    { judul: "Track user activities in Microsoft Fabric", url: "https://learn.microsoft.com/en-us/fabric/admin/track-user-activities" },
    { judul: "Operation list", url: "https://learn.microsoft.com/en-us/fabric/admin/operation-list" },
    { judul: "Search the audit log (Purview)", url: "https://learn.microsoft.com/en-us/purview/audit-search" },
    { judul: "Audit log retention policies", url: "https://learn.microsoft.com/en-us/purview/audit-log-retention-policies" },
    { judul: "Recover or permanently delete items", url: "https://learn.microsoft.com/en-us/fabric/admin/item-recovery" },
    { judul: "SQL audit logs in Fabric Data Warehouse", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/sql-audit-logs" },
    { judul: "Configure SQL audit logs", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/configure-sql-audit-logs" },
    { judul: "OneLake diagnostics", url: "https://learn.microsoft.com/en-us/fabric/onelake/onelake-diagnostics-overview" },
    { judul: "Domains", url: "https://learn.microsoft.com/en-us/fabric/governance/domains" },
    { judul: "Domain-level default sensitivity labels", url: "https://learn.microsoft.com/en-us/fabric/governance/domain-default-sensitivity-label" },
    { judul: "Workspace identity", url: "https://learn.microsoft.com/en-us/fabric/security/workspace-identity" },
    { judul: "Trusted workspace access", url: "https://learn.microsoft.com/en-us/fabric/security/security-trusted-workspace-access" },
    { judul: "Workspace outbound access protection overview", url: "https://learn.microsoft.com/en-us/fabric/security/workspace-outbound-access-protection-overview" },
    { judul: "Outbound access protection for data engineering", url: "https://learn.microsoft.com/en-us/fabric/security/workspace-outbound-access-protection-data-engineering" },
    { judul: "Protect inbound traffic", url: "https://learn.microsoft.com/en-us/fabric/security/protect-inbound-traffic" },
  ],
  drills,
};
