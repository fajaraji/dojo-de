// Bab 17 bagian lanjutan: kode yang disimpan di database (tabel sementara, PL/pgSQL, function, procedure, trigger, sequence), dengan padanan T-SQL.
import { drills } from "./soal/sql-17.js";

const PESANAN = `create schema latihan;
create table latihan.pesanan (
  order_id   integer primary key,
  status     text,
  updated_at timestamp
);
insert into latihan.pesanan
select order_id, status, updated_at from app.orders;`;

const KIRIMAN = `${PESANAN}
create temp table kiriman as
select order_id, status, updated_at from raw.orders_batch2;`;

const LOG = `${PESANAN}
create table latihan.log_muat (
  nomor  integer generated always as identity,
  pesan  text
);`;

const RUSAK = `${LOG}
create table latihan.kiriman_rusak (
  order_id   integer,
  status     text,
  updated_at timestamp
);
insert into latihan.kiriman_rusak values
  (111445, 'returned',  '2025-11-01 04:00'),
  (200001, 'completed', '2025-11-01 05:00'),
  (200001, 'completed', '2025-11-01 05:00');`;

const PROSEDUR = `${PESANAN}
create procedure latihan.muat_pesanan()
language plpgsql
as $$
begin
  update latihan.pesanan p
  set status = k.status, updated_at = k.updated_at
  from raw.orders_batch2 k
  where p.order_id = k.order_id;

  insert into latihan.pesanan
  select k.order_id, k.status, k.updated_at
  from raw.orders_batch2 k
  where not exists (select 1 from latihan.pesanan p where p.order_id = k.order_id);
end $$;`;

const AUDIT = `${PESANAN}
create table latihan.audit_pesanan (
  nomor        integer generated always as identity,
  order_id     integer,
  status_lama  text,
  status_baru  text,
  diubah_oleh  text default current_user,
  waktu        timestamptz default now()
);`;

