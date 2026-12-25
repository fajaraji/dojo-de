// Bab 5 Data Modeling: load bertahap (watermark, upsert dengan pemeriksaan versi, delete-insert per periode, backfill) yang aman diulang.
// Setiap latihan dijalankan di transaksi yang dibatalkan, jadi skema dw, etl, dan mart dibuat ulang di setup setiap contoh dan soal.

// Dimensi pelanggan SCD tipe 2, sama persis dengan hasil rujukan bab membangun dimensi,
// ditambah unknown member -1 yang disalin persis dari bab membangun tabel fakta (model-04).
import { drills, DIM_CUSTOMER, FACT_TABLE, FACT_FIRST_LOAD, WATERMARK_TABLE, BASE, LOAD_WM, AFTER_BATCH2, MART_TABLE, MART_STALE, REFRESH_OCT, BATCH3, BATCH3_SETUP, MERGE_SOURCE, MERGE_B3, BACKFILL_OCT } from "./soal/model-05.js";

export default {
  id: "model-05",
  part: "model",
  title: "Load bertahap & aman diulang",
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
      title: "Load penuh dan load bertahap",
      html: `<p>Ada dua cara memuat data dari sumber ke gudang data. <b>Load penuh</b> (<i>full load</i>) mengosongkan tabel tujuan, lalu mengisinya lagi dengan seluruh data sumber. <b>Load bertahap</b> (<i>incremental load</i>) hanya mengambil baris yang baru atau berubah sejak pemuatan terakhir, lalu menambahkan atau memperbaruinya di tabel tujuan.</p>
<p>Load penuh sederhana dan hasilnya benar selama sumbernya lengkap. Kelemahannya ada pada ukuran: setiap kali dijalankan, seluruh riwayat dibaca ulang, padahal yang berubah hanya sedikit. Load penuh juga mustahil kalau sumbernya hanya mengirim perubahan. Ekstrak susulan TokoKita, <code>raw.orders_batch2</code>, adalah contohnya. <b>Ekstrak</b> adalah salinan data yang diambil dari sistem sumber pada satu waktu. Ekstrak ini hanya berisi 365 baris, sedangkan <code>app.orders</code> berisi 12.007 pesanan.</p>
<p>Load bertahap hemat, tetapi lebih banyak jebakannya. Bab ini membahas empat pola untuk menanganinya: watermark (penanda sampai mana data sudah dimuat), upsert dengan pemeriksaan versi (menimpa baris lama hanya dengan versi yang lebih baru), delete-insert per periode (hapus lalu isi ulang satu bulan), dan backfill (memuat ulang rentang waktu lama). Keempatnya dipakai di dalam <b>pipeline</b>, yaitu rangkaian langkah otomatis yang memindahkan data dari sumber ke tujuan, biasanya terjadwal.</p>
<p>Semua pola itu harus <b>idempoten</b>. Di bab mengubah data, idempoten berarti dijalankan sekali atau dua kali, hasil akhirnya sama. Di pipeline, artinya lebih luas: proses muat boleh diulang kapan saja, termasuk setelah gagal di tengah jalan atau saat jadwal tidak sengaja jalan dua kali, dan isi tabel tujuan tetap benar. Karena itu, setiap soal build di bab ini memintamu menulis perintah yang sama <b>dua kali</b> berturut-turut. Hasilnya harus sama dengan kalau dijalankan sekali.</p>`,
      examples: [{ sql: "select (select count(*) from app.orders) as pesanan_di_aplikasi,\n       (select count(*) from raw.orders_batch2) as baris_ekstrak_susulan;", note: "Load penuh membaca ulang 12.007 baris setiap kali; load bertahap cukup mengolah 365 baris ekstrak susulan." }],
    },
    {
      title: "Mengenal raw.orders_batch2 sebelum memuatnya",
      html: `<p>Sebelum menulis proses muat, pelajari dulu isi ekstraknya dengan query. Kolomnya sama dengan <code>app.orders</code>, tanpa <code>handled_by</code>. Menurut kamus data, <code>updated_at</code> adalah waktu baris itu terakhir berubah di sistem sumber. Tidak ada kolom yang mencatat kapan ekstrak diambil. Hasil query di bawah:</p>
<ul><li>365 baris dengan 365 nomor pesanan berbeda, jadi tidak ada nomor kembar di dalam ekstrak ini.</li>
<li>75 nomor sudah ada di <code>app.orders</code>. Kolom yang berbeda hanya <code>status</code> dan <code>updated_at</code>: 48 pesanan berubah dari shipped menjadi completed, 12 dari processing menjadi shipped, dan 15 dari completed menjadi returned. Baris seperti ini disebut koreksi: nomornya sama dengan baris yang sudah dimuat, isinya lebih baru.</li>
<li>290 nomor baru (112008 sampai 112297). Sebanyak 250 di antaranya dipesan 1 sampai 7 November 2025.</li>
<li>40 pesanan baru lainnya dipesan 25 sampai 29 Oktober 2025, padahal <code>app.orders</code> sudah berisi pesanan sampai 31 Oktober 2025 pukul 22:57:41. Inilah <b>data terlambat</b> (<i>late-arriving data</i>): tanggal kejadiannya sudah lewat, tetapi barisnya baru datang setelah periode itu dimuat.</li>
<li>Nilai <code>updated_at</code> berkisar dari 1 November 2025 pukul 00:47 sampai 8 November 2025 pukul 00:02, termasuk untuk 115 baris yang tanggal pesanannya Oktober.</li></ul>`,
      examples: [
        { sql: "select o.order_id is not null as sudah_ada,\n       o.status as status_lama, b.status as status_baru,\n       count(*) as baris\nfrom raw.orders_batch2 as b\nleft join app.orders as o on o.order_id = b.order_id\ngroup by o.order_id is not null, o.status, b.status\norder by sudah_ada, status_lama, status_baru;", note: "Baris dengan sudah_ada = true adalah koreksi status. Baris dengan sudah_ada = false adalah pesanan baru, sehingga status_lama-nya NULL." },
        { sql: "select o.order_id is not null as sudah_ada,\n       b.order_ts < '2025-11-01' as dipesan_oktober,\n       count(*) as baris,\n       min(b.order_ts) as pesanan_paling_awal, max(b.order_ts) as pesanan_paling_akhir,\n       min(b.updated_at) as berubah_paling_awal, max(b.updated_at) as berubah_paling_akhir\nfrom raw.orders_batch2 as b\nleft join app.orders as o on o.order_id = b.order_id\ngroup by o.order_id is not null, b.order_ts < '2025-11-01'\norder by sudah_ada, dipesan_oktober;", note: "Baris kedua adalah data terlambat: pesanan baru bertanggal Oktober, tetapi updated_at-nya November." },
      ],
    },
    {
      title: "Tabel-tabel di bab ini",
      html: `<p>Tabel fakta isi pesanan (satu baris per produk di dalam pesanan) butuh baris dari <code>app.order_items</code>, padahal batch2 tidak membawa isi pesanan: tidak ada satu pun baris di <code>app.order_items</code> untuk nomor di atas 112007. Karena itu bab ini memakai tabel fakta sendiri dengan grain satu baris per pesanan, <code>dw.fact_order</code>:</p>
<ul><li><code>order_id</code>: nomor pesanan, kunci utama (degenerate dimension).</li>
<li><code>customer_sk</code>: surrogate key versi pelanggan yang berlaku pada tanggal pesanan, dicari di <code>dw.dim_customer</code> (SCD tipe 2, sama dengan bab membangun dimensi). Kalau tidak ditemukan, diisi -1, yaitu unknown member 'Pelanggan tidak diketahui' yang ditambahkan ke dimensi ini di bab membangun tabel fakta. Baris -1 itu juga ada di <code>dw.dim_customer</code> bab ini.</li>
<li><code>order_date_key</code>: tanggal pesanan berbentuk YYYYMMDD, sama dengan <code>date_key</code> di dimensi tanggal. Kunci ini dihitung langsung dengan <code>to_char(order_ts, 'YYYYMMDD')::integer</code>, tanpa JOIN ke <code>dw.dim_date</code>, karena bentuknya sama dengan <code>date_key</code> dan semua tanggal pesanan di <code>app.orders</code> (1 Januari 2024 sampai 31 Oktober 2025) dan <code>raw.orders_batch2</code> (2 Oktober sampai 7 November 2025) ada di rentang dimensi tanggal, 1 Januari 2024 sampai 31 Desember 2025. Jadi setiap kunci pasti punya pasangan di dimensi tanggal, dan tabel itu tidak perlu dibuat di bab ini.</li>
<li><code>channel</code>, <code>status</code>, <code>shipping_fee</code>: disalin dari sumber.</li>
<li><code>source_updated_at</code>: nilai <code>updated_at</code> dari sumber. Kolom ini menunjukkan versi mana yang sedang tersimpan.</li></ul>
<p>Muatan pertamanya berasal dari <code>app.orders</code>. Tabel <code>etl.load_watermark</code> (skema <code>etl</code> untuk tabel catatan proses muat) menyimpan satu baris per tabel tujuan: <code>table_name</code> dan <code>last_loaded_at</code>. Isinya adalah <code>updated_at</code> terbesar yang sudah masuk, yaitu 31 Oktober 2025 pukul 23:20:33. Semua tabel ini dibuat otomatis sebelum contoh dan soal yang membutuhkannya.</p>`,
      examples: [{ setup: BASE, sql: "select w.table_name, w.last_loaded_at,\n       (select count(*) from dw.fact_order) as pesanan_di_fakta\nfrom etl.load_watermark as w;", note: "Fakta berisi 12.007 pesanan dari app.orders. Watermark menunjuk updated_at terbesar di antaranya." }],
    },
    {
      title: "Jebakan pertama: INSERT biasa dijalankan dua kali",
      html: `<p>INSERT biasa tidak idempoten. Di tabel tanpa primary key, menjalankannya dua kali menggandakan semua baris, tanpa pesan error apa pun. Contoh di bawah memasukkan batch2 dua kali ke tabel tanpa constraint: hasilnya 730 baris untuk 365 nomor pesanan. Semua total di laporan akan menjadi dua kali lipat.</p>
<p>Di tabel dengan primary key, masalahnya muncul lebih awal. Memasukkan batch2 ke <code>dw.fact_order</code> dengan INSERT biasa sudah gagal di percobaan pertama, karena 75 nomor koreksi sudah ada:</p>
<pre class="sql"><code>ERROR: duplicate key value violates unique constraint "fact_order_pkey"</code></pre>
<p>Primary key mencegah baris dobel, tetapi tidak menerapkan koreksinya. Yang dibutuhkan adalah upsert, yang dibahas di bagian berikutnya bersama watermark.</p>`,
      examples: [{ sql: "create schema latihan;\ncreate table latihan.pesanan_masuk as\nselect * from raw.orders_batch2 where false;\n\ninsert into latihan.pesanan_masuk select * from raw.orders_batch2;\ninsert into latihan.pesanan_masuk select * from raw.orders_batch2;\n\nselect count(*) as baris, count(distinct order_id) as nomor_pesanan\nfrom latihan.pesanan_masuk;", note: "<code>where false</code> membuat tabel dengan kolom yang sama tanpa satu baris pun. Dua INSERT yang sama menghasilkan 730 baris untuk 365 nomor." }],
    },
    {
      title: "Watermark: memuat hanya yang baru atau berubah",
      html: `<p><b>Watermark</b> adalah penanda sampai mana data sudah dimuat. Setiap kali dijalankan, proses muat bertahap melakukan empat langkah:</p>
<ol><li>Baca watermark dari <code>etl.load_watermark</code>.</li>
<li>Ambil baris sumber yang waktu perubahannya tidak lebih awal dari watermark.</li>
<li>Muat baris itu ke tabel tujuan dengan upsert: <code>INSERT … ON CONFLICT (order_id) DO UPDATE</code> dari bab mengubah data. Pesanan baru ditambahkan, koreksi menimpa baris lama.</li>
<li>Geser watermark ke waktu perubahan terbesar yang sekarang ada di tabel tujuan.</li></ol>
<p>Urutan langkah 3 dan 4 penting. Kalau watermark digeser lebih dulu lalu langkah 3 gagal, baris itu tidak akan pernah diambil lagi. Di produksi (database yang dipakai sungguhan, bukan latihan), kedua langkah dijalankan dalam satu transaksi.</p>
<p>Kolom mana yang dipakai sebagai watermark? Contoh pertama membandingkan tiga pilihan, masing-masing dengan nilai terbesar di <code>app.orders</code> sebagai watermark:</p>
<ul><li><code>order_ts</code> (tanggal pesanan) hanya meloloskan 250 baris. Sebanyak 115 baris terlewat: 75 koreksi untuk pesanan lama dan 40 data terlambat. Tanggal pesanan tidak berubah saat statusnya berubah, dan data terlambat justru bertanggal lama.</li>
<li><code>order_id</code> meloloskan 290 pesanan baru, termasuk yang terlambat, tetapi tetap melewatkan 75 koreksi.</li>
<li><code>updated_at</code> meloloskan semua 365 baris, karena setiap perubahan, termasuk baris yang terlambat masuk, mendapat waktu perubahan baru.</li></ul>
<p>Jadi watermark sebaiknya memakai waktu perubahan atau waktu ekstrak, bukan tanggal kejadian. Syaratnya, kolom itu benar-benar diisi ulang setiap kali baris berubah. Untuk batch2, kamus data menulis bahwa <code>updated_at</code> adalah waktu baris itu terakhir berubah di sistem sumber; untuk sumber lain, periksa dulu.</p>
<p>Contoh kedua menjalankan pola lengkapnya dua kali. Putaran kedua tidak mengubah apa-apa: watermark sudah 8 November 2025 pukul 00:02, jadi hanya baris dengan waktu itu yang terbaca ulang, dan upsert menimpanya dengan nilai yang sama.</p>`,
      examples: [
        { sql: "select count(*) filter (where order_ts > (select max(order_ts) from app.orders)) as lolos_order_ts,\n       count(*) filter (where order_id > (select max(order_id) from app.orders)) as lolos_order_id,\n       count(*) filter (where updated_at > (select max(updated_at) from app.orders)) as lolos_updated_at\nfrom raw.orders_batch2;", note: "Hanya updated_at yang menangkap koreksi dan data terlambat." },
        { setup: BASE, sql: `-- putaran 1\n${LOAD_WM}\n\n-- putaran 2, perintah yang sama persis\n${LOAD_WM}\n\nselect count(*) as pesanan,\n       count(*) filter (where status = 'returned') as returned,\n       (select last_loaded_at from etl.load_watermark where table_name = 'dw.fact_order') as watermark\nfrom dw.fact_order;`, note: "12.297 pesanan (12.007 lama ditambah 290 baru), dan watermark bergeser ke 8 November 2025 pukul 00:02. Hasilnya sama kalau putaran kedua dihapus." },
      ],
    },
    {
      title: "Memilih > atau >= untuk watermark",
      html: `<p>Di batch2, banyak baris berbagi nilai <code>updated_at</code> yang sama: 37 nilai dipakai oleh lebih dari satu baris, total 98 baris. Contohnya, 5 baris tercatat tepat pada 1 November 2025 pukul 05:00:00.</p>
<p>Misalkan proses muat sebelumnya berhenti dengan watermark 05:00:00, dan salah satu dari lima baris itu baru tersimpan di sumber setelah ekstrak diambil. Dengan syarat <code>updated_at &gt; watermark</code>, baris itu tidak akan pernah terambil, karena waktunya tidak lebih besar dari watermark. Dengan <code>&gt;=</code>, baris pada waktu yang sama dengan watermark selalu dibaca ulang, sehingga tidak ada yang terlewat. Akibatnya, beberapa baris dimuat dua kali. Itu aman hanya kalau pemuatannya upsert, karena INSERT biasa akan menggandakannya.</p>
<p>Pilihan bab ini: <code>&gt;=</code> ditambah upsert. Waktu yang sama makin sering muncul kalau sumbernya mencatat waktu dengan pembulatan, seperti batch2 yang hanya sampai menit. Tipe <code>timestamp</code> di PostgreSQL sendiri menyimpan waktu sampai satu mikrodetik (sepersejuta detik).</p>`,
      examples: [{ sql: "select count(*) filter (where updated_at > timestamp '2025-11-01 05:00:00') as pakai_lebih_besar,\n       count(*) filter (where updated_at >= timestamp '2025-11-01 05:00:00') as pakai_lebih_besar_sama,\n       count(*) filter (where updated_at = timestamp '2025-11-01 05:00:00') as tepat_di_watermark\nfrom raw.orders_batch2;", note: "Selisih dua kolom pertama adalah 5 baris yang waktunya sama persis dengan watermark." }],
    },
    {
      title: "Koreksi: hanya timpa dengan versi yang lebih baru",
      html: `<p>Upsert biasa selalu menimpa baris lama. Itu berbahaya kalau sumber mengirim ulang versi lama, misalnya ekstrak yang diulang dari cadangan. Status returned bisa tertimpa lagi oleh completed. Pasang pemeriksaan versi: timpa hanya kalau waktu perubahan sumber lebih baru dari <code>source_updated_at</code> yang tersimpan.</p>
<ul><li>Dengan MERGE: <code>when matched and s.updated_at &gt; t.source_updated_at then update …</code>. Baris yang syaratnya tidak benar dilewati.</li>
<li>Dengan ON CONFLICT: <code>do update set … where dw.fact_order.source_updated_at &lt; excluded.source_updated_at</code>. Menurut dokumentasi PostgreSQL, hanya baris yang syarat WHERE-nya benar yang diubah.</li></ul>
<p>Jebakan kedua adalah <b>baris koreksi yang punya nomor sama di satu kiriman</b>. Kalau satu pesanan berubah dua kali sebelum ekstrak diambil, ekstraknya bisa membawa dua baris bernomor sama. MERGE dan ON CONFLICT DO UPDATE sama-sama menolaknya:</p>
<pre class="sql"><code>ERROR: MERGE command cannot affect row a second time</code></pre>
<p>Solusinya, ambil satu versi terbaru per nomor dulu dengan <code>row_number() over (partition by order_id order by updated_at desc)</code>, lalu pakai hanya baris bernomor urut 1.</p>
<p>Contoh di bawah memakai <code>raw.orders_batch3</code>, kiriman ketiga yang dibuat khusus untuk bab ini (bukan bagian data TokoKita), dan fakta yang sudah berisi batch2. Isinya 44 baris: 12 pesanan lama yang di batch2 berubah dari processing menjadi shipped, masing-masing dengan dua versi (completed sehari kemudian, lalu returned tiga hari kemudian); 15 salinan versi lama (completed) dari pesanan yang di batch2 sudah returned; dan 5 pesanan baru, 112298 sampai 112302. Hasilnya: 12 pesanan diubah menjadi returned, 5 pesanan ditambahkan, dan 15 salinan lama dilewati.</p>`,
      examples: [{ setup: BATCH3_SETUP, sql: `with hasil as (\n  ${MERGE_B3.replace(/;$/, "").replace(/\n/g, "\n  ")}\n  returning merge_action() as tindakan\n)\nselect tindakan, count(*) as baris\nfrom hasil\ngroup by tindakan\norder by tindakan;`, note: "Tidak ada baris DELETE, dan 15 salinan lama tidak muncul sama sekali karena tidak ada tindakan untuknya." }],
    },
    {
      title: "Urutan: dimensi dulu, baru fakta",
      html: `<p>Proses muat fakta mencari <code>customer_sk</code> di dimensi. Kalau fakta dimuat sebelum dimensi diperbarui, pelanggan baru belum punya baris di dimensi. JOIN biasa membuang pesanannya, dan LEFT JOIN dengan COALESCE memberinya kunci -1, unknown member pelanggan yang dibuat di bab membangun tabel fakta. Pesanan itu lalu tercatat sebagai milik pelanggan tidak diketahui, sampai dimuat ulang.</p>
<p>Contoh di bawah meniru keadaan terburuk: dimensi pelanggan masih kosong saat batch2 dimuat. Semua 365 baris mendapat -1. Yang 75 bahkan merusak baris lama: kunci pelanggan yang tadinya benar ditimpa -1 oleh upsert. Di pipeline, jadwalkan langkah dimensi sebelum langkah fakta, dan jalankan langkah fakta hanya kalau langkah dimensi berhasil.</p>`,
      examples: [{ setup: BASE, sql: `delete from dw.dim_customer;  -- meniru dimensi yang belum dimuat\n\n${LOAD_WM}\n\nselect count(*) filter (where customer_sk = -1) as pesanan_tanpa_pelanggan\nfrom dw.fact_order;`, note: "Di setup, dimensi sudah terisi dan semua 12.007 pesanan lama punya kunci pelanggan. Setelah dimensi dikosongkan, 365 pesanan mendapat -1." }],
    },
    {
      title: "Delete-insert: mengisi ulang satu periode",
      html: `<p>Mart <code>mart.orders_daily</code> berisi jumlah pesanan (<code>order_count</code>) dan total ongkos kirim (<code>shipping_fee_total</code>) per tanggal pesanan (<code>order_date_key</code>) dan status, dengan primary key pada tanggal dan status. Laporan Oktober dibuat dari fakta sebelum batch2 masuk: 590 pesanan. Setelah batch2, fakta berisi 630 pesanan Oktober, dan status 75 di antaranya berubah. Inilah jebakan data terlambat: data jatuh ke periode yang sudah dilaporkan, sehingga laporan itu harus diperbarui, bukan hanya November yang ditambahkan.</p>
<p><b>Delete-insert</b> mengisi ulang satu periode: hapus semua baris Oktober di mart, lalu isi lagi dari fakta. Pola ini idempoten, karena putaran kedua menghapus persis apa yang dimasukkan putaran pertama. Upsert tidak cukup di sini, karena ada kombinasi yang harus hilang. Misalnya, 13 pesanan processing di Oktober tersebar di 2 tanggal. Setelah batch2, tinggal 1 pesanan processing di 1 tanggal, jadi satu baris mart harus hilang, padahal upsert tidak pernah menghapus baris.</p>
<p>Di produksi, DELETE dan INSERT wajib berada di satu transaksi:</p>
<pre class="sql"><code>begin;
delete from mart.orders_daily where order_date_key between 20251001 and 20251031;
insert into mart.orders_daily (…) select … where order_date_key between 20251001 and 20251031 group by …;
commit;</code></pre>
<p>Tanpa transaksi, orang yang membuka laporan di antara kedua perintah melihat Oktober kosong, dan kalau INSERT gagal, Oktober tetap kosong. Di dalam transaksi, menurut dokumentasi PostgreSQL, perubahan yang belum di-COMMIT tidak terlihat oleh transaksi lain, lalu terlihat bersamaan saat COMMIT. Kotak di atas hanya untuk dibaca; mesin latihan sudah membungkus setiap jawaban dalam transaksi.</p>`,
      examples: [{ setup: MART_STALE, sql: `-- putaran 1\n${REFRESH_OCT}\n\n-- putaran 2\n${REFRESH_OCT}\n\nselect status, sum(order_count) as pesanan_oktober, count(*) as baris_mart\nfrom mart.orders_daily\nwhere order_date_key between 20251001 and 20251031\ngroup by status\norder by status;`, note: "Di setup, mart dibuat sebelum batch2 masuk ke fakta. Setelah delete-insert, Oktober memakai angka terbaru: 630 pesanan, dan processing tinggal 1." }],
    },
    {
      title: "Backfill: memuat ulang rentang lama",
      html: `<p><b>Backfill</b> adalah memuat ulang data untuk rentang waktu lama, misalnya karena ada data terlambat, karena aturan pemuatan baru saja diperbaiki, atau karena tabel baru perlu diisi riwayatnya. Bedanya dengan load bertahap rutin: rentangnya ditentukan dengan tanggal, bukan dengan watermark.</p>
<p>Contoh: fakta baru berisi muatan pertama dari <code>app.orders</code>, dan kita ingin memperbaiki Oktober 2025 saja. Sumber kebenarannya gabungan <code>app.orders</code> dan batch2. Untuk setiap pesanan bertanggal Oktober, ambil versi dengan <code>updated_at</code> terbesar memakai ROW_NUMBER, lalu delete-insert rentang Oktober di fakta. Hasilnya 630 pesanan Oktober tanpa baris dobel, dan menjalankannya dua kali memberi hasil yang sama.</p>
<p>Backfill tidak mengubah watermark. Proses rutin berikutnya tetap membaca batch2 mulai 31 Oktober 2025 pukul 23:20:33, termasuk 115 baris Oktober yang baru saja dimuat. Itu aman, karena proses rutinnya upsert. Setelah backfill fakta, jangan lupa delete-insert periode yang sama di mart.</p>`,
      examples: [{ setup: BASE, sql: `-- putaran 1\n${BACKFILL_OCT}\n\n-- putaran 2\n${BACKFILL_OCT}\n\nselect count(*) filter (where order_date_key between 20251001 and 20251031) as pesanan_oktober,\n       count(*) filter (where order_date_key >= 20251101) as pesanan_november,\n       (select last_loaded_at from etl.load_watermark where table_name = 'dw.fact_order') as watermark\nfrom dw.fact_order;`, note: "Pesanan November tidak ikut, karena di luar rentang backfill. Watermark tetap 31 Oktober 2025 pukul 23:20:33." }],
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
