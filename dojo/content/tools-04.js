// Bab 4 Bagian 3: PostgreSQL 18 dan SQL Server 2025 di laptop lewat Docker, psql, sqlcmd, SSMS, dan memuat data TokoKita.
// Docker tidak dipasang di komputer penulis: contoh keluaran docker, psql, dan sqlcmd diambil apa adanya dari versi sebelumnya.
import { drills } from "./soal/tools-04.js";

export default {
  id: "tools-04",
  part: "tools",
  title: "PostgreSQL dan SQL Server di laptop",
  topik: "PostgreSQL 18, SQL Server 2025, psql, sqlcmd, SSMS, memuat data",
  lead: "Selama ini query-mu dijalankan di browser. Di bab ini kamu memindahkan data TokoKita ke dua database sungguhan di laptop, lalu membuktikan angka mana yang sama dan mana yang berbeda.",
  minutes: 90,
  goals: [
    "Menjalankan PostgreSQL 18 di Docker dengan volume, lalu memakainya lewat <code>psql</code>.",
    "Memuat data TokoKita ke PostgreSQL dan SQL Server di laptopmu sendiri.",
    "Menjalankan SQL Server 2025 di Docker dan memakainya lewat <code>sqlcmd</code> dan SSMS.",
    "Menjalankan ulang latihan T-SQL dari bab-bab SQL (TOP, CHARINDEX, ISNULL, DATEADD, MERGE) di SQL Server sungguhan dan mengenali perbedaan dialeknya.",
    "Memakai password contoh dengan aman: hanya di laptop, port hanya untuk laptop sendiri, dan tidak pernah di produksi.",
  ],
  terms: [
    { term: "server database", def: "Program yang terus berjalan, menyimpan data di disk, dan melayani perintah SQL dari program lain lewat jaringan, misalnya PostgreSQL atau SQL Server." },
    { term: "klien database", def: "Program yang terhubung ke server database untuk mengirim perintah SQL dan menampilkan hasilnya, misalnya psql, sqlcmd, SSMS, atau DBeaver." },
    { term: "psql", def: "Klien baris perintah resmi PostgreSQL. Selain SQL, psql mengenal perintah meta yang diawali garis miring terbalik, misalnya <code>\\dt</code>." },
    { term: "sqlcmd", def: "Klien baris perintah SQL Server. Ada dua varian: sqlcmd (ODBC) yang sudah ada di dalam image SQL Server, dan sqlcmd (Go) yang bisa dipasang sendiri di Windows." },
    { term: "SSMS", def: "<i>SQL Server Management Studio</i>: aplikasi Windows gratis dari Microsoft untuk mengelola SQL Server dan menulis query T-SQL dengan tampilan grafis." },
  ],
  introduces: [],
  sections: [
    {
      title: "Apakah 84.000 tetap 84.000 di luar browser?",
      isi: [
        `<p>Tim keuangan memakai angka ongkir Sabtu 21 September 2024 dari query-mu: 84.000 dari delapan pesanan. Angka itu keluar di mesin latihan di browser. Mereka sendiri memakai SQL Server.</p>`,
        { tabel: "select order_id, channel, status, shipping_fee from app.orders where order_id between 104487 and 104494 order by order_id", judul: "Delapan pesanan yang akan kamu pindahkan", kolom: ["Nomor", "Channel", "Status", "Ongkir"], catatan: "Jumlah ongkir delapan baris ini 84.000." },
        `<blockquote class="tiket" lang="en"><b>Finance team, email</b><p>Can you run the shipping fee report on SQL Server and confirm the numbers match what you got in Postgres?</p></blockquote>
<p><i>Confirm</i> berarti kamu harus membuktikannya, bukan mengira-ira. <i>Match</i> berarti angkanya sama persis. Jadi kamu butuh kedua database, berisi data yang sama.</p>
<p>Mesin di browser memang PostgreSQL sungguhan, tetapi disederhanakan: tidak ada password, tidak ada jaringan, dan setiap jawaban otomatis dibatalkan. Di tempat kerja, database berjalan sebagai <b>server database</b>: program yang terus menyala, menyimpan data di disk, dan menunggu perintah dari jaringan. Kamu menghubunginya dengan <b>klien database</b>, program yang mengirim SQL lalu menampilkan hasilnya. Untuk terhubung dibutuhkan alamat server, port, nama pengguna, dan password.</p>
<p>Di bab ini kamu menyalakan dua server di laptop memakai Docker: PostgreSQL 18 dan SQL Server 2025. Setelahnya, query T-SQL dari bagian "Di SQL Server" di setiap bab bisa kamu coba langsung.</p>
<aside class="kerja"><p>Untuk DP-700: Warehouse di Microsoft Fabric mendukung T-SQL penuh, dan bisa dibuka dengan SSMS memakai <i>SQL connection string</i> (alamat koneksi) dari Fabric. Kebiasaan di laptop terbawa ke sana.</p></aside>
<aside class="tips"><p>Belum memasang Docker? Semua penjelasan, cek pemahaman, dan soal pilihan bisa dikerjakan dengan membaca. Perintah dan soal "tempel keluaran" menunggu sampai Docker terpasang.</p></aside>`,
      ],
      cek: {
        q: "Rekanmu berkata, \"Query-nya kan sama, pasti angkanya sama di SQL Server.\" Apa jawabanmu?",
        opsi: [
          { t: "Belum tentu, jalankan di keduanya lalu bandingkan", benar: true, kenapa: "Permintaannya adalah bukti. Dua database bisa memperlakukan query yang mirip dengan cara berbeda." },
          { t: "Benar, SQL adalah standar sehingga hasilnya selalu sama", kenapa: "Setiap database punya dialek dan pengaturan sendiri, jadi hasil bisa berbeda tanpa pesan error." },
          { t: "Cukup periksa bahwa query-nya tidak error di SQL Server", kenapa: "Query bisa berjalan lancar tetapi menghasilkan angka lain. Yang dicek angkanya." },
        ],
      },
    },
    {
      title: "Menyalakan server pertama",
      isi: [
        `<p>Mulai dari yang sudah kamu kenal, PostgreSQL. Image resmi <code>postgres</code> di Docker Hub hanya mewajibkan satu pengaturan: <code>POSTGRES_PASSWORD</code>, password pengguna utama <code>postgres</code>, dan nilainya tidak boleh kosong.</p>`,
        { lang: "shell", code: `docker run -d --name pg18 \`
  -e POSTGRES_PASSWORD=contoh-pg-laptop \`
  -p 127.0.0.1:5432:5432 \`
  -v pgdata:/var/lib/postgresql \`
  postgres:18

docker ps`, note: "<code>docker ps</code> harus menampilkan container <code>pg18</code>. Volume <code>pgdata</code> dibuat otomatis kalau belum ada. Kalau port 5432 sudah dipakai, misalnya oleh <code>latihan-pg</code> dari bab Docker, hentikan dulu dengan <code>docker stop latihan-pg</code>. Password di sini hanya contoh untuk laptop." },
        `<p>Tanda <code>\`</code> (<i>backtick</i>) di akhir baris memberi tahu PowerShell bahwa perintahnya berlanjut ke baris berikutnya. Jangan ada spasi sesudahnya. Di codespace (<a href="#tools-03/4">bab 25</a>), ganti setiap tanda itu dengan <code>\\</code>.</p>
<p><code>-p 127.0.0.1:5432:5432</code> membuka port hanya untuk laptopmu sendiri. Tanpa <code>127.0.0.1:</code>, port terbuka di semua alamat jaringan laptop, sehingga komputer lain di jaringan yang sama bisa mencoba masuk.</p>
<p>Tag-nya <code>postgres:18</code>. Tanpa tag, Docker memakai <code>latest</code>, yang menurut daftar tag resmi sudah menunjuk ke PostgreSQL 19, sedangkan kursus ini memakai 18.</p>
<h3>Tempat volumenya berubah di versi 18</h3>
<p>Mulai versi 18, image ini menyimpan data di <code>/var/lib/postgresql/18/docker</code>, dan dokumentasinya meminta volume dipasang di <code>/var/lib/postgresql</code>. Banyak tutorial lama memasang volume di <code>/var/lib/postgresql/data</code>. Itu cara untuk versi 17 ke bawah. Kalau kamu memakainya di versi 18, data tidak tersimpan di volume yang kamu maksud.</p>
<p>Satu hal lagi: <code>POSTGRES_PASSWORD</code> hanya berlaku saat volume masih kosong. Kalau <code>pgdata</code> sudah berisi database, password lama tetap dipakai.</p>`,
      ],
      cek: {
        q: "Sebuah tutorial lama menulis <code>-v pgdata:/var/lib/postgresql/data</code> untuk <code>postgres:18</code>. Apa risikonya?",
        opsi: [
          { t: "Datanya tidak tersimpan di volume <code>pgdata</code>", benar: true, kenapa: "Versi 18 menyimpan data di folder lain, jadi volume harus dipasang di <code>/var/lib/postgresql</code>." },
          { t: "Tidak ada, kedua path selalu sama artinya", kenapa: "Tata letak folder berubah di image versi 18, jadi path lama tidak lagi cocok." },
          { t: "Password <code>postgres</code> menjadi kosong", kenapa: "Password diatur oleh <code>POSTGRES_PASSWORD</code>, tidak oleh letak volume." },
        ],
      },
      latihan: ["tools-04-01"],
    },
    {
      title: "Server menyala, delapan pesanannya mana?",
      isi: [
        `<p>Server barumu kosong. Untuk melihatnya, pakai <b>psql</b>, klien baris perintah PostgreSQL yang sudah ada di dalam image, jadi tidak perlu dipasang di Windows. <code>docker exec -it</code> menjalankannya di dalam container: <code>-i</code> menjaga input keyboard tetap tersambung, <code>-t</code> menyediakan layar terminal.</p>`,
        { lang: "shell", code: "docker exec -it pg18 psql -U postgres\n\n# di prompt postgres=# ketik:\n#   \\l\n#   select version();\n#   \\q", note: "Prompt <code>postgres=#</code> menunjukkan nama database yang sedang dipakai. Perintah SQL baru dikirim setelah titik koma. Baris berawalan <code>#</code> di sini hanya keterangan, jangan disalin ke prompt." },
        `<p>Perintah yang diawali garis miring terbalik disebut <b>perintah meta</b>, milik psql sendiri:</p>
<div class="tw"><table class="t"><tr><th>Perintah</th><th>Isi</th></tr>
<tr><td><code>\\l</code></td><td>daftar database</td></tr>
<tr><td><code>\\dn</code></td><td>daftar skema buatan pengguna</td></tr>
<tr><td><code>\\dt app.*</code></td><td>daftar tabel di skema <code>app</code></td></tr>
<tr><td><code>\\d app.orders</code></td><td>kolom, tipe, NOT NULL, primary key, dan foreign key satu tabel</td></tr>
<tr><td><code>\\q</code></td><td>keluar</td></tr></table></div>
<p>Pola seperti <code>app.*</code> bisa dipakai di semua perintah <code>\\d</code>. Huruf besar di dalamnya dibaca sebagai huruf kecil, jadi <code>\\dt APP.*</code> sama dengan <code>\\dt app.*</code>. Tanpa masuk prompt, <code>-c</code> menjalankan satu perintah dan <code>-f</code> menjalankan isi berkas.</p>
<h3>Isi dengan data TokoKita</h3>
<p>Unduh <a href="data/tokokita-postgres.sql" download>tokokita-postgres.sql</a> ke folder Downloads. Berkas ini berisi <code>create schema</code>, <code>create table</code>, dan <code>insert</code> untuk skema <code>app</code> dan <code>raw</code>, dari data yang sama dengan mesin latihan. Di PowerShell, <code>$HOME</code> berisi folder penggunamu, biasanya <code>C:\\Users\\&lt;nama&gt;</code>. Kamu membuat database <code>tokokita</code>, menyalin berkas ke container dengan <code>docker cp</code>, lalu menjalankannya:</p>
<p>Di codespace, unduh berkasnya dengan <code>curl -LO https://dojo-de.pages.dev/data/tokokita-postgres.sql</code>, lalu tulis nama berkasnya saja di <code>docker cp</code>, tanpa <code>$HOME\\Downloads\\</code>.</p>`,
        { lang: "shell", code: `docker exec pg18 psql -U postgres -c "create database tokokita"

docker cp "$HOME\\Downloads\\tokokita-postgres.sql" pg18:/tmp/tokokita-postgres.sql

docker exec pg18 psql -U postgres -d tokokita -v ON_ERROR_STOP=1 -1 -f /tmp/tokokita-postgres.sql

docker exec pg18 psql -U postgres -d tokokita -c "\\dn"`, note: "Di sini tidak dipakai <code>-it</code> karena tidak ada yang diketik. Selama berjalan, psql mencetak satu baris per perintah, misalnya <code>CREATE TABLE</code> atau <code>INSERT 0 1000</code> (angka terakhir adalah jumlah baris yang dimasukkan). Perintah terakhir menampilkan skema <code>app</code> dan <code>raw</code>, ditambah <code>public</code>, skema bawaan setiap database." },
        `<p><code>-v ON_ERROR_STOP=1</code> membuat psql berhenti di error pertama; tanpa itu ia meneruskan dan database terisi sebagian. <code>-1</code> membungkus seluruh berkas dalam satu transaksi, jadi kalau ada yang gagal semuanya dibatalkan.</p>`,
      ],
      cek: {
        q: "Pemuatan berhenti di tengah karena satu error, padahal kamu memakai <code>-1</code> dan <code>ON_ERROR_STOP=1</code>. Apa isi database <code>tokokita</code> sekarang?",
        opsi: [
          { t: "Tidak berubah, semuanya dibatalkan", benar: true, kenapa: "Semua perintah berada dalam satu transaksi, jadi perbaiki masalahnya lalu jalankan ulang." },
          { t: "Terisi sampai baris sebelum error", kenapa: "Itu yang terjadi kalau tidak ada transaksi yang membungkus. <code>-1</code> mencegahnya." },
          { t: "Database <code>tokokita</code> ikut terhapus", kenapa: "Database dibuat oleh perintah terpisah sebelumnya, jadi ia tetap ada." },
        ],
      },
      latihan: ["tools-04-06", "tools-04-07"],
    },
    {
      title: "Menyalakan SQL Server milik tim keuangan",
      isi: [
        `<p>PostgreSQL sudah berisi data. Sekarang giliran server yang diminta tim keuangan. Microsoft menerbitkan image SQL Server untuk Linux di <code>mcr.microsoft.com/mssql/server</code>, dan versi terbaru di panduan resminya adalah SQL Server 2025 dengan tag <code>2025-latest</code>.</p>
<p>Dua pengaturan wajib:</p>
<ul><li><code>ACCEPT_EULA=Y</code>: kamu menerima lisensi penggunanya.</li>
<li><code>MSSQL_SA_PASSWORD</code>: password untuk <code>sa</code>, akun administrator bawaan. Nama lama <code>SA_PASSWORD</code> sudah tidak dianjurkan.</li></ul>
<p>Password <code>sa</code> minimal 8 karakter dan berisi tiga dari empat kelompok: huruf besar, huruf kecil, angka, simbol. Kalau tidak dipenuhi, container gagal menyiapkan SQL Server lalu berhenti. Di PowerShell, jangan memakai <code>$</code> di password yang diapit kutip ganda, karena PowerShell menganggapnya awal nama variabel dan menggantinya.</p>`,
        { lang: "shell", code: `docker run -d --name sql1 --hostname sql1 \`
  -e "ACCEPT_EULA=Y" \`
  -e "MSSQL_SA_PASSWORD=Contoh#Laptop2025" \`
  -p 127.0.0.1:1433:1433 \`
  -v sqldata:/var/opt/mssql \`
  mcr.microsoft.com/mssql/server:2025-latest

docker ps`, note: "Kolom <code>STATUS</code> untuk <code>sql1</code> harus berisi <code>Up</code>. Kalau <code>Exited</code>, baca <code>docker logs sql1</code>; password yang melanggar aturan adalah salah satu penyebabnya." },
        `<p>Data disimpan di <code>/var/opt/mssql</code>, jadi volume <code>sqldata</code> dipasang di sana. Kalau kamu membuat container baru dengan volume lama, SQL Server memakai password <code>sa</code> yang tersimpan di volume, bukan nilai <code>MSSQL_SA_PASSWORD</code> yang baru.</p>
<p>Server baru siap setelah lognya menulis <code>SQL Server is now ready for client connections</code>. Kalau klien gagal masuk tepat setelah container dinyalakan, tunggu sebentar lalu ulangi.</p>
<p>Tanpa pengaturan edisi, container memakai edisi Developer. Menurut dokumentasinya, isinya semua fitur edisi Enterprise, tetapi lisensinya hanya untuk pengembangan dan pengujian, bukan server produksi. Untuk produksi, dokumentasi Microsoft juga menyarankan mengganti password <code>sa</code> setelah container dibuat (<code>ALTER LOGIN sa WITH PASSWORD = '…'</code>), karena password di <code>docker run</code> tersimpan sebagai variabel lingkungan di dalam container.</p>`,
      ],
      cek: {
        q: "<code>docker ps -a</code> menunjukkan <code>sql1</code> berstatus <code>Exited</code> beberapa detik setelah dibuat, dengan password <code>latihan123</code>. Apa dugaan pertamamu?",
        opsi: [
          { t: "Password-nya tidak memenuhi aturan SQL Server", benar: true, kenapa: "<code>latihan123</code> hanya huruf kecil dan angka, jadi cuma dua kelompok. Log akan memastikan." },
          { t: "SQL Server tidak bisa berjalan di laptop Windows", kenapa: "Ia berjalan di container Linux lewat Docker. Status <code>Exited</code> perlu dibaca di log." },
          { t: "Server masih menyiapkan diri, tunggu saja", kenapa: "Container yang masih menyiapkan diri berstatus <code>Up</code>. <code>Exited</code> berarti sudah berhenti." },
        ],
      },
      latihan: ["tools-04-04", "tools-04-05"],
    },
    {
      title: "Query-nya kuketik, kok tidak terjadi apa-apa?",
      isi: [
        `<p>Klien SQL Server bernama <b>sqlcmd</b>. Kamu masuk, mengetik query, menekan Enter, dan yang muncul cuma baris <code>2&gt;</code>. Berbeda dengan psql, titik koma tidak mengirim apa pun. Perintah baru dikirim setelah kamu mengetik <code>GO</code> di baris sendiri. Keluar dengan <code>EXIT</code> atau <code>QUIT</code>.</p>
<p>Ada dua varian sqlcmd:</p>
<ul><li><b>sqlcmd (ODBC)</b> sudah ada di dalam image, di <code>/opt/mssql-tools18/bin/sqlcmd</code>. Dipakai di bab ini. ODBC adalah cara baku sebuah program tersambung ke database.</li>
<li><b>sqlcmd (Go)</b> ditulis dengan bahasa pemrograman Go, tidak ada hubungannya dengan perintah <code>GO</code>. Bisa dipasang di Windows dengan <code>winget install sqlcmd</code>, lalu dijalankan dari PowerShell, misalnya <code>sqlcmd -S localhost,1433 -U sa</code>. SQL Server menulis port setelah koma, bukan titik dua.</li></ul>
<div class="tw"><table class="t"><tr><th>Opsi</th><th>Arti</th></tr>
<tr><td><code>-S localhost</code></td><td>alamat server (tambahkan <code>,port</code> kalau bukan 1433)</td></tr>
<tr><td><code>-U sa</code></td><td>nama login. Tanpa <code>-P</code>, password ditanyakan sehingga tidak tertulis di perintah</td></tr>
<tr><td><code>-C</code></td><td>percayai sertifikat server tanpa memeriksanya</td></tr>
<tr><td><code>-d tokokita</code></td><td>database yang dipakai</td></tr>
<tr><td><code>-Q "…"</code></td><td>jalankan query lalu keluar. Jangan menulis GO di sini</td></tr>
<tr><td><code>-i berkas.sql</code></td><td>jalankan isi berkas</td></tr>
<tr><td><code>-b</code></td><td>berhenti kalau ada error</td></tr></table></div>
<p>Kenapa perlu <code>-C</code>? sqlcmd (ODBC) versi 18 mengacak isi sambungan supaya tidak terbaca orang lain (enkripsi), lalu memeriksa sertifikat, yaitu bukti bahwa server di ujung sana memang server yang dituju. SQL Server di container membuat sertifikatnya sendiri, jadi pemeriksaan itu gagal, dan <code>-C</code> melewatinya. Pakai hanya untuk server latihan. Dokumentasi Microsoft memperingatkan bahwa tanpa pemeriksaan itu, orang lain bisa menyusup di tengah sambungan.</p>
<p>Unduh <a href="data/tokokita-sqlserver.sql" download>tokokita-sqlserver.sql</a>. Berkas ini membuat database <code>tokokita</code> dan tabel yang sama, dengan tipe T-SQL: <code>nvarchar</code> untuk teks, <code>datetime2</code> untuk tanggal dan jam, <code>bit</code> untuk benar/salah. Isinya dibagi menjadi beberapa <i>batch</i> (kelompok perintah) yang dipisahkan GO.</p>`,
        { lang: "shell", code: `docker cp "$HOME\\Downloads\\tokokita-sqlserver.sql" sql1:/tmp/tokokita-sqlserver.sql

docker exec -it sql1 /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -C -b -i /tmp/tokokita-sqlserver.sql`, note: "Caranya mirip PostgreSQL: salin berkas, lalu jalankan. <code>-b</code> menghentikan proses di error pertama. Di codespace, unduh dulu dengan <code>curl -LO https://dojo-de.pages.dev/data/tokokita-sqlserver.sql</code>." },
        { judul: "Pertanyaan yang sama, dua klien", banding: [
          { nama: "psql", lang: "shell", code: `docker exec pg18 psql -U postgres -d tokokita -c "select count(*), sum(shipping_fee) from app.orders where order_id between 104487 and 104494"`, t: "<p>Harus menjawab 8 pesanan dengan ongkir 84.000, sama dengan browser.</p>" },
          { nama: "sqlcmd", lang: "shell", code: `docker exec -it sql1 /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -C -d tokokita -Q "SELECT COUNT(*), SUM(shipping_fee) FROM app.orders WHERE order_id BETWEEN 104487 AND 104494"`, t: "<p>Juga harus 8 dan 84.000. Inilah bukti yang diminta tim keuangan.</p>" },
        ] },
      ],
      cek: {
        q: "Di prompt <code>1&gt;</code> kamu mengetik <code>SELECT COUNT(*) FROM app.orders;</code> lalu Enter, dan hanya muncul <code>2&gt;</code>. Apa yang kamu lakukan?",
        opsi: [
          { t: "Ketik <code>GO</code> di baris itu", benar: true, kenapa: "sqlcmd menampung baris sampai <code>GO</code>, baru mengirimnya ke server." },
          { t: "Tambahkan titik koma sekali lagi", kenapa: "Titik koma mengirim perintah di psql, tidak di sqlcmd." },
          { t: "Matikan container karena servernya macet", kenapa: "Server belum menerima apa pun, jadi tidak ada yang macet." },
        ],
      },
      latihan: ["tools-04-02", "tools-04-08"],
    },
    {
      title: "Kenapa 'COMPLETED' dapat hasil di satu server dan nol di server lain?",
      isi: [
        `<p>Ongkirnya cocok. Lalu kamu menyaring status dengan huruf besar. Di PostgreSQL, <code>'COMPLETED'</code> tidak menemukan apa pun, karena isinya ditulis huruf kecil:</p>`,
        { sql: "select count(*) as jumlah\nfrom app.orders\nwhere order_id between 104487 and 104494\n  and status = 'COMPLETED';", note: "Hasilnya 0. PostgreSQL membedakan huruf besar dan kecil saat membandingkan teks dengan <code>=</code>. Dengan <code>'completed'</code>, lima dari delapan pesanan cocok." },
        `<p>Di SQL Server dengan <i>collation</i> (aturan membandingkan teks) <code>SQL_Latin1_General_CP1_CI_AS</code>, bawaan untuk sistem berbahasa Inggris AS, query yang sama menghasilkan 5. Di seluruh tabel hasilnya 10879, sama dengan <code>'completed'</code>. <code>CI</code> berarti <i>case-insensitive</i>, tidak membedakan huruf besar dan kecil. Tidak ada error, jadi bedanya mudah lolos ke laporan.</p>`,
        { lang: "shell", code: `docker exec -it sql1 /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -C -d tokokita -Q "SELECT COUNT(*) AS jumlah FROM app.orders WHERE status = 'COMPLETED'; SELECT SERVERPROPERTY('Collation') AS collation_server;"`, keluaran: "Password: \njumlah\n-----------\n      10879\n\n(1 rows affected)\ncollation_server\n------------------------------\nSQL_Latin1_General_CP1_CI_AS\n\n(1 rows affected)", note: "Dua query dipisahkan titik koma di dalam <code>-Q</code>. Kalau collation server-mu berakhiran <code>_CS_</code> (<i>case-sensitive</i>), hasilnya 0 juga." },
        `<h3>Perbedaan lain dari bab-bab SQL</h3>
<p><b>TOP.</b> <code>SELECT TOP (3) order_id, order_ts FROM app.orders ORDER BY order_ts DESC</code> memberi pesanan 112007, 112006, dan 112005, sama dengan <code>LIMIT 3</code>. Tanpa ORDER BY, dokumentasi menyatakan TOP mengambil baris dalam urutan yang tidak tentu.</p>
<p><b>CHARINDEX.</b> <code>CHARINDEX('@', email)</code> memberi posisi huruf @, mulai dari 1, dan 0 kalau tidak ditemukan. Untuk pelanggan 1, 2, dan 3 hasilnya 15, 14, dan 15, sama dengan <code>position('@' in email)</code>.</p>
<p><b>ISNULL.</b> Hasilnya bertipe sama dengan nilai pertama. <code>SELECT ISNULL(CAST(NULL AS varchar(3)), 'tanpa voucher')</code> menghasilkan teks yang terpotong jadi tiga karakter. <code>COALESCE</code> tidak memotongnya.</p>
<p><b>bit.</b> Kolom <code>is_active</code> di <code>app.products</code> tampil 1 atau 0, dan filternya ditulis <code>where is_active = 1</code>, bukan <code>where is_active</code>.</p>
<p><b>DATEADD.</b> Tipe hasilnya mengikuti masukan. <code>DATEADD(month, 1, CAST('2025-08-31' AS date))</code> memberi <code>2025-09-30</code> bertipe date; dengan teks <code>'2025-08-31'</code> hasilnya datetime <code>2025-09-30 00:00:00.000</code>. PostgreSQL selalu memberi timestamp:</p>`,
        { sql: "select date '2025-08-31' + interval '1 month' as hasil;", note: "Hasilnya <code>2025-09-30 00:00:00</code> bertipe timestamp. Ketiganya sama-sama jatuh di tanggal terakhir bulan tujuan." },
      ],
      cek: {
        q: "Laporan PostgreSQL menyaring <code>status = 'Completed'</code> dan selalu menghasilkan 0. Di SQL Server dengan collation CI, apa yang terjadi?",
        opsi: [
          { t: "Muncul angka, jadi kedua laporan berbeda", benar: true, kenapa: "Collation CI menganggap <code>'Completed'</code> sama dengan <code>'completed'</code>." },
          { t: "Tetap 0, karena teksnya tidak persis sama", kenapa: "Itu perilaku PostgreSQL. Collation CI mengabaikan besar kecil huruf." },
          { t: "Query ditolak dengan error", kenapa: "Query-nya sah. Perbedaannya diam-diam, hanya di hasil." },
        ],
      },
      latihan: ["tools-04-09", "tools-04-10", "tools-04-11"],
    },
    {
      title: "MERGE ditolak gara-gara satu titik koma",
      isi: [
        `<p>Di <a href="#sql-12">bab 14</a> kamu menyamakan pesanan dengan <code>raw.orders_batch2</code> memakai MERGE. Coba di SQL Server, langsung ke <code>app.orders</code>, di dalam transaksi supaya bisa dibatalkan. Buka prompt sqlcmd, lalu ketik baris demi baris:</p>
<pre class="sql"><code>docker exec -it sql1 /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -C -d tokokita

1&gt; BEGIN TRANSACTION;
2&gt; MERGE app.orders AS t
3&gt; USING raw.orders_batch2 AS s ON t.order_id = s.order_id
4&gt; WHEN MATCHED THEN UPDATE SET status = s.status, updated_at = s.updated_at
5&gt; WHEN NOT MATCHED THEN INSERT (order_id, customer_id, order_ts, channel, status, shipping_fee, voucher_code, updated_at)
6&gt;   VALUES (s.order_id, s.customer_id, s.order_ts, s.channel, s.status, s.shipping_fee, s.voucher_code, s.updated_at);
7&gt; SELECT COUNT(*) AS jumlah_pesanan FROM app.orders;
8&gt; GO
1&gt; ROLLBACK TRANSACTION;
2&gt; SELECT COUNT(*) AS jumlah_pesanan FROM app.orders;
3&gt; GO
1&gt; EXIT</code></pre>
<p>Hasil pertama 12297: 75 pesanan lama diubah statusnya dan 290 pesanan baru ditambahkan. Setelah <code>ROLLBACK TRANSACTION</code>, semua perubahan sejak <code>BEGIN TRANSACTION</code> dihapus, dan jumlahnya kembali 12007.</p>
<p>Sekarang hapus titik koma di akhir MERGE (baris 6), lalu ulangi. SQL Server menolak dengan error 10713: <i>A MERGE statement must be terminated by a semi-colon</i>. Ini kesalahan sintaks, sehingga tidak ada satu perintah pun di batch itu yang dijalankan, termasuk <code>BEGIN TRANSACTION</code>. PostgreSQL tidak punya aturan khusus ini: akhir input juga dianggap akhir perintah, seperti di mesin latihan.</p>
<aside class="jebak"><p><code>GO</code> bukan perintah T-SQL. sqlcmd dan SSMS mengenalinya sebagai tanda "kirim sekarang" dan tidak pernah mengirim kata itu ke server.</p></aside>`,
      ],
      cek: {
        q: "Batch berisi <code>BEGIN TRANSACTION;</code> lalu MERGE tanpa titik koma, lalu <code>SELECT</code>, lalu <code>GO</code>. Muncul error 10713. Apa yang sudah berubah di <code>app.orders</code>?",
        opsi: [
          { t: "Tidak ada, seluruh batch tidak dijalankan", benar: true, kenapa: "Kesalahan sintaks diketahui sebelum ada perintah yang jalan." },
          { t: "Pesanan lama sudah di-UPDATE, yang baru belum masuk", kenapa: "MERGE tidak sempat dijalankan sama sekali, baik bagian UPDATE maupun INSERT." },
          { t: "Sudah berubah, tinggal di-ROLLBACK", kenapa: "Bahkan <code>BEGIN TRANSACTION</code> di batch itu tidak jalan, jadi tidak ada yang perlu dibatalkan." },
        ],
      },
      latihan: ["tools-04-12"],
    },
    {
      title: "Besok dibuka lagi, datanya masih ada?",
      isi: [
        `<p>Hari sudah sore. Mematikan server tidak membuang data: <code>docker stop</code> mematikannya, dan <code>docker start</code> menyalakannya lagi dengan isi yang sama, jadi TokoKita tidak perlu dimuat ulang.</p>`,
        { lang: "shell", code: "docker stop pg18 sql1\ndocker start pg18 sql1\n\n# menghapus container dan datanya (tidak bisa dibatalkan):\n# docker rm -f pg18\n# docker volume rm pgdata", note: "Baris penghapusan sengaja diberi tanda komentar <code>#</code>. Hapus tanda itu hanya kalau kamu benar-benar ingin mulai dari awal." },
        `<p><code>docker rm pg18</code> menghapus container, tetapi volume bernama seperti <code>pgdata</code> dan <code>sqldata</code> tetap ada. Data baru hilang permanen kalau kamu menjalankan <code>docker volume rm pgdata</code>.</p>
<h3>Kalau lebih suka tampilan grafis</h3>
<p><b>SSMS</b> (<i>SQL Server Management Studio</i>) adalah aplikasi Windows gratis dari Microsoft. Pasang dari halaman resminya di learn.microsoft.com, atau dengan <code>winget install --id Microsoft.SQLServerManagementStudio -e</code>. Di jendela <i>Connect to Server</i>:</p>
<ul><li><b>Server name</b>: <code>localhost,1433</code></li>
<li><b>Authentication</b>: SQL Server Authentication, login <code>sa</code>, password dari <code>docker run</code></li>
<li>Centang <b>Trust server certificate</b>, dengan alasan yang sama seperti <code>-C</code>. Hanya untuk server latihan.</li></ul>
<p><i>Object Explorer</i> menampilkan database, skema, dan tabel sebagai pohon, padanan grafis <code>\\l</code>, <code>\\dn</code>, dan <code>\\dt</code>. Klik New Query untuk menulis T-SQL.</p>
<p><b>Azure Data Studio sudah dihentikan</b> pada 28 Februari 2026 dan tidak lagi mendapat pembaruan atau perbaikan keamanan, padahal tutorial lama sering memakainya. Penggantinya Visual Studio Code ditambah ekstensi MSSQL (tambahan yang dipasang dari dalam VS Code), atau SSMS. Pilihan lain, tidak wajib: <b>pgAdmin 4</b> untuk PostgreSQL (kode programnya terbuka, tersedia sebagai aplikasi desktop atau image <code>dpage/pgadmin4</code>) dan <b>DBeaver Community</b> yang gratis dan bisa membuka PostgreSQL maupun SQL Server. Untuk menyambung ke PostgreSQL: host <code>localhost</code>, port 5432, pengguna <code>postgres</code>, password dari <code>POSTGRES_PASSWORD</code>.</p>
<aside class="kerja"><p>Password di bab ini sengaja mudah dikenali sebagai contoh. Jangan memakainya di produksi atau untuk akun lain, dan jangan menyimpan password di berkas yang masuk repo Git atau dibagikan di GitHub. Buka port hanya untuk laptopmu dengan <code>-p 127.0.0.1:…</code>. <code>sa</code> dan <code>postgres</code> punya hak penuh; di tempat kerja, aplikasi dan laporan memakai akun sendiri dengan hak secukupnya.</p></aside>`,
      ],
      cek: {
        q: "Kamu menjalankan <code>docker rm -f pg18</code>, lalu membuat container <code>pg18</code> baru dengan <code>-v pgdata:/var/lib/postgresql</code>. Apa yang terjadi pada TokoKita?",
        opsi: [
          { t: "Masih ada, karena volumenya tidak ikut terhapus", benar: true, kenapa: "<code>docker rm</code> hanya membuang container. Datanya tinggal di volume." },
          { t: "Hilang, karena <code>-f</code> menghapus semuanya", kenapa: "<code>-f</code> hanya memaksa container yang berjalan untuk dihapus. Volume bernama tetap ada." },
          { t: "Harus dimuat ulang karena container-nya baru", kenapa: "Container baru memasang volume lama, jadi database lama langsung dipakai." },
        ],
      },
      latihan: ["tools-04-03", "tools-04-13"],
    },
  ],
  tsql: [
    { pg: "psql -c \"…\" / psql -f berkas.sql", tsql: "sqlcmd -Q \"…\" / sqlcmd -i berkas.sql", note: "Jangan menulis GO di dalam -Q. Opsi -b di sqlcmd berpadanan dengan ON_ERROR_STOP di psql: berhenti di error pertama." },
    { pg: "titik koma mengirim perintah (prompt psql)", tsql: "GO di baris sendiri mengirim batch (prompt sqlcmd)", note: "GO dikenali sqlcmd dan SSMS, bukan perintah T-SQL; alat itu tidak pernah mengirim GO ke server. Keluar dari psql dengan \\q, dari sqlcmd dengan EXIT atau QUIT." },
    { pg: "\\l, \\dn, \\dt app.*", tsql: "select name from sys.databases; select name from sys.schemas; select name from sys.tables", note: "sys.databases berisi satu baris per database, sys.tables satu baris per tabel pengguna di database yang sedang dipakai. Di SSMS, Object Explorer menampilkan hal yang sama." },
    { pg: "\\d app.orders", tsql: "exec sp_help 'app.orders'", note: "sp_help mengembalikan beberapa hasil sekaligus, salah satunya daftar kolom dengan tipe, panjang, apakah boleh NULL, dan collation." },
    { pg: "where status = 'COMPLETED' → 0 baris", tsql: "where status = 'COMPLETED' → 10879 baris", note: "Dengan collation SQL_Latin1_General_CP1_CI_AS, = tidak membedakan huruf besar dan kecil. Cek collation server dengan SERVERPROPERTY('Collation')." },
    { pg: "position('@' in email)", tsql: "charindex('@', email)", note: "Keduanya mulai menghitung dari 1 dan memberi 0 kalau tidak ditemukan. CHARINDEX membandingkan teks mengikuti collation masukannya." },
    { pg: "coalesce(x, 'tanpa voucher')", tsql: "isnull(x, 'tanpa voucher')", note: "ISNULL bertipe sama dengan nilai pertama, sehingga pengganti yang lebih panjang bisa terpotong. COALESCE ada di kedua dialek." },
    { pg: "date '2025-08-31' + interval '1 month' (timestamp)", tsql: "dateadd(month, 1, cast('2025-08-31' as date)) (date)", note: "Tipe hasil DATEADD sama dengan tipe masukannya. Kalau masukannya teks biasa, hasilnya datetime." },
    { pg: "merge into t using s on … ;", tsql: "merge t using s on … ;", note: "Di SQL Server titik koma di akhir MERGE wajib; tanpa itu muncul error 10713 dan seluruh batch tidak dijalankan." },
    { pg: "boolean: where is_active", tsql: "bit: where is_active = 1", note: "bit berisi 1, 0, atau NULL. Teks 'TRUE' dan 'FALSE' bisa diubah menjadi 1 dan 0." },
  ],
  summary: [
    "Server database terus berjalan dan melayani perintah dari klien seperti psql, sqlcmd, dan SSMS.",
    "PostgreSQL 18: pakai tag postgres:18 dan pasang volume di /var/lib/postgresql, bukan /var/lib/postgresql/data.",
    "Muat berkas SQL dengan psql -v ON_ERROR_STOP=1 -1 -f; di SQL Server dengan sqlcmd -b -i.",
    "SQL Server 2025 di container: ACCEPT_EULA=Y, MSSQL_SA_PASSWORD yang kuat, edisi Developer (bukan untuk produksi), sqlcmd ada di /opt/mssql-tools18/bin.",
    "-C dan Trust server certificate hanya untuk server latihan di laptop.",
    "Perbedaan yang terasa di SQL Server sungguhan: perbandingan teks tidak membedakan huruf besar-kecil (collation CI), GO memisahkan batch, MERGE wajib titik koma, ISNULL dan DATEADD mengikuti tipe masukannya.",
    "Azure Data Studio sudah dihentikan sejak 28 Februari 2026; pakai SSMS atau VS Code dengan ekstensi MSSQL.",
    "Password contoh hanya untuk laptop. Buka port dengan 127.0.0.1, dan jangan simpan password di repo.",
  ],
  drills,
};