export default {
  id: "sql-17",
  part: "lanjut",
  title: "Kode yang disimpan di database",
  topik: "tabel sementara, PL/pgSQL, function, procedure, error, SQL dinamis, trigger, sequence, dan padanan T-SQL",
  lead: "Setiap malam seseorang membuka berkas berisi empat perintah, menyalinnya, lalu menjalankannya satu per satu. Di bab ini langkah itu kamu pindahkan ke dalam database sebagai satu program yang punya nama, menolak kiriman rusak, dan mencatat siapa mengubah apa. Kamu juga belajar membacanya dalam T-SQL, bahasa SQL Server.",
  minutes: 190,
  goals: [
    "Membuat tabel sementara di PostgreSQL dan SQL Server, dan memilih antara tabel sementara, tabel variabel, dan CTE.",
    "Menulis blok PL/pgSQL berisi variabel, cabang, perulangan, dan cursor, serta mengenali padanan T-SQL-nya.",
    "Membuat function yang mengembalikan satu nilai atau satu tabel, dan memberinya label IMMUTABLE atau STABLE dengan benar.",
    "Membungkus langkah pemuatan menjadi stored procedure berparameter yang dijalankan dengan CALL atau EXEC.",
    "Menangani error dengan EXCEPTION dan TRY...CATCH tanpa meninggalkan data setengah jadi.",
    "Menulis SQL dinamis yang aman dan menutup celah SQL injection.",
    "Mencatat perubahan dengan trigger, dan menjelaskan kenapa nomor dari sequence bisa bolong.",
    "Memutuskan logika mana yang pantas di database, mana di dbt atau Python.",
  ],
  terms: [
    { term: "tabel sementara", def: "Tabel yang hanya terlihat oleh sambungan yang membuatnya dan hilang sendiri paling lambat saat sambungan itu ditutup. Dipakai menampung hasil antara." },
    { term: "tabel variabel", def: "Di SQL Server: variabel bertipe tabel (DECLARE @t TABLE). Juga disebut variabel tabel (table variable). Umurnya hanya selama satu kelompok perintah atau satu procedure." },
    { term: "variabel", def: "Tempat bernama untuk menyimpan satu nilai selama sebuah program berjalan." },
    { term: "PL/pgSQL", def: "Bahasa pemrograman bawaan PostgreSQL: SQL ditambah variabel, cabang, perulangan, dan penanganan error. Padanannya di SQL Server adalah T-SQL." },
    { term: "cursor", def: "Penunjuk ke hasil sebuah query yang dibaca sedikit demi sedikit, biasanya satu baris setiap kali." },
    { term: "function", def: "Kode bernama yang disimpan di database, menerima masukan, mengembalikan nilai atau tabel, dan dipanggil di dalam query." },
    { term: "stored procedure", def: "Kode bernama yang disimpan di database dan dijalankan sebagai perintah tersendiri dengan CALL (PostgreSQL) atau EXEC (SQL Server)." },
    { term: "parameter", def: "Masukan atau keluaran bernama milik function atau procedure." },
    { term: "SQL dinamis", def: "Perintah SQL yang teksnya disusun saat program berjalan, lalu dijalankan." },
    { term: "SQL injection", def: "Serangan yang menyelipkan potongan SQL lewat isian, sehingga database menjalankan perintah yang tidak dimaksudkan penulis program." },
    { term: "trigger", def: "Function yang dijalankan database sendiri setiap kali sebuah tabel ditambah, diubah, atau dihapus isinya." },
    { term: "sequence", def: "Objek database yang membagikan nomor berurutan. Kolom identity memakainya di belakang layar." },
  ],
  introduces: ["CREATE TEMP TABLE", "DECLARE", "CREATE FUNCTION", "CREATE PROCEDURE", "CALL", "FORMAT()", "CREATE TRIGGER", "CREATE SEQUENCE", "NEXTVAL()", "CURRVAL()", "SETVAL()"],
  sections: [
    {
      title: "Empat perintah yang disalin setiap malam",
      topik: "CREATE TEMP TABLE, CREATE TABLE AS",
      isi: [
        `<p>Data engineer senior menunjukkan berkas bernama <code>muat_malam.sql</code>. Setiap malam rekanmu membukanya, menyalin isinya ke jendela query, dan menjalankannya. Isinya memuat kiriman pesanan susulan ke salinan tabel pesanan milik tim, yaitu <code>latihan.pesanan</code>.</p>
<p>Kirimannya ada di <code>raw.orders_batch2</code>, yang kamu kenal dari <a href="#sql-20">bab 17</a>: 365 baris, 290 di antaranya pesanan baru dan 75 pesanan lama yang statusnya berubah. Langkah pertama di berkas itu menyalin kiriman ke tabel penampung, supaya isinya bisa diperiksa dulu tanpa menyentuh sumbernya.</p>`,
        { sql: "create temp table kiriman as\nselect order_id, status, updated_at\nfrom raw.orders_batch2;\n\nselect status, count(*) as baris\nfrom kiriman\ngroup by status\norder by status;",
          note: "<code>create temp table … as select</code> membuat tabel baru dari hasil query: kolomnya mengikuti SELECT, isinya ikut disalin. Jumlahnya 73 + 109 + 15 + 168 = 365 baris." },
        `<p><code>TEMP</code> (atau <code>TEMPORARY</code>) membuatnya <b>tabel sementara</b>: hanya sambunganmu yang bisa melihatnya, dan PostgreSQL membuangnya sendiri saat sambungan ditutup. Selama sambungannya masih terbuka tabel itu tetap ada, jadi membuat <code>kiriman</code> sekali lagi ditolak dengan error <code>already exists</code>. Dua orang boleh punya <code>kiriman</code> masing-masing tanpa bentrok. Namanya tidak diberi skema, karena tabel sementara punya skema khusus. Selama ia ada, nama tanpa skema menunjuk ke tabel sementara, walaupun ada tabel tetap bernama sama.</p>
<p>Tanpa <code>TEMP</code>, perintah yang sama membuat tabel biasa. Bentuk ini disebut <b>CREATE TABLE AS</b>, dan sering dipakai untuk menyimpan hasil yang mahal dihitung.</p>
<h3>Kapan ia hilang</h3>
<div class="tw"><table class="t"><tr><th>Ditulis</th><th>Saat transaksi selesai (COMMIT)</th></tr>
<tr><td><code>on commit preserve rows</code> (bawaan)</td><td>tabel dan isinya tetap ada sampai sambungan ditutup</td></tr>
<tr><td><code>on commit delete rows</code></td><td>tabel tetap, isinya dikosongkan</td></tr>
<tr><td><code>on commit drop</code></td><td>tabelnya dibuang</td></tr></table></div>
<p>Satu hal yang sering luput: proses pembersih otomatis PostgreSQL (autovacuum) tidak bisa membaca tabel sementara, jadi statistiknya tidak terisi sendiri. Kalau tabel itu besar lalu di-join, jalankan <code>analyze kiriman;</code> setelah diisi, supaya planner (bagian PostgreSQL yang memilih cara menjalankan query) tahu ukurannya.</p>`,
      ],
      cek: {
        q: "Skrip malammu membuat <code>create temp table kiriman</code> dan sambungannya dibiarkan hidup oleh aplikasi. Besok skrip yang sama jalan lagi di sambungan itu. Apa yang terjadi?",
        opsi: [
          { t: "Perintah create gagal karena tabelnya masih ada", benar: true, kenapa: "Tabel sementara hidup selama sambungan hidup. Buang dulu dengan drop table, atau pakai on commit drop." },
          { t: "Tabel lama diganti otomatis oleh yang baru", kenapa: "CREATE TABLE tidak pernah menimpa tabel yang sudah ada, sementara maupun tetap." },
          { t: "Baris baru ditambahkan ke tabel lama", kenapa: "CREATE TABLE AS membuat tabel, bukan menambah baris. Menambah baris memakai INSERT." },
        ],
      },
      latihan: ["sql-17-01"],
    },
    {
      title: "Berkas yang sama di SQL Server, penuh tanda pagar",
      topik: "#tabel, tabel variabel, SELECT INTO",
      isi: [
        `<p>Tim keuangan memakai SQL Server, dan berkas mereka kelihatan lain: nama tabel diawali <code>#</code>. Di sana tanda pagar itulah yang berarti sementara. Contoh berikut hanya dibaca, karena mesin di halaman ini PostgreSQL.</p>
<pre>SELECT order_id, status, updated_at
INTO #kiriman                     -- tabel sementara, hanya sambungan ini
FROM raw.orders_batch2;

DECLARE @ringkas TABLE (status varchar(20), baris int);   -- tabel variabel
INSERT INTO @ringkas
SELECT status, COUNT(*) FROM #kiriman GROUP BY status;</pre>
<p><code>SELECT … INTO</code> membuat tabel baru dari hasil query, padanan CREATE TABLE AS. Satu pagar (<code>#kiriman</code>) berarti hanya sambunganmu. Dua pagar (<code>##kiriman</code>) berarti semua sambungan bisa melihatnya. Tabel <code>#</code> yang dibuat di dalam procedure dibuang saat procedure itu selesai; yang lain bertahan sampai sambungan ditutup.</p>
<p><code>DECLARE @ringkas TABLE</code> membuat <b>tabel variabel</b> (table variable, sering juga ditulis variabel tabel). Umurnya hanya satu kelompok perintah atau satu procedure. SQL Server tidak menyimpan statistik untuknya dan tidak mendukung CREATE INDEX di atasnya, jadi dokumentasinya menyarankan tabel <code>#</code> kalau barisnya banyak (patokannya lebih dari 100). Isinya juga tidak ikut dibatalkan oleh ROLLBACK, sehingga bisa dipakai menyimpan catatan kesalahan.</p>
<p>PostgreSQL juga menerima <code>SELECT … INTO temp</code>:</p>`,
        { sql: "select order_id, status\ninto temp baru_selesai\nfrom raw.orders_batch2\nwhere status = 'completed';\n\nselect count(*) as baris from baru_selesai;",
          note: "73 baris. Di dalam PL/pgSQL, yang baru muncul di halaman berikutnya, <code>SELECT INTO</code> berarti lain: mengisi variabel. Karena itu di PostgreSQL biasakan menulis CREATE TABLE AS." },
        `<div class="tw"><table class="t"><tr><th>Pilihan</th><th>Umur</th><th>Pakai kalau</th></tr>
<tr><td>CTE (<a href="#sql-08">bab 11</a>)</td><td>satu perintah</td><td>hasil antara dipakai sekali</td></tr>
<tr><td>Tabel sementara</td><td>satu sambungan</td><td>dipakai beberapa perintah, perlu diperiksa atau di-index</td></tr>
<tr><td>Tabel variabel (SQL Server)</td><td>satu procedure</td><td>barisnya sedikit</td></tr>
<tr><td>Tabel tetap</td><td>sampai dibuang</td><td>dipakai orang atau proses lain</td></tr></table></div>`,
      ],
      cek: {
        q: "Di SQL Server, sebuah procedure membuat <code>#hasil</code> lalu selesai. Kamu yang memanggilnya menjalankan <code>SELECT * FROM #hasil</code>. Apa hasilnya?",
        opsi: [
          { t: "Error, tabelnya sudah dibuang bersama procedure", benar: true, kenapa: "Tabel sementara yang dibuat procedure dibuang begitu procedure selesai, dan pemanggilnya tidak pernah bisa melihatnya." },
          { t: "Isinya terbaca karena sambungannya sama", kenapa: "Itu berlaku untuk tabel pagar yang dibuat langsung oleh sambungan, bukan di dalam procedure." },
          { t: "Terbaca kalau namanya ditulis dengan skema dbo", kenapa: "Skema yang ditulis untuk tabel sementara diabaikan, dan tabelnya memang sudah tidak ada." },
        ],
      },
      latihan: ["sql-17-02"],
    },
    {
      title: "Angka yang harus diingat dari satu langkah ke langkah berikutnya",
      topik: "DO, DECLARE, variabel",
      isi: [
        `<p>Di akhir berkas malam, rekanmu menghitung pesanan baru, mencatat angkanya di kertas, lalu mengetiknya ke pesan untuk tim. SQL biasa tidak punya tempat untuk menyimpan angka itu. <b>PL/pgSQL</b> punya: bahasa pemrograman bawaan PostgreSQL yang menambahkan <b>variabel</b>, cabang, dan perulangan (langkah yang diulang) ke SQL.</p>
<p>Cara paling cepat mencobanya adalah <b>blok DO</b>: kode yang dijalankan sekali dan tidak disimpan.</p>`,
        { setup: `${LOG}
create temp table kiriman as
select order_id, status, updated_at from raw.orders_batch2;`,
          sql: "do $$\ndeclare\n  v_baru integer;\n  v_lama integer;\nbegin\n  select count(*) into v_baru from kiriman k\n  where not exists (select 1 from latihan.pesanan p where p.order_id = k.order_id);\n\n  v_lama := (select count(*) from kiriman) - v_baru;\n\n  insert into latihan.log_muat (pesan)\n  values ('baru ' || v_baru || ', berubah ' || v_lama);\nend $$;\n\nselect pesan from latihan.log_muat;" },
        `<p>Bacanya dari atas. <code>DECLARE</code> mendaftar variabel beserta tipenya. <code>BEGIN … END</code> membungkus langkahnya (BEGIN di sini tidak memulai transaksi). <code>select … into v_baru</code> menyimpan hasil query ke variabel, dan <code>:=</code> mengisi variabel dengan hitungan. Tanda <code>$$</code> mengapit isi program, supaya tanda kutip di dalamnya tidak perlu digandakan.</p>
<p>Blok DO tidak bisa mengembalikan tabel. Karena itu hasilnya ditulis ke <code>latihan.log_muat</code>, lalu dibaca dengan SELECT biasa.</p>
<aside class="jebak"><p><code>select … into variabel</code> tidak protes kalau query menghasilkan nol baris (variabelnya menjadi NULL) atau banyak baris (diambil yang pertama). Tulis <code>into strict</code> supaya keduanya menjadi error.</p></aside>
<h3>Di SQL Server</h3>
<p>T-SQL tidak butuh blok khusus. Variabel diawali <code>@</code> dan hidup sampai kelompok perintahnya selesai.</p>
<pre>DECLARE @baru int, @lama int;

SELECT @baru = COUNT(*) FROM #kiriman k
WHERE NOT EXISTS (SELECT 1 FROM latihan.pesanan p WHERE p.order_id = k.order_id);

SET @lama = (SELECT COUNT(*) FROM #kiriman) - @baru;</pre>`,
      ],
      cek: {
        q: "Blok DO menjalankan <code>select status into v_status from latihan.pesanan where order_id = 999</code>, padahal nomor itu tidak ada. Tanpa STRICT, apa isi <code>v_status</code>?",
        opsi: [
          { t: "NULL, dan bloknya jalan terus", benar: true, kenapa: "Tanpa STRICT, nol baris bukan error. Itu sebabnya salah ketik nomor bisa lolos diam-diam." },
          { t: "Teks kosong", kenapa: "PostgreSQL tidak menukar ketiadaan baris menjadi teks kosong; variabelnya menjadi NULL." },
          { t: "Bloknya berhenti dengan error", kenapa: "Itu perilaku INTO STRICT, yang harus ditulis sendiri." },
        ],
      },
      latihan: ["sql-17-03"],
    },
    {
      title: "Kalau kirimannya kosong, jangan lanjut",
      topik: "IF, ELSIF, RAISE",
      isi: [
        `<p>Minggu lalu sistem tempat data berasal mati dan kirimannya kosong. Skrip tetap jalan, laporan pagi menulis "0 pesanan baru", dan baru siang hari ada yang curiga. Program yang baik berhenti dengan pesan jelas.</p>`,
        { setup: `create temp table kiriman as
select order_id from raw.orders_batch2 where order_id < 0;`, siap: "tabel sementara <code>kiriman</code> yang kosong",
          galat: "P0001",
          sql: "do $$\ndeclare\n  v_baris integer;\nbegin\n  select count(*) into v_baris from kiriman;\n\n  if v_baris = 0 then\n    raise exception 'kiriman kosong, pemuatan dihentikan';\n  elsif v_baris < 100 then\n    raise warning 'kiriman hanya % baris', v_baris;\n  else\n    raise notice 'kiriman % baris', v_baris;\n  end if;\nend $$;",
          note: "Pesan error memakai kalimat yang kamu tulis. Kode <code>P0001</code> adalah kode bawaan untuk error buatan sendiri lewat RAISE." },
        `<p>Bentuk cabangnya <code>IF syarat THEN … ELSIF syarat THEN … ELSE … END IF;</code>. Perhatikan ejaannya: <code>ELSIF</code>, tanpa huruf E di tengah. Syarat yang bernilai NULL dianggap tidak benar, sehingga jatuh ke ELSE.</p>
<p><code>RAISE</code> punya beberapa tingkat. <code>exception</code> menghentikan program dan membatalkan perubahannya. <code>warning</code> dan <code>notice</code> hanya mengirim pesan ke pemanggil, lalu program jalan terus. Pesan notice tidak ditampilkan di halaman ini. Tanda <code>%</code> di pesan diganti nilai variabel sesudahnya.</p>
<h3>Di SQL Server</h3>
<p>Tidak ada THEN dan END IF. Kalau cabangnya lebih dari satu perintah, bungkus dengan <code>BEGIN … END</code>; lupa membungkus membuat hanya perintah pertama yang ikut syarat.</p>
<pre>IF (SELECT COUNT(*) FROM #kiriman) = 0
BEGIN
    THROW 50001, 'kiriman kosong, pemuatan dihentikan', 1;
END
ELSE
    PRINT 'lanjut';</pre>`,
      ],
      cek: {
        q: "Di T-SQL kamu menulis <code>IF @n = 0</code> lalu dua perintah di baris berikutnya tanpa BEGIN … END, dan @n bernilai 5. Apa yang jalan?",
        opsi: [
          { t: "Hanya perintah yang kedua", benar: true, kenapa: "IF hanya memayungi satu perintah. Yang kedua berada di luar syarat dan selalu jalan." },
          { t: "Tidak satu pun dari keduanya", kenapa: "Indentasi tidak berpengaruh di T-SQL; hanya perintah pertama yang dipayungi IF." },
          { t: "Keduanya, karena syaratnya diabaikan", kenapa: "Syaratnya tetap dipakai untuk perintah pertama, yang dilewati karena @n bukan 0." },
        ],
      },
      latihan: ["sql-17-04"],
    },
    {
      title: "Satu per satu, atau sekaligus?",
      topik: "FOR, WHILE, LOOP",
      isi: [
        `<p>Tim pemasaran minta ringkasan per channel untuk delapan pesanan pada 21 September 2024. Rekan yang terbiasa menulis Python menulis perulangan: untuk setiap channel, hitung, lalu simpan.</p>`,
        { setup: "create schema latihan;\ncreate table latihan.ringkas (channel text, pesanan integer, ongkir numeric);",
          sql: "do $$\ndeclare\n  c text;\nbegin\n  for c in select distinct channel from app.orders order by channel loop\n    insert into latihan.ringkas\n    select c, count(*), sum(shipping_fee) from app.orders\n    where channel = c and order_id between 104487 and 104494;\n  end loop;\nend $$;\n\nselect * from latihan.ringkas order by channel;" },
        `<p><code>FOR … IN query LOOP … END LOOP</code> menjalankan isi perulangan sekali untuk setiap baris hasil query. Ada juga <code>FOR i IN 1..10 LOOP</code> untuk hitungan angka, <code>WHILE syarat LOOP</code> yang berputar selama syaratnya benar, dan <code>LOOP</code> polos yang dihentikan dengan <code>EXIT WHEN syarat</code>. <code>CONTINUE</code> melompat ke putaran berikutnya.</p>
<p>Hasilnya benar, tetapi ini tiga kali membaca tabel dan satu blok program untuk pekerjaan satu perintah:</p>`,
        { setup: "create schema latihan;\ncreate table latihan.ringkas (channel text, pesanan integer, ongkir numeric);",
          sql: "insert into latihan.ringkas\nselect channel, count(*), sum(shipping_fee)\nfrom app.orders\nwhere order_id between 104487 and 104494\ngroup by channel;\n\nselect * from latihan.ringkas order by channel;",
          note: "android 3 pesanan, ios 1, web 4. Sama persis." },
        `<p>SQL bekerja atas sekumpulan baris sekaligus, dan database paling cepat kalau dibiarkan begitu. Perulangan pantas dipakai kalau yang diulang adalah <b>perintahnya</b>, misalnya membuat satu tabel per bulan atau menghapus data lama 10.000 baris demi 10.000 baris supaya tidak ada satu transaksi raksasa.</p>
<h3>Di SQL Server</h3>
<p>Di SQL Server perulangannya <code>WHILE</code> saja, dengan <code>BREAK</code> dan <code>CONTINUE</code>.</p>
<pre>DECLARE @i int = 1;
WHILE @i &lt;= 3
BEGIN
    PRINT CONCAT('putaran ', @i);
    SET @i += 1;          -- lupa baris ini: berputar tanpa henti
END</pre>`,
      ],
      cek: {
        q: "Kamu harus menaikkan harga semua produk merek Prima 5%. Mana yang dipilih?",
        opsi: [
          { t: "Satu UPDATE dengan WHERE brand = 'Prima'", benar: true, kenapa: "Satu perintah mengubah semua baris yang cocok, lebih singkat dan lebih cepat daripada mengulang per produk." },
          { t: "FOR tiap produk, lalu UPDATE satu baris", kenapa: "Hasilnya sama, tetapi database mengerjakan satu UPDATE untuk setiap produk." },
          { t: "WHILE dengan penghitung nomor produk", kenapa: "Nomor yang bolong membuat hitungan rapuh, dan tetap satu perintah per baris." },
        ],
      },
      latihan: ["sql-17-05"],
    },
    {
      title: "Cursor: membaca baris demi baris",
      topik: "cursor",
      isi: [
        `<p>Di procedure lama warisan tim, kamu menemukan 40 baris berisi <code>OPEN</code>, <code>FETCH</code>, dan <code>CLOSE</code>. Itu <b>cursor</b>: penunjuk ke hasil query yang dibaca sedikit demi sedikit.</p>`,
        { setup: "create schema latihan;\ncreate table latihan.catatan (urutan integer generated always as identity, isi text);",
          sql: "do $$\ndeclare\n  kursor cursor for\n    select order_id, status from app.orders\n    where order_id between 104487 and 104489 order by order_id;\n  r record;\nbegin\n  open kursor;\n  loop\n    fetch kursor into r;\n    exit when not found;\n    insert into latihan.catatan (isi) values (r.order_id || ' ' || r.status);\n  end loop;\n  close kursor;\nend $$;\n\nselect * from latihan.catatan order by urutan;" },
        `<p>Empat langkahnya selalu sama: <code>DECLARE</code> menyebut query-nya, <code>OPEN</code> menjalankannya, <code>FETCH</code> mengambil baris berikutnya ke variabel, <code>CLOSE</code> melepasnya. <code>record</code> adalah variabel yang menampung satu baris utuh, dan <code>found</code> bernilai salah setelah FETCH tidak mendapat baris.</p>
<p>Di PL/pgSQL kamu jarang perlu menulisnya sendiri, karena perulangan <code>FOR r IN query</code> sudah memakai cursor di belakang layar, termasuk membuka dan menutupnya.</p>
<h3>Di SQL Server</h3>
<pre>DECLARE @id int;
DECLARE kursor CURSOR LOCAL FAST_FORWARD FOR
    SELECT order_id FROM app.orders WHERE order_id BETWEEN 104487 AND 104489;
OPEN kursor;
FETCH NEXT FROM kursor INTO @id;
WHILE @@FETCH_STATUS = 0          -- 0 artinya FETCH terakhir berhasil
BEGIN
    PRINT @id;
    FETCH NEXT FROM kursor INTO @id;   -- lupa baris ini: berputar di baris pertama
END
CLOSE kursor;
DEALLOCATE kursor;                -- membebaskan sumber dayanya</pre>
<p><code>LOCAL</code> membatasi cursor ke procedure ini. <code>FAST_FORWARD</code> berarti hanya maju dan hanya baca, pilihan paling ringan.</p>
<aside class="kerja"><p>Kalau di review kamu melihat cursor yang isinya cuma UPDATE atau INSERT per baris, usulkan satu perintah atas seluruh baris. Cursor pantas untuk pekerjaan yang memang harus satu per satu, misalnya memanggil sebuah procedure untuk setiap tabel.</p></aside>`,
      ],
      cek: {
        q: "Sebuah cursor SQL Server berputar tanpa henti dan terus mencetak nomor yang sama. Apa yang hampir pasti terlupa?",
        opsi: [
          { t: "FETCH NEXT di akhir isi perulangan", benar: true, kenapa: "Tanpa FETCH berikutnya, variabel dan @@FETCH_STATUS tidak pernah berubah." },
          { t: "DEALLOCATE setelah CLOSE", kenapa: "Itu membebaskan sumber daya sesudah perulangan selesai, tidak memengaruhi putarannya." },
          { t: "Pilihan LOCAL pada DECLARE", kenapa: "LOCAL hanya mengatur siapa yang bisa melihat cursor, bukan kapan ia maju." },
        ],
      },
      latihan: ["sql-17-06"],
    },
    {
      title: "Rumus yang sama di tiga laporan",
      topik: "CREATE FUNCTION, IMMUTABLE, STABLE, VOLATILE",
      isi: [
        `<p>Nilai bersih satu baris pesanan, <code>qty * unit_price - discount</code>, diketik ulang di banyak query. View dari <a href="#sql-13">bab 19</a> bisa menyimpan query, tetapi tidak bisa menerima masukan. <b>Function</b> bisa: kode bernama yang menerima <b>parameter</b> (masukan bernama) dan mengembalikan nilai.</p>`,
        { setup: "create schema latihan;", siap: "skema <code>latihan</code> yang masih kosong",
          sql: "create function latihan.nilai_bersih(p_qty integer, p_harga numeric, p_potongan numeric)\nreturns numeric\nlanguage sql\nimmutable\nas $$\n  select p_qty * p_harga - p_potongan\n$$;\n\nselect line_no, latihan.nilai_bersih(qty, unit_price, discount) as nilai\nfrom app.order_items\nwhere order_id = 104490\norder by line_no;",
          note: "Bacanya: buat function bernama latihan.nilai_bersih, tiga masukan, hasilnya numeric, ditulis dalam SQL, isinya satu SELECT. Sesudah itu ia dipakai seperti ROUND atau UPPER. Tiga baris pesanan 104490 berjumlah 1.234.500." },
        `<p><code>language sql</code> untuk isi yang cukup satu atau beberapa query. <code>language plpgsql</code> kalau butuh variabel atau cabang, dan hasilnya dikirim dengan <code>RETURN</code>. <code>create or replace function</code> menimpa yang lama, asalkan tipe masukan dan tipe hasilnya tetap.</p>
<h3>Tiga label yang menentukan cara database memanggilnya</h3>
<div class="tw"><table class="t"><tr><th>Label</th><th>Janji kamu ke database</th><th>Contoh</th></tr>
<tr><td><code>IMMUTABLE</code></td><td>masukan sama, hasil sama selamanya, tidak membaca tabel</td><td>hitungan murni</td></tr>
<tr><td><code>STABLE</code></td><td>hasil sama selama satu perintah, hanya membaca</td><td>mencari harga di tabel</td></tr>
<tr><td><code>VOLATILE</code> (bawaan)</td><td>tidak ada janji; dipanggil ulang tiap baris</td><td>random(), mengubah data</td></tr></table></div>
<p>Makin ketat labelnya, makin banyak database boleh menghemat panggilan. Database tidak memeriksa janjimu. Function yang membaca tabel tetapi dilabeli IMMUTABLE bisa dihitung sekali lalu nilai basinya dipakai terus.</p>
<h3>Di SQL Server</h3>
<pre>CREATE OR ALTER FUNCTION latihan.nilai_bersih
    (@qty int, @harga decimal(12,2), @potongan decimal(12,2))
RETURNS decimal(14,2)
AS
BEGIN
    RETURN @qty * @harga - @potongan;
END;</pre>
<p>Function di SQL Server tidak boleh mengubah data di tabel. Function yang mengembalikan satu nilai bisa memperlambat query besar. SQL Server 2019 ke atas meleburkan sebagian ke dalam query (scalar UDF inlining), tetapi tidak semuanya bisa.</p>`,
      ],
      cek: {
        q: "Sebuah function membaca <code>app.products</code> untuk mengembalikan harga terkini. Label paling ketat yang masih jujur?",
        opsi: [
          { t: "STABLE", benar: true, kenapa: "Ia hanya membaca, dan hasilnya tetap selama satu perintah, tetapi berubah kalau tabel diubah." },
          { t: "IMMUTABLE", kenapa: "Harga bisa berubah, jadi masukan yang sama tidak menjamin hasil yang sama selamanya." },
          { t: "VOLATILE", kenapa: "Jujur, tetapi bukan yang paling ketat: database kehilangan kesempatan menghemat panggilan." },
        ],
      },
      latihan: ["sql-17-07"],
    },
    {
      title: "Layanan pelanggan minta isi pesanan, cukup sebut nomornya",
      topik: "RETURNS TABLE, RETURN QUERY",
      isi: [
        `<p>Layanan pelanggan berkali-kali minta daftar barang satu pesanan. Function juga bisa mengembalikan banyak baris dan kolom, lalu dipakai di FROM seperti tabel.</p>`,
        { setup: "create schema latihan;", siap: "skema <code>latihan</code> yang masih kosong",
          sql: "create function latihan.isi_pesanan(p_order integer)\nreturns table (baris integer, produk text, qty integer, nilai numeric)\nlanguage sql\nstable\nas $$\n  select i.line_no, p.product_name, i.qty, i.qty * i.unit_price - i.discount\n  from app.order_items i\n  join app.products p on p.product_id = i.product_id\n  where i.order_id = p_order\n$$;\n\nselect * from latihan.isi_pesanan(104490) order by baris;" },
        `<p><code>RETURNS TABLE (…)</code> menyebut nama dan tipe setiap kolom hasil. Urutan kolom di SELECT harus sama dengan daftar itu, dan tipenya harus cocok. Kalau tidak, function ditolak atau gagal saat dipanggil.</p>
<p>Di PL/pgSQL, hasil query dikirim dengan <code>RETURN QUERY</code>, dan boleh diselingi cabang:</p>
<pre>create function latihan.isi_pesanan(p_order integer)
returns table (baris integer, produk text) language plpgsql stable as $$
begin
  if p_order is null then
    raise exception 'nomor pesanan wajib diisi';
  end if;
  return query
    select i.line_no, p.product_name
    from app.order_items i join app.products p using (product_id)
    where i.order_id = p_order;
end $$;</pre>
<p>Karena tampil di FROM, hasilnya bisa disaring, di-join, atau diringkas. Dengan LATERAL dari <a href="#sql-16">bab 23</a>, ia bisa dipanggil untuk setiap baris tabel lain.</p>
<h3>Di SQL Server</h3>
<p>Padanannya function bernilai tabel. Bentuk satu SELECT (inline) diperlakukan hampir seperti view berparameter dan biasanya cepat. Bentuk berisi banyak perintah mengisi tabel variabel lebih dulu, dengan kelemahan tabel variabel tadi.</p>
<pre>CREATE FUNCTION latihan.isi_pesanan (@order int)
RETURNS TABLE
AS
RETURN (
    SELECT line_no, product_id, qty
    FROM app.order_items
    WHERE order_id = @order
);</pre>`,
      ],
      cek: {
        q: "Bagaimana memanggil function yang dibuat dengan RETURNS TABLE supaya kolomnya terpisah-pisah?",
        opsi: [
          { t: "select * from latihan.isi_pesanan(104490)", benar: true, kenapa: "Function bernilai tabel diperlakukan seperti tabel di bagian FROM, sehingga setiap kolom berdiri sendiri." },
          { t: "call latihan.isi_pesanan(104490)", kenapa: "CALL hanya untuk procedure. Function dipanggil di dalam query." },
          { t: "select latihan.isi_pesanan from app.orders", kenapa: "Tanpa kurung dan masukan, itu dibaca sebagai nama kolom yang tidak ada." },
        ],
      },
      latihan: ["sql-17-08"],
    },
    {
      title: "Empat perintah malam menjadi satu nama",
      topik: "CREATE PROCEDURE, CALL, EXEC",
      isi: [
        `<p>Sekarang inti berkas malam: ubah pesanan lama, tambahkan yang baru. Kamu ingin siapa pun cukup menjalankan satu baris, tanpa menyalin apa-apa. Itu <b>stored procedure</b>: program bernama yang disimpan di database.</p>`,
        { setup: PESANAN,
          sql: "create procedure latihan.muat_pesanan()\nlanguage plpgsql\nas $$\nbegin\n  update latihan.pesanan p\n  set status = k.status, updated_at = k.updated_at\n  from raw.orders_batch2 k\n  where p.order_id = k.order_id;\n\n  insert into latihan.pesanan\n  select k.order_id, k.status, k.updated_at\n  from raw.orders_batch2 k\n  where not exists (select 1 from latihan.pesanan p where p.order_id = k.order_id);\nend $$;\n\ncall latihan.muat_pesanan();\ncall latihan.muat_pesanan();\n\nselect count(*) as baris from latihan.pesanan;",
          note: "12.007 + 290 = 12.297. Procedure dipanggil dua kali dan hasilnya tetap, karena urutannya ubah dulu lalu tambah yang belum ada. Sifat idempoten dari <a href=\"#sql-20\">bab 17</a> tetap harus kamu rancang sendiri." },
        `<p><code>CALL</code> menjalankan procedure. Bedanya dengan function:</p>
<div class="tw"><table class="t"><tr><th></th><th>Function</th><th>Procedure</th></tr>
<tr><td>Dipanggil</td><td>di dalam query: SELECT, WHERE, FROM</td><td>sendirian: CALL</td></tr>
<tr><td>Hasil</td><td>nilai atau tabel</td><td>tidak ada, kecuali parameter keluaran</td></tr>
<tr><td>COMMIT di dalamnya</td><td>tidak boleh</td><td>boleh, di PostgreSQL</td></tr>
<tr><td>Cocok untuk</td><td>menghitung dan membaca</td><td>langkah yang mengubah data</td></tr></table></div>
<p><b>COMMIT di dalam procedure</b> membuat pekerjaan besar bisa disimpan sepotong-sepotong. Halaman ini tidak bisa menjalankannya, karena setiap contoh berada di dalam transaksi yang selalu dibatalkan. Syaratnya, procedure dipanggil di luar transaksi (bukan sesudah <code>begin</code>), dan COMMIT tidak boleh berada di blok yang punya penanganan error.</p>
<h3>Di SQL Server</h3>
<pre>CREATE OR ALTER PROCEDURE latihan.muat_pesanan
AS
BEGIN
    SET NOCOUNT ON;       -- jangan kirim pesan "(n rows affected)"
    UPDATE ... ;
    INSERT ... ;
END;
GO
EXEC latihan.muat_pesanan;</pre>
<p><code>EXEC</code> (singkatan EXECUTE) padanan CALL. Procedure SQL Server juga boleh langsung mengembalikan hasil SELECT. Jangan menamai procedure dengan awalan <code>sp_</code>: awalan itu dipakai procedure sistem.</p>`,
      ],
      cek: {
        q: "Kamu ingin hasil sebuah hitungan bisa ditulis di WHERE sebuah query. Buat apa?",
        opsi: [
          { t: "Function", benar: true, kenapa: "Function mengembalikan nilai dan boleh dipanggil di bagian mana pun dari query." },
          { t: "Procedure", kenapa: "Procedure hanya bisa dijalankan dengan CALL, tidak bisa diselipkan di dalam query." },
          { t: "Blok DO", kenapa: "Blok DO dijalankan sekali, tidak punya nama, dan tidak mengembalikan apa pun." },
        ],
      },
      latihan: ["sql-17-09"],
    },
    {
      title: "Berapa baris yang tadi berubah?",
      topik: "parameter IN, OUT, INOUT, OUTPUT",
      isi: [
        `<p>Tim ingin pesan pagi berisi dua angka: berapa pesanan diubah dan berapa ditambah. Procedure mengirimnya lewat parameter keluaran.</p>`,
        { setup: PESANAN,
          sql: "create procedure latihan.muat_pesanan(\n  in  p_sejak   timestamp,\n  out p_diubah  integer,\n  out p_ditambah integer\n)\nlanguage plpgsql\nas $$\nbegin\n  update latihan.pesanan p\n  set status = k.status, updated_at = k.updated_at\n  from raw.orders_batch2 k\n  where p.order_id = k.order_id and k.updated_at >= p_sejak;\n  get diagnostics p_diubah = row_count;\n\n  insert into latihan.pesanan\n  select k.order_id, k.status, k.updated_at\n  from raw.orders_batch2 k\n  where k.updated_at >= p_sejak\n    and not exists (select 1 from latihan.pesanan p where p.order_id = k.order_id);\n  get diagnostics p_ditambah = row_count;\nend $$;\n\ncall latihan.muat_pesanan('2025-11-01', null, null);",
          note: "75 diubah, 290 ditambah. Di CALL, parameter keluaran tetap diberi tempat (ditulis null), dan hasilnya kembali sebagai satu baris." },
        `<p><code>IN</code> (bawaan) membawa nilai masuk, <code>OUT</code> membawa hasil keluar, <code>INOUT</code> keduanya. <code>get diagnostics … = row_count</code> mengambil jumlah baris yang kena perintah tepat sebelumnya, jadi letaknya harus langsung sesudah perintah itu.</p>
<p>Parameter boleh punya nilai bawaan, misalnya <code>p_sejak timestamp default '2025-11-01'</code>. Di procedure, semua parameter <code>OUT</code> harus ditulis sebelum parameter yang punya nilai bawaan, jadi di contoh ini <code>p_sejak</code> perlu dipindah ke urutan terakhir. Parameter juga boleh disebut namanya saat dipanggil: <code>call muat(p_sejak =&gt; '2025-11-05', …)</code>. Beri awalan seperti <code>p_</code> supaya namanya tidak tertukar dengan nama kolom.</p>
<h3>Di SQL Server</h3>
<pre>CREATE PROCEDURE latihan.muat_pesanan
    @sejak datetime2, @diubah int OUTPUT
AS
BEGIN
    UPDATE ... WHERE k.updated_at &gt;= @sejak;
    SET @diubah = @@ROWCOUNT;      -- baris yang kena perintah terakhir
END;
GO
DECLARE @n int;
EXEC latihan.muat_pesanan @sejak = '2025-11-01', @diubah = @n OUTPUT;</pre>
<p>Kata <code>OUTPUT</code> wajib ditulis dua kali: di definisi dan di EXEC. Kalau di EXEC terlupa, tidak ada error, dan <code>@n</code> tetap kosong.</p>`,
      ],
      cek: {
        q: "Procedure SQL Server punya parameter <code>@diubah int OUTPUT</code>. Kamu memanggil <code>EXEC muat @diubah = @n</code> lalu mencetak @n. Apa yang keluar?",
        opsi: [
          { t: "NULL, tanpa pesan error", benar: true, kenapa: "Tanpa OUTPUT di EXEC, nilainya hanya dikirim masuk dan hasilnya tidak disalin balik." },
          { t: "Jumlah baris yang diubah", kenapa: "Itu terjadi hanya kalau kata OUTPUT juga ditulis pada pemanggilan." },
          { t: "Error karena parameternya tidak lengkap", kenapa: "Parameternya terisi, jadi SQL Server menjalankan procedure tanpa keluhan." },
        ],
      },
      latihan: ["sql-17-10"],
    },
    {
      title: "Satu baris kembar, dan pemuatan berhenti di tengah",
      topik: "EXCEPTION, SQLSTATE, SQLERRM",
      isi: [
        `<p>Suatu malam kirimannya berisi pesanan 200001 dua kali. UPDATE sudah jalan, lalu INSERT ditolak primary key. Kamu ingin kegagalannya dicatat, dan tabelnya tidak boleh setengah jadi.</p>`,
        { setup: RUSAK,
          sql: "do $$\nbegin\n  update latihan.pesanan p set status = k.status\n  from latihan.kiriman_rusak k where p.order_id = k.order_id;\n\n  insert into latihan.pesanan\n  select order_id, status, updated_at from latihan.kiriman_rusak\n  where order_id = 200001;\nexception\n  when unique_violation then\n    insert into latihan.log_muat (pesan) values (sqlstate || ': ' || sqlerrm);\nend $$;\n\nselect p.status, l.pesan\nfrom latihan.pesanan p, latihan.log_muat l\nwhere p.order_id = 111445;",
          note: "Pesanan 111445 masih <code>completed</code>: UPDATE yang sudah berhasil ikut dibatalkan bersama INSERT yang gagal. Catatan di log tetap tersimpan, karena ditulis sesudah pembatalan itu." },
        `<p>Bagian <code>EXCEPTION WHEN nama_error THEN</code> menangkap error dari blok itu. Saat error ditangkap, <b>semua perubahan di dalam blok dibatalkan</b>, lalu cabang penangannya jalan. <code>sqlstate</code> berisi kode error (23505 untuk kunci kembar) dan <code>sqlerrm</code> berisi pesannya. <code>when others</code> menangkap hampir semua error.</p>
<p>Kesalahan yang paling merusak adalah menangkap <code>others</code> lalu diam. Pemuatan gagal, tetapi penjadwal melihatnya sukses. Sesudah menangkapnya, lempar lagi dengan <code>raise;</code> supaya pemanggil tahu:</p>
<pre>exception
  when others then
    raise warning 'muat gagal: %', sqlerrm;
    raise;</pre>
<p>Ingat bahwa <code>raise;</code> membatalkan seluruh perintah pemanggil, termasuk catatan log yang baru ditulis. Catatan yang harus selamat ditulis oleh pemanggil, misalnya skrip penjadwal, setelah ia menerima error.</p>
<p>Blok ber-EXCEPTION lebih mahal daripada blok biasa, karena database harus menyiapkan titik untuk kembali. Jangan memasangnya di setiap putaran perulangan tanpa alasan.</p>`,
      ],
      cek: {
        q: "Sebuah blok mengubah 75 baris, lalu gagal di INSERT, dan errornya ditangkap <code>when others then null;</code>. Berapa baris yang tetap berubah?",
        opsi: [
          { t: "Nol, semuanya dibatalkan", benar: true, kenapa: "Menangkap error membatalkan seluruh perubahan di blok itu, dan cabang kosong membuatnya tanpa jejak." },
          { t: "75, karena errornya sudah ditangani", kenapa: "Penanganan tidak menyelamatkan perubahan yang dibuat sebelum error di blok yang sama." },
          { t: "Tergantung urutan baris yang gagal", kenapa: "Pembatalan berlaku untuk seluruh blok, tidak per baris." },
        ],
      },
      latihan: ["sql-17-11"],
    },
    {
      title: "Penanganan error di SQL Server: TRY, CATCH, dan satu saklar",
      topik: "TRY, CATCH, THROW, XACT_ABORT",
      isi: [
        `<p>Procedure tim keuangan pernah menyisakan data setengah jadi walaupun sudah memakai BEGIN TRANSACTION. Penyebabnya perilaku bawaan SQL Server yang mengejutkan: untuk sebagian error, hanya perintah yang gagal yang dibatalkan, lalu perintah berikutnya tetap jalan.</p>
<p>Saklarnya <code>SET XACT_ABORT</code>. Bawaannya <code>OFF</code> (di dalam trigger bawaannya ON). Kalau <code>ON</code>, error saat berjalan membatalkan seluruh transaksi. Pola yang lazim:</p>
<pre>CREATE OR ALTER PROCEDURE latihan.muat_pesanan
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        UPDATE ... ;
        INSERT ... ;
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF XACT_STATE() &lt;&gt; 0 ROLLBACK TRANSACTION;
        INSERT INTO latihan.log_muat (pesan)
        VALUES (CONCAT(ERROR_NUMBER(), ': ', ERROR_MESSAGE()));
        THROW;                        -- lempar lagi error aslinya
    END CATCH;
END;</pre>
<p>Urutannya penting. <code>TRY</code> berisi pekerjaan; begitu ada error, kendali pindah ke <code>CATCH</code>. Di sana batalkan dulu, baru catat, supaya catatannya tidak ikut batal. <code>XACT_STATE()</code> bernilai 0 kalau tidak ada transaksi, 1 kalau transaksinya masih bisa disimpan, dan -1 kalau hanya bisa dibatalkan. <code>ERROR_NUMBER()</code> dan <code>ERROR_MESSAGE()</code> hanya terisi di dalam CATCH.</p>
<h3>THROW</h3>
<p><code>THROW;</code> tanpa isi hanya boleh di CATCH dan meneruskan error aslinya. <code>THROW 50001, 'kiriman kosong', 1;</code> membuat error sendiri: nomornya minimal 50000. Perintah sebelum THROW harus diakhiri titik koma. Kode lama memakai <code>RAISERROR</code>, yang tidak mengikuti XACT_ABORT.</p>
<p>Yang lolos dari CATCH: salah ketik nama tabel di tingkat yang sama dengan TRY, sambungan yang diputus dengan KILL, dan pembatalan dari sisi aplikasi.</p>
<p>Di PostgreSQL saklar seperti ini tidak diperlukan: satu error di dalam transaksi membuat perintah sesudahnya ditolak sampai transaksinya dibatalkan.</p>`,
      ],
      cek: {
        q: "Di SQL Server dengan XACT_ABORT OFF, sebuah transaksi berisi tiga INSERT, yang kedua melanggar foreign key, lalu COMMIT, tanpa TRY. Apa yang tersimpan?",
        opsi: [
          { t: "Baris pertama dan ketiga", benar: true, kenapa: "Hanya perintah yang gagal yang dibatalkan; sisanya jalan terus sampai COMMIT." },
          { t: "Tidak ada satu pun", kenapa: "Itu hasilnya kalau XACT_ABORT ON, yang membatalkan seluruh transaksi." },
          { t: "Hanya baris pertama", kenapa: "Perintah ketiga tetap dijalankan setelah perintah kedua gagal." },
        ],
      },
      latihan: ["sql-17-12"],
    },
    {
      title: "Nama tabelnya berganti tiap bulan",
      topik: "SQL dinamis, EXECUTE, format(), sp_executesql, QUOTENAME",
      isi: [
        `<p>Tim keuangan minta salinan pesanan per bulan: <code>pesanan_2025_09</code>, <code>pesanan_2025_10</code>, dan seterusnya. Nama tabel tidak bisa diisi variabel biasa. Teks perintahnya harus disusun dulu, baru dijalankan. Itu <b>SQL dinamis</b>.</p>`,
        { setup: "create schema latihan;", siap: "skema <code>latihan</code> yang masih kosong",
          sql: "do $$\ndeclare\n  v_bulan date;\nbegin\n  foreach v_bulan in array array[date '2025-09-01', date '2025-10-01'] loop\n    execute format(\n      'create table latihan.%I as select * from app.orders where order_ts >= %L and order_ts < %L',\n      'pesanan_' || to_char(v_bulan, 'YYYY_MM'),\n      v_bulan,\n      (v_bulan + interval '1 month')::date);\n  end loop;\nend $$;\n\nselect table_name from information_schema.tables\nwhere table_schema = 'latihan' order by table_name;",
          note: "Dua tabel terbentuk. <code>foreach … in array</code> berputar atas isi sebuah daftar." },
        `<p><code>EXECUTE teks</code> menjalankan teks sebagai SQL. <code>format()</code> menyusun teksnya, dengan tiga penanda:</p>
<div class="tw"><table class="t"><tr><th>Penanda</th><th>Untuk</th><th>Yang dilakukan</th></tr>
<tr><td><code>%I</code></td><td>nama tabel atau kolom</td><td>diberi kutip ganda kalau perlu</td></tr>
<tr><td><code>%L</code></td><td>nilai</td><td>diberi kutip tunggal, kutip di dalamnya digandakan</td></tr>
<tr><td><code>%s</code></td><td>potongan teks</td><td>ditempel mentah, jangan untuk isian dari luar</td></tr></table></div>
<p>Untuk nilai dalam SELECT, INSERT, UPDATE, atau DELETE, lebih baik lagi pakai <code>$1</code> dan <code>USING</code>: nilainya dikirim terpisah dari teks. Cara ini tidak berlaku untuk nama tabel.</p>
<pre>execute format('select count(*) from latihan.%I where status = $1', v_nama)
  into v_jumlah using 'completed';</pre>
<h3>Di SQL Server</h3>
<p>Procedure sistem <code>sp_executesql</code> menerima teks Unicode (diawali <code>N</code>), daftar parameter, lalu nilainya. <code>QUOTENAME()</code> membungkus nama dengan kurung siku, padanan <code>%I</code>. Masukannya paling panjang 128 karakter; lebih dari itu hasilnya NULL.</p>
<pre>DECLARE @sql nvarchar(max) =
    N'SELECT COUNT(*) FROM latihan.' + QUOTENAME(@nama)
    + N' WHERE status = @s';
EXEC sp_executesql @sql, N'@s varchar(20)', @s = 'completed';</pre>
<p>Nilai yang dikirim sebagai parameter juga membuat SQL Server bisa memakai ulang rencana eksekusinya.</p>`,
      ],
      cek: {
        q: "Nama tabel datang dari variabel. Bagaimana menyusunnya di PostgreSQL?",
        opsi: [
          { t: "format() dengan penanda %I", benar: true, kenapa: "%I memperlakukan isinya sebagai nama, lengkap dengan kutip yang diperlukan." },
          { t: "USING dengan $1 pada posisi nama", kenapa: "Parameter hanya bisa menggantikan nilai, tidak bisa menggantikan nama tabel." },
          { t: "format() dengan penanda %s", kenapa: "Teksnya ditempel mentah, sehingga isian jahat ikut dijalankan." },
        ],
      },
      latihan: ["sql-17-13"],
    },
    {
      title: "Kolom pencarian yang membocorkan seluruh daftar pelanggan",
      topik: "SQL injection",
      isi: [
        `<p>Rekanmu membuat function pencarian pelanggan menurut email untuk layar layanan pelanggan. Teks query-nya disambung dengan isian pengguna.</p>`,
        { setup: "create schema latihan;", siap: "skema <code>latihan</code> yang masih kosong",
          sql: "create function latihan.cari(p_email text)\nreturns table (nomor integer, nama text, keterangan text)\nlanguage plpgsql stable\nas $$\nbegin\n  return query execute\n    'select customer_id, full_name, email from app.customers where email = '''\n    || p_email || '''';\nend $$;\n\nselect 'isian wajar' as isian, count(*) as baris\nfrom latihan.cari('eko.harahap1305@mail.example')\nunion all\nselect 'isian jahat', count(*)\nfrom latihan.cari($q$x' or '1'='1$q$);",
          note: "Isian wajar menghasilkan 1 baris. Isian <code>x' or '1'='1</code> menghasilkan 1.500: seluruh pelanggan. Kutip di dalam isian menutup teks lebih awal, dan sisanya dibaca sebagai syarat yang selalu benar. (<code>$q$…$q$</code> hanya cara menulis teks yang berisi kutip.)" },
        `<p>Itu <b>SQL injection</b>. Penyerang tidak berhenti di tabel yang kamu maksud. Dengan UNION ALL ia menempelkan tabel lain:</p>`,
        { setup: `create schema latihan;
create function latihan.cari(p_email text)
returns table (nomor integer, nama text, keterangan text)
language plpgsql stable as $$
begin
  return query execute
    'select customer_id, full_name, email from app.customers where email = '''
    || p_email || '''';
end $$;`, siap: "function <code>latihan.cari</code> yang sama",
          sql: "select * from latihan.cari($q$x' union all\n  select staff_id, full_name, role from app.staff\n  where role in ('Direktur', 'Manajer') --$q$);",
          note: "Layar pencarian pelanggan sekarang menampilkan nama direktur dan manajer. <code>--</code> di ujung isian menjadikan kutip penutup sebagai komentar." },
        `<p>Cara menutupnya: jangan pernah menyambung isian ke teks perintah. Kirim sebagai nilai.</p>`,
        { setup: "create schema latihan;", siap: "skema <code>latihan</code> yang masih kosong",
          sql: "create function latihan.cari_aman(p_email text)\nreturns table (nomor integer, nama text, keterangan text)\nlanguage plpgsql stable\nas $$\nbegin\n  return query execute\n    'select customer_id, full_name, email from app.customers where email = $1'\n    using p_email;\nend $$;\n\nselect count(*) as baris\nfrom latihan.cari_aman($q$x' or '1'='1$q$);",
          note: "0 baris. Seluruh isian dibandingkan sebagai satu email, kutipnya tidak punya arti khusus." },
        `<p>Di sini sebenarnya SQL dinamis tidak perlu sama sekali: <code>return query select … where email = p_email;</code> sudah aman. Aturannya berlaku juga di Python dan aplikasi: pakai parameter, bukan sambungan teks. Lapisan kedua adalah hak akses seperlunya, supaya akun aplikasi layanan pelanggan memang tidak bisa membaca tabel pegawai. Membuang tanda kutip dari isian bukan pertahanan yang bisa diandalkan.</p>`,
      ],
      cek: {
        q: "Mana yang menutup celah SQL injection pada pencarian menurut nama kota?",
        opsi: [
          { t: "Mengirim isian lewat USING sebagai $1", benar: true, kenapa: "Isian diperlakukan sebagai nilai, tidak pernah dibaca sebagai bagian dari perintah." },
          { t: "Menolak isian yang panjangnya lebih dari 50", kenapa: "Serangan pendek seperti or '1'='1' tetap lolos dari batas panjang." },
          { t: "Menulis isian di dalam kutip tunggal", kenapa: "Penyerang cukup mengetik kutip untuk keluar dari kutipmu." },
        ],
      },
      latihan: ["sql-17-14"],
    },
    {
      title: "Siapa yang mengubah status pesanan itu?",
      topik: "CREATE TRIGGER, inserted, deleted, audit",
      isi: [
        `<p>Pesanan yang kemarin <code>completed</code> hari ini <code>cancelled</code>, dan tidak ada yang mengaku. Kamu ingin setiap perubahan status tercatat, siapa pun yang mengubah dan dari aplikasi mana pun. <b>Trigger</b> adalah function yang dijalankan database sendiri setiap kali tabelnya diubah. Catatan semacam ini disebut tabel <b>audit</b>.</p>`,
        { setup: AUDIT,
          sql: "create function latihan.catat_status()\nreturns trigger\nlanguage plpgsql\nas $$\nbegin\n  insert into latihan.audit_pesanan (order_id, status_lama, status_baru)\n  values (old.order_id, old.status, new.status);\n  return new;\nend $$;\n\ncreate trigger catat_status\nafter update on latihan.pesanan\nfor each row\nwhen (old.status is distinct from new.status)\nexecute function latihan.catat_status();\n\nupdate latihan.pesanan set status = 'cancelled'\nwhere order_id in (104487, 104489, 104492);\n\nselect order_id, status_lama, status_baru, diubah_oleh\nfrom latihan.audit_pesanan order by order_id;",
          note: "Tiga baris kena UPDATE, tetapi hanya dua tercatat: 104492 memang sudah cancelled, sehingga syarat WHEN tidak terpenuhi. Kolom <code>diubah_oleh</code> tidak disebut di INSERT; ia terisi dari nilai bawaan kolomnya, <code>current_user</code>." },
        `<p>Trigger dibuat dalam dua langkah: function berjenis <code>returns trigger</code>, lalu <code>CREATE TRIGGER</code> yang menempelkannya ke tabel. <code>OLD</code> berisi baris sebelum perubahan, <code>NEW</code> sesudahnya (INSERT hanya punya NEW, DELETE hanya OLD). <code>AFTER</code> cocok untuk mencatat. <code>BEFORE</code> bisa mengubah baris yang akan disimpan, misalnya mengisi <code>new.updated_at</code>, dan membatalkan baris itu dengan <code>return null</code>.</p>
<p><code>FOR EACH ROW</code> jalan sekali per baris. <code>FOR EACH STATEMENT</code> sekali per perintah, dan bisa melihat semua baris yang berubah lewat <code>referencing new table as nama</code>. Trigger sejenis di satu tabel berjalan menurut urutan abjad namanya.</p>
<h3>Di SQL Server</h3>
<p>Trigger berjalan <b>sekali per perintah</b>, bukan per baris. Baris lama ada di tabel semu <code>deleted</code>, baris baru di <code>inserted</code>.</p>
<pre>CREATE TRIGGER latihan.catat_status ON latihan.pesanan AFTER UPDATE
AS
INSERT INTO latihan.audit_pesanan (order_id, status_lama, status_baru)
SELECT d.order_id, d.status, i.status
FROM inserted i JOIN deleted d ON d.order_id = i.order_id
WHERE d.status &lt;&gt; i.status;</pre>
<aside class="jebak"><p>Trigger yang ditulis seolah hanya ada satu baris, misalnya <code>SELECT @id = order_id FROM inserted</code>, hanya mencatat satu dari seribu baris. Join seluruh isi inserted.</p><p>Tanda <code>&lt;&gt;</code> melewatkan status yang berubah dari atau menjadi NULL. SQL Server 2022 ke atas mengenal <code>IS DISTINCT FROM</code>, sama seperti PostgreSQL.</p></aside>
<p>Trigger tersembunyi dari orang yang menulis UPDATE, memperlambat setiap perubahan, dan bisa memicu trigger lain. Pakai untuk audit dan aturan yang tidak boleh dilewati, bukan untuk alur bisnis.</p>
<p>Tidak semua produk ber-T-SQL punya trigger. Fabric Data Warehouse, gudang data Microsoft yang juga memakai T-SQL, tidak mendukungnya, jadi pencatatan di sana ditaruh di procedure atau di alur muat.</p>`,
      ],
      cek: {
        q: "Di SQL Server, satu UPDATE mengubah 500 baris di tabel yang punya trigger AFTER UPDATE. Berapa kali triggernya jalan?",
        opsi: [
          { t: "Satu kali, inserted berisi 500 baris", benar: true, kenapa: "Trigger SQL Server dipicu per perintah, sehingga kodenya harus mengolah banyak baris sekaligus." },
          { t: "500 kali, inserted berisi 1 baris", kenapa: "Itu cara FOR EACH ROW di PostgreSQL; SQL Server tidak bekerja per baris." },
          { t: "Dua kali, sekali inserted sekali deleted", kenapa: "Kedua tabel semu tersedia bersamaan dalam satu kali jalan." },
        ],
      },
      latihan: ["sql-17-15"],
    },
    {
      title: "Nomor batch yang bolong dilaporkan sebagai data hilang",
      topik: "CREATE SEQUENCE, nextval, IDENTITY",
      isi: [
        `<p>Auditor melihat catatan batch (satu kelompok muatan) bernomor 1 lalu 3, dan bertanya ke mana nomor 2. Kolom identity yang kamu pakai sejak <a href="#model-03">bab 18</a> mengambil nomornya dari <b>sequence</b>, objek pembagi nomor yang juga bisa dibuat sendiri.</p>`,
        { setup: "create schema latihan;", siap: "skema <code>latihan</code> yang masih kosong",
          sql: "create sequence latihan.nomor_batch start with 100;\n\nselect nextval('latihan.nomor_batch') as pertama,\n       nextval('latihan.nomor_batch') as kedua,\n       currval('latihan.nomor_batch') as terakhirku;",
          note: "<code>nextval</code> mengambil nomor berikutnya. <code>currval</code> mengulang nomor terakhir yang diambil sambunganmu sendiri, dan error kalau kamu belum pernah mengambil. <code>setval</code> memindahkan posisinya, misalnya setelah memuat data lama yang sudah bernomor." },
        `<p>Sekarang satu baris ditolak di tengah:</p>`,
        { setup: "create schema latihan;\ncreate table latihan.batch (\n  id    integer generated always as identity primary key,\n  baris integer check (baris > 0)\n);", siap: "tabel <code>latihan.batch</code> dengan id identity dan syarat baris lebih dari 0",
          sql: "do $$\nbegin\n  insert into latihan.batch (baris) values (365);\n  begin\n    insert into latihan.batch (baris) values (0);\n  exception when check_violation then\n    null;\n  end;\n  insert into latihan.batch (baris) values (120);\nend $$;\n\nselect * from latihan.batch order by id;",
          note: "Nomornya 1 dan 3. Nomor 2 sudah diambil oleh baris yang ditolak, dan tidak dikembalikan." },
        `<p>Sequence sengaja tidak ikut ROLLBACK. Kalau ikut, semua orang harus antre menunggu transaksi di depannya selesai sebelum mendapat nomor. Akibatnya nomor dijamin unik (selama tidak diatur ulang), tetapi tidak dijamin rapat. Kalau aturan bisnis menuntut nomor faktur tanpa bolong, sequence bukan alatnya.</p>
<p>Setelah <code>setval</code> atau impor data bernomor, pastikan sequence berada di atas nomor tertinggi. Kalau tidak, INSERT berikutnya bentrok dengan primary key: <code>setval('latihan.batch_id_seq', 500)</code> membuat nomor berikutnya 501.</p>
<h3>Di SQL Server</h3>
<p><code>IDENTITY(1,1)</code> menempel pada satu kolom; nomornya juga tidak kembali saat gagal. Ambil nomor yang baru dibuat dengan <code>SCOPE_IDENTITY()</code>. Hindari <code>@@IDENTITY</code>, yang bisa mengembalikan nomor buatan trigger di tabel lain. <code>CREATE SEQUENCE</code> juga ada, dipakai dengan <code>NEXT VALUE FOR nama</code>, dan berguna kalau beberapa tabel berbagi satu deret.</p>`,
      ],
      cek: {
        q: "Kamu mengimpor 500 baris lama beserta nomor id-nya ke tabel identity baru. INSERT biasa berikutnya gagal karena id kembar. Kenapa?",
        opsi: [
          { t: "Sequence-nya masih di awal", benar: true, kenapa: "Nomor yang diisi dengan tangan tidak menggeser sequence, jadi ia membagikan 1 lagi." },
          { t: "Kolom identity penuh setelah 500", kenapa: "Kolom integer menampung lebih dari dua miliar nomor." },
          { t: "Impornya belum di-COMMIT", kenapa: "Sequence tidak bergantung pada COMMIT; posisinya memang tidak pernah digeser." },
        ],
      },
      latihan: ["sql-17-16"],
    },
    {
      title: "Ditaruh di database, di dbt, atau di Python?",
      topik: "memilih tempat logika",
      isi: [
        `<p>Procedure malammu jalan. Data engineer senior bertanya: kalau bulan depan rumusnya salah, bagaimana kamu tahu siapa mengubahnya, mengujinya sebelum dipasang, dan mengembalikan versi lama? Kode di dalam database tidak otomatis tersimpan riwayatnya.</p>
<p><b>dbt</b> adalah alat yang menyimpan setiap langkah pengolahan data sebagai berkas SELECT di dalam proyek, lalu membangun tabelnya di database menurut urutan ketergantungan. Berkasnya bisa disimpan di Git (pencatat riwayat perubahan berkas), diperiksa rekan, dan diuji.</p>
<div class="tw"><table class="t"><tr><th>Pekerjaan</th><th>Tempat yang biasanya cocok</th><th>Alasan</th></tr>
<tr><td>Membentuk tabel laporan dari tabel lain</td><td>dbt</td><td>satu SELECT per tabel, riwayat dan uji ikut</td></tr>
<tr><td>Memanggil API (pintu untuk meminta data dari sistem lain), membaca berkas, mengirim pesan</td><td>Python</td><td>pekerjaannya di luar database</td></tr>
<tr><td>Logika dengan banyak cabang yang perlu diuji satu per satu</td><td>Python</td><td>bisa diuji sepotong-sepotong tanpa database</td></tr>
<tr><td>Audit dan aturan yang tidak boleh dilewati siapa pun</td><td>trigger atau constraint</td><td>berlaku untuk semua jalan masuk</td></tr>
<tr><td>Beberapa perubahan yang harus jadi satu, dipanggil banyak aplikasi</td><td>procedure</td><td>satu pintu, dekat dengan data</td></tr></table></div>
<p>Di perusahaan yang sudah punya ratusan procedure, kamu tidak memilih: kamu membacanya, membetulkannya, dan memindahkannya sedikit demi sedikit. Karena itu T-SQL tetap perlu bisa kamu baca.</p>
<p>Kalau logikanya tetap di database, lakukan tiga hal. Simpan naskah <code>create or replace</code> di Git, dan jangan menyunting langsung di server. Beri akun penjadwal hak menjalankan procedure saja. Hati-hati dengan <code>SECURITY DEFINER</code>: function dengan pilihan itu berjalan memakai hak pemiliknya, sehingga <code>search_path</code>-nya (urutan skema tempat PostgreSQL mencari nama tabel) wajib dikunci dan hak EXECUTE untuk umum dicabut.</p>
<blockquote class="tiket" lang="en"><b>Senior data engineer, code review</b><p>This nightly load lives only in the database. Can we get it into version control and make failures visible?</p></blockquote>
<p><i>Version control</i> berarti naskahnya harus ada di Git. <i>Make failures visible</i> berarti error tidak boleh ditelan: lempar lagi supaya penjadwal menandainya gagal dan mencatatnya.</p>`,
      ],
      cek: {
        q: "Laporan penjualan harian dibentuk dari lima tabel dengan join dan agregasi, dan sering diubah. Di mana paling enak dirawat?",
        opsi: [
          { t: "Berkas SELECT di proyek dbt", benar: true, kenapa: "Perubahannya terlihat di Git, bisa diperiksa rekan, dan diuji sebelum dipakai." },
          { t: "Trigger di setiap tabel sumber", kenapa: "Setiap perubahan baris memicu hitungan ulang, lambat dan sulit ditelusuri." },
          { t: "Cursor di dalam procedure", kenapa: "Join dan agregasi adalah pekerjaan satu perintah, bukan baris demi baris." },
        ],
      },
      latihan: ["sql-17-17"],
    },
  ],
  perintah: [
    { kelompok: "Menampung hasil antara", bentuk: "CREATE TEMP TABLE nama AS SELECT kolom FROM tabel", arti: "Tabel sementara dari hasil query, hanya terlihat oleh sambunganmu. Bawaannya bertahan sampai sambungan ditutup." },
    { bentuk: "CREATE TEMP TABLE nama (kolom integer) ON COMMIT DROP", arti: "Tabel sementara yang dibuang saat transaksi selesai.", lain: true },
    { bentuk: "SELECT kolom INTO #nama FROM tabel", arti: "T-SQL: tabel sementara dari hasil query. ## membuatnya terlihat semua sambungan.", lain: true },
    { bentuk: "DECLARE @nama TABLE (kolom int)", arti: "T-SQL: tabel variabel untuk baris sedikit. Tidak ikut ROLLBACK.", lain: true },
    { kelompok: "Program di PostgreSQL", bentuk: "DO $$\nDECLARE v integer;\nBEGIN\n  SELECT count(*) INTO v FROM tabel;\nEND $$", arti: "Blok sekali jalan. INTO STRICT membuat nol atau banyak baris menjadi error." },
    { bentuk: "IF syarat THEN …\nELSIF syarat THEN …\nELSE …\nEND IF;", arti: "Cabang di PL/pgSQL. Ejaannya ELSIF." },
    { bentuk: "FOR r IN SELECT … LOOP …\nEND LOOP;", arti: "Mengulang untuk setiap baris. Juga ada WHILE syarat LOOP dan EXIT WHEN." },
    { bentuk: "DECLARE kursor CURSOR FOR SELECT …;\nOPEN kursor; FETCH kursor INTO r; CLOSE kursor;", arti: "Membaca hasil query baris demi baris. Jarang perlu karena FOR sudah melakukannya." },
    { bentuk: "RAISE EXCEPTION 'pesan %', nilai;", arti: "Menghentikan program dan membatalkan perubahannya. NOTICE dan WARNING hanya mengirim pesan." },
    { bentuk: "BEGIN …\nEXCEPTION WHEN unique_violation THEN …\nEND;", arti: "Menangkap error. Semua perubahan di blok itu dibatalkan lebih dulu; raise; melempar lagi.", lain: true },
    { kelompok: "Program di SQL Server", bentuk: "DECLARE @n int;\nSET @n = 1;\nIF @n = 1 BEGIN … END\nWHILE @n < 3 BEGIN … END", arti: "Variabel, cabang, dan perulangan T-SQL. Tanpa BEGIN END, IF hanya memayungi satu perintah.", lain: true },
    { bentuk: "BEGIN TRY … END TRY\nBEGIN CATCH … THROW; END CATCH", arti: "Menangkap error T-SQL. ERROR_MESSAGE() hanya terisi di CATCH.", lain: true },
    { bentuk: "SET XACT_ABORT ON", arti: "Error saat berjalan membatalkan seluruh transaksi. Bawaannya OFF.", lain: true },
    { bentuk: "THROW 50001, 'pesan', 1;", arti: "Membuat error sendiri; nomor minimal 50000.", lain: true },
    { kelompok: "Function", bentuk: "CREATE FUNCTION nama(p integer) RETURNS integer\nLANGUAGE sql IMMUTABLE AS $$ SELECT p $$", arti: "Mengembalikan satu nilai, dipakai di dalam query. Label bawaannya VOLATILE." },
    { bentuk: "CREATE FUNCTION nama(p integer)\nRETURNS TABLE (kolom integer)\nLANGUAGE sql STABLE AS $$ SELECT p $$", arti: "Mengembalikan tabel, dipakai di FROM." },
    { kelompok: "Procedure", bentuk: "CREATE PROCEDURE nama(IN p integer, OUT hasil integer)\nLANGUAGE plpgsql AS $$ BEGIN hasil := p; END $$", arti: "Langkah yang mengubah data, punya nama. Jumlah baris diambil dengan GET DIAGNOSTICS." },
    { bentuk: "CALL nama(1, NULL)", arti: "Menjalankan procedure; parameter OUT tetap diberi tempat." },
    { bentuk: "EXEC nama @p = 1, @hasil = @n OUTPUT", arti: "T-SQL: menjalankan procedure. OUTPUT wajib di definisi dan di EXEC.", lain: true },
    { kelompok: "SQL dinamis", bentuk: "EXECUTE format('SELECT count(*) FROM %I WHERE k = $1', nama) INTO v USING nilai;", arti: "%I untuk nama, %L untuk nilai, $1 dengan USING lebih baik untuk nilai. Jangan menyambung isian pengguna." },
    { bentuk: "EXEC sp_executesql @sql, N'@s int', @s = 1", arti: "T-SQL: teks dan nilai dikirim terpisah. Nama objek dibungkus QUOTENAME().", lain: true },
    { kelompok: "Trigger", bentuk: "CREATE TRIGGER nama AFTER UPDATE ON tabel\nFOR EACH ROW WHEN (OLD.kolom IS DISTINCT FROM NEW.kolom)\nEXECUTE FUNCTION fungsi()", arti: "Menjalankan function otomatis. OLD baris lama, NEW baris baru." },
    { bentuk: "CREATE TRIGGER nama ON tabel AFTER UPDATE AS\nSELECT * FROM inserted JOIN deleted ON …", arti: "T-SQL: sekali per perintah; inserted dan deleted bisa berisi banyak baris.", lain: true },
    { kelompok: "Nomor urut", bentuk: "CREATE SEQUENCE nama START WITH 100", arti: "Pembagi nomor. Nomor yang sudah diambil tidak kembali walau ROLLBACK." },
    { bentuk: "SELECT nextval('nama'), currval('nama')", arti: "Nomor berikutnya, dan nomor terakhir milik sambungan ini." },
    { bentuk: "SELECT setval('nama', 500)", arti: "Memindahkan posisi; nextval berikutnya 501." },
  ],
  tsql: [
    { pg: "create temp table t as select …", tsql: "SELECT … INTO #t FROM …", note: "Tanda # berarti sementara." },
    { pg: "do $$ declare v int; begin … end $$", tsql: "DECLARE @v int; …", note: "T-SQL tidak butuh blok khusus." },
    { pg: "call nama()", tsql: "EXEC nama", note: "Procedure SQL Server boleh langsung mengembalikan hasil SELECT." },
    { pg: "exception when … then", tsql: "BEGIN TRY … END TRY BEGIN CATCH … END CATCH", note: "Di T-SQL pembatalan transaksi kamu atur sendiri, dibantu XACT_ABORT." },
    { pg: "raise exception 'pesan'", tsql: "THROW 50001, 'pesan', 1;", note: "Nomor error buatan sendiri minimal 50000." },
    { pg: "execute format('…%I…', nama) using nilai", tsql: "sp_executesql dengan QUOTENAME()", note: "Nama dan nilai diperlakukan berbeda di keduanya." },
    { pg: "OLD / NEW per baris", tsql: "deleted / inserted per perintah", note: "Kode trigger T-SQL harus siap menerima banyak baris." },
  ],
  summary: [
    "Tabel sementara hanya terlihat oleh sambunganmu. Di PostgreSQL <code>CREATE TEMP TABLE</code>, di SQL Server nama diawali <code>#</code>.",
    "PL/pgSQL menambah variabel, IF, perulangan, dan cursor ke SQL. Perulangan per baris jarang perlu: satu perintah atas seluruh baris lebih cepat dan lebih pendek.",
    "Function dipanggil di dalam query; procedure dijalankan dengan CALL atau EXEC dan cocok untuk langkah yang mengubah data.",
    "Label IMMUTABLE, STABLE, VOLATILE adalah janji yang tidak diperiksa database.",
    "Error yang ditangkap EXCEPTION membatalkan perubahan di blok itu. Di T-SQL pakai XACT_ABORT ON, TRY...CATCH, ROLLBACK, lalu THROW.",
    "Isian pengguna dikirim sebagai parameter, tidak disambung ke teks perintah. Nama objek dibungkus %I atau QUOTENAME.",
    "Trigger cocok untuk audit. Di SQL Server ia jalan sekali per perintah.",
    "Sequence menjamin nomor unik, bukan nomor rapat.",
  ],
  jebakan: [
    "SELECT INTO di SQL biasa membuat tabel; di dalam PL/pgSQL ia mengisi variabel.",
    "Procedure tidak bisa dipakai di SELECT; function tidak bisa dijalankan dengan CALL.",
    "OUTPUT yang terlupa di EXEC tidak menimbulkan error.",
    "when others tanpa raise membuat kegagalan tampak sukses.",
  ],
  sumber: [
    { judul: "PostgreSQL: PL/pgSQL, perintah dasar dan EXECUTE", url: "https://www.postgresql.org/docs/current/plpgsql-statements.html" },
    { judul: "PostgreSQL: CREATE FUNCTION", url: "https://www.postgresql.org/docs/current/sql-createfunction.html" },
    { judul: "PostgreSQL: CREATE TRIGGER", url: "https://www.postgresql.org/docs/current/sql-createtrigger.html" },
    { judul: "PostgreSQL: fungsi sequence", url: "https://www.postgresql.org/docs/current/functions-sequence.html" },
    { judul: "SQL Server: TRY...CATCH", url: "https://learn.microsoft.com/en-us/sql/t-sql/language-elements/try-catch-transact-sql" },
    { judul: "SQL Server: SQL injection", url: "https://learn.microsoft.com/en-us/sql/relational-databases/security/sql-injection" },
  ],
  drills,
};
