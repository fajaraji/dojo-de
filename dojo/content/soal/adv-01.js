// Soal bab adv-01. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const KAFKA_PARTITION = `def _murmur2(data):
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

export const drills = [
    {
      id: "adv-01-01", kind: "choice",
      prompt: "Kebutuhan mana yang paling membutuhkan streaming, bukan batch?",
      options: [
        "Laporan omzet bulanan untuk direksi",
        "Menahan pembayaran mencurigakan sebelum barang dikirim",
        "Memuat ulang seluruh data pelanggan setiap malam",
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
        "Event satu pelanggan terbaca urut, tetapi urutan antar partition tidak dijamin.",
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
        "Paling banyak 3 consumer yang mendapat partition.",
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
      prompt: "Buat topic <code>web-events</code> dengan 3 partition, lalu tampilkan rinciannya dengan <code>--describe</code>. Tempel seluruh keluarannya.",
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
    {
      id: "adv-01-17", kind: "choice",
      prompt: "Consumer dengan group baru dinyalakan memakai pengaturan bawaan. Topic sudah berisi ribuan event, tetapi tidak ada yang terbaca. Sebab yang paling mungkin?",
      options: [
        "auto.offset.reset bawaannya latest, jadi ia mulai dari ujung",
        "Event lama sudah dihapus begitu group lain membacanya",
        "Group baru hanya boleh membaca satu partition pertama",
        "enable.auto.commit bawaannya false sehingga ia menunggu",
      ],
      answer: 0,
      why: "Tanpa offset tersimpan, consumer memakai auto.offset.reset, yang bawaannya latest. Membaca tidak menghapus event, group baru boleh mendapat semua partition, dan enable.auto.commit bawaannya true.",
      hint: "Group baru belum punya pembatas.",
    },
    {
      id: "adv-01-18", kind: "number",
      prompt: "Event 30 Oktober 2025 di <code>/data/raw/web_events.csv</code> ada di sebuah topic. Group baru dinyalakan dengan <code>auto.offset.reset=earliest</code>. Berapa event yang akan ia baca kalau topic hanya berisi event tanggal itu?",
      answerPy: `import csv

n = 0
with open("/data/raw/web_events.csv", encoding="utf-8", newline="") as f:
    for e in csv.DictReader(f):
        if e["event_ts"].startswith("2025-10-30"):
            n += 1
print(n)`,
      why: "earliest membaca dari offset tertua yang masih ada, jadi semua 365 event hari itu. Dengan latest, group baru tidak membaca satu pun event lama.",
      hint: "Hitung baris yang event_ts-nya diawali 2025-10-30.",
    },
    {
      id: "adv-01-19", kind: "number",
      prompt: "Program pengolah sudah melihat event time terbesar 02:41:30, dengan toleransi keterlambatan 3 menit. Watermark-nya pukul 02:38:30. Dari window tumbling 5 menit mulai 02:30, 02:35, dan 02:40, berapa window yang sudah ditutup?",
      answerPy: `print(sum(1 for akhir in [35, 40, 45] if 38.5 >= akhir))`,
      why: "Hanya window 02:30 sampai 02:35 yang akhirnya sudah dilewati watermark 02:38:30. Window 02:35 berakhir 02:40 dan masih terbuka.",
      hint: "Sebuah window ditutup kalau watermark sudah mencapai jam akhirnya.",
    },
    {
      id: "adv-01-20", kind: "explain",
      prompt: "Jelaskan dengan kalimatmu sendiri apa itu watermark di pengolahan stream, dan apa untung rugi memperbesar toleransi keterlambatan.",
      model: "Watermark adalah perkiraan program pengolah bahwa event sampai jam kejadian tertentu sudah datang semua, biasanya event time terbesar yang sudah dilihat dikurangi toleransi. Begitu watermark melewati akhir sebuah window, window itu ditutup. Toleransi yang lebih besar membuat lebih banyak event terlambat masih terhitung, tetapi hasil window baru final lebih lambat dan program harus menyimpan lebih banyak window yang belum ditutup.",
      hint: "Kapan sebuah window boleh dianggap selesai?",
    },
  ];
