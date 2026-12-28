// Bagian cloud: Snowflake dan BigQuery.
// Klaim tentang Snowflake dan BigQuery dibaca di dokumentasi resmi pada 28 Desember 2026; sumber per klaim: docs/riset/2026-12-28-sumber-cloud-10.md.
import { drills } from "./soal/cloud-10.js";

// Tiga pesanan dari delapan pesanan Sabtu itu, disusun sebagai satu kolom JSON.
const JSON_PESANAN = `create temp table mentah as
select jsonb_build_object(
         'order_id', o.order_id,
         'pelanggan', jsonb_build_object('kota', ci.city_name),
         'barang', (select jsonb_agg(jsonb_build_object('sku', p.sku, 'qty', i.qty, 'harga', i.unit_price) order by i.line_no)
                    from app.order_items i join app.products p using (product_id)
                    where i.order_id = o.order_id)) as data
from app.orders o
join app.customers c using (customer_id)
join app.cities ci using (city_id)
where o.order_id in (104487, 104490, 104491);`;

// Barang disimpan di dalam baris pesanannya sebagai tiga daftar sejajar.
const BERSARANG = `create temp table pesanan_bersarang as
select o.order_id,
       array_agg(p.product_name order by i.line_no) filter (where i.line_no is not null) as nama,
       array_agg(i.qty order by i.line_no) filter (where i.line_no is not null) as qty
from app.orders o
left join app.order_items i on i.order_id = o.order_id
left join app.products p on p.product_id = i.product_id
where o.order_id in (104487, 104490)
group by o.order_id;
insert into pesanan_bersarang values (999999, null, null);`;

