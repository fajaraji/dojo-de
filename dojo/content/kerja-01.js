// Bagian kerja di tim data, bab 1: menjaga layanan data tetap hidup.
// Kasus: Jumat 31 Oktober 2025, sebuah skrip menghapus tabel pembayaran TokoKita (cerita karangan).
// Daftar klaim dan URL: docs/riset/2026-12-28-sumber-kerja-01.md. Angka data dihitung dengan tools/query.mjs.
import { drills, SIAP_CADANGAN } from "./soal/kerja-01.js";

const SEBUTAN = "tabel <code>pembayaran</code> (keadaan pukul 14.20) dan salinan <code>cadangan_0100</code> (keadaan pukul 01.00)";

const INSIDEN = `(values
  (1, date '2025-09-02', 'file supplier berubah format', 40),
  (2, date '2025-09-09', 'disk staging penuh', 95),
  (3, date '2025-09-16', 'file supplier berubah format', 35),
  (4, date '2025-09-23', 'token API kedaluwarsa', 20),
  (5, date '2025-10-07', 'file supplier berubah format', 55),
  (6, date '2025-10-14', 'disk staging penuh', 80),
  (7, date '2025-10-21', 'file supplier berubah format', 30),
  (8, date '2025-10-28', 'token API kedaluwarsa', 25)
) as i(no, tanggal, sebab, menit_mati)`;

const RISIKO = `(values
  ('Cadangan ternyata tidak bisa dipulihkan', 2, 5, 'Uji restore setiap bulan', 'data engineer'),
  ('File supplier berubah format', 5, 3, 'Periksa nama kolom sebelum memuat', 'data engineer'),
  ('Disk staging penuh', 4, 3, 'Alert di 80% dan hapus berkas lama', 'platform'),
  ('Hanya satu orang paham pipeline', 3, 4, 'Runbook dan giliran berpasangan', 'data lead'),
  ('Token API kedaluwarsa', 3, 2, 'Pengingat dua minggu sebelumnya', 'data engineer')
) as r(risiko, kemungkinan, dampak, mitigasi, pemilik)`;

const RUNBOOK = `# Runbook: tabel pembayaran kosong atau baris hilang
Owner: data team      Last tested: 2025-11-21      Severity: SEV1

## Symptom (gejala)
Alert "payments row count dropped" atau tim keuangan melapor laporan kosong.

## Confirm it (pastikan dulu)
    select count(*), max(paid_ts) from app.payments;
Normal: jumlahnya naik dari kemarin, max(paid_ts) hari ini.

## Stop the damage (hentikan yang memperparah)
1. Matikan jadwal job yang menulis ke payments.
2. Jangan jalankan ulang skrip terakhir.

## Recover (pulihkan)
1. Catat jam kejadian dari log database.
2. Pulihkan ke SERVER terpisah, pada satu menit sebelum jam itu.
3. Bandingkan count(*) dan sum(amount) dengan database utama.
4. Di server terpisah: ekspor baris yang hilang ke berkas CSV (COPY).
5. Di database utama: muat berkas itu ke tabel sementara,
   lalu INSERT ... SELECT ke payments.

## Verify (buktikan pulih)
    select count(*), sum(amount) from app.payments;
Cocokkan dengan laporan penyedia pembayaran untuk jam yang hilang.

## Escalate (kapan minta tolong)
Kalau 30 menit belum ada jalan, telepon secondary. Kalau data uang hilang,
beri tahu data lead dan tim keuangan.

## Communicate (kabar)
Kirim status update setiap 30 menit di #incident.`;

const POSTMORTEM = `# Postmortem: payments table deleted, 31 Oct 2025
Status: draft          Authors: on-call data engineer

## Summary
A script meant for the staging database ran against production and deleted
all rows in app.payments. Payments were unavailable for 2h 20m.

## Impact
Finance could not see any payments from 14:20 to 16:40.
4 payments worth Rp 976,900 recorded between 01:00 and 14:20 were not in the
backup and had to be re-entered from the payment provider report.

## Timeline (WIB)
01:00  nightly backup finished
14:20  script ran with the production connection string
15:05  finance reported an empty report
15:10  on-call confirmed, incident declared SEV1
16:40  data restored and checked

## Root causes
- The same script works on staging and production, chosen only by a variable.
- The script account could delete from production.
- No alert when the row count dropped, so 45 minutes passed unnoticed.
- Restore had not been practised, so finding the backup took 30 minutes.

## What went well
The 01:00 backup was complete and restorable.

## Action items
| Action | Owner | Due |
| Remove delete permission from the script account | platform | 7 Nov |
| Alert when payments row count drops | data engineer | 7 Nov |
| Enable point-in-time recovery | platform | 21 Nov |
| Monthly restore test, written in runbook | data lead | 30 Nov |`;

const CHANGE = `Title: Enable point-in-time recovery for the TokoKita database
Requester: on-call data engineer      Approver: data lead
Window: Sunday 9 November 2025, 03:00-05:00 WIB

What changes: turn on WAL archiving (archive_mode, archive_command,
archive_timeout of 15 minutes) and take a new base backup.
Why: action item from the 31 Oct payments incident. Current RPO is up to
24 hours, the agreed RPO is 1 hour.
Risk: the database needs a restart. Archive disk can fill up.
Who is affected: the shop cannot take orders during the restart (about 5 min).
Test: tried on staging on 4 November; restored to a chosen minute.
Rollback: set archive_mode back to off and restart. No data is changed.
Verify: a new file appears in the archive, and a test restore succeeds.
Comms: note in #data one day before and when finished.`;

