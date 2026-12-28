// Streaming dan Kafka, di bagian Cloud dan big data (tiket K01, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta Kafka dicek dari kafka.apache.org (quickstart, intro, dokumentasi 4.4: design, configuration, operations, streams,
// Javadoc KafkaConsumer) dan kode sumber resmi github.com/apache/kafka cabang 4.4 (format keluaran alat konsol, cara memilih partition).
// Fakta Fabric dicek dari learn.microsoft.com (Real-Time Intelligence, Eventstreams, Eventhouse, KQL, panduan belajar DP-700).
// Catatan sumber: docs/riset/2026-11-27-sumber-adv-01.md. Angka data dihitung dengan tools/query.mjs dan Python di Pyodide.

// Fungsi bantu untuk contoh dan soal Python: meniru cara Kafka memilih partition untuk event berkunci
// (BuiltInPartitioner.partitionForKey: toPositive(murmur2(kunci)) % jumlah partition, dengan murmur2 dari Utils.java Kafka 4.4).
// Sudah diuji dengan vektor uji resmi Kafka (UtilsTest.testMurmur2). Tidak ditampilkan ke pengguna karena memakai operator bit.
import { drills, KAFKA_PARTITION } from "./soal/adv-01.js";

// Potongan data yang diikuti sepanjang bab: sembilan kejadian dari dua pelanggan.
const SEMBILAN = "from raw.web_events where event_id between 23222 and 23230";
const URUT = `select event_id, customer_id, event_type, to_char(event_ts, 'HH24.MI.SS') as jam ${SEMBILAN} order by event_id`;
// Partition dan offset untuk 3 partition: pelanggan 491 ke partition 0, pelanggan 363 ke partition 2 (hasil kafka_partition).
const TERBAGI = `select case customer_id when 491 then 0 else 2 end as partition,
       row_number() over (partition by customer_id order by event_id) - 1 as offset_, event_id, customer_id, event_type
${SEMBILAN} order by 1, 2`;
const KOLOM_TERBAGI = ["Partition", "Offset", "Event", "Pelanggan", "Jenis"];

