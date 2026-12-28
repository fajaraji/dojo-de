// Bab pipeline: mengukur kualitas data dan membuat kontrak data.
// Sumber dan klaim: docs/riset/2026-12-28-sumber-pipe-09.md.
import { drills } from "./soal/pipe-09.js";

const RENCANA = `create temp table kontrak (nama_kolom text, wajib boolean);
insert into kontrak values ('row_no', true), ('sku_text', true), ('price_text', true), ('effective_date_text', true), ('supplier', true), ('currency', true);`;

export default {
  id: "pipe-09",
  part: "pipeline",
  title: "Mengukur kualitas data dan membuat kontrak data",
  topik: "dimensi kualitas, skor dan ambang, SLI SLO SLA, data contract, Great Expectations, Soda, anomali, observability, root cause",
  lead: "Direktur bertanya apakah data pelanggan dan harga boleh dipakai untuk mengambil keputusan, dan \"kelihatannya baik\" bukan jawaban. Di bab ini kamu mengukurnya dengan angka, menyepakati batas dengan penghasil data, mengotomatiskan pemeriksaannya, dan menelusuri satu masalah sampai ke sumbernya.",
  minutes: 190,
  goals: [
    "Menghitung tujuh ukuran kualitas data dengan SQL dan tahu mana yang tidak bisa dihitung dari database saja.",
    "Menggabungkan ukuran menjadi skor, dengan ambang yang disepakati dan tanpa menutupi ukuran yang buruk.",
    "Membedakan SLI, SLO, dan SLA, serta menghitung jatah kegagalan dari sebuah SLO.",
    "Menulis kontrak data dalam YAML, memeriksanya dengan SQL, dan membedakan perubahan yang merusak.",
    "Membaca pemeriksaan Great Expectations dan Soda, serta memahami OpenLineage dan data observability.",
    "Menemukan lonjakan volume dengan rata-rata bergerak dan menelusuri akar masalah sampai ke sumbernya.",
  ],
  terms: [
    { term: "data profiling", def: "Membaca ringkasan isi setiap kolom (jumlah kosong, nilai berbeda, terkecil, terbesar) sebelum menilai atau memakainya. Disebut juga profil data." },
    { term: "completeness", def: "Kelengkapan: seberapa banyak nilai atau baris yang seharusnya ada, memang ada." },
    { term: "uniqueness", def: "Keunikan: tidak ada satu benda nyata yang tercatat lebih dari sekali." },
    { term: "validity", def: "Validitas: nilai mengikuti format dan rentang yang diharapkan." },
    { term: "consistency", def: "Konsistensi: nilai tentang hal yang sama tidak saling bertentangan." },
    { term: "timeliness", def: "Ketepatan waktu: data cukup baru dan tersedia saat dibutuhkan." },
    { term: "accuracy", def: "Akurasi: nilai cocok dengan kenyataan." },
    { term: "accessibility", def: "Kemudahan akses: orang yang berhak bisa memperoleh dan memahami datanya." },
    { term: "skor kualitas", def: "Satu angka gabungan dari beberapa ukuran, dengan bobot yang disepakati." },
    { term: "ambang", def: "Batas angka yang membedakan lulus dan gagal." },
    { term: "SLI", def: "Ukuran angka tentang satu sisi layanan, misalnya persen hari data tiba tepat waktu." },
    { term: "SLO", def: "Sasaran untuk sebuah SLI, misalnya paling sedikit 95 persen dalam 30 hari." },
    { term: "SLA", def: "Kesepakatan dengan pengguna layanan yang menyebut akibat kalau sasaran tidak tercapai." },
    { term: "data contract", def: "Kesepakatan tertulis antara penghasil dan pemakai data: kolom, tipe, aturan, dan jaminannya. Disebut juga kontrak data." },
    { term: "breaking change", def: "Perubahan yang membuat pemakai data gagal atau salah tanpa mereka mengubah apa pun." },
    { term: "Great Expectations", def: "Pustaka Python untuk menulis dan menjalankan pemeriksaan data." },
    { term: "Soda", def: "Alat pemeriksaan data yang aturannya ditulis dalam YAML." },
    { term: "anomali", def: "Nilai yang jauh dari kebiasaan dan perlu diperiksa, belum tentu salah." },
    { term: "data observability", def: "Kemampuan melihat keadaan data dan pipeline dari sinyal yang dikumpulkan terus-menerus." },
    { term: "OpenLineage", def: "Standar terbuka untuk mengirim catatan silsilah data: job apa membaca apa dan menghasilkan apa." },
    { term: "root cause", def: "Akar masalah: sebab paling awal yang kalau dibetulkan mencegah gejalanya terulang." },
    { term: "data steward", def: "Orang yang sehari-hari merawat arti dan mutu satu kelompok data." },
  ],
  introduces: [],
  sections: [
    {
      title: "Bolehkah angka ini dipakai?",
      topik: "dimensi kualitas data",
      isi: [
        `<p>Direktur akan mengirim penawaran lewat telepon ke pelanggan dan memperbarui daftar harga pemasok. Sebelum itu ia bertanya apakah datanya bisa dipercaya.</p>`,
        `<blockquote class="tiket" lang="en"><b>Director, chat</b><p>Before we call every customer and update supplier prices, can you tell me how good this data actually is? A number, please, not a feeling.</p></blockquote>`,
        `<p>Kata yang menentukan adalah <b>how good</b> (seberapa baik) dan <b>a number</b>. "Baik" selalu baik untuk sesuatu. Nomor telepon kosong 5 persen tidak masalah untuk laporan penjualan, tetapi penting untuk kampanye telepon. Kerangka kualitas data pemerintah Inggris menyebutnya <b>fitness for purpose</b>: cocok untuk tujuannya.</p>
<p>Kerangka itu memakai enam ukuran dari DAMA UK (asosiasi profesional pengelola data di Inggris):</p>
<div class="tw"><table class="t"><tr><th>Ukuran</th><th>Pertanyaannya</th><th>Contoh di TokoKita</th></tr><tr><td>accuracy, akurasi</td><td>cocok dengan kenyataan?</td><td>kota pelanggan benar</td></tr><tr><td>completeness, kelengkapan</td><td>yang harus ada, ada?</td><td>nomor telepon terisi</td></tr><tr><td>consistency, konsistensi</td><td>tidak saling bertentangan?</td><td>nama pemasok ditulis sama</td></tr><tr><td>timeliness, ketepatan waktu</td><td>cukup baru?</td><td>data kemarin sudah masuk</td></tr><tr><td>validity, validitas</td><td>bentuk dan rentang benar?</td><td>SKU berpola TK- dan lima angka</td></tr><tr><td>uniqueness, keunikan</td><td>tidak dobel?</td><td>satu email satu pelanggan</td></tr></table></div>
<p>Direktur juga minta data itu bisa dipakai timnya. Itu ukuran ketujuh, <b>accessibility</b> (kemudahan akses). Enam ukuran DAMA UK tidak memuatnya. Standar ISO/IEC 25012 memasukkannya sebagai salah satu sifat mutu data, dengan penekanan pada orang yang butuh teknologi bantu atau pengaturan khusus karena disabilitas. Kerangka itu sendiri menyebut daftarnya bukan aturan mati, jadi timmu boleh menambah yang relevan.</p>`,
      ],
      cek: {
        q: "Tim pemasaran akan mengirim promo lewat email. Ukuran mana yang paling menentukan?",
        opsi: [
          { t: "Validitas dan kelengkapan email", benar: true, kenapa: "Email yang kosong atau salah format tidak akan sampai. Ukuran dipilih menurut tujuan pemakaiannya." },
          { t: "Kelengkapan nomor telepon", kenapa: "Telepon tidak dipakai untuk mengirim email, jadi kosongnya tidak menghalangi." },
          { t: "Ketepatan waktu data gaji staf", kenapa: "Gaji staf bukan bagian dari tujuan kampanye ini." },
        ],
      },
      latihan: ["pipe-09-01"],
    },
    {
      title: "Sebelum menilai, kenali dulu isinya",
      topik: "data profiling",
      isi: [
        `<p>Kamu belum tahu kolom mana yang bermasalah. Daripada menebak, buat ringkasan tiap kolom: berapa baris, berapa yang terisi, berapa nilai berbeda. Ini <b>data profiling</b> (profil data).</p>`,
        { sql: `select 'customers.phone' as kolom, count(*) as baris, count(phone) as terisi, count(distinct phone) as berbeda,
       min(length(phone)) as panjang_min, max(length(phone)) as panjang_max
from app.customers
union all
select 'customers.email', count(*), count(email), count(distinct email), min(length(email)), max(length(email))
from app.customers
union all
select 'upload.supplier', count(*), count(supplier), count(distinct supplier), min(length(supplier)), max(length(supplier))
from raw.supplier_price_upload;`,
          note: "Dua petunjuk langsung terlihat. Telepon terisi 1.435 dari 1.500, jadi 65 kosong. Pemasok punya 5 penulisan berbeda dari 61 baris. Profil tidak memberi tahu apa yang salah, hanya ke mana harus melihat." },
        `<p>Profil yang umum memuat: jumlah dan persen kosong, jumlah nilai berbeda, nilai terkecil dan terbesar, panjang teks, dan nilai yang paling sering muncul. Kolom dengan satu nilai saja, atau nilai berbeda sebanyak barisnya, juga memberi tahu sesuatu: yang pertama mungkin tidak berguna, yang kedua mungkin kunci.</p>
<p>Lakukan profil saat menerima sumber baru dan ulangi secara berkala. Profil yang berubah tiba-tiba (misalnya kosong naik dari 4 persen ke 40) adalah tanda awal masalah, bahkan sebelum ada aturan yang dilanggar.</p>`,
      ],
      cek: {
        q: "Profil menunjukkan kolom <code>status</code> punya 9 nilai berbeda, padahal kamu kira hanya 5. Apa langkah berikutnya?",
        opsi: [
          { t: "Lihat daftar nilainya dan berapa baris masing-masing", benar: true, kenapa: "Profil menunjuk ke tempat yang harus dilihat. Daftar nilai dengan jumlahnya membedakan salah ketik dari status baru yang sah." },
          { t: "Hapus 4 nilai yang tidak kamu kenal", kenapa: "Kamu belum tahu artinya, dan bisa jadi itu status sah yang baru ditambahkan." },
          { t: "Anggap datanya rusak seluruhnya", kenapa: "Empat nilai tak terduga belum berarti semua baris salah." },
        ],
      },
      latihan: ["pipe-09-02"],
    },
    {
      title: "Berapa yang kosong?",
      topik: "completeness",
      isi: [
        `<p>Tim pemasaran ingin menelepon, jadi ukur dulu <b>completeness</b> nomor telepon: bagian yang terisi dibagi seluruhnya.</p>`,
        { sql: `select segment,
       count(*) as pelanggan,
       count(phone) as punya_telepon,
       round(100.0 * count(phone) / count(*), 1) as lengkap_persen
from app.customers
group by segment
order by segment;`,
          note: "Seluruhnya 1.435 dari 1.500 (95,7 persen). Dipecah per segmen: Gold 136 dari 144, Reguler 811 dari 841, Silver 488 dari 515. Memecah menunjukkan apakah kosongnya menumpuk di satu kelompok." },
        `<p>Kelengkapan punya dua sisi. Yang di atas adalah <b>nilai</b> yang kosong. Sisi lain adalah <b>baris</b> yang hilang: pesanan yang seharusnya ada tetapi tidak pernah masuk. Baris hilang tidak bisa dihitung dari tabel itu sendiri. Kamu butuh pembanding dari sumber, misalnya total jumlah pesanan menurut aplikasi, seperti total kontrol di <a href="#model-06">bab uji kualitas</a>.</p>
<p>Hati-hati dengan isian palsu. Kalau formulir mewajibkan telepon, orang mengetik <code>0000000000</code>. Kolomnya terisi, kelengkapan 100 persen, dan tidak ada yang bisa ditelepon. Itu sebabnya kelengkapan selalu dibaca bersama validitas.</p>`,
      ],
      cek: {
        q: "Kolom telepon terisi 100 persen, tetapi 300 di antaranya berisi 0000000000. Mana yang benar?",
        opsi: [
          { t: "Kelengkapan 100 persen, validitasnya bermasalah", benar: true, kenapa: "Kolom terisi, jadi lengkap. Nilainya tidak mungkin benar, jadi gagal pada pemeriksaan bentuk." },
          { t: "Kelengkapan 80 persen", kenapa: "Kelengkapan menghitung apakah ada isinya. Isian palsu tertangkap oleh pemeriksaan lain." },
          { t: "Datanya lengkap dan sah", kenapa: "Nomor yang semuanya nol tidak bisa dipakai menelepon." },
        ],
      },
      latihan: ["pipe-09-03"],
    },
    {
      title: "Satu orang, dua baris?",
      topik: "uniqueness",
      isi: [
        `<p>Menelepon orang yang sama dua kali membuat pelanggan kesal. <b>Uniqueness</b> (keunikan) menanyakan apakah satu benda nyata tercatat lebih dari sekali.</p>
<p>Kunci utama menjamin nomor pelanggan tidak kembar, tetapi tidak menjamin orangnya tidak kembar. Pakai penanda yang mewakili orang, misalnya email atau telepon:</p>`,
        { sql: `select count(email) as email_terisi,
       count(distinct lower(trim(email))) as email_berbeda,
       count(phone) as telepon_terisi,
       count(distinct phone) as telepon_berbeda
from app.customers;`,
          note: "1.500 email dan 1.500 berbeda. 1.435 nomor dan 1.435 berbeda. Tidak ada kembar menurut kedua penanda ini. <code>lower</code> dan <code>trim</code> perlu supaya huruf besar dan spasi tidak menyamarkan kembaran." },
        `<p>Angka 100 persen ini hanya berlaku untuk penanda yang dipakai. Orang yang mendaftar dua kali dengan email dan nomor berbeda tidak tertangkap. Mencari kembar seperti itu butuh pencocokan yang lebih longgar (nama dan kota mirip), dan hasilnya perlu diperiksa manusia.</p>
<p>Di data pemasok, ukuran yang tepat bukan per SKU saja, tetapi per SKU, tanggal berlaku, dan pemasok:</p>`,
        { sql: `select count(*) as baris,
       count(distinct (upper(replace(trim(sku_text), '-', '')), effective_date_text, upper(trim(supplier)))) as kombinasi_berbeda
from raw.supplier_price_upload;`,
          note: "61 baris, 56 kombinasi. Lima baris mengulang kombinasi yang sama. Nama pemasok ikut dirapikan karena huruf besar kecilnya tidak seragam; tanpa itu hanya dua yang ketahuan. Kalimat ukurannya harus menyebut kunci yang dipakai, sebab \"tidak dobel\" tanpa kunci tidak bisa diperiksa." },
      ],
      cek: {
        q: "Primary key tabel pelanggan unik. Apakah itu membuktikan tidak ada pelanggan kembar?",
        opsi: [
          { t: "Tidak, orang yang sama bisa punya dua nomor", benar: true, kenapa: "Nomor otomatis selalu berbeda, walau orangnya sama. Keunikan dinilai dengan penanda yang mewakili orang." },
          { t: "Ya, itu gunanya primary key", kenapa: "Primary key menjaga baris unik, bukan orang di baliknya." },
          { t: "Ya, asal tidak ada NULL", kenapa: "NULL tidak ada hubungannya dengan orang yang mendaftar dua kali." },
        ],
      },
      latihan: ["pipe-09-04"],
    },
    {
      title: "Apakah bentuknya benar?",
      topik: "validity",
      isi: [
        `<p>Daftar harga pemasok datang dari tangan manusia. <b>Validity</b> (validitas) memeriksa apakah setiap nilai mengikuti bentuk yang disepakati. Kesepakatannya di sini: SKU berbentuk <code>TK-</code> diikuti lima angka, harga hanya angka.</p>`,
        { sql: `select count(*) as baris,
       count(*) filter (where sku_text ~ '^TK-[0-9]{5}$') as sku_sah,
       count(*) filter (where price_text ~ '^[0-9]+$') as harga_sah
from raw.supplier_price_upload;`,
          note: "Hanya 16 dari 61 SKU mengikuti bentuk itu (26,2 persen) dan 10 harga berupa angka murni. Data itu bisa dibersihkan, tetapi sebagaimana diterima, tidak sah." },
        `<p>Valid bukan berarti benar. SKU <code>TK-99999</code> berpola sah, tetapi tidak ada produknya. Aturan validitas biasanya berupa pola (regex), daftar nilai yang diizinkan, rentang (harga lebih dari nol), dan tipe (tanggal yang bisa dibaca sebagai tanggal).</p>
<p>Kalau kolom bisa dibetulkan otomatis dengan aman (spasi, huruf besar, tanda hubung), bersihkan di lapisan berikutnya dan simpan yang asli. Kalau ambigu (<code>34,900</code> bisa berarti 34.900 atau 34,9), jangan menebak. Tahan dan tanyakan.</p>`,
      ],
      cek: {
        q: "Nilai <code>effective_date</code> berisi 2031-05-05, formatnya sah. Ukuran mana yang gagal kalau tanggalnya mustahil?",
        opsi: [
          { t: "Validitas, karena di luar rentang yang wajar", benar: true, kenapa: "Validitas mencakup format dan rentang. Format benar saja belum cukup." },
          { t: "Tidak ada, karena formatnya sah", kenapa: "Rentang juga bagian validitas, sehingga aturan tanggal wajar harus ditulis." },
          { t: "Keunikan, karena tanggalnya beda", kenapa: "Keunikan berkaitan dengan baris kembar, bukan nilai yang mustahil." },
        ],
      },
      latihan: ["pipe-09-05"],
    },
    {
      title: "Satu pemasok, lima nama",
      topik: "consistency",
      isi: [
        `<p>Laporan harga per pemasok menampilkan lima pemasok, padahal pembelian hanya kenal tiga. <b>Consistency</b> (konsistensi) berarti hal yang sama ditulis dan dinilai sama.</p>`,
        { sql: `select '[' || supplier || ']' as tertulis, count(*) as baris
from raw.supplier_price_upload
group by supplier
order by 1;`,
          note: "Kurung siku dipakai supaya spasi di awal dan akhir terlihat. <code>CV MEKAR ABADI</code> dan <code>CV Mekar Abadi</code> sama, begitu pula dua penulisan PT Sumber Elektronik." },
        `<p>Kalau daftar induk tiga nama resmi disepakati, ukurannya adalah bagian baris yang ejaannya persis sama dengan daftar itu:</p>`,
        { sql: `select count(*) as baris,
       count(*) filter (where supplier in ('CV Mekar Abadi', 'PT Rumah Sejahtera', 'PT Sumber Elektronik')) as sesuai_daftar,
       round(100.0 * count(*) filter (where supplier in ('CV Mekar Abadi', 'PT Rumah Sejahtera', 'PT Sumber Elektronik')) / count(*), 1) as persen
from raw.supplier_price_upload;`,
          note: "32 dari 61 (52,5 persen). Daftar resmi itu keputusan bisnis, bukan sesuatu yang bisa ditebak dari data." },
        `<p>Konsistensi juga berlaku antar sumber: status pesanan di sistem toko melawan salinan lain, atau total pembayaran melawan total pesanan. Sebelum menyebut salah satunya keliru, tanyakan sumber mana yang menjadi acuan dan kapan masing-masing diperbarui. Salinan yang lebih tua berbeda belum tentu salah.</p>`,
      ],
      cek: {
        q: "Gudang mencatat status 'shipped', sedangkan sistem toko mencatat 'completed'. Apa yang harus kamu tanyakan pertama?",
        opsi: [
          { t: "Sumber acuan dan waktu pembaruan masing-masing", benar: true, kenapa: "Perbedaan sering hanya karena salinan yang satu lebih tua. Tanpa acuan, tidak ada yang bisa disebut salah." },
          { t: "Mana yang lebih sering muncul di tabel", kenapa: "Jumlah kemunculan tidak membuktikan mana yang benar." },
          { t: "Ganti keduanya dengan status terbaru menurut abjad", kenapa: "Urutan abjad tidak ada hubungannya dengan kebenaran." },
        ],
      },
      latihan: ["pipe-09-06"],
    },
    {
      title: "Data hari ini datang kapan?",
      topik: "timeliness",
      isi: [
        `<p>Laporan pagi memakai data sampai kemarin. <b>Timeliness</b> (ketepatan waktu) mengukur apakah data cukup baru saat dibutuhkan. "Hari ini" di cerita ini 31 Oktober 2025.</p>`,
        { sql: `select 'orders' as tabel, max(order_ts) as data_terakhir, date '2025-10-31' - max(order_ts)::date as umur_hari
from app.orders
union all
select 'web_events', max(event_ts), date '2025-10-31' - max(event_ts)::date
from raw.web_events;`,
          note: "Pesanan sampai 31 Oktober (umur 0 hari), kejadian web sampai 30 Oktober (umur 1 hari). Apakah 1 hari itu gagal tergantung kesepakatan: untuk laporan harian yang memakai data sampai kemarin, masih lulus." },
        `<p>Ukuran ini sering disebut <b>freshness</b> (kesegaran) dan sudah kamu uji di <a href="#model-06">bab uji kualitas</a>. Yang baru di sini: batasnya ditulis sebagai kesepakatan, misalnya "data kemarin sudah lengkap paling lambat pukul 07.00".</p>
<p>Bedakan waktu kejadian, waktu data masuk, dan waktu diperbarui. Kolom <code>order_ts</code> adalah kejadiannya. Data yang baru masuk hari ini bisa berisi kejadian minggu lalu. Untuk mengukur keterlambatan pipeline, catat waktu muat di setiap baris.</p>`,
      ],
      cek: {
        q: "Tabel pesanan tidak bertambah selama dua hari, padahal toko buka. Ukuran mana yang menangkapnya paling cepat?",
        opsi: [
          { t: "Ketepatan waktu, dari umur data terbaru", benar: true, kenapa: "Umur data terbaru melewati batas walau baris lama tetap rapi dan sah." },
          { t: "Validitas, dari pola nomor pesanan", kenapa: "Baris lama tetap berpola sah. Yang hilang adalah baris baru." },
          { t: "Keunikan, dari nomor pesanan", kenapa: "Tidak adanya baris baru tidak membuat kembar." },
        ],
      },
      latihan: ["pipe-09-07"],
    },
    {
      title: "Benar menurut siapa, dan bisa dipakai siapa?",
      topik: "accuracy, accessibility",
      isi: [
        `<p>Semua aturan tadi bisa lulus sementara datanya tetap salah. Kota pelanggan yang tertulis Medan padahal ia tinggal di Depok: terisi, sah, unik, dan salah. <b>Accuracy</b> (akurasi) berarti cocok dengan kenyataan, dan kenyataan tidak ada di dalam database.</p>
<p>Caranya dengan sumber kebenaran dari luar: menelepon sampel pelanggan, mencocokkan dengan dokumen resmi, atau cek fisik gudang. Misalkan layanan pelanggan memeriksa 40 alamat dan menemukan 3 yang keliru (angka contoh, bukan dari database):</p>`,
        { sql: `select 40 as diperiksa, 3 as salah,
       round(100.0 * (40 - 3) / 40, 1) as akurasi_persen;`,
          note: "92,5 persen di sampel. Sebutkan bahwa itu dari 40 sampel, bukan dari seluruh pelanggan, dan cara memilihnya. Sampel yang hanya pelanggan aktif tidak mewakili yang lama." },
        `<p>Membandingkan dua sistem bisa memberi petunjuk, tetapi kalau keduanya disalin dari sumber yang sama, keduanya bisa salah bersamaan.</p>
<h3>Kemudahan akses</h3>
<p>Data yang benar tetapi tidak bisa ditemukan atau dipahami tidak berguna. Ukuran <b>accessibility</b> yang bisa dihitung: apakah orang berhak sudah diberi akses, berapa lama permintaan akses dipenuhi, dan berapa banyak kolom yang punya penjelasan. Yang terakhir bisa diperiksa dari katalog database:</p>`,
        { sql: `select n.nspname as skema, count(*) as kolom, count(col_description(c.oid, a.attnum)) as berpenjelasan
from pg_attribute a
join pg_class c on c.oid = a.attrelid
join pg_namespace n on n.oid = c.relnamespace
where n.nspname in ('app', 'raw') and c.relkind = 'r' and a.attnum > 0 and not a.attisdropped
group by n.nspname
order by n.nspname;`,
          note: "Nol dari 86 kolom punya penjelasan (26 di raw, 60 di app). Tidak ada yang bisa mengetahui arti <code>handled_by</code> tanpa bertanya." },
        `<p>Perbaikannya murah: <code>comment on column</code> yang kamu pakai saat mengerjakan proyek capstone, lalu jadikan kolom berpenjelasan bagian dari syarat rilis. Akses juga berarti keterbacaan: sediakan data dalam format yang bisa dibaca alat bantu seperti pembaca layar, bukan hanya gambar tabel.</p>`,
      ],
      cek: {
        q: "Semua pemeriksaan otomatis lulus. Bolehkah kamu menyatakan alamat pelanggan akurat?",
        opsi: [
          { t: "Belum, perlu pembanding dari kenyataan", benar: true, kenapa: "Pemeriksaan database menilai bentuk dan keterkaitan, bukan kesesuaian dengan dunia nyata." },
          { t: "Ya, karena semua aturan lulus", kenapa: "Alamat bisa lengkap, sah, dan unik sekaligus salah." },
          { t: "Ya, kalau jumlah barisnya besar", kenapa: "Banyak baris tidak membuat isinya lebih benar." },
        ],
      },
      latihan: ["pipe-09-08"],
    },
    {
      title: "Satu angka untuk direktur",
      topik: "skor kualitas, ambang",
      isi: [
        `<p>Direktur minta satu angka. Gabungkan beberapa ukuran dengan bobot yang disepakati menjadi <b>skor kualitas</b>, dan tetapkan <b>ambang</b>: batas lulus. Di bawah ini empat ukuran untuk daftar harga pemasok:</p>`,
        { sql: `with ukur(ukuran, nilai, bobot, ambang) as (values
  ('kelengkapan harga', 100.0 * 60 / 61, 3, 100.0),
  ('keunikan kombinasi', 100.0 * 56 / 61, 2, 100.0),
  ('validitas SKU', 100.0 * 16 / 61, 3, 95.0),
  ('konsistensi nama pemasok', 100.0 * 32 / 61, 2, 95.0)
)
select ukuran, round(nilai, 1) as nilai, ambang, case when nilai >= ambang then 'lulus' else 'gagal' end as status
from ukur
union all
select 'SKOR (rata-rata berbobot)', round(sum(nilai * bobot) / sum(bobot), 1), 95.0,
       case when sum(nilai * bobot) / sum(bobot) >= 95 then 'lulus' else 'gagal' end
from ukur;`,
          note: "Angka hasil pemeriksaan sebelumnya dimasukkan sebagai nilai. Skornya 66,2 sehingga gagal. Perhatikan kelengkapan 98,4 dan keunikan 91,8 pun gagal karena ambangnya 100." },
        `<p>Skor kualitas berguna untuk melihat arah dari bulan ke bulan, bukan sebagai vonis. Rata-rata bisa menutupi. Kalau tiga ukuran 100 dan satu ukuran 0 dengan bobot kecil, skornya bisa tetap terlihat baik padahal satu hal rusak total. Karena itu:</p>
<ul><li>tampilkan setiap ukuran, bukan hanya skor;</li><li>beri ambang per ukuran untuk hal yang tidak boleh ditawar;</li><li>sebutkan bobot dan siapa yang menyepakatinya.</li></ul>
<p>Ambang disepakati dengan pemakai data, bukan dikarang sendiri. Tanyakan: kalau 2 persen harga salah, apa akibatnya? Jawaban itu menentukan apakah batasnya 95 atau 100.</p>`,
      ],
      cek: {
        q: "Skor 96 persen, ambang skor 95, tetapi kelengkapan kunci produk 70 persen. Laporan sebaiknya berbunyi apa?",
        opsi: [
          { t: "Gagal pada kelengkapan kunci produk", benar: true, kenapa: "Ukuran penting punya ambang sendiri. Skor gabungan tidak boleh menutupinya." },
          { t: "Lulus, karena skor di atas ambang", kenapa: "Skor tinggi menyembunyikan satu ukuran yang rusak." },
          { t: "Ambang diturunkan supaya seragam", kenapa: "Menurunkan batas setelah melihat hasil membuat batas itu tidak berarti." },
        ],
      },
      latihan: ["pipe-09-09"],
    },
    {
      title: "Berapa kali boleh terlambat?",
      topik: "SLI, SLO, SLA",
      isi: [
        `<p>Tim keuangan minta laporan pagi "selalu tepat waktu". Selalu tidak bisa dijanjikan. Sepakati angka. Tiga istilah dari praktik SRE (site reliability engineering, cara Google mengelola keandalan layanan) membantu:</p>
<div class="tw"><table class="t"><tr><th>Istilah</th><th>Artinya</th><th>Contoh</th></tr><tr><td><b>SLI</b> (indikator)</td><td>angka yang diukur</td><td>persen hari data siap pukul 07.00</td></tr><tr><td><b>SLO</b> (sasaran)</td><td>target untuk SLI</td><td>paling sedikit 95 persen dalam 30 hari</td></tr><tr><td><b>SLA</b> (kesepakatan)</td><td>SLO plus akibat kalau meleset</td><td>di bawah 90 persen, tim data wajib membuat laporan tertulis</td></tr></table></div>
<p>Cara membedakan SLO dan SLA: tanyakan apa yang terjadi kalau tidak tercapai. Kalau tidak ada akibat yang tertulis, itu SLO. SLO dibuat lebih ketat daripada SLA supaya ada ruang bereaksi sebelum janji ke luar dilanggar.</p>
<p>Contoh angka. Selama 30 hari ada 2 hari data terlambat (data contoh):</p>`,
        { sql: `with hari(d, tepat) as (
  select g::date, g::date not in (date '2025-10-09', date '2025-10-20')
  from generate_series(date '2025-10-02', date '2025-10-31', interval '1 day') g
)
select count(*) as hari,
       count(*) filter (where tepat) as tepat_waktu,
       round(100.0 * count(*) filter (where tepat) / count(*), 1) as sli_persen,
       round(count(*) * 0.05, 1) as jatah_gagal_hari,
       count(*) filter (where not tepat) as gagal_hari
from hari;`,
          note: "SLI 93,3 persen, di bawah SLO 95. Selisih 100 persen dengan SLO disebut error budget (jatah gagal): 5 persen dari 30 hari = 1,5 hari. Sudah terpakai 2 hari, jadi jatahnya habis. Masih di atas SLA 90, sehingga belum ada akibat tertulis." },
        `<p>Jatah gagal berguna untuk keputusan: kalau habis, tunda perubahan berisiko dan perbaiki keandalan dulu. Kalau masih banyak, ada ruang mencoba perbaikan.</p>
<p>Pilih SLI yang dirasakan pemakai. "Server menyala 99,9 persen" tidak berarti apa-apa bagi tim keuangan kalau datanya kemarin.</p>`,
      ],
      cek: {
        q: "SLO 99 persen untuk 100 pengiriman data sebulan. Berapa kali boleh gagal sebelum jatahnya habis?",
        opsi: [
          { t: "1 kali", benar: true, kenapa: "Jatah gagal = 100 persen dikurangi 99 = 1 persen dari 100 = 1 kali." },
          { t: "99 kali", kenapa: "99 adalah yang harus berhasil, bukan yang boleh gagal." },
          { t: "0 kali, karena target tinggi", kenapa: "99 persen masih menyisakan 1 persen ruang gagal." },
        ],
      },
      latihan: ["pipe-09-10", "pipe-09-11"],
    },
    {
      title: "Menulis janji itu di berkas",
      topik: "data contract, YAML",
      isi: [
        `<p>Pemasok mengubah nama kolom tanpa memberi tahu, dan baru ketahuan di laporan. Supaya tidak terulang, tulis kesepakatan antara penghasil dan pemakai data: <b>data contract</b> (kontrak data). Isinya kolom, tipe, aturan mutu, jaminan waktu, dan siapa pemiliknya.</p>
<p>Salah satu bentuk terbuka yang umum adalah Open Data Contract Standard (ODCS), ditulis dalam YAML: berkas teks berpasangan <code>kunci: nilai</code> dengan indentasi (menjorok) sebagai tingkatan. Contoh lengkap untuk daftar harga (dibaca, bukan dijalankan):</p>`,
        { lang: "file", filename: "harga-pemasok.odcs.yaml", code: `apiVersion: v3.2.0
kind: DataContract
id: 8f1c2d40-harga-pemasok
name: supplier_price_upload
version: 1.0.0
status: active
domain: purchasing
description:
  purpose: Daftar harga mingguan dari pemasok untuk pembaruan harga.
schema:
  - name: supplier_price_upload
    properties:
      - name: sku_text
        logicalType: string
        required: true
        quality:
          - metric: nullValues
            mustBe: 0
      - name: price_text
        logicalType: string
        required: true
        quality:
          - metric: nullValues
            mustBeLessThan: 1
            unit: percent
      - name: effective_date_text
        logicalType: string
        required: true
      - name: supplier
        logicalType: string
        required: true
slaProperties:
  - property: latency
    value: 1
    unit: d
    element: supplier_price_upload.effective_date_text
team:
  name: purchasing-data
  members:
    - username: dewi
      role: Owner`,
          note: "<code>schema</code> menyebut kolom dan tipenya. <code>quality</code> berisi aturan mutu: <code>mustBe: 0</code> pada <code>nullValues</code> berarti tidak boleh ada yang kosong. <code>slaProperties</code> berisi jaminan waktu: <code>latency</code> (lama keterlambatan) paling banyak 1 hari. <code>team</code> menyebut siapa yang dihubungi, dan <code>role</code> perannya. Nama dan nilai contohnya karangan, bentuk kuncinya mengikuti dokumentasi ODCS." },
        `<p>Yang membuat kontrak berguna bukan berkasnya, melainkan tiga hal: disimpan di Git sehingga perubahannya terlihat dan disetujui, diperiksa otomatis di pipeline, dan ada orang yang dihubungi saat dilanggar.</p>`,
      ],
      cek: {
        q: "Kontrak ditulis rapi tetapi tidak pernah diperiksa otomatis. Apa akibat paling mungkin?",
        opsi: [
          { t: "Data melenceng dari kontrak tanpa diketahui", benar: true, kenapa: "Dokumen yang tidak diperiksa tidak mencegah apa pun. Penyimpangan tetap masuk." },
          { t: "Penghasil data otomatis mematuhinya", kenapa: "Kontrak tidak memaksa apa pun dengan sendirinya." },
          { t: "Database menolak baris yang melanggar", kenapa: "Database hanya menegakkan constraint yang benar-benar dibuat." },
        ],
      },
      latihan: ["pipe-09-12"],
    },
    {
      title: "Memeriksa kontrak dengan SQL",
      topik: "pemeriksa kontrak",
      isi: [
        `<p>Misalkan versi berikutnya dari kontrak itu juga mewajibkan <code>row_no</code> dan <code>currency</code>. Berkas pemasok belum punya <code>currency</code>. Kalau tabel dan kontrak dibandingkan secara otomatis, ini ketahuan sebelum dimuat. Daftar kolom kontrak disalin ke tabel sementara <code>kontrak</code>, lalu dibandingkan dengan <code>information_schema</code>:</p>`,
        { sql: `select k.nama_kolom, case when c.column_name is null then 'HILANG' else 'ada' end as keadaan
from kontrak k
left join information_schema.columns c
  on c.table_schema = 'raw' and c.table_name = 'supplier_price_upload' and c.column_name = k.nama_kolom
order by keadaan, k.nama_kolom;`, setup: RENCANA, siap: "tabel sementara <code>kontrak</code> berisi 6 nama kolom dari kontrak baru",
          note: "<code>currency</code> hilang, lima yang lain ada. Arah sebaliknya juga perlu: kolom di tabel yang tidak ada di kontrak." },
        `<p>Setelah kolom, periksa isi. Satu query yang mengembalikan satu baris per aturan membuat hasilnya mudah dibaca mesin dan orang:</p>`,
        { sql: `select 'sku_text kosong' as aturan, count(*) as pelanggar from raw.supplier_price_upload where sku_text is null or trim(sku_text) = ''
union all
select 'price_text kosong', count(*) from raw.supplier_price_upload where price_text is null or trim(price_text) = ''
union all
select 'supplier tidak di daftar resmi', count(*) from raw.supplier_price_upload
where supplier not in ('CV Mekar Abadi', 'PT Rumah Sejahtera', 'PT Sumber Elektronik')
order by aturan;`,
          note: "Harga kosong 1 baris, pemasok tidak sesuai daftar 29 baris, SKU tidak ada yang kosong. Pipeline berhenti kalau ada aturan berat yang pelanggarnya lebih dari 0." },
        `<p>Simpan hasil setiap jalannya dengan tanggal. Riwayat itu menunjukkan apakah mutu membaik atau memburuk, dan menjadi bahan percakapan dengan pemasok.</p>`,
      ],
      cek: {
        q: "Pemeriksa kontrak menemukan 1 baris harga kosong dari 61. Kontraknya meminta kurang dari 1 persen. Apa hasilnya?",
        opsi: [
          { t: "Gagal, karena 1 dari 61 sekitar 1,6 persen", benar: true, kenapa: "1 / 61 = 1,64 persen, lebih besar dari batas 1 persen." },
          { t: "Lulus, karena hanya satu baris", kenapa: "Batasnya persen, dan satu baris di tabel kecil sudah melewatinya." },
          { t: "Tidak bisa dihitung tanpa data bulan lalu", kenapa: "Persen dihitung dari data yang sedang diperiksa." },
        ],
      },
      latihan: ["pipe-09-13"],
    },
    {
      title: "Perubahan ini merusak atau tidak?",
      topik: "breaking change",
      isi: [
        `<p>Tim aplikasi ingin mengubah tabel pesanan. Sebelum disetujui, nilai apakah perubahannya <b>breaking change</b> (perubahan yang merusak): pemakai gagal atau salah tanpa mereka mengubah apa pun.</p>
<div class="tw"><table class="t"><tr><th>Perubahan</th><th>Biasanya</th><th>Alasan</th></tr><tr><td>Menambah kolom opsional</td><td>aman</td><td>query yang menyebut kolom tidak terpengaruh, tetapi <code>select *</code> bisa</td></tr><tr><td>Menghapus atau mengganti nama kolom</td><td>merusak</td><td>query gagal</td></tr><tr><td>Mengubah tipe (angka jadi teks)</td><td>merusak</td><td>hitungan gagal atau salah urut</td></tr><tr><td>Menambah nilai status baru</td><td>bisa merusak</td><td>laporan yang hanya mengenal nilai lama kehilangan baris</td></tr><tr><td>Kolom wajib jadi boleh kosong</td><td>merusak untuk pembaca</td><td>pemakai tidak siap menerima kosong</td></tr><tr><td>Mengubah arti tanpa mengubah nama</td><td>paling berbahaya</td><td>tidak ada error</td></tr></table></div>
<p>Uji nilai status baru dengan cepat:</p>`,
        { sql: `with status_baru(status) as (values ('completed'), ('returned'), ('cancelled'), ('partially_returned'))
select status as nilai_tak_dikenal
from status_baru
where status not in ('completed', 'returned', 'cancelled', 'shipped', 'processing');`,
          note: "<code>partially_returned</code> belum ada di daftar yang dikenal pemakai. Baris berstatus itu akan hilang dari laporan yang menyaring status lama." },
        `<p>Cara melakukan perubahan yang merusak dengan aman: tambah dulu yang baru, jalankan keduanya selama masa peralihan, beri tahu pemakai, baru hapus yang lama. Kontrak diberi nomor versi: perubahan merusak menaikkan angka besar (1.0.0 menjadi 2.0.0), yang menambah saja menaikkan angka tengah, seperti semantic versioning.</p>`,
      ],
      cek: {
        q: "Kolom <code>amount</code> tetap bernama sama, tetapi mulai diisi dalam ribuan rupiah. Bagaimana menilainya?",
        opsi: [
          { t: "Merusak, walau tidak ada error", benar: true, kenapa: "Semua angka menjadi seribu kali lebih kecil tanpa satu pun query gagal." },
          { t: "Aman, karena nama dan tipe sama", kenapa: "Skema yang sama tidak menjamin arti yang sama." },
          { t: "Aman kalau tim data diberi tahu kelak", kenapa: "Sebelum diberi tahu, angka sudah salah di laporan." },
        ],
      },
      latihan: ["pipe-09-14"],
    },
    {
      title: "Alat yang menjalankan pemeriksaan",
      topik: "Great Expectations, Soda",
      isi: [
        `<p>Menulis query per aturan baik untuk lima tabel. Untuk lima puluh, tim memakai alat. Dua yang sering disebut: <b>Great Expectations</b> dan <b>Soda</b>. Keduanya dibaca di sini dan dijalankan di laptop atau server.</p>
<h3>Great Expectations (GX Core 1.x)</h3>
<p>Kamu menulis "expectation" (harapan) dalam Python. Setiap expectation adalah satu aturan. Alurnya: <b>context</b> (pintu masuk), sumber data dan batch (potongan data yang diperiksa), suite (kumpulan harapan), validation (menjalankan suite pada batch), dan checkpoint (di GX: menjalankan beberapa validasi sekaligus dan melaporkan).</p>`,
        { lang: "file", filename: "periksa_gx.py", code: `import great_expectations as gx
from great_expectations import expectations as gxe
import pandas as pd

df = pd.read_csv("harga.csv")
context = gx.get_context()
source = context.data_sources.add_pandas("pandas")
asset = source.add_dataframe_asset(name="harga")
batch_def = asset.add_batch_definition_whole_dataframe("seluruh")

suite = context.suites.add(gx.core.expectation_suite.ExpectationSuite(name="harga"))
suite.add_expectation(gxe.ExpectColumnValuesToNotBeNull(column="price_text", mostly=0.99))

validasi = context.validation_definitions.add(
    gx.core.validation_definition.ValidationDefinition(name="harga", data=batch_def, suite=suite))
hasil = validasi.run(batch_parameters={"dataframe": df})
print(hasil.success)`,
          note: "<code>mostly=0.99</code> berarti lulus kalau sedikitnya 99 persen baris memenuhi aturan. Hasil validasi punya kunci <code>success</code> dan rincian seperti jumlah nilai tak terduga. Nama method bisa berubah antar versi, jadi cocokkan dengan dokumentasi versi yang dipasang." },
        `<h3>Soda: aturan dalam YAML</h3>
<p>Soda menulis aturan sebagai kontrak data YAML, lalu menjalankannya dari terminal:</p>`,
        { lang: "file", filename: "harga-kontrak.yml", code: `dataset: gudang/kita/raw/supplier_price_upload
columns:
  - name: price_text
    checks:
      - missing:
  - name: sku_text
    checks:
      - duplicate:
checks:
  - row_count:
      threshold:
        must_be_greater_than: 0`,
          note: "Jalankan dengan <code>soda contract verify -ds ds_config.yml -c harga-kontrak.yml</code>, dengan <code>ds_config.yml</code> berisi sambungan database. Kode keluarnya 0 kalau lulus, 1 kalau ada yang gagal, 2 kalau hanya peringatan, 3 kalau tidak bisa dijalankan, dan 4 kalau hasilnya gagal dikirim ke layanan Soda Cloud. Pipeline membaca kode itu." },
        `<div class="tw"><table class="t"><tr><th></th><th>Great Expectations</th><th>Soda</th><th>SQL buatan sendiri</th></tr><tr><td>Aturan ditulis</td><td>Python</td><td>YAML</td><td>SQL</td></tr><tr><td>Cocok kalau</td><td>tim Python, aturan rumit</td><td>aturan dibaca orang bisnis juga</td><td>sedikit aturan, sudah ada dbt</td></tr></table></div>
<p>Kalau sudah memakai dbt, uji bawaannya (lihat <a href="#pipe-04">bab dbt</a>) sering cukup. Jangan memasang tiga alat untuk aturan yang sama.</p>`,
      ],
      cek: {
        q: "Aturan ditulis dengan <code>mostly=0.95</code>. 97 persen baris memenuhi. Apa hasilnya?",
        opsi: [
          { t: "Lulus", benar: true, kenapa: "97 persen paling sedikit 95 persen, jadi expectation berhasil walau 3 persen baris melanggar." },
          { t: "Gagal, karena ada baris yang melanggar", kenapa: "mostly memperbolehkan sebagian baris melanggar." },
          { t: "Tidak dijalankan", kenapa: "Parameter itu memengaruhi penilaian, bukan menghentikan pemeriksaan." },
        ],
      },
      latihan: ["pipe-09-15"],
    },
    {
      title: "Sepuluh Oktober: lonjakan atau kesalahan?",
      topik: "anomali, rata-rata bergerak",
      isi: [
        `<p>Pada 10 Oktober 2025 ada 39 pesanan, sekitar dua kali biasanya. Aturan tipe dan kunci tidak menangkapnya, karena setiap baris sah. Yang aneh adalah jumlahnya. Nilai yang jauh dari kebiasaan disebut <b>anomali</b>.</p>
<p>Kebiasaan diperkirakan dari rata-rata bergerak: rata-rata tujuh hari sebelumnya. Hari yang dinilai tidak ikut dirata, supaya tidak menyeret pembandingnya.</p>`,
        { sql: `with harian as (select order_ts::date as hari, count(*) as pesanan from app.orders group by 1),
banding as (
  select hari, pesanan, round(avg(pesanan) over (order by hari rows between 7 preceding and 1 preceding), 1) as rata_7
  from harian
)
select hari, pesanan, rata_7, round(pesanan / rata_7, 2) as kali
from banding
where hari between date '2025-10-07' and date '2025-10-13'
order by hari;`,
          note: "10 Oktober 2,17 kali rata-rata tujuh hari sebelumnya. Sesudahnya rata-rata ikut naik, sehingga hari biasa terlihat sedikit di bawahnya." },
        `<p>Buat aturan, misalnya "tandai kalau lebih dari 1,5 kali atau kurang dari separuh rata-rata". Terapkan ke semua hari:</p>`,
        { sql: `with harian as (select order_ts::date as hari, count(*) as pesanan from app.orders group by 1),
banding as (
  select hari, pesanan, avg(pesanan) over (order by hari rows between 7 preceding and 1 preceding) as rata_7
  from harian
)
select hari, pesanan, round(pesanan / rata_7, 2) as kali
from banding
where hari >= date '2024-01-08' and (pesanan > 1.5 * rata_7 or pesanan < 0.5 * rata_7)
order by hari;`,
          note: "8 hari dari 663 yang dinilai. 6 di antaranya berangka kembar (9/9, 10/10, 11/11, 12/12 di 2024, dan 9/9 dan 10/10 di 2025), 2 sisanya awal Maret 2025." },
        `<p>Satu hal yang tidak ditangkap query ini: hari tanpa pesanan sama sekali. Hari seperti itu tidak punya baris, jadi tidak ada yang ditandai, padahal itulah tanda muatan mati. Untuk peringatan sungguhan, buat dulu daftar semua tanggal dengan <code>generate_series</code>, sambungkan dengan <code>LEFT JOIN</code>, dan isi yang kosong dengan 0. Data latihan ini kebetulan lengkap, 670 hari tanpa bolong.</p>
<p>Data tidak menyebut kenapa pesanannya melonjak. Penjelasan bahwa itu promo tanggal kembar adalah dugaan yang harus dikonfirmasi ke tim pemasaran. Anomali menandai, bukan memvonis. Kalau sudah dikonfirmasi sebagai promo, catat di kalender promo supaya peringatan tidak berbunyi sia-sia tahun depan.</p>
<p>Rata-rata bergerak kurang pas untuk pola mingguan yang kuat. Bandingkan dengan hari yang sama di minggu-minggu sebelumnya.</p>`,
      ],
      cek: {
        q: "Volume hari ini 0, rata-rata tujuh hari 18. Peringatan yang paling masuk akal?",
        opsi: [
          { t: "Kirim peringatan, kemungkinan pipeline gagal", benar: true, kenapa: "Nol jauh di bawah separuh rata-rata, dan biasanya berarti muatan tidak berjalan." },
          { t: "Abaikan, karena tidak ada baris rusak", kenapa: "Tidak ada baris bukan berarti sehat. Ketiadaan itulah masalahnya." },
          { t: "Ganti nol dengan rata-rata supaya rapi", kenapa: "Mengarang angka menyembunyikan kegagalan dari semua pemakai." },
        ],
      },
      latihan: ["pipe-09-16"],
    },
    {
      title: "Melihat pipeline dari luar",
      topik: "data observability, OpenLineage",
      isi: [
        `<p>Pemeriksaan menjawab "apakah tabel ini sah". Saat angka aneh, pertanyaannya lain: dari mana tabel ini dibuat, kapan terakhir, dan apa lagi yang ikut kena? Kemampuan menjawabnya dari catatan yang dikumpulkan terus disebut <b>data observability</b>.</p>
<p>Data observability berbeda dari pemeriksaan sekali jalan karena memantau terus dan menyimpan riwayat. Sinyal yang sering dipantau: kesegaran, volume (jumlah baris), bentuk kolom, sebaran nilai, dan silsilah. Kelompok sinyal ini kebiasaan di industri, bukan standar resmi. Alat komersial menyediakannya, tetapi versi dasarnya bisa kamu buat dari tabel riwayat hasil pemeriksaan.</p>
<p>Silsilah (lineage) sudah kamu kenal di dbt. <b>OpenLineage</b> adalah standar terbuka supaya alat berbeda (penjadwal, mesin pengolah data besar seperti Spark, dbt) mengirim catatan silsilah dengan bentuk sama. Inti modelnya:</p>
<div class="tw"><table class="t"><tr><th>Nama</th><th>Artinya</th></tr><tr><td>job</td><td>proses yang membaca atau menghasilkan data</td></tr><tr><td>run</td><td>satu kali jalannya job, dengan nomor unik</td></tr><tr><td>dataset</td><td>data yang dibaca atau dihasilkan, misalnya tabel</td></tr><tr><td>facet</td><td>keterangan tambahan yang ditempel, misalnya skema atau pesan error</td></tr></table></div>
<p>Setiap run mengirim kejadian. Keadaan yang ada: <code>START</code>, <code>RUNNING</code>, <code>COMPLETE</code>, <code>ABORT</code>, <code>FAIL</code>, dan <code>OTHER</code>. Bentuk ringkasnya (dibaca, nilai contoh):</p>`,
        { lang: "file", filename: "kejadian.json", code: `{
  "eventType": "COMPLETE",
  "eventTime": "2025-10-31T02:00:00Z",
  "run": {"runId": "0199c0de-0000-7000-8000-000000000001"},
  "job": {"namespace": "tokokita", "name": "muat_harga"},
  "inputs": [{"namespace": "tokokita", "name": "raw.supplier_price_upload"}],
  "outputs": [{"namespace": "tokokita", "name": "app.product_price_history"}]
}`,
          note: "Dari ribuan kejadian seperti ini, alat lineage menyusun peta: tabel harga berasal dari unggahan pemasok. Saat unggahan rusak, peta itu langsung menunjukkan tabel mana yang terdampak." },
        `<p>Silsilah tidak menilai mutu data. Ia menjawab "ke mana harus melihat", sedangkan pemeriksaan menjawab "apa yang salah".</p>`,
      ],
      cek: {
        q: "Laporan harga salah. Informasi mana yang paling cepat menunjukkan tabel lain yang ikut terdampak?",
        opsi: [
          { t: "Silsilah antara job dan tabelnya", benar: true, kenapa: "Silsilah menghubungkan sumber dengan semua yang dibuat darinya." },
          { t: "Jumlah baris laporan hari ini", kenapa: "Jumlah baris tidak menunjukkan hubungan antar tabel." },
          { t: "Daftar pengguna yang punya akses", kenapa: "Akses memberi tahu siapa bisa membaca, bukan apa berasal dari apa." },
        ],
      },
      latihan: ["pipe-09-17"],
    },
    {
      title: "Kenapa ada lima pemasok?",
      topik: "root cause analysis",
      isi: [
        `<p>Kembali ke lima nama pemasok. Membetulkan di laporan (menggabungkan dengan <code>CASE</code>) menghilangkan gejalanya hari ini. Minggu depan muncul ejaan keenam. Cari <b>root cause</b> (akar masalah): telusuri mundur dari gejala, lapisan demi lapisan.</p>`,
        { judul: "Menelusuri satu gejala", langkah: [
          { t: "<p><b>Gejala.</b> Laporan menampilkan lima pemasok.</p>" },
          { t: "<p><b>Di mana ejaan berbeda itu lahir?</b> Di tabel mentah <code>raw.supplier_price_upload</code> sudah ada lima, jadi bukan pengolahanmu yang membuatnya. Lapisan mentah disimpan apa adanya supaya pertanyaan ini bisa dijawab.</p>",
            sql: "select count(distinct supplier) as tertulis, count(distinct upper(trim(supplier))) as sesudah_dirapikan\nfrom raw.supplier_price_upload;" },
          { t: "<p><b>Seperti apa bedanya?</b> Setelah huruf besar dan spasi dirapikan tinggal 3. Perbedaannya hanya cara mengetik.</p>" },
          { t: "<p><b>Kenapa bisa berbeda saat diketik?</b> Data tidak menjawabnya. Dugaan saya: nama diketik bebas, bukan dipilih dari daftar. Tanyakan ke tim pembelian bagaimana berkas itu dibuat.</p>" },
          { t: "<p><b>Sebab paling awal.</b> Kalau benar, akar masalahnya ada di formulir atau berkas pemasok yang tidak membatasi isian. Perbaikan ada di sana.</p>" },
        ] },
        `<p>Teknik yang dipakai: bertanya "kenapa" berulang sampai jawabannya sesuatu yang bisa diubah. Berhenti terlalu awal ("datanya kotor") tidak memberi tindakan. Berhenti terlalu jauh ("orang ceroboh") menyalahkan orang, padahal yang perlu diubah adalah prosesnya.</p>
<p>Laporan insiden mutu yang baik menyebut: gejala, sejak kapan, dampak (laporan mana, keputusan mana), akar masalah dengan bukti, perbaikan sementara, perbaikan tetap, dan cara mendeteksinya bila terulang.</p>`,
      ],
      cek: {
        q: "Tabel mentah sudah memuat lima ejaan pemasok. Apa artinya?",
        opsi: [
          { t: "Masalahnya berasal dari sebelum pipeline", benar: true, kenapa: "Lapisan mentah menyimpan kiriman apa adanya, jadi ejaan itu sudah begitu saat diterima." },
          { t: "Pipeline yang menambah ejaan baru", kenapa: "Kalau sudah ada di mentah, pengolahan belum menyentuhnya." },
          { t: "Database mengubah huruf otomatis", kenapa: "Database menyimpan teks seperti yang diberikan." },
        ],
      },
      latihan: ["pipe-09-18"],
    },
    {
      title: "Siapa yang membetulkan, dan di mana?",
      topik: "data steward, perbaiki di sumber",
      isi: [
        `<p>Kamu sudah tahu sebabnya. Sekarang siapa yang membetulkan? Kalau jawabannya "tim data", kamu akan membetulkan hal yang sama setiap minggu.</p>
<p>Banyak organisasi membagi tanggung jawab. Pemilik data (data owner) memutuskan aturan dan bertanggung jawab atas datanya. <b>Data steward</b> merawatnya sehari-hari: menjawab arti kolom, memeriksa laporan mutu, menindaklanjuti baris karantina, dan memperbarui daftar resmi. Nama dan pembagian tugasnya berbeda antar perusahaan, jadi tanyakan di tempatmu. Tim data membangun alatnya. Saat baris karantina menumpuk, data steward yang memutuskan mana yang dibetulkan dan mana yang dikembalikan ke pengirim.</p>
<p>Kerangka mutu data pemerintah Inggris menyarankan analisis akar masalah dan <b>perbaiki di sumber</b>, bukan tambalan sementara. Perbandingannya:</p>`,
        { judul: "Tiga tempat membetulkan", banding: [
          { nama: "Di laporan", lang: "py", code: `nama = [" pt sumber elektronik", "PT Sumber Elektronik "]
print([n.strip().upper() for n in nama])`, t: "<p>Cepat, tetapi hanya laporan itu yang benar. Laporan lain dan sistem lain tetap salah. Gunakan hanya sebagai tambalan yang dicatat.</p>" },
          { nama: "Di pipeline", sql: "select upper(trim(supplier)) as pemasok, count(*) as baris\nfrom raw.supplier_price_upload\ngroup by 1\norder by 1;",
            t: "<p>Satu perbaikan dipakai semua laporan. Cocok untuk kebiasaan yang aman dirapikan otomatis. Kamu harus menambahkan aturan setiap ada ejaan baru.</p>" },
          { nama: "Di sumber", lang: "py", code: `RESMI = {"CV Mekar Abadi", "PT Rumah Sejahtera", "PT Sumber Elektronik"}
isian = "cv mekar abadi"
print("diterima" if isian in RESMI else "ditolak, pilih dari daftar")`,
            t: "<p>Nama dipilih dari daftar, sehingga ejaan lain tidak pernah lahir. Paling lama diubah, paling tahan. Perlu kesepakatan dengan pemiliknya.</p>" },
        ] },
        `<p>Susunan yang wajar: tambal di pipeline sekarang supaya laporan jalan, catat bahwa itu tambalan, lalu ajukan perbaikan di sumber kepada pemiliknya dengan bukti: 29 dari 61 baris tidak sesuai daftar resmi. Tulis batas waktunya, dan hapus tambalannya setelah sumbernya benar.</p>`,
      ],
      cek: {
        q: "Ejaan pemasok sudah dirapikan di pipeline dan laporan kini benar. Apa yang masih perlu dilakukan?",
        opsi: [
          { t: "Ajukan perbaikan di sumber dengan bukti", benar: true, kenapa: "Tambalan menutupi gejala. Selama sumbernya tetap bebas diketik, ejaan baru akan muncul." },
          { t: "Selesai, tidak ada lagi", kenapa: "Ejaan baru bisa muncul kapan saja dan tambalan tidak menangkapnya." },
          { t: "Hapus data mentahnya", kenapa: "Data mentah dibutuhkan sebagai bukti dan untuk memuat ulang." },
        ],
      },
      latihan: ["pipe-09-19", "pipe-09-20"],
    },
  ],
  perintah: [
    { kelompok: "Mengukur mutu", bentuk: "round(100.0 * count(kolom) / count(*), 1)", arti: "Kelengkapan: persen nilai terisi. Isian palsu tetap terhitung terisi." },
    { bentuk: "count(distinct kunci) = count(kunci)", arti: "Keunikan menurut kunci yang disebut." },
    { bentuk: "count(*) filter (where kolom ~ 'pola')", arti: "Validitas: jumlah yang sesuai pola." },
    { bentuk: "avg(x) over (order by hari rows between 7 preceding and 1 preceding)", arti: "Pembanding anomali: rata-rata tujuh hari sebelumnya, tanpa hari yang dinilai." },
    { kelompok: "Kontrak dan alat", bentuk: "schema, quality, slaProperties, team", arti: "Kunci utama kontrak data ODCS. Simpan berkasnya di Git.", lain: true },
    { bentuk: "gxe.ExpectColumnValuesToNotBeNull(column=..., mostly=0.99)", arti: "Harapan Great Expectations. mostly memperbolehkan sebagian baris melanggar.", lain: true },
    { bentuk: "soda contract verify -ds ds_config.yml -c kontrak.yml", arti: "Menjalankan pemeriksaan Soda. Kode keluar bukan nol berarti ada masalah.", lain: true },
  ],
  tsql: [],
  summary: [
    "Mutu selalu untuk tujuan tertentu. Enam ukuran DAMA UK ditambah kemudahan akses, masing-masing dengan cara menghitung dan batasnya.",
    "Profil dulu, lalu ukur. Kelengkapan, keunikan, validitas, dan konsistensi bisa dari database. Akurasi butuh pembanding dari kenyataan.",
    "Skor gabungan tidak boleh menutupi ukuran penting. Ambang disepakati sebelum melihat hasil.",
    "SLI diukur, SLO sasaran, SLA sasaran dengan akibat. Selisih ke 100 persen adalah jatah gagal.",
    "Kontrak data ditulis, disimpan di Git, dan diperiksa otomatis. Hati-hati dengan perubahan arti tanpa perubahan nama.",
    "Anomali menandai, bukan memvonis. Silsilah menunjukkan dampak, pemeriksaan menunjukkan kesalahan.",
    "Telusuri sampai ke sumber, tambal sementara bila perlu, dan perbaiki di sumber.",
  ],
  lanjut: [],
  sumber: [
    { judul: "UK Government Data Quality Framework", url: "https://www.gov.uk/government/publications/the-government-data-quality-framework/the-government-data-quality-framework" },
    { judul: "ISO/IEC 25012 (ringkasan)", url: "https://iso25000.com/index.php/en/iso-25000-standards/iso-25012" },
    { judul: "Google SRE Book: Service Level Objectives", url: "https://sre.google/sre-book/service-level-objectives/" },
    { judul: "Open Data Contract Standard", url: "https://bitol-io.github.io/open-data-contract-standard/latest/" },
    { judul: "Great Expectations: GX Core", url: "https://docs.greatexpectations.io/docs/core/introduction/" },
    { judul: "Soda: contract language reference", url: "https://docs.soda.io/soda-documentation/developer-tools/contract-language-reference.md" },
    { judul: "OpenLineage", url: "https://openlineage.io/docs/" },
  ],
  drills,
};
