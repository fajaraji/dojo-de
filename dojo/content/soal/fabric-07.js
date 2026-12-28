// Soal bab fabric-07, gaya ujian DP-700. Soalnya buatan sendiri, bukan soal ujian asli. Id dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
  {
    id: "fabric-07-01", kind: "match", butir: ["1.18"], domain: 1,
    prompt: `<p>You are designing a Fabric pipeline. For each requirement, select the activity that you should use. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Cocokkan kebutuhan dengan activity pengatur alur.",
    rows: ["Check whether a file exists before copying it", "Run one of two branches based on a Boolean condition", "Stop the pipeline with a custom error message and code", "Run one of several branches based on a single value"], choices: ["Get Metadata", "If Condition", "Fail", "Switch"], answer: [0,1,2,3],
    why: `<p>Cari kata kerjanya. "Check whether a file exists" adalah bertanya tentang data, itu <b>Get Metadata</b> dengan field Exists. "One of two branches" dengan syarat benar atau salah adalah <b>If Condition</b>. "Custom error message and code" adalah <b>Fail</b>. "Several branches based on a single value" adalah <b>Switch</b>.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/activity-overview">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Control flow: Get Metadata, If Condition, dan Fail</b>.`,
  },
  {
    id: "fabric-07-02", kind: "choice", butir: ["1.18"], domain: 1,
    prompt: `<p>A Lookup activity named <code>LookupTables</code> returns three rows. The <b>First row only</b> option is cleared. You need a ForEach activity to process each row.</p><p>Which expression should you use for the ForEach items?</p>`,
    gist: "Lookup mengembalikan semua baris. Apa isi Items di ForEach?",
    options: ["@activity('LookupTables').output.firstRow", "@activity('LookupTables').output.count", "@item().output.value", "@activity('LookupTables').output.value"], answer: 3,
    why: `<p>Petunjuknya "First row only is cleared". Artinya semua baris tersedia sebagai daftar di <code>@activity('LookupTables').output.value</code>. <code>output.firstRow</code> hanya ada kalau centangnya dipasang. <code>output.count</code> paling banter jumlah, bukan daftar yang bisa diulang. <code>@item().output.value</code> salah arah: item() adalah anggota yang sedang dikerjakan di dalam perulangan, belum ada saat kamu menentukan daftarnya.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/lookup-activity">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Lookup dan ForEach</b>.`,
  },
  {
    id: "fabric-07-03", kind: "choice", butir: ["1.18"], domain: 1,
    prompt: `<p>A ForEach activity loads 12 tables. For each table it runs a Copy data activity followed by a Script activity. Up to 4 tables must be processed at the same time.</p><p>What should you configure?</p>`,
    gist: "Paralel paling banyak 4 tabel. Setelan apa di ForEach?",
    options: ["Select Sequential and set the batch count to 4", "Clear Sequential and keep the default batch count", "Clear Sequential and set the batch count to 4", "Create four Copy data activities inside the ForEach"], answer: 2,
    why: `<p>Kata kuncinya "up to 4 at the same time". Jalan paralel berarti Sequential tidak dicentang, dan jumlahnya dibatasi Batch count. Jadi <b>Clear Sequential and set the batch count to 4</b>. <b>Select Sequential and set the batch count to 4</b> membuat tabel dikerjakan satu per satu. <b>Clear Sequential and keep the default batch count</b> memakai bawaan 20, lebih dari 4. <b>Create four Copy data activities inside the ForEach</b> tidak membatasi jumlah tabel; di dalam satu putaran activity tetap untuk tabel yang sama.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/data-factory-limitations">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-07/2">Lima tabel, lima Copy data? Jangan dulu</a>.`,
  },
  {
    id: "fabric-07-04", kind: "choice", butir: ["1.18"], domain: 1,
    prompt: `<p>A pipeline must poll an external job every five minutes until its status is <code>Done</code>. The pipeline must give up after one hour.</p><p>Which design should you use?</p>`,
    gist: "Cek berulang tiap lima menit sampai selesai, menyerah setelah sejam.",
    options: ["A ForEach activity over twelve values with a Wait activity", "An Until activity with a Wait activity and an activity timeout", "An If Condition activity that calls the job a second time", "A Switch activity with one case for each possible status"], answer: 1,
    why: `<p>"Until its status is Done" adalah petunjuk langsung: <b>An Until activity with a Wait activity and an activity timeout</b>. Until mengulang sampai syaratnya benar, Wait memberi jeda, timeout membuatnya menyerah. <b>A ForEach activity over twelve values with a Wait activity</b> tetap berputar 12 kali walaupun sudah selesai. <b>An If Condition activity that calls the job a second time</b> cuma memberi satu kesempatan tambahan. <b>A Switch activity with one case for each possible status</b> memilih cabang sekali, tidak mengulang.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/activity-overview">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Switch, Filter, Until, dan Wait</b>.`,
  },
  {
    id: "fabric-07-05", kind: "choice", butir: ["1.18"], domain: 1,
    prompt: `<p>A pipeline has two Copy data activities, <code>Copy1</code> and <code>Copy2</code>, that run in parallel. Both connect to one Teams activity named <code>Notify1</code> by using an <b>On failure</b> dependency. <code>Copy1</code> fails and <code>Copy2</code> succeeds.</p><p>What happens to <code>Notify1</code>?</p>`,
    gist: "Dua panah On failure ke satu activity, cuma satu yang gagal.",
    options: ["It does not run because every dependency must be met", "It runs once because one dependency condition is met", "It runs twice, once for each incoming dependency", "It runs after a retry of the successful copy activity"], answer: 0,
    why: `<p>Lihat bentuknya: dua panah masuk ke satu activity. Itu berarti "dan". <b>It does not run because every dependency must be met</b>: Copy2 berhasil, jadi syarat On failure darinya tidak terpenuhi. <b>It runs once because one dependency condition is met</b> adalah jebakan karena orang mengira artinya "atau". <b>It runs twice, once for each incoming dependency</b> salah karena satu activity jalan paling banyak sekali per run. <b>It runs after a retry of the successful copy activity</b> salah karena activity yang berhasil tidak diulang.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/outlook-activity">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/azure/data-factory/tutorial-pipeline-failure-error-handling">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Dependency condition dan status run</b>.`,
  },
  {
    id: "fabric-07-06", kind: "yesno", butir: ["1.18"], domain: 1,
    prompt: `<p>A pipeline contains a Copy data activity. A Notebook activity follows it on success. An Outlook activity follows it on failure. No other activities exist. For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Hitung status pipeline dan status activity di susunan sukses dan gagal.",
    statements: ["If the copy fails and the email is sent, the pipeline run shows Failed.", "If the copy fails, the Notebook activity is skipped.", "If the copy and the notebook succeed, the pipeline run shows Failed because the Outlook activity is skipped."], answer: [true,true,false],
    why: `<p>Yang dinilai activity ujung; kalau ujungnya dilewati, yang dinilai activity sebelumnya. Pernyataan pertama benar: notebook dilewati, jadi yang dinilai Copy yang gagal. Pernyataan kedua benar: syarat On success tidak terpenuhi. Pernyataan ketiga salah: Outlook dilewati, jadi Fabric menilai Copy yang berhasil. Activity yang dilewati tidak membuat pipeline gagal dengan sendirinya.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/azure/data-factory/tutorial-pipeline-failure-error-handling">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-07/4">Copy gagal, tapi status pipeline hijau</a>.`,
  },
  {
    id: "fabric-07-07", kind: "choice", butir: ["1.18"], domain: 1,
    prompt: `<p>A Copy data activity occasionally fails because of short network interruptions. You configure <b>Retry</b> as 2 and <b>Retry interval</b> as 60 seconds.</p><p>What is the maximum number of times the activity runs in one pipeline run?</p>`,
    gist: "Retry 2 artinya activity jalan paling banyak berapa kali?",
    options: ["2", "60", "120", "3"], answer: 3,
    why: `<p>Retry adalah jumlah <i>percobaan ulang</i>. Satu percobaan pertama ditambah 2 ulangan, jadi <b>3</b>. Pilihan <b>2</b> lupa menghitung percobaan pertama. <b>60</b> adalah jeda dalam detik, bukan jumlah jalan. <b>120</b> adalah total jeda, juga bukan jumlah jalan.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/activity-overview">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Timeout, retry, secure input/output, deactivate, dan Validate</b>.`,
  },
  {
    id: "fabric-07-08", kind: "choice", butir: ["1.18"], domain: 1,
    prompt: `<p>A pipeline must send a request to an external service that needs about 40 minutes to finish. The service can call back a URL when it is done. The pipeline must wait for that call.</p><p>Which activity should you use?</p>`,
    gist: "Layanan luar yang lama dan bisa memanggil balik.",
    options: ["Web activity", "Lookup activity", "Webhook activity", "Wait activity"], answer: 2,
    why: `<p>Petunjuknya "call back a URL" dan "wait". <b>Webhook activity</b> mengirim callback URL lalu menunggu dihubungi. <b>Web activity</b> mengirim permintaan dan memakai jawaban langsungnya; tidak dibuat untuk menunggu dipanggil balik. <b>Lookup activity</b> membaca data dari sumber. <b>Wait activity</b> cuma diam selama waktu tetap, tanpa tahu layanan sudah selesai atau belum.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/webhook-activity">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Approval, Web, dan Webhook</b>.`,
  },
  {
    id: "fabric-07-09", kind: "choice", butir: ["1.18"], domain: 1,
    prompt: `<p>A notebook writes Delta tables in a lakehouse. The next activity reads them through the SQL analytics endpoint and sometimes does not see the newest rows.</p><p>Which activity should you add between them?</p>`,
    gist: "Endpoint SQL belum melihat data terbaru. Pasang apa di antaranya?",
    options: ["Semantic model refresh", "Refresh SQL analytics endpoint", "Lakehouse maintenance", "Delete data activity"], answer: 1,
    why: `<p>Masalahnya keterlihatan data di SQL analytics endpoint. <b>Refresh SQL analytics endpoint</b> membuat endpoint menyusul data terbaru. <b>Semantic model refresh</b> menyegarkan model untuk laporan, bukan endpoint. <b>Lakehouse maintenance</b> merapikan tabel, bukan untuk menyinkronkan endpoint. <b>Delete data activity</b> menghapus berkas.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/refresh-sql-endpoint-activity">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-factory/activity-overview">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Activity kerja: notebook, SQL, KQL, pesan, dan pemeliharaan</b>.`,
  },
  {
    id: "fabric-07-10", kind: "choice", butir: ["1.18"], domain: 1,
    prompt: `<p>A parent pipeline in workspace <code>TokoKita-Prod</code> must run a pipeline that is stored in another workspace and wait for it to finish. You also need to monitor the child pipeline.</p><p>What should you use?</p>`,
    gist: "Panggil pipeline di workspace lain, tunggu, dan pantau anaknya.",
    options: ["The new Invoke pipeline activity with a connection", "Invoke pipeline (Legacy) with Wait on completion selected", "A ForEach activity that contains the child activities", "A Lookup activity that reads the child pipeline"], answer: 0,
    why: `<p>"Another workspace" dan "monitor the child" menunjuk <b>The new Invoke pipeline activity with a connection</b>. <b>Invoke pipeline (Legacy) with Wait on completion selected</b> hanya untuk workspace yang sama dan hanya induk yang bisa dipantau. <b>A ForEach activity that contains the child activities</b> mengulang activity, bukan memanggil pipeline lain. <b>A Lookup activity that reads the child pipeline</b> membaca data, tidak menjalankan pipeline.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/invoke-pipeline-activity">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Invoke pipeline: pipeline induk dan anak</b>.`,
  },
  {
    id: "fabric-07-11", kind: "choice", butir: ["1.18"], domain: 1,
    prompt: `<p>The same pipeline runs in a development workspace and a production workspace. The source server name must differ per workspace, and you must not edit the pipeline when you deploy it.</p><p>What should you use?</p>`,
    gist: "Nilai beda per workspace tanpa mengedit pipeline.",
    options: ["A pipeline variable that is set by a Set variable activity", "A pipeline parameter whose default value you change manually", "A system variable that returns the workspace name only", "A variable library with a value set for each environment"], answer: 3,
    why: `<p>Petunjuknya "differ per workspace" tanpa mengubah pipeline: nilai harus tinggal di luar pipeline. <b>A variable library with a value set for each environment</b> memenuhi itu, dengan satu value set aktif per workspace. <b>A pipeline variable that is set by a Set variable activity</b> menulis nilainya di dalam pipeline. <b>A pipeline parameter whose default value you change manually</b> berarti mengedit. <b>A system variable that returns the workspace name only</b> tidak menyimpan nama server.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/variable-library-integration-with-data-pipelines">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Parameter, variable, variable library, dan dynamic content</b>.`,
  },
  {
    id: "fabric-07-12", kind: "order", butir: ["1.18"], domain: 1,
    prompt: `<p>You need a metadata-driven pipeline that copies every active table listed in a small settings table. Which three actions should you perform in sequence?</p>`,
    gist: "Susun pola baca daftar, ulang, salin.",
    options: ["Add a Lookup activity that returns the active table names", "Add a ForEach activity whose items are the Lookup output value", "Inside the loop, add a Copy data activity that uses @item()", "Add an Until activity that waits for the settings table", "Add one Copy data activity for each table name"], answer: [0,1,2],
    why: `<p>Pola baca daftar lalu ulangi. Pertama <b>Add a Lookup activity that returns the active table names</b>. Kedua <b>Add a ForEach activity whose items are the Lookup output value</b>. Ketiga <b>Inside the loop, add a Copy data activity that uses @item()</b>. <b>Add an Until activity that waits for the settings table</b> tidak relevan karena tidak ada yang ditunggu. <b>Add one Copy data activity for each table name</b> justru yang ingin dihindari.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/lookup-activity">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-factory/activity-overview">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Pola: metadata-driven, menunggu berkas, notifikasi, dan template</b>.`,
  },
  {
    id: "fabric-07-13", kind: "choice", butir: ["1.18"], domain: 1,
    prompt: `<p>A pipeline runs at <code>2026-11-03T19:30:00Z</code>. You use this expression:</p><pre class="file"><code>@concat('s_', formatDateTime(utcNow(), 'yyyyMMdd'), '.csv')</code></pre><p>What is the result?</p>`,
    gist: "utcNow diformat tanpa konversi zona. Hasilnya?",
    options: ["s_20261104.csv", "s_2026-11-03.csv", "s_20261103.csv", "s_20260311.csv"], answer: 2,
    why: `<p>Baca dari dalam. <code>utcNow()</code> mengembalikan waktu UTC, yaitu 3 November, tanpa konversi ke zona lain. Pola <code>yyyyMMdd</code> menulis 20261103, jadi <b>s_20261103.csv</b>. <b>s_20261104.csv</b> baru benar kalau waktunya diubah dulu ke UTC+7. <b>s_2026-11-03.csv</b> butuh tanda hubung di pola. <b>s_20260311.csv</b> menukar urutan bulan dan hari.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/expression-language">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Membaca expression: @, @{ }, @@, concat, dan tanggal</b>.`,
  },
  {
    id: "fabric-07-14", kind: "match", butir: ["1.18"], domain: 1,
    prompt: `<p>The pipeline parameter <code>n</code> is an integer with the value <code>7</code>. For each expression, select the result. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Cocokkan cara menulis @ dengan hasilnya.",
    rows: ["@pipeline().parameters.n", "@{pipeline().parameters.n}", "@@{pipeline().parameters.n}", "@add(pipeline().parameters.n, 3)"], choices: ["The number 7", "The text 7", "The literal text @{pipeline().parameters.n}", "The number 10"], answer: [0,1,2,3],
    why: `<p>Perhatikan tanda di depannya. Satu <code>@</code> saja menghitung dan mempertahankan jenisnya, jadi <b>The number 7</b>. <code>@{ }</code> selalu menghasilkan teks, jadi <b>The text 7</b>. <code>@@</code> berarti karakter @ biasa, jadi <b>The literal text @{pipeline().parameters.n}</b>. <code>add</code> menjumlahkan 7 dan 3 menjadi <b>The number 10</b>.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/expression-language">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-07/10">Nama berkasnya keluar dengan tanggal kemarin</a>.`,
  },
  {
    id: "fabric-07-15", kind: "choice", butir: ["1.18"], domain: 1,
    prompt: `<p>The parameter <code>status</code> contains <code>' Paid '</code> with leading and trailing spaces. You need an If Condition expression that returns <code>true</code> for this value.</p><p>Which expression should you use?</p>`,
    gist: "Rapikan spasi dan huruf besar lalu bandingkan dengan paid.",
    options: ["@equals(pipeline().parameters.status, 'paid')", "@equals(toLower(trim(pipeline().parameters.status)), 'paid')", "@contains(pipeline().parameters.status, 'paid')", "@equals(trim(pipeline().parameters.status), 'PAID')"], answer: 1,
    why: `<p>Ada dua gangguan: spasi dan huruf besar. <code>@equals(toLower(trim(pipeline().parameters.status)), 'paid')</code> membuang spasi lalu mengecilkan huruf. <code>@equals(pipeline().parameters.status, 'paid')</code> gagal karena keduanya masih ada. <code>@contains(pipeline().parameters.status, 'paid')</code> masih peka huruf besar, karena teksnya berisi Paid. <code>@equals(trim(pipeline().parameters.status), 'PAID')</code> membuang spasi, tapi Paid tidak sama dengan PAID.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/expression-language">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Keluarga fungsi expression</b>.`,
  },
  {
    id: "fabric-07-16", kind: "choice", butir: ["1.18"], domain: 1,
    prompt: `<p>You add a column to a source query to record the unique identifier of the current pipeline run.</p><p>Which expression should you use?</p>`,
    gist: "System variable untuk nomor unik run.",
    options: ["@pipeline().RunId", "@pipeline().TriggerId", "@pipeline().GroupId", "@pipeline().Pipeline"], answer: 0,
    why: `<p>Kata kuncinya "unique identifier of the current run". Itu <code>@pipeline().RunId</code>. <code>@pipeline().TriggerId</code> mengenali pemicunya, bukan run-nya. <code>@pipeline().GroupId</code> mengelompokkan run yang berhubungan. <code>@pipeline().Pipeline</code> mengenali pipelinenya, jadi nilainya sama di setiap run.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/expression-language">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>@activity().output, @item(), dan system variable</b>.`,
  },
  {
    id: "fabric-07-17", kind: "choice", butir: ["1.18"], domain: 1,
    prompt: `<p>A notebook has this code in its first cell, and the pipeline passes a different <code>load_date</code> value. The notebook still uses the hard-coded date.</p><pre class="py"><code>load_date = "2026-12-01"</code></pre><p>What should you do?</p>`,
    gist: "Nilai pipeline tidak masuk ke notebook.",
    options: ["Move the cell to the end of the notebook", "Convert the value to a Python list", "Call notebookutils.notebook.exit in the cell", "Mark the cell as a parameter cell"], answer: 3,
    why: `<p>Nilai kiriman dimasukkan lewat sel baru <i>di bawah</i> parameter cell. Tanpa tanda itu tidak ada yang menimpa nilai tertulis, jadi jawabannya <b>Mark the cell as a parameter cell</b>. <b>Move the cell to the end of the notebook</b> tidak memberi tanda apa pun. <b>Convert the value to a Python list</b> malah memakai tipe yang belum didukung. <b>Call notebookutils.notebook.exit in the cell</b> mengakhiri notebook, tidak menerima nilai.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/author-execute-notebook">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-factory/notebook-activity">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Parameter cell, base parameters, dan exit value</b>.`,
  },
  {
    id: "fabric-07-18", kind: "choice", butir: ["1.18"], domain: 1,
    prompt: `<p>A notebook contains these lines:</p><pre class="py"><code>rows = 5
notebookutils.notebook.exit(str(rows))</code></pre><p>Another notebook runs it with this code:</p><pre class="py"><code>r = notebookutils.notebook.run("child")
print(r + "1")</code></pre><p>What is printed?</p>`,
    gist: "Exit value selalu teks. Apa hasil penggabungan?",
    options: ["6", "5", "51", "An empty string"], answer: 2,
    why: `<p>Exit value selalu teks. <code>r</code> berisi "5", dan menambah teks "1" menyambungnya menjadi <b>51</b>. <b>6</b> baru keluar kalau <code>r</code> diubah dengan <code>int()</code> lalu ditambah angka 1. <b>5</b> mengabaikan baris cetak. <b>An empty string</b> terjadi kalau anaknya tidak memanggil exit.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/notebookutils/notebookutils-notebook-run">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-07/14">Notebook-nya keras kepala: selalu tanggal 1 Desember</a>.`,
  },
  {
    id: "fabric-07-19", kind: "yesno", butir: ["1.18"], domain: 1,
    prompt: `<p>Notebook <code>A</code> calls <code>notebookutils.notebook.run("B")</code> with no other arguments. For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Perilaku notebook.run: variabel, batas waktu, dan pool.",
    statements: ["Variables defined in B are available in A after the call.", "The call times out if B runs longer than 90 seconds.", "B runs on the Spark pool that A uses."], answer: [false,true,true],
    why: `<p>Ingat: <code>run</code> cuma mengembalikan exit value. Pernyataan pertama salah, karena variabel dibagi hanya oleh <code>%run</code>. Pernyataan kedua benar: batas bawaan 90 detik dan di panggilan ini tidak diganti. Pernyataan ketiga benar: notebook anak memakai pool pemanggil.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/notebookutils/notebookutils-notebook-run">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>%run dan notebookutils.notebook.run</b>.`,
  },
  {
    id: "fabric-07-20", kind: "choice", butir: ["1.18"], domain: 1,
    prompt: `<p>You run this code:</p><pre class="py"><code>dag = {"activities": [
    {"name": "A", "path": "nb_a"},
    {"name": "B", "path": "nb_b"},
    {"name": "C", "path": "nb_c",
     "dependencies": ["A", "B"]}
]}
notebookutils.notebook.runMultiple(dag)</code></pre><p>In which order do the notebooks run?</p>`,
    gist: "Baca dependencies di DAG.",
    options: ["A, then B, then C, one after another", "A and B can run in parallel, then C", "C first, then A and B in parallel", "All three start at the same time"], answer: 1,
    why: `<p>Lihat siapa yang punya <code>dependencies</code>. Hanya C, dan ia menunggu A serta B. Jadi <b>A and B can run in parallel, then C</b>. <b>A, then B, then C, one after another</b> salah karena urutan penulisan bukan urutan jalan. <b>C first, then A and B in parallel</b> membalik arah panah. <b>All three start at the same time</b> mengabaikan dependencies.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/notebookutils/notebookutils-notebook-run">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-07/17">Dua ekstraksi barengan, baru gabungkan</a>.`,
  },
  {
    id: "fabric-07-21", kind: "choice", butir: ["1.18"], domain: 1,
    prompt: `<p>In a <code>runMultiple</code> DAG, task <code>Sum</code> needs the exit value of task <code>Load</code>.</p><p>Which value should you put in the arguments of <code>Sum</code>?</p>`,
    gist: "Cara mengambil exit value tugas lain di DAG.",
    options: [`"@activity('Load').exitValue()"`, `"@activity('Load').output.value"`, `"@item().Load.exitValue"`, `"@pipeline().parameters.Load"`], answer: 0,
    why: `<p>Di dalam DAG runMultiple, rujukannya <code>"@activity('Load').exitValue()"</code>. <code>"@activity('Load').output.value"</code> adalah gaya expression pipeline untuk hasil Lookup. <code>"@item().Load.exitValue"</code> merujuk anggota perulangan ForEach. <code>"@pipeline().parameters.Load"</code> merujuk parameter pipeline, yang tidak ada di DAG ini.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/notebookutils/notebookutils-notebook-run">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>runMultiple dan DAG</b>.`,
  },
  {
    id: "fabric-07-22", kind: "choice", butir: ["1.18"], domain: 1,
    prompt: `<p>Several Notebook activities in one pipeline use the same default lakehouse. You need them to share a Spark session to reduce startup time. High concurrency for pipelines is already enabled in the workspace.</p><p>What should you configure on each activity?</p>`,
    gist: "Berbagi sesi Spark di antara Notebook activity.",
    options: ["A different session tag", "The same retry interval", "The same base parameter names", "The same session tag"], answer: 3,
    why: `<p>Session tag adalah label untuk mengelompokkan. <b>The same session tag</b> membuat notebook menumpang di sesi yang sama. <b>A different session tag</b> justru memisahkan sesinya. <b>The same retry interval</b> mengatur jeda percobaan ulang. <b>The same base parameter names</b> hanya soal nilai masukan.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/notebook-activity">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Setelan Notebook activity, session tag, dan %%configure</b>.`,
  },
  {
    id: "fabric-07-23", kind: "yesno", butir: ["1.17"], domain: 1,
    prompt: `<p>You are configuring schedules for a Fabric pipeline. For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Aturan jadwal: tanggal akhir, parameter, dan jadwal interval.",
    statements: ["A schedule requires both a start date and an end date.", "A parameter name in a schedule that does not match a pipeline parameter causes the run to fail.", "You can edit an interval-based schedule to change its interval."], answer: [true,false,false],
    why: `<p>Pernyataan pertama benar: tidak ada jadwal tanpa akhir. Pernyataan kedua salah: nama yang tidak cocok <b>diabaikan</b> saat jalan, tidak membuat gagal. Pernyataan ketiga salah: interval-based schedule (preview) tidak bisa diubah, harus dihapus dan dibuat lagi.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/pipeline-runs">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Jadwal pipeline: jenis, zona waktu, parameter, dan interval-based schedule</b>.`,
  },
  {
    id: "fabric-07-24", kind: "choice", butir: ["1.17"], domain: 1,
    prompt: `<p>A pipeline must process data in fixed, non-overlapping hourly time slices. Each run must receive the start and end time of its slice.</p><p>What should you use?</p>`,
    gist: "Potongan waktu berurutan, tiap run tahu awal dan akhirnya.",
    options: ["A fixed schedule that repeats every hour", "An event trigger for OneLake file events", "An interval-based schedule (preview)", "An Until activity with a one-hour Wait"], answer: 2,
    why: `<p>Kata kuncinya "non-overlapping time slices" dan "start and end time". <b>An interval-based schedule (preview)</b> memberi Window start time dan Window end time. <b>A fixed schedule that repeats every hour</b> hanya menjalankan tiap jam tanpa potongan bawaan. <b>An event trigger for OneLake file events</b> bereaksi pada berkas. <b>An Until activity with a one-hour Wait</b> adalah perulangan di dalam satu run.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/pipeline-runs">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-07/18">Jalan sendiri tiap pukul 02.00, mulai besok</a>.`,
  },
  {
    id: "fabric-07-25", kind: "choice", butir: ["1.17"], domain: 1,
    prompt: `<p>A user has the Viewer role in a workspace and has no additional permissions on a pipeline. The user needs to create a schedule for the pipeline.</p><p>What is the smallest change in access that enables this?</p>`,
    gist: "Viewer ingin membuat jadwal. Tambah apa yang paling kecil?",
    options: ["Assign the workspace Admin role", "Give Write permission on the pipeline", "Give Read permission on the pipeline", "Assign the workspace Member role"], answer: 1,
    why: `<p>"Smallest change in access" berarti akses yang paling sempit. Jadwal butuh Contributor atau izin Write pada item, jadi <b>Give Write permission on the pipeline</b> cukup untuk satu pipeline itu. <b>Assign the workspace Admin role</b> dan <b>Assign the workspace Member role</b> jauh lebih luas. <b>Give Read permission on the pipeline</b> tidak cukup untuk membuat jadwal.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/job-scheduler">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Izin, pemilik jadwal, batas, notifikasi, dan Git</b>.`,
  },
  {
    id: "fabric-07-26", kind: "yesno", butir: ["1.17"], domain: 1,
    prompt: `<p>A pipeline has two schedules. For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Notifikasi, pemilik jadwal, dan pemicu manual.",
    statements: ["Failure notifications that you configure apply to both schedules.", "Failure notifications are sent when an on-demand run fails.", "Taking over the pipeline automatically transfers ownership of the schedules."], answer: [true,false,false],
    why: `<p>Notifikasi diatur per item, jadi pernyataan pertama benar. Pernyataan kedua salah: hanya run terjadwal yang mengirim notifikasi. Pernyataan ketiga salah: pemilik jadwal tetap orang yang membuat atau terakhir mengubahnya.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/job-scheduler">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-07/19">Jadwalnya berhenti, padahal tidak ada yang menyentuh</a>.`,
  },
  {
    id: "fabric-07-27", kind: "choice", butir: ["1.17"], domain: 1,
    prompt: `<p>Courier files arrive in a lakehouse folder at unpredictable times. A pipeline must start as soon as each file arrives.</p><p>What should you configure?</p>`,
    gist: "Berkas datang kapan saja, pipeline harus segera jalan.",
    options: ["An event trigger on OneLake events", "A schedule that runs every five minutes", "A run condition with a custom type", "An Until activity with Get Metadata"], answer: 0,
    why: `<p>"Unpredictable times" dan "as soon as each file arrives" menunjuk <b>An event trigger on OneLake events</b>. <b>A schedule that runs every five minutes</b> membuang run kosong dan tetap terlambat sedikit. <b>A run condition with a custom type</b> menunggu pipeline hulu, bukan memulai karena berkas. <b>An Until activity with Get Metadata</b> harus sudah berjalan dan menunggu.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/pipeline-runs">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Event-based trigger: OneLake, Azure Blob Storage, job, dan workspace events</b>.`,
  },
  {
    id: "fabric-07-28", kind: "choice", butir: ["1.17"], domain: 1,
    prompt: `<p>A pipeline is started by a storage event trigger. You need the name of the file that started the run. The pipeline must also run without errors when you test it manually.</p><p>Which expression should you use?</p>`,
    gist: "Nama berkas pemicu yang aman saat diuji manual.",
    options: ["@pipeline().TriggerName", "@pipeline().TriggerEvent.FileName", "@item().FileName", "@pipeline()?.TriggerEvent?.FileName"], answer: 3,
    why: `<p>"Without errors when you test it manually" menunjuk tanda tanya. <code>@pipeline()?.TriggerEvent?.FileName</code> mengembalikan kosong saat tidak ada kejadian. <code>@pipeline().TriggerName</code> adalah nama pemicu, bukan berkas. <code>@pipeline().TriggerEvent.FileName</code> error saat diuji manual. <code>@item().FileName</code> hanya berlaku di dalam perulangan.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/pipeline-runs">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-07/20">Berkas datang jam berapa saja</a>.`,
  },
  {
    id: "fabric-07-29", kind: "choice", butir: ["1.17"], domain: 1,
    prompt: `<p>A daily summary pipeline must start only after all hourly upstream runs for that day have succeeded. The upstream pipeline uses an interval-based schedule.</p><p>Which run condition (preview) should you use?</p>`,
    gist: "Ringkasan harian menunggu semua potongan per jam.",
    options: ["Data availability", "Custom with a run dimension", "Window coverage", "An event trigger on job events"], answer: 2,
    why: `<p>"All hourly upstream runs" dan "interval-based schedule" adalah ciri <b>Window coverage</b>: potongan per jam harus menutupi potongan harian. <b>Data availability</b> hanya memeriksa keberadaan berkas. <b>Custom with a run dimension</b> mencocokkan pipeline hulu lewat satu nilai pengenal, bukan kelengkapan potongan. <b>An event trigger on job events</b> menembak per job yang selesai, tanpa menghitung semuanya.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/pipeline-run-conditions">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Run conditions (preview): Custom, Data availability, Window coverage</b>.`,
  },
  {
    id: "fabric-07-30", kind: "choice", butir: ["1.4"], domain: 1,
    prompt: `<p>A production Apache Airflow job must start tasks without the delay of waking an idle environment.</p><p>What should you configure?</p>`,
    gist: "Hindari jeda menyalakan lingkungan Airflow.",
    options: ["The starter pool with its default auto shutdown", "A custom pool that stays on until you pause it", "A new Spark pool with autoscale enabled", "A retry setting on every task in the DAG"], answer: 1,
    why: `<p>Petunjuknya "without the delay of waking". <b>A custom pool that stays on until you pause it</b> selalu menyala. <b>The starter pool with its default auto shutdown</b> mati setelah 20 menit menganggur dan harus bangun lagi. <b>A new Spark pool with autoscale enabled</b> adalah mesin untuk Spark, bukan untuk Airflow. <b>A retry setting on every task in the DAG</b> mengulang tugas yang gagal, tidak menghilangkan jeda menyalakan.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/apache-airflow-compute">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-factory/apache-airflow-jobs-workspace-settings">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Pengaturan workspace Airflow: starter pool, custom pool, dan konfigurasi</b>.`,
  },
  {
    id: "fabric-07-31", kind: "choice", butir: ["1.4"], domain: 1,
    prompt: `<p>You create a custom Apache Airflow pool that uses large nodes. It has no extra nodes.</p><p>Approximately how much capacity does the base pool consume while it runs?</p>`,
    gist: "Pemakaian dasar pool Large.",
    options: ["10 CU", "5 CU", "0.6 CU", "1.3 CU"], answer: 0,
    why: `<p>Pool dasar Large memakai <b>10 CU</b>. <b>5 CU</b> adalah pool dasar Small. <b>0.6 CU</b> adalah tambahan per extra node Small, dan <b>1.3 CU</b> tambahan per extra node Large. Di soal tidak ada extra node.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/apache-airflow-compute">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-07/23">DAG pagi mulai terlambat lima menit</a>.`,
  },
  {
    id: "fabric-07-32", kind: "order", butir: ["1.4"], domain: 1,
    prompt: `<p>You need to store the DAGs of an Apache Airflow job in a private GitHub repository. Which three actions should you perform in sequence?</p>`,
    gist: "Sambungkan Git-sync ke repo privat.",
    options: ["In the job settings, open File Storage and select Git-sync", "Enter the Git type, credentials, repository URL, and branch", "Select Apply and push DAG files to the dags folder", "Edit the DAG files in the built-in code editor", "Select None as the credential type"], answer: [0,1,2],
    why: `<p>Urutannya: pilih penyimpanan, isi sambungan, terapkan. <b>In the job settings, open File Storage and select Git-sync</b>, lalu <b>Enter the Git type, credentials, repository URL, and branch</b>, lalu <b>Select Apply and push DAG files to the dags folder</b>. <b>Edit the DAG files in the built-in code editor</b> tidak bisa dipakai bersama Git-sync. <b>Select None as the credential type</b> hanya untuk repository publik.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/apache-airflow-jobs-sync-git-repo">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Apache Airflow job: kapan dipakai, fiturnya, dan Git-sync</b>.`,
  },
  {
    id: "fabric-07-33", kind: "choice", butir: ["1.4"], domain: 1,
    prompt: `<p>An Airflow task uses <code>MSFabricRunJobOperator</code> to run a notebook that takes two hours:</p><pre class="py"><code>MSFabricRunJobOperator(
    task_id="t", fabric_conn_id="c",
    workspace_id="w", item_id="i",
    job_type="RunNotebook",
    wait_for_termination=True)</code></pre><p>You need the worker to be released while the task waits. What should you do?</p>`,
    gist: "Lepas worker selama menunggu notebook.",
    options: ["Set wait_for_termination to False only", "Add more extra nodes to the custom pool", "Change job_type to Pipeline for the task", "Add deferrable=True and enable triggers"], answer: 3,
    why: `<p>"Release the worker while waiting" adalah definisi deferrable. <b>Add deferrable=True and enable triggers</b> membuat triggerer yang menunggu. <b>Set wait_for_termination to False only</b> membuat tugas dianggap selesai sebelum notebooknya selesai. <b>Add more extra nodes to the custom pool</b> menambah worker, tidak melepas yang sedang menunggu. <b>Change job_type to Pipeline for the task</b> tidak sesuai dengan item notebook.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-factory/apache-airflow-jobs-run-fabric-item-job">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Menjalankan item Fabric dari Airflow, deferrable operator, dan triggerer</b>.`,
  },
];
