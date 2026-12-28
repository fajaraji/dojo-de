// Bagian Fabric, dibuat dari bab persiapan ujian DP-700 yang faktanya diperiksa ke dokumentasi resmi pada 28 Des 2026. Daftar halaman resminya ada di sumber.
import { drills } from "./soal/fabric-10.js";

export default {
  id: "fabric-10",
  part: "fabric",
  title: "Streaming 1: waktu, window, dan Eventstream",
  topik: "Event time, ingestion time, dan processing time, Out-of-order event dan late event, Watermark di streaming, Tumbling window, Hopping window, Sliding window",
  lead: "Malam promo kilat di TokoKita. Tim pemasaran mau angka klik yang bergerak di layar, gudang mau dikabari saat paket terkirim, dan seorang kurir baru saja kehilangan sinyal di basement.",
  pembuka: `<p>Malam promo kilat di TokoKita. Tim pemasaran mau angka klik yang bergerak di layar, gudang mau dikabari saat paket terkirim, dan seorang kurir baru saja kehilangan sinyal di basement. Data tidak lagi menunggu pipeline jam dua pagi. Ia datang terus, kadang telat, kadang dobel.</p>
<p>Di bab ini kamu belajar menghadapinya. Pertama soal jam: mana yang dipakai dan sampai kapan menunggu. Lalu lima cara memotong waktu, semuanya dihitung dari satu data yang sama. Terakhir Eventstream, tempat menyambung sumber, pengolah, dan tujuan tanpa menulis program.</p>`,
  minutes: 75,
  goals: [
    "Membedakan jam kejadian, jam tiba, dan jam pengolahan, lalu memilih yang benar untuk sebuah laporan.",
    "Menjelaskan sampai kapan event yang terlambat masih ditunggu, dan bedanya dengan penanda pada incremental load.",
    "Menghitung sendiri hasil lima jenis window dan memilih yang cocok dari kalimat kebutuhan.",
    "Menyusun eventstream: memilih source, operator, dan destination, lalu menjalankannya.",
    "Memilih mode penyimpanan ke eventhouse dan memahami perilaku tujuan lakehouse.",
    "Merancang pemuatan data streaming yang tahan duplikat, keterlambatan, dan tujuan yang mati.",
  ],
  terms: [
    { term: "event time", def: "Jam saat kejadiannya benar-benar terjadi, dicatat oleh sumber." },
    { term: "ingestion time", def: "Jam saat event masuk ke sistem penerima; di Eventstream sering disebut arrival time (waktu tiba)." },
    { term: "processing time", def: "Jam saat mesin pengolah mengerjakan event." },
    { term: "out-of-order event", def: "Event yang tiba tidak sesuai urutan kejadiannya." },
    { term: "late event", def: "Event yang tiba setelah hitungan untuk rentang waktunya sedang atau sudah dibuat." },
    { term: "watermark (streaming)", def: "Batas seberapa tua event masih ditunggu: event time terbesar yang sudah terlihat dikurangi batas keterlambatan." },
    { term: "window", def: "Potongan waktu tempat event dikumpulkan untuk dihitung." },
    { term: "tumbling window", def: "Window berukuran tetap yang berjejer tanpa tumpang tindih; tiap event dihitung sekali." },
    { term: "hopping window", def: "Window berukuran tetap yang melompat dengan jarak tetap; bisa tumpang tindih." },
    { term: "sliding window", def: "Di Eventstream: window yang mengeluarkan hasil hanya saat isinya berubah. Di Spark nama ini dipakai untuk window tetap yang bergeser." },
    { term: "session window", def: "Window yang mengumpulkan event berdekatan dan ditutup setelah tidak ada event selama timeout." },
    { term: "snapshot window", def: "Pengelompokan event yang cap waktunya persis sama." },
    { term: "source (Eventstream)", def: "Asal event di eventstream, misalnya Azure Event Hubs atau CDC database." },
    { term: "operator (Eventstream)", def: "Kotak pengolah di eventstream, misalnya Filter, Group by, atau Union." },
    { term: "destination (Eventstream)", def: "Tujuan event di eventstream, misalnya Eventhouse, Lakehouse, atau Activator." },
    { term: "default stream", def: "Aliran event mentah yang dibuat otomatis saat source ditambahkan ke eventstream." },
    { term: "custom endpoint", def: "Titik sambung eventstream supaya aplikasimu sendiri bisa mengirim atau membaca event." },
    { term: "connection string", def: "Satu baris teks berisi alamat dan kunci untuk menyambung ke sebuah layanan." },
    { term: "SQL operator", def: "Operator eventstream yang diisi kueri bergaya SQL dengan bahasa Azure Stream Analytics." },
    { term: "derived stream", def: "Aliran baru berisi event hasil olahan operator, bisa dipakai banyak tujuan dan tampil di Real-Time hub." },
    { term: "direct ingestion", def: "Mode destinasi Eventhouse yang menyimpan event apa adanya lewat data connection." },
    { term: "event processing before ingestion", def: "Mode destinasi Eventhouse yang mengolah event dengan operator sebelum menyimpannya." },
    { term: "at-least-once delivery", def: "Jaminan bahwa tiap event dikirim minimal sekali, sehingga duplikat mungkin terjadi." },
    { term: "Schema Registry", def: "Katalog bersama di Real-Time Intelligence untuk menyimpan dan membuat versi skema event." },
  ],
  introduces: [],
  sections: [
    {
      title: "Paket diantar pukul 10.02. Kenapa sistem baru tahu pukul 10.07?",
      topik: "Event time, ingestion time, dan processing time",
      cakup: ["2.3"],
      isi: [
        `<p>Kurir TokoKita mengantar pesanan 1001 ke sebuah apartemen. Pukul 10.02 ia menekan tombol "Terkirim" di ponselnya. Masalahnya, ia sedang di basement dan sinyalnya hilang. Ponsel menyimpan catatan itu dulu, lalu baru mengirimnya pukul 10.07, begitu sinyal kembali.</p>
<p>Di layar gudang, paket itu baru muncul sebagai terkirim pukul 10.07. Bu Ratna bertanya, "Jadi paketnya sampai jam berapa?" Jawabannya pukul 10.02. Tapi sistem baru tahu lima menit kemudian.</p>
<p>Satu kejadian ternyata punya beberapa jam. Coba lihat urutannya:</p>
<div class="tw"><table class="t"><thead><tr><th>Jam</th><th>Yang terjadi pada paket S-9001</th></tr></thead><tbody>
<tr><td>10.02.00</td><td>Kurir menyerahkan paket dan menekan "Terkirim".</td></tr>
<tr><td>10.07.00</td><td>Sinyal kembali. Catatan sampai di sistem penerima TokoKita di cloud.</td></tr>
<tr><td>10.07.30</td><td>Mesin pengolah membaca catatan itu dan menambahkannya ke hitungan.</td></tr>
</tbody></table></div>
<h3>Tiga jam, tiga nama</h3>
<p>Jam pertama adalah saat kejadiannya benar-benar terjadi di dunia nyata. Ini disebut <dfn>event time</dfn>. Yang mencatatnya sumber kejadian, yaitu ponsel kurir. Nilainya ikut tersimpan di dalam catatan, biasanya sebagai kolom seperti <code>event_time</code>.</p>
<p>Jam kedua adalah saat catatan itu masuk ke sistem penerima. Ini disebut <dfn>ingestion time</dfn>. Dokumentasi Eventstream sering menyebutnya <b>arrival time</b>, artinya waktu tiba. Yang mencatatnya sistem penerima, bukan ponsel kurir.</p>
<p>Jam ketiga adalah saat mesin pengolah mengerjakan catatan itu. Ini disebut <dfn>processing time</dfn>. Kalau mesinnya sedang antre atau dinyalakan ulang, jam ini bisa mundur jauh, padahal kejadiannya tidak berubah.</p>
<div class="tw"><table class="t"><thead><tr><th>Waktu</th><th>Pertanyaan yang dijawab</th><th>Nilai untuk S-9001</th></tr></thead><tbody>
<tr><td>Event time</td><td>Kapan paketnya diserahkan?</td><td>10.02.00</td></tr>
<tr><td>Ingestion time (arrival time)</td><td>Kapan catatannya sampai?</td><td>10.07.00</td></tr>
<tr><td>Processing time</td><td>Kapan catatannya diolah?</td><td>10.07.30</td></tr>
</tbody></table></div>
<h3>Kenapa harus dipisah?</h3>
<p>Misalkan TokoKita berjanji paket sampai sebelum pukul 10.05. Kalau kamu memakai event time, S-9001 tepat waktu. Kalau kamu memakai waktu tiba, S-9001 dicap terlambat. Kurirnya ditegur untuk kesalahan yang dibuat sinyal.</p>
<p>Sebaliknya, ada juga pertanyaan yang memang soal waktu tiba. "Berapa catatan yang masuk ke sistem kita antara 10.05 dan 10.10?" dipakai untuk mengukur beban sistem, jadi waktu tiba yang benar.</p>
<aside class="tips"><p>Satu halaman Microsoft tentang waktu (di Azure Stream Analytics, layanan streaming Azure) memakai "processing time" untuk saat event <b>sampai</b> di sistem pengolah. Jadi batas antara ingestion time dan processing time tidak selalu digambar sama. Baca kalimatnya, jangan cuma namanya.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> "When the event occurred" atau "when the customer clicked" menunjuk event time. "When the data arrived" menunjuk arrival time atau ingestion time. "When the engine processes it" menunjuk processing time.</p></aside>
<details class="lanjut"><summary>Siapa saja dan data apa yang dipakai di bagian Fabric</summary>
<p>TokoKita di bagian ini menjual kopi, teh, dan bahan minuman. Datanya sengaja kecil supaya setiap angka bisa kamu hitung sendiri, jadi berbeda dengan database TokoKita yang kamu query di bab-bab SQL. Kode di bagian ini dibaca, bukan dijalankan di halaman, karena butuh Fabric.</p>
<ul><li><b>Bu Ratna</b>: pemilik toko, bertanya soal angka penjualan.</li><li><b>Dimas</b>: analis yang membuat laporan.</li><li><b>Sinta</b>: mengurus aplikasi toko dan databasenya.</li><li><b>Bayu</b>: admin Fabric di kantor.</li></ul>
<div class="tw"><table class="t"><tr><th>order_id</th><th>customer_id</th><th>order_date</th><th>status</th><th class="num">total_amount</th></tr>
<tr><td>1001</td><td>C01</td><td>2026-11-02</td><td>paid</td><td class="num">170.000</td></tr><tr><td>1002</td><td>C02</td><td>2026-11-02</td><td>paid</td><td class="num">30.000</td></tr><tr><td>1003</td><td>C01</td><td>2026-11-03</td><td>cancelled</td><td class="num">45.000</td></tr><tr><td>1004</td><td>C03</td><td>2026-11-03</td><td>paid</td><td class="num">255.000</td></tr><tr><td>1005</td><td>C02</td><td>2026-11-03</td><td>pending</td><td class="num">85.000</td></tr></table></div>
<p>Pelanggan: C01 Andi (Bandung), C02 Budi (Surabaya), C03 Citra (Medan). Produk: K01 Kopi Gayo 85.000, K02 Teh Melati 30.000, K03 Gula Aren 45.000.</p></details>`,
      ],
      cek: { q: "Sensor suhu gudang kopi mencatat 31 derajat pukul 02.00. Jaringan gudang putus, dan catatannya baru masuk ke Fabric pukul 06.00. Laporan harus menunjukkan kapan gudang kepanasan. Waktu mana yang kamu pakai?", opsi: [
        { t: "Waktu tiba pukul 06.00, karena saat itulah Fabric pertama kali menerima dan menyimpan catatan suhunya.", kenapa: "Pukul 06.00 cuma memberi tahu kapan jaringan pulih. Gudangnya sudah panas sejak pukul 02.00." },
        { t: "Event time pukul 02.00, karena itu jam saat suhunya benar-benar terjadi di gudang.", benar: true, kenapa: "Betul. Yang ditanyakan kejadian di gudang, jadi pakai jam yang dicatat sensor." },
        { t: "Waktu saat laporan diolah, karena angka di laporan baru dianggap sah setelah mesin menghitungnya.", kenapa: "Itu processing time. Kalau laporan dijalankan ulang besok, jamnya berubah, padahal gudangnya tidak." },
      ] },
      latihan: ["fabric-10-01"],
    },
    {
      title: "Hitungan per 5 menit: 2 paket atau 1 paket?",
      topik: "Out-of-order event dan late event",
      cakup: ["2.3","2.19"],
      isi: [
        `<p>Dimas diminta membuat angka "jumlah paket terkirim per 5 menit" di layar gudang. Ia punya tiga catatan kurir pagi ini:</p>
<div class="tw"><table class="t"><thead><tr><th>shipment_id</th><th>Diserahkan (event time)</th><th>Sampai di sistem</th></tr></thead><tbody>
<tr><td>S-9001</td><td>10.02</td><td>10.07</td></tr>
<tr><td>S-9002</td><td>10.04</td><td>10.04</td></tr>
<tr><td>S-9004</td><td>10.06</td><td>10.06</td></tr>
</tbody></table></div>
<p>Coba hitung dulu dua kali. Sekali memakai jam diserahkan, sekali memakai jam sampai. Kelompoknya 10.00 sampai 10.05, dan 10.05 sampai 10.10.</p>
<details><summary>Lihat hasilnya</summary><div class="tw"><table class="t"><thead><tr><th>Rentang</th><th>Menurut jam diserahkan</th><th>Menurut jam sampai</th></tr></thead><tbody>
<tr><td>10.00 sampai 10.05</td><td>2 (S-9001, S-9002)</td><td>1 (S-9002)</td></tr>
<tr><td>10.05 sampai 10.10</td><td>1 (S-9004)</td><td>2 (S-9004, S-9001)</td></tr>
</tbody></table></div></details>
<p>Totalnya sama, tiga paket. Tapi pembagiannya terbalik. Kalau Bu Ratna ingin tahu jam berapa gudang paling sibuk mengantar, hitungan menurut jam sampai memberi jawaban yang salah.</p>
<h3>Datang tidak berurutan</h3>
<p>Perhatikan urutan sampainya: S-9002 (10.04), lalu S-9004 (10.06), lalu S-9001 (10.07). Padahal S-9001 diserahkan paling dulu. Event yang tiba tidak sesuai urutan kejadiannya disebut <dfn>out-of-order event</dfn>.</p>
<h3>Datang terlambat</h3>
<p>S-9001 punya masalah kedua. Saat ia tiba pukul 10.07, rentang 10.00 sampai 10.05 sudah lewat. Mungkin angkanya sudah tampil di layar sebagai "1 paket". Event yang tiba setelah hitungan untuk rentangnya sedang atau sudah dibuat disebut <dfn>late event</dfn>. Ini versi streaming dari late-arriving data yang kamu kenal di <a href="#fabric-00">Bab 1</a>.</p>
<p>Keduanya sering terjadi bersamaan, tapi tidak sama:</p>
<ul>
<li><b>Out-of-order</b> soal urutan antarevent. Contoh: klik pukul 10.00.09 tiba sebelum klik pukul 10.00.08, selisih sedetik.</li>
<li><b>Late</b> soal seberapa telat sebuah event dibanding hitungan yang menunggunya. Contoh: catatan kemarin sore baru tiba pagi ini.</li>
</ul>
<h3>Pilihanmu saat menghitung</h3>
<div class="tw"><table class="t"><thead><tr><th>Kamu menghitung menurut</th><th>Untungnya</th><th>Ruginya</th></tr></thead><tbody>
<tr><td>Waktu tiba</td><td>Hasil bisa langsung keluar. Tidak ada yang namanya terlambat.</td><td>Angka berubah kalau jaringan macet, bukan karena kejadiannya.</td></tr>
<tr><td>Event time</td><td>Angka mencerminkan kejadian sebenarnya.</td><td>Mesin harus menunggu sebentar untuk catatan yang terlambat.</td></tr>
</tbody></table></div>
<p>Kalau memilih event time, muncul pertanyaan berikutnya. Menunggunya sampai kapan? Itu urusan bagian selanjutnya.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira event yang terlambat pasti hilang. Tidak. Nasibnya bergantung pada pengaturan: bisa dihitung, bisa digeser jamnya, bisa dibuang.</p></aside>`,
      ],
      cek: { q: "Aplikasi toko mengirim klik A (terjadi 09.00.10) dan klik B (terjadi 09.00.20). B sampai lebih dulu, A menyusul dua detik kemudian, dan hitungan menit itu belum dikeluarkan. Sebutan yang paling pas untuk klik A?", opsi: [
        { t: "Out-of-order event, karena tibanya tidak mengikuti urutan kejadiannya.", benar: true, kenapa: "Betul. A terjadi lebih dulu tapi tiba belakangan. Hitungannya masih terbuka, jadi belum jadi masalah keterlambatan." },
        { t: "Late event, karena hitungan untuk menit 09.00 sudah terlanjur dikeluarkan.", kenapa: "Soalnya bilang hitungan menit itu belum keluar. A cuma salah urutan." },
        { t: "Event duplikat, karena dua klik terjadi di menit yang sama persis.", kenapa: "Dua klik di menit yang sama itu biasa. Duplikat berarti satu kejadian yang sama tercatat dua kali." },
      ] },
      latihan: ["fabric-10-03"],
    },
    {
      title: "Sampai kapan hitungan pukul 10.00 ditunggu?",
      topik: "Watermark di streaming",
      cakup: ["2.3"],
      isi: [
        `<p>Kalau mesin menunggu semua kurir yang sinyalnya hilang, angka pukul 10.00 bisa tidak pernah keluar. Selalu ada kemungkinan satu catatan lagi menyusul besok. Kalau tidak menunggu sama sekali, S-9001 tidak ikut terhitung.</p>
<p>Jalan tengahnya sebuah kesepakatan: "Catatan boleh telat paling lama 10 menit." Mesin memegang satu penanda yang terus maju. Caranya gampang: ambil event time terbesar yang sudah pernah terlihat, lalu kurangi 10 menit.</p>
<div class="tw"><table class="t"><thead><tr><th>Catatan yang tiba</th><th>Event time terbesar</th><th>Batas sekarang</th></tr></thead><tbody>
<tr><td>Kejadian 10.04</td><td>10.04</td><td>09.54</td></tr>
<tr><td>Kejadian 10.21</td><td>10.21</td><td>10.11</td></tr>
<tr><td>Kejadian 10.16</td><td>10.21</td><td>10.11</td></tr>
<tr><td>Kejadian 10.30</td><td>10.30</td><td>10.20</td></tr>
</tbody></table></div>
<p>Lihat baris ketiga. Catatan 10.16 lebih tua dari 10.21, jadi batasnya tidak mundur. Batas ini hanya bergerak maju.</p>
<p>Penanda batas keterlambatan itu namanya <dfn>watermark (streaming)</dfn>. Rumusnya: watermark = event time terbesar dikurangi batas keterlambatan.</p>
<h3>Apa akibatnya?</h3>
<p>Sekarang watermark di 10.20. Tiga hal mengikuti:</p>
<ul>
<li>Catatan dengan event time 10.25 yang baru tiba tetap dihitung. Ia belum melewati batas.</li>
<li>Catatan dengan event time 10.12 yang baru tiba sudah di belakang watermark. Mesin boleh tidak memakainya.</li>
<li>Hitungan untuk rentang yang berakhir sebelum 10.20, misalnya 10.10 sampai 10.15, bisa dianggap selesai dan ditulis.</li>
</ul>
<p>Di dokumentasi Spark milik Fabric ada satu perbedaan halus. Data yang telatnya masih di dalam batas dijamin tidak dibuang. Data yang lebih tua dari itu <b>mungkin</b> masih diproses, tapi tidak dijamin. Jadi jangan berharap, dan jangan juga menganggapnya pasti hilang.</p>
<p>Satu lagi dari halaman yang sama: watermark Spark maju saat ada data baru. Kalau tidak ada event masuk, hasil rentang terakhir bisa tertahan. Azure Stream Analytics, yang mesinnya dipakai juga oleh Eventstream, punya cara tambahan memajukan waktu saat sepi, berdasarkan waktu tiba.</p>
<h3>Panjang atau pendek?</h3>
<div class="tw"><table class="t"><thead><tr><th>Batas keterlambatan</th><th>Hasil hitungan</th><th>Kapan hasil keluar</th><th>Beban mesin</th></tr></thead><tbody>
<tr><td>Pendek, misalnya 10 detik</td><td>Kurir yang telat 5 menit tidak ikut.</td><td>Cepat.</td><td>Ringan.</td></tr>
<tr><td>Panjang, misalnya 30 menit</td><td>Lebih lengkap.</td><td>Lambat.</td><td>Lebih berat, karena banyak hitungan dibiarkan terbuka.</td></tr>
</tbody></table></div>
<h3>Di Eventstream</h3>
<p>Kalau kamu mengolah event dengan menulis kode di Eventstream, ada pengaturan lanjutan untuk dua batas: event yang <b>terlambat</b> (selisih waktu kejadian dan waktu tiba) dan event yang <b>tidak berurutan</b>. Di Azure Stream Analytics, event yang melewati batas bisa dibuang (<b>drop</b>) atau jamnya digeser ke batas terakhir yang diterima (<b>adjust</b>). Nilai bawaan di layar Eventstream tidak saya temukan di dokumentasinya, jadi lihat di layarnya.</p>
<p>Di mesin ini kedua batas diukur berbeda, dan tidak persis sama dengan rumus di atas. Batas <b>terlambat</b> membandingkan jam kejadian dengan jam tiba. Contoh: batasnya 5 menit, kejadian 10.02 baru tiba 10.09, jadi telat 7 menit. Dengan drop, event itu dibuang. Dengan adjust, jamnya digeser menjadi 10.04 (10.09 dikurangi 5 menit). Batas <b>tidak berurutan</b> membandingkan dengan event time terbesar yang sudah terlihat, dan batas inilah yang dipakai menghitung watermark selama event masih masuk.</p>
<h3>Awas, nama kembar</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Watermark di incremental load (<a href="#fabric-06">Bab 7</a>)</th><th>Watermark di streaming</th></tr></thead><tbody>
<tr><td>Isinya</td><td>Nilai terakhir yang sudah dimuat, misalnya <code>updated_at</code> terbesar.</td><td>Batas seberapa tua event masih ditunggu.</td></tr>
<tr><td>Gunanya</td><td>Run berikutnya mulai dari mana.</td><td>Kapan hitungan boleh ditutup.</td></tr>
<tr><td>Yang menyimpan</td><td>Kamu, biasanya di control table.</td><td>Mesin streaming, selama kueri berjalan.</td></tr>
</tbody></table></div>
<aside class="soal"><p><b>Di soal ujian.</b> "Events can arrive up to 10 minutes late and must still be counted" meminta batas keterlambatan 10 menit pada kolom event time. Kata "watermark" bersama "control table" atau "last loaded value" bicara soal incremental load.</p></aside>`,
      ],
      cek: { q: "Batas keterlambatan 5 menit. Event time terbesar yang sudah tiba 14.30. Lalu datang catatan dengan event time 14.27. Apa yang terjadi?", opsi: [
        { t: "Catatan dibuang, karena 14.27 lebih kecil daripada event time terbesar yang sudah terlihat mesin.", kenapa: "Batasnya bukan event time terbesar, melainkan angka itu dikurangi 5 menit, yaitu 14.25." },
        { t: "Catatan tetap dihitung, karena 14.27 masih di depan watermark, yaitu 14.25.", benar: true, kenapa: "Betul. 14.30 dikurangi 5 menit sama dengan 14.25, dan 14.27 lebih baru dari itu." },
        { t: "Catatan disimpan di control table dan baru dihitung pada run berikutnya, seperti incremental load.", kenapa: "Itu mencampur dua watermark. Watermark streaming tidak ada hubungannya dengan control table." },
      ] },
      latihan: ["fabric-10-02"],
    },
    {
      title: "Berapa klik keranjang tiap 5 menit?",
      topik: "Tumbling window",
      cakup: ["2.19"],
      isi: [
        `<p>Malam ini ada promo kilat. Tim pemasaran minta satu angka: berapa kali tombol "tambah ke keranjang" diklik, diperbarui tiap 5 menit.</p>
<p>Aliran klik tidak ada ujungnya, jadi kamu tidak bisa menunggu "semua data" lalu menjumlahkan. Kamu harus memotong waktu menjadi potongan, lalu menghitung isi tiap potongan. Potongan waktu untuk dihitung ini namanya <dfn>window</dfn>.</p>
<p>Ini data kliknya. Tujuh event yang sama akan kita pakai untuk semua jenis window, supaya bedanya kelihatan.</p>
<div class="tw"><table class="t"><thead><tr><th>Event</th><th>Jam klik (event time)</th><th>Produk</th></tr></thead><tbody>
<tr><td>E1</td><td>20.01</td><td>K01</td></tr>
<tr><td>E2</td><td>20.02</td><td>K02</td></tr>
<tr><td>E3</td><td>20.05 tepat</td><td>K01</td></tr>
<tr><td>E4</td><td>20.07</td><td>K03</td></tr>
<tr><td>E5</td><td>20.07 (sama persis dengan E4)</td><td>K01</td></tr>
<tr><td>E6</td><td>20.13</td><td>K02</td></tr>
<tr><td>E7</td><td>20.14</td><td>K01</td></tr>
</tbody></table></div>
<h3>Potongan yang berjejer rapat</h3>
<p>Cara paling lurus: potong waktu jadi kotak 5 menit yang berjejer, tanpa celah dan tanpa tumpang tindih. Coba masukkan sendiri ketujuh event ke kotaknya. Hati-hati dengan E3, yang jatuh tepat di 20.05.</p>
<p>Aturan di Eventstream: sebuah window <b>tidak</b> memuat event tepat di jam mulainya, dan <b>memuat</b> event tepat di jam akhirnya. Kita tulis (20.00, 20.05]. Kurung biasa berarti jam itu tidak ikut, kurung siku berarti ikut.</p>
<div class="tw"><table class="t"><thead><tr><th>Window</th><th>Isinya</th><th>Jumlah</th><th>Hasil keluar, bercap jam</th></tr></thead><tbody>
<tr><td>(20.00, 20.05]</td><td>E1, E2, E3</td><td>3</td><td>20.05</td></tr>
<tr><td>(20.05, 20.10]</td><td>E4, E5</td><td>2</td><td>20.10</td></tr>
<tr><td>(20.10, 20.15]</td><td>E6, E7</td><td>2</td><td>20.15</td></tr>
</tbody></table></div>
<p>3 + 2 + 2 = 7. Setiap event dihitung tepat sekali. Window seperti ini namanya <dfn>tumbling window</dfn>.</p>
<p>Tiga sifatnya:</p>
<ul>
<li>Ukurannya tetap. Di contoh ini selalu 5 menit.</li>
<li>Tidak tumpang tindih.</li>
<li>Satu event tidak bisa masuk dua window.</li>
</ul>
<h3>Bentuk kodenya</h3>
<p>Di Eventstream, window bisa ditulis sebagai kueri mirip SQL. Bahasanya sama dengan Azure Stream Analytics, layanan streaming di Azure.</p>
<pre class="sql"><code>SELECT System.Timestamp() AS WindowEnd, COUNT(*) AS klik
INTO HasilKlik
FROM KlikWeb TIMESTAMP BY event_time
GROUP BY TumblingWindow(minute, 5)</code></pre>
<ul>
<li><code>System.Timestamp()</code> memberi jam akhir window.</li>
<li><code>INTO HasilKlik</code> menyebut tujuan hasilnya.</li>
<li><code>TIMESTAMP BY event_time</code> menyuruh mesin memakai jam klik. Tanpa baris ini, mesin memakai waktu tiba.</li>
<li><code>TumblingWindow(minute, 5)</code> berarti kotak 5 menit yang berjejer.</li>
</ul>
<p>Hasilnya tiga baris: (20.05, 3), (20.10, 2), (20.15, 2).</p>
<p>Berlaku untuk semua jenis window: hasilnya keluar di <b>akhir</b> window, satu hasil per window (atau per kelompok di dalamnya), dan cap waktunya adalah jam akhir itu. Ukuran window paling besar 7 hari.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Aturan batas ini tidak berlaku di semua alat. <code>bin()</code> di KQL (<a href="#fabric-05">Bab 6</a>) membulatkan ke bawah, jadi event pukul 20.05 masuk kelompok yang <b>mulai</b> 20.05 dan dicap 20.05. Fungsi <code>window()</code> di Spark juga memuat jam mulai, bukan jam akhir. Di Eventstream, E3 pukul 20.05 masuk window yang <b>berakhir</b> 20.05.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> "Every 5 minutes", "non-overlapping", dan "each event must be counted exactly once" mengarah ke tumbling window.</p></aside>`,
      ],
      cek: { q: "Ada klik ke-8 tepat pukul 20.10. Dengan tumbling window 5 menit seperti di atas, ia masuk hitungan yang mana?", opsi: [
        { t: "Window (20.05, 20.10], sehingga hasil bercap 20.10 naik dari 2 menjadi 3.", benar: true, kenapa: "Betul. Jam akhir window ikut dihitung, jam mulainya tidak." },
        { t: "Window (20.10, 20.15], sehingga hasil bercap 20.15 naik dari 2 menjadi 3.", kenapa: "20.10 adalah jam mulai window itu, dan event tepat di jam mulai tidak ikut." },
        { t: "Keduanya, karena 20.10 adalah batas yang dimiliki bersama oleh dua window.", kenapa: "Tumbling window tidak pernah menghitung satu event dua kali. Batas itu milik window yang berakhir di sana." },
      ] },
      latihan: ["fabric-10-04"],
    },
    {
      title: "Tiap 5 menit, tapi yang dihitung 10 menit terakhir",
      topik: "Hopping window",
      cakup: ["2.19"],
      isi: [
        `<p>Kepala pemasaran mengubah permintaannya: "Angka 5 menit terlalu naik turun. Tiap 5 menit, tampilkan jumlah klik <b>10 menit terakhir</b>."</p>
<p>Sekarang ada dua angka yang berbeda: seberapa lebar potongannya (10 menit) dan seberapa sering potongan baru dibuat (5 menit). Karena potongannya lebih lebar daripada jaraknya, mereka saling menindih.</p>
<p>Ketujuh eventnya masih sama: 20.01, 20.02, 20.05, 20.07, 20.07, 20.13, 20.14. Aturan batasnya juga sama, jam mulai tidak ikut dan jam akhir ikut. Coba isi tabelnya sebelum melihat jawabannya.</p>
<div class="tw"><table class="t"><thead><tr><th>Window</th><th>Isinya</th><th>Jumlah</th></tr></thead><tbody>
<tr><td>(19.55, 20.05]</td><td>E1, E2, E3</td><td>3</td></tr>
<tr><td>(20.00, 20.10]</td><td>E1, E2, E3, E4, E5</td><td>5</td></tr>
<tr><td>(20.05, 20.15]</td><td>E4, E5, E6, E7</td><td>4</td></tr>
<tr><td>(20.10, 20.20]</td><td>E6, E7</td><td>2</td></tr>
</tbody></table></div>
<p>Jumlahkan kolom terakhir: 3 + 5 + 4 + 2 = 14. Itu dua kali 7, karena tiap event masuk ke dua window. Perhatikan E3 pukul 20.05: ia ada di window yang berakhir 20.05 dan yang berakhir 20.10, tapi tidak di window yang <b>mulai</b> 20.05.</p>
<p>Setelah 20.20 tidak ada baris lagi, karena window (20.15, 20.25] kosong.</p>
<p>Potongan selebar tetap yang melompat dengan jarak tetap ini namanya <dfn>hopping window</dfn>.</p>
<pre class="sql"><code>SELECT System.Timestamp() AS WindowEnd, COUNT(*) AS klik
INTO HasilKlik
FROM KlikWeb TIMESTAMP BY event_time
GROUP BY HoppingWindow(minute, 10, 5)</code></pre>
<p>Di <code>HoppingWindow(minute, 10, 5)</code>, angka pertama adalah <b>ukuran</b> window, angka kedua <b>jarak lompatan</b> (hop). Urutannya sering dibalik orang.</p>
<div class="tw"><table class="t"><thead><tr><th>Perbandingan hop dan ukuran</th><th>Yang terjadi</th></tr></thead><tbody>
<tr><td>Hop lebih kecil dari ukuran</td><td>Window tumpang tindih. Satu event bisa dihitung beberapa kali.</td></tr>
<tr><td>Hop sama dengan ukuran</td><td>Sama persis dengan tumbling window.</td></tr>
</tbody></table></div>
<p>Ada satu parameter keempat yang jarang dipakai, <code>offset</code>. Kalau ditulis <code>Offset(millisecond, -1)</code>, aturan batasnya bergeser sehingga jam mulai ikut dan jam akhir tidak.</p>
<h3>Kapan hopping, kapan tidak?</h3>
<p>Pakai hopping kalau kamu mau angka yang lebih halus: rentang lebar supaya tidak naik turun tajam, tapi sering diperbarui. Harganya, hitungan yang sama dikerjakan berulang, dan hasilnya tidak boleh dijumlahkan begitu saja. Di tabel tadi, menjumlahkan keempat baris memberi 14 klik, padahal kliknya cuma 7. Kalau yang kamu butuhkan adalah total yang bisa dijumlahkan, pakai tumbling.</p>
<aside class="soal"><p><b>Di soal ujian.</b> "Every minute, report the number of clicks in the last five minutes": ada dua angka waktu, frekuensi dan rentang. Itu hopping window, ditulis <code>HoppingWindow(minute, 5, 1)</code>.</p></aside>`,
      ],
      cek: { q: "Dimas menulis HoppingWindow(minute, 15, 3). Kira-kira satu klik akan ikut dihitung di berapa window?", opsi: [
        { t: "Di satu window saja, karena setiap klik hanya punya satu jam kejadian di dalam catatannya.", kenapa: "Satu jam kejadian bisa tercakup banyak potongan yang saling menindih. Itu yang terjadi kalau hop lebih kecil dari ukuran." },
        { t: "Di 3 window, karena angka terakhir yang ditulis di dalam fungsinya adalah 3.", kenapa: "Angka 3 adalah jarak lompatan dalam menit, bukan jumlah window." },
        { t: "Di 5 window, karena lebar 15 menit dibagi lompatan 3 menit sama dengan 5.", benar: true, kenapa: "Betul. Window baru dibuat tiap 3 menit, dan masing-masing menjangkau 15 menit ke belakang." },
      ] },
      latihan: ["fabric-10-06"],
    },
    {
      title: "Beri tahu aku begitu isinya berubah",
      topik: "Sliding window",
      cakup: ["2.19"],
      isi: [
        `<p>Sinta, yang mengurus aplikasi toko, punya kebutuhan lain. "Kalau dalam 5 menit terakhir ada 3 klik atau lebih, aku mau tahu <b>saat itu juga</b>. Jangan tunggu jam 20.10."</p>
<p>Tumbling dan hopping hanya melapor di jam-jam yang sudah dijadwalkan. Lonjakan di tengah jadwal bisa terlewat atau terlambat diketahui. Sinta butuh window 5 menit yang selalu menengok ke belakang dari "sekarang".</p>
<p>Tapi "sekarang" ada di setiap detik, jadi windownya tidak terhitung banyaknya. Triknya: mesin hanya menghitung ulang saat <b>isinya berubah</b>. Isinya berubah dalam dua keadaan saja. Ada event masuk, atau ada event yang umurnya sudah genap 5 menit sehingga keluar.</p>
<p>Ayo runut satu per satu dengan data yang sama. Window pada jam t memuat (t dikurangi 5 menit, t].</p>
<div class="tw"><table class="t"><thead><tr><th>Jam</th><th>Yang berubah</th><th>Isi 5 menit terakhir</th><th>Jumlah</th></tr></thead><tbody>
<tr><td>20.01</td><td>E1 masuk</td><td>E1</td><td>1</td></tr>
<tr><td>20.02</td><td>E2 masuk</td><td>E1, E2</td><td>2</td></tr>
<tr><td>20.05</td><td>E3 masuk</td><td>E1, E2, E3</td><td>3</td></tr>
<tr><td>20.06</td><td>E1 keluar</td><td>E2, E3</td><td>2</td></tr>
<tr><td>20.07</td><td>E4 dan E5 masuk, E2 keluar</td><td>E3, E4, E5</td><td>3</td></tr>
<tr><td>20.10</td><td>E3 keluar</td><td>E4, E5</td><td>2</td></tr>
<tr><td>20.13</td><td>E6 masuk</td><td>E6</td><td>1</td></tr>
<tr><td>20.14</td><td>E7 masuk</td><td>E6, E7</td><td>2</td></tr>
<tr><td>20.18</td><td>E6 keluar</td><td>E7</td><td>1</td></tr>
</tbody></table></div>
<p>Dua jam yang tidak ada di tabel: 20.12 (E4 dan E5 keluar) dan 20.19 (E7 keluar). Di dua saat itu window jadi kosong, dan window kosong tidak menghasilkan baris. Setiap window pasti berisi minimal satu event.</p>
<p>Perhatikan 20.06. E1 pukul 20.01 sudah keluar, karena jam mulai window (20.01) tidak ikut dihitung.</p>
<p>Window yang melapor hanya saat isinya berubah ini namanya <dfn>sliding window</dfn>.</p>
<pre class="sql"><code>SELECT System.Timestamp() AS WindowEnd, COUNT(*) AS klik
INTO PeringatanRamai
FROM KlikWeb TIMESTAMP BY event_time
GROUP BY SlidingWindow(minute, 5)
HAVING COUNT(*) &gt;= 3</code></pre>
<p><code>HAVING</code> menyaring hasil hitungan, sama seperti di SQL biasa. Dari sembilan baris di tabel, yang lolos cuma dua: (20.05, 3) dan (20.07, 3). Sinta mendapat kabar pukul 20.05, bukan menunggu jadwal.</p>
<h3>Nama yang sama, arti lain di Spark</h3>
<p>Dokumentasi Spark di Fabric memakai "sliding window" untuk window berukuran tetap yang bergeser tiap selang tertentu, misalnya window 10 menit yang bergeser tiap 1 menit. Di Eventstream, itu namanya hopping window. Jadi lihat dulu soalnya bicara soal alat apa.</p>
<aside class="soal"><p><b>Di soal ujian.</b> "Only when the content of the window changes" atau "as soon as more than N events occur within the last M minutes" mengarah ke sliding window.</p></aside>`,
      ],
      cek: { q: "Di data tadi, kenapa sliding window 5 menit tidak mengeluarkan baris apa pun antara 20.08 dan 20.09?", opsi: [
        { t: "Karena window-nya kosong pada menit itu, sehingga tidak ada satu pun event yang bisa dihitung.", kenapa: "Windownya tidak kosong. Pada 20.08 isinya E3, E4, dan E5." },
        { t: "Karena isi window tidak berubah: tidak ada event yang masuk dan tidak ada yang keluar.", benar: true, kenapa: "Betul. Sliding window hanya melapor saat ada perubahan isi." },
        { t: "Karena sliding window hanya melapor pada kelipatan 5 menit, misalnya 20.05 dan 20.10.", kenapa: "Itu sifat tumbling window. Di tabel ada baris pukul 20.01, 20.06, dan 20.13." },
      ] },
      latihan: ["fabric-10-07"],
    },
    {
      title: "Satu kunjungan belanja selesai kalau pembelinya diam",
      topik: "Session window",
      cakup: ["2.19"],
      isi: [
        `<p>Bu Ratna bertanya, "Sekali orang mampir, berapa kali ia klik sebelum pergi?" Kunjungan tidak punya panjang tetap. Ada yang 2 menit, ada yang 40 menit. Memotong per 5 menit akan membelah satu kunjungan menjadi beberapa bagian.</p>
<p>Ukuran yang lebih masuk akal: kunjungan dianggap selesai kalau tidak ada klik lagi selama 5 menit. Batas diam ini disebut <b>timeout</b>.</p>
<p>Pakai data yang sama, anggap semuanya dari satu pembeli. Lihat jarak antarklik:</p>
<div class="tw"><table class="t"><thead><tr><th>Dari</th><th>Ke</th><th>Jarak</th><th>Masih satu kunjungan?</th></tr></thead><tbody>
<tr><td>E1 20.01</td><td>E2 20.02</td><td>1 menit</td><td>Ya</td></tr>
<tr><td>E2 20.02</td><td>E3 20.05</td><td>3 menit</td><td>Ya</td></tr>
<tr><td>E3 20.05</td><td>E4 dan E5 20.07</td><td>2 menit</td><td>Ya</td></tr>
<tr><td>E5 20.07</td><td>E6 20.13</td><td>6 menit</td><td>Tidak, lebih dari timeout</td></tr>
<tr><td>E6 20.13</td><td>E7 20.14</td><td>1 menit</td><td>Ya</td></tr>
</tbody></table></div>
<p>Hasilnya dua kunjungan:</p>
<div class="tw"><table class="t"><thead><tr><th>Kunjungan</th><th>Isinya</th><th>Jumlah</th><th>Ditutup pukul</th></tr></thead><tbody>
<tr><td>Pertama</td><td>E1, E2, E3, E4, E5</td><td>5</td><td>20.12 (klik terakhir 20.07 tambah 5 menit)</td></tr>
<tr><td>Kedua</td><td>E6, E7</td><td>2</td><td>20.19 (20.14 tambah 5 menit)</td></tr>
</tbody></table></div>
<p>Panjang tiap window ditentukan datanya sendiri, dan masa sepi tidak menghasilkan apa-apa. Window seperti ini namanya <dfn>session window</dfn>.</p>
<pre class="sql"><code>SELECT user_id, System.Timestamp() AS SessionEnd, COUNT(*) AS klik
INTO HasilKunjungan
FROM KlikWeb TIMESTAMP BY event_time
GROUP BY user_id, SessionWindow(minute, 5, 60) OVER (PARTITION BY user_id)</code></pre>
<p>Tiga hal diatur di baris terakhir:</p>
<ul>
<li>Angka <code>5</code> adalah timeout.</li>
<li>Angka <code>60</code> adalah durasi maksimum, supaya pembeli yang klik terus tidak membuat window yang tidak pernah tutup.</li>
<li><code>OVER (PARTITION BY user_id)</code> membuat tiap pembeli punya kunjungannya sendiri. Ini disebut kunci partisi dan sifatnya pilihan. Tanpa itu, klik semua orang dicampur.</li>
</ul>
<h3>Durasi maksimum agak longgar</h3>
<p>Mesin tidak memeriksa durasi maksimum setiap saat. Ia memeriksanya di titik yang jaraknya sebesar durasi itu sendiri. Contoh dengan maksimum 10 menit: titik periksanya 20.00, 20.10, 20.20, dan seterusnya. Klik datang tiap 2 menit mulai 20.01. Di 20.10, window baru berumur 9 menit, jadi lolos. Di 20.20 umurnya sudah 19 menit, lalu ditutup dan window baru dibuka di titik itu. Karena itu, panjang sebenarnya bisa sampai dua kali maksimum.</p>
<aside class="soal"><p><b>Di soal ujian.</b> "A session ends after 30 minutes of inactivity" berarti session window dengan timeout 30 menit. "Per user" berarti pakai kunci partisi.</p></aside>`,
      ],
      cek: { q: "Dengan data yang sama, timeout diubah menjadi 10 menit (maksimum 60 menit). Berapa kunjungan yang terbentuk?", opsi: [
        { t: "Dua kunjungan seperti semula, karena jeda dari 20.07 ke 20.13 tetap memisahkan klik.", kenapa: "Jeda 6 menit itu sekarang lebih pendek daripada timeout 10 menit, jadi tidak memisahkan apa pun." },
        { t: "Satu kunjungan berisi 7 klik, karena tidak ada jeda yang melewati 10 menit.", benar: true, kenapa: "Betul. Jeda terpanjang cuma 6 menit. Window ditutup 10 menit setelah 20.14." },
        { t: "Tujuh kunjungan, karena setiap klik memulai window sendiri selama 10 menit.", kenapa: "Klik yang datang sebelum timeout habis memperpanjang window yang sudah ada, bukan membuat yang baru." },
      ] },
      latihan: ["fabric-10-08"],
    },
    {
      title: "Yang terjadi persis bersamaan, dan banyak window sekaligus",
      topik: "Snapshot window dan fungsi Windows()",
      cakup: ["2.19"],
      isi: [
        `<p>Sinta curiga aplikasinya kadang mengirim dua klik pada waktu yang sama persis. Ia tidak butuh potongan 5 menit. Ia cuma mau mengumpulkan event yang cap waktunya sama.</p>
<p>Dari tujuh event tadi, hanya E4 dan E5 yang kembar jamnya, keduanya 20.07. Hasil pengelompokan per jam yang sama:</p>
<div class="tw"><table class="t"><thead><tr><th>Cap waktu</th><th>Isinya</th><th>Jumlah</th></tr></thead><tbody>
<tr><td>20.01</td><td>E1</td><td>1</td></tr>
<tr><td>20.02</td><td>E2</td><td>1</td></tr>
<tr><td>20.05</td><td>E3</td><td>1</td></tr>
<tr><td>20.07</td><td>E4, E5</td><td>2</td></tr>
<tr><td>20.13</td><td>E6</td><td>1</td></tr>
<tr><td>20.14</td><td>E7</td><td>1</td></tr>
</tbody></table></div>
<p>Pengelompokan ini namanya <dfn>snapshot window</dfn>. Tidak ada ukuran, tidak ada lompatan. Tidak ada juga fungsi khususnya. Kamu cukup menaruh <code>System.Timestamp()</code> di <code>GROUP BY</code>:</p>
<pre class="sql"><code>SELECT System.Timestamp() AS Jam, COUNT(*) AS klik
INTO HasilKembar
FROM KlikWeb TIMESTAMP BY event_time
GROUP BY System.Timestamp()</code></pre>
<p>"Sama" di sini berarti sama persis sampai pecahan terkecil yang dicatat. Klik 20.07.00.100 dan 20.07.00.200 tidak masuk satu kelompok.</p>
<p>Kalau <code>System.Timestamp()</code> ditulis bersama fungsi window lain, ia cuma dianggap kolom pengelompok biasa. Kalau dibungkus perhitungan, misalnya <code>DATEPART(minute, System.Timestamp())</code> sendirian, kuerinya gagal karena mesin tidak menemukan window.</p>
<h3>Beberapa window dalam satu kueri</h3>
<p>Tim pemasaran sekarang mau angka 5 menit <b>dan</b> 15 menit. Menulis dua kueri bisa, tapi ada jalan yang lebih ringkas: fungsi <code>Windows()</code>, dengan huruf s di belakang.</p>
<pre class="sql"><code>SELECT System.Window().Id AS jenis, System.Timestamp() AS WindowEnd, COUNT(*) AS klik
INTO HasilGabung
FROM KlikWeb TIMESTAMP BY event_time
GROUP BY Windows(
    Window('5 menit', TumblingWindow(minute, 5)),
    Window('15 menit', TumblingWindow(minute, 15)))</code></pre>
<p>Hasilnya gabungan dari kedua window. <code>System.Window().Id</code> memberi tahu baris itu milik yang mana:</p>
<div class="tw"><table class="t"><thead><tr><th>jenis</th><th>WindowEnd</th><th>klik</th></tr></thead><tbody>
<tr><td>5 menit</td><td>20.05</td><td>3</td></tr>
<tr><td>5 menit</td><td>20.10</td><td>2</td></tr>
<tr><td>5 menit</td><td>20.15</td><td>2</td></tr>
<tr><td>15 menit</td><td>20.15</td><td>7</td></tr>
</tbody></table></div>
<p>Aturannya:</p>
<ul>
<li>Nama (ID) diberikan ke semua window, atau tidak sama sekali. Tanpa nama, <code>System.Window().Id</code> bernilai null.</li>
<li>ID harus unik, huruf besar dan kecil dianggap sama.</li>
<li><code>Windows()</code> tidak boleh ditaruh di dalam <code>Windows()</code> lain.</li>
<li>Jenis window boleh dicampur, misalnya tumbling dengan hopping.</li>
</ul>
<h3>Kapan dipakai?</h3>
<p>Snapshot jarang dipakai sendirian untuk laporan waktu, karena jam yang persis sama biasanya kebetulan. Ia berguna untuk dua hal. Mencari event kembar, seperti dugaan Sinta. Atau mengumpulkan hasil yang sudah diberi cap jam yang sama oleh window sebelumnya: kalau langkah pertama mengeluarkan satu baris per produk bercap 20.05, langkah kedua bisa menjumlahkan semua produk di cap itu dengan <code>GROUP BY System.Timestamp()</code>.</p>
<aside class="soal"><p><b>Di soal ujian.</b> "Events that have the same timestamp" berarti snapshot. "Compute results for several window definitions in one query" berarti Windows().</p></aside>`,
      ],
      cek: { q: "Kepala gudang minta jumlah scan barang per 1 menit, per 10 menit, dan per 60 menit, dalam satu kueri Eventstream, dengan hasil yang bisa dibedakan. Apa yang kamu tulis?", opsi: [
        { t: "Windows() berisi tiga definisi window yang masing-masing diberi ID, lalu membaca System.Window().Id.", benar: true, kenapa: "Betul. Satu kueri, tiga window, dan tiap baris hasil membawa nama windownya." },
        { t: "Tiga fungsi TumblingWindow ditulis berderet langsung di GROUP BY, dipisahkan dengan tanda koma.", kenapa: "Dua fungsi window tidak boleh ditulis berderet seperti itu di GROUP BY. Bungkus dengan Windows()." },
        { t: "Snapshot window dengan System.Timestamp(), karena tiap hasil sudah membawa cap waktunya sendiri.", kenapa: "Snapshot hanya mengelompokkan event yang jamnya persis sama. Tidak ada rentang 1, 10, atau 60 menit." },
      ] },
      latihan: ["fabric-10-10"],
    },
    {
      title: "Lima permintaan, lima window: latihan memilih",
      topik: "Memilih jenis window",
      cakup: ["2.19"],
      isi: [
        `<p>Hari Senin, lima permintaan masuk sekaligus. Data kliknya sama. Yang berbeda cuma kalimat permintaannya, dan kalimat itulah yang menentukan windownya.</p>
<p>Coba tebak sendiri dulu:</p>
<ol>
<li>"Total penjualan tiap jam, jangan ada pesanan terhitung dua kali."</li>
<li>"Tiap menit, tampilkan jumlah klik 5 menit terakhir."</li>
<li>"Kabari begitu ada lebih dari 3 pembayaran gagal dalam 10 menit."</li>
<li>"Ukur lama tiap kunjungan. Kunjungan selesai setelah 30 menit tanpa klik."</li>
<li>"Hitung berapa sensor yang melapor pada saat yang persis sama."</li>
</ol>
<details><summary>Lihat jawabannya</summary><p>1 tumbling. 2 hopping dengan ukuran 5 dan lompatan 1. 3 sliding berukuran 10 menit dengan <code>HAVING</code>. 4 session dengan timeout 30 menit, dipisah per pembeli. 5 snapshot.</p></details>
<h3>Cara berpikirnya</h3>
<p>Ajukan pertanyaan ini berurutan. Berhenti begitu ketemu "ya".</p>
<ol>
<li>Kelompoknya ditentukan oleh jam yang sama persis? Pakai snapshot.</li>
<li>Kelompoknya berakhir karena pengguna diam? Pakai session.</li>
<li>Hasil harus keluar begitu isinya berubah, tanpa jadwal? Pakai sliding.</li>
<li>Ada dua angka waktu (tiap sekian, untuk sekian terakhir) yang berbeda? Pakai hopping.</li>
<li>Sisanya, satu angka waktu yang berulang, pakai tumbling.</li>
</ol>
<h3>Ringkasan lima window</h3>
<div class="tw"><table class="t"><thead><tr><th>Window</th><th>Panjangnya</th><th>Hasil keluar kapan</th><th>Satu event bisa dihitung</th><th>Hasil data contoh</th></tr></thead><tbody>
<tr><td>Tumbling 5</td><td>Tetap</td><td>Tiap 5 menit</td><td>Sekali</td><td>3, 2, 2</td></tr>
<tr><td>Hopping 10 lompat 5</td><td>Tetap</td><td>Tiap lompatan</td><td>Beberapa kali</td><td>3, 5, 4, 2</td></tr>
<tr><td>Sliding 5</td><td>Tetap</td><td>Saat isi berubah</td><td>Beberapa kali</td><td>1, 2, 3, 2, 3, 2, 1, 2, 1</td></tr>
<tr><td>Session timeout 5</td><td>Mengikuti data</td><td>Saat timeout atau batas maksimum</td><td>Sekali</td><td>5, 2</td></tr>
<tr><td>Snapshot</td><td>Satu titik waktu</td><td>Tiap cap waktu yang berbeda</td><td>Sekali</td><td>1, 1, 1, 2, 1, 1</td></tr>
</tbody></table></div>
<p>Angkanya berbeda jauh, padahal datanya sama. Karena itu "berapa klik per 5 menit" belum lengkap. Kamu juga harus tahu window yang mana.</p>
<h3>Nama fungsi di kode</h3>
<div class="tw"><table class="t"><thead><tr><th>Window</th><th>Ditulis di GROUP BY</th></tr></thead><tbody>
<tr><td>Tumbling</td><td><code>TumblingWindow(minute, 5)</code></td></tr>
<tr><td>Hopping</td><td><code>HoppingWindow(minute, ukuran, lompatan)</code></td></tr>
<tr><td>Sliding</td><td><code>SlidingWindow(minute, ukuran)</code></td></tr>
<tr><td>Session</td><td><code>SessionWindow(minute, timeout, maksimum)</code></td></tr>
<tr><td>Snapshot</td><td><code>System.Timestamp()</code></td></tr>
</tbody></table></div>
<aside class="jebak"><p><b>Yang sering salah.</b> Menghitung menurut waktu tiba tanpa sadar. Semua window di atas memakai event time hanya kalau kamu menulis <code>TIMESTAMP BY</code>.</p></aside>`,
      ],
      cek: { q: `Bunyi permintaannya: "Setiap 30 detik, hitung pesanan yang masuk selama 2 menit terakhir." Mana yang tepat?`, opsi: [
        { t: "Tumbling window 2 menit, karena pesanan dihitung dalam potongan yang ukurannya tetap.", kenapa: "Tumbling 2 menit hanya melapor tiap 2 menit, bukan tiap 30 detik." },
        { t: "Sliding window 30 detik, karena angkanya harus terus diperbarui mengikuti pesanan baru.", kenapa: "Ukurannya salah, dan sliding tidak mengikuti jadwal tiap 30 detik." },
        { t: "HoppingWindow(second, 120, 30), dengan ukuran 120 detik dan lompatan 30 detik.", benar: true, kenapa: "Betul. Dua angka waktu yang berbeda, dan yang lebih sering adalah lompatannya." },
      ] },
      latihan: ["fabric-10-09"],
    },
    {
      title: "Menyambung aliran klik ke Fabric tanpa menulis program",
      topik: "Eventstream: source, default stream, Edit mode, Publish, Live view",
      cakup: ["2.16"],
      isi: [
        `<p>Sinta sudah membuat situs toko mengirim setiap klik ke Azure Event Hubs, layanan penerima event yang kamu temui di <a href="#fabric-00">Bab 1</a>. Sekarang giliranmu: klik itu harus sampai di Fabric, disaring, lalu disimpan. Kamu belum mau menulis program apa pun.</p>
<p>Di <a href="#fabric-01">Bab 2</a> kamu sudah berkenalan dengan item Eventstream. Isinya sebuah kanvas, tempat kamu menyambung kotak-kotak dengan garis. Event mengalir dari kiri ke kanan.</p>
<ol class="alur"><li>Azure Event Hubs</li><li>Aliran utama</li><li>Filter: hanya purchase</li><li>Eventhouse</li></ol>
<p>Ada tiga peran di kanvas itu:</p>
<ul>
<li>Kotak paling kiri adalah asal event. Namanya <dfn>source (Eventstream)</dfn>. Contoh: Azure Event Hubs.</li>
<li>Kotak pengolah di tengah, kalau ada, disebut <dfn>operator (Eventstream)</dfn>. Contoh: Filter.</li>
<li>Kotak paling kanan adalah tujuan. Namanya <dfn>destination (Eventstream)</dfn>. Contoh: eventhouse.</li>
</ul>
<h3>Aliran utama</h3>
<p>Begitu kamu menambah source, Eventstream otomatis membuat satu aliran yang menampung event mentah dari source itu. Namanya <dfn>default stream</dfn>. Kamu tidak perlu membuatnya sendiri. Dari sini event bisa diteruskan ke operator, atau langsung ke beberapa destination sekaligus.</p>
<p>Di balik layar, setiap Eventstream didukung Azure Event Hubs. Ia juga menyediakan pintu masuk yang bicara protokol Apache Kafka, bahasa komunikasi yang dipakai banyak sistem streaming. Aplikasi yang sudah memakai Kafka cukup mengganti pengaturan koneksinya.</p>
<h3>Edit mode dan Live view</h3>
<p>Eventstream punya dua tampilan:</p>
<div class="tw"><table class="t"><thead><tr><th>Tampilan</th><th>Gunanya</th></tr></thead><tbody>
<tr><td><b>Edit mode</b></td><td>Tempat menambah, menghapus, dan menyambung kotak. Perubahan di sini belum berjalan.</td></tr>
<tr><td><b>Live view</b></td><td>Menunjukkan aliran yang sedang berjalan, contoh data, dan rincian tiap kotak.</td></tr>
</tbody></table></div>
<p>Jembatan dari Edit mode ke Live view adalah tombol <b>Publish</b>. Tombol ini menyimpan rancanganmu dan menjalankannya. Selama belum Publish, event tetap mengalir menurut rancangan lama. Untuk mengubah aliran yang sudah jalan, pilih <b>Edit</b>, ubah, lalu Publish lagi.</p>
<p>Di Edit mode, panel bawah punya tab <b>Test result</b> untuk melihat contoh hasil tiap kotak, dan tab <b>Authoring errors</b> yang mendaftar kotak yang pengaturannya belum lengkap atau salah.</p>
<h3>Siapa yang boleh</h3>
<p>Untuk menyunting eventstream, kamu butuh peran Contributor atau lebih tinggi di workspace yang berada di capacity Fabric atau trial. Untuk menyambung ke item lain sebagai tujuan, misalnya eventhouse atau lakehouse, kamu juga butuh Contributor atau lebih tinggi di workspace tempat item itu berada.</p>
<h3>Mencari aliran yang sudah ada</h3>
<p>Sebelum membuat aliran baru, cek dulu apakah rekanmu sudah membuatnya. Tempatnya <b>Real-Time hub</b>, yang kamu kenal di <a href="#fabric-01">Bab 2</a>. Satu tenant punya satu hub, dibuat otomatis, tanpa perlu disetel.</p>
<ul>
<li>Di daftar semua aliran dan tabel, muncul aliran dari eventstream yang sedang berjalan dan tabel KQL dari KQL database, sebatas yang boleh kamu akses.</li>
<li>Ada daftar penghubung untuk menarik data baru dari Azure, cloud lain, Kafka, dan database.</li>
<li>Ada daftar peristiwa dari Fabric dan Azure sendiri.</li>
<li>Untuk mengolah sebuah aliran, kamu membuka eventstream induknya.</li>
</ul>
<aside class="soal"><p><b>Di soal ujian.</b> "Discover streaming data across the organization" menunjuk Real-Time hub. "Ingest, transform, and route events without code" menunjuk Eventstream.</p></aside>`,
      ],
      cek: { q: "Kamu menambahkan operator Filter di Edit mode, lalu menutup browser tanpa menekan Publish. Apa yang dialami data?", opsi: [
        { t: "Filter langsung bekerja, karena setiap kotak yang tersambung di kanvas dijalankan seketika.", kenapa: "Edit mode itu meja rancang. Belum ada yang dijalankan sebelum Publish." },
        { t: "Event tetap mengalir menurut rancangan yang terakhir di-Publish, tanpa penyaringan baru.", benar: true, kenapa: "Betul. Perubahan baru berlaku setelah Publish." },
        { t: "Aliran berhenti total sampai ada orang yang membuka Edit mode dan menekan Publish.", kenapa: "Menyunting rancangan tidak menghentikan aliran yang sedang berjalan." },
      ] },
      latihan: ["fabric-10-12"],
    },
    {
      title: "Dari mana saja event bisa datang?",
      topik: "Source Eventstream",
      cakup: ["2.16"],
      isi: [
        `<p>Minggu ini daftar permintaannya panjang. Klik situs ada di Event Hubs, perubahan pesanan ada di database, pabrik mitra punya broker pesan sendiri, dan Bayu ingin tahu kalau ada item workspace yang dihapus. Untungnya Eventstream punya lebih dari 35 penghubung bawaan.</p>
<p>Tidak perlu menghafal semuanya sekaligus. Kenali kelompoknya.</p>
<h3>Layanan pesan dan platform streaming</h3>
<div class="tw"><table class="t"><thead><tr><th>Source</th><th>Untuk apa</th></tr></thead><tbody>
<tr><td>Azure Event Hubs</td><td>Aliran event aplikasi di Azure.</td></tr>
<tr><td>Azure IoT Hub</td><td>Data perangkat (sensor, mesin) yang terdaftar di IoT Hub.</td></tr>
<tr><td>Azure Service Bus</td><td>Pesan dari sebuah antrean atau langganan topik.</td></tr>
<tr><td>Azure Event Grid</td><td>Event dari namespace Event Grid, termasuk pesan MQTT (protokol ringan untuk perangkat).</td></tr>
<tr><td>Apache Kafka, Confluent Cloud, Amazon MSK</td><td>Cluster Kafka milik sendiri, di Confluent, atau di AWS.</td></tr>
<tr><td>Amazon Kinesis Data Streams</td><td>Layanan streaming di AWS.</td></tr>
<tr><td>Google Cloud Pub/Sub</td><td>Layanan pesan di Google Cloud.</td></tr>
<tr><td>MQTT</td><td>Langsung ke broker MQTT. Satu source hanya berlangganan satu topik.</td></tr>
<tr><td>Solace PubSub+, Cribl</td><td>Produk pesan dan pengalir data pihak ketiga.</td></tr>
<tr><td>SAP Datasphere</td><td>Menerima data yang dikirim lewat Replication Flow dari SAP.</td></tr>
</tbody></table></div>
<h3>Perubahan baris di database</h3>
<p>Source CDC (change data capture, sudah kamu kenal di <a href="#fabric-06">Bab 7</a>) menyalin isi awal database, lalu mengalirkan setiap perubahan baris. Yang tersedia: Azure SQL Database, Azure SQL Managed Instance, SQL Server di VM, PostgreSQL, MySQL, MongoDB, Azure Cosmos DB, dan Oracle (preview per Desember 2026).</p>
<h3>Kejadian dari Fabric dan Azure sendiri</h3>
<ul>
<li><b>Fabric workspace item events</b>: item dibuat, diubah, atau dihapus.</li>
<li><b>Fabric OneLake events</b>: berkas atau folder di OneLake berubah.</li>
<li><b>Fabric job events</b>: sebuah job Fabric berjalan, misalnya pipeline, notebook, atau refresh semantic model.</li>
<li><b>Fabric capacity overview events</b>: ringkasan keadaan capacity. <b>Capacity operation events</b> yang rinci per operasi masih preview per Desember 2026.</li>
<li><b>Azure Blob Storage events</b>: blob (berkas di Azure Storage) dibuat, diganti, atau dihapus.</li>
</ul>
<h3>Lain-lain</h3>
<ul>
<li><b>Sample data</b>: data latihan, yaitu Bicycles, Yellow Taxi, Stock Market, Buses, saham S&amp;P 500, atau Semantic Model Logs.</li>
<li><b>Real-time weather</b>: data cuaca dari lokasi yang kamu pilih.</li>
<li><b>Azure IoT Operations</b>: mengirim langsung ke titik sambung milik eventstream (dijelaskan dua bagian lagi).</li>
<li>Preview per Desember 2026: <b>HTTP</b> (mengambil data lewat permintaan web), <b>Azure Data Explorer</b>, <b>Mirrored Database Change Feed</b> (perubahan dari mirrored database), dan <b>Copy job</b> yang menerbitkan baris baru atau berubah sebagai event.</li>
</ul>
<h3>Dua jalan kalau tidak ada yang cocok</h3>
<p><b>Custom stream connector</b> (preview per Desember 2026): kamu mengunggah penghubung Kafka Connect buatanmu (Kafka Connect adalah kerangka penghubung milik Kafka), lalu memakainya seperti source bawaan.</p>
<p><b>Azure Event Hubs shortcut</b> (preview per Desember 2026): event hub milikmu dijadikan default stream sebuah eventstream <b>tanpa menyalin</b> datanya. Syarat persetujuan dan jaringannya sendiri.</p>
<aside class="tips"><p>Label preview bisa berbeda antarhalaman dan antarwaktu. MQTT, misalnya, pernah disebut preview, sementara halaman yang dibaca 28 Desember 2026 tidak memberi label itu. Cek halaman sebelum memakainya di produksi.</p></aside>
<aside class="soal"><p><b>Di soal ujian.</b> Petunjuknya ada di asal data. "Row-level changes in a database" berarti source CDC. "Devices registered in IoT Hub" berarti IoT Hub. "React when a file is created in OneLake" berarti OneLake events.</p></aside>`,
      ],
      cek: { q: "Bayu ingin setiap penghapusan item di workspace tercatat dalam hitungan detik di sebuah tabel. Source mana yang kamu pilih?", opsi: [
        { t: "Azure Blob Storage events, karena source itu melaporkan setiap berkas yang dihapus dari penyimpanan.", kenapa: "Source itu untuk blob di Azure Storage, bukan untuk item di workspace Fabric." },
        { t: "Fabric workspace item events, karena source itu melaporkan item yang dibuat, diubah, atau dihapus.", benar: true, kenapa: "Betul. Yang dipantau adalah item di workspace." },
        { t: "Fabric job events, karena setiap penghapusan item dijalankan sebagai sebuah job di Fabric.", kenapa: "Job events tentang job yang berjalan, seperti pipeline atau notebook. Penghapusan item dilaporkan workspace item events." },
      ] },
      latihan: ["fabric-10-13"],
    },
    {
      title: "Perubahan status pesanan harus mengalir sendiri",
      topik: "Source Azure SQL Database CDC",
      cakup: ["2.16","2.3"],
      isi: [
        `<p>Pesanan 1005 berubah dari <code>pending</code> menjadi <code>paid</code> di database Azure SQL TokoKita. Kamu ingin perubahan itu muncul di Fabric tanpa menunggu pipeline malam. Source-nya <b>Azure SQL DB (CDC)</b>. Tapi ada beberapa syarat yang sering bikin orang gagal di langkah pertama.</p>
<h3>Syarat di databasenya</h3>
<p>CDC harus dinyalakan dulu di database, lalu di tiap tabel:</p>
<pre class="sql"><code>EXEC sys.sp_cdc_enable_db;
EXEC sys.sp_cdc_enable_table
    @source_schema = N'dbo',
    @source_name   = N'MyTable',
    @role_name     = NULL
GO</code></pre>
<ul>
<li>Baris pertama menyalakan CDC untuk seluruh database.</li>
<li>Blok kedua menyalakannya untuk satu tabel. Ganti <code>MyTable</code> dengan nama tabelmu, misalnya <code>orders</code>.</li>
<li><code>@role_name = NULL</code> berarti tidak ada peran khusus yang membatasi siapa yang boleh membaca data perubahannya.</li>
</ul>
<p>Tiga syarat lain, satu per satu:</p>
<ul>
<li><b>Jangan aktifkan mirroring</b> di database yang sama.</li>
<li>Cara masuknya hanya <b>Basic</b>, yaitu username dan password database.</li>
<li>Database harus bisa diakses dari internet publik. Kalau ada di jaringan privat, pakai <b>Eventstream connector virtual network injection</b> (penghubungnya dipasang di jaringan virtual Azure milikmu).</li>
</ul>
<h3>Tabel mana yang diambil</h3>
<p>Kamu memilih <b>All tables</b>, yang ikut memuat tabel yang dibuat di kemudian hari. Atau kamu menulis daftar nama lengkap <code>schemaName.tableName</code>, dipisah koma. Daftar itu boleh berisi <i>regular expression</i>, yaitu pola teks. Contoh: <code>dbo\\.(test1|test2)</code> memilih <code>dbo.test1</code> dan <code>dbo.test2</code>, dan <code>dbo.test.*</code> memilih semua tabel yang namanya diawali <code>dbo.test</code>.</p>
<h3>Isi awal: snapshot mode</h3>
<p>Di pengaturan lanjutan ada pilihan apa yang dilakukan saat penghubung pertama kali menyala:</p>
<div class="tw"><table class="t"><thead><tr><th>Snapshot mode</th><th>Isi tabel yang sudah ada</th><th>Perubahan sesudahnya</th></tr></thead><tbody>
<tr><td><b>Initial</b></td><td>Disalin dulu</td><td>Dialirkan. Saat penghubung dinyalakan ulang, ia meneruskan dari titik terakhir.</td></tr>
<tr><td><b>InitialOnly</b></td><td>Disalin</td><td>Tidak diambil. Penghubung berhenti setelah salinan.</td></tr>
<tr><td><b>NoData</b></td><td>Tidak disalin, hanya struktur tabelnya</td><td>Dialirkan, mulai sejak penghubung menyala.</td></tr>
</tbody></table></div>
<p>Pengaturan lanjutan lain: cara mengubah angka <code>DECIMAL</code> (<b>Precise</b> menjaga ketelitian, <b>Double</b> lebih praktis tapi bisa kurang teliti, <b>String</b> menyimpan sebagai teks), daftar kolom yang dikecualikan, dan <code>SELECT</code> khusus kalau snapshot hanya perlu sebagian baris.</p>
<h3>Setelah disambungkan</h3>
<p>Wizard menanyakan bentuk event. <b>Raw CDC events</b> mengalirkan catatan perubahan apa adanya, berbentuk JSON bertingkat. Ada juga pilihan yang membuatnya rata seperti baris tabel, dibahas nanti di bagian skema.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira source CDC menyalakan CDC di database untukmu. Perintah <code>sp_cdc_enable_db</code> dan <code>sp_cdc_enable_table</code> harus sudah dijalankan.</p></aside>`,
      ],
      cek: { q: "Sinta hanya ingin perubahan yang terjadi mulai hari ini, tanpa menyalin jutaan pesanan lama. Snapshot mode mana?", opsi: [
        { t: "Initial, karena mode itu menyalin isi tabel lalu terus mengalirkan setiap perubahan berikutnya.", kenapa: "Initial menyalin jutaan baris lama dulu, padahal itu yang ingin dihindari." },
        { t: "InitialOnly, karena mode itu hanya berjalan sekali dan tidak membebani database sesudahnya.", kenapa: "InitialOnly menyalin data lama lalu berhenti. Perubahan baru tidak pernah datang." },
        { t: "NoData, karena mode itu hanya mengambil struktur tabel lalu perubahan yang terjadi sesudahnya.", benar: true, kenapa: "Betul. Tidak ada salinan isi lama." },
      ] },
      latihan: ["fabric-10-15"],
    },
    {
      title: "Aplikasi buatan sendiri mau kirim event langsung",
      topik: "Custom endpoint",
      cakup: ["2.16"],
      isi: [
        `<p>Aplikasi kurir TokoKita buatan tim sendiri. Ia tidak lewat Event Hubs, Kafka, atau database. Kamu cuma perlu memberinya sebuah alamat untuk mengirim catatan "Terkirim".</p>
<p>Di kanvas, kamu menambah kotak yang menyediakan alamat dan kunci. Aplikasi memakainya untuk menyambung. Titik sambung ini namanya <dfn>custom endpoint</dfn>. Ia bisa dipasang dua arah:</p>
<div class="tw"><table class="t"><thead><tr><th>Dipasang sebagai</th><th>Yang dilakukan aplikasimu</th><th>Contoh TokoKita</th></tr></thead><tbody>
<tr><td>Source</td><td>Mengirim event ke eventstream.</td><td>Aplikasi kurir mengirim status paket.</td></tr>
<tr><td>Destination</td><td>Membaca event dari eventstream.</td><td>Sistem gudang di luar Fabric membaca pesanan yang sudah disaring.</td></tr>
</tbody></table></div>
<h3>Tiga protokol</h3>
<p>Setelah Publish, buka Live view, pilih kotaknya, dan lihat panel <b>Details</b>. Ada tiga tab, satu untuk tiap protokol (tata cara berkomunikasi):</p>
<ul>
<li><b>Event Hub</b>: bawaan, cocok untuk pustaka Azure Event Hubs.</li>
<li><b>AMQP</b>: protokol pesan standar, versi 1.0.</li>
<li><b>Kafka</b>: untuk aplikasi yang sudah bicara Apache Kafka.</li>
</ul>
<p>Panel itu juga menyediakan contoh kode siap tempel.</p>
<h3>Dua cara membuktikan identitas</h3>
<div class="tw"><table class="t"><thead><tr><th>Cara</th><th>Isinya</th><th>Peran yang dibutuhkan</th></tr></thead><tbody>
<tr><td><b>SAS key</b></td><td>Kunci rahasia yang ikut di alamat sambungan.</td><td>Contributor atau lebih tinggi untuk menambah kotaknya.</td></tr>
<tr><td><b>Microsoft Entra ID</b></td><td>Akun atau service principal, tanpa kunci yang ditanam di aplikasi.</td><td>Member atau lebih tinggi.</td></tr>
</tbody></table></div>
<p>Untuk Entra ID, administrator juga harus menyalakan tenant setting yang mengizinkan service principal memakai API Fabric (API: pintu yang dipakai program untuk bicara dengan Fabric).</p>
<p><dfn>Connection string</dfn> itu satu baris teks berisi alamat dan kunci. Bentuk untuk Event Hubs seperti ini:</p>
<pre class="file"><code>Endpoint=sb://eventstream-xxxxxxxx.servicebus.windows.net/;SharedAccessKeyName=key_xxxxxxxx;SharedAccessKey=xxxxxxxx;EntityPath=es_xxxxxxx</code></pre>
<p>Siapa pun yang memegang baris itu bisa mengirim atau membaca event. Jadi perlakukan seperti password: jangan ditaruh di kode yang dibagikan.</p>
<h3>Kapan tidak perlu?</h3>
<p>Kalau datanya sudah ada di layanan yang punya source bawaan, pakai source itu. Contohnya klik yang sudah masuk ke Azure Event Hubs: ambil dengan source Azure Event Hubs, jangan menyuruh aplikasinya mengirim dua kali. Custom endpoint paling pas saat kamu sendiri yang memegang kode pengirim atau pembacanya, dan tidak ada layanan perantara di antaranya.</p>
<aside class="soal"><p><b>Di soal ujian.</b> "A custom application sends events by using a connection string" berarti custom endpoint sebagai source. "An external system must consume the processed events" berarti custom endpoint sebagai destination.</p></aside>`,
      ],
      cek: { q: "Tim keamanan melarang kunci rahasia ditanam di aplikasi kurir. Aplikasi tetap harus mengirim event lewat custom endpoint. Apa jalannya?", opsi: [
        { t: "Ganti custom endpoint dengan Sample data, karena source itu tidak memerlukan kunci apa pun.", kenapa: "Sample data hanya menghasilkan data contoh. Aplikasimu tidak bisa mengirim apa pun ke sana." },
        { t: "Ganti protokol dari Event Hub ke Kafka, karena protokol Kafka tidak memakai kunci sama sekali.", kenapa: "Protokol hanya cara berkomunikasi. Halaman Kafka pun menampilkan kunci SAS." },
        { t: "Pakai autentikasi Microsoft Entra ID, sehingga aplikasi masuk dengan identitasnya sendiri.", benar: true, kenapa: "Betul. Itu pilihan kedua selain SAS key." },
      ] },
      latihan: ["fabric-10-17"],
    },
    {
      title: "Buang yang tidak perlu sebelum disimpan",
      topik: "Operator tanpa kode: Filter, Manage fields, Aggregate, Group by, Union, Expand, Join",
      cakup: ["2.16"],
      isi: [
        `<p>Aliran klik TokoKita berisi semuanya: <code>view</code>, <code>add_to_cart</code>, dan <code>purchase</code>. Dimas hanya mau pembelian, dengan kolom yang rapi. Kalau semua disimpan lalu disaring belakangan, kamu membayar untuk menyimpan yang tidak pernah dibaca.</p>
<p>Di Edit mode, pilih menu <b>Transform events</b> di ribbon, atau tombol <b>+</b> pada garis penghubung. Muncul daftar kotak pengolah. Kamu mengisi formulirnya, tanpa menulis kode.</p>
<div class="tw"><table class="t"><thead><tr><th>Operator</th><th>Gunanya</th><th>Contoh TokoKita</th></tr></thead><tbody>
<tr><td><b>Filter</b></td><td>Meneruskan event yang memenuhi syarat pada sebuah field (kolom di dalam event).</td><td><code>event_type</code> sama dengan purchase.</td></tr>
<tr><td><b>Manage fields</b></td><td>Menambah, menghapus, mengganti nama, atau mengubah tipe field.</td><td>Ubah <code>qty</code> dari teks menjadi angka.</td></tr>
<tr><td><b>Aggregate</b></td><td>Menghitung sum, minimum, maximum, atau average setiap ada event baru, atas rentang waktu.</td><td>Total qty 10 menit terakhir, diperbarui tiap event.</td></tr>
<tr><td><b>Group by</b></td><td>Menghitung atas semua event di dalam window, dikelompokkan per field.</td><td>Jumlah pembelian per produk tiap 5 menit.</td></tr>
<tr><td><b>Union</b></td><td>Menumpuk event dari dua aliran atau lebih.</td><td>Klik situs digabung klik aplikasi ponsel.</td></tr>
<tr><td><b>Expand</b></td><td>Membuat satu baris untuk tiap isi array (daftar di dalam satu field).</td><td>Satu pesanan berisi 2 produk menjadi 2 baris.</td></tr>
<tr><td><b>Join</b></td><td>Menggabungkan dua aliran berdasarkan syarat yang cocok.</td><td>Pesanan dicocokkan dengan pembayaran lewat <code>order_id</code>.</td></tr>
</tbody></table></div>
<p>Manage fields juga bisa membuat field baru dengan fungsi bawaan untuk teks, tanggal dan waktu, serta matematika.</p>
<h3>Hati-hati dengan Union</h3>
<p>Union hanya mempertahankan field yang <b>nama dan tipe datanya sama</b> di semua input. Sisanya dibuang. Coba tebak hasilnya:</p>
<div class="tw"><table class="t"><thead><tr><th>Aliran situs</th><th>Aliran aplikasi</th></tr></thead><tbody>
<tr><td>user_id (teks), event_type (teks), url (teks)</td><td>user_id (teks), event_type (teks), device_model (teks)</td></tr>
</tbody></table></div>
<p>Hasil Union cuma <code>user_id</code> dan <code>event_type</code>. <code>url</code> dan <code>device_model</code> hilang. Kalau kamu perlu keduanya, samakan bentuknya dulu dengan Manage fields.</p>
<h3>Aggregate atau Group by?</h3>
<p>Keduanya menghitung. Bedanya di kapan dan seberapa banyak pilihannya. Aggregate mengeluarkan angka tiap kali event baru datang. Group by mengelompokkan per window, dengan pilihan agregasi dan window yang lebih kaya. Yang bisa dipilih di Group by, antara lain, tumbling, hopping, dan sliding. Jangan berasumsi kelima jenis window ada di sana.</p>
<h3>Merangkai</h3>
<p>Operator bisa disambung berurutan: Filter (hanya purchase), Manage fields (buang kolom yang tidak dipakai), Group by (jumlah per produk per 5 menit), lalu ke eventhouse. Setiap kotak punya tab <b>Test result</b> untuk melihat contoh hasilnya. Kalau tidak muncul apa-apa, cek dulu kotak di atasnya sudah punya struktur data (schema).</p>
<aside class="soal"><p><b>Di soal ujian.</b> "Without writing code" atau "minimize development effort" mengarah ke operator ini. "Combine two streams into one" menunjuk Union. "Match events from two streams by a key" menunjuk Join.</p></aside>`,
      ],
      cek: { q: "Satu event pesanan berisi field items berupa daftar tiga produk. Dimas ingin satu baris per produk. Operator apa?", opsi: [
        { t: "Group by, karena operator itu memisahkan hasil hitungan menurut tiap produk yang ada.", kenapa: "Group by mengelompokkan banyak event menjadi ringkasan. Ia tidak memecah daftar di dalam satu event." },
        { t: "Expand, karena operator itu membuat satu baris baru untuk setiap nilai di dalam array.", benar: true, kenapa: "Betul. Tiga produk di daftar menjadi tiga baris." },
        { t: "Union, karena operator itu menumpuk beberapa kumpulan data menjadi satu tabel panjang.", kenapa: "Union menumpuk beberapa aliran yang berbeda. Di sini cuma ada satu aliran." },
      ] },
      latihan: ["fabric-10-18"],
    },
    {
      title: "Kalau kotak-kotak bawaan tidak cukup",
      topik: "SQL operator",
      cakup: ["2.16","2.19"],
      isi: [
        `<p>Permintaan baru: peringatan kalau ada produk yang dibeli lebih dari 10 kali dalam 5 menit, dicek tiap menit, dan sekaligus seluruh data mentah disimpan ke lakehouse. Kotak bawaan bisa sebagian, tapi jadi panjang. Kamu lebih cepat menuliskannya sebagai kueri.</p>
<p>Kotak pengolah yang kamu isi dengan kode ini namanya <dfn>SQL operator</dfn>. Di menu Transform events, letaknya di bagian <b>Custom code operators</b>, kartu <b>SQL code</b>. Bahasanya sama dengan Azure Stream Analytics, jadi window yang kamu pelajari tadi bisa dipakai.</p>
<pre class="sql"><code>WITH Klik AS (
    SELECT * FROM [KlikWeb] TIMESTAMP BY event_time
)
SELECT * INTO [ArsipLakehouse] FROM [Klik]
SELECT System.Timestamp() AS WindowEnd, product_id, COUNT(*) AS jumlah
INTO [ProdukRamai]
FROM [Klik]
WHERE event_type = 'purchase'
GROUP BY product_id, HoppingWindow(minute, 5, 1)
HAVING COUNT(*) &gt; 10</code></pre>
<p>Baca bersama:</p>
<ul>
<li>Blok <code>WITH</code> memberi nama hasil antara, di sini <code>Klik</code>, yaitu input yang jamnya sudah diambil dari <code>event_time</code>. Ini CTE, yang kamu kenal dari <a href="#fabric-04">Bab 5</a>.</li>
<li>Pernyataan <code>SELECT * INTO [ArsipLakehouse]</code> mengirim semua event apa adanya ke satu tujuan.</li>
<li>Pernyataan terakhir menyaring <code>purchase</code> saja, lalu menghitungnya per produk. <code>HoppingWindow(minute, 5, 1)</code> berarti ukuran 5 menit, lompat 1 menit.</li>
<li><code>HAVING</code> hanya meloloskan produk yang jumlahnya lebih dari 10.</li>
</ul>
<p>Coba uji dengan angka. Kalau dalam 5 menit hanya ada 5 pembelian K01, <code>ProdukRamai</code> tidak mendapat baris apa pun, karena 5 tidak lebih dari 10. Kalau ada 12 pembelian dalam rentang itu, tiap window yang memuat kedua belasnya mengeluarkan baris K01 dengan jumlah 12. Karena lompatannya 1 menit, barisnya bisa muncul beberapa menit berturut-turut. Contoh: kalau kedua belasnya terjadi antara 20.00 dan 20.01, window yang berakhir 20.01 sampai 20.05 semuanya memuatnya.</p>
<h3>Satu operator, banyak tujuan</h3>
<p>Tambahkan satu <b>output</b> di daftar Outputs untuk tiap tujuan, lalu tulis satu <code>SELECT ... INTO</code> untuk tiap output. Jenis output yang bisa dipilih: <b>Eventhouse</b>, <b>Activator</b>, <b>Business events</b>, <b>Lakehouse</b>, dan <b>Stream</b>. Semua output dari satu kueri berbagi status nyala atau mati, data pemantauan, dan catatan kesalahan yang sama.</p>
<h3>Alur kerjanya</h3>
<ol>
<li>Tambah SQL operator, beri nama operasi, pilih <b>Edit query</b>.</li>
<li>Lihat struktur input di panel <b>Query data</b>, lalu tambahkan output.</li>
<li>Tulis kueri, lalu <b>Test query</b> dan cek tab <b>Test result</b>.</li>
<li><b>Save</b>. Ini baru menyimpan kuerinya, belum menjalankannya.</li>
<li>Atur kotak tujuan, lalu <b>Publish</b>.</li>
</ol>
<h3>Batasan yang perlu diingat</h3>
<ul>
<li>Eventstream yang namanya memakai garis bawah (<code>_</code>) atau titik (<code>.</code>) tidak cocok dengan SQL operator. Beri nama tanpa keduanya.</li>
<li>Jangan campur SQL operator dengan operator bawaan di jalur yang sama.</li>
<li>Merangkai beberapa SQL operator di satu jalur tidak didukung.</li>
<li>Tujuan harus dibuat baru untuk SQL operator. Kotak tujuan yang sudah ada tidak bisa dipakai ulang.</li>
</ul>
<h3>Waktu yang dipakai</h3>
<p>Bawaannya, event diproses menurut waktu tiba. Tambahkan <code>TIMESTAMP BY event_time</code> supaya memakai event time. Batas untuk event terlambat dan tidak berurutan ada di pengaturan lanjutan operator ini. Editor kueri juga bisa membuatkan blok <code>WITH</code> dari jenis event yang sudah dikelompokkan, tapi fitur itu butuh eventstream yang sadar skema (preview per Desember 2026, dibahas nanti di bagian tentang skema). Contohnya, kalau event saham NSFT sudah dikenali sebagai satu jenis, editor bisa menuliskan blok <code>WITH</code> yang hanya mengambil event NSFT.</p>
<aside class="tips"><p>Status preview SQL operator: halaman overview versi sebelumnya (pertengahan November 2026) menyebutnya preview. Halaman SQL operator (7 Desember 2026) dan overview (24 Desember 2026) yang dibaca sekarang tidak memberi label itu.</p></aside>`,
      ],
      cek: { q: "Eventstream bernama es_klik_web. Kamu ingin memasang SQL operator, tapi tidak bisa jalan. Apa yang paling mungkin perlu dilakukan?", opsi: [
        { t: "Buat eventstream baru yang namanya tidak memakai garis bawah, karena nama itu tidak cocok.", benar: true, kenapa: "Betul. Garis bawah dan titik di nama eventstream tidak cocok dengan SQL operator." },
        { t: "Ganti semua operator bawaan yang ada supaya dirangkai tepat sebelum SQL operator.", kenapa: "SQL operator tidak boleh dicampur dengan operator bawaan di jalur yang sama. Ini malah menambah masalah." },
        { t: "Tambahkan TIMESTAMP BY di kueri, karena tanpa baris itu SQL operator tidak bisa berjalan.", kenapa: "Tanpa TIMESTAMP BY kueri tetap jalan, hanya memakai waktu tiba." },
      ] },
      latihan: ["fabric-10-19"],
    },
    {
      title: "Hasil saringan yang sama dipakai tiga tim",
      topik: "Derived stream",
      cakup: ["2.16"],
      isi: [
        `<p>Aliran pembelian bersih yang kamu buat ternyata diminati tiga pihak. Dimas mau menyimpannya di eventhouse, gudang mau membacanya lewat aplikasi sendiri, dan Bu Ratna mau diberi tahu kalau pembelian besar masuk. Menyalin Filter tiga kali berarti tiga tempat yang harus diubah kalau aturannya berubah.</p>
<p>Lebih rapi kalau hasil Filter dijadikan aliran tersendiri yang bisa diambil siapa saja. Aliran baru hasil olahan ini namanya <dfn>derived stream</dfn>. Di daftar tujuan ia muncul dengan nama <b>Stream</b>.</p>
<ol class="alur"><li>Default stream</li><li>Filter: purchase</li><li>Derived stream</li><li>Eventhouse, custom endpoint, Activator</li></ol>
<h3>Default stream lawan derived stream</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Default stream</th><th>Derived stream</th></tr></thead><tbody>
<tr><td>Dibuat kapan</td><td>Otomatis saat source ditambahkan.</td><td>Kamu buat setelah memasang operator, misalnya Filter atau Manage fields.</td></tr>
<tr><td>Isinya</td><td>Event mentah.</td><td>Event setelah diolah.</td></tr>
<tr><td>Tujuan</td><td>Bisa ke banyak destination.</td><td>Juga bisa ke banyak destination.</td></tr>
<tr><td>Muncul di Real-Time hub</td><td>Ya.</td><td>Ya, sehingga tim lain bisa menemukan dan memakainya.</td></tr>
</tbody></table></div>
<h3>Cara membuatnya</h3>
<ol>
<li>Di Edit mode, pasang operator.</li>
<li>Arahkan ke kotak operator, pilih <b>+</b>, lalu <b>Stream</b>.</li>
<li>Beri nama dan pilih format data, lalu <b>Save</b>.</li>
<li><b>Publish</b>.</li>
</ol>
<h3>Pintu ke destinasi yang menolak operator</h3>
<p>Tidak semua destinasi bisa disambung langsung sesudah operator. Halaman editor menyebut yang bisa: Lakehouse, Eventhouse (mode yang mengolah dulu), derived stream, dan Activator. Untuk destinasi lain, buat derived stream sesudah operator, lalu sambungkan destinasi ke derived stream itu. Halaman overview menulis lebih umum, bahwa olahan bisa dipasang sebelum tujuan apa pun, dan derived stream bisa ditambahkan di jalurnya.</p>
<aside class="tips"><p>Karena dua halaman menulisnya berbeda, jangan bertaruh pada daftar itu. Yang pasti aman: operator, lalu derived stream, lalu destinasi.</p></aside>
<h3>Kapan tidak perlu?</h3>
<p>Kalau hasil olahan cuma punya satu tujuan yang menerima operator, misalnya hanya eventhouse, sambungkan langsung. Derived stream berguna saat hasil yang sama dipakai lebih dari sekali, saat orang lain perlu menemukannya, atau saat tujuannya tidak bisa disambung sesudah operator. Derived stream juga bisa dimatikan dan dinyalakan sendiri tanpa mengubah rancangan di kanvas.</p>
<aside class="soal"><p><b>Di soal ujian.</b> "Reuse the filtered events in multiple destinations" atau "make the transformed stream discoverable in Real-Time hub" menunjuk derived stream.</p></aside>`,
      ],
      cek: { q: "Hasil Filter harus dikirim ke beberapa tujuan dan juga bisa ditemukan tim lain. Apa yang kamu buat sesudah Filter?", opsi: [
        { t: "Salinan Filter yang sama untuk setiap tujuan, supaya tiap tim punya aturannya sendiri.", kenapa: "Aturan jadi tersebar di banyak tempat, dan hasil Filter tidak tampil sebagai aliran yang bisa dicari." },
        { t: "Sebuah derived stream, lalu tiap tujuan disambungkan ke aliran itu.", benar: true, kenapa: "Betul. Satu aturan, banyak pemakai, dan alirannya muncul di Real-Time hub." },
        { t: "Sebuah custom endpoint sebagai source kedua, lalu hasil Filter dikirim balik ke sana.", kenapa: "Itu membuat putaran yang rumit dan tidak perlu. Eventstream sudah punya aliran turunan untuk ini." },
      ] },
      latihan: ["fabric-10-21"],
    },
    {
      title: "Simpan apa adanya, atau olah dulu baru simpan?",
      topik: "Destination Eventhouse: direct ingestion dan event processing before ingestion",
      cakup: ["2.16","2.3"],
      isi: [
        `<p>Klik TokoKita harus masuk ke sebuah KQL table di eventhouse. Saat menambah kotak tujuannya, Fabric langsung bertanya: mau mode yang mana? Jawabanmu tidak bisa diubah belakangan, jadi pikirkan sekarang.</p>
<p>Ada dua pilihan. Yang pertama menuang event ke tabel persis seperti datangnya. Ini disebut <dfn>direct ingestion</dfn>. Yang kedua mengolah dulu dengan operator, misalnya Filter atau Group by, lalu menyimpan hasilnya. Ini disebut <dfn>event processing before ingestion</dfn>.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Direct ingestion</th><th>Event processing before ingestion</th></tr></thead><tbody>
<tr><td>Data disimpan</td><td>Apa adanya.</td><td>Sesudah diolah.</td></tr>
<tr><td>Disambung ke</td><td>Default stream atau derived stream.</td><td>Sesudah operator, atau sesudah derived stream.</td></tr>
<tr><td>Memilih tabel</td><td>Sesudah Publish, di Live view, lewat <b>Configure</b>.</td><td>Di panel kotak tujuan, sebelum Publish.</td></tr>
<tr><td>Bisa dimatikan sementara</td><td>Tidak.</td><td>Ya.</td></tr>
<tr><td>Kapan dipakai</td><td>Kamu mau semua data mentah dan mengolahnya di eventhouse.</td><td>Kamu mau menyaring, meringkas, atau membentuk data sebelum disimpan.</td></tr>
</tbody></table></div>
<h3>Mengatur direct ingestion</h3>
<ol>
<li>Di Edit mode, pilih <b>Eventhouse</b>, lalu <b>Direct ingestion</b>. Isi nama, workspace, dan eventhouse. <b>Save</b>, sambungkan, <b>Publish</b>.</li>
<li>Di Live view, pilih <b>Configure</b> pada kotaknya. Terbuka wizard <b>Get data</b>.</li>
<li>Pilih tabel yang ada atau buat baru, dan beri nama <b>data connection</b> (sambungan yang dipakai eventhouse untuk menarik data dari eventstream).</li>
<li>Periksa format dan kolom di layar <b>Inspect the data</b>, lalu <b>Finish</b>.</li>
</ol>
<p>Jadi di mode ini, eventhouse yang menarik data lewat data connection. Pemetaan kolomnya adalah ingestion mapping yang kamu lihat di <a href="#fabric-05">Bab 6</a>.</p>
<h3>Aturan yang sering dijadikan jebakan</h3>
<ul>
<li>Mode tidak bisa diganti setelah kotak Eventhouse ditambahkan. Mau pindah mode berarti membuat destinasi baru.</li>
<li>Satu eventstream bisa punya paling banyak 11 source dan destination gabungan, tapi hitungan ini hanya berlaku untuk source custom endpoint serta destination custom endpoint dan Eventhouse direct ingestion. Kotak jenis lain, dan destination yang tidak menempel di default stream, tidak dihitung. Contoh: 1 source custom endpoint, 4 destinasi custom endpoint, 6 destinasi Eventhouse direct ingestion (semua di default stream) sudah 11. Sebuah destinasi Lakehouse masih bisa ditambah, karena tidak ikut dihitung.</li>
</ul>
<aside class="soal"><p><b>Di soal ujian.</b> "Ingest all events without any transformation" menunjuk direct ingestion. "Filter out events before they are stored in the eventhouse" menunjuk event processing before ingestion. "Change the ingestion mode" pada destinasi yang sudah ada tidak bisa.</p></aside>`,
      ],
      cek: { q: "Destinasi Eventhouse sudah jalan dengan direct ingestion. Sekarang hanya event purchase yang boleh disimpan. Bagaimana?", opsi: [
        { t: "Buka kotak Eventhouse dan ubah modenya menjadi event processing before ingestion, lalu Publish.", kenapa: "Mode tidak bisa diubah setelah destinasi ditambahkan." },
        { t: "Pasang Filter, lalu tambahkan destinasi Eventhouse baru yang mengolah dulu sebelum menyimpan.", benar: true, kenapa: "Betul. Destinasi lama yang menuang semua data perlu dilepas atau diganti." },
        { t: "Pasang Filter di atas destinasi lama, karena direct ingestion akan mengikuti hasil saringannya.", kenapa: "Direct ingestion disambung ke default stream atau derived stream, bukan sesudah operator, dan tidak mengolah apa pun." },
      ] },
      latihan: ["fabric-10-22"],
    },
    {
      title: "Berkas kecil menumpuk, kolom baru menghilang",
      topik: "Destination Lakehouse",
      cakup: ["2.16","2.3"],
      isi: [
        `<p>Sebulan setelah klik dialirkan ke lakehouse, Dimas mengeluh dua hal. Kuerinya makin lambat. Dan kolom <code>coupon_code</code> yang baru ditambahkan Sinta tidak pernah muncul di tabel.</p>
<p>Destinasi <b>Lakehouse</b> mengubah event menjadi tabel Delta. Format event yang masuk bisa <b>JSON</b>, <b>Avro</b>, atau <b>CSV</b>. Kamu memilih workspace, lakehouse, lalu tabel yang ada atau tabel baru.</p>
<h3>Berapa sering berkas ditulis</h3>
<p>Event datang satu-satu, tapi menulis satu berkas per event akan membuat jutaan berkas mungil. Jadi mesin menampung dulu. Dua angka di <b>Advanced</b> mengatur kapan berkas ditulis:</p>
<div class="tw"><table class="t"><thead><tr><th>Pengaturan</th><th>Arti</th><th>Rentang</th><th>Kalau dinaikkan</th></tr></thead><tbody>
<tr><td><b>Minimum rows</b></td><td>Baris paling sedikit dalam satu berkas.</td><td>1 sampai 2 juta</td><td>Berkas lebih sedikit dan lebih besar.</td></tr>
<tr><td><b>Maximum duration</b></td><td>Waktu paling lama menunggu sebelum berkas ditulis.</td><td>1 menit sampai 2 jam</td><td>Tiap berkas berisi lebih banyak baris.</td></tr>
</tbody></table></div>
<p>Contoh: kalau aliran TokoKita cuma 100 event per menit dan kamu mengisi minimum 2 juta baris, berkas tetap akan ditulis saat batas waktunya habis. Angka kecil membuat data cepat terlihat tapi berkasnya banyak. Angka besar membuat berkas rapi tapi data lebih lambat muncul.</p>
<p>Berkas kecil yang terlanjur menumpuk bisa digabung. Di Live view, pada panel <b>Details</b>, ada jalan pintas yang membuka notebook berisi job Spark untuk merapikan tabel tujuan.</p>
<h3>Apa yang terjadi pada skema</h3>
<p>Saat tabelnya baru, struktur tabel ditentukan oleh <b>record pertama</b>. Sesudah itu, setiap event dipaksa mengikuti struktur itu:</p>
<div class="tw"><table class="t"><thead><tr><th>Event yang datang</th><th>Hasil di tabel</th></tr></thead><tbody>
<tr><td>Punya kolom tambahan yang tidak ada di tabel, misalnya <code>coupon_code</code></td><td>Kolom itu dibuang. Sisanya ditulis.</td></tr>
<tr><td>Kehilangan kolom yang ada di tabel</td><td>Kolom itu diisi null.</td></tr>
<tr><td>Tidak punya satu pun kolom yang sama</td><td>Gagal karena konversi skema.</td></tr>
</tbody></table></div>
<p>Inilah sebabnya <code>coupon_code</code> hilang tanpa pesan apa pun. Dokumentasi juga memperingatkan bahwa kalau bentuk data berubah, kolom atau seluruh record bisa hilang. Karena itu lakehouse <b>tidak disarankan</b> menampung aliran yang bentuknya sering berubah, misalnya data CDC.</p>
<h3>Kalau butuh cepat dan lentur</h3>
<p>Untuk streaming yang harus cepat dikueri, Microsoft menyarankan mempertimbangkan destinasi Eventhouse, lalu menyalakan OneLake availability (<a href="#fabric-05">Bab 6</a>) supaya datanya tetap bisa dibaca mesin lain sebagai Delta.</p>
<aside class="soal"><p><b>Di soal ujian.</b> "New columns in the events are missing from the Delta table" adalah perilaku skema destinasi Lakehouse. "Many small files" mengarah ke menaikkan Minimum rows atau Maximum duration, atau merapikan tabelnya.</p></aside>`,
      ],
      cek: { q: "Tabel klik di lakehouse berisi ratusan ribu berkas kecil. Data boleh muncul sampai 30 menit kemudian. Apa yang masuk akal dilakukan di destinasinya?", opsi: [
        { t: "Turunkan Minimum rows menjadi 1 baris, supaya tiap event langsung disimpan tanpa harus menunggu.", kenapa: "Itu kebalikannya: berkasnya jadi jauh lebih banyak." },
        { t: "Ubah format input dari JSON menjadi CSV, karena CSV menghasilkan jumlah berkas yang sedikit.", kenapa: "Format event masuk tidak menentukan seberapa sering berkas ditulis." },
        { t: "Naikkan Minimum rows dan Maximum duration, supaya tiap berkas menampung lebih banyak baris.", benar: true, kenapa: "Betul. Ada kelonggaran 30 menit, jadi mesin boleh menampung lebih lama." },
      ] },
      latihan: ["fabric-10-24"],
    },
    {
      title: "Bukan cuma disimpan: memberi tahu, meneruskan, memproses",
      topik: "Destination Activator, custom endpoint, Spark Notebook, dan business events",
      cakup: ["2.16"],
      isi: [
        `<p>Kepala gudang tidak mau membuka laporan. Ia mau langsung dikirimi pesan kalau suhu gudang kopi terlalu tinggi. Ini bukan urusan menyimpan data, tapi bertindak atas data.</p>
<p>Satu eventstream boleh punya banyak destinasi sekaligus, dan masing-masing menerima datanya tanpa saling mengganggu.</p>
<div class="tw"><table class="t"><thead><tr><th>Destinasi</th><th>Gunanya</th></tr></thead><tbody>
<tr><td><b>Eventhouse</b></td><td>Menyimpan ke KQL table untuk analisis cepat.</td></tr>
<tr><td><b>Lakehouse</b></td><td>Menyimpan sebagai tabel Delta untuk analisis historis.</td></tr>
<tr><td><b>Activator</b></td><td>Memantau kondisi, lalu bertindak otomatis, misalnya mengirim pesan atau memulai alur Power Automate.</td></tr>
<tr><td><b>Custom endpoint</b></td><td>Mengirim ke aplikasimu sendiri, termasuk di luar Fabric.</td></tr>
<tr><td><b>Stream (derived stream)</b></td><td>Menyediakan hasil olahan sebagai aliran yang bisa dipakai lagi.</td></tr>
<tr><td><b>Spark Notebook</b> (preview per Desember 2026)</td><td>Menjalankan notebook yang sudah ada untuk memproses aliran dengan Spark.</td></tr>
<tr><td><b>Business events</b></td><td>Menerbitkan event bermakna bisnis ke Real-Time hub, misalnya "stok habis".</td></tr>
</tbody></table></div>
<h3>Activator</h3>
<p>Destinasi ini menyambung ke default stream, derived stream, atau sesudah operator. Ada syarat bentuk datanya: tiap event harus berupa kamus JSON (pasangan nama dan nilai), dan salah satu kuncinya harus menjadi ID unik objek yang dipantau. Contoh: <code>{"PackageID": "PKG123", "Temperature": 25}</code>. Sesudah Publish, kamu menambah aturan di Live view: kondisinya apa, tindakannya apa. Aturan itu bisa dihentikan, diubah, atau dihapus dari panel yang sama.</p>
<h3>Spark Notebook</h3>
<p>Notebooknya harus <b>sudah ada</b> di workspace. Kamu memilihnya, Fabric memeriksanya, lalu setelah Publish sebuah job Spark untuk memproses aliran dinyalakan. Cocok kalau logikanya butuh kode Python, pustaka tambahan, atau pengolahan yang tidak bisa ditulis sebagai operator.</p>
<h3>Custom endpoint dan business events</h3>
<p>Custom endpoint sudah dibahas: aplikasimu membaca event lewat protokol Event Hubs, AMQP, atau Kafka. Business events berbeda. Ia mengubah data operasional mentah menjadi kejadian yang punya arti bisnis, supaya bisa dipakai untuk peringatan dan alur otomatis oleh pihak lain.</p>
<h3>Memilih dari kalimat kebutuhan</h3>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhannya</th><th>Pilih</th></tr></thead><tbody>
<tr><td>Dikueri dalam hitungan detik dengan KQL</td><td>Eventhouse</td></tr>
<tr><td>Disimpan sebagai Delta untuk Spark dan SQL</td><td>Lakehouse</td></tr>
<tr><td>Ada tindakan otomatis saat syarat terpenuhi</td><td>Activator</td></tr>
<tr><td>Dibaca sistem di luar Fabric</td><td>Custom endpoint</td></tr>
<tr><td>Logika rumit dengan kode Spark</td><td>Spark Notebook (preview)</td></tr>
</tbody></table></div>`,
      ],
      cek: { q: "Saat suhu gudang kopi di atas 30 derajat, manajer harus langsung menerima pesan. Destinasi mana yang paling sedikit pekerjaannya?", opsi: [
        { t: "Activator, karena destinasi itu memantau kondisi dan menjalankan tindakan secara otomatis.", benar: true, kenapa: "Betul. Kamu cukup membuat aturan, tanpa menulis program sendiri." },
        { t: "Lakehouse, lalu dibuatkan pipeline yang tiap jam memeriksa tabel dan mengirim surel.", kenapa: "Manajer harus tahu saat itu juga, dan pemeriksaan tiap jam terlambat." },
        { t: "Custom endpoint, lalu tim menulis aplikasi pemantau yang membaca aliran dan mengirim pesan.", kenapa: "Bisa jalan, tapi kamu harus membangun dan merawat aplikasinya sendiri." },
      ] },
      latihan: ["fabric-10-25"],
    },
    {
      title: "Kalau pengirim diam-diam mengubah bentuk datanya",
      topik: "Schema Registry, schema-aware eventstream, dan DeltaFlow",
      cakup: ["2.16"],
      isi: [
        `<p>Suatu pagi, angka pembelian anjlok ke nol. Ternyata aplikasi mengganti nama field <code>qty</code> menjadi <code>quantity</code>. Tidak ada yang memberi tahu. Semua kueri yang mencari <code>qty</code> mendapat kosong.</p>
<p>Masalahnya, tidak ada tempat yang mencatat bentuk data yang disepakati. Fabric menyediakan tempat itu: sebuah katalog skema bersama. Namanya <dfn>Schema Registry</dfn>. Skema disimpan di item <b>event schema set</b>, yang bisa kamu buat di workspace. Bagian ini sudah rilis resmi (GA, generally available).</p>
<h3>Yang bisa dilakukan</h3>
<ul>
<li>Membuat skema lewat editor visual, mengunggah berkas, menempel kode, atau mengimpor banyak berkas Avro.</li>
<li>Format skema yang didukung <b>Avro</b>, format pertukaran data dari proyek Apache.</li>
<li>Menyimpan perubahan membuat versi baru (v1, v2, dan seterusnya). Versi lama tetap bisa dilihat dan dibandingkan.</li>
<li>Semua peran workspace bisa melihat skema. Membuat, mengubah, atau menghapus butuh Contributor atau lebih tinggi. Schema set juga bisa dibagikan ke orang di luar workspace.</li>
</ul>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira mendaftarkan skema sudah menyaring event. Belum. Pendaftaran saja tidak memvalidasi atau membuang apa pun. Skema baru berpengaruh setelah dipasang di eventstream.</p></aside>
<h3>Eventstream yang sadar skema</h3>
<p>Saat membuat eventstream, kamu bisa memilih <b>schema-aware eventstream</b> (preview per Desember 2026). Pengalaman ini lebih paham soal skema: pratinjau data lebih lengkap, ada alur untuk mengelompokkan jenis event, dan event berskema bisa bercampur dengan yang tidak berskema. Pengalaman lama tetap ada kalau kamu tidak memilihnya. Di pengalaman lama, source yang diberi skema hanya bisa diteruskan ke Eventhouse, custom endpoint, dan derived stream. Untuk Eventhouse, kamu memilih skema masukan, apakah digabung satu tabel atau dipisah per skema, dan apakah hanya isi (payload) atau isi beserta keterangan (metadata) yang ditulis.</p>
<p>Untuk Kafka di Confluent, eventstream bisa membaca pesan yang memakai Confluent Schema Registry (preview per Desember 2026).</p>
<h3>DeltaFlow untuk data CDC</h3>
<p>Catatan CDC mentah bertingkat: nilai barisnya terkubur di bagian <code>after</code>. <b>DeltaFlow</b> (preview per Desember 2026) meratakannya menjadi baris tabel, mendaftarkan skemanya otomatis, membuatkan tabel tujuan, dan mengikuti kalau kolom di database bertambah.</p>
<p>Source yang didukung cuma empat: <b>Azure SQL Database</b>, <b>Azure SQL Managed Instance</b>, <b>SQL Server di VM</b>, dan <b>PostgreSQL</b>. Kamu menyalakannya dengan memilih <b>Analytics-ready events &amp; auto-updated schema</b>. Tiap baris membawa kolom tambahan, misalnya <code>__dbz_operation</code>:</p>
<div class="tw"><table class="t"><thead><tr><th>Perubahan di database</th><th>Baris yang dikeluarkan</th></tr></thead><tbody>
<tr><td>Baris baru, termasuk dari salinan awal</td><td>Satu, <code>Insert</code></td></tr>
<tr><td>Baris diubah</td><td>Dua, <code>Pre_Update</code> (nilai lama) dan <code>Post_Update</code> (nilai baru)</td></tr>
<tr><td>Baris dihapus</td><td>Satu, <code>Delete</code></td></tr>
</tbody></table></div>
<p>Ini catatan perubahan, <b>bukan</b> cermin isi tabel saat ini. Kalau pesanan 1005 berubah dari pending ke paid, tabelmu punya baris lama dan baris baru. Kalau mau keadaan terakhirnya saja, kamu harus mengambilnya sendiri, misalnya dengan <code>arg_max()</code> di KQL (<a href="#fabric-05">Bab 6</a>).</p>`,
      ],
      cek: { q: "Dimas menyalakan DeltaFlow untuk tabel orders, lalu satu pesanan diubah statusnya sekali. Berapa baris baru yang muncul untuk perubahan itu?", opsi: [
        { t: "Satu baris saja, karena baris lama langsung diperbarui dengan nilai status yang baru.", kenapa: "DeltaFlow tidak memperbarui baris lama. Ia mencatat perubahan." },
        { t: "Dua baris, yaitu keadaan sebelum perubahan dan keadaan sesudahnya.", benar: true, kenapa: "Betul. Pre_Update membawa nilai lama dan Post_Update membawa nilai baru." },
        { t: "Tiga baris, yaitu penghapusan nilai lama, penyisipan nilai baru, lalu catatan waktunya.", kenapa: "Tidak ada baris khusus untuk waktu. Waktunya ada di kolom __dbz_timestamp tiap baris." },
      ] },
      latihan: ["fabric-10-27"],
    },
    {
      title: "Sumbernya ada di balik pagar jaringan",
      topik: "Jaringan privat: VNet injection, managed private endpoint, private link",
      cakup: ["2.16"],
      isi: [
        `<p>Database gudang tidak bisa dijangkau dari internet. Tim keamanan juga bilang endpoint eventstream tidak boleh bisa disentuh sembarang orang. Dua masalah, arahnya berlawanan.</p>
<p>Sumber dan tujuan milik Fabric sendiri (peristiwa Fabric, data contoh, lakehouse, eventhouse, Activator) aman tanpa pengaturan tambahan, karena lalu lintasnya tetap di dalam Fabric. Yang perlu dipikirkan hanya sambungan ke <b>luar</b> Fabric.</p>
<p>Tanyakan dulu: siapa yang memanggil siapa?</p>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Fitur</th><th>Arah</th></tr></thead><tbody>
<tr><td>Eventstream harus <b>menarik</b> data dari sumber di jaringan privat, misalnya Kafka, Kinesis, Pub/Sub, MQTT, atau database CDC di cloud lain atau di kantor.</td><td><b>Streaming connector virtual network injection</b></td><td>Keluar dari Fabric</td></tr>
<tr><td>Eventstream harus menyambung ke <b>Azure Event Hubs</b> atau <b>IoT Hub</b> yang akses publiknya dimatikan atau dibatasi firewall.</td><td><b>Managed private endpoint</b></td><td>Keluar dari Fabric</td></tr>
<tr><td>Hanya jaringan virtual Azure yang disetujui yang boleh <b>mengirim</b> ke eventstream, misalnya ke custom endpoint.</td><td><b>Private link</b> tingkat tenant atau workspace</td><td>Masuk ke Fabric</td></tr>
</tbody></table></div>
<h3>Virtual network injection</h3>
<p>Kamu menyiapkan sebuah jaringan virtual Azure, lalu penghubung streaming milik Eventstream "disuntikkan" ke dalamnya. Karena penghubungnya berdiri di dalam pagar, ia bisa menjangkau sumbernya. Untuk source Azure SQL CDC di jaringan privat, ini jalannya.</p>
<h3>Managed private endpoint</h3>
<p>Ini sambungan privat yang dibuat dan dikelola Fabric menuju sumber daya Azure. Halaman resmi menyebut IoT Hub, dan Event Hubs pada tingkat fitur Basic. Tingkat fitur (feature level) adalah pilihan pada source Event Hubs: Basic atau Extended.</p>
<h3>Private link</h3>
<p>Arahnya ke dalam. Ia membatasi siapa yang bisa menghubungi Fabric, bukan membantu eventstream keluar. Orang sering menukarnya dengan managed private endpoint karena namanya mirip.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Baca arahnya. "Eventstream must pull data from a Kafka cluster in a private network" berarti virtual network injection. "Event hub has public access disabled" berarti managed private endpoint. "Restrict inbound traffic to the eventstream" berarti private link.</p></aside>`,
      ],
      cek: { q: "Event hub TokoKita mematikan akses publik. Eventstream harus tetap bisa mengambil event darinya. Apa yang dibuat?", opsi: [
        { t: "Private link di tingkat workspace, supaya event hub itu boleh mengirim masuk ke Fabric.", kenapa: "Private link membatasi lalu lintas masuk ke eventstream. Di sini eventstream yang harus keluar menjangkau event hub." },
        { t: "Managed private endpoint dari Fabric ke event hub tersebut.", benar: true, kenapa: "Betul. Itu sambungan privat untuk Event Hubs dan IoT Hub." },
        { t: "Custom endpoint baru di eventstream, lalu event hub disuruh mengirim ke alamat itu.", kenapa: "Event hub tidak dengan sendirinya mengirim ke alamat lain, dan itu tidak menyelesaikan akses privatnya." },
      ] },
      latihan: ["fabric-10-28"],
    },
    {
      title: "Pesanan yang sama tercatat dua kali",
      topik: "Ukuran pesan, retensi, throughput, dan at-least-once delivery",
      cakup: ["2.16","2.3"],
      isi: [
        `<p>Pesanan 1004 muncul dua kali di tabel eventhouse. Total penjualan jadi terlalu besar. Aplikasinya hanya mengirim sekali, jadi dari mana yang kedua?</p>
<p>Coba runut. Eventstream mengirim event ke tujuan, lalu menunggu tanda "sudah diterima". Tandanya tidak sampai, misalnya karena jaringan tersendat. Eventstream tidak tahu apakah kiriman tadi berhasil, jadi ia mengirim lagi. Lebih baik dua kali daripada hilang.</p>
<p>Janji seperti ini disebut <dfn>at-least-once delivery</dfn>: setiap event dikirim <b>minimal</b> satu kali, dan kadang lebih. Jadi pemroses di hilir harus siap dengan duplikat. Caranya, simpan ID unik tiap event, misalnya <code>event_id</code>, lalu buang yang sudah pernah ada. Dengan KQL, misalnya, kamu bisa mengambil satu baris per ID:</p>
<pre class="kql"><code>Penjualan
| summarize arg_max(ingestion_time(), *) by event_id</code></pre>
<p>Kueri ini menyisakan satu baris untuk tiap <code>event_id</code>, yaitu yang paling akhir masuk. Dari dua baris pesanan 1004 bernilai 255.000, tinggal satu, jadi totalnya benar lagi.</p>
<h3>Retensi: berapa lama event disimpan</h3>
<ul>
<li>Bawaannya <b>1 hari</b>. Bisa diatur 1 sampai <b>90 hari</b> di tab <b>Retention</b> pada pengaturan eventstream.</li>
<li>Retensi sampai 1 hari sudah termasuk biaya lalu lintas data. Lebih dari itu ditagih sebagai penyimpanan OneLake.</li>
<li>Kamu tidak bisa menghapus event tertentu secara manual. Event hilang sendiri saat masanya habis.</li>
<li>Buat retensi lebih panjang daripada lama terburuk sebuah tujuan mati, misalnya saat capacity dijeda. Event yang belum terkirim dan masanya habis tidak bisa diambil lagi.</li>
</ul>
<h3>Throughput: seberapa deras</h3>
<p>Di tab <b>Event throughput</b> ada tiga tingkat: <b>Low</b> (di bawah 10 MB per detik), <b>Medium</b> (10 sampai 100 MB per detik), dan <b>High</b> (di atas 100 MB per detik). Makin tinggi, makin besar capacity yang dipakai di awal, lalu menyesuaikan dengan beban. Kamu bisa <b>menaikkan</b> tingkatnya, tapi tidak bisa menurunkannya lagi. Saat menaikkan, matikan dulu source dan destination yang bisa dimatikan.</p>
<h3>Ukuran pesan: halaman resmi berbeda</h3>
<div class="tw"><table class="t"><thead><tr><th>Sumber halaman</th><th>Yang ditulis</th></tr></thead><tbody>
<tr><td>Overview (24 Desember 2026)</td><td>Bawaan 5 MB, bisa dinaikkan sampai 20 MB di tab <b>Event Size</b>.</td></tr>
<tr><td>Halaman pengaturan (24 Desember 2026)</td><td>Bawaan 5 MB, rentang 1 sampai 20 MB, dan fitur ini <b>preview</b>.</td></tr>
<tr><td>Salinan lama overview yang masih beredar</td><td>Batas 1 MB.</td></tr>
</tbody></table></div>
<p>Batas ini berlaku untuk satu event dari semua source, termasuk catatan perubahan CDC. Kalau kamu menemui angka 1 MB di bahan lama, itu angka lama.</p>
<h3>Ringkasannya</h3>
<div class="tw"><table class="t"><thead><tr><th>Hal</th><th>Nilai</th></tr></thead><tbody>
<tr><td>Jaminan kirim</td><td>At-least-once</td></tr>
<tr><td>Retensi</td><td>Bawaan 1 hari, maksimum 90 hari</td></tr>
<tr><td>Yang boleh mengubah pengaturan</td><td>Contributor atau lebih tinggi di workspace</td></tr>
</tbody></table></div>`,
      ],
      cek: { q: "Lakehouse tujuan dijeda untuk perawatan selama 3 hari. Retensi eventstream masih bawaan. Apa risikonya?", opsi: [
        { t: "Tidak ada risiko, karena at-least-once menjamin semua event dikirim sampai tujuan hidup lagi.", kenapa: "Jaminan itu berlaku selama event masih disimpan. Event yang sudah kedaluwarsa tidak bisa dikirim." },
        { t: "Event yang belum terkirim hilang setelah 1 hari, sehingga retensi perlu dinaikkan lebih dulu.", benar: true, kenapa: "Betul. Retensi bawaan 1 hari lebih pendek daripada masa mati 3 hari." },
        { t: "Event menumpuk tanpa batas di default stream dan membuat capacity habis sebelum hari ketiga.", kenapa: "Event tidak disimpan tanpa batas. Ada masa retensi, dan yang lewat dihapus." },
      ] },
      latihan: ["fabric-10-29"],
    },
    {
      title: "Matikan satu keran tanpa membongkar pipanya",
      topik: "Activate dan deactivate source serta destination",
      cakup: ["2.16","2.3"],
      isi: [
        `<p>Malam ini tabel di lakehouse mau diperbaiki selama satu jam. Kamu tidak mau menghapus kotak Lakehouse dari kanvas lalu membuatnya lagi.</p>
<p>Di Live view, pilih kotaknya, lalu geser tombol <b>Status</b> di panel kanan. Itu <b>deactivate</b>. Geser lagi untuk <b>activate</b>. Untuk semuanya sekaligus, ada <b>Activate all</b> dan <b>Deactivate all</b> di toolbar. Jalur lain di eventstream tidak terganggu.</p>
<h3>Mulai lagi dari mana?</h3>
<div class="tw"><table class="t"><thead><tr><th>Pilihan</th><th>Aliran dimulai</th></tr></thead><tbody>
<tr><td><b>When streaming was last stopped</b></td><td>Dari titik saat dimatikan.</td></tr>
<tr><td><b>Now</b></td><td>Dari sekarang. Event yang datang selama mati dilewati.</td></tr>
<tr><td><b>Custom time</b></td><td>Dari waktu yang kamu pilih.</td></tr>
</tbody></table></div>
<p>Contoh: lakehouse dimatikan 22.00 dan dinyalakan 23.00. Kalau pilih "Now", event antara 22.00 dan 23.00 tidak pernah masuk tabel. Kalau pilih "last stopped", semuanya menyusul, asal retensinya cukup.</p>
<h3>Tidak semua kotak bisa</h3>
<div class="tw"><table class="t"><thead><tr><th>Kotak</th><th>Bisa dimatikan?</th><th>Pilihan waktu mulai</th></tr></thead><tbody>
<tr><td>Destinasi Lakehouse, Eventhouse yang mengolah dulu, Activator (diberi label preview di tabel resminya), derived stream</td><td>Ya</td><td>Ketiganya</td></tr>
<tr><td>Source Event Hubs, IoT Hub</td><td>Ya</td><td>Ketiganya</td></tr>
<tr><td>Kebanyakan source CDC, Kafka, Kinesis, Pub/Sub, MQTT, Service Bus, cuaca</td><td>Ya</td><td>Hanya "last stopped"</td></tr>
<tr><td>Sample data</td><td>Ya</td><td>Hanya "Now"</td></tr>
<tr><td>Destinasi custom endpoint, Eventhouse direct ingestion</td><td><b>Tidak</b></td><td></td></tr>
<tr><td>Source custom endpoint, Event Grid, peristiwa Fabric, Blob Storage, Cribl</td><td><b>Tidak</b></td><td></td></tr>
</tbody></table></div>
<p>Kotak yang tidak mendukung tetap berjalan walaupun kamu menekan Deactivate all.</p>
<h3>Jebakan saat Publish pertama</h3>
<p>Saat eventstream baru di-Publish, penerimaan data dan pengiriman ke tujuan sama-sama mulai dari <b>Now</b>. Penerimaan bisa siap lebih cepat, jadi event awal, misalnya salinan awal dari source CDC, bisa masuk tapi tidak diteruskan. Cara mencegahnya:</p>
<ol>
<li>Saat menambah destinasi Eventhouse (mengolah dulu) atau Lakehouse, hilangkan centang <b>Activate ingestion</b>.</li>
<li>Publish.</li>
<li>Nyalakan destinasinya dengan <b>Custom time</b>, pilih jam sebelum Publish.</li>
</ol>
<aside class="soal"><p><b>Di soal ujian.</b> "Resume from where it stopped" menunjuk opsi last stopped. "Skip events received while inactive" menunjuk Now. "Destination cannot be deactivated" menunjuk custom endpoint atau Eventhouse direct ingestion.</p></aside>`,
      ],
      cek: { q: "Kamu perlu menghentikan sementara pengiriman ke eventhouse tanpa menghapus kotaknya. Mode destinasi mana yang memungkinkan?", opsi: [
        { t: "Direct ingestion, karena datanya ditarik eventhouse sendiri sehingga mudah dihentikan.", kenapa: "Justru mode ini tidak mendukung activate dan deactivate." },
        { t: "Event processing before ingestion, karena mode itu mendukung activate dan deactivate.", benar: true, kenapa: "Betul. Mode ini juga menawarkan tiga pilihan waktu mulai." },
        { t: "Keduanya sama saja, karena setiap destinasi di eventstream punya tombol Status yang aktif.", kenapa: "Panel Status tampil, tapi tombolnya tidak bisa dipakai untuk kotak yang tidak mendukung." },
      ] },
      latihan: ["fabric-10-32"],
    },
    {
      title: "Menyusun semuanya menjadi satu rancangan",
      topik: "Merancang pola pemuatan data streaming",
      cakup: ["2.3"],
      isi: [
        `<p>Bu Ratna menulis satu pesan panjang: "Aku mau layar penjualan yang bergerak saat promo, angkanya sesuai jam beli, tidak dobel, gudang diberi tahu kalau ada pembelian besar, dan semua data mentah disimpan untuk dicek nanti."</p>
<p>Ini bukan satu fitur. Ini rancangan. Pecah jadi pertanyaan, jawab satu per satu.</p>
<div class="tw"><table class="t"><thead><tr><th>Pertanyaan</th><th>Jawaban untuk TokoKita</th></tr></thead><tbody>
<tr><td>Dari mana event datang?</td><td>Source Azure Event Hubs.</td></tr>
<tr><td>Jam mana yang dipakai?</td><td>Event time, yaitu jam beli.</td></tr>
<tr><td>Seberapa telat masih ditunggu?</td><td>Misalnya 5 menit, sesuai kebiasaan jaringan pelanggan.</td></tr>
<tr><td>Dipotong bagaimana?</td><td>Tumbling 1 menit untuk layar, tanpa dihitung dua kali.</td></tr>
<tr><td>Bagaimana duplikat?</td><td>Buang berdasarkan <code>event_id</code>.</td></tr>
<tr><td>Data mentah ke mana?</td><td>Destinasi terpisah, apa adanya.</td></tr>
<tr><td>Kalau tujuan mati?</td><td>Retensi dinaikkan, dan activate dari titik berhenti.</td></tr>
</tbody></table></div>
<p>Gambarnya seperti ini:</p>
<ol class="alur"><li>Event Hubs</li><li>Default stream</li><li>Jalur mentah: eventhouse</li></ol>
<ol class="alur"><li>Default stream</li><li>Filter purchase</li><li>Derived stream</li><li>Layar dan Activator</li></ol>
<p>Perhatikan urutannya. Window di Eventstream menghitung semua yang lewat, termasuk kiriman dobel. Jadi kalau angka di layar harus bebas duplikat, hitung dari data mentah di eventhouse: buang dulu <code>event_id</code> yang dobel dengan kueri, baru kelompokkan per menit. Contoh: pesanan 1004 tiba dua kali pukul 20.07. Window di Eventstream menghitungnya 2, kueri yang membuang duplikat dulu menghitungnya 1.</p>
<h3>Kenapa jalur mentah dipisah</h3>
<p>Aturan olahan bisa salah atau berubah. Kalau yang tersimpan hanya hasil ringkasan, kamu tidak bisa menghitung ulang. Dengan data mentah, kamu bisa. Ini ide yang sama dengan bronze di medallion architecture (<a href="#fabric-00">Bab 1</a>): yang asli disimpan dulu, yang bersih dibuat dari situ.</p>
<p>Ingat juga batas-batas ini saat merancang:</p>
<ul>
<li>Duplikat bisa terjadi karena pengiriman at-least-once. Jangan mengandalkan tidak ada duplikat.</li>
<li>Event terlambat yang melewati batas tidak dijamin ikut hitungan. Data mentahnya tetap ada di jalur mentah, jadi bisa dihitung ulang.</li>
<li>Window yang tumpang tindih (hopping, sliding) menghitung satu event beberapa kali. Jangan menjumlahkan hasil hopping untuk mencari total harian.</li>
</ul>
<h3>Coba angkanya</h3>
<p>Sebelum jadi, uji rancangannya dengan satu kejadian. Pembeli membayar pukul 20.04, sinyalnya putus, dan event sampai pukul 20.07. Watermark dengan batas 5 menit masih menerimanya, karena telatnya 3 menit. Menurut event time ia masuk window (20.03, 20.04], bukan window pukul 20.07. Kalau pengirimnya mencoba lagi dan event yang sama tiba dua kali, langkah membuang duplikat melihat <code>event_id</code> yang sama dan menyisakan satu.</p>
<h3>Kalau kebutuhannya begini, pilih itu</h3>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pilihan</th></tr></thead><tbody>
<tr><td>Data boleh terlambat sehari</td><td>Batch dengan pipeline, bukan streaming.</td></tr>
<tr><td>Perlu dalam hitungan detik, tanpa kode</td><td>Eventstream dengan operator bawaan.</td></tr>
<tr><td>Logika SQL dengan window yang rumit</td><td>SQL operator.</td></tr>
<tr><td>Logika butuh Python dan pustaka tambahan</td><td>Spark Notebook sebagai destinasi (preview) atau notebook sendiri.</td></tr>
</tbody></table></div>`,
      ],
      cek: { q: "Dimas menjumlahkan semua hasil HoppingWindow(minute, 10, 5) sepanjang hari untuk mendapat total klik harian. Angkanya dua kali lipat. Kenapa?", opsi: [
        { t: "Karena Eventstream mengirim setiap event dua kali sebagai bagian dari jaminan at-least-once.", kenapa: "At-least-once hanya sesekali mengirim ulang, bukan selalu dua kali." },
        { t: "Karena tiap klik masuk ke dua window yang tumpang tindih, sehingga dihitung dua kali.", benar: true, kenapa: "Betul. Untuk total harian, pakai window yang tidak tumpang tindih." },
        { t: "Karena window memakai waktu tiba, sehingga satu klik dicatat lagi saat jaringannya pulih.", kenapa: "Waktu tiba hanya menggeser letak klik, tidak menggandakannya." },
      ] },
      latihan: ["fabric-10-33"],
    },
  ],
  perintah: [
    { kelompok: "Waktu kejadian", bentuk: "FROM KlikWeb TIMESTAMP BY event_time", arti: "Window dihitung dari waktu kejadian di kolom itu, bukan dari waktu datanya tiba." },
    { bentuk: "System.Timestamp() AS WindowEnd", arti: "Waktu akhir window untuk baris hasil itu." },
    { kelompok: "Window", bentuk: "GROUP BY TumblingWindow(minute, 5)", arti: "Potongan 5 menit yang berurutan dan tidak tumpang tindih." },
    { bentuk: "GROUP BY HoppingWindow(minute, 10, 5)", arti: "Potongan 10 menit yang dimulai setiap 5 menit, jadi saling tumpang tindih." },
    { bentuk: "GROUP BY SlidingWindow(minute, 5) HAVING COUNT(*) >= 3", arti: "Rentang 5 menit yang bergeser mengikuti kejadian. Cocok untuk peringatan." },
    { bentuk: "GROUP BY user_id, SessionWindow(minute, 5, 60) OVER (PARTITION BY user_id)", arti: "Satu kunjungan per pengguna: selesai setelah 5 menit sepi, dan paling lama 60 menit." },
    { bentuk: "GROUP BY System.Timestamp()", arti: "Snapshot window: mengumpulkan kejadian yang waktunya persis sama." },
    { bentuk: "GROUP BY Windows(Window('5 menit', TumblingWindow(minute, 5)), …)", arti: "Beberapa window dalam satu query. Nama window tiap baris dibaca dengan <code>System.Window().Id</code>." },
    { kelompok: "Mengirim hasil", bentuk: "WITH Klik AS (SELECT * FROM [KlikWeb] TIMESTAMP BY event_time)\nSELECT * INTO [ArsipLakehouse] FROM [Klik]", arti: "Satu langkah bernama bisa dipakai beberapa <code>SELECT … INTO</code>, masing-masing ke tujuannya sendiri." },
    { kelompok: "Menyalakan CDC di SQL Server", bentuk: "EXEC sys.sp_cdc_enable_db;\nEXEC sys.sp_cdc_enable_table @source_schema = N'dbo', @source_name = N'MyTable', @role_name = NULL", arti: "Menyalakan pencatatan perubahan untuk database, lalu untuk satu tabel." },
    { kelompok: "KQL", bentuk: "Penjualan | summarize arg_max(ingestion_time(), *) by event_id", arti: "Menyisakan satu baris terbaru untuk tiap <code>event_id</code>." },
  ],
  tsql: [],
  summary: [
    "Event time adalah jam kejadian, ingestion time (arrival time) jam masuk ke sistem, dan processing time jam diolah.",
    "Out-of-order berarti urutan tiba tidak sama dengan urutan kejadian, sedangkan late event tiba setelah hitungannya sedang atau sudah dibuat.",
    "Watermark streaming adalah event time terbesar dikurangi batas keterlambatan, dan berbeda dari watermark incremental load.",
    "Tumbling berjejer tanpa tumpang tindih, hopping bisa tumpang tindih, sliding melapor saat isi berubah, session ditutup setelah jeda, dan snapshot mengelompokkan jam yang persis sama.",
    "Di Eventstream window memuat event tepat di jam akhirnya, bukan di jam mulainya, dan hasilnya bercap jam akhir.",
    "Secara bawaan Eventstream memakai waktu tiba, dan TIMESTAMP BY membuatnya memakai event time.",
    "Perubahan di Edit mode baru berjalan setelah Publish.",
    "Union hanya mempertahankan field yang nama dan tipenya sama di semua input.",
    "SQL operator tidak cocok dengan nama eventstream yang berisi _ atau ., dan tidak dicampur dengan operator bawaan di satu jalur.",
    "Mode destinasi Eventhouse (direct ingestion atau event processing before ingestion) tidak bisa diubah setelah dibuat.",
    "Destinasi Lakehouse membuang kolom tambahan dan mengisi null untuk kolom yang hilang.",
    "Pengiriman Eventstream bersifat at-least-once, retensi bawaan 1 hari dan maksimum 90 hari.",
    "Custom endpoint dan Eventhouse direct ingestion tidak bisa di-deactivate.",
    "DeltaFlow (preview) meratakan event CDC dari Azure SQL Database, SQL Managed Instance, SQL Server di VM, dan PostgreSQL.",
  ],
  jebakan: [
    "Menyamakan watermark streaming dengan watermark incremental load, padahal yang satu batas keterlambatan dan yang lain nilai terakhir yang dimuat.",
    "Mengira sliding window di Eventstream sama dengan sliding window di Spark; yang bergeser dengan jadwal tetap di Eventstream disebut hopping.",
    "Lupa TIMESTAMP BY, sehingga window dihitung menurut waktu tiba.",
    "Menjumlahkan hasil hopping atau sliding untuk mencari total, padahal satu event dihitung berkali-kali.",
    "Mengira mendaftarkan skema di Schema Registry sudah menyaring event.",
    "Mengira mode destinasi Eventhouse bisa diganti belakangan.",
    "Mengira Now saat activate akan menyusulkan event yang datang selama mati.",
    "Menukar private link (membatasi yang masuk) dengan managed private endpoint (menyambung keluar).",
  ],
  lanjut: [
    { judul: "Use Eventstream in Microsoft Fabric", url: "https://learn.microsoft.com/en-us/training/modules/explore-event-streams-microsoft-fabric/", menit: 57 },
    { judul: "Ingest real-time data with Eventstream in Microsoft Fabric", url: "https://microsoftlearning.github.io/mslearn-fabric/Instructions/Labs/09-real-time-analytics-eventstream.html", ket: "Butuh trial Fabric. ±30 menit." },
  ],
  sumber: [
    { judul: "Fabric Eventstreams overview", url: "https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/overview" },
    { judul: "Configure eventstream settings", url: "https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/configure-settings" },
    { judul: "Event processing editor", url: "https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/process-events-using-event-processor-editor" },
    { judul: "Process events using a SQL operator", url: "https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/process-events-using-sql-code-editor" },
    { judul: "Add an Eventhouse destination", url: "https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/add-destination-kql-database" },
    { judul: "Add a lakehouse destination", url: "https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/add-destination-lakehouse" },
    { judul: "Activate and deactivate data streams", url: "https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/pause-resume-data-streams" },
    { judul: "Azure SQL Database CDC source", url: "https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/add-source-azure-sql-database-change-data-capture" },
    { judul: "Custom endpoint source", url: "https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/add-source-custom-app" },
    { judul: "DeltaFlow output transformation", url: "https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/delta-flow-output-transformation" },
    { judul: "Schema Registry overview", url: "https://learn.microsoft.com/en-us/fabric/real-time-intelligence/schema-sets/schema-registry-overview" },
    { judul: "Real-Time hub overview", url: "https://learn.microsoft.com/en-us/fabric/real-time-hub/real-time-hub-overview" },
    { judul: "Stream Analytics windowing functions", url: "https://learn.microsoft.com/en-us/azure/stream-analytics/stream-analytics-window-functions" },
    { judul: "Windows() (Stream Analytics query)", url: "https://learn.microsoft.com/en-us/stream-analytics-query/windows-azure-stream-analytics" },
    { judul: "Time skew policies", url: "https://learn.microsoft.com/en-us/stream-analytics-query/time-skew-policies-azure-stream-analytics" },
    { judul: "Stateful processing with Structured Streaming", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/structured-streaming-stateful-processing" },
  ],
  drills,
};
