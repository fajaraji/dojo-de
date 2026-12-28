// Bab Airflow lanjutan. Fakta Airflow, Dagster, dan Prefect dibaca lewat Context7 (28 Des 2026); sumber per klaim: docs/riset/2026-12-28-sumber-pipe-07.md.
// Airflow tidak bisa dijalankan di sini: berkas DAG ditampilkan untuk dibaca, dan logikanya ditiru dengan Python biasa.
import { drills } from "./soal/pipe-07.js";

export default {
  id: "pipe-07",
  part: "pipeline",
  title: "Airflow lanjutan: sensor, mapping, alert, dan uji DAG",
  topik: "dynamic task mapping, TaskGroup, branch, deferrable, callback, deadline, backoff, XCom, hook, asset, DagBag, dag.test, executor, backfill",
  lead: "DAG TokoKita yang dulu tiga langkah kini menunggu berkas dari banyak partner, dan kegagalannya ketahuan terlambat. Di akhir bab kamu bisa membuat task sebanyak datanya, menunggu tanpa memboroskan pekerja, memberi kabar saat gagal atau telat, mengujinya sebelum tayang, dan memilih executor dengan alasan.",
  minutes: 160,
  goals: [
    "Membuat task sebanyak isi data dengan <code>.expand()</code> dan merapikannya dengan TaskGroup.",
    "Memilih cabang jalan dan memilih <code>trigger_rule</code> untuk penggabungannya.",
    "Membedakan sensor <code>poke</code>, <code>reschedule</code>, dan deferrable.",
    "Memasang callback kegagalan, deadline, dan jeda ulang yang membesar.",
    "Menjadwalkan DAG dari asset, bukan hanya dari jam.",
    "Menguji DAG dengan <code>DagBag</code> dan <code>dag.test()</code>.",
    "Menjelaskan kapan pindah dari LocalExecutor, menjalankan backfill, dan membandingkan Airflow dengan Dagster dan Prefect.",
  ],
  terms: [
    { term: "dynamic task mapping", def: "Membuat salinan task sebanyak isi daftar yang baru diketahui saat DAG berjalan." },
    { term: "TaskGroup", def: "Kelompok task di dalam satu DAG, supaya gambar DAG bisa dilipat dan dibaca." },
    { term: "deferrable", def: "Cara menunggu dengan melepas pekerja; yang memantau adalah proses triggerer." },
    { term: "triggerer", def: "Proses Airflow yang memantau banyak penungguan sekaligus untuk task yang sedang ditunda." },
    { term: "callback", def: "Fungsi yang dipanggil Airflow saat keadaan task atau DAG berubah, misalnya gagal." },
    { term: "deadline", def: "Batas waktu sebuah run; kalau terlewat, Airflow memanggil callback walau run belum selesai." },
    { term: "asset", def: "Nama sebuah data yang dihasilkan task. DAG lain bisa dijadwalkan berjalan saat data itu diperbarui." },
    { term: "executor", def: "Bagian Airflow yang menentukan di mana dan bagaimana task dijalankan." },
    { term: "hook", def: "Pustaka penghubung ke sistem luar yang membaca alamat dan sandi dari connection." },
    { term: "provider", def: "Paket Python terpisah berisi operator, hook, dan sensor untuk satu sistem." },
  ],
  introduces: ["py:import graphlib", "py:import asyncio", "py:import itertools"],
  sections: [
    {
      title: "Jumlah berkasnya baru diketahui saat jalan",
      topik: "dynamic task mapping, .expand, .partial",
      isi: [
        `<p>Partner TokoKita bertambah. Kemarin mereka mengirim tiga berkas penjualan, hari ini lima. DAG dari <a href="#pipe-03">bab 26</a> punya satu task per berkas yang diketik tangan, sehingga partner baru berarti mengubah kode.</p>
<blockquote class="tiket" lang="en"><b>Data ops, ticket</b><p>Each partner file should load as its own task, so one bad file does not block the others.</p></blockquote>
<p><i>Its own task</i> berarti kegagalan dan pengulangan dihitung per berkas. <b>Dynamic task mapping</b> membuat salinan task sebanyak isi daftar yang baru ada saat run. <code>.expand()</code> menyebut argumen yang berbeda tiap salinan, dan <code>.partial()</code> menyebut yang sama untuk semua.</p>`,
        { lang: "file", filename: "dags/muat_partner.py", code: `from airflow.sdk import dag, task

@dag(schedule=None, catchup=False)
def muat_partner():
    @task
    def daftar_berkas() -> list[str]:
        return ["sg.csv", "my.csv", "ph.csv"]

    @task(retries=2, max_active_tis_per_dag=4,
          map_index_template="{{ nama }}")
    def muat(folder: str, berkas: str) -> int:
        from airflow.sdk import get_current_context
        get_current_context()["nama"] = berkas
        return len(berkas)

    @task
    def jumlahkan(hasil) -> None:
        print(sum(hasil))

    jumlahkan(muat.partial(folder="/data/masuk").expand(berkas=daftar_berkas()))

muat_partner()`, note: "Airflow membuat satu salinan <code>muat</code> per nama berkas. <code>jumlahkan</code> menerima semua hasilnya sekaligus. <code>map_index_template</code> memberi nama salinan di UI, sebagai ganti nomor 0, 1, 2." },
        `<p>Dua daftar di <code>.expand()</code> menghasilkan semua pasangannya (<i>cross product</i>), bukan pasangan berurutan. Kalau kamu ingin pasangan tertentu, kirim daftar kamus lewat <code>.expand_kwargs()</code>. Bedanya bisa dilihat dengan Python biasa:</p>`,
        { lang: "py", code: `import itertools

negara = ["sg", "my", "ph"]
tanggal = ["2025-10-30", "2025-10-31"]

silang = list(itertools.product(negara, tanggal))
print("expand dua daftar:", len(silang), "salinan")
print(silang[:3])

tertentu = [{"negara": "sg", "tanggal": "2025-10-31"},
            {"negara": "ph", "tanggal": "2025-10-30"}]
print("expand_kwargs:", len(tertentu), "salinan")`, note: "3 kali 2 menjadi 6 salinan. <code>expand_kwargs</code> membuat persis sebanyak kamus yang kamu kirim." },
        `<p>Tiga batas yang perlu diingat. Daftar kosong membuat task itu berstatus <i>skipped</i>, jadi task sesudahnya perlu <code>trigger_rule="none_failed"</code> kalau tetap harus jalan. Daftar lebih panjang dari <code>max_map_length</code> (bawaan 1024) membuat task pengirim daftar gagal. <code>max_active_tis_per_dag</code> membatasi salinan yang jalan bersamaan, dihitung dari semua run yang aktif.</p>`,
      ],
      cek: {
        q: "<code>muat.expand(negara=[\"sg\",\"my\"], hari=[1,2,3])</code> membuat berapa salinan?",
        opsi: [
          { t: "3 salinan", kenapa: "Itu hitungan kalau daftar dipasangkan berurutan. expand membuat semua pasangan." },
          { t: "6 salinan", benar: true, kenapa: "Dua daftar di expand menghasilkan semua kombinasinya, 2 kali 3." },
          { t: "5 salinan", kenapa: "Jumlah dua daftar tidak dipakai; yang dipakai hasil kalinya." },
        ],
      },
      latihan: ["pipe-07-01", "pipe-07-02"],
    },
    {
      title: "Gambar DAG berisi tiga puluh kotak",
      topik: "TaskGroup, task_group",
      isi: [
        `<p>Setiap sumber punya langkah ambil, periksa, dan muat. Sepuluh sumber berarti tiga puluh kotak task di layar, dan orang yang berjaga malam sulit menemukan yang merah. <b>TaskGroup</b> membungkus task yang berhubungan menjadi satu kotak yang bisa dibuka.</p>`,
        { lang: "file", filename: "dags/sumber.py", code: `from airflow.sdk import dag, task, task_group

@dag(schedule=None, catchup=False)
def sumber_harian():
    @task
    def ambil(nama: str) -> str:
        return f"/data/{nama}.parquet"

    @task
    def periksa(alamat: str) -> str:
        return alamat

    @task_group(default_args={"retries": 3})
    def olah_sumber(nama: str):
        return periksa(ambil(nama))

    @task
    def selesai():
        pass

    olah_sumber.expand(nama=["toko", "partner"]) >> selesai()

sumber_harian()`, note: "Kelompok ini juga dipakai bersama dynamic task mapping: tiap nama mendapat rantai ambil lalu periksa sendiri. <code>default_args</code> pada kelompok menimpa milik DAG, dan argumen di task menimpa keduanya." },
        `<p>Secara bawaan, id task di dalam kelompok diawali nama kelompoknya, sehingga <code>ambil</code> di kelompok <code>olah_sumber</code> menjadi <code>olah_sumber.ambil</code>. Ini yang kamu tulis saat menunjuk task lewat CLI atau cabang. Awalan bisa dimatikan dengan <code>prefix_group_id=False</code>, lalu kamu sendiri yang menjamin id tetap unik.</p>`,
        { lang: "py", code: `kelompok = {"toko": ["ambil", "periksa", "muat"],
            "partner": ["ambil", "periksa", "muat"]}

id_task = [f"{g}.{t}" for g, isi in kelompok.items() for t in isi]
print(len(id_task), "task,", len(set(id_task)), "id unik")
print(id_task[:3])`, note: "Tanpa awalan, hanya tiga nama berbeda untuk enam task. Dengan awalan, keenamnya unik." },
      ],
      cek: {
        q: "Task <code>muat</code> ada di dalam TaskGroup <code>partner</code> dengan pengaturan bawaan. Apa id-nya?",
        opsi: [
          { t: "partner.muat", benar: true, kenapa: "Id kelompok dipasang sebagai awalan dengan titik." },
          { t: "muat", kenapa: "Itu hanya kalau prefix_group_id dimatikan." },
          { t: "partner_muat", kenapa: "Pemisah yang dipakai Airflow adalah titik." },
        ],
      },
      latihan: ["pipe-07-03"],
    },
    {
      title: "Hari Minggu tidak ada berkas partner",
      topik: "branch, trigger_rule",
      isi: [
        `<p>Partner tidak mengirim apa pun di hari Minggu. DAG tetap harus membuat laporan, tetapi langkah memuat partner harus dilewati. <code>@task.branch</code> adalah task yang mengembalikan id task berikutnya (atau daftar id, atau <code>None</code>). Cabang yang tidak dipilih berstatus <i>skipped</i>.</p>`,
        { lang: "file", filename: "dags/minggu.py", code: `import pendulum
from airflow.providers.standard.operators.empty import EmptyOperator
from airflow.sdk import TriggerRule, dag, task

@dag(schedule="0 2 * * *",
     start_date=pendulum.datetime(2025, 10, 1, tz="Asia/Jakarta"), catchup=False)
def laporan_harian():
    @task.branch
    def pilih_jalur(logical_date=None):
        hari = logical_date.in_timezone("Asia/Jakarta").weekday()
        return "lewati" if hari == 6 else "muat_partner"

    muat = EmptyOperator(task_id="muat_partner")
    lewati = EmptyOperator(task_id="lewati")
    laporan = EmptyOperator(task_id="laporan",
        trigger_rule=TriggerRule.NONE_FAILED_MIN_ONE_SUCCESS)

    pilih_jalur() >> [muat, lewati] >> laporan

laporan_harian()`, note: "<code>logical_date</code> disimpan dalam UTC, dan pukul 02:00 di Jakarta masih hari sebelumnya di UTC. Karena itu diubah dulu ke zona Jakarta sebelum harinya dibaca. Angka 6 berarti Minggu." },
        `<p>Kunci halaman ini ada di <code>laporan</code>. Aturan bawaan <code>all_success</code> membuatnya ikut <i>skipped</i>, karena salah satu induknya dilewati. <code>none_failed_min_one_success</code> berarti: tidak ada induk yang gagal dan minimal satu berhasil. Ini tiruan kecil cara kedua aturan memutuskan:</p>`,
        { lang: "py", code: `def jalan(aturan, induk):
    if aturan == "all_success":
        return all(s == "success" for s in induk)
    return "failed" not in induk and "success" in induk

for induk in (["success", "skipped"], ["skipped", "skipped"], ["success", "failed"]):
    print(induk, "| all_success:", jalan("all_success", induk),
          "| none_failed_min_one_success:", jalan("lain", induk))`, note: "Baris pertama adalah kasus cabang: hanya aturan kedua yang menjalankan laporan. Kalau semua induk dilewati, atau ada yang gagal, keduanya menahan." },
        `<p><code>trigger_rule</code> lain dari bab orkestrasi masih berlaku: <code>all_done</code> untuk bersih-bersih, <code>one_failed</code> untuk peringatan. Ingat bahwa id yang dikembalikan cabang harus task tepat di hilirnya, dan id di dalam kelompok memakai awalan.</p>`,
      ],
      cek: {
        q: "Penggabung sesudah cabang berstatus skipped, padahal cabang yang dipilih sukses. Penyebab paling mungkin?",
        opsi: [
          { t: "trigger_rule bawaan all_success", benar: true, kenapa: "Induk yang dilewati membuat all_success tidak terpenuhi, dan skip menjalar." },
          { t: "Cabang mengembalikan id yang salah", kenapa: "Cabang yang dipilih sudah jalan, jadi id-nya dikenali." },
          { t: "Pool penggabung sedang penuh", kenapa: "Pool penuh membuat task antre, bukan skipped." },
        ],
      },
      latihan: ["pipe-07-04"],
    },
    {
      title: "Sepuluh sensor, sepuluh pekerja menganggur",
      topik: "sensor, poke, reschedule, deferrable, triggerer",
      isi: [
        `<p>Sepuluh partner, sepuluh sensor menunggu berkas. Worker penuh oleh task yang tidak mengerjakan apa pun, dan task muat yang sudah siap ikut antre. <b>Slot</b> pekerja adalah jatah task yang bisa jalan bersamaan.</p>
<div class="tw"><table class="t"><tr><th>Cara menunggu</th><th>Slot pekerja</th><th>Kapan dipakai</th></tr>
<tr><td><code>mode="poke"</code> (bawaan)</td><td>dipegang terus</td><td>cek tiap beberapa detik, tunggu singkat</td></tr>
<tr><td><code>mode="reschedule"</code></td><td>dipegang hanya saat mengecek</td><td>jeda cek menit ke atas</td></tr>
<tr><td><code>deferrable=True</code></td><td>dilepas selama menunggu</td><td>operator yang mendukungnya, tunggu lama</td></tr></table></div>
<p>Pada <b>deferrable</b>, task menyerahkan pekerjaan menunggu kepada <b>triggerer</b>, proses terpisah yang menjalankan banyak penungguan sekaligus memakai <code>asyncio</code> (<a href="#py-11">bab data yang lebih besar dari memori</a>). Begitu kejadian terdeteksi, task dilanjutkan di pekerja. Operator harus menyediakan dukungannya.</p>`,
        { lang: "file", filename: "dags/tunggu_berkas.py", code: `from airflow.providers.standard.sensors.filesystem import FileSensor

tunggu = FileSensor(
    task_id="tunggu_sg",
    filepath="/data/masuk/sg.csv",
    poke_interval=60,
    timeout=3 * 60 * 60,
    deferrable=True,
    soft_fail=False,
)`, note: "<code>timeout</code> dihitung sejak percobaan pertama. <code>soft_fail=True</code> membuat sensor yang kehabisan waktu menjadi <i>skipped</i>, bukan gagal. Sensor juga punya <code>exponential_backoff</code> dengan batas <code>max_wait</code>." },
        `<p>Mengapa satu proses bisa memantau banyak hal? Karena saat menunggu ia tidak menghitung apa pun. Lima penungguan 0,2 detik yang dijalankan bersamaan selesai dalam kira-kira satu kali tunggu:</p>`,
        { lang: "py", code: `import asyncio, time

async def tunggu(nama):
    await asyncio.sleep(0.2)
    return nama

mulai = time.time()
hasil = await asyncio.gather(*[tunggu(n) for n in ["sg", "my", "ph", "th", "vn"]])
print(hasil)
print("kurang dari 0,9 detik:", time.time() - mulai < 0.9)`, note: "Kalau berurutan butuh 1 detik. Triggerer memakai pola yang sama; kapasitas bawaannya 1000 pemicu per proses." },
        `<p>Secara bawaan task yang sedang ditunda tidak memakai slot pool; pool bisa diatur supaya ikut menghitungnya. Sensor tanpa pilihan itu tetap bisa memakai <code>reschedule</code>. Nilai bawaan <code>deferrable</code> untuk operator yang mendukung bisa diubah sekali di konfigurasi <code>[operators] default_deferrable</code>. Kalau kamu menulis operator sendiri, ia menunda dirinya dengan <code>self.defer(...)</code>, lalu Airflow memanggil metode lanjutan yang kamu sebut.</p>`,
      ],
      cek: {
        q: "Sensor mengecek tiap 10 menit selama 4 jam dan tidak mendukung deferrable. Mode mana yang masuk akal?",
        opsi: [
          { t: "poke, supaya kejadian cepat terdeteksi", kenapa: "Poke menahan satu slot 4 jam untuk pekerjaan yang hampir selalu menunggu." },
          { t: "reschedule", benar: true, kenapa: "Jeda 10 menit panjang, jadi slot dilepas di antara pengecekan." },
          { t: "Tanpa timeout supaya tidak gagal", kenapa: "Tanpa batas, sensor bisa menunggu berkas yang tidak pernah datang." },
        ],
      },
      latihan: ["pipe-07-05", "pipe-07-06"],
    },
    {
      title: "Gagal pukul 2 pagi, siapa yang dikabari?",
      topik: "callback, on_failure_callback",
      isi: [
        `<p>Run malam ini merah, dan orang pertama yang tahu justru manajer yang membuka laporan pukul 8. <b>Callback</b> adalah fungsi yang dipanggil Airflow saat keadaan berubah. <code>on_failure_callback</code> dipanggil saat gagal, <code>on_retry_callback</code> saat akan diulang, <code>on_success_callback</code> saat sukses, <code>on_execute_callback</code> tepat sebelum jalan, dan <code>on_skipped_callback</code> saat task melempar <code>AirflowSkipException</code>.</p>`,
        { lang: "file", filename: "dags/kabar.py", code: `from airflow.sdk import DAG, task

def kabari(context):
    ti = context["ti"]
    print(f"GAGAL {ti.dag_id}.{ti.task_id} percobaan {ti.try_number}")

with DAG("muat_toko", schedule=None,
         default_args={"retries": 2, "on_failure_callback": kabari}):

    @task
    def muat():
        raise ValueError("berkas kosong")

    muat()`, note: "Lewat <code>default_args</code> callback berlaku untuk semua task. Kalau ditulis di luar <code>default_args</code>, langsung sebagai <code>DAG(..., on_failure_callback=kabari)</code>, ia dipanggil sekali saat run DAG-nya gagal." },
        `<p>Argumennya <code>context</code>, kamus berisi informasi run. Coba tiru penyusunan pesannya:</p>`,
        { lang: "py", code: `def pesan(context):
    return "GAGAL {task} untuk {tanggal} (percobaan {ke}): {sebab}".format(
        task=context["task_id"], tanggal=context["ds"],
        ke=context["try_number"], sebab=context["exception"])

contoh = {"task_id": "muat", "ds": "2025-10-31", "try_number": 3,
          "exception": "berkas kosong"}
print(pesan(contoh))`, note: "Kamusnya dibuat sendiri di sini; bentuk asli dari Airflow jauh lebih lengkap. Pesan yang baik menyebut apa, untuk periode mana, dan sebabnya." },
        `<aside class="jebak"><p>Callback yang error tidak memberi kabar apa pun, jadi kamu harus tahu tempat mencarinya. Callback yang dipasang langsung di <code>DAG(...)</code> dijalankan oleh dag processor, dan errornya ada di log dag processor, yang secara bawaan tidak tampil di UI. Callback milik task (contoh di atas) biasanya dijalankan oleh proses task itu sendiri, sehingga di Airflow 3 errornya tercatat di log task. Halaman dokumentasinya menyebut log dag processor untuk semua callback, jadi kalau di satu tempat tidak ada, cek yang satunya. Callback juga tidak dipanggil kalau status diubah dari UI atau CLI, hanya kalau perubahan terjadi karena pekerja menjalankan task.</p></aside>
<p>Airflow juga menyediakan <i>notifier</i>, kelas siap pakai untuk mengirim ke layanan tertentu, dari paket <b>provider</b> (paket tambahan untuk satu sistem). Callback boleh berupa daftar, sehingga beberapa fungsi dipanggil untuk satu kejadian.</p>`,
      ],
      cek: {
        q: "<code>on_failure_callback</code> dipasang langsung di <code>DAG(...)</code>, lalu gagal mengirim pesan karena ada salah ketik di dalamnya. Di mana kamu mencari errornya?",
        opsi: [
          { t: "Di log task yang gagal itu", kenapa: "Callback milik DAG tidak dijalankan oleh proses task, jadi log task tidak memuatnya. Callback milik task lain ceritanya." },
          { t: "Di log dag processor", benar: true, kenapa: "Callback tingkat DAG dijalankan oleh dag processor, sehingga errornya tercatat di lognya." },
          { t: "Di tabel XCom milik task itu", kenapa: "XCom menyimpan hasil antar task, bukan error callback." },
        ],
      },
      latihan: ["pipe-07-07"],
    },
    {
      title: "Run belum gagal, tetapi sudah terlambat",
      topik: "deadline, DeadlineAlert",
      isi: [
        `<p>Laporan harus siap pukul 06:00. Suatu pagi run tidak gagal, hanya lambat, sehingga tidak ada callback yang jalan. Fitur SLA (janji batas waktu selesai) milik Airflow 2 sudah dihapus di Airflow 3.0, dan sejak 3.1 penggantinya <b>Deadline Alerts</b> (contoh di bawah memakai cara impor sejak 3.2). <b>Deadline</b> dihitung dari sebuah titik acuan ditambah selang, dan kalau run belum selesai saat itu lewat, callback dipanggil.</p>`,
        { lang: "file", filename: "plugins/kabar_telat.py dan dags/batas.py", code: `# plugins/kabar_telat.py
async def telat(context, **kwargs):
    print("laporan terlambat:", context["dag_run"])

# dags/batas.py
from datetime import timedelta
import pendulum
from airflow.sdk import DAG, AsyncCallback, DeadlineAlert, DeadlineReference
from kabar_telat import telat

with DAG("laporan_pagi", schedule="0 2 * * *",
         start_date=pendulum.datetime(2025, 10, 1, tz="Asia/Jakarta"),
         deadline=DeadlineAlert(
             reference=DeadlineReference.DAGRUN_LOGICAL_DATE,
             interval=timedelta(hours=4),
             callback=AsyncCallback(telat),
         )):
    ...`, note: "Tiga hal wajib: acuan, selang, dan callback. Zona waktu di <code>start_date</code> membuat pukul 2 berarti pukul 2 waktu Jakarta, sehingga batasnya pukul 06:00 Jakarta. Acuan lain di antaranya <code>DAGRUN_QUEUED_AT</code> (saat run masuk antrean). Callback asinkron dijalankan triggerer, jadi fungsinya harus bisa di-import olehnya. Dokumentasi Airflow menaruhnya di folder <code>plugins</code>. Sesudah fungsi itu diubah, triggerer perlu dimulai ulang." },
        { lang: "py", code: `from datetime import datetime, timedelta

logical = datetime(2025, 10, 31, 2, 0)
antre = datetime(2025, 10, 31, 2, 0, 5)
selesai = datetime(2025, 10, 31, 6, 25)

for nama, acuan, selang in [("logical_date + 4 jam", logical, timedelta(hours=4)),
                            ("antre + 1 jam", antre, timedelta(hours=1))]:
    batas = acuan + selang
    print(nama, "-> batas", batas.strftime("%H:%M:%S"), "| terlambat:", selesai > batas)`, note: "Run selesai 06:25, lewat dari kedua batas. Acuan logical date cocok untuk janji jam tertentu, acuan antre cocok untuk membatasi lama kerja." },
        `<p>Batas selalu dihitung dari acuan ditambah selang. Selang boleh negatif, dan itu berguna kalau acuannya jam yang pasti (<code>DeadlineReference.FIXED_DATETIME</code>): acuan pukul 10:00 dengan selang minus 30 menit memberi peringatan pukul 09:30. Pada Airflow 3.1 fitur ini berstatus percobaan dan bisa berubah, jadi baca catatan rilis versimu. Untuk memberi tahu lewat layanan luar, <code>AsyncCallback</code> bisa membungkus notifier.</p>`,
      ],
      cek: {
        q: "Kebutuhannya: \"beri tahu kalau laporan belum jadi pukul 06:00, walau belum gagal\". Alat yang pas?",
        opsi: [
          { t: "on_failure_callback pada task laporan", kenapa: "Ia hanya jalan saat gagal. Run yang lambat tidak memicunya." },
          { t: "Deadline pada DAG", benar: true, kenapa: "Deadline memicu callback berdasarkan waktu, tanpa menunggu run selesai." },
          { t: "retries yang lebih banyak", kenapa: "Retry mengulang kegagalan, tidak memberi kabar tentang keterlambatan." },
        ],
      },
      latihan: ["pipe-07-08"],
    },
    {
      title: "Database sumber restart, dan tiga retry habis dalam 15 menit",
      topik: "retry_exponential_backoff, max_retry_delay",
      isi: [
        `<p>Database sumber restart sekitar 20 menit. Task dengan <code>retries=3</code> dan <code>retry_delay</code> 5 menit mencoba lagi pada menit ke-5, 10, dan 15, lalu menyerah. Jeda yang membesar (<i>exponential backoff</i>) memberi sistem lawan waktu pulih.</p>`,
        { lang: "file", filename: "dags/ulang.py", code: `from datetime import timedelta
from airflow.sdk import task

@task(retries=4,
      retry_delay=timedelta(minutes=5),
      retry_exponential_backoff=2.0,
      max_retry_delay=timedelta(minutes=30))
def ambil_sumber():
    ...`, note: "Di versi yang dibaca untuk bab ini (3.4), <code>retry_exponential_backoff</code> menerima angka pengali. Versi lama hanya menerima <code>True</code>, yang artinya pengali 2.0. Angka 0 atau <code>False</code> mematikannya." },
        `<p>Jeda ke-n minimal <code>retry_delay x pengali^(n-1)</code>. Airflow menambah tambahan acak yang tetap untuk satu percobaan, sebesar di bawah jeda minimal itu, supaya banyak task tidak mengetuk bersamaan. Lalu hasilnya dipotong <code>max_retry_delay</code>.</p>`,
        { lang: "py", code: `dasar, pengali, batas = 5, 2.0, 30
total = 0
for ke in range(1, 5):
    minimal = dasar * pengali ** (ke - 1)
    bawah = min(minimal, batas)
    atas = min(2 * minimal, batas)
    total += bawah
    print(f"retry {ke}: {bawah:.0f} sampai {atas:.0f} menit")
print("paling cepat habis sesudah", int(total), "menit")`, note: "Empat percobaan ulang mencakup minimal 65 menit, jauh di atas 20 menit restart. Retry keempat dipotong menjadi 30 menit." },
        `<p>Retry hanya berguna untuk gangguan sementara, dan task harus aman diulang (idempoten). Berkas yang kolomnya salah akan gagal sama berapa kali pun diulang. Di pengaturan global, <code>max_task_retry_delay</code> membatasi jeda ke 86400 detik (satu hari) secara bawaan.</p>`,
      ],
      cek: {
        q: "retry_delay 2 menit, pengali 3, tanpa batas. Berapa jeda minimal sebelum percobaan ulang ketiga?",
        opsi: [
          { t: "18 menit", benar: true, kenapa: "2 dikali 3 pangkat 2 adalah 18." },
          { t: "6 menit", kenapa: "Itu jeda sebelum percobaan ulang kedua." },
          { t: "8 menit", kenapa: "Pengali dipakai sebagai perkalian berulang, bukan tambahan." },
        ],
      },
      latihan: ["pipe-07-09"],
    },
    {
      title: "Mengirim 12.007 baris lewat XCom",
      topik: "XCom, batasnya",
      isi: [
        `<p>Task ambil mengembalikan seluruh tabel pesanan sebagai daftar kamus, dan task olah menerimanya. Di laptop lancar, di produksi database Airflow membengkak. XCom secara bawaan disimpan di database milik Airflow, yang cocok untuk nilai kecil.</p>`,
        { lang: "py", code: `import json

baris = [{"order_id": 100000 + i, "status": "completed", "total": 150000}
         for i in range(12007)]
alamat = "/data/pesanan/2025-10-31.parquet"

print("isi tabel:", len(json.dumps(baris)), "byte")
print("alamat saja:", len(json.dumps(alamat)), "byte")`, note: "Data buatan seukuran tabel pesanan TokoKita: sekitar 744 ribu byte dibanding 34. Kirim alamatnya, biar task berikutnya membaca datanya sendiri." },
        `<p>Cara kerja XCom di TaskFlow: nilai <code>return</code> disimpan, lalu diberikan sebagai argumen task hilir. Kalau datanya memang harus lewat XCom dan besar, backend XCom bisa diganti lewat konfigurasi <code>[core] xcom_backend</code>, misalnya supaya isinya disimpan di penyimpanan objek. Database-nya lalu hanya menyimpan penunjuk.</p>
<aside class="kerja"><p>Aturan praktis: XCom membawa alamat, jumlah baris, dan tanggal. Data tinggal di berkas atau tabel. Alamat yang memuat tanggal run membuat task aman diulang, karena menulis ke tempat yang sama.</p></aside>`,
      ],
      cek: {
        q: "Task hulu membuat berkas 2 GB. Apa yang sebaiknya dikembalikan?",
        opsi: [
          { t: "Isi berkasnya sebagai teks", kenapa: "Isi sebesar itu masuk ke database Airflow." },
          { t: "Alamat berkasnya", benar: true, kenapa: "Task hilir membaca sendiri dari penyimpanan bersama." },
          { t: "DataFrame hasil baca", kenapa: "Sama besarnya, ditambah harus diubah agar bisa disimpan." },
        ],
      },
      latihan: ["pipe-07-10"],
    },
    {
      title: "Kode sambungan disalin ke delapan task",
      topik: "hook, provider, connection, Variable, pool",
      isi: [
        `<p>Delapan task membuka sambungan database dengan kode yang sama, masing-masing membaca host dan sandi sendiri. Saat sandi diganti, tiga task terlewat. <b>Hook</b> adalah pustaka penghubung yang membaca <b>connection</b> dan mengurus sambungannya. Hook, operator, dan sensor untuk satu sistem dikemas sebagai paket <b>provider</b>, dipasang seperti paket Python biasa.</p>`,
        { lang: "file", filename: "dags/hitung.py", code: `from airflow.providers.postgres.hooks.postgres import PostgresHook
from airflow.sdk import Variable, task

@task(pool="db_toko")
def hitung_pesanan(ds=None):
    hook = PostgresHook(postgres_conn_id="gudang_db")
    batas = Variable.get("minimal_pesanan", default="1")
    jumlah = hook.get_records(
        "select count(*) from app.orders where order_ts::date = %s",
        parameters=[ds])[0][0]
    if jumlah < int(batas):
        raise ValueError(f"hanya {jumlah} pesanan untuk {ds}")
    return jumlah`, note: "Paket <code>apache-airflow-providers-postgres</code> berisi <code>PostgresHook</code>. Kode hanya menyebut nama connection, tanpa host atau sandi. <code>Variable</code> dibaca di dalam task, dan <code>pool</code> membatasi task yang menyerbu database bersamaan." },
        `<p>SQL dengan <code>%s</code> di atas mengirim tanggal sebagai parameter, bukan disambung ke teks, sehingga nilai berisi kutip tidak mengubah perintah. Query-nya bisa dicoba di sini dengan tanggal yang sudah diisi:</p>`,
        { sql: "select count(*) as jumlah\nfrom app.orders\nwhere order_ts::date = date '2025-10-31';", note: "Ini query yang dikirim hook untuk <code>ds</code> 2025-10-31. Jumlah nol akan membuat task gagal dengan pesan jelas." },
        `<p>Connection dan Variable bisa diisi dari variabel lingkungan <code>AIRFLOW_CONN_GUDANG_DB</code> dan <code>AIRFLOW_VAR_MINIMAL_PESANAN</code>, atau dari layanan penyimpan rahasia di luar Airflow, misalnya HashiCorp Vault atau AWS Secrets Manager. Airflow menyebut sambungan ke layanan seperti itu <i>secrets backend</i>. Jangan memanggil <code>Variable.get</code> di luar task: berkas DAG dibaca berulang, dan setiap bacaan menjadi permintaan.</p>`,
      ],
      cek: {
        q: "Apa keuntungan utama memakai hook dibanding membuka sambungan sendiri di tiap task?",
        opsi: [
          { t: "Sandi dan alamat diurus di satu connection", benar: true, kenapa: "Saat sandi berubah, cukup ubah connection, kodenya tetap." },
          { t: "Query otomatis berjalan lebih cepat", kenapa: "Hook mengurus sambungan, bukan mengubah rencana query." },
          { t: "Task tidak perlu lagi retry", kenapa: "Gangguan sementara tetap bisa terjadi." },
        ],
      },
      latihan: ["pipe-07-11"],
    },
    {
      title: "Laporan jalan pukul 4, muatnya baru selesai pukul 5",
      topik: "asset, outlets, schedule",
      isi: [
        `<p>DAG laporan dijadwalkan pukul 04:00 dengan harapan muat sudah selesai. Hari ini muat selesai 05:10, dan laporan memakai data kemarin. Lebih baik laporan menunggu datanya, bukan jam. <b>Asset</b> adalah nama sebuah data, ditulis sebagai alamat (URI). Task yang memperbaruinya mencantumkannya di <code>outlets</code>, dan DAG lain menjadikannya jadwal.</p>`,
        { lang: "file", filename: "dags/asset.py", code: `from airflow.sdk import DAG, Asset, task

pesanan = Asset("s3://tokokita/pesanan")
partner = Asset("s3://tokokita/partner")

with DAG("muat_pesanan", schedule="0 2 * * *"):
    @task(outlets=[pesanan])
    def muat():
        ...
    muat()

with DAG("laporan", schedule=[pesanan, partner]):
    @task
    def buat():
        ...
    buat()`, note: "DAG <code>laporan</code> jalan setelah <b>kedua</b> asset diperbarui minimal sekali sejak run terakhirnya. Dulu fitur ini bernama Dataset. URI hanya nama; Airflow tidak membaca isi S3 itu sendiri." },
        { lang: "py", code: `butuh = {"pesanan", "partner"}
masuk = set()
for jam, kejadian in [("02:05", "pesanan"), ("02:30", "pesanan"),
                      ("05:10", "partner"), ("07:00", "partner")]:
    masuk.add(kejadian)
    if butuh <= masuk:
        print(jam, "laporan jalan")
        masuk = set()
    else:
        print(jam, "menunggu", sorted(butuh - masuk))`, note: "Laporan baru jalan 05:10. Pembaruan pesanan dua kali tidak menghasilkan dua run. Pembaruan partner pukul 07:00 mulai mengumpulkan putaran berikutnya." },
        `<p>Ekspresi <code>pesanan | partner</code> menjalankan DAG saat salah satu diperbarui, dan <code>&amp;</code> berarti keduanya. <code>AssetOrTimeSchedule</code> menggabungkan jam dan asset, misalnya paling lambat tiap Rabu pukul 01:00 walau data tidak berubah. Cara ringkas lain: dekorator <code>@asset</code> menulis satu asset dan task pembuatnya sekaligus. Task bisa menempelkan keterangan pada kejadian asset, misalnya jumlah baris, dan task hilir membacanya lewat <code>inlet_events</code>.</p>`,
      ],
      cek: {
        q: "DAG dijadwalkan <code>[pesanan, partner]</code>. Hanya pesanan yang diperbarui tiga kali. Berapa run laporan?",
        opsi: [
          { t: "Tiga, satu per pembaruan", kenapa: "Daftar berarti semua asset harus diperbarui dulu." },
          { t: "Nol", benar: true, kenapa: "partner belum pernah diperbarui, jadi syarat belum terpenuhi." },
          { t: "Satu, sesudah pembaruan ketiga", kenapa: "Banyaknya pembaruan satu asset tidak menggantikan asset lain." },
        ],
      },
      latihan: ["pipe-07-12"],
    },
    {
      title: "DAG baru hilang dari UI setelah di-merge",
      topik: "DagBag, uji impor dan struktur",
      isi: [
        `<p>Sebuah pull request lolos review, lalu DAG-nya tidak muncul di UI karena salah nama impor. Tes pertama paling murah: <b>muat semua berkas DAG</b> dan pastikan tidak ada error. <code>DagBag</code> adalah kumpulan DAG yang dibaca Airflow dari folder.</p>`,
        { lang: "file", filename: "tests/test_dag.py", code: `import pytest
from airflow.dag_processing.dagbag import DagBag

@pytest.fixture()
def dagbag():
    return DagBag()

def test_tanpa_error_impor(dagbag):
    assert dagbag.import_errors == {}

def test_struktur(dagbag):
    dag = dagbag.get_dag(dag_id="muat_toko")
    assert dag is not None
    for t in dag.tasks:
        assert t.retries >= 1, t.task_id`, note: "Jalankan dengan pytest di CI. Uji kedua memeriksa aturan tim, misalnya setiap task boleh diulang." },
        `<p>Struktur DAG pada dasarnya kamus "task ke induknya". Dua hal bisa diperiksa dengan Python biasa: urutannya bisa disusun (tidak ada lingkaran) dan aturan tim dipenuhi. Modul bawaan <code>graphlib</code> mengurutkannya:</p>`,
        { lang: "py", code: `from graphlib import TopologicalSorter, CycleError

induk = {"ambil": [], "periksa": ["ambil"], "muat": ["periksa"]}
print(list(TopologicalSorter(induk).static_order()))

induk["ambil"] = ["muat"]
try:
    list(TopologicalSorter(induk).static_order())
except CycleError as e:
    print("ada lingkaran:", e.args[1])`, note: "DAG berarti graf tanpa lingkaran. Airflow menolaknya saat impor, sehingga uji impor di atas menangkapnya." },
      ],
      cek: {
        q: "Apa yang dibuktikan <code>assert dagbag.import_errors == {}</code>?",
        opsi: [
          { t: "Semua berkas DAG bisa dimuat tanpa error", benar: true, kenapa: "Ia menangkap salah impor, salah sintaks, dan lingkaran dependensi." },
          { t: "Semua task akan sukses saat dijalankan", kenapa: "Isi task tidak dijalankan saat berkas dimuat." },
          { t: "Data sumber sudah tersedia", kenapa: "Uji ini tidak menyentuh data." },
        ],
      },
      latihan: ["pipe-07-13"],
    },
    {
      title: "Ingin menjalankan seluruh DAG tanpa menunggu jadwal",
      topik: "dag.test, uji logika sebagai fungsi biasa",
      isi: [
        `<p>Kamu ingin melihat seluruh DAG jalan di laptop sebelum push. <code>dag.test()</code> menjalankan satu run penuh dalam satu proses Python, sehingga bisa dipasangi debugger. Task yang gagal langsung terlihat di keluaran, tetapi task lain yang tidak bergantung padanya tetap dijalankan.</p>`,
        { lang: "file", filename: "dags/muat_toko.py (bagian bawah)", code: `dag_toko = muat_toko()

if __name__ == "__main__":
    dag_toko.test()` },
        { lang: "shell", code: `airflow db migrate
python dags/muat_toko.py`, note: "Dua syarat: database metadata sudah disiapkan (<code>db migrate</code>, SQLite lokal cukup), dan berkas berada di folder DAG yang dikenal Airflow. Dengan <code>use_executor=True</code>, ia memakai executor di konfigurasi." },
        `<p>Perhatikan: <code>dag.test()</code> benar-benar membuat run, jadi task yang menulis ke database sungguhan akan menulis. Arahkan connection ke database latihan. <code>airflow tasks test</code> dari bab orkestrasi menjalankan satu task saja.</p>
<p>Lapisan termurah tetap fungsi Python biasa. Keluarkan logika dari task ke fungsi yang tidak mengimpor Airflow, lalu uji dengan pytest:</p>`,
        { lang: "py", code: `def jendela(ds):
    from datetime import date, timedelta
    akhir = date.fromisoformat(ds)
    return (akhir - timedelta(days=1)).isoformat(), akhir.isoformat()

assert jendela("2025-10-31") == ("2025-10-30", "2025-10-31")
assert jendela("2025-03-01") == ("2025-02-28", "2025-03-01")
print("lulus")`, note: "Batas bulan ikut diuji. Task Airflow tinggal memanggil fungsi ini, jadi pengujiannya tidak butuh Airflow." },
        `<p>Susunan yang lazim: fungsi biasa diuji di setiap commit, <code>DagBag</code> di CI (<a href="#pipe-05">bab 28</a>), dan <code>dag.test()</code> sebelum merge perubahan besar.</p>`,
      ],
      cek: {
        q: "Uji mana yang paling cocok untuk aturan hitung potongan di dalam sebuah task?",
        opsi: [
          { t: "Fungsi biasa yang diuji pytest", benar: true, kenapa: "Cepat, tanpa database Airflow, dan kasus batas mudah ditulis." },
          { t: "DagBag yang memuat semua DAG", kenapa: "Uji impor tidak menjalankan isi task." },
          { t: "Menunggu run terjadwal di produksi", kenapa: "Kesalahan baru ketahuan setelah mengenai data asli." },
        ],
      },
      latihan: ["pipe-07-14"],
    },
    {
      title: "Antrean task makin panjang. Ganti executor?",
      topik: "executor, LocalExecutor, CeleryExecutor",
      isi: [
        `<p>Muat malam kini mulai pukul 2 dan baru selesai menjelang pagi, dan task banyak yang antre. Sebelum menambah mesin, ketahui siapa yang menjalankan task. <b>Executor</b> menentukan di mana task dijalankan.</p>
<div class="tw"><table class="t"><tr><th>Executor</th><th>Task jalan di</th><th>Cocok saat</th></tr>
<tr><td><code>LocalExecutor</code></td><td>proses anak di mesin scheduler</td><td>satu mesin masih cukup</td></tr>
<tr><td><code>CeleryExecutor</code></td><td>pekerja tetap yang mengambil dari antrean</td><td>butuh beberapa mesin pekerja</td></tr>
<tr><td><code>KubernetesExecutor</code></td><td>pod baru per task (pod: satu tempat container berjalan di Kubernetes)</td><td>sumber daya atau image berbeda per task</td></tr></table></div>
<p>Berkas Compose dari bab orkestrasi memakai layanan <code>airflow-worker</code>, pola Celery. Pada LocalExecutor, proses task berbagi memori dengan scheduler; di container, lonjakan memori bisa membuat scheduler dimatikan. Celery memisahkan pekerja dari scheduler, dengan harga komponen tambahan yang harus dijaga.</p>`,
        `<p>Cek dulu batasan yang sudah ada, karena antrean sering berasal dari sana:</p>`,
        { lang: "py", code: `parallelism = 32          # batas proses, bawaan
per_run = 16              # max_active_tasks_per_dag, bawaan
pool_db = 3               # pool db_toko

siap = 30                 # task muat yang butuh database
print("jalan sekaligus:", min(siap, parallelism, per_run, pool_db))
print("tanpa pool:", min(siap, parallelism, per_run))`, note: "Pool 3 slot yang membatasi, bukan executor. Menambah mesin tidak mengubah angka pertama." },
        `<p>Executor diatur di <code>[core] executor</code>. Beberapa executor bisa dipakai sekaligus, ditulis dipisah koma seperti <code>LocalExecutor,CeleryExecutor</code>. Yang pertama menjadi bawaan, dan task bisa memilih lewat argumen <code>executor=</code>. Pindah kalau mesin tunggal sudah jenuh di CPU atau memori, task saling mengganggu, atau sebagian butuh lingkungan berbeda. Ukur dulu, baru pindah.</p>`,
      ],
      cek: {
        q: "Task menumpuk, CPU mesin hanya 20%, semua task memakai pool 3 slot. Langkah pertama?",
        opsi: [
          { t: "Pindah ke CeleryExecutor dengan lima mesin", kenapa: "Pool tetap 3, jadi mesin tambahan menganggur." },
          { t: "Periksa dan naikkan slot pool bila database kuat", benar: true, kenapa: "Pembatasnya pool, bukan tenaga mesin." },
          { t: "Tambah retries di semua task", kenapa: "Retry mengulang kegagalan, tidak mengurangi antrean." },
        ],
      },
      latihan: ["pipe-07-15"],
    },
    {
      title: "Mengisi ulang satu minggu yang salah",
      topik: "backfill dari UI dan CLI",
      isi: [
        `<p>Rumus potongan salah sejak 25 Oktober dan sudah diperbaiki. Run lama sukses dengan angka salah, jadi harus dijalankan ulang. <b>Backfill</b> membuat run untuk rentang tanggal. Dari UI: buka halaman DAG, tekan <i>Trigger</i>, pilih <i>Backfill</i>, isi rentang.</p>`,
        { lang: "shell", code: `airflow backfill create --dag-id tokokita_harian \\
  --from-date 2025-10-25 --to-date 2025-10-31 \\
  --reprocess-behavior completed \\
  --max-active-runs 2 --run-backwards --dry-run`, note: "<code>--dry-run</code> hanya menampilkan rencana. Di UI pilihan reprocess bernama <i>Missing Runs</i> (<code>none</code>, bawaan), <i>Missing and Errored Runs</i> (<code>failed</code>), dan <i>All Runs</i> (<code>completed</code>). Untuk memperbaiki angka run yang sukses, hanya <code>completed</code> yang mengulangnya." },
        { lang: "py", code: `ada = {"2025-10-25": "success", "2025-10-26": "failed", "2025-10-27": "success"}
rentang = [f"2025-10-{h}" for h in range(25, 30)]

for pilih in ("none", "failed", "completed"):
    if pilih == "none":
        jalan = [d for d in rentang if d not in ada]
    elif pilih == "failed":
        jalan = [d for d in rentang if ada.get(d) != "success"]
    else:
        jalan = rentang
    print(pilih, len(jalan), jalan)`, note: "Tiruan ini memakai lima tanggal saja, 25 sampai 29 Oktober. <code>none</code> membuat 2 run, <code>failed</code> 3, dan <code>completed</code> 5." },
        `<p>Pilihan lain: <code>--max-active-runs</code> membatasi run backfill bersamaan, <code>--run-backwards</code> mendahulukan tanggal terbaru (tidak bisa kalau ada task <code>depends_on_past</code>, yang menunggu run sebelumnya), dan <code>--dag-run-conf</code> mengirim JSON. Di UI, DAG yang sedang <i>paused</i> ditanya: <i>Unpause</i>, <i>Drain</i> (selesaikan lalu pause lagi), atau <i>Keep paused</i>. Kode yang dipakai backfill bisa dipilih dengan <code>--run-on-latest-version</code>, yang masih bersifat percobaan.</p>`,
      ],
      cek: {
        q: "Run yang sukses harus diulang karena rumusnya salah. Pilihan reprocess mana?",
        opsi: [
          { t: "none, atau Missing Runs", kenapa: "Hanya tanggal tanpa run yang dibuat." },
          { t: "failed", kenapa: "Run sukses tidak ikut diulang." },
          { t: "completed, atau All Runs", benar: true, kenapa: "Hanya pilihan ini yang mengulang run yang sudah sukses." },
        ],
      },
      latihan: ["pipe-07-16"],
    },
    {
      title: "Pewawancara bertanya: kenapa tidak Dagster atau Prefect?",
      topik: "Airflow, Dagster, Prefect",
      isi: [
        `<p>Timmu memakai Airflow, dan di wawancara muncul pertanyaan tentang dua orchestrator Python lain. Jawaban yang baik membandingkan cara pikirnya, bukan menyatakan satu pemenang.</p>
<div class="tw"><table class="t"><tr><th></th><th>Airflow</th><th>Dagster</th><th>Prefect</th></tr>
<tr><td>Satuan utama</td><td>DAG berisi task; asset sebagai jadwal</td><td>asset (data yang dihasilkan)</td><td>flow dan task dari fungsi Python</td></tr>
<tr><td>Jadwal</td><td><code>schedule</code> pada DAG</td><td><code>ScheduleDefinition</code> dengan cron</td><td>jadwal pada deployment</td></tr>
<tr><td>Jalan saat data berubah</td><td>jadwal asset</td><td>sensor, atau <code>AutomationCondition</code></td><td>trigger dari kejadian pada deployment</td></tr>
<tr><td>Pengulangan</td><td><code>retries</code>, <code>retry_delay</code>, backoff</td><td><code>RetryPolicy</code></td><td><code>retries</code>, <code>retry_delay_seconds</code></td></tr>
<tr><td>Cek data</td><td>task atau operator pemeriksa</td><td><code>asset_check</code> menempel pada asset</td><td>task atau kode pemeriksa di flow</td></tr></table></div>`,
        { lang: "file", filename: "perbandingan.py", code: `# Dagster
import dagster as dg

@dg.asset
def pesanan():
    ...

# Prefect
from prefect import flow, task

@task(retries=3, retry_delay_seconds=60)
def ambil():
    ...

@flow
def harian():
    ambil()`, note: "Di Dagster, nama fungsi menjadi nama data. Di Prefect, fungsi biasa berubah menjadi flow. Potongan ini untuk dibaca." },
        `<p>Pendapat umum yang bisa kamu pakai, dengan alasan: Airflow cocok kalau tim sudah memakainya dan butuh banyak paket provider; Dagster menarik kalau cara berpikirmu "data apa yang harus segar"; Prefect menarik kalau ingin menambah penjadwalan pada kode Python yang sudah ada. Pilihan juga bergantung pada siapa yang akan menjaganya. Ketiganya berubah cepat, jadi cek dokumentasi sebelum memutuskan.</p>`,
      ],
      cek: {
        q: "Alat mana yang menjadikan data yang dihasilkan sebagai satuan utama penulisan?",
        opsi: [
          { t: "Dagster", benar: true, kenapa: "Kodenya ditulis sebagai asset, yaitu data yang dihasilkan fungsi." },
          { t: "Prefect", kenapa: "Satuan utamanya flow dan task." },
          { t: "Cron", kenapa: "Cron hanya menjalankan perintah pada jam tertentu." },
        ],
      },
      latihan: ["pipe-07-17", "pipe-07-18"],
    },
  ],
  perintah: [
    { kelompok: "Bentuk DAG", bentuk: "tugas.partial(a=x).expand(b=daftar)\n.expand_kwargs([{...}])\nmax_active_tis_per_dag, map_index_template", arti: "Salinan task sebanyak isi daftar.", lain: true },
    { bentuk: "@task_group\nprefix_group_id=False", arti: "Mengelompokkan task; id berawalan nama kelompok.", lain: true },
    { bentuk: "@task.branch\ntrigger_rule=\"none_failed_min_one_success\"", arti: "Memilih cabang dan menggabungkannya lagi.", lain: true },
    { kelompok: "Menunggu dan gagal", bentuk: "mode=\"poke\" | \"reschedule\"\ndeferrable=True, timeout, soft_fail", arti: "Cara sensor menunggu.", lain: true },
    { bentuk: "on_failure_callback, on_retry_callback, on_success_callback", arti: "Fungsi yang dipanggil saat keadaan berubah.", lain: true },
    { bentuk: "deadline=DeadlineAlert(reference, interval, callback)", arti: "Kabar kalau run terlambat.", lain: true },
    { bentuk: "retries, retry_delay, retry_exponential_backoff, max_retry_delay", arti: "Mengulang dengan jeda yang membesar.", lain: true },
    { kelompok: "Data dan sambungan", bentuk: "Asset(uri), outlets=[...], schedule=[a, b], a | b\nAssetOrTimeSchedule, @asset", arti: "Jadwal berdasarkan data yang diperbarui.", lain: true },
    { bentuk: "PostgresHook(postgres_conn_id=...).get_records(sql, parameters=[...])", arti: "Query lewat connection, tanpa sandi di kode.", lain: true },
    { kelompok: "Menguji dan menjalankan", bentuk: "DagBag().import_errors\ndag.test()", arti: "Uji impor dan jalan penuh di laptop.", lain: true },
    { bentuk: "[core] executor = LocalExecutor,CeleryExecutor\nexecutor=\"CeleryExecutor\"", arti: "Menentukan di mana task jalan.", lain: true },
    { bentuk: "airflow backfill create --dag-id --from-date --to-date\n--reprocess-behavior --max-active-runs --run-backwards --dry-run", arti: "Menjalankan ulang rentang tanggal.", lain: true },
  ],
  tsql: [],
  summary: [
    "Jumlah task yang baru diketahui saat jalan memakai .expand(); daftar kosong membuat task skipped.",
    "TaskGroup merapikan gambar; penggabung sesudah cabang butuh trigger_rule yang tahan skip.",
    "Menunggu lama: deferrable kalau didukung, kalau tidak reschedule.",
    "Callback untuk kegagalan, deadline untuk keterlambatan, backoff untuk gangguan sementara.",
    "XCom membawa alamat, bukan data.",
    "Asset menjadwalkan berdasarkan data, bukan jam.",
    "Uji berlapis: fungsi biasa, DagBag, dag.test().",
    "Sebelum mengganti executor, cek parallelism, max_active_tasks, dan pool.",
    "Di backfill, run yang sudah sukses hanya diulang dengan pilihan completed. Untuk satu run tertentu, Clear juga bisa.",
  ],
  sumber: [
    { judul: "Airflow: Dynamic task mapping", url: "https://airflow.apache.org/docs/apache-airflow/stable/authoring-and-scheduling/dynamic-task-mapping.html" },
    { judul: "Airflow: Deferrable operators", url: "https://airflow.apache.org/docs/apache-airflow/stable/authoring-and-scheduling/deferring.html" },
    { judul: "Airflow: Deadline alerts", url: "https://airflow.apache.org/docs/apache-airflow/stable/howto/deadline-alerts.html" },
    { judul: "Airflow: Assets", url: "https://airflow.apache.org/docs/apache-airflow/stable/authoring-and-scheduling/assets.html" },
    { judul: "Airflow: Executor", url: "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/executor/index.html" },
    { judul: "Airflow: Backfill", url: "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/backfill.html" },
    { judul: "Dagster: dokumentasi", url: "https://dagster.io/docs" },
    { judul: "Prefect: dokumentasi", url: "https://docs.prefect.io" },
  ],
  drills,
};
