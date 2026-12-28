// Bagian Fabric, dibuat dari bab persiapan ujian DP-700 yang faktanya diperiksa ke dokumentasi resmi pada 28 Des 2026. Daftar halaman resminya ada di sumber.
import { drills } from "./soal/fabric-06.js";

export default {
  id: "fabric-06",
  part: "fabric",
  title: "Memasukkan data: pipeline, Copy job, dan Dataflow Gen2",
  topik: "Pipeline, activity, dan run, Membuat, Validate, Save, Run, template, ekspor dan impor, Connection: alamat dan cara masuk ke sumber data, Copy data activity dan Copy data assistant, On-premises data gateway dan virtual network data gateway, Tab Source (Table, Query, Stored procedure) dan tab Mapping",
  lead: "Sebelumnya kamu memindahkan berkas kurir dengan tangan: unduh, unggah, lalu muat ke tabel. Untuk belajar itu cukup.",
  pembuka: `<p>Di <a href="#fabric-02">Bab 3</a> dan <a href="#fabric-03">Bab 4</a> kamu memindahkan berkas kurir dengan tangan: unduh, unggah, lalu muat ke tabel. Untuk belajar itu cukup. Untuk setiap malam, tidak. Bab ini membuat datanya datang sendiri.</p>
<p>Kamu akan memakai tiga alat. Pipeline mengatur urutan langkah. Copy job menyalin banyak tabel dan mengingat sendiri sampai mana terakhir kali. Dataflow Gen2 merapikan data lewat klik, tanpa kode. Di akhir bab, satu permintaan Bu Ratna dikerjakan dengan semuanya, supaya kamu merasakan sendiri kapan memilih yang mana.</p>
<p>Bab ini panjang, tapi setiap bagian hanya menjawab satu pertanyaan. Kalau setelannya terasa banyak, baca dulu ceritanya. Tabelnya selalu bisa kamu buka lagi nanti.</p>`,
  minutes: 110,
  goals: [
    "Menyusun pipeline dari beberapa activity, menjalankannya, dan membaca hasil setiap langkahnya.",
    "Menghubungkan Fabric ke sumber di cloud, di kantor, dan di jaringan yang tertutup.",
    "Mengisi setiap tab di Copy data activity, termasuk cara menulis ke tabel, berkas, dan warehouse.",
    "Mengambil hanya data yang baru atau berubah dengan watermark, Copy job, CDC, atau incremental refresh.",
    "Membuat penyalinan yang aman diulang, tanpa baris dobel dan tanpa baris yang hilang diam-diam.",
    "Mengatur Dataflow Gen2 supaya cepat dan tidak merusak tabel yang sudah dipakai laporan.",
    "Memilih alat yang tepat dari kata petunjuk di dalam soal.",
  ],
  terms: [
    { term: "activity", def: "Satu kotak pekerjaan di dalam pipeline, misalnya menyalin data atau menjalankan notebook. Satu pipeline memuat paling banyak 120 activity." },
    { term: "run", def: "Satu kali jalan sebuah pipeline atau Copy job, dari awal sampai selesai. Setiap run pipeline punya nomor sendiri yang disebut run ID." },
    { term: "connection", def: "Catatan berisi alamat sumber atau tujuan data beserta cara masuknya. Dibuat sekali, lalu dipakai oleh banyak item." },
    { term: "Copy data activity", def: "Activity di pipeline yang menyalin data dari sumber ke tujuan, dengan perubahan ringan seperti mengganti tipe dan nama kolom." },
    { term: "Copy data assistant", def: "Panduan langkah demi langkah untuk mengisi Copy data activity, mulai dari memilih sumber sampai memasangkan kolom." },
    { term: "on-premises data gateway", def: "Aplikasi di komputer Windows dalam jaringan kantor yang menghubungi Fabric dari dalam, supaya sumber di kantor bisa dibaca tanpa membuka jaringan dari luar." },
    { term: "virtual network data gateway", def: "Penghubung yang dijalankan Microsoft di dalam virtual network Azure milikmu, untuk membaca sumber yang tertutup dari internet. Tidak ada komputer yang perlu dirawat." },
    { term: "Table action", def: "Pilihan di tab Destination yang menentukan nasib isi lama tabel lakehouse: Append, Overwrite, atau Upsert." },
    { term: "Copy behavior", def: "Pilihan di tab Destination untuk tujuan Files: susunan folder dipertahankan, diratakan ke satu folder, atau semua berkas digabung menjadi satu." },
    { term: "pre-copy script", def: "Skrip SQL yang dijalankan di database tujuan tepat sebelum data ditulis, di setiap run. Biasanya untuk membersihkan data yang akan ditulis ulang." },
    { term: "fault tolerance", def: "Setelan yang membuat penyalinan terus berjalan walaupun ada baris atau berkas yang bermasalah. Bagian yang bermasalah dilewati." },
    { term: "Enable staging", def: "Tempat singgah sementara antara sumber dan tujuan. Di Copy data activity tempatnya Workspace atau External. Di Dataflow Gen2 tempatnya lakehouse internal." },
    { term: "watermark", def: "Nilai batas yang menandai sampai mana data sudah diambil, misalnya updated_at terbesar dari pengambilan terakhir. Run berikutnya hanya mencari yang lebih baru." },
    { term: "full copy", def: "Cara menyalin di Copy job yang membawa semua baris di setiap run." },
    { term: "incremental copy", def: "Cara menyalin di Copy job yang membawa semua baris di run pertama, lalu hanya yang baru atau berubah di run berikutnya." },
    { term: "audit columns", def: "Kolom tambahan yang dititipkan Copy job di setiap baris, misalnya waktu data diambil, nama job, dan run ID." },
    { term: "update method", def: "Setelan yang menentukan cara data ditulis ke tabel tujuan. Di Copy job: Append, Merge, Overwrite, dan SCD Type 2. Di Dataflow Gen2: Replace dan Append." },
    { term: "change data capture", def: "Kemampuan database mencatat setiap baris yang ditambah, diubah, dan dihapus, supaya alat lain cukup membaca catatannya." },
    { term: "data destination", def: "Tempat hasil sebuah query di Dataflow Gen2 ditulis, misalnya tabel lakehouse atau warehouse. Diatur untuk setiap query." },
    { term: "automatic settings", def: "Setelan bawaan Dataflow Gen2 untuk tabel tujuan baru: isinya diganti, pasangan kolomnya diurus otomatis, dan tabelnya dibuat ulang di setiap refresh." },
    { term: "dynamic schema", def: "Pilihan di Dataflow Gen2 yang membolehkan tabel tujuan dihapus dan dibuat ulang kalau susunan kolom hasil query berubah." },
    { term: "fixed schema", def: "Pilihan di Dataflow Gen2 yang mempertahankan tabel tujuan dan hanya mengganti barisnya, jadi relationship dan measure tetap ada." },
    { term: "staging", def: "Penyimpanan sementara hasil query di lakehouse internal milik dataflow, supaya pengolahannya dikerjakan mesin SQL Fabric. Wajib menyala kalau tujuannya Warehouse." },
    { term: "query folding", def: "Kemampuan Power Query menerjemahkan langkah-langkah menjadi satu kueri yang dikerjakan sumbernya, supaya hanya data yang dibutuhkan yang ditarik." },
    { term: "fast copy", def: "Jalur cepat di Dataflow Gen2 yang memindahkan data besar dengan mesin penyalin milik pipeline. Langkah yang boleh dipakai terbatas." },
    { term: "incremental refresh", def: "Cara Dataflow Gen2 memperbarui sebagian data: data dibagi menjadi keranjang waktu (bucket), dan hanya keranjang yang berubah yang diganti." },
    { term: "public parameters", def: "Kotak isian pada Dataflow Gen2 yang nilainya diberikan dari luar saat dijalankan, misalnya oleh pipeline. Masih preview per Desember 2026." },
  ],
  introduces: [],
  sections: [
    {
      title: "Tiga kotak yang menggantikan tiga jadwal terpisah",
      topik: "Pipeline, activity, dan run",
      cakup: ["2.8"],
      isi: [
        `<p>Semalam laporan pengiriman kosong lagi. Penyebabnya sama dengan kejadian di <a href="#fabric-01">Bab 2</a>: notebook pembersih mulai bekerja sebelum berkas kurir selesai disalin. Kali ini kamu tidak menggeser jam mulainya. Kamu membuat satu pipeline bernama <code>pl_harian</code>, isinya tiga kotak yang disambung garis:</p>
<ol class="alur"><li>Salin berkas kurir</li><li>Jalankan notebook pembersih</li><li>Perbarui wh_gold</li></ol>
<p>Satu kotak di dalam pipeline disebut <dfn>activity</dfn>. Garis di antara dua kotak bertuliskan <b>On success</b>. Artinya, kotak kanan baru mulai kalau kotak kiri berhasil. Ini catatan tiga malam pertamanya:</p>
<div class="tw"><table class="t"><thead><tr><th>Malam</th><th>Salin</th><th>Bersihkan</th><th>Perbarui</th><th>Hasil akhir</th></tr></thead><tbody>
<tr><td>Senin</td><td>01.00 sampai 01.05</td><td>01.05 sampai 01.15</td><td>01.15 sampai 01.25</td><td>Succeeded</td></tr>
<tr><td>Selasa</td><td>01.00 sampai 01.15, berkasnya besar</td><td>01.15 sampai 01.25</td><td>01.25 sampai 01.35</td><td>Succeeded</td></tr>
<tr><td>Rabu</td><td>Gagal pukul 01.03</td><td>Tidak dijalankan</td><td>Tidak dijalankan</td><td>Failed</td></tr>
</tbody></table></div>
<p>Selasa malam penyalinannya molor sepuluh menit, dan pembersihnya ikut mundur sendiri. Rabu malam penyalinannya gagal, jadi dua kotak berikutnya tidak disentuh. Laporan memang belum diperbarui, tapi tidak ada angka keliru yang sempat dibaca Bu Ratna. Kamu juga langsung tahu kotak mana yang bermasalah.</p>
<p>Satu kali jalan dari awal sampai akhir seperti itu disebut <dfn>run</dfn>. Setiap run punya nomor sendiri, namanya run ID. Nomor ini berguna saat kamu mencari catatan satu malam tertentu di antara ratusan malam. Sebuah run bisa dimulai dengan tiga cara: kamu menekan tombolnya, jadwalnya tiba, atau sesuatu terjadi, misalnya ada berkas baru datang.</p>
<h3>Kotaknya bisa berisi apa saja?</h3>
<p>Microsoft membagi activity menjadi tiga kelompok:</p>
<div class="tw"><table class="t"><thead><tr><th>Kelompok</th><th>Tugasnya</th><th>Contoh isinya</th></tr></thead><tbody>
<tr><td>Pemindah data</td><td>Membawa data dari satu tempat ke tempat lain.</td><td>Copy data, Copy job.</td></tr>
<tr><td>Pengolah data</td><td>Menyuruh alat lain mengubah data, lalu menunggu sampai selesai.</td><td>Notebook, Dataflow Gen2, stored procedure, skrip SQL, Spark job definition, Delete data. Copy data juga tercatat di kelompok ini.</td></tr>
<tr><td>Pengatur jalannya pipeline</td><td>Mengulang, menunggu, memilih cabang, meminta persetujuan, atau memberi kabar.</td><td>Teams untuk mengirim pesan, Web untuk memanggil layanan lain, Approval untuk menunggu persetujuan orang.</td></tr>
</tbody></table></div>
<p>Pipeline sendiri tidak mengolah satu baris data pun. Ia seperti mandor: menentukan siapa bekerja, kapan mulai, dan apa yang terjadi kalau ada yang gagal. Yang mengangkat batanya adalah notebook, Dataflow Gen2, atau warehouse yang dipanggil.</p>
<h3>Dua aturan yang berguna sejak awal</h3>
<ul>
<li><b>Satu pipeline memuat paling banyak 120 activity.</b> Kotak yang berada di dalam kotak lain ikut dihitung. Kalau hampir penuh, bagi pekerjaannya ke beberapa pipeline.</li>
<li><b>Activity bisa dimatikan sementara tanpa dihapus.</b> Caranya ada di tab <b>General</b>, bagian <b>Activity state</b>, pilihan <b>Deactivated</b>.</li>
</ul>
<p>Yang kedua terasa gunanya saat server kurir diperbaiki selama seminggu. Kamu mematikan kotak pertama, lalu memilih kotak itu mau dianggap apa: <b>Succeeded</b>, <b>Failed</b>, atau <b>Skipped</b>. Kalau dianggap Succeeded, notebook pembersih tetap jalan. Kotak yang dimatikan tidak ikut diperiksa kelengkapannya, jadi cara ini juga cocok untuk kotak yang isiannya belum selesai.</p>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “run several steps in order” atau “only after the copy succeeds” mengarah ke pipeline dengan garis On success. Kalau pilihan jawabannya berkata pipeline yang membersihkan datanya, curigai. Pipeline hanya memanggil alat yang membersihkan.</p></aside>
<details class="lanjut"><summary>Siapa saja dan data apa yang dipakai di bagian Fabric</summary>
<p>TokoKita di bagian ini menjual kopi, teh, dan bahan minuman. Datanya sengaja kecil supaya setiap angka bisa kamu hitung sendiri, jadi berbeda dengan database TokoKita yang kamu query di bab-bab SQL. Kode di bagian ini dibaca, bukan dijalankan di halaman, karena butuh Fabric.</p>
<ul><li><b>Bu Ratna</b>: pemilik toko, bertanya soal angka penjualan.</li><li><b>Dimas</b>: analis yang membuat laporan.</li><li><b>Sinta</b>: mengurus aplikasi toko dan databasenya.</li><li><b>Bayu</b>: admin Fabric di kantor.</li></ul>
<div class="tw"><table class="t"><tr><th>order_id</th><th>customer_id</th><th>order_date</th><th>status</th><th class="num">total_amount</th></tr>
<tr><td>1001</td><td>C01</td><td>2026-11-02</td><td>paid</td><td class="num">170.000</td></tr><tr><td>1002</td><td>C02</td><td>2026-11-02</td><td>paid</td><td class="num">30.000</td></tr><tr><td>1003</td><td>C01</td><td>2026-11-03</td><td>cancelled</td><td class="num">45.000</td></tr><tr><td>1004</td><td>C03</td><td>2026-11-03</td><td>paid</td><td class="num">255.000</td></tr><tr><td>1005</td><td>C02</td><td>2026-11-03</td><td>pending</td><td class="num">85.000</td></tr></table></div>
<p>Pelanggan: C01 Andi (Bandung), C02 Budi (Surabaya), C03 Citra (Medan). Produk: K01 Kopi Gayo 85.000, K02 Teh Melati 30.000, K03 Gula Aren 45.000.</p></details>`,
      ],
      cek: { q: "Pipeline-mu sudah berisi 118 activity. Kamu mau menambah satu kotak perulangan yang di dalamnya ada tiga activity. Apakah masih muat?", opsi: [
        { t: "Muat, karena yang ditambahkan ke kanvas hanya satu kotak, jadi jumlahnya baru 119.", kenapa: "Di layar memang kelihatan satu kotak. Tapi activity yang ada di dalam kotak lain ikut dihitung." },
        { t: "Tidak muat, karena kotak luar dan tiga isinya membuat jumlahnya menjadi 122.", benar: true, kenapa: "Betul. Batasnya 120 activity per pipeline, termasuk yang berada di dalam kotak lain." },
        { t: "Muat, karena batas 120 hanya berlaku untuk activity yang memindahkan data.", kenapa: "Batasnya berlaku untuk semua jenis activity, bukan cuma yang memindahkan data." },
      ] },
      latihan: ["fabric-06-01"],
    },
    {
      title: "Tombol Run ditekan. Lalu lihat hasilnya di mana?",
      topik: "Membuat, Validate, Save, Run, template, ekspor dan impor",
      cakup: ["2.8"],
      isi: [
        `<p>Kanvas <code>pl_harian</code> sudah berisi tiga kotak. Kamu menekan <b>Run</b>, dan Fabric malah bertanya apakah perubahannya mau disimpan dulu. Kamu memilih <b>Save and run</b>. Dua menit kemudian muncul daftar di bawah kanvas, dan salah satu barisnya gagal:</p>
<div class="tw"><table class="t"><thead><tr><th>Activity</th><th>Status</th><th>Lama</th></tr></thead><tbody>
<tr><td>Salin berkas kurir</td><td>Succeeded</td><td>21 detik</td></tr>
<tr><td>Jalankan notebook pembersih</td><td>Failed</td><td>1 menit 38 detik</td></tr>
</tbody></table></div>
<p>Daftar itu ada di tab <b>Output</b>. Satu baris untuk satu activity, jadi kamu langsung tahu harus mencari di mana. Klik nama activity-nya untuk membuka rinciannya. Untuk activity penyalin, rinciannya memuat berapa data yang dibaca dan berapa yang ditulis.</p>
<h3>Dari kosong sampai jalan</h3>
<ol>
<li>Di workspace TokoKita-Dev, pilih <b>New item</b>, lalu <b>Pipeline</b>. Beri nama <code>pl_harian</code>.</li>
<li>Buka tab <b>Activities</b> dan klik activity yang dibutuhkan. Kotaknya muncul di kanvas, dan setelannya muncul di panel bawah.</li>
<li>Klik <b>Validate</b>. Fabric memeriksa apakah setelannya sudah lengkap. Yang diperiksa setelannya, bukan isi datanya.</li>
<li>Klik <b>Save</b>, lalu <b>Run</b>.</li>
<li>Baca hasilnya di tab <b>Output</b>.</li>
</ol>
<h3>Setelan yang ada di tab General</h3>
<p>Setiap activity punya nama dan keterangan. Banyak activity juga punya setelan ini:</p>
<div class="tw"><table class="t"><thead><tr><th>Setelan</th><th>Gunanya</th><th>Nilai bawaan dan batasnya</th></tr></thead><tbody>
<tr><td>Name dan Description</td><td>Nama inilah yang kamu baca di tab Output. “Salin shipments” jauh lebih berguna daripada “Copy data1”.</td><td>Ada di setiap activity.</td></tr>
<tr><td>Timeout</td><td>Batas lama satu activity boleh berjalan sebelum dihentikan. Ditulis hari, titik, lalu jam:menit:detik. Contohnya <code>0.02:30:00</code> untuk dua setengah jam.</td><td>Bawaannya 12 jam. Paling lama 7 hari menurut halaman activity, sedangkan satu halaman resmi lain menulis 24 jam.</td></tr>
<tr><td>Enable retries</td><td>Kalau dicentang, activity yang gagal dicoba lagi secara otomatis.</td><td>Setelah dicentang, bawaannya satu kali percobaan ulang dengan jeda 30 detik.</td></tr>
<tr><td>Secure input dan Secure output</td><td>Kalau dicentang, masukan atau keluaran activity itu tidak ditulis di catatan. Dipakai kalau isinya rahasia.</td><td>Dicentang satu per satu.</td></tr>
</tbody></table></div>
<p>Percobaan ulang cocok untuk gangguan yang hilang sendiri, misalnya jaringan putus beberapa detik. Untuk nama kolom yang salah tulis, dicoba sepuluh kali pun hasilnya tetap gagal. Ada juga pilihan supaya activity hanya dicoba lagi untuk jenis galat tertentu. Fitur itu masih preview per Desember 2026.</p>
<h3>Tidak harus mulai dari kanvas kosong</h3>
<p>Fabric menyediakan <b>template</b>, yaitu pipeline contoh yang tinggal diisi. Pilih <b>Templates</b> saat pipeline masih kosong, atau <b>Use a template</b> di tab Home. Pilih contohnya, tentukan sumber dan tujuanmu, klik <b>Use this template</b>, lalu simpan dan jalankan.</p>
<p>Pipeline buatanmu sendiri juga bisa dipindahkan ke workspace lain:</p>
<ol>
<li>Di pipeline asal, klik <b>Export</b> di tab Home. Kamu mendapat satu berkas <code>.zip</code>.</li>
<li>Di pipeline baru yang masih kosong, klik <b>Import</b> dan pilih berkas itu.</li>
<li>Pilih lagi alamat sumber dan tujuannya, lalu klik <b>Use this template</b>.</li>
</ol>
<p>Langkah ketiga tidak bisa dilewati, karena alamat dan cara masuk ke sumber data tidak ikut dibawa di dalam berkas. Alasannya kelihatan di bagian berikutnya.</p>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “transient network errors” (gangguan jaringan sesaat) mengarah ke Enable retries, bukan ke Timeout yang diperpanjang. Timeout mengurus activity yang terlalu lama, bukan yang gagal.</p></aside>`,
      ],
      cek: { q: "Beberapa malam sekali, activity penyalin gagal karena jaringan putus sebentar. Kalau kamu jalankan lagi pagi harinya, selalu berhasil. Apa yang paling tepat diubah?", opsi: [
        { t: "Panjangkan Timeout activity itu menjadi 24 jam, supaya ada waktu menunggu jaringannya pulih.", kenapa: "Timeout menghentikan activity yang terlalu lama berjalan. Activity ini gagal, bukan kelamaan, jadi waktu tambahan tidak membuatnya mencoba lagi." },
        { t: "Klik Validate sebelum pulang, supaya masalahnya ketahuan sebelum pipeline jalan malam hari.", kenapa: "Validate memeriksa kelengkapan setelan. Jaringan yang putus pukul satu malam tidak bisa dilihat dari sana." },
        { t: "Centang Enable retries di tab General, supaya activity dicoba lagi setelah jeda singkat.", benar: true, kenapa: "Betul. Gangguan yang hilang sendiri cukup dilawan dengan mencoba sekali lagi, dan jeda bawaannya 30 detik." },
      ] },
      latihan: ["fabric-06-02"],
    },
    {
      title: "Kata sandi diganti pagi hari, lima pekerjaan gagal siangnya",
      topik: "Connection: alamat dan cara masuk ke sumber data",
      cakup: ["2.8"],
      isi: [
        `<p>Senin pagi Sinta mengganti kata sandi database toko. Siangnya lima pekerjaan gagal hampir bersamaan. Kamu sudah siap membuka semuanya satu per satu, ternyata cukup satu tempat yang dibetulkan. Setelah itu kelimanya jalan lagi.</p>
<p>Soalnya, tidak ada satu pun dari lima pekerjaan itu yang menyimpan alamat dan kata sandinya sendiri. Semuanya menunjuk ke satu catatan yang sama. Catatan itu disebut <dfn>connection</dfn>, dan isinya kira-kira begini:</p>
<pre class="file"><code>Connection name       : conn_tokokita_sql
Connection type       : SQL server
Server                : tokokita.database.windows.net
Database              : tokokita_app
Authentication method : Basic (nama pengguna dan kata sandi)</code></pre>
<p>Tiga baris tengah menjawab “di mana datanya”. Baris terakhir menjawab “masuk sebagai siapa”. Kata sandinya diisi sekali di sini, dan tidak ditulis lagi di pipeline mana pun. Itu sebabnya berkas <code>.zip</code> hasil ekspor tadi minta alamatnya dipilih ulang.</p>
<h3>Membuatnya</h3>
<p>Ada dua jalan. Kamu bisa membuatnya langsung saat memilih sumber di dalam pipeline. Bisa juga dari ikon <b>Settings</b> di atas layar, lalu <b>Manage connections and gateways</b>, tab <b>Connections</b>, tombol <b>New</b>.</p>
<div class="tw"><table class="t"><thead><tr><th>Isian</th><th>Artinya</th></tr></thead><tbody>
<tr><td>Connection name</td><td>Nama yang akan dilihat rekanmu saat memilih. Buat yang jelas, misalnya <code>conn_tokokita_sql</code>.</td></tr>
<tr><td>Connection type</td><td>Jenis sumbernya: database SQL, penyimpanan berkas, layanan web, dan lain-lain. Isian alamatnya menyesuaikan jenis ini.</td></tr>
<tr><td>Authentication method</td><td>Cara masuknya. Dua yang sering dipakai adalah Basic (nama pengguna dan kata sandi) dan OAuth2 (masuk dengan akun kerja Microsoft).</td></tr>
<tr><td>Privacy level</td><td>Boleh dilewati. Isinya seberapa ketat data dari sumber ini dipisahkan dari sumber lain saat digabungkan.</td></tr>
</tbody></table></div>
<p>OAuth2 nyaman karena kamu cukup masuk dengan akun kerja, tapi ada dua batasnya. Izin masuknya punya masa berlaku, jadi kueri yang sangat lama bisa gagal di tengah jalan kalau masa itu habis. Akun dari organisasi lain juga tidak didukung.</p>
<h3>Siapa yang boleh memakainya?</h3>
<p>Dimas anggota workspace yang sama, tapi <code>conn_tokokita_sql</code> tidak muncul di daftarnya. Ini wajar. Setiap connection punya daftar pemakai sendiri, terpisah dari peran workspace. Orang yang tidak ada di daftar tidak melihatnya di halaman itu, bahkan kalau ia admin tenant. Kamu menambahkannya lewat <b>Manage users</b>, dengan salah satu dari tiga peran:</p>
<div class="tw"><table class="t"><thead><tr><th>Peran</th><th>Yang boleh dilakukan</th></tr></thead><tbody>
<tr><td>User</td><td>Memakai connection ini di item buatannya. Tidak bisa membagikannya lagi.</td></tr>
<tr><td>User with resharing</td><td>Memakai, dan boleh membagikannya ke orang lain.</td></tr>
<tr><td>Owner</td><td>Pemiliknya. Ia yang mengurus connection itu dan siapa saja yang boleh memakainya.</td></tr>
</tbody></table></div>
<p>Hati-hati saat membagikan. Pemakai connection membaca dan menulis dengan akun yang <b>tersimpan di sana</b>, bukan dengan akunnya sendiri. Kalau yang tersimpan akun Sinta yang bisa menghapus tabel, semua pemakainya ikut bisa. Jadi simpan akun khusus yang haknya secukupnya, misalnya hanya boleh membaca.</p>
<p>Dua hal lagi soal pengurusannya. Kalau connection dihapus, semua item yang memakainya langsung berhenti bekerja. Lalu, bawaannya semua orang boleh membagikan connection miliknya, tapi admin tenant bisa melarangnya untuk seluruh organisasi.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira peran Contributor di workspace sudah cukup untuk memakai semua sumber datanya. Membuka pipeline diatur oleh peran workspace. Memakai connection di dalamnya diatur oleh daftar pemakai connection itu.</p></aside>`,
      ],
      cek: { q: "Dimas perlu memakai conn_tokokita_sql di pekerjaannya sendiri. Ia tidak boleh membagikannya ke orang lain. Apa yang kamu lakukan?", opsi: [
        { t: "Beri Dimas peran Contributor di workspace, supaya semua connection di dalamnya ikut terbuka.", kenapa: "Peran workspace dan daftar pemakai connection adalah dua hal terpisah. Contributor tidak otomatis melihat connection milik orang lain." },
        { t: "Tambahkan Dimas lewat Manage users di connection itu, dengan peran User.", benar: true, kenapa: "Betul. User boleh memakai connection, tapi tidak bisa membagikannya lagi." },
        { t: "Tambahkan Dimas lewat Manage users di connection itu, dengan peran User with resharing.", kenapa: "Hampir tepat, tapi peran ini justru memberi izin membagikan. Permintaannya melarang itu." },
      ] },
      latihan: ["fabric-06-04"],
    },
    {
      title: "Berkas kurir masuk sendiri tiap malam, tanpa diunggah",
      topik: "Copy data activity dan Copy data assistant",
      cakup: ["2.8"],
      isi: [
        `<p>Tiga hari berturut-turut kamu mengunduh berkas kurir, mengunggahnya ke lakehouse, lalu memilih Load to Tables. Hari keempat kamu lupa, dan Dimas yang menemukan tabelnya kosong. Pekerjaan yang sama persis setiap hari sebaiknya tidak bergantung pada ingatan orang.</p>
<p>Berkasnya ditaruh kurir di penyimpanan Azure mereka setiap pukul 23.00. Isinya tiga baris yang sudah kamu kenal:</p>
<pre class="file"><code>shipment_id,order_id,courier,status,event_time
S-9001,1001,KurirSatu,DELIVERED,2026-11-04 14:02:11
S-9002,1002,KurirDua,IN_TRANSIT,2026-11-04 14:05:40
S-9003,1004,KurirSatu,DELIVERED,2026-11-04 15:20:05</code></pre>
<p>Kotak yang mengambil isi berkas itu dan menulisnya ke tabel disebut <dfn>Copy data activity</dfn>. Di layar dan di soal kamu akan bertemu tiga sebutan untuk benda yang sama: Copy data, Copy activity, dan Copy data activity.</p>
<h3>Dua cara membuatnya</h3>
<p><b>Dituntun langkah demi langkah.</b> Di tab Activities, buka menu <b>Copy data</b> dan pilih <b>Use copy assistant</b>. Panduan yang muncul bernama <dfn>Copy data assistant</dfn>. Ia bertanya satu per satu:</p>
<ol>
<li>Dari jenis sumber apa? Pakai connection yang sudah ada, atau buat baru?</li>
<li>Berkas, folder, atau tabel yang mana?</li>
<li>Mau ditaruh di mana?</li>
<li>Kolom mana masuk ke kolom mana?</li>
<li>Sudah benar semua? Klik <b>OK</b>, dan kotaknya muncul di kanvas.</li>
</ol>
<p><b>Langsung di kanvas.</b> Pilih <b>Copy data</b>, lalu <b>Add to canvas</b>. Kotak kosong muncul, dan kamu mengisi setelannya sendiri. Hasil kedua cara ini sama. Kotak yang dibuat lewat panduan pun bisa diubah lagi dari panel bawah.</p>
<h3>Lima tab, lima pertanyaan</h3>
<div class="tw"><table class="t"><thead><tr><th>Tab</th><th>Pertanyaan yang dijawab</th><th>Isian untuk berkas kurir</th></tr></thead><tbody>
<tr><td>General</td><td>Apa namanya, dan dicoba lagi atau tidak kalau gagal?</td><td>Salin shipments, dicoba ulang satu kali.</td></tr>
<tr><td>Source</td><td>Data diambil dari mana, dan bagian yang mana?</td><td>Connection ke penyimpanan kurir, berkas <code>shipments_20261104.csv</code>.</td></tr>
<tr><td>Destination</td><td>Ditaruh di mana, dan isi lamanya diapakan?</td><td>Lakehouse <code>lh_bronze</code>, tabel <code>shipments</code>, baris baru ditambahkan.</td></tr>
<tr><td>Mapping</td><td>Kolom sumber mana masuk ke kolom tujuan mana, dan tipenya apa?</td><td>Kolom <code>event_time</code> disimpan sebagai tanggal dan jam.</td></tr>
<tr><td>Settings</td><td>Seberapa cepat, dan apa yang terjadi pada baris yang rusak?</td><td>Dibiarkan bawaannya dulu.</td></tr>
</tbody></table></div>
<p>Jalankan, lalu buka rinciannya di tab Output. Di sana tertulis tiga baris dibaca dan tiga baris ditulis. Biasakan membandingkan dua angka ini. Kalau berbeda, ada yang tertinggal di jalan.</p>
<h3>Kapan dipakai, kapan tidak</h3>
<div class="tw"><table class="t"><thead><tr><th>Kalau kebutuhannya begini</th><th>Pilih</th></tr></thead><tbody>
<tr><td>Menyalin adalah satu dari beberapa langkah, atau kamu butuh kendali rinci atas cara menyalinnya.</td><td>Copy data activity di dalam pipeline.</td></tr>
<tr><td>Hanya menyalin, tidak ada langkah lain.</td><td>Copy job. Halaman resmi Copy data sendiri menyarankannya.</td></tr>
<tr><td>Isinya harus dirapikan, digabung, atau dihitung.</td><td>Dataflow Gen2 atau notebook. Copy data hanya sanggup perubahan ringan: mengganti tipe, mencocokkan nama kolom, menyatukan atau memecah berkas.</td></tr>
</tbody></table></div>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “copy the data as is, as one step of a pipeline” mengarah ke Copy data activity. Kata kerja seperti “clean”, “join”, atau “aggregate” menandakan pekerjaan itu bukan bagiannya.</p></aside>`,
      ],
      cek: { q: "Di berkas kurir kolomnya bernama courier. Di tabel tujuan yang baru, kamu mau namanya courier_name. Tab mana yang kamu buka?", opsi: [
        { t: "Source, karena nama kolomnya berasal dari berkas sumber.", kenapa: "Source menentukan berkas mana yang dibaca. Nama kolom di dalam berkas milik kurir tidak kamu ubah dari sini." },
        { t: "Destination, karena nama barunya berlaku di tabel tujuan.", kenapa: "Destination menentukan tabel mana yang dituju dan nasib isi lamanya. Pasangan antarkolom diatur di tempat lain." },
        { t: "Mapping, karena di situ setiap kolom dipasangkan.", benar: true, kenapa: "Betul. Mapping memasangkan kolom sumber dengan kolom tujuan, termasuk nama dan tipenya." },
      ] },
      latihan: ["fabric-06-05"],
    },
    {
      title: "Database gudang ada di kantor, dan Fabric tidak bisa melihatnya",
      topik: "On-premises data gateway dan virtual network data gateway",
      cakup: ["2.8"],
      isi: [
        `<p>Stok barang tersimpan di SQL Server, di sebuah komputer di kantor gudang. Kamu mengisi alamatnya di connection baru, menekan <b>Test connection</b>, dan gagal. Kata sandinya benar. Masalahnya, Fabric ada di cloud, sedangkan komputer itu hanya bisa dijangkau dari dalam jaringan kantor.</p>
<p>Membuka jaringan kantor supaya bisa dimasuki dari internet jelas berbahaya. Jadi arahnya dibalik. Sebuah program kecil dipasang di dalam kantor. Program itulah yang menghubungi keluar, menanyakan apakah ada permintaan, membaca database gudang, lalu mengirim hasilnya:</p>
<ol class="alur"><li>SQL Server gudang</li><li>Program penghubung di kantor</li><li>Fabric</li></ol>
<p>Program itu bernama <dfn>on-premises data gateway</dfn>. On-premises artinya berada di tempat sendiri, bukan di cloud. Karena hubungannya selalu keluar, tidak ada pintu masuk yang perlu dibuka.</p>
<h3>Kalau databasenya di Azure, tapi tertutup</h3>
<p>Sebulan kemudian Sinta menutup database toko dari internet. Database itu tetap di Azure, tapi hanya bisa dijangkau dari jaringan pribadi TokoKita di Azure, namanya virtual network. Memasang komputer sendiri terasa berlebihan. Untuk keadaan ini ada <dfn>virtual network data gateway</dfn>. Tugasnya sama, tapi Microsoft yang menjalankannya di dalam jaringan itu, jadi tidak ada yang kamu pasang.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>On-premises data gateway</th><th>Virtual network data gateway</th></tr></thead><tbody>
<tr><td>Bentuknya</td><td>Aplikasi yang dipasang di komputer Windows di dalam jaringan kantor.</td><td>Layanan yang dijalankan Microsoft di virtual network kamu.</td></tr>
<tr><td>Yang merawat</td><td>Kamu. Komputernya harus selalu menyala, jadi jangan pakai laptop. Aplikasinya juga perlu diperbarui.</td><td>Microsoft.</td></tr>
<tr><td>Paling pas untuk</td><td>Sumber di kantor atau di pusat data sendiri.</td><td>Sumber yang tertutup di dalam jaringan Azure.</td></tr>
<tr><td>Supaya tidak berhenti kalau satu mati</td><td>Pasang di beberapa komputer, lalu satukan menjadi satu cluster gateway.</td><td>Tambah jumlah gateway member, yaitu salinan yang berjalan.</td></tr>
<tr><td>Biaya di Fabric</td><td>Komputernya kamu sediakan sendiri.</td><td>Memakai 4 CU untuk tiap member selama menyala. Bisa di semua F SKU, dan F8 ke atas disarankan.</td></tr>
</tbody></table></div>
<p>Keduanya bisa dipakai oleh pipeline, Copy job, dan Dataflow Gen2. Batas antara dua kolom itu juga tidak mutlak. Virtual network data gateway bisa membaca sumber di kantor kalau jaringan kantor sudah tersambung ke virtual network. Jadi baca keadaan jaringannya, bukan hanya letak databasenya.</p>
<h3>Rincian yang sering jadi masalah</h3>
<ul>
<li>On-premises data gateway punya dua mode. <b>Standard</b> dipakai banyak orang dan banyak sumber. <b>Personal mode</b> hanya untuk satu orang dan hanya untuk Power BI, jadi tidak bisa dipakai pipeline.</li>
<li>Microsoft merilis versi baru tiap bulan, dan hanya enam rilis terakhir yang didukung. Pipeline butuh versi 3000.214.2 atau lebih baru.</li>
<li>Firewall kantor harus mengizinkan hubungan keluar ke <code>*.frontend.clouddatahub.net</code>.</li>
<li>Setelah virtual network data gateway dibuat, virtual network tempatnya berada tidak bisa dipindah ke region atau langganan Azure lain. Jadi pastikan letaknya sejak awal.</li>
</ul>
<h3>Satu Copy data activity, satu on-premises data gateway</h3>
<p>Bu Ratna minta stok gudang disalin langsung ke server lama di kantor pusat. Gudang dan kantor pusat punya gateway masing-masing. Ini tidak bisa dikerjakan satu Copy data activity, karena ia hanya boleh memakai satu on-premises data gateway. Jalan keluarnya, singgah dulu di cloud dengan dua activity:</p>
<ol class="alur"><li>SQL Server gudang</li><li>Lakehouse, lewat gateway gudang</li><li>Server pusat, lewat gateway pusat</li></ol>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “on-premises SQL Server” dan “no inbound ports” mengarah ke on-premises data gateway. Kalau soalnya berkata database Azure hanya bisa dijangkau dari virtual network dan tim tidak mau mengurus server, pilih virtual network data gateway.</p></aside>`,
      ],
      cek: { q: "Database toko ada di Azure dan hanya bisa dijangkau dari virtual network TokoKita. Tim tidak punya orang untuk merawat server tambahan. Apa yang dipakai supaya Copy job bisa membacanya?", opsi: [
        { t: "On-premises data gateway yang dipasang di laptop kamu, karena laptopnya memang sudah ada.", kenapa: "Gateway ini harus dirawat sendiri, dan komputernya harus selalu menyala. Laptop yang ditutup membuat penyalinan malam gagal." },
        { t: "Virtual network data gateway, yang dijalankan Microsoft di dalam jaringan itu.", benar: true, kenapa: "Betul. Sumbernya tertutup di jaringan Azure, dan tidak ada komputer yang perlu kamu urus." },
        { t: "Tidak perlu gateway apa pun, karena database dan Fabric sama-sama berada di Azure.", kenapa: "Sama-sama di Azure tidak berarti saling terjangkau. Database ini hanya menerima hubungan dari dalam virtual network." },
      ] },
      latihan: ["fabric-06-06"],
    },
    {
      title: "Gudang menamai kolomnya kd_brg, dan jumlahnya disimpan sebagai teks",
      topik: "Tab Source (Table, Query, Stored procedure) dan tab Mapping",
      cakup: ["2.8"],
      isi: [
        `<p>Gateway gudang sudah tersambung. Kamu membuka tabel stoknya, dan isinya khas sistem lama:</p>
<div class="tw"><table class="t"><thead><tr><th>kd_brg</th><th>jml (teks)</th><th>tgl_upd</th><th>aktif</th></tr></thead><tbody>
<tr><td>K01</td><td>40</td><td>2026-11-04 08:15</td><td>1</td></tr>
<tr><td>K02</td><td>120</td><td>2026-11-04 08:15</td><td>1</td></tr>
<tr><td>K03</td><td>0</td><td>2026-10-20 10:00</td><td>0</td></tr>
</tbody></table></div>
<p>Dimas hanya butuh barang yang masih aktif. Ia mau nama kolom yang sama dengan tabel lain, dan jumlahnya harus berupa angka supaya bisa dijumlahkan. Ada dua pekerjaan di sini: mengambil bagian yang tepat, lalu memasangkan kolomnya.</p>
<h3>Mengambil bagian yang tepat, di tab Source</h3>
<p>Untuk sumber berupa database, tab Source memberi tiga cara:</p>
<div class="tw"><table class="t"><thead><tr><th>Pilihan</th><th>Yang diambil</th><th>Kapan dipakai</th></tr></thead><tbody>
<tr><td><b>Table</b></td><td>Semua baris dan semua kolom dari satu tabel.</td><td>Tabelnya kecil, atau semuanya memang dibutuhkan.</td></tr>
<tr><td><b>Query</b></td><td>Hasil <code>SELECT</code> yang kamu tulis.</td><td>Hanya butuh sebagian baris atau kolom, atau gabungan beberapa tabel.</td></tr>
<tr><td><b>Stored procedure</b></td><td>Hasil prosedur yang sudah disimpan di database. Perintah terakhir di dalamnya harus <code>SELECT</code>.</td><td>Aturan pengambilannya sudah ditulis dan dirawat pemilik database.</td></tr>
</tbody></table></div>
<p>Di sini Query yang cocok:</p>
<pre class="sql"><code>SELECT kd_brg, jml, tgl_upd
FROM dbo.stok
WHERE aktif = 1;</code></pre>
<p>Baris pertama memilih tiga kolom saja. Baris ketiga membuang barang yang tidak aktif. Hasilnya dua baris, K01 dan K02. Penyaringannya terjadi di database gudang, jadi K03 tidak pernah ikut lewat jaringan. Klik <b>Preview data</b> untuk melihat contoh hasilnya sebelum pipeline dijalankan.</p>
<p>Di bagian <b>Advanced</b> ada pengaturan untuk tabel besar. Untuk Azure SQL Database, kueri dihentikan kalau lebih dari 120 menit. Angkanya bisa kamu ubah. Ada juga <b>Partition option</b>, yang memecah pembacaan menjadi beberapa bagian supaya bisa dibaca bersamaan. <b>Physical partitions of table</b> mengikuti pembagian yang sudah ada di database. <b>Dynamic range</b> membaginya menurut rentang nilai satu kolom, misalnya <code>order_id</code> 1 sampai 1 juta, lalu 1 juta berikutnya.</p>
<h3>Memasangkan kolom, di tab Mapping</h3>
<p>Klik <b>Import schemas</b>. Fabric membaca daftar kolom di kedua sisi dan mencoba memasangkannya. Untuk nama yang berbeda jauh, kamu yang memilih pasangannya:</p>
<div class="tw"><table class="t"><thead><tr><th>Kolom sumber</th><th>Tipe sumber</th><th>Kolom tujuan</th><th>Tipe tujuan</th></tr></thead><tbody>
<tr><td>kd_brg</td><td>teks</td><td>product_id</td><td>teks</td></tr>
<tr><td>jml</td><td>teks</td><td>qty</td><td>bilangan bulat</td></tr>
<tr><td>tgl_upd</td><td>tanggal dan jam</td><td>updated_at</td><td>tanggal dan jam</td></tr>
</tbody></table></div>
<p>Teks “40” berubah menjadi angka 40 saat disalin. Jadi perubahan seringan ini tidak perlu notebook. Aturan mainnya:</p>
<ul>
<li>Kalau tabel tujuannya baru, nama kolom tujuan bebas kamu tentukan.</li>
<li>Kalau tabelnya sudah ada, nama kolom tujuan tidak bisa diganti dari sini. Yang bisa kamu atur hanya pasangannya.</li>
<li><b>+ New mapping</b> menambah satu pasangan, <b>Clear</b> mengosongkan semuanya, dan <b>Reset</b> mengembalikan kolom sumbernya.</li>
<li>Tidak semua tipe bisa saling diubah. Tanggal, misalnya, hanya bisa menjadi tanggal lagi atau teks.</li>
<li>Perubahan tipe otomatis hanya berlaku untuk data berbentuk tabel, bukan untuk data bertingkat seperti JSON di dalam JSON.</li>
</ul>
<p>Lalu bagaimana kalau petugas gudang menulis “dua puluh” di kolom <code>jml</code>? Teks itu tidak bisa menjadi angka, dan bawaannya penyalinan gagal. Cara melewatkan baris seperti ini ada di bagian tentang tab Settings.</p>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “copy only the active rows” dan “minimize the data that is transferred” mengarah ke Query di tab Source. Menyalin seluruh tabel lalu menyaringnya di tujuan juga berhasil, tapi semua baris telanjur lewat jaringan.</p></aside>`,
      ],
      cek: { q: "Tabel tujuan stock sudah ada dan punya kolom qty. Lewat tab Mapping, kamu ingin kolom itu berganti nama menjadi jumlah. Apa yang terjadi?", opsi: [
        { t: "Tidak bisa, karena nama kolom di tabel yang sudah ada tidak diubah dari Mapping.", benar: true, kenapa: "Betul. Di tabel yang sudah ada, kamu hanya memilih kolom sumber mana yang masuk ke kolom qty." },
        { t: "Bisa, karena Mapping memang tempat mengganti nama kolom sumber dan tujuan.", kenapa: "Setengah benar. Nama kolom tujuan hanya bebas ditentukan kalau tabelnya baru dibuat oleh penyalinan ini." },
        { t: "Bisa, asalkan Import schemas diklik sekali lagi sesudah namanya diganti.", kenapa: "Import schemas hanya membaca ulang daftar kolom di kedua sisi. Ia tidak mengubah tabel tujuan." },
      ] },
      latihan: ["fabric-06-08"],
    },
    {
      title: "Ada seribu berkas di folder, yang dibutuhkan cuma yang tadi malam",
      topik: "Sumber berkas: wildcard, Filter by last modified, partition discovery, Additional columns",
      cakup: ["2.8"],
      isi: [
        `<p>Kurir tidak pernah menghapus berkas lamanya. Setelah tiga tahun isinya lebih dari seribu, dan menyalin semuanya tiap malam jelas buang waktu. Ini potongan foldernya. Jamnya sudah dalam UTC:</p>
<div class="tw"><table class="t"><thead><tr><th>Berkas di folder kurir</th><th>Terakhir diubah (UTC)</th></tr></thead><tbody>
<tr><td>shipments_20261102.csv</td><td>2026-11-02 16:00</td></tr>
<tr><td>shipments_20261103.csv</td><td>2026-11-03 16:00</td></tr>
<tr><td>shipments_20261104.csv</td><td>2026-11-04 16:00</td></tr>
<tr><td>catatan.txt</td><td>2026-11-04 02:00</td></tr>
</tbody></table></div>
<p>Kamu tidak perlu menunjuk berkasnya satu per satu. Ada tiga cara menyebut banyak berkas sekaligus:</p>
<ul>
<li><b>File path</b> menunjuk satu berkas atau satu folder.</li>
<li><b>Wildcard file path</b> menunjuk berkas lewat pola nama. Tanda <code>*</code> menggantikan nol karakter atau lebih. Tanda <code>?</code> menggantikan nol atau satu karakter. Kalau nama berkasnya memang memuat tanda itu, tulis <code>^</code> di depannya.</li>
<li><b>List of files</b> membaca sebuah berkas teks yang berisi daftar path, satu path per baris. Cocok kalau pilihannya tidak mengikuti pola.</li>
</ul>
<p>Sekarang coba tebak, berapa berkas yang terambil oleh masing-masing setelan ini?</p>
<ol>
<li>Pola <code>shipments_*.csv</code>.</li>
<li>Pola <code>*</code> ditambah filter waktu ubah, dari 2026-11-04 00:00 sampai 2026-11-05 00:00.</li>
<li>Pola <code>shipments_*.csv</code> ditambah filter waktu yang sama.</li>
</ol>
<details><summary>Lihat jawabannya</summary><p>Yang pertama tiga berkas. Yang kedua dua berkas, karena <code>catatan.txt</code> juga diubah tanggal 4. Yang ketiga satu berkas, persis yang dicari. Pola nama dan filter waktu saling melengkapi.</p></details>
<p>Filter waktu itu bernama <b>Filter by last modified</b>. Berkas terambil kalau waktu ubahnya sama dengan atau sesudah <b>Start time</b>, dan sebelum <b>End time</b>. Jamnya memakai UTC. Kurir menaruh berkas pukul 23.00 WIB, dan di sini tertulis 16.00. Kalau kamu mengisi 23.00 begitu saja, berkasnya terlewat.</p>
<h3>Tanggalnya ada di nama folder, bukan di dalam berkas</h3>
<p>Di <a href="#fabric-03">Bab 4</a> kamu melihat Spark menyimpan data berpartisi di folder seperti ini:</p>
<pre class="file"><code>Files/orders/order_date=2026-11-03/part-0001.parquet
Files/orders/order_date=2026-11-04/part-0001.parquet</code></pre>
<p>Kolom <code>order_date</code> tidak ada di dalam berkasnya. Nilainya hanya tertulis di nama folder. Kalau berkas itu disalin begitu saja, tanggalnya hilang. Centang <b>Enable partition discovery</b>, dan Fabric mengubah nama folder tadi menjadi kolom. Bawaannya mati. Isi juga <b>Partition root path</b>, yaitu folder tempat pembagian itu dimulai, di sini <code>Files/orders</code>.</p>
<h3>Setelan lain untuk sumber berkas</h3>
<div class="tw"><table class="t"><thead><tr><th>Setelan</th><th>Gunanya</th></tr></thead><tbody>
<tr><td>Recursively</td><td>Ikut membaca berkas di semua subfolder.</td></tr>
<tr><td>Additional columns</td><td>Menambah kolom yang tidak ada di sumber. Isinya bisa path berkas asal, atau satu nilai tetap yang kamu ketik. Berguna saat Dimas bertanya “baris aneh ini datang dari berkas mana?”</td></tr>
<tr><td>Max concurrent connections</td><td>Membatasi jumlah hubungan bersamaan, supaya penyimpanan milik orang lain tidak kewalahan.</td></tr>
<tr><td>File format</td><td>Avro, Binary, Delimited text (termasuk CSV), Excel, JSON, ORC, Parquet, atau XML. Dengan Binary, berkas dipindahkan apa adanya tanpa dibaca isinya, jadi tab Mapping tidak bisa dipakai.</td></tr>
</tbody></table></div>
<p>List of files punya pengecualian: Recursively dan Filter by last modified tidak berlaku untuknya.</p>
<h3>Kalau sumbernya tabel lakehouse</h3>
<p>Untuk tabel, ada dua pilihan yang menyambung ke time travel di <a href="#fabric-03">Bab 4</a>. Isi <b>Version</b> dengan nomor versi, atau <b>Timestamp</b> dengan waktu, dan yang disalin adalah isi tabel pada saat itu. Ini berguna kalau tabelnya telanjur salah tadi malam dan kamu butuh isi kemarin. Tabel lakehouse juga bisa dibaca dengan kueri T-SQL sendiri. Pilihan itu masih preview per Desember 2026.</p>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “only files that were modified in the last day” mengarah ke Filter by last modified. Kalimat “the year is only in the folder name” mengarah ke partition discovery. Kalau diminta mencatat asal tiap baris, jawabannya Additional columns.</p></aside>`,
      ],
      cek: { q: "Kamu menyalin folder Parquet yang tersusun seperti order_date=2026-11-04. Penyalinannya berhasil, jumlah barisnya cocok, tapi tabel tujuannya tidak punya kolom order_date. Apa yang lupa dinyalakan?", opsi: [
        { t: "Recursively, supaya berkas di dalam subfolder ikut terbaca.", kenapa: "Jumlah barisnya sudah cocok, berarti subfoldernya sudah terbaca. Yang hilang kolomnya, bukan barisnya." },
        { t: "Filter by last modified, supaya berkasnya dipilih menurut tanggal.", kenapa: "Filter ini memilih berkas menurut waktu ubahnya. Ia tidak pernah menambah kolom." },
        { t: "Enable partition discovery, supaya nama folder dibaca sebagai kolom.", benar: true, kenapa: "Betul. Nilai order_date hanya tertulis di nama folder, dan bawaannya Fabric tidak membacanya." },
      ] },
      latihan: ["fabric-06-10"],
    },
    {
      title: "Lima pesanan disalin dua kali. Jadi berapa baris?",
      topik: "Tab Destination ke tabel lakehouse: Append, Overwrite, Upsert",
      cakup: ["2.8","2.1"],
      isi: [
        `<p>Kamu menekan Run, layarnya diam, lalu kamu menekan Run sekali lagi. Ternyata dua-duanya jalan. Sumbernya sama persis: lima pesanan, dari 1001 sampai 1005. Sekarang berapa isi tabel <code>orders_raw</code>?</p>
<p>Jawabannya tergantung satu pilihan di tab Destination, yaitu <dfn>Table action</dfn>. Pilihan ini menentukan nasib isi lama tabel:</p>
<div class="tw"><table class="t"><thead><tr><th>Table action</th><th>Isi setelah dua kali jalan</th><th>Yang terjadi</th></tr></thead><tbody>
<tr><td>Append</td><td>10 baris</td><td>Baris yang datang ditambahkan di bawah yang lama, tanpa melihat apakah isinya sudah ada.</td></tr>
<tr><td>Overwrite</td><td>5 baris</td><td>Isi lama dibuang, lalu diganti seluruhnya dengan yang datang.</td></tr>
<tr><td>Upsert</td><td>5 baris</td><td>Setiap baris dicocokkan dulu. Yang sudah ada diperbarui, yang belum ada ditambahkan.</td></tr>
</tbody></table></div>
<p>Kata append, overwrite, dan upsert sudah kamu kenal dari <a href="#fabric-03">Bab 4</a>. Di sini kamu memilihnya dari menu, bukan menulis kode.</p>
<h3>Malam berikutnya cuma dua baris yang datang</h3>
<p>Anggap tabelnya sudah dirapikan lagi menjadi lima baris, dengan total Rp585.000. Malam ini sumbernya hanya mengirim yang baru dan yang berubah. Pesanan 1005 (Rp85.000) berubah dari pending menjadi paid, dan pesanan 1006 (Rp145.000) baru dibuat. Total yang benar adalah Rp730.000. Hitung dulu hasil tiap pilihan, baru buka jawabannya.</p>
<details><summary>Lihat hitungannya</summary>
<div class="tw"><table class="t"><thead><tr><th>Table action</th><th>Jumlah baris</th><th>Total</th><th>Benar?</th></tr></thead><tbody>
<tr><td>Append</td><td>7</td><td>Rp815.000</td><td>Salah. Pesanan 1005 tercatat dua kali, sebagai pending dan sebagai paid.</td></tr>
<tr><td>Overwrite</td><td>2</td><td>Rp230.000</td><td>Salah. Empat pesanan lain ikut terbuang.</td></tr>
<tr><td>Upsert</td><td>6</td><td>Rp730.000</td><td>Benar.</td></tr>
</tbody></table></div></details>
<p>Upsert harus tahu kolom apa yang dipakai untuk mencocokkan. Kamu mengisinya di <b>Key columns</b>, di sini <code>order_id</code>. Boleh lebih dari satu kolom, misalnya <code>order_id</code> dan <code>product_id</code> untuk tabel rincian pesanan.</p>
<h3>Jangan tertipu Overwrite</h3>
<p>Di <a href="#fabric-03">Bab 4</a>, mode overwrite di Spark menolak mengganti susunan kolom kalau tidak diminta khusus. Copy data activity lebih berani. Overwrite di sini mengganti datanya <b>sekaligus susunan kolomnya</b>. Kalau suatu malam sumbernya hanya mengirim empat dari lima kolom, tabel tujuanmu ikut menjadi empat kolom, dan laporan yang membaca kolom kelima langsung rusak. Untungnya versi lama tabel Delta masih bisa dibaca dengan time travel, jadi isinya bisa diambil lagi.</p>
<h3>Memilih tabelnya</h3>
<ul>
<li>Pilih tabel yang sudah ada, atau <b>New</b> untuk membuat yang baru. Tanpa pilihan lain, tabelnya masuk ke schema <code>dbo</code>.</li>
<li>Nama tabel minimal satu karakter, tidak memuat garis miring, tidak berakhir dengan titik, dan tidak diawali atau diakhiri spasi.</li>
</ul>
<h3>Kalau kebutuhannya begini, pilih itu</h3>
<div class="tw"><table class="t"><thead><tr><th>Data yang datang</th><th>Pilih</th></tr></thead><tbody>
<tr><td>Catatan yang memang terus bertambah, dan tidak pernah dikirim ulang. Contohnya berkas pengiriman harian.</td><td>Append.</td></tr>
<tr><td>Selalu lengkap dari awal sampai akhir setiap kali datang. Contohnya daftar produk.</td><td>Overwrite.</td></tr>
<tr><td>Hanya baris baru dan baris berubah, sementara tabel tujuan harus berisi satu baris per kunci. Contohnya pesanan atau pelanggan.</td><td>Upsert, dengan Key columns yang benar.</td></tr>
</tbody></table></div>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “update existing rows and insert new rows” mengarah ke Upsert. Setelah itu periksa apakah pilihannya juga menyebut Key columns. “Replace all the data, including the schema” mengarah ke Overwrite.</p></aside>`,
      ],
      cek: { q: "Setiap malam sumbernya hanya mengirim pelanggan yang baru atau datanya berubah. Tabel customers harus selalu berisi satu baris per pelanggan. Pilihan mana yang tepat?", opsi: [
        { t: "Overwrite, supaya data lama setiap pelanggan diganti dengan data barunya.", kenapa: "Overwrite mengganti seluruh tabel, bukan per pelanggan. Pelanggan yang tidak berubah malam itu ikut hilang." },
        { t: "Upsert, dengan customer_id sebagai Key columns.", benar: true, kenapa: "Betul. Pelanggan lama diperbarui, pelanggan baru ditambahkan, dan yang tidak dikirim dibiarkan." },
        { t: "Append, supaya tidak ada data pelanggan yang hilang.", kenapa: "Tidak ada yang hilang, tapi pelanggan yang berubah muncul dua kali. Syaratnya satu baris per pelanggan." },
      ] },
      latihan: ["fabric-06-13"],
    },
    {
      title: "Arsip kurir di Files: foldernya dipertahankan, diratakan, atau disatukan?",
      topik: "Copy behavior untuk Files, dan partisi di tabel tujuan",
      cakup: ["2.8"],
      isi: [
        `<p>“Simpan juga berkas aslinya,” kata Bayu. “Kalau nanti ada sengketa dengan kurir, kita butuh bukti yang belum disentuh.” Jadi kali ini tujuannya folder Files di <code>lh_bronze</code>, bukan tabel. Di penyimpanan kurir, berkasnya tersusun per bulan:</p>
<pre class="file"><code>kurir/2026/11/shipments_20261103.csv
kurir/2026/11/shipments_20261104.csv
kurir/2026/12/shipments_20261201.csv</code></pre>
<p>Saat menyalin tiga berkas ini, Fabric perlu tahu apakah susunan foldernya ikut dibawa. Itulah isi setelan <dfn>Copy behavior</dfn>, di bagian Advanced pada tab Destination:</p>
<div class="tw"><table class="t"><thead><tr><th>Copy behavior</th><th>Hasil di tujuan</th><th>Cocok untuk</th></tr></thead><tbody>
<tr><td>Preserve hierarchy</td><td>Tiga berkas, di folder yang susunannya sama dengan aslinya: <code>2026/11</code> dan <code>2026/12</code>.</td><td>Arsip yang harus sama dengan sumbernya.</td></tr>
<tr><td>Flatten hierarchy</td><td>Tiga berkas, semuanya langsung di satu folder. Namanya dibuat otomatis, bukan nama aslinya.</td><td>Proses berikutnya cuma membaca satu folder dan tidak peduli nama berkas.</td></tr>
<tr><td>Merge files</td><td>Satu berkas berisi gabungan ketiganya.</td><td>Banyak berkas kecil yang lebih enak dibaca sebagai satu berkas.</td></tr>
</tbody></table></div>
<p>Permintaan Bayu jelas masuk baris pertama. Dengan Flatten hierarchy, nama <code>shipments_20261104.csv</code> hilang, dan bersamanya hilang juga petunjuk tanggalnya.</p>
<p>Untuk tujuan Files ada dua setelan lain yang jarang disentuh. <b>Block size</b> mengatur besar potongan saat menulis, antara 4 dan 100 MB. <b>Metadata</b> menitipkan keterangan tambahan pada berkas yang ditulis.</p>
<h3>Kalau tujuannya tabel: membagi per tanggal</h3>
<p>Tabel <code>orders_raw</code> sekarang jutaan baris, dan hampir semua laporan hanya membaca satu tanggal. Di <a href="#fabric-03">Bab 4</a> kamu membaginya dengan <code>partitionBy</code>. Di sini cukup mencentang <b>Enable partition</b>, lalu memilih kolomnya:</p>
<pre class="file"><code>Table action     : Upsert
Key columns      : order_id
Enable partition : dicentang
Partition column : order_date</code></pre>
<p>Hasilnya satu folder untuk setiap nilai <code>order_date</code>. Aturannya:</p>
<ul>
<li>Kolom partisi boleh bertipe teks, bilangan bulat, boolean (benar atau salah), atau tanggal dan jam.</li>
<li>Kolom partisi <b>tidak boleh sama</b> dengan Key columns. Membagi tabel menurut <code>order_id</code> sambil memakai <code>order_id</code> sebagai kunci Upsert tidak diizinkan.</li>
<li>Kalau tabel tujuannya sudah berpartisi dan kamu memilih Append atau Upsert, kolom partisinya diambil sendiri dari tabel itu.</li>
</ul>
<p>Satu pilihan lagi di bagian Advanced berhubungan dengan kecepatan membaca. Fabric bisa menyusun isi berkasnya dengan cara khusus supaya laporan lebih cepat membacanya. Di layar namanya <b>Apply V-Order</b>. Pilihan ini <b>bawaannya sudah tercentang</b> untuk tujuan tabel lakehouse, jadi kamu tidak perlu melakukan apa-apa.</p>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “keep the same folder structure as the source” mengarah ke Preserve hierarchy. “Combine all the small files into one file” mengarah ke Merge files. Kalau soal menampilkan kunci Upsert yang sama dengan kolom partisi, di situlah kesalahannya.</p></aside>`,
      ],
      cek: { q: "Setiap jam aplikasi gudang menghasilkan 200 berkas CSV kecil. Proses berikutnya meminta satu berkas per jam di folder Files. Copy behavior mana yang dipilih?", opsi: [
        { t: "Merge files, supaya semua berkas digabung menjadi satu.", benar: true, kenapa: "Betul. Dua ratus berkas masuk, satu berkas keluar." },
        { t: "Flatten hierarchy, supaya semua berkas terkumpul di satu folder.", kenapa: "Berkasnya memang terkumpul di satu folder, tapi jumlahnya tetap 200. Yang diminta satu berkas." },
        { t: "Preserve hierarchy, supaya susunan berkasnya tidak berubah.", kenapa: "Pilihan ini membawa susunan asli apa adanya, jadi tetap ada 200 berkas di folder yang sama." },
      ] },
      latihan: ["fabric-06-15"],
    },
    {
      title: "Diulang karena gagal, omzetnya jadi dua kali lipat",
      topik: "Tujuan Warehouse dan Azure SQL: Write behavior, Table option, dan pre-copy script",
      cakup: ["2.8","2.1"],
      isi: [
        `<p>Pipeline semalam menyalin tiga pesanan tanggal 3 November ke <code>orders_harian</code> di <code>wh_gold</code>, lalu gagal di langkah sesudahnya. Pagi ini kamu menjalankannya ulang dari awal. Sekarang Dimas menelepon:</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dihitung untuk 3 November</th><th>Setelah run pertama</th><th>Setelah diulang</th></tr></thead><tbody>
<tr><td>Jumlah baris</td><td>3</td><td>6</td></tr>
<tr><td>Total</td><td>Rp385.000</td><td>Rp770.000</td></tr>
</tbody></table></div>
<p>Penyalinannya sendiri tidak salah. Ia disuruh menambahkan tiga baris, dan itu yang ia lakukan, dua kali. Supaya aman diulang, bersihkan dulu tempatnya sebelum menulis:</p>
<pre class="sql"><code>DELETE FROM dbo.orders_harian
WHERE order_date = '2026-11-03';</code></pre>
<p>Baris kedua penting. Tanpa <code>WHERE</code>, semua tanggal ikut terhapus. Skrip pendek yang dijalankan tepat sebelum data ditulis, di setiap run, disebut <dfn>pre-copy script</dfn>. Kotaknya ada di tab Destination, bagian <b>Advanced</b>. Sekarang hitung lagi:</p>
<div class="tw"><table class="t"><thead><tr><th>Run</th><th>Dihapus oleh skrip</th><th>Ditulis</th><th>Isi tabel untuk 3 November</th></tr></thead><tbody>
<tr><td>Pertama</td><td>0 baris</td><td>3 baris</td><td>3 baris, Rp385.000</td></tr>
<tr><td>Diulang</td><td>3 baris</td><td>3 baris</td><td>3 baris, Rp385.000</td></tr>
</tbody></table></div>
<p>Mau diulang lima kali pun hasilnya sama. Di pipeline sungguhan, tanggalnya diisi otomatis, bukan diketik ulang tiap malam.</p>
<h3>Kalau seluruh tabel memang selalu diganti</h3>
<p>Daftar produk datang lengkap setiap malam. Untuk tujuan lakehouse kamu tinggal memilih Overwrite. Untuk Warehouse dan Azure SQL Database pilihannya bernama <b>Write behavior</b>, dan tidak ada kata Overwrite di sana. Penggantinya skrip satu baris:</p>
<pre class="sql"><code>TRUNCATE TABLE dbo.products;</code></pre>
<p>Perintah ini mengosongkan tabel tanpa menghapus tabelnya. Setelah itu data lengkap ditulis seperti biasa.</p>
<h3>Setelan tujuan berupa database</h3>
<div class="tw"><table class="t"><thead><tr><th>Setelan</th><th>Warehouse</th><th>Azure SQL Database</th></tr></thead><tbody>
<tr><td>Write behavior</td><td>Insert (bawaan) menambahkan baris. Upsert memperbarui atau menambahkan. Nilai Key columns harus unik di data sumber.</td><td>Insert, Upsert, atau Stored procedure. Untuk Upsert, kalau Key columns dikosongkan, primary key tabel yang dipakai. Primary key adalah kolom yang nilainya berbeda di setiap baris.</td></tr>
<tr><td>Table option</td><td>Use existing memakai tabel yang ada. Auto create table membuatkannya, dan tipe kolomnya bisa diatur di Mapping.</td><td>None atau Auto create table. Auto create table tidak bisa digabung dengan penulisan lewat stored procedure.</td></tr>
<tr><td>Pre-copy script</td><td>Ada.</td><td>Ada.</td></tr>
<tr><td>Write batch timeout</td><td>Bawaannya 30 menit untuk satu kelompok baris.</td><td>Bawaannya 30 menit untuk satu kelompok baris.</td></tr>
</tbody></table></div>
<h3>Supaya aman diulang, pilih yang mana?</h3>
<div class="tw"><table class="t"><thead><tr><th>Keadaannya</th><th>Caranya</th></tr></thead><tbody>
<tr><td>Setiap run membawa isi tabel lengkap.</td><td>Pre-copy script berisi <code>TRUNCATE TABLE</code>, lalu Insert.</td></tr>
<tr><td>Setiap run membawa satu tanggal lengkap.</td><td>Pre-copy script yang menghapus tanggal itu saja, lalu Insert.</td></tr>
<tr><td>Setiap run membawa baris baru dan berubah, dan ada kunci yang unik.</td><td>Upsert. Skrip tidak diperlukan.</td></tr>
</tbody></table></div>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “rerunning the pipeline must not create duplicate rows” mengarah ke pre-copy script atau Upsert. Pilihan yang menambah satu activity khusus untuk menghapus data biasanya benar juga, tapi kalah kalau soalnya meminta langkah sesedikit mungkin.</p></aside>`,
      ],
      cek: { q: "Pipeline mengisi tabel penjualan di Warehouse, satu tanggal per run. Kadang tanggal kemarin harus dijalankan ulang. Pre-copy script mana yang tepat untuk run tanggal 2026-11-04?", opsi: [
        { t: `<code>TRUNCATE TABLE dbo.sales;</code>`, kenapa: "Tabelnya dikosongkan seluruhnya, padahal run ini hanya membawa satu tanggal. Semua tanggal lain hilang." },
        { t: `<code>DROP TABLE dbo.sales;</code>`, kenapa: "Tabelnya sendiri yang dibuang. Riwayat hilang, dan laporan yang membacanya ikut gagal." },
        { t: `<code>DELETE FROM dbo.sales WHERE order_date = '2026-11-04';</code>`, benar: true, kenapa: "Betul. Hanya tanggal yang akan ditulis ulang yang dibersihkan, jadi hasilnya sama walaupun dijalankan berkali-kali." },
      ] },
      latihan: ["fabric-06-16"],
    },
    {
      title: "Statusnya berhasil, tapi dua baris hilang",
      topik: "Tab Settings: fault tolerance, logging, verifikasi, dan kecepatan",
      cakup: ["2.8"],
      isi: [
        `<p>“Paket untuk pesanan 1005 dan 1006 ke mana?” tanya Dimas. Kamu membuka tab Output. Penyalinan semalam berhasil, tidak ada galat sama sekali. Lalu kamu membuka berkas kurirnya:</p>
<div class="tw"><table class="t"><thead><tr><th>shipment_id</th><th>order_id</th><th>event_time</th></tr></thead><tbody>
<tr><td>S-9001</td><td>1001</td><td>2026-11-04 14:02:11</td></tr>
<tr><td>S-9002</td><td>1002</td><td>2026-11-04 14:05:40</td></tr>
<tr><td>S-9003</td><td>1004</td><td>2026-11-04 15:20:05</td></tr>
<tr><td>S-9004</td><td>1005</td><td>kemarin sore</td></tr>
<tr><td>S-9005</td><td>1006</td><td>belum tahu</td></tr>
</tbody></table></div>
<p>Kolom <code>event_time</code> di tabel tujuan bertipe tanggal dan jam. Teks “kemarin sore” tidak bisa diubah ke tipe itu. Bawaannya, satu baris seperti ini sudah cukup untuk menggagalkan seluruh penyalinan. Tapi bulan lalu seseorang menyalakan setelan yang menyuruh Fabric melewati baris bermasalah. Jadi 5 baris dibaca, 3 tersalin, 2 dilewati, dan statusnya tetap Succeeded.</p>
<p>Kemampuan untuk terus berjalan walaupun ada bagian yang rusak disebut <dfn>fault tolerance</dfn>. Letaknya di tab <b>Settings</b>, dan yang bisa dilewati ada empat:</p>
<ul>
<li>Baris yang isinya tidak cocok dengan tipe kolom tujuan.</li>
<li>Berkas yang hilang di tengah penyalinan, misalnya dihapus orang lain.</li>
<li>Berkas yang tidak boleh dibuka oleh akun di connection.</li>
<li>Berkas yang namanya tidak sah di tempat tujuan.</li>
</ul>
<h3>Pasangannya: catatan tentang apa yang dilewati</h3>
<p>Melewati baris bukan masalah. Masalahnya kalau tidak ada yang tahu. <b>Enable logging</b> menulis catatan berkas yang disalin serta berkas dan baris yang dilewati. Kalau dari awal ini menyala, kamu tinggal membuka catatannya dan menemukan S-9004 dan S-9005. Jadi biasakan: fault tolerance menyala, logging ikut menyala.</p>
<h3>Memeriksa ulang hasilnya</h3>
<p><b>Data consistency verification</b> membandingkan sumber dan tujuan setelah penyalinan selesai. Yang diperiksa tergantung jenis datanya:</p>
<ul>
<li>Untuk berkas yang disalin apa adanya (format Binary), Fabric membandingkan ukuran, waktu ubah terakhir, dan checksum. Checksum adalah angka ringkasan dari isi berkas. Isinya berubah sedikit saja, angkanya ikut berubah.</li>
<li>Untuk data tabel, Fabric mencocokkan jumlah baris: yang dibaca harus sama dengan yang tersalin ditambah yang dilewati.</li>
</ul>
<p>Coba terapkan ke kejadian tadi. Apakah penyalinan semalam lolos pemeriksaan ini?</p>
<details><summary>Lihat jawabannya</summary><p>Lolos. Yang dibaca 5, dan 3 + 2 juga 5. Pemeriksaan ini memastikan tidak ada baris yang hilang tanpa penjelasan. Ia tidak menjamin semua baris sampai di tujuan.</p></details>
<h3>Setelan lain di tab yang sama</h3>
<div class="tw"><table class="t"><thead><tr><th>Setelan</th><th>Gunanya</th><th>Yang perlu diingat</th></tr></thead><tbody>
<tr><td>Besar tenaga penyalin (di layar: <b>Intelligent throughput optimization</b>)</td><td>Menentukan seberapa banyak tenaga komputer yang dipakai. Pilihannya Auto, Standard, Balanced, Maximum, atau angka sendiri dari 4 sampai 256.</td><td>Dengan Auto, Fabric menyesuaikan sendiri menurut sumber, tujuan, dan pola datanya. Angka lebih besar berarti tenaganya lebih banyak.</td></tr>
<tr><td>Jumlah jalur bersamaan (di layar: <b>Degree of copy parallelism</b>)</td><td>Menentukan berapa jalur yang membaca dan menulis sekaligus.</td><td>Terlalu banyak jalur bisa membebani database sumber.</td></tr>
<tr><td>Adaptive performance tuning</td><td>Mengizinkan Fabric menyetel sendiri supaya lebih cepat.</td><td>Masih preview per Desember 2026.</td></tr>
<tr><td>Data consistency verification</td><td>Memeriksa hasil seperti dijelaskan di atas.</td><td>Penyalinannya jadi lebih lambat.</td></tr>
<tr><td>Preserve</td><td>Ikut membawa keterangan berkas dan daftar siapa saja yang boleh membukanya.</td><td>Berguna saat memindahkan berkas.</td></tr>
<tr><td>Enable staging</td><td>Menyinggahkan data dulu sebelum masuk ke tujuan.</td><td>Dibahas di bagian berikutnya.</td></tr>
</tbody></table></div>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “the copy must continue when some rows are incompatible” mengarah ke fault tolerance. Kalau ditambah “the skipped rows must be recorded”, tambahkan Enable logging. Kalau yang diminta “verify that no data is lost”, itu Data consistency verification.</p></aside>`,
      ],
      cek: { q: "Fault tolerance dan Data consistency verification sama-sama menyala. Dari 1.000 baris yang dibaca, 990 masuk ke tabel dan 10 dilewati karena tipenya tidak cocok. Bagaimana hasil pemeriksaannya?", opsi: [
        { t: "Gagal, karena ada 10 baris yang tidak sampai ke tabel tujuan.", kenapa: "Pemeriksaan ini tidak menuntut semua baris sampai. Baris yang dilewati ikut dihitung." },
        { t: "Lolos, karena 990 ditambah 10 sama dengan jumlah yang dibaca.", benar: true, kenapa: "Betul. Semua baris jelas nasibnya: tersalin atau dilewati. Untuk tahu baris mana yang dilewati, kamu butuh logging." },
        { t: "Lolos, karena jumlah baris tidak diperiksa untuk data tabel.", kenapa: "Justru untuk data tabel, jumlah barislah yang diperiksa. Checksum dipakai untuk berkas Binary." },
      ] },
      latihan: ["fabric-06-17"],
    },
    {
      title: "Kenapa data gudang harus singgah dulu sebelum masuk Warehouse?",
      topik: "Enable staging di Copy data activity: Workspace dan External",
      cakup: ["2.8"],
      isi: [
        `<p>Kamu menyalin tabel stok dari SQL Server gudang langsung ke <code>wh_gold</code>. Fabric menolak dan meminta satu setelan dinyalakan dulu. Padahal kemarin berkas CSV dari penyimpanan Azure masuk ke warehouse yang sama tanpa masalah. Apa bedanya?</p>
<p>Bedanya ada di cara Warehouse menerima data dari Copy data activity. Di balik layar ia menjalankan perintah COPY, yang sudah kamu kenal dari <a href="#fabric-04">Bab 5</a> sebagai <code>COPY INTO</code>. Perintah itu membaca <b>berkas</b> dari penyimpanan Azure. CSV kemarin memang berkas di penyimpanan Azure. SQL Server gudang bukan berkas, dan letaknya bukan di Azure.</p>
<p>Jadi datanya ditulis dulu sebagai berkas di tempat singgah, dimuat ke warehouse, lalu berkas singgahnya dibersihkan:</p>
<ol class="alur"><li>SQL Server gudang</li><li>Berkas sementara di Azure</li><li>wh_gold</li></ol>
<p>Tempat singgah ini disebut <dfn>staging</dfn>. Kamu menyalakannya dengan mencentang <b>Enable staging</b> di tab Settings.</p>
<h3>Perlu singgah atau bisa langsung?</h3>
<p>Untuk tujuan Warehouse, penyalinan langsung hanya bisa kalau semua syaratnya terpenuhi. Coba tebak dulu kolom kanan tabel ini:</p>
<div class="tw"><table class="t"><thead><tr><th>Sumbernya</th><th>Langsung atau singgah?</th></tr></thead><tbody>
<tr><td>CSV di Azure Blob Storage atau Azure Data Lake Storage Gen2 (ADLS Gen2), seluruh isi folder</td><td>Langsung.</td></tr>
<tr><td>Parquet di dua tempat yang sama</td><td>Langsung.</td></tr>
<tr><td>JSON di ADLS Gen2</td><td>Singgah, karena formatnya bukan CSV atau Parquet.</td></tr>
<tr><td>CSV di ADLS Gen2, dengan Filter by last modified, partition discovery, atau Additional columns</td><td>Singgah, karena setelan itu tidak dikenal perintah COPY.</td></tr>
<tr><td>SQL Server di kantor</td><td>Singgah, karena sumbernya database.</td></tr>
</tbody></table></div>
<h3>Singgah di mana?</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Workspace</th><th>External</th></tr></thead><tbody>
<tr><td>Tempatnya</td><td>Penyimpanan bawaan yang disediakan Fabric.</td><td>Azure Blob Storage atau ADLS Gen2 milikmu sendiri.</td></tr>
<tr><td>Yang harus disiapkan</td><td>Tidak ada. Tapi orang yang terakhir mengubah pipeline harus punya peran Contributor atau lebih tinggi di workspace.</td><td>Sebuah connection ke penyimpanan itu, diisi di <b>Staging account connection</b>.</td></tr>
<tr><td>Batas waktu</td><td>Berhenti setelah 60 menit.</td><td>Tidak kena batas 60 menit, jadi disarankan untuk penyalinan yang lama.</td></tr>
<tr><td>Setelan tambahan</td><td>Tidak ada.</td><td><b>Storage path</b> menentukan folder singgahnya. Kalau dikosongkan, Fabric membuat sendiri wadah sementaranya (di Azure namanya container, semacam folder paling atas). <b>Enable compression</b> memampatkan data supaya yang dikirim lebih sedikit.</td></tr>
</tbody></table></div>
<p>Yang paling sering bikin bingung adalah baris ketiga. Penyalinan yang tadinya aman bisa mendadak gagal setelah datanya tumbuh, tepat di menit ke-60. Tidak ada yang salah dengan datanya. Tempat singgahnya yang harus diganti ke External.</p>
<p>Lalu kenapa tidak dinyalakan saja selalu? Karena data ditulis dua kali, dan itu menambah waktu. Halaman resminya juga menyarankan staging hanya dipakai kalau memang membantu. Untuk CSV yang sudah ada di ADLS Gen2, menyalin langsung lebih hemat.</p>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> penyalinan ke Warehouse dari database, ditambah “fails after 60 minutes”, mengarah ke External staging. Kalau soalnya cuma berkata penyalinan langsung tidak didukung untuk sumber itu, jawabannya cukup Enable staging.</p></aside>`,
      ],
      cek: { q: "Penyalinan dari SQL Server gudang ke wh_gold butuh sekitar 95 menit. Staging memakai Workspace, dan setiap malam proses itu berhenti di menit ke-60. Apa yang diubah?", opsi: [
        { t: "Ganti tempat singgahnya ke External, dengan penyimpanan Azure milik sendiri.", benar: true, kenapa: "Betul. Batas 60 menit hanya berlaku untuk staging Workspace. External disarankan untuk pekerjaan yang lama." },
        { t: "Matikan Enable staging, supaya datanya langsung masuk ke warehouse.", kenapa: "Warehouse tidak bisa membaca SQL Server secara langsung lewat perintah COPY. Tanpa staging, penyalinannya malah tidak bisa jalan." },
        { t: "Panjangkan Timeout di tab General, karena bawaannya hanya 60 menit.", kenapa: "Bawaan Timeout activity adalah 12 jam, jadi bukan itu yang menghentikannya. Batas 60 menit datang dari tempat singgahnya." },
      ] },
      latihan: ["fabric-06-19"],
    },
    {
      title: "Dari jutaan pesanan, yang berubah semalam cuma dua",
      topik: "Watermark: menandai sampai mana data sudah diambil",
      cakup: ["2.1","2.8"],
      isi: [
        `<p>Menyalin seluruh tabel pesanan makan waktu tiga jam setiap malam. Sinta mulai mengeluh, karena databasenya melambat selama itu. Lalu kamu melihat isinya. Enam baris ini mewakili seluruh tabel:</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>order_date</th><th>status</th><th>updated_at</th></tr></thead><tbody>
<tr><td>1001</td><td>2026-11-02</td><td>paid</td><td>2026-11-02 09:10</td></tr>
<tr><td>1002</td><td>2026-11-02</td><td>paid</td><td>2026-11-02 13:25</td></tr>
<tr><td>1003</td><td>2026-11-03</td><td>cancelled</td><td>2026-11-03 21:40</td></tr>
<tr><td>1004</td><td>2026-11-03</td><td>paid</td><td>2026-11-03 16:45</td></tr>
<tr><td>1005</td><td>2026-11-03</td><td>paid</td><td>2026-11-04 11:05</td></tr>
<tr><td>1006</td><td>2026-11-04</td><td>paid</td><td>2026-11-04 10:30</td></tr>
</tbody></table></div>
<p>Kemarin malam kamu sudah menyalin semua baris sampai <code>updated_at</code> 2026-11-03 21:40. Malam ini, baris mana yang perlu diambil?</p>
<details><summary>Lihat jawabannya</summary><p>Hanya 1005 dan 1006, karena <code>updated_at</code>-nya lebih baru daripada 21:40 kemarin. Pesanan 1005 bukan pesanan baru, tapi statusnya berubah pagi ini, jadi tetap harus diambil.</p></details>
<p>Nilai batas seperti “2026-11-03 21:40” disebut <dfn>watermark</dfn>. Namanya diambil dari garis bekas air di dinding: tanda sampai mana air pernah naik. Di <a href="#fabric-00">Bab 1</a> batasnya kita tulis sebagai jam terakhir pengambilan. Di sini batasnya diambil dari nilai terbesar di dalam data. Cara ini lebih aman, karena tidak bergantung pada jam komputer yang menyalin.</p>
<h3>Kenapa perlu batas atas juga?</h3>
<p>Penyalinan butuh waktu, dan toko tidak berhenti berjualan. Perhatikan jamnya:</p>
<div class="tw"><table class="t"><thead><tr><th>Jam (4 November)</th><th>Yang terjadi</th></tr></thead><tbody>
<tr><td>23.00</td><td>Kamu mencatat nilai <code>updated_at</code> terbesar saat itu: 2026-11-04 11:05. Inilah batas atasnya.</td></tr>
<tr><td>23.01</td><td>Penyalinan mulai.</td></tr>
<tr><td>23.02</td><td>Pesanan 1007 masuk, dengan <code>updated_at</code> 23:02.</td></tr>
<tr><td>23.04</td><td>Penyalinan selesai. Pesanan 1007 tidak ikut, karena melewati batas atas.</td></tr>
<tr><td>23.05</td><td>Batas baru disimpan: 2026-11-04 11:05. Besok pesanan 1007 terambil.</td></tr>
</tbody></table></div>
<p>Tanpa batas atas, kamu bisa saja mencatat 23:02 sebagai batas baru setelah penyalinan selesai, padahal 1007 belum tentu ikut tersalin. Besok ia dianggap sudah diambil, dan tidak pernah muncul di laporan. Kuerinya jadi begini:</p>
<pre class="sql"><code>SELECT order_id, customer_id, order_date, status, total_amount, updated_at
FROM dbo.orders
WHERE updated_at &gt;  '2026-11-03 21:40'
  AND updated_at &lt;= '2026-11-04 11:05';</code></pre>
<p>Tandanya tidak kembar, dan itu disengaja. Batas bawah memakai lebih besar dari, karena baris 21:40 sudah diambil kemarin. Batas atas memakai lebih kecil atau sama dengan, supaya baris 11:05 ikut malam ini. Kalau batas atasnya ditulis <code>&lt;</code> saja, pesanan 1005 tertinggal. Besok batas bawahnya sudah 11:05, jadi 1005 tertinggal selamanya.</p>
<h3>Kolom mana yang pantas dipakai?</h3>
<div class="tw"><table class="t"><thead><tr><th>Kolom</th><th>Yang tertangkap</th><th>Yang terlewat</th></tr></thead><tbody>
<tr><td><code>updated_at</code>, berubah setiap kali baris diubah</td><td>Baris baru dan baris berubah.</td><td>Baris yang dihapus.</td></tr>
<tr><td><code>order_id</code> yang selalu naik</td><td>Baris baru.</td><td>Baris berubah dan baris yang dihapus.</td></tr>
<tr><td><code>order_date</code></td><td>Baris baru.</td><td>Baris berubah. Pesanan 1005 bertanggal 3 November, padahal dibayar tanggal 4.</td></tr>
</tbody></table></div>
<p>Kolom terbaik nilainya selalu naik setiap kali baris ditambah atau diubah. Tapi kolom sebaik apa pun tidak bisa melaporkan baris yang dihapus, karena barisnya sudah tidak ada untuk dibaca. Kalau penghapusan harus ikut tercatat, butuh cara lain, dan itu dibahas beberapa bagian lagi.</p>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “the table has a LastModified column” ditambah “copy only new and changed rows” mengarah ke watermark. Kalau soalnya menambahkan “deleted rows must also be removed”, watermark saja tidak cukup.</p></aside>`,
      ],
      cek: { q: "Tabel customers punya customer_id yang selalu naik, created_at, dan updated_at. Kamu harus mengambil pelanggan baru dan pelanggan yang pindah alamat. Kolom mana yang dipakai sebagai watermark?", opsi: [
        { t: "customer_id, karena nilainya unik dan selalu naik.", kenapa: "Pelanggan baru tertangkap, tapi pelanggan yang pindah alamat tetap memakai customer_id lama. Perubahannya tidak terlihat." },
        { t: "created_at, karena mencatat kapan barisnya dibuat.", kenapa: "Nilainya tidak berubah saat alamatnya diganti. Jadi hanya pelanggan baru yang terambil." },
        { t: "updated_at, karena ikut berubah saat datanya diganti.", benar: true, kenapa: "Betul. Baris baru dan baris berubah sama-sama mendapat nilai yang lebih besar daripada batas lama." },
      ] },
      latihan: ["fabric-06-20"],
    },
    {
      title: "Empat kotak yang mengingat sampai mana semalam",
      topik: "Pola watermark lengkap di pipeline",
      cakup: ["2.1","2.8"],
      isi: [
        `<p>Batas 21:40 tadi harus dicatat di suatu tempat. Kepala kamu jelas bukan tempat yang tepat, apalagi kalau tabelnya ada dua puluh. Jadi kamu membuat tabel catatan kecil di warehouse:</p>
<pre class="sql"><code>CREATE TABLE dbo.watermark
(
    TableName      VARCHAR(255),
    WatermarkValue DATETIME2(6)
);
INSERT INTO dbo.watermark VALUES ('orders', '2010-01-01');</code></pre>
<p>Satu baris untuk satu tabel sumber. Nilai awalnya sengaja tanggal yang sangat lama. Dengan begitu run pertama mengambil semuanya, dan kamu tidak perlu membuat pipeline terpisah untuk muatan awal.</p>
<p>Pipeline-nya terdiri dari empat activity:</p>
<ol class="alur"><li>Baca batas lama</li><li>Baca batas baru</li><li>Salin yang di antaranya</li><li>Simpan batas baru</li></ol>
<div class="tw"><table class="t"><thead><tr><th>Langkah</th><th>Perintah yang dijalankan</th><th>Hasilnya malam ini</th></tr></thead><tbody>
<tr><td>1. Activity pembaca nilai (namanya Lookup)</td><td><code>SELECT WatermarkValue FROM dbo.watermark WHERE TableName = 'orders'</code></td><td>2026-11-03 21:40</td></tr>
<tr><td>2. Activity pembaca nilai (Lookup)</td><td><code>SELECT MAX(updated_at) AS NewWatermark FROM dbo.orders</code></td><td>2026-11-04 11:05</td></tr>
<tr><td>3. Copy data activity</td><td>Kueri di bagian sebelumnya, dengan syarat lebih besar dari batas lama dan paling besar batas baru.</td><td>2 baris: 1005 dan 1006</td></tr>
<tr><td>4. Activity yang menjalankan stored procedure</td><td><code>EXEC dbo.usp_write_watermark '2026-11-04 11:05', 'orders'</code></td><td>Catatan berubah menjadi 2026-11-04 11:05</td></tr>
</tbody></table></div>
<p>Kamu tidak mengetik tanggalnya setiap malam. Pipeline mengambil hasil langkah 1 dan 2, lalu memasukkannya ke kueri langkah 3 dan ke perintah langkah 4. Langkah 1 dan 2 boleh jalan bersamaan. Langkah 3 menunggu keduanya berhasil. Isi stored procedure di langkah 4 cuma satu perintah:</p>
<pre class="sql"><code>CREATE PROCEDURE dbo.usp_write_watermark
    @LastModifiedtime DATETIME2(6),
    @TableName        VARCHAR(50)
AS
BEGIN
    UPDATE dbo.watermark
    SET WatermarkValue = @LastModifiedtime
    WHERE TableName = @TableName;
END</code></pre>
<h3>Ikuti tiga malam pertama</h3>
<div class="tw"><table class="t"><thead><tr><th>Malam</th><th>Batas lama</th><th>Batas baru</th><th>Baris tersalin</th></tr></thead><tbody>
<tr><td>3 November</td><td>2010-01-01</td><td>2026-11-03 21:40</td><td>5, yaitu semua pesanan yang ada saat itu</td></tr>
<tr><td>4 November</td><td>2026-11-03 21:40</td><td>2026-11-04 11:05</td><td>2, yaitu 1005 dan 1006</td></tr>
<tr><td>5 November</td><td>2026-11-04 11:05</td><td>2026-11-04 23:02</td><td>1, yaitu 1007</td></tr>
</tbody></table></div>
<h3>Garis terpenting ada di antara langkah 3 dan 4</h3>
<p>Coba pikirkan: apa jadinya kalau penyalinan gagal pukul 23.03, tapi langkah 4 tetap jalan?</p>
<details><summary>Lihat jawabannya</summary><p>Catatannya maju ke 2026-11-04 11:05, padahal 1005 dan 1006 belum tersalin. Besok pipeline mencari yang lebih baru dari 11:05. Dua pesanan itu tidak pernah dicari lagi, dan tidak ada pesan galat apa pun.</p></details>
<p>Karena itu langkah 4 disambung dengan garis <b>On success</b> dari langkah 3. Kalau penyalinan gagal, catatan tidak bergerak, dan besok rentang yang sama diambil lagi.</p>
<p>Ada kebalikannya: penyalinan berhasil, tapi langkah 4 yang gagal. Besok dua baris tadi disalin sekali lagi. Dengan Append, hasilnya dobel. Dengan Upsert dan kunci <code>order_id</code>, hasilnya tetap benar. Contoh resmi Microsoft memakai jalan lain, yaitu menulis setiap run ke berkas baru di folder Files.</p>
<h3>Perlukah menyusunnya sendiri?</h3>
<p>Sering kali tidak. Copy job di bagian berikutnya mengingat batasnya sendiri. Pola empat langkah ini tetap berguna kalau batasnya harus kamu simpan dan atur sendiri, atau kalau penyalinannya bagian dari rangkaian yang lebih besar. Di ujian pun polanya sering jadi dasar soal urutan langkah.</p>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> kalau ditanya kapan batas baru disimpan, jawabannya setelah penyalinan <b>berhasil</b>. Pilihan yang menyimpannya di awal, atau “whether the copy succeeds or fails”, membuat data hilang diam-diam.</p></aside>`,
      ],
      cek: { q: "Penyalinan malam ini gagal di tengah jalan. Langkah penyimpan batas disambung dengan On success. Apa yang terjadi besok malam?", opsi: [
        { t: "Baris malam ini terlewat, karena batasnya sudah telanjur maju ke nilai baru.", kenapa: "Itu terjadi kalau langkah penyimpan batas tetap jalan. Dengan On success, ia tidak dijalankan saat penyalinan gagal." },
        { t: "Baris malam ini diambil lagi, karena catatan batasnya masih yang lama.", benar: true, kenapa: "Betul. Batas lama tidak berubah, jadi rentang besok dimulai dari titik yang sama dan mencakup keduanya." },
        { t: "Semua baris sejak awal diambil lagi, karena catatan batasnya dikosongkan.", kenapa: "Tidak ada langkah yang mengosongkan catatan. Batasnya tetap di nilai terakhir yang berhasil." },
      ] },
      latihan: ["fabric-06-21"],
    },
    {
      title: "Empat puluh tabel, dan kamu tidak mau menyusun 160 kotak",
      topik: "Copy job: membuat, full copy, incremental copy, dan jadwal",
      cakup: ["2.1","2.8"],
      isi: [
        `<p>Pola empat kotak tadi berjalan mulus untuk <code>orders</code>. Lalu Dimas mengirim daftar: masih ada 39 tabel lain yang ia butuhkan. Empat puluh kali empat berarti 160 activity, padahal satu pipeline hanya memuat 120. Belum lagi kalau nanti ada yang harus diubah.</p>
<p>Di <a href="#fabric-01">Bab 2</a> kamu sempat berkenalan dengan Copy job. Sekarang saatnya dipakai sungguhan, karena pekerjaannya memang cuma menyalin. Kamu membuat satu Copy job bernama <code>cj_operasional</code>:</p>
<ol>
<li>Pilih <b>New item</b>, lalu <b>Copy job</b>, dan beri nama.</li>
<li>Pilih sumber dan connection-nya. Sumber di kantor dan di jaringan tertutup bisa lewat gateway, sama seperti Copy data activity.</li>
<li>Centang tabel dan kolom yang dibutuhkan. Semua 40 tabel cukup dalam satu job. Kalau hanya butuh sebagian baris, pilih <b>+ New query</b> dan tulis <code>SELECT</code> sendiri.</li>
<li>Pilih tujuannya, di sini <code>lh_bronze</code>. Nama tabel, nama kolom, dan tipenya bisa diganti.</li>
<li>Pilih cara menyalinnya: penuh atau sebagian. Untuk yang sebagian, tentukan kolom penanda tiap tabel.</li>
<li>Periksa ringkasannya, pilih jalan sekali atau terjadwal, lalu klik <b>Save + Run</b>.</li>
</ol>
<h3>Dua cara menyalin</h3>
<p>Dengan <dfn>full copy</dfn>, setiap run menyalin semua baris. Dengan <dfn>incremental copy</dfn>, run pertama menyalin semuanya, lalu run berikutnya hanya membawa yang baru atau berubah. Batasnya dicatat sendiri oleh Copy job untuk setiap tabel. Jadi tabel catatan, dua pembaca nilai, dan stored procedure yang kamu susun tadi tidak diperlukan.</p>
<p>Kalau satu run gagal, catatannya tidak bergerak. Run berikutnya melanjutkan dari run terakhir yang berhasil. Sama persis dengan garis On success yang kamu pasang sendiri.</p>
<p>Cara menyalinnya tidak harus seragam. Di dalam satu job incremental, kamu bisa menandai tabel tertentu dengan <b>Read all data every run</b>:</p>
<div class="tw"><table class="t"><thead><tr><th>Tabel</th><th>Isinya</th><th>Setelan</th><th>Disalin tiap malam</th></tr></thead><tbody>
<tr><td>orders</td><td>Jutaan baris, punya <code>updated_at</code></td><td>Incremental, kolom <code>updated_at</code></td><td>Hanya yang baru dan berubah</td></tr>
<tr><td>customers</td><td>Ratusan ribu baris, punya <code>updated_at</code></td><td>Incremental, kolom <code>updated_at</code></td><td>Hanya yang baru dan berubah</td></tr>
<tr><td>products</td><td>3 baris, tidak punya kolom penanda</td><td>Read all data every run</td><td>3 baris, semuanya</td></tr>
</tbody></table></div>
<h3>Menjalankan dan memantaunya</h3>
<ul>
<li><b>Jadwal.</b> Satu Copy job boleh punya beberapa jadwal. Misalnya tiap 15 menit selama jam kerja, ditambah sekali pukul dua pagi.</li>
<li><b>Manual.</b> Tombol <b>Run</b> bisa ditekan kapan saja. Untuk job incremental, yang terbawa tetap hanya perubahan sejak run terakhir.</li>
<li><b>Dari pipeline.</b> Ada <b>Copy job activity</b> yang menjalankan Copy job sebagai satu kotak. Pakai ini kalau sesudah menyalin masih ada langkah lain, atau kalau penyalinannya harus dimulai oleh sebuah kejadian.</li>
<li><b>Hasilnya.</b> Panel di Copy job menampilkan jumlah baris yang dibaca dan ditulis untuk tiap tabel, beserta lamanya.</li>
</ul>
<p>Untuk tabel yang sangat besar ada <b>auto-partitioning</b> di Advanced settings. Fabric memecah pembacaan tabelnya menjadi beberapa bagian yang dibaca bersamaan. Fitur ini hanya untuk incremental copy yang memakai kolom penanda, dan masih preview per Desember 2026.</p>
<h3>Kapan Copy job bukan pilihannya?</h3>
<ul>
<li>Isinya perlu dirapikan, digabung, atau dihitung. Copy job hanya sanggup mengganti nama dan tipe kolom.</li>
<li>Sumbernya tidak mendukung incremental copy, padahal kamu membutuhkannya. HTTP, REST, dan OData termasuk yang hanya bisa full copy.</li>
</ul>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “dozens of tables”, “minimal development effort”, dan “only changed data after the initial load” bersama-sama mengarah ke Copy job. Kalau soal menambahkan langkah lain sesudah menyalin, Copy job tetap bisa dipakai, tapi dipanggil dari pipeline.</p></aside>`,
      ],
      cek: { q: "Satu Copy job harus menyalin orders secara incremental. Tabel products kecil dan tidak punya kolom penanda, jadi selalu disalin penuh. Bagaimana mengaturnya?", opsi: [
        { t: "Buat dua Copy job, karena satu job hanya bisa memakai satu cara menyalin.", kenapa: "Ini juga jalan, tapi alasannya keliru. Satu job incremental boleh memuat tabel yang selalu disalin penuh." },
        { t: "Pakai incremental copy, lalu tandai products dengan Read all data every run.", benar: true, kenapa: "Betul. Orders hanya membawa perubahan, sedangkan products selalu dibaca seluruhnya, semuanya dalam satu job." },
        { t: "Pakai full copy untuk semuanya, karena products tidak punya kolom penanda.", kenapa: "Jutaan baris orders jadi ikut disalin ulang tiap malam, hanya karena satu tabel berisi tiga baris." },
      ] },
      latihan: ["fabric-06-23"],
    },
    {
      title: "Kolomnya ada di tabel, tapi tidak muncul di daftar pilihan",
      topik: "Kolom penanda di Copy job: tipe, DATE, CAST, NULL, dan berkas",
      cakup: ["2.1"],
      isi: [
        `<p>Kamu mau menyalin tabel <code>couriers</code> secara incremental. Sinta bilang kolom penandanya bernama <code>versi</code>: setiap kali baris diubah, angkanya naik. Tapi di daftar pilihan, kolom itu tidak ada. Setelah dicek, tipenya teks.</p>
<p>Kenapa teks ditolak? Coba bandingkan “999” dan “1001”. Sebagai angka, 1001 lebih besar. Sebagai teks, komputer membandingkan dari huruf pertama, dan “9” lebih besar daripada “1”. Jadi “999” yang dianggap paling baru. Batas seperti ini akan melewatkan data.</p>
<h3>Tipe yang diterima</h3>
<div class="tw"><table class="t"><thead><tr><th>Tipe kolom</th><th>Penjelasannya</th></tr></thead><tbody>
<tr><td>ROWVERSION</td><td>Nilai khusus di SQL Server yang berubah otomatis setiap kali baris diubah. Paling bisa diandalkan, karena tidak bergantung pada aplikasi.</td></tr>
<tr><td>Datetime</td><td>Tanggal dan jam, misalnya <code>updated_at</code>. Pilihan yang paling umum.</td></tr>
<tr><td>Date</td><td>Tanggal saja. Bisa dipakai, tapi data hari terakhir diambil belakangan.</td></tr>
<tr><td>Teks yang isinya tanggal dan jam</td><td>Langsung bisa dipakai, tidak perlu diubah dulu.</td></tr>
<tr><td>Integer</td><td>Bilangan bulat yang selalu naik.</td></tr>
</tbody></table></div>
<p>Untuk <code>versi</code>, isinya sebenarnya angka. Jadi ubah tipenya saat dibaca. Di langkah sumber, pilih kueri dan pakai <code>CAST</code>:</p>
<pre class="sql"><code>SELECT CAST(versi AS INT) AS versi,
       courier_id, courier_name
FROM dbo.couriers;</code></pre>
<p>Sekarang <code>versi</code> dibaca sebagai bilangan bulat, dan muncul di daftar. Cara ini hanya berhasil kalau semua isinya memang bisa dibandingkan. Kode campuran seperti “KS-7A” tidak bisa ditolong dengan <code>CAST</code>. Cari kolom lain.</p>
<h3>Kolom tanggal tanpa jam: hari ini belum diambil</h3>
<p>Tabel lain memakai <code>updated_date</code> yang hanya berisi tanggal. Copy job jalan pukul 14.00 dan sudah ada dua baris bertanggal 4 November. Pukul 16.00 datang satu baris lagi, tanggalnya sama. Copy job berikutnya mencari yang lebih besar dari 4 November, jadi baris pukul 16.00 tidak akan pernah terambil.</p>
<p>Copy job mencegahnya dengan <b>menunda hari terakhir</b>. Selama tanggalnya bisa saja masih bertambah, barisnya belum diambil:</p>
<div class="tw"><table class="t"><thead><tr><th>Run</th><th>Yang diambil</th></tr></thead><tbody>
<tr><td>4 November, 14.00</td><td>Semua yang baru sampai tanggal 3. Baris tanggal 4 ditunda.</td></tr>
<tr><td>5 November, 14.00</td><td>Ketiga baris tanggal 4, lengkap. Baris tanggal 5 ditunda.</td></tr>
</tbody></table></div>
<p>Tidak ada yang hilang dan tidak ada yang dobel, tapi datanya terlambat sehari. Kalau laporan butuh data hari ini, minta kolom yang memuat jam.</p>
<h3>Penandanya kosong</h3>
<p>Beberapa baris lama tidak punya <code>updated_at</code>. Isinya NULL, dan NULL tidak bisa dibandingkan dengan batas mana pun. Pilihannya ada di Advanced settings, bernama <b>Null handling for incremental column</b>:</p>
<div class="tw"><table class="t"><thead><tr><th>Pilihan</th><th>Run pertama</th><th>Run berikutnya</th></tr></thead><tbody>
<tr><td>Skip null rows</td><td>Baris NULL dilewati.</td><td>Tidak terambil.</td></tr>
<tr><td>Include null rows (full loads only)</td><td>Baris NULL ikut disalin.</td><td>Tidak terambil.</td></tr>
</tbody></table></div>
<p>Perhatikan kolom paling kanan. Sesudah run pertama, baris yang penandanya NULL tidak pernah terambil, apa pun pilihannya. Yang benar-benar menyelesaikan masalah adalah mengisi kolom itu di sumbernya.</p>
<h3>Untuk berkas, tidak perlu kolom</h3>
<p>Copy job juga bisa menyalin folder berkas secara incremental. Penandanya waktu ubah berkas. Setiap run hanya membawa berkas yang dibuat atau diubah sejak run terakhir yang berhasil. Berkas bisa disalin apa adanya dengan pilihan <b>Schema agnostic (binary copy)</b>. Kalau di tujuan sudah ada berkas bernama sama, isinya diganti.</p>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “rows with a NULL modified date are missing after the first run” adalah perilaku yang wajar, bukan kerusakan. Lalu “the column stores numbers as varchar” mengarah ke <code>CAST</code> di Query, bukan ke perubahan tabel sumber.</p></aside>`,
      ],
      cek: { q: "Copy job jalan tiap jam dengan kolom penanda bertipe DATE. Dimas mengeluh: pesanan hari ini baru muncul besok. Tidak ada run yang gagal. Apa penyebabnya?", opsi: [
        { t: "Copy job menunggu jadwal malam, karena kolom DATE hanya dibaca sekali sehari.", kenapa: "Tidak ada aturan seperti itu. Run tiap jam tetap berjalan, hanya saja baris hari terakhir belum diambil." },
        { t: "Baris hari ini dianggap NULL, karena kolom DATE tidak menyimpan jam.", kenapa: "Tanggal tanpa jam tetap punya nilai. NULL berarti kolomnya benar-benar kosong." },
        { t: "Baris hari terakhir sengaja ditunda, supaya tidak ada yang hilang atau dobel.", benar: true, kenapa: "Betul. Selama harinya belum lewat, baris bertanggal sama masih bisa bertambah. Kolom yang memuat jam menghilangkan penundaan ini." },
      ] },
      latihan: ["fabric-06-26"],
    },
    {
      title: "Datanya benar, tapi baris ini disalin kapan dan oleh siapa?",
      topik: "Update method, tabel otomatis, dan audit columns di Copy job",
      cakup: ["2.1"],
      isi: [
        `<p>Dimas menemukan pesanan 1005 berstatus paid di <code>lh_bronze</code>, padahal laporan pagi masih menulis pending. “Yang benar yang mana? Barisnya masuk jam berapa?” Kamu tidak bisa menjawab, karena tabelnya tidak menyimpan keterangan apa pun soal penyalinan.</p>
<p>Copy job bisa menitipkan keterangan itu di setiap baris. Kolom tambahannya disebut <dfn>audit columns</dfn>. Setelah dinyalakan, tabelnya jadi begini:</p>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>status</th><th>waktu_ambil</th><th>nama_job</th></tr></thead><tbody>
<tr><td>1005</td><td>paid</td><td>2026-11-04 23:01</td><td>cj_operasional</td></tr>
<tr><td>1006</td><td>paid</td><td>2026-11-04 23:01</td><td>cj_operasional</td></tr>
</tbody></table></div>
<p>Pertanyaan Dimas terjawab dengan satu <code>SELECT</code>: barisnya masuk pukul 23.01, sesudah laporan pagi dibuat. Yang bisa dititipkan:</p>
<ul>
<li>waktu data diambil dari sumber;</li>
<li>path berkas asal, untuk sumber berkas;</li>
<li>nama dan ID Copy job, run ID, serta ID workspace;</li>
<li>batas bawah dan batas atas incremental yang dipakai run itu;</li>
<li>nilai tetap yang kamu tentukan sendiri.</li>
</ul>
<p>Untuk sumber tabel, kolomnya diatur per tabel. Untuk sumber berkas, cukup sekali untuk semuanya. Sumber Office 365 dan Azure Databricks Delta Lake belum mendukungnya.</p>
<h3>Cara baris baru ditulis ke tujuan</h3>
<p>Pertanyaan “isi lama diapakan?” muncul lagi di Copy job. Setelannya disebut <dfn>update method</dfn>:</p>
<div class="tw"><table class="t"><thead><tr><th>Update method</th><th>Yang terjadi pada tabel tujuan</th></tr></thead><tbody>
<tr><td>Append (bawaan)</td><td>Baris yang datang ditambahkan. Baris lama tidak disentuh.</td></tr>
<tr><td>Merge</td><td>Baris dicocokkan lewat Key columns. Yang sudah ada diperbarui, yang belum ada ditambahkan. Kuncinya diisi otomatis dari primary key tabel sumber kalau ada.</td></tr>
<tr><td>Overwrite</td><td>Isi lama diganti seluruhnya.</td></tr>
<tr><td>SCD Type 2</td><td>Versi lama tiap baris disimpan, seperti di <a href="#fabric-00">Bab 1</a>. Masih preview per Desember 2026, dan dibahas dua bagian lagi.</td></tr>
</tbody></table></div>
<p>Cara kerja Merge sama dengan Upsert di Copy data activity. Hanya namanya yang berbeda antarlayar. Lalu, tidak semua tujuan mendukung semua pilihan. Tabel lakehouse mendukung Append, Merge, dan Overwrite. Warehouse mendukung Append dan Merge, tapi tidak Overwrite. SCD Type 2 ada di keduanya, dengan syarat yang kita bahas sebentar lagi.</p>
<h3>Tabel tujuannya belum ada?</h3>
<p>Tidak perlu dibuat dulu. Copy job membuatkannya, lengkap dengan kolom yang kamu atur di langkah pemasangan kolom. Ini berlaku untuk Lakehouse, Warehouse, dan database seperti Azure SQL Database, SQL Server, Oracle, dan Snowflake.</p>
<p>Kalau tabelnya sudah ada dan berisi data lama, kamu bisa meminta Copy job <b>mengosongkan tujuan sebelum muatan penuh</b>. Bawaannya mati. Pada job incremental, pengosongan hanya terjadi sebelum run pertama. Run sesudahnya tidak mengosongkan apa pun, jadi data yang sudah terkumpul aman.</p>
<h3>Memberi tahu proses berikutnya apa yang berubah</h3>
<p>Setiap malam, notebook yang mengisi <code>lh_silver</code> harus mencari baris bronze mana yang berubah. Di <b>Write settings</b> ada tombol <b>Enable CDF on destination</b>. Kalau dinyalakan, tabel tujuan mencatat setiap baris yang ditambah, diubah, atau dihapus. Notebook tadi cukup membaca catatan itu. Tombol ini hanya ada untuk tabel lakehouse yang dibuat oleh Copy job ini.</p>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “track when each row was loaded, without custom code” mengarah ke audit columns. “One current row per customer” mengarah ke Merge dengan Key columns. Kalau soal diam soal cara menulis, ingat bawaannya Append.</p></aside>`,
      ],
      cek: { q: "Copy job membawa pelanggan baru dan berubah tiap malam. Update method tidak pernah kamu sentuh. Setelah sebulan, banyak pelanggan muncul beberapa kali di tabel tujuan. Apa penjelasannya?", opsi: [
        { t: "Bawaannya Append, jadi pelanggan yang berubah ditambahkan sebagai baris baru.", benar: true, kenapa: "Betul. Ganti ke Merge dengan customer_id sebagai kunci, dan rapikan duplikat yang telanjur ada." },
        { t: "Bawaannya Merge, tapi kuncinya salah karena kamu tidak mengisinya sendiri.", kenapa: "Merge bukan bawaan untuk incremental dengan kolom penanda. Kuncinya baru dipakai kalau Merge dipilih." },
        { t: "Copy job selalu menyalin semua baris tiap malam, apa pun setelannya.", kenapa: "Kalau semuanya disalin ulang, setiap pelanggan pasti dobel. Di sini hanya yang pernah berubah." },
      ] },
      latihan: ["fabric-06-27"],
    },
    {
      title: "Akun Dewi sudah dihapus, tapi ia masih muncul di laporan",
      topik: "Change data capture (CDC) dibandingkan dengan watermark",
      cakup: ["2.1"],
      isi: [
        `<p>Dewi (C04) mendaftar tanggal 1 Desember. Tanggal 5 ia minta akunnya dihapus, dan Sinta menghapusnya siang itu juga. Besok paginya Dewi masih ada di lakehouse. Padahal perubahan lain, misalnya Citra yang pindah ke Surabaya, masuk dengan benar.</p>
<p>Copy job kamu memakai kolom <code>updated_at</code>. Ia mencari baris yang nilainya lebih baru dari batas. Baris Dewi tidak punya nilai baru, karena barisnya sudah tidak ada. Yang tidak ada tidak bisa ditanya.</p>
<p>Untungnya, banyak database bisa diminta mencatat sendiri setiap perubahan:</p>
<div class="tw"><table class="t"><thead><tr><th>Waktu</th><th>customer_id</th><th>Yang terjadi</th><th>Isi barunya</th></tr></thead><tbody>
<tr><td>1 Desember, 08.25</td><td>C03</td><td>update</td><td>Citra, Surabaya</td></tr>
<tr><td>1 Desember, 11.40</td><td>C04</td><td>insert</td><td>Dewi, Bandung</td></tr>
<tr><td>5 Desember, 13.40</td><td>C04</td><td>delete</td><td>barisnya dihapus</td></tr>
</tbody></table></div>
<p>Kemampuan database mencatat setiap penambahan, perubahan, dan penghapusan baris ini disebut <dfn>change data capture</dfn>, disingkat <dfn>CDC</dfn>. Copy job tinggal membaca catatannya. Penghapusan Dewi ada di sana, hitam di atas putih.</p>
<h3>Menyalakannya</h3>
<p>Yang menyalakan CDC adalah pengurus database, bukan Copy job. Di SQL Server, Sinta menjalankan dua perintah:</p>
<pre class="sql"><code>EXEC sys.sp_cdc_enable_db;
EXEC sys.sp_cdc_enable_table
    @source_schema        = N'dbo',
    @source_name          = N'customers',
    @role_name            = NULL,
    @supports_net_changes = 1;</code></pre>
<p>Perintah pertama menyalakan CDC untuk seluruh database. Perintah kedua menyalakannya untuk satu tabel. <code>@role_name = NULL</code> berarti tidak ada peran khusus yang diminta untuk membaca catatannya. Baris terakhir dibutuhkan oleh Copy job, jadi jangan dihilangkan.</p>
<p>Sesudah itu, di Copy job:</p>
<ol>
<li>Saat memilih tabel, tabel yang CDC-nya menyala punya ikon berbeda.</li>
<li>Pilih incremental copy. Kali ini tidak ada kolom penanda yang harus dipilih.</li>
<li>Update method-nya menjadi Merge, dan kuncinya mengikuti primary key tabel.</li>
<li>Run pertama menyalin semua baris. Run berikutnya hanya membawa isi catatan perubahan.</li>
</ol>
<p>Setelah run malam tanggal 5, baris Dewi ikut hilang dari tabel tujuan.</p>
<h3>CDC atau watermark?</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>CDC</th><th>Watermark</th></tr></thead><tbody>
<tr><td>Syarat di sumber</td><td>CDC menyala, dan jenis sumbernya didukung.</td><td>Ada kolom yang selalu naik saat baris ditambah atau diubah.</td></tr>
<tr><td>Baris baru</td><td>Tertangkap.</td><td>Tertangkap.</td></tr>
<tr><td>Baris berubah</td><td>Tertangkap.</td><td>Tertangkap, kalau kolom penandanya ikut berubah.</td></tr>
<tr><td>Baris dihapus</td><td>Tertangkap.</td><td>Tidak tertangkap.</td></tr>
<tr><td>Update method yang lazim</td><td>Merge atau SCD Type 2.</td><td>Append atau Merge.</td></tr>
<tr><td>Beban di sumber</td><td>Ringan, karena yang dibaca catatan perubahannya.</td><td>Database mencari baris yang lebih baru dari batas.</td></tr>
</tbody></table></div>
<p>Sumber CDC yang didukung Copy job: Azure SQL Database, Azure SQL Managed Instance, SQL Server di kantor, Oracle, Snowflake, Google BigQuery, tabel lakehouse di Fabric, dan SAP Datasphere. Warehouse dan SQL database di Fabric bisa menjadi tujuan, tapi tidak bisa menjadi sumber CDC.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Membiarkan Copy job terlalu jarang jalan. Database hanya menyimpan catatan perubahan selama beberapa waktu. Kalau catatannya disimpan dua hari sedangkan Copy job jalan seminggu sekali, sebagian perubahan sudah dibuang sebelum sempat dibaca.</p></aside>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “deletes must be replicated”, “minimize the load on the source”, atau “no reliable modified-date column” mengarah ke CDC. Kalau soalnya menulis CDC tidak boleh dinyalakan di sumber, kembali ke watermark.</p></aside>`,
      ],
      cek: { q: "Pesanan yang dihapus di aplikasi harus ikut hilang dari lakehouse. Tabel orders punya updated_at yang selalu diisi dengan benar, dan databasenya mendukung CDC. Apa yang kamu pilih?", opsi: [
        { t: "Copy job dengan kolom updated_at dan Merge, karena Merge menghapus baris yang tidak dikirim lagi.", kenapa: "Merge hanya memperbarui dan menambahkan. Baris yang tidak dikirim dibiarkan, jadi pesanan yang dihapus tetap ada." },
        { t: "Copy job dengan CDC dan Merge, karena penghapusannya ikut tercatat di database.", benar: true, kenapa: "Betul. Catatan CDC memuat penghapusan, dan dengan Merge baris itu dibuang juga dari tujuan." },
        { t: "Copy job dengan kolom updated_at dan Append, karena kolomnya sudah diisi dengan benar.", kenapa: "Kolomnya memang benar, tapi baris yang sudah dihapus tidak bisa dibaca lagi. Append juga membuat pesanan berubah menjadi dobel." },
      ] },
      latihan: ["fabric-06-29"],
    },
    {
      title: "Citra pindah kota. Alamat lamanya ditimpa atau disimpan?",
      topik: "Batas CDC di Copy job, SCD Type 2, dan perubahan kolom di sumber",
      cakup: ["2.1"],
      isi: [
        `<p>“Penjualan ke Citra bulan November itu penjualan Medan atau Surabaya?” tanya Bu Ratna. Kamu membuka tabel hasil Copy job, dan di sana hanya tertulis Surabaya. Update method-nya Merge, jadi alamat lama sudah tertimpa.</p>
<p>Di <a href="#fabric-00">Bab 1</a> kamu sudah mengenal dua cara memperlakukan perubahan seperti ini. SCD Type 1 menimpa. SCD Type 2 menyimpan versi lamanya sebagai baris tersendiri. Untuk sumber dengan CDC, Copy job bisa mengerjakan yang kedua tanpa kode. Pilih <b>SCD Type 2</b> sebagai update method (preview per Desember 2026), dan tabelnya menjadi:</p>
<div class="tw"><table class="t"><thead><tr><th>customer_id</th><th>kota</th><th>Valid_From</th><th>Valid_To</th><th>Is_Current</th></tr></thead><tbody>
<tr><td>C03 (Citra)</td><td>Medan</td><td>2026-11-02</td><td>2026-12-01</td><td>false</td></tr>
<tr><td>C03 (Citra)</td><td>Surabaya</td><td>2026-12-01</td><td>NULL</td><td>true</td></tr>
<tr><td>C04 (Dewi)</td><td>Bandung</td><td>2026-12-01</td><td>2026-12-05</td><td>false</td></tr>
</tbody></table></div>
<p>Tiga kolom terakhir ditambahkan oleh Copy job. <code>Valid_From</code> mencatat kapan versi itu mulai berlaku. <code>Valid_To</code> mencatat kapan versi itu berakhir, dan isinya NULL selama masih berlaku. <code>Is_Current</code> menandai versi yang sekarang. Penjualan November jatuh di antara dua tanggal baris pertama, jadi jawabannya Medan.</p>
<p>Lihat juga Dewi. Akunnya dihapus di sumber, tapi barisnya di sini tidak dibuang. Barisnya hanya ditandai tidak aktif lagi.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Merge (SCD Type 1)</th><th>SCD Type 2</th></tr></thead><tbody>
<tr><td>Isi tabel tujuan</td><td>Sama dengan keadaan sumber sekarang.</td><td>Semua versi yang pernah terbaca oleh tiap run.</td></tr>
<tr><td>Baris yang dihapus di sumber</td><td>Ikut dibuang.</td><td>Tetap ada, ditandai tidak aktif.</td></tr>
<tr><td>Dipilih kalau</td><td>Yang dibutuhkan hanya keadaan terbaru.</td><td>Laporan harus bisa menengok ke belakang, atau ada kewajiban audit.</td></tr>
</tbody></table></div>
<p>SCD Type 2 di Copy job belum bisa dipakai kalau sumbernya Oracle. Ada satu catatan lagi di halaman resminya: fitur ini tidak didukung kalau schema di database tujuan kamu buat sendiri. Arti persis “schema” di kalimat itu tidak dijelaskan, jadi cara paling aman adalah membiarkan Copy job yang membuatnya.</p>
<h3>Empat batas CDC di Copy job</h3>
<p><b>Yang terbaca hanya hasil akhirnya.</b> Pesanan 1007 dibuat pukul 09.00, dibayar 09.30, dan dibatalkan 15.00. Copy job jalan pukul 23.00. Yang terbawa cuma satu keadaan: cancelled. Status paid di tengahnya tidak pernah terlihat. Istilah resminya <b>net change</b>, perubahan bersih di antara dua run. Kalau job-nya jalan tiap jam, lebih banyak versi yang tertangkap, tapi tetap tidak dijamin semuanya.</p>
<p><b>Jangan mencampur tabel.</b> Kalau dalam satu Copy job kamu memilih tabel yang CDC-nya menyala bersama tabel yang tidak, semuanya diperlakukan sebagai watermark. Penghapusan pun tidak tertangkap lagi. Bagian awal halaman yang sama menyebut cara baca bisa dipilih per tabel, jadi halamannya belum seragam. Yang aman: pisahkan menjadi dua Copy job.</p>
<p><b>Tabel lakehouse sebagai sumber harus kamu pastikan sendiri.</b> Copy job tidak bisa mendeteksi apakah catatan perubahan di tabel lakehouse sudah dinyalakan.</p>
<p><b>Pakai catatan yang bawaan.</b> Satu set catatan perubahan untuk satu tabel disebut capture instance. Waktu CDC dinyalakan, database membuat satu set bawaan, misalnya catatan untuk tabel <code>customers</code>. Boleh atau tidaknya Copy job membaca set buatan sendiri, dua halaman resmi masih berbeda. Set bawaan selalu aman.</p>
<h3>Sinta mengubah susunan kolom</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang terjadi di sumber</th><th>Akibatnya di Copy job</th></tr></thead><tbody>
<tr><td>Ada kolom baru</td><td>Run tetap berhasil. Kolom barunya tidak ikut sampai kamu menambahkannya.</td></tr>
<tr><td>Kolom yang sudah dipasangkan di mapping dihapus atau diganti namanya</td><td>Run gagal, karena kolomnya dicari dan tidak ketemu.</td></tr>
<tr><td>Kolom dihapus, dan mapping tidak pernah diatur</td><td>Run tetap berhasil. Data lama di kolom itu dibiarkan, dan tidak ada data baru yang masuk ke sana.</td></tr>
<tr><td>Tipe kolom berubah</td><td>Aman selama nilainya masih bisa diubah ke tipe tujuan. Kalau tidak bisa, run gagal.</td></tr>
</tbody></table></div>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “keep the history of each customer without writing code” mengarah ke SCD Type 2 di Copy job. Tapi kalau soalnya berkata <b>setiap</b> perubahan harus tercatat, ingat batas net change. Yang terbawa hanya keadaan saat run berjalan.</p></aside>`,
      ],
      cek: { q: "Sinta menambah kolom no_hp di tabel customers. Copy job yang menyalin tabel itu sudah punya pasangan kolom (mapping). Apa yang terjadi di run berikutnya?", opsi: [
        { t: "Run gagal, karena susunan kolom di sumber tidak sama lagi dengan pasangan kolomnya.", kenapa: "Run baru gagal kalau kolom yang sudah dipasangkan dihapus atau diganti namanya. Kolom tambahan diabaikan." },
        { t: "Run berhasil, dan kolom no_hp otomatis dibuat di tabel tujuan beserta isinya.", kenapa: "Copy job mengikuti pasangan kolom yang sudah diatur. Kolom baru tidak ditambahkan sendiri." },
        { t: "Run berhasil, tapi kolom no_hp belum ikut sampai kamu menambahkannya.", benar: true, kenapa: "Betul. Kolom itu belum ada di pasangan kolom, jadi belum disalin." },
      ] },
      latihan: ["fabric-06-31"],
    },
    {
      title: "Satu klik Reset, enam pesanan jadi dua belas",
      topik: "Reset incremental copy dan mengosongkan tujuan",
      cakup: ["2.1"],
      isi: [
        `<p>Angka di lakehouse berbeda sedikit dari database aplikasi. Kamu ingin mulai bersih, jadi kamu menekan <b>Reset</b> di Copy job dan menjalankannya lagi. Hasilnya malah begini:</p>
<div class="tw"><table class="t"><thead><tr><th>Tabel orders di tujuan</th><th>Sebelum Reset</th><th>Setelah run berikutnya</th></tr></thead><tbody>
<tr><td>Jumlah baris</td><td>6</td><td>12</td></tr>
<tr><td>Total</td><td>Rp730.000</td><td>Rp1.460.000</td></tr>
</tbody></table></div>
<p>Kata Reset terdengar seperti mengembalikan semuanya ke awal. Kenyataannya hanya satu hal yang dikosongkan, yaitu <b>ingatan Copy job tentang batasnya</b>. Tabel tujuan tidak disentuh. Karena batasnya kosong, run berikutnya menyalin semua enam baris lagi. Update method-nya Append, jadi enam baris itu ditumpuk di atas enam yang lama.</p>
<div class="tw"><table class="t"><thead><tr><th>Pertanyaan</th><th>Jawabannya</th></tr></thead><tbody>
<tr><td>Apa yang dilakukan Reset?</td><td>Menghapus catatan batas, sehingga run berikutnya menyalin dari awal seperti run pertama.</td></tr>
<tr><td>Apa yang tidak dilakukan Reset?</td><td>Menghapus, mengosongkan, atau mengubah data di tujuan.</td></tr>
<tr><td>Harus untuk semua tabel?</td><td>Tidak. Bisa untuk seluruh job, bisa juga untuk satu tabel saja. Tabel kecil bisa diulang tanpa mengganggu tabel yang besar.</td></tr>
<tr><td>Apakah bisa terjadi tanpa kamu tekan?</td><td>Bisa. Beberapa perubahan setelan, misalnya mengganti kolom penanda, membuat run berikutnya menyalin penuh.</td></tr>
</tbody></table></div>
<p>Baris terakhir sering mengejutkan. Kamu cuma mengganti kolom penanda, dan paginya tabel Append sudah dobel.</p>
<h3>Urutan yang aman</h3>
<ol>
<li>Kosongkan tabel tujuannya, misalnya dengan <code>TRUNCATE TABLE</code> atau <code>DELETE</code>.</li>
<li>Reset tabel itu di Copy job.</li>
<li>Jalankan Copy job. Semua baris masuk ke tabel yang sudah kosong.</li>
</ol>
<p>Langkah pertama bisa dititipkan ke Copy job, lewat pilihan mengosongkan tujuan sebelum muatan penuh yang kamu lihat dua bagian lalu. Pilihan itu bawaannya mati. Kalau dulu kamu menyalakannya untuk run pertama, pastikan masih menyala sebelum run sesudah Reset. Tujuan yang mendukungnya antara lain tabel lakehouse, Warehouse, Azure SQL Database, SQL Server, Oracle, dan Snowflake.</p>
<h3>Hasil Reset tergantung update method</h3>
<p>Coba hitung sendiri untuk tabel enam baris tadi, tanpa dikosongkan lebih dulu.</p>
<details><summary>Lihat hitungannya</summary>
<div class="tw"><table class="t"><thead><tr><th>Update method</th><th>Baris setelah run berikutnya</th><th>Kenapa</th></tr></thead><tbody>
<tr><td>Append</td><td>12</td><td>Enam baris lama ditambah enam baris yang disalin ulang.</td></tr>
<tr><td>Merge dengan kunci <code>order_id</code></td><td>6</td><td>Semua baris menemukan pasangannya, jadi hanya diperbarui.</td></tr>
<tr><td>Overwrite</td><td>6</td><td>Isi lama diganti seluruhnya.</td></tr>
</tbody></table></div></details>
<p>Dengan Merge, hasilnya bergantung pada kunci yang benar. Kalau kuncinya keliru, barisnya tidak ketemu pasangannya, dan duplikat muncul juga.</p>
<h3>Kapan Reset memang pilihan yang tepat?</h3>
<ul>
<li>Isi tujuan berbeda dari sumber, dan kamu tidak tahu baris mana yang salah.</li>
<li>Tabel tujuan terhapus atau rusak, dan harus diisi dari awal.</li>
<li>Bukan untuk run yang gagal. Setelah gagal, Copy job melanjutkan sendiri dari run terakhir yang berhasil. Cukup jalankan lagi.</li>
</ul>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> kata “Reset” yang muncul bersama “Append” hampir selalu berakhir pada duplikat. Cari pilihan yang mengosongkan tujuan <b>sebelum</b> run berikutnya. Curigai pilihan yang berkata Reset menghapus data tujuan.</p></aside>`,
      ],
      cek: { q: "Dari 40 tabel di satu Copy job, hanya products yang isinya berantakan. Update method-nya Append. Apa langkah yang paling tepat?", opsi: [
        { t: "Kosongkan tabel products di tujuan, Reset tabel itu saja, lalu jalankan.", benar: true, kenapa: "Betul. Tujuannya sudah kosong saat semua baris datang lagi, dan 39 tabel lain tidak terganggu." },
        { t: "Reset tabel products saja, lalu jalankan, karena Reset ikut mengosongkannya.", kenapa: "Reset hanya menghapus catatan batas. Dengan Append, isi lama yang berantakan tetap ada, ditambah salinan baru." },
        { t: "Reset seluruh job, lalu jalankan, supaya semua tabel kembali seragam.", kenapa: "Semua tabel jadi disalin ulang, dan yang memakai Append semuanya dobel. Masalahnya cuma di satu tabel." },
      ] },
      latihan: ["fabric-06-32"],
    },
    {
      title: "Daftar pelanggan lama yang ditulis tiga orang dengan tiga gaya",
      topik: "Dataflow Gen2: langkah Power Query, Save, dan cara menjalankannya",
      cakup: ["1.16"],
      isi: [
        `<p>Bu Ratna menemukan daftar pelanggan dari masa toko masih memakai buku catatan. Isinya sudah diketik ulang ke CSV, oleh beberapa orang, dengan gaya masing-masing:</p>
<div class="tw"><table class="t"><thead><tr><th>id</th><th>nama</th><th>kota</th><th>tgl_daftar</th></tr></thead><tbody>
<tr><td>C01</td><td>andi</td><td>bandung</td><td>2026-01-05</td></tr>
<tr><td>C02</td><td>BUDI</td><td>Surabaya</td><td>2026-02-11</td></tr>
<tr><td>C02</td><td>BUDI</td><td>Surabaya</td><td>2026-02-11</td></tr>
<tr><td>(kosong)</td><td>(kosong)</td><td>(kosong)</td><td>(kosong)</td></tr>
<tr><td>C03</td><td>Citra</td><td>MEDAN</td><td>2026-03-20</td></tr>
</tbody></table></div>
<p>Menyalin saja tidak cukup. Dimas mengerjakannya dengan Dataflow Gen2 yang kamu kenal di <a href="#fabric-01">Bab 2</a>. Di dalam dataflow, satu tabel yang sedang dirapikan disebut <b>query</b>. Satu dataflow boleh berisi banyak query. Untuk query ini Dimas mengklik lima perubahan, dan masing-masing tercatat di panel <b>Applied steps</b>:</p>
<div class="tw"><table class="t"><thead><tr><th>Langkah</th><th>Yang terjadi</th><th>Baris tersisa</th></tr></thead><tbody>
<tr><td>1. Baris pertama jadi judul</td><td>id, nama, kota, dan tgl_daftar dipakai sebagai nama kolom.</td><td>5</td></tr>
<tr><td>2. Buang baris kosong</td><td>Baris keempat hilang.</td><td>4</td></tr>
<tr><td>3. Buang duplikat menurut id</td><td>C02 yang kedua hilang.</td><td>3</td></tr>
<tr><td>4. Rapikan huruf</td><td>“andi” menjadi “Andi”, “MEDAN” menjadi “Medan”.</td><td>3</td></tr>
<tr><td>5. Ubah tipe tgl_daftar</td><td>Teks menjadi tanggal.</td><td>3</td></tr>
</tbody></table></div>
<p>Dua baris C02 di sini kebetulan sama persis. Kalau isinya berbeda, Power Query tidak menjamin baris mana yang disisakan.</p>
<p>Setiap klik ditulis sebagai satu baris kode M. Kamu tidak harus bisa menulisnya, tapi soal ujian kadang menampilkannya. Polanya mudah dikenali:</p>
<pre class="file"><code>let
    Source = Csv.Document(File, [Delimiter = ","]),
    Judul  = Table.PromoteHeaders(Source),
    Terisi = Table.SelectRows(Judul, each [id] &lt;&gt; ""),
    Unik   = Table.Distinct(Terisi, {"id"}),
    Rapi   = Table.TransformColumns(Unik, {{"nama", Text.Proper}, {"kota", Text.Proper}}),
    Tipe   = Table.TransformColumnTypes(Rapi, {{"tgl_daftar", type date}})
in
    Tipe</code></pre>
<p>Baca dari atas. Setiap baris memberi nama pada hasilnya, dan baris berikutnya memakai nama itu. <code>Judul</code> memakai <code>Source</code>, <code>Terisi</code> memakai <code>Judul</code>, dan seterusnya. Bagian <code>in</code> menyebut hasil mana yang dikeluarkan. Kalau satu langkah dihapus, langkah sesudahnya harus menunjuk ke hasil sebelumnya lagi. Di layar, Power Query mengurusnya untukmu.</p>
<h3>Save belum tentu memperbarui data</h3>
<p>Selama menyusun langkah, drafnya disimpan otomatis. Tapi ada tiga tombol yang artinya berbeda:</p>
<div class="tw"><table class="t"><thead><tr><th>Tombol</th><th>Yang terjadi</th></tr></thead><tbody>
<tr><td>Save</td><td>Susunan langkahnya disimpan dan mulai berlaku. Datanya belum dipindahkan. Fabric hanya memastikan susunan kolomnya bisa diketahui. Kalau dalam 10 menit tidak ketahuan, penyimpanannya gagal.</td></tr>
<tr><td>Save and run</td><td>Disimpan, lalu langsung dijalankan sampai datanya masuk ke tujuan.</td></tr>
<tr><td>Discard changes</td><td>Semua perubahan sejak penyimpanan terakhir dibuang.</td></tr>
</tbody></table></div>
<p>Satu kali jalan sebuah dataflow disebut refresh. Kamu bisa memulainya dengan <b>Refresh now</b> dari menu titik tiga, lewat jadwal, atau dari pipeline.</p>
<h3>Batasnya</h3>
<ul>
<li>Dataflow Gen2 <b>bukan pengganti data warehouse</b>. Ia merapikan dan memindahkan. Hasilnya tetap harus disimpan di lakehouse, warehouse, atau database.</li>
<li>Ia tidak bisa mengatur siapa boleh melihat baris yang mana. Pengaturan seperti itu dikerjakan di tempat datanya disimpan.</li>
<li>Workspace-nya harus memakai capacity Fabric. Trial juga boleh.</li>
</ul>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “the team is experienced with Power Query” dan “low-code transformation” mengarah ke Dataflow Gen2. Kalau soalnya meminta aturan akses per baris, Dataflow Gen2 bukan tempatnya.</p></aside>`,
      ],
      cek: { q: "Dimas menambah langkah untuk merapikan nomor telepon, lalu menekan Save. Tidak ada galat. Satu jam kemudian tabel tujuannya masih memuat nomor yang berantakan. Kenapa?", opsi: [
        { t: "Langkah barunya tersimpan sebagai draf, dan draf baru berlaku besok pagi.", kenapa: "Save membuat susunan langkahnya langsung berlaku. Tidak ada masa tunggu sampai besok." },
        { t: "Save menyimpan langkahnya saja, dan dataflow-nya belum dijalankan lagi.", benar: true, kenapa: "Betul. Tekan Save and run atau Refresh now, atau tunggu jadwal berikutnya." },
        { t: "Dataflow Gen2 tidak bisa mengubah kolom teks yang berisi angka.", kenapa: "Bisa. Merapikan teks justru pekerjaan utamanya. Masalahnya, langkah itu belum pernah dijalankan ke data." },
      ] },
      latihan: ["fabric-06-33"],
    },
    {
      title: "Kolom baru ditambahkan, dan tabel tujuannya ikut berubah sendiri",
      topik: "Data destination di Dataflow Gen2: automatic settings dan manual settings",
      cakup: ["2.1","1.16"],
      isi: [
        `<p>Daftar pelanggan sudah rapi, tapi baru di layar Power Query. Dimas menutup browser dan bingung, karena tabelnya tidak ada di mana-mana. Ia lupa satu hal: memberi tahu dataflow ke mana hasilnya harus ditulis.</p>
<p>Tempat menyimpan hasil sebuah query disebut <dfn>data destination</dfn>. Cara mengisinya: pilih query-nya, lalu klik <b>Add data destination</b> di tab Home atau di panel Query settings. Tujuannya diatur per query. Jadi dalam satu dataflow, daftar pelanggan boleh masuk ke lakehouse, dan daftar produk masuk ke warehouse. Yang bisa diberi tujuan hanya query yang hasilnya berbentuk tabel.</p>
<div class="tw"><table class="t"><thead><tr><th>Kelompok</th><th>Tujuan yang tersedia (Desember 2026)</th></tr></thead><tbody>
<tr><td>Di Fabric</td><td>Lakehouse Tables, Lakehouse Files, Warehouse, KQL database, SQL database.</td></tr>
<tr><td>Di Azure</td><td>Azure SQL Database, Azure Data Explorer, Azure Data Lake Storage Gen2.</td></tr>
<tr><td>Lainnya</td><td>SharePoint Files, Snowflake, PostgreSQL.</td></tr>
<tr><td>Masih preview</td><td>Amazon S3 dan Google BigQuery.</td></tr>
</tbody></table></div>
<h3>Tabel baru atau tabel yang sudah ada?</h3>
<p>Dua pilihan ini berbeda nasibnya kalau tabelnya terhapus. Dengan <b>New table</b>, dataflow membuat tabelnya, dan membuatnya lagi kalau suatu hari dihapus orang. Dengan <b>Existing table</b>, dataflow tidak pernah membuatkan tabel. Kalau terhapus, kamu yang harus membuatnya kembali.</p>
<h3>Automatic settings: praktis, dengan satu akibat</h3>
<p>Minggu depan Dimas menambah kolom nomor telepon di query-nya. Ia menyimpan, menjalankan, dan kolom itu langsung muncul di tabel lakehouse. Tidak ada yang perlu diatur, karena untuk tabel baru <dfn>automatic settings</dfn> memang menyala. Isinya tiga perilaku:</p>
<ol>
<li>Isi tabel diganti seluruhnya di setiap refresh.</li>
<li>Pasangan kolom diurus otomatis. Kolom yang bertambah atau berubah tipe ikut menyesuaikan.</li>
<li>Supaya nomor dua bisa terjadi, tabelnya <b>dihapus dan dibuat ulang</b> di setiap refresh.</li>
</ol>
<p>Nomor tiga punya akibat. Kalau seseorang sudah menambahkan relationship (hubungan antartabel) atau measure (rumus hitungan) pada tabel itu, keduanya bisa ikut hilang. Untuk tabel mentah, tidak masalah. Untuk tabel yang sudah dipakai laporan, matikan saja.</p>
<p>Tujuan mana yang mendukungnya? Lakehouse dan Azure SQL Database pasti mendukung. Snowflake juga disebut mendukung oleh halaman utamanya, tapi satu halaman resmi lain belum mencantumkannya.</p>
<h3>Mengatur sendiri</h3>
<p>Matikan <b>Use automatic settings</b>, dan kamu bisa menentukan tiga hal: kolom mana yang ikut, tipe tiap kolom, dan cara menulisnya. Dua cara menulis dan akibatnya pada susunan kolom ada di bagian berikutnya.</p>
<h3>Dua rincian untuk tujuan Fabric</h3>
<ul>
<li><b>Menulis ke schema tertentu.</b> Secara bawaan kamu tidak melihat pilihan schema seperti <code>penjualan</code> atau <code>gudang</code>. Buka <b>Advanced options</b> di connection-nya, lalu nyalakan <b>Navigate using full hierarchy</b>. Ini berlaku untuk Lakehouse, Warehouse, dan SQL database. Kalau lewat gateway, butuh versi 3000.310 atau lebih baru.</li>
<li><b>Langsung bisa dikueri.</b> Sesudah menulis ke tabel lakehouse, dataflow juga memperbarui SQL analytics endpoint. Dimas tidak perlu menunggu untuk melihat hasilnya lewat T-SQL.</li>
</ul>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “schemas are not visible when you select the destination” mengarah ke Navigate using full hierarchy. “The dataflow must recreate the table if it is deleted” mengarah ke New table, bukan Existing table.</p></aside>`,
      ],
      cek: { q: "Dataflow menulis ke tabel customers lewat pilihan Existing table. Seseorang tidak sengaja menghapus tabel itu di lakehouse. Apa yang terjadi di refresh berikutnya?", opsi: [
        { t: "Tabelnya dibuat ulang, karena dataflow tahu susunan kolomnya dari query.", kenapa: "Itu perilaku New table. Dataflow memang tahu susunan kolomnya, tapi untuk Existing table ia tidak membuatkannya." },
        { t: "Datanya ditulis ke folder Files, sampai tabelnya tersedia lagi.", kenapa: "Dataflow tidak memindahkan tujuannya sendiri. Files dan Tables adalah dua tujuan yang kamu pilih." },
        { t: "Tabelnya tidak dibuat ulang, jadi harus kamu buat lagi lebih dulu.", benar: true, kenapa: "Betul. Untuk Existing table, dataflow tidak pernah membuat tabel, dalam keadaan apa pun." },
      ] },
      latihan: ["fabric-06-34"],
    },
    {
      title: "Rumus buatan Dimas hilang setiap pagi",
      topik: "Replace dan Append, dynamic schema dan fixed schema",
      cakup: ["2.1"],
      isi: [
        `<p>Dimas menambahkan dua measure dan satu relationship pada tabel <code>customers</code> hasil dataflow. Sorenya laporan jadi. Besok paginya semua tambahan itu hilang, padahal datanya benar. Ia memasangnya lagi, dan lusa hilang lagi.</p>
<p>Kamu sudah bisa menebak penyebabnya: automatic settings menghapus dan membuat ulang tabelnya di setiap refresh. Sekarang kita atur sendiri. Ada dua keputusan. Yang pertama, barisnya diapakan?</p>
<div class="tw"><table class="t"><thead><tr><th>Update method</th><th>Yang terjadi di setiap refresh</th></tr></thead><tbody>
<tr><td>Replace</td><td>Isi lama dibuang, diganti seluruh hasil query.</td></tr>
<tr><td>Append</td><td>Seluruh hasil query ditambahkan di bawah isi lama.</td></tr>
</tbody></table></div>
<p>Perhatikan kata <b>seluruh</b> di baris kedua. Kemarin query-nya menghasilkan 3 pelanggan. Hari ini ada satu pelanggan baru, jadi hasilnya 4. Berapa isi tabelnya setelah dua kali refresh?</p>
<details><summary>Lihat hitungannya</summary><p>Replace: 4 baris, benar. Append: 3 + 4 = 7 baris, karena tiga pelanggan lama ikut ditambahkan lagi. Append di dataflow tidak memilih sendiri mana yang baru. Kalau mau memakainya, query-nya harus sudah disaring supaya hanya menghasilkan baris baru.</p></details>
<p>KQL database dan Azure Data Explorer tidak mendukung Replace, jadi di sana pilihannya hanya Append.</p>
<h3>Keputusan kedua: susunan kolomnya boleh berubah?</h3>
<p>Pertanyaan ini hanya muncul untuk Replace. Dengan Append, susunan kolom tabel tujuan memang tidak bisa diubah.</p>
<p>Pilihan pertama bernama <dfn>dynamic schema</dfn>. Kalau susunan kolom hasil query berbeda dari tabelnya, tabel itu dihapus dan dibuat ulang mengikuti susunan yang baru. Pilihan kedua bernama <dfn>fixed schema</dfn>. Tabelnya dipertahankan, dan hanya baris-barisnya yang diganti:</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Dynamic schema</th><th>Fixed schema</th></tr></thead><tbody>
<tr><td>Kolom baru di query</td><td>Ikut masuk, setelah pasangan kolomnya kamu perbarui.</td><td>Ditolak. Penyimpanan dataflow gagal kalau susunannya tidak cocok dengan tabel.</td></tr>
<tr><td>Relationship dan measure di tabel</td><td>Bisa hilang, karena tabelnya bisa dibuat ulang.</td><td>Tetap ada.</td></tr>
<tr><td>Cocok untuk</td><td>Tabel yang susunannya masih sering berubah.</td><td>Tabel yang sudah dipakai laporan.</td></tr>
<tr><td>Warehouse sebagai tujuan</td><td>Tidak didukung.</td><td>Satu-satunya pilihan.</td></tr>
</tbody></table></div>
<p>Jadi obat untuk Dimas: matikan automatic settings, pilih <b>Replace</b>, lalu <b>fixed schema</b>. Datanya tetap baru setiap hari, dan measure-nya selamat.</p>
<h3>Satu tujuan untuk banyak query</h3>
<p>Kalau satu dataflow punya sepuluh query dengan tujuan yang sama, kamu bisa menetapkan satu <b>default destination</b>. Praktis, tapi cara menulisnya sudah dipatok dan tidak bisa diubah:</p>
<div class="tw"><table class="t"><thead><tr><th>Default destination</th><th>Update method</th><th>Susunan kolom</th></tr></thead><tbody>
<tr><td>Lakehouse</td><td>Replace</td><td>Dynamic schema</td></tr>
<tr><td>Warehouse</td><td>Append</td><td>Fixed schema</td></tr>
<tr><td>KQL database</td><td>Append</td><td>Fixed schema</td></tr>
</tbody></table></div>
<p>Baris kedua perlu diwaspadai. Default destination ke Warehouse memakai Append, jadi query yang membawa data lengkap akan menggandakan isinya di setiap refresh. Untuk tabel seperti itu, atur tujuannya per query.</p>
<h3>Kalau kebutuhannya begini, pilih itu</h3>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pilih</th></tr></thead><tbody>
<tr><td>Tabel mentah yang kolomnya masih sering bertambah</td><td>Automatic settings, atau Replace dengan dynamic schema.</td></tr>
<tr><td>Tabel yang sudah punya measure dan relationship</td><td>Replace dengan fixed schema.</td></tr>
<tr><td>Catatan harian, dan query-nya hanya menghasilkan baris hari itu</td><td>Append.</td></tr>
</tbody></table></div>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “relationships and measures must be preserved” mengarah ke fixed schema. “New columns must be added automatically” mengarah ke automatic settings. Dynamic schema juga menerima kolom baru, tapi pasangan kolomnya masih kamu perbarui sendiri. Menjaga measure dan menerima kolom baru tidak bisa didapat sekaligus.</p></aside>`,
      ],
      cek: { q: "Query di dataflow menghasilkan seluruh daftar produk, 3 baris. Update method-nya Append. Dataflow dijalankan tiap hari selama 5 hari, dan daftar produknya tidak berubah. Berapa isi tabelnya?", opsi: [
        { t: "3 baris, karena produk yang sama tidak ditambahkan dua kali.", kenapa: "Append tidak mencocokkan apa pun. Ia menambahkan semua hasil query, sama atau tidak." },
        { t: "5 baris, karena setiap refresh menambah satu catatan.", kenapa: "Yang ditambahkan bukan satu catatan per refresh, tapi seluruh hasil query. Hasil query-nya 3 baris." },
        { t: "15 baris, karena setiap refresh menambahkan ketiganya lagi.", benar: true, kenapa: "Betul. Lima kali tiga. Untuk daftar yang selalu lengkap, Replace yang tepat." },
      ] },
      latihan: ["fabric-06-36"],
    },
    {
      title: "Siapa yang membuat DataflowsStagingLakehouse?",
      topik: "Staging di Dataflow Gen2",
      cakup: ["2.1","1.16"],
      isi: [
        `<p>Saat memilih sumber data, Bayu melihat lakehouse bernama <code>DataflowsStagingLakehouse</code> di daftar. Anehnya, lakehouse itu tidak ada di halaman workspace, dan tidak ada yang merasa membuatnya. “Punya siapa ini? Boleh dihapus?”</p>
<p>Jangan. Itu milik sistem. Fabric membuatnya saat dataflow pertama di workspace dibuat, bersama satu item lagi bernama <code>DataflowsStagingWarehouse</code>. Keduanya disembunyikan dari halaman workspace, tapi kadang masih muncul di daftar pilihan seperti ini. Isinya jangan dibaca atau diubah langsung.</p>
<p>Untuk apa dibuat? Coba lihat pekerjaan dataflow Dimas. Ia membaca jutaan baris pesanan, menggabungkannya dengan daftar pelanggan, lalu menjumlahkan per kota. Kalau semuanya dikerjakan mesin dataflow di memori, prosesnya berat. Jadi dataflow menempuh jalan lain:</p>
<ol class="alur"><li>Baca sumber</li><li>Simpan sementara di lakehouse internal</li><li>Olah dengan mesin SQL Fabric</li><li>Tulis ke tujuan</li></ol>
<p>Penyimpanan sementara di langkah kedua disebut <dfn>staging Dataflow Gen2</dfn>, dan di layar tulisannya cuma Staging. Tempatnya lakehouse internal yang hanya bisa dipakai oleh dataflow. Itulah lakehouse yang ditemukan Bayu.</p>
<h3>Kata yang sama, benda yang berbeda</h3>
<p>Kamu sudah bertemu kata staging di Copy data activity. Idenya mirip, yaitu singgah dulu. Alasan dan tempatnya berbeda, dan soal ujian suka mencampurnya:</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Di Copy data activity</th><th>Di Dataflow Gen2</th></tr></thead><tbody>
<tr><td>Kenapa singgah</td><td>Tujuannya tidak bisa membaca sumber secara langsung.</td><td>Supaya pengolahannya memakai mesin SQL Fabric, yang sering lebih cepat daripada memori.</td></tr>
<tr><td>Tempatnya</td><td>Workspace atau External.</td><td>Lakehouse internal milik dataflow.</td></tr>
<tr><td>Menyalakannya</td><td>Enable staging di tab Settings.</td><td>Klik kanan query-nya, lalu <b>Enable staging</b>.</td></tr>
</tbody></table></div>
<h3>Menyala atau mati?</h3>
<p>Bawaannya tergantung tujuan query itu:</p>
<div class="tw"><table class="t"><thead><tr><th>Tujuan query</th><th>Staging</th></tr></thead><tbody>
<tr><td>Belum punya tujuan</td><td>Menyala, sesuai bawaannya.</td></tr>
<tr><td>Lakehouse, atau tujuan lain selain Warehouse</td><td>Dimatikan otomatis, supaya hasilnya langsung ditulis tanpa singgah. Kamu boleh menyalakannya lagi.</td></tr>
<tr><td>Warehouse</td><td><b>Wajib menyala.</b> Kalau mati, tujuannya tidak bisa diatur, dan kamu mendapat peringatan.</td></tr>
</tbody></table></div>
<p>Untuk Warehouse ada satu syarat lagi: warehouse itu harus berada di <b>workspace yang sama</b> dengan dataflow-nya. Dataflow di TokoKita-Dev tidak bisa menulis ke <code>wh_gold</code> yang ada di TokoKita-Prod.</p>
<h3>Kapan staging membantu, kapan memperlambat?</h3>
<div class="tw"><table class="t"><thead><tr><th>Keadaan query</th><th>Saran</th></tr></thead><tbody>
<tr><td>Datanya besar, lalu digabung atau dijumlahkan.</td><td>Nyalakan. Mesin SQL mengerjakan bagian beratnya.</td></tr>
<tr><td>Hasilnya dipakai oleh beberapa query lain, atau ditulis ke beberapa tujuan.</td><td>Nyalakan. Sumbernya cukup dibaca sekali.</td></tr>
<tr><td>Semua langkahnya sanggup dikerjakan database sumbernya sendiri, dan hasilnya hanya ditulis ke satu tempat.</td><td>Matikan. Singgah hanya menambah satu kali tulis.</td></tr>
</tbody></table></div>
<p>Kalau masih ragu, coba keduanya dan bandingkan lama refresh-nya. Ingat juga biayanya: data yang singgah memakan tempat di OneLake dan ikut ditagih. Setelah staging dimatikan dan dataflow-nya dijalankan lagi, sisa datanya dibersihkan otomatis sesudah 30 hari.</p>
<p>Lalu pertanyaan Bayu tadi, kapan boleh dihapus? Kalau dataflow terakhir di workspace itu sudah dihapus. Saat itu kedua item tadi baru muncul di halaman workspace, dan aman dibuang.</p>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> dataflow yang gagal diatur ke Warehouse mengarah ke dua pemeriksaan: staging menyala, dan workspace-nya sama. Kalau tujuannya Lakehouse dan prosesnya sederhana, mematikan staging adalah jawaban untuk “improve performance”.</p></aside>`,
      ],
      cek: { q: "Dataflow Dimas ada di TokoKita-Dev. Ia memilih wh_gold di TokoKita-Prod sebagai tujuan, dan staging-nya sudah menyala. Tetap tidak bisa. Kenapa?", opsi: [
        { t: "Warehouse hanya bisa diisi lewat pipeline atau T-SQL, bukan lewat dataflow.", kenapa: "Dataflow Gen2 mendukung Warehouse sebagai tujuan. Syaratnya ada dua, dan salah satunya belum terpenuhi." },
        { t: "Warehouse tujuannya harus berada di workspace yang sama dengan dataflow.", benar: true, kenapa: "Betul. Untuk Warehouse, staging wajib menyala dan workspace-nya harus sama." },
        { t: "Staging harus dimatikan dulu, karena Warehouse menerima data secara langsung.", kenapa: "Terbalik. Untuk Warehouse, staging justru wajib menyala." },
      ] },
      latihan: ["fabric-06-38"],
    },
    {
      title: "Langkahnya sama, urutannya beda: 20 detik lawan 14 menit",
      topik: "Query folding dan penanda di setiap langkah",
      cakup: ["2.1","1.16"],
      isi: [
        `<p>Kamu dan Dimas membuat dataflow yang sama. Sumbernya tabel <code>orders</code> di database toko, 4 juta baris. Yang dibutuhkan hanya pesanan November. Hasil kalian sama persis, tapi punyamu selesai dalam 20 detik dan punya Dimas 14 menit. Ini urutannya:</p>
<div class="tw"><table class="t"><thead><tr><th>Urutan</th><th>Punyamu</th><th>Punya Dimas</th></tr></thead><tbody>
<tr><td>1</td><td>Saring <code>order_date</code>, ambil November</td><td>Rapikan huruf di kolom <code>status</code></td></tr>
<tr><td>2</td><td>Pilih tiga kolom</td><td>Saring <code>order_date</code>, ambil November</td></tr>
<tr><td>3</td><td>Rapikan huruf di kolom <code>status</code></td><td>Pilih tiga kolom</td></tr>
</tbody></table></div>
<p>Dua langkah pertamamu bisa diterjemahkan menjadi kueri SQL. Jadi dataflow tidak menarik 4 juta baris. Ia menyuruh database yang bekerja:</p>
<pre class="sql"><code>SELECT order_id, status, total_amount
FROM dbo.orders
WHERE order_date &gt;= '2026-11-01' AND order_date &lt; '2026-12-01';</code></pre>
<p>Yang lewat jaringan cuma pesanan November dan tiga kolomnya. Merapikan huruf dikerjakan belakangan, pada baris yang sudah sedikit.</p>
<p>Di punya Dimas, langkah pertamanya memakai <code>Text.Proper</code>, fungsi yang membuat huruf awal setiap kata menjadi besar. Fungsi itu tidak punya terjemahan SQL. Begitu dataflow bertemu langkah yang tidak bisa diterjemahkan, langkah sesudahnya pada umumnya ikut dikerjakan di dataflow. Di sini akibatnya 4 juta baris ditarik dulu, baru disaring.</p>
<p>Kemampuan menerjemahkan langkah-langkah menjadi satu kueri yang dikerjakan sumbernya disebut <dfn>query folding</dfn>. Folding artinya melipat: tiga langkah dilipat menjadi satu kueri. Hasilnya ada tiga kemungkinan:</p>
<ul>
<li><b>Penuh.</b> Semua langkah dikerjakan sumber.</li>
<li><b>Sebagian.</b> Langkah-langkah awal dikerjakan sumber, sisanya oleh dataflow. Punyamu termasuk ini.</li>
<li><b>Tidak ada.</b> Semua data ditarik, dan dataflow mengerjakan semuanya.</li>
</ul>
<h3>Sumbernya harus bisa diajak bicara</h3>
<p>Folding hanya mungkin kalau sumbernya punya mesin kueri, misalnya SQL Server, Azure SQL Database, atau Warehouse. Berkas CSV dan Excel tidak punya. Tidak ada yang bisa disuruh menyaring di sana, jadi berkasnya selalu dibaca dulu.</p>
<h3>Membaca penandanya</h3>
<p>Di Power Query versi browser, setiap langkah punya ikon kecil. Ikon itu menjawab: sampai langkah ini, apakah masih bisa dilipat?</p>
<div class="tw"><table class="t"><thead><tr><th>Penanda</th><th>Artinya</th></tr></thead><tbody>
<tr><td>Folding</td><td>Sampai langkah ini semuanya dikerjakan sumber.</td></tr>
<tr><td>Not folding</td><td>Mulai langkah ini, ada yang dikerjakan di luar sumber.</td></tr>
<tr><td>Might fold</td><td>Mungkin dilipat, dan baru pasti saat dijalankan. Jarang muncul, biasanya untuk sumber ODBC atau OData.</td></tr>
<tr><td>Opaque</td><td>Tidak bisa disimpulkan, misalnya karena langkahnya memakai tabel tetap atau penghubung yang tidak memberi keterangan.</td></tr>
<tr><td>Unknown</td><td>Tidak diketahui, misalnya karena ada galat saat memeriksanya.</td></tr>
</tbody></table></div>
<p>Dimas tinggal mencari penanda Not folding yang pertama. Langkah itulah yang harus dipindah ke belakang. Ia juga bisa klik kanan sebuah langkah dan memilih <b>View data source query</b>, untuk melihat kueri yang dikirim ke sumber.</p>
<h3>Kebiasaan yang membantu</h3>
<ol>
<li>Saring baris paling awal.</li>
<li>Buang kolom yang tidak dipakai segera sesudahnya.</li>
<li>Taruh langkah yang tidak bisa diterjemahkan di bagian akhir.</li>
</ol>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “the filter is applied after all the rows are loaded” atau “push the work to the source” membicarakan query folding. Jawabannya biasanya memindahkan penyaringan ke langkah sebelum langkah yang merusak folding.</p></aside>`,
      ],
      cek: { q: "Sumbernya Azure SQL Database. Urutan langkahnya: pilih kolom, Text.Proper pada kolom kota, saring tanggal hari ini. Refresh-nya lambat. Perubahan apa yang paling membantu?", opsi: [
        { t: "Pindahkan penyaringan tanggal ke sebelum Text.Proper, supaya dikerjakan database.", benar: true, kenapa: "Betul. Penyaringan yang ditaruh sebelum langkah itu bisa ikut diterjemahkan, jadi hanya baris hari ini yang ditarik." },
        { t: "Pindahkan pemilihan kolom ke langkah terakhir, supaya semua kolom ikut tersaring.", kenapa: "Kolom yang tidak dipakai justru ikut ditarik lebih lama. Penyaringannya juga masih di belakang Text.Proper." },
        { t: "Ekspor tabelnya ke CSV dulu, supaya dataflow membaca berkas dan bukan database.", kenapa: "CSV tidak punya mesin kueri, jadi tidak ada langkah yang bisa dilipat sama sekali. Semua baris selalu ditarik." },
      ] },
      latihan: ["fabric-06-39"],
    },
    {
      title: "Dua puluh berkas besar, dan satu kolom hitungan yang menghalangi",
      topik: "Fast copy di Dataflow Gen2",
      cakup: ["2.1","1.16"],
      isi: [
        `<p>Pemasok lama mengirim riwayat harga: dua puluh berkas Parquet di ADLS Gen2, masing-masing 500 MB. Dimas menyatukannya di dataflow, membuang empat kolom, lalu menambah satu kolom hitungan bernama <code>diskon</code>. Refresh-nya hampir dua jam.</p>
<p>Biasanya dataflow memproses baris demi baris dengan mesin Power Query. Untuk memindahkan data sebesar ini, ada jalur lain. Dataflow meminjam mesin yang sama dengan Copy data activity, yang memang dibuat untuk memindahkan data dalam jumlah besar. Jalur ini disebut <dfn>fast copy</dfn>. Mesin itu cepat karena tugasnya sederhana, jadi pekerjaan yang boleh dititipkan kepadanya juga terbatas.</p>
<h3>Syaratnya</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang diperiksa</th><th>Sumber berkas</th><th>Sumber database</th></tr></thead><tbody>
<tr><td>Ukuran paling kecil</td><td>100 MB, berupa CSV atau Parquet di ADLS Gen2 atau Azure Blob Storage.</td><td>5 juta baris.</td></tr>
<tr><td>Langkah yang boleh ada</td><td>Hanya menyatukan berkas, memilih kolom, membuang kolom, mengganti nama kolom, dan mengubah tipe.</td><td>Langkah apa pun, asalkan semuanya bisa dilipat menjadi kueri ke sumber.</td></tr>
</tbody></table></div>
<p>Sekarang cocokkan dengan pekerjaan Dimas. Ukurannya lolos. Menyatukan berkas dan membuang kolom juga lolos. Yang menghalangi cuma satu, yaitu menambah kolom <code>diskon</code>.</p>
<h3>Pecah menjadi dua query</h3>
<p>Kolom <code>diskon</code> tidak perlu dibuang. Cukup dikerjakan sesudah datanya masuk ke Fabric:</p>
<ol class="alur"><li>Query 1: satukan dan buang kolom, lewat fast copy</li><li>Staging</li><li>Query 2: tambah kolom diskon</li><li>Tabel tujuan</li></ol>
<p>Query 1 hanya berisi langkah yang diizinkan, dan staging-nya menyala. Query 2 dibuat dengan klik kanan Query 1 lalu memilih <b>Reference</b>, artinya memakai hasil Query 1 sebagai sumber. Bagian yang berat lewat jalur cepat, dan perhitungannya dikerjakan mesin SQL Fabric.</p>
<p>Pola yang sama dipakai kalau tujuannya bukan lakehouse. Fast copy hanya bisa menulis <b>langsung ke Lakehouse</b>. Untuk tujuan lain, singgahkan dulu di staging, lalu biarkan query kedua yang menulis.</p>
<h3>Setelan dan tandanya</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang dicari</th><th>Letaknya</th></tr></thead><tbody>
<tr><td>Mengizinkan fast copy</td><td><b>Options</b>, tab <b>Scale</b>, pilihan <b>Allow use of fast copy connectors</b>. Bawaannya menyala.</td></tr>
<tr><td>Mewajibkannya untuk satu query</td><td>Klik kanan query, pilih <b>Require fast copy</b>. Batas ukuran paling kecil tidak berlaku lagi. Kalau ternyata ada langkah yang tidak didukung, refresh langsung dihentikan.</td></tr>
<tr><td>Memeriksa saat menyusun</td><td>Penanda di setiap langkah. Hijau berarti didukung, kuning berarti belum pasti, merah berarti tidak didukung.</td></tr>
<tr><td>Memeriksa sesudah jalan</td><td>Riwayat jalannya dataflow. Kolom Engine berisi CopyActivity kalau fast copy terpakai.</td></tr>
</tbody></table></div>
<p>Kenapa ada orang yang mau refresh-nya dihentikan? Supaya tahu lebih cepat. Lebih baik gagal di menit pertama daripada menunggu dua jam, lalu sadar bahwa jalur cepatnya tidak pernah terpakai.</p>
<h3>Batas lain</h3>
<ul>
<li>Sumber yang didukung: ADLS Gen2, Azure Blob Storage, Azure SQL Database, Lakehouse, PostgreSQL, SQL Server di kantor, Warehouse, Oracle, Snowflake, dan SQL database di Fabric.</li>
<li>Kalau lewat gateway, versinya harus 3000.214.2 atau lebih baru.</li>
<li>Fixed schema tidak didukung.</li>
<li>Menulis ke schema tertentu lewat Navigate using full hierarchy juga bermasalah. Satu halaman resmi menulis tidak didukung, halaman lain menulis mungkin tidak berjalan semestinya.</li>
</ul>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “large Parquet files” ditambah “the dataflow is slow” mengarah ke fast copy. Lalu periksa langkahnya. Kalau ada kolom hitungan, penggabungan, atau pengelompokan pada sumber berkas, jawabannya memecah menjadi dua query dengan staging.</p></aside>`,
      ],
      cek: { q: "Dataflow membaca CSV berukuran 2 GB dari ADLS Gen2, mengganti nama tiga kolom, lalu menjumlahkan penjualan per kota. Fast copy tidak terpakai. Apa yang diubah?", opsi: [
        { t: "Nyalakan Require fast copy, supaya penjumlahannya ikut dikerjakan mesin penyalin.", kenapa: "Setelan itu tidak menambah kemampuan mesinnya. Karena ada langkah yang tidak didukung, refresh-nya malah dihentikan." },
        { t: "Pecah berkasnya menjadi potongan di bawah 100 MB, supaya lebih ringan disalin.", kenapa: "Terbalik. Ukuran 100 MB adalah batas paling kecil supaya fast copy dipakai, bukan batas paling besar." },
        { t: "Pindahkan penjumlahannya ke query kedua yang membaca hasil query pertama.", benar: true, kenapa: "Betul. Query pertama tinggal berisi langkah yang diizinkan, jadi bisa lewat fast copy. Penjumlahannya menyusul dari staging." },
      ] },
      latihan: ["fabric-06-40"],
    },
    {
      title: "Memuat ulang tiga tahun data demi pesanan dua hari terakhir",
      topik: "Incremental refresh di Dataflow Gen2: bucket, setelan, dan syaratnya",
      cakup: ["2.1"],
      isi: [
        `<p>Dataflow riwayat pesanan berjalan 50 menit setiap malam, karena isinya tiga tahun dan update method-nya Replace. Padahal yang berubah biasanya cuma pesanan dua hari terakhir. Copy job sudah punya jawabannya, yaitu mencari baris yang berubah. Dataflow Gen2 memakai cara yang agak berbeda.</p>
<p>Ia membagi data menjadi keranjang waktu, misalnya satu keranjang per hari. Lalu ia hanya mengganti keranjang yang isinya berubah. Keranjang itu disebut <b>bucket</b>, dan seluruh caranya disebut <dfn>incremental refresh</dfn>. Coba kita jalankan pada enam pesanan yang sudah kamu kenal:</p>
<div class="tw"><table class="t"><thead><tr><th>Bucket (order_date)</th><th>Isinya</th><th>updated_at terbesar, refresh lalu</th><th>updated_at terbesar, sekarang</th></tr></thead><tbody>
<tr><td>2 November</td><td>1001, 1002</td><td>2026-11-02 13:25</td><td>2026-11-02 13:25</td></tr>
<tr><td>3 November</td><td>1003, 1004, 1005</td><td>2026-11-03 21:40</td><td>2026-11-04 11:05</td></tr>
<tr><td>4 November</td><td>1006</td><td>belum ada</td><td>2026-11-04 10:30</td></tr>
</tbody></table></div>
<p>Dua kolom dipakai untuk tugas berbeda. <code>order_date</code> menentukan sebuah baris masuk keranjang mana. <code>updated_at</code> menentukan apakah isi keranjang itu berubah. Tebak dulu, berapa baris yang diambil dari sumber?</p>
<details><summary>Lihat jawabannya</summary><p>Empat baris. Bucket 2 November dilewati, karena nilai terbesarnya sama. Bucket 3 November diambil <b>utuh</b>, tiga baris, walaupun yang berubah hanya 1005. Bucket 4 November baru, jadi diambil juga, satu baris.</p></details>
<p>Dengan watermark, yang terbawa hanya 2 baris. Di sini 4, tapi ada untungnya. Untuk setiap bucket yang berubah, isi lama di tujuan dihapus dulu, baru isi barunya ditulis. Jadi tidak perlu kolom kunci, dan hasilnya tidak dobel.</p>
<h3>Mengaturnya</h3>
<p>Klik kanan query-nya, pilih <b>Incremental refresh</b>, lalu isi:</p>
<div class="tw"><table class="t"><thead><tr><th>Setelan</th><th>Contoh isian</th><th>Artinya</th></tr></thead><tbody>
<tr><td>Choose a DateTime column to filter by</td><td><code>order_date</code></td><td>Kolom pembagi keranjang. Tipenya Date, DateTime, atau DateTimeZone.</td></tr>
<tr><td>Extract data from the past</td><td>30 days</td><td>Seberapa jauh ke belakang keranjangnya dibuat. Bisa dalam hari, minggu, bulan, kuartal, atau tahun.</td></tr>
<tr><td>Bucket size</td><td>Day</td><td>Besar satu keranjang.</td></tr>
<tr><td>Only extract new data when the maximum value in this column changes</td><td><code>updated_at</code></td><td>Kolom pendeteksi perubahan.</td></tr>
<tr><td>Only extract data for concluded periods</td><td>tidak dicentang</td><td>Kalau dicentang, periode yang belum selesai dilewati. Dengan keranjang bulanan, data Desember baru diambil di bulan Januari.</td></tr>
</tbody></table></div>
<p>Di bagian lanjutan ada <b>Require incremental refresh query to fully fold</b>. Biarkan menyala. Setelan ini memastikan penyaringan per keranjang benar-benar dikerjakan sumbernya. Kalau tidak, semua baris tetap ditarik dan kamu tidak menghemat apa pun.</p>
<h3>Hitung jumlah keranjangnya</h3>
<p>Batasnya 50 bucket untuk satu query, dan 150 untuk satu dataflow. Riwayat tiga tahun dengan keranjang harian berarti lebih dari 1.000 bucket, jelas ditolak. Dengan keranjang bulanan hanya 36. Kalau refresh-nya malah lebih lambat daripada sebelumnya, biasanya keranjangnya terlalu banyak dan terlalu kecil.</p>
<h3>Syarat dan larangan</h3>
<ul>
<li>Tujuannya Lakehouse, Warehouse, atau Azure SQL Database, dan diatur langsung di query-nya. Default destination tidak bisa dipakai. Untuk tujuan lain, buat query kedua yang membaca hasil staging. Sumbernya tetap hemat dibaca, tapi query kedua itu menulis ulang semuanya.</li>
<li>Update method-nya Replace, dengan fixed schema.</li>
<li>Atur tujuannya <b>sebelum</b> refresh pertama. Kalau menyusul, tujuan hanya berisi perubahan sejak refresh terakhir.</li>
<li>Pakai kolom berbeda untuk membagi dan mendeteksi. Kalau sama, baris yang pindah keranjang bisa muncul dua kali.</li>
<li>Data di luar rentang keranjang tidak disentuh. Data lama tidak hilang, tapi juga tidak diperbarui.</li>
</ul>
<p>Untuk tujuan lakehouse ada empat tambahan:</p>
<ul>
<li>Paling banyak 10 bucket dikerjakan bersamaan. Kalau bucket-nya lebih banyak, batasi jumlah yang berjalan bersamaan di pengaturan Scale.</li>
<li>Jangan biarkan alat lain menulis ke tabel yang sama. Matikan juga perapian dan pembersihan berkas lama (vacuum) di tabel itu. Keduanya bisa mengganggu catatan dataflow tentang berkas yang ia tulis.</li>
<li>Kalau tabelnya sudah berisi data dari rentang waktu yang sama, ia tidak bisa dialihkan ke incremental refresh.</li>
<li>Kalau lewat gateway, versinya minimal 3000.270.</li>
</ul>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “only refresh the data that changed” pada sebuah <b>dataflow</b> mengarah ke incremental refresh. Kalau setelannya ditolak, periksa jumlah bucket, fixed schema, dan apakah tujuannya diatur lewat default destination.</p></aside>`,
      ],
      cek: { q: "Kamu mengatur incremental refresh untuk data dua tahun terakhir dengan Bucket size Week. Setelannya ditolak. Perubahan mana yang menyelesaikannya tanpa mengurangi rentang data?", opsi: [
        { t: "Ganti Bucket size menjadi Day, supaya tiap keranjang lebih ringan.", kenapa: "Keranjangnya memang lebih ringan, tapi jumlahnya menjadi sekitar 730. Batasnya 50 per query." },
        { t: "Ganti Bucket size menjadi Month, supaya jumlah keranjangnya 24.", benar: true, kenapa: "Betul. Dua tahun dalam minggu lebih dari 100 keranjang. Dalam bulan hanya 24, di bawah batas 50." },
        { t: "Ganti update method menjadi Append, supaya keranjangnya tidak dihitung.", kenapa: "Incremental refresh hanya mendukung Replace, dan batas jumlah keranjang tetap berlaku." },
      ] },
      latihan: ["fabric-06-42"],
    },
    {
      title: "Dataflow-nya rajin, tapi mulai sebelum datanya datang",
      topik: "ELT: pipeline memanggil Dataflow Gen2, dan public parameters",
      cakup: ["1.16","2.8"],
      isi: [
        `<p>Dataflow pembersih pelanggan dijadwalkan pukul satu malam. Copy job yang membawa data mentahnya juga pukul satu malam. Kadang hasilnya benar, kadang masih data kemarin. Dua jadwal yang tidak saling tahu tidak bisa saling menunggu.</p>
<p>Obatnya sudah kamu kenal: satukan keduanya dalam pipeline, lalu sambung dengan garis On success.</p>
<ol class="alur"><li>Copy job: data mentah ke lh_bronze</li><li>Dataflow Gen2: rapikan ke lh_silver</li><li>Notebook: hitung ke wh_gold</li></ol>
<p>Susunan ini persis ELT dari <a href="#fabric-00">Bab 1</a>. Data mentah dimuat dulu apa adanya, baru diubah sesudahnya. Ada untungnya kalau aturan perapiannya ternyata salah. Kamu tinggal memperbaiki dataflow dan menjalankannya lagi dari data mentah, tanpa mengganggu database Sinta.</p>
<p>Jadi dataflow punya tiga cara dijalankan:</p>
<div class="tw"><table class="t"><thead><tr><th>Cara</th><th>Cocok kalau</th></tr></thead><tbody>
<tr><td>Manual, lewat Refresh now</td><td>Sedang mencoba, atau memperbaiki sesuatu sekali saja.</td></tr>
<tr><td>Jadwal milik dataflow</td><td>Dataflow berdiri sendiri. Ia mengambil data langsung dari sumber dan tidak menunggu siapa pun.</td></tr>
<tr><td>Dari pipeline, lewat Dataflow activity</td><td>Harus menunggu langkah lain, atau masih ada langkah sesudahnya.</td></tr>
</tbody></table></div>
<p>Mengatur <b>Dataflow activity</b> cukup dari tab Settings: pilih workspace dan dataflow-nya. Yang sering terlewat adalah izinnya. Orang yang menjalankan pipeline harus punya peran Member atau Admin di workspace tempat dataflow berada. Ia juga harus boleh memakai semua connection di dalam dataflow itu. Bisa membuka pipeline-nya saja tidak cukup.</p>
<h3>Satu dataflow untuk banyak keperluan</h3>
<p>Bu Ratna minta daftar pelanggan per kota: satu untuk Bandung, satu untuk Surabaya, satu untuk Medan. Langkahnya sama, yang berbeda cuma nama kotanya. Dimas nyaris menyalin dataflow-nya tiga kali.</p>
<p>Yang ia butuhkan adalah dataflow dengan <b>kotak isian</b> bernama <code>kota</code>, yang nilainya diberikan dari luar setiap kali dijalankan. Kemampuan ini disebut <dfn>public parameters</dfn>, dan masih preview per Desember 2026. Cara memasangnya:</p>
<ol>
<li>Di dataflow, buat isian <code>kota</code> dan pakai isian itu di langkah penyaringan.</li>
<li>Buka <b>Options</b>, bagian <b>Parameters</b>, lalu nyalakan <b>Enable parameters to be discovered and override for execution</b>.</li>
<li>Di pipeline, buka tab Settings pada Dataflow activity. Bagian <b>Dataflow parameters</b> menampilkan isian yang tersedia. Isi nilainya, misalnya Bandung.</li>
</ol>
<div class="tw"><table class="t"><thead><tr><th>Sifat isian</th><th>Kalau nilainya tidak diberikan</th><th>Bisa dijadwalkan atau dijalankan manual?</th></tr></thead><tbody>
<tr><td>Wajib, bertanda bintang</td><td>Run gagal.</td><td>Tidak. Hanya bisa dijalankan oleh sesuatu yang memberi nilainya, seperti pipeline.</td></tr>
<tr><td>Tidak wajib</td><td>Dipakai <b>Current value</b>, yaitu nilai yang tersimpan di dataflow.</td><td>Bisa, asalkan tidak ada satu pun isian yang wajib.</td></tr>
</tbody></table></div>
<h3>Yang tidak bisa dilakukan</h3>
<ul>
<li>Mengganti alamat sumber atau tujuan. Isian hanya memengaruhi langkah pengolahan, dan alamatnya tetap seperti saat dataflow dibuat.</li>
<li>Dipakai bersama incremental refresh.</li>
<li>Dipakai di Dataflow Gen2 jenis lama. Yang lama bisa disalin ke jenis baru lewat <b>Save as</b>.</li>
<li>Mengubah pasangan kolom di tujuan.</li>
<li>Melihat nilai yang dipakai lewat Monitor hub. Kalau perlu jejaknya, tulis nilainya sebagai kolom di hasil.</li>
</ul>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “the transformation must start only after the raw data has landed” mengarah ke pipeline yang memanggil dataflow. Kalau dataflow tidak bisa dijadwalkan padahal kemarin bisa, cari isian wajib yang baru ditambahkan.</p></aside>`,
      ],
      cek: { q: "Dimas menambahkan isian wajib bernama kota ke dataflow-nya dan menyalakan public parameters. Jadwal malamnya langsung tidak bisa dipakai. Apa yang harus ia lakukan supaya dataflow tetap jalan tiap malam?", opsi: [
        { t: "Menekan Refresh now setiap malam, lalu mengetik nama kotanya sendiri.", kenapa: "Dataflow dengan isian wajib juga tidak bisa dijalankan manual lewat Fabric." },
        { t: "Memindahkan jadwalnya ke jam lain, supaya tidak bentrok dengan Copy job.", kenapa: "Masalahnya bukan jam. Selama ada isian wajib, dataflow itu tidak bisa dijadwalkan sendiri." },
        { t: "Memanggilnya dari pipeline yang terjadwal, dan mengisi nilai kota di sana.", benar: true, kenapa: "Betul. Pipeline yang memberi nilainya di setiap run, dan pipeline itulah yang dijadwalkan." },
      ] },
      latihan: ["fabric-06-44"],
    },
    {
      title: "Satu permintaan Bu Ratna, dikerjakan dengan empat cara",
      topik: "Satu pekerjaan, empat cara: Copy job, pipeline, Dataflow Gen2, notebook",
      cakup: ["1.16","2.1"],
      isi: [
        `<p>Permintaannya satu kalimat: “Setiap malam, pesanan yang baru dan yang berubah harus masuk ke <code>orders_raw</code> di <code>lh_bronze</code>. Satu pesanan satu baris.” Malam ini yang berubah pesanan 1005 dan yang baru pesanan 1006. Hasil yang benar 6 baris dengan total Rp730.000.</p>
<p>Kamu penasaran, lalu mengerjakannya empat kali dengan empat alat. Semuanya berhasil dan angkanya sama. Yang berbeda adalah berapa banyak yang harus kamu susun dan rawat:</p>
<div class="tw"><table class="t"><thead><tr><th>Alat</th><th>Yang kamu susun</th><th>Dibaca malam ini</th><th>Yang harus kamu rawat</th></tr></thead><tbody>
<tr><td>Copy job</td><td>Pilih tabel, incremental copy dengan <code>updated_at</code>, Merge dengan kunci <code>order_id</code>, jadwal.</td><td>2 baris</td><td>Hampir tidak ada. Batasnya diingat sendiri.</td></tr>
<tr><td>Pipeline dengan Copy data activity</td><td>Tabel catatan batas, dua pembaca nilai, satu penyalin dengan Upsert, satu stored procedure, garis On success, jadwal.</td><td>2 baris</td><td>Tabel batas, stored procedure, dan empat activity.</td></tr>
<tr><td>Dataflow Gen2</td><td>Query ke tabel <code>orders</code>, tujuan dengan Replace dan fixed schema, incremental refresh per hari, jadwal.</td><td>4 baris, karena keranjang yang berubah diambil utuh</td><td>Rentang dan jumlah keranjang.</td></tr>
<tr><td>Notebook</td><td>Kode untuk membaca database, menyaring, menulis dengan <code>MERGE INTO</code> seperti di <a href="#fabric-03">Bab 4</a>, dan menyimpan batasnya.</td><td>2 baris</td><td>Seluruh kodenya, termasuk penanganan galat.</td></tr>
</tbody></table></div>
<p>Keempatnya bisa. Jadi pertanyaannya bukan “alat mana yang bisa?”, tapi “alat mana yang paling sedikit menyisakan pekerjaan untuk kebutuhan ini?” Untuk permintaan sesederhana ini jawabannya Copy job.</p>
<h3>Sekarang syaratnya berubah</h3>
<p>Permintaan di dunia nyata jarang berhenti di satu kalimat. Baca setiap tambahan di bawah, tebak alatnya, baru buka jawabannya. Setiap tambahan berdiri sendiri, dihitung dari permintaan awal.</p>
<details><summary>“Sesudah tersalin, jalankan notebook pembersih. Kalau gagal, kirim pesan ke Teams.”</summary><p><b>Pipeline.</b> Ada urutan dan ada tindakan saat gagal. Penyalinannya tidak perlu disusun ulang. Pipeline memanggil Copy job yang tadi sebagai langkah pertamanya.</p></details>
<details><summary>“Gabungkan dengan daftar kurir di Excel dan rapikan nama kotanya. Dimas yang akan merawatnya, dan ia tidak menulis Python.”</summary><p><b>Dataflow Gen2.</b> Dua sumber berbeda digabung dan dirapikan, oleh orang yang nyaman dengan Power Query. Copy job dan Copy data activity tidak sanggup menggabungkan dua sumber seperti ini.</p></details>
<details><summary>“Baca 80 juta ulasan pelanggan dan nilai masing-masing, senang atau kecewa, dengan pustaka Python.”</summary><p><b>Notebook.</b> Kata kuncinya pustaka Python. Tidak ada tombol untuk itu di alat yang lain, dan Spark membagi 80 juta baris ke banyak komputer.</p></details>
<details><summary>“Pesanan yang dihapus di aplikasi harus ikut hilang.”</summary><p><b>Tetap Copy job, tapi memakai CDC.</b> Kolom <code>updated_at</code> tidak bisa memberi tahu soal baris yang sudah tidak ada.</p></details>
<details><summary>“Bu Ratna mau melihat pesanan dalam hitungan detik, bukan besok pagi.”</summary><p><b>Bukan salah satu dari empat ini.</b> Penyalinan terjadwal selalu menunggu gilirannya. Untuk data yang mengalir terus, <a href="#fabric-01">Bab 2</a> sudah memperkenalkan Eventstream. Kalau yang diminta cuma salinan database yang hampir seketika, Mirroring juga pilihan. Itu kita bahas nanti, saat membandingkan cara membawa data ke OneLake.</p></details>
<h3>Yang bisa kamu bawa dari percobaan ini</h3>
<ul>
<li>Alat yang paling sederhana menang, selama semua syaratnya terpenuhi.</li>
<li>Satu kata tambahan di permintaan bisa menggeser jawabannya. Kata itulah yang dicari saat membaca soal.</li>
<li>Pipeline jarang menggantikan alat lain. Ia menyatukan alat-alat itu.</li>
</ul>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> saat dua pilihan sama-sama bisa, cari kalimat penentunya. “Minimize development effort” memenangkan yang paling sedikit disusun. “Minimize maintenance” memenangkan yang paling sedikit dirawat.</p></aside>`,
      ],
      cek: { q: "Tiap malam, sesudah data mentah pelanggan masuk ke lh_bronze, data itu harus digabung dengan daftar kurir di Excel dan dirapikan. Dimas yang merawat perapiannya. Ia terbiasa dengan Power Query dan tidak menulis Python. Susunan mana yang paling cocok?", opsi: [
        { t: "Satu Copy job yang membaca keduanya, karena itu alat paling sederhana.", kenapa: "Paling sederhana, tapi tidak memenuhi syarat. Copy job tidak menggabungkan dua sumber berbeda dan tidak merapikan isinya." },
        { t: "Pipeline yang memanggil Copy job, lalu Dataflow Gen2 buatan Dimas.", benar: true, kenapa: "Betul. Copy job membawa data mentah, dataflow merapikan setelah penyalinan berhasil, dan Dimas bisa merawat bagiannya." },
        { t: "Satu notebook yang menyalin dan merapikan, karena semuanya jadi satu tempat.", kenapa: "Bisa jalan, tapi Dimas tidak bisa merawat kode PySpark. Orang yang merawat ikut menentukan pilihan alat." },
      ] },
      latihan: ["fabric-06-46"],
    },
    {
      title: "Lima orang dengan lima keadaan: siapa memakai alat apa?",
      topik: "Tabel keputusan resmi: Copy activity, Copy job, Dataflow Gen2, Eventstream, Spark",
      cakup: ["1.16"],
      isi: [
        `<p>Microsoft punya tabel perbandingan resmi untuk alat pemasukan data, dan soal ujian banyak mengambil kata-kata dari sana. Isinya di bawah ini sudah ditulis ulang dengan bahasa biasa. Baca per baris, seperti berkenalan dengan lima orang:</p>
<div class="tw"><table class="t"><thead><tr><th>Alat</th><th>Pemakai dan keahliannya</th><th>Kode dan layarnya</th><th>Sumber dan tujuan</th><th>Perubahan yang sanggup</th></tr></thead><tbody>
<tr><td>Copy data activity di pipeline</td><td>Data engineer dan data integrator (orang yang menyambungkan sistem). ETL, SQL, JSON.</td><td>Tanpa kode atau sedikit kode. Panduan dan kanvas.</td><td>50 lebih sumber, 40 lebih tujuan.</td><td>Ringan: ubah tipe, cocokkan kolom, satukan atau pecah berkas.</td></tr>
<tr><td>Copy job</td><td>Business analyst, data integrator, dan data engineer. ETL, SQL, JSON.</td><td>Tanpa kode atau sedikit kode. Panduan dan kanvas.</td><td>50 lebih sumber, 40 lebih tujuan.</td><td>Ringan, sama dengan di atas.</td></tr>
<tr><td>Dataflow Gen2</td><td>Data engineer, data integrator, dan business analyst. ETL, M, SQL.</td><td>Tanpa kode atau sedikit kode. Power Query.</td><td>150 lebih sumber. Tujuannya antara lain Lakehouse, Azure SQL Database, dan Azure Data Explorer.</td><td>Ringan sampai rumit, dengan 300 lebih fungsi.</td></tr>
<tr><td>Eventstream</td><td>Data engineer, data scientist, dan data developer. SQL, JSON, sistem pesan.</td><td>Tanpa kode atau sedikit kode. Kanvas.</td><td>Sumbernya data yang mengalir: Kafka, sistem pesan, database dengan CDC. Tujuannya antara lain Eventhouse, Lakehouse, dan Activator.</td><td>Ringan.</td></tr>
<tr><td>Spark, lewat notebook atau Spark job definition</td><td>Data integrator dan data engineer. Python, Scala, Spark SQL, atau R.</td><td>Menulis kode.</td><td>Ratusan pustaka Spark.</td><td>Ringan sampai rumit.</td></tr>
</tbody></table></div>
<p>Satu baris dari tabel aslinya sengaja dipisah, yaitu soal volume. Eventstream ditulis cocok untuk volume menengah sampai besar. Empat yang lain ditulis cocok dari kecil sampai besar. Jadi kalimat “datanya besar” saja hampir tidak pernah cukup untuk menentukan jawaban.</p>
<p>Angka 150 di baris Dataflow Gen2 juga bukan satu-satunya yang akan kamu temui. Seperti di <a href="#fabric-01">Bab 2</a>, halaman Microsoft lain menulis lebih dari 200. Yang tetap: jumlahnya paling banyak di antara alat tanpa kode.</p>
<h3>Lima contoh dari panduan yang sama</h3>
<div class="tw"><table class="t"><thead><tr><th>Keadaannya</th><th>Kata petunjuknya</th><th>Pilihannya</th></tr></thead><tbody>
<tr><td>Leo memindahkan data mentah berukuran sangat besar dari banyak sumber ke lapisan bronze, terjadwal. Ia tidak menguasai Spark.</td><td>sangat besar, apa adanya, terjadwal, tanpa kode</td><td>Copy data activity di pipeline</td></tr>
<tr><td>Mary merapikan data di lakehouse, menerapkan aturan bisnis, lalu mengirimnya ke beberapa tujuan. Ia mahir Power Query, dan datanya kecil sampai menengah.</td><td>Power Query, aturan bisnis, beberapa tujuan</td><td>Dataflow Gen2</td></tr>
<tr><td>Prashant meneruskan kejadian dari aplikasi begitu terjadi, tanpa mengurus jadwal pengambilan.</td><td>begitu terjadi, tanpa jadwal, tanpa kode</td><td>Eventstream</td></tr>
<tr><td>Adam mengolah ulasan pelanggan yang sebagian berupa teks bebas, dengan Python atau Scala.</td><td>teks bebas, Python atau Scala</td><td>Spark</td></tr>
<tr><td>Rajesh menyalin beberapa tabel dari SQL Server kantor yang CDC-nya menyala ke Azure SQL Database. Ia mau panduan yang selesai dengan beberapa klik.</td><td>CDC, muatan awal lalu perubahan, panduan sederhana</td><td>Copy job</td></tr>
</tbody></table></div>
<h3>Empat pertanyaan untuk memutuskan</h3>
<ol>
<li><b>Datanya mengalir terus dan harus terlihat dalam hitungan detik?</b> Eventstream.</li>
<li><b>Isinya cukup disalin?</b> Copy job kalau berdiri sendiri. Copy data activity kalau butuh kendali rinci di tengah rangkaian.</li>
<li><b>Isinya harus diolah?</b> Dataflow Gen2 untuk tim yang tidak menulis kode. Notebook untuk tim yang menulis kode, atau kalau aturannya butuh pustaka khusus.</li>
<li><b>Ada lebih dari satu langkah yang berurutan?</b> Tambahkan pipeline untuk mengaturnya, apa pun jawaban nomor dua dan tiga.</li>
</ol>
<aside class="tips"><p>Untuk memasukkan data mentah ke bronze, dua halaman resmi menyarankan alat berbeda. Contoh Leo memakai Copy data activity. Panduan lain tentang pemindahan data menyarankan mulai dari Copy job. Keduanya masuk akal. Di soal, biarkan petunjuk tambahannya yang memutuskan, misalnya “as a step in an existing pipeline” atau “with the least configuration”.</p></aside>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> “Python library” atau “machine learning” mengarah ke notebook. “Business users who know Power Query” mengarah ke Dataflow Gen2. “Orchestrate”, “then”, dan “if it fails” mengarah ke pipeline.</p></aside>`,
      ],
      cek: { q: "Alat pencatat di gudang mengirim suhu ruangan setiap detik. Kepala gudang harus melihat kenaikan suhu dalam hitungan detik. Tidak ada yang menulis kode di timnya. Alat mana yang dipilih?", opsi: [
        { t: "Copy job dengan jadwal tiap menit, karena paling sedikit pengaturannya.", kenapa: "Jadwal tersering pun tetap menunggu gilirannya. Syaratnya hitungan detik, jadi penyalinan terjadwal gugur." },
        { t: "Notebook yang terus berjalan, karena Spark sanggup mengolah data mengalir.", kenapa: "Spark memang sanggup, tapi harus ditulis dengan kode. Tim ini tidak menulis kode." },
        { t: "Eventstream, karena datanya mengalir dan tidak perlu kode.", benar: true, kenapa: "Betul. Kejadian diteruskan begitu datang, dan semuanya diatur dari kanvas." },
      ] },
      latihan: ["fabric-06-47"],
    },
  ],
  perintah: [
    { kelompok: "Menyalin semuanya", bentuk: "TRUNCATE TABLE dbo.products;", arti: "Mengosongkan tabel tujuan sebelum diisi lagi. Ditulis di kotak pre-copy script." },
    { bentuk: "DELETE FROM dbo.orders_harian\nWHERE order_date = '2026-11-03';", arti: "Menghapus satu hari saja, supaya hari itu bisa dimuat ulang tanpa baris kembar." },
    { kelompok: "Menyalin yang berubah saja", bentuk: "CREATE TABLE dbo.watermark (\n    TableName      VARCHAR(255),\n    WatermarkValue DATETIME2(6));", arti: "Tabel kecil yang mengingat sampai waktu mana data sudah disalin." },
    { bentuk: "SELECT WatermarkValue FROM dbo.watermark WHERE TableName = 'orders'\nSELECT MAX(updated_at) AS NewWatermark FROM dbo.orders", arti: "Batas lama dan batas baru, masing-masing dibaca oleh satu activity Lookup." },
    { bentuk: "WHERE updated_at >  '2026-11-03 21:40'\n  AND updated_at <= '2026-11-04 11:05'", arti: "Hanya baris yang berubah di antara dua batas itu." },
    { bentuk: "UPDATE dbo.watermark\nSET WatermarkValue = @LastModifiedtime\nWHERE TableName = @TableName;", arti: "Menyimpan batas baru, sesudah penyalinannya berhasil." },
    { kelompok: "Mencatat perubahan di sumber", bentuk: "EXEC sys.sp_cdc_enable_db;\nEXEC sys.sp_cdc_enable_table\n    @source_schema = N'dbo', @source_name = N'customers',\n    @role_name = NULL, @supports_net_changes = 1;", arti: "Menyalakan change data capture di database SQL Server, lalu di satu tabelnya." },
    { kelompok: "Dataflow Gen2 (bahasa M)", bentuk: "Csv.Document(File, [Delimiter = \",\"])\nTable.PromoteHeaders(Source)", arti: "Membaca CSV, lalu memakai baris pertamanya sebagai nama kolom." },
    { bentuk: "Table.SelectRows(Judul, each [id] <> \"\")", arti: "Menyaring baris." },
    { bentuk: "Table.Distinct(Terisi, {\"id\"})", arti: "Menyisakan satu baris untuk setiap id." },
    { bentuk: "Table.TransformColumns(Unik, {{\"nama\", Text.Proper}})", arti: "Merapikan isi kolom. <code>Text.Proper</code> membuat huruf pertama setiap kata menjadi besar." },
    { bentuk: "Table.TransformColumnTypes(Rapi, {{\"tgl_daftar\", type date}})", arti: "Menetapkan tipe data kolom." },
    { kelompok: "Nama berkas", bentuk: "shipments_*.csv", arti: "Semua berkas yang namanya cocok. Tanda bintang mewakili huruf apa saja." },
  ],
  tsql: [],
  summary: [
    "Pipeline mengatur urutan dan memanggil alat lain; yang mengolah data tetap notebook, Dataflow Gen2, atau perintah SQL yang dipanggilnya.",
    "Connection menyimpan alamat dan cara masuk di satu tempat, punya daftar pemakai sendiri, dan dipakai dengan akun yang tersimpan di dalamnya.",
    "Sumber di jaringan kantor dibaca lewat on-premises data gateway, sedangkan sumber yang tertutup di virtual network Azure dibaca lewat virtual network data gateway yang dirawat Microsoft.",
    "Append menambahkan semua baris yang datang, Overwrite mengganti semuanya, dan Upsert mencocokkan baris lewat Key columns.",
    "Penyalinan ke Warehouse dari sumber yang bukan CSV atau Parquet di penyimpanan Azure harus lewat staging.",
    "Watermark memakai batas bawah dan batas atas, dan batas baru hanya disimpan kalau penyalinannya berhasil.",
    "Copy job mengingat batas setiap tabel sendiri, jadi ia pilihan pertama kalau pekerjaannya hanya menyalin banyak tabel.",
    "Watermark menangkap baris baru dan baris berubah, sedangkan CDC juga menangkap baris yang dihapus.",
    "Reset hanya menghapus ingatan Copy job tentang batasnya, sehingga tujuan harus dikosongkan dulu kalau update method-nya Append.",
    "Di Dataflow Gen2, fixed schema menjaga relationship dan measure, sedangkan automatic settings membuat ulang tabelnya di setiap refresh.",
    "Tujuan Warehouse di Dataflow Gen2 mewajibkan staging menyala dan workspace yang sama.",
    "Taruh penyaringan sebelum langkah yang merusak query folding, supaya database yang mengerjakannya dan hanya baris yang perlu yang ditarik.",
    "Fast copy hanya jalan untuk data besar dengan langkah yang terbatas; langkah lainnya dipindahkan ke query kedua.",
    "Incremental refresh mengganti keranjang waktu yang berubah secara utuh, dengan batas 50 keranjang per query dan 150 per dataflow.",
    "Pilih alat dari syaratnya: menyalin saja berarti Copy job, merapikan tanpa kode berarti Dataflow Gen2, pustaka Python berarti notebook, dan beberapa langkah berurutan berarti pipeline.",
  ],
  jebakan: [
    "Status Succeeded tidak menjamin semua baris sampai. Kalau fault tolerance menyala, baris yang bermasalah dilewati tanpa membuat run gagal.",
    "Overwrite di Copy data activity mengganti susunan kolom juga, bukan hanya isinya.",
    "Kolom partisi tidak boleh sama dengan Key columns untuk Upsert.",
    "Filter by last modified memakai UTC. Pukul 23.00 WIB ditulis 16.00.",
    "Menyimpan batas baru sebelum penyalinan berhasil membuat baris hilang tanpa pesan galat.",
    "Staging Workspace berhenti setelah 60 menit. Penyalinan yang lama harus memakai External.",
    "Baris dengan kolom penanda NULL tidak pernah terambil lagi setelah run pertama, apa pun pilihan yang dipakai.",
    "Mencampur tabel ber-CDC dan tanpa CDC dalam satu Copy job membuat semuanya diperlakukan sebagai watermark.",
    "Append di Dataflow Gen2 menambahkan seluruh hasil query, bukan hanya baris yang baru.",
    "Default destination ke Warehouse memakai Append, jadi query yang membawa data lengkap akan menggandakan isinya.",
    "Menekan Save di Dataflow Gen2 belum memindahkan data. Yang memindahkan adalah refresh.",
    "Dataflow dengan isian wajib tidak bisa dijadwalkan sendiri dan tidak bisa dijalankan manual. Panggil dari pipeline.",
  ],
  lanjut: [
    { judul: "Orchestrate processes and data movement with Microsoft Fabric", url: "https://learn.microsoft.com/en-us/training/modules/use-data-factory-pipelines-fabric/", menit: 59 },
    { judul: "Ingest Data with Dataflows Gen2 in Microsoft Fabric", url: "https://learn.microsoft.com/en-us/training/modules/use-dataflow-gen-2-fabric/", menit: 53 },
    { judul: "Ingest data with a pipeline in Microsoft Fabric", url: "https://microsoftlearning.github.io/mslearn-fabric/Instructions/Labs/04-ingest-pipeline.html", ket: "Butuh trial Fabric atau capacity. ±45 menit." },
    { judul: "Create and use Dataflows (Gen2) in Microsoft Fabric", url: "https://microsoftlearning.github.io/mslearn-fabric/Instructions/Labs/05-dataflows-gen2.html", ket: "Butuh trial Fabric atau capacity. ±30 menit." },
  ],
  sumber: [
    { judul: "Pipeline overview", url: "https://learn.microsoft.com/en-us/fabric/data-factory/pipeline-overview" },
    { judul: "Activity overview", url: "https://learn.microsoft.com/en-us/fabric/data-factory/activity-overview" },
    { judul: "Pipeline runs", url: "https://learn.microsoft.com/en-us/fabric/data-factory/pipeline-runs" },
    { judul: "Templates", url: "https://learn.microsoft.com/en-us/fabric/data-factory/templates" },
    { judul: "Data source management", url: "https://learn.microsoft.com/en-us/fabric/data-factory/data-source-management" },
    { judul: "Install an on-premises data gateway", url: "https://learn.microsoft.com/en-us/data-integration/gateway/service-gateway-install" },
    { judul: "What is an on-premises data gateway?", url: "https://learn.microsoft.com/en-us/data-integration/gateway/service-gateway-onprem" },
    { judul: "Access on-premises data sources in Data Factory", url: "https://learn.microsoft.com/en-us/fabric/data-factory/how-to-access-on-premises-data" },
    { judul: "What is a virtual network data gateway?", url: "https://learn.microsoft.com/en-us/data-integration/vnet/overview" },
    { judul: "Virtual network data gateway business model", url: "https://learn.microsoft.com/en-us/data-integration/vnet/data-gateway-business-model" },
    { judul: "How to copy data using copy activity", url: "https://learn.microsoft.com/en-us/fabric/data-factory/copy-data-activity" },
    { judul: "Configure Lakehouse in a copy activity", url: "https://learn.microsoft.com/en-us/fabric/data-factory/connector-lakehouse-copy-activity" },
    { judul: "Configure Azure SQL Database in a copy activity", url: "https://learn.microsoft.com/en-us/fabric/data-factory/connector-azure-sql-database-copy-activity" },
    { judul: "Configure Data Warehouse in a copy activity", url: "https://learn.microsoft.com/en-us/fabric/data-factory/connector-data-warehouse-copy-activity" },
    { judul: "Incrementally load data from Data Warehouse to Lakehouse", url: "https://learn.microsoft.com/en-us/fabric/data-factory/tutorial-incremental-copy-data-warehouse-lakehouse" },
    { judul: "What is Copy job in Data Factory?", url: "https://learn.microsoft.com/en-us/fabric/data-factory/what-is-copy-job" },
    { judul: "How to create a copy job", url: "https://learn.microsoft.com/en-us/fabric/data-factory/create-copy-job" },
    { judul: "Copy job activity", url: "https://learn.microsoft.com/en-us/fabric/data-factory/copy-job-activity" },
    { judul: "Supported connectors for Copy job", url: "https://learn.microsoft.com/en-us/fabric/data-factory/copy-job-connectors" },
    { judul: "Incremental copy in Copy job", url: "https://learn.microsoft.com/en-us/fabric/data-factory/incremental-copy-job" },
    { judul: "Change data capture (CDC) in Copy Job", url: "https://learn.microsoft.com/en-us/fabric/data-factory/cdc-copy-job" },
    { judul: "Change data capture from Azure SQL Database using Copy job", url: "https://learn.microsoft.com/en-us/fabric/data-factory/cdc-copy-job-azure-sql-database" },
    { judul: "Audit columns in Copy job", url: "https://learn.microsoft.com/en-us/fabric/data-factory/audit-columns-copy-job" },
    { judul: "Enable and disable change data capture (SQL Server)", url: "https://learn.microsoft.com/en-us/sql/relational-databases/track-changes/enable-and-disable-change-data-capture-sql-server" },
    { judul: "What is Dataflow Gen2?", url: "https://learn.microsoft.com/en-us/fabric/data-factory/dataflows-gen2-overview" },
    { judul: "Dataflow Gen2 with CI/CD and Git integration", url: "https://learn.microsoft.com/en-us/fabric/data-factory/dataflow-gen2-cicd-and-git-integration" },
    { judul: "Dataflow Gen2 data destinations and managed settings", url: "https://learn.microsoft.com/en-us/fabric/data-factory/dataflow-gen2-data-destinations-and-managed-settings" },
    { judul: "Data in Dataflow Gen2 staging", url: "https://learn.microsoft.com/en-us/fabric/data-factory/data-in-staging-items" },
    { judul: "Default destination in Dataflow Gen2", url: "https://learn.microsoft.com/en-us/fabric/data-factory/default-destination" },
    { judul: "Handle schema drift in Dataflow Gen2", url: "https://learn.microsoft.com/en-us/fabric/data-factory/how-to-handle-schema-drift" },
    { judul: "Fast copy in Dataflow Gen2", url: "https://learn.microsoft.com/en-us/fabric/data-factory/dataflows-gen2-fast-copy" },
    { judul: "Incremental refresh in Dataflow Gen2", url: "https://learn.microsoft.com/en-us/fabric/data-factory/dataflow-gen2-incremental-refresh" },
    { judul: "Use public parameters in Dataflow Gen2 (Preview)", url: "https://learn.microsoft.com/en-us/fabric/data-factory/dataflow-parameters" },
    { judul: "Dataflow activity", url: "https://learn.microsoft.com/en-us/fabric/data-factory/dataflow-activity" },
    { judul: "Understanding query evaluation and query folding in Power Query", url: "https://learn.microsoft.com/en-us/power-query/query-folding-basics" },
    { judul: "Query folding indicators in Power Query", url: "https://learn.microsoft.com/en-us/power-query/step-folding-indicators" },
    { judul: "Table.Distinct (Power Query M)", url: "https://learn.microsoft.com/en-us/powerquery-m/table-distinct" },
    { judul: "Table.SelectRows (Power Query M)", url: "https://learn.microsoft.com/en-us/powerquery-m/table-selectrows" },
    { judul: "Fabric decision guide: copy activity, dataflow, Eventstream, or Spark", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-pipeline-dataflow-spark" },
    { judul: "Data movement decision guide", url: "https://learn.microsoft.com/en-us/fabric/data-factory/decision-guide-data-movement" },
    { judul: "Understand Dataflows Gen2 (training)", url: "https://learn.microsoft.com/en-us/training/modules/use-dataflow-gen-2-fabric/2-dataflows-gen-2" },
  ],
  drills,
};
