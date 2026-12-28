// Soal bab fabric-10, gaya ujian DP-700. Soalnya buatan sendiri, bukan soal ujian asli. Id dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
  {
    id: "fabric-10-01", kind: "choice", butir: ["2.3"], domain: 2,
    prompt: `<p>TokoKita couriers record deliveries on mobile devices. A device can be offline for several minutes and sends the record later.</p><p>A report must count deliveries in the periods in which the parcels were actually handed over.</p><p>Which timestamp should the windowed aggregation use?</p>`,
    gist: "Kurir bisa offline, dan laporan harus sesuai jam paket diserahkan. Cap waktu mana yang dipakai?",
    options: ["The time at which the eventstream received the record", "The event time that the device wrote into the record", "The time at which the processing engine read the record", "The time at which the eventstream was last published"], answer: 1,
    why: `<p>Petunjuknya: “actually handed over”. Yang ditanya jam kejadian.</p><p><b>Jawabannya: event time yang ditulis perangkat.</b></p><ul><li><b>Jam eventstream menerima record</b>: itu arrival time, bisa beberapa menit setelah penyerahan.</li><li><b>Jam mesin membaca record</b>: itu processing time, malah lebih belakangan.</li><li><b>Jam eventstream terakhir di-Publish</b>: tidak ada hubungannya dengan satu pengantaran.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/stream-analytics-query/time-skew-policies-azure-stream-analytics">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Event time, ingestion time, dan processing time</b>.`,
  },
  {
    id: "fabric-10-02", kind: "choice", butir: ["2.3"], domain: 2,
    prompt: `<p>A streaming query sets its watermark to the largest event time that it has seen minus 10 minutes.</p><p>The largest event time that the query has seen is 14:45. A new event arrives that has an event time of 14:37.</p><p>How is the new event treated?</p>`,
    gist: "Watermark = event time terbesar dikurangi 10 menit. Event time terbesar 14.45, datang event 14.37. Diapakan?",
    options: ["It is within the tolerance, because the watermark is at 14:35.", "It is discarded, because its event time is older than 14:45.", "It is held in a control table until the next incremental load.", "It is counted by its arrival time instead of its event time."], answer: 0,
    why: `<p>Petunjuknya: hitung watermark, yaitu 14.45 dikurangi 10 menit = 14.35.</p><p><b>Jawabannya: event itu masih di dalam toleransi.</b> 14.37 lebih baru daripada 14.35.</p><ul><li><b>Dibuang karena lebih tua dari 14.45</b>: batasnya watermark, bukan event time terbesar.</li><li><b>Ditahan di control table</b>: itu pola incremental load, bukan streaming.</li><li><b>Dihitung menurut waktu tiba</b>: kueri yang memakai event time tetap memakai event time.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/structured-streaming-stateful-processing">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/azure/stream-analytics/stream-analytics-time-handling">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Watermark di streaming</b>.`,
  },
  {
    id: "fabric-10-03", kind: "yesno", butir: ["2.3"], domain: 2,
    prompt: `<p>Sensors send readings to an eventstream. Some readings are delayed by network problems.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Tiga pernyataan tentang event yang tidak berurutan dan terlambat.",
    statements: ["An event that arrives after an event that occurred later than it is an out-of-order event.", "If a count uses arrival time, a network delay can move an event into a different time period.", "Using event time guarantees that no results need to wait for delayed events."], answer: [true,true,false],
    why: `<ul><li><b>Tiba setelah event yang terjadi belakangan = out-of-order: Yes.</b> Urutan tibanya tidak sama dengan urutan kejadiannya.</li><li><b>Waktu tiba bisa memindahkan event ke rentang lain: Yes.</b> Rentang ditentukan jam sampai, jadi keterlambatan jaringan mengubah letaknya.</li><li><b>Event time menjamin tidak perlu menunggu: No.</b> Justru dengan event time mesin harus menunggu catatan yang terlambat.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/stream-analytics-query/time-skew-policies-azure-stream-analytics">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Out-of-order event dan late event</b>.`,
  },
  {
    id: "fabric-10-04", kind: "choice", butir: ["2.19"], domain: 2,
    prompt: `<p>You have an eventstream named ES1 that receives order events.</p><p>You need to calculate the total order amount every 10 minutes. Each event must be counted in exactly one result, and the time ranges must not overlap.</p><p>Which type of window should you use?</p>`,
    gist: "Total tiap 10 menit, tiap event sekali, tanpa tumpang tindih.",
    options: ["Hopping window", "Sliding window", "Tumbling window", "Session window"], answer: 2,
    why: `<p>Petunjuknya: “exactly one result” dan “must not overlap”.</p><p><b>Jawabannya: tumbling window.</b></p><ul><li><b>Hopping window</b>: bisa tumpang tindih sehingga satu event dihitung beberapa kali.</li><li><b>Sliding window</b>: melapor saat isi berubah, bukan tiap 10 menit.</li><li><b>Session window</b>: panjangnya mengikuti jeda antar-event, bukan 10 menit tetap.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/azure/stream-analytics/stream-analytics-window-functions">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Tumbling window</b>.`,
  },
  {
    id: "fabric-10-05", kind: "choice", butir: ["2.19"], domain: 2,
    prompt: `<p>You run the following query on click events that have event times of 09:01:00, 09:04:00, 09:05:00, 09:06:00 and 09:10:00.</p><pre class="sql"><code>SELECT System.Timestamp() AS WindowEnd, COUNT(*) AS clicks
INTO Output1
FROM Input1 TIMESTAMP BY event_time
GROUP BY TumblingWindow(minute, 5)</code></pre><p>What is the count for the window that ends at 09:05?</p>`,
    gist: "Berapa hitungan untuk window yang berakhir 09.05?",
    options: ["1", "2", "3", "4"], answer: 2,
    why: `<p>Petunjuknya: window yang berakhir 09.05 adalah (09.00, 09.05]. Jam mulai tidak ikut, jam akhir ikut.</p><p><b>Jawabannya: 3</b>, yaitu 09.01, 09.04, dan 09.05.</p><ul><li><b>1</b>: ini kalau hanya event tepat di jam akhir yang dihitung.</li><li><b>2</b>: ini kalau 09.05 dianggap masuk window berikutnya.</li><li><b>4</b>: ini kalau 09.06 juga dimasukkan, padahal sudah lewat batas akhir.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/stream-analytics-query/hopping-window-azure-stream-analytics">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/azure/stream-analytics/stream-analytics-window-functions">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-10/4">Berapa klik keranjang tiap 5 menit?</a>.`,
  },
  {
    id: "fabric-10-06", kind: "match", butir: ["2.19"], domain: 2,
    prompt: `<p>You need to complete a query that reports, every 2 minutes, the number of failed payments during the previous 15 minutes, based on the time of the payment.</p><pre class="sql"><code>SELECT System.Timestamp() AS WindowEnd, COUNT(*) AS failures
INTO Output1
FROM Input1 [1] event_time
GROUP BY [2](minute, [3], [4])</code></pre><p>How should you complete the query? Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Lengkapi kueri: tiap 2 menit, hitung pembayaran gagal 15 menit terakhir menurut jam bayar.",
    rows: ["[1]", "[2]", "[3]", "[4]"], choices: ["TIMESTAMP BY", "ORDER BY", "HoppingWindow", "TumblingWindow", "15", "2"], answer: [0,2,4,5],
    why: `<p>Petunjuknya: dua angka waktu, “every 2 minutes” dan “previous 15 minutes”.</p><ul><li><b>TIMESTAMP BY</b>: membuat window memakai jam bayar, bukan waktu tiba.</li><li><b>ORDER BY</b>: tidak menetapkan jam event.</li><li><b>HoppingWindow</b>: punya ukuran dan lompatan yang terpisah.</li><li><b>TumblingWindow</b>: cuma punya satu angka.</li><li><b>15</b> ditulis lebih dulu (ukuran), <b>2</b> sesudahnya (lompatan).</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/stream-analytics-query/hopping-window-azure-stream-analytics">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Hopping window</b>.`,
  },
  {
    id: "fabric-10-07", kind: "choice", butir: ["2.19"], domain: 2,
    prompt: `<p>You need to raise a result as soon as more than five sign-in failures occur within any 10-minute period. Results must be produced only when the content of the period changes.</p><p>Which function should you use in the GROUP BY clause?</p>`,
    gist: "Hasil keluar begitu lebih dari 5 gagal dalam 10 menit, hanya saat isinya berubah.",
    options: ["TumblingWindow(minute, 10)", "HoppingWindow(minute, 10, 10)", "SessionWindow(minute, 10, 60)", "SlidingWindow(minute, 10)"], answer: 3,
    why: `<p>Petunjuknya: “only when the content of the period changes”.</p><p><b>Jawabannya: SlidingWindow(minute, 10).</b> Ditambah HAVING COUNT(*) &gt; 5.</p><ul><li><b>TumblingWindow(minute, 10)</b>: hanya melapor tiap 10 menit, dan lonjakan yang melintasi batas terpecah.</li><li><b>HoppingWindow(minute, 10, 10)</b>: ukuran sama dengan lompatan, jadi sama dengan tumbling.</li><li><b>SessionWindow(minute, 10, 60)</b>: mengelompokkan sampai ada jeda, bukan 10 menit terakhir.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/stream-analytics-query/sliding-window-azure-stream-analytics">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Sliding window</b>.`,
  },
  {
    id: "fabric-10-08", kind: "choice", butir: ["2.19"], domain: 2,
    prompt: `<p>A query uses the following clause on the clicks of a single user.</p><pre class="sql"><code>GROUP BY SessionWindow(minute, 5, 60)</code></pre><p>The clicks have event times of 10:00, 10:03, 10:07, 10:15 and 10:16.</p><p>How many session windows are produced?</p>`,
    gist: "Timeout 5 menit. Klik 10.00, 10.03, 10.07, 10.15, 10.16. Jadi berapa sesi?",
    options: ["1", "2", "3", "5"], answer: 1,
    why: `<p>Petunjuknya: angka pertama 5 adalah timeout. Cari jeda yang lebih dari 5 menit.</p><p><b>Jawabannya: 2.</b> Jedanya 3, 4, 8, dan 1 menit. Hanya jeda 8 menit yang memutus, jadi sesi pertama berisi 10.00, 10.03, 10.07 dan sesi kedua 10.15, 10.16.</p><ul><li><b>1</b>: ini kalau angka 60 dikira timeout.</li><li><b>3</b>: ini kalau jeda 4 menit juga dianggap memutus.</li><li><b>5</b>: ini kalau tiap klik dikira membuka window sendiri.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/stream-analytics-query/session-window-azure-stream-analytics">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Session window</b>.`,
  },
  {
    id: "fabric-10-09", kind: "match", butir: ["2.19"], domain: 2,
    prompt: `<p>You are designing stream processing for click events.</p><p>You need to choose a window type for each requirement. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Cocokkan empat kebutuhan dengan jenis window.",
    rows: ["Every minute, report the number of clicks during the previous five minutes.", "Group the clicks of each user into visits that end after 30 minutes without a click.", "Produce a count only when an event enters or leaves the last 10 minutes.", "Group events that have exactly the same timestamp."], choices: ["Tumbling window", "Hopping window", "Sliding window", "Session window", "Snapshot window"], answer: [1,3,2,4],
    why: `<ul><li><b>Tiap menit, lima menit terakhir</b>: hopping window.</li><li><b>Kunjungan yang berakhir setelah 30 menit diam</b>: session window.</li><li><b>Hanya saat ada event masuk atau keluar</b>: sliding window.</li><li><b>Cap waktu persis sama</b>: snapshot window.</li><li><b>Tumbling window</b> tidak dipakai, karena tidak tumpang tindih, tidak mengikuti jeda, dan tidak menunggu perubahan isi.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/azure/stream-analytics/stream-analytics-window-functions">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Memilih jenis window</b>.`,
  },
  {
    id: "fabric-10-10", kind: "choice", butir: ["2.19"], domain: 2,
    prompt: `<p>You need one query that counts events in 5-minute, 15-minute and 60-minute tumbling windows. Each output row must identify the window definition that produced it.</p><p>What should you use?</p>`,
    gist: "Satu kueri, tiga ukuran window, tiap baris tahu asalnya.",
    options: ["Windows() with a Window() ID for each definition, and System.Window().Id", "Three TumblingWindow() functions listed directly in the same GROUP BY clause", "A SlidingWindow() of 60 minutes with a HAVING clause for each of the sizes", "A snapshot window that groups the events by System.Timestamp() only"], answer: 0,
    why: `<p>Petunjuknya: “one query” dan “identify the window definition”.</p><p><b>Jawabannya: Windows() dengan ID per definisi, dibaca lewat System.Window().Id.</b></p><ul><li><b>Tiga TumblingWindow() berderet di GROUP BY</b>: beberapa window harus dibungkus Windows().</li><li><b>SlidingWindow 60 menit dengan HAVING</b>: HAVING menyaring hasil, tidak membuat ukuran window baru.</li><li><b>Snapshot dengan System.Timestamp()</b>: hanya mengelompokkan jam yang sama persis.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/stream-analytics-query/windows-azure-stream-analytics">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Snapshot window dan fungsi Windows()</b>.`,
  },
  {
    id: "fabric-10-11", kind: "yesno", butir: ["2.19"], domain: 2,
    prompt: `<p>You use a session window that has a timeout of 5 minutes, a maximum duration of 10 minutes and a partition key of user_id.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Tiga pernyataan tentang session window.",
    statements: ["Each user_id gets its own session windows.", "A session window can never last longer than exactly 10 minutes.", "A quiet period with no events produces no output."], answer: [true,false,true],
    why: `<ul><li><b>Tiap user_id punya window sendiri: Yes.</b> Itu gunanya kunci partisi.</li><li><b>Tidak pernah lebih dari tepat 10 menit: No.</b> Durasi maksimum hanya diperiksa di titik berjarak 10 menit, jadi panjangnya bisa sampai dua kali.</li><li><b>Masa sepi tidak menghasilkan apa-apa: Yes.</b> Window baru dimulai saat ada event.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/stream-analytics-query/session-window-azure-stream-analytics">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-10/7">Satu kunjungan belanja selesai kalau pembelinya diam</a>.`,
  },
  {
    id: "fabric-10-12", kind: "choice", butir: ["2.16"], domain: 2,
    prompt: `<p>User1 edits an eventstream named ES1 and adds a Filter operator. User1 closes the browser without publishing.</p><p>What happens to the events that ES1 processes?</p>`,
    gist: "Filter ditambahkan tapi tidak di-Publish. Apa yang terjadi?",
    options: ["The filter applies only to new events", "The events flow according to the last published design", "The eventstream stops until the filter is published", "The events are stored and filtered at the next publish"], answer: 1,
    why: `<p>Petunjuknya: “without publishing”.</p><p><b>Jawabannya: event mengalir menurut rancangan yang terakhir di-Publish.</b></p><ul><li><b>Filter berlaku untuk event baru</b>: perubahan belum berjalan sama sekali.</li><li><b>Eventstream berhenti</b>: menyunting tidak menghentikan aliran.</li><li><b>Disimpan lalu disaring saat Publish</b>: tidak ada perilaku seperti itu di Edit mode.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/process-events-using-event-processor-editor">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Eventstream: source, default stream, Edit mode, Publish, Live view</b>.`,
  },
  {
    id: "fabric-10-13", kind: "match", butir: ["2.16"], domain: 2,
    prompt: `<p>You need to select an eventstream source for each requirement. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Pilih source untuk tiap kebutuhan.",
    rows: ["React when a file is created in a lakehouse in OneLake.", "Stream row-level changes from a PostgreSQL database.", "Read messages from an Azure Service Bus queue.", "Capture when an item in a workspace is deleted."], choices: ["Fabric OneLake events", "PostgreSQL Database CDC", "Azure Service Bus", "Fabric workspace item events", "Azure Blob Storage events"], answer: [0,1,2,3],
    why: `<ul><li><b>Berkas dibuat di OneLake</b>: Fabric OneLake events.</li><li><b>Perubahan baris PostgreSQL</b>: PostgreSQL Database CDC.</li><li><b>Antrean Service Bus</b>: Azure Service Bus.</li><li><b>Item workspace dihapus</b>: Fabric workspace item events.</li><li><b>Azure Blob Storage events</b> tidak dipakai: itu untuk blob di Azure Storage.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/overview">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Source Eventstream</b>.`,
  },
  {
    id: "fabric-10-14", kind: "choice", butir: ["2.16"], domain: 2,
    prompt: `<p>You add an Azure SQL Database CDC source to an eventstream. The database is publicly accessible, and change data capture is enabled on the database and the tables.</p><p>The connection fails when you configure it to sign in with a Microsoft Entra ID account.</p><p>What should you do?</p>`,
    gist: "Source CDC Azure SQL gagal saat pakai Entra ID. Apa yang dilakukan?",
    options: ["Enable mirroring on the database", "Use Basic authentication with a user name and password", "Set the snapshot mode to NoData", "Deploy streaming virtual network injection"], answer: 1,
    why: `<p>Petunjuknya: gagalnya saat masuk dengan Entra ID.</p><p><b>Jawabannya: pakai autentikasi Basic.</b> Saat ini source ini hanya mendukung Basic.</p><ul><li><b>Mirroring</b>: justru tidak boleh diaktifkan di database yang sama.</li><li><b>Snapshot mode NoData</b>: mengatur penyalinan isi awal, bukan cara masuk.</li><li><b>Virtual network injection</b>: untuk database di jaringan privat, padahal database ini publik.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/add-source-azure-sql-database-change-data-capture">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-10/12">Perubahan status pesanan harus mengalir sendiri</a>.`,
  },
  {
    id: "fabric-10-15", kind: "order", butir: ["2.3"], domain: 2,
    prompt: `<p>You need to stream changes from the dbo.orders table in an Azure SQL database into an eventstream.</p><p>Which three actions should you perform in sequence?</p>`,
    gist: "Urutan menyiapkan CDC lalu source eventstream.",
    options: ["Run sys.sp_cdc_enable_table for dbo.orders.", "Run sys.sp_cdc_enable_db in the database.", "Add the Azure SQL DB (CDC) source and publish the eventstream.", "Enable mirroring on the database.", "Create a materialized lake view on the orders table."], answer: [1,0,2],
    why: `<p><b>Urutan: nyalakan CDC di database, nyalakan di tabel, lalu tambah source dan Publish.</b></p><ul><li><b>sp_cdc_enable_db</b>: harus lebih dulu, baru tabel bisa dinyalakan.</li><li><b>sp_cdc_enable_table</b>: per tabel.</li><li><b>Tambah source dan Publish</b>: setelah database siap.</li><li><b>Mirroring</b>: tidak boleh diaktifkan di database ini.</li><li><b>Materialized lake view</b>: tidak ada hubungannya dengan mengalirkan perubahan.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/add-source-azure-sql-database-change-data-capture">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Source Azure SQL Database CDC</b>.`,
  },
  {
    id: "fabric-10-16", kind: "multi", butir: ["2.16"], domain: 2,
    prompt: `<p>You configure table selection for an Azure SQL Database CDC source. You need to capture the changes of only the dbo.sales and dbo.returns tables.</p><p>Each correct answer presents a complete solution. Select two.</p>`,
    gist: "Hanya dbo.sales dan dbo.returns. Pilih dua cara yang benar.",
    options: ["Enter dbo.sales,dbo.returns as the table names", "Select All tables (Includes all future new tables)", "Enter dbo\\.(sales|returns) as a regular expression", "Set the snapshot mode to InitialOnly"], answer: [0,2],
    why: `<p>Petunjuknya: “only” dua tabel.</p><p><b>Jawabannya: daftar nama dipisah koma, atau pola dbo\\.(sales|returns).</b></p><ul><li><b>All tables</b>: ikut mengambil semua tabel lain, termasuk yang baru.</li><li><b>InitialOnly</b>: mengatur penyalinan awal tanpa perubahan berikutnya, bukan pemilihan tabel.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/add-source-azure-sql-database-change-data-capture">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-10/12">Perubahan status pesanan harus mengalir sendiri</a>.`,
  },
  {
    id: "fabric-10-17", kind: "choice", butir: ["2.16"], domain: 2,
    prompt: `<p>A custom application must send events to an eventstream by using the Apache Kafka protocol and a connection key.</p><p>What should you add to the eventstream?</p>`,
    gist: "Aplikasi sendiri kirim event dengan protokol Kafka dan kunci.",
    options: ["An Apache Kafka source", "A custom endpoint source", "A custom endpoint destination", "A custom stream connector"], answer: 1,
    why: `<p>Petunjuknya: “custom application must send” dan “connection key”.</p><p><b>Jawabannya: custom endpoint source.</b> Ia menyediakan endpoint Kafka beserta kuncinya.</p><ul><li><b>Apache Kafka source</b>: untuk menarik dari cluster Kafka yang sudah ada.</li><li><b>Custom endpoint destination</b>: untuk aplikasi yang membaca, bukan mengirim.</li><li><b>Custom stream connector</b>: penghubung Kafka Connect yang kamu unggah untuk menarik data.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/add-source-custom-app">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Custom endpoint</b>.`,
  },
  {
    id: "fabric-10-18", kind: "choice", butir: ["2.16"], domain: 2,
    prompt: `<p>An eventstream has two inputs. Input A has the fields user_id, event_type and url. Input B has the fields user_id, event_type and device_model. The shared fields have the same data types.</p><p>You connect both inputs to a Union operator.</p><p>Which fields are in the output?</p>`,
    gist: "Union dua input yang field-nya beda sebagian. Keluarnya field apa?",
    options: ["user_id, event_type, url and device_model", "user_id and event_type only", "url and device_model only", "user_id, event_type and url only"], answer: 1,
    why: `<p>Petunjuknya: operator Union.</p><p><b>Jawabannya: user_id dan event_type saja.</b> Union hanya mempertahankan field yang nama dan tipenya sama.</p><ul><li><b>Keempat field</b>: field yang tidak cocok tidak diisi null, tapi dibuang.</li><li><b>url dan device_model saja</b>: justru itu yang dibuang.</li><li><b>Mengikuti input pertama</b>: urutan input tidak menentukan field.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/process-events-using-event-processor-editor">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Operator tanpa kode: Filter, Manage fields, Aggregate, Group by, Union, Expand, Join</b>.`,
  },
  {
    id: "fabric-10-19", kind: "yesno", butir: ["2.16"], domain: 2,
    prompt: `<p>You plan to add a SQL operator to an eventstream.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Tiga pernyataan tentang batasan SQL operator.",
    statements: ["An eventstream whose name contains an underscore is compatible with SQL operators.", "One SQL operator can write to more than one output by using multiple SELECT INTO statements.", "Without TIMESTAMP BY, the SQL operator processes events by arrival time."], answer: [false,true,true],
    why: `<ul><li><b>Nama dengan garis bawah: No.</b> Garis bawah dan titik tidak cocok dengan SQL operator.</li><li><b>Beberapa output: Yes.</b> Satu SELECT INTO untuk tiap output.</li><li><b>Bawaan waktu tiba: Yes.</b> TIMESTAMP BY yang memindahkannya ke event time.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/process-events-using-sql-code-editor">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>SQL operator</b>.`,
  },
  {
    id: "fabric-10-20", kind: "match", butir: ["2.19"], domain: 2,
    prompt: `<p>A SQL operator must count purchases per product in non-overlapping 5-minute periods, based on the time of the purchase.</p><pre class="sql"><code>SELECT System.Timestamp() AS WindowEnd, product_id, COUNT(*) AS purchases
INTO Output1
FROM Input1 [1] event_time
WHERE event_type = 'purchase'
GROUP BY product_id, [2](minute, 5)</code></pre><p>How should you complete the query? Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Lengkapi kueri hitungan pembelian per 5 menit menurut jam beli.",
    rows: ["[1]", "[2]"], choices: ["TIMESTAMP BY", "ORDER BY", "TumblingWindow", "SlidingWindow", "SessionWindow"], answer: [0,2],
    why: `<ul><li><b>TIMESTAMP BY</b>: menetapkan event_time sebagai jam event.</li><li><b>ORDER BY</b>: tidak menetapkan jam event.</li><li><b>TumblingWindow</b>: periode tetap tanpa tumpang tindih.</li><li><b>SlidingWindow</b>: melapor saat isi berubah, bukan per periode.</li><li><b>SessionWindow</b>: butuh timeout dan durasi maksimum, dan panjangnya mengikuti jeda.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/process-events-using-sql-code-editor">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-10/15">Kalau kotak-kotak bawaan tidak cukup</a>.`,
  },
  {
    id: "fabric-10-21", kind: "choice", butir: ["2.16"], domain: 2,
    prompt: `<p>You filter an eventstream to keep only purchase events. The filtered events must be sent to several destinations and must be discoverable in Real-Time hub.</p><p>What should you create after the Filter operator?</p>`,
    gist: "Hasil Filter ke banyak tujuan dan terlihat di Real-Time hub.",
    options: ["A second default stream", "A derived stream", "A custom endpoint source", "A data connection"], answer: 1,
    why: `<p>Petunjuknya: “several destinations” dan “discoverable in Real-Time hub”.</p><p><b>Jawabannya: derived stream.</b></p><ul><li><b>Default stream kedua</b>: default stream dibuat otomatis untuk event mentah, bukan hasil filter.</li><li><b>Custom endpoint source</b>: titik untuk mengirim event masuk.</li><li><b>Data connection</b>: sambungan eventhouse pada direct ingestion.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/create-default-derived-streams">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Derived stream</b>.`,
  },
  {
    id: "fabric-10-22", kind: "order", butir: ["2.16"], domain: 2,
    prompt: `<p>You have an Azure event hub that receives click events. You need to use a new eventstream to store only purchase events in a table in an eventhouse.</p><p>Which three actions should you perform in sequence?</p>`,
    gist: "Urutan: source, Filter, destinasi Eventhouse yang mengolah dulu.",
    options: ["Add a Filter operator that keeps purchase events.", "Add an Azure Event Hubs source to the eventstream.", "Add an Eventhouse destination that uses Event processing before ingestion, and publish.", "Add an Eventhouse destination that uses Direct ingestion on the default stream.", "Add a custom endpoint destination to the default stream."], answer: [1,0,2],
    why: `<p><b>Urutan: source Event Hubs, operator Filter, lalu destinasi Eventhouse dengan pengolahan dulu dan Publish.</b></p><ul><li><b>Direct ingestion di default stream</b>: semua event masuk, bukan hanya purchase.</li><li><b>Custom endpoint</b>: tidak diperlukan untuk menyimpan ke eventhouse.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/add-destination-kql-database">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Destination Eventhouse: direct ingestion dan event processing before ingestion</b>.`,
  },
  {
    id: "fabric-10-23", kind: "choice", butir: ["2.3"], domain: 2,
    prompt: `<p>An eventstream has an Eventhouse destination that uses Direct ingestion. You now need to aggregate the events before they are stored.</p><p>What should you do?</p>`,
    gist: "Destinasi direct ingestion, sekarang harus diringkas dulu.",
    options: ["Change the ingestion mode of the existing destination", "Add an operator and a new Eventhouse destination that processes events first", "Increase the retention period of the eventstream", "Deactivate and then activate the existing destination"], answer: 1,
    why: `<p>Petunjuknya: “before they are stored” pada destinasi yang sudah direct.</p><p><b>Jawabannya: pasang operator dan destinasi Eventhouse baru dengan pengolahan dulu.</b></p><ul><li><b>Mengubah mode</b>: mode tidak bisa diubah setelah destinasi ditambahkan.</li><li><b>Menaikkan retensi</b>: hanya mengatur lama penyimpanan di eventstream.</li><li><b>Deactivate lalu activate</b>: direct ingestion bahkan tidak mendukungnya, dan itu tidak meringkas apa pun.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/transform-sample-data-and-route-to-kql">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-10/17">Simpan apa adanya, atau olah dulu baru simpan?</a>.`,
  },
  {
    id: "fabric-10-34", kind: "choice", butir: ["2.16"], domain: 2,
    prompt: `<p>A SQL operator in an eventstream runs the following query.</p><pre class="sql"><code>WITH Clicks AS (
    SELECT * FROM Input1 TIMESTAMP BY event_time
)
SELECT * INTO Archive1 FROM Clicks
SELECT * INTO Alerts1 FROM Clicks
WHERE event_type = 'purchase'</code></pre><p>The input receives three events: two view events and one purchase event.</p><p>How many events does each output receive?</p>`,
    gist: "Dua SELECT INTO dari satu CTE. Berapa event di tiap tujuan?",
    options: ["Archive1 receives 3 events and Alerts1 receives 1 event", "Archive1 receives 1 event and Alerts1 receives 1 event", "Archive1 receives 2 events and Alerts1 receives 1 event", "Archive1 receives 3 events and Alerts1 receives 3 events"], answer: 0,
    why: `<p>Petunjuknya: WHERE hanya menempel pada SELECT kedua.</p><p><b>Jawabannya: Archive1 menerima 3 event, Alerts1 menerima 1.</b></p><ul><li><b>1 dan 1</b>: ini kalau WHERE dikira menyaring kedua pernyataan.</li><li><b>2 dan 1</b>: ini kalau purchase dikira dikeluarkan dari arsip; SELECT pertama mengambil semuanya.</li><li><b>3 dan 3</b>: ini kalau WHERE diabaikan.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/process-events-using-sql-code-editor">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-10/15">Kalau kotak-kotak bawaan tidak cukup</a>.`,
  },
  {
    id: "fabric-10-24", kind: "yesno", butir: ["2.3"], domain: 2,
    prompt: `<p>An eventstream writes JSON events to an existing Delta table through a Lakehouse destination.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Perilaku skema tujuan lakehouse.",
    statements: ["A field that does not exist in the table is added to the table as a new column.", "A table column that is missing from an event is written as null.", "Increasing Maximum duration tends to put more rows into each file."], answer: [false,true,true],
    why: `<ul><li><b>Field baru jadi kolom baru: No.</b> Kolom tambahan dibuang.</li><li><b>Kolom yang hilang jadi null: Yes.</b></li><li><b>Maximum duration lebih lama, baris per berkas lebih banyak: Yes.</b> Mesin menampung lebih lama sebelum menulis.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/add-destination-lakehouse">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Destination Lakehouse</b>.`,
  },
  {
    id: "fabric-10-25", kind: "choice", butir: ["2.16"], domain: 2,
    prompt: `<p>Events from temperature sensors flow through an eventstream. Each event contains a unique sensor ID.</p><p>You must automatically send a message when a temperature exceeds 30 degrees, with the least development effort.</p><p>Which destination should you add?</p>`,
    gist: "Kirim pesan otomatis saat suhu lewat 30, tanpa banyak kerja.",
    options: ["Lakehouse", "Activator", "Custom endpoint", "Spark Notebook"], answer: 1,
    why: `<p>Petunjuknya: “automatically send a message” dan “least development effort”.</p><p><b>Jawabannya: Activator.</b> Ia memantau kondisi dan bertindak.</p><ul><li><b>Lakehouse</b>: hanya menyimpan.</li><li><b>Custom endpoint</b>: kamu harus menulis aplikasi pemantau.</li><li><b>Spark Notebook</b>: perlu kode, dan masih preview.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/add-destination-activator">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Destination Activator, custom endpoint, Spark Notebook, dan business events</b>.`,
  },
  {
    id: "fabric-10-26", kind: "choice", butir: ["2.16"], domain: 2,
    prompt: `<p>You use an eventstream to ingest change data from an Azure SQL database into an eventhouse.</p><p>You need the change events to arrive as tabular change rows that have the columns of the source table, and the destination tables must be created automatically. You can use preview features.</p><p>What should you select during schema handling?</p>`,
    gist: "CDC harus jadi baris tabel dan tabel dibuat otomatis.",
    options: ["Raw CDC events", "Analytics-ready events & auto-updated schema", "A schema-aware eventstream without a CDC source option", "An Avro schema imported into an event schema set"], answer: 1,
    why: `<p>Petunjuknya: “tabular rows” dan “created automatically”.</p><p><b>Jawabannya: Analytics-ready events &amp; auto-updated schema (DeltaFlow).</b></p><ul><li><b>Raw CDC events</b>: tetap JSON bertingkat.</li><li><b>Schema-aware eventstream saja</b>: tidak meratakan event CDC.</li><li><b>Mengimpor skema Avro</b>: mendaftarkan skema saja tidak mengubah bentuk event.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/delta-flow-output-transformation">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/add-source-azure-sql-database-change-data-capture">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-10/20">Kalau pengirim diam-diam mengubah bentuk datanya</a>.`,
  },
  {
    id: "fabric-10-27", kind: "yesno", butir: ["2.16"], domain: 2,
    prompt: `<p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Schema Registry dan DeltaFlow.",
    statements: ["Registering a schema in Schema Registry filters out events that do not match it, even if no eventstream uses it.", "Saving an updated schema definition creates a new version.", "DeltaFlow emits two rows for an update of a source row."], answer: [false,true,true],
    why: `<ul><li><b>Pendaftaran saja menyaring event: No.</b> Skema harus dipakai di eventstream.</li><li><b>Menyimpan perubahan membuat versi baru: Yes.</b></li><li><b>Dua baris untuk update: Yes.</b> Pre_Update dan Post_Update.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/schema-sets/schema-registry-overview">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/delta-flow-output-transformation">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Schema Registry, schema-aware eventstream, dan DeltaFlow</b>.`,
  },
  {
    id: "fabric-10-28", kind: "match", butir: ["2.16"], domain: 2,
    prompt: `<p>You need to select a network feature for each requirement. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Pilih fitur jaringan privat.",
    rows: ["Pull events from an Apache Kafka cluster in a private on-premises network.", "Connect to an Azure event hub that has public access disabled.", "Allow only approved Azure virtual networks to send data to a custom endpoint."], choices: ["Streaming connector virtual network injection", "Managed private endpoint", "Private link", "On-premises data gateway"], answer: [0,1,2],
    why: `<ul><li><b>Menarik dari Kafka privat</b>: virtual network injection.</li><li><b>Event hub tanpa akses publik</b>: managed private endpoint.</li><li><b>Membatasi lalu lintas masuk</b>: private link.</li><li><b>On-premises data gateway</b>: tidak dipakai; itu penghubung untuk pipeline, dataflow, dan sejenisnya.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/overview">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Jaringan privat: VNet injection, managed private endpoint, private link</b>.`,
  },
  {
    id: "fabric-10-29", kind: "choice", butir: ["2.3"], domain: 2,
    prompt: `<p>An eventstream delivers order events to a table. Occasionally the same order event appears twice.</p><p>You need to ensure that totals are correct.</p><p>What should you do?</p>`,
    gist: "Event kadang dobel. Bagaimana supaya total benar?",
    options: ["Deduplicate the events downstream by using a unique event ID", "Set the retention period of the eventstream to 90 days", "Change the throughput level of the eventstream to High", "Change the destination so that it delivers exactly once"], answer: 0,
    why: `<p>Petunjuknya: Eventstream menjamin at-least-once.</p><p><b>Jawabannya: buang duplikat di hilir dengan ID unik.</b></p><ul><li><b>Retensi 90 hari</b>: mengatur lama simpan, bukan duplikat.</li><li><b>Throughput High</b>: mengatur kecepatan.</li><li><b>Pengiriman tepat sekali</b>: tidak ada pengaturan seperti itu di destinasi eventstream.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/overview">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Ukuran pesan, retensi, throughput, dan at-least-once delivery</b>.`,
  },
  {
    id: "fabric-10-30", kind: "choice", butir: ["2.3"], domain: 2,
    prompt: `<p>A destination of an eventstream can be unavailable for up to 5 days. The retention setting of the eventstream has the default value.</p><p>You need to ensure that events are not lost while the destination is unavailable.</p><p>What should you do?</p>`,
    gist: "Tujuan bisa mati 5 hari, retensi masih bawaan. Harus apa?",
    options: ["Keep the default, because delivery is at least once", "Increase the retention period to at least 5 days", "Increase the maximum event size to 20 MB", "Increase the event throughput to the High level"], answer: 1,
    why: `<p>Petunjuknya: retensi bawaan 1 hari, mati sampai 5 hari.</p><p><b>Jawabannya: naikkan retensi ke 5 hari atau lebih.</b></p><ul><li><b>Biarkan bawaan</b>: event yang lewat 1 hari dihapus walaupun belum terkirim.</li><li><b>Ukuran event 20 MB</b>: soal besar satu pesan.</li><li><b>Throughput High</b>: soal derasnya aliran.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/configure-settings">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-10/22">Pesanan yang sama tercatat dua kali</a>.`,
  },
  {
    id: "fabric-10-31", kind: "choice", butir: ["2.16"], domain: 2,
    prompt: `<p>A Lakehouse destination was deactivated for two hours. When you activate it, the events that arrived during those two hours must be written to the table.</p><p>Which start option should you select?</p>`,
    gist: "Destinasi dimatikan 2 jam, event selama mati harus ikut ditulis.",
    options: ["Now", "When streaming was last stopped", "Publish the eventstream again", "Activate all from the current time"], answer: 1,
    why: `<p>Petunjuknya: “events that arrived during those two hours must be written”.</p><p><b>Jawabannya: When streaming was last stopped.</b></p><ul><li><b>Now</b>: melewati event selama mati.</li><li><b>Publish lagi</b>: bukan pilihan waktu mulai.</li><li><b>Activate all dari sekarang</b>: sama saja memulai dari sekarang.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/pause-resume-data-streams">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-10/23">Matikan satu keran tanpa membongkar pipanya</a>.`,
  },
  {
    id: "fabric-10-32", kind: "multi", butir: ["2.16"], domain: 2,
    prompt: `<p>Which two eventstream nodes do NOT support activate and deactivate? Each correct answer presents part of the solution. Select two.</p>`,
    gist: "Node mana yang tidak bisa dimatikan?",
    options: ["Lakehouse destination", "Custom endpoint destination", "Eventhouse destination with Direct ingestion", "Azure Event Hubs source"], answer: [1,2],
    why: `<p><b>Jawabannya: destinasi custom endpoint dan Eventhouse direct ingestion.</b></p><ul><li><b>Destinasi Lakehouse</b>: bisa, dengan tiga pilihan waktu mulai.</li><li><b>Source Azure Event Hubs</b>: bisa, dengan tiga pilihan waktu mulai.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/pause-resume-data-streams">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Activate dan deactivate source serta destination</b>.`,
  },
  {
    id: "fabric-10-33", kind: "choice", butir: ["2.3"], domain: 2,
    prompt: `<p>A dashboard must show purchases per minute within seconds. The calculation rules might change, and you must be able to recalculate past results.</p><p>Which design should you use?</p>`,
    gist: "Angka per menit dalam hitungan detik, dan bisa dihitung ulang.",
    options: ["Store only the one-minute aggregates in an eventhouse", "Store the raw events in one path and the aggregates in another path", "Load the events once a day with a pipeline and aggregate them then", "Keep the events only in the default stream with 1-day retention"], answer: 1,
    why: `<p>Petunjuknya: “within seconds” dan “recalculate past results”.</p><p><b>Jawabannya: simpan data mentah di satu jalur, ringkasan di jalur lain.</b></p><ul><li><b>Hanya ringkasan</b>: tidak bisa dihitung ulang dengan aturan baru.</li><li><b>Pipeline harian</b>: tidak memenuhi hitungan detik.</li><li><b>Hanya default stream 1 hari</b>: event hilang setelah sehari, dan tidak ada angka untuk dashboard.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/overview">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Merancang pola pemuatan data streaming</b>.`,
  },
];
