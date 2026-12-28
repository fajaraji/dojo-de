// Soal bab tools-02. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
    {
      id: "tools-02-01", kind: "paste",
      prompt: "Pastikan Git terpasang di laptopmu. Jalankan perintah di bawah, lalu tempel keluarannya.",
      command: "git --version",
      expect: String.raw`git version \d+\.\d+`,
      sampleOutput: "git version 2.56.0.windows.4",
      why: "Keluaran berbentuk git version diikuti nomor versi berarti PowerShell menemukan program Git.",
      hint: "Kalau muncul pesan bahwa git tidak dikenali, pasang Git for Windows dulu, lalu tutup dan buka lagi PowerShell.",
    },
    {
      id: "tools-02-02", kind: "paste",
      prompt: "Atur identitas dan nama branch awal (ganti nama dan email dengan milikmu), lalu tempel keluaran ketiga perintah terakhir.",
      command: `git config --global user.name "Nama Kamu"
git config --global user.email "nama@example.com"
git config --global init.defaultBranch main
git config --global user.name
git config --global user.email
git config --global init.defaultBranch`,
      expect: String.raw`\S+@\S+\.\S+[\s\S]*^\s*main\s*$`,
      sampleOutput: "Nama Kamu\nnama@example.com\nmain",
      why: "Tiga perintah terakhir membaca kembali pengaturan yang baru disimpan. Nama dan email akan tercatat di setiap commit; main menjadi nama branch pertama di repo baru.",
      hint: "Tiga perintah pertama tidak mencetak apa pun kalau berhasil. Kalau email tidak muncul, periksa tanda kutipnya.",
    },
    {
      id: "tools-02-03", kind: "paste",
      prompt: "Buat repo latihan dan commit pertama. Tempel seluruh keluarannya. Soal-soal berikutnya melanjutkan repo ini, jadi jangan hapus foldernya.",
      command: `cd $HOME
mkdir latihan-git
cd latihan-git
git init -b main
Set-Content laporan.sql "select count(*) from app.orders;"
git add laporan.sql
git commit -m "Add order count query"
git log --oneline`,
      expect: String.raw`^[0-9a-f]{7,40} (\(HEAD -> main\) )?Add order count query\s*$`,
      sampleOutput: `Initialized empty Git repository in C:/Users/kamu/latihan-git/.git/
[main (root-commit) 3874371] Add order count query
 1 file changed, 1 insertion(+)
 create mode 100644 laporan.sql
3874371 (HEAD -> main) Add order count query`,
      why: "Baris terakhir adalah keluaran git log --oneline: hash pendek commit, penanda HEAD -> main, dan judul commit. Hash-mu berbeda karena dihitung dari isi, nama pembuat, dan waktu.",
      hint: "Kalau folder latihan-git sudah ada dari percobaan sebelumnya, pakai nama folder lain. Kalau commit ditolak karena identitas belum diatur, kerjakan soal sebelumnya dulu.",
    },
    {
      id: "tools-02-04", kind: "paste",
      prompt: "Masih di folder latihan-git: buat branch filter-status, ubah query, commit, lalu tampilkan daftar branch. Tempel seluruh keluarannya.",
      command: `git switch -c filter-status
Set-Content laporan.sql "select count(*) from app.orders where status = 'completed';"
git add laporan.sql
git commit -m "Count only completed orders"
git branch`,
      expect: String.raw`(?=[\s\S]*^\*\s+filter-status\s*$)(?=[\s\S]*^\s+main\s*$)`,
      sampleOutput: `Switched to a new branch 'filter-status'
[filter-status 339aacf] Count only completed orders
 1 file changed, 1 insertion(+), 1 deletion(-)
* filter-status
  main`,
      why: "git branch menampilkan dua branch. Tanda bintang di depan filter-status menunjukkan kamu sedang berada di branch itu; commit barunya belum ada di main.",
      hint: "Pastikan kamu menjalankannya di dalam folder latihan-git (cek dengan pwd).",
    },
    {
      id: "tools-02-05", kind: "paste",
      prompt: "Gabungkan filter-status ke main, lalu tampilkan riwayat main. Tempel seluruh keluarannya.",
      command: `git switch main
git merge filter-status
git log --oneline`,
      expect: String.raw`(?=[\s\S]*^[0-9a-f]{7,40} (\([^)]*\) )?Count only completed orders\s*$)(?=[\s\S]*^[0-9a-f]{7,40} Add order count query\s*$)`,
      sampleOutput: `Switched to branch 'main'
Updating 3874371..339aacf
Fast-forward
 laporan.sql | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
339aacf (HEAD -> main, filter-status) Count only completed orders
3874371 Add order count query`,
      why: "main tidak punya commit baru sejak filter-status dibuat, jadi Git cukup memajukan penunjuk main (fast-forward). Riwayat main sekarang memuat kedua commit, dan HEAD -> main serta filter-status menunjuk commit yang sama.",
      hint: "Merge selalu dijalankan dari branch tujuan. Pindah dulu ke main, baru git merge nama-branch-sumber.",
    },
    {
      id: "tools-02-06", kind: "paste",
      prompt: "Buat konflik merge dengan sengaja: dua branch mengubah baris yang sama dengan cara berbeda. Tempel seluruh keluarannya, termasuk isi berkas di akhir.",
      command: `git switch -c tambah-shipped
Set-Content laporan.sql "select count(*) from app.orders where status in ('completed', 'shipped');"
git add laporan.sql
git commit -m "Include shipped orders in count"
git switch main
Set-Content laporan.sql "select count(*) as jumlah_pesanan from app.orders where status = 'completed';"
git add laporan.sql
git commit -m "Name the order count column"
git merge tambah-shipped
git status
Get-Content laporan.sql`,
      expect: String.raw`(?=[\s\S]*^<<<<<<< HEAD\s*$)(?=[\s\S]*^=======\s*$)(?=[\s\S]*^>>>>>>> tambah-shipped\s*$)`,
      sampleOutput: `Switched to a new branch 'tambah-shipped'
[tambah-shipped 6917a94] Include shipped orders in count
 1 file changed, 1 insertion(+), 1 deletion(-)
Switched to branch 'main'
[main 34d48e7] Name the order count column
 1 file changed, 1 insertion(+), 1 deletion(-)
Auto-merging laporan.sql
CONFLICT (content): Merge conflict in laporan.sql
Automatic merge failed; fix conflicts and then commit the result.
On branch main
You have unmerged paths.
  (fix conflicts and run "git commit")
  (use "git merge --abort" to abort the merge)

Unmerged paths:
  (use "git add <file>..." to mark resolution)
	both modified:   laporan.sql

no changes added to commit (use "git add" and/or "git commit -a")
<<<<<<< HEAD
select count(*) as jumlah_pesanan from app.orders where status = 'completed';
=======
select count(*) from app.orders where status in ('completed', 'shipped');
>>>>>>> tambah-shipped`,
      why: "Kedua branch mengubah satu-satunya baris di laporan.sql, jadi Git berhenti dan menulis kedua versi ke berkas. Bagian atas (HEAD) adalah versi main, bagian bawah adalah versi tambah-shipped.",
      hint: "Kalau tidak ada konflik, periksa apakah kedua commit benar-benar dibuat: satu di tambah-shipped dan satu lagi di main sesudah git switch main.",
    },
    {
      id: "tools-02-07", kind: "paste",
      prompt: "Selesaikan konfliknya: isi akhir memakai nama kolom dari main dan filter status dari tambah-shipped. Lalu tampilkan riwayat sebagai grafik dan tempel keluarannya.",
      command: `Set-Content laporan.sql "select count(*) as jumlah_pesanan from app.orders where status in ('completed', 'shipped');"
git add laporan.sql
git commit --no-edit
git log --oneline --graph`,
      expect: String.raw`(?=[\s\S]*^\*\s+[0-9a-f]{7,40}\b)(?=[\s\S]*^\|\\)(?=[\s\S]*^\|\s+\*\s+[0-9a-f]{7,40}\b.*Include shipped orders in count)(?=[\s\S]*^\*\s+\|\s+[0-9a-f]{7,40}\b.*Name the order count column)`,
      sampleOutput: `[main b4b6f4d] Merge branch 'tambah-shipped'
*   b4b6f4d (HEAD -> main) Merge branch 'tambah-shipped'
|\\
| * 6917a94 (tambah-shipped) Include shipped orders in count
* | 34d48e7 Name the order count column
|/
* 339aacf (filter-status) Count only completed orders
* 3874371 Add order count query`,
      why: "Set-Content menimpa seluruh isi berkas, sehingga penanda konflik ikut hilang. git add menandai konflik selesai, dan git commit --no-edit membuat merge commit dengan pesan yang disiapkan Git. Grafik menunjukkan dua jalur yang bertemu di merge commit itu.",
      hint: "Kalau git commit menolak dengan pesan tentang unmerged paths, berarti git add belum dijalankan setelah berkas diperbaiki.",
    },
    {
      id: "tools-02-08", kind: "paste",
      prompt: "Buat folder data dan berkas .env berisi kata sandi contoh, lalu buat .gitignore supaya keduanya tidak dicatat. Tempel keluaran git status.",
      command: `mkdir data
Set-Content data\\orders.csv "order_id,status"
Set-Content .env "DB_PASSWORD=contoh-saja"
Set-Content .gitignore "data/", ".env"
git status`,
      expect: String.raw`(?<![\s\S])(?![\s\S]*^\s*\.env\s*$)(?![\s\S]*^\s*data/)[\s\S]*^\s*\.gitignore\s*$`,
      sampleOutput: `    Directory: C:\\Users\\kamu\\latihan-git

Mode                 LastWriteTime         Length Name
----                 -------------         ------ ----
d-----        26/11/2026     10:15                data

On branch main
Untracked files:
  (use "git add <file>..." to include in what will be committed)
	.gitignore

nothing added to commit but untracked files present (use "git add" to track)`,
      why: "Hanya .gitignore yang muncul sebagai berkas belum dicatat. .env dan folder data/ cocok dengan pola di .gitignore, jadi Git tidak menampilkannya dan tidak akan memasukkannya lewat git add biasa.",
      hint: "Set-Content dengan dua teks dipisah koma menulis dua baris. Kalau .env masih muncul, buka .gitignore dengan Get-Content dan pastikan setiap pola ada di barisnya sendiri.",
    },
    {
      id: "tools-02-09", kind: "choice",
      prompt: "Kamu mengubah dua berkas: <code>harian.sql</code> sudah selesai, <code>bulanan.sql</code> belum. Bagaimana membuat commit yang hanya berisi <code>harian.sql</code>?",
      options: [
        "<code>git commit -m \"Fix daily query\"</code> saja, Git otomatis memilih berkas yang selesai",
        "<code>git add harian.sql</code>, lalu <code>git commit -m \"Fix daily query\"</code>",
        "<code>git add bulanan.sql</code>, lalu <code>git commit -m \"Fix daily query\"</code>",
        "Hapus dulu <code>bulanan.sql</code>, lalu commit",
      ],
      answer: 1,
      why: "git commit menyimpan isi staging area. Dengan hanya memasukkan harian.sql lewat git add, commit berisi berkas itu saja, dan perubahan di bulanan.sql tetap di working tree untuk commit berikutnya.",
      hint: "Ingat urutan working tree, staging area, lalu commit.",
    },
    {
      id: "tools-02-10", kind: "choice",
      prompt: "Mana pesan commit yang paling sesuai aturan di bab ini?",
      options: [
        "<code>update query</code>",
        "<code>Added filter for cancelled orders.</code>",
        "<code>Exclude cancelled orders from daily revenue</code>",
        "<code>perbaikan query pendapatan harian</code>",
      ],
      answer: 2,
      why: "<code>Exclude cancelled orders from daily revenue</code> berbahasa Inggris, berbentuk perintah, pendek, tanpa titik, dan menjelaskan apa yang berubah. <code>update query</code> terlalu umum, <code>Added filter…</code> memakai bentuk lampau dan titik, dan <code>perbaikan query pendapatan harian</code> tidak berbahasa Inggris.",
      hint: "Baca judulnya seolah-olah kamu menyuruh kode: \"(Please) ...\".",
    },
    {
      id: "tools-02-11", kind: "choice",
      prompt: "Berkas mana yang <b>tidak boleh</b> di-commit ke repo proyek data?",
      options: [
        "<code>.gitignore</code>",
        "<code>sql/monthly_sales.sql</code>",
        "<code>.env</code> berisi <code>DB_PASSWORD=...</code>",
        "<code>README.md</code>",
      ],
      answer: 2,
      why: ".env berisi pengaturan lokal dan rahasia seperti kata sandi database. Berkas ini masuk .gitignore. .gitignore sendiri, query SQL, dan README justru harus di-commit.",
      hint: "Mana yang berisi rahasia?",
    },
    {
      id: "tools-02-12", kind: "choice",
      prompt: "Kamu ingin melihat commit baru di GitHub tanpa mengubah branch lokalmu sama sekali. Perintah apa yang dipakai?",
      options: ["<code>git pull</code>", "<code>git fetch</code>", "<code>git push</code>", "<code>git clone</code>"],
      answer: 1,
      why: "git fetch mengambil commit baru ke branch pelacak seperti origin/main tanpa menyentuh branch-mu. git pull menjalankan fetch lalu langsung menggabungkan, git push mengirim commit, dan git clone membuat salinan repo baru.",
      hint: "Salah satu perintah ini adalah bagian pertama dari git pull.",
    },
    {
      id: "tools-02-13", kind: "choice", level: "wawancara",
      prompt: "Pewawancara bertanya: \"Branch <code>main</code> dipakai bersama tim. Kapan kamu memakai <code>git rebase</code>, dan kapan <code>git merge</code>?\" Jawaban mana yang paling tepat?",
      options: [
        "Rebase untuk branch bersama supaya riwayatnya lurus, merge untuk commit lokal.",
        "Rebase untuk commit lokal yang belum dibagikan, merge untuk riwayat yang sudah dibagikan.",
        "Merge dan rebase sama persis; bedanya hanya nama perintah.",
        "Rebase hanya dipakai untuk menghapus branch.",
      ],
      answer: 1,
      why: "Rebase memindahkan commit ke atas ujung branch lain dengan membuat commit baru, sehingga hash berubah. Dokumentasi Git memperingatkan agar riwayat yang sudah dibagikan tidak di-rebase. Merge mempertahankan riwayat apa adanya dan menambah merge commit kalau perlu.",
      hint: "Apa yang terjadi pada hash commit saat rebase, dan siapa saja yang sudah memegang commit lama itu?",
    },
    {
      id: "tools-02-14", kind: "explain",
      prompt: "Jelaskan dengan kalimatmu sendiri kenapa tim membuat branch terpisah untuk setiap perubahan (<i>feature branch</i>) dan pull request, bukan langsung commit ke <code>main</code>.",
      model: "Dengan feature branch, setiap perubahan dikerjakan di jalur terpisah, jadi main tetap berisi versi yang sudah diperiksa dan bisa dipakai. Pull request memberi tempat bagi rekan untuk membaca perubahan baris demi baris, memberi komentar, menjalankan pemeriksaan otomatis, lalu menyetujui atau meminta perbaikan sebelum digabung. Kesalahan tertangkap sebelum masuk main, riwayatnya tercatat bersama diskusinya, dan setiap orang tetap bisa menarik main tanpa ikut menarik pekerjaan yang belum selesai.",
      hint: "Pikirkan apa yang terjadi pada rekan yang menjalankan git pull di main kalau kamu commit query setengah jadi ke sana.",
    },
    {
      id: "tools-02-15", kind: "explain", level: "wawancara",
      prompt: "Pewawancara bertanya: \"Kamu sudah push commit yang merusak query laporan ke <code>main</code>, dan dua rekan sudah menariknya. Bagaimana kamu memperbaikinya? Bagaimana kalau commit itu juga berisi kata sandi database?\"",
      model: "Karena commit sudah dibagikan, saya tidak mengubah riwayat dengan reset, amend, atau force push, karena itu akan merusak salinan rekan. Saya memakai git revert pada commit itu: Git membuat commit baru yang membalik perubahannya, lalu saya kirim lewat pull request seperti perubahan biasa. Kalau commit itu berisi kata sandi, saya anggap kata sandinya bocor, jadi langkah pertama adalah mencabut atau mengganti kata sandi itu, karena isinya masih ada di riwayat walaupun berkasnya dihapus di commit baru. Sesudah itu saya memasukkan berkas rahasianya ke .gitignore, dan membersihkan riwayat hanya kalau tim keamanan memintanya.",
      hint: "Bedakan dua masalah: membatalkan perubahan kode yang sudah dibagikan, dan rahasia yang sudah terlihat orang lain.",
    },
    {
      id: "tools-02-16", kind: "fix",
      prompt: "Perbaiki query di PR Rani supaya <code>ongkir</code> terhitung sekali per pesanan dan <code>nilai_barang</code> tetap benar. Tampilkan <code>bulan</code>, <code>nilai_barang</code>, dan <code>ongkir</code>, urut menurut bulan.",
      start: `select to_char(o.order_ts, 'YYYY-MM') as bulan,
       sum(i.qty * i.unit_price - i.discount) as nilai_barang,
       sum(o.shipping_fee) as ongkir
from app.orders as o
join app.order_items as i on i.order_id = o.order_id
where o.order_ts >= timestamp '2025-08-01'
group by to_char(o.order_ts, 'YYYY-MM')
order by bulan;`,
      solution: `with barang as (
  select order_id, sum(qty * unit_price - discount) as nilai
  from app.order_items
  group by order_id
)
select to_char(o.order_ts, 'YYYY-MM') as bulan,
       sum(b.nilai) as nilai_barang,
       sum(o.shipping_fee) as ongkir
from app.orders as o
join barang as b on b.order_id = o.order_id
where o.order_ts >= timestamp '2025-08-01'
group by to_char(o.order_ts, 'YYYY-MM')
order by bulan;`,
      ordered: true,
      why: "CTE <code>barang</code> merapatkan tabel barang menjadi satu baris per pesanan. Sesudah itu join-nya satu lawan satu, jadi ongkir tidak terulang. Ongkir Oktober turun dari Rp 17.057.000 menjadi Rp 7.622.000, dan nilai barangnya tetap Rp 274.329.100.",
      hint: "Jumlahkan app.order_items per order_id dulu di CTE atau subquery, baru gabungkan dengan app.orders.",
    },
    {
      id: "tools-02-17", kind: "explain",
      prompt: "PR berikutnya berisi saringan untuk laporan Oktober:<pre>where order_ts between '2025-10-01' and '2025-10-31'</pre>Hasilnya 573 pesanan, sedangkan yang benar 590. Tulis komentar review <b>dalam bahasa Inggris</b>, dua atau tiga kalimat: apa yang terlewat, buktinya, dan usul perbaikannya.",
      model: "This filter stops at the very start of 31 October, so the 17 orders placed that day are missing (573 instead of 590). Could we use order_ts >= '2025-10-01' and order_ts < '2025-11-01' instead? It works for every month, whatever its length. (Tanggal tanpa jam berarti pukul 00:00, jadi BETWEEN berhenti di awal hari terakhir. Komentar itu menyebut sebab, bukti, dan usul dalam tiga kalimat.)",
      hint: "'2025-10-31' tanpa jam berarti pukul berapa?",
    },
    { id: "tools-02-18", kind: "paste",
      prompt: "Di folder <code>latihan-git</code>, tampilkan riwayat bergambar. Perintah ini hanya membaca. Tempel keluarannya.",
      command: "cd $HOME\\latihan-git\ngit log --oneline --graph",
      expect: String.raw`^[|\\/ ]*\*[|\\/ ]*[0-9a-f]{7,40}\b`,
      sampleOutput: "*   b4b6f4d (HEAD -> main) Merge branch 'tambah-shipped'\n|\\\n| * 6917a94 (tambah-shipped) Include shipped orders in count\n* | 34d48e7 Name the order count column\n|/\n* 339aacf (filter-status) Count only completed orders\n* 3874371 Add order count query",
      why: "Setiap bintang adalah satu commit, yang paling lama di bawah. Garis miring menunjukkan jalur yang bercabang lalu bertemu di merge commit.",
      hint: "Kalau Git bilang <code>not a git repository</code>, kamu belum berada di folder latihan." },
    { id: "tools-02-19", kind: "choice",
      prompt: "Atasan bertanya siapa yang menulis baris saringan status di <code>laporan.sql</code> dan kapan. Perintah mana yang menjawabnya per baris?",
      options: ["<code>git blame laporan.sql</code>", "<code>git status</code>", "<code>git diff --staged</code>", "<code>git branch</code>"], answer: 0,
      why: "<code>git blame</code> menulis hash, pembuat, dan waktu di depan setiap baris. <code>git status</code> dan <code>git diff --staged</code> hanya melihat perubahan yang sedang dikerjakan, dan <code>git branch</code> mendaftar branch.",
      hint: "Cari perintah yang menampilkan isi berkas beserta asal tiap barisnya." },
    { id: "tools-02-20", kind: "match",
      prompt: "Cocokkan setiap keadaan dengan perintahnya. Semua commit di sini belum dikirim.",
      rows: ["Pesan commit terakhir salah ketik", "Commit terakhir dibatalkan, perubahannya tetap dipilih", "Commit terakhir dibatalkan, perubahannya tetap di folder tetapi tidak dipilih"],
      choices: ["git reset HEAD~1", "git commit --amend", "git reset --soft HEAD~1"], answer: [1, 2, 0],
      why: "<code>--amend</code> mengganti commit terakhir, <code>--soft</code> membiarkan staging area berisi, dan reset tanpa pilihan (<code>--mixed</code>) mengosongkannya.",
      hint: "Perhatikan apa yang terjadi pada staging area di masing-masing." },
    { id: "tools-02-21", kind: "yesno",
      prompt: "Rekanmu menjalankan <code>git reset --hard HEAD~1</code> di branch lokal, padahal masih ada perubahan yang belum di-commit. Tentukan setiap pernyataan.",
      statements: ["Perubahan yang belum di-commit bisa dicari lewat git reflog", "Commit yang ditinggalkan bisa ditemukan hash-nya lewat git reflog", "Catatan reflog ikut terkirim ke GitHub saat push"],
      answer: [false, true, false],
      why: "Reflog hanya mencatat posisi yang pernah ditunjuk HEAD di laptop itu. Perubahan yang belum pernah di-commit tidak ada di dalamnya, dan reflog tidak ikut di-push.",
      hint: "Reflog mencatat perpindahan HEAD, bukan isi ketikan." },
    { id: "tools-02-22", kind: "explain", level: "wawancara",
      prompt: "Pertanyaan wawancara: \"Apa beda <code>git reset</code> dan <code>git revert</code>, dan kapan kamu memakai masing-masing?\"",
      model: "git reset memindahkan penunjuk branch ke commit lama, sehingga commit sesudahnya tidak lagi menjadi bagian branch. Dengan --soft isinya tetap dipilih, dengan --mixed tidak dipilih, dengan --hard berkas ikut ditimpa. git revert tidak membuang apa pun: ia membuat commit baru yang membalik isi commit tertentu. Reset saya pakai untuk commit lokal yang belum dibagikan. Untuk commit yang sudah di-push saya pakai revert, supaya riwayat yang dipegang rekan tidak berubah.",
      hint: "Yang satu menambah commit, yang lain memindahkan penunjuk." },
    { id: "tools-02-23", kind: "paste",
      prompt: "Di <code>latihan-git</code>, ubah <code>laporan.sql</code>, simpan sementara dengan stash, lihat daftarnya, lalu keluarkan lagi. Tempel seluruh keluarannya. Sesudahnya buang perubahan percobaan dengan <code>git restore laporan.sql</code>.",
      command: "cd $HOME\\latihan-git\nSet-Content laporan.sql \"select 1;\"\ngit stash push -m \"percobaan\"\ngit stash list\ngit stash pop",
      expect: String.raw`stash@\{0\}[\s\S]*percobaan[\s\S]*Dropped`,
      sampleOutput: "Saved working directory and index state On main: percobaan\nstash@{0}: On main: percobaan\nOn branch main\nChanges not staged for commit:\n\tmodified:   laporan.sql\n\nDropped refs/stash@{0} (fee98324a65de652894f8810738658823ef1c715)",
      why: "<code>push</code> menyimpan perubahan dan membersihkan folder, <code>list</code> menampilkannya sebagai <code>stash@{0}</code>, dan <code>pop</code> menerapkannya kembali lalu membuangnya dari daftar.",
      hint: "Jalankan kelima baris di folder latihan." },
    { id: "tools-02-24", kind: "choice",
      prompt: "Kamu ingin menerapkan simpanan stash di branch lain, tetapi simpanannya harus tetap ada untuk dipakai sekali lagi. Perintah mana?",
      options: ["<code>git stash apply</code>", "<code>git stash pop</code>", "<code>git stash drop</code>", "<code>git reset --hard</code>"], answer: 0,
      why: "<code>apply</code> menerapkan tanpa membuang simpanan. <code>pop</code> membuangnya sesudah diterapkan, <code>drop</code> membuang tanpa menerapkan, dan <code>reset --hard</code> menimpa berkas.",
      hint: "Ada dua perintah yang menerapkan; bedanya pada daftar simpanan sesudahnya." },
    { id: "tools-02-25", kind: "order",
      prompt: "Susun langkah untuk meluruskan branch <code>kolom-tanggal</code> di atas <code>main</code> yang sudah maju, lalu menggabungkannya. Tidak semua langkah dipakai.",
      options: ["git merge kolom-tanggal", "git switch kolom-tanggal", "git reset --hard main", "git switch main", "git rebase main"],
      answer: [1, 4, 3, 0],
      why: "Pindah ke branch-mu, rebase di atas main, pindah ke main, lalu merge yang tinggal maju lurus. <code>git reset --hard main</code> akan membuang commit branch itu dari penunjuknya.",
      hint: "Rebase dijalankan di branch yang commit-nya mau dipindah." },
    { id: "tools-02-26", kind: "choice",
      prompt: "Perbaikan penting ada di commit <code>e4c2c28</code> di branch <code>eksperimen</code>, bersama draf yang belum jadi. Bagaimana membawa perbaikan itu saja ke <code>main</code>?",
      options: ["<code>git switch main</code>, lalu <code>git cherry-pick e4c2c28</code>", "<code>git switch main</code>, lalu <code>git merge eksperimen</code>", "<code>git switch eksperimen</code>, lalu <code>git cherry-pick e4c2c28</code>", "<code>git tag e4c2c28</code>"], answer: 0,
      why: "Cherry-pick dijalankan di branch tujuan dan menyalin commit yang disebut saja. Merge membawa seluruh branch, dan tag hanya memberi nama.",
      hint: "Sama seperti merge, perintah ini mengubah branch tempatmu berada." },
    { id: "tools-02-27", kind: "multi",
      prompt: "Pilih dua pernyataan yang benar tentang tag Git.",
      options: ["Tag tetap di commit yang sama walau branch maju", "git push biasa mengirim semua tag", "Tag beranotasi menyimpan pembuat, tanggal, dan pesan", "Tag adalah nama lain untuk branch"], answer: [0, 2],
      why: "Tag tidak bergerak dan tag beranotasi (<code>-a</code>) menyimpan keterangan. <code>git push</code> biasa tidak mengirim tag, dan branch justru ikut maju setiap ada commit.",
      hint: "Bandingkan dengan sifat branch." },
    { id: "tools-02-28", kind: "choice",
      prompt: "<code>git pull</code> di <code>main</code> berhenti dengan <code>Not possible to fast-forward</code>. Kamu memakai <code>--ff-only</code>. Apa artinya?",
      options: ["Kamu dan remote sama-sama punya commit baru", "Tidak ada commit baru di remote", "Kamu belum menambahkan remote", "Folder latihan bukan repo"], answer: 0,
      why: "Maju lurus hanya bisa kalau branch-mu tidak punya commit sendiri. Kalau dua sisi punya commit baru, kamu harus memilih rebase atau merge.",
      hint: "Kapan sebuah penunjuk branch tidak cukup hanya dimajukan?" },
    { id: "tools-02-29", kind: "match",
      prompt: "Di Gitflow, dari branch mana setiap branch ini dibuat?",
      rows: ["feature", "release", "hotfix"], choices: ["develop", "master"], answer: [0, 0, 1],
      why: "Fitur dan persiapan rilis berangkat dari <code>develop</code>. Perbaikan mendesak berangkat dari <code>master</code>, versi yang sedang dipakai.",
      hint: "Yang mendesak harus berangkat dari versi yang dipakai pengguna." },
    { id: "tools-02-30", kind: "explain", level: "wawancara",
      prompt: "Pertanyaan wawancara: \"Tim data kami lima orang, query laporan dirilis kapan saja siap. Branching strategy apa yang kamu usulkan, dan kenapa bukan Gitflow?\"",
      model: "Saya usulkan cara trunk-based yang sederhana: main selalu bisa dipakai, setiap perubahan di branch pendek dengan pull request dan review, digabung dalam satu-dua hari, dan tag dipakai untuk menandai versi laporan yang penting. Gitflow punya develop dan branch release yang berguna kalau ada rilis bernomor dan beberapa versi yang dirawat; untuk tim kecil yang merilis kapan saja, itu menambah penggabungan tanpa manfaat. Saya tetap akan menanyakan dulu aturan yang sudah berlaku dan cara query diterapkan ke produksi.",
      hint: "Sebut berapa versi yang harus dirawat dan seberapa sering dirilis." },
];
