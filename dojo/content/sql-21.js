// Fungsi tanggal, hitungan hari dan bulan, zona waktu, dan padanannya di SQL Server. Lanjutan dari sql-04, karena itu nomor soalnya sql-04-….
import { drills } from "./soal/sql-21.js";

export default {
  id: "sql-21",
  part: "sql",
  title: "Tanggal, jam, dan zona waktu",
  topik: "TO_DATE, TO_CHAR, INTERVAL, DATE_TRUNC, EXTRACT, akhir bulan, minggu ISO, AT TIME ZONE, DATEADD, DATEDIFF",
  lead: "Kode dan harga di berkas pemasok sudah rapi, tinggal tanggalnya. Sesudah itu datang pertanyaan yang lebih sulit: kapan jatuh tempo, pesanan ini masuk minggu ke berapa, dan jam berapa itu di London.",
  minutes: 100,
  goals: [
    "Mengolah tanggal dengan <code>DATE_TRUNC</code>, <code>EXTRACT</code>, <code>INTERVAL</code>, dan pengurangan tanggal.",
    "Mengubah teks menjadi tanggal dengan <code>TO_DATE</code>, dan tanggal menjadi teks dengan <code>TO_CHAR</code>.",
    "Menghitung akhir bulan, hari dalam minggu, dan minggu ISO.",
    "Memindahkan jam antar zona waktu dengan <code>AT TIME ZONE</code>, termasuk saat Inggris mengganti jam.",
    "Menulis padanan fungsi tanggal di SQL Server.",
    "Menggabungkan semua langkah pembersihan berkas dalam satu query.",
  ],
  terms: [
    { term: "format ISO", def: "Cara menulis tanggal tahun-bulan-tanggal, misalnya 2025-10-31. Bisa diurutkan dan dibandingkan dengan benar." },
    { term: "interval", def: "Nilai berupa lama waktu, misalnya 3 hari atau 2 jam. Dipakai untuk menambah atau mengurangi tanggal." },
    { term: "zona waktu", def: "Aturan jam yang berlaku di suatu daerah, misalnya <code>Asia/Jakarta</code> atau <code>Europe/London</code>." },
    { term: "BST", def: "British Summer Time, waktu musim panas Inggris, satu jam di depan GMT." },
    { term: "minggu ISO", def: "Penomoran minggu menurut standar ISO 8601: minggu mulai Senin, dan minggu 1 memuat tanggal 4 Januari." },
  ],
  introduces: ["CURRENT_DATE", "NOW()", "DATE_TRUNC()", "EXTRACT()", "INTERVAL", "AGE()", "TO_CHAR()", "TO_DATE()", "MAKE_DATE()", "TO_TIMESTAMP()", "AT TIME ZONE"],
  sections: [
    {
      title: "Harga mana yang paling baru berlaku?",
      isi: [
        `<p>Di <a href="#sql-04">bab 4</a> kode dan harga di berkas pemasok (<code>raw.supplier_price_upload</code>) sudah kamu rapikan. Sekarang giliran tanggalnya. Kamu mengurutkan enam baris menurut kolom tanggal untuk mencari harga terbaru, dan hasilnya aneh. Coba bandingkan:</p>`,
        { judul: "Mengurutkan teks vs mengurutkan tanggal", banding: [
          { nama: "Sebagai teks", sql: "select row_no, effective_date_text\nfrom raw.supplier_price_upload\nwhere row_no in (1, 2, 3, 8, 11, 12)\norder by effective_date_text desc;",
            t: "<p>29/09/2025 tampil paling atas, padahal 11/10/2025 lebih baru dan malah di bawah. Teks dibandingkan karakter demi karakter dari kiri.</p>" },
          { nama: "Sebagai tanggal", sql: "select row_no,\n       case\n         when effective_date_text like '__/__/____' then to_date(effective_date_text, 'DD/MM/YYYY')\n         else to_date(effective_date_text, 'YYYY-MM-DD')\n       end as berlaku_mulai\nfrom raw.supplier_price_upload\nwhere row_no in (1, 2, 3, 8, 11, 12)\norder by berlaku_mulai desc;",
            t: "<p>Baris 12 (11 Oktober) di atas, baris 3 (2 September) di bawah. Urutannya benar.</p>" },
        ] },
        `<p><code>to_date(teks, 'pola')</code> membaca teks menjadi tanggal. Polanya memberi tahu urutan bagiannya: <code>DD</code> tanggal, <code>MM</code> bulan, <code>YYYY</code> tahun. Berkas ini punya dua bentuk, jadi CASE memilih polanya. Di dalam <code>like</code>, setiap <code>_</code> mewakili satu karakter, sehingga <code>'__/__/____'</code> cocok dengan bentuk seperti 29/09/2025.</p>
<p>Bentuk tahun-bulan-tanggal seperti 2025-09-16 disebut <b>format ISO</b>. Bentuk itu aman diurutkan walaupun masih teks. Bentuk DD/MM/YYYY tidak: kamu bisa membuktikannya dengan <code>select '01/12/2024' &lt; '15/02/2023'</code>, yang menghasilkan true. Jadi simpan dan bandingkan tanggal sebagai tipe <code>date</code> atau <code>timestamp</code>.</p>
<h3>Arah sebaliknya: tanggal menjadi teks</h3>
<p>Laporan untuk bagian pembelian minta tanggal ditulis seperti di Indonesia. <code>to_char(tanggal, 'pola')</code> menghasilkan teks. Selain tiga pola tadi, ada <code>HH24:MI</code> untuk jam dan menit. Ini untuk pesanan 104487:</p>`,
        { sql: "select order_ts,\n       to_char(order_ts, 'YYYY-MM') as bulan_teks,\n       to_char(order_ts, 'DD/MM/YYYY HH24:MI') as format_indonesia\nfrom app.orders\nwhere order_id = 104487;",
          note: "Dua kolom terakhir berupa teks. Pakai TO_CHAR untuk tampilan akhir saja, karena teks itu tidak bisa dihitung selisihnya." },
      ],
      cek: {
        q: "Sebuah laporan menyimpan tanggal sebagai teks <code>to_char(order_ts, 'DD/MM/YYYY')</code> lalu memakai <code>order by</code> pada teks itu. Apa akibatnya?",
        opsi: [
          { t: "Urutannya mengikuti tanggal dalam bulan, bukan waktu", benar: true, kenapa: "Teks dibandingkan dari kiri, jadi '01/12/2024' muncul sebelum '15/02/2023'." },
          { t: "Urutannya benar, karena tahun ikut tertulis", kenapa: "Tahun ada di ujung kanan, baru dibandingkan setelah tanggal dan bulan sama." },
          { t: "Query gagal, teks tidak bisa diurutkan", kenapa: "Teks bisa diurutkan tanpa error. Itu sebabnya kesalahan ini sering lolos." },
        ],
      },
      latihan: ["sql-04-05"],
    },
    {
      title: "Huruf apa saja yang dipakai di pola tanggal?",
      isi: [
        `<p>Tim keuangan minta tanggal tampil sebagai "5 September 2024", pemasok lain mengirim "16 Sep 2025", dan sistem gudang minta <code>20250916</code>. Ketiganya dilayani oleh pola yang sama, dipakai oleh <code>to_char</code> (tanggal ke teks), <code>to_date</code> (teks ke tanggal), dan <code>to_timestamp</code> (teks ke tanggal beserta jam).</p>
<div class="tw"><table class="t"><tr><th>Pola</th><th>Isinya</th></tr>
<tr><td><code>YYYY</code>, <code>YY</code></td><td>tahun 4 atau 2 angka</td></tr>
<tr><td><code>MM</code>, <code>Mon</code>, <code>Month</code></td><td>bulan sebagai angka, singkatan Inggris, nama lengkap Inggris</td></tr>
<tr><td><code>DD</code>, <code>Dy</code>, <code>Day</code></td><td>tanggal, nama hari pendek, nama hari lengkap</td></tr>
<tr><td><code>HH24</code>, <code>HH12</code>, <code>AM</code></td><td>jam 0 sampai 23, jam 1 sampai 12, penanda pagi atau sore</td></tr>
<tr><td><code>MI</code>, <code>SS</code></td><td>menit dan detik</td></tr>
<tr><td><code>Q</code>, <code>IYYY</code>, <code>IW</code></td><td>kuartal, tahun minggu ISO, nomor minggu ISO, yaitu minggu yang mulai hari Senin</td></tr></table></div>`,
        { sql: "select to_char(order_ts, 'FMDD FMMonth YYYY') as lengkap,\n       to_char(order_ts, 'Dy, DD Mon YY') as pendek,\n       to_char(order_ts, 'YYYYMMDD') as untuk_gudang,\n       to_char(order_ts, 'HH12:MI AM') as jam_12\nfrom app.orders\nwhere order_id = 104487;",
          note: "Nama bulan dan hari keluar dalam bahasa Inggris. <code>FM</code> di depan sebuah pola membuang nol di depan dan spasi pengisi, dan hanya berlaku untuk pola tepat sesudahnya." },
        `<p>Tanpa <code>FM</code>, <code>Month</code> dan <code>Day</code> diberi spasi sampai 9 karakter:</p>`,
        { sql: "select to_char(date '2024-09-05', 'Day') || '|' as dengan_spasi,\n       to_char(date '2024-09-05', 'FMDay') || '|' as tanpa_spasi;",
          note: "Spasi tersembunyi ini sering membuat perbandingan <code>= 'Thursday'</code> gagal." },
        `<h3>Membaca teks menjadi tanggal dan jam</h3>`,
        { sql: "select to_date('16 Sep 2025', 'DD Mon YYYY') as dari_singkatan,\n       to_date('20250916', 'YYYYMMDD') as dari_angka_rapat,\n       to_timestamp('29/09/2025 14:05', 'DD/MM/YYYY HH24:MI') as dengan_jam;", setup: "set local timezone = 'Asia/Jakarta'", siap: "zona waktu sambungan <code>Asia/Jakarta</code>",
          note: "<code>to_date</code> menghasilkan <code>date</code>. <code>to_timestamp</code> menghasilkan <code>timestamptz</code>, yaitu tanggal dan jam yang menunjuk satu saat yang pasti. Tulisan <code>+07</code> berarti jam itu tujuh jam di depan UTC, waktu acuan dunia. Database yang zona waktunya lain menampilkan jam dan angka plus yang lain untuk saat yang sama." },
        `<p>Urutan pola menentukan artinya. Teks yang sama bisa menjadi dua tanggal berbeda, dan keduanya sah:</p>`,
        { sql: "select to_date('09/11/2025', 'DD/MM/YYYY') as cara_inggris,\n       to_date('09/11/2025', 'MM/DD/YYYY') as cara_amerika;",
          note: "9 November atau 11 September. Perusahaan UK memakai urutan tanggal, bulan, tahun." },
        `<p>Tanggal yang tidak ada ditolak, dan itu menolongmu menemukan data salah:</p>`,
        { sql: "select to_date('30/02/2025', 'DD/MM/YYYY');", galat: "22008" },
      ],
      cek: {
        q: "Kamu menulis <code>to_char(order_ts, 'HH:MM')</code> untuk menampilkan jam dan menit. Apa yang salah?",
        opsi: [
          { t: "<code>MM</code> itu bulan, menit ditulis <code>MI</code>", benar: true, kenapa: "Tidak ada error. Angka bulan tampil di tempat menit." },
          { t: "Harus ditulis huruf kecil <code>hh:mm</code>", kenapa: "Huruf kecil tidak mengubah arti mm, tetap bulan." },
          { t: "TO_CHAR tidak bisa menampilkan jam", kenapa: "Bisa, asalkan polanya benar, misalnya HH24:MI." },
        ],
      },
      latihan: ["sql-04-19"],
    },
    {
      title: "Sudah berapa hari harga baru itu berlaku?",
      isi: [
        `<p>Hari ini di cerita kita tanggal 31 Oktober 2025. Bagian pembelian ingin tahu harga mana di berkas yang sudah berlaku lebih dari sebulan, karena itu yang harus segera dimasukkan ke katalog.</p>
<p>Tanggal dikurangi tanggal menghasilkan jumlah hari, berupa bilangan bulat. Menambah lama waktu ditulis dengan <b>interval</b>, misalnya <code>interval '30 days'</code>. Satuan lain: <code>'2 hours'</code>, <code>'1 month'</code>, <code>'1 year'</code>. Kata <code>date</code> di depan teks memberi tahu PostgreSQL bahwa teks itu tanggal. Baris 1, 8, dan 12 semuanya ditulis DD/MM/YYYY, jadi polanya cukup satu:</p>`,
        { sql: "select row_no,\n       date '2025-10-31' - to_date(effective_date_text, 'DD/MM/YYYY') as hari_berlaku,\n       (to_date(effective_date_text, 'DD/MM/YYYY') + interval '30 days')::date as genap_30_hari\nfrom raw.supplier_price_upload\nwhere row_no in (1, 8, 12)\norder by row_no;",
          note: "Baris 1 dan 8 sudah 32 hari, baris 12 baru 20 hari. Tanggal ditambah interval menghasilkan timestamp, jadi <code>::date</code> membuang jamnya." },
        `<h3>Kenapa bukan tanggal hari ini sungguhan?</h3>
<p><code>current_date</code> memberi tanggal hari ini, dan <code>now()</code> tanggal beserta jam sekarang. Di pekerjaan keduanya dipakai untuk syarat seperti "pesanan 7 hari terakhir". Data TokoKita berhenti pada 31 Oktober 2025, jadi kalau latihan memakai current_date, jawabannya berubah setiap hari. Karena itu dipakai <code>date '2025-10-31'</code>. Untuk tanggal berjam, tulis <code>timestamp '2025-10-31 08:00:00'</code>.</p>`,
        { sql: "select current_date as hari_ini_sebenarnya,\n       now() as sekarang,\n       date '2025-10-31' as hari_ini_di_latihan;", note: "Dua kolom pertama mengikuti jam dan zona waktu komputermu. Kolom ketiga selalu sama." },
        `<p>Kolom bertipe <code>timestamp</code> di TokoKita tidak menyimpan zona waktu, dan kamus data juga tidak menyebutnya. Di kursus ini, anggap semuanya WIB (Waktu Indonesia Barat, tujuh jam di depan UTC, waktu acuan dunia). Sistem nyata sering memakai <code>timestamptz</code>, yang menyimpan satu titik waktu yang pasti (dalam UTC) lalu menampilkannya sesuai zona yang sedang dipakai, misalnya WIB atau WITA. Hati-hati membandingkan data dari dua sistem yang zonanya berbeda.</p>
<h3>Pertanyaan sampingan: berapa lama kiriman di jalan?</h3>
<p>Tabel <code>app.shipments</code> mencatat dua waktu untuk setiap paket: <code>shipped_ts</code> saat diserahkan ke kurir dan <code>delivered_ts</code> saat diterima.</p>
<p>Untuk kolom tanggal-dan-jam, ubah dulu dengan <code>::date</code> kalau yang dibutuhkan jumlah hari. Kalau dua timestamp dikurangi langsung, hasilnya interval, misalnya <code>2 days 05:00:00</code>. <code>age(a, b)</code> menulis selisih dalam tahun, bulan, dan hari, cocok untuk umur atau lama menjadi pelanggan.</p>`,
        { sql: "select order_id,\n       delivered_ts::date - shipped_ts::date as hari_kirim,\n       delivered_ts - shipped_ts as lama_tepat\nfrom app.shipments\nwhere order_id in (104487, 104489, 104493)\norder by order_id;",
          note: "104489 tercatat 3 hari, padahal lamanya 2 hari 5 jam. <code>hari_kirim</code> menghitung pergantian tanggal, <code>lama_tepat</code> menghitung jam." },
        { sql: "select full_name, signup_date,\n       age(date '2025-10-31', signup_date) as lama_jadi_pelanggan\nfrom app.customers\nwhere customer_id = 1305;", note: "Eko Harahap, pemesan 104487, sudah menjadi pelanggan 2 tahun (years), 3 bulan (mons), dan 12 hari (days)." },
      ],
      cek: {
        q: "Paket dikirim 1 Oktober pukul 23:00 dan sampai 2 Oktober pukul 01:00. Apa hasil <code>delivered_ts::date - shipped_ts::date</code>?",
        opsi: [
          { t: "0, karena belum genap sehari", kenapa: "Jamnya sudah dibuang oleh ::date, jadi yang dihitung hanya selisih tanggal." },
          { t: "1, walaupun hanya dua jam", benar: true, kenapa: "Tanggalnya berganti sekali. Kalau yang ditanyakan lama sebenarnya, kurangkan timestamp-nya langsung." },
          { t: "Interval 2 jam", kenapa: "Itu hasil kalau timestamp dikurangi langsung, tanpa ::date." },
        ],
      },
      latihan: ["sql-04-10", "sql-04-07"],
    },
    {
      title: "Kapan tagihan bulan September jatuh tempo?",
      isi: [
        `<p>Pemasok minta dibayar pada hari terakhir bulan harga itu mulai berlaku. September punya 30 hari, Februari 28 atau 29. Daripada menghafal, hitung saja: awal bulan, tambah satu bulan, kurangi satu hari.</p>`,
        { sql: "select date '2025-02-14' as tanggal,\n       date_trunc('month', date '2025-02-14')::date as awal_bulan,\n       (date_trunc('month', date '2025-02-14') + interval '1 month - 1 day')::date as akhir_bulan;",
          note: "Akhir bulan Februari 2025 adalah tanggal 28. Rumus yang sama benar untuk bulan apa pun. <code>date_trunc</code> memotong ke tanggal 1, lalu <code>interval</code> menambah dan mengurangi." },
        `<h3>Merakit tanggal dari angka</h3>
<p>Kalau tahun, bulan, dan tanggalnya terpisah, <code>make_date(tahun, bulan, tanggal)</code> merakitnya. Tanggal yang tidak ada ditolak.</p>`,
        { sql: "select make_date(2025, 9, 30) as jatuh_tempo,\n       make_date(2025, 9, 1) + interval '1 month' as awal_bulan_depan;",
          note: "<code>date</code> ditambah interval menjadi timestamp, sehingga kolom kedua menampilkan jam 00:00:00." },
        `<h3>Menambah satu bulan ke tanggal 31</h3>
<p>Februari tidak punya tanggal 31, jadi PostgreSQL memakai hari terakhirnya. Menambah dua kali satu bulan tidak sama dengan menambah dua bulan sekaligus:</p>`,
        { sql: "select date '2025-01-31' + interval '1 month' as tambah_1,\n       date '2025-01-31' + interval '1 month' + interval '1 month' as tambah_1_dua_kali,\n       date '2025-01-31' + interval '2 month' as tambah_2;",
          note: "Sesudah tambahan pertama, tanggalnya menjadi 28, dan 28 ikut terbawa. Selalu tambahkan dari tanggal awal." },
        `<h3>Akhir bulan dan kolom berjam</h3>
<p>Batas akhir bulan sering salah kalau kolomnya punya jam. <code>between '2025-09-01' and '2025-09-30'</code> berarti sampai tanggal 30 jam 00:00 saja:</p>`,
        { tabel: "select 'between sampai 30 September' as cara, count(*) as pesanan from app.orders where order_ts between '2025-09-01' and '2025-09-30' union all select 'sebelum 1 Oktober', count(*) from app.orders where order_ts >= '2025-09-01' and order_ts < '2025-10-01'",
          judul: "Pesanan September 2025", kolom: ["Syarat", "Jumlah pesanan"], sorot: [2], catatan: "18 pesanan pada tanggal 30 hilang dari cara pertama." },
        `<p>Cara yang aman: <code>order_ts &gt;= '2025-09-01' and order_ts &lt; '2025-10-01'</code>. Batas atasnya awal bulan berikutnya dan tidak ikut.</p>`,
      ],
      cek: {
        q: "Kamu butuh semua pesanan tanggal 1 sampai 31 Oktober 2025 dari kolom berjam <code>order_ts</code>. Syarat mana yang lengkap?",
        opsi: [
          { t: "<code>order_ts &gt;= '2025-10-01' and order_ts &lt; '2025-11-01'</code>", benar: true, kenapa: "Semua jam di tanggal 31 ikut, karena batasnya awal November." },
          { t: "<code>order_ts between '2025-10-01' and '2025-10-31'</code>", kenapa: "Teks '2025-10-31' dibaca jam 00:00, jadi hampir seluruh tanggal 31 hilang." },
          { t: "<code>order_ts &gt; '2025-10-01' and order_ts &lt; '2025-10-31'</code>", kenapa: "Tanggal 31 tidak ikut sama sekali." },
        ],
      },
      latihan: ["sql-04-20"],
    },
    {
      title: "Harga ini masuk laporan bulan yang mana?",
      isi: [
        `<p>Permintaan terakhir: tandai setiap harga dengan bulan mulai berlakunya, September atau Oktober. Ada dua alat. <code>date_trunc('month', x)</code> memotong tanggal ke awal bulan. <code>extract(month from x)</code> mengambil satu bagian sebagai angka.</p>`,
        { sql: "select row_no,\n       date_trunc('month', case when effective_date_text like '__/__/____' then to_date(effective_date_text, 'DD/MM/YYYY') else to_date(effective_date_text, 'YYYY-MM-DD') end)::date as bulan,\n       extract(month from case when effective_date_text like '__/__/____' then to_date(effective_date_text, 'DD/MM/YYYY') else to_date(effective_date_text, 'YYYY-MM-DD') end) as nomor_bulan\nfrom raw.supplier_price_upload\nwhere row_no in (1, 2, 3, 8, 11, 12)\norder by row_no;",
          note: "Lima baris jatuh di 2025-09-01 (bulan 9), dan baris 12 di 2025-10-01 (bulan 10). <code>date_trunc</code> menyimpan tahunnya, <code>extract</code> hanya angka bulannya." },
        `<p><code>date_trunc</code> juga menerima <code>'year'</code>, <code>'quarter'</code>, <code>'week'</code>, dan <code>'day'</code>. Untuk kolom timestamp seperti <code>order_ts</code> hasilnya juga timestamp, jadi tambahkan <code>::date</code> kalau hanya butuh tanggalnya. <code>extract</code> bisa mengambil <code>year</code>, <code>month</code>, <code>day</code>, <code>hour</code>, atau <code>dow</code> (hari dalam minggu, 0 = Minggu sampai 6 = Sabtu):</p>`,
        { sql: "select order_id, order_ts,\n       date_trunc('month', order_ts)::date as bulan,\n       extract(year from order_ts) as tahun,\n       extract(hour from order_ts) as jam,\n       extract(dow from order_ts) as hari_ke\nfrom app.orders\nwhere order_id in (104487, 104490, 104494)\norder by order_id;",
          note: "Kolom <code>bulan</code> sama untuk ketiganya, jadi di laporan bulanan mereka masuk kelompok yang sama. <code>hari_ke</code> 6 berarti Sabtu." },
        `<h3>Menggabungkan semua langkah</h3>
<p>Pembersihan berkas tadi mengikuti lima langkah:</p>
<ol><li>Lihat dulu semua variasi setiap kolom, jangan menebak.</li><li>Seragamkan teksnya dengan TRIM, UPPER atau LOWER, dan REPLACE.</li><li>Ubah ke tipe yang benar. Teks kosong jadikan NULL dengan NULLIF sebelum <code>::numeric</code>, dan tanggal dibaca dengan TO_DATE.</li><li>Periksa hasilnya berdampingan dengan teks asli.</li><li>Jangan pernah menimpa data mentah. Bersihkan di query atau tabel baru, supaya selalu bisa diulang.</li></ol>`,
        { sql: "select row_no,\n       'TK-' || substring(replace(upper(trim(sku_text)), '-', '') from 3) as sku,\n       nullif(replace(replace(replace(replace(\n         case when price_text like '%,00' then left(price_text, length(price_text) - 3) else price_text end,\n         'Rp', ''), ' ', ''), '.', ''), ',', ''), '')::numeric as harga,\n       case when effective_date_text like '__/__/____' then to_date(effective_date_text, 'DD/MM/YYYY')\n            else to_date(effective_date_text, 'YYYY-MM-DD') end as berlaku_mulai,\n       lower(trim(supplier)) as pemasok\nfrom raw.supplier_price_upload\nwhere row_no in (1, 2, 3, 8, 11, 12)\norder by row_no;",
          note: "Enam baris rapi: kode, harga berupa angka, tanggal, dan nama pemasok. Hapus WHERE untuk seluruh berkas." },
        `<p>Sebelum diserahkan, periksa hasil penuhnya. Berkas berisi 61 baris tetapi hanya 54 kode berbeda: sebagian tertulis dua kali, misalnya baris 55 mengulang baris 24. Empat kode di baris 51 sampai 54, yaitu TK-99000, TK-99013, TK-99026, dan TK-99039, tidak ada di katalog. Laporkan keduanya ke bagian pembelian, jangan dihapus diam-diam.</p>`,
      ],
      cek: {
        q: "Kamu diminta angka bulan setiap pesanan Januari 2024 dan Januari 2025 untuk laporan per bulan. Apa risiko memakai <code>extract(month from order_ts)</code> saja?",
        opsi: [
          { t: "Januari dari kedua tahun menjadi angka 1 yang sama", benar: true, kenapa: "Tahunnya hilang, jadi dua bulan berbeda tercampur. date_trunc mempertahankan tahun." },
          { t: "Hasilnya teks, sehingga urutannya salah", kenapa: "EXTRACT menghasilkan angka, bukan teks." },
          { t: "Jam pesanan ikut terbawa ke hasil", kenapa: "EXTRACT hanya mengambil bagian yang diminta, yaitu bulan." },
        ],
      },
      latihan: ["sql-04-02", "sql-04-06"],
    },
    {
      title: "Benarkah akhir pekan lebih ramai?",
      isi: [
        `<p>Tim pemasaran menduga Sabtu dan Minggu paling ramai. Untuk itu kamu butuh nama hari dari setiap tanggal. <code>extract</code> menyediakan dua nomor hari:</p>
<div class="tw"><table class="t"><tr><th>Bagian</th><th>Nilainya</th></tr>
<tr><td><code>dow</code> (<i>day of week</i>)</td><td>0 = Minggu, 1 = Senin, sampai 6 = Sabtu</td></tr>
<tr><td><code>isodow</code></td><td>1 = Senin sampai 7 = Minggu, menurut standar internasional ISO 8601</td></tr></table></div>`,
        { sql: "select order_id,\n       to_char(order_ts, 'FMDay') as hari,\n       extract(dow from order_ts) as dow,\n       extract(isodow from order_ts) as isodow\nfrom app.orders\nwhere order_id in (104487, 104494)\norder by order_id;",
          note: "Keduanya Sabtu: 6 di kedua cara. Bedanya ada pada Minggu, 0 di <code>dow</code> dan 7 di <code>isodow</code>. Dengan <code>isodow</code>, syarat akhir pekan cukup <code>&gt;= 6</code>." },
        { tabel: "select extract(isodow from order_ts)::int as nomor, to_char(order_ts, 'FMDay') as hari, count(*) as pesanan from app.orders group by 1, 2 order by 1",
          judul: "Semua pesanan menurut hari, Januari 2024 sampai Oktober 2025", kolom: ["Nomor ISO", "Hari", "Pesanan"], batang: "pesanan", catatan: "Sabtu 1.834 dan Minggu 1.846, sedangkan hari kerja 1.597 sampai 1.712. Jumlah hari Senin sampai Jumat di periode ini masing-masing satu lebih banyak daripada Sabtu dan Minggu." },
        `<h3>Nomor minggu</h3>
<p>Laporan mingguan perusahaan Inggris biasa memakai <b>minggu ISO</b>: minggu selalu mulai Senin, dan minggu 1 adalah minggu yang memuat tanggal 4 Januari. <code>date_trunc('week', x)</code> memberi tanggal Seninnya, <code>extract(week from x)</code> nomornya.</p>`,
        { sql: "select date '2024-12-30' as tanggal,\n       date_trunc('week', date '2024-12-30')::date as senin,\n       extract(week from date '2024-12-30') as minggu,\n       extract(isoyear from date '2024-12-30') as tahun_minggu,\n       extract(year from date '2024-12-30') as tahun_kalender,\n       to_char(date '2024-12-30', 'IYYY-\"W\"IW') as label;",
          note: "30 Desember 2024 termasuk minggu 1 tahun 2025. Huruf di dalam tanda kutip ganda pada pola ditulis apa adanya." },
        `<aside class="jebak"><p>Jangan memasangkan <code>year</code> dengan <code>week</code>. Pasangan itu memberi "2024 minggu 1" untuk 30 Desember 2024. Pasangkan <code>isoyear</code> dengan <code>week</code>.</p></aside>`,
      ],
      cek: {
        q: "Query untuk pesanan hari Minggu ditulis <code>extract(dow from order_ts) = 7</code>. Apa hasilnya?",
        opsi: [
          { t: "Kosong, karena Minggu di <code>dow</code> bernilai 0", benar: true, kenapa: "Tidak ada nilai 7 di dow. Pakai 0, atau ganti dengan isodow = 7." },
          { t: "Semua pesanan hari Minggu", kenapa: "Nomor 7 milik isodow, bukan dow." },
          { t: "Semua pesanan hari Sabtu", kenapa: "Sabtu bernilai 6 di kedua cara." },
        ],
      },
      latihan: ["sql-04-21"],
    },
    {
      title: "Jam 11.16 itu jam siapa?",
      isi: [
        `<p>Pesanan 104487 tercatat pukul 11.16. Kalau tim di London membaca angka yang sama, apakah artinya sama? Kolom <code>order_ts</code> bertipe <code>timestamp</code>: tanggal dan jam, tanpa keterangan zona, seperti jam dinding. Tipe <code>timestamptz</code> (<i>timestamp with time zone</i>) menyimpan satu titik waktu yang pasti, lalu menampilkannya menurut zona waktu sambungan yang sedang dipakai. <b>Zona waktu</b> adalah aturan jam yang berlaku di suatu daerah.</p>
<p>Di contoh ini zona sambungan disetel ke <code>Asia/Jakarta</code>. Tulisan <code>+07</code> berarti tujuh jam di depan UTC.</p>`,
        { sql: "select timestamp '2024-09-21 11:16' as jam_dinding,\n       timestamptz '2024-09-21 11:16+07' as titik_waktu;", setup: "set local timezone = 'Asia/Jakarta'", siap: "zona waktu sambungan <code>Asia/Jakarta</code>",
          note: "Hanya kolom kedua yang membawa keterangan selisih." },
        `<p>Sambungan yang sama, zonanya diganti menjadi London:</p>`,
        { sql: "select timestamp '2024-09-21 11:16' as jam_dinding,\n       timestamptz '2024-09-21 11:16+07' as titik_waktu,\n       timestamp '2024-09-21 11:16' = timestamptz '2024-09-21 11:16+07' as dianggap_sama;", setup: "set local timezone = 'Europe/London'", siap: "zona waktu sambungan <code>Europe/London</code>",
          note: "<code>jam_dinding</code> tetap 11:16. <code>titik_waktu</code> tampil 05:16+01: saat yang sama, jam London. Perbandingan keduanya kini false, padahal di zona Jakarta true. Saat <code>timestamp</code> dibandingkan dengan <code>timestamptz</code>, PostgreSQL menganggap jam dinding itu berada di zona sambungan." },
        `<aside class="kerja"><p>Di tim data, kejadian yang waktunya pasti (pesanan masuk, pembayaran) sebaiknya disimpan sebagai <code>timestamptz</code>. Kalau sudah terlanjur <code>timestamp</code>, tanyakan jam zona mana yang dipakai dan catat di dokumentasi.</p></aside>`,
      ],
      cek: {
        q: "Query yang membandingkan kolom <code>timestamp</code> dengan kolom <code>timestamptz</code> memberi hasil berbeda di dua komputer. Apa penyebab yang paling mungkin?",
        opsi: [
          { t: "Zona waktu sambungan kedua komputer berbeda", benar: true, kenapa: "Kolom timestamp ditafsirkan memakai zona sambungan, jadi titik waktunya bergeser." },
          { t: "Database menyimpan data berbeda di tiap komputer", kenapa: "Datanya sama. Yang berbeda cara menafsirkan jam tanpa zona." },
          { t: "timestamptz menyimpan teks zona yang hilang", kenapa: "timestamptz menyimpan titik waktu pasti, bukan teks zona." },
        ],
      },
      latihan: ["sql-04-22"],
    },
    {
      title: "Pesanan ini masuk jam berapa di London?",
      isi: [
        `<p>Atasan di Inggris minta jam pesanan dalam waktu London. <code>AT TIME ZONE</code> memindahkan zona. Arahnya tergantung tipe masukannya:</p>
<div class="tw"><table class="t"><tr><th>Masukan</th><th>Arti <code>x at time zone 'Zona'</code></th><th>Hasil</th></tr>
<tr><td><code>timestamp</code></td><td>"jam dinding ini jam di Zona"</td><td><code>timestamptz</code></td></tr>
<tr><td><code>timestamptz</code></td><td>"titik waktu ini, jam berapa di Zona?"</td><td><code>timestamp</code></td></tr></table></div>
<p>Karena itu untuk memindahkan jam Jakarta ke London perlu dua langkah:</p>`,
        { sql: "select order_id,\n       order_ts as jakarta,\n       (order_ts at time zone 'Asia/Jakarta') at time zone 'Europe/London' as london\nfrom app.orders\nwhere order_id in (104487, 104494)\norder by order_id;",
          note: "Pada September selisihnya 6 jam. Kalau langkah pertama dilupakan, hasilnya geser ke arah yang salah. Pakai nama zona seperti <code>Europe/London</code>, bukan angka tetap, supaya perubahan jam ikut dihitung." },
        `<h3>GMT dan BST</h3>
<p>Inggris memakai dua jam. <b>GMT</b> (<i>Greenwich Mean Time</i>) sama dengan UTC. <b>BST</b> (<i>British Summer Time</i>, waktu musim panas) satu jam lebih cepat. Menurut pemerintah Inggris, jam dimajukan satu jam pukul 01.00 pada Minggu terakhir bulan Maret dan dimundurkan pukul 02.00 pada Minggu terakhir bulan Oktober.</p>`,
        { tabel: "select to_char(t, 'DD Mon YYYY HH24:MI') as utc, to_char((t at time zone 'UTC') at time zone 'Europe/London', 'DD Mon YYYY HH24:MI') as london from (values (timestamp '2025-03-30 00:30'), (timestamp '2025-03-30 01:30'), (timestamp '2025-10-26 00:30'), (timestamp '2025-10-26 01:30')) v(t) order by t",
          judul: "Empat titik waktu di hari perubahan jam 2025", kolom: ["Waktu UTC", "Jam London"], sorot: [3, 4], catatan: "Pada 30 Maret jam 01.00 sampai 01.59 London tidak pernah ada: 01.30 UTC sudah menjadi 02.30. Pada 26 Oktober jam 01.30 London terjadi dua kali, dari dua titik waktu yang berbeda." },
        `<p>Di hari perubahan, satu hari tidak selalu 24 jam:</p>`,
        { sql: "select (timestamp '2025-03-31' at time zone 'Europe/London') - (timestamp '2025-03-30' at time zone 'Europe/London') as hari_jam_maju,\n       (timestamp '2025-10-27' at time zone 'Europe/London') - (timestamp '2025-10-26' at time zone 'Europe/London') as hari_jam_mundur;",
          note: "30 Maret 2025 hanya 23 jam, dan 26 Oktober 2025 berlangsung 25 jam." },
        `<aside class="jebak"><p>Memindahkan zona bisa memindahkan tanggal. Dari 12.007 pesanan, 325 jatuh pada tanggal yang berbeda kalau dihitung menurut London, bukan Jakarta. Sepakati dulu zona laporan harian.</p></aside>`,
      ],
      cek: {
        q: "Kolom <code>paid_ts</code> (timestamp) diisi dengan jam Jakarta. Ekspresi mana yang memberi jam London?",
        opsi: [
          { t: "<code>paid_ts at time zone 'Europe/London'</code>", kenapa: "Ini menganggap paid_ts sudah jam London, lalu menampilkannya di zona sambungan." },
          { t: "<code>paid_ts - interval '6 hours'</code>", kenapa: "Selisihnya 6 jam saat BST dan 7 jam saat GMT, jadi angka tetap keliru separuh tahun." },
          { t: "<code>(paid_ts at time zone 'Asia/Jakarta') at time zone 'Europe/London'</code>", benar: true, kenapa: "Langkah pertama memberi titik waktu pasti, langkah kedua membacanya di London." },
        ],
      },
      latihan: ["sql-04-23"],
    },
    {
      title: "Di kantor memakai SQL Server: menghitung tanggal",
      isi: [
        `<p>Rekan di perusahaan lain memakai SQL Server, yang bahasa SQL-nya disebut T-SQL. Permintaannya sama, nama fungsinya lain. Kode di halaman ini dibaca saja, tidak bisa dijalankan di sini; di bawah setiap blok ada padanan PostgreSQL yang jalan.</p>
<pre class="sql"><code>-- T-SQL
select dateadd(day, 30, '2025-09-16'),          -- tambah 30 hari
       dateadd(month, 1, '2024-08-31'),         -- 2024-09-30
       datediff(day, '2025-09-29', '2025-10-31'),-- 32
       eomonth('2025-02-14'),                   -- 2025-02-28
       eomonth('2025-02-14', 1),                -- 2025-03-31
       datetrunc(month, cast('2025-09-16' as date)); -- 2025-09-01</code></pre>
<p><code>DATEADD(satuan, jumlah, tanggal)</code> menambah. Kalau tanggal hasil tidak ada, dipakai hari terakhir bulan itu. <code>EOMONTH(tanggal, tambah_bulan)</code> memberi hari terakhir bulan. <code>DATETRUNC</code> baru ada sejak SQL Server 2022.</p>`,
        { sql: "select date '2025-09-16' + 30 as tambah_30_hari,\n       (date '2024-08-31' + interval '1 month')::date as tambah_1_bulan,\n       date '2025-10-31' - date '2025-09-29' as selisih_hari,\n       (date_trunc('month', date '2025-02-14') + interval '2 month - 1 day')::date as akhir_bulan_depan;",
          note: "Di PostgreSQL, <code>date</code> ditambah bilangan bulat berarti ditambah sekian hari." },
        `<h3>DATEDIFF menghitung pergantian, bukan lama</h3>
<p><code>DATEDIFF(satuan, awal, akhir)</code> menghitung berapa kali batas satuan itu dilewati. Dari 31 Desember 2025 pukul 23:59 ke 1 Januari 2026 pukul 00:00, hasilnya 1 untuk <code>day</code>, 1 untuk <code>month</code>, dan 1 untuk <code>year</code>, padahal baru semenit.</p>`,
        { sql: "select timestamp '2026-01-01 00:00' - timestamp '2025-12-31 23:59' as lama_sebenarnya,\n       date '2026-01-01' - date '2025-12-31' as pergantian_tanggal;",
          note: "Sama-sama benar untuk pertanyaan yang berbeda. Kalau yang diminta lama sebenarnya, jangan memakai DATEDIFF dengan satuan besar." },
      ],
      cek: {
        q: "Di SQL Server, <code>datediff(year, '2025-12-31', '2026-01-01')</code> menghasilkan apa?",
        opsi: [
          { t: "0, karena baru satu hari", kenapa: "DATEDIFF tidak menghitung lama, melainkan batas yang dilewati." },
          { t: "1, karena batas tahun dilewati sekali", benar: true, kenapa: "Pergantian 2025 ke 2026 adalah satu batas tahun." },
          { t: "Error karena selisih terlalu kecil", kenapa: "Tidak ada batas minimum. Hasilnya angka bulat." },
        ],
      },
      latihan: ["sql-04-24"],
    },
    {
      title: "Di SQL Server: tanggal menjadi teks",
      isi: [
        `<p>Laporan SQL Server rekanmu menampilkan tanggal gaya Inggris. Ada dua jalan. <code>FORMAT(nilai, 'pola')</code> memakai pola huruf, dengan <code>yyyy</code> tahun dan <code>MM</code> bulan (<code>mm</code> kecil berarti menit). <code>CONVERT(tipe, nilai, gaya)</code> memakai nomor gaya.</p>
<pre class="sql"><code>-- T-SQL
select format(order_ts, 'dd/MM/yyyy HH:mm'),
       convert(varchar(10), order_ts, 103)   -- 21/09/2024
from app.orders;</code></pre>
<p><code>varchar(10)</code> berarti teks paling panjang 10 karakter.</p>
<div class="tw"><table class="t"><tr><th>Gaya</th><th>Bentuk</th><th>Padanan to_char</th></tr>
<tr><td><code>101</code></td><td>08/23/2019 (Amerika)</td><td><code>MM/DD/YYYY</code></td></tr>
<tr><td><code>103</code></td><td>23/08/2019 (Inggris)</td><td><code>DD/MM/YYYY</code></td></tr>
<tr><td><code>104</code></td><td>23.08.2019</td><td><code>DD.MM.YYYY</code></td></tr>
<tr><td><code>105</code></td><td>23-08-2019</td><td><code>DD-MM-YYYY</code></td></tr>
<tr><td><code>111</code></td><td>2019/08/23</td><td><code>YYYY/MM/DD</code></td></tr>
<tr><td><code>112</code></td><td>20190823</td><td><code>YYYYMMDD</code></td></tr>
<tr><td><code>120</code></td><td>2019-08-23 13:39:17</td><td><code>YYYY-MM-DD HH24:MI:SS</code></td></tr>
<tr><td><code>121</code></td><td>2019-08-23 13:39:17.090</td><td><code>YYYY-MM-DD HH24:MI:SS.MS</code></td></tr>
<tr><td><code>126</code></td><td>2019-08-23T13:39:17.090 (ISO 8601)</td><td><code>YYYY-MM-DD"T"HH24:MI:SS.MS</code></td></tr></table></div>`,
        { sql: "select to_char(order_ts, 'DD/MM/YYYY') as gaya_103,\n       to_char(order_ts, 'YYYYMMDD') as gaya_112,\n       to_char(order_ts, 'YYYY-MM-DD HH24:MI:SS') as gaya_120,\n       to_char(order_ts, 'YYYY-MM-DD\"T\"HH24:MI:SS.MS') as gaya_126\nfrom app.orders\nwhere order_id = 104487;",
          note: "<code>.MS</code> adalah seperseribu detik." },
        `<p>Nomor gaya yang sama dipakai untuk membaca teks, misalnya <code>try_convert(date, x, 103)</code>, yang menghasilkan NULL kalau gagal. <code>FORMAT</code> hasilnya selalu teks, dan NULL kalau polanya tidak sah. Di SQL Server juga ada <code>AT TIME ZONE</code>, tetapi nama zonanya berbeda dari PostgreSQL dan daftarnya ada di tampilan sistem <code>sys.time_zone_info</code>.</p>`,
      ],
      cek: {
        q: "Berkas dari Inggris berisi teks <code>09/11/2025</code> yang berarti 9 November. Nomor gaya mana yang dipakai saat membacanya di SQL Server?",
        opsi: [
          { t: "103", benar: true, kenapa: "Gaya 103 adalah tanggal, bulan, tahun, urutan yang dipakai di Inggris." },
          { t: "101", kenapa: "Gaya 101 urutan Amerika, sehingga teks itu terbaca 11 September." },
          { t: "112", kenapa: "Gaya 112 berbentuk YYYYMMDD tanpa garis miring." },
        ],
      },
      latihan: ["sql-04-25"],
    },
  ],
  perintah: [
    { kelompok: "Tanggal dan jam", bentuk: "current_date, now()", arti: "Hari ini, dan saat ini beserta jamnya." },
    { bentuk: "date '2025-10-31'\ntimestamp '2025-10-31 08:00'\ntimestamptz '2025-10-31 08:00+07'", arti: "Menulis nilai tanggal, tanggal-jam, dan titik waktu pasti." },
    { bentuk: "tanggal_b - tanggal_a", arti: "Jumlah hari. Untuk timestamp hasilnya interval." },
    { bentuk: "x + interval '1 month'", arti: "Menggeser tanggal. 31 Januari ditambah sebulan menjadi 28 Februari." },
    { bentuk: "age(b, a)", arti: "Selisih dalam tahun, bulan, dan hari." },
    { bentuk: "date_trunc('month', x)", arti: "Memotong ke awal satuan: year, quarter, month, week, day." },
    { bentuk: "extract(bagian from x)", arti: "Satu bagian sebagai angka: year, month, day, hour, dow (0 Minggu), isodow (1 Senin), week, isoyear." },
    { bentuk: "make_date(tahun, bulan, tanggal)", arti: "Merakit tanggal. Tanggal yang tidak ada ditolak." },
    { bentuk: "(date_trunc('month', x) + interval '1 month - 1 day')::date", arti: "Hari terakhir bulan dari x." },
    { bentuk: "x at time zone 'Europe/London'", arti: "timestamp: dianggap jam di zona itu. timestamptz: dibaca sebagai jam di zona itu." },
    { kelompok: "Tanggal dan teks", bentuk: "to_char(x, 'DD/MM/YYYY HH24:MI')", arti: "Tanggal menjadi teks. MM bulan, MI menit." },
    { bentuk: "to_date(x, 'DD/MM/YYYY')", arti: "Teks menjadi tanggal. Urutan pola menentukan arti." },
    { bentuk: "to_timestamp(x, 'DD/MM/YYYY HH24:MI')", arti: "Teks menjadi tanggal dan jam, bertipe timestamptz." },
    { kelompok: "SQL Server (T-SQL)", bentuk: "dateadd(day, 3, x)", arti: "Menambah satuan waktu.", lain: true },
    { bentuk: "datediff(day, awal, akhir)", arti: "Menghitung batas satuan yang dilewati, bukan lama sebenarnya.", lain: true },
    { bentuk: "eomonth(x, tambah_bulan)", arti: "Hari terakhir bulan.", lain: true },
    { bentuk: "datetrunc(month, x)", arti: "Awal satuan. Mulai SQL Server 2022.", lain: true },
    { bentuk: "format(x, 'dd/MM/yyyy')", arti: "Tanggal menjadi teks dengan pola huruf.", lain: true },
    { bentuk: "convert(varchar(10), x, 103)\ntry_convert(date, teks, 103)", arti: "Mengubah tipe dengan nomor gaya tanggal. 103 = DD/MM/YYYY.", lain: true },
  ],
  tsql: [
    { pg: "now(), current_date", tsql: "getdate(), cast(getdate() as date)", note: "Dokumentasi T-SQL terbaru juga memuat current_date (hasilnya bertipe date); kalau SQL Server tempatmu bekerja belum mengenalnya, pakai cast(getdate() as date). getdate() bertipe datetime dan tidak menyertakan zona waktu, sedangkan now() di PostgreSQL bertipe timestamptz." },
    { pg: "order_ts + interval '3 days'", tsql: "dateadd(day, 3, order_ts)", note: "" },
    { pg: "tanggal_b - tanggal_a", tsql: "datediff(day, tanggal_a, tanggal_b)", note: "Di SQL Server, nilai bertipe date tidak bisa dikurangi dengan tanda minus. Pakai DATEDIFF untuk mendapat jumlah hari." },
    { pg: "date_trunc('month', x)", tsql: "datetrunc(month, x), atau datefromparts(year(x), month(x), 1)", note: "DATETRUNC baru ada sejak SQL Server 2022." },
    { pg: "(date_trunc('month', x) + interval '1 month - 1 day')::date", tsql: "eomonth(x)", note: "EOMONTH menerima tambahan bulan sebagai isian kedua." },
    { pg: "x at time zone 'Europe/London'", tsql: "x at time zone 'nama zona'", note: "Nama zona SQL Server berbeda dari PostgreSQL; lihat sys.time_zone_info. Hasilnya bertipe datetimeoffset." },
    { pg: "extract(year from x)", tsql: "year(x), atau datepart(year, x)", note: "" },
    { pg: "to_char(x, 'YYYY-MM')", tsql: "format(x, 'yyyy-MM')", note: "Pola huruf di FORMAT berbeda: yyyy untuk tahun, MM untuk bulan." },
    { pg: "to_date(x, 'DD/MM/YYYY')", tsql: "try_convert(date, x, 103)", note: "Angka 103 adalah kode format DD/MM/YYYY. TRY_CONVERT menghasilkan NULL kalau gagal, bukan error." },
  ],
  summary: [
    "Tanggal dikurangi tanggal menghasilkan jumlah hari; tambahkan <code>interval</code> untuk menggeser tanggal.",
    "<code>DATE_TRUNC('month', x)</code> dipakai untuk mengelompokkan per bulan; <code>EXTRACT</code> mengambil satu bagian tanggal sebagai angka.",
    "Bandingkan tanggal sebagai tanggal, bukan teks. Pakai <code>TO_DATE</code> untuk membaca format lain, dan <code>TO_CHAR</code> hanya untuk tampilan.",
    "Bersihkan data mentah selangkah demi selangkah, dan jangan pernah menimpa data aslinya.",
    "Untuk rentang waktu berjam, pakai <code>&gt;=</code> awal dan <code>&lt;</code> awal periode berikutnya.",
    "<code>AT TIME ZONE</code> dengan nama zona ikut menghitung BST. Zona juga bisa memindahkan tanggal.",
  ],
  drills,
};
