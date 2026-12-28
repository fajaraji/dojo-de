// Kafka di produksi: CDC dengan Debezium, Kafka Connect, schema registry, ketahanan, dan stream processing.
// Klaim tentang alat dibaca di dokumentasi resmi pada 28 Desember 2026; sumber per klaim: docs/riset/2026-12-28-sumber-adv-07.md.
import { drills } from "./soal/adv-07.js";

// Pesan CDC tiruan untuk dua pesanan. Bentuknya meniru pesan Debezium, dipendekkan.
const PESAN_CDC = `pesan = [
    {"key": 104488, "value": {"op": "c", "lsn": 101, "before": None,
        "after": {"order_id": 104488, "status": "processing", "ongkir": 9000}}},
    {"key": 104494, "value": {"op": "c", "lsn": 102, "before": None,
        "after": {"order_id": 104494, "status": "processing", "ongkir": 12000}}},
    {"key": 104488, "value": {"op": "u", "lsn": 103,
        "before": {"order_id": 104488, "status": "processing", "ongkir": 9000},
        "after": {"order_id": 104488, "status": "completed", "ongkir": 9000}}},
    {"key": 104488, "value": {"op": "u", "lsn": 104,
        "before": {"order_id": 104488, "status": "completed", "ongkir": 9000},
        "after": {"order_id": 104488, "status": "returned", "ongkir": 9000}}},
    {"key": 104494, "value": {"op": "d", "lsn": 105,
        "before": {"order_id": 104494, "status": "processing", "ongkir": 12000}, "after": None}},
    {"key": 104494, "value": None},
]`;

const BACA_SKEMA = `def baca(data, skema):
    hasil = {}
    for nama, bawaan in skema.items():
        if nama in data:
            hasil[nama] = data[nama]
        elif bawaan is not WAJIB:
            hasil[nama] = bawaan
        else:
            raise KeyError("kolom wajib hilang: " + nama)
    return hasil

WAJIB = object()
v1 = {"order_id": WAJIB, "status": WAJIB}
data_v1 = {"order_id": 104488, "status": "returned"}`;
const SIAP_BACA = "fungsi <code>baca</code>, skema <code>v1</code>, dan <code>data_v1</code> dari contoh di atas";

