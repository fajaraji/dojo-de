// Bab A03 (Bagian 3): Docker dan Docker Compose. Semua klaim tentang Docker, Docker Desktop, Compose,
// image postgres, image python, dan pgAdmin dicek lewat Context7 (lihat laporan tiket A03).
// Docker tidak dipasang di komputer penulis: contoh keluaran docker dan psql diambil apa adanya dari versi sebelumnya.
import { drills } from "./soal/tools-03.js";

export default {
  id: "tools-03",
  part: "tools",
  title: "Docker dan Docker Compose",
  topik: "image, container, tag, docker run, volume, docker compose, Dockerfile",
  lead: "Database latihanmu jalan di laptopmu, tetapi tidak di laptop rekanmu. Di bab ini kamu menuliskan susunannya sekali, sehingga siapa pun bisa menyalakan PostgreSQL yang sama tanpa kehilangan data dan tanpa membocorkan kata sandi.",
  minutes: 120,
  goals: [
    "Menjelaskan masalah \"jalan di laptopku saja\" dan bagaimana container menyelesaikannya.",
    "Membedakan image, container, registry, dan tag.",
    "Memasang Docker Desktop di Windows 11 dengan WSL 2 dan memeriksa hasilnya, atau memakai Docker lewat browser di GitHub Codespaces.",
    "Menjalankan dan mengelola container dengan <code>docker run</code>, <code>ps</code>, <code>logs</code>, <code>stop</code>, dan <code>rm</code>.",
    "Menyimpan data PostgreSQL di volume dan menyambung dengan <code>psql</code> di dalam container.",
    "Membuat image sendiri dengan Dockerfile, lalu menjalankan PostgreSQL + pgAdmin dengan Docker Compose.",
    "Menjaga rahasia tetap di luar image dan membersihkan container, image, serta volume yang tidak dipakai.",
    "Membuat Compose menunggu database siap dengan healthcheck dan <code>condition: service_healthy</code>.",
    "Mengecilkan image dengan multi-stage build, mengatur ENTRYPOINT dan CMD, dan menjalankan container bukan sebagai root.",
    "Memasang folder laptop ke container, dan memilih perintah prune tanpa menghapus data.",
  ],
  terms: [
    { term: "docker", def: "Alat untuk membungkus program beserta semua kebutuhannya menjadi image, lalu menjalankannya sebagai container dengan cara yang sama di komputer mana pun." },
    { term: "container", def: "Image yang sedang dijalankan: proses yang terisolasi dengan folder, jaringan, dan daftar proses sendiri. Perubahan berkas di dalamnya masuk ke lapisan tulis milik container itu dan hilang saat container dihapus." },
    { term: "image", def: "Paket berisi program dan semua kebutuhannya, tersusun dari lapisan yang hanya bisa dibaca. Image adalah cetakan; container dibuat dari image." },
    { term: "registry", def: "Tempat menyimpan dan membagikan image. Registry bawaan Docker adalah Docker Hub (docker.io)." },
    { term: "tag", def: "Label versi atau varian sebuah image, ditulis sesudah titik dua, misalnya <code>postgres:18.7</code>. Tanpa tag, Docker memakai <code>latest</code>." },
    { term: "volume", def: "Tempat penyimpanan yang dikelola Docker dan hidup terpisah dari container, sehingga datanya tetap ada setelah container dihapus." },
    { term: "port", def: "Nomor pintu jaringan yang dipakai program untuk menerima sambungan, misalnya 5432 untuk PostgreSQL." },
    { term: "dockerfile", def: "Berkas teks berisi instruksi (FROM, WORKDIR, COPY, RUN, CMD) untuk membangun image." },
    { term: "yaml", def: "Format teks untuk berkas pengaturan. Satu baris berisi <code>nama: nilai</code>, tanda <code>-</code> menandai satu isi daftar, dan lekukan di awal baris menunjukkan apa yang ada di dalam apa." },
    { term: "docker compose", def: "Alat yang membaca berkas <code>compose.yaml</code> berisi beberapa layanan, lalu menjalankan semuanya dengan satu perintah." },
    { term: "codespace", def: "Komputer Linux milik GitHub yang dipakai lewat browser dan dibuat dari sebuah repo. Docker dan Python sudah ada di dalamnya. Layanannya bernama GitHub Codespaces." },
    { term: "wsl 2", def: "<i>Windows Subsystem for Linux</i> versi 2: fitur Windows untuk menjalankan Linux. Docker Desktop memakainya untuk menjalankan container Linux di Windows." },
    { term: "healthcheck", def: "Perintah yang dijalankan Docker berulang kali di dalam container untuk memeriksa apakah program di dalamnya sudah siap dipakai." },
    { term: "multi-stage build", def: "Dockerfile dengan beberapa tahap (beberapa <code>FROM</code>); image jadinya hanya berisi tahap terakhir beserta berkas yang disalin dari tahap lain." },
    { term: "entrypoint", def: "Instruksi Dockerfile yang menetapkan program utama container; CMD dan argumen <code>docker run</code> menjadi argumennya." },
    { term: "root", def: "Pengguna Linux dengan semua hak. Container berjalan sebagai root kalau tidak diatur lain." },
    { term: "bind mount", def: "Folder di komputermu yang dipasang langsung ke dalam container, sehingga keduanya melihat berkas yang sama." },
    { term: "prune", def: "Keluarga perintah Docker untuk membuang sekaligus semua benda yang tidak terpakai." },
  ],
  introduces: [],
  sections: [
    {
      title: "\"Di laptopku jalan, kok\"",
      isi: [
        `<p>Kamu mengirim query ongkir ke rekan tim. Di laptopmu hasilnya benar. Di laptopnya gagal, karena PostgreSQL yang terpasang di sana versi 16, sedangkan punyamu 18. Kamu membalas "di laptopku jalan, kok", dan itu tidak menolong siapa pun.</p>
<p>Query yang dikirim cuma satu bagian. Yang tidak ikut terkirim adalah versi databasenya, pustaka tambahan yang dibutuhkan, dan pengaturannya. Data yang dipakai sepanjang bab ini kecil saja, tiga pesanan:</p>`,
        { tabel: "select order_id, channel, shipping_fee from app.orders where order_id between 104487 and 104489 order by order_id", judul: "Tiga pesanan contoh", kolom: ["Nomor", "Channel", "Ongkir"], catatan: "Total ongkirnya 36.000. Angka ini yang harus tetap keluar di laptop siapa pun." },
        `<p><b>Docker</b> membungkus program beserta semua kebutuhannya ke dalam satu paket, lalu menjalankan paket itu dengan cara yang sama di komputer mana pun yang memasang Docker. Jadi rekanmu tidak perlu meniru susunan laptopmu dengan tangan. Keluhan ini begitu umum sampai punya nama dalam bahasa Inggris: <i>"it works on my machine"</i>.</p>
<p>Paket yang sedang berjalan disebut <b>container</b>. Ia berbeda dari mesin virtual, yaitu komputer tiruan lengkap dengan sistem operasinya sendiri. Container berbagi <i>kernel</i> (inti sistem operasi) dengan komputer yang menjalankannya, sehingga container Linux butuh kernel Linux. Di Windows, kernel itu disediakan lewat WSL 2.</p>
<p>Data engineer senior lalu menulis permintaan ini:</p>
<blockquote class="tiket" lang="en"><b>Senior data engineer, chat</b><p>Can you make the practice database reproducible? Pin the Postgres version, keep the data when the container is recreated, and don't commit any passwords.</p></blockquote>
<p><i>Reproducible</i> berarti orang lain bisa membuat ulang hal yang sama persis. <i>Pin</i> berarti menulis versi yang pasti. <i>Recreated</i> berarti dihapus lalu dibuat lagi, dan datanya harus tetap ada. <i>Commit</i> di sini sama dengan commit Git: kata sandi tidak boleh masuk repo. Sisa bab ini memenuhi permintaan itu satu per satu.</p>
<p>Data engineer memakai Docker untuk menjalankan database latihan tanpa memasangnya di Windows, menyamakan lingkungan kerja tim, dan mengemas <i>pipeline</i> (rangkaian langkah pengolahan data) supaya bisa dijalankan di server.</p>
<aside class="tips"><p>Belum memasang Docker? Bab ini bisa dibaca dan cek pemahamannya dijawab tanpa memasang apa pun. Hanya soal "tempel keluaran" yang membutuhkannya. Perintah dan berkas di bab ini ditampilkan sebagai contoh baca: tidak dijalankan saat bab ditulis, dan keluaran yang tampil hanyalah contoh bentuknya, jadi angka di laptopmu akan berbeda.</p></aside>`,
      ],
      cek: {
        q: "Skrip laporanmu jalan di laptopmu, tetapi gagal di laptop rekanmu yang memakai versi PostgreSQL lain. Apa yang paling tepat kamu kirim supaya masalah ini tidak terulang?",
        opsi: [
          { t: "Skripnya beserta susunan yang menyebut versi database dan pengaturannya", benar: true, kenapa: "Yang membuat hasilnya beda adalah lingkungannya, jadi lingkungan itu yang ikut ditulis dan dibagikan." },
          { t: "Tangkapan layar hasil yang benar dari laptopmu", kenapa: "Itu membuktikan skripnya jalan di tempatmu, tetapi rekanmu tetap tidak bisa menjalankannya." },
          { t: "Berkas skripnya sekali lagi, lewat jalur yang berbeda", kenapa: "Isi berkasnya sama. Yang kurang adalah versi dan pengaturan di sekitarnya." },
        ],
      },
    },
    {
      title: "Apa yang sebenarnya kamu berikan ke rekanmu?",
      isi: [
        `<p>Rekanmu bertanya, "Jadi paket yang kamu maksud itu berkas apa?" Jawabannya ada dua benda yang sering tertukar. Bayangkan cetakan kue dan kue yang jadi.</p>
<ul><li><b>Image</b> adalah cetakannya: paket berisi berkas program dan semua kebutuhannya, tersusun dari beberapa lapisan (<i>layer</i>) yang hanya bisa dibaca. Image tidak berjalan.</li>
<li><b>Container</b> adalah kuenya: image yang sedang dijalankan, sebagai proses terisolasi dengan folder, jaringan, dan daftar proses sendiri.</li></ul>
<p>Dari satu cetakan bisa dibuat banyak kue. Setiap container juga mendapat lapisan tulis sendiri di atas lapisan image, dan semua perubahan berkas di dalam container masuk ke lapisan itu. Jadi mengubah isi satu container tidak mengubah image-nya.</p>
<p>Cetakan yang siap pakai disimpan di <b>registry</b>, tempat menyimpan dan membagikan image. Registry bawaan adalah Docker Hub (<code>docker.io</code>). Image resmi seperti <code>postgres</code> dan <code>python</code> ada di sana (kelompok <i>Docker Official Images</i>).</p>
<h3>Tulis versinya</h3>
<p>Nama image ditulis <code>nama:tag</code>. <b>Tag</b> adalah label versi atau varian, misalnya <code>postgres:18.7</code>. Kalau tag tidak ditulis, Docker memakai <code>latest</code>, dan itu belum tentu versi yang kamu harapkan. Menurut daftar tag resmi image postgres saat bab ini ditulis, <code>postgres:latest</code> menunjuk ke PostgreSQL 19.0, padahal kursus ini memakai PostgreSQL 18.</p>
<p>Inilah arti <i>pin</i> di permintaan tadi: tulis <code>postgres:18.7</code>. Tag <code>18</code> berpindah ke rilis 18 terbaru, sedangkan tag <code>18.7</code> tetap berisi PostgreSQL 18.7.</p>
<aside class="jebak"><p>Menghapus container tidak menghapus image-nya. Image tetap tersimpan, jadi container baru bisa dibuat lagi tanpa mengunduh ulang.</p></aside>`,
      ],
      cek: {
        q: "Hari ini kamu membuat container dari <code>postgres</code> tanpa tag. Beberapa bulan lagi rekanmu menjalankan perintah yang sama di laptop baru. Apa risikonya?",
        opsi: [
          { t: "Ia bisa mendapat versi PostgreSQL yang berbeda darimu", benar: true, kenapa: "Tanpa tag berarti <code>latest</code>, dan yang ditunjuk <code>latest</code> berganti saat ada rilis baru." },
          { t: "Perintahnya ditolak karena tag wajib ditulis", kenapa: "Perintahnya tetap jalan. Justru karena jalan diam-diam, bedanya sering baru ketahuan belakangan." },
          { t: "Tidak ada, nama <code>postgres</code> selalu berarti image yang sama", kenapa: "Nama hanya menunjuk kelompok image. Versinya ditentukan tag." },
        ],
      },
      latihan: ["tools-03-01", "tools-03-03"],
    },
    {
      title: "Bisakah Docker dipasang di laptop ini?",
      isi: [
        `<p>Sebelum mengunduh apa pun, periksa dulu laptopnya. Kalau ternyata tidak cocok, atau kamu tidak mau membebaninya, buka <a href="#tools-03/4">halaman berikutnya</a>: Docker juga bisa dipakai lewat browser.</p>
<p><b>Docker Desktop</b> adalah aplikasi Docker untuk komputer pribadi (Windows, macOS, dan Linux). Di Windows, ia menjalankan container Linux di dalam mesin virtual Linux yang disediakan <b>WSL 2</b> (<i>Windows Subsystem for Linux</i> versi 2, fitur Windows untuk menjalankan Linux).</p>
<h3>Periksa laptopnya</h3>
<p>Tiga perintah di PowerShell sudah cukup:</p>`,
        { lang: "shell", code: "systeminfo\nwsl --version\nGet-Service LanmanServer | Select-Object Status, StartType", note: "<code>systeminfo</code> berjalan beberapa detik dan mencetak banyak baris. Yang perlu kamu baca hanya tiga, semuanya ada di tabel berikut." },
        `<p>Cocokkan hasilnya dengan syarat resmi Docker Desktop untuk prosesor Intel atau AMD biasa (x86_64):</p>
<div class="tw"><table class="t"><tr><th>Cari ini di hasilnya</th><th>Syaratnya</th></tr>
<tr><td><code>OS Version</code></td><td>Angka sesudah <code>Build</code> minimal 22631 (Windows 11 versi 23H2). Untuk Windows 10, minimal 19045.</td></tr>
<tr><td><code>Total Physical Memory</code></td><td>RAM laptop 8 GB atau lebih. Angka yang tampil sedikit lebih kecil dari ukuran RAM-nya: laptop 16 GB, misalnya, menampilkan 15.862 MB.</td></tr>
<tr><td>prosesornya</td><td>64-bit dengan SLAT (<i>Second Level Address Translation</i>, fitur prosesor untuk virtualisasi).</td></tr>
<tr><td><code>Hyper-V Requirements</code></td><td>Tertulis <code>A hypervisor has been detected</code>, atau semua barisnya <code>Yes</code>. Artinya laptop ini bisa menjalankan sistem operasi lain di dalam Windows, yang disebut <i>virtualisasi</i>.</td></tr>
<tr><td><code>WSL version</code></td><td>2.1.5 atau lebih baru</td></tr>
<tr><td><code>Status</code> dan <code>StartType</code></td><td><code>Running</code> dan <code>Automatic</code>. Ini layanan Windows bernama Server, yang dibutuhkan Docker Desktop.</td></tr></table></div>
<p>Kalau ada yang belum cocok:</p>
<ul><li><code>wsl</code> menjawab <code>not installed</code>: klik Start, ketik PowerShell, klik kanan, lalu pilih <b>Run as administrator</b>. Di jendela itu jalankan <code>wsl --install</code>, lalu mulai ulang Windows.</li>
<li>Versi WSL-mu lebih lama, atau nomornya tidak muncul (kemungkinan WSL lama bawaan Windows): jalankan <code>wsl --update</code>, juga sebagai administrator.</li>
<li>Ada <code>No</code> di <code>Hyper-V Requirements</code>: periksa apakah virtualisasi sudah dinyalakan di BIOS/UEFI, pengaturan dasar komputer sebelum Windows menyala. Letak menunya berbeda di setiap merek laptop.</li></ul>
<p>Daftar resminya menyebut Windows edisi Enterprise, Pro, atau Education. Edisi Home hanya bisa menjalankan container Linux. Itu cukup, karena semua container di kursus ini memakai Linux.</p>
<h3>Pasang, lalu uji</h3>
<p>Unduh <code>Docker Desktop Installer.exe</code> dari docs.docker.com, lalu jalankan. Di halaman pemasangan bernama <b>Configuration</b>, pilih WSL 2 (sebelum versi 4.97, tulisannya <i>Use WSL 2 instead of Hyper-V</i>). Mulai ulang Windows kalau diminta, buka Docker Desktop dari menu Start, dan setujui perjanjian langganannya.</p>
<aside class="kerja"><p>Docker Desktop gratis untuk pemakaian pribadi, pendidikan, proyek <i>open source</i> nonkomersial, dan usaha kecil (kurang dari 250 karyawan dan pendapatan tahunan kurang dari 10 juta dolar AS). Perusahaan yang lebih besar dan semua instansi pemerintah wajib berlangganan, jadi tanyakan ke tim IT sebelum memasangnya di laptop kantor.</p></aside>
<p>Setelah terpasang, dua perintah ini memastikan semuanya ada:</p>`,
        { lang: "shell", code: "docker --version\ndocker compose version", note: "Docker Desktop harus sedang berjalan setiap kali kamu memakai perintah <code>docker</code>. <code>docker --version</code> mencetak satu baris berbentuk <code>Docker version 28.4.0, build d8eb465</code>; angka dan kode di belakangnya mengikuti versi yang terpasang. <code>docker compose version</code> menampilkan versi Docker Compose, yang ikut terpasang bersama Docker Desktop." },
        `<p>Lalu uji sekali dari ujung ke ujung dengan image kecil bernama <code>hello-world</code>:</p>`,
        { lang: "shell", code: "docker run hello-world", keluaran: "Unable to find image 'hello-world:latest' locally\nlatest: Pulling from library/hello-world\nStatus: Downloaded newer image for hello-world:latest\n\nHello from Docker!\nThis message shows that your installation appears to be working correctly.", note: "Bagian awal keluarannya saja. <code>Unable to find image</code> wajar: image itu belum ada di laptopmu, jadi Docker mengunduhnya dari Docker Hub, membuat container, lalu menjalankannya. Container itu mencetak pesan yang diawali <code>Hello from Docker!</code> dan langsung berhenti." },
      ],
      cek: {
        q: "Kamu menjalankan <code>docker run hello-world</code> dan baris pertamanya <code>Unable to find image 'hello-world:latest' locally</code>. Apa yang sebaiknya kamu lakukan?",
        opsi: [
          { t: "Tunggu, karena Docker sedang mengunduh image itu", benar: true, kenapa: "Image belum ada di laptop, jadi diambil dari registry dulu. Sesudah itu container dijalankan." },
          { t: "Pasang ulang Docker Desktop", kenapa: "Pesan itu bukan tanda pemasangan rusak. Ia muncul setiap kali image belum tersimpan di laptop." },
          { t: "Buat image <code>hello-world</code> sendiri dulu", kenapa: "Image itu sudah tersedia di Docker Hub. Tidak ada yang perlu kamu buat." },
        ],
      },
      latihan: ["tools-03-04", "tools-03-05"],
    },
    {
      title: "Tidak bisa memasang Docker? Pinjam komputer lewat browser",
      isi: [
        `<p>Laptopnya tidak memenuhi syarat, atau IT kantor tidak mengizinkan? Pakai <b>GitHub Codespaces</b>, layanan GitHub yang meminjamkan komputer Linux lewat browser, lengkap dengan editor kode dan terminal. Satu komputer pinjaman disebut <i>codespace</i>. Docker dan Python sudah ada di dalamnya, jadi hampir semua latihan Docker di kursus ini, termasuk proyek akhir, bisa dikerjakan di sana.</p>
<p>Akun GitHub gratis mendapat jatah setiap bulan: 120 jam inti, dan penyimpanan setara 15 GB selama sebulan. Jam inti adalah jumlah inti prosesor dikali lama menyala. Mesin terkecilnya punya 2 inti dan RAM 8 GB, jadi jatah itu cukup untuk sekitar 60 jam. Selama kamu belum mendaftarkan kartu pembayaran, GitHub menghentikan pemakaian begitu jatahnya habis.</p>
<h3>Membukanya</h3>
<ol><li>Buka salah satu repo-mu di github.com, misalnya <code>latihan-git</code> dari <a href="#tools-02">bab 24</a>.</li>
<li>Klik <b>Code</b>, pilih tab <b>Codespaces</b>, lalu klik tombol <b>+</b>.</li>
<li>Tunggu sampai editor dan terminalnya muncul. Isi repo sudah disalin ke folder <code>/workspaces</code>.</li></ol>
<p>Lalu uji di terminal itu:</p>`,
        { lang: "shell", linux: true, code: "docker --version\ndocker compose version\npython --version\ndocker run hello-world", note: "Tiga baris pertama harus mencetak nomor versi, dan yang terakhir harus memuat <code>Hello from Docker!</code>. Dua soal di <a href=\"#tools-03/3\">halaman sebelumnya</a> bisa langsung dijawab dari sini." },
        `<h3>Yang berbeda dari laptop</h3>
<p>Perintah <code>docker</code> sama persis. Terminalnya yang berbeda: di sana <b>bash</b>, sedangkan kursus ini menulis PowerShell. Ini padanan yang paling sering kamu perlukan. Sisanya ada di tabel bash di <a href="#tools-01/8">bab 23</a>.</p>
<div class="tw"><table class="t"><tr><th>Tertulis di kursus (PowerShell)</th><th>Ketik di codespace (bash)</th></tr>
<tr><td><code>\`</code> di akhir baris</td><td><code>\\</code></td></tr>
<tr><td><code>data\\inbox</code></td><td><code>data/inbox</code></td></tr>
<tr><td><code>py -m pip …</code></td><td><code>python -m pip …</code></td></tr>
<tr><td><code>.venv\\Scripts\\<wbr>Activate.ps1</code></td><td><code>source .venv/bin/activate</code></td></tr>
<tr><td><code>$env:NAMA = "nilai"</code></td><td><code>export NAMA="nilai"</code></td></tr>
<tr><td>membuka <code>http://localhost:8080</code> (<i>localhost</i> berarti komputer ini sendiri)</td><td>klik tab <b>PORTS</b> di sebelah terminal, <b>Add port</b>, ketik 8080, lalu buka alamat yang muncul</td></tr></table></div>
<p>Alamat dari tab PORTS itu bawaannya hanya bisa dibuka olehmu.</p>
<h3>Matikan sebelum pergi</h3>
<p>Menutup tab browser tidak mematikan codespace. Buka github.com/codespaces, klik tanda titik tiga di barisnya, lalu <b>Stop codespace</b>. Kalau lupa, ia berhenti sendiri sesudah 30 menit tanpa aktivitas. Selama berhenti, jatah jamnya tidak berkurang, hanya penyimpanannya.</p>
<p>Codespace yang 30 hari tidak dipakai dihapus beserta isinya. Jadi commit dan push hasil kerjamu setiap selesai, seperti di laptop.</p>
<p>Langkah di halaman ini mengikuti dokumentasi GitHub per Desember 2026. Kalau letak tombolnya berubah, cari "Creating a codespace for a repository" di docs.github.com.</p>`,
      ],
      cek: {
        q: "Kamu menutup tab browser codespace lalu makan siang satu jam. Apa yang terjadi dengan jatah jammu?",
        opsi: [
          { t: "Masih berkurang, sampai codespace itu berhenti", benar: true, kenapa: "Komputernya tetap menyala di GitHub. Ia berhenti saat kamu klik Stop codespace, atau sendiri sesudah 30 menit tanpa aktivitas." },
          { t: "Berhenti berkurang begitu tab ditutup", kenapa: "Tab itu hanya jendelanya. Komputernya sendiri masih menyala di GitHub." },
          { t: "Kembali utuh, karena codespace langsung dihapus", kenapa: "Yang dihapus otomatis adalah codespace yang sudah 30 hari tidak dipakai. Satu jam ditinggal tidak menghapus apa pun." },
        ],
      },
      latihan: [],
    },
    {
      title: "Menyalakan PostgreSQL untuk tiga pesanan itu",
      isi: [
        `<p>Sekarang giliran databasenya. <code>docker run</code> membuat container baru dari sebuah image lalu menjalankannya. Kalau image belum ada di laptop, Docker mengunduhnya dulu. Perintah yang kamu butuhkan panjang, jadi bacalah dulu per potongan.</p>
<p>Bentuk umumnya <code>docker run [pilihan] image[:tag] [perintah]</code>. Pilihan (<i>option</i>) ditulis sebelum nama image. Apa pun sesudah nama image adalah perintah yang dijalankan di dalam container.</p>
<div class="tw"><table class="t"><tr><th>Potongan</th><th>Arti</th></tr>
<tr><td><code>-d</code> (<code>--detach</code>)</td><td>Container berjalan di latar belakang, sehingga terminal langsung bisa dipakai lagi. Docker mencetak id container.</td></tr>
<tr><td><code>--name latihan-pg</code></td><td>Nama container. Tanpa ini, Docker memberi nama acak.</td></tr>
<tr><td><code>-e POSTGRES_PASSWORD=latihan123</code></td><td>Mengisi variabel lingkungan, yaitu pengaturan berbentuk pasangan nama dan nilai yang dibaca program saat mulai.</td></tr>
<tr><td><code>-p 5432:5432</code></td><td>Membuka <b>port</b>, yaitu nomor pintu jaringan. Angka kiri port di laptop, angka kanan port di dalam container. Tanpa <code>-p</code>, program di dalam container tidak bisa dihubungi dari laptop.</td></tr>
<tr><td><code>-v latihan-pgdata:/var/lib/postgresql</code></td><td>Tempat data disimpan di luar container. Ini dibahas dua bagian lagi.</td></tr>
<tr><td><code>--rm</code></td><td>Tidak dipakai di sini. Menghapus container secara otomatis begitu container berhenti.</td></tr></table></div>`,
        { lang: "shell", code: "docker run -d --name latihan-pg -e POSTGRES_PASSWORD=latihan123 -p 5432:5432 -v latihan-pgdata:/var/lib/postgresql postgres:18.7\ndocker logs latihan-pg", note: "Tunggu beberapa detik sesudah baris pertama sebelum menjalankan perintah lain ke database. <code>docker logs</code> menampilkan keluaran program di dalam container. Kata sandi <code>latihan123</code> hanya untuk database latihan di laptopmu." },
        `<p>Image <code>postgres</code> hanya mewajibkan satu variabel: <code>POSTGRES_PASSWORD</code>, kata sandi pengguna super (pengguna dengan semua hak). Nama pengguna supernya bawaan <code>postgres</code>. Variabel <code>POSTGRES_USER</code> menggantinya sekaligus membuat database bernama sama.</p>
<p>Port di laptop harus belum dipakai program lain. Kalau kamu sudah memasang PostgreSQL langsung di Windows, port 5432 mungkin terpakai; ganti angka kirinya, misalnya <code>-p 5433:5432</code>. Secara bawaan, port terbuka di semua alamat jaringan laptop. Untuk database latihan, batasi ke laptop sendiri dengan <code>-p 127.0.0.1:5432:5432</code>.</p>`,
      ],
      cek: {
        q: "Port 5432 di laptopmu sudah dipakai PostgreSQL yang terpasang di Windows. Apa yang kamu ubah pada <code>-p 5432:5432</code>?",
        opsi: [
          { t: "Menjadi <code>-p 5433:5432</code>", benar: true, kenapa: "Angka kiri milik laptop, jadi itu yang diganti. Di dalam container PostgreSQL tetap mendengarkan 5432." },
          { t: "Menjadi <code>-p 5432:5433</code>", kenapa: "Port laptop tetap 5432 yang bentrok, dan di dalam container tidak ada yang mendengarkan 5433." },
          { t: "Dihapus, lalu dijalankan tanpa <code>-p</code>", kenapa: "Container akan menyala, tetapi tidak bisa dihubungi dari laptop sama sekali." },
        ],
      },
      latihan: ["tools-03-02"],
    },
    {
      title: "Hidup atau mati, dan apa isinya?",
      isi: [
        `<p>Layarmu cuma mencetak deretan id yang panjang. Database itu benar-benar menyala atau tidak? <code>docker ps</code> menampilkan container yang sedang berjalan, dan <code>docker ps -a</code> juga yang sudah berhenti.</p>`,
        { lang: "shell", code: "docker ps", keluaran: "CONTAINER ID   IMAGE           COMMAND                  CREATED          STATUS          PORTS                                         NAMES\n5b1d0c8e3f4a   postgres:18.7   \"docker-entrypoint.s…\"   12 seconds ago   Up 11 seconds   0.0.0.0:5432->5432/tcp, [::]:5432->5432/tcp   latihan-pg", note: "Baca kolom <code>STATUS</code>: <code>Up …</code> berarti berjalan, <code>Exited (…)</code> berarti sudah berhenti. Id dan waktunya akan berbeda di laptopmu." },
        `<p>Kalau statusnya <code>Exited</code>, baca lognya dengan <code>docker logs nama</code>. Tambahan <code>--tail 20</code> hanya menampilkan 20 baris terakhir, dan <code>-f</code> terus mengikuti keluaran baru (keluar dengan Ctrl+C, containernya tetap berjalan).</p>
<p>Untuk masuk ke database, pakai <code>psql</code>, program baris perintah PostgreSQL. Ia sudah ada di dalam image, dan <code>docker exec</code> menjalankannya di container yang sedang berjalan. Buat tabel berisi tiga pesanan tadi:</p>`,
        { lang: "shell", code: "docker exec latihan-pg psql -U postgres -c \"create table ongkir (order_id int, ongkir int); insert into ongkir values (104487, 12000), (104488, 9000), (104489, 15000);\"\ndocker exec latihan-pg psql -U postgres -c \"select sum(ongkir) from ongkir\"\ndocker exec -it latihan-pg psql -U postgres", note: "Baris pertama membuat tabel dan mengisinya, baris kedua harus menjawab 36000. Baris ketiga memakai <code>-it</code> untuk membuka sesi interaktif; ketik <code>\\q</code> untuk keluar." },
        `<p>Kata sandi tidak diminta karena image postgres mengizinkan sambungan dari dalam container yang sama tanpa kata sandi. Sambungan dari luar, misalnya dari laptopmu atau container lain, tetap wajib memakai kata sandi.</p>
<p>Bentuk <code>psql -c "…"</code> menjalankan satu perintah lalu selesai. Untuk mematikan container, <code>docker stop latihan-pg</code> (bentuk umumnya <code>docker stop nama</code>) mengirim sinyal berhenti ke program di dalam container, dan memaksanya kalau belum berhenti setelah batas waktu. <code>docker rm latihan-pg</code> menghapus container yang sudah berhenti; <code>docker rm -f latihan-pg</code> (bentuk umumnya <code>docker rm -f nama</code>) menghentikan lalu menghapusnya sekaligus.</p>
<p>Urutan yang aman untuk membuang container: lihat daftarnya, baca log kalau perlu, hentikan, lalu hapus.</p>`,
        { lang: "shell", code: "docker ps -a\ndocker logs --tail 20 latihan-pg\ndocker stop latihan-pg\ndocker rm latihan-pg", note: "Baris terakhir menghapus containernya, jadi jalankan hanya kalau sudah selesai. Volume datanya tidak ikut terhapus, dan halaman berikutnya menjelaskan kenapa." },
        `<aside class="jebak"><p>Menjalankan <code>docker run --name latihan-pg …</code> dua kali ditolak pada kali kedua, karena nama itu masih dipakai container pertama walaupun sudah berhenti. Hapus yang lama dengan <code>docker rm</code>, atau pakai nama lain.</p></aside>`,
      ],
      cek: {
        q: "<code>docker ps</code> tidak menampilkan <code>latihan-pg</code>, padahal kamu baru saja menjalankannya. Langkah berikutnya?",
        opsi: [
          { t: "Cek <code>docker ps -a</code>, lalu baca <code>docker logs latihan-pg</code>", benar: true, kenapa: "Container yang gagal menyala masih ada dengan status <code>Exited</code>, dan lognya menyebut sebabnya." },
          { t: "Jalankan <code>docker run</code> yang sama sekali lagi", kenapa: "Namanya masih dipakai container yang gagal tadi, jadi perintah kedua ditolak dan sebabnya tetap tidak diketahui." },
          { t: "Hapus image <code>postgres:18.7</code> dan unduh ulang", kenapa: "Belum ada bukti image-nya rusak. Baca dulu lognya." },
        ],
      },
      latihan: ["tools-03-06", "tools-03-07"],
    },
    {
      title: "Containernya kuhapus. Tabelnya ke mana?",
      isi: [
        `<p>Kamu ingin membuat ulang container dengan bersih, jadi <code>docker rm -f latihan-pg</code>. Tabel <code>ongkir</code> tadi ikut lenyap atau tidak? Jawabannya tergantung di mana tabel itu ditulis.</p>
<p>Berkas yang ditulis program di dalam container masuk ke lapisan tulis container itu, dan lapisan ini ikut hilang saat container dihapus. <b>Volume</b> adalah tempat penyimpanan yang dikelola Docker dan hidup terpisah dari container. Potongan <code>-v latihan-pgdata:/var/lib/postgresql</code> tadi memasang volume bernama <code>latihan-pgdata</code> di folder data PostgreSQL. Kalau volume itu belum ada, Docker membuatnya. Bentuk umumnya <code>-v nama-volume:/folder/di/container</code>.</p>`,
        { judul: "Hapus lalu buat lagi", langkah: [
          { t: "<p>Container dihapus. Volume <code>latihan-pgdata</code> tidak ikut terhapus.</p>", lang: "shell", code: "docker rm -f latihan-pg\ndocker volume ls" },
          { t: "<p>Container baru dibuat dengan <code>-v</code> yang sama persis. Volume lama dipasang lagi.</p>", lang: "shell", code: "docker run -d --name latihan-pg -e POSTGRES_PASSWORD=latihan123 -p 5432:5432 -v latihan-pgdata:/var/lib/postgresql postgres:18.7" },
          { t: "<p>Tunggu beberapa detik, lalu tanya lagi. Jawabannya tetap 36000. Ini arti <i>keep the data when the container is recreated</i>.</p>", lang: "shell", code: "docker exec latihan-pg psql -U postgres -c \"select sum(ongkir) from ongkir\"" },
        ] },
        `<p>Log container baru menulis <code>… Skipping initialization</code>, karena volumenya sudah berisi database. Pada volume yang masih kosong, lognya menulis <code>PostgreSQL init process complete; ready for start up.</code> Akibatnya, <code>POSTGRES_PASSWORD</code> dan <code>POSTGRES_USER</code> hanya berpengaruh saat volume masih kosong. Mengganti kata sandi di <code>docker run</code> berikutnya tidak mengubah kata sandi database yang sudah ada.</p>
<p>Lupa memasang volume bernama? Image postgres sudah menandai folder datanya sebagai tempat volume, jadi data masuk ke volume tanpa nama (<i>anonymous volume</i>) bernama acak, yang tidak dipakai lagi oleh container baru. Kalau container dijalankan dengan <code>--rm</code>, volume tanpa nama itu ikut dihapus begitu container berhenti.</p>
<p>Mulai PostgreSQL 18, image ini menyimpan data di subfolder per versi di bawah <code>/var/lib/postgresql</code> dan menyarankan satu volume di folder itu. Panduan lama untuk versi 17 ke bawah memasang volume di <code>/var/lib/postgresql/data</code>; kalau image 18 menemukan data dari versi lama di folder itu, container berhenti dengan pesan error. Jangan juga mengubah isi volume langsung dari Windows; dokumentasi Docker menyebut cara itu tidak didukung dan bisa merusak data.</p>
<h3>Membuang yang tidak dipakai</h3>
<p><code>docker system df</code> meringkas ruang disk yang dipakai image, container, volume, dan sisa proses membangun image (<i>build cache</i>). Kolom <code>RECLAIMABLE</code> adalah ruang yang bisa dibebaskan karena tidak sedang dipakai. <code>docker rm nama</code>, <code>docker image rm nama:tag</code>, dan <code>docker volume rm nama</code> menghapus satu benda. <code>docker system prune</code>, setelah meminta konfirmasi, menghapus semua container yang berhenti, jaringan yang tidak dipakai, image tanpa nama, dan build cache. Volume tidak ikut terhapus; dengan <code>--volumes</code>, hanya volume tanpa nama yang tidak dipakai yang ikut.</p>`,
        { lang: "shell", code: "docker system df\ndocker ps -a\ndocker image ls\ndocker volume ls", keluaran: "TYPE            TOTAL     ACTIVE    SIZE      RECLAIMABLE\nImages          4         2         1.21GB    612.4MB (50%)\nContainers      2         2         1.3MB     0B (0%)\nLocal Volumes   3         2         61.7MB    48.2MB (78%)\nBuild Cache     9         0         2.18kB    2.18kB", note: "Keempat perintah ini hanya menampilkan, tidak menghapus apa pun; contoh keluarannya untuk baris pertama, dan angkamu pasti berbeda. Periksa dulu dengan perintah ini sebelum menghapus, karena volume berisi database tidak bisa dikembalikan." },
      ],
      cek: {
        q: "Rekanmu menjalankan <code>docker run</code> tanpa <code>-v</code>, mengisi tabel, lalu <code>docker rm -f</code> dan membuat container baru dengan perintah yang sama. Apa yang ia lihat?",
        opsi: [
          { t: "Database kosong", benar: true, kenapa: "Data lamanya tertinggal di volume tanpa nama, dan container baru tidak memakainya." },
          { t: "Tabelnya masih ada, karena disimpan di image", kenapa: "Image hanya bisa dibaca. Data yang ditulis container tidak pernah masuk ke image." },
          { t: "Docker menolak membuat container kedua", kenapa: "Container lama sudah dihapus, jadi namanya bebas dan perintah itu diterima." },
        ],
      },
      latihan: ["tools-03-08", "tools-03-13"],
    },
    {
      title: "Rekanmu tidak mau mengetik perintah sepanjang itu",
      isi: [
        `<p>"Harus kuketik semua itu? Kalau satu huruf salah?" Ia juga ingin <b>pgAdmin</b>, aplikasi web untuk mengelola PostgreSQL. Berarti dua perintah panjang yang harus dijaga cocok satu sama lain.</p>
<p><b>Docker Compose</b> membaca berkas YAML (format teks yang strukturnya ditentukan indentasi) bernama <code>compose.yaml</code> yang menjelaskan semua layanan (<i>service</i>), lalu menjalankan semuanya dengan satu perintah. Susunan itu masuk repo, sehingga rekanmu cukup menjalankannya. Compose ikut terpasang di Docker Desktop dan dipanggil dengan <code>docker compose</code> (pakai spasi). <code>docker-compose</code> (pakai tanda hubung) adalah Compose versi 1 yang lama, dan kunci <code>version:</code> di berkas lama kini diabaikan.</p>
<p>Buat folder <code>latihan-compose</code> berisi dua berkas:</p>`,
        { lang: "file", filename: "compose.yaml", code: "services:\n  db:\n    image: postgres:18.7\n    environment:\n      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}\n    ports:\n      - \"5432:5432\"\n    volumes:\n      - pgdata:/var/lib/postgresql\n\n  pgadmin:\n    image: dpage/pgadmin4:9.19\n    environment:\n      PGADMIN_DEFAULT_EMAIL: ${PGADMIN_EMAIL}\n      PGADMIN_DEFAULT_PASSWORD: ${PGADMIN_PASSWORD}\n    ports:\n      - \"5050:80\"\n    depends_on:\n      - db\n    volumes:\n      - pgadmin-data:/var/lib/pgadmin\n\nvolumes:\n  pgdata:\n  pgadmin-data:", note: "Ini isi berkas <code>compose.yaml</code>, bukan perintah PowerShell. Indentasi memakai spasi, bukan tab. Tag <code>9.19</code> adalah rilis pgAdmin terbaru saat bab ini ditulis (29 Oktober 2026)." },
        { lang: "file", filename: ".env", code: "POSTGRES_PASSWORD=latihan123\nPGADMIN_EMAIL=user@domain.com\nPGADMIN_PASSWORD=latihan123", note: "Ini isi berkas <code>.env</code>, bukan perintah. Berkas ini berisi rahasia, jadi masukkan <code>.env</code> ke <code>.gitignore</code> supaya tidak ikut ter-commit." },
        `<p>Cara membacanya: ada dua layanan, <code>db</code> dan <code>pgadmin</code>. Nilai seperti <code>\${POSTGRES_PASSWORD}</code> diisi dari <code>.env</code> di samping <code>compose.yaml</code>, jadi <code>compose.yaml</code> aman di-commit. Bagian <code>volumes</code> paling bawah mendaftarkan volume bernama. pgAdmin mewajibkan <code>PGADMIN_DEFAULT_EMAIL</code> dan <code>PGADMIN_DEFAULT_PASSWORD</code> untuk akun admin pertama. Email itu dipakai sebagai nama login, dan pgAdmin menolak domain khusus seperti <code>example.test</code>, jadi contoh ini memakai <code>user@domain.com</code> seperti dokumentasi pgAdmin.</p>
<p><code>depends_on</code> menyalakan <code>db</code> sebelum <code>pgadmin</code>, tetapi tidak menunggu database siap menerima sambungan. Kalau perlu menunggu, tambahkan <code>healthcheck</code> (perintah yang memeriksa apakah database sudah siap) di <code>db</code> dan <code>condition: service_healthy</code> di <code>depends_on</code>. Matikan dulu <code>latihan-pg</code> kalau masih berjalan, karena keduanya memakai port 5432.</p>`,
        { lang: "shell", code: "cd latihan-compose\ndocker compose up -d\ndocker compose ps\ndocker compose logs db\ndocker compose exec db psql -U postgres -c \"select version()\"", keluaran: "[+] Running 5/5\n ✔ Network latihan-compose_default           Created   0.1s\n ✔ Volume \"latihan-compose_pgdata\"            Created   0.0s\n ✔ Volume \"latihan-compose_pgadmin-data\"      Created   0.0s\n ✔ Container latihan-compose-db-1             Started   0.6s\n ✔ Container latihan-compose-pgadmin-1        Started   0.9s", note: "Contoh keluaran <code>up -d</code>: Compose mengunduh image yang belum ada, membuat jaringan, dua volume, dan dua container, lalu menjalankannya di latar belakang. Nama proyek diambil dari nama folder. <code>ps</code> hanya menampilkan container proyek ini, dan <code>exec</code> adalah padanan <code>docker exec</code> untuk sebuah layanan. Database ini baru, dengan volume sendiri, jadi tabel <code>ongkir</code> belum ada di sini." },
        `<p>Buka <code>http://localhost:5050</code>, masuk dengan email dan kata sandi dari <code>.env</code>, lalu tambahkan server. Alamatnya <code>db</code>, port <code>5432</code>, pengguna <code>postgres</code>. Bukan <code>localhost</code>, karena di dalam container kata itu berarti container itu sendiri. Compose membuat satu jaringan untuk proyek, dan setiap layanan dihubungi dengan nama layanannya. pgAdmin mendengarkan port 80 di dalam container, yang di laptop dibuka sebagai 5050.</p>
<p>Selesai berlatih, <code>docker compose down</code> menghapus container dan jaringan proyek, tetapi volume bernama tetap ada. <code>docker compose down -v</code> juga menghapus volume bernama, dan datanya hilang permanen.</p>`,
      ],
      cek: {
        q: "Rekanmu mengeluh pgAdmin tidak bisa tersambung ke database. Ia mengisi alamat <code>localhost</code> di layar tambah server. Apa sebabnya?",
        opsi: [
          { t: "Di dalam container pgAdmin, <code>localhost</code> menunjuk pgAdmin sendiri", benar: true, kenapa: "Layanan lain dihubungi dengan nama layanannya, di sini <code>db</code>." },
          { t: "Port 5432 harus diganti 5050", kenapa: "5050 adalah pintu ke pgAdmin dari laptop, bukan pintu ke database." },
          { t: "<code>depends_on</code> belum menyalakan <code>db</code>", kenapa: "<code>depends_on</code> sudah menyalakan <code>db</code> lebih dulu. Alamatnya yang salah." },
        ],
      },
      latihan: ["tools-03-10", "tools-03-11", "tools-03-12"],
    },
    {
      title: "pgAdmin menyala duluan, databasenya belum siap",
      isi: [
        `<p>Skrip pemeriksa ongkir nanti akan dijalankan sebagai layanan di Compose. Data engineer senior sudah melihat masalahnya: "Skripmu bisa menyala sebelum databasenya siap, lalu langsung gagal." <code>depends_on</code> yang polos hanya mengatur urutan menyalakan. Compose menganggap tugasnya selesai begitu container <code>db</code> <i>berjalan</i>, padahal PostgreSQL di dalamnya mungkin masih menyiapkan database.</p>
<p>Bayangkan warung yang pintunya sudah dibuka tetapi kompornya belum menyala. <b>Healthcheck</b> adalah perintah kecil yang dijalankan Docker di dalam container berulang kali untuk bertanya, "sudah bisa dipakai belum?" Kalau perintah itu selesai dengan kode 0, artinya berhasil. Kode 1 artinya gagal.</p>
<p>Status kesehatannya mula-mula <code>starting</code>, menjadi <code>healthy</code> begitu satu pemeriksaan berhasil, dan menjadi <code>unhealthy</code> setelah gagal beberapa kali berturut-turut. Status ini ikut tampil di <code>docker ps</code>.</p>`,
        { lang: "file", filename: "compose.yaml", code: "services:\n  db:\n    image: postgres:18.7\n    environment:\n      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}\n    ports:\n      - \"5432:5432\"\n    volumes:\n      - pgdata:/var/lib/postgresql\n    healthcheck:\n      test: [\"CMD-SHELL\", \"pg_isready -h 127.0.0.1 -U postgres -d postgres\"]\n      interval: 10s\n      timeout: 10s\n      retries: 5\n      start_period: 30s\n    restart: unless-stopped\n\n  pgadmin:\n    image: dpage/pgadmin4:9.19\n    environment:\n      PGADMIN_DEFAULT_EMAIL: ${PGADMIN_EMAIL}\n      PGADMIN_DEFAULT_PASSWORD: ${PGADMIN_PASSWORD}\n    ports:\n      - \"5050:80\"\n    depends_on:\n      db:\n        condition: service_healthy\n    volumes:\n      - pgadmin-data:/var/lib/pgadmin\n\nvolumes:\n  pgdata:\n  pgadmin-data:", note: "Isi berkas <code>compose.yaml</code>, dibaca di sini dan belum dijalankan. Susunannya mengikuti contoh di dokumentasi Docker Compose. <code>pg_isready</code> adalah program kecil bawaan PostgreSQL yang memeriksa apakah server sudah menerima sambungan. <code>-h 127.0.0.1</code> membuatnya bertanya lewat jaringan. Saat volume masih kosong, image ini menyalakan server sementara untuk penyiapan yang tidak menerima sambungan jaringan, dan tanpa <code>-h</code> server sementara itu sudah dianggap siap." },
        `<div class="tw"><table class="t"><tr><th>Baris</th><th>Artinya</th></tr>
<tr><td><code>test</code></td><td>Perintah pemeriksanya. <code>CMD-SHELL</code> berarti dijalankan lewat shell (program pembaca perintah) di dalam container.</td></tr>
<tr><td><code>interval</code></td><td>Jeda antarpemeriksaan. Bawaannya 30 detik.</td></tr>
<tr><td><code>timeout</code></td><td>Pemeriksaan yang lebih lama dari ini dihitung gagal. Bawaannya 30 detik.</td></tr>
<tr><td><code>retries</code></td><td>Gagal sebanyak ini berturut-turut membuat statusnya <code>unhealthy</code>. Bawaannya 3.</td></tr>
<tr><td><code>start_period</code></td><td>Masa tenggang saat baru menyala: kegagalan di masa ini belum dihitung. Bawaannya 0.</td></tr></table></div>
<p><code>condition</code> di <code>depends_on</code> punya tiga nilai:</p>
<div class="tw"><table class="t"><tr><th>Nilai</th><th>Layanan ini baru dinyalakan setelah</th><th>Dipakai untuk</th></tr>
<tr><td><code>service_started</code></td><td>container yang ditunggu sudah berjalan</td><td>layanan yang tidak perlu ditunggu sampai siap</td></tr>
<tr><td><code>service_healthy</code></td><td>healthcheck-nya berhasil</td><td>database yang akan langsung dihubungi</td></tr>
<tr><td><code>service_completed_successfully</code></td><td>container yang ditunggu selesai dengan sukses</td><td>pekerjaan sekali jalan, misalnya mengisi tabel awal</td></tr></table></div>
<p>Baris <code>restart: unless-stopped</code> mengatur apa yang terjadi kalau container berhenti. Ini pilihannya:</p>
<div class="tw"><table class="t"><tr><th>Nilai</th><th>Perilaku</th></tr>
<tr><td><code>no</code> (bawaan)</td><td>Tidak dinyalakan lagi.</td></tr>
<tr><td><code>on-failure</code></td><td>Dinyalakan lagi hanya kalau programnya keluar dengan kode error.</td></tr>
<tr><td><code>always</code></td><td>Selalu dinyalakan lagi. Yang kamu hentikan sendiri baru menyala lagi saat Docker dimulai ulang.</td></tr>
<tr><td><code>unless-stopped</code></td><td>Seperti <code>always</code>, tetapi yang sudah kamu hentikan tetap berhenti walaupun Docker dimulai ulang.</td></tr></table></div>
<aside class="jebak"><p>Tanda dolar di <code>compose.yaml</code> dibaca Compose sebagai variabel dari <code>.env</code>. Kalau perintah healthcheck butuh variabel milik container, tulis dolarnya dua kali: <code>$\${POSTGRES_USER}</code>.</p></aside>`,
      ],
      cek: {
        q: "Skrip pemeriksamu memakai <code>depends_on: [db]</code> saja. Kadang ia berhasil, kadang gagal tersambung tepat setelah <code>docker compose up</code>. Apa perbaikan yang tepat?",
        opsi: [
          { t: "Beri <code>db</code> healthcheck dan pakai <code>condition: service_healthy</code>", benar: true, kenapa: "Skrip baru dinyalakan setelah database benar-benar menerima sambungan." },
          { t: "Tulis <code>db</code> di urutan paling atas berkas", kenapa: "Urutan penulisan tidak membuat Compose menunggu. <code>depends_on</code> polos pun hanya menunggu container berjalan." },
          { t: "Ganti menjadi <code>condition: service_started</code>", kenapa: "Itu sama dengan keadaan sekarang: cukup containernya berjalan, siap atau belum." },
        ],
      },
      latihan: ["tools-03-16", "tools-03-17"],
    },
    {
      title: "Skripmu sendiri juga mau dikirim",
      isi: [
        `<p>Data engineer senior menambahkan, "Skrip pemeriksa ongkirmu juga, dong." Untuk itu tidak ada image jadi di Docker Hub, jadi kamu membuat sendiri dengan <b>Dockerfile</b>, berkas teks berisi instruksi untuk membangun image.</p>
<div class="tw"><table class="t"><tr><th>Instruksi</th><th>Arti</th></tr>
<tr><td><code>FROM image:tag</code></td><td>Image dasar sebagai titik awal.</td></tr>
<tr><td><code>WORKDIR /app</code></td><td>Folder kerja untuk instruksi sesudahnya. Folder dibuat kalau belum ada.</td></tr>
<tr><td><code>COPY sumber tujuan</code></td><td>Menyalin berkas dari folder proyekmu ke dalam image.</td></tr>
<tr><td><code>RUN perintah</code></td><td>Dijalankan saat image dibangun, misalnya memasang pustaka. Hasilnya menjadi lapisan baru.</td></tr>
<tr><td><code>CMD ["program", "argumen"]</code></td><td>Program bawaan yang dijalankan saat container mulai. Kalau ada beberapa CMD, hanya yang terakhir yang dipakai.</td></tr></table></div>
<p>Contoh di bawah memakai skrip Python satu baris. Python belum kamu pelajari, dan tidak perlu: <code>print("…")</code> cuma mencetak teks. Buat folder <code>latihan-docker\\halo-python</code> berisi <code>halo.py</code> dan <code>Dockerfile</code> (tanpa ekstensi). Pastikan dengan <code>Get-ChildItem</code> bahwa namanya tidak berakhiran <code>.txt</code>.</p>`,
        { lang: "file", filename: "halo.py", code: "print(\"Halo dari dalam container\")", note: "Ini isi berkas <code>halo.py</code>, bukan perintah PowerShell. Simpan dengan editor teks, misalnya VS Code." },
        { lang: "file", filename: "Dockerfile", code: "FROM python:3.14-slim\nWORKDIR /app\nCOPY halo.py .\nCMD [\"python\", \"halo.py\"]", note: "Ini isi berkas <code>Dockerfile</code>. Varian <code>slim</code> hanya berisi paket sistem minimum yang dibutuhkan Python, sehingga lebih kecil. Tag <code>3.14-slim</code> berpindah ke rilis 3.14 terbaru. CMD ditulis sebagai daftar karena dokumentasi Docker menyarankan bentuk ini supaya program menerima sinyal berhenti dengan benar." },
        { lang: "shell", code: "cd latihan-docker\\halo-python\ndocker build -t halo-python:1.0 .\ndocker run --rm halo-python:1.0", keluaran: "[+] Building 8.4s (8/8) FINISHED\n => [internal] load build definition from Dockerfile                        0.0s\n => [internal] load metadata for docker.io/library/python:3.14-slim         1.9s\n => [internal] load .dockerignore                                           0.0s\n => [1/3] FROM docker.io/library/python:3.14-slim                           5.6s\n => [internal] load build context                                           0.0s\n => [2/3] WORKDIR /app                                                      0.3s\n => [3/3] COPY halo.py .                                                    0.0s\n => exporting to image                                                      0.4s\n => => naming to docker.io/library/halo-python:1.0                          0.0s\nHalo dari dalam container", note: "<code>-t</code> memberi nama dan tag. Titik di akhir berarti folder saat ini dipakai sebagai <i>build context</i>, yaitu kumpulan berkas yang dikirim ke Docker dan boleh disalin oleh COPY. Baris terakhir adalah keluaran skripmu. Karena <code>--rm</code>, containernya langsung dihapus; image <code>halo-python:1.0</code> tetap ada." },
        `<h3>Kata sandi jangan ikut masuk</h3>
<p>Image bisa dikirim ke registry dan dibaca siapa pun yang punya akses ke sana. Jangan menulis kata sandi atau kunci API (kode rahasia untuk mengakses suatu layanan) di Dockerfile, termasuk lewat <code>ENV</code> (variabel lingkungan) dan <code>ARG</code> (nilai yang diisi saat image dibangun): dokumentasi Docker menyebut nilai keduanya tetap tersimpan di image akhir. Jangan juga menyalinnya dengan COPY. Buat berkas <code>.dockerignore</code> (daftar berkas yang tidak ikut dikirim sebagai build context, mirip <code>.gitignore</code>) berisi <code>.env</code> dan <code>.git</code>, supaya <code>COPY . .</code>, yang menyalin seluruh isi folder, tidak membawa rahasia.</p>
<p>Simpan rahasia di <code>.env</code> di luar image. Untuk lingkungan sungguhan, dokumentasi Docker mengingatkan bahwa kata sandi di variabel lingkungan bisa bocor tanpa sengaja, dan menyarankan fitur <code>secrets</code> di Compose, yang menaruh kata sandi di sebuah berkas dan hanya membukanya untuk container yang diberi izin. Image postgres mendukungnya lewat <code>POSTGRES_PASSWORD_FILE</code>. Kata sandi <code>latihan123</code> di bab ini hanya layak untuk database latihan tanpa data sungguhan.</p>`,
      ],
      cek: {
        q: "Dockerfile-mu berisi <code>COPY . .</code> dan di folder itu ada <code>.env</code> berisi kata sandi. <code>.env</code> sudah masuk <code>.gitignore</code>. Amankah mengirim image-nya ke Docker Hub?",
        opsi: [
          { t: "Tidak, <code>.env</code> ikut disalin kecuali ada di <code>.dockerignore</code>", benar: true, kenapa: "<code>.gitignore</code> hanya berlaku untuk Git. Docker punya daftar pengecualiannya sendiri." },
          { t: "Aman, karena Git sudah mengabaikan berkas itu", kenapa: "COPY menyalin dari folder di laptop, tanpa membaca <code>.gitignore</code>." },
          { t: "Aman, asalkan kata sandinya ditulis lewat <code>ENV</code> saja", kenapa: "Nilai <code>ENV</code> juga tersimpan di image akhir, jadi tetap bisa dibaca orang lain." },
        ],
      },
      latihan: ["tools-03-09", "tools-03-14"],
    },
    {
      title: "Satu huruf diubah, semua pustaka dipasang ulang",
      isi: [
        `<p>Versi lengkap skrip pemeriksa ongkirmu menyambung ke database, jadi ia butuh pustaka (kode buatan orang lain yang dipakai skripmu). Daftarnya ditulis di berkas <code>requirements.txt</code>. Setiap kali kamu membetulkan satu huruf di skrip lalu membangun ulang image, semua pustaka diunduh dan dipasang lagi. Kenapa?</p>
<p>Setiap instruksi Dockerfile menghasilkan satu lapisan, dan Docker menyimpan lapisan lama untuk dipakai lagi. Simpanan itu disebut <b>cache</b>. Aturannya: begitu satu lapisan berubah, lapisan itu <i>dan semua lapisan sesudahnya</i> dibuat ulang, walaupun hasilnya akan sama.</p>`,
        { judul: "Dua urutan untuk isi yang sama", banding: [
          { nama: "Boros", lang: "file", filename: "Dockerfile", code: "FROM python:3.14-slim\nWORKDIR /app\nCOPY . .\nRUN pip install -r requirements.txt\nCMD [\"python\", \"cek.py\"]", t: "<p><code>COPY . .</code> menyalin semua berkas sekaligus. Skrip berubah berarti lapisan itu berubah, sehingga <code>pip install</code> sesudahnya ikut diulang.</p>" },
          { nama: "Hemat", lang: "file", filename: "Dockerfile", code: "FROM python:3.14-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install -r requirements.txt\nCOPY . .\nCMD [\"python\", \"cek.py\"]", t: "<p>Daftar pustaka disalin lebih dulu. Selama <code>requirements.txt</code> tidak berubah, lapisan pemasangan diambil dari cache, dan hanya <code>COPY . .</code> ke bawah yang diulang.</p>" },
        ] },
        `<p><code>pip install -r requirements.txt</code> adalah perintah pemasang pustaka Python: <code>-r</code> berarti baca daftarnya dari berkas itu. Di bab ini kamu cukup membacanya.</p>
<p>Aturan singkatnya: tulis yang jarang berubah di atas, yang sering berubah di bawah. Kalau kamu curiga cache menyimpan sesuatu yang basi, <code>docker build --no-cache</code> membangun semua lapisan dari awal, dan <code>--pull</code> memeriksa versi terbaru image dasar.</p>
<aside class="jebak"><p><code>RUN apt-get update</code> di baris sendiri bisa tertahan di cache berbulan-bulan, sehingga pemasangan paket sistem di baris berikutnya memakai daftar paket lama. <code>apt-get</code> adalah pemasang paket di Linux Debian. Dokumentasi Docker menyuruh menggabungkannya: <code>RUN apt-get update &amp;&amp; apt-get install -y nama-paket</code>.</p></aside>`,
      ],
      cek: {
        q: "Di Dockerfile <b>Hemat</b>, kamu menambah satu pustaka ke <code>requirements.txt</code> lalu membangun ulang. Lapisan mana yang dibuat ulang?",
        opsi: [
          { t: "<code>COPY requirements.txt</code> dan semua instruksi sesudahnya", benar: true, kenapa: "Berkas itu berubah, dan semua lapisan di bawah lapisan yang berubah ikut diulang." },
          { t: "Hanya <code>RUN pip install</code>", kenapa: "<code>COPY . .</code> ada di bawahnya, jadi ikut dibuat ulang." },
          { t: "Tidak ada, karena <code>FROM</code> masih sama", kenapa: "Cache diperiksa per instruksi. Isi berkas yang disalin juga ikut diperiksa." },
        ],
      },
      latihan: ["tools-03-18"],
    },
    {
      title: "Image-nya gemuk: alat tukang ikut terkirim",
      isi: [
        `<p>Sebagian pustaka harus dirakit dulu saat dipasang, sehingga butuh alat perakit di dalam image. Alat itu hanya dipakai sekali, tetapi ikut terkirim selamanya. Ibarat mengantar lemari ke pelanggan beserta gergaji dan sisa kayunya.</p>
<p><b>Multi-stage build</b> (image bertahap) memakai beberapa <code>FROM</code> di satu Dockerfile. Setiap <code>FROM</code> memulai tahap baru. Tahap pertama bekerja dan boleh berantakan. Tahap terakhir hanya mengambil hasilnya dengan <code>COPY --from=nama-tahap</code>. Image yang jadi berisi tahap terakhir saja.</p>
<p>Di contoh ini pustaka dipasang ke <code>/venv</code>, folder tersendiri berisi Python dan pustaka milik satu proyek (disebut <b>virtual environment</b>). Satu folder itulah yang nanti dipindahkan.</p>`,
        { judul: "Sebelum dan sesudah", banding: [
          { nama: "Sebelum: satu tahap", lang: "file", filename: "Dockerfile", code: "FROM python:3.14\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install -r requirements.txt\nCOPY cek.py .\nCMD [\"python\", \"cek.py\"]", t: "<p>Image dasar <code>python:3.14</code> yang lengkap membawa alat perakit. Semuanya ikut ke image jadi, bersama sisa pemasangan.</p>" },
          { nama: "Sesudah: dua tahap", lang: "file", filename: "Dockerfile", code: "FROM python:3.14 AS rakit\nWORKDIR /app\nRUN python -m venv /venv\nCOPY requirements.txt .\nRUN /venv/bin/pip install -r requirements.txt\n\nFROM python:3.14-slim\nWORKDIR /app\nCOPY --from=rakit /venv /venv\nCOPY cek.py .\nCMD [\"/venv/bin/python\", \"cek.py\"]", t: "<p><code>AS rakit</code> memberi nama tahap pertama. Tahap kedua mulai dari image <code>slim</code> yang bersih, lalu hanya menyalin folder <code>/venv</code> dan skripnya.</p>" },
        ] },
        `<p>Kedua Dockerfile ini contoh baca: tidak dijalankan saat bab ditulis, jadi tidak ada angka ukuran yang ditampilkan. Di laptopmu, bandingkan sendiri dengan <code>docker image ls</code> setelah membangun masing-masing dengan tag berbeda.</p>
<h3>Berhenti di tahap tertentu</h3>
<p><code>docker build --target rakit -t cek-rakit .</code> membangun sampai tahap <code>rakit</code> saja. Ini berguna untuk memeriksa isi tahap itu saat pemasangan pustaka bermasalah.</p>
<aside class="jebak"><p>Yang tidak disalin dengan <code>COPY --from</code> tidak ada di image jadi. Kalau pustakamu butuh berkas sistem yang hanya dipasang di tahap <code>rakit</code>, skripnya gagal saat dijalankan walaupun build-nya sukses. Selalu jalankan image jadinya sekali sebelum dikirim.</p></aside>`,
      ],
      cek: {
        q: "Pada Dockerfile dua tahap, kamu lupa baris <code>COPY --from=rakit /venv /venv</code>. Apa akibatnya?",
        opsi: [
          { t: "Image jadi tidak punya pustaka, dan skripnya gagal saat dijalankan", benar: true, kenapa: "Tahap terakhir mulai dari image bersih. Isi tahap lain tidak ikut kecuali disalin." },
          { t: "Tidak apa-apa, karena pustaka sudah dipasang di tahap <code>rakit</code>", kenapa: "Tahap <code>rakit</code> tidak ikut menjadi bagian image jadi." },
          { t: "Image jadi membawa kedua tahap sehingga makin besar", kenapa: "Yang dikirim hanya tahap terakhir, apa pun yang kamu salin atau tidak." },
        ],
      },
      latihan: ["tools-03-19", "tools-03-20"],
    },
    {
      title: "Bagaimana cara memeriksa tanggal lain?",
      isi: [
        `<p>Skripmu memeriksa satu tanggal. Rekanmu ingin mengetik <code>docker run cek-ongkir 2024-09-21</code>, dengan tanggalnya di belakang. Kalau kamu hanya menulis <code>CMD ["python", "cek.py"]</code>, tanggal itu <i>menggantikan</i> seluruh CMD, dan Docker mencoba menjalankan program bernama <code>2024-09-21</code>.</p>
<p>Ada dua instruksi untuk "apa yang dijalankan saat container mulai":</p>
<ul><li><b>ENTRYPOINT</b>: programnya. Tetap dipakai walaupun kamu menambahkan sesuatu di belakang <code>docker run</code>.</li>
<li><b>CMD</b>: isian bawaan. Kalau ada ENTRYPOINT, CMD menjadi argumen bawaannya, dan diganti oleh apa pun yang kamu ketik sesudah nama image.</li></ul>`,
        { lang: "file", filename: "Dockerfile", code: "FROM python:3.14-slim\nWORKDIR /app\nCOPY cek.py .\nENTRYPOINT [\"python\", \"cek.py\"]\nCMD [\"2025-10-31\"]", note: "Contoh baca, belum dijalankan. Untuk image ini, lihat tabel di bawah." },
        `<div class="tw"><table class="t"><tr><th>Yang kamu ketik</th><th>Yang dijalankan di container</th></tr>
<tr><td><code>docker run cek-ongkir</code></td><td><code>python cek.py 2025-10-31</code></td></tr>
<tr><td><code>docker run cek-ongkir 2024-09-21</code></td><td><code>python cek.py 2024-09-21</code></td></tr>
<tr><td><code>docker run --entrypoint python cek-ongkir --version</code></td><td><code>python --version</code></td></tr></table></div>
<p><code>--entrypoint</code> mengganti ENTRYPOINT. Ia ditulis sebelum nama image, sedangkan argumennya sesudah nama image.</p>
<h3>Daftar atau kalimat?</h3>
<p>Keduanya bisa ditulis dalam dua bentuk. <b>Exec form</b> berupa daftar, <code>["python", "cek.py"]</code>, menjalankan program langsung. <b>Shell form</b> berupa kalimat, <code>python cek.py</code>, menjalankannya lewat <code>/bin/sh -c</code>.</p>
<p>Shell form punya dua akibat. Program tidak menerima sinyal berhenti dengan benar, sehingga <code>docker stop</code> harus memaksanya. Dan ENTRYPOINT berbentuk shell mengabaikan CMD serta argumen dari <code>docker run</code>, jadi tanggalmu tidak pernah sampai. Sebaliknya, exec form tidak memakai shell, jadi <code>$HOME</code> di dalamnya tidak diganti dengan nilainya.</p>
<p>Kapan memakai yang mana: CMD saja untuk image yang perintahnya sering diganti orang. ENTRYPOINT ditambah CMD untuk image yang gunanya satu, dengan argumen yang berubah-ubah, seperti pemeriksa ongkir ini.</p>`,
      ],
      cek: {
        q: "Image berisi <code>ENTRYPOINT [\"python\", \"cek.py\"]</code> dan <code>CMD [\"2025-10-31\"]</code>. Apa yang dijalankan <code>docker run cek-ongkir 2024-09-21</code>?",
        opsi: [
          { t: "<code>python cek.py 2024-09-21</code>", benar: true, kenapa: "Argumen dari <code>docker run</code> menggantikan CMD, lalu ditempel di belakang ENTRYPOINT." },
          { t: "<code>python cek.py 2025-10-31 2024-09-21</code>", kenapa: "CMD tidak ditambah, melainkan diganti." },
          { t: "Hanya <code>2024-09-21</code> sebagai program", kenapa: "Itu yang terjadi kalau image hanya punya CMD tanpa ENTRYPOINT." },
        ],
      },
      latihan: ["tools-03-21", "tools-03-22"],
    },
    {
      title: "Skripmu berjalan sebagai raja di dalam container",
      isi: [
        `<p>Tim keamanan meninjau image-mu dan menulis satu baris:</p>
<blockquote class="tiket" lang="en"><b>Security review</b><p>The container runs as root. Please switch to a non-root user.</p></blockquote>
<p><b>Root</b> adalah pengguna Linux yang boleh melakukan apa saja. Kalau Dockerfile dan <code>docker run</code> tidak menyebut pengguna, program di dalam container berjalan sebagai root (bawaan Docker). <i>Non-root</i> berarti bukan root. Alasannya sederhana: kalau skripmu punya celah dan diambil alih orang, ia sebaiknya hanya bisa menyentuh yang memang perlu.</p>
<p>Perbaikannya dua baris: buat pengguna biasa, lalu pindah ke pengguna itu dengan <code>USER</code>.</p>`,
        { lang: "file", filename: "Dockerfile", code: "FROM python:3.14-slim\nRUN groupadd -r petugas && useradd --no-log-init -r -g petugas petugas\nWORKDIR /app\nCOPY cek.py .\nUSER petugas\nENTRYPOINT [\"python\", \"cek.py\"]", note: "Contoh baca, belum dijalankan. <code>groupadd</code> membuat kelompok pengguna dan <code>useradd</code> membuat penggunanya; <code>-r</code> berarti akun sistem, yang tidak dipakai orang untuk masuk. Pola dua perintah ini diambil dari dokumentasi Docker." },
        `<p><code>USER</code> berlaku untuk instruksi sesudahnya dan untuk program saat container jalan. Karena itu letaknya sesudah semua pekerjaan yang butuh hak penuh, misalnya memasang paket.</p>
<p>Cara memeriksanya, di laptopmu nanti: <code>docker run --rm --entrypoint whoami cek-ongkir</code> mencetak nama pengguna yang dipakai. <code>whoami</code> adalah perintah Linux yang menyebut siapa kamu.</p>
<p>Untuk image buatan orang lain, <code>docker run --user 1000:1000 …</code> memilih pengguna dan kelompok lewat nomor, tanpa mengubah Dockerfile. Tidak semua image bisa berjalan begitu, jadi coba dulu.</p>
<aside class="jebak"><p>Setelah <code>USER</code>, skrip yang menulis berkas ke folder milik root gagal dengan pesan <code>Permission denied</code>. Jangan kembali memakai root. Buatkan folder khusus sebelum baris <code>USER</code>, misalnya <code>RUN mkdir /app/hasil && chown petugas:petugas /app/hasil</code>, lalu tulis berkasnya ke sana. <code>COPY --chown=…</code> tidak cukup, karena ia hanya mengganti pemilik berkas yang disalin, bukan folder <code>/app</code>.</p></aside>`,
      ],
      cek: {
        q: "Di mana baris <code>USER petugas</code> sebaiknya ditaruh kalau Dockerfile-mu juga memasang paket sistem dengan <code>apt-get install</code>?",
        opsi: [
          { t: "Sesudah pemasangan paket, sebelum ENTRYPOINT", benar: true, kenapa: "Pemasangan butuh hak penuh, sedangkan program yang berjalan tidak." },
          { t: "Tepat sesudah <code>FROM</code>, sebelum semuanya", kenapa: "<code>apt-get install</code> akan gagal karena pengguna biasa tidak boleh memasang paket sistem." },
          { t: "Tidak perlu, karena container sudah terisolasi", kenapa: "Isolasi mengurangi risiko, tetapi proses di dalamnya tetap root dan bisa mengubah apa pun di container itu." },
        ],
      },
      latihan: ["tools-03-23"],
    },
    {
      title: "Berkas CSV-nya ada di laptop, skripnya di container",
      isi: [
        `<p>Tim keuangan mengirim berkas CSV (tabel dalam bentuk teks, kolomnya dipisah koma) ke folder <code>data</code> di laptopmu setiap pagi. Menyalinnya ke image berarti membangun ulang setiap hari. Yang kamu mau: container melihat langsung folder di laptop.</p>
<p>Itu namanya <b>bind mount</b>: satu folder di komputermu dipasang ke satu folder di dalam container. Bedanya dengan volume ada pada siapa yang memegang tempatnya.</p>
<div class="tw"><table class="t"><tr><th></th><th>Volume</th><th>Bind mount</th></tr>
<tr><td>Letaknya</td><td>diurus Docker</td><td>folder yang kamu tunjuk</td></tr>
<tr><td>Bentuk</td><td><code>-v nama:/folder</code></td><td><code>-v C:\\proyek\\data:/data</code></td></tr>
<tr><td>Cocok untuk</td><td>isi database</td><td>berkas masukan dan kode yang sedang diedit</td></tr></table></div>`,
        { lang: "shell", code: "docker run --rm -v ${PWD}\\data:/data:ro cek-ongkir\ndocker run --rm --mount \"type=bind,src=$PWD\\data,dst=/data,readonly\" cek-ongkir", note: "Contoh baca, belum dijalankan. <code>${PWD}</code> di PowerShell berarti folder tempat kamu berada. Akhiran <code>:ro</code> atau <code>readonly</code> (hanya baca) melarang container mengubah berkasmu." },
        `<p>Dua baris itu sama artinya. Dokumentasi Docker lebih menyarankan <code>--mount</code> karena tertulis jelas. Ada satu beda penting: kalau folder di laptop tidak ada, <code>-v</code> diam-diam membuat folder kosong, sedangkan <code>--mount</code> menolak dengan error <code>bind source path does not exist</code>. Salah ketik nama folder lebih cepat ketahuan dengan <code>--mount</code>.</p>
<p>Bind mount bisa menulis ke komputermu. Tanpa <code>:ro</code>, skrip yang salah bisa menghapus berkas asli. Ia juga menutupi isi folder tujuan di container: kalau kamu memasangnya di <code>/app</code>, berkas <code>/app</code> dari image tidak terlihat selama container itu hidup.</p>`,
      ],
      cek: {
        q: "Kamu memasang folder data dengan <code>-v</code> tetapi salah mengetik nama foldernya di laptop. Apa yang kemungkinan terlihat?",
        opsi: [
          { t: "Container jalan, tetapi <code>/data</code> kosong", benar: true, kenapa: "<code>-v</code> membuat folder yang belum ada, lalu memasang folder kosong itu." },
          { t: "Docker menolak dengan pesan folder tidak ada", kenapa: "Itu perilaku <code>--mount</code>, bukan <code>-v</code>." },
          { t: "Docker mencari nama folder yang paling mirip", kenapa: "Docker memakai path persis seperti yang kamu ketik." },
        ],
      },
      latihan: ["tools-03-24"],
    },
    {
      title: "Disk penuh. Apa yang aman dibuang?",
      isi: [
        `<p>Sebulan membangun image, Windows mulai mengeluh ruang disk. Kamu sudah mengenal <code>docker system df</code> dari <a href="#tools-03/7">halaman tentang volume</a>. Sekarang perintah bersih-bersihnya. <b>Prune</b> artinya memangkas: membuang semua yang tidak terpakai dari satu jenis, sekaligus.</p>
<div class="tw"><table class="t"><tr><th>Perintah</th><th>Yang ikut terhapus</th></tr>
<tr><td><code>docker container prune</code></td><td>Semua container yang sudah berhenti.</td></tr>
<tr><td><code>docker image prune</code></td><td>Image tanpa nama yang tidak dipakai container (disebut <i>dangling</i>, biasanya sisa build lama).</td></tr>
<tr><td><code>docker image prune -a</code></td><td>Semua image yang tidak dipakai container mana pun, termasuk yang bernama.</td></tr>
<tr><td><code>docker buildx prune</code></td><td>Cache proses build.</td></tr>
<tr><td><code>docker volume prune</code></td><td>Volume tanpa nama yang tidak dipakai.</td></tr>
<tr><td><code>docker volume prune -a</code></td><td>Juga volume <b>bernama</b> yang tidak dipakai, termasuk isi database.</td></tr>
<tr><td><code>docker system prune</code></td><td>Container berhenti, jaringan tak dipakai, image tanpa nama, dan cache build. Volume tidak.</td></tr>
<tr><td><code>docker system prune -a</code></td><td>Seperti di atas, ditambah semua image yang tidak dipakai container.</td></tr>
<tr><td><code>docker system prune --volumes</code></td><td>Seperti <code>system prune</code>, ditambah volume tanpa nama yang tidak dipakai.</td></tr></table></div>
<p>Semuanya bertanya dulu lewat baris <code>WARNING! This will remove …</code> (artinya: ini akan dihapus). Jawab <code>y</code> hanya setelah membaca daftarnya. Opsi <code>-f</code> melewati pertanyaan itu, jadi jangan dipakai saat mengetik sendiri.</p>`,
        { lang: "shell", code: "docker system df\ndocker container prune\ndocker image prune -a --filter \"until=24h\"", note: "Contoh baca, belum dijalankan. <code>--filter \"until=24h\"</code> membatasi penghapusan pada yang dibuat lebih dari 24 jam lalu." },
        `<aside class="jebak"><p>Container database yang sedang kamu matikan juga "container berhenti". <code>container prune</code> menghapusnya, lalu volumenya menjadi volume tak terpakai, dan <code>volume prune -a</code> menghapus datanya. Setiap langkah terasa aman, gabungannya tidak.</p></aside>`,
      ],
      cek: {
        q: "Database latihanmu sedang dimatikan dan datanya di volume <code>latihan-pgdata</code>. Perintah mana yang membebaskan ruang tanpa menyentuh data itu?",
        opsi: [
          { t: "<code>docker system prune</code>", benar: true, kenapa: "Volume tidak ikut terhapus. Container yang berhenti terhapus, tetapi bisa dibuat lagi dengan volume yang sama." },
          { t: "<code>docker volume prune -a</code>", kenapa: "Volume bernama yang sedang tidak dipakai ikut dihapus, termasuk isi database." },
          { t: "<code>docker compose down -v</code>", kenapa: "Itu menghapus volume bernama proyek Compose beserta datanya." },
        ],
      },
      latihan: ["tools-03-25", "tools-03-26"],
    },
  ],
  perintah: [
    { kelompok: "Memeriksa laptop", bentuk: "wsl --version", arti: "Versi WSL. Docker Desktop butuh 2.1.5 atau lebih baru.", lain: true },
    { bentuk: "wsl --install\nwsl --update", arti: "Memasang atau memperbarui WSL, di PowerShell sebagai administrator.", lain: true },
    { bentuk: "docker --version\ndocker compose version", arti: "Memastikan Docker dan Compose terpasang.", lain: true },
    { kelompok: "Menjalankan container", bentuk: "docker run [pilihan] image:tag [perintah]", arti: "Membuat container baru lalu menjalankannya. Pilihan ditulis sebelum nama image.", lain: true },
    { bentuk: "docker run -d --name nama -e NAMA=nilai -p laptop:container -v volume:/folder image:tag", arti: "-d di latar belakang, -e variabel, -p port (kiri milik laptop), -v volume.", lain: true },
    { bentuk: "docker run --rm -it image:tag", arti: "--rm menghapus container begitu berhenti, -it membuka sesi interaktif.", lain: true },
    { bentuk: "docker run --user nomor:nomor image:tag\ndocker run --entrypoint program image:tag argumen", arti: "Mengganti pengguna atau program utama untuk satu kali jalan.", lain: true },
    { bentuk: "docker run --restart unless-stopped image:tag", arti: "Menyalakan lagi container yang berhenti sendiri.", lain: true },
    { kelompok: "Mengelola container", bentuk: "docker ps\ndocker ps -a", arti: "Yang berjalan; -a termasuk yang berhenti.", lain: true },
    { bentuk: "docker logs --tail 20 -f nama", arti: "Keluaran program di container. Baca ini dulu kalau gagal menyala.", lain: true },
    { bentuk: "docker exec -it nama perintah", arti: "Menjalankan perintah di container yang sedang berjalan, misalnya psql.", lain: true },
    { bentuk: "docker stop nama\ndocker rm nama\ndocker rm -f nama", arti: "Menghentikan, menghapus, atau keduanya sekaligus.", lain: true },
    { kelompok: "Volume dan folder", bentuk: "docker volume ls\ndocker volume rm nama", arti: "Menghapus volume berarti menghapus datanya.", lain: true },
    { bentuk: "docker run -v C:\\folder:/data:ro image:tag\ndocker run --mount type=bind,src=C:\\folder,dst=/data,readonly image:tag", arti: "Bind mount. -v membuat folder yang belum ada; --mount menolaknya.", lain: true },
    { kelompok: "Membuat image", bentuk: "FROM image:tag AS nama-tahap\nWORKDIR /app\nCOPY sumber tujuan\nCOPY --from=nama-tahap sumber tujuan\nRUN perintah\nUSER nama\nENTRYPOINT [\"program\"]\nCMD [\"argumen\"]", arti: "Instruksi Dockerfile. Tulis yang jarang berubah di atas supaya cache terpakai.", lain: true },
    { bentuk: "docker build -t nama:tag .", arti: "Membangun image; titik berarti folder ini yang dikirim.", lain: true },
    { bentuk: "docker build --target tahap -t nama .\ndocker build --no-cache --pull -t nama .", arti: "Berhenti di satu tahap, atau membangun ulang tanpa cache.", lain: true },
    { kelompok: "Docker Compose", bentuk: "docker compose up -d\ndocker compose ps\ndocker compose logs layanan\ndocker compose exec layanan perintah", arti: "Menyalakan dan memeriksa semua layanan proyek.", lain: true },
    { bentuk: "docker compose down\ndocker compose down -v", arti: "Membuang container; -v juga menghapus volume beserta datanya.", lain: true },
    { bentuk: "healthcheck: { test, interval, timeout, retries, start_period }\ndepends_on:\n  db:\n    condition: service_healthy", arti: "Menunggu database siap, bukan sekadar berjalan.", lain: true },
    { kelompok: "Membersihkan", bentuk: "docker system df", arti: "Ruang yang terpakai, tanpa menghapus apa pun.", lain: true },
    { bentuk: "docker container prune\ndocker image prune -a\ndocker volume prune -a\ndocker buildx prune", arti: "Membuang per jenis. volume prune -a ikut menghapus volume bernama.", lain: true },
    { bentuk: "docker system prune -a --volumes", arti: "Membuang sekaligus. --volumes hanya volume tanpa nama.", lain: true },
  ],
  tsql: [],
  summary: [
    "Image adalah cetakan yang tidak berubah; container adalah image yang sedang berjalan; registry (Docker Hub) tempat image disimpan dan dibagikan.",
    "Untuk database, tulis tag yang pasti, misalnya <code>postgres:18.7</code>. Tanpa tag, Docker memakai <code>latest</code>, yang untuk postgres sekarang menunjuk ke versi 19.",
    "Di Windows 11, Docker Desktop memakai WSL 2 (minimal versi 2.1.5) untuk menjalankan container Linux.",
    "Tanpa Docker di laptop, pakai GitHub Codespaces: komputer Linux di browser dengan jatah bulanan gratis. Klik Stop codespace sesudah selesai, karena menutup tab tidak mematikannya.",
    "<code>docker run -d --name … -p laptop:container -e NAMA=nilai -v volume:/folder image:tag</code>; kelola dengan <code>ps</code>, <code>logs</code>, <code>stop</code>, <code>rm</code>.",
    "Data di lapisan tulis container hilang saat container dihapus. Simpan data database di volume bernama; untuk postgres 18 ke atas, pasang di <code>/var/lib/postgresql</code>.",
    "Dockerfile (FROM, WORKDIR, COPY, RUN, CMD) membangun image sendiri dengan <code>docker build -t nama:tag .</code>.",
    "<code>compose.yaml</code> menjalankan beberapa layanan dengan <code>docker compose up -d</code>; layanan saling memanggil dengan nama layanan; <code>down</code> menyimpan volume, <code>down -v</code> menghapusnya.",
    "Rahasia tidak boleh ada di image (termasuk ENV dan ARG). Simpan di <code>.env</code> yang masuk <code>.gitignore</code> dan <code>.dockerignore</code>.",
    "<code>depends_on</code> polos hanya menunggu container berjalan. Untuk menunggu database siap: healthcheck ditambah <code>condition: service_healthy</code>.",
    "Salin daftar pustaka sebelum kode supaya cache terpakai; pakai multi-stage supaya alat perakit tidak ikut terkirim.",
    "ENTRYPOINT adalah programnya, CMD argumen bawaannya; tulis keduanya sebagai daftar.",
    "Jalankan program sebagai pengguna biasa dengan <code>USER</code>, bukan root.",
    "<code>docker system prune</code> tidak menghapus volume; <code>volume prune -a</code> dan <code>compose down -v</code> menghapusnya.",
  ],
  drills,
};
