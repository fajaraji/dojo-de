// Soal bab fabric-08, gaya ujian DP-700. Soalnya buatan sendiri, bukan soal ujian asli. Id dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
  {
    id: "fabric-08-01", kind: "choice", butir: ["2.6"], domain: 2,
    prompt: `<p>You have a lakehouse named LH1 that does not use schemas. A folder in Azure Data Lake Storage Gen2 contains a Delta table.</p><p>You need to create a shortcut so that the data is automatically recognized as a table in LH1.</p><p>Where should you create the shortcut?</p>`,
    gist: "Shortcut ke data Delta di ADLS harus muncul sebagai tabel. Ditaruh di mana?",
    options: ["In a subfolder under the Files folder", "At the top level of the Tables folder", "In a subfolder under the Tables folder", "At the top level of the Files folder"], answer: 1,
    why: `<p>Pengenalan tabel otomatis hanya terjadi di folder Tables, dan di sana shortcut hanya boleh di tingkat paling atas.</p><p><b>Jawabannya: tingkat teratas folder Tables.</b></p><ul><li><b>Kedua pilihan di Files</b>: berkasnya terbaca, tapi tidak dikenali sebagai tabel.</li><li><b>Subfolder di Tables</b>: tidak didukung.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Shortcut di folder Tables, folder Files, dan KQL database</b>.`,
  },
  {
    id: "fabric-08-02", kind: "choice", butir: ["2.6"], domain: 2,
    prompt: `<p>You create a OneLake shortcut named Orders in a KQL database. The shortcut points to a Delta table in a lakehouse.</p><p>You need to count the rows that have a status of paid.</p><p>Which query should you run?</p>`,
    gist: "Di KQL database, shortcut dipanggil dengan cara apa?",
    options: [`<pre><code class="kql">Orders
| where status == "paid"
| count</code></pre>`, `<pre><code class="kql">external_table('Orders')
| where status == "paid"
| count</code></pre>`, `<pre><code class="kql">materialized_view('Orders')
| where status == "paid"
| count</code></pre>`, `<pre><code class="kql">table('Orders')
| where status == "paid"
| count</code></pre>`], answer: 1,
    why: `<p>KQL memperlakukan shortcut sebagai tabel luar, jadi dipanggil dengan <code>external_table()</code>.</p><ul><li><b>Orders saja</b> dan <b>table()</b>: keduanya menunjuk tabel biasa di database, bukan shortcut.</li><li><b>materialized_view()</b>: untuk objek lain yang bukan shortcut.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-08/2">Shortcut-nya ada, tapi tabelnya tidak muncul</a>.`,
  },
  {
    id: "fabric-08-03", kind: "choice", butir: ["2.6"], domain: 2,
    prompt: `<p>Lakehouse LH1 contains a passthrough OneLake shortcut to a table in lakehouse LH2. Both lakehouses are in the same tenant.</p><p>User1 has read and write access in LH1 and no access to LH2.</p><p>What happens when User1 reads the shortcut by using a Spark notebook?</p>`,
    gist: "Punya akses penuh di lakehouse tempat shortcut, tapi nol di target. Hasilnya?",
    options: ["The read succeeds because access to LH1 is inherited by the shortcut", "The read fails because User1 has no permission on the target", "The read succeeds because the identity of the owner of LH1 is used", "The read fails because Spark cannot read through OneLake shortcuts"], answer: 1,
    why: `<p>Passthrough meneruskan identitas User1 ke target, dan ia tidak punya izin di LH2.</p><ul><li><b>Akses LH1 diwariskan</b>: shortcut tidak menambah izin.</li><li><b>Identitas pemilik</b>: itu hanya pada Direct Lake over SQL atau T-SQL mode identitas delegasi, bukan Spark.</li><li><b>Spark tidak bisa</b>: Spark membaca shortcut seperti folder biasa.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcut-security">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Passthrough dan delegated identity</b>.`,
  },
  {
    id: "fabric-08-04", kind: "yesno", butir: ["2.6"], domain: 2,
    prompt: `<p>You manage OneLake shortcuts in a Fabric tenant.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Tiga aturan izin dan identitas shortcut.",
    statements: ["A shortcut to Amazon S3 uses a delegated identity to access the source data.", "To change a shortcut from passthrough to delegated identity, you can edit the existing shortcut.", "To delete a shortcut, a user needs read permission on the target data."], answer: [true,false,false],
    why: `<ul><li>S3: <b>Yes</b>. Sumber luar selalu memakai identitas delegasi.</li><li>Mengubah model: <b>No</b>. Harus dihapus lalu dibuat ulang.</li><li>Menghapus: <b>No</b>. Cukup izin tulis di lokasi shortcut, tanpa izin apa pun di target.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcut-security">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-08/3">Dimas bisa membuka shortcut, tapi Sari ditolak</a>.`,
  },
  {
    id: "fabric-08-05", kind: "choice", butir: ["2.6"], domain: 2,
    prompt: `<p>You plan to create a shortcut by using the OneLake shortcuts REST API with the following request body.</p><pre class="file"><code>{
  "path": "Files",
  "name": "courier",
  "target": {
    "adlsGen2": {
      "location": "https://contoso.dfs.core.windows.net",
      "subpath": "/landing/courier"
    }
  }
}</code></pre><p>The request fails because the target definition is incomplete.</p><p>Which property must you add to the adlsGen2 object?</p>`,
    gist: "Body shortcut ADLS Gen2 kurang satu isian. Apa itu?",
    options: ["workspaceId", "connectionId", "itemId", "capacityId"], answer: 1,
    why: `<p>External shortcut memakai cloud connection untuk alamat dan kredensialnya, jadi butuh <code>connectionId</code>.</p><ul><li><b>workspaceId</b> dan <b>itemId</b>: dipakai pada target <code>oneLake</code>.</li><li><b>capacityId</b>: bukan isian target.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/rest/api/fabric/core/onelake-shortcuts/create-shortcut">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Membuat shortcut lewat portal, cloud connection, dan REST API</b>.`,
  },
  {
    id: "fabric-08-06", kind: "choice", butir: ["2.6"], domain: 2,
    prompt: `<p>A lakehouse contains a shortcut named Courier in the Files folder. The shortcut points to an ADLS Gen2 container. You have write and delete permissions in both locations.</p><p>You delete the folder Files/Courier/2025.</p><p>What is the result?</p>`,
    gist: "Menghapus folder di dalam shortcut ADLS dengan izin hapus. Apa yang terjadi?",
    options: ["Only the shortcut reference to the 2025 folder is removed", "The 2025 folder is deleted from the ADLS Gen2 container", "The delete fails because shortcuts are always read-only", "The whole Courier shortcut is removed, but the data remains"], answer: 1,
    why: `<p>Yang di dalam shortcut adalah berkas asli. Dengan izin hapus, penghapusan sampai ke target.</p><ul><li><b>Hanya penunjuk</b>: berlaku kalau yang dihapus shortcut-nya sendiri.</li><li><b>Selalu read-only</b>: tidak benar untuk ADLS Gen2.</li><li><b>Seluruh shortcut hilang</b>: yang dihapus cuma satu folder.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Baca, tulis, hapus, dan target yang berubah</b>.`,
  },
  {
    id: "fabric-08-07", kind: "multi", butir: ["2.6"], domain: 2,
    prompt: `<p>Your company reads the same files from Amazon S3 through shortcuts many times each day. You need to reduce egress costs by using shortcut caching.</p><p>Which two statements are true? Each correct answer presents part of the solution. Select two.</p>`,
    gist: "Dua fakta tentang shortcut caching.",
    options: ["Files larger than 1 GB are not cached", "The retention period restarts each time a cached file is accessed", "Caching also applies to internal OneLake shortcuts", "A cached file is served even when a newer version exists in S3", "The retention period can be set to 90 days"], answer: [0,1],
    why: `<p>Benar: berkas di atas 1 GB tidak disimpan, dan hitungan hari diulang setiap diakses.</p><ul><li><b>Internal shortcut</b>: tidak termasuk sumber yang didukung.</li><li><b>Versi lama tetap disajikan</b>: salah, versi baru diambil dari sumber.</li><li><b>90 hari</b>: batasnya 28 hari.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-08/6">Tagihan unduhan S3 melonjak, padahal berkasnya itu-itu saja</a>.`,
  },
  {
    id: "fabric-08-08", kind: "choice", butir: ["2.6"], domain: 2,
    prompt: `<p>Partners drop CSV files that share the same schema into a folder in Azure Blob Storage.</p><p>You need the data in a Delta table in a lakehouse that stays synchronized with new and deleted files. The solution must not require you to build or schedule any data load process, such as a pipeline or a dataflow, or to write code.</p><p>What should you use?</p>`,
    gist: "Berkas CSV harus otomatis jadi tabel Delta dan ikut berubah, tanpa kode.",
    options: ["A shortcut in the Files folder with shortcut caching", "A shortcut with a shortcut transformation", "A mirrored database that uses metadata mirroring", "A Dataflow Gen2 that runs on a two-minute schedule"], answer: 1,
    why: `<p>Shortcut transformations mengubah berkas menjadi tabel Delta dan memeriksa sumber tiap dua menit, termasuk penghapusan.</p><ul><li><b>Caching</b>: hanya simpanan sementara, tidak membuat tabel.</li><li><b>Metadata mirroring</b>: untuk katalog seperti Databricks, bukan folder CSV.</li><li><b>Dataflow Gen2</b>: kamu harus membangun dan mengatur sendiri, termasuk soal berkas yang dihapus.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/shortcuts/transformations">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Shortcut transformations</b>.`,
  },
  {
    id: "fabric-08-09", kind: "yesno", butir: ["2.6"], domain: 2,
    prompt: `<p>You plan the shortcuts for a lakehouse.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Tiga batas shortcut.",
    statements: ["A single item can contain 100,000 shortcuts.", "A single item can use 500 unique data source connections for external shortcuts.", "A shortcut can point to another shortcut."], answer: [true,false,true],
    why: `<ul><li>100.000 shortcut per item: <b>Yes</b>.</li><li>500 connection unik: <b>No</b>, batasnya 100.</li><li>Shortcut ke shortcut: <b>Yes</b>, dengan rantai paling panjang lima sambungan langsung.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Batas shortcut</b>.`,
  },
  {
    id: "fabric-08-10", kind: "choice", butir: ["2.6"], domain: 2,
    prompt: `<p>A finance team needs to query a table that is stored in a lakehouse in another workspace. The data must not be duplicated, and changes must be visible without a scheduled load.</p><p>What should you create?</p>`,
    gist: "Baca tabel di workspace lain tanpa salinan dan tanpa jadwal.",
    options: ["A pipeline with a copy activity", "An external shortcut", "An internal shortcut", "A Copy job with incremental copy"], answer: 2,
    why: `<p>Targetnya ada di OneLake, jadi internal shortcut, dan datanya dibaca di tempat.</p><ul><li><b>Pipeline</b> dan <b>Copy job</b>: menyalin menurut jadwal.</li><li><b>External shortcut</b>: untuk target di luar OneLake.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>OneLake shortcut: internal dan external</b>.`,
  },
  {
    id: "fabric-08-11", kind: "match", butir: ["2.7"], domain: 2,
    prompt: `<p>You need to identify the type of mirroring for each requirement.</p><p>Which type should you identify for each requirement? Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Cocokkan kebutuhan dengan jenis mirroring.",
    rows: ["Make Unity Catalog tables in Azure Databricks available without moving the data", "Continuously replicate the tables of an Azure SQL database into OneLake", "Let a custom application write its own change files into Fabric"], choices: ["Database mirroring", "Metadata mirroring", "Open mirroring"], answer: [1,0,2],
    why: `<ul><li>Databricks: <b>metadata mirroring</b>, hanya daftar tabel yang disalin.</li><li>Azure SQL: <b>database mirroring</b>, datanya disalin terus-menerus.</li><li>Aplikasi sendiri: <b>open mirroring</b>, lewat landing zone.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/mirroring/overview">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Database, metadata, dan open mirroring</b>.`,
  },
  {
    id: "fabric-08-12", kind: "choice", butir: ["2.7"], domain: 2,
    prompt: `<p>You need to recommend a mirroring source that is still in preview, so that the team can assess the risk before using it in production.</p><p>Which source should you identify?</p>`,
    gist: "Mana yang masih preview per Desember 2026?",
    options: ["Azure SQL Database", "Azure Database for MySQL", "Azure Database for PostgreSQL", "Google BigQuery"], answer: 1,
    why: `<p>Di daftar resmi, MySQL ditandai preview.</p><ul><li><b>Azure SQL Database</b> dan <b>PostgreSQL</b>: tersedia umum.</li><li><b>BigQuery</b>: sudah diumumkan tersedia umum.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/mirroring/overview">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Sumber mirroring dan statusnya</b>.`,
  },
  {
    id: "fabric-08-13", kind: "yesno", butir: ["2.7"], domain: 2,
    prompt: `<p>You mirror an Azure SQL database to Fabric on an F64 capacity.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Biaya, endpoint, dan retensi mirroring.",
    statements: ["The compute used to replicate the data consumes capacity units.", "You can update rows in the mirrored tables by using the SQL analytics endpoint.", "Queries that run against the mirrored data are billed at regular rates."], answer: [false,false,true],
    why: `<ul><li>Compute replikasi: <b>No</b>, gratis dan tidak memakai CU.</li><li>Update lewat endpoint: <b>No</b>, endpoint hanya baca.</li><li>Kueri: <b>Yes</b>, ditagih seperti biasa.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/mirroring/overview">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Hasil mirroring, biaya, retensi, dan berbagi</b>.`,
  },
  {
    id: "fabric-08-14", kind: "choice", butir: ["2.7"], domain: 2,
    prompt: `<p>You grant permissions to the account that Fabric will use to mirror an Azure SQL database.</p><pre class="sql"><code>GRANT SELECT,
      VIEW DATABASE PERFORMANCE STATE,
      VIEW DATABASE SECURITY STATE TO [fabric_user];</code></pre><p>Mirroring cannot be configured.</p><p>Which permission is missing?</p>`,
    gist: "Izin mirroring Azure SQL kurang satu. Apa?",
    options: ["ALTER ANY SCHEMA", "ALTER ANY EXTERNAL MIRROR", "CREATE TABLE", "VIEW SERVER STATE"], answer: 1,
    why: `<p>Akun penghubung butuh <code>ALTER ANY EXTERNAL MIRROR</code>. Izin ini juga ada di dalam <code>CONTROL</code> dan peran <code>db_owner</code>.</p><ul><li><b>ALTER ANY SCHEMA</b> dan <b>CREATE TABLE</b>: tidak disyaratkan.</li><li><b>VIEW SERVER STATE</b>: bukan yang disebut untuk mirroring ini.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-limitations">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-tutorial">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Syarat dan batas mirroring Azure SQL Database</b>.`,
  },
  {
    id: "fabric-08-15", kind: "order", butir: ["2.7"], domain: 2,
    prompt: `<p>You need to mirror an Azure SQL database to a Fabric workspace for the first time.</p><p>Which three actions should you perform in sequence?</p>`,
    gist: "Urutan menyiapkan mirroring Azure SQL Database.",
    options: ["Enable the managed identity of the Azure SQL logical server", "Create a database user and grant it the required permissions", "Create a mirrored Azure SQL Database item and connect to the database", "Enable change data capture on the source database", "Create a lakehouse and add a copy activity"], answer: [0,1,2],
    why: `<p>Urutannya: nyalakan identitas server, siapkan akun dan izin di database, lalu buat item mirrored database dan hubungkan.</p><ul><li><b>Menyalakan CDC</b>: justru membuat database tidak bisa di-mirror.</li><li><b>Lakehouse dan copy activity</b>: tidak dibutuhkan, itu jalur menyalin biasa.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-limitations">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-tutorial">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-08/12">Tombol Mirror database gagal. Apa yang lupa kamu siapkan?</a>.`,
  },
  {
    id: "fabric-08-16", kind: "multi", butir: ["2.7"], domain: 2,
    prompt: `<p>You mirror an Azure SQL database that uses row-level security and dynamic data masking. The database also has a table with a computed column.</p><p>Which two statements are true? Each correct answer presents part of the solution. Select two.</p>`,
    gist: "Apa yang tidak ikut ke salinan mirroring?",
    options: ["The computed column is not mirrored", "Row-level security rules are not propagated to OneLake", "The table with the computed column cannot be mirrored at all", "Dynamic data masking is enforced automatically in OneLake", "Mirroring must be stopped before users can query the data"], answer: [0,1],
    why: `<p>Kolom computed tidak ikut, dan aturan baris serta penyamaran tidak diteruskan.</p><ul><li><b>Seluruh tabel ditolak</b>: hanya kolomnya yang tertinggal, kecuali kolom itu jadi kunci.</li><li><b>Masking otomatis</b>: salah, atur ulang di Fabric.</li><li><b>Harus dihentikan dulu</b>: tidak perlu, data bisa dikueri selagi mirroring jalan.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-limitations">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-tutorial">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-08/12">Tombol Mirror database gagal. Apa yang lupa kamu siapkan?</a>.`,
  },
  {
    id: "fabric-08-17", kind: "choice", butir: ["2.7"], domain: 2,
    prompt: `<p>An application writes files to the landing zone of an open mirrored database. The table folder contains the following <code>_metadata.json</code> file.</p><pre class="file"><code>{ "keyColumns": ["customer_id"] }</code></pre><p>The table already contains customers C01, C02, and C03. The application writes the next Parquet file. Its content is shown as text.</p><pre class="file"><code>customer_id,name,city,__rowMarker__
C02,Budi,Bogor,1
C03,Citra,Medan,2
C04,Dewi,Semarang,4</code></pre><p>How many rows does the table contain after the file is processed?</p>`,
    gist: "Hitung baris setelah satu berkas update, delete, dan upsert.",
    options: ["2", "3", "4", "5"], answer: 1,
    why: `<p>Awalnya 3 baris. Nilai 1 memperbarui C02, nilai 2 menghapus C03, nilai 4 menambah C04 karena belum ada. Hasilnya C01, C02, C04, yaitu 3 baris.</p><ul><li><b>2</b>: melupakan C04.</li><li><b>4</b>: mengira delete diabaikan.</li><li><b>5</b>: mengira update menambah baris dan delete juga diabaikan.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/mirroring/open-mirroring-landing-zone-format">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-08/13">Aplikasi gudang buatan sendiri juga mau tabelnya ikut berubah</a>.`,
  },
  {
    id: "fabric-08-18", kind: "choice", butir: ["2.7"], domain: 2,
    prompt: `<p>You design the data files for the landing zone of an open mirrored database. The files must support updates and deletes.</p><p>Where must the <code>__rowMarker__</code> column be?</p>`,
    gist: "Posisi kolom __rowMarker__.",
    options: ["It must be the first column", "It must be the final column", "It must follow the key columns", "It can be in any position"], answer: 1,
    why: `<p>Halaman format landing zone mewajibkan <code>__rowMarker__</code> sebagai kolom paling terakhir.</p><ul><li><b>Pertama</b>, <b>sesudah kunci</b>, dan <b>bebas</b>: tidak sesuai aturan itu.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/mirroring/open-mirroring-landing-zone-format">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Open mirroring dan landing zone</b>.`,
  },
  {
    id: "fabric-08-19", kind: "choice", butir: ["2.7"], domain: 2,
    prompt: `<p>A mirrored database has a status of Running, but the data in one report is stale.</p><p>What should you check first?</p>`,
    gist: "Status database baik, satu laporan basi.",
    options: ["The status and last completed time of the table in Monitor replication", "The number of shortcuts in the lakehouse that the report team uses", "The retention setting for the mirrored data in the item settings", "The connection that the semantic model uses to read the data"], answer: 0,
    why: `<p>Status database bisa baik walau satu tabel gagal. Cek status tabelnya.</p><ul><li><b>Jumlah shortcut</b> dan <b>retensi</b>: tidak menjelaskan data basi.</li><li><b>Connection semantic model</b>: baru dicek kalau tabelnya ternyata sehat.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/mirroring/monitor">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Memantau mirroring</b>.`,
  },
  {
    id: "fabric-08-20", kind: "choice", butir: ["2.7"], domain: 2,
    prompt: `<p>An operational PostgreSQL database on Azure supports an app. Analysts need data in Fabric that is only seconds or minutes old. You must minimize the load from analytical queries on the database and avoid building pipelines.</p><p>What should you use?</p>`,
    gist: "Database aplikasi, data harus segar, tanpa pipeline.",
    options: ["A shortcut to the database", "Database mirroring", "A Copy job that runs every night", "Metadata mirroring"], answer: 1,
    why: `<p>PostgreSQL di Azure didukung database mirroring: data disalin terus, kueri analis jalan di salinan.</p><ul><li><b>Shortcut</b>: tidak menunjuk ke database operasional.</li><li><b>Copy job malam</b>: tidak cukup segar.</li><li><b>Metadata mirroring</b>: untuk katalog seperti Databricks.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/mirroring/overview">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Memilih shortcut, mirroring, atau Copy</b>.`,
  },
  {
    id: "fabric-08-21", kind: "choice", butir: ["2.4"], domain: 2,
    prompt: `<p>A team knows only T-SQL. The team must build a sales model in which changes to fact and dimension tables are committed together in a single transaction.</p><p>Which data store should you use?</p>`,
    gist: "Tim T-SQL, transaksi banyak tabel.",
    options: ["A lakehouse", "A warehouse", "An eventhouse", "A SQL analytics endpoint of a lakehouse"], answer: 1,
    why: `<p>T-SQL untuk menulis dan transaksi beberapa tabel sama-sama menunjuk ke warehouse.</p><ul><li><b>Lakehouse</b>: tidak ada transaksi beberapa tabel.</li><li><b>Eventhouse</b>: untuk data event.</li><li><b>SQL analytics endpoint</b>: hanya baca.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-lakehouse-warehouse">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/guidelines-warehouse-performance">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Latihan memilih tempat simpan</b>.`,
  },
  {
    id: "fabric-08-22", kind: "choice", butir: ["2.4"], domain: 2,
    prompt: `<p>You are building a new application that writes single orders from many concurrent users. The database must enforce foreign keys and support full ACID transactions. Analysts must query the data in OneLake without a separate copy process.</p><p>Which data store should you use?</p>`,
    gist: "Aplikasi OLTP, foreign key ditegakkan, data terbaca di OneLake.",
    options: ["A warehouse", "A lakehouse", "A SQL database", "A KQL database"], answer: 2,
    why: `<p>OLTP dengan konkurensi tinggi dan foreign key yang ditegakkan adalah SQL database. Datanya otomatis di-mirror ke OneLake.</p><ul><li><b>Warehouse</b>: foreign key hanya catatan, tidak ditegakkan.</li><li><b>Lakehouse</b> dan <b>KQL database</b>: bukan untuk transaksi aplikasi.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-data-store">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/database/sql/overview">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-08/17">Lima permintaan dari TokoKita</a>.`,
  },
  {
    id: "fabric-08-23", kind: "match", butir: ["2.4"], domain: 2,
    prompt: `<p>You need to choose a data store for each workload.</p><p>Which data store should you choose for each workload? Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Cocokkan beban kerja dengan tempat simpan.",
    rows: ["Billions of telemetry events that are analyzed by time and location", "Schemaless product documents with vector search for an AI application", "Raw files and tables that data engineers process by using PySpark"], choices: ["Lakehouse", "Eventhouse", "Cosmos DB in Fabric", "Warehouse"], answer: [1,2,0],
    why: `<ul><li>Telemetri berbasis waktu dan lokasi: <b>Eventhouse</b>.</li><li>Dokumen tanpa schema plus vektor: <b>Cosmos DB in Fabric</b>.</li><li>Berkas mentah dan PySpark: <b>Lakehouse</b>.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-data-store">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-08/17">Lima permintaan dari TokoKita</a>.`,
  },
  {
    id: "fabric-08-24", kind: "yesno", butir: ["2.4"], domain: 2,
    prompt: `<p>You plan how data in Fabric items is exposed in OneLake.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Apa yang otomatis terbaca di OneLake?",
    statements: ["Tables in a warehouse are available in OneLake in an open format without extra configuration.", "Data in a KQL database is always available in OneLake without extra configuration.", "A warehouse can query lakehouse tables by using three-part names without copying the data."], answer: [true,false,true],
    why: `<ul><li>Warehouse: <b>Yes</b>, otomatis.</li><li>KQL database: <b>No</b>, OneLake availability harus diaktifkan.</li><li>Nama tiga bagian: <b>Yes</b>, tanpa menyalin.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-data-store">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-lakehouse-warehouse">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Panduan resmi memilih tempat simpan</b>.`,
  },
  {
    id: "fabric-08-25", kind: "choice", butir: ["2.5"], domain: 2,
    prompt: `<p>An analyst who knows Power Query but does not write code must combine data from several sources and load it into a lakehouse.</p><p>What should the analyst use?</p>`,
    gist: "Analis Power Query, tanpa kode.",
    options: ["A notebook", "A Dataflow Gen2", "A KQL queryset", "A stored procedure"], answer: 1,
    why: `<p>Dataflow Gen2 memakai Power Query tanpa kode.</p><ul><li><b>Notebook</b> dan <b>stored procedure</b>: butuh menulis kode.</li><li><b>KQL queryset</b>: untuk data event di KQL database.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-pipeline-dataflow-spark">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Latihan memilih alat transformasi</b>.`,
  },
  {
    id: "fabric-08-26", kind: "match", butir: ["2.5"], domain: 2,
    prompt: `<p>You need to choose a transformation tool for each scenario.</p><p>Which tool should you choose for each scenario? Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Cocokkan skenario dengan alat.",
    rows: ["Clean text reviews by using Python libraries", "Count events per minute in a KQL database", "Run a stored procedure that updates dimension tables in a warehouse"], choices: ["Notebook", "KQL", "T-SQL", "Dataflow Gen2"], answer: [0,1,2],
    why: `<ul><li>Library Python: <b>notebook</b>.</li><li>Event di KQL database: <b>KQL</b>.</li><li>Stored procedure di warehouse: <b>T-SQL</b>.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-pipeline-dataflow-spark">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-08/20">Enam permintaan, pilih alatnya</a>.`,
  },
  {
    id: "fabric-08-27", kind: "choice", butir: ["2.5"], domain: 2,
    prompt: `<p>You create the following materialized lake view in a lakehouse. The table bronze.orders contains one row with a total_amount of 0.</p><pre class="sql"><code>CREATE MATERIALIZED LAKE VIEW silver.orders
(
  CONSTRAINT valid_amount CHECK (total_amount &gt; 0)
)
AS SELECT * FROM bronze.orders</code></pre><p>What happens when the view is refreshed?</p>`,
    gist: "Tanpa ON MISMATCH, baris yang melanggar diapakan?",
    options: ["The row is dropped and the refresh succeeds", "The refresh fails with an error", "The row is loaded and only a warning is logged", "The value is replaced with NULL"], answer: 1,
    why: `<p>Bawaan <code>ON MISMATCH</code> adalah <code>FAIL</code>, jadi penyegaran berhenti dengan kesalahan.</p><ul><li><b>Dibuang</b>: itu kalau ditulis <code>ON MISMATCH DROP</code>.</li><li><b>Dimuat dengan peringatan</b> dan <b>diganti NULL</b>: bukan perilaku yang ada.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/materialized-lake-views/create-materialized-lake-view">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Materialized lake view</b>.`,
  },
  {
    id: "fabric-08-28", kind: "choice", butir: ["2.5"], domain: 2,
    prompt: `<p>A materialized lake view in a lakehouse calculates a <code>SUM</code> per date over an append-only Delta table. Every scheduled run performs a full refresh.</p><p>You need the view to refresh incrementally.</p><p>Which statement should you run on the source table?</p>`,
    gist: "Incremental butuh apa di tabel sumber?",
    options: [`<pre><code class="sql">ALTER TABLE bronze.orders SET TBLPROPERTIES
  (delta.enableChangeDataFeed = true)</code></pre>`, `<pre><code class="sql">OPTIMIZE bronze.orders
  ZORDER BY (order_date)</code></pre>`, `<pre><code class="sql">REFRESH MATERIALIZED LAKE VIEW
  gold.daily_sales FULL</code></pre>`, `<pre><code class="sql">ALTER TABLE bronze.orders
  ADD CONSTRAINT c1 CHECK (total_amount &gt; 0)</code></pre>`], answer: 0,
    why: `<p>Incremental butuh catatan perubahan baris (CDF) di semua sumber.</p><ul><li><b>OPTIMIZE</b>: merapikan berkas, bukan mencatat perubahan.</li><li><b>REFRESH FULL</b>: malah memaksa bangun ulang.</li><li><b>CHECK</b>: aturan mutu, tidak disyaratkan.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/materialized-lake-views/overview-materialized-lake-view">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/materialized-lake-views/refresh-materialized-lake-view">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-08/19">Total harian dihitung berulang-ulang, padahal datanya sama</a>.`,
  },
  {
    id: "fabric-08-29", kind: "choice", butir: ["2.5"], domain: 2,
    prompt: `<p>A data engineer must copy new rows from 30 database tables into a lakehouse every hour. No transformation is required. The solution must minimize development effort.</p><p>What should you use?</p>`,
    gist: "Cuma memindahkan baris baru, tanpa ubahan.",
    options: ["A notebook", "A Copy job", "A Dataflow Gen2", "A materialized lake view"], answer: 1,
    why: `<p>Copy job dibuat untuk memindahkan, termasuk incremental, lewat wizard.</p><ul><li><b>Notebook</b>: harus menulis kode.</li><li><b>Dataflow Gen2</b>: untuk mengubah data, lebih dari yang dibutuhkan.</li><li><b>Materialized lake view</b>: mengolah data yang sudah ada di lakehouse.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-pipeline-dataflow-spark">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Dataflow Gen2, notebook, T-SQL, KQL, dan alat penyalin</b>.`,
  },
  {
    id: "fabric-08-30", kind: "choice", butir: ["1.3"], domain: 1,
    prompt: `<p>External applications that use ADLS Gen2 APIs must stop reading data from OneLake. Notebooks and warehouses in Fabric must continue to work.</p><p>What should you configure?</p>`,
    gist: "Blokir aplikasi luar, Fabric tetap jalan.",
    options: ["Customer-managed keys for each workspace", "The tenant setting that controls OneLake access by apps external to Fabric", "The shortcut cache setting in each workspace", "A lifecycle policy that moves files to the cold tier"], answer: 1,
    why: `<p>Tenant setting <i>Users can access data stored in OneLake with apps external to Fabric</i> mengatur aplikasi luar tanpa mengganggu aplikasi internal.</p><ul><li><b>Customer-managed keys</b>: soal enkripsi.</li><li><b>Cache shortcut</b>: soal biaya unduh.</li><li><b>Lifecycle policy</b>: soal biaya simpan.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/security/get-started-security">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Tab OneLake di workspace settings dan setelan keamanan</b>.`,
  },
  {
    id: "fabric-08-31", kind: "multi", butir: ["1.3"], domain: 1,
    prompt: `<p>You plan to enable OneLake diagnostics for a workspace named WS1.</p><p>Which two requirements must be met? Each correct answer presents part of the solution. Select two.</p>`,
    gist: "Dua syarat menyalakan diagnostics.",
    options: ["The destination lakehouse is in the same capacity as WS1", "You are an admin of WS1 and a contributor to the lakehouse", "The destination lakehouse is in another tenant", "Soft delete is turned off in WS1", "WS1 uses customer-managed keys"], answer: [0,1],
    why: `<p>Lakehouse tujuan harus di capacity yang sama, dan kamu Admin di workspace yang dicatat serta Contributor di lakehouse tujuan.</p><ul><li><b>Tenant lain</b>: tidak sesuai syarat capacity yang sama.</li><li><b>Soft delete mati</b> dan <b>customer-managed keys</b>: bukan syarat.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/onelake-diagnostics-overview">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>OneLake diagnostics</b>.`,
  },
  {
    id: "fabric-08-32", kind: "choice", butir: ["1.3"], domain: 1,
    prompt: `<p>A lifecycle policy contains a rule that moves files to the cool tier 30 days after modification and another rule that moves files to the cold tier 30 days after modification. Both rules apply to the same file.</p><p>To which tier is the file moved?</p>`,
    gist: "Dua aksi cocok pada satu berkas. Siapa menang?",
    options: ["Hot", "Cool", "Cold", "The file is not moved"], answer: 2,
    why: `<p>Kalau beberapa aksi berlaku, yang termurah dipakai, yaitu Cold.</p><ul><li><b>Cool</b>: lebih mahal daripada Cold.</li><li><b>Hot</b> atau <b>tidak dipindah</b>: tidak ada aturan yang membatalkan.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/onelake-lifecycle-management">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Storage tier dan lifecycle policy</b>.`,
  },
  {
    id: "fabric-08-33", kind: "yesno", butir: ["1.3"], domain: 1,
    prompt: `<p>You review the OneLake settings of a workspace.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Soft delete dan SAS.",
    statements: ["File-level soft delete is turned on by default with a retention of seven days.", "A OneLake SAS can be issued with a lifetime of 24 hours.", "A change to the soft delete retention applies to files that were deleted before the change."], answer: [true,false,false],
    why: `<ul><li>Soft delete 7 hari sebagai bawaan: <b>Yes</b>.</li><li>SAS 24 jam: <b>No</b>, maksimal 1 jam.</li><li>Berlaku ke berkas lama: <b>No</b>, hanya yang dihapus sesudahnya.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/configure-soft-delete">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/onelake/onelake-shared-access-signature-overview">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Soft delete dan OneLake SAS</b>.`,
  },
  {
    id: "fabric-08-34", kind: "choice", butir: ["1.3"], domain: 1,
    prompt: `<p>You need to turn on caching for the shortcuts in a workspace to reduce egress costs.</p><p>Where should you configure it?</p>`,
    gist: "Tombol cache shortcut ada di mana?",
    options: ["In the settings of each shortcut", "On the OneLake tab of the workspace settings", "On the capacity settings page in the admin portal", "In the properties of each lakehouse"], answer: 1,
    why: `<p>Shortcut caching diatur di Workspace settings, tab OneLake, berlaku untuk workspace itu.</p><ul><li><b>Tiap shortcut</b> dan <b>tiap lakehouse</b>: tidak diatur di sana.</li><li><b>Capacity settings</b>: bukan tempatnya.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Shortcut caching</b>.`,
  },
];
