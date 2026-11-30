// Bagian 7, bab 1: Streaming dan Kafka (tiket K01, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta Kafka dicek dari kafka.apache.org (quickstart, intro, dokumentasi 4.4: design, configuration, operations, streams,
// Javadoc KafkaConsumer) dan kode sumber resmi github.com/apache/kafka cabang 4.4 (format keluaran alat konsol, cara memilih partition).
// Fakta Fabric dicek dari learn.microsoft.com (Real-Time Intelligence, Eventstreams, Eventhouse, KQL, panduan belajar DP-700).
// Catatan sumber: docs/riset/2026-11-27-sumber-adv-01.md. Angka data dihitung dengan tools/query.mjs dan Python di Pyodide.

// Fungsi bantu untuk contoh dan soal Python: meniru cara Kafka memilih partition untuk event berkunci
// (BuiltInPartitioner.partitionForKey: toPositive(murmur2(kunci)) % jumlah partition, dengan murmur2 dari Utils.java Kafka 4.4).
// Sudah diuji dengan vektor uji resmi Kafka (UtilsTest.testMurmur2). Tidak ditampilkan ke pengguna karena memakai operator bit.
const KAFKA_PARTITION = `def _murmur2(data):
    m = 0x5BD1E995
    h = (0x9747B28C ^ len(data)) & 0xFFFFFFFF
    n4 = len(data) // 4
    for i in range(n4):
        k = int.from_bytes(data[i * 4:i * 4 + 4], "little")
        k = (k * m) & 0xFFFFFFFF
        k ^= k >> 24
        k = (k * m) & 0xFFFFFFFF
        h = (h * m) & 0xFFFFFFFF
        h ^= k
    sisa = data[n4 * 4:]
    if len(sisa) == 3:
        h ^= sisa[2] << 16
    if len(sisa) >= 2:
        h ^= sisa[1] << 8
    if len(sisa) >= 1:
        h ^= sisa[0]
        h = (h * m) & 0xFFFFFFFF
    h ^= h >> 13
    h = (h * m) & 0xFFFFFFFF
    h ^= h >> 15
    return h

def kafka_partition(kunci, jumlah_partition):
    return (_murmur2(str(kunci).encode("utf-8")) & 0x7FFFFFFF) % jumlah_partition
`;

const KIRIMAN_DOBEL = `import csv
import datetime as dt

_awal = dt.datetime(2025, 10, 30, 2)
_akhir = dt.datetime(2025, 10, 30, 3)
kiriman = []
with open("/data/raw/web_events.csv", encoding="utf-8", newline="") as _f:
    for _e in csv.DictReader(_f):
        if _awal <= dt.datetime.fromisoformat(_e["event_ts"]) < _akhir:
            _ev = {"event_id": int(_e["event_id"]), "customer_id": int(_e["customer_id"]), "event_type": _e["event_type"]}
            kiriman.append(_ev)
            if _ev["event_id"] in (23221, 23225, 23230):
                kiriman.append(dict(_ev))
`;

