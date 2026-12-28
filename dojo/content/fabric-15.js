// Bagian Fabric, dibuat dari bab persiapan ujian DP-700 yang faktanya diperiksa ke dokumentasi resmi pada 28 Des 2026. Daftar halaman resminya ada di sumber.
import { drills } from "./soal/fabric-15.js";

export default {
  id: "fabric-15",
  part: "fabric",
  title: "Memantau dan alert",
  topik: "Melacak kemacetan dari laporan ke sumber, Lineage view dan impact analysis, Monitor hub, Run history dan activity run pipeline, Memantau Copy job dan Dataflow Gen2, Monitor replication pada mirrored database",
  lead: "Semua sudah terbangun: data diambil, diolah, dimodelkan, diamankan, dan dipindahkan ke Prod. Sekarang datang hari-hari biasa.",
  pembuka: `<p>Semua sudah terbangun: data diambil, diolah, dimodelkan, diamankan, dan dipindahkan ke Prod. Sekarang datang hari-hari biasa. Ada malam ketika sesuatu gagal, dan ada pagi ketika Bu Ratna menemukannya lebih dulu daripada kamu.</p>
<p>Bab ini disusun menurut pertanyaan yang benar-benar diajukan orang. Tadi malam jalan atau tidak? Kenapa lama? Datanya sudah sampai mana? Siapa yang menghabiskan capacity? Bagaimana supaya aku diberi tahu? Untuk tiap tempat memantau, kita lihat juga apa yang tidak ia tunjukkan.</p>`,
  minutes: 70,
  goals: [
    "Melacak data basi dari laporan mundur sampai sumber, dan memakai peta aliran data untuk tahu siapa yang terdampak.",
    "Memilih layar yang tepat untuk status, baris yang masuk, dan lama tiap langkah di tiap jenis item.",
    "Membaca catatan aplikasi Spark dan menemukan kueri yang lambat di warehouse maupun eventhouse.",
    "Menjelaskan kenapa semantic model bisa basi atau jadwalnya mati, dan apa yang diperiksa.",
    "Memilih cara pemberitahuan yang tepat untuk tiap kebutuhan.",
    "Menghitung pemakaian capacity yang dicicil dan menebak apa yang ditolak saat kelebihan.",
  ],
  terms: [
    { term: "lineage view", def: "Peta di workspace yang menunjukkan aliran data antar item: dari mana datang dan ke mana pergi." },
    { term: "run history", def: "Catatan setiap kali sebuah item dijalankan: kapan, hasilnya, dan rinciannya." },
    { term: "activity run", def: "Catatan satu activity di dalam satu kali jalan pipeline." },
    { term: "rerun", def: "Menjalankan ulang run yang sudah ada: seluruhnya, dari activity yang gagal, atau dari activity pilihan." },
    { term: "data insights", def: "Grafik angka lalu lintas untuk node yang dipilih di Eventstream." },
    { term: "runtime logs", def: "Pesan warning, error, dan information dari sebuah node di Eventstream." },
    { term: "Spark UI", def: "Halaman bawaan Spark yang menunjukkan job, stage, task, dan executor sebuah aplikasi yang sedang jalan." },
    { term: "Spark history server", def: "Spark UI untuk aplikasi yang sudah selesai." },
    { term: "driver log", def: "Catatan teks dari program driver sebuah aplikasi Spark." },
    { term: "executor log", def: "Catatan teks dari satu executor." },
    { term: "Spark advisor", def: "Penasihat bawaan notebook yang menampilkan info, warning, dan error saat kode Spark berjalan." },
    { term: "query insights", def: "View di skema queryinsights yang menyimpan riwayat kueri warehouse dan SQL analytics endpoint selama 30 hari." },
    { term: "DMV", def: "Dynamic management view: view bawaan yang menunjukkan sambungan, sesi, dan permintaan yang sedang aktif." },
    { term: "refresh history", def: "Daftar percobaan refresh sebuah semantic model, dengan status, waktu, dan error." },
    { term: "framing", def: "Pembaruan ringan pada model Direct Lake: memperbarui penunjuk ke berkas Delta terbaru tanpa menyalin data." },
    { term: "DirectQuery fallback", def: "Pengalihan kueri Direct Lake on SQL menjadi DirectQuery saat berkas tidak bisa dibaca langsung." },
    { term: "alert", def: "Pemberitahuan otomatis saat sesuatu terjadi." },
    { term: "rule", def: "Aturan di Activator: kalau kejadian dan syaratnya cocok, lakukan sebuah aksi." },
    { term: "Fabric events", def: "Kejadian yang dipancarkan Fabric sendiri, yang bisa dipakai memicu aksi." },
    { term: "job events", def: "Fabric events tentang job sebuah item: dibuat, berubah status, sukses, atau gagal." },
    { term: "OneLake events", def: "Fabric events tentang berkas dan folder di OneLake: dibuat, dihapus, diganti nama." },
    { term: "workspace monitoring", def: "Pengiriman log item-item sebuah workspace ke KQL database supaya bisa dikueri." },
    { term: "interactive operation", def: "Pekerjaan yang ditunggu pengguna, seperti membuka laporan. Biayanya dicicil 5 sampai 64 menit." },
    { term: "background operation", def: "Pekerjaan seperti refresh, notebook, atau pipeline. Biayanya dicicil 24 jam." },
    { term: "bursting", def: "Sebuah pekerjaan boleh memakai CU melebihi ukuran capacity supaya cepat selesai." },
    { term: "smoothing", def: "Pemakaian CU dibagi rata ke potongan waktu ke depan." },
    { term: "throttling", def: "Capacity menunda atau menolak permintaan karena jatah masa depan terlalu banyak terpakai." },
  ],
  introduces: [],
  sections: [
    {
      title: "Laporan Bu Ratna masih menampilkan data kemarin",
      topik: "Melacak kemacetan dari laporan ke sumber",
      cakup: ["3.1","3.2"],
      isi: [
        `<p>Selasa, 3 November 2026, pukul 07.40. Bu Ratna mengirim pesan: "Di laporan, penjualan hari ini masih kosong. Kemarin sore ada, pagi ini tidak bertambah." Lima menit kemudian Dimas menambahkan: "Order 1005 punya Budi belum kelihatan."</p>
<p>Reaksi pertama banyak orang adalah membuka notebook dan membaca kodenya. Tahan dulu. Data di laporan sudah melewati beberapa pemberhentian, dan kodemu cuma salah satunya. Kalau sumbernya saja belum mengirim, kode sebagus apa pun tidak menolong.</p>
<h3>Jalan mundur, satu pemberhentian sekali</h3>
<p>Mulai dari yang dilihat Bu Ratna, lalu mundur. Di setiap pemberhentian, ajukan satu pertanyaan saja.</p>
<ol class="alur"><li>Laporan</li><li>Semantic model</li><li>Tabel gold</li><li>Silver dan bronze</li><li>Sumber</li></ol>
<div class="tw"><table class="t"><thead><tr><th>Pemberhentian</th><th>Pertanyaan</th><th>Contoh di TokoKita</th></tr></thead><tbody>
<tr><td>Laporan dan semantic model</td><td>Modelnya sudah memuat data terbaru?</td><td>Refresh terakhir pukul 02.00, sebelum data baru masuk</td></tr>
<tr><td>Tabel gold</td><td>Barisnya sudah ada di tabel?</td><td>Order 1005 tidak ada di tabel penjualan</td></tr>
<tr><td>Transformasi (pengolahan)</td><td>Notebook atau kueri semalam jalan?</td><td>Notebook pembersih gagal pukul 01.20</td></tr>
<tr><td>Ingestion (pengambilan)</td><td>Data dari sumber sudah masuk bronze?</td><td>Copy selesai, tetapi hanya 3 baris</td></tr>
<tr><td>Sumber</td><td>Datanya memang sudah ada di sana?</td><td>Order itu baru tersimpan di aplikasi toko Sinta lima menit lalu</td></tr>
</tbody></table></div>
<p>Begitu kamu menemukan pemberhentian pertama yang datanya <b>sudah benar</b>, masalahnya ada di antara titik itu dan titik sesudahnya. Contoh: bronze sudah berisi order 1005 tetapi gold belum. Berarti cari di pengolahan, bukan di pengambilan data.</p>
<h3>Lima pertanyaan yang akan kamu jawab di bab ini</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang ditanyakan orang</th><th>Yang sebenarnya kamu cari</th></tr></thead><tbody>
<tr><td>"Tadi malam jalan atau tidak?"</td><td>Status dan jam dari tiap pekerjaan</td></tr>
<tr><td>"Kenapa lama?"</td><td>Lama tiap langkah, dan apakah menunggu giliran</td></tr>
<tr><td>"Datanya sudah sampai mana?"</td><td>Jumlah baris yang masuk dan jam masuk terakhir</td></tr>
<tr><td>"Siapa yang menghabiskan capacity?"</td><td>Pemakaian tiap item pada capacity</td></tr>
<tr><td>"Bisa aku diberi tahu sebelum Bu Ratna?"</td><td>Pemberitahuan otomatis</td></tr>
</tbody></table></div>
<p>Hampir semua layar pemantauan hanya menjawab sebagian. Jadi untuk tiap tempat, kita selalu cek empat hal: apa yang terlihat, apa yang tidak terlihat, berapa lama riwayatnya disimpan, dan siapa yang boleh membukanya. Kalau halaman resmi Microsoft tidak menyebut angkanya, di bab ini kutulis begitu, bukan kutebak.</p>
<h3>Contoh penelusuran pagi ini</h3>
<p>Kamu membuka satu per satu dan mencatat jamnya. Catatan kecil seperti ini sering sudah cukup untuk menjawab Bu Ratna.</p>
<div class="tw"><table class="t"><thead><tr><th>Jam dicek</th><th>Yang dilihat</th><th>Kesimpulan</th></tr></thead><tbody>
<tr><td>07.42</td><td>Model terakhir di-refresh 02.00, berhasil</td><td>Model jalan, tetapi isinya sebatas jam 02.00</td></tr>
<tr><td>07.44</td><td>Tabel gold berhenti di order 1002</td><td>Gold belum lengkap</td></tr>
<tr><td>07.47</td><td>Tabel bronze berisi sampai order 1005</td><td>Sumber dan pengambilan aman</td></tr>
<tr><td>07.50</td><td>Notebook pembersih berstatus gagal</td><td>Ini titik putusnya</td></tr>
</tbody></table></div>
<p>Jawabanmu ke Bu Ratna jadi pendek dan jelas: "Datanya sudah masuk, pengolahannya yang gagal semalam. Sedang kubereskan."</p>
<aside class="soal"><p><b>Di soal ujian.</b> <b>Di soal</b>, perhatikan gejalanya. <i>The report shows stale data</i> (data laporan basi) tidak otomatis berarti refresh gagal. Jawaban yang baik memeriksa urutannya: sumber, pengambilan, pengolahan, lalu model.</p></aside>
<details class="lanjut"><summary>Siapa saja dan data apa yang dipakai di bagian Fabric</summary>
<p>TokoKita di bagian ini menjual kopi, teh, dan bahan minuman. Datanya sengaja kecil supaya setiap angka bisa kamu hitung sendiri, jadi berbeda dengan database TokoKita yang kamu query di bab-bab SQL. Kode di bagian ini dibaca, bukan dijalankan di halaman, karena butuh Fabric.</p>
<ul><li><b>Bu Ratna</b>: pemilik toko, bertanya soal angka penjualan.</li><li><b>Dimas</b>: analis yang membuat laporan.</li><li><b>Sinta</b>: mengurus aplikasi toko dan databasenya.</li><li><b>Bayu</b>: admin Fabric di kantor.</li></ul>
<div class="tw"><table class="t"><tr><th>order_id</th><th>customer_id</th><th>order_date</th><th>status</th><th class="num">total_amount</th></tr>
<tr><td>1001</td><td>C01</td><td>2026-11-02</td><td>paid</td><td class="num">170.000</td></tr><tr><td>1002</td><td>C02</td><td>2026-11-02</td><td>paid</td><td class="num">30.000</td></tr><tr><td>1003</td><td>C01</td><td>2026-11-03</td><td>cancelled</td><td class="num">45.000</td></tr><tr><td>1004</td><td>C03</td><td>2026-11-03</td><td>paid</td><td class="num">255.000</td></tr><tr><td>1005</td><td>C02</td><td>2026-11-03</td><td>pending</td><td class="num">85.000</td></tr></table></div>
<p>Pelanggan: C01 Andi (Bandung), C02 Budi (Surabaya), C03 Citra (Medan). Produk: K01 Kopi Gayo 85.000, K02 Teh Melati 30.000, K03 Gula Aren 45.000.</p></details>`,
      ],
      cek: { q: "Tabel bronze sudah berisi order 1005, tabel gold belum. Di mana kamu mencari lebih dulu?", opsi: [
        { t: "Di aplikasi sumber milik Sinta", kenapa: "Order itu sudah sampai bronze, jadi sumber sudah mengirim." },
        { t: "Di pekerjaan pengolahan antara bronze dan gold", benar: true, kenapa: "Titik terakhir yang benar adalah bronze, jadi putusnya ada sesudahnya." },
        { t: "Di jadwal refresh milik semantic model", kenapa: "Model membaca gold. Gold sendiri belum berisi barisnya." },
      ] },
      latihan: ["fabric-15-01"],
    },
    {
      title: "Tabel ini dipakai siapa saja, dan datanya datang dari mana?",
      topik: "Lineage view dan impact analysis",
      cakup: ["3.2"],
      isi: [
        `<p>Kamu sudah tahu cara jalan mundur. Tapi bagaimana kalau kamu belum hafal rantainya? Misalnya workspace TokoKita-Prod berisi 30 item dan kamu baru dua minggu di sana.</p>
<p>Fabric menggambar peta itu untukmu. Namanya <b>lineage view</b>, artinya tampilan asal-usul data: kotak untuk tiap item, garis untuk aliran data. Peta ini ada otomatis di setiap workspace, tidak perlu dipasang.</p>
<h3>Apa yang terlihat, dan apa yang tidak</h3>
<div class="tw"><table class="t"><thead><tr><th>Hal</th><th>Lineage view</th></tr></thead><tbody>
<tr><td>Terlihat</td><td>Semua item di workspace ini, koneksi antarnya, dan sumber di hulu yang berada di luar workspace, sejauh satu tingkat</td></tr>
<tr><td>Tidak terlihat</td><td>Item di hilir yang ada di workspace lain</td></tr>
<tr><td>Siapa boleh membuka</td><td>Semua peran workspace. Viewer tidak melihat sumber data</td></tr>
<tr><td>Riwayat</td><td>Ini peta keadaan sekarang, bukan catatan run. Jam dan status dilihat di tempat lain</td></tr>
</tbody></table></div>
<p>"Hulu" artinya arah asal data. "Hilir" arah pemakainya. Contoh satu baris: untuk lakehouse lh_silver, lh_bronze ada di hulu dan semantic model penjualan ada di hilir.</p>
<h3>Sebelum mengubah, lihat dulu siapa yang kena</h3>
<p>Sinta bilang kolom status pada order akan ganti nama. Kamu ingin tahu apa saja yang rusak kalau lakehouse itu diubah. Untuk ini ada <b>impact analysis</b> (analisis dampak), yang menampilkan daftar item di hilir, termasuk yang di workspace lain.</p>
<ol>
<li>Buka dari kartu item di lineage view, atau dari bagian Lineage di halaman detail item.</li>
<li>Pilih tab anak langsung atau semua item di hilir.</li>
<li>Item yang tidak boleh kamu akses muncul sebagai <b>Limited access</b>. Kamu tahu ada yang terdampak, tetapi tidak bisa melihat isinya.</li>
<li>Tombol <b>Notify contacts</b> mengirim email ke daftar kontak semua workspace terdampak, termasuk workspace yang tidak bisa kamu buka.</li>
</ol>
<p>Impact analysis butuh izin Write (mengubah) pada item itu. Jadi Viewer yang cuma ingin tahu tidak bisa membukanya.</p>
<p>Contoh pemakaian. Kamu membuka lineage view TokoKita-Prod dan mengikuti garis mundur dari laporan penjualan: semantic model, wh_gold, lh_silver, lh_bronze, lalu satu sumber di luar workspace. Sekarang kamu tahu urutan pemberhentian yang harus dicek, tanpa bertanya ke siapa pun.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> <b>Jangan tertukar.</b> Lineage view cukup untuk bertanya "data ini dari mana?". Untuk "siapa di workspace lain yang akan rusak?", pakai impact analysis.</p></aside>
<aside class="soal"><p><b>Di soal ujian:</b> <i>identify downstream items in other workspaces</i> mengarah ke impact analysis. <i>A user with the Viewer role cannot see the data source</i> adalah perilaku lineage view yang wajar, bukan bug.</p></aside>`,
      ],
      cek: { q: "Kamu mau tahu laporan di workspace lain yang memakai lakehouse-mu. Apa yang kamu buka?", opsi: [
        { t: "Lineage view di workspace lakehouse itu", kenapa: "Item hilir di workspace lain tidak digambar di sana." },
        { t: "Riwayat run pipeline yang mengisinya", kenapa: "Itu cerita tentang pengisian, bukan tentang pemakai." },
        { t: "Impact analysis pada item lakehouse itu", benar: true, kenapa: "Analisis dampak mendaftar item hilir lintas workspace." },
      ] },
      latihan: ["fabric-15-02"],
    },
    {
      title: "Tadi malam jalan atau tidak? Buka satu daftar dulu",
      topik: "Monitor hub",
      cakup: ["3.1","3.2"],
      isi: [
        `<p>Pukul 07.50. Kamu punya sebelas pekerjaan malam. Membukanya satu per satu terlalu lama. Kamu butuh satu daftar yang menjawab: mana yang hijau, mana yang merah, jam berapa.</p>
<p>Daftar itu sudah kamu kenal namanya: <b>Monitor hub</b>, tombol Monitor di sisi kiri Fabric. Tampilan barunya berstatus (preview per Desember 2026), dan tampilan lama tetap ada. Tampilan baru punya halaman Job runs, Applications, Capacity and cost, Agents, dan Alerts. Untuk pertanyaan pagi ini, buka <b>Job runs</b>.</p>
<h3>Cara membacanya</h3>
<p>Satu baris adalah satu kali jalan. Status yang mungkin ada lima.</p>
<div class="tw"><table class="t"><thead><tr><th>Status</th><th>Artinya untukmu</th></tr></thead><tbody>
<tr><td>Queued or not started</td><td>Belum mulai. Menunggu giliran atau belum dipicu</td></tr>
<tr><td>In progress</td><td>Sedang jalan</td></tr>
<tr><td>Succeeded</td><td>Selesai tanpa gagal di tingkat job</td></tr>
<tr><td>Failed</td><td>Gagal</td></tr>
<tr><td>Canceled</td><td>Dibatalkan sebelum selesai</td></tr>
</tbody></table></div>
<p>Urutan yang enak dipakai setiap pagi:</p>
<ol>
<li>Pilih rentang waktu, misalnya 24 jam terakhir.</li>
<li>Saring berdasarkan Status = Failed. Saringan lain: Item type dan Workspace.</li>
<li>Klik barisnya. Panel detail berisi siapa yang menjalankan, riwayat run item itu, grafik Gantt (batang waktu), dan tombol Open detail page.</li>
<li>Halaman tidak memperbarui dirinya sendiri. Tekan <b>Reload</b>.</li>
</ol>
<p>Satu jebakan kecil: kotak pencarian kata kunci hanya memeriksa baris yang sudah dimuat di halaman itu. Saringan tidak punya batasan ini. Contoh: notebook yang gagal ada di halaman berikutnya, jadi pencarian bilang kosong. Saring saja.</p>
<h3>Apa yang tidak dijawab Monitor hub</h3>
<div class="tw"><table class="t"><thead><tr><th>Hal</th><th>Monitor hub</th></tr></thead><tbody>
<tr><td>Terlihat</td><td>Status, jam, dan jenis item: pipeline, notebook, Dataflow Gen2, Copy job, Spark job definition, semantic model, lakehouse, dan lain-lain</td></tr>
<tr><td>Tidak terlihat</td><td>Item yang tidak boleh kamu lihat, dan rincian per baris data. Dataflow Gen1 juga tidak termasuk</td></tr>
<tr><td>Riwayat</td><td>Halaman praktik pemantauan Spark menyebut 30 hari dan 100 aktivitas terbaru</td></tr>
<tr><td>Siapa boleh membuka</td><td>Setiap pengguna Fabric, tetapi isinya terbatas pada item yang izin lihatnya ia punya</td></tr>
</tbody></table></div>
<p>Kalau Bayu (admin Fabric) dan kamu membuka Monitor hub yang sama, daftar kalian bisa berbeda. Itu bukan error. Izin kalian berbeda.</p>
<aside class="tips"><p>Ada juga Operations agent (preview per Desember 2026) yang bisa menyelidiki run pipeline yang gagal. Ia membantu membaca, tetapi keputusannya tetap di tanganmu.</p></aside>
<h3>Kalau kebutuhannya begini, buka itu</h3>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Tempat yang cocok</th></tr></thead><tbody>
<tr><td>Melihat banyak item sekaligus pagi ini</td><td>Monitor hub, halaman Job runs</td></tr>
<tr><td>Melihat tiap langkah di satu pipeline</td><td>Riwayat jalan pipeline itu</td></tr>
<tr><td>Diberi tahu tanpa membuka apa pun</td><td>Pemberitahuan otomatis, dibahas di belakang bab ini</td></tr>
<tr><td>Menganalisis kejadian berminggu-minggu dengan kueri</td><td>Log yang bisa dikueri, juga dibahas nanti</td></tr>
</tbody></table></div>
<aside class="soal"><p><b>Di soal ujian:</b> <i>view the status of activities across multiple workspaces</i> (status banyak item sekaligus) mengarah ke Monitor hub. Kalau soalnya meminta data lebih dari 30 hari atau analisis dengan kueri, itu bukan tugasnya.</p></aside>`,
      ],
      cek: { q: "Kamu mengetik nama notebook di kotak pencarian Job runs dan hasilnya kosong, padahal kamu yakin ia jalan. Kenapa bisa?", opsi: [
        { t: "Notebook tidak pernah tampil di Monitor hub", kenapa: "Notebook termasuk item yang didukung." },
        { t: "Pencarian hanya memeriksa baris yang sudah dimuat", benar: true, kenapa: "Gunakan saringan, yang tidak punya batasan itu." },
        { t: "Riwayat Monitor hub terhapus setiap pagi", kenapa: "Tidak ada penghapusan harian seperti itu." },
      ] },
      latihan: ["fabric-15-04"],
    },
    {
      title: "Pipeline bilang Succeeded, tetapi datanya tidak ada",
      topik: "Run history dan activity run pipeline",
      cakup: ["3.1","3.2"],
      isi: [
        `<p>Pipeline malam TokoKita punya tiga langkah: salin order, salin pengiriman, kirim ringkasan. Pukul 07.55 kamu melihat statusnya hijau. Tabel pengiriman tetap kosong. Bagaimana bisa?</p>
<p>Setiap kali pipeline jalan, Fabric menyimpan catatannya. Kumpulan catatan itu disebut <dfn>run history</dfn> (riwayat jalan). Di dalam satu catatan, tiap activity punya baris sendiri yang disebut <dfn>activity run</dfn>. Contoh satu baris: satu run pipeline hari ini berisi tiga activity run.</p>
<h3>Cara membukanya</h3>
<p>Langkah di bawah memakai tampilan Monitor hub yang lama. Di tampilan baru (preview per Desember 2026) letak tombolnya bisa beda.</p>
<ol>
<li>Di workspace, klik titik tiga pada pipeline, lalu View run history, lalu Go to monitor.</li>
<li>Pilih run yang mau dilihat. Muncul diagram, run ID, status, dan error.</li>
<li>Baca daftar activity. Tautan Input dan Output menunjukkan apa yang diterima dan dihasilkan tiap activity.</li>
<li>Lihat Duration breakdown untuk tahu bagian mana yang makan waktu. Ada juga tampilan Gantt.</li>
</ol>
<p>Daftar activity bisa disaring menurut status atau kata kunci (nama, jenis, activity run ID), dan diekspor ke CSV. Kalau lebih dari 2.000 activity run, tekan Load more.</p>
<h3>Kenapa hijau padahal ada yang merah</h3>
<p>Status pipeline bisa <b>Succeeded</b> walaupun satu activity gagal. Ini terjadi kalau kegagalan itu "ditampung": misalnya activity sesudahnya terhubung lewat dependency condition On failure atau On completion, sehingga alurnya tetap dianggap tuntas. Modul resmi Microsoft menyarankan memeriksa status tiap activity, bukan hanya status pipeline.</p>
<div class="tw"><table class="t"><thead><tr><th>Activity</th><th>Status</th><th>Durasi</th></tr></thead><tbody>
<tr><td>Salin order</td><td>Succeeded</td><td>1 menit 10 detik</td></tr>
<tr><td>Salin pengiriman</td><td>Failed</td><td>12 menit</td></tr>
<tr><td>Kirim ringkasan (jalan On completion)</td><td>Succeeded</td><td>5 detik</td></tr>
</tbody></table></div>
<p>Yang kedua gagal, dan juga paling lama. Di situlah kamu membaca errornya. Memperbaikinya urusan lain. Di sini cukup temukan.</p>
<h3>Menjalankan lagi</h3>
<p><dfn>Rerun</dfn> artinya menjalankan ulang run yang sudah ada. Ada tiga pilihan: seluruh pipeline, mulai dari activity yang gagal, atau mulai dari activity yang kamu pilih. Contoh: salin order sudah benar, jadi mulai dari activity yang gagal. Order tidak perlu disalin dua kali.</p>
<div class="tw"><table class="t"><thead><tr><th>Hal</th><th>Run history pipeline</th></tr></thead><tbody>
<tr><td>Terlihat</td><td>Tiap activity, input, output, durasi, error. Ada juga kolom Upstream run dan Downstream runs untuk pipeline yang saling memanggil</td></tr>
<tr><td>Tidak terlihat</td><td>Isi tabel tujuan. Hijau tidak menjamin datanya benar</td></tr>
<tr><td>Riwayat</td><td>Halaman resminya tidak menyebut angka khusus untuk pipeline</td></tr>
<tr><td>Siapa boleh membuka</td><td>Halaman itu tidak merinci peran. Yang jelas, di Monitor hub kamu hanya melihat item yang boleh kamu lihat</td></tr>
</tbody></table></div>
<p>Membaca durasi juga menjawab "kenapa lama?". Misalkan semalam seluruh pipeline makan 14 menit, padahal biasanya 3 menit. Dari tabel di atas, 12 menit ada di salin pengiriman. Kamu tidak perlu memeriksa dua activity lainnya. Bandingkan juga dengan run kemarin. Angka hari ini baru terasa aneh kalau kamu tahu angka biasanya.</p>
<aside class="soal"><p><b>Di soal ujian:</b> <i>the pipeline succeeded but the data is missing</i> mengarah ke pemeriksaan activity run. <i>Avoid rerunning activities that already succeeded</i> berarti rerun dari activity yang gagal.</p></aside>`,
      ],
      cek: { q: "Dua activity pertama sukses, yang ketiga gagal. Kamu tidak mau menyalin ulang data. Pilihan rerun mana?", opsi: [
        { t: "Rerun mulai dari activity yang gagal", benar: true, kenapa: "Activity yang sudah sukses tidak diulang." },
        { t: "Rerun seluruh pipeline dari awal", kenapa: "Semua salinan dijalankan lagi, termasuk yang sudah berhasil." },
        { t: "Menunggu jadwal besok malam", kenapa: "Laporan hari ini tetap basi." },
      ] },
      latihan: ["fabric-15-07"],
    },
    {
      title: "Berapa baris yang benar-benar masuk?",
      topik: "Memantau Copy job dan Dataflow Gen2",
      cakup: ["3.1","3.2"],
      isi: [
        `<p>Dimas bertanya: "Kemarin ada lima order. Yang masuk ke Fabric berapa?" Status hijau tidak menjawab itu. Kamu butuh angka.</p>
<h3>Copy job</h3>
<p>Buka Copy job, lalu lihat panel di bawahnya, atau buka dari Monitor hub. Di tingkat job ada Status, Rows read (baris dibaca), Rows written (baris ditulis), dan Throughput (kecepatan salin). Menu More memberi Copy Job Run ID, nomor yang kamu kirim kalau minta bantuan.</p>
<p>Untuk tiap tabel, rinciannya lebih banyak:</p>
<ul>
<li>status, baris atau berkas yang dibaca dan ditulis, ukuran data, durasi, jam mulai dan selesai;</li>
<li>jenis load: full (semua) atau incremental (hanya yang baru);</li>
<li>batas bawah dan batas atas watermark, khusus incremental;</li>
<li>baris disisipkan, diubah, dan dihapus, khusus tujuan lakehouse di Fabric.</li>
</ul>
<aside class="tips"><p><b>Angka yang bisa mengecoh.</b> Rows read dan Rows written menghitung baris yang disisipkan, dihapus, dan diubah di sumber. Kalau sumbernya lakehouse, satu kali update (mengubah baris) dihitung 2 baris: nilai lama dan nilai baru. Jadi 6 baris terbaca bisa berarti hanya 3 update.</p></aside>
<p>Contoh membaca incremental: batas bawah 2026-11-02 23.59, batas atas 2026-11-03 23.59, baris ditulis 3. Artinya job mengambil perubahan di antara dua titik itu, yaitu order 1003, 1004, dan 1005.</p>
<h3>Dataflow Gen2</h3>
<p>Di workspace, klik titik tiga pada dataflow, lalu <b>Recent runs</b>. Tiap run punya jam mulai, status, durasi, dan jenis. Buka satu run untuk rinciannya: jam selesai, Request ID, Session ID, Dataflow ID, daftar Tables (tabel yang dimuat ke staging), dan daftar Activities (baris dan byte yang dibaca serta ditulis).</p>
<div class="tw"><table class="t"><thead><tr><th>Yang kamu cari</th><th>Tempatnya</th></tr></thead><tbody>
<tr><td>Daftar run terakhir</td><td>Recent runs. Tampilan memuat sampai 50 refresh atau 6 bulan, mana yang tercapai lebih dulu</td></tr>
<tr><td>Riwayat lebih panjang</td><td>OneLake menyimpan sampai 250 refresh atau 6 bulan</td></tr>
<tr><td>Jumlah baris dan byte yang diproses untuk banyak run</td><td>Unduh daftar run sebagai CSV</td></tr>
<tr><td>Jejak mesin Power Query saat error sulit</td><td>Detailed logs (berkas ZIP), tersedia beberapa menit setelah refresh, disimpan sampai 28 hari, minimal peran Viewer</td></tr>
</tbody></table></div>
<p>Kalau dataflow memakai gateway, log gateway-nya butuh persetujuan admin untuk diagnostik gateway. Di daftar item workspace, kolom Status menunjukkan hasil refresh dan simpan terakhir. Tanda seru merah berarti ada yang gagal.</p>
<div class="tw"><table class="t"><thead><tr><th>Hal</th><th>Copy job</th><th>Dataflow Gen2</th></tr></thead><tbody>
<tr><td>Tidak terlihat</td><td>Apakah isinya benar menurut bisnis</td><td>Hal yang sama, plus detail lebih dari 28 hari di detailed logs</td></tr>
<tr><td>Riwayat</td><td>Halaman resminya tidak menyebut angka</td><td>50 di layar, 250 di OneLake, atau 6 bulan</td></tr>
</tbody></table></div>
<aside class="soal"><p><b>Di soal ujian:</b> <i>number of rows read and written per table</i> mengarah ke panel Copy job. <i>download the list of recent runs to see rows processed</i> mengarah ke CSV di Dataflow Gen2.</p></aside>`,
      ],
      cek: { q: "Auditor minta daftar refresh sebuah dataflow tiga bulan lalu, yang sudah tidak muncul di layar Recent runs. Apa penjelasan yang tepat?", opsi: [
        { t: "Riwayat dihapus begitu lewat dari 28 hari", kenapa: "28 hari adalah batas detailed logs, bukan daftar run." },
        { t: "Layar memuat 50 terakhir, OneLake menyimpan sampai 250", benar: true, kenapa: "Run lama bisa tidak tampil di layar tetapi masih tersimpan." },
        { t: "Riwayat hanya ada selama semantic model aktif", kenapa: "Riwayat dataflow tidak bergantung pada semantic model." },
      ] },
      latihan: ["fabric-15-08"],
    },
    {
      title: "Data dari database sumber sudah sampai mana?",
      topik: "Monitor replication pada mirrored database",
      cakup: ["3.1"],
      isi: [
        `<p>Sinta menambahkan order 1005 di database aplikasi. Database itu dicerminkan ke Fabric dengan Mirroring, jadi tidak ada pipeline yang bisa kamu buka. Ke mana melihatnya?</p>
<p>Ke mirrored database itu sendiri, bagian <b>Monitor replication</b>. Di atas ada status seluruh database, di bawahnya satu baris per tabel.</p>
<div class="tw"><table class="t"><thead><tr><th>Status</th><th>Artinya</th></tr></thead><tbody>
<tr><td>Running</td><td>Replikasi berjalan</td></tr>
<tr><td>Running with warning</td><td>Masih jalan, ada error sementara atau tidak fatal</td></tr>
<tr><td>Stopping / Stopped</td><td>Replikasi dihentikan</td></tr>
<tr><td>Failed</td><td>Error fatal, tidak bisa pulih sendiri</td></tr>
<tr><td>Paused</td><td>Terjadi saat capacity Fabric dijeda lalu dinyalakan lagi</td></tr>
</tbody></table></div>
<p>Status tingkat database dan tingkat tabel memakai nama yang mirip. Satu hal yang perlu kamu tahu: halaman resmi tidak seragam. Halaman umum pemantauan mirroring menulis <b>Failed</b>. Halaman pemantauan mirroring untuk SQL database dan tutorial Azure SQL Managed Instance menulis <b>Error</b> untuk keadaan yang sama, dan halaman SQL database menambahkan <b>NotSupported</b> di tingkat tabel (ada fitur yang tidak didukung, biasanya tipe data). Jangan kaget kalau layar dan dokumen memakai kata yang berbeda.</p>
<h3>Dua angka yang sering salah dibaca</h3>
<ul>
<li><b>Rows replicated</b> menghitung semua kejadian yang diteruskan, termasuk sisip, ubah, dan hapus. Contoh: order 1005 disisipkan lalu diubah dua kali. Angkanya naik 3, padahal barisnya tetap satu.</li>
<li><b>Last completed</b> adalah waktu terakhir tabel cermin itu disegarkan dari sumber. Kalau kosong, tabel belum pernah dicerminkan.</li>
</ul>
<p>Jadi untuk pertanyaan "sudah sampai mana?", lihat Last completed. Untuk "berapa baris di tabel?", hitung dengan kueri. Jangan pakai Rows replicated.</p>
<h3>Kalau berhenti gara-gara capacity</h3>
<p>Kalau capacity dijeda, mirroring ikut berhenti. Setelah capacity dinyalakan lagi, statusnya Paused dan kamu harus memilih <b>Resume replication</b>. Jeda yang lama bisa membuat datanya disalin ulang dari awal. Kalau capacity sedang direm karena kelebihan beban, jawabannya menunggu.</p>
<div class="tw"><table class="t"><thead><tr><th>Hal</th><th>Monitor replication</th></tr></thead><tbody>
<tr><td>Terlihat</td><td>Status, jumlah kejadian per tabel, waktu terakhir selesai, peringatan seperti tipe data yang tidak didukung</td></tr>
<tr><td>Tidak terlihat</td><td>Isi baris, dan grafik latensi per batch. Latensi ada di log workspace (dibahas nanti) pada tabel MirroredDatabaseTableExecution, kolom ReplicatorBatchLatency dalam detik</td></tr>
<tr><td>Riwayat dan peran</td><td>Halaman pemantauan itu tidak menyebut masa simpan maupun peran minimal</td></tr>
</tbody></table></div>
<h3>Satu contoh dari pagi ini</h3>
<p>Kamu membuka Monitor replication pukul 08.05. Status database: Running. Tabel orders: Running, Last completed 07.58. Tabel customers: Running with warning.</p>
<p>Bacaannya begini. Orders sudah disegarkan tujuh menit lalu, jadi kalau order 1005 tersimpan di sumber sebelum 07.58, ia seharusnya sudah ada. Customers perlu dibuka pesan peringatannya, tetapi tabel lain tidak terganggu. Kamu tidak perlu menghentikan seluruh mirroring hanya karena satu tabel memberi peringatan.</p>
<aside class="soal"><p><b>Di soal ujian:</b> gejala <i>mirroring stopped after the capacity was paused and resumed</i> diselesaikan dengan melanjutkan replikasi, bukan membuat ulang mirrored database.</p></aside>`,
      ],
      cek: { q: "Tabel order di sumber berisi 5 baris, tetapi Rows replicated menunjukkan 9. Apa penjelasan yang paling masuk akal?", opsi: [
        { t: "Ada 4 baris ganda yang harus dihapus", kenapa: "Angka itu bukan jumlah baris di tabel." },
        { t: "Ada 4 kejadian ubah atau hapus yang ikut terhitung", benar: true, kenapa: "Setiap sisip, ubah, dan hapus dihitung, jadi angkanya bisa melebihi jumlah baris." },
        { t: "Mirroring sedang menyalin tabel lain ke sini", kenapa: "Hitungannya per tabel, jadi salinan tabel lain tidak masuk ke angka ini." },
      ] },
      latihan: ["fabric-15-10"],
    },
    {
      title: "Klik pengunjung masuk terus, tetapi tabelnya diam",
      topik: "Data insights dan runtime logs Eventstream",
      cakup: ["3.1"],
      isi: [
        `<p>Aplikasi toko mengirim web_events: view, add_to_cart, purchase. Sejak pukul 10.00 tabel di kqldb_web tidak bertambah. Apakah pengirimnya berhenti, atau macet di tengah?</p>
<p>Eventstream menjawab itu lewat dua layar di kanvasnya. Pilih satu node (kotak di kanvas), lalu lihat bagian bawah. <dfn>Data insights</dfn> adalah grafik angka untuk node itu. <dfn>Runtime logs</dfn> adalah daftar pesan kejadian node itu, bertingkat warning, error, atau information.</p>
<h3>Angkanya tergantung node yang kamu pilih</h3>
<div class="tw"><table class="t"><thead><tr><th>Node yang dipilih</th><th>Metrik di data insights</th></tr></thead><tbody>
<tr><td>Node eventstream (kotak tengah)</td><td>IncomingMessages, OutgoingMessages, IncomingBytes, OutgoingBytes</td></tr>
<tr><td>Azure Event Hubs, IoT Hub, lakehouse, eventhouse (pengolahan sebelum ingestion), derived stream, Activator</td><td>Input events, Input event bytes, Output events, Backlogged input events, Runtime errors, Data conversion errors, Deserialization errors, Watermark delay (detik)</td></tr>
<tr><td>Sumber streaming connector: Kafka, Kinesis, Service Bus, berbagai CDC, MQTT, dan lainnya</td><td>Source Outgoing Events, Source Incoming Events, Connector Errors Logged, Connector Processing Errors, Connector Processing Failures, Connector Events Skipped</td></tr>
</tbody></table></div>
<p>Arti tiga angka yang paling sering dipakai:</p>
<ul>
<li><b>Backlogged input events</b>: event yang sudah datang tetapi belum selesai diolah. Kalau terus naik, pengolahan lebih lambat daripada pengiriman.</li>
<li><b>Deserialization errors</b>: event yang tidak bisa dibaca bentuknya, misalnya JSON terpotong.</li>
<li><b>Watermark delay</b>: seberapa jauh pengolahan tertinggal di belakang, dalam detik.</li>
</ul>
<h3>Cara membaca satu kejadian</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang kamu lihat</th><th>Artinya</th></tr></thead><tbody>
<tr><td>IncomingMessages di node eventstream 0 sejak 10.00</td><td>Tidak ada yang masuk. Cek pengirim atau sumbernya</td></tr>
<tr><td>Input events tinggi, Output events 0, Data conversion errors naik</td><td>Data datang, tetapi gagal diubah tipenya</td></tr>
<tr><td>Input dan Output wajar, Backlogged naik terus</td><td>Jalan, tetapi makin tertinggal</td></tr>
</tbody></table></div>
<p>Runtime logs tersedia untuk Event Hubs, IoT Hub, sumber streaming connector, lakehouse, eventhouse mode pengolahan, dan Activator. Kamu bisa menyaring dengan kata kunci, tingkat keparahan, atau jenis, lalu Refresh.</p>
<p>Untuk melihat semua ini, cukup peran <b>Viewer</b> ke atas di workspace. Yang tidak disebut halamannya: berapa lama metrik dan log disimpan. Yang tidak terlihat: apakah isi event-nya benar menurut bisnis.</p>
<p>Kembali ke kejadian jam 10.00. Kamu pilih node eventstream: IncomingMessages tetap ramai, jadi aplikasi toko masih mengirim. Kamu pindah ke node eventhouse: Input events ada, Output events turun ke nol, Deserialization errors naik. Artinya event datang, tetapi bentuknya tidak bisa dibaca. Sekarang kamu tahu harus bertanya ke Sinta: apakah format pesan aplikasi berubah pukul 10.00? Kalau butuh isi pesannya, buka runtime logs node itu.</p>
<aside class="soal"><p><b>Di soal ujian:</b> pertanyaan tentang <i>incoming versus outgoing bytes for the eventstream itself</i> dijawab data insights pada node eventstream. <i>error messages with severity</i> dijawab runtime logs.</p></aside>`,
      ],
      cek: { q: "Kamu ingin membaca pesan warning dan error dari sumber Kafka di Eventstream. Yang mana?", opsi: [
        { t: "Grafik data insights pada node eventstream", kenapa: "Itu angka lalu lintas, bukan pesan." },
        { t: "Runtime logs pada node sumber Kafka itu", benar: true, kenapa: "Pesan bertingkat ada di runtime logs node tersebut." },
        { t: "Panel Monitor replication milik Kafka", kenapa: "Panel itu milik mirrored database." },
      ] },
      latihan: ["fabric-15-12"],
    },
    {
      title: "Gudang event-nya sehat atau tidak?",
      topik: "System overview Eventhouse",
      cakup: ["3.1"],
      isi: [
        `<p>Data event sudah keluar dari Eventstream. Sekarang ia harus mendarat di eventhouse eh_tokokita. Pertanyaanmu: apakah gudangnya hidup, seberapa penuh, dan siapa yang membuatnya sibuk?</p>
<p>Buka eventhouse, lalu lihat <b>System overview</b>. Ini papan ringkasan satu eventhouse untuk semua database di dalamnya.</p>
<h3>Yang dibaca lebih dulu: running state</h3>
<div class="tw"><table class="t"><thead><tr><th>Running state</th><th>Artinya</th></tr></thead><tbody>
<tr><td>Running</td><td>Normal</td></tr>
<tr><td>Maintenance</td><td>Sementara tidak bisa dipakai. Coba muat ulang nanti</td></tr>
<tr><td>Missing capacity</td><td>Tidak bisa dipakai karena capacity sudah mencapai batasnya (kena rem)</td></tr>
<tr><td>Suspended capacity</td><td>Capacity-nya ditangguhkan. Minta capacity admin menyalakannya</td></tr>
<tr><td>Unknown</td><td>Keadaannya tidak diketahui</td></tr>
</tbody></table></div>
<p>Contoh satu baris: Suspended capacity berarti jangan cari kesalahan di kueri dulu, urus capacity-nya.</p>
<h3>Isi papan lainnya</h3>
<ul>
<li>Ukuran penyimpanan: asli, terkompresi, dan premium. Juga dirinci per database.</li>
<li>Aktivitas dalam menit per aplikasi: lima teratas, sisanya digabung jadi Other.</li>
<li>Baris yang masuk (ingestion).</li>
<li>10 database yang paling banyak dikueri: jumlah kueri, error, durasi, cache miss (data yang diminta tidak ada di memori cepat).</li>
<li>10 database yang paling banyak menerima data: baris dan error.</li>
<li>5 pengguna teratas, perubahan skema, dan temuan advisor (saran otomatis, misalnya lonjakan aktivitas).</li>
</ul>
<aside class="tips"><p><b>Batas penting.</b> Untuk error saat memasukkan data, halaman resmi menulis bahwa saat ini hanya sebagian error ingestion yang dilaporkan. Jadi angka error nol bukan bukti bahwa semua data masuk. Cocokkan jumlah baris di tabel dengan jumlah yang dikirim.</p></aside>
<div class="tw"><table class="t"><thead><tr><th>Hal</th><th>System overview</th></tr></thead><tbody>
<tr><td>Terlihat</td><td>Keadaan, ukuran, aktivitas, pengguna, ringkasan per database</td></tr>
<tr><td>Tidak terlihat</td><td>Teks tiap kueri (itu urusan bagian berikutnya) dan semua error ingestion</td></tr>
<tr><td>Riwayat dan peran</td><td>Halaman itu tidak menyebut angka masa simpan maupun peran minimal</td></tr>
</tbody></table></div>
<h3>Urutan membaca yang enak</h3>
<ol>
<li>Running state. Kalau bukan Running, berhenti di sini dan urus itu dulu.</li>
<li>Baris yang masuk. Apakah jam 10.00 ada penurunan mendadak?</li>
<li>Database penerima data: adakah error di database kqldb_web?</li>
<li>Aktivitas per aplikasi dan pengguna teratas, kalau keluhannya soal lambat.</li>
<li>Perubahan skema: ada kolom atau tabel yang baru diubah?</li>
</ol>
<p>Contoh bacaan: state Running, baris masuk normal, tetapi satu aplikasi dashboard menghabiskan sebagian besar menit aktivitas. Masalahnya bukan di pemasukan data. Masalahnya kueri, dan bagian berikutnya menunjukkan kueri yang mana.</p>
<aside class="soal"><p><b>Di soal ujian:</b> <i>which application consumes the most activity in the eventhouse</i> dijawab System overview, bukan Monitor hub.</p></aside>`,
      ],
      cek: { q: "System overview menunjukkan 0 error ingestion, tetapi tabel kurang 2.000 baris. Apa langkah yang tepat?", opsi: [
        { t: "Percaya angka 0, berarti sumber yang salah", kenapa: "Laporan error di sana tidak lengkap." },
        { t: "Hapus tabel lalu buat ulang dari awal", kenapa: "Belum ada bukti tabelnya rusak." },
        { t: "Cocokkan jumlah kirim dengan jumlah di tabel", benar: true, kenapa: "Error ingestion hanya dilaporkan sebagian." },
      ] },
      latihan: ["fabric-15-14"],
    },
    {
      title: "Kueri KQL siapa yang lambat, dan mana yang sedang jalan?",
      topik: ".show queries dan .show running queries",
      cakup: ["3.2","3.1"],
      isi: [
        `<p>Pukul 11.00 Real-Time Dashboard terasa lambat. Dimas bilang tidak menjalankan apa-apa yang berat. Kamu ingin lihat sendiri.</p>
<p>KQL punya management command (perintah yang diawali titik) untuk ini. Jalankan di KQL queryset yang tersambung ke database-mu.</p>
<h3>Yang sudah selesai</h3>
<pre class="kql"><code>.show queries
| where StartedOn &gt; ago(1h)
| project StartedOn, User, Duration, State, Text
| top 10 by Duration desc</code></pre>
<p>Baris demi baris:</p>
<ul>
<li><code>.show queries</code> mengambil daftar kueri di eventhouse yang sudah mencapai keadaan akhir (selesai, gagal, atau dibatalkan).</li>
<li><code>where StartedOn &gt; ago(1h)</code> menyisakan yang mulai satu jam terakhir.</li>
<li><code>project</code> memilih lima kolom. Text adalah isi kuerinya, dipotong kalau lebih dari 64 KB.</li>
<li><code>top 10 by Duration desc</code> mengambil sepuluh yang paling lama.</li>
</ul>
<p>Kolom lain yang berguna: TotalCpu (waktu prosesor), MemoryPeak (puncak memori), FailureReason (alasan gagal), dan Application (aplikasi pengirim).</p>
<h3>Yang sedang jalan</h3>
<pre class="kql"><code>.show running queries
.show running queries by user "dimas@tokokita.example"</code></pre>
<p>Baris pertama menampilkan semua kueri yang belum selesai. Baris kedua hanya milik satu pengguna. Jalankan satu per satu.</p>
<h3>Siapa melihat apa</h3>
<p>Pengguna dengan peran <b>Database Admin</b> atau <b>Database Monitor</b> melihat kueri semua orang. Yang lain hanya melihat miliknya sendiri. Contoh: kamu bukan keduanya, maka kueri Dimas tidak muncul walaupun sedang jalan.</p>
<p>Soal riwayat: halaman .show queries tidak menyebut masa simpan. Perintah yang berbeda, <code>.show commands-and-queries</code> (menggabungkan perintah dan kueri), ditulis tersedia 30 hari.</p>
<div class="tw"><table class="t"><thead><tr><th>Pertanyaanmu</th><th>Pakai</th></tr></thead><tbody>
<tr><td>Kueri mana yang tadi lambat?</td><td>.show queries</td></tr>
<tr><td>Apa yang sedang membebani sekarang?</td><td>.show running queries</td></tr>
<tr><td>Database mana yang paling sibuk secara umum?</td><td>System overview</td></tr>
</tbody></table></div>
<p>Yang tidak terlihat di sini: kueri T-SQL di warehouse. Perintah ini hanya milik eventhouse.</p>
<h3>Menghitung siapa yang paling sering menyibukkan</h3>
<pre class="kql"><code>.show queries
| where StartedOn &gt; ago(1d)
| summarize jumlah = count(), total = sum(Duration) by User, Application
| order by total desc</code></pre>
<p>Baris kedua membatasi satu hari terakhir. Baris ketiga menghitung berapa kueri dan total lamanya untuk tiap pasangan pengguna dan aplikasi. Baris keempat menaruh yang paling lama di atas.</p>
<p>Ingat batas peranmu. Kalau kamu bukan Database Admin atau Database Monitor, hasil ini hanya menghitung kuerimu sendiri. Angkanya kecil bukan karena sepi, tetapi karena yang lain tidak kelihatan.</p>
<aside class="soal"><p><b>Di soal ujian:</b> <i>queries that are currently running</i> menunjuk .show running queries. <i>completed queries and their duration</i> menunjuk .show queries.</p></aside>`,
      ],
      cek: { q: "Kamu menjalankan .show queries dan hanya melihat kueri milikmu. Kenapa?", opsi: [
        { t: "Kamu bukan Database Admin atau Database Monitor", benar: true, kenapa: "Tanpa peran itu, yang tampil hanya milik sendiri." },
        { t: "Kueri orang lain selalu dihapus saat selesai", kenapa: "Yang selesai justru yang didaftar." },
        { t: "Perintah itu cuma untuk kueri yang masih jalan", kenapa: "Perintah itu untuk yang sudah selesai." },
      ] },
      latihan: ["fabric-15-15"],
    },
    {
      title: "Notebook semalam kenapa lama?",
      topik: "Memantau aplikasi Spark",
      cakup: ["3.2"],
      isi: [
        `<p>Notebook pembersih biasanya selesai dalam 6 menit. Semalam 41 menit. Sebelum mengubah satu baris kode pun, lihat dulu di mana waktunya habis.</p>
<p>Sekali notebook atau Spark job definition jalan, itu disebut satu aplikasi Spark. Ada beberapa pintu masuk ke catatannya.</p>
<div class="tw"><table class="t"><thead><tr><th>Pintu masuk</th><th>Kapan enak dipakai</th></tr></thead><tbody>
<tr><td>Monitor hub</td><td>Melihat semua aplikasi, termasuk yang sedang jalan, dari notebook, job definition, dan pipeline</td></tr>
<tr><td>Recent runs pada item</td><td>Riwayat satu notebook atau job definition: siapa yang menjalankan, status, durasi, milikmu maupun orang lain</td></tr>
<tr><td>Di dalam notebook, per sel</td><td>Saat kamu sendiri sedang menjalankan: progres, task, executor, log</td></tr>
<tr><td>Inline pada Spark job definition</td><td>Melihat run langsung di halaman definisinya</td></tr>
<tr><td>Tautan pada activity Spark di pipeline</td><td>Dari run pipeline yang merah, langsung ke aplikasi Spark-nya, lengkap dengan pesan error singkat</td></tr>
</tbody></table></div>
<h3>Halaman detail aplikasi</h3>
<p>Semua pintu itu berujung di halaman yang sama. Isinya:</p>
<ul>
<li><b>Jobs</b>: daftar job Spark di dalam aplikasi itu, dengan status, stages (tahap), tasks (tugas kecil), durasi, data dibaca dan ditulis, dan cuplikan kode. Kalau memakai high concurrency mode, bisa disaring per notebook.</li>
<li><b>Resources</b>: grafik pemakaian executor, hampir seketika.</li>
<li><b>Logs</b>: catatan teks dari mesin. Ada Livy, Prelaunch, dan Driver, bisa dicari dan diunduh. Catatan dari program driver disebut <dfn>driver log</dfn>. Catatan dari tiap executor disebut <dfn>executor log</dfn>.</li>
<li><b>Data</b>: berkas masukan dan keluaran.</li>
<li><b>Item snapshots</b>: salinan kode notebook dan nilai parameternya <i>pada saat dijalankan</i>. Untuk job definition: pengaturannya, dan pipeline terkait.</li>
<li><b>Diagnostics</b>: panel saran dari <dfn>Spark advisor</dfn>.</li>
</ul>
<p>Item snapshots menjawab pertanyaan klasik: "kodenya sudah diubah sejak semalam, yang jalan tadi malam versi mana?". Contoh satu baris: parameter tanggal semalam ternyata kosong, padahal di editor hari ini sudah terisi.</p>
<p>Kalau job masih antre atau cluster gagal dibuat, log bisa belum ada. Itu bukan berarti log hilang.</p>
<h3>Saran langsung saat menulis kode</h3>
<p>Spark advisor adalah penasihat yang menempel di output sel notebook. Ia memberi pesan bertingkat info, warning, atau error sementara kode berjalan. Contoh yang bisa muncul: peringatan bahwa mesin cepat tambahan tidak sanggup menangani suatu operasi, jadi pekerjaan itu jatuh kembali ke mesin Spark biasa. Sarannya bisa disembunyikan atau dimatikan di pengaturan.</p>
<p>Untuk membuka detail lebih dalam, klik keterangan job di tab Jobs. Ia membuka <dfn>Spark UI</dfn>, halaman asli milik Spark, di tab baru. Itu bagian berikutnya.</p>
<p>Untuk kasus 41 menit tadi: buka Recent runs notebook, bandingkan durasi tujuh hari terakhir, lalu masuk ke run semalam. Di tab Jobs, urutkan menurut durasi. Di tab Resources, lihat apakah executor bekerja penuh atau banyak menganggur.</p>
<aside class="soal"><p><b>Di soal ujian:</b> <i>see the code and parameter values that were used in a past run</i> mengarah ke Item snapshots. <i>real-time advice in cell output</i> mengarah ke Spark advisor.</p></aside>`,
      ],
      cek: { q: "Kode notebook sudah diedit pagi ini. Kamu perlu tahu kode yang dijalankan semalam. Buka apa?", opsi: [
        { t: "Tab Item snapshots pada aplikasi semalam", benar: true, kenapa: "Ia menyimpan kode dan parameter saat dijalankan." },
        { t: "Grafik Resources pada aplikasi semalam", kenapa: "Grafik itu soal executor, bukan kode." },
        { t: "Editor notebook yang terbuka sekarang", kenapa: "Itu versi terbaru, bukan yang semalam." },
      ] },
      latihan: ["fabric-15-17"],
    },
    {
      title: "Masuk ke dalam mesinnya, lalu cek antreannya",
      topik: "Spark UI, history server, log, dan antrean",
      cakup: ["3.2"],
      isi: [
        `<p>Halaman detail bilang satu job makan 35 dari 41 menit. Kamu perlu tahu kenapa job itu lambat.</p>
<h3>Aplikasi masih jalan atau sudah selesai?</h3>
<p>Tombolnya berbeda. Saat aplikasi masih jalan, tombolnya <b>Spark UI</b>. Setelah berhenti (Stopped, Failed, Canceled, atau Completed), tombolnya menjadi <dfn>Spark history server</dfn>, yaitu Spark UI untuk aplikasi yang sudah lewat. Isinya hampir sama.</p>
<h3>Tab mana untuk pertanyaan apa</h3>
<div class="tw"><table class="t"><thead><tr><th>Tab</th><th>Menjawab</th></tr></thead><tbody>
<tr><td>Jobs</td><td>Job mana yang paling lama atau gagal</td></tr>
<tr><td>Stages</td><td>Lama tiap task dan ukuran datanya. Di sini terlihat kalau data tidak merata: satu task jauh lebih berat daripada yang lain</td></tr>
<tr><td>Storage</td><td>Data yang sengaja disimpan di memori untuk dipakai lagi, dan ukurannya</td></tr>
<tr><td>Environment</td><td>Nilai konfigurasi yang benar-benar dipakai</td></tr>
<tr><td>Executors</td><td>Status, memori, dan exit code (kode saat sebuah executor berhenti)</td></tr>
</tbody></table></div>
<p>Contoh membaca Stages: ada 200 task. Sebanyak 199 selesai dalam 20 detik, satu butuh 34 menit dan membaca 40 kali lebih banyak data. Berarti datanya menumpuk di satu bagian, bukan mesinnya kurang banyak. History server punya tab Diagnosis yang menandai hal ini otomatis. Aturan bawaannya: task membaca lebih dari 3 kali rata-rata dan lebih dari 10 MB, atau berjalan lebih dari 3 kali rata-rata dan lebih dari 30 detik.</p>
<h3>Log</h3>
<p>Kalau pesan singkat tidak cukup, baca log. Di halaman detail, tab Logs memuat log driver. Untuk executor, buka tab Executors di history server, lalu unduh log per executor. Log yang lebih dari 16 MB atau job lebih dari 1 jam dipecah per jam (Spark 3.4 ke atas). Halaman resminya tidak menyebut berapa lama log disimpan.</p>
<p>Urutan yang hemat waktu: pesan error singkat, lalu driver log, baru executor log kalau masalahnya ada di satu executor.</p>
<h3>Lama karena menunggu giliran</h3>
<p>Kadang kodenya tidak lambat. Ia hanya antre. Semua job yang sedang jalan dan yang mengantre di satu workspace bisa dilihat di <b>Workspace settings, Data Engineering/Science, Spark settings, Jobs</b>. Di sana tampil daftar langsung, pemakaian CU, batas konkurensi (berapa yang boleh jalan bersamaan), dan rincian pengiriman tiap job. Ingat dari <a href="#fabric-02">Bab 3</a>: hanya Admin workspace yang mengubah pengaturan itu.</p>
<p>Contoh: status aplikasimu "Queued" selama 30 menit dan daftar itu penuh job lain. Menambah optimasi kode tidak membantu.</p>
<p>Exit code di tab Executors membantu saat executor berhenti di tengah jalan. Catat angkanya beserta pesan di executor log. Arti tiap kode dan cara memperbaikinya dibahas terpisah; di sini cukup tahu di mana menemukannya.</p>
<aside class="soal"><p><b>Di soal ujian:</b> <i>one task takes much longer than the others</i> dicek di tab Stages. <i>check which Spark jobs are queued in the workspace</i> dicek di halaman Jobs pada Spark settings.</p></aside>`,
      ],
      cek: { q: "Aplikasi Spark-mu sudah berstatus Failed. Kamu ingin melihat tab Stages. Apa yang kamu klik?", opsi: [
        { t: "Spark UI, sama seperti saat masih jalan", kenapa: "Setelah selesai, pintunya adalah history server." },
        { t: "Spark history server dari halaman detail", benar: true, kenapa: "Aplikasi yang sudah berhenti dibuka lewat history server." },
        { t: "Monitor replication pada lakehouse itu", kenapa: "Itu halaman milik mirrored database, bukan untuk aplikasi Spark." },
      ] },
      latihan: ["fabric-15-18"],
    },
    {
      title: "Kueri SQL mana yang membuat warehouse terasa berat?",
      topik: "Halaman Monitor di warehouse",
      cakup: ["3.2"],
      isi: [
        `<p>Siang hari, laporan yang membaca wh_gold melambat. Kamu ingin daftar kueri: apa yang jalan, berapa lama, siapa pengirimnya.</p>
<p>Warehouse punya halaman <b>Monitor</b> (preview per Desember 2026). Dulu namanya Query activity. Buka lewat titik tiga pada warehouse lalu Monitor, lewat tombol Monitor di ribbon, atau dari Capacity Metrics app lewat "Monitor in warehouse". Halaman ini berlaku untuk warehouse dan SQL analytics endpoint.</p>
<h3>Tiga tab</h3>
<div class="tw"><table class="t"><thead><tr><th>Tab</th><th>Isinya</th><th>Pertanyaan yang dijawab</th></tr></thead><tbody>
<tr><td>Query history</td><td>Grafik jumlah permintaan dan daftarnya; 24 jam, 7 hari, 30 hari, atau pilih sendiri</td><td>Apa yang jalan pukul 13.00?</td></tr>
<tr><td>Long running queries</td><td>Median durasi (nilai tengah), jumlah run, lama run terakhir</td><td>Bentuk kueri mana yang memang lambat?</td></tr>
<tr><td>Frequently run queries</td><td>Durasi rata-rata, terlama, tercepat, jumlah sukses, gagal, dibatalkan</td><td>Kueri mana yang paling sering dijalankan?</td></tr>
</tbody></table></div>
<p>Daftar di Query history bisa disaring menurut waktu kirim, status (Succeeded, Failed, Canceled), pengirim, sumber run, jenis pernyataan, dan label (tanda pengenal yang ditulis di kueri). Kolomnya juga memuat waktu CPU, data yang dibaca dari penyimpanan jauh, disk, atau cache, dan <b>Result cache hit</b>: 2 berarti hasil diambil dari simpanan, 1 berarti simpanan baru dibuat, 0 berarti tidak dipakai.</p>
<h3>Menghentikan kueri</h3>
<p>Pilih kueri, tekan Cancel, lalu konfirmasi. Hati-hati: kueri lain yang berada di sesi SQL yang sama ikut dibatalkan, walaupun tidak kamu pilih. Contoh: Dimas menjalankan tiga kueri dalam satu sesi. Membatalkan satu menghentikan ketiganya.</p>
<h3>Batas yang perlu kamu ingat</h3>
<ul>
<li>Data bisa terlambat sampai 15 menit. Kueri yang baru saja selesai mungkin belum tampil.</li>
<li>Maksimal 10.000 baris teratas.</li>
<li>Warehouse baru bisa memunculkan error "Invalid object name queryinsights.exec_requests_history". Tunggu sekitar 2 menit lalu muat ulang.</li>
</ul>
<div class="tw"><table class="t"><thead><tr><th>Hal</th><th>Halaman Monitor warehouse</th></tr></thead><tbody>
<tr><td>Tidak terlihat</td><td>Kueri lebih lama dari 30 hari, dan kueri KQL di eventhouse</td></tr>
<tr><td>Siapa boleh membuka</td><td><b>Hanya Admin workspace.</b> Member, Contributor, dan Viewer tidak bisa</td></tr>
</tbody></table></div>
<p>Kalau kamu bukan Admin, kamu masih punya dua cara lain: tabel riwayat yang bisa dikueri, dan tampilan kueri yang sedang jalan. Keduanya ada di dua bagian berikut.</p>
<p>Contoh memakai halaman ini: pukul 13.00 laporan melambat. Kamu buka Query history, pilih 24 jam, saring status Succeeded dan pengirim semua orang, lalu cari jam 13.00. Ada satu kueri 9 menit dari akun Dimas dengan data dibaca dari penyimpanan jauh yang besar. Lalu buka Long running queries untuk tahu apakah bentuk kueri itu selalu lambat atau hanya hari ini.</p>
<aside class="soal"><p><b>Di soal ujian:</b> perhatikan peran orangnya. <i>A Contributor needs to review query history</i> tidak bisa dijawab halaman Monitor.</p></aside>`,
      ],
      cek: { q: "Seorang Member workspace ingin membuka halaman Monitor warehouse dan tidak bisa. Kenapa?", opsi: [
        { t: "Halaman itu hanya untuk Admin workspace", benar: true, kenapa: "Peran lain tidak bisa membukanya." },
        { t: "Halaman itu hanya untuk SQL analytics endpoint", kenapa: "Warehouse juga punya halaman itu." },
        { t: "Halaman itu baru terisi setelah 30 hari", kenapa: "Data muncul dalam hitungan menit." },
      ] },
      latihan: ["fabric-15-20"],
    },
    {
      title: "Riwayat kueri yang bisa kamu kueri sendiri",
      topik: "Query insights",
      cakup: ["3.2"],
      isi: [
        `<p>Kamu Contributor. Atasanmu minta daftar kueri paling boros dalam dua minggu terakhir. Halaman Monitor tertutup untukmu. Tetapi Fabric menyimpan riwayat itu sebagai view yang bisa kamu SELECT.</p>
<p>Kumpulan view itu bernama <dfn>query insights</dfn>, ada di skema queryinsights pada warehouse maupun SQL analytics endpoint.</p>
<div class="tw"><table class="t"><thead><tr><th>View</th><th>Isinya</th></tr></thead><tbody>
<tr><td>exec_requests_history</td><td>Setiap permintaan yang sudah selesai</td></tr>
<tr><td>exec_sessions_history</td><td>Sesi yang sudah selesai</td></tr>
<tr><td>long_running_queries</td><td>Kueri yang bentuknya sama, diurutkan menurut lamanya</td></tr>
<tr><td>frequently_run_queries</td><td>Kueri yang bentuknya sama, dihitung seberapa sering</td></tr>
<tr><td>sql_pool_insights</td><td>Jatah sumber daya SQL pool (kelompok mesin SQL), perubahan pengaturannya, dan kapan pool tertekan (kolom is_pool_under_pressure)</td></tr>
<tr><td>external_api_call_stats</td><td>Panggilan ke layanan luar oleh fungsi AI</td></tr>
</tbody></table></div>
<h3>Aturan mainnya</h3>
<ul>
<li>Data disimpan <b>30 hari</b>.</li>
<li>Butuh peran <b>Contributor</b> ke atas.</li>
<li>Hanya kueri buatan pengguna. Kueri internal sistem tidak disimpan.</li>
<li>Teks kueri lengkap hanya terlihat oleh Admin, Member, dan Contributor.</li>
<li>Baris baru muncul paling lambat sekitar 15 menit.</li>
<li>Untuk COPY INTO, angka data yang dipindai bernilai 0.</li>
</ul>
<h3>Kueri yang boros</h3>
<pre class="sql"><code>SELECT TOP 100 distributed_statement_id, query_hash,
       allocated_cpu_time_ms, label,
       data_scanned_remote_storage_mb,
       data_scanned_memory_mb, data_scanned_disk_mb,
       command
FROM queryinsights.exec_requests_history
WHERE start_time &gt;= DATEADD(DAY, -14, GETUTCDATE())
ORDER BY allocated_cpu_time_ms DESC;</code></pre>
<p>Membacanya: ambil 100 permintaan selesai dari 14 hari terakhir, urutkan dari yang memakan waktu CPU paling banyak. <code>distributed_statement_id</code> adalah nomor tiap eksekusi. <code>query_hash</code> adalah sidik bentuk kueri: kueri yang hanya beda nilai tanggal punya hash yang sama. Tiga kolom data_scanned menunjukkan dari mana data dibaca. Angka remote_storage yang besar berarti data diambil dari penyimpanan jauh, bukan dari simpanan dekat.</p>
<h3>Kueriku 30 menit terakhir</h3>
<pre class="sql"><code>SELECT * FROM queryinsights.exec_requests_history
WHERE start_time &gt;= DATEADD(MINUTE, -30, GETUTCDATE())
  AND login_name = USER_NAME();</code></pre>
<p>Baris kedua membatasi waktu mulai ke 30 menit ke belakang, dalam jam UTC. Baris ketiga menyisakan kueri milik orang yang sedang masuk.</p>
<h3>Bentuk kueri yang paling lambat</h3>
<pre class="sql"><code>SELECT *
FROM queryinsights.long_running_queries
WHERE last_run_command LIKE '%orders%'
ORDER BY median_total_elapsed_time_ms DESC;</code></pre>
<p>View ini sudah mengelompokkan kueri sebentuk. Baris WHERE menyisakan yang teks terakhirnya menyebut orders. ORDER BY menaruh median durasi terbesar di atas. Median adalah nilai tengah, jadi satu run yang kebetulan sangat lambat tidak menipu.</p>
<p>Untuk kueri yang sering dijalankan, pakai frequently_run_queries dan lihat kolom number_of_successful_runs. Kueri 2 detik yang jalan ribuan kali bisa lebih mahal totalnya daripada kueri 5 menit yang jalan sekali.</p>
<aside class="soal"><p><b>Di soal ujian:</b> <i>historical query performance</i> atau <i>the last 30 days</i> mengarah ke query insights. Kalau soal menyebut Viewer, query insights bukan jawabannya.</p></aside>`,
      ],
      cek: { q: "Dua kueri hanya berbeda tanggal di WHERE. Bagaimana query insights memperlakukannya dalam long_running_queries?", opsi: [
        { t: "Digabung karena bentuknya sama (query_hash)", benar: true, kenapa: "View gabungan mengelompokkan menurut bentuk kueri." },
        { t: "Dipisah karena teksnya tidak sama persis", kenapa: "Pengelompokan memakai bentuk, bukan teks persis." },
        { t: "Dibuang karena dianggap kueri sistem", kenapa: "Itu kueri buatan pengguna. Yang tidak disimpan hanya kueri internal sistem." },
      ] },
      latihan: ["fabric-15-21"],
    },
    {
      title: "Ada kueri macet sekarang juga",
      topik: "Dynamic management view dan KILL",
      cakup: ["3.2"],
      isi: [
        `<p>Pukul 13.20 sebuah kueri sudah jalan 25 menit dan menahan yang lain. Query insights hanya berisi kueri yang <i>sudah selesai</i>. Kamu butuh keadaan detik ini.</p>
<p>Di sinilah <dfn>DMV</dfn> dipakai, singkatan dynamic management view: view bawaan yang menunjukkan apa yang sedang terjadi di mesin. Di warehouse dan SQL analytics endpoint ada tiga.</p>
<div class="tw"><table class="t"><thead><tr><th>DMV</th><th>Satu baris berarti</th></tr></thead><tbody>
<tr><td>sys.dm_exec_connections</td><td>Satu sambungan ke warehouse</td></tr>
<tr><td>sys.dm_exec_sessions</td><td>Satu sesi (orang yang sedang tersambung dan sudah masuk)</td></tr>
<tr><td>sys.dm_exec_requests</td><td>Satu permintaan yang sedang dijalankan dalam sebuah sesi</td></tr>
</tbody></table></div>
<p>Ketiganya bisa digabung lewat kolom session_id.</p>
<h3>Cari, kenali pemiliknya, lalu hentikan</h3>
<pre class="sql"><code>SELECT request_id, session_id, start_time, total_elapsed_time
FROM sys.dm_exec_requests
WHERE status = 'running'
ORDER BY total_elapsed_time DESC;</code></pre>
<p>Ambil permintaan yang berstatus running, urutkan dari yang paling lama. total_elapsed_time adalah waktu yang sudah berjalan. Catat session_id baris teratas, misalnya 101.</p>
<pre class="sql"><code>SELECT login_name
FROM sys.dm_exec_sessions
WHERE session_id = 101;</code></pre>
<p>Kueri ini memberi tahu siapa pemilik sesi 101. Tanya orangnya dulu kalau bisa.</p>
<pre class="sql"><code>KILL 101;</code></pre>
<p>KILL menghentikan seluruh sesi, bukan satu kueri saja. Angkanya session_id, bukan request_id.</p>
<h3>Siapa boleh apa</h3>
<div class="tw"><table class="t"><thead><tr><th>Peran</th><th>connections</th><th>sessions dan requests</th><th>KILL</th></tr></thead><tbody>
<tr><td>Admin</td><td>Ya, semua pengguna</td><td>Ya, semua pengguna</td><td>Ya</td></tr>
<tr><td>Member, Contributor, Viewer</td><td>Tidak</td><td>Ya, hanya miliknya sendiri</td><td>Tidak</td></tr>
</tbody></table></div>
<h3>Pilih yang mana</h3>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pakai</th></tr></thead><tbody>
<tr><td>Apa yang sedang jalan sekarang</td><td>DMV</td></tr>
<tr><td>Tren dan kueri boros 30 hari, dengan SQL</td><td>Query insights (Contributor ke atas)</td></tr>
<tr><td>Melihat dan membatalkan lewat klik</td><td>Halaman Monitor (Admin)</td></tr>
</tbody></table></div>
<p>DMV tidak menyimpan riwayat. Begitu kueri selesai, barisnya hilang dari daftar permintaan.</p>
<p>Contoh lengkapnya: kueri pertama menunjukkan session_id 101 dengan waktu berjalan jauh di atas yang lain. Kueri kedua menunjukkan pemiliknya akun Dimas. Kamu kirim pesan, Dimas bilang itu salah jalan dan minta dihentikan. Kamu, sebagai Admin, menjalankan KILL 101. Kalau kamu Contributor, langkah terakhir itu harus diminta ke Admin.</p>
<aside class="soal"><p><b>Di soal ujian:</b> <i>identify the longest running query that is currently executing</i> mengarah ke sys.dm_exec_requests. <i>Which role can run KILL</i> jawabannya Admin.</p></aside>`,
      ],
      cek: { q: "Seorang Contributor menjalankan kueri DMV untuk sys.dm_exec_requests. Apa yang ia lihat?", opsi: [
        { t: "Semua permintaan dari semua pengguna", kenapa: "Hanya Admin yang melihat permintaan dari semua pengguna." },
        { t: "Hanya permintaan miliknya sendiri", benar: true, kenapa: "Peran selain Admin hanya melihat miliknya." },
        { t: "Error, karena DMV itu khusus Admin", kenapa: "Ia boleh menjalankannya, hasilnya saja terbatas." },
      ] },
      latihan: ["fabric-15-22"],
    },
    {
      title: "Semua tabel sudah benar, laporannya masih lama",
      topik: "Refresh history dan jadwal semantic model",
      cakup: ["3.3"],
      isi: [
        `<p>Gold sudah berisi order 1005. Laporan Bu Ratna belum. Yang tersisa adalah semantic model di antara keduanya.</p>
<p>Apakah model perlu refresh data tergantung storage mode-nya.</p>
<div class="tw"><table class="t"><thead><tr><th>Mode</th><th>Perlu refresh data?</th><th>Arti "data baru tampil"</th></tr></thead><tbody>
<tr><td>Import</td><td>Ya. Data disalin ke dalam model</td><td>Setelah refresh berhasil</td></tr>
<tr><td>DirectQuery</td><td>Tidak. Kueri dikirim ke sumber</td><td>Langsung mengikuti sumber</td></tr>
<tr><td>Direct Lake</td><td>Tidak menyalin data. Ada pembaruan ringan, dibahas nanti</td><td>Setelah penunjuk berkasnya diperbarui</td></tr>
</tbody></table></div>
<h3>Di mana catatannya</h3>
<p>Di workspace, klik Refresh pada semantic model, lalu <b><dfn>Refresh history</dfn></b> (riwayat refresh). Isinya satu baris per percobaan, dengan status, jam mulai, durasi, dan error. Fabric juga menampilkan refresh semua model di Monitor hub; klik satu untuk halaman "Semantic Model Refresh Detail".</p>
<p>Power BI otomatis mencoba ulang kalau refresh gagal. Jadi refresh yang tampak lama mungkin sebenarnya berisi beberapa percobaan gagal. Refresh history menunjukkannya. Ada juga status <b>Completed</b> dengan catatan peringatan: data ter-update, tetapi ada masalah tidak fatal, misalnya measure yang menunjuk kolom yang sudah dihapus. Jangan berhenti di kata Completed.</p>
<h3>Email kegagalan</h3>
<p>Bawaannya, pemilik model mendapat email kalau refresh <i>terjadwal</i> gagal. Orang lain bisa ditambahkan di kotak "Email these contacts when the refresh fails". Mereka harus punya akun di tenant Microsoft Entra yang sama; alamat luar tidak didukung. Refresh <b>on-demand</b> (tombol Refresh now) atau yang dipicu program tidak mengirim email.</p>
<p>Contoh satu baris: Dimas menekan Refresh now dan gagal. Tidak ada email. Ia harus membuka refresh history.</p>
<h3>Jatah jadwal</h3>
<div class="tw"><table class="t"><thead><tr><th>Lisensi atau capacity</th><th>Jadwal per hari, paling banyak</th></tr></thead><tbody>
<tr><td>Kapasitas bersama (Pro)</td><td>8</td></tr>
<tr><td>Premium, PPU, atau Fabric capacity</td><td>48</td></tr>
</tbody></table></div>
<p>Menekan Refresh now tidak mengurangi jatah jadwal itu. Di kapasitas bersama, refresh yang dipicu program lewat REST API ikut dihitung ke batas 8. Refresh terjadwal tidak persis jam: targetnya dalam 15 menit, bisa mundur sampai 1 jam, dan bisa mulai 5 menit lebih awal. Contoh: jadwal 06.00 yang baru mulai 06.12 itu wajar.</p>
<div class="tw"><table class="t"><thead><tr><th>Hal</th><th>Refresh history</th></tr></thead><tbody>
<tr><td>Terlihat</td><td>Status, waktu, durasi, pesan error tiap percobaan</td></tr>
<tr><td>Tidak terlihat</td><td>Apakah data di gold sudah benar sebelum disalin</td></tr>
<tr><td>Riwayat dan peran</td><td>Halaman resminya tidak menyebut angka masa simpan atau peran minimal</td></tr>
</tbody></table></div>
<p>Contoh membaca refresh history: baris 02.00 gagal, baris percobaan 02.04 gagal dengan pesan yang sama, 02.11 berhasil. Laporan akhirnya benar, tetapi ada gangguan yang berulang. Kalau kamu cuma melihat status terakhir, kamu melewatkannya. Catat pesannya sebelum menjadi kegagalan sungguhan.</p>
<aside class="soal"><p><b>Di soal ujian:</b> <i>a scheduled refresh failed but no one was notified</i> periksa pilihan email dan apakah refresh-nya on-demand. <i>a model on a Fabric capacity needs refresh every 30 minutes</i> masih muat (48 per hari).</p></aside>`,
      ],
      cek: { q: "Model Import di Fabric capacity harus di-refresh tiap 20 menit, 24 jam, lewat jadwal. Bisa?", opsi: [
        { t: "Bisa, karena tidak ada batas di Fabric", kenapa: "Jadwal dibatasi 48 per hari." },
        { t: "Tidak, karena itu 72 jadwal dan batasnya 48", benar: true, kenapa: "24 jam dibagi 20 menit sama dengan 72." },
        { t: "Bisa, kalau lisensinya cukup memakai Pro", kenapa: "Pro justru hanya 8 per hari." },
      ] },
      latihan: ["fabric-15-24"],
    },
    {
      title: "Jadwalnya mati sendiri",
      topik: "Refresh dimatikan, batas waktu, dan error refresh",
      cakup: ["3.3"],
      isi: [
        `<p>Senin pagi laporan TokoKita berhenti di hari Kamis. Di pengaturan, jadwalnya tertulis Disabled. Tidak ada yang mematikannya. Power BI yang melakukannya.</p>
<h3>Dua sebab jadwal dimatikan atau dijeda</h3>
<div class="tw"><table class="t"><thead><tr><th>Sebab</th><th>Aturannya</th></tr></thead><tbody>
<tr><td>Gagal berulang</td><td>Setelah 4 kegagalan beruntun, atau satu error yang tidak bisa dipulihkan seperti kredensial salah atau kedaluwarsa. Angka 4 tidak bisa diubah</td></tr>
<tr><td>Tidak dipakai</td><td>Setelah 2 bulan tidak ada yang membuka laporan atau dashboard di atas model itu. Pemilik diberi tahu lewat email</td></tr>
</tbody></table></div>
<p>Memulihkannya:</p>
<ol>
<li>Bereskan penyebabnya (misalnya perbarui kredensial). Untuk yang karena tidak dipakai: buka salah satu laporan atau dashboard.</li>
<li>Buka pengaturan model, bagian Refresh, Schedule refresh.</li>
<li>Nyalakan lagi, lalu Apply.</li>
</ol>
<h3>Batas waktu satu percobaan</h3>
<p>Satu percobaan refresh paling lama <b>2 jam</b>, atau <b>5 jam</b> di Premium atau Fabric capacity. Selain itu, token OAuth (tanda masuk sementara ke sumber) berlaku kira-kira 1 jam. Refresh yang sangat panjang bisa gagal karena tokennya habis di tengah jalan, sebelum batas jam tadi tercapai.</p>
<h3>Error kapasitas dan memori</h3>
<div class="tw"><table class="t"><thead><tr><th>Pesan</th><th>Arti singkat</th><th>Langkah pertama</th></tr></thead><tbody>
<tr><td>Capacity level limit exceeded</td><td>Terlalu banyak model di-refresh bersamaan</td><td>Coba lagi atau geser jadwalnya</td></tr>
<tr><td>Node level limit exceeded</td><td>Masalah sistem pada satu node</td><td>Coba lagi atau geser jadwalnya</td></tr>
<tr><td>Query memory limit exceeded (kode 0xC13E0003)</td><td>Refresh butuh memori lebih dari batas</td><td>Perkecil pekerjaannya</td></tr>
</tbody></table></div>
<p>"Perkecil pekerjaannya" punya beberapa bentuk: incremental refresh (hanya bagian yang baru), refresh sebagian tabel atau partisi, kurangi paralelisme (lebih sedikit yang dikerjakan bersamaan), sederhanakan model, pakai scale-out (salinan model terpisah supaya refresh tidak berebut dengan orang yang membuka laporan), atau naikkan SKU.</p>
<p>Ada juga kasus capacity embedded yang dimatikan: kegagalan pertama sudah cukup untuk mematikan jadwal.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> <b>Jangan tertukar.</b> Menyalakan jadwal tanpa memperbaiki penyebab hanya membuatnya gagal dan mati lagi.</p></aside>
<p>Yang dicatat di refresh history adalah pesan errornya. Cara membereskan tiap error secara rinci dibahas terpisah. Di bab ini tugasmu menemukan dan mengenali golongannya.</p>
<p>Contoh: kata sandi database toko diganti Sinta hari Kamis. Malamnya refresh gagal karena kredensial salah. Itu termasuk error yang tidak bisa dipulihkan, jadi jadwal dimatikan tanpa menunggu empat kali. Kamu memperbarui kredensial di pengaturan model, menekan Refresh now untuk memastikan berhasil, lalu menyalakan jadwalnya lagi.</p>
<aside class="soal"><p><b>Di soal ujian:</b> <i>the scheduled refresh is disabled after several failures</i>. Jawaban yang benar memperbaiki penyebab <i>dan</i> menyalakan lagi jadwalnya.</p></aside>`,
      ],
      cek: { q: "Jadwal refresh mati setelah kata sandi database sumber diganti. Apa urutan yang benar?", opsi: [
        { t: "Nyalakan jadwal dulu, kredensial menyusul", kenapa: "Akan gagal lagi dan mati lagi." },
        { t: "Perbarui kredensial, lalu nyalakan jadwal", benar: true, kenapa: "Penyebabnya dibereskan dulu. Kalau tidak, refresh gagal lagi dan jadwalnya mati lagi." },
        { t: "Tunggu 2 bulan sampai jadwal aktif sendiri", kenapa: "Jadwal yang sudah mati harus kamu nyalakan lagi." },
      ] },
      latihan: ["fabric-15-26"],
    },
    {
      title: "Model Direct Lake: tidak menyalin, tetapi bisa tetap basi",
      topik: "Framing dan DirectQuery fallback",
      cakup: ["3.3"],
      isi: [
        `<p>Model penjualan TokoKita memakai Direct Lake. Tidak ada salinan data. Lalu kenapa laporannya masih bisa menampilkan data kemarin?</p>
<p>Model Direct Lake menyimpan penunjuk ke berkas Delta yang terbaru. Saat penunjuk itu diperbarui, namanya <dfn>framing</dfn>. Framing hanya membaca keterangan dari transaction log, jadi selesai dalam hitungan detik. Kueri laporan melihat data sampai framing sukses yang terakhir.</p>
<p>Contoh satu baris: tabel gold ditulis pukul 01.00, framing terakhir pukul 00.30, maka laporan belum melihat tulisan pukul 01.00.</p>
<h3>Kapan framing terjadi</h3>
<p>Setiap refresh model, termasuk otomatis. Setelan <b>Keep your Direct Lake data up to date</b> di bagian Refresh menyala secara bawaan. Kalau ada error yang tidak bisa dipulihkan (misalnya gagal setelah beberapa percobaan), Power BI menghentikan pembaruan otomatis. Ia jalan lagi setelah satu refresh manual berhasil.</p>
<h3>Dua alasan framing gagal</h3>
<p><b>Melewati batas pengaman</b> (guardrail), yaitu jumlah berkas Parquet, row group (potongan baris di dalam berkas Parquet), atau baris per tabel menurut SKU. Ini terutama soal Direct Lake on OneLake; untuk Direct Lake on SQL, halaman ringkasan menulis refresh tetap sukses dengan peringatan, lalu kueri beralih (dibahas di bawah). Sebagian angkanya:</p>
<div class="tw"><table class="t"><thead><tr><th>SKU</th><th>Berkas Parquet per tabel</th><th>Baris per tabel</th></tr></thead><tbody>
<tr><td>F2 sampai F32</td><td>1.000</td><td>300 juta</td></tr>
<tr><td>F64</td><td>5.000</td><td>1,5 miliar</td></tr>
</tbody></table></div>
<p><b>Tidak punya hak baca.</b> Framing memeriksa hak baca pemilik model ke tabel sumber, siapa pun yang menekan refresh. Kalau hak itu dicabut, muncul pesan "...source tables either do not exist or access was denied". Kalau model memakai fixed identity (satu akun tetap untuk membaca data), akun itu juga harus punya hak baca, di samping pemiliknya.</p>
<h3>Dua rasa Direct Lake</h3>
<p>Ada <b>Direct Lake on OneLake</b> dan <b>Direct Lake on SQL</b> (lewat SQL analytics endpoint). Hanya yang kedua punya <dfn>DirectQuery fallback</dfn>: saat tidak bisa membaca berkas langsung, kueri dialihkan menjadi DirectQuery ke SQL endpoint. Jawabannya tetap muncul, hanya lebih lambat.</p>
<div class="tw"><table class="t"><thead><tr><th>Pemicu fallback</th><th>Contoh</th></tr></thead><tbody>
<tr><td>Keamanan di SQL endpoint</td><td>RLS atau DDM di SQL. Untuk OLS (membatasi tabel atau kolom), halaman resmi tidak seragam: ada yang menulis beralih, ada yang menulis error</td></tr>
<tr><td>View yang tidak dimaterialisasi</td><td>Tabel model menunjuk view SQL biasa</td></tr>
<tr><td>Guardrail terlampaui</td><td>Satu tabel terlalu banyak berkas membuat seluruh model tidak memakai Direct Lake</td></tr>
<tr><td>Belum di-framing</td><td>Tabel baru yang belum diproses</td></tr>
</tbody></table></div>
<p>Untuk Direct Lake on OneLake, melewati guardrail membuat refresh <i>gagal</i>. Tidak ada jalur cadangan.</p>
<p>Perilakunya diatur properti <b>DirectLakeBehavior</b>: Automatic (bawaan, diam-diam beralih), DirectLakeOnly (kueri gagal dengan error), atau DirectQueryOnly. Diatur di Model view, Properties.</p>
<h3>Memastikan</h3>
<pre class="file"><code>EVALUATE TABLETRAITS()</code></pre>
<p>Kueri DAX ini mengembalikan satu baris per tabel. Lihat kolom <code>DirectLakeFallbackInfo</code>: None berarti tabel itu memakai Direct Lake. Nilai lain menyebut alasan beralih.</p>
<p>Urutan memeriksa kalau laporan Direct Lake basi: tabel gold sudah benar, lalu refresh history model, lalu setelan pembaruan otomatis. Kalau laporannya <i>lambat</i>, bukan basi, jalankan TABLETRAITS() untuk melihat apakah ada tabel yang beralih ke DirectQuery.</p>
<aside class="soal"><p><b>Di soal ujian:</b> <i>reports became slow after adding SQL row-level security</i> adalah fallback. <i>queries should fail instead of silently falling back</i> berarti DirectLakeOnly.</p></aside>`,
      ],
      cek: { q: "Kamu mau model gagal dengan error, bukan diam-diam menjadi lambat. Properti apa yang dipilih?", opsi: [
        { t: "DirectLakeBehavior bernilai DirectLakeOnly", benar: true, kenapa: "Tanpa fallback, kueri gagal dengan error." },
        { t: "DirectLakeBehavior bernilai Automatic", kenapa: "Automatic justru yang diam-diam beralih ke DirectQuery." },
        { t: "Keep your Direct Lake data up to date: mati", kenapa: "Itu soal pembaruan data, bukan fallback." },
      ] },
      latihan: ["fabric-15-28"],
    },
    {
      title: "Refresh tepat setelah gold selesai",
      topik: "Activity Semantic model refresh di pipeline",
      cakup: ["3.3"],
      isi: [
        `<p>Jadwal jam 02.00 sering bertabrakan: gold baru selesai pukul 02.10, model sudah keburu menyalin data lama. Solusinya bukan menggeser jam lagi. Taruh refresh di dalam pipeline, sesudah langkah gold.</p>
<p>Activity yang dipakai bernama <b>Semantic model refresh</b>. Kamu memilih connection, workspace, dan semantic model. Hanya model yang kamu buat sendiri yang bisa dipilih. Halaman resminya menyebut workspace perlu memakai Premium, PPU, atau Embedded capacity.</p>
<ol class="alur"><li>Salin order</li><li>Olah silver dan gold</li><li>Semantic model refresh</li><li>Kirim kabar kalau gagal</li></ol>
<h3>Pengaturan lanjut</h3>
<div class="tw"><table class="t"><thead><tr><th>Pengaturan</th><th>Gunanya</th></tr></thead><tbody>
<tr><td>Wait on completion</td><td>Menunggu refresh selesai sebelum lanjut. Menyala secara bawaan</td></tr>
<tr><td>Max parallelism</td><td>Berapa bagian yang boleh diproses bersamaan</td></tr>
<tr><td>Retry count</td><td>Berapa kali dicoba lagi kalau gagal</td></tr>
<tr><td>Semantic model refresh timeout</td><td>Batas lama satu refresh</td></tr>
<tr><td>Commit mode</td><td>Transactional (semua berhasil atau tidak sama sekali) atau Partial batch (yang sudah jadi tetap disimpan per bagian)</td></tr>
<tr><td>Tabel dan partisi</td><td>Memilih sebagian saja. Boleh diisi dengan expression</td></tr>
</tbody></table></div>
<p>Bawaannya <b>full refresh</b>: seluruh model. Kalau yang berubah cuma tabel penjualan, pilih tabel itu saja agar lebih cepat dan hemat memori.</p>
<p>Arti dalam kurung untuk commit mode adalah penjelasan sederhana dariku; nama pilihannya diambil dari halaman resmi.</p>
<h3>Melihat hasilnya</h3>
<p>Hasil muncul di tab Output di bawah kanvas, dan juga di riwayat jalan pipeline sebagai satu activity run. Kalau kamu mematikan Wait on completion, pipeline lanjut tanpa tahu apakah refresh berhasil. Langkah "kirim kabar kalau gagal" jadi tidak berguna.</p>
<div class="tw"><table class="t"><thead><tr><th>Cara refresh</th><th>Kapan cocok</th></tr></thead><tbody>
<tr><td>Jadwal di pengaturan model</td><td>Sumber selesai pada jam yang bisa ditebak, tidak perlu pipeline</td></tr>
<tr><td>Activity di pipeline</td><td>Refresh harus sesudah data siap, dan kegagalannya ditangani bersama alur lain</td></tr>
<tr><td>Refresh now</td><td>Sekali pakai, saat memperbaiki</td></tr>
</tbody></table></div>
<p>Contoh: pipeline malam memakai activity ini setelah notebook gold, dengan dependency condition On success. Kalau notebook gagal, refresh tidak jalan dan model tetap menampilkan data kemarin yang utuh, bukan data setengah jadi. Lalu jalur On failure dari notebook mengirim email. Kamu matikan jadwal 02.00 di pengaturan model supaya tidak ada dua refresh yang saling menabrak. Saran terakhir itu dariku, bukan aturan resmi.</p>
<aside class="soal"><p><b>Di soal ujian:</b> <i>refresh the model only after the data load succeeds</i> mengarah ke activity Semantic model refresh dengan dependency condition On success.</p></aside>`,
      ],
      cek: { q: "Pipeline harus menunggu refresh selesai sebelum mengirim ringkasan. Apa yang kamu pastikan?", opsi: [
        { t: "Wait on completion tetap menyala", benar: true, kenapa: "Dengan itu activity menunggu hasil refresh." },
        { t: "Max parallelism diatur menjadi nol", kenapa: "Itu soal pengerjaan bersamaan, bukan menunggu." },
        { t: "Refresh dijalankan lewat jadwal model", kenapa: "Jadwal tidak tahu kapan pipeline selesai." },
      ] },
      latihan: ["fabric-15-30"],
    },
    {
      title: "Bagaimana supaya aku tahu sebelum Bu Ratna?",
      topik: "Schedule failure notification, Outlook, dan Teams",
      cakup: ["3.4"],
      isi: [
        `<p>Sejauh ini kamu yang membuka layar. Sekarang dibalik: Fabric yang mengabarimu. Sebuah <dfn>alert</dfn> (peringatan otomatis) dikirim saat sesuatu terjadi.</p>
<h3>Cara paling sederhana: email kegagalan jadwal</h3>
<p>Di job scheduler ada notifikasi kegagalan untuk item berjadwal, misalnya pipeline, notebook, user data function, dan Dataflow Gen2.</p>
<ul>
<li>Berlaku di tingkat item, untuk semua jadwal item itu.</li>
<li>Hanya run <b>terjadwal</b>. Run yang kamu klik manual tidak mengirim apa-apa.</li>
<li>Penerimanya pengguna atau grup di tenant Entra, termasuk tamu B2B. Alamat luar tidak bisa.</li>
<li>Isinya: nama dan jenis item, pengirim run, rincian error, waktu run (UTC), tautan ke Monitor hub, dan Activity ID atau Request ID. Bahasanya mengikuti penerima.</li>
<li>Mengaturnya butuh peran Contributor atau izin Write pada item. Viewer hanya bisa melihat jadwal.</li>
</ul>
<p>Buka dari Monitor, Manage, Alerts, tab Schedule failure emails, atau dari Job runs, titik tiga, Create and manage alerts, pilih yang gratis. Semantic model belum didukung di halaman itu; model punya email kegagalannya sendiri.</p>
<h3>Jebakan di jadwalnya sendiri</h3>
<p>Penjadwal mematikan jadwal otomatis setelah gagal berturut-turut (biasanya 10 kali). Jadwal juga kedaluwarsa kalau pemiliknya tidak masuk selama 90 hari. Pemilik jadwal bisa berbeda dari pemilik item. Contoh: Sinta membuat jadwal lalu cuti panjang; jadwal itu bisa mati walaupun pipeline-nya milikmu.</p>
<h3>Kabar di dalam pipeline: Outlook dan Teams</h3>
<p>Kalau yang mau dikabari adalah satu langkah tertentu, sambungkan activity Outlook atau Teams ke jalur On failure.</p>
<ol class="alur"><li>Salin pengiriman</li><li>On failure</li><li>Outlook: kirim email</li></ol>
<p>Aturan penting: kalau beberapa activity disambungkan ke <b>satu</b> activity Outlook, semua syaratnya harus terpenuhi. Contoh: Salin order dan Salin pengiriman sama-sama mengarah ke satu email lewat On failure; email baru terkirim kalau keduanya gagal. Karena itu buat satu activity Outlook untuk tiap activity yang diawasi.</p>
<p>Activity ini juga bisa masuk memakai workspace identity atau service principal.</p>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pilih</th></tr></thead><tbody>
<tr><td>Email kalau jadwal gagal, tanpa mengubah pipeline, gratis</td><td>Schedule failure notification</td></tr>
<tr><td>Kabar khusus untuk satu activity, isi pesan diatur sendiri</td><td>Activity Outlook atau Teams di jalur On failure</td></tr>
<tr><td>Kabar ke channel Teams, saat sukses, atau lalu menjalankan sesuatu</td><td>Activator (bagian berikut)</td></tr>
</tbody></table></div>
<p>Contoh memasangnya untuk pipeline malam: tambahkan dirimu dan grup tim data sebagai penerima, lalu uji dengan hati-hati. Menekan Run tidak akan mengirim email, karena itu run manual. Untuk menguji, buat jadwal beberapa menit ke depan pada salinan pipeline yang sengaja digagalkan dengan Fail activity, di workspace Dev.</p>
<aside class="soal"><p><b>Di soal ujian:</b> <i>without modifying the pipeline</i> mengarah ke notifikasi jadwal. <i>manual runs are not reported</i> adalah perilaku yang memang begitu.</p></aside>`,
      ],
      cek: { q: "Dua activity dihubungkan ke satu activity Outlook lewat On failure. Hanya satu yang gagal. Apa yang terjadi?", opsi: [
        { t: "Email terkirim satu kali", kenapa: "Email baru terkirim kalau kedua activity itu gagal." },
        { t: "Email tidak terkirim", benar: true, kenapa: "Activity yang satu lagi tidak gagal, jadi syaratnya tidak lengkap." },
        { t: "Email terkirim dua kali", kenapa: "Syarat yang tidak lengkap membuatnya tidak jalan sama sekali." },
      ] },
      latihan: ["fabric-15-31"],
    },
    {
      title: "Kabar yang lebih pintar: dengarkan kejadiannya",
      topik: "Activator, job events, dan OneLake events",
      cakup: ["3.4"],
      isi: [
        `<p>Permintaan baru Bu Ratna: "Kalau refresh laporan sukses, kabari channel Teams tim. Kalau salinan gagal, jalankan notebook pembersih." Email jadwal tidak bisa begitu. Pakai Activator.</p>
<p>Di Activator kamu membuat <dfn>rule</dfn> (aturan): kalau kejadian X dan syaratnya cocok, lakukan Y. Kejadian di dalam Fabric sendiri disebut <dfn>Fabric events</dfn>. Dua golongan yang sering dipakai:</p>
<div class="tw"><table class="t"><thead><tr><th>Golongan</th><th>Kapan muncul</th><th>Contoh jenis</th></tr></thead><tbody>
<tr><td><dfn>job events</dfn></td><td>Job sebuah item dibuat, berubah status, sukses, atau gagal</td><td>Microsoft.Fabric.ItemJobCreated, ItemJobStatusChanged, ItemJobSucceeded, ItemJobFailed</td></tr>
<tr><td><dfn>OneLake events</dfn></td><td>Berkas atau folder di OneLake berubah</td><td>Microsoft.Fabric.OneLake.FileCreated, FileDeleted, FileRenamed, FolderCreated</td></tr>
</tbody></table></div>
<p>ItemJobFailed juga mencakup job yang macet atau dibatalkan. FileCreated muncul saat berkas dibuat <i>atau</i> diperbarui. Kedua golongan tidak bisa lintas region. Di dokumentasi ada dua gaya nama untuk job events: halaman utama menulis Microsoft.Fabric.ItemJobFailed, sebuah modul latihan menulis Microsoft.Fabric.JobEvents.ItemJobFailed. Kamu cukup mengenali polanya.</p>
<h3>Isi rule</h3>
<ul>
<li><b>Sumber</b>: eventstream, Fabric events, Azure events, visual pada report Power BI, Real-Time Dashboard, dan lainnya.</li>
<li><b>Kondisi</b>: tiap kejadian, atau hanya kalau nilai sebuah field cocok. Ada juga kondisi yang mengingat keadaan, seperti BECOMES, DECREASES, INCREASES, atau tidak ada data sama sekali. Jenis ini berbunyi saat keadaan <i>mulai</i> terjadi, bukan terus-menerus. Untuk sebagian kondisi ada juga pilihan <b>Occurrence</b> (seberapa sering harus terpenuhi): setiap kali terpenuhi, sesudah terpenuhi sekian kali, atau sesudah bertahan sekian lama. Contoh: kabari hanya kalau suhu di atas 8 derajat terus selama 10 menit.</li>
<li><b>Aksi</b>: email; Teams ke individu, grup, atau channel; atau Run a Fabric activity (pipeline, notebook, dataflow, Spark job, function).</li>
</ul>
<h3>Lewat tombol Alerts di Monitor hub</h3>
<p>Buka Job runs, klik titik tiga, pilih Create and manage alerts, lalu yang berbayar (preview per Desember 2026). Ada tiga syarat:</p>
<ul>
<li><dfn>workspace monitoring</dfn> (pencatatan log tingkat workspace, dibahas berikutnya) sudah aktif;</li>
<li>kamu <b>Owner atau Contributor</b> di workspace (begitu bunyi halaman resminya, walaupun nama peran tertinggi di workspace sebenarnya Admin);</li>
<li>region-mu punya fitur log itu.</li>
</ul>
<p>Contoh: kamu Viewer, maka tombolnya tidak bisa kamu pakai.</p>
<p> Jenis job yang didukung: pipeline, Spark job, notebook, user data function, warehouse, lakehouse, mirrored database, SQL database, dan KQL database. Semantic model tidak ada di daftar itu.</p>
<h3>Memilih yang tepat</h3>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pilih</th></tr></thead><tbody>
<tr><td>Email saat jadwal gagal</td><td>Schedule failure notification</td></tr>
<tr><td>Mengatur penerima email banyak item berjadwal dari satu layar (diisi per item)</td><td>Halaman Schedule failures</td></tr>
<tr><td>Pesan ke channel Teams</td><td>Activator</td></tr>
<tr><td>Kabar saat refresh model sukses</td><td>Activator</td></tr>
<tr><td>Menjalankan pipeline lanjutan atau bersih-bersih setelah gagal</td><td>Activator</td></tr>
<tr><td>Ambang pada angka di data atau dashboard</td><td>Activator pada eventstream atau Real-Time Dashboard</td></tr>
</tbody></table></div>
<p>Jangan asal rerun otomatis. Error karena kode atau skema akan gagal lagi dengan cara yang sama.</p>
<p>Operations agent (preview per Desember 2026) juga bisa ikut memantau pipeline.</p>
<p>Contoh rule untuk permintaan Bu Ratna: sumbernya job events milik pipeline salin, kejadiannya gagal, aksinya Run a Fabric activity ke notebook pembersih. Rule kedua: kejadian sukses pada refresh model, aksinya pesan Teams ke channel tim.</p>
<aside class="soal"><p><b>Di soal ujian:</b> <i>post to a Teams channel</i> atau <i>run a notebook when a file arrives</i> mengarah ke Activator. <i>file is created in a lakehouse folder</i> adalah OneLake events, bukan job events.</p></aside>`,
      ],
      cek: { q: "Saat berkas kurir baru masuk folder OneLake, sebuah notebook harus jalan. Sumber kejadian mana?", opsi: [
        { t: "Job events dari pipeline", kenapa: "Itu soal status job, bukan berkas." },
        { t: "OneLake events (berkas dibuat)", benar: true, kenapa: "Yang ditunggu adalah berkas baru, dan itu termasuk kejadian di OneLake." },
        { t: "Refresh history model", kenapa: "Itu catatan, bukan sumber kejadian." },
      ] },
      latihan: ["fabric-15-33"],
    },
    {
      title: "Log semua item dalam satu database yang bisa dikueri",
      topik: "Workspace monitoring dan KQL",
      cakup: ["3.4","3.1","3.2"],
      isi: [
        `<p>Bayu bertanya: "Dalam dua minggu ini pipeline mana yang paling sering gagal, dan activity yang mana?" Membuka run satu per satu tidak masuk akal. Kamu butuh log dalam bentuk tabel.</p>
<p>Workspace monitoring mengirim log item-item di satu workspace ke sebuah KQL database di eventhouse. Setelah itu kamu bertanya dengan KQL.</p>
<h3>Menyalakannya</h3>
<p>Sekarang dikelola lewat item bernama <b>Monitoring Item</b>. Saat membuatnya, kamu memilih log ini disimpan di mana:</p>
<ul>
<li>eventhouse baru di item ini (Fabric sekalian membuat KQL database yang hanya bisa dibaca, sebuah Eventstream, dan sebuah Activator); atau</li>
<li>eventhouse milik Monitoring Item lain <b>di region yang sama</b>, misalnya satu tempat untuk log Dev dan Prod.</li>
</ul>
<p>Pilihan itu tidak bisa diubah. Ada juga tambahan opsional, Operations Agent (asisten penyelidik); sekali dinyalakan, tidak bisa dimatikan.</p>
<p>Syaratnya:</p>
<ol>
<li>Workspace memakai capacity Premium atau Fabric.</li>
<li>Admin tenant menyalakan izin "Workspace admins can turn on monitoring", "Users can create Fabric items", dan "Allow monitoring data collection".</li>
<li>Kamu Admin workspace.</li>
</ol>
<p>Pengumpulan data <b>mati</b> saat item dibuat; harus dinyalakan. Tidak ada pengisian mundur: kejadian sebelum dinyalakan tidak muncul. Hanya satu Monitoring Item per workspace yang mengumpulkan pada satu waktu. Masa simpan bawaan 30 hari, bisa diubah lewat Manage, Data policies. Fitur ini memakai capacity.</p>
<p>Yang boleh mengueri: <b>Contributor ke atas</b>. KQL database-nya juga bisa dibagikan ke orang tanpa peran.</p>
<h3>Tabel yang sering dicari</h3>
<div class="tw"><table class="t"><thead><tr><th>Tabel</th><th>Isinya</th></tr></thead><tbody>
<tr><td>ItemJobEventLogs</td><td>Satu baris per perubahan status job berbagai item</td></tr>
<tr><td>FabricDataPipelinesActivityRunsLogs</td><td>Tiap activity di dalam run pipeline</td></tr>
<tr><td>SemanticModelLogs</td><td>Operasi semantic model</td></tr>
<tr><td>MirroredDatabaseTableExecution</td><td>Eksekusi mirroring per tabel</td></tr>
<tr><td>EventhouseQueryLogs</td><td>Kueri yang dijalankan di eventhouse</td></tr>
</tbody></table></div>
<p>Masih ada log lain: Copy job, Dataflow Gen2, Eventstream, warehouse, notifikasi Activator, serta log Eventhouse lain (metrik, command, operasi data, pengereman capacity, dan lainnya).</p>
<h3>Activity yang gagal sehari terakhir</h3>
<pre class="kql"><code>FabricDataPipelinesActivityRunsLogs
| where Timestamp &gt; ago(1d)
| where Status == "Failed"
| summarize jumlah = count() by ItemName, ActivityName
| order by jumlah desc</code></pre>
<p>Baris 1 memilih tabel. Baris 2 membatasi 24 jam terakhir. Baris 3 menyisakan yang gagal. Baris 4 menghitung per pipeline dan activity. Baris 5 mengurutkan dari yang paling sering.</p>
<h3>Menjadikannya alert</h3>
<p>Contoh kueri resmi untuk pipeline gagal di seluruh workspace:</p>
<pre class="kql"><code>ItemJobEventLogs
| extend SecondsAgo = datetime_diff('second', now(), ingestion_time())
| where JobType == 'Pipeline' and JobStatus == 'Failed'
| where SecondsAgo &lt;= 540
| order by Timestamp desc
| project Timestamp, ItemName, WorkspaceName, JobStartTime, JobEndTime, JobStatus</code></pre>
<p>Baris 2 menghitung berapa detik lalu baris log itu masuk. Baris 3 memilih pipeline yang gagal. Baris 4 menyisakan 540 detik (9 menit) terakhir. Sisanya mengurutkan dan memilih kolom. Simpan di KQL queryset, buat trigger Activator, kirim ke email atau Teams. Activator harus memeriksa <i>lebih sering</i> daripada jendela 9 menit itu, kalau tidak ada kegagalan yang terlewat.</p>
<p>Satu catatan: halaman rujukan lain menulis nilai jenis job sebagai "Data Pipeline". Cek dulu nilai yang ada di tabelmu.</p>
<h3>Bedanya dengan Monitor hub</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Monitor hub</th><th>Workspace monitoring</th></tr></thead><tbody>
<tr><td>Persiapan</td><td>Sudah ada</td><td>Harus dipasang dan dinyalakan</td></tr>
<tr><td>Cara baca</td><td>Klik dan saring</td><td>Kueri KQL</td></tr>
<tr><td>Riwayat</td><td>Sekitar 30 hari</td><td>30 hari bawaan, bisa diperpanjang</td></tr>
<tr><td>Cakupan</td><td>Item yang boleh kamu lihat</td><td>Log item di satu workspace</td></tr>
</tbody></table></div>
<p>Log bisa berisi data sensitif. Di pipeline ada pilihan Secure input dan Secure output untuk itu.</p>
<aside class="soal"><p><b>Di soal ujian:</b> <i>query logs with KQL</i>, <i>retain more than 30 days</i>, atau <i>alert on any pipeline failure in the workspace</i> mengarah ke workspace monitoring.</p></aside>`,
      ],
      cek: { q: "Workspace monitoring baru dinyalakan hari ini. Bisakah mengueri kegagalan minggu lalu?", opsi: [
        { t: "Bisa, karena log disimpan sejak item dibuat", kenapa: "Pengumpulan log mati sampai dinyalakan, dan kejadian sebelumnya tidak diisi mundur." },
        { t: "Tidak, karena tidak ada pengisian mundur", benar: true, kenapa: "Hanya kejadian setelah dinyalakan yang masuk." },
        { t: "Bisa, asalkan kamu Contributor di sana", kenapa: "Peran tidak menciptakan data yang tidak direkam." },
      ] },
      latihan: ["fabric-15-38"],
    },
    {
      title: "Siapa yang menghabiskan capacity?",
      topik: "CU, interactive, background, bursting, smoothing",
      cakup: ["3.2","3.4"],
      isi: [
        `<p>Bayu mengeluh: "F2 kita sering merah siang hari. Siapa yang makan?" Sebelum menunjuk orang, pahami dulu cara Fabric menghitung.</p>
<p>Capacity F2 berarti 2 CU, tersedia terus setiap detik. Sehari: 2 × 24 = 48 CU-jam. Pekerjaan dibagi dua golongan.</p>
<div class="tw"><table class="t"><thead><tr><th>Golongan</th><th>Contoh</th><th>Dibagi rata selama</th></tr></thead><tbody>
<tr><td><dfn>interactive operation</dfn></td><td>Orang membuka laporan, menggeser slicer, kueri DAX dari aplikasi, pemakaian SQL database</td><td>Paling sedikit 5 menit, sampai 64 menit</td></tr>
<tr><td><dfn>background operation</dfn></td><td>Refresh model (terjadwal maupun on-demand), notebook dan job Spark, activity pipeline, Dataflow Gen2, kueri warehouse</td><td>24 jam</td></tr>
</tbody></table></div>
<p>Perhatikan dua kejutan: notebook yang kamu jalankan sendiri dan kueri warehouse tetap dihitung background, walaupun kamu duduk menunggunya.</p>
<h3>Bursting: boleh ngebut</h3>
<p><dfn>Bursting</dfn> artinya satu pekerjaan boleh memakai CU lebih banyak dari jatah F2-nya supaya cepat selesai. Contoh: sebuah job memakai 8 CU selama 10 menit, padahal kamu punya 2 CU.</p>
<h3>Smoothing: tagihannya dicicil</h3>
<p><dfn>Smoothing</dfn> artinya pemakaian itu dibagi rata ke potongan waktu ke depan. Fabric menghitung per potongan 30 detik (timepoint). Sehari ada 2.880 potongan.</p>
<h3>Hitungan kecil</h3>
<p>Job background yang memakai total 1 CU-jam di F2:</p>
<ol>
<li>1 CU-jam = 3.600 CU-detik.</li>
<li>Dibagi 2.880 potongan = 1,25 CU-detik per potongan.</li>
<li>Jatah F2 per potongan = 2 × 30 = 60 CU-detik.</li>
<li>1,25 dari 60 = sekitar 2,1 persen.</li>
</ol>
<p>Bandingkan job 8 CU selama 10 menit tadi: 8 × 600 = 4.800 CU-detik, dibagi 2.880 = 1,67 per potongan, sekitar 2,8 persen. Ngebutnya besar, cicilannya kecil.</p>
<p>Akibatnya, sesaat pemakaian mentah bisa jauh di atas 100 persen tanpa masalah. Yang dinilai adalah angka setelah dicicil. Satu pengecualian: untuk Spark yang dibayar dengan penagihan On-demand (autoscale), tidak ada bursting dan smoothing.</p>
<div class="tw"><table class="t"><thead><tr><th>Pertanyaan</th><th>Jawaban</th></tr></thead><tbody>
<tr><td>Apa satuan biayanya?</td><td>CU-detik</td></tr>
<tr><td>Kenapa refresh pagi masih terasa siang hari?</td><td>Biayanya dicicil 24 jam</td></tr>
<tr><td>Apakah job harus mengikuti jatah saat jalan?</td><td>Tidak, ia boleh burst</td></tr>
</tbody></table></div>
<p>Siapa pemakainya, kamu lihat di aplikasi pemantau capacity, di bagian berikut.</p>
<p>Kenapa F2 bisa merah siang hari padahal job berat jalan malam? Karena cicilan 24 jam dari semua job background menumpuk. Siangnya, orang membuka laporan dan beban interactive datang di atas tumpukan itu. Memindahkan job malam ke pagi tidak mengurangi total biaya. Yang mengurangi adalah pekerjaan yang lebih hemat, jadwal yang tidak mubazir, atau capacity yang lebih besar.</p>
<aside class="soal"><p><b>Di soal ujian:</b> <i>a long running job consumes more CUs than the SKU provides</i> dan tetap jalan adalah bursting. <i>spread over 24 hours</i> adalah smoothing untuk background.</p></aside>`,
      ],
      cek: { q: "Refresh semantic model yang kamu jalankan manual dari tombol Refresh now dihitung sebagai apa?", opsi: [
        { t: "Background operation, dicicil 24 jam", benar: true, kenapa: "Refresh model, terjadwal maupun on-demand, termasuk background." },
        { t: "Interactive operation, dicicil 5 menit", kenapa: "Menekan tombol tidak menjadikannya interactive." },
        { t: "Tidak dihitung karena dipicu manual", kenapa: "Refresh manual tetap memakai capacity dan dihitung sebagai background." },
      ] },
      latihan: ["fabric-15-39"],
    },
    {
      title: "Capacity direm: apa yang ditolak, dan bagaimana diberi tahu",
      topik: "Throttling dan Capacity Metrics app",
      cakup: ["3.4","3.2"],
      isi: [
        `<p>Jumat siang Dimas membuka laporan dan muncul pesan "Cannot load model due to reaching capacity limits". Ini yang disebut <dfn>throttling</dfn>: capacity mengerem karena pemakaian yang sudah dicicil melebihi jatah ke depan.</p>
<h3>Tingkatannya</h3>
<p>Fabric mengukur seberapa jauh jatah masa depan sudah terpakai. Anggap seperti kasbon gaji: kamu sudah "memakai" jatah untuk waktu yang belum datang. Contoh: "terpakai 30 menit" berarti cicilan yang menumpuk setara dengan seluruh jatah capacity selama 30 menit ke depan.</p>
<div class="tw"><table class="t"><thead><tr><th>Jatah masa depan yang sudah terpakai</th><th>Akibat</th></tr></thead><tbody>
<tr><td>Sampai 10 menit</td><td>Tidak ada pengereman (perlindungan kelebihan)</td></tr>
<tr><td>Lebih dari 10 sampai 60 menit</td><td>Interactive ditunda 20 detik saat dikirim</td></tr>
<tr><td>Lebih dari 60 menit sampai 24 jam</td><td>Interactive ditolak. Background masih mulai dan jalan</td></tr>
<tr><td>Lebih dari 24 jam</td><td>Background juga ditolak; semua ditolak</td></tr>
</tbody></table></div>
<p>Yang sudah telanjur jalan tidak dihentikan.</p>
<p>Ada dua jenis pekerjaan yang aturannya beda dari tabel di atas. Eventstream tidak ditolak, hanya jatah CU-nya dikurangi. Real-Time Intelligence tidak kena tunda 20 detik; pengeremannya baru mulai di 60 menit. Ingat juga <a href="#fabric-02">Bab 3</a>: untuk job Spark, halaman antrean menulis bahwa job baru ditolak, bukan diantrekan, saat capacity sedang dibatasi.</p>
<p> Tandanya bisa status CapacityLimitExceeded, atau pesan "Your organization's Fabric compute capacity has exceeded its limits. Try again later".</p>
<h3>Cara keluar (SKU F)</h3>
<ul>
<li>Menunggu sampai cicilan terbayar (burndown).</li>
<li>Menaikkan SKU sementara.</li>
<li>Menjeda lalu menyalakan lagi capacity. Sisa pemakaian masa depan langsung ditagih.</li>
<li>Capacity overage billing, biayanya 3 kali tarif.</li>
</ul>
<p>Untuk SKU P ada pilihan Autoscale.</p>
<h3>Capacity Metrics app</h3>
<p>Aplikasi ini menjawab "siapa yang makan". Yang memasangnya harus capacity admin, dengan lisensi Pro, PPU, atau trial Power BI. Bisa dibagikan ke orang lain. Halaman utamanya: Health, Compute (14 hari), Storage (30 hari), Timepoint (satu potongan 30 detik), dan rincian per item. Data terlambat 10 sampai 15 menit, daftar workspace dan item disegarkan tengah malam. Ada juga laporan versi preview.</p>
<p>Urutan yang enak: buka Compute, cari puncak, masuk ke Timepoint, lalu urutkan item menurut CU. Contoh: notebook pelatihan Dimas memakan setengah dari jatah potongan itu.</p>
<h3>Metrics app tidak memberi tahu siapa-siapa</h3>
<p>Ia hanya dibaca. Untuk email saat pemakaian melewati ambang, capacity admin memakai <b>Capacity Overview Events</b> di Real-Time hub, lalu membuat alert di sana.</p>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pilih</th></tr></thead><tbody>
<tr><td>Siapa yang paling banyak memakai CU kemarin</td><td>Capacity Metrics app</td></tr>
<tr><td>Email otomatis saat capacity mendekati ambang</td><td>Alert pada Capacity Overview Events</td></tr>
<tr><td>Kueri lambat di warehouse</td><td>Query insights atau halaman Monitor</td></tr>
</tbody></table></div>
<p>Contoh membaca gejala: laporan baru terbuka setelah jeda sekitar 20 detik, tetapi refresh malam normal. Berarti jatah masa depan terpakai antara 10 dan 60 menit. Kalau laporan langsung ditolak sedangkan pipeline masih jalan, sudah lewat 60 menit.</p>
<aside class="soal"><p><b>Di soal ujian:</b> <i>interactive requests are delayed by 20 seconds</i> menunjukkan kelebihan 10 sampai 60 menit. <i>notify admins when capacity is throttled</i> tidak bisa dijawab dengan Metrics app.</p></aside>`,
      ],
      cek: { q: "Capacity terpakai 3 jam ke depan. Apa yang terjadi pada laporan yang dibuka dan pada refresh terjadwal?", opsi: [
        { t: "Laporan ditolak, refresh terjadwal masih bisa jalan", benar: true, kenapa: "Antara 60 menit dan 24 jam, hanya interactive yang ditolak." },
        { t: "Laporan tertunda 20 detik, refresh ditolak", kenapa: "Tunda 20 detik berlaku di 10 sampai 60 menit." },
        { t: "Laporan dan refresh sama-sama ditolak sekarang", kenapa: "Background baru ditolak setelah lewat 24 jam." },
      ] },
      latihan: ["fabric-15-41"],
    },
  ],
  perintah: [
    { kelompok: "Yang sudah selesai: query insights (T-SQL)", bentuk: "SELECT … FROM queryinsights.exec_requests_history WHERE start_time >= DATEADD(DAY, -14, GETUTCDATE())", arti: "Riwayat permintaan yang sudah selesai, disimpan 30 hari. Butuh Contributor ke atas." },
    { bentuk: "queryinsights.long_running_queries\nqueryinsights.frequently_run_queries", arti: "Query yang bentuknya sama, dikelompokkan menurut lama dan menurut seringnya dijalankan." },
    { kelompok: "Yang sedang jalan: DMV (T-SQL)", bentuk: "SELECT … FROM sys.dm_exec_requests WHERE status = 'running' ORDER BY total_elapsed_time DESC;", arti: "Permintaan yang sedang berjalan, dari yang paling lama." },
    { bentuk: "SELECT login_name FROM sys.dm_exec_sessions WHERE session_id = 101;", arti: "Siapa pemilik sesi itu." },
    { bentuk: "KILL 101;", arti: "Menghentikan seluruh sesi 101, bukan satu query. Hanya Admin." },
    { kelompok: "KQL database", bentuk: ".show queries\n.show running queries\n.show commands-and-queries", arti: "Riwayat query, query yang sedang berjalan, serta gabungan perintah dan query." },
    { kelompok: "Workspace monitoring (KQL)", bentuk: "ItemJobEventLogs\nFabricDataPipelinesActivityRunsLogs", arti: "Tabel log: perubahan status job berbagai item, dan tiap activity di dalam pipeline." },
    { kelompok: "Direct Lake (DAX)", bentuk: "EVALUATE TABLETRAITS()", arti: "Satu baris per tabel. Kolom <code>DirectLakeFallbackInfo</code> berisi None kalau tabelnya memakai Direct Lake." },
  ],
  tsql: [],
  summary: [
    "Data basi: telusuri mundur dari laporan sampai sumber, cari titik terakhir yang masih benar.",
    "Lineage view menunjukkan asal data; impact analysis menunjukkan siapa di hilir yang terdampak, termasuk di workspace lain.",
    "Monitor hub menjawab status banyak item; ia tidak memperbarui diri dan hanya menampilkan item yang boleh kamu lihat.",
    "Pipeline bisa Succeeded walaupun ada activity yang gagal. Periksa tiap activity run.",
    "Copy job memberi baris dan watermark per tabel; Dataflow Gen2 menyimpan 50 run di layar dan 250 di OneLake, atau 6 bulan.",
    "Eventstream: data insights untuk angka, runtime logs untuk pesan; node eventstream dan sumber connector juga punya angkanya.",
    "Kueri eventhouse: .show queries (selesai) dan .show running queries (sedang jalan).",
    "Spark: Item snapshots untuk kode saat dijalankan, Stages untuk task yang timpang, history server untuk aplikasi yang selesai.",
    "Warehouse: halaman Monitor (Admin), query insights (30 hari, Contributor ke atas), DMV (keadaan sekarang, KILL hanya Admin).",
    "Jadwal refresh mati setelah 4 kegagalan beruntun atau error yang tidak bisa dipulihkan, dan dijeda setelah 2 bulan tidak dipakai.",
    "Direct Lake basi karena framing; lambat karena fallback (hanya Direct Lake on SQL).",
    "Notifikasi jadwal untuk email sederhana; Outlook atau Teams untuk satu activity; Activator untuk kondisi dan aksi.",
    "Workspace monitoring untuk log yang bisa dikueri KQL; datanya mulai tercatat sejak dinyalakan.",
    "Interactive dicicil 5 sampai 64 menit, background 24 jam; throttling bertingkat pada 10 menit, 60 menit, dan 24 jam.",
  ],
  jebakan: [
    "Status hijau pada pipeline tidak berarti semua activity berhasil.",
    "Refresh on-demand tidak mengirim email kegagalan.",
    "Notifikasi kegagalan jadwal tidak berlaku untuk run manual.",
    "Rows replicated bukan jumlah baris di tabel tujuan.",
    "Halaman Monitor warehouse hanya untuk Admin, sedangkan query insights cukup Contributor.",
    "KILL memakai session_id dan menghentikan seluruh sesi.",
    "Workspace monitoring tidak mengisi mundur kejadian sebelum dinyalakan.",
    "Metrics app tidak bisa mengirim alert.",
  ],
  lanjut: [
    { judul: "Monitor activities in Microsoft Fabric", url: "https://learn.microsoft.com/en-us/training/modules/monitor-fabric-items/", menit: 61 },
    { judul: "Monitor a Microsoft Fabric data warehouse", url: "https://learn.microsoft.com/en-us/training/modules/monitor-fabric-data-warehouse/", menit: 52 },
    { judul: "Monitor Fabric activity in the monitoring hub", url: "https://microsoftlearning.github.io/mslearn-fabric/Instructions/Labs/18-monitor-hub.html", ket: "Sekitar 30 menit, butuh trial capacity." },
    { judul: "Monitor a data warehouse", url: "https://microsoftlearning.github.io/mslearn-fabric/Instructions/Labs/06c-monitor-data-warehouse.html", ket: "Sekitar 30 menit, mencoba DMV dan query insights." },
  ],
  sumber: [
    { judul: "Monitoring hub", url: "https://learn.microsoft.com/en-us/fabric/admin/monitoring-hub" },
    { judul: "Monitoring hub: job runs", url: "https://learn.microsoft.com/en-us/fabric/admin/monitoring-hub-jobs" },
    { judul: "Monitoring hub alerts", url: "https://learn.microsoft.com/en-us/fabric/admin/monitoring-hub-alerts" },
    { judul: "Spark monitoring best practices", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/spark-monitoring-best-practices" },
    { judul: "Understand monitoring (modul)", url: "https://learn.microsoft.com/en-us/training/modules/monitor-fabric-items/2-understand-monitoring" },
    { judul: "Pipeline runs in monitoring hub", url: "https://learn.microsoft.com/en-us/fabric/data-factory/monitoring-hub-pipeline-runs" },
    { judul: "Monitor pipeline runs", url: "https://learn.microsoft.com/en-us/fabric/data-factory/monitor-pipeline-runs" },
    { judul: "Monitor a Copy job", url: "https://learn.microsoft.com/en-us/fabric/data-factory/monitor-copy-job" },
    { judul: "Monitor Dataflow Gen2", url: "https://learn.microsoft.com/en-us/fabric/data-factory/dataflows-gen2-monitor" },
    { judul: "Monitor mirrored database replication", url: "https://learn.microsoft.com/en-us/fabric/mirroring/monitor" },
    { judul: "Mirroring SQL database: monitor", url: "https://learn.microsoft.com/en-us/fabric/database/sql/mirroring-monitor" },
    { judul: "Mirroring troubleshooting", url: "https://learn.microsoft.com/en-us/fabric/mirroring/troubleshooting" },
    { judul: "Mirrored database operation logs", url: "https://learn.microsoft.com/en-us/fabric/mirroring/monitor-logs" },
    { judul: "Monitor Eventstream", url: "https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/monitor" },
    { judul: "Manage and monitor an eventhouse", url: "https://learn.microsoft.com/en-us/fabric/real-time-intelligence/manage-monitor-eventhouse" },
    { judul: ".show queries", url: "https://learn.microsoft.com/en-us/kusto/management/show-queries-command" },
    { judul: ".show commands-and-queries", url: "https://learn.microsoft.com/en-us/kusto/management/commands-and-queries" },
    { judul: "Spark monitoring overview", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/spark-monitoring-overview" },
    { judul: "Spark application detail monitoring", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/spark-detail-monitoring" },
    { judul: "Spark advisor", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/spark-advisor-introduction" },
    { judul: "Troubleshoot Spark", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/troubleshoot-spark" },
    { judul: "Apache Spark history server", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/apache-spark-history-server" },
    { judul: "Spark permissions and capacity", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/troubleshoot-permissions-capacity" },
    { judul: "Warehouse Monitor page", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/monitor" },
    { judul: "Query insights", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/query-insights" },
    { judul: "Monitor using DMVs", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/monitor-using-dmv" },
    { judul: "Data refresh in Power BI", url: "https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-data" },
    { judul: "Configure scheduled refresh", url: "https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-scheduled-refresh" },
    { judul: "Refresh troubleshooting", url: "https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-troubleshooting-refresh-scenarios" },
    { judul: "How Direct Lake works", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/direct-lake-how-it-works" },
    { judul: "Direct Lake overview", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/direct-lake-overview" },
    { judul: "Direct Lake security", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/direct-lake-security-integration" },
    { judul: "Semantic model refresh activity", url: "https://learn.microsoft.com/en-us/fabric/data-factory/semantic-model-refresh-activity" },
    { judul: "Job scheduler", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/job-scheduler" },
    { judul: "Outlook activity", url: "https://learn.microsoft.com/en-us/fabric/data-factory/outlook-activity" },
    { judul: "Alerts for pipeline runs", url: "https://learn.microsoft.com/en-us/fabric/data-factory/create-alerts-for-pipeline-runs" },
    { judul: "Explore Fabric job events", url: "https://learn.microsoft.com/en-us/fabric/real-time-hub/explore-fabric-job-events" },
    { judul: "Explore Fabric OneLake events", url: "https://learn.microsoft.com/en-us/fabric/real-time-hub/explore-fabric-onelake-events" },
    { judul: "Activator introduction", url: "https://learn.microsoft.com/en-us/fabric/real-time-intelligence/data-activator/activator-introduction" },
    { judul: "Respond with Activator (modul)", url: "https://learn.microsoft.com/en-us/training/modules/monitor-fabric-items/4-take-action-with-activator" },
    { judul: "Workspace monitoring overview", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/workspace-monitoring-overview" },
    { judul: "Enable workspace monitoring", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/enable-workspace-monitoring" },
    { judul: "Pipeline workspace monitoring", url: "https://learn.microsoft.com/en-us/fabric/data-factory/workspace-monitoring" },
    { judul: "Item job event logs", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/item-job-event-logs" },
    { judul: "Eventhouse query logs", url: "https://learn.microsoft.com/en-us/fabric/real-time-intelligence/monitor-logs-query" },
    { judul: "Fabric operations", url: "https://learn.microsoft.com/en-us/fabric/enterprise/fabric-operations" },
    { judul: "Throttling", url: "https://learn.microsoft.com/en-us/fabric/enterprise/throttling" },
    { judul: "Capacity Metrics app", url: "https://learn.microsoft.com/en-us/fabric/enterprise/metrics-app" },
    { judul: "Install the metrics app", url: "https://learn.microsoft.com/en-us/fabric/enterprise/metrics-app-install" },
    { judul: "Lineage", url: "https://learn.microsoft.com/en-us/fabric/governance/lineage" },
    { judul: "Impact analysis", url: "https://learn.microsoft.com/en-us/fabric/governance/impact-analysis" },
  ],
  drills,
};
