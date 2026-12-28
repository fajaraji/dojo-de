// Bagian 5, bab 3: Orkestrasi dengan Apache Airflow (tiket L03, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta tentang Airflow dicek dari airflow.apache.org/docs (Airflow 3.4.0, rilis 6 Nov 2026), PowerShell dari learn.microsoft.com,
// format cron dari man7.org (crontab(5), proyek cronie), Docker Compose dari docs.docker.com. Context7 tidak dipakai (kuota habis,
// disetujui pemilik kursus). Dicek ulang 30 Nov dari repo resmi apache/airflow tag 3.4.0 (situs docs tidak terjangkau), lihat catatan sumber. Catatan sumber: docs/riset/2026-11-27-sumber-pipe-03.md. Angka data dihitung dengan tools/query.mjs dan Pyodide.
// Tambahan 28 Des: catatan sumber 2026-12-28-sumber-pipe-03.md.
// Kasus: tiga baris cron mulai pukul 2 pagi, langkah pertama gagal, dan baru ketahuan siang. Data kecil: enam pesanan di PESANAN.
import { drills, RINGKAS } from "./soal/pipe-03.js";

const DAG_HARIAN = `from datetime import timedelta

import pendulum
from airflow.sdk import CronDataIntervalTimetable, dag, task

# Sumber data kecil untuk latihan: enam pesanan TokoKita (app.orders) di sekitar 30 Oktober 2025.
# Di pekerjaan nyata, bagian ini diganti pembacaan database atau API.
PESANAN = [
    {"order_id": 111971, "order_ts": "2025-10-29 21:56:47", "status": "shipped"},
    {"order_id": 111972, "order_ts": "2025-10-29 22:09:46", "status": "shipped"},
    {"order_id": 111973, "order_ts": "2025-10-30 06:57:12", "status": "completed"},
    {"order_id": 111974, "order_ts": "2025-10-30 09:40:58", "status": "shipped"},
    {"order_id": 111975, "order_ts": "2025-10-30 12:18:29", "status": "shipped"},
    {"order_id": 111991, "order_ts": "2025-10-31 00:22:43", "status": "cancelled"},
]


def ringkas_pesanan(pesanan, mulai, selesai):
    """Fungsi Python biasa: jumlah pesanan per status dengan mulai <= order_ts < selesai."""
    hasil = {}
    for p in pesanan:
        if mulai <= p["order_ts"] < selesai:
            hasil[p["status"]] = hasil.get(p["status"], 0) + 1
    return hasil


@dag(
    dag_id="tokokita_harian",
    schedule=CronDataIntervalTimetable("0 0 * * *"),
    start_date=pendulum.datetime(2025, 10, 1, tz="UTC"),
    catchup=False,
    default_args={"retries": 2, "retry_delay": timedelta(minutes=1)},
    tags=["tokokita"],
)
def tokokita_harian():
    @task()
    def tentukan_jendela(data_interval_start=None, data_interval_end=None):
        mulai = data_interval_start.strftime("%Y-%m-%d %H:%M:%S")
        selesai = data_interval_end.strftime("%Y-%m-%d %H:%M:%S")
        print(f"Jendela data: {mulai} sampai {selesai}")
        return {"mulai": mulai, "selesai": selesai}

    @task()
    def hitung_ringkasan(jendela):
        return ringkas_pesanan(PESANAN, jendela["mulai"], jendela["selesai"])

    @task()
    def laporkan(ringkasan, ds=None):
        print(f"Ringkasan {ds}: {ringkasan}")

    laporkan(hitung_ringkasan(tentukan_jendela()))


tokokita_harian()
`;

const DAG_OPERATOR = `import pendulum
from airflow.providers.standard.operators.bash import BashOperator
from airflow.sdk import DAG

with DAG(
    dag_id="contoh_operator",
    schedule=None,
    start_date=pendulum.datetime(2025, 10, 1, tz="UTC"),
    catchup=False,
):
    ekstrak = BashOperator(task_id="ekstrak", bash_command="echo ambil data")
    transformasi = BashOperator(task_id="transformasi", bash_command="echo olah data")
    muat = BashOperator(task_id="muat", bash_command="echo simpan data")

    ekstrak >> transformasi >> muat
`;

const ENAM = "order_id in (111971, 111972, 111973, 111974, 111975, 111991)";
// Enam pesanan dengan kolom tambahan: letaknya terhadap rentang satu run.
const LETAK = (isi) => `select order_id, order_ts, status, ${isi} from app.orders where ${ENAM} order by order_id`;

