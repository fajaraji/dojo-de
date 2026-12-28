// Bagian tools: bekerja di server Linux.
// Perintah olah teks dan skrip impor.sh dijalankan di Git Bash (Git 2.56, bash 5.3) terhadap berkas buatan
// dari 19 pesanan 21 September 2024. Log impor.log karangan. Fakta lain: docs/riset/2026-12-28-sumber-tools-05.md.
import { drills } from "./soal/tools-05.js";

const bash = (code, extra = {}) => ({ lang: "shell", linux: true, code, ...extra });

export default {
  id: "tools-05",
  part: "tools",
  title: "Bekerja di server Linux: ssh, izin berkas, pipa, cron, dan skrip bash",
  topik: "ssh, ssh-keygen, scp, rsync, chmod, chown, sudo, grep, awk, sed, find, tar, nohup, tmux, ps, df, systemctl, journalctl, apt, curl, jq, skrip bash, cron",
  lead: "Impor pesanan TokoKita berjalan di server Linux dan mati jam dua pagi. Di bab ini kamu masuk ke server itu hanya dengan alamat dan kunci, menemukan penyebabnya, menulis skrip bash yang berhenti dengan jujur saat gagal, lalu menjadwalkannya.",
  minutes: 190,
  goals: [
    "Masuk ke server dengan <code>ssh</code> memakai pasangan kunci, dan memendekkan perintahnya lewat <code>~/.ssh/config</code>.",
    "Membaca <code>ls -l</code>, menjelaskan izin <code>755</code> dan <code>640</code>, dan memperbaiki <code>Permission denied</code> dengan <code>chmod</code> atau <code>chown</code>.",
    "Mencari penyebab kegagalan di berkas log dengan <code>less</code>, <code>tail</code>, dan <code>grep</code>.",
    "Menghitung ringkasan langsung dari CSV dengan <code>cut</code>, <code>sort</code>, <code>uniq</code>, <code>wc</code>, dan <code>awk</code>.",
    "Menulis skrip bash dengan argumen, fungsi, <code>set -euo pipefail</code>, kode keluar, dan log.",
    "Menjadwalkan skrip dengan cron tanpa terjebak zona waktu dan <code>PATH</code>.",
    "Memeriksa proses, ruang disk, memori, dan layanan di server.",
  ],
  terms: [
    { term: "server", def: "Komputer yang menyala terus untuk menjalankan program bagi orang atau program lain, biasanya tanpa layar dan tanpa tetikus." },
    { term: "ssh", def: "Cara masuk ke komputer lain lewat jaringan dan mengetik perintah di sana. Seluruh percakapannya disandikan (dienkripsi)." },
    { term: "kunci publik", def: "Separuh pasangan kunci SSH yang boleh dibagikan. Ditaruh di server, di berkas <code>~/.ssh/authorized_keys</code>." },
    { term: "kunci pribadi", def: "Separuh pasangan kunci SSH yang tetap di laptopmu dan tidak pernah dikirim ke siapa pun." },
    { term: "root", def: "Pengguna di Linux yang boleh melakukan apa saja." },
    { term: "skrip", def: "Berkas berisi deretan perintah yang dijalankan sekaligus." },
    { term: "shebang", def: "Baris pertama skrip yang diawali <code>#!</code>, menyebut program yang menjalankan isinya." },
    { term: "proses", def: "Program yang sedang berjalan. Setiap proses punya nomor yang disebut PID." },
    { term: "cron", def: "Program di Linux yang menjalankan perintah pada jam yang ditentukan." },
    { term: "crontab", def: "Daftar jadwal cron milik satu pengguna. Juga nama perintah untuk melihat dan mengubahnya." },
    { term: "layanan", def: "Program yang berjalan di belakang layar terus-menerus, misalnya database. Di Linux banyak distribusi mengurusnya dengan systemd." },
    { term: "paket", def: "Bungkusan program yang dipasang lewat pengelola paket seperti <code>apt</code>." },
  ],
  introduces: [],
  sections: [
    {
      title: "Impor mati jam dua pagi, dan kamu cuma punya alamat dan kunci",
      topik: "ssh, ssh-keygen, kunci publik",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Data engineer senior, chat</b><p>The nightly import failed at 2 AM. The box is pipeline@203.0.113.10. Send me your public key and I'll add it.</p></blockquote>
<p><i>Box</i> di sini berarti komputer: sebuah <b>server</b>, komputer yang menyala terus tanpa layar. Kata kuncinya <i>public key</i>: ia minta kunci publikmu, bukan kata sandi. Kunci apa itu, dijelaskan sekarang.</p>
<p>Untuk masuk ke server dipakai <b>SSH</b> (<i>Secure Shell</i>): kamu mengetik di laptop, perintahnya berjalan di server, dan percakapannya disandikan. Cara masuk yang lazim memakai sepasang kunci. <b>Kunci pribadi</b> tetap di laptopmu. <b>Kunci publik</b> ditaruh di server. Server menguji apakah kamu memegang pasangan dari kunci publik yang ia simpan, tanpa kunci pribadimu pernah dikirim.</p>
<p>Buat pasangan kunci di PowerShell atau Git Bash:</p>`,
        { lang: "shell", code: `ssh-keygen -t ed25519 -C "laptop kerja"`, note: "<code>-t ed25519</code> memilih jenis kunci (tulis selalu, supaya tidak bergantung pada bawaan versimu). <code>-C</code> menempel catatan supaya kunci mudah dikenali." },
        `<p><code>ssh-keygen</code> bertanya nama berkas (tekan Enter untuk bawaan) dan <i>passphrase</i>, yaitu kata sandi pembuka kunci pribadi. Isi saja. Passphrase yang lupa tidak bisa dipulihkan, kamu harus membuat kunci baru.</p>
<div class="tw"><table class="t"><tr><th>Berkas</th><th>Isinya</th><th>Boleh dikirim?</th></tr>
<tr><td><code>~/.ssh/id_ed25519</code></td><td>kunci pribadi</td><td>tidak, ke siapa pun</td></tr>
<tr><td><code>~/.ssh/id_ed25519.pub</code></td><td>kunci publik, satu baris</td><td>ya</td></tr></table></div>
<p><code>~</code> berarti folder penggunamu. Kirim isi berkas <code>.pub</code> ke rekanmu. Ia menambahkannya ke <code>~/.ssh/authorized_keys</code> di server. Kalau kamu sudah bisa masuk dengan password, perintah <code>ssh-copy-id -i ~/.ssh/id_ed25519.pub pengguna@server</code> mengerjakan penambahan itu. Perintah ini ada di Git Bash; OpenSSH bawaan Windows, yang dipakai PowerShell, tidak menyertakannya.</p>
<p>Sesudah itu:</p>`,
        bash(`ssh pipeline@203.0.113.10
ssh -i ~/.ssh/id_ed25519 -p 2222 pipeline@203.0.113.10
ssh pipeline@203.0.113.10 "df -h"`, { note: "Baris pertama bentuk biasa: <code>pengguna@alamat</code>. <code>-i</code> memilih berkas kunci, <code>-p</code> nomor port (pintu layanan di server, bawaannya 22). Baris ketiga menjalankan satu perintah di server lalu keluar. Keluar dari sesi dengan <code>exit</code>." }),
        `<p>Saat pertama kali masuk, ssh menampilkan <i>fingerprint</i> (sidik jari kunci milik server) dan bertanya apakah dilanjutkan. Cocokkan dengan sidik jari dari rekanmu. Jawaban <code>yes</code> menyimpannya di <code>~/.ssh/known_hosts</code>. Kalau kelak ssh memperingatkan bahwa kunci server <b>berubah</b>, berhenti dan tanyakan: bisa jadi server dipasang ulang, bisa jadi ada yang menyamar.</p>
<p>Supaya tidak mengetik alamat panjang, beri nama pendek di laptop:</p>`,
        { lang: "file", filename: "~/.ssh/config", code: `Host tokokita
    HostName 203.0.113.10
    User pipeline
    Port 22
    IdentityFile ~/.ssh/id_ed25519`, note: "Sekarang cukup <code>ssh tokokita</code>. Alamat 203.0.113.10 di bab ini alamat contoh, bukan server sungguhan." },
        `<aside class="jebak"><p>Kalau ssh tetap meminta password atau menolak, dua penyebab yang sering: kunci publik belum ada di <code>authorized_keys</code>, atau izinnya terlalu longgar. ssh mengabaikan kunci pribadi yang bisa dibaca orang lain, dan server menolak <code>authorized_keys</code>, folder <code>.ssh</code>, atau folder rumah yang bisa ditulis orang lain. <code>ssh -v tokokita</code> menampilkan langkah-langkahnya.</p></aside>`,
      ],
      cek: {
        q: "Rekanmu minta \"kunci SSH-mu\" supaya bisa memberimu akses ke server. Berkas mana yang kamu kirim?",
        opsi: [
          { t: "<code>id_ed25519.pub</code>", benar: true, kenapa: "Berakhiran <code>.pub</code>: kunci publik, memang untuk ditaruh di server." },
          { t: "<code>id_ed25519</code>", kenapa: "Itu kunci pribadi. Siapa pun yang memegangnya (dan tahu passphrase-nya) bisa menyamar sebagai kamu." },
          { t: "<code>known_hosts</code>", kenapa: "Itu daftar sidik jari server yang pernah kamu datangi, bukan kuncimu." },
        ],
      },
      latihan: ["tools-05-01", "tools-05-02"],
    },
    {
      title: "Sudah masuk. Aku di mana, dan ada apa di sini?",
      topik: "whoami, pwd, ls -l, find",
      isi: [
        `<p>Layar menampilkan <code>pipeline@server:~$</code>: nama pengguna, nama komputer, folder sekarang. Kamu sudah mengenal <code>pwd</code>, <code>ls</code>, dan <code>cd</code> dari <a href="#tools-01">bab terminal</a>. Di server ditambah <code>whoami</code> (aku masuk sebagai siapa) dan <code>ls -l</code> (daftar panjang).</p>`,
        bash(`whoami
cd ~/tokokita
ls -la`, { keluaran: `pipeline
total 24
drwxr-xr-x 5 pipeline pipeline 4096 Sep 21 16:12 .
drwxr-x--- 4 pipeline pipeline 4096 Sep 20 15:58 ..
-rw------- 1 pipeline pipeline   38 Sep 20 16:00 .env
drwxr-xr-x 2 pipeline pipeline 4096 Sep 22 01:55 data
-rwxr-xr-x 1 pipeline pipeline  812 Sep 20 16:00 impor.sh
drwxr-xr-x 2 root     root     4096 Sep 21 16:12 keluar
drwxr-xr-x 2 pipeline pipeline 4096 Sep 20 16:00 logs`, note: "Contoh bentuk keluaran di server, bukan rekaman. <code>-l</code> menampilkan rincian, <code>-a</code> ikut menampilkan nama yang diawali titik. <code>.</code> adalah folder ini, <code>..</code> folder di atasnya." }),
        `<p>Satu baris dibaca dari kiri:</p>
<pre>-rwxr-xr-x   1   pipeline   pipeline   812    Sep 20 16:00   impor.sh
│└───┬───┘       │          │          │      │              └ nama
│    │           │          │          │      └ terakhir diubah
│    │           │          │          └ ukuran (byte)
│    │           │          └ grup pemilik
│    │           └ pemilik
│    └ izin
└ jenis: - berkas, d folder, l tautan</pre>
<p>Angka sesudah izin adalah jumlah tautan ke berkas itu; jarang kamu perlukan. Perhatikan <code>keluar</code>: pemiliknya <code>root</code>, padahal yang lain <code>pipeline</code>. Catat dulu.</p>
<p>Kalau kamu tidak tahu berkasnya ada di folder mana, pakai <code>find</code>. Bentuknya <code>find tempat syarat</code>:</p>`,
        bash(`find . -name '*.csv'
find . -type d
find logs -type f -mtime +7`, { keluaran: `./data/pesanan_2024-09-21.csv`, note: "Keluaran di atas dari perintah pertama, dijalankan di folder latihan yang hanya punya satu CSV. <code>-type d</code> hanya folder, <code>-type f</code> hanya berkas. <code>-mtime +7</code> berarti terakhir diubah paling sedikit 8 hari lalu: umur berkas dihitung per 24 jam penuh, sisanya dibuang, lalu dicari yang lebih dari 7. Berguna untuk mencari log lama." }),
        `<aside class="jebak"><p>Beri tanda kutip pada pola: <code>-name '*.csv'</code>. Tanpa kutip, shell lebih dulu mengganti <code>*.csv</code> dengan nama berkas yang cocok di folder sekarang, dan <code>find</code> menerima hal yang lain dari yang kamu tulis.</p></aside>`,
      ],
      cek: {
        q: "Baris <code>ls -l</code> berbunyi <code>drwxr-xr-x 2 root root 4096 Sep 21 16:12 keluar</code>. Apa itu <code>keluar</code>?",
        opsi: [
          { t: "Folder milik pengguna root", benar: true, kenapa: "Huruf pertama <code>d</code> berarti folder, dan kolom pemilik berisi <code>root</code>." },
          { t: "Berkas milik pengguna root", kenapa: "Berkas biasa diawali <code>-</code>, bukan <code>d</code>." },
          { t: "Folder yang boleh diubah siapa saja", kenapa: "Huruf <code>w</code> hanya ada di tiga huruf pertama, milik pemilik." },
        ],
      },
      latihan: ["tools-05-03"],
    },
    {
      title: "rwx itu apa, dan dari mana angka 755?",
      topik: "rwx, 755, 640",
      isi: [
        `<p>Sembilan huruf izin dibaca tiga-tiga. Tiga pertama untuk <b>pemilik</b>, tiga berikutnya untuk anggota <b>grup</b> pemilik, tiga terakhir untuk <b>orang lain</b>.</p>
<pre>-  r w x   r - x   r - x
   pemilik grup    lain</pre>
<p>Arti setiap huruf berbeda untuk berkas dan folder:</p>
<div class="tw"><table class="t"><tr><th>Huruf</th><th>Di berkas</th><th>Di folder</th></tr>
<tr><td><code>r</code> (read)</td><td>membaca isinya</td><td>melihat daftar namanya</td></tr>
<tr><td><code>w</code> (write)</td><td>mengubah isinya</td><td>membuat dan menghapus berkas di dalamnya</td></tr>
<tr><td><code>x</code> (execute)</td><td>menjalankannya sebagai program</td><td>mengakses berkas di dalamnya</td></tr>
<tr><td><code>-</code></td><td colspan="2">tidak diberi izin itu</td></tr></table></div>
<p>Setiap huruf juga punya angka: <code>r</code> = 4, <code>w</code> = 2, <code>x</code> = 1. Jumlahkan per kelompok, dan tiga kelompok menjadi tiga angka:</p>
<pre>rwx = 4+2+1 = 7
rw- = 4+2   = 6
r-x = 4  +1 = 5
r-- = 4     = 4
--- =         0

rwx r-x r-x  →  755
rw- r-- ---  →  640</pre>
<div class="tw"><table class="t"><tr><th>Angka</th><th>Siapa bisa apa</th><th>Biasanya untuk</th></tr>
<tr><td><code>755</code></td><td>pemilik semua; yang lain baca dan jalankan</td><td>skrip dan folder</td></tr>
<tr><td><code>644</code></td><td>pemilik baca-ubah; yang lain baca</td><td>berkas biasa</td></tr>
<tr><td><code>640</code></td><td>pemilik baca-ubah; grup baca; orang lain tidak</td><td>data yang hanya untuk satu tim</td></tr>
<tr><td><code>600</code></td><td>hanya pemilik</td><td>kunci pribadi, <code>.env</code></td></tr></table></div>
<p>Membaca berkas di dalam folder butuh dua izin: <code>x</code> di setiap folder sepanjang jalannya, dan <code>r</code> di berkasnya. Itu sebabnya berkas berizin 644 tetap bisa ditolak kalau folder di atasnya tidak memberimu <code>x</code>.</p>
<aside class="jebak"><p><code>chmod 777</code> (semua orang boleh semua) sering muncul sebagai "obat" di forum. Errornya hilang, tetapi sekarang pengguna mana pun di server bisa mengubah skripmu, dan skrip itu akan dijalankan atas namamu.</p></aside>`,
      ],
      cek: {
        q: "Berkas data harus bisa diubah pemiliknya, dibaca anggota grupnya, dan tidak bisa dibuka orang lain. Angka mana?",
        opsi: [
          { t: "<code>640</code>", benar: true, kenapa: "6 = baca dan ubah, 4 = baca, 0 = tidak ada izin." },
          { t: "<code>644</code>", kenapa: "Angka ketiga 4 berarti orang lain masih bisa membaca." },
          { t: "<code>460</code>", kenapa: "Urutannya pemilik, grup, lain. Ini memberi grup izin ubah dan pemilik hanya baca." },
        ],
      },
      latihan: ["tools-05-04", "tools-05-05"],
    },
    {
      title: "Permission denied: folder itu milik siapa?",
      topik: "chmod, chown, sudo",
      isi: [
        `<p>Folder <code>keluar</code> berizin <code>drwxr-xr-x</code> milik <code>root</code>. Skrip impor berjalan sebagai <code>pipeline</code>, yang di sini termasuk "orang lain": boleh melihat dan masuk, tetapi tidak boleh membuat berkas. Kemungkinan kemarin sore seseorang membuat ulang folder itu dengan hak root.</p>
<p>Dua alat untuk memperbaiki izin. <code>chmod</code> mengubah <b>izin</b>:</p>`,
        bash(`chmod 640 data/pesanan_2024-09-21.csv
chmod u+x impor.sh
chmod go-rwx .env`, { note: "Bentuk angka menetapkan ketiga kelompok sekaligus. Bentuk huruf hanya menambah (<code>+</code>) atau mencabut (<code>-</code>) untuk <code>u</code> (pemilik), <code>g</code> (grup), <code>o</code> (orang lain), atau <code>a</code> (semua). <code>-R</code> menerapkannya ke seluruh isi folder." }),
        `<p><code>chown</code> mengubah <b>pemilik</b>, ditulis <code>pemilik:grup</code>. Mengganti pemilik butuh hak root, dan kamu meminjamnya dengan <code>sudo</code> (menjalankan satu perintah sebagai pengguna lain, bawaannya root):</p>`,
        bash(`sudo -l
sudo chown -R pipeline:pipeline keluar
ls -ld keluar`, { keluaran: `drwxr-xr-x 2 pipeline pipeline 4096 Sep 21 16:12 keluar`, note: "Keluaran contoh bentuk dari baris terakhir. <code>sudo -l</code> menampilkan apa saja yang boleh kamu jalankan dengan sudo. <code>ls -ld</code> menampilkan folder itu sendiri, bukan isinya." }),
        `<p><code>sudo</code> meminta password <i>kamu</i> (bukan password root), lalu mengingatnya beberapa menit (bawaannya 5, bisa diatur lain di server itu). Kalau kamu tidak diberi hak sudo, perintahnya ditolak, dan percobaan itu bisa tercatat. Minta ke pengurus server, sertakan perintah persisnya.</p>
<div class="tw"><table class="t"><tr><th>Gejala</th><th>Periksa</th><th>Obat</th></tr>
<tr><td><code>./impor.sh: Permission denied</code></td><td>ada <code>x</code>?</td><td><code>chmod u+x impor.sh</code></td></tr>
<tr><td>gagal menulis berkas</td><td>pemilik dan <code>w</code> folder</td><td><code>chown</code> atau <code>chmod</code> foldernya</td></tr>
<tr><td>gagal membaca berkas</td><td><code>r</code> berkas, <code>x</code> setiap folder</td><td><code>chmod</code> yang kurang saja</td></tr></table></div>
<aside class="jebak"><p>Jangan jalankan skrip harian dengan <code>sudo</code> "supaya pasti bisa". Berkas yang dibuatnya menjadi milik root, dan besok pagi skrip yang berjalan sebagai <code>pipeline</code> tidak bisa menimpanya. Itu persis bentuk kegagalan di bab ini.</p></aside>
<p>Catatan untuk latihan di Windows: di Git Bash pada laptop penulis, <code>chmod 600</code> pada sebuah berkas tidak mengubah apa pun (izinnya tetap <code>644</code>), karena berkasnya tersimpan di sistem berkas Windows. Latih izin di Linux, misalnya Codespaces.</p>`,
      ],
      cek: {
        q: "Skrip yang berjalan sebagai <code>pipeline</code> gagal membuat berkas di folder <code>drwxr-xr-x root root</code>. Perbaikan mana yang paling sempit dan bertahan?",
        opsi: [
          { t: "<code>sudo chown -R pipeline:pipeline keluar</code>", benar: true, kenapa: "Folder kembali milik pengguna yang memang menulisinya, tanpa membuka akses ke orang lain." },
          { t: "<code>sudo chmod 777 keluar</code>", kenapa: "Bisa menulis, tetapi semua pengguna di server juga bisa menghapus isinya." },
          { t: "Jalankan skripnya dengan <code>sudo</code> setiap malam", kenapa: "Berkas hasil menjadi milik root dan masalah yang sama muncul lagi, sambil memberi skrip hak penuh." },
        ],
      },
      latihan: ["tools-05-06"],
    },
    {
      title: "Log-nya panjang. Buka bagian yang mana?",
      topik: "less, head, tail -f, nano, vim",
      isi: [
        `<p>Skrip impor menulis <b>log</b> (catatan kejadian) ke <code>logs/impor.log</code>. Jangan membukanya dengan penyunting. Mulai dari ujung, karena yang terbaru ada di bawah:</p>`,
        bash(`head -n 4 data/pesanan_2024-09-21.csv
tail -n 2 logs/impor.log`, { keluaran: `order_id,jam,channel,status,ongkir,kota
104483,00:59,android,completed,18000,Jakarta
104484,08:11,web,completed,18000,Padang
104485,09:53,android,completed,12000,Jakarta
2024-09-22 02:00:04 ERROR tidak bisa menulis keluar/ringkasan.csv: Permission denied
2024-09-22 02:00:04 ERROR impor gagal kode=1`, note: "<code>head -n 4</code> menampilkan 4 baris pertama: empat baris teratas keluaran adalah judul kolom dan tiga pesanan. Dua baris terakhir keluaran dari <code>tail -n 2</code>. Itu penyebab kegagalan jam dua: menulis ke <code>keluar</code> ditolak." }),
        `<p><code>-n</code> mengatur jumlah barisnya (bawaan 10). <code>tail -f logs/impor.log</code> menampilkan ujung berkas lalu <b>menunggu</b>: setiap baris baru langsung muncul. Pakai saat menjalankan ulang impor di jendela lain. Keluar dengan <code>Ctrl+C</code>. Kalau log diganti berkas baru tiap hari dengan nama sama, pakai <code>tail -F</code> supaya ikut pindah.</p>
<p>Untuk menjelajah berkas besar tanpa memuatnya ke penyunting, pakai <code>less</code>:</p>
<div class="tw"><table class="t"><tr><th>Tombol di less</th><th>Gunanya</th></tr>
<tr><td>spasi, <code>b</code></td><td>maju, mundur satu layar</td></tr>
<tr><td><code>G</code>, <code>g</code></td><td>ke akhir, ke awal</td></tr>
<tr><td><code>/ERROR</code> lalu <code>n</code></td><td>cari ke bawah, lanjut ke temuan berikutnya</td></tr>
<tr><td><code>F</code></td><td>ikuti baris baru, seperti <code>tail -f</code></td></tr>
<tr><td><code>q</code></td><td>keluar</td></tr></table></div>
<h3>Kalau berkas harus diubah</h3>
<p>Di server tidak ada VS Code yang terbuka. Ada <code>nano</code> dan <code>vim</code>:</p>
<div class="tw"><table class="t"><tr><th>Mau</th><th>nano</th><th>vim</th></tr>
<tr><td>mulai mengetik</td><td>langsung</td><td><code>i</code></td></tr>
<tr><td>simpan dan keluar</td><td><code>Ctrl+O</code>, Enter, <code>Ctrl+X</code></td><td><code>Esc</code>, <code>:wq</code>, Enter</td></tr>
<tr><td>keluar tanpa menyimpan</td><td><code>Ctrl+X</code>, lalu <code>N</code></td><td><code>Esc</code>, <code>:q!</code>, Enter</td></tr></table></div>
<p><code>nano</code> menampilkan tombolnya di bawah layar (<code>^</code> berarti Ctrl). <code>vim</code> punya mode: saat baru terbuka, huruf yang kamu ketik dibaca sebagai perintah. Kalau mendadak "terjebak" di vim, itu <code>Esc</code> lalu <code>:q!</code>.</p>
<aside class="kerja"><p>Skrip di server sebaiknya berubah lewat Git, bukan diedit di tempat. Perubahan langsung di server tidak punya riwayat dan hilang saat kode dikirim ulang.</p></aside>`,
      ],
      cek: {
        q: "Kamu ingin melihat baris log yang muncul <i>selagi</i> impor berjalan ulang. Perintah mana?",
        opsi: [
          { t: "<code>tail -f logs/impor.log</code>", benar: true, kenapa: "<code>-f</code> menunggu dan menampilkan setiap baris baru." },
          { t: "<code>head -f logs/impor.log</code>", kenapa: "<code>head</code> membaca awal berkas, sedangkan baris baru ada di akhir." },
          { t: "<code>tail -n 100 logs/impor.log</code>", kenapa: "Menampilkan 100 baris terakhir sekali saja, lalu selesai." },
        ],
      },
      latihan: ["tools-05-07"],
    },
    {
      title: "Sejak kapan error ini muncul?",
      topik: "grep",
      isi: [
        `<p>Rekanmu bertanya: baru tadi malam, atau sudah berkali-kali? Di berkas ribuan baris, mata tidak bisa diandalkan. <code>grep pola berkas</code> mencetak baris yang memuat pola.</p>`,
        bash(`grep -n ERROR logs/impor.log`, { keluaran: `10:2024-09-22 02:00:04 ERROR tidak bisa menulis keluar/ringkasan.csv: Permission denied
11:2024-09-22 02:00:04 ERROR impor gagal kode=1`, note: "<code>-n</code> menambahkan nomor baris. Hanya baris 10 dan 11, keduanya dari satu kejadian: berkas latihan ini berisi tiga kali jalan (20, 21, dan 22 September), dan cuma yang terakhir gagal." }),
        `<p>Lihat juga peringatan, dan baris di sekitarnya:</p>`,
        bash(`grep -E 'ERROR|WARNING' logs/impor.log
grep -B1 -A1 WARNING logs/impor.log`, { keluaran: `2024-09-21 02:00:03 WARNING kota kosong order_id=104480
2024-09-22 02:00:04 ERROR tidak bisa menulis keluar/ringkasan.csv: Permission denied
2024-09-22 02:00:04 ERROR impor gagal kode=1
2024-09-21 02:00:01 INFO mulai impor tanggal=2024-09-20
2024-09-21 02:00:03 WARNING kota kosong order_id=104480
2024-09-21 02:00:04 INFO baris dibaca=17`, note: "Tiga baris pertama dari <code>-E</code> (pola diperluas, <code>|</code> berarti atau). Tiga baris berikutnya: <code>-B1</code> satu baris sebelum, <code>-A1</code> satu baris sesudah." }),
        `<div class="tw"><table class="t"><tr><th>Opsi</th><th>Gunanya</th></tr>
<tr><td><code>-i</code></td><td>abaikan huruf besar-kecil</td></tr>
<tr><td><code>-v</code></td><td>balik: baris yang <b>tidak</b> cocok</td></tr>
<tr><td><code>-c</code></td><td>hanya jumlah baris yang cocok</td></tr>
<tr><td><code>-r</code></td><td>cari di semua berkas dalam folder</td></tr>
<tr><td><code>-q</code></td><td>diam; yang dipakai hanya kode keluarnya (untuk skrip)</td></tr></table></div>
<p>Di berkas ini <code>grep -c INFO</code> mencetak 8 dan <code>grep -v INFO</code> menyisakan 3 baris: satu WARNING dan dua ERROR, total 11 baris.</p>
<aside class="jebak"><p>Log server sering dipecah dan dimampatkan per hari (<code>impor.log.1.gz</code>). <code>grep</code> pada berkas <code>.gz</code> tidak membaca isinya. Pakai <code>zgrep</code> dengan opsi yang sama.</p></aside>`,
      ],
      cek: {
        q: "Kamu menjalankan <code>grep error logs/impor.log</code> dan tidak ada keluaran sama sekali, padahal ada baris ERROR. Perbaikan paling tepat?",
        opsi: [
          { t: "<code>grep -i error logs/impor.log</code>", benar: true, kenapa: "<code>grep</code> membedakan huruf besar-kecil; <code>-i</code> mengabaikannya." },
          { t: "<code>grep -v error logs/impor.log</code>", kenapa: "<code>-v</code> membalik saringan: semua baris tanpa \"error\" kecil, yaitu seluruh berkas." },
          { t: "<code>grep -n error logs/impor.log</code>", kenapa: "<code>-n</code> hanya menambah nomor baris; pencariannya tetap membedakan huruf." },
        ],
      },
      latihan: ["tools-05-08"],
    },
    {
      title: "Berapa pesanan per channel, tanpa database?",
      topik: "|, wc, cut, sort, uniq",
      isi: [
        `<p>Sebelum menjalankan ulang impor, kamu ingin tahu berkas masukannya masuk akal. Di server ini tidak ada klien database, hanya CSV. Mulai dengan menghitung barisnya:</p>`,
        bash(`wc -l data/pesanan_2024-09-21.csv`, { keluaran: `20 data/pesanan_2024-09-21.csv`, note: "<code>wc -l</code> menghitung baris: 20, yaitu 1 judul kolom dan 19 pesanan." }),
        `<p>Untuk pertanyaan per channel, gabungkan beberapa alat kecil dengan tanda <code>|</code> (<b>pipa</b>): keluaran perintah kiri menjadi masukan perintah kanan.</p>`,
        { judul: "Membangun pipanya satu per satu", langkah: [
          { t: "<p><code>tail -n +2 data/pesanan_2024-09-21.csv</code> membuang judul kolom: <code>+2</code> berarti mulai dari baris ke-2.</p>" },
          { t: "<p><code>| cut -d, -f3</code> mengambil kolom ke-3 saja. <code>-d,</code> pemisahnya koma, <code>-f3</code> kolom ketiga (channel). Isinya kini 19 baris: android, web, ios.</p>" },
          { t: "<p><code>| sort</code> mengurutkan, supaya nilai yang sama berdampingan.</p>" },
          { t: "<p><code>| uniq -c</code> menggabungkan baris kembar yang <b>berdampingan</b> dan menulis jumlahnya.</p>" },
          { t: "<p><code>| sort -rn</code> mengurutkan lagi: <code>-n</code> menurut angka, <code>-r</code> dari terbesar.</p>" },
        ] },
        bash(`tail -n +2 data/pesanan_2024-09-21.csv | cut -d, -f3 | sort | uniq -c | sort -rn`, { keluaran: `      8 web
      8 android
      3 ios`, note: "8 + 8 + 3 = 19 pesanan." }),
        `<p>Cocokkan dengan database, sumber berkas itu:</p>`,
        { tabel: "select channel, count(*) from app.orders where order_ts >= '2024-09-21' and order_ts < '2024-09-22' group by channel order by 2 desc, 1 desc", judul: "Pesanan 21 September 2024 per channel", kolom: ["Channel", "Pesanan"] },
        `<p>Variasi yang sering dipakai pada kolom kota (ke-6): <code>sort -u | wc -l</code> menghitung nilai berbeda (11 kota), dan <code>sort | uniq -d</code> hanya menampilkan yang muncul lebih dari sekali (Bandung, Depok, Jakarta, Medan, Tangerang). Cara yang sama menemukan <code>order_id</code> ganda.</p>
<aside class="jebak"><p><code>cut -d,</code> hanya memotong di setiap koma. Nilai yang memuat koma, misalnya <code>"Jl. Melati, No. 5"</code>, akan terbelah. Untuk CSV seperti itu pakai alat yang mengerti tanda kutip, bukan <code>cut</code>.</p></aside>`,
      ],
      cek: {
        q: "Seorang rekan menulis <code>cut -d, -f3 pesanan.csv | uniq -c</code> (tanpa <code>sort</code>). Apa yang terjadi?",
        opsi: [
          { t: "Nilai sama bisa muncul di beberapa baris hitungan", benar: true, kenapa: "<code>uniq</code> hanya membandingkan baris yang berdampingan, jadi web, android, web dihitung terpisah." },
          { t: "Error, karena <code>uniq</code> menolak masukan acak", kenapa: "Tidak ada error. Hasilnya diam-diam salah, dan itu lebih berbahaya." },
          { t: "Hasilnya sama, hanya urutannya berbeda", kenapa: "Jumlahnya juga terpecah, bukan cuma urutan." },
        ],
      },
      latihan: ["tools-05-09", "tools-05-10"],
    },
    {
      title: "Ongkirnya sekalian dijumlahkan",
      topik: "awk, sed",
      isi: [
        `<p>Tim keuangan menambahkan: berapa ongkir pesanan yang selesai? <code>cut</code> tidak bisa menjumlahkan. <code>awk</code> bisa: ia membaca baris demi baris, memecahnya menjadi kolom <code>$1</code>, <code>$2</code>, dan seterusnya, lalu menjalankan aturan berbentuk <code>syarat {tindakan}</code>.</p>`,
        bash(`awk -F, 'NR>1 && $4=="completed" {n++; total+=$5} END {print n, total}' data/pesanan_2024-09-21.csv`, { keluaran: `15 193000`, note: "15 pesanan selesai dengan ongkir Rp193.000." }),
        `<p>Dibaca per potongan: <code>-F,</code> pemisah kolom koma. <code>NR</code> nomor baris, jadi <code>NR&gt;1</code> melewati judul. <code>$4=="completed"</code> syarat status. <code>n++</code> menambah satu, <code>total+=$5</code> menambah ongkir. Blok <code>END</code> berjalan sekali sesudah baris terakhir.</p>
<p>awk juga bisa mengelompokkan, dengan daftar berkunci:</p>`,
        bash(`awk -F, 'NR>1 {ongkir[$3]+=$5} END {for (c in ongkir) print c, ongkir[c]}' data/pesanan_2024-09-21.csv | sort`, { keluaran: `android 99000
ios 27000
web 109000`, note: "Semua status, per channel. Urutan <code>for (c in ...)</code> tidak dijamin, karena itu disambung <code>| sort</code>." }),
        `<p>Alat kedua, <code>sed</code>, mengubah atau memilih baris saat lewat:</p>`,
        bash(`sed -n '2,3p' data/pesanan_2024-09-21.csv
sed 's/,returned,/,dikembalikan,/' data/pesanan_2024-09-21.csv | grep -c dikembalikan`, { keluaran: `104483,00:59,android,completed,18000,Jakarta
104484,08:11,web,completed,18000,Padang
3`, note: "<code>-n '2,3p'</code>: cetak hanya baris 2 sampai 3. <code>s/lama/baru/</code>: ganti teks; tambahkan <code>g</code> di ujung untuk semua kemunculan di satu baris, bukan hanya yang pertama. Berkas aslinya tidak berubah." }),
        `<div class="tw"><table class="t"><tr><th>Kebutuhan</th><th>Alat</th></tr>
<tr><td>cari baris</td><td><code>grep</code></td></tr>
<tr><td>ambil kolom</td><td><code>cut</code></td></tr>
<tr><td>syarat per kolom, menjumlah</td><td><code>awk</code></td></tr>
<tr><td>ganti teks, potong rentang baris</td><td><code>sed</code></td></tr>
<tr><td>aturan rumit atau CSV bertanda kutip</td><td>program tersendiri dalam bahasa pemrograman</td></tr></table></div>
<aside class="jebak"><p><code>sed -i</code> menulis perubahan langsung ke berkas asli. Jalankan dulu tanpa <code>-i</code>, baca hasilnya, atau pakai <code>sed -i.bak</code> yang menyimpan salinan.</p></aside>`,
      ],
      cek: {
        q: "Kamu menulis <code>awk -F, '$5&gt;=15000 {print $1}'</code> untuk mencari ongkir besar, dan baris pertama keluarannya <code>order_id</code>. Kenapa?",
        opsi: [
          { t: "Judul kolom ikut diperiksa sebagai data", benar: true, kenapa: "<code>ongkir</code> bukan angka, jadi dibandingkan sebagai teks dan lolos. Tambahkan <code>NR&gt;1 &&</code>." },
          { t: "<code>print</code> selalu mencetak judul dulu", kenapa: "awk tidak punya pengertian judul kolom; ia memperlakukan setiap baris sama." },
          { t: "<code>-F,</code> salah, seharusnya titik koma", kenapa: "Pemisahnya memang koma; pesanan lain terbaca benar." },
        ],
      },
      latihan: ["tools-05-11"],
    },
    {
      title: "Penjadwal bilang berhasil, padahal gagal",
      topik: ">, >>, 2>&1, &&, $?, kode keluar",
      isi: [
        `<p>Sebelum menulis skrip, pahami dua hal: ke mana tulisan sebuah program pergi, dan bagaimana ia melapor berhasil atau gagal.</p>
<p>Setiap program punya dua saluran keluaran: keluaran biasa (nomor 1) dan pesan error (nomor 2). Keduanya tampil di layar, tetapi bisa dipisah:</p>
<div class="tw"><table class="t"><tr><th>Tulisan</th><th>Artinya</th></tr>
<tr><td><code>&gt; berkas</code></td><td>keluaran biasa ke berkas, isi lama ditimpa</td></tr>
<tr><td><code>&gt;&gt; berkas</code></td><td>ditambahkan di akhir</td></tr>
<tr><td><code>2&gt; berkas</code></td><td>pesan error saja ke berkas</td></tr>
<tr><td><code>&gt;&gt; berkas 2&gt;&amp;1</code></td><td>keduanya ke berkas yang sama</td></tr>
<tr><td><code>2&gt; /dev/null</code></td><td>buang pesan error (<code>/dev/null</code> tempat sampah)</td></tr></table></div>
<p>Urutannya berpengaruh, karena dibaca dari kiri ke kanan:</p>`,
        bash(`ls /nihil > hasil.txt 2>&1
ls /nihil 2>&1 > hasil2.txt`, { keluaran: `ls: cannot access '/nihil': No such file or directory`, note: "Baris pertama tidak mencetak apa pun: errornya ikut masuk berkas. Keluaran di atas dari baris kedua: saat <code>2&gt;&amp;1</code> dibaca, saluran 1 masih layar, jadi error tetap ke layar dan <code>hasil2.txt</code> kosong." }),
        `<h3>Kode keluar</h3>
<p>Setiap perintah selesai dengan sebuah angka, <b>kode keluar</b> (<i>exit code</i>): 0 berhasil, selain itu gagal. Di bash, angka perintah terakhir ada di <code>$?</code>.</p>`,
        bash(`grep -q ERROR logs/impor.log
echo $?
grep -q ERROR logs/impor.log && echo "ada error"
grep -q PANIC logs/impor.log || echo "tidak ada PANIC"`, { keluaran: `0
ada error
tidak ada PANIC`, note: "<code>a && b</code>: b hanya jalan kalau a berhasil. <code>a || b</code>: b hanya jalan kalau a gagal." }),
        `<div class="tw"><table class="t"><tr><th>Kode</th><th>Biasanya berarti</th></tr>
<tr><td>0</td><td>berhasil</td></tr>
<tr><td>1, 2, …</td><td>gagal, artinya ditentukan programnya</td></tr>
<tr><td>126</td><td>berkas ketemu tetapi tidak bisa dijalankan</td></tr>
<tr><td>127</td><td>perintah tidak ditemukan</td></tr>
<tr><td>128 + N</td><td>dihentikan sinyal nomor N, misalnya 137 = dipaksa mati (sinyal 9)</td></tr>
<tr><td>255 dari <code>ssh</code></td><td>ssh-nya sendiri gagal, misalnya tidak bisa tersambung</td></tr></table></div>
<p>Penjadwal, yaitu program yang menjalankan skripmu pada jam tertentu, hanya melihat angka ini. Skrip yang mencetak "ERROR" lalu selesai dengan 0 dianggap berhasil.</p>`,
      ],
      cek: {
        q: "Skrip dijalankan penjadwal dengan <code>./impor.sh &gt; impor.out</code>. Saat gagal, <code>impor.out</code> tidak memuat pesan errornya. Kenapa?",
        opsi: [
          { t: "Pesan error lewat saluran 2, yang tidak dialihkan", benar: true, kenapa: "<code>&gt;</code> hanya mengalihkan saluran 1. Tambahkan <code>2&gt;&amp;1</code> sesudahnya." },
          { t: "<code>&gt;</code> menimpa pesan error dengan keluaran biasa", kenapa: "Error tidak pernah masuk berkas itu, jadi tidak ada yang tertimpa." },
          { t: "Berkas baru ditulis kalau kode keluarnya 0", kenapa: "Berkas diisi selagi program berjalan, apa pun kode keluarnya." },
        ],
      },
      latihan: ["tools-05-12"],
    },
    {
      title: "Perintah yang sama tiap malam: jadikan skrip",
      topik: "#!, $1, if, for, fungsi",
      isi: [
        `<p>Skrip <code>impor.sh</code> yang ada di server ditulis terburu-buru dan tetap lanjut walau satu langkahnya gagal. Kamu menulisnya ulang dari nol di berkas percobaan <code>ringkas.sh</code>. <b>Skrip</b> adalah perintah yang disimpan di berkas, supaya tidak diketik ulang dan salah ketik tiap malam. Versi paling sederhana:</p>`,
        { lang: "file", filename: "ringkas.sh (versi 1)", code: `#!/usr/bin/env bash
tanggal="$1"
berkas="data/pesanan_$tanggal.csv"
awk -F, 'NR>1 && $4=="completed" {n++; o+=$5} END {print n, o}' "$berkas"`, note: "Baris pertama disebut <b>shebang</b>: program apa yang menjalankan berkas ini. <code>#!/usr/bin/env bash</code> mencari bash di PATH; <code>#!/bin/bash</code> menunjuk satu lokasi tetap." },
        bash(`chmod u+x ringkas.sh
./ringkas.sh 2024-09-21`, { keluaran: `15 193000`, note: "<code>$1</code> argumen pertama, di sini <code>2024-09-21</code>. <code>$0</code> nama skrip, <code>$#</code> jumlah argumen, <code>\"$@\"</code> semua argumen." }),
        `<p>Tiga aturan penulisan bash yang sering membuat orang tersandung. Tidak boleh ada spasi di sekitar <code>=</code> (<code>tanggal = "x"</code> dibaca sebagai perintah bernama tanggal). Nilai dibaca dengan <code>$</code>. Selalu beri kutip ganda, <code>"$berkas"</code>, supaya path berspasi tidak terbelah. <code>$(perintah)</code> diganti dengan keluaran perintah itu, misalnya <code>hari="$(date +%F)"</code>.</p>
<p>Sekarang tambahkan penjagaan, <b>fungsi</b> (kelompok perintah yang diberi nama, dipanggil seperti perintah biasa), dan <b>perulangan</b> <code>for</code> (mengulang perintah untuk setiap nilai dalam daftar):</p>`,
        { lang: "file", filename: "ringkas.sh (versi 2)", code: `#!/usr/bin/env bash
ringkas() {
  local berkas="data/pesanan_$1.csv"
  if [ ! -f "$berkas" ]; then
    echo "berkas tidak ada: $berkas" >&2
    return 3
  fi
  awk -F, 'NR>1 && $4=="completed" {n++; o+=$5} END {print n, o}' "$berkas"
}

if [ "$#" -eq 0 ]; then
  echo "pemakaian: $0 TANGGAL..." >&2
  exit 2
fi

for tanggal in "$@"; do
  ringkas "$tanggal"
done`, note: "<code>>&2</code> mengirim pesan ke saluran error. <code>return</code> keluar dari fungsi dengan kode; <code>exit</code> mengakhiri seluruh skrip. <code>local</code> membuat variabel yang hanya berlaku di fungsi itu." },
        `<div class="tw"><table class="t"><tr><th>Syarat di <code>[ ]</code></th><th>Benar kalau</th></tr>
<tr><td><code>[ -f "$b" ]</code>, <code>[ -d "$d" ]</code></td><td>berkas ada, folder ada</td></tr>
<tr><td><code>[ -z "$x" ]</code></td><td>teks kosong</td></tr>
<tr><td><code>[ "$a" = "$b" ]</code></td><td>teks sama</td></tr>
<tr><td><code>[ "$n" -eq 0 ]</code>, <code>-gt</code>, <code>-lt</code></td><td>angka sama, lebih besar, lebih kecil</td></tr>
<tr><td><code>!</code> di depan</td><td>kebalikannya</td></tr></table></div>
<p>Spasi di dalam kurung wajib: <code>[</code> adalah nama perintah, jadi <code>[-f</code> tidak dikenali. Periksa tulisan skrip tanpa menjalankannya dengan <code>bash -n ringkas.sh</code>, dan lihat setiap perintah yang dijalankan dengan <code>bash -x ringkas.sh 2024-09-21</code>.</p>
<aside class="jebak"><p>Skrip yang ditulis di Windows bisa berakhir baris CRLF (dua karakter), bukan LF. Bash di Linux tidak menganggap karakter tambahan itu sebagai spasi, sehingga ikut menjadi bagian kata dan muncul error aneh yang memuat <code>\\r</code>. Git Bash di laptop penulis menjalankannya tanpa keluhan, jadi kesalahan ini baru tampak di server. Simpan skrip dengan akhir baris LF (pilihan di pojok kanan bawah VS Code).</p></aside>`,
      ],
      cek: {
        q: "Skrip berisi <code>tanggal = \"$1\"</code> (ada spasi di sekitar <code>=</code>). Apa yang terjadi?",
        opsi: [
          { t: "Bash mencari perintah bernama <code>tanggal</code>", benar: true, kenapa: "Dengan spasi, kata pertama dibaca sebagai nama perintah, sisanya argumennya." },
          { t: "Variabel terisi, spasinya diabaikan", kenapa: "Bash memisahkan kata di setiap spasi; penugasan harus menempel." },
          { t: "Variabel terisi teks dengan spasi di depan", kenapa: "Tidak ada penugasan yang terjadi sama sekali." },
        ],
      },
      latihan: ["tools-05-13", "tools-05-14"],
    },
    {
      title: "Skrip yang berhenti saat ada yang salah",
      topik: "set -euo pipefail, trap, log",
      isi: [
        `<p>Secara bawaan bash terus jalan walau satu perintah gagal. Kalau <code>awk</code> gagal lalu skrip menulis "selesai", penjadwal senang dan laporan pagi berisi berkas kosong. Satu baris di awal skrip, <code>set -euo pipefail</code>, mengubahnya:</p>`,
        `<div class="tw"><table class="t"><tr><th>Pengaturan</th><th>Akibatnya</th></tr>
<tr><td><code>set -e</code></td><td>berhenti saat perintah gagal</td></tr>
<tr><td><code>set -u</code></td><td>berhenti saat memakai variabel yang belum diisi</td></tr>
<tr><td><code>set -o pipefail</code></td><td>pipa dianggap gagal kalau salah satu bagiannya gagal</td></tr></table></div>`,
        bash(`bash -c 'false | true; echo $?'
bash -c 'set -o pipefail; false | true; echo $?'
bash -c 'set -e; false; echo lanjut'
echo $?`, { keluaran: `0
1
1`, note: "<code>false</code> perintah yang selalu gagal. Tanpa pipefail pipanya melapor 0. Dengan <code>set -e</code>, kata <code>lanjut</code> tidak pernah tercetak dan kode keluarnya 1." }),
        `<p>Sekarang skrip utuhnya, dengan log berwaktu:</p>`,
        { lang: "file", filename: "impor.sh", code: `#!/usr/bin/env bash
set -Eeuo pipefail

dir="$(cd "$(dirname "$0")" && pwd)"
log="$dir/logs/impor.log"

catat() {
  echo "$(date '+%F %T') $1 $2" | tee -a "$log"
}
trap 'catat ERROR "gagal di baris $LINENO"' ERR

proses() {
  local tanggal="$1"
  local berkas="$dir/data/pesanan_$tanggal.csv"
  if [ ! -f "$berkas" ]; then
    catat ERROR "berkas tidak ada: $berkas"
    return 3
  fi
  awk -F, 'NR>1 && $4=="completed" {n[$3]++; o[$3]+=$5}
    END {for (c in n) print c "," n[c] "," o[c]}' "$berkas" |
    sort > "$dir/keluar/ringkasan.tmp"
  mv "$dir/keluar/ringkasan.tmp" "$dir/keluar/ringkasan_$tanggal.csv"
  catat INFO "selesai tanggal=$tanggal"
}

if [ "$#" -eq 0 ]; then
  echo "pemakaian: $0 TANGGAL..." >&2
  exit 2
fi

mkdir -p "$dir/keluar"
for tanggal in "$@"; do
  proses "$tanggal"
done`, note: "<code>dir</code> berisi folder tempat skrip berada, jadi skrip bisa dipanggil dari mana pun. <code>tee -a</code> menulis ke layar sekaligus menambahkan ke berkas log. <code>trap '...' ERR</code> menjalankan perintah saat terjadi kegagalan; <code>-E</code> membuatnya berlaku juga di dalam fungsi. Hasil ditulis ke berkas sementara lalu dipindah, supaya tidak pernah ada ringkasan setengah jadi." },
        bash(`./impor.sh 2024-09-21
cat keluar/ringkasan_2024-09-21.csv
./impor.sh 2024-09-30
echo $?`, { keluaran: `2026-12-28 10:31:37 INFO selesai tanggal=2024-09-21
android,6,78000
ios,3,27000
web,6,88000
2026-12-28 10:31:38 ERROR berkas tidak ada: /home/pipeline/tokokita/data/pesanan_2024-09-30.csv
2026-12-28 10:31:38 ERROR gagal di baris 33
3`, note: "Direkam di Git Bash; folder di depannya diganti <code>/home/pipeline/tokokita</code> supaya mudah dibaca. 6 + 3 + 6 = 15 pesanan selesai. Tanggal tanpa berkas menghasilkan kode 3, dan baris 33 adalah panggilan <code>proses</code>." }),
        `<p><code>set -e</code> punya lubang yang perlu kamu hafal. Ia <b>tidak</b> menghentikan skrip untuk perintah yang gagal di syarat <code>if</code> atau <code>while</code>, di kiri <code>&&</code> atau <code>||</code>, sesudah <code>!</code>, atau di bagian pipa selain yang terakhir (kecuali pipefail). Dan <code>local x=$(perintah_gagal)</code> melapor berhasil, karena yang dinilai adalah <code>local</code>-nya. Tulis <code>local x</code> di satu baris, <code>x=$(perintah)</code> di baris berikutnya.</p>
<aside class="kerja"><p>Kode keluar yang berbeda (2 salah pakai, 3 berkas tidak ada) menolong orang yang jaga malam tahu penyebabnya tanpa membuka kode. Tulis daftarnya di komentar atas skrip.</p></aside>`,
      ],
      cek: {
        q: "Skrip ber-<code>set -e</code> tanpa pipefail menjalankan <code>cut -d, -f3 tidakada.csv | sort &gt; hasil.txt</code> lalu <code>echo selesai</code>. Apa yang terjadi?",
        opsi: [
          { t: "Tercetak selesai, <code>hasil.txt</code> kosong", benar: true, kenapa: "Kode pipa diambil dari <code>sort</code>, yang berhasil mengurutkan masukan kosong." },
          { t: "Skrip berhenti di baris pipa", kenapa: "Itu terjadi kalau pipefail dinyalakan." },
          { t: "Skrip berhenti tanpa membuat <code>hasil.txt</code>", kenapa: "Berkas tujuan dibuat begitu pipa mulai, apa pun hasil <code>cut</code>." },
        ],
      },
      latihan: ["tools-05-15", "tools-05-16"],
    },
    {
      title: "Jalankan sendiri setiap jam dua",
      topik: "cron, crontab, PATH, zona waktu",
      isi: [
        `<p>Skripnya sudah jujur. Sekarang biar server yang menjalankannya. <b>cron</b> membaca daftar jadwal tiap pengguna, disebut <b>crontab</b>: <code>crontab -e</code> mengubah, <code>crontab -l</code> menampilkan, <code>crontab -r</code> menghapus <i>seluruhnya</i>.</p>
<pre>┌ menit (0-59)
│ ┌ jam (0-23)
│ │ ┌ tanggal (1-31)
│ │ │ ┌ bulan (1-12)
│ │ │ │ ┌ hari (0-7; 0 dan 7 = Minggu)
│ │ │ │ │
0 2 * * *  perintah</pre>
<div class="tw"><table class="t"><tr><th>Jadwal</th><th>Artinya</th></tr>
<tr><td><code>0 2 * * *</code></td><td>setiap hari 02.00</td></tr>
<tr><td><code>*/15 * * * *</code></td><td>setiap 15 menit</td></tr>
<tr><td><code>30 6 * * 1-5</code></td><td>Senin sampai Jumat 06.30</td></tr>
<tr><td><code>0 1 1,15 * *</code></td><td>tanggal 1 dan 15, 01.00</td></tr>
<tr><td><code>@daily</code>, <code>@reboot</code></td><td>tengah malam; sekali sesudah server menyala</td></tr></table></div>
<p>Kalau kolom tanggal <b>dan</b> hari sama-sama diisi, job jalan saat <b>salah satunya</b> cocok: <code>0 1 1 * 1</code> berarti tanggal 1 <i>atau</i> setiap Senin.</p>
<p>Tiga jebakan, dan jadwal impor kita menyentuh ketiganya:</p>
<ul><li><b>Lingkungan yang miskin.</b> cron menjalankan perintah dengan <code>sh</code>, bukan terminalmu, dan tidak membaca <code>.bashrc</code> seperti terminal. <code>PATH</code>-nya bisa jauh lebih pendek. Skrip yang jalan di tanganmu bisa gagal dengan "command not found". Tulis path lengkap, atau isi <code>PATH=</code> di atas crontab.</li>
<li><b>Tanda persen.</b> Di crontab, <code>%</code> yang tidak diberi <code>\\</code> diubah menjadi baris baru. <code>date +%F</code> harus ditulis <code>date +\\%F</code>.</li>
<li><b>Zona waktu.</b> Jadwal dibaca menurut zona waktu server. Menurut manual cron di Debian, zona waktu per pengguna tidak didukung: menulis <code>TZ=Asia/Jakarta</code> di crontab hanya mengubah lingkungan perintah, bukan jamnya.</li></ul>
<p>Misalkan server memakai UTC dan tim ingin 02.00 WIB (UTC+7). Jadwalnya 19.00 UTC, hari sebelumnya. Lalu "kemarin" harus dihitung menurut Jakarta:</p>`,
        { judul: "Saat cron jalan 19.00 UTC tanggal 21 September", banding: [
          { nama: "date biasa (UTC)", t: "<p>Di server, sekarang tanggal <b>21</b>. \"Kemarin\" = <b>20 September</b>. Salah: yang diinginkan data tanggal 21.</p>" },
          { nama: "TZ=Asia/Jakarta date", t: "<p>Di Jakarta, sekarang sudah <b>22</b> pukul 02.00. \"Kemarin\" = <b>21 September</b>. Benar.</p>" },
        ] },
        { lang: "file", filename: "crontab -e", code: `PATH=/usr/local/bin:/usr/bin:/bin
0 19 * * * /home/pipeline/tokokita/impor.sh "$(TZ=Asia/Jakarta date -d yesterday +\\%F)" >> /home/pipeline/tokokita/logs/cron.log 2>&1`, note: "Path lengkap, <code>%</code> diberi <code>\\</code>, dan kedua saluran masuk <code>cron.log</code>. Tanpa pengalihan, cron mencoba mengirim keluaran lewat email server, yang sering tidak dibaca siapa pun." },
        `<p>Untuk menguji lingkungan cron, jadwalkan sekali <code>env > /tmp/env-cron.txt</code> setiap menit, baca hasilnya, lalu hapus. Selain itu, server Inggris yang memakai waktu London bergeser satu jam saat BST (<a href="#sql-21">bab zona waktu</a>), dan jam antara 01.00 dan 02.00 bisa terlewat atau terulang. Cron di Debian menanganinya untuk job berjam tetap: yang terlewat dijalankan sesudahnya, dan yang terulang tidak dijalankan dua kali. Penjadwal lain belum tentu begitu, jadi simpan server di UTC kalau bisa.</p>
<p>Kalau satu jalan belum selesai saat jadwal berikutnya tiba, cron tetap menjalankan yang baru. Pastikan skrip aman diulang (di sini: hasil ditimpa per tanggal).</p>`,
      ],
      cek: {
        q: "Server memakai UTC. Tim di Jakarta ingin job jalan 06.00 WIB setiap hari. Baris mana?",
        opsi: [
          { t: "<code>0 23 * * *</code>", benar: true, kenapa: "06.00 WIB = 23.00 UTC hari sebelumnya." },
          { t: "<code>0 13 * * *</code>", kenapa: "Itu menambah 7 jam, padahal UTC di belakang WIB; hasilnya 20.00 WIB." },
          { t: "<code>0 6 * * *</code>", kenapa: "Jam itu dibaca sebagai UTC, yaitu 13.00 WIB." },
        ],
      },
      latihan: ["tools-05-17", "tools-05-18"],
    },
    {
      title: "Impor ulangnya 40 menit, wifi-mu putus",
      topik: "nohup, tmux, ps, kill, top",
      isi: [
        `<p>Kamu memuat ulang satu bulan penuh lewat ssh. Saat koneksi putus, program yang menempel pada sesi itu bisa ikut dihentikan. Dua cara melepaskannya.</p>`,
        bash(`nohup ./impor.sh 2024-09-21 > ulang.log 2>&1 &
jobs`, { keluaran: `[1]+  Running                    nohup sleep 30 > nohup-uji.log 2>&1 &`, note: "Keluaran di atas direkam dengan perintah pengganti <code>sleep 30</code>, jadi namanya berbeda dari perintahmu. <code>nohup</code> membuat program mengabaikan sinyal putus. <code>&</code> di akhir menjalankannya di latar belakang (kamu bisa langsung mengetik perintah lain); <code>nohup</code> tidak melakukannya sendiri. Tanpa pengalihan, keluarannya masuk <code>nohup.out</code>." }),
        `<p><b>tmux</b> lebih nyaman: ia membuat sesi terminal yang hidup di server, terlepas dari koneksimu.</p>
<div class="tw"><table class="t"><tr><th>Perintah</th><th>Gunanya</th></tr>
<tr><td><code>tmux new -s impor</code></td><td>sesi baru bernama impor</td></tr>
<tr><td><code>Ctrl+b</code> lalu <code>d</code></td><td>lepaskan; programnya tetap jalan</td></tr>
<tr><td><code>tmux ls</code></td><td>daftar sesi</td></tr>
<tr><td><code>tmux attach -t impor</code></td><td>sambung lagi</td></tr></table></div>
<h3>Apakah masih jalan?</h3>`,
        bash(`ps -ef | grep impor
ps aux
kill 4821
kill -9 4821`, { note: "<code>ps -ef</code> (atau <code>ps aux</code>) menampilkan semua proses beserta <b>PID</b>, nomor prosesnya. 4821 hanya contoh. <code>kill</code> mengirim sinyal <code>TERM</code>, permintaan berhenti yang memberi program kesempatan beres-beres. <code>kill -9</code> mengirim <code>KILL</code>, yang tidak bisa ditangkap, jadi berkas sementara bisa tertinggal. Pakai hanya kalau <code>TERM</code> tidak mempan." }),
        `<p><code>ps</code> memberi potret sekali. <code>top</code> menampilkan proses yang sedang memakai mesin dan diperbarui terus, jadi cocok saat server terasa lambat dan kamu belum tahu penyebabnya. Di dalam <code>top</code>, tekan <code>P</code> untuk urut menurut pemakaian CPU (prosesor), <code>M</code> menurut memori, dan <code>q</code> untuk keluar. Catat PID proses teratas sebelum memutuskan apa pun.</p>
<aside class="jebak"><p>Jalankan <code>ps</code> sebelum mengulang job yang "macet". Dua impor yang berjalan bersamaan menulis ke berkas sementara yang sama.</p></aside>`,
      ],
      cek: {
        q: "Kamu akan menjalankan proses 2 jam lewat ssh dan ingin menutup laptop, lalu melihat layarnya lagi nanti. Pilihan paling pas?",
        opsi: [
          { t: "Jalankan di dalam <code>tmux</code>, lalu lepaskan", benar: true, kenapa: "Sesi tetap hidup di server dan bisa disambung lagi dengan layar yang sama." },
          { t: "Tambahkan <code>&</code> di akhir perintah saja", kenapa: "Itu hanya memindahkan ke latar belakang; belum tentu selamat saat sesi berakhir, dan layarnya tidak bisa disambung." },
          { t: "Jalankan dengan <code>sudo</code>", kenapa: "Hak root tidak berkaitan dengan bertahan sesudah koneksi putus." },
        ],
      },
      latihan: ["tools-05-19"],
    },
    {
      title: "Jangan-jangan disknya penuh?",
      topik: "df -h, du -sh, free -h, tar, gzip",
      isi: [
        `<p>Kalau errornya <code>No space left on device</code>, izin bukan masalahnya. Tiga perintah menjawab: disk mana yang penuh, folder mana yang gemuk, dan memori cukup atau tidak.</p>`,
        bash(`df -h
du -sh logs data
free -h`, { note: "<code>-h</code> di ketiganya menulis ukuran dalam K, M, G supaya mudah dibaca." }),
        `<ul><li><code>df -h</code>: ruang per sistem berkas (per disk atau partisi). Lihat kolom <code>Use%</code> dan <code>Avail</code>.</li>
<li><code>du -sh logs data</code>: ukuran folder yang kamu sebut; <code>-s</code> membuat satu baris per folder, tanpa rincian isinya. Jalankan setelah <code>df -h</code> menunjuk disk yang penuh.</li>
<li><code>free -h</code>: memori, bukan disk. Yang dibaca kolom <code>available</code>, perkiraan memori yang masih bisa dipakai program baru, bukan kolom <code>free</code>.</li></ul>`,
        `<p>Log lama sering menjadi penyebab. Sebelum menghapus, mampatkan. Berkas hasil mampatan juga butuh ruang, jadi kalau disknya sudah penuh, tulis hasilnya ke disk lain yang masih lega (lihat <code>df -h</code>) atau salin dulu ke komputer lain:</p>`,
        bash(`tar -czf cadangan.tar.gz data logs
tar -tzf cadangan.tar.gz`, { keluaran: `data/
data/pesanan_2024-09-21.csv
logs/
logs/impor.log`, note: "<code>tar</code> membungkus banyak berkas jadi satu; <code>-z</code> sekalian memampatkannya dengan gzip. <code>-c</code> buat, <code>-t</code> lihat daftar isi, <code>-x</code> buka, <code>-f</code> nama berkas. Buka ke folder lain dengan <code>tar -xzf cadangan.tar.gz -C /tmp/pulih</code> (foldernya harus sudah ada)." }),
        bash(`gzip -c data/pesanan_2024-09-21.csv > pesanan.csv.gz
gzip -l pesanan.csv.gz`, { keluaran: `         compressed        uncompressed  ratio uncompressed_name
                358                 842  62.4% pesanan.csv`, note: "<code>gzip</code> memampatkan <i>satu</i> berkas. <code>gzip berkas</code> mengganti aslinya dengan <code>berkas.gz</code>; <code>-c</code> menulis ke keluaran sehingga aslinya utuh. Di sini 842 byte menjadi 358. Kolom <code>ratio</code> menghitung penghematan pada isinya saja, tanpa catatan kecil yang ditambahkan gzip seperti nama berkas, jadi sedikit lebih besar daripada kalau kamu menghitung dari dua ukuran itu. <code>gunzip</code> membukanya, <code>zcat</code> membaca tanpa membuka." }),
        `<aside class="jebak"><p>Uji isi arsip dengan <code>-t</code> sebelum menghapus aslinya. Arsip yang tidak pernah dicoba belum tentu cadangan.</p></aside>`,
      ],
      cek: {
        q: "<code>df -h</code> menunjukkan disk 100% terpakai. Langkah berikutnya?",
        opsi: [
          { t: "Cari folder terbesar dengan <code>du -sh</code>", benar: true, kenapa: "Temukan dulu apa yang memakan ruang, baru putuskan apa yang aman dibuang." },
          { t: "Jalankan <code>free -h</code> lalu matikan proses", kenapa: "<code>free</code> mengukur memori, bukan disk." },
          { t: "Hapus seluruh folder <code>logs</code>", kenapa: "Kamu belum tahu itu penyebabnya, dan log mungkin dibutuhkan untuk mencari penyebab." },
        ],
      },
      latihan: ["tools-05-20"],
    },
    {
      title: "Database-nya sendiri jalan atau tidak?",
      topik: "systemctl, journalctl, apt, sudo",
      isi: [
        `<p>Impor berikutnya mengisi PostgreSQL di server yang sama. Database berjalan sebagai <b>layanan</b>: program latar belakang yang di banyak distribusi Linux (varian Linux, misalnya Ubuntu dan Debian) diurus <b>systemd</b>. Perintahnya <code>systemctl</code>.</p>`,
        bash(`systemctl status postgresql
systemctl is-active postgresql
sudo systemctl restart postgresql
sudo systemctl enable postgresql`, { note: "<code>status</code> menampilkan keadaan dan beberapa baris log terakhir. <code>is-active</code> berguna di skrip: kode keluarnya 0 kalau jalan. <code>start</code>, <code>stop</code>, <code>restart</code> berlaku sekarang. <code>enable</code> dan <code>disable</code> mengatur apakah menyala otomatis saat server dihidupkan, tanpa menyalakan atau mematikannya sekarang. Nama layanan bisa berbeda antar server. Di Debian dan Ubuntu, <code>postgresql</code> hanya pembungkus: ia bisa terbaca jalan walau databasenya mati. Lihat database aslinya dengan <code>pg_lsclusters</code> atau <code>systemctl status postgresql@16-main</code> (angkanya mengikuti versimu)." }),
        `<p>Log layanan dikumpulkan di jurnal systemd, dibaca dengan <code>journalctl</code>:</p>`,
        bash(`journalctl -u postgresql -n 50
journalctl -u postgresql --since "2024-09-22 01:50" -p err
journalctl -u postgresql -f`, { note: "<code>-u</code> memilih layanan, <code>-n</code> jumlah baris terakhir, <code>--since</code> mulai waktu tertentu, <code>-p err</code> hanya tingkat error dan yang lebih parah, <code>-f</code> mengikuti. Jurnal sistem hanya terbuka untuk root atau anggota grup seperti <code>adm</code> dan <code>systemd-journal</code>. Untuk PostgreSQL di Debian dan Ubuntu, pesan error databasenya ada di folder <code>/var/log/postgresql/</code>." }),
        `<h3>Alat yang belum terpasang</h3>
<p>Di Debian dan Ubuntu, program dipasang sebagai <b>paket</b> dengan <code>apt</code>:</p>`,
        bash(`sudo apt update
sudo apt install jq
sudo apt upgrade
sudo apt remove jq`, { note: "<code>update</code> hanya mengunduh <i>daftar</i> paket terbaru. <code>upgrade</code> memasang versi baru paket yang sudah ada. <code>install</code> memasang, <code>remove</code> membuang (sebagian berkas pengaturan tertinggal). Di dalam skrip, dokumentasinya menyarankan <code>apt-get</code> karena perilaku <code>apt</code> bisa berubah antar versi." }),
        `<aside class="kerja"><p>Di server produksi (yang dipakai sungguhan), <code>upgrade</code> dan <code>restart</code> biasanya lewat jadwal dan persetujuan. Tanyakan sebelum menyalakan ulang database yang dipakai orang lain.</p></aside>`,
      ],
      cek: {
        q: "Kamu ingin PostgreSQL menyala sendiri setiap server dihidupkan, dan juga menyala sekarang. Apa yang dibutuhkan?",
        opsi: [
          { t: "<code>enable</code> dan <code>start</code>", benar: true, kenapa: "<code>enable</code> untuk saat boot, <code>start</code> untuk sekarang." },
          { t: "<code>enable</code> saja", kenapa: "Itu tidak menyalakan layanan sekarang." },
          { t: "<code>start</code> saja", kenapa: "Sesudah server dihidupkan ulang, layanan belum tentu menyala." },
        ],
      },
      latihan: ["tools-05-21"],
    },
    {
      title: "Ambil berkasnya, dan tanyai API-nya",
      topik: "scp, rsync, curl, jq",
      isi: [
        `<p>Rekanmu minta log gagal semalam di laptopnya. <code>scp</code> menyalin lewat ssh. Jalankan dari <b>laptop</b>; sisi server ditulis <code>nama:path</code>:</p>`,
        bash(`scp tokokita:tokokita/logs/impor.log .
scp data/pesanan_2024-09-21.csv tokokita:tokokita/data/
scp -r tokokita:tokokita/logs ./logs-server`, { note: "Bentuknya <code>scp sumber tujuan</code>. Titik = folder sekarang. <code>-r</code> menyalin folder, <code>-p</code> mempertahankan waktu ubah dan izin. Untuk port lain pakai <code>-P</code> (huruf besar, beda dengan <code>ssh -p</code>)." }),
        `<p><code>rsync</code> lebih pintar untuk folder yang disalin berulang: berkas yang ukuran dan waktu ubahnya sama dilewati.</p>`,
        bash(`rsync -avzn data/ tokokita:tokokita/data/
rsync -avz data/ tokokita:tokokita/data/`, { note: "<code>-a</code> mempertahankan izin, waktu, dan isi folder, <code>-v</code> menyebut apa yang dikirim, <code>-z</code> memampatkan selama pengiriman, <code>-n</code> hanya berpura-pura. Garis miring di ujung <code>data/</code> berarti <i>isi</i> folder; tanpa garis miring, folder <code>data</code> itu sendiri dibuat di dalam tujuan. <code>--delete</code> menghapus di tujuan apa yang tidak ada di sumber, jadi selalu coba dengan <code>-n</code> dulu. <code>rsync</code> tidak ada di Git Bash pada laptop penulis." }),
        `<h3>curl dan jq</h3>
<p><code>curl</code> (sudah dipakai di <a href="#tools-01">bab terminal</a>) sering diberi skrip untuk memanggil API, yaitu pintu program ke program lewat web:</p>`,
        bash(`curl -fsS -H "Authorization: Bearer $API_TOKEN" https://api.example.com/orders -o orders.json`, { note: "<code>-f</code> gagal (kode keluar bukan 0) pada error HTTP, <code>-sS</code> diam kecuali error, <code>-H</code> menambah header (keterangan tambahan di permintaan), <code>-o</code> menyimpan ke berkas. Token diambil dari variabel lingkungan, tidak ditulis di skrip. Alamatnya contoh." }),
        `<p>Balasannya sering berupa JSON (teks berisi pasangan nama dan nilai, dibungkus kurung kurawal). <code>jq</code> menyaring JSON di terminal. Untuk berkas <code>[{"order_id":104487,"status":"completed"},{"order_id":104488,"status":"returned"}]</code>:</p>`,
        bash(`jq 'length' orders.json
jq -r '.[] | select(.status=="returned") | .order_id' orders.json`, { keluaran: `2
104488`, note: "Contoh bentuk, dihitung dari isi berkas di atas; <code>jq</code> tidak ada di Git Bash pada laptop penulis. <code>.</code> seluruh dokumen, <code>.kolom</code> satu nilai, <code>.[]</code> setiap elemen larik, <code>select()</code> menyaring, <code>-r</code> mencetak teks tanpa tanda kutip." }),
      ],
      cek: {
        q: "Folder <code>data</code> berisi 200 berkas dan setiap malam bertambah satu. Cara paling hemat menyalinnya ke server?",
        opsi: [
          { t: "<code>rsync -av data/ server:data/</code>", benar: true, kenapa: "Hanya berkas yang baru atau berubah yang dikirim." },
          { t: "<code>scp -r data server:data</code>", kenapa: "scp mengirim seluruh berkas setiap kali." },
          { t: "<code>rsync -av --delete server:data/ data/</code>", kenapa: "Arahnya terbalik, dan berkas lokal baru yang belum ada di server akan dihapus." },
        ],
      },
      latihan: ["tools-05-22"],
    },
    {
      title: "Login lagi, pengaturannya hilang",
      topik: "export, .bashrc, variabel lingkungan",
      isi: [
        `<p>Kamu mengetik <code>export API_TOKEN=...</code>, keluar, masuk lagi, dan skrip bilang token kosong. <code>export</code> hanya berlaku di sesi itu dan program yang dijalankan darinya. Tanpa <code>export</code>, variabel bahkan tidak diwariskan:</p>`,
        bash(`export NAMA=tokokita
bash -c 'echo anak=$NAMA'
LOKAL=1
bash -c 'echo anak=$LOKAL'`, { keluaran: `anak=tokokita
anak=`, note: "<code>bash -c</code> menjalankan bash baru, seperti yang terjadi saat skrip dipanggil. Hanya yang di-<code>export</code> sampai ke sana." }),
        `<p>Supaya tersedia setiap kali, tulis di berkas yang dibaca bash saat mulai:</p>
<div class="tw"><table class="t"><tr><th>Cara bash dimulai</th><th>Yang dibaca</th></tr>
<tr><td>login (misalnya masuk lewat ssh)</td><td><code>/etc/profile</code>, lalu <code>~/.bash_profile</code>, <code>~/.bash_login</code>, atau <code>~/.profile</code> (yang pertama ditemukan)</td></tr>
<tr><td>terminal interaktif tanpa login</td><td><code>~/.bashrc</code></td></tr>
<tr><td>skrip biasa, termasuk dari cron</td><td>tidak keduanya</td></tr></table></div>
<p>Banyak <code>~/.profile</code> memanggil <code>.bashrc</code>, tetapi periksa milik server itu. Sesudah mengubah berkasnya, <code>source ~/.bashrc</code> memuatnya di sesi sekarang.</p>
<p>Untuk skrip yang dijadwalkan, jangan bergantung pada <code>.bashrc</code>. Taruh pengaturan di berkas <code>.env</code> berizin 600 (tidak ikut Git, <a href="#tools-02">bab Git</a>), lalu muat di awal skrip: <code>set -a; . "$dir/.env"; set +a</code>. <code>set -a</code> membuat setiap variabel yang dibaca otomatis di-export.</p>
<h3>Mencoba semua ini tanpa server</h3>
<div class="tw"><table class="t"><tr><th>Bagian</th><th>Git Bash</th><th>Codespaces (<a href="#tools-03">bab Docker</a>)</th></tr>
<tr><td><code>grep</code>, <code>awk</code>, <code>sed</code>, <code>find</code>, <code>tar</code>, pipa, skrip</td><td>bisa</td><td>bisa</td></tr>
<tr><td><code>ssh</code>, <code>scp</code>, <code>curl</code></td><td>bisa</td><td>bisa</td></tr>
<tr><td>izin <code>chmod</code></td><td>tidak bisa dipercaya</td><td>bisa (Linux)</td></tr>
<tr><td><code>rsync</code>, <code>tmux</code>, <code>jq</code>, <code>crontab</code>, <code>systemctl</code>, <code>apt</code></td><td>tidak ada di laptop penulis</td><td>periksa dengan <code>command -v nama</code></td></tr></table></div>
<p>Codespaces berhenti sendiri sesudah 30 menit tanpa aktivitas (bawaan) dan semua prosesnya ikut mati, jadi jangan mengandalkannya untuk menjalankan jadwal. Cukup untuk belajar izin, skrip, dan alat teks. Zona waktu juga jangan dilatih di Git Bash: di laptop penulis, <code>TZ=Asia/Jakarta date</code> tetap mencetak waktu GMT.</p>
<h3>Kejadian jam dua, ditutup</h3>
<p>Masuk lewat ssh, <code>tail</code> menunjukkan <code>Permission denied</code>, <code>ls -l</code> menunjukkan <code>keluar</code> milik root, <code>chown</code> mengembalikannya, lalu <code>./impor.sh 2024-09-21</code> diulang. Balasanmu untuk rekan: <i>"Root cause: the output folder was owned by root after yesterday's manual change. Ownership fixed and 21 Sep reprocessed."</i> (Penyebab: folder hasil menjadi milik root sesudah perubahan manual kemarin. Kepemilikan sudah dibetulkan dan data 21 September diproses ulang.)</p>`,
      ],
      cek: {
        q: "Skrip jalan saat kamu panggil di terminal, tetapi dari cron gagal dengan token kosong. Token itu kamu <code>export</code> di <code>~/.bashrc</code>. Perbaikan paling tahan?",
        opsi: [
          { t: "Skrip memuat sendiri berkas <code>.env</code>", benar: true, kenapa: "Skrip tidak lagi bergantung pada cara ia dipanggil." },
          { t: "Jalankan <code>source ~/.bashrc</code> di terminalmu", kenapa: "Itu hanya memuat ulang sesimu; cron memulai lingkungannya sendiri." },
          { t: "Tulis token langsung di dalam skrip", kenapa: "Jalan, tetapi rahasia ikut masuk Git dan terbaca siapa pun yang bisa membuka skrip." },
        ],
      },
      latihan: ["tools-05-23"],
    },
  ],
  perintah: [
    { kelompok: "Masuk dan memindahkan berkas", bentuk: "ssh-keygen -t ed25519 -C \"catatan\"", arti: "Membuat pasangan kunci. Yang dikirim hanya berkas .pub.", lain: true },
    { bentuk: "ssh [-i kunci] [-p port] pengguna@alamat [perintah]", arti: "Masuk ke server, atau menjalankan satu perintah di sana.", lain: true },
    { bentuk: "ssh-copy-id -i kunci.pub pengguna@alamat", arti: "Menambahkan kunci publik ke authorized_keys server.", lain: true },
    { bentuk: "scp [-r] [-P port] sumber tujuan", arti: "Menyalin lewat ssh. Port memakai -P besar.", lain: true },
    { bentuk: "rsync -avzn sumber/ server:tujuan/", arti: "Menyalin yang berubah saja. Buang -n sesudah hasil percobaannya benar; garis miring berarti isi folder.", lain: true },
    { kelompok: "Berkas, izin, dan hak", bentuk: "ls -la\nls -ld folder", arti: "Daftar rinci. -ld menampilkan foldernya sendiri.", lain: true },
    { bentuk: "find tempat -name 'pola' -type f -mtime +7", arti: "Mencari berkas. Beri kutip pada pola.", lain: true },
    { bentuk: "chmod 640 berkas\nchmod u+x skrip", arti: "Mengubah izin, dengan angka atau huruf. Jangan 777.", lain: true },
    { bentuk: "sudo chown -R pengguna:grup folder", arti: "Mengganti pemilik; butuh hak root.", lain: true },
    { bentuk: "sudo -l\nsudo perintah", arti: "Melihat hak, lalu menjalankan satu perintah sebagai root.", lain: true },
    { kelompok: "Membaca dan mengolah teks", bentuk: "less berkas\nhead -n 5 berkas\ntail -n 20 berkas\ntail -f berkas", arti: "Menjelajah, awal, akhir, dan mengikuti baris baru.", lain: true },
    { bentuk: "grep [-n -i -v -c -r -E -q] pola berkas", arti: "Baris yang cocok. Membedakan huruf besar-kecil.", lain: true },
    { bentuk: "perintah1 | perintah2", arti: "Keluaran kiri menjadi masukan kanan.", lain: true },
    { bentuk: "wc -l berkas\ncut -d, -f3 berkas\nsort [-r -n -u]\nuniq [-c -d]", arti: "Hitung baris, ambil kolom, urutkan, gabung kembar yang berdampingan.", lain: true },
    { bentuk: "awk -F, 'syarat {aksi} END {aksi}' berkas", arti: "Olah per kolom. Lewati judul dengan NR>1.", lain: true },
    { bentuk: "sed -n '2,5p' berkas\nsed 's/lama/baru/g' berkas", arti: "Potong rentang baris atau ganti teks. -i mengubah berkas asli.", lain: true },
    { bentuk: "nano berkas\nvim berkas", arti: "Penyunting di terminal. Keluar vim: Esc lalu :wq atau :q!.", lain: true },
    { kelompok: "Skrip bash", bentuk: "#!/usr/bin/env bash\nset -Eeuo pipefail", arti: "Baris awal skrip yang berhenti saat gagal.", lain: true },
    { bentuk: "nama=\"nilai\"\n\"$1\" \"$#\" \"$@\" \"$(perintah)\"", arti: "Variabel dan argumen. Tanpa spasi di sekitar =, selalu dikutip.", lain: true },
    { bentuk: "if [ -f \"$b\" ]; then ...; fi\nfor x in \"$@\"; do ...; done\nnama_fungsi() { local x; ...; return 3; }", arti: "Syarat, perulangan, fungsi.", lain: true },
    { bentuk: "perintah >> log 2>&1", arti: "Keluaran biasa dan error ke satu berkas. Urutannya berpengaruh.", lain: true },
    { bentuk: "a && b\na || b\necho $?", arti: "Jalankan menurut berhasil atau gagal; $? kode keluar terakhir.", lain: true },
    { bentuk: "trap 'perintah' ERR\nexit 2", arti: "Bereaksi saat gagal; mengakhiri dengan kode tertentu.", lain: true },
    { bentuk: "bash -n skrip\nbash -x skrip", arti: "Periksa tulisan tanpa menjalankan; tampilkan setiap perintah.", lain: true },
    { bentuk: "export NAMA=nilai\nsource ~/.bashrc", arti: "Wariskan ke program anak; muat ulang pengaturan.", lain: true },
    { kelompok: "Jadwal dan proses", bentuk: "crontab -e\ncrontab -l\nmenit jam tanggal bulan hari perintah", arti: "Jadwal cron. % harus ditulis \\%. Jam menurut zona server.", lain: true },
    { bentuk: "nohup perintah > log 2>&1 &", arti: "Tetap jalan sesudah sesi putus.", lain: true },
    { bentuk: "tmux new -s nama\ntmux ls\ntmux attach -t nama", arti: "Sesi yang hidup di server. Lepas dengan Ctrl+b lalu d.", lain: true },
    { bentuk: "ps -ef\nps aux\nkill PID\nkill -9 PID\ntop", arti: "Lihat dan hentikan proses. Coba TERM sebelum -9.", lain: true },
    { kelompok: "Sumber daya, arsip, layanan", bentuk: "df -h\ndu -sh folder\nfree -h", arti: "Disk, ukuran folder, memori (baca available).", lain: true },
    { bentuk: "tar -czf arsip.tar.gz folder\ntar -tzf arsip.tar.gz\ntar -xzf arsip.tar.gz -C tujuan", arti: "Buat, periksa, buka arsip.", lain: true },
    { bentuk: "gzip -c berkas > berkas.gz\ngunzip berkas.gz\nzcat berkas.gz\nzgrep pola berkas.gz", arti: "Mampatkan satu berkas dan membacanya.", lain: true },
    { bentuk: "systemctl status|start|stop|restart|enable|disable|is-active layanan", arti: "Mengurus layanan. enable tidak menyalakan sekarang.", lain: true },
    { bentuk: "journalctl -u layanan -n 50 --since \"waktu\" -p err -f", arti: "Membaca log layanan.", lain: true },
    { bentuk: "sudo apt update\nsudo apt install paket\nsudo apt upgrade\nsudo apt remove paket", arti: "Mengelola paket. update hanya memperbarui daftar.", lain: true },
    { bentuk: "curl -fsS -H \"Nama: nilai\" URL -o berkas", arti: "Mengambil dari web; -f membuat error HTTP terlihat di kode keluar.", lain: true },
    { bentuk: "jq -r '.[] | select(.kolom==\"x\") | .id' berkas.json", arti: "Menyaring JSON.", lain: true },
  ],
  tsql: [],
  summary: [
    "Masuk dengan ssh memakai pasangan kunci: publik di server, pribadi tetap di laptop.",
    "<code>ls -l</code> menjawab siapa pemilik dan apa izinnya. r=4, w=2, x=1; 755 dan 640 adalah jumlah per kelompok.",
    "Masalah izin diperbaiki sesempit mungkin dengan <code>chown</code> atau <code>chmod</code>, bukan 777 atau sudo untuk semuanya.",
    "Untuk log: <code>tail</code> dulu, lalu <code>grep</code>. Untuk ringkasan CSV sederhana: <code>cut</code>, <code>sort</code>, <code>uniq</code>, <code>awk</code>.",
    "Penjadwal hanya melihat kode keluar. Skrip memakai <code>set -euo pipefail</code> dan tahu lubang-lubangnya.",
    "Di cron: path lengkap, <code>\\%</code>, zona waktu server, dan keluaran dialihkan ke log.",
    "Pekerjaan panjang dijalankan di <code>tmux</code> atau dengan <code>nohup</code>; periksa <code>ps</code>, <code>df</code>, <code>systemctl</code>.",
  ],
  jebakan: [
    "<code>ssh -p</code> huruf kecil, <code>scp -P</code> huruf besar.",
    "<code>uniq</code> tanpa <code>sort</code> diam-diam salah.",
    "<code>&gt;</code> menimpa, <code>&gt;&gt;</code> menambah.",
    "<code>2&gt;&amp;1</code> ditulis sesudah pengalihan ke berkas, bukan sebelumnya.",
    "<code>apt update</code> tidak memasang apa pun.",
  ],
  sumber: [
    { judul: "OpenSSH: ssh", url: "https://man.openbsd.org/ssh" },
    { judul: "OpenSSH: ssh_config", url: "https://man.openbsd.org/ssh_config" },
    { judul: "Bash, halaman manual", url: "https://man7.org/linux/man-pages/man1/bash.1.html" },
    { judul: "Bash: the set builtin", url: "https://www.gnu.org/software/bash/manual/html_node/The-Set-Builtin.html" },
    { judul: "crontab(5) Debian", url: "https://manpages.debian.org/trixie/cron/crontab.5.en.html" },
    { judul: "rsync", url: "https://download.samba.org/pub/rsync/rsync.1" },
    { judul: "systemctl", url: "https://man7.org/linux/man-pages/man1/systemctl.1.html" },
    { judul: "journalctl", url: "https://man7.org/linux/man-pages/man1/journalctl.1.html" },
    { judul: "jq manual", url: "https://jqlang.org/manual/" },
  ],
  drills,
};
