// Soal bab fabric-14, gaya ujian DP-700. Soalnya buatan sendiri, bukan soal ujian asli. Id dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
  {
    id: "fabric-14-01", kind: "choice", butir: ["1.5"], domain: 1,
    prompt: `<p>TokoKita has one workspace. A developer changed a pipeline, a daily report broke, and nobody can tell what was changed or restore the previous definition.</p><p>Which capability should you add to track and restore changes to item definitions?</p>`,
    gist: "Butuh riwayat perubahan definisi item.",
    options: ["Git integration for the workspace", "A deployment pipeline with three stages", "A variable library with two value sets"], answer: 0,
    why: `<p>Petunjuknya: "track" dan "restore" definisi berarti riwayat versi.</p><p><b>Jawabannya: Git integration</b></p><ul><li><b>Git integration</b>: mencatat tiap commit sehingga versi lama bisa dibuka lagi.</li><li><b>A deployment pipeline</b>: memindahkan item antar stage, bukan menyimpan riwayat definisi.</li><li><b>A variable library</b>: menyimpan nilai yang berbeda per lingkungan, bukan riwayat.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/cicd/git-integration/intro-to-git-integration">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Lifecycle management, version control, dan lingkungan Dev, Test, Prod</b>.`,
  },
  {
    id: "fabric-14-02", kind: "order", butir: ["1.5"], domain: 1,
    prompt: `<p>You work in a feature branch and need your change reviewed before it becomes part of the main branch.</p><p>Which three actions should you perform in sequence?</p>`,
    gist: "Urutan branch, commit, pull request, merge.",
    options: ["Commit the change to the feature branch", "Create a pull request targeting main", "Merge the pull request into main", "Delete the main branch before merging", "Disconnect the workspace from Git"], answer: [0,1,2],
    why: `<p>Petunjuknya: "reviewed before" berarti pull request sebelum merge.</p><p><b>Jawabannya: commit, pull request, lalu merge</b></p><ul><li><b>Commit</b>: mencatat perubahan di branch fitur.</li><li><b>Pull request</b>: meminta pemeriksaan.</li><li><b>Merge</b>: membawa perubahan ke main.</li><li><b>Delete the main branch</b>: menghilangkan tujuan penggabungan.</li><li><b>Disconnect the workspace</b>: tidak ada hubungannya dengan pemeriksaan.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/cicd/git-integration/git-integration-process">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Repository, commit, branch, merge, pull request, dan conflict</b>.`,
  },
  {
    id: "fabric-14-03", kind: "choice", butir: ["1.5"], domain: 1,
    prompt: `<p>You connect a workspace that contains items to a branch folder that also contains items. You must keep the items in the workspace as they are.</p><p>What should you do during the initial sync?</p>`,
    gist: "Workspace dan branch sama-sama berisi; pertahankan isi workspace.",
    options: ["Update the workspace from the Git branch", "Commit the workspace content to Git", "Leave the sync direction unselected"], answer: 1,
    why: `<p>Petunjuknya: "keep the items in the workspace" berarti arah menuju Git.</p><p><b>Jawabannya: commit isi workspace ke Git</b></p><ul><li><b>Commit the workspace content</b>: menimpa isi Git, workspace tetap.</li><li><b>Update the workspace</b>: menimpa workspace dengan isi Git.</li><li><b>Leave the direction unselected</b>: tidak bisa; kamu harus memilih arah.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/cicd/git-integration/git-integration-process">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-14/3">Menyambungkan TokoKita-Dev ke repo untuk pertama kali</a>.`,
  },
  {
    id: "fabric-14-04", kind: "choice", butir: ["1.5"], domain: 1,
    prompt: `<p>A colleague wants to connect a workspace to a GitHub repository by using a fine-grained personal access token.</p><p>Which token permission is required to commit and update?</p>`,
    gist: "Token fine-grained butuh Contents baca dan tulis.",
    options: ["Actions: read and write", "Metadata: read only", "Contents: read and write"], answer: 2,
    why: `<p>Petunjuknya: commit berarti menulis isi repo.</p><p><b>Jawabannya: Contents read and write</b></p><ul><li><b>Contents: read and write</b>: dibutuhkan untuk membaca dan menulis file.</li><li><b>Actions</b>: mengatur workflow GitHub, bukan isi file.</li><li><b>Metadata: read only</b>: tidak cukup untuk menulis.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/cicd/git-integration/git-get-started">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Git integration: connect, sinkron pertama, dan autentikasi</b>.`,
  },
  {
    id: "fabric-14-05", kind: "choice", butir: ["1.5"], domain: 1,
    prompt: `<p>Your Git-connected workspace shows incoming changes under Updates. You also changed a notebook that nobody else touched. The Commit button is unavailable.</p><p>What should you do first?</p>`,
    gist: "Commit mati selama ada perubahan masuk.",
    options: ["Update the workspace from the branch", "Undo your changes to the notebook", "Disconnect and reconnect the workspace"], answer: 0,
    why: `<p>Petunjuknya: ada Updates berarti update dulu.</p><p><b>Jawabannya: update workspace</b></p><ul><li><b>Update the workspace</b>: mengambil seluruh branch sehingga commit hidup lagi.</li><li><b>Undo</b>: membuang pekerjaanmu.</li><li><b>Disconnect and reconnect</b>: menimpa satu sisi seluruhnya dan tidak perlu.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/cicd/git-integration/git-integration-process">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Source control panel, status item, Commit, Update, dan Undo</b>.`,
  },
  {
    id: "fabric-14-06", kind: "yesno", butir: ["1.5"], domain: 1,
    prompt: `<p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Perilaku commit, update, dan Undo.",
    statements: ["You can select individual items to commit.", "You can select individual items when you update the workspace from Git.", "Undoing a newly added item permanently deletes it."], answer: [true,false,true],
    why: `<p>Petunjuknya: bandingkan arah commit dan update.</p><p><b>Jawabannya: Yes, No, Yes</b></p><ul><li><b>Commit per item</b>: diizinkan.</li><li><b>Update per item</b>: tidak; update mengambil seluruh branch.</li><li><b>Undo item baru</b>: menghapusnya permanen.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/cicd/git-integration/git-integration-process">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-14/4">Angka kecil di ikon Source control itu artinya apa?</a>.`,
  },
  {
    id: "fabric-14-07", kind: "choice", butir: ["1.5"], domain: 1,
    prompt: `<p>A notebook changed both in the workspace and in the connected branch. You must keep the workspace version and discard the version from Git.</p><p>Which option should you choose?</p>`,
    gist: "Pertahankan versi workspace.",
    options: ["Accept incoming changes", "Keep current content", "Switch branch"], answer: 1,
    why: `<p>Petunjuknya: "keep the workspace version".</p><p><b>Jawabannya: Keep current content</b></p><ul><li><b>Keep current content</b>: versi workspace dipertahankan.</li><li><b>Accept incoming changes</b>: versi Git yang menang.</li><li><b>Switch branch</b>: menimpa workspace dengan branch lain.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/cicd/git-integration/conflict-resolution">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Konflik Git di Fabric dan tiga cara menyelesaikannya</b>.`,
  },
  {
    id: "fabric-14-08", kind: "order", butir: ["1.5"], domain: 1,
    prompt: `<p>A pipeline changed both in the workspace and in the branch. You must preserve both sets of changes and have them reviewed in Git.</p><p>Which three actions should you perform in sequence?</p>`,
    gist: "Checkout branch baru, commit, lalu selesaikan dan merge di Git.",
    options: ["Check out a new branch from the source control panel", "Commit the workspace changes to the new branch", "Resolve the conflict and merge the branches in Git", "Select Accept incoming changes", "Undo all workspace changes"], answer: [0,1,2],
    why: `<p>Petunjuknya: "preserve both" dan "reviewed in Git".</p><p><b>Jawabannya: checkout branch baru, commit, lalu resolve dan merge di Git</b></p><ul><li><b>Check out a new branch</b>: menjaga perubahan workspace.</li><li><b>Commit</b>: mencatat perubahan di branch baru.</li><li><b>Resolve and merge</b>: menggabungkan lewat pull request.</li><li><b>Accept incoming changes</b>: membuang versi workspace.</li><li><b>Undo</b>: membuang perubahanmu.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/cicd/git-integration/conflict-resolution">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-14/5">Item yang sama diubah di dua tempat, mana yang menang?</a>.`,
  },
  {
    id: "fabric-14-09", kind: "match", butir: ["1.5"], domain: 1,
    prompt: `<p>You need to choose the correct branch action for each requirement. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Cocokkan kebutuhan dengan tombol cabang.",
    rows: ["Work on a feature without affecting the shared workspace", "Move uncommitted changes to a new branch without altering workspace content", "Replace the workspace content with another existing branch"], choices: ["Branch out to another workspace", "Checkout new branch", "Switch branch"], answer: [0,1,2],
    why: `<p>Petunjuknya: perhatikan apakah isi workspace boleh berubah.</p><p><b>Jawabannya: Branch out, Checkout new branch, Switch branch</b></p><ul><li><b>Branch out</b>: membuat ruang kerja terpisah.</li><li><b>Checkout new branch</b>: pindah koneksi tanpa mengubah isi.</li><li><b>Switch branch</b>: menimpa isi dengan branch tujuan.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/cicd/git-integration/git-integration-process">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Branch out, Checkout new branch, dan Switch branch</b>.`,
  },
  {
    id: "fabric-14-10", kind: "choice", butir: ["1.5"], domain: 1,
    prompt: `<p>A workspace is connected to Git. A user with the Contributor role must be able to switch the workspace to a different branch.</p><p>What should a workspace admin do?</p>`,
    gist: "Setelan Contributor ganti branch harus dinyalakan.",
    options: ["Give the user the Viewer role in a second workspace", "Disconnect the workspace so the user can connect it", "Turn on the setting that lets Contributors change the Git branch"], answer: 2,
    why: `<p>Petunjuknya: switch branch bagi Contributor butuh setelan khusus.</p><p><b>Jawabannya: menyalakan setelan Contributor boleh mengganti Git branch</b></p><ul><li><b>Turn on the setting</b>: memberi Contributor hak ganti branch.</li><li><b>Viewer role</b>: tidak memberi hak Git apa pun.</li><li><b>Disconnect</b>: hanya Admin yang bisa connect dan disconnect.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/cicd/git-integration/git-integration-process">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Siapa boleh apa di Git integration dan tenant settings</b>.`,
  },
  {
    id: "fabric-14-11", kind: "choice", butir: ["1.5"], domain: 1,
    prompt: `<p>Users report that they cannot connect any workspace to a GitHub repository, although Azure DevOps connections work.</p><p>What is the most likely reason?</p>`,
    gist: "Tenant setting GitHub mati secara bawaan.",
    options: ["The tenant setting for GitHub sync is turned off", "GitHub repositories require a Power BI Pro license only", "Git integration supports only Azure DevOps"], answer: 0,
    why: `<p>Petunjuknya: Azure DevOps menyala bawaan, GitHub tidak.</p><p><b>Jawabannya: setelan tenant GitHub masih mati</b></p><ul><li><b>GitHub tenant setting</b>: mati secara bawaan.</li><li><b>Pro license</b>: bukan penyebab yang membedakan kedua penyedia.</li><li><b>Only Azure DevOps</b>: salah; GitHub didukung.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/admin/git-integration-admin-settings">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-14/7">Kenapa Dimas tidak melihat tombol Git sama sekali?</a>.`,
  },
  {
    id: "fabric-14-12", kind: "choice", butir: ["1.5"], domain: 1,
    prompt: `<p>You open the repository of a connected workspace and see this file in an item folder.</p><pre class="file"><code>{
  "version": "2.0",
  "metadata": { "type": "Notebook", "displayName": "nb_clean" },
  "config": { "logicalId": "e553e3b0-0260-4141-a42a-70a24872f88d" }
}</code></pre><p>What is the purpose of the <code>logicalId</code> value?</p>`,
    gist: "logicalId menghubungkan item workspace dengan Git.",
    options: ["It stores the capacity that runs the notebook", "It links the workspace item to its folder in Git", "It records the person who created the notebook"], answer: 1,
    why: `<p>Petunjuknya: logicalId bertahan saat item diganti nama.</p><p><b>Jawabannya: menghubungkan item dengan folder Git</b></p><ul><li><b>Links the item</b>: fungsi logicalId.</li><li><b>Capacity</b>: tidak disimpan di situ.</li><li><b>Creator</b>: tidak ada di file ini.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/cicd/git-integration/source-code-format">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Item definition, .platform, logicalId, item yang didukung, dan batasannya</b>.`,
  },
  {
    id: "fabric-14-13", kind: "choice", butir: ["1.5"], domain: 1,
    prompt: `<p>A team uses a service principal with Azure DevOps and commits 40 MB of changes in one operation. The commit fails.</p><p>What should the team do?</p>`,
    gist: "Batas commit service principal Azure DevOps 25 MB.",
    options: ["Move the repository to a second capacity", "Increase the workspace item limit", "Split the changes into smaller commits"], answer: 2,
    why: `<p>Petunjuknya: 40 MB di atas 25 MB untuk service principal.</p><p><b>Jawabannya: memecah commit</b></p><ul><li><b>Smaller commits</b>: menurunkan ukuran di bawah batas.</li><li><b>Second capacity</b>: tidak mengubah batas commit.</li><li><b>Item limit</b>: batas jumlah item tidak bisa dinaikkan dan bukan penyebabnya.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/cicd/git-integration/git-integration-process">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-14/8">Membuka repo: kok isinya folder-folder berakhiran aneh?</a>.`,
  },
  {
    id: "fabric-14-14", kind: "yesno", butir: ["1.5"], domain: 1,
    prompt: `<p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Apa yang dilacak dari lakehouse.",
    statements: ["Table data in a lakehouse is committed to Git.", "Shortcut definitions of a lakehouse are tracked in Git.", "A deployment to a new stage copies the files in the Files folder."], answer: [false,true,false],
    why: `<p>Petunjuknya: Git menyimpan keterangan, bukan data.</p><p><b>Jawabannya: No, Yes, No</b></p><ul><li><b>Table data</b>: tidak pernah dilacak.</li><li><b>Shortcuts</b>: definisinya dilacak.</li><li><b>Files folder</b>: tidak disalin.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-git-deployment-pipelines">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Lakehouse dan notebook di Git dan deployment</b>.`,
  },
  {
    id: "fabric-14-15", kind: "choice", butir: ["1.6"], domain: 1,
    prompt: `<p>You have a SQL database project that builds successfully. You run the following command.</p><pre class="file"><code>sqlpackage /Action:Publish /SourceFile:sales.dacpac /TargetConnectionString:"..."</code></pre><p>What does the command do?</p>`,
    gist: "Publish menerapkan selisih DACPAC ke database.",
    options: ["Applies the differences in the package to the target database", "Creates a new project from the target database", "Writes the differences to a script without applying them"], answer: 0,
    why: `<p>Petunjuknya: aksinya Publish.</p><p><b>Jawabannya: menerapkan selisih ke database tujuan</b></p><ul><li><b>Applies the differences</b>: itu publish.</li><li><b>Creates a new project</b>: itu membuat project dari database.</li><li><b>Writes a script</b>: itu aksi Script.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/sql/tools/sql-database-projects/sql-database-projects">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-14/10">Mengubah tabel gudang tanpa menulis ALTER sendiri</a>.`,
  },
  {
    id: "fabric-14-16", kind: "choice", butir: ["1.6"], domain: 1,
    prompt: `<p>You need to compare a live database with a database project and apply only some of the differences.</p><p>Which tool should you use?</p>`,
    gist: "Schema compare memungkinkan memilih selisih.",
    options: ["SqlPackage publish", "Schema compare", "dotnet build"], answer: 1,
    why: `<p>Petunjuknya: "only some of the differences".</p><p><b>Jawabannya: Schema compare</b></p><ul><li><b>Schema compare</b>: bisa mengecualikan selisih.</li><li><b>SqlPackage publish</b>: menerapkan seluruh selisih.</li><li><b>dotnet build</b>: hanya memeriksa dan membuat DACPAC.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/sql/tools/sql-database-projects/concepts/schema-comparison">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Database project, SQL project, DACPAC, publish, SqlPackage, schema compare</b>.`,
  },
  {
    id: "fabric-14-17", kind: "choice", butir: ["1.6"], domain: 1,
    prompt: `<p>You manage a warehouse as a database project in Visual Studio Code. Before deploying to production, you want to review the T-SQL that will run.</p><p>What should you select when you publish?</p>`,
    gist: "Generate Script untuk meninjau dulu.",
    options: ["Publish", "Build", "Generate Script"], answer: 2,
    why: `<p>Petunjuknya: "review" sebelum deploy.</p><p><b>Jawabannya: Generate Script</b></p><ul><li><b>Generate Script</b>: menghasilkan T-SQL tanpa mengubah warehouse.</li><li><b>Publish</b>: langsung menerapkan.</li><li><b>Build</b>: hanya memeriksa project lokal.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/develop-warehouse-project">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Warehouse project di VS Code dan warehouse di Git</b>.`,
  },
  {
    id: "fabric-14-18", kind: "yesno", butir: ["1.6"], domain: 1,
    prompt: `<p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Batas warehouse di Git.",
    statements: ["SQL permissions granted in the warehouse are stored in Git with the schema.", "A warehouse in Git is stored as a database project.", "You can commit a single table of a warehouse and leave the other changes uncommitted."], answer: [false,true,false],
    why: `<p>Petunjuknya: commit warehouse berada di tingkat item.</p><p><b>Jawabannya: No, Yes, No</b></p><ul><li><b>Permissions</b>: tidak ikut; pasang lewat skrip.</li><li><b>Database project</b>: benar, file .sql per objek.</li><li><b>Single table</b>: tidak bisa memilih per objek.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/git-integration">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-14/11">Bisakah warehouse TokoKita diurus sebagai project?</a>.`,
  },
  {
    id: "fabric-14-19", kind: "choice", butir: ["1.6"], domain: 1,
    prompt: `<p>You add this post-deployment script to a warehouse project.</p><pre class="sql"><code>CREATE ROLE Analysts;
GRANT SELECT ON SCHEMA::dbo TO Analysts;</code></pre><p>The second deployment fails. What should you change?</p>`,
    gist: "Skrip harus idempotent.",
    options: ["Check whether the role exists before creating it", "Move the script to a second post-deployment file", "Run the script as a pre-deployment script instead"], answer: 0,
    why: `<p>Petunjuknya: skrip dijalankan setiap deploy.</p><p><b>Jawabannya: periksa dulu apakah role sudah ada</b></p><ul><li><b>Check the role</b>: membuat skrip aman diulang.</li><li><b>Second file</b>: hanya satu file post-deployment didukung.</li><li><b>Pre-deployment</b>: juga dijalankan setiap deploy.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/deployment-scripts">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-14/12">Sesudah deploy, izin baca Dimas hilang. Bagaimana memasangnya lagi?</a>.`,
  },
  {
    id: "fabric-14-20", kind: "choice", butir: ["1.6"], domain: 1,
    prompt: `<p>A warehouse deployment stops because a column would be dropped and data could be lost.</p><p>Which deployment configuration causes this behavior?</p>`,
    gist: "BlockOnPossibleDataLoss menahan perubahan.",
    options: ["DropObjectsNotInSource", "BlockOnPossibleDataLoss", "GenerateSmartDefaults"], answer: 1,
    why: `<p>Petunjuknya: data bisa hilang karena kolom dibuang.</p><p><b>Jawabannya: BlockOnPossibleDataLoss</b></p><ul><li><b>BlockOnPossibleDataLoss</b>: menolak perubahan yang menghilangkan data.</li><li><b>DropObjectsNotInSource</b>: mengatur objek yang hanya ada di tujuan.</li><li><b>GenerateSmartDefaults</b>: mengisi nilai untuk kolom wajib baru.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/deployment-configurations">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Pre-deployment dan post-deployment script serta deployment configurations</b>.`,
  },
  {
    id: "fabric-14-21", kind: "choice", butir: ["1.6"], domain: 1,
    prompt: `<p>A view in the Sales warehouse project contains this query.</p><pre class="sql"><code>SELECT s.SaleId, m.Campaign
FROM dbo.Sales AS s
JOIN [$(MarketingWarehouseName)].[dbo].[Campaign] AS m
    ON s.CustomerId = m.CustomerId;</code></pre><p>The build reports an unresolved reference. What should you do?</p>`,
    gist: "Tambahkan database reference ke project Marketing.",
    options: ["Replace the variable with a pre-deployment script", "Delete the variable and hardcode a schema name", "Add a database reference to the Marketing project"], answer: 2,
    why: `<p>Petunjuknya: objek berada di warehouse lain.</p><p><b>Jawabannya: menambah database reference</b></p><ul><li><b>Database reference</b>: memberi tahu build di mana objek itu.</li><li><b>Pre-deployment script</b>: tidak membuat build mengenal objek.</li><li><b>Hardcode schema</b>: tidak menunjuk warehouse lain.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/cross-warehouse-development-database-projects">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-14/13">View di warehouse penjualan membaca warehouse pemasaran. Siapa dipublish dulu?</a>.`,
  },
  {
    id: "fabric-14-22", kind: "choice", butir: ["1.6"], domain: 1,
    prompt: `<p>A SQL database in Fabric is connected to Git. A developer pushes a file that contains invalid T-SQL syntax and then updates the workspace.</p><p>What happens?</p>`,
    gist: "Build project gagal sehingga update gagal.",
    options: ["The update fails until the file is fixed", "The invalid object is skipped and others apply", "The database is recreated from the files"], answer: 0,
    why: `<p>Petunjuknya: update menjalankan build lalu publish.</p><p><b>Jawabannya: update gagal sampai file diperbaiki</b></p><ul><li><b>Update fails</b>: build project gagal.</li><li><b>Skipped</b>: tidak ada pelewatan per objek.</li><li><b>Recreated</b>: update menerapkan selisih, bukan membangun ulang.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/database/sql/source-control">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Referensi antar-warehouse dan SQL database di Git</b>.`,
  },
  {
    id: "fabric-14-23", kind: "choice", butir: ["1.7"], domain: 1,
    prompt: `<p>A deployment pipeline has Development, Test, and Production stages. Only Production has a workspace. You need to populate Test from Production.</p><p>What should you do?</p>`,
    gist: "Backward deployment seluruh item ke stage kosong.",
    options: ["Run a selective backward deployment", "Run a backward deployment of all items", "Delete the pipeline and create it again"], answer: 1,
    why: `<p>Petunjuknya: stage tujuan kosong.</p><p><b>Jawabannya: backward deployment semua item</b></p><ul><li><b>All items</b>: diizinkan ke stage kosong.</li><li><b>Selective backward</b>: mundur tidak bisa sebagian.</li><li><b>Delete the pipeline</b>: tidak diperlukan.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/deploy-content">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-14/14">Naik dari Dev ke Test: apa saja yang bisa kamu klik?</a>.`,
  },
  {
    id: "fabric-14-24", kind: "choice", butir: ["1.7"], domain: 1,
    prompt: `<p>You create a deployment pipeline with three stages.</p><p>Which statement is correct?</p>`,
    gist: "Jumlah stage permanen.",
    options: ["An unused stage can be removed later", "A fourth stage can be added after deployment", "The number of stages cannot be changed"], answer: 2,
    why: `<p>Petunjuknya: struktur pipeline ditetapkan saat dibuat.</p><p><b>Jawabannya: jumlah stage tidak bisa diubah</b></p><ul><li><b>Cannot be changed</b>: benar.</li><li><b>Removed later</b>: stage kosong pun tidak bisa dibuang, karena jumlahnya tetap.</li><li><b>Fourth stage</b>: stage juga tidak bisa ditambah.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/understand-the-deployment-process">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Deployment pipeline: stage, deploy penuh atau sebagian, backward deployment</b>.`,
  },
  {
    id: "fabric-14-25", kind: "choice", butir: ["1.7"], domain: 1,
    prompt: `<p>A report named Daily Sales was created directly in the Test workspace after it was assigned to a stage. A report with the same name in Development has never been deployed.</p><p>Which statement describes the two reports in the pipeline?</p>`,
    gist: "Item yang ditambahkan sesudah assign tidak dipasangkan otomatis.",
    options: ["They are not paired with each other", "They are paired because the name and type match", "They are paired the next time the stages are compared"], answer: 0,
    why: `<p>Petunjuknya: report di Test dibuat <b>sesudah</b> workspace di-assign.</p><p><b>Jawabannya: keduanya tidak berpasangan</b></p><ul><li><b>Not paired</b>: item yang ditambahkan sesudah assign tidak dipasangkan otomatis, walau namanya sama.</li><li><b>Name and type match</b>: pencocokan itu dipakai saat workspace di-assign, bukan untuk item yang datang belakangan.</li><li><b>Compared</b>: membandingkan stage tidak membuat pasangan.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/understand-the-deployment-process">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-14/15">Kenapa sesudah deploy muncul dua notebook bernama sama?</a>.`,
  },
  {
    id: "fabric-14-26", kind: "match", butir: ["1.7"], domain: 1,
    prompt: `<p>Match each comparison label to its meaning. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Label perbandingan stage.",
    rows: ["The item exists only in the target stage", "The item exists only in the source stage", "The paired items are identical"], choices: ["Not in source", "Only in source", "Same as source", "Different from source"], answer: [0,1,2],
    why: `<p>Petunjuknya: baca arah dari sisi sumber.</p><p><b>Jawabannya: Not in source, Only in source, Same as source</b></p><ul><li><b>Not in source</b>: hanya di tujuan.</li><li><b>Only in source</b>: belum ada di tujuan.</li><li><b>Same as source</b>: identik.</li><li><b>Different from source</b>: ada perbedaan.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/compare-pipeline-content">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Pairing item dan label perbandingan</b>.`,
  },
  {
    id: "fabric-14-27", kind: "multi", butir: ["1.7"], domain: 1,
    prompt: `<p>You deploy a semantic model to an empty Test stage. Each correct answer presents part of the solution. Select two.</p><p>Which two items must you configure in Test?</p>`,
    gist: "Data dan kredensial tidak disalin.",
    options: ["Data source credentials", "Refresh schedule", "Report page layout", "Model measures"], answer: [0,1],
    why: `<p>Petunjuknya: cari yang tidak disalin.</p><p><b>Jawabannya: kredensial dan jadwal refresh</b></p><ul><li><b>Data source credentials</b>: tidak disalin.</li><li><b>Refresh schedule</b>: tidak disalin.</li><li><b>Report page layout</b>: disalin.</li><li><b>Model measures</b>: bagian dari model metadata yang disalin.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/understand-the-deployment-process">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Yang disalin dan tidak disalin saat deploy, termasuk label dan Eventstream</b>.`,
  },
  {
    id: "fabric-14-28", kind: "choice", butir: ["1.7"], domain: 1,
    prompt: `<p>An eventstream with an Eventhouse destination in Direct Ingestion mode is deployed to a new workspace.</p><p>What must you expect?</p>`,
    gist: "Koneksi Direct Ingestion dikonfigurasi ulang manual.",
    options: ["The events are copied to the new eventhouse", "You reconfigure the connection manually", "The connection is rebound by autobinding"], answer: 1,
    why: `<p>Petunjuknya: Direct Ingestion punya batasan khusus.</p><p><b>Jawabannya: konfigurasi ulang koneksi manual</b></p><ul><li><b>Manual reconnect</b>: batasan yang tertulis.</li><li><b>Events copied</b>: data tidak disalin.</li><li><b>Autobinding</b>: tidak berlaku untuk koneksi ini.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/git-deployment-pipelines">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-14/16">Deploy sukses, tapi Test tidak punya data dan jadwalnya kosong</a>.`,
  },
  {
    id: "fabric-14-29", kind: "choice", butir: ["1.7"], domain: 1,
    prompt: `<p>You deploy a lakehouse and a Direct Lake on SQL semantic model to Test. The model in Test still reads the Development lakehouse.</p><p>What should you configure?</p>`,
    gist: "Direct Lake tidak autobind; pakai aturan sumber data.",
    options: ["A default lakehouse rule on the notebook", "A new value set for the semantic model", "A data source rule on the Test stage"], answer: 2,
    why: `<p>Petunjuknya: Direct Lake on SQL tidak diikat ulang otomatis.</p><p><b>Jawabannya: aturan data source di stage Test</b></p><ul><li><b>Data source rule</b>: mengarahkan ke lakehouse Test.</li><li><b>Default lakehouse rule</b>: hanya untuk notebook.</li><li><b>Value set</b>: milik variable library, bukan sumber data model.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/understand-the-deployment-process">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-14/17">Model di Test kok masih membaca lakehouse Dev?</a>.`,
  },
  {
    id: "fabric-14-30", kind: "yesno", butir: ["1.7"], domain: 1,
    prompt: `<p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Aturan deployment.",
    statements: ["You can create deployment rules on the Development stage.", "A new rule takes effect at the next deployment to that stage.", "Parameter rules are supported for paginated reports."], answer: [false,true,false],
    why: `<p>Petunjuknya: aturan dibuat di stage tujuan.</p><p><b>Jawabannya: No, Yes, No</b></p><ul><li><b>Development stage</b>: tidak bisa.</li><li><b>Next deployment</b>: benar.</li><li><b>Paginated reports</b>: hanya data source rule.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/create-rules">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Autobinding, parameter, Direct Lake, dan deployment rules</b>.`,
  },
  {
    id: "fabric-14-31", kind: "choice", butir: ["1.7"], domain: 1,
    prompt: `<p>A user is an admin of a deployment pipeline but only a Viewer in the Development and Test workspaces. Both stages have workspaces.</p><p>What does the user need to deploy from Development to Test?</p>`,
    gist: "Butuh Contributor di kedua workspace.",
    options: ["The Contributor role in both workspaces", "The Admin role on the Fabric capacity", "A second pipeline role for deployment"], answer: 0,
    why: `<p>Petunjuknya: pipeline admin tidak memberi hak isi.</p><p><b>Jawabannya: Contributor di kedua workspace</b></p><ul><li><b>Contributor in both</b>: syarat deploy.</li><li><b>Capacity admin</b>: tidak disyaratkan.</li><li><b>Second pipeline role</b>: pipeline hanya punya peran Admin.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/understand-the-deployment-process">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Izin deployment pipeline, riwayat, dan warehouse di deployment pipeline</b>.`,
  },
  {
    id: "fabric-14-32", kind: "choice", butir: ["1.7"], domain: 1,
    prompt: `<p>You remove a table from the warehouse in Development and deploy to Test by using a deployment pipeline. The deployment succeeds, but the table still exists in Test.</p><p>Why?</p>`,
    gist: "Objek hanya di tujuan tidak di-drop.",
    options: ["The deployment rules copied the old table back", "Objects that exist only in the target are not dropped", "The pipeline admin lacks rights on the table"], answer: 1,
    why: `<p>Petunjuknya: sukses tetapi drop dilewati.</p><p><b>Jawabannya: objek yang hanya ada di tujuan tidak di-drop</b></p><ul><li><b>Not dropped</b>: perilaku warehouse di deployment pipeline.</li><li><b>Deployment rules</b>: tidak menyalin tabel.</li><li><b>Rights</b>: deploy sudah sukses, jadi bukan izin.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/deploy-pipelines">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-14/18">Kamu admin pipeline, tapi tombol Deploy mati</a>.`,
  },
  {
    id: "fabric-14-33", kind: "choice", butir: ["1.7"], domain: 1,
    prompt: `<p>You deploy a variable library with value sets Default, Test, and Prod to an empty Test stage. Pipelines in Test use the values for Development.</p><p>What should you do?</p>`,
    gist: "Aktifkan value set Test.",
    options: ["Deploy the library again from the Development stage", "Add a deployment rule for every pipeline", "Set the Test value set as active in the Test workspace"], answer: 2,
    why: `<p>Petunjuknya: set aktif milik workspace dan tidak ikut deploy.</p><p><b>Jawabannya: aktifkan value set Test</b></p><ul><li><b>Activate Test</b>: menjawab penyebabnya.</li><li><b>Deploy again</b>: pilihan set aktif tetap tidak ikut.</li><li><b>Deployment rules</b>: tidak mengatur value set.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/cicd/variable-library/variable-library-cicd">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Variable library dan value set</b>.`,
  },
  {
    id: "fabric-14-34", kind: "choice", butir: ["1.7"], domain: 1,
    prompt: `<p>You review this parameter file used by a release pipeline.</p><pre class="file"><code>find_replace:
  - find_value: "dev-lakehouse-id"
    replace_value:
      PPE: "test-lakehouse-id"
      PROD: "prod-lakehouse-id"</code></pre><p>The release runs <code>publish_all_items</code> with <code>environment="PROD"</code>. What happens to the text <code>dev-lakehouse-id</code> in the item definitions?</p>`,
    gist: "fabric-cicd mengganti dengan nilai PROD.",
    options: ["It is replaced with prod-lakehouse-id", "It is replaced with test-lakehouse-id", "It stays unchanged in the target"], answer: 0,
    why: `<p>Petunjuknya: environment memilih kunci PROD.</p><p><b>Jawabannya: diganti dengan prod-lakehouse-id</b></p><ul><li><b>prod</b>: sesuai kunci PROD.</li><li><b>test</b>: itu untuk PPE.</li><li><b>unchanged</b>: find_replace mengganti teks yang cocok.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://microsoft.github.io/fabric-cicd/">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-14/20">Git atau tombol Deploy? Tim TokoKita harus memilih</a>.`,
  },
  {
    id: "fabric-14-35", kind: "choice", butir: ["1.7"], domain: 1,
    prompt: `<p>A team wants to promote items between Development, Test, and Production inside Fabric with minimal code. Only the Development workspace is connected to Git.</p><p>Which option should the team use?</p>`,
    gist: "Deployment pipeline: cara sedikit kode.",
    options: ["One Git branch per stage", "Deployment pipelines", "A workspace for each customer"], answer: 1,
    why: `<p>Petunjuknya: "inside Fabric" dan "minimal code".</p><p><b>Jawabannya: deployment pipeline</b></p><ul><li><b>Deployment pipelines</b>: cara bawaan.</li><li><b>Branch per stage</b>: butuh semua stage tersambung Git.</li><li><b>Workspace per customer</b>: model ISV.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/cicd/manage-deployment">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Empat pilihan alur CI/CD dan fabric-cicd</b>.`,
  },
  {
    id: "fabric-14-36", kind: "choice", butir: ["1.7"], domain: 1,
    prompt: `<p>You call the Deploy Stage Content API without specifying any items.</p><p>What is the result?</p>`,
    gist: "Tanpa daftar item, semua dideploy.",
    options: ["No items are deployed and the call returns a warning", "Only items changed since the last commit are deployed", "All supported items in the source stage are deployed"], answer: 2,
    why: `<p>Petunjuknya: daftar item opsional.</p><p><b>Jawabannya: semua item yang didukung dideploy</b></p><ul><li><b>All items</b>: perilaku tanpa daftar.</li><li><b>No items</b>: salah.</li><li><b>Since last commit</b>: API ini tidak memakai commit.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/pipeline-automation-fabric">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>REST API, Deploy Stage Content, dan Fabric CLI</b>.`,
  },
  {
    id: "fabric-14-37", kind: "choice", butir: ["1.7"], domain: 1,
    prompt: `<p>A script runs the following command.</p><pre class="file"><code>fab export Sales-Dev.Workspace/LoadOrders.Notebook -o ./export</code></pre><p>What does the command do?</p>`,
    gist: "Ekspor definisi item ke folder lokal.",
    options: ["Saves the notebook definition to a local folder", "Deploys the notebook to the next pipeline stage", "Commits the notebook to the connected branch"], answer: 0,
    why: `<p>Petunjuknya: export mengambil definisi.</p><p><b>Jawabannya: menyimpan definisi notebook ke folder lokal</b></p><ul><li><b>Saves definition</b>: itu fungsi export.</li><li><b>Deploys</b>: bukan perintah deploy stage.</li><li><b>Commits</b>: tidak menyentuh Git.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://microsoft.github.io/fabric-cli/">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-14/21">Rilis jam dua pagi tanpa ada yang klik tombol</a>.`,
  },
];
