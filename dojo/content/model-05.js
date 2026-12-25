// Bab 5 Data Modeling: load bertahap (watermark, upsert dengan pemeriksaan versi, delete-insert per periode, backfill) yang aman diulang.
// Setiap latihan dijalankan di transaksi yang dibatalkan, jadi skema dw, etl, dan mart dibuat ulang di setup setiap contoh dan soal.

// Dimensi pelanggan SCD tipe 2, sama persis dengan hasil rujukan bab membangun dimensi,
// ditambah unknown member -1 yang disalin persis dari bab membangun tabel fakta (model-04).
import { drills, DIM_CUSTOMER, FACT_TABLE, FACT_FIRST_LOAD, WATERMARK_TABLE, BASE, LOAD_WM, AFTER_BATCH2, MART_TABLE, MART_STALE, REFRESH_OCT, BATCH3, BATCH3_SETUP, MERGE_SOURCE, MERGE_B3, BACKFILL_OCT } from "./soal/model-05.js";

export default {
  id: "model-05",
  part: "model",
  title: "Load bertahap & aman diulang",
  topik: "watermark, upsert dengan pemeriksaan versi, delete-insert, backfill",
  lead: "Proses malam TokoKita dijalankan ulang dan jumlah pesanan jadi dobel. Di bab ini kamu memuat kiriman susulan itu dengan cara yang benar: hanya yang baru atau berubah, aman diulang, dan laporan Oktober ikut dibetulkan.",
  minutes: 100,
  goals: [
    "Membedakan load penuh dan load bertahap, serta memilih kapan memakai masing-masing.",
    "Mempelajari isi ekstrak susulan dengan query sebelum memuatnya: pesanan baru, koreksi, dan data terlambat.",
    "Memuat hanya baris yang baru atau berubah dengan tabel watermark, dan memilih kolom watermark yang tepat.",
    "Menerapkan koreksi dengan upsert (<code>ON CONFLICT</code> atau <code>MERGE</code>) yang hanya menimpa dengan versi yang lebih baru.",
    "Mengisi ulang satu periode dengan delete-insert, dan memuat ulang rentang lama (backfill) tanpa menggandakan baris.",
    "Membuktikan sebuah proses muat idempoten dengan menjalankannya dua kali.",
  ],
  terms: [
    { term: "pipeline", def: "Rangkaian langkah otomatis yang memindahkan data dari sumber ke tujuan, misalnya dari <code>raw</code> ke tabel fakta lalu ke mart, biasanya dijalankan terjadwal." },
    { term: "ekstrak", def: "Salinan data yang diambil dari sistem sumber pada satu waktu, lalu dikirim ke gudang data. <code>raw.orders_batch2</code> adalah satu ekstrak." },
    { term: "load penuh", def: "<i>Full load</i>: tabel tujuan dikosongkan, lalu diisi ulang dengan seluruh data sumber setiap kali proses muat dijalankan." },
    { term: "load bertahap", def: "<i>Incremental load</i>: setiap kali proses muat dijalankan, hanya baris yang baru atau berubah sejak pemuatan terakhir yang diambil, lalu ditambahkan atau diperbarui di tabel tujuan." },
    { term: "watermark", def: "Penanda sampai mana data sudah dimuat, biasanya nilai waktu perubahan terbesar yang sudah masuk. Disimpan di tabel tersendiri dan dibaca setiap kali proses muat berikutnya dijalankan." },
    { term: "idempoten", def: "Sifat proses muat yang aman diulang: dijalankan sekali, dua kali, atau setelah gagal di tengah, isi tabel tujuan akhirnya sama." },
    { term: "data terlambat", def: "<i>Late-arriving data</i>: baris yang tanggal kejadiannya sudah lewat, tetapi baru sampai di gudang data setelah periode itu dimuat atau dilaporkan." },
    { term: "upsert", def: "Gabungan <i>update</i> dan <i>insert</i>: tambahkan baris kalau kuncinya belum ada, ubah kalau sudah ada. Di PostgreSQL ditulis dengan <code>INSERT … ON CONFLICT … DO UPDATE</code> atau <code>MERGE</code>." },
    { term: "delete-insert", def: "Pola muat ulang satu periode: hapus semua baris periode itu di tabel tujuan, lalu isi lagi dari sumber, di dalam satu transaksi." },
    { term: "backfill", def: "Memuat ulang data untuk rentang waktu lama, misalnya setelah ada data terlambat atau setelah aturan pemuatan diperbaiki." },
  ],
  introduces: [],
  sections: [
    {
      title: "Tombol ulang ditekan, pesanan jadi dobel",
      isi: [
        `<p>Senin pagi, jumlah pesanan di laporan TokoKita terlalu besar. Semalam proses muat data tampak macet, seseorang menekan tombol ulang, padahal percobaan pertama sudah berhasil.</p>
<blockquote class="tiket" lang="en"><b>Senior data engineer, chat</b><p>The nightly load was re-run and orders are doubled. Please make it safe to run twice, and don't lose late corrections.</p></blockquote>
<p><i>Safe to run twice</i> berarti dijalankan dua kali hasilnya sama dengan sekali. <i>Don't lose late corrections</i> berarti perbaikan data yang datang belakangan tetap harus masuk, jadi "lewati saja kiriman kedua" bukan jawaban.</p>
<p>Proses muat otomatis yang memindahkan data dari sumber ke tujuan, biasanya terjadwal, disebut <b>pipeline</b>. Semalam yang dibawanya <code>raw.orders_batch2</code>, sebuah <b>ekstrak</b>: salinan data yang diambil dari sistem sumber pada satu waktu. Enam barisnya akan kita ikuti sepanjang bab:</p>`,
        { tabel: "select order_id, to_char(order_ts, 'DD/MM HH24:MI'), status, shipping_fee, to_char(updated_at, 'DD/MM HH24:MI') from raw.orders_batch2 where order_id in (111970, 112003, 112013, 112036, 112040, 112273) order by order_id",
          judul: "Enam baris dari ekstrak susulan", kolom: ["Nomor", "Dipesan", "Status", "Ongkir", "Terakhir berubah"] },
        `<p>Ongkir keenamnya berjumlah 126.000. Ini yang terjadi kalau mereka dimasukkan dengan INSERT biasa, dua kali, ke tabel tanpa aturan apa pun:</p>`,
        { sql: "create schema latihan;\ncreate table latihan.pesanan_masuk as\nselect * from raw.orders_batch2 where false;\n\ninsert into latihan.pesanan_masuk\nselect * from raw.orders_batch2\nwhere order_id in (111970, 112003, 112013, 112036, 112040, 112273);\n\ninsert into latihan.pesanan_masuk\nselect * from raw.orders_batch2\nwhere order_id in (111970, 112003, 112013, 112036, 112040, 112273);\n\nselect count(*) as baris, count(distinct order_id) as nomor_pesanan,\n       sum(shipping_fee) as ongkir\nfrom latihan.pesanan_masuk;", note: "<code>where false</code> membuat tabel dengan kolom yang sama tanpa satu baris pun. Hasilnya 12 baris untuk 6 nomor, dan ongkir 252.000, dua kali lipat. Tidak ada pesan error." },
        `<p>Untuk seluruh ekstrak, akibatnya 730 baris untuk 365 nomor. Primary key (kolom yang tidak boleh kembar) memang menolak baris dobel. Tetapi sebagian nomor di ekstrak sudah ada di gudang data dengan isi lama, jadi INSERT biasa gagal sejak percobaan pertama, dan perbaikannya tidak ikut masuk:</p>
<pre class="sql"><code>ERROR: duplicate key value violates unique constraint "fact_order_pkey"</code></pre>
<p>Artinya nomor itu sudah ada, sehingga seluruh INSERT ditolak. Primary key mencegah dobel, tetapi tidak menerapkan koreksi.</p>
<p>Sifat yang diminta tiket itu sudah kamu kenal dari bab mengubah data: <b>idempoten</b>. Di pipeline artinya lebih luas. Proses boleh diulang kapan saja, termasuk setelah gagal di tengah jalan atau saat jadwal tidak sengaja jalan dua kali, dan isi tabel tujuan tetap benar.</p>
<h3>Kosongkan lalu isi ulang semuanya?</h3>
<p>Cara itu disebut <b>load penuh</b> (<i>full load</i>): hasilnya benar selama sumbernya lengkap, tetapi setiap malam seluruh riwayat dibaca lagi. Lawannya <b>load bertahap</b> (<i>incremental load</i>): hanya baris yang baru atau berubah sejak pemuatan terakhir yang diambil. Di sini load penuh mustahil kalau hanya memakai ekstrak ini, karena isinya 365 baris sedangkan <code>app.orders</code> berisi 12.007 pesanan.</p>`,
      ],
      cek: {
        q: "Rekanmu mengusulkan: \"Pasang primary key di tabel tujuan, pakai INSERT biasa. Selesai, tidak mungkin dobel.\" Apa yang kurang?",
        opsi: [
          { t: "Baris dobel memang ditolak, tetapi perbaikan untuk nomor yang sudah ada tidak pernah masuk", benar: true, kenapa: "Perintahnya gagal dengan error, dan isi lama tetap tersimpan." },
          { t: "Primary key hanya berlaku di percobaan pertama, jadi baris dobel tetap masuk saat diulang", kenapa: "Aturan itu dijaga database setiap saat, di percobaan ke berapa pun." },
          { t: "Tidak ada, karena dua percobaan akan memberi isi tabel yang benar", kenapa: "Isinya tidak dobel, tetapi juga tidak benar: perubahan status tertinggal dan prosesnya berhenti dengan error." },
        ],
      },
      latihan: ["model-05-01"],
    },
    {
      title: "Apa sebenarnya isi kiriman susulan ini?",
      isi: [
        `<p>Sebelum memperbaiki apa pun, cocokkan enam nomor tadi dengan <code>app.orders</code>, tabel pesanan yang sudah dimuat ke gudang data:</p>`,
        { tabel: "select b.order_id, case when o.order_id is null then 'belum ada' else o.status end, b.status, to_char(b.order_ts, 'DD/MM') from raw.orders_batch2 as b left join app.orders as o on o.order_id = b.order_id where b.order_id in (111970, 112003, 112013, 112036, 112040, 112273) order by b.order_id",
          judul: "Sudah ada atau belum?", kolom: ["Nomor", "Status lama", "Status di ekstrak", "Dipesan"], sorot: [3, 4, 5] },
        `<p>111970 dan 112003 sudah ada, hanya statusnya lebih baru. Baris seperti itu disebut koreksi. 112273 pesanan 1 November, benar-benar baru. Tiga baris yang disorot aneh: baru bagi gudang data, tetapi dipesan 25 sampai 29 Oktober, padahal <code>app.orders</code> sudah berisi pesanan sampai 31 Oktober 2025 pukul 22:57:41. Inilah <b>data terlambat</b> (<i>late-arriving data</i>): kejadiannya sudah lewat, barisnya baru datang setelah periode itu dimuat.</p>
<p>Sekarang hitung seluruh ekstrak:</p>`,
        { sql: "select o.order_id is not null as sudah_ada,\n       o.status as status_lama, b.status as status_baru,\n       count(*) as baris\nfrom raw.orders_batch2 as b\nleft join app.orders as o on o.order_id = b.order_id\ngroup by o.order_id is not null, o.status, b.status\norder by sudah_ada, status_lama, status_baru;", note: "Baris bernilai true adalah koreksi: 75 pesanan (48 shipped menjadi completed, 12 processing menjadi shipped, 15 completed menjadi returned). Sisanya 290 nomor baru (112008 sampai 112297)." },
        `<p>Ekstrak itu 365 baris dengan 365 nomor berbeda. Kolomnya sama dengan <code>app.orders</code> tanpa <code>handled_by</code>, dan pada 75 koreksi hanya <code>status</code> serta <code>updated_at</code> yang berbeda. Menurut kamus data, <code>updated_at</code> adalah waktu baris itu terakhir berubah di sistem sumber. Tidak ada kolom yang mencatat kapan ekstrak diambil.</p>`,
        { sql: "select o.order_id is not null as sudah_ada,\n       b.order_ts < '2025-11-01' as dipesan_oktober,\n       count(*) as baris,\n       min(b.order_ts) as pesanan_paling_awal, max(b.order_ts) as pesanan_paling_akhir,\n       min(b.updated_at) as berubah_paling_awal, max(b.updated_at) as berubah_paling_akhir\nfrom raw.orders_batch2 as b\nleft join app.orders as o on o.order_id = b.order_id\ngroup by o.order_id is not null, b.order_ts < '2025-11-01'\norder by sudah_ada, dipesan_oktober;", note: "Baris kedua adalah data terlambat: 40 pesanan baru bertanggal Oktober. Baris pertama 250 pesanan 1 sampai 7 November. Seluruh <code>updated_at</code> jatuh antara 1 November 00:47 dan 8 November 00:02, juga untuk 115 baris yang dipesan di Oktober." },
      ],
      cek: {
        q: "Temanmu bilang: \"Ekstrak ini datang November, jadi cukup ditambahkan sebagai data November.\" Mana yang membantahnya?",
        opsi: [
          { t: "Sebagian barisnya pesanan Oktober: ada koreksi status dan ada yang datang terlambat", benar: true, kenapa: "Bulan sebuah pesanan ditentukan tanggal pesannya, bukan kapan barisnya tiba." },
          { t: "Jumlah barisnya jauh lebih sedikit daripada isi <code>app.orders</code>, jadi pasti belum lengkap", kenapa: "Ekstrak susulan wajar berukuran kecil. Itu tidak menunjukkan bulan mana yang terkena." },
          { t: "Setiap nomor pesanan di ekstrak hanya muncul satu kali", kenapa: "Itu hanya berarti tidak ada kembaran di dalam ekstrak." },
        ],
      },
      latihan: ["model-05-04", "model-05-05", "model-05-06"],
    },
    {
      title: "Bagaimana mengambil hanya yang belum masuk?",
      isi: [
        `<p>Proses muatmu perlu mengingat sampai mana ia sudah membaca. Caranya dengan satu catatan kecil, yang disebut <b>watermark</b>: nilai waktu perubahan terbesar yang sudah masuk, disimpan di tabel tersendiri.</p>
<p>Tujuan muatan di bab ini <code>dw.fact_order</code>, tabel fakta dengan satu baris per pesanan. Kita tidak memakai fakta isi pesanan, karena ekstrak tidak membawa isi pesanan: di <code>app.order_items</code> tidak ada satu baris pun untuk nomor di atas 112007.</p>
<div class="tw"><table class="t"><tr><th>Kolom</th><th>Isinya</th></tr>
<tr><td><code>order_id</code></td><td>nomor pesanan, kunci utama (degenerate dimension)</td></tr>
<tr><td><code>customer_sk</code></td><td>surrogate key versi pelanggan yang berlaku pada tanggal pesanan, dari <code>dw.dim_customer</code> (SCD tipe 2). Tidak ketemu: -1, unknown member</td></tr>
<tr><td><code>order_date_key</code></td><td>tanggal pesanan berbentuk YYYYMMDD</td></tr>
<tr><td><code>channel</code>, <code>status</code>, <code>shipping_fee</code></td><td>disalin dari sumber</td></tr>
<tr><td><code>source_updated_at</code></td><td><code>updated_at</code> dari sumber, penanda versi yang tersimpan</td></tr></table></div>
<details class="lanjut"><summary>Kenapa tanggal tidak di-JOIN ke dimensi tanggal?</summary><p><code>to_char(order_ts, 'YYYYMMDD')::integer</code> sudah berbentuk sama dengan <code>date_key</code> di <code>dw.dim_date</code>. Semua tanggal pesanan di <code>app.orders</code> (1 Januari 2024 sampai 31 Oktober 2025) dan ekstrak (2 Oktober sampai 7 November 2025) ada di rentang dimensi tanggal, 1 Januari 2024 sampai 31 Desember 2025, jadi setiap kunci pasti punya pasangan.</p></details>
<p>Muatan pertama fakta diambil dari <code>app.orders</code>. Watermark-nya ada di <code>etl.load_watermark</code> (skema <code>etl</code> untuk catatan proses muat), satu baris per tabel tujuan. Semua ini dibuat otomatis sebelum contoh dan soal:</p>`,
        { setup: BASE, sql: "select w.table_name, w.last_loaded_at,\n       (select count(*) from dw.fact_order) as pesanan_di_fakta\nfrom etl.load_watermark as w;", note: "12.007 pesanan, dan watermark di 31 Oktober 2025 pukul 23:20:33." },
        `<p>Kolom mana yang dibandingkan dengan watermark? Coba tiga calon, masing-masing dengan nilai terbesarnya di <code>app.orders</code> sebagai batas:</p>`,
        { sql: "select count(*) filter (where order_ts > (select max(order_ts) from app.orders)) as lolos_order_ts,\n       count(*) filter (where order_id > (select max(order_id) from app.orders)) as lolos_order_id,\n       count(*) filter (where updated_at > (select max(updated_at) from app.orders)) as lolos_updated_at\nfrom raw.orders_batch2;", tebak: "Dari 365 baris, berapa yang lolos lewat tanggal pesanan (order_ts)?", note: "<code>order_ts</code> meloloskan 250: 75 koreksi dan 40 data terlambat hilang, karena tanggal pesanannya lama. <code>order_id</code> meloloskan 290 pesanan baru, tetapi 75 koreksi tetap hilang. Hanya <code>updated_at</code> yang meloloskan 365." },
        `<p>Jadi watermark memakai waktu perubahan atau waktu ekstrak, bukan tanggal kejadian. Syaratnya, kolom itu benar-benar diisi ulang setiap kali baris berubah. Untuk ekstrak ini kamus data menyatakan begitu; untuk sumber lain, periksa dulu.</p>`,
        { judul: "Empat langkah setiap malam", langkah: [
          { t: "<p>Baca watermark dari <code>etl.load_watermark</code>.</p>" },
          { t: "<p>Ambil baris sumber yang <code>updated_at</code>-nya tidak lebih awal dari watermark.</p>" },
          { t: "<p>Upsert ke fakta dengan <code>INSERT … ON CONFLICT (order_id) DO UPDATE</code>: pesanan baru ditambahkan, koreksi menimpa baris lama.</p>" },
          { t: "<p>Geser watermark ke waktu perubahan terbesar yang sekarang ada di fakta.</p>" },
        ] },
        `<p>Urutan dua langkah terakhir penting. Kalau watermark digeser lebih dulu lalu muatnya gagal, baris itu tidak akan pernah diambil lagi. Di database sungguhan keduanya dijalankan dalam satu transaksi. Ini pola lengkapnya, sengaja dua kali:</p>`,
        { setup: BASE, sql: `-- putaran 1\n${LOAD_WM}\n\n-- putaran 2, perintah yang sama persis\n${LOAD_WM}\n\nselect count(*) as pesanan,\n       count(*) filter (where status = 'returned') as returned,\n       (select last_loaded_at from etl.load_watermark where table_name = 'dw.fact_order') as watermark\nfrom dw.fact_order;`, note: "12.297 pesanan (12.007 ditambah 290) dan watermark di 8 November 2025 pukul 00:02. Putaran kedua hanya membaca ulang baris yang <code>updated_at</code>-nya tepat sama dengan watermark, lalu menimpanya dengan nilai yang sama." },
      ],
      cek: {
        q: "Proses muatmu menggeser watermark, lalu gagal sebelum data sempat masuk. Tidak ada transaksi. Apa yang terjadi saat diulang?",
        opsi: [
          { t: "Baris yang gagal dimuat dilewati, karena waktunya lebih lama daripada watermark baru", benar: true, kenapa: "Proses percaya pada catatannya. Data itu hilang tanpa pesan apa pun." },
          { t: "Semua baris itu terambil lagi, karena isi tabel tujuan masih belum berubah sama sekali", kenapa: "Yang dibaca untuk memilih baris sumber adalah watermark, bukan isi tabel tujuan." },
          { t: "Primary key menolak percobaan kedua sehingga kesalahannya ketahuan", kenapa: "Barisnya tidak pernah masuk, jadi tidak ada yang bentrok." },
        ],
      },
      latihan: ["model-05-13"],
    },
    {
      title: "Lima baris bertanda 05:00: ikut atau tidak?",
      isi: [
        `<p>Lihat lagi kolom terakhir tabel enam baris. Lima di antaranya berubah tepat pada 1 November pukul 05:00:00. Misalkan proses sebelumnya berhenti dengan watermark 05:00:00, dan salah satu dari lima itu baru tersimpan di sumber sesudah ekstrak diambil.</p>`,
        { judul: "Watermark 05:00:00", banding: [
          { nama: "updated_at > watermark", sql: "select order_id, updated_at\nfrom raw.orders_batch2\nwhere order_id in (111970, 112003, 112013, 112036, 112040, 112273)\n  and updated_at > timestamp '2025-11-01 05:00:00'\norder by order_id;", t: "<p>Hanya 112273. Baris 05:00:00 yang datang belakangan tidak akan pernah terambil, karena waktunya tidak lebih besar dari watermark.</p>" },
          { nama: "updated_at >= watermark", sql: "select order_id, updated_at\nfrom raw.orders_batch2\nwhere order_id in (111970, 112003, 112013, 112036, 112040, 112273)\n  and updated_at >= timestamp '2025-11-01 05:00:00'\norder by order_id;", t: "<p>Keenamnya. Baris di waktu watermark selalu dibaca ulang, termasuk yang sudah pernah dimuat.</p>" },
        ] },
        `<p>Pakai <code>&gt;=</code>. Harganya, beberapa baris dimuat dua kali. Itu aman hanya karena pemuatannya upsert; dengan INSERT biasa baris itu jadi dobel. Di seluruh ekstrak, waktu kembar tidak jarang:</p>`,
        { sql: "select count(*) as waktu_kembar, sum(jumlah) as baris\nfrom (\n  select updated_at, count(*) as jumlah\n  from raw.orders_batch2\n  group by updated_at\n  having count(*) > 1\n) as x;", note: "37 nilai <code>updated_at</code> dipakai bersama oleh 98 baris." },
        `<p>Makin kasar pembulatan waktunya, makin sering kembar: ekstrak ini hanya sampai menit. Tipe <code>timestamp</code> di PostgreSQL sendiri menyimpan sampai satu mikrodetik (sepersejuta detik).</p>`,
      ],
      cek: {
        q: "Kamu memakai <code>&gt;=</code>, tetapi tabel tujuannya tidak punya kunci unik dan pemuatannya INSERT biasa. Apa yang terlihat setelah beberapa malam?",
        opsi: [
          { t: "Baris pada waktu watermark menumpuk, satu salinan tambahan setiap kali proses jalan", benar: true, kenapa: "Baris itu dibaca ulang setiap malam sampai watermark bergeser, dan tidak ada yang mencegahnya masuk lagi." },
          { t: "Baris pada waktu watermark terlewat terus dan tidak pernah sampai ke tabel tujuan", kenapa: "Itu risiko tanda <code>&gt;</code>. Dengan <code>&gt;=</code> baris itu selalu lolos." },
          { t: "Tidak ada masalah, karena watermark mencegah pengambilan ulang", kenapa: "Dengan <code>&gt;=</code>, watermark justru sengaja mengambil ulang baris di batasnya." },
        ],
      },
      latihan: ["model-05-07", "model-05-02", "model-05-09"],
    },
    {
      title: "Versi lama datang lagi",
      isi: [
        `<p>Upsert biasa selalu menimpa. Kalau sumber mengirim ulang versi lama, misalnya ekstrak yang dibuat ulang dari cadangan, status returned bisa tertimpa completed lagi. Untuk berlatih, bab ini membuat <code>raw.orders_batch3</code>, kiriman ketiga karangan (bukan bagian data TokoKita). Ini tiga nomor di dalamnya, dengan fakta yang sudah berisi ekstrak susulan:</p>`,
        { setup: BATCH3_SETUP, sql: "select b.order_id, b.status as status_kiriman, b.updated_at,\n       f.status as status_tersimpan, f.source_updated_at\nfrom raw.orders_batch3 as b\nleft join dw.fact_order as f on f.order_id = b.order_id\nwhere b.order_id in (111445, 112003, 112298)\norder by b.order_id, b.updated_at;", note: "111445: kiriman membawa completed yang lebih lama daripada returned yang tersimpan. 112003: dua versi, completed lalu returned. 112298: belum ada di fakta." },
        `<p>Dua aturan menyelesaikannya. Pertama, timpa hanya kalau versinya lebih baru: <code>when matched and s.updated_at &gt; t.source_updated_at then update …</code> di MERGE, atau <code>do update set … where dw.fact_order.source_updated_at &lt; excluded.source_updated_at</code> di ON CONFLICT. Baris yang syaratnya tidak benar dibiarkan.</p>
<p>Kedua, ambil dulu satu versi terbaru per nomor. Kalau 112003 masuk ke MERGE dengan dua baris, keduanya mengincar baris tujuan yang sama, dan database menolak:</p>
<pre class="sql"><code>ERROR: MERGE command cannot affect row a second time</code></pre>
<p>Artinya satu baris tujuan tidak boleh diubah dua kali oleh MERGE yang sama. ON CONFLICT DO UPDATE menolaknya juga. Jalan keluarnya <code>row_number() over (partition by order_id order by updated_at desc)</code>, lalu pakai hanya baris bernomor 1. Hasil MERGE dengan kedua aturan itu:</p>`,
        { setup: BATCH3_SETUP, sql: `with hasil as (\n  ${MERGE_B3.replace(/;$/, "").replace(/\n/g, "\n  ")}\n  returning merge_action() as tindakan\n)\nselect tindakan, count(*) as baris\nfrom hasil\ngroup by tindakan\norder by tindakan;`, note: "<code>returning merge_action()</code> menyebut tindakan untuk setiap baris yang disentuh MERGE. Dari 44 baris kiriman, 12 sudah dibuang <code>row_number</code> karena nomornya dikirim dua kali. Sisanya 32: 12 pesanan diubah menjadi returned, 5 pesanan baru (112298 sampai 112302) ditambahkan, dan 15 versi lama dilewati tanpa muncul di daftar tindakan." },
      ],
      cek: {
        q: "Sumber di MERGE-mu sudah satu baris per pesanan, tetapi syarat <code>s.updated_at &gt; t.source_updated_at</code> kamu hapus. Apa yang terjadi pada 111445?",
        opsi: [
          { t: "Statusnya kembali menjadi completed, tanpa pesan apa pun", benar: true, kenapa: "Nomornya cocok, jadi MERGE menimpa. Tidak ada yang memeriksa versi mana yang lebih baru." },
          { t: "MERGE ditolak, karena waktunya lebih lama", kenapa: "Database tidak tahu kolom itu berarti versi. Aturannya harus kamu tulis." },
          { t: "Muncul baris kedua untuk 111445 berstatus completed di samping yang returned", kenapa: "Baris yang cocok diubah di tempat. MERGE hanya menambah baris yang tidak cocok." },
        ],
      },
      latihan: ["model-05-10"],
    },
    {
      title: "Semua pesanan baru milik \"pelanggan tidak diketahui\"",
      isi: [
        `<p>Suatu malam jadwalnya tertukar: fakta dimuat sebelum dimensi pelanggan diperbarui. Kamu ingat proses muat fakta mencari <code>customer_sk</code> di dimensi. Kalau pelanggannya belum ada, LEFT JOIN tidak menemukan pasangan dan <code>coalesce(d.customer_sk, -1)</code> memberi -1.</p>
<p>Contoh ini meniru keadaan terburuk, dimensi yang masih kosong:</p>`,
        { setup: BASE, sql: `delete from dw.dim_customer;  -- meniru dimensi yang belum dimuat\n\n${LOAD_WM}\n\nselect count(*) filter (where customer_sk = -1) as pesanan_tanpa_pelanggan\nfrom dw.fact_order;`, note: "365 pesanan mendapat -1. Sebelum dimensi dikosongkan, semua 12.007 pesanan lama punya kunci pelanggan." },
        `<p>365 itu seluruh isi ekstrak. Dari jumlah itu, 75 adalah koreksi: kunci pelanggannya tadinya benar, lalu ditimpa -1 oleh upsert. Angka -1 itu tidak berubah sendiri ketika dimensi akhirnya dimuat. Load malam berikutnya juga hanya membaca baris sejak watermark, jadi rentang yang rusak harus dimuat ulang.</p>
<aside class="kerja"><p>Jadwalkan langkah dimensi sebelum langkah fakta, dan jalankan langkah fakta hanya kalau langkah dimensi berhasil.</p></aside>`,
      ],
      cek: {
        q: "Setelah kejadian itu dimensi sudah dimuat dengan benar, dan jadwal malam berikutnya berjalan normal. Apakah semua -1 tadi terbetulkan?",
        opsi: [
          { t: "Tidak, hanya baris yang terbaca lagi oleh watermark yang dicari ulang kuncinya", benar: true, kenapa: "Watermark sudah maju, jadi sebagian besar baris itu tidak dibaca lagi. Muat ulang rentangnya." },
          { t: "Ya, karena fakta merujuk ke dimensi sehingga kuncinya ikut terisi dengan sendirinya", kenapa: "Fakta menyimpan angka -1 itu sendiri. Mengisi dimensi tidak mengubah isi fakta." },
          { t: "Ya, karena pemuatannya upsert dan upsert selalu membetulkan baris lama", kenapa: "Upsert hanya membetulkan baris yang dikirim kepadanya." },
        ],
      },
      latihan: ["model-05-03"],
    },
    {
      title: "Laporan Oktober sudah terlanjur dikirim",
      isi: [
        `<p>Laporan harian memakai <code>mart.orders_daily</code>: jumlah pesanan (<code>order_count</code>) dan total ongkir (<code>shipping_fee_total</code>) per tanggal (<code>order_date_key</code>) dan status, dengan primary key pada tanggal dan status. Laporan Oktober dibuat ketika fakta berisi 590 pesanan Oktober. Setelah ekstrak masuk jadi 630, dan 75 pesanan berubah status.</p>
<p>Menambahkan November saja tidak cukup. Oktober harus dihitung ulang. Caranya <b>delete-insert</b>: hapus semua baris periode itu di mart, lalu isi lagi dari fakta.</p>`,
        { setup: MART_STALE, sql: `-- putaran 1\n${REFRESH_OCT}\n\n-- putaran 2\n${REFRESH_OCT}\n\nselect status, sum(order_count) as pesanan_oktober, count(*) as baris_mart\nfrom mart.orders_daily\nwhere order_date_key between 20251001 and 20251031\ngroup by status\norder by status;`, note: "630 pesanan, meski dijalankan dua kali: putaran kedua menghapus persis yang diisi putaran pertama. Baris processing tinggal 1 pesanan." },
        `<p>Upsert tidak cukup di sini. Sebelumnya ada 13 pesanan processing Oktober di 2 tanggal, sekarang tinggal 1 di 1 tanggal. Satu baris mart harus hilang, dan upsert tidak pernah menghapus baris.</p>
<p>Ada satu bahaya: di antara DELETE dan INSERT, Oktober kosong. Karena itu di database sungguhan keduanya wajib satu transaksi:</p>
<pre class="sql"><code>begin;
delete from mart.orders_daily where order_date_key between 20251001 and 20251031;
insert into mart.orders_daily (…) select … where order_date_key between 20251001 and 20251031 group by …;
commit;</code></pre>
<p>Menurut dokumentasi PostgreSQL, perubahan yang belum di-COMMIT tidak terlihat oleh transaksi lain, lalu terlihat bersamaan saat COMMIT. Kalau INSERT gagal, penghapusannya ikut batal. Contoh <code>begin</code> sampai <code>commit</code> di atas hanya untuk dibaca, karena halaman ini sudah membungkus setiap jawaban dalam transaksi.</p>`,
      ],
      cek: {
        q: "Delete-insert-mu menghapus Oktober, tetapi SELECT pengisinya lupa diberi syarat tanggal. Apa hasilnya?",
        opsi: [
          { t: "Error primary key, karena baris bulan lain sudah ada di mart", benar: true, kenapa: "Rentang yang dihapus dan rentang yang diisi harus sama persis." },
          { t: "Semua bulan selain Oktober tercatat dua kali di mart, tanpa pesan apa pun", kenapa: "Primary key pada tanggal dan status menolak baris kembar." },
          { t: "Tidak ada akibat, karena GROUP BY otomatis melewati bulan yang sudah ada", kenapa: "GROUP BY tidak tahu apa isi tabel tujuan." },
        ],
      },
      latihan: ["model-05-11"],
    },
    {
      title: "Bagaimana kalau seluruh Oktober harus diulang?",
      isi: [
        `<p>Mart sudah benar. Tetapi bayangkan fakta sendiri yang perlu dibetulkan untuk Oktober, misalnya karena aturan muatnya baru diperbaiki. Memuat ulang data untuk rentang waktu lama disebut <b>backfill</b>. Alasan lainnya: data terlambat, atau tabel baru yang perlu diisi riwayatnya.</p>
<p>Bedanya dengan proses rutin, rentangnya ditentukan dengan tanggal, bukan watermark. Sumbernya gabungan <code>app.orders</code> dan ekstrak, sehingga sebagian pesanan punya dua versi:</p>`,
        { tabel: "select order_id, 'app.orders', status, to_char(updated_at, 'DD/MM HH24:MI') from app.orders where order_id in (111970, 112003) union all select order_id, 'ekstrak', status, to_char(updated_at, 'DD/MM HH24:MI') from raw.orders_batch2 where order_id in (111970, 112003) order by 1, 2",
          judul: "Dua versi per pesanan", kolom: ["Nomor", "Asal", "Status", "Berubah"], sorot: [2, 4] },
        `<p>Yang disorot adalah versi terbaru, dan dipilih dengan ROW_NUMBER yang sama seperti tadi. Lalu delete-insert rentang Oktober di fakta, dua kali:</p>`,
        { setup: BASE, sql: `-- putaran 1\n${BACKFILL_OCT}\n\n-- putaran 2\n${BACKFILL_OCT}\n\nselect count(*) filter (where order_date_key between 20251001 and 20251031) as pesanan_oktober,\n       count(*) filter (where order_date_key >= 20251101) as pesanan_november,\n       (select last_loaded_at from etl.load_watermark where table_name = 'dw.fact_order') as watermark\nfrom dw.fact_order;`, note: "630 pesanan Oktober tanpa dobel. November tidak ikut karena di luar rentang, dan watermark tetap 31 Oktober 2025 pukul 23:20:33." },
        `<p>Watermark yang tidak bergeser itu disengaja. Proses rutin berikutnya akan membaca lagi 115 baris Oktober yang baru saja dimuat, dan itu aman karena ia upsert. Jangan lupa: setelah backfill fakta, delete-insert periode yang sama di mart.</p>`,
      ],
      cek: {
        q: "Rekanmu ingin backfill dengan cara memundurkan watermark ke 1 Oktober, lalu menjalankan proses rutin yang membaca ekstrak. Apa yang terlewat?",
        opsi: [
          { t: "Pesanan Oktober yang hanya ada di <code>app.orders</code>, karena proses rutin tidak membaca tabel itu", benar: true, kenapa: "Watermark hanya menyaring sumber yang dibaca proses itu. Backfill memilih sumber dan rentangnya sendiri." },
          { t: "Tidak ada yang terlewat, karena semua pesanan Oktober ikut terkirim ulang di dalam ekstrak", kenapa: "Ekstrak hanya membawa baris baru dan berubah, bukan seluruh Oktober." },
          { t: "Data terlambat, karena tanggal pesanannya lebih lama daripada watermark", kenapa: "Proses rutin membandingkan <code>updated_at</code>, jadi data terlambat tetap lolos." },
        ],
      },
      latihan: ["model-05-08", "model-05-14", "model-05-12"],
    },
  ],
  tsql: [
    { pg: "last_loaded_at timestamp", tsql: "last_loaded_at datetime2(7)", note: "datetime2 menyimpan waktu sampai 100 nanodetik, dengan 7 digit pecahan detik sebagai bawaan; timestamp di PostgreSQL sampai 1 mikrodetik. Hindari tipe datetime: nilainya dibulatkan ke kelipatan .000, .003, atau .007 detik, dan dokumentasi menyarankan tidak memakainya untuk pekerjaan baru. Kalau datetime dibandingkan dengan datetime2, dokumentasi menyarankan CAST ke datetime2 secara tertulis. Simpan watermark dengan tipe yang sama dengan kolom sumbernya." },
    { pg: "where b.updated_at >= (select last_loaded_at from etl.load_watermark where table_name = 'dw.fact_order')", tsql: "where b.updated_at >= (select last_loaded_at from etl.load_watermark where table_name = 'dw.fact_order')", note: "Pola watermark sama persis: baca watermark, ambil baris yang lebih baru, upsert, lalu geser watermark dengan UPDATE." },
    { pg: "insert … on conflict (order_id) do update set … where dw.fact_order.source_updated_at < excluded.source_updated_at", tsql: "merge dw.fact_order as t using (…) as s on t.order_id = s.order_id when matched and s.updated_at > t.source_updated_at then update set … when not matched by target then insert (…) values (…);", note: "Dokumentasi sintaks INSERT di SQL Server tidak memuat ON CONFLICT; padanannya MERGE. MERGE wajib diakhiri titik koma; tanpa itu muncul error 10713. Boleh ada paling banyak dua WHEN MATCHED; kalau dua, yang pertama wajib memakai AND, dan satu harus UPDATE, satu lagi DELETE." },
    { pg: "row_number() over (partition by order_id order by updated_at desc) … where urutan = 1", tsql: "row_number() over (partition by order_id order by updated_at desc) … where urutan = 1", note: "Sama di kedua dialek. Di SQL Server, kalau lebih dari satu baris sumber cocok dengan satu baris tujuan saat UPDATE, MERGE juga ditolak dengan error, jadi buang versi lama lebih dulu." },
    { pg: "merge into dw.fact_order as t …", tsql: "merge dw.fact_order with (holdlock) as t …", note: "Di bagian tentang proses yang berjalan bersamaan, dokumentasi SQL Server menulis: dalam beberapa keadaan ketika MERGE diharapkan menambah sekaligus mengubah kunci unik, petunjuk (<i>hint</i>) HOLDLOCK mencegah pelanggaran kunci unik. HOLDLOCK sama dengan tingkat isolasi SERIALIZABLE (tingkat isolasi adalah aturan seberapa jauh transaksi yang berjalan bersamaan saling menahan), paling aman tetapi paling banyak menahan proses lain. Dokumentasi juga menyebut, kalau banyak proses berjalan bersamaan, INSERT, UPDATE, dan DELETE terpisah bisa lebih cepat daripada MERGE." },
    { pg: "begin; delete …; insert …; commit;", tsql: "set xact_abort on; begin transaction; delete …; insert …; commit transaction;", note: "Di PostgreSQL, setelah satu perintah gagal, perintah berikutnya di transaksi itu ditolak sampai transaksi ditutup dengan ROLLBACK (bab mengubah data). Di SQL Server, bawaannya XACT_ABORT OFF: dalam beberapa kasus hanya perintah yang gagal yang dibatalkan, lalu transaksi berlanjut, sehingga COMMIT bisa menyimpan DELETE tanpa INSERT. Dengan SET XACT_ABORT ON, error saat perintah berjalan membatalkan seluruh transaksi." },
    { pg: "returning merge_action()", tsql: "output $action", note: "$action bertipe nvarchar(10) dan berisi INSERT, UPDATE, atau DELETE untuk setiap baris yang diubah MERGE." },
    { pg: "(tidak ada padanan langsung)", tsql: "kolom bertipe rowversion", note: "rowversion adalah angka biner 8 byte yang dibuat otomatis dan naik setiap kali baris ditambah atau diubah. Nilainya bukan tanggal atau jam. Karena nilainya selalu naik, pola watermark yang sama bisa dipakai: muat baris yang rowversion-nya lebih besar dari nilai terakhir yang sudah dimuat. Di SQL Server, timestamp adalah nama lain rowversion yang sudah usang, dan berbeda dengan tipe timestamp di standar ISO yang dipakai PostgreSQL." },
  ],
  summary: [
    "Load penuh mengisi ulang semuanya; load bertahap hanya mengolah yang baru atau berubah. Load bertahap lebih hemat, tetapi harus dirancang supaya idempoten.",
    "Pelajari ekstrak dengan query sebelum memuatnya: berapa yang baru, berapa koreksi, berapa data terlambat, dan rentang waktunya.",
    "Watermark memakai waktu perubahan atau waktu ekstrak, bukan tanggal kejadian. Tanggal kejadian melewatkan koreksi dan data terlambat.",
    "Pakai <code>&gt;=</code> untuk watermark ditambah upsert, supaya baris dengan waktu yang sama tidak terlewat. Geser watermark setelah data masuk, di transaksi yang sama.",
    "Upsert koreksi hanya kalau versinya lebih baru, dan ambil satu versi terbaru per kunci sebelum MERGE atau ON CONFLICT.",
    "Muat dimensi sebelum fakta; kalau tidak, fakta menunjuk ke kunci -1.",
    "Delete-insert per periode (dalam satu transaksi) memperbarui laporan yang kena data terlambat. Backfill memuat ulang rentang lama berdasarkan tanggal, tanpa menyentuh watermark.",
    "Uji setiap proses muat dengan menjalankannya dua kali. Hasilnya harus sama.",
  ],
  drills,
};
