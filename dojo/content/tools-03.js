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
  minutes: 75,
  goals: [
    "Menjelaskan masalah \"jalan di laptopku saja\" dan bagaimana container menyelesaikannya.",
    "Membedakan image, container, registry, dan tag.",
    "Memasang Docker Desktop di Windows 11 dengan WSL 2 dan memeriksa hasilnya, atau memakai Docker lewat browser di GitHub Codespaces.",
    "Menjalankan dan mengelola container dengan <code>docker run</code>, <code>ps</code>, <code>logs</code>, <code>stop</code>, dan <code>rm</code>.",
    "Menyimpan data PostgreSQL di volume dan menyambung dengan <code>psql</code> di dalam container.",
    "Membuat image sendiri dengan Dockerfile, lalu menjalankan PostgreSQL + pgAdmin dengan Docker Compose.",
    "Menjaga rahasia tetap di luar image dan membersihkan container, image, serta volume yang tidak dipakai.",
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
    { term: "docker compose", def: "Alat yang membaca berkas <code>compose.yaml</code> berisi beberapa layanan, lalu menjalankan semuanya dengan satu perintah." },
    { term: "codespace", def: "Komputer Linux milik GitHub yang dipakai lewat browser dan dibuat dari sebuah repo. Docker dan Python sudah ada di dalamnya. Layanannya bernama GitHub Codespaces." },
    { term: "wsl 2", def: "<i>Windows Subsystem for Linux</i> versi 2: fitur Windows untuk menjalankan Linux. Docker Desktop memakainya untuk menjalankan container Linux di Windows." },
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
<aside class="tips"><p>Belum memasang Docker? Bab ini bisa dibaca dan cek pemahamannya dijawab tanpa memasang apa pun. Hanya soal "tempel keluaran" yang membutuhkannya.</p></aside>`,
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
<tr><td><code>Hyper-V Requirements</code></td><td>Tertulis <code>A hypervisor has been detected</code>, atau semua barisnya <code>Yes</code>. Artinya laptop ini bisa menjalankan sistem operasi lain di dalam Windows, yang disebut <i>virtualisasi</i>.</td></tr>
<tr><td><code>WSL version</code></td><td>2.1.5 atau lebih baru</td></tr>
<tr><td><code>Status</code> dan <code>StartType</code></td><td><code>Running</code> dan <code>Automatic</code>. Ini layanan Windows bernama Server, yang dibutuhkan Docker Desktop.</td></tr></table></div>
<p>Kalau ada yang belum cocok:</p>
<ul><li><code>wsl</code> menjawab <code>not installed</code>: klik Start, ketik PowerShell, klik kanan, lalu pilih <b>Run as administrator</b>. Di jendela itu jalankan <code>wsl --install</code>, lalu mulai ulang Windows.</li>
<li>Versi WSL-nya lebih lama, atau nomornya tidak muncul: jalankan <code>wsl --update</code>, juga sebagai administrator.</li>
<li>Ada <code>No</code> di <code>Hyper-V Requirements</code>: periksa apakah virtualisasi sudah dinyalakan di BIOS/UEFI, pengaturan dasar komputer sebelum Windows menyala. Letak menunya berbeda di setiap merek laptop.</li></ul>
<p>Daftar resminya menyebut Windows edisi Enterprise, Pro, atau Education. Edisi Home hanya bisa menjalankan container Linux. Itu cukup, karena semua container di kursus ini memakai Linux.</p>
<h3>Pasang, lalu uji</h3>
<p>Unduh <code>Docker Desktop Installer.exe</code> dari docs.docker.com, lalu jalankan. Di halaman pemasangan bernama <b>Configuration</b>, pilih WSL 2 (sebelum versi 4.97, tulisannya <i>Use WSL 2 instead of Hyper-V</i>). Mulai ulang Windows kalau diminta, buka Docker Desktop dari menu Start, dan setujui perjanjian langganannya.</p>
<aside class="kerja"><p>Docker Desktop gratis untuk pemakaian pribadi, pendidikan, proyek <i>open source</i> nonkomersial, dan usaha kecil (kurang dari 250 karyawan dan pendapatan tahunan kurang dari 10 juta dolar AS). Perusahaan yang lebih besar wajib berlangganan, jadi tanyakan ke tim IT sebelum memasangnya di laptop kantor.</p></aside>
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
<aside class="jebak"><p>Menjalankan <code>docker run --name latihan-pg …</code> dua kali ditolak pada kali kedua, karena nama itu masih dipakai container pertama walaupun sudah berhenti. Hapus yang lama dengan <code>docker rm</code>, atau pakai nama lain.</p></aside>`,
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
  ],
  drills,
};
