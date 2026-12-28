// Bab 4 Bagian 3: PostgreSQL 18 dan SQL Server 2025 di laptop lewat Docker, psql, sqlcmd, SSMS, dan memuat data TokoKita.
// Docker tidak dipasang di komputer penulis: contoh keluaran docker, psql, dan sqlcmd diambil apa adanya dari versi sebelumnya.
import { drills } from "./soal/tools-04.js";

export default {
  id: "tools-04",
  part: "tools",
  title: "PostgreSQL dan SQL Server di laptop",
  topik: "PostgreSQL 18, SQL Server 2025, psql, sqlcmd, SSMS, memuat data, \\copy, bcp, pg_dump, connection string, lock, SQL Server Agent",
  lead: "Selama ini query-mu dijalankan di browser. Di bab ini kamu memindahkan data TokoKita ke dua database sungguhan di laptop, lalu membuktikan angka mana yang sama dan mana yang berbeda.",
  minutes: 160,
  goals: [
    "Menjalankan PostgreSQL 18 di Docker dengan volume, lalu memakainya lewat <code>psql</code>.",
    "Memuat data TokoKita ke PostgreSQL dan SQL Server di laptopmu sendiri.",
    "Menjalankan SQL Server 2025 di Docker dan memakainya lewat <code>sqlcmd</code> dan SSMS.",
    "Menjalankan ulang latihan T-SQL dari bab-bab SQL (TOP, CHARINDEX, ISNULL, DATEADD, MERGE) di SQL Server sungguhan dan mengenali perbedaan dialeknya.",
    "Memakai password contoh dengan aman: hanya di laptop, port hanya untuk laptop sendiri, dan tidak pernah di produksi.",
    "Mengekspor data dengan <code>\\copy</code> atau bcp, dan membuat serta memulihkan cadangan dengan pg_dump dan pg_restore.",
    "Membaca connection string bagian demi bagian.",
    "Membuat satu transaksi menunggu yang lain, menemukan penahannya, dan menyelesaikannya.",
    "Menjadwalkan pekerjaan dengan SQL Server Agent, dan menyebut padanannya di PostgreSQL.",
  ],
  terms: [
    { term: "server database", def: "Program yang terus berjalan, menyimpan data di disk, dan melayani perintah SQL dari program lain lewat jaringan, misalnya PostgreSQL atau SQL Server." },
    { term: "klien database", def: "Program yang terhubung ke server database untuk mengirim perintah SQL dan menampilkan hasilnya, misalnya psql, sqlcmd, SSMS, atau DBeaver." },
    { term: "psql", def: "Klien baris perintah resmi PostgreSQL. Selain SQL, psql mengenal perintah meta yang diawali garis miring terbalik, misalnya <code>\\dt</code>." },
    { term: "sqlcmd", def: "Klien baris perintah SQL Server. Ada dua varian: sqlcmd (ODBC) yang sudah ada di dalam image SQL Server, dan sqlcmd (Go) yang bisa dipasang sendiri di Windows." },
    { term: "SSMS", def: "<i>SQL Server Management Studio</i>: aplikasi Windows gratis dari Microsoft untuk mengelola SQL Server dan menulis query T-SQL dengan tampilan grafis." },
    { term: "bcp", def: "<i>Bulk copy program</i>: program baris perintah SQL Server untuk memindahkan data massal antara tabel dan berkas." },
    { term: "pg_dump", def: "Program bawaan PostgreSQL untuk membuat cadangan satu database; dipulihkan dengan psql atau pg_restore." },
    { term: "connection string", def: "Satu baris teks berisi keterangan untuk menyambung ke database: komputer server, port, database, pengguna, dan pengaturannya." },
    { term: "kunci baris", def: "Penanda bahwa sebuah transaksi sedang mengubah baris; transaksi lain yang mau mengubahnya harus menunggu (bahasa Inggris: <i>row lock</i>)." },
    { term: "deadlock", def: "Dua transaksi saling menunggu kunci milik yang lain, sehingga database membatalkan salah satunya." },
    { term: "sql server agent", def: "Penjadwal bawaan SQL Server yang menjalankan job (berisi step) menurut schedule." },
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
<p>Ukuran lain yang gampang dicocokkan adalah jumlah seluruh pesanan. Setelah data dimuat, query ini harus memberi angka yang sama di browser, PostgreSQL, dan SQL Server:</p>`,
        { sql: "select count(*) as jumlah_pesanan\nfrom app.orders;", note: "Di mesin latihan hasilnya 12007." },
        `<p>Mesin di browser memang PostgreSQL sungguhan, tetapi disederhanakan: tidak ada password, tidak ada jaringan, dan setiap jawaban otomatis dibatalkan. Di tempat kerja, database berjalan sebagai <b>server database</b>: program yang terus menyala, menyimpan data di disk, dan menunggu perintah dari jaringan. Kamu menghubunginya dengan <b>klien database</b>, program yang mengirim SQL lalu menampilkan hasilnya. Untuk terhubung dibutuhkan alamat server, port, nama pengguna, dan password.</p>
<p>Di bab ini kamu menyalakan dua server di laptop memakai Docker: PostgreSQL 18 dan SQL Server 2025. Setelahnya, query T-SQL dari bagian "Di SQL Server" di setiap bab bisa kamu coba langsung.</p>
<aside class="kerja"><p>Warehouse di Microsoft Fabric juga memakai T-SQL, dan bisa dibuka dengan SSMS memakai <i>SQL connection string</i> (alamat koneksi) dari Fabric. Kebiasaan di laptop terbawa ke sana.</p></aside>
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
        `<p>Dari dalam container, psql tidak meminta password: image ini memakai aturan <i>trust</i> (percaya tanpa sandi) untuk sambungan dari container itu sendiri. Sambungan dari luar, misalnya dari aplikasi di Windows, tetap wajib memakai password.</p>
<p>Perintah yang diawali garis miring terbalik disebut <b>perintah meta</b>, milik psql sendiri:</p>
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
        `<p>Periksa dulu servernya, lalu pastikan seluruh pesanan sudah masuk:</p>`,
        { lang: "shell", code: `docker exec -it sql1 /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -C -Q "SELECT @@VERSION"
docker exec -it sql1 /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -C -d tokokita -Q "SELECT COUNT(*) AS jumlah_pesanan FROM app.orders"`, note: "<code>@@VERSION</code> diawali <code>Microsoft SQL Server 2025</code> dan menyebut edisi Developer di Linux. Hitungan kedua harus 12007, sama dengan PostgreSQL. Tanpa <code>-P</code>, password ditanyakan dan tidak tertulis di perintah." },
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
        { lang: "shell", code: `docker exec -it sql1 /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -C -d tokokita -Q "SELECT DATEADD(month, 1, CAST('2025-08-31' AS date)) AS dateadd_date, DATEADD(month, 1, '2025-08-31') AS dateadd_teks;"`, note: "Kolom pertama bertipe date, kolom kedua datetime, seperti dijelaskan di atas." },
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
        `<p>Di <a href="#sql-20">bab 14</a> kamu menyamakan pesanan dengan <code>raw.orders_batch2</code> memakai MERGE. Coba di SQL Server, langsung ke <code>app.orders</code>, di dalam transaksi supaya bisa dibatalkan. Buka prompt sqlcmd, lalu ketik baris demi baris:</p>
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
      title: "Tim gudang minta CSV, bukan akses database",
      isi: [
        `<p>Tim gudang tidak mau memasang apa pun. Mereka cuma minta daftar ongkir delapan pesanan tadi sebagai berkas CSV (tabel berbentuk teks, kolomnya dipisah koma). Ini barisnya:</p>`,
        { tabel: "select order_id, shipping_fee from app.orders where order_id between 104487 and 104494 order by order_id", judul: "Yang akan masuk ke berkas", kolom: ["Nomor", "Ongkir"] },
        `<p>Perintah <code>COPY</code> yang kamu pakai di <a href="#sql-20">bab memuat data</a> bisa dua arah: <code>FROM</code> memasukkan berkas, <code>TO</code> menuliskannya. Jebakannya ada pada pertanyaan "berkas di komputer siapa?".</p>
<div class="tw"><table class="t"><tr><th></th><th><code>COPY</code></th><th><code>\\copy</code></th></tr>
<tr><td>Apa itu</td><td>perintah SQL</td><td>perintah meta psql</td></tr>
<tr><td>Berkas dibaca dan ditulis oleh</td><td>server database, di komputer server</td><td>psql, di komputer tempat psql berjalan</td></tr>
<tr><td>Hak yang dibutuhkan</td><td>superuser, atau anggota peran khusus seperti <code>pg_write_server_files</code></td><td>tidak perlu superuser; cukup hak atas tabelnya</td></tr>
<tr><td>Dipakai kalau</td><td>kamu pengelola server dan berkasnya memang di server</td><td>berkasnya di komputermu, yang paling sering terjadi</td></tr></table></div>
<p>Ada satu lapisan lagi di sini. psql-mu dijalankan lewat <code>docker exec</code>, jadi "komputer tempat psql berjalan" adalah container, bukan laptopmu. Tulis berkasnya di container, lalu ambil dengan <code>docker cp</code>:</p>`,
        { lang: "shell", code: `docker exec pg18 psql -U postgres -d tokokita -c "\\copy (select order_id, shipping_fee from app.orders where order_id between 104487 and 104494 order by order_id) to '/tmp/ongkir.csv' with (format csv, header)"

docker cp pg18:/tmp/ongkir.csv "$HOME\\Downloads\\ongkir.csv"`, note: "Contoh baca, belum dijalankan. Keberhasilan ditandai baris <code>COPY 8</code>, yaitu jumlah baris yang ditulis. <code>header</code> menambahkan baris judul kolom. <code>\\copy</code> harus ditulis dalam satu baris." },
        `<p>Arah sebaliknya sama bentuknya: <code>\\copy nama_tabel from 'berkas.csv' with (format csv, header)</code>. Tabel tujuannya harus sudah ada.</p>
<p>Bentuk <code>COPY</code> yang berjalan di server terlihat begini. Path-nya harus lengkap, dan berkasnya muncul di komputer server:</p>
<pre class="sql"><code>COPY app.orders TO '/tmp/orders.csv' WITH (FORMAT csv, HEADER);</code></pre>
<aside class="jebak"><p>Error "No such file or directory" pada <code>COPY</code> padahal berkasnya jelas ada di laptop hampir selalu berarti server mencarinya di komputernya sendiri. Ganti dengan <code>\\copy</code>.</p></aside>`,
      ],
      cek: {
        q: "Database ada di server kantor. Berkas <code>harga.csv</code> ada di laptopmu dan akunmu bukan superuser. Cara mana yang tepat?",
        opsi: [
          { t: "<code>\\copy</code> dari psql di laptopmu", benar: true, kenapa: "Berkas dibaca psql di laptop, lalu isinya dikirim ke server. Superuser tidak diperlukan." },
          { t: "<code>COPY … FROM 'C:\\data\\harga.csv'</code>", kenapa: "Server yang mencari path itu di komputernya sendiri, dan akunmu juga tidak punya hak membaca berkas server." },
          { t: "Minta password <code>postgres</code> lalu pakai <code>COPY</code>", kenapa: "Server tetap tidak bisa melihat disk laptopmu, dan memakai akun superuser untuk tugas biasa berbahaya." },
        ],
      },
      latihan: ["tools-04-15", "tools-04-16"],
    },
    {
      title: "SQL Server juga diminta ekspor. Mana COPY-nya?",
      isi: [
        `<p>T-SQL tidak punya <code>\\copy</code>. Untuk memindahkan data massal antara berkas dan SQL Server, Microsoft menyediakan program terpisah bernama <b>bcp</b> (<i>bulk copy program</i>). Ia ikut terpasang di image container, di folder yang sama dengan sqlcmd.</p>
<p>Bentuk umumnya <code>bcp database.skema.tabel arah berkas pilihan</code>. Arahnya salah satu dari:</p>
<div class="tw"><table class="t"><tr><th>Arah</th><th>Artinya</th></tr>
<tr><td><code>out</code></td><td>seluruh tabel ke berkas</td></tr>
<tr><td><code>queryout</code></td><td>hasil sebuah query ke berkas</td></tr>
<tr><td><code>in</code></td><td>berkas ke tabel</td></tr></table></div>`,
        { lang: "shell", code: `docker exec -it sql1 /opt/mssql-tools18/bin/bcp "SELECT order_id, shipping_fee FROM app.orders WHERE order_id BETWEEN 104487 AND 104494 ORDER BY order_id" queryout /tmp/ongkir.csv -S localhost -U sa -u -d tokokita -c -t ","

docker cp sql1:/tmp/ongkir.csv "$HOME\\Downloads\\ongkir-sqlserver.csv"`, note: "Contoh baca, belum dijalankan. Karena <code>-P</code> tidak ditulis, bcp menanyakan password." },
        `<div class="tw"><table class="t"><tr><th>Opsi</th><th>Arti</th></tr>
<tr><td><code>-c</code></td><td>berkas berupa teks biasa. Bawaannya kolom dipisah tab</td></tr>
<tr><td><code>-t ","</code></td><td>ganti pemisah kolom menjadi koma</td></tr>
<tr><td><code>-F 2</code></td><td>mulai dari baris ke-2, misalnya untuk melewati judul kolom saat <code>in</code></td></tr>
<tr><td><code>-u</code></td><td>percayai sertifikat server (bcp versi 18 ke atas). Perhatikan: di sqlcmd huruf untuk ini <code>-C</code></td></tr></table></div>
<p>Dua beda dengan <code>\\copy</code> yang sering mengejutkan: bcp tidak menulis baris judul kolom, dan <code>-t ","</code> hanya memisah dengan koma tanpa membungkus isi teks dengan kutip. Teks yang mengandung koma akan memecah kolom. Untuk kolom teks bebas, pakai pemisah yang tidak muncul di data, misalnya tab bawaannya.</p>`,
      ],
      cek: {
        q: "Kamu mengekspor nama produk dengan <code>bcp … -c -t \",\"</code>. Satu produk bernama <code>Buku, edisi 2</code>. Apa yang terjadi saat berkas dibuka?",
        opsi: [
          { t: "Baris itu tampak punya satu kolom lebih banyak", benar: true, kenapa: "bcp tidak membungkus teks dengan kutip, jadi koma di dalam nama dibaca sebagai pemisah." },
          { t: "bcp otomatis membungkus nama itu dengan kutip", kenapa: "Itu kebiasaan format CSV di <code>COPY</code> PostgreSQL, bukan bcp." },
          { t: "bcp berhenti dengan error di baris itu", kenapa: "Ekspornya berhasil diam-diam. Masalahnya baru terlihat oleh pembaca berkas." },
        ],
      },
      latihan: ["tools-04-17"],
    },
    {
      title: "Sebelum mencoba MERGE sungguhan, buat cadangan",
      isi: [
        `<p>Data engineer senior bertanya, "Kalau latihanmu merusak database, kembalinya bagaimana?" CSV tidak cukup: ia cuma menyimpan isi satu tabel, tanpa tipe kolom, kunci, atau index. Yang kamu butuhkan adalah cadangan seluruh database.</p>
<p>Di PostgreSQL alatnya <b>pg_dump</b> untuk membuat cadangan dan <b>pg_restore</b> untuk memulihkannya. pg_dump bisa dijalankan saat database sedang dipakai: pembaca dan penulis lain tidak diblokir.</p>`,
        { lang: "shell", code: `docker exec pg18 pg_dump -U postgres -F c -f /tmp/tokokita.dump tokokita
docker cp pg18:/tmp/tokokita.dump "$HOME\\Downloads\\tokokita.dump"

docker exec pg18 createdb -U postgres tokokita_uji
docker exec pg18 pg_restore -U postgres -d tokokita_uji /tmp/tokokita.dump
docker exec pg18 psql -U postgres -d tokokita_uji -c "select count(*) from app.orders"`, note: "Contoh baca, belum dijalankan. Hitungan terakhir harus sama dengan di database asal, 12007. Cadangan yang belum pernah dipulihkan belum terbukti bisa dipakai." },
        `<div class="tw"><table class="t"><tr><th>Opsi</th><th>Arti</th></tr>
<tr><td><code>-F c</code></td><td>format <i>custom</i>: terkompresi, dan isinya bisa dipilih saat dipulihkan</td></tr>
<tr><td><code>-F p</code> (bawaan)</td><td>skrip SQL biasa. Dipulihkan dengan <code>psql -f</code>, bukan pg_restore</td></tr>
<tr><td><code>-n app</code>, <code>-t app.orders</code></td><td>hanya satu skema atau satu tabel</td></tr>
<tr><td><code>--schema-only</code>, <code>--data-only</code></td><td>struktur saja, atau isi saja</td></tr>
<tr><td><code>pg_restore -l</code></td><td>menampilkan daftar isi berkas cadangan</td></tr>
<tr><td><code>pg_restore --clean --if-exists</code></td><td>membuang objek lama dulu sebelum membuatnya lagi. Ini menimpa, jadi periksa database tujuannya</td></tr></table></div>
<p>pg_dump hanya mencadangkan satu database. Pengguna dan peran milik seluruh server, jadi tidak ikut; untuk itu ada <code>pg_dumpall</code>.</p>
<p>Di SQL Server, padanannya perintah T-SQL <code>BACKUP DATABASE</code> dan <code>RESTORE DATABASE</code>:</p>
<pre class="sql"><code>BACKUP DATABASE tokokita
  TO DISK = '/var/opt/mssql/tokokita.bak'
  WITH INIT, CHECKSUM;

RESTORE VERIFYONLY FROM DISK = '/var/opt/mssql/tokokita.bak';</code></pre>
<p><code>INIT</code> menimpa isi berkas lama, <code>CHECKSUM</code> menyimpan angka pemeriksa kerusakan, dan <code>RESTORE VERIFYONLY</code> memeriksa bahwa cadangannya lengkap dan terbaca tanpa memulihkannya. Berkas <code>.bak</code> itu ditulis di komputer server, jadi di sini ada di dalam container.</p>`,
      ],
      cek: {
        q: "Kamu membuat cadangan dengan <code>pg_dump -f cadangan.sql tokokita</code> tanpa <code>-F</code>. Bagaimana memulihkannya?",
        opsi: [
          { t: "Jalankan berkas itu dengan <code>psql -f</code>", benar: true, kenapa: "Format bawaan adalah skrip SQL biasa, yang dibaca psql." },
          { t: "Pakai <code>pg_restore -d</code>", kenapa: "pg_restore hanya membaca format custom, directory, dan tar." },
          { t: "Salin berkasnya ke folder data server", kenapa: "Folder data tidak boleh diisi dengan tangan. Cadangan dipulihkan lewat alatnya." },
        ],
      },
      latihan: ["tools-04-18", "tools-04-19"],
    },
    {
      title: "Alamat yang diminta aplikasi: connection string",
      isi: [
        `<p>Rekanmu menulis skrip laporan dan bertanya, "Alamat databasemu apa?" Yang ia maksud <b>connection string</b>: satu baris teks berisi semua keterangan yang dibutuhkan program untuk tersambung. Bentuknya beda tiap alat, isinya sama: ke mana, database apa, sebagai siapa, dan dengan aturan apa.</p>
<h3>PostgreSQL</h3>
<pre class="sql"><code>postgresql://laporan_app@localhost:5432/tokokita?connect_timeout=10&amp;application_name=laporan-ongkir

host=localhost port=5432 dbname=tokokita user=laporan_app connect_timeout=10</code></pre>
<p>Baris pertama berbentuk alamat web (URI), baris kedua berbentuk pasangan kata kunci. Keduanya diterima psql, misalnya <code>psql "postgresql://…"</code>.</p>
<div class="tw"><table class="t"><tr><th>Bagian</th><th>Arti</th></tr>
<tr><td><code>postgresql://</code></td><td>jenis alamatnya</td></tr>
<tr><td><code>laporan_app</code></td><td>pengguna (<code>user</code>). Kalau tidak ditulis, dipakai nama pengguna sistem operasimu</td></tr>
<tr><td><code>localhost:5432</code></td><td>komputer server (<code>host</code>) dan port</td></tr>
<tr><td><code>/tokokita</code></td><td>nama database (<code>dbname</code>). Bawaannya sama dengan nama pengguna</td></tr>
<tr><td><code>connect_timeout=10</code></td><td>menyerah setelah 10 detik. Tanpa ini, menunggu tanpa batas</td></tr>
<tr><td><code>application_name</code></td><td>nama programmu, supaya pengelola server tahu sambungan itu milik siapa</td></tr>
<tr><td><code>sslmode</code></td><td>aturan enkripsi. Bawaannya <code>prefer</code>; <code>require</code> mewajibkan enkripsi, <code>verify-full</code> juga memeriksa bahwa servernya benar</td></tr></table></div>
<h3>SQL Server</h3>
<pre class="sql"><code>Server=localhost,1433;Database=tokokita;User ID=laporan_app;Password=&lt;sandi&gt;;Encrypt=True;TrustServerCertificate=True;Connection Timeout=15

Driver={ODBC Driver 18 for SQL Server};Server=tcp:localhost,1433;Database=tokokita;UID=laporan_app;PWD=&lt;sandi&gt;;Encrypt=yes;TrustServerCertificate=yes;</code></pre>
<p>Baris pertama gaya pustaka .NET (alat pemrograman buatan Microsoft). Baris kedua gaya <b>ODBC</b>, yang dipakai banyak alat lain, termasuk Python, dan diawali nama <b>driver</b> (program penerjemah antara aplikasimu dan database). <code>&lt;sandi&gt;</code> adalah tempat kosong yang kamu isi. <code>TrustServerCertificate</code> sama maknanya dengan <code>-C</code>: hanya untuk server latihan.</p>
<h3>Sandinya ditaruh di mana?</h3>
<p>Jangan di dalam kode. PostgreSQL membaca berkas sandi: <code>%APPDATA%\\postgresql\\pgpass.conf</code> di Windows, <code>~/.pgpass</code> di Linux, satu baris per server berbentuk <code>host:port:database:pengguna:sandi</code>. Ada juga variabel <code>PGPASSWORD</code>, tetapi dokumentasi PostgreSQL tidak menyarankannya karena di sebagian sistem pengguna lain bisa melihatnya. Untuk aplikasi, sandi biasanya datang dari variabel lingkungan atau penyimpan rahasia milik server.</p>`,
      ],
      cek: {
        q: "Skrip laporanmu menggantung tanpa pesan apa pun saat server database mati jaringannya. Bagian connection string mana yang membantu?",
        opsi: [
          { t: "<code>connect_timeout</code>", benar: true, kenapa: "Ia membatasi lama menunggu sambungan, sehingga skripnya gagal dengan pesan yang jelas." },
          { t: "<code>application_name</code>", kenapa: "Itu hanya label untuk dikenali di server." },
          { t: "<code>dbname</code>", kenapa: "Nama database baru diperiksa setelah server bisa dihubungi." },
        ],
      },
      latihan: ["tools-04-20"],
    },
    {
      title: "Latihan dua jendela: kenapa UPDATE-ku diam saja?",
      isi: [
        `<p>Skrip koreksi ongkirmu menggantung. Tidak ada error, tidak selesai juga. Kejadian ini paling gampang dipahami kalau kamu membuatnya sendiri. Buka <b>dua</b> jendela PowerShell, dan di masing-masing masuk ke psql:</p>`,
        { lang: "shell", code: `docker exec -it pg18 psql -U postgres -d tokokita`, note: "Jalankan sekali di Jendela A dan sekali di Jendela B. Contoh baca: latihan ini tidak bisa dijalankan di browser." },
        `<p>Ketik bergantian sesuai nomor:</p>
<div class="tw"><table class="t"><tr><th>No</th><th>Jendela A</th><th>Jendela B</th></tr>
<tr><td>1</td><td><code>BEGIN;</code></td><td></td></tr>
<tr><td>2</td><td><code>UPDATE app.orders SET shipping_fee = 13000 WHERE order_id = 104487;</code><br>Jawabannya <code>UPDATE 1</code>. Belum disimpan.</td><td></td></tr>
<tr><td>3</td><td></td><td><code>SELECT shipping_fee FROM app.orders WHERE order_id = 104487;</code><br>Langsung dijawab 12000.00, nilai lama.</td></tr>
<tr><td>4</td><td></td><td><code>UPDATE app.orders SET shipping_fee = 14000 WHERE order_id = 104487;</code><br>Tidak ada jawaban. Kursornya diam.</td></tr>
<tr><td>5</td><td><code>ROLLBACK;</code></td><td>Begitu A selesai, B langsung menjawab <code>UPDATE 1</code>.</td></tr>
<tr><td>6</td><td></td><td>Kembalikan: <code>UPDATE app.orders SET shipping_fee = 12000 WHERE order_id = 104487;</code></td></tr></table></div>
<p>Di langkah 2, transaksi A memegang <b>kunci baris</b> (<i>row lock</i>) atas pesanan 104487. Selama A belum COMMIT atau ROLLBACK, transaksi lain yang mau mengubah baris yang sama harus antre. Langkah 3 membuktikan bahwa kunci ini tidak menghalangi pembaca: PostgreSQL memberikan versi terakhir yang sudah disimpan.</p>
<h3>Di SQL Server</h3>
<p>Buka dua tab query di SSMS dan ketik <code>BEGIN TRANSACTION;</code> di tab A sebagai langkah 1. Langkah 2 sampai 6 sama (<code>ROLLBACK TRANSACTION;</code> di langkah 5), dengan satu beda besar: di langkah 3, <code>SELECT</code> di tab B <b>ikut menunggu</b>. Pengaturan bawaan SQL Server yang dipasang sendiri (READ COMMITTED dengan <code>READ_COMMITTED_SNAPSHOT</code> mati) membuat pembacaan menunggu perubahan yang belum disimpan. Kalau opsi database itu dinyalakan, pembaca mendapat versi lama seperti di PostgreSQL.</p>`,
      ],
      cek: {
        q: "Di PostgreSQL, A sudah <code>UPDATE</code> baris 104487 tanpa COMMIT. Apa yang dilihat <code>SELECT</code> dari B?",
        opsi: [
          { t: "Nilai lama, tanpa menunggu", benar: true, kenapa: "Kunci baris menahan penulis lain, bukan pembaca biasa." },
          { t: "Nilai baru milik A", kenapa: "Perubahan yang belum di-COMMIT tidak terlihat oleh sesi lain." },
          { t: "Tidak ada jawaban sampai A selesai", kenapa: "Itu perilaku bawaan SQL Server, bukan PostgreSQL. Di PostgreSQL yang menunggu adalah UPDATE kedua." },
        ],
      },
      latihan: ["tools-04-21", "tools-04-22"],
    },
    {
      title: "Siapa yang menahan, dan bagaimana melepaskannya?",
      isi: [
        `<p>Di latihan tadi kamu tahu pelakunya. Di kantor tidak: skripmu diam, dan pemegang kuncinya entah siapa. Ulangi langkah 1, 2, dan 4, lalu buka jendela ketiga untuk bertanya ke server:</p>
<pre class="sql"><code>SELECT pid, pg_blocking_pids(pid) AS ditahan_oleh, state, wait_event_type, query
FROM pg_stat_activity
WHERE datname = 'tokokita';</code></pre>
<p><code>pg_stat_activity</code> berisi satu baris per sambungan. <code>pid</code> adalah nomor sambungan itu di server. <code>pg_blocking_pids</code> menyebut nomor yang menahannya.</p>
<div class="tw"><table class="t"><tr><th>Yang terlihat</th><th>Artinya</th></tr>
<tr><td><code>wait_event_type</code> = <code>Lock</code> dan <code>ditahan_oleh</code> terisi</td><td>ini yang sedang menunggu (Jendela B)</td></tr>
<tr><td><code>state</code> = <code>idle in transaction</code></td><td>transaksinya terbuka tetapi tidak mengerjakan apa pun (Jendela A). Ini pelaku yang paling sering</td></tr></table></div>
<h3>Menyelesaikannya, dari yang paling sopan</h3>
<ol><li>Minta pemiliknya <code>COMMIT</code> atau <code>ROLLBACK</code>. Hanya ia yang tahu apakah perubahannya benar.</li>
<li><code>SELECT pg_cancel_backend(pid);</code> membatalkan query yang sedang berjalan di sambungan itu. Sambungannya tetap hidup. Untuk penahan yang <code>idle in transaction</code> tidak ada query yang bisa dibatalkan, jadi cara ini tidak melepaskan kunci.</li>
<li><code>SELECT pg_terminate_backend(pid);</code> memutus sambungannya. Transaksinya batal, kuncinya lepas, dan pekerjaannya yang belum disimpan hilang.</li></ol>
<p>Pasang pagar supaya tidak menunggu selamanya: <code>SET lock_timeout = '5s';</code> membuat perintahmu gagal dengan pesan setelah 5 detik menunggu kunci. Pengaturan <code>idle_in_transaction_session_timeout</code> memutus sesi yang membiarkan transaksinya menganggur. Keduanya bawaannya mati.</p>
<h3>Padanan SQL Server</h3>
<pre class="sql"><code>SELECT session_id, blocking_session_id, wait_type, command
FROM sys.dm_exec_requests
WHERE blocking_session_id &lt;&gt; 0;

KILL 57;                  -- ganti 57 dengan nomor penahannya
SET LOCK_TIMEOUT 5000;    -- satuannya milidetik; bawaan -1, menunggu terus</code></pre>
<h3>Kalau saling menunggu</h3>
<p>Kalau A memegang baris 1 lalu meminta baris 2, sementara B memegang baris 2 lalu meminta baris 1, keduanya tidak akan pernah selesai. Ini <b>deadlock</b>. PostgreSQL mendeteksinya sendiri dan membatalkan salah satu transaksi. Cara menghindarinya: semua skrip mengubah baris dalam urutan yang sama, dan yang dibatalkan dicoba ulang.</p>`,
      ],
      cek: {
        q: "Penahannya berstatus <code>idle in transaction</code> dan pemiliknya sudah pulang. Kamu punya izin. Apa yang melepaskan kuncinya?",
        opsi: [
          { t: "<code>pg_terminate_backend</code> dengan pid-nya", benar: true, kenapa: "Memutus sambungan membatalkan transaksinya, sehingga kuncinya lepas." },
          { t: "<code>pg_cancel_backend</code> dengan pid-nya", kenapa: "Ia membatalkan query yang sedang berjalan, padahal sambungan itu sedang menganggur." },
          { t: "Menjalankan ulang <code>UPDATE</code>-mu di jendela baru", kenapa: "Perintah baru ikut antre di belakang kunci yang sama." },
        ],
      },
      latihan: ["tools-04-23", "tools-04-24"],
    },
    {
      title: "Laporannya harus jadi setiap pagi, tanpa kamu",
      isi: [
        `<p>Tim keuangan ingin ringkasan ongkir tersimpan setiap pagi pukul 06.00. Di SQL Server ada penjadwal bawaan bernama <b>SQL Server Agent</b>. Tiga istilahnya:</p>
<ul><li><b>Job</b>: satu pekerjaan bernama, misalnya "ringkasan ongkir".</li>
<li><b>Step</b>: satu langkah di dalam job, biasanya satu perintah T-SQL. Satu job bisa berisi beberapa step berurutan.</li>
<li><b>Schedule</b>: kapan job dijalankan. Satu jadwal bisa dipakai beberapa job.</li></ul>
<p>Agent bawaannya mati. Di container Linux, ia dinyalakan lewat variabel <code>MSSQL_AGENT_ENABLED=true</code> saat <code>docker run</code>. Jadi untuk mencobanya, hapus container <code>sql1</code> lalu buat lagi dengan tambahan <code>-e "MSSQL_AGENT_ENABLED=true"</code> dan <code>-e "TZ=Asia/Jakarta"</code>; datanya aman di volume. <code>TZ</code> mengatur zona waktu container. Tanpa itu container memakai UTC, sehingga jadwal pukul 06.00 berjalan pukul 13.00 WIB.</p>
<pre class="sql"><code>USE tokokita;
CREATE TABLE dbo.ringkasan_ongkir (dibuat datetime2, pesanan int, ongkir numeric(14,2));
GO
USE msdb;
EXEC sp_add_job @job_name = N'ringkasan ongkir';
EXEC sp_add_jobstep @job_name = N'ringkasan ongkir', @step_name = N'simpan',
     @database_name = N'tokokita',
     @command = N'INSERT INTO dbo.ringkasan_ongkir
       SELECT SYSDATETIME(), COUNT(*), SUM(shipping_fee) FROM app.orders;';
EXEC sp_add_schedule @schedule_name = N'tiap pagi',
     @freq_type = 4, @freq_interval = 1, @active_start_time = 060000;
EXEC sp_attach_schedule @job_name = N'ringkasan ongkir', @schedule_name = N'tiap pagi';
EXEC sp_add_jobserver @job_name = N'ringkasan ongkir';
EXEC sp_start_job N'ringkasan ongkir';</code></pre>
<p><code>sp_…</code> adalah prosedur bawaan di database <code>msdb</code>, tempat Agent menyimpan pekerjaannya. <code>@freq_type = 4</code> berarti harian, <code>@freq_interval = 1</code> berarti setiap 1 hari, dan jam ditulis sebagai angka <code>HHmmss</code>. <code>sp_add_jobserver</code> menugaskan job ke server ini; tanpa langkah itu job tidak dijalankan. <code>sp_start_job</code> mencobanya sekarang tanpa menunggu pagi.</p>
<p>Riwayatnya dilihat dengan <code>EXEC msdb.dbo.sp_help_jobhistory @job_name = N'ringkasan ongkir';</code> (kolom <code>run_status</code>: 1 berhasil, 0 gagal), atau di SSMS: buka <b>SQL Server Agent</b>, klik kanan <b>Jobs</b>, pilih <b>View History</b>.</p>
<h3>Padanannya di PostgreSQL</h3>
<p>PostgreSQL tidak punya penjadwal bawaan. Dua pilihan yang umum:</p>
<div class="tw"><table class="t"><tr><th>Pilihan</th><th>Cara kerjanya</th><th>Cocok kalau</th></tr>
<tr><td>Ekstensi <b>pg_cron</b></td><td>tambahan yang dipasang di server; jadwal ditulis di dalam database</td><td>pekerjaannya cuma SQL dan kamu boleh memasang ekstensi</td></tr>
<tr><td>Penjadwal sistem operasi: <i>cron</i> di Linux, Task Scheduler di Windows</td><td>menjalankan <code>psql -f ringkasan.sql</code> pada jam tertentu</td><td>ada langkah di luar database, atau server tidak boleh diubah</td></tr></table></div>
<pre class="sql"><code>SELECT cron.schedule('ringkasan-ongkir', '0 6 * * *', 'INSERT INTO ringkasan_ongkir …');
SELECT * FROM cron.job_run_details;
SELECT cron.unschedule('ringkasan-ongkir');</code></pre>
<p><code>'0 6 * * *'</code> dibaca: menit 0, jam 6, setiap tanggal, setiap bulan, setiap hari. Bawaannya jam itu GMT, jadi berjalan pukul 13.00 WIB. Untuk pukul 06.00 WIB, isi <code>cron.timezone = 'Asia/Jakarta'</code> di <code>postgresql.conf</code>, atau tulis jadwalnya <code>'0 23 * * *'</code>. pg_cron harus didaftarkan di <code>shared_preload_libraries</code> (daftar tambahan yang dimuat saat server mulai) lalu dipasang dengan <code>CREATE EXTENSION pg_cron</code>.</p>
<aside class="kerja"><p>Job yang gagal diam-diam lebih berbahaya daripada job yang tidak ada, karena orang mengira angkanya terbaru. Periksa riwayatnya, dan simpan waktu pembuatan di setiap baris ringkasan seperti contoh di atas.</p></aside>`,
      ],
      cek: {
        q: "Job sudah dibuat beserta step dan jadwalnya, tetapi tidak pernah berjalan. Agent menyala. Apa yang paling mungkin terlewat?",
        opsi: [
          { t: "<code>sp_add_jobserver</code> untuk job itu", benar: true, kenapa: "Job harus ditugaskan ke server sebelum dijalankan." },
          { t: "<code>GO</code> setelah setiap <code>EXEC</code>", kenapa: "<code>GO</code> hanya pemisah batch untuk sqlcmd dan SSMS, tidak memengaruhi jadwal." },
          { t: "Step kedua, karena job butuh minimal dua", kenapa: "Satu step sudah cukup untuk sebuah job." },
        ],
      },
      latihan: ["tools-04-25", "tools-04-26"],
    },
    {
      title: "Besok dibuka lagi, datanya masih ada?",
      isi: [
        `<p>Hari sudah sore. Mematikan server tidak membuang data: <code>docker stop</code> mematikannya, dan <code>docker start</code> menyalakannya lagi dengan isi yang sama, jadi TokoKita tidak perlu dimuat ulang.</p>`,
        { lang: "shell", code: "docker stop pg18 sql1\ndocker start pg18 sql1\n\n# menghapus container dan datanya (tidak bisa dibatalkan):\n# docker rm -f pg18\n# docker volume rm pgdata", note: "Baris penghapusan sengaja diberi tanda komentar <code>#</code>. Hapus tanda itu hanya kalau kamu benar-benar ingin mulai dari awal." },
        `<p><code>docker rm pg18</code> menghapus container, tetapi volume bernama seperti <code>pgdata</code> dan <code>sqldata</code> tetap ada, bahkan dengan <code>docker rm -v</code> (opsi itu hanya ikut membuang volume tanpa nama). Data baru hilang permanen kalau kamu menjalankan <code>docker volume rm pgdata</code>.</p>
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
  perintah: [
    { kelompok: "Menyalakan server", bentuk: "docker run -d --name pg18 -e POSTGRES_PASSWORD=sandi -p 127.0.0.1:5432:5432 -v pgdata:/var/lib/postgresql postgres:18", arti: "PostgreSQL 18. Sandi hanya berlaku saat volume masih kosong.", lain: true },
    { bentuk: "docker run -d --name sql1 -e \"ACCEPT_EULA=Y\" -e \"MSSQL_SA_PASSWORD=sandi\" -p 127.0.0.1:1433:1433 -v sqldata:/var/opt/mssql mcr.microsoft.com/mssql/server:2025-latest", arti: "SQL Server 2025. Tambahkan -e MSSQL_AGENT_ENABLED=true kalau butuh Agent, dan -e TZ=Asia/Jakarta supaya jadwalnya WIB.", lain: true },
    { bentuk: "docker stop nama\ndocker start nama\ndocker cp asal container:/tujuan", arti: "Mematikan, menyalakan lagi, dan menyalin berkas.", lain: true },
    { kelompok: "psql", bentuk: "psql -U pengguna -d database -c \"perintah\"\npsql -v ON_ERROR_STOP=1 -1 -f berkas.sql", arti: "-1 satu transaksi; ON_ERROR_STOP berhenti di error pertama.", lain: true },
    { bentuk: "\\l  \\dn  \\dt skema.*  \\d skema.tabel  \\q", arti: "Perintah meta: daftar database, skema, tabel, struktur, keluar.", lain: true },
    { kelompok: "sqlcmd", bentuk: "sqlcmd -S server,port -U login -C -d database -Q \"query\"\nsqlcmd -S server -U login -C -b -i berkas.sql", arti: "Tanpa -P sandi ditanyakan. Di prompt, GO mengirim batch.", lain: true },
    { kelompok: "Ekspor dan impor", bentuk: "\\copy (query) to 'berkas.csv' with (format csv, header)\n\\copy tabel from 'berkas.csv' with (format csv, header)", arti: "Berkas di komputer tempat psql berjalan.", lain: true },
    { bentuk: "COPY tabel TO '/path/berkas.csv' WITH (FORMAT csv, HEADER)", arti: "Berkas di komputer server; butuh hak khusus.", lain: true },
    { bentuk: "bcp database.skema.tabel out|in berkas -S server -U login -u -c -t \",\"\nbcp \"query\" queryout berkas -S server -U login -u -c", arti: "Tidak menulis judul kolom dan tidak memberi kutip.", lain: true },
    { kelompok: "Cadangan", bentuk: "pg_dump -U pengguna -F c -f berkas.dump database\npg_restore -U pengguna -d database_tujuan berkas.dump\npg_restore -l berkas.dump", arti: "Pulihkan ke database uji dan bandingkan.", lain: true },
    { bentuk: "BACKUP DATABASE nama TO DISK = 'berkas.bak' WITH INIT, CHECKSUM\nRESTORE VERIFYONLY FROM DISK = 'berkas.bak'", arti: "Cadangan SQL Server; berkasnya di komputer server.", lain: true },
    { kelompok: "Sambungan", bentuk: "postgresql://pengguna@server:port/database?connect_timeout=10\nServer=server,port;Database=nama;User ID=login;Password=sandi;Encrypt=True", arti: "Sandi jangan ditulis di kode.", lain: true },
    { kelompok: "Kunci dan penahan", bentuk: "SELECT pid, pg_blocking_pids(pid), state, query FROM pg_stat_activity", arti: "Siapa menunggu siapa.", lain: true },
    { bentuk: "SELECT pg_cancel_backend(pid)\nSELECT pg_terminate_backend(pid)\nSET lock_timeout = '5s'", arti: "Membatalkan query, memutus sambungan, atau membatasi lama menunggu.", lain: true },
    { bentuk: "SELECT session_id, blocking_session_id FROM sys.dm_exec_requests\nKILL nomor\nSET LOCK_TIMEOUT 5000", arti: "Padanan SQL Server.", lain: true },
    { kelompok: "Penjadwalan", bentuk: "EXEC sp_add_job / sp_add_jobstep / sp_add_schedule / sp_attach_schedule / sp_add_jobserver / sp_start_job", arti: "Membuat dan menjalankan job SQL Server Agent di msdb.", lain: true },
    { bentuk: "EXEC msdb.dbo.sp_help_jobhistory @job_name = N'nama'", arti: "Riwayat job; run_status 1 berhasil, 0 gagal.", lain: true },
    { bentuk: "SELECT cron.schedule('nama', '0 6 * * *', 'perintah')\nSELECT cron.unschedule('nama')", arti: "Ekstensi pg_cron di PostgreSQL. Jamnya GMT, kecuali cron.timezone diubah.", lain: true },
  ],
  tsql: [
    { pg: "\\copy … to / from", tsql: "bcp … queryout / in", note: "bcp program terpisah, tidak menulis judul kolom." },
    { pg: "pg_dump, pg_restore", tsql: "BACKUP DATABASE, RESTORE DATABASE", note: "Perintah SQL Server ditulis di T-SQL dan berkasnya berada di komputer server." },
    { pg: "pg_stat_activity, pg_terminate_backend", tsql: "sys.dm_exec_requests, KILL", note: "Dengan READ_COMMITTED_SNAPSHOT mati, SELECT di SQL Server juga bisa tertahan." },
    { pg: "pg_cron atau penjadwal sistem operasi", tsql: "SQL Server Agent", note: "Agent bawaan SQL Server; PostgreSQL tidak punya penjadwal bawaan." },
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
    "<code>COPY</code> menyentuh berkas di komputer server, <code>\\copy</code> di komputer psql; di SQL Server pakai bcp.",
    "Cadangan dibuat dengan pg_dump dan baru terbukti setelah dipulihkan ke database uji.",
    "Connection string berisi server, port, database, pengguna, dan pengaturan; sandi disimpan terpisah.",
    "Transaksi yang belum selesai menahan penulis lain. Cari penahannya, minta diselesaikan, dan pasang lock_timeout.",
    "SQL Server Agent: job, step, schedule. Di PostgreSQL pakai pg_cron atau penjadwal sistem operasi.",
  ],
  drills,
};
