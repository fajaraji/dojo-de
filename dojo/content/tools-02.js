// Bagian 3, bab 2: Git dan GitHub (tiket A02, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta Git dicek lewat Context7 /websites/git-scm dan /git/htmldocs; fakta GitHub lewat /github/docs.
// Keluaran contoh berasal dari repo latihan sungguhan (Git 2.56, Windows) di folder contoh C:\Users\Public,
// dengan nama dan email contoh yang diatur hanya untuk repo itu.
import { drills } from "./soal/tools-02.js";

export default {
  id: "tools-02",
  part: "tools",
  title: "Git dan GitHub",
  topik: "git commit, diff, branch, merge, konflik, .gitignore, push, pull request, review, revert",
  lead: "Query laporanmu tersebar di berkas bernama final, final_v2, dan final_v3_fix2, dan tidak ada yang tahu mana yang dipakai. Di bab ini kamu memindahkannya ke Git, mengubahnya dengan aman bersama rekan, lalu mengirimnya ke GitHub.",
  minutes: 90,
  goals: [
    "Menjelaskan gunanya version control dan perbedaan working tree, staging area, dan commit.",
    "Membuat repo, mencatat perubahan dengan <code>git add</code> dan <code>git commit</code>, lalu membaca riwayat dengan <code>git log --oneline</code> dan <code>git diff</code>.",
    "Menulis pesan commit yang baik dalam bahasa Inggris dengan bentuk perintah.",
    "Membuat branch, berpindah dengan <code>git switch</code>, menggabungkan dengan <code>git merge</code>, dan menyelesaikan konflik merge.",
    "Menjaga data, kata sandi, dan berkas <code>.env</code> keluar dari repo dengan <code>.gitignore</code>.",
    "Bekerja dengan GitHub: <code>clone</code>, <code>push</code>, <code>pull</code>, <code>fetch</code>, pull request, dan tinjauan rekan (<i>review</i>).",
    "Memeriksa pull request rekan: menguji query di data kecil, lalu menulis komentar berisi alasan, bukti, dan usul perbaikan.",
  ],
  terms: [
    { term: "git", def: "Program version control yang mencatat riwayat perubahan berkas di sebuah folder proyek. Setiap salinan repo menyimpan riwayat lengkapnya sendiri." },
    { term: "repo", def: "Singkatan repository: folder proyek yang riwayatnya dicatat Git. Catatannya disimpan di subfolder tersembunyi <code>.git</code>." },
    { term: "branch", def: "Jalur kerja bernama di dalam repo. Secara teknis, branch adalah penunjuk ke satu commit yang ikut maju setiap kali kamu membuat commit baru di branch itu." },
    { term: "version control", def: "Sistem yang mencatat setiap versi berkas beserta siapa yang mengubah, kapan, dan kenapa, sehingga versi lama bisa dilihat atau dikembalikan." },
    { term: "commit", def: "Satu potret isi proyek yang disimpan ke riwayat, lengkap dengan nama pembuat, waktu, dan pesan. Setiap commit punya kode unik (hash)." },
    { term: "working tree", def: "Berkas di folder proyek yang kamu lihat dan ubah sehari-hari." },
    { term: "staging area", def: "Daftar perubahan yang sudah kamu pilih untuk masuk ke commit berikutnya. Di dokumentasi Git juga disebut index." },
    { term: "merge", def: "Menggabungkan riwayat satu branch ke branch lain." },
    { term: "konflik merge", def: "Keadaan saat Git tidak bisa menggabungkan dua branch sendiri karena keduanya mengubah bagian yang sama dari satu berkas. Kamu yang memutuskan isi akhirnya." },
    { term: "remote", def: "Salinan repo di tempat lain, misalnya di GitHub, yang dipakai untuk bertukar commit. Remote bawaan hasil clone bernama origin." },
    { term: "pull request", def: "Usulan di GitHub untuk menggabungkan commit dari satu branch ke branch lain, tempat rekan meninjau perubahan sebelum digabung." },
    { term: ".gitignore", def: "Berkas berisi pola nama berkas dan folder yang tidak boleh dicatat Git, misalnya data dan berkas rahasia." },
  ],
  introduces: [],
  sections: [
    {
      title: "Berkas query_final_v3_fix2.sql, yang mana yang benar?",
      isi: [
        `<p>Kamu mewarisi folder laporan berisi <code>query_final.sql</code>, <code>query_final_v2.sql</code>, dan <code>query_final_v3_fix2.sql</code>. Mana yang dipakai tim keuangan? Apa yang berubah dari v2, dan kenapa? Nama berkas tidak bisa menjawabnya.</p>
<p>Sistem yang mencatat setiap versi berkas beserta siapa yang mengubah, kapan, dan kenapa disebut <b>version control</b>. Yang dipakai hampir di mana-mana adalah <b>Git</b>, program gratis dan terbuka yang jalan di laptopmu. Folder yang riwayatnya dicatat Git disebut <b>repo</b> (dari <i>repository</i>, tempat penyimpanan). Riwayatnya ada di subfolder tersembunyi <code>.git</code> di dalam folder itu, jadi kamu bisa mencatat dan membaca riwayat tanpa internet.</p>
<p><b>GitHub</b> berbeda dengan Git: ia layanan web untuk menyimpan salinan repo, berbagi dengan tim, dan memeriksa perubahan. Git adalah alatnya, GitHub tempat berkumpulnya.</p>
<h3>Pasang dan perkenalkan diri</h3>
<p>Di Windows, pasang paket <i>Git for Windows</i>. Lalu cek di PowerShell:</p>`,
        { lang: "shell", code: "git --version", keluaran: `git version 2.56.0.windows.4`, note: "Tulisan <code>git version</code> diikuti angka berarti Git siap. Nomor di laptopmu boleh berbeda." },
        `<p>Setiap catatan perubahan membawa nama pembuatnya, jadi sebelum mencatat apa pun, beri tahu Git siapa kamu:</p>`,
        { lang: "shell", code: `git config --global user.name "Nama Kamu"
git config --global user.email "nama@example.com"
git config --global init.defaultBranch main
git config --global --list`, note: "Ganti nama dan email dengan milikmu, sebaiknya email akun GitHub-mu. Ini hanya label, bukan cara masuk ke GitHub. <code>--global</code> menyimpannya di berkas <code>.gitconfig</code> di folder penggunamu, berlaku untuk semua repo di laptop itu. Baris terakhir menampilkan isiannya kembali." },
        `<p>Baris ketiga mengatur nama jalur kerja pertama di setiap repo baru. Jalur kerja di Git disebut <b>branch</b>. Menurut dokumentasi Git, nama bawaannya masih <code>master</code> dan akan menjadi <code>main</code> di Git 3.0. GitHub sudah memakai <code>main</code>, jadi samakan.</p>`,
      ],
      cek: {
        q: "Rekanmu berkata: \"Aku belum punya akun GitHub, jadi belum bisa memakai Git.\" Apa tanggapanmu?",
        opsi: [
          { t: "Bisa, Git bekerja di laptop tanpa akun", benar: true, kenapa: "Riwayat disimpan di folder <code>.git</code> di laptop. GitHub baru dibutuhkan untuk berbagi." },
          { t: "Benar, riwayatnya disimpan di GitHub", kenapa: "Riwayat disimpan di laptop. GitHub menyimpan salinan yang dikirim ke sana." },
          { t: "Bisa, asal email di <code>git config</code> belum dipakai orang lain", kenapa: "Email itu hanya label pembuat. Git tidak mendaftarkannya ke mana pun." },
        ],
      },
      latihan: ["tools-02-01", "tools-02-02"],
    },
    {
      title: "Menyimpan versi pertama",
      isi: [
        `<p>Kamu memilih isi <code>query_final_v3_fix2.sql</code> sebagai versi yang benar, dan memberinya nama biasa: <code>laporan.sql</code>. Isinya satu baris yang menghitung pesanan.</p>
<p>Git memisahkan pekerjaanmu menjadi tiga tempat, ditambah GitHub di ujungnya:</p>
<ol class="alur"><li>Working tree <small>berkas yang kamu ubah</small></li><li>Staging area <small>yang dipilih untuk disimpan</small></li><li>Commit <small>potret yang tersimpan</small></li><li>GitHub <small>salinan untuk tim</small></li></ol>
<p><b>Working tree</b> adalah berkas di folder, apa adanya. <b>Staging area</b> (di dokumentasi Git juga disebut <i>index</i>) adalah salinan berkas yang kamu pilih, diambil saat kamu menjalankan <code>git add</code>. <b>Commit</b> adalah potret isi proyek saat itu, lengkap dengan pembuat, waktu, dan pesan.</p>`,
        { lang: "shell", code: `cd $HOME
mkdir latihan-git
cd latihan-git` },
        `<p><code>git init</code> menjadikan folder ini repo. <code>Set-Content</code> menulis teks ke berkas, dan <code>git status</code> menanyakan keadaan sekarang.</p>`,
        { lang: "shell", code: `git init -b main
Set-Content laporan.sql "select count(*) from app.orders;"
git status`,
          keluaran: `Initialized empty Git repository in C:/Users/Public/latihan-git/.git/
On branch main

No commits yet

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	laporan.sql

nothing added to commit but untracked files present (use "git add" to track)`,
          note: "<i>Untracked</i> berarti Git melihat berkasnya tetapi belum mencatatnya. <code>-b main</code> memastikan branch pertama bernama main. Contoh ini direkam di <code>C:\\Users\\Public</code>; pathmu berbeda." },
        `<p>Sekarang pilih berkasnya, simpan, lalu baca riwayatnya:</p>`,
        { lang: "shell", code: `git add laporan.sql
git commit -m "Add order count query"
git log --oneline`,
          keluaran: `[main (root-commit) 0767b25] Add order count query
 1 file changed, 1 insertion(+)
 create mode 100644 laporan.sql
0767b25 Add order count query`,
          note: "Baris terakhir adalah riwayatmu: <code>0767b25</code> lalu pesan yang kamu tulis lewat <code>-m</code>. Angka-huruf itu awal dari <i>hash</i>, kode unik 40 karakter (0–9 dan a–f) untuk setiap commit. Hash-mu pasti berbeda. Tanda <code>(HEAD -&gt; main)</code> yang muncul di layarmu berarti: kamu sedang di ujung branch main." },
        `<p>Kalau <code>git add</code> terlewat dan kamu langsung <code>git commit</code>, Git tidak membuat apa-apa. Ia menjawab <code>nothing added to commit but untracked files present</code>: belum ada yang dipilih.</p>
<p>Staging area berguna saat kamu mengubah tiga berkas tetapi baru dua yang selesai: <code>git add</code> dua itu saja, commit, dan yang ketiga menunggu.</p>
<aside class="tips"><p>Contoh di bab ini dan soalnya memakai perintah yang sama. Jalankan sekali, lalu tempel hasilnya ke soal.</p></aside>`,
      ],
      cek: {
        q: "Kamu menjalankan <code>git add laporan.sql</code>, lalu mengubah berkas itu lagi, lalu <code>git commit</code>. Isi mana yang tersimpan?",
        opsi: [
          { t: "Isi saat <code>git add</code> dijalankan", benar: true, kenapa: "Staging area memegang salinan saat dipilih. Perubahan sesudahnya perlu <code>git add</code> lagi." },
          { t: "Isi terbaru di folder", kenapa: "Commit mengambil dari staging area, bukan langsung dari folder." },
          { t: "Tidak ada, commit ditolak", kenapa: "Masih ada isi yang sudah dipilih, jadi commit tetap jalan dengan isi itu." },
        ],
      },
      latihan: ["tools-02-03", "tools-02-09"],
    },
    {
      title: "Sebentar, apa saja yang barusan kuubah?",
      isi: [
        `<p>Kamu mencoba menambahkan saringan status di <code>laporan.sql</code>, lalu ditelepon. Sekembalinya, kamu lupa apa yang sudah diubah. <code>git diff</code> menjawabnya dengan membandingkan berkas sekarang dengan yang tercatat.</p>`,
        { lang: "shell", code: `Set-Content laporan.sql "select count(*) from app.orders where status = 'completed';"
git diff`,
          keluaran: `diff --git a/laporan.sql b/laporan.sql
index 6d255ed..9ee1fa4 100644
--- a/laporan.sql
+++ b/laporan.sql
@@ -1 +1 @@
-select count(*) from app.orders;
+select count(*) from app.orders where status = 'completed';`,
          note: "Lewati empat baris pertama dan baris <code>@@</code>. Yang penting: baris berawalan <code>-</code> adalah isi lama, baris berawalan <code>+</code> isi baru." },
        `<p><code>git diff</code> tanpa tambahan hanya menunjukkan perubahan yang <b>belum</b> masuk staging area. Yang sudah dipilih dilihat dengan <code>git diff --staged</code>. Biasakan membacanya sebelum commit, supaya baris uji coba yang lupa dihapus tidak ikut.</p>
<p>Perubahan tadi belum mau kamu simpan. Buang dengan <code>git restore</code>:</p>`,
        { lang: "shell", code: `git restore laporan.sql
git status`,
          keluaran: `On branch main
nothing to commit, working tree clean`,
          note: "Berkas kembali ke isi commit terakhir, dan perubahan yang dibuang <b>hilang</b>. <i>Working tree clean</i> berarti tidak ada bedanya. Kalau kamu hanya ingin mengeluarkan berkas dari staging area tanpa mengubah isinya, pakai <code>git restore --staged laporan.sql</code>." },
        `<h3>Pesan commit untuk orang lain</h3>
<p>Enam bulan lagi, seseorang (bisa kamu sendiri) bertanya kenapa sebuah baris berubah. Aturan yang dipakai luas:</p>
<ul><li>Judul pendek, paling banyak sekitar 50 karakter. Judul inilah yang tampil di <code>git log --oneline</code>.</li>
<li>Bentuk perintah, seolah menyuruh kode berubah: "Add order count query", bukan "Added ...". Panduan proyek Git sendiri meminta bentuk ini.</li>
<li>Tanpa titik di akhir.</li>
<li>Kalau perlu, tambah paragraf berisi <b>alasan</b>. Isi perubahannya sudah terlihat di diff.</li></ul>
<p>Tulis dalam bahasa Inggris, karena tim remote, misalnya di UK, membaca riwayat yang sama. <code>fix bug</code> atau <code>wip</code> (<i>work in progress</i>, belum selesai) tidak memberi tahu apa pun.</p>`,
        { lang: "shell", code: `git commit -m "Exclude cancelled orders from daily revenue" -m "Finance reports net revenue, so cancelled orders must not be counted."`, note: "Cukup dibaca. <code>-m</code> pertama jadi judul, <code>-m</code> kedua jadi paragraf alasan." },
      ],
      cek: {
        q: "Kamu sudah <code>git add laporan.sql</code>, lalu menjalankan <code>git diff</code> dan hasilnya kosong. Artinya?",
        opsi: [
          { t: "Perubahanmu hilang", kenapa: "Perubahan itu ada di staging area. <code>git diff</code> saja tidak menampilkannya." },
          { t: "Tidak ada perubahan di luar staging area", benar: true, kenapa: "Semua perubahan sudah dipilih. Lihat isinya dengan <code>git diff --staged</code>." },
          { t: "Commit sudah dibuat otomatis", kenapa: "<code>git add</code> hanya memilih. Commit dibuat oleh <code>git commit</code>." },
        ],
      },
      latihan: ["tools-02-10"],
    },
    {
      title: "Ubah query tanpa mengganggu versi yang dipakai",
      isi: [
        `<p>Atasanmu setuju saringan "hanya pesanan selesai", tetapi laporan pagi masih memakai versi di <code>main</code>. Kamu butuh tempat mencoba yang tidak menyentuhnya.</p>
<p>Itu fungsi <b>branch</b> (cabang): jalur kerja bernama. Sebenarnya ia hanya penunjuk ke satu commit, dan penunjuk itu maju setiap kali kamu commit di jalurnya. <code>git switch -c nama</code> membuat branch dari posisimu sekarang lalu pindah ke sana (<code>git switch nama</code> pindah ke yang sudah ada). Pakai nama yang menjelaskan isinya, huruf kecil bertanda hubung.</p>`,
        { lang: "shell", code: `git switch -c filter-status
Set-Content laporan.sql "select count(*) from app.orders where status = 'completed';"
git add laporan.sql
git diff --staged
git commit -m "Count only completed orders"
git branch`,
          keluaran: `Switched to a new branch 'filter-status'
diff --git a/laporan.sql b/laporan.sql
index 6d255ed..9ee1fa4 100644
--- a/laporan.sql
+++ b/laporan.sql
@@ -1 +1 @@
-select count(*) from app.orders;
+select count(*) from app.orders where status = 'completed';
[filter-status 2af16e9] Count only completed orders
 1 file changed, 1 insertion(+), 1 deletion(-)
* filter-status
  main`,
          note: "Di dua baris terakhir, tanda <code>*</code> menunjukkan branch tempatmu berada. Commit <code>2af16e9</code> belum ada di main. Kalau kamu <code>git switch main</code> sekarang, isi <code>laporan.sql</code> kembali ke query lama." },
        `<p>Hasilnya sudah diperiksa, jadi bawa ke <code>main</code>. Menggabungkan branch disebut <b>merge</b>. Pindah dulu ke branch <b>tujuan</b>, lalu sebut sumbernya.</p>`,
        { lang: "shell", code: `git switch main
git merge filter-status
git log --oneline
git branch -d filter-status`,
          keluaran: `Switched to branch 'main'
Updating 0767b25..2af16e9
Fast-forward
 laporan.sql | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
2af16e9 Count only completed orders
0767b25 Add order count query
Deleted branch filter-status (was 2af16e9).`,
          note: "<i>Fast-forward</i> (maju lurus): main tidak punya commit baru sejak cabang dibuat, jadi Git cukup memajukan penunjuk main. Kalau dua-duanya punya commit baru, Git membuat <b>merge commit</b>, yaitu satu commit yang menyambung ujung kedua branch. <code>git branch -d</code> menghapus branch yang sudah digabung; kalau belum, ia menolak dengan pesan <code>not fully merged</code>." },
        `<details class="lanjut"><summary>Ada juga git rebase</summary><p><code>git rebase</code> membuat ulang commit-mu di atas ujung branch lain, sehingga riwayatnya lurus tanpa merge commit. Karena dibuat ulang, hash-nya berubah. Dokumentasi Git memperingatkan agar riwayat yang sudah dibagikan tidak di-rebase. Bab ini memakai merge saja.</p></details>`,
      ],
      cek: {
        q: "Kamu berada di <code>filter-status</code> dan ingin memasukkan pekerjaannya ke <code>main</code>. Kamu menjalankan <code>git merge main</code>. Apa yang terjadi?",
        opsi: [
          { t: "main menerima commit dari filter-status", kenapa: "Merge mengubah branch tempatmu berada, bukan branch yang kamu sebut." },
          { t: "main tidak berubah sama sekali", benar: true, kenapa: "Perintah itu membawa isi main ke filter-status. Pindah ke main dulu, lalu <code>git merge filter-status</code>." },
          { t: "Branch filter-status terhapus", kenapa: "Merge tidak menghapus branch. Penghapusan memakai <code>git branch -d</code>." },
        ],
      },
      latihan: ["tools-02-04", "tools-02-05"],
    },
    {
      title: "CONFLICT: dua perubahan di baris yang sama",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Finance team, chat</b><p>Please also count shipped orders, not just completed ones.</p></blockquote>
<p><i>Also</i> berarti <i>completed</i> tetap dihitung, ditambah <i>shipped</i> (sudah dikirim). Bedanya nyata:</p>`,
        { tabel: "select status, count(*) from app.orders group by status order by 2 desc", judul: "Pesanan per status", kolom: ["Status", "Pesanan"], sorot: [1, 4], catatan: "Hanya completed: 10.879. Ditambah shipped (49): 10.928." },
        `<p>Kamu membuat branch <code>tambah-shipped</code> untuk permintaan itu. Sebelum digabung, di <code>main</code> ada perubahan lain: kolom hasil diberi nama <code>jumlah_pesanan</code>. Dua-duanya mengubah satu-satunya baris di berkas.</p>`,
        { lang: "shell", code: `git switch -c tambah-shipped
Set-Content laporan.sql "select count(*) from app.orders where status in ('completed', 'shipped');"
git add laporan.sql
git commit -m "Include shipped orders in count"
git switch main
Set-Content laporan.sql "select count(*) as jumlah_pesanan from app.orders where status = 'completed';"
git add laporan.sql
git commit -m "Name the order count column"
git merge tambah-shipped`,
          keluaran: `Switched to a new branch 'tambah-shipped'
[tambah-shipped 45e37bc] Include shipped orders in count
 1 file changed, 1 insertion(+), 1 deletion(-)
Switched to branch 'main'
[main 4c39c53] Name the order count column
 1 file changed, 1 insertion(+), 1 deletion(-)
Auto-merging laporan.sql
CONFLICT (content): Merge conflict in laporan.sql
Automatic merge failed; fix conflicts and then commit the result.`,
          note: "Baris <code>CONFLICT</code> menyebut berkas yang bermasalah." },
        `<p>Ini disebut <b>konflik merge</b>: Git tidak tahu versi mana yang kamu mau, jadi ia berhenti. Tidak ada yang rusak.</p>`,
        { judul: "Menyelesaikan konflik", langkah: [
          { t: "<p><code>git status</code> menandai berkasnya <i>both modified</i> (diubah di kedua branch).</p>" },
          { t: "<p><code>Get-Content laporan.sql</code> menampilkan berkasnya. Git menulis kedua versi di dalamnya, dipisah penanda:</p><pre>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD\nselect count(*) as jumlah_pesanan from app.orders where status = 'completed';\n=======\nselect count(*) from app.orders where status in ('completed', 'shipped');\n&gt;&gt;&gt;&gt;&gt;&gt;&gt; tambah-shipped</pre><p>Di atas <code>=======</code> versi branch tempatmu berada (main), di bawahnya versi yang digabung.</p>" },
          { t: "<p>Tulis isi akhir. Di sini kedua maksud digabung: nama kolom dari main, saringan status dari tambah-shipped. Semua baris penanda harus hilang.</p><pre>select count(*) as jumlah_pesanan from app.orders where status in ('completed', 'shipped');</pre>" },
          { t: "<p><code>git add laporan.sql</code> menandai konflik selesai, lalu <code>git commit --no-edit</code> membuat merge commit dengan pesan yang sudah disiapkan Git (tanpa membuka penyunting teks).</p>" },
        ] },
        { lang: "shell", code: `Set-Content laporan.sql "select count(*) as jumlah_pesanan from app.orders where status in ('completed', 'shipped');"
git add laporan.sql
git commit --no-edit
git log --oneline --graph`,
          keluaran: `[main 0713ffe] Merge branch 'tambah-shipped'
*   0713ffe Merge branch 'tambah-shipped'
|\\  
| * 45e37bc Include shipped orders in count
* | 4c39c53 Name the order count column
|/  
* 2af16e9 Count only completed orders
* 0767b25 Add order count query`,
          note: "<code>--graph</code> menggambar dua jalur yang bercabang lalu bertemu di merge commit paling atas." },
        `<aside class="jebak"><p>Lupa menghapus penanda lalu <code>git add</code>: query berisi <code>=======</code> ikut tersimpan dan gagal dijalankan. Baca berkasnya sebelum <code>git add</code>. Kalau belum siap memutuskan, <code>git merge --abort</code> mengembalikan keadaan sebelum merge.</p></aside>`,
      ],
      cek: {
        q: "Saat konflik, rekanmu langsung menjalankan <code>git add laporan.sql</code> dan <code>git commit</code> tanpa membuka berkasnya. Apa yang tersimpan?",
        opsi: [
          { t: "Versi main, karena itu branch tempatnya berada", kenapa: "Git tidak memilihkan versi mana pun. Berkas tetap berisi keduanya." },
          { t: "Berkas berisi dua versi beserta penandanya", benar: true, kenapa: "<code>git add</code> menganggap isi berkas apa adanya sebagai jawabanmu, dan query itu akan gagal dijalankan." },
          { t: "Tidak ada, Git menolak sampai penandanya dihapus", kenapa: "Sesudah <code>git add</code>, Git menganggap konfliknya selesai dan tidak membaca isinya untukmu." },
        ],
      },
      latihan: ["tools-02-06", "tools-02-07"],
    },
    {
      title: "Ups, hampir saja kata sandinya ikut",
      isi: [
        `<p>Untuk menguji query, kamu mengekspor pesanan ke <code>data\\orders.csv</code> dan menyimpan kata sandi database di berkas <code>.env</code> (berkas teks berisi pengaturan lokal, sering rahasia). Sebelum ada yang di-commit, lihat apa yang Git anggap baru:</p>`,
        { lang: "shell", code: `mkdir data
Set-Content data\\orders.csv "order_id,status"
Set-Content .env "DB_PASSWORD=contoh-saja"` },
        { lang: "shell", code: `git status`,
          keluaran: `On branch main
Untracked files:
  (use "git add <file>..." to include in what will be committed)
	.env
	data/

nothing added to commit but untracked files present (use "git add" to track)`,
          note: "Dua-duanya siap terbawa oleh <code>git add</code> yang ceroboh." },
        `<p>Buat berkas bernama <b><code>.gitignore</code></b> di folder utama repo. Isinya pola yang harus diabaikan Git, satu per baris: <code>data/</code> (folder itu beserta isinya) dan <code>.env</code>.</p>`,
        { lang: "shell", code: `Set-Content .gitignore "data/", ".env"
git status`,
          keluaran: `On branch main
Untracked files:
  (use "git add <file>..." to include in what will be committed)
	.gitignore

nothing added to commit but untracked files present (use "git add" to track)`,
          note: "<code>.env</code> dan <code>data/</code> hilang dari daftar. Tinggal <code>.gitignore</code> sendiri." },
        `<p><code>.gitignore</code> itu di-commit supaya berlaku untuk seluruh tim: <code>git add .gitignore</code>, lalu <code>git commit -m "Ignore local data and secrets"</code>.</p>
<p>Yang harus dijauhkan dari repo ada tiga: <b>data</b> (besar, bisa memuat data pribadi pelanggan; GitHub memperingatkan di atas 50 MiB dan menolak di atas 100 MiB per berkas), <b>rahasia</b> (kata sandi, kunci akses, token), dan berkas <code>.env</code>. Sebagai gantinya, commit <code>.env.example</code> berisi nama pengaturan dengan nilai kosong.</p>
<p>Pola lain: <code>*.csv</code> untuk semua berkas berakhiran .csv (<code>*</code> cocok dengan teks apa pun kecuali garis miring), baris <code>#</code> sebagai komentar, dan <code>!</code> untuk mengecualikan berkas dari pola sebelumnya. Contoh siap pakai ada di repo publik github/gitignore.</p>
<aside class="jebak"><p><code>.gitignore</code> hanya berlaku untuk berkas yang <b>belum</b> dicatat. Yang terlanjur di-commit dikeluarkan dengan <code>git rm --cached nama-berkas</code> (berkas di laptop tetap ada). Rahasia yang terlanjur dikirim ke GitHub harus dianggap bocor: menurut dokumentasi GitHub, langkah pertama adalah mencabut atau menggantinya, karena isinya masih ada di riwayat.</p></aside>
<h3>Susunan proyek yang rapi</h3>
<pre>proyek-penjualan/
  README.md         penjelasan proyek dan cara menjalankannya
  .gitignore        data/, .env
  .env.example      nama pengaturan, nilai kosong
  sql/              query
  scripts/          skrip pengolahan data
  notebooks/        notebook
  data/             data lokal, tidak di-commit</pre>
<p>Repo berisi yang dibutuhkan untuk <b>membuat ulang</b> hasil, sedangkan datanya diambil lagi dari sumbernya. <i>Notebook</i> (berkas berisi kode beserta hasil jalannya) bisa memuat potongan data, jadi hapus hasil jalannya sebelum commit kalau sensitif.</p>`,
      ],
      cek: {
        q: "<code>.env</code> sudah di-commit minggu lalu. Hari ini kamu menambahkannya ke <code>.gitignore</code> dan commit. Apakah masalahnya selesai?",
        opsi: [
          { t: "Ya, Git sekarang mengabaikannya", kenapa: "Pola hanya berlaku untuk berkas yang belum dicatat, jadi <code>.env</code> tetap diikuti." },
          { t: "Belum: masih dicatat, dan kata sandinya ada di riwayat", benar: true, kenapa: "Keluarkan dengan <code>git rm --cached</code>, dan ganti kata sandinya kalau sudah pernah dikirim ke GitHub." },
          { t: "Ya, asal berkas aslinya juga dihapus dari laptop", kenapa: "Menghapus berkas tidak menghapus isinya dari commit minggu lalu." },
        ],
      },
      latihan: ["tools-02-08", "tools-02-11"],
    },
    {
      title: "Laptopmu bukan cadangan tim",
      isi: [
        `<p>Semua riwayat tadi masih hanya di laptopmu. Rekanmu tidak bisa melihatnya. Salinan repo di tempat lain, misalnya di GitHub, disebut <b>remote</b>.</p>
<p>Buat repo <b>kosong</b> di GitHub bernama latihan-git, tanpa README atau .gitignore (menurut dokumentasi GitHub, berkas awal itu bisa menimbulkan konflik). Lalu sambungkan:</p>`,
        { lang: "shell", code: `git remote add origin https://github.com/NAMA-AKUN/latihan-git.git
git remote -v
git push -u origin main`, note: "Ganti NAMA-AKUN. <code>origin</code> adalah julukan untuk alamat itu, dan <code>git remote -v</code> menampilkannya supaya bisa dicek. <code>git push</code> mengirim commit. <code>-u</code> mencatat pasangan branch di remote (<i>upstream</i>), sehingga lain kali cukup <code>git push</code>." },
        `<p>Kata sandi akun tidak diterima untuk perintah Git lewat alamat <code>https://</code>. Git for Windows membawa <i>Git Credential Manager</i>, yang membuka browser untuk masuk ke GitHub saat pertama kali, lalu menyimpan aksesnya di Windows.</p>
<p>Di laptop lain, <code>git clone</code> menyalin repo beserta seluruh riwayatnya ke folder baru, dan remote asalnya otomatis bernama origin.</p>`,
        { lang: "shell", code: `cd $HOME
git clone https://github.com/NAMA-AKUN/latihan-git.git latihan-git-salinan` },
        `<h3>Rekanmu sudah mengirim duluan</h3>
<p>Kalau remote punya commit yang belum kamu punya, <code>git push</code> ditolak dengan <code>! [rejected] main -&gt; main (fetch first)</code>. Jangan memaksa dengan <code>git push --force</code>: perintah itu mengganti isi branch di GitHub dengan isi laptopmu, sehingga commit rekanmu terbuang dari sana. Ambil dulu commit-nya:</p>
<ul><li><code>git fetch</code> mengambil commit baru <b>tanpa</b> mengubah branch-mu. Hasilnya disimpan di <code>origin/main</code>, catatan di laptopmu tentang isi main di GitHub.</li>
<li><code>git pull</code> menjalankan fetch, lalu menggabungkan ke branch-mu.</li></ul>`,
        { lang: "shell", code: `git fetch
git status`,
          keluaran: `On branch main
Your branch is behind 'origin/main' by 1 commit, and can be fast-forwarded.
  (use "git pull" to update your local branch)

nothing to commit, working tree clean`,
          note: "Ini <code>git status</code> sesudah rekan mengirim satu commit (<code>git fetch</code> mencetak alamat remote, tidak ditampilkan di sini). <i>Behind by 1 commit</i> berarti kamu tertinggal satu. <code>git pull</code> akan memajukannya, lalu push bisa dilakukan." },
        `<p>Kalau laptopmu dan GitHub sama-sama punya commit baru, <code>git pull</code> berhenti tanpa menggabungkan apa pun dan memintamu memilih caranya. <code>git pull --no-rebase</code> membuat merge commit seperti di atas. Supaya tidak sampai ke sana, jangan commit langsung di <code>main</code>. Bekerjalah di branch, sehingga <code>git pull</code> di main selalu tinggal maju lurus.</p>`,
      ],
      cek: {
        q: "<code>git push</code> ditolak dengan <code>(fetch first)</code>. Rekan menyarankan <code>git push --force</code>. Kenapa jangan?",
        opsi: [
          { t: "Commit rekan di remote bisa terbuang", benar: true, kenapa: "Push paksa menimpa riwayat di remote dengan milikmu. Ambil dulu dengan <code>git pull</code>." },
          { t: "Push paksa butuh kata sandi akun", kenapa: "Masalahnya bukan cara masuk, melainkan riwayat orang lain yang tertimpa." },
          { t: "Git tidak mengenal pilihan <code>--force</code>", kenapa: "Pilihan itu ada dan bekerja. Itu sebabnya berbahaya." },
        ],
      },
      latihan: ["tools-02-12"],
    },
    {
      title: "Siapa yang memeriksa sebelum masuk main?",
      isi: [
        `<p>Tim tidak mau query laporan berubah tanpa dibaca orang kedua. Di GitHub, caranya lewat <b>pull request</b> (PR): usulan menggabungkan commit dari satu branch ke branch lain, biasanya <code>main</code>. Rekan membaca baris yang berubah, berkomentar, dan pemeriksaan otomatis bisa dijalankan sebelum digabung.</p>
<p>Peninjau (<i>reviewer</i>) memberi satu dari tiga keputusan: <b>Comment</b> (masukan saja), <b>Approve</b> (siap digabung), atau <b>Request changes</b> (perbaiki dulu). Untuk memperbaiki, cukup commit lagi di branch yang sama lalu push. PR ikut diperbarui.</p>
<p>Alur tim yang sederhana: satu branch untuk satu perubahan.</p>
<ol class="alur"><li>Perbarui main <small>git switch main, git pull</small></li><li>Buat branch <small>git switch -c</small></li><li>Commit dan push <small>langkah kecil</small></li><li>Buka PR <small>jelaskan apa dan kenapa</small></li><li>Merge di GitHub <small>lalu pull, hapus branch</small></li></ol>`,
        { lang: "shell", code: `git switch main
git pull
git switch -c fix-monthly-revenue
# ...ubah berkas, git add, git commit...
git push -u origin fix-monthly-revenue`, note: "Baris <code>#</code> adalah komentar, tidak dijalankan. Sesudah push, halaman repo di GitHub menampilkan tombol <b>Compare &amp; pull request</b>. Kalau tidak muncul, buka tab Pull requests lalu New pull request. Sesudah digabung, kembali ke main, <code>git pull</code>, lalu <code>git branch -d fix-monthly-revenue</code>." },
        `<h3>Kalau yang salah sudah terlanjur masuk</h3>
<p>Sebuah commit merusak query laporan dan sudah dikirim. Jangan hapus dari riwayat: rekan sudah memegangnya. <code>git revert</code> membuat commit <b>baru</b> yang membalik isinya.</p>`,
        { lang: "shell", code: `git revert --no-edit HEAD
git log --oneline -3`,
          keluaran: `[main 8e5c97d] Revert "Break the report query"
 Date: Fri Dec 25 03:25:44 2026 +0700
 1 file changed, 1 insertion(+), 1 deletion(-)
8e5c97d Revert "Break the report query"
aa8b04a Break the report query
35c5551 Add README`,
          note: "Cukup dibaca. <code>HEAD</code> berarti commit terakhir. Commit yang salah (<code>aa8b04a</code>) tetap ada, di atasnya ada pembatalannya." },
        `<p>Kalau commit terakhir <b>belum</b> dikirim, boleh diganti: perbaiki berkas, <code>git add</code>, lalu <code>git commit --amend</code>. Dokumentasi Git menegaskan jangan mengubah riwayat yang sudah dibagikan: <code>--amend</code>, <code>git reset</code>, dan <code>git rebase</code> mengganti commit lama, sehingga push berikutnya ditolak.</p>
<aside class="kerja"><p>Microsoft Fabric, platform yang diuji di DP-700, juga memakai Git: workspace Fabric (ruang kerja tim) bisa dihubungkan ke satu branch di repo Azure DevOps atau GitHub, dan isinya disimpan sebagai berkas di branch itu.</p></aside>`,
      ],
      cek: {
        q: "PR-mu mendapat <b>Request changes</b>. Apa yang kamu lakukan?",
        opsi: [
          { t: "Tutup PR itu dan buka PR baru", kenapa: "Tidak perlu. Diskusi dan riwayat tinjauannya malah terpisah." },
          { t: "Commit perbaikan di branch yang sama, lalu push", benar: true, kenapa: "PR mengikuti branch-nya, jadi commit baru otomatis masuk ke PR." },
          { t: "Gabungkan dulu, perbaiki sesudahnya di main", kenapa: "Itu melewati pemeriksaan, dan versi yang belum benar masuk ke main." },
        ],
      },
      latihan: ["tools-02-14"],
    },
    {
      title: "Rekanmu mengubah dua baris saja. Amankah digabung?",
      isi: [
        `<p>Sekarang giliranmu yang memeriksa. Tim keuangan ingin ongkir ikut tampil di laporan bulanan, dan Rani membuka PR ini:</p>
<blockquote class="tiket" lang="en"><b>Rani, pull request</b><p>Add shipping fee to the monthly report. Finance needs it to close October.</p></blockquote>`,
        { lang: "file", filename: "laporan_bulanan.sql", code: ` select to_char(o.order_ts, 'YYYY-MM') as bulan,
-       sum(i.qty * i.unit_price - i.discount) as nilai_barang
+       sum(i.qty * i.unit_price - i.discount) as nilai_barang,
+       sum(o.shipping_fee) as ongkir
 from app.orders as o
 join app.order_items as i on i.order_id = o.order_id
 where o.order_ts >= timestamp '2025-08-01'
 group by to_char(o.order_ts, 'YYYY-MM')
 order by bulan;`, note: "Ini tampilan diff, bukan berkas untuk disalin. Yang bertambah hanya kolom <code>ongkir</code>." },
        `<p>Query-nya jalan tanpa error, tetapi itu belum membuktikan angkanya benar. Cara memeriksa yang murah: coba di beberapa pesanan yang jumlahnya bisa dihitung sendiri. Pakai delapan pesanan yang sudah kamu kenal, nomor 104487 sampai 104494:</p>`,
        { sql: `select sum(o.shipping_fee) as ongkir_versi_pr,
       (select sum(shipping_fee) from app.orders
        where order_id between 104487 and 104494) as ongkir_per_pesanan
from app.orders as o
join app.order_items as i on i.order_id = o.order_id
where o.order_id between 104487 and 104494;`, note: "Selisih Rp 48.000. Ongkir dicatat sekali per pesanan, tetapi sesudah join ia terulang di setiap baris barang. Itu baris berlipat dari <a href=\"#sql-06\">bab 6</a>. Untuk Oktober, laporannya akan menulis ongkir Rp 17.057.000, padahal kalau dihitung sekali per pesanan hanya Rp 7.622.000." },
        `<h3>Lalu, apa yang kamu tulis ke Rani?</h3>`,
        { judul: "Dua komentar untuk masalah yang sama", banding: [
          { nama: "Komentar pendek", t: "<blockquote class=\"tiket\" lang=\"en\"><b>Kamu, review</b><p>This is wrong, please fix.</p></blockquote><p>Rani tidak tahu apa yang salah, di mana, dan bagaimana kamu tahu. Ia harus bertanya dulu.</p>" },
          { nama: "Komentar yang membantu", t: "<blockquote class=\"tiket\" lang=\"en\"><b>Kamu, review</b><p>Thanks, this is easy to read! One thing before we merge: <code>shipping_fee</code> is stored once per order, but the join repeats it for every item, so the total is too high. For orders 104487 to 104494 I get 132,000 instead of 84,000. Could you sum the items per order first, and then join?</p><p>One question: should cancelled orders be included? 104492 was refunded.</p></blockquote><p>Ada alasannya, buktinya, dan usul perbaikannya, jadi Rani bisa langsung bekerja. Soal pesanan batal ditulis sebagai pertanyaan, karena yang menentukan aturannya tim keuangan.</p>" },
        ] },
        `<p>Karena angkanya masuk ke laporan keuangan, keputusannya <b>Request changes</b>. Untuk hal kecil yang tidak harus dibetulkan, misalnya nama kolom yang kurang enak dibaca, awali komentarmu dengan <code>Nit:</code>. Panduan tinjauan kode Google memakai label itu supaya penulis tahu mana yang wajib dan mana yang hanya saran.</p>
<h3>Yang ditanyakan ke setiap query</h3>
<ul><li>Sesudah JOIN, satu baris mewakili apa? Adakah angka yang terulang?</li>
<li>Baris mana yang bisa hilang tanpa terlihat: status, NULL, atau hari terakhir bulan itu?</li>
<li>Untuk perintah yang mengubah data: amankah kalau dijalankan dua kali?</li>
<li>Apakah judul PR dan nama kolomnya menjelaskan isinya?</li></ul>`,
      ],
      cek: {
        q: "Tim keuangan sedang menunggu dan Rani minta PR-nya cepat digabung. Kamu sudah melihat ongkirnya terhitung ganda. Apa yang kamu lakukan?",
        opsi: [
          { t: "Approve dulu supaya keuangan tidak menunggu, dibetulkan minggu depan", kenapa: "Keuangan akan menutup Oktober dengan ongkir lebih dari dua kali lipat yang sebenarnya. Membetulkan laporan yang sudah dipakai jauh lebih repot." },
          { t: "Request changes, dengan bukti delapan pesanan dan usul perbaikannya", benar: true, kenapa: "Rani tahu persis apa yang harus diubah, jadi perbaikannya cepat, dan angka yang keliru tidak sampai ke keuangan." },
          { t: "Betulkan sendiri di branch Rani tanpa memberi tahu", kenapa: "Angkanya memang jadi benar, tetapi Rani tidak tahu apa yang berubah dan akan mengulang kesalahan yang sama." },
        ],
      },
      latihan: ["tools-02-16", "tools-02-17"],
    },
  ],
  tsql: [],
  summary: [
    "Git mencatat riwayat folder proyek (repo) di subfolder .git; GitHub adalah tempat menyimpan repo secara daring dan berkolaborasi.",
    "Alur dasar: ubah berkas di working tree, pilih perubahan dengan git add (staging area), simpan dengan git commit, lihat riwayat dengan git log --oneline.",
    "git diff menampilkan perubahan yang belum di-staging; git diff --staged menampilkan isi commit berikutnya.",
    "Pesan commit: judul pendek berbahasa Inggris dalam bentuk perintah, tanpa titik, ditambah alasan kalau perlu.",
    "Branch memisahkan pekerjaan; git merge menggabungkannya secara fast-forward atau dengan merge commit.",
    "Konflik merge diselesaikan dengan menulis isi akhir, menghapus penanda, lalu git add dan git commit.",
    "Data, rahasia, dan .env masuk .gitignore. Rahasia yang terlanjur di-push harus dicabut atau diganti.",
    "Kerja tim: buat branch baru untuk setiap perubahan, git push -u, buka pull request, perbaiki sesuai tinjauan, merge, lalu git pull di main.",
    "Memeriksa PR: coba query-nya di beberapa baris yang bisa dihitung sendiri, lalu tulis alasan, bukti, dan usul. Hal kecil yang tidak wajib diawali Nit:.",
    "Commit yang sudah di-push dibatalkan dengan git revert, bukan dengan mengubah riwayat.",
  ],
  drills,
};
