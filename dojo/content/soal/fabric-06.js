// Soal bab fabric-06, gaya ujian DP-700. Soalnya buatan sendiri, bukan soal ujian asli. Id dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
  {
    id: "fabric-06-01", kind: "yesno", butir: ["2.8"], domain: 2,
    prompt: `<p>A pipeline named Pipeline1 contains three activities: a Copy data activity, an activity that runs a notebook, and a Dataflow activity. The activities run in that order. Each connection between them uses the On success path.</p>
<p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Tiga kotak disambung dengan On success. Apa yang terjadi kalau kotak pertama gagal, atau sengaja dimatikan?",
    statements: ["If the Copy data activity fails, the notebook does not start.", "Pipeline1 itself transforms the rows before it passes them to the Dataflow activity.", "If you deactivate the Copy data activity and mark it as Succeeded, the notebook still runs."], answer: [true,false,true],
    why: `<p>Petunjuknya: “uses the On success path”. Kotak berikutnya hanya melihat satu hal, yaitu apakah kotak sebelumnya berhasil.</p>
<ul>
<li><b>Penyalinan gagal, notebook tidak mulai: Ya.</b> Syarat On success tidak terpenuhi, jadi dua kotak sesudahnya tidak disentuh.</li>
<li><b>Pipeline sendiri yang mengubah baris: Tidak.</b> Pipeline hanya mengatur urutan. Yang mengubah data adalah notebook dan dataflow yang dipanggilnya.</li>
<li><b>Dimatikan dan dianggap Succeeded, notebook tetap jalan: Ya.</b> Kotak yang dimatikan diberi status pilihanmu. Karena statusnya Succeeded, syarat kotak berikutnya terpenuhi.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/activity-overview">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-factory/pipeline-overview">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Pipeline, activity, dan run</b>.`,
  },
  {
    id: "fabric-06-02", kind: "choice", butir: ["2.8"], domain: 2,
    prompt: `<p>Pipeline1 contains a Copy data activity that reads from an external storage account. About twice a month, the activity fails after a few seconds because the network connection drops. When you run the pipeline again, the activity always succeeds.</p>
<p>You need the activity to recover from these failures without manual work. What should you configure on the General tab?</p>`,
    gist: "Gagalnya cuma karena jaringan putus sebentar, dan selalu berhasil kalau diulang. Setelan mana yang mengulangnya sendiri?",
    options: ["A longer Timeout, so that the activity has more time to finish", "Enable retries, with a short interval between the attempts", "Secure input and Secure output, so that the connection is protected", "The Deactivated state, so that the pipeline skips the activity"], answer: 1,
    why: `<p>Petunjuknya: “when you run the pipeline again, the activity always succeeds”. Artinya penyebabnya hilang sendiri, dan yang dibutuhkan cuma percobaan ulang.</p>
<p><b>Jawabannya: Enable retries.</b> Activity yang gagal dicoba lagi secara otomatis setelah jeda. Bawaannya satu kali, dengan jeda 30 detik.</p>
<ul>
<li><b>Timeout yang lebih panjang</b>: mengurus activity yang terlalu lama berjalan. Di sini activity gagal dalam hitungan detik.</li>
<li><b>Secure input dan Secure output</b>: menyembunyikan isi masukan dan keluaran dari catatan. Tidak ada hubungannya dengan jaringan.</li>
<li><b>Deactivated</b>: activity-nya tidak dijalankan sama sekali, jadi datanya juga tidak masuk.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/activity-overview">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Membuat, Validate, Save, Run, template, ekspor dan impor</b>.`,
  },
  {
    id: "fabric-06-03", kind: "choice", butir: ["2.8"], domain: 2,
    prompt: `<p>You export Pipeline1 from a workspace named WS-Dev. The result is a .zip file. You import the file into an empty pipeline in a workspace named WS-Test.</p>
<p>Which action must you complete to finish the import?</p>`,
    gist: "Pipeline dipindahkan lewat berkas .zip. Apa yang tidak ikut terbawa, jadi harus kamu pilih lagi?",
    options: ["Install an on-premises data gateway for the new workspace.", "Deactivate the activities and mark them as Succeeded.", "Delete Pipeline1 from the workspace that you exported it from.", "Select the connections that the imported pipeline uses."], answer: 3,
    why: `<p>Petunjuknya: “finish the import”. Berkas .zip membawa susunan pipeline, bukan cara masuk ke sumber datanya.</p>
<p><b>Jawabannya: pilih connection yang dipakai.</b> Setelah berkasnya dibuka, Fabric menampilkan contoh pipeline-nya dan meminta connection dipilih. Barulah kamu klik Use this template.</p>
<ul>
<li><b>Memasang gateway</b>: hanya perlu kalau sumbernya ada di jaringan kantor. Soalnya tidak menyebut itu.</li>
<li><b>Mematikan semua activity</b>: tidak diminta. Setelan itu dipakai kalau kamu mau melewati sebuah kotak untuk sementara.</li>
<li><b>Menghapus Pipeline1 yang lama</b>: tidak perlu. Ekspor hanya membuat salinan, jadi keduanya boleh ada bersamaan.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/templates">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-06/2">Tombol Run ditekan. Lalu lihat hasilnya di mana?</a>.`,
  },
  {
    id: "fabric-06-04", kind: "choice", butir: ["2.8"], domain: 2,
    prompt: `<p>User1 has the Contributor role in a workspace. User1 must build a pipeline that uses a connection named conn_sales, which you own. User1 can't find conn_sales in the list of connections.</p>
<p>User1 must be able to use the connection, but must not be able to share it with other people. What should you do?</p>`,
    gist: "Peran di workspace sudah cukup untuk membuat pipeline, tapi connection-nya tidak kelihatan. Izin apa yang kurang?",
    options: ["Change the workspace role of User1 from Contributor to Member.", "Assign the User with resharing role for conn_sales to User1.", "Assign the User role for conn_sales to User1.", "Assign the Owner role for conn_sales to User1."], answer: 2,
    why: `<p>Petunjuknya: “can't find conn_sales” dan “must not be able to share it”. Yang pertama menunjukkan izinnya ada di connection, yang kedua menentukan perannya.</p>
<p><b>Jawabannya: beri peran User pada conn_sales.</b> Setiap connection punya daftar pemakai sendiri, terpisah dari peran workspace. Peran User boleh memakai, tapi tidak boleh membagikan.</p>
<ul>
<li><b>Menaikkan peran workspace menjadi Member</b>: peran workspace tidak membuka connection milik orang lain.</li>
<li><b>User with resharing</b>: bisa memakai, tapi juga bisa membagikan. Itu yang dilarang.</li>
<li><b>Owner</b>: haknya jauh lebih besar dari yang dibutuhkan, termasuk mengatur siapa saja yang boleh memakainya.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/data-source-management">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Connection: alamat dan cara masuk ke sumber data</b>.`,
  },
  {
    id: "fabric-06-05", kind: "match", butir: ["2.8"], domain: 2,
    prompt: `<p>You configure a Copy data activity in a pipeline.</p>
<p>On which tab do you configure each of the following requirements? Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Empat kebutuhan, lima tab. Di tab mana masing-masing diatur?",
    rows: ["Load the source column named courier into a column named courier_name in a new table.", "Skip the rows that have incompatible values, and continue the copy.", "Run the activity again automatically if it fails.", "Replace the existing rows of the lakehouse table."], choices: ["Destination", "General", "Mapping", "Settings", "Source"], answer: [2,3,1,0],
    why: `<p>Petunjuknya ada di kata kerjanya. Tanyakan: ini soal kolom, soal cara menyalin, soal activity-nya, atau soal tujuannya?</p>
<ul>
<li><b>Nama kolom di tabel baru: Mapping.</b> Di sinilah kolom sumber dipasangkan dengan kolom tujuan.</li>
<li><b>Melewati baris yang tidak cocok: Settings.</b> Setelan itu bernama Fault tolerance.</li>
<li><b>Dicoba lagi kalau gagal: General.</b> Setelan itu bernama Enable retries, dan ada juga di banyak activity lain.</li>
<li><b>Mengganti isi lama tabel: Destination.</b> Pilihannya ada di Table action.</li>
</ul>
<p>Tab <b>Source</b> tidak terpakai di sini. Isinya soal data mana yang diambil, bukan soal apa yang terjadi sesudahnya.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/copy-data-activity">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-factory/connector-lakehouse-copy-activity">halaman 2</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-factory/activity-overview">halaman 3</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Copy data activity dan Copy data assistant</b>.`,
  },
  {
    id: "fabric-06-06", kind: "match", butir: ["2.8"], domain: 2,
    prompt: `<p>You need to use pipelines to copy data from three sources to a lakehouse. Your team wants to maintain as few servers as possible.</p>
<p>What should you use to connect to each source? Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Tiga sumber dengan keadaan jaringan yang berbeda. Mana yang butuh penghubung, dan jenis yang mana?",
    rows: ["A SQL Server database in an office. The firewall blocks inbound connections, and the office isn't connected to Azure.", "An Azure SQL database that can be reached only from an Azure virtual network.", "An Azure Storage account that accepts connections from all networks."], choices: ["No gateway", "On-premises data gateway (personal mode)", "On-premises data gateway (standard mode)", "Virtual network data gateway"], answer: [2,3,0],
    why: `<p>Petunjuknya: baca dari jaringan mana sumber itu bisa dijangkau, lalu lihat siapa yang mau merawat servernya.</p>
<ul>
<li><b>SQL Server di kantor: on-premises data gateway, mode standard.</b> Gateway dipasang di dalam kantor dan menghubungi keluar, jadi firewall tidak perlu membuka pintu masuk.</li>
<li><b>Azure SQL yang tertutup: virtual network data gateway.</b> Microsoft menjalankannya di dalam virtual network itu. Tidak ada komputer yang harus kamu rawat.</li>
<li><b>Azure Storage yang terbuka untuk semua jaringan: tanpa gateway.</b> Fabric bisa menjangkaunya langsung lewat connection biasa.</li>
</ul>
<p><b>Personal mode</b> hanya untuk satu orang dan hanya untuk Power BI, jadi tidak bisa dipakai pipeline.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/data-integration/gateway/service-gateway-onprem">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/data-integration/vnet/overview">halaman 2</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-factory/how-to-access-on-premises-data">halaman 3</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>On-premises data gateway dan virtual network data gateway</b>.`,
  },
  {
    id: "fabric-06-07", kind: "choice", butir: ["2.8"], domain: 2,
    prompt: `<p>A SQL Server database named DB1 runs in the warehouse office. A SQL Server database named DB2 runs in the head office. Each office has its own on-premises data gateway, and the two networks aren't connected.</p>
<p>You need to copy a table from DB1 to DB2 by using a pipeline. What should you do?</p>`,
    gist: "Dua kantor, dua gateway. Bagaimana satu tabel bisa pindah dari kantor yang satu ke yang lain?",
    options: ["Use one Copy data activity that uses the warehouse gateway for the source and the head office gateway for the destination.", "Use one Copy data activity, turn on Enable staging, and select Workspace as the location of the staged data.", "Use two Copy data activities that both copy the table from DB1 to DB2, and select a different gateway in each activity.", "Use two Copy data activities. Copy the table from DB1 to a lakehouse, and then from the lakehouse to DB2."], answer: 3,
    why: `<p>Petunjuknya: “each office has its own on-premises data gateway”. Satu Copy data activity hanya boleh memakai satu on-premises data gateway.</p>
<p><b>Jawabannya: dua Copy data activity dengan singgah di lakehouse.</b> Activity pertama memakai gateway gudang, activity kedua memakai gateway kantor pusat. Lakehouse ada di cloud, jadi bisa dijangkau keduanya.</p>
<ul>
<li><b>Satu activity dengan dua gateway</b>: tidak bisa. Sumber dan tujuan yang sama-sama di kantor harus memakai gateway yang sama.</li>
<li><b>Satu activity dengan staging</b>: tetap satu activity, jadi batas satu gateway masih berlaku.</li>
<li><b>Dua activity yang sama-sama dari DB1 ke DB2</b>: masing-masing masih harus menjangkau dua kantor, padahal gateway-nya hanya sampai di satu kantor.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/copy-data-activity">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-06/5">Database gudang ada di kantor, dan Fabric tidak bisa melihatnya</a>.`,
  },
  {
    id: "fabric-06-08", kind: "choice", butir: ["2.8"], domain: 2,
    prompt: `<p>The dbo.stock table in an Azure SQL database has 40 columns and 10 million rows. The active column has the value 1 in about 200,000 of the rows.</p>
<p>A Copy data activity must load only the product_code and quantity columns of the active rows into a lakehouse. You need to minimize the amount of data that leaves the database.</p>
<p>Which query should you enter on the Source tab?</p>`,
    gist: "Butuh dua kolom dan hanya barang yang aktif. Kueri mana yang membawa data paling sedikit, tapi tetap benar?",
    options: [`<code>SELECT TOP 200000 product_code, quantity FROM dbo.stock</code>`, `<code>SELECT product_code, quantity, active FROM dbo.stock</code>`, `<code>SELECT product_code, quantity FROM dbo.stock WHERE active = 1</code>`, `<code>SELECT * FROM dbo.stock WHERE active = 1</code>`], answer: 2,
    why: `<p>Petunjuknya: “only the product_code and quantity columns of the active rows” dan “minimize the amount of data”. Barisnya disaring, kolomnya juga dipilih.</p>
<p><b>Jawabannya: SELECT dua kolom dengan WHERE active = 1.</b> Database yang menyaring, jadi hanya sekitar 200.000 baris dengan dua kolom yang keluar.</p>
<ul>
<li><b>TOP 200000</b>: jumlah barisnya mirip, tapi isinya baris mana saja. Barang yang tidak aktif bisa ikut terbawa.</li>
<li><b>Tiga kolom tanpa WHERE</b>: 10 juta baris tetap keluar dari database, dan masih harus disaring di tempat lain.</li>
<li><b>SELECT * dengan WHERE</b>: barisnya benar, tapi 38 kolom yang tidak dibutuhkan ikut dibawa.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/connector-azure-sql-database-copy-activity">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-factory/copy-data-activity">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Tab Source (Table, Query, Stored procedure) dan tab Mapping</b>.`,
  },
  {
    id: "fabric-06-09", kind: "yesno", butir: ["2.8"], domain: 2,
    prompt: `<p>A Copy data activity loads data into an existing lakehouse table named stock. The table has a column named qty that stores whole numbers. In the source, the quantity is stored as text, for example "40".</p>
<p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Tabel tujuannya sudah ada. Apa yang boleh dan tidak boleh diubah dari tab Mapping?",
    statements: ["On the Mapping tab, you can rename the qty column of the stock table.", "The text values of the quantity can be converted to whole numbers during the copy.", "A date column in the source can be converted to a whole number during the copy."], answer: [false,true,false],
    why: `<p>Petunjuknya: “an existing lakehouse table”. Untuk tabel yang sudah ada, Mapping hanya memasangkan kolom.</p>
<ul>
<li><b>Mengganti nama kolom qty: Tidak.</b> Nama kolom tujuan bebas ditentukan hanya kalau tabelnya baru dibuat.</li>
<li><b>Teks menjadi bilangan bulat: Ya.</b> Perubahan tipe ini didukung untuk data berbentuk tabel. Teks seperti “dua puluh” akan bermasalah, tapi “40” tidak.</li>
<li><b>Tanggal menjadi bilangan bulat: Tidak.</b> Tanggal hanya bisa disalin sebagai tanggal atau teks.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/copy-data-activity">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-06/6">Gudang menamai kolomnya kd_brg, dan jumlahnya disimpan sebagai teks</a>.`,
  },
  {
    id: "fabric-06-10", kind: "choice", butir: ["2.8"], domain: 2,
    prompt: `<p>A folder in the Files section of a lakehouse receives one file named shipments_YYYYMMDD.csv every day. Another process often changes a file named notes.txt in the same folder. The folder keeps the files of the last three years.</p>
<p>Every night, a Copy data activity must load only the shipments file that was added in the last 24 hours. What should you configure on the Source tab?</p>`,
    gist: "Folder berisi ribuan berkas dan satu berkas pengganggu yang sering berubah. Setelan mana yang mengambil satu berkas kiriman terbaru saja?",
    options: ["A wildcard file path of shipments_*.csv, together with Filter by last modified", "A wildcard file path of shipments_*.csv, together with the Recursively option", "A list of files that contains all the paths, together with Filter by last modified", "A file path that points to the folder, together with Filter by last modified"], answer: 0,
    why: `<p>Petunjuknya ada dua: “only the shipments file” menyaring menurut nama, dan “in the last 24 hours” menyaring menurut waktu. Dua-duanya dibutuhkan.</p>
<p><b>Jawabannya: wildcard shipments_*.csv ditambah Filter by last modified.</b> Pola nama membuang notes.txt, dan filter waktu membuang berkas lama.</p>
<ul>
<li><b>Wildcard ditambah Recursively</b>: namanya sudah tepat, tapi berkas dari tiga tahun terakhir ikut semua. Recursively hanya mengatur subfolder.</li>
<li><b>List of files ditambah filter waktu</b>: Filter by last modified tidak berlaku untuk List of files.</li>
<li><b>Seluruh folder ditambah filter waktu</b>: notes.txt juga baru diubah, jadi ikut terbawa.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/connector-lakehouse-copy-activity">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Sumber berkas: wildcard, Filter by last modified, partition discovery, Additional columns</b>.`,
  },
  {
    id: "fabric-06-11", kind: "choice", butir: ["2.8"], domain: 2,
    prompt: `<p>The Files section of a lakehouse contains the following Parquet files. The files don't contain a column named order_date.</p>
<pre class="file"><code>Files/orders/order_date=2026-11-03/part-0001.parquet
Files/orders/order_date=2026-11-04/part-0001.parquet</code></pre>
<p>You copy the files to a table by using a Copy data activity. The table must have a column named order_date that contains 2026-11-03 or 2026-11-04 for each row.</p>
<p>What should you configure on the Source tab?</p>`,
    gist: "Tanggalnya cuma tertulis di nama folder. Bagaimana supaya menjadi kolom di tabel?",
    options: ["Filter by last modified, with 2026-11-03 as the start time", "Enable partition discovery, with Files/orders as the partition root path", "Additional columns, with the path of the source file as the value", "Wildcard file path, with order_date=* as the name of the folder"], answer: 1,
    why: `<p>Petunjuknya: “the files don't contain a column named order_date”, sedangkan nama foldernya memuat <code>order_date=</code>.</p>
<p><b>Jawabannya: Enable partition discovery dengan root path Files/orders.</b> Fabric membaca bagian <code>order_date=2026-11-03</code> dari nama folder dan menjadikannya kolom. Root path memberi tahu di mana pembagian itu dimulai.</p>
<ul>
<li><b>Filter by last modified</b>: memilih berkas menurut waktu ubahnya. Tidak ada kolom yang ditambahkan.</li>
<li><b>Additional columns berisi path</b>: hampir benar. Kolomnya memang bertambah, tapi isinya path lengkap, bukan tanggalnya.</li>
<li><b>Wildcard file path</b>: membantu memilih folder. Kolom order_date tetap tidak ada di hasil.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/connector-lakehouse-copy-activity">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-06/7">Ada seribu berkas di folder, yang dibutuhkan cuma yang tadi malam</a>.`,
  },
  {
    id: "fabric-06-12", kind: "choice", butir: ["2.8"], domain: 2,
    prompt: `<p>At 02:00 today, a job wrote wrong values to a Delta table named prices in a lakehouse. You need to copy the rows that the table contained at 01:00 today to a new table named prices_check. You must not change the prices table.</p>
<p>What should you configure on the Source tab of a Copy data activity?</p>`,
    gist: "Tabelnya salah sejak pukul 02.00. Kamu butuh isi pukul 01.00, tanpa menyentuh tabel aslinya.",
    options: ["Select the files of the prices table, and set Filter by last modified to end at 01:00 today.", "Select the prices table, and add a column that contains the time 01:00 today.", "Select the prices table, and set Timestamp to 01:00 today.", "Select the prices table, and set the query timeout to 01:00."], answer: 2,
    why: `<p>Petunjuknya: “the rows that the table contained at 01:00 today”. Kamu diminta membaca isi tabel di masa lalu, dan tabel Delta menyimpannya.</p>
<p><b>Jawabannya: pilih tabel prices dan isi Timestamp dengan pukul 01.00.</b> Yang dibaca adalah isi tabel pada saat itu. Tabel aslinya tidak berubah.</p>
<ul>
<li><b>Memilih berkas dengan Filter by last modified</b>: folder tabel Delta juga berisi berkas yang sudah tidak dipakai. Menyalin berkasnya langsung tidak sama dengan membaca isi tabel pada satu waktu.</li>
<li><b>Menambah kolom berisi jam</b>: hanya memberi label. Barisnya tetap yang sekarang, termasuk nilai yang salah.</li>
<li><b>Query timeout</b>: mengatur berapa lama pembacaan boleh berjalan, bukan isi jam berapa yang dibaca.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/connector-lakehouse-copy-activity">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-06/7">Ada seribu berkas di folder, yang dibutuhkan cuma yang tadi malam</a>.`,
  },
  {
    id: "fabric-06-13", kind: "choice", butir: ["2.1"], domain: 2,
    prompt: `<p>Every night, a Copy data activity loads only the new and changed customers from an Azure SQL database into a lakehouse table named customers. Each customer has a unique customer_id.</p>
<p>After each run, the table must contain exactly one row for each customer, including the customers that didn't change. How should you configure the Destination tab?</p>`,
    gist: "Yang datang cuma pelanggan baru dan berubah. Tabelnya harus tetap lengkap, satu baris per pelanggan.",
    options: ["Set Table action to Append, and keep the default values of the other settings.", "Set Table action to Upsert, and select customer_id in Key columns.", "Set Table action to Overwrite, and keep the default values of the other settings.", "Set Table action to Append, and select customer_id as the partition column."], answer: 1,
    why: `<p>Petunjuknya: “only the new and changed customers” dan “exactly one row for each customer”. Baris yang datang harus dicocokkan dulu dengan yang sudah ada.</p>
<p><b>Jawabannya: Upsert dengan customer_id di Key columns.</b> Pelanggan yang sudah ada diperbarui, yang belum ada ditambahkan, dan yang tidak datang malam ini dibiarkan.</p>
<ul>
<li><b>Append</b>: pelanggan yang berubah masuk sebagai baris kedua, jadi ada dua versi orang yang sama.</li>
<li><b>Overwrite</b>: seluruh isi lama diganti. Yang tersisa hanya pelanggan yang datang malam ini.</li>
<li><b>Append dengan partisi customer_id</b>: partisi hanya mengatur letak berkas. Duplikatnya tetap ada.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/connector-lakehouse-copy-activity">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Tab Destination ke tabel lakehouse: Append, Overwrite, Upsert</b>.`,
  },
  {
    id: "fabric-06-14", kind: "yesno", butir: ["2.1"], domain: 2,
    prompt: `<p>A lakehouse table named Table1 has five columns and 100 rows. A Copy data activity reads 10 rows from a source. The order_id value is unique in Table1 and in the source. Four of the 10 order_id values already exist in Table1.</p>
<p>Each statement describes one run that starts from this state.</p>
<p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Tabel 100 baris menerima 10 baris, dan 4 di antaranya sudah ada. Hitung hasilnya untuk tiap Table action.",
    statements: ["If Table action is Append, Table1 has 110 rows after the run.", "If Table action is Upsert and Key columns contains order_id, Table1 has 106 rows after the run.", "If Table action is Overwrite and the source returns only four of the five columns, Table1 still has five columns after the run."], answer: [true,true,false],
    why: `<p>Petunjuknya: “four of the 10 order_id values already exist”. Angka itu hanya berpengaruh kalau barisnya dicocokkan.</p>
<ul>
<li><b>Append menjadi 110: Ya.</b> 100 + 10. Append tidak memeriksa apakah order_id sudah ada.</li>
<li><b>Upsert menjadi 106: Ya.</b> Empat baris hanya diperbarui, enam baris ditambahkan. 100 + 6 = 106.</li>
<li><b>Overwrite tetap lima kolom: Tidak.</b> Di Copy data activity, Overwrite mengganti isi sekaligus susunan kolomnya. Tabelnya menjadi empat kolom.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/connector-lakehouse-copy-activity">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-06/8">Lima pesanan disalin dua kali. Jadi berapa baris?</a>.`,
  },
  {
    id: "fabric-06-15", kind: "choice", butir: ["2.8"], domain: 2,
    prompt: `<p>You configure the destination of a Copy data activity as follows.</p>
<pre class="file"><code>Table action     : Upsert
Key columns      : order_id
Enable partition : selected
Partition column : order_id</code></pre>
<p>The destination is a new lakehouse table. The table must contain one row for each order, and it must be partitioned for reports that always filter by order_date. The configuration isn't valid.</p>
<p>What should you change?</p>`,
    gist: "Kunci Upsert dan kolom partisinya sama. Mana yang harus diganti supaya dua syarat di soal terpenuhi?",
    options: ["Change the partition column to order_date.", "Change Key columns to order_date.", "Change Table action to Append.", "Clear the Enable partition option."], answer: 0,
    why: `<p>Petunjuknya: kolom partisi dan Key columns sama-sama <code>order_id</code>. Kombinasi itu tidak diizinkan.</p>
<p><b>Jawabannya: ganti kolom partisinya menjadi order_date.</b> Kuncinya tetap order_id, jadi satu pesanan satu baris. Partisinya sekarang cocok dengan saringan laporan.</p>
<ul>
<li><b>Mengganti Key columns menjadi order_date</b>: satu tanggal punya banyak pesanan, jadi order_date bukan kunci yang unik. Partisinya pun masih order_id.</li>
<li><b>Mengganti menjadi Append</b>: pesanan yang berubah akan tercatat dua kali.</li>
<li><b>Mematikan partisi</b>: setelannya menjadi sah, tapi tabelnya tidak lagi terbagi menurut tanggal.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/connector-lakehouse-copy-activity">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Copy behavior untuk Files, dan partisi di tabel tujuan</b>.`,
  },
  {
    id: "fabric-06-16", kind: "choice", butir: ["2.1"], domain: 2,
    prompt: `<p>Each run of a pipeline loads all the sales of one month into a warehouse table named dbo.sales. The sale_date column uses the date data type. Write behavior is set to Insert.</p>
<p>You need to run the pipeline again for November 2026. The run must not create duplicate rows, and the rows of the other months must not change.</p>
<p>Which pre-copy script should you use?</p>`,
    gist: "Data November mau dimuat ulang. Skrip mana yang membersihkan November saja, tidak kurang dan tidak lebih?",
    options: [`<code>TRUNCATE TABLE dbo.sales;</code>`, `<code>DELETE FROM dbo.sales WHERE sale_date &gt;= '2026-11-01' AND sale_date &lt; '2026-11-30';</code>`, `<code>DELETE FROM dbo.sales WHERE sale_date &gt; '2026-11-01' AND sale_date &lt; '2026-12-01';</code>`, `<code>DELETE FROM dbo.sales WHERE sale_date &gt;= '2026-11-01' AND sale_date &lt; '2026-12-01';</code>`], answer: 3,
    why: `<p>Petunjuknya: “all the sales of one month”. Yang dihapus harus persis sama dengan yang akan ditulis ulang, yaitu 1 sampai 30 November.</p>
<p><b>Jawabannya: DELETE dari 1 November sampai sebelum 1 Desember.</b> Tanda <code>&gt;=</code> mengikutkan tanggal 1, dan <code>&lt; '2026-12-01'</code> mengikutkan tanggal 30.</p>
<ul>
<li><b>TRUNCATE TABLE</b>: seluruh tabel dikosongkan. Bulan lain ikut hilang.</li>
<li><b>Sampai sebelum 30 November</b>: penjualan tanggal 30 tidak dihapus, lalu ditulis lagi. Tanggal itu menjadi dobel.</li>
<li><b>Lebih besar dari 1 November</b>: penjualan tanggal 1 tidak dihapus. Kali ini tanggal 1 yang dobel.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/connector-data-warehouse-copy-activity">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Tujuan Warehouse dan Azure SQL: Write behavior, Table option, dan pre-copy script</b>.`,
  },
  {
    id: "fabric-06-17", kind: "multi", butir: ["2.8"], domain: 2,
    prompt: `<p>A Copy data activity loads a CSV file into a lakehouse table. Some rows contain text in a column that uses a date data type in the table. Because of these rows, the activity fails.</p>
<p>You need to load the valid rows and to keep a record of the rows that weren't loaded. Which two settings should you turn on? Each correct answer presents part of the solution. Select two.</p>`,
    gist: "Baris yang sehat harus tetap masuk, dan baris yang ditolak harus ada catatannya. Dua setelan mana?",
    options: ["Data consistency verification", "Enable logging", "Enable staging", "Fault tolerance", "Preserve"], answer: [1,3],
    why: `<p>Petunjuknya: “load the valid rows” dan “keep a record of the rows that weren't loaded”. Dua kebutuhan, dua setelan.</p>
<p><b>Jawabannya: Fault tolerance dan Enable logging.</b> Yang pertama melewati baris yang tidak cocok supaya penyalinan jalan terus. Yang kedua mencatat baris yang dilewati.</p>
<ul>
<li><b>Data consistency verification</b>: mencocokkan jumlah baris setelah selesai. Ia tidak melewati baris dan tidak menuliskan baris mana yang bermasalah.</li>
<li><b>Enable staging</b>: menyinggahkan data dulu. Baris yang rusak tetap rusak.</li>
<li><b>Preserve</b>: membawa keterangan dan izin berkas. Tidak berhubungan dengan isi baris.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/copy-data-activity">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Tab Settings: fault tolerance, logging, verifikasi, dan kecepatan</b>.`,
  },
  {
    id: "fabric-06-18", kind: "yesno", butir: ["2.8"], domain: 2,
    prompt: `<p>You use Copy data activities to load data into a Fabric warehouse named WH1.</p>
<p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Sumber mana yang boleh langsung masuk warehouse, dan mana yang harus singgah dulu?",
    statements: ["Parquet files in Azure Data Lake Storage Gen2 can be copied to WH1 without staging.", "JSON files in Azure Data Lake Storage Gen2 can be copied to WH1 without staging.", "A table in an on-premises SQL Server database can be copied to WH1 if staging is turned on."], answer: [true,false,true],
    why: `<p>Petunjuknya: “a Fabric warehouse” sebagai tujuan. Di balik layar yang bekerja perintah COPY, dan perintah itu hanya membaca CSV atau Parquet dari penyimpanan Azure.</p>
<ul>
<li><b>Parquet di ADLS Gen2 tanpa staging: Ya.</b> Format dan tempatnya sama-sama didukung.</li>
<li><b>JSON di ADLS Gen2 tanpa staging: Tidak.</b> Tempatnya benar, formatnya tidak. Datanya harus singgah dulu supaya ditulis ulang dalam format yang bisa dibaca.</li>
<li><b>SQL Server di kantor dengan staging: Ya.</b> Datanya ditulis dulu sebagai berkas sementara di Azure, baru dimuat ke warehouse.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/connector-data-warehouse-copy-activity">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-06/12">Kenapa data gudang harus singgah dulu sebelum masuk Warehouse?</a>.`,
  },
  {
    id: "fabric-06-19", kind: "choice", butir: ["2.8"], domain: 2,
    prompt: `<p>A Copy data activity copies a table from an on-premises SQL Server database to a warehouse. Enable staging is turned on, and Workspace is selected as the staging location.</p>
<p>The table has grown, and the copy now needs about two hours. Every run stops after 60 minutes. You need the copy to finish. What should you do?</p>`,
    gist: "Selalu berhenti tepat di menit ke-60, padahal butuh dua jam. Batas milik siapa itu?",
    options: ["Increase the Timeout value on the General tab to three hours.", "Turn off Enable staging, so that the rows go directly to the warehouse.", "Select External as the staging location, and use your own Azure storage account.", "Turn on Enable compression, and keep Workspace as the staging location."], answer: 2,
    why: `<p>Petunjuknya: “Workspace is selected” dan “stops after 60 minutes”. Tempat singgah Workspace memang berhenti setelah 60 menit.</p>
<p><b>Jawabannya: ganti ke External dengan penyimpanan Azure sendiri.</b> Untuk penyalinan yang lama, halaman resminya menyarankan penyimpanan luar.</p>
<ul>
<li><b>Menaikkan Timeout</b>: bawaannya sudah 12 jam, jadi bukan itu yang menghentikan penyalinan di menit ke-60.</li>
<li><b>Mematikan staging</b>: sumbernya database di kantor. Warehouse tidak bisa menerimanya secara langsung.</li>
<li><b>Enable compression sambil tetap memakai Workspace</b>: setelan itu milik pilihan External. Batas 60 menit di Workspace juga tidak berubah.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/copy-data-activity">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-factory/activity-overview">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Enable staging di Copy data activity: Workspace dan External</b>.`,
  },
  {
    id: "fabric-06-20", kind: "match", butir: ["2.1"], domain: 2,
    prompt: `<p>A pipeline loads new and changed orders. The last successful run loaded all the rows up to and including the updated_at value 2026-11-03 21:40. The highest updated_at value in the source is now 2026-11-04 11:05.</p>
<p>The next run must load each new or changed row once, including the row that has the value 2026-11-04 11:05. Rows that were already loaded must not be loaded again.</p>
<p>How should you complete the query? To answer, select the appropriate option for each placeholder. Each choice may be used once, more than once, or not at all.</p>
<pre class="sql"><code>SELECT order_id, status, updated_at
FROM dbo.orders
WHERE updated_at [1] '2026-11-03 21:40'
  AND updated_at [2] '2026-11-04 11:05';</code></pre>`,
    gist: "Batas bawah sudah diambil kemarin, batas atas harus ikut malam ini. Tanda perbandingan mana di masing-masing tempat?",
    rows: ["[1]", "[2]"], choices: ["=", "&lt;", "&lt;=", "&gt;", "&gt;="], answer: [3,2],
    why: `<p>Petunjuknya: “up to and including” untuk batas lama, dan “including the row that has the value” untuk batas baru.</p>
<ul>
<li><b>[1] lebih besar dari (<code>&gt;</code>)</b>: baris 21:40 sudah diambil kemarin. Dengan <code>&gt;=</code>, baris itu terambil dua kali.</li>
<li><b>[2] lebih kecil atau sama dengan (<code>&lt;=</code>)</b>: baris 11:05 harus ikut malam ini. Dengan <code>&lt;</code>, baris itu tertinggal, dan besok sudah dianggap lewat.</li>
</ul>
<p>Tanda <code>=</code> hanya mengambil baris yang nilainya persis sama dengan batasnya. Semua pesanan di antaranya terlewat.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/tutorial-incremental-copy-data-warehouse-lakehouse">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Watermark: menandai sampai mana data sudah diambil</b>.`,
  },
  {
    id: "fabric-06-21", kind: "order", butir: ["2.1"], domain: 2,
    prompt: `<p>You build a pipeline that loads only the new and changed rows of a table into a lakehouse. The highest updated_at value of each load is stored in a table named watermark.</p>
<p>If a run fails, the next run must load the same rows again. Which three actions should you perform in sequence?</p>`,
    gist: "Susun tiga langkah pola watermark, supaya run yang gagal tidak membuat baris hilang.",
    options: ["Store the new highest value in the watermark table.", "Delete all the rows from the destination table.", "Copy the rows that have an updated_at value between the old and the new highest value.", "Store the current time in the watermark table.", "Read the old value from the watermark table and the new highest value from the source."], answer: [4,2,0],
    why: `<p>Petunjuknya: “if a run fails, the next run must load the same rows again”. Catatan batas hanya boleh maju setelah penyalinan berhasil.</p>
<p><b>Urutannya: baca kedua batas, salin baris di antaranya, lalu simpan batas baru.</b> Kalau penyalinan gagal, langkah terakhir tidak jalan. Batas lama tetap tercatat, dan besok rentang yang sama diambil lagi.</p>
<ul>
<li><b>Mengosongkan tabel tujuan</b>: yang disalin hanya perubahan. Kalau tabelnya dikosongkan, semua baris lama hilang.</li>
<li><b>Menyimpan jam sekarang</b>: pesanan yang masuk selama penyalinan berjalan bisa terlewat, karena jamnya lebih kecil dari batas yang dicatat.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/tutorial-incremental-copy-data-warehouse-lakehouse">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Pola watermark lengkap di pipeline</b>.`,
  },
  {
    id: "fabric-06-22", kind: "choice", butir: ["2.1"], domain: 2,
    prompt: `<p>A pipeline loads new and changed orders by using a watermark. The last activity stores the new watermark value, and it runs whether the copy succeeds or fails.</p>
<p>Last night, the Copy data activity failed, but the new watermark value was stored. Tonight, all the activities succeed. What is the result?</p>`,
    gist: "Penyalinannya gagal, tapi catatan batasnya telanjur maju. Apa akibatnya malam ini?",
    options: ["The changes that last night's run should have loaded are loaded twice.", "The changes that last night's run should have loaded are missing.", "Tonight's run loads the full table, because the previous copy failed.", "Tonight's run loads the changes of both nights, so no rows are missing."], answer: 1,
    why: `<p>Petunjuknya: “it runs whether the copy succeeds or fails”. Batasnya maju walaupun tidak ada baris yang masuk.</p>
<p><b>Jawabannya: perubahan dari malam sebelumnya hilang dari tujuan.</b> Malam ini pipeline mencari yang lebih baru dari batas terakhir. Baris yang gagal kemarin nilainya di bawah batas itu, jadi tidak dicari lagi. Tidak ada pesan galat yang memberi tahu.</p>
<ul>
<li><b>Dimuat dua kali</b>: itu terjadi pada keadaan sebaliknya, saat penyalinan berhasil tapi batasnya gagal disimpan.</li>
<li><b>Memuat seluruh tabel</b>: pipeline ini tidak tahu bahwa penyalinan kemarin gagal. Ia hanya membaca angka batasnya.</li>
<li><b>Memuat perubahan dua malam</b>: ini hasil kalau langkah penyimpan batas disambung dengan On success.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/tutorial-incremental-copy-data-warehouse-lakehouse">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-06/14">Empat kotak yang mengingat sampai mana semalam</a>.`,
  },
  {
    id: "fabric-06-23", kind: "choice", butir: ["1.16"], domain: 1,
    prompt: `<p>You need to copy 60 tables from an Azure SQL database to a lakehouse. The first run must copy all the rows. Later runs must copy only the new and changed rows. Each table has a column that stores the time of the last change.</p>
<p>You need to minimize development effort. What should you use?</p>`,
    gist: "Enam puluh tabel, muatan awal penuh, lalu perubahannya saja. Alat mana yang paling sedikit disusun?",
    options: ["A Copy job that uses incremental copy for the 60 tables", "A pipeline that has a Copy data activity and a stored watermark for each table", "A Dataflow Gen2 that has one query with incremental refresh for each table", "A notebook that reads the changes of each table and runs MERGE INTO"], answer: 0,
    why: `<p>Petunjuknya: “60 tables”, “first run must copy all the rows”, dan “minimize development effort”. Pekerjaannya cuma menyalin, tanpa mengolah.</p>
<p><b>Jawabannya: Copy job dengan incremental copy.</b> Semua tabel dipilih dalam satu job, dan batas tiap tabel diingat sendiri. Run pertama otomatis menyalin semuanya.</p>
<ul>
<li><b>Pipeline dengan batas tersimpan per tabel</b>: bisa, tapi kamu yang menyusun dan merawat pembacaan dan penyimpanan batasnya.</li>
<li><b>Dataflow Gen2 dengan 60 query</b>: setiap query harus diatur satu per satu. Alat ini lebih cocok kalau datanya perlu dirapikan.</li>
<li><b>Notebook</b>: semuanya ditulis sebagai kode, termasuk mengingat batasnya.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/what-is-copy-job">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-factory/decision-guide-data-movement">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Copy job: membuat, full copy, incremental copy, dan jadwal</b>.`,
  },
  {
    id: "fabric-06-24", kind: "yesno", butir: ["2.1"], domain: 2,
    prompt: `<p>A Copy job named CopyJob1 uses incremental copy to load tables named orders and products into a lakehouse. The products table has 20 rows and has no column that can be used to detect changes.</p>
<p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Satu Copy job, dua tabel dengan kebutuhan berbeda. Apa yang terjadi saat dijalankan manual dan saat gagal?",
    statements: ["CopyJob1 can copy the full products table in each run and still copy only the changes of the orders table.", "If you start CopyJob1 manually, it copies all the rows of the orders table again.", "If a run fails, the next run continues from the end of the last successful run."], answer: [true,false,true],
    why: `<p>Petunjuknya: “uses incremental copy”. Copy job mengingat batasnya sendiri, untuk setiap tabel.</p>
<ul>
<li><b>products penuh, orders hanya perubahannya: Ya.</b> Di dalam job incremental, tabel tertentu boleh ditandai supaya selalu dibaca penuh. Namanya Read all data every run.</li>
<li><b>Dijalankan manual berarti menyalin semuanya lagi: Tidak.</b> Menekan Run tidak menghapus ingatannya. Yang terbawa tetap perubahan sejak run terakhir.</li>
<li><b>Setelah gagal, lanjut dari run terakhir yang berhasil: Ya.</b> Kegagalan tidak mengubah catatan batasnya, jadi tidak ada data yang hilang.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/incremental-copy-job">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-factory/what-is-copy-job">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-06/15">Empat puluh tabel, dan kamu tidak mau menyusun 160 kotak</a>.`,
  },
  {
    id: "fabric-06-25", kind: "choice", butir: ["2.1"], domain: 2,
    prompt: `<p>A Copy job runs every hour and uses incremental copy. The incremental column is order_date, which uses the date data type. No run fails, but the orders of the current day always appear one day late.</p>
<p>You need each hourly run to load the orders of the current day. What should you do?</p>`,
    gist: "Pesanan hari ini baru muncul besok, padahal tidak ada yang gagal. Apa yang membuat Copy job menunggu?",
    options: ["Set the update method of the orders table to Overwrite.", "Set Null handling for incremental column to Include null rows.", "Reset the Copy job every evening, before the last run of the day.", "Use an incremental column that stores both the date and the time."], answer: 3,
    why: `<p>Petunjuknya: “uses the date data type” dan “one day late”. Kolom tanpa jam membuat Copy job sengaja menunda hari terakhir.</p>
<p><b>Jawabannya: pakai kolom penanda yang memuat tanggal dan jam.</b> Dengan jam, Copy job tahu persis sampai mana ia mengambil. Jadi tidak perlu menunggu harinya selesai.</p>
<ul>
<li><b>Overwrite</b>: mengubah cara menulis, bukan baris mana yang diambil. Isi tujuan malah diganti dengan beberapa baris perubahan saja.</li>
<li><b>Include null rows</b>: mengurus baris yang penandanya kosong, dan hanya pada muatan penuh.</li>
<li><b>Reset tiap malam</b>: memaksa penyalinan penuh setiap hari. Run di siang hari tetap menunda hari terakhir.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/incremental-copy-job">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-06/16">Kolomnya ada di tabel, tapi tidak muncul di daftar pilihan</a>.`,
  },
  {
    id: "fabric-06-26", kind: "choice", butir: ["2.1"], domain: 2,
    prompt: `<p>The dbo.couriers table has a column named version_no. The value increases each time a row changes, but the numbers are stored as varchar. When you configure incremental copy in a Copy job, you can't select version_no as the incremental column. You aren't allowed to change the table.</p>
<p>Which query should you use as the source of the Copy job?</p>`,
    gist: "Isinya angka, tapi disimpan sebagai teks. Kueri mana yang membuatnya bisa dipilih sebagai penanda?",
    options: [`<code>SELECT version_no, courier_id, courier_name FROM dbo.couriers ORDER BY version_no</code>`, `<code>SELECT CAST(version_no AS INT) AS version_no, courier_id, courier_name FROM dbo.couriers</code>`, `<code>SELECT CAST(version_no AS VARCHAR(50)) AS version_no, courier_id, courier_name FROM dbo.couriers</code>`, `<code>SELECT CAST(courier_name AS INT) AS version_no, courier_id, courier_name FROM dbo.couriers</code>`], answer: 1,
    why: `<p>Petunjuknya: “the numbers are stored as varchar”. Isinya bisa dibandingkan sebagai angka, tipenya saja yang salah.</p>
<p><b>Jawabannya: CAST version_no menjadi INT di kueri sumber.</b> Tabelnya tidak diubah. Copy job melihat kolom hasil kueri itu sebagai bilangan bulat, jadi bisa dipilih.</p>
<ul>
<li><b>ORDER BY version_no</b>: hanya mengurutkan. Tipenya masih teks, dan sebagai teks “999” dianggap lebih besar daripada “1001”.</li>
<li><b>CAST menjadi VARCHAR(50)</b>: dari teks ke teks. Tidak ada yang berubah.</li>
<li><b>CAST courier_name menjadi INT</b>: isinya nama orang atau perusahaan, jadi kuerinya gagal.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/incremental-copy-job">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Kolom penanda di Copy job: tipe, DATE, CAST, NULL, dan berkas</b>.`,
  },
  {
    id: "fabric-06-27", kind: "choice", butir: ["2.1"], domain: 2,
    prompt: `<p>A Copy job loads the customers table into a lakehouse every night. An auditor asks for two extra columns in the destination table: the time when each row was extracted, and the ID of the run that loaded the row.</p>
<p>You need to add the columns without writing code. What should you use?</p>`,
    gist: "Auditor mau tahu setiap baris diambil kapan dan oleh run yang mana. Fitur apa yang menambahkannya tanpa kode?",
    options: ["Null handling", "Auto-partitioning", "Audit columns", "Key columns"], answer: 2,
    why: `<p>Petunjuknya: “the time when each row was extracted” dan “the ID of the run”. Keduanya keterangan tentang penyalinan, bukan data dari sumbernya.</p>
<p><b>Jawabannya: audit columns.</b> Copy job menitipkan kolom seperti waktu pengambilan, nama job, dan run ID di setiap baris.</p>
<ul>
<li><b>Null handling</b>: mengatur nasib baris yang kolom penandanya kosong.</li>
<li><b>Auto-partitioning</b>: memecah pembacaan tabel besar supaya lebih cepat.</li>
<li><b>Key columns</b>: kolom untuk mencocokkan baris saat memakai Merge. Tidak ada kolom baru yang ditambahkan.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/audit-columns-copy-job">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Update method, tabel otomatis, dan audit columns di Copy job</b>.`,
  },
  {
    id: "fabric-06-28", kind: "match", butir: ["2.1"], domain: 2,
    prompt: `<p>You configure Copy jobs that load three lakehouse tables.</p>
<p>Which update method should you use for each table? Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Tiga tabel, tiga sifat data. Mana yang ditambahkan, dicocokkan, atau diganti seluruhnya?",
    rows: ["Each run delivers the complete price list. The table must contain only the rows of the latest run.", "Each run delivers new sensor readings. A reading is never sent twice, and the old readings must be kept.", "Each run delivers new and changed customers. The table must contain only the current row of each customer."], choices: ["Append", "Merge", "Overwrite", "SCD Type 2"], answer: [2,0,1],
    why: `<p>Petunjuknya ada di dua hal: apa yang datang di setiap run, dan apa yang harus tersisa di tabel.</p>
<ul>
<li><b>Daftar harga lengkap: Overwrite.</b> Yang datang selalu utuh, jadi isi lama cukup diganti.</li>
<li><b>Catatan sensor: Append.</b> Tidak ada yang dikirim dua kali, jadi baris baru tinggal ditambahkan. Ini juga pilihan bawaannya.</li>
<li><b>Pelanggan baru dan berubah: Merge.</b> Barisnya dicocokkan lewat Key columns, supaya tiap pelanggan tetap satu baris.</li>
</ul>
<p><b>SCD Type 2</b> menyimpan versi lama setiap pelanggan. Soalnya meminta hanya baris yang berlaku sekarang, jadi bukan itu.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/what-is-copy-job">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-factory/cdc-copy-job">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-06/17">Datanya benar, tapi baris ini disalin kapan dan oleh siapa?</a>.`,
  },
  {
    id: "fabric-06-29", kind: "choice", butir: ["2.1"], domain: 2,
    prompt: `<p>A Copy job copies the customers table from an Azure SQL database to a lakehouse every hour. The job uses incremental copy with updated_at as the incremental column. The update method is Merge.</p>
<p>Customers who were deleted in the source still appear in the lakehouse. You need the Copy job to remove them from the lakehouse. What should you do?</p>`,
    gist: "Pelanggan yang sudah dihapus di sumber masih muncul di lakehouse. Bagaimana Copy job bisa tahu soal penghapusan?",
    options: ["Use customer_id as the incremental column, and reset the table in the Copy job.", "Change the update method to Append, and add audit columns to the table.", "Run the Copy job every five minutes, so that it finds the deleted rows earlier.", "Turn on change data capture (CDC) for the table, and use CDC in the Copy job."], answer: 3,
    why: `<p>Petunjuknya: “deleted in the source still appear”. Kolom penanda hanya bisa ditanya pada baris yang masih ada.</p>
<p><b>Jawabannya: nyalakan CDC untuk tabel itu, lalu pakai di Copy job.</b> Database mencatat setiap penghapusan. Dengan Merge, baris yang dihapus di sumber ikut dibuang dari tujuan.</p>
<ul>
<li><b>Memakai customer_id sebagai penanda</b>: malah lebih buruk. Pelanggan yang berubah pun tidak terambil lagi, karena nomornya tetap.</li>
<li><b>Append dengan audit columns</b>: baris hanya bertambah, tidak ada yang dibuang.</li>
<li><b>Lebih sering dijalankan</b>: baris yang sudah hilang tetap tidak punya updated_at untuk dibaca, secepat apa pun dicarinya.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/cdc-copy-job">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-factory/incremental-copy-job">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Change data capture (CDC) dibandingkan dengan watermark</b>.`,
  },
  {
    id: "fabric-06-30", kind: "order", butir: ["2.1"], domain: 2,
    prompt: `<p>You plan to use a Copy job to replicate inserts, updates, and deletes from the dbo.customers table in a SQL Server database to a lakehouse. Change data capture (CDC) isn't enabled in the database.</p>
<p>Which three actions should you perform in sequence?</p>`,
    gist: "Susun langkah menyalakan CDC dari database, ke tabel, sampai Copy job-nya.",
    options: [`Run <code>sys.sp_cdc_enable_table</code> for dbo.customers.`, "Create a table that stores the last updated_at value.", `Run <code>sys.sp_cdc_enable_db</code> in the database.`, "Create a Copy job that uses incremental copy for dbo.customers.", "Add an updated_at column to dbo.customers."], answer: [2,0,3],
    why: `<p>Petunjuknya: “CDC isn't enabled in the database”. Mulainya dari database, baru tabelnya.</p>
<p><b>Urutannya: nyalakan CDC di database, nyalakan di tabel customers, lalu buat Copy job.</b> Perintah untuk tabel gagal kalau database-nya belum dinyalakan. Copy job dibuat terakhir, supaya ia langsung mengenali tabel yang CDC-nya sudah menyala.</p>
<ul>
<li><b>Membuat tabel penyimpan batas</b>: itu bagian dari pola watermark yang disusun sendiri. Copy job mengurus catatannya sendiri.</li>
<li><b>Menambah kolom updated_at</b>: dengan CDC tidak ada kolom penanda yang harus dipilih.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/sql/relational-databases/track-changes/enable-and-disable-change-data-capture-sql-server">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-factory/cdc-copy-job-azure-sql-database">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-06/18">Akun Dewi sudah dihapus, tapi ia masih muncul di laporan</a>.`,
  },
  {
    id: "fabric-06-31", kind: "yesno", butir: ["2.1"], domain: 2,
    prompt: `<p>A Copy job uses change data capture (CDC) and the Merge update method to copy the orders table to a lakehouse. The job runs once a day at 23:00. On one day, order 1007 changes in the source as follows.</p>
<pre class="file"><code>09:00  created, status = pending
09:30  updated, status = paid
15:00  updated, status = cancelled</code></pre>
<p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Satu pesanan berubah tiga kali dalam sehari, dan Copy job hanya jalan sekali. Apa yang sampai ke lakehouse?",
    statements: ["After the run at 23:00, the lakehouse table contains order 1007 with the status cancelled.", "After the run at 23:00, the lakehouse table contains three rows for order 1007.", "If order 1007 is deleted in the source on the next day, the next run removes it from the lakehouse table."], answer: [true,false,true],
    why: `<p>Petunjuknya: “runs once a day” dan “Merge”. Copy job hanya membawa hasil akhir di antara dua run.</p>
<ul>
<li><b>Statusnya cancelled: Ya.</b> Itu keadaan terakhir pesanan saat run berjalan.</li>
<li><b>Tiga baris untuk pesanan 1007: Tidak.</b> Perubahan di tengahnya tidak ikut dibaca, dan Merge menjaga satu baris per kunci.</li>
<li><b>Dihapus besoknya, ikut dibuang: Ya.</b> Penghapusan tercatat oleh CDC, dan Merge menerapkannya di tujuan.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/cdc-copy-job">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Batas CDC di Copy job, SCD Type 2, dan perubahan kolom di sumber</b>.`,
  },
  {
    id: "fabric-06-32", kind: "choice", butir: ["2.1"], domain: 2,
    prompt: `<p>A Copy job uses incremental copy and the Append update method. The source table and the destination table both contain 2,000 rows. The option that empties the destination before a full load is turned off.</p>
<p>You reset the Copy job. Then 50 new rows are added to the source table, and the Copy job runs once. How many rows does the destination table contain after the run?</p>`,
    gist: "Copy job di-Reset, lalu jalan sekali dengan Append. Hitung isi tabel tujuannya.",
    options: ["50", "2,050", "4,000", "4,050"], answer: 3,
    why: `<p>Petunjuknya: “You reset the Copy job” bersama “Append”. Reset menghapus ingatan Copy job, bukan isi tabel tujuan.</p>
<p><b>Jawabannya: 4.050.</b> Karena batasnya kosong, run berikutnya membaca seluruh sumber, yaitu 2.050 baris. Append menambahkannya di bawah 2.000 baris yang masih ada.</p>
<ul>
<li><b>2.050</b>: ini hasil yang diharapkan orang. Baru benar kalau tabel tujuannya dikosongkan dulu.</li>
<li><b>4.000</b>: lupa menghitung 50 baris baru. Baris itu ikut terbaca karena sudah ada saat run berjalan.</li>
<li><b>50</b>: jumlah baris barunya saja. Itu yang ditambahkan kalau tidak ada Reset.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/incremental-copy-job">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Reset incremental copy dan mengosongkan tujuan</b>.`,
  },
  {
    id: "fabric-06-33", kind: "choice", butir: ["1.16"], domain: 1,
    prompt: `<p>A CSV file contains the following lines.</p>
<pre class="file"><code>id,name
C01,Andi
C02,Budi
C02,Budi
,
C03,Citra</code></pre>
<p>A Dataflow Gen2 query contains the following steps.</p>
<pre class="file"><code>let
    Source = Csv.Document(File, [Delimiter = ","]),
    Titles = Table.PromoteHeaders(Source),
    Filled = Table.SelectRows(Titles, each [id] &lt;&gt; ""),
    Unique = Table.Distinct(Filled, {"id"})
in
    Unique</code></pre>
<p>How many rows does the query return?</p>`,
    gist: "Ikuti langkahnya satu per satu: baris judul, baris kosong, lalu duplikat. Tersisa berapa baris?",
    options: ["3", "4", "5", "6"], answer: 0,
    why: `<p>Petunjuknya: bagian <code>in</code> menyebut <code>Unique</code>. Jadi yang keluar adalah hasil langkah terakhir.</p>
<p><b>Jawabannya: 3.</b> Berkasnya enam baris. Baris pertama menjadi judul, tersisa 5. Baris yang id-nya kosong dibuang, tersisa 4. Duplikat C02 dibuang, tersisa 3: Andi, Budi, dan Citra.</p>
<ul>
<li><b>4</b>: hasil langkah Filled, sebelum duplikatnya dibuang.</li>
<li><b>5</b>: hasil langkah Titles, sebelum baris kosong dibuang.</li>
<li><b>6</b>: semua baris di berkas, termasuk judulnya.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/powerquery-m/table-selectrows">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/powerquery-m/table-distinct">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Dataflow Gen2: langkah Power Query, Save, dan cara menjalankannya</b>.`,
  },
  {
    id: "fabric-06-34", kind: "yesno", butir: ["2.1"], domain: 2,
    prompt: `<p>You configure data destinations in a Dataflow Gen2.</p>
<p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Tiga pernyataan soal tujuan dataflow: beda tujuan per query, tabel yang terhapus, dan cara menulis ke KQL database.",
    statements: ["Two queries in the same dataflow can load data into different destinations.", "If you select Existing table and the table is deleted later, the next refresh creates the table again.", "A query that loads data into a KQL database can use the Replace update method."], answer: [true,false,false],
    why: `<p>Petunjuknya ada di kata “Existing table” dan “KQL database”. Keduanya punya batas sendiri.</p>
<ul>
<li><b>Dua query, dua tujuan: Ya.</b> Tujuan diatur untuk setiap query, bukan untuk seluruh dataflow.</li>
<li><b>Existing table dibuat ulang setelah terhapus: Tidak.</b> Yang membuatkan lagi hanya pilihan New table. Untuk Existing table, kamu yang harus membuatnya.</li>
<li><b>Replace ke KQL database: Tidak.</b> KQL database dan Azure Data Explorer hanya mendukung Append.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/dataflow-gen2-data-destinations-and-managed-settings">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Data destination di Dataflow Gen2: automatic settings dan manual settings</b>.`,
  },
  {
    id: "fabric-06-35", kind: "choice", butir: ["2.1"], domain: 2,
    prompt: `<p>A lakehouse contains schemas named sales and stock. You add the lakehouse as the data destination of a Dataflow Gen2 query, but you can't see the schemas when you choose the destination table.</p>
<p>You need to load the result into a new table in the sales schema. What should you do?</p>`,
    gist: "Schema-nya ada di lakehouse, tapi tidak kelihatan saat memilih tujuan. Pilihan mana yang memunculkannya?",
    options: ["Clear Use automatic settings in the destination settings, and select Append.", "Enable Navigate using full hierarchy in the advanced options of the connection.", "Enable staging for the query, and then choose the destination table again.", "Choose Existing table instead of New table, and enter the name of the schema."], answer: 1,
    why: `<p>Petunjuknya: “you can't see the schemas when you choose the destination table”. Ini soal cara menjelajah tujuannya, bukan cara menulis datanya.</p>
<p><b>Jawabannya: nyalakan Navigate using full hierarchy.</b> Letaknya di Advanced options pada connection. Sesudah itu schema muncul dan bisa dipilih.</p>
<ul>
<li><b>Mematikan automatic settings lalu memilih Append</b>: mengatur nasib isi lama tabel. Schema-nya tetap tidak muncul.</li>
<li><b>Menyalakan staging</b>: mengatur tempat singgah data. Tidak berpengaruh pada daftar tabel.</li>
<li><b>Memilih Existing table</b>: tabelnya belum ada, dan daftar yang tampil masih tanpa schema.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/dataflow-gen2-data-destinations-and-managed-settings">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-06/22">Kolom baru ditambahkan, dan tabel tujuannya ikut berubah sendiri</a>.`,
  },
  {
    id: "fabric-06-36", kind: "choice", butir: ["2.1"], domain: 2,
    prompt: `<p>A Dataflow Gen2 query loads a table named Customers into a lakehouse. Each refresh returns the complete list of customers. The report team added relationships and measures to the table.</p>
<p>After each refresh, the table must contain only the latest list, and the relationships and measures must be kept. Which settings should you use for the data destination?</p>`,
    gist: "Isi tabel harus selalu yang terbaru, tapi hubungan dan rumus buatan tim laporan tidak boleh hilang.",
    options: ["Automatic settings", "Manual settings with Append", "Manual settings with Replace and dynamic schema", "Manual settings with Replace and fixed schema"], answer: 3,
    why: `<p>Petunjuknya: “only the latest list” mengarah ke Replace, dan “relationships and measures must be kept” mengarah ke fixed schema.</p>
<p><b>Jawabannya: setelan manual dengan Replace dan fixed schema.</b> Hanya barisnya yang diganti. Tabelnya tidak dihapus, jadi yang menempel padanya tetap ada.</p>
<ul>
<li><b>Automatic settings</b>: tabelnya dihapus dan dibuat ulang di setiap refresh. Hubungan dan rumusnya bisa ikut hilang.</li>
<li><b>Append</b>: daftar lengkapnya ditambahkan lagi di setiap refresh, jadi pelanggannya dobel.</li>
<li><b>Replace dengan dynamic schema</b>: isinya benar, tapi begitu susunan kolomnya berbeda, tabelnya dibuat ulang.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/dataflow-gen2-data-destinations-and-managed-settings">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Replace dan Append, dynamic schema dan fixed schema</b>.`,
  },
  {
    id: "fabric-06-37", kind: "choice", butir: ["2.1"], domain: 2,
    prompt: `<p>You set a warehouse as the default destination for five queries in a Dataflow Gen2. Each query returns a complete table. After three refreshes, each row appears three times in the warehouse.</p>
<p>You need each refresh to replace the existing rows. What should you do?</p>`,
    gist: "Setiap refresh menumpuk data lengkap di warehouse. Di mana cara menulisnya bisa diganti?",
    options: ["Edit the data destination of each query, and select Replace as the update method.", "Edit the default destination, and select Replace as the update method.", "Edit the default destination, and select dynamic schema as the schema option.", "Turn off staging for each query, so that the rows are written only once."], answer: 0,
    why: `<p>Petunjuknya: “default destination” dan “warehouse”. Default destination untuk Warehouse selalu memakai Append, dan perilakunya tidak bisa diubah.</p>
<p><b>Jawabannya: atur tujuannya di setiap query, lalu pilih Replace.</b> Setelan per query boleh berbeda dari default destination.</p>
<ul>
<li><b>Mengganti default destination menjadi Replace</b>: tidak bisa. Cara menulisnya sudah dipatok.</li>
<li><b>Mengganti default destination menjadi dynamic schema</b>: juga dipatok, dan Warehouse hanya mendukung fixed schema.</li>
<li><b>Mematikan staging</b>: tujuan Warehouse mewajibkan staging. Dobelnya juga bukan karena singgah, tapi karena Append.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/default-destination">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-factory/dataflow-gen2-data-destinations-and-managed-settings">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-06/23">Rumus buatan Dimas hilang setiap pagi</a>.`,
  },
  {
    id: "fabric-06-38", kind: "multi", butir: ["2.1"], domain: 2,
    prompt: `<p>You need to load the result of a Dataflow Gen2 query into a Fabric warehouse.</p>
<p>Which two requirements must you meet? Each correct answer presents part of the solution. Select two.</p>`,
    gist: "Dataflow mau menulis ke warehouse. Dua syarat apa yang wajib terpenuhi?",
    options: ["Append must be selected as the update method.", "Staging must be enabled for the query.", "Fast copy must be required for the query.", "The query must read from a lakehouse.", "The warehouse must be in the same workspace as the dataflow."], answer: [1,4],
    why: `<p>Petunjuknya: “into a Fabric warehouse”. Tujuan ini punya syarat yang tidak berlaku untuk lakehouse.</p>
<p><b>Jawabannya: staging menyala, dan warehouse-nya ada di workspace yang sama.</b> Datanya ditulis dulu ke tempat singgah milik dataflow, baru dimuat ke warehouse. Menulis ke warehouse di workspace lain belum didukung.</p>
<ul>
<li><b>Harus Append</b>: tidak. Warehouse juga mendukung Replace. Append hanya bawaan untuk default destination.</li>
<li><b>Harus fast copy</b>: tidak. Fast copy hanya jalur cepat untuk data besar.</li>
<li><b>Harus membaca dari lakehouse</b>: tidak. Sumbernya boleh apa saja yang didukung Dataflow Gen2.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/dataflow-gen2-data-destinations-and-managed-settings">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Staging di Dataflow Gen2</b>.`,
  },
  {
    id: "fabric-06-39", kind: "choice", butir: ["2.1"], domain: 2,
    prompt: `<p>A Dataflow Gen2 query reads a table that has 4 million rows from an Azure SQL database. The refresh is slow. The query contains the following steps. The Proper step can't be folded.</p>
<pre class="file"><code>Orders   = Source{[Schema = "dbo", Item = "orders"]}[Data],
Proper   = Table.TransformColumns(Orders, {{"status", Text.Proper}}),
Filtered = Table.SelectRows(Proper, each [order_date] &gt;= #date(2026, 12, 1)),
Columns  = Table.SelectColumns(Filtered, {"order_id", "status", "total_amount"})</code></pre>
<p>You need to reduce the number of rows that are read from the database. The result of the query must stay the same. What should you do?</p>`,
    gist: "Langkah perapian huruf tidak bisa diterjemahkan ke SQL, dan letaknya paling depan. Bagaimana urutannya diperbaiki?",
    options: ["Move the Columns step before the Proper step.", "Move the Filtered step after the Columns step.", "Move the Proper step after the Columns step.", "Remove the Proper step from the query."], answer: 2,
    why: `<p>Petunjuknya: “the Proper step can't be folded”. Di query ini, langkah sesudahnya ikut dikerjakan dataflow, termasuk penyaringannya.</p>
<p><b>Jawabannya: pindahkan Proper ke paling belakang.</b> Penyaringan tanggal dan pemilihan kolom sekarang bisa dilipat menjadi satu kueri ke database. Yang ditarik hanya pesanan Desember, lalu hurufnya dirapikan.</p>
<ul>
<li><b>Columns sebelum Proper</b>: kolom order_date telanjur dibuang, jadi langkah Filtered gagal.</li>
<li><b>Filtered setelah Columns</b>: masalahnya sama, order_date sudah tidak ada. Penyaringannya juga masih di belakang Proper.</li>
<li><b>Menghapus Proper</b>: memang jadi cepat, tapi isi kolom status berubah. Hasilnya tidak lagi sama.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/power-query/query-folding-basics">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Query folding dan penanda di setiap langkah</b>.`,
  },
  {
    id: "fabric-06-40", kind: "choice", butir: ["2.1"], domain: 2,
    prompt: `<p>A Dataflow Gen2 query combines 20 Parquet files from Azure Data Lake Storage Gen2. Each file is about 500 MB. The query then adds a custom column that calculates a discount, and loads the result into a lakehouse. Fast copy is allowed in the options, but the refresh doesn't use it.</p>
<p>You need to load the files by using fast copy and to keep the discount column. What should you do?</p>`,
    gist: "Berkasnya besar, tapi satu kolom hitungan membuat jalur cepat tidak terpakai. Bagaimana supaya dua-duanya dapat?",
    options: ["Move the step that adds the discount column before the step that combines the files.", "Combine the files in a staged query, and add the discount column in a second query that references it.", "Turn on Require fast copy for the query, so that the discount column is calculated during the copy.", "Split the files into parts that are smaller than 100 MB, so that the refresh can use fast copy."], answer: 1,
    why: `<p>Petunjuknya: “adds a custom column”. Untuk sumber berkas, menambah kolom hitungan bukan langkah yang didukung fast copy.</p>
<p><b>Jawabannya: pecah menjadi dua query.</b> Query pertama hanya menyatukan berkas, jadi bisa lewat jalur cepat dan hasilnya singgah di staging. Query kedua membaca hasil itu dan menghitung diskonnya.</p>
<ul>
<li><b>Memindahkan urutan langkahnya</b>: langkahnya masih di query yang sama, jadi query itu tetap tidak memenuhi syarat.</li>
<li><b>Require fast copy</b>: tidak menambah kemampuan mesinnya. Karena ada langkah yang tidak didukung, refresh-nya malah gagal.</li>
<li><b>Memecah berkas menjadi di bawah 100 MB</b>: arahnya terbalik. Fast copy justru dipakai untuk data mulai dari 100 MB.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/dataflows-gen2-fast-copy">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Fast copy di Dataflow Gen2</b>.`,
  },
  {
    id: "fabric-06-41", kind: "yesno", butir: ["2.1"], domain: 2,
    prompt: `<p>In a Dataflow Gen2, fast copy is allowed, and Require fast copy is turned off. Each of the following queries loads data into a lakehouse by using automatic settings.</p>
<p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Tiga query dengan ukuran dan langkah yang berbeda. Mana yang memenuhi syarat jalur cepat?",
    statements: ["A query that combines 2 GB of CSV files from Azure Data Lake Storage Gen2 and removes two columns can use fast copy.", "A query that combines 2 GB of CSV files from Azure Data Lake Storage Gen2 and groups the rows by city can use fast copy for all its steps.", "A query that reads a table of 1 million rows from an Azure SQL database uses fast copy."], answer: [true,false,false],
    why: `<p>Petunjuknya: periksa dua hal untuk setiap query, yaitu ukurannya dan langkahnya.</p>
<ul>
<li><b>CSV 2 GB, membuang dua kolom: Ya.</b> Ukurannya di atas 100 MB. Menyatukan berkas dan membuang kolom termasuk langkah yang didukung.</li>
<li><b>CSV 2 GB, dikelompokkan per kota: Tidak.</b> Ukurannya cukup, tapi pengelompokan tidak didukung untuk sumber berkas. Langkah itu harus dipindah ke query kedua.</li>
<li><b>Tabel 1 juta baris: Tidak.</b> Untuk database, batas paling kecilnya 5 juta baris. Batas itu baru diabaikan kalau Require fast copy dinyalakan.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/dataflows-gen2-fast-copy">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-06/26">Dua puluh berkas besar, dan satu kolom hitungan yang menghalangi</a>.`,
  },
  {
    id: "fabric-06-42", kind: "choice", butir: ["2.1"], domain: 2,
    prompt: `<p>A Dataflow Gen2 query uses incremental refresh. The query filters by order_date, the bucket size is Day, and changes are detected by using updated_at. The following table shows the source before the next refresh.</p>
<div class="tw"><table class="t"><thead><tr><th>order_date</th><th>Rows</th><th>Highest updated_at at the last refresh</th><th>Highest updated_at now</th></tr></thead><tbody>
<tr><td>2026-12-01</td><td>400</td><td>2026-12-01 18:00</td><td>2026-12-03 09:00</td></tr>
<tr><td>2026-12-02</td><td>500</td><td>2026-12-02 20:00</td><td>2026-12-02 20:00</td></tr>
<tr><td>2026-12-03</td><td>300</td><td>No data</td><td>2026-12-03 17:00</td></tr>
</tbody></table></div>
<p>Only one row of 2026-12-01 has changed. How many rows does the next refresh load into the destination?</p>`,
    gist: "Tiga keranjang harian. Yang berubah satu baris di keranjang pertama, dan keranjang ketiga baru. Berapa baris yang dimuat?",
    options: ["300", "301", "700", "1,200"], answer: 2,
    why: `<p>Petunjuknya: “the bucket size is Day”. Yang diganti adalah keranjang harian, bukan baris satu per satu.</p>
<p><b>Jawabannya: 700.</b> Keranjang 1 Desember berubah, jadi 400 barisnya dimuat ulang semua. Keranjang 3 Desember baru, jadi 300 barisnya dimuat. Keranjang 2 Desember dilewati karena nilai terbesarnya sama.</p>
<ul>
<li><b>301</b>: hasil kalau hanya baris yang berubah yang diambil. Begitu cara kerja watermark, bukan incremental refresh.</li>
<li><b>300</b>: hanya keranjang yang baru. Keranjang 1 Desember juga berubah, walaupun cuma satu barisnya.</li>
<li><b>1.200</b>: semua baris. Itu hasil refresh penuh tanpa incremental refresh.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/dataflow-gen2-incremental-refresh">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Incremental refresh di Dataflow Gen2: bucket, setelan, dan syaratnya</b>.`,
  },
  {
    id: "fabric-06-43", kind: "choice", butir: ["2.1"], domain: 2,
    prompt: `<p>You configure incremental refresh for a Dataflow Gen2 query. The query must cover the last three years of data. With a bucket size of Day, the configuration isn't supported because it creates too many buckets.</p>
<p>You need to keep the three-year range and use the smallest bucket size that is supported. Which bucket size should you use?</p>`,
    gist: "Tiga tahun data, dan jumlah keranjang per query dibatasi. Ukuran keranjang terkecil mana yang masih muat?",
    options: ["Week", "Month", "Quarter", "Year"], answer: 1,
    why: `<p>Petunjuknya: “too many buckets”. Batasnya 50 keranjang untuk satu query, jadi tinggal menghitung.</p>
<p><b>Jawabannya: Month.</b> Tiga tahun sama dengan 36 bulan, masih di bawah 50.</p>
<ul>
<li><b>Week</b>: tiga tahun sekitar 156 minggu. Jauh di atas batasnya.</li>
<li><b>Quarter</b>: 12 keranjang, jadi muat. Tapi keranjangnya lebih besar dari yang perlu, dan soalnya meminta yang terkecil.</li>
<li><b>Year</b>: 3 keranjang, juga muat. Satu baris berubah berarti data setahun dimuat ulang.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/dataflow-gen2-incremental-refresh">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-06/27">Memuat ulang tiga tahun data demi pesanan dua hari terakhir</a>.`,
  },
  {
    id: "fabric-06-44", kind: "choice", butir: ["1.16"], domain: 1,
    prompt: `<p>Every night, a Copy job loads raw data into a lakehouse, and a Dataflow Gen2 cleans the data. Each item starts at its own fixed time. On some nights, the dataflow starts before the Copy job finishes, and the result contains old data.</p>
<p>You need the dataflow to start only after the Copy job succeeds. What should you do?</p>`,
    gist: "Dua pekerjaan punya jam mulai sendiri-sendiri dan tidak saling menunggu. Bagaimana menyambungkannya?",
    options: ["Start the dataflow one hour later, so that the Copy job has more time to finish.", "Enable staging for the queries of the dataflow, so that it waits for the raw data.", "Replace the Copy job with a second query in the dataflow that loads the raw data.", "Run both items from one pipeline, and connect the activities by using On success."], answer: 3,
    why: `<p>Petunjuknya: “only after the Copy job succeeds”. Yang dibutuhkan adalah urutan dengan syarat berhasil, dan itu tugas pipeline.</p>
<p><b>Jawabannya: jalankan keduanya dari satu pipeline, sambung dengan On success.</b> Pipeline punya activity untuk Copy job dan untuk dataflow. Kalau penyalinan gagal, dataflow tidak dimulai.</p>
<ul>
<li><b>Mundurkan satu jam</b>: hanya mengurangi peluangnya. Suatu malam penyalinan bisa molor lebih dari itu, atau gagal sama sekali.</li>
<li><b>Menyalakan staging</b>: mengatur tempat singgah data di dalam dataflow. Dataflow tidak menunggu siapa pun karena itu.</li>
<li><b>Mengganti Copy job dengan query kedua</b>: membuang alat yang sudah bekerja, dan data mentahnya tidak lagi tersimpan terpisah kecuali kamu mengaturnya lagi.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/copy-job-activity">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-factory/dataflow-activity">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>ELT: pipeline memanggil Dataflow Gen2, dan public parameters</b>.`,
  },
  {
    id: "fabric-06-45", kind: "multi", butir: ["1.16"], domain: 1,
    prompt: `<p>Last week, you created a Dataflow Gen2 named Dataflow1 in a workspace named WS2. User1 runs a pipeline in a workspace named WS1. The pipeline contains a Dataflow activity that runs Dataflow1. The pipeline starts, but the refresh of Dataflow1 fails because User1 doesn't have the required permissions.</p>
<p>Which two permissions does User1 need? Each correct answer presents part of the solution. Select two.</p>`,
    gist: "Pipeline-nya jalan, tapi dataflow di workspace lain menolak. Dua izin apa yang dibutuhkan orang yang menjalankannya?",
    options: ["Permission to use the connections of Dataflow1", "The Viewer role in WS2", "The Owner role for the pipeline connection in WS1", "The Member or Admin role in WS2", "The Fabric administrator role"], answer: [0,3],
    why: `<p>Petunjuknya: “in a workspace named WS2” dan “in a workspace named WS1”. Ada dua workspace di soal ini. Bisa menjalankan pipeline di WS1 tidak otomatis memberi hak di WS2.</p>
<p><b>Jawabannya: peran Member atau Admin di WS2, dan izin memakai semua connection milik dataflow.</b> Yang pertama untuk menjalankan dataflow-nya. Yang kedua supaya dataflow bisa membaca sumber dan menulis ke tujuannya.</p>
<ul>
<li><b>Viewer di WS2</b>: hanya bisa melihat. Tidak cukup untuk menjalankan dataflow.</li>
<li><b>Owner untuk connection di WS1</b>: yang ditolak adalah dataflow di WS2, dengan connection-nya sendiri.</li>
<li><b>Fabric administrator</b>: peran untuk mengurus seluruh tenant. Terlalu besar, dan tidak termasuk syaratnya.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/dataflow-activity">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-06/28">Dataflow-nya rajin, tapi mulai sebelum datanya datang</a>.`,
  },
  {
    id: "fabric-06-46", kind: "match", butir: ["1.16"], domain: 1,
    prompt: `<p>You need to choose a Fabric item for each of the following tasks. Each item must meet the requirements with the least development effort.</p>
<p>Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Empat pekerjaan, empat alat. Cari kata penentu di setiap kalimat.",
    rows: ["Copy data, then run a notebook, and send a Microsoft Teams message if the notebook fails.", "Merge an Excel file with a database table and correct the values. The authors know only Power Query.", "Classify 80 million customer reviews by using a Python library.", "Copy 40 tables to a lakehouse, first in full and then only the changes. No other steps are needed."], choices: ["Copy job", "Dataflow Gen2", "Notebook", "Pipeline"], answer: [3,1,2,0],
    why: `<p>Petunjuknya ada di satu frasa pada setiap baris. Cari frasa yang tidak bisa dipenuhi alat lain.</p>
<ul>
<li><b>Menyalin, lalu notebook, lalu pesan kalau gagal: Pipeline.</b> Kata penentunya “then” dan “if the notebook fails”. Hanya pipeline yang mengatur urutan dan tindakan saat gagal.</li>
<li><b>Menggabungkan Excel dengan database, penyusunnya hanya tahu Power Query: Dataflow Gen2.</b> Copy job tidak bisa menggabungkan, dan notebook butuh kode.</li>
<li><b>Menggolongkan 80 juta ulasan dengan pustaka Python: Notebook.</b> Frasa “Python library” sudah menutup pilihan lain.</li>
<li><b>Menyalin 40 tabel, penuh lalu perubahannya: Copy job.</b> Tidak ada langkah lain, jadi pipeline hanya menambah pekerjaan.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-pipeline-dataflow-spark">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-factory/decision-guide-data-movement">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Satu pekerjaan, empat cara: Copy job, pipeline, Dataflow Gen2, notebook</b>.`,
  },
  {
    id: "fabric-06-47", kind: "choice", butir: ["1.16"], domain: 1,
    prompt: `<p>A group of business analysts must prepare data every day. They read an Excel file and a table in an Azure SQL database, join the two sources, remove duplicate rows, and group the result by city. The result must be loaded into a lakehouse table.</p>
<p>The analysts must maintain the solution themselves. They use Power Query in Excel, and they can't write Python or SQL. What should you recommend?</p>`,
    gist: "Datanya harus digabung dan dikelompokkan, dan yang merawat hanya bisa Power Query. Alat mana yang cocok?",
    options: ["A notebook that joins the two sources and writes the result to the lakehouse", "A Copy job that loads the two sources into the same lakehouse table", "A Dataflow Gen2 that has the lakehouse table as its data destination", "A pipeline that has one Copy data activity for each of the two sources"], answer: 2,
    why: `<p>Petunjuknya: “join”, “group”, dan “they use Power Query in Excel”. Datanya harus diolah, dan orangnya sudah kenal alatnya.</p>
<p><b>Jawabannya: Dataflow Gen2 dengan tujuan tabel lakehouse.</b> Semua langkahnya tersedia lewat klik, dan layarnya sama dengan yang sudah mereka pakai di Excel.</p>
<ul>
<li><b>Notebook</b>: sanggup, tapi para analis tidak bisa merawat kodenya.</li>
<li><b>Copy job ke tabel yang sama</b>: dua sumber ditumpuk, bukan digabung menurut kunci. Pengelompokannya juga tidak ada.</li>
<li><b>Pipeline dengan dua Copy data activity</b>: hanya menyalin. Penggabungan dan pengelompokannya masih harus dikerjakan alat lain.</li>
</ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-pipeline-dataflow-spark">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-factory/dataflows-gen2-overview">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Tabel keputusan resmi: Copy activity, Copy job, Dataflow Gen2, Eventstream, Spark</b>.`,
  },
];
