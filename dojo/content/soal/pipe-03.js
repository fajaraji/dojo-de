// Soal bab pipe-03. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.

export const RINGKAS = `def ringkas_pesanan(pesanan, mulai, selesai):
    hasil = {}
    for p in pesanan:
        if mulai <= p["order_ts"] < selesai:
            hasil[p["status"]] = hasil.get(p["status"], 0) + 1
    return hasil
`;

const TUGAS_RAPUH = `def buat_tugas_rapuh(gagal_berapa_kali):
    catatan = {"panggilan": 0}
    def tugas():
        catatan["panggilan"] = catatan["panggilan"] + 1
        if catatan["panggilan"] <= gagal_berapa_kali:
            raise ConnectionError("database belum siap")
        return 18
    return tugas
`;

export const drills = [
    {
      id: "pipe-03-01", kind: "choice",
      prompt: "Pipeline TokoKita dijalankan dengan cron setiap pukul 01:00: <code>ambil.py</code>, lalu <code>olah.py</code>, lalu <code>muat.py</code>. Apa yang <b>tidak</b> bisa dilakukan cron sendiri?",
      options: [
        "Menjalankan perintah setiap hari pukul 01:00 tanpa disuruh",
        "Menunggu olah.py berhasil, baru muat.py, serta mengulang yang gagal",
        "Menjalankan perintah setiap awal jam, termasuk saat tengah malam",
        "Menjalankan perintah hanya pada hari Minggu, pukul 01:00 pagi",
      ],
      answer: 1,
      why: "Cron hanya tahu waktu. Urutan antarlangkah, menunggu langkah sebelumnya berhasil, retry, dan riwayat run adalah tugas orchestrator seperti Airflow.",
      hint: "Tiga pilihan lain hanya soal jam.",
    },
    {
      id: "pipe-03-02", kind: "choice",
      prompt: "Di Airflow 3 dengan pengaturan bawaan, DAG memakai <code>schedule=\"@daily\"</code>. Untuk run tengah malam 31 Oktober 2025, apa nilai <code>data_interval_start</code> dan <code>data_interval_end</code>?",
      options: [
        "30 Oktober 00:00 dan 31 Oktober 00:00",
        "Keduanya 31 Oktober 00:00",
        "31 Oktober 00:00 dan 1 November 00:00",
        "Keduanya kosong",
      ],
      answer: 1,
      why: "Teks cron di <code>schedule</code> memakai CronTriggerTimetable secara bawaan: setiap run adalah satu titik waktu, jadi awal dan akhir data interval sama dengan waktu jadwalnya. Untuk rentang 30 sampai 31 Oktober, pakai <code>CronDataIntervalTimetable</code>.",
      hint: "Airflow 3 membedakan jadwal \"titik waktu\" dan jadwal \"rentang\". Mana yang dipakai kalau kamu hanya menulis teks cron?",
    },
    {
      id: "pipe-03-03", kind: "py",
      prompt: "Tulis fungsi <code>jendela_harian(run_dibuat)</code> untuk jadwal ber-rentang harian. Masukannya teks waktu run dibuat, misalnya <code>\"2025-10-31 00:00:00\"</code>. Fungsi mengembalikan tuple <code>(mulai, selesai)</code> berisi dua <code>datetime</code>: <code>selesai</code> = waktu run dibuat, <code>mulai</code> = satu hari sebelumnya. Kode pemeriksa akan mencetak hasil untuk dua waktu.",
      start: `import datetime as dt

def jendela_harian(run_dibuat):
    pass
`,
      solution: `import datetime as dt

def jendela_harian(run_dibuat):
    selesai = dt.datetime.fromisoformat(run_dibuat)
    mulai = selesai - dt.timedelta(days=1)
    return mulai, selesai
`,
      check: `for waktu in ["2025-10-31 00:00:00", "2025-11-01 00:00:00"]:
    mulai, selesai = jendela_harian(waktu)
    print(mulai, selesai)`,
      why: "Pada jadwal ber-rentang, run dibuat di akhir rentangnya. Run 31 Oktober 00:00 mengurus 30 Oktober 00:00 sampai 31 Oktober 00:00, dan logical date-nya 30 Oktober.",
      hint: "Ubah teks menjadi datetime dengan <code>dt.datetime.fromisoformat</code>, lalu kurangi <code>dt.timedelta(days=1)</code>.",
    },
    {
      id: "pipe-03-04", kind: "py",
      prompt: "Fungsi <code>ringkas_pesanan(pesanan, mulai, selesai)</code> dari bagian tentang DAG sudah disiapkan. Ia menghitung pesanan per status dengan <code>mulai &lt;= order_ts &lt; selesai</code>. Baca <code>/data/app/orders.csv</code> dengan <code>csv.DictReader</code>, panggil fungsinya untuk data interval 31 Oktober 2025 (<code>\"2025-10-31 00:00:00\"</code> sampai <code>\"2025-11-01 00:00:00\"</code>), lalu cetak satu baris per status dengan format <code>status jumlah</code>, urut abjad menurut status.",
      setup: RINGKAS,
      start: `import csv

with open("/data/app/orders.csv", encoding="utf-8", newline="") as f:
    pesanan = list(csv.DictReader(f))
`,
      solution: `import csv

with open("/data/app/orders.csv", encoding="utf-8", newline="") as f:
    pesanan = list(csv.DictReader(f))

hasil = ringkas_pesanan(pesanan, "2025-10-31 00:00:00", "2025-11-01 00:00:00")
for status in sorted(hasil):
    print(status, hasil[status])
`,
      why: "Ada 17 pesanan pada 31 Oktober: 3 cancelled, 11 processing, 3 shipped. Inilah yang dikerjakan task hitung_ringkasan untuk run ber-logical date 2025-10-31, dan angkanya sama dengan query SQL dengan rentang setengah terbuka yang sama.",
      hint: "Panggil <code>ringkas_pesanan(pesanan, mulai, selesai)</code>, lalu ulangi <code>sorted(hasil)</code>.",
    },
    {
      id: "pipe-03-05", kind: "py",
      prompt: "Simulasikan <code>catchup</code>. Tulis fungsi <code>daftar_run(start_date, sekarang, catchup)</code> untuk jadwal ber-rentang harian. Masukannya dua teks tanggal <code>YYYY-MM-DD</code> dan satu bool. Fungsi mengembalikan list tuple <code>(mulai, selesai)</code> berisi teks tanggal, satu untuk setiap rentang satu hari yang sudah selesai (<code>selesai &lt;= sekarang</code>), dimulai dari <code>start_date</code>. Kalau <code>catchup</code> False, kembalikan list berisi rentang terakhir saja. Kode pemeriksa akan mencetak hasilnya.",
      start: `import datetime as dt

def daftar_run(start_date, sekarang, catchup):
    run = []
    return run
`,
      solution: `import datetime as dt

def daftar_run(start_date, sekarang, catchup):
    mulai = dt.date.fromisoformat(start_date)
    batas = dt.date.fromisoformat(sekarang)
    run = []
    while mulai + dt.timedelta(days=1) <= batas:
        selesai = mulai + dt.timedelta(days=1)
        run.append((str(mulai), str(selesai)))
        mulai = selesai
    if not catchup:
        return run[-1:]
    return run
`,
      check: `semua = daftar_run("2025-10-25", "2025-10-31", True)
print(len(semua))
for r in semua:
    print(r)
print(daftar_run("2025-10-25", "2025-10-31", False))`,
      why: "Dari 25 sampai 31 Oktober ada 6 rentang yang sudah selesai, dari (2025-10-25, 2025-10-26) sampai (2025-10-30, 2025-10-31). Dengan catchup=True Airflow membuat keenam run itu; dengan catchup=False hanya yang terakhir.",
      hint: "Ulangi dengan <code>while</code> selama <code>mulai + 1 hari &lt;= sekarang</code>. <code>run[-1:]</code> mengambil isian terakhir sebagai list.",
    },
    {
      id: "pipe-03-06", kind: "number",
      prompt: "DAG harian ber-rentang (<code>CronDataIntervalTimetable(\"0 0 * * *\")</code>) punya <code>start_date</code> 1 Oktober 2025 dan <code>catchup=True</code>. DAG diaktifkan pada 31 Oktober 2025 pukul 06:00 UTC. Berapa DAG run yang dibuat Airflow? Hitung dengan Python kalau perlu.",
      answerPy: `import datetime as dt
print((dt.date(2025, 10, 31) - dt.date(2025, 10, 1)).days)`,
      why: "Rentang yang sudah selesai adalah 1–2 Oktober sampai 30–31 Oktober: 30 rentang, jadi 30 run. Rentang 31 Oktober–1 November belum selesai pada pukul 06:00, jadi belum dibuat.",
      hint: "Satu run untuk setiap hari yang sudah lewat seluruhnya, dari 1 sampai 30 Oktober.",
    },
    {
      id: "pipe-03-07", kind: "py",
      prompt: "Fungsi <code>muat</code> di bawah menambah baris ringkasan ke list tujuan. Kalau task diulang (retry), barisnya tergandakan. Ubah <code>muat</code> menjadi delete-insert: buang dulu semua baris dengan <code>tanggal</code> yang sama, lalu tambahkan baris baru. Fungsi tetap mengembalikan list baru. Kode pemeriksa memuat 30 Oktober dua kali dan 31 Oktober sekali, lalu mencetak jumlah baris dan total <code>jumlah</code>.",
      start: `def muat(tujuan, tanggal, ringkasan):
    hasil = list(tujuan)
    for status, jumlah in ringkasan.items():
        hasil.append({"tanggal": tanggal, "status": status, "jumlah": jumlah})
    return hasil
`,
      solution: `def muat(tujuan, tanggal, ringkasan):
    hasil = [b for b in tujuan if b["tanggal"] != tanggal]
    for status, jumlah in ringkasan.items():
        hasil.append({"tanggal": tanggal, "status": status, "jumlah": jumlah})
    return hasil
`,
      check: `r30 = {"completed": 1, "processing": 2, "shipped": 15}
r31 = {"cancelled": 3, "processing": 11, "shipped": 3}
tujuan = []
tujuan = muat(tujuan, "2025-10-30", r30)
tujuan = muat(tujuan, "2025-10-30", r30)
tujuan = muat(tujuan, "2025-10-31", r31)
print(len(tujuan), sum(b["jumlah"] for b in tujuan))`,
      why: "Setelah diperbaiki hasilnya 6 baris dan total 35 (18 pesanan 30 Oktober + 17 pesanan 31 Oktober). Kode awal memberi 9 baris dan total 53, karena 30 Oktober termuat dua kali. Delete-insert per data interval membuat pengulangan aman.",
      hint: "Mulai <code>hasil</code> dari baris tujuan yang tanggalnya <b>bukan</b> tanggal yang sedang dimuat, misalnya dengan comprehension.",
    },
    {
      id: "pipe-03-08", kind: "py",
      prompt: "Tulis fungsi <code>jalankan_dengan_retry(tugas, retries)</code> yang meniru retry Airflow: panggil <code>tugas()</code> paling banyak <code>retries + 1</code> kali. Setiap kali gagal, cetak <code>percobaan N gagal: pesan</code> (N mulai dari 1). Begitu berhasil, kembalikan hasilnya. Kalau percobaan terakhir juga gagal, cetak barisnya lalu lempar ulang error-nya. Fungsi <code>buat_tugas_rapuh(k)</code> (sudah disiapkan) membuat tugas yang gagal <code>k</code> kali dengan <code>ConnectionError</code>, lalu mengembalikan 18. Kode pemeriksa mencoba dengan 2 retry dan 1 retry.",
      setup: TUGAS_RAPUH,
      start: `def jalankan_dengan_retry(tugas, retries):
    return tugas()
`,
      solution: `def jalankan_dengan_retry(tugas, retries):
    for n in range(1, retries + 2):
        try:
            return tugas()
        except ConnectionError as e:
            print(f"percobaan {n} gagal: {e}")
            if n == retries + 1:
                raise
`,
      check: `print(jalankan_dengan_retry(buat_tugas_rapuh(2), 2))
try:
    jalankan_dengan_retry(buat_tugas_rapuh(2), 1)
except ConnectionError as e:
    print("gagal total:", e)`,
      why: "Dengan 2 retry, tugas boleh dicoba 3 kali: dua kali gagal, lalu berhasil dengan 18. Dengan 1 retry hanya ada 2 percobaan, keduanya gagal, dan error dilempar ke pemanggil. Di Airflow, keadaan ini membuat task berstatus failed, dan task sesudahnya upstream_failed.",
      hint: "Pakai <code>for n in range(1, retries + 2)</code> dengan <code>try</code>/<code>except</code> di dalamnya. <code>raise</code> tanpa argumen di dalam <code>except</code> melempar ulang error yang sama.",
    },
    {
      id: "pipe-03-09", kind: "choice",
      prompt: "Task <code>ekstrak</code> membaca 2 juta baris pesanan menjadi DataFrame, dan task <code>transformasi</code> membutuhkannya. Cara mana yang benar?",
      options: [
        "Kembalikan DataFrame dari ekstrak supaya dikirim lewat XCom",
        "Simpan DataFrame ke berkas Parquet di penyimpanan bersama, lalu kirim alamat berkasnya lewat XCom",
        "Simpan ke folder sementara di worker, karena semua task pasti jalan di mesin yang sama",
        "Gabungkan semua langkah ke kode di luar fungsi task supaya tidak perlu XCom",
      ],
      answer: 1,
      why: "XCom disimpan di database Airflow dan hanya untuk data kecil, bukan DataFrame. Data besar disimpan di penyimpanan yang bisa dibaca semua worker, dan XCom membawa alamatnya saja. Task bisa jalan di worker berbeda, dan kode di luar task dijalankan setiap kali berkas DAG dibaca.",
      hint: "Ingat untuk apa XCom dirancang, dan di mana nilainya disimpan.",
    },
    {
      id: "pipe-03-10", kind: "choice",
      prompt: "Kamu baru membuat DAG dengan <code>start_date</code> 1 Januari 2024, jadwal harian, tanpa menulis <code>catchup</code>, lalu mengaktifkannya di Airflow 3. Apa yang terjadi?",
      options: [
        "Airflow membuat ratusan run, satu untuk setiap hari sejak 1 Januari 2024",
        "Airflow hanya membuat satu run untuk jadwal terbaru yang sudah lewat",
        "Airflow menolak DAG karena start_date di masa lalu",
        "Tidak ada run sama sekali sampai kamu menjalankan backfill",
      ],
      answer: 1,
      why: "Di Airflow 3, <code>catchup</code> bawaannya False, jadi jadwal yang terlewat tidak dikejar. Periode lama dijalankan dengan sengaja lewat <code>airflow backfill create</code> atau menu Backfill di UI.",
      hint: "Apa nilai bawaan catchup di Airflow 3?",
    },
    {
      id: "pipe-03-11", kind: "paste",
      prompt: "Siapkan folder Airflow di laptop: unduh berkas Compose resmi, buat folder dan <code>.env</code>, lalu tempel keluaran <code>Get-ChildItem</code>.",
      command: `New-Item -ItemType Directory -Path "$HOME\\airflow-latihan" -Force
Set-Location "$HOME\\airflow-latihan"
Invoke-WebRequest -UseBasicParsing -Uri "https://airflow.apache.org/docs/apache-airflow/3.4.0/docker-compose.yaml" -OutFile docker-compose.yaml
New-Item -ItemType Directory -Path dags, logs, plugins, config -Force
Set-Content .env "AIRFLOW_UID=50000"
Get-ChildItem`,
      expect: String.raw`(?=[\s\S]*\bdags\s*$)(?=[\s\S]*\blogs\s*$)(?=[\s\S]*\bplugins\s*$)(?=[\s\S]*\bconfig\s*$)(?=[\s\S]*\s\.env\s*$)(?=[\s\S]*docker-compose\.yaml\s*$)`,
      sampleOutput: `    Directory: C:\\Users\\kamu\\airflow-latihan

Mode                 LastWriteTime         Length Name
----                 -------------         ------ ----
d-----        27/11/2026     09:10                config
d-----        27/11/2026     09:10                dags
d-----        27/11/2026     09:10                logs
d-----        27/11/2026     09:10                plugins
-a----        27/11/2026     09:10             19 .env
-a----        27/11/2026     09:10          13037 docker-compose.yaml`,
      why: "Keempat folder akan dipasang ke /opt/airflow di dalam container. <code>.env</code> berisi AIRFLOW_UID, dan <code>docker-compose.yaml</code> adalah berkas Compose resmi Airflow 3.4.0.",
      hint: "Kalau Invoke-WebRequest gagal, periksa sambungan internet dan alamatnya. Jangan memakai <code>curl -LfO</code> di Windows PowerShell, karena di sana <code>curl</code> adalah nama lain Invoke-WebRequest.",
    },
    {
      id: "pipe-03-12", kind: "paste",
      prompt: "Pastikan Docker Desktop berjalan. Dari folder <code>airflow-latihan</code>, siapkan database Airflow dan akun pertama. Tempel beberapa baris terakhir keluarannya.",
      command: "docker compose up airflow-init",
      expect: String.raw`airflow-init-1 exited with code 0`,
      sampleOutput: `airflow-init-1  | Change ownership of files in shared volumes to 50000:0
airflow-init-1  |
airflow-init-1  | Files in shared volumes:
airflow-init-1  |
airflow-init-1  | /opt/airflow/config:
airflow-init-1  | total 8
airflow-init-1  | drwxrwxrwx 1 50000 root 4096 Nov 27 02:12 .
airflow-init-1  | drwxrwxr-x 1 50000 root 4096 Nov 27 02:12 ..
airflow-init-1 exited with code 0`,
      why: "Kode keluar 0 berarti layanan airflow-init selesai tanpa error: database sudah disiapkan dan akun <code>airflow</code> dengan kata sandi <code>airflow</code> sudah dibuat.",
      hint: "Kalau muncul peringatan memori kurang, beri Docker minimal 4 GB memori. Kalau Compose mengeluh .env tidak ada, kerjakan soal sebelumnya dulu di folder yang sama.",
    },
    {
      id: "pipe-03-13", kind: "paste",
      prompt: "Jalankan <code>docker compose up</code> di satu jendela PowerShell. Setelah satu sampai dua menit, buka jendela PowerShell kedua di folder yang sama, jalankan perintah di bawah, dan tempel keluarannya.",
      command: "docker compose ps",
      expect: String.raw`(?=[\s\S]*airflow-apiserver.*\(healthy\))(?=[\s\S]*airflow-scheduler.*\(healthy\))`,
      sampleOutput: `NAME                                      IMAGE                  COMMAND                  SERVICE                 CREATED         STATUS                   PORTS
airflow-latihan-airflow-apiserver-1       apache/airflow:3.4.0   "/usr/bin/dumb-init …"   airflow-apiserver       2 minutes ago   Up 2 minutes (healthy)   0.0.0.0:8080->8080/tcp
airflow-latihan-airflow-dag-processor-1   apache/airflow:3.4.0   "/usr/bin/dumb-init …"   airflow-dag-processor   2 minutes ago   Up 2 minutes (healthy)   8080/tcp
airflow-latihan-airflow-scheduler-1       apache/airflow:3.4.0   "/usr/bin/dumb-init …"   airflow-scheduler       2 minutes ago   Up 2 minutes (healthy)   8080/tcp
airflow-latihan-airflow-triggerer-1       apache/airflow:3.4.0   "/usr/bin/dumb-init …"   airflow-triggerer       2 minutes ago   Up 2 minutes (healthy)   8080/tcp
airflow-latihan-airflow-worker-1          apache/airflow:3.4.0   "/usr/bin/dumb-init …"   airflow-worker          2 minutes ago   Up 2 minutes (healthy)   8080/tcp
airflow-latihan-postgres-1                postgres:16            "docker-entrypoint.s…"   postgres                3 minutes ago   Up 3 minutes (healthy)   5432/tcp
airflow-latihan-redis-1                   redis:7.2-bookworm     "docker-entrypoint.s…"   redis                   3 minutes ago   Up 3 minutes (healthy)   6379/tcp`,
      why: "Status <code>(healthy)</code> berarti pemeriksaan kesehatan setiap layanan berhasil. API server membuka port 8080, jadi UI bisa dibuka di http://localhost:8080 dengan airflow/airflow.",
      hint: "Kalau statusnya masih <code>(health: starting)</code>, tunggu sebentar lalu ulangi. Kalau sebuah layanan tidak Up, baca lognya dengan <code>docker compose logs nama-layanan</code>.",
    },
    {
      id: "pipe-03-14", kind: "paste",
      prompt: "Di jendela PowerShell kedua, tanyakan versi Airflow di dalam container. Tempel keluarannya.",
      command: "docker compose run --rm airflow-worker airflow version",
      expect: String.raw`^\s*3\.\d+\.\d+\s*$`,
      sampleOutput: "3.4.0",
      why: "<code>docker compose run</code> menjalankan satu perintah sekali jalan di layanan airflow-worker, menggantikan perintah bawaannya, dan <code>--rm</code> menghapus container itu setelah selesai. Angka 3.x.y membuktikan Airflow 3 berjalan.",
      hint: "Jalankan dari folder <code>airflow-latihan</code>, tempat <code>docker-compose.yaml</code> berada.",
    },
    {
      id: "pipe-03-15", kind: "paste",
      prompt: "Simpan isi contoh <code>dags/tokokita_harian.py</code> ke folder <code>dags</code> di <code>airflow-latihan</code>. Tunggu sampai 5 menit, lalu tampilkan daftar DAG dan tempel keluarannya (cukup baris judul dan baris tokokita_harian).",
      command: "docker compose run --rm airflow-worker airflow dags list",
      expect: String.raw`tokokita_harian\b.*tokokita_harian\.py`,
      sampleOutput: `dag_id                                | fileloc                                               | owners  | is_paused | bundle_name | bundle_version
======================================+=======================================================+=========+===========+=============+===============
tokokita_harian                       | /opt/airflow/dags/tokokita_harian.py                  | airflow | True      | dags-folder | None`,
      why: "DAG ditemukan dari berkas di /opt/airflow/dags, yaitu folder dags di laptop. <code>is_paused</code> True karena DAG baru dibuat dalam keadaan dijeda.",
      hint: "Kalau tokokita_harian belum muncul setelah 5 menit, jalankan <code>docker compose run --rm airflow-worker airflow dags list-import-errors</code> untuk melihat error di berkasmu.",
    },
    {
      id: "pipe-03-16", kind: "paste",
      prompt: "Coba satu task tanpa menunggu jadwal. Tempel baris log yang memuat teks <code>Jendela data:</code>.",
      command: "docker compose run --rm airflow-worker airflow tasks test tokokita_harian tentukan_jendela 2025-10-30",
      expect: String.raw`Jendela data: \d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} sampai \d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}`,
      sampleOutput: "Jendela data: 2025-10-30 00:00:00 sampai 2025-10-31 00:00:00",
      why: "<code>airflow tasks test</code> menjalankan satu task tanpa memeriksa dependensi dan tanpa mencatat status di database. Baris itu berasal dari <code>print</code> di task tentukan_jendela, yang membaca data_interval_start dan data_interval_end dari Airflow. Tanggal persisnya mengikuti cara Airflow membentuk data interval untuk run uji, jadi bisa berbeda dari contoh.",
      hint: "Teks dari <code>print</code> muncul di antara baris log lain. Kalau perintah gagal karena DAG tidak ditemukan, kerjakan soal sebelumnya dulu.",
    },
    {
      id: "pipe-03-17", kind: "explain",
      prompt: "Jelaskan dengan kalimatmu sendiri kenapa logika task sebaiknya ditulis sebagai fungsi Python biasa (seperti <code>ringkas_pesanan</code>) yang dipanggil dari <code>@task</code>, bukan langsung di dalam fungsi task dan bukan di luar fungsi task.",
      model: "Fungsi biasa tidak bergantung pada Airflow, jadi bisa diuji cepat dengan data contoh, seperti di browser tadi, tanpa menyalakan Airflow dan menunggu DAG run. Task cukup mengambil data interval dari Airflow lalu memanggil fungsi itu, sehingga isi task pendek dan mudah dibaca. Kode berat tidak boleh di luar fungsi task, karena kode di tingkat atas berkas DAG dijalankan setiap kali dag processor membaca berkas (secara bawaan setiap 30 detik), bukan hanya saat task jalan.",
      hint: "Pikirkan dua hal: cara menguji, dan kapan kode di tingkat atas berkas DAG dijalankan.",
    },
    {
      id: "pipe-03-18", kind: "explain", level: "wawancara",
      prompt: "Pewawancara bertanya: \"Rancang DAG harian yang memuat pesanan TokoKita kemarin ke gudang data. Bagaimana kamu memastikan DAG ini aman kalau task gagal di tengah, diulang, atau perlu dijalankan ulang untuk bulan lalu?\"",
      model: "Saya memakai jadwal ber-rentang harian, sehingga setiap run punya data interval satu hari, misalnya 30 Oktober 00:00 sampai 31 Oktober 00:00, dan task membaca pesanan dengan data_interval_start <= order_ts < data_interval_end, bukan memakai jam sekarang. DAG-nya tiga task: ekstrak, transformasi, muat, dirangkai berurutan. Data besar disimpan ke berkas atau tabel staging per tanggal, dan XCom hanya membawa alamat atau ringkasan kecil. Setiap task punya retries dan retry_delay untuk gangguan sementara. Supaya retry dan pengulangan aman, task muat idempoten: delete-insert atau upsert untuk tanggal data interval itu dalam satu transaksi, jadi menjalankan ulang tanggal yang sama tidak membuat baris kembar. catchup saya biarkan False; untuk bulan lalu saya pakai airflow backfill create dengan --from-date dan --to-date, sesudah mencoba --dry-run. Kalau ada data terlambat, tanggal itu cukup dijalankan ulang dengan Clear di UI.",
      hint: "Sebut data interval, urutan task, retry, idempoten (delete-insert atau upsert), XCom, catchup, dan backfill.",
    },
    { id: "pipe-03-19", kind: "py", prompt: "Lengkapi <code>boleh_jalan(aturan, hulu)</code> untuk dua aturan: <code>all_success</code> (semua hulu <code>success</code>) dan <code>one_failed</code> (ada hulu <code>failed</code>). <code>hulu</code> adalah list teks status. Kode pemeriksa mencetak empat hasil.",
      start: `def boleh_jalan(aturan, hulu):
    return True`,
      solution: `def boleh_jalan(aturan, hulu):
    if aturan == "all_success":
        return all(s == "success" for s in hulu)
    return any(s == "failed" for s in hulu)`,
      check: `print(boleh_jalan("all_success", ["success", "success"]), boleh_jalan("all_success", ["success", "failed"]))
print(boleh_jalan("one_failed", ["success", "failed"]), boleh_jalan("one_failed", ["success", "success"]))`,
      why: "<code>all</code> benar kalau semua anggota benar, <code>any</code> benar kalau ada satu yang benar.",
      hint: "Pakai <code>all(...)</code> dan <code>any(...)</code>." },
    { id: "pipe-03-20", kind: "choice", prompt: "Di mana password database sebuah DAG sebaiknya disimpan?",
      options: ["Connection Airflow atau variabel lingkungannya", "Ditulis di berkas DAG sebagai konstanta", "Di XCom, lalu dibaca task berikutnya", "Di nama task, supaya mudah dicari"], answer: 0,
      why: "Berkas DAG ikut tersimpan di Git, dan XCom tersimpan di database Airflow untuk nilai antar task. Connection dibuat untuk hal ini, dan passwordnya disimpan terenkripsi kalau kunci enkripsi Airflow terisi.",
      hint: "Pikirkan apa yang ikut ter-commit." },
    { id: "pipe-03-21", kind: "py", prompt: "<code>log</code> berisi log sebuah task, sudah disiapkan. Cetak baris terakhirnya.",
      setup: `log = """[info] mulai
Traceback (most recent call last):
  File "dags/muat.py", line 12, in muat
    conn = buka()
ConnectionError: database belum siap"""`,
      start: `print(log.splitlines()[0])`,
      solution: `print(log.splitlines()[-1])`,
      why: "Baris paling bawah Traceback menyebut jenis error dan pesannya: <code>ConnectionError: database belum siap</code>. Baris pertama hanya catatan mulai.",
      hint: "Indeks <code>-1</code> mengambil anggota terakhir." },
    { id: "pipe-03-22", kind: "number", prompt: "Sensor memeriksa pada detik 0, 300, 600, dan seterusnya. Berkas tiba pada detik 1.000. Pada detik ke berapa sensor melihatnya?",
      answerPy: `waktu = 0
while waktu < 1000:
    waktu += 300
print(waktu)`,
      why: "Pemeriksaan terjadi pada kelipatan 300 detik. Detik 900 berkas belum ada, jadi baru terlihat pada 1200.",
      hint: "Cari kelipatan 300 pertama yang sama atau lebih besar dari 1.000." },
    { id: "pipe-03-23", kind: "number", prompt: "Pool berisi 4 slot. Ada 18 task, masing-masing memakai 1 slot dan berjalan 5 menit. Berapa menit sampai semuanya selesai?",
      answerPy: `import math
print(math.ceil(18 / 4) * 5)`,
      why: "18 task dibagi 4 slot menjadi 5 gelombang (4, 4, 4, 4, 2), jadi 25 menit.",
      hint: "Bulatkan jumlah gelombang ke atas." },
  ];