export default {
  id: "adv-07",
  part: "cloud",
  title: "Kafka di produksi: CDC, schema registry, dan stream processing",
  topik: "Debezium, CDC, Kafka Connect, schema registry, partition key, acks, transaksi, consumer lag, rebalance, compaction, dead letter, Kafka Streams, ksqlDB, Flink, Event Hubs, KRaft",
  lead: "Gudang TokoKita masih mengemas pesanan yang sudah dibatalkan, karena beritanya baru sampai keesokan paginya. Di akhir bab kamu bisa mengalirkan perubahan database ke Kafka, menjaganya tidak hilang atau berantakan, dan menjelaskan pilihanmu di wawancara.",
  pembuka: "<p>Kamu sudah mengenal topic, partition, offset, consumer group, jaminan pengiriman, watermark, dan window di <a href=\"#adv-01\">bab Streaming dan Kafka</a>. Bab ini soal yang terjadi setelah Kafka benar-benar dipakai. Kafka, Debezium, dan Flink tidak jalan di browser. Konfigurasi dan kodenya untuk dibaca, sedangkan cara kerjanya kamu tiru dengan Python yang jalan di sini. Tiruan itu menyederhanakan banyak hal, jadi angkanya bukan ukuran kinerja alat aslinya.</p>",
  minutes: 170,
  goals: [
    "Menjelaskan CDC berbasis log dengan Debezium, membaca pesan before dan after, dan menerapkannya ke tabel tanpa dobel.",
    "Menangani snapshot awal, tombstone, replication slot, dan pola outbox.",
    "Membaca konfigurasi source connector dan sink connector Kafka Connect, termasuk dead letter queue.",
    "Menentukan perubahan skema mana yang aman menurut aturan BACKWARD, FORWARD, dan FULL.",
    "Memilih kunci pesan, replication factor, acks, idempotent producer, dan transaksi.",
    "Mengukur consumer lag, menghindari rebalance yang tidak perlu, dan memilih retention atau compaction.",
    "Memilih antara Kafka Streams, ksqlDB, dan Flink, serta menjelaskan state, checkpoint, watermark, join, dan backpressure.",
    "Menyambungkan program Kafka ke Event Hubs dan menjelaskan apa itu KRaft.",
  ],
  terms: [
    { term: "Debezium", def: "Kumpulan source connector sumber terbuka yang membaca log perubahan database dan mengirim setiap perubahan sebagai pesan Kafka." },
    { term: "WAL", def: "Write-Ahead Log: catatan urutan semua perubahan yang ditulis PostgreSQL sebelum mengubah berkas tabelnya." },
    { term: "Kafka Connect", def: "Layanan bagian dari Apache Kafka untuk menjalankan connector yang memindahkan data masuk dan keluar Kafka lewat konfigurasi, tanpa menulis program." },
    { term: "tombstone", def: "Pesan dengan kunci tertentu dan isi kosong (null), tanda bagi compaction bahwa kunci itu sudah dihapus." },
    { term: "outbox", def: "Tabel tempat aplikasi menulis peristiwa bisnis di dalam transaksi yang sama dengan perubahan datanya, lalu dibaca CDC." },
    { term: "schema registry", def: "Layanan yang menyimpan versi skema pesan dan menolak skema baru yang melanggar aturan kompatibilitas." },
    { term: "replication factor", def: "Banyaknya salinan setiap partition di broker yang berbeda." },
    { term: "ISR", def: "In-sync replicas: salinan partition yang saat ini mengikuti pemimpinnya." },
    { term: "compaction", def: "Pembersihan topic yang menyisakan paling sedikit pesan terakhir untuk setiap kunci." },
    { term: "backpressure", def: "Keadaan ketika bagian hilir lebih lambat sehingga bagian hulu ikut tertahan." },
    { term: "KRaft", def: "Cara Kafka mengurus catatan cluster sendiri memakai kesepakatan antar controller, pengganti ZooKeeper." },
  ],
  introduces: [],
  sections: [
    {
      title: "Pesanan sudah dibatalkan, gudang masih mengemasnya",
      topik: "CDC, Debezium, WAL, source connector",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Warehouse lead, chat</b><p>We packed a cancelled order again. Can we get order changes the moment they happen, not the next morning?</p></blockquote>
<p><i>The moment they happen</i> berarti job malam tidak cukup. Cara pertama yang terpikir: tanya database tiap menit, "baris mana yang <code>updated_at</code>-nya lebih baru dari tadi?". Cara itu punya lubang. Baris yang dihapus tidak muncul sama sekali, dan status yang berubah dua kali dalam semenit hanya terlihat yang terakhir.</p>
<p>Database sudah mencatat semuanya. PostgreSQL menulis setiap perubahan ke <b>WAL</b> sebelum mengubah berkas tabel. <b>CDC berbasis log</b> (change data capture, menangkap perubahan data) membaca catatan itu. <b>Debezium</b> adalah alat sumber terbuka yang melakukannya: ia sebuah <b>source connector</b>, yaitu pengambil data dari sistem lain untuk dimasukkan ke Kafka.</p>`,
        { judul: "Jalan satu perubahan status", langkah: [
          { t: "<p>Aplikasi menjalankan <code>UPDATE orders SET status = 'cancelled' WHERE order_id = 104492</code> lalu commit. PostgreSQL mencatatnya di WAL.</p>" },
          { t: "<p>Debezium membaca WAL lewat <b>replication slot</b>, pembatas di WAL yang khusus untuk satu pembaca.</p>" },
          { t: "<p>Debezium menulis satu pesan ke topic <code>toko.app.orders</code> (awalan, skema, tabel), dengan kunci pesan 104492.</p>" },
          { t: "<p>Consumer gudang membaca pesan itu dan menghapus pesanan dari daftar kemas.</p>" },
        ] },
        `<div class="tw"><table class="t"><tr><th></th><th>Bertanya berkala (polling)</th><th>CDC dari log</th></tr>
<tr><td>Baris yang dihapus</td><td>Tidak terlihat</td><td>Terlihat</td></tr>
<tr><td>Perubahan di antara dua pertanyaan</td><td>Hilang, hanya keadaan terakhir</td><td>Semuanya, berurutan</td></tr>
<tr><td>Beban ke tabel</td><td>Query berulang</td><td>Membaca log, tidak menanyai tabel</td></tr>
<tr><td>Yang harus disiapkan</td><td>Kolom <code>updated_at</code> yang dipercaya</td><td>Pengaturan database, Kafka Connect, dan pengawasan</td></tr></table></div>
<p>Kalau laporan harian sudah cukup dan tidak ada penghapusan, polling jauh lebih sederhana. CDC sepadan kalau keterlambatan atau penghapusan yang terlewat merugikan, seperti kemasan yang sia-sia tadi.</p>`,
      ],
      cek: {
        q: "Satu pesanan dibuat lalu dihapus dalam selang 10 detik. Job polling berjalan tiap menit berdasarkan <code>updated_at</code>. Apa yang diterima gudang?",
        opsi: [
          { t: "Tidak ada apa pun tentang pesanan itu", benar: true, kenapa: "Saat job bertanya, barisnya sudah tidak ada, jadi pembuatannya pun terlewat." },
          { t: "Dua baris: satu dibuat dan satu dihapus", kenapa: "Polling hanya melihat keadaan tabel sekarang, bukan riwayat perubahan." },
          { t: "Satu baris dengan status dihapus", kenapa: "Itu butuh kolom penanda hapus. Baris yang benar-benar dihapus tidak bisa dikembalikan oleh query." },
        ],
      },
      latihan: ["adv-07-01"],
    },
    {
      title: "Seperti apa isi pesannya?",
      topik: "before, after, op, kunci pesan",
      isi: [
        `<p>Sebelum menulis consumer, baca dulu satu pesan. Ini bentuk pesan perubahan dari Debezium untuk pesanan 104488 yang diretur (dipendekkan):</p>`,
        { lang: "file", filename: "pesan_update.json", code: `{
  "before": {"order_id": 104488, "status": "completed", "shipping_fee": 9000},
  "after":  {"order_id": 104488, "status": "returned",  "shipping_fee": 9000},
  "source": {"connector": "postgresql", "schema": "app", "table": "orders", "lsn": 104},
  "op": "u",
  "ts_ms": 1726905600000
}`, note: "Contoh bentuk, bukan keluaran yang pernah dijalankan. <code>before</code> adalah isi baris sebelum perubahan (selengkap ini hanya kalau tabelnya diatur seperti di catatan bawah), <code>after</code> sesudahnya, <code>source</code> asal perubahan (termasuk <code>lsn</code>, posisi di WAL), <code>op</code> jenisnya, dan <code>ts_ms</code> waktu connector memprosesnya." },
        `<div class="tw"><table class="t"><tr><th>op</th><th>Artinya</th><th>before</th><th>after</th></tr>
<tr><td><code>c</code></td><td>Baris baru</td><td>null</td><td>terisi</td></tr>
<tr><td><code>u</code></td><td>Diubah</td><td>lihat catatan</td><td>terisi</td></tr>
<tr><td><code>d</code></td><td>Dihapus</td><td>terisi sebagian atau penuh</td><td>null</td></tr>
<tr><td><code>r</code></td><td>Dibaca saat snapshot</td><td>null</td><td>terisi</td></tr></table></div>
<p>Ada juga <code>t</code> (tabel dikosongkan) dan <code>m</code> (pesan logis).</p>
<p>Catatan yang sering menjebak: isi <code>before</code> tergantung pengaturan tabel bernama <code>REPLICA IDENTITY</code>. Bawaannya <code>DEFAULT</code>: untuk penghapusan, <code>before</code> hanya berisi kunci utama. Untuk perubahan yang tidak mengubah kunci, <code>before</code> kosong (null), sehingga kamu <b>tidak</b> mendapat status lama. Kalau consumer butuh isi lama lengkap, atur <code>ALTER TABLE app.orders REPLICA IDENTITY FULL;</code>. Harganya: WAL menjadi lebih besar.</p>
<p><b>Kunci pesan</b> diambil dari kunci utama tabel, di sini <code>order_id</code>. Karena itu semua perubahan satu pesanan masuk partition yang sama dan tetap berurutan.</p>`,
      ],
      cek: {
        q: "Tabel memakai <code>REPLICA IDENTITY</code> bawaan. Consumer menghitung pesanan yang berubah dari <code>processing</code> ke <code>cancelled</code> dengan membandingkan <code>before.status</code>. Apa yang terjadi?",
        opsi: [
          { t: "Status lama tidak tersedia di before", benar: true, kenapa: "Bawaan hanya mencatat nilai lama kunci utama. Perlu REPLICA IDENTITY FULL atau menyimpan status terakhir di consumer." },
          { t: "Hitungannya tepat, before selalu lengkap", kenapa: "Kelengkapan before bergantung pada REPLICA IDENTITY, dan bawaannya tidak lengkap." },
          { t: "Debezium menolak tabel seperti itu", kenapa: "Connector tetap berjalan. Hanya isi before yang terbatas." },
        ],
      },
      latihan: ["adv-07-02"],
    },
    {
      title: "Terapkan pesannya ke tabel salinan",
      topik: "upsert, idempoten, lsn",
      isi: [
        `<p>Tugas consumer: menjaga tabel salinan di sisi gudang sama dengan sumbernya. Aturannya pendek. <code>c</code>, <code>u</code>, dan <code>r</code> menulis <code>after</code> (tambah atau timpa menurut kunci), <code>d</code> menghapus.</p>
<p>Satu hal tambahan. PostgreSQL mengingatkan bahwa setelah crash, replication slot bisa mundur ke posisi lebih awal dan mengirim ulang perubahan terakhir. Jadi consumer harus tahan menerima pesan yang sama dua kali. Simpan <code>lsn</code> terakhir per baris dan abaikan yang tidak lebih baru.</p>`,
        { lang: "py", code: `${PESAN_CDC}

tabel, posisi = {}, {}

def terapkan(p):
    v = p["value"]
    if v is None:
        return "tombstone, lewati"
    if v["lsn"] <= posisi.get(p["key"], 0):
        return "sudah pernah, lewati"
    posisi[p["key"]] = v["lsn"]
    if v["op"] == "d":
        tabel.pop(p["key"], None)
        return "hapus"
    tabel[p["key"]] = v["after"]["status"]
    return "simpan " + v["after"]["status"]

for p in pesan:
    print(p["key"], terapkan(p))
print("ulangan:", terapkan(pesan[2]))
print("hasil:", tabel)`,
          note: "Pesanan 104494 dibuat lalu dihapus, jadi tidak ada di hasil. Kiriman ulang pesan ketiga ditolak karena lsn 103 tidak lebih baru dari 104. Tanpa pemeriksaan itu, status 104488 mundur lagi menjadi completed." },
        `<p>Consumer yang hasilnya sama walau pesan diulang disebut idempoten, seperti di <a href="#adv-01">bab Streaming</a>. Untuk tabel sungguhan bentuknya <code>INSERT ... ON CONFLICT ... DO UPDATE</code> dengan syarat <code>lsn</code> yang lebih besar.</p>`,
      ],
      cek: {
        q: "Consumer menerapkan pesan dengan <code>INSERT</code> biasa (tabel tanpa kunci unik). Slot mundur setelah crash dan 50 pesan terkirim ulang. Apa akibatnya?",
        opsi: [
          { t: "Baris ganda muncul di tabel salinan", benar: true, kenapa: "Tanpa kunci unik atau pemeriksaan lsn, setiap kiriman ulang menjadi baris baru." },
          { t: "Kafka membuang kiriman ulang itu sendiri", kenapa: "Kiriman ulang dari sumber adalah pesan baru bagi Kafka." },
          { t: "Tidak apa-apa, pesan CDC selalu sekali", kenapa: "Dokumentasi PostgreSQL menyebut perubahan bisa dikirim lagi setelah crash." },
        ],
      },
      latihan: ["adv-07-03"],
    },
    {
      title: "Tabelnya sudah berisi 12.007 pesanan. Bagaimana yang lama?",
      topik: "snapshot, snapshot.mode, replication slot",
      isi: [
        `<p>WAL hanya menyimpan perubahan, dan bagian lama sudah dibuang. Saat pertama dijalankan, Debezium karena itu membuat <b>snapshot</b>: membaca seluruh isi tabel, mengirim setiap baris sebagai pesan <code>op = "r"</code>, lalu melanjutkan dari WAL tepat di posisi snapshot diambil.</p>
<p>Pengaturannya <code>snapshot.mode</code>. Bawaannya <code>initial</code>: snapshot hanya kalau belum ada offset tersimpan. Pilihan lain yang berguna: <code>no_data</code> (hanya perubahan baru), <code>always</code> (snapshot tiap mulai), <code>when_needed</code> (snapshot lagi kalau posisinya sudah tidak bisa dibaca), dan <code>initial_only</code> (snapshot lalu berhenti).</p>`,
        { sql: "select count(*) as pesan_snapshot_orders,\n       (select count(*) from app.customers) as pesan_snapshot_customers\nfrom app.orders;",
          note: "Snapshot dua tabel ini berarti 12.007 dan 1.500 pesan, sekali, sebelum perubahan baru mengalir." },
        `<h3>Slot yang tidak dibaca menimbun WAL</h3>
<p>Replication slot menjamin WAL yang belum dibaca Debezium tidak dibuang, termasuk selama Debezium mati. Itu yang membuat tidak ada perubahan hilang, dan itu pula bahayanya: kalau connector mati berhari-hari atau dibuang tanpa menghapus slotnya, WAL terus menumpuk sampai disk database penuh.</p>
<ul><li>Database harus diatur <code>wal_level = logical</code>.</li>
<li>Pantau ukuran WAL yang ditahan setiap slot dan beri peringatan.</li>
<li>Hapus slot yang sudah tidak dipakai.</li>
<li>Kalau tabel yang dipantau jarang berubah tetapi database sibuk, dokumentasi Debezium menyarankan mengisi <code>heartbeat.interval.ms</code>. Dengan itu Debezium mengirim pesan kecil secara berkala (<i>heartbeat</i>, detak jantung), sehingga posisi slot tetap maju.</li></ul>`,
      ],
      cek: {
        q: "Tim menghapus connector Debezium dan lupa replication slot-nya. Seminggu kemudian disk server database hampir penuh. Kenapa?",
        opsi: [
          { t: "Slot itu menahan WAL yang belum dibaca", benar: true, kenapa: "PostgreSQL menyimpan WAL selama slot masih ada, walau tidak ada yang tersambung." },
          { t: "Snapshot diulang tiap jam oleh slot", kenapa: "Slot bukan proses dan tidak menjalankan snapshot." },
          { t: "Tombstone menumpuk di tabel sumber", kenapa: "Tombstone adalah pesan di Kafka, bukan baris di database." },
        ],
      },
      latihan: ["adv-07-04"],
    },
    {
      title: "Baris dihapus: pesannya dua, yang kedua kosong",
      topik: "tombstone, tombstones.on.delete",
      isi: [
        `<p>Waktu 104494 dihapus di contoh tadi, ada dua pesan: perubahan <code>d</code> (dengan <code>before</code>), lalu pesan dengan kunci sama dan isi <code>null</code>. Pesan kedua disebut <b>tombstone</b> (nisan). Debezium mengirimnya secara bawaan (<code>tombstones.on.delete = true</code>).</p>
<p>Gunanya untuk <b>log compaction</b>, pembersihan yang menyisakan pesan terakhir per kunci. Tombstone memberi tahu compaction bahwa kunci itu sudah tidak ada, sehingga pesan lamanya boleh dibuang.</p>
<p>Consumer yang tidak siap akan jatuh di sini: ia membuka isi pesan dan mendapati kosong.</p>`,
        { lang: "py", code: `pesan = {"key": 104494, "value": None}
print(pesan["value"]["op"])`, galat: "TypeError", note: "Pesan error ini tanda consumer tidak memeriksa tombstone. Periksa <code>value is None</code> sebelum membaca isinya." },
        `<p>Tombstone sendiri juga tidak abadi. Di topic yang dipadatkan ia dibuang setelah <code>delete.retention.ms</code>, bawaannya 24 jam. Consumer yang tertinggal lebih lama dari itu bisa tidak pernah melihat bahwa kunci itu dihapus, dan salinannya menyimpan baris hantu. Kalau itu terjadi, bangun ulang salinan dari awal.</p>`,
      ],
      cek: {
        q: "Topic dipadatkan dengan <code>delete.retention.ms</code> bawaan. Consumer salinan mati 3 hari lalu melanjutkan dari offset lamanya. Risiko khususnya?",
        opsi: [
          { t: "Sebagian penghapusan tidak pernah ia lihat", benar: true, kenapa: "Penanda hapus bisa sudah dibersihkan setelah 24 jam, sehingga barisnya tetap ada di salinan." },
          { t: "Semua pesan sejak awal dikirim ulang", kenapa: "Ia melanjutkan dari offsetnya, bukan dari awal." },
          { t: "Urutan pesan per kunci menjadi terbalik", kenapa: "Compaction hanya membuang pesan, tidak pernah menukar urutan." },
        ],
      },
      latihan: ["adv-07-05"],
    },
    {
      title: "Gudang butuh kejadian bisnis, bukan baris tabel",
      topik: "outbox, Outbox Event Router",
      isi: [
        `<p>Perubahan baris cocok untuk menyalin tabel. Tetapi tim gudang ingin peristiwa yang jelas: "PesananDibatalkan, alasan: stok habis". Aplikasi bisa mengirim pesan sendiri ke Kafka sesudah commit database. Lalu apa jadinya kalau aplikasi mati di antara keduanya? Database berubah, pesan tidak pernah terkirim. Menulis ke dua sistem tidak bisa dibuat serentak.</p>
<p>Pola <b>outbox</b> menghindarinya. Aplikasi menulis peristiwa ke tabel <code>outbox</code> <b>di dalam transaksi yang sama</b> dengan perubahan datanya. Debezium membaca tabel itu dari WAL dan meneruskannya.</p>`,
        { lang: "file", filename: "batalkan.sql", code: `BEGIN;
UPDATE app.orders SET status = 'cancelled' WHERE order_id = 104492;
INSERT INTO app.outbox (id, aggregatetype, aggregateid, type, payload)
VALUES (gen_random_uuid(), 'order', '104492', 'PesananDibatalkan',
        '{"alasan": "stok habis"}');
COMMIT;`, note: "Contoh untuk dibaca. Keduanya tersimpan atau keduanya batal. Nama kolom itu yang diharapkan Outbox Event Router Debezium secara bawaan." },
        { lang: "file", filename: "outbox.properties", code: `transforms=outbox
transforms.outbox.type=io.debezium.transforms.outbox.EventRouter`, note: "Potongan pengaturan connector. Secara bawaan <code>aggregatetype</code> menentukan topic (<code>outbox.event.order</code>), <code>aggregateid</code> menjadi kunci pesan, dan <code>payload</code> menjadi isinya." },
        `<p>Pakai outbox kalau penerima peduli pada <i>maksud</i> perubahan, atau kamu tidak mau bentuk tabelmu menjadi kontrak bagi tim lain. Harganya: aplikasi harus menulis peristiwanya sendiri, dan tabel outbox perlu dibersihkan.</p>`,
      ],
      cek: {
        q: "Aplikasi commit ke database, lalu memanggil producer Kafka. Server mati di antara keduanya. Kenapa outbox menyelesaikannya?",
        opsi: [
          { t: "Peristiwa tersimpan di transaksi yang sama", benar: true, kenapa: "Kalau data berubah, barisnya di outbox pasti ada, dan CDC mengirimnya setelah sistem hidup lagi." },
          { t: "Kafka ikut dalam transaksi database", kenapa: "Kafka dan PostgreSQL tidak berbagi satu transaksi. Outbox hanya memakai transaksi database." },
          { t: "Producer otomatis mengirim dua kali", kenapa: "Program yang mati tidak mengirim apa pun, berapa kali pun pengaturannya." },
        ],
      },
      latihan: ["adv-07-06"],
    },
    {
      title: "Siapa yang menjalankan Debezium?",
      topik: "Kafka Connect, source connector, sink connector, REST API",
      isi: [
        `<p>Debezium bukan program yang berdiri sendiri. Ia dipasang di <b>Kafka Connect</b>, bagian dari Apache Kafka yang menjalankan connector. Ada dua arah: <b>source connector</b> memasukkan data ke Kafka, <b>sink connector</b> mengeluarkannya ke sistem lain (gudang data, berkas, mesin pencari).</p>
<p>Connect berjalan dalam dua mode. <i>Standalone</i>: satu proses dengan berkas pengaturan, untuk percobaan. <i>Distributed</i>: beberapa <i>worker</i> yang berbagi pekerjaan, dan connector dikelola lewat REST API (bawaannya di port 8083). Di produksi dipakai yang distributed, karena saat satu worker mati pekerjaannya pindah ke yang lain.</p>`,
        { lang: "file", filename: "toko-pg.json", code: `{
  "name": "toko-pg",
  "config": {
    "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
    "plugin.name": "pgoutput",
    "database.hostname": "db.internal",
    "database.port": "5432",
    "database.user": "debezium",
    "database.password": "\${file:/rahasia/db.properties:password}",
    "database.dbname": "tokokita",
    "topic.prefix": "toko",
    "table.include.list": "app.orders,app.customers"
  }
}`, note: "Contoh untuk dibaca. Dikirim dengan <code>POST /connectors</code>. Password tidak ditulis langsung; <code>\${file:...}</code> mengambilnya dari berkas di server, dan itu butuh <i>config provider</i> bernama <code>file</code> yang diaktifkan di worker dengan dua baris: <code>config.providers=file</code> dan <code>config.providers.file.class=org.apache.kafka.common.config.provider.FileConfigProvider</code>." },
        { lang: "file", filename: "ke-berkas.json", code: `{
  "name": "pesanan-ke-berkas",
  "config": {
    "connector.class": "FileStreamSink",
    "topics": "toko.app.orders",
    "file": "/tmp/pesanan.txt"
  }
}`, note: "Sink connector contoh dari Apache Kafka, untuk belajar. Berkas jar-nya (<code>connect-file</code>) harus didaftarkan dulu di pengaturan <code>plugin.path</code> milik worker. Di kantor yang dipakai biasanya connector ke gudang data atau object storage." },
        `<p><b>Converter</b> menentukan bentuk pesan di Kafka: JSON biasa, atau Avro dan Protobuf yang bekerja dengan schema registry. Producer dan consumer harus sepakat soal ini. Connect mencatat posisi source connector dan offset sink, sehingga setelah restart ia melanjutkan, bukan mengulang dari awal.</p>`,
      ],
      cek: {
        q: "Kamu ingin memindahkan isi topic ke penyimpanan berkas tanpa menulis program. Apa yang dipasang?",
        opsi: [
          { t: "Sink connector di Kafka Connect", benar: true, kenapa: "Sink berarti keluar dari Kafka, dan Connect menjalankannya dari konfigurasi." },
          { t: "Source connector di Kafka Connect", kenapa: "Source memasukkan data ke Kafka, arah sebaliknya." },
          { t: "Debezium di database tujuan", kenapa: "Debezium membaca perubahan dari database, bukan menulis dari topic ke berkas." },
        ],
      },
      latihan: ["adv-07-07"],
    },
    {
      title: "Satu pesan rusak menghentikan seluruh connector",
      topik: "errors.tolerance, dead letter queue",
      isi: [
        `<p>Jam dua pagi, sink connector berhenti. Satu pesan berisi teks yang bukan JSON. Secara bawaan (<code>errors.tolerance = none</code>) kesalahan saat mengubah bentuk pesan membuat connector gagal, dan 10.000 pesan sesudahnya menunggu.</p>
<p>Pilihan lain: toleransi, dan pindahkan pesan rusak ke <b>dead letter queue</b> (antrean surat mati), yaitu topic khusus berisi pesan yang gagal diolah.</p>`,
        { lang: "file", filename: "dlq.properties", code: `errors.tolerance=all
errors.deadletterqueue.topic.name=toko.orders.dlq
errors.deadletterqueue.context.headers.enable=true
errors.log.enable=true`, note: "Contoh untuk dibaca. Antrean surat mati tersedia untuk sink connector. <code>context.headers</code> menempelkan keterangan penyebab gagal pada pesan di DLQ." },
        { lang: "py", code: `import json

masuk = ['{"order_id": 104487}', '{"order_id": 104488}', 'order_id=104489', '{"order_id": 104490}']
beres, mati = [], []
for posisi, teks in enumerate(masuk):
    try:
        beres.append(json.loads(teks)["order_id"])
    except json.JSONDecodeError as e:
        mati.append({"offset": posisi, "isi": teks, "sebab": e.msg})

print("masuk gudang:", beres)
print("dead letter :", mati)`,
          note: "Tiga pesan terus mengalir, satu disisihkan lengkap dengan offset dan sebabnya." },
        `<p><code>errors.tolerance = all</code> tanpa DLQ dan tanpa log berarti pesan dibuang diam-diam. Selalu pasang peringatan saat DLQ terisi, dan tulis siapa yang memperbaiki serta bagaimana memutar ulang pesannya. Pikirkan juga urutan: pesan yang diputar ulang belakangan bisa datang sesudah perubahan yang lebih baru untuk kunci yang sama.</p>`,
      ],
      cek: {
        q: "Tim memasang <code>errors.tolerance=all</code> tanpa mengatur DLQ dan log. Apa yang terjadi pada pesan rusak?",
        opsi: [
          { t: "Dilewati tanpa jejak", benar: true, kenapa: "Toleransi membuat connector jalan terus, dan tanpa DLQ atau log tidak ada yang menyimpan pesan itu." },
          { t: "Connector berhenti di pesan itu", kenapa: "Itu perilaku bawaan errors.tolerance=none, bukan all seperti di soal ini." },
          { t: "Disimpan otomatis ke topic cadangan", kenapa: "Topic DLQ hanya ada kalau namanya kamu atur." },
        ],
      },
      latihan: ["adv-07-08"],
    },
    {
      title: "Tim aplikasi menambah kolom. Consumer mana yang patah?",
      topik: "schema registry, Avro, Protobuf, serializer",
      isi: [
        `<p>Aplikasi mengganti <code>shipping_fee</code> menjadi <code>ongkir</code> dan men-deploy sore hari. Besok pagi tiga consumer gagal. Tidak ada yang pernah menyetujui bentuk pesan itu.</p>
<p><b>Schema registry</b> menjadi tempat persetujuan. Setiap bentuk pesan (skema) didaftarkan di sana. Serializer di producer (pengubah objek menjadi byte) mendaftarkan atau mencari skema, lalu menempelkan <b>nomor skema</b> di awal isi setiap pesan (versi baru juga bisa menaruhnya di header pesan). Consumer mengambil skema menurut nomor itu. Pesan tidak perlu membawa nama kolomnya berulang-ulang. Registry yang banyak dipakai dibuat Confluent.</p>`,
        { lang: "file", filename: "pesanan.avsc", code: `{
  "type": "record",
  "name": "Pesanan",
  "fields": [
    {"name": "order_id", "type": "long"},
    {"name": "status", "type": "string"},
    {"name": "voucher", "type": ["null", "string"], "default": null}
  ]
}`, note: "Skema <b>Avro</b>, format biner yang skemanya ditulis dalam JSON. Kolom yang boleh kosong ditulis sebagai gabungan <code>[\"null\", \"string\"]</code>; <code>null</code> ditulis paling depan karena sebelum Avro 1.12 nilai bawaan harus cocok dengan tipe pertama di daftar itu." },
        { lang: "file", filename: "pesanan.proto", code: `syntax = "proto3";

message Pesanan {
  int64 order_id = 1;
  string status = 2;
  string voucher = 3;
}`, note: "<b>Protobuf</b> (Protocol Buffers) memberi setiap kolom nomor tetap. Nomor itulah yang dikirim, jadi nomor yang pernah dipakai tidak boleh dipakai ulang untuk kolom lain, walau tipenya sama. Tandai nomor yang sudah dihapus dengan <code>reserved</code>." },
        `<div class="tw"><table class="t"><tr><th>Format</th><th>Kuat di</th><th>Yang perlu diingat</th></tr>
<tr><td>JSON</td><td>Terbaca manusia, mudah dicoba</td><td>Nama kolom diulang di setiap pesan; tanpa registry tidak ada yang menjaga bentuknya</td></tr>
<tr><td>Avro</td><td>Ringkas, aturan perubahan jelas, lazim di pipeline data</td><td>Butuh skema penulis untuk membaca</td></tr>
<tr><td>Protobuf</td><td>Ringkas, lazim antar layanan aplikasi</td><td>Dijaga nomor kolom</td></tr></table></div>
<p>Registry juga mendukung JSON Schema. Secara bawaan serializer Confluent mendaftarkan skema baru sendiri dan memakai nama <i>subject</i> (kelompok versi skema) <code>&lt;topic&gt;-value</code> untuk isi pesan. Di produksi banyak tim mematikan pendaftaran otomatis (<code>auto.register.schemas=false</code>) dan mendaftarkan skema lewat proses rilis yang diperiksa.</p>`,
      ],
      cek: {
        q: "Apa isi yang ditambahkan serializer registry di setiap pesan, selain datanya?",
        opsi: [
          { t: "Nomor skema yang dipakai menulisnya", benar: true, kenapa: "Consumer mengambil skema lengkap dari registry berdasarkan nomor itu." },
          { t: "Seluruh skema dalam bentuk JSON", kenapa: "Itu akan mengulang hal yang sama di jutaan pesan." },
          { t: "Nama tabel dan kolom sumbernya", kenapa: "Nama kolom ada di skema di registry, bukan di setiap pesan." },
        ],
      },
      latihan: ["adv-07-09"],
    },
    {
      title: "Perubahan mana yang aman?",
      topik: "BACKWARD, FORWARD, FULL, TRANSITIVE",
      isi: [
        `<p>Registry menolak skema baru yang melanggar aturan kompatibilitas subject-nya. Ada tiga arah, dan namanya dari sudut pandang <b>pembaca</b>.</p>
<div class="tw"><table class="t"><tr><th>Aturan</th><th>Janjinya</th><th>Yang di-upgrade dulu</th></tr>
<tr><td><code>BACKWARD</code> (bawaan)</td><td>Pembaca skema baru bisa membaca data skema lama</td><td>Consumer</td></tr>
<tr><td><code>FORWARD</code></td><td>Pembaca skema lama bisa membaca data skema baru</td><td>Producer</td></tr>
<tr><td><code>FULL</code></td><td>Keduanya</td><td>Bebas</td></tr>
<tr><td><code>NONE</code></td><td>Tidak diperiksa</td><td>Hati-hati, atur sendiri</td></tr></table></div>
<p>Akhiran <code>_TRANSITIVE</code> berarti diperiksa terhadap <b>semua</b> versi lama, bukan hanya versi terakhir. Itu penting kalau topic menyimpan data dari banyak versi.</p>
<p>Coba sendiri. Fungsi <code>baca</code> meniru aturan Avro: kolom yang ada di data dipakai, kolom yang hilang diisi nilai bawaan, dan kalau tidak punya bawaan, gagal. Kolom yang tidak dikenal pembaca diabaikan.</p>`,
        { lang: "py", code: `${BACA_SKEMA}

print(baca(data_v1, v1))`, note: "<code>WAJIB</code> menandai kolom tanpa nilai bawaan. Skema v1 punya dua kolom wajib, dan data v1 berisi keduanya, jadi terbaca." },
        `<p>Sekarang ubah skemanya dengan tiga cara, dan lihat arah mana yang patah.</p>`,
        { judul: "Tiga perubahan terhadap skema v1",
          banding: [
            { nama: "Tambah kolom dengan bawaan", lang: "py", setup: BACA_SKEMA, siap: SIAP_BACA, code: `v2 = {**v1, "voucher": None}
data_v2 = {**data_v1, "voucher": "GRATISONGKIR"}

print("v2 baca data v1:", baca(data_v1, v2))
print("v1 baca data v2:", baca(data_v2, v1))`, t: "<p>Dua arah jalan: ini FULL. Perubahan yang paling aman.</p>" },
            { nama: "Tambah kolom wajib", lang: "py", setup: BACA_SKEMA, siap: SIAP_BACA, code: `v2 = {**v1, "kurir": WAJIB}
data_v2 = {**data_v1, "kurir": "jne"}

print("v1 baca data v2:", baca(data_v2, v1))
try:
    print(baca(data_v1, v2))
except KeyError as e:
    print("v2 baca data v1 gagal:", e)`, t: "<p>Pembaca lama tidak terganggu (FORWARD), tetapi pembaca baru patah pada data lama. Ditolak oleh BACKWARD.</p>" },
            { nama: "Ganti nama kolom", lang: "py", setup: BACA_SKEMA, siap: SIAP_BACA, code: `v2 = {"order_id": WAJIB, "status_pesanan": WAJIB}
data_v2 = {"order_id": 104488, "status_pesanan": "returned"}

for skema, data, arah in [(v2, data_v1, "v2 baca v1"), (v1, data_v2, "v1 baca v2")]:
    try:
        baca(data, skema)
        print(arah, "jalan")
    except KeyError as e:
        print(arah, "gagal:", e)`, t: "<p>Ganti nama sama dengan menghapus satu kolom wajib dan menambah satu kolom wajib: patah ke dua arah. Caranya: tambah kolom baru dengan bawaan, isi keduanya, pindahkan consumer, baru hapus yang lama.</p>" },
          ] },
        `<p>Protobuf memakai nomor kolom, dan Confluent menyarankan <code>BACKWARD_TRANSITIVE</code> untuknya karena menambah jenis message baru tidak aman ke depan.</p>`,
      ],
      cek: {
        q: "Aturan subject <code>BACKWARD</code> (bawaan). Kamu menambah kolom <code>kurir</code> tanpa nilai bawaan. Apa jawaban registry?",
        opsi: [
          { t: "Ditolak", benar: true, kenapa: "Pembaca skema baru tidak bisa mengisi kolom itu saat membaca data lama." },
          { t: "Diterima, consumer lama tidak terganggu", kenapa: "Itu benar untuk arah FORWARD, tetapi aturan yang aktif BACKWARD." },
          { t: "Diterima, registry mengisi bawaan kosong", kenapa: "Registry memeriksa skema, tidak menambahkan nilai bawaan." },
        ],
      },
      latihan: ["adv-07-10", "adv-07-11"],
    },
    {
      title: "Status \"dibatalkan\" sampai lebih dulu daripada \"dibuat\"",
      topik: "kunci pesan, partition key, urutan",
      isi: [
        `<p>Kafka menjamin urutan <b>di dalam satu partition</b>, tidak di seluruh topic. Kalau producer mengirim tanpa kunci, dua pesan untuk pesanan yang sama bisa masuk partition berbeda, dan consumer bisa memprosesnya terbalik.</p>
<p>Dengan <b>kunci pesan</b> (juga disebut <i>partition key</i>), Kafka memilih partition dari sidik kunci dibagi jumlah partition. Kunci sama, partition sama. Aslinya memakai fungsi sidik bernama murmur2; tiruan di bawah memakai <code>md5</code>.</p>`,
        { lang: "py", code: `import hashlib

def partisi(kunci, jumlah):
    sidik = hashlib.md5(str(kunci).encode()).hexdigest()
    return int(sidik, 16) % jumlah

for jumlah in (3, 4):
    hasil = {k: partisi(k, jumlah) for k in [104487, 104488, 104489, 104490]}
    print(jumlah, "partition:", hasil)`,
          note: "Dengan 3 partition setiap pesanan punya tempat tetap. Sesudah menjadi 4, sebagian kunci pindah tempat." },
        `<p>Itu sebabnya <b>menambah partition bukan hal ringan</b>: pesan lama tidak dipindahkan, dan pesan baru untuk kunci yang sama bisa masuk partition lain, sehingga urutannya pecah selama masa peralihan. Pilih jumlah partition dengan ruang lebih sejak awal.</p>
<div class="tw"><table class="t"><tr><th>Pilihan kunci</th><th>Akibat</th></tr>
<tr><td><code>order_id</code></td><td>Urutan per pesanan terjaga, beban menyebar rata</td></tr>
<tr><td><code>customer_id</code></td><td>Semua pesanan seorang pelanggan berurutan; pelanggan sangat aktif membuat satu partition lebih sibuk</td></tr>
<tr><td><code>status</code></td><td>Hanya segelintir nilai: partition timpang dan urutan per pesanan hilang</td></tr></table></div>
<p>Pilih kunci sebesar lingkup urutan yang kamu butuhkan, dan nilainya cukup banyak supaya bebannya menyebar.</p>`,
      ],
      cek: {
        q: "Consumer harus menerapkan perubahan status tiap pesanan sesuai urutan. Kunci mana yang dipilih?",
        opsi: [
          { t: "order_id", benar: true, kenapa: "Semua perubahan satu pesanan masuk satu partition, dan nilainya banyak sehingga beban menyebar." },
          { t: "status pesanan", kenapa: "Perubahan satu pesanan malah tersebar, karena statusnya berganti." },
          { t: "Tanpa kunci supaya merata", kenapa: "Merata, tetapi urutan antar pesan pesanan yang sama tidak dijamin." },
        ],
      },
      latihan: ["adv-07-12"],
    },
    {
      title: "Satu broker mati. Pesannya ikut hilang?",
      topik: "replication factor, leader, ISR, acks, min.insync.replicas, KRaft",
      isi: [
        `<p>Setiap partition bisa disalin ke beberapa broker. Banyaknya salinan adalah <b>replication factor</b>. Satu salinan menjadi <b>leader</b> (pemimpin) yang menerima tulisan, yang lain mengikuti. Salinan yang masih mengikuti disebut <b>ISR</b>.</p>
<p>Pengaturan producer <code>acks</code> menentukan kapan kiriman dianggap berhasil.</p>
<div class="tw"><table class="t"><tr><th>acks</th><th>Ditunggu</th><th>Risiko</th></tr>
<tr><td><code>0</code></td><td>Tidak menunggu apa pun</td><td>Pesan hilang tanpa diketahui</td></tr>
<tr><td><code>1</code></td><td>Leader saja</td><td>Leader mati sebelum disalin: hilang</td></tr>
<tr><td><code>all</code> (bawaan sejak Kafka 3.0)</td><td>Semua ISR saat ini</td><td>Paling aman</td></tr></table></div>
<p><code>all</code> berarti semua yang <i>sedang</i> mengikuti. Kalau dua pengikut sudah tertinggal, "semua" tinggal satu. Pagarnya <code>min.insync.replicas</code> di topic atau broker (bawaannya 1): kalau ISR kurang dari angka itu, tulisan dengan <code>acks=all</code> ditolak. Susunan yang lazim untuk data penting: replication factor 3, <code>min.insync.replicas=2</code>, <code>acks=all</code>.</p>`,
        { lang: "py", code: `def kirim(isr, acks, min_isr):
    if acks == "all" and len(isr) < min_isr:
        return "ditolak"
    return "diterima, salinan: " + str(len(isr) if acks == "all" else 1)

for isr in (["b1", "b2", "b3"], ["b1", "b2"], ["b1"]):
    print(len(isr), "ISR | min 1:", kirim(isr, "all", 1), "| min 2:", kirim(isr, "all", 2))`,
          note: "Dengan min 1, tulisan tetap diterima walau hanya satu salinan: kalau broker itu mati, pesannya tidak bisa dibaca, dan hilang kalau disknya ikut rusak. Dengan min 2, producer mendapat error dan bisa mencoba lagi. Itu menukar ketersediaan dengan keamanan data." },
        `<p>Siapa yang tahu broker mana leader partition mana? Dulu catatan cluster disimpan di layanan terpisah bernama ZooKeeper. Sekarang Kafka mengurusnya sendiri lewat beberapa <i>controller</i> yang sepakat di antara mereka, disebut <b>KRaft</b>. Sejak Apache Kafka 4.0, mode ZooKeeper dihapus, jadi panduan lama yang menyalakan ZooKeeper tidak berlaku untuk versi itu. Buatmu sebagai data engineer, KRaft berarti satu layanan lebih sedikit yang dijalankan dan dipantau, dan istilah <i>controller quorum</i> (kelompok controller yang harus mayoritas hidup) yang perlu kamu kenali di berkas pengaturan.</p>`,
      ],
      cek: {
        q: "Topic replication factor 3, <code>min.insync.replicas</code> diubah menjadi 2, producer <code>acks=all</code>. Dua broker mati. Apa yang dialami producer?",
        opsi: [
          { t: "Tulisan ditolak sampai ISR pulih", benar: true, kenapa: "ISR tinggal 1, kurang dari 2, sehingga Kafka menolak daripada menerima pesan yang hanya ada satu salinannya." },
          { t: "Tulisan diterima oleh leader yang tersisa", kenapa: "Itu yang terjadi dengan min.insync.replicas bawaan 1." },
          { t: "Pesan dibuang diam-diam oleh broker", kenapa: "Producer mendapat error, bukan keberhasilan palsu." },
        ],
      },
      latihan: ["adv-07-13", "adv-07-14"],
    },
    {
      title: "Kirim ulang tanpa dobel, dan semua-atau-tidak",
      topik: "enable.idempotence, idempotent producer, transaksi, isolation.level",
      isi: [
        `<p>Producer mengirim, broker menyimpan, tetapi balasannya hilang di jalan. Producer mengirim lagi. Tanpa penjagaan, pesan yang sama tersimpan dua kali. <b>Idempotent producer</b> (<code>enable.idempotence=true</code>, bawaannya) memberi nomor urut pada kiriman sehingga broker membuang yang sudah diterima. Ini membutuhkan <code>acks=all</code>, dan urutan tetap terjaga dengan <code>max.in.flight.requests.per.connection</code> bawaan 5.</p>
<p>Yang dijaga hanya pengulangan oleh producer itu sendiri. Program yang dimulai ulang lalu mengirim ulang datanya tetap membuat dobel.</p>
<h3>Transaksi</h3>
<p>Kadang satu langkah menulis beberapa pesan yang harus muncul bersama: "stok dikurangi" dan "pesanan siap dikemas", sekaligus posisi baca yang sudah diolah. <b>Transaksi Kafka</b> membungkus semuanya.</p>`,
        { lang: "file", filename: "transaksi.java", code: `producer.initTransactions();          // sekali, butuh transactional.id
while (jalan) {
    var batch = consumer.poll(Duration.ofSeconds(1));
    producer.beginTransaction();
    for (var r : batch) {
        producer.send(new ProducerRecord<>("stok", r.key(), olah(r.value())));
    }
    producer.sendOffsetsToTransaction(posisi(batch), consumer.groupMetadata());
    producer.commitTransaction();     // pesan dan posisi muncul bersama
}`, note: "Contoh untuk dibaca. <code>transactional.id</code> yang sama dipakai untuk menolak salinan program lama yang masih hidup, supaya tidak dua-duanya menulis. Istilahnya <i>fencing</i>. Consumer hilir harus memakai <code>isolation.level=read_committed</code>; bawaannya <code>read_uncommitted</code>, yang ikut membaca pesan dari transaksi yang batal." },
        `<p>Transaksi menjamin tepat sekali <b>dari Kafka ke Kafka</b>. Menulis ke database atau mengirim email di tengahnya tidak ikut batal. Untuk tujuan di luar Kafka, andalkan consumer yang idempoten.</p>`,
      ],
      cek: {
        q: "Producer transaksi membatalkan transaksinya. Consumer hilir memakai pengaturan bawaan. Apa yang ia lihat?",
        opsi: [
          { t: "Pesan dari transaksi batal itu ikut terbaca", benar: true, kenapa: "Bawaan read_uncommitted. Untuk hanya membaca yang sudah commit, set read_committed." },
          { t: "Hanya pesan yang sudah commit", kenapa: "Itu perilaku read_committed, bukan bawaan." },
          { t: "Consumer berhenti dengan error", kenapa: "Pesan batal tidak membuat consumer gagal." },
        ],
      },
      latihan: ["adv-07-15"],
    },
    {
      title: "Gudang tertinggal semakin jauh",
      topik: "consumer lag, commit offset, max.poll.records",
      isi: [
        `<p>Dashboard menunjukkan pesanan di layar gudang tertinggal 20 menit. <b>Consumer lag</b> adalah jarak antara offset terakhir di partition (log end offset) dan offset yang sudah di-commit group. Alat <code>kafka-consumer-groups.sh --describe</code> menampilkannya per partition, di kolom <code>CURRENT-OFFSET</code> (offset yang sudah di-commit), <code>LOG-END-OFFSET</code> (offset terakhir), dan <code>LAG</code> (selisihnya).</p>
<p>Angka consumer lag sesaat kurang berarti. Yang penting arahnya dari waktu ke waktu.</p>`,
        { lang: "py", code: `masuk = [200, 200, 900, 900, 900, 200, 200, 200]   # pesan per menit
sanggup = 400
lag = 0
for menit, n in enumerate(masuk, 1):
    lag = max(0, lag + n - sanggup)
    print(menit, "masuk", n, "lag", lag)`,
          note: "Lonjakan tiga menit menimbun 1.500 pesan, lalu terkuras pelan: setelah lonjakan consumer hanya mengejar 200 per menit. Lag yang naik lalu turun itu wajar; yang terus naik berarti consumer tidak akan pernah mengejar." },
        `<div class="tw"><table class="t"><tr><th>Penyebab</th><th>Tindakan</th></tr>
<tr><td>Olahan per pesan lambat (menulis satu baris per panggilan)</td><td>Tulis per batch; <code>max.poll.records</code> bawaannya 500 per pengambilan</td></tr>
<tr><td>Consumer lebih sedikit daripada partition</td><td>Tambah consumer; lebih dari jumlah partition tidak berguna</td></tr>
<tr><td>Satu partition saja yang menumpuk</td><td>Periksa kunci yang ketimpang atau pesan yang gagal berulang</td></tr>
<tr><td>Sistem tujuan lambat</td><td>Perbaiki tujuannya; menambah consumer malah menambah beban</td></tr></table></div>
<h3>Kapan offset di-commit</h3>
<p><b>Commit offset</b> berarti menyimpan posisi baca group. Commit offset yang terlalu awal bisa melewatkan pesan saat program mati; yang terlalu lambat membuat pesan diolah ulang. Bawaannya otomatis tiap 5 detik (<code>enable.auto.commit=true</code>). Untuk pipeline data, banyak tim mematikannya dan memanggil <code>commitSync()</code> sesudah batch benar-benar tertulis, supaya lag yang terlihat jujur dan tidak ada pesan terlewat saat program mati.</p>`,
      ],
      cek: {
        q: "Topic punya 6 partition, group gudang 6 consumer, lag terus naik karena database tujuan lambat. Seseorang menambah 6 consumer. Hasilnya?",
        opsi: [
          { t: "Consumer tambahan menganggur, lag tetap", benar: true, kenapa: "Satu partition hanya dibaca satu consumer dalam group, dan sumbat sebenarnya di database." },
          { t: "Kecepatan menjadi dua kali lipat", kenapa: "Tidak ada partition tersisa untuk consumer baru." },
          { t: "Kafka otomatis membelah partition", kenapa: "Jumlah partition tidak berubah sendiri." },
        ],
      },
      latihan: ["adv-07-16"],
    },
    {
      title: "Consumer terus dikeluarkan dan group mengatur ulang",
      topik: "rebalance, max.poll.interval.ms, static membership, group.protocol",
      isi: [
        `<p>Log consumer penuh pesan "rebalancing" dan lag naik turun. <b>Rebalance</b> adalah pembagian ulang partition saat anggota group bertambah, berkurang, atau dianggap mati. Selama pembagian, sebagian atau seluruh consumer berhenti membaca.</p>
<p>Penyebab yang sering: batch terlalu lama diolah. Kalau jarak antara dua panggilan <code>poll()</code> melebihi <code>max.poll.interval.ms</code> (bawaannya 5 menit), consumer dianggap macet dan partitionnya dipindah. Consumer itu lalu kembali, dan terjadi rebalance lagi.</p>`,
        { lang: "py", code: `batas_detik = 300
for jumlah, per_pesan in [(500, 0.2), (500, 0.8), (100, 0.8)]:
    lama = jumlah * per_pesan
    print(jumlah, "pesan x", per_pesan, "detik =", lama, "->", "dikeluarkan" if lama > batas_detik else "aman")`,
          note: "500 pesan dengan 0,8 detik per pesan butuh 400 detik, melewati batas 300. Menurunkan <code>max.poll.records</code> menjadi 100 menyelesaikannya tanpa menaikkan batas." },
        `<p>Cara mengurangi gangguan rebalance:</p>
<ul><li>Turunkan <code>max.poll.records</code> atau percepat olahannya.</li>
<li><b>Static membership</b>: beri <code>group.instance.id</code> tetap, sehingga restart yang selesai sebelum batas waktu sesinya habis tidak memicu pembagian ulang.</li>
<li>Pembagian bertahap, yang tidak menghentikan semua: assignor <code>CooperativeStickyAssignor</code> pada protokol lama, atau protokol baru dengan <code>group.protocol=consumer</code> (pembagian diatur server). Bawaan <code>group.protocol</code> masih <code>classic</code>.</li></ul>
<p>Siapa pun yang menerima partition baru mulai dari offset yang sudah di-commit. Pesan yang sudah diolah tetapi belum di-commit akan diolah lagi, jadi idempoten tetap perlu.</p>`,
      ],
      cek: {
        q: "Pengaturan bawaan. Satu batch 500 pesan butuh 7 menit diolah. Apa yang terjadi?",
        opsi: [
          { t: "Consumer dianggap macet, group rebalance", benar: true, kenapa: "Jarak antar poll melewati max.poll.interval.ms bawaan 5 menit." },
          { t: "Kafka menunggu sampai batch selesai", kenapa: "Batas 5 menit memang untuk tidak menunggu selamanya." },
          { t: "Pesan sisanya otomatis masuk dead letter", kenapa: "Consumer biasa tidak punya dead letter otomatis; partitionnya hanya pindah." },
        ],
      },
      latihan: ["adv-07-17"],
    },
    {
      title: "Disimpan seminggu, atau satu nilai terakhir selamanya?",
      topik: "retention, cleanup.policy, log compaction",
      isi: [
        `<p>Disk broker ada batasnya. Topic punya <code>cleanup.policy</code>. Bawaannya <code>delete</code>: pesan yang lebih tua dari <b>retention</b> (<code>retention.ms</code>, bawaannya 7 hari) dibuang, sudah dibaca atau belum. Pilihan <code>compact</code> menjalankan <b>log compaction</b>: yang disisakan paling sedikit pesan terakhir untuk setiap kunci. Keduanya boleh digabung (<code>compact,delete</code>).</p>`,
        { lang: "py", code: `log = [(0, 104488, "processing"), (1, 104494, "processing"), (2, 104488, "completed"),
       (3, 104488, "returned"), (4, 104494, None)]

terakhir = {kunci: offset for offset, kunci, _ in log}
padat = [(o, k, v) for o, k, v in log if o == terakhir[k]]
print("sesudah dipadatkan:", padat)
print("sesudah tombstone dibuang:", [p for p in padat if p[2] is not None])`,
          note: "Offset tidak berubah (3 dan 4 tetap), hanya ada lubang di antaranya. Urutan juga tidak berubah. Compaction nyata dikerjakan di belakang layar pada bagian log yang lebih lama, jadi pesan baru belum langsung terpadatkan." },
        `<div class="tw"><table class="t"><tr><th>Topic berisi</th><th>Pilih</th><th>Alasan</th></tr>
<tr><td>Klik situs</td><td><code>delete</code></td><td>Setiap kejadian berarti, yang lama tidak diperlukan</td></tr>
<tr><td>Isi terbaru tiap pelanggan</td><td><code>compact</code></td><td>Penerima baru bisa membangun keadaan lengkap dari awal</td></tr>
<tr><td>Perubahan pesanan untuk diaudit</td><td><code>delete</code> dengan retention panjang, atau simpan ke data lake</td><td>Compaction membuang riwayat</td></tr></table></div>`,
      ],
      cek: {
        q: "Auditor ingin melihat semua perubahan status tiap pesanan selama setahun. Topic-nya memakai <code>compact</code>. Cukupkah?",
        opsi: [
          { t: "Tidak, nilai lama per kunci dibuang", benar: true, kenapa: "Compaction hanya menjamin nilai terakhir. Riwayat harus disimpan di tempat lain." },
          { t: "Ya, compaction menyimpan semua versi", kenapa: "Membuang versi lama justru tujuan compaction." },
          { t: "Ya, asal replication factor 3", kenapa: "Salinan mencegah hilang karena broker mati, bukan karena compaction." },
        ],
      },
      latihan: ["adv-07-18"],
    },
    {
      title: "Hitung langsung dari alirannya: pakai apa?",
      topik: "Kafka Streams, ksqlDB, Flink, stateful",
      isi: [
        `<p>Manajer gudang minta angka langsung: berapa pesanan menunggu dikemas per kota. Meneruskan pesan saja tidak cukup: program harus <b>mengingat</b> hitungan sebelumnya. Olahan yang mengingat disebut <b>stateful</b> (berkeadaan), dan yang diingat disebut <i>state</i>. Ciri stateful: hasil untuk satu pesan bergantung pada pesan-pesan sebelumnya. Menyaring atau mengganti nama kolom tidak perlu ingatan (<i>stateless</i>).</p>
<p>Tiga pilihan yang sering disebut:</p>`,
        { lang: "file", filename: "Hitung.java", code: `KStream<String, Pesanan> pesanan = builder.stream("toko.pesanan");
pesanan.filter((id, p) -> p.status().equals("processing"))
       .groupBy((id, p) -> p.kota())
       .count()
       .toStream()
       .to("toko.antrean-per-kota");`, note: "<b>Kafka Streams</b>: pustaka Java yang menjadi bagian dari programmu. State disimpan lokal dan dicadangkan ke topic <i>changelog</i> di Kafka. Jaminan bawaannya <code>at_least_once</code>; <code>processing.guarantee=exactly_once_v2</code> untuk tepat sekali. Potongan ini disederhanakan." },
        { lang: "file", filename: "hitung.sql", code: `CREATE STREAM pesanan (order_id BIGINT, kota VARCHAR, status VARCHAR)
  WITH (KAFKA_TOPIC = 'toko.pesanan', VALUE_FORMAT = 'JSON');

CREATE TABLE antrean AS
  SELECT kota, COUNT(*) AS jumlah
  FROM pesanan
  WHERE status = 'processing'
  GROUP BY kota
  EMIT CHANGES;`, note: "<b>ksqlDB</b>: menulis olahan aliran dengan SQL. Query dengan <code>EMIT CHANGES</code> terus mengirim pembaruan (push query); query biasa mengambil nilai sekarang lalu selesai (pull query)." },
        `<div class="tw"><table class="t"><tr><th></th><th>Kafka Streams</th><th>ksqlDB</th><th>Apache Flink</th></tr>
<tr><td>Bentuk</td><td>Pustaka Java di aplikasimu</td><td>Server tersendiri, SQL</td><td>Cluster pengolah tersendiri, SQL, Java, Python</td></tr>
<tr><td>Sumber dan tujuan</td><td>Kafka</td><td>Kafka</td><td>Banyak jenis, termasuk Kafka</td></tr>
<tr><td>Cocok</td><td>Layanan aplikasi yang sudah Java</td><td>Olahan sederhana oleh orang SQL</td><td>State besar, window rumit, banyak sumber</td></tr></table></div>
<p>Confluent sendiri sekarang menyarankan Flink untuk pekerjaan baru, sementara ksqlDB tetap didukung untuk aplikasi yang sudah ada. Spark Structured Streaming dari <a href="#cloud-07">bab PySpark</a> juga pilihan yang sah kalau tim sudah memakai Spark.</p>`,
      ],
      cek: {
        q: "Tim data terbiasa SQL, sumbernya Kafka dan beberapa sistem lain, state-nya besar. Mana yang paling masuk akal untuk dibangun baru?",
        opsi: [
          { t: "Apache Flink", benar: true, kenapa: "Mendukung SQL, banyak sumber, dan dirancang untuk state besar." },
          { t: "Kafka Streams", kenapa: "Ditulis dalam Java dan bekerja di sekitar Kafka saja." },
          { t: "Consumer Python biasa dengan dict", kenapa: "State di dict hilang saat program mati dan tidak bisa dibagi." },
        ],
      },
      latihan: ["adv-07-19"],
    },
    {
      title: "Klik tanpa nama kota: gabungkan dengan tabel pelanggan",
      topik: "stream-table join, KStream, KTable, checkpoint, watermark",
      isi: [
        `<p>Aliran klik hanya membawa <code>customer_id</code>. Untuk tahu kotanya, setiap klik dicocokkan dengan data pelanggan terbaru. Ini <b>stream-table join</b>: aliran kejadian (stream) digabung dengan tabel yang berisi nilai terakhir per kunci. Di Kafka Streams keduanya bernama <code>KStream</code> dan <code>KTable</code>.</p>
<p>Hanya kejadian di sisi stream yang menghasilkan keluaran. Perubahan di tabel memperbarui ingatan, dan baru berpengaruh pada kejadian sesudahnya.</p>`,
        { lang: "py", code: `peristiwa = [("pelanggan", 322, "Medan"), ("klik", 322, "/produk/TK-10329"),
             ("pelanggan", 322, "Surabaya"), ("klik", 322, "/cari"), ("klik", 999, "/")]
tabel = {}
for jenis, kunci, isi in peristiwa:
    if jenis == "pelanggan":
        tabel[kunci] = isi
    else:
        print(kunci, isi, "->", tabel.get(kunci, "(belum dikenal)"))`,
          note: "Klik pertama mendapat Medan dan tidak diubah lagi walau pelanggannya pindah. Kunci yang belum ada di tabel keluar kosong pada left join, dan hilang pada inner join." },
        `<p>Di Kafka Streams, kedua topic harus <i>co-partitioned</i>: kunci sama dan jumlah partition sama, supaya pelanggan 322 dan kliknya diolah di tempat yang sama.</p>
<h3>Ingatan yang selamat dari crash: checkpoint</h3>
<p>Tabel di memori hilang saat program mati. Flink menyimpan <b>checkpoint</b>: potret state beserta posisi baca yang diambil berkala. Setelah gagal, ia memulai dari potret terakhir dan membaca ulang dari posisi itu. Di Flink, checkpointing mati secara bawaan dan harus dinyalakan, misalnya <code>env.enableCheckpointing(60000)</code> (tiap 60 detik). <i>Savepoint</i> adalah potret yang kamu picu sendiri, misalnya sebelum memperbarui program.</p>
<h3>Menutup window: watermark</h3>
<p>Watermark dari <a href="#adv-01">bab Streaming</a> tetap berlaku: tanda waktu yang mengalir bersama data untuk menyatakan "kejadian sampai jam segini sudah dianggap lengkap". Kalau satu operator membaca beberapa partition, watermark-nya mengikuti yang <b>paling lambat</b>. Satu partition yang sepi bisa menahan semua window; Flink menyediakan pengaturan untuk menandainya menganggur (<code>withIdleness</code>).</p>`,
      ],
      cek: {
        q: "Job Flink dijalankan dengan pengaturan bawaan, tanpa mengaktifkan checkpoint, menghitung total per jam. Job mati lalu hidup lagi. Apa risikonya?",
        opsi: [
          { t: "State hitungan yang sedang berjalan hilang", benar: true, kenapa: "Tanpa checkpoint tidak ada potret state untuk dipulihkan." },
          { t: "Tidak ada, state otomatis dipulihkan", kenapa: "Checkpointing mati secara bawaan, jadi tidak ada yang dipulihkan." },
          { t: "Topic Kafka-nya ikut terhapus", kenapa: "Data di Kafka tidak bergantung pada job pembacanya." },
        ],
      },
      latihan: ["adv-07-20"],
    },
    {
      title: "Satu langkah lambat, semuanya ikut lambat",
      topik: "backpressure, busyTimeMsPerSecond",
      isi: [
        `<p>Job klik membaca cepat, tetapi langkah penulisan ke database hanya sanggup sebagian. Antrean di antaranya ada batasnya. Saat penuh, langkah sebelumnya harus menunggu, lalu langkah sebelum itu, sampai pembacaan Kafka melambat. Ini <b>backpressure</b> (tekanan balik). Ia melindungi memori, dan gejalanya terlihat sebagai lag di Kafka.</p>`,
        { lang: "py", code: `kapasitas, antre = 100, 0
for detik in range(1, 7):
    ambil = min(80, kapasitas - antre)   # pembaca berhenti kalau antrean penuh
    antre += ambil
    antre -= min(30, antre)              # penulis hanya sanggup 30
    print(detik, "baca", ambil, "antre", antre)`,
          note: "Detik pertama pembaca bebas, detik kedua sudah dibatasi sisa tempat, lalu ia dipaksa turun ke 30 per detik, secepat penulis. Sisanya menumpuk di Kafka sebagai lag, bukan di memori program." },
        `<p>Mencari penyumbatnya: di Flink setiap bagian tugas melaporkan <code>backPressuredTimeMsPerSecond</code>, <code>busyTimeMsPerSecond</code>, dan <code>idleTimeMsPerSecond</code>, yang berjumlah sekitar 1.000 milidetik. Telusuri dari sumber ke tujuan. Tugas-tugas sebelum penyumbat berstatus <b>tertekan</b>, karena menunggu yang sesudahnya. Tugas pertama sesudah mereka yang berstatus <b>sibuk</b> adalah penyumbatnya. Memperbesar antrean hanya menunda; percepat langkah lambat, tambah paralelismenya, atau perbaiki sistem tujuan.</p>`,
      ],
      cek: {
        q: "Tugas A dan B hampir selalu tertekan, tugas C hampir 100% sibuk, urutannya A, B, C. Di mana penyumbatnya?",
        opsi: [
          { t: "Di tugas C", benar: true, kenapa: "C sibuk terus dan membuat yang di hulu menunggu." },
          { t: "Di tugas A", kenapa: "A tertekan, artinya ia menunggu hilirnya, bukan sumber masalah." },
          { t: "Di broker Kafka", kenapa: "Broker tidak muncul sebagai penyumbat di sini; yang sibuk adalah C." },
        ],
      },
      latihan: ["adv-07-21"],
    },
    {
      title: "Kantor memakai Azure. Perlukah memasang Kafka?",
      topik: "Event Hubs",
      isi: [
        `<p>Perusahaan di Azure sering tidak ingin mengurus broker sendiri. <b>Azure Event Hubs</b> menyediakan titik sambung yang berbicara protokol Kafka, sehingga producer dan consumer Kafka yang sudah ada cukup diganti pengaturannya.</p>
<div class="tw"><table class="t"><tr><th>Kafka</th><th>Event Hubs</th></tr>
<tr><td>Cluster</td><td>Namespace</td></tr><tr><td>Topic</td><td>Event hub</td></tr><tr><td>Partition</td><td>Partition</td></tr><tr><td>Consumer group</td><td>Consumer group</td></tr></table></div>`,
        { lang: "file", filename: "client.properties", code: `bootstrap.servers=NAMESPACE.servicebus.windows.net:9093
security.protocol=SASL_SSL
sasl.mechanism=OAUTHBEARER`, note: "Potongan untuk dibaca. Pilihan lain <code>sasl.mechanism=PLAIN</code> dengan nama pengguna <code>$ConnectionString</code>. Pengaturan login OAuth selengkapnya ada di dokumentasi Azure; kata sandi jangan disimpan di berkas yang ikut ke Git." },
        `<p>Batasan yang perlu dicek sebelum memilih (dibaca 28 Desember 2026, berubah dari waktu ke waktu):</p>
<ul><li>Titik sambung Kafka tersedia di paket Standard, Premium, dan Dedicated, tidak di Basic.</li>
<li>Paket Standard: paling banyak 32 partition per event hub dan retention paling lama 7 hari; Premium dan Dedicated sampai 90 hari.</li>
<li>Transaksi Kafka dan Kafka Streams berstatus <i>public preview</i> (belum rilis penuh) di Premium dan Dedicated. Paket Standard tidak disebut di sana.</li></ul>
<p>Event Hubs bukan cluster Kafka milikmu. Kalau kamu butuh semua fitur dan pengaturan Kafka, jalankan Kafka sungguhan atau layanan Kafka terkelola.</p>`,
      ],
      cek: {
        q: "Program Kafka lama memakai transaksi, dan kantor ingin pindah ke Event Hubs paket Standard. Apa yang harus disampaikan?",
        opsi: [
          { t: "Transaksi perlu diperiksa, di Standard belum ada", benar: true, kenapa: "Dokumentasi menyebut transaksi Kafka masih public preview di Premium dan Dedicated." },
          { t: "Aman, semua fitur Kafka tersedia", kenapa: "Protokolnya cocok, tetapi tidak semua fitur tersedia di semua paket." },
          { t: "Mustahil, Event Hubs tidak bicara Kafka", kenapa: "Event Hubs menyediakan titik sambung Kafka mulai paket Standard." },
        ],
      },
      latihan: ["adv-07-22"],
    },
  ],
  perintah: [
    { kelompok: "Debezium dan database", bentuk: "wal_level = logical", arti: "Pengaturan PostgreSQL supaya perubahan bisa dibaca dari WAL.", lain: true },
    { bentuk: "ALTER TABLE tabel REPLICA IDENTITY FULL", arti: "Supaya before berisi seluruh kolom lama. WAL membesar.", lain: true },
    { bentuk: "snapshot.mode=initial | no_data | when_needed", arti: "Kapan tabel dibaca seluruhnya. Bawaan initial.", lain: true },
    { bentuk: "tombstones.on.delete=true", arti: "Mengirim pesan kosong sesudah penghapusan.", lain: true },
    { bentuk: "transforms.outbox.type=io.debezium.transforms.outbox.EventRouter", arti: "Meneruskan baris tabel outbox sebagai peristiwa.", lain: true },
    { kelompok: "Kafka Connect", bentuk: "POST /connectors  {\"name\": ..., \"config\": {...}}", arti: "Mendaftarkan connector lewat REST (port bawaan 8083).", lain: true },
    { bentuk: "errors.tolerance=all\nerrors.deadletterqueue.topic.name=nama.dlq", arti: "Lewati pesan rusak dan simpan ke DLQ (sink connector). Tanpa DLQ, hilang.", lain: true },
    { kelompok: "Producer, topic, consumer", bentuk: "acks=all\nenable.idempotence=true", arti: "Tunggu semua ISR, dan buang kiriman ulang producer. Keduanya bawaan.", lain: true },
    { bentuk: "min.insync.replicas=2", arti: "Tolak tulisan acks=all kalau salinan aktif kurang dari 2. Bawaan 1.", lain: true },
    { bentuk: "transactional.id=nama\nisolation.level=read_committed", arti: "Transaksi di producer, dan consumer hanya membaca yang commit.", lain: true },
    { bentuk: "enable.auto.commit=false\nconsumer.commitSync()", arti: "Commit offset sendiri sesudah data tertulis.", lain: true },
    { bentuk: "max.poll.records / max.poll.interval.ms", arti: "Banyak pesan per poll (500) dan jarak poll maksimum (5 menit).", lain: true },
    { bentuk: "group.instance.id=nama-tetap\ngroup.protocol=consumer", arti: "Static membership, dan protokol rebalance baru.", lain: true },
    { bentuk: "kafka-consumer-groups.sh --bootstrap-server x:9092 --describe --group g", arti: "Melihat offset dan lag per partition.", lain: true },
    { bentuk: "cleanup.policy=delete | compact\nretention.ms=604800000", arti: "Buang menurut umur, atau sisakan nilai terakhir per kunci.", lain: true },
    { kelompok: "Skema dan stream processing", bentuk: "PUT /config/{subject}  {\"compatibility\": \"BACKWARD\"}", arti: "Mengatur aturan kompatibilitas sebuah subject.", lain: true },
    { bentuk: "processing.guarantee=exactly_once_v2", arti: "Tepat sekali di Kafka Streams. Bawaan at_least_once.", lain: true },
    { bentuk: "CREATE TABLE t AS SELECT k, COUNT(*) FROM s GROUP BY k EMIT CHANGES", arti: "Tabel yang terus diperbarui di ksqlDB.", lain: true },
    { bentuk: "env.enableCheckpointing(60000)", arti: "Menyalakan checkpoint Flink tiap 60 detik.", lain: true },
    { bentuk: "bootstrap.servers=NS.servicebus.windows.net:9093\nsecurity.protocol=SASL_SSL", arti: "Menyambung program Kafka ke Event Hubs.", lain: true },
  ],
  tsql: [],
  summary: [
    "CDC berbasis log menangkap penghapusan dan setiap perubahan; Debezium mengirim before, after, dan op.",
    "Snapshot mengisi data lama; replication slot menahan WAL dan harus dipantau.",
    "Consumer harus idempoten dan siap menerima tombstone.",
    "Kafka Connect menjalankan source dan sink connector; pesan rusak ke dead letter queue.",
    "Schema registry menjaga bentuk pesan: BACKWARD bawaan, FULL paling longgar untuk urutan upgrade.",
    "Urutan hanya dijamin per partition, jadi pilih kunci pesan dengan sengaja.",
    "acks=all, min.insync.replicas=2, dan replication factor 3 untuk data penting.",
    "Lag, rebalance, retention, dan compaction adalah urusan harian.",
    "State butuh checkpoint; backpressure menunjukkan langkah yang lambat.",
  ],
  jebakan: [
    "before bisa tidak lengkap: REPLICA IDENTITY bawaan hanya mencatat kunci utama.",
    "Menambah partition memindahkan kunci dan memecah urutan.",
    "errors.tolerance=all tanpa DLQ membuang pesan diam-diam.",
    "Transaksi Kafka tidak mencakup database atau email.",
    "Checkpoint Flink mati secara bawaan.",
  ],
  sumber: [
    { judul: "Debezium: PostgreSQL connector", url: "https://debezium.io/documentation/reference/stable/connectors/postgresql.html" },
    { judul: "Debezium: Outbox Event Router", url: "https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html" },
    { judul: "Apache Kafka: design (log compaction, replikasi)", url: "https://github.com/apache/kafka/blob/trunk/docs/design/design.md" },
    { judul: "Confluent: schema evolution and compatibility", url: "https://docs.confluent.io/platform/current/schema-registry/fundamentals/schema-evolution.html" },
    { judul: "Apache Flink: documentation", url: "https://nightlies.apache.org/flink/flink-docs-stable/" },
    { judul: "Azure Event Hubs for Apache Kafka", url: "https://learn.microsoft.com/en-us/azure/event-hubs/azure-event-hubs-apache-kafka-overview" },
  ],
  drills,
};
