// Bagian Fabric, dibuat dari bab persiapan ujian DP-700 yang faktanya diperiksa ke dokumentasi resmi pada 28 Des 2026. Daftar halaman resminya ada di sumber.
import { drills } from "./soal/fabric-14.js";

export default {
  id: "fabric-14",
  part: "fabric",
  title: "Lifecycle management: Git, database project, deployment pipeline",
  topik: "Lifecycle management, version control, dan lingkungan Dev, Test, Prod, Repository, commit, branch, merge, pull request, dan conflict, Git integration: connect, sinkron pertama, dan autentikasi, Source control panel, status item, Commit, Update, dan Undo, Konflik Git di Fabric dan tiga cara menyelesaikannya, Branch out, Checkout new branch, dan Switch branch",
  lead: "Sebuah laporan yang kemarin benar, hari ini menampilkan nol. Tidak ada yang tahu siapa mengubah apa, dan versi lamanya sudah tertimpa.",
  pembuka: `<p>Sebuah laporan yang kemarin benar, hari ini menampilkan nol. Tidak ada yang tahu siapa mengubah apa, dan versi lamanya sudah tertimpa. Bab ini tentang cara membuat kejadian seperti itu tidak terulang.</p>
<p>Kamu akan belajar mencatat setiap perubahan, memisahkan tempat coba-coba dari tempat yang dipakai Bu Ratna, mengurus skema database sebagai kode, lalu memindahkan hasil kerja ke produksi dengan aman, termasuk tahu apa yang ikut pindah dan apa yang tidak.</p>`,
  minutes: 110,
  goals: [
    "Menjelaskan commit, branch, merge, pull request, dan conflict dengan contoh dua orang di satu pipeline.",
    "Menyambungkan workspace ke Git, melakukan commit, update, undo, dan menyelesaikan konflik.",
    "Memilih antara branch out, checkout, dan switch tanpa menghapus item.",
    "Mengurus skema warehouse dan SQL database sebagai database project, lengkap dengan skrip sebelum dan sesudah deploy.",
    "Membuat deployment pipeline dan tahu apa yang disalin, dipasangkan, dan disambungkan ulang.",
    "Memilih nilai per lingkungan dan alur rilis yang cocok, dari tombol sampai kode.",
  ],
  terms: [
    { term: "deployment pipeline", def: "Fitur Fabric yang menyalin item dari satu workspace (stage) ke workspace berikutnya, misalnya dari Dev ke Test." },
    { term: "version control", def: "Cara mencatat setiap perubahan beserta siapa, kapan, dan isinya, sehingga versi lama bisa dibuka lagi." },
    { term: "Git", def: "Alat version control yang dipakai Fabric lewat Azure DevOps atau GitHub." },
    { term: "lifecycle management", def: "Pengelolaan perubahan dari ide, dicoba, dicatat, sampai dipakai di produksi. Sering disingkat ALM." },
    { term: "repository", def: "Tempat di server yang menyimpan file proyek beserta seluruh riwayatnya." },
    { term: "Azure DevOps", def: "Layanan Microsoft yang menyediakan repository Git dan alat tim pengembang." },
    { term: "GitHub", def: "Layanan penyedia repository Git yang juga bisa disambungkan ke Fabric." },
    { term: "commit", def: "Satu catatan perubahan di Git, lengkap dengan pesan, pembuat, dan waktunya." },
    { term: "branch", def: "Jalur kerja terpisah di repository, dibuat dari satu titik versi." },
    { term: "merge", def: "Menggabungkan perubahan dari satu branch ke branch lain." },
    { term: "pull request", def: "Permintaan agar orang lain memeriksa perubahan di branch-mu lalu menggabungkannya." },
    { term: "conflict", def: "Keadaan saat dua perubahan pada bagian yang sama tidak bisa digabung otomatis." },
    { term: "Git integration", def: "Fitur Fabric yang menyambungkan satu workspace ke satu branch dan folder di repository Git." },
    { term: "source control panel", def: "Panel di workspace untuk melihat perbedaan, commit, update, dan mengelola branch." },
    { term: "update", def: "Mengambil isi branch Git ke dalam workspace." },
    { term: "branch out", def: "Membuat branch baru dan menghubungkannya ke workspace lain untuk bekerja terpisah." },
    { term: "item definition", def: "Kumpulan file yang menjelaskan isi satu item Fabric, tanpa datanya." },
    { term: "logicalId", def: "Pengenal item di file .platform yang menghubungkan item workspace dengan folder di Git, lintas workspace." },
    { term: "autobinding", def: "Penyambungan otomatis sebuah item ke item yang dibutuhkannya di workspace atau stage tujuan." },
    { term: "database project", def: "Folder berisi file T-SQL yang menggambarkan seluruh skema satu database." },
    { term: "SQL project", def: "Sebutan lain database project; file pengaturannya berakhiran .sqlproj." },
    { term: "DACPAC", def: "File paket hasil build database project, berisi definisi skema yang siap diterapkan." },
    { term: "publish", def: "Menerapkan DACPAC ke database dengan menghitung selisihnya lalu menjalankan perintah yang dibutuhkan." },
    { term: "SqlPackage", def: "Alat baris perintah Microsoft untuk publish, membuat script, dan pekerjaan lain dengan DACPAC." },
    { term: "schema compare", def: "Alat yang membandingkan dua definisi database (database, project, atau DACPAC) dan menerapkan atau membuat script selisihnya." },
    { term: "pre-deployment script", def: "Skrip T-SQL yang dijalankan sebelum perubahan skema saat deploy." },
    { term: "post-deployment script", def: "Skrip T-SQL yang dijalankan sesudah perubahan skema saat deploy, misalnya untuk membuat ulang role." },
    { term: "stage", def: "Satu tahap di deployment pipeline yang diisi satu workspace." },
    { term: "deploy", def: "Menyalin item dari satu stage ke stage lain." },
    { term: "backward deployment", def: "Deploy dari stage belakang ke stage sebelumnya; hanya ke stage kosong dan semua item." },
    { term: "pairing", def: "Hubungan antara item di satu stage dengan item kembarannya di stage sebelah, yang menentukan apa yang ditimpa." },
    { term: "deployment rule", def: "Aturan di stage tujuan yang mengganti sumber data, parameter, atau default lakehouse setiap deploy." },
    { term: "value set", def: "Satu set nilai variabel di variable library; satu set aktif per workspace." },
    { term: "CI/CD", def: "Continuous integration dan continuous delivery atau deployment: menggabung, memeriksa, dan merilis perubahan secara teratur dan otomatis." },
    { term: "fabric-cicd", def: "Pustaka Python resmi untuk deploy definisi item dari repository ke workspace Fabric." },
  ],
  introduces: [],
  sections: [
    {
      title: "Laporan Bu Ratna rusak, dan tidak ada yang tahu siapa mengubah apa",
      topik: "Lifecycle management, version control, dan lingkungan Dev, Test, Prod",
      cakup: ["1.5"],
      isi: [
        `<p>Senin pukul 08.00, Bu Ratna mengirim tangkapan layar. Penjualan tanggal 3 November tiba-tiba Rp0. Jumat sore angkanya masih benar.</p>
<p>Kamu membuka pipeline penjualan. Isinya berubah, tapi tidak ada catatan siapa yang mengubah, kapan, atau kenapa. Dimas bilang ia "cuma coba-coba sedikit". Sinta juga sempat membukanya. Versi hari Jumat? Sudah tertimpa.</p>
<p>Ada dua masalah di cerita ini. Pertama, orang bereksperimen di tempat yang sama dengan yang dibaca Bu Ratna. Kedua, tidak ada riwayat untuk kembali ke keadaan sebelumnya.</p>
<h3>Pisahkan tempat coba-coba</h3>
<p>Obat masalah pertama: punya beberapa workspace dengan isi yang sama tapi perannya berbeda.</p>
<div class="tw"><table class="t"><thead><tr><th>Workspace</th><th>Dipakai untuk</th><th>Kalau rusak, siapa yang kena</th></tr></thead><tbody>
<tr><td>TokoKita-Dev</td><td>Mengubah dan mencoba</td><td>Hanya tim data</td></tr>
<tr><td>TokoKita-Test</td><td>Memeriksa perubahan dengan data yang mirip asli</td><td>Tim data dan penguji</td></tr>
<tr><td>TokoKita-Prod</td><td>Yang dibaca Bu Ratna setiap pagi</td><td>Semua orang</td></tr>
</tbody></table></div>
<p>Dev singkatan dari <i>development</i> (tempat membangun), Prod dari <i>production</i> (yang dipakai sungguhan). Perubahan baru naik ke Prod sesudah lolos di Test.</p>
<p>Di Fabric ada fitur yang menyalin isi satu workspace ke workspace berikutnya dengan beberapa klik, tanpa membuat ulang satu per satu. Namanya <dfn>deployment pipeline</dfn>. Jangan tertukar dengan Pipeline, yaitu item yang memindahkan data. Yang satu memindahkan <b>data</b>, yang satu memindahkan <b>buatanmu</b> (notebook, pipeline, lakehouse, dan seterusnya).</p>
<h3>Simpan riwayatnya</h3>
<p>Obat masalah kedua: setiap perubahan dicatat lengkap dengan siapa, kapan, dan isinya, sehingga versi lama bisa dibuka lagi. Cara kerja seperti ini namanya <dfn>version control</dfn>, atau pengendalian versi. Alat version control yang paling banyak dipakai, dan yang dipakai Fabric, adalah <dfn>Git</dfn>.</p>
<p>Seluruh urusan mengurus perubahan dari ide, dicoba, dicatat, sampai dipakai di Prod punya satu payung: <dfn>lifecycle management</dfn> (pengelolaan siklus hidup). Di halaman Microsoft kamu juga akan bertemu singkatan ALM, <i>application lifecycle management</i>, artinya sama.</p>
<p>Peta bab ini:</p>
<ul>
<li><b>Mencatat perubahan</b>: menyambungkan workspace ke Git.</li>
<li><b>Mengurus skema database sebagai kode</b>: proyek berisi file T-SQL.</li>
<li><b>Memindahkan antar lingkungan</b>: deployment pipeline, nilai yang berbeda tiap lingkungan, dan alat otomatis.</li>
</ul>
<aside class="soal"><p><b>Di soal ujian.</b> Di soal, "track changes", "history", "roll back", "who changed" menunjuk ke version control. "Promote content from development to test" menunjuk ke deployment pipeline atau alat rilis lain.</p></aside>
<h3>Contoh: satu perubahan dari awal sampai akhir</h3>
<p>Supaya petanya terasa, ikuti satu permintaan kecil. Bu Ratna minta pesanan yang batal tidak ikut dijumlahkan.</p>
<ol>
<li>Kamu mengubah saringan di TokoKita-Dev.</li>
<li>Kamu mencatat perubahan itu dengan pesan "buang pesanan batal".</li>
<li>Kamu menyalinnya ke TokoKita-Test dan membandingkan angkanya.</li>
<li>Kalau cocok, baru disalin ke TokoKita-Prod.</li>
</ol>
<p>Angkanya bisa dicek dengan tangan. Lima pesanan contoh berjumlah 585.000. Pesanan 1003 berstatus batal senilai 45.000, jadi hasil yang benar di Test adalah 540.000. Kalau Test menunjukkan angka lain, perubahan itu belum boleh naik.</p>
<details class="lanjut"><summary>Siapa saja dan data apa yang dipakai di bagian Fabric</summary>
<p>TokoKita di bagian ini menjual kopi, teh, dan bahan minuman. Datanya sengaja kecil supaya setiap angka bisa kamu hitung sendiri, jadi berbeda dengan database TokoKita yang kamu query di bab-bab SQL. Kode di bagian ini dibaca, bukan dijalankan di halaman, karena butuh Fabric.</p>
<ul><li><b>Bu Ratna</b>: pemilik toko, bertanya soal angka penjualan.</li><li><b>Dimas</b>: analis yang membuat laporan.</li><li><b>Sinta</b>: mengurus aplikasi toko dan databasenya.</li><li><b>Bayu</b>: admin Fabric di kantor.</li></ul>
<div class="tw"><table class="t"><tr><th>order_id</th><th>customer_id</th><th>order_date</th><th>status</th><th class="num">total_amount</th></tr>
<tr><td>1001</td><td>C01</td><td>2026-11-02</td><td>paid</td><td class="num">170.000</td></tr><tr><td>1002</td><td>C02</td><td>2026-11-02</td><td>paid</td><td class="num">30.000</td></tr><tr><td>1003</td><td>C01</td><td>2026-11-03</td><td>cancelled</td><td class="num">45.000</td></tr><tr><td>1004</td><td>C03</td><td>2026-11-03</td><td>paid</td><td class="num">255.000</td></tr><tr><td>1005</td><td>C02</td><td>2026-11-03</td><td>pending</td><td class="num">85.000</td></tr></table></div>
<p>Pelanggan: C01 Andi (Bandung), C02 Budi (Surabaya), C03 Citra (Medan). Produk: K01 Kopi Gayo 85.000, K02 Teh Melati 30.000, K03 Gula Aren 45.000.</p></details>`,
      ],
      cek: { q: "Bu Ratna ingin perubahan yang belum diuji tidak pernah mengganggu laporannya, dan kamu ingin bisa melihat versi hari Jumat. Susunan mana yang menjawab dua-duanya?", opsi: [
        { t: "Satu workspace saja, lalu minta semua orang menulis catatan perubahan di grup chat.", kenapa: "Catatan chat tidak menyimpan isi versi lama, dan eksperimen tetap terjadi di tempat yang dibaca Bu Ratna." },
        { t: "Workspace Dev dan Prod terpisah, dengan perubahan di Dev dicatat di Git.", benar: true, kenapa: "Betul. Pemisahan workspace melindungi laporan, Git menyimpan riwayatnya." },
        { t: "Workspace Dev dan Prod terpisah, tanpa riwayat karena Prod tidak disentuh.", kenapa: "Laporan memang lebih aman, tapi kamu tetap tidak bisa membuka versi hari Jumat di Dev." },
      ] },
      latihan: ["fabric-14-01"],
    },
    {
      title: "Kamu dan Dimas mengubah pipeline yang sama di hari yang sama",
      topik: "Repository, commit, branch, merge, pull request, dan conflict",
      cakup: ["1.5"],
      isi: [
        `<p>Selasa pagi ada dua pekerjaan untuk satu pipeline bernama <code>pl_penjualan</code>. Kamu diminta agar hanya pesanan <code>paid</code> yang dihitung. Dimas diminta agar langkah penyalinan mencoba ulang dua kali kalau gagal.</p>
<p>Isi pipeline itu, kalau ditulis sebagai teks, kira-kira begini (disederhanakan):</p>
<pre class="file"><code>baris 1   sumber: orders
baris 2   saring_status: semua
baris 3   percobaan_ulang: 0
baris 4   tujuan: lh_silver</code></pre>
<p>Kalau kalian berdua mengedit langsung di satu workspace, yang menyimpan belakangan bisa menimpa yang duluan. Git memberi jalan lain.</p>
<h3>Satu tempat penyimpanan bersama</h3>
<p>Pertama, ada satu tempat di server yang menyimpan semua file proyek beserta riwayatnya. Tempat itu namanya <dfn>repository</dfn>, sering disingkat <i>repo</i>. Layanan penyedia repo yang bisa disambungkan ke Fabric ada dua: <dfn>Azure DevOps</dfn> milik Microsoft, dan <dfn>GitHub</dfn>.</p>
<h3>Catatan satu perubahan</h3>
<p>Setiap kali kamu menyimpan sekumpulan perubahan ke repo, lengkap dengan pesan pendek, itu satu <dfn>commit</dfn>. Contoh pesannya: "hanya hitung pesanan paid". Commit menyimpan siapa, kapan, dan baris mana yang berubah. Itu jawaban untuk "siapa mengubah apa".</p>
<h3>Jalur kerja masing-masing</h3>
<p>Kalian tidak mau saling mengganggu selagi belum selesai. Jadi masing-masing membuat salinan jalur sendiri dari versi utama. Jalur itu namanya <dfn>branch</dfn> (cabang). Versi utama biasanya bernama <code>main</code>.</p>
<div class="tw"><table class="t"><thead><tr><th>Branch</th><th>Baris 2</th><th>Baris 3</th></tr></thead><tbody>
<tr><td>main (versi Senin)</td><td>semua</td><td>0</td></tr>
<tr><td>fitur-paid (punyamu)</td><td>paid</td><td>0</td></tr>
<tr><td>fitur-ulang (Dimas)</td><td>semua</td><td>2</td></tr>
</tbody></table></div>
<p>Menggabungkan isi satu branch ke branch lain namanya <dfn>merge</dfn>. Kalian mengubah baris yang berbeda, jadi Git bisa menggabungkannya sendiri: <code>main</code> akhirnya berisi <code>paid</code> dan <code>2</code>.</p>
<p>Sebelum digabung, biasanya kamu meminta orang lain membaca perubahanmu. Permintaan resmi "tolong periksa lalu gabungkan branch-ku" namanya <dfn>pull request</dfn> (PR). Di dalamnya terlihat baris lama dan baris baru, orang bisa memberi komentar, lalu menyetujui atau menolak.</p>
<h3>Kalau baris yang sama diubah dua orang</h3>
<p>Lain cerita kalau Dimas juga mengubah baris 2, menjadi <code>paid_atau_pending</code>. Sekarang ada dua jawaban untuk satu baris. Git tidak boleh menebak, jadi ia berhenti dan meminta manusia memilih. Keadaan itu namanya <dfn>conflict</dfn>.</p>
<ol class="alur"><li>Buat branch</li><li>Ubah dan commit</li><li>Buka pull request</li><li>Diperiksa</li><li>Merge ke main</li></ol>
<aside class="jebak"><p><b>Yang sering salah.</b> Commit dan merge sering tertukar. Commit <b>mencatat</b> perubahanmu di branch-mu. Merge <b>membawa</b> perubahan dari satu branch ke branch lain. Sudah commit belum berarti sudah masuk <code>main</code>.</p></aside>
<h3>Sesudah merge</h3>
<p>Branch utama sekarang berisi dua perubahan sekaligus, lengkap dengan dua catatan commit. Kalau Jumat depan angkanya aneh, kamu membuka riwayat <code>main</code>, menemukan catatan "hanya hitung pesanan paid", lalu melihat baris lama dan barunya. Kalau perubahan itu memang salah, versinya bisa dikembalikan.</p>
<p>Bandingkan dengan cerita di awal bab: tidak ada catatan, tidak ada versi lama. Bedanya bukan pada orangnya yang lebih teliti, tapi pada alatnya yang menyimpan semuanya.</p>`,
      ],
      cek: { q: "Kamu sudah commit perubahan di branch fitur-paid. Dimas membuka main dan belum melihat saringan paid. Apa yang kurang?", opsi: [
        { t: "Kamu perlu commit sekali lagi di branch yang sama supaya Git menyebarkannya.", kenapa: "Commit tambahan tetap tinggal di fitur-paid. Tidak ada penyebaran otomatis ke branch lain." },
        { t: "Branch fitur-paid belum di-merge ke main, biasanya lewat pull request.", benar: true, kenapa: "Betul. Commit mencatat di branch-mu, merge yang membawanya ke main." },
        { t: "Dimas perlu menghapus branch-nya sendiri supaya main menerima perubahanmu.", kenapa: "Branch Dimas tidak menghalangi apa pun. main hanya berubah kalau ada yang menggabungkan ke sana." },
      ] },
      latihan: ["fabric-14-02"],
    },
    {
      title: "Menyambungkan TokoKita-Dev ke repo untuk pertama kali",
      topik: "Git integration: connect, sinkron pertama, dan autentikasi",
      cakup: ["1.5"],
      isi: [
        `<p>Repo sudah dibuat Bayu. Sekarang workspace TokoKita-Dev harus tahu repo itu ada. Fitur Fabric yang menyambungkan satu workspace ke repo Git namanya <dfn>Git integration</dfn>.</p>
<p>Sambungannya dibuat di <b>Workspace settings</b>, lalu <b>Git integration</b>. Kamu memilih penyedia, lalu menentukan tujuan yang tepat.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dipilih</th><th>Azure DevOps</th><th>GitHub</th></tr></thead><tbody>
<tr><td>Alamat</td><td>Organization, Project, Git repository</td><td>Repository URL</td></tr>
<tr><td>Branch</td><td>Pilih yang ada atau buat baru</td><td>Pilih yang ada atau buat baru</td></tr>
<tr><td>Folder</td><td>Nama folder; kosong berarti folder paling atas (root)</td><td>Sama</td></tr>
</tbody></table></div>
<p>Aturannya: satu workspace hanya tersambung ke <b>satu branch</b> dan <b>satu folder</b> pada satu waktu. Folder itu berguna, misalnya dua workspace memakai branch yang sama tapi folder berbeda.</p>
<h3>Bagaimana membuktikan siapa kamu</h3>
<ul>
<li><b>Azure DevOps</b>: masuk dengan <b>OAuth2</b> (login akun seperti biasa) atau dengan <b>service principal</b>. Format alamatnya <code>https://dev.azure.com/{organisasi}/{proyek}/_git/{repo}</code>, atau bentuk lama <code>https://{organisasi}.visualstudio.com/{proyek}/_git/{repo}</code>.</li>
<li><b>GitHub</b>: memakai <b>personal access token</b> (PAT), semacam kata sandi khusus yang kamu buat di GitHub. Token <i>fine-grained</i> (disarankan) butuh izin <b>Contents</b> baca dan tulis. Token <i>classic</i> butuh scope (cakupan izin) <code>repo</code>. Repository URL boleh dikosongkan untuk github.com, wajib untuk GitHub Enterprise (ghe.com).</li>
</ul>
<p>Hanya versi cloud yang didukung: Azure DevOps, GitHub, dan GitHub Enterprise cloud. Server GitHub yang dipasang sendiri di kantor tidak bisa.</p>
<p>Koneksi Git juga <b>milik tiap pengguna</b>. Dimas yang membuka workspace yang sudah tersambung tetap harus menyambungkan akunnya sendiri, di tab akun pada panel kontrol sumber. Azure DevOps biasanya tersambung otomatis, GitHub perlu diisi sendiri. Jangan berbagi satu token.</p>
<h3>Sinkron pertama: siapa menimpa siapa</h3>
<div class="tw"><table class="t"><thead><tr><th>Keadaan saat connect</th><th>Yang terjadi</th></tr></thead><tbody>
<tr><td>Workspace berisi, branch kosong</td><td>Isi workspace disalin ke Git.</td></tr>
<tr><td>Workspace kosong, branch berisi</td><td>Isi Git disalin ke workspace.</td></tr>
<tr><td>Dua-duanya berisi</td><td>Kamu harus memilih arah. Tidak bisa lanjut tanpa memilih.</td></tr>
</tbody></table></div>
<p>Pilihan di baris ketiga berbahaya kalau asal klik. Memilih commit berarti isi workspace menimpa isi Git. Memilih update berarti isi Git menimpa workspace, dan isi workspace hilang. Branch Git bisa dikembalikan ke versi lama, workspace tidak. Karena itu Fabric meminta konfirmasi untuk arah kedua.</p>
<aside class="soal"><p><b>Di soal ujian.</b> "The workspace and the branch both contain items" menunjuk ke keharusan memilih arah. Kata "preserve the workspace items" berarti jangan pilih arah dari Git ke workspace.</p></aside>
<h3>Ceklis sebelum menekan Connect</h3>
<ul>
<li>Kamu Admin di workspace itu.</li>
<li>Workspace memakai capacity.</li>
<li>Repo sudah ada, dan kamu punya akses ke sana.</li>
<li>Kamu sudah tahu sisi mana yang menang kalau dua-duanya berisi.</li>
</ul>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> cari peran orangnya lebih dulu. Kalau ceritanya "cannot connect the workspace", tanyakan apakah ia Admin, apakah tenant setting untuk penyedianya menyala, dan apakah tokennya punya izin yang cukup.</p></aside>`,
      ],
      cek: { q: "Workspace TokoKita-Dev berisi 6 item, branch yang dipilih juga sudah berisi item lama dari percobaan. Kamu tidak mau kehilangan isi workspace. Apa yang dipilih saat sinkron pertama?", opsi: [
        { t: "Sinkron dari Git ke workspace, karena versi di Git lebih aman dipakai.", kenapa: "Arah ini menimpa workspace dengan isi percobaan lama. Itu kebalikan dari yang kamu mau." },
        { t: "Sinkron dari workspace ke Git, sehingga isi workspace dicatat di branch.", benar: true, kenapa: "Betul. Isi branch tertimpa, tapi branch Git masih bisa dikembalikan ke versi lama." },
        { t: "Tidak memilih apa-apa dulu, lalu bekerja seperti biasa sampai keadaannya jelas.", kenapa: "Fabric tidak membiarkan itu. Selama arah belum dipilih, kamu tidak bisa lanjut." },
      ] },
      latihan: ["fabric-14-04"],
    },
    {
      title: "Angka kecil di ikon Source control itu artinya apa?",
      topik: "Source control panel, status item, Commit, Update, dan Undo",
      cakup: ["1.5"],
      isi: [
        `<p>Rabu pagi kamu membuka TokoKita-Dev. Di atas ada ikon <b>Source control</b> dengan angka 2. Kemarin angkanya 0.</p>
<p>Angka itu jumlah item yang berbeda antara workspace dan branch. Panel yang terbuka kalau ikonnya diklik namanya <dfn>source control panel</dfn>. Isinya tiga tab: <b>Commits and updates</b>, <b>Branches</b>, dan detail akun (tab ketiga ini sekarang hanya muncul untuk GitHub).</p>
<p>Di tab pertama ada dua daftar, dan arahnya berlawanan:</p>
<div class="tw"><table class="t"><thead><tr><th>Daftar</th><th>Isinya</th><th>Tombolnya</th><th>Arahnya</th></tr></thead><tbody>
<tr><td><b>Changes</b></td><td>Yang kamu ubah di workspace dan belum dicatat di Git</td><td>Commit</td><td>Workspace ke Git</td></tr>
<tr><td><b>Updates</b></td><td>Yang berubah di branch dan belum masuk workspace</td><td>Update all</td><td>Git ke workspace</td></tr>
</tbody></table></div>
<p>Mengambil isi branch ke workspace ini disebut <dfn>update</dfn>. Perubahan yang kamu simpan di workspace tidak otomatis masuk Git. Ia tinggal di workspace sampai kamu commit.</p>
<h3>Dua aturan yang sering keluar</h3>
<ul>
<li><b>Commit bisa dipilih per item.</b> Kamu boleh mencentang hanya notebook yang sudah beres.</li>
<li><b>Update selalu seluruh branch</b>, sampai commit terbaru. Tidak bisa memilih item.</li>
</ul>
<p>Lalu urutannya: <b>kalau ada perubahan masuk dari Git, commit dimatikan</b> sampai kamu update dulu. Ibaratnya, kamu harus membaca surat terbaru sebelum membalasnya. Commit dan update juga tidak bisa sekaligus, satu arah dalam satu waktu.</p>
<h3>Status tiap item</h3>
<p>Di daftar item workspace muncul kolom <b>Git status</b>.</p>
<div class="tw"><table class="t"><thead><tr><th>Status</th><th>Artinya</th></tr></thead><tbody>
<tr><td>Synced</td><td>Sama persis di workspace dan branch.</td></tr>
<tr><td>Uncommitted changes</td><td>Diubah di workspace, belum dicatat di Git.</td></tr>
<tr><td>Update required</td><td>Branch punya versi lebih baru yang belum masuk workspace.</td></tr>
<tr><td>Conflict</td><td>Item yang sama diubah di workspace <b>dan</b> di branch.</td></tr>
<tr><td>Unsupported item</td><td>Jenis item ini belum bisa disimpan ke Git.</td></tr>
</tbody></table></div>
<p>Ada juga tanda peringatan untuk item yang isinya sama di dua sisi tetapi perlu diperbarui ke commit terakhir.</p>
<h3>Batal tanpa commit: Undo</h3>
<p>Kalau perubahan di workspace ternyata salah, pilih itemnya di daftar Changes, centang kotak persetujuan bahwa item bisa terhapus, lalu <b>Undo</b>. Item kembali ke keadaan saat terakhir sinkron. Ada dua jebakan:</p>
<ul>
<li>Item yang <b>baru</b> kamu buat akan <b>dihapus permanen</b>, karena dulu memang belum ada.</li>
<li>Item yang <b>kamu hapus</b> lalu dipulihkan lewat Undo dibuat sebagai item baru. Label kerahasiaannya hilang dan harus dipasang lagi, pemiliknya menjadi kamu. Datanya juga tidak ikut kembali, hanya definisinya.</li>
</ul>
<h3>Ingin menyimpan tanpa menyentuh branch utama</h3>
<p>Tombol <b>Commit to new branch</b> membuat branch baru dari keadaan sinkron terakhir, lalu mencatat perubahanmu di sana. Workspace <b>tidak</b> pindah koneksi dan isinya tidak berubah. Tombol ini tetap bisa dipakai walau ada perubahan masuk yang mematikan Commit biasa.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira Update bisa mengambil satu item saja. Tidak bisa. Yang bisa dipilih satu per satu adalah Commit dan Undo.</p></aside>`,
      ],
      cek: { q: "Di Updates ada 3 item dari Dimas, di Changes ada 1 notebook-mu yang lain. Tombol Commit tidak bisa diklik. Apa sebabnya?", opsi: [
        { t: "Ada perubahan masuk dari Git, jadi workspace harus di-update dulu.", benar: true, kenapa: "Betul. Selama ada Updates, commit biasa dimatikan." },
        { t: "Notebook-mu harus di-Undo dulu supaya daftar Changes kosong.", kenapa: "Undo justru membuang pekerjaanmu. Yang harus dibereskan adalah perubahan masuk." },
        { t: "Kamu harus memilih satu dari 3 item Updates lalu mengambilnya saja.", kenapa: "Update tidak bisa per item. Ia selalu mengambil seluruh branch." },
      ] },
      latihan: ["fabric-14-05"],
    },
    {
      title: "Item yang sama diubah di dua tempat, mana yang menang?",
      topik: "Konflik Git di Fabric dan tiga cara menyelesaikannya",
      cakup: ["1.5"],
      isi: [
        `<p>Kamis sore kamu mengubah notebook <code>nb_bersih</code> di workspace. Siangnya Dimas sudah menggabungkan perubahan notebook yang sama ke branch yang tersambung. Status notebook itu sekarang <b>Conflict</b>, dan tombol Commit mati.</p>
<p>Di Fabric, conflict dinilai per <b>item</b>: item yang sama berubah di workspace dan di branch. Saat kamu memilih Update, muncul tombol <b>Resolve Conflicts</b>. Ada tiga jalan keluar.</p>
<h3>Jalan 1: pilih di layar</h3>
<p>Untuk tiap item yang bentrok, pilih salah satu:</p>
<div class="tw"><table class="t"><thead><tr><th>Pilihan</th><th>Yang menang</th><th>Sesudahnya</th></tr></thead><tbody>
<tr><td><b>Accept incoming changes</b></td><td>Versi dari Git</td><td>Perubahan di workspace hilang. Status menjadi synced kalau impor berhasil.</td></tr>
<tr><td><b>Keep current content</b></td><td>Versi di workspace</td><td>Sesudah update, status menjadi uncommitted changes, karena versimu belum dicatat di Git.</td></tr>
</tbody></table></div>
<p>Sebelum memilih, kamu bisa membuka dialog perbandingan untuk melihat dua versi berdampingan.</p>
<h3>Jalan 2: kembali ke keadaan sinkron terakhir</h3>
<p>Pakai Undo di workspace, atau <code>git revert</code> di repo (perintah Git yang membuat commit baru untuk membatalkan commit lama). Cara lain, putuskan koneksi lalu sambungkan lagi dan pilih arah. Bedanya penting: menyambung ulang menimpa <b>semua</b> isi satu sisi, bukan hanya item yang bentrok.</p>
<h3>Jalan 3: selesaikan di Git</h3>
<p>Ini yang dipakai kalau kamu mau menggabungkan dua perubahan, bukan membuang salah satu. Urutannya:</p>
<ol>
<li>Di source control panel, <b>checkout branch baru</b> (buat branch baru lalu pindah ke sana) dari titik sinkron terakhir. Isi workspace tidak berubah, jadi perubahanmu tetap ada.</li>
<li><b>Commit</b> perubahanmu ke branch baru itu.</li>
<li>Di Git, selesaikan conflict antara branch lama dan branch baru.</li>
<li><b>Merge</b> branch baru ke branch lama, biasanya lewat pull request.</li>
<li>Di Fabric, <b>pindahkan workspace kembali</b> ke branch lama.</li>
</ol>
<ol class="alur"><li>Checkout branch baru</li><li>Commit</li><li>Selesaikan di Git</li><li>Merge</li><li>Switch ke branch awal</li></ol>
<p>Kalau kebutuhannya berbeda, pilihannya begini:</p>
<div class="tw"><table class="t"><thead><tr><th>Kalau yang kamu mau</th><th>Pilih</th></tr></thead><tbody>
<tr><td>Versi Dimas saja</td><td>Accept incoming changes</td></tr>
<tr><td>Versimu saja</td><td>Keep current content</td></tr>
<tr><td>Gabungan keduanya</td><td>Selesaikan di Git lewat branch baru dan pull request</td></tr>
</tbody></table></div>
<aside class="soal"><p><b>Di soal ujian.</b> Frasa "keep both changes" atau "review before merging" mengarah ke penyelesaian di Git. "Discard the workspace changes" mengarah ke Accept incoming changes.</p></aside>
<h3>Contoh satu baris</h3>
<p>Di workspace, <code>nb_bersih</code> membuang baris dengan jumlah kosong. Di branch, Dimas menambah kolom <code>kanal</code> pada notebook yang sama. Pilih Accept incoming changes, saringanmu hilang. Pilih Keep current content, kolom Dimas tidak masuk ke workspace dan akan tertimpa saat kamu commit. Hanya penyelesaian di Git yang menyimpan keduanya.</p>
<h3>Cara mengurangi conflict</h3>
<p>Kerjakan satu hal di satu branch, gabungkan sering-sering, dan lakukan update sebelum mulai mengedit. Makin lama dua jalur berpisah, makin besar kemungkinan keduanya menyentuh bagian yang sama.</p>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> hitung berapa item yang benar-benar bentrok. Jawaban yang menimpa seluruh workspace biasanya terlalu besar untuk satu item yang bermasalah, apalagi kalau soal meminta perubahan lain tetap utuh.</p></aside>`,
      ],
      cek: { q: "Kamu ingin perubahanmu dan perubahan Dimas pada satu notebook sama-sama dipertahankan, dengan diperiksa dulu. Apa langkah pertamanya?", opsi: [
        { t: "Checkout branch baru dari titik sinkron terakhir, lalu commit perubahanmu di sana.", benar: true, kenapa: "Betul. Perubahanmu aman di branch sendiri, lalu digabung lewat pull request." },
        { t: "Pilih Accept incoming changes, lalu ketik ulang perubahanmu dari ingatan.", kenapa: "Accept incoming changes membuang perubahanmu. Mengetik ulang rawan salah dan tidak bisa diperiksa sebagai gabungan." },
        { t: "Putuskan koneksi, sambungkan lagi, lalu biarkan Fabric menggabungkan keduanya.", kenapa: "Menyambung ulang tidak menggabungkan. Satu sisi menimpa seluruh sisi lain." },
      ] },
      latihan: ["fabric-14-07"],
    },
    {
      title: "Tiga tombol bercabang yang mirip tapi akibatnya beda jauh",
      topik: "Branch out, Checkout new branch, dan Switch branch",
      cakup: ["1.5"],
      isi: [
        `<p>Kamu mau mengerjakan fitur "diskon anggota" tanpa mengusik workspace bersama. Di tab <b>Branches</b> ada tiga tombol yang namanya mirip. Salah pilih bisa menghapus item.</p>
<p>Tombol pertama adalah <dfn>branch out</dfn> (di layar: Branch out to another workspace), yaitu membuat branch baru lalu mengerjakannya di workspace lain. Dua lainnya, <b>Checkout new branch</b> dan <b>Switch branch</b>, bekerja pada workspace yang sedang kamu buka.</p>
<div class="tw"><table class="t"><thead><tr><th>Tombol</th><th>Workspace yang terpengaruh</th><th>Isi workspace</th></tr></thead><tbody>
<tr><td>Branch out</td><td>Workspace lain (baru atau yang sudah ada)</td><td>Diisi dari branch baru</td></tr>
<tr><td>Checkout new branch</td><td>Workspace ini, pindah koneksi ke branch baru</td><td><b>Tidak berubah</b>, termasuk yang belum di-commit</td></tr>
<tr><td>Switch branch</td><td>Workspace ini, pindah ke branch lain</td><td><b>Ditimpa</b> isi branch tujuan</td></tr>
</tbody></table></div>
<h3>Branch out: ruang kerja pribadi</h3>
<p>Branch out membuat branch baru dari branch yang sedang tersambung, lalu menghubungkannya ke workspace baru atau ke workspace yang sudah ada. Workspace bersama tidak disentuh. Sesudah selesai, commit di branch fitur, lalu buat pull request ke branch utama. Begitu di-merge, workspace bersama mendapat tawaran update.</p>
<ul>
<li>Secara bawaan <b>semua item</b> ikut. Kamu bisa memilih <b>Select items individually</b> untuk sebagian saja. Item yang bergantung pada item lain harus ikut dipilih; ada tombol untuk memilih item terkait. Item tambahan bisa disusulkan lewat <b>Add more items</b>.</li>
<li><b>Setelan workspace tidak ikut disalin</b>, jadi atur ulang di workspace baru.</li>
<li>Kalau memakai workspace yang sudah ada, item di sana yang tidak tersimpan di Git bisa terhapus. Simpan dulu.</li>
<li>Workspace tujuan butuh capacity, tidak boleh memakai template app, dan tidak boleh punya workspace cabang sendiri.</li>
</ul>
<h3>Switch branch: ganti isi workspace ini</h3>
<p>Switch menimpa semua item dengan versi di branch tujuan. Item yang ada di branch lama tetapi tidak ada di branch baru <b>dihapus</b>. Kamu harus mencentang pengakuan bahwa item bisa terhapus. Switch <b>tidak bisa</b> dilakukan selama masih ada perubahan yang belum di-commit. Branch tujuan juga harus punya folder yang sama.</p>
<h3>Checkout new branch: pindah jalur, isi tetap</h3>
<p>Branch baru dibuat dari commit terakhir yang tersinkron, lalu workspace tersambung ke sana. Isinya tidak disentuh. Ini yang dipakai saat menyelesaikan conflict di Git.</p>
<div class="tw"><table class="t"><thead><tr><th>Kalau kebutuhannya</th><th>Pilih</th></tr></thead><tbody>
<tr><td>Mengerjakan fitur tanpa mengganggu tim</td><td>Branch out</td></tr>
<tr><td>Menyelamatkan perubahan yang belum di-commit ke branch lain</td><td>Checkout new branch (atau Commit to new branch)</td></tr>
<tr><td>Melihat isi branch rilis di workspace ini</td><td>Switch branch</td></tr>
</tbody></table></div>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira branch out menyalin data. Yang disalin hanya definisi item. Lakehouse di workspace baru lahir kosong.</p></aside>
<h3>Contoh satu minggu</h3>
<p>Senin kamu branch out ke workspace pribadi. Selasa dan Rabu kamu mengedit dan commit di sana. Kamis kamu membuat pull request, Dimas memeriksa. Jumat di-merge, lalu workspace bersama di-update. Selama empat hari itu tidak ada satu pun perubahan setengah jadi yang dilihat tim.</p>`,
      ],
      cek: { q: "Workspace-mu berisi notebook yang belum di-commit. Kamu ingin pindah ke branch baru dan notebook itu tetap ada. Mana yang cocok?", opsi: [
        { t: "Switch branch ke branch yang baru dibuat di repo.", kenapa: "Switch ditolak selama ada perubahan belum di-commit, dan ia menimpa isi workspace." },
        { t: "Checkout new branch dari workspace yang sama.", benar: true, kenapa: "Betul. Koneksi pindah, isi workspace termasuk yang belum di-commit tetap." },
        { t: "Branch out ke workspace baru, lalu kerjakan di sana.", kenapa: "Workspace baru diisi dari Git. Notebook yang belum di-commit tidak ada di sana." },
      ] },
      latihan: ["fabric-14-09"],
    },
    {
      title: "Kenapa Dimas tidak melihat tombol Git sama sekali?",
      topik: "Siapa boleh apa di Git integration dan tenant settings",
      cakup: ["1.5"],
      isi: [
        `<p>Dimas diberi peran Viewer di TokoKita-Dev. Ia bertanya, "Tombol Git-nya di mana?" Jawabannya: memang tidak ada untuk dia. Viewer tidak bisa melakukan apa pun soal Git dan tidak melihat informasi apa pun tentangnya.</p>
<p>Ada tiga lapis penentu: tombol tenant, peran di workspace, dan izin di Git.</p>
<h3>Lapis 1: tenant settings</h3>
<div class="tw"><table class="t"><thead><tr><th>Setelan (diringkas)</th><th>Bawaan</th><th>Catatan</th></tr></thead><tbody>
<tr><td>Sinkron workspace dengan repo <b>Azure DevOps</b></td><td>Menyala</td><td>Matikan untuk melarang.</td></tr>
<tr><td>Sinkron workspace dengan repo <b>GitHub</b></td><td><b>Mati</b></td><td>Harus dinyalakan dulu.</td></tr>
<tr><td>Ekspor item ke repo di <b>wilayah geografis lain</b></td><td>Diatur admin</td><td>Berlaku untuk Azure DevOps. GitHub tidak bisa dipaksa mematuhinya.</td></tr>
<tr><td>Ekspor item yang punya <b>sensitivity label</b></td><td>Diatur admin</td><td>Label tidak ikut terekspor, jadi admin memilih melarang atau mengizinkan.</td></tr>
</tbody></table></div>
<p>Tenant admin boleh <b>mendelegasikan</b> setelan ini, artinya menyerahkan hak memutuskan ke tingkat di bawahnya: capacity admin untuk capacity-nya, lalu workspace admin untuk workspace-nya. Contoh: GitHub mati di tingkat tenant, tetapi karena didelegasikan, admin TokoKita-Dev menyalakannya hanya untuk workspace itu. Tanpa delegasi, pilihan tenant terkunci.</p>
<p>Setelan ini dinilai dari akun Fabric orang yang menekan tombol, bukan dari akun yang dipakai masuk ke repo.</p>
<h3>Lapis 2: peran workspace</h3>
<div class="tw"><table class="t"><thead><tr><th>Operasi</th><th>Yang boleh</th></tr></thead><tbody>
<tr><td>Connect, sinkron awal, disconnect</td><td>Hanya Admin</td></tr>
<tr><td>Melihat detail koneksi dan Git status</td><td>Admin, Member, Contributor</td></tr>
<tr><td>Commit dan update</td><td>Minimal Contributor dengan izin <b>Write atas semua item</b> di workspace, ditambah izin Git yang sesuai</td></tr>
<tr><td>Membuat branch dari Fabric, pindah branch</td><td>Admin; Member dan Contributor hanya kalau setelan di bawah menyala</td></tr>
<tr><td>Branch out ke workspace lain</td><td>Admin, Member, Contributor</td></tr>
</tbody></table></div>
<p>Setelan itu namanya <b>Allow users with at least Contributor role to change Git branch</b>. Dinyalakan per workspace oleh Admin, butuh koneksi Git yang aktif, dan tidak bisa dimatikan dari tingkat tenant. Ia tidak mengubah siapa yang boleh connect atau disconnect.</p>
<p>Kadang ada dua syarat tambahan untuk commit dan update. Pertama, bila organisasi melarang orang mengubah item milik orang lain, kamu harus pemilik itemnya. Kedua, bila item memakai sesuatu dari luar workspace, kamu butuh izin <b>Build</b> di sana. Contoh: report-mu memakai model di workspace lain, jadi kamu perlu Build pada model itu.</p>
<p>Halaman resmi punya satu ketidakcocokan: di daftar tab Branches, <i>Checkout new branch</i> ditulis khusus Admin, sedangkan tabel izinnya membolehkan Member dan Contributor saat setelan menyala.</p>
<h3>Lapis 3: izin di Git</h3>
<p>Untuk update cukup izin baca. Untuk commit, kamu butuh baca dan tulis, dan aturan branch harus membolehkan commit langsung. Di GitHub itu izin <b>Contents</b>.</p>
<aside class="tips"><p>Ingat protection policy pada label: saat ini Git integration dan deployment pipeline hanya melihat izin workspace. Microsoft sudah mengumumkan perubahan: mulai 28 Februari 2027, pengguna tanpa izin baca-tulis pada item yang terkena tidak bisa memakai Git integration.</p></aside>
<p>Contoh: Sinta adalah Member. Ia bisa commit dan update kalau punya Write atas semua item, tetapi tidak bisa menyambungkan workspace baru ke Git.</p>`,
      ],
      cek: { q: "Contributor di workspace yang tersambung ke Git ingin pindah ke branch lain. Tombolnya tidak aktif. Apa yang perlu dilakukan Admin?", opsi: [
        { t: "Memberi Contributor izin Contents tambahan di tenant settings Fabric.", kenapa: "Contents adalah izin di GitHub, bukan setelan tenant Fabric." },
        { t: "Menyalakan setelan yang membolehkan Contributor mengganti Git branch.", benar: true, kenapa: "Betul. Setelannya per workspace, dan Contributor juga butuh Write atas semua item." },
        { t: "Memutus koneksi Git lalu meminta Contributor menyambungkannya kembali.", kenapa: "Connect dan disconnect hanya untuk Admin, jadi Contributor tidak bisa melakukannya." },
      ] },
      latihan: ["fabric-14-10"],
    },
    {
      title: "Membuka repo: kok isinya folder-folder berakhiran aneh?",
      topik: "Item definition, .platform, logicalId, item yang didukung, dan batasannya",
      cakup: ["1.5"],
      isi: [
        `<p>Sesudah commit pertama, kamu membuka repo di browser. Ada folder <code>pl_penjualan.DataPipeline</code>, <code>nb_bersih.Notebook</code>, dan <code>lh_silver.Lakehouse</code>. Tidak ada file berisi baris pesanan sama sekali.</p>
<p>Git menyimpan <b>resep</b> setiap item, bukan datanya. File-file yang menjelaskan isi satu item itu namanya <dfn>item definition</dfn>. Contoh: kode notebook, susunan activity pipeline, keterangan lakehouse. Baris di tabel tidak ikut.</p>
<h3>Nama folder</h3>
<p>Polanya <code>{nama tampilan}.{jenis item}</code>. Karakter yang tidak boleh dipakai di nama folder diganti dengan kode, dan kalau nama itu tidak bisa dipakai, folder diberi nama <i>logical ID</i> (dijelaskan di bawah). Folder workspace juga dicerminkan di repo, sampai 10 tingkat. Folder kosong tidak disalin.</p>
<h3>File .platform</h3>
<p>Di setiap folder item ada file sistem bernama <code>.platform</code> yang dibuat otomatis:</p>
<pre class="file"><code>{
  "version": "2.0",
  "metadata": { "type": "Notebook", "displayName": "nb_bersih" },
  "config": { "logicalId": "e553e3b0-0260-4141-a42a-70a24872f88d" }
}</code></pre>
<p>Baris <code>metadata</code> menyebut jenis dan nama item (deskripsi boleh ada). Yang penting adalah <dfn>logicalId</dfn>: nomor pengenal yang menghubungkan item di workspace dengan folder di Git, lintas workspace. Item dengan logicalId sama dianggap item yang sama, walau nama atau foldernya berubah. ID item di workspace berbeda-beda; logicalId yang menyatukan.</p>
<ul>
<li>Satu workspace tidak boleh punya dua item dengan logicalId yang sama.</li>
<li>Jangan mengubahnya. Pengecualiannya: kalau kamu membuat item baru dengan menyalin folder di repo, ganti logicalId dan nama tampilannya.</li>
<li>Versi lama memakai dua file, <code>item.metadata.json</code> dan <code>item.config.json</code>. Versi sekarang menggabungkannya menjadi <code>.platform</code>. Tidak boleh ada ketiganya sekaligus.</li>
</ul>
<h3>Hal yang perlu kamu tahu saat commit</h3>
<ul>
<li>File tambahan di <b>dalam</b> folder item yang bukan bagian definisi akan <b>dihapus</b> saat commit. File di luar folder item dibiarkan.</li>
<li>Kadang muncul perbedaan kecil yang tidak kamu buat, misalnya akhir baris berubah dari gaya Windows (CRLF) menjadi LF. Artinya tidak berubah.</li>
<li>Item yang jenisnya belum didukung <b>diabaikan</b>. Tidak disimpan, tapi juga tidak dihapus. Ia tampil di panel tetapi tidak bisa di-commit.</li>
</ul>
<p>Item yang hilang dari workspace lalu dibuat kembali oleh Undo atau Update mendapat ID baru. Berbeda dengan memulihkannya dari recycle bin, yang mempertahankan ID lama dan datanya. Kalau satu item sampai dipulihkan lewat dua jalan itu sekaligus, bisa muncul dua item kembar. Periksa daftar item sebelum commit.</p>
<aside class="soal"><p><b>Di soal ujian.</b> "Maintain the link between workspace item and Git after renaming" jawabannya logicalId, bukan nama folder. "Data must be versioned" tidak bisa dipenuhi Git integration, karena datanya tidak ikut.</p></aside>
<p>Contoh: kamu membuka folder <code>nb_bersih.Notebook</code> dan menemukan file kode beserta <code>.platform</code>. Itulah seluruh isi notebook menurut Git.</p>
<h3>Tidak semua item bisa masuk Git</h3>
<p>Bayu mengingatkan, "Jangan asumsikan semua item bisa masuk Git." Benar. Daftarnya panjang dan beberapa masih <b>preview</b> (uji coba). Berikut yang paling relevan untuk data engineer, menurut daftar resmi per Desember 2026.</p>
<div class="tw"><table class="t"><thead><tr><th>Kelompok</th><th>Didukung Git integration</th></tr></thead><tbody>
<tr><td>Data Engineering</td><td>Lakehouse, Notebook, Spark job definition, Environment, GraphQL, User data functions</td></tr>
<tr><td>Data Factory</td><td>Pipeline, Dataflow Gen2, Copy job, Mount ADF, dbt job, Apache Airflow job (preview)</td></tr>
<tr><td>Gudang dan database</td><td>Warehouse, SQL database, Cosmos database</td></tr>
<tr><td>Real-Time Intelligence</td><td>Eventstream, Eventhouse, KQL database, KQL queryset, Real-Time Dashboard, Activator</td></tr>
<tr><td>Power BI, alat rilis, Mirroring</td><td>Report, semantic model (preview), paginated report (preview), variable library, mirrored database, deployment plan (preview)</td></tr>
</tbody></table></div>
<p>Dua halaman Microsoft tidak sama soal dua item. Halaman Real-Time Intelligence menandai Activator sebagai preview, sedangkan daftar umum tidak. Halaman warehouse menandai Git integration untuk warehouse sebagai preview, sedangkan daftar umum juga tidak memberi label.</p>
<p>Report yang tidak didukung: yang tersambung ke model di Azure Analysis Services atau SQL Server Analysis Services, dan yang bergantung pada model di My workspace.</p>
<h3>Batas angka</h3>
<div class="tw"><table class="t"><thead><tr><th>Hal</th><th>Batas</th></tr></thead><tbody>
<tr><td>Item per workspace</td><td>1.000. Branch dengan lebih dari itu gagal disinkronkan.</td></tr>
<tr><td>Kedalaman folder</td><td>10 tingkat</td></tr>
<tr><td>Ukuran satu file</td><td>25 MB</td></tr>
<tr><td>Ukuran satu commit, Azure DevOps</td><td>125 MB (login akun biasa, SSO) atau 25 MB (service principal)</td></tr>
<tr><td>Ukuran satu commit, GitHub</td><td>50 MB. Kalau lebih, pecah jadi beberapa commit.</td></tr>
</tbody></table></div>
<p>Panjang nama branch maksimal 244 karakter, dan panjang jalur lengkap file maksimal 250 karakter.</p>
<h3>Yang tidak bisa</h3>
<ul>
<li><b>My workspace</b> tidak bisa disambungkan.</li>
<li>Workspace yang memasang template app (paket app jadi buatan pihak lain) tidak bisa disambungkan.</li>
<li><b>Submodule</b> Git (repo yang ditempel di dalam repo lain) tidak didukung.</li>
<li><b>Sensitivity label tidak ikut diekspor</b>. Ekspor item berlabel bisa diblokir, kecuali admin mengizinkan commit tanpa label.</li>
<li>Akun tamu (B2B), sovereign cloud (cloud khusus negara), dan nama item kembar tidak didukung.</li>
<li>Akses Azure DevOps tidak jalan bila Azure DevOps menyalakan pemeriksaan alamat IP dari aturan akses Conditional Access. Untuk GitHub, repo dengan SHA-256 tidak didukung, hanya SHA-1.</li>
</ul>
<p>Satu lagi: cara login di Fabric harus minimal sekuat cara login di Git. Kalau Git mewajibkan verifikasi dua langkah, Fabric juga harus.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira 50 MB dan 25 MB berlaku untuk semua penyedia. Angkanya bergantung pada penyedia dan cara login.</p></aside>`,
      ],
      cek: { q: "Dimas mengganti nama notebook dari nb_bersih menjadi nb_bersih_v2 lalu commit. Dari mana Fabric tahu ini notebook yang sama?", opsi: [
        { t: "Dari logicalId di file .platform, yang tidak ikut berubah.", benar: true, kenapa: "Betul. logicalId mempertahankan hubungan walau nama berubah." },
        { t: "Dari nama folder, karena folder tidak pernah berubah nama.", kenapa: "Nama folder mengikuti nama tampilan, jadi bukan pegangan yang tetap." },
        { t: "Dari isi kode yang sama persis di kedua versi notebook.", kenapa: "Isi kode boleh berubah total. Fabric tidak mengenali item dari kodenya." },
      ] },
      latihan: ["fabric-14-12"],
    },
    {
      title: "Lakehouse di workspace baru kosong. Datanya ke mana?",
      topik: "Lakehouse dan notebook di Git dan deployment",
      cakup: ["1.5"],
      isi: [
        `<p>Kamu branch out ke workspace baru. <code>lh_silver</code> ada, tetapi tabelnya nol. Panik? Tidak perlu. Data di lakehouse lama tetap aman, dan memang tidak pernah ikut pindah.</p>
<h3>Lakehouse: hanya keterangannya</h3>
<div class="tw"><table class="t"><thead><tr><th>Bagian</th><th>Ikut Git dan deployment?</th></tr></thead><tbody>
<tr><td>Nama, deskripsi, logical ID</td><td>Ya</td></tr>
<tr><td>Shortcut (disimpan di <code>shortcuts.metadata.json</code>)</td><td>Ya, definisinya saja</td></tr>
<tr><td>Role akses OneLake security (<code>data-access-roles.json</code>)</td><td>Ya, tetapi preview</td></tr>
<tr><td>Tabel (Delta maupun bukan), Spark view, folder di Files</td><td><b>Tidak</b>, dan tidak pernah ditimpa</td></tr>
</tbody></table></div>
<p>Jenis objek yang dilacak dipilih di <b>Lakehouse settings</b>. Lakehouse baru memilih semua jenis yang sudah resmi (bukan preview), dan pilihannya tersimpan di <code>alm.settings.json</code>.</p>
<p>Tiga hal tentang shortcut:</p>
<ul>
<li>Update dari Git atau deploy <b>menimpa keadaan shortcut</b> di tujuan: dibuat, diubah, atau dihapus mengikuti sumber.</li>
<li>Shortcut eksternal (ADLS Gen2, S3, dan lain-lain) tetap menunjuk sasaran yang sama di semua tahap, kecuali diatur dengan variable library.</li>
<li>Shortcut internal di workspace yang sama dipetakan ulang otomatis ke tahap tujuan. Tabel atau folder sasarannya tidak dibuat otomatis.</li>
</ul>
<p>Untuk role akses data: hanya <b>Admin atau Member</b> workspace yang bisa menyinkronkannya ke Git atau deployment. Daftar anggota (ID dari Entra) tidak disimpan di Git demi keamanan. Anggota dipertahankan antar workspace hanya kalau <b>nama role</b>-nya sama persis.</p>
<h3>Notebook: kode sebagai file teks</h3>
<p>Folder notebook berisi <code>notebook-content.py</code> (atau <code>.sql</code>), <code>.platform</code>, dan bila diaktifkan <code>notebook-settings.json</code>, <code>fs-settings.json</code>, serta folder <code>Resources</code>. Output sel <b>tidak</b> ikut. File Resources baru ikut kalau dinyalakan di pengaturan notebook (bawaannya mati).</p>
<p>Kalau notebook di-commit bersama Environment yang dipakainya, Fabric mencatat pengenal logisnya. Saat disinkronkan ke workspace lain, keduanya <b>terikat ulang otomatis</b>. Mengikat otomatis seperti ini disebut <dfn>autobinding</dfn>. Jadi simpan notebook dan environment-nya di workspace yang sama dan commit keduanya.</p>
<p>Default lakehouse lain ceritanya: ID-nya <b>tetap</b> yang lama saat diambil dari repo. Kamu bisa mengikatnya manual, atau menyalakan <b>Lakehouse auto-binding</b> di pengaturan Git notebook.</p>
<aside class="soal"><p><b>Di soal ujian.</b> "Tables must not be overwritten" sudah terpenuhi oleh sifat bawaan lakehouse di Git dan deployment. Soal yang meminta data ikut pindah butuh cara lain, misalnya menjalankan pipeline di tujuan.</p></aside>
<p>Contoh: sesudah branch out, kamu menjalankan pipeline pengisi data di workspace baru supaya <code>lh_silver</code> punya baris lagi.</p>
<h3>Ringkasnya</h3>
<p>Perlakukan lakehouse seperti rak kosong berlabel: rak dan labelnya ikut pindah, barang di dalamnya tidak. Notebook sebaliknya, hampir seluruh isinya berupa teks sehingga ikut, kecuali hasil yang tampil di bawah sel. Kalau sesuatu di workspace baru tampak "hilang", tanyakan dulu: itu definisi atau data?</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira default lakehouse notebook otomatis pindah saat diambil dari Git. Secara bawaan ID lama tetap terpakai. Cek pengaturan notebook sebelum menjalankannya di workspace baru, supaya tidak menulis ke lakehouse yang salah.</p></aside>`,
      ],
      cek: { q: "Sesudah deploy lakehouse ke Test, tabel di Test tidak berubah dan tabel baru dari Dev tidak muncul. Kenapa?", opsi: [
        { t: "Deployment hanya membawa keterangan lakehouse, bukan tabel dan datanya.", benar: true, kenapa: "Betul. Tabel di tujuan tidak ditimpa dan tidak diisi." },
        { t: "Deployment gagal diam-diam karena tabel di Test tidak boleh ditimpa.", kenapa: "Tidak ada kegagalan. Tabel memang bukan bagian dari yang dideploy." },
        { t: "Deployment membutuhkan Lakehouse auto-binding pada notebook dulu.", kenapa: "Auto-binding menyangkut pilihan default lakehouse notebook, bukan pemindahan tabel." },
      ] },
      latihan: ["fabric-14-14"],
    },
    {
      title: "Mengubah tabel gudang tanpa menulis ALTER sendiri",
      topik: "Database project, SQL project, DACPAC, publish, SqlPackage, schema compare",
      cakup: ["1.6"],
      isi: [
        `<p>Sinta menambah kolom <code>kanal</code> di aplikasi. Kamu harus menambahkannya ke tabel di warehouse Dev, Test, dan Prod. Menulis <code>ALTER TABLE</code> tiga kali bisa, tapi setahun lagi tidak ada yang ingat urutannya.</p>
<p>Cara lain: tulis <b>bentuk akhir</b> yang kamu mau, lalu biarkan alat menghitung perbedaannya. Folder berisi file T-SQL yang menggambarkan seluruh skema satu database itu namanya <dfn>database project</dfn>, atau sering disebut <dfn>SQL project</dfn>. File pengaturannya berakhiran <code>.sqlproj</code>.</p>
<pre class="sql"><code>CREATE TABLE dbo.Penjualan
(
    order_id     INT           NOT NULL,
    total_amount DECIMAL(18,2) NOT NULL,
    kanal        VARCHAR(20)   NULL
);</code></pre>
<p>Satu objek ditulis <b>satu kali</b>. Mau menambah kolom, ubah file tabelnya, bukan membuat file ALTER baru. Cara menulis "inilah bentuk yang diinginkan" seperti ini disebut deklaratif.</p>
<h3>Build lalu publish</h3>
<p><b>Build</b> memeriksa project: apakah view menunjuk tabel atau kolom yang benar-benar ada, dan apakah sintaksnya cocok dengan <i>target platform</i> (jenis database tujuan). Hasilnya satu file paket, <dfn>DACPAC</dfn> (<code>.dacpac</code>). Perintahnya <code>dotnet build</code>, atau menu Build di editor.</p>
<ol class="alur"><li>File .sql</li><li>Build</li><li>.dacpac</li><li>Publish</li><li>Database</li></ol>
<p>Menerapkan DACPAC ke database sungguhan namanya <dfn>publish</dfn>. Publish menghitung selisih antara DACPAC dan database tujuan, lalu membuat perintah yang dibutuhkan saja. Di contoh tadi, hasilnya <code>ALTER TABLE</code> yang menambah kolom <code>kanal</code>. Database kosong diisi dengan urutan yang benar menurut hubungan antarobjek.</p>
<p>Alat baris perintah untuk itu namanya <dfn>SqlPackage</dfn>:</p>
<pre class="file"><code>sqlpackage /Action:Publish /SourceFile:gudang.dacpac /TargetConnectionString:"..."</code></pre>
<p><code>/Action:Publish</code> menerapkan perubahan. Kalau kamu hanya mau melihat perintahnya dulu, pakai aksi <code>Script</code>.</p>
<p>Format project yang disarankan untuk pekerjaan baru adalah <b>SDK-style</b> dengan SDK <code>Microsoft.Build.Sql</code> (bentuk file <code>.sqlproj</code> yang baru dan ringkas; SDK adalah paket alat untuk mem-build). Format lama milik Visual Studio masih ada, tetapi SDK-style yang didukung ke depan.</p>
<h3>Membandingkan dua skema: schema compare</h3>
<p>Kadang kamu hanya ingin tahu "apa bedanya". Alat <dfn>schema compare</dfn> membandingkan dua definisi database. Sumber dan tujuannya boleh apa saja dari tiga ini: database yang tersambung, database project, atau file DACPAC.</p>
<ul>
<li>Hasilnya daftar tindakan yang membuat tujuan sama dengan sumber.</li>
<li>Selisih tertentu bisa <b>dikecualikan</b>.</li>
<li>Kalau tujuannya database atau project, kamu bisa memperbaruinya langsung, atau <b>membuat script</b> untuk diterapkan nanti. File DACPAC sebagai tujuan tidak bisa diperbarui langsung.</li>
<li>Pengaturan perbandingan disimpan sebagai file <code>.scmp</code>, berisi koneksi, opsi, dan jenis objek yang dikecualikan.</li>
</ul>
<aside class="soal"><p><b>Di soal ujian.</b> "Compare a database with a project and apply only some differences" menunjuk ke schema compare. "Deploy a build artifact" menunjuk ke SqlPackage publish dari DACPAC.</p></aside>
<h3>Contoh satu baris</h3>
<p>Database tujuan punya <code>dbo.Penjualan</code> dengan dua kolom. Project punya tiga. Publish menghasilkan satu perintah tambah kolom, dan baris lama tetap ada. Kalau kedua sisi sudah sama, tidak ada yang perlu diubah, dan publish selesai tanpa menyentuh tabel itu sama sekali.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira build sudah mengubah database. Build hanya memeriksa file dan membungkusnya. Database baru berubah saat publish.</p></aside>`,
      ],
      cek: { q: "Kamu ingin melihat beda skema antara warehouse Prod dan project, lalu menerapkan hanya sebagian perbedaannya. Alat mana?", opsi: [
        { t: "Schema compare, karena selisih bisa dikecualikan satu per satu.", benar: true, kenapa: "Betul. Ia bisa memperbarui tujuan atau membuat script dari yang kamu pilih." },
        { t: "Build project, karena hasilnya daftar beda dengan database Prod.", kenapa: "Build hanya memeriksa project dan menghasilkan DACPAC. Ia tidak menyentuh atau membaca Prod." },
        { t: "SqlPackage publish, karena ia memperbarui seluruh selisih sekaligus.", kenapa: "Publish langsung menerapkan. Kamu ingin memilih dulu sebagian perbedaan." },
      ] },
      latihan: ["fabric-14-16"],
    },
    {
      title: "Bisakah warehouse TokoKita diurus sebagai project?",
      topik: "Warehouse project di VS Code dan warehouse di Git",
      cakup: ["1.6"],
      isi: [
        `<p><code>wh_gold</code> sudah berisi tabel. Kamu ingin mengeditnya di VS Code (editor kode gratis dari Microsoft) seperti mengedit kode. Bisa, tetapi fitur untuk warehouse ini masih <b>preview</b>.</p>
<h3>Siapkan alatnya</h3>
<ul>
<li>Peran <b>Contributor</b> atau lebih di workspace tempat warehouse itu.</li>
<li>VS Code, .NET SDK, dan dua ekstensi: <b>SQL Database Projects</b> dan <b>SQL Server (mssql)</b>.</li>
<li>Saat membuat project, pilih target platform <b>Synapse Data Warehouse in Microsoft Fabric</b>. Untuk warehouse Fabric hanya format <b>SDK-style</b> yang didukung.</li>
</ul>
<p>Project bisa dibuat dari nol, atau dari warehouse yang sudah ada lewat <b>Create Project From Database</b>. Pilihan "sertakan izin" di sana bawaannya <b>No</b>.</p>
<h3>Alur kerjanya</h3>
<ol>
<li>Edit file <code>.sql</code>. Perubahan hanya ada di komputer sampai dipublish.</li>
<li><b>Build</b> untuk memeriksa dan menghasilkan DACPAC.</li>
<li><b>Publish</b>. Di sini kamu memilih <b>Generate Script</b> (lihat dulu, tidak mengubah apa pun) atau <b>Publish</b> (langsung diterapkan). Untuk pertama kali, lihat script-nya dulu.</li>
</ol>
<p>Dua pengaturan publish yang sering ditanyakan:</p>
<div class="tw"><table class="t"><thead><tr><th>Pengaturan</th><th>Gunanya</th><th>Saran</th></tr></thead><tbody>
<tr><td><code>BlockOnPossibleDataLoss</code></td><td>Menghentikan publish kalau data bisa hilang, misalnya kolom dibuang</td><td>Selalu <code>True</code> di produksi</td></tr>
<tr><td><code>DropObjectsNotInSource</code></td><td>Membuang objek di tujuan yang tidak ada di project</td><td>Untuk bersih-bersih di Dev atau Test; hati-hati di Prod</td></tr>
</tbody></table></div>
<h3>Warehouse di Git integration</h3>
<p>Kalau workspace tersambung ke Git, warehouse disimpan sebagai <b>database project</b>: satu file <code>.sql</code> per objek. Saat update, Fabric menerapkan selisihnya saja memakai DacFx (mesin di balik SqlPackage). Fitur ini juga preview. Batasannya:</p>
<ul>
<li><b>Izin dan keamanan SQL tidak ikut.</b></li>
<li>Commit dilakukan pada <b>item warehouse</b>, tidak per objek.</li>
<li><b>SQL analytics endpoint tidak di-versioning</b> (tidak punya riwayat versi di Git).</li>
<li>Dua warehouse atau lebih tidak boleh saling merujuk. Lingkaran rujukan seperti itu membuat branch out dan sinkron dari Git gagal.</li>
<li>Merujuk objek di warehouse <b>yang sama</b> dengan nama tiga bagian (<code>database.schema.objek</code>) bisa membuat commit atau update gagal.</li>
</ul>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira commit ke Git menyimpan siapa boleh membaca tabel mana. Tidak. Aturan akses harus dibuat ulang lewat script sesudah deploy.</p></aside>
<h3>Contoh: menambah satu kolom ke wh_gold</h3>
<p>Kamu membuka project, menambah kolom <code>kanal</code> di file tabel penjualan, lalu build. Kalau ada view yang memakai nama kolom salah ketik, build langsung gagal di komputermu, bukan di produksi. Sesudah bersih, pilih Generate Script untuk Test, baca isinya, baru Publish. Ulangi untuk Prod dengan publish profile Prod.</p>
<p>Publish profile adalah file berisi pengaturan publish untuk satu tujuan, berakhiran <code>.publish.xml</code>, sehingga kamu tidak mengisi pilihan yang sama berulang-ulang.</p>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> "review the changes before deploying" mengarah ke Generate Script. "Validate the project" mengarah ke Build. "Apply the changes" mengarah ke Publish. Tiga kata kerja, tiga jawaban.</p></aside>`,
      ],
      cek: { q: "Kamu ingin memeriksa perintah yang akan dijalankan terhadap warehouse Prod tanpa mengubah apa pun. Apa yang dipilih di VS Code?", opsi: [
        { t: "Generate Script dengan publish profile untuk Prod.", benar: true, kenapa: "Betul. Ia menghasilkan T-SQL untuk dibaca dan tidak mengubah warehouse." },
        { t: "Build project dengan target platform warehouse Prod.", kenapa: "Build memeriksa file lokal. Ia tidak membandingkan dengan warehouse Prod." },
        { t: "Publish dengan BlockOnPossibleDataLoss bernilai True.", kenapa: "Publish tetap menerapkan perubahan yang aman. Itu bukan sekadar melihat." },
      ] },
      latihan: ["fabric-14-17"],
    },
    {
      title: "Sesudah deploy, izin baca Dimas hilang. Bagaimana memasangnya lagi?",
      topik: "Pre-deployment dan post-deployment script serta deployment configurations",
      cakup: ["1.6"],
      isi: [
        `<p>Kamu deploy warehouse ke Test. Tabelnya ada, tapi role <code>DataReaders</code> tidak ada, jadi Dimas tidak bisa membaca. Tidak heran: role dan <code>GRANT</code> tidak termasuk dalam skema project.</p>
<p>Solusinya: skrip tambahan yang dijalankan bersama deploy. <dfn>pre-deployment script</dfn> berjalan <b>sebelum</b> perubahan skema, <dfn>post-deployment script</dfn> berjalan <b>sesudahnya</b>. Keduanya masih preview untuk warehouse.</p>
<pre class="sql"><code>IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE name = N'DataReaders')
BEGIN
    CREATE ROLE DataReaders;
END;
GO
GRANT SELECT ON SCHEMA::dbo TO DataReaders;</code></pre>
<p>Baris pertama bertanya "role-nya sudah ada belum?" Kalau belum, dibuat. Baris terakhir memberi izin baca. Menjalankannya dua kali tidak menimbulkan galat. Sifat aman diulang ini namanya <i>idempotent</i>, dan wajib, karena skrip dijalankan <b>setiap kali</b> deploy.</p>
<h3>Aturannya</h3>
<ul>
<li>Skripnya adalah <b>shared query</b> (kueri bersama) di folder Queries warehouse.</li>
<li>Paling banyak <b>satu</b> pre-deployment dan <b>satu</b> post-deployment. Tidak boleh dipecah ke beberapa file, dan satu query tidak boleh dipakai untuk dua-duanya.</li>
<li>Tercatat di <code>.sqlproj</code> sebagai <code>PreDeploy</code> dan <code>PostDeploy</code>, sehingga ikut lewat Git dan deployment pipeline.</li>
<li>Skrip <b>tidak diperiksa saat build</b>. Kesalahan baru muncul saat deploy, dan menghentikannya.</li>
<li>Kegunaan lain: mengisi data referensi (misalnya daftar kota) atau membersihkan data sementara.</li>
</ul>
<pre class="file"><code>&lt;ItemGroup&gt;
  &lt;PostDeploy Include="./sharedqueries/post-deployment.sql" /&gt;
&lt;/ItemGroup&gt;</code></pre>
<p>Di portal, pilih di Object Explorer lewat <b>Set deployment scripts</b>, atau di <b>Settings</b> warehouse.</p>
<h3>Deployment configurations: pagar di sekitar perubahan skema</h3>
<p>Di <b>Settings</b> warehouse ada halaman untuk mengatur cara selisih skema diterapkan saat update dari Git atau deploy. Ini diatur di warehouse, bukan di layar deployment pipeline. Nilai bawaannya:</p>
<div class="tw"><table class="t"><thead><tr><th>Pengaturan</th><th>Bawaan</th><th>Artinya</th></tr></thead><tbody>
<tr><td><code>BlockOnPossibleDataLoss</code></td><td>True</td><td>Tolak perubahan yang bisa menghilangkan data.</td></tr>
<tr><td><code>AllowTableRecreation</code></td><td>False</td><td>Jangan bangun ulang tabel.</td></tr>
<tr><td><code>GenerateSmartDefaults</code></td><td>False</td><td>Jangan mengarang nilai untuk kolom wajib yang baru.</td></tr>
<tr><td><code>DropObjectsNotInSource</code></td><td>False</td><td>Objek yang hanya ada di tujuan dibiarkan.</td></tr>
<tr><td><code>TreatVerificationErrorsAsWarnings</code></td><td>False</td><td>Galat pemeriksaan rencana menghentikan deploy.</td></tr>
</tbody></table></div>
<p>Setelan ini tersimpan sebagai <code>publishprofile.xml</code> di project (nama boleh diganti asal rujukannya di <code>.sqlproj</code> ikut diganti). Dokumentasi tidak seragam: halaman deploy pipeline menulis <code>GenerateSmartDefaults = true</code> untuk deployment pipeline. Di luar Fabric, bawaan SqlPackage juga bisa berbeda (misalnya <code>AllowTableRecreation</code>), jadi tulis nilainya sendiri.</p>
<h3>Urutan saat deploy</h3>
<p>Pre-deployment script jalan dulu, lalu perubahan skema, lalu post-deployment script. Contohnya, pre-deployment memindahkan data lama ke tabel sementara, skema diubah, lalu post-deployment mengisinya kembali. Skrip berjalan setiap kali, termasuk saat skema tidak berubah, jadi setiap langkah harus memeriksa keadaan dulu.</p>
<p>Satu hal lagi: perintah <code>:r</code>, yang lazim dipakai di alat SQL lain untuk menyisipkan file lain, tidak didukung di sini. Tulis seluruh isi skrip dalam satu query. Kalau query yang ditunjuk dihapus, penunjukannya ikut hilang.</p>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> "permissions are missing after deployment" mengarah ke post-deployment script. "Prevent data loss" mengarah ke BlockOnPossibleDataLoss. "Remove objects that no longer exist in source control" mengarah ke DropObjectsNotInSource.</p></aside>`,
      ],
      cek: { q: "Post-deployment script gagal pada deploy kedua karena mencoba membuat role yang sudah ada. Apa yang salah?", opsi: [
        { t: "Skrip tidak idempotent: ia harus memeriksa dulu apakah role sudah ada.", benar: true, kenapa: "Betul. Skrip dijalankan setiap deploy, jadi harus aman diulang." },
        { t: "Skrip harus dipecah dua file supaya dijalankan hanya sekali.", kenapa: "Hanya satu file post-deployment yang didukung, dan pemecahan tidak membuatnya dijalankan sekali." },
        { t: "Role harus dipindahkan ke pre-deployment supaya tidak diulang.", kenapa: "Pre-deployment juga dijalankan setiap deploy, jadi masalahnya sama." },
      ] },
      latihan: ["fabric-14-20"],
    },
    {
      title: "View di warehouse penjualan membaca warehouse pemasaran. Siapa dipublish dulu?",
      topik: "Referensi antar-warehouse dan SQL database di Git",
      cakup: ["1.6"],
      isi: [
        `<p>TokoKita kelak punya dua warehouse: penjualan dan pemasaran. View di penjualan menggabungkan datanya dengan tabel pemasaran. Saat build, project penjualan protes: "tabel itu tidak ada", karena memang bukan bagian projectnya.</p>
<h3>Daftarkan rujukannya</h3>
<p>Di VS Code, klik kanan project penjualan lalu <b>Add Database Reference</b>. Pilih project pemasaran atau file <code>.dacpac</code>-nya, jenis "same server, different database", dan beri nama database sebagai <b>variabel SQLCMD</b>, semacam isian yang bisa diganti saat publish:</p>
<pre class="sql"><code>JOIN [$(MarketingWarehouseName)].[dbo].[CustomerEngagement] AS m
    ON s.CustomerId = m.CustomerId;</code></pre>
<p>Teks <code>$(MarketingWarehouseName)</code> diganti nama warehouse yang sesuai di Dev, Test, atau Prod. Jadi project yang sama bisa dipakai di semua lingkungan.</p>
<p>Aturan urutan: <b>publish yang dirujuk lebih dulu</b>. Pemasaran dulu, penjualan kemudian. Dan hindari <b>siklus</b>: penjualan merujuk pemasaran sementara pemasaran merujuk penjualan. Kalau logika itu benar-benar perlu, pindahkan satu sisinya ke post-deployment script, atau gabungkan di semantic model atau report.</p>
<h3>SQL database di Fabric</h3>
<p>Item SQL database (database untuk transaksi aplikasi) punya Git integration juga. Saat commit, Fabric membaca objeknya dan <b>membuat SQL project otomatis</b>. Jangan mengedit file project itu manual, karena tertimpa pada commit berikutnya.</p>
<ul>
<li><b>Update dari Git</b> menjalankan build SQL project lalu <b>SqlPackage publish</b>. Kalau ada sintaks salah atau fitur yang tidak didukung, update gagal dan perbaikannya dilakukan di repo.</li>
<li>Sesudah update, database kadang terlihat "Uncommitted" karena bentuk file yang dihasilkan sedikit berbeda. Commit sekali lagi dari Fabric.</li>
<li>Post-deployment script dan pre-deployment script diambil dari <b>Shared Queries</b>; ditandai lewat menu query itu.</li>
<li><b>Collation</b> (aturan pengurutan teks) dan <b>compatibility level</b> (tingkat kompatibilitas mesin) <b>tidak ikut</b> Git maupun deployment pipeline. Atur dengan skrip sesudah deploy bila T-SQL memungkinkan.</li>
<li>Saat publish dari Git, pengaturan yang dipakai antara lain <code>GenerateSmartDefaults = true</code> dan <code>IncludeTransactionalScripts = true</code>.</li>
</ul>
<aside class="soal"><p><b>Di soal ujian.</b> Perhatikan jenis itemnya. Warehouse dan SQL database sama-sama memakai project dan DacFx, tetapi pengaturan bawaannya tidak sama. Baca nama item di soal sebelum menjawab.</p></aside>
<h3>Contoh satu baris per lingkungan</h3>
<p>Di Dev, <code>$(MarketingWarehouseName)</code> diisi <code>wh_marketing_dev</code>. Di Prod diisi <code>wh_marketing</code>. Teks view tidak berubah sama sekali.</p>
<h3>Yang harus diingat tentang SQL database</h3>
<p>Arah kerjanya dua. Kalau kamu mengubah tabel langsung di database, commit menuliskan perubahan itu menjadi file. Kalau temanmu mengubah file di repo, update menerapkannya ke database. Jadi file di Git bukan cadangan data, dan jangan diperlakukan begitu: ia hanya menggambarkan bentuk objek, dan baris pelanggan tidak pernah ada di sana.</p>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> kalau build mengeluh objek dari database lain tidak ditemukan, jawabannya database reference. Kalau update dari Git pada SQL database gagal, perbaiki filenya di repo lalu update lagi.</p></aside>`,
      ],
      cek: { q: "Project penjualan merujuk tabel di project pemasaran. Urutan publish mana yang benar?", opsi: [
        { t: "Pemasaran dulu, lalu penjualan yang merujuknya.", benar: true, kenapa: "Betul. Objek yang dirujuk harus sudah ada." },
        { t: "Penjualan dulu, lalu pemasaran supaya rujukan terisi.", kenapa: "View penjualan akan menunjuk tabel yang belum ada di tujuan." },
        { t: "Keduanya sekaligus dengan rujukan dua arah.", kenapa: "Rujukan dua arah membentuk siklus yang harus dihindari." },
      ] },
      latihan: ["fabric-14-22"],
    },
    {
      title: "Naik dari Dev ke Test: apa saja yang bisa kamu klik?",
      topik: "Deployment pipeline: stage, deploy penuh atau sebagian, backward deployment",
      cakup: ["1.7"],
      isi: [
        `<p>Perubahan sudah beres di Dev. Sekarang Bu Ratna ingin melihatnya di Test sebelum Prod. Kamu membuat deployment pipeline.</p>
<h3>Tahap-tahapnya</h3>
<p>Setiap kotak di deployment pipeline namanya <dfn>stage</dfn>, dan tiap stage diisi satu workspace. Menyalin isi dari satu stage ke stage lain namanya <dfn>deploy</dfn>.</p>
<ul>
<li>Jumlah stage <b>2 sampai 10</b>. Bawaannya tiga: Development, Test, Production.</li>
<li><b>Jumlah stage tidak bisa diubah</b> sesudah pipeline dibuat. Halaman resmi juga menulis namanya permanen, padahal REST API punya perintah mengganti nama stage. Pikirkan keduanya baik-baik di awal.</li>
<li>Stage <b>terakhir publik secara bawaan</b>. Publik berarti pembaca tanpa akses pipeline melihatnya sebagai workspace biasa, tanpa nama stage. Status publik boleh diganti kapan saja.</li>
<li>Deploy hanya ke stage <b>bertetangga</b>, ke depan atau ke belakang. Dari Development tidak bisa lompat langsung ke Production kalau ada Test di tengah.</li>
</ul>
<p>Isi stage bisa dengan <b>assign</b> (memasang workspace yang sudah ada) atau dengan deploy ke stage kosong. Workspace harus berada di capacity Fabric, dan satu workspace hanya boleh dipakai di satu pipeline.</p>
<h3>Deploy ke stage kosong</h3>
<p>Fabric <b>membuat workspace baru</b> di capacity, menyalin keterangan item, dan mempertahankan hubungan antar-item serta foldernya. Orang yang deploy menjadi pemilik model semantik salinan dan satu-satunya Admin workspace baru itu. Kalau kamu tidak punya izin di capacity, workspace dibuat tetapi isinya tidak disalin.</p>
<h3>Penuh, sebagian, dan mundur</h3>
<div class="tw"><table class="t"><thead><tr><th>Cara</th><th>Kapan dipakai</th><th>Aturan</th></tr></thead><tbody>
<tr><td>Deploy semua</td><td>Rilis lengkap</td><td>Item yang hanya ada di tujuan dibiarkan.</td></tr>
<tr><td>Deploy sebagian (selective)</td><td>Hanya satu perbaikan yang siap</td><td>Pilih item; tombol <b>Select related</b> ikut memilih yang dibutuhkan.</td></tr>
<tr><td><dfn>backward deployment</dfn></td><td>Mengisi stage sebelumnya dari Prod yang sudah ada</td><td>Hanya kalau stage tujuan <b>kosong</b>, dan harus semua item.</td></tr>
</tbody></table></div>
<p>Kalau item yang kamu deploy bergantung pada item yang belum ada di tujuan dan tidak ikut dipilih, <b>deploy gagal</b>. Contoh: report tanpa semantic modelnya.</p>
<h3>Sebelum menekan Deploy</h3>
<ul>
<li>Kamu bisa menulis <b>catatan</b>, yang muncul di riwayat.</li>
<li>Opsi melanjutkan walau sebagian item gagal <b>menyala bawaan</b>. Item yang gagal dan yang bergantung padanya dilewati, dan tidak ada pembatalan (rollback). Kalau opsinya dimatikan, deploy berhenti di kegagalan pertama, tetapi yang sudah terlanjur dipasang tetap di tujuan.</li>
<li>Maksimal <b>300 item</b> dalam satu deploy.</li>
<li>Untuk memilih item dari folder yang berbeda, pakai tampilan daftar datar (flat list view).</li>
</ul>
<p>Kalau urutan deploy harus diatur, atau ada yang harus dijalankan sebelum atau sesudah satu item (misalnya notebook pengisi data), ada item <b>deployment plan</b> (preview). Ia mengatur grup deploy beserta aksi pre-deploy dan post-deploy, bisa dipakai bersama deployment pipeline, Git integration, dan REST API. Kalau satu item atau aksi gagal, operasinya berhenti tanpa membatalkan yang sudah selesai.</p>`,
      ],
      cek: { q: "Pipeline punya Development, Test, dan Production. Hanya Production yang berisi workspace. Kamu ingin mengisi Test dari Production. Bagaimana?", opsi: [
        { t: "Backward deployment semua item, karena stage Test masih kosong.", benar: true, kenapa: "Betul. Mundur diizinkan hanya ke stage kosong dan untuk seluruh item." },
        { t: "Backward deployment hanya report-nya, lalu sisanya menyusul kemudian.", kenapa: "Mundur tidak bisa dipilih sebagian, harus semua item." },
        { t: "Mustahil, karena deployment pipeline hanya boleh ke arah depan.", kenapa: "Dua arah diizinkan antar tetangga. Syarat mundur adalah tujuan kosong." },
      ] },
      latihan: ["fabric-14-24"],
    },
    {
      title: "Kenapa sesudah deploy muncul dua notebook bernama sama?",
      topik: "Pairing item dan label perbandingan",
      cakup: ["1.7"],
      isi: [
        `<p>Seseorang membuat notebook "nb_bersih" langsung di Test. Kamu deploy notebook dengan nama itu dari Dev. Sekarang ada dua di Test. Kenapa tidak ditimpa saja?</p>
<p>Deployment pipeline tidak menimpa berdasarkan nama. Ia menimpa berdasarkan <b>pasangan</b>. Menghubungkan satu item dengan item "kembarannya" di stage sebelah disebut <dfn>pairing</dfn>.</p>
<h3>Kapan pasangan dibuat</h3>
<div class="tw"><table class="t"><thead><tr><th>Cara</th><th>Yang terjadi</th></tr></thead><tbody>
<tr><td>Deploy item yang belum punya pasangan</td><td>Salinan dibuat di tujuan, langsung berpasangan.</td></tr>
<tr><td>Assign workspace ke stage</td><td>Fabric mencocokkan <b>nama dan jenis</b>. Kalau ada kembar, <b>folder</b> jadi pemecah seri.</td></tr>
</tbody></table></div>
<ul>
<li><b>Tidak bisa dipasangkan manual.</b></li>
<li>Item baru yang ditambahkan ke workspace sesudah di-assign <b>tidak otomatis</b> berpasangan, walau namanya sama.</li>
<li>Item tak berpasangan yang di-deploy menjadi <b>duplikat</b> di tujuan. Untuk item Power BI yang baru pertama kali di-deploy, kalau tujuan sudah punya item senama dan sejenis, deploy-nya malah <b>gagal</b>.</li>
<li>Ganti nama <b>tidak memutus</b> pasangan, jadi pasangan bisa punya nama berbeda.</li>
<li>Dua item dengan nama, jenis, dan folder yang sama di satu workspace membuat pairing gagal.</li>
</ul>
<p>Pairing terlihat di layar: item berpasangan ada di satu baris, yang tidak berpasangan punya baris sendiri.</p>
<h3>Melihat bedanya sebelum deploy</h3>
<p>Tiap stage punya tanda warna: hijau berarti keterangan item sama, oranye berarti ada yang beda. Tiap item punya label. Tampilan baru (masih preview) memakai nama ini:</p>
<div class="tw"><table class="t"><thead><tr><th>Label</th><th>Artinya</th></tr></thead><tbody>
<tr><td>Same as source</td><td>Sama dengan pasangannya di stage sumber.</td></tr>
<tr><td>Different from source</td><td>Ada beda: skema, nama atau folder, atau aturan yang belum diterapkan.</td></tr>
<tr><td>Only in source</td><td>Item baru; akan disalin.</td></tr>
<tr><td>Not in source</td><td>Hanya ada di tujuan. Tidak bisa dipilih dan tidak disentuh deploy.</td></tr>
</tbody></table></div>
<p>Tampilan lama memakai New, Different, dan Missing from untuk ide yang sama.</p>
<p>Untuk melihat baris per baris, klik tombol <b>Compare</b> pada item (di tampilan lama namanya <b>Change review</b>). Perbandingan baris ini untuk item berbentuk teks; menurut dokumentasi saat ini hanya semantic model dan dataflow. Perubahan setelan seperti ganti nama tampil sebagai berbeda, tapi tombolnya mati.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Melepas (<i>unassign</i>) workspace dari stage menghapus riwayat deployment stage itu dan aturan yang sudah dikonfigurasi.</p></aside>
<h3>Memperbaiki duplikat</h3>
<p>Kalau sudah telanjur ada dua notebook di Test, tentukan mana yang benar. Karena pairing tidak bisa diatur manual, cara yang umum adalah menyingkirkan item yang tak berpasangan lalu deploy ulang. Itu saran saya, bukan langkah dari dokumentasi, jadi periksa dulu apakah ada yang memakai notebook lama.</p>
<p>Pencegahannya lebih murah: biasakan membuat item hanya di Development, lalu biarkan deploy yang menurunkannya ke stage lain.</p>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> "a second copy was created" berarti item tidak berpasangan. "The item was overwritten although the names differ" berarti sudah berpasangan sebelum diganti nama.</p></aside>`,
      ],
      cek: { q: "Item di Dev diganti namanya sesudah berpasangan dengan item di Test. Apa yang terjadi saat deploy?", opsi: [
        { t: "Pasangannya di Test ditimpa dan ikut mendapat nama baru.", benar: true, kenapa: "Betul. Pairing tidak putus karena ganti nama." },
        { t: "Dibuat item kedua di Test karena namanya sudah tidak cocok.", kenapa: "Pencocokan nama dipakai saat pasangan dibuat, bukan setiap deploy." },
        { t: "Deploy gagal sampai nama di Test diganti dengan cara manual.", kenapa: "Tidak perlu apa-apa. Pasangan tetap terhubung." },
      ] },
      latihan: ["fabric-14-26"],
    },
    {
      title: "Deploy sukses, tapi Test tidak punya data dan jadwalnya kosong",
      topik: "Yang disalin dan tidak disalin saat deploy, termasuk label dan Eventstream",
      cakup: ["1.7"],
      isi: [
        `<p>Deploy hijau, semua tercentang. Lalu Dimas membuka report di Test dan melihat grafik kosong. Tidak ada yang rusak. Deploy menyalin <b>cetakan</b> item, bukan isi dan lingkungannya.</p>
<div class="tw"><table class="t"><thead><tr><th>Disalin dan menimpa tujuan</th><th>Tidak disalin, nilai di tujuan tetap</th></tr></thead><tbody>
<tr><td>Sumber data dan parameter (bisa diganti dengan aturan)</td><td><b>Data</b></td></tr>
<tr><td>Visual dan halaman report</td><td>URL dan <b>ID</b></td></tr>
<tr><td>Keterangan model dan hubungan antar-item</td><td><b>Permission</b> workspace atau item</td></tr>
<tr><td>Kebijakan incremental refresh model</td><td><b>Workspace settings</b></td></tr>
<tr><td>Susunan folder item</td><td>Isi dan pengaturan <b>app</b>, bookmark pribadi</td></tr>
</tbody></table></div>
<p>Untuk semantic model, yang juga <b>tidak</b> disalin: <b>role assignment</b> (siapa anggota role), <b>jadwal refresh</b>, <b>kredensial sumber data</b>, setelan query caching, dan <b>endorsement</b>.</p>
<p>Jadi sesudah deploy pertama: refresh model supaya terisi, pasang kredensial dan jadwal, atur anggota role. Gateway juga tidak otomatis dipetakan pada model baru; petakan di setelan item. Deploy berikutnya tidak mengubah pemetaan itu. Untuk app, perbarui app di stage itu secara manual.</p>
<h3>Label: disalin hanya pada kondisi tertentu</h3>
<p>Sensitivity label ikut hanya kalau salah satu terpenuhi:</p>
<ul>
<li>Tujuannya masih baru: itemnya baru di-deploy, atau item lama di-deploy ke stage kosong. Contoh: model penjualan pertama kali naik ke Test, labelnya ikut. Satu pengecualian untuk semantic model dan dataflow: kalau organisasi punya label bawaan, label sumber hanya ikut bila label itu mengunci akses (punya proteksi); kalau tidak, label bawaan yang dipakai.</li>
<li>Label di sumber bersifat proteksi sedangkan di tujuan tidak. Fabric meminta persetujuanmu dulu.</li>
</ul>
<h3>Catatan khusus streaming</h3>
<p>Deployment pipeline mendukung Eventstream, Eventhouse, KQL database, KQL queryset, Real-Time Dashboard, dan Activator. Dukungan lintas workspace terbatas. Simpan semua tujuan Eventstream di workspace yang sama.</p>
<p>Kalau Eventstream punya tujuan Eventhouse mode <b>Direct Ingestion</b> (data masuk langsung tanpa diolah), koneksinya harus <b>dikonfigurasi ulang manual</b> sesudah di-import atau di-deploy ke workspace baru. Variabel bertipe <b>connection reference</b> di variable library bisa memusatkan koneksi itu sehingga pekerjaan manualnya berkurang.</p>
<p>Dua batas lain: dataflow yang sedang refresh saat deploy membuat deploy gagal, dan item dengan ketergantungan melingkar juga gagal. Item yang tidak ada di daftar item yang didukung tidak bisa di-deploy sama sekali.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Soal "after deployment, users see no data" biasanya jawabannya refresh, karena data tidak disalin. Soal "role members are missing" jawabannya atur role assignment di stage tujuan.</p></aside>
<h3>Ceklis sesudah deploy pertama</h3>
<p>Contoh: sesudah deploy model ke Test, kamu membuka setelannya, mengisi kredensial sumber, memetakan gateway bila perlu, menjalankan refresh, lalu menambah anggota role. Baru sesudah itu Dimas diminta memeriksa angkanya di report.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira permission ikut naik bersama item. Siapa yang boleh membuka report di Production diatur di Production sendiri, sehingga akses yang kamu beri di Test tidak muncul di sana.</p></aside>`,
      ],
      cek: { q: "Sesudah deploy semantic model ke stage kosong, report di tujuan tampil tanpa angka. Tindakan mana yang paling masuk akal?", opsi: [
        { t: "Refresh semantic model di tujuan sesudah kredensialnya diisi.", benar: true, kenapa: "Betul. Data dan kredensial tidak ikut disalin." },
        { t: "Deploy ulang dengan memilih opsi untuk menyertakan datanya.", kenapa: "Tidak ada opsi menyertakan data. Deploy hanya menyalin keterangan." },
        { t: "Ganti nama report supaya pairing-nya dibuat ulang otomatis.", kenapa: "Pairing tidak ada hubungannya dengan data kosong." },
      ] },
      latihan: ["fabric-14-27"],
    },
    {
      title: "Model di Test kok masih membaca lakehouse Dev?",
      topik: "Autobinding, parameter, Direct Lake, dan deployment rules",
      cakup: ["1.7"],
      isi: [
        `<p>Kamu deploy lakehouse dan semantic model Direct Lake ke Test. Model di Test ternyata masih membaca lakehouse <b>Dev</b>. Angka Test sama persis dengan Dev. Itu tanda bahaya.</p>
<h3>Autobinding: biasanya otomatis</h3>
<p>Kalau dua item terhubung, misalnya report dan modelnya, deployment pipeline berusaha mempertahankan hubungan itu di stage tujuan. Ini autobinding. Item di Test tersambung ke pasangan di Test.</p>
<ul>
<li>Kalau pasangannya ada di stage tujuan, disambungkan ke sana. Kalau tidak ada, deploy gagal.</li>
<li><b>Lintas pipeline</b>: item yang terhubung ke pipeline lain disambungkan ke stage dengan <b>nomor urut</b> yang sama, bukan nama yang sama. Dua pipeline harus punya <b>jumlah stage yang sama</b>. Pipeline 3 stage tidak bisa autobinding dengan pipeline 5 stage.</li>
<li>Tidak mau disambung otomatis? Ada tiga cara. Sambungkan item ke stage yang nomornya berbeda (contoh: report di Dev tetap membaca model Prod milik pipeline lain), pakai aturan parameter, atau sambungkan lewat model perantara yang tidak ikut pipeline mana pun.</li>
<li>Kalau <b>parameter</b> mengendalikan koneksi model atau dataflow, autobinding <b>tidak</b> terjadi. Ganti nilai parameternya, atau pakai aturan parameter.</li>
</ul>
<p>Pengecualian penting: <b>Direct Lake semantic model tidak terikat ulang otomatis</b>. Ia tetap menunjuk lakehouse sumber. Ada dua ragamnya. <i>Direct Lake on SQL</i> mengambil lewat SQL analytics endpoint, <i>Direct Lake on OneLake</i> membaca tabel langsung dari OneLake. Untuk Direct Lake on SQL, pakai aturan sumber data. Untuk Direct Lake on OneLake, pakai parameter M (parameter di bahasa Power Query) dan aturan parameter.</p>
<h3>Deployment rules: isian berbeda per stage</h3>
<p>Aturan yang mengganti nilai tertentu setiap kali deploy ke satu stage namanya <dfn>deployment rule</dfn>. Ada tiga jenis:</p>
<div class="tw"><table class="t"><thead><tr><th>Jenis aturan</th><th>Item yang mendukung</th></tr></thead><tbody>
<tr><td>Data source</td><td>Dataflow Gen1, semantic model, paginated report, mirrored database</td></tr>
<tr><td>Parameter</td><td>Dataflow Gen1, semantic model (kalau dipakai untuk menyambung ulang item, parameternya harus bertipe Text)</td></tr>
<tr><td>Default lakehouse</td><td>Hanya notebook</td></tr>
</tbody></table></div>
<p>Aturan mainnya:</p>
<ul>
<li>Dibuat di <b>stage tujuan</b> (Test atau Production). <b>Tidak bisa</b> di stage pertama (Development).</li>
<li>Kamu harus <b>pemilik item</b> itu (selain pipeline admin dan punya peran di workspace).</li>
<li>Baru berlaku pada <b>deploy berikutnya</b> ke stage itu. Membuat aturan saja tidak mengubah apa pun.</li>
<li>Aturan data source hanya bisa mengganti ke sumber <b>sejenis</b>, misalnya SQL Server ke SQL Server lain.</li>
<li>Hilang kalau item dihapus atau workspace di-unassign lalu assign lagi, dan tidak bisa dipulihkan.</li>
<li>Kalau sumber data atau parameter yang dipakai aturan dihapus dari item sumber, deploy gagal.</li>
</ul>
<p>Aturan notebook <b>mengalahkan</b> autobinding default lakehouse. Tanpa aturan, notebook diikat otomatis ke pasangan lakehouse bila keduanya satu workspace.</p>
<p>Catatan supaya tidak bingung di layar: halaman pengaturan warehouse untuk konfigurasi deploy juga berjudul Deployment rules. Bedanya, yang itu mengatur cara perubahan skema diterapkan, sedangkan deployment rule di pipeline mengganti nilai per stage.</p>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> lihat jenis itemnya dulu. Notebook memakai aturan default lakehouse. Semantic model import memakai aturan sumber data atau parameter. Paginated report hanya sumber data.</p></aside>`,
      ],
      cek: { q: "Aturan parameter di stage Test baru saja disimpan, tapi model di Test belum berubah. Kenapa?", opsi: [
        { t: "Aturan baru berlaku pada deploy berikutnya ke stage Test.", benar: true, kenapa: "Betul. Deploy ulang dari Development supaya nilainya diterapkan." },
        { t: "Aturan harus dibuat di stage Development supaya dibawa ke Test.", kenapa: "Aturan tidak bisa dibuat di Development. Ia dibuat di stage tujuan." },
        { t: "Parameter tidak boleh diganti dengan aturan pada semantic model.", kenapa: "Semantic model mendukung aturan parameter. Yang tidak mendukung misalnya paginated report." },
      ] },
      latihan: ["fabric-14-30"],
    },
    {
      title: "Kamu admin pipeline, tapi tombol Deploy mati",
      topik: "Izin deployment pipeline, riwayat, dan warehouse di deployment pipeline",
      cakup: ["1.7"],
      isi: [
        `<p>Bayu membagikan pipeline padamu. Kamu bisa membukanya, tapi tidak bisa deploy. Pipeline admin memang bukan kunci ke isi workspace.</p>
<p>Deployment pipeline hanya punya <b>satu</b> peran: <b>Admin</b> pipeline. Ia untuk membuka, membagikan, mengubah, dan menghapus pipeline. Izin isi diatur terpisah lewat peran workspace.</p>
<div class="tw"><table class="t"><thead><tr><th>Mau melakukan</th><th>Butuh</th></tr></thead><tbody>
<tr><td>Assign workspace ke stage</td><td>Pipeline admin <b>dan</b> Admin workspace itu</td></tr>
<tr><td>Deploy ke stage yang sudah berisi</td><td>Pipeline admin <b>dan</b> minimal Contributor di workspace sumber <b>dan</b> tujuan</td></tr>
<tr><td>Deploy ke stage kosong</td><td>Pipeline admin dan Contributor di workspace sumber</td></tr>
<tr><td>Membandingkan dua stage</td><td>Pipeline admin dan minimal Contributor di keduanya</td></tr>
<tr><td>Melihat riwayat, mengelola pipeline</td><td>Pipeline admin</td></tr>
<tr><td>Membuat aturan</td><td>Pipeline admin, peran di workspace tujuan, dan pemilik item</td></tr>
</tbody></table></div>
<p>Grup <b>Microsoft 365 tidak bisa</b> jadi pipeline admin. Untuk dataflow, yang deploy harus pemiliknya. Untuk menimpa semantic model atau paginated report yang sudah ada, Contributor belum cukup: perlu peran <b>Member</b>. Membuat pipeline butuh lisensi Pro, PPU, atau Premium. Saat assign, kamu juga butuh minimal Contributor di workspace stage yang bersebelahan.</p>
<p>Mulai 28 Februari 2027, pengguna tanpa izin baca-tulis atas semua item pada workspace berisi item yang dibatasi protection policy tidak bisa deploy ke sana.</p>
<h3>Deployment history</h3>
<p>Siapa deploy apa? Buka <b>Deployment history</b>, untuk seluruh pipeline atau satu stage.</p>
<div class="tw"><table class="t"><thead><tr><th>Kolom</th><th>Isinya</th></tr></thead><tbody>
<tr><td>Deployed to</td><td>Stage tujuan</td></tr>
<tr><td>Date and time, Deployed by</td><td>Kapan selesai, dan siapa (orang atau service principal)</td></tr>
<tr><td>Items</td><td>Jumlah item baru, berbeda, sama, dan gagal</td></tr>
<tr><td>Note, ID, Status</td><td>Catatan, nomor deploy, berhasil atau tidak</td></tr>
</tbody></table></div>
<p>Riwayat menyimpan <b>1.000 deployment terbaru</b>. Item yang diganti nama tercatat sebagai item baru di riwayat.</p>
<h3>Warehouse di deployment pipeline (preview)</h3>
<ul>
<li>Perbandingan dan deploy memakai <b>DacFx</b>, sehingga hanya selisih skema yang diterapkan. Untuk perbandingan, warehouse harus sudah ada di kedua sisi.</li>
<li><b>Objek yang hanya ada di tujuan tidak di-drop.</b> Kalau sumber menghapus satu tabel, deploy bisa melapor <b>sukses</b> padahal tabel itu masih ada di tujuan. Periksa hasilnya.</li>
<li><b>Login, user, dan permission tidak ikut.</b> Buat ulang dengan post-deployment script atau proses terpisah.</li>
<li><b>SQL analytics endpoint tidak didukung</b>, dan <b>Select related</b> tidak didukung untuk warehouse.</li>
</ul>
<aside class="soal"><p><b>Di soal ujian.</b> "Deployment succeeded but the dropped table still exists" adalah ciri warehouse di deployment pipeline. Jawabannya bukan memperbaiki izin, melainkan memahami bahwa drop dilewati.</p></aside>
<h3>Contoh: urutan memeriksa tombol yang mati</h3>
<p>Kalau Deploy mati, periksa berurutan: apakah kamu pipeline admin, apakah kamu minimal Contributor di workspace sumber, lalu di workspace tujuan, dan apakah jenis itemnya mensyaratkan kepemilikan. Biasanya salah satu dari empat itu jawabannya.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira daftar riwayat bisa dipakai untuk mengembalikan isi lama. Riwayat hanya mencatat siapa dan kapan. Untuk kembali ke definisi lama, pakai versi di Git lalu deploy lagi.</p></aside>`,
      ],
      cek: { q: "User1 adalah pipeline admin dan Viewer di workspace Test. Ia ingin deploy dari Development ke Test yang sudah berisi. Apa yang kurang?", opsi: [
        { t: "Peran minimal Contributor di workspace Development dan Test.", benar: true, kenapa: "Betul. Pipeline admin saja tidak memberi hak atas isi." },
        { t: "Peran Admin pada capacity tempat kedua workspace berada.", kenapa: "Peran capacity tidak disyaratkan untuk deploy ke stage yang sudah berisi." },
        { t: "Peran pipeline Contributor, di samping peran pipeline Admin.", kenapa: "Pipeline hanya mengenal satu peran, yaitu Admin." },
      ] },
      latihan: ["fabric-14-31"],
    },
    {
      title: "Satu pipeline, tiga alamat berbeda",
      topik: "Variable library dan value set",
      cakup: ["1.7"],
      isi: [
        `<p>Pipeline TokoKita di Dev membaca lakehouse Dev, di Test harus membaca lakehouse Test, di Prod membaca lakehouse Prod. Membuat tiga pipeline hampir sama adalah jalan menuju bencana.</p>
<p>Ingat variable library: item berisi daftar variabel yang dipakai item lain di workspace yang sama. Sekarang tambahkan ide per lingkungan. Satu set nilai untuk satu lingkungan namanya <dfn>value set</dfn>.</p>
<div class="tw"><table class="t"><thead><tr><th>Variabel</th><th>Default (Dev)</th><th>Test</th><th>Prod</th></tr></thead><tbody>
<tr><td>nama_lakehouse</td><td>lh_dev</td><td>lh_test</td><td>lh_prod</td></tr>
<tr><td>batas_baris</td><td>100</td><td>10.000</td><td>0 (tanpa batas)</td></tr>
</tbody></table></div>
<p>Setiap workspace punya <b>satu</b> value set yang <b>aktif</b>. Pipeline yang sama, di workspace Test, otomatis memakai kolom Test.</p>
<h3>Perilaku yang sering jadi soal</h3>
<ul>
<li>Semua value set ikut ter-deploy, tetapi <b>pilihan set yang aktif tidak ikut</b>. Ia milik workspace, tidak disimpan di Git, tidak ditimpa deploy, dan tidak muncul sebagai perbedaan saat perbandingan.</li>
<li>Deploy ke stage kosong, atau sinkron pertama ke workspace baru, membuat set <b>Default</b> yang aktif. Pilih set yang benar, simpan, lalu baru jalankan item yang bergantung padanya.</li>
<li>Mengubah variabel, value set, nama, atau urutan variabel membuat library tampil berbeda dari stage lain.</li>
<li>Nama value set harus unik, set yang aktif tidak bisa dihapus, dan di Git tiap set punya file sendiri di folder <code>valueSets</code> berisi hanya nilai yang berbeda dari Default.</li>
</ul>
<h3>Tipe variabel dan batas</h3>
<p>Tipenya: <b>Boolean, DateTime, Guid, Integer, Number, String</b>, <b>item reference</b> (menunjuk item Fabric, misalnya lakehouse), dan <b>connection reference</b> (menunjuk connection).</p>
<p>Batasnya: sampai <b>1.000 variabel</b> dan <b>1.000 value set</b>, dengan jumlah sel di set alternatif kurang dari 10.000, dan ukuran item tidak lebih dari <b>1 MB</b>.</p>
<p>Item yang bisa memakainya antara lain Pipeline, Dataflow Gen2, Copy job, Notebook (lewat NotebookUtils atau <code>%%configure</code>), shortcut lakehouse, Eventstream, dan User data functions.</p>
<h3>Siapa boleh apa</h3>
<div class="tw"><table class="t"><thead><tr><th>Peran</th><th>Terhadap variable library</th></tr></thead><tbody>
<tr><td>Viewer</td><td>Hanya melihat</td></tr>
<tr><td>Contributor</td><td>Melihat, menambah, mengubah, menghapus</td></tr>
<tr><td>Member dan Admin</td><td>Semua di atas, ditambah membagikan ulang</td></tr>
</tbody></table></div>
<p>Untuk mengisi variabel item reference atau connection reference, kamu butuh minimal izin <b>Read</b> pada item atau koneksi yang dirujuk. Tidak ada izin per variabel; izinnya untuk seluruh item library.</p>
<div class="tw"><table class="t"><thead><tr><th>Kalau yang berbeda antar-stage</th><th>Pilih</th></tr></thead><tbody>
<tr><td>Nilai yang dibaca pipeline, notebook, atau shortcut</td><td>Variable library</td></tr>
<tr><td>Sumber data atau parameter semantic model</td><td>Deployment rule</td></tr>
<tr><td>Teks di dalam file definisi saat deploy lewat kode</td><td>parameter.yml pada alat rilis berbasis kode</td></tr>
</tbody></table></div>
<p>Contoh: kamu menambah variabel <code>folder_masuk</code> di Dev. Sesudah deploy, Test menerima variabelnya, dan set aktif di Test tetap Test.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira value set dipilih di pipeline data. Pilihannya ada di variable library, per workspace. Semua item yang membaca library itu mengikuti set yang sama.</p></aside>`,
      ],
      cek: { q: "Variable library di-deploy ke stage Test yang kosong. Pipeline di Test masih memakai nilai Dev. Kenapa?", opsi: [
        { t: "Value set yang aktif di workspace baru adalah Default, belum diganti.", benar: true, kenapa: "Betul. Pilih value set Test lalu simpan." },
        { t: "Value set untuk Test tidak ikut di-deploy bersama library.", kenapa: "Semua value set ikut. Hanya pilihan yang aktif yang tidak ikut." },
        { t: "Variabel bertipe String tidak bisa punya nilai berbeda per stage.", kenapa: "Tipe apa pun bisa diberi nilai berbeda per value set." },
      ] },
      latihan: ["fabric-14-33"],
    },
    {
      title: "Git atau tombol Deploy? Tim TokoKita harus memilih",
      topik: "Empat pilihan alur CI/CD dan fabric-cicd",
      cakup: ["1.7"],
      isi: [
        `<p>Bayu ingin rilis lewat kode. Dimas lebih suka tombol Deploy. Sebelum berdebat, pahami dulu dua istilah.</p>
<p>Menggabungkan pekerjaan orang-orang ke branch bersama sesering mungkin, lalu diperiksa otomatis, disebut <i>continuous integration</i>. Lalu perubahan yang lolos dikirim ke lingkungan berikutnya lewat <i>continuous delivery</i>: diuji di lingkungan antara sebelum dirilis ke produksi. Kalau rilis ke produksi pun otomatis sesudah lolos tes, namanya <i>continuous deployment</i>. Ketiganya disingkat <dfn>CI/CD</dfn>.</p>
<p>Ada juga alat rilis berbasis kode: <dfn>fabric-cicd</dfn>, pustaka Python resmi yang membaca definisi item dari folder repo lalu membuat atau memperbarui item di workspace tujuan. Workspace tujuan tidak perlu tersambung ke Git.</p>
<pre class="py"><code>from fabric_cicd import FabricWorkspace, publish_all_items, unpublish_all_orphan_items
ws = FabricWorkspace(
    workspace_id="...",
    environment="PPE",
    repository_directory="./workspace",
    token_credential=credential,
)
publish_all_items(ws)
unpublish_all_orphan_items(ws)</code></pre>
<p><code>environment</code> memilih nilai mana yang dipakai dari file <code>parameter.yml</code>. <code>publish_all_items</code> membuat atau memperbarui item. <code>unpublish_all_orphan_items</code> menghapus item di tujuan yang sudah tidak ada di repo. Item penyimpan data seperti lakehouse, warehouse, SQL database, dan eventhouse tidak ikut dihapus kecuali kamu menyalakan sakelar khusus (<i>feature flag</i>) untuk jenis itu. <code>PPE</code> di contoh hanyalah nama lingkungan uji. Baris <code>credential</code> diisi login, biasanya service principal.</p>
<pre class="file"><code>find_replace:
  - find_value: "id-lakehouse-dev"
    replace_value:
      PPE: "id-lakehouse-test"
      PROD: "id-lakehouse-prod"</code></pre>
<p>Ini mengganti teks ID lakehouse Dev dengan ID sesuai lingkungan saat deploy. Git integration sendiri tidak bisa mengganti teks begitu.</p>
<h3>Empat pilihan resmi</h3>
<div class="tw"><table class="t"><thead><tr><th>Pilihan</th><th>Sumber kebenaran</th><th>Cocok untuk</th></tr></thead><tbody>
<tr><td>1. Branch Git per stage</td><td>Git; tiap stage punya branch utama sendiri, naik lewat PR</td><td>Tim yang ingin semua rilis berasal dari Git dan suka PR antar-stage</td></tr>
<tr><td>2. Satu release tag di Main</td><td>Git; Test dan Prod menerima tag yang sama</td><td>Tim yang memilih perubahan per rilis; hanya Dev tersambung Git</td></tr>
<tr><td>3. Deployment pipeline</td><td>Workspace Fabric; Git hanya sampai Dev</td><td>Tim yang mau cara bawaan, sedikit kode</td></tr>
<tr><td>4. Model ISV per pelanggan</td><td>Git; dari Test lalu ke workspace Prod tiap pelanggan</td><td>Vendor perangkat lunak (ISV) dengan banyak workspace pelanggan</td></tr>
</tbody></table></div>
<p><i>Release tag</i> adalah label versi yang ditempel pada satu commit, misalnya <code>v1.5.0</code>. Di pilihan 2, tag yang lolos di Test dipasang ke Prod dengan commit yang sama persis, bukan yang terbaru.</p>
<p>Pilihan 1 bisa memakai Git integration, fabric-cicd, atau Items API. Pilihan 2 dan 4 memakai fabric-cicd atau API impor massal. Pilihan 3 memakai UI atau API deployment pipeline, dengan deployment rules dan autobinding.</p>
<aside class="soal"><p><b>Di soal ujian.</b> "Git as the single source of truth" menolak pilihan 3 untuk rilis produksi. "Low-code" atau "no external DevOps tools" menunjuk ke deployment pipeline. "Hundreds of customer workspaces" menunjuk ke pilihan 4.</p></aside>
<h3>Cara memilih</h3>
<p>Tanyakan tiga hal berurutan. Apakah produksi harus berasal dari Git? Apakah tim siap menulis pipeline otomatis di Azure DevOps atau GitHub? Apakah ada banyak workspace pelanggan yang isinya sama? Jawaban "tidak, tidak, tidak" mengarah ke deployment pipeline.</p>
<p>Contoh: TokoKita punya tiga orang dan belum pernah menulis pipeline otomatis, jadi mulai dari deployment pipeline. Pilihan itu bisa diganti kalau kebutuhannya tumbuh.</p>`,
      ],
      cek: { q: "Tim kecil tanpa pengalaman DevOps ingin memindahkan item Dev ke Test ke Prod dengan cara bawaan Fabric. Mana yang cocok?", opsi: [
        { t: "Deployment pipeline, dengan Git hanya di workspace Dev.", benar: true, kenapa: "Betul. Itu pilihan 3 yang sedikit kode." },
        { t: "Release tag di Main dengan fabric-cicd dan parameter.yml.", kenapa: "Cocok untuk tim yang mau memilih rilis lewat kode, tetapi butuh pipeline DevOps sendiri." },
        { t: "Model ISV dengan workspace terpisah untuk tiap pelanggan.", kenapa: "Dibuat untuk vendor perangkat lunak yang punya banyak pelanggan." },
      ] },
      latihan: ["fabric-14-35"],
    },
    {
      title: "Rilis jam dua pagi tanpa ada yang klik tombol",
      topik: "REST API, Deploy Stage Content, dan Fabric CLI",
      cakup: ["1.7"],
      isi: [
        `<p>Bu Ratna minta rilis Prod dilakukan jam dua pagi. Kamu tidak mau begadang. Jadi klik harus diganti perintah.</p>
<h3>REST API: tombol versi program</h3>
<p>Fabric menyediakan REST API (cara program meminta Fabric melakukan sesuatu lewat alamat web). Yang relevan:</p>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>API</th></tr></thead><tbody>
<tr><td>Mencatat perubahan workspace ke branch</td><td>Git API: Commit</td></tr>
<tr><td>Mengambil isi branch ke workspace</td><td>Git API: Update from Git</td></tr>
<tr><td>Melihat item yang berbeda</td><td>Git API: Git status</td></tr>
<tr><td>Melihat item di satu stage</td><td>List Deployment Pipeline Stage Items</td></tr>
<tr><td>Deploy</td><td>Deploy Stage Content</td></tr>
</tbody></table></div>
<p>Tentang <b>Deploy Stage Content</b>:</p>
<ul>
<li>Kalau tidak menyebut daftar item, <b>semua item di-deploy</b>.</li>
<li>Berjalan sebagai <i>long running operation</i>: permintaan diterima dulu, lalu kamu mengecek statusnya sampai selesai. Hasil rinci tersedia 24 jam.</li>
<li>Bisa memakai <b>service principal</b>.</li>
<li><b>Dataflow tidak didukung</b> di API Fabric ini. Untuk dataflow, pakai API Power BI. Service principal juga tidak didukung untuk dataflow.</li>
<li>Opsi seperti allowPurgeData hanya ada di API Power BI.</li>
<li>Bisa ditempeli deployment plan (preview).</li>
</ul>
<h3>Fabric CLI: perintah fab</h3>
<p><b>Fabric CLI</b> adalah alat baris perintah Microsoft untuk Fabric. Pasang dengan <code>pip install ms-fabric-cli</code> (Python 3.10 atau lebih baru), lalu login dengan <code>fab auth login</code> (browser, service principal dengan secret atau sertifikat, atau managed identity). Ada dua mode:</p>
<ul>
<li><b>Skrip (command line)</b>: satu perintah per baris, diawali <code>fab</code>. Cocok untuk otomatisasi.</li>
<li><b>Interaktif</b>: ketik <code>fab</code> saja, muncul prompt <code>fab:/$</code>, lalu perintah diketik tanpa awalan.</li>
</ul>
<pre class="file"><code>fab export TokoKita-Dev.Workspace/nb_bersih.Notebook -o ./ekspor
fab import TokoKita-Test.Workspace/nb_bersih.Notebook -i ./ekspor/nb_bersih.Notebook</code></pre>
<p>Baris pertama mengambil <b>definisi</b> notebook ke folder lokal. Baris kedua membuat atau memperbarui item dari folder itu di workspace Test. Label kerahasiaan tidak ikut dalam ekspor maupun impor. Perintah yang sama bisa dijalankan dari GitHub Actions atau Azure Pipelines (layanan yang menjalankan perintah otomatis di GitHub dan Azure DevOps), biasanya dengan service principal.</p>
<h3>Jangan tertukar</h3>
<div class="tw"><table class="t"><thead><tr><th>Alat</th><th>Tugasnya</th></tr></thead><tbody>
<tr><td>Git integration</td><td>Sinkron satu workspace dengan satu branch.</td></tr>
<tr><td>Deployment pipeline</td><td>Menyalin item antar-workspace (stage) di dalam Fabric.</td></tr>
<tr><td>fabric-cicd</td><td>Deploy seluruh isi folder repo dari kode Python, dengan parameter dan pembersihan item yatim.</td></tr>
<tr><td>Fabric CLI</td><td>Perintah satu per satu, termasuk ekspor dan impor definisi; kamu yang menyusun alurnya.</td></tr>
<tr><td>Database project</td><td>Skema warehouse atau SQL database sebagai kode T-SQL.</td></tr>
</tbody></table></div>
<p>Variable library dan deployment rules bukan alat pengirim. Mereka hanya menyediakan nilai berbeda per lingkungan.</p>
<h3>Contoh rilis jam dua pagi</h3>
<p>Jadwal di Azure Pipelines atau GitHub Actions berjalan pukul 02.00, login sebagai service principal, memanggil Deploy Stage Content, lalu mengecek status sampai selesai. Kalau gagal, hasilnya dibaca pagi hari sebelum Bu Ratna membuka laporan. Deploy tidak mengisi data, jadi tambahkan langkah refresh atau jalankan pipeline sesudahnya bila perlu.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira variable library atau deployment rule bisa memindahkan item. Keduanya hanya mengisi nilai. Yang memindahkan adalah Git integration, deployment pipeline, fabric-cicd, atau Fabric CLI.</p></aside>`,
      ],
      cek: { q: "Kamu memanggil Deploy Stage Content tanpa menyebut item apa pun. Apa hasilnya?", opsi: [
        { t: "Semua item di stage sumber yang didukung di-deploy.", benar: true, kenapa: "Betul. Daftar kosong berarti semua." },
        { t: "Tidak ada yang di-deploy karena daftar itemnya kosong.", kenapa: "Kebalikannya: tanpa daftar, semua di-deploy." },
        { t: "Panggilan gagal sebab minimal satu item wajib ada.", kenapa: "Daftar item boleh dikosongkan. Kosong berarti semua item ikut di-deploy." },
      ] },
      latihan: ["fabric-14-36"],
    },
  ],
  perintah: [
    { kelompok: "Database project", bentuk: "sqlpackage /Action:Publish /SourceFile:gudang.dacpac /TargetConnectionString:\"...\"", arti: "Menerapkan isi berkas <code>.dacpac</code> ke warehouse tujuan dari baris perintah." },
    { bentuk: "<PostDeploy Include=\"./sharedqueries/post-deployment.sql\" />", arti: "Baris di berkas <code>.sqlproj</code>: script yang dijalankan sesudah semua objek diterapkan." },
    { bentuk: "[$(MarketingWarehouseName)].[dbo].[CustomerEngagement]", arti: "Nama database lain ditulis sebagai variabel, lalu diisi menurut lingkungan saat publish." },
    { kelompok: "fabric-cicd (Python)", bentuk: "ws = FabricWorkspace(workspace_id=…, environment=\"PPE\", repository_directory=…, token_credential=…)\npublish_all_items(ws)", arti: "Mengirim semua item dari folder repository ke satu workspace." },
    { bentuk: "unpublish_all_orphan_items(ws)", arti: "Menghapus item di workspace yang sudah tidak ada di repository." },
    { bentuk: "find_replace:\n  - find_value: \"id-lakehouse-dev\"\n    replace_value:\n      PPE: \"id-lakehouse-test\"", arti: "Isi <code>parameter.yml</code>: nilai yang diganti menurut lingkungan tujuannya." },
    { kelompok: "Fabric CLI", bentuk: "fab auth login\nfab export TokoKita-Dev.Workspace/nb_bersih.Notebook -o ./ekspor\nfab import TokoKita-Test.Workspace/nb_bersih.Notebook -i ./ekspor/nb_bersih.Notebook", arti: "Masuk, menyalin satu item ke komputer, lalu memasukkannya ke workspace lain." },
  ],
  tsql: [],
  summary: [
    "Git menyimpan definisi item, bukan datanya.",
    "Commit mencatat perubahan, merge membawa perubahan antar branch, pull request meminta pemeriksaan sebelum merge.",
    "Connect, sinkron awal, dan disconnect hanya oleh Admin workspace; Viewer tidak melihat apa pun soal Git.",
    "Tenant setting Git untuk Azure DevOps menyala bawaan, untuk GitHub mati bawaan.",
    "Commit bisa per item, update selalu seluruh branch, dan commit mati selama ada perubahan masuk.",
    "Switch branch menimpa workspace, checkout new branch tidak, dan branch out memakai workspace lain.",
    "logicalId di file .platform menghubungkan item workspace dengan folder Git walau namanya berubah.",
    "Database project ditulis deklaratif, di-build menjadi DACPAC, lalu dipublish dengan menghitung selisih.",
    "Pre-deployment dan post-deployment script harus aman diulang, dan hanya satu masing-masing.",
    "Deployment pipeline punya 2 sampai 10 stage yang jumlahnya tidak bisa diubah, dan menimpa item berdasarkan pairing.",
    "Data, permission, jadwal refresh, kredensial, dan workspace settings tidak disalin saat deploy.",
    "Direct Lake semantic model tidak di-autobind; pakai aturan sumber data atau parameter.",
    "Value set yang aktif milik workspace dan tidak ikut deploy maupun Git.",
    "Deploy butuh pipeline admin dan minimal Contributor di workspace sumber dan tujuan.",
  ],
  jebakan: [
    "Mengira Git menyimpan baris tabel atau file di lakehouse.",
    "Memilih Switch branch padahal ingin mempertahankan perubahan yang belum di-commit.",
    "Mengira pipeline admin sudah boleh deploy tanpa peran di workspace.",
    "Mengira deploy warehouse yang sukses pasti sudah men-drop tabel yang dihapus di sumber.",
    "Membuat deployment rule di stage pertama atau mengira aturan berlaku tanpa deploy ulang.",
    "Mencampur deployment configurations warehouse dengan deployment rules di deployment pipeline.",
  ],
  lanjut: [
    { judul: "Implement continuous integration and continuous delivery (CI/CD) in Microsoft Fabric", url: "https://learn.microsoft.com/en-us/training/modules/implement-cicd-in-fabric/", menit: 46 },
    { judul: "Implement deployment pipelines in Microsoft Fabric", url: "https://microsoftlearning.github.io/mslearn-fabric/Instructions/Labs/21-implement-cicd.html", ket: "Butuh trial Fabric atau capacity. ±20 menit." },
  ],
  sumber: [
    { judul: "Git integration process", url: "https://learn.microsoft.com/en-us/fabric/cicd/git-integration/git-integration-process" },
    { judul: "Overview of Fabric Git integration", url: "https://learn.microsoft.com/en-us/fabric/cicd/git-integration/intro-to-git-integration" },
    { judul: "Get started with Git integration", url: "https://learn.microsoft.com/en-us/fabric/cicd/git-integration/git-get-started" },
    { judul: "Resolve conflicts with Git integration", url: "https://learn.microsoft.com/en-us/fabric/cicd/git-integration/conflict-resolution" },
    { judul: "Branch workspace", url: "https://learn.microsoft.com/en-us/fabric/cicd/git-integration/branched-workspace" },
    { judul: "Git integration admin settings", url: "https://learn.microsoft.com/en-us/fabric/admin/git-integration-admin-settings" },
    { judul: "Git source code format", url: "https://learn.microsoft.com/en-us/fabric/cicd/git-integration/source-code-format" },
    { judul: "Lakehouse git integration and deployment pipelines", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-git-deployment-pipelines" },
    { judul: "Notebook source control and deployment", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/notebook-source-control-deployment" },
    { judul: "What are SQL database projects?", url: "https://learn.microsoft.com/en-us/sql/tools/sql-database-projects/sql-database-projects" },
    { judul: "Schema comparison", url: "https://learn.microsoft.com/en-us/sql/tools/sql-database-projects/concepts/schema-comparison" },
    { judul: "Develop warehouse projects in VS Code", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/develop-warehouse-project" },
    { judul: "Git integration for Warehouse", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/git-integration" },
    { judul: "Pre-deployment and post-deployment scripts", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/deployment-scripts" },
    { judul: "Deployment configurations", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/deployment-configurations" },
    { judul: "Cross-warehouse dependencies", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/cross-warehouse-development-database-projects" },
    { judul: "SQL database source control", url: "https://learn.microsoft.com/en-us/fabric/database/sql/source-control" },
    { judul: "Overview of deployment pipelines", url: "https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/intro-to-deployment-pipelines" },
    { judul: "Get started with deployment pipelines", url: "https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/get-started-with-deployment-pipelines" },
    { judul: "The deployment process", url: "https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/understand-the-deployment-process" },
    { judul: "Assign a workspace", url: "https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/assign-pipeline" },
    { judul: "Deploy content", url: "https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/deploy-content" },
    { judul: "Compare pipeline content", url: "https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/compare-pipeline-content" },
    { judul: "Create deployment rules", url: "https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/create-rules" },
    { judul: "Deployment history", url: "https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/deployment-history" },
    { judul: "Warehouse deployment pipelines", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/deploy-pipelines" },
    { judul: "Deployment plan overview", url: "https://learn.microsoft.com/en-us/fabric/cicd/deployment-plan/deployment-plan-overview" },
    { judul: "Variable library overview", url: "https://learn.microsoft.com/en-us/fabric/cicd/variable-library/variable-library-overview" },
    { judul: "Variable library permissions", url: "https://learn.microsoft.com/en-us/fabric/cicd/variable-library/variable-library-permissions" },
    { judul: "Variable library CI/CD", url: "https://learn.microsoft.com/en-us/fabric/cicd/variable-library/variable-library-cicd" },
    { judul: "CI/CD workflow options", url: "https://learn.microsoft.com/en-us/fabric/cicd/manage-deployment" },
    { judul: "Best practices for CI/CD in Fabric", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/understand-best-practices-fabric-cicd" },
    { judul: "Automate deployment pipeline with Fabric APIs", url: "https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/pipeline-automation-fabric" },
    { judul: "Real-Time Intelligence Git and deployment pipelines", url: "https://learn.microsoft.com/en-us/fabric/real-time-intelligence/git-deployment-pipelines" },
    { judul: "Fabric CLI", url: "https://learn.microsoft.com/en-us/rest/api/fabric/articles/fabric-command-line-interface" },
    { judul: "Fabric CLI documentation", url: "https://microsoft.github.io/fabric-cli/" },
    { judul: "fabric-cicd documentation", url: "https://microsoft.github.io/fabric-cicd/" },
  ],
  drills,
};