export default {
  id: "cloud-10",
  part: "cloud",
  title: "Snowflake dan BigQuery",
  topik: "virtual warehouse, credit, stage, COPY INTO, Snowpipe, stream, task, dynamic table, VARIANT, QUALIFY, micro-partition, Time Travel, clone, masking policy, slot, dry run, partisi, UNNEST",
  lead: "Dua rekan TokoKita menyimpan datanya di dua gudang data yang belum kamu kenal: Snowflake dan BigQuery. Di akhir bab kamu bisa memuat data, mengolahnya, membatasi biayanya, dan menjelaskan bedanya waktu wawancara.",
  pembuka: "<p>Pertanyaan bisnisnya satu dan sama untuk dua cerita: <b>kategori barang mana yang paling besar penjualannya pada September 2024?</b> Cerita pertama di Snowflake, milik distributor TokoKita di Inggris. Cerita kedua di BigQuery, milik tim pemasaran. Keduanya tidak bisa dijalankan di browser. Kode Snowflake dan BigQuery di bab ini untuk dibaca, lalu gagasan yang sama dicoba dengan PostgreSQL yang jalan di sini, atas data TokoKita. Kalau ingin mencoba aslinya: Snowflake punya akun percobaan 30 hari tanpa informasi pembayaran, dan BigQuery punya sandbox tanpa akun penagihan.</p>",
  minutes: 170,
  goals: [
    "Menjelaskan tiga lapisan Snowflake dan menghitung credit sebuah virtual warehouse dengan auto-suspend yang berbeda.",
    "Memuat berkas dengan stage, file format, COPY INTO, dan Snowpipe, lalu mengolah barisnya yang baru dengan stream, task, atau dynamic table.",
    "Membaca kolom VARIANT dengan FLATTEN dan menyaring hasil window dengan QUALIFY.",
    "Menjelaskan micro-partition, clustering key, dan result cache saat ditanya kenapa sebuah query cepat atau lambat.",
    "Memulihkan data dengan Time Travel dan membuat salinan uji dengan zero-copy clone.",
    "Mengatur role, masking policy, row access policy, dan resource monitor.",
    "Memilih antara slot dan on-demand di BigQuery dan memperkirakan biaya query dengan dry run.",
    "Menulis tabel berpartisi dan ber-cluster, membuka STRUCT dan ARRAY dengan UNNEST, dan menjadwalkan query.",
  ],
  terms: [
    { term: "virtual warehouse", def: "Sekumpulan mesin hitung di Snowflake yang menjalankan query dan pemuatan data. Berbeda dari gudang data: warehouse di sini tidak menyimpan data." },
    { term: "micro-partition", def: "Potongan berkas kolumnar tempat Snowflake menyimpan isi tabel, masing-masing 50 sampai 500 MB sebelum dimampatkan, dengan catatan nilai terkecil dan terbesar tiap kolom." },
    { term: "stage", def: "Tempat berkas diparkir sebelum dimuat ke tabel Snowflake, di dalam Snowflake atau di penyimpanan cloud milikmu." },
    { term: "Snowpipe", def: "Layanan Snowflake yang memuat berkas segera setelah berkas itu tiba di stage, tanpa virtual warehouse milikmu." },
    { term: "Time Travel", def: "Kemampuan Snowflake dan BigQuery membaca isi tabel seperti pada waktu lampau, selama masih dalam masa simpan." },
    { term: "zero-copy clone", def: "Salinan tabel, skema, atau database yang dibuat tanpa menyalin berkas datanya; berkas baru baru ditulis saat salah satu berubah." },
    { term: "slot", def: "Satuan tenaga hitung BigQuery. BigQuery membagi slot ke query yang sedang berjalan." },
    { term: "dry run", def: "Meminta BigQuery memeriksa query dan memperkirakan byte yang akan dibaca, tanpa menjalankannya dan tanpa biaya." },
  ],
  introduces: [],
  sections: [
    {
      title: "Satu pertanyaan, dua gudang milik orang lain",
      topik: "penyimpanan, virtual warehouse, cloud services",
      isi: [
        `<blockquote class="tiket" lang="en"><b>UK distributor, email</b><p>Which product categories sold best in September 2024? Our data lives in Snowflake. You will get a read-only login.</p></blockquote>
<p><i>Sold best</i> di sini berarti nilai penjualan, dan hanya pesanan yang selesai. Sebelum menyentuh Snowflake, jawab dulu di PostgreSQL supaya kamu punya angka pembanding.</p>`,
        { sql: "select c.category_name, sum(i.qty * i.unit_price - i.discount) as penjualan\nfrom app.orders o\njoin app.order_items i using (order_id)\njoin app.products p using (product_id)\njoin app.categories c using (category_id)\nwhere o.status = 'completed'\n  and o.order_ts >= '2024-09-01' and o.order_ts < '2024-10-01'\ngroup by c.category_name\norder by penjualan desc\nlimit 5;",
          note: "Speaker di urutan pertama dengan 48.950.500, disusul Buku 34.074.400. SQL seperti ini hampir bisa dipindahkan apa adanya ke Snowflake." },
        `<p>Yang berbeda adalah apa yang ada di balik query. Snowflake menyusun dirinya dalam tiga lapisan yang terpisah.</p>
<div class="tw"><table class="t"><tr><th>Lapisan</th><th>Isinya</th><th>Yang kamu atur</th></tr>
<tr><td>Penyimpanan</td><td>Tabelmu, disimpan sebagai berkas kolumnar yang dimampatkan di penyimpanan cloud</td><td>Hampir tidak ada, Snowflake yang mengatur berkasnya</td></tr>
<tr><td>Komputasi</td><td><b>Virtual warehouse</b>: sekumpulan mesin yang menjalankan query dan pemuatan data</td><td>Ukuran dan kapan menyala</td></tr>
<tr><td><b>Cloud services</b></td><td>Lapisan pengatur: memeriksa login dan hak akses, menyimpan catatan tentang tabel, membaca dan mengoptimalkan query</td><td>Tidak ada, berjalan sendiri</td></tr></table></div>
<p>Perhatikan katanya. Di <a href="#cloud-02">bab Fabric</a>, Warehouse adalah tempat menyimpan tabel. Di Snowflake, <i>virtual warehouse</i> (sering disingkat warehouse) adalah <b>mesin hitung</b> yang tidak menyimpan tabel. Mematikannya tidak menghapus data.</p>
<p>Setiap virtual warehouse berdiri sendiri dan tidak berbagi mesin dengan warehouse lain. Tim pemuat data dan tim laporan bisa membaca tabel yang sama lewat dua warehouse, sehingga pemuatan yang berat tidak memperlambat laporan. Sesi yang baru dibuka belum tentu punya warehouse; kamu memilihnya dengan <code>USE WAREHOUSE nama</code>.</p>`,
      ],
      cek: {
        q: "Pemuatan data malam yang berat membuat laporan pagi distributor lambat, karena keduanya memakai satu warehouse. Langkah apa yang paling langsung?",
        opsi: [
          { t: "Beri pemuatan data warehouse sendiri", benar: true, kenapa: "Dua warehouse tidak berbagi mesin, tetapi tetap membaca tabel yang sama di lapisan penyimpanan." },
          { t: "Salin tabel ke database khusus laporan", kenapa: "Salinan menambah penyimpanan dan pekerjaan sinkron, padahal yang diperebutkan adalah mesin, bukan tabel." },
          { t: "Perbesar lapisan cloud services", kenapa: "Cloud services tidak diatur ukurannya, dan bukan lapisan yang menjalankan query." },
        ],
      },
      latihan: ["cloud-10-01"],
    },
    {
      title: "Warehouse menyala semalaman. Siapa yang bayar?",
      topik: "ukuran warehouse, AUTO_SUSPEND, AUTO_RESUME, credit, multi-cluster",
      isi: [
        `<p>Snowflake menagih komputasi dalam <b>credit</b>, satuan pemakaian. Warehouse memakan credit selama menyala, dipakai atau tidak. Harga satu credit dalam uang tergantung paket dan region, jadi tanyakan atau baca di halaman harga resmi. Untuk warehouse generasi pertama (Gen1), kecepatan makan credit berlipat dua setiap naik ukuran:</p>
<div class="tw"><table class="t"><tr><th>Ukuran</th><th>X-Small</th><th>Small</th><th>Medium</th><th>Large</th><th>X-Large</th></tr>
<tr><td>Credit per jam</td><td>1</td><td>2</td><td>4</td><td>8</td><td>16</td></tr></table></div>
<p>Urutannya berlanjut sampai 6X-Large dengan 512 credit per jam. Generasi kedua (Gen2), yang memakai mesin lebih baru, punya angka sendiri di tabel tarif resmi Snowflake. Penagihannya per detik, dengan minimal 60 detik setiap kali warehouse dinyalakan.</p>`,
        { lang: "file", filename: "warehouse.sql", code: "CREATE WAREHOUSE wh_laporan\n  WAREHOUSE_SIZE = 'XSMALL'\n  GENERATION = '1'           -- supaya sama dengan tabel tarif di atas\n  AUTO_SUSPEND = 60          -- detik menganggur sebelum mati\n  AUTO_RESUME = TRUE         -- menyala sendiri saat ada query\n  INITIALLY_SUSPENDED = TRUE;", note: "Contoh untuk dibaca. Kalau tidak ditulis, ukurannya X-Small, <code>AUTO_SUSPEND</code> 600 detik (10 menit), <code>AUTO_RESUME</code> TRUE, dan generasinya Gen2 (kecuali di region yang belum menyediakannya). <code>AUTO_SUSPEND = 0</code> atau NULL berarti tidak pernah mati sendiri." },
        `<p>Apa arti angka 600 itu? Bayangkan dashboard distributor menjalankan satu query 20 detik setiap setengah jam, 20 kali sehari. Jedanya lebih panjang daripada masa tunggu, jadi setiap query menyalakan warehouse, bekerja 20 detik, lalu menunggu sampai mati. Hitung per hari:</p>`,
        { sql: "select tunda_detik,\n       20 * (20 + tunda_detik) as detik_menyala,\n       round(20 * greatest(20 + tunda_detik, 60) / 3600.0, 3) as credit_xsmall\nfrom (values (600), (60)) as v(tunda_detik)\norder by tunda_detik desc;",
          tebak: "Kerjanya sama persis, 20 query. Berapa kali lipat selisih credit antara tunggu 600 detik dan 60 detik?",
          note: "3,444 credit lawan 0,444 credit per hari, hampir delapan kali lipat. Ini hitungan sederhana: Snowflake memeriksa warehouse yang menganggur kira-kira setiap 30 detik, jadi waktu matinya tidak tepat ke detik." },
        `<p>Kenapa tidak selalu 60 detik atau lebih pendek? Setiap penyalaan kena minimal 60 detik, dan warehouse yang mati kehilangan data yang sempat disimpannya di disk lokal. Untuk query yang datang beruntun, masa tunggu yang sedikit lebih panjang bisa lebih hemat.</p>
<p>Dua cara membesarkan menjawab masalah berbeda. <b>Ukuran lebih besar</b> membantu satu query berat. <b>Multi-cluster</b> (beberapa cluster dalam satu warehouse, fitur paket Enterprise ke atas) membantu kalau banyak orang antre: <code>MAX_CLUSTER_COUNT = 3</code> membiarkan Snowflake menambah cluster saat antrean muncul. Kebijakan bawaannya, <code>SCALING_POLICY = 'STANDARD'</code>, mendahulukan hilangnya antrean; <code>'ECONOMY'</code> mendahulukan hemat credit.</p>`,
      ],
      cek: {
        q: "Lima puluh analis membuka dashboard bersamaan setiap jam 9. Tiap query hanya 3 detik kalau sendirian, tetapi sekarang antre lama. Apa yang paling tepat? (Paket akunnya Enterprise.)",
        opsi: [
          { t: "Naikkan MAX_CLUSTER_COUNT", benar: true, kenapa: "Masalahnya banyak query sekaligus. Cluster tambahan melayani antrean, dan dimatikan lagi saat sepi." },
          { t: "Naikkan ukuran menjadi X-Large", kenapa: "Ukuran membantu query yang berat. Query 3 detik tidak berat, hanya terlalu banyak." },
          { t: "Set AUTO_SUSPEND menjadi NULL", kenapa: "Warehouse jadi tidak pernah mati dan terus memakan credit, sementara antrean jam 9 tetap ada." },
        ],
      },
      latihan: ["cloud-10-02", "cloud-10-03"],
    },
    {
      title: "Berkas CSV pesanan sudah ada. Bagaimana masuk ke tabel?",
      topik: "stage, PUT, file format, COPY INTO, ON_ERROR, VALIDATION_MODE",
      isi: [
        `<p>Distributor mengirim berkas pesanan setiap malam. Berkas tidak langsung masuk ke tabel. Ia diparkir dulu di <b>stage</b>. Ada empat macam: stage milik pengguna (<code>@~</code>), stage milik sebuah tabel (<code>@%pesanan</code>), stage bernama di dalam Snowflake, dan stage <i>external</i> yang menunjuk ke penyimpanan cloud milikmu (S3, Azure, atau Google Cloud Storage).</p>
<p>Bentuk berkasnya (pemisah, baris judul, kompresi) disimpan sebagai <b>file format</b> supaya tidak ditulis berulang. <code>PUT</code> mengunggah berkas dari laptop ke stage. Perintah itu dijalankan lewat Snowflake CLI atau SnowSQL (dua program baris perintah dari Snowflake), atau lewat driver (pustaka penghubung, misalnya untuk Python). <code>COPY INTO</code> memuat isinya ke tabel dan membutuhkan warehouse.</p>`,
        { lang: "file", filename: "muat.sql", code: "CREATE FILE FORMAT format_csv\n  TYPE = CSV\n  SKIP_HEADER = 1\n  FIELD_OPTIONALLY_ENCLOSED_BY = '\"';\n\nCREATE STAGE stg_pesanan FILE_FORMAT = format_csv;\n\nPUT file:///data/pesanan_20240921.csv @stg_pesanan;\n\nCOPY INTO pesanan\n  FROM @stg_pesanan\n  ON_ERROR = 'ABORT_STATEMENT';", note: "Contoh untuk dibaca. <code>TYPE</code> bawaan file format adalah CSV, dan <code>SKIP_HEADER</code> bawaannya 0, jadi baris judul ikut dimuat kalau tidak diatur. Selain CSV ada JSON, Avro, ORC, Parquet, dan XML." },
        `<h3>Menjalankan COPY dua kali tidak menggandakan data</h3>
<p>Untuk setiap tabel, Snowflake mencatat berkas yang sudah dimuat selama 64 hari. <code>COPY INTO</code> berikutnya melewati berkas itu. Padanannya di PostgreSQL: tabel riwayat yang kamu periksa sendiri. Dua berkas ada di stage, satu sudah pernah dimuat:</p>`,
        { sql: "select s.berkas, s.order_id, s.ongkir\nfrom di_stage s\nwhere not exists (select 1 from riwayat_muat r where r.berkas = s.berkas)\norder by s.order_id;",
          setup: "create temp table di_stage (berkas text, order_id int, ongkir numeric);\ninsert into di_stage values ('pesanan_a.csv', 104487, 12000), ('pesanan_a.csv', 104488, 9000), ('pesanan_b.csv', 104489, 15000);\ncreate temp table riwayat_muat (berkas text);\ninsert into riwayat_muat values ('pesanan_a.csv');",
          note: "Hanya baris dari <code>pesanan_b.csv</code> yang akan dimuat. Di Snowflake, <code>FORCE = TRUE</code> mematikan pemeriksaan ini dan bisa menggandakan baris." },
        `<h3>Kalau ada baris rusak</h3>
<p><code>ON_ERROR</code> menentukan nasib muatan. Bawaan untuk <code>COPY INTO</code> adalah <code>ABORT_STATEMENT</code>: satu baris rusak membatalkan semuanya. <code>CONTINUE</code> memuat baris yang baik, <code>SKIP_FILE</code> membuang seluruh berkas yang bermasalah. Sebelum memuat, <code>VALIDATION_MODE = 'RETURN_ERRORS'</code> menjalankan pemeriksaan saja dan mengembalikan daftar errornya. Meniru pemeriksaan itu untuk harga pemasok:</p>`,
        { sql: "select count(*) as baris,\n       count(*) filter (where price_text !~ '^[0-9]+$') as bukan_angka\nfrom raw.supplier_price_upload\nwhere price_text <> '';",
          note: "Dari 60 harga yang terisi, 50 tidak bisa dibaca sebagai angka apa adanya (misalnya <code>Rp 63.900</code>). Kalau kolom tujuan bertipe angka, <code>COPY</code> dengan bawaan <code>ABORT_STATEMENT</code> tidak memuat satu baris pun." },
      ],
      cek: {
        q: "Skripmu gagal di tengah jalan sesudah COPY INTO berhasil, lalu kamu menjalankan seluruh skrip lagi seminggu kemudian tanpa mengubah berkas di stage. Dengan pengaturan bawaan, apa yang terjadi pada COPY?",
        opsi: [
          { t: "Berkas yang sudah dimuat dilewati", benar: true, kenapa: "Riwayat muat tabel disimpan 64 hari, dan FORCE bawaannya FALSE." },
          { t: "Semua baris masuk untuk kedua kalinya", kenapa: "Itu terjadi kalau FORCE = TRUE ditulis. Kalau riwayat 64 harinya sudah habis, Snowflake bawaannya melewati berkas yang tidak pasti, bukan memuatnya lagi." },
          { t: "COPY berhenti dengan error baris ganda", kenapa: "COPY tidak memeriksa keunikan baris; ia melewati berkas yang namanya sudah tercatat." },
        ],
      },
      latihan: ["cloud-10-04", "cloud-10-05"],
    },
    {
      title: "Berkas datang tiap beberapa menit. Siapa yang menjalankan COPY?",
      topik: "Snowpipe, pipe, AUTO_INGEST",
      isi: [
        `<p>Sekarang gudang distributor mengirim berkas kecil sepanjang hari. Menjadwalkan <code>COPY</code> tiap menit berarti menyalakan warehouse tiap menit. <b>Snowpipe</b> membalik urutannya: berkas yang tiba memicu pemuatan, dan mesinnya disediakan Snowflake (<i>serverless</i>, kamu tidak memilih warehouse).</p>`,
        { lang: "file", filename: "pipe.sql", code: "CREATE PIPE pipa_pesanan\n  AUTO_INGEST = TRUE\n  AS\n  COPY INTO pesanan\n  FROM @stg_gudang\n  FILE_FORMAT = (TYPE = 'CSV' SKIP_HEADER = 1);", note: "Contoh untuk dibaca. <b>Pipe</b> adalah objek yang menyimpan satu perintah COPY. <code>AUTO_INGEST = TRUE</code> (bawaannya FALSE) membuat pipe mendengar pemberitahuan dari penyimpanan cloud. Tanpa itu, aplikasimu yang harus memanggil REST API Snowpipe. <code>stg_gudang</code> di sini stage external." },
        `<div class="tw"><table class="t"><tr><th></th><th>COPY INTO terjadwal</th><th>Snowpipe</th></tr>
<tr><td>Mesin</td><td>Warehouse milikmu</td><td>Disediakan Snowflake</td></tr>
<tr><td>Dibayar menurut</td><td>Lama warehouse menyala</td><td>Jumlah GB yang dimuat</td></tr>
<tr><td>Bawaan saat ada baris rusak</td><td><code>ABORT_STATEMENT</code></td><td><code>SKIP_FILE</code></td></tr>
<tr><td>Ingatan berkas yang sudah dimuat</td><td>64 hari, di tabel tujuan</td><td>14 hari, di pipe</td></tr></table></div>
<p>Pemuatan biasanya terjadi sekitar satu menit setelah Snowpipe tahu ada berkas, tanpa jaminan. Urutan berkas juga tidak dijamin. Dua hal yang sering menjebak: pipe yang baru dibuat hanya memuat berkas yang datang setelah pemberitahuannya terpasang (yang lama diisi susulan dengan <code>ALTER PIPE ... REFRESH</code>), dan berkas dengan nama yang sama diabaikan walau isinya sudah berubah. Di dalam pipe, transformasinya juga terbatas: tidak boleh ada <code>WHERE</code>, join, atau <code>GROUP BY</code>.</p>`,
        { sql: "select a.berkas, a.isi,\n       case when exists (select 1 from riwayat_pipe r where r.berkas = a.berkas)\n            then 'diabaikan' else 'dimuat' end as nasib\nfrom berkas_tiba a\norder by a.berkas, a.isi;",
          setup: "create temp table riwayat_pipe (berkas text);\ninsert into riwayat_pipe values ('g_0900.csv');\ncreate temp table berkas_tiba (berkas text, isi text);\ninsert into berkas_tiba values ('g_0900.csv', 'isi sudah diperbaiki'), ('g_0905.csv', 'pesanan baru');",
          note: "Tiruan aturan nama berkas. Berkas perbaikan dengan nama lama diabaikan, jadi minta pengirim memberi nama baru." },
      ],
      cek: {
        q: "Pengirim memperbaiki isi berkas lalu mengunggahnya lagi dengan nama yang sama, dua hari setelah berkas pertama dimuat Snowpipe. Apa akibatnya?",
        opsi: [
          { t: "Pipe mengabaikan berkas perbaikan itu", benar: true, kenapa: "Pipe mengingat nama berkas selama 14 hari, jadi isi baru dengan nama lama tidak dimuat." },
          { t: "Baris lama otomatis diganti baris baru", kenapa: "Pipe hanya menambah lewat COPY. Ia tidak menghapus atau mengganti baris." },
          { t: "Seluruh isinya dimuat lagi dan menjadi ganda", kenapa: "Penggandaan dicegah oleh ingatan nama berkas, bukan diizinkan." },
        ],
      },
      latihan: ["cloud-10-06"],
    },
    {
      title: "Hanya baris baru yang perlu diolah",
      topik: "stream, task, METADATA$ACTION, serverless task, AFTER",
      isi: [
        `<p>Tabel <code>pesanan</code> terus bertambah dan status berubah. Membaca seluruh tabel setiap jam untuk mengolah segelintir perubahan itu boros. <b>Stream</b> menjawab pertanyaan "apa yang berubah sejak terakhir kali dibaca". Stream tidak menyimpan salinan data, hanya sebuah penanda posisi di riwayat tabel.</p>
<p>Stream menambah tiga kolom: <code>METADATA$ACTION</code> (INSERT atau DELETE), <code>METADATA$ISUPDATE</code> (TRUE kalau pasangan itu berasal dari UPDATE), dan <code>METADATA$ROW_ID</code>. Perubahan status muncul sebagai dua baris: DELETE isi lama dan INSERT isi baru. Lihat tiruannya: pesanan 104494 baru masuk, dan 104488 berubah dari <code>completed</code> menjadi <code>returned</code>.</p>`,
        { sql: "with hapus as (select * from lama except select * from baru),\n     tambah as (select * from baru except select * from lama)\nselect 'DELETE' as aksi, order_id in (select order_id from tambah) as isupdate, order_id, status from hapus\nunion all\nselect 'INSERT', order_id in (select order_id from hapus), order_id, status from tambah\norder by order_id, aksi;",
          setup: "create temp table lama (order_id int, status text);\ninsert into lama values (104487, 'completed'), (104488, 'completed');\ncreate temp table baru (order_id int, status text);\ninsert into baru values (104487, 'completed'), (104488, 'returned'), (104494, 'returned');",
          note: "104487 tidak berubah, jadi tidak muncul. 104488 muncul dua kali dengan isupdate benar. Stream Snowflake mencatat posisi, bukan membandingkan dua tabel, tetapi bentuk hasilnya seperti ini." },
        `<p>Penanda posisi baru maju kalau stream dipakai di dalam perintah yang mengubah data (misalnya <code>INSERT ... SELECT</code> dari stream). <code>SELECT</code> saja tidak memajukannya. Stream yang terlalu lama tidak dipakai bisa <i>stale</i> (basi): posisinya sudah keluar dari masa simpan riwayat tabel, dan stream itu harus dibuat ulang. <code>APPEND_ONLY = TRUE</code> membuat stream hanya melacak INSERT.</p>
<p>Yang menjalankan pengolahan itu <b>task</b>, perintah SQL terjadwal.</p>`,
        { lang: "file", filename: "stream_task.sql", code: "CREATE STREAM st_pesanan ON TABLE pesanan;\n\nCREATE TASK t_olah\n  WAREHOUSE = wh_laporan\n  SCHEDULE = '5 MINUTES'\n  WHEN SYSTEM$STREAM_HAS_DATA('st_pesanan')\n  AS\n  INSERT INTO log_status\n  SELECT order_id, status, METADATA$ACTION FROM st_pesanan;\n\nALTER TASK t_olah RESUME;", note: "Contoh untuk dibaca. <code>WHEN</code> membuat task melewati giliran kalau stream kosong. Task baru selalu <b>suspended</b> (berhenti) sampai di-<code>RESUME</code>; ini penyebab paling sering \"task-ku tidak jalan\"." },
        `<p><code>SCHEDULE</code> menerima selang waktu atau <code>'USING CRON 0 2 * * * Europe/London'</code>. <code>AFTER t_olah</code> membuat task lain jalan sesudahnya, sehingga terbentuk rantai. Tanpa <code>WAREHOUSE</code>, task menjadi <i>serverless</i>: Snowflake yang memilih ukurannya dan menagih lama kerjanya. Percobaan ulang otomatis mati secara bawaan (<code>TASK_AUTO_RETRY_ATTEMPTS = 0</code>), dan task dihentikan setelah 10 kegagalan beruntun (<code>SUSPEND_TASK_AFTER_NUM_FAILURES</code>).</p>`,
      ],
      cek: {
        q: "Kamu menjalankan <code>SELECT * FROM st_pesanan</code> untuk melihat isinya, lalu task berjalan lima menit kemudian. Apa yang diterima task?",
        opsi: [
          { t: "Perubahan yang sama seperti yang kamu lihat", benar: true, kenapa: "SELECT tidak memajukan penanda posisi. Hanya perintah yang mengubah data yang memajukannya." },
          { t: "Kosong, karena baris sudah kamu baca", kenapa: "Stream bukan antrean yang habis saat dibaca. Penandanya tetap di tempat setelah SELECT." },
          { t: "Seluruh isi tabel pesanan dari awal", kenapa: "Stream hanya memberi perubahan sejak posisinya, bukan isi tabel penuh." },
        ],
      },
      latihan: ["cloud-10-07"],
    },
    {
      title: "Haruskah menulis stream dan task sendiri?",
      topik: "dynamic table, TARGET_LAG",
      isi: [
        `<p>Stream dan task memberi kendali penuh, tetapi kamu harus menulis sendiri cara menggabungkan perubahan. Kalau hasil yang kamu mau cukup ditulis sebagai satu <code>SELECT</code>, ada jalan yang lebih pendek: <b>dynamic table</b>. Kamu menulis hasil yang diinginkan dan seberapa basi ia boleh.</p>`,
        { lang: "file", filename: "dinamis.sql", code: "CREATE DYNAMIC TABLE dt_penjualan_kategori\n  TARGET_LAG = '10 minutes'\n  WAREHOUSE = wh_laporan\n  AS\n  SELECT category_name, SUM(qty * unit_price - discount) AS penjualan\n  FROM isi_pesanan\n  GROUP BY category_name;", note: "Contoh untuk dibaca. <code>TARGET_LAG</code> adalah batas keterlambatan yang diinginkan, bukan jadwal dan bukan jaminan. Nilai terkecilnya 60 detik. <code>TARGET_LAG = DOWNSTREAM</code> membuat tabel antara disegarkan mengikuti kebutuhan tabel sesudahnya." },
        `<p>Snowflake menghitung urutan penyegaran dari tabel mana membaca tabel mana, dan sebisanya hanya mengolah baris yang berubah. Kerabat terdekatnya di PostgreSQL adalah materialized view dari <a href="#sql-13">bab view dan index</a>, tetapi di PostgreSQL kamu sendiri yang menyegarkannya:</p>`,
        { judul: "Materialized view sebelum dan sesudah disegarkan",
          banding: [
            { nama: "Sebelum REFRESH", sql: "create materialized view mv_kategori as\n  select kategori, sum(nilai) as penjualan from penjualan_uji group by kategori;\ninsert into penjualan_uji values ('Buku', 58900);\nselect * from mv_kategori order by kategori;", setup: "create table penjualan_uji (kategori text, nilai numeric);\ninsert into penjualan_uji values ('Buku', 100000), ('Speaker', 200000);", t: "<p>Baris baru 58.900 belum terlihat. Hasil simpanan masih 100.000.</p>" },
            { nama: "Sesudah REFRESH", sql: "create materialized view mv_kategori as\n  select kategori, sum(nilai) as penjualan from penjualan_uji group by kategori;\ninsert into penjualan_uji values ('Buku', 58900);\nrefresh materialized view mv_kategori;\nselect * from mv_kategori order by kategori;", setup: "create table penjualan_uji (kategori text, nilai numeric);\ninsert into penjualan_uji values ('Buku', 100000), ('Speaker', 200000);", t: "<p>Buku menjadi 158.900. Di dynamic table, penyegaran ini diurus Snowflake menurut <code>TARGET_LAG</code>.</p>" },
          ] },
        `<div class="tw"><table class="t"><tr><th>Kebutuhan</th><th>Pakai</th></tr>
<tr><td>Hasilnya satu <code>SELECT</code>, boleh basi semenit atau lebih</td><td>Dynamic table</td></tr>
<tr><td>Ada logika berlangkah, memanggil prosedur, atau menulis ke beberapa tabel</td><td>Stream dan task</td></tr>
<tr><td>Kesegaran di bawah 60 detik</td><td>Bukan dynamic table</td></tr></table></div>`,
      ],
      cek: {
        q: "Tim minta ringkasan penjualan per kategori yang paling basi 5 menit. Perhitungannya join dan GROUP BY biasa. Pilihan paling sederhana?",
        opsi: [
          { t: "Dynamic table dengan TARGET_LAG 5 menit", benar: true, kenapa: "Hasilnya cukup satu SELECT dan batas basinya di atas 60 detik, jadi Snowflake bisa mengurus penyegarannya." },
          { t: "Stream, task, dan MERGE tulisan sendiri", kenapa: "Bisa, tetapi kamu menulis dan merawat logika penggabungan yang sebenarnya tidak perlu." },
          { t: "Result cache dari query dashboard", kenapa: "Cache hanya memakai ulang hasil lama untuk query yang sama, dan gugur begitu data berubah." },
        ],
      },
      latihan: ["cloud-10-08"],
    },
    {
      title: "Pesanannya datang sebagai satu kolom JSON",
      topik: "VARIANT, path, FLATTEN, LATERAL",
      isi: [
        `<p>Aplikasi distributor mengirim satu pesanan sebagai satu dokumen JSON, dengan daftar barang di dalamnya. Snowflake menyimpannya di kolom bertipe <b>VARIANT</b>, yang menampung angka, teks, objek, atau daftar (paling besar 128 MB sebelum dimampatkan untuk satu nilai).</p>
<p>Isinya diambil dengan jalur: titik dua untuk masuk ke kolom, titik untuk turun lebih dalam, dan <code>::</code> untuk memberi tipe. Daftar dibuka menjadi baris dengan <b>FLATTEN</b>, biasanya ditulis sebagai <code>LATERAL FLATTEN</code>, "untuk setiap baris pesanan, pecah daftar miliknya".</p>`,
        { lang: "file", filename: "varian.sql", code: "SELECT m.data:order_id::int          AS order_id,\n       m.data:pelanggan.kota::string AS kota,\n       b.value:sku::string           AS sku,\n       b.value:qty::int              AS qty\nFROM mentah m,\n     LATERAL FLATTEN(INPUT => m.data:barang) b;", note: "Contoh untuk dibaca. <code>b.value</code> adalah satu unsur daftar. FLATTEN juga memberi <code>INDEX</code> (nomor urut mulai 0). <code>OUTER => TRUE</code> mempertahankan baris yang daftarnya kosong; bawaannya FALSE, jadi baris itu hilang. Teks dari VARIANT tampil berkutip sampai diberi <code>::string</code>." },
        `<p>Di PostgreSQL, padanannya kolom <code>jsonb</code>, tipe untuk menyimpan dokumen JSON. <code>-&gt;</code> mengambil bagian JSON, <code>-&gt;&gt;</code> mengambilnya sebagai teks, dan <code>jsonb_array_elements</code> memecah daftar. Tabel <code>mentah</code> di bawah berisi tiga pesanan Sabtu itu:</p>`,
        { sql: "select (m.data->>'order_id')::int as order_id,\n       m.data->'pelanggan'->>'kota' as kota,\n       b.value->>'sku' as sku,\n       (b.value->>'qty')::int as qty\nfrom mentah m\ncross join lateral jsonb_array_elements(m.data->'barang') as b\norder by order_id, sku;",
          setup: JSON_PESANAN,
          note: "Tiga pesanan menjadi 6 baris barang, karena 104490 punya tiga macam barang, 104491 dua, dan 104487 satu. Setelah dipecah, kolom tingkat pesanan seperti <code>kota</code> berulang di setiap baris barangnya." },
        `<aside class="jebak"><p>Jangan menjumlahkan ongkir sesudah FLATTEN. Baris pesanan sudah berlipat sebanyak barangnya, sama seperti join satu-ke-banyak di <a href="#sql-06">bab join</a>.</p></aside>`,
      ],
      cek: {
        q: "Sebuah pesanan punya <code>\"barang\": []</code> (daftar kosong). Query FLATTEN tanpa opsi tambahan menghasilkan apa untuk pesanan itu?",
        opsi: [
          { t: "Tidak ada baris sama sekali", benar: true, kenapa: "OUTER bawaannya FALSE, jadi daftar kosong tidak menghasilkan baris dan pesanannya hilang dari hasil." },
          { t: "Satu baris dengan sku bernilai NULL", kenapa: "Itu hasil dengan OUTER => TRUE." },
          { t: "Error karena daftarnya kosong", kenapa: "Daftar kosong sah. Ia hanya tidak punya unsur untuk dipecah." },
        ],
      },
      latihan: ["cloud-10-09", "cloud-10-10"],
    },
    {
      title: "Produk terlaris di tiap kategori, tanpa subquery",
      topik: "QUALIFY",
      isi: [
        `<p>Pertanyaan lanjutan distributor: di kategori Speaker dan Buku, dua produk mana yang teratas pada September 2024? Kamu sudah mengenal caranya dari <a href="#sql-09">bab window function</a>: beri nomor urut per kategori, lalu saring nomor 1 dan 2. Karena <code>WHERE</code> dikerjakan sebelum window function, di PostgreSQL kamu butuh subquery:</p>`,
        { sql: "select category_name, product_name, penjualan\nfrom (\n  select c.category_name, p.product_name,\n         sum(i.qty * i.unit_price - i.discount) as penjualan,\n         row_number() over (partition by c.category_name\n                            order by sum(i.qty * i.unit_price - i.discount) desc) as urut\n  from app.orders o\n  join app.order_items i using (order_id)\n  join app.products p using (product_id)\n  join app.categories c using (category_id)\n  where o.status = 'completed'\n    and o.order_ts >= '2024-09-01' and o.order_ts < '2024-10-01'\n    and c.category_name in ('Speaker', 'Buku')\n  group by c.category_name, p.product_name\n) x\nwhere urut <= 2\norder by category_name, urut;",
          note: "Buku Belajar SQL Lumbung Putih sendirian menyumbang 29.466.200 dari 34.074.400 penjualan buku." },
        `<p>Snowflake (dan BigQuery) punya <code>QUALIFY</code>, penyaring untuk hasil window function, sehingga subquery-nya hilang:</p>`,
        { lang: "file", filename: "qualify.sql", code: "SELECT category_name, product_name,\n       SUM(nilai) AS penjualan\nFROM penjualan_september\nGROUP BY category_name, product_name\nQUALIFY ROW_NUMBER() OVER (PARTITION BY category_name\n                           ORDER BY SUM(nilai) DESC) <= 2;", note: "Contoh untuk dibaca. Urutan pengerjaannya: FROM, WHERE, GROUP BY, HAVING, window function, lalu QUALIFY, DISTINCT, ORDER BY, LIMIT. QUALIFY bukan bagian dari SQL standar, dan PostgreSQL di sini menolaknya." },
        `<p>Jadi tiga penyaring punya tempat masing-masing: <code>WHERE</code> menyaring baris, <code>HAVING</code> menyaring kelompok, <code>QUALIFY</code> menyaring menurut hasil window function. Pola yang paling sering dipakai di pekerjaan: <code>QUALIFY ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY updated_at DESC) = 1</code> untuk mengambil versi terbaru tiap pesanan.</p>`,
      ],
      cek: {
        q: "Kamu ingin baris versi terbaru dari setiap <code>order_id</code> di Snowflake. Di mana syarat <code>ROW_NUMBER() ... = 1</code> ditulis?",
        opsi: [
          { t: "Di QUALIFY", benar: true, kenapa: "Window function sudah dihitung pada tahap itu, jadi hasilnya bisa disaring tanpa subquery." },
          { t: "Di WHERE", kenapa: "WHERE dikerjakan sebelum window function dihitung, sehingga ditolak." },
          { t: "Di HAVING", kenapa: "HAVING menyaring hasil GROUP BY dan juga dikerjakan sebelum window function." },
        ],
      },
      latihan: ["cloud-10-11"],
    },
    {
      title: "Kenapa query atas tabel raksasa bisa tetap cepat?",
      topik: "micro-partition, pruning, clustering key",
      isi: [
        `<p>Di PostgreSQL kamu mempercepat saringan dengan index. Untuk tabel biasa, Snowflake mengandalkan hal lain: isi tabel otomatis dipotong menjadi <b>micro-partition</b>: berkas kolumnar berisi 50 sampai 500 MB data sebelum dimampatkan. Untuk setiap potongan, lapisan cloud services mencatat nilai terkecil dan terbesar tiap kolom. Query yang menyaring kolom itu melewati potongan yang rentangnya tidak mungkin cocok. Ini disebut <b>pruning</b>.</p>
<p>Tiru dengan 23.559 klik situs, dipotong enam menurut urutan waktu datangnya:</p>`,
        { sql: "with potong as (\n  select ntile(6) over (order by event_ts, event_id) as potongan, event_ts, customer_id\n  from raw.web_events\n)\nselect potongan,\n       min(event_ts)::date as tanggal_awal, max(event_ts)::date as tanggal_akhir,\n       min(customer_id) as pelanggan_min, max(customer_id) as pelanggan_maks\nfrom potong\ngroup by potongan\norder by potongan;",
          note: "Saringan tanggal 5 Oktober hanya perlu membuka potongan 4. Saringan <code>customer_id = 322</code> tidak terbantu: angka 322 ada di dalam rentang keenam potongan." },
        `<p>Data yang baru datang biasanya sudah berurutan menurut waktu, sehingga saringan tanggal cepat tanpa diatur. Kalau query penting menyaring kolom lain, kamu bisa menentukan <b>clustering key</b>, yaitu permintaan supaya baris dengan nilai berdekatan dikumpulkan. Lihat akibatnya kalau potongan disusun menurut pelanggan:</p>`,
        { sql: "with potong as (\n  select ntile(6) over (order by customer_id, event_id) as potongan, customer_id\n  from raw.web_events\n)\nselect potongan, min(customer_id) as pelanggan_min, max(customer_id) as pelanggan_maks,\n       count(*) filter (where customer_id = 322) as klik_322\nfrom potong\ngroup by potongan\norder by potongan;",
          note: "Sekarang hanya potongan 2 (pelanggan 246 sampai 497) yang perlu dibuka." },
        { lang: "file", filename: "cluster.sql", code: "ALTER TABLE klik CLUSTER BY (customer_id);\nSELECT SYSTEM$CLUSTERING_INFORMATION('klik');\nALTER TABLE klik DROP CLUSTERING KEY;", note: "Contoh untuk dibaca. Perapian susunan dikerjakan Snowflake di belakang layar dan memakan credit; potongan lama masih disimpan untuk Time Travel, jadi penyimpanan ikut naik." },
        `<p>Karena itu clustering key bukan untuk semua tabel. Ia masuk akal untuk tabel sangat besar (berukuran terabyte) yang sering disaring dengan kolom yang sama dan jarang diubah. Tulis paling banyak 3 atau 4 kolom, dari yang paling sedikit nilai berbedanya. Ukur query lebih dulu, baru putuskan.</p>`,
      ],
      cek: {
        q: "Tabel 2 juta baris berukuran kecil di Snowflake. Seseorang mengusulkan clustering key di lima kolom \"supaya semua query cepat\". Tanggapan yang tepat?",
        opsi: [
          { t: "Tunda, ukur dulu; manfaatnya untuk tabel sangat besar", benar: true, kenapa: "Perapian clustering memakan credit dan penyimpanan, sedangkan tabel kecil hanya punya sedikit potongan untuk dilewati." },
          { t: "Setuju, kunci itu gratis seperti komentar", kenapa: "Perapian otomatis memakai credit dan menulis potongan baru." },
          { t: "Tolak, karena Snowflake tidak bisa memilah potongan", kenapa: "Pruning berjalan otomatis memakai catatan nilai terkecil dan terbesar; yang diperdebatkan hanya perapian tambahannya." },
        ],
      },
      latihan: ["cloud-10-12"],
    },
    {
      title: "Dijalankan lagi, langsung jadi",
      topik: "result cache, USE_CACHED_RESULT",
      isi: [
        `<p>Kamu menjalankan query kategori tadi dua kali. Yang kedua selesai hampir seketika. Snowflake menyimpan hasil setiap query selama 24 jam. Ini <b>result cache</b>: query yang sama mendapat hasil simpanan tanpa dihitung ulang. Setiap pemakaian ulang memperpanjang 24 jam itu, paling lama 31 hari sejak pertama dijalankan.</p>
<p>Syaratnya ketat, dan memenuhinya pun tidak menjamin hasil dipakai ulang:</p>
<div class="tw"><table class="t"><tr><th>Cache tidak dipakai kalau</th><th>Contoh</th></tr>
<tr><td>Teks query berbeda, termasuk huruf besar kecil atau alias tabel</td><td><code>SELECT</code> ditulis ulang menjadi <code>select</code></td></tr>
<tr><td>Data tabel berubah, atau potongannya ditata ulang</td><td>Ada muatan baru</td></tr>
<tr><td>Memakai fungsi yang hasilnya berubah-ubah atau fungsi external</td><td><code>RANDOM()</code>, <code>UUID_STRING()</code></td></tr>
<tr><td>Role kamu tidak punya hak atas semua tabelnya</td><td>Pengguna lain tanpa hak</td></tr></table></div>
<p>Perbedaan teks sekecil apa pun sudah cukup. Padanannya bisa kamu lihat dengan sidik teks (<code>md5</code>) di PostgreSQL:</p>`,
        { sql: "select md5('SELECT count(*) FROM pesanan') = md5('SELECT count(*) FROM pesanan') as sama_persis,\n       md5('SELECT count(*) FROM pesanan') = md5('select count(*) from pesanan') as beda_huruf;",
          note: "Ini hanya ilustrasi \"teks harus sama persis\", bukan cara kerja cache Snowflake di dalamnya." },
        `<p>Jangan tertipu saat mengukur kecepatan. Kalau ingin membandingkan dua cara menulis query, matikan dulu cache untuk sesimu:</p>`,
        { lang: "file", filename: "cache.sql", code: "ALTER SESSION SET USE_CACHED_RESULT = FALSE;\n\n-- olah hasil query terakhir tanpa menghitungnya lagi\nSELECT * FROM TABLE(RESULT_SCAN(LAST_QUERY_ID()));", note: "Contoh untuk dibaca. Cache aktif secara bawaan. <code>RESULT_SCAN</code> membaca hasil simpanan sebuah query seperti membaca tabel." },
      ],
      cek: {
        q: "Kamu menguji dua versi query dan versi kedua selalu 0,1 detik, walau logikanya lebih berat. Apa yang paling perlu dicek?",
        opsi: [
          { t: "Apakah hasilnya diambil dari result cache", benar: true, kenapa: "Query yang teksnya pernah dijalankan dan datanya belum berubah bisa dijawab dari simpanan, jadi waktunya bukan ukuran kerja query." },
          { t: "Apakah ukuran warehouse terlalu besar", kenapa: "Ukuran tidak membuat query berat mendadak lebih cepat daripada query ringan dengan cara ini." },
          { t: "Apakah clustering key-nya salah kolom", kenapa: "Kunci yang salah membuat query lambat, bukan luar biasa cepat." },
        ],
      },
      latihan: ["cloud-10-13"],
    },
    {
      title: "Seseorang menghapus pesanan September",
      topik: "Time Travel, UNDROP, Fail-safe",
      isi: [
        `<p>Jumat sore, rekanmu menjalankan <code>DELETE</code> tanpa syarat tanggal yang benar. Di Snowflake isi tabel sebelum perintah itu masih bisa dibaca. Ini <b>Time Travel</b>. Kamu menunjuk waktu dengan stempel waktu, jarak dari sekarang, atau nomor query yang merusak.</p>`,
        { lang: "file", filename: "waktu.sql", code: "-- isi tabel 5 menit yang lalu\nSELECT * FROM pesanan AT(OFFSET => -60*5);\n\n-- isi tabel tepat sebelum sebuah perintah\nCREATE TABLE pesanan_pulih CLONE pesanan\n  BEFORE(STATEMENT => '<nomor_query>');\n\n-- tabel yang di-DROP\nUNDROP TABLE pesanan;\n\nALTER TABLE pesanan SET DATA_RETENTION_TIME_IN_DAYS = 30;", note: "Contoh untuk dibaca. Masa simpan bawaan 1 hari di semua paket. Paket Standard hanya bisa 0 atau 1 hari; Enterprise ke atas bisa sampai 90 hari untuk tabel permanent. Nilai 0 mematikan Time Travel untuk objek itu." },
        `<p>Padanan yang kamu buat sendiri di PostgreSQL adalah menyimpan riwayat dengan kolom masa berlaku, seperti SCD tipe 2. Pertanyaan "bagaimana keadaan pada pukul 15.00" menjadi saringan biasa:</p>`,
        { sql: "select order_id, status\nfrom riwayat_pesanan\nwhere dari <= '2024-09-21 15:00' and sampai > '2024-09-21 15:00'\norder by order_id;",
          setup: "create temp table riwayat_pesanan (order_id int, status text, dari timestamp, sampai timestamp);\ninsert into riwayat_pesanan values\n (104488, 'completed', '2024-09-21 13:03', '2024-09-21 16:00'),\n (104488, 'returned',  '2024-09-21 16:00', 'infinity'),\n (104490, 'completed', '2024-09-21 14:57', 'infinity'),\n (104494, 'completed', '2024-09-21 18:36', 'infinity');",
          note: "Pukul 15.00, 104488 masih <code>completed</code> dan 104494 belum ada." },
        `<p>Setelah masa Time Travel habis, data tabel permanent masuk <b>Fail-safe</b> selama 7 hari. Angkanya tidak bisa diatur. Fail-safe bukan untuk kamu query: hanya Snowflake yang bisa memulihkan darinya, lewat tiket dukungan, dan bisa makan waktu jam sampai hari. Tabel <i>transient</i> (sementara) tidak punya Fail-safe, sehingga lebih murah disimpan untuk data yang gampang dibuat ulang.</p>`,
      ],
      cek: {
        q: "Akun paket Standard dengan pengaturan bawaan. Tabel permanent terhapus isinya tiga hari yang lalu. Apa jalan yang tersisa?",
        opsi: [
          { t: "Minta Snowflake memulihkan dari Fail-safe", benar: true, kenapa: "Time Travel bawaan hanya 1 hari. Data masih dalam 7 hari Fail-safe, yang hanya bisa dijalankan Snowflake." },
          { t: "Jalankan SELECT dengan AT tiga hari lalu", kenapa: "Itu di luar masa simpan 1 hari, jadi query-nya ditolak." },
          { t: "Naikkan masa simpan sekarang menjadi 90 hari", kenapa: "Paket Standard tidak bisa melewati 1 hari, dan menaikkan sekarang tidak mengembalikan riwayat yang sudah lewat." },
        ],
      },
      latihan: ["cloud-10-14"],
    },
    {
      title: "Mau mencoba tanpa menyentuh tabel produksi",
      topik: "zero-copy clone, CLONE",
      isi: [
        `<p>Kamu akan mengubah cara menghitung penjualan dan ingin mencobanya di data yang sama persis dengan produksi. Menyalin tabel besar butuh waktu dan penyimpanan. <b>Zero-copy clone</b> (salinan tanpa menyalin berkas) membuat salinan yang awalnya hanya menunjuk potongan data yang sama. Penyimpanan baru terpakai saat salah satu sisi berubah.</p>`,
        { judul: "Apa yang terjadi saat clone diubah", langkah: [
          { t: "<p>Tabel <code>pesanan</code> terdiri dari tiga micro-partition: P1, P2, P3. <code>CREATE TABLE uji CLONE pesanan;</code> membuat <code>uji</code> yang menunjuk P1, P2, P3 juga. Tidak ada berkas yang disalin.</p>" },
          { t: "<p>Kamu meng-UPDATE satu baris di <code>uji</code> yang ada di P2. Potongan tidak pernah diubah di tempat: Snowflake menulis potongan baru P4.</p>" },
          { t: "<p><code>uji</code> sekarang menunjuk P1, P4, P3, sedangkan <code>pesanan</code> tetap P1, P2, P3. Hanya P4 yang menambah penyimpanan.</p>" },
        ] },
        { lang: "file", filename: "clone.sql", code: "CREATE TABLE pesanan_uji CLONE pesanan;\nCREATE SCHEMA uji_analis CLONE penjualan;   -- skema beserta isinya\nCREATE DATABASE db_uji CLONE db_produksi;", note: "Contoh untuk dibaca. Pakai zero-copy clone untuk membuat lingkungan uji, membekukan keadaan sebelum perubahan besar, atau memulihkan bersama <code>AT</code> dan <code>BEFORE</code> di halaman sebelumnya. Jangan menganggapnya cadangan: clone hidup di akun yang sama. Saat database atau skema di-clone, hak akses pada objek di dalamnya ikut, tetapi hak pada wadahnya sendiri tidak, jadi beri <code>GRANT USAGE</code> lagi. Task hasil clone berstatus suspended." },
        `<p>Padanan yang jalan di PostgreSQL adalah <code>CREATE TABLE ... AS SELECT</code>, tetapi itu <b>menyalin</b> seluruh barisnya. Bedanya ada di biaya dan waktu, bukan di isi hasil:</p>`,
        { sql: "create table uji_pesanan as\n  select order_id, status from app.orders where order_id between 104487 and 104490;\nupdate uji_pesanan set status = 'returned' where order_id = 104487;\nselect u.order_id, u.status as di_salinan, o.status as di_asli\nfrom uji_pesanan u join app.orders o using (order_id)\norder by u.order_id;",
          note: "Perubahan di salinan tidak menyentuh aslinya. Sifat ini sama pada zero-copy clone Snowflake." },
      ],
      cek: {
        q: "Segera setelah <code>CREATE TABLE t2 CLONE t1</code> untuk tabel 1 TB, kira-kira berapa tambahan penyimpanan datanya?",
        opsi: [
          { t: "Hampir nol, sampai ada yang berubah", benar: true, kenapa: "Clone awalnya menunjuk potongan yang sama. Potongan baru hanya ditulis saat data diubah." },
          { t: "Sekitar 1 TB, sama dengan sumbernya", kenapa: "Itu salinan penuh seperti CREATE TABLE AS SELECT, bukan clone." },
          { t: "Sekitar 2 TB, sumber dan salinannya", kenapa: "Sumbernya tidak bertambah, dan clone tidak menyalin berkas." },
        ],
      },
      latihan: ["cloud-10-15"],
    },
    {
      title: "Siapa yang boleh melihat email pelanggan?",
      topik: "role, GRANT, masking policy, row access policy",
      isi: [
        `<p>Distributor minta tim layanan pelanggan melihat email, tetapi analis tidak. Di Snowflake, hak diberikan kepada <b>role</b>, lalu role diberikan kepada pengguna atau role lain.</p>`,
        { lang: "file", filename: "akses.sql", code: "CREATE ROLE analis;\nGRANT USAGE ON DATABASE toko TO ROLE analis;\nGRANT USAGE ON SCHEMA toko.penjualan TO ROLE analis;\nGRANT SELECT ON ALL TABLES IN SCHEMA toko.penjualan TO ROLE analis;\nGRANT SELECT ON FUTURE TABLES IN SCHEMA toko.penjualan TO ROLE analis;\nGRANT OPERATE ON WAREHOUSE wh_laporan TO ROLE analis;\nGRANT USAGE ON WAREHOUSE wh_laporan TO ROLE analis;\nGRANT ROLE analis TO USER dewi;", note: "Contoh untuk dibaca. <code>ON ALL TABLES</code> hanya mengenai tabel yang sudah ada; <code>ON FUTURE TABLES</code> mengurus tabel yang dibuat nanti." },
        `<p>Role bawaan yang perlu kamu kenal: <code>ACCOUNTADMIN</code> (puncak, beri ke sesedikit mungkin orang), <code>SECURITYADMIN</code> (mengatur hak), <code>USERADMIN</code> (pengguna dan role), <code>SYSADMIN</code> (warehouse, database), dan <code>PUBLIC</code> (dimiliki semua orang). Role buatan sendiri sebaiknya disusun di bawah <code>SYSADMIN</code>.</p>
<h3>Menyamarkan kolom dan menyaring baris</h3>
<p>Dua fitur berikut butuh paket Enterprise ke atas. <b>Masking policy</b> (aturan penyamaran) menempel pada kolom dan mengubah nilai yang tampil menurut siapa yang bertanya. <b>Row access policy</b> menempel pada tabel atau view dan menentukan baris mana yang boleh terlihat.</p>`,
        { lang: "file", filename: "kebijakan.sql", code: "CREATE MASKING POLICY samar_email AS (val string) RETURNS string ->\n  CASE WHEN CURRENT_ROLE() IN ('LAYANAN') THEN val ELSE '*********' END;\n\nALTER TABLE pelanggan MODIFY COLUMN email\n  SET MASKING POLICY samar_email;\n\nCREATE ROW ACCESS POLICY hanya_wilayah AS (pulau varchar) RETURNS BOOLEAN ->\n  CURRENT_ROLE() = 'LAYANAN' OR (CURRENT_ROLE() = 'ANALIS_SUMATERA' AND pulau = 'Sumatera');\n\nALTER TABLE pelanggan ADD ROW ACCESS POLICY hanya_wilayah ON (pulau);", note: "Contoh untuk dibaca. Data di tabel tidak diubah; keduanya diterapkan saat query. Satu kolom hanya bisa memuat satu masking policy." },
        { sql: "with sesi as (select 'ANALIS_SUMATERA'::text as role_aktif)\nselect c.full_name,\n       case when s.role_aktif = 'LAYANAN' then c.email else '*********' end as email,\n       ci.island\nfrom app.customers c\njoin app.cities ci using (city_id)\ncross join sesi s\nwhere c.customer_id in (129, 778, 1039, 1305)\n  and (s.role_aktif = 'LAYANAN'\n       or (s.role_aktif = 'ANALIS_SUMATERA' and ci.island = 'Sumatera'))\norder by c.customer_id;",
          note: "Tiruan keduanya sekaligus: <code>CASE</code> menjalankan aturan email, dan <code>WHERE</code> menjalankan aturan baris. Role <code>ANALIS_SUMATERA</code> hanya melihat pelanggan Sumatera, dengan email tersamar. Ganti nama role di baris pertama menjadi <code>'LAYANAN'</code> lalu jalankan lagi: keempat pelanggan muncul lengkap dengan emailnya." },
      ],
      cek: {
        q: "Analis memakai role yang punya SELECT di tabel pelanggan. Ia boleh menghitung semua pelanggan tetapi tidak boleh membaca email. Alat mana yang pas?",
        opsi: [
          { t: "Masking policy pada kolom email", benar: true, kenapa: "Semua baris tetap terhitung, hanya nilai email yang disamarkan untuk role itu." },
          { t: "Row access policy pada tabel pelanggan", kenapa: "Itu menyembunyikan baris, sehingga hitungan pelanggannya ikut berkurang." },
          { t: "Cabut SELECT dari tabel pelanggan", kenapa: "Analis jadi tidak bisa menghitung apa pun dari tabel itu." },
        ],
      },
      latihan: ["cloud-10-16"],
    },
    {
      title: "Tagihan bulan depan harus punya batas",
      topik: "resource monitor, credit, cloud services, serverless",
      isi: [
        `<p>Atasan distributor bertanya bagaimana mencegah tagihan meledak. Tiga sumber credit perlu dibedakan dulu.</p>
<div class="tw"><table class="t"><tr><th>Sumber</th><th>Ditagih kalau</th></tr>
<tr><td>Virtual warehouse</td><td>Menyala</td></tr>
<tr><td>Fitur serverless (Snowpipe, serverless task, clustering otomatis)</td><td>Bekerja</td></tr>
<tr><td>Cloud services</td><td>Pemakaian sehari melewati 10% pemakaian warehouse hari itu</td></tr></table></div>
<p>Contoh dari dokumentasi Snowflake untuk aturan 10%: hari dengan 100 credit warehouse dan 13 credit cloud services mendapat potongan 10, sehingga ditagih 103.</p>
<p><b>Resource monitor</b> membatasi pemakaian credit warehouse dalam satu periode (bawaannya bulanan) dan bertindak saat persentase tertentu tercapai: <code>NOTIFY</code> memberi tahu, <code>SUSPEND</code> mematikan warehouse setelah query berjalan selesai, <code>SUSPEND_IMMEDIATE</code> mematikan sambil membatalkan query.</p>`,
        { lang: "file", filename: "monitor.sql", code: "CREATE RESOURCE MONITOR batas_laporan\n  WITH CREDIT_QUOTA = 100\n  FREQUENCY = MONTHLY\n  START_TIMESTAMP = IMMEDIATELY\n  TRIGGERS ON 75 PERCENT DO NOTIFY\n           ON 100 PERCENT DO SUSPEND\n           ON 110 PERCENT DO SUSPEND_IMMEDIATE;\n\nALTER WAREHOUSE wh_laporan SET RESOURCE_MONITOR = batas_laporan;", note: "Contoh untuk dibaca. Hanya <code>ACCOUNTADMIN</code> yang bisa membuatnya. Monitor yang tidak ditempelkan ke warehouse maupun ke account tidak menghentikan apa pun. Notifikasi email mati sampai diaktifkan di profil." },
        `<p>Simulasi: warehouse dengan batas 100 credit memakai jumlah berikut per hari. Kapan tiap batas tersentuh?</p>`,
        { sql: "with pakai(hari, credit) as (values (1, 30), (2, 25), (3, 22), (4, 27), (5, 10)),\n     jalan as (select hari, sum(credit) over (order by hari) as terpakai from pakai)\nselect hari, terpakai,\n       case when terpakai >= 110 then 'SUSPEND_IMMEDIATE'\n            when terpakai >= 100 then 'SUSPEND'\n            when terpakai >= 75 then 'NOTIFY'\n            else '-' end as tindakan\nfrom jalan\norder by hari;",
          note: "Hari ke-3 total 77 memicu pemberitahuan, hari ke-4 total 104 mematikan warehouse. Di kenyataan, warehouse yang mati tidak menambah hari ke-5." },
        `<aside class="jebak"><p>Resource monitor hanya untuk warehouse. Snowpipe, clustering otomatis, dan fitur serverless lain tidak dibatasinya; untuk itu Snowflake menyediakan <i>budget</i>. Pasang batas sedikit di bawah angka yang sebenarnya, karena pemantauannya tidak seketika.</p></aside>`,
      ],
      cek: {
        q: "Resource monitor sudah diatur, tetapi tagihan Snowpipe tetap naik. Kenapa?",
        opsi: [
          { t: "Monitor hanya mengawasi warehouse", benar: true, kenapa: "Snowpipe berjalan di mesin serverless milik Snowflake, di luar jangkauan resource monitor." },
          { t: "Batasnya harus ditulis dalam uang, bukan credit", kenapa: "CREDIT_QUOTA memang dalam credit; masalahnya cakupan monitor." },
          { t: "Monitor baru aktif setelah satu bulan penuh", kenapa: "Dengan START_TIMESTAMP = IMMEDIATELY ia langsung berlaku." },
        ],
      },
      latihan: ["cloud-10-17"],
    },
    {
      title: "BigQuery: tidak ada warehouse untuk dinyalakan?",
      topik: "BigQuery, slot, on-demand, edition, sandbox",
      isi: [
        `<p>Cerita kedua. Tim pemasaran menyimpan data di <b>BigQuery</b>, gudang data milik Google Cloud, dan menanyakan hal yang sama. Di sini kamu tidak membuat atau mematikan mesin. Kamu menulis query, dan BigQuery memberinya <b>slot</b>, satuan tenaga hitung. Berapa slot dipakai sebuah query diputuskan BigQuery.</p>
<p>Ada dua cara membayar tenaga itu:</p>
<div class="tw"><table class="t"><tr><th></th><th>On-demand (bawaan)</th><th>Capacity, artinya menyewa slot (paketnya disebut edition)</th></tr>
<tr><td>Dibayar menurut</td><td>Byte yang dibaca query</td><td>Slot dan lama pemakaiannya</td></tr>
<tr><td>Slot</td><td>Umumnya sampai 2.000 per proyek, dipakai bersama semua query</td><td>Kamu memesan slot lewat <i>reservation</i> (pesanan slot), dan jumlahnya bisa bertambah otomatis</td></tr>
<tr><td>Cocok untuk</td><td>Pemakaian jarang atau tidak teratur</td><td>Beban besar yang ajek</td></tr></table></div>
<p>Harga on-demand di halaman resmi saat dibaca 28 Desember 2026: 6,25 dolar AS per TiB (1 TiB = 1.024 GiB), dengan 1 TiB pertama tiap bulan gratis. Pilihan capacity punya tiga <i>edition</i>, Standard, Enterprise, dan Enterprise Plus, dengan tarif per slot per jam (masing-masing 0,04, 0,06, dan 0,10 dolar AS tanpa komitmen di region yang tercantum). Angka berbeda menurut region dan berubah, jadi selalu buka halaman harganya.</p>
<p>Kalau slot yang tersedia habis, pekerjaan antre. Di dalam satu reservation, BigQuery membagi slot rata: dua proyek yang berbagi 1.000 slot masing-masing mendapat 500, walau yang satu menjalankan 20 query dan yang lain hanya 1.</p>`,
        { sql: "select proyek, query_jalan,\n       1000 / count(*) over () as slot_proyek,\n       1000 / count(*) over () / query_jalan as slot_per_query\nfrom (values ('A', 1), ('B', 20)) as v(proyek, query_jalan)\norder by proyek;",
          note: "Proyek A mendapat 500 slot untuk satu query; proyek B membagi 500 ke 20 query, 25 per query. Kalau query A hanya butuh 100, sisanya mengalir ke B." },
        `<p>Untuk mencoba tanpa kartu kredit ada <b>BigQuery sandbox</b>: 10 GiB penyimpanan seumur akun, 1 TiB query per bulan, tabel kedaluwarsa setelah 60 hari, dan tanpa DML (INSERT, UPDATE, DELETE) maupun streaming.</p>`,
      ],
      cek: {
        q: "Tim kecil menjalankan beberapa query ad hoc per minggu atas tabel 40 GB. Model mana yang masuk akal?",
        opsi: [
          { t: "On-demand", benar: true, kenapa: "Pemakaian jarang, dan membayar per byte yang dibaca tidak mengharuskan memesan tenaga yang menganggur." },
          { t: "Reservation dengan baseline tinggi", kenapa: "Slot baseline ditagih terus, dipakai atau tidak." },
          { t: "Komitmen satu tahun di Enterprise", kenapa: "Komitmen untuk beban besar yang ajek, bukan beberapa query seminggu." },
        ],
      },
      latihan: ["cloud-10-18"],
    },
    {
      title: "Berapa biaya query ini sebelum dijalankan?",
      topik: "dry run, bytes processed, maximum bytes billed, cache",
      isi: [
        `<p>Rekan baru menulis <code>SELECT * FROM klik LIMIT 10</code> di tabel klik yang besar dan mengira biayanya 10 baris. Di BigQuery, on-demand menagih <b>byte dari kolom yang dipilih</b>, dan <code>LIMIT</code> tidak mengurangi byte yang dibaca pada tabel tanpa clustering. Penyimpanannya per kolom, seperti Parquet di <a href="#cloud-04">bab Parquet</a>, jadi kolom yang tidak disebut tidak dibaca.</p>
<p>Sebelum menjalankan, minta <b>dry run</b>: BigQuery memeriksa query dan memperkirakan byte-nya, tanpa memakai slot dan tanpa biaya. Di konsol, perkiraan tampil di editor query (tanda centang dan jumlah byte).</p>`,
        { lang: "file", filename: "dryrun.sh", code: "bq query --use_legacy_sql=false --dry_run \\\n  'SELECT event_type, event_ts FROM `proyek`.pemasaran.klik'\n\nbq query --use_legacy_sql=false --maximum_bytes_billed=1000000000 \\\n  'SELECT event_type, event_ts FROM `proyek`.pemasaran.klik'", note: "Contoh untuk dibaca. <code>--maximum_bytes_billed</code> membuat query gagal sebelum jalan, tanpa biaya, kalau perkiraannya melewati batas. Di konsol: Query settings, Advanced options, \"Maximum bytes billed\"." },
        `<p>Perkirakan sendiri ukurannya untuk data klik. Angka berikut meniru cara hitung byte BigQuery: angka dan stempel waktu 8 byte per nilai, teks 2 byte ditambah panjang teksnya.</p>`,
        { sql: "select sum(8 + 8 + 8 + 2 + octet_length(event_type) + 2 + octet_length(page)) as semua_kolom,\n       sum(2 + octet_length(event_type) + 8) as dua_kolom\nfrom raw.web_events;",
          note: "Sekitar 1,05 juta byte untuk semua kolom lawan 368 ribu untuk dua kolom (<code>event_type</code> dan <code>event_ts</code>)." },
        `<p>Di tabel sekecil ini keduanya sama mahalnya: ada minimum 10 MB per tabel yang dibaca dan 10 MB per query. Selisihnya baru terasa saat tabel tumbuh. Kalau klik ini seribu kali lebih banyak, semua kolom menjadi sekitar 1 GB dan dua kolom sekitar 0,37 GB.</p>
<p>Tidak dikenai biaya: query yang berakhir error, hasil dari cache, dry run, dan pemuatan berkas secara batch. Hasil query disimpan di cache sekitar 24 jam. Cache tidak dipakai kalau teks query berubah walau hanya spasi, tabelnya berubah, atau query memakai fungsi seperti <code>CURRENT_TIMESTAMP()</code>.</p>`,
      ],
      cek: {
        q: "Query on-demand memilih semua kolom lalu memakai <code>LIMIT 10</code> di tabel tanpa partisi dan tanpa clustering berukuran 500 GB. Kira-kira yang ditagih?",
        opsi: [
          { t: "Sekitar 500 GB, seluruh kolom", benar: true, kenapa: "LIMIT memotong hasil, bukan data yang dibaca, pada tabel tanpa clustering." },
          { t: "Hanya sebesar 10 baris yang tampil", kenapa: "Penagihan mengikuti byte yang dibaca, bukan baris yang dikembalikan." },
          { t: "Sekitar 10 MB, batas minimumnya", kenapa: "Minimum hanya berlaku kalau yang dibaca lebih kecil dari itu." },
        ],
      },
      latihan: ["cloud-10-19", "cloud-10-20"],
    },
    {
      title: "Tabel klik terus membesar",
      topik: "PARTITION BY, CLUSTER BY, require_partition_filter",
      isi: [
        `<p>Sebulan lagi tabel klik sudah berlipat, sementara laporan pemasaran hanya melihat minggu terakhir. Membaca setahun klik untuk itu membuang uang. BigQuery memakai dua alat: <b>partisi</b> (tabel dipecah menurut satu kolom, biasanya tanggal) dan <b>cluster</b> (di dalam tiap partisi, baris diurutkan menurut sampai 4 kolom).</p>`,
        { lang: "file", filename: "klik.sql", code: "CREATE TABLE pemasaran.klik (\n  event_id INT64,\n  customer_id INT64,\n  event_ts TIMESTAMP,\n  event_type STRING,\n  page STRING\n)\nPARTITION BY TIMESTAMP_TRUNC(event_ts, DAY)\nCLUSTER BY customer_id, event_type\nOPTIONS (require_partition_filter = TRUE);", note: "Contoh untuk dibaca. Partisi bisa menurut kolom DATE, TIMESTAMP, atau DATETIME, menurut rentang angka (<code>RANGE_BUCKET</code>), atau menurut waktu masuk. Paling banyak 10.000 partisi per tabel. <code>require_partition_filter</code> menolak query tanpa saringan partisi." },
        `<p>Padanan di PostgreSQL adalah tabel berpartisi dari <a href="#sql-19">bab performa lanjutan</a>. Hitungan di bawah menunjukkan penghematannya untuk saringan satu minggu, 1 sampai 7 Oktober 2025:</p>`,
        { sql: "select count(*) as baris_dibaca,\n       sum(2 + octet_length(event_type) + 8) as byte_dua_kolom\nfrom raw.web_events\nwhere event_ts >= '2025-10-01' and event_ts < '2025-10-08';",
          note: "2.844 baris dari 23.559, dan sekitar 44 ribu byte dari 368 ribu. Dengan partisi harian, BigQuery hanya membuka 7 partisi itu." },
        `<p>Perbedaan keduanya penting waktu wawancara. Partisi memotong data sebelum query jalan, sehingga penghematannya sudah terlihat di dry run. Cluster mengurutkan di dalam partisi, sehingga perkiraan dry run untuk tabel ber-cluster adalah batas atas; byte sebenarnya bisa lebih sedikit. Urutan kolom di <code>CLUSTER BY</code> berpengaruh: penghematannya paling terasa kalau query menyaring kolom yang ditulis pertama. Baris yang baru masuk bisa membuat isinya tidak lagi terurut; BigQuery mengurutkannya ulang sendiri di belakang layar, tanpa biaya.</p>
<p>Tabel yang belum berpartisi tidak bisa diubah langsung menjadi berpartisi; buat tabel baru lalu salin isinya.</p>`,
      ],
      cek: {
        q: "Hampir semua query menyaring <code>event_ts</code> per minggu, lalu sering menyaring <code>customer_id</code>. Susunan yang tepat?",
        opsi: [
          { t: "Partisi per hari, cluster menurut customer_id", benar: true, kenapa: "Partisi membuang hari yang tidak diminta, cluster mengurutkan di dalamnya untuk saringan pelanggan." },
          { t: "Partisi menurut customer_id saja", kenapa: "Saringan tanggal tidak terbantu, dan ribuan pelanggan menghasilkan banyak potongan kecil." },
          { t: "Cluster menurut page lalu event_ts", kenapa: "Query tidak menyaring page, sehingga kolom pertama cluster tidak membantu." },
        ],
      },
      latihan: ["cloud-10-21"],
    },
    {
      title: "Barangnya ada di dalam baris pesanan",
      topik: "STRUCT, ARRAY, UNNEST",
      isi: [
        `<p>Tim pemasaran menyimpan satu baris per pesanan, dengan daftar barang di dalamnya. BigQuery menyebutnya <b>STRUCT</b> (satu nilai berisi beberapa isian bernama) dan <b>ARRAY</b> (daftar). Gabungan keduanya, <code>ARRAY&lt;STRUCT&lt;...&gt;&gt;</code>, adalah daftar baris kecil di dalam satu sel. Tidak perlu join untuk mengambil barang milik sebuah pesanan.</p>`,
        { lang: "file", filename: "bersarang.sql", code: "CREATE TABLE pemasaran.pesanan (\n  order_id INT64,\n  barang ARRAY<STRUCT<nama STRING, qty INT64>>\n);\n\nSELECT p.order_id, b.nama, b.qty\nFROM pemasaran.pesanan AS p\nCROSS JOIN UNNEST(p.barang) AS b;", note: "Contoh untuk dibaca. <code>UNNEST</code> memecah daftar menjadi baris. <code>ARRAY</code> di dalam <code>ARRAY</code> langsung tidak didukung; bungkus dengan STRUCT. Unsur diambil dengan <code>barang[OFFSET(0)]</code> (mulai 0) atau <code>barang[ORDINAL(1)]</code> (mulai 1)." },
        `<p><code>CROSS JOIN UNNEST</code> membuang pesanan yang daftarnya kosong atau NULL. Kalau ingin tetap muncul, pakai <code>LEFT JOIN UNNEST</code>. PostgreSQL punya <code>unnest</code> juga. Tabel <code>pesanan_bersarang</code> berisi dua pesanan dan satu pesanan uji tanpa barang (999999):</p>`,
        { judul: "Pesanan tanpa barang hilang atau tidak",
          banding: [
            { nama: "CROSS JOIN", sql: "select p.order_id, b.nama, b.qty\nfrom pesanan_bersarang p\ncross join lateral unnest(p.nama, p.qty) as b(nama, qty)\norder by p.order_id, b.nama;", setup: BERSARANG, t: "<p>Empat baris. Pesanan 999999 lenyap tanpa pesan apa pun.</p>" },
            { nama: "LEFT JOIN", sql: "select p.order_id, b.nama, b.qty\nfrom pesanan_bersarang p\nleft join lateral unnest(p.nama, p.qty) as b(nama, qty) on true\norder by p.order_id, b.nama;", setup: BERSARANG, t: "<p>Lima baris. 999999 muncul dengan nama dan qty NULL.</p>" },
          ] },
        `<p>Bersarang menghemat join, tetapi data yang sering berubah, misalnya nama produk yang disalin ke setiap pesanan, harus diperbarui di banyak tempat. Untuk rincian yang memang milik pesanan itu (barang dan jumlahnya saat dibeli), susunan ini wajar. Batas kedalaman STRUCT adalah 15 tingkat.</p>`,
      ],
      cek: {
        q: "Laporan <i>jumlah pesanan</i> memakai <code>CROSS JOIN UNNEST(barang)</code> lalu <code>COUNT(DISTINCT order_id)</code>. Pesanan tanpa barang ada di data. Apa yang terjadi?",
        opsi: [
          { t: "Pesanan tanpa barang tidak ikut terhitung", benar: true, kenapa: "Daftar kosong tidak menghasilkan baris pada CROSS JOIN UNNEST, sehingga pesanannya hilang sebelum dihitung." },
          { t: "Pesanan tanpa barang dihitung dua kali", kenapa: "Ia tidak menghasilkan baris sama sekali, dan DISTINCT pun tidak menggandakan." },
          { t: "Query gagal karena daftar kosong", kenapa: "Daftar kosong sah. UNNEST hanya tidak menghasilkan baris." },
        ],
      },
      latihan: ["cloud-10-22"],
    },
    {
      title: "Laporannya harus ada setiap pagi",
      topik: "scheduled query, @run_date, @run_time",
      isi: [
        `<p>Tim pemasaran ingin angka kategori kemarin sudah siap tiap pagi. BigQuery punya <b>scheduled query</b>: query yang dijalankan otomatis menurut jadwal, lalu hasilnya ditulis ke tabel tujuan. Dua parameter disediakan: <code>@run_date</code> (tanggal jadwalnya, tipe DATE) dan <code>@run_time</code> (waktu jadwalnya, TIMESTAMP, dalam UTC).</p>`,
        { lang: "file", filename: "jadwal.sh", code: "bq query --use_legacy_sql=false \\\n  --display_name='penjualan harian' \\\n  --destination_table=pemasaran.ringkas \\\n  --schedule='every day 02:05' \\\n  --append_table \\\n  'SELECT @run_date AS tanggal, kategori, SUM(nilai) AS penjualan\n   FROM pemasaran.penjualan\n   WHERE DATE(waktu) = DATE_SUB(@run_date, INTERVAL 1 DAY)\n   GROUP BY kategori'", note: "Contoh untuk dibaca. <code>--replace</code> menimpa tabel tujuan (WRITE_TRUNCATE), <code>--append_table</code> menambahkan (WRITE_APPEND). Selang terpendek 5 menit." },
        `<p>Dua hal yang dianjurkan dokumentasi: hindari jadwal tepat di jam bulat (bisa terpicu lebih dari sekali), dan ingat jadwal disimpan dalam UTC. Memakai <code>@run_date</code> membuat query bisa diulang untuk tanggal lampau dan menghasilkan angka yang sama. Menulis <code>CURRENT_DATE()</code> membuat pengisian ulang menghitung hari yang salah.</p>
<p>Padanan yang jalan, dengan tanggal yang seharusnya datang dari jadwal:</p>`,
        { sql: "with p as (select date '2024-09-22' as run_date)\nselect p.run_date as tanggal, c.category_name, sum(i.qty * i.unit_price - i.discount) as penjualan\nfrom p\njoin app.orders o on o.order_ts >= p.run_date - 1 and o.order_ts < p.run_date\njoin app.order_items i using (order_id)\njoin app.products pr using (product_id)\njoin app.categories c using (category_id)\nwhere o.status = 'completed'\ngroup by p.run_date, c.category_name\norder by penjualan desc\nlimit 3;",
          note: "Angka penjualan hari Sabtu 21 September, diberi tanggal jalan 22 September." },
        `<h3>Dua gudang berdampingan</h3>
<div class="tw"><table class="t"><tr><th>Soal</th><th>Snowflake</th><th>BigQuery</th></tr>
<tr><td>Tenaga hitung</td><td>Virtual warehouse yang kamu atur</td><td>Slot yang dibagi BigQuery</td></tr>
<tr><td>Cara hemat utama</td><td>Ukuran pas dan auto-suspend</td><td>Baca sedikit byte: pilih kolom, partisi</td></tr>
<tr><td>Data bersarang</td><td>VARIANT dan FLATTEN</td><td>STRUCT, ARRAY, UNNEST (juga ada tipe JSON)</td></tr>
<tr><td>Membaca masa lalu</td><td>Time Travel 1 hari bawaan</td><td>Time Travel 7 hari bawaan; masa simpannya bisa diatur antara 2 dan 7 hari</td></tr>
<tr><td>Jadwal</td><td>Task</td><td>Scheduled query</td></tr></table></div>
<p>Dua gudang ini juga punya <code>QUALIFY</code>. Untuk pertanyaan "kategori mana yang paling laku", SQL intinya hampir sama; yang berbeda adalah cara data disimpan, dibayar, dan dijaga.</p>`,
      ],
      cek: {
        q: "Scheduled query harian perlu diisi ulang untuk seminggu yang lalu. Kenapa sebaiknya memakai <code>@run_date</code> dan bukan <code>CURRENT_DATE()</code>?",
        opsi: [
          { t: "Tanggalnya mengikuti jadwal yang diisi ulang", benar: true, kenapa: "Setiap jalan susulan membawa tanggalnya sendiri, sehingga hasilnya sama dengan seandainya jalan tepat waktu." },
          { t: "CURRENT_DATE() tidak diizinkan di BigQuery", kenapa: "Fungsinya ada. Masalahnya nilainya adalah hari query dijalankan." },
          { t: "@run_date membuat query tidak pernah ditagih", kenapa: "Parameter tidak mengubah byte yang dibaca." },
        ],
      },
      latihan: ["cloud-10-23"],
    },
  ],
  perintah: [
    { kelompok: "Snowflake: warehouse dan pemuatan", bentuk: "CREATE WAREHOUSE nama WAREHOUSE_SIZE = 'XSMALL' AUTO_SUSPEND = 60 AUTO_RESUME = TRUE", arti: "Membuat mesin hitung. Bawaan AUTO_SUSPEND 600 detik.", lain: true },
    { bentuk: "USE WAREHOUSE nama", arti: "Memilih warehouse untuk sesi.", lain: true },
    { bentuk: "CREATE FILE FORMAT f TYPE = CSV SKIP_HEADER = 1", arti: "Menyimpan cara membaca berkas. SKIP_HEADER bawaannya 0.", lain: true },
    { bentuk: "CREATE STAGE s\nPUT file:///data/a.csv @s", arti: "Tempat parkir berkas, lalu mengunggah dari laptop.", lain: true },
    { bentuk: "COPY INTO tabel FROM @s ON_ERROR = 'ABORT_STATEMENT'", arti: "Memuat berkas yang belum pernah dimuat. FORCE = TRUE bisa menggandakan baris.", lain: true },
    { bentuk: "COPY INTO tabel FROM @s VALIDATION_MODE = 'RETURN_ERRORS'", arti: "Memeriksa berkas tanpa memuat.", lain: true },
    { bentuk: "CREATE PIPE p AUTO_INGEST = TRUE AS COPY INTO tabel FROM @s", arti: "Snowpipe: memuat saat berkas tiba. Nama berkas yang sama diabaikan 14 hari.", lain: true },
    { kelompok: "Snowflake: mengolah", bentuk: "CREATE STREAM st ON TABLE tabel", arti: "Mencatat posisi perubahan. SELECT saja tidak memajukannya.", lain: true },
    { bentuk: "CREATE TASK t WAREHOUSE = w SCHEDULE = '5 MINUTES' WHEN SYSTEM$STREAM_HAS_DATA('st') AS ...\nALTER TASK t RESUME", arti: "Perintah terjadwal. Task baru berhenti sampai di-RESUME.", lain: true },
    { bentuk: "CREATE DYNAMIC TABLE dt TARGET_LAG = '10 minutes' WAREHOUSE = w AS SELECT ...", arti: "Hasil query yang disegarkan otomatis. Lag terkecil 60 detik.", lain: true },
    { bentuk: "SELECT kolom:a.b::int FROM t, LATERAL FLATTEN(INPUT => kolom:daftar) f", arti: "Membaca VARIANT dan memecah daftar. OUTER => TRUE mempertahankan yang kosong.", lain: true },
    { bentuk: "... QUALIFY ROW_NUMBER() OVER (PARTITION BY k ORDER BY u DESC) = 1", arti: "Menyaring menurut hasil window function.", lain: true },
    { kelompok: "Snowflake: simpan, pulihkan, jaga", bentuk: "ALTER TABLE t CLUSTER BY (kolom)", arti: "Mengumpulkan nilai berdekatan. Perapiannya memakan credit.", lain: true },
    { bentuk: "ALTER SESSION SET USE_CACHED_RESULT = FALSE", arti: "Mematikan pemakaian hasil simpanan saat mengukur.", lain: true },
    { bentuk: "SELECT * FROM t AT(OFFSET => -300)\nUNDROP TABLE t", arti: "Time Travel dan mengembalikan tabel yang dibuang.", lain: true },
    { bentuk: "CREATE TABLE salinan CLONE t", arti: "Zero-copy clone: penyimpanan bertambah hanya saat berubah.", lain: true },
    { bentuk: "GRANT SELECT ON ALL TABLES IN SCHEMA s TO ROLE r\nGRANT ROLE r TO USER u", arti: "Hak ke role, role ke pengguna.", lain: true },
    { bentuk: "ALTER TABLE t MODIFY COLUMN k SET MASKING POLICY p\nALTER TABLE t ADD ROW ACCESS POLICY q ON (k)", arti: "Menyamarkan kolom dan menyaring baris (paket Enterprise ke atas).", lain: true },
    { bentuk: "CREATE RESOURCE MONITOR m WITH CREDIT_QUOTA = 100 TRIGGERS ON 100 PERCENT DO SUSPEND\nALTER WAREHOUSE w SET RESOURCE_MONITOR = m", arti: "Batas credit warehouse. Tidak mencakup fitur serverless.", lain: true },
    { kelompok: "BigQuery", bentuk: "bq query --use_legacy_sql=false --dry_run 'SELECT ...'", arti: "Memperkirakan byte tanpa menjalankan.", lain: true },
    { bentuk: "bq query --maximum_bytes_billed=N 'SELECT ...'", arti: "Menolak query yang perkiraannya lebih besar dari N.", lain: true },
    { bentuk: "CREATE TABLE t (...) PARTITION BY DATE(kolom) CLUSTER BY a, b", arti: "Partisi dan urutan di dalamnya. Paling banyak 4 kolom cluster.", lain: true },
    { bentuk: "SELECT ... FROM t CROSS JOIN UNNEST(t.daftar) AS x", arti: "Memecah ARRAY. LEFT JOIN UNNEST mempertahankan yang kosong.", lain: true },
    { bentuk: "bq query --schedule='every day 02:05' --destination_table=d --replace 'SELECT @run_date ...'", arti: "Scheduled query; selang terpendek 5 menit.", lain: true },
  ],
  tsql: [],
  summary: [
    "Snowflake punya tiga lapisan: penyimpanan, virtual warehouse (mesin), dan cloud services (pengatur).",
    "Warehouse memakan credit selama menyala, minimal 60 detik tiap penyalaan. Bawaan auto-suspend 600 detik.",
    "Berkas diparkir di stage lalu dimuat dengan COPY INTO; Snowpipe melakukannya otomatis per berkas.",
    "Stream menunjukkan perubahan, task menjadwalkan, dynamic table mengurus penyegaran sebuah SELECT.",
    "VARIANT dan FLATTEN di Snowflake; STRUCT, ARRAY, dan UNNEST di BigQuery. QUALIFY ada di keduanya.",
    "Micro-partition dipilah otomatis; clustering key hanya untuk tabel sangat besar.",
    "Time Travel bawaan 1 hari (Snowflake) dan 7 hari (BigQuery). Fail-safe bukan untuk di-query.",
    "BigQuery on-demand ditagih per byte: pilih kolom, partisi, dan periksa dengan dry run.",
  ],
  jebakan: [
    "Virtual warehouse bukan gudang data: ia mesin, bukan tempat simpan.",
    "Snowpipe bawaan SKIP_FILE, COPY INTO bawaan ABORT_STATEMENT.",
    "Resource monitor tidak membatasi serverless.",
    "LIMIT tidak mengurangi byte yang ditagih di tabel BigQuery tanpa clustering.",
  ],
  sumber: [
    { judul: "Snowflake: key concepts and architecture", url: "https://docs.snowflake.com/en/user-guide/intro-key-concepts" },
    { judul: "Snowflake: overview of warehouses", url: "https://docs.snowflake.com/en/user-guide/warehouses-overview" },
    { judul: "Snowflake: COPY INTO table", url: "https://docs.snowflake.com/en/sql-reference/sql/copy-into-table" },
    { judul: "Snowflake: streams", url: "https://docs.snowflake.com/en/user-guide/streams-intro" },
    { judul: "Snowflake: micro-partitions", url: "https://docs.snowflake.com/en/user-guide/tables-clustering-micropartitions" },
    { judul: "BigQuery: pricing", url: "https://cloud.google.com/bigquery/pricing" },
    { judul: "BigQuery: partitioned tables", url: "https://docs.cloud.google.com/bigquery/docs/partitioned-tables" },
    { judul: "BigQuery: arrays", url: "https://docs.cloud.google.com/bigquery/docs/arrays" },
  ],
  drills,
};