export default {
  id: "pipe-03",
  part: "pipeline",
  title: "Orkestrasi dengan Apache Airflow",
  topik: "cron, DAG, task, operator, TaskFlow API, XCom, trigger rule, data interval, logical date, catchup, backfill, retry, Variable, Connection, sensor, pool, log, Docker Compose",
  lead: "Jadwal pukul 2 pagi gagal, dan baru ketahuan siang hari saat tim operasional membuka laporan yang kosong. Di bab ini kamu memindahkan pipeline itu ke Apache Airflow, sehingga langkahnya saling menunggu, kegagalan diulang, dan setiap hari data punya catatannya sendiri.",
  minutes: 150,
  goals: [
    "Menjelaskan beda menjadwalkan skrip dengan cron dan mengorkestrasi pipeline.",
    "Membaca dan menulis DAG Airflow 3: task, operator, dependensi dengan <code>&gt;&gt;</code>, dan TaskFlow API (<code>@dag</code>, <code>@task</code>).",
    "Mengatur jadwal dengan <code>schedule</code>, <code>start_date</code>, dan <code>catchup</code>, lalu menjelaskan data interval dan logical date.",
    "Memakai retry dan XCom dengan benar, dan membuat task yang idempoten.",
    "Menyusun task sejajar, memakai trigger rule, menyimpan sambungan di luar kode, menunggu berkas dengan sensor, dan membatasi beban dengan pool.",
    "Membaca status dan log task yang gagal.",
    "Melatih logika task sebagai fungsi Python biasa di browser.",
    "Menjalankan Airflow di laptop dengan Docker Compose resmi, menaruh DAG di folder <code>dags</code>, dan memeriksanya lewat UI dan CLI.",
  ],
  terms: [
    { term: "dag", def: "<i>Directed acyclic graph</i> (graf berarah tanpa putaran): kumpulan task beserta urutan ketergantungannya, ditambah jadwal dan pengaturan lain. Dokumentasi Airflow 3 menulisnya \"Dag\"." },
    { term: "orkestrasi", def: "Mengatur kapan dan dalam urutan apa langkah-langkah pipeline dijalankan, termasuk menunggu langkah sebelumnya selesai, mengulang langkah yang gagal, dan mencatat riwayat setiap jalannya." },
    { term: "cron", def: "Penjadwal perintah di Linux. Jadwalnya ditulis sebagai lima kolom: menit, jam, tanggal, bulan, dan hari dalam minggu, misalnya <code>0 0 * * *</code> untuk setiap tengah malam." },
    { term: "task", def: "Satu langkah di dalam DAG, satuan terkecil yang dijalankan Airflow, misalnya \"ambil data\" atau \"muat ke tabel\"." },
    { term: "operator", def: "Cetakan task siap pakai di Airflow. <code>BashOperator</code> menjalankan perintah bash, <code>PythonOperator</code> memanggil fungsi Python." },
    { term: "taskflow api", def: "Cara menulis DAG Airflow dengan dekorator <code>@dag</code> dan <code>@task</code> pada fungsi Python biasa. Nilai kembalian satu task otomatis diteruskan ke task berikutnya." },
    { term: "dag run", def: "Satu kali jalannya sebuah DAG untuk satu waktu tertentu. Setiap DAG run menjalankan semua task di DAG itu." },
    { term: "data interval", def: "Rentang waktu data yang menjadi tanggung jawab satu DAG run, dari <code>data_interval_start</code> sampai <code>data_interval_end</code>." },
    { term: "logical date", def: "Tanggal dan jam yang menandai sebuah DAG run. Untuk jadwal ber-data interval, nilainya sama dengan awal data interval." },
    { term: "catchup", def: "Pengaturan DAG: kalau <code>True</code>, Airflow membuat DAG run untuk setiap jadwal yang terlewat sejak <code>start_date</code>; kalau <code>False</code> (bawaan Airflow 3), hanya jadwal terbaru." },
    { term: "xcom", def: "<i>Cross-communication</i>: cara task Airflow mengirim nilai kecil ke task lain. Nilainya disimpan di database Airflow, jadi hanya untuk data kecil." },
    { term: "scheduler", def: "Komponen Airflow yang memicu DAG run sesuai jadwal dan mengirim task yang siap ke pelaksana." },
    { term: "trigger rule", def: "Aturan yang menentukan kapan sebuah task boleh jalan berdasarkan hasil task hulunya. Bawaannya semua hulu berhasil (<code>all_success</code>)." },
    { term: "connection", def: "Di Airflow: catatan alamat, nama pengguna, password, dan pengaturan sebuah sistem luar, disimpan di luar kode dan dipanggil lewat <code>conn_id</code>." },
    { term: "variable", def: "Di Airflow: pasangan nama dan nilai yang bisa diubah tanpa mengubah kode DAG." },
    { term: "sensor", def: "Task yang tugasnya menunggu sesuatu terjadi, misalnya sebuah berkas muncul, sebelum task berikutnya jalan." },
    { term: "pool", def: "Kelompok bertempat terbatas (slot) yang membatasi berapa task boleh jalan bersamaan." },
  ],
  introduces: [],
  sections: [
    {
      title: "Gagal pukul 2 pagi, ketahuan pukul 12",
      isi: [
        `<p>Pipeline pesananmu dijalankan <b>cron</b>, penjadwal perintah di Linux, dengan tiga baris: ambil pukul 02:00, olah pukul 02:30, muat pukul 03:00. Suatu malam langkah ambil gagal. Dua baris sisanya tetap jalan pada jamnya, mengolah data yang tidak ada, dan siangnya laporan tim operasional kosong.</p>
<blockquote class="tiket" lang="en"><b>Ops lead, chat</b><p>Yesterday's report is empty. The 2 AM job failed and nobody noticed until noon. Each step must wait for the previous one, retry on failure, and we need to see what ran.</p></blockquote>
<p>Permintaannya tiga: <i>wait for the previous one</i> (menunggu langkah sebelumnya), <i>retry on failure</i> (mengulang kalau gagal), dan <i>see what ran</i> (bisa melihat apa saja yang sudah berjalan).</p>
<p>Satu baris cron berisi lima kolom waktu, lalu perintahnya:</p>
<div class="tw"><table class="t"><tr><th>Kolom</th><th>menit</th><th>jam</th><th>tanggal</th><th>bulan</th><th>hari dalam minggu</th></tr>
<tr><td>Isi</td><td>0–59</td><td>0–23</td><td>1–31</td><td>1–12</td><td>0–7 (0 dan 7 Minggu)</td></tr></table></div>
<p><code>*</code> berarti "setiap nilai", jadi <code>0 2 * * *</code> artinya setiap hari pukul 02:00. Ada juga singkatan: <code>@daily</code> sama dengan <code>0 0 * * *</code>, dan <code>@hourly</code> setiap awal jam.</p>
<p>Lihat kelemahannya: cron hanya tahu jam. Ia tidak tahu muat harus menunggu olah, tidak mengulang yang gagal, dan tidak mencatat hari mana yang sudah berhasil.</p>
<p>Pekerjaan mengatur urutan, menunggu, mengulang, mencatat riwayat, dan menjalankan ulang periode lama disebut <b>orkestrasi</b>. Alatnya disebut <i>orchestrator</i>. Bab ini memakai <b>Apache Airflow</b>, alat sumber terbuka yang alur kerjanya ditulis sebagai kode Python, dan cocok untuk pekerjaan terjadwal yang punya awal dan akhir jelas.</p>
<p>Enam pesanan ini akan menemanimu:</p>`,
        { tabel: "select order_id, order_ts, status from app.orders where order_id in (111971, 111972, 111973, 111974, 111975, 111991) order by order_id",
          judul: "Enam pesanan di sekitar 30 Oktober 2025", kolom: ["Nomor", "Waktu pesan", "Status"] },
      ],
      cek: {
        q: "Langkah ambil pukul 02:00 baru selesai pukul 02:45. Apa yang dilakukan cron terhadap baris olah pukul 02:30?",
        opsi: [
          { t: "Menjalankannya tepat pukul 02:30", benar: true, kenapa: "Cron hanya melihat jam. Olah mulai selagi ambil belum selesai, dengan data yang belum lengkap." },
          { t: "Menundanya sampai ambil selesai", kenapa: "Itu yang dikerjakan orchestrator. Cron tidak tahu kedua baris itu berhubungan." },
          { t: "Membatalkannya sampai besok", kenapa: "Cron tidak memeriksa hasil perintah lain sebelum menjalankan sebuah baris." },
        ],
      },
      latihan: ["pipe-03-01"],
    },
    {
      title: "Bagaimana bilang \"muat tunggu olah\"?",
      isi: [
        `<p>Di Airflow, kamu menulis langkah-langkah itu beserta panahnya. Kumpulan lengkapnya disebut <b>DAG</b>, singkatan <i>directed acyclic graph</i>: setiap panah punya arah, dan tidak ada jalan yang berputar kembali ke awal. Kalau ada putaran, tidak jelas langkah mana yang pertama.</p>
<ol class="alur"><li>ekstrak <small>ambil data</small></li><li>transformasi <small>olah</small></li><li>muat <small>simpan</small></li></ol>
<p>Setiap kotak adalah <b>task</b>, satu langkah. Cetakan task siap pakai disebut <b>operator</b>. <code>BashOperator</code> menjalankan perintah bash (shell Linux, karena Airflow berjalan di Linux), <code>PythonOperator</code> memanggil fungsi Python, dan paket tambahan (<i>provider</i>) membawa operator lain, misalnya <code>SQLExecuteQueryOperator</code> untuk SQL.</p>
<p>Panahnya ditulis <code>&gt;&gt;</code>. <code>ekstrak &gt;&gt; transformasi</code> berarti transformasi baru jalan setelah ekstrak berhasil. Ekstrak disebut <i>upstream</i> (hulu) dan transformasi <i>downstream</i> (hilir). <code>&lt;&lt;</code> menulis arah sebaliknya.</p>`,
        { lang: "file", filename: "dags/contoh_operator.py", code: DAG_OPERATOR, note: "Berkas untuk laptop. Python di browser tidak punya Airflow. Semua task di dalam blok <code>with DAG(...):</code> menjadi milik DAG itu. Kalau transformasi gagal, muat tidak dijalankan: masalah malam itu selesai. <code>schedule=None</code> (juga nilai bawaan) berarti hanya jalan kalau dipicu manual." },
        `<aside class="jebak"><p>Jangan menaruh pekerjaan berat (query, panggilan API) di luar fungsi task. Program Airflow bernama <i>dag processor</i> membaca ulang berkas DAG, secara bawaan setiap 30 detik, dan setiap kali itu kode di luar task ikut berjalan.</p></aside>
<h3>Contoh dari internet tidak jalan?</h3>
<p>Bisa jadi itu contoh Airflow 2. Versi stabil saat bab ini ditulis adalah <b>Airflow 3.4.0</b> (rilis 6 November 2026), dan bedanya:</p>
<ul><li>Impornya <code>from airflow.sdk import dag, task, DAG</code>. Jalur lama <code>airflow.decorators</code> dan <code>airflow.models.dag</code> sudah usang.</li>
<li><code>BashOperator</code> dan operator dasar lain pindah ke paket <code>apache-airflow-providers-standard</code>.</li>
<li><code>catchup</code> (mengejar jadwal terlewat) kini bawaannya <code>False</code>.</li>
<li>Variabel <code>execution_date</code> dihapus, penggantinya <code>logical_date</code>.</li>
<li><i>Dataset</i> berganti nama menjadi <i>asset</i>, penanda data yang bisa memicu DAG saat diperbarui.</li></ul>`,
      ],
      cek: {
        q: "DAG berisi <code>ekstrak &gt;&gt; transformasi &gt;&gt; muat</code>. Task ekstrak gagal total. Apa yang terjadi pada muat?",
        opsi: [
          { t: "Tidak dijalankan", benar: true, kenapa: "Muat menunggu transformasi, dan transformasi menunggu ekstrak yang tidak pernah berhasil." },
          { t: "Jalan sesuai jam", kenapa: "Itu perilaku tiga baris cron. Di DAG, panah menentukan kapan task boleh mulai." },
          { t: "Jalan dengan data kosong", kenapa: "Task hilir tidak dimulai hanya karena task hulunya sudah selesai dengan gagal." },
        ],
      },
    },
    {
      title: "Dua sumber sekaligus, dan siapa yang memberi tahu kalau gagal",
      isi: [
        `<p>Pipeline-mu sekarang butuh dua sumber, pesanan dan pembayaran, yang tidak saling menunggu. Keduanya boleh berjalan bersamaan, lalu digabung. Panah menerima daftar: <code>[ambil_pesanan, ambil_bayar] &gt;&gt; gabung</code>. Fungsi <code>chain(a, b, c)</code> dari <code>airflow.sdk</code> menyambung banyak task berurutan.</p>
<ol class="alur"><li>ambil_pesanan <small>sejajar</small></li><li>ambil_bayar <small>sejajar</small></li><li>gabung <small>menunggu dua-duanya</small></li><li>muat <small>menyimpan</small></li></ol>
<p>Bawaannya, sebuah task baru jalan kalau <b>semua</b> task hulunya berhasil. Aturan ini disebut <b>trigger rule</b>, dan bawaannya <code>all_success</code>. Untuk task "kirim peringatan" kamu justru ingin sebaliknya:</p>
<div class="tw"><table class="t"><tr><th><code>trigger_rule</code></th><th>Task jalan kalau</th></tr>
<tr><td><code>all_success</code> (bawaan)</td><td>semua hulu berhasil</td></tr>
<tr><td><code>all_failed</code></td><td>semua hulu gagal atau <code>upstream_failed</code></td></tr>
<tr><td><code>all_done</code></td><td>semua hulu selesai, apa pun hasilnya (misalnya membersihkan berkas)</td></tr>
<tr><td><code>one_failed</code></td><td>ada hulu yang gagal, tanpa menunggu yang lain</td></tr>
<tr><td><code>one_success</code></td><td>ada hulu yang berhasil, tanpa menunggu yang lain</td></tr>
<tr><td><code>none_failed</code></td><td>tidak ada hulu yang gagal (berhasil atau dilewati)</td></tr>
<tr><td><code>always</code></td><td>jalan kapan saja</td></tr></table></div>`,
        { lang: "file", filename: "dags/dua_sumber.py", code: `import pendulum
from airflow.providers.standard.operators.bash import BashOperator
from airflow.sdk import DAG, TriggerRule

with DAG(
    dag_id="dua_sumber",
    schedule=None,
    start_date=pendulum.datetime(2025, 10, 1, tz="UTC"),
    catchup=False,
):
    ambil_pesanan = BashOperator(task_id="ambil_pesanan", bash_command="echo pesanan")
    ambil_bayar = BashOperator(task_id="ambil_bayar", bash_command="echo bayar")
    gabung = BashOperator(task_id="gabung", bash_command="echo gabung")
    beri_tahu = BashOperator(
        task_id="beri_tahu",
        bash_command="echo ada yang gagal; exit 1",
        trigger_rule=TriggerRule.ONE_FAILED,
    )

    [ambil_pesanan, ambil_bayar] >> gabung
    [ambil_pesanan, ambil_bayar, gabung] >> beri_tahu`, note: "<code>beri_tahu</code> hanya jalan kalau ada hulunya yang gagal. Kalau semuanya berhasil, ia dilewati. <code>exit 1</code> membuatnya ikut berstatus gagal sesudah memberi tahu." },
        `<p>Kenapa harus ikut gagal? Status satu putaran DAG (<i>DAG run</i>) ditentukan oleh task paling ujung, yaitu yang tidak punya task sesudahnya. Di sini ujungnya <code>beri_tahu</code>. Kalau ia berhasil, putaran yang sebenarnya gagal tercatat <i>success</i> dan tampak hijau di layar.</p>`,
        `<p>Aturan itu bisa dicoba dengan hitungan biasa. Di bawah, <code>boleh_jalan</code> meniru tiga aturan untuk keadaan hulu yang sudah selesai:</p>`,
        { lang: "py", code: `def boleh_jalan(aturan, hulu):
    if aturan == "all_success":
        return all(s == "success" for s in hulu)
    if aturan == "one_failed":
        return any(s == "failed" for s in hulu)
    if aturan == "all_done":
        return True

hulu = ["success", "failed"]
for aturan in ["all_success", "one_failed", "all_done"]:
    print(aturan, boleh_jalan(aturan, hulu))`, note: "Ini tiruan sederhana: di Airflow, task yang tidak memenuhi aturan diberi status <code>upstream_failed</code> atau <code>skipped</code>." },
      ],
      cek: {
        q: "Task pembersih berkas sementara harus jalan baik saat pipeline berhasil maupun gagal. Trigger rule mana yang dipakai?",
        opsi: [
          { t: "<code>all_done</code>", benar: true, kenapa: "Ia menunggu semua hulu selesai, apa pun hasilnya. Jangan jadikan ia satu-satunya task ujung, supaya putaran yang gagal tidak tercatat success." },
          { t: "<code>all_success</code>", kenapa: "Saat ada yang gagal, pembersih tidak pernah jalan." },
          { t: "<code>one_failed</code>", kenapa: "Saat semua berhasil, pembersih dilewati." },
        ],
      },
      latihan: ["pipe-03-19"],
    },
    {
      title: "Bagaimana hasil satu langkah sampai ke langkah berikutnya?",
      isi: [
        `<p>Panah saja belum cukup. Olah perlu tahu data mana yang diambil. Cara menulis yang mengurus ini disebut <b>TaskFlow API</b>. Ia memakai <i>dekorator</i>, baris berawalan <code>@</code> di atas <code>def</code>: <code>@dag</code> mengubah fungsi menjadi DAG, dan <code>@task</code> mengubah fungsi menjadi task.</p>
<p>Urutannya tidak ditulis dengan <code>&gt;&gt;</code>, melainkan dengan memanggil fungsi: <code>laporkan(hitung_ringkasan(tentukan_jendela()))</code>. Airflow membaca bahwa <code>hitung_ringkasan</code> memakai hasil <code>tentukan_jendela</code>, jadi harus menunggunya. Jangan lupa memanggil fungsi DAG di akhir berkas (<code>tokokita_harian()</code>), supaya Airflow menemukannya.</p>`,
        { lang: "file", filename: "dags/tokokita_harian.py", code: DAG_HARIAN, note: "Tiga task, dengan enam pesananmu di dalamnya. <code>default_args</code> berlaku untuk semua task: boleh diulang 2 kali dengan jeda 1 menit. <code>CronDataIntervalTimetable(\"0 0 * * *\")</code> menjalankan DAG setiap hari dan memberi setiap run rentang satu hari. Jamnya sengaja tengah malam, bukan pukul 2 seperti cron tadi, supaya satu run sama dengan satu hari kalender." },
        `<p>Hasil yang diteruskan antar task disebut <b>XCom</b> (<i>cross-communication</i>), dan disimpan di database milik Airflow. Karena itu XCom hanya untuk nilai kecil yang bisa disimpan (angka, teks, list, dict), bukan DataFrame. Di sini yang lewat cuma dua teks waktu dan satu dict. Data besar disimpan ke berkas atau tabel, lalu alamatnya saja yang dikirim.</p>
<p>Task juga bisa meminta keterangan tentang run-nya lewat nama parameter, misalnya <code>data_interval_start=None</code>, atau <code>ds=None</code> (tanggal run dalam bentuk <code>YYYY-MM-DD</code>).</p>
<p>Perhatikan bahwa hitungannya ada di <code>ringkas_pesanan</code>, fungsi Python biasa. Karena tidak bergantung pada Airflow, kamu bisa mencobanya sekarang pada seluruh pesanan tanggal 30 Oktober:</p>`,
        { lang: "py", code: `import csv

${RINGKAS}
with open("/data/app/orders.csv", encoding="utf-8", newline="") as f:
    pesanan = list(csv.DictReader(f))

hasil = ringkas_pesanan(pesanan, "2025-10-30 00:00:00", "2025-10-31 00:00:00")
for status in sorted(hasil):
    print(status, hasil[status])
print("total", sum(hasil.values()))`, note: "18 pesanan: 1 completed, 2 processing, 15 shipped. Teks waktu berbentuk <code>YYYY-MM-DD HH:MM:SS</code>, jadi membandingkan teksnya memberi urutan yang sama dengan urutan waktu. Kalau fungsinya benar di sini, di Airflow tinggal dibungkus <code>@task</code>." },
      ],
      cek: {
        q: "Task ambil menghasilkan DataFrame berisi jutaan baris. Apa yang sebaiknya dikembalikan fungsinya?",
        opsi: [
          { t: "Alamat berkas tempat data disimpan", benar: true, kenapa: "XCom cukup membawa alamatnya. Task berikutnya membaca datanya sendiri dari penyimpanan bersama." },
          { t: "DataFrame itu, supaya langsung dipakai", kenapa: "XCom disimpan di database Airflow, yang bukan tempat untuk data sebesar itu." },
          { t: "Tidak ada, task lain membaca variabelnya", kenapa: "Task bisa berjalan di proses atau mesin lain, jadi variabel tidak terbawa." },
        ],
      },
      latihan: ["pipe-03-04", "pipe-03-09", "pipe-03-17"],
    },
    {
      title: "Password database jangan ada di berkas DAG",
      isi: [
        `<p>DAG sungguhan butuh alamat dan password database, dan berkas DAG disimpan di Git. Airflow menyediakan dua tempat di luar kode:</p>
<div class="tw"><table class="t"><tr><th></th><th>Isinya</th><th>Dipakai untuk</th></tr>
<tr><td><b>Connection</b></td><td>jenis, host, port, nama pengguna, password, skema, tambahan (<i>extra</i>), dengan satu <code>conn_id</code></td><td>sambungan ke database, API, penyimpanan</td></tr>
<tr><td><b>Variable</b></td><td>pasangan nama dan nilai</td><td>pengaturan yang berubah saat berjalan, misalnya nama folder</td></tr></table></div>
<p>Keduanya bisa dibuat di menu <i>Admin</i> pada UI (<i>Connections</i> dan <i>Variables</i>), lewat perintah <code>airflow connections add</code> dan <code>airflow variables set</code>, atau lewat variabel lingkungan bernama <code>AIRFLOW_CONN_NAMA</code> dan <code>AIRFLOW_VAR_NAMA</code> (huruf besar). Yang dari variabel lingkungan tidak tampil di UI. Password connection disimpan terenkripsi (diacak dengan kunci) di database Airflow, asalkan kunci enkripsinya terisi. Berkas Compose latihan mengambil kunci itu dari variabel <code>FERNET_KEY</code> di <code>.env</code>. Kalau kosong, password disimpan apa adanya: cukup untuk latihan, tidak untuk kantor.</p>`,
        { lang: "file", filename: "dags/pakai_pengaturan.py", code: `import pendulum
from airflow.providers.standard.operators.bash import BashOperator
from airflow.sdk import Variable, dag, task

@dag(dag_id="pakai_pengaturan", schedule=None,
     start_date=pendulum.datetime(2025, 10, 1, tz="UTC"), catchup=False)
def pakai_pengaturan():
    @task()
    def baca_folder():
        folder = Variable.get("folder_masuk", default="/data/masuk")
        print("folder:", folder)
        return folder

    BashOperator(task_id="alamat_db", bash_command="echo {{ conn.gudang_db.host }}")
    baca_folder()

pakai_pengaturan()`, note: "<code>Variable.get</code> dipanggil di dalam task, bukan di luar, supaya database tidak ditanya setiap kali berkas DAG dibaca. <code>{{ conn.gudang_db.host }}</code> adalah teks yang diisi Airflow saat task jalan, mengambil host dari connection bernama <code>gudang_db</code>. <code>Variable.get(..., deserialize_json=True)</code> membaca nilai berbentuk JSON." },
        `<p>Variabel lingkungan untuk connection boleh ditulis sebagai alamat. Alamat itu bisa dipecah seperti URL biasa:</p>`,
        { lang: "py", code: `import urllib.parse

alamat = "postgresql://etl:rahasia@gudang.contoh.test:5432/tokokita"
bagian = urllib.parse.urlparse(alamat)
print(bagian.scheme, bagian.hostname, bagian.port, bagian.username, bagian.path)`, note: "Di Airflow, alamat ini dipasang sebagai <code>AIRFLOW_CONN_GUDANG_DB</code>. Passwordnya contoh; password asli tidak pernah ditulis di berkas yang di-commit." },
      ],
      cek: {
        q: "Kamu memanggil <code>Variable.get(\"folder_masuk\")</code> di baris paling atas berkas DAG, di luar semua task. Apa akibatnya?",
        opsi: [
          { t: "Database Airflow ditanya setiap berkas dibaca", benar: true, kenapa: "Kode tingkat atas jalan setiap kali dag processor membaca berkas, secara bawaan setiap 30 detik." },
          { t: "Variabelnya tidak bisa dipakai di dalam task", kenapa: "Nilainya tetap bisa dipakai, masalahnya beban berulang." },
          { t: "Airflow menolak menampilkan DAG sama sekali", kenapa: "DAG-nya tetap tampil, hanya boros." },
        ],
      },
      latihan: ["pipe-03-20"],
    },
    {
      title: "Run tanggal 30 berjalan tanggal berapa?",
      isi: [
        `<p>Task <code>tentukan_jendela</code> tidak bertanya "sekarang jam berapa?". Ia bertanya "rentang mana bagianku?". Setiap kali DAG jalan, Airflow membuat satu <b>DAG run</b>, dan run itu membawa <b>data interval</b>: rentang data yang menjadi tanggung jawabnya, dari <code>data_interval_start</code> sampai <code>data_interval_end</code>.</p>
<p>Ikuti run untuk hari 30 Oktober di garis waktu:</p>`,
        { judul: "Satu run, satu hari data", langkah: [
          { t: "<p><b>30 Oktober 00:00.</b> Rentang dibuka. Pesanan sebelum jam ini milik run sebelumnya. Belum ada yang dijalankan untuk tanggal 30.</p>",
            tabel: LETAK("case when order_ts < '2025-10-30' then 'sebelum rentang' else 'belum masuk' end as letak") },
          { t: "<p><b>Sepanjang 30 Oktober.</b> Pesanan berdatangan. Run masih menunggu, karena harinya belum selesai.</p>",
            tabel: LETAK("case when order_ts < '2025-10-30' then 'sebelum rentang' when order_ts < '2025-10-31' then 'di dalam rentang' else 'belum masuk' end as letak") },
          { t: "<p><b>31 Oktober 00:00.</b> Rentang ditutup, dan baru sekarang <i>scheduler</i> (penjadwal Airflow) membuat run-nya. Run ini diberi tanda <b>logical date</b> 30 Oktober 00:00, yaitu awal rentangnya.</p>",
            tabel: "select * from (values ('data_interval_start', '2025-10-30 00:00'), ('data_interval_end', '2025-10-31 00:00'), ('logical date', '2025-10-30 00:00'), ('ds', '2025-10-30'), ('run dibuat', '2025-10-31 00:00')) t(nilai, isi)" },
          { t: "<p><b>Task bekerja.</b> Yang diambil: <code>data_interval_start &lt;= order_ts &lt; data_interval_end</code>. Awal ikut, akhir tidak, rentang setengah terbuka yang sudah kamu kenal dari SQL. Pesanan 111991 pukul 00:22 menjadi bagian run berikutnya.</p>",
            tabel: LETAK("case when order_ts < '2025-10-30' then 'run sebelumnya' when order_ts < '2025-10-31' then 'DIAMBIL' else 'run berikutnya' end as letak") },
        ] },
        `<p>Jadi logical date bukan "waktu run berjalan". Run ber-logical date 30 Oktober justru berjalan tanggal 31. Untungnya, menjalankannya ulang minggu depan tetap mengolah 30 Oktober. Hitungannya bisa kamu tiru:</p>`,
        { lang: "py", code: `import datetime as dt

selesai = dt.datetime.fromisoformat("2025-10-31 00:00:00")
mulai = selesai - dt.timedelta(days=1)
print("data_interval_start:", mulai)
print("data_interval_end:  ", selesai)
print("ds:", mulai.strftime("%Y-%m-%d"))`, note: "Ini bukan Airflow, hanya hitungan yang sama dengan jadwal harian ber-rentang." },
        `<h3>Dua bentuk jadwal</h3>
<p><code>schedule</code> menentukan kapan DAG jalan. Kalau kamu hanya menulis teks cron seperti <code>"0 0 * * *"</code> atau <code>"@daily"</code>, Airflow 3 memakai <code>CronTriggerTimetable</code>: setiap run satu titik waktu, sehingga awal, akhir, dan logical date sama persis. Rentang seperti di garis waktu tadi didapat dengan <code>CronDataIntervalTimetable</code>.</p>
<p>Pasangannya <code>start_date</code>, waktu paling awal yang boleh dijadwalkan. Tulis dengan zona waktu, misalnya <code>pendulum.datetime(2025, 10, 1, tz="UTC")</code> (<i>pendulum</i> adalah pustaka tanggal yang ikut terpasang dengan Airflow). Zona bawaan Airflow adalah UTC, waktu standar dunia. Tengah malam UTC sama dengan pukul 07:00 WIB.</p>`,
      ],
      cek: {
        q: "Jadwal harian ber-rentang. Run dengan <code>ds</code> 2025-11-03 dibuat kapan, dan mengurus data hari apa?",
        opsi: [
          { t: "Dibuat 4 November, data 3 November", benar: true, kenapa: "ds mengikuti awal rentang, dan run dibuat sesudah rentang itu selesai." },
          { t: "Dibuat 3 November, data 2 November", kenapa: "Di sini ds dianggap waktu run dibuat. Padahal ds adalah awal rentang datanya." },
          { t: "Dibuat 3 November, data 3 November", kenapa: "Pada tanggal 3 harinya belum selesai, jadi run-nya belum dibuat." },
        ],
      },
      latihan: ["pipe-03-02", "pipe-03-03"],
    },
    {
      title: "Sebulan terlewat. Dikejar semua?",
      isi: [
        `<p>DAG-mu punya <code>start_date</code> 1 Oktober 2025, tetapi baru kamu aktifkan hari ini, 31 Oktober. Ada banyak rentang yang sudah lewat tanpa run. Pengaturan <b>catchup</b> (mengejar ketertinggalan) menentukan nasibnya:</p>
<div class="tw"><table class="t"><tr><th>Pengaturan</th><th>Yang dibuat Airflow</th></tr>
<tr><td><code>catchup=False</code> (bawaan Airflow 3)</td><td>satu run saja, untuk rentang terakhir yang sudah selesai</td></tr>
<tr><td><code>catchup=True</code></td><td>run untuk setiap rentang sejak <code>start_date</code>, dari yang paling lama</td></tr></table></div>
<p>Dengan <code>True</code>, run yang boleh jalan bersamaan dibatasi <code>max_active_runs</code>, bawaannya 16. Tetap saja, 16 run sekaligus bisa memberatkan database sumber.</p>
<p>Kebiasaan yang lebih aman: biarkan <code>False</code>, lalu jalankan periode lama dengan sengaja. Ini disebut <b>backfill</b> (mengisi ke belakang). Di Airflow 3 perintahnya <code>airflow backfill create</code>, dengan tiga opsi wajib: <code>--dag-id</code>, <code>--from-date</code>, dan <code>--to-date</code>. Coba dulu dengan <code>--dry-run</code>, yang hanya menampilkan rencana:</p>`,
        { lang: "shell", code: `docker compose run --rm airflow-worker airflow backfill create --dag-id tokokita_harian --from-date 2025-10-25 --to-date 2025-10-30 --dry-run`, note: "Butuh folder Airflow di laptop, yang disiapkan di bagian \"Bisa dicoba di laptop sendiri?\". Cukup dibaca dulu. Hapus <code>--dry-run</code> untuk menjalankannya." },
        `<p>Bagaimana dengan tanggal yang sudah punya run? Opsi <code>--reprocess-behavior</code> menentukannya. <code>none</code> hanya membuat run untuk tanggal yang belum punya, <code>failed</code> juga mengulang tanggal yang run-nya gagal, dan <code>completed</code> mengulang semuanya, termasuk yang sudah berhasil. Di tampilan web, backfill juga bisa dibuat dari halaman DAG: tombol <i>Trigger</i>, lalu pilih <i>Backfill</i>.</p>
<aside class="jebak"><p>Backfill mengolah tanggal yang mungkin sudah pernah diolah. Ia hanya aman kalau task-nya idempoten, artinya diulang berapa kali pun hasilnya sama.</p></aside>`,
      ],
      cek: {
        q: "Angka tanggal 10 sampai 12 Oktober salah karena bug, dan bugnya sudah diperbaiki. DAG memakai <code>catchup=False</code>. Apa yang kamu lakukan?",
        opsi: [
          { t: "Backfill untuk tiga tanggal itu", benar: true, kenapa: "Backfill menjalankan periode yang kamu sebut saja. Sertakan opsi yang mengizinkan tanggal yang sudah pernah jalan diolah lagi." },
          { t: "Ubah catchup menjadi True", kenapa: "catchup mengurus jadwal yang belum punya run, bukan mengolah ulang tanggal tertentu." },
          { t: "Tunggu jadwal malam berikutnya", kenapa: "Run berikutnya hanya mengurus rentangnya sendiri, bukan tanggal 10 sampai 12." },
        ],
      },
      latihan: ["pipe-03-10", "pipe-03-06", "pipe-03-05"],
    },
    {
      title: "Gagal lagi pukul 2. Siapa yang mengulang?",
      isi: [
        `<p>Permintaan kedua di tiket: <i>retry</i>. Database yang sibuk atau jaringan yang putus biasanya pulih sendiri beberapa menit kemudian. Airflow bisa mengulang task yang gagal, diatur dengan <code>retries</code> (berapa kali diulang) dan <code>retry_delay</code> (jeda antarpercobaan), di <code>default_args</code> atau per task, misalnya <code>@task(retries=3)</code>. Bawaannya 0 kali ulang, dengan jeda 300 detik.</p>
<p>Status task memberi tahu keadaannya, dan inilah yang menjawab <i>see what ran</i>:</p>
<div class="tw"><table class="t"><tr><th>Status</th><th>Artinya</th></tr>
<tr><td><code>up_for_retry</code></td><td>gagal, tetapi masih punya jatah ulang</td></tr>
<tr><td><code>failed</code></td><td>jatahnya habis</td></tr>
<tr><td><code>upstream_failed</code></td><td>tidak dijalankan karena task di hulunya gagal</td></tr></table></div>
<p>Ada jebakannya. Task muat bisa gagal <b>sesudah</b> sebagian datanya tersimpan. Saat diulang, apa yang terjadi? Bandingkan dua cara memuat ringkasan 30 Oktober dua kali:</p>`,
        { judul: "Memuat dua kali", banding: [
          { nama: "Ditambahkan", lang: "py", code: `tujuan = []
ringkasan = {"completed": 1, "processing": 2, "shipped": 15}

for percobaan in [1, 2]:
    tujuan.append(("2025-10-30", ringkasan))
print(len(tujuan), "isian untuk satu tanggal")`, t: "<p>Seperti hanya <code>INSERT</code>: setiap pengulangan menambah baris kembar.</p>" },
          { nama: "Ditimpa per tanggal", lang: "py", code: `tujuan = {}
ringkasan = {"completed": 1, "processing": 2, "shipped": 15}

for percobaan in [1, 2]:
    tujuan["2025-10-30"] = ringkasan
print(len(tujuan), "isian untuk satu tanggal")`, t: "<p>Tanggal menjadi kunci, jadi pengulangan menimpa. Di database padanannya delete-insert per tanggal atau upsert (<code>insert ... on conflict do update</code>).</p>" },
        ] },
        `<p>Dokumentasi Airflow meminta task diperlakukan seperti transaksi database: diulang harus memberi hasil yang sama. Ini sifat idempoten, sekarang di tingkat task. Tiga aturan praktisnya:</p>
<ul><li>Jangan hanya <code>INSERT</code>. Pakai upsert atau delete-insert per data interval.</li>
<li>Baca data berdasarkan data interval, bukan "data terbaru" atau jam sekarang.</li>
<li>Jangan mengandalkan berkas di disk lokal untuk dibaca task lain, karena task bisa jalan di mesin yang berbeda.</li></ul>`,
      ],
      cek: {
        q: "Task muat memakai jam sekarang untuk memilih \"data kemarin\". Ia gagal, lalu baru diulang dua hari kemudian. Apa akibatnya?",
        opsi: [
          { t: "Hari yang dimuat bergeser dua hari", benar: true, kenapa: "\"Kemarin\" dihitung dari saat task berjalan, sehingga hari yang gagal tidak pernah termuat." },
          { t: "Hasilnya sama seperti percobaan pertama", kenapa: "Itu berlaku kalau task membaca data interval, yang tidak berubah saat diulang." },
          { t: "Airflow menolak pengulangan yang terlambat", kenapa: "Task boleh diulang kapan saja. Airflow tidak memeriksa isi kode yang memakai jam." },
        ],
      },
      latihan: ["pipe-03-07", "pipe-03-08"],
    },
    {
      title: "Task merah. Di mana tahu sebabnya?",
      isi: [
        `<p>Pagi ini satu task berwarna merah. Jangan menebak, baca lognya. Dari UI, buka run yang gagal, pilih task-nya, lalu buka log. Task yang diulang punya log per percobaan, jadi pilih percobaan yang gagal. Di disk, nama berkasnya mengikuti pola ini, di dalam folder log Airflow (<code>logs</code> pada susunan Compose):</p>
<pre>dag_id=tokokita_harian/run_id=.../task_id=hitung_ringkasan/attempt=1.log</pre>
<p>Cara membacanya: cari kata <code>ERROR</code> atau <code>Traceback</code>, lalu baca <b>baris paling bawah</b> dari Traceback. Di situlah jenis error dan pesannya. Baris di atasnya menunjukkan berkas dan nomor baris kodemu.</p>`,
        { lang: "py", code: `log = """[info] mulai task
[info] membaca pesanan
Traceback (most recent call last):
  File "/opt/airflow/dags/tokokita_harian.py", line 45, in tentukan_jendela
    mulai = data_interval_start.strftime("%Y-%m-%d")
AttributeError: 'NoneType' object has no attribute 'strftime'"""

baris = log.splitlines()
print(baris[-1])
print([b.strip() for b in baris if "line " in b][0])`, note: "Baris terakhir menyebut errornya, baris <code>File ... line 45</code> menunjukkan tempatnya. Contoh log ini buatan untuk latihan." },
        `<p>Beberapa status yang akan kamu lihat di UI dan artinya:</p>
<div class="tw"><table class="t"><tr><th>Status</th><th>Arti</th></tr>
<tr><td><code>scheduled</code>, <code>queued</code></td><td>menunggu giliran, belum dijalankan</td></tr>
<tr><td><code>running</code></td><td>sedang berjalan</td></tr>
<tr><td><code>success</code> / <code>failed</code></td><td>selesai berhasil / gagal</td></tr>
<tr><td><code>skipped</code></td><td>sengaja dilewati</td></tr>
<tr><td><code>upstream_failed</code></td><td>tidak jalan karena hulunya gagal. Cari sebabnya di task hulu, bukan di sini</td></tr>
<tr><td><code>up_for_retry</code></td><td>gagal dan akan diulang</td></tr>
<tr><td><code>up_for_reschedule</code>, <code>deferred</code></td><td>sedang menunggu kejadian, tanpa memakai tenaga penuh</td></tr></table></div>`,
      ],
      cek: {
        q: "Task <code>muat</code> berstatus <code>upstream_failed</code>. Log mana yang dibaca lebih dulu?",
        opsi: [
          { t: "Log task hulu yang <code>failed</code>", benar: true, kenapa: "muat tidak pernah jalan, jadi sebabnya ada di task sebelumnya." },
          { t: "Log task muat percobaan terakhir", kenapa: "Task ini tidak pernah dijalankan, jadi tidak ada jejak kegagalannya." },
          { t: "Log scheduler dari seminggu lalu", kenapa: "Penyebabnya ada di run ini, bukan di masa lalu." },
        ],
      },
      latihan: ["pipe-03-21"],
    },
    {
      title: "Berkas partner belum datang jam 2",
      isi: [
        `<p>Berkas harga dari partner kadang tiba pukul 02:00, kadang pukul 03:30. Kalau task olah jalan tepat pukul 2, ia sering gagal. Task yang tugasnya hanya <b>menunggu sesuatu terjadi</b> disebut <b>sensor</b>. Contoh bawaannya <code>FileSensor</code>, yang menunggu sebuah berkas muncul. Sensor buatan sendiri ditulis dengan <code>@task.sensor</code>.</p>
<p>Pengaturan yang penting:</p>
<div class="tw"><table class="t"><tr><th>Pengaturan</th><th>Gunanya</th></tr>
<tr><td><code>poke_interval</code></td><td>jeda antar pemeriksaan, dalam detik</td></tr>
<tr><td><code>timeout</code></td><td>lama maksimum menunggu, dalam detik, dihitung sejak percobaan pertama</td></tr>
<tr><td><code>mode="poke"</code> (bawaan)</td><td>tetap menempati satu tempat kerja selama menunggu</td></tr>
<tr><td><code>mode="reschedule"</code></td><td>melepas tempat di antara dua pemeriksaan, untuk jeda panjang</td></tr>
<tr><td><code>soft_fail=True</code></td><td>kalau waktunya habis, status <code>skipped</code>, bukan <code>failed</code></td></tr></table></div>`,
        { lang: "file", filename: "dags/tunggu_berkas.py", code: `import os

import pendulum
from airflow.sdk import PokeReturnValue, dag, task

@dag(dag_id="tunggu_berkas", schedule=None,
     start_date=pendulum.datetime(2025, 10, 1, tz="UTC"), catchup=False)
def tunggu_berkas():
    @task.sensor(poke_interval=300, timeout=7200, mode="reschedule")
    def harga_datang() -> PokeReturnValue:
        path = "/opt/airflow/dags/harga.csv"
        return PokeReturnValue(is_done=os.path.exists(path), xcom_value=path)

    @task()
    def olah(path):
        print("olah", path)

    olah(harga_datang())

tunggu_berkas()`, note: "Periksa tiap 5 menit, menyerah sesudah 2 jam. <code>is_done=True</code> meneruskan task berikutnya, <code>xcom_value</code> ikut dikirim ke sana." },
        `<p>Cara berpikirnya bisa dicoba tanpa Airflow: periksa, tunggu, periksa lagi, sampai ketemu atau waktunya habis.</p>`,
        { lang: "py", code: `def tunggu(ada_pada, poke_interval, timeout):
    waktu = 0
    while waktu <= timeout:
        if waktu >= ada_pada:
            return f"datang pada detik {waktu}"
        waktu = waktu + poke_interval
    return "waktu habis"

print(tunggu(1000, 300, 7200))
print(tunggu(9000, 300, 7200))`, note: "Berkas yang tiba pada detik 1.000 baru terlihat pada pemeriksaan detik 1.200. Yang tiba pada detik 9.000 tidak terlihat, karena batasnya 7.200." },
        `<aside class="jebak"><p>Banyak sensor bermode <code>poke</code> yang menunggu lama bisa memenuhi semua tempat kerja sehingga task lain antre. Untuk jeda menit ke atas, pakai <code>reschedule</code>.</p></aside>`,
      ],
      cek: {
        q: "Sensor memeriksa tiap 10 menit dan boleh menunggu 3 jam. Mode mana yang lebih hemat?",
        opsi: [
          { t: "<code>reschedule</code>", benar: true, kenapa: "Di antara pemeriksaan ia melepas tempat kerjanya untuk task lain." },
          { t: "<code>poke</code>", kenapa: "Selama 3 jam satu tempat kerja tertahan hanya untuk menunggu." },
          { t: "Tidak ada bedanya", kenapa: "Bedanya justru apakah tempat kerja dipakai terus." },
        ],
      },
      latihan: ["pipe-03-22"],
    },
    {
      title: "Sepuluh task menyerbu satu database",
      isi: [
        `<p>Backfill sebulan membuat puluhan task menghubungi database sumber sekaligus, dan database melambat. <b>Pool</b> membatasi berapa task yang boleh jalan bersamaan di sebuah kelompok. Pool dibuat di UI (<i>Admin</i> lalu <i>Pools</i>) atau dengan perintah <code>airflow pools set</code>, berisi sejumlah <i>slot</i> (tempat). Setiap task memakai satu slot secara bawaan, kecuali <code>pool_slots</code> diisi lebih besar. Semua task tanpa <code>pool</code> memakai <code>default_pool</code> yang berisi 128 slot.</p>`,
        { lang: "shell", code: `docker compose run --rm airflow-worker airflow pools set db_toko 3 "Batas sambungan ke database toko"`, note: "Membuat pool bernama <code>db_toko</code> berisi 3 slot. Di DAG ditulis <code>BashOperator(..., pool=\"db_toko\")</code> atau <code>@task(pool=\"db_toko\")</code>. Perintah ini butuh Airflow yang sudah menyala (bagian berikutnya)." },
        { lang: "py", code: `import math

task = 30
slot = 3
menit_per_task = 4
gelombang = math.ceil(task / slot)
print(gelombang, "gelombang,", gelombang * menit_per_task, "menit")`, note: "30 task di pool 3 slot berjalan dalam 10 gelombang. Lebih lambat, tetapi database tetap hidup." },
        `<p>Kalau task antre di satu pool, <code>priority_weight</code> menentukan siapa yang didahulukan. Bawaannya 1, dan bobot bawaan dihitung dari task itu beserta hilirnya.</p>`,
      ],
      cek: {
        q: "Pool <code>db_toko</code> punya 3 slot. Ada task dengan <code>pool_slots=2</code> yang sedang jalan. Berapa task biasa lagi yang boleh jalan bersamaan?",
        opsi: [
          { t: "Satu task", benar: true, kenapa: "Task itu memakai 2 slot, sisa 1 slot untuk satu task biasa." },
          { t: "Dua task", kenapa: "Itu kalau task pertama hanya memakai 1 slot." },
          { t: "Tiga task", kenapa: "Slot sudah terpakai dua, tidak mungkin tiga lagi." },
        ],
      },
      latihan: ["pipe-03-23"],
    },
    {
      title: "Bisa dicoba di laptop sendiri?",
      isi: [
        `<p>Bisa, asal ada Docker Desktop dari bab Docker dengan memori minimal 4 GB, dan Docker Compose v2.14.0 atau lebih baru. Codespace dari <a href="#tools-03/4">bab 25</a> juga memenuhi syarat itu. Kalau dua-duanya belum ada, baca saja: bagian ini tetap bisa diikuti.</p>
<p>Airflow bukan satu program. Dokumentasinya menyediakan berkas Compose resmi ("Running Airflow in Docker") yang menyalakan semuanya:</p>
<div class="tw"><table class="t"><tr><th>Layanan</th><th>Tugasnya</th></tr>
<tr><td>scheduler</td><td>memicu DAG run dan mengirim task yang siap</td></tr>
<tr><td>dag processor</td><td>membaca berkas DAG</td></tr>
<tr><td>API server</td><td>menyediakan API dan tampilan web (UI). Di Airflow 2 namanya <i>webserver</i></td></tr>
<tr><td>worker</td><td>menjalankan task</td></tr>
<tr><td>triggerer</td><td>menjalankan task yang menunggu kejadian luar</td></tr>
<tr><td>PostgreSQL</td><td><i>metadata database</i>: catatan milik Airflow tentang DAG, task, dan pengaturan</td></tr>
<tr><td>Redis</td><td>antrean task</td></tr></table></div>
<p>Berkas ini hanya untuk latihan. Dokumentasinya sendiri menyebut tidak ada jaminan keamanan untuk sistem produksi.</p>
<p>Pertama, siapkan foldernya. Di Windows PowerShell 5.1, <code>curl</code> adalah nama lain <code>Invoke-WebRequest</code>, jadi perintah <code>curl -LfO</code> di dokumentasi tidak dikenali. <code>-OutFile</code> menyimpan unduhan ke berkas, dan <code>-UseBasicParsing</code> membuat PowerShell mengambil isinya tanpa menjalankan skrip di halaman web. Tanpa opsi itu, Windows yang sudah diperbarui sejak Desember 2025 bertanya dulu sebelum mengunduh.</p>`,
        { lang: "shell", code: `New-Item -ItemType Directory -Path "$HOME\\airflow-latihan" -Force
Set-Location "$HOME\\airflow-latihan"
Invoke-WebRequest -UseBasicParsing -Uri "https://airflow.apache.org/docs/apache-airflow/3.4.0/docker-compose.yaml" -OutFile docker-compose.yaml
New-Item -ItemType Directory -Path dags, logs, plugins, config -Force
Set-Content .env "AIRFLOW_UID=50000"
Get-ChildItem`, note: "Hasilnya empat folder dan dua berkas (berkas Compose sekitar 13 KB). <code>dags</code> untuk berkas DAG, <code>logs</code> untuk catatan jalannya task, <code>plugins</code> tambahan, <code>config</code> pengaturan. Keempatnya dipasang ke <code>/opt/airflow/...</code> di dalam container. <code>AIRFLOW_UID</code> di Linux berisi nomor penggunamu; di sistem lain cukup 50000." },
        `<p>Kalau memakai codespace, siapkan folder yang sama dengan bash:</p>`,
        { lang: "shell", linux: true, code: `mkdir -p ~/airflow-latihan
cd ~/airflow-latihan
curl -LfO "https://airflow.apache.org/docs/apache-airflow/3.4.0/docker-compose.yaml"
mkdir -p dags logs plugins config
echo "AIRFLOW_UID=$(id -u)" > .env
ls -la`, note: "<code>~</code> adalah folder penggunamu di Linux. <code>id -u</code> mencetak nomor penggunamu. Tanpa nomor itu, berkas di keempat folder menjadi milik <code>root</code>, pengguna tertinggi di Linux, dan kamu tidak bisa mengubahnya." },
        `<p>Perintah berikutnya sama di laptop dan di codespace:</p>`,
        { lang: "shell", code: `docker compose up airflow-init
docker compose up`, note: "Perintah pertama menyiapkan database dan akun, selesai dengan <code>airflow-init-1 exited with code 0</code>. Perintah kedua terus berjalan dan menampilkan log semua layanan. Unduhan pertama bisa beberapa menit." },
        { lang: "shell", code: `docker compose ps`, note: "Jalankan di jendela PowerShell kedua, di folder yang sama. Tunggu sampai layanan Airflow berstatus <code>(healthy)</code>, artinya siap dipakai. Sesudah itu buka <code>http://localhost:8080</code> (di codespace, lewat tab PORTS), masuk dengan <code>airflow</code> dan kata sandi <code>airflow</code>." },
        `<p>Selesai berlatih? <code>docker compose down --volumes --remove-orphans</code> menghapus container dan volume database. Tambahkan <code>--rmi all</code> untuk menghapus image-nya juga.</p>`,
      ],
      cek: {
        q: "UI terbuka, tetapi tidak ada run yang pernah dibuat sesuai jadwal. Layanan mana yang kamu periksa lebih dulu?",
        opsi: [
          { t: "scheduler", benar: true, kenapa: "Dialah yang memicu DAG run sesuai jadwal. API server hanya menyediakan tampilan dan API." },
          { t: "API server", kenapa: "UI yang terbuka menunjukkan layanan ini jalan. Membuat run bukan tugasnya." },
          { t: "triggerer", kenapa: "Ia mengurus task yang menunggu kejadian luar, bukan membuat run terjadwal." },
        ],
      },
      latihan: ["pipe-03-11", "pipe-03-12", "pipe-03-13"],
    },
    {
      title: "DAG-mu tidak muncul di daftar",
      isi: [
        `<p>Simpan <code>tokokita_harian.py</code> ke folder <code>dags</code> di laptop. Di dalam container, folder itu adalah <code>/opt/airflow/dags</code>. Lalu kamu membuka UI dan DAG-nya belum ada. Belum tentu salah. Berkas yang sudah dikenal dibaca ulang setiap 30 detik, tetapi berkas <b>baru</b> hanya dicari setiap 300 detik, jadi tunggu sampai 5 menit. Kalau tetap tidak muncul, berkasnya mungkin gagal dibaca, dan <code>airflow dags list-import-errors</code> menunjukkan errornya.</p>
<p>Perintah Airflow dijalankan di dalam container. <code>docker compose run</code> menjalankan satu perintah sekali jalan di sebuah layanan, dan <code>--rm</code> menghapus container itu sesudahnya. Contoh di dokumentasi: <code>docker compose run airflow-worker airflow info</code>.</p>`,
        { lang: "shell", code: `docker compose run --rm airflow-worker airflow version
docker compose run --rm airflow-worker airflow dags list
docker compose run --rm airflow-worker airflow dags unpause tokokita_harian
docker compose run --rm airflow-worker airflow tasks test tokokita_harian tentukan_jendela 2025-10-30`, note: "Baris pertama mencetak versi, misalnya 3.4.0. Daftar DAG berisi banyak contoh bawaan, karena berkas Compose menyalakan <code>AIRFLOW__CORE__LOAD_EXAMPLES</code>; cari tokokita_harian. <code>tasks test</code> mencetak log task, termasuk baris \"Jendela data: ...\"." },
        `<p>DAG baru berstatus <i>paused</i> (dijeda), karena <code>AIRFLOW__CORE__DAGS_ARE_PAUSED_AT_CREATION</code> di berkas itu bernilai true. Aktifkan lewat sakelar di UI atau <code>dags unpause</code>. Dengan <code>catchup=False</code>, Airflow lalu membuat satu run untuk rentang terakhir yang sudah selesai, yaitu kemarin menurut UTC, zona waktu DAG ini. Antara pukul 00.00 dan 07.00 WIB, itu dua hari lalu menurut jam laptopmu. Ringkasannya kosong, tertulis <code>{}</code>, karena enam pesanan contoh di DAG ini hanya ada di 29–31 Oktober 2025.</p>
<p><code>tasks test</code> menjalankan satu task tanpa memeriksa urutan dan tanpa mencatat statusnya, sedangkan <code>airflow dags test</code> menjalankan satu DAG run utuh. Keduanya menerima logical date di akhir perintah.</p>
<p>Di UI, tampilan <i>grid</i> (kisi) menampilkan setiap run sebagai satu kolom. Dari halaman task kamu bisa membaca log, lalu memakai <i>Clear</i> untuk menjalankan ulang satu task yang gagal saja. Itulah jawaban untuk ops lead: apa yang jalan, apa yang gagal, dan dari mana mengulang.</p>
<h3>Selain Airflow</h3>
<p>Ada orchestrator lain berbasis Python. <b>Dagster</b> dibangun di sekitar <i>asset</i> (data yang dihasilkan), ditulis sebagai fungsi dengan <code>@dg.asset</code>. <b>Prefect</b> mengubah fungsi Python menjadi pipeline dengan dekorator untuk task dan <i>flow</i> (rangkaian task).</p>
<p>Di Microsoft Fabric, orkestrasi dikerjakan <b>pipeline</b> Data Factory, cara tanpa kode. Fabric juga punya <b>Apache Airflow job</b>. Halaman Microsoft Learn-nya (diperbarui Juni 2026) mencantumkan Airflow 2.10.5, jadi impornya memakai jalur lama <code>airflow.decorators</code>.</p>`,
      ],
      cek: {
        q: "Sepuluh menit berlalu dan DAG-mu tetap tidak ada di daftar, padahal DAG contoh lain tampil. Langkah pertamamu?",
        opsi: [
          { t: "Melihat daftar error impor", benar: true, kenapa: "Berkas yang gagal dibaca tidak muncul sebagai DAG, dan errornya tercatat di list-import-errors." },
          { t: "Menyalakan sakelar unpause", kenapa: "DAG yang dijeda tetap tampil di daftar. Yang belum terbaca tidak punya sakelar." },
          { t: "Mengubah catchup menjadi True", kenapa: "catchup mengatur run yang dibuat, bukan apakah berkasnya berhasil dibaca." },
        ],
      },
      latihan: ["pipe-03-14", "pipe-03-15", "pipe-03-16"],
    },
  ],
  perintah: [
    { kelompok: "Jadwal cron", bentuk: "menit jam tanggal bulan hari perintah\n@daily\n@hourly", arti: "Lima kolom waktu cron. Cron hanya tahu jam, tidak tahu urutan.", lain: true },
    { kelompok: "Menulis DAG", bentuk: "from airflow.sdk import dag, task, DAG\nwith DAG(dag_id=..., schedule=..., start_date=..., catchup=False):\n@dag(...)\ndef nama(): ...\nnama()", arti: "Dua cara menulis DAG. Fungsi @dag harus dipanggil di akhir berkas.", lain: true },
    { bentuk: "BashOperator(task_id=..., bash_command=...)\n@task()\ndef langkah(ds=None, data_interval_start=None): ...", arti: "Operator siap pakai dan task dari fungsi Python. Nilai kembalian diteruskan lewat XCom (kecil saja).", lain: true },
    { kelompok: "Urutan", bentuk: "a >> b >> c\n[a, b] >> c\nchain(a, b, c)\nc(b(a()))", arti: "Cara menyatakan dependensi. Daftar membuat task sejajar.", lain: true },
    { bentuk: "trigger_rule=TriggerRule.ONE_FAILED", arti: "Kapan task boleh jalan. Bawaannya all_success.", lain: true },
    { kelompok: "Jadwal dan pengulangan", bentuk: "schedule=CronDataIntervalTimetable(\"0 0 * * *\")\nstart_date=pendulum.datetime(2025, 10, 1, tz=\"UTC\")\ncatchup=False", arti: "Teks cron biasa memberi run satu titik waktu; CronDataIntervalTimetable memberi rentang.", lain: true },
    { bentuk: "default_args={\"retries\": 2, \"retry_delay\": timedelta(minutes=1)}\n@task(retries=3)", arti: "Mengulang task yang gagal. Task harus idempoten.", lain: true },
    { kelompok: "Pengaturan, menunggu, dan batas", bentuk: "Variable.get(nama, default=nilai, deserialize_json=True)\n{{ conn.nama_koneksi.host }}\nAIRFLOW_VAR_NAMA\nAIRFLOW_CONN_NAMA", arti: "Membaca nilai dan sambungan tanpa menulisnya di kode. Panggil Variable.get di dalam task.", lain: true },
    { bentuk: "@task.sensor(poke_interval=300, timeout=7200, mode=\"reschedule\")\nPokeReturnValue(is_done=..., xcom_value=...)\nsoft_fail=True", arti: "Sensor menunggu sesuatu. reschedule tidak menahan tempat kerja.", lain: true },
    { bentuk: "pool=\"nama\"\npool_slots=2\npriority_weight=2", arti: "Membatasi task yang jalan bersamaan dan urutannya.", lain: true },
    { kelompok: "Menjalankan di laptop", bentuk: "docker compose up airflow-init\ndocker compose up\ndocker compose ps\ndocker compose down --volumes --remove-orphans", arti: "Menyiapkan, menyalakan, memeriksa, dan menghapus Airflow.", lain: true },
    { bentuk: "docker compose run --rm airflow-worker airflow dags list\n... airflow dags list-import-errors\n... airflow dags unpause nama\n... airflow tasks test nama_dag task 2025-10-30\n... airflow dags test nama_dag 2025-10-30", arti: "Memeriksa dan mencoba DAG. tasks test tidak memeriksa urutan.", lain: true },
    { bentuk: "airflow backfill create --dag-id nama --from-date tgl --to-date tgl --dry-run\nairflow variables set kunci nilai\nairflow connections add nama --conn-uri alamat\nairflow pools set nama slot \"keterangan\"", arti: "Mengisi periode lama dan membuat pengaturan dari terminal.", lain: true },
  ],
  tsql: [],
  summary: [
    "Cron hanya menjalankan perintah pada jam tertentu; orkestrasi menambah urutan langkah, retry, riwayat, dan backfill.",
    "DAG berisi task beserta urutannya. Operator adalah cetakan task; urutan ditulis dengan >> atau, di TaskFlow API, dengan memanggil fungsi.",
    "Airflow 3: impor dari airflow.sdk, BashOperator di provider standard, catchup bawaannya False, execution_date diganti logical_date.",
    "Teks cron di schedule memberi run satu titik waktu (start = end). CronDataIntervalTimetable memberi rentang, dan run dibuat di akhir rentangnya.",
    "Task membaca data berdasarkan data_interval_start dan data_interval_end, bukan jam sekarang.",
    "XCom hanya untuk nilai kecil; data besar disimpan di berkas atau tabel dan alamatnya yang dikirim.",
    "retries dan retry_delay mengulang task yang gagal, jadi task harus idempoten: upsert atau delete-insert per data interval.",
    "Task sejajar ditulis [a, b] >> c. Trigger rule bawaan all_success; all_done dan one_failed dipakai untuk pembersih dan peringatan.",
    "Password disimpan di Connection, nilai pengaturan di Variable, keduanya di luar berkas DAG.",
    "Sensor menunggu kejadian (reschedule untuk jeda panjang); pool membatasi task yang jalan bersamaan.",
    "Task yang gagal dibaca dari lognya per percobaan; upstream_failed berarti sebabnya di task hulu.",
    "Di laptop: unduh docker-compose.yaml resmi, buat folder dags/logs/plugins/config dan .env, docker compose up airflow-init, docker compose up, lalu buka http://localhost:8080 (airflow/airflow).",
  ],
  drills,
};
