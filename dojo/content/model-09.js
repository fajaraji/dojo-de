// Data Vault dari nol. Catatan sumber: docs/riset/2026-12-28-sumber-model-09.md.
// Semua angka dihitung dengan tools/query.mjs memakai perintah yang sama dengan yang tampil di bab.
import { drills, HK, HK_LINK, DIFF_CRM, DDL_HUB, LOAD_HUB_CUSTOMER, LOAD_HUB_CUSTOMER_APP, LOAD_HUB_ORDER, HUBS, DDL_LINK, LOAD_LINK, LINKS,
  DDL_SAT_CRM, HISTORY_CRM, BATCH_CRM, SATS, BATCH2, VAULT, DDL_VOUCHER, LOAD_VOUCHER, LINES, PIT, BRIDGE, DIM_VIEW, FACT_VIEW, STATISTIK, STAR } from "./soal/model-09.js";

const DELAPAN = "between 104487 and 104494";
const AWAL_LINK = LINES.indexOf("create table dv.link_order_product");
const HUB_PRODUK = LINES.slice(0, AWAL_LINK).trim(), LINK_BARIS = LINES.slice(AWAL_LINK);

export default {
  id: "model-09",
  part: "lanjut",
  title: "Data Vault dari nol",
  topik: "business key, hub, link, satellite, hash key, hashdiff, load date, record source, insert-only, raw vault, business vault, PIT, bridge",
  lead: "Tim audit meminta bukti: apa yang dikatakan setiap sistem tentang seorang pelanggan pada tanggal tertentu. Di bab ini kamu membangun gudang data bergaya Data Vault dari tiga sumber TokoKita, memuatnya berulang kali tanpa merusaknya, lalu menurunkan star schema dari sana.",
  minutes: 200,
  goals: [
    "Memilih business key dan memisahkan data menjadi hub, link, dan satellite.",
    "Membuat hash key dan hashdiff dengan md5 atau sha256, dan menghindari jebakan penggabungan teks.",
    "Memuat hub, link, dan satellite secara insert-only sehingga aman diulang, termasuk saat kiriman susulan datang.",
    "Menambah kolom baru dari sumber tanpa mengubah tabel yang sudah ada.",
    "Membangun tabel PIT dan bridge, lalu menurunkan star schema dan mencocokkan totalnya dengan sumber.",
    "Menjelaskan beda pendekatan Inmon, Kimball, dan Data Vault, serta kapan Data Vault berlebihan.",
  ],
  terms: [
    { term: "hub", def: "Tabel Data Vault berisi daftar unik business key satu konsep (pelanggan, pesanan, produk), ditambah hash key, load date, dan record source. Tidak ada keterangan lain." },
    { term: "link", def: "Tabel Data Vault yang mencatat bahwa beberapa hub berhubungan, misalnya pesanan 104490 milik pelanggan 784. Isinya kunci-kunci hub, load date, dan record source." },
    { term: "satellite", def: "Tabel Data Vault berisi keterangan milik satu hub atau link beserta riwayatnya. Setiap perubahan menjadi baris baru dengan load date baru." },
    { term: "hash key", def: "Kunci yang dihitung dari business key dengan fungsi hash. Nilai yang sama selalu menghasilkan kunci yang sama, di tabel mana pun dan kapan pun dimuat." },
    { term: "hashdiff", def: "Hash dari seluruh kolom keterangan satu baris satellite. Dipakai untuk tahu dengan satu perbandingan apakah ada yang berubah." },
    { term: "load date", def: "Waktu baris dimuat ke gudang data. Dalam bahasa Inggris sering disebut LDTS (load date timestamp)." },
    { term: "record source", def: "Kolom yang mencatat dari sistem, tabel, atau berkas mana baris itu berasal." },
    { term: "insert-only", def: "Aturan memuat: baris lama tidak pernah diubah atau dihapus, perubahan selalu masuk sebagai baris baru." },
    { term: "raw vault", def: "Bagian Data Vault yang berisi data persis menurut sumber, tanpa aturan bisnis: hub, link, dan satellite." },
    { term: "business vault", def: "Bagian Data Vault berisi hasil hitungan di atas raw vault: satellite hasil aturan bisnis, tabel PIT, dan bridge." },
    { term: "PIT", def: "Point-in-time table: tabel bantu yang mencatat, untuk setiap kunci dan setiap tanggal potong, baris satellite mana yang berlaku." },
    { term: "bridge", def: "Di Data Vault: tabel bantu yang menyimpan jalur kunci dari satu hub melewati beberapa link, supaya JOIN panjang tidak diulang." },
    { term: "information mart", def: "Tabel atau view yang dibentuk dari Data Vault untuk dibaca laporan, biasanya berbentuk star schema." },
  ],
  introduces: [],
  sections: [
    {
      title: "Tiga sumber berubah terus, dan auditor minta bukti",
      topik: "Data Vault: hub, link, satellite",
      isi: [
        `<p>Pesan dari tim audit masuk pagi ini:</p>
<blockquote class="tiket" lang="en"><b>Internal audit, email</b><p>For any customer and any date, show us what each system said at that time, and where each value came from.</p></blockquote>
<p><i>At that time</i> berarti keadaan pada tanggal itu, bukan keadaan sekarang. <i>Where each value came from</i> berarti setiap nilai harus bisa ditelusuri ke sumbernya.</p>
<p>Gudang datamu mendapat data dari tiga sumber: database aplikasi (skema <code>app</code>), potret bulanan data pelanggan (<code>raw.customer_snapshot</code>, sepuluh potret dari Januari sampai Oktober 2025), dan kiriman susulan pesanan (<code>raw.orders_batch2</code>). Ketiganya berubah. Lihat satu pelanggan di potret bulanan:</p>`,
        { tabel: "select snapshot_date, email, segment from raw.customer_snapshot where customer_id = 778 and snapshot_date >= date '2025-08-31' order by 1", judul: "Tono Tanjung (pelanggan 778) di tiga potret terakhir", kolom: ["Potret", "Email", "Segmen"], sorot: [3], catatan: "Segmennya sudah Silver sejak potret September, lalu di potret Oktober alamat emailnya berpindah domain." },
        `<p>Dimensi SCD tipe 2 yang sudah kamu bangun bisa menyimpan riwayat kota dan segmen. Kesulitannya muncul saat sumber bertambah dan kolomnya berubah: dimensi yang sudah terisi harus diubah strukturnya, riwayatnya dihitung ulang, dan baris yang berasal dari dua sumber bercampur dalam satu baris. <b>Data Vault</b> memecah data menurut tiga pertanyaan, dan setiap jawaban mendapat tabelnya sendiri:</p>
<div class="tw"><table class="t"><tr><th>Pertanyaan</th><th>Jenis tabel</th><th>Contoh di TokoKita</th></tr>
<tr><td>Benda apa saja yang ada?</td><td><b>hub</b></td><td>daftar nomor pelanggan</td></tr>
<tr><td>Benda mana berhubungan dengan yang mana?</td><td><b>link</b></td><td>pesanan 104490 milik pelanggan 784</td></tr>
<tr><td>Apa keterangannya, dan kapan berubah?</td><td><b>satellite</b></td><td>email, kota, segmen beserta riwayatnya</td></tr></table></div>
<p>Di bab ini kamu membangunnya di skema <code>dv</code>, tabel demi tabel, dengan SQL biasa. Contoh berjalan di transaksi yang dibatalkan, jadi setiap contoh otomatis menyiapkan dulu tabel dari halaman sebelumnya.</p>`,
      ],
      cek: {
        q: "Aplikasi menambah kolom baru di data pelanggan. Menurut pembagian tiga pertanyaan di atas, ke mana isinya paling masuk akal ditaruh?",
        opsi: [
          { t: "Di satellite, tempat keterangan pelanggan", benar: true, kenapa: "Keterangan dan riwayatnya tinggal di satellite. Daftar pelanggan di hub tidak berubah." },
          { t: "Di hub, karena kolom itu milik pelanggan", kenapa: "Hub hanya daftar kunci. Kalau keterangan ditaruh di sana, hub ikut berubah setiap kali sumber berubah." },
          { t: "Di link, karena kolomnya berasal dari aplikasi", kenapa: "Link mencatat hubungan antar benda, bukan keterangan satu benda." },
        ],
      },
      latihan: ["model-09-01"],
    },
    {
      title: "Apa yang tidak ikut berubah?",
      topik: "business key",
      isi: [
        `<p>Email Tono berubah, segmennya berubah, dan kotanya bisa berubah. Tetap ada satu hal yang menandainya di semua sistem: nomor pelanggan 778. Kunci yang dipakai orang dan sistem untuk menyebut satu benda disebut <b>business key</b>. Kamu sudah mengenalnya di dimensi; di Data Vault ia menjadi fondasi.</p>
<p>Periksa dulu apakah calon kuncinya memang unik dan tidak kosong di setiap sumber:</p>`,
        { sql: "select 'app.customers' as sumber, count(*) as baris, count(distinct customer_id) as kunci_unik\nfrom app.customers\nunion all\nselect 'raw.customer_snapshot', count(*), count(distinct customer_id)\nfrom raw.customer_snapshot;", note: "Di aplikasi satu baris per pelanggan: 1500 dari 1500. Di potret bulanan 13.782 baris tetapi hanya 1500 kunci, karena setiap pelanggan muncul di banyak potret." },
        `<p>Pilih business key yang stabil. Email berganti (46 perubahan email di potret), jadi email bukan kunci yang baik. <code>customer_id</code> cukup di sini karena kedua sumber memakai nomor yang sama.</p>
<p>Kunci juga dibandingkan huruf demi huruf. Bagi database, <code>SKU-7</code>, <code>sku-7</code>, dan <code>SKU 7</code> adalah tiga kunci yang berbeda, sampai kamu menulis ketiganya dengan satu bentuk.</p>
<p>Kalau dua sistem memakai nomor yang sama untuk orang berbeda (toko daring punya pelanggan 5, toko fisik juga punya pelanggan 5), kuncinya bertabrakan. Perbaikan yang umum: tambahkan penanda asal ke business key, misalnya <code>online|5</code> dan <code>toko|5</code>, lalu catat belakangan bahwa dua kunci itu orang yang sama lewat link khusus (dibahas di halaman riwayat).</p>`,
      ],
      cek: {
        q: "Kamu mencari business key produk. Di berkas pemasok, satu produk ditulis <code>tk 10007</code>, <code>TK-10007</code>, dan <code>tk10007</code>. Apa langkah pertamamu?",
        opsi: [
          { t: "Rapikan setiap sumber ke satu bentuk baku", benar: true, kenapa: "Kunci dibandingkan huruf demi huruf, jadi tiga tulisan berarti tiga produk kalau tidak dirapikan." },
          { t: "Simpan ketiganya apa adanya sebagai tiga produk di hub", kenapa: "Satu produk tercatat tiga kali, dan keterangannya terpecah di tiga tempat." },
          { t: "Ganti dengan nomor urut yang dibuat saat memuat", kenapa: "Nomor urut tidak menyatukan tiga tulisan itu; malah menyembunyikan bahwa mereka satu produk." },
        ],
      },
      latihan: ["model-09-02"],
    },
    {
      title: "Nama baris yang bisa dihitung siapa saja",
      topik: "hash key: md5, sha256",
      isi: [
        `<p>Di dimensi kamu memberi surrogate key berupa nomor urut. Nomor urut punya satu kelemahan: tabel lain harus menunggu nomor itu dibuat, lalu mencarinya. Data Vault memakai <b>hash key</b>, yaitu hash dari business key. Hash adalah hitungan yang mengubah teks apa pun menjadi deretan huruf dan angka dengan panjang tetap. Teks yang sama selalu menghasilkan hasil yang sama, jadi hub, link, dan satellite bisa dimuat terpisah dan tetap saling cocok.</p>`,
        { sql: "select md5('778') as apa_adanya,\n       md5(upper(trim(' 778 '))) as dirapikan,\n       md5('778 ') as ada_spasi;", note: "Dua yang pertama sama. Satu spasi di belakang sudah menghasilkan kunci yang lain sama sekali." },
        `<p>Karena itu selalu rapikan sebelum di-hash: buang spasi di tepi (<code>trim</code>) dan seragamkan huruf (<code>upper</code>). Alat AutomateDV (paket dbt untuk membangun Data Vault) melakukan itu secara bawaan.</p>
<p>Kunci link dan beberapa kunci hub dibuat dari lebih dari satu kolom. Beri pemisah di antaranya, kalau tidak pasangan yang berbeda bisa menyatu:</p>`,
        { sql: "select md5('1' || '23') as satu_dua_tiga,\n       md5('12' || '3') as dua_belas_tiga,\n       md5('1' || '||' || '23') as dengan_pemisah_a,\n       md5('12' || '||' || '3') as dengan_pemisah_b;", note: "Dua kolom pertama identik walaupun pasangannya berbeda. Dengan pemisah <code>||</code>, hasilnya berbeda." },
        `<p>NULL juga perlu pengganti, misalnya <code>^^</code> (bawaan AutomateDV), karena <code>concat_ws</code> melewati NULL sehingga <code>a, NULL, b</code> sama dengan <code>a, b</code>.</p>
<h3>md5 atau sha256?</h3>
<p><code>md5</code> menghasilkan 32 karakter, <code>sha256</code> 64 karakter. Di PostgreSQL:</p>`,
        { sql: "select md5('778') as md5,\n       encode(sha256(convert_to('778', 'UTF8')), 'hex') as sha256;", note: "<code>convert_to</code> mengubah teks menjadi byte karena <code>sha256</code> menerima byte, dan <code>encode(..., 'hex')</code> menulis hasilnya sebagai teks." },
        `<p>AutomateDV memakai md5 secara bawaan dan menyediakan sha1 serta sha256. md5 lebih pendek sehingga tabel dan index lebih kecil. Peluang dua teks berbeda menghasilkan hash yang sama (<b>collision</b>) sangat kecil; dokumentasinya baru memperingatkan untuk tabel di atas beberapa miliar baris. md5 tidak boleh dipakai untuk menyembunyikan rahasia. Sepakati satu pilihan di awal: menggantinya berarti menghitung ulang semua kunci.</p>`,
      ],
      cek: {
        q: "Dua tim memuat satellite dan hub secara terpisah. Tim A menulis <code>md5(customer_id::text)</code>, tim B <code>md5(upper(trim(customer_code)))</code> dari kolom teks berisi spasi di depan. Apa risikonya?",
        opsi: [
          { t: "Kunci pelanggan yang sama bisa berbeda", benar: true, kenapa: "Aturan perapian harus satu untuk semua pemuat. Tulis sekali dan pakai di mana-mana." },
          { t: "Database menolak memuat karena kedua aturan berbeda", kenapa: "Database tidak tahu niatmu. Keduanya teks sah, dan kesalahannya diam." },
          { t: "Tidak ada, karena md5 mengabaikan spasi", kenapa: "Satu spasi saja sudah mengubah seluruh hasil hash." },
        ],
      },
      latihan: ["model-09-03", "model-09-04"],
    },
    {
      title: "Hub: daftar yang hanya bertambah",
      topik: "hub, load date, record source, insert-only",
      isi: [
        `<p>Hub berisi empat hal: hash key, business key, <b>load date</b> (kapan baris masuk gudang), dan <b>record source</b> (dari mana ia datang). Dua terakhir inilah yang menjawab pertanyaan auditor. Buat dua hub: pelanggan dan pesanan.</p>`,
        { setup: DDL_HUB, sql: `${LOAD_HUB_CUSTOMER}\n${LOAD_HUB_CUSTOMER_APP}\nselect record_source, count(*) as jumlah, min(load_date), max(load_date)\nfrom dv.hub_customer\ngroup by record_source;`, note: "Potret dimuat lebih dulu dan sudah memuat 1500 pelanggan, jadi pemuatan dari <code>app.customers</code> tidak menambah apa pun. Record source mencatat sumber yang <b>pertama</b> membawa kunci itu." },
        `<p>Bacakan pemuat pertama: ambil pelanggan dari potret, buang yang sudah ada di hub (<code>not exists</code>), satu baris per pelanggan dengan tanggal potret paling awal. Tidak ada UPDATE dan tidak ada DELETE. Pola ini disebut <b>insert-only</b>.</p>
<p>Keuntungan langsungnya: pemuat aman diulang (idempoten). Jalankan sekali lagi dan hasilnya tidak berubah:</p>`,
        { setup: HUBS, sql: `${LOAD_HUB_CUSTOMER}\n${LOAD_HUB_ORDER}\nselect (select count(*) from dv.hub_customer) as pelanggan,\n       (select count(*) from dv.hub_order) as pesanan;`, note: "Masih 1500 pelanggan dan 12.007 pesanan setelah pemuat dijalankan untuk kedua kalinya." },
        `<aside class="jebak"><p>Jangan menambahkan <code>on conflict do update</code> untuk memperbarui record source atau load date hub. Catatan "kapan dan dari mana kunci ini pertama terlihat" hilang, dan itu justru yang diminta auditor.</p></aside>
<p>Di bab ini load date ditentukan dengan tangan: tanggal potret untuk potret, 31 Oktober 2025 pukul 23.00 untuk ekstrak aplikasi. Di pekerjaan nyata, load date diisi waktu pemuatan berjalan, satu nilai yang sama untuk seluruh satu kali jalan.</p>`,
      ],
      cek: {
        q: "Pelanggan 784 sudah ada di hub dari potret Januari. Aplikasi mengirim dia lagi hari ini. Apa isi <code>record_source</code> barisnya di hub sesudah pemuatan?",
        opsi: [
          { t: "Tetap raw.customer_snapshot, karena pemuat melewati kunci yang sudah ada", benar: true, kenapa: "Hub mencatat kemunculan pertama. Kemunculan berikutnya tidak mengubah apa pun." },
          { t: "Berubah menjadi app.customers, karena aplikasi sumber yang lebih baru", kenapa: "Itu UPDATE, dan insert-only melarangnya." },
          { t: "Ada dua baris, satu untuk setiap sumber", kenapa: "Hub berisi satu baris per business key. Keterangan per sumber tinggal di satellite." },
        ],
      },
      latihan: ["model-09-05", "model-09-06"],
    },
    {
      title: "Siapa membeli apa? Itu urusan link",
      topik: "link",
      isi: [
        `<p>Hub tidak tahu pesanan mana milik siapa. Di Data Vault, hubungan selalu ditulis di <b>link</b>, bahkan relasi satu-ke-banyak yang di database aplikasi cukup berupa foreign key. Kunci link adalah hash dari gabungan business key yang dihubungkan:</p>`,
        { setup: `${HUBS}\n${DDL_LINK}`, sql: `${LOAD_LINK}\nselect h.order_id, c.customer_id, left(l.order_customer_hk, 8) as link_hk, l.record_source\nfrom dv.link_order_customer as l\njoin dv.hub_order as h on h.order_hk = l.order_hk\njoin dv.hub_customer as c on c.customer_hk = l.customer_hk\nwhere h.order_id ${DELAPAN}\norder by h.order_id;`, note: "Delapan pesanan Sabtu dibaca lewat tiga tabel: link di tengah, hub di kiri kanannya. Kunci link dipotong 8 karakter hanya supaya muat di layar." },
        `<p>Satu baris link berarti "hubungan ini pernah terlihat". Kalau pelanggan sebuah pesanan diperbaiki di sumber, pemuat menambahkan baris link baru, dan yang lama tetap ada. Menentukan mana yang berlaku sekarang dibahas di halaman riwayat.</p>
<p>Karena link tidak bergantung pada arah relasi, mengubah aturan bisnis (pesanan boleh milik dua pelanggan) tidak mengubah tabel. Biayanya: setiap pertanyaan menambah JOIN.</p>
<p>Kalau yang dihubungkan adalah <b>kejadian</b> yang tidak pernah berubah, misalnya satu transaksi pembayaran, AutomateDV menyebut jenis link-nya <b>transactional link</b> (atau non-historized link): keterangan transaksinya boleh langsung disimpan di link itu, tanpa satellite.</p>`,
      ],
      cek: {
        q: "Aturan berubah: satu pesanan sekarang boleh dibayar dan diterima dua pelanggan. Apa yang terjadi pada <code>dv.link_order_customer</code>?",
        opsi: [
          { t: "Strukturnya tetap, pesanan itu punya dua baris", benar: true, kenapa: "Link sudah menampung banyak-ke-banyak. Yang perlu dipikirkan adalah cara laporan menghitung nilainya." },
          { t: "Harus ditambah kolom customer_hk_2 di hub pesanan", kenapa: "Hub hanya daftar pesanan. Kolom berulang juga melanggar bentuk normal pertama." },
          { t: "Harus dihapus dan dibuat ulang dengan kunci lain", kenapa: "Kunci link sudah berisi pasangan pesanan dan pelanggan, jadi dua pasangan sudah berbeda kuncinya." },
        ],
      },
      latihan: ["model-09-07"],
    },
    {
      title: "Keterangannya ditaruh di mana?",
      topik: "satellite, hashdiff",
      isi: [
        `<p>Nama, email, kota, dan segmen masuk <b>satellite</b>. Kuncinya gabungan hash key induk dan load date, sehingga satu pelanggan punya banyak baris, satu untuk setiap perubahan.</p>
<p>Sebuah satellite sebaiknya berisi satu sumber, dan kolom yang laju perubahannya mirip. Karena itu pelanggan mendapat dua satellite: <code>sat_customer_crm</code> dari potret bulanan dan <code>sat_customer_app</code> (telepon, tanggal daftar) dari aplikasi. Kalau digabung, setiap perubahan telepon menyalin ulang semua kolom potret, dan asal setiap nilai jadi kabur.</p>
<p>Bagaimana tahu sebuah baris berubah? Membandingkan empat kolom satu per satu bisa, tetapi panjang dan NULL membuatnya rawan salah. <b>Hashdiff</b> adalah hash dari seluruh kolom keterangan, sehingga cukup membandingkan satu nilai:</p>`,
        { setup: `${LINKS}\n${DDL_SAT_CRM}`, sql: `${HISTORY_CRM("2025-10-31")}\nselect s.load_date::date as load_date, s.email, s.segment, left(s.hashdiff, 8) as hashdiff\nfrom dv.sat_customer_crm as s\njoin dv.hub_customer as h on h.customer_hk = s.customer_hk\nwhere h.customer_id = 778\norder by s.load_date;`, note: "Sepuluh potret Tono menjadi tiga baris: keadaan awal, naik ke Silver di September, dan email baru di Oktober. Hashdiff berbeda di setiap baris." },
        `<p>Perhatikan aturan pembentuknya: kolom digabung dalam <b>urutan tetap</b> dengan pemisah <code>||</code> dan pengganti NULL <code>^^</code>. Kalau urutannya berubah, semua hashdiff berubah dan seluruh baris dianggap berubah.</p>
<p>Di sini hashdiff tidak memakai <code>upper</code>, sehingga perbaikan huruf besar pada nama ikut tercatat. AutomateDV menyeragamkan huruf secara bawaan dan menyediakan pengaturan untuk mematikannya khusus hashdiff. Putuskan bersama tim, lalu tulis keputusannya.</p>`,
      ],
      cek: {
        q: "Aplikasi menambah kolom nomor telepon yang berganti tiap minggu, dan potret bulanan jarang berubah. Kenapa lebih baik dibuatkan satellite sendiri?",
        opsi: [
          { t: "Perubahan telepon tidak menggandakan baris kolom yang jarang berubah", benar: true, kenapa: "Setiap perubahan hanya menulis kolom dalam satellite-nya." },
          { t: "Satellite hanya boleh punya satu kolom keterangan", kenapa: "Satellite boleh banyak kolom. Pemisahan mengikuti sumber dan laju perubahan." },
          { t: "Hub hanya bisa punya satu satellite per load date", kenapa: "Sebuah hub boleh punya banyak satellite, dan itu pola yang lazim." },
        ],
      },
      latihan: ["model-09-08"],
    },
    {
      title: "Hanya yang berubah, dan aman diulang",
      topik: "insert-only satellite, hashdiff",
      isi: [
        `<p>Pemuat tadi membaca sepuluh potret sekaligus. Setiap bulan yang datang hanya satu potret baru, jadi pemuat harian membandingkan potret itu dengan <b>baris terakhir</b> setiap pelanggan di satellite. Yang hashdiff-nya beda, atau belum punya baris, disisipkan.</p>
<p>Di bawah ini satellite sudah berisi Januari sampai September, lalu potret Oktober dimuat:</p>`,
        { setup: `${LINKS}\n${DDL_SAT_CRM}\n${HISTORY_CRM("2025-09-30")}`, sql: `${BATCH_CRM("2025-10-31")}\nselect count(*) as semua_baris,\n       count(*) filter (where load_date = date '2025-10-31') as dari_oktober\nfrom dv.sat_customer_crm;`, note: "Potret Oktober berisi 1500 pelanggan, tetapi hanya 48 yang berubah. Menyalin semuanya akan menambah 1500 baris setiap bulan." },
        `<p>Pemuat itu memakai <code>distinct on (customer_hk)</code> dengan <code>order by customer_hk, load_date desc</code> untuk mengambil baris terakhir per pelanggan, dan hanya melihat baris sampai tanggal potret yang sedang dimuat. Batas tanggal itu membuat pemuatan ulang potret lama pun tidak menambah apa pun. Coba jalankan dua potret sekali lagi:</p>`,
        { setup: `${LINKS}\n${DDL_SAT_CRM}\n${HISTORY_CRM("2025-10-31")}`, sql: `${BATCH_CRM("2025-10-31")}\n${BATCH_CRM("2025-09-30")}\nselect count(*) from dv.sat_customer_crm;`, note: "Tetap 1992 baris. Pemuat aman diulang." },
        `<h3>Kesalahan yang sering terjadi: membandingkan dengan semua riwayat</h3>
<p>Ada yang menulis "sisipkan kalau hashdiff ini belum pernah ada untuk pelanggan itu". Lihat apa yang terjadi pada pelanggan yang pindah dari Medan ke Depok lalu kembali:</p>`,
        { sql: "with sumber(bulan, kota) as (\n  values (1, 'Medan'), (2, 'Depok'), (3, 'Medan')\n),\nbanding as (\n  select bulan, kota,\n         lag(kota) over (order by bulan) as kota_sebelumnya,\n         row_number() over (partition by kota order by bulan) as kemunculan\n  from sumber\n)\nselect bulan, kota,\n       kota is distinct from kota_sebelumnya as banding_dengan_terakhir,\n       kemunculan = 1 as banding_dengan_semua\nfrom banding\norder by bulan;", note: "Cara yang benar (dengan baris terakhir) menyimpan ketiga baris. Cara yang salah membuang bulan 3, sehingga gudang mengira dia masih di Depok." },
        `<p>Urutan muat juga penting. Misalkan seorang pelanggan Reguler di Agustus, Silver di September, lalu kembali Reguler di Oktober, dan potret Oktober terlanjur dimuat sebelum September. Oktober dibandingkan dengan Agustus: sama-sama Reguler, jadi tidak ada baris yang ditulis. Sesudah itu potret September dimuat dan menambah baris Silver. Sekarang baris terakhir di gudang berbunyi Silver, padahal pelanggan itu sudah kembali Reguler. Karena itu antrekan pemuatan menurut tanggal sumber, dan tahan potret Oktober kalau September belum datang. Kalau terlanjur, jangan menghapus isi satellite: load date aslinya adalah bukti untuk audit. Tambahkan baris koreksi yang sesuai aturan timmu, dan catat kejadiannya.</p>`,
      ],
      cek: {
        q: "Segmen seorang pelanggan: Reguler, lalu Silver, lalu Reguler lagi. Berapa baris yang seharusnya ada di satellite (dimuat bulan demi bulan)?",
        opsi: [
          { t: "Tiga baris, satu per perubahan", benar: true, kenapa: "Kembali ke nilai lama tetap perubahan." },
          { t: "Dua, karena Reguler sudah pernah tersimpan", kenapa: "Riwayat akan mengatakan dia masih Silver, padahal sudah turun." },
          { t: "Satu, karena baris lama diperbarui dengan nilai terbaru", kenapa: "Memperbarui menghapus riwayat, persis yang dilarang insert-only." },
        ],
      },
      latihan: ["model-09-09", "model-09-10"],
    },
    {
      title: "Kiriman susulan datang seminggu kemudian",
      topik: "raw vault, kiriman susulan",
      isi: [
        `<p>Awal November, <code>raw.orders_batch2</code> tiba: 365 baris pesanan, sebagian baru dan sebagian berubah status, misalnya dari completed menjadi returned. Cukup jalankan pemuat hub, link, dan satellite untuk kiriman ini. Isinya berasal dari sistem yang sama, yaitu aplikasi, jadi statusnya masuk ke satellite yang sama, <code>sat_order_app</code>, dan record source membedakan jalur datangnya. Baris yang sudah ada tidak disentuh.</p>`,
        { setup: SATS, sql: `${BATCH2}\nselect (select count(*) from dv.hub_order) as pesanan,\n       (select count(*) from dv.link_order_customer) as link_pelanggan,\n       (select count(*) from dv.sat_order_app) as baris_status;`, note: "Hub pesanan naik dari 12.007 menjadi 12.297 (290 pesanan baru). Satellite bertambah 365: 290 pesanan baru ditambah 75 yang statusnya berubah." },
        `<p>Riwayat satu pesanan kini terlihat utuh, dengan asal setiap keadaannya:</p>`,
        { setup: VAULT, sql: "select h.order_id, s.load_date, s.status, s.record_source\nfrom dv.sat_order_app as s\njoin dv.hub_order as h on h.order_hk = s.order_hk\nwhere h.order_id = 111445\norder by s.load_date;", note: "Pesanan 111445 tercatat completed oleh aplikasi, lalu returned oleh kiriman susulan. Keduanya tersimpan." },
        `<p>Di aplikasi, pesanan ini hanya punya satu status. Gudangmu menyimpan keduanya, dan bisa menjawab apa yang dikatakan sumber pada hari mana pun.</p>
<p>Lapisan hub, link, dan satellite yang berisi data <b>persis menurut sumber</b>, tanpa aturan bisnis, disebut <b>raw vault</b>. Perapian kunci dan penambahan load date serta record source boleh. Menghitung nilai bersih pesanan atau membuang baris "tidak wajar" tidak boleh: itu aturan bisnis, dan tempatnya di lapisan lain.</p>`,
      ],
      cek: {
        q: "Satu pesanan di kiriman susulan punya status yang sama persis dengan yang sudah ada. Apa yang terjadi di <code>sat_order_app</code>?",
        opsi: [
          { t: "Tidak ada baris baru", benar: true, kenapa: "Pemuat hanya menyisipkan perubahan. Status dan kolom lain tidak berbeda." },
          { t: "Ada baris baru, karena sumbernya lain", kenapa: "Record source tidak ikut dalam hashdiff, jadi sumber lain saja tidak membuat baris." },
          { t: "Baris lama diberi load date yang baru", kenapa: "Baris lama tidak pernah diubah." },
        ],
      },
      latihan: ["model-09-11"],
    },
    {
      title: "Sumber menambah kolom. Apa yang harus diubah?",
      topik: "satellite baru untuk kolom baru",
      isi: [
        `<p>Tim aplikasi mengumumkan: pesanan sekarang membawa <code>voucher_code</code>. Di star schema, kamu akan menambah kolom di tabel fakta atau dimensi lalu mengisi ulang. Di Data Vault, buat <b>satellite baru</b> yang menempel ke hub pesanan. Tabel lama, pemuat lama, dan laporan lama tetap seperti kemarin.</p>`,
        { setup: `${VAULT}\n${DDL_VOUCHER}`, sql: `${LOAD_VOUCHER}\nselect count(*) as pesanan_bervoucher,\n       count(distinct voucher_code) as macam_voucher\nfrom dv.sat_order_voucher;`, note: "2.040 pesanan membawa voucher, dengan 3 macam kode. Pesanan tanpa voucher tidak diberi baris." },
        { setup: `${VAULT}\n${DDL_VOUCHER}\n${LOAD_VOUCHER}`, sql: `select h.order_id, v.voucher_code\nfrom dv.hub_order as h\nleft join dv.sat_order_voucher as v on v.order_hk = h.order_hk\nwhere h.order_id ${DELAPAN}\norder by h.order_id;`, note: "Dari delapan pesanan Sabtu, hanya 104490 yang memakai voucher. LEFT JOIN menjaga pesanan lain tetap tampil." },
        `<p>Ada dua hal yang perlu dipikirkan:</p>
<ul><li>Voucher yang kemudian <b>dicabut</b> harus menghasilkan baris baru berisi NULL. Pemuat di atas hanya menyisipkan yang tidak NULL, jadi belum menangani kasus itu. Bandingkan dengan baris terakhir seperti di pemuat pelanggan.</li>
<li>Kalau sumber <b>menghapus</b> kolom, satellite lama tidak dibuang. Ia berhenti menerima baris, dan riwayatnya tetap bisa dibaca.</li></ul>
<p>Harganya: semakin sering sumber berubah, semakin banyak satellite, dan setiap satellite menambah JOIN saat dibaca. Itu sebabnya ada tabel PIT dan bridge di halaman sesudah ini.</p>`,
      ],
      cek: {
        q: "Apa keuntungan utama satellite baru dibanding <code>alter table</code> pada satellite yang sudah berisi?",
        opsi: [
          { t: "Tabel dan pemuat lama tidak berubah", benar: true, kenapa: "Perubahan menjadi tambahan, bukan bongkar pasang." },
          { t: "Query menjadi lebih cepat karena tabelnya lebih kecil", kenapa: "Justru bertambah satu JOIN saat kolom itu dibaca." },
          { t: "Riwayat lama otomatis terisi nilai voucher", kenapa: "Data lama tidak punya voucher kecuali sumbernya mengirimnya." },
        ],
      },
      latihan: ["model-09-12"],
    },
    {
      title: "Keadaan 30 Juni, dan baris yang hilang di sumber",
      topik: "load date, riwayat, effectivity satellite, same-as link",
      isi: [
        `<p>Sekarang permintaan auditor bisa dijawab. Keadaan pada suatu tanggal adalah baris terakhir yang load date-nya tidak melewati tanggal itu:</p>`,
        { setup: VAULT, sql: "select distinct on (s.customer_hk)\n       h.customer_id, s.load_date::date as load_date, s.email, s.segment, s.record_source\nfrom dv.sat_customer_crm as s\njoin dv.hub_customer as h on h.customer_hk = s.customer_hk\nwhere h.customer_id = 778\n  and s.load_date <= date '2025-06-30'\norder by s.customer_hk, s.load_date desc;", note: "Pada 30 Juni, Tono masih Reguler dengan email lama. Baris itu dimuat 31 Januari dan belum pernah berubah sampai saat itu." },
        `<p>Load date mencatat kapan gudang <b>menerima</b> data. Kejadiannya sendiri bisa lebih awal. Tanggal kejadian menurut bisnis (misalnya sejak kapan segmen berlaku) disimpan di kolom terpisah, sering disebut <b>applied date</b> atau <i>effective from</i>. Auditor yang bertanya "apa yang kamu ketahui" memakai load date; tim keuangan yang bertanya "apa yang sebenarnya berlaku" memakai tanggal kejadian.</p>
<p>Insert-only juga harus bisa menceritakan hal yang <b>berakhir</b>. Tiga bentuk tambahan yang sering muncul:</p>
<div class="tw"><table class="t"><tr><th>Masalah</th><th>Alat Data Vault</th><th>Cara kerjanya</th></tr>
<tr><td>Pesanan dipindah ke pelanggan lain, link lama tidak boleh dihapus</td><td><b>effectivity satellite</b> pada link</td><td>mencatat mulai dan akhir berlakunya hubungan; yang masih berlaku diberi tanggal akhir jauh di depan</td></tr>
<tr><td>Satu pelanggan punya tiga nomor telepon yang sama-sama sah</td><td><b>multi-active satellite</b></td><td>nomor telepon ikut menjadi bagian kunci, sehingga tiga baris bisa berlaku bersamaan</td></tr>
<tr><td>Dua nomor pelanggan ternyata orang yang sama</td><td><b>same-as link</b></td><td>link antara dua baris hub yang sama, tanpa menggabungkan atau menghapus salah satunya</td></tr></table></div>
<p>Untuk baris yang lenyap dari sumber (hard delete), tim biasanya menambah satellite penanda status yang mencatat "tidak terlihat lagi sejak tanggal sekian". Yang penting, baris hub tidak pernah dihapus.</p>
<p>Ketiga bentuk ini tidak kamu bangun di latihan, cukup tahu kapan memintanya.</p>`,
      ],
      cek: {
        q: "Pesanan 104490 dikoreksi: pemiliknya pelanggan lain. Apa yang terjadi pada baris link lamanya?",
        opsi: [
          { t: "Tetap ada, akhirnya ditandai di satellite", benar: true, kenapa: "Gudang harus tetap bisa membuktikan apa yang pernah dicatat." },
          { t: "Dihapus, supaya satu pesanan hanya punya satu pemilik", kenapa: "Sesudah dihapus, tidak ada bukti bahwa pesanan pernah tercatat ke pemilik lama." },
          { t: "Di-UPDATE ke pelanggan yang benar", kenapa: "Update menghapus catatan lama dengan cara yang lebih halus." },
        ],
      },
      latihan: ["model-09-13"],
    },
    {
      title: "Aturan bisnis ditaruh di mana?",
      topik: "business vault",
      isi: [
        `<p>Tim keuangan mengirim permintaan: hitung nilai pesanan dari barang setelah potongan, tanpa ongkir. Itu aturan bisnis. Ia tidak masuk raw vault, karena besok definisinya bisa berubah dan data asli harus tetap bisa dipakai untuk menghitung ulang.</p>
<p>Tempatnya di <b>business vault</b>: tabel turunan yang dibangun dari raw vault, dengan bentuk yang sama (hash key, load date, record source). Di sini record source diisi nama aturannya, sehingga asal angkanya tetap terlacak. Untuk ini, baris pesanan dimuat dulu: hub produk, link pesanan-produk, dan satellite berisi jumlah, harga, dan potongan yang menempel ke <b>link</b>, karena angka itu milik pasangan pesanan dan produk. Hub produk sudah kamu muat di latihan; ini dua tabel lainnya:</p>`,
        { setup: `${VAULT}\n${HUB_PRODUK}`, sql: `${LINK_BARIS}

select (select count(*) from dv.link_order_product) as baris_link,
       (select count(*) from dv.sat_order_line) as baris_satellite;`, note: "Polanya sama dengan link dan satellite yang sudah kamu tulis. Yang baru: satellite ini menempel ke link, jadi kuncinya kunci link. Keduanya berisi 28.495 baris, satu per baris pesanan." },
        `<p>Sekarang aturan keuangan cukup ditulis sebagai query di atas raw vault:</p>`,
        { setup: `${VAULT}\n${LINES}`, sql: "select h.order_id,\n       sum(s.qty * s.unit_price - s.discount) as nilai_barang,\n       'aturan: qty x unit_price - discount' as record_source\nfrom dv.link_order_product as l\njoin dv.sat_order_line as s on s.order_product_hk = l.order_product_hk\njoin dv.hub_order as h on h.order_hk = l.order_hk\nwhere h.order_id between 104487 and 104494\ngroup by h.order_id\norder by h.order_id;", note: "Delapan nilai barang dihitung dari raw vault. Jumlahnya 3.061.200, cocok dengan hitungan delapan pesanan yang sudah kamu kenal." },
        `<p>Kalau tim keuangan mengganti definisi bulan depan, kamu membuat ulang tabel turunan. Raw vault tidak tersentuh, dan laporan lama bisa direkonstruksi.</p>
<p>Raw vault dan business vault berbeda pada satu hal: apakah ada keputusan bisnis di dalamnya. Tabel bantu PIT dan bridge juga bagian business vault.</p>`,
      ],
      cek: {
        q: "Manakah yang <b>tidak</b> pantas masuk raw vault?",
        opsi: [
          { t: "Menandai pesanan di atas Rp1 juta sebagai pesanan besar", benar: true, kenapa: "Batas Rp1 juta adalah keputusan bisnis yang bisa berubah." },
          { t: "Menyimpan status pesanan persis seperti kata sumber", kenapa: "Menyalin apa kata sumber tanpa keputusan apa pun adalah inti raw vault." },
          { t: "Mencatat nama tabel asal di setiap baris", kenapa: "Record source memang wajib ada di setiap tabel raw vault, demi jejak asal." },
        ],
      },
      latihan: ["model-09-14"],
    },
    {
      title: "Dua satellite, dua riwayat. Bagaimana menyatukannya?",
      topik: "PIT: point-in-time",
      isi: [
        `<p>Laporan ingin keadaan pelanggan per akhir bulan: segmen dari <code>sat_customer_crm</code> dan telepon dari <code>sat_customer_app</code>. Keduanya berubah pada tanggal berbeda, jadi setiap JOIN perlu mencari "baris terakhir sebelum tanggal itu" di tiap satellite. Query panjang dan lambat ini bisa dihitung sekali lalu disimpan sebagai <b>PIT</b> (<i>point-in-time table</i>): untuk setiap pelanggan dan setiap tanggal potong, load date baris yang berlaku di setiap satellite.</p>`,
        { setup: VAULT, sql: `${PIT}

select as_of_date, count(*) as pelanggan,
       count(crm_load_date) as ada_crm,
       count(app_load_date) as ada_app
from dv.pit_customer
group by as_of_date
order by as_of_date;`, note: "Akhir Agustus baru 1467 pelanggan yang sudah masuk hub. Satellite aplikasi baru punya baris pada 31 Oktober, jadi dua tanggal sebelumnya kosong." },
        `<p>Baca pembuatnya dari bawah: <code>cross join</code> menghasilkan satu baris untuk setiap pasangan pelanggan dan tanggal, lalu dua subquery mencari load date terakhir yang belum melewati tanggal itu, satu untuk setiap satellite. Yang disimpan hanya penunjuknya. Isinya tetap di satellite, dan dibaca seperti ini:</p>`,
        { setup: `${VAULT}\n${PIT}`, sql: "select h.customer_id, p.as_of_date::date as per_tanggal, c.segment, a.phone\nfrom dv.pit_customer as p\njoin dv.hub_customer as h on h.customer_hk = p.customer_hk\njoin dv.sat_customer_crm as c\n  on c.customer_hk = p.customer_hk and c.load_date = p.crm_load_date\nleft join dv.sat_customer_app as a\n  on a.customer_hk = p.customer_hk and a.load_date = p.app_load_date\nwhere h.customer_id = 778\norder by p.as_of_date;", note: "Sesudah PIT ada, setiap satellite cukup di-JOIN dengan sama dengan pada dua kolom. Tidak ada lagi pencarian baris terakhir." },
        `<p>Perhatikan LEFT JOIN untuk satellite aplikasi: sebelum ada datanya, <code>app_load_date</code> NULL dan JOIN biasa akan membuang baris itu. Sebagian tim menyisipkan satu baris pengganti kosong di setiap satellite, sering disebut <b>ghost record</b>, sehingga PIT selalu menunjuk ke sebuah baris dan semua JOIN bisa biasa.</p>
<p>PIT berguna kalau sebuah hub punya minimal dua satellite dengan laju berubah berbeda. Dengan satu satellite, ia menambah tabel tanpa manfaat. PIT dibangun ulang secara terjadwal; ia bukan sumber kebenaran.</p>`,
      ],
      cek: {
        q: "Apa isi sebuah tabel PIT?",
        opsi: [
          { t: "Kunci, tanggal potong, dan load date yang berlaku", benar: true, kenapa: "Ia penunjuk, bukan salinan keterangan." },
          { t: "Salinan semua kolom satellite pada setiap tanggal", kenapa: "Itu membuat tabel lebar besar, bukan PIT." },
          { t: "Daftar semua link yang dimiliki pelanggan", kenapa: "Jalur lewat link adalah tugas bridge." },
        ],
      },
      latihan: ["model-09-15"],
    },
    {
      title: "JOIN panjang yang diulang setiap hari",
      topik: "bridge",
      isi: [
        `<p>"Produk apa saja yang dibeli pelanggan ini?" melewati hub pelanggan, link pesanan-pelanggan, link pesanan-produk, dan hub produk. Kalau jalur ini dipakai banyak laporan, simpan hasil penelusurannya dalam tabel <b>bridge</b>: kunci-kunci sepanjang jalur, per tanggal potong, tanpa kolom keterangan dari satellite.</p>`,
        { setup: `${VAULT}\n${LINES}`, sql: `${BRIDGE}

select count(*) as baris_bridge,
       count(distinct order_hk) as pesanan,
       count(distinct customer_hk) as pelanggan
from dv.bridge_customer_product;`, note: "28.495 baris, satu per baris pesanan, dari 12.007 pesanan. Pesanan kiriman susulan tidak punya baris barang, jadi tidak ikut." },
        { setup: `${VAULT}\n${LINES}\n${BRIDGE}`, sql: "select hp.product_id\nfrom dv.bridge_customer_product as b\njoin dv.hub_customer as hc on hc.customer_hk = b.customer_hk\njoin dv.hub_product as hp on hp.product_hk = b.product_hk\nwhere hc.customer_id = 784\ngroup by hp.product_id\norder by hp.product_id\nlimit 5;", note: "Dua JOIN ke hub cukup; link-link sudah ditempuh saat bridge dibuat." },
        `<p>Perbedaan bridge dan PIT: <b>PIT</b> menjawab "baris keterangan mana yang berlaku" (satu hub, banyak satellite). <b>Bridge</b> menjawab "kunci mana tersambung ke mana" (banyak hub dan link). Nama bridge juga dipakai di desain dimensional untuk tabel penghubung banyak-ke-banyak; di sini maksudnya tabel bantu jalur.</p>`,
      ],
      cek: {
        q: "Laporan butuh segmen pelanggan per akhir bulan dari tiga satellite. Alat mana yang menolong?",
        opsi: [
          { t: "Tabel PIT untuk memilih baris", benar: true, kenapa: "PIT mencatat baris mana yang berlaku di setiap satellite pada tiap tanggal potong." },
          { t: "Tabel bridge, karena ada banyak JOIN", kenapa: "Bridge tidak menyimpan apa pun tentang satellite." },
          { t: "Link baru antara ketiga satellite", kenapa: "Link menghubungkan hub. Satellite tidak terhubung satu sama lain." },
        ],
      },
      latihan: ["model-09-16"],
    },
    {
      title: "Laporan tidak boleh membaca vault langsung",
      topik: "information mart, star schema",
      isi: [
        `<p>Analis tidak mau menulis enam JOIN. Dari vault kamu menurunkan <b>information mart</b>: tabel atau view yang siap dibaca, biasanya berbentuk star schema yang sudah kamu kenal. Dimensi pelanggan SCD tipe 2 lahir langsung dari satellite: setiap baris satellite menjadi satu versi, dan akhir berlakunya adalah load date baris berikutnya (<code>lead</code>).</p>`,
        { setup: VAULT, sql: `${DIM_VIEW}

select customer_id, segment, city_id, valid_from, valid_to
from mart.dim_customer
where customer_id in (778, 1305)
order by customer_id, valid_from;`, note: "Versi pertama diberi <code>valid_from</code> 1900-01-01, supaya pesanan sebelum potret pertama (2024) tetap menemukan pasangan. Itu keputusan, bukan data sumber." },
        `<p>Ada satu beda dengan bab dimensi. Di sana <code>valid_to</code> adalah hari terakhir versi itu berlaku, jadi dicocokkan dengan <code>between</code>. Di sini <code>valid_to</code> adalah hari pertama versi berikutnya, jadi syaratnya <code>&gt;= valid_from</code> dan <code>&lt; valid_to</code>. Keduanya dipakai orang. Yang berbahaya adalah mencampurnya: <code>between</code> pada tabel ini membuat pesanan di hari pergantian cocok dengan dua versi.</p>`,
        `<p>View fakta menggabungkan link, satellite baris pesanan, status terbaru pesanan, dan versi pelanggan yang berlaku pada tanggal pesan:</p>`,
        { setup: `${VAULT}\n${LINES}\n${STATISTIK}\n${DIM_VIEW}`, sql: `${FACT_VIEW}

select count(*) as baris, sum(net_amount) as nilai_barang,
       (select sum(qty * unit_price - discount) from app.order_items) as di_sumber
from mart.fact_order_line;`, note: "Dua syarat terakhir di dalam view memilih versi pelanggan yang berlaku pada hari pesanan dibuat. Hasilnya 28.495 baris dan 5.782.717.000, sama persis dengan sumber. Selalu buktikan dengan rekonsiliasi." },
        { setup: STAR, sql: "select d.segment, sum(f.net_amount) as penjualan\nfrom mart.fact_order_line as f\njoin mart.dim_customer as d on d.customer_key = f.customer_key\ngroup by d.segment\norder by d.segment;", note: "Segmen <b>saat memesan</b>. Kalau memakai segmen terbaru di <code>app.customers</code>, angkanya berbeda: Gold 577.234.600, Reguler 3.206.088.700, Silver 1.999.393.700." },
        `<p>Riwayat segmen baru dimulai dari potret Januari 2025, jadi pesanan 2024 memakai keadaan Januari itu. Gudang tidak bisa menciptakan riwayat yang tidak pernah diterimanya.</p>
<p>Mart boleh berupa view (selalu terbaru, dihitung setiap dibaca) atau tabel yang dibangun ulang (lebih cepat dibaca). Pilih tabel kalau view terasa lambat.</p>
<h3>Satu syarat ditambahkan, 34 detik</h3>
<p>Saat bab ini ditulis, query segmen di atas ditambah <code>where f.status = 'completed'</code>. Tanpa syarat itu ia selesai dalam 0,2 detik. Dengan syarat itu, 34 detik. Penyebabnya statistik tabel, yang kamu kenal dari bab EXPLAIN: tabel <code>dv</code> baru saja diisi dan belum pernah di-<code>analyze</code>.</p>`,
        { judul: "Perkiraan jumlah baris yang dipegang PostgreSQL", banding: [
          { nama: "Tepat sesudah dimuat", setup: `${VAULT}\n${LINES}`, sql: `select relname as tabel,\n       reltuples::int as perkiraan_baris\nfrom pg_class\nwhere oid in ('dv.sat_order_line'::regclass,\n              'dv.sat_order_app'::regclass)\norder by relname;`, t: "-1 berarti belum pernah dihitung. Perencana harus menebak." },
          { nama: "Sesudah ANALYZE", setup: `${VAULT}\n${LINES}`, sql: `${STATISTIK}\n\nselect relname as tabel,\n       reltuples::int as perkiraan_baris\nfrom pg_class\nwhere oid in ('dv.sat_order_line'::regclass,\n              'dv.sat_order_app'::regclass)\norder by relname;`, t: "Sekarang ada angka nyata untuk menyusun rencana." },
        ] },
        `<p>Tebakannya waktu itu: sesudah semua JOIN hanya tersisa satu baris. Karena itu ia memilih Nested Loop yang menghitung ulang dimensi pelanggan untuk setiap baris pesanan. Baris yang selesai sebenarnya 25.957. Sesudah ANALYZE, query dengan syarat <code>completed</code> itu selesai dalam 0,14 detik.</p>
<p>PostgreSQL juga menjalankan ANALYZE sendiri di belakang layar, lewat proses bernama autovacuum, tetapi tidak seketika. Laporan pertama di pagi hari bisa mendahuluinya. Karena itu langkah terakhir setiap pemuatan besar adalah <code>analyze</code> pada tabel yang baru diisi.</p>`,
      ],
      cek: {
        q: "Penjualan per segmen dari mart berbeda dengan hitunganmu yang memakai <code>app.customers</code>. Keduanya berjumlah sama. Apa sebabnya?",
        opsi: [
          { t: "Segmennya diambil pada waktu berbeda", benar: true, kenapa: "Totalnya sama, hanya pembagiannya yang berbeda." },
          { t: "Mart kehilangan sebagian baris pesanan", kenapa: "Jumlah barisnya sama dan totalnya cocok dengan sumber." },
          { t: "Hash key pelanggan bertabrakan", kenapa: "Tabrakan akan menggandakan atau mencampur baris, dan total berubah." },
        ],
      },
      latihan: ["model-09-17", "model-09-18", "model-09-22"],
    },
    {
      title: "Inmon, Kimball, atau Data Vault?",
      topik: "Inmon, Kimball, Data Vault",
      isi: [
        `<p>Data engineer senior menyebut tiga nama. Semuanya cara menyusun gudang data. Kimball menyusun data dalam star schema per proses bisnis yang berbagi dimensi (conformed dimension, disusun di bus matrix). Pendekatan yang dikaitkan dengan Bill Inmon membangun dulu gudang pusat yang ternormalisasi (bentuk normal ketiga), lalu membuat data mart dimensional darinya; Kimball Group menyebutnya Corporate Information Factory. Data Vault memisahkan kunci, hubungan, dan keterangan.</p>
<div class="tw"><table class="t"><tr><th></th><th>Inmon</th><th>Kimball</th><th>Data Vault</th></tr>
<tr><td>Lapisan inti</td><td>tabel ternormalisasi (3NF)</td><td>star schema</td><td>hub, link, satellite</td></tr>
<tr><td>Laporan membaca</td><td>data mart turunan</td><td>star schema langsung</td><td>mart turunan</td></tr>
<tr><td>Sumber baru atau kolom baru</td><td>ubah model pusat</td><td>ubah dimensi atau fakta</td><td>tambah tabel</td></tr>
<tr><td>Jejak asal dan riwayat</td><td>harus dirancang sendiri</td><td>SCD per dimensi</td><td>bawaan di setiap tabel</td></tr>
<tr><td>Jumlah tabel dan JOIN</td><td>banyak</td><td>paling sedikit</td><td>paling banyak</td></tr>
<tr><td>Cocok saat</td><td>definisi perusahaan harus satu di pusat</td><td>laporan harus cepat jadi dan mudah dibaca</td><td>banyak sumber, sering berubah, perlu bukti</td></tr></table></div>
<p>Ketiganya sering digabung. Databricks, misalnya, menempatkan Data Vault di lapisan silver dan mart dimensional Kimball di gold. Kimball Group mencatat cara gabungan (gudang ternormalisasi ditambah gudang dimensional) bisa jalan tetapi mahal, karena proses muat dan penyimpanannya berulang.</p>
<p>Pertanyaan wawancara yang sering muncul bukan "mana yang terbaik", tetapi "kapan kamu memilih yang ini". Jawab dengan kondisi proyeknya.</p>`,
      ],
      cek: {
        q: "Tim kecil, satu database sumber, direktur ingin dashboard penjualan bulan ini. Pilihan yang paling masuk akal?",
        opsi: [
          { t: "Star schema Kimball langsung", benar: true, kenapa: "Sumbernya satu dan kebutuhannya laporan cepat. Lapisan tambahan belum membayar dirinya." },
          { t: "Data Vault penuh dulu, mart menyusul", kenapa: "Banyak tabel sebelum ada satu angka pun yang dibutuhkan." },
          { t: "Gudang pusat 3NF untuk seluruh perusahaan dulu", kenapa: "Perlu waktu lama sebelum dashboard pertama bisa dibuat." },
        ],
      },
      latihan: ["model-09-19"],
    },
    {
      title: "Kapan Data Vault berlebihan?",
      topik: "kapan Data Vault dipakai",
      isi: [
        `<p>Lihat yang sudah kamu bangun di contoh-contoh tadi: 3 hub, 2 link, 5 satellite (pelanggan CRM, pelanggan aplikasi, pesanan, voucher, baris pesanan), satu PIT, satu bridge, lalu 2 view mart. Untuk pertanyaan yang sama, "penjualan per segmen", bab tabel fakta cukup memakai satu tabel fakta dan tiga dimensi. Itu biaya nyata: lebih banyak tabel, pemuat, uji, dan penyimpanan, dan analis tetap membaca mart.</p>
<p>Patokan kasar dari penulis bab ini (bukan aturan resmi):</p>
<div class="tw"><table class="t"><tr><th>Cenderung berguna kalau</th><th>Cenderung berlebihan kalau</th></tr>
<tr><td>banyak sumber membawa benda yang sama</td><td>satu atau dua sumber yang rapi</td></tr>
<tr><td>kolom sumber sering berubah</td><td>struktur sumber jarang berubah</td></tr>
<tr><td>auditor atau regulator minta bukti riwayat dan asal</td><td>riwayat cukup dari SCD di beberapa dimensi</td></tr>
<tr><td>beberapa tim memuat bersamaan</td><td>satu orang mengurus semuanya</td></tr>
<tr><td>ada alat pembuat pemuat otomatis dan tim yang paham</td><td>semua pemuat ditulis tangan oleh tim kecil</td></tr></table></div>
<p>Pemuat Data Vault bentuknya berulang (hub, link, satellite selalu sama polanya), sehingga biasanya dibuat otomatis, misalnya dengan AutomateDV di dbt. Itu mengurangi ketik ulang, bukan mengurangi jumlah tabel. Tanpa otomatisasi, biaya perawatannya mudah membengkak.</p>
<p>Jawaban wawancara yang baik terus terang: "Untuk kasus sekecil ini saya tidak akan pakai Data Vault. Saya akan memakainya kalau ...", diikuti kondisinya.</p>`,
      ],
      cek: {
        q: "Manajer berkata: \"Data Vault modern, pakai saja.\" Data berasal dari satu aplikasi dan jarang berubah. Apa jawabanmu yang paling jujur?",
        opsi: [
          { t: "Belum terbayar, mulai dari star schema", benar: true, kenapa: "Sebut kondisi yang akan mengubah keputusanmu, misalnya sumber kedua." },
          { t: "Setuju, karena Data Vault selalu lebih cepat dibaca", kenapa: "Membaca vault justru butuh JOIN lebih banyak; laporan membaca mart." },
          { t: "Setuju, karena dengan vault star schema tidak perlu lagi", kenapa: "Laporan tetap membaca mart yang biasanya berbentuk star schema." },
        ],
      },
      latihan: ["model-09-20"],
    },
  ],
  perintah: [
    { kelompok: "Kunci Data Vault", bentuk: "md5(upper(trim(kunci::text)))", arti: "Hash key dari satu business key. Aturan perapiannya harus sama di semua pemuat.", lain: true },
    { bentuk: "md5(upper(trim(a::text)) || '||' || upper(trim(b::text)))", arti: "Hash key link dari dua business key. Tanpa pemisah, pasangan berbeda bisa menyatu.", lain: true },
    { bentuk: "md5(concat_ws('||', coalesce(k1, '^^'), coalesce(k2, '^^')))", arti: "Hashdiff. Urutan kolom tetap; NULL diganti penanda.", lain: true },
    { bentuk: "encode(sha256(convert_to(teks, 'UTF8')), 'hex')", arti: "SHA-256 sebagai teks 64 karakter.", lain: true },
    { kelompok: "Memuat insert-only", bentuk: "INSERT INTO hub SELECT ... WHERE NOT EXISTS (SELECT 1 FROM hub WHERE kunci sama)", arti: "Hanya kunci baru. Aman diulang.", lain: true },
    { bentuk: "SELECT DISTINCT ON (hk) ... FROM sat WHERE load_date <= tanggal ORDER BY hk, load_date DESC", arti: "Baris yang berlaku per kunci pada suatu tanggal.", lain: true },
    { bentuk: "LEAD(load_date) OVER (PARTITION BY hk ORDER BY load_date)", arti: "Akhir berlakunya versi, untuk menurunkan SCD tipe 2 dari satellite.", lain: true },
  ],
  summary: [
    "Data Vault memisahkan business key (hub), hubungan (link), dan keterangan beserta riwayat (satellite).",
    "Hash key dihitung dari business key dengan aturan perapian yang sama di semua pemuat; hashdiff memberi tahu apakah keterangan berubah.",
    "Semua tabel raw vault insert-only, dengan load date dan record source. Satellite dibandingkan dengan baris terakhir, bukan seluruh riwayat.",
    "Kolom baru dari sumber menjadi satellite baru. Tabel lama tidak diubah.",
    "Raw vault berisi data menurut sumber. Aturan bisnis, PIT, dan bridge ada di business vault.",
    "Laporan membaca information mart, biasanya star schema yang diturunkan dari vault, dan dicocokkan dengan sumber.",
    "Kimball langsung ke star schema, Inmon lewat gudang ternormalisasi, Data Vault lewat hub, link, satellite. Pilih menurut jumlah sumber, perubahan, dan kebutuhan bukti.",
  ],
  jebakan: [
    "Hub tidak berisi keterangan. Kalau ada kolom nama di hub, pindahkan ke satellite.",
    "PIT memilih baris satellite; bridge menyimpan jalur antar kunci.",
    "Load date (kapan gudang menerima) berbeda dengan tanggal kejadian menurut bisnis.",
  ],
  sumber: [
    { judul: "AutomateDV: hubs", url: "https://automate-dv.readthedocs.io/en/latest/tutorial/tut_hubs/" },
    { judul: "AutomateDV: hashing", url: "https://automate-dv.readthedocs.io/en/latest/best_practises/hashing/" },
    { judul: "AutomateDV: point-in-time", url: "https://automate-dv.readthedocs.io/en/latest/tutorial/tut_point_in_time/" },
    { judul: "AutomateDV: bridges", url: "https://automate-dv.readthedocs.io/en/latest/tutorial/tut_bridges/" },
    { judul: "Databricks: Data Vault", url: "https://www.databricks.com/glossary/data-vault" },
    { judul: "Kimball Group: differences of opinion", url: "https://www.kimballgroup.com/2004/03/differences-of-opinion/" },
    { judul: "PostgreSQL: Populating a Database", url: "https://www.postgresql.org/docs/current/populate.html" },
  ],
  drills,
};
