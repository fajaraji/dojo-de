// Bagian Fabric, dibuat dari bab persiapan ujian DP-700 yang faktanya diperiksa ke dokumentasi resmi pada 28 Des 2026. Daftar halaman resminya ada di sumber.
import { drills } from "./soal/fabric-07.js";

export default {
  id: "fabric-07",
  part: "fabric",
  title: "Orkestrasi: alur kerja, parameter, jadwal, dan Airflow",
  topik: "Control flow: Get Metadata, If Condition, dan Fail, Lookup dan ForEach, Switch, Filter, Until, dan Wait, Dependency condition dan status run, Timeout, retry, secure input/output, deactivate, dan Validate, Activity kerja: notebook, SQL, KQL, pesan, dan pemeliharaan",
  lead: "Pukul 02.00 toko sudah tutup dan kamu sedang tidur. Data kemarin tetap harus tersalin, dibersihkan, dan siap dibaca Bu Ratna pukul tujuh.",
  pembuka: `<p>Pukul 02.00 toko sudah tutup dan kamu sedang tidur. Data kemarin tetap harus tersalin, dibersihkan, dan siap dibaca Bu Ratna pukul tujuh. Kalau berkas kurir telat, pipeline harus tahu harus berbuat apa. Kalau ada yang gagal, kamu harus diberi tahu.</p>
<p>Bab ini tentang mengatur semua itu. Mulai dari cabang dan perulangan di kanvas, rumus yang nilainya berubah tiap run, notebook yang menerima nilai dari luar, sampai jadwal, pemicu kejadian, dan Apache Airflow.</p>`,
  minutes: 80,
  goals: [
    "Menyusun pipeline yang bercabang, mengulang, dan berhenti dengan pesan yang jelas",
    "Menebak status pipeline dari susunan panah antar-activity",
    "Membaca dan menghitung hasil expression, termasuk yang menyangkut tanggal",
    "Mengirim nilai ke notebook dan menerima hasilnya",
    "Memilih antara jadwal, pemicu kejadian, dan run conditions",
    "Mengatur pool Apache Airflow dan menjalankan item Fabric dari DAG",
  ],
  terms: [
    { term: "control flow", def: "Kelompok activity yang mengatur jalannya pipeline, bukan memindahkan data." },
    { term: "Get Metadata", def: "Activity yang mengambil keterangan tentang data, misalnya ada atau tidak." },
    { term: "If Condition", def: "Activity yang menjalankan salah satu dari dua cabang menurut syarat." },
    { term: "Fail activity", def: "Activity yang sengaja menggagalkan pipeline dengan pesan dan kode buatanmu." },
    { term: "Lookup", def: "Activity yang membaca data dan menyerahkan hasilnya ke activity berikutnya." },
    { term: "ForEach", def: "Activity yang mengulang isinya untuk tiap anggota daftar." },
    { term: "Switch", def: "Activity yang memilih satu dari banyak cabang menurut satu nilai." },
    { term: "Filter activity", def: "Activity yang menyaring daftar dengan sebuah syarat." },
    { term: "Until", def: "Activity yang mengulang isinya sampai syarat bernilai true." },
    { term: "Wait", def: "Activity yang menunggu sejumlah detik." },
    { term: "dependency condition", def: "Syarat di panah antar-activity: On success, On failure, On completion, atau On skip." },
    { term: "retry", def: "Percobaan ulang otomatis untuk activity yang gagal." },
    { term: "Stored procedure activity", def: "Activity yang menjalankan stored procedure yang sudah ada." },
    { term: "Script activity", def: "Activity yang menjalankan perintah SQL yang ditulis langsung." },
    { term: "Webhook activity", def: "Activity yang mengirim alamat panggil balik lalu menunggu dihubungi." },
    { term: "Invoke pipeline", def: "Activity yang menjalankan pipeline lain." },
    { term: "service principal", def: "Identitas milik aplikasi, dipakai proses otomatis untuk masuk." },
    { term: "parameter", def: "Nilai masukan pipeline yang ditetapkan saat mulai dan tidak berubah selama jalan." },
    { term: "dynamic content", def: "Isi kotak pengaturan yang dihitung saat pipeline jalan." },
    { term: "variable", def: "Wadah nilai yang boleh diubah selama pipeline jalan." },
    { term: "Set variable", def: "Activity yang mengisi atau mengganti nilai variable." },
    { term: "Append variable", def: "Activity yang menambah satu anggota ke variable bertipe Array." },
    { term: "variable library", def: "Item berisi daftar variabel workspace dengan kumpulan nilai per lingkungan." },
    { term: "expression", def: "Rumus yang diawali @ dan dihitung saat pipeline jalan." },
    { term: "system variable", def: "Nilai bawaan tentang run, misalnya RunId dan TriggerTime." },
    { term: "parameter cell", def: "Sel notebook berisi nilai bawaan yang boleh ditimpa dari luar." },
    { term: "Notebook activity", def: "Activity pipeline yang menjalankan notebook." },
    { term: "base parameters", def: "Daftar nilai yang dikirim Notebook activity ke notebook." },
    { term: "exit value", def: "Satu teks yang dikembalikan notebook saat selesai lewat exit." },
    { term: "session tag", def: "Label di Notebook activity supaya beberapa notebook berbagi sesi Spark." },
    { term: "runMultiple", def: "Fungsi notebookutils untuk menjalankan banyak notebook sekaligus." },
    { term: "DAG", def: "Susunan tugas dengan arah urutan dan tanpa putaran." },
    { term: "schedule", def: "Aturan waktu yang menjalankan item secara otomatis." },
    { term: "event-based trigger", def: "Pemicu yang menjalankan pipeline ketika suatu kejadian terjadi." },
    { term: "Apache Airflow", def: "Platform open-source untuk menulis dan menjadwalkan alur kerja sebagai kode Python." },
    { term: "deferrable operator", def: "Tugas Airflow yang melepas worker selama hanya menunggu." },
    { term: "triggerer", def: "Komponen Airflow yang menunggui tugas yang menunda diri." },
  ],
  introduces: [],
  sections: [
    {
      title: "Berkas kurir belum datang, pipeline jalan terus",
      topik: "Control flow: Get Metadata, If Condition, dan Fail",
      cakup: ["1.18"],
      isi: [
        `<p>Pukul 02.00 pipeline <code>pl_shipments</code> mulai jalan. Tugasnya menyalin berkas kurir ke tabel <code>shipments</code>. Malam itu kurir telat. Berkasnya belum ada.</p>
<p>Pipeline tetap mencoba menyalin, lalu gagal dengan pesan teknis yang panjang. Dimas membaca pesannya pagi-pagi dan tidak paham. Padahal masalahnya sederhana: berkasnya belum datang.</p>
<p>Yang kamu mau sebenarnya begini. Cek dulu apakah berkasnya ada. Kalau ada, salin. Kalau tidak ada, berhenti dengan pesan yang bisa dibaca orang.</p>
<p>Perhatikan bahwa dua dari tiga langkah itu tidak memindahkan atau mengubah data apa pun. Tugasnya cuma mengatur jalan. Kelompok activity pengatur jalan seperti ini namanya <dfn>control flow</dfn>. Ingat dari bab sebelumnya, activity adalah satu kotak langkah di kanvas pipeline.</p>
<h3>Langkah 1: tanya soal berkasnya</h3>
<p>Activity yang menanyakan keterangan <i>tentang</i> data, bukan membaca isinya, namanya <dfn>Get Metadata</dfn>. Metadata artinya keterangan tentang data. Kamu memilih keterangan apa yang diminta. Misalnya:</p>
<div class="tw"><table class="t"><thead><tr><th>Yang diminta</th><th>Pertanyaannya</th><th>Contoh jawaban</th></tr></thead><tbody>
<tr><td>Exists</td><td>Berkas atau tabelnya ada atau tidak?</td><td>true atau false</td></tr>
<tr><td>Column count</td><td>Ada berapa kolom?</td><td>5</td></tr>
<tr><td>Structure</td><td>Apa nama dan tipe tiap kolomnya?</td><td>shipment_id teks, order_id angka, dan seterusnya</td></tr>
</tbody></table></div>
<p>Pilihan yang muncul bergantung pada jenis sumbernya. Satu pengecualian yang perlu kamu tahu: Get Metadata tidak bisa mengambil dari KQL database.</p>
<h3>Langkah 2: bercabang</h3>
<p>Jawaban tadi dipakai oleh <dfn>If Condition</dfn>. Activity ini menghitung satu syarat yang hasilnya benar atau salah. Di dalamnya ada dua ruang: cabang <b>True</b> dan cabang <b>False</b>. Hanya satu yang dijalankan. Syaratnya ditulis seperti ini:</p>
<pre class="file"><code>@activity('CekBerkas').output.exists</code></pre>
<p>Bacanya dari kiri. Tanda <code>@</code> artinya "hitung ini, jangan anggap teks biasa". <code>activity('CekBerkas')</code> menunjuk activity bernama CekBerkas. <code>.output</code> mengambil hasilnya. <code>.exists</code> mengambil jawaban ada atau tidaknya. Kalau berkas ada, seluruh rumus ini bernilai <code>true</code>.</p>
<h3>Langkah 3: berhenti dengan sopan</h3>
<p>Di cabang False kamu menaruh activity bernama <b>Fail</b>. Dokumentasi dan soal sering menyebutnya <dfn>Fail activity</dfn>. Tugasnya satu: membuat pipeline berstatus gagal, dengan pesan dan kode kesalahan yang kamu tulis sendiri. Misalnya pesan "Berkas kurir belum ada" dan kode <code>KURIR-01</code>.</p>
<p>Kenapa sengaja digagalkan? Karena kalau pipeline diam saja lalu berstatus berhasil, tidak ada yang tahu datanya kosong.</p>
<ol class="alur"><li>Get Metadata: berkas ada?</li><li>If Condition: exists bernilai true?</li><li>True: Copy data ke shipments</li><li>False: Fail, "Berkas kurir belum ada"</li></ol>
<p>Coba jalankan di kepala. Malam 2 November berkasnya ada: Get Metadata menjawab true, cabang True jalan, data tersalin, status berhasil. Malam 3 November berkasnya tidak ada: jawabannya false, cabang False jalan, status gagal dengan pesanmu.</p>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> "check whether a file exists" menunjuk Get Metadata. "Run different activities when a condition is true or false" menunjuk If Condition. "Fail the pipeline with a custom error message" menunjuk Fail.</p></aside>
<details class="lanjut"><summary>Siapa saja dan data apa yang dipakai di bagian Fabric</summary>
<p>TokoKita di bagian ini menjual kopi, teh, dan bahan minuman. Datanya sengaja kecil supaya setiap angka bisa kamu hitung sendiri, jadi berbeda dengan database TokoKita yang kamu query di bab-bab SQL. Kode di bagian ini dibaca, bukan dijalankan di halaman, karena butuh Fabric.</p>
<ul><li><b>Bu Ratna</b>: pemilik toko, bertanya soal angka penjualan.</li><li><b>Dimas</b>: analis yang membuat laporan.</li><li><b>Sinta</b>: mengurus aplikasi toko dan databasenya.</li><li><b>Bayu</b>: admin Fabric di kantor.</li></ul>
<div class="tw"><table class="t"><tr><th>order_id</th><th>customer_id</th><th>order_date</th><th>status</th><th class="num">total_amount</th></tr>
<tr><td>1001</td><td>C01</td><td>2026-11-02</td><td>paid</td><td class="num">170.000</td></tr><tr><td>1002</td><td>C02</td><td>2026-11-02</td><td>paid</td><td class="num">30.000</td></tr><tr><td>1003</td><td>C01</td><td>2026-11-03</td><td>cancelled</td><td class="num">45.000</td></tr><tr><td>1004</td><td>C03</td><td>2026-11-03</td><td>paid</td><td class="num">255.000</td></tr><tr><td>1005</td><td>C02</td><td>2026-11-03</td><td>pending</td><td class="num">85.000</td></tr></table></div>
<p>Pelanggan: C01 Andi (Bandung), C02 Budi (Surabaya), C03 Citra (Medan). Produk: K01 Kopi Gayo 85.000, K02 Teh Melati 30.000, K03 Gula Aren 45.000.</p></details>`,
      ],
      cek: { q: `Kamu ingin pipeline berhenti dengan status gagal dan pesan "Tabel orders kosong" kalau jumlah barisnya nol. Activity apa yang dipasang di cabang itu?`, opsi: [
        { t: "Get Metadata, karena activity itu tahu keadaan tabelnya", kenapa: "Get Metadata cuma menjawab pertanyaan tentang data. Ia tidak membuat pipeline gagal." },
        { t: "If Condition kedua, supaya cabang kosongnya dibiarkan saja", kenapa: "Cabang kosong tidak menggagalkan apa pun. Pipeline malah berstatus berhasil dan masalahnya tersembunyi." },
        { t: "Fail, lalu isi pesan dan kode kesalahannya", benar: true, kenapa: "Betul. Fail dibuat untuk menggagalkan pipeline dengan pesan yang kamu tentukan." },
      ] },
      latihan: ["fabric-07-01"],
    },
    {
      title: "Lima tabel, lima Copy data? Jangan dulu",
      topik: "Lookup dan ForEach",
      cakup: ["1.18"],
      isi: [
        `<p>Sinta minta lima tabel database toko disalin tiap malam. Kamu bisa menaruh lima Copy data di kanvas. Minggu depan ia menambah dua tabel. Bulan depan tiga lagi. Kanvasmu penuh kotak kembar.</p>
<p>Cara yang lebih enak: tulis daftar tabelnya di satu tempat, baca daftarnya, lalu jalankan <i>satu</i> Copy data berulang-ulang. Daftarnya disimpan di tabel kecil bernama <code>load_list</code>:</p>
<div class="tw"><table class="t"><thead><tr><th>table_name</th><th>is_active</th></tr></thead><tbody>
<tr><td>orders</td><td>1</td></tr>
<tr><td>customers</td><td>1</td></tr>
<tr><td>products</td><td>1</td></tr>
<tr><td>promo_lama</td><td>0</td></tr>
</tbody></table></div>
<h3>Membaca daftarnya</h3>
<p>Activity yang membaca data lalu menyerahkan hasilnya ke activity berikutnya namanya <dfn>Lookup</dfn>. Query-nya:</p>
<pre class="sql"><code>SELECT table_name FROM dbo.load_list WHERE is_active = 1;</code></pre>
<p>Hasilnya tiga baris: orders, customers, products. Baris promo_lama tersaring keluar.</p>
<p>Lookup punya satu kotak centang yang sangat sering diuji, yaitu <b>First row only</b>. Bentuk hasilnya berubah karenanya:</p>
<div class="tw"><table class="t"><thead><tr><th>First row only</th><th>Isi hasilnya</th><th>Cara membacanya</th></tr></thead><tbody>
<tr><td>Dicentang</td><td>Hanya baris pertama.</td><td><code>output.firstRow.table_name</code> bernilai orders.</td></tr>
<tr><td>Tidak dicentang</td><td>Semua baris, berupa daftar.</td><td><code>output.value</code> berisi tiga baris.</td></tr>
</tbody></table></div>
<p>Batas Lookup juga sering keluar:</p>
<ul>
<li>Paling banyak 5.000 baris. Kalau hasilnya lebih, yang dikembalikan 5.000 baris pertama.</li>
<li>Ukuran hasil paling besar 4 MB. Lewat dari itu, activity-nya gagal.</li>
<li>Paling lama 24 jam.</li>
<li>Query atau stored procedure-nya harus menghasilkan tepat satu tabel hasil.</li>
</ul>
<p>Jadi Lookup untuk membaca daftar atau pengaturan. Memindahkan data tetap tugas Copy data.</p>
<p>Kamu sebenarnya sudah pernah bertemu Lookup. Di pola empat kotak <a href="#fabric-06">Bab 7</a>, dua activity yang membaca batas lama dan batas baru itu Lookup. First row only-nya dicentang, karena hasilnya memang cuma satu baris.</p>
<h3>Mengulang untuk tiap baris</h3>
<p>Daftar tadi diberikan ke <dfn>ForEach</dfn>. Activity ini menjalankan isi di dalamnya satu kali untuk setiap anggota daftar. Daftarnya ditulis di kotak <b>Items</b>:</p>
<pre class="file"><code>Items:  @activity('LookupTables').output.value
Nama tabel di Copy data:  @item().table_name</code></pre>
<p><code>item()</code> artinya "anggota daftar yang sedang dikerjakan sekarang". Pada putaran pertama <code>@item().table_name</code> bernilai orders. Putaran kedua customers. Ketiga products. Satu kotak Copy data, tiga kali jalan.</p>
<h3>Satu per satu atau barengan?</h3>
<p>Di pengaturan ForEach ada dua hal:</p>
<ul>
<li><b>Sequential</b>. Kalau dicentang, anggota daftar dikerjakan satu per satu. Pakai ini kalau urutannya penting.</li>
<li><b>Batch count</b>. Kalau Sequential tidak dicentang, ini jumlah anggota yang boleh dikerjakan bersamaan.</li>
</ul>
<p>Halaman batasan resmi menulis: bawaannya 20 bersamaan, paling banyak 50. Satu ForEach sanggup memuat daftar sampai 100.000 anggota.</p>
<p>Ada satu hal yang sering salah dipahami. Misalkan di dalam ForEach ada dua activity: salin, lalu cek jumlah baris. Untuk tabel orders, keduanya selalu berurutan: salin dulu, baru cek. Yang bisa barengan adalah orders, customers, dan products satu sama lain.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Menulis <code>output.value</code> padahal First row only dicentang, atau <code>output.firstRow</code> padahal tidak. Ingat pasangannya: satu baris pakai <code>firstRow</code>, semua baris pakai <code>value</code>.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> "For each table returned by a query" menunjuk Lookup lalu ForEach. "Must be processed one at a time" berarti centang Sequential. "Process up to 5 items in parallel" berarti Sequential tidak dicentang dan Batch count diisi 5.</p></aside>`,
      ],
      cek: { q: "Lookup membaca daftar tiga tabel dengan First row only dicentang, lalu hasilnya dipakai ForEach lewat output.value. Apa yang terjadi?", opsi: [
        { t: "ForEach hanya memproses baris pertama, karena daftar yang diterima berisi satu baris", kenapa: "Terdengar masuk akal, tapi dengan First row only hasilnya ada di firstRow. Bagian value tidak tersedia sama sekali." },
        { t: "Rumusnya bermasalah, karena dengan First row only tidak ada bagian value di hasil Lookup", benar: true, kenapa: "Betul. Hapus centangnya supaya semua baris tersedia di output.value." },
        { t: "ForEach memproses ketiga tabel, karena Lookup tetap menyimpan semua barisnya", kenapa: "Centang itu mengubah bentuk hasil. Baris lain tidak diserahkan ke activity berikutnya." },
      ] },
      latihan: ["fabric-07-02"],
    },
    {
      title: "Tiga jenis berkas, dan sistem kurir yang lambat",
      topik: "Switch, Filter, Until, dan Wait",
      cakup: ["1.18"],
      isi: [
        `<p>Mitra baru mengirim berkas dalam tiga bentuk: csv, json, dan parquet. Tiap bentuk butuh langkah berbeda. If Condition cuma punya dua cabang. Kamu harus menumpuk dua If Condition, dan hasilnya susah dibaca.</p>
<h3>Banyak cabang: Switch</h3>
<p><dfn>Switch</dfn> menghitung satu nilai, lalu memilih cabang yang cocok. Tiap cabang disebut <b>case</b>. Ada juga cabang <b>Default</b> untuk nilai yang tidak cocok dengan case mana pun.</p>
<div class="tw"><table class="t"><thead><tr><th>Nilai yang datang</th><th>Case yang jalan</th><th>Isinya</th></tr></thead><tbody>
<tr><td>csv</td><td>csv</td><td>Copy data biasa</td></tr>
<tr><td>json</td><td>json</td><td>Notebook pemipih data bersarang</td></tr>
<tr><td>xml</td><td>Default</td><td>Fail dengan pesan "Format tidak dikenal"</td></tr>
</tbody></table></div>
<p>Aturan memilihnya gampang. Jawaban ya atau tidak pakai If Condition. Tiga nilai atau lebih pakai Switch.</p>
<h3>Menyaring daftar: Filter</h3>
<p>Ingat daftar <code>load_list</code>. Bagaimana kalau daftar itu datang lengkap, termasuk baris yang tidak aktif, dan kamu tidak bisa mengubah query-nya? <dfn>Filter activity</dfn> (di kanvas bernama Filter) menerima sebuah daftar dan satu syarat, lalu mengembalikan anggota yang lolos.</p>
<pre class="file"><code>Items:      @activity('LookupTables').output.value
Condition:  @equals(item().is_active, 1)</code></pre>
<p>Dari empat baris, tiga lolos. Baris promo_lama terbuang. Hasilnya dipakai ForEach lewat <code>@activity('FilterAktif').output.value</code>. Kalau query-nya bisa diubah, klausa <code>WHERE</code> tetap lebih sederhana. Filter berguna kalau daftarnya sudah telanjur ada di pipeline.</p>
<h3>Mengulang sampai selesai: Until dan Wait</h3>
<p>Pagi ini lain lagi ceritanya. Sistem kurir sedang membuat berkas rekap. Kamu memintanya, lalu harus bertanya berkali-kali: sudah selesai belum?</p>
<p><dfn>Until</dfn> mengulang activity di dalamnya sampai syaratmu bernilai true. Syaratnya dicek setelah isi putaran dijalankan, jadi isinya jalan paling sedikit sekali. Supaya tidak bertanya tanpa jeda, taruh <dfn>Wait</dfn> di dalamnya. Wait cuma menunggu sejumlah detik.</p>
<div class="tw"><table class="t"><thead><tr><th>Jam</th><th>Putaran</th><th>Jawaban sistem kurir</th><th>Until berhenti?</th></tr></thead><tbody>
<tr><td>07.00</td><td>1: tanya, lalu Wait 300 detik</td><td>belum</td><td>Tidak</td></tr>
<tr><td>07.05</td><td>2: tanya, lalu Wait 300 detik</td><td>belum</td><td>Tidak</td></tr>
<tr><td>07.10</td><td>3: tanya, lalu Wait 300 detik</td><td>selesai</td><td>Ya, lanjut ke langkah berikutnya</td></tr>
</tbody></table></div>
<p>Jam di tabel itu dibulatkan. Waktu untuk bertanya sendiri tidak dihitung.</p>
<p>Dua hal yang sering diuji:</p>
<ul>
<li>Kalau activity <i>di dalam</i> Until gagal, Until tidak berhenti. Ia terus mengulang.</li>
<li>Karena itu Until punya batas waktu (<b>timeout</b>). Isi batas yang masuk akal, misalnya satu jam, supaya pipeline tidak berputar seharian.</li>
</ul>
<h3>Pilih yang mana?</h3>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pakai</th></tr></thead><tbody>
<tr><td>Dua jalur berdasarkan benar atau salah</td><td>If Condition</td></tr>
<tr><td>Banyak jalur berdasarkan satu nilai</td><td>Switch</td></tr>
<tr><td>Kerjakan sekali untuk tiap anggota daftar</td><td>ForEach</td></tr>
<tr><td>Ulangi sampai keadaan tertentu tercapai</td><td>Until</td></tr>
<tr><td>Buang anggota daftar yang tidak memenuhi syarat</td><td>Filter</td></tr>
<tr><td>Jeda beberapa detik</td><td>Wait</td></tr>
</tbody></table></div>
<h3>Membaca soalnya</h3>
<p>Cari kata yang menunjukkan bentuk alurnya. "Depending on the value of" dengan tiga nilai atau lebih mengarah ke Switch. "Until the status is" atau "keep checking" mengarah ke Until. "Only the items that meet a condition" mengarah ke Filter.</p>
<p>Contoh satu baris: "Poll the courier API every five minutes until the report is ready" berarti Until, dengan Wait 300 detik di dalamnya.</p>`,
      ],
      cek: { q: "Di dalam Until ada activity yang memanggil sistem kurir. Panggilan itu gagal di putaran kedua. Apa yang dilakukan Until?", opsi: [
        { t: "Tetap mengulang sampai syaratnya terpenuhi atau batas waktunya habis", benar: true, kenapa: "Betul. Kegagalan di dalam tidak menghentikan Until. Itu sebabnya batas waktu penting." },
        { t: "Langsung berhenti dan menandai pipeline gagal saat itu juga", kenapa: "Banyak orang mengira begitu karena biasanya kegagalan menghentikan jalur. Until tidak." },
        { t: "Melompati Wait dan segera mencoba lagi tanpa jeda", kenapa: "Kegagalan satu activity tidak mengubah cara kerja perulangannya menjadi tanpa jeda." },
      ] },
      latihan: ["fabric-07-04"],
    },
    {
      title: "Copy gagal, tapi status pipeline hijau",
      topik: "Dependency condition dan status run",
      cakup: ["1.18"],
      isi: [
        `<p>Pukul 08.00 Bu Ratna bertanya kenapa angka penjualan kemarin tidak ada. Kamu cek pipeline semalam: statusnya berhasil. Kamu buka lebih dalam: Copy orders gagal. Lho, kok bisa?</p>
<p>Jawabannya ada di panah antar-activity. Tiap panah membawa syarat: "jalankan yang berikutnya <i>kalau</i> yang sebelumnya begini". Syarat di panah ini namanya <dfn>dependency condition</dfn>. Ada empat.</p>
<div class="tw"><table class="t"><thead><tr><th>Syarat</th><th>Warna panah</th><th>Activity berikutnya jalan kalau yang sebelumnya</th></tr></thead><tbody>
<tr><td>On success</td><td>Hijau</td><td>berhasil.</td></tr>
<tr><td>On failure</td><td>Merah</td><td>gagal.</td></tr>
<tr><td>On completion</td><td>Biru</td><td>selesai, entah berhasil entah gagal.</td></tr>
<tr><td>On skip</td><td>Abu-abu</td><td>dilewati, alias tidak dijalankan sama sekali.</td></tr>
</tbody></table></div>
<p>Kapan sebuah activity dilewati? Kalau syarat di panah masuknya tidak terpenuhi. Contoh: A gagal. B tersambung dari A lewat On success. B tidak jalan, jadi statusnya Skipped. C yang tersambung dari B lewat On skip akan jalan.</p>
<h3>Dua panah masuk berarti "dan"</h3>
<p>Copy orders dan Copy customers sama-sama punya panah On failure ke satu activity email. Kapan email terkirim? Coba tebak dulu.</p>
<div class="tw"><table class="t"><thead><tr><th>Copy orders</th><th>Copy customers</th><th>Email terkirim?</th></tr></thead><tbody>
<tr><td>gagal</td><td>berhasil</td><td>Tidak</td></tr>
<tr><td>berhasil</td><td>gagal</td><td>Tidak</td></tr>
<tr><td>gagal</td><td>gagal</td><td>Ya</td></tr>
</tbody></table></div>
<p>Kalau satu activity menerima panah dari beberapa activity, <b>semua</b> syaratnya harus terpenuhi. Kalau maumu "email kalau salah satu gagal", pasang satu activity email untuk tiap Copy.</p>
<h3>Kenapa statusnya bisa hijau</h3>
<p>Aturan penentuan status ini dijelaskan di dokumentasi Azure Data Factory, pendahulu pipeline Fabric. Dokumentasi Fabric menyebut sebagian besar pola orkestrasinya berlaku juga di Fabric. Aturannya dua langkah:</p>
<ol>
<li>Lihat activity paling ujung, yaitu yang tidak punya panah keluar. Kalau activity ujung itu dilewati, lihat activity sebelumnya.</li>
<li>Pipeline berhasil hanya kalau semua yang dilihat itu berhasil.</li>
</ol>
<p>Sekarang hitung tiga susunan ini. Di semuanya, Copy orders <b>gagal</b> dan email berhasil terkirim.</p>
<div class="tw"><table class="t"><thead><tr><th>Susunan</th><th>Yang dinilai</th><th>Status pipeline</th></tr></thead><tbody>
<tr><td>Hanya panah On failure ke email</td><td>Email, ujung satu-satunya. Berhasil.</td><td>Berhasil</td></tr>
<tr><td>On success ke notebook, On failure ke email</td><td>Email berhasil. Notebook dilewati, jadi dinilai Copy orders yang gagal.</td><td>Gagal</td></tr>
<tr><td>Seperti baris kedua, ditambah satu activity kosong lewat On skip dari notebook</td><td>Email berhasil. Activity kosong itu jalan dan berhasil.</td><td>Berhasil</td></tr>
</tbody></table></div>
<p>Susunan pertama itulah yang menipumu tadi pagi. Kegagalannya sudah "ditangani" dengan email, jadi statusnya hijau. Kalau kamu ingin tetap merah, taruh Fail setelah email.</p>
<h3>On completion: pakai dengan sengaja</h3>
<p>On completion cocok untuk langkah yang harus jalan apa pun hasilnya, misalnya mencatat jam selesai. Jangan pakai untuk notebook pembersih yang butuh data dari Copy. Kalau Copy gagal, notebook itu tetap jalan di atas data kosong atau data kemarin.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Soal suka menggambarkan beberapa panah On failure menuju satu activity, lalu hanya satu yang gagal. Jawabannya: activity itu tidak jalan.</p></aside>`,
      ],
      cek: { q: "Pipeline berisi Copy data, lalu satu activity Teams yang hanya tersambung lewat On failure. Copy gagal dan pesan Teams terkirim. Apa status pipeline?", opsi: [
        { t: "Gagal, karena ada satu activity yang gagal di dalam pipeline itu", kenapa: "Status tidak dihitung dari semua activity. Yang dinilai activity ujungnya." },
        { t: "Berhasil, karena activity ujungnya adalah Teams dan ia berhasil", benar: true, kenapa: "Betul. Ini pola menangkap kegagalan. Tambahkan Fail setelah Teams kalau statusnya harus tetap gagal." },
        { t: "Dilewati, karena jalur utama pipeline tidak sampai selesai", kenapa: "Skipped adalah status activity yang syaratnya tidak terpenuhi, bukan hasil di susunan ini." },
      ] },
      latihan: ["fabric-07-05"],
    },
    {
      title: "Database sibuk sebentar, pipeline langsung menyerah",
      topik: "Timeout, retry, secure input/output, deactivate, dan Validate",
      cakup: ["1.18"],
      isi: [
        `<p>Pukul 02.00 Copy orders gagal karena database toko sedang sibuk mencadangkan data. Pukul 02.05 database sudah normal lagi. Tapi pipeline sudah telanjur berstatus gagal.</p>
<p>Manusia akan coba sekali lagi beberapa menit kemudian. Pipeline juga bisa. Percobaan ulang otomatis ini namanya <dfn>retry</dfn>. Pengaturannya ada di tab <b>General</b> sebuah activity.</p>
<div class="tw"><table class="t"><thead><tr><th>Pengaturan</th><th>Artinya</th><th>Bawaan</th></tr></thead><tbody>
<tr><td>Timeout</td><td>Lama paling lama activity boleh jalan. Formatnya D.HH:MM:SS, yaitu hari, jam, menit, detik.</td><td>12 jam</td></tr>
<tr><td>Enable retries</td><td>Centang ini supaya activity yang gagal dicoba lagi.</td><td>-</td></tr>
<tr><td>Retry</td><td>Berapa kali dicoba lagi.</td><td>1</td></tr>
<tr><td>Retry interval (sec)</td><td>Jeda antar-percobaan, dalam detik.</td><td>30</td></tr>
<tr><td>Retry conditions (preview)</td><td>Percobaan ulang hanya untuk kesalahan tertentu yang kamu pilih (preview per Desember 2026).</td><td>Kosong</td></tr>
</tbody></table></div>
<p><code>0.02:00:00</code> dibaca nol hari, dua jam. Soal batas paling tinggi timeout, dua halaman Microsoft berbeda: halaman activity menulis tujuh hari, halaman batasan Data Factory menulis 24 jam. Angka bawaannya, 12 jam, tidak diperdebatkan.</p>
<p>Coba hitung. Retry diisi 3 dan jedanya 120 detik. Berapa kali activity dijalankan kalau terus gagal?</p>
<details><summary>Lihat hitungannya</summary><p>Satu percobaan pertama ditambah 3 percobaan ulang, jadi 4 kali. Jeda di antaranya 3 kali 120 detik, yaitu 6 menit, di luar lama tiap percobaan.</p></details>
<p>Retry menolong untuk gangguan sesaat: jaringan putus sebentar, sumber sedang sibuk. Retry tidak menolong kalau nama tabelnya salah. Salah nama tetap salah di percobaan keempat.</p>
<h3>Menyembunyikan isi rahasia</h3>
<p>Di tab yang sama ada <b>Secure input</b> dan <b>Secure output</b>. Kalau dicentang, masukan atau hasil activity itu tidak muncul di catatan proses. Pakai untuk activity yang membawa kata sandi atau data pribadi.</p>
<h3>Mematikan sementara tanpa menghapus</h3>
<p>Kamu sedang membangun pipeline, dan activity email belum siap. Tidak perlu dihapus. Di tab General, ubah <b>Activity state</b> menjadi <b>Deactivated</b>. Lalu pilih <b>Mark activity as</b>: Succeeded, Failed, atau Skipped. Pilihan ini menentukan panah mana yang diikuti.</p>
<div class="tw"><table class="t"><thead><tr><th>Mark activity as</th><th>Panah yang jalan</th></tr></thead><tbody>
<tr><td>Succeeded</td><td>On success atau On completion</td></tr>
<tr><td>Failed</td><td>On failure atau On completion</td></tr>
<tr><td>Skipped</td><td>On skip</td></tr>
</tbody></table></div>
<p>Activity yang dimatikan benar-benar tidak dijalankan. Ia juga tidak diperiksa saat pipeline divalidasi, jadi kolom wajibnya boleh kosong. Hati-hati: hasilnya tidak ada. Activity lain yang membaca hasilnya bisa error.</p>
<h3>Periksa sebelum jalan</h3>
<p>Di kanvas ada tombol <b>Validate</b>. Ia memeriksa pengaturan pipeline, misalnya kolom wajib yang lupa diisi, sebelum kamu menjalankannya. Validate tidak memindahkan data apa pun.</p>
<p>Satu batas lagi: satu pipeline paling banyak berisi 120 activity, termasuk yang tersimpan di dalam ForEach, If Condition, dan sejenisnya.</p>
<aside class="soal"><p><b>Di soal ujian.</b> "Transient network errors" menunjuk retry. "Sensitive values must not appear in logs" menunjuk Secure input atau Secure output. "Skip an activity during testing without deleting it" menunjuk Deactivated.</p></aside>`,
      ],
      cek: { q: "Activity Web di pipeline mengirim token rahasia dalam permintaannya. Token itu tidak boleh terlihat di catatan proses. Apa yang kamu centang?", opsi: [
        { t: "Secure input, karena tokennya ada di masukan activity", benar: true, kenapa: "Betul. Secure input menyembunyikan apa yang dikirim ke activity." },
        { t: "Secure output, karena catatan proses adalah hasil keluaran", kenapa: "Secure output menyembunyikan hasil activity. Token di permintaan adalah masukan." },
        { t: "Deactivated, supaya activity tidak tercatat sama sekali", kenapa: "Activity yang dimatikan tidak dijalankan, jadi permintaannya tidak pernah terkirim." },
      ] },
      latihan: ["fabric-07-07"],
    },
    {
      title: "Siapa yang mengerjakan apa di kanvas?",
      topik: "Activity kerja: notebook, SQL, KQL, pesan, dan pemeliharaan",
      cakup: ["1.18"],
      isi: [
        `<p>Alur malam TokoKita sudah jelas di kertas: salin data, bersihkan, jalankan prosedur di warehouse, segarkan laporan, lalu kabari tim. Sekarang kamu mencari kotak yang pas untuk tiap langkah. Daftar activity di kanvas panjang sekali.</p>
<p>Tidak perlu dihafal satu per satu sekaligus. Kelompokkan menurut pekerjaannya.</p>
<h3>Mengolah data</h3>
<ul>
<li><b>Notebook</b> menjalankan notebook Spark.</li>
<li><b>Spark job definition</b> menjalankan program Spark yang sudah dikemas sebagai berkas.</li>
<li><b>Dataflow</b> menjalankan Dataflow Gen2.</li>
<li><b>Copy data</b> dan <b>Copy job</b> memindahkan data.</li>
<li><b>Delete data</b> menghapus berkas, misalnya berkas lama sebelum menyalin yang baru.</li>
</ul>
<h3>Menjalankan SQL dan KQL</h3>
<p>Kamu punya prosedur bernama <code>dbo.usp_build_daily_sales</code> di warehouse <code>wh_gold</code>. Kotak yang menjalankan stored procedure namanya <dfn>Stored procedure activity</dfn>. Nilai masukannya bisa kamu ketik, atau diambil daftarnya dengan tombol <b>Import</b>.</p>
<p>Kalau kamu cuma mau menulis perintah SQL langsung di kotaknya, tanpa membuat prosedur dulu, pakai <dfn>Script activity</dfn>. Ada dua jenis:</p>
<div class="tw"><table class="t"><thead><tr><th>Jenis</th><th>Untuk</th><th>Contoh</th></tr></thead><tbody>
<tr><td>Query</td><td>Perintah yang mengembalikan hasil.</td><td><code>SELECT COUNT(*) FROM dbo.daily_sales</code></td></tr>
<tr><td>NonQuery</td><td>Perintah yang mengubah data atau struktur.</td><td><code>DELETE FROM dbo.daily_sales WHERE sales_date = '2026-11-03'</code></td></tr>
</tbody></table></div>
<p>Untuk KQL database ada <b>KQL activity</b>, yang menjalankan perintah KQL. Script activity tidak bisa dipakai dengan sumber KQL database.</p>
<h3>Mengirim kabar</h3>
<ul>
<li><b>Office 365 Outlook</b> mengirim email.</li>
<li><b>Teams</b> menulis pesan di kanal atau obrolan grup.</li>
</ul>
<h3>Menyegarkan dan merawat</h3>
<ul>
<li><b>Semantic model refresh</b> menyegarkan model data yang dipakai laporan Power BI.</li>
<li><b>Lakehouse maintenance</b> merapikan tabel di lakehouse secara rutin.</li>
<li><b>Refresh materialized lake view</b> menghitung ulang tabel turunan di lakehouse yang hasilnya disimpan dari sebuah query.</li>
<li><b>Refresh SQL analytics endpoint</b> membuat SQL analytics endpoint segera melihat data terbaru.</li>
</ul>
<p>Yang terakhir ini sering jadi soal. Notebook selesai menulis tabel pukul 02.20. Langkah berikutnya membaca lewat SQL analytics endpoint pukul 02.20 juga. Keterangan tabel di endpoint bisa belum sempat menyusul, jadi data barunya belum kelihatan. Taruh activity penyegar di antaranya.</p>
<p>Setelah jalan, jendela hasilnya menulis salah satu dari tiga status:</p>
<div class="tw"><table class="t"><thead><tr><th>Status di hasil</th><th>Artinya</th></tr></thead><tbody>
<tr><td>Success</td><td>Data yang belum tersinkron sudah disinkronkan.</td></tr>
<tr><td>NotRun</td><td>Penyegaran tidak dijalankan, biasanya karena tidak ada data baru sejak sinkron terakhir.</td></tr>
<tr><td>Failure</td><td>Ada yang salah.</td></tr>
</tbody></table></div>
<p>Status itu beda dari status activity-nya. Penyegaran juga bisa gagal kalau tabelnya sedang ditulis proses lain, karena keduanya berebut kunci. Karena itu, taruh satu activity penyegar di paling akhir, sesudah semua penulisan selesai.</p>
<h3>Memanggil layanan di luar Fabric</h3>
<ul>
<li><b>Functions</b> menjalankan Azure Function, yaitu potongan program kecil yang berjalan di Azure.</li>
<li><b>Azure Databricks</b> menjalankan pekerjaan di Azure Databricks, layanan Spark lain di Azure.</li>
<li><b>Azure Machine Learning</b> menjalankan pekerjaan pembelajaran mesin, yaitu pelatihan model prediksi.</li>
<li><b>Azure Batch</b> menjalankan skrip di Azure Batch, layanan untuk menjalankan banyak tugas komputasi sekaligus.</li>
<li><b>Web</b> dan <b>Webhook</b> memanggil layanan web. Bedanya dibahas di bagian berikutnya.</li>
</ul>
<aside class="soal"><p><b>Di soal ujian.</b> "Run an existing stored procedure" menunjuk Stored procedure. "Run a T-SQL statement without creating a stored procedure" menunjuk Script. "Ensure that the latest lakehouse data is visible to the SQL analytics endpoint" menunjuk Refresh SQL analytics endpoint.</p></aside>`,
      ],
      cek: { q: "Sebelum memuat ulang, kamu perlu menjalankan satu perintah DELETE di warehouse. Belum ada prosedur untuk itu dan kamu tidak mau membuatnya. Pakai apa?", opsi: [
        { t: "Stored procedure, karena perintahnya dijalankan di dalam warehouse", kenapa: "Activity itu butuh prosedur yang sudah ada. Di cerita ini tidak ada." },
        { t: "Script jenis NonQuery, karena perintahnya mengubah data", benar: true, kenapa: "Betul. NonQuery untuk perintah yang mengubah data atau struktur." },
        { t: "Lookup, karena activity itu bisa menjalankan query SQL", kenapa: "Lookup dipakai untuk membaca hasil, bukan untuk menghapus data." },
      ] },
      latihan: ["fabric-07-09"],
    },
    {
      title: "Tunggu Bu Ratna bilang boleh",
      topik: "Approval, Web, dan Webhook",
      cakup: ["1.18"],
      isi: [
        `<p>Bu Ratna tidak mau angka penjualan bulanan terbit sebelum ia lihat. Jadi pipeline harus berhenti di tengah, bertanya, lalu lanjut sesuai jawabannya.</p>
<h3>Menunggu keputusan orang: Approval</h3>
<p>Activity <b>Approval</b> mengirim permintaan setuju atau tolak ke penilai, lalu menahan pipeline sampai ada jawaban. Ada tiga tipe:</p>
<div class="tw"><table class="t"><thead><tr><th>Tipe</th><th>Permintaan sampai sebagai</th><th>Yang diisi</th></tr></thead><tbody>
<tr><td>Outlook 365</td><td>Email dengan tombol Approve dan Reject.</td><td>Connection, judul Request, Description (boleh kosong), alamat Approver.</td></tr>
<tr><td>Microsoft Teams</td><td>Pesan Teams berisi tautan setuju atau tolak.</td><td>Connection, judul Request, Description, dikirim ke kanal atau obrolan grup.</td></tr>
<tr><td>Custom endpoint</td><td>Permintaan HTTP ke alamat layananmu.</td><td>Connection dan isi permintaan (Body).</td></tr>
</tbody></table></div>
<p>Jalurnya dua. Kalau disetujui, pipeline ikut jalur success. Kalau ditolak, ikut jalur failure. Kalau tidak ada yang menjawab sampai <b>Timeout</b> di tab General habis, activity gagal dan ikut jalur penolakan juga.</p>
<ol class="alur"><li>Hitung penjualan November</li><li>Approval: Bu Ratna, timeout 1 hari</li><li>Setuju: segarkan laporan</li><li>Tolak atau habis waktu: email ke kamu</li></ol>
<p>Rincian lain yang perlu kamu tahu:</p>
<ul>
<li>Orang yang tercatat sebagai peminta otomatis adalah orang terakhir yang mengubah pipeline.</li>
<li>Penilai menjawab lewat tautan di pesan, yang membuka tab <b>Review</b> di Monitor hub. Kalau ada beberapa permintaan, bisa disetujui atau ditolak sekaligus di sana.</li>
<li>Tipe Outlook 365 dan Teams tidak mendukung pembatasan penilai berdasarkan peran. Kalau butuh itu, pakai Custom endpoint.</li>
</ul>
<h3>Memanggil layanan web: Web atau Webhook?</h3>
<p>Kurir punya layanan web. Ada dua kebutuhan yang mirip tapi beda.</p>
<p>Kebutuhan pertama: tanya tarif hari ini. Layanan menjawab dalam satu detik. Kamu memakai activity <b>Web</b>. Ia mengirim permintaan dan menerima jawabannya. Metode yang didukung GET, POST, PUT, DELETE, dan PATCH. Ukuran jawaban paling besar 4 MB.</p>
<p>Kebutuhan kedua: minta rekap tahunan. Kurir butuh 40 menit untuk membuatnya. Permintaan biasa tidak cocok untuk menunggu selama itu. Kamu butuh cara "ini alamatku, hubungi aku kalau sudah selesai". Alamat untuk dihubungi balik itu disebut <i>callback URL</i>. Activity yang mengirim callback URL lalu menunggu dihubungi namanya <dfn>Webhook activity</dfn>.</p>
<div class="tw"><table class="t"><thead><tr><th>Jam</th><th>Yang terjadi</th></tr></thead><tbody>
<tr><td>07.00</td><td>Webhook mengirim permintaan beserta callback URL. Pipeline menunggu.</td></tr>
<tr><td>07.40</td><td>Sistem kurir selesai dan memanggil callback URL.</td></tr>
<tr><td>07.40</td><td>Pipeline lanjut ke activity berikutnya.</td></tr>
</tbody></table></div>
<p>Webhook hanya mendukung metode POST. Dibanding Until dan Wait, caranya terbalik: bukan kamu yang bolak-balik bertanya, mereka yang memberi tahu. Syaratnya, layanan di seberang memang bisa memanggil callback URL. Kalau tidak bisa, kembali ke Until.</p>
<aside class="soal"><p><b>Di soal ujian.</b> "Requires a manager to approve before continuing" menunjuk Approval. "Pass a callback URL and wait for the external service to call it" menunjuk Webhook.</p></aside>
<p>Contoh satu baris: diskon di atas 30 persen baru boleh dipakai setelah Bu Ratna menekan Approve.</p>`,
      ],
      cek: { q: "Approval bertipe Outlook 365 punya timeout dua jam. Penilai sedang cuti dan tidak menjawab. Apa yang terjadi setelah dua jam?", opsi: [
        { t: "Permintaannya dianggap disetujui, supaya pekerjaan tidak tertahan", kenapa: "Diam tidak pernah berarti setuju di activity ini." },
        { t: "Pipeline terus menunggu sampai penilai kembali dan menjawab", kenapa: "Timeout membatasi lama menunggu. Setelah habis, activity tidak menunggu lagi." },
        { t: "Activity gagal dan pipeline mengikuti jalur penolakan", benar: true, kenapa: "Betul. Habis waktu diperlakukan sama dengan ditolak." },
      ] },
      latihan: ["fabric-07-08"],
    },
    {
      title: "Satu pipeline sudah 60 kotak",
      topik: "Invoke pipeline: pipeline induk dan anak",
      cakup: ["1.18"],
      isi: [
        `<p><code>pl_harian</code> kini berisi 60 activity. Mencari satu kotak saja susah. Bagian yang memuat dimensi juga dibutuhkan pipeline mingguan, dan kamu tergoda menyalin-tempelnya.</p>
<p>Pecah saja. Pipeline kecil <code>pl_dimensi</code> mengerjakan dimensi. Pipeline lain memanggilnya. Activity yang menjalankan pipeline lain namanya <dfn>Invoke pipeline</dfn>. Yang memanggil disebut pipeline induk, yang dipanggil pipeline anak. Kalau anaknya meminta nilai masukan, induk mengisinya di activity ini.</p>
<h3>Tunggu atau tinggal?</h3>
<p>Ada pilihan <b>Wait on completion</b>:</p>
<div class="tw"><table class="t"><thead><tr><th>Pilihan</th><th>Yang terjadi</th><th>Cocok kalau</th></tr></thead><tbody>
<tr><td>Menunggu anak selesai</td><td>Activity berikutnya jalan setelah anak selesai.</td><td>Fakta penjualan baru boleh dimuat setelah dimensi siap.</td></tr>
<tr><td>Tidak menunggu</td><td>Induk langsung lanjut, anak jalan sendiri secara paralel.</td><td>Langkah berikutnya tidak bergantung pada anak.</td></tr>
</tbody></table></div>
<h3>Dua versi activity</h3>
<p>Saat ini ada dua activity Invoke pipeline, dan bedanya sering ditanyakan:</p>
<div class="tw"><table class="t"><thead><tr><th>Kemampuan</th><th>Legacy (versi lama)</th><th>Versi baru</th></tr></thead><tbody>
<tr><td>Memanggil pipeline di workspace yang sama</td><td>Bisa</td><td>Bisa</td></tr>
<tr><td>Memanggil pipeline di workspace lain</td><td>Tidak</td><td>Bisa</td></tr>
<tr><td>Memanggil pipeline Azure Data Factory atau Synapse</td><td>Tidak</td><td>Bisa</td></tr>
<tr><td>Memantau jalannya pipeline anak</td><td>Hanya induk yang bisa dipantau</td><td>Bisa</td></tr>
</tbody></table></div>
<p>Azure Data Factory dan Synapse adalah layanan pipeline Microsoft yang lebih lama di Azure.</p>
<h3>Versi baru butuh connection</h3>
<p>Kamu mengisi <b>Type</b> (Fabric, Azure Data Factory, atau Synapse), <b>Connection</b>, lalu memilih workspace dan pipelinenya. Connection menyimpan identitas yang dipakai untuk memanggil. Ada tiga pilihan jenis autentikasi (cara membuktikan siapa yang memanggil):</p>
<ul>
<li><b>Organizational account</b>: akun kerja seseorang.</li>
<li><dfn>Service principal</dfn>: identitas milik sebuah aplikasi, bukan milik orang. Ia dibuat di Microsoft Entra ID dan punya rahasia sendiri. Proses otomatis tetap jalan walaupun karyawan yang membuatnya sudah pindah.</li>
<li><b>Workspace identity</b>: identitas khusus milik sebuah workspace, dibuat dari pengaturan workspace.</li>
</ul>
<p>Untuk dua yang terakhir, admin tenant perlu mengizinkan pengaturan <b>Service principals can call Fabric public APIs</b>. Bawaannya mati. Identitasnya juga perlu diberi peran di workspace pipeline anak. Contributor cukup untuk kebanyakan kasus.</p>
<aside class="soal"><p><b>Di soal ujian.</b> "A pipeline in another workspace" atau "monitor the child pipeline" menunjuk Invoke pipeline versi baru, bukan Legacy.</p></aside>
<h3>Contoh pembagiannya</h3>
<div class="tw"><table class="t"><thead><tr><th>Pipeline</th><th>Isinya</th></tr></thead><tbody>
<tr><td><code>pl_harian</code> (induk)</td><td>Memanggil <code>pl_dimensi</code>, menunggu, lalu memanggil <code>pl_fakta</code>.</td></tr>
<tr><td><code>pl_dimensi</code> (anak)</td><td>Memuat pelanggan dan produk.</td></tr>
<tr><td><code>pl_fakta</code> (anak)</td><td>Memuat pesanan dan pengiriman.</td></tr>
</tbody></table></div>
<p>Pesanan 1004 milik pelanggan C03. Kalau <code>pl_fakta</code> jalan sebelum <code>pl_dimensi</code> selesai, Citra bisa belum ada di tabel pelanggan. Itu sebabnya panggilan pertama harus menunggu.</p>
<p>Keuntungan lain: <code>pl_dimensi</code> cukup dibuat sekali. Pipeline mingguan memanggil yang sama, jadi perbaikan di satu tempat berlaku untuk keduanya.</p>
<p>Satu hal jangan dibuat berlebihan. Pipeline berisi lima activity tidak perlu dipecah. Pecah kalau kanvasnya sudah susah dibaca atau ada bagian yang dipakai berulang.</p>`,
      ],
      cek: { q: "Pipeline induk di workspace TokoKita-Prod harus memanggil pipeline di workspace lain, menunggunya selesai, dan memantau anaknya. Apa yang dipakai?", opsi: [
        { t: "Invoke pipeline versi baru dengan connection, dan menunggu selesai", benar: true, kenapa: "Betul. Versi baru bisa lintas workspace dan memantau pipeline anak." },
        { t: "Invoke pipeline Legacy dengan pilihan menunggu selesai dicentang", kenapa: "Legacy bisa menunggu, tapi hanya untuk pipeline di workspace yang sama." },
        { t: "Activity Web yang memanggil pipeline lalu langsung lanjut", kenapa: "Ini tidak menunggu anaknya selesai dan tidak memberi pemantauan anak." },
      ] },
      latihan: ["fabric-07-10"],
    },
    {
      title: "Muat ulang data 3 November, tanpa mengubah pipeline",
      topik: "Parameter, variable, variable library, dan dynamic content",
      cakup: ["1.18"],
      isi: [
        `<p>Pipeline malam menyalin pesanan "kemarin". Hari ini Bu Ratna minta data 3 November dimuat ulang. Tanggal itu tertulis keras di query. Kamu harus mengubah pipeline, menjalankannya, lalu mengembalikannya lagi. Rawan lupa.</p>
<p>Lebih enak kalau tanggalnya ditanyakan saat pipeline dimulai. Nilai masukan seperti itu namanya <dfn>parameter</dfn>. Kamu membuatnya dengan klik latar kanvas, tab <b>Parameters</b>, <b>+ New</b>, lalu memberi nama, tipe, dan nilai bawaan. Sekali pipeline jalan, nilainya tetap sampai selesai.</p>
<h3>Mengisi kotak dengan hitungan</h3>
<p>Sekarang kotak query di Copy data tidak boleh berisi teks tetap. Klik kotaknya, pilih <b>Add <dfn>dynamic content</dfn></b>, lalu pilih parameternya. Dynamic content artinya isi kotak yang dihitung saat pipeline jalan.</p>
<pre class="sql"><code>SELECT order_id, customer_id, total_amount
FROM dbo.orders
WHERE order_date = '@{pipeline().parameters.load_date}';</code></pre>
<p>Kalau <code>load_date</code> diisi <code>2026-11-03</code>, query yang benar-benar dikirim berakhir dengan <code>WHERE order_date = '2026-11-03';</code>. Bagian <code>@{ }</code> diganti nilainya. Tanda kutip tunggal di luarnya tetap, karena SQL butuh tanggal sebagai teks. Dari data kita, query itu mengembalikan tiga pesanan: 1003, 1004, dan 1005.</p>
<h3>Kalau nilainya perlu berubah di tengah jalan</h3>
<p>Parameter tidak bisa diubah setelah pipeline jalan. Misalkan kamu ingin mencatat nama tabel yang gagal satu per satu. Wadah yang boleh diubah selama pipeline jalan namanya <dfn>variable</dfn>. Dibuat di tab <b>Variables</b>, dengan tipe String (teks), Bool (benar atau salah), atau Array (daftar).</p>
<p>Mengubah isinya memakai dua activity:</p>
<ul>
<li><dfn>Set variable</dfn> mengisi atau mengganti nilainya. Activity ini juga bisa menyetel <b>Pipeline return value</b>, yaitu nilai yang dikembalikan pipeline kepada pemanggilnya.</li>
<li><dfn>Append variable</dfn> menambahkan satu anggota di ujung variable bertipe Array.</li>
</ul>
<div class="tw"><table class="t"><thead><tr><th>Langkah</th><th>Isi variable gagal</th></tr></thead><tbody>
<tr><td>Awal</td><td>[ ]</td></tr>
<tr><td>Append variable: customers</td><td>[ customers ]</td></tr>
<tr><td>Append variable: products</td><td>[ customers, products ]</td></tr>
</tbody></table></div>
<p>Hati-hati di dalam ForEach yang tidak Sequential. Variable berlaku untuk seluruh pipeline, jadi beberapa anggota yang jalan bersamaan menulis ke wadah yang sama. Set variable di sana bisa saling menimpa.</p>
<h3>Nilai yang beda per workspace</h3>
<p>Di TokoKita-Dev pipeline membaca server uji. Di TokoKita-Prod ia membaca server asli. Nilai seperti ini disimpan di luar pipeline, dalam item bernama <dfn>variable library</dfn>, yaitu daftar variabel milik workspace. Tiap variabel punya nilai bawaan dan bisa punya beberapa <b>value set</b>, yaitu kumpulan nilai pengganti untuk lingkungan lain. Satu kumpulan yang <b>aktif</b> dalam satu waktu.</p>
<p>Di pipeline, kamu membuat rujukannya di tab <b>Library variables</b>, lalu memakainya lewat Add dynamic content. Tipe yang bisa dipakai pipeline: Boolean, DateTime, Guid (kode unik panjang), Integer, dan String. Tipe <b>Number tidak didukung</b>. DateTime dan Guid muncul di pipeline sebagai String.</p>
<p>Connection juga bisa diganti lewat nilai. Ambil <b>Connection ID</b> (sebuah Guid) dari <b>Settings</b>, <b>Manage connections and gateways</b>, menu titik tiga connection itu, <b>Settings</b>. Simpan di parameter bertipe String, lalu rujuk parameter itu di pilihan connection.</p>
<h3>Tiga tempat menyimpan nilai</h3>
<div class="tw"><table class="t"><thead><tr><th>Tempat</th><th>Bisa berubah saat jalan?</th><th>Contoh TokoKita</th></tr></thead><tbody>
<tr><td>Parameter</td><td>Tidak</td><td>Tanggal yang mau dimuat</td></tr>
<tr><td>Variable</td><td>Ya</td><td>Daftar tabel yang gagal</td></tr>
<tr><td>Variable library</td><td>Tidak</td><td>Nama server untuk Dev dan Prod</td></tr>
</tbody></table></div>`,
      ],
      cek: { q: "Pipeline yang sama dipindahkan dari Dev ke Prod. Nama server sumbernya harus ikut berganti tanpa mengubah isi pipeline. Pakai apa?", opsi: [
        { t: "Parameter pipeline yang nilai bawaannya diganti manual di Prod", kenapa: "Bisa jalan, tapi kamu mengubah pipeline di Prod dan nilainya tertimpa saat versi baru dikirim." },
        { t: "Variable pipeline yang diisi Set variable di awal pipeline", kenapa: "Nilainya tetap ditulis di dalam pipeline, jadi Dev dan Prod memakai nilai yang sama." },
        { t: "Variable library dengan value set Prod yang dijadikan aktif", benar: true, kenapa: "Betul. Nilainya disimpan di luar pipeline dan tiap workspace memilih kumpulan yang aktif." },
      ] },
      latihan: ["fabric-07-11"],
    },
    {
      title: "Nama berkasnya keluar dengan tanggal kemarin",
      topik: "Membaca expression: @, @{ }, @@, concat, dan tanggal",
      cakup: ["1.18"],
      isi: [
        `<p>Pipeline jalan pukul 02.00 tanggal 4 November. Kamu menyusun nama berkas dari tanggal hari ini. Hasilnya <code>shipments_20261103.csv</code>. Kenapa tanggal 3?</p>
<p>Untuk menjawabnya, kita baca rumusnya pelan-pelan. Rumus di dynamic content namanya <dfn>expression</dfn>. Kalau kamu bisa membacanya dari dalam ke luar, separuh soal ujian bab ini selesai.</p>
<h3>Tanda @</h3>
<p>Misalkan parameter <code>jumlah</code> bertipe angka dan berisi <code>42</code>. Lihat apa yang keluar:</p>
<div class="tw"><table class="t"><thead><tr><th>Yang ditulis di kotak</th><th>Hasilnya</th><th>Jenisnya</th></tr></thead><tbody>
<tr><td><code>pipeline().parameters.jumlah</code></td><td>pipeline().parameters.jumlah</td><td>Teks biasa, tidak dihitung</td></tr>
<tr><td><code>@pipeline().parameters.jumlah</code></td><td>42</td><td>Angka</td></tr>
<tr><td><code>@{pipeline().parameters.jumlah}</code></td><td>42</td><td>Teks</td></tr>
<tr><td><code>Total: @{pipeline().parameters.jumlah}</code></td><td>Total: 42</td><td>Teks</td></tr>
<tr><td><code>Total: @@{pipeline().parameters.jumlah}</code></td><td>Total: @{pipeline().parameters.jumlah}</td><td>Teks, rumusnya tidak dihitung</td></tr>
</tbody></table></div>
<p>Tiga aturannya:</p>
<ul>
<li><code>@</code> di depan berarti "seluruh isi kotak ini rumus". Jenis hasilnya mengikuti rumusnya.</li>
<li><code>@{ }</code> menyelipkan hasil rumus di dalam teks. Hasilnya <b>selalu teks</b>.</li>
<li><code>@@</code> menghasilkan satu karakter @ biasa. Pakai kalau teksmu memang mengandung @.</li>
</ul>
<h3>Menyambung teks</h3>
<p><code>concat</code> menempelkan beberapa teks menjadi satu. Teks tetap ditulis dalam kutip tunggal. Angka harus diubah dulu menjadi teks dengan <code>string()</code>.</p>
<pre class="file"><code>@concat('orders_', string(pipeline().parameters.jumlah), '.csv')</code></pre>
<p>Hasilnya <code>orders_42.csv</code>. Perhatikan: di dalam rumus, <code>pipeline()</code> tidak perlu diberi @ lagi. Satu @ di paling depan sudah cukup.</p>
<h3>Tanggal, dibaca dari dalam</h3>
<p>Sekarang rumus yang bikin masalah:</p>
<pre class="file"><code>@concat('shipments_', formatDateTime(utcNow(), 'yyyyMMdd'), '.csv')</code></pre>
<ol>
<li><code>utcNow()</code> mengambil waktu sekarang dalam <i>UTC</i>, yaitu jam acuan dunia. Jakarta lebih cepat 7 jam. Pukul 02.00 tanggal 4 di Jakarta berarti <code>2026-11-03T19:00:00Z</code>. Huruf Z di ujung menandai UTC.</li>
<li><code>formatDateTime(..., 'yyyyMMdd')</code> menuliskan waktu itu sesuai pola: tahun 4 angka, bulan 2 angka, hari 2 angka. Hasilnya <code>20261103</code>. Huruf <code>MM</code> besar berarti bulan. Huruf <code>mm</code> kecil berarti menit.</li>
<li><code>concat</code> menyambungnya: <code>shipments_20261103.csv</code>.</li>
</ol>
<p>Itu jawabannya. Di UTC memang masih tanggal 3. Obatnya, ubah dulu ke jam Jakarta dengan <code>convertFromUtc</code>:</p>
<pre class="file"><code>@concat('shipments_',
  convertFromUtc(utcNow(), 'SE Asia Standard Time', 'yyyyMMdd'),
  '.csv')</code></pre>
<p><code>SE Asia Standard Time</code> adalah nama zona waktu UTC+7 menurut Windows, yang dipakai Jakarta. Pada jam yang sama hasilnya <code>shipments_20261104.csv</code>.</p>
<h3>Tebak dulu</h3>
<p>Berkas kurir hari Selasa baru dikirim Rabu dini hari, jadi kamu butuh tanggal "kemarin menurut Jakarta". Coba hitung hasil rumus ini pada jam yang sama:</p>
<pre class="file"><code>@addDays(convertFromUtc(utcNow(), 'SE Asia Standard Time'), -1, 'yyyy-MM-dd')</code></pre>
<details><summary>Lihat hitungannya</summary><p>Paling dalam: <code>utcNow()</code> = 3 November pukul 19.00 UTC. Diubah ke Jakarta: 4 November pukul 02.00. <code>addDays</code> dengan -1 mundur satu hari: 3 November. Ditulis dengan pola yyyy-MM-dd: <code>2026-11-03</code>.</p></details>
<aside class="soal"><p><b>Di soal ujian.</b> Kalau soal memberi jam dalam UTC dan bertanya tanggal lokal, hitung selisih jamnya dulu. Kalau soal meminta hasil berupa teks di tengah kalimat, pakai <code>@{ }</code> atau <code>concat</code> dengan <code>string()</code>.</p></aside>
<p>Kebiasaan yang menolong: tulis hasil antara di kertas, satu baris per fungsi. Kesalahan paling sering muncul karena orang membaca dari kiri, padahal fungsi paling dalam yang dihitung lebih dulu.</p>`,
      ],
      cek: { q: "Parameter baris bertipe angka, isinya 5. Kamu menulis Termuat @{pipeline().parameters.baris} baris. Apa yang tersimpan?", opsi: [
        { t: "Teks Termuat 5 baris", benar: true, kenapa: "Betul. @{ } menyelipkan nilainya di dalam teks dan hasilnya teks." },
        { t: "Angka 5 saja, teks lain dibuang", kenapa: "Teks di luar kurung kurawal tetap dipertahankan." },
        { t: "Teks Termuat @{pipeline().parameters.baris} baris", kenapa: "Itu yang terjadi kalau kamu menulis dua tanda @ di depan kurawal." },
      ] },
      latihan: ["fabric-07-13"],
    },
    {
      title: "Status datang sebagai ' PAID ', dengan spasi dan huruf besar",
      topik: "Keluarga fungsi expression",
      cakup: ["1.18"],
      isi: [
        `<p>Lookup mengambil status pesanan dari sistem lama. Isinya <code> PAID </code>, ada spasi di depan dan belakang. If Condition milikmu membandingkannya dengan <code>paid</code> dan selalu menjawab salah.</p>
<p>Kamu tinggal merapikannya di dalam rumus. Misalkan nilai itu ada di parameter <code>status</code>:</p>
<pre class="file"><code>@equals(toLower(trim(pipeline().parameters.status)), 'paid')</code></pre>
<p>Dari dalam: <code>trim</code> membuang spasi di ujung, jadi <code>PAID</code>. <code>toLower</code> mengecilkan hurufnya, jadi <code>paid</code>. <code>equals</code> membandingkan dengan <code>'paid'</code>, hasilnya <code>true</code>.</p>
<p>Fungsi lain dikelompokkan menurut yang diolahnya. Tidak perlu dihafal sekali duduk. Kenali keluarganya, lalu coba tebak hasil di kolom tengah sebelum membaca kolom kanan.</p>
<h3>Teks</h3>
<div class="tw"><table class="t"><thead><tr><th>Fungsi</th><th>Contoh</th><th>Hasil</th></tr></thead><tbody>
<tr><td>split: memotong teks jadi daftar</td><td><code>split('K01,K02', ',')</code></td><td>daftar K01, K02</td></tr>
<tr><td>replace: mengganti potongan</td><td><code>replace('orders 2026', ' ', '_')</code></td><td>orders_2026</td></tr>
<tr><td>substring: mengambil sebagian</td><td><code>substring('20261104', 0, 4)</code></td><td>2026 (mulai posisi 0, ambil 4)</td></tr>
<tr><td>toLower: huruf kecil semua</td><td><code>toLower('PAID')</code></td><td>paid</td></tr>
<tr><td>trim: buang spasi di ujung</td><td><code>trim('  Andi ')</code></td><td>Andi</td></tr>
</tbody></table></div>
<p>Kalau teksmu sendiri mengandung kutip tunggal, tulis dua kali. <code>@concat('Jum''at')</code> menghasilkan <code>Jum'at</code>.</p>
<h3>Daftar</h3>
<div class="tw"><table class="t"><thead><tr><th>Fungsi</th><th>Contoh</th><th>Hasil</th></tr></thead><tbody>
<tr><td>empty: kosong atau tidak</td><td><code>empty('')</code></td><td>true</td></tr>
<tr><td>first: anggota pertama</td><td><code>first(split('K01,K02', ','))</code></td><td>K01</td></tr>
<tr><td>length: jumlah anggota atau huruf</td><td><code>length(split('K01,K02', ','))</code></td><td>2</td></tr>
<tr><td>contains: apakah memuat</td><td><code>contains('pesanan paid', 'paid')</code></td><td>true</td></tr>
<tr><td>join: gabung daftar jadi teks</td><td><code>join(split('K01,K02', ','), '|')</code></td><td>K01|K02</td></tr>
<tr><td>union: gabung dua daftar tanpa kembar</td><td><code>union(split('K01,K02', ','), split('K02,K03', ','))</code></td><td>K01, K02, K03</td></tr>
</tbody></table></div>
<h3>Logika</h3>
<div class="tw"><table class="t"><thead><tr><th>Fungsi</th><th>Contoh</th><th>Hasil</th></tr></thead><tbody>
<tr><td>equals: sama atau tidak</td><td><code>equals('paid', 'pending')</code></td><td>false</td></tr>
<tr><td>greater: lebih besar atau tidak</td><td><code>greater(170000, 100000)</code></td><td>true</td></tr>
<tr><td>and: semua harus benar</td><td><code>and(equals(1, 1), equals(1, 2))</code></td><td>false</td></tr>
<tr><td>or: cukup satu benar</td><td><code>or(equals(1, 1), equals(1, 2))</code></td><td>true</td></tr>
<tr><td>not: membalik</td><td><code>not(equals('paid', 'pending'))</code></td><td>true</td></tr>
<tr><td>if: pilih nilai menurut syarat</td><td><code>if(greater(455000, 500000), 'tercapai', 'belum')</code></td><td>belum</td></tr>
</tbody></table></div>
<p>Jangan tertukar. <code>if()</code> adalah fungsi yang memilih sebuah <i>nilai</i>. If Condition adalah activity yang memilih <i>activity</i> mana yang jalan.</p>
<h3>Mengubah jenis</h3>
<div class="tw"><table class="t"><thead><tr><th>Fungsi</th><th>Contoh</th><th>Hasil</th></tr></thead><tbody>
<tr><td>int: teks jadi bilangan bulat</td><td><code>int('30000')</code></td><td>angka 30000</td></tr>
<tr><td>string: jadi teks</td><td><code>string(42)</code></td><td>teks 42</td></tr>
<tr><td>bool: jadi benar atau salah</td><td><code>bool(1)</code></td><td>true</td></tr>
<tr><td>json: teks JSON jadi objek</td><td><code>json('[1, 2, 3]')</code></td><td>daftar 1, 2, 3</td></tr>
<tr><td>array: satu nilai jadi daftar</td><td><code>array('K01')</code></td><td>daftar berisi K01</td></tr>
<tr><td>coalesce: nilai pertama yang tidak kosong (null)</td><td><code>coalesce(null, 'Bandung')</code></td><td>Bandung</td></tr>
</tbody></table></div>
<h3>Hitungan</h3>
<p><code>add(170000, 30000)</code> menghasilkan 200000. <code>sub(585000, 455000)</code> menghasilkan 130000. <code>mul(3, 85000)</code> menghasilkan 255000. <code>div(11, 5)</code> menghasilkan 2, karena pembagian dua bilangan bulat tidak menyisakan desimal. <code>mod(11, 5)</code> menghasilkan sisanya, yaitu 1. <code>range(1, 4)</code> menghasilkan daftar 1, 2, 3, 4. Angka keduanya adalah <i>banyaknya</i> anggota, bukan batas akhir.</p>
<h3>Tanggal</h3>
<div class="tw"><table class="t"><thead><tr><th>Fungsi</th><th>Contoh</th><th>Hasil</th></tr></thead><tbody>
<tr><td>addDays: tambah hari</td><td><code>addDays('2026-11-03', -1, 'yyyy-MM-dd')</code></td><td>2026-11-02</td></tr>
<tr><td>addHours: tambah jam</td><td><code>addHours('2026-11-03T19:00:00Z', 7, 'yyyy-MM-dd HH:mm')</code></td><td>2026-11-04 02:00</td></tr>
<tr><td>convertFromUtc: UTC ke zona lain</td><td><code>convertFromUtc('2026-11-03T19:00:00Z', 'SE Asia Standard Time', 'HH:mm')</code></td><td>02:00</td></tr>
<tr><td>startOfDay: awal hari itu</td><td><code>startOfDay('2026-11-04T02:15:00Z', 'yyyy-MM-dd HH:mm')</code></td><td>2026-11-04 00:00</td></tr>
</tbody></table></div>
<p>Satu lagi: <code>ticks()</code> mengubah waktu menjadi angka yang sangat besar. Satu satuannya 100 nanodetik. Gunanya menghitung selisih dua waktu: kurangkan angkanya.</p>`,
      ],
      cek: { q: "Apa hasil @substring(concat('TK-', '20261104'), 3, 4)?", opsi: [
        { t: "0261", kenapa: "Posisi 0 huruf T, 1 huruf K, 2 tanda hubung. Angka 2 yang pertama ada di posisi 3." },
        { t: "2026", benar: true, kenapa: "Betul. Teksnya TK-20261104, mulai posisi 3 diambil 4 karakter." },
        { t: "-202", kenapa: "Hitungan posisi mulai dari 0, bukan dari 1." },
      ] },
      latihan: ["fabric-07-15"],
    },
    {
      title: "Baris log harus mencatat run yang mana",
      topik: "@activity().output, @item(), dan system variable",
      cakup: ["1.18"],
      isi: [
        `<p>Tiga baris di tabel pesanan tercatat ganda. Dimas bertanya: "Ini dimuat run yang mana, jam berapa?" Kamu tidak bisa menjawab, karena tidak ada yang mencatatnya.</p>
<p>Pipeline sebenarnya tahu jawabannya. Untuk tiap run, Fabric menyediakan nilai siap pakai: nomor run, nama pipeline, waktu dipicu. Nilai bawaan seperti ini namanya <dfn>system variable</dfn>. Kamu cukup merujuknya.</p>
<pre class="sql"><code>SELECT order_id, total_amount,
       '@{pipeline().RunId}' AS run_id,
       '@{pipeline().TriggerTime}' AS triggered_at_utc
FROM dbo.orders
WHERE order_date = '@{pipeline().parameters.load_date}';</code></pre>
<p>Baris kedua menempelkan nomor unik run ini ke setiap baris. Baris ketiga menempelkan waktu dipicunya, dalam UTC. Hasilnya untuk 3 November kira-kira begini:</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>total_amount</th><th>run_id</th><th>triggered_at_utc</th></tr></thead><tbody>
<tr><td>1003</td><td>45.000</td><td>a1b2…</td><td>2026-11-03T19:00:00…</td></tr>
<tr><td>1004</td><td>255.000</td><td>a1b2…</td><td>2026-11-03T19:00:00…</td></tr>
<tr><td>1005</td><td>85.000</td><td>a1b2…</td><td>2026-11-03T19:00:00…</td></tr>
</tbody></table></div>
<h3>Daftar system variable</h3>
<div class="tw"><table class="t"><thead><tr><th>Ditulis</th><th>Isinya</th></tr></thead><tbody>
<tr><td><code>@pipeline().DataFactory</code></td><td>Workspace tempat run berjalan (ID atau namanya, lihat catatan di bawah tabel). Sebutannya warisan Azure Data Factory.</td></tr>
<tr><td><code>@pipeline().Pipeline</code></td><td>Pengenal pipeline (ID atau namanya, lihat catatan).</td></tr>
<tr><td><code>@pipeline().PipelineName</code></td><td>Nama pipeline.</td></tr>
<tr><td><code>@pipeline().RunId</code></td><td>Nomor unik run ini.</td></tr>
<tr><td><code>@pipeline().TriggerId</code></td><td>Nomor pemicu yang menjalankan pipeline.</td></tr>
<tr><td><code>@pipeline().TriggerName</code></td><td>Nama pemicunya.</td></tr>
<tr><td><code>@pipeline().TriggerTime</code></td><td>Waktu pemicu benar-benar menembak, dalam UTC. Bisa sedikit beda dari jam yang dijadwalkan.</td></tr>
<tr><td><code>@pipeline().GroupId</code></td><td>Nomor kelompok run yang berhubungan.</td></tr>
<tr><td><code>@pipeline()?.TriggeredByPipelineName</code></td><td>Nama pipeline induk. Kosong (null) kalau tidak dipanggil pipeline lain.</td></tr>
<tr><td><code>@pipeline()?.TriggeredByPipelineRunId</code></td><td>Nomor run pipeline induk. Kosong kalau tidak ada induk.</td></tr>
</tbody></table></div>
<p>Catatan: dua halaman resmi Microsoft berbeda. Halaman expression menulis <code>DataFactory</code> dan <code>Pipeline</code> berisi ID (kode pengenal), halaman parameters menulis keduanya berisi nama. Kalau yang kamu mau nama pipeline, pakai <code>PipelineName</code>.</p>
<p>Dua baris terakhir punya tanda tanya setelah <code>pipeline()</code>. Tanda itu berarti "kalau nilainya tidak ada, jawab kosong saja, jangan error". Tanpanya, pipeline anak yang kamu uji sendirian bisa gagal.</p>
<h3>Hasil activity sebelumnya</h3>
<p>Kamu sudah memakai <code>@activity('nama').output</code>. Isinya berbeda untuk tiap jenis activity. Ini yang paling sering:</p>
<div class="tw"><table class="t"><thead><tr><th>Expression</th><th>Hasil yang dibaca</th></tr></thead><tbody>
<tr><td><code>@activity('LookupOld').output.firstRow.total</code></td><td>Kolom total dari baris pertama Lookup.</td></tr>
<tr><td><code>@activity('LookupTables').output.value</code></td><td>Semua baris Lookup, sebagai daftar.</td></tr>
<tr><td><code>@activity('LookupTables').output.value[1].table_name</code></td><td>Kolom table_name dari baris kedua. Hitungan mulai dari 0.</td></tr>
<tr><td><code>@item().table_name</code></td><td>Kolom dari anggota yang sedang dikerjakan ForEach atau Filter.</td></tr>
</tbody></table></div>
<p>Nama di dalam <code>activity('…')</code> harus sama persis dengan nama kotaknya. Dan activity itu harus sudah jalan sebelumnya, di jalur yang sama.</p>
<h3>Cek hasilnya sebelum jalan</h3>
<p>Di jendela penyusun rumus ada tombol <b>Evaluate expression</b>. Ia menghitung rumusmu tanpa menjalankan pipeline. Nilai yang baru ada saat jalan, seperti RunId atau hasil activity, harus kamu isi contohnya sendiri.</p>
<aside class="soal"><p><b>Di soal ujian.</b> "The unique ID of the run" menunjuk RunId. "The time the trigger fired" menunjuk TriggerTime, dan ingat nilainya UTC. "The name of the parent pipeline" menunjuk TriggeredByPipelineName. "The result of a previous activity" menunjuk <code>@activity('…').output</code>.</p></aside>
<p>Contoh satu baris: pipeline dipicu pukul 02.00 Jakarta, maka TriggerTime menunjukkan pukul 19.00 UTC hari sebelumnya.</p>
<p>Kebiasaan yang enak: simpan RunId dan jam dipicu di tiap tabel log. Saat ada data aneh, kamu tinggal mencari run dengan nomor itu di tampilan pemantauan, tanpa menebak-nebak malam yang mana.</p>
<p>Kalau rumusmu error, cek dulu ejaan nama activity-nya. Satu huruf beda sudah cukup membuatnya tidak ketemu.</p>`,
      ],
      cek: { q: "LookupTables mengembalikan orders, customers, products secara berurutan, dengan First row only tidak dicentang. Apa isi @activity('LookupTables').output.value[1].table_name?", opsi: [
        { t: "customers", benar: true, kenapa: "Betul. Hitungan mulai dari 0, jadi [1] adalah baris kedua." },
        { t: "orders", kenapa: "orders ada di [0]. Daftar dihitung mulai dari nol." },
        { t: "products", kenapa: "products adalah baris ketiga, jadi letaknya di [2]." },
      ] },
      latihan: ["fabric-07-16"],
    },
    {
      title: "Tiga pola yang akan kamu pakai berkali-kali",
      topik: "Pola: metadata-driven, menunggu berkas, notifikasi, dan template",
      cakup: ["1.18"],
      isi: [
        `<p>Sinta menambah tabel <code>promo</code> di database toko. Dulu kamu harus membuka pipeline dan menambah kotak. Sekarang kamu cuma menambah satu baris di <code>load_list</code>.</p>
<p>Itu pola pertama. Masih ada dua lagi.</p>
<h3>Pola 1: daftar di tabel, pipeline yang membaca</h3>
<p>Pipeline yang perilakunya diatur oleh data pengaturan seperti ini disebut <i>metadata-driven</i>.</p>
<ol class="alur"><li>Lookup: baca load_list</li><li>ForEach: Items = output.value</li><li>Copy data: tabel @item().table_name</li></ol>
<p>Kelebihannya: tabel baru cukup ditambah barisnya. Kekurangannya: semua tabel diperlakukan sama. Kalau satu tabel butuh penanganan khusus, simpan penandanya di kolom daftar, lalu cabangkan dengan Switch.</p>
<h3>Pola 2: menunggu berkas di dalam pipeline</h3>
<p>Kurir biasanya mengirim antara pukul 01.00 dan 03.00. Pipeline kamu mulai pukul 01.00.</p>
<pre class="file"><code>Until      @equals(activity('CekBerkas').output.exists, true)
  Get Metadata  CekBerkas (field: exists)
  Wait          600 detik
Timeout Until: 0.03:00:00</code></pre>
<p>Tiap putaran mengecek lalu menunggu 10 menit. Kalau berkas muncul pukul 01.25, pengecekan pukul 01.30 menemukannya. Setelah Wait di putaran itu selesai, Until berhenti. Kalau sampai tiga jam tidak ada, Until habis waktu dan jalur gagal bisa mengirim kabar.</p>
<p>Pola ini membuat pipeline tetap berjalan selama menunggu. Kalau berkas bisa datang kapan saja, lebih enak pipeline dipicu oleh kedatangan berkasnya sendiri. Caranya ada di bagian akhir bab ini.</p>
<h3>Pola 3: kabar kalau gagal</h3>
<p>Sambungkan activity Teams lewat On failure dari Copy. Isi pesannya pakai system variable supaya berguna:</p>
<pre class="file"><code>Copy orders gagal di @{pipeline().PipelineName}.
Run: @{pipeline().RunId}
Dipicu (UTC): @{pipeline().TriggerTime}</code></pre>
<p>Penerima langsung tahu run mana yang harus dibuka di tampilan pemantauan. Ingat aturan dua panah: satu activity kabar untuk tiap activity yang dipantau. Kalau statusnya harus tetap merah, taruh Fail sesudah kabarnya.</p>
<h3>Jangan mulai dari kanvas kosong</h3>
<p>Di pipeline baru ada ubin <b>Templates</b>. Isinya contoh pipeline untuk kebutuhan umum yang tinggal disesuaikan. Pipeline buatanmu juga bisa dijadikan template:</p>
<ol>
<li>Di tab <b>Home</b>, pilih <b>Export</b>. Hasilnya berkas <code>.zip</code>.</li>
<li>Di workspace lain, impor lewat tab Home atau <b>Import template</b> di galeri template.</li>
<li>Periksa activity-nya, lalu pilih ulang connection. Connection tidak ikut terbawa begitu saja.</li>
</ol>
<h3>Membaca soalnya</h3>
<div class="tw"><table class="t"><thead><tr><th>Kalimat di soal</th><th>Arahnya</th></tr></thead><tbody>
<tr><td>"New tables must be added without changing the pipeline"</td><td>Daftar di tabel, Lookup, lalu ForEach</td></tr>
<tr><td>"Wait until the file exists, then load it"</td><td>Until dengan Get Metadata dan Wait, atau pemicu kejadian</td></tr>
<tr><td>"Notify the team when a specific activity fails"</td><td>Activity Teams atau Outlook lewat On failure</td></tr>
<tr><td>"Reuse the design in another workspace"</td><td>Export sebagai template, lalu impor</td></tr>
</tbody></table></div>
<p>Jangan langsung memilih pola yang paling canggih. Kalau tabelnya cuma dua dan tidak pernah bertambah, dua Copy data biasa lebih mudah dibaca orang lain.</p>
<p>Ketiga pola ini bisa digabung dalam satu pipeline: tunggu berkasnya, baca daftar tabelnya, salin satu per satu, lalu beri kabar kalau ada yang gagal.</p>`,
      ],
      cek: { q: "Kamu mengekspor pipeline dari TokoKita-Dev dan mengimpornya di workspace lain. Apa yang harus dilakukan sebelum memakainya?", opsi: [
        { t: "Memilih connection yang sesuai dan memeriksa activity-nya", benar: true, kenapa: "Betul. Connection dipilih lagi saat impor." },
        { t: "Menyalin ulang semua data dari workspace asalnya", kenapa: "Template berisi susunan pipeline, bukan data." },
        { t: "Mengubah berkas .zip menjadi notebook lalu menjalankannya", kenapa: "Berkas zip itu langsung diimpor sebagai pipeline." },
      ] },
      latihan: ["fabric-07-12"],
    },
    {
      title: "Notebook-nya keras kepala: selalu tanggal 1 Desember",
      topik: "Parameter cell, base parameters, dan exit value",
      cakup: ["1.18"],
      isi: [
        `<p>Kamu punya notebook <code>nb_clean_orders</code>. Di sel paling atas tertulis <code>load_date = "2026-12-01"</code>. Pipeline sudah mengirim tanggal lain. Hasilnya tetap data 1 Desember. Kenapa?</p>
<p>Notebook tidak tahu sel mana yang boleh ditimpa dari luar. Kamu harus menandainya.</p>
<h3>Sisi notebook: tandai selnya</h3>
<p>Sel yang ditandai sebagai tempat nilai bawaan namanya <dfn>parameter cell</dfn>. Cara menandainya: buka menu titik tiga di sel itu, lalu pilih <b>Toggle parameter cell</b>. Di sebagian halaman dokumentasi tulisannya <b>Mark cell as parameters</b>.</p>
<pre class="py"><code># Sel ini ditandai sebagai parameter cell
load_date = "2026-12-01"
min_total = 0</code></pre>
<p>Saat ada nilai kiriman, Fabric menambahkan satu sel <b>baru tepat di bawahnya</b>. Isinya nilai kiriman. Karena sel baru itu jalan belakangan, nilai bawaan tertimpa:</p>
<pre class="py"><code># Sel tambahan dari Fabric, tidak kamu tulis
load_date = "2026-11-03"</code></pre>
<p><code>min_total</code> tidak dikirim, jadi tetap 0.</p>
<h3>Sisi pipeline: kirim nilainya</h3>
<p>Di pipeline, activity yang menjalankan notebook namanya <dfn>Notebook activity</dfn>. Di tab <b>Settings</b>-nya ada daftar nama, tipe, dan nilai yang dikirim. Daftar itu namanya <dfn>base parameters</dfn>.</p>
<pre class="file"><code>Name        Type     Value
load_date   String   @pipeline().parameters.load_date</code></pre>
<p>Aturan yang sering diuji:</p>
<ul>
<li>Nama harus sama persis dengan nama variabel di parameter cell.</li>
<li>Nama diawali huruf (A sampai Z) atau garis bawah, lalu hanya huruf, angka, dan garis bawah. Tidak boleh spasi, tanda hubung, titik, atau huruf beraksen. <code>load_date</code> boleh, <code>load-date</code> tidak.</li>
<li>Tipe yang didukung: int, float, bool, dan string. Daftar (list) dan kamus (dict) belum didukung. Kirim sebagai teks JSON, lalu ubah di notebook dengan <code>json.loads</code>.</li>
<li>Nilainya boleh berupa expression.</li>
</ul>
<h3>Mengirim jawaban balik: exit value</h3>
<p>Sekarang notebooknya bekerja:</p>
<pre class="py"><code>from pyspark.sql import functions as F
df = spark.read.table("lh_bronze.orders_raw")
hasil = df.filter((F.col("order_date") == load_date) &amp;
                  (F.col("total_amount") &gt;= min_total))
hasil.write.mode("append").saveAsTable("lh_silver.orders_clean")
jumlah = hasil.count()</code></pre>
<p>Baris <code>filter</code> menyaring pesanan dengan tanggal kiriman dan nilai minimal. Lalu hasilnya ditambahkan ke tabel di silver. Dengan <code>load_date</code> 3 November dan <code>min_total</code> 0, lolos tiga pesanan:</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>status</th><th>total_amount</th></tr></thead><tbody>
<tr><td>1003</td><td>cancelled</td><td>45.000</td></tr>
<tr><td>1004</td><td>paid</td><td>255.000</td></tr>
<tr><td>1005</td><td>pending</td><td>85.000</td></tr>
</tbody></table></div>
<p>Jadi <code>jumlah</code> bernilai 3. Pipeline ingin tahu angka itu. Di sel terpisah paling bawah:</p>
<pre class="py"><code>notebookutils.notebook.exit(str(jumlah))</code></pre>
<p>Nilai yang dikembalikan notebook lewat perintah ini namanya <dfn>exit value</dfn>. Aturannya:</p>
<ul>
<li>Selalu teks. Karena itu angkanya dibungkus <code>str()</code>. Kalau pemanggil butuh angka, ubah lagi, misalnya dengan <code>int()</code>.</li>
<li>Jangan taruh <code>exit</code> di dalam blok <code>try</code>. Di situ perintahnya tidak berlaku.</li>
<li>Taruh di sel sendiri, karena <code>exit</code> menimpa tampilan hasil sel itu.</li>
<li>Dari pipeline, <code>exit</code> menyelesaikan Notebook activity dengan nilai itu dan menghentikan sesi Spark.</li>
<li>Kalau dijalankan manual, sel sesudahnya dilewati tetapi sesinya tetap hidup.</li>
</ul>
<p>Activity berikutnya membacanya dari hasil Notebook activity, lewat <code>@activity('nama').output</code>. Bagian yang dicari bernama <code>exitValue</code>. Letak persisnya di dalam susunan hasil tidak dijelaskan di halaman Fabric tentang notebook ini. Karena itu jalankan sekali, buka hasil activity-nya, lalu salin jalurnya.</p>
<aside class="soal"><p><b>Di soal ujian.</b> "The notebook ignores the value passed by the pipeline" menunjuk parameter cell atau nama yang tidak cocok. "Return a row count to the pipeline" menunjuk <code>exit</code>.</p></aside>`,
      ],
      cek: { q: "Pipeline mengirim base parameter bernama min-total ke notebook yang punya variabel min_total di parameter cell. Apa yang salah?", opsi: [
        { t: "Tidak ada yang salah, karena Fabric menganggap tanda hubung sama dengan garis bawah", kenapa: "Nama harus sama persis. Fabric tidak menerjemahkan tanda hubung." },
        { t: "Namanya tidak sah dan tidak cocok; harus ditulis min_total", benar: true, kenapa: "Betul. Tanda hubung tidak diizinkan dan namanya harus sama dengan variabelnya." },
        { t: "Tipe angka tidak bisa dikirim sehingga harus diubah menjadi daftar", kenapa: "int dan float didukung. Justru daftar yang belum didukung." },
      ] },
      latihan: ["fabric-07-17"],
    },
    {
      title: "Lima notebook, lima kali menunggu Spark menyala",
      topik: "Setelan Notebook activity, session tag, dan %%configure",
      cakup: ["1.18"],
      isi: [
        `<p>Pipeline malam menjalankan lima notebook kecil. Tiap notebook menunggu sesi Spark baru. Waktu tunggunya lebih lama daripada kerjanya.</p>
<p>Di <a href="#fabric-02">Bab 3</a> kamu sudah mengenal high concurrency mode, yaitu beberapa notebook menumpang di satu sesi. Di pipeline, kamu meminta tumpangan itu dengan memberi label yang sama di tiap Notebook activity. Label itu namanya <dfn>session tag</dfn>. Isinya teks bebas, misalnya <code>tutup-hari</code>.</p>
<p>Syaratnya satu pengaturan workspace harus menyala: <b>For pipeline running multiple notebooks</b>, di Spark settings, bagian High concurrency. Kalau belum ada sesi dengan label itu, sesi baru dibuat.</p>
<p>Ada batasnya. Satu sesi bersama menampung paling banyak <b>5 notebook</b> dengan label yang sama. Notebook keenam dibuatkan sesi baru. Notebook yang menumpang juga harus dijalankan oleh pengguna yang sama, dengan default lakehouse, pengaturan komputasi Spark, dan paket library yang sama.</p>
<h3>Setelan lain di Notebook activity</h3>
<div class="tw"><table class="t"><thead><tr><th>Setelan</th><th>Untuk apa</th></tr></thead><tbody>
<tr><td>Connection</td><td>Menentukan cara masuk (autentikasi) untuk menjalankan notebook, misalnya dengan workspace identity.</td></tr>
<tr><td>Notebook</td><td>Memilih notebook yang dijalankan.</td></tr>
<tr><td>Base parameters</td><td>Nilai yang dikirim. Kalau notebook punya parameter cell, nama, tipe, dan nilai bawaannya bisa terisi otomatis.</td></tr>
<tr><td>Session tag</td><td>Label teks untuk berbagi sesi.</td></tr>
</tbody></table></div>
<p>Pengisian otomatis hanya membaca variabel di parameter cell. Kalau notebook tidak punya sel itu, daftarnya kosong. Kalau kamu ganti notebook, daftarnya disusun ulang.</p>
<p>Satu batasan: Notebook activity <b>tidak bisa memanggil notebook di region lain</b>. Region adalah lokasi pusat data tempat capacity berada.</p>
<h3>Mengatur ukuran sesi dari pipeline</h3>
<p>Di <a href="#fabric-02">Bab 3</a> kamu mengenal <code>%%configure</code> untuk mengatur sesi di notebook. Nilainya juga bisa dikirim dari pipeline. Di notebook, ganti nilai tetap dengan pasangan <code>parameterName</code> dan <code>defaultValue</code>:</p>
<pre class="file"><code>%%configure
{
    "driverCores": {
        "parameterName": "driverCoresFromPipeline",
        "defaultValue": 4
    }
}</code></pre>
<p>Di Notebook activity, kamu menambah base parameter bernama <code>driverCoresFromPipeline</code> dengan nilai 8. Saat pipeline jalan, sesinya memakai 8 inti untuk driver. Kalau parameter itu tidak dikirim, atau notebook dijalankan manual, yang dipakai 4.</p>
<p>Tiga hal yang harus diingat:</p>
<ul>
<li>Nama base parameter harus sama dengan isi <code>parameterName</code>, bukan dengan nama <code>driverCores</code>.</li>
<li><code>%%configure</code> harus di sel kode <b>pertama</b>. Kalau tidak, jalannya pipeline gagal karena sesi tidak bisa dimulai ulang.</li>
<li>Jadwal yang dipasang langsung pada notebook tidak mendukung pengaturan sesi berparameter ini.</li>
</ul>
<aside class="soal"><p><b>Di soal ujian.</b> "Reduce Spark session startup time for multiple notebook activities" menunjuk session tag yang sama, ditambah pengaturan high concurrency untuk pipeline.</p></aside>
<h3>Contoh dengan jam</h3>
<p>Angka berikut karangan untuk memberi gambaran, bukan hasil pengukuran. Misalkan menyalakan sesi butuh 2 menit dan tiap notebook bekerja 1 menit, satu demi satu.</p>
<div class="tw"><table class="t"><thead><tr><th>Susunan</th><th>Hitungannya</th><th>Selesai kalau mulai 02.00</th></tr></thead><tbody>
<tr><td>Lima sesi terpisah</td><td>5 kali (2 + 1) menit</td><td>02.15</td></tr>
<tr><td>Satu sesi bersama</td><td>2 menit, lalu 5 kali 1 menit</td><td>02.07</td></tr>
</tbody></table></div>
<p>Kalau satu notebook butuh ukuran sesi yang jauh berbeda, jangan dipaksa berbagi. Beri ia tag sendiri supaya pengaturannya tidak mengikuti notebook lain.</p>
<p>Cek hasilnya di tampilan pemantauan: bandingkan lama total pipeline sebelum dan sesudah memakai tag.</p>`,
      ],
      cek: { q: "Kamu sudah memberi session tag yang sama ke lima Notebook activity, tapi tiap notebook tetap memulai sesi sendiri. Semua memakai default lakehouse yang sama. Apa yang paling mungkin terlewat?", opsi: [
        { t: "Pengaturan high concurrency untuk pipeline di workspace belum menyala", benar: true, kenapa: "Betul. Tanpa pengaturan itu, session tag tidak dipakai untuk berbagi sesi." },
        { t: "Tiap notebook harus diberi session tag yang berbeda supaya dikenali", kenapa: "Terbalik. Tag yang sama yang mengelompokkan." },
        { t: "Semua notebook harus digabung menjadi satu sel parameter", kenapa: "Parameter cell mengurus nilai masukan, tidak ada hubungannya dengan berbagi sesi." },
      ] },
      latihan: ["fabric-07-22"],
    },
    {
      title: "Fungsi bersih-bersih dipakai di lima notebook",
      topik: "%run dan notebookutils.notebook.run",
      cakup: ["1.18"],
      isi: [
        `<p>Kamu menulis fungsi pembersih nama kota. Lima notebook membutuhkannya. Di tempat lain, satu notebook induk harus menjalankan notebook <code>nb_extract</code> dan tahu berapa baris yang diambilnya.</p>
<p>Dua kebutuhan ini mirip, tapi alatnya beda. Bedanya satu: apakah kamu mau <b>isinya ikut masuk</b> ke notebookmu, atau cuma mau <b>hasilnya</b>.</p>
<h3>%run: isinya ikut masuk</h3>
<pre class="py"><code>%run nb_fungsi_umum</code></pre>
<p>Baris ini menjalankan notebook lain di dalam konteks notebookmu. Semua variabel dan fungsi di sana jadi bisa dipakai di sini, seolah kamu menyalin selnya.</p>
<p>Kamu juga bisa mengirim nilai: <code>%run nb_bersih { "city": "Medan", "limit": 10 }</code>.</p>
<div class="tw"><table class="t"><thead><tr><th>Aturan %run</th><th>Rinciannya</th></tr></thead><tbody>
<tr><td>Workspace</td><td>Hanya notebook di workspace yang sama.</td></tr>
<tr><td>Kedalaman</td><td>Paling banyak 5 lapis. Memanggil dirinya sendiri tidak didukung.</td></tr>
<tr><td>Tipe nilai kiriman</td><td>int, float, bool, dan string.</td></tr>
<tr><td>Berkas skrip</td><td>Bisa juga menjalankan berkas <code>.py</code> atau <code>.sql</code> dari folder <b>resources</b> milik notebook, dengan <code>%run -b nama.py</code>.</td></tr>
</tbody></table></div>
<h3>notebook.run: cuma hasilnya</h3>
<pre class="py"><code>hasil = notebookutils.notebook.run("nb_extract", 600, {"table": "orders"})
print(int(hasil) + 1)</code></pre>
<p>Argumen pertama nama notebook. Kedua batas waktu dalam detik. Ketiga nilai untuk parameter cell. Kalau <code>nb_extract</code> mengakhiri diri dengan <code>exit("5")</code>, maka <code>hasil</code> berisi teks "5", dan baris kedua mencetak 6. Kalau ia tidak memanggil <code>exit</code>, <code>hasil</code> berisi teks kosong.</p>
<p>Rincian yang sering jadi soal:</p>
<ul>
<li>Batas waktu bawaannya <b>90 detik</b>. Untuk pekerjaan berat, isi sendiri.</li>
<li>Notebook anak jalan di Spark pool milik notebook pemanggil.</li>
<li>Bisa memanggil notebook di workspace lain dengan menambahkan workspace ID sebagai argumen keempat. Butuh runtime 1.2 ke atas.</li>
<li>Induk dan anak tidak boleh menunjuk default lakehouse yang berbeda. Contoh: induk memakai <code>lh_silver</code>, anak memakai <code>lh_bronze</code>, maka anak ditolak. Yang boleh: sama, anak ikut milik induk, atau dua-duanya tidak punya. Kalau tetap mau dijalankan, tambahkan <code>"useRootDefaultLakehouse": True</code> di nilai kiriman.</li>
<li><code>exit</code> di anak hanya menghentikan anak. Sel induk sesudahnya tetap jalan.</li>
<li><code>%%configure</code> di notebook anak <b>diabaikan</b> oleh <code>notebook.run</code>. Kalau dipanggil dengan <code>%run</code>, perintah itu tetap dijalankan.</li>
</ul>
<h3>Jadi pakai yang mana?</h3>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pakai</th></tr></thead><tbody>
<tr><td>Berbagi fungsi dan variabel</td><td><code>%run</code></td></tr>
<tr><td>Menerima hasil berupa satu teks dari notebook lain</td><td><code>notebookutils.notebook.run</code></td></tr>
<tr><td>Memanggil notebook di workspace lain</td><td><code>notebookutils.notebook.run</code></td></tr>
<tr><td>Menjalankan berkas .sql dari resources</td><td><code>%run -b</code></td></tr>
</tbody></table></div>
<p>Contoh satu baris: fungsi <code>rapikan_kota()</code> dari <code>nb_fungsi_umum</code> mengubah " medan " menjadi "Medan", dan bisa dipanggil langsung setelah <code>%run</code>.</p>
<aside class="soal"><p><b>Di soal ujian.</b> "Reuse functions defined in another notebook" menunjuk <code>%run</code>. "Get a return value" atau "notebook in another workspace" menunjuk <code>notebookutils.notebook.run</code>.</p></aside>
<h3>Cara mengingatnya</h3>
<p>Tanda persen itu seperti menempelkan halaman buku orang lain ke bukumu: semua isinya jadi milikmu. <code>notebook.run</code> seperti menyuruh orang lain mengerjakan sesuatu lalu melapor. Kamu cuma menerima laporannya, satu teks.</p>
<p>Kalau ragu, tanya dirimu: setelah baris ini, apakah aku perlu memakai nama variabel dari notebook sebelah? Kalau ya, <code>%run</code>.</p>`,
      ],
      cek: { q: `Notebook A menulis notebookutils.notebook.run("B"), lalu mencoba memakai variabel total yang dibuat di B. Apa yang terjadi?`, opsi: [
        { t: "Variabelnya tersedia, karena B jalan di Spark pool yang sama dengan A", kenapa: "Pool sama tidak berarti variabelnya dibagi. A hanya menerima exit value." },
        { t: "Variabelnya tidak dikenal di A; hanya exit value yang dikembalikan", benar: true, kenapa: "Betul. Untuk berbagi variabel, pakai %run." },
        { t: "Variabelnya tersedia asalkan B diakhiri dengan perintah exit", kenapa: "exit mengirim satu teks balik, bukan membagi variabel." },
      ] },
      latihan: ["fabric-07-19"],
    },
    {
      title: "Dua ekstraksi barengan, baru gabungkan",
      topik: "runMultiple dan DAG",
      cakup: ["1.18"],
      isi: [
        `<p>Ambil pesanan butuh 4 menit. Ambil pelanggan butuh 3 menit. Gabungannya baru boleh jalan setelah keduanya selesai. Kalau dipanggil satu per satu dengan <code>notebook.run</code>, dua ekstraksi itu saja sudah 7 menit. Kalau barengan, 4 menit.</p>
<p>Fungsi yang menjalankan banyak notebook sekaligus namanya <dfn>runMultiple</dfn>. Bentuk paling sederhana cuma daftar nama:</p>
<pre class="py"><code>notebookutils.notebook.runMultiple(["nb_orders", "nb_customers"])</code></pre>
<p>Keduanya jalan paralel. Tapi kamu butuh urutan juga: gabungan menunggu dua yang lain. Urutan itu digambar sebagai daftar tugas dengan panah "sesudah siapa". Gambar seperti ini tidak boleh berputar balik: A menunggu B yang menunggu A tidak akan pernah selesai. Susunan tugas berarah tanpa putaran namanya <dfn>DAG</dfn> (<i>directed acyclic graph</i>).</p>
<ol class="alur"><li>ExtractOrders dan ExtractCustomers (barengan)</li><li>BuildSilver</li></ol>
<pre class="py"><code>dag = {
    "activities": [
        {"name": "ExtractOrders", "path": "nb_extract",
         "args": {"table": "orders"}},
        {"name": "ExtractCustomers", "path": "nb_extract",
         "args": {"table": "customers"}},
        {"name": "BuildSilver", "path": "nb_build_silver",
         "timeoutPerCellInSeconds": 600,
         "args": {"orders_rows": "@activity('ExtractOrders').exitValue()"},
         "dependencies": ["ExtractOrders", "ExtractCustomers"]},
    ],
    "timeoutInSeconds": 3600,
}
notebookutils.notebook.validateDAG(dag)
hasil = notebookutils.notebook.runMultiple(dag)</code></pre>
<p>Baca pelan-pelan. <code>name</code> adalah nama tugas, harus unik. <code>path</code> adalah nama notebook, dan boleh sama untuk dua tugas. <code>dependencies</code> berisi <b>nama tugas</b>, bukan nama notebook. Baris <code>args</code> di BuildSilver mengambil exit value tugas ExtractOrders.</p>
<p><code>validateDAG</code> memeriksa susunannya lebih dulu: nama ganda, tugas yang dirujuk tapi tidak ada, dan putaran.</p>
<h3>Hasil yang kembali</h3>
<p>Kalau ExtractOrders keluar dengan "5", ExtractCustomers dengan "3", dan BuildSilver tidak memanggil exit, isi <code>hasil</code> begini:</p>
<div class="tw"><table class="t"><thead><tr><th>Kunci (nama tugas)</th><th>exitVal</th><th>exception</th></tr></thead><tbody>
<tr><td>ExtractOrders</td><td>"5"</td><td>None</td></tr>
<tr><td>ExtractCustomers</td><td>"3"</td><td>None</td></tr>
<tr><td>BuildSilver</td><td>"" (teks kosong)</td><td>None</td></tr>
</tbody></table></div>
<p>Kalau ada tugas gagal, <code>runMultiple</code> melempar kesalahan <code>RunMultipleFailedException</code>. Hasil sebagian masih bisa dibaca dari <code>ex.result</code>:</p>
<pre class="py"><code>from notebookutils.common.exceptions import RunMultipleFailedException
try:
    hasil = notebookutils.notebook.runMultiple(dag)
except RunMultipleFailedException as ex:
    hasil = ex.result</code></pre>
<h3>Semua pengaturan DAG</h3>
<div class="tw"><table class="t"><thead><tr><th>Field</th><th>Artinya</th><th>Bawaan</th></tr></thead><tbody>
<tr><td>timeoutInSeconds</td><td>Batas waktu seluruh DAG.</td><td>43200 (12 jam)</td></tr>
<tr><td>concurrency</td><td>Jumlah notebook yang jalan bersamaan. Isi 0 berarti tanpa batas.</td><td>3 kali jumlah inti CPU</td></tr>
<tr><td>timeoutPerCellInSeconds</td><td>Batas waktu tiap sel di notebook anak.</td><td>90</td></tr>
<tr><td>retry</td><td>Jumlah percobaan ulang tugas yang gagal.</td><td>0</td></tr>
<tr><td>retryIntervalInSeconds</td><td>Jeda antar-percobaan.</td><td>0</td></tr>
<tr><td>dependencies</td><td>Nama tugas yang harus selesai lebih dulu.</td><td>Tidak ada</td></tr>
<tr><td>args</td><td>Nilai untuk parameter cell.</td><td>Tidak ada</td></tr>
<tr><td>workspace</td><td>Nama atau ID workspace tempat notebook berada.</td><td>Workspace pemanggil</td></tr>
</tbody></table></div>
<p>Semua notebook itu berbagi tenaga satu sesi Spark. Terlalu banyak yang barengan bisa membuat memori sesak. Turunkan <code>concurrency</code> kalau itu terjadi.</p>
<h3>Pipeline atau runMultiple?</h3>
<p>Pakai pipeline kalau langkahnya campuran (salin, SQL, email, persetujuan) dan ingin terlihat di kanvas. Pakai runMultiple kalau semuanya notebook dan kamu ingin mereka berbagi satu sesi.</p>
<aside class="soal"><p><b>Di soal ujian.</b> "Run notebooks in parallel and define dependencies, in a single Spark session" menunjuk <code>runMultiple</code> dengan DAG. Kalau soal menyebut tugas yang gagal harus dicoba lagi, cari field <code>retry</code> di tugas itu.</p></aside>
<p>Contoh satu baris: <code>"retry": 2</code> di ExtractOrders berarti tugas itu bisa dijalankan sampai tiga kali.</p>
<p>Sebelum menjalankan DAG besar, gambar dulu panahnya di kertas. Kalau ada dua tugas yang saling menunggu, kamu langsung melihatnya.</p>`,
      ],
      cek: { q: "Di DAG, tugas bernama Muat memakai notebook nb_muat_fakta. Tugas Ringkas harus menunggu Muat. Apa isi dependencies di Ringkas?", opsi: [
        { t: `["nb_muat_fakta"], yaitu nama notebook yang harus selesai`, kenapa: "dependencies merujuk nama tugas. nb_muat_fakta adalah path." },
        { t: `["Muat"], yaitu nama tugas yang harus selesai lebih dulu`, benar: true, kenapa: "Betul. Yang ditulis nilai name, bukan path." },
        { t: `["Ringkas"], supaya tugas ini didaftarkan dalam urutan`, kenapa: "Menunjuk dirinya sendiri membuat putaran, dan DAG ditolak." },
      ] },
      latihan: ["fabric-07-21"],
    },
    {
      title: "Jalan sendiri tiap pukul 02.00, mulai besok",
      topik: "Jadwal pipeline: jenis, zona waktu, parameter, dan interval-based schedule",
      cakup: ["1.17"],
      isi: [
        `<p>Sampai hari ini kamu menekan <b>Run</b> sendiri tiap pagi. Bu Ratna mau angkanya sudah siap sebelum ia bangun. Kamu butuh aturan waktu yang menjalankan pipeline otomatis. Aturan itu namanya <dfn>schedule</dfn>, atau jadwal.</p>
<p>Ada dua pintu masuk. Di pipeline: tab <b>Home</b>, <b>Schedule</b>, <b>Add Schedule</b>. Di daftar workspace: menu item, <b>Schedule</b>. Cara yang kedua juga berlaku untuk item lain yang bisa dijadwalkan, seperti notebook dan Dataflow Gen2.</p>
<p>Di layar yang sama ada <b>Run now</b> untuk menjalankan sekali saat itu juga.</p>
<h3>Yang wajib diisi</h3>
<ul>
<li>Jenis pengulangan dan jamnya.</li>
<li><b>Zona waktu</b>. Kalau kamu mau pukul 02.00 Jakarta, pilih zona Jakarta.</li>
<li><b>Tanggal mulai dan tanggal akhir</b>. Dua-duanya wajib. Tidak ada jadwal tanpa akhir. Kalau mau jalan terus, isi tanggal akhir yang sangat jauh, misalnya 2099.</li>
</ul>
<h3>Jenis pengulangan</h3>
<div class="tw"><table class="t"><thead><tr><th>Jenis</th><th>Pilihan</th></tr></thead><tbody>
<tr><td>Per menit</td><td>Setiap 1 sampai 720 menit.</td></tr>
<tr><td>Per jam</td><td>Setiap 1 sampai 72 jam.</td></tr>
<tr><td>Harian</td><td>Sampai 10 kali sehari.</td></tr>
<tr><td>Mingguan</td><td>Hari tertentu dalam seminggu, sampai 10 kali per minggu.</td></tr>
<tr><td>Bulanan</td><td>Setiap 1 sampai 12 bulan.</td></tr>
<tr><td>Tanggal atau hari tertentu dalam bulan</td><td>Kamu memilih tanggal atau hari tertentu, misalnya tanggal 1 dan 15.</td></tr>
</tbody></table></div>
<p>Pilihan tanggal yang tidak ada akan dilewati. Jadwal tanggal 30 tidak jalan di bulan Februari. Pergeseran jam musim panas juga diurus penjadwal.</p>
<p>Satu pipeline boleh punya sampai <b>20 jadwal</b>, masing-masing dengan frekuensi dan nilai sendiri.</p>
<h3>Jadwal yang membawa nilai parameter</h3>
<p>Jadwal malam mengisi <code>mode = harian</code>. Jadwal awal bulan mengisi <code>mode = bulanan</code>. Pipelinenya satu. Nilai itu bisa diisi dua cara:</p>
<ul>
<li><b>Direct value</b>: diketik langsung di jadwal.</li>
<li><b>Variable library</b>: diambil dari variable library, supaya beda per lingkungan.</li>
</ul>
<p>Nama parameter di jadwal harus sama persis dengan di pipeline. Yang tidak cocok <b>diabaikan</b> saat jalan, tanpa error. Kalau kamu salah ketik <code>Mode</code> dengan huruf yang tidak sama, pipeline memakai nilai bawaannya.</p>
<h3>Interval-based schedule (preview)</h3>
<p>Ada satu jenis jadwal lagi, masih preview per Desember 2026. Ia membagi waktu menjadi potongan sama panjang yang tidak tumpang tindih, misalnya per jam. Tiap run mengurus satu potongan. Namanya <b>Interval-based schedule</b>.</p>
<p>Pipeline mendapat dua nilai baru: <b>Window start time</b> dan <b>Window end time</b>, yaitu awal dan akhir potongan. Kamu pakai di query: ambil baris dengan waktu di antara keduanya.</p>
<div class="tw"><table class="t"><thead><tr><th>Run untuk potongan</th><th>Window start</th><th>Window end</th></tr></thead><tbody>
<tr><td>Pertama</td><td>10.00</td><td>11.00</td></tr>
<tr><td>Kedua</td><td>11.00</td><td>12.00</td></tr>
<tr><td>Ketiga</td><td>12.00</td><td>13.00</td></tr>
</tbody></table></div>
<p>Keterbatasannya sering jadi soal:</p>
<ul>
<li>Tidak bisa dinyalakan, dimatikan, atau diubah. Kalau mau ganti, hapus lalu buat lagi.</li>
<li>Belum bisa <i>backfill</i>, yaitu mengisi periode yang sudah lampau.</li>
<li>Belum ada pemantauan per potongan waktu.</li>
</ul>
<p>Jadwal biasa (<b>Fixed schedule</b>) bisa diubah, dinyalakan, dan dimatikan dengan sakelar.</p>`,
      ],
      cek: { q: "Kamu ingin mengubah jam sebuah Interval-based schedule dari per jam menjadi per dua jam. Apa yang dilakukan?", opsi: [
        { t: "Menghapus jadwalnya, lalu membuat jadwal baru dengan interval dua jam", benar: true, kenapa: "Betul. Interval-based schedule tidak bisa diedit." },
        { t: "Membuka jadwalnya lewat ikon pensil dan mengganti angka intervalnya", kenapa: "Itu cara untuk jadwal Fixed. Yang berbasis interval tidak bisa diedit." },
        { t: "Mematikan sakelarnya, mengubah interval, lalu menyalakannya lagi", kenapa: "Jadwal jenis ini tidak bisa dimatikan atau dinyalakan." },
      ] },
      latihan: ["fabric-07-23"],
    },
    {
      title: "Jadwalnya berhenti, padahal tidak ada yang menyentuh",
      topik: "Izin, pemilik jadwal, batas, notifikasi, dan Git",
      cakup: ["1.17"],
      isi: [
        `<p>Sudah tiga bulan angka pagi selalu ada. Lalu suatu hari hilang. Pipeline tidak diubah, database sehat. Ternyata orang yang membuat jadwalnya sudah lama tidak masuk ke Fabric.</p>
<p>Jadwal punya <b>pemilik</b>, yaitu orang yang membuatnya atau terakhir mengubahnya. Jadwal berjalan atas nama orang itu. Kalau ia tidak login ke Fabric <b>90 hari berturut-turut</b>, jadwalnya kedaluwarsa.</p>
<h3>Siapa boleh mengatur jadwal?</h3>
<div class="tw"><table class="t"><thead><tr><th>Orang</th><th>Melihat jadwal</th><th>Membuat, mengubah, mengatur notifikasi</th></tr></thead><tbody>
<tr><td>Viewer di workspace</td><td>Bisa</td><td>Tidak</td></tr>
<tr><td>Contributor atau peran di atasnya</td><td>Bisa</td><td>Bisa</td></tr>
<tr><td>Punya izin Write pada item itu</td><td>Bisa</td><td>Bisa</td></tr>
</tbody></table></div>
<p>Jangan lupa baris ketiga. Peran workspace bukan satu-satunya jalan.</p>
<p>Mengambil alih kepemilikan item <b>tidak</b> memindahkan kepemilikan jadwalnya. Mengganti connection juga tidak. Setelah mengambil alih pipeline, periksa jadwalnya, lalu ubah supaya kamu yang tercatat sebagai pemilik. Jalan manual yang berhasil tidak membuktikan jadwalnya sehat.</p>
<h3>Kalau gagal terus</h3>
<p>Penjadwal yang gagal berkali-kali berturut-turut dimatikan otomatis oleh Fabric. Statusnya <i>auto-disabled</i>. Batasnya bergantung pada jenis item, biasanya <b>10 kegagalan</b>. Menyalakannya lagi harus dengan sengaja: lewat layar, API (perintah dari program), atau proses rilis otomatis.</p>
<h3>Notifikasi kegagalan</h3>
<ul>
<li>Diatur per <b>item</b>, lalu berlaku untuk <b>semua</b> jadwal item itu.</li>
<li>Hanya untuk run yang dipicu jadwal. Run manual tidak mengirim apa-apa.</li>
<li>Penerimanya pengguna atau grup di tenant, termasuk tamu B2B (orang luar yang diundang menjadi tamu di tenantmu). Alamat email luar biasa tidak bisa.</li>
<li>Isinya antara lain nama item, pengirim, pesan kesalahan, waktu dalam UTC, dan tautan ke Monitor hub.</li>
</ul>
<h3>Batas penjadwal</h3>
<div class="tw"><table class="t"><thead><tr><th>Batas</th><th>Angkanya</th></tr></thead><tbody>
<tr><td>Pengiriman job per pengguna</td><td>100 per menit</td></tr>
<tr><td>Permintaan membaca job per pengguna</td><td>100 per menit</td></tr>
<tr><td>Job yang aktif bersamaan per item</td><td>200. Yang lebih dari itu langsung gagal.</td></tr>
<tr><td>Lama satu job</td><td>Paling lama 24 hari, lalu dihentikan otomatis.</td></tr>
</tbody></table></div>
<p><i>Job</i> di sini berarti satu kali jalan sebuah item. Job yang masih antre pun sudah dihitung dalam batas 200 itu, dan jatahnya baru kosong lagi setelah job selesai.</p>
<h3>Jadwal ikut pindah bersama item</h3>
<p>Kalau workspace tersambung ke Git (sistem pencatat riwayat perubahan berkas), jadwal tersimpan sebagai berkas <code>.schedules</code> di dalam definisi item. Saat item dikirim dari Dev ke Prod lewat deployment pipeline (fitur rilis antar-workspace), jadwalnya ikut. Kamu tidak perlu membuatnya lagi.</p>
<p>Periksa dulu apa jadwal itu memang boleh jalan di tujuan.</p>
<h3>Urutan memeriksa jadwal yang diam</h3>
<ol>
<li>Apakah jadwalnya masih menyala, atau sudah auto-disabled?</li>
<li>Apakah tanggal akhirnya sudah lewat?</li>
<li>Siapa pemiliknya, dan apakah ia masih login dalam 90 hari terakhir?</li>
<li>Apakah connection yang dipakai pipeline masih berlaku?</li>
</ol>
<p>Contoh: Dimas membuat jadwalnya, lalu cuti panjang empat bulan. Jadwal itu berhenti walaupun pipelinenya tidak berubah sama sekali.</p>`,
      ],
      cek: { q: "Pipeline punya tiga jadwal. Kamu menambahkan grup tim data di Failure notifications saat membuka jadwal pertama. Email kegagalan akan datang dari jadwal mana?", opsi: [
        { t: "Hanya jadwal pertama, karena notifikasi disimpan di dalam tiap jadwal", kenapa: "Terasa begitu karena diatur dari layar jadwal, tapi pengaturannya milik item." },
        { t: "Ketiga jadwal, karena notifikasi berlaku untuk seluruh item", benar: true, kenapa: "Betul. Satu pengaturan untuk semua jadwal item itu." },
        { t: "Ketiga jadwal, ditambah semua run yang dijalankan secara manual", kenapa: "Run manual tidak pernah mengirim notifikasi ini." },
      ] },
      latihan: ["fabric-07-25"],
    },
    {
      title: "Berkas datang jam berapa saja",
      topik: "Event-based trigger: OneLake, Azure Blob Storage, job, dan workspace events",
      cakup: ["1.17"],
      isi: [
        `<p>Kurir pindah jam kirim. Kadang pukul 23.00, kadang pukul 05.00. Jadwal pukul 02.00 sering jalan sebelum berkasnya ada. Mengecek tiap lima menit sepanjang malam juga boros.</p>
<p>Balik saja arahnya: begitu berkas muncul, pipeline jalan. Pemicu yang bereaksi pada kejadian seperti ini namanya <dfn>event-based trigger</dfn>.</p>
<h3>Cara memasangnya</h3>
<ol>
<li>Di kanvas pipeline, tab <b>Home</b>, pilih <b>Trigger</b>.</li>
<li>Panel <b>Set alert</b> terbuka. Di sini kamu memilih sumber kejadian. Nilai parameter pipeline juga bisa diisi.</li>
<li>Pilih sumber, jenis kejadiannya, lalu saringannya.</li>
<li>Pilih workspace untuk menyimpan pemicu, beri nama, lalu <b>Create</b>.</li>
</ol>
<p>Pemicunya tersimpan sebagai item <b>Activator</b> di workspace. Di daftar item, jenisnya tertulis <b>Reflex</b>, nama lama Activator. Untuk melihat pemicu sebuah pipeline, pilih <b>Triggers</b> lalu <b>View triggers</b> di menu pipeline.</p>
<h3>Empat sumber kejadian</h3>
<p>Di layar dan di soal, kejadian disebut <i>events</i>.</p>
<div class="tw"><table class="t"><thead><tr><th>Sumber</th><th>Contoh kejadian</th><th>Yang perlu disiapkan</th></tr></thead><tbody>
<tr><td>OneLake events</td><td>FileCreated, FileDeleted, FileRenamed, FolderCreated, FolderDeleted, FolderRenamed</td><td>Pilih item dan foldernya.</td></tr>
<tr><td>Azure Blob Storage events</td><td>Berkas dibuat atau dihapus di akun penyimpanan Azure</td><td>Pilih subscription (akun langganan Azure) dan storage account. Fabric membuat satu item eventstream.</td></tr>
<tr><td>Job events</td><td>ItemJobCreated, ItemJobStatusChanged, ItemJobSucceeded, ItemJobFailed</td><td>Pilih item yang job-nya dipantau.</td></tr>
<tr><td>Workspace item events</td><td>Item dibuat, diubah, dihapus, atau dipulihkan</td><td>Pilih workspace.</td></tr>
</tbody></table></div>
<p>Tiga catatan yang gampang terlewat:</p>
<ul>
<li><code>FileCreated</code> di OneLake muncul saat berkas dibuat <b>atau diperbarui</b>.</li>
<li><code>ItemJobFailed</code> mencakup job yang macet atau dibatalkan.</li>
<li>Untuk OneLake events, kejadian dari region lain tidak didukung.</li>
</ul>
<h3>Menyaring dengan Subject</h3>
<p>Tiap kejadian membawa keterangan bernama <b>Subject</b>, yang memuat jalur dan nama berkas, misalnya <code>/Files/shipments/shipments_20261103.csv</code>. Saring di situ: folder <code>Files/shipments</code>, akhiran <code>.csv</code>. Tanpa saringan, tiap berkas di lakehouse ikut memicu pipeline.</p>
<h3>Membaca nama berkas pemicunya</h3>
<pre class="file"><code>@pipeline()?.TriggerEvent?.FileName</code></pre>
<p>Hasilnya <code>shipments_20261103.csv</code> untuk kejadian tadi. Nama folder juga tersedia; pilih di tab <b>Trigger parameters</b> pada penyusun rumus.</p>
<p>Dua tanda tanyanya penting. Kalau kamu mengetes pipeline dengan menekan Run, tidak ada kejadian yang memicunya. Dengan tanda tanya, hasilnya kosong. Tanpanya, muncul error.</p>
<h3>Jadwal atau pemicu kejadian?</h3>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pakai</th></tr></thead><tbody>
<tr><td>Jam yang pasti, misalnya laporan tiap pukul 02.00</td><td>Schedule</td></tr>
<tr><td>Berkas datang kapan saja dan harus segera diproses</td><td>Event-based trigger</td></tr>
<tr><td>Jalankan pipeline B setelah job item A gagal</td><td>Event-based trigger dari job events</td></tr>
<tr><td>Potongan waktu berurutan yang tidak tumpang tindih</td><td>Interval-based schedule (preview)</td></tr>
</tbody></table></div>
<aside class="soal"><p><b>Di soal ujian.</b> "As soon as a file is created" menunjuk pemicu kejadian. "Run when another item fails" menunjuk job events. "Only files in a specific folder" menunjuk saringan Subject.</p></aside>
<p>Coba uji pemicunya sebelum dipercaya: unggah satu berkas kecil ke folder yang disaring, lalu lihat apakah run baru muncul.</p>`,
      ],
      cek: { q: "Pipeline dipicu berkas baru di OneLake. Saat kamu menekan Run untuk mencoba, rumus nama berkas harus tidak error. Mana yang ditulis?", opsi: [
        { t: "@pipeline()?.TriggerEvent?.FileName", benar: true, kenapa: "Betul. Tanda tanya membuat hasilnya kosong saat tidak ada kejadian." },
        { t: "@pipeline().TriggerEvent.FileName", kenapa: "Tanpa tanda tanya, jalan manual gagal karena tidak ada kejadian." },
        { t: "@pipeline().parameters.TriggerName", kenapa: "Itu membaca parameter buatan sendiri, bukan data kejadian." },
      ] },
      latihan: ["fabric-07-27"],
    },
    {
      title: "Sudah dipicu, tapi bahannya belum lengkap",
      topik: "Run conditions (preview): Custom, Data availability, Window coverage",
      cakup: ["1.17"],
      isi: [
        `<p>Pipeline ringkasan penjualan dijadwalkan pukul 03.00. Ia butuh hasil pipeline pesanan dan pipeline pengiriman. Kadang salah satunya terlambat, dan ringkasannya jadi setengah.</p>
<p>Jadwal hanya tahu jam. Kamu perlu syarat tambahan: "boleh mulai kalau bahannya sudah ada". Di Fabric fiturnya bernama <b>Run conditions</b>, masih preview per Desember 2026. Ia tidak menggantikan jadwal atau pemicu kejadian. Ia menambah syarat di atasnya.</p>
<p>Memasangnya: buka pipeline, tab <b>Run conditions</b>, <b>New run condition</b>, pilih tipe, isi, lalu simpan.</p>
<h3>Tiga tipe</h3>
<div class="tw"><table class="t"><thead><tr><th>Tipe</th><th>Yang ditunggu</th><th>Contoh TokoKita</th></tr></thead><tbody>
<tr><td>Custom</td><td>Satu atau beberapa pipeline hulu (yang jalan lebih dulu) selesai sesuai kriteria.</td><td>Ringkasan menunggu pipeline pesanan dan pengiriman untuk tanggal yang sama.</td></tr>
<tr><td>Data availability</td><td>Berkas yang diminta ada di OneLake atau Azure Data Lake Storage.</td><td>Menunggu berkas berakhiran .parquet di folder /input/.</td></tr>
<tr><td>Window coverage</td><td>Semua potongan waktu di hulu yang masuk rentang pipeline hilir (yang menunggu) sudah berhasil. Contoh: run harian menunggu jam 00 sampai 23.</td><td>Ringkasan harian menunggu 24 run per jam.</td></tr>
</tbody></table></div>
<h3>Custom: mencocokkan dengan run dimension</h3>
<p>Bagaimana Fabric tahu run pesanan yang mana berpasangan dengan ringkasan yang mana? Kamu memberi nilai pengenal, namanya <b>run dimension</b>, misalnya tanggal proses <code>2026-11-03</code>. Hulu dan hilir memakai nilai yang sama.</p>
<p>Yang perlu diisi: nama syarat, run dimension, connection, dan pipeline hulunya. Kalau hulunya dua, <b>keduanya</b> harus memenuhi.</p>
<p>Satu nilai run dimension hanya dinilai sekali. Kalau ringkasan untuk 3 November sudah jalan, run hulu berikutnya dengan nilai yang sama tidak menjalankannya lagi. Karena itu pilih nilai yang unik, misalnya region ditambah tanggal.</p>
<h3>Data availability</h3>
<p>Kamu mengisi connection, lokasinya, dan saringan awalan atau akhiran nama. Ini memeriksa keberadaan data, bukan status pipeline lain.</p>
<h3>Window coverage</h3>
<p>Pipeline hulu <b>wajib</b> memakai Interval-based schedule. Kamu mengisi ukuran potongan, pipeline hulu, dan kalau perlu <i>offset</i> (geseran).</p>
<p>Misalkan 24 potongan per jam, dan potongan pukul 14.00 gagal. Ringkasan harian tertahan. Ia baru jalan setelah potongan 14.00 dijalankan lagi dan berhasil. Pipeline hilir bisa membaca <code>windowStartTime</code> dan <code>windowEndTime</code> potongan yang terkait.</p>
<h3>Run conditions atau Invoke pipeline?</h3>
<p>Kalau kamu memiliki induk yang jelas, Invoke pipeline dengan menunggu selesai sudah cukup. Run conditions cocok kalau pipeline hulu berdiri sendiri, punya jadwal sendiri, dan hilir cuma perlu menunggu.</p>
<p>Contoh pukul 03.00: jadwal ringkasan menembak, tapi pipeline pengiriman baru selesai pukul 03.20. Dengan syarat Custom, ringkasan menunggu dan mulai sesudah kedua hulunya selesai, bukan menghitung data setengah jadi.</p>
<h3>Bedanya dengan Until</h3>
<p>Until menunggu dari dalam pipeline yang sudah jalan. Run conditions menahan pipeline sebelum activity pertamanya mulai. Kamu tidak perlu menggambar perulangan di kanvas hanya untuk menunggu bahan datang.</p>`,
      ],
      cek: { q: "Ringkasan harian harus menunggu semua run per jam di hulu berhasil. Hulunya memakai Interval-based schedule. Tipe syarat mana yang cocok?", opsi: [
        { t: "Data availability, karena yang ditunggu pada akhirnya adalah data hasil hulu", kenapa: "Tipe itu hanya memeriksa keberadaan berkas, bukan potongan waktu yang berhasil." },
        { t: "Window coverage, karena ia menunggu potongan waktu hulu lengkap", benar: true, kenapa: "Betul. Inilah gunanya: menggabungkan potongan per jam menjadi satu potongan harian." },
        { t: "Custom dengan tanggal sebagai run dimension untuk semua run per jam", kenapa: "Satu nilai run dimension hanya dinilai sekali; itu bukan cara menghitung kelengkapan potongan waktu." },
      ] },
      latihan: ["fabric-07-29"],
    },
    {
      title: "Tim baru datang membawa berkas Python",
      topik: "Apache Airflow job: kapan dipakai, fiturnya, dan Git-sync",
      cakup: ["1.4"],
      isi: [
        `<p>Dua engineer baru pindah dari perusahaan lain. Mereka membawa puluhan alur kerja yang ditulis dalam Python. Mereka tidak mau menggambar ulang semuanya di kanvas.</p>
<p>Alat yang mereka pakai namanya <dfn>Apache Airflow</dfn>: platform open-source untuk menulis, menjadwalkan, dan memantau alur kerja sebagai kode Python. Satu alur kerja ditulis sebagai DAG, sama idenya dengan yang kamu lihat di runMultiple: tugas-tugas dengan panah "sesudah siapa", tanpa putaran.</p>
<p>Di Fabric, Airflow hadir sebagai item <b>Apache Airflow job</b>. Ia penerus Workflow Orchestration Manager di Azure Data Factory. Fabric yang mengurus servernya.</p>
<h3>Kapan dipakai, kapan tidak</h3>
<div class="tw"><table class="t"><thead><tr><th>Keadaan</th><th>Pilih</th></tr></thead><tbody>
<tr><td>Tim lebih suka tidak menulis kode, alurnya salin dan olah data</td><td>Pipeline</td></tr>
<tr><td>Tim sudah punya DAG Airflow atau lebih nyaman menulis Python</td><td>Apache Airflow job</td></tr>
<tr><td>Semua langkahnya notebook dan ingin berbagi satu sesi Spark</td><td>runMultiple</td></tr>
</tbody></table></div>
<h3>Fiturnya</h3>
<ul>
<li><b>Git sync</b>: kode DAG diambil dari Git, yaitu tempat menyimpan berkas beserta riwayat perubahannya. Contoh: kamu memperbaiki satu baris di laptop, kirim ke Git, dan Airflow ikut memakainya.</li>
<li><b>Azure Key Vault sebagai penyimpan rahasia</b>: kata sandi dan token disimpan di layanan brankas Azure, bukan di kode.</li>
<li><b>Paket Python privat atau daftar kebutuhan</b> (<i>requirements</i>): paket tambahan yang dipasang di lingkungannya.</li>
<li><b>Autoscale</b> dan <b>High availability</b> (tetap jalan walau satu mesin bermasalah).</li>
<li><b>Penundaan tugas</b> (<i>deferrable</i>): tugas yang sedang menunggu tidak menahan mesin pekerja.</li>
<li><b>Pause dan resume</b> dengan batas waktu hidup (TTL).</li>
</ul>
<p>Yang <b>tidak</b> ada: diagnostic log dan metrik diagnostik. Jaringan privat dan virtual network juga belum didukung.</p>
<p>Versinya Apache Airflow 2.10.5 dengan Python 3.12. Versi job yang sudah ada tidak bisa diubah. Kalau butuh versi lain, buat job baru.</p>
<h3>Di mana berkas DAG disimpan?</h3>
<p>Ada dua pilihan: penyimpanan yang dikelola Fabric, atau Git. <i>Git</i> adalah sistem pencatat riwayat perubahan berkas. Tempat proyek disimpan di Git disebut <i>repository</i>.</p>
<p>Menyambungkan Git, namanya <b>Git-sync</b>:</p>
<ol>
<li>Buka <b>Settings</b>, tab <b>File Storage</b>, pilih <b>Git-sync</b>.</li>
<li>Isi jenis layanan: GitHub, Azure DevOps (ADO), GitLab, atau BitBucket. Semuanya situs atau layanan tempat menyimpan proyek Git. Pilih yang dipakai timmu.</li>
<li>Isi jenis kredensial (lihat tabel).</li>
<li>Isi alamat repository yang biasa dipakai untuk menyalinnya (disebut alamat <i>clone</i>) dan nama <i>branch</i> (cabang kerja, misalnya <code>main</code>), lalu <b>Apply</b>.</li>
</ol>
<div class="tw"><table class="t"><thead><tr><th>Kredensial</th><th>Kapan</th><th>Yang diisi</th></tr></thead><tbody>
<tr><td>None</td><td>Repository-nya publik.</td><td>Tidak ada.</td></tr>
<tr><td>PAT (personal access token, kunci akses pribadi)</td><td>Repository privat.</td><td>Username dan token.</td></tr>
<tr><td>Service principal</td><td>Layanan Git-nya Azure DevOps.</td><td>App ID, secret, dan tenant ID.</td></tr>
</tbody></table></div>
<p>Hanya folder <code>dags/</code> dan <code>plugins/</code> yang disinkronkan. Berkas di luar dua folder itu tidak terbaca.</p>
<p>Satu konsekuensi penting: saat Git-sync dipakai, <b>editor kode bawaan tidak bisa digunakan</b>. Kamu mengedit di komputermu, lalu mengirim perubahan ke Git. Commit (catatan perubahan) terbaru tersinkron otomatis dan muncul di antarmuka Airflow, yang dibuka lewat <b>Monitor in Apache Airflow</b>.</p>`,
      ],
      cek: { q: "Tim memakai Git-sync, lalu ingin memperbaiki satu baris di DAG. Di mana perubahannya dibuat?", opsi: [
        { t: "Di editor kode bawaan Apache Airflow job, lalu disimpan langsung di Fabric", kenapa: "Editor bawaan tidak didukung saat penyimpanannya Git-sync." },
        { t: "Di salinan lokal, lalu dikirim ke repository supaya tersinkron", benar: true, kenapa: "Betul. Dengan Git-sync, kode DAG diambil dari repository, jadi perubahannya dibuat di sana." },
        { t: "Di antarmuka web Airflow, karena DAG ditampilkan di sana", kenapa: "Antarmuka itu untuk memantau dan menjalankan, bukan tempat mengubah berkas di repository." },
      ] },
      latihan: ["fabric-07-32"],
    },
    {
      title: "DAG pagi mulai terlambat lima menit",
      topik: "Pengaturan workspace Airflow: starter pool, custom pool, dan konfigurasi",
      cakup: ["1.4"],
      isi: [
        `<p>DAG laporan harus mulai pukul 06.00 tepat. Kenyataannya sering baru mulai pukul 06.05. Semalaman tidak ada yang menjalankan apa pun, jadi mesinnya sudah mati dan harus dinyalakan lagi.</p>
<p>Mesin yang menjalankan Airflow diatur per workspace. Kumpulan mesin itu juga disebut pool, tapi ini pool milik Airflow, bukan Spark pool.</p>
<p>Lokasinya: <b>Workspace settings</b>, bagian <b>Data Factory</b>, <b>Apache Airflow Runtime Settings</b>. Di dropdown <b>Default Data Workflow Setting</b> kamu melihat pool bawaan untuk workspace itu.</p>
<h3>Starter pool atau custom pool?</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Starter pool (bawaan)</th><th>Custom pool</th></tr></thead><tbody>
<tr><td>Mulai pertama kali</td><td>Seketika.</td><td>Berstatus stopped saat baru dibuat.</td></tr>
<tr><td>Menyalakan lagi setelah jeda</td><td>Sampai 5 menit.</td><td>Sampai 5 menit.</td></tr>
<tr><td>Kalau menganggur</td><td>Mati sendiri setelah 20 menit.</td><td>Terus menyala sampai dijeda manual.</td></tr>
<tr><td>Biaya saat menganggur</td><td>Tidak ada setelah mati.</td><td>Node dasar tetap dihitung.</td></tr>
<tr><td>Cocok untuk</td><td>Pengembangan, atau pekerjaan yang jarang.</td><td>Produksi, DAG yang harus mulai tepat waktu.</td></tr>
</tbody></table></div>
<p>Kalau pengaturan yang mengizinkan item memakai konfigurasi komputasi sendiri dimatikan, semua job di workspace memakai starter pool.</p>
<h3>Ukuran node: dua halaman resmi berbeda</h3>
<p>Halaman pengaturan workspace menulis starter pool memakai node <b>Large</b>. Halaman compute Airflow menulis starter pool memakai node <b>Small</b>, sekitar 2 vCPU dan 8 GB. vCPU adalah inti prosesor virtual. Karena sumber resminya bertentangan, jangan menghafal salah satunya sebagai kepastian.</p>
<p>Untuk custom pool, ukurannya kamu pilih:</p>
<div class="tw"><table class="t"><thead><tr><th>Ukuran</th><th>Kira-kira</th><th>Pemakaian dasar</th><th>Tiap extra node</th><th>Capacity paling kecil yang disarankan</th></tr></thead><tbody>
<tr><td>Small</td><td>2 vCPU, 8 GB</td><td>5 CU</td><td>0,6 CU</td><td>F8</td></tr>
<tr><td>Large</td><td>4 vCPU, 16 GB</td><td>10 CU</td><td>1,3 CU</td><td>F16</td></tr>
</tbody></table></div>
<p>Small untuk DAG sederhana. Large untuk DAG rumit atau produksi.</p>
<h3>Membuat custom pool</h3>
<ol>
<li>Di dropdown <b>Default Data Workflow Setting</b>, pilih <b>New Pool</b>.</li>
<li>Isi <b>Name</b> dan <b>Compute node size</b>.</li>
<li>Kalau perlu, centang <b>Enable autoscale</b> dan isi <b>Extra nodes</b>.</li>
<li>Pilih <b>Create</b>.</li>
</ol>
<p>Custom pool mulai dengan 3 node: biasanya satu pengatur jadwal (scheduler), satu server web, dan satu pekerja (worker). Tiap extra node menambah kira-kira 3 worker, jadi lebih banyak tugas bisa jalan bersamaan. Dengan autoscale, extra node menyala saat ramai dan mati saat sepi. Tanpa autoscale, extra node yang kamu tetapkan menyala terus.</p>
<h3>Hitung sebentar</h3>
<p>Dua pool Large menyala terus. Berapa CU dasarnya, dan capacity apa yang disarankan?</p>
<details><summary>Lihat hitungannya</summary><p>2 kali 10 CU = 20 CU. Halaman compute menyarankan F32 (32 CU) supaya masih ada ruang.</p></details>
<p>Kalau capacity-nya F8, jangan biarkan autoscale menambah node sampai melewati jatahnya. Untuk menghemat, custom pool bisa dijeda manual. Menjeda capacity juga menghentikannya. Selama dijeda, tidak ada job yang bisa jalan.</p>
<h3>Mengubah konfigurasi Airflow</h3>
<p>Berkas pengaturan Airflow (<code>airflow.cfg</code>) tidak bisa dibuka langsung. Kamu menimpanya sebagai pasangan nama dan nilai di bagian <b>Airflow configuration overrides</b>. Sebagian besar bisa ditimpa, sebagian tidak. Contoh yang <b>tidak bisa</b>:</p>
<ul>
<li><code>AIRFLOW__CORE__EXECUTOR</code>, yang nilainya tetap CeleryExecutor (cara Airflow membagi tugas ke worker).</li>
<li><code>AIRFLOW__CORE__DAGS_FOLDER</code>, lokasi folder DAG.</li>
<li><code>AIRFLOW__CORE__FERNET_KEY</code>, kunci pengaman kata sandi koneksi.</li>
<li><code>AIRFLOW__LOGGING__LOGGING_LEVEL</code>.</li>
</ul>
<p><i>Autoscale</i> artinya jumlah mesin bertambah dan berkurang sendiri mengikuti beban. Tidak sama dengan menyalakan atau mematikan pool.</p>`,
      ],
      cek: { q: "Custom pool Airflow baru saja dibuat dan belum ada DAG yang dijalankan. Apa statusnya, dan apa akibat jika dibiarkan menyala terus setelah dipakai?", opsi: [
        { t: "Statusnya stopped saat dibuat; sesudah menyala ia tidak mati sendiri dan terus memakai CU", benar: true, kenapa: "Betul. Menyalakannya bisa sampai 5 menit, dan harus dijeda manual." },
        { t: "Statusnya langsung menyala; setelah 20 menit menganggur ia mati sendiri", kenapa: "Mati otomatis setelah 20 menit adalah sifat starter pool." },
        { t: "Statusnya stopped saat dibuat; setelah dipakai ia mati sendiri begitu DAG selesai", kenapa: "Custom pool tidak mati sendiri setelah DAG selesai." },
      ] },
      latihan: ["fabric-07-30"],
    },
    {
      title: "DAG menunggu notebook dua jam, tanpa mengerjakan apa pun",
      topik: "Menjalankan item Fabric dari Airflow, deferrable operator, dan triggerer",
      cakup: ["1.4"],
      isi: [
        `<p>DAG kamu menjalankan notebook yang butuh dua jam. Selama dua jam itu, satu worker Airflow cuma duduk bertanya "sudah selesai?". Tugas lain antre di belakangnya.</p>
<h3>Menunggu tanpa menahan worker</h3>
<p>Airflow menyediakan cara: tugas yang tinggal menunggu boleh menyerahkan penungguannya, lalu melepas worker. Tugas dengan kemampuan ini disebut <dfn>deferrable operator</dfn>. <i>Operator</i> adalah jenis pekerjaan di dalam DAG; tiap kotak tugas dibuat dari sebuah operator.</p>
<p>Siapa yang menunggu kalau bukan worker? Ada komponen Airflow khusus bernama <dfn>triggerer</dfn>. Satu proses triggerer sanggup menunggui banyak sekali tugas sekaligus, karena menunggu hampir tidak butuh tenaga.</p>
<ol class="alur"><li>Worker: mulai notebook</li><li>Tugas menunda diri, worker bebas</li><li>Triggerer: menunggui sampai selesai</li><li>Worker: lanjutkan tugas</li></ol>
<p>Di Fabric, komponen itu harus dinyalakan dulu: di Apache Airflow job, tombol <b>Settings</b>, <b>Environment configuration</b>, nyalakan <b>Enable triggers</b>. Sesudah itu baru <code>deferrable=True</code> berguna.</p>
<h3>Operator untuk item Fabric</h3>
<p>Operator bawaan untuk ini bernama <b>MSFabricRunJobOperator</b>. Yang bisa dijalankannya: notebook, dbt job (pekerjaan transformasi data dengan alat dbt), Copy job, Spark job definition, pipeline, penyegaran semantic model, dan user data function (fungsi Python yang disimpan sebagai item Fabric).</p>
<pre class="py"><code>run_nb = MSFabricRunJobOperator(
    task_id="run_clean_orders",
    fabric_conn_id="fabric_conn",
    workspace_id="&lt;workspace-id&gt;",
    item_id="&lt;notebook-id&gt;",
    job_type="RunNotebook",
    wait_for_termination=True,
    deferrable=True,
)</code></pre>
<p>Baca barisnya:</p>
<ul>
<li><code>task_id</code>: nama tugas di DAG.</li>
<li><code>fabric_conn_id</code>: nama connection Airflow yang menyimpan identitasnya.</li>
<li><code>workspace_id</code> dan <code>item_id</code>: item mana yang dijalankan.</li>
<li><code>job_type</code>: jenisnya, huruf besar kecil berpengaruh. Notebook <code>RunNotebook</code>, pipeline <code>Pipeline</code>, Spark job definition <code>sparkjob</code>.</li>
<li><code>wait_for_termination=True</code>: tugas baru dianggap selesai setelah itemnya selesai.</li>
<li><code>deferrable=True</code>: selama menunggu, worker dilepas.</li>
</ul>
<p>Operator ini juga bisa dibuat tanpa mengetik: ubin <b>Run Fabric artifact</b> di kanvas job akan menyusun DAG-nya dari pilihanmu, termasuk pilihan deferrable.</p>
<h3>Yang harus disiapkan dulu</h3>
<p>Airflow masuk ke Fabric sebagai service principal. Siapkan berurutan:</p>
<ol>
<li>Admin tenant mengizinkan <b>service principal memanggil Fabric public APIs</b>.</li>
<li>Buat service principal di Microsoft Entra ID. Simpan tenant ID, client ID, dan secret-nya.</li>
<li>Beri izin API untuk membaca dan menjalankan item: <code>Item.Read.All</code> dan <code>Item.Execute.All</code>.</li>
<li>Jadikan service principal itu <b>Contributor</b> di workspace tempat itemnya.</li>
<li>Di Apache Airflow job, pilih <b>Add connection</b>. Isi Connection ID, endpoint (<code>https://api.fabric.microsoft.com</code>), tenant ID, client ID, dan client secret.</li>
<li>Nyalakan <b>Enable triggers</b> kalau memakai deferrable.</li>
</ol>
<aside class="soal"><p><b>Di soal ujian.</b> "Tasks that wait for a long-running job must not occupy a worker" menunjuk deferrable operator, dengan triggerer yang dinyalakan lewat Enable triggers.</p></aside>
<h3>Hitung manfaatnya</h3>
<p>Misalkan pool punya sedikit tempat kerja dan empat tugas masing-masing menunggu notebook dua jam. Tanpa penundaan, keempat tempat itu terisi tugas yang cuma menunggu, dan tugas kelima antre. Dengan <code>deferrable=True</code>, keempatnya lepas dari worker sesudah notebook dimulai. Tugas kelima bisa langsung jalan.</p>`,
      ],
      cek: { q: "Kamu menulis deferrable=True, tapi tugas tidak bisa menunda diri di Apache Airflow job. Semua izin sudah benar. Apa yang kemungkinan belum dilakukan?", opsi: [
        { t: "Menyalakan Enable triggers di pengaturan lingkungan Airflow job", benar: true, kenapa: "Betul. Tanpa triggerer, tidak ada yang menunggui tugas yang menunda diri." },
        { t: "Mengganti executor di konfigurasi override menjadi jenis yang lain", kenapa: "Executor tidak bisa ditimpa di Fabric, dan bukan itu yang menyalakan penundaan." },
        { t: "Mengubah wait_for_termination menjadi False supaya tidak menunggu", kenapa: "Tugas memang tidak menunggu lagi, tapi DAG juga tidak tahu kapan notebook selesai." },
      ] },
      latihan: ["fabric-07-33"],
    },
  ],
  perintah: [
    { kelompok: "Ungkapan di pipeline", bentuk: "@activity('Nama').output\n@activity('Nama').output.firstRow.kolom\n@activity('Nama').output.value", arti: "Hasil activity sebelumnya. Untuk Lookup, <code>firstRow</code> berisi baris pertama dan <code>value</code> berisi semua baris." },
    { bentuk: "@item()\n@item().kolom", arti: "Baris yang sedang dikerjakan di dalam ForEach atau disaring oleh Filter." },
    { bentuk: "@pipeline().parameters.nama\n@{pipeline().parameters.nama}", arti: "Nilai parameter pipeline. Bentuk <code>@{…}</code> dipakai untuk menyisipkannya di tengah teks." },
    { bentuk: "@pipeline().RunId\n@pipeline().TriggerTime\n@pipeline().PipelineName", arti: "Keterangan tentang run yang sedang berjalan. Waktunya dalam UTC." },
    { bentuk: "@pipeline()?.TriggerEvent?.FileName", arti: "Nama berkas yang memicu pipeline. Berkat dua tanda tanya, hasilnya kosong, bukan error, kalau pipeline dijalankan dengan tombol Run." },
    { kelompok: "Fungsi ungkapan", bentuk: "concat('a', 'b')\nstring(42)\nint('42')", arti: "Menggabung teks, mengubah angka menjadi teks, dan sebaliknya." },
    { bentuk: "utcNow()\nformatDateTime(waktu, 'yyyyMMdd')\nconvertFromUtc(waktu, 'SE Asia Standard Time', 'yyyyMMdd')\naddDays(waktu, -1, 'yyyy-MM-dd')", arti: "Waktu sekarang (UTC), menulis waktu dengan bentuk tertentu, mengubah UTC ke WIB, dan mundur satu hari." },
    { bentuk: "equals(a, b)\ngreater(a, b)\nand(x, y), or(x, y), not(x)\nif(syarat, nilaiKalauBenar, nilaiKalauSalah)", arti: "Membandingkan dan memilih nilai." },
    { bentuk: "split('K01,K02', ',')\nlength(…)\nempty(…)\ncoalesce(a, b)", arti: "Memecah teks, menghitung isi, memeriksa kosong, dan mengambil nilai pertama yang tidak null." },
    { kelompok: "Notebook", bentuk: "%run nama_notebook", arti: "Memasukkan isi notebook lain ke notebookmu. Fungsi dan variabelnya langsung bisa dipakai." },
    { bentuk: "notebookutils.notebook.run(\"nama\", 600, {\"table\": \"orders\"})", arti: "Menjalankan notebook lain lalu menerima satu teks hasilnya. Angka kedua batas waktu dalam detik; kalau tidak diisi, 90 detik." },
    { bentuk: "notebookutils.notebook.exit(\"nilai\")", arti: "Mengakhiri notebook dan mengirim satu teks ke pemanggilnya." },
    { bentuk: "notebookutils.notebook.runMultiple(dag)", arti: "Menjalankan beberapa notebook menurut urutan yang ditulis di <code>dag</code>, dalam satu sesi Spark." },
    { bentuk: "%%configure", arti: "Mengatur sesi Spark dari sel notebook, misalnya jumlah core." },
  ],
  tsql: [],
  summary: [
    "Get Metadata menjawab keterangan tentang data, If Condition bercabang dua, Switch bercabang banyak, dan Fail menggagalkan dengan pesanmu.",
    "Lookup mengembalikan paling banyak 5.000 baris atau 4 MB; pakai firstRow untuk satu baris dan value untuk semua baris.",
    "ForEach bisa berurutan atau paralel, sedangkan activity di dalamnya tetap berurutan untuk tiap anggota.",
    "Until tidak berhenti karena activity di dalamnya gagal, jadi beri batas waktu.",
    "Beberapa panah masuk ke satu activity berarti semua syaratnya harus terpenuhi.",
    "Status pipeline ditentukan activity ujung; kalau ujungnya dilewati, activity sebelumnya yang dinilai.",
    "Parameter tidak berubah saat jalan, variable berubah, dan variable library menyimpan nilai per lingkungan di luar pipeline.",
    "@{ } selalu menghasilkan teks, @@ menghasilkan tanda @, dan utcNow selalu dalam UTC.",
    "Nilai dari pipeline ke notebook masuk lewat sel baru di bawah parameter cell, dan jawabannya kembali sebagai exit value berupa teks.",
    "%run membawa variabel ke notebookmu, notebook.run hanya mengembalikan teks, dan runMultiple menjalankan DAG.",
    "Jadwal wajib punya tanggal akhir; interval-based schedule (preview) tidak bisa diedit atau dimatikan.",
    "Pemicu kejadian disimpan sebagai item Activator, dan run conditions (preview) menambah syarat di atas jadwal atau pemicu.",
    "Starter pool Airflow mati sendiri setelah 20 menit menganggur, sedangkan custom pool terus menyala sampai dijeda.",
    "Deferrable operator butuh triggerer, yang di Fabric dinyalakan lewat Enable triggers.",
  ],
  jebakan: [
    "Menganggap pipeline pasti gagal kalau ada activity yang gagal, padahal jalur On failure saja membuatnya berstatus berhasil.",
    "Menyangka dua panah On failure ke satu activity berarti salah satu cukup.",
    "Menulis output.value padahal First row only dicentang.",
    "Memformat utcNow() lalu heran tanggalnya mundur satu hari untuk waktu Jakarta.",
    "Menulis MM untuk menit atau mm untuk bulan di pola tanggal.",
    "Menulis nama notebook di dependencies, padahal yang diminta nama tugas.",
    "Memakai notebook.run lalu mengharapkan variabel notebook anak tersedia.",
    "Menyangka mengambil alih item ikut memindahkan pemilik jadwalnya.",
    "Mengira custom pool Airflow mati sendiri setelah DAG selesai.",
    "Menulis deferrable=True tanpa menyalakan Enable triggers.",
  ],
  lanjut: [
    { judul: "Orchestrate processes and data movement with Microsoft Fabric", url: "https://learn.microsoft.com/en-us/training/modules/use-data-factory-pipelines-fabric/", menit: 60 },
    { judul: "Use Apache Spark in Microsoft Fabric", url: "https://learn.microsoft.com/en-us/training/modules/use-apache-spark-work-files-lakehouse/", menit: 60 },
    { judul: "Ingest data with a pipeline in Microsoft Fabric", url: "https://microsoftlearning.github.io/mslearn-fabric/Instructions/Labs/04-ingest-pipeline.html", ket: "Sekitar 45 menit. Kamu membuat pipeline dengan Copy data lalu menjalankan notebook berparameter. Butuh Fabric trial atau capacity." },
  ],
  sumber: [
    { judul: "Activity overview", url: "https://learn.microsoft.com/en-us/fabric/data-factory/activity-overview" },
    { judul: "Data Factory limitations", url: "https://learn.microsoft.com/en-us/fabric/data-factory/data-factory-limitations" },
    { judul: "Expressions and functions", url: "https://learn.microsoft.com/en-us/fabric/data-factory/expression-language" },
    { judul: "Invoke pipeline activity", url: "https://learn.microsoft.com/en-us/fabric/data-factory/invoke-pipeline-activity" },
    { judul: "Pipeline failure and error message (Azure Data Factory)", url: "https://learn.microsoft.com/en-us/azure/data-factory/tutorial-pipeline-failure-error-handling" },
    { judul: "Notebook activity", url: "https://learn.microsoft.com/en-us/fabric/data-factory/notebook-activity" },
    { judul: "NotebookUtils notebook run and orchestration", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/notebookutils/notebookutils-notebook-run" },
    { judul: "Run, schedule, or use events to trigger a pipeline", url: "https://learn.microsoft.com/en-us/fabric/data-factory/pipeline-runs" },
    { judul: "Run conditions in Fabric pipelines", url: "https://learn.microsoft.com/en-us/fabric/data-factory/pipeline-run-conditions" },
    { judul: "Job scheduler in Microsoft Fabric", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/job-scheduler" },
    { judul: "Apache Airflow job concepts", url: "https://learn.microsoft.com/en-us/fabric/data-factory/apache-airflow-jobs-concepts" },
    { judul: "Apache Airflow job workspace settings", url: "https://learn.microsoft.com/en-us/fabric/data-factory/apache-airflow-jobs-workspace-settings" },
    { judul: "Apache Airflow compute", url: "https://learn.microsoft.com/en-us/fabric/data-factory/apache-airflow-compute" },
  ],
  drills,
};