export default {
  id: "kerja-01",
  part: "kerja",
  title: "Menjaga layanan data tetap hidup",
  topik: "backup, restore, PITR, RPO, RTO, high availability, insiden, on-call, runbook, postmortem, change management, risiko, kapasitas",
  lead: "Suatu Jumat sore tabel pembayaran TokoKita kosong. Di bab ini kamu memulihkannya, menghitung apa yang hilang, lalu menulis dokumen yang dipakai tim supaya kejadian seperti itu tidak terulang.",
  minutes: 110,
  goals: [
    "Membuktikan sebuah cadangan bisa dipulihkan, dan menghitung RPO dan RTO dari urutan jam kejadian.",
    "Memilih antara cadangan, pemulihan ke satu titik waktu, standby, dan rencana disaster recovery.",
    "Menentukan tingkat keparahan, menulis status update dalam bahasa Inggris, dan memimpin giliran jaga dengan tertib.",
    "Menulis runbook satu halaman, postmortem tanpa menyalahkan, dan change request.",
    "Membuat daftar risiko, mencatat utang teknis, dan memperkirakan kapan penyimpanan penuh.",
  ],
  terms: [
    { term: "backup", def: "Salinan data yang disimpan terpisah supaya bisa dipakai kalau data asli rusak atau hilang. Dalam bahasa Indonesia: cadangan." },
    { term: "restore", def: "Memulihkan data dari cadangan." },
    { term: "RPO", def: "Recovery Point Objective: jumlah data paling banyak yang boleh hilang, diukur dalam waktu, misalnya 1 jam." },
    { term: "RTO", def: "Recovery Time Objective: lama paling lama layanan boleh mati sebelum pulih." },
    { term: "point-in-time recovery", def: "Memulihkan database ke keadaan pada satu jam dan menit tertentu, memakai cadangan penuh ditambah catatan semua perubahan sesudahnya." },
    { term: "WAL", def: "Write-Ahead Log: catatan setiap perubahan yang ditulis database sebelum datanya sendiri. Bisa diputar ulang." },
    { term: "high availability", def: "Rancangan supaya layanan tetap jalan menghadapi gangguan sehari-hari, misalnya satu server rusak." },
    { term: "failover", def: "Pindah otomatis atau manual ke server cadangan ketika server utama gagal." },
    { term: "disaster recovery", def: "Rencana memulihkan layanan sesudah bencana besar, misalnya satu gedung server tidak bisa dipakai." },
    { term: "business continuity", def: "Keadaan usaha tetap bisa berjalan walau ada gangguan, termasuk orang, proses, dan sistem." },
    { term: "severity", def: "Tingkat keparahan insiden, misalnya SEV1 paling berat. Menentukan seberapa cepat orang harus bertindak." },
    { term: "on-call", def: "Giliran jaga: orang yang wajib menjawab alert di luar jam kerja pada minggu itu." },
    { term: "eskalasi", def: "Meminta bantuan orang berikutnya atau yang lebih berwenang ketika masalah belum bisa diselesaikan." },
    { term: "runbook", def: "Dokumen langkah demi langkah untuk menangani satu masalah tertentu." },
    { term: "problem management", def: "Pekerjaan mencari dan menghilangkan penyebab insiden yang berulang, bukan hanya memulihkan setiap kejadian." },
    { term: "change request", def: "Permintaan tertulis untuk mengubah sistem produksi: apa, kapan, risikonya, dan cara mundur." },
    { term: "configuration management", def: "Mencatat dan mengendalikan pengaturan sistem, sehingga keadaan yang seharusnya selalu diketahui." },
    { term: "maintenance window", def: "Jendela pemeliharaan: rentang waktu yang disepakati untuk mengerjakan perubahan yang bisa mengganggu." },
    { term: "risk register", def: "Daftar risiko: hal yang bisa salah, seberapa mungkin, seberapa parah, apa mitigasinya, dan siapa pemiliknya." },
    { term: "mitigasi", def: "Tindakan untuk mengurangi kemungkinan atau dampak sebuah risiko." },
    { term: "utang teknis", def: "Pekerjaan tambahan di kemudian hari akibat jalan pintas yang diambil sekarang. Dalam bahasa Inggris: technical debt." },
  ],
  introduces: [],
  sections: [
    {
      title: "Ada cadangan tiap malam. Pernahkah dicoba dipulihkan?",
      topik: "backup, restore, pg_dump, pg_restore",
      isi: [
        `<p>Jumat, 31 Oktober 2025, pukul 14.20, seorang rekan menjalankan skrip pembersihan di database yang salah. Isinya <code>delete from pembayaran</code> tanpa <code>where</code>. Semua baris hilang. Kejadian ini karangan, tetapi datanya data latihan TokoKita.</p>
<p>Salinan data yang disimpan terpisah disebut <b>backup</b> (cadangan). Memulihkannya disebut <b>restore</b>. TokoKita punya cadangan yang dibuat tiap pukul 01.00. Di bawah ini keadaannya ditiru dengan dua tabel. Jalankan perintah penghapusannya, lalu pulihkan.</p>`,
        { sql: `${SIAP_CADANGAN}

delete from pembayaran;
insert into pembayaran select * from cadangan_0100;

select 'sekarang' as tabel, count(*) as baris, sum(amount) as total from pembayaran
union all
select 'seharusnya pukul 14.20', count(*), sum(amount)
from app.payments where paid_ts < '2025-10-31 14:20';`, note: "Baris pertama adalah hasil pemulihan. Baris kedua keadaan yang benar. Selisihnya 4 baris senilai Rp 976.900: pembayaran yang masuk sesudah pukul 01.00 tidak ada di cadangan." },
        `<p>Perhatikan urutan kerjanya: pulihkan, lalu <b>bandingkan</b> jumlah baris dan jumlah uang dengan sumber yang benar. Cadangan yang belum pernah dipulihkan belum terbukti berguna. Lembaga keamanan siber Inggris, NCSC, menyarankan cadangan diuji secara berkala untuk memastikan berfungsi.</p>
<p>Di PostgreSQL ada dua cara umum. <b>pg_dump</b> membuat potret satu database pada saat ia dijalankan, dalam bentuk SQL atau berkas arsip, yang dipulihkan dengan <code>psql</code> atau <code>pg_restore</code>. Pengguna dan peran (role) tidak ikut, jadi disimpan terpisah dengan <code>pg_dumpall --globals-only</code>. Cara kedua, salinan berkas database ditambah catatan perubahan, dibahas tiga halaman lagi.</p>`,
        { lang: "shell", linux: true, code: `pg_dump -Fc -f tokokita-2025-10-31.dump tokokita
pg_dumpall --globals-only > peran.sql

createdb tokokita_uji
pg_restore -d tokokita_uji tokokita-2025-10-31.dump`, note: "Perintah dibaca, tidak bisa dijalankan di sini. <code>-Fc</code> berarti format arsip khusus yang sudah dimampatkan. Pemulihan diuji ke database baru <code>tokokita_uji</code>, tidak ke produksi (database yang dipakai pelanggan sungguhan)." },
        `<aside class="jebak"><p>Kesalahan yang sering: menganggap tugas cadangan yang berstatus hijau di penjadwal berarti cadangannya baik. Hijau hanya berarti programnya selesai. Tabel yang lupa dimasukkan, berkas yang terpotong, dan kunci enkripsi yang hilang baru ketahuan saat dipulihkan.</p></aside>`,
      ],
      cek: {
        q: "Job cadangan TokoKita hijau setiap malam selama setahun. Apa yang masih belum kamu ketahui?",
        opsi: [
          { t: "Apakah hasilnya bisa dipulihkan dan berisi data yang benar", benar: true, kenapa: "Hanya restore percobaan, lalu membandingkan jumlah baris dan total, yang membuktikannya." },
          { t: "Apakah job itu pernah berjalan sama sekali", kenapa: "Status hijau tiap malam sudah menunjukkan job berjalan dan selesai." },
          { t: "Apakah database produksi masih menyala saat ini", kenapa: "Itu tugas monitoring, bukan hal yang dibuktikan cadangan." },
        ],
      },
      latihan: ["kerja-01-01"],
    },
    {
      title: "Berapa jam data yang hilang, dan berapa lama toko tidak bisa melihat uangnya?",
      topik: "RPO, RTO",
      isi: [
        `<p>Data lead (pemimpin tim data) bertanya dua hal: data mana yang hilang, dan kapan layanan pulih. Urutan jamnya:</p>
<div class="tw"><table class="t"><tr><th>Jam (WIB)</th><th>Kejadian</th></tr>
<tr><td>01.00</td><td>Cadangan malam selesai</td></tr>
<tr><td>14.20</td><td>Skrip menghapus semua pembayaran</td></tr>
<tr><td>15.05</td><td>Tim keuangan melapor laporan kosong</td></tr>
<tr><td>16.40</td><td>Data pulih dan sudah diperiksa</td></tr></table></div>
<p>Ada dua ukuran yang <b>disepakati sebelum kejadian</b>:</p>
<ul><li><b>RPO</b> (Recovery Point Objective): data paling banyak yang boleh hilang, diukur sebagai waktu. Yang dihitung adalah jarak dari salinan terakhir ke saat kejadian.</li>
<li><b>RTO</b> (Recovery Time Objective): lama paling lama layanan boleh mati, diukur dari saat kejadian sampai pulih.</li></ul>
<p>TokoKita menyepakati RPO 1 jam dan RTO 4 jam. Sekarang hitung yang benar-benar terjadi:</p>`,
        { sql: `select timestamp '2025-10-31 14:20' - timestamp '2025-10-31 01:00' as data_hilang,
       timestamp '2025-10-31 16:40' - timestamp '2025-10-31 14:20' as lama_mati;`, note: "Data yang hilang 13 jam 20 menit, jauh di atas RPO 1 jam. Layanan mati 2 jam 20 menit, masih di dalam RTO 4 jam. Satu target lolos, satu gagal." },
        `<p>Waktu mati dihitung sejak kejadian, bukan sejak laporan masuk. Jeda 14.20 ke 15.05 (45 menit) tidak ada yang tahu. Alert (peringatan otomatis) yang bagus memperpendek jeda itu.</p>
<p>Dari RPO kamu tahu seberapa sering salinan atau catatan perubahan harus dibuat: RPO 1 jam tidak mungkin dipenuhi oleh cadangan harian. Dari RTO kamu tahu seberapa cepat proses pemulihan harus berjalan, dan ini hanya diketahui kalau kamu pernah mengukurnya. Semakin kecil kedua angka, semakin mahal, jadi orang bisnis dan teknis memutuskannya bersama. Angka nol untuk keduanya sulit dan mahal.</p>`,
      ],
      cek: {
        q: "Tim menulis RPO 15 menit, tetapi satu-satunya salinan dibuat tiap tengah malam. Apa yang benar?",
        opsi: [
          { t: "Target itu tidak bisa dipenuhi dengan cara sekarang", benar: true, kenapa: "Kejadian sore hari akan menghilangkan belasan jam data. Perlu salinan lebih sering atau catatan perubahan." },
          { t: "Target terpenuhi selama cadangannya tidak rusak", kenapa: "Cadangan yang utuh tetap tidak memuat perubahan sesudah tengah malam." },
          { t: "Cukup RTO-nya yang diperkecil menjadi 15 menit", kenapa: "RTO mengatur lamanya mati, bukan banyaknya data yang hilang." },
        ],
      },
      latihan: ["kerja-01-02"],
    },
    {
      title: "Satu salinan di server yang sama ikut terhapus bersama aslinya",
      topik: "aturan 3-2-1, cadangan offline",
      isi: [
        `<p>Rekanmu lega karena folder cadangan ada di server database. Kalau disk server itu rusak, atau orang jahat menguasai server itu, keduanya hilang sekaligus.</p>
<p>NCSC menyebut aturan <b>3-2-1</b>: paling sedikit <b>3</b> salinan data, di <b>2</b> perangkat berbeda, dengan <b>1</b> di lokasi lain. Untuk TokoKita: database itu sendiri, satu salinan di penyimpanan terpisah, satu di wilayah lain.</p>
<p>3-2-1 tidak mewajibkan salah satu salinan <b>offline</b> (tidak tersambung). NCSC menambahkannya sebagai aturan sendiri: paling sedikit satu cadangan terputus dari jaringan, supaya satu insiden tidak bisa menjangkau semuanya sekaligus. Penyimpanan cloud tidak bisa dicabut kabelnya, jadi alternatifnya membatasi akun yang boleh menyentuhnya dan menutup akses saat tidak dipakai.</p>
<div class="tw"><table class="t"><tr><th>Pertanyaan</th><th>Kalau jawabannya tidak</th></tr>
<tr><td>Cadangan ada di perangkat selain server utama?</td><td>Disk rusak menghilangkan keduanya</td></tr>
<tr><td>Ada salinan di lokasi lain?</td><td>Kebakaran atau pemadaman wilayah menghilangkan semuanya</td></tr>
<tr><td>Akun yang menulis ke produksi tidak bisa menghapus cadangan?</td><td>Satu akun dicuri, cadangan ikut terhapus</td></tr>
<tr><td>Cadangan terenkripsi (diacak sehingga butuh kunci) dan kuncinya disimpan terpisah?</td><td>Salinan yang dicuri terbaca, atau kuncinya hilang dan cadangan tak terpakai</td></tr>
<tr><td>Lama penyimpanan (retensi) ditentukan?</td><td>Terlalu singkat: kerusakan yang baru ketahuan bulan depan tidak bisa dipulihkan</td></tr></table></div>
<p>Pertanyaan soal retensi penting karena tidak semua kerusakan terlihat hari itu juga. Kolom yang pelan-pelan diisi salah baru ketahuan saat tutup buku.</p>`,
      ],
      cek: {
        q: "Tiga salinan disimpan di tiga disk berbeda, semuanya di satu ruang server. Aturan 3-2-1 sudah dipenuhi?",
        opsi: [
          { t: "Belum, karena tidak ada salinan di lokasi lain", benar: true, kenapa: "Satu kejadian di ruangan itu, misalnya kebakaran, menghilangkan semuanya." },
          { t: "Sudah, karena jumlah salinannya tiga dan disknya beda", kenapa: "Angka 1 di aturan itu soal lokasi, dan di sini nol." },
          { t: "Sudah, asal salah satu disk dienkripsi", kenapa: "Enkripsi melindungi dari pencurian, bukan dari ruangan yang terbakar." },
        ],
      },
      latihan: ["kerja-01-03"],
    },
    {
      title: "Bisakah kita kembali ke pukul 14.19, satu menit sebelum salahnya?",
      topik: "point-in-time recovery (PITR), WAL, Azure SQL Database",
      isi: [
        `<p>Empat pembayaran hilang karena salinan hanya diambil pukul 01.00. Database bisa mencatat setiap perubahan. Kalau catatan itu disimpan, kamu mulai dari salinan penuh, lalu <b>memutar ulang</b> perubahan sampai menit yang diinginkan. Ini <b>point-in-time recovery</b> (PITR). Di PostgreSQL catatan perubahan itu bernama <b>WAL</b> (Write-Ahead Log).</p>
<p>Idenya bisa ditiru dengan pandas. Salinan pukul 01.00 adalah titik awal, dan setiap pembayaran sesudahnya adalah satu catatan perubahan:</p>`,
        { lang: "py", code: `import pandas as pd

bayar = pd.read_csv("/data/app/payments.csv", parse_dates=["paid_ts"])
salinan = bayar[bayar["paid_ts"] < "2025-10-31 01:00"]
catatan = bayar[(bayar["paid_ts"] >= "2025-10-31 01:00") & (bayar["paid_ts"] < "2025-10-31 14:20")]

def pulihkan(sampai):
    diputar = catatan[catatan["paid_ts"] < sampai]
    return pd.concat([salinan, diputar])

for jam in ["2025-10-31 01:00", "2025-10-31 12:00", "2025-10-31 14:19"]:
    hasil = pulihkan(jam)
    print(jam[11:], len(hasil), int(hasil["amount"].sum()))`, note: "Makin mendekati 14.19, makin banyak catatan yang diputar ulang. Pada 14.19 jumlahnya sama dengan keadaan sebelum penghapusan. Penghapusan pukul 14.20 tidak ikut diputar, karena kita berhenti sebelumnya." },
        `<p>Di PostgreSQL asli langkahnya: aktifkan pengarsipan WAL, ambil <b>base backup</b> (salinan seluruh berkas database), lalu saat memulihkan, salin base backup itu, beri tahu cara mengambil WAL lewat <code>restore_command</code>, tentukan titik berhentinya, dan nyalakan server. Titik berhenti harus sesudah base backup selesai.</p>`,
        { lang: "file", filename: "postgresql.conf (bagian pemulihan)", code: `# sebelum ada masalah: simpan setiap berkas WAL
wal_level = replica
archive_mode = on
archive_command = 'test ! -f /arsip/%f && cp %p /arsip/%f'
archive_timeout = '15min'

# saat memulihkan (lalu buat berkas kosong recovery.signal)
restore_command = 'cp /arsip/%f %p'
recovery_target_time = '2025-10-31 14:19:00+07'`, note: "Berkas pengaturan, dibaca saja. <code>%p</code> adalah lokasi berkas WAL, <code>%f</code> namanya. <code>archive_timeout</code> penting untuk RPO: tanpa itu, berkas WAL baru disimpan kalau sudah penuh (16 MB), dan di database yang jarang berubah itu bisa memakan waktu berhari-hari." },
        `<p>Batasnya: cara ini memulihkan <b>seluruh server database</b>, tidak satu tabel. Jadi biasanya dipulihkan ke server terpisah, lalu baris yang hilang disalin balik ke produksi. Kalau penyimpanan WAL penuh, server bisa berhenti.</p>
<p>Di <b>Azure SQL Database</b>, PITR sudah otomatis: cadangan penuh tiap minggu, cadangan selisih tiap 12 atau 24 jam, dan catatan transaksi kira-kira tiap 10 menit. Masa simpan bawaan 7 hari, bisa diubah 1 sampai 35 hari (tingkat Basic 1 sampai 7 hari). Pemulihan membuat <b>database baru</b>, tidak menimpa yang lama (dibaca di dokumentasi Microsoft, 28 Desember 2026).</p>`,
      ],
      cek: {
        q: "Kamu ingin mengembalikan satu baris yang terhapus di PostgreSQL dengan PITR. Cara paling aman?",
        opsi: [
          { t: "Pulihkan ke server lain, lalu salin barisnya balik", benar: true, kenapa: "Produksi tetap utuh dengan data terbaru, dan hanya baris yang hilang yang ditambahkan." },
          { t: "Pulihkan produksi langsung ke menit sebelumnya", kenapa: "Semua perubahan benar sesudah menit itu ikut hilang, untuk semua tabel." },
          { t: "Jalankan ulang WAL hanya untuk tabel yang rusak", kenapa: "Pemulihan WAL berlaku untuk seluruh server, tidak per tabel." },
        ],
      },
      latihan: ["kerja-01-04"],
    },
    {
      title: "Server database mati total. Siapa yang mengambil alih?",
      topik: "high availability, replikasi, failover, disaster recovery, business continuity",
      isi: [
        `<p>Cadangan menolong ketika data rusak. Kalau servernya yang mati, memulihkan dari cadangan butuh waktu. Untuk itu ada server kedua yang terus mengikuti perubahan, disebut <b>standby</b>. Kalau server utama gagal, standby dinaikkan menjadi utama. Perpindahan ini namanya <b>failover</b>, dan kembali ke server semula sesudah diperbaiki disebut <b>failback</b>.</p>
<p>Menyalin perubahan ke standby disebut <b>replikasi</b>:</p>
<div class="tw"><table class="t"><tr><th>Cara</th><th>Kapan transaksi dianggap selesai</th><th>Akibatnya</th></tr>
<tr><td>Sinkron</td><td>Sesudah standby juga menyimpannya</td><td>Tidak ada data hilang saat failover, tetapi penulisan lebih lambat</td></tr>
<tr><td>Asinkron</td><td>Begitu server utama menyimpannya</td><td>Cepat, tetapi beberapa transaksi terakhir bisa hilang</td></tr></table></div>
<p>Standby PostgreSQL yang boleh dibaca disebut hot standby. Yang belum bisa disambungi sampai dinaikkan disebut warm standby.</p>
<p>Replikasi tidak menggantikan cadangan. Perintah <code>delete</code> tadi ikut dikirim ke standby, sehingga keduanya sama-sama kosong.</p>
<h3>Tiga istilah yang sering tertukar</h3>
<ul><li><b>High availability</b>: tahan menghadapi gangguan sehari-hari, misalnya satu mesin mati. Standby dan failover termasuk di sini.</li>
<li><b>Disaster recovery</b>: rencana untuk bencana besar yang jarang, misalnya satu wilayah mati, serangan yang mengacak semua data, atau penghapusan besar. Di sini RPO dan RTO ditetapkan.</li>
<li><b>Business continuity</b>: usaha tetap jalan walau ada gangguan. Termasuk orang dan cara kerja, misalnya kasir mencatat pesanan di kertas selama sistem mati.</li></ul>
<p>Rencana business continuity disusun dengan mengenali risiko, menilai dampaknya, memilah mana yang sehari-hari (ditangani high availability) dan mana yang jarang (ditangani disaster recovery), lalu menyiapkan penanganannya, termasuk yang dikerjakan manusia. Untuk TokoKita: daftar pekerjaan yang harus tetap jalan (menerima pesanan lebih penting daripada laporan), siapa yang menghubungi pelanggan, dan bagaimana pesanan di kertas dimasukkan lagi tanpa dobel sesudah pulih. Rencananya ditinjau berkala, karena usaha berubah.</p>
<p>Berapa lama boleh mati sering ditulis sebagai persentase. Hitungan Microsoft untuk sebulan: 99,9% memberi kira-kira 43 menit mati, 99,95% kira-kira 21 menit.</p>`,
        { sql: `select persen,
       round((1 - persen / 100.0) * 30 * 24 * 60, 1) as menit_mati_per_30_hari
from (values (99.0), (99.9), (99.95), (99.99)) as t(persen);`, note: "Setiap angka 9 tambahan memotong jatah mati menjadi sepersepuluh. Jangan meminta angka lebih tinggi daripada yang dibutuhkan bisnis, karena biayanya naik." },
        `<p>Rencana disaster recovery yang tidak pernah dilatih sering gagal saat dipakai. Latihan (drill) berkala mencakup orang dan urutan kerja, bukan hanya perintahnya.</p>`,
      ],
      cek: {
        q: "Toko punya hot standby dengan replikasi asinkron. Seorang rekan menghapus tabel stok. Apa yang terjadi?",
        opsi: [
          { t: "Penghapusan ikut tersalin ke standby", benar: true, kenapa: "Replikasi menyalin semua perubahan, termasuk yang salah. Perlu PITR atau cadangan." },
          { t: "Standby tetap punya tabel itu karena asinkron", kenapa: "Asinkron hanya menunda sedikit. Perubahan tetap tiba di standby." },
          { t: "Failover otomatis terjadi karena tabelnya hilang", kenapa: "Failover dipicu server yang tidak sehat, bukan data yang salah." },
        ],
      },
      latihan: ["kerja-01-05"],
    },
    {
      title: "Laporan kosong jam 8 pagi. Seberapa gawat?",
      topik: "incident, severity, SLA",
      isi: [
        `<p>Kejadian yang mengganggu pemakai dan butuh tindakan segera disebut <b>insiden</b> (bab <a href="#adv-04">tata kelola dan monitoring</a> menangani satu). Sebelum bertindak, tentukan <b>severity</b> atau tingkat keparahannya, karena itu yang menentukan siapa dibangunkan dan seberapa cepat. Angka 1 biasanya paling berat. Contoh kesepakatan TokoKita:</p>
<div class="tw"><table class="t"><tr><th>Tingkat</th><th>Artinya</th><th>Contoh</th><th>Balas</th><th>Kabar</th></tr>
<tr><td>SEV1</td><td>Pelanggan tidak bisa memesan, atau data uang hilang atau bocor</td><td>Tabel pembayaran kosong</td><td>15 menit, kapan pun</td><td>Tiap 30 menit</td></tr>
<tr><td>SEV2</td><td>Laporan penting salah atau tidak ada</td><td>Mart harian kosong pagi ini</td><td>30 menit di jam kerja</td><td>Tiap 2 jam</td></tr>
<tr><td>SEV3</td><td>Gangguan kecil, ada jalan memutar</td><td>Satu kolom telat terisi</td><td>Hari kerja berikutnya</td><td>Saat selesai</td></tr></table></div>
<p>Angka di tabel itu contoh buatan tim, bukan standar. Sebagai pembanding, pedoman teknis tim digital pemerintah Inggris (GDS Way) memakai empat tingkat: P1 balas dalam 20 menit dengan kabar tiap jam, P2 60 menit dengan kabar tiap 2 jam, P3 2 jam di jam kerja, P4 satu hari kerja. P berarti prioritas. Halaman itu terakhir ditinjau Juli 2024.</p>
<p>Dua hal menentukan tingkat: <b>siapa terdampak</b> dan <b>seberapa mendesak</b>. Kalau ragu, pilih tingkat yang lebih tinggi dan turunkan sesudah tahu lebih banyak. Buku Site Reliability Engineering dari Google (cara mereka menjaga layanan tetap andal) menyarankan menyatakan insiden lebih awal, misalnya bila tim lain harus ikut, gangguan terlihat pelanggan, atau sejam dianalisis belum selesai.</p>
<p><b>SLA</b> (kesepakatan tingkat layanan, sudah dibahas di bab tata kelola) sering memicu insiden. Melewati SLA tidak sama dengan tingkat keparahan: laporan telat 13 menit melanggar SLA, tetapi mungkin hanya SEV3.</p>`,
      ],
      cek: {
        q: "Pukul 08.00 mart harian kosong, toko tetap menerima pesanan. Tim keuangan menunggu angkanya. Tingkat apa?",
        opsi: [
          { t: "SEV2, karena laporan penting tidak ada", benar: true, kenapa: "Pelanggan tidak terganggu, tetapi orang yang harus memutuskan sesuatu hari ini tidak punya datanya." },
          { t: "SEV1, karena laporan itu dipakai direktur", kenapa: "Jabatan pembaca tidak menentukan. Lihat apa yang benar-benar berhenti." },
          { t: "SEV3, karena toko masih menerima pesanan", kenapa: "Toko jalan, tetapi laporan yang ditunggu tidak ada sama sekali, lebih berat dari gangguan kecil." },
        ],
      },
      latihan: ["kerja-01-06"],
    },
    {
      title: "Jam 2 pagi telepon berbunyi. Kamu yang jaga, lalu apa?",
      topik: "on-call, eskalasi",
      isi: [
        `<p>Tim data TokoKita kecil, jadi alert di luar jam kerja dijawab bergantian. Giliran itu disebut <b>on-call</b>. Biasanya ada yang utama (<i>primary</i>) dan cadangan (<i>secondary</i>) yang menangkap alert yang terlewat. Meminta bantuan disebut <b>eskalasi</b>.</p>
<p>Menurut buku SRE Google, target menjawab panggilan sering 5 menit untuk layanan yang dipakai pelanggan dan 30 menit untuk yang kurang mendesak. Mereka membatasi paling banyak 2 insiden per giliran 12 jam, karena satu insiden beserta tindak lanjutnya makan kira-kira 6 jam. Kalau sebuah komponen membangunkan orang tiap hari, itu tanda ada yang harus diperbaiki.</p>
<p>Urutan kerja saat dibangunkan:</p>
<ol class="alur"><li>Akui <small>"saya pegang"</small></li><li>Pastikan <small>gejalanya benar</small></li><li>Nilai <small>tingkat keparahan</small></li><li>Kabari <small>sebut jam kabar berikutnya</small></li><li>Pulihkan <small>ikut runbook</small></li><li>Eskalasi <small>kalau buntu</small></li></ol>
<p>Tentukan batasnya sebelum kejadian: kalau 30 menit belum ada jalan, telepon secondary. Menelepon bukan tanda lemah. Menunda eskalasi membuat insiden kecil menjadi panjang.</p>
<p>Saat giliran pindah tangan, serahkan secara tegas: apa yang masih terbuka, apa yang sudah dicoba, apa yang harus diwaspadai, dan tunggu penerima mengiyakan. Contoh bahasa Inggrisnya:</p>
<blockquote class="tiket" lang="en"><b>On-call handover, Monday</b><p>Open: the supplier file check is noisy, ticket DATA-214. Tried: raised the threshold, still firing. Watch: month-end load on Friday. You're now primary, can you confirm?</p></blockquote>
<p>Kalimat <i>You're now primary, can you confirm?</i> berarti "Sekarang kamu yang utama, bisa konfirmasi?". Tanpa jawaban, giliran belum dianggap pindah.</p>`,
      ],
      cek: {
        q: "Kamu primary. Sudah 40 menit mencoba dan belum tahu sebabnya. Apa yang paling tepat?",
        opsi: [
          { t: "Telepon secondary dan ceritakan yang sudah dicoba", benar: true, kenapa: "Orang kedua membawa sudut pandang baru, dan batas waktu eskalasi memang untuk ini." },
          { t: "Lanjutkan sendiri sampai ketemu, supaya tidak mengganggu", kenapa: "Insiden makin panjang, dan kelelahan membuat kesalahan baru." },
          { t: "Matikan alert lalu lanjutkan besok di kantor", kenapa: "Masalahnya tetap ada, dan pemakai tidak tahu apa-apa." },
        ],
      },
      latihan: ["kerja-01-07"],
    },
    {
      title: "Tim keuangan bertanya tiap lima menit. Apa yang kamu kirim?",
      topik: "status update, peran saat insiden",
      isi: [
        `<p>Kalau tidak ada kabar, orang bertanya, dan setiap pertanyaan memotong pekerjaanmu. Penangkalnya <b>status update</b>: kabar pendek pada jadwal yang dijanjikan, walau belum ada kemajuan. Isinya empat: apa yang terjadi, dampaknya, apa yang sedang dikerjakan, dan jam kabar berikutnya.</p>`,
        `<blockquote class="tiket" lang="en"><b>#incident, 15:15</b><p>SEV1: all rows in payments were deleted at 14:20. Finance reports are empty; orders are not affected. We are restoring from the 01:00 backup to a separate database. Next update at 15:45.</p></blockquote>
<p>Terjemahan: SEV1, semua baris pembayaran terhapus pukul 14.20; laporan keuangan kosong, pesanan tidak terdampak; sedang dipulihkan dari cadangan 01.00 ke database terpisah; kabar berikutnya 15.45.</p>`,
        `<blockquote class="tiket" lang="en"><b>#incident, 16:40</b><p>Resolved: payments are restored and checked. Four payments recorded after 01:00 were added back from the payment provider report. Total downtime 2h 20m. Post-mortem by Wednesday.</p></blockquote>
<p>Perhatikan kata <i>Resolved</i> (selesai) dipakai hanya sesudah diperiksa, dan yang masih belum diketahui ditulis sebagai belum diketahui. Jangan menebak sebab di kabar awal.</p>
<p>Untuk insiden besar, buku SRE membagi peran: <b>komandan insiden</b> yang memegang gambaran utuh dan membagi tugas, orang <b>operasi</b> yang mengubah sistem (idealnya hanya kelompok itu), orang <b>komunikasi</b> yang mengirim kabar, dan orang <b>perencanaan</b> yang mencatat tindak lanjut. Di tim kecil satu orang bisa memegang beberapa peran, asalkan jelas. Semua catatan ditulis di satu dokumen insiden yang hidup, dengan informasi terpenting di atas.</p>`,
      ],
      cek: {
        q: "Sudah 30 menit sejak kabar terakhir dan belum ada kemajuan. Apa yang kamu lakukan?",
        opsi: [
          { t: "Kirim kabar sesuai janji: belum ada kemajuan, jam berikutnya", benar: true, kenapa: "Pembaca tahu insiden masih ditangani dan kapan harus menunggu lagi." },
          { t: "Diam sampai ada kabar baik supaya tidak membingungkan", kenapa: "Orang akan bertanya satu per satu, dan mengira tidak ada yang menangani." },
          { t: "Kirim tebakan sebab supaya terlihat ada kemajuan", kenapa: "Tebakan yang salah harus ditarik kembali dan merusak kepercayaan." },
        ],
      },
    },
    {
      title: "Orang yang jaga bulan depan belum pernah melihat kejadian ini",
      topik: "runbook",
      isi: [
        `<p>Kamu sudah tahu cara memulihkannya. Orang yang jaga bulan depan belum. Cara yang berhasil ditulis menjadi <b>runbook</b>: dokumen langkah demi langkah untuk satu masalah, dibaca orang yang baru bangun dan sedang tegang. Buat satu halaman, dengan perintah yang bisa disalin dan hasil yang diharapkan.</p>`,
        { lang: "file", filename: "runbook-payments-kosong.md", code: RUNBOOK, note: "Dibaca dari atas ke bawah. Bagian <i>Confirm it</i> mencegah orang memulihkan padahal yang rusak hanya alatnya. <i>Verify</i> memberi bukti sebelum mengumumkan selesai." },
        `<p>Cek runbook dengan minta orang yang tidak menulisnya mengikuti langkahnya di lingkungan latihan. Kalau ia tersangkut, perbaiki dokumennya. Catat tanggal terakhir diuji di kepala dokumen.</p>
<aside class="kerja"><p>Simpan runbook di repositori (tempat menyimpan kode dan sejarahnya) dekat dengan kode, dan taruh tautannya di dalam alert. Orang jam 2 pagi tidak mencari di folder.</p></aside>`,
      ],
      cek: {
        q: "Runbook menulis \"pulihkan datanya seperti biasa\". Apa masalahnya?",
        opsi: [
          { t: "Orang baru tidak bisa menjalankan \"seperti biasa\"", benar: true, kenapa: "Runbook harus berisi perintah dan hasil yang diharapkan, bukan ingatan penulisnya." },
          { t: "Kalimatnya terlalu pendek untuk disebut dokumen", kenapa: "Panjang bukan ukurannya. Yang kurang adalah langkah yang bisa diikuti." },
          { t: "Kata \"pulihkan\" sebaiknya ditulis dalam bahasa Inggris", kenapa: "Bahasa tidak mengubah bahwa langkahnya tidak ada." },
        ],
      },
      latihan: ["kerja-01-08"],
    },
    {
      title: "Kenapa skrip itu bisa menghapus produksi? Tanya kenapa lagi",
      topik: "root cause, 5 whys",
      isi: [
        `<p>"Rekan salah menjalankan skrip" belum menjawab. Kalau berhenti di situ, perbaikannya cuma "lebih hati-hati", dan itu tidak mengubah apa pun. Cari <b>root cause</b> (akar penyebab): hal di sistem yang membuat kesalahan itu mungkin dan tidak tertangkap. Cara sederhana disebut <b>5 whys</b> (lima kali "kenapa"):</p>`,
        { judul: "Lima kali kenapa", langkah: [
          { t: "<p><b>Kenapa</b> data pembayaran hilang? Skrip pembersihan dijalankan di produksi.</p>" },
          { t: "<p><b>Kenapa</b> bisa di produksi? Skrip memakai alamat database dari variabel lingkungan, dan variabelnya masih menunjuk produksi.</p>" },
          { t: "<p><b>Kenapa</b> akun itu boleh menghapus? Semua skrip memakai satu akun yang berhak penuh.</p>" },
          { t: "<p><b>Kenapa</b> satu akun untuk semua? Waktu tim kecil, membuat akun terpisah dianggap merepotkan.</p>" },
          { t: "<p><b>Kenapa</b> tidak ada yang mengingatkan? Tidak ada tinjauan hak akses dan tidak ada aturan bahwa skrip penghapus butuh pemeriksaan kedua.</p><p>Sekarang perbaikannya jelas: akun skrip tanpa hak hapus di produksi, dan skrip penghapus wajib ditinjau.</p>" },
        ] },
        `<p>Angka lima hanya patokan. Berhenti ketika jawabannya sudah berupa sesuatu yang bisa diubah, mungkin di "kenapa" ketiga, mungkin ketujuh. Insiden biasanya punya beberapa penyebab sekaligus: tidak ada alert dan pemulihan tidak pernah dilatih juga menyumbang. Satu rantai tunggal membuatmu melewatkan yang lain, jadi tanyakan cabangnya.</p>
<p>Jangan berhenti di nama orang. Kalau jawabannya "karena dia ceroboh", tanyakan kenapa sistem mengizinkan satu orang ceroboh merusak segalanya.</p>`,
      ],
      cek: {
        q: "Rantai \"kenapa\" berhenti di: \"karena operatornya kurang teliti\". Apa yang salah?",
        opsi: [
          { t: "Belum sampai ke hal di sistem yang bisa diubah", benar: true, kenapa: "Ketelitian tidak bisa dipasang. Hak akses, pemeriksaan otomatis, dan alert bisa." },
          { t: "Rantainya harus persis lima langkah, ini kurang", kenapa: "Jumlahnya bebas. Yang dinilai adalah isinya." },
          { t: "Operatornya seharusnya disebut namanya", kenapa: "Menyebut nama membuat orang menyembunyikan kesalahan berikutnya." },
        ],
      },
    },
    {
      title: "Hari Senin: menulis apa yang terjadi tanpa menunjuk orang",
      topik: "postmortem tanpa menyalahkan",
      isi: [
        `<p>Senin pagi data lead meminta satu halaman tentang kejadian Jumat. Rekanmu cemas namanya akan jadi judul. Catatan sesudah insiden berisi dampak, urutan kejadian, penyebab, dan tindak lanjut disebut <b>postmortem</b>. <b>Tanpa menyalahkan</b> (<i>blameless</i>) berarti menganggap semua orang bertindak dengan niat baik dan informasi yang ada saat itu, lalu mencari celah di sistem. Buku SRE Google menyebut menulisnya sebagai kesempatan belajar, bukan hukuman.</p>
<p>Pemicu yang disepakati di muka, misalnya: gangguan terlihat pemakai melewati batas, data hilang apa pun, petugas jaga harus turun tangan, atau masalah baru ketahuan secara manual. Siapa pun boleh memintanya.</p>`,
        { lang: "file", filename: "postmortem-2025-10-31.md", code: POSTMORTEM, note: "Contoh jadi. Kalimat penyebabnya menyebut sistem, bukan orang. Setiap tindakan punya satu pemilik dan tanggal, karena tindakan tanpa pemilik tidak dikerjakan." },
        `<p>Draf ditinjau oleh orang lain: apakah dampaknya lengkap, apakah penyebabnya cukup dalam, apakah tindakannya masuk akal. Lalu dibagikan dan disimpan di tempat yang bisa dicari. Jangan memuat informasi yang mengenali pelanggan.</p>`,
      ],
      cek: {
        q: "Draf postmortem menulis \"Budi lupa memeriksa koneksi\". Bagaimana sebaiknya ditulis?",
        opsi: [
          { t: "Skrip tidak memeriksa database tujuan sebelum menghapus", benar: true, kenapa: "Kalimat ini menunjuk celah yang bisa diperbaiki di kode." },
          { t: "Seorang engineer yang baru lupa memeriksa koneksi", kenapa: "Nama diganti sebutan, tetapi tetap menyalahkan orang." },
          { t: "Terjadi kesalahan manusia yang tidak bisa dicegah", kenapa: "Kalimat ini menutup jalan perbaikan, padahal banyak pencegah yang mungkin." },
        ],
      },
      latihan: ["kerja-01-09"],
    },
    {
      title: "File supplier rusak lagi, untuk keempat kalinya dalam dua bulan",
      topik: "problem management",
      isi: [
        `<p>Setiap kali, tim memperbaiki berkasnya dan menjalankan ulang. Itu memulihkan insiden, tetapi penyebabnya tetap ada. Mengurus penyebab yang berulang disebut <b>problem management</b>. Istilah ini dari ITIL, kumpulan praktik mengelola layanan TI. Bedanya: <b>insiden</b> ditutup saat layanan kembali, <b>problem</b> ditutup saat penyebabnya hilang.</p>
<p>Untuk menemukan yang berulang, catat setiap insiden dengan sebabnya, lalu hitung. Catatan contoh (karangan):</p>`,
        { sql: `select sebab, count(*) as kejadian, sum(menit_mati) as total_menit
from ${INSIDEN}
group by sebab
order by kejadian desc, sebab;`, note: "Format berkas supplier muncul 4 kali dan menghabiskan 160 menit. Itu kandidat problem pertama." },
        `<p>Catatan problem berisi: gejala, penyebab yang diketahui atau masih dicari, <b>jalan memutar</b> (<i>workaround</i>: cara bertahan sementara, misalnya memetakan ulang kolom dengan tangan), perbaikan permanen, dan pemiliknya. Problem yang penyebabnya sudah diketahui tetapi belum diperbaiki disebut <i>known error</i>. Untuk kasus ini perbaikan permanennya: periksa nama kolom sebelum memuat, dan minta supplier memberi tahu sebelum mengubah format.</p>`,
      ],
      cek: {
        q: "Kamu sudah menjalankan ulang job dan hijau. Kejadian yang sama terulang setiap beberapa minggu. Apa yang belum selesai?",
        opsi: [
          { t: "Penyebabnya belum ditangani, buka catatan problem", benar: true, kenapa: "Insidennya pulih, tetapi sumbernya masih ada dan akan terulang." },
          { t: "Tidak ada, karena setiap insiden sudah ditutup", kenapa: "Menutup gejala yang sama berulang kali memakan waktu dan suatu saat tidak tertolong." },
          { t: "Tingkat keparahannya harus dinaikkan menjadi SEV1", kenapa: "Severity mengukur dampak sekali kejadian, bukan pengulangan." },
        ],
      },
      latihan: ["kerja-01-10"],
    },
    {
      title: "Perbaikannya harus diubah di produksi. Siapa yang setuju?",
      topik: "change management, change request, rollback, maintenance window, configuration management",
      isi: [
        `<p>Postmortem meminta PITR dinyalakan. Artinya server produksi harus diubah lalu dinyalakan ulang. Bolehkah dikerjakan siang ini? Perubahan adalah sumber gangguan terbesar: tim Google menemukan sekitar 70% gangguan berasal dari perubahan pada sistem yang sedang jalan. Karena itu perubahan dikelola: <b>change management</b> (manajemen perubahan) mengatur siapa boleh mengubah apa, kapan, dan dengan pemeriksaan apa. Permintaannya disebut <b>change request</b>.</p>
<div class="tw"><table class="t"><tr><th>Jenis perubahan</th><th>Contoh</th><th>Persetujuan</th></tr>
<tr><td>Rutin, risikonya kecil dan sudah sering</td><td>Menambah jadwal laporan</td><td>Tinjauan pull request</td></tr>
<tr><td>Berisiko</td><td>Mengubah server produksi</td><td>Change request dan penyetuju</td></tr>
<tr><td>Darurat</td><td>Menghentikan job yang merusak data</td><td>Lakukan, lalu catat dan minta tinjauan</td></tr></table></div>
<p>Pembagian tiga jenis itu contoh kebiasaan tim. Change management yang terlalu berat membuat orang menghindarinya, jadi bobot pemeriksaan mengikuti risiko.</p>`,
        { lang: "file", filename: "change-request.md", code: CHANGE, note: "Bagian terpenting untuk penyetuju: risiko, siapa terdampak, cara mundur, dan cara membuktikan berhasil." },
        `<p><b>Rollback</b> adalah mundur ke keadaan sebelum perubahan. Tulis langkahnya sebelum mulai, dan tentukan kapan memutuskan mundur, misalnya kalau belum berhasil pada pukul 04.00. Perubahan yang membuang data tidak bisa mundur begitu saja, seperti dibahas di bab <a href="#adv-05">merilis perubahan</a>.</p>
<h3>Kapan mengerjakannya</h3>
<p><b>Maintenance window</b> (jendela pemeliharaan) adalah waktu yang disepakati untuk perubahan yang bisa mengganggu. Cari jam sepi dari data:</p>`,
        { sql: `select g.jam, count(o.order_id) as pesanan
from generate_series(0, 23) as g(jam)
left join app.orders as o on extract(hour from o.order_ts) = g.jam
group by g.jam
order by pesanan, g.jam
limit 6;`, note: "<code>generate_series</code> membuat daftar jam 0 sampai 23, sehingga jam tanpa pesanan tetap muncul dengan angka 0. Di data latihan 22 bulan, pukul 03, 04, dan 05 tidak punya pesanan. Periksa juga jadwal pipeline dan zona waktu tim Inggris sebelum menetapkan jendela." },
        `<h3>Pengaturan juga bagian dari perubahan</h3>
<p><b>Configuration management</b> (manajemen konfigurasi) berarti mencatat dan mengendalikan pengaturan: alamat database, jadwal, ukuran mesin, hak akses. Kalau seseorang mengubahnya lewat tombol di layar tanpa dicatat, keadaan nyata bergeser dari yang tertulis. Pergeseran ini disebut <b>drift</b>. Cara mencegahnya: simpan pengaturan di berkas dalam Git (alat pencatat sejarah berkas), ubah lewat pull request (usulan perubahan yang ditinjau orang lain), dan bandingkan berkala dengan keadaan nyata. Bab <a href="#adv-03">infrastructure as code</a> menunjukkan caranya.</p>
<p>Contoh manajemen konfigurasi untuk TokoKita: berkas <code>postgresql.conf</code> dan jadwal cron disimpan di repositori, setiap perubahan punya alasan di pull request, dan rahasia seperti password tidak ikut disimpan. Kalau server harus dibangun ulang sesudah bencana, berkas itu yang dipakai.</p>`,
      ],
      cek: {
        q: "Perubahan darurat dilakukan lewat tombol di portal jam 3 pagi. Apa yang harus menyusul?",
        opsi: [
          { t: "Catat, masukkan ke berkas pengaturan, dan minta tinjauan", benar: true, kenapa: "Tanpa itu penerapan berikutnya bisa menimpa perbaikan, dan tidak ada yang tahu keadaannya." },
          { t: "Tidak perlu, karena darurat dan sudah berhasil", kenapa: "Keberhasilan tidak membuat perubahan itu diketahui orang lain." },
          { t: "Kembalikan segera supaya sesuai berkas lama", kenapa: "Masalah yang baru saja diperbaiki akan muncul lagi." },
        ],
      },
      latihan: ["kerja-01-11", "kerja-01-12"],
    },
    {
      title: "Apa yang bisa salah bulan depan?",
      topik: "risk register, mitigasi, utang teknis",
      isi: [
        `<p>Insiden memberi pelajaran sesudah kejadian. <b>Risk register</b> (daftar risiko) mencatatnya sebelum kejadian. <b>Risiko</b> adalah hal yang belum terjadi tetapi mungkin, dan diukur dari <b>kemungkinan</b> serta <b>dampak</b>. Panduan pengelolaan risiko pemerintah Inggris (Orange Book) menyebut pilihan seperti menghindari, mengurangi kemungkinan atau dampak, membagi, atau menerimanya dengan sadar. Mengurangi disebut <b>mitigasi</b>.</p>
<p>Skor sederhana: kemungkinan (1 sampai 5) kali dampak (1 sampai 5).</p>`,
        { tabel: `select risiko, kemungkinan, dampak, kemungkinan * dampak as skor, mitigasi, pemilik from ${RISIKO} order by skor desc`, kolom: ["Risiko", "Kemungkinan", "Dampak", "Skor", "Mitigasi", "Pemilik"], catatan: "Angka kemungkinan dan dampaknya penilaian tim, bukan hitungan." },
        `<p>Skor hanya alat mengurutkan. Risiko cadangan gagal punya skor 10, tetapi dampaknya 5: kalau terjadi, tidak ada jalan kembali. Perhatikan dampak terburuk terpisah. Sesudah mitigasi, sisa risiko dinilai lagi. Tinjau daftarnya berkala, karena daftar yang tidak dibuka tidak melindungi apa pun.</p>
<h3>Utang teknis</h3>
<p>Satu akun untuk semua skrip adalah jalan pintas lama yang sekarang harus dibayar. Pekerjaan tambahan akibat jalan pintas itu disebut <b>utang teknis</b> (<i>technical debt</i>). Standar digital pemerintah Inggris (GovS 005) mendefinisikannya sebagai biaya merapikan ulang akibat memilih perbaikan cepat. Utang tidak selalu salah: kadang jalan pintas pantas diambil, asal ditulis.</p>
<div class="tw"><table class="t"><tr><th>Utang</th><th>Biaya kalau dibiarkan</th><th>Rencana bayar</th></tr>
<tr><td>Satu akun berhak penuh untuk semua skrip</td><td>Satu kesalahan merusak semua</td><td>Sprint (periode kerja singkat) berikutnya</td></tr>
<tr><td>Nama kolom supplier ditulis mati di kode</td><td>Rusak tiap format berubah</td><td>Sesudah pemeriksa kolom jadi</td></tr></table></div>`,
      ],
      cek: {
        q: "Risiko A: kemungkinan 5, dampak 2. Risiko B: kemungkinan 2, dampak 5. Skornya sama. Mana yang bijak?",
        opsi: [
          { t: "Lihat dampaknya terpisah, B bisa tidak terpulihkan", benar: true, kenapa: "Skor sama menyembunyikan perbedaan antara gangguan sering dan bencana sekali." },
          { t: "Perlakukan sama persis karena skornya sama", kenapa: "Angka perkalian membuang informasi tentang jenis kerugiannya." },
          { t: "Abaikan B karena jarang terjadi", kenapa: "Jarang bukan berarti tidak mungkin, dan akibatnya paling berat." },
        ],
      },
      latihan: ["kerja-01-13"],
    },
    {
      title: "Disk penyimpanan akan penuh. Kapan?",
      topik: "capacity planning",
      isi: [
        `<p>Disk penuh termasuk penyebab insiden yang berulang. Memperkirakan kapan sumber daya habis disebut <b>capacity planning</b> (perencanaan kapasitas). Caranya: ukur sekarang, ukur laju pertambahan, lalu bagi ruang tersisa dengan laju itu.</p>
<p>PostgreSQL memberi ukuran tabel beserta indeksnya lewat <code>pg_total_relation_size</code>, dalam byte (satu huruf teks kira-kira satu byte, 1 MB kira-kira sejuta byte):</p>`,
        { sql: `with ukuran as (
  select pg_total_relation_size('app.orders') + pg_total_relation_size('app.order_items')
         + pg_total_relation_size('app.payments') as byte,
         (select count(*) from app.orders) as pesanan
),
laju as (
  select count(*) / 3.0 as pesanan_per_bulan
  from app.orders
  where order_ts >= '2025-08-01' and order_ts < '2025-11-01'
)
select round(byte / 1048576.0, 1) as mb_sekarang,
       round(byte * 1.0 / pesanan) as byte_per_pesanan,
       round(pesanan_per_bulan) as pesanan_per_bulan,
       round(byte * 1.0 / pesanan * pesanan_per_bulan / 1048576.0, 2) as mb_per_bulan
from ukuran, laju;`, note: "Tiga tabel transaksi sekarang sekitar 4,7 MB. Dengan rata-rata pesanan Agustus sampai Oktober 2025, tambahannya sekitar 0,22 MB per bulan." },
        `<p>Data latihan TokoKita sangat kecil. Yang berguna adalah caranya, dan memikirkan skenario lain. Misalkan sisa disk 500 MB, dan bayangkan penjualan naik:</p>`,
        { lang: "py", code: `mb_per_bulan = 0.22
sisa_mb = 500

for kali in [1, 10, 50]:
    bulan = sisa_mb / (mb_per_bulan * kali)
    print(f"penjualan x{kali}: {bulan:.0f} bulan")`, note: "Angka 500 MB dan kelipatannya karangan untuk latihan. Kalau penjualan 50 kali lipat, ruang habis kurang dari empat tahun." },
        `<p>Hal yang sering dilupakan: berkas WAL, cadangan, berkas sementara, dan salinan staging juga memakan ruang. Pertumbuhan tidak selalu rata. Maret 2025 ada 737 pesanan, jauh di atas bulan lain. Pakai rata-rata untuk perkiraan, tetapi cek bulan puncak. Pasang alert sebelum penuh, misalnya di 80%, supaya ada waktu bertindak.</p>`,
      ],
      cek: {
        q: "Disk 100 GB, terpakai 70 GB, bertambah 5 GB per bulan. Alert dipasang di 80%. Kapan alert berbunyi dan kapan penuh?",
        opsi: [
          { t: "Alert 2 bulan lagi, penuh 6 bulan lagi", benar: true, kenapa: "80 GB tercapai setelah tambahan 10 GB (2 bulan), dan 30 GB sisa habis dalam 6 bulan." },
          { t: "Alert 6 bulan lagi, penuh 2 bulan lagi", kenapa: "Terbalik: alert berbunyi sebelum penuh." },
          { t: "Alert 2 bulan lagi, penuh 14 bulan lagi", kenapa: "14 bulan memakai seluruh 70 GB, padahal yang dihitung sisa 30 GB." },
        ],
      },
      latihan: ["kerja-01-14"],
    },
  ],
  perintah: [
    { kelompok: "Cadangan PostgreSQL", bentuk: "pg_dump -Fc -f berkas.dump nama_db", arti: "Potret satu database dalam format arsip. Peran (role) dan tablespace (lokasi penyimpanan yang ditentukan admin) tidak ikut.", lain: true },
    { bentuk: "pg_dumpall --globals-only > peran.sql", arti: "Menyimpan peran (role) dan tablespace yang tidak ada di pg_dump.", lain: true },
    { bentuk: "pg_restore -d nama_db berkas.dump", arti: "Memulihkan arsip pg_dump. Uji ke database baru, bukan ke produksi.", lain: true },
    { kelompok: "Pemulihan ke satu waktu", bentuk: "archive_mode = on\narchive_command = 'test ! -f /arsip/%f && cp %p /arsip/%f'", arti: "Menyimpan setiap berkas WAL. Perintah harus gagal kalau penyalinan gagal.", lain: true },
    { bentuk: "archive_timeout = '15min'", arti: "Berkas WAL disimpan paling lama 15 menit sekali, walaupun belum penuh.", lain: true },
    { bentuk: "restore_command = 'cp /arsip/%f %p'\nrecovery_target_time = 'waktu'", arti: "Cara mengambil WAL dan titik berhentinya. Butuh base backup dan berkas recovery.signal.", lain: true },
    { kelompok: "Ukuran tabel", bentuk: "SELECT pg_total_relation_size('skema.tabel')", arti: "Byte yang dipakai tabel beserta indeksnya." },
  ],
  tsql: [],
  summary: [
    "Cadangan baru terbukti kalau sudah dipulihkan dan jumlah baris serta totalnya cocok.",
    "RPO mengukur data yang boleh hilang, RTO lama boleh mati. Keduanya disepakati sebelum kejadian.",
    "3-2-1: tiga salinan, dua perangkat, satu di lokasi lain. Replikasi bukan cadangan, karena kesalahan ikut tersalin.",
    "PITR memutar ulang catatan perubahan dari salinan penuh sampai tepat sebelum kejadian.",
    "Saat insiden: akui, tentukan severity, kabari dengan jadwal, pulihkan mengikuti runbook, eskalasi tanpa malu.",
    "Postmortem tanpa menyalahkan mencari celah sistem, dan setiap tindakan punya pemilik dan tanggal.",
    "Perubahan produksi ditulis di change request dengan cara mundur dan jendela waktunya.",
    "Daftar risiko, utang teknis, dan perkiraan kapasitas adalah pekerjaan sebelum telepon berbunyi.",
  ],
  jebakan: [
    "High availability (tahan mesin mati) bukan disaster recovery (pulih dari bencana) dan bukan cadangan.",
    "RPO bicara soal data yang hilang, RTO soal lamanya mati.",
    "Insiden ditutup saat layanan pulih, problem ditutup saat penyebabnya hilang.",
  ],
  sumber: [
    { judul: "NCSC: Offline backups in an online world", url: "https://www.ncsc.gov.uk/blog-post/offline-backups-in-an-online-world" },
    { judul: "PostgreSQL: continuous archiving and PITR", url: "https://www.postgresql.org/docs/current/continuous-archiving.html" },
    { judul: "PostgreSQL: SQL dump", url: "https://www.postgresql.org/docs/current/backup-dump.html" },
    { judul: "Microsoft: business continuity, HA, disaster recovery", url: "https://learn.microsoft.com/en-us/azure/reliability/concept-business-continuity-high-availability-disaster-recovery" },
    { judul: "Microsoft: automated backups Azure SQL Database", url: "https://learn.microsoft.com/en-us/azure/azure-sql/database/automated-backups-overview" },
    { judul: "Google SRE: being on-call", url: "https://sre.google/sre-book/being-on-call/" },
    { judul: "Google SRE: managing incidents", url: "https://sre.google/sre-book/managing-incidents/" },
    { judul: "Google SRE: postmortem culture", url: "https://sre.google/sre-book/postmortem-culture/" },
    { judul: "GDS Way: technical incidents", url: "https://gds-way.digital.cabinet-office.gov.uk/standards/incident-management.html" },
    { judul: "GOV.UK: The Orange Book", url: "https://assets.publishing.service.gov.uk/media/6453acadc33b460012f5e6b8/HMT_Orange_Book_May_2023.pdf" },
  ],
  drills,
};
