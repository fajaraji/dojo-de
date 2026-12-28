// Bagian 3, bab 2: Git dan GitHub (tiket A02, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta Git dicek lewat Context7 /websites/git-scm dan /git/htmldocs; fakta GitHub lewat /github/docs.
// Keluaran contoh berasal dari repo latihan sungguhan (Git 2.56, Windows) di folder contoh C:\Users\Public,
// dengan nama dan email contoh yang diatur hanya untuk repo itu.
import { drills } from "./soal/tools-02.js";

export default {
  id: "tools-02",
  part: "tools",
  title: "Git dan GitHub",
  topik: "git commit, diff, restore, branch, merge, konflik, blame, amend, reset, stash, rebase, cherry-pick, tag, .gitignore, push, fetch, pull request, review, revert, trunk-based, Gitflow",
  lead: "Query laporanmu tersebar di berkas bernama final, final_v2, dan final_v3_fix2, dan tidak ada yang tahu mana yang dipakai. Di bab ini kamu memindahkannya ke Git, mengubahnya dengan aman bersama rekan, lalu mengirimnya ke GitHub.",
  minutes: 160,
  goals: [
    "Menjelaskan gunanya version control dan perbedaan working tree, staging area, dan commit.",
    "Membuat repo, mencatat perubahan dengan <code>git add</code> dan <code>git commit</code>, lalu membaca riwayat dengan <code>git log --oneline</code> dan <code>git diff</code>.",
    "Menulis pesan commit yang baik dalam bahasa Inggris dengan bentuk perintah.",
    "Membuat branch, berpindah dengan <code>git switch</code>, menggabungkan dengan <code>git merge</code>, dan menyelesaikan konflik merge.",
    "Menjaga data, kata sandi, dan berkas <code>.env</code> keluar dari repo dengan <code>.gitignore</code>.",
    "Bekerja dengan GitHub: <code>clone</code>, <code>push</code>, <code>pull</code>, <code>fetch</code>, pull request, dan tinjauan rekan (<i>review</i>).",
    "Mencari asal sebuah baris dengan <code>git log</code>, <code>git blame</code>, dan <code>git show</code>.",
    "Memperbaiki commit yang belum dikirim dengan <code>--amend</code> dan <code>git reset</code>, serta tahu apa yang hilang pada <code>--hard</code>.",
    "Menyimpan pekerjaan sementara dengan <code>git stash</code>, memakai <code>git rebase</code> dan <code>git cherry-pick</code>, dan menandai versi dengan <code>git tag</code>.",
    "Menjelaskan beda trunk-based development dan Gitflow.",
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
    { term: "reflog", def: "Catatan di laptopmu tentang setiap posisi yang pernah ditunjuk <code>HEAD</code>, berguna untuk menemukan commit yang ditinggalkan." },
    { term: "stash", def: "Tempat simpanan sementara untuk perubahan yang belum di-commit." },
    { term: "rebase", def: "Membuat ulang commit sebuah branch di atas ujung branch lain, sehingga riwayatnya lurus." },
    { term: "cherry-pick", def: "Menyalin perubahan dari satu commit tertentu ke branch yang sedang aktif sebagai commit baru." },
    { term: "tag", def: "Nama tetap yang ditempel pada satu commit, biasanya untuk menandai versi." },
    { term: "trunk-based development", def: "Cara kerja tim yang menggabungkan perubahan kecil ke satu branch utama sesering mungkin." },
    { term: "gitflow", def: "Model branch dengan <code>master</code>, <code>develop</code>, dan branch bantu untuk fitur, rilis, dan perbaikan mendesak." },
  ],
  introduces: [],
  sections: [
    {
      title: "Berkas query_final_v3_fix2.sql, yang mana yang benar?",
      isi: [
        `<p>Kamu mewarisi folder laporan berisi <code>query_final.sql</code>, <code>query_final_v2.sql</code>, dan <code>query_final_v3_fix2.sql</code>. Di folder lain ada lagi <code>laporan_final.sql</code> dan <code>laporan_final2.sql</code>. Mana yang dipakai tim keuangan? Apa yang berubah dari v2, dan kenapa? Nama berkas tidak bisa menjawabnya, dan pada salinan seperti itu perubahan dua orang mudah saling menimpa.</p>
<p>Sistem yang mencatat setiap versi berkas beserta siapa yang mengubah, kapan, dan kenapa disebut <b>version control</b>. Yang dipakai hampir di mana-mana adalah <b>Git</b>, program gratis dan terbuka yang jalan di laptopmu. Folder yang riwayatnya dicatat Git disebut <b>repo</b> (dari <i>repository</i>, tempat penyimpanan). Riwayatnya ada di subfolder tersembunyi <code>.git</code> di dalam folder itu, jadi kamu bisa mencatat dan membaca riwayat tanpa internet.</p>
<p><b>GitHub</b> berbeda dengan Git: ia layanan web untuk menyimpan salinan repo, berbagi dengan tim, dan memeriksa perubahan. Git adalah alatnya, GitHub tempat berkumpulnya.</p>
<p>Yang disimpan data engineer di Git adalah query SQL, skrip, dan berkas pengaturan.</p>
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
<p>Bentuk umumnya <code>git add nama-berkas</code> dan <code>git commit -m "pesan"</code>. Sesudah <code>git add</code>, <code>git status</code> memindahkan berkas itu ke daftar <i>Changes to be committed</i> (perubahan yang akan disimpan).</p>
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
        `<p><code>git diff</code> tanpa tambahan hanya menunjukkan perubahan yang <b>belum</b> masuk staging area. Yang sudah dipilih dilihat dengan <code>git diff --staged</code> (<code>--cached</code> artinya sama). Biasakan membacanya sebelum commit, supaya baris uji coba yang lupa dihapus tidak ikut.</p>
<p>Perubahan tadi belum mau kamu simpan. Buang dengan <code>git restore</code>:</p>`,
        { lang: "shell", code: `git restore laporan.sql
git status`,
          keluaran: `On branch main
nothing to commit, working tree clean`,
          note: "Berkas kembali ke isi commit terakhir, dan perubahan yang dibuang <b>hilang</b>. <i>Working tree clean</i> berarti tidak ada bedanya. Kalau kamu hanya ingin mengeluarkan berkas dari staging area tanpa mengubah isinya, pakai <code>git restore --staged laporan.sql</code>." },
        `<p>Tiga bentuk <code>git restore</code> mudah tertukar:</p>
<div class="tw"><table class="t"><tr><th>Perintah</th><th>Yang berubah</th><th>Ketikanmu hilang?</th></tr>
<tr><td><code>git restore nama-berkas</code></td><td>berkas di folder kembali ke isi staging area (kalau tidak ada yang dipilih, sama dengan commit terakhir)</td><td>ya</td></tr>
<tr><td><code>git restore --staged nama-berkas</code></td><td>berkas dikeluarkan dari staging area</td><td>tidak</td></tr>
<tr><td><code>git restore --source HEAD~1 nama-berkas</code></td><td>berkas di folder diisi versi dari commit sebelum yang terakhir</td><td>ya, yang belum tersimpan</td></tr></table></div>
<p><code>HEAD</code> adalah penunjuk ke commit tempatmu berada, dan <code>HEAD~1</code> satu commit sebelumnya.</p>`,
        { lang: "shell", code: `git restore --staged laporan.sql
git status`,
          keluaran: `On branch main
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   laporan.sql

no changes added to commit (use "git add" and/or "git commit -a")`,
          note: "Contoh di repo percobaan, sesudah <code>git add laporan.sql</code>. Berkas keluar dari staging area, tetapi perubahannya masih ada di folder." },
        `<h3>Pesan commit untuk orang lain</h3>
<p>Enam bulan lagi, seseorang (bisa kamu sendiri) bertanya kenapa sebuah baris berubah. Aturan yang dipakai luas:</p>
<ul><li>Judul pendek, paling banyak sekitar 50 karakter. Judul inilah yang tampil di <code>git log --oneline</code>.</li>
<li>Bentuk perintah, seolah menyuruh kode berubah: "Add order count query", bukan "Added ...". Panduan proyek Git sendiri meminta bentuk ini.</li>
<li>Contoh buruk: <code>update</code>, <code>fix bug</code>. Contoh baik: <code>Fix date filter in monthly sales query</code>.</li>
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
<p>Itu fungsi <b>branch</b> (cabang): jalur kerja bernama. Eksperimen yang gagal cukup dibuang bersama branch-nya. Sebenarnya ia hanya penunjuk ke satu commit, dan penunjuk itu maju setiap kali kamu commit di jalurnya. <code>git switch -c nama</code> membuat branch dari posisimu sekarang lalu pindah ke sana (<code>git switch nama</code> pindah ke yang sudah ada). Pakai nama yang menjelaskan isinya, huruf kecil bertanda hubung, misalnya <code>fix-monthly-revenue</code>. <code>git branch</code> menampilkan daftar branch, dan <code>git branch -d nama-branch</code> menghapus branch yang sudah digabung.</p>`,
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
        `<details class="lanjut"><summary>Ada juga git rebase</summary><p><code>git rebase</code> membuat ulang commit-mu di atas ujung branch lain, sehingga riwayatnya lurus tanpa merge commit. Karena dibuat ulang, hash-nya berubah. Dokumentasi Git memperingatkan agar riwayat yang sudah dibagikan tidak di-rebase. Halaman ini memakai merge.</p></details>`,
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
      title: "Baris ini siapa yang mengubah, dan kenapa?",
      isi: [
        `<p>Tim keuangan bertanya sejak kapan pesanan <i>shipped</i> ikut dihitung. Ingatanmu tidak perlu diandalkan, karena riwayat menyimpannya. Contoh di halaman ini dan beberapa halaman berikutnya direkam di repo percobaan yang disusun ulang dengan commit yang sama, jadi hash-nya berbeda dengan halaman sebelumnya.</p>
<p>Mulai dari daftar commit. <code>--oneline</code> meringkas satu commit satu baris, dan <code>--graph</code> menggambar percabangannya:</p>`,
        { lang: "shell", code: `git log --oneline --graph`,
          keluaran: `*   bf93b2f Merge branch 'tambah-shipped'
|\\
| * ec47f01 Include shipped orders in count
* | 2875a91 Name the order count column
|/
* e174d5b Count only completed orders
* 2dcbb90 Add order count query`,
          note: "Baca dari bawah ke atas: yang paling lama di bawah. Setiap <code>*</code> satu commit, dan garis miring menunjukkan jalur yang bercabang lalu bertemu." },
        `<p><code>git blame</code> menulis, untuk setiap baris berkas, commit mana yang terakhir mengubahnya, siapa, dan kapan:</p>`,
        { lang: "shell", code: `git blame laporan.sql`,
          keluaran: `bf93b2f (Sari 2026-12-28 06:28:04 +0700 1) select count(*) as jumlah_pesanan from app.orders where status in ('completed', 'shipped');`,
          note: "Dari kiri: hash commit, nama pembuat, waktu, nomor baris, lalu isinya. Baris ini terakhir ditulis di merge commit <code>bf93b2f</code>, tempat konflik diselesaikan. <i>Blame</i> artinya menyalahkan, tetapi pakai untuk mencari konteks, bukan mencari kambing hitam." },
        `<p>Hash tadi bisa dibuka dengan <code>git show</code>, yang menampilkan pembuat, waktu, pesan, dan perubahannya. Di sini yang dibuka commit yang memperkenalkan <i>shipped</i>:</p>`,
        { lang: "shell", code: `git show ec47f01`,
          keluaran: `commit ec47f01d4cfb4cd28cfa812f427f12b689504187
Author: Sari <sari@example.com>
Date:   Mon Dec 28 06:28:03 2026 +0700

    Include shipped orders in count

diff --git a/laporan.sql b/laporan.sql
index 9ee1fa4..b2f0fb1 100644
--- a/laporan.sql
+++ b/laporan.sql
@@ -1 +1 @@
-select count(*) from app.orders where status = 'completed';
+select count(*) from app.orders where status in ('completed', 'shipped');`,
          note: "Judul commit menyebut apa yang berubah, dan baris <code>Date</code> menyebut kapan perubahan itu ditulis di branch-nya. Angka di <code>main</code> baru ikut berubah sejak digabung, jadi untuk tim keuangan lihat juga tanggal merge commit-nya dengan <code>git show bf93b2f</code>. Di sini selisihnya satu detik, di kantor bisa berhari-hari. Untuk riwayat satu berkas saja, pakai <code>git log --oneline -- nama-berkas</code>; dua tanda minus memisahkan nama berkas dari nama branch." },
      ],
      cek: {
        q: "Kamu ingin tahu commit mana yang terakhir mengubah baris ke-12 di <code>laporan.sql</code> dan apa alasannya. Urutan mana yang paling langsung?",
        opsi: [
          { t: "<code>git blame laporan.sql</code>, lalu <code>git show</code> pada hash di baris 12", benar: true, kenapa: "blame menunjuk commit untuk baris itu, dan show menampilkan pesan serta perubahannya." },
          { t: "<code>git diff</code>, lalu <code>git status</code>", kenapa: "Keduanya hanya melihat perubahan yang belum di-commit, bukan riwayat." },
          { t: "<code>git log --oneline</code>, lalu menebak dari judulnya", kenapa: "Daftar judul tidak menyebut baris mana yang diubah." },
        ],
      },
      latihan: ["tools-02-18", "tools-02-19"],
    },
    {
      title: "Pesan commit-nya salah ketik",
      isi: [
        `<p>Kamu baru menulis <code>git commit -m "Add REDME"</code>. Commit itu belum dikirim ke mana pun, jadi boleh diperbaiki di tempat:</p>`,
        { lang: "shell", code: `git commit --amend -m "Add README"
git log --oneline -2`,
          keluaran: `[main 4ff48db] Add README
 Date: Mon Dec 28 06:28:06 2026 +0700
 1 file changed, 1 insertion(+)
 create mode 100644 README.md
4ff48db Add README
bf93b2f Merge branch 'tambah-shipped'`,
          note: "<code>--amend</code> mengganti commit terakhir dengan commit <b>baru</b> (hash-nya berubah). Kalau ada berkas yang tertinggal, <code>git add</code> dulu, lalu <code>git commit --amend --no-edit</code> supaya pesannya tetap." },
        `<p>Masalah lain: kamu terlanjur membuat commit berjudul <code>wip</code> (belum selesai) dan ingin membukanya lagi. <code>git reset</code> memindahkan penunjuk branch mundur. <code>HEAD~1</code> berarti satu commit sebelum yang sekarang. Pilihan <code>--soft</code> menentukan apa yang terjadi pada isinya:</p>`,
        { lang: "shell", code: `git reset --soft HEAD~1
git status`,
          keluaran: `On branch main
Changes to be committed:
  (use "git restore --staged <file>..." to unstage)
	new file:   cek.sql`,
          note: "Di repo ini commit <code>wip</code> berisi satu berkas baru, <code>cek.sql</code>. Commit-nya hilang dari riwayat branch, tetapi isinya masih ada di staging area, siap di-commit ulang." },
        `<p>Tanpa pilihan apa pun, reset memakai <code>--mixed</code>: commit dibatalkan <b>dan</b> isinya dikeluarkan dari staging area. Berkas di folder tetap ada.</p>`,
        { lang: "shell", code: `git reset HEAD~1
git status --short`,
          keluaran: `?? cek.sql`,
          note: "Dijalankan sesudah <code>wip</code> dibuat lagi. <code>--short</code> meringkas status; <code>??</code> berarti berkas yang belum dicatat Git." },
        `<div class="tw"><table class="t"><tr><th>Pilihan</th><th>Commit di branch</th><th>Staging area</th><th>Berkas di folder</th></tr>
<tr><td><code>--soft</code></td><td>mundur</td><td>tetap berisi</td><td>tetap</td></tr>
<tr><td><code>--mixed</code> (bawaan)</td><td>mundur</td><td>dikosongkan</td><td>tetap</td></tr>
<tr><td><code>--hard</code></td><td>mundur</td><td>dikosongkan</td><td><b>ditimpa</b></td></tr></table></div>
<aside class="jebak"><p><code>--amend</code> dan <code>git reset</code> mengganti riwayat. Pakai hanya untuk commit yang belum dikirim. Commit yang sudah dipegang orang lain jangan diganti.</p></aside>`,
      ],
      cek: {
        q: "Kamu membuat commit terlalu cepat dan belum mengirimnya. Kamu ingin membatalkan commit itu, tetapi perubahannya tetap siap di staging area. Perintah mana?",
        opsi: [
          { t: "<code>git reset --soft HEAD~1</code>", benar: true, kenapa: "Hanya penunjuk branch yang mundur. Staging area dan berkas tidak disentuh." },
          { t: "<code>git reset --hard HEAD~1</code>", kenapa: "Itu menimpa berkas di folder dengan versi lama, jadi perubahannya hilang." },
          { t: "<code>git restore --staged .</code>", kenapa: "Itu hanya mengosongkan staging area. Commit-nya tetap ada." },
        ],
      },
      latihan: ["tools-02-20"],
    },
    {
      title: "git reset --hard: apa yang benar-benar hilang?",
      isi: [
        `<p>Sebuah percobaan gagal total dan kamu ingin kembali persis ke keadaan satu commit sebelumnya. <code>git reset --hard</code> melakukannya, sekaligus menimpa berkas di folder.</p>`,
        { lang: "shell", code: `git log --oneline -2
git reset --hard HEAD~1`,
          keluaran: `fbd0543 Try a risky change
4ff48db Add README
HEAD is now at 4ff48db Add README`,
          note: "Berkas sekarang sama dengan isi commit <code>4ff48db</code>. Commit <code>fbd0543</code> tidak tampil lagi di <code>git log</code>." },
        `<p>Ada dua jenis kehilangan, dan bedanya besar:</p>
<ul><li><b>Perubahan yang belum di-commit</b> dan ditimpa <code>--hard</code> tidak pernah dicatat Git sebagai commit, jadi tidak ada yang bisa dipanggil kembali.</li>
<li><b>Commit yang ditinggalkan</b> masih ada untuk sementara. Git mencatat setiap perpindahan <code>HEAD</code> di laptopmu, dan catatan itu dibaca dengan <code>git reflog</code>.</li></ul>`,
        { lang: "shell", code: `git reflog -3`,
          keluaran: `4ff48db HEAD@{0}: reset: moving to HEAD~1
fbd0543 HEAD@{1}: commit: Try a risky change
4ff48db HEAD@{2}: reset: moving to HEAD~1`,
          note: "Baris kedua menunjukkan hash commit yang tadi ditinggalkan. <code>HEAD@{1}</code> berarti posisi HEAD satu langkah yang lalu." },
        { lang: "shell", code: `git reset --hard fbd0543
git log --oneline -1`,
          keluaran: `HEAD is now at fbd0543 Try a risky change
fbd0543 Try a risky change`,
          note: "Commit itu kembali. Reflog hanya ada di laptopmu, tidak ikut terkirim ke GitHub, dan menurut dokumentasi Git catatannya dibuang sesudah 90 hari (30 hari untuk commit yang sudah tidak dipakai branch mana pun)." },
        `<aside class="jebak"><p>Sebelum mengetik <code>--hard</code>, jalankan <code>git status</code>. Kalau ada perubahan yang belum di-commit dan mungkin masih dibutuhkan, simpan dulu dengan commit atau dengan cara di halaman berikut.</p></aside>`,
      ],
      cek: {
        q: "Kamu menjalankan <code>git reset --hard</code>. Ada satu commit lokal yang ikut tertinggal dan satu perubahan yang belum pernah di-commit. Mana yang masih bisa kamu cari lewat <code>git reflog</code>?",
        opsi: [
          { t: "Commit lokalnya saja", benar: true, kenapa: "Reflog mencatat commit yang pernah ditunjuk HEAD. Perubahan yang tidak pernah di-commit tidak tercatat." },
          { t: "Keduanya", kenapa: "Git tidak menyimpan perubahan yang belum di-commit sebagai riwayat." },
          { t: "Tidak ada satu pun", kenapa: "Commit yang ditinggalkan masih ada untuk sementara." },
        ],
      },
      latihan: ["tools-02-21", "tools-02-22"],
    },
    {
      title: "Ada permintaan mendadak, pekerjaanmu belum selesai",
      isi: [
        `<p>Kamu sedang mengubah <code>laporan.sql</code> di branch <code>laporan-kota</code>, setengah jadi, dan sudah membuat <code>catatan.txt</code>. Lalu ada permintaan mendesak di <code>main</code>. Commit setengah jadi tidak enak, membuang perubahan lebih tidak enak. <code>git stash</code> menaruh perubahan di tempat simpanan sementara dan mengembalikan folder ke keadaan bersih.</p>`,
        { lang: "shell", code: `git stash push -u -m "laporan per kota, belum selesai"
git status
git stash list`,
          keluaran: `Saved working directory and index state On laporan-kota: laporan per kota, belum selesai
On branch laporan-kota
nothing to commit, working tree clean
stash@{0}: On laporan-kota: laporan per kota, belum selesai`,
          note: "<code>-u</code> ikut menyimpan berkas yang belum dicatat, seperti <code>catatan.txt</code>. Tanpa <code>-u</code>, berkas itu tertinggal di folder. <code>-m</code> memberi judul supaya kamu mengenalinya nanti. <code>stash@{0}</code> adalah simpanan paling baru." },
        `<p>Sekarang kamu bebas <code>git switch main</code>, menyelesaikan yang mendesak, lalu kembali. <code>git stash pop</code> mengeluarkan simpanan terakhir:</p>`,
        { lang: "shell", code: `git switch laporan-kota
git stash pop`,
          keluaran: `On branch laporan-kota
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   laporan.sql

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	catatan.txt

no changes added to commit (use "git add" and/or "git commit -a")
Dropped refs/stash@{0} (6a59c8a10d0563c706aaa033cc9ea8c3804a9e50)`,
          note: "Pesan <code>Switched to branch</code> dari baris pertama tidak ditampilkan. Kalimat <i>Dropped</i> berarti simpanan itu sudah dikeluarkan dari daftar." },
        `<div class="tw"><table class="t"><tr><th>Perintah</th><th>Yang terjadi pada simpanan</th></tr>
<tr><td><code>git stash pop</code></td><td>diterapkan, lalu dibuang dari daftar. Kalau bentrok, simpanannya tetap ada</td></tr>
<tr><td><code>git stash apply</code></td><td>diterapkan, simpanannya tetap ada</td></tr>
<tr><td><code>git stash drop 'stash@{0}'</code></td><td>dibuang tanpa diterapkan</td></tr></table></div>
<aside class="jebak"><p>Di PowerShell, <code>stash@{0}</code> harus diapit kutip tunggal. Tanpa kutip, PowerShell membaca <code>@{ }</code> sebagai miliknya sendiri, dan Git menjawab <code>unknown switch</code>.</p></aside>
<p>Stash cocok untuk jeda pendek. Untuk pekerjaan yang ditinggal berhari-hari, commit di branch lebih aman karena bisa dikirim dan diberi penjelasan.</p>`,
      ],
      cek: {
        q: "Kamu menjalankan <code>git stash</code> tanpa <code>-u</code>. Folder berisi satu berkas yang diubah dan satu berkas baru yang belum pernah <code>git add</code>. Apa yang terjadi?",
        opsi: [
          { t: "Perubahan disimpan, berkas baru tetap di folder", benar: true, kenapa: "Bawaan stash hanya menyimpan berkas yang sudah dicatat. Berkas baru butuh <code>-u</code>." },
          { t: "Keduanya disimpan", kenapa: "Itu yang terjadi dengan <code>-u</code>." },
          { t: "Berkas baru terhapus", kenapa: "Stash tidak menghapus berkas yang tidak disimpannya." },
        ],
      },
      latihan: ["tools-02-23", "tools-02-24"],
    },
    {
      title: "main sudah maju: merge atau rebase?",
      isi: [
        `<p>Kamu punya branch <code>kolom-tanggal</code> dengan satu commit. Sementara itu rekanmu menambahkan commit di <code>main</code>. Riwayatnya bercabang:</p>`,
        { lang: "shell", code: `git log --oneline --graph --all -4`,
          keluaran: `* 6afda38 Add last order date query
| * 65c6f73 Explain how to run the report
|/
* 4ff48db Add README
*   bf93b2f Merge branch 'tambah-shipped'
|\\  `,
          note: "<code>--all</code> menampilkan semua branch, <code>-4</code> membatasi empat commit." },
        `<p><code>git merge main</code> di branch itu akan membuat merge commit. Pilihan lain adalah <code>git rebase main</code>: angkat commit-mu, lalu tempelkan ulang di atas ujung <code>main</code>.</p>`,
        { lang: "shell", code: `git rebase main
git log --oneline --graph --all -4`,
          keluaran: `Successfully rebased and updated refs/heads/kolom-tanggal.
* 892f39f Add last order date query
* 65c6f73 Explain how to run the report
* 4ff48db Add README
*   bf93b2f Merge branch 'tambah-shipped'
|\\  `,
          note: "Riwayatnya sekarang lurus. Perhatikan hash commit-mu berubah dari <code>6afda38</code> menjadi <code>892f39f</code>: itu commit baru dengan isi yang sama." },
        `<p>Sesudah rebase, <code>git switch main</code> lalu <code>git merge kolom-tanggal</code> tinggal maju lurus (<i>fast-forward</i>).</p>
<div class="tw"><table class="t"><tr><th></th><th>merge</th><th>rebase</th></tr>
<tr><td>Riwayat</td><td>bercabang, ada merge commit</td><td>lurus</td></tr>
<tr><td>Commit lama</td><td>tidak berubah</td><td>diganti dengan yang baru</td></tr>
<tr><td>Aman untuk commit yang sudah dibagikan</td><td>ya</td><td>tidak</td></tr></table></div>
<p>Kalau rebase berhenti karena konflik, betulkan berkasnya, <code>git add</code>, lalu <code>git rebase --continue</code>. Untuk membatalkan seluruhnya, <code>git rebase --abort</code>.</p>`,
      ],
      cek: {
        q: "Branch <code>laporan-kota</code> sudah kamu kirim, dan Rani menambahkan commit di atasnya. Kamu ingin memasukkan kabar terbaru dari <code>main</code>. Pilihan mana yang tidak mengganggu Rani?",
        opsi: [
          { t: "<code>git merge main</code> di branch itu", benar: true, kenapa: "Merge hanya menambah commit. Commit yang sudah dipegang Rani tidak diganti." },
          { t: "<code>git rebase main</code>, lalu kirim paksa ke GitHub", kenapa: "Commit diganti dengan yang baru, dan kiriman paksa bisa membuang commit Rani." },
          { t: "<code>git reset --hard main</code>", kenapa: "Itu membuang commit di branch itu dari penunjuknya." },
        ],
      },
      latihan: ["tools-02-25"],
    },
    {
      title: "Aku cuma butuh satu perbaikan dari branch itu",
      isi: [
        `<p>Di branch <code>eksperimen</code> ada tiga commit. Hanya yang di tengah, perbaikan tanggal akhir laporan, yang sudah matang. Menggabungkan seluruh branch akan membawa draf yang belum jadi.</p>`,
        { lang: "shell", code: `git log --oneline -3`,
          keluaran: `39d3d38 Try another daily layout
e4c2c28 Fix report end date
dd9e42a Draft daily report`,
          note: "Ini dijalankan di branch <code>eksperimen</code>. Catat hash commit yang dibutuhkan: <code>e4c2c28</code>." },
        `<p><code>git cherry-pick</code> menyalin perubahan dari satu commit ke branch tempatmu berada, sebagai commit baru:</p>`,
        { lang: "shell", code: `git switch main
git cherry-pick e4c2c28
git log --oneline -2`,
          keluaran: `[main ac92831] Fix report end date
 Date: Mon Dec 28 06:28:21 2026 +0700
 1 file changed, 1 insertion(+), 1 deletion(-)
ac92831 Fix report end date
892f39f Add last order date query`,
          note: "Judulnya sama, hash-nya baru (<code>ac92831</code>). Draf harian tidak ikut ke <code>main</code>. Pesan <code>Switched to branch</code> tidak ditampilkan." },
        `<p>Perintah ini butuh folder yang bersih, tanpa perubahan yang belum di-commit. Kalau bentrok, selesaikan seperti konflik merge, <code>git add</code>, lalu <code>git cherry-pick --continue</code>, atau batalkan dengan <code>--abort</code>.</p>
<p>Branch percobaan yang commit-nya belum digabung ditolak oleh <code>git branch -d</code>. Kalau memang mau dibuang, pakai huruf besar: <code>git branch -D eksperimen</code>. Periksa dulu, karena commit di dalamnya ikut ditinggalkan.</p>
<aside class="kerja"><p>Cherry-pick sering dipakai untuk membawa satu perbaikan mendesak ke versi yang sedang dipakai tanpa membawa pekerjaan lain. Kalau kamu sering melakukannya antar-branch yang sama, itu tanda alur branch timnya perlu dibicarakan.</p></aside>`,
      ],
      cek: {
        q: "Apa beda <code>git cherry-pick</code> dengan <code>git merge</code>?",
        opsi: [
          { t: "cherry-pick menyalin commit yang dipilih, merge membawa seluruh branch", benar: true, kenapa: "Cherry-pick membuat commit baru berisi perubahan dari commit yang kamu sebut saja." },
          { t: "cherry-pick memindahkan commit sehingga hilang dari asalnya", kenapa: "Commit asal tetap ada di branch-nya." },
          { t: "cherry-pick menghapus branch sumber", kenapa: "Tidak ada branch yang dihapus." },
        ],
      },
      latihan: ["tools-02-26"],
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
<aside class="jebak"><p><code>.gitignore</code> hanya berlaku untuk berkas yang <b>belum</b> dicatat. Yang terlanjur di-commit dikeluarkan dengan <code>git rm --cached nama-berkas</code>, lalu commit. Berkas di laptopmu tetap ada, tetapi di laptop rekan berkas itu ikut terhapus saat mereka <code>git pull</code>, jadi minta mereka menyalinnya dulu. Rahasia yang terlanjur dikirim ke GitHub harus dianggap bocor: menurut dokumentasi GitHub, langkah pertama adalah mencabut atau menggantinya, karena isinya masih ada di riwayat.</p></aside>
<h3>Susunan proyek yang rapi</h3>
<pre>proyek-penjualan/
  README.md         penjelasan proyek dan cara menjalankannya
  .gitignore        data/, .env
  .env.example      nama pengaturan, nilai kosong
  sql/              query
  scripts/          skrip pengolahan data
  notebooks/        notebook
  data/             data lokal, tidak di-commit</pre>
<p><i>README</i> adalah berkas penjelasan proyek; GitHub menampilkannya di halaman depan repo. Repo berisi yang dibutuhkan untuk <b>membuat ulang</b> hasil, sedangkan datanya diambil lagi dari sumbernya. <i>Notebook</i> (berkas berisi kode beserta hasil jalannya) bisa memuat potongan data dan membuat diff-nya panjang, jadi hapus hasil jalannya sebelum commit kalau sensitif.</p>`,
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
<p>Di laptop lain, <code>git clone URL</code> menyalin repo beserta seluruh riwayatnya ke folder baru, dan remote asalnya otomatis bernama origin.</p>`,
        { lang: "shell", code: `cd $HOME
git clone https://github.com/NAMA-AKUN/latihan-git.git latihan-git-salinan` },
        `<h3>Rekanmu sudah mengirim duluan</h3>
<p>Bentuk umumnya <code>git remote add origin URL</code> untuk menyambungkan, dan <code>git push -u origin nama-branch</code> untuk mengirim branch pertama kali.</p>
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
        `<p>Kalau laptopmu dan GitHub sama-sama punya commit baru, cara <code>git pull</code> menggabungkan bergantung pada pengaturan <code>pull.rebase</code> dan <code>pull.ff</code>. Tanpa pengaturan itu, ia berhenti tanpa menggabungkan apa pun dan memintamu memilih caranya. <code>git pull --no-rebase</code> membuat merge commit seperti di atas. Supaya tidak sampai ke sana, jangan commit langsung di <code>main</code>. Bekerjalah di branch, sehingga <code>git pull</code> di main selalu tinggal maju lurus.</p>`,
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
      title: "Rekanmu sudah mengirim: fetch atau pull?",
      isi: [
        `<p>Perintah <code>git remote</code>, <code>push</code>, <code>clone</code>, <code>fetch</code>, dan <code>pull</code> bisa dicoba tanpa akun GitHub. Buat repo tanpa folder kerja (<i>bare</i>) yang berperan sebagai GitHub, di folder sebelah repo latihanmu:</p>`,
        { lang: "shell", code: `git init --bare ../github.git
git remote add origin ../github.git
git remote -v
git push -u origin main`,
          keluaran: `origin	../github.git (fetch)
origin	../github.git (push)
To ../github.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.`,
          note: "Baris pertama mencetak alamat folder barunya, tidak ditampilkan di sini. Dijalankan di repo yang belum punya remote bernama origin. <code>git remote add</code> mendaftarkan alamat dengan julukan <code>origin</code>. Kalau origin sudah ada atau alamatnya salah, ganti dengan <code>git remote set-url origin alamat-baru</code>." },
        `<p>Rani lalu menyalinnya (dari folder di atas repo-mu: <code>git clone github.git salinan-rani</code>), menambah satu baris di <code>README.md</code>, commit, dan push. Di repo-mu:</p>`,
        { lang: "shell", code: `git fetch
git status`,
          keluaran: `From ../github
   ac92831..8c9cc54  main       -> origin/main
On branch main
Your branch is behind 'origin/main' by 1 commit, and can be fast-forwarded.
  (use "git pull" to update your local branch)

nothing to commit, working tree clean`,
          note: "<code>fetch</code> mengambil commit baru, tetapi berkasmu belum berubah." },
        `<p>Itu gunanya fetch: kamu bisa membaca dulu apa yang datang.</p>`,
        { lang: "shell", code: `git log --oneline main..origin/main
git diff main origin/main`,
          keluaran: `8c9cc54 Add report owner to README
diff --git a/README.md b/README.md
index e881dba..6f4bd48 100644
--- a/README.md
+++ b/README.md
@@ -1,2 +1,3 @@
 # Laporan pesanan
 Jalankan laporan.sql.
+Pemilik: tim data.`,
          note: "<code>main..origin/main</code> berarti commit yang ada di <code>origin/main</code> tetapi belum ada di <code>main</code>-mu." },
        { lang: "shell", code: `git pull`,
          keluaran: `Updating ac92831..8c9cc54
Fast-forward
 README.md | 1 +
 1 file changed, 1 insertion(+)`,
          note: "<code>pull</code> adalah fetch ditambah penggabungan. Karena <code>main</code>-mu tidak punya commit baru, cukup maju lurus." },
        `<h3>Kalau dua-duanya punya commit baru</h3>
<p>Kamu dan Rani sama-sama commit di <code>main</code>. <code>git push</code> ditolak dengan <code>(fetch first)</code>. Yang dilakukan <code>git pull</code> sesudahnya bergantung pada pengaturan <code>pull.rebase</code> dan <code>pull.ff</code>. Di laptop perekaman, pemasang Git for Windows sudah mengisi <code>pull.rebase=false</code>, sehingga <code>git pull</code> membuat merge commit. Tanpa pengaturan apa pun, Git berhenti dengan <code>Need to specify how to reconcile divergent branches</code>. Sebut pilihanmu di perintahnya supaya tidak bergantung pada pengaturan:</p>
<div class="tw"><table class="t"><tr><th>Perintah</th><th>Hasil saat keduanya punya commit baru</th></tr>
<tr><td><code>git pull --no-rebase</code></td><td>merge commit</td></tr>
<tr><td><code>git pull --rebase</code></td><td>commit-mu yang belum dikirim ditempel ulang di atas commit Rani</td></tr>
<tr><td><code>git pull --ff-only</code></td><td>berhenti dengan <code>Not possible to fast-forward</code>; tidak ada yang berubah</td></tr></table></div>
<p><code>git clone</code> juga punya pilihan yang sering dipakai: <code>git clone URL nama-folder</code> menentukan folder tujuan, dan <code>git clone --branch nama URL</code> langsung berada di branch itu. <code>git branch -a</code> menampilkan juga branch pelacak seperti <code>remotes/origin/main</code>.</p>`,
      ],
      cek: {
        q: "Kamu ingin tahu apa yang dikirim rekan sebelum berkasmu berubah sedikit pun. Urutan mana yang tepat?",
        opsi: [
          { t: "<code>git fetch</code>, lalu <code>git log main..origin/main</code>", benar: true, kenapa: "Fetch hanya mengambil. Log menunjukkan commit yang belum kamu punya." },
          { t: "<code>git pull</code>, lalu <code>git log</code>", kenapa: "Pull sudah menggabungkan, jadi berkasmu sudah berubah." },
          { t: "<code>git clone</code> lagi ke folder baru", kenapa: "Bisa melihat, tetapi membuat salinan baru yang tidak perlu dan tidak membandingkan dengan pekerjaanmu." },
        ],
      },
      latihan: ["tools-02-28"],
    },
    {
      title: "Versi mana yang dipakai waktu tutup buku?",
      isi: [
        `<p>Laporan Oktober sudah diserahkan. Sebulan lagi orang akan bertanya: query versi mana yang dipakai? Hash seperti <code>ac92831</code> susah diingat. <b>Tag</b> adalah nama tetap yang ditempel pada satu commit.</p>`,
        { lang: "shell", code: `git tag -a v1.0 -m "Laporan Oktober 2025"
git tag`,
          keluaran: `v1.0`,
          note: "<code>-a</code> membuat <i>annotated tag</i> (tag beranotasi): menyimpan nama pembuat, tanggal, dan pesan. <code>git tag</code> saja menampilkan daftarnya." },
        { lang: "shell", code: `git show v1.0 --stat`,
          keluaran: `tag v1.0
Tagger: Sari <sari@example.com>
Date:   Mon Dec 28 06:28:23 2026 +0700

Laporan Oktober 2025

commit ac928311e4df808a179848c335e1911307cd99c4
Author: Sari <sari@example.com>
Date:   Mon Dec 28 06:28:21 2026 +0700

    Fix report end date

 laporan.sql | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)`,
          note: "Bagian atas keterangan tag, bagian bawah commit yang ditandai. <code>--stat</code> meringkas berkas yang berubah, tanpa isinya." },
        `<p>Berbeda dengan branch, tag tidak ikut maju saat ada commit baru. Tanpa <code>-a</code> (<code>git tag v1.0</code>), hasilnya <i>lightweight tag</i>, hanya nama tanpa keterangan, cocok untuk penanda sementara.</p>
<aside class="jebak"><p><code>git push</code> biasa tidak mengirim tag. Kirim satu per satu dengan <code>git push origin v1.0</code>, atau semua dengan <code>git push origin --tags</code>. Kalau tag salah dan belum dikirim, hapus dengan <code>git tag -d v1.0</code>.</p></aside>`,
      ],
      cek: {
        q: "Kamu membuat tag <code>v1.0</code>, lalu <code>git push</code>. Rekanmu tidak menemukan tag itu di GitHub. Kenapa?",
        opsi: [
          { t: "Tag harus dikirim tersendiri", benar: true, kenapa: "<code>git push</code> biasa hanya mengirim branch. Pakai <code>git push origin v1.0</code>." },
          { t: "Tag hanya bisa dibuat di GitHub", kenapa: "Tag bisa dibuat di laptop lalu dikirim." },
          { t: "Tag terhapus saat push", kenapa: "Push tidak menghapus tag lokal." },
        ],
      },
      latihan: ["tools-02-27"],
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
<p>Sebuah commit merusak query laporan dan sudah dikirim. Jangan hapus dari riwayat: rekan sudah memegangnya. <code>git revert hash-commit</code> membuat commit <b>baru</b> yang membalik isinya.</p>`,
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
<aside class="kerja"><p>Microsoft Fabric juga memakai Git: workspace Fabric (ruang kerja tim) bisa dihubungkan ke satu branch di repo Azure DevOps atau GitHub, dan isinya disimpan sebagai berkas di branch itu.</p></aside>`,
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
      title: "Branch berumur pendek atau Gitflow?",
      isi: [
        `<p>Di wawancara atau hari pertama di tim baru, kamu akan ditanya: "branching strategy kalian apa?" Artinya aturan tim tentang branch mana yang ada, berapa lama hidupnya, dan ke mana digabung. Dua nama yang paling sering disebut:</p>
<h3>Trunk-based development</h3>
<p><i>Trunk</i> (batang) adalah satu branch utama, biasanya <code>main</code>. Semua orang menggabungkan ke sana sesering mungkin, lewat branch yang berumur pendek (hitungan jam sampai satu-dua hari) atau langsung. Tidak ada branch panjang lain untuk pengembangan. Pekerjaan yang belum selesai disembunyikan dengan <b>feature flag</b>, yaitu sakelar pengaturan yang mematikan fitur sampai siap.</p>
<ol class="alur"><li>main <small>selalu bisa dipakai</small></li><li>branch pendek <small>satu perubahan kecil</small></li><li>pull request <small>diperiksa cepat</small></li><li>kembali ke main</li></ol>
<p>Alur di halaman pull request sebelumnya termasuk golongan ini.</p>
<h3>Gitflow</h3>
<p><b>Gitflow</b> adalah model yang ditulis Vincent Driessen pada 2010, dengan beberapa jenis branch:</p>
<div class="tw"><table class="t"><tr><th>Branch</th><th>Isinya</th><th>Dibuat dari</th><th>Digabung ke</th></tr>
<tr><td><code>master</code> (atau <code>main</code>)</td><td>versi yang dipakai pengguna</td><td colspan="2">hidup selamanya</td></tr>
<tr><td><code>develop</code></td><td>kumpulan pekerjaan untuk rilis berikutnya</td><td colspan="2">hidup selamanya</td></tr>
<tr><td><code>feature/*</code></td><td>satu fitur</td><td>develop</td><td>develop</td></tr>
<tr><td><code>release/*</code></td><td>persiapan satu rilis</td><td>develop</td><td>master dan develop</td></tr>
<tr><td><code>hotfix/*</code></td><td>perbaikan mendesak di versi yang dipakai</td><td>master</td><td>master dan develop</td></tr></table></div>
<p>Pada 2020 penulisnya menambahkan catatan: kalau tim merilis terus-menerus, misalnya aplikasi web, pakai alur yang jauh lebih sederhana. Gitflow lebih cocok untuk perangkat lunak yang punya nomor versi dan beberapa versi yang dirawat sekaligus.</p>
<h3>Untuk kerja data</h3>
<p>Query dan pipeline (rangkaian langkah pemindah data) biasanya hanya punya satu versi yang jalan. Asumsi yang masuk akal untuk memulai adalah trunk-based: branch pendek ke <code>main</code>, ditambah tag saat ada yang perlu ditandai. Tetapi yang berlaku adalah aturan tim. Tanyakan: branch mana yang dipakai produksi (sistem yang dipakai sungguhan), dari mana membuat branch baru, dan siapa yang boleh menggabungkan.</p>`,
      ],
      cek: {
        q: "Tim memakai Gitflow. Ada kesalahan di laporan yang sedang dipakai, sementara <code>develop</code> berisi pekerjaan setengah jadi. Dari mana branch perbaikannya dibuat?",
        opsi: [
          { t: "Dari <code>master</code>, lalu digabung ke <code>master</code> dan <code>develop</code>", benar: true, kenapa: "Itu branch hotfix: berangkat dari versi yang dipakai, dan perbaikannya juga dibawa ke develop supaya tidak hilang di rilis berikutnya." },
          { t: "Dari <code>develop</code>, lalu digabung ke <code>master</code>", kenapa: "Pekerjaan setengah jadi di develop akan ikut terbawa." },
          { t: "Dari <code>feature</code> yang sedang dikerjakan", kenapa: "Perbaikan jadi tercampur dengan fitur yang belum selesai." },
        ],
      },
      latihan: ["tools-02-29", "tools-02-30"],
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
  perintah: [
    { kelompok: "Menyiapkan", bentuk: "git --version\ngit config --global user.name \"Nama\"\ngit config --global user.email \"email\"\ngit config --global init.defaultBranch main\ngit config --global --list", arti: "Memeriksa Git terpasang dan mengisi identitas. Nama dan email hanya label, bukan cara masuk ke GitHub." },
    { bentuk: "git init -b main", arti: "Menjadikan folder ini repo dengan branch pertama main." },
    { bentuk: "git clone URL\ngit clone URL folder\ngit clone --branch nama URL\ngit init --bare folder.git", arti: "Menyalin repo beserta riwayatnya, atau membuat repo tanpa folder kerja sebagai tujuan push." },
    { kelompok: "Mencatat dan melihat perubahan", bentuk: "git status\ngit status --short", arti: "Berkas mana yang baru, berubah, atau sudah dipilih." },
    { bentuk: "git add nama-berkas\ngit commit -m \"judul\"\ngit commit -m \"judul\" -m \"alasan\"\ngit commit --no-edit", arti: "Memilih lalu menyimpan. Lupa git add berarti tidak ikut tersimpan." },
    { bentuk: "git diff\ngit diff --staged\ngit diff branchA branchB", arti: "Perubahan yang belum dipilih, yang sudah dipilih, atau beda dua branch." },
    { bentuk: "git log --oneline\ngit log --oneline --graph --all -n\ngit log --oneline -- berkas\ngit log --oneline main..origin/main", arti: "Riwayat ringkas, bergambar, untuk satu berkas, atau commit yang belum ada di main." },
    { bentuk: "git show hash\ngit show tag --stat", arti: "Membuka satu commit atau tag." },
    { bentuk: "git blame berkas", arti: "Commit terakhir yang mengubah setiap baris." },
    { kelompok: "Membatalkan", bentuk: "git restore berkas\ngit restore --staged berkas\ngit restore --source HEAD~1 berkas", arti: "Membuang ketikan, mengeluarkan dari staging area, atau mengambil versi lama. Yang belum tersimpan bisa hilang." },
    { bentuk: "git commit --amend -m \"judul\"\ngit commit --amend --no-edit", arti: "Mengganti commit terakhir. Hanya untuk yang belum dikirim." },
    { bentuk: "git reset --soft HEAD~1\ngit reset HEAD~1\ngit reset --hard HEAD~1\ngit reset", arti: "Mundur satu commit: isi tetap dipilih, tidak dipilih, atau ditimpa. Tanpa sasaran, reset hanya mengosongkan staging area." },
    { bentuk: "git reflog", arti: "Posisi HEAD sebelumnya, untuk menemukan commit yang ditinggalkan." },
    { bentuk: "git revert hash-commit\ngit revert --no-edit HEAD", arti: "Commit baru yang membalik commit lama. Cara aman untuk yang sudah dikirim." },
    { bentuk: "git rm --cached berkas", arti: "Berhenti mencatat berkas tanpa menghapusnya dari laptopmu (di laptop rekan ia terhapus saat git pull). Isinya tetap ada di riwayat." },
    { kelompok: "Branch", bentuk: "git branch\ngit branch -a\ngit switch nama\ngit switch -c nama", arti: "Melihat, pindah, dan membuat branch." },
    { bentuk: "git branch -d nama\ngit branch -D nama", arti: "Menghapus branch; -D memaksa walau belum digabung." },
    { bentuk: "git merge sumber\ngit merge --abort", arti: "Menggabungkan sumber ke branch tempatmu berada, atau membatalkan merge yang konflik." },
    { bentuk: "git rebase main\ngit rebase --continue\ngit rebase --abort", arti: "Menempel ulang commit di atas main. Jangan untuk commit yang sudah dibagikan." },
    { bentuk: "git cherry-pick hash\ngit cherry-pick --continue\ngit cherry-pick --abort", arti: "Menyalin satu commit." },
    { kelompok: "Simpanan sementara dan tag", bentuk: "git stash push -u -m \"pesan\"\ngit stash list\ngit stash pop\ngit stash apply 'stash@{0}'\ngit stash drop 'stash@{0}'", arti: "Menyimpan, melihat, mengeluarkan, dan membuang simpanan. Di PowerShell stash@{0} diapit kutip tunggal." },
    { bentuk: "git tag\ngit tag -a v1.0 -m \"pesan\"\ngit tag v1.0\ngit tag -d v1.0\ngit push origin v1.0\ngit push origin --tags", arti: "Menandai versi. Tag tidak ikut terkirim oleh git push biasa." },
    { kelompok: "Remote", bentuk: "git remote -v\ngit remote add origin URL\ngit remote set-url origin URL", arti: "Melihat, menambah, dan mengganti alamat remote." },
    { bentuk: "git push\ngit push -u origin nama-branch", arti: "Mengirim commit; -u mencatat pasangan branch. Jangan memaksa dengan --force di branch bersama." },
    { bentuk: "git fetch\ngit pull\ngit pull --rebase\ngit pull --no-rebase\ngit pull --ff-only", arti: "fetch hanya mengambil; pull mengambil lalu menggabungkan dengan cara yang dipilih." },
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
    "git log, git blame, dan git show menjawab siapa mengubah baris apa, kapan, dan kenapa.",
    "Yang belum dikirim boleh diubah dengan --amend atau git reset; --hard menimpa berkas, dan reflog hanya menyelamatkan yang pernah di-commit.",
    "git stash menyimpan sementara, git rebase meluruskan riwayat commit yang belum dibagikan, git cherry-pick menyalin satu commit, git tag menandai versi.",
    "git fetch hanya mengambil; git pull juga menggabungkan.",
    "Trunk-based: branch pendek ke satu branch utama. Gitflow: master, develop, feature, release, hotfix.",
    "Commit yang sudah di-push dibatalkan dengan git revert, bukan dengan mengubah riwayat.",
  ],
  drills,
};
