// Soal bab fabric-15, gaya ujian DP-700. Soalnya buatan sendiri, bukan soal ujian asli. Id dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
  {
    id: "fabric-15-01", kind: "order", butir: ["3.2"], domain: 3,
    prompt: `<p>A report shows yesterday's data. The report uses an Import semantic model over gold tables that are loaded from bronze tables. You need to trace the problem starting from the report and moving backwards.</p><p>Which three actions should you perform in sequence?</p>`,
    gist: "Telusuri mundur dari laporan: model, lalu gold, lalu bronze.",
    options: ["Check whether the bronze tables received the new rows", "Check the refresh history of the semantic model", "Rewrite the transformation notebook", "Check whether the gold tables contain the new rows", "Scale up the capacity"], answer: [1,3,0],
    why: `Mulai dari yang paling dekat dengan laporan: apakah model sudah di-refresh, lalu apakah gold sudah berisi baris baru, lalu apakah bronze sudah menerimanya. Menulis ulang notebook atau menaikkan SKU adalah tindakan perbaikan yang belum punya dasar.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/monitor-pipeline-runs">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-data">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Melacak kemacetan dari laporan ke sumber</b>.`,
  },
  {
    id: "fabric-15-02", kind: "choice", butir: ["3.2"], domain: 3,
    prompt: `<p>You plan to rename a column in a lakehouse. You need to identify items in <b>other workspaces</b> that depend on the lakehouse and notify the people responsible.</p><p>What should you use?</p>`,
    gist: "Cari pemakai hilir di workspace lain dan kabari mereka.",
    options: ["Lineage view of the workspace", "Monitor hub filtered by item type", "Impact analysis on the lakehouse", "Run history of the loading pipeline"], answer: 2,
    why: `Impact analysis mendaftar item hilir lintas workspace dan punya tombol Notify contacts. Lineage view hanya menggambar item workspace itu dan hulu satu tingkat. Monitor hub dan riwayat jalan berisi status run, bukan ketergantungan.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/governance/impact-analysis">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/governance/lineage">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Lineage view dan impact analysis</b>.`,
  },
  {
    id: "fabric-15-03", kind: "yesno", butir: ["3.2"], domain: 3,
    prompt: `<p>You are reviewing lineage and impact analysis in Microsoft Fabric.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Siapa boleh melihat apa di lineage dan impact analysis.",
    statements: ["A user with the Viewer role can open lineage view but does not see data sources.", "Lineage view shows downstream items located in other workspaces.", "A user needs only read permission on an item to run impact analysis on it."], answer: [true,false,false],
    why: `Lineage view bisa dibuka semua peran workspace, tetapi Viewer tidak melihat sumber data. Item hilir di workspace lain tidak tampil di lineage view. Impact analysis membutuhkan izin Write pada item, jadi izin baca saja tidak cukup.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/governance/lineage">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/governance/impact-analysis">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-15/2">Tabel ini dipakai siapa saja, dan datanya datang dari mana?</a>.`,
  },
  {
    id: "fabric-15-04", kind: "choice", butir: ["3.2"], domain: 3,
    prompt: `<p>You need a single place to see the latest status of pipelines, notebooks, and dataflows from several workspaces, without writing queries or setting anything up.</p><p>What should you use?</p>`,
    gist: "Satu daftar status lintas item tanpa persiapan.",
    options: ["Monitor hub", "Workspace monitoring", "Query insights", "Capacity Metrics app"], answer: 0,
    why: `Monitor hub menampilkan run dari berbagai item yang boleh kamu lihat. Workspace monitoring harus dipasang dan dikueri, query insights hanya untuk kueri SQL, dan Capacity Metrics app soal pemakaian CU.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/admin/monitoring-hub-jobs">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Monitor hub</b>.`,
  },
  {
    id: "fabric-15-05", kind: "multi", butir: ["3.1"], domain: 3,
    prompt: `<p>A colleague says that a failed Copy job run does not appear when she searches for it in the Job runs page of the Monitor hub.</p><p>Which two statements could explain this or help her find it? Each correct answer presents a complete or partial solution. Select two.</p>`,
    gist: "Kenapa pencarian kosong, dan cara menemukannya.",
    options: ["Keyword search only checks the runs already loaded on the page, so she should use the Status filter", "Copy job runs are never shown in the Monitor hub", "She only sees activities for items that she has permission to view", "She must pause the capacity before failed runs appear"], answer: [0,2],
    why: `Kotak pencarian hanya memeriksa baris yang sudah dimuat, sedangkan saringan tidak punya batasan itu. Monitor hub juga hanya menampilkan item yang izin lihatnya kamu punya. Copy job adalah jenis item yang didukung, dan capacity tidak perlu dijeda.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/admin/monitoring-hub-jobs">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/admin/monitoring-hub">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-15/3">Tadi malam jalan atau tidak? Buka satu daftar dulu</a>.`,
  },
  {
    id: "fabric-15-06", kind: "choice", butir: ["3.1"], domain: 3,
    prompt: `<p>A pipeline run has the status <b>Succeeded</b>, but one destination table was not loaded. A later activity is connected with an On completion dependency.</p><p>What should you do first?</p>`,
    gist: "Pipeline hijau tetapi tabel kosong.",
    options: ["Refresh the semantic model that reads the table", "Review the status of each activity run", "Increase the capacity SKU", "Wait for the next scheduled run"], answer: 1,
    why: `Status pipeline bisa Succeeded walaupun ada activity yang gagal, jadi periksa status tiap activity run. Refresh model tidak mengisi tabel tujuan, menaikkan SKU tidak punya dasar, dan menunggu jadwal berikutnya membiarkan data kosong.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/training/modules/monitor-fabric-items/2-understand-monitoring">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-factory/monitoring-hub-pipeline-runs">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-15/4">Pipeline bilang Succeeded, tetapi datanya tidak ada</a>.`,
  },
  {
    id: "fabric-15-07", kind: "choice", butir: ["3.1"], domain: 3,
    prompt: `<p>A pipeline failed at its third activity. The first two activities copied large tables successfully. You fix the cause and need to complete the run without copying those tables again.</p><p>What should you do?</p>`,
    gist: "Jalankan lagi tanpa mengulang yang sudah sukses.",
    options: ["Rerun the entire pipeline", "Select Run on the pipeline canvas", "Rerun from the failed activity"], answer: 2,
    why: `Rerun bisa dimulai dari activity yang gagal, sehingga dua salinan yang sudah sukses tidak diulang. Menjalankan seluruh pipeline, baik lewat rerun penuh maupun tombol Run, menyalin semuanya lagi.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/monitoring-hub-pipeline-runs">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Run history dan activity run pipeline</b>.`,
  },
  {
    id: "fabric-15-08", kind: "choice", butir: ["3.1"], domain: 3,
    prompt: `<p>An incremental Copy job writes to a lakehouse. You need to see, for each table, how many rows were inserted, updated, and deleted, together with the watermark bounds of the run.</p><p>Where should you look?</p>`,
    gist: "Rincian per tabel dari Copy job.",
    options: ["The per-table run details of the Copy job", "The Monitor replication page", "The System overview of an eventhouse", "The Capacity Metrics app"], answer: 0,
    why: `Panel Copy job (juga lewat Monitor hub) memberi rincian per tabel, termasuk batas watermark untuk incremental dan baris disisipkan, diubah, dihapus untuk tujuan lakehouse. Yang lain tidak mencatat rincian salinan seperti itu.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/monitor-copy-job">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Memantau Copy job dan Dataflow Gen2</b>.`,
  },
  {
    id: "fabric-15-09", kind: "choice", butir: ["3.1"], domain: 3,
    prompt: `<p>You need to report the number of rows and bytes processed by the recent refreshes of a Dataflow Gen2 item for many runs at once.</p><p>What should you do?</p>`,
    gist: "Baris dan byte untuk banyak refresh sekaligus.",
    options: ["Open lineage view and select the dataflow", "Download the refresh history as a CSV file", "Read the Power Query engine detailed logs", "Run impact analysis on the dataflow"], answer: 1,
    why: `Daftar Recent runs bisa diunduh sebagai CSV yang memuat baris dan byte diproses. Detailed logs adalah jejak mesin Power Query untuk diagnosis, bukan ringkasan banyak run. Lineage view dan impact analysis tidak berisi angka run.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/dataflows-gen2-monitor">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-troubleshooting-refresh-scenarios">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-15/5">Berapa baris yang benar-benar masuk?</a>.`,
  },
  {
    id: "fabric-15-10", kind: "choice", butir: ["3.1"], domain: 3,
    prompt: `<p>A Fabric capacity was paused overnight and then resumed. A mirrored database now shows replication as <b>Paused</b>.</p><p>What should you do?</p>`,
    gist: "Mirroring masih Paused setelah capacity nyala lagi.",
    options: ["Delete the mirrored database and create it again", "Wait for the next scheduled pipeline run", "Select Resume replication on the mirrored database"], answer: 2,
    why: `Setelah capacity dilanjutkan, replikasi perlu dilanjutkan sendiri dengan Resume replication. Membuat ulang mirrored database tidak perlu, dan menunggu tidak mengubah status Paused.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/mirroring/troubleshooting">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/mirroring/monitor">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Monitor replication pada mirrored database</b>.`,
  },
  {
    id: "fabric-15-11", kind: "yesno", butir: ["3.1"], domain: 3,
    prompt: `<p>You are reading the Monitor replication page of a mirrored database.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Arti angka di Monitor replication.",
    statements: ["The Rows replicated value always equals the current number of rows in the target table.", "The Last completed column shows when the mirrored table was last refreshed from the source.", "Replication status is shown both for the database and for individual tables."], answer: [false,true,true],
    why: `Rows replicated menghitung semua penerapan sisip, ubah, dan hapus, jadi bukan jumlah baris tabel. Last completed menunjukkan kapan tabel cermin terakhir disegarkan dari sumber. Status ditampilkan untuk database maupun tiap tabel.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/mirroring/monitor">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-15/6">Data dari database sumber sudah sampai mana?</a>.`,
  },
  {
    id: "fabric-15-12", kind: "choice", butir: ["3.1"], domain: 3,
    prompt: `<p>You need to chart the number of messages and bytes entering and leaving an eventstream as a whole.</p><p>What should you do?</p>`,
    gist: "Angka masuk dan keluar untuk eventstream itu sendiri.",
    options: ["Select the eventstream node and open data insights", "Select the eventstream node and open runtime logs", "Open System overview of the destination eventhouse", "Open the Spark UI of the streaming application"], answer: 0,
    why: `Node eventstream punya data insights berisi IncomingMessages, OutgoingMessages, IncomingBytes, dan OutgoingBytes. Runtime logs berisi pesan, bukan grafik; System overview milik eventhouse; dan Spark UI untuk aplikasi Spark.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/monitor">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Data insights dan runtime logs Eventstream</b>.`,
  },
  {
    id: "fabric-15-13", kind: "match", butir: ["3.1"], domain: 3,
    prompt: `<p>You monitor an eventstream. Match each requirement to the information you should review.</p><p>Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Pasangkan kebutuhan dengan yang dibaca.",
    rows: ["Events arrived but are still waiting to be processed", "Read warning and error messages with their severity", "Count events whose format could not be read", "Count errors logged by a streaming connector source"], choices: ["Backlogged input events", "Runtime logs", "Deserialization errors", "Connector Errors Logged", "OutgoingBytes"], answer: [0,1,2,3],
    why: `Event yang menumpuk menunggu diolah terlihat di Backlogged input events. Pesan bertingkat ada di runtime logs. Event yang tidak bisa dibaca bentuknya dihitung Deserialization errors. Kegagalan konektor sumber terlihat di Connector Errors Logged.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/monitor">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-15/7">Klik pengunjung masuk terus, tetapi tabelnya diam</a>.`,
  },
  {
    id: "fabric-15-14", kind: "choice", butir: ["3.1"], domain: 3,
    prompt: `<p>The System overview of an eventhouse shows no ingestion errors, but a table holds fewer rows than the source sent.</p><p>Which conclusion is correct?</p>`,
    gist: "Error nol tetapi baris kurang.",
    options: ["The source system must have sent fewer rows than it reported", "The overview reports only some ingestion errors, so compare row counts", "The table is corrupted and has to be recreated from the start"], answer: 1,
    why: `Halaman resmi menyebut hanya sebagian error ingestion yang dilaporkan di System overview, jadi angka nol bukan bukti semua data masuk. Cocokkan jumlah baris. Tidak ada dasar bahwa tabel rusak atau sumber pasti salah.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/manage-monitor-eventhouse">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>System overview Eventhouse</b>.`,
  },
  {
    id: "fabric-15-15", kind: "choice", butir: ["3.2"], domain: 3,
    prompt: `<p>Users report a slow dashboard. You are a database admin of the KQL database and need to see the queries that are <b>running right now</b>.</p><p>Which command should you run?</p>`,
    gist: "Kueri yang sedang jalan sekarang.",
    options: [`<pre><code class="kql">.show queries</code></pre>`, `<pre><code class="sql">SELECT * FROM sys.dm_exec_requests;</code></pre>`, `<pre><code class="kql">.show running queries</code></pre>`, `<pre><code class="sql">SELECT * FROM queryinsights.exec_requests_history;</code></pre>`], answer: 2,
    why: `Perintah .show running queries menampilkan kueri yang belum selesai. .show queries hanya yang sudah mencapai keadaan akhir. sys.dm_exec_requests dan queryinsights milik warehouse, bukan KQL database.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/kusto/management/show-queries-command">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>.show queries dan .show running queries</b>.`,
  },
  {
    id: "fabric-15-16", kind: "choice", butir: ["3.2"], domain: 3,
    prompt: `<p>You run the following command in a KQL database:</p><pre class="kql"><code>.show queries
| where StartedOn &gt; ago(1h)
| project StartedOn, User, Duration, State, Text
| top 10 by Duration desc</code></pre><p>What does it return?</p>`,
    gist: "Baca kueri .show.",
    options: ["Up to ten longest completed queries that started in the last hour", "The ten queries that are currently running, newest first", "All queries from the last ten hours, grouped by user", "The ten most recently started queries, regardless of duration"], answer: 0,
    why: `Sumbernya kueri yang sudah mencapai keadaan akhir, dibatasi yang mulai satu jam terakhir, lalu sepuluh yang durasinya paling panjang. Kueri yang masih jalan tidak ada di daftar itu, dan urutannya menurut durasi, bukan waktu mulai.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/kusto/management/show-queries-command">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-15/9">Kueri KQL siapa yang lambat, dan mana yang sedang jalan?</a>.`,
  },
  {
    id: "fabric-15-17", kind: "choice", butir: ["3.2"], domain: 3,
    prompt: `<p>A scheduled notebook produced wrong results last night. The notebook has been edited since. You need to see the code and parameter values that were used during that run.</p><p>What should you open?</p>`,
    gist: "Kode dan parameter saat run semalam.",
    options: ["The Resources tab of the application", "The Item snapshots of the application", "The Data tab of the application", "The current notebook editor"], answer: 1,
    why: `Item snapshots menyimpan salinan kode dan nilai parameter pada saat dijalankan. Tab Resources berisi grafik executor, tab Data berisi berkas masukan dan keluaran, dan editor hanya menunjukkan versi sekarang.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/spark-detail-monitoring">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Memantau aplikasi Spark</b>.`,
  },
  {
    id: "fabric-15-18", kind: "choice", butir: ["3.2"], domain: 3,
    prompt: `<p>A Spark application has completed. One stage appears to have a few tasks that run far longer than the rest.</p><p>What should you use to examine the duration and data size of each task?</p>`,
    gist: "Task timpang pada aplikasi yang sudah selesai.",
    options: ["The Environment tab in the Spark history server", "The Storage tab in the Spark history server", "The Stages tab in the Spark history server", "The Jobs page under Spark settings"], answer: 2,
    why: `Aplikasi yang sudah selesai dibuka lewat Spark history server, dan tab Stages menampilkan lama serta ukuran data tiap task. Environment berisi konfigurasi, Storage data di memori, dan halaman Jobs di Spark settings soal antrean workspace.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/apache-spark-history-server">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/troubleshoot-spark">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Spark UI, history server, log, dan antrean</b>.`,
  },
  {
    id: "fabric-15-19", kind: "choice", butir: ["3.2"], domain: 3,
    prompt: `<p>Several notebooks in a workspace seem to wait a long time before starting. You need to see the active and queued Spark jobs of the workspace together with CU consumption.</p><p>Where should you look?</p>`,
    gist: "Antrean job Spark satu workspace.",
    options: ["Workspace settings, Data Engineering/Science, Spark settings, Jobs", "The Item snapshots of the most recent application", "The driver log of one of the waiting applications", "The Monitor page of a warehouse in the workspace"], answer: 0,
    why: `Workspace settings, bagian Data Engineering/Science, Spark settings, Jobs, menampilkan job aktif dan antre beserta pemakaian CU. Item snapshots dan driver log hanya untuk satu aplikasi, dan halaman Monitor warehouse untuk kueri SQL.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/troubleshoot-permissions-capacity">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-15/11">Masuk ke dalam mesinnya, lalu cek antreannya</a>.`,
  },
  {
    id: "fabric-15-20", kind: "yesno", butir: ["3.2"], domain: 3,
    prompt: `<p>You are evaluating the Monitor page of a Fabric warehouse.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Aturan halaman Monitor warehouse.",
    statements: ["A user with the Contributor role can open the Monitor page.", "Canceling a query can also cancel other queries in the same SQL session.", "Completed queries can take up to 15 minutes to appear."], answer: [false,true,true],
    why: `Halaman itu hanya untuk Admin workspace. Membatalkan satu kueri juga membatalkan kueri lain di sesi SQL yang sama. Datanya bisa terlambat sampai 15 menit.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/monitor">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Halaman Monitor di warehouse</b>.`,
  },
  {
    id: "fabric-15-21", kind: "choice", butir: ["3.2"], domain: 3,
    prompt: `<p>You have the Contributor role on a workspace. You need to list the completed warehouse queries from the last 30 days that used the most CPU time.</p><p>Which query should you run?</p>`,
    gist: "Kueri paling boros CPU dalam 30 hari.",
    options: [`<pre><code class="sql">SELECT * FROM sys.dm_exec_requests
ORDER BY total_elapsed_time DESC;</code></pre>`, `<pre><code class="sql">SELECT * FROM queryinsights.exec_requests_history
ORDER BY allocated_cpu_time_ms DESC;</code></pre>`, `<pre><code class="sql">SELECT * FROM queryinsights.frequently_run_queries
ORDER BY number_of_successful_runs DESC;</code></pre>`, `<pre><code class="kql">.show queries
| top 10 by TotalCpu desc</code></pre>`], answer: 1,
    why: `exec_requests_history menyimpan permintaan selesai selama 30 hari dan bisa diurutkan menurut allocated_cpu_time_ms. sys.dm_exec_requests hanya berisi yang sedang aktif, frequently_run_queries soal seberapa sering, dan .show queries milik KQL database.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/query-insights">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Query insights</b>.`,
  },
  {
    id: "fabric-15-22", kind: "order", butir: ["3.2"], domain: 3,
    prompt: `<p>A warehouse query has been running for 25 minutes and blocks others. You are a workspace Admin. You need to find it, confirm who owns it, and stop it.</p><p>Which three actions should you perform in sequence?</p>`,
    gist: "Cari kueri lama, kenali pemiliknya, hentikan.",
    options: ["Run KILL with the session_id", "Query sys.dm_exec_requests for running requests ordered by total_elapsed_time", "Query queryinsights.exec_requests_history for the request", "Query sys.dm_exec_sessions for the login_name of that session_id", "Run KILL with the request_id"], answer: [1,3,0],
    why: `Pertama cari permintaan running yang paling lama di sys.dm_exec_requests dan catat session_id-nya, lalu lihat login_name di sys.dm_exec_sessions, lalu jalankan KILL dengan session_id. Query insights hanya berisi kueri yang sudah selesai.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/monitor-using-dmv">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Dynamic management view dan KILL</b>.`,
  },
  {
    id: "fabric-15-23", kind: "choice", butir: ["3.2"], domain: 3,
    prompt: `<p>A user with the Member role runs this query on a warehouse:</p><pre class="sql"><code>SELECT request_id, session_id, start_time, total_elapsed_time
FROM sys.dm_exec_requests
WHERE status = 'running'
ORDER BY total_elapsed_time DESC;</code></pre><p>What does the result contain?</p>`,
    gist: "DMV requests dilihat Member.",
    options: ["Running requests of all users, longest first", "A permission error, because only Admins can query it", "Only the Member's own running requests, longest first"], answer: 2,
    why: `Hanya Admin yang melihat permintaan semua pengguna. Member, Contributor, dan Viewer boleh menjalankan DMV sessions dan requests tetapi hanya melihat miliknya sendiri. Kuerinya sendiri sah, jadi tidak error.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/monitor-using-dmv">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-15/14">Ada kueri macet sekarang juga</a>.`,
  },
  {
    id: "fabric-15-24", kind: "choice", butir: ["3.3"], domain: 3,
    prompt: `<p>An Import semantic model in a workspace on a Fabric capacity must be refreshed by schedule as often as possible.</p><p>What is the maximum number of scheduled refreshes per day?</p>`,
    gist: "Batas jadwal di Fabric capacity.",
    options: ["8", "24", "48", "96"], answer: 2,
    why: `Di Premium, PPU, atau Fabric capacity jadwal bisa sampai 48 per hari. Angka 8 berlaku untuk kapasitas bersama atau Pro.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-scheduled-refresh">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Refresh history dan jadwal semantic model</b>.`,
  },
  {
    id: "fabric-15-25", kind: "yesno", butir: ["3.3"], domain: 3,
    prompt: `<p>You manage refresh notifications for an Import semantic model.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Kapan email kegagalan dikirim.",
    statements: ["By default, the model owner receives an email when a scheduled refresh fails.", "A failed on-demand refresh sends an email to the model owner.", "You can add an email address from outside your Microsoft Entra tenant as a recipient."], answer: [true,false,false],
    why: `Bawaannya pemilik menerima email saat refresh terjadwal gagal. Refresh on-demand tidak mengirim email. Penerima tambahan harus punya akun di tenant yang sama, jadi alamat luar tidak didukung.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-data">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-15/15">Semua tabel sudah benar, laporannya masih lama</a>.`,
  },
  {
    id: "fabric-15-26", kind: "multi", butir: ["3.3"], domain: 3,
    prompt: `<p>The scheduled refresh of a semantic model was disabled after repeated failures caused by an expired credential.</p><p>Which two actions should you perform? Each correct answer presents part of the solution. Select two.</p>`,
    gist: "Pulihkan jadwal yang dimatikan.",
    options: ["Wait two months for the schedule to turn on again", "Update the data source credentials", "Turn the scheduled refresh back on and apply", "Move the workspace to a larger SKU"], answer: [1,2],
    why: `Penyebabnya dibereskan dulu (kredensial), lalu jadwal dinyalakan lagi di Schedule refresh. Menunggu tidak menyalakan jadwal, dan menaikkan SKU atau membuat ulang model tidak menyentuh penyebabnya.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-scheduled-refresh">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Refresh dimatikan, batas waktu, dan error refresh</b>.`,
  },
  {
    id: "fabric-15-27", kind: "choice", butir: ["3.3"], domain: 3,
    prompt: `<p>A refresh of a large semantic model on a Fabric capacity fails with <b>Query memory limit exceeded</b>. You want to reduce the memory needed by each refresh without changing the capacity.</p><p>What should you do?</p>`,
    gist: "Refresh butuh memori terlalu besar.",
    options: ["Configure incremental refresh or refresh fewer partitions", "Add more time slots to the refresh schedule", "Increase the parallelism of the refresh", "Turn off refresh failure notifications"], answer: 0,
    why: `Incremental refresh atau refresh sebagian tabel/partisi mengecilkan pekerjaan per refresh. Menambah jadwal tidak mengurangi memori, mematikan email hanya menyembunyikan kabar, dan paralelisme yang lebih tinggi justru menambah beban memori.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-troubleshooting-refresh-scenarios">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-15/16">Jadwalnya mati sendiri</a>.`,
  },
  {
    id: "fabric-15-28", kind: "choice", butir: ["3.3"], domain: 3,
    prompt: `<p>A semantic model uses Direct Lake on SQL. You added row-level security in the SQL analytics endpoint and reports became slower.</p><p>You want queries to return an error instead of silently switching to DirectQuery. What should you configure?</p>`,
    gist: "Jangan diam-diam fallback.",
    options: ["Set DirectLakeBehavior to Automatic", "Set DirectLakeBehavior to DirectLakeOnly", "Set DirectLakeBehavior to DirectQueryOnly", "Turn off Keep your Direct Lake data up to date"], answer: 1,
    why: `DirectLakeBehavior bernilai DirectLakeOnly membuat kueri gagal saat tidak bisa memakai Direct Lake. Automatic adalah perilaku bawaan yang beralih diam-diam, DirectQueryOnly memaksa DirectQuery, dan setelan pembaruan otomatis mengurus framing.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/direct-lake-how-it-works">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Framing dan DirectQuery fallback</b>.`,
  },
  {
    id: "fabric-15-29", kind: "choice", butir: ["3.3"], domain: 3,
    prompt: `<p>You run the following DAX query against a Direct Lake on SQL model:</p><pre class="file"><code>EVALUATE TABLETRAITS()</code></pre><p>For the Sales table, the <code>DirectLakeFallbackInfo</code> column returns <b>None</b>. What does this mean?</p>`,
    gist: "Arti None di DirectLakeFallbackInfo.",
    options: ["The Sales table has never been framed", "The last refresh of the Sales table failed", "The Sales table is being read with Direct Lake", "The Sales table contains no rows"], answer: 2,
    why: `None berarti tabel itu memakai Direct Lake tanpa beralih. Nilai lain menjelaskan alasan beralih ke DirectQuery. Kolom itu tidak bicara soal refresh gagal atau data kosong.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/direct-lake-how-it-works">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-15/17">Model Direct Lake: tidak menyalin, tetapi bisa tetap basi</a>.`,
  },
  {
    id: "fabric-15-30", kind: "choice", butir: ["3.3"], domain: 3,
    prompt: `<p>A semantic model must be refreshed only after the gold tables are loaded successfully. A later activity must run only after the refresh has finished.</p><p>What should you use?</p>`,
    gist: "Refresh sesudah gold, dan tunggu sampai selesai.",
    options: ["A Semantic model refresh activity with Wait on completion enabled", "A scheduled refresh set one hour after the pipeline starts", "A Semantic model refresh activity with Wait on completion disabled", "A manual Refresh now after checking the Monitor hub"], answer: 0,
    why: `Activity Semantic model refresh dengan On success menjamin refresh terjadi setelah gold, dan Wait on completion membuat activity berikutnya menunggu. Jadwal model tidak tahu kapan pipeline selesai, dan Refresh now dijalankan tangan.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/semantic-model-refresh-activity">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Activity Semantic model refresh di pipeline</b>.`,
  },
  {
    id: "fabric-15-31", kind: "choice", butir: ["3.4"], domain: 3,
    prompt: `<p>You need to email a data team whenever a <b>scheduled</b> run of a pipeline fails. You must not modify the pipeline and must not create paid alert rules.</p><p>What should you configure?</p>`,
    gist: "Email kegagalan jadwal tanpa mengubah pipeline.",
    options: ["An Outlook activity on the On failure path", "A schedule failure notification", "A paid Activator alert rule", "A lineage view subscription"], answer: 1,
    why: `Schedule failure notification berlaku di tingkat item untuk run terjadwal dan gratis. Activity Outlook mengubah pipeline, rule Activator lewat Alerts berbayar, dan lineage view tidak mengirim apa pun.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/job-scheduler">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/admin/monitoring-hub-alerts">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Schedule failure notification, Outlook, dan Teams</b>.`,
  },
  {
    id: "fabric-15-32", kind: "choice", butir: ["3.4"], domain: 3,
    prompt: `<p>A pipeline has two copy activities. Both are connected to <b>one</b> Outlook activity by an On failure dependency. An email must be sent when <b>either</b> copy fails, but no email arrives when only one fails.</p><p>What should you do?</p>`,
    gist: "Email harus terkirim kalau salah satu gagal.",
    options: ["Increase the retry count of both copy activities", "Change both dependencies to On success", "Use a separate Outlook activity for each copy activity", "Add a semantic model refresh before the email"], answer: 2,
    why: `Semua syarat ke satu activity harus terpenuhi, jadi email hanya terkirim kalau keduanya gagal. Buat satu activity Outlook untuk tiap copy. Retry atau refresh tidak mengubah aturan ketergantungan.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/outlook-activity">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-15/19">Bagaimana supaya aku tahu sebelum Bu Ratna?</a>.`,
  },
  {
    id: "fabric-15-33", kind: "choice", butir: ["3.4"], domain: 3,
    prompt: `<p>A notebook must run whenever a new file is created in a folder of a lakehouse.</p><p>Which event source should the Activator rule use?</p>`,
    gist: "Berkas baru memicu notebook.",
    options: ["OneLake events", "Job events", "Semantic model refresh history", "Capacity Metrics app"], answer: 0,
    why: `OneLake events memancarkan FileCreated saat berkas dibuat atau diperbarui. Job events soal status job, refresh history hanya catatan, dan metrik capacity soal pemakaian CU.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-hub/explore-fabric-onelake-events">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Activator, job events, dan OneLake events</b>.`,
  },
  {
    id: "fabric-15-34", kind: "match", butir: ["3.4"], domain: 3,
    prompt: `<p>Match each requirement to the most suitable feature.</p><p>Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Pasangkan kebutuhan dengan fitur alert.",
    rows: ["Email when a scheduled pipeline run fails", "Post to a Teams channel when a semantic model refresh succeeds", "Run a cleanup notebook after a job fails", "Email admins when capacity usage crosses a threshold"], choices: ["Schedule failure notification", "Activator rule", "Alert on Capacity Overview Events", "Capacity Metrics app", "Lineage view"], answer: [0,1,1,2],
    why: `Email sederhana saat jadwal gagal cukup dengan notifikasi jadwal. Pesan ke channel Teams saat refresh sukses butuh Activator. Menjalankan notebook setelah gagal juga Activator. Ambang pemakaian capacity memakai Capacity Overview Events.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/training/modules/monitor-fabric-items/4-take-action-with-activator">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/enterprise/throttling">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-15/20">Kabar yang lebih pintar: dengarkan kejadiannya</a>.`,
  },
  {
    id: "fabric-15-35", kind: "multi", butir: ["3.4"], domain: 3,
    prompt: `<p>You plan to create an Activator-based alert rule from the Job runs page of the Monitor hub.</p><p>Which two requirements must be met? Each correct answer presents part of the solution. Select two.</p>`,
    gist: "Syarat alert berbayar dari Monitor hub.",
    options: ["Workspace monitoring is enabled for the workspace", "You are a capacity admin", "You have the Owner or Contributor role on the workspace", "The job has been started manually at least once"], answer: [0,2],
    why: `Alert berbasis Activator dari Monitor hub mensyaratkan workspace monitoring aktif dan peran Owner atau Contributor di workspace. Menjadi capacity admin tidak disyaratkan, dan job tidak harus dijalankan manual.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/admin/monitoring-hub-alerts">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-15/20">Kabar yang lebih pintar: dengarkan kejadiannya</a>.`,
  },
  {
    id: "fabric-15-36", kind: "choice", butir: ["3.4"], domain: 3,
    prompt: `<p>You use this query in an alert:</p><pre class="kql"><code>ItemJobEventLogs
| extend SecondsAgo = datetime_diff('second', now(), ingestion_time())
| where JobType == 'Pipeline' and JobStatus == 'Failed'
| where SecondsAgo &lt;= 540</code></pre><p>Which rows does it return?</p>`,
    gist: "Baca kueri alert.",
    options: ["Failed pipeline runs whose log records arrived in the last 9 minutes", "Failed pipeline runs that lasted longer than 540 seconds", "All pipeline runs, of any status, from the last 540 minutes", "Failed jobs of every item type from the last 9 minutes"], answer: 0,
    why: `datetime_diff menghitung detik sejak baris log masuk, lalu yang tersisa hanya pipeline yang gagal dengan umur paling lama 540 detik, yaitu 9 menit. Bukan 540 menit, bukan yang berdurasi panjang.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/workspace-monitoring">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-15/21">Log semua item dalam satu database yang bisa dikueri</a>.`,
  },
  {
    id: "fabric-15-37", kind: "choice", butir: ["3.2"], domain: 3,
    prompt: `<p>Workspace monitoring is enabled. You need the number of failed activity runs per pipeline and activity for the last day. You start with:</p><pre class="kql"><code>FabricDataPipelinesActivityRunsLogs
| where Timestamp &gt; ago(1d)
| where Status == "Failed"</code></pre><p>Which line should you add?</p>`,
    gist: "Lengkapi kueri hitung activity gagal.",
    options: [`<pre><code class="kql">| project ItemName, ActivityName</code></pre>`, `<pre><code class="kql">| summarize count() by ItemName, ActivityName</code></pre>`, `<pre><code class="kql">| take 10</code></pre>`, `<pre><code class="kql">| sort by ItemName asc</code></pre>`], answer: 1,
    why: `summarize count() by ItemName, ActivityName menghitung baris per pasangan pipeline dan activity. project hanya memilih kolom, take mengambil sembarang baris, dan sort tidak menghitung.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/workspace-monitoring">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-15/21">Log semua item dalam satu database yang bisa dikueri</a>.`,
  },
  {
    id: "fabric-15-38", kind: "multi", butir: ["3.1"], domain: 3,
    prompt: `<p>You plan to use workspace monitoring to analyze ingestion failures of pipelines with KQL.</p><p>Which two statements are true? Each correct answer presents a complete statement. Select two.</p>`,
    gist: "Fakta workspace monitoring.",
    options: ["Events that occurred before data collection was turned on are not backfilled", "Data collection starts automatically as soon as the Monitoring Item is created", "Users with the Contributor role can query the monitoring database", "The retention of 30 days cannot be changed"], answer: [0,2],
    why: `Data hanya terkumpul sejak pengumpulan dinyalakan, tanpa pengisian mundur. Untuk mengueri dibutuhkan peran Contributor ke atas atau database yang dibagikan. Item baru tidak otomatis mengumpulkan data, dan masa simpan 30 hari bisa diubah.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/workspace-monitoring-overview">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/enable-workspace-monitoring">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Workspace monitoring dan KQL</b>.`,
  },
  {
    id: "fabric-15-39", kind: "match", butir: ["3.2"], domain: 3,
    prompt: `<p>Match each operation to how Fabric classifies and smooths it.</p><p>Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Interactive atau background.",
    rows: ["A user opens a Power BI report", "A user runs a notebook manually", "A scheduled semantic model refresh", "A T-SQL query on a warehouse"], choices: ["Interactive, smoothed over 5 to 64 minutes", "Background, smoothed over 24 hours"], answer: [0,1,1,1],
    why: `Membuka laporan adalah interactive dan dicicil 5 sampai 64 menit. Refresh model, notebook yang dijalankan manual, dan kueri warehouse tergolong background dan dicicil 24 jam.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/enterprise/fabric-operations">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/enterprise/throttling">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>CU, interactive, background, bursting, smoothing</b>.`,
  },
  {
    id: "fabric-15-40", kind: "choice", butir: ["3.2"], domain: 3,
    prompt: `<p>A capacity has used about 2 hours of its future capacity. A user opens a report, and a scheduled pipeline is about to start.</p><p>What happens?</p>`,
    gist: "Kelebihan 2 jam: apa yang ditolak.",
    options: ["Both the report and the pipeline are rejected", "The report is delayed 20 seconds and the pipeline is rejected", "The report is rejected and the pipeline can still run", "Both run normally because smoothing covers the usage"], answer: 2,
    why: `Antara 60 menit dan 24 jam, permintaan interactive ditolak, sedangkan background masih mulai dan jalan. Tunda 20 detik berlaku pada rentang 10 sampai 60 menit, dan semua ditolak hanya setelah lewat 24 jam.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/enterprise/throttling">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-15/23">Capacity direm: apa yang ditolak, dan bagaimana diberi tahu</a>.`,
  },
  {
    id: "fabric-15-41", kind: "choice", butir: ["3.4"], domain: 3,
    prompt: `<p>Capacity administrators want to receive an email when capacity usage passes a threshold.</p><p>What should they use?</p>`,
    gist: "Email saat capacity lewat ambang.",
    options: ["An alert built on Capacity Overview Events", "A subscription in the Capacity Metrics app", "A schedule failure notification", "A query insights view"], answer: 0,
    why: `Capacity Metrics app hanya untuk dibaca dan tidak mengirim alert. Pemberitahuan dibuat dari Capacity Overview Events di Real-Time hub. Notifikasi jadwal soal kegagalan item, dan query insights soal kueri.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/enterprise/throttling">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Throttling dan Capacity Metrics app</b>.`,
  },
  {
    id: "fabric-15-42", kind: "choice", butir: ["3.2"], domain: 3,
    prompt: `<p>You need to find which items consumed the most capacity units at a specific peak yesterday.</p><p>What should you use?</p>`,
    gist: "Item mana yang memakan CU di puncak kemarin.",
    options: ["Monitor hub", "Lineage view", "Eventstream runtime logs", "Capacity Metrics app"], answer: 3,
    why: `Capacity Metrics app punya halaman Compute dan Timepoint yang merinci pemakaian per item. Monitor hub menunjukkan status, lineage view aliran data, dan runtime logs pesan Eventstream.
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/enterprise/metrics-app">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-15/23">Capacity direm: apa yang ditolak, dan bagaimana diberi tahu</a>.`,
  },
];
