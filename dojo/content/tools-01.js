// Bab 1 Alat kerja: terminal, PowerShell di Windows 11, padanan bash di Linux, dan WSL.
// Fakta tentang PowerShell, bash, coreutils, grep, dan WSL dicek lewat Context7
// (/microsoftdocs/powershell-docs, /websites/gnu_software_bash_manual_html_node,
//  /websites/gnu_software_coreutils_manual_html_node, /websites/gnu_software_grep_manual_html_node, /microsoftdocs/wsl).
// Keluaran contoh berasal dari Windows PowerShell 5.1 sungguhan, dijalankan di folder contoh C:\Users\Public.
import { drills } from "./soal/tools-01.js";

export default {
  id: "tools-01",
  part: "tools",
  title: "Terminal, PowerShell, dan Linux dasar",
  topik: "PowerShell, path, pipa, PATH, kode keluar, bash, WSL",
  lead: "Hari pertama dengan laptop kerja, kamu menerima panduan tim yang isinya perintah untuk diketik di layar hitam. Di bab ini kamu mengikutinya: membuat folder berisi berkas pesanan, mencari isinya, lalu membereskannya tanpa salah hapus.",
  minutes: 115,
  goals: [
    "Membuka PowerShell di Windows 11 dan mengenali versinya.",
    "Berpindah folder dengan path absolut dan path relatif.",
    "Membuat, menyalin, memindah, dan menghapus berkas dan folder dengan aman.",
    "Membaca dan mencari isi berkas, lalu menyambung perintah dengan pipa <code>|</code>.",
    "Menyimpan keluaran perintah ke berkas, membaca variabel lingkungan dan PATH, dan memeriksa kode keluar program.",
    "Mencari tahu cara memakai perintah asing dengan <code>Get-Help</code> dan <code>Get-Command</code>.",
    "Membaca CSV sebagai tabel, lalu menyaring, mengelompokkan, dan mengurutkannya.",
    "Menjalankan skrip <code>.ps1</code> dan memahami penolakan execution policy.",
    "Mengambil data dari URL dengan <code>Invoke-WebRequest</code> atau <code>curl.exe</code> dan mengenali kegagalannya.",
    "Menerjemahkan perintah PowerShell ke bash di Linux, dan memeriksa WSL di laptopmu.",
  ],
  terms: [
    { term: "terminal", def: "Jendela tempat kamu mengetik perintah dan membaca hasilnya dalam bentuk teks." },
    { term: "path", def: "Alamat sebuah berkas atau folder, misalnya <code>C:\\Users\\budi\\latihan-dojo\\pesanan.csv</code>." },
    { term: "shell", def: "Program di dalam terminal yang membaca perintahmu, menjalankannya, lalu menampilkan hasilnya. Contohnya PowerShell di Windows dan bash di Linux." },
    { term: "direktori kerja", def: "Folder tempat shell sedang berada. Path relatif dihitung dari folder ini. Disebut juga lokasi saat ini." },
    { term: "path absolut", def: "Path lengkap dari akar drive, misalnya <code>C:\\Users\\budi\\latihan-dojo</code>. Artinya selalu sama di folder mana pun kamu berada." },
    { term: "path relatif", def: "Path yang dihitung dari direktori kerja, misalnya <code>.\\data\\pesanan.csv</code> atau <code>..\\arsip</code>." },
    { term: "cmdlet", def: "Perintah bawaan PowerShell. Namanya berpola Kata-kerja-Kata-benda, misalnya <code>Get-ChildItem</code>." },
    { term: "parameter", def: "Bagian perintah yang diawali tanda minus untuk mengatur cara kerjanya, misalnya <code>-Path</code> atau <code>-Recurse</code>. Di bash biasa disebut opsi atau <i>flag</i>." },
    { term: "argumen", def: "Nilai yang kamu berikan kepada perintah atau parameter, misalnya nama berkas <code>pesanan.csv</code>." },
    { term: "alias", def: "Nama pendek untuk sebuah perintah. Di PowerShell, <code>cd</code> adalah alias dari <code>Set-Location</code>." },
    { term: "pipa", def: "Tanda <code>|</code> yang mengirim hasil satu perintah menjadi masukan perintah berikutnya. Disebut juga <i>pipeline</i>." },
    { term: "variabel lingkungan", def: "Pasangan nama dan nilai teks yang disimpan sistem operasi dan diwariskan ke program yang dijalankan, misalnya <code>PATH</code>. Disebut juga <i>environment variable</i>." },
    { term: "kode keluar", def: "Angka yang dikembalikan program saat selesai. 0 berarti berhasil, angka lain berarti gagal. Disebut juga <i>exit code</i>." },
    { term: "bash", def: "Shell bawaan sistem operasi GNU, yang berjalan di hampir semua versi Unix dan dipakai di Linux. Perintahnya berbeda dengan PowerShell, tetapi konsepnya sama." },
    { term: "wsl", def: "Windows Subsystem for Linux: fitur Windows untuk menjalankan Linux langsung di laptop Windows." },
    { term: "switch", def: "Parameter tanpa nilai yang bekerja seperti sakelar: ditulis berarti aktif, misalnya <code>-Recurse</code>." },
    { term: "execution policy", def: "Aturan PowerShell tentang skrip mana yang boleh dijalankan di komputer itu." },
    { term: "url", def: "Alamat sesuatu di web, misalnya <code>https://example.com</code>." },
    { term: "kode status", def: "Angka yang dikirim server web tentang hasil sebuah permintaan: 200 berhasil, 404 tidak ditemukan. Disebut juga <i>status code</i>." },
  ],
  introduces: [],
  sections: [
    {
      title: "Hari pertama: apa yang harus kuketik di layar hitam?",
      isi: [
        `<p>Data engineer senior mengirim panduan untuk anggota baru. Baris pertamanya: "Buka PowerShell, cek versinya." Kalau layar berisi teks saja membuatmu waswas, tenang. Perintah pertama ini hanya membaca, jadi tidak bisa merusak apa pun.</p>
<p>Tekan tombol Start, ketik <code>PowerShell</code>, lalu pilih Windows PowerShell. Jendela yang terbuka disebut <b>terminal</b>: tempat mengetik perintah dan membaca jawabannya sebagai teks. Program di dalamnya yang membaca dan menjalankan ketikanmu disebut <b>shell</b>. Di Windows, shell yang dipakai di kursus ini adalah PowerShell.</p>
<p>Baris yang diawali <code>PS C:\\Users\\...&gt;</code> disebut <i>prompt</i>, tanda bahwa shell menunggu perintah. Ketik ini, lalu tekan Enter:</p>`,
        { lang: "shell", code: "$PSVersionTable.PSVersion",
          keluaran: `Major  Minor  Build  Revision
-----  -----  -----  --------
5      1      26100  10248`,
          note: "Angka yang penting ada di kolom <code>Major</code> dan <code>Minor</code>: 5 dan 1, artinya Windows PowerShell 5.1, yang sudah ada di Windows 11. <b>PowerShell 7</b> adalah produk terpisah yang harus dipasang sendiri (<code>Major</code> 7, dijalankan dengan <code>pwsh.exe</code>, sedangkan yang lama <code>powershell.exe</code>). Keduanya bisa terpasang bersama, dan semua perintah di bab ini jalan di keduanya. <code>$PSVersionTable</code> adalah variabel (nama yang menyimpan nilai) bawaan berisi informasi versi." },
        `<p>Baris kedua panduan menanyakan hal yang juga aman: kamu sedang berada di folder mana?</p>`,
        { lang: "shell", code: "Get-Location",
          keluaran: `Path
----
C:\\Users\\Public`,
          note: "Contoh ini direkam di folder <code>C:\\Users\\Public</code>. Di laptopmu biasanya tertulis <code>C:\\Users\\</code> diikuti nama penggunamu." },
        `<p>Perintah bawaan PowerShell seperti ini disebut <b>cmdlet</b>, dan namanya berpola kata kerja, tanda minus, kata benda: <code>Get-Location</code> berarti "ambil lokasi". Huruf besar dan kecil tidak dibedakan. Banyak cmdlet juga punya nama pendek yang disebut <b>alias</b>, misalnya <code>pwd</code> untuk <code>Get-Location</code>.</p>
<p>Kenapa tim data repot-repot memakai layar teks? Server tempat data diproses biasanya tidak punya layar untuk diklik, dan perintah yang ditulis bisa disimpan lalu dijalankan lagi besok, bahkan otomatis. Banyak alat kerja data engineer juga hanya dijalankan, atau paling lengkap dijalankan, dari terminal.</p>
<aside class="tips"><p>Tombol Tab melengkapi nama perintah dan folder. <code>Get-Help Get-Location</code> menjelaskan sebuah perintah, dan <code>Get-Command -Name Get-Child*</code> mencari perintah yang namanya diawali <code>Get-Child</code> (tanda <code>*</code> berarti "teks apa saja").</p></aside>`,
      ],
      cek: {
        q: "Panduan menulis <code>get-location</code> dengan huruf kecil semua, sedangkan kamu biasa melihat <code>Get-Location</code>. Apa yang terjadi kalau kamu mengetik versi huruf kecil?",
        opsi: [
          { t: "Hasilnya sama", benar: true, kenapa: "PowerShell tidak membedakan huruf besar dan kecil pada nama perintah, jadi keduanya menampilkan folder yang sama." },
          { t: "Muncul error perintah tidak dikenali", kenapa: "Error itu muncul kalau namanya salah eja, bukan karena besar kecilnya huruf." },
          { t: "Menampilkan folder lain", kenapa: "Ejaan huruf tidak mengubah apa yang dikerjakan perintah. Folder yang tampil tetap folder tempatmu berada." },
        ],
      },
      latihan: ["tools-01-02", "tools-01-03"],
    },
    {
      title: "Berkas yang sama, mengapa tiba-tiba tidak ketemu?",
      isi: [
        `<p>Folder yang tadi kamu lihat disebut <b>direktori kerja</b>: folder tempat shell sedang "berdiri". Ini penting karena perintah mencari berkas mulai dari sana. Rekanmu mengetik nama berkas yang benar, tetapi dari folder yang salah, dan PowerShell menjawab berkasnya tidak ada.</p>
<p>Alamat berkas atau folder disebut <b>path</b>, dan ada dua cara menulisnya:</p>
<div class="tw"><table class="t"><tr><th></th><th>Cara menulis</th><th>Contoh</th></tr>
<tr><td><b>Path absolut</b></td><td>Lengkap dari huruf drive (C:, D:, dan seterusnya). Artinya sama di mana pun kamu berdiri</td><td><code>C:\\Windows\\System32</code></td></tr>
<tr><td><b>Path relatif</b></td><td>Dihitung dari direktori kerja</td><td><code>.\\System32</code></td></tr></table></div>
<p>Di path relatif, <code>.</code> berarti folder ini dan <code>..</code> berarti folder di atasnya (induknya). Kalau kamu berdiri di <code>C:\\Windows</code>, maka <code>..\\Program Files</code> menunjuk <code>C:\\Program Files</code>.</p>
<p>Untuk berpindah, pakai <code>Set-Location</code> (alias <code>cd</code>). Mulai dari <code>C:\\Users\\Public</code>, naik satu tingkat:</p>`,
        { lang: "shell", code: "Set-Location ..\nGet-Location",
          keluaran: `Path
----
C:\\Users`,
          note: "Baris pertama tidak mencetak apa pun. <code>Get-Location</code> sesudahnya menunjukkan kamu sudah naik ke <code>C:\\Users</code>." },
        `<p>Pada <code>Set-Location ..</code>, tanda <code>..</code> adalah <b>argumen</b>: nilai yang kamu berikan kepada perintah. Kamu juga bisa menyebut namanya dengan <code>Set-Location -Path ..</code>. Kata berawalan minus seperti <code>-Path</code> disebut <b>parameter</b>.</p>
<p>Dua hal yang sering menjebak:</p>
<ul><li>Path yang mengandung spasi harus diapit tanda kutip: <code>cd "C:\\Program Files"</code>. Tanpa kutip, <code>Files</code> dibaca sebagai argumen terpisah.</li>
<li>Tanda <code>~</code> atau variabel <code>$HOME</code> berarti folder penggunamu. <code>Set-Location ~</code> membawamu pulang dari mana pun.</li></ul>
<p>PowerShell menerima <code>\\</code> maupun <code>/</code> sebagai pemisah folder, tetapi program Windows lain belum tentu, jadi pakai <code>\\</code>.</p>
<aside class="jebak"><p>Skrip (berkas berisi deretan perintah) yang dijalankan otomatis bisa saja dimulai dari folder yang berbeda dari folder tempat kamu mengujinya. Path relatif di dalamnya lalu menunjuk tempat lain.</p></aside>`,
      ],
      cek: {
        q: "Kamu berdiri di <code>C:\\Users\\budi\\proyek</code> dan menjalankan <code>Set-Location ..\\arsip</code>. Folder mana yang dituju?",
        opsi: [
          { t: "<code>C:\\Users\\budi\\proyek\\arsip</code>", kenapa: "Itu hasil <code>.\\arsip</code>, yang mencari di dalam folder tempatmu berada." },
          { t: "<code>C:\\Users\\budi\\arsip</code>", benar: true, kenapa: "Dua titik naik ke <code>C:\\Users\\budi</code>, lalu masuk ke arsip." },
          { t: "<code>C:\\arsip</code>", kenapa: "Dua titik hanya naik satu tingkat, bukan sampai ke akar drive." },
        ],
      },
      latihan: ["tools-01-01", "tools-01-15"],
    },
    {
      title: "Perintah asing di panduan: dari mana aku tahu cara pakainya?",
      isi: [
        `<p>Panduan tim memuat <code>Get-ChildItem -Path C:\\Windows -Recurse</code>, dan kamu belum pernah melihatnya. Sebelum menjalankan perintah yang tidak dikenal, baca bentuknya dulu. Kebanyakan perintah PowerShell tersusun seperti ini:</p>
<ol class="alur"><li>Get-ChildItem <small>nama perintah</small></li><li>-Path C:\\Windows <small>parameter dan argumennya</small></li><li>-Recurse <small>parameter tanpa nilai</small></li></ol>
<p><code>-Recurse</code> tidak diikuti nilai: ditulis berarti aktif, tidak ditulis berarti mati. Parameter seperti ini disebut <b>switch</b>, artinya sakelar. Beberapa parameter lain boleh ditulis tanpa namanya, asal nilainya ada di posisi yang benar. Karena itu <code>Get-ChildItem C:\\Windows</code> sama artinya dengan <code>Get-ChildItem -Path C:\\Windows</code>.</p>
<p>Perintah untuk minta penjelasan adalah <code>Get-Help</code>:</p>`,
        { lang: "shell", code: "Get-Help Get-Location", keluaran: `NAME
    Get-Location

SYNTAX
    Get-Location [-PSProvider <string[]>] [-PSDrive <string[]>] [-UseTransaction]
    [<CommonParameters>]

    Get-Location [-Stack] [-StackName <string[]>] [-UseTransaction]  [<CommonParameters>]


ALIASES
    gl
    pwd


REMARKS
    Get-Help cannot find the Help files for this cmdlet on this computer. It is
    displaying only partial help.
        -- To download and install Help files for the module that includes this cmdlet,
    use Update-Help.
        -- To view the Help topic for this cmdlet online, type: "Get-Help Get-Location
    -Online" or
           go to https://go.microsoft.com/fwlink/?LinkID=113321.`,
          note: "Baca bagian <code>SYNTAX</code> (bentuk penulisan) dulu. Kurung siku <code>[ ]</code> berarti bagian itu boleh tidak ditulis. <code>&lt;string[]&gt;</code> berarti parameter itu menerima teks, boleh lebih dari satu. Dua baris <code>SYNTAX</code> berarti ada dua cara memakai perintahnya." },
        `<p>Bagian <code>REMARKS</code> bilang berkas bantuan lengkap belum ada di laptop itu. Ada dua jalan: <code>Get-Help Get-ChildItem -Online</code> membuka halaman resminya di browser, atau <code>Update-Help</code> mengunduh berkas bantuan. Setelah berkasnya ada, <code>Get-Help Get-ChildItem -Examples</code> menampilkan contoh saja, dan <code>-Full</code> menampilkan seluruh penjelasan.</p>
<p>Bagaimana kalau kamu belum tahu nama perintahnya? <code>Get-Command</code> mencari perintah yang tersedia:</p>`,
        { lang: "shell", code: "Get-Command -Name Get-Child*\nGet-Alias -Definition Get-ChildItem", keluaran: `CommandType     Name                                               Version    Source
-----------     ----                                               -------    ------
Cmdlet          Get-ChildItem                                      3.1.0.0    Microsoft.PowerShell.Management


CommandType     Name                                               Version    Source
-----------     ----                                               -------    ------
Alias           dir -> Get-ChildItem
Alias           gci -> Get-ChildItem
Alias           ls -> Get-ChildItem`,
          note: "Tanda <code>*</code> berarti \"teks apa saja\". <code>Get-Alias -Definition</code> menjawab pertanyaan kebalikannya: perintah ini punya nama pendek apa saja. Untuk mencari nama asli dari sebuah alias, tulis <code>Get-Alias ls</code>." },
        `<aside class="jebak"><p>Di Windows PowerShell 5.1, beberapa alias meminjam nama program Linux tetapi berkelakuan lain. <code>ls -la</code> dari tutorial Linux akan gagal, karena <code>ls</code> di sini adalah <code>Get-ChildItem</code> dan tidak mengenal <code>-la</code>.</p></aside>`,
      ],
      cek: {
        q: "Kamu ingin tahu parameter apa saja yang diterima <code>Copy-Item</code> sebelum memakainya, tanpa menyalin apa pun. Perintah mana yang cocok?",
        opsi: [
          { t: "<code>Get-Help Copy-Item</code>", benar: true, kenapa: "Perintah itu hanya menampilkan penjelasan dan bentuk penulisan <code>Copy-Item</code>." },
          { t: "<code>Get-Command Copy-*</code>", kenapa: "Itu mencari nama perintah yang diawali <code>Copy-</code>, bukan menjelaskan parameternya." },
          { t: "<code>Copy-Item -Recurse</code>", kenapa: "Itu menjalankan <code>Copy-Item</code> sungguhan, lalu PowerShell meminta nilai yang kurang." },
        ],
      },
      latihan: ["tools-01-17", "tools-01-18"],
    },
    {
      title: "Panduan bilang: buat folder latihan-dojo",
      isi: [
        `<p>"Semua percobaanmu taruh di satu folder, jangan di Desktop," tulis panduan itu. Perintah membuat sesuatu adalah <code>New-Item</code>. Parameter <code>-ItemType</code> memilih jenisnya: <code>Directory</code> (folder) atau <code>File</code> (berkas).</p>`,
        { lang: "shell", code: "New-Item -ItemType Directory -Path \"$HOME\\latihan-dojo\" -Force\nSet-Location \"$HOME\\latihan-dojo\"",
          keluaran: `    Directory: C:\\Users\\Public


Mode                 LastWriteTime         Length Name
----                 -------------         ------ ----
d-----        12/25/2026   3:22 AM                latihan-dojo`,
          note: "<code>New-Item</code> mencetak apa yang baru dibuat. Huruf <code>d</code> di kolom <code>Mode</code> berarti folder (<i>directory</i>). Contoh direkam di <code>C:\\Users\\Public</code>, jadi baris <code>Directory</code> di laptopmu berbeda." },
        `<p>Sekarang panduan minta satu berkas catatan, satu salinannya, lalu salinan itu diberi nama arsip.</p>`,
        { lang: "shell", code: "New-Item -ItemType File -Path catatan.txt -Force\nCopy-Item catatan.txt catatan-cadangan.txt\nMove-Item catatan-cadangan.txt arsip-catatan.txt\nGet-ChildItem",
          keluaran: `    Directory: C:\\Users\\Public\\latihan-dojo


Mode                 LastWriteTime         Length Name
----                 -------------         ------ ----
-a----        12/25/2026   3:22 AM              0 catatan.txt


    Directory: C:\\Users\\Public\\latihan-dojo


Mode                 LastWriteTime         Length Name
----                 -------------         ------ ----
-a----        12/25/2026   3:22 AM              0 arsip-catatan.txt
-a----        12/25/2026   3:22 AM              0 catatan.txt`,
          note: "Tabel pertama dari <code>New-Item</code>, tabel kedua dari <code>Get-ChildItem</code> (tampilkan isi folder). Ada dua berkas, keduanya 0 di kolom <code>Length</code> (ukuran dalam byte, satuan ukuran berkas) karena masih kosong. <code>catatan-cadangan.txt</code> sudah tidak ada, karena <code>Move-Item</code> ke nama baru di folder yang sama berarti mengganti nama." },
        `<h3>Membaca tabel isi folder</h3>
<p><code>Mode</code> adalah sifat item: <code>d</code> folder, <code>a</code> arsip (<i>archive</i>), <code>r</code> hanya-baca, <code>h</code> tersembunyi. <code>LastWriteTime</code> adalah kapan terakhir diubah. Alias <code>ls</code> dan <code>dir</code> menjalankan cmdlet yang sama (juga <code>gci</code>).</p>
<p>Tiga parameter <code>Get-ChildItem</code> yang sering dipakai: <code>-Force</code> ikut menampilkan yang tersembunyi, <code>-Recurse</code> ikut menampilkan isi semua subfolder, dan <code>-Filter *.csv</code> membatasi nama. <code>-Recurse</code> dan <code>-Force</code> tidak butuh nilai: ditulis berarti aktif. Kalau <code>-Recurse</code> di folder besar tidak selesai-selesai, tekan Ctrl+C.</p>
<p>Contoh pemakaiannya, yang hanya membaca. Baris kedua ikut memunculkan yang tersembunyi, dan baris ketiga hanya berkas Excel:</p>
<pre class="sh"><code>Get-ChildItem $HOME
Get-ChildItem $HOME -Force
Get-ChildItem $HOME\\Documents -Filter *.xlsx</code></pre>
<h3>Lima perintah pengelola berkas</h3>
<div class="tw"><table class="t"><tr><th>Tujuan</th><th>Perintah</th><th>Yang perlu diingat</th></tr>
<tr><td>Membuat folder atau berkas</td><td><code>New-Item</code></td><td><code>-Force</code> membiarkan folder yang sudah ada, tetapi mengosongkan berkas yang sudah ada</td></tr>
<tr><td>Menyalin</td><td><code>Copy-Item</code></td><td>folder beserta isinya butuh <code>-Recurse</code></td></tr>
<tr><td>Memindah</td><td><code>Move-Item</code></td><td>tujuan berisi nama baru berarti sekaligus ganti nama</td></tr>
<tr><td>Mengganti nama</td><td><code>Rename-Item</code></td><td>tidak bisa memindah</td></tr>
<tr><td>Menghapus</td><td><code>Remove-Item</code></td><td>tidak bisa dibatalkan; coba dulu dengan <code>-WhatIf</code></td></tr></table></div>
<aside class="jebak"><p><code>New-Item -ItemType File -Force</code> pada berkas yang sudah ada menimpanya menjadi kosong. Pada folder yang sudah ada, <code>-Force</code> membiarkannya. <code>Copy-Item</code> juga menimpa berkas di tujuan tanpa bertanya, dan menyalin folder beserta isinya butuh <code>-Recurse</code>. <code>Rename-Item</code> hanya mengganti nama, tidak bisa memindah.</p></aside>`,
      ],
      cek: {
        q: "<code>catatan.txt</code> berisi catatan rapat. Rekanmu menjalankan <code>New-Item -ItemType File -Path catatan.txt -Force</code> supaya \"berkasnya pasti ada\". Apa akibatnya?",
        opsi: [
          { t: "Tidak ada yang berubah karena berkasnya sudah ada", kenapa: "Itu berlaku untuk folder. Untuk berkas, <code>-Force</code> membuatnya ulang." },
          { t: "Isi berkas hilang, tinggal berkas kosong", benar: true, kenapa: "Dengan <code>-Force</code>, berkas yang sudah ada ditimpa menjadi kosong, tanpa pertanyaan." },
          { t: "Muncul berkas kedua dengan nama yang sama", kenapa: "Satu folder tidak bisa memuat dua berkas bernama sama. Yang lama ditimpa." },
        ],
      },
      latihan: ["tools-01-04"],
    },
    {
      title: "Ada berapa pesanan yang batal?",
      isi: [
        `<p>Tim layanan pelanggan bertanya soal enam pesanan pertama TokoKita: mana yang batal, dan berapa yang selesai? Kamu akan menjawabnya dari berkas CSV, yaitu berkas teks berisi tabel, satu baris per data, kolomnya dipisah koma. Ini datanya:</p>`,
        { tabel: "select order_id, status from app.orders where order_id between 100001 and 100006 order by order_id", judul: "Enam pesanan pertama", kolom: ["order_id", "status"], sorot: [5] },
        `<p><code>Set-Content</code> menulis teks ke berkas (menimpa isi lama). <code>$baris = ...</code> menyimpan daftar teks ke variabel, dan koma memisahkan baris-barisnya.</p>`,
        { lang: "shell", code: "$baris = \"order_id,status\", \"100001,completed\", \"100002,completed\", \"100003,completed\", \"100004,completed\", \"100005,cancelled\", \"100006,completed\"\nSet-Content -Path pesanan.csv -Value $baris\nGet-Content pesanan.csv -TotalCount 3\nSelect-String -Path pesanan.csv -Pattern \"cancelled\"",
          keluaran: `order_id,status
100001,completed
100002,completed

pesanan.csv:6:100005,cancelled`,
          note: "<code>Get-Content</code> (alias <code>cat</code>, <code>gc</code>, <code>type</code>) menampilkan isi berkas. <code>-TotalCount 3</code> mengambil 3 baris pertama, <code>-Tail 3</code> mengambil 3 terakhir. <code>Select-String</code> mencari teks dan mencetak nama berkas, nomor baris, lalu isinya, dipisah titik dua. Pesanan 100005 ada di baris 6 karena baris 1 berisi judul kolom. Cancelled dengan huruf besar pun tetap cocok; tambahkan <code>-CaseSensitive</code> kalau perlu membedakan." },
        `<p>Polanya dibaca sebagai <i>regular expression</i> (pola dengan tanda khusus, misalnya <code>.</code> berarti satu karakter apa saja). Kalau yang kamu cari teks apa adanya, tambahkan <code>-SimpleMatch</code>.</p>
<h3>Menyambung perintah</h3>
<p>Untuk menghitung yang selesai, hasil satu perintah dikirim ke perintah berikutnya lewat tanda <code>|</code>, yang disebut <b>pipa</b>:</p>
<ol class="alur"><li>Get-Content <small>7 baris teks</small></li><li>Select-String "completed" <small>5 baris lolos</small></li><li>Measure-Object <small>menghitung: 5</small></li></ol>`,
        { lang: "shell", code: "Get-Content pesanan.csv | Select-String \"completed\" | Measure-Object",
          keluaran: `Count    : 5
Average  :
Sum      :
Maximum  :
Minimum  :
Property :`,
          note: "Baca <code>Count</code>: 5 pesanan selesai. Baris lain kosong karena kamu hanya meminta hitungan." },
        `<p>Di shell Linux yang mengalir di pipa adalah teks. Di PowerShell yang mengalir adalah <b>objek</b>: data dengan sifat bernama, misalnya berkas punya <code>Name</code> dan <code>Length</code>. <code>Where-Object</code> menyaring menurut sifat, <code>Select-Object</code> memilih sifat (<code>-Property Name, Length</code>) atau beberapa objek pertama (<code>-First 3</code>).</p>
<h3>Menyimpan jawabannya</h3>
<p>Tanda <code>&gt;</code> menulis keluaran ke berkas dan menimpa isinya, <code>&gt;&gt;</code> menambahkan di akhir. Keduanya membuat berkas kalau belum ada.</p>`,
        { lang: "shell", code: "Get-Content pesanan.csv | Select-String \"completed\" > selesai.txt\n\"hasil pengecekan\" > log.txt\n\"5 selesai, 1 batal\" >> log.txt\nGet-ChildItem | Where-Object Length -GT 0 | Select-Object -Property Name, Length",
          keluaran: `Name        Length
----        ------
log.txt         78
pesanan.csv    125
selesai.txt    194`,
          note: "<code>Where-Object Length -GT 0</code> menyimpan berkas yang ukurannya lebih dari 0, jadi dua catatan kosong tidak ikut. Lihat <code>selesai.txt</code>: barisnya lebih sedikit daripada <code>pesanan.csv</code> tetapi ukurannya lebih besar. Sebabnya <b>encoding</b> (cara huruf disimpan menjadi byte): di Windows PowerShell 5.1, <code>&gt;</code> menulis UTF-16LE, yang memakai dua byte per huruf. PowerShell 7 menulis UTF-8 tanpa BOM (penanda di awal berkas). Kalau berkasnya akan dibaca program lain, tulis terang-terangan: <code>Out-File -FilePath hasil.txt -Encoding utf8</code>." },
        `<p>Saring dulu dengan <code>Where-Object</code>, baru pilih kolom dengan <code>Select-Object</code>. Sifat yang sudah dibuang tidak bisa lagi dipakai menyaring.</p>`,
      ],
      cek: {
        q: "Kamu menulis <code>Get-ChildItem | Select-Object -Property Name | Where-Object Length -GT 0</code> dan tidak ada satu berkas pun yang tampil. Kenapa?",
        opsi: [
          { t: "Pipa hanya boleh menyambung dua perintah", kenapa: "Pipa bisa menyambung banyak perintah, seperti contoh penghitungan di atas." },
          { t: "Kolom Length sudah dibuang sebelum disaring", benar: true, kenapa: "Setelah Select-Object hanya tersisa Name, sehingga tidak ada ukuran untuk dibandingkan. Saring dulu, baru pilih." },
          { t: "<code>-GT</code> hanya berlaku untuk teks", kenapa: "<code>-GT</code> berarti lebih besar dari, dan dipakai untuk membandingkan angka seperti ukuran berkas." },
        ],
      },
      latihan: ["tools-01-06", "tools-01-07", "tools-01-08"],
    },
    {
      title: "Berapa per status? Membaca CSV sebagai tabel",
      isi: [
        `<p>Layanan pelanggan sekarang minta jumlah per status, bukan hanya yang selesai. Mencari teks berulang kali merepotkan, dan kata <code>completed</code> bisa saja muncul di kolom lain. <code>Import-Csv</code> membaca CSV sebagai tabel: setiap baris menjadi satu objek, dan judul kolom menjadi nama sifatnya.</p>`,
        { lang: "shell", code: "Set-Location \"$HOME\\latihan-dojo\"\nImport-Csv pesanan.csv | Where-Object status -EQ cancelled", keluaran: `order_id status
-------- ------
100005   cancelled`,
          note: "<code>-EQ</code> berarti sama dengan. Yang dibandingkan hanya isi kolom <code>status</code>, bukan seluruh baris teks." },
        { lang: "shell", code: "Import-Csv pesanan.csv | Group-Object status | Select-Object Name, Count", keluaran: `Name      Count
----      -----
completed     5
cancelled     1`,
          note: "<code>Group-Object status</code> mengumpulkan baris yang statusnya sama. <code>Name</code> berisi nilai statusnya, <code>Count</code> berisi jumlah barisnya." },
        { lang: "shell", code: "Import-Csv pesanan.csv | Sort-Object status, order_id | Select-Object -First 3", keluaran: `order_id status
-------- ------
100005   cancelled
100001   completed
100002   completed`,
          note: "<code>Sort-Object</code> mengurutkan menurut <code>status</code>, lalu <code>order_id</code>. Tambahkan <code>-Descending</code> untuk urutan terbalik." },
        `<p>Tidak tahu nama sifat yang tersedia? Kirim objeknya ke <code>Get-Member</code>:</p>`,
        { lang: "shell", code: "Import-Csv pesanan.csv | Get-Member -MemberType NoteProperty", keluaran: `   TypeName: System.Management.Automation.PSCustomObject

Name     MemberType   Definition
----     ----------   ----------
order_id NoteProperty string order_id=100001
status   NoteProperty string status=completed`,
          note: "Perhatikan kata <code>string</code>, artinya teks. <code>Import-Csv</code> membaca semua nilai sebagai teks, termasuk <code>order_id</code>. Angka yang harus diurutkan atau dijumlahkan sebagai angka perlu diubah dulu." },
        `<h3>Dua pilihan Select-String yang sering dipakai</h3>
<p>Untuk berkas yang bukan CSV, misalnya berkas catatan kejadian program, <code>Select-String</code> tetap alatnya. <code>-Context 1</code> ikut menampilkan satu baris sebelum dan sesudah yang cocok:</p>`,
        { lang: "shell", code: "Select-String -Path pesanan.csv -Pattern \"cancelled\" -Context 1", keluaran: `  pesanan.csv:5:100004,completed
> pesanan.csv:6:100005,cancelled
  pesanan.csv:7:100006,completed`,
          note: "Tanda <code>&gt;</code> di depan menunjuk baris yang cocok." },
        { lang: "shell", code: "Select-String -Path pesanan.csv -Pattern \"completed\" -NotMatch", keluaran: `pesanan.csv:1:order_id,status
pesanan.csv:6:100005,cancelled`,
          note: "<code>-NotMatch</code> membalik pencarian: yang tampil baris tanpa <code>completed</code>, termasuk baris judul. <code>-Path</code> juga menerima pola nama, misalnya <code>-Path *.log</code> untuk semua berkas .log di folder itu." },
      ],
      cek: {
        q: "Berkas <code>produk.csv</code> punya kolom <code>harga</code>. <code>Import-Csv produk.csv | Sort-Object harga</code> menaruh 100000 di atas 9000. Kenapa?",
        opsi: [
          { t: "Nilai dari CSV dibaca sebagai teks", benar: true, kenapa: "Teks diurutkan huruf demi huruf, dan angka 1 berada sebelum 9." },
          { t: "<code>Sort-Object</code> selalu mengurutkan dari besar ke kecil", kenapa: "Bawaannya dari kecil ke besar. Urutan terbalik butuh <code>-Descending</code>." },
          { t: "Berkas CSV tidak bisa diurutkan di PowerShell", kenapa: "Bisa. Yang perlu diperhatikan adalah jenis nilainya." },
        ],
      },
      latihan: ["tools-01-19", "tools-01-20"],
    },
    {
      title: "Membereskan folder tanpa salah hapus",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Senior data engineer, chat</b><p>Please delete the archive copy in your practice folder. Do a dry run first.</p></blockquote>
<p><i>Archive copy</i> berarti <code>arsip-catatan.txt</code>. <i>Dry run</i> adalah latihan kosong: jalankan seolah-olah menghapus, tanpa benar-benar menghapus. Di PowerShell, itu parameter <code>-WhatIf</code>.</p>
<p>Perintah hapusnya <code>Remove-Item</code>, dan dokumentasi Microsoft memasukkannya ke golongan perintah yang membuat perubahan besar yang tidak bisa dibatalkan. Karena itu urutannya selalu: coba dulu, baca, baru jalankan.</p>`,
        { lang: "shell", code: "Remove-Item \"$HOME\\latihan-dojo\\arsip-catatan.txt\" -WhatIf",
          keluaran: `What if: Performing the operation "Remove File" on target "C:\\Users\\Public\\latihan-dojo\\arsip-catatan.txt".`,
          note: "Kalimat <i>What if</i> berarti \"andai dijalankan\". Baca bagian <i>target</i>: itu berkas yang akan hilang. Belum ada yang terhapus." },
        `<p>Targetnya sudah benar, jadi jalankan tanpa <code>-WhatIf</code>. Perintah yang berhasil tidak mencetak apa pun. Buktikan dengan melihat daftar nama:</p>`,
        { lang: "shell", code: "Remove-Item \"$HOME\\latihan-dojo\\arsip-catatan.txt\"\nGet-ChildItem -Name",
          keluaran: `catatan.txt
log.txt
pesanan.csv
selesai.txt`,
          note: "<code>-Name</code> menampilkan nama saja. <code>arsip-catatan.txt</code> sudah tidak ada." },
        `<p>Kenapa path lengkap, padahal kamu sudah berdiri di folder itu? Karena kalau dugaanmu soal direktori kerja salah, path relatif menghapus berkas bernama sama di tempat lain. Dengan path absolut, sasarannya tidak bergantung pada tempatmu berdiri.</p>
<p>Menghapus folder yang masih berisi butuh <code>-Recurse</code>. Tanpa itu PowerShell bertanya dulu. Folder <code>latihan-dojo</code> baru dihapus setelah semua soal bab ini selesai. Keluar dulu dengan <code>Set-Location ~</code>, lalu coba dengan <code>-WhatIf</code>:</p>`,
        { lang: "shell", code: "Set-Location ~\nRemove-Item \"$HOME\\latihan-dojo\" -Recurse -WhatIf",
          keluaran: `What if: Performing the operation "Remove Directory" on target "C:\\Users\\Public\\latihan-dojo".`,
          note: "Ini hanya percobaan. Untuk folder, <code>-WhatIf</code> hanya menyebut folder teratasnya, bukan isinya. Mau tahu isinya? Jalankan <code>Get-ChildItem \"$HOME\\latihan-dojo\" -Recurse -Force</code>. Kalau sudah selesai semua soal, jalankan baris di atas tanpa <code>-WhatIf</code>." },
      ],
      cek: {
        q: "Kamu diminta membersihkan <code>C:\\Users\\budi\\arsip-lama</code> beserta isinya. Rekanmu menyarankan langsung <code>Remove-Item arsip-lama -Recurse -Force</code>. Apa yang paling berbahaya dari saran itu?",
        opsi: [
          { t: "Tidak ada percobaan dan pathnya bergantung pada tempat berdiri", benar: true, kenapa: "Tanpa <code>-WhatIf</code> kamu tidak melihat sasarannya, dan path relatif bisa menunjuk folder lain. <code>-Force</code> juga ikut menghapus berkas tersembunyi dan hanya-baca." },
          { t: "<code>-Recurse</code> membuat penghapusan berjalan lambat", kenapa: "Kecepatan bukan masalah utamanya. Yang berbahaya adalah salah sasaran dan tidak bisa dibatalkan." },
          { t: "Folder berisi tidak bisa dihapus dengan PowerShell", kenapa: "Bisa, dengan <code>-Recurse</code>. Justru karena bisa, perlu dicoba dulu." },
        ],
      },
      latihan: ["tools-01-05"],
    },
    {
      title: "'impor-pesanan' is not recognized",
      isi: [
        `<p>Panduan menyuruhmu menjalankan sebuah program, dan PowerShell menjawab: <code>The term 'impor-pesanan' is not recognized as the name of a cmdlet, function, script file, or operable program</code>. Artinya PowerShell tidak menemukan perintah dengan nama itu. Di mana ia mencarinya?</p>
<p>Jawabannya daftar folder bernama <b>PATH</b>. PATH adalah salah satu <b>variabel lingkungan</b>: pasangan nama dan teks yang dibawa setiap program, diterima dari program yang menjalankannya. Di PowerShell kamu membacanya dengan awalan <code>$env:</code>.</p>`,
        { lang: "shell", code: "$env:PATH -split ';' | Select-Object -First 3",
          keluaran: `C:\\Windows\\system32
C:\\Windows
C:\\Windows\\System32\\Wbem`,
          note: "PATH di Windows satu teks panjang, folder dipisah titik koma (<code>;</code>). <code>-split ';'</code> memecahnya, lalu <code>Select-Object -First 3</code> mengambil tiga yang pertama. Di Linux dan macOS pemisahnya titik dua (<code>:</code>)." },
        `<p>Saat kamu mengetik nama program, sistem mencarinya di folder-folder itu satu per satu. <code>where.exe</code> adalah program Windows pencari lokasi program, dan <code>Get-Command where.exe</code> menunjukkan bahwa ia ada di <code>C:\\Windows\\system32</code>, folder pertama di atas. Bentuk umumnya <code>Get-Command nama-program</code>: kalau programnya ada, kolom <code>Source</code> menunjukkan folder tempat ia ditemukan. Program atau skrip di direktori kerja tidak ikut dicari: kamu harus menulisnya <code>.\\impor.ps1</code>. Ini pengaman, supaya berkas asing di folder yang sedang kamu buka tidak jalan tanpa sengaja.</p>
<h3>Variabel buatanmu sendiri</h3>
<p>Tim data sering menaruh pengaturan seperti alamat server database di variabel lingkungan, supaya tidak ditulis di dalam skrip.</p>`,
        { lang: "shell", code: "$env:DOJO_LATIHAN = \"halo\"\npowershell.exe -NoProfile -Command '$env:DOJO_LATIHAN'",
          keluaran: `halo`,
          note: "Baris kedua membuka PowerShell baru sebagai program anak, yang mewarisi variabel dari jendela ini. <code>-NoProfile</code> membuatnya tidak memuat pengaturan pribadi. Kutip tunggal mengirim teks apa adanya, sehingga <code>$env:DOJO_LATIHAN</code> baru dibaca oleh program anak. Perubahan seperti ini hanya berlaku di jendela itu dan program yang dijalankan dari sana. Variabel bawaan seperti <code>$env:USERPROFILE</code> (folder penggunamu) dibaca dengan cara yang sama." },
        `<p>Untuk perubahan permanen, pakai pengaturan Windows: System, Advanced system settings, tab Advanced, tombol Environment Variables.</p>
<aside class="kerja"><p>Baru memasang program tetapi perintahnya tetap "not recognized"? Jendela PowerShell yang sudah terbuka masih memegang PATH lama. Tutup dan buka lagi.</p></aside>`,
      ],
      cek: {
        q: "Kamu baru memasang sebuah alat. Program pemasangnya menambahkan folder alat itu ke PATH, tetapi di jendela PowerShell yang sudah terbuka namanya tetap \"not recognized\". Apa langkah pertama yang masuk akal?",
        opsi: [
          { t: "Tutup jendela itu dan buka yang baru", benar: true, kenapa: "Jendela lama mewarisi PATH sebelum pemasangan. Jendela baru menerima yang sudah diperbarui." },
          { t: "Pasang ulang alat itu", kenapa: "Pemasangannya mungkin sudah benar. Yang belum berubah hanya PATH di jendela lama." },
          { t: "Tulis <code>.\\</code> di depan nama alatnya", kenapa: "Tanda itu mencari di direktori kerja, sedangkan alatnya dipasang di folder lain." },
        ],
      },
      latihan: ["tools-01-10", "tools-01-11", "tools-01-12"],
    },
    {
      title: "Skrip pertama ditolak: running scripts is disabled",
      isi: [
        `<p>Kamu menyimpan satu baris, <code>Write-Output "Impor jalan"</code>, ke berkas <code>impor.ps1</code>. Berkas berakhiran <code>.ps1</code> adalah skrip PowerShell. Waktu dijalankan, yang muncul malah tulisan merah:</p>`,
        { lang: "shell", code: ".\\impor.ps1", keluaran: `.\\impor.ps1 : File C:\\Users\\Public\\latihan-dojo\\impor.ps1 cannot be loaded because running scripts is disabled on this
system. For more information, see about_Execution_Policies at https:/go.microsoft.com/fwlink/?LinkID=135170.
At line:1 char:1
+ .\\impor.ps1
+ ~~~~~~~~~~~
    + CategoryInfo          : SecurityError: (:) [], PSSecurityException
    + FullyQualifiedErrorId : UnauthorizedAccess`,
          note: "Skripnya tidak salah. PowerShell menolak menjalankan skrip apa pun karena aturan yang disebut <b>execution policy</b>. Di Windows untuk laptop, bawaannya <code>Restricted</code>: perintah yang diketik boleh, skrip tidak." },
        `<p>Periksa dulu aturan yang berlaku dengan <code>Get-ExecutionPolicy</code>. Tambahan <code>-List</code> menampilkan setiap <i>scope</i> (tingkat tempat aturan itu disimpan): aturan dari perusahaan, jendela ini saja, pengguna ini, dan seluruh komputer. Kalau laptopmu diatur perusahaan, baris <code>MachinePolicy</code> atau <code>UserPolicy</code> berisi aturan yang mengalahkan pilihanmu.</p>
<p>Untuk laptop latihan milikmu, pilihan yang umum adalah <code>RemoteSigned</code> pada tingkat pengguna. Artinya skrip buatan sendiri boleh jalan, sedangkan skrip yang diunduh dari internet harus punya <b>tanda tangan digital</b> (cap yang membuktikan siapa pembuatnya):</p>
<pre class="sh"><code>Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
.\\impor.ps1</code></pre>
<p>Sesudah itu baris kedua mencetak <code>Impor jalan</code>. <code>-Scope CurrentUser</code> membuat perubahan hanya untuk penggunamu. Untuk mengembalikannya, jalankan perintah yang sama dengan <code>Undefined</code>.</p>
<aside class="jebak"><p>Jangan memilih <code>Unrestricted</code> atau <code>Bypass</code> supaya "beres". Keduanya melonggarkan jauh lebih banyak daripada yang kamu butuhkan. Di laptop kantor, tanyakan tim IT sebelum mengubah aturan ini.</p></aside>
<p>Dua hal yang tetap berlaku sesudah skrip boleh jalan: nama skrip di direktori kerja harus diawali <code>.\\</code>, dan skrip yang gagal perlu memberi tahu pemanggilnya. Yang kedua dibahas di halaman berikut.</p>`,
      ],
      cek: {
        q: "Skrip buatanmu ditolak dengan <code>running scripts is disabled on this system</code>. Apa yang sebenarnya terjadi?",
        opsi: [
          { t: "Aturan PowerShell di laptop itu belum mengizinkan skrip", benar: true, kenapa: "Itu execution policy. Isi skripnya belum dibaca sama sekali." },
          { t: "Ada salah ketik di dalam skrip", kenapa: "Salah ketik memunculkan error lain yang menunjuk baris di dalam skrip." },
          { t: "Berkas skripnya tidak ditemukan", kenapa: "Kalau tidak ditemukan, pesannya <code>is not recognized</code>." },
        ],
      },
      latihan: ["tools-01-21", "tools-01-22"],
    },
    {
      title: "Impor gagal, tetapi tercatat berhasil",
      isi: [
        `<p>Skrip harian tim memanggil program impor. Kemarin programnya gagal, tetapi penjadwal (program yang menjalankan tugas pada jam tertentu) mencatat tugasnya sukses. Penjadwal tidak membaca tulisan di layar. Yang dilihatnya hanya sebuah angka dari program yang selesai, yaitu <b>kode keluar</b>: 0 berarti berhasil, angka lain berarti gagal.</p>
<p>PowerShell menyimpan kode keluar program terakhir di <code>$LASTEXITCODE</code>. Variabel <code>$?</code> berisi <code>True</code> atau <code>False</code> untuk perintah terakhir. Coba buat program yang sengaja keluar dengan kode 3:</p>`,
        { lang: "shell", code: "powershell.exe -NoProfile -Command \"exit 3\"\n$LASTEXITCODE",
          keluaran: `3`,
          note: "<code>exit 3</code> menyuruh PowerShell anak selesai dengan kode 3. Baris pertama tidak mencetak apa pun; angkanya datang dari baris kedua." },
        `<p>Sekarang tiru kejadian di skrip tim. <code>where.exe</code> disuruh mencari program yang tidak ada, lalu ada baris sesudahnya:</p>`,
        { lang: "shell", code: "where.exe programyangtidakada\n$LASTEXITCODE\n\"skrip tetap lanjut\"",
          keluaran: `INFO: Could not find files for the given pattern(s).
1
skrip tetap lanjut`,
          note: "Program luar (bukan cmdlet) gagal dengan kode 1, tetapi PowerShell tidak menganggapnya error dan tetap menjalankan baris berikutnya. Itulah sebabnya penjadwal mencatat sukses kalau baris terakhir skrip berhasil." },
        { lang: "shell", code: "where.exe powershell\n$LASTEXITCODE", keluaran: `C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe
0`,
          note: "Sebagai pembanding, di sini programnya ditemukan, jadi kode keluarnya 0." },
        `<p>Obatnya: skrip memeriksa sendiri <code>$LASTEXITCODE</code> sesudah memanggil program, lalu berhenti dengan <code>exit</code> dan angka bukan nol.</p>`,
        { lang: "file", filename: "impor.ps1", code: "where.exe programyangtidakada\nif ($LASTEXITCODE -ne 0) {\n  Write-Output \"Impor gagal\"\n  exit $LASTEXITCODE\n}",
          note: "Cukup dibaca, tidak perlu dijalankan. <code>-ne</code> berarti tidak sama dengan. Kalau program gagal, skrip ini keluar dengan kode yang sama, sehingga penjadwal tahu." },
      ],
      cek: {
        q: "Skrip memanggil program impor di baris 1, lalu menulis \"selesai\" di baris 2. Impornya gagal dengan kode 2. Apa yang terjadi tanpa pemeriksaan <code>$LASTEXITCODE</code>?",
        opsi: [
          { t: "Skrip berhenti di baris 1 dengan tulisan merah", kenapa: "Kegagalan program luar tidak menghentikan skrip PowerShell dengan sendirinya." },
          { t: "Baris 2 tetap jalan, dan skrip bisa dianggap sukses", benar: true, kenapa: "PowerShell lanjut ke baris berikutnya, sehingga penjadwal tidak melihat kegagalan itu." },
          { t: "Kode 2 otomatis menjadi kode keluar skrip", kenapa: "Kamu harus meneruskannya sendiri dengan <code>exit $LASTEXITCODE</code>." },
        ],
      },
      latihan: ["tools-01-13"],
    },
    {
      title: "Berkasnya ada di alamat web, bukan di folder",
      isi: [
        `<p>Rekanmu mengirim alamat, bukan berkas: "ambil dari situ, pastikan alamatnya hidup." Alamat web seperti <code>https://example.com</code> disebut <b>URL</b>. <code>example.com</code> adalah alamat yang disediakan untuk contoh, jadi aman dicoba.</p>
<p>Di PowerShell, perintahnya <code>Invoke-WebRequest</code>: kirim permintaan ke URL, terima balasannya.</p>`,
        { lang: "shell", code: "$balasan = Invoke-WebRequest -Uri https://example.com -UseBasicParsing\n$balasan.StatusCode\n$balasan.Headers[\"Content-Type\"]", keluaran: `200
text/html; charset=utf-8`,
          note: "Balasannya disimpan di <code>$balasan</code>. <code>StatusCode</code> adalah <b>kode status</b>: angka dari server tentang hasil permintaan, 200 berarti berhasil. <code>Content-Type</code> menyebut jenis isinya, di sini halaman web (HTML). Isi lengkapnya ada di <code>$balasan.Content</code>." },
        `<p>Selalu tulis <code>-UseBasicParsing</code> di Windows PowerShell 5.1. Sejak pembaruan keamanan Desember 2025, tanpa parameter itu perintahnya berhenti dan bertanya dulu, karena cara lamanya bisa menjalankan skrip yang ada di halaman. Skrip otomatis tidak bisa menjawab pertanyaan.</p>
<p>Untuk menyimpan isinya ke berkas, pakai <code>-OutFile</code>:</p>`,
        { lang: "shell", code: "Invoke-WebRequest -Uri https://example.com -OutFile halaman.html -UseBasicParsing\nTest-Path .\\halaman.html", keluaran: `True`,
          note: "<code>Test-Path</code> menjawab <code>True</code> kalau berkas atau folder itu ada. Unduh hanya dari alamat yang kamu percaya." },
        `<p>Kalau alamatnya salah, server membalas 404 (tidak ditemukan), dan <code>Invoke-WebRequest</code> menampilkannya sebagai error:</p>`,
        { lang: "shell", code: "Invoke-WebRequest -Uri https://example.com/tidak-ada -UseBasicParsing", keluaran: `Invoke-WebRequest : The remote server returned an error: (404) Not Found.`,
          note: "Hanya baris pertama pesan yang ditampilkan di sini." },
        `<h3>curl.exe</h3>
<p>Banyak panduan memakai <code>curl</code>, program pengambil data dari URL yang juga ada di Windows 11 dan Linux. Di Windows PowerShell 5.1, <code>curl</code> tanpa akhiran adalah alias <code>Invoke-WebRequest</code>, jadi opsi curl akan ditolak. Tulis <code>curl.exe</code>. Bedanya penting untuk skrip: untuk curl, balasan 404 bukan kegagalan, kecuali kamu menambah <code>-f</code>.</p>`,
        { lang: "shell", code: "curl.exe -sS -o NUL -w \"%{http_code}\" https://example.com/tidak-ada\n\"\"\n$LASTEXITCODE\ncurl.exe -sS -f -o NUL https://example.com/tidak-ada\n$LASTEXITCODE", keluaran: `404
0
curl: (22) The requested URL returned error: 404
22`,
          note: "Perintah pertama mencetak kode status 404 tetapi kode keluarnya 0. Perintah dengan <code>-f</code> gagal dengan kode keluar 22. <code>-sS</code> menyembunyikan tampilan kemajuan tetapi tetap menampilkan error, <code>-o NUL</code> membuang isi balasan, <code>-w \"%{http_code}\"</code> mencetak kode status, dan <code>\"\"</code> hanya memberi baris baru." },
        `<p>Bentuk lain yang sering dipakai: <code>curl.exe -o data.csv URL</code> menyimpan ke berkas, <code>-I</code> hanya meminta keterangan balasan tanpa isinya, dan <code>-L</code> mengikuti pengalihan kalau server bilang alamatnya pindah.</p>
<aside class="kerja"><p>Untuk mengambil berkas di skrip malam, pakai <code>curl.exe -fsSL -o data.csv URL</code> lalu periksa <code>$LASTEXITCODE</code>. Tanpa <code>-f</code>, halaman error bisa tersimpan sebagai <code>data.csv</code> dan baru ketahuan besok.</p></aside>`,
      ],
      cek: {
        q: "Skrip malam menjalankan <code>curl.exe -o data.csv https://example.com/data.csv</code>. Alamatnya salah dan server membalas 404. Apa yang terjadi?",
        opsi: [
          { t: "Kode keluar 0 dan data.csv bisa berisi halaman error", benar: true, kenapa: "Tanpa <code>-f</code>, curl menganggap balasan apa pun sebagai balasan yang berhasil diterima." },
          { t: "curl berhenti dengan kode keluar 404", kenapa: "Kode status 404 bukan kode keluar. Dengan <code>-f</code>, kode keluarnya 22." },
          { t: "PowerShell menghentikan skrip dengan tulisan merah", kenapa: "curl.exe program luar, dan kegagalannya pun tidak menghentikan skrip." },
        ],
      },
      latihan: ["tools-01-23", "tools-01-24"],
    },
    {
      title: "Server tim ternyata Linux",
      isi: [
        `<p>Minggu kedua, kamu diminta melihat berkas yang sama di server Linux. Di sana shell yang umum adalah <b>bash</b>. Gagasannya sama, namanya yang berbeda:</p>
<div class="tw"><table class="t"><tr><th>PowerShell</th><th>bash</th><th>Arti</th></tr>
<tr><td><code>Get-Location</code></td><td><code>pwd</code></td><td>folder sekarang</td></tr>
<tr><td><code>Set-Location</code></td><td><code>cd</code></td><td>pindah; <code>cd</code> saja pulang ke folder pengguna</td></tr>
<tr><td><code>Get-ChildItem -Force</code></td><td><code>ls -a</code></td><td>isi folder; nama berawalan titik tersembunyi tanpa <code>-a</code></td></tr>
<tr><td><code>New-Item -ItemType Directory</code></td><td><code>mkdir -p</code></td><td>buat folder</td></tr>
<tr><td><code>Copy-Item -Recurse</code>, <code>Move-Item</code>, <code>Remove-Item -Recurse</code></td><td><code>cp -r</code>, <code>mv</code>, <code>rm -r</code></td><td>salin, pindah, hapus</td></tr>
<tr><td><code>Get-Content -TotalCount 5</code></td><td><code>head -n 5</code> (seluruh berkas: <code>cat</code>)</td><td>baca berkas</td></tr>
<tr><td><code>Select-String</code></td><td><code>grep</code></td><td>cari teks</td></tr>
<tr><td><code>$env:NAMA = "nilai"</code></td><td><code>export NAMA=nilai</code></td><td>atur variabel lingkungan</td></tr>
<tr><td><code>$LASTEXITCODE</code></td><td><code>echo $?</code></td><td>kode keluar</td></tr></table></div>
<p>Mencari pesanan batal di <code>pesanan.csv</code> tadi menjadi begini. Jangan dijalankan di PowerShell:</p>
<pre class="sh"><code>cd ~/latihan-dojo
grep -n cancelled pesanan.csv
cat pesanan.csv | grep completed > selesai.txt
echo $?
chmod +x impor.sh
./impor.sh</code></pre>
<p>Di Linux, path absolut folder itu berbentuk <code>/home/budi/latihan-dojo</code>. Bash mencari perintah yang ditulis tanpa garis miring hanya di folder-folder PATH, sehingga skrip di folder saat ini dipanggil <code>./skrip.sh</code>.</p>
<p>Baris <code>grep -n</code> mencetak <code>6:100005,cancelled</code>, dengan nomor baris dari <code>-n</code>. Kode keluar <code>grep</code> adalah 0 kalau ada yang cocok, 1 kalau tidak ada, 2 kalau terjadi error.</p>
<p>Beberapa beda yang sering membuat orang tersandung: nama berkas di Linux membedakan huruf besar dan kecil (<code>Data.csv</code> dan <code>data.csv</code> dua berkas), <code>grep</code> juga membedakannya kecuali ditambah <code>-i</code> (<i>ignore case</i>, abaikan besar kecilnya huruf), pemisah folder adalah <code>/</code> dengan path absolut diawali <code>/</code>, pipa mengirim teks biasa, dan berkas skrip baru bisa dijalankan setelah diberi izin dengan <code>chmod +x impor.sh</code>, lalu dipanggil <code>./impor.sh</code>.</p>
<h3>Linux di laptop Windows</h3>
<p><b>WSL</b> (Windows Subsystem for Linux) menjalankan Linux langsung di Windows. Versi bawaannya, WSL 2, memakai kernel (inti sistem) Linux asli di mesin virtual ringan (komputer tiruan di dalam Windows) yang diurus Windows. Linux yang dipasang disebut <i>distribusi</i>, misalnya Ubuntu. Memasangnya tidak wajib untuk bab ini. Kalau mau: buka PowerShell sebagai administrator, jalankan <code>wsl --install</code>, lalu nyalakan ulang laptop. Perintah itu menyalakan fitur yang dibutuhkan, menjadikan WSL 2 sebagai bawaan, dan memasang Ubuntu.</p>`,
        { lang: "shell", code: "wsl --status\nwsl --list --verbose",
          note: "<code>--status</code> menampilkan distribusi bawaan, versi WSL bawaan, dan versi kernel. <code>--list --verbose</code> (singkatnya <code>wsl -l -v</code>) menampilkan daftar distribusi, apakah sedang berjalan, dan versinya. Tanpa WSL terpasang, informasi itu belum muncul." },
        `<p>Dari dalam Linux, drive <code>C:</code> terlihat sebagai <code>/mnt/c</code>, tetapi membaca berkas lintas sistem bisa jauh lebih lambat. Simpan proyek di sisi tempat alatnya berjalan: <code>/home/&lt;nama&gt;/</code> untuk alat Linux, <code>C:\\Users\\&lt;nama&gt;\\</code> untuk alat Windows.</p>`,
      ],
      cek: {
        q: "Di server Linux kamu menjalankan <code>grep error impor.log</code> (berkas log berisi catatan kejadian) dan tidak ada hasil, padahal kamu melihat baris bertuliskan <code>ERROR</code>. Di Windows, <code>Select-String</code> selalu menemukannya. Apa sebabnya?",
        opsi: [
          { t: "<code>grep</code> membedakan huruf besar dan kecil", benar: true, kenapa: "Bawaan <code>grep</code> membedakan huruf, sedangkan <code>Select-String</code> tidak. Tambahkan <code>-i</code>." },
          { t: "<code>grep</code> hanya bisa membaca berkas CSV", kenapa: "<code>grep</code> membaca berkas teks apa pun, termasuk log." },
          { t: "Server Linux tidak bisa menjalankan pencarian teks", kenapa: "Justru <code>grep</code> adalah alat pencari teks yang umum dipakai di sana." },
        ],
      },
      latihan: ["tools-01-09", "tools-01-14"],
    },
  ],
  perintah: [
    { kelompok: "Mengenal shell dan mencari bantuan", bentuk: "$PSVersionTable.PSVersion", arti: "Menampilkan versi PowerShell. Major 5 berarti Windows PowerShell, 7 berarti PowerShell 7." },
    { bentuk: "Get-Help NamaPerintah\nGet-Help NamaPerintah -Examples\nGet-Help NamaPerintah -Full\nGet-Help NamaPerintah -Online", arti: "Penjelasan perintah. Contoh dan penjelasan lengkap baru ada kalau berkas bantuannya terpasang." },
    { bentuk: "Update-Help", arti: "Mengunduh berkas bantuan." },
    { bentuk: "Get-Command -Name pola*\nGet-Command nama-program", arti: "Mencari nama perintah, atau menunjukkan di mana sebuah program ditemukan." },
    { bentuk: "Get-Alias nama\nGet-Alias -Definition NamaPerintah", arti: "Dari alias ke perintah asli, dan sebaliknya." },
    { kelompok: "Berpindah dan melihat folder", bentuk: "Get-Location", arti: "Direktori kerja sekarang. Alias pwd." },
    { bentuk: "Set-Location path\nSet-Location ..\nSet-Location ~", arti: "Pindah folder (alias cd): ke path, ke induk, ke folder pengguna. Path berspasi diapit kutip." },
    { bentuk: "Get-ChildItem path\nGet-ChildItem -Force -Recurse -Filter *.csv -Name", arti: "Isi folder (alias ls, dir, gci): tersembunyi, sampai subfolder, disaring nama, nama saja." },
    { bentuk: "Test-Path path", arti: "True kalau berkas atau folder itu ada." },
    { kelompok: "Mengelola berkas", bentuk: "New-Item -ItemType Directory -Path path -Force\nNew-Item -ItemType File -Path path", arti: "Membuat folder atau berkas. -Force pada berkas yang ada mengosongkannya." },
    { bentuk: "Copy-Item asal tujuan -Recurse", arti: "Menyalin. Berkas tujuan ditimpa tanpa bertanya; folder berisi butuh -Recurse." },
    { bentuk: "Move-Item asal tujuan\nRename-Item path nama-baru", arti: "Memindah, atau mengganti nama saja." },
    { bentuk: "Remove-Item path -WhatIf\nRemove-Item path -Recurse -Force", arti: "Coba dulu dengan -WhatIf. Penghapusan tidak bisa dibatalkan." },
    { kelompok: "Isi berkas dan pipa", bentuk: "Set-Content -Path berkas -Value teks", arti: "Menulis ke berkas dan menimpa isinya." },
    { bentuk: "Get-Content berkas\nGet-Content berkas -TotalCount n\nGet-Content berkas -Tail n", arti: "Seluruh isi, n baris pertama, atau n baris terakhir. Alias cat, gc, type." },
    { bentuk: "Select-String -Path berkas -Pattern pola\nSelect-String ... -SimpleMatch -CaseSensitive -NotMatch -Context n", arti: "Mencari baris. Bawaannya tidak membedakan huruf besar kecil dan membaca pola sebagai regular expression." },
    { bentuk: "perintah1 | perintah2", arti: "Pipa: hasil kiri menjadi masukan kanan, dalam bentuk objek." },
    { bentuk: "... | Where-Object sifat -EQ nilai\n... | Where-Object sifat -GT angka", arti: "Menyaring objek. Saring sebelum Select-Object membuang sifatnya." },
    { bentuk: "... | Select-Object -Property a, b\n... | Select-Object -First n", arti: "Memilih sifat, atau n objek pertama." },
    { bentuk: "... | Measure-Object", arti: "Menghitung objek yang masuk (Count)." },
    { bentuk: "Import-Csv berkas", arti: "CSV menjadi objek. Semua nilai dibaca sebagai teks." },
    { bentuk: "... | Group-Object kolom\n... | Sort-Object kolom -Descending\n... | Get-Member", arti: "Mengelompokkan, mengurutkan, dan melihat sifat apa saja yang dimiliki objek." },
    { bentuk: "perintah > berkas\nperintah >> berkas\nperintah | Out-File -FilePath berkas -Encoding utf8", arti: "Menimpa, menambah, atau menulis dengan encoding yang jelas." },
    { kelompok: "Variabel, PATH, dan skrip", bentuk: "$nama = nilai", arti: "Menyimpan nilai di variabel PowerShell." },
    { bentuk: "$env:NAMA\n$env:NAMA = \"nilai\"\n$env:PATH -split ';'", arti: "Membaca dan mengatur variabel lingkungan, hanya untuk jendela itu dan program anaknya." },
    { bentuk: "powershell.exe -NoProfile -Command 'perintah'", arti: "Menjalankan PowerShell baru sebagai program anak. PowerShell 7 memakai pwsh.exe." },
    { bentuk: ".\\skrip.ps1", arti: "Menjalankan skrip di direktori kerja. Awalan .\\ wajib." },
    { bentuk: "Get-ExecutionPolicy -List\nSet-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser", arti: "Melihat dan mengubah aturan jalannya skrip." },
    { bentuk: "$LASTEXITCODE\n$?\nexit angka", arti: "Kode keluar program terakhir, berhasil tidaknya perintah terakhir, dan keluar dengan kode tertentu." },
    { bentuk: "if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }", arti: "Meneruskan kegagalan program luar. Tanpa ini skrip bisa tercatat sukses." },
    { kelompok: "Mengambil data dari web", bentuk: "Invoke-WebRequest -Uri URL -UseBasicParsing\nInvoke-WebRequest -Uri URL -OutFile berkas -UseBasicParsing", arti: "Meminta isi URL, atau menyimpannya. Balasan 404 dan 500 menjadi error." },
    { bentuk: "curl.exe -fsSL -o berkas URL\ncurl.exe -I URL\ncurl.exe -sS -o NUL -w \"%{http_code}\" URL", arti: "Unduh yang gagal dengan kode 22 saat server error; hanya keterangan balasan; hanya kode status." },
    { kelompok: "bash di Linux", bentuk: "pwd\ncd folder\nls -a\nmkdir -p folder", arti: "Folder sekarang, pindah, isi folder termasuk yang tersembunyi, buat folder.", lain: true },
    { bentuk: "cp -r asal tujuan\nmv asal tujuan\nrm -r folder", arti: "Salin, pindah atau ganti nama, hapus.", lain: true },
    { bentuk: "cat berkas\nhead -n 5 berkas\ngrep -n -i pola berkas", arti: "Baca, baca awal, cari. grep membedakan huruf besar kecil tanpa -i.", lain: true },
    { bentuk: "export NAMA=nilai\necho $?\nchmod +x skrip.sh\n./skrip.sh", arti: "Atur variabel, lihat kode keluar, beri izin jalan, jalankan skrip.", lain: true },
    { kelompok: "WSL", bentuk: "wsl --install\nwsl --status\nwsl --list --verbose", arti: "Memasang WSL, melihat bawaannya, dan daftar distribusi.", lain: true },
  ],
  tsql: [],
  summary: [
    "Terminal adalah jendela perintah; shell (PowerShell, bash) yang membaca dan menjalankan perintahnya. Windows 11 membawa Windows PowerShell 5.1; PowerShell 7 dipasang terpisah sebagai <code>pwsh.exe</code>.",
    "Cmdlet berpola Kata-kerja-Kata-benda, diikuti parameter berawalan <code>-</code> dan argumennya. <code>Get-Help</code>, <code>Get-Command</code>, dan tombol Tab membantu menemukan perintah.",
    "Path absolut ditulis lengkap dari drive; path relatif dihitung dari direktori kerja (<code>.</code> folder saat ini, <code>..</code> folder induk, <code>~</code> folder pengguna).",
    "<code>New-Item</code>, <code>Copy-Item</code>, <code>Move-Item</code>, <code>Rename-Item</code>, <code>Remove-Item</code> mengelola berkas. Sebelum menghapus, jalankan dengan <code>-WhatIf</code> dan pakai path absolut.",
    "<code>Get-Content</code> membaca berkas, <code>Select-String</code> mencari teks (tanpa membedakan huruf besar/kecil), dan pipa <code>|</code> mengalirkan objek ke perintah berikutnya.",
    "<code>&gt;</code> menimpa, <code>&gt;&gt;</code> menambah. Encoding bawaannya berbeda antara PowerShell 5.1 dan 7, jadi pakai <code>Out-File -Encoding utf8</code> untuk berkas data.",
    "<code>$env:NAMA</code> membaca dan mengatur variabel lingkungan untuk sesi itu saja. PATH berisi folder tempat program dicari, dipisah <code>;</code> di Windows dan <code>:</code> di Linux.",
    "Kode keluar 0 berarti berhasil. Di PowerShell lihat <code>$LASTEXITCODE</code>; di bash lihat <code>$?</code>. Bash membedakan huruf besar/kecil di nama berkas dan memakai <code>/</code>.",
    "<code>Import-Csv</code> membaca CSV sebagai objek; <code>Where-Object</code>, <code>Group-Object</code>, dan <code>Sort-Object</code> mengolahnya. Semua nilainya teks.",
    "Skrip <code>.ps1</code> ditolak selama execution policy <code>Restricted</code>; <code>RemoteSigned</code> pada tingkat pengguna mengizinkan skrip buatan sendiri.",
    "<code>Invoke-WebRequest -UseBasicParsing</code> mengambil isi URL. Untuk <code>curl.exe</code>, tambahkan <code>-f</code> supaya balasan error menjadi kegagalan.",
    "WSL menjalankan Linux di Windows. Periksa dengan <code>wsl --status</code> dan <code>wsl -l -v</code>.",
  ],
  drills,
};