export default {
  id: "adv-01",
  part: "advanced",
  title: "Streaming dan Kafka",
  minutes: 90,
  goals: [
    "Membedakan pemrosesan batch dan streaming, dan menjelaskan kapan streaming benar-benar perlu.",
    "Menjelaskan event, producer, consumer, broker, topic, partition, offset, consumer group, lag, dan retention di Apache Kafka.",
    "Menjelaskan kenapa urutan event hanya dijamin di dalam satu partition, dan menghitung partition serta offset event TokoKita dengan Python.",
    "Membedakan at-most-once, at-least-once, dan exactly-once, lalu membuang event dobel berdasarkan <code>event_id</code>.",
    "Membedakan event time dan processing time, lalu menghitung window tumbling dan hopping dari <code>raw.web_events</code>.",
    "Menjelaskan Change Data Capture (CDC) dan bedanya dengan load bertahap memakai watermark.",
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
    { term: "lag", def: "Selisih antara offset terakhir di partition (LOG-END-OFFSET) dan offset yang sudah dicatat consumer group (CURRENT-OFFSET): banyaknya event yang belum dibaca group itu." },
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
  ],
  introduces: [],
  sections: [
    {
      title: "Batch dan streaming",
      html: `<p>Pipeline yang sudah kamu buat selama ini bekerja secara <b><i>batch</i></b> (berkelompok): menurut jadwal, misalnya setiap malam, ambil semua data baru lalu olah sekaligus. Laporan penjualan kemarin baru tersedia besok pagi.</p>
<p><b><i>Streaming</i></b> (aliran) mengolah data terus-menerus: setiap kali sesuatu terjadi, catatannya langsung dikirim dan diolah dalam hitungan detik. Satu catatan seperti itu disebut <b><i>event</i></b> (kejadian), misalnya satu baris <code>raw.web_events</code>: pelanggan 1243 membuka halaman <code>/</code> pada 1 September 2025 pukul 00:29:12.</p>
<p>Streaming lebih rumit dan lebih mahal dijaga, karena programnya menyala terus. Pilih streaming kalau keputusan harus diambil selagi kejadian masih berlangsung:</p>
<ul><li>menahan pembayaran yang mencurigakan sebelum barang dikirim;</li>
<li>memperbarui stok supaya barang yang habis tidak terus dijual;</li>
<li>memantau lonjakan error di aplikasi.</li></ul>
<p>Kalau hasilnya hanya dibaca sekali sehari, misalnya laporan penjualan bulanan, batch sudah cukup. Dokumentasi Fabric menekankan hal yang sama dari sisi lain: istilah <i>real-time</i> (waktu nyata) tidak berarti datanya harus deras. Intinya adalah bereaksi saat event terjadi, bukan menunggu jadwal.</p>`,
      examples: [],
    },
    {
      title: "Event dan Apache Kafka",
      html: `<p><b>Apache Kafka</b> adalah platform <i>event streaming</i> terbuka. Menurut dokumentasinya, Kafka menerima event, menyimpannya secara tahan lama, dan menyalurkannya ke program lain, baik saat event terjadi maupun belakangan. Kafka dijalankan sebagai <i>cluster</i> berisi satu atau lebih server; server yang menyimpan event disebut <b><i>broker</i></b>.</p>
<p>Menurut dokumentasi Kafka, sebuah event punya <b>kunci</b> (<i>key</i>), <b>nilai</b> (<i>value</i>), <b><i>timestamp</i></b> (cap waktu), dan <i>header</i> (keterangan tambahan) yang opsional. Nilai biasanya berupa teks JSON, misalnya kunci <code>1243</code> dengan nilai <code>{"event_id": 1, "event_type": "view", "page": "/"}</code>.</p>
<p>Dua peran utama:</p>
<ul><li><b><i>Producer</i></b>: program yang menulis event ke Kafka, misalnya aplikasi TokoKita setiap kali pelanggan membuka halaman.</li>
<li><b><i>Consumer</i></b>: program yang membaca event, misalnya pipeline yang menghitung kunjungan per menit.</li></ul>
<p>Producer dan consumer tidak saling kenal. Producer tidak pernah menunggu consumer; kalau consumer mati sebentar, event tetap tersimpan dan dibaca saat consumer menyala lagi.</p>`,
      examples: [],
    },
    {
      title: "Topic, partition, dan offset",
      html: `<p>Event dikelompokkan dalam <b><i>topic</i></b> bernama, misalnya <code>web-events</code>. Satu topic boleh ditulis banyak producer dan dibaca banyak consumer.</p>
<p>Supaya bisa disebar ke banyak broker, topic dibagi menjadi beberapa <b><i>partition</i></b> (potongan). Ini berbeda dengan PARTITION BY di window function SQL, walaupun namanya mirip. Aturannya:</p>
<ul><li>Event dengan <b>kunci yang sama selalu masuk ke partition yang sama</b>. Untuk event berkunci, producer Kafka menghitung <i>hash</i> dari kunci (angka yang dihitung dari isi kunci dengan fungsi murmur2; kunci yang sama selalu menghasilkan angka yang sama), lalu mengambil sisa baginya dengan jumlah partition.</li>
<li>Setiap event di partition mendapat <b><i>offset</i></b>: nomor urut 0, 1, 2, ... di dalam partition itu.</li>
<li>Consumer membaca setiap partition persis dengan urutan penulisannya. <b>Urutan hanya dijamin di dalam satu partition</b>, tidak antarpartition.</li></ul>
<p>Akibatnya: kalau urutan aktivitas setiap pelanggan penting, pakai <code>customer_id</code> sebagai kunci. Semua event pelanggan 1243 berada di satu partition dan terbaca berurutan.</p>
<p>Di contoh, fungsi <code>kafka_partition(kunci, jumlah_partition)</code> sudah disediakan. Fungsi ini meniru rumus Kafka 4.4, sehingga hasilnya sama dengan Kafka sungguhan di bagian laptop nanti. Kodenya tidak ditampilkan karena memakai operator bit yang tidak dibahas di kursus ini.</p>
<p>Kesalahan umum: menambah jumlah partition pada topic yang sudah dipakai. Dokumentasi Kafka mengingatkan bahwa rumus tadi ikut berubah, sehingga kunci lama bisa pindah ke partition lain, dan event lama tidak dipindahkan.</p>`,
      examples: [{ lang: "py", setup: KAFKA_PARTITION, code: `import csv

offset_berikut = {}
with open("/data/raw/web_events.csv", encoding="utf-8", newline="") as f:
    for e in csv.DictReader(f):
        if int(e["event_id"]) > 12:
            break
        p = kafka_partition(e["customer_id"], 3)
        o = offset_berikut.get(p, 0)
        offset_berikut[p] = o + 1
        print(e["event_id"], e["customer_id"], e["event_type"], "partition", p, "offset", o)

print(offset_berikut)`, note: "Dua belas event pertama milik tiga pelanggan. Pelanggan 1243 masuk partition 2 (offset 0–4); pelanggan 327 dan 800 sama-sama masuk partition 1, sehingga offset 0–5 milik 327 dan offset 6 milik 800. Partition 0 belum terisi. Satu partition boleh berisi banyak kunci; yang dijamin hanya bahwa satu kunci tidak tersebar." }],
    },
    {
      title: "Consumer group dan lag",
      html: `<p>Satu consumer bisa kewalahan kalau event datang deras. Beberapa consumer dengan nama group yang sama membentuk <b><i>consumer group</i></b>:</p>
<ul><li>Partition topic dibagi di antara anggota group. Setiap partition dibaca oleh <b>tepat satu</b> consumer di group itu pada satu waktu.</li>
<li>Karena itu, banyaknya consumer yang bekerja bersamaan dalam satu group paling banyak sama dengan jumlah partition. Dokumentasi Kafka menyebut jumlah partition membatasi paralelisme consumer, yaitu banyaknya consumer yang bisa bekerja bersamaan.</li>
<li>Kalau anggota bertambah atau mati, Kafka membagi ulang partition (<i>rebalance</i>).</li>
<li>Group yang berbeda masing-masing menerima <b>semua</b> event. Pipeline laporan dan pipeline deteksi penipuan bisa membaca topic yang sama tanpa saling mengganggu.</li></ul>
<p>Setiap group mencatat posisinya per partition sebagai offset event berikutnya yang akan dibaca; langkah ini disebut <i>commit</i>. Alat <code>kafka-consumer-groups.sh --describe</code> menampilkan <code>CURRENT-OFFSET</code> (posisi yang di-commit group), <code>LOG-END-OFFSET</code> (offset terakhir di partition), dan <code>LAG</code>, selisih keduanya: banyaknya event yang belum dibaca. Lag yang terus naik berarti consumer tertinggal.</p>`,
      examples: [],
    },
    {
      title: "Retention: event tetap ada setelah dibaca",
      html: `<p>Kafka <b>tidak menghapus event setelah dibaca</b>. Lama penyimpanan diatur per topic dengan <b><i>retention</i></b>. Pengaturan <code>retention.ms</code> bawaannya 604.800.000 milidetik (7 hari); nilai -1 berarti tanpa batas waktu. Ada juga <code>retention.bytes</code> untuk batas ukuran per partition, yang bawaannya tanpa batas.</p>
<p>Karena event masih ada, consumer bisa mundur ke offset lama dan membaca ulang. Dokumentasi Kafka memberi contoh: setelah bug di consumer diperbaiki, data yang salah diolah dibaca ulang dari offset sebelum bug. Ini mirip backfill di pipeline batch, tetapi dibatasi retention: dengan pengaturan bawaan, event yang sudah lewat 7 hari tidak bisa dibaca ulang dari Kafka.</p>`,
      examples: [],
    },
    {
      title: "Jaminan pengiriman: at-most-once, at-least-once, exactly-once",
      html: `<p>Dokumentasi Kafka membedakan tiga jaminan:</p>
<ul><li><b><i>At-most-once</i></b> (paling banyak sekali): event bisa hilang, tetapi tidak pernah dikirim ulang.</li>
<li><b><i>At-least-once</i></b> (paling sedikit sekali): event tidak pernah hilang, tetapi bisa diterima lebih dari sekali.</li>
<li><b><i>Exactly-once</i></b> (tepat sekali): setiap event diproses tepat satu kali.</li></ul>
<p>Di sisi consumer, bedanya ditentukan urutan dua langkah:</p>
<ul><li><b>Commit offset dulu, baru olah.</b> Kalau consumer mati sesudah commit tetapi sebelum selesai mengolah, event itu terlewat. Hasilnya at-most-once.</li>
<li><b>Olah dulu, baru commit.</b> Kalau consumer mati sesudah mengolah tetapi sebelum commit, consumer pengganti mulai dari offset lama dan mengolah event yang sama sekali lagi. Hasilnya at-least-once.</li></ul>
<p>Bawaan Kafka adalah at-least-once. Exactly-once di dalam Kafka dibangun dari dua fitur: <i>idempotent producer</i> (broker membuang kiriman dobel akibat producer mengulang pengiriman; menurut dokumentasi konfigurasi, <code>enable.idempotence</code> bawaannya <code>true</code>) dan transaksi Kafka. Untuk tujuan di luar Kafka, misalnya tabel PostgreSQL, dokumentasi Kafka menyebut sistem tujuan harus ikut bekerja sama, misalnya dengan menyimpan offset bersama hasil olahan.</p>
<p>Di praktik, cara yang paling sering dipakai: terima at-least-once, lalu buat consumer yang idempoten. Setiap event punya nomor unik (<code>event_id</code>), dan tujuan memakai upsert atau membuang nomor yang sudah pernah dimuat. Fabric Eventstreams juga mencantumkan jaminan pengirimannya sebagai at-least-once.</p>`,
      examples: [],
    },
    {
      title: "Event time dan processing time",
      html: `<p>Setiap event punya beberapa waktu. Dokumentasi Kafka Streams (pustaka pengolah stream milik Kafka) membedakan:</p>
<ul><li><b><i>Event time</i></b>: saat event terjadi di sumbernya. Di TokoKita, kolom <code>event_ts</code>.</li>
<li><b><i>Ingestion time</i></b>: saat broker menyimpan event ke partition.</li>
<li><b><i>Processing time</i></b>: saat program pengolah membaca dan mengolah event. Bisa terlambat milidetik sampai berhari-hari dari event time.</li></ul>
<p>Event bisa datang <b>terlambat</b> atau <b>tidak berurutan</b>, misalnya ponsel pelanggan kehilangan sinyal lalu mengirim event beberapa menit kemudian. Laporan "kunjungan per 5 menit" harus memakai event time, kalau tidak event terlambat terhitung di jam yang salah. Kafka Streams memakai <i>grace period</i>: batas lama menunggu event terlambat untuk sebuah window; event yang datang lebih lambat dari itu dibuang dari window tersebut.</p>
<p>Di <code>raw.web_events</code>, urutan <code>event_id</code> sama persis dengan urutan <code>event_ts</code>: dari 23.559 baris, tidak satu pun yang waktunya mundur dibanding baris sebelumnya. Data mentah ini rapi. Contoh di bawah memakai waktu tiba buatan untuk lima event asli supaya keterlambatannya terlihat.</p>`,
      examples: [{ lang: "py", code: `import datetime as dt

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
print("menurut waktu tiba:", per_waktu_tiba)`, note: "Event 23226 terjadi pukul 02:30:02 tetapi baru tiba 02:36:40, sesudah event 23230. Menurut event time, window 02:30 berisi 4 event dan window 02:35 berisi 1. Menurut waktu tiba, window 02:30 hanya 3 dan window 02:35 menjadi 2. Fungsi <code>awal_window</code> membulatkan menit ke bawah ke kelipatan 5." }],
    },
    {
      title: "Window: tumbling, hopping, sliding, session",
      html: `<p>Aliran event tidak punya akhir, jadi agregasi seperti "jumlah event" harus dibatasi waktu. Potongan waktu itu disebut <b><i>window</i></b> (jendela waktu). Dokumentasi Kafka Streams mendefinisikan empat jenis:</p>
<ul><li><b>Tumbling</b>: ukuran tetap, tidak tumpang-tindih, tanpa celah. Setiap event masuk tepat satu window. Contoh: 02:00–02:05, 02:05–02:10, dan seterusnya.</li>
<li><b>Hopping</b>: ukuran tetap, maju sejauh <i>advance interval</i> (lompatan). Kalau lompatan lebih kecil dari ukuran, window tumpang-tindih dan satu event masuk lebih dari satu window. Contoh: ukuran 10 menit, lompatan 5 menit. Tumbling adalah hopping dengan lompatan sama dengan ukuran.</li>
<li><b>Sliding</b>: dua event masuk window yang sama kalau selisih timestamp-nya tidak lebih dari ukuran window. Batasnya mengikuti timestamp event, bukan jam bulat.</li>
<li><b>Session</b>: event dikelompokkan menjadi sesi yang dipisah jeda tanpa aktivitas, seperti sesi kunjungan yang pernah kamu hitung dengan SQL. Panjang setiap sesi berbeda.</li></ul>
<p>Window tumbling dan hopping di Kafka Streams diselaraskan ke awal hitungan waktu komputer (1 Januari 1970), dengan batas awal ikut dan batas akhir tidak ikut. Untuk ukuran 5 menit, awal window selalu jatuh di menit kelipatan 5. Window tanpa event tidak muncul di hasil pengelompokan; dokumentasi KQL menyarankan menambahkan baris bernilai nol sendiri kalau window kosong perlu ditampilkan.</p>`,
      examples: [{ lang: "py", code: `import csv
import datetime as dt

awal = dt.datetime(2025, 10, 30, 0, 0)
akhir = dt.datetime(2025, 10, 30, 1, 0)
jumlah = {}
with open("/data/raw/web_events.csv", encoding="utf-8", newline="") as f:
    for e in csv.DictReader(f):
        t = dt.datetime.fromisoformat(e["event_ts"])
        if awal <= t < akhir:
            w = t.replace(minute=t.minute - t.minute % 5, second=0)
            jumlah[w] = jumlah.get(w, 0) + 1

for w in sorted(jumlah):
    print(w.strftime("%H:%M"), jumlah[w])`, note: "Window tumbling 5 menit pada 30 Oktober 2025 pukul 00:00–01:00: 00:00 berisi 4 event, 00:05 4, 00:10 4, 00:15 1, 00:20 1. Window 00:25 sampai 00:55 tidak muncul karena tidak ada event. Hasilnya sama dengan pengelompokan per 5 menit di SQL." }],
    },
    {
      title: "Change Data Capture (CDC)",
      html: `<p>Load bertahap dengan watermark mengambil baris yang <code>updated_at</code>-nya lebih baru dari watermark. Cara itu punya dua kelemahan: baris yang <b>dihapus</b> tidak terlihat sama sekali, dan kalau satu pesanan berubah status tiga kali di antara dua jadwal, hanya status terakhir yang terambil.</p>
<p><b><i>Change Data Capture</i></b> (CDC, penangkapan perubahan data) menangkap setiap perubahan baris di database sumber, baik tambah, ubah, maupun hapus, lalu mengirimnya sebagai aliran event. Sumber CDC di Fabric Eventstreams bekerja dengan pola yang sama: ambil potret (<i>snapshot</i>) isi tabel saat ini, lalu pantau dan catat setiap perubahan tingkat baris sesudahnya. Fabric menyediakan sumber CDC untuk antara lain Azure SQL Database, PostgreSQL, MySQL, dan SQL Server di mesin virtual.</p>
<p>Di dunia Kafka, alat yang menghubungkan Kafka dengan sistem lain adalah <b>Kafka Connect</b>. Menurut dokumentasinya, Kafka Connect bisa memasukkan seluruh isi database ke topic Kafka, dan mengirim isi topic ke sistem penyimpanan lain.</p>
<p>Dokumentasi Kafka Streams juga menjelaskan hubungan stream dan tabel: stream bisa dibaca sebagai catatan perubahan sebuah tabel, dan tabel adalah potret nilai terbaru setiap kunci di stream itu. Menurut dokumentasi itu, Kafka memakai hubungan ini untuk CDC. Artinya, memutar ulang semua perubahan <code>app.orders</code> dari awal menghasilkan isi tabelnya saat ini.</p>`,
      examples: [],
    },
    {
      title: "Kafka di laptop dengan Docker",
      html: `<p>Quickstart resmi Kafka (versi terbaru 4.4.0) menjalankan Kafka dengan image Docker resmi <code>apache/kafka</code>. Image ini berisi satu <i>node</i> (satu server Kafka) yang sekaligus menjadi broker dan pengendali cluster, dan mendengarkan klien di port 9092. Alat baris perintah Kafka ada di folder <code>/opt/kafka/bin</code> di dalam container, jadi dijalankan lewat <code>docker exec</code>.</p>
<ul><li><code>kafka-topics.sh</code> membuat dan menjelaskan topic. <code>--bootstrap-server localhost:9092</code> menunjuk broker; di dalam container, <code>localhost</code> adalah container itu sendiri.</li>
<li><code>kafka-console-producer.sh</code> membaca baris teks dari masukan dan mengirimnya sebagai event. Pengaturan <code>parse.key=true</code> dan <code>key.separator=:</code> membuat teks sebelum titik dua pertama menjadi kunci.</li>
<li><code>kafka-console-consumer.sh</code> mencetak event. <code>--from-beginning</code> membaca dari awal, <code>--max-messages</code> berhenti setelah sekian event, dan <code>print.partition</code>, <code>print.offset</code>, <code>print.key</code> ikut mencetak partition, offset, dan kunci.</li>
<li><code>kafka-consumer-groups.sh --describe</code> menampilkan offset dan lag sebuah group.</li></ul>
<p>Di contoh, empat teks dikirim lewat pipa PowerShell ke <code>docker exec -i</code>; opsi <code>-i</code> meneruskan masukan dari pipa ke program di container. Datanya empat event pertama tiga pelanggan di <code>raw.web_events</code> (event 1, 6, 7, dan 12). Container tidak memakai volume, jadi semua event hilang saat container dihapus.</p>`,
      examples: [
        { lang: "shell", code: `docker run -d --name broker -p 9092:9092 apache/kafka:4.4.0
docker ps
docker exec broker /opt/kafka/bin/kafka-topics.sh --create --topic web-events --partitions 3 --bootstrap-server localhost:9092
docker exec broker /opt/kafka/bin/kafka-topics.sh --describe --topic web-events --bootstrap-server localhost:9092`, note: "Kalau perintah kafka-topics.sh gagal tersambung, tunggu beberapa detik sampai broker selesai menyala (cek dengan docker logs broker), lalu ulangi. --describe mencetak satu baris ringkasan (PartitionCount: 3) dan satu baris per partition." },
        { lang: "shell", code: `'1243:{"event_id":1,"event_type":"view"}',
'327:{"event_id":6,"event_type":"view"}',
'327:{"event_id":7,"event_type":"search"}',
'800:{"event_id":12,"event_type":"view"}' | docker exec -i broker /opt/kafka/bin/kafka-console-producer.sh --bootstrap-server localhost:9092 --topic web-events --reader-property parse.key=true --reader-property key.separator=:

docker exec broker /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic web-events \`
  --from-beginning --max-messages 4 --formatter-property print.partition=true \`
  --formatter-property print.offset=true --formatter-property print.key=true`, note: "Koma di akhir baris membuat PowerShell melanjutkan daftar teks ke baris berikutnya. Hasil consumer: kunci 1243 di partition 2, kunci 327 dan 800 di partition 1, persis seperti hitungan Python di atas. Urutan antarpartition bisa berbeda setiap kali, tetapi di dalam partition 1 urutannya selalu event 6, 7, lalu 12." },
        { lang: "shell", code: `docker rm -f broker`, note: "Menghentikan dan menghapus container beserta isinya setelah latihan selesai." },
      ],
    },
    {
      title: "Fabric Real-Time Intelligence dan DP-700",
      html: `<p>Di Microsoft Fabric, streaming ditangani <b>Real-Time Intelligence</b>. Bagiannya:</p>
<ul><li><b>Real-Time hub</b>: katalog semua aliran data di organisasi.</li>
<li><b><i>Eventstream</i></b>: menerima event dari berbagai sumber (termasuk Apache Kafka, Azure Event Hubs, dan sumber CDC), mengolahnya tanpa kode (filter, group by dengan window waktu, join, dan lain-lain) atau dengan operator SQL, lalu mengirimnya ke tujuan seperti eventhouse, lakehouse (disimpan dalam format Delta Lake), atau Activator. Eventstream juga menyediakan <i>endpoint</i> (alamat sambungan) Kafka, sehingga aplikasi yang sudah memakai protokol Kafka cukup mengganti alamat sambungannya. Batasnya antara lain ukuran pesan 1 MB dan retention paling lama 90 hari.</li>
<li><b><i>Eventhouse</i></b>: database untuk data streaming berbasis waktu. Satu eventhouse menampung satu atau lebih KQL database, dan datanya diatur menurut waktu tiba.</li>
<li><b><i>KQL</i></b> (Kusto Query Language): bahasa query eventhouse. Query dimulai dari nama tabel, lalu setiap langkah disambung tanda <code>|</code>. <code>bin(kolom, 5m)</code> membulatkan waktu ke bawah ke kelipatan 5 menit, jadi <code>summarize ... by bin(...)</code> adalah window tumbling.</li>
<li><b>Activator</b>: menjalankan tindakan, misalnya mengirim peringatan, saat data memenuhi syarat tertentu.</li></ul>
<p>Operator SQL Eventstream memakai waktu tiba secara bawaan; untuk memakai event time, tulis <code>TIMESTAMP BY</code> diikuti kolom waktunya.</p>
<p>Di panduan belajar DP-700, bagian <i>Ingest and transform streaming data</i> berisi: memilih mesin streaming yang tepat, mengolah data dengan eventstream, Spark structured streaming (fitur streaming di Spark), dan KQL, serta membuat <i>windowing functions</i> (perhitungan per window waktu). Ada juga butir merancang pola load untuk data streaming, serta mengenali dan memperbaiki error eventstream dan eventhouse. Kedua contoh di bawah hanya untuk dibaca; keduanya berjalan di Fabric, bukan di Dojo.</p>`,
      examples: [
        { lang: "file", filename: "kunjungan-per-5-menit.kql", code: `WebEvents
| where event_type == "purchase"
| summarize jumlah = count() by bin(event_ts, 5m)`, note: "Dijalankan di KQL queryset (editor query KQL di Fabric), dengan anggapan event TokoKita dimuat ke tabel WebEvents di eventhouse. Langkah demi langkah: ambil tabel, saring pembelian, lalu hitung per window tumbling 5 menit." },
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
    TumblingWindow(minute, 5)`, note: "Operator SQL Eventstream (di dokumentasi Fabric masih berstatus pratinjau atau preview, artinya fiturnya bisa berubah). TIMESTAMP BY event_ts memakai event time; TumblingWindow(minute, 5) membuat window tumbling 5 menit, dan HoppingWindow(minute, 10, 5) akan membuat window 10 menit yang maju setiap 5 menit. Contoh di dokumentasi Fabric memberi System.Timestamp nama WindowEnd, yaitu waktu akhir window." },
      ],
    },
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
  drills: [
    {
      id: "adv-01-01", kind: "choice",
      prompt: "Kebutuhan mana yang paling membutuhkan streaming, bukan batch?",
      options: [
        "Laporan omzet bulanan untuk direksi",
        "Menahan pembayaran yang mencurigakan sebelum pesanan dikirim",
        "Memuat ulang data pelanggan setiap malam",
        "Rekap stok gudang setiap Senin pagi",
      ],
      answer: 1,
      why: "Pembayaran yang mencurigakan harus dihentikan selagi pesanan belum dikirim, jadi menunggu jadwal malam sudah terlambat. Tiga kebutuhan lain dibaca menurut jadwal, sehingga batch lebih sederhana dan lebih murah.",
      hint: "Tanyakan: apa yang rusak kalau hasilnya baru ada besok pagi?",
    },
    {
      id: "adv-01-02", kind: "choice",
      prompt: "Topic <code>web-events</code> punya 3 partition dan memakai <code>customer_id</code> sebagai kunci. Pernyataan mana yang benar?",
      options: [
        "Consumer selalu membaca semua event topic itu persis sesuai urutan waktu kejadiannya.",
        "Semua event satu pelanggan terbaca sesuai urutan penulisannya, tetapi urutan event antara dua partition tidak dijamin.",
        "Event satu pelanggan disebar rata ke ketiga partition supaya cepat.",
        "Offset adalah nomor unik event di seluruh topic.",
      ],
      answer: 1,
      why: "Kunci yang sama selalu masuk partition yang sama, dan Kafka hanya menjamin urutan di dalam satu partition. Offset adalah nomor urut per partition, jadi offset 0 ada di setiap partition.",
      hint: "Ingat di mana urutan dijamin dan bagaimana kunci menentukan partition.",
    },
    {
      id: "adv-01-03", kind: "choice",
      prompt: "Topic punya 3 partition. Kamu menjalankan 5 consumer dengan <code>--group laporan</code> yang sama. Apa yang terjadi?",
      options: [
        "Kelima consumer masing-masing membaca semua event.",
        "Paling banyak 3 consumer yang mendapat partition, karena setiap partition dibaca tepat satu consumer di group itu.",
        "Kafka otomatis menambah partition menjadi 5.",
        "Setiap partition dibaca bergantian oleh kelima consumer.",
      ],
      answer: 1,
      why: "Di dalam satu consumer group, setiap partition dibaca oleh tepat satu consumer pada satu waktu. Dengan 3 partition, paling banyak 3 consumer yang bekerja; jumlah partition membatasi paralelisme. Membaca semua event hanya terjadi kalau consumer-nya berada di group yang berbeda.",
      hint: "Bedakan consumer di group yang sama dan consumer di group yang berbeda.",
    },
    {
      id: "adv-01-04", kind: "choice",
      prompt: "Consumer pipeline menyimpan (commit) offset <b>sebelum</b> memuat event ke tabel. Prosesnya mati tepat sesudah commit. Jaminan apa yang dihasilkan?",
      options: [
        "At-least-once: event yang sama akan dimuat dua kali.",
        "At-most-once: event yang sedang diolah terlewat dan tidak pernah dimuat.",
        "Exactly-once, karena offset sudah aman.",
        "Tidak ada pengaruh, karena Kafka menghapus event yang sudah di-commit.",
      ],
      answer: 1,
      why: "Consumer pengganti mulai dari offset yang sudah di-commit, yaitu sesudah event yang belum selesai dimuat. Event itu terlewat: at-most-once. Kalau urutannya dibalik (muat dulu, baru commit), event bisa dimuat dua kali: at-least-once.",
      hint: "Consumer pengganti selalu mulai dari offset terakhir yang di-commit.",
    },
    {
      id: "adv-01-05", kind: "py", setup: KAFKA_PARTITION,
      prompt: "Bayangkan seluruh <code>/data/raw/web_events.csv</code> dikirim ke topic dengan 3 partition, dengan kunci <code>customer_id</code>. Fungsi <code>kafka_partition(kunci, jumlah_partition)</code> sudah disediakan. Hitung jumlah event per partition, lalu cetak satu baris per partition dengan format <code>partition jumlah</code>, urut menurut nomor partition (0, 1, 2).",
      start: `import csv

jumlah = {}
with open("/data/raw/web_events.csv", encoding="utf-8", newline="") as f:
    for e in csv.DictReader(f):
        pass
`,
      solution: `import csv

jumlah = {}
with open("/data/raw/web_events.csv", encoding="utf-8", newline="") as f:
    for e in csv.DictReader(f):
        p = kafka_partition(e["customer_id"], 3)
        jumlah[p] = jumlah.get(p, 0) + 1
for p in sorted(jumlah):
    print(p, jumlah[p])`,
      why: "Hasilnya 0 7707, 1 7572, 2 8280 (total 23.559). Pembagiannya tidak rata karena yang dibagi adalah pelanggan, bukan event: partition 0 dan 1 masing-masing berisi 147 pelanggan, partition 2 berisi 156, dan banyaknya event setiap pelanggan berbeda.",
      hint: "Ganti <code>pass</code> dengan memanggil <code>kafka_partition(e[\"customer_id\"], 3)</code>, lalu tambah hitungan dengan <code>.get(p, 0) + 1</code>.",
    },
    {
      id: "adv-01-06", kind: "py", setup: KAFKA_PARTITION,
      prompt: "Event tanggal 30 Oktober 2025 di <code>/data/raw/web_events.csv</code> dikirim sesuai urutan <code>event_id</code> ke topic baru dengan 3 partition, kunci <code>customer_id</code>. Fungsi <code>kafka_partition</code> sudah disediakan. Cetak dua baris: pertama partition dan offset event <code>23230</code> dipisah spasi (misalnya <code>1 7</code>), lalu LOG-END-OFFSET partition 0, 1, dan 2 (banyaknya event di setiap partition) dipisah spasi.",
      start: `import csv

offset_berikut = {0: 0, 1: 0, 2: 0}
with open("/data/raw/web_events.csv", encoding="utf-8", newline="") as f:
    for e in csv.DictReader(f):
        if not e["event_ts"].startswith("2025-10-30"):
            continue
        p = kafka_partition(e["customer_id"], 3)
        offset_berikut[p] = offset_berikut[p] + 1
        if e["event_id"] == "23230":
            print(p, offset_berikut[p])
print(offset_berikut[0], offset_berikut[1], offset_berikut[2])`,
      solution: `import csv

offset_berikut = {0: 0, 1: 0, 2: 0}
with open("/data/raw/web_events.csv", encoding="utf-8", newline="") as f:
    for e in csv.DictReader(f):
        if not e["event_ts"].startswith("2025-10-30"):
            continue
        p = kafka_partition(e["customer_id"], 3)
        if e["event_id"] == "23230":
            print(p, offset_berikut[p])
        offset_berikut[p] = offset_berikut[p] + 1
print(offset_berikut[0], offset_berikut[1], offset_berikut[2])`,
      why: "Offset dimulai dari 0, jadi event mendapat nilai <code>offset_berikut</code> <b>sebelum</b> ditambah. Kode awal menambah dulu, sehingga offset-nya kelebihan satu. Event 23230 (pelanggan 491) ada di partition 0 dengan offset 19, dan LOG-END-OFFSET-nya 82, 99, dan 184 dari 365 event hari itu. Partition 2 menampung sekitar separuh event (184 dari 365), karena pembagian mengikuti pelanggan dan hari itu hanya 42 pelanggan yang aktif.",
      hint: "Event pertama di sebuah partition harus mendapat offset 0. Periksa urutan baris penambah dan baris <code>print</code>.",
    },
    {
      id: "adv-01-07", kind: "py",
      prompt: "Hitung event per window tumbling 5 menit di <code>/data/raw/web_events.csv</code> untuk 30 Oktober 2025 pukul 02:00 sampai sebelum 03:00, memakai event time (<code>event_ts</code>). Cetak satu baris per window yang berisi event, dengan format <code>HH:MM jumlah</code> (awal window), urut waktu.",
      start: `import csv
import datetime as dt

awal = dt.datetime(2025, 10, 30, 2, 0)
akhir = dt.datetime(2025, 10, 30, 3, 0)
jumlah = {}
with open("/data/raw/web_events.csv", encoding="utf-8", newline="") as f:
    for e in csv.DictReader(f):
        t = dt.datetime.fromisoformat(e["event_ts"])
`,
      solution: `import csv
import datetime as dt

awal = dt.datetime(2025, 10, 30, 2, 0)
akhir = dt.datetime(2025, 10, 30, 3, 0)
jumlah = {}
with open("/data/raw/web_events.csv", encoding="utf-8", newline="") as f:
    for e in csv.DictReader(f):
        t = dt.datetime.fromisoformat(e["event_ts"])
        if awal <= t < akhir:
            w = t.replace(minute=t.minute - t.minute % 5, second=0)
            jumlah[w] = jumlah.get(w, 0) + 1
for w in sorted(jumlah):
    print(w.strftime("%H:%M"), jumlah[w])`,
      why: "Hasilnya 9 window: 02:00 1, 02:05 1, 02:10 1, 02:15 2, 02:20 2, 02:25 3, 02:30 4, 02:35 2, 02:40 2, total 18 event. Window 02:45–02:55 tidak muncul karena kosong. Setiap event masuk tepat satu window, ciri window tumbling.",
      hint: "Awal window = waktu event dengan menit dibulatkan ke bawah ke kelipatan 5 dan detik 0: <code>t.replace(minute=t.minute - t.minute % 5, second=0)</code>.",
    },
    {
      id: "adv-01-08", kind: "py",
      prompt: "Masih untuk event 30 Oktober 2025 pukul 02:00 sampai sebelum 03:00: hitung window <b>hopping</b> berukuran 10 menit yang maju setiap 5 menit (awal window di menit kelipatan 5). Setiap event masuk dua window: yang mulai di awal window 5 menitnya, dan yang mulai 5 menit sebelumnya. Cetak <code>HH:MM jumlah</code> untuk setiap window yang berisi event, urut waktu awal window.",
      start: `import csv
import datetime as dt

awal = dt.datetime(2025, 10, 30, 2, 0)
akhir = dt.datetime(2025, 10, 30, 3, 0)
jumlah = {}
with open("/data/raw/web_events.csv", encoding="utf-8", newline="") as f:
    for e in csv.DictReader(f):
        t = dt.datetime.fromisoformat(e["event_ts"])
        if awal <= t < akhir:
            a = t.replace(minute=t.minute - t.minute % 5, second=0)
            jumlah[a] = jumlah.get(a, 0) + 1
for w in sorted(jumlah):
    print(w.strftime("%H:%M"), jumlah[w])`,
      solution: `import csv
import datetime as dt

awal = dt.datetime(2025, 10, 30, 2, 0)
akhir = dt.datetime(2025, 10, 30, 3, 0)
jumlah = {}
with open("/data/raw/web_events.csv", encoding="utf-8", newline="") as f:
    for e in csv.DictReader(f):
        t = dt.datetime.fromisoformat(e["event_ts"])
        if awal <= t < akhir:
            a = t.replace(minute=t.minute - t.minute % 5, second=0)
            for mulai in [a - dt.timedelta(minutes=5), a]:
                jumlah[mulai] = jumlah.get(mulai, 0) + 1
for w in sorted(jumlah):
    print(w.strftime("%H:%M"), jumlah[w])`,
      why: "Kode awal masih menghitung window tumbling. Dengan hopping, event 02:04:21 masuk window 01:55–02:05 dan 02:00–02:10. Hasilnya 01:55 1, 02:00 2, 02:05 2, 02:10 3, 02:15 4, 02:20 5, 02:25 7, 02:30 6, 02:35 4, 02:40 2. Jumlah semua window 36, dua kali 18 event, karena window tumpang-tindih.",
      hint: "Untuk setiap event, tambahkan hitungan ke dua awal window: <code>a</code> dan <code>a - dt.timedelta(minutes=5)</code>.",
    },
    {
      id: "adv-01-09", kind: "number",
      prompt: "Dengan window tumbling 5 menit atas <code>event_ts</code> di seluruh <code>/data/raw/web_events.csv</code>, berapa event di window yang paling ramai?",
      answerPy: `import csv
import datetime as dt

jumlah = {}
with open("/data/raw/web_events.csv", encoding="utf-8", newline="") as f:
    for e in csv.DictReader(f):
        t = dt.datetime.fromisoformat(e["event_ts"])
        w = t.replace(minute=t.minute - t.minute % 5, second=0)
        jumlah[w] = jumlah.get(w, 0) + 1
print(max(jumlah.values()))`,
      why: "Jawabannya 13, di window 13 Oktober 2025 pukul 03:50–03:55. Dari September sampai Oktober ada 10.063 window yang berisi event; window kosong tidak dihitung.",
      hint: "Hitung jumlah per awal window seperti soal sebelumnya tanpa saringan jam, lalu ambil <code>max</code> dari nilai dict.",
    },
    {
      id: "adv-01-10", kind: "py", level: "wawancara", setup: KIRIMAN_DOBEL,
      prompt: "Pertanyaan wawancara: \"Kafka menjamin at-least-once. Bagaimana memastikan laporanmu tidak menghitung event dobel?\" Variabel <code>kiriman</code> (sudah disiapkan) berisi list dict event 30 Oktober 2025 pukul 02:00–03:00 dengan kunci <code>event_id</code>, <code>customer_id</code>, <code>event_type</code>, sesuai urutan diterima consumer. Tiga event terkirim dua kali karena consumer mengulang. Buang event yang <code>event_id</code>-nya sudah pernah diterima (simpan kemunculan pertama), lalu cetak <code>diterima N</code>, <code>unik N</code>, dan jumlah per <code>event_type</code> dengan format <code>event_type jumlah</code> urut abjad.",
      start: `unik = []
for e in kiriman:
    unik.append(e)

print("diterima", len(kiriman))
print("unik", len(unik))
jumlah = {}
for e in unik:
    jumlah[e["event_type"]] = jumlah.get(e["event_type"], 0) + 1
for jenis in sorted(jumlah):
    print(jenis, jumlah[jenis])`,
      solution: `sudah = set()
unik = []
for e in kiriman:
    if e["event_id"] in sudah:
        continue
    sudah.add(e["event_id"])
    unik.append(e)

print("diterima", len(kiriman))
print("unik", len(unik))
jumlah = {}
for e in unik:
    jumlah[e["event_type"]] = jumlah.get(e["event_type"], 0) + 1
for jenis in sorted(jumlah):
    print(jenis, jumlah[jenis])`,
      why: "Consumer menerima 21 event, tetapi hanya 18 yang unik. Tanpa pembuangan dobel, add_to_cart terhitung 4 (seharusnya 2) dan search 6 (seharusnya 5); view tetap 11. Set <code>sudah</code> mencatat event_id yang pernah diterima. Di tabel tujuan, padanannya adalah upsert atau constraint unik pada event_id, sehingga memuat ulang event yang sama tidak mengubah hasil: consumer menjadi idempoten.",
      hint: "Simpan event_id yang sudah diterima di sebuah set, dan lewati event kalau event_id-nya sudah ada di set itu.",
    },
    {
      id: "adv-01-11", kind: "paste",
      prompt: "Jalankan Kafka satu node dengan image resmi, lalu tempel keluaran <code>docker ps</code>.",
      command: `docker run -d --name broker -p 9092:9092 apache/kafka:4.4.0
docker ps`,
      expect: String.raw`apache/kafka:\d+\.\d+\.\d+.*\bUp\b.*\bbroker\s*$`,
      sampleOutput: `Unable to find image 'apache/kafka:4.4.0' locally
4.4.0: Pulling from apache/kafka
Status: Downloaded newer image for apache/kafka:4.4.0
8c1f0e6a2b9d4f7e3a5c6b1d2e9f0a7b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f
CONTAINER ID   IMAGE                COMMAND                  CREATED         STATUS         PORTS                                         NAMES
8c1f0e6a2b9d   apache/kafka:4.4.0   "/etc/kafka/docker/r…"   5 seconds ago   Up 4 seconds   0.0.0.0:9092->9092/tcp, [::]:9092->9092/tcp   broker`,
      why: "Baris container berisi image apache/kafka:4.4.0, status Up, dan nama broker. Port 9092 laptop diteruskan ke port 9092 container, tempat broker mendengarkan klien.",
      hint: "Pastikan Docker Desktop menyala. Kalau nama broker sudah dipakai dari percobaan sebelumnya, hapus dulu dengan <code>docker rm -f broker</code>.",
    },
    {
      id: "adv-01-12", kind: "paste",
      prompt: "Buat topic <code>web-events</code> dengan 3 partition, lalu jelaskan topic itu. Tempel seluruh keluarannya.",
      command: `docker exec broker /opt/kafka/bin/kafka-topics.sh --create --topic web-events --partitions 3 --bootstrap-server localhost:9092
docker exec broker /opt/kafka/bin/kafka-topics.sh --describe --topic web-events --bootstrap-server localhost:9092`,
      expect: String.raw`(?=[\s\S]*Topic:\s*web-events\s.*PartitionCount:\s*3\b)(?=[\s\S]*Partition:\s*0\b)(?=[\s\S]*Partition:\s*2\b)`,
      sampleOutput: `Created topic web-events.
Topic: web-events	TopicId: 4gq2b3T0Qz2m8dYk1vRjXw	PartitionCount: 3	ReplicationFactor: 1	Configs:
	Topic: web-events	Partition: 0	Leader: 1	Replicas: 1	Isr: 1	Elr: 	LastKnownElr:
	Topic: web-events	Partition: 1	Leader: 1	Replicas: 1	Isr: 1	Elr: 	LastKnownElr:
	Topic: web-events	Partition: 2	Leader: 1	Replicas: 1	Isr: 1	Elr: 	LastKnownElr: `,
      why: "Baris pertama hasil --describe meringkas topic: 3 partition dan ReplicationFactor 1, karena cluster ini hanya punya satu broker. Baris berikutnya satu per partition (0, 1, 2), semuanya dipimpin broker nomor 1. TopicId acak dan beberapa kolom terakhir bisa berbeda di laptopmu.",
      hint: "Kalau muncul pesan bahwa topic sudah ada, lewati perintah pertama dan jalankan --describe saja. Kalau gagal tersambung, tunggu beberapa detik setelah docker run.",
    },
    {
      id: "adv-01-13", kind: "paste",
      prompt: "Kirim empat event berkunci <code>customer_id</code>, lalu baca semuanya dari awal beserta partition, offset, dan kuncinya. Tempel keluaran consumer. Bandingkan partition-nya dengan hitungan <code>kafka_partition</code> di contoh Python bab ini.",
      command: `'1243:{"event_id":1,"event_type":"view"}',
'327:{"event_id":6,"event_type":"view"}',
'327:{"event_id":7,"event_type":"search"}',
'800:{"event_id":12,"event_type":"view"}' | docker exec -i broker /opt/kafka/bin/kafka-console-producer.sh --bootstrap-server localhost:9092 --topic web-events --reader-property parse.key=true --reader-property key.separator=:

docker exec broker /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic web-events \`
  --from-beginning --max-messages 4 --formatter-property print.partition=true \`
  --formatter-property print.offset=true --formatter-property print.key=true`,
      expect: String.raw`(?=[\s\S]*Partition:2\s+Offset:0\s+1243\s+\{"event_id":1,)(?=[\s\S]*Partition:1\s+Offset:0\s+327\s+\{"event_id":6,[\s\S]*Partition:1\s+Offset:1\s+327\s+\{"event_id":7,[\s\S]*Partition:1\s+Offset:2\s+800\s+\{"event_id":12,)`,
      sampleOutput: `Partition:1	Offset:0	327	{"event_id":6,"event_type":"view"}
Partition:1	Offset:1	327	{"event_id":7,"event_type":"search"}
Partition:1	Offset:2	800	{"event_id":12,"event_type":"view"}
Partition:2	Offset:0	1243	{"event_id":1,"event_type":"view"}
Processed a total of 4 messages`,
      why: "Kafka menaruh kunci 1243 di partition 2 serta 327 dan 800 di partition 1, sama dengan hitungan Python, karena keduanya memakai rumus murmur2 yang sama. Di dalam partition 1, event 6, 7, dan 12 terbaca sesuai urutan kirim dengan offset 0, 1, 2. Partition 2 bisa tercetak lebih dulu atau belakangan; urutan antarpartition tidak dijamin.",
      hint: "Kalau offset-nya lebih besar dari 2, berarti perintah producer sudah dijalankan lebih dari sekali. Hapus topic dengan <code>kafka-topics.sh --delete --topic web-events</code> (dengan --bootstrap-server yang sama), buat lagi, lalu ulangi.",
    },
    {
      id: "adv-01-14", kind: "paste",
      prompt: "Baca topic dengan consumer group <code>laporan</code>, kirim dua event baru untuk pelanggan 1243, lalu lihat lag group itu. Tempel keluaran perintah terakhir.",
      command: `docker exec broker /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic web-events --group laporan --from-beginning --max-messages 4

'1243:{"event_id":2,"event_type":"view"}',
'1243:{"event_id":3,"event_type":"view"}' | docker exec -i broker /opt/kafka/bin/kafka-console-producer.sh --bootstrap-server localhost:9092 --topic web-events --reader-property parse.key=true --reader-property key.separator=:

docker exec broker /opt/kafka/bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group laporan`,
      expect: String.raw`(?=[\s\S]*CURRENT-OFFSET\s+LOG-END-OFFSET\s+LAG)(?=[\s\S]*^laporan\s+web-events\s+2\s+\d+\s+\d+\s+[1-9]\d*\s)`,
      sampleOutput: `
Consumer group 'laporan' has no active members.

GROUP           TOPIC           PARTITION  CURRENT-OFFSET  LOG-END-OFFSET  LAG             CONSUMER-ID     HOST            CLIENT-ID
laporan         web-events      0          0               0               0               -               -               -
laporan         web-events      1          3               3               0               -               -               -
laporan         web-events      2          1               3               2               -               -               -`,
      why: "Group laporan sudah membaca dan meng-commit keempat event lama, lalu berhenti. Dua event baru pelanggan 1243 masuk partition 2, sehingga LOG-END-OFFSET partition 2 naik dari 1 ke 3 sementara CURRENT-OFFSET tetap 1: lag 2. Group lain, misalnya consumer di soal sebelumnya, tidak memengaruhi angka ini. Pesan no active members muncul karena tidak ada consumer group laporan yang sedang menyala.",
      hint: "Jalankan ketiga perintah berurutan, setelah soal sebelumnya. Kalau baris partition 2 tidak muncul, periksa nama group di perintah pertama dan terakhir sama persis.",
    },
    {
      id: "adv-01-15", kind: "explain",
      prompt: "Jelaskan dengan kalimatmu sendiri beda event time dan processing time, dan kenapa laporan \"jumlah kunjungan per 5 menit\" sebaiknya memakai event time.",
      model: "Event time adalah waktu kejadian di sumbernya, misalnya event_ts saat pelanggan membuka halaman. Processing time adalah waktu event itu diolah program, yang bisa jauh lebih lambat kalau jaringan putus, consumer mati, atau data dibaca ulang. Kalau laporan dihitung per waktu olah, event yang terlambat masuk ke window yang salah, dan hasilnya berubah setiap kali data diolah ulang. Dengan event time, setiap event selalu masuk window yang sama, sehingga hasilnya bisa diulang dan sesuai kejadian sebenarnya. Konsekuensinya, pengolah harus menunggu event terlambat sampai batas tertentu (grace period), dan event yang datang sesudah batas itu ditangani terpisah.",
      hint: "Pikirkan ponsel pelanggan yang kehilangan sinyal lima menit lalu mengirim semua event-nya sekaligus.",
    },
    {
      id: "adv-01-16", kind: "explain", level: "wawancara",
      prompt: "Pertanyaan wawancara: \"Tim keuangan ingin setiap perubahan status pesanan, termasuk pesanan yang dihapus, sampai ke lakehouse dalam hitungan menit. Saat ini pipeline mengambil baris dengan <code>updated_at</code> lebih baru dari watermark setiap malam. Apa usulanmu?\"",
      model: "Load bertahap dengan watermark tidak melihat baris yang dihapus, dan kalau status berubah beberapa kali di antara dua jadwal, hanya status terakhir yang terambil. Jadwal malam juga terlalu lambat untuk kebutuhan hitungan menit. Saya mengusulkan CDC: perubahan tingkat baris di database sumber (tambah, ubah, hapus) ditangkap sebagai aliran event, dimulai dengan snapshot isi tabel. Di Fabric, ini bisa dibuat dengan sumber CDC di Eventstream (misalnya PostgreSQL CDC atau Azure SQL Database CDC), lalu dikirim ke lakehouse atau eventhouse. Karena pengirimannya at-least-once, pemuatan di tujuan harus idempoten, misalnya upsert berdasarkan kunci pesanan dan urutan perubahan, sehingga event dobel tidak merusak hasil. Saya juga akan memantau lag dan mencocokkan hitungan dengan sumber secara berkala.",
      hint: "Sebutkan dua kelemahan watermark, apa yang ditangkap CDC, dan bagaimana menangani event dobel.",
    },
  ],
};
