// Bab 8 pemodelan: pola dimensi yang tidak bisa dijawab star schema sederhana.
import { drills, BAYAR, ATASAN, EKO, KURS, STOK } from "./soal/model-08.js";

const SIAP_BAYAR = "<code>latihan.fakta_pesanan</code> (nilai tiap pesanan selesai) dan <code>latihan.jembatan_bayar</code>";
const SIAP_EKO = "dimensi Eko (tiga versi) dan <code>latihan.fakta_eko</code>";

export default {
  id: "model-08",
  part: "lanjut",
  title: "Dimensi yang lebih rumit",
  topik: "bridge table, hierarki, closure table, SCD 0/4/6/7, outrigger, factless, mata uang, satuan, subtype, timespan",
  lead: "Laporan per cara bayar kelebihan puluhan juta rupiah, padahal query-nya terlihat benar. Di bab ini kamu menangani hubungan banyak-ke-banyak, pohon yang tidak rata, riwayat yang harus dilihat dari dua sisi, dan angka dalam mata uang atau satuan berbeda.",
  minutes: 180,
  goals: [
    "Menghubungkan fakta dengan dimensi banyak-ke-banyak lewat bridge table dengan bobot, dan membuktikan totalnya tidak berlipat.",
    "Menangani hierarki tidak rata dan parent-child dengan level datar atau closure table.",
    "Memilih SCD tipe 0, 4, 6, atau 7 dibandingkan dengan tipe 1, 2, dan 3.",
    "Mengenali role-playing, junk, degenerate, outrigger, snowflake, dan factless.",
    "Memodelkan angka dalam beberapa mata uang dan satuan, subtype, dan rentang waktu.",
  ],
  terms: [
    { term: "bridge table", def: "Tabel jembatan: menghubungkan baris fakta (atau dimensi) dengan beberapa baris dimensi sekaligus, satu baris per pasangan." },
    { term: "bobot", def: "Porsi satu pasangan di tabel jembatan, sehingga jumlah semua porsi satu kelompok sama dengan 1." },
    { term: "ragged hierarchy", def: "Hierarki tidak rata: sebagian cabang lebih dalam daripada cabang lain." },
    { term: "parent-child", def: "Cara menyimpan hierarki: setiap baris menunjuk induknya di tabel yang sama." },
    { term: "closure table", def: "Tabel penutup: satu baris untuk setiap pasangan leluhur dan keturunan, beserta jaraknya." },
    { term: "mini-dimension", def: "Dimensi kecil berisi atribut yang sering berubah, dipisah dari dimensi utamanya." },
    { term: "outrigger", def: "Dimensi yang ditunjuk oleh dimensi lain, bukan langsung oleh tabel fakta." },
    { term: "tabel cakupan", def: "Factless fact table yang mencatat apa yang mungkin terjadi, supaya yang tidak terjadi bisa ditemukan." },
    { term: "supertype", def: "Bagian umum yang dimiliki semua jenis; subtype adalah tambahan khusus satu jenis." },
    { term: "timespan", def: "Baris fakta yang punya rentang berlaku (dari dan sampai), bukan satu titik waktu." },
  ],
  introduces: [],
  sections: [
    {
      title: "Kenapa penjualan per cara bayar lebih besar dari total?",
      topik: "banyak-ke-banyak",
      isi: [
        `<p>Tim keuangan mengirim pesan:</p>
<blockquote class="tiket" lang="en"><b>Finance team, chat</b><p>Revenue by payment method adds up to more than our total revenue. Which number is right?</p></blockquote>
<p><i>Adds up to more</i> adalah petunjuknya: ada angka yang dihitung lebih dari sekali. Satu pesanan bisa dibayar dengan dua cara. Contohnya pesanan 104491:</p>`,
        { tabel: "select order_id, method, amount from app.payments where order_id = 104491 order by amount", judul: "Pembayaran pesanan 104491", kolom: ["Nomor pesanan", "Cara bayar", "Jumlah"] },
        `<p>Nilai pesanannya 149.700. Kalau laporan menempelkan nilai itu ke setiap cara bayar, angka itu tercatat dua kali. Satu pesanan punya banyak cara bayar, dan satu cara bayar dipakai banyak pesanan: hubungan <b>banyak-ke-banyak</b>. Star schema sederhana berharap satu baris fakta menunjuk tepat satu baris di tiap dimensi.</p>`,
        { sql: `select b.method, sum(f.nilai) as penjualan
from latihan.fakta_pesanan f
join latihan.jembatan_bayar b using (order_id)
group by b.method
order by b.method;`, setup: BAYAR, siap: SIAP_BAYAR, note: "Jumlah kelima baris ini 5.477.380.200, padahal total nilai pesanan selesai 5.381.224.600. Selisihnya 96.155.600." },
      ],
      cek: {
        q: "Kenapa join fakta pesanan ke cara bayar membuat total membesar?",
        opsi: [
          { t: "Pesanan dua cara muncul dua kali", benar: true, kenapa: "Join menghasilkan satu baris per pasangan, dan nilai pesanan ikut disalin ke tiap pasangan." },
          { t: "Ada pembayaran yang berstatus refunded", kenapa: "Jembatan sudah hanya memakai pembayaran success." },
          { t: "Ongkos kirim dihitung dua kali", kenapa: "Ongkir dijumlahkan sekali per pesanan saat fakta dibuat." },
        ],
      },
      latihan: ["model-08-01"],
    },
    {
      title: "Bagaimana membagi satu pesanan ke beberapa cara bayar?",
      topik: "bridge table, bobot",
      isi: [
        `<p>Bagaimana caranya 149.700 dibagi, bukan disalin? Obatnya <b>bridge table</b> (tabel jembatan): satu baris per pasangan pesanan dan cara bayar, ditambah <b>bobot</b>. Bobot di sini porsi uangnya, sehingga bobot satu pesanan berjumlah 1.</p>`,
        { sql: `create schema latihan;
create table latihan.jembatan_bayar as
select order_id, method,
       amount / sum(amount) over (partition by order_id) as bobot
from app.payments
where status = 'success';

select method, round(bobot, 2) as bobot
from latihan.jembatan_bayar
where order_id = 104491
order by method;`, note: "Bobot ewallet adalah 50.900 dibagi 149.700. Pembaginya jumlah pembayaran pesanan itu sendiri, jadi bobot satu pesanan selalu berjumlah 1." },
        `<p>Sekarang kalikan nilai pesanan dengan bobotnya sebelum dijumlah:</p>`,
        { sql: `select b.method,
       round(sum(f.nilai * b.bobot)) as penjualan
from latihan.fakta_pesanan f
join latihan.jembatan_bayar b using (order_id)
group by b.method
order by b.method;`, setup: BAYAR, siap: SIAP_BAYAR, note: "Sekarang lima angka ini berjumlah 5.381.224.600, sama dengan total pesanan." },
        `<p>Kimball menamai bobot ini <i>weighting factor</i> atau <i>allocation factor</i>: bagian dari satu pesanan yang dimiliki tiap baris jembatan, misalnya 0,6 dan 0,4. Tanpa bobot, angka satu fakta menempel ke beberapa baris dimensi. Keduanya punya tempatnya:</p>
<div class="tw"><table class="t"><tr><th>Pertanyaan</th><th>Cara hitung</th><th>Boleh dijumlah antar cara bayar?</th></tr>
<tr><td>Berapa uang menurut cara bayar?</td><td>nilai × bobot</td><td>Ya</td></tr>
<tr><td>Berapa pesanan yang menyentuh cara X?</td><td>hitung pesanan, tanpa bobot</td><td>Tidak, pesanan dua cara terhitung di keduanya</td></tr></table></div>
<p>Di Kimball, fakta sering tidak menunjuk jembatan langsung per pesanan, tetapi menyimpan satu <b>kunci kelompok</b>: satu nomor yang mewakili gabungan pilihan yang sama, sehingga banyak pesanan dengan gabungan sama berbagi baris jembatan. Jembatan juga bisa memakai tanggal berlaku kalau dimensinya SCD tipe 2.</p>
<p>Di Power BI, hubungan seperti ini ditangani dengan tabel jembatan dan arah filter dua arah pada satu relasi. Panduan resminya mengingatkan dua hal: dengan tabel jembatan, total tidak sama dengan jumlah baris per anggota (contohnya saldo rekening bersama per nasabah), dan jangan menghubungkan dua tabel dimensi langsung banyak-ke-banyak.</p>
<aside class="jebak"><p>Uji jembatan dengan dua pemeriksaan: jumlah bobot per pesanan harus 1, dan total berbobot harus sama dengan total tanpa jembatan.</p></aside>`,
      ],
      cek: {
        q: "Rekanmu memakai jembatan tanpa bobot untuk dua hal: menghitung berapa pesanan yang memakai ewallet, dan menjumlah uang dari semua cara bayar. Mana yang salah?",
        opsi: [
          { t: "Jumlah uangnya; hitungan pesanannya boleh", benar: true, kenapa: "Menghitung pesanan yang menyentuh ewallet sah, tetapi menjumlah antar cara bayar akan ganda." },
          { t: "Keduanya, karena selalu harus berbobot", kenapa: "Bobot diperlukan untuk membagi uang, bukan untuk pertanyaan ada atau tidak." },
          { t: "Tidak ada, sebab jembatan sudah membaginya", kenapa: "Jembatan tanpa bobot tidak membagi apa pun. Ia hanya menghubungkan." },
        ],
      },
      latihan: ["model-08-02", "model-08-03"],
    },
    {
      title: "Kategori mana yang tidak punya tingkat ketiga?",
      topik: "hierarki, ragged, snowflake",
      isi: [
        `<p>Pemasaran minta omzet per tingkat kategori: tingkat 1, 2, 3. <b>Hierarki</b> kategori TokoKita ada di <code>app.categories</code>, tiap baris menunjuk induknya. Kamu kenal ini dari <a href="#sql-08">bab CTE</a>. Masalahnya, cabangnya tidak sama dalam:</p>`,
        { sql: `with recursive t as (
  select category_id, category_name, 1 as tingkat,
         category_name::text as jalur
  from app.categories where parent_id is null
  union all
  select c.category_id, c.category_name, t.tingkat + 1,
         t.jalur || ' > ' || c.category_name
  from app.categories c join t on c.parent_id = t.category_id
)
select tingkat, jalur
from t
where jalur like 'Rumah Tangga%' or jalur like 'Olahraga%'
order by jalur;`, note: "Rumah Tangga turun sampai tingkat 3, Olahraga berhenti di tingkat 2. Ini disebut <b>ragged hierarchy</b> (tidak rata)." },
        `<p>Dimensi produk biasanya dibuat datar: satu kolom untuk tiap tingkat. Kalau cabang berhenti di tingkat 2, isi tingkat 3 dengan nama yang sama seperti di tingkat 2, sehingga total tidak hilang dan tidak ada kolom yang kosong. Panduan Fabric juga menyarankan mengulang nilai dari tingkat di atasnya.</p>`,
        { sql: `select c.category_name as kategori_produk,
       coalesce(g.category_name, p.category_name) as tingkat_1,
       case when g.category_id is null then c.category_name else p.category_name end as tingkat_2,
       c.category_name as tingkat_3
from app.categories c
join app.categories p on p.category_id = c.parent_id
left join app.categories g on g.category_id = p.parent_id
where c.category_name in ('Earphone', 'Buku', 'Wadah Makanan')
order by 1;`, note: "Buku hanya dua tingkat, jadi tingkat_2 dan tingkat_3 berisi Buku." },
        `<p>Ada bentuk lain: <b>snowflake</b>, yaitu tiap tingkat punya tabel sendiri (produk menunjuk kategori, kategori menunjuk induk). Kimball menyarankan menghindarinya karena query butuh banyak JOIN, sedangkan Microsoft membolehkan untuk dimensi yang sangat besar atau fakta pada tingkat yang lebih kasar. Kalau bentuk datarnya cukup, pakai itu. Susunan yang dalamnya tetap, seperti produk, merek, kategori, disebut Kimball <i>fixed depth hierarchy</i>.</p>`,
      ],
      cek: {
        q: "Kolom tingkat_3 untuk kategori Buku sebaiknya diisi apa di dimensi datar?",
        opsi: [
          { t: "Nama Buku lagi, sama seperti tingkat 2", benar: true, kenapa: "Totalnya tetap ikut di tingkat mana pun dan tidak ada baris yang hilang dari laporan." },
          { t: "NULL, karena memang tidak ada", kenapa: "Baris bisa tampil sebagai kelompok kosong yang membingungkan atau tersaring." },
          { t: "Tidak boleh ada di dimensi", kenapa: "Produk dalam kategori Buku tetap harus muncul." },
        ],
      },
      latihan: ["model-08-04"],
    },
    {
      title: "Berapa pesanan di bawah satu manajer, sedalam apa pun?",
      topik: "parent-child, closure table",
      isi: [
        `<p>Direktur minta jumlah pesanan yang ditangani setiap manajer beserta seluruh anak buahnya. Tabel <code>app.staff</code> berbentuk <b>parent-child</b>: <code>manager_id</code> menunjuk atasan. Bentuk parent-child mudah dirawat, karena pindah atasan cukup mengubah satu kolom, tetapi susah dijumlahkan per cabang. Kedalamannya bisa berubah, jadi jumlah JOIN tidak bisa ditulis tetap.</p>
<p>Rekursi bisa menyelesaikannya, tetapi alat laporan sering sulit menulis rekursi. Jalan keluarnya disiapkan sekali: <b>closure table</b> (tabel penutup). Isinya satu baris untuk setiap pasangan atasan dan bawahan, langsung atau tidak, beserta jaraknya. Setiap orang juga berpasangan dengan dirinya (jarak 0).</p>`,
        { sql: `${ATASAN}

select atasan_id, bawahan_id, jarak
from latihan.rantai
where bawahan_id = 22
order by jarak;`, note: "Agen 22 punya empat baris: dirinya, supervisor, manajer, dan direktur." },
        `<p>Bagian pertama <code>with recursive</code> memasangkan setiap orang dengan dirinya. Setiap putaran berikutnya menambah bawahan langsung dari orang yang sudah ditemukan, dengan jarak bertambah satu, sampai tidak ada lagi. Sesudah tabelnya jadi, laporan cukup memakai JOIN biasa:</p>`,
        { sql: `select s.full_name, count(o.order_id) as pesanan
from app.staff s
join latihan.rantai r on r.atasan_id = s.staff_id
join app.orders o on o.handled_by = r.bawahan_id
where s.role = 'Manajer'
group by s.staff_id, s.full_name
order by s.staff_id;`, setup: ATASAN, siap: "closure table <code>latihan.rantai</code>", note: "Tanpa rekursi di query laporan." },
        `<p>Kimball menyebut bentuk ini <i>bridge table</i> hierarki: satu baris untuk setiap jalur. Harganya: tabelnya harus dibangun ulang saat susunan berubah. Alternatif yang juga disebut Kimball adalah kolom <b>pathstring</b> (jalur lengkap seperti <code>Hadi &gt; Oki &gt; Sinta</code>), yang mudah dibuat tetapi rentan kalau susunan berubah. Di Power BI, fungsi <code>PATH</code> di DAX (bahasa rumus Power BI) membuat jalur itu dari kolom induk. Di Fabric Data Warehouse, query rekursif termasuk yang tidak didukung, jadi tabel seperti ini dibangun sebelum datanya masuk ke sana. SQL Server mendukung query rekursif.</p>`,
      ],
      cek: {
        q: "Manajer pindah ke bawah manajer lain. Apa yang harus dilakukan pada closure table?",
        opsi: [
          { t: "Bangun ulang pasangan yang terdampak", benar: true, kenapa: "Pasangan atasan dan bawahan tersimpan jadi data, jadi perubahan susunan mengubah banyak baris." },
          { t: "Tidak perlu apa pun, rekursinya otomatis", kenapa: "Closure table hasil hitungan yang disimpan, tidak dihitung ulang sendiri." },
          { t: "Cukup ubah satu baris jarak 0", kenapa: "Baris jarak 0 adalah diri sendiri dan tidak menyimpan hubungan dengan atasan." },
        ],
      },
      latihan: ["model-08-05", "model-08-06"],
    },
    {
      title: "Profil belanja pelanggan berubah terus. Versi baru tiap kali?",
      topik: "SCD tipe 4, mini-dimension",
      isi: [
        `<p>Pemasaran ingin tahu omzet menurut <b>frekuensi belanja saat memesan</b>: jarang, kadang, atau sering, dihitung dari pesanan 90 hari sebelumnya. Ini atribut yang berubah terus.</p>`,
        { sql: `with p as (
  select o.customer_id, o.order_ts,
         count(*) over (partition by o.customer_id order by o.order_ts
                        range between interval '90 days' preceding and current row) - 1 as n
  from app.orders o
), b as (
  select customer_id, order_ts,
         case when n = 0 then 'jarang' when n <= 2 then 'kadang' else 'sering' end as band
  from p
  where order_ts >= '2025-01-01'
), c as (
  select *, lag(band) over (partition by customer_id order by order_ts) as sebelum
  from b
)
select count(*) as pesanan_2025,
       count(distinct customer_id) as pelanggan,
       count(*) filter (where sebelum <> band) as pergantian_band
from c;`, note: "1.872 kali band berganti di antara pesanan berurutan." },
        `<p>Kalau band disimpan di dimensi pelanggan sebagai SCD tipe 2, hampir setiap pergantian menambah satu versi pelanggan. Cara Kimball, disebut <b>SCD tipe 4</b>, memisahkan atribut yang sering berubah ke <b>mini-dimension</b>: dimensi kecil dengan kuncinya sendiri. Pakai SCD tipe 4 kalau atributnya cepat berubah dan dimensi utamanya besar; kalau jarang berubah, tipe 2 biasa sudah cukup. Tabel fakta menyimpan dua kunci, kunci pelanggan dan kunci profil. Isi mini-dimension-nya, sebut saja <code>dim_profil</code>, hanya tiga baris:</p>
<div class="tw"><table class="t"><tr><th>profil_key</th><th>band_belanja</th></tr><tr><td>1</td><td>jarang</td></tr><tr><td>2</td><td>kadang</td></tr><tr><td>3</td><td>sering</td></tr></table></div>
<p>Band diisi sesuai keadaan saat memesan, jadi laporan lama tidak berubah. Band berupa rentang, bukan angka persis, supaya barisnya tetap sedikit. Kalau profil gabungan punya dua atribut, misalnya segmen dan band, barisnya semua kombinasi yang muncul.</p>
<p><b>SCD tipe 5</b> menambahkan satu hal: dimensi pelanggan juga menyimpan kunci profil terkini (outrigger yang ditimpa), supaya bisa melihat profil sekarang tanpa lewat fakta. Tim lain memakai "tipe 4" untuk arti berbeda, yaitu tabel riwayat terpisah, jadi tanyakan dulu.</p>`,
      ],
      cek: {
        q: "Band belanja berubah sering dan dimensi pelanggan sudah jutaan baris. Kenapa mini-dimension membantu?",
        opsi: [
          { t: "Profil tidak menambah versi pelanggan", benar: true, kenapa: "Perubahan band cukup tercermin di kunci pada fakta baru." },
          { t: "Hanya band yang terbaru saja yang disimpan", kenapa: "Itu SCD tipe 1 dan laporan lama akan berubah." },
          { t: "Band tidak perlu lagi dicatat di mana pun", kenapa: "Kebutuhannya justru mencatat band saat memesan." },
        ],
      },
      latihan: ["model-08-07"],
    },
    {
      title: "Eko pindah. Mana yang dipilih dari tujuh cara?",
      topik: "SCD tipe 0, SCD tipe 6",
      isi: [
        `<p>Data Eko dari <a href="#model-03">bab dimensi</a>: daftar di Tangerang (segmen Reguler), pindah ke Banjarmasin mulai potret 28 Februari 2025, lalu naik Silver 30 September 2025. Tujuh jenis di bawah ini memakai data yang sama, dengan hasil berbeda:</p>
<div class="tw"><table class="t"><tr><th>Jenis</th><th>Isi baris Eko</th><th>Penjualan 2024 masuk ke</th></tr>
<tr><td>0: tidak pernah berubah</td><td>kota_saat_daftar = Tangerang, selamanya</td><td>Tangerang</td></tr>
<tr><td>1: timpa</td><td>satu baris: Banjarmasin</td><td>Banjarmasin</td></tr>
<tr><td>2: baris baru</td><td>3 baris dengan rentang tanggal</td><td>Tangerang</td></tr>
<tr><td>3: kolom tambahan</td><td>kota_sekarang, kota_sebelumnya</td><td>bergantung kolom yang dipilih laporan</td></tr>
<tr><td>4: mini-dimension</td><td>segmen (Reguler, Silver) dipindah ke dimensi profil; kunci profil disimpan di fakta</td><td>profil saat kejadian: Reguler</td></tr>
<tr><td>6: 2 ditambah nilai terkini</td><td>3 baris, ditambah kota_terkini = Banjarmasin di ketiganya</td><td>kota: Tangerang; kota_terkini: Banjarmasin</td></tr>
<tr><td>7: dua kunci di fakta</td><td>3 baris seperti tipe 2; fakta menyimpan kunci versi dan kunci pelanggan</td><td>Tangerang atau Banjarmasin, dipilih lewat JOIN</td></tr></table></div>
<p><b>SCD tipe 0</b> dipakai untuk nilai "asli" yang tidak boleh berubah, misalnya tanggal daftar. Menurut Kimball, sebagian besar atribut dimensi tanggal juga seperti ini. Kesalahan umum pada SCD tipe 0 adalah ikut menimpanya saat memuat data baru, sehingga nilai aslinya hilang. <b>SCD tipe 6</b> menggabungkan tipe 1, 2, dan 3: baris baru untuk riwayat, ditambah kolom nilai terkini yang ditimpa di semua versi. Cara mengingatnya, 1 + 2 + 3 = 6. Pakai SCD tipe 6 kalau satu laporan butuh nilai saat kejadian dan nilai terkini berdampingan.</p>`,
        { sql: `select pelanggan_sk, kota, segmen, valid_from,
       max(kota) filter (where is_current) over (partition by customer_id) as kota_terkini
from latihan.dim_pelanggan
order by pelanggan_sk;`, setup: EKO, siap: SIAP_EKO, note: "Di gudang data, kota_terkini disimpan sebagai kolom dan ditimpa saat Eko pindah. Di sini dihitung untuk memperlihatkan bentuknya." },
        `<p>Harga tipe 6: satu perpindahan harus mengubah semua baris lama milik pelanggan itu. Pakai hanya untuk kolom yang memang sering ditanya "menurut keadaan sekarang".</p>`,
      ],
      cek: {
        q: "Laporan butuh penjualan menurut kota saat kejadian dan juga menurut kota sekarang, dari satu baris dimensi. Jenis apa?",
        opsi: [
          { t: "Tipe 6", benar: true, kenapa: "Ia menyimpan nilai per versi dan nilai terkini di baris yang sama." },
          { t: "Tipe 1", kenapa: "Nilai lama hilang, jadi keadaan saat kejadian tidak bisa dijawab." },
          { t: "Tipe 0", kenapa: "Nilai tidak pernah berubah, jadi tidak ada keadaan sekarang." },
        ],
      },
      latihan: ["model-08-08"],
    },
    {
      title: "Bisakah laporan memilih saat kejadian atau sekarang, tanpa menimpa apa pun?",
      topik: "SCD tipe 7",
      isi: [
        `<p>Tipe 6 menimpa banyak baris. <b>SCD tipe 7</b> mendapat dua pandangan tanpa menimpa: tabel fakta menyimpan <b>dua kunci</b>, yaitu surrogate key versi (<code>pelanggan_sk</code>) dan kunci tetap pelanggan (<code>customer_id</code>). Laporan memilih kunci yang di-JOIN.</p>`,
        { judul: "Fakta yang sama, dua jalur JOIN", banding: [
          { nama: "Saat kejadian (as-was)", sql: `select d.kota, count(*) as pesanan, sum(f.nilai) as total
from latihan.fakta_eko f
join latihan.dim_pelanggan d on d.pelanggan_sk = f.pelanggan_sk
group by d.kota
order by d.kota;`, setup: EKO, siap: SIAP_EKO, t: "<p>Join lewat surrogate key versi. Delapan pesanan tetap di Tangerang.</p>" },
          { nama: "Keadaan sekarang (as-is)", sql: `select d.kota, count(*) as pesanan, sum(f.nilai) as total
from latihan.fakta_eko f
join latihan.dim_pelanggan d
  on d.customer_id = f.customer_id and d.is_current
group by d.kota
order by d.kota;`, setup: EKO, siap: SIAP_EKO, t: "<p>Join lewat kunci tetap ke baris terkini. Semua pesanan di Banjarmasin.</p>" },
        ] },
        `<p>Di lapisan laporan, kedua jalur biasanya dibuat jadi dua view dengan nama jelas, misalnya <code>pelanggan_saat_pesan</code> dan <code>pelanggan_sekarang</code>, supaya pemakai tidak salah join.</p>
<div class="tw"><table class="t"><tr><th></th><th>Tipe 6</th><th>Tipe 7</th></tr>
<tr><td>Yang berubah saat pindah</td><td>semua versi ditimpa kolom terkini</td><td>hanya baris baru</td></tr>
<tr><td>Kunci di fakta</td><td>surrogate key saja</td><td>surrogate key dan kunci tetap</td></tr>
<tr><td>Memilih pandangan</td><td>pilih kolom</td><td>pilih join</td></tr></table></div>`,
      ],
      cek: {
        q: "Pada tipe 7, join lewat <code>customer_id</code> tanpa syarat <code>is_current</code>. Akibatnya?",
        opsi: [
          { t: "Pesanan berlipat sebanyak versi", benar: true, kenapa: "Satu pelanggan punya beberapa baris, dan semuanya cocok dengan kunci tetap itu." },
          { t: "Hanya versi yang terbaru yang terpakai", kenapa: "Database tidak memilih versi sendiri. Semua baris cocok." },
          { t: "Query gagal karena kunci kembar", kenapa: "Join boleh cocok ke banyak baris, hasilnya hanya salah." },
        ],
      },
      latihan: ["model-08-09", "model-08-10"],
    },
    {
      title: "Satu kalender, beberapa tanggal; dan kolom yang tidak punya tabel",
      topik: "role-playing, junk dimension, degenerate",
      isi: [
        `<p>Tiga pola ini sudah kamu kenal dari <a href="#model-02">bab desain dimensional</a> dan <a href="#model-03">bab dimensi</a>. Sekali lagi, singkat: <b>role-playing</b> adalah satu dimensi dipakai dengan beberapa peran (tanggal pesan, tanggal kirim), <b>junk dimension</b> menampung penanda bernilai sedikit, dan <b>degenerate</b> dimension adalah nomor seperti <code>order_id</code> yang tinggal di fakta.</p>
<p>Yang sering jadi soal wawancara: peran perlu nama jelas. Buat satu view per peran:</p>`,
        { sql: `create schema latihan;
create view latihan.tanggal_pesan as
select d::date as tanggal_pesan, to_char(d, 'YYYY-MM') as bulan_pesan
from generate_series(date '2025-09-01', date '2025-10-31', interval '1 day') as d;
create view latihan.tanggal_kirim as
select tanggal_pesan as tanggal_kirim, bulan_pesan as bulan_kirim from latihan.tanggal_pesan;

select p.bulan_pesan, k.bulan_kirim, count(*) as pesanan
from app.orders o
join app.shipments s using (order_id)
join latihan.tanggal_pesan p on p.tanggal_pesan = o.order_ts::date
join latihan.tanggal_kirim k on k.tanggal_kirim = s.shipped_ts::date
group by 1, 2
order by 1, 2;`, note: "Baris 2025-09 di bulan pesan dengan 2025-10 di bulan kirim adalah pesanan akhir September yang baru dikirim Oktober." },
        `<p>Junk dimension menurut Kimball cukup berisi kombinasi yang memang muncul, bukan semua kemungkinan. Sebagian panduan lain (misalnya Fabric) mengisinya dengan semua kombinasi, supaya pesanan baru selalu menemukan kunci.</p>`,
      ],
      cek: {
        q: "Laporan butuh bulan pesan dan bulan kirim sekaligus. Mana yang benar?",
        opsi: [
          { t: "Join kalender dua kali, dua alias", benar: true, kenapa: "Itu role-playing: satu tabel, dua peran, tiap kolom punya nama jelas." },
          { t: "Buat dua dimensi tanggal dengan isi berbeda", kenapa: "Isinya sama. Dua salinan hanya menambah perawatan." },
          { t: "Tulis bulan sebagai teks di fakta", kenapa: "Atribut kalender yang lain tidak ikut tersedia untuk tanggal itu." },
        ],
      },
      latihan: ["model-08-11"],
    },
    {
      title: "Boleh dimensi menunjuk dimensi lain?",
      topik: "outrigger, snowflake",
      isi: [
        `<p>Pemasaran minta omzet menurut <b>kuartal pendaftaran</b> pelanggan. Dimensi pelanggan menyimpan <code>signup_date</code>. Daripada menyalin semua kolom kalender ke dimensi pelanggan, simpan kunci tanggalnya yang menunjuk dimensi tanggal. Dimensi yang ditunjuk oleh dimensi lain disebut <b>outrigger</b>.</p>`,
        { sql: `with dim_tanggal as (
  select d::date as tanggal,
         extract(year from d)::int as tahun,
         extract(quarter from d)::int as kuartal
  from generate_series(date '2023-01-01', date '2025-10-31', interval '1 day') as d
)
select t.tahun, t.kuartal, count(*) as pelanggan
from app.customers c
join dim_tanggal t on t.tanggal = c.signup_date
group by 1, 2
order by 1, 2
limit 4;`, note: "signup_date di pelanggan berperan sebagai kunci ke dimensi tanggal." },
        `<p>Kimball membolehkan outrigger tetapi menyuruh memakainya hemat. Ini berbeda dari snowflake: snowflake memecah atribut milik dimensi itu sendiri menjadi beberapa tabel, sedangkan outrigger menunjuk dimensi lain yang punya arti sendiri. Panduan Fabric memberi contoh geografi yang dipakai dimensi pelanggan dan penjual.</p>
<aside class="kerja"><p>Kalau outrigger membuat alat laporan bingung, ratakan atribut pentingnya ke view dimensi pelanggan.</p></aside>`,
      ],
      cek: {
        q: "Mana yang outrigger, bukan snowflake?",
        opsi: [
          { t: "Pelanggan menunjuk tanggal daftar", benar: true, kenapa: "Kalender punya arti sendiri dan dipakai juga oleh fakta." },
          { t: "Produk dipecah ke tabel merek dan kategori", kenapa: "Itu memecah atribut produk sendiri: snowflake." },
          { t: "Fakta menunjuk dimensi produk", kenapa: "Itu hubungan biasa di star schema." },
        ],
      },
      latihan: ["model-08-12"],
    },
    {
      title: "Produk mana yang tidak terjual minggu itu?",
      topik: "factless, tabel cakupan",
      isi: [
        `<p>Pertanyaan "apa yang TIDAK terjadi" tidak bisa dijawab fakta penjualan: produk yang tidak terjual tidak punya baris. Kamu sudah mengenal <b>factless</b> fact table (fakta tanpa angka) dari <a href="#model-02">bab desain dimensional</a>. Untuk hal yang tidak terjadi, Kimball memberi resep: buat <b>tabel cakupan</b>, yaitu factless yang berisi apa yang <i>mungkin</i> terjadi, lalu kurangi dengan yang terjadi.</p>
<p>Di TokoKita, cakupan sederhananya daftar produk aktif (yang boleh dijual minggu itu):</p>`,
        { sql: `select p.category_id, count(*) as tidak_terjual
from app.products p
where p.is_active
  and not exists (
    select 1 from app.order_items i
    join app.orders o using (order_id)
    where i.product_id = p.product_id and o.status = 'completed'
      and o.order_ts >= '2025-10-01' and o.order_ts < '2025-10-08')
group by p.category_id
order by tidak_terjual desc, p.category_id
limit 5;`, note: "Seluruhnya 38 produk aktif tidak terjual pada 1 sampai 7 Oktober 2025 (ini 5 kategori terbanyak)." },
        `<p>Untuk promosi, tabel cakupannya satu baris per produk, toko, dan hari promo. Tanpa tabel itu kamu tidak tahu apakah produk tidak terjual karena tidak laku atau karena tidak ikut promo. Cakupan harus dicatat saat kejadian, karena daftar produk aktif hari ini belum tentu sama dengan minggu itu.</p>`,
      ],
      cek: {
        q: "Kenapa daftar produk aktif hari ini kurang tepat sebagai cakupan untuk bulan lalu?",
        opsi: [
          { t: "Status aktif bisa berubah sejak bulan itu", benar: true, kenapa: "Cakupan harus mencatat apa yang berlaku saat kejadian, bukan keadaan hari ini." },
          { t: "Tabel produk tidak punya kunci", kenapa: "Tabel produk punya kunci product_id. Masalahnya ada pada waktu berlakunya status aktif." },
          { t: "Factless fact tidak boleh dijoin", kenapa: "Factless fact table adalah tabel biasa, jadi boleh di-join seperti tabel lain." },
        ],
      },
      latihan: ["model-08-13"],
    },
    {
      title: "Bagaimana menjumlah penjualan dalam pound dan rupiah?",
      topik: "mata uang",
      isi: [
        `<p>TokoKita mulai menjual ke Inggris. Menjumlah 150.000 rupiah dengan 10 pound menghasilkan angka tanpa arti. Dari <a href="#model-04">bab fakta</a> kamu tahu Kimball menyimpan dua kolom: jumlah dalam <b>mata uang</b> asli dan jumlah dalam satu mata uang baku. Di sini kita lihat tabel kursnya. Kurs di bawah karangan.</p>`,
        { sql: `select p.id, p.mata_uang, p.jumlah_asli, k.ke_idr,
       p.jumlah_asli * k.ke_idr as jumlah_idr
from latihan.penjualan_luar p
join latihan.kurs k
  on k.tanggal = p.tanggal and k.mata_uang = p.mata_uang
order by p.id;`, setup: KURS, siap: "<code>latihan.penjualan_luar</code> dan <code>latihan.kurs</code> (karangan)", note: "Dua penjualan 10 pound bernilai rupiah berbeda karena tanggalnya berbeda." },
        `<p>Hal yang harus diputuskan bersama tim keuangan dan ditulis:</p>
<ul><li>Kurs tanggal apa: tanggal pesan, tanggal bayar, atau kurs bulanan.</li><li>Dari sumber mana kurs diambil, dan apa yang dilakukan pada hari libur tanpa kurs.</li><li>Mata uang baku apa, yaitu mata uang yang dipakai di laporan. Perusahaan dengan cabang di beberapa negara bisa butuh dua: mata uang negara cabangnya, dan satu mata uang kantor pusat untuk menggabungkan semua cabang.</li></ul>
<p>Konversi dihitung saat memuat lalu disimpan di fakta, supaya angka bulan lalu tidak berubah saat kurs bergerak. Mata uang asli disimpan sebagai dimensi atau kunci, sehingga pemakai bisa menyaring per mata uang.</p>`,
      ],
      cek: {
        q: "Join fakta ke tabel kurs hanya dengan <code>mata_uang</code>, tanpa tanggal. Akibatnya?",
        opsi: [
          { t: "Baris berlipat per tanggal kurs", benar: true, kenapa: "Setiap tanggal kurs cocok, jadi satu penjualan muncul berkali-kali." },
          { t: "Kurs yang terbaru dipilih otomatis", kenapa: "Tidak ada pilihan otomatis. Semua yang cocok diambil." },
          { t: "Hasilnya nol", kenapa: "Ada kecocokan, justru terlalu banyak." },
        ],
      },
      latihan: ["model-08-14", "model-08-15"],
    },
    {
      title: "Gudang menghitung karton, toko menghitung buah",
      topik: "satuan",
      isi: [
        `<p>Pemasok mengirim dalam karton, gudang mencatat lusin, penjualan per buah. Kalau ketiga angka dijumlah begitu saja, hasilnya salah. Resep Kimball untuk <b>satuan</b> ganda: simpan jumlah dalam satu <b>satuan baku</b>, dan simpan faktor konversinya <b>di baris fakta itu sendiri</b>.</p>`,
        { sql: `with penerimaan (id, jumlah_buah, isi_lusin, isi_karton) as (
  values (1, 144, 12, 48), (2, 96, 12, 48), (3, 72, 12, 24)
)
select id, jumlah_buah,
       round(jumlah_buah::numeric / isi_lusin, 1) as lusin,
       round(jumlah_buah::numeric / isi_karton, 1) as karton
from penerimaan
order by id;`, note: "Penerimaan 3 memakai karton isi 24 karena kemasannya berbeda saat itu. Faktor disimpan bersama barisnya." },
        `<p>Kenapa tidak di dimensi produk? Karena isi karton bisa berubah, dan baris lama harus tetap memakai isi yang berlaku saat itu. Kimball menyebut faktor harus berada di baris fakta yang bersangkutan. Laporan menampilkan satuan lain dengan membagi jumlah baku memakai faktor di baris itu. Yang dijumlahkan antarbaris adalah jumlah baku, atau hasil konversi per baris:</p>
<div class="tw"><table class="t"><tr><th>Salah</th><th>Benar</th></tr><tr><td>jumlahkan kolom karton dari baris berbeda isi, lalu kali satu faktor</td><td>jumlahkan buah, atau konversi per baris lalu jumlahkan</td></tr></table></div>`,
      ],
      cek: {
        q: "Isi karton produk berubah dari 48 menjadi 24. Faktornya disimpan di mana supaya laporan lama benar?",
        opsi: [
          { t: "Di baris fakta", benar: true, kenapa: "Baris lama tetap memakai 48, baris baru memakai 24." },
          { t: "Di dimensi produk, ditimpa", kenapa: "Baris lama akan ikut dihitung dengan 24." },
          { t: "Di rumus laporan", kenapa: "Setiap laporan harus tahu tanggal perubahan, mudah salah." },
        ],
      },
      latihan: ["model-08-16"],
    },
    {
      title: "Buku punya penulis, elektronik punya garansi",
      topik: "supertype, subtype",
      isi: [
        `<p>Kalau semua atribut ditaruh di satu dimensi produk, buku punya kolom garansi yang kosong dan elektronik punya kolom penulis yang kosong. Pola <b>supertype</b> dan <b>subtype</b> membagi: tabel umum berisi yang dimiliki semua produk, tabel khusus berisi tambahan per jenis.</p>`,
        { sql: `with produk (product_id, nama, jenis, harga) as (
  values (1, 'Earphone', 'elektronik', 450900), (133, 'Novel', 'buku', 90000)
), khusus_elektronik (product_id, garansi_bulan) as (values (1, 12)),
khusus_buku (product_id, penulis) as (values (133, 'Penulis contoh'))
select p.nama, p.harga, e.garansi_bulan, b.penulis
from produk p
left join khusus_elektronik e using (product_id)
left join khusus_buku b using (product_id)
order by p.product_id;`, note: "Data karangan. Query yang hanya butuh kolom umum cukup membaca produk." },
        `<p>Kimball memakai pola yang sama untuk fakta, contohnya bank: satu fakta <b>supertype</b> berisi angka yang ada di semua jenis rekening, dan fakta <b>subtype</b> per jenis untuk angka khusus (disebut juga <i>core and custom</i>). Pakai kalau atributnya benar-benar berbeda dan banyak. Kalau bedanya hanya dua tiga kolom, satu dimensi dengan beberapa kolom kosong lebih sederhana.</p>`,
      ],
      cek: {
        q: "Kapan supertype dan subtype layak dipakai?",
        opsi: [
          { t: "Atribut tiap jenis banyak bedanya", benar: true, kenapa: "Satu tabel lebar akan penuh kolom kosong dan sulit dipahami." },
          { t: "Selalu, supaya modelnya terlihat lebih rapi", kenapa: "Tambahan tabel berarti tambahan join dan perawatan." },
          { t: "Saat tabel fakta berukuran besar", kenapa: "Ukuran bukan alasannya, perbedaan atribut yang alasannya." },
        ],
      },
      latihan: ["model-08-17"],
    },
    {
      title: "Berapa stok pada tanggal 15, tanpa baris untuk tiap hari?",
      topik: "timespan",
      isi: [
        `<p>Stok berubah hanya beberapa kali sebulan. Potret harian berarti satu baris per produk per hari, sebagian besar mengulang angka yang sama. Kimball menyebut pilihan lain untuk kasus tertentu: <b>timespan</b> tracking, yaitu baris fakta dengan tanggal mulai, tanggal akhir, dan penanda terkini, seperti SCD tipe 2 tetapi di fakta. Contoh pertanyaan yang dijawab timespan: berapa stok produk 1 pada tanggal tertentu?</p>`,
        { sql: `select product_id, stok, berlaku_dari, berlaku_sampai
from latihan.stok_rentang
where date '2025-10-15' between berlaku_dari and berlaku_sampai
order by product_id;`, setup: STOK, siap: "<code>latihan.stok_rentang</code> (karangan)", note: "Tiap produk menghasilkan tepat satu baris untuk tanggal yang diminta." },
        `<p>Syarat yang harus dijaga: rentang tanggal per produk tidak boleh tumpang tindih (stok hari itu terhitung dua kali) atau bolong (stok hari itu hilang). Saldo tetap semi-additive: boleh dijumlah antar produk pada satu tanggal, tidak antar waktu. Kimball menyarankan ini hanya untuk kasus yang terisolasi. Kalau hampir selalu ditanya per hari atau per bulan, potret berkala lebih mudah dipakai.</p>
<h3>Memilih pola</h3>
<div class="tw"><table class="t"><tr><th>Pertanyaan bisnisnya</th><th>Pola</th></tr>
<tr><td>Satu fakta menyentuh banyak baris dimensi</td><td>bridge table dengan bobot</td></tr>
<tr><td>Pohon dengan kedalaman beda</td><td>level datar atau closure table</td></tr>
<tr><td>Atribut berubah cepat</td><td>mini-dimension</td></tr>
<tr><td>Saat kejadian dan sekarang sekaligus</td><td>tipe 6 atau 7</td></tr>
<tr><td>Apa yang tidak terjadi</td><td>tabel cakupan</td></tr>
<tr><td>Angka dalam banyak mata uang atau satuan</td><td>nilai baku dan faktor di fakta</td></tr></table></div>`,
      ],
      cek: {
        q: "Rentang stok produk 1 ternyata tumpang tindih pada 6 Oktober. Akibatnya bila ditanya stok tanggal itu?",
        opsi: [
          { t: "Satu produk muncul dua baris", benar: true, kenapa: "Dua rentang memuat tanggal itu, jadi jumlahnya jadi dobel." },
          { t: "Database menolak query-nya", kenapa: "Tidak ada aturan yang memeriksa itu kecuali kamu buat sendiri." },
          { t: "Diambil rentang yang lebih baru", kenapa: "Tidak ada pemilihan otomatis. Semua yang cocok diambil." },
        ],
      },
      latihan: ["model-08-18", "model-08-19"],
    },
  ],
  perintah: [
    { kelompok: "Pola query", bentuk: "SELECT d.kolom, SUM(f.nilai * b.bobot) FROM fakta f JOIN jembatan b ON b.kunci = f.kunci GROUP BY d.kolom", arti: "Membagi nilai fakta lewat bridge table. Jumlah bobot satu kelompok harus 1." },
    { bentuk: "SELECT * FROM fakta f JOIN rantai r ON r.bawahan_id = f.kunci WHERE r.atasan_id = x", arti: "Semua keturunan lewat closure table." },
    { bentuk: "JOIN dim ON dim.kunci_tetap = f.kunci_tetap AND dim.is_current", arti: "Pandangan as-is pada SCD tipe 7. Tanpa is_current, baris berlipat." },
    { bentuk: "WHERE tanggal BETWEEN berlaku_dari AND berlaku_sampai", arti: "Mencari baris yang berlaku pada satu tanggal." },
  ],
  tsql: [
    { pg: "with recursive …", tsql: "with … (tanpa kata recursive)", note: "SQL Server mendukung CTE rekursif. Fabric Data Warehouse tidak mendukung query rekursif." },
    { pg: "sum(f.nilai * b.bobot)", tsql: "sum(f.nilai * b.bobot)", note: "Sama. Pastikan bobot bertipe desimal, bukan integer." },
  ],
  summary: [
    "Banyak-ke-banyak ditangani bridge table. Bobot berjumlah 1 supaya uang tidak berlipat.",
    "Hierarki tidak rata dibuat datar dengan mengulang nilai induk, atau closure table untuk pohon yang dalamnya tak tetap.",
    "SCD 0 tidak berubah; 4 memindahkan atribut cepat ke mini-dimension; 6 menambah nilai terkini; 7 memakai dua kunci.",
    "Outrigger adalah dimensi yang ditunjuk dimensi lain. Snowflake memecah atribut dimensinya sendiri.",
    "Yang tidak terjadi ditemukan dengan tabel cakupan dikurangi yang terjadi.",
    "Mata uang dan satuan: simpan nilai baku, dan simpan faktor di fakta.",
    "Supertype berisi yang umum, subtype yang khusus. Timespan menyimpan rentang berlaku di fakta.",
  ],
  lanjut: [],
  drills,
};
