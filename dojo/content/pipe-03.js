// Bagian 5, bab 3: Orkestrasi dengan Apache Airflow (tiket L03, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta tentang Airflow dicek dari airflow.apache.org/docs (Airflow 3.4.0, rilis 6 Nov 2026), PowerShell dari learn.microsoft.com,
// format cron dari man7.org (crontab(5), proyek cronie), Docker Compose dari docs.docker.com. Context7 tidak dipakai (kuota habis,
// disetujui pemilik kursus). Dicek ulang 30 Nov dari repo resmi apache/airflow tag 3.4.0 (situs docs tidak terjangkau), lihat catatan sumber. Catatan sumber: docs/riset/2026-11-27-sumber-pipe-03.md. Angka data dihitung dengan tools/query.mjs dan Pyodide.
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

export default {
  id: "pipe-03",
  part: "pipeline",
  title: "Orkestrasi dengan Apache Airflow",
  minutes: 90,
  goals: [
    "Menjelaskan beda menjadwalkan skrip dengan cron dan mengorkestrasi pipeline.",
    "Membaca dan menulis DAG Airflow 3: task, operator, dependensi dengan <code>&gt;&gt;</code>, dan TaskFlow API (<code>@dag</code>, <code>@task</code>).",
    "Mengatur jadwal dengan <code>schedule</code>, <code>start_date</code>, dan <code>catchup</code>, lalu menjelaskan data interval dan logical date.",
    "Memakai retry dan XCom dengan benar, dan membuat task yang idempoten.",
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
  ],
  introduces: [],
  sections: [
    {
      title: "Dari cron ke orkestrasi",
      html: `<p>Pipeline TokoKita dari bab sebelumnya punya beberapa langkah: ambil pesanan baru, olah, lalu muat ke tabel tujuan. Pipeline ini harus jalan sendiri setiap hari.</p>
<p>Cara paling sederhana adalah <b>cron</b>, penjadwal perintah di Linux. Satu baris jadwal cron berisi lima kolom waktu: menit (0–59), jam (0–23), tanggal (1–31), bulan (1–12), dan hari dalam minggu (0–7, 0 dan 7 sama-sama Minggu), lalu perintah yang dijalankan. Tanda <code>*</code> berarti "setiap nilai". Jadi <code>0 0 * * *</code> berarti setiap hari pukul 00:00. Cron juga mengenal singkatan seperti <code>@daily</code> (sama dengan <code>0 0 * * *</code>) dan <code>@hourly</code> (setiap awal jam).</p>
<p>Cron hanya tahu jam. Ia tidak tahu bahwa "muat" harus menunggu "olah" selesai, tidak mengulang langkah yang gagal, dan tidak mencatat hari mana yang sudah berhasil.</p>
<p><b>Orkestrasi</b> menjawab kekurangan itu: mengatur urutan langkah, menunggu langkah sebelumnya, mengulang yang gagal, mencatat riwayat setiap jalannya, dan menjalankan ulang periode lama. Alat yang melakukannya disebut <i>orchestrator</i> (pengatur). Bab ini memakai Apache Airflow, platform sumber terbuka untuk mengembangkan, menjadwalkan, dan memantau alur kerja. Menurut dokumentasinya, Airflow cocok untuk alur kerja terjadwal yang punya awal dan akhir yang jelas, dan semuanya ditulis sebagai kode Python.</p>`,
      examples: [],
    },
    {
      title: "Airflow 3 dan bagian-bagiannya",
      html: `<p>Versi stabil terbaru saat bab ini ditulis adalah <b>Airflow 3.4.0</b> (rilis 6 November 2026). Airflow terdiri dari beberapa program yang bekerja bersama:</p>
<ul><li><b><i>Scheduler</i></b> (penjadwal): memicu DAG run sesuai jadwal dan mengirim task yang siap dijalankan.</li>
<li><b><i>Dag processor</i></b>: membaca berkas DAG (berkas Python) dan menyimpan hasilnya ke database Airflow.</li>
<li><b><i>API server</i></b>: menyediakan API dan tampilan web (UI). Di Airflow 2 bagian ini bernama <i>webserver</i>.</li>
<li><b><i>Metadata database</i></b>: database milik Airflow sendiri (biasanya PostgreSQL) yang menyimpan keadaan DAG, task, dan pengaturan.</li>
<li><b><i>Worker</i></b> (pelaksana): menjalankan task yang dikirim scheduler. <b><i>Triggerer</i></b> menjalankan task yang sedang menunggu kejadian luar.</li></ul>
<p>Contoh untuk Airflow 2 sering gagal di Airflow 3, karena:</p>
<ul><li>Impor baru: <code>from airflow.sdk import dag, task, DAG</code>. Jalur lama <code>airflow.decorators</code> dan <code>airflow.models.dag</code> sudah usang.</li>
<li>Operator dasar seperti <code>BashOperator</code> pindah ke paket <code>apache-airflow-providers-standard</code>.</li>
<li><code>catchup</code> kini bawaannya <code>False</code>.</li>
<li>Variabel <code>execution_date</code> dihapus; pakai <code>logical_date</code>.</li>
<li><i>Dataset</i> berganti nama menjadi <i>asset</i>, penanda data yang bisa memicu DAG saat diperbarui. Bab ini hanya memakai jadwal waktu.</li>
</ul>`,
      examples: [],
    },
    {
      title: "DAG, task, operator, dan dependensi",
      html: `<p><b>DAG</b> adalah singkatan <i>directed acyclic graph</i>: graf berarah (setiap panah punya arah) tanpa putaran (tidak ada jalan yang kembali ke titik awal). Di Airflow, DAG berisi semua yang dibutuhkan untuk menjalankan satu alur kerja: daftar task, urutannya, jadwal, dan pengaturan lain. Dokumentasi Airflow 3 menulisnya "Dag".</p>
<p><b>Task</b> adalah satu langkah di dalam DAG, satuan terkecil yang dijalankan. <b>Operator</b> adalah cetakan task siap pakai. <code>BashOperator</code> menjalankan perintah bash (shell Linux, karena Airflow berjalan di Linux), dan <code>PythonOperator</code> memanggil fungsi Python. Operator lain tersedia sebagai paket <i>provider</i> (paket tambahan), misalnya <code>SQLExecuteQueryOperator</code> untuk menjalankan SQL.</p>
<p>Urutan task ditulis dengan operator <code>&gt;&gt;</code>: <code>ekstrak &gt;&gt; transformasi</code> berarti transformasi baru jalan setelah ekstrak berhasil. Task yang berada tepat sebelum task lain disebut <i>upstream</i> (hulu), yang tepat sesudahnya disebut <i>downstream</i> (hilir). <code>&lt;&lt;</code> menulis arah sebaliknya.</p>
<p>Berkas DAG adalah berkas Python biasa. Contoh di bawah memakai <code>with DAG(...):</code>; semua task yang dibuat di dalam blok itu menjadi milik DAG tersebut. <code>schedule=None</code> (juga nilai bawaannya) berarti DAG hanya jalan kalau dipicu manual.</p>
<p>Kesalahan umum: menaruh pekerjaan berat (query database, panggilan API) di luar fungsi task. Kode di luar task dijalankan setiap kali dag processor membaca berkas, dan berkas dibaca ulang setiap 30 detik secara bawaan.</p>`,
      examples: [
        { lang: "file", filename: "dags/contoh_operator.py", code: DAG_OPERATOR, note: "Isi berkas untuk laptop, bukan kode yang dijalankan di browser (Python di browser tidak punya Airflow). Tiga task BashOperator dirangkai dengan &gt;&gt;: ekstrak, lalu transformasi, lalu muat. Kalau transformasi gagal, muat tidak dijalankan." },
      ],
    },
    {
      title: "TaskFlow API: @dag dan @task",
      html: `<p><b>TaskFlow API</b> adalah cara menulis DAG dengan <i>dekorator</i>, yaitu baris berawalan <code>@</code> di atas <code>def</code> yang mengubah fungsi biasa menjadi sesuatu yang lain. <code>@dag</code> mengubah fungsi menjadi DAG, dan <code>@task</code> mengubah fungsi menjadi task. Fungsi DAG harus dipanggil sekali di akhir berkas (<code>tokokita_harian()</code>) supaya Airflow menemukannya.</p>
<p>Urutan task tidak ditulis dengan <code>&gt;&gt;</code>, melainkan dengan memanggil fungsi seperti Python biasa: <code>laporkan(hitung_ringkasan(tentukan_jendela()))</code>. Airflow membaca bahwa <code>hitung_ringkasan</code> memakai hasil <code>tentukan_jendela</code>, jadi harus menunggu task itu.</p>
<p>Nilai kembalian task dikirim lewat <b>XCom</b> (<i>cross-communication</i>), yang disimpan di database Airflow. Dokumentasi Airflow menegaskan XCom hanya untuk data kecil dan tidak untuk nilai besar seperti DataFrame. Pada contoh, yang dikirim hanya dua teks tanggal dan satu dict ringkasan. Untuk data besar, simpan ke berkas atau tabel, lalu kirim alamatnya saja lewat XCom. Nilai XCom juga harus bisa diubah ke bentuk yang bisa disimpan (<i>serializable</i>), misalnya angka, teks, list, dan dict.</p>
<p>Task bisa menerima informasi tentang run-nya dengan menulis nama variabel Airflow sebagai parameter, misalnya <code>data_interval_start=None</code> atau <code>ds=None</code>. <code>ds</code> adalah logical date (dibahas di bawah) dalam format <code>YYYY-MM-DD</code>.</p>
<p>Logikanya ada di fungsi biasa <code>ringkas_pesanan</code>, yang tidak bergantung pada Airflow sehingga bisa diuji tanpa Airflow. Task hanya membungkusnya.</p>`,
      examples: [
        { lang: "file", filename: "dags/tokokita_harian.py", code: DAG_HARIAN, note: "DAG harian dengan tiga task. <code>default_args</code> berlaku untuk semua task: setiap task boleh diulang 2 kali dengan jeda 1 menit. <code>CronDataIntervalTimetable</code> dibahas di bagian berikut." },
      ],
    },
    {
      title: "Jadwal, start_date, data interval, dan logical date",
      html: `<p><code>schedule</code> menentukan kapan DAG jalan. Isinya bisa teks cron seperti <code>"0 0 * * *"</code> atau <code>"@daily"</code>. <code>start_date</code> adalah waktu paling awal yang boleh dijadwalkan. Tulis dengan zona waktu, misalnya <code>pendulum.datetime(2025, 10, 1, tz="UTC")</code>; <i>pendulum</i> adalah pustaka tanggal yang ikut terpasang bersama Airflow.</p>
<p>Setiap kali DAG jalan, Airflow membuat <b>DAG run</b>. Setiap DAG run punya <b>data interval</b>, rentang waktu data yang menjadi tanggung jawabnya, dari <code>data_interval_start</code> sampai <code>data_interval_end</code>. <b>Logical date</b> adalah tanggal yang menandai run itu, dan nilainya sama dengan <code>data_interval_start</code>.</p>
<p>Ada dua cara Airflow 3 membentuk data interval dari jadwal cron:</p>
<ul><li><b>Bawaan</b> (<code>CronTriggerTimetable</code>): kalau <code>schedule</code> berisi teks cron, setiap run adalah satu titik waktu. Untuk <code>"@daily"</code>, run tengah malam 31 Oktober punya <code>data_interval_start</code>, <code>data_interval_end</code>, dan logical date yang sama persis: 31 Oktober 00:00.</li>
<li><b>Ber-rentang</b> (<code>CronDataIntervalTimetable</code>): data interval adalah rentang di antara dua jadwal berurutan, dan run dibuat di <b>akhir</b> rentangnya.</li></ul>
<p>Run <code>tokokita_harian</code> (<code>CronDataIntervalTimetable("0 0 * * *")</code>) untuk pesanan 30 Oktober:</p>
<div class="tw"><table class="t"><tr><th>Nilai</th><th>Isi</th></tr>
<tr><td><code>data_interval_start</code> = logical date</td><td>2025-10-30 00:00 UTC</td></tr>
<tr><td><code>data_interval_end</code></td><td>2025-10-31 00:00 UTC</td></tr>
<tr><td>Run dibuat</td><td>2025-10-31 00:00 UTC, setelah hari 30 Oktober selesai</td></tr>
<tr><td><code>ds</code></td><td>2025-10-30</td></tr></table></div>
<p>Task membaca pesanan dengan <code>data_interval_start &lt;= order_ts &lt; data_interval_end</code>. Ini rentang setengah terbuka dari bab-bab SQL: awal ikut, akhir tidak. Karena task tidak memakai jam sekarang, menjalankan ulang run 30 Oktober minggu depan tetap mengolah 30 Oktober.</p>
<p>Zona waktu bawaan Airflow adalah UTC; tengah malam UTC adalah pukul 07:00 WIB.</p>
<p>Kesalahan umum: membaca logical date sebagai "waktu run berjalan". Pada jadwal ber-rentang, run 2025-10-30 justru berjalan 31 Oktober.</p>`,
      examples: [
        { lang: "py", code: `import datetime as dt

def jendela_harian(run_dibuat):
    selesai = dt.datetime.fromisoformat(run_dibuat)
    mulai = selesai - dt.timedelta(days=1)
    return mulai, selesai

mulai, selesai = jendela_harian("2025-10-31 00:00:00")
print("data_interval_start:", mulai)
print("data_interval_end:  ", selesai)
print("ds:", mulai.strftime("%Y-%m-%d"))`, note: "Ini bukan Airflow, hanya hitungan yang sama dengan jadwal ber-rentang harian: run yang dibuat 31 Oktober 00:00 bertanggung jawab atas 30 Oktober 00:00 sampai 31 Oktober 00:00, dan <code>ds</code>-nya 2025-10-30." },
      ],
    },
    {
      title: "catchup dan backfill",
      html: `<p>Misalkan <code>start_date</code> 1 Oktober 2025, tetapi DAG baru diaktifkan hari ini. Jadwal yang terlewat di antaranya diatur oleh <b>catchup</b>:</p>
<ul><li><code>catchup=False</code> (bawaan Airflow 3): Airflow hanya membuat satu run, untuk rentang terakhir yang sudah selesai.</li>
<li><code>catchup=True</code>: Airflow membuat run untuk setiap rentang sejak <code>start_date</code>, satu per satu dari yang paling lama, dibatasi <code>max_active_runs</code> (jumlah run yang boleh jalan bersamaan, bawaannya 16).</li></ul>
<p>Biarkan <code>catchup=False</code>, lalu jalankan periode lama dengan sengaja lewat <b>backfill</b>. Di Airflow 3, backfill dibuat dengan <code>airflow backfill create</code> dan tiga opsi wajib: <code>--dag-id</code>, <code>--from-date</code>, dan <code>--to-date</code>. Opsi <code>--reprocess-behavior</code> (<code>none</code>, <code>failed</code>, atau <code>completed</code>) menentukan apakah tanggal yang sudah punya run dijalankan lagi, dan <code>--dry-run</code> hanya menampilkan rencana tanpa menjalankannya. Backfill juga bisa dibuat dari UI: halaman DAG, tombol <i>Trigger</i>, lalu pilih <i>Backfill</i>.</p>
<p>Backfill hanya aman kalau task-nya idempoten.</p>`,
      examples: [
        { lang: "shell", code: `docker compose run --rm airflow-worker airflow backfill create --dag-id tokokita_harian --from-date 2025-10-25 --to-date 2025-10-30 --dry-run`, note: "Dijalankan dari folder Airflow di laptop (disiapkan di bagian Docker Compose di bawah). Dengan <code>--dry-run</code>, Airflow hanya menampilkan run yang akan dibuat. Hapus <code>--dry-run</code> untuk menjalankannya." },
      ],
    },
    {
      title: "Retry dan task yang idempoten",
      html: `<p>Task bisa gagal karena hal sementara: database sedang sibuk atau jaringan putus. Dengan <i>retry</i> (percobaan ulang), Airflow mengulang task yang gagal. Atur dengan <code>retries</code> (berapa kali diulang) dan <code>retry_delay</code> (jeda antarpercobaan), di <code>default_args</code> DAG atau langsung di task, misalnya <code>@task(retries=3)</code>. Bawaannya 0 kali ulang, dengan jeda 300 detik. Task yang gagal tetapi masih punya jatah ulang berstatus <code>up_for_retry</code>; kalau jatahnya habis, statusnya <code>failed</code>, dan task sesudahnya berstatus <code>upstream_failed</code> serta tidak dijalankan.</p>
<p>Karena task bisa diulang, dokumentasi Airflow meminta task diperlakukan seperti transaksi database: setiap pengulangan harus memberi hasil yang sama. Inilah sifat idempoten dari bab-bab sebelumnya, di tingkat task. Aturan praktisnya:</p>
<ul><li>Jangan hanya <code>INSERT</code>. Pengulangan akan menambah baris kembar. Pakai upsert atau delete-insert per data interval.</li>
<li>Baca data berdasarkan data interval, bukan "data terbaru" atau jam sekarang.</li>
<li>Jangan mengandalkan berkas di disk lokal untuk dibaca task lain. Task bisa dijalankan di worker yang berbeda.</li></ul>
<p>Contoh di bawah memuat ringkasan 30 Oktober dua kali, seperti saat retry. Tujuannya dict berkunci tanggal, jadi pemuatan kedua menimpa, bukan menambah.</p>`,
      examples: [
        { lang: "py", code: `tujuan = {}

def muat(tujuan, tanggal, ringkasan):
    tujuan[tanggal] = ringkasan

muat(tujuan, "2025-10-30", {"completed": 1, "processing": 2, "shipped": 15})
muat(tujuan, "2025-10-30", {"completed": 1, "processing": 2, "shipped": 15})
print(len(tujuan), tujuan)`, note: "Dua kali muat, tetap satu isian untuk 2025-10-30. Di database, padanannya adalah delete-insert per tanggal atau <code>insert ... on conflict do update</code>." },
      ],
    },
    {
      title: "Melatih logika task di browser",
      html: `<p>Python di browser tidak punya Airflow, tetapi logika task adalah fungsi Python biasa yang bisa diuji dengan <code>/data/app/orders.csv</code>. Kode di bawah memakai <code>ringkas_pesanan</code> dari DAG <code>tokokita_harian</code> untuk data interval 30 Oktober 2025.</p>
<p>Teks tanggal di CSV berformat <code>YYYY-MM-DD HH:MM:SS</code>, jadi perbandingan teks memberi urutan yang sama dengan urutan waktu. Hasilnya 18 pesanan: 1 completed, 2 processing, 15 shipped, sama dengan <code>select status, count(*) from app.orders where order_ts &gt;= '2025-10-30' and order_ts &lt; '2025-10-31' group by status</code>.</p>`,
      examples: [
        { lang: "py", code: `import csv

${RINGKAS}
with open("/data/app/orders.csv", encoding="utf-8", newline="") as f:
    pesanan = list(csv.DictReader(f))

hasil = ringkas_pesanan(pesanan, "2025-10-30 00:00:00", "2025-10-31 00:00:00")
for status in sorted(hasil):
    print(status, hasil[status])
print("total", sum(hasil.values()))`, note: "Kalau fungsi ini benar di sini, di Airflow tinggal dibungkus <code>@task</code>. Uji logika di luar Airflow lebih cepat daripada menunggu DAG run." },
      ],
    },
    {
      title: "Menjalankan Airflow di laptop dengan Docker Compose",
      html: `<p>Dokumentasi Airflow menyediakan berkas Compose resmi di halaman "Running Airflow in Docker". Berkas itu menjalankan PostgreSQL (metadata database), Redis (antrean task), API server, scheduler, dag processor, worker, dan triggerer. Syaratnya: Docker Desktop dari bab Docker, Docker Compose v2.14.0 atau lebih baru, dan memori minimal 4 GB untuk Docker. Berkas ini hanya untuk latihan di laptop; dokumentasinya menyebut berkas ini tidak memberi jaminan keamanan untuk sistem produksi.</p>
<p>Langkahnya:</p>
<ol><li>Buat folder kerja, lalu unduh <code>docker-compose.yaml</code>. Dokumentasi memakai <code>curl -LfO</code>, tetapi di Windows PowerShell 5.1 <code>curl</code> adalah nama lain <code>Invoke-WebRequest</code>, sehingga opsinya tidak dikenali. Pakai <code>Invoke-WebRequest</code> dengan <code>-OutFile</code> (simpan ke berkas). <code>-UseBasicParsing</code> mencegah PowerShell menjalankan skrip di halaman web, dan tanpa opsi ini pembaruan keamanan Windows sejak Desember 2025 menampilkan pertanyaan konfirmasi.</li>
<li>Buat empat folder: <code>dags</code> (berkas DAG), <code>logs</code> (log task dan scheduler), <code>plugins</code> (tambahan), dan <code>config</code> (pengaturan). Keempatnya dipasang ke <code>/opt/airflow/...</code> di dalam container.</li>
<li>Buat berkas <code>.env</code> berisi <code>AIRFLOW_UID=50000</code>. Di Linux nilainya nomor pengguna sendiri; di sistem lain cukup 50000.</li>
<li><code>docker compose up airflow-init</code> menyiapkan database dan membuat akun pertama. Tunggu sampai muncul <code>airflow-init-1 exited with code 0</code>.</li>
<li><code>docker compose up</code> menyalakan semua layanan. Jendela ini terus menampilkan log, jadi buka jendela PowerShell kedua di folder yang sama untuk perintah lain. <code>docker compose ps</code> harus menampilkan layanan Airflow dengan status <code>(healthy)</code>.</li>
<li>Buka <code>http://localhost:8080</code> dan masuk dengan nama pengguna <code>airflow</code> dan kata sandi <code>airflow</code>.</li></ol>
<p>Perintah Airflow dijalankan di dalam container, misalnya <code>docker compose run airflow-worker airflow info</code> (contoh dari dokumentasi). <code>docker compose run</code> menjalankan satu perintah sekali jalan di sebuah layanan, dan <code>--rm</code> menghapus container itu setelah selesai. Daftar DAG langsung berisi banyak contoh bawaan, karena berkas Compose ini menyalakan <code>AIRFLOW__CORE__LOAD_EXAMPLES</code>.</p>
<p>Untuk membersihkan semuanya, <code>docker compose down --volumes --remove-orphans</code> menghapus container dan volume database; tambahkan <code>--rmi all</code> untuk menghapus image-nya juga.</p>`,
      examples: [
        { lang: "shell", code: `New-Item -ItemType Directory -Path "$HOME\\airflow-latihan" -Force
Set-Location "$HOME\\airflow-latihan"
Invoke-WebRequest -UseBasicParsing -Uri "https://airflow.apache.org/docs/apache-airflow/3.4.0/docker-compose.yaml" -OutFile docker-compose.yaml
New-Item -ItemType Directory -Path dags, logs, plugins, config -Force
Set-Content .env "AIRFLOW_UID=50000"
Get-ChildItem`, note: "Hasil <code>Get-ChildItem</code>: empat folder dan dua berkas, <code>.env</code> dan <code>docker-compose.yaml</code> (sekitar 13 KB). Alamat unduhan memuat nomor versi 3.4.0; versi lain punya alamat sendiri." },
        { lang: "shell", code: `docker compose up airflow-init
docker compose up`, note: "Perintah pertama selesai sendiri. Perintah kedua terus berjalan dan menampilkan log semua layanan. Unduhan image pertama kali bisa memakan beberapa menit." },
        { lang: "shell", code: `docker compose ps
docker compose run --rm airflow-worker airflow version`, note: "Jalankan di jendela PowerShell kedua, di folder <code>airflow-latihan</code>. Perintah kedua mencetak versi Airflow, misalnya 3.4.0." },
      ],
    },
    {
      title: "Menaruh DAG di folder dags",
      html: `<p>Simpan <code>tokokita_harian.py</code> dari bagian TaskFlow ke folder <code>dags</code> di laptop. Folder itu adalah <code>/opt/airflow/dags</code> di dalam container, tempat dag processor mencari berkas DAG. Secara bawaan, folder diperiksa untuk berkas baru setiap 300 detik, jadi DAG baru bisa butuh sampai 5 menit sebelum muncul.</p>
<p>Kalau DAG tidak muncul, kemungkinan berkasnya gagal dibaca. <code>airflow dags list-import-errors</code> menampilkan DAG yang gagal diimpor.</p>
<p>DAG baru berstatus <i>paused</i> (dijeda): berkas Compose ini mengatur <code>AIRFLOW__CORE__DAGS_ARE_PAUSED_AT_CREATION</code> ke true. Aktifkan dengan sakelar di UI atau dengan <code>airflow dags unpause</code>. Karena <code>catchup=False</code>, Airflow lalu membuat satu run untuk rentang terakhir yang sudah selesai, yaitu hari kemarin. Hasilnya <code>{}</code>, karena enam pesanan contoh hanya ada di 29–31 Oktober 2025.</p>
<p><code>airflow tasks test</code> menjalankan satu task tanpa memeriksa dependensi dan tanpa mencatat statusnya; <code>airflow dags test</code> menjalankan satu DAG run utuh. Keduanya menerima logical date di akhir perintah.</p>
<p>Di UI, tampilan <i>grid</i> (kisi) menampilkan setiap run sebagai satu kolom, dan dari halaman task kamu bisa membaca log task. Dari sana kamu bisa <i>Clear</i> (menjalankan ulang) satu task yang gagal tanpa mengulang seluruh DAG.</p>`,
      examples: [
        { lang: "shell", code: `docker compose run --rm airflow-worker airflow dags list
docker compose run --rm airflow-worker airflow dags unpause tokokita_harian
docker compose run --rm airflow-worker airflow tasks test tokokita_harian tentukan_jendela 2025-10-30`, note: "<code>dags list</code> menampilkan semua DAG, termasuk contoh bawaan; cari baris tokokita_harian. <code>tasks test</code> menampilkan log task, termasuk baris \"Jendela data: ...\"." },
      ],
    },
    {
      title: "Alternatif Airflow, dan kaitannya dengan DP-700",
      html: `<p>Airflow bukan satu-satunya orchestrator. Dua alat lain yang juga berbasis Python:</p>
<ul><li><b>Dagster</b>: dibangun di sekitar <i>asset</i>, yang ditulis sebagai fungsi Python dengan dekorator <code>@dg.asset</code>.</li>
<li><b>Prefect</b>: menyebut dirinya mesin orkestrasi sumber terbuka yang mengubah fungsi Python menjadi pipeline, dengan dekorator untuk task dan <i>flow</i> (rangkaian task).</li></ul>
<p>Di Microsoft Fabric, platform yang diuji di DP-700, orkestrasi dikerjakan dengan <b>pipeline</b> Data Factory: menurut Microsoft Learn, cara tanpa kode. Daftar materi DP-700 memuat "Orchestrate processes": memilih antara pipeline dan notebook, merancang jadwal dan pemicu berbasis kejadian, dan pola orkestrasi dengan parameter. Fabric juga punya <b>Apache Airflow job</b> untuk menjalankan DAG Python. Halaman Microsoft Learn-nya (diperbarui Juni 2026) mencantumkan versi Airflow yang didukung 2.10.5, jadi impornya memakai jalur Airflow 2 (<code>airflow.decorators</code>), bukan <code>airflow.sdk</code>.</p>
`,
      examples: [],
    },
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
    "Di laptop: unduh docker-compose.yaml resmi, buat folder dags/logs/plugins/config dan .env, docker compose up airflow-init, docker compose up, lalu buka http://localhost:8080 (airflow/airflow).",
  ],
  drills,
};