export default {
  id: "adv-01",
  part: "cloud",
  title: "Streaming dan Kafka",
  topik: "streaming, Kafka, topic, partition, offset, consumer group, window, CDC, Eventstream",
  lead: "Tim gudang TokoKita tidak mau menunggu laporan besok pagi untuk tahu ada barang yang tiba-tiba diserbu. Kamu akan mengikuti sembilan klik pelanggan dari saat terjadi sampai selesai dihitung, lewat Apache Kafka.",
  minutes: 100,
  goals: [
    "Membedakan pemrosesan batch dan streaming, dan menjelaskan kapan streaming benar-benar perlu.",
    "Menjelaskan event, producer, consumer, broker, topic, partition, offset, consumer group, lag, dan retention di Apache Kafka.",
    "Menjelaskan kenapa urutan event hanya dijamin di dalam satu partition, dan menghitung partition serta offset event TokoKita dengan Python.",
    "Membedakan at-most-once, at-least-once, dan exactly-once, lalu membuang event dobel berdasarkan <code>event_id</code>.",
    "Membedakan event time dan processing time, lalu menghitung window tumbling dan hopping dari <code>raw.web_events</code>.",
    "Menjelaskan Change Data Capture (CDC) dan bedanya dengan load bertahap memakai watermark.",
    "Menentukan titik mulai consumer group baru dan memakai watermark untuk memutuskan kapan sebuah window ditutup.",
    "Menjalankan Kafka satu node dengan Docker di laptop: membuat topic, mengirim dan membaca event, serta membaca lag consumer group.",
    "Mengenali Eventstream, Eventhouse, dan KQL di Fabric Real-Time Intelligence beserta kaitannya dengan DP-700.",
  ],
  terms: [
    { term: "streaming", def: "Cara mengolah data terus-menerus, satu event demi satu event (atau kelompok kecil) segera setelah event itu terjadi, bukan menunggu jadwal lalu mengolah tumpukan data sekaligus seperti batch." },
    { term: "kafka", def: "Apache Kafka: platform <i>event streaming</i> terbuka yang menerima, menyimpan secara tahan lama, dan menyalurkan event. Event disimpan di topic yang dibagi menjadi partition, dan bisa dibaca berkali-kali oleh banyak consumer." },
    { term: "batch", def: "Cara mengolah data berkelompok menurut jadwal, misalnya setiap malam mengambil semua pesanan kemarin lalu memuatnya sekaligus." },
    { term: "event", def: "Catatan bahwa sesuatu terjadi, misalnya pelanggan membuka halaman produk. Di Kafka, event punya kunci (key), nilai (value), timestamp, dan header opsional." },
    { term: "producer", def: "Program yang menulis (mengirim) event ke Kafka." },
    { term: "consumer", def: "Program yang membaca event dari Kafka." },
    { term: "broker", def: "Server Kafka yang menyimpan event. Kafka dijalankan sebagai kumpulan satu atau lebih broker (cluster)." },
    { term: "topic", def: "Nama kelompok event di Kafka, misalnya <code>web-events</code>. Producer menulis ke topic, consumer membaca dari topic." },
    { term: "partition (kafka)", def: "Potongan sebuah topic. Event berkunci sama selalu masuk ke partition yang sama, dan urutan event hanya dijamin di dalam satu partition." },
    { term: "offset", def: "Nomor urut event di dalam satu partition, mulai dari 0. Posisi baca consumer dicatat sebagai offset event berikutnya yang akan dibaca." },
    { term: "consumer group", def: "Kumpulan consumer dengan nama group yang sama yang berbagi pekerjaan: setiap partition dibaca oleh tepat satu consumer di group itu pada satu waktu." },
    { term: "lag", def: "Selisih antara ujung partition (LOG-END-OFFSET) dan offset yang sudah dicatat consumer group (CURRENT-OFFSET): banyaknya event yang belum dibaca group itu." },
    { term: "retention", def: "Lama event disimpan di topic sebelum dihapus. Event tidak dihapus karena sudah dibaca; bawaan Kafka (<code>retention.ms</code>) 7 hari." },
    { term: "at-least-once", def: "Jaminan pengiriman: event tidak hilang, tetapi bisa diterima lebih dari sekali. Ini jaminan bawaan Kafka dan Fabric Eventstreams." },
    { term: "exactly-once", def: "Jaminan pengiriman: setiap event diproses tepat satu kali, termasuk sesudah ada program yang mati di tengah jalan." },
    { term: "event time", def: "Waktu event benar-benar terjadi di sumbernya, misalnya kolom <code>event_ts</code> di <code>raw.web_events</code>." },
    { term: "processing time", def: "Waktu event diolah oleh program pemrosesnya. Bisa terlambat beberapa milidetik sampai berhari-hari dari event time." },
    { term: "window waktu", def: "Potongan waktu untuk mengelompokkan event, misalnya per 5 menit. Jenisnya antara lain tumbling, hopping, sliding, dan session." },
    { term: "cdc", def: "Change Data Capture: menangkap setiap perubahan baris di database sumber (tambah, ubah, hapus) lalu mengirimnya sebagai aliran event." },
    { term: "eventstream", def: "Fitur Fabric Real-Time Intelligence untuk menerima event dari berbagai sumber, mengolahnya tanpa kode atau dengan SQL, lalu mengirimnya ke tujuan seperti eventhouse atau lakehouse." },
    { term: "eventhouse", def: "Database Fabric untuk menyimpan dan menganalisis data streaming berbasis waktu. Satu eventhouse menampung satu atau lebih KQL database." },
    { term: "kql", def: "Kusto Query Language: bahasa query untuk eventhouse. Query ditulis sebagai urutan langkah yang disambung tanda <code>|</code>." },
    { term: "watermark event time", def: "Di pengolahan stream: perkiraan sampai jam kejadian mana event sudah datang semua, biasanya event time terbesar yang sudah dilihat dikurangi toleransi keterlambatan." },
    { term: "late event", def: "Event yang tiba sesudah potongan waktunya dianggap selesai oleh program pengolah." },
  ],
  introduces: [],
  sections: [
    {
      title: "Laporan besok pagi sudah terlambat",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Warehouse lead, chat</b><p>When an item suddenly starts selling like crazy, we need to know within seconds, not from tomorrow's report.</p></blockquote>
<p>Keputusan seperti itu juga muncul saat stok barang yang habis harus segera diperbarui supaya tidak terus dijual, atau saat error di aplikasi tiba-tiba melonjak.</p>
<p>Kata penentunya <i>within seconds</i>, dalam hitungan detik. Pipeline yang kamu buat selama ini bekerja secara <b>batch</b> (berkelompok): menurut jadwal, misalnya setiap malam, semua data baru diambil lalu diolah sekaligus. Secepat apa pun querynya, hasilnya baru ada setelah jadwal berikutnya.</p>
<p>Yang diminta gudang adalah <b>streaming</b> (aliran): begitu sesuatu terjadi, catatannya langsung dikirim dan diolah. Satu catatan seperti itu disebut <b>event</b> (kejadian). Ini sembilan event yang akan kamu ikuti sepanjang bab, diambil dari <code>raw.web_events</code> pada dini hari 30 Oktober 2025. Jamnya sepi, sehingga semuanya bisa diperiksa dengan tangan. Mekanismenya sama persis saat ribuan orang menyerbu.</p>`,
        { tabel: URUT, judul: "Sembilan klik dari dua pelanggan", kolom: ["Event", "Pelanggan", "Jenis", "Jam"], sorot: [9] },
        `<p>Baris terakhir adalah pelanggan 491 memasukkan barang ke keranjang. Kejadian seperti itu yang ingin dilihat gudang.</p>
<p>Untuk menampung aliran ini dipakai <b>Apache Kafka</b>, platform <i>event streaming</i> terbuka: ia menerima event, menyimpannya secara tahan lama, dan menyalurkannya ke program lain, saat itu juga maupun belakangan. Perannya tiga:</p>
<div class="tw"><table class="t"><tr><th>Peran</th><th>Di TokoKita</th></tr>
<tr><td><b>Producer</b>, program yang menulis event</td><td>Aplikasi, setiap kali pelanggan membuka halaman</td></tr>
<tr><td><b>Broker</b>, server Kafka yang menyimpan event. Satu atau lebih broker membentuk <i>cluster</i></td><td>Server di tengah</td></tr>
<tr><td><b>Consumer</b>, program yang membaca event</td><td>Penghitung barang yang sedang ramai untuk gudang</td></tr></table></div>
<p>Setiap event Kafka punya <b>kunci</b> (<i>key</i>), <b>nilai</b> (<i>value</i>), <i>timestamp</i> (cap waktu), dan boleh punya <i>header</i> (keterangan tambahan). Untuk event pertama di atas, kuncinya bisa <code>491</code> dan nilainya teks JSON seperti <code>{"event_id": 23222, "event_type": "view", "page": "/"}</code>.</p>
<p>Producer dan consumer tidak saling kenal, dan producer tidak menunggu consumer. Kalau penghitung gudang mati sebentar, event tetap tersimpan dan dibaca saat ia menyala lagi.</p>
<aside class="tips"><p><b>Streaming tidak gratis.</b> Programnya menyala terus, sehingga lebih rumit dan lebih mahal dijaga. Pakai kalau keputusan harus diambil selagi kejadiannya masih berlangsung, seperti menahan pembayaran mencurigakan sebelum barang dikirim. Laporan yang dibaca sekali sehari cukup dengan batch. Dokumentasi Fabric juga mengingatkan bahwa <i>real-time</i> tidak berarti datanya harus deras. Intinya bereaksi saat event terjadi.</p></aside>`,
      ],
      cek: {
        q: "Direktur ingin angka penjualan per kota, dibaca setiap Senin pagi. Seorang rekan mengusulkan memasang Kafka. Apa jawabanmu?",
        opsi: [
          { t: "Batch mingguan cukup, angkanya dibaca seminggu sekali", benar: true, kenapa: "Angkanya baru dibaca seminggu sekali, jadi program yang menyala terus hanya menambah biaya dan perawatan." },
          { t: "Kafka, karena data penjualan datang sepanjang hari", kenapa: "Datangnya terus-menerus tidak berarti harus diolah terus-menerus. Yang menentukan adalah kapan hasilnya dipakai." },
          { t: "Kafka, supaya angkanya lebih akurat", kenapa: "Streaming membuat hasil lebih cepat, bukan lebih benar. Malah ada urusan event dobel dan terlambat yang harus ditangani." },
        ],
      },
      latihan: ["adv-01-01"],
    },
    {
      title: "Sembilan klik masuk ke Kafka. Ditaruh di mana?",
      isi: [
        `<p>Aplikasi mengirim sembilan event tadi ke satu kelompok bernama <code>web-events</code>. Kelompok event seperti ini disebut <b>topic</b>. Kalau nanti klik datang ribuan per detik, satu antrean di satu server tidak akan kuat, jadi topic dipotong supaya potongannya bisa disebar ke banyak broker. Satu topic boleh ditulis banyak producer dan dibaca banyak consumer. Ikuti yang terjadi dengan tiga potongan:</p>`,
        { judul: "Dari satu antrean menjadi tiga", langkah: [
          { t: "<p>Sembilan event sesuai urutan kirim. Setiap event diberi kunci: nomor pelanggannya.</p>", tabel: URUT, kolom: ["Event", "Pelanggan", "Jenis", "Jam"] },
          { t: "<p>Topic <code>web-events</code> dibuat dengan 3 potongan bernomor 0, 1, dan 2. Potongan ini disebut <b>partition</b> (Kafka). Untuk setiap event, producer menghitung <i>hash</i> dari kuncinya (angka yang dihitung dari isi kunci, dengan fungsi bernama murmur2), lalu mengambil sisa baginya dengan 3. Kunci yang sama selalu menghasilkan nomor yang sama.</p>" },
          { t: "<p>Pelanggan 491 jatuh di partition 0 dan pelanggan 363 di partition 2. Partition 1 kosong: kedua pelanggan ini kebetulan tidak jatuh ke sana.</p>", tabel: TERBAGI, kolom: KOLOM_TERBAGI, sorot: [1, 2, 3, 4, 5] },
          { t: "<p>Di dalam setiap partition, event diberi nomor urut mulai dari 0. Nomor itu disebut <b>offset</b>. Perhatikan event 23222 dan 23223: keduanya offset 0, di partition yang berbeda.</p>", tabel: TERBAGI, kolom: KOLOM_TERBAGI, sorot: [1, 6] },
        ] },
        `<p>Hitung sendiri dengan Python. Fungsi <code>kafka_partition(kunci, jumlah_partition)</code> sudah disiapkan dan meniru rumus Kafka 4.4. Isinya tidak perlu kamu baca, karena memakai operator bit yang tidak dibahas di kursus ini.</p>`,
        { lang: "py", siap: "fungsi <code>kafka_partition()</code>", setup: KAFKA_PARTITION, code: `import csv

offset_berikut = {}
with open("/data/raw/web_events.csv", encoding="utf-8", newline="") as f:
    for e in csv.DictReader(f):
        if not 23222 <= int(e["event_id"]) <= 23230:
            continue
        p = kafka_partition(e["customer_id"], 3)
        o = offset_berikut.get(p, 0)
        offset_berikut[p] = o + 1
        print(e["event_id"], e["customer_id"], "partition", p, "offset", o)

print(offset_berikut)
print("pelanggan 363 kalau partition jadi 4:", kafka_partition(363, 4))`, note: "Partition 0 berisi 5 event (offset 0–4) dan partition 2 berisi 4 event (offset 0–3). Baris terakhir menunjukkan jebakannya: dengan 4 partition, pelanggan 363 pindah dari partition 2 ke 1." },
        `<p><b>Urutan hanya dijamin di dalam satu partition.</b> Klik pelanggan 491 pasti terbaca 23222, 23224, 23226, 23228, 23230. Tetapi consumer bisa saja membaca 23230 lebih dulu daripada 23223 milik pelanggan 363, karena keduanya ada di partition berbeda. Itu sebabnya kuncinya nomor pelanggan: urutan klik setiap pelanggan terjaga. Satu partition boleh berisi banyak kunci. Yang dijamin hanya bahwa satu kunci tidak tersebar ke beberapa partition.</p>
<aside class="jebak"><p><b>Jangan sembarangan menambah partition.</b> Rumusnya memakai jumlah partition, jadi kunci lama bisa pindah, sedangkan event lama tidak ikut dipindahkan. Riwayat satu pelanggan jadi terbelah di dua partition.</p></aside>
<p>Nama partition mirip <code>PARTITION BY</code> di window function SQL, tetapi urusannya lain.</p>`,
      ],
      cek: {
        q: "Untuk peringatan gudang, semua event tentang satu barang harus terbaca sesuai urutan kirim. Apa yang kamu jadikan kunci?",
        opsi: [
          { t: "Kode barang", benar: true, kenapa: "Semua event barang itu masuk partition yang sama, dan di sana urutannya terjaga." },
          { t: "Nomor event yang selalu berbeda", kenapa: "Kunci yang selalu berbeda menyebar event satu barang ke mana-mana, sehingga urutannya tidak terjamin." },
          { t: "Nomor pelanggan", kenapa: "Itu menjaga urutan per pelanggan. Barang yang sama dibeli banyak orang, jadi eventnya tersebar." },
        ],
      },
      latihan: ["adv-01-02", "adv-01-05", "adv-01-06"],
    },
    {
      title: "Penghitung gudang sudah membaca sampai mana?",
      isi: [
        `<p>Consumer membaca partition seperti orang membaca buku. Ia menyelipkan pembatas di halaman terakhir, supaya besok tahu harus mulai dari mana. Di Kafka, pembatas itu adalah offset event <b>berikutnya</b> yang akan dibaca, dan menyimpannya disebut <i>commit</i>.</p>
<p>Kalau satu consumer kewalahan, jalankan beberapa dengan nama kelompok yang sama. Kumpulan itu disebut <b>consumer group</b>. Lihat group bernama <code>gudang</code> bekerja:</p>`,
        { judul: "Dua consumer, satu catatan posisi", langkah: [
          { t: "<p>Group <code>gudang</code> punya dua anggota, A dan B. Kafka membagi partition: misalnya A memegang partition 0 (dan 1 yang kosong), B memegang partition 2. Setiap partition dibaca <b>tepat satu</b> anggota pada satu waktu.</p>", tabel: TERBAGI, kolom: KOLOM_TERBAGI },
          { t: "<p>A baru selesai membaca offset 0, 1, dan 2 di partition 0, lalu commit angka 3. B sudah membaca keempat event di partition 2, lalu commit angka 4.</p>", tabel: TERBAGI, kolom: KOLOM_TERBAGI, sorot: [1, 2, 3, 6, 7, 8, 9] },
          { t: "<p>Ujung partition 0 ada di angka 5 (nomor untuk event berikutnya), sedangkan A di angka 3. Selisihnya 2: event 23228 dan 23230 belum dibaca. Selisih ini disebut <b>lag</b>.</p>", tabel: TERBAGI, kolom: KOLOM_TERBAGI, sorot: [4, 5] },
          { t: "<p>A mati. Kafka membagi ulang partition (<i>rebalance</i>), dan B mengambil alih partition 0. B membuka catatan group, menemukan angka 3, dan lanjut dari event 23228.</p>" },
        ] },
        `<p>Alat <code>kafka-consumer-groups.sh --describe</code> menampilkan hitungan yang sama:</p>
<div class="tw"><table class="t"><tr><th>Kolom</th><th>Artinya</th><th>Partition 0 tadi</th></tr>
<tr><td><code>CURRENT-OFFSET</code></td><td>Posisi yang sudah di-commit group</td><td>3</td></tr>
<tr><td><code>LOG-END-OFFSET</code></td><td>Ujung partition</td><td>5</td></tr>
<tr><td><code>LAG</code></td><td>Selisih keduanya</td><td>2</td></tr></table></div>
<p>Lag yang terus naik berarti consumer tertinggal, dan peringatan untuk gudang ikut terlambat. Jumlah partition membatasi berapa consumer yang bisa bekerja bersamaan dalam satu group. Dengan 3 partition, paling banyak 3.</p>
<p>Group lain, misalnya <code>laporan</code>, punya catatan posisinya sendiri dan menerima <b>semua</b> event. Membaca tidak menghabiskan apa pun.</p>
<h3>Berapa lama event disimpan?</h3>
<p>Kafka tidak menghapus event setelah dibaca. Lama penyimpanan diatur per topic, namanya <b>retention</b>. Pengaturan <code>retention.ms</code> bawaannya 604.800.000 milidetik (7 hari), dan -1 berarti tanpa batas waktu. Ada juga <code>retention.bytes</code> untuk batas ukuran per partition, yang bawaannya tanpa batas.</p>
<p>Karena event masih ada, consumer bisa mundur ke offset lama. Kalau penghitung gudang ternyata salah hitung, betulkan programnya, lalu baca ulang dari offset sebelum kesalahan. Mirip backfill di pipeline batch, tetapi dengan pengaturan bawaan, event yang sudah lewat 7 hari tidak bisa dibaca ulang.</p>`,
      ],
      cek: {
        q: "Topic punya 3 partition. Group <code>gudang</code> tertinggal, jadi kamu menambah anggotanya dari 3 menjadi 6. Apa hasilnya?",
        opsi: [
          { t: "Lag turun dua kali lebih cepat", kenapa: "Tidak ada partition tambahan untuk dibagikan, jadi tenaga tambahan tidak mendapat bagian." },
          { t: "Tidak lebih cepat, karena partition-nya tetap tiga", benar: true, kenapa: "Satu partition dipegang satu anggota. Untuk mempercepat, pengolahan per event yang harus diperbaiki, atau partitionnya direncanakan lebih banyak." },
          { t: "Keenam anggota membaca semua event, sehingga hasilnya dobel", kenapa: "Itu terjadi kalau mereka berada di group yang berbeda. Di satu group, pekerjaan dibagi." },
        ],
      },
      latihan: ["adv-01-03"],
    },
{
      title: "Group baru dinyalakan. Ia mulai membaca dari mana?",
      topik: "auto.offset.reset, enable.auto.commit",
      isi: [
        `<p>Tim pemasaran menyalakan consumer baru dengan group <code>promo</code>. Sembilan event sudah ada di topic, tetapi consumer itu diam saja. Tidak ada error.</p>
<p>Group <code>promo</code> belum pernah commit, jadi tidak ada pembatas. Untuk keadaan itu consumer memakai pengaturan <code>auto.offset.reset</code>. Nilai bawaannya <code>latest</code> (paling akhir): mulai dari ujung partition, sehingga event lama dilewati. Nilai <code>earliest</code> (paling awal) membaca dari offset tertua yang masih disimpan.</p>
<p>Lihat akibatnya untuk partition 0 (5 event) dan partition 2 (4 event):</p>
<div class="tw"><table class="t"><tr><th><code>auto.offset.reset</code></th><th>Group baru mulai di</th><th>Event lama yang terbaca</th></tr>
<tr><td><code>latest</code> (bawaan)</td><td>offset 5 dan offset 4</td><td>0</td></tr>
<tr><td><code>earliest</code></td><td>offset 0 dan offset 0</td><td>5 + 4 = 9</td></tr>
<tr><td><code>none</code></td><td>tidak mulai, consumer melempar error</td><td>0</td></tr></table></div>
<p>Pengaturan ini hanya dipakai kalau group tidak punya offset tersimpan, atau offset tersimpannya sudah tidak ada di server (misalnya sudah terhapus karena retention). Group <code>gudang</code> yang sudah commit angka 3 tetap lanjut dari 3, apa pun nilainya. Di alat konsol, <code>--from-beginning</code> yang kamu pakai nanti berperan serupa untuk group baru.</p>
<p>Ada satu pengaturan lagi yang perlu kamu tahu: <code>enable.auto.commit</code>, bawaannya <code>true</code>. Selama menyala, consumer menyimpan offsetnya sendiri secara berkala di latar belakang. Enak, tetapi waktu commit tidak kamu tentukan. Kalau offset hanya boleh bergeser sesudah barisnya benar-benar tertulis, setel ke <code>false</code> lalu commit dari programmu.</p>`,
        { lang: "file", filename: "consumer.properties", code: `group.id=promo
auto.offset.reset=earliest
enable.auto.commit=false`, note: "Hanya dibaca. Ini bentuk pengaturan consumer: nama group, mulai dari awal kalau belum punya pembatas, dan commit diatur program." },
      ],
      cek: {
        q: "Group <code>laporan</code> sudah commit offset 3 di sebuah partition. Kamu menyalakannya lagi dengan <code>auto.offset.reset=earliest</code>. Ia mulai dari mana?",
        opsi: [
          { t: "Dari offset 3", benar: true, kenapa: "Pengaturan itu hanya berlaku kalau tidak ada offset tersimpan yang masih sah." },
          { t: "Dari offset 0", kenapa: "Itu terjadi untuk group yang belum pernah commit." },
          { t: "Dari ujung partition", kenapa: "Itu perilaku latest untuk group tanpa offset tersimpan." },
        ],
      },
      latihan: ["adv-01-17", "adv-01-18"],
    },
    {
      title: "Pembayaran 50.900: tercatat nol, satu, atau dua kali?",
      isi: [
        `<p>Tim keuangan ikut memakai Kafka. Pesanan 104491 mengirim event "pembayaran 50.900", dan consumer harus mencatatnya ke tabel. Consumer mengerjakan dua hal: <b>olah</b> (tulis ke tabel) dan <b>commit</b> (geser pembatas). Suatu malam ia mati di antara keduanya. Klik untuk melihat akibatnya:</p>`,
        { judul: "Consumer mati di tengah jalan", banding: [
          { nama: "Commit dulu, baru olah", t: "<p>Pembatas sudah digeser, baris belum ditulis, lalu consumer mati. Penggantinya mulai sesudah event itu. Pembayaran tercatat <b>nol kali</b>. Ini <b>at-most-once</b>, paling banyak sekali: event bisa hilang, tetapi tidak dikirim ulang.</p>" },
          { nama: "Olah dulu, baru commit", t: "<p>Baris sudah ditulis, pembatas belum digeser, lalu consumer mati. Penggantinya membaca event itu lagi. Pembayaran tercatat <b>dua kali</b>, total 101.800. Ini <b>at-least-once</b>, paling sedikit sekali: event tidak hilang, tetapi bisa diterima lagi.</p>" },
          { nama: "Olah dulu, tujuan menolak dobel", t: "<p>Urutannya sama dengan sebelumnya, tetapi tabel mengenali nomor <code>event_id</code> yang sudah pernah masuk (upsert atau constraint unik). Event dibaca dua kali, tercatat <b>satu kali</b>. Consumer yang aman diulang seperti ini disebut idempoten.</p>" },
        ] },
        `<p>Jaminan ketiga, <b>exactly-once</b> (tepat sekali), berarti setiap event diproses tepat satu kali walaupun ada program yang mati. Di dalam Kafka, itu dibangun dari <i>idempotent producer</i> (broker membuang kiriman dobel saat producer mengulang pengiriman, dan <code>enable.idempotence</code> bawaannya <code>true</code>) serta transaksi Kafka. Untuk tujuan di luar Kafka, misalnya tabel PostgreSQL, dokumentasi Kafka menyebut sistem tujuan harus ikut bekerja sama, misalnya menyimpan offset bersama hasil olahan.</p>
<p>Bawaan Kafka adalah at-least-once, dan Fabric Eventstreams mencantumkan jaminan yang sama. Jalan keluarnya seperti pilihan ketiga: terima bahwa event bisa datang dua kali, lalu buat tujuannya kebal.</p>
<aside class="kerja"><p>Saat meninjau pipeline baru, tanyakan: "Kalau event ini datang dua kali, angkanya berubah tidak?" Kalau jawabannya ya, pipeline itu belum selesai.</p></aside>`,
      ],
      cek: {
        q: "Consumer penghitung stok mengurangi stok sebanyak 1 untuk setiap event pembelian, lalu commit. Ia kadang mati dan dinyalakan ulang. Apa risikonya?",
        opsi: [
          { t: "Stok bisa berkurang dua kali untuk satu pembelian", benar: true, kenapa: "Olah dulu lalu commit berarti event bisa diproses lagi, dan pengurangan tidak aman diulang." },
          { t: "Pembelian bisa terlewat tanpa dikurangi", kenapa: "Itu risiko kalau commit dilakukan sebelum mengolah." },
          { t: "Tidak ada, karena broker membuang kiriman dobel", kenapa: "Idempotent producer mencegah dobel saat mengirim ke broker. Pengulangan di sisi consumer tidak diurusnya." },
        ],
      },
      latihan: ["adv-01-04", "adv-01-10"],
    },
    {
      title: "Satu klik datang terlambat",
      isi: [
        `<p>Misalkan ponsel pelanggan 491 kehilangan sinyal, sehingga event 23226 (pencarian pukul 02:30:02) baru sampai pukul 02:36:40, sesudah event 23230. Masuk hitungan lima menit yang mana?</p>
<p>Jawabannya tergantung jam mana yang kamu pakai:</p>
<div class="tw"><table class="t"><tr><th>Jam</th><th>Artinya</th><th>Untuk event 23226</th></tr>
<tr><td><b>Event time</b></td><td>Saat kejadian di sumbernya, di sini kolom <code>event_ts</code></td><td>02.30.02</td></tr>
<tr><td><i>Ingestion time</i></td><td>Saat broker menyimpannya ke partition</td><td>Sekitar 02.36.40</td></tr>
<tr><td><b>Processing time</b></td><td>Saat program pengolah membaca dan menghitungnya, bisa terlambat milidetik sampai berhari-hari</td><td>02.36.40 atau sesudahnya</td></tr></table></div>
<p>Contoh di bawah memakai lima event asli dengan waktu tiba yang dibuat-buat supaya keterlambatannya terlihat:</p>`,
        { lang: "py", code: `import datetime as dt

# (event_id, event_ts asli dari raw.web_events, waktu tiba buatan)
kiriman = [
    (23227, "2025-10-30 02:30:59", "2025-10-30 02:31:00"),
    (23228, "2025-10-30 02:32:02", "2025-10-30 02:32:03"),
    (23229, "2025-10-30 02:32:34", "2025-10-30 02:32:35"),
    (23230, "2025-10-30 02:36:01", "2025-10-30 02:36:02"),
    (23226, "2025-10-30 02:30:02", "2025-10-30 02:36:40"),
]

def awal_window(teks):
    t = dt.datetime.fromisoformat(teks)
    return t.replace(minute=t.minute - t.minute % 5, second=0).strftime("%H:%M")

per_event_time = {}
per_waktu_tiba = {}
for event_id, ts, tiba in kiriman:
    per_event_time[awal_window(ts)] = per_event_time.get(awal_window(ts), 0) + 1
    per_waktu_tiba[awal_window(tiba)] = per_waktu_tiba.get(awal_window(tiba), 0) + 1

print("menurut event time:", per_event_time)
print("menurut waktu tiba:", per_waktu_tiba)`, note: "<code>awal_window</code> membulatkan menit ke bawah ke kelipatan 5. Menurut event time, mulai 02:30 ada 4 event dan mulai 02:35 ada 1. Menurut waktu tiba, angkanya 3 dan 2." },
        `<p>Hitungan menurut event time sesuai dengan yang benar-benar dilakukan pelanggan, dan hasilnya sama kalau data diolah ulang besok. Kelemahannya, program harus memutuskan berapa lama menunggu yang terlambat. Kafka Streams (pustaka pengolah stream milik Kafka) menyebut batas itu <i>grace period</i>: event yang datang lebih lambat dibuang dari hitungan potongan waktu tersebut.</p>
<p>Di <code>raw.web_events</code> sendiri, urutan <code>event_id</code> sama persis dengan urutan <code>event_ts</code>: dari 23.559 baris, tidak satu pun yang waktunya mundur dibanding baris sebelumnya. Itu sebabnya keterlambatan di atas harus dibuat-buat.</p>`,
      ],
      cek: {
        q: "Consumer mati selama satu jam, lalu membaca ulang semua event yang menumpuk. Laporan \"klik per 5 menit\" memakai processing time. Apa yang terlihat?",
        opsi: [
          { t: "Jam itu kosong, lalu ada lonjakan sesudahnya", benar: true, kenapa: "Semua event tertumpuk di waktu pengolahannya, padahal pelanggan mengklik merata sepanjang jam itu." },
          { t: "Sama seperti biasanya, karena event tidak hilang", kenapa: "Event memang tidak hilang, tetapi yang dipakai untuk mengelompokkan adalah jam olahnya, bukan jam kejadiannya." },
          { t: "Program error karena eventnya sudah lewat", kenapa: "Tidak ada error. Itu bahayanya: angkanya salah tanpa peringatan." },
        ],
      },
      latihan: ["adv-01-15"],
    },
{
      title: "Jam 02:30 sampai 02:35 ditutup kapan?",
      topik: "late event, watermark",
      isi: [
        `<p>Event 23226 datang terlambat. Program pengolah tidak bisa menunggu selamanya, karena gudang butuh angkanya. Ia perlu aturan untuk memutuskan "potongan waktu ini sudah lengkap".</p>
<p>Aturan yang umum: catat event time terbesar yang sudah dilihat, lalu kurangi dengan toleransi keterlambatan. Hasilnya disebut <b>watermark event time</b>, biasanya cukup disebut watermark: perkiraan "event sebelum jam ini sudah datang semua". Ini bukan watermark pipeline batch, yang mencatat sampai mana data sudah dimuat. Idenya mirip, tetapi yang ini bergerak terus selagi event mengalir.</p>
<p>Potongan 02:30 sampai 02:35 ditutup begitu watermark mencapai 02:35. Event untuk potongan itu yang datang sesudahnya disebut <b>late event</b> (event terlambat). Hitung sendiri dengan toleransi 0 menit dan 2 menit, mengikuti urutan tiba:</p>
<div class="tw"><table class="t"><tr><th>Urutan tiba</th><th>Event time</th><th>Watermark, toleransi 0</th><th>Watermark, toleransi 2 menit</th></tr>
<tr><td>23227</td><td>02:30:59</td><td>02:30:59</td><td>02:28:59</td></tr>
<tr><td>23228</td><td>02:32:02</td><td>02:32:02</td><td>02:30:02</td></tr>
<tr><td>23229</td><td>02:32:34</td><td>02:32:34</td><td>02:30:34</td></tr>
<tr><td>23230</td><td>02:36:01</td><td>02:36:01 (tutup)</td><td>02:34:01 (masih buka)</td></tr>
<tr><td>23226</td><td>02:30:02</td><td>ditolak</td><td>diterima</td></tr></table></div>`,
        { lang: "py", code: `import datetime as dt

tiba = [(23227, "02:30:59"), (23228, "02:32:02"), (23229, "02:32:34"),
        (23230, "02:36:01"), (23226, "02:30:02")]
tutup = dt.datetime.fromisoformat("2025-10-30 02:35:00")

for toleransi in [0, 2]:
    terbesar = None
    jumlah = 0
    terlambat = []
    for event_id, jam in tiba:
        waktu = dt.datetime.fromisoformat("2025-10-30 " + jam)
        if waktu < tutup:
            if terbesar is not None and terbesar - dt.timedelta(minutes=toleransi) >= tutup:
                terlambat.append(event_id)
            else:
                jumlah = jumlah + 1
        if terbesar is None or waktu > terbesar:
            terbesar = waktu
    print("toleransi", toleransi, "menit: window 02:30 =", jumlah, "terlambat:", terlambat)`, note: "Dengan toleransi 0, window 02:30 berisi 3 dan event 23226 ditolak. Dengan 2 menit, isinya 4, sama dengan yang benar-benar terjadi." },
        `<p>Toleransi adalah tukar-menukar. Makin besar, makin sedikit event yang tertinggal, tetapi hasil window baru final lebih lambat. Dengan 2 menit, angka 02:30 baru pasti sesudah ada event berjam 02:37 atau lebih. Saat toko sepi dan tidak ada event baru, watermark yang dihitung seperti ini juga tidak bergerak.</p>
<p>Nama dan jaminannya berbeda antar alat. Kafka Streams menyebut toleransinya <i>grace period</i>. Di Spark, data yang lebih lambat dari batasnya boleh dibuang, tetapi tidak dijamin dibuang. Jadi baca dokumentasi mesin yang kamu pakai, dan simpan event terlambat di tabel terpisah kalau angkanya harus bisa dikoreksi.</p>`,
      ],
      cek: {
        q: "Laporan per 5 menit sering kehilangan event dari ponsel yang sinyalnya putus beberapa menit. Apa yang kamu ubah, dan apa harganya?",
        opsi: [
          { t: "Toleransi diperbesar, hasil final lebih lambat", benar: true, kenapa: "Window ditunggu lebih lama, sehingga event terlambat masih masuk." },
          { t: "Pakai processing time, tanpa harga apa pun", kenapa: "Event terlambat lalu terhitung di jam yang salah." },
          { t: "Toleransi diperkecil, hasil lebih lengkap", kenapa: "Window ditutup lebih cepat, sehingga makin banyak event tertinggal." },
        ],
      },
      latihan: ["adv-01-19", "adv-01-20"],
    },
    {
      title: "Berapa klik dalam lima menit terakhir?",
      isi: [
        `<p>Gudang bertanya, "Sedang ramai tidak?" Aliran event tidak punya akhir, jadi hitungan "jumlah klik" harus dibatasi waktu. Potongan waktu itu disebut <b>window waktu</b> (jendela waktu). Sembilan event yang sama bisa dipotong empat cara, dan jawabannya berbeda. Klik satu per satu:</p>`,
        { judul: "Sembilan event, empat cara memotong", banding: [
          { nama: "Tumbling", tabel: `select to_char(date_bin('5 minutes', event_ts, timestamp '2025-10-30'), 'HH24.MI') as mulai, count(*) as klik, string_agg(event_id::text, ', ' order by event_id) as event ${SEMBILAN} group by 1 order by 1`, t: "<p><i>Tumbling</i>: ukuran tetap 5 menit, tidak tumpang-tindih, tanpa celah. Setiap event masuk tepat satu window, jadi jumlahnya 1 + 3 + 4 + 1 = 9.</p>" },
          { nama: "Hopping", tabel: `select to_char(s, 'HH24.MI') as mulai, count(*) as klik from generate_series(timestamp '2025-10-30 02:15', timestamp '2025-10-30 02:35', interval '5 minutes') as s join raw.web_events as w on w.event_id between 23222 and 23230 and w.event_ts >= s and w.event_ts < s + interval '10 minutes' group by s order by s`, t: "<p><i>Hopping</i>: ukuran 10 menit, tetapi window baru dimulai setiap 5 menit (lompatannya disebut <i>advance interval</i>). Window saling tumpang-tindih, sehingga satu event dihitung dua kali dan totalnya 18. Window mulai 02:25 paling ramai: 7. Tumbling sebenarnya hopping yang lompatannya sama dengan ukurannya.</p>" },
          { nama: "Sliding", tabel: `select event_id, to_char(event_ts, 'HH24.MI.SS') as jam, event_type ${SEMBILAN} and event_ts between '2025-10-30 02:25:29' and '2025-10-30 02:30:29' order by event_id`, t: "<p><i>Sliding</i>: dua event masuk window yang sama kalau selisih waktunya tidak lebih dari ukuran window. Batasnya mengikuti event, bukan jam bulat. Ini salah satu window 5 menit, mulai dari klik pukul 02:25:29: empat event, padahal tumbling memisahkannya di pukul 02:30.</p>" },
          { nama: "Session", tabel: `select customer_id, to_char(min(event_ts), 'HH24.MI.SS') as mulai, to_char(max(event_ts), 'HH24.MI.SS') as selesai, count(*) as klik from (select *, sum(baru) over (partition by customer_id order by event_ts) as sesi from (select *, case when event_ts - lag(event_ts) over (partition by customer_id order by event_ts) <= interval '3 minutes' then 0 else 1 end as baru ${SEMBILAN}) a) b group by customer_id, sesi order by min(event_ts)`, t: "<p><i>Session</i>: window per kunci yang ditutup oleh jeda tanpa aktivitas, seperti sesi kunjungan yang pernah kamu hitung dengan SQL. Di sini jeda lebih dari 3 menit memulai sesi baru. Hasilnya lima sesi dengan panjang berbeda.</p>" },
        ] },
        `<p>Untuk "barang diserbu", gudang biasanya butuh angka yang sering diperbarui atas rentang yang tidak terlalu pendek, jadi hopping atau sliding cocok. Untuk tabel "penjualan per 5 menit", tumbling. Versi Python untuk tumbling:</p>`,
        { lang: "py", code: `import csv
import datetime as dt

jumlah = {}
with open("/data/raw/web_events.csv", encoding="utf-8", newline="") as f:
    for e in csv.DictReader(f):
        if not 23222 <= int(e["event_id"]) <= 23230:
            continue
        t = dt.datetime.fromisoformat(e["event_ts"])
        w = t.replace(minute=t.minute - t.minute % 5, second=0)
        jumlah[w] = jumlah.get(w, 0) + 1

for w in sorted(jumlah):
    print(w.strftime("%H:%M"), jumlah[w])`, note: "Sama dengan tabel tumbling di atas." },
        `<p>Di Kafka Streams, batas window tidak tergantung kapan programmu dinyalakan. Window 5 menit selalu mulai di menit kelipatan 5, misalnya 10:00, 10:05, 10:10, karena hitungannya dimulai dari titik nol waktu komputer (1 Januari 1970). Event tepat pukul 10:05 masuk window 10:05, bukan window 10:00. Window tanpa event tidak muncul di hasil, jadi kalau "nol klik" perlu terlihat, barisnya harus kamu tambahkan sendiri.</p>`,
      ],
      cek: {
        q: "Peringatan gudang: \"lebih dari 6 klik dalam 10 menit\". Dua ledakan klik terjadi tepat di kedua sisi batas jam bulat. Kenapa tumbling 10 menit bisa melewatkannya?",
        opsi: [
          { t: "Tumbling membuang event yang tepat di batas", kenapa: "Tidak ada yang dibuang. Event di batas awal masuk ke window yang baru." },
          { t: "Klik yang berdekatan terbagi ke dua window", benar: true, kenapa: "Batas tumbling mengikuti jam, bukan keramaian. Hopping atau sliding punya window yang menangkap keduanya bersama." },
          { t: "Tumbling hanya bisa memakai processing time", kenapa: "Semua jenis window bisa dihitung dari event time." },
        ],
      },
      latihan: ["adv-01-07", "adv-01-08", "adv-01-09"],
    },
    {
      title: "Coba sendiri: Kafka di laptop",
      isi: [
        `<p>Bagian ini butuh Docker, di laptop atau di codespace (<a href="#tools-03/4">bab 25</a>). Belum ada? Baca saja, perintah dan hasilnya dijelaskan, dan bab berikutnya tidak bergantung padanya.</p>
<p>Quickstart resmi Kafka (versi 4.4.0 saat bab ini ditulis) memakai image <code>apache/kafka</code>. Satu container berisi satu <i>node</i>, yaitu broker sekaligus pengendali cluster, di port 9092. Alat baris perintahnya ada di folder <code>/opt/kafka/bin</code> di dalam container, jadi dijalankan lewat <code>docker exec</code>. Latihannya memakai empat event dari tiga pelanggan pertama di <code>raw.web_events</code> (event 1, 6, 7, dan 12), supaya keluarannya pendek. Tebak dulu partition mereka:</p>`,
        { lang: "py", siap: "fungsi <code>kafka_partition()</code>", setup: KAFKA_PARTITION, code: `for pelanggan in [1243, 327, 800]:
    print(pelanggan, "partition", kafka_partition(pelanggan, 3))`, note: "Simpan angka ini untuk dicocokkan dengan keluaran Kafka yang sungguhan." },
        `<p>Nyalakan broker, buat topic dengan 3 partition, lalu periksa. <code>--bootstrap-server localhost:9092</code> menunjuk broker (di dalam container, <code>localhost</code> adalah container itu sendiri).</p>`,
        { lang: "shell", code: `docker run -d --name broker -p 9092:9092 apache/kafka:4.4.0
docker ps
docker exec broker /opt/kafka/bin/kafka-topics.sh --create --topic web-events --partitions 3 --bootstrap-server localhost:9092
docker exec broker /opt/kafka/bin/kafka-topics.sh --describe --topic web-events --bootstrap-server localhost:9092`, note: "Kalau kafka-topics.sh gagal tersambung, tunggu beberapa detik sampai broker selesai menyala (cek dengan docker logs broker), lalu ulangi. --describe mencetak satu baris ringkasan (PartitionCount: 3) dan satu baris per partition." },
        `<p>Sekarang jadi producer lalu consumer. Empat teks dialirkan dari PowerShell ke <code>docker exec -i</code> (<code>-i</code> meneruskan pipa ke program di container). <code>parse.key=true</code> dan <code>key.separator=:</code> membuat teks sebelum titik dua pertama menjadi kunci. Consumer diminta membaca dari awal (<code>--from-beginning</code>), berhenti setelah 4 event (<code>--max-messages</code>), dan ikut mencetak partition, offset, serta kunci.</p>`,
        { lang: "shell", code: `'1243:{"event_id":1,"event_type":"view"}',
'327:{"event_id":6,"event_type":"view"}',
'327:{"event_id":7,"event_type":"search"}',
'800:{"event_id":12,"event_type":"view"}' | docker exec -i broker /opt/kafka/bin/kafka-console-producer.sh --bootstrap-server localhost:9092 --topic web-events --reader-property parse.key=true --reader-property key.separator=:

docker exec broker /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic web-events \`
  --from-beginning --max-messages 4 --formatter-property print.partition=true \`
  --formatter-property print.offset=true --formatter-property print.key=true`, note: "Koma di akhir baris membuat PowerShell melanjutkan daftar teks. Kunci 1243 muncul di partition 2, sedangkan 327 dan 800 di partition 1, sama dengan hitungan Python. Urutan antarpartition bisa berbeda setiap kali, tetapi di partition 1 selalu event 6, 7, lalu 12." },
        `<p>Di codespace, daftar teksnya ditulis dengan <code>printf</code>, yang mencetak setiap teks di barisnya sendiri. Perintah consumer sama, cukup ganti tanda <code>\`</code> dengan <code>\\</code>:</p>`,
        { lang: "shell", linux: true, code: `printf '%s\\n' \\
  '1243:{"event_id":1,"event_type":"view"}' \\
  '327:{"event_id":6,"event_type":"view"}' \\
  '327:{"event_id":7,"event_type":"search"}' \\
  '800:{"event_id":12,"event_type":"view"}' |
  docker exec -i broker /opt/kafka/bin/kafka-console-producer.sh --bootstrap-server localhost:9092 --topic web-events --reader-property parse.key=true --reader-property key.separator=:`, note: "Jalankan salah satu saja, versi PowerShell atau versi ini. Kalau dua-duanya, setiap event tercatat dua kali." },
        `<p>Di hasil <code>--describe</code> ada dua kata yang akan sering kamu lihat. <code>ReplicationFactor: 1</code> berarti setiap partition hanya punya satu salinan, karena brokernya cuma satu. <code>Leader</code> adalah broker yang melayani tulis dan baca partition itu. Di cluster sungguhan salinannya lebih dari satu, supaya satu broker mati tidak menghilangkan event.</p>
<p>Selesai latihan, hapus containernya. Tidak ada volume, jadi semua event ikut hilang.</p>`,
        { lang: "shell", code: `docker rm -f broker`, note: "Jalankan sesudah semua latihan Docker di bab ini selesai." },
      ],
      cek: {
        q: "Perintah producer di atas tidak sengaja kamu jalankan dua kali, lalu kamu membaca topic dari awal tanpa <code>--max-messages</code>. Apa yang tampak?",
        opsi: [
          { t: "Delapan event, dengan offset yang terus berlanjut", benar: true, kenapa: "Bagi Kafka itu kiriman baru. Offset di partition 1 berlanjut ke 3, 4, dan 5." },
          { t: "Empat event, karena Kafka mengenali isinya yang sama", kenapa: "Kafka tidak membandingkan isi event. Idempotent producer hanya menangani pengulangan kiriman di dalam producer itu sendiri." },
          { t: "Empat event lama tertimpa oleh empat yang baru", kenapa: "Partition hanya ditambah di ujungnya. Event lama tidak diubah." },
        ],
      },
      latihan: ["adv-01-11", "adv-01-12", "adv-01-13"],
    },
    {
      title: "Pesanan dibatalkan di database. Dan versi Fabric-nya?",
      isi: [
        `<p>Gudang senang, lalu meminta lebih: "Kalau pesanan dibatalkan atau dihapus, kami juga mau tahu." Perubahan itu terjadi di database, bukan di aplikasi klik. Load bertahap dengan watermark punya dua lubang di sini: baris yang <b>dihapus</b> tidak terlihat sama sekali, dan kalau status berubah tiga kali di antara dua jadwal, hanya yang terakhir terambil.</p>
<p>Jalan keluarnya <b>CDC</b> (<i>Change Data Capture</i>, penangkapan perubahan data): setiap tambah, ubah, dan hapus di database sumber ditangkap lalu dikirim sebagai event. Polanya, ambil potret (<i>snapshot</i>) isi tabel saat ini, lalu catat setiap perubahan baris sesudahnya. Di dunia Kafka, alat penghubung ke sistem lain adalah <b>Kafka Connect</b>, yang bisa memasukkan seluruh isi database ke topic dan mengirim isi topic ke penyimpanan lain. Aliran perubahan dan tabel adalah dua sisi hal yang sama: kalau semua perubahan <code>app.orders</code> diterapkan lagi satu per satu dari awal, hasilnya adalah isi tabel itu sekarang.</p>
<h3>Kalau kantormu memakai Fabric</h3>
<p>Di Microsoft Fabric, urusan streaming ada di <b>Real-Time Intelligence</b>:</p>
<div class="tw"><table class="t"><tr><th>Bagian</th><th>Tugasnya</th></tr>
<tr><td>Real-Time hub</td><td>Katalog semua aliran data di organisasi</td></tr>
<tr><td><b>Eventstream</b></td><td>Menerima event (termasuk dari Apache Kafka, Azure Event Hubs, dan sumber CDC untuk Azure SQL Database, PostgreSQL, MySQL, atau SQL Server di mesin virtual), mengolahnya tanpa kode atau dengan SQL, lalu mengirim ke eventhouse, lakehouse (format Delta Lake), atau Activator. Punya <i>endpoint</i> (alamat sambungan) Kafka, jadi aplikasi berprotokol Kafka cukup mengganti alamat. Pengolahan tanpa kode misalnya filter, group by dengan window, dan join. Batasnya antara lain ukuran satu pesan 5 MB (bawaan, bisa dinaikkan sampai 20 MB di tab <b>Event Size</b> pada pengaturan eventstream) dan retention paling lama 90 hari</td></tr>
<tr><td><b>Eventhouse</b></td><td>Database untuk data streaming berbasis waktu. Menampung satu atau lebih KQL database, dan datanya diatur menurut waktu tiba</td></tr>
<tr><td><b>KQL</b></td><td>Bahasa query eventhouse: mulai dari nama tabel, setiap langkah disambung <code>|</code>. <code>bin(kolom, 5m)</code> membulatkan waktu ke bawah, jadi <code>summarize ... by bin(...)</code> adalah window tumbling</td></tr>
<tr><td>Activator</td><td>Menjalankan tindakan, misalnya mengirim peringatan ke gudang, saat data memenuhi syarat</td></tr></table></div>
<p>Dua contoh ini hanya untuk dibaca, karena jalannya di Fabric. Yang pertama KQL, yang ditulis di <b>KQL queryset</b> (editor query KQL di Fabric):</p>`,
        { lang: "file", filename: "pembelian-per-5-menit.kql", code: `WebEvents
| where event_type == "purchase"
| summarize jumlah = count() by bin(event_ts, 5m)`, note: "Anggap event TokoKita dimuat ke tabel WebEvents. Bacanya: ambil tabel, saring pembelian, lalu hitung per 5 menit." },
        `<p>Yang kedua operator SQL di Eventstream (saat dokumentasinya dibaca masih preview, artinya bisa berubah). Secara bawaan ia memakai waktu tiba, jadi untuk event time tulis <code>TIMESTAMP BY</code>:</p>`,
        { lang: "file", filename: "eventstream-sql.sql", code: `SELECT
    System.Timestamp AS WindowEnd,
    event_type,
    COUNT(*) AS jumlah
INTO
    output
FROM
    input TIMESTAMP BY event_ts
GROUP BY
    event_type,
    TumblingWindow(minute, 5)`, note: "HoppingWindow(minute, 10, 5) akan membuat window 10 menit yang maju setiap 5 menit. System.Timestamp di sini diberi nama WindowEnd, waktu akhir window." },
        `<p>Di panduan belajar DP-700, bagian <i>Ingest and transform streaming data</i> meminta kamu memilih mesin streaming, mengolah data dengan eventstream, Spark structured streaming (fitur Spark untuk mengolah data begitu datang), dan KQL, serta membuat <i>windowing functions</i>. Merancang pola load streaming dan memperbaiki error eventstream atau eventhouse juga diuji.</p>`,
      ],
      cek: {
        q: "Sebuah pesanan dibuat pukul 10:00 lalu dihapus pukul 10:20. Pipeline berwatermark jalan tiap malam, CDC jalan terus. Apa bedanya di lakehouse?",
        opsi: [
          { t: "Watermark melewatkan pesanan itu, CDC mencatatnya", benar: true, kenapa: "Saat jadwal malam tiba barisnya sudah tidak ada, sedangkan CDC menangkap kedua kejadian saat terjadi." },
          { t: "Keduanya sama, karena hasil akhirnya pesanan itu tidak ada", kenapa: "Isi tabel saat ini memang sama, tetapi riwayatnya hilang. Gudang yang sudah menyiapkan barang tidak pernah diberi tahu." },
          { t: "Watermark mencatatnya sebagai dihapus di putaran berikutnya", kenapa: "Query berwatermark hanya mengambil baris yang masih ada dan cukup baru. Baris yang hilang tidak bisa dibacanya." },
        ],
      },
      latihan: ["adv-01-16"],
    },
  ],
  perintah: [
{ kelompok: "Menjalankan Kafka di Docker", bentuk: "docker run -d --name broker -p 9092:9092 apache/kafka:4.4.0", arti: "Menyalakan satu broker untuk latihan. Tanpa volume, event hilang saat container dihapus.", lain: true },
    { bentuk: "docker rm -f broker", arti: "Menghentikan dan menghapus container beserta eventnya.", lain: true },
    { kelompok: "Alat konsol Kafka (di /opt/kafka/bin)", bentuk: "kafka-topics.sh --create --topic nama --partitions 3 --bootstrap-server localhost:9092", arti: "Membuat topic. Menambah partition belakangan memindahkan sebagian kunci ke partition lain.", lain: true },
    { bentuk: "kafka-topics.sh --describe --topic nama --bootstrap-server localhost:9092", arti: "Menampilkan jumlah partition, salinan, dan leader.", lain: true },
    { bentuk: "kafka-topics.sh --delete --topic nama --bootstrap-server localhost:9092", arti: "Menghapus topic beserta semua eventnya.", lain: true },
    { bentuk: "kafka-console-producer.sh --topic nama --bootstrap-server localhost:9092\n  --reader-property parse.key=true --reader-property key.separator=:", arti: "Mengirim tiap baris masukan sebagai event. Teks sebelum titik dua pertama menjadi kunci.", lain: true },
    { bentuk: "kafka-console-consumer.sh --topic nama --from-beginning --max-messages 4\n  --bootstrap-server localhost:9092 --formatter-property print.partition=true\n  --formatter-property print.offset=true --formatter-property print.key=true", arti: "Membaca event dari awal dan ikut mencetak partition, offset, dan kunci.", lain: true },
    { bentuk: "kafka-console-consumer.sh --topic nama --group namagroup --bootstrap-server localhost:9092", arti: "Membaca sebagai anggota consumer group, sehingga posisinya disimpan.", lain: true },
    { bentuk: "kafka-consumer-groups.sh --describe --group namagroup --bootstrap-server localhost:9092", arti: "Menampilkan CURRENT-OFFSET, LOG-END-OFFSET, dan LAG tiap partition.", lain: true },
    { kelompok: "Pengaturan Kafka", bentuk: "retention.ms = 604800000", arti: "Lama event disimpan per topic, bawaan 7 hari. -1 berarti tanpa batas waktu.", lain: true },
    { bentuk: "retention.bytes = -1", arti: "Batas ukuran per partition. Bawaannya tanpa batas.", lain: true },
    { bentuk: "enable.idempotence = true", arti: "Broker membuang kiriman dobel akibat producer mengulang. Tidak mengurus pengulangan di sisi consumer.", lain: true },
    { bentuk: "auto.offset.reset = latest | earliest | none", arti: "Titik mulai group yang belum punya offset tersimpan. Bawaan latest, sehingga event lama dilewati.", lain: true },
    { bentuk: "enable.auto.commit = true | false", arti: "true (bawaan) menyimpan offset berkala di latar belakang. false berarti programmu yang commit.", lain: true },
    { kelompok: "Fabric (dibaca saja)", bentuk: "Tabel\n| where kolom == \"nilai\"\n| summarize jumlah = count() by bin(waktu, 5m)", arti: "Query KQL: saring lalu hitung per window tumbling 5 menit.", lain: true },
    { bentuk: "SELECT ... INTO output FROM input TIMESTAMP BY kolom\nGROUP BY kolom, TumblingWindow(minute, 5)", arti: "Operator SQL Eventstream. Tanpa TIMESTAMP BY yang dipakai waktu tiba.", lain: true },
    { bentuk: "HoppingWindow(minute, 10, 5)", arti: "Window 10 menit yang maju setiap 5 menit.", lain: true },
  ],
  tsql: [],
  summary: [
    "Batch mengolah tumpukan data menurut jadwal; streaming mengolah setiap event segera. Pilih streaming kalau keputusan harus diambil selagi kejadian berlangsung.",
    "Kafka menyimpan event (kunci, nilai, timestamp, header) di topic yang dibagi menjadi partition di broker. Producer menulis, consumer membaca, dan keduanya tidak saling menunggu.",
    "Kunci yang sama selalu masuk partition yang sama. Offset adalah nomor urut di dalam partition, dan urutan hanya dijamin di dalam satu partition.",
    "Dalam satu consumer group, setiap partition dibaca tepat satu consumer. Lag = LOG-END-OFFSET − CURRENT-OFFSET.",
    "Event tidak dihapus setelah dibaca; retention bawaan 7 hari, dan consumer bisa membaca ulang dari offset lama.",
    "Commit sebelum mengolah = at-most-once; mengolah sebelum commit = at-least-once (bawaan). Jadikan consumer idempoten dengan event_id.",
    "Event time adalah waktu kejadian; processing time adalah waktu diolah. Window (tumbling, hopping, sliding, session) dihitung dari event time.",
    "CDC menangkap setiap tambah, ubah, dan hapus di database sumber sebagai aliran event, termasuk perubahan yang tidak terlihat oleh watermark.",
    "Di Fabric: Eventstream menerima dan mengolah event, Eventhouse menyimpannya, KQL menganalisisnya. Topik ini masuk bagian streaming di DP-700.",
  ],
  drills,
};
