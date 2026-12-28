// Soal bab fabric-01, gaya ujian DP-700. Soalnya buatan sendiri, bukan soal ujian asli. Id dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
  {
    id: "fabric-01-01", kind: "match", butir: ["2.4"], domain: 2,
    prompt: `<p>TokoKita starts to use Microsoft Fabric. You need to identify the workload that provides the items for each requirement.</p><p>Which workload should you use for each requirement? To answer, select the appropriate workload for each requirement. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Empat kebutuhan: memindahkan berkas kurir, menyimpan tabel penjualan untuk tim SQL, mengolah klik yang mengalir, dan membuat grafik. Masing-masing milik workload mana?",
    rows: ["Copy files from a courier partner every night, and control the order of the steps", "Store curated sales tables that a team loads and queries by using SQL", "Analyze a continuous flow of website clicks within seconds", "Create the pages and charts that managers open every morning"], choices: ["Real-Time Intelligence", "Databases", "Power BI", "Data Factory", "Data Warehouse"], answer: [3,4,0,2],
    why: `<p>Cari kata kerjanya dulu: memindahkan, menyimpan, mengolah yang mengalir, atau menampilkan.</p>
<ul>
<li><b>Menyalin berkas kurir dan mengatur urutannya</b>: Data Factory. Pipeline, Copy job, dan Dataflow Gen2 ada di sana.</li>
<li><b>Tabel penjualan rapi yang diolah dengan SQL</b>: Data Warehouse.</li>
<li><b>Klik yang terus mengalir</b>: Real-Time Intelligence.</li>
<li><b>Halaman dan grafik untuk manajer</b>: Power BI.</li>
</ul>
<p>Databases tidak terpakai. Workload itu untuk database yang melayani aplikasi, dan tidak ada aplikasi di daftar kebutuhan ini.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/microsoft-fabric-overview">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Microsoft Fabric, SaaS, item, dan workload</b>.`,
  },
  {
    id: "fabric-01-02", kind: "choice", butir: ["1.8"], domain: 1,
    prompt: `<p>Your company uses Microsoft Fabric. The company has a group named DataTeam and a group named Interns. Some users are members of both groups.</p><p>You need to ensure that only the members of DataTeam can create Fabric items. The members of Interns must NOT be able to create Fabric items, even if they are also members of DataTeam.</p><p>How should you configure the tenant setting that controls the creation of Fabric items?</p>`,
    gist: "Hanya DataTeam yang boleh membuat item. Anak magang tetap tidak boleh, walaupun ia juga anggota DataTeam. Posisi tenant setting mana yang dipakai?",
    options: ["Enable the setting for the entire organization, and exclude Interns.", "Enable the setting for DataTeam, and exclude Interns.", "Enable the setting for DataTeam and for Interns as two separate groups.", "Disable the setting for the entire organization, and assign DataTeam the Admin role in every workspace."], answer: 1,
    why: `<p>Ada dua syarat sekaligus: “only the members of DataTeam” dan “even if they are also members of DataTeam”. Syarat kedua yang mencoret sebagian besar pilihan.</p>
<p><b>Jawabannya: nyalakan untuk DataTeam, dan kecualikan Interns.</b> Orang yang ada di kedua grup tetap tertahan, karena aturan yang lebih ketat menang.</p>
<ul>
<li><b>Nyala untuk seluruh organisasi, kecuali Interns</b>: anak magangnya tertahan, tapi semua pegawai di luar DataTeam ikut bisa membuat item.</li>
<li><b>Nyala untuk DataTeam dan Interns</b>: ini justru memberi izin ke grup yang harus ditahan.</li>
<li><b>Mati untuk seluruh organisasi, lalu DataTeam dijadikan Admin</b>: setting yang mati berlaku untuk semua orang. Peran di workspace tidak bisa menyalakannya kembali.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/admin/about-tenant-settings">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Tenant, Microsoft Entra ID, dan tenant setting</b>.`,
  },
  {
    id: "fabric-01-03", kind: "choice", butir: ["3.2"], domain: 3,
    prompt: `<p>You have an F8 capacity that runs 24 hours a day. The Capacity Metrics app shows that the current workloads use 170 CU hours per day.</p><p>You plan to add a notebook that will use 50 CU hours per day. The usage is spread evenly over the day.</p><p>You need to choose the smallest SKU that provides enough CU hours per day for all the workloads.</p><p>Which SKU should you choose?</p>`,
    gist: "Pemakaian sekarang 170 CU-jam sehari di F8, lalu bertambah 50. Ukuran terkecil mana yang masih cukup?",
    options: ["F8", "F16", "F32", "F64"], answer: 1,
    why: `<p>Bandingkan dua angka: yang dibutuhkan dan yang tersedia dalam sehari.</p>
<ul>
<li>Kebutuhan: 170 + 50 = 220 CU-jam.</li>
<li>F8 memberi 8 × 24 = 192 CU-jam. Kurang 28.</li>
<li>F16 memberi 16 × 24 = 384 CU-jam. Cukup.</li>
</ul>
<p><b>Jawabannya: F16.</b></p>
<ul>
<li><b>F8</b>: cukup untuk pekerjaan sekarang (170 dari 192), tapi tidak setelah notebook-nya ditambahkan.</li>
<li><b>F32</b> dan <b>F64</b>: muat juga, tapi soal meminta yang terkecil.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/enterprise/licenses">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/enterprise/on-demand-billing">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Capacity, SKU, dan capacity unit (CU)</b>.`,
  },
  {
    id: "fabric-01-04", kind: "yesno", butir: ["2.7"], domain: 2,
    prompt: `<p>You have a pay-as-you-go F4 capacity that hosts one workspace. The workspace contains a lakehouse and a mirrored database.</p><p>To reduce costs, you pause the capacity every evening and resume it every morning.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Capacity dijeda tiap malam supaya hemat. Apa yang terjadi pada lakehouse, pada Mirroring, dan pada isi workspace setelah dinyalakan lagi?",
    statements: ["While the capacity is paused, analysts can continue to query the tables in the lakehouse.", "While the capacity is paused, mirroring continues to copy changes from the source database.", "After the capacity is resumed, the items in the workspace become available again."], answer: [false,false,true],
    why: `<p>Pegangannya: capacity adalah tenaganya. Kalau dijeda, tidak ada tenaga untuk pekerjaan apa pun di workspace itu.</p>
<ul>
<li><b>Tabel tetap bisa ditanya selama dijeda: No.</b> Isi workspace tidak bisa dibuka sampai capacity-nya menyala lagi.</li>
<li><b>Mirroring tetap menyalin selama dijeda: No.</b> Ini yang sering mengecoh. Penyalinannya memang tidak memakan CU, tapi tetap butuh capacity yang menyala.</li>
<li><b>Isinya tersedia lagi setelah dinyalakan: Yes.</b> Menjeda tidak menghapus apa pun.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/enterprise/pause-resume">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/mirroring/overview">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Trial capacity, pay-as-you-go, reservation, dan jeda</b>.`,
  },
  {
    id: "fabric-01-05", kind: "multi", butir: ["1.8"], domain: 1,
    prompt: `<p>You have a workspace named WS1 that uses an F32 capacity. WS1 contains a Power BI report.</p><p>User1 has a Fabric (Free) license and the Viewer role in WS1. User1 cannot view the report.</p><p>You need to ensure that User1 can view the report.</p><p>What are two possible ways to achieve the goal? Each correct answer presents a complete solution. Select two.</p>`,
    gist: "User1 berlisensi Free dan perannya Viewer, tapi laporan di capacity F32 tidak bisa ia buka. Dua cara mana yang masing-masing menyelesaikannya?",
    options: ["Assign User1 the Contributor role in WS1.", "Scale the capacity from F32 to F64.", "Assign WS1 to a different F32 capacity.", "Assign User1 a Power BI Pro license.", "Assign WS1 to a domain that includes the department of User1."], answer: [1,3],
    why: `<p>Dua petunjuknya F32 dan Free. Di bawah F64, setiap orang yang melihat laporan Power BI butuh Pro, PPU, atau masa coba perorangan. Mulai F64, lisensi Free cukup untuk orang yang perannya Viewer.</p>
<ul>
<li><b>Naikkan capacity ke F64: benar.</b> User1 sudah Viewer, jadi lisensi Free-nya langsung cukup.</li>
<li><b>Beri User1 lisensi Power BI Pro: benar.</b> Dengan Pro, laporan di capacity F ukuran berapa pun bisa ia lihat.</li>
<li><b>Peran Contributor: salah.</b> Peran menambah hak di workspace, bukan mengganti lisensi. Kalau nanti capacity-nya F64, peran ini malah membuat lisensi Free tidak cukup lagi.</li>
<li><b>Pindah ke capacity F32 lain: salah.</b> Ukurannya sama, jadi syaratnya juga sama.</li>
<li><b>Masukkan WS1 ke sebuah domain: salah.</b> Domain hanya mengelompokkan workspace.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/enterprise/licenses">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Lisensi Fabric (Free), Power BI Pro, dan Premium Per User</b>.`,
  },
  {
    id: "fabric-01-06", kind: "order", butir: ["2.4"], domain: 2,
    prompt: `<p>Your tenant has an F4 capacity. You have a file named prices.csv on your computer.</p><p>An analyst must be able to use T-SQL to query the prices from a table in a lakehouse. The solution must NOT require any code to load the file.</p><p>Which four actions should you perform in sequence? To answer, move the appropriate actions to the answer area and arrange them in the correct order.</p>`,
    gist: "Dari berkas CSV di laptop sampai jadi tabel lakehouse yang bisa ditanya dengan T-SQL, tanpa menulis kode. Apa empat langkahnya, dan bagaimana urutannya?",
    options: ["Upload prices.csv to the Files section of the lakehouse.", "Create a SQL analytics endpoint for the lakehouse.", "Create a workspace that uses the F4 capacity.", "Load the file from the Files section to a new table.", "Create a lakehouse in the workspace.", "Upload prices.csv to the Tables section of the lakehouse."], answer: [2,4,0,3],
    why: `<p>Urutannya mengikuti susunan di OneLake: workspace dulu, lalu item, lalu berkas, baru tabel.</p>
<ol>
<li><b>Buat workspace di capacity F4.</b> Item Fabric butuh capacity F atau trial.</li>
<li><b>Buat lakehouse di workspace itu.</b> SQL analytics endpoint-nya ikut dibuatkan.</li>
<li><b>Unggah prices.csv ke bagian Files.</b> Di sini berkas apa pun boleh disimpan.</li>
<li><b>Muat berkas itu ke tabel baru.</b> Menunya ada di samping nama berkas, tanpa kode. Setelah menjadi tabel, analis bisa menanyakannya dengan T-SQL.</li>
</ol>
<p>Dua langkah lain adalah pengecoh:</p>
<ul>
<li><b>Membuat SQL analytics endpoint</b>: tidak perlu. Fabric membuatnya otomatis bersama lakehouse.</li>
<li><b>Mengunggah CSV ke bagian Tables</b>: bagian itu untuk tabel Delta, bukan untuk berkas CSV.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/create-workspaces">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/load-to-tables">halaman 2</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-sql-analytics-endpoint">halaman 3</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Workspace, My workspace, folder, dan memilih capacity</b>.`,
  },
  {
    id: "fabric-01-07", kind: "choice", butir: ["1.8"], domain: 1,
    prompt: `<p>You have a workspace that contains a lakehouse named LH1. An analyst named User1 must read the tables in LH1 by using T-SQL.</p><p>User1 must NOT be able to create items or read the files of LH1 directly in OneLake.</p><p>You need to assign User1 a workspace role that meets the requirements.</p><p>Which role should you assign?</p>`,
    gist: "User1 cuma perlu membaca tabel dengan T-SQL. Ia tidak boleh membuat item dan tidak boleh membuka berkasnya langsung di OneLake. Peran apa?",
    options: ["Contributor", "Admin", "Viewer", "Member"], answer: 2,
    why: `<p>Kebutuhannya satu: membaca dengan T-SQL. Larangannya dua: membuat item, dan membaca berkas langsung di OneLake.</p>
<p><b>Jawabannya: Viewer.</b> Peran ini boleh tersambung ke SQL analytics endpoint dan membaca tabelnya. Ia tidak bisa membaca lewat Spark atau langsung dari OneLake.</p>
<ul>
<li><b>Contributor</b>: bisa membaca dengan T-SQL juga, tapi ikut bisa membuat item dan membuka berkasnya di OneLake.</li>
<li><b>Member</b>: semua hak Contributor, ditambah boleh menambahkan orang.</li>
<li><b>Admin</b>: hak tertinggi, termasuk menghapus workspace. Jauh melebihi kebutuhan.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/roles-workspaces">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Peran workspace: Admin, Member, Contributor, Viewer</b>.`,
  },
  {
    id: "fabric-01-08", kind: "yesno", butir: ["1.8"], domain: 1,
    prompt: `<p>A workspace named WS1 contains several notebooks. The following users have access to WS1:</p><ul><li>User1 has the Contributor role.</li><li>User2 has the Member role.</li><li>User3 has the Viewer role.</li></ul><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Tiga orang dengan peran berbeda. Siapa yang bisa menjalankan notebook, mengeluarkan orang, dan melihat hasil notebook?",
    statements: ["User1 can run a notebook in WS1.", "User2 can remove User1 from WS1.", "User3 can view the output of a notebook that User1 ran."], answer: [true,false,true],
    why: `<ul>
<li><b>User1 (Contributor) menjalankan notebook: Yes.</b> Contributor boleh membuat, mengubah, dan menjalankan item.</li>
<li><b>User2 (Member) mengeluarkan User1: No.</b> Di sini orang sering terkecoh. Member boleh <b>menambahkan</b> orang dengan peran Member ke bawah, tapi hanya Admin yang boleh <b>mengeluarkan</b> orang.</li>
<li><b>User3 (Viewer) melihat hasil notebook: Yes.</b> Viewer boleh membuka item dan melihat hasil jalannya. Yang tidak boleh adalah menjalankannya sendiri.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/roles-workspaces">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-01/7">Laporan stok hilang, dan tidak ada yang merasa menghapus</a>.`,
  },
  {
    id: "fabric-01-09", kind: "choice", butir: ["2.4"], domain: 2,
    prompt: `<p>A notebook uses Spark to write a table named orders to a lakehouse named LH1.</p><p>Analysts need to query the table by using T-SQL. A Power BI semantic model in Direct Lake mode also needs the table.</p><p>You need to minimize the number of copies of the data.</p><p>What should you do?</p>`,
    gist: "Satu tabel ditulis dengan Spark, lalu dibutuhkan analis SQL dan Power BI. Bagaimana supaya salinannya sesedikit mungkin?",
    options: ["Copy the table to a warehouse for the analysts, and let the semantic model read LH1.", "Copy the table to a SQL database, and connect the analysts and the semantic model to it.", "Export the table to CSV files for the semantic model, and let the analysts query LH1.", "Let both the analysts and the semantic model read the orders table in LH1."], answer: 3,
    why: `<p>Petunjuknya “minimize the number of copies”. Tabel di LH1 sudah tersimpan di OneLake dalam format Delta, dan format itu bisa dibaca semua mesin yang disebut di soal.</p>
<p><b>Jawabannya: biarkan analis dan semantic model membaca tabel orders di LH1.</b> Analis lewat SQL analytics endpoint, semantic model lewat Direct Lake. Datanya tetap satu.</p>
<ul>
<li><b>Menyalin ke warehouse untuk analis</b>: bisa jalan, tapi sekarang ada dua salinan. Padahal analis hanya perlu membaca.</li>
<li><b>Menyalin ke SQL database</b>: juga menambah salinan, dan database itu dibuat untuk aplikasi.</li>
<li><b>Mengekspor ke CSV</b>: menambah salinan, dan Direct Lake membutuhkan tabel Delta, bukan CSV.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/onelake-overview">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/direct-lake-overview">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>OneLake: satu salinan data untuk banyak mesin</b>.`,
  },
  {
    id: "fabric-01-10", kind: "match", butir: ["2.9"], domain: 2,
    prompt: `<p>A workspace named SalesProd contains a lakehouse named LH1. The Files/stock folder of LH1 contains a file named stock.csv.</p><p>A notebook in another workspace must read the file. You need to write the ABFS path of the file by using names instead of GUIDs.</p><pre class="file"><code>abfss://[1]@onelake.dfs.fabric.microsoft.com/[2]/Files/stock/stock.csv</code></pre><p>How should you complete the path? To answer, select the appropriate value for each number. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Lengkapi alamat berkas di OneLake: apa yang ditulis sebelum tanda @, dan apa yang ditulis setelah garis miring pertama?",
    rows: ["[1]", "[2]"], choices: ["LH1", "SalesProd", "LH1.Lakehouse", "SalesProd.Workspace", "Lakehouse.LH1"], answer: [1,2],
    why: `<p>Ingat urutannya: workspace, item, folder, berkas. Di ABFS path, workspace ditulis sebelum tanda @, dan sisanya setelah alamat OneLake.</p>
<ul>
<li><b>[1] SalesProd</b>: nama workspace, apa adanya. <b>SalesProd.Workspace</b> mengecoh, karena yang butuh akhiran jenis hanya item.</li>
<li><b>[2] LH1.Lakehouse</b>: nama item, titik, lalu jenisnya.</li>
</ul>
<p><b>LH1</b> saja tidak cukup, karena di satu workspace boleh ada item lain bernama sama dengan jenis berbeda. <b>Lakehouse.LH1</b> urutannya terbalik.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/onelake-access-api">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>ABFS path, alamat https, GUID, dan OneLake file explorer</b>.`,
  },
  {
    id: "fabric-01-11", kind: "choice", butir: ["2.4"], domain: 2,
    prompt: `<p>User1 has the Contributor role in a workspace. User1 connects to the SQL analytics endpoint of a lakehouse named LH1 and runs the following statement.</p><pre class="sql"><code>UPDATE orders
SET status = 'paid'
WHERE order_id = 1005;</code></pre><p>The statement fails.</p><p>You need to ensure that the status of order 1005 is updated in LH1.</p><p>What should you do?</p>`,
    gist: "Perintah UPDATE ditolak di SQL analytics endpoint milik lakehouse. Bagaimana cara mengubah status pesanan itu?",
    options: ["Assign User1 the Admin role in the workspace, and run the statement again.", "Update the orders table by running Spark code in a notebook.", "Load the orders table from a CSV file again, and then run the statement.", "Create a second SQL analytics endpoint for LH1 that allows write operations."], answer: 1,
    why: `<p>Petunjuknya ada di tempat User1 tersambung: “SQL analytics endpoint of a lakehouse”. Pintu ini hanya untuk membaca, siapa pun yang memakainya.</p>
<p><b>Jawabannya: ubah tabelnya dengan kode Spark di notebook.</b> Peran Contributor sudah cukup untuk itu.</p>
<ul>
<li><b>Peran Admin</b>: menambah hak di workspace, tapi endpoint-nya tetap hanya bisa membaca.</li>
<li><b>Memuat ulang dari CSV</b>: tabelnya terisi lagi, lalu <code>UPDATE</code> tetap ditolak di pintu yang sama.</li>
<li><b>Endpoint kedua yang bisa menulis</b>: tidak ada pilihan seperti itu. Endpoint dibuat otomatis oleh Fabric, dan sifatnya hanya baca.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-sql-analytics-endpoint">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Item Lakehouse dan SQL analytics endpoint</b>.`,
  },
  {
    id: "fabric-01-12", kind: "yesno", butir: ["2.4"], domain: 2,
    prompt: `<p>A workspace contains a lakehouse named LH1 and a warehouse named WH1. User1 has the Contributor role in the workspace and writes only T-SQL.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "User1 cuma bisa T-SQL. Apa yang bisa ia lakukan di lakehouse, dan apa yang bisa ia lakukan di warehouse?",
    statements: ["Fabric created the SQL analytics endpoint of LH1 automatically.", "User1 can insert rows into the tables of LH1 by using the SQL analytics endpoint.", "User1 can update two tables in WH1 so that either both updates succeed or both are undone."], answer: [true,false,true],
    why: `<ul>
<li><b>Endpoint LH1 dibuat otomatis: Yes.</b> Setiap lakehouse mendapatkannya begitu dibuat.</li>
<li><b>Menambah baris ke LH1 lewat endpoint: No.</b> Lewat pintu ini hanya bisa membaca. Menulis ke lakehouse dilakukan dengan Spark atau alat tanpa kode.</li>
<li><b>Dua tabel WH1 berubah sebagai satu kesatuan: Yes.</b> Ini salah satu alasan utama memilih Warehouse. Kalau satu gagal, keduanya kembali seperti semula.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-sql-analytics-endpoint">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-lakehouse-warehouse">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Warehouse dan SQL database di Fabric</b>.`,
  },
  {
    id: "fabric-01-13", kind: "choice", butir: ["2.4"], domain: 2,
    prompt: `<p>TokoKita needs a data store for its sales reports. The solution must meet the following requirements:</p><ul><li>Store a star schema that contains a fact table with 900 million rows.</li><li>Be loaded every night by a team that writes only T-SQL.</li><li>Update the fact table and two dimension tables as a single unit. If one update fails, all the updates must be undone.</li></ul><p>Which data store should you use?</p>`,
    gist: "Star schema besar, timnya hanya menulis T-SQL, dan tiga tabel harus berubah sebagai satu kesatuan. Tempat simpan mana?",
    options: ["A lakehouse", "A SQL database", "An eventhouse", "A warehouse"], answer: 3,
    why: `<p>Coret satu per satu dengan tiga syaratnya: star schema besar untuk laporan, ditulis dengan T-SQL, dan tiga tabel sebagai satu kesatuan.</p>
<p><b>Jawabannya: warehouse.</b> Ketiga syarat terpenuhi.</p>
<ul>
<li><b>Lakehouse</b>: gagal di syarat kedua dan ketiga. Lewat T-SQL ia hanya bisa dibaca, dan jaminan ACID-nya berlaku per tabel.</li>
<li><b>SQL database</b>: pengecoh paling kuat. T-SQL bisa, beberapa tabel sebagai satu kesatuan juga bisa. Tapi ia dibuat untuk aplikasi dengan banyak perubahan kecil, bukan untuk menghitung ratusan juta baris demi laporan.</li>
<li><b>Eventhouse</b>: untuk event yang terus datang dan ditanya menurut waktu, dengan KQL sebagai bahasa utamanya.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-data-store">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-lakehouse-warehouse">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-01/11">Kenapa tidak semuanya masuk Lakehouse saja?</a>.`,
  },
  {
    id: "fabric-01-14", kind: "choice", butir: ["2.4"], domain: 2,
    prompt: `<p>TokoKita plans to build a small app that registers returned goods. Fifty employees will use the app at the same time. Each employee adds or changes one row at a time, and every change must be saved immediately.</p><p>Analysts must be able to analyze the data in OneLake. You must NOT build a separate process to copy the data.</p><p>Which Fabric item should store the data of the app?</p>`,
    gist: "Aplikasi retur dipakai 50 orang, masing-masing mengubah satu baris. Datanya juga harus bisa dianalisis di OneLake tanpa membuat proses penyalinan. Simpan di mana?",
    options: ["A SQL database", "A warehouse", "A lakehouse", "A semantic model"], answer: 0,
    why: `<p>Dua petunjuk: “adds or changes one row at a time” dan “must NOT build a separate process”.</p>
<p><b>Jawabannya: SQL database.</b> Ia dibuat untuk pekerjaan OLTP seperti ini, dan isinya otomatis disalin ke OneLake.</p>
<ul>
<li><b>Warehouse</b>: sama-sama T-SQL, tapi dibuat untuk menghitung banyak baris sekaligus, bukan melayani 50 orang yang menyimpan satu baris.</li>
<li><b>Lakehouse</b>: cocok untuk berkas dan pengolahan besar dengan Spark, bukan untuk aplikasi.</li>
<li><b>Semantic model</b>: berisi hubungan antartabel dan rumus untuk laporan. Aplikasi tidak menyimpan datanya di sana.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/database/sql/overview">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-data-store">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-01/11">Kenapa tidak semuanya masuk Lakehouse saja?</a>.`,
  },
  {
    id: "fabric-01-15", kind: "match", butir: ["2.4"], domain: 2,
    prompt: `<p>You need to choose where to store four sets of data in Fabric.</p><p>Which item should you use for each set of data? To answer, select the appropriate item for each set of data. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Empat jenis data: angka sensor, JSON dan foto, aplikasi retur, dan tabel penjualan untuk tim SQL. Masing-masing disimpan di item apa?",
    rows: ["Sensor readings that arrive every second and are queried by time range", "JSON files and product images that engineers process by using Spark", "Rows that many users of a returns app insert and update one at a time", "Star schema tables that a SQL team loads and that must change together"], choices: ["Warehouse", "Notebook", "Eventhouse", "SQL database", "Lakehouse"], answer: [2,4,3,0],
    why: `<p>Tanyakan tiga hal ke tiap data: bentuknya apa, siapa yang menulis dan dengan bahasa apa, lalu bagaimana ia ditanya.</p>
<ul>
<li><b>Angka sensor</b>: datang terus dan ditanya menurut waktu. Eventhouse.</li>
<li><b>JSON dan foto</b>: berkas apa adanya yang diolah dengan Spark. Lakehouse.</li>
<li><b>Aplikasi retur</b>: banyak orang mengubah satu baris. SQL database.</li>
<li><b>Star schema untuk tim SQL</b>: ditulis dengan T-SQL dan berubah sebagai satu kesatuan. Warehouse.</li>
</ul>
<p>Notebook tidak terpakai, karena isinya kode dan tampilan hasil, bukan tempat menyimpan data.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-data-store">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Eventhouse, KQL database, dan memilih tempat simpan</b>.`,
  },
  {
    id: "fabric-01-16", kind: "choice", butir: ["2.4"], domain: 2,
    prompt: `<p>The TokoKita website sends about two million click events per day. The events arrive continuously.</p><p>You need a data store that meets the following requirements:</p><ul><li>Answer questions such as “How many products were added to a cart in the last five minutes?” within seconds.</li><li>Let analysts write the queries in KQL.</li></ul><p>Which data store should you use?</p>`,
    gist: "Dua juta klik sehari, ditanya soal lima menit terakhir, dan analisnya memakai KQL. Tempat simpan mana?",
    options: ["A warehouse", "An eventhouse", "A lakehouse", "A SQL database"], answer: 1,
    why: `<p>Tiga petunjuk mengarah ke tempat yang sama: “arrive continuously”, “in the last five minutes”, dan “KQL”.</p>
<p><b>Jawabannya: eventhouse.</b> Data disimpan menurut waktu datangnya, jadi pertanyaan tentang lima menit terakhir cukup membuka potongan paling baru.</p>
<ul>
<li><b>Warehouse</b>: ditanya dengan T-SQL dan cocok untuk laporan dari tabel rapi, bukan untuk klik yang terus mengalir.</li>
<li><b>Lakehouse</b>: bisa menyimpan kliknya untuk jangka panjang, tapi diolah dengan Spark dan dibaca dengan T-SQL.</li>
<li><b>SQL database</b>: untuk aplikasi yang mengubah satu dua baris setiap kali.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/eventhouse">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-data-store">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-01/12">Dua juta klik, padahal yang ditanya cuma lima menit terakhir</a>.`,
  },
  {
    id: "fabric-01-17", kind: "choice", butir: ["2.5"], domain: 2,
    prompt: `<p>You have a Python file named clean_clicks.py. The file contains Spark code that is tested and ready for production.</p><p>You need to run the file in Fabric every night. Nobody needs to view the results of individual steps, and you do NOT want to divide the code into cells.</p><p>Which item should you create?</p>`,
    gist: "Kode Spark-nya sudah jadi dalam satu berkas dan tinggal dijalankan tiap malam, tanpa perlu melihat hasil sel demi sel. Item apa?",
    options: ["An environment", "A KQL queryset", "A Spark job definition", "A Dataflow Gen2"], answer: 2,
    why: `<p>Petunjuknya: kodenya sudah berupa berkas, sudah matang, dan tidak perlu dibagi menjadi sel.</p>
<p><b>Jawabannya: Spark job definition.</b> Kamu mengunggah berkasnya, menghubungkannya dengan lakehouse, lalu menjadwalkannya.</p>
<ul>
<li><b>Environment</b>: menyimpan versi Spark, paket tambahan, dan ukuran komputer. Ia mendukung kode, tapi tidak menjalankannya.</li>
<li><b>KQL queryset</b>: untuk menulis dan menyimpan kueri KQL, bukan kode Spark.</li>
<li><b>Dataflow Gen2</b>: merapikan data dengan klik di Power Query. Kode Python-mu tidak bisa dipakai di sana.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/spark-job-definition">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Notebook, PySpark, Spark SQL, Spark job definition, dan Environment</b>.`,
  },
  {
    id: "fabric-01-18", kind: "choice", butir: ["1.16"], domain: 1,
    prompt: `<p>Every week, TokoKita receives a 20-MB CSV file that contains customer addresses. You need to remove extra spaces, standardize the names of the cities, and save the result to a lakehouse table.</p><p>The employee who will build and maintain the solution uses Power Query in Excel and does NOT write code.</p><p>Which item should you use?</p>`,
    gist: "Berkas alamat kecil harus dirapikan tiap minggu oleh orang yang terbiasa dengan Power Query dan tidak menulis kode. Item apa?",
    options: ["A Copy job", "A PySpark notebook", "A Dataflow Gen2", "A KQL queryset"], answer: 2,
    why: `<p>Dua petunjuk: datanya harus <b>dirapikan</b>, dan orangnya memakai Power Query tanpa kode.</p>
<p><b>Jawabannya: Dataflow Gen2.</b> Layarnya Power Query, dan hasilnya bisa disimpan ke lakehouse.</p>
<ul>
<li><b>Copy job</b>: tanpa kode juga, dan itu yang bikin menggoda. Tapi tugasnya menyalin. Merapikan nama kota bukan pekerjaannya.</li>
<li><b>Notebook PySpark</b>: sanggup mengerjakannya, tapi butuh orang yang menulis kode.</li>
<li><b>KQL queryset</b>: untuk bertanya ke KQL database, bukan untuk membersihkan CSV dan menyimpannya ke lakehouse.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/dataflows-gen2-overview">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-pipeline-dataflow-spark">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Dataflow Gen2, Power Query, dan KQL queryset</b>.`,
  },
  {
    id: "fabric-01-19", kind: "choice", butir: ["1.16"], domain: 1,
    prompt: `<p>Three processes run every night, each at its own fixed time:</p><ul><li>01:00: A Copy job copies the courier files.</li><li>01:10: A notebook cleans the files.</li><li>01:30: A T-SQL script updates a warehouse.</li></ul><p>When the courier files are large, the notebook starts before the Copy job finishes, and the reports miss one day of data.</p><p>You need to ensure that each process starts only after the previous process succeeds.</p><p>What should you do?</p>`,
    gist: "Tiga proses malam jalan menurut jamnya sendiri, dan pembersihnya kadang mulai terlalu cepat. Bagaimana supaya tiap langkah menunggu langkah sebelumnya berhasil?",
    options: ["Start the notebook at 02:00 and the T-SQL script at 03:00, so that each process has more time.", "Assign the workspace to a larger capacity, so that the Copy job always finishes within ten minutes.", "Create a pipeline that runs the three processes in order, each after the previous one succeeds.", "Move the code of the notebook to a Spark job definition, and keep the three start times."], answer: 2,
    why: `<p>Kalimat kuncinya “only after the previous process succeeds”. Yang diminta urutan, bukan jarak waktu.</p>
<p><b>Jawabannya: satu Pipeline yang menjalankan ketiganya berurutan.</b> Kalau penyalinannya lama, pembersihnya ikut menunggu. Kalau penyalinannya gagal, langkah berikutnya tidak jalan.</p>
<ul>
<li><b>Memundurkan jam</b>: hanya menunda masalah sampai suatu malam berkasnya lebih besar lagi. Kalau penyalinan gagal, pembersihnya juga tetap jalan.</li>
<li><b>Capacity yang lebih besar</b>: mungkin lebih cepat, tapi tidak menjamin urutannya.</li>
<li><b>Spark job definition</b>: mengubah tempat kodenya dijalankan. Jam mulainya tetap sendiri-sendiri.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/pipeline-overview">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Item Pipeline, Copy job, dan Apache Airflow job</b>.`,
  },
  {
    id: "fabric-01-20", kind: "choice", butir: ["2.1"], domain: 2,
    prompt: `<p>You need to copy 12 tables from an Azure SQL database to a lakehouse every hour. After the first run, only new and changed rows must be copied.</p><p>The data does NOT need to be transformed. You want to minimize development effort, and you do not want to store the last copied value yourself.</p><p>What should you use?</p>`,
    gist: "Dua belas tabel disalin tiap jam, hanya yang baru dan berubah, tanpa diolah, dan tanpa mencatat batas terakhirnya sendiri. Pakai apa?",
    options: ["A Copy job that uses incremental copy and runs every hour", "A Copy job that uses full copy and runs every hour", "A Dataflow Gen2 that replaces all 12 tables in the lakehouse every hour", "A notebook that reads all 12 tables and compares them with the lakehouse"], answer: 0,
    why: `<p>Tiga petunjuk: “only new and changed rows”, “minimize development effort”, dan “you do not want to store the last copied value yourself”.</p>
<p><b>Jawabannya: Copy job dengan incremental copy.</b> Jalan pertamanya menyalin semuanya, berikutnya hanya yang baru atau berubah. Batas terakhirnya ia ingat sendiri.</p>
<ul>
<li><b>Copy job dengan full copy</b>: sama mudahnya, tapi semua baris disalin lagi setiap jam.</li>
<li><b>Dataflow Gen2 yang mengganti semua tabel</b>: ini juga menyalin semuanya setiap jam.</li>
<li><b>Notebook yang membandingkan isi tabel</b>: bisa jalan, tapi kamu menulis dan merawat kodenya sendiri.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/what-is-copy-job">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-01/15">Pembersihnya mulai sebelum berkasnya selesai datang</a>.`,
  },
  {
    id: "fabric-01-21", kind: "choice", butir: ["2.7"], domain: 2,
    prompt: `<p>TokoKita stores its orders in an Azure SQL database. Analysts need the orders in Fabric. The solution must meet the following requirements:</p><ul><li>Changes in the source must appear in OneLake in near real time.</li><li>You must NOT build or schedule a pipeline.</li><li>Analysts must be able to query the orders by using T-SQL.</li></ul><p>What should you do?</p>`,
    gist: "Pesanan di Azure SQL Database harus muncul di OneLake hampir seketika, tanpa membuat pipeline, dan bisa ditanya dengan T-SQL. Apa caranya?",
    options: ["Create a Copy job that runs once every night.", "Create a shortcut in a lakehouse to the Azure SQL database.", "Create a Dataflow Gen2 that runs once every hour.", "Create a mirrored database for the Azure SQL database."], answer: 3,
    why: `<p>“Near real time” dan “must NOT build or schedule a pipeline” muncul bersama, dan sumbernya database aplikasi. Itu ciri Mirroring.</p>
<p><b>Jawabannya: buat mirrored database.</b> Perubahan diikuti terus-menerus, dan SQL analytics endpoint-nya dibuatkan otomatis untuk para analis.</p>
<ul>
<li><b>Copy job tiap malam</b>: pesanan pukul 10.00 baru muncul malamnya.</li>
<li><b>Dataflow Gen2 tiap jam</b>: lebih sering, tapi tetap bisa tertinggal sampai satu jam.</li>
<li><b>Shortcut</b>: menunjuk ke penyimpanan berkas dan tabel, misalnya Amazon S3 atau penyimpanan Azure. Azure SQL Database bukan salah satu sasarannya.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/mirroring/overview">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Mirroring, mirrored database, dan shortcut</b>.`,
  },
  {
    id: "fabric-01-22", kind: "choice", butir: ["2.6"], domain: 2,
    prompt: `<p>A courier partner stores 5 TB of delivery photos in Amazon S3. Data engineers at TokoKita need to read the photos from a lakehouse.</p><p>The photos must remain in Amazon S3 and must NOT be copied to OneLake.</p><p>What should you do?</p>`,
    gist: "Foto 5 TB ada di Amazon S3 dan harus tetap di sana. Tim data ingin membacanya dari lakehouse. Bagaimana?",
    options: ["Create a Copy job that copies new photos from Amazon S3 to the lakehouse every hour.", "Create a shortcut in the lakehouse that points to the Amazon S3 location.", "Create a mirrored database that uses the Amazon S3 location as its source.", "Upload the photos to the lakehouse by using OneLake file explorer."], answer: 1,
    why: `<p>Petunjuknya “must remain in Amazon S3” dan “must NOT be copied”. Yang dibutuhkan cuma penunjuk.</p>
<p><b>Jawabannya: shortcut.</b> Fotonya tampak seperti folder di lakehouse, padahal isinya tetap di Amazon S3.</p>
<ul>
<li><b>Copy job</b>: memindahkan isinya ke OneLake, jadi 5 TB itu disimpan dua kali.</li>
<li><b>Mirrored database</b>: untuk mengikuti isi database, bukan folder berisi foto.</li>
<li><b>Mengunggah lewat OneLake file explorer</b>: juga menyalin, dan harus diulang setiap ada foto baru.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-01/16">Bisakah pesanan muncul tanpa menunggu proses malam?</a>.`,
  },
  {
    id: "fabric-01-23", kind: "choice", butir: ["2.16"], domain: 2,
    prompt: `<p>Click events arrive continuously in Azure Event Hubs. You need to send the events to an eventhouse for analysis and to a lakehouse for long-term storage.</p><p>Test events must be removed before the events are stored. The solution must NOT require code.</p><p>What should you create?</p>`,
    gist: "Klik dari Azure Event Hubs harus disaring, lalu masuk ke dua tempat sekaligus, tanpa kode. Buat apa?",
    options: ["One Copy job that runs every minute and writes the events to both items", "One KQL queryset that filters the events and writes them to both items", "One eventstream that filters the events and sends them to both items", "One Real-Time Dashboard that reads the events and refreshes every 30 seconds"], answer: 2,
    why: `<p>Kata kerjanya tiga: menerima event yang terus datang, menyaringnya, lalu mengirimnya ke dua tujuan.</p>
<p><b>Jawabannya: satu Eventstream.</b> Penyaringannya diatur di layar tanpa kode, dan satu Eventstream boleh punya beberapa tujuan sekaligus.</p>
<ul>
<li><b>Copy job</b>: menyalin data menurut jadwal, bukan mengolah event selagi mengalir.</li>
<li><b>KQL queryset</b>: bertanya ke data yang <b>sudah</b> tersimpan. Ia tidak mengantar event ke tempat lain, dan kuerinya harus ditulis.</li>
<li><b>Real-Time Dashboard</b>: menampilkan angka, tidak menyimpan event ke mana pun.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/overview">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Real-Time hub, Eventstream, Real-Time Dashboard, dan Activator</b>.`,
  },
  {
    id: "fabric-01-24", kind: "choice", butir: ["3.4"], domain: 3,
    prompt: `<p>A Real-Time Dashboard shows the number of purchases on the TokoKita website. Nobody watches the dashboard at night.</p><p>When fewer than five purchases are recorded in five minutes, a Teams message must be sent to the support team and a pipeline must start. The solution must minimize development effort.</p><p>What should you use?</p>`,
    gist: "Malam hari tidak ada yang menatap layar. Kalau pembelian anjlok, pesan Teams harus terkirim dan sebuah pipeline harus jalan sendiri. Pakai apa?",
    options: ["Real-Time hub", "Monitor hub", "KQL queryset", "Activator"], answer: 3,
    why: `<p>Polanya “kalau ini terjadi, lakukan itu”, tanpa ada orang yang menonton.</p>
<p><b>Jawabannya: Activator.</b> Ia memantau terus-menerus, dan begitu syaratnya terpenuhi ia mengirim pesan Teams dan menjalankan pipeline. Mengaturnya tidak butuh kode.</p>
<ul>
<li><b>Real-Time hub</b>: tempat menemukan aliran data. Kamu bisa memulai pemantauan dari sana, tapi yang memeriksa syarat dan bertindak tetap Activator.</li>
<li><b>Monitor hub</b>: mendaftar pekerjaan yang berjalan, berhasil, atau gagal. Jumlah pembelian tidak ada di sana.</li>
<li><b>KQL queryset</b>: bisa menghitung pembelian, tapi seseorang harus menjalankannya dan membaca hasilnya.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/data-activator/activator-introduction">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/real-time-hub/real-time-hub-overview">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-01/17">Keranjang penuh, tapi tidak ada yang membayar</a>.`,
  },
  {
    id: "fabric-01-25", kind: "choice", butir: ["3.3"], domain: 3,
    prompt: `<p>In December 2026, you create a lakehouse named LH2 and load three tables. A tutorial from 2024 states that Fabric creates a semantic model for every new lakehouse, but you cannot find one in the workspace.</p><p>You need a semantic model for a new report.</p><p>What should you do?</p>`,
    gist: "Tutorial lama bilang semantic model muncul sendiri untuk setiap lakehouse, ternyata tidak ada. Apa yang harus kamu lakukan?",
    options: ["Create a semantic model, and select the tables of LH2 to include.", "Wait until the SQL analytics endpoint of LH2 creates the semantic model.", "Delete LH2, and create it again in a workspace that uses a larger capacity.", "Assign yourself the Admin role in the workspace to display the hidden semantic model."], answer: 0,
    why: `<p>Petunjuknya ada di tanggalnya: tutorial 2024, lakehouse Desember 2026. Sejak 5 September 2025, semantic model bawaan tidak lagi dibuat otomatis untuk warehouse, lakehouse, dan item hasil Mirroring.</p>
<p><b>Jawabannya: buat sendiri semantic model-nya, lalu pilih tabel yang dimasukkan.</b></p>
<ul>
<li><b>Menunggu SQL analytics endpoint</b>: endpoint-nya memang otomatis, tapi ia tidak membuat semantic model.</li>
<li><b>Membuat ulang di capacity yang lebih besar</b>: perubahan ini berlaku di semua ukuran capacity, dan menghapus LH2 malah membuang tabelnya.</li>
<li><b>Peran Admin</b>: tidak ada model yang tersembunyi. Modelnya memang belum dibuat.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/semantic-models">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Semantic model dan report Power BI</b>.`,
  },
  {
    id: "fabric-01-26", kind: "yesno", butir: ["3.3"], domain: 3,
    prompt: `<p>A warehouse table named fact_sales is loaded every day at 01:00. Three reports use the table:</p><ul><li>Report1 uses Import mode. Its semantic model is refreshed at 06:00.</li><li>Report2 uses DirectQuery.</li><li>Report3 uses Direct Lake. The setting that keeps the Direct Lake data up to date is on.</li></ul><p>Today at 14:00, an extra load adds the orders of this morning to fact_sales. No other load runs. A manager opens the three reports at 15:00.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Tabelnya diisi pukul 01.00, lalu sekali lagi pukul 14.00. Pukul 15.00 tiga report dengan mode berbeda dibuka. Mana yang menampilkan data terbaru?",
    statements: ["Report1 includes the orders that were added at 14:00.", "Report2 includes the orders that were added at 14:00.", "Report3 includes an order that a customer places in the app at 14:30."], answer: [false,true,false],
    why: `<p>Pisahkan dua pertanyaan: kapan tabelnya terakhir diisi, dan kapan report terakhir membaca tabel itu.</p>
<ul>
<li><b>Report1 berisi pesanan dari pukul 14.00: No.</b> Import mode memakai salinan dari refresh terakhir, yaitu pukul 06.00.</li>
<li><b>Report2 berisi pesanan dari pukul 14.00: Yes.</b> DirectQuery bertanya ke warehouse saat report dibuka, dan pukul 15.00 tabelnya sudah berisi pesanan itu.</li>
<li><b>Report3 berisi pesanan pukul 14.30: No.</b> Direct Lake mengikuti perubahan tabel dengan cepat. Tapi tabelnya sendiri terakhir diisi pukul 14.00, jadi pesanan 14.30 belum ada di sana.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/power-bi/connect-data/service-dataset-modes-understand">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/direct-lake-overview">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Import mode, DirectQuery, dan Direct Lake</b>.`,
  },
  {
    id: "fabric-01-27", kind: "choice", butir: ["3.3"], domain: 3,
    prompt: `<p>A lakehouse contains a table named fact_sales that is stored in the Delta Lake format. The table has 200 million rows and is updated several times per day. The workspace uses an F64 capacity.</p><p>You need to create a semantic model for Power BI reports. The solution must meet the following requirements:</p><ul><li>New data must appear in the reports soon after the table is updated, without a scheduled refresh.</li><li>The semantic model must NOT store a full copy of the data.</li><li>The performance of the reports must be similar to Import mode.</li></ul><p>Which mode should you use?</p>`,
    gist: "Tabel besar di lakehouse, angka baru harus cepat tampil, tanpa salinan penuh, dan secepat Import. Mode mana?",
    options: ["Import mode, refreshed 8 times per day", "DirectQuery mode", "Import mode, refreshed manually", "Direct Lake mode"], answer: 3,
    why: `<p>Pakai ketiga syaratnya untuk mencoret.</p>
<p><b>Jawabannya: Direct Lake.</b> Ia memuat kolom langsung dari tabel Delta di OneLake, mengikuti perubahan tabel dalam hitungan detik, dan kecepatannya sebanding dengan Import.</p>
<ul>
<li><b>Import, refresh 8 kali sehari</b>: gagal di dua syarat pertama. Masih bergantung jadwal, dan menyimpan salinan penuh.</li>
<li><b>Import, refresh manual</b>: sama, dan sekarang harus ada orang yang menekan tombolnya.</li>
<li><b>DirectQuery</b>: datanya terbaru dan tanpa salinan, jadi dua syarat terpenuhi. Gagalnya di syarat ketiga, karena setiap grafik menunggu jawaban sumbernya.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/direct-lake-overview">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-01/19">Sudah dibayar pukul 10.00, kok layar Bu Ratna belum berubah?</a>.`,
  },
  {
    id: "fabric-01-28", kind: "match", butir: ["2.11"], domain: 2,
    prompt: `<p>You have the following PySpark code in a notebook. The code must calculate the total amount of the paid orders for each city.</p><pre class="py"><code>result = (
    orders.[1](orders.status == "paid")
    .join(customers, "customer_id")
    .[2]("city")
    .[3](F.sum("total_amount").alias("total"))
)</code></pre><p>How should you complete the code? To answer, select the appropriate value for each number. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Lengkapi tiga kata yang hilang supaya kode PySpark ini menghitung total pesanan yang sudah dibayar per kota.",
    rows: ["[1]", "[2]", "[3]"], choices: ["agg", "filter", "groupBy", "orderBy", "select"], answer: [1,2,0],
    why: `<p>Baca seperti kalimat: ambil pesanan, <b>sisakan</b> yang dibayar, pasangkan dengan pelanggan, <b>kelompokkan</b> per kota, lalu <b>jumlahkan</b>.</p>
<ul>
<li><b>[1] filter</b>: menyisakan baris yang statusnya paid. Padanannya di SQL adalah <code>WHERE</code>.</li>
<li><b>[2] groupBy</b>: mengumpulkan baris per kota. Padanannya <code>GROUP BY</code>.</li>
<li><b>[3] agg</b>: menghitung satu angka untuk tiap kelompok, di sini jumlah <code>total_amount</code>.</li>
</ul>
<p><b>orderBy</b> hanya mengurutkan baris, dan <b>select</b> hanya memilih kolom. Keduanya tidak menyaring dan tidak mengelompokkan.</p>
<p class="sumber">Sumber resmi: <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.groupBy.html">halaman 1</a>, <a href="https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.filter.html">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Bentuk T-SQL, Spark SQL, dan PySpark</b>.`,
  },
  {
    id: "fabric-01-29", kind: "choice", butir: ["2.11"], domain: 2,
    prompt: `<p>A warehouse contains a table named orders and a table named customers.</p><div class="tw"><table class="t"><thead><tr><th>order_id</th><th>customer_id</th><th>status</th><th>total_amount</th></tr></thead><tbody>
<tr><td>1001</td><td>C01</td><td>paid</td><td>170000</td></tr>
<tr><td>1002</td><td>C02</td><td>paid</td><td>30000</td></tr>
<tr><td>1003</td><td>C01</td><td>cancelled</td><td>45000</td></tr>
<tr><td>1006</td><td>C01</td><td>paid</td><td>145000</td></tr>
</tbody></table></div><div class="tw"><table class="t"><thead><tr><th>customer_id</th><th>city</th></tr></thead><tbody>
<tr><td>C01</td><td>Bandung</td></tr>
<tr><td>C02</td><td>Surabaya</td></tr>
</tbody></table></div><p>You run the following query.</p><pre class="sql"><code>SELECT c.city, SUM(o.total_amount) AS total
FROM orders AS o
JOIN customers AS c ON c.customer_id = o.customer_id
WHERE o.status = 'paid'
GROUP BY c.city;</code></pre><p>Which total does the query return for Bandung?</p>`,
    gist: "Empat pesanan, dua kota, dan kueri yang hanya menghitung pesanan yang sudah dibayar. Berapa total untuk Bandung?",
    options: ["145000", "170000", "315000", "360000"], answer: 2,
    why: `<p>Kerjakan sesuai urutan bacanya. Bandung berarti C01, dan C01 punya tiga pesanan: 1001, 1003, dan 1006. Baris <code>WHERE</code> membuang 1003, karena statusnya cancelled.</p>
<p><b>Jawabannya: 315000</b>, dari 170.000 + 145.000.</p>
<ul>
<li><b>360000</b>: hasilnya kalau 1003 ikut dijumlahkan, seolah tidak ada saringan status.</li>
<li><b>170000</b> dan <b>145000</b>: baru satu pesanan. <code>SUM</code> menjumlahkan semua baris yang lolos di kota itu.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/sql/t-sql/queries/select-group-by-transact-sql">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-01/20">Satu pertanyaan Bu Ratna, dua gaya menulis</a>.`,
  },
  {
    id: "fabric-01-30", kind: "choice", butir: ["2.18"], domain: 2,
    prompt: `<p>A KQL database contains a table named web_events that has the following rows.</p><div class="tw"><table class="t"><thead><tr><th>event_type</th><th>product_id</th></tr></thead><tbody>
<tr><td>add_to_cart</td><td>K01</td></tr>
<tr><td>purchase</td><td>K01</td></tr>
<tr><td>purchase</td><td>K02</td></tr>
<tr><td>view</td><td>K01</td></tr>
<tr><td>purchase</td><td>K01</td></tr>
<tr><td>add_to_cart</td><td>K02</td></tr>
</tbody></table></div><p>You run the following query.</p><pre class="kql"><code>web_events
| where event_type == "purchase"
| summarize total = count() by product_id</code></pre><p>What does the query return?</p>`,
    gist: "Enam baris klik disaring, lalu dihitung per produk. Seperti apa hasilnya?",
    options: ["Two rows: K01 with a total of 4, and K02 with a total of 2", "One row: a total of 3 for all the products together", "Three rows: one row for each type of event in the table", "Two rows: K01 with a total of 2, and K02 with a total of 1"], answer: 3,
    why: `<p>Baca dari atas ke bawah. Garis tegak pertama menyisakan baris purchase: K01, K02, dan K01. Garis tegak berikutnya menghitung baris <b>per product_id</b>.</p>
<p><b>Jawabannya: dua baris, K01 dengan total 2 dan K02 dengan total 1.</b></p>
<ul>
<li><b>K01 dengan 4 dan K02 dengan 2</b>: hasilnya kalau tidak ada saringan, karena semua jenis event ikut dihitung.</li>
<li><b>Satu baris dengan total 3</b>: hasilnya kalau <code>by product_id</code> tidak ditulis.</li>
<li><b>Tiga baris, satu per jenis event</b>: hasilnya kalau tanpa saringan dan dikelompokkan menurut event_type.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/kusto/query/summarize-operator">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/kusto/query/">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Bentuk KQL dan Power Query M, dan cara mengenali kelima bahasa</b>.`,
  },
  {
    id: "fabric-01-31", kind: "match", butir: ["2.5"], domain: 2,
    prompt: `<p>A colleague sends you four pieces of code without any explanation. You need to identify the item in which each piece of code runs.</p><p>Which item should you use for each piece of code? To answer, select the appropriate item for each piece of code. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Empat potong kode tanpa keterangan. Dari bentuknya saja, masing-masing dijalankan di item apa?",
    rows: [`<code>SELECT TOP (10) * FROM fact_sales ORDER BY amount DESC;</code>`, `<code>orders.groupBy("status").count()</code>`, `<code>web_events | where event_type == "view" | count</code>`, `<code>Table.SelectRows(orders, each [status] = "paid")</code>`], choices: ["Dataflow Gen2", "KQL queryset", "Spark notebook", "Warehouse"], answer: [3,2,1,0],
    why: `<p>Tidak perlu hafal isinya. Lihat bentuknya:</p>
<ul>
<li><b><code>SELECT TOP (10)</code></b>: T-SQL, jadi Warehouse. Kalau yang tertulis <code>LIMIT 10</code> di akhir, itu Spark SQL.</li>
<li><b><code>.groupBy(…).count()</code></b>: titik berantai, ciri PySpark. Dijalankan di notebook Spark.</li>
<li><b>Garis tegak <code>|</code> antarlangkah</b>: KQL, jadi KQL queryset.</li>
<li><b><code>Table.SelectRows</code></b>: Power Query M, bahasa di balik Dataflow Gen2.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/sql/t-sql/queries/top-transact-sql">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/kusto/query/">halaman 2</a>, <a href="https://learn.microsoft.com/en-us/powerquery-m/table-selectrows">halaman 3</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-01/21">Dimas mengirim potongan kode. Bahasa apa ini?</a>.`,
  },
  {
    id: "fabric-01-32", kind: "choice", butir: ["3.2"], domain: 3,
    prompt: `<p>All the reports in a Fabric capacity have been slow since 10:00. You confirm that every run since 10:00 has succeeded.</p><p>You need to identify the item that uses the most capacity units.</p><p>What should you use?</p>`,
    gist: "Semua pekerjaan berhasil, tapi semua laporan lambat. Di mana kamu melihat item mana yang paling banyak memakan CU?",
    options: ["The Monitor hub", "The Capacity Metrics app", "The Real-Time hub", "The OneLake catalog"], answer: 1,
    why: `<p>Petunjuknya “uses the most capacity units”. Pertanyaannya soal pemakaian jatah, bukan soal berhasil atau gagal.</p>
<p><b>Jawabannya: Capacity Metrics app.</b> Aplikasi ini menunjukkan pemakaian CU per item dan per waktu. Ingat bahwa datanya terlambat sekitar 10 sampai 15 menit.</p>
<ul>
<li><b>Monitor hub</b>: menjawab pekerjaan mana yang berjalan atau gagal. Soalnya sudah bilang semuanya berhasil.</li>
<li><b>Real-Time hub</b>: daftar data yang mengalir, bukan pemakaian capacity.</li>
<li><b>OneLake catalog</b>: tempat menemukan data dan item, bukan mengukur pemakaiannya.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/enterprise/metrics-app">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Monitor hub, Capacity Metrics app, dan domain</b>.`,
  },
  {
    id: "fabric-01-33", kind: "choice", butir: ["3.1"], domain: 3,
    prompt: `<p>A pipeline in a workspace named WS2 ran successfully last night. User1 opens the Monitor hub, clears all the filters, and selects Reload.</p><p>User1 sees runs from other workspaces, but the run of the pipeline is not in the list.</p><p>What is a possible cause?</p>`,
    gist: "Pipeline di WS2 berhasil semalam, tapi User1 tidak menemukannya di Monitor hub walaupun saringannya sudah dikosongkan. Kenapa?",
    options: ["The Monitor hub shows only the runs that failed or were canceled.", "The Monitor hub shows the runs of notebooks, but not of pipelines.", "User1 does not have permission to view the pipeline in WS2.", "User1 must be a Fabric administrator to use the Monitor hub."], answer: 2,
    why: `<p>User1 bisa membuka Monitor hub dan melihat pekerjaan dari workspace lain. Jadi masalahnya khusus di WS2.</p>
<p><b>Jawabannya: User1 tidak punya izin untuk melihat pipeline di WS2.</b> Siapa pun boleh membuka Monitor hub, tapi yang tampil hanya pekerjaan dari item yang boleh ia lihat.</p>
<ul>
<li><b>Hanya yang gagal atau dibatalkan</b>: tidak benar. Pekerjaan yang berhasil juga tampil dengan status Succeeded.</li>
<li><b>Hanya notebook</b>: tidak benar. Pipeline, Copy job, Dataflow Gen2, dan refresh semantic model juga ada di daftarnya.</li>
<li><b>Harus Fabric administrator</b>: tidak benar, dan User1 sendiri sudah berhasil membukanya.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/admin/monitoring-hub">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/admin/monitoring-hub-jobs">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-01/22">“Fabric-nya bermasalah,” kata tiga orang sekaligus</a>.`,
  },
  {
    id: "fabric-01-34", kind: "yesno", butir: ["1.2"], domain: 1,
    prompt: `<p>A Fabric administrator creates a domain named Finance and assigns a workspace named Payroll to the domain.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Workspace Payroll dimasukkan ke domain Finance. Apa yang berubah, dan apa yang tidak?",
    statements: ["All the items in Payroll are associated with the Finance domain.", "Users who do not work in the finance department lose their access to Payroll.", "Users can filter the OneLake catalog to find the items of the Finance domain."], answer: [true,false,true],
    why: `<p>Pegangannya: domain adalah pengelompokan, bukan pagar.</p>
<ul>
<li><b>Semua item di Payroll ikut domain Finance: Yes.</b> Tandanya mengikuti workspace-nya.</li>
<li><b>Orang di luar keuangan kehilangan akses: No.</b> Akses tetap ditentukan peran workspace dan izin. Siapa yang kemarin bisa masuk, hari ini tetap bisa.</li>
<li><b>OneLake catalog bisa disaring menurut domain: Yes.</b> Itu kegunaan utamanya untuk pemakai: lebih cepat menemukan data yang relevan.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/governance/domains">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-01/22">“Fabric-nya bermasalah,” kata tiga orang sekaligus</a>.`,
  },
  {
    id: "fabric-01-35", kind: "choice", butir: ["3.2"], domain: 3,
    prompt: `<p>Every night, a pipeline performs the following steps:</p><ol><li>A notebook reads the orders from a mirrored database, cleans them, and writes them to a lakehouse.</li><li>A T-SQL script loads the cleaned orders into a warehouse.</li></ol><p>A semantic model in Direct Lake mode reads the warehouse, and a report uses the semantic model.</p><p>This morning, the report does not show the orders of yesterday. You find these orders in the mirrored database, but not in the lakehouse.</p><p>What should you check first?</p>`,
    gist: "Pesanan kemarin ada di mirrored database, tapi tidak ada di lakehouse dan tidak ada di report. Apa yang diperiksa lebih dulu?",
    options: ["The run of the notebook in the pipeline", "The connection from the source to the mirrored database", "The T-SQL script that loads the warehouse", "The refresh settings of the semantic model"], answer: 0,
    why: `<p>Cari dua tempat yang bersebelahan: yang terakhir masih benar, dan yang pertama sudah salah. Di sini mirrored database masih benar, dan lakehouse sudah salah. Yang bekerja di antara keduanya adalah notebook.</p>
<p><b>Jawabannya: jalannya notebook di dalam pipeline.</b> Buka Monitor hub, lalu lihat apakah ia gagal, belum jalan, atau berhasil tanpa membawa data kemarin.</p>
<ul>
<li><b>Sambungan dari sumber ke mirrored database</b>: pesanan kemarin sudah ada di sana, jadi bagian ini bekerja.</li>
<li><b>Skrip T-SQL</b>: ia mengambil dari lakehouse. Selama lakehouse belum berisi pesanan kemarin, skrip yang benar pun tidak bisa memuatnya.</li>
<li><b>Pengaturan refresh semantic model</b>: letaknya paling ujung. Memeriksanya baru berguna setelah warehouse terbukti berisi data yang benar.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/admin/monitoring-hub">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/mirroring/overview">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Rangkaian lengkap dari database aplikasi sampai report</b>.`,
  },
];
