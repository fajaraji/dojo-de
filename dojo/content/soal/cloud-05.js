// Soal bab cloud-05. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const WILAYAH = `create schema latihan;
create table latihan.pesanan_wilayah as
select o.order_id, ci.island, o.status, o.order_ts
from app.orders as o
join app.customers as cu on cu.customer_id = o.customer_id
join app.cities as ci on ci.city_id = cu.city_id;`;

export const RLS_SUMATERA = `${WILAYAH}
create role analis_sumatera;
grant usage on schema latihan to analis_sumatera;
grant select on latihan.pesanan_wilayah to analis_sumatera;
create policy hanya_sumatera on latihan.pesanan_wilayah
  for select to analis_sumatera
  using (island = 'Sumatera');`;

export const WATERMARK = `create schema etl;
create table etl.load_watermark (table_name text primary key, last_loaded_at timestamp not null);
insert into etl.load_watermark values ('dw.fact_order', timestamp '2025-11-03 00:00:00');`;

export const drills = [
    {
      id: "cloud-05-01", kind: "choice",
      prompt: "Menurut study guide DP-700, bagaimana bobot ketiga domain ujiannya?",
      options: [
        "Ingest and transform data 50%, dua domain lain masing-masing 25%",
        "Ketiga domain masing-masing 30–35%",
        "Implement and manage 40–45%, dua domain lain masing-masing 25–30%",
        "Bobot tidak diumumkan",
      ],
      answer: 1,
      why: "Bagian Skills at a glance di study guide menulis ketiga domain dengan bobot 30–35%. Jadi tidak ada domain yang boleh dilewati.",
      hint: "Baca lagi tabel domain di bagian terakhir, tentang ujian DP-700.",
    },
    {
      id: "cloud-05-02", kind: "choice",
      prompt: "Analis keuangan TokoKita perlu membaca tabel di warehouse lewat T-SQL untuk laporan, tanpa mengubah notebook atau pipeline apa pun di workspace. Peran workspace mana yang paling sesuai?",
      options: ["Admin", "Member", "Contributor", "Viewer"],
      answer: 3,
      why: "Viewer bisa terhubung ke warehouse dan membaca datanya lewat T-SQL, tetapi tidak bisa menulis atau menjalankan item. Contributor ke atas memberi hak mengubah yang tidak dibutuhkan, melanggar prinsip hak paling kecil.",
      hint: "Cari peran terendah yang masih bisa membaca data lewat T-SQL.",
    },
    {
      id: "cloud-05-03", kind: "choice",
      prompt: "Tabel pesanan di database sumber TokoKita punya kolom <code>updated_at</code> yang diperbarui setiap kali status berubah. Kamu ingin menyalinnya ke lakehouse setiap jam, tanpa menulis kode dan tanpa menggandakan pesanan yang statusnya berubah. Pilihan mana yang paling tepat?",
      options: [
        "Copy job mode full copy dengan cara tulis append",
        "Copy job mode incremental copy dengan watermark <code>updated_at</code> dan cara tulis merge berkunci <code>order_id</code>",
        "Copy job mode incremental copy dengan watermark <code>order_ts</code> dan cara tulis append",
        "Dataflow Gen2 yang membaca seluruh tabel setiap jam lalu menambahkannya",
      ],
      answer: 1,
      why: "Incremental copy hanya mengambil baris baru atau berubah sejak putaran terakhir. updated_at ikut berubah saat status berubah, sedangkan order_ts tidak. Merge dengan kunci order_id memperbarui pesanan yang sudah ada, sedangkan append akan menambah baris kembar.",
      hint: "Dua keputusan: kolom watermark mana yang berubah saat status berubah, dan cara tulis mana yang tidak menggandakan baris.",
    },
    {
      id: "cloud-05-04", kind: "choice",
      prompt: "Tim pemasaran TokoKita terbiasa dengan Power Query di Excel. Mereka ingin membersihkan data kampanye berukuran kecil sampai sedang lalu menulisnya ke lakehouse, tanpa kode. Alat mana yang paling cocok?",
      options: ["Notebook PySpark", "Dataflow Gen2", "Eventstream", "Database project di Visual Studio Code"],
      answer: 1,
      why: "Dataflow Gen2 memakai Power Query Online tanpa kode dengan 300+ fungsi transformasi, dan bisa menulis ke lakehouse. Notebook butuh kode, eventstream untuk peristiwa yang datang terus-menerus, dan database project untuk skema warehouse.",
      hint: "Alat mana yang memakai tampilan yang sama dengan Power Query?",
    },
    {
      id: "cloud-05-05", kind: "choice",
      prompt: "Pemasok mengunggah berkas harga ke folder OneLake pada waktu yang tidak tentu. Pipeline pemuat harga harus jalan segera setelah berkas tiba. Apa yang dipasang?",
      options: [
        "Jadwal setiap menit sampai tahun 2099",
        "Pemicu peristiwa (event trigger) untuk berkas baru di OneLake",
        "Deployment pipeline",
        "Starter pool Spark",
      ],
      answer: 1,
      why: "Pemicu peristiwa menjalankan pipeline saat peristiwa terjadi, misalnya berkas dibuat di OneLake. Nama berkasnya bisa dibaca di pipeline lewat @pipeline()?.TriggerEvent?.FileName. Jadwal berjalan pada waktu tetap, bukan saat berkas tiba, sehingga bisa jalan tanpa berkas baru atau terlambat setelah berkas tiba.",
      hint: "Ada tiga cara menjalankan pipeline: manual, jadwal, dan satu lagi.",
    },
    {
      id: "cloud-05-06", kind: "choice",
      prompt: "Notebook dan pipeline TokoKita sudah diuji di workspace Development. Sekarang versi itu harus dipindahkan ke workspace Test, lalu ke Production. Alat apa yang dipakai untuk memindahkannya?",
      options: ["Git integration", "Deployment pipeline", "Sensitivity label", "Shortcut OneLake"],
      answer: 1,
      why: "Deployment pipeline menyalin item dari satu tahap (workspace) ke tahap berikutnya. Git integration mencatat versi definisi item di satu workspace yang terhubung ke satu branch; keduanya sering dipakai bersama, tetapi yang memindahkan antartahap adalah deployment pipeline.",
      hint: "Alat mana yang punya tahap Development, Test, dan Production?",
    },
    {
      id: "cloud-05-07", kind: "choice",
      prompt: "Sebuah skrip memuat pesanan ke Fabric Warehouse dengan satu perintah INSERT per pesanan, ribuan kali setiap malam. Prosesnya lambat dan query sesudahnya juga lambat. Perbaikan mana yang sesuai panduan resmi?",
      options: [
        "Tambahkan lebih banyak INSERT paralel, satu baris per perintah",
        "Muat per kelompok besar, misalnya dari berkas dengan COPY INTO atau dari tabel staging dengan INSERT ... SELECT / CTAS",
        "Ganti semua kolom varchar menjadi char",
        "Matikan statistik otomatis",
      ],
      answer: 1,
      why: "Panduan Warehouse meminta menghindari banyak INSERT, UPDATE, dan DELETE kecil karena merusak susunan berkas dan kinerja query. COPY INTO memberi kecepatan muat tertinggi. Panduan yang sama menyarankan varchar daripada char, dan statistik dikelola otomatis.",
      hint: "Masalahnya ada pada banyaknya perintah kecil.",
    },
    {
      id: "cloud-05-08", kind: "choice",
      prompt: "Setiap pukul 08:00 laporan TokoKita terasa lambat dan beberapa operasi ditolak. Kamu curiga kapasitas Fabric kehabisan daya. Di mana kamu memeriksa pemakaian CU dan kejadian throttling kapasitas itu?",
      options: ["Capacity Metrics app", "Query insights", "Lakehouse explorer", "Git integration"],
      answer: 0,
      why: "Capacity Metrics app menampilkan pemakaian CU, tren utilisasi, dan kejadian throttling kapasitas, dengan tampilan 14 hari. Query insights hanya berisi riwayat query di satu warehouse atau SQL analytics endpoint.",
      hint: "Masalahnya di tingkat kapasitas, bukan satu query.",
    },
    {
      id: "cloud-05-09", kind: "sql",
      setup: WATERMARK,
      prompt: "Tabel <code>etl.load_watermark</code> (dibuat otomatis) menyimpan watermark terakhir untuk <code>dw.fact_order</code>. Tiru satu putaran incremental copy: dari <code>raw.orders_batch2</code>, hitung baris yang <code>updated_at</code>-nya tidak lebih awal dari watermark itu, dan watermark baru (nilai <code>updated_at</code> terbesar dari baris yang terbaca). Tampilkan dua kolom: <code>baris_dibaca</code> dan <code>watermark_baru</code>. Ambil watermark dengan subquery, jangan ketik tanggalnya.",
      start: "select count(*) as baris_dibaca,\n       max(updated_at) as watermark_baru\nfrom raw.orders_batch2\nwhere ",
      solution: "select count(*) as baris_dibaca,\n       max(updated_at) as watermark_baru\nfrom raw.orders_batch2\nwhere updated_at >= (select last_loaded_at\n                     from etl.load_watermark\n                     where table_name = 'dw.fact_order');",
      checkNames: true,
      why: "Watermark 3 November 2025 pukul 00:00 meloloskan 203 baris, dan watermark baru menjadi 8 November 2025 pukul 00:02. Syarat >= membaca ulang baris yang waktunya sama dengan watermark; itu aman karena cara tulisnya merge.",
      hint: "Subquery skalar: (select last_loaded_at from etl.load_watermark where table_name = 'dw.fact_order').",
    },
    {
      id: "cloud-05-10", kind: "sql",
      setup: WATERMARK,
      prompt: "Masih dengan watermark yang sama, perkirakan apa yang dilakukan cara tulis merge berkunci <code>order_id</code> kalau tabel tujuannya <code>app.orders</code>. Untuk setiap baris batch2 yang lolos watermark, beri label <code>'perbarui'</code> kalau nomor pesanannya sudah ada di <code>app.orders</code> dan <code>'tambah'</code> kalau belum. Tampilkan <code>aksi</code> dan <code>baris</code> (jumlah baris), urut menurut <code>aksi</code> dari A ke Z.",
      solution: "select case when o.order_id is null then 'tambah' else 'perbarui' end as aksi,\n       count(*) as baris\nfrom raw.orders_batch2 as b\nleft join app.orders as o on o.order_id = b.order_id\nwhere b.updated_at >= (select last_loaded_at from etl.load_watermark\n                       where table_name = 'dw.fact_order')\ngroup by 1\norder by 1;",
      ordered: true,
      why: "21 baris punya nomor yang sudah ada sehingga diperbarui, dan 182 baris adalah pesanan baru sehingga ditambahkan. Dengan append, 21 pesanan itu akan muncul dua kali di tujuan.",
      hint: "LEFT JOIN ke app.orders; kalau o.order_id NULL, pesanannya belum ada.",
    },
    {
      id: "cloud-05-11", kind: "sql",
      prompt: "Tiru hasil fungsi masking <code>email()</code> Fabric untuk lima pelanggan dengan <code>customer_id</code> terkecil: huruf pertama email diikuti teks <code>XXX@XXXX.com</code>. Tampilkan <code>customer_id</code> dan <code>email_samaran</code>, urut menurut <code>customer_id</code>.",
      solution: "select customer_id,\n       left(email, 1) || 'XXX@XXXX.com' as email_samaran\nfrom app.customers\norder by customer_id\nlimit 5;",
      ordered: true, checkNames: true,
      why: "Fungsi email() menampilkan huruf pertama dan akhiran tetap .com, misalnya aXXX@XXXX.com. Bedanya, di Fabric penyamaran dipasang di kolom dan berlaku otomatis, sedangkan di sini kamu menulisnya di query.",
      hint: "LEFT(teks, 1) mengambil huruf pertama, || menyambung teks.",
    },
    {
      id: "cloud-05-12", kind: "sql",
      setup: `${WILAYAH}\ncreate role analis_jawa;\ngrant usage on schema latihan to analis_jawa;\ngrant select on latihan.pesanan_wilayah to analis_jawa;\nalter table latihan.pesanan_wilayah enable row level security;`,
      prompt: "Tabel <code>latihan.pesanan_wilayah</code> dan role <code>analis_jawa</code> sudah dibuat, izin baca sudah diberikan, dan RLS sudah dinyalakan, tetapi belum ada policy. Buat policy untuk SELECT oleh <code>analis_jawa</code> yang hanya meloloskan <code>island = 'Jawa'</code>. Lalu jalankan <code>set role analis_jawa;</code> dan tampilkan <code>island</code> dan <code>pesanan</code> (jumlah baris) per pulau.",
      start: "create policy hanya_jawa on latihan.pesanan_wilayah\n  for select to analis_jawa\n  using ( );\n\nset role analis_jawa;\n\nselect island, count(*) as pesanan\nfrom latihan.pesanan_wilayah\ngroup by island;",
      solution: "create policy hanya_jawa on latihan.pesanan_wilayah\n  for select to analis_jawa\n  using (island = 'Jawa');\n\nset role analis_jawa;\n\nselect island, count(*) as pesanan\nfrom latihan.pesanan_wilayah\ngroup by island;",
      why: "Analis Jawa hanya melihat 8.137 pesanan dari pulau Jawa. Tanpa policy sama sekali, tabel ber-RLS tidak menampilkan baris apa pun untuk role itu, karena PostgreSQL memakai aturan tolak bawaan.",
      hint: "Isi USING dengan syarat yang sama seperti di WHERE.",
    },
    {
      id: "cloud-05-13", kind: "fix",
      setup: RLS_SUMATERA,
      prompt: "Policy <code>hanya_sumatera</code> sudah dibuat, tetapi analis Sumatera masih melihat semua pulau. Perbaiki supaya query di bawah hanya mengembalikan pulau Sumatera. Tampilkan <code>island</code> dan <code>pesanan</code>.",
      start: "set role analis_sumatera;\n\nselect island, count(*) as pesanan\nfrom latihan.pesanan_wilayah\ngroup by island;",
      solution: "alter table latihan.pesanan_wilayah enable row level security;\n\nset role analis_sumatera;\n\nselect island, count(*) as pesanan\nfrom latihan.pesanan_wilayah\ngroup by island;",
      why: "Policy baru berlaku setelah RLS dinyalakan di tabel dengan ALTER TABLE ... ENABLE ROW LEVEL SECURITY. Perintah itu dijalankan sebelum SET ROLE, oleh akun pemilik tabel. Hasilnya satu baris: Sumatera, 1.624 pesanan.",
      hint: "Ada satu perintah ALTER TABLE yang wajib ada selain CREATE POLICY.",
    },
    {
      id: "cloud-05-14", kind: "explain",
      prompt: "Jelaskan dengan kalimatmu sendiri perbedaan row-level security, column-level security, dan dynamic data masking, lalu kenapa dynamic data masking saja tidak cukup untuk melindungi email pelanggan TokoKita.",
      model: "Row-level security menyaring baris: misalnya analis Sumatera hanya melihat pesanan pelanggan Sumatera, dan baris lain hilang diam-diam dari hasil. Column-level security menolak akses ke kolom tertentu: kalau tim layanan pelanggan tidak diberi izin kolom email, query yang menyebut email gagal dengan error izin. Dynamic data masking tidak menolak dan tidak menyaring; ia hanya menampilkan kolom dalam bentuk samaran, misalnya aXXX@XXXX.com, sementara data tersimpan tetap utuh. Karena kolomnya masih bisa dipakai di WHERE, orang yang boleh query bisa menebak isi aslinya dengan syarat berulang, misalnya mencari email yang diawali huruf tertentu dan berakhiran domain tertentu. Selain itu, Admin, Member, dan Contributor workspace tetap melihat data asli. Jadi DDM cocok untuk mencegah data terlihat tidak sengaja, sedangkan perlindungan sungguhan butuh CLS atau RLS dan pemberian hak sekecil mungkin.",
      hint: "Untuk tiap fitur, tanyakan: barisnya hilang, query-nya ditolak, atau hanya tampilannya yang diubah?",
    },
    {
      id: "cloud-05-15", kind: "explain",
      prompt: "Jelaskan dengan kalimatmu sendiri beda Git integration dan deployment pipeline di Fabric, dan bagaimana keduanya dipakai bersama.",
      model: "Git integration menghubungkan satu workspace ke satu branch repo Git, sehingga definisi item seperti notebook, pipeline, dan warehouse tercatat versinya, bisa ditinjau lewat pull request, dan bisa dikembalikan ke versi lama. Datanya sendiri tidak masuk Git. Deployment pipeline memindahkan item antartahap, misalnya dari workspace Development ke Test lalu ke Production, dengan menimpa item yang sudah dipasangkan di tahap tujuan. Polanya: tim bekerja di workspace Development yang terhubung ke Git, perubahan ditinjau dan digabung di repo, lalu deployment pipeline membawa versi yang sudah diuji ke Test dan Production.",
      hint: "Satu alat menjawab \"versi mana dan siapa yang mengubah\", satu lagi menjawab \"bagaimana pindah dari Test ke Production\".",
    },
    {
      id: "cloud-05-16", kind: "choice", level: "wawancara",
      prompt: "Pewawancara bertanya: \"Kolom email di warehouse sudah diberi mask <code>email()</code>. Tetapi kepala tim layanan pelanggan, yang perannya Contributor di workspace, tetap melihat email lengkap. Kenapa, dan apa yang kamu lakukan?\" Jawaban mana yang paling tepat?",
      options: [
        "Mask-nya rusak; hapus lalu pasang ulang.",
        "Admin, Member, dan Contributor punya izin CONTROL di warehouse, sehingga melihat data asli. Kalau ia tidak perlu mengubah item, turunkan ke Viewer atau beri izin item saja, lalu jangan beri UNMASK.",
        "Email hanya bisa disamarkan dengan sensitivity label.",
        "DDM hanya berlaku di lakehouse, bukan warehouse.",
      ],
      answer: 1,
      why: "Dokumentasi DDM Fabric menyebut pengguna di peran Admin, Member, atau Contributor punya CONTROL pada database sehingga melihat data tanpa samaran. Perbaikannya adalah hak paling kecil: peran yang cukup untuk membaca, tanpa UNMASK.",
      hint: "Siapa saja yang menurut dokumentasi melihat data asli secara bawaan?",
    },
    {
      id: "cloud-05-17", kind: "explain", level: "wawancara",
      prompt: "Pewawancara meminta: \"Rancang pemuatan harian pesanan TokoKita dari PostgreSQL ke Fabric, sampai siap dipakai laporan. Sebutkan alat, pola load, keamanan, dan cara kamu tahu kalau ada yang gagal.\"",
      model: "Saya memakai copy job dengan incremental copy dari tabel pesanan ke lakehouse lapisan mentah, dengan watermark updated_at karena kolom itu berubah setiap kali status berubah, dan cara tulis merge berkunci order_id supaya koreksi status tidak menggandakan pesanan. Pipeline harian lalu menjalankan copy job itu, diikuti notebook PySpark atau prosedur T-SQL yang membangun tabel fakta dan dimensi di warehouse. Pipeline dijadwalkan setiap pagi, dengan parameter tanggal untuk backfill dan email pemberitahuan kegagalan. Untuk keamanan, analis mendapat peran Viewer atau izin item saja, RLS membatasi baris per wilayah, CLS atau DDM menutup email dan telepon, dan tabel inti diberi sensitivity label. Definisi item disimpan lewat Git integration dan dipindahkan dari Development ke Production dengan deployment pipeline. Untuk pemantauan, saya memeriksa riwayat run di Monitor hub, pemakaian CU di Capacity Metrics app, dan query lambat lewat query insights. Saya juga menambahkan uji jumlah baris setelah muat, supaya selisih dengan sumber langsung terlihat.",
      hint: "Urutkan jawabanmu: ambil data, ubah data, jadwal, keamanan, perpindahan antartahap, pemantauan.",
    },
    {
      id: "cloud-05-18", kind: "sql",
      prompt: "Tulis SQL yang menjawab pertanyaan yang sama dengan KQL ini:<pre>web_events\n| where event_type == \"purchase\"\n| summarize pembelian = count() by hari = bin(event_ts, 1d)\n| where pembelian >= 20\n| sort by hari</pre>Tabelnya <code>raw.web_events</code>. Tampilkan <code>hari</code> sebagai tanggal dan <code>pembelian</code>, dengan urutan yang sama seperti hasil KQL-nya.",
      start: "select event_ts::date as hari, count(*) as pembelian\nfrom raw.web_events\ngroup by event_ts::date;",
      solution: "select event_ts::date as hari, count(*) as pembelian\nfrom raw.web_events\nwhere event_type = 'purchase'\ngroup by event_ts::date\nhaving count(*) >= 20\norder by hari desc;",
      ordered: true,
      why: "<code>bin(event_ts, 1d)</code> membulatkan waktu ke awal hari, sama dengan mengambil tanggalnya. <code>where</code> yang ditulis sesudah <code>summarize</code> menjadi HAVING. <code>sort by hari</code> tanpa arah berarti menurun, jadi di SQL harus ditulis DESC. Hasilnya tiga hari: 26, 23, dan 1 Oktober 2025.",
      hint: "Terjemahkan baris demi baris: WHERE, GROUP BY, HAVING, lalu ORDER BY. Ingat arah bawaan sort by di KQL.",
    },
    {
      id: "cloud-05-19", kind: "choice",
      prompt: "Tabel <code>penjualan</code> di eventhouse punya kolom <code>produk</code> dan <code>nilai</code>. Kamu butuh 10 produk dengan total nilai terbesar. Query KQL mana yang benar?",
      options: [
        "<code>penjualan | take 10</code>",
        "<code>penjualan | summarize total = sum(nilai) by produk | top 10 by total</code>",
        "<code>penjualan | summarize total = sum(nilai) by produk | sort by total asc | take 10</code>",
        "<code>penjualan | top 10 by nilai</code>",
      ],
      answer: 1,
      why: "Jumlahkan dulu per produk, lalu ambil sepuluh terbesar. <code>top</code> tanpa arah berarti dari yang terbesar. <code>take 10</code> sendirian mengambil baris mana saja, <code>sort by total asc</code> memberi sepuluh yang terkecil, dan <code>top 10 by nilai</code> memberi sepuluh transaksi terbesar, bukan sepuluh produk.",
      hint: "Ada dua pekerjaan: menjumlahkan per produk, lalu memilih yang terbesar.",
    },
    {
      id: "cloud-05-20", kind: "choice",
      prompt: "Laporan bulanan untuk direksi harus menyebut jumlah pelanggan yang persis. Rekanmu menulis <code>summarize pelanggan = dcount(customer_id)</code>. Apa saranmu?",
      options: [
        "Tidak perlu diubah, <code>dcount()</code> selalu menghitung persis",
        "Ganti dengan <code>count_distinct(customer_id)</code>, karena <code>dcount()</code> memberi perkiraan",
        "Ganti dengan <code>count()</code>, karena hasilnya sama dan lebih cepat",
        "Tambahkan <code>take 1</code> supaya hasilnya tidak berubah-ubah",
      ],
      answer: 1,
      why: "Menurut dokumentasi, <code>dcount()</code> menukar ketepatan dengan kecepatan, dan hasilnya bisa berbeda antar run. Itu cukup untuk grafik pemantauan, tetapi tidak untuk angka yang harus persis. <code>count()</code> menghitung semua baris, jadi pelanggan yang datang tiga kali terhitung tiga.",
      hint: "Huruf d di dcount berarti distinct. Persis atau perkiraan?",
    },
  ];
