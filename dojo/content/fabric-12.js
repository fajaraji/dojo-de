// Bagian Fabric, dibuat dari bab persiapan ujian DP-700 yang faktanya diperiksa ke dokumentasi resmi pada 28 Des 2026. Daftar halaman resminya ada di sumber.
import { drills } from "./soal/fabric-12.js";

export default {
  id: "fabric-12",
  part: "fabric",
  title: "Keamanan: siapa boleh melihat apa",
  topik: "Lapisan akses dan least privilege, Peran workspace secara rinci, Grup, peran tertinggi, dan batas workspace, Conditional Access di Microsoft Entra ID, Berbagi item dan mengelola izinnya, ReadData, ReadAll, dan izin item lainnya",
  lead: "Data TokoKita sekarang ada di lakehouse dan warehouse, dan semakin banyak orang memintanya: analis, anak magang, mitra kurir, pemilik toko. Di bab ini kamu belajar memberi masing-masing persis yang mereka butuhkan.",
  pembuka: `<p>Data TokoKita sekarang ada di lakehouse dan warehouse, dan semakin banyak orang memintanya: analis, anak magang, mitra kurir, pemilik toko. Di bab ini kamu belajar memberi masing-masing persis yang mereka butuhkan. Kita turun selapis demi selapis: dari login, peran workspace, izin item, tabel, kolom, baris, sampai berkas. Untuk setiap aturan kita tanyakan tiga hal: berlaku lewat pintu yang mana, siapa yang tidak terkena, dan apa yang terjadi kalau bertemu aturan lain.</p>`,
  minutes: 70,
  goals: [
    "Memilih peran workspace atau izin item paling kecil yang memenuhi satu permintaan.",
    "Membedakan ReadData, ReadAll, dan izin item lain serta akibatnya di SQL, Spark, dan OneLake.",
    "Menulis GRANT, DENY, REVOKE, role database, column-level security, dan row-level security di warehouse.",
    "Memilih masking function dan tahu siapa tetap melihat data asli.",
    "Membuat role OneLake security dengan saringan folder, baris, dan kolom, lalu menghitung hasil gabungan beberapa role.",
    "Menjelaskan kenapa sebuah aturan tidak berlaku di jalur baca tertentu.",
  ],
  terms: [
    { term: "least privilege", def: "Setiap orang hanya mendapat izin yang dibutuhkan untuk pekerjaannya." },
    { term: "OneLake security", def: "Aturan akses yang disimpan bersama data di OneLake dan dipatuhi mesin Fabric yang membaca data itu." },
    { term: "security group", def: "Grup pengguna di Microsoft Entra ID yang dipakai untuk mengatur akses." },
    { term: "Conditional Access", def: "Aturan di Microsoft Entra ID yang memeriksa syarat saat login, seperti perangkat, lokasi, dan MFA." },
    { term: "item permission", def: "Hak yang menempel pada satu item Fabric, terpisah dari peran workspace." },
    { term: "share", def: "Cara memberi orang akses ke satu item tanpa menjadikannya anggota workspace." },
    { term: "ReadData", def: "Izin item untuk membaca semua tabel dan view dengan T-SQL." },
    { term: "ReadAll", def: "Izin item untuk membaca berkas data lewat Spark dan API OneLake." },
    { term: "Build", def: "Izin pada semantic model untuk membuat konten baru di atasnya." },
    { term: "Reshare", def: "Izin membagikan item lagi, sebatas izin yang dipunyai sendiri." },
    { term: "SQL granular permissions", def: "Izin per objek atau kolom yang diatur dengan perintah T-SQL di Warehouse dan SQL analytics endpoint." },
    { term: "GRANT", def: "Perintah T-SQL untuk memberi izin." },
    { term: "DENY", def: "Perintah T-SQL untuk melarang; menang atas GRANT." },
    { term: "REVOKE", def: "Perintah T-SQL untuk menghapus GRANT atau DENY yang pernah diberikan." },
    { term: "object-level security", def: "Mengatur objek (tabel, view, prosedur, fungsi) mana yang boleh disentuh seseorang." },
    { term: "database role", def: "Kelompok di dalam database tempat izin diberikan sekali untuk banyak orang." },
    { term: "column-level security", def: "Membatasi kolom mana yang boleh dibaca seseorang." },
    { term: "row-level security", def: "Membatasi baris mana yang boleh dilihat seseorang." },
    { term: "predicate function", def: "Fungsi yang menentukan apakah satu baris boleh dilihat pengguna yang sedang menjalankan kueri." },
    { term: "security policy", def: "Objek T-SQL yang memasang predicate function ke tabel." },
    { term: "filter predicate", def: "Jenis pemasangan yang menyaring baris secara diam-diam dari SELECT, UPDATE, dan DELETE." },
    { term: "dynamic data masking", def: "Menyamarkan nilai di hasil kueri tanpa mengubah data yang tersimpan." },
    { term: "masking function", def: "Aturan cara sebuah kolom disamarkan: default, email, random, atau partial." },
    { term: "UNMASK", def: "Izin untuk melihat nilai asli pada kolom yang disamarkan." },
    { term: "data access role", def: "Role OneLake security yang berisi izin, data, dan anggota." },
    { term: "DefaultReader", def: "Role bawaan OneLake security yang membuka data bagi pemegang ReadAll (atau Read pada sebagian item)." },
    { term: "folder-level access", def: "Izin OneLake security atas folder tertentu beserta isinya." },
    { term: "delegated identity mode", def: "Mode SQL analytics endpoint yang memakai izin SQL dan mengambil data dengan identitas pemilik item." },
    { term: "user's identity mode", def: "Mode SQL analytics endpoint yang meneruskan identitas pengguna sehingga role OneLake security berlaku." },
  ],
  introduces: [],
  sections: [
    {
      title: "Tiga permintaan akses dalam satu pagi",
      topik: "Lapisan akses dan least privilege",
      cakup: ["1.8","1.9"],
      isi: [
        `<p>Baru pukul sembilan, sudah ada tiga pesan untukmu.</p>
<ul>
<li>Dimas: “Aku cuma perlu baca angka penjualan untuk laporanku.”</li>
<li>Bayu: “Ada anak magang baru, namanya Nadia. Dia cuma boleh lihat tabel produk.”</li>
<li>Bu Ratna: “Kurir mitra kita di Bandung mau cek pesanan. Jangan sampai dia lihat kota lain.”</li>
</ul>
<p>Cara paling cepat: masukkan ketiganya ke workspace dengan peran Contributor. Selesai dalam satu menit. Tapi coba pikirkan akibatnya. Nadia bisa menghapus pipeline. Kurir bisa membuka alamat semua pelanggan. Dimas bisa tidak sengaja menimpa tabel.</p>
<p>Jadi urutannya dibalik. Tanya dulu “apa yang benar-benar perlu ia lakukan?”, baru beri persis itu. Kebiasaan ini namanya <dfn>least privilege</dfn>: setiap orang hanya mendapat izin yang ia butuhkan untuk pekerjaannya, tidak lebih.</p>
<h3>Empat pintu yang berurutan</h3>
<p>Di Fabric, hak akses disusun bertingkat. Bacanya seperti masuk gedung kantor: pintu depan, lantai, ruangan, lalu laci.</p>
<ol class="alur"><li>Tenant</li><li>Workspace</li><li>Item</li><li>Data di dalam item</li></ol>
<div class="tw"><table class="t"><thead><tr><th>Tingkat</th><th>Pertanyaan yang dijawab</th><th>Contoh di TokoKita</th></tr></thead><tbody>
<tr><td>Tenant (seluruh organisasi)</td><td>Boleh masuk dengan akunmu atau tidak, dan apa yang diizinkan untuk seluruh organisasi.</td><td>Bayu mewajibkan verifikasi dua langkah saat login.</td></tr>
<tr><td>Workspace</td><td>Boleh melakukan apa pada semua item di satu workspace.</td><td>Kamu menjadi Contributor di TokoKita-Dev.</td></tr>
<tr><td>Item</td><td>Boleh membuka satu item tertentu, tanpa melihat tetangganya.</td><td>Staf keuangan hanya mendapat warehouse wh_gold.</td></tr>
<tr><td>Data di dalam item</td><td>Boleh melihat tabel, kolom, baris, atau folder yang mana.</td><td>Kurir Bandung hanya melihat baris kota Bandung.</td></tr>
</tbody></table></div>
<p>Tingkat paling bawah punya dua tempat untuk menulis aturan. Yang pertama perintah T-SQL di Warehouse dan SQL analytics endpoint. Yang kedua <dfn>OneLake security</dfn>, yaitu aturan akses yang disimpan bersama datanya di OneLake dan dipatuhi mesin-mesin Fabric yang membaca data itu. Dua tempat ini tidak sama jangkauannya, dan di situlah banyak soal ujian menjebak.</p>
<h3>Pilih alat dari kalimat permintaannya</h3>
<div class="tw"><table class="t"><thead><tr><th>Kalau permintaannya begini</th><th>Mulai dari sini</th></tr></thead><tbody>
<tr><td>Orang ini ikut mengerjakan semua isi workspace.</td><td>Peran workspace.</td></tr>
<tr><td>Orang ini hanya butuh satu lakehouse atau satu warehouse.</td><td>Bagikan item itu saja.</td></tr>
<tr><td>Ia hanya boleh tabel, kolom, atau baris tertentu lewat SQL.</td><td>Perintah T-SQL.</td></tr>
<tr><td>Aturannya harus ikut berlaku di notebook Spark juga.</td><td>OneLake security.</td></tr>
<tr><td>Ia boleh melihat baris, tapi isi kolom tertentu harus tersamar.</td><td>Penyamaran kolom di T-SQL.</td></tr>
<tr><td>Login hanya boleh dari perangkat atau lokasi tertentu.</td><td>Aturan login di Microsoft Entra ID.</td></tr>
</tbody></table></div>
<p>Satu per satu baris tabel itu akan kita bongkar. Untuk setiap aturan, biasakan menanyakan tiga hal: <b>berlaku lewat pintu yang mana</b>, <b>siapa yang tidak terkena</b>, dan <b>apa yang terjadi kalau bertemu aturan lain</b>.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Di soal, cari kata yang menunjukkan luasnya. “All items in the workspace” mengarah ke peran workspace. “Only LH1” mengarah ke berbagi item. “Only specific rows, columns, or folders” mengarah ke aturan data. “Least privilege” artinya: di antara pilihan yang cukup, ambil yang paling kecil.</p></aside>
<details class="lanjut"><summary>Siapa saja dan data apa yang dipakai di bagian Fabric</summary>
<p>TokoKita di bagian ini menjual kopi, teh, dan bahan minuman. Datanya sengaja kecil supaya setiap angka bisa kamu hitung sendiri, jadi berbeda dengan database TokoKita yang kamu query di bab-bab SQL. Kode di bagian ini dibaca, bukan dijalankan di halaman, karena butuh Fabric.</p>
<ul><li><b>Bu Ratna</b>: pemilik toko, bertanya soal angka penjualan.</li><li><b>Dimas</b>: analis yang membuat laporan.</li><li><b>Sinta</b>: mengurus aplikasi toko dan databasenya.</li><li><b>Bayu</b>: admin Fabric di kantor.</li></ul>
<div class="tw"><table class="t"><tr><th>order_id</th><th>customer_id</th><th>order_date</th><th>status</th><th class="num">total_amount</th></tr>
<tr><td>1001</td><td>C01</td><td>2026-11-02</td><td>paid</td><td class="num">170.000</td></tr><tr><td>1002</td><td>C02</td><td>2026-11-02</td><td>paid</td><td class="num">30.000</td></tr><tr><td>1003</td><td>C01</td><td>2026-11-03</td><td>cancelled</td><td class="num">45.000</td></tr><tr><td>1004</td><td>C03</td><td>2026-11-03</td><td>paid</td><td class="num">255.000</td></tr><tr><td>1005</td><td>C02</td><td>2026-11-03</td><td>pending</td><td class="num">85.000</td></tr></table></div>
<p>Pelanggan: C01 Andi (Bandung), C02 Budi (Surabaya), C03 Citra (Medan). Produk: K01 Kopi Gayo 85.000, K02 Teh Melati 30.000, K03 Gula Aren 45.000.</p></details>`,
      ],
      cek: { q: "Staf keuangan perlu menjalankan kueri ke satu warehouse, dan tidak perlu tahu apa pun tentang item lain. Langkah mana yang paling sesuai least privilege?", opsi: [
        { t: "Memberinya peran Viewer di workspace, karena Viewer hanya bisa membaca dan tidak mengubah apa pun.", kenapa: "Viewer memang tidak mengubah apa pun, tapi ia melihat semua item di workspace. Yang diminta hanya satu warehouse." },
        { t: "Membagikan warehouse itu saja kepadanya, dengan izin baca sebatas yang ia butuhkan.", benar: true, kenapa: "Betul. Akses berhenti di satu item, dan izin tambahannya bisa dipilih sekecil mungkin." },
        { t: "Memberinya peran Contributor, supaya ia tidak perlu meminta izin tambahan lagi nanti.", kenapa: "Nyaman untuk hari ini, tapi ia jadi bisa mengubah dan menghapus item. Itu kebalikan dari least privilege." },
      ] },
      latihan: ["fabric-12-01"],
    },
    {
      title: "Kenapa Nadia bisa menghapus pipeline?",
      topik: "Peran workspace secara rinci",
      cakup: ["1.8"],
      isi: [
        `<p>Jam dua siang, pipeline harian hilang. Nadia kaget: ia mengira tombol <b>Delete</b> hanya menghapus tampilan miliknya. Setelah dicek, Nadia tercatat sebagai Contributor.</p>
<p>Kamu sudah kenal empat peran workspace dari <a href="#fabric-01">Bab 2</a>: Admin, Member, Contributor, dan Viewer. Sekarang kita lihat batasnya satu per satu, karena soal ujian senang menanyakan garis tipis di antara mereka.</p>
<p>Cara mengingatnya, tiap peran menambah satu jenis kuasa. Viewer <b>melihat</b>. Contributor <b>mengerjakan</b>. Member <b>mengajak orang</b>. Admin <b>mengurus rumahnya</b>.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang ingin dilakukan</th><th>Admin</th><th>Member</th><th>Contributor</th><th>Viewer</th></tr></thead><tbody>
<tr><td>Mengubah atau menghapus workspace</td><td>Ya</td><td>Tidak</td><td>Tidak</td><td>Tidak</td></tr>
<tr><td>Menambah atau mengeluarkan siapa pun, termasuk Admin lain</td><td>Ya</td><td>Tidak</td><td>Tidak</td><td>Tidak</td></tr>
<tr><td>Menambah orang dengan peran Member atau di bawahnya</td><td>Ya</td><td>Ya</td><td>Tidak</td><td>Tidak</td></tr>
<tr><td>Mengizinkan orang lain membagikan item lagi</td><td>Ya</td><td>Ya</td><td>Tidak</td><td>Tidak</td></tr>
<tr><td>Membuat identitas otomatis milik workspace</td><td>Ya</td><td>Tidak</td><td>Tidak</td><td>Tidak</td></tr>
<tr><td>Menghubungkan workspace ke Git, layanan penyimpan riwayat perubahan kode</td><td>Ya</td><td>Tidak</td><td>Tidak</td><td>Tidak</td></tr>
<tr><td>Membuat, mengubah, dan menghapus item seperti notebook, pipeline, lakehouse, warehouse</td><td>Ya</td><td>Ya</td><td>Ya</td><td>Tidak</td></tr>
<tr><td>Menulis atau menghapus data dan shortcut di lakehouse atau warehouse</td><td>Ya</td><td>Ya</td><td>Ya</td><td>Tidak</td></tr>
<tr><td>Menjalankan atau membatalkan notebook, Spark job definition, dan pipeline</td><td>Ya</td><td>Ya</td><td>Ya</td><td>Tidak</td></tr>
<tr><td>Membaca data lakehouse dan warehouse lewat Spark, OneLake, atau penjelajah lakehouse</td><td>Ya</td><td>Ya</td><td>Ya</td><td>Tidak</td></tr>
<tr><td>Membaca data lakehouse dan warehouse dengan T-SQL</td><td>Ya</td><td>Ya</td><td>Ya</td><td>Ya</td></tr>
<tr><td>Membuka isi pipeline, notebook, dan melihat hasil jalannya</td><td>Ya</td><td>Ya</td><td>Ya</td><td>Ya</td></tr>
</tbody></table></div>
<p>Perhatikan dua baris soal membaca data. Viewer bisa membaca tabel lewat SQL, tapi tidak lewat Spark. Jadi Viewer yang menjalankan <code>SELECT</code> di SQL analytics endpoint melihat hasilnya, sedangkan Viewer yang membuka berkas lewat program ditolak. Itu bawaannya. Kalau Viewer memang perlu membaca di OneLake, izinnya harus ditambah terpisah: lewat role OneLake security, atau lewat izin ReadAll saat item itu dibagikan kepadanya (dibahas di section izin item dan OneLake security).</p>
<h3>Cara memberikannya</h3>
<p>Buka halaman workspace, pilih <b>Manage access</b>, lalu <b>Add people or groups</b>. Tombolnya hanya muncul untuk Admin dan Member. Kalau kamu Member, pilihan perannya cuma Member, Contributor, atau Viewer. Contributor dan Viewer hanya bisa membagikan item kalau pemiliknya memberi mereka hak membagikan ulang item tersebut.</p>
<aside class="jebak">Kesalahan umum: memberi Admin kepada orang yang hanya perlu menambah rekan. Itu cukup Member. Admin juga bisa menghapus seluruh workspace.</aside>
<aside class="soal"><p><b>Di soal ujian.</b> Cari kemampuan paling tinggi yang diminta soal, lalu pilih peran paling rendah yang punya kemampuan itu. Hanya baca lewat SQL: Viewer. Membuat dan menjalankan item: Contributor. Menambah orang: Member. Mengeluarkan Admin, menghapus workspace, atau menghubungkan Git: Admin.</p></aside>`,
      ],
      cek: { q: "Dimas perlu membuat notebook dan menambah rekan barunya sebagai Contributor. Ia tidak boleh menghapus workspace. Peran terkecil yang cukup apa?", opsi: [
        { t: "Contributor, karena peran ini sudah bisa membuat notebook dan menjalankannya setiap hari.", kenapa: "Bagian notebook beres, tapi Contributor tidak bisa menambah siapa pun ke workspace." },
        { t: "Admin, karena hanya Admin yang boleh menambah orang baru dengan peran apa pun.", kenapa: "Member juga boleh menambah orang, asal perannya Member ke bawah. Admin terlalu besar dan bisa menghapus workspace." },
        { t: "Member, karena ia bisa membuat item dan menambah orang dengan peran Contributor.", benar: true, kenapa: "Betul. Kedua kebutuhan terpenuhi, dan menghapus workspace tetap di tangan Admin." },
      ] },
      latihan: ["fabric-12-02"],
    },
    {
      title: "Sudah dijadikan Viewer, kok masih bisa menghapus?",
      topik: "Grup, peran tertinggi, dan batas workspace",
      cakup: ["1.8"],
      isi: [
        `<p>Setelah insiden pipeline, kamu mengubah peran Nadia menjadi Viewer. Besoknya ia masih bisa menghapus item. Kamu cek lagi: namanya juga anggota grup Tim Data, dan grup itu diberi peran Contributor.</p>
<p>Aturannya sederhana. Kalau seseorang mendapat peran dari beberapa jalan, yang berlaku adalah peran <b>tertinggi</b>. Jadi tulis dulu semua jalannya:</p>
<div class="tw"><table class="t"><thead><tr><th>Jalan Nadia</th><th>Peran</th></tr></thead><tbody>
<tr><td>Ditambahkan langsung sebagai orang</td><td>Viewer</td></tr>
<tr><td>Anggota grup Magang</td><td>Viewer</td></tr>
<tr><td>Anggota grup Tim Data</td><td>Contributor</td></tr>
<tr><td><b>Yang berlaku</b></td><td><b>Contributor</b></td></tr>
</tbody></table></div>
<p>Obatnya bukan menambah Viewer lagi, tapi mengeluarkan Nadia dari grup Tim Data. Kalau grup itu berada di dalam grup lain yang punya peran, anggota di dalamnya juga ikut mendapat peran tersebut.</p>
<h3>Siapa saja yang bisa diberi peran</h3>
<p>Grup pengguna di Microsoft Entra ID yang dipakai untuk mengatur akses disebut <dfn>security group</dfn>. Microsoft menyarankan peran diberikan ke security group. Akibatnya enak: orang baru cukup dimasukkan ke grup, dan pengaturan workspace tidak perlu disentuh.</p>
<ul>
<li>Perorangan.</li>
<li>Security group, termasuk yang punya alamat email (mail-enabled security group).</li>
<li>Microsoft 365 group, yaitu grup kerja bersama di layanan Office.</li>
<li>Distribution list, yaitu daftar alamat email.</li>
<li>Service principal, yaitu identitas untuk aplikasi atau skrip. Ia mendapat hak yang sama seperti orang untuk pekerjaan lewat API (cara program memerintah Fabric tanpa membuka layar).</li>
</ul>
<p>Contoh TokoKita: grup <code>sg-tokokita-engineer</code> menjadi Contributor di TokoKita-Dev, sedangkan <code>sg-tokokita-analis</code> menjadi Viewer di TokoKita-Prod.</p>
<h3>Angka dan aturan yang sering terlupa</h3>
<ul>
<li>Orang yang membuat workspace otomatis menjadi Admin.</li>
<li>Satu workspace menampung paling banyak <b>1.000 pengguna atau grup</b> di semua perannya. Satu grup dihitung satu, walaupun anggotanya ribuan. Tamu dari luar organisasi ikut dihitung.</li>
<li>Perubahan akses, baik menambah maupun mengeluarkan, baru berlaku saat orang itu <b>login berikutnya</b> ke Fabric.</li>
<li>Menghubungkan workspace ke Git (penyimpan riwayat perubahan kode) hanya bisa dilakukan Admin.</li>
</ul>
<p>Jadi kalau kamu baru mengeluarkan Nadia dari daftar tapi ia masih membuka halaman lama, minta ia keluar lalu login lagi sebelum menyimpulkan aturannya gagal.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Kalau soal menyebut pengguna ada di beberapa grup, jangan cari yang paling ketat. Cari yang paling tinggi. Kalau soal menyebut “a group with 3,000 users” ditambah ke workspace, batas 1.000 menghitung grupnya sebagai satu entri.</p></aside>`,
      ],
      cek: { q: "Workspace TokoKita-Prod sudah berisi 1.000 entri di daftar aksesnya. Satu grup dengan 40 orang perlu mendapat Viewer. Apa yang terjadi?", opsi: [
        { t: "Grup itu bisa ditambahkan, karena batas 1.000 hanya berlaku untuk orang yang ditambahkan satu per satu.", kenapa: "Grup juga dihitung. Yang tidak dihitung adalah jumlah anggota di dalam grup." },
        { t: "Penambahan ditolak dengan pesan galat, karena daftar itu sudah mencapai batas entri.", benar: true, kenapa: "Betul. Batasnya 1.000 pengguna atau grup, jadi grup itu entri ke-1.001." },
        { t: "Penambahan berhasil, tapi hanya sebagian anggota grup yang mendapat akses ke workspace.", kenapa: "Tidak ada akses sebagian. Sebuah entri diterima atau ditolak seluruhnya." },
      ] },
      latihan: ["fabric-12-05"],
    },
    {
      title: "Aturan yang bekerja sebelum peran dilihat",
      topik: "Conditional Access di Microsoft Entra ID",
      cakup: ["1.8"],
      isi: [
        `<p>Bayu gelisah. Akun Dimas punya peran yang tepat, tapi laptop pribadinya sering dibawa ke warung kopi. “Kalau kata sandinya bocor, apakah peran Viewer menolong?” Tidak. Siapa pun yang memegang akun itu mendapat hak Dimas.</p>
<p>Yang Bayu butuhkan adalah pemeriksaan <b>saat login</b>: dari mana, pakai perangkat apa, dan sudah dibuktikan dengan cara kedua atau belum. Fitur untuk ini ada di Microsoft Entra ID dan namanya <dfn>Conditional Access</dfn>. Setiap permintaan ke Fabric diperiksa identitasnya lewat Entra ID, lalu aturan Conditional Access ikut menentukan boleh atau tidak.</p>
<p>Contoh aturan yang umum:</p>
<ul>
<li>Wajib <b>MFA</b> (multifactor authentication), yaitu bukti kedua selain kata sandi, misalnya persetujuan di ponsel.</li>
<li>Hanya perangkat yang terdaftar di Intune (layanan Microsoft untuk mengelola perangkat kantor) yang boleh masuk.</li>
<li>Lokasi atau rentang alamat IP dibatasi.</li>
</ul>
<h3>Bedanya dengan peran workspace</h3>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Conditional Access</th><th>Peran workspace</th></tr></thead><tbody>
<tr><td>Pertanyaan yang dijawab</td><td>Boleh masuk dalam keadaan ini atau tidak?</td><td>Setelah masuk, boleh berbuat apa di workspace ini?</td></tr>
<tr><td>Bahan pertimbangan</td><td>Siapa, perangkat, lokasi, MFA.</td><td>Daftar Admin, Member, Contributor, Viewer.</td></tr>
<tr><td>Diatur di</td><td>Microsoft Entra admin center.</td><td><b>Manage access</b> di workspace.</td></tr>
<tr><td>Contoh</td><td>Dimas login dari laptop yang tidak terdaftar, lalu ditolak.</td><td>Dimas sudah login, tapi tombol membuat notebook tidak ada.</td></tr>
</tbody></table></div>
<p>Dua aturan ini saling melengkapi. Dimas harus lolos pemeriksaan login <b>dan</b> punya peran yang sesuai.</p>
<h3>Cara memasangnya</h3>
<ol>
<li>Masuk ke Microsoft Entra admin center dengan peran minimal Conditional Access Administrator.</li>
<li>Buka <b>Entra ID</b>, <b>Conditional Access</b>, <b>Policies</b>, lalu <b>New policy</b>.</li>
<li>Pilih orang yang terkena dan syaratnya.</li>
<li>Di <b>Target resources</b>, pilih lima layanan: Power BI Service, Azure Data Explorer, Azure SQL Database, Azure Storage, dan Azure Cosmos DB.</li>
<li>Pilih <b>Create</b>.</li>
</ol>
<p>Lima layanan itu penting karena Fabric memakai semuanya di belakang layar. Microsoft menyarankan <b>satu kebijakan bersama</b> untuk kelimanya, supaya tidak muncul permintaan login yang tidak terduga. Kebijakan yang terlalu ketat, misalnya memblokir semua aplikasi selain Power BI, bisa membuat fitur seperti dataflow berhenti bekerja. Kalau sudah punya kebijakan untuk Power BI, tambahkan empat layanan lainnya ke sana. Satu catatan: Fabric tidak mendukung pengaturan Conditional Access yang bernama continuous access evaluation (pemeriksaan ulang di tengah sesi).</p>
<aside class="soal"><p><b>Di soal ujian.</b> Kata seperti “only from compliant devices”, “from the corporate network”, atau “require multifactor authentication” menunjuk Conditional Access. Peran workspace dan izin data tidak bisa memeriksa perangkat atau lokasi.</p></aside>`,
      ],
      cek: { q: "Bayu ingin akses Fabric ditolak kalau login tidak memakai MFA, berapa pun peran orangnya. Di mana ia mengaturnya?", opsi: [
        { t: "Di Manage access setiap workspace, dengan menurunkan peran orang yang belum memakai MFA.", kenapa: "Peran workspace tidak tahu apa pun tentang MFA. Menurunkan peran tidak memeriksa cara orang login." },
        { t: "Di OneLake security setiap lakehouse, dengan role yang hanya berisi pengguna yang sudah memakai MFA.", kenapa: "OneLake security mengatur data yang dibuka, bukan cara login." },
        { t: "Di Microsoft Entra ID, dengan kebijakan Conditional Access yang menyasar layanan pendukung Fabric.", benar: true, kenapa: "Betul. Syarat saat login diperiksa Entra ID sebelum peran dan izin data dilihat." },
      ] },
      latihan: ["fabric-12-06"],
    },
    {
      title: "Satu tautan yang tidak membuka apa pun",
      topik: "Berbagi item dan mengelola izinnya",
      cakup: ["1.9"],
      isi: [
        `<p>Bu Ratna meneruskan tautan lakehouse ke staf keuangan. Balasannya: “Aku klik, tapi ditolak.” Padahal tautannya benar.</p>
<p>Tautan itu bertipe “untuk orang yang sudah punya akses”. Ia hanya alamat. Ia tidak memberi hak apa pun.</p>
<p>Kalau mau memberi akses ke satu item tanpa membuka workspace, pakai tombol <b>Share</b> di item itu. Hak yang menempel pada satu item disebut <dfn>item permission</dfn>, dan cara memberikannya disebut <dfn>share</dfn>. Penerima tidak menjadi anggota workspace dan tidak melihat item lain.</p>
<h3>Tiga jenis tautan</h3>
<div class="tw"><table class="t"><thead><tr><th>Jenis tautan</th><th>Siapa yang bisa memakainya</th><th>Memberi akses baru?</th></tr></thead><tbody>
<tr><td><b>People in your organization</b></td><td>Orang di organisasimu. Tidak jalan untuk tamu atau orang luar. Admin organisasi bisa mematikannya.</td><td>Ya, minimal Read.</td></tr>
<tr><td><b>People with existing access</b></td><td>Orang yang memang sudah punya akses.</td><td>Tidak.</td></tr>
<tr><td><b>Specific people</b></td><td>Orang atau grup yang kamu sebut, termasuk tamu yang sudah terdaftar di Entra ID organisasimu.</td><td>Ya, minimal Read.</td></tr>
</tbody></table></div>
<p>Orang luar yang belum menjadi tamu di Entra ID tidak bisa dibagi. Untuk dua jenis tautan yang memberi akses, izin <b>Read</b> selalu ikut. Read membuat penerima bisa menemukan dan membuka item. Belum tentu bisa membaca datanya.</p>
<p>Untuk akun layanan atau kasus yang tidak cocok dengan tautan, ada jalan kedua: beri izin langsung lewat <b>Manage permissions</b>, tab <b>Direct access</b>, lalu <b>Add user</b>.</p>
<h3>Melihat dan mencabut</h3>
<p>Di <b>Manage permissions</b> kamu melihat siapa punya akses, mengubah atau menghapus tautan, dan mencabut izin langsung. Tapi ada satu baris yang tidak bisa disentuh.</p>
<p>Coba ikuti: Dimas adalah Viewer di workspace, dan ia juga dikirimi share. Kamu membuka Manage permissions lalu ingin mencabut semua hak Dimas. Izin yang datang dari share bisa dicabut. Izin yang <b>diwarisi dari peran workspace</b> tidak bisa diubah atau dihapus di halaman itu. Cabut di <b>Manage access</b> workspace.</p>
<div class="tw"><table class="t"><thead><tr><th>Asal izin Dimas</th><th>Dicabut di mana</th></tr></thead><tbody>
<tr><td>Share langsung atau tautan</td><td>Manage permissions pada item.</td></tr>
<tr><td>Peran workspace</td><td>Manage access pada workspace.</td></tr>
</tbody></table></div>
<p>Pencabutan lewat Manage permissions bisa butuh <b>sampai dua jam</b> kalau orangnya sedang login. Kalau ia tidak sedang login, izinnya dinilai ulang saat login berikutnya.</p>
<aside class="jebak">Kesalahan umum: mengira semua akses bisa diurus dari halaman item. Kalau orang itu punya peran workspace, mencabut share tidak menutup apa pun.</aside>
<aside class="soal"><p><b>Di soal ujian.</b> “Without granting access to the workspace” mengarah ke share item. “Link must not give new permissions” mengarah ke People with existing access. “Cannot remove the permission in Manage permissions” hampir selalu berarti izinnya berasal dari peran workspace.</p></aside>`,
      ],
      cek: { q: "Staf keuangan adalah Viewer di workspace dan juga menerima share satu warehouse. Kamu mencabut share-nya, tapi ia masih bisa membaca warehouse itu. Kenapa?", opsi: [
        { t: "Karena perannya sebagai Viewer memberi hak baca sendiri, dan hak itu tidak bisa dicabut dari halaman item.", benar: true, kenapa: "Betul. Untuk menutupnya, ubah atau hapus perannya di Manage access workspace." },
        { t: "Karena share yang sudah diterima tidak pernah bisa dicabut, dan hanya bisa diganti tautan baru.", kenapa: "Share bisa dicabut di Manage permissions. Yang tidak bisa dicabut di sana adalah hak warisan peran." },
        { t: "Karena tautan jenis People with existing access selalu memberi hak baca permanen kepada penerimanya.", kenapa: "Tautan jenis itu tidak memberi hak apa pun." },
      ] },
      latihan: ["fabric-12-07"],
    },
    {
      title: "Bisa query, tapi notebook-nya ditolak",
      topik: "ReadData, ReadAll, dan izin item lainnya",
      cakup: ["1.9"],
      isi: [
        `<p>Dimas menerima share lakehouse <code>lh_silver</code>. Kueri SQL-nya lancar. Lalu ia membuka notebook dan membaca tabel yang sama: ditolak. “Kan aku sudah punya akses baca?”</p>
<p>Ia punya akses baca lewat <b>SQL</b>. Membaca lewat Spark adalah izin yang lain. Dua pintu, dua kunci.</p>
<p>Kunci untuk pintu SQL namanya <dfn>ReadData</dfn>: membaca semua tabel dan view dengan T-SQL. Kunci untuk pintu Spark namanya <dfn>ReadAll</dfn>: membaca berkas data lewat Spark dan API OneLake. Keduanya terpisah dan tidak saling mencakup.</p>
<h3>Nama di layar berbeda dari nama izinnya</h3>
<div class="tw"><table class="t"><thead><tr><th>Pilihan di dialog lakehouse</th><th>Yang bisa dilakukan penerima</th></tr></thead><tbody>
<tr><td>Tanpa pilihan tambahan (Read)</td><td>Membuka lakehouse dan terhubung ke SQL analytics endpoint.</td></tr>
<tr><td><b>Read all with SQL analytics endpoint</b></td><td>Izin ReadData: membaca semua tabel dengan T-SQL lewat endpoint.</td></tr>
<tr><td><b>Read all with Apache Spark</b></td><td>Izin ReadAll: membaca data lewat Spark, API OneLake, dan penjelajah lakehouse.</td></tr>
<tr><td><b>SubscribeOneLakeEvents</b></td><td>Berlangganan event (pemberitahuan perubahan) dari OneLake untuk lakehouse itu.</td></tr>
<tr><td><b>Execute Apache Spark</b></td><td>Menjalankan job Spark di lakehouse lewat endpoint Livy (pintu untuk mengirim job dari program).</td></tr>
</tbody></table></div>
<div class="tw"><table class="t"><thead><tr><th>Pilihan di dialog warehouse</th><th>Yang bisa dilakukan penerima</th></tr></thead><tbody>
<tr><td>Tanpa pilihan tambahan (Read)</td><td>Hanya terhubung. Belum bisa membaca tabel, view, atau menjalankan prosedur sampai diberi izin T-SQL per objek.</td></tr>
<tr><td><b>Read all data using SQL</b></td><td>ReadData: membaca semua tabel dan view, hanya-baca. Ia bisa menulis kueri di editor, tapi belum bisa menyimpannya.</td></tr>
<tr><td><b>Read all data using Apache Spark</b></td><td>ReadAll: membaca berkas warehouse di OneLake dari notebook lewat alamat ABFS-nya.</td></tr>
<tr><td><b>Subscribe to events</b></td><td>Berlangganan event dari OneLake untuk warehouse itu.</td></tr>
</tbody></table></div>
<p>Untuk sementara, izin berlangganan event ikut diberikan bersama izin Read all Apache Spark. Orang yang hanya punya ReadData memakai alamat SQL analytics endpoint, bukan halaman lakehouse. Kalau ia perlu keduanya, beri kedua pilihan.</p>
<h3>Izin lain yang muncul di item tertentu</h3>
<div class="tw"><table class="t"><thead><tr><th>Izin</th><th>Artinya</th></tr></thead><tbody>
<tr><td><dfn>Build</dfn></td><td>Pada semantic model: membuat konten baru di atasnya, misalnya report.</td></tr>
<tr><td>Execute</td><td>Menjalankan atau membatalkan item.</td></tr>
<tr><td>Edit</td><td>Mengubah item atau isinya.</td></tr>
<tr><td>Share, disebut juga <dfn>Reshare</dfn></td><td>Membagikan item lagi, sebatas izin yang kamu punya sendiri.</td></tr>
</tbody></table></div>
<p>Contoh Reshare: kamu memberi Sinta Read, Edit, dan Share. Sinta boleh meneruskan paling banyak tiga itu. Ia tidak bisa membuat izin baru yang tidak ia punya.</p>
<h3>Tiga aturan yang ikut menempel</h3>
<ul>
<li>Share lakehouse hanya memberi hak <b>baca</b>. Hak menulis datang dari peran Contributor ke atas, atau dari OneLake security dengan izin tulis.</li>
<li>Admin dan Member bisa membagikan. Contributor dan Viewer hanya kalau punya Reshare.</li>
<li>Perubahan izin bisa butuh sampai dua jam.</li>
</ul>
<aside class="soal"><p><b>Di soal ujian.</b> Hafalkan pasangannya: SQL berarti ReadData, Apache Spark berarti ReadAll. Kalau soal bilang pengguna sudah bisa T-SQL tapi notebook-nya gagal, yang kurang ReadAll. Kalau bilang hanya perlu satu tabel, jangan beri ReadData, karena itu membuka semuanya.</p></aside>`,
      ],
      cek: { q: "Sinta perlu membaca berkas Parquet lh_silver dari notebook. Ia bukan anggota workspace. Pilihan share mana yang membuka jalan itu?", opsi: [
        { t: "Read all with SQL analytics endpoint, karena izin ini sudah mencakup semua tabel yang ada di lakehouse.", kenapa: "Cakupannya memang semua tabel, tapi hanya lewat pintu T-SQL. Notebook memakai pintu lain." },
        { t: "Read all with Apache Spark, karena pilihan ini memberi ReadAll untuk Spark dan API OneLake.", benar: true, kenapa: "Betul. ReadAll yang membuka pembacaan berkas lewat Spark." },
        { t: "Hanya Read tanpa pilihan lain, karena Read sudah cukup untuk membuka dan melihat isi lakehouse.", kenapa: "Read membuat item bisa ditemukan dan dibuka. Belum memberi hak membaca datanya." },
      ] },
      latihan: ["fabric-12-09"],
    },
    {
      title: "Pemilik warehouse pindah tim, penerima share ikut macet",
      topik: "Izin bawaan warehouse dan cara share bekerja",
      cakup: ["1.9"],
      isi: [
        `<p>Rekanmu, pembuat <code>wh_gold</code>, pindah tim dan dikeluarkan dari workspace. Keesokan paginya staf keuangan yang menerima share mengeluh: kuerinya gagal, padahal tidak ada yang mengubah share-nya.</p>
<p>Penerima share warehouse tidak membaca data dengan identitasnya sendiri sampai ke penyimpanan. Ia mengakses memakai <b>identitas pemilik item</b> (cara ini disebut delegated, sama seperti istilah delegated di <a href="#fabric-08">Bab 9</a>). Kalau pemiliknya kehilangan akses, penerima share ikut kehilangan. Jadi pastikan pemilik warehouse tidak dikeluarkan dari workspace.</p>
<h3>Izin yang sudah ada tanpa share</h3>
<p>Ini tabel yang sering mengejutkan orang. Peran workspace sudah membawa izin warehouse:</p>
<div class="tw"><table class="t"><thead><tr><th>Izin</th><th>Dipunyai secara bawaan oleh</th><th>Bisa diberikan lewat share?</th></tr></thead><tbody>
<tr><td>Read (terhubung)</td><td>Admin, Member, Contributor, Viewer</td><td>Bisa</td></tr>
<tr><td>ReadData</td><td>Admin, Member, Contributor, Viewer</td><td>Bisa</td></tr>
<tr><td>ReadAll</td><td>Admin, Member, Contributor</td><td>Bisa</td></tr>
<tr><td>Write (menulis)</td><td>Admin, Member, Contributor</td><td>Tidak</td></tr>
<tr><td>Monitor</td><td>Admin, Member, Contributor</td><td>Tidak bisa diberikan sendirian</td></tr>
<tr><td>Audit</td><td>Admin</td><td>Tidak bisa diberikan sendirian</td></tr>
<tr><td>Reshare</td><td>Admin, Member</td><td>Tidak bisa diberikan sendirian</td></tr>
<tr><td>Restore</td><td>Admin</td><td>Tidak</td></tr>
</tbody></table></div>
<p>Monitor membolehkan seseorang melihat kueri, sesi, dan koneksi lewat tampilan sistem, untuk mencari penyebab lambat. Audit membolehkan menyalakan, mengatur, dan membaca catatan aktivitas T-SQL di warehouse. Restore hanya untuk Admin.</p>
<p>Perhatikan baris ReadData: <b>Viewer sudah punya ReadData</b>. Akibatnya, Viewer bisa membaca semua tabel. Kalau Nadia hanya boleh satu tabel, jangan jadikan ia Viewer. Share warehouse tanpa pilihan tambahan, lalu beri izin per objek.</p>
<h3>Batasan share warehouse</h3>
<ul>
<li>Hanya Admin dan Member yang bisa membagikan.</li>
<li>Penerima share tidak bisa membagikan lagi.</li>
<li>Share hanya lewat layar, bukan lewat program.</li>
<li>Share <b>langsung ke service principal tidak didukung</b>.</li>
<li>Penerima hanya mendapat warehouse itu, bukan item lain.</li>
<li>Perubahan bisa butuh sampai dua jam. Login ulang supaya terbaca di SQL analytics endpoint.</li>
</ul>
<h3>Kalau ada laporan di atasnya</h3>
<p>Membagikan laporan tidak selalu cukup. Cara laporan membaca data menentukan izin tambahannya: DirectQuery dan Direct Lake butuh ReadData atau izin per tabel/view di warehouse, sedangkan Import tidak butuh izin tambahan karena datanya sudah disalin ke model.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Kalau soal menyebut skrip otomatis (service principal) harus membaca warehouse, share langsung bukan jawabannya. Pakai peran workspace atau jalan lain yang tidak bergantung pada share.</p></aside>`,
      ],
      cek: { q: "Nadia diberi peran Viewer, padahal ia hanya boleh melihat tabel products di wh_gold. Ternyata ia bisa membaca semua tabel. Kenapa?", opsi: [
        { t: "Karena Viewer secara bawaan punya ReadData pada warehouse, yang membuka semua tabel dan view.", benar: true, kenapa: "Betul. Untuk membatasinya, keluarkan perannya dan pakai share tanpa izin tambahan plus GRANT." },
        { t: "Karena Viewer secara bawaan punya ReadAll pada warehouse, yang membuka berkas lewat Spark.", kenapa: "ReadAll tidak dimiliki Viewer secara bawaan. Yang dimiliki Viewer adalah ReadData." },
        { t: "Karena setiap penerima peran workspace juga mendapat izin Reshare yang membuka semua objek.", kenapa: "Reshare bawaan hanya untuk Admin dan Member, dan Reshare soal membagikan, bukan membaca tabel." },
      ] },
      latihan: ["fabric-12-11"],
    },
    {
      title: "Nadia boleh satu tabel saja",
      topik: "GRANT, DENY, REVOKE dan object-level security",
      cakup: ["1.10"],
      isi: [
        `<p>Kamu sudah membagikan <code>wh_gold</code> ke Nadia tanpa pilihan tambahan. Ia bisa terhubung, tapi setiap kueri ditolak. Bagus. Sekarang buka tepat satu tabel.</p>
<p>Caranya pakai perintah T-SQL. Izin yang diatur dengan perintah seperti ini, per objek atau per kolom, di Warehouse dan SQL analytics endpoint, disebut <dfn>SQL granular permissions</dfn>. Perintahnya tiga:</p>
<ul>
<li><dfn>GRANT</dfn> memberi izin.</li>
<li><dfn>DENY</dfn> melarang. Kalau satu orang mendapat GRANT dari satu tempat dan DENY dari tempat lain untuk izin yang sama, DENY yang menang. Satu pengecualian yang perlu kamu tahu: DENY untuk seluruh tabel kalah dari GRANT pada kolom tertentu di tabel itu. Contoh: Dimas di-DENY atas <code>dbo.customers</code>, lalu <b>sesudahnya</b> di-GRANT kolom <code>name</code>. Ia tetap bisa membaca <code>name</code>. (Urutannya berpengaruh: DENY tabel yang dijalankan belakangan menghapus GRANT kolom itu.)</li>
<li><dfn>REVOKE</dfn> menghapus GRANT atau DENY yang pernah diberikan. Izinnya kembali netral, seperti belum pernah diatur.</li>
</ul>
<pre class="sql"><code>GRANT SELECT ON OBJECT::dbo.products TO [nadia@tokokita.com];</code></pre>
<p>Kata <code>OBJECT::</code> hanya menandai bahwa yang diatur adalah sebuah objek. Objeknya <code>dbo.products</code>. Sekarang Nadia mencoba:</p>
<div class="tw"><table class="t"><thead><tr><th>Yang Nadia jalankan</th><th>Hasilnya</th></tr></thead><tbody>
<tr><td><code>SELECT * FROM dbo.products;</code></td><td>Tiga baris: Kopi Gayo, Teh Melati, Gula Aren.</td></tr>
<tr><td><code>SELECT * FROM dbo.orders;</code></td><td>Ditolak. Ia tidak pernah diberi izin untuk tabel ini.</td></tr>
</tbody></table></div>
<p>Cara mengatur akses per objek seperti ini namanya <dfn>object-level security</dfn> (OLS): menentukan tabel, view, fungsi, atau prosedur mana yang boleh disentuh.</p>
<h3>DENY dan REVOKE tidak sama</h3>
<p>Misalkan Dimas sudah punya ReadData, jadi semua tabel terbuka. Kamu ingin menutup <code>dbo.customers</code> untuknya:</p>
<pre class="sql"><code>DENY SELECT ON OBJECT::dbo.customers TO [dimas@tokokita.com];
-- Dimas membaca dbo.orders: berhasil. Membaca dbo.customers: ditolak.
REVOKE SELECT ON OBJECT::dbo.customers FROM [dimas@tokokita.com];
-- DENY hilang. Dimas kembali bisa membaca customers karena ReadData.</code></pre>
<div class="tw"><table class="t"><thead><tr><th>Perintah</th><th>Keadaan akhir untuk Dimas</th></tr></thead><tbody>
<tr><td>DENY</td><td>Tidak bisa membaca customers, walaupun ReadData membuka semuanya.</td></tr>
<tr><td>REVOKE sesudah DENY</td><td>Kembali mengikuti izin lain yang ia punya, di sini ReadData.</td></tr>
<tr><td>GRANT sesudah DENY</td><td>DENY terganti oleh GRANT, jadi ia mendapat izin baru.</td></tr>
</tbody></table></div>
<p>Jadi kalau tujuanmu hanya “batalkan larangan, jangan tambah izin apa pun”, jawabannya REVOKE.</p>
<h3>Aturan main di Fabric</h3>
<ul>
<li>Kamu tidak bisa menjalankan <code>CREATE USER</code>. Fabric membuat pengguna database otomatis saat kamu menjalankan GRANT atau DENY untuknya.</li>
<li>Izin SQL saja tidak cukup untuk masuk. Orang itu tetap butuh peran workspace atau izin Read pada item. Kamu boleh menyiapkan GRANT dulu, baru memberi Read.</li>
<li>Izin ini hanya berlaku lewat mesin SQL. Notebook Spark milik orang yang punya ReadAll tetap membaca tabel yang sama walaupun ada DENY.</li>
<li>Admin, Member, dan Contributor memegang izin penuh atas database. Jangan mengandalkan DENY untuk membatasi mereka; kalau seseorang perlu dibatasi, jangan beri peran itu.</li>
</ul>
<aside class="soal"><p><b>Di soal ujian.</b> Dalam soal, urutannya sering: beri Read saja, lalu GRANT per objek. Kalau orang itu sudah punya ReadData, GRANT tidak mengurangi apa pun. Yang bisa mengurangi adalah DENY.</p></aside>`,
      ],
      cek: { q: "Dimas punya ReadData di wh_gold. Ia tidak boleh membaca tabel customers, tapi tabel lain tetap boleh. Perintah mana yang mencapai itu?", opsi: [
        { t: "GRANT SELECT pada tabel orders dan products saja, supaya izinnya terbatas pada dua tabel itu.", kenapa: "GRANT hanya menambah. ReadData sudah membuka semua tabel, termasuk customers." },
        { t: "DENY SELECT pada tabel customers, karena larangan menang atas izin baca yang menyeluruh.", benar: true, kenapa: "Betul. DENY menutup satu tabel dan membiarkan yang lain." },
        { t: "REVOKE SELECT pada tabel customers, supaya akses Dimas ke tabel itu dicabut.", kenapa: "REVOKE menghapus GRANT atau DENY yang pernah kamu buat. ReadData tetap membuka tabel itu." },
      ] },
      latihan: ["fabric-12-12"],
    },
    {
      title: "Izin untuk 12 analis, diketik satu kali",
      topik: "Custom database role, built-in role, dan memeriksa izin",
      cakup: ["1.10"],
      isi: [
        `<p>Tim analis bertambah menjadi 12 orang. Kamu mulai mengetik GRANT yang sama, orang demi orang. Baru sampai orang keempat, satu nama terlewat. Besok satu analis resign, dan izinnya tertinggal di mana-mana.</p>
<p>Lebih rapi: beri izin kepada satu “kelompok di dalam database”, lalu masukkan orang ke kelompok itu. Kelompok seperti ini namanya <dfn>database role</dfn>. Microsoft menyarankan izin diberikan ke role, bukan ke orang satu per satu.</p>
<h3>Membuat role sendiri</h3>
<pre class="sql"><code>CREATE ROLE analis_penjualan;
GRANT SELECT ON OBJECT::dbo.orders TO analis_penjualan;
GRANT SELECT ON OBJECT::dbo.products TO analis_penjualan;
ALTER ROLE analis_penjualan ADD MEMBER [dimas@tokokita.com];</code></pre>
<p>Bacanya: buat role, beri dua izin ke role, lalu masukkan Dimas. Dimas membaca <code>dbo.orders</code> dan <code>dbo.products</code>, tapi tidak <code>dbo.customers</code> (selama ia tidak punya izin lain yang membukanya). Orang ke-13 cukup satu baris <code>ADD MEMBER</code>. Keluar tim: <code>ALTER ROLE ... DROP MEMBER</code>.</p>
<p>Kamu juga bisa melarang lewat role: <code>DENY SELECT ON OBJECT::dbo.customers TO analis_penjualan;</code>. Ingat, DENY dari role menang atas GRANT dari tempat lain.</p>
<h3>Role bawaan</h3>
<p>Selain buatan sendiri, ada role yang sudah disediakan:</p>
<div class="tw"><table class="t"><thead><tr><th>Role bawaan</th><th>Isinya</th></tr></thead><tbody>
<tr><td><code>db_datareader</code></td><td>Membaca semua tabel dan view. Izin item ReadData setara dengan role ini.</td></tr>
<tr><td><code>db_datawriter</code></td><td>Menambah, mengubah, dan menghapus baris di semua tabel.</td></tr>
<tr><td><code>db_denydatareader</code></td><td>Melarang membaca semua tabel dan view.</td></tr>
<tr><td><code>db_owner</code></td><td>Kuasa penuh atas database. Anggotanya bisa mengatur keanggotaan role bawaan.</td></tr>
</tbody></table></div>
<p>Kalau yang kamu butuhkan “semua tabel”, role bawaan atau ReadData sudah cukup. Kalau “tabel-tabel tertentu”, buat role sendiri.</p>
<h3>Memeriksa izin yang sebenarnya berlaku</h3>
<p>Dimas bilang tidak bisa membaca. Jangan menebak. Minta ia menjalankan ini, dan ia melihat izin miliknya sendiri:</p>
<pre class="sql"><code>SELECT * FROM sys.fn_my_permissions(NULL, 'Database');
SELECT * FROM sys.fn_my_permissions('dbo.orders', 'Object');</code></pre>
<p>Baris pertama untuk izin tingkat database. Baris kedua untuk satu objek. Ada juga bentuk untuk satu skema: <code>sys.fn_my_permissions('dbo', 'Schema')</code>.</p>
<p>Kalau kamu yang berwenang dan ingin melihat izin yang pernah ditulis untuk orang lain:</p>
<pre class="sql"><code>SELECT DISTINCT pr.name, pr.type_desc, pe.state_desc, pe.permission_name
FROM sys.database_principals AS pr
INNER JOIN sys.database_permissions AS pe
    ON pe.grantee_principal_id = pr.principal_id;</code></pre>
<p><code>state_desc</code> menunjukkan jenisnya (GRANT atau DENY). Satu hal penting: kueri ini <b>tidak menampilkan</b> izin yang datang dari peran workspace atau share item. Jadi daftarnya kosong bukan berarti orang itu tidak bisa membaca.</p>
<aside class="soal"><p><b>Di soal ujian.</b> “Minimize administrative effort for many users” mengarah ke database role (atau security group). “Which permissions does the current user have” mengarah ke <code>sys.fn_my_permissions</code>. “List explicitly granted permissions” mengarah ke <code>sys.database_permissions</code>.</p></aside>`,
      ],
      cek: { q: "Kueri ke sys.database_permissions tidak menampilkan apa pun untuk Dimas, tapi Dimas tetap bisa membaca semua tabel. Penjelasan yang masuk akal?", opsi: [
        { t: "Aksesnya datang dari peran workspace atau share item, yang tidak tercatat di tampilan sistem itu.", benar: true, kenapa: "Betul. Tampilan itu hanya memuat izin SQL yang ditulis secara eksplisit." },
        { t: "Kueri itu hanya menampilkan DENY, jadi semua GRANT untuk Dimas tidak akan pernah muncul.", kenapa: "Kolom state_desc menampilkan GRANT maupun DENY." },
        { t: "Dimas pasti anggota role bawaan yang tersembunyi dari semua tampilan sistem di database.", kenapa: "Tidak ada role tersembunyi seperti itu. Penjelasan yang umum adalah izin dari luar SQL." },
      ] },
      latihan: ["fabric-12-14"],
    },
    {
      title: "Boleh lihat ringkasan, jangan sentuh tabelnya",
      topik: "Akses lewat stored procedure",
      cakup: ["1.10"],
      isi: [
        `<p>Aplikasi dashboard gudang hanya perlu total nilai pesanan per status. Kalau ia diberi SELECT pada <code>dbo.orders</code>, ia bisa mengambil setiap baris, termasuk kode pelanggan. Terlalu banyak.</p>
<p>Ide: jangan beri tabelnya. Beri <b>satu pintu</b> yang hanya mengeluarkan hasil yang boleh. Pintu itu stored procedure dari <a href="#fabric-04">Bab 5</a>.</p>
<pre class="sql"><code>CREATE PROCEDURE dbo.usp_total_per_status
AS
BEGIN
    SELECT status, SUM(total_amount) AS total
    FROM dbo.orders
    GROUP BY status;
END;
GO
GRANT EXECUTE ON OBJECT::dbo.usp_total_per_status TO [gudang@tokokita.com];
DENY SELECT ON OBJECT::dbo.orders TO [gudang@tokokita.com];</code></pre>
<p>Akun gudang mencoba dua hal:</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dijalankan</th><th>Hasil</th></tr></thead><tbody>
<tr><td><code>EXEC dbo.usp_total_per_status;</code></td><td>Berhasil: paid 455.000, cancelled 45.000, pending 85.000.</td></tr>
<tr><td><code>SELECT * FROM dbo.orders;</code></td><td>Ditolak karena DENY.</td></tr>
</tbody></table></div>
<p>Tunggu, kenapa procedure tetap bisa membaca tabel yang dilarang? Karena procedure dan tabelnya sama-sama milik pemilik yang sama. SQL memeriksa izin menjalankan procedure, lalu tidak memeriksa ulang izin tabel di dalamnya. Aplikasi pun hanya menerima apa yang ditulis di procedure.</p>
<h3>Kalau pintunya view</h3>
<p>Dimas minta keleluasaan sedikit lebih: ia mau menyaring dan mengurutkan sendiri, tapi tetap tanpa melihat tabel mentahnya. Procedure terlalu kaku untuk itu. Pakai view, lalu beri SELECT pada view-nya saja.</p>
<pre class="sql"><code>CREATE VIEW dbo.vw_total_per_status
AS
SELECT status, SUM(total_amount) AS total
FROM dbo.orders
GROUP BY status;
GO
GRANT SELECT ON OBJECT::dbo.vw_total_per_status TO [dimas@tokokita.com];</code></pre>
<p>Dimas menjalankan <code>SELECT * FROM dbo.vw_total_per_status WHERE status = 'paid';</code> dan melihat satu baris: paid, 455.000. Kalau ia mencoba <code>SELECT * FROM dbo.orders;</code>, ditolak, asalkan ia tidak punya ReadData atau izin lain atas tabel itu.</p>
<h3>Izin untuk procedure dan fungsi</h3>
<div class="tw"><table class="t"><thead><tr><th>Izin</th><th>Artinya</th></tr></thead><tbody>
<tr><td>EXECUTE</td><td>Menjalankan procedure atau fungsi.</td></tr>
<tr><td>ALTER</td><td>Mengubah definisinya.</td></tr>
<tr><td>CONTROL</td><td>Kuasa penuh, seperti pemiliknya.</td></tr>
</tbody></table></div>
<p>Untuk tabel dan view, izin datanya SELECT (membaca), INSERT (menambah), UPDATE (mengubah), dan DELETE (menghapus).</p>
<h3>Kapan cara ini dipakai, dan pilihan lainnya</h3>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pilih</th></tr></thead><tbody>
<tr><td>Aplikasi hanya boleh menjalankan proses tertentu, tanpa akses bebas ke tabel.</td><td>GRANT EXECUTE pada procedure, DENY pada tabel.</td></tr>
<tr><td>Orang boleh menulis kueri bebas, tapi hanya atas data ringkas.</td><td>GRANT SELECT pada view.</td></tr>
<tr><td>Orang boleh tabelnya, tapi tidak kolom atau baris tertentu.</td><td>Batasan kolom atau baris (dibahas berikut).</td></tr>
</tbody></table></div>
<p>Prinsipnya tetap least privilege. Aplikasi yang membaca lewat procedure cukup punya EXECUTE, bukan SELECT pada tabel. Akses sementara dicabut setelah tugasnya selesai.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Kalimat “users must run a specific operation but must not query the underlying tables directly” mengarah ke GRANT EXECUTE pada stored procedure.</p></aside>`,
      ],
      cek: { q: "Aplikasi gudang hanya boleh menjalankan procedure usp_total_per_status dan tidak boleh mengkueri dbo.orders sendiri. Izin mana yang tepat?", opsi: [
        { t: "GRANT SELECT pada tabel orders, lalu minta pembuat aplikasi hanya memanggil procedure itu.", kenapa: "Permintaan sopan bukan aturan. Akun itu tetap bisa mengambil semua baris." },
        { t: "GRANT EXECUTE pada procedure itu, tanpa memberi SELECT pada tabel orders.", benar: true, kenapa: "Betul. Procedure bisa dijalankan, tabelnya tetap tertutup." },
        { t: "GRANT CONTROL pada procedure itu, supaya aplikasi bisa menjalankan dan memperbaikinya sendiri.", kenapa: "CONTROL memberi kuasa penuh, jauh melebihi sekadar menjalankan." },
      ] },
      latihan: ["fabric-12-15"],
    },
    {
      title: "SELECT * tiba-tiba gagal",
      topik: "Column-level security",
      cakup: ["1.10"],
      isi: [
        `<p>Dimas boleh melihat nama dan kota pelanggan, tidak emailnya. Kamu memasang aturan, lalu lima menit kemudian ia menelepon: “Kueriku error. Padahal tadi jalan.” Kuerinya <code>SELECT * FROM dbo.customers;</code></p>
<p>Membatasi kolom mana yang boleh dibaca seseorang namanya <dfn>column-level security</dfn> (CLS). Di T-SQL ada dua gaya.</p>
<h3>Gaya pertama: GRANT daftar kolom</h3>
<p>Cocok kalau orangnya belum punya akses apa pun, misalnya penerima share tanpa izin tambahan.</p>
<pre class="sql"><code>GRANT SELECT ON dbo.customers (customer_id, name, city) TO [dimas@tokokita.com];</code></pre>
<p>Hanya tiga kolom yang dibuka.</p>
<h3>Gaya kedua: GRANT tabel, DENY kolom</h3>
<p>Cocok kalau orangnya sudah punya akses luas, atau kalau kolom rahasianya sedikit dan kolom lain banyak.</p>
<pre class="sql"><code>GRANT SELECT ON OBJECT::dbo.customers TO analis_penjualan;
DENY SELECT ON dbo.customers (email) TO analis_penjualan;</code></pre>
<p>Contoh resmi Microsoft memakai pola yang sama untuk kolom rekam medis: <code>DENY SELECT ON dbo.Patients (MedicalHistory) TO Receptionist;</code>. Dokter dan perawat tetap bisa membaca, resepsionis tidak.</p>
<h3>Yang dilihat Dimas</h3>
<div class="tw"><table class="t"><thead><tr><th>Kueri Dimas</th><th>Hasil</th></tr></thead><tbody>
<tr><td><code>SELECT name, city FROM dbo.customers;</code></td><td>Andi Bandung, Budi Surabaya, Citra Medan.</td></tr>
<tr><td><code>SELECT email FROM dbo.customers;</code></td><td>Ditolak.</td></tr>
<tr><td><code>SELECT * FROM dbo.customers;</code></td><td>Ditolak seluruhnya, dengan pesan galat.</td></tr>
</tbody></table></div>
<pre class="file"><code>Msg 230, Level 14, State 1
The SELECT permission was denied on the column 'email' of the object 'customers' ...</code></pre>
<p>Kolom terlarang <b>tidak dibuang diam-diam</b>. Karena <code>*</code> berarti “semua kolom”, dan salah satunya terlarang, seluruh kueri ditolak. Dimas harus menyebut kolomnya satu per satu.</p>
<h3>Hal yang perlu diingat</h3>
<ul>
<li>CLS hanya berlaku untuk kueri ke Warehouse dan SQL analytics endpoint. Berkas yang sama bisa dibaca utuh lewat Spark oleh pemegang ReadAll.</li>
<li>Ia berlaku juga pada warehouse atau lakehouse yang dibagikan dan diakses lewat SQL analytics endpoint.</li>
<li>Hanya autentikasi Microsoft Entra (login dengan akun organisasi) yang didukung.</li>
<li>Untuk menyederhanakan, beri izin ke role, bukan ke orang.</li>
</ul>
<h3>Akibatnya ke laporan Direct Lake</h3>
<p>Halaman CLS dan modul pelatihan Microsoft menulis bahwa laporan Power BI mode Direct Lake atas warehouse yang tabelnya ber-CLS beralih ke DirectQuery, yaitu setiap kueri dikirim langsung ke warehouse, supaya aturannya tetap dipatuhi. Halaman lain tentang keamanan Direct Lake (mode yang memeriksa izin lewat SQL analytics endpoint) menulis lain: kalau kueri menyentuh kolom yang dibatasi CLS, hasilnya <b>galat</b>. Dua-duanya sepakat: CLS tidak bisa ditembus lewat laporan. Jangan heran kalau laporan jadi lebih lambat atau gagal setelah CLS dipasang.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Kalau soal menanyakan hasil <code>SELECT *</code> oleh pengguna yang dibatasi kolomnya di warehouse, jawabannya galat izin, bukan hasil tanpa kolom itu. Membuang kolom diam-diam adalah kebiasaan Spark pada OneLake security, bukan T-SQL.</p></aside>`,
      ],
      cek: { q: "Dimas tidak diberi izin atas kolom email di dbo.customers. Ia menjalankan SELECT * FROM dbo.customers. Apa yang ia lihat?", opsi: [
        { t: "Semua baris dengan tiga kolom yang boleh, dan kolom email tidak ikut ditampilkan sama sekali.", kenapa: "Di T-SQL, kolom terlarang tidak dibuang diam-diam. Seluruh kueri ditolak." },
        { t: "Semua baris dan semua kolom, tapi isi email diganti XXXX supaya tetap bisa dibaca bentuknya.", kenapa: "Itu penyamaran (masking), bukan CLS." },
        { t: "Pesan galat izin yang menyebut kolom email, dan tidak ada baris yang dikembalikan.", benar: true, kenapa: "Betul. Ia perlu menyebut kolom yang diizinkan satu per satu." },
      ] },
      latihan: ["fabric-12-16"],
    },
    {
      title: "Kurir Bandung hanya melihat pesanan Bandung",
      topik: "Row-level security di warehouse",
      cakup: ["1.10"],
      isi: [
        `<p>Bu Ratna: “Mitra kurir Bandung boleh cek pesanan, tapi hanya kota Bandung. Yang Surabaya jangan.” Tabelnya satu, orangnya beda-beda. Membuat salinan tabel per kota akan berantakan.</p>
<p>Yang kamu butuhkan: saringan baris yang otomatis menempel pada tabel. Membatasi baris mana yang boleh dilihat namanya <dfn>row-level security</dfn> (RLS).</p>
<h3>Datanya</h3>
<div class="tw"><table class="t"><thead><tr><th>order_id</th><th>city</th><th>status</th><th>total_amount</th></tr></thead><tbody>
<tr><td>1001</td><td>Bandung</td><td>paid</td><td>170.000</td></tr>
<tr><td>1002</td><td>Surabaya</td><td>paid</td><td>30.000</td></tr>
<tr><td>1003</td><td>Bandung</td><td>cancelled</td><td>45.000</td></tr>
<tr><td>1004</td><td>Medan</td><td>paid</td><td>255.000</td></tr>
<tr><td>1005</td><td>Surabaya</td><td>pending</td><td>85.000</td></tr>
</tbody></table></div>
<p>Kita simpan tabel ini sebagai <code>dbo.order_city</code>. Lalu ada satu tabel kecil yang mencatat siapa boleh kota mana.</p>
<h3>Langkah 1: daftar akses</h3>
<pre class="sql"><code>CREATE SCHEMA security;
GO
CREATE TABLE security.akses_kota (email varchar(100), kota varchar(50));
INSERT INTO security.akses_kota VALUES
  ('mitra.bandung@kurirco.id', 'Bandung'),
  ('bu.ratna@tokokita.com', 'Bandung'),
  ('bu.ratna@tokokita.com', 'Surabaya'),
  ('bu.ratna@tokokita.com', 'Medan');
GO</code></pre>
<h3>Langkah 2: fungsi penentu</h3>
<pre class="sql"><code>CREATE FUNCTION security.fn_filter_kota(@kota AS varchar(50))
    RETURNS TABLE
WITH SCHEMABINDING
AS
    RETURN SELECT 1 AS boleh
    FROM security.akses_kota AS a
    WHERE a.kota = @kota
      AND a.email = USER_NAME();
GO</code></pre>
<p>Fungsi ini menerima nama kota dari satu baris. Ia mencari: adakah baris di daftar akses dengan kota itu <b>dan</b> email sama dengan <code>USER_NAME()</code> (nama orang yang sedang menjalankan kueri)? Kalau ada, keluar angka 1. Kalau tidak, hasilnya kosong. Fungsi penentu boleh tidaknya sebuah baris ini disebut <dfn>predicate function</dfn>. Bentuknya harus inline table-valued function, yaitu fungsi bernilai tabel dari <a href="#fabric-04">Bab 5</a> yang isinya satu perintah <code>RETURN SELECT</code>.</p>
<h3>Langkah 3: tempelkan ke tabel</h3>
<pre class="sql"><code>CREATE SECURITY POLICY security.filter_kota
ADD FILTER PREDICATE security.fn_filter_kota(city)
ON dbo.order_city
WITH (STATE = ON);
GO
GRANT SELECT ON OBJECT::dbo.order_city TO [mitra.bandung@kurirco.id];</code></pre>
<p>Objek yang memasang fungsi ke tabel disebut <dfn>security policy</dfn>. Jenis pemasangan yang menyaring baris diam-diam disebut <dfn>filter predicate</dfn>. Baris kedua berbunyi: “untuk tiap baris, kirim isi kolom <code>city</code> ke fungsi”. <code>STATE = ON</code> menyalakannya. GRANT di akhir tetap perlu: RLS menyaring, tidak memberi izin baca. Mitra juga harus bisa terhubung dulu, misalnya lewat share warehouse tanpa izin tambahan. Untuk contoh di bawah, anggap Bu Ratna dan Bayu sudah punya izin membaca tabel itu.</p>
<h3>Siapa melihat apa</h3>
<p>Semua orang menjalankan <code>SELECT order_id, total_amount FROM dbo.order_city;</code></p>
<div class="tw"><table class="t"><thead><tr><th>Siapa</th><th>Baris yang keluar</th><th>Jumlah total_amount</th></tr></thead><tbody>
<tr><td>Mitra Bandung</td><td>1001 dan 1003</td><td>215.000</td></tr>
<tr><td>Bu Ratna</td><td>1001 sampai 1005</td><td>585.000</td></tr>
<tr><td>Bayu, Admin workspace, tidak ada di daftar</td><td>Tidak satu pun</td><td>Kosong</td></tr>
</tbody></table></div>
<p>Baris ketiga yang penting. <b>Security policy berlaku untuk semua orang, termasuk Admin, Member, dan Contributor.</b> Kalau Bayu harus melihat semua untuk memeriksa data, fungsinya harus ditulis untuk meloloskannya, misalnya dengan memasukkannya ke daftar akses. Dan kalau semua baris tersaring, hasilnya kosong, bukan galat.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Urutan yang sering diminta: (buat skema), buat predicate function, lalu <code>CREATE SECURITY POLICY ... ADD FILTER PREDICATE ... ON tabel WITH (STATE = ON)</code>.</p></aside>`,
      ],
      cek: { q: "Bayu adalah Admin workspace dan namanya tidak ada di security.akses_kota. Ia menjalankan SELECT COUNT(*) FROM dbo.order_city. Hasilnya?", opsi: [
        { t: "Angka 5, karena peran Admin membuat seluruh aturan keamanan di warehouse tidak berlaku untuknya.", kenapa: "Security policy tidak mengecualikan peran apa pun. Fungsinya yang menentukan." },
        { t: "Angka 0, karena saringan baris juga berlaku untuk Admin dan tidak ada baris yang meloloskannya.", benar: true, kenapa: "Betul. Tidak ada galat, hanya tidak ada baris yang terhitung." },
        { t: "Pesan galat izin, karena Admin tidak tercantum pada daftar yang dipakai oleh fungsi penentu.", kenapa: "Filter predicate menyaring diam-diam. Ia tidak melempar galat." },
      ] },
      latihan: ["fabric-12-17"],
    },
    {
      title: "Saringannya jalan. Apa saja yang masih bisa bocor?",
      topik: "Perilaku, izin, dan batasan RLS T-SQL",
      cakup: ["1.10"],
      isi: [
        `<p>Seminggu kemudian kamu mau memperbaiki fungsi saringan itu supaya mengenali tim gudang. Kamu punya izin mengubahnya, tapi <code>ALTER FUNCTION</code> tetap ditolak. Fungsi itu sedang dipakai.</p>
<p>Fungsi yang terpasang pada security policy dengan <code>SCHEMABINDING</code> terkunci. Urutan mengubahnya: hapus policy, ubah fungsi, pasang lagi.</p>
<pre class="sql"><code>DROP SECURITY POLICY security.filter_kota;
GO
-- ALTER FUNCTION security.fn_filter_kota ... (isi baru)
GO
CREATE SECURITY POLICY security.filter_kota
ADD FILTER PREDICATE security.fn_filter_kota(city)
ON dbo.order_city
WITH (STATE = ON);</code></pre>
<h3>Perilaku yang perlu diingat</h3>
<p>Contoh dulu: mitra Bandung menjalankan <code>DELETE FROM dbo.order_city;</code> tanpa <code>WHERE</code> (anggap ia punya izin DELETE). Yang terhapus hanya 1001 dan 1003, yaitu baris yang bisa ia lihat. Baris Surabaya dan Medan tetap ada.</p>
<ul>
<li>Filter predicate berlaku untuk <b>SELECT, UPDATE, dan DELETE</b>. Mitra tidak bisa mengubah atau menghapus baris yang tidak ia lihat. <b>INSERT tetap boleh</b>, walaupun baris baru itu nanti tersaring. Mengubah baris sampai ia keluar dari saringan juga bisa.</li>
<li><code>STATE = OFF</code> mematikan policy tanpa menghapusnya. Selama mati, tidak ada yang tersaring.</li>
<li>Satu tabel hanya boleh punya <b>satu predicate untuk tiap jenis operasi</b>. Menambah predicate kedua gagal, biarpun yang pertama sedang mati.</li>
<li>Setiap tabel diatur sendiri. Tabel tanpa policy terbaca utuh, walaupun isinya salinan data yang sama.</li>
<li>Predicate function boleh menggabungkan (join) tabel lain atau memanggil fungsi, seperti daftar akses tadi. Dengan <code>SCHEMABINDING = ON</code> (bawaan), pengguna tidak perlu izin atas tabel daftar itu.</li>
<li>Kalau kamu memakai <code>SCHEMABINDING = OFF</code>, pengguna harus punya SELECT atau EXECUTE atas fungsi dan objek yang dipakai di dalamnya.</li>
<li>Kolom yang dipakai predicate tidak bisa diubah strukturnya. Kolom lain masih bisa.</li>
<li>Bisa dipasang juga di SQL analytics endpoint. Di sana kamu tidak bisa <code>CREATE TABLE</code>, tapi bisa <code>CREATE SCHEMA</code>, <code>CREATE FUNCTION</code>, dan <code>CREATE SECURITY POLICY</code> (dalam mode yang memakai izin SQL).</li>
</ul>
<h3>Izin yang dibutuhkan pemasangnya</h3>
<div class="tw"><table class="t"><thead><tr><th>Pekerjaan</th><th>Izin</th></tr></thead><tbody>
<tr><td>Membuat, mengubah, atau menghapus security policy</td><td><code>ALTER ANY SECURITY POLICY</code></td></tr>
<tr><td>Membuat atau menghapus policy di sebuah skema</td><td>juga <code>ALTER</code> pada skema itu</td></tr>
<tr><td>Untuk tiap predicate yang ditambahkan</td><td><code>SELECT</code> dan <code>REFERENCES</code> pada fungsinya, <code>REFERENCES</code> pada tabel target dan pada tiap kolom yang dikirim ke fungsi</td></tr>
</tbody></table></div>
<h3>Celah yang tidak ditutup RLS</h3>
<p>RLS menyaring hasil, tapi pesan galat bisa membocorkan isi. Contoh resmi: <code>SELECT 1/(SALARY-100000) FROM PAYROLL WHERE NAME='John Doe';</code>. Cara kerjanya: kalau gaji John Doe 100.000, maka <code>SALARY-100000</code> sama dengan 0, dan membagi dengan 0 memunculkan galat. Kalau gajinya angka lain, tidak ada galat. Jadi tanpa pernah melihat kolom gaji, penebak bisa mencoba angka demi angka sampai galat muncul. Cara menebak lewat efek samping seperti ini namanya serangan side-channel. Celah kedua: orang yang berwenang mengatur policy bisa bersekongkol menulis fungsi yang membocorkan data. Karena itu batasi izinnya dan pantau perubahan policy.</p>
<h3>Efek ke laporan</h3>
<p>Laporan Direct Lake atas warehouse ber-RLS beralih ke DirectQuery supaya saringannya tetap dipatuhi. Pembaca lewat Spark tidak tersaring sama sekali, karena RLS T-SQL hanya berlaku di Warehouse dan SQL analytics endpoint.</p>
<aside class="soal"><p><b>Di soal ujian.</b> “Users must see only rows for their region, and reports use Direct Lake” biasanya menguji akibat beralih ke DirectQuery. “Admins must also see all rows” berarti fungsi predikatnya harus meloloskan mereka.</p></aside>`,
      ],
      cek: { q: "Mitra Bandung mencoba INSERT satu pesanan kota Surabaya ke dbo.order_city (anggap ia punya izin INSERT). Policy filternya menyala. Apa yang terjadi?", opsi: [
        { t: "INSERT ditolak dengan galat, karena filter predicate menghalangi setiap penulisan baris di luar kotanya.", kenapa: "Filter predicate tidak memblokir INSERT. Ia hanya menyaring SELECT, UPDATE, dan DELETE." },
        { t: "INSERT berhasil, tapi baris itu tidak muncul saat ia membaca tabelnya.", benar: true, kenapa: "Betul. Kalau penulisan harus dibatasi, jangan beri izin INSERT." },
        { t: "INSERT berhasil dan barisnya terlihat olehnya, karena ia yang memasukkan baris tersebut.", kenapa: "Pembuat baris tidak mendapat pengecualian. Saringan tetap melihat kota di baris itu." },
      ] },
      latihan: ["fabric-12-19"],
    },
    {
      title: "Perlu lihat barisnya, jangan sampai email utuhnya",
      topik: "Dynamic data masking dan empat masking function",
      cakup: ["1.11"],
      isi: [
        `<p>Tim layanan pelanggan perlu mencari pelanggan di <code>dbo.customers</code>. Barisnya boleh, kolomnya boleh, tapi email lengkap tidak perlu. Menutup kolom dengan CLS membuat kuerinya gagal. Kamu butuh jalan tengah.</p>
<p>Jalan tengahnya: datanya tetap tersimpan utuh, tapi yang tampil di hasil kueri disamarkan untuk orang yang tidak berhak. Namanya <dfn>dynamic data masking</dfn> (DDM). Cara menyamarkannya ditentukan sebuah <dfn>masking function</dfn>.</p>
<h3>Empat fungsi</h3>
<div class="tw"><table class="t"><thead><tr><th>Fungsi</th><th>Yang dilihat orang tanpa hak</th></tr></thead><tbody>
<tr><td><code>default()</code></td><td>Seluruh nilai disamarkan menurut tipenya. Teks menjadi XXXX (lebih pendek kalau kolomnya muat kurang dari 4 karakter). Angka menjadi 0. Tanggal dan waktu menjadi 1900-01-01. Binary menjadi satu byte bernilai 0.</td></tr>
<tr><td><code>email()</code></td><td>Huruf pertama tetap, sisanya pola <code>aXXX@XXXX.com</code>.</td></tr>
<tr><td><code>random(awal, akhir)</code></td><td>Hanya untuk tipe angka. Nilai diganti angka acak di rentang itu, misalnya <code>random(1, 12)</code>.</td></tr>
<tr><td><code>partial(prefix, "isian", suffix)</code></td><td>Sejumlah karakter awal (prefix) dan akhir (suffix) ditampilkan, bagian tengah diganti isian. Di dokumentasi disebut Custom String. Kalau nilainya terlalu pendek, sebagian awalan atau akhiran tidak diperlihatkan.</td></tr>
</tbody></table></div>
<h3>Memasang mask</h3>
<pre class="sql"><code>ALTER TABLE dbo.customers
ALTER COLUMN email ADD MASKED WITH (FUNCTION = 'email()');
ALTER TABLE dbo.customers
ALTER COLUMN name ADD MASKED WITH (FUNCTION = 'partial(1,"XXXX",0)');
ALTER TABLE dbo.orders
ALTER COLUMN total_amount ADD MASKED WITH (FUNCTION = 'default()');</code></pre>
<p><code>partial(1,"XXXX",0)</code> dibaca: tampilkan 1 huruf depan, isi XXXX, tampilkan 0 huruf belakang. Sinta, seorang Viewer, menjalankan <code>SELECT name, email FROM dbo.customers;</code></p>
<div class="tw"><table class="t"><thead><tr><th>Data tersimpan</th><th>Yang Sinta lihat</th></tr></thead><tbody>
<tr><td>Andi, andi@contoh.id</td><td>AXXXX, aXXX@XXXX.com</td></tr>
<tr><td>Budi, budi@contoh.id</td><td>BXXXX, bXXX@XXXX.com</td></tr>
<tr><td>Citra, citra@contoh.id</td><td>CXXXX, cXXX@XXXX.com</td></tr>
</tbody></table></div>
<p>Kolom <code>total_amount</code> di <code>dbo.orders</code> tampil 0 di semua baris. Nilai aslinya masih ada.</p>
<p>Contoh nomor telepon: <code>partial(0,"XXX-XXX-",4)</code> pada <code>555-123-4567</code> menghasilkan <code>XXX-XXX-4567</code>. Mask juga bisa dipasang sejak tabel dibuat:</p>
<pre class="sql"><code>CREATE TABLE dbo.kontak (
    customer_id int NOT NULL,
    email varchar(100) MASKED WITH (FUNCTION = 'email()') NULL
);</code></pre>
<p>Untuk melepas: <code>ALTER TABLE dbo.customers ALTER COLUMN email DROP MASKED;</code></p>
<h3>Kapan dipakai dan kapan tidak</h3>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pilih</th></tr></thead><tbody>
<tr><td>Kueri lama harus tetap jalan, nilai sensitif hanya disamarkan.</td><td>DDM.</td></tr>
<tr><td>Kolom itu tidak boleh dibaca sama sekali.</td><td>CLS.</td></tr>
<tr><td>Barisnya tidak boleh terlihat.</td><td>RLS.</td></tr>
</tbody></table></div>
<aside class="soal"><p><b>Di soal ujian.</b> Pilih fungsi dari pola yang diminta. Alamat email: <code>email()</code>. “Show only the last four characters”: <code>partial(0,"...",4)</code>. Angka acak dalam rentang: <code>random()</code>. Sembunyikan seluruhnya: <code>default()</code>.</p></aside>`,
      ],
      cek: { q: "Nomor kartu berbentuk teks harus tampil hanya empat digit terakhirnya untuk tim layanan. Fungsi mana yang cocok?", opsi: [
        { t: `partial(4,"XXXX-",0), karena angka empat di depan menunjukkan jumlah digit yang ditampilkan.`, kenapa: "Argumen pertama adalah jumlah karakter depan. Ini menampilkan empat digit pertama." },
        { t: `partial(0,"XXXX-",4), karena prefix nol menutup bagian depan dan suffix empat menampilkan ujungnya.`, benar: true, kenapa: "Betul. Susunannya prefix, isian, suffix." },
        { t: "default(), karena fungsi ini menyamarkan nilai teks dan tetap menyisakan empat digit terakhir.", kenapa: "default() menyamarkan seluruh nilai, tanpa menyisakan digit." },
      ] },
      latihan: ["fabric-12-21"],
    },
    {
      title: "Siapa yang tetap melihat angka asli?",
      topik: "UNMASK, izin DDM, dan batasnya",
      cakup: ["1.11"],
      isi: [
        `<p>Bayu memasang mask pada gaji, lalu memeriksanya sendiri. Ia melihat angka asli dan mengira mask-nya gagal. Sebenarnya ia bukan sasaran.</p>
<p>Admin, Member, dan Contributor workspace punya izin CONTROL (kuasa penuh) atas database, jadi mereka <b>selalu melihat data asli</b>. Orang lain, termasuk Viewer dan penerima share, melihat versi tersamar kecuali diberi izin <dfn>UNMASK</dfn>.</p>
<h3>Memberi dan mencabut UNMASK</h3>
<pre class="sql"><code>-- seluruh tabel
GRANT UNMASK ON dbo.customers TO [dimas@tokokita.com];
-- satu kolom saja
GRANT UNMASK ON dbo.customers (email) TO [sinta@tokokita.com];
REVOKE UNMASK ON dbo.customers FROM [dimas@tokokita.com];</code></pre>
<p>Hasilnya, dengan mask di kolom <code>name</code> dan <code>email</code>:</p>
<div class="tw"><table class="t"><thead><tr><th>Siapa</th><th>name</th><th>email</th></tr></thead><tbody>
<tr><td>Admin, Member, Contributor</td><td>Budi</td><td>budi@contoh.id</td></tr>
<tr><td>Dimas, setelah GRANT pada tabel</td><td>Budi</td><td>budi@contoh.id</td></tr>
<tr><td>Sinta, hanya UNMASK pada email</td><td>BXXXX</td><td>budi@contoh.id</td></tr>
<tr><td>Nadia, tanpa UNMASK</td><td>BXXXX</td><td>bXXX@XXXX.com</td></tr>
</tbody></table></div>
<p>UNMASK tidak memberi izin membaca. Tetap dibutuhkan SELECT pada tabelnya, misalnya lewat ReadData atau GRANT.</p>
<h3>Izin yang dibutuhkan</h3>
<div class="tw"><table class="t"><thead><tr><th>Pekerjaan</th><th>Izin</th></tr></thead><tbody>
<tr><td>Membuat tabel yang punya kolom bermask</td><td><code>CREATE TABLE</code> dan <code>ALTER</code> pada skema.</td></tr>
<tr><td>Memasang, mengganti, atau melepas mask pada kolom</td><td><code>ALTER ANY MASK</code> dan <code>ALTER</code> pada tabel.</td></tr>
<tr><td>Melihat data tersamar</td><td><code>SELECT</code> pada tabel.</td></tr>
<tr><td>Melihat data asli</td><td><code>UNMASK</code> pada kolom, atau <code>CONTROL</code> pada database.</td></tr>
</tbody></table></div>
<p>Saran Microsoft: beri <code>ALTER ANY MASK</code> kepada petugas keamanan.</p>
<h3>Yang tidak dilindungi mask</h3>
<p>Coba tebak sendiri. Seorang tanpa UNMASK menjalankan:</p>
<pre class="sql"><code>SELECT order_id, total_amount FROM dbo.orders
WHERE total_amount &gt; 200000;</code></pre>
<p>Yang keluar: order 1004 dengan total tampil 0. Angkanya disamarkan, tapi <b>fakta bahwa order 1004 bernilai lebih dari 200.000 bocor</b>. Dengan menebak rentang berulang kali, nilai aslinya bisa dihitung.</p>
<ul>
<li>DDM cocok untuk mencegah data rahasia terlihat tanpa sengaja. Ia tidak menahan orang yang sengaja menebak. Gabungkan dengan CLS, RLS, izin per objek, dan least privilege.</li>
<li>Mask hanya berlaku pada hasil kueri di Warehouse dan SQL analytics endpoint. Orang yang membaca berkasnya lewat Spark atau OneLake melihat nilai asli, karena datanya tidak pernah diubah.</li>
<li>OneLake security tidak mendukung DDM.</li>
</ul>
<aside class="soal"><p><b>Di soal ujian.</b> Kalau soal menanyakan siapa melihat data asli, cari peran workspace atau UNMASK. ReadData saja tidak cukup. Kalau soal meminta penghalang yang tahan terhadap orang yang sengaja menebak, DDM bukan jawabannya.</p></aside>`,
      ],
      cek: { q: "Nadia menerima share warehouse dengan Read all data using SQL. Kolom email disamarkan dengan email(). Ia menjalankan SELECT email FROM dbo.customers. Apa yang ia lihat?", opsi: [
        { t: "Email asli, karena ReadData berarti boleh membaca seluruh data yang ada di warehouse tersebut.", kenapa: "ReadData memberi SELECT, bukan UNMASK. Mask tetap berlaku." },
        { t: "Pesan galat izin, karena kolom yang disamarkan hanya bisa dipilih oleh pemegang UNMASK.", kenapa: "Kueri tetap berjalan. Yang berubah hanya tampilan nilainya." },
        { t: "Email tersamar seperti bXXX@XXXX.com, karena ia tidak punya izin UNMASK.", benar: true, kenapa: "Betul. Ia bisa membaca barisnya, tapi nilai aslinya disembunyikan." },
      ] },
      latihan: ["fabric-12-23"],
    },
    {
      title: "Aturan sudah dipasang, notebook tetap melihat semuanya",
      topik: "OneLake security, data access role, dan DefaultReader",
      cakup: ["1.15","1.10"],
      isi: [
        `<p>Kamu memasang DENY di SQL analytics endpoint supaya Dimas tidak melihat <code>customers</code>. Sore hari Dimas menunjukkan notebook-nya: semua nama pelanggan tampil. DENY itu hanya menjaga pintu SQL.</p>
<p>Kalau aturan harus ikut ke mana pun datanya dibaca, tulis di OneLake security. Aturannya dibuat di dalam item, dalam bentuk <dfn>data access role</dfn>. Setiap role punya empat bagian:</p>
<ul>
<li><b>Izin</b>: Read (membaca) atau ReadWrite (membaca dan menulis).</li>
<li><b>Jenis</b>: hanya <b>Grant</b>, artinya memberi. Tidak ada role yang melarang.</li>
<li><b>Data</b>: tabel, skema, atau folder yang dibuka. Pada tabel bisa ditambah saringan baris dan kolom.</li>
<li><b>Anggota</b>: orang, grup, atau identitas bukan orang di Microsoft Entra.</li>
</ul>
<p>Dasarnya <b>tertutup</b>: orang tidak melihat apa pun sampai sebuah role membukanya.</p>
<h3>Item yang mendukung</h3>
<div class="tw"><table class="t"><thead><tr><th>Item</th><th>Izin yang bisa dipakai</th></tr></thead><tbody>
<tr><td>Lakehouse</td><td>Read dan ReadWrite</td></tr>
<tr><td>Mirrored database</td><td>Read</td></tr>
<tr><td>Mirrored catalog</td><td>Read</td></tr>
<tr><td>Azure Databricks mirrored catalog</td><td>Read</td></tr>
</tbody></table></div>
<p>Warehouse tidak ada di daftar itu. Untuk warehouse, aturan datanya ditulis dengan T-SQL.</p>
<h3>Siapa yang terkena, siapa yang tidak</h3>
<p>Role ini untuk orang dengan peran <b>Viewer</b> atau yang hanya punya izin <b>Read</b> lewat share. Admin, Member, dan Contributor sudah bisa membaca dan menulis semua data di workspace, jadi role OneLake security pada umumnya tidak membatasi mereka. Ada pengecualian di SQL analytics endpoint yang akan kamu lihat sebentar lagi.</p>
<p>Role dibuat oleh Admin atau Member. Pegang itu: <b>Admin dan Member</b> yang mengatur, Contributor tidak. (Satu halaman Microsoft menulis syaratnya sebagai izin Fabric Write atau Reshare dan menyebut itu biasanya dipunyai Admin dan Member.)</p>
<h3>Role bawaan yang diam-diam membuka semuanya</h3>
<p>Setiap lakehouse sudah punya satu role bernama <dfn>DefaultReader</dfn>. Isinya: izin Read atas seluruh data, anggotanya otomatis semua orang yang punya ReadAll. Akibatnya besar:</p>
<div class="tw"><table class="t"><thead><tr><th>Keadaan Dimas (punya ReadAll)</th><th>Yang ia lihat dari notebook</th></tr></thead><tbody>
<tr><td>Hanya DefaultReader</td><td>Semua tabel.</td></tr>
<tr><td>DefaultReader ditambah role AnalisOrders (hanya orders)</td><td>Semua tabel. Akses dari beberapa role digabung.</td></tr>
<tr><td>Dikeluarkan dari DefaultReader, tinggal AnalisOrders</td><td>Hanya orders.</td></tr>
</tbody></table></div>
<p>Jadi sebelum memasukkan seseorang ke role terbatas, pastikan DefaultReader tidak lagi mencakup dia. Perhatikan caranya: anggota DefaultReader diisi otomatis dari siapa pun yang punya ReadAll, jadi namanya tidak bisa dibuang satu per satu. Pilihanmu: cabut ReadAll orang itu, atau ubah atau hapus role DefaultReader. Contoh: Dimas punya ReadAll. Kamu hapus DefaultReader, lalu masukkan ia ke AnalisOrders. Dari notebook ia sekarang hanya bisa membaca orders.</p>
<p>Hati-hati arah sebaliknya. Kalau DefaultReader <b>dihapus</b>, orang yang selama ini hidup dari ReadAll kehilangan akses data, walaupun ReadAll-nya masih ada. ReadAll sendiri tidak membuka data; yang membuka adalah role itu. Admin, Member, dan Contributor tidak terpengaruh.</p>
<p>Item lain punya DefaultReader dengan anggota berbeda: mirrored database memakai pemegang ReadAll, sedangkan mirrored catalog dan Azure Databricks mirrored catalog memakai pemegang Read.</p>
<h3>Status fitur</h3>
<p>Per Desember 2026, dokumentasi menandai penyaringan baris dan kolom OneLake security sudah GA (generally available, rilis resmi) di lakehouse, notebook Spark, SQL analytics endpoint, semantic model Direct Lake on OneLake, Eventhouse, dan Graph. Penegakan oleh mesin pihak ketiga yang diizinkan masih <b>preview</b> (preview per Desember 2026). Satu halaman lama tentang berbagi lakehouse masih menulis OneLake security sebagai preview, jadi kalau kamu melihat label itu, ingat bahwa halamannya berbeda bunyi.</p>
<aside class="soal"><p><b>Di soal ujian.</b> “Users can still read all tables after you create a restrictive role” hampir selalu menunjuk DefaultReader.</p></aside>`,
      ],
      cek: { q: "Sinta punya ReadAll pada lh_silver dan baru dimasukkan ke role yang hanya membuka tabel products. Dari notebook ia masih bisa membaca customers. Perbaikannya?", opsi: [
        { t: "Membuat role kedua yang melarang tabel customers, lalu memasukkan Sinta ke dalam role tersebut.", kenapa: "OneLake security hanya mengenal role Grant. Tidak ada role yang melarang." },
        { t: "Menjalankan DENY SELECT pada customers untuk Sinta di SQL analytics endpoint lakehouse itu.", kenapa: "DENY hanya menjaga pintu SQL. Notebook membaca lewat jalur lain." },
        { t: "Mengeluarkan Sinta dari DefaultReader, atau mengubah atau menghapus role bawaan itu.", benar: true, kenapa: "Betul. Selama ia masih di DefaultReader, gabungan role tetap membuka semuanya." },
      ] },
      latihan: ["fabric-12-26"],
    },
    {
      title: "Aturan OneLake security tidak terbaca di SQL",
      topik: "SQL analytics endpoint: user's identity mode dan delegated identity mode",
      cakup: ["1.15"],
      isi: [
        `<p>Di notebook, Sinta hanya melihat baris Bandung. Ia pindah ke SQL analytics endpoint lakehouse yang sama, dan semua kota muncul. Role-nya tidak berubah. Pintunya yang berbeda.</p>
<p>SQL analytics endpoint punya dua cara mengakses data. Mode bawaannya disebut <dfn>delegated identity mode</dfn>: mesin SQL memeriksa izin SQL kamu, lalu mengambil data dari OneLake memakai identitas pemilik item, bukan identitasmu. Role OneLake security tidak dibaca. Mode kedua disebut <dfn>user's identity mode</dfn>: identitasmu diteruskan ke OneLake, jadi role OneLake security yang menentukan.</p>
<p>Endpoint baru selalu mulai di delegated identity mode.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang diatur</th><th>Delegated identity mode</th><th>User's identity mode</th></tr></thead><tbody>
<tr><td>Akses tabel</td><td>GRANT dan REVOKE SQL.</td><td>Role OneLake security. GRANT dan REVOKE pada tabel diabaikan, dan izin item ReadData juga tidak membuka tabel di mode ini.</td></tr>
<tr><td>Saringan baris</td><td>Security policy T-SQL.</td><td>Aturan di role OneLake security.</td></tr>
<tr><td>Saringan kolom</td><td>GRANT per kolom.</td><td>Aturan di role OneLake security.</td></tr>
<tr><td>DDM</td><td>Bisa dipasang dengan ALTER TABLE.</td><td>Tidak didukung oleh OneLake security.</td></tr>
<tr><td>View, stored procedure, fungsi</td><td>GRANT SQL.</td><td>GRANT SQL, tetap dipakai.</td></tr>
</tbody></table></div>
<p>Di user's identity mode kamu tidak bisa membuat RLS, CLS, atau izin objek pada tabel dengan T-SQL. Semuanya dibuat sekali di OneLake dan dipakai bersama oleh Spark, lakehouse, dan endpoint.</p>
<h3>Mengganti mode</h3>
<ol>
<li>Buka SQL analytics endpoint, tab <b>Security</b>.</li>
<li>Pilih <b>View data access mode</b>, lalu <b>Data access mode settings</b>.</li>
<li>Pilih modenya, <b>Apply</b>, lalu <b>Continue</b>.</li>
</ol>
<p>Yang mengganti Admin atau Member. Akibatnya besar, jadi lakukan di luar jam kerja:</p>
<ul>
<li>Semua SQL analytics endpoint di <b>seluruh workspace</b> sementara tidak tersedia, dan kueri yang berjalan atau antre dibatalkan.</li>
<li>Berpindah ke arah mana pun <b>menghapus table-valued function dan scalar function</b> di endpoint. Data di OneLake tidak tersentuh.</li>
<li>Pindah ke user's identity mode: RLS, CLS, dan izin tabel SQL diabaikan, dan role SQL yang ada dihapus tanpa bisa dipulihkan.</li>
<li>Pindah balik ke delegated: role OneLake security tidak lagi diterapkan, dan pemilik item harus punya akses ke OneLake, atau semua kueri bisa gagal.</li>
</ul>
<h3>Yang terjadi di balik layar pada user's identity mode</h3>
<p>Ada layanan sinkronisasi yang menyalin role OneLake security menjadi role SQL berawalan <code>OLS_</code>. Perubahan biasanya cepat, tapi bisa sampai <b>5 menit</b>. Role <code>OLS_</code> jangan diutak-atik manual; isinya ditimpa. Nama role maksimal <b>124 karakter</b> di sini. <b>Distribution list dan mail-enabled security group tidak didukung</b>. Pemilik lakehouse harus Admin, Member, atau Contributor, kalau tidak, aturannya tidak diterapkan ke endpoint.</p>
<h3>Siapa terkena di mode ini</h3>
<p>Admin, Member, dan Contributor pada umumnya tidak dibatasi. <b>Pengecualian penting: saringan baris (RLS) dalam user's identity mode berlaku untuk semua orang</b>, termasuk Admin, Member, dan Contributor. Jadi Bayu bisa melihat semua baris di notebook, tapi tidak di endpoint kalau ia anggota role ber-RLS. Aturan untuk tabel shortcut juga bisa menolak mereka.</p>
<h3>Shortcut di delegated mode</h3>
<p>Karena yang dipakai identitas pemilik, shortcut hanya jalan kalau pemilik punya akses <b>penuh tanpa saringan</b> ke tabel sumber. Kalau sumbernya punya RLS atau CLS OneLake, endpoint memblokir shortcut itu, apa pun izin SQL kamu. Untuk memakainya, pindahkan endpoint pemakai ke user's identity mode.</p>
<p>Arah lain juga perlu diingat: izin SQL di warehouse (RLS, CLS, OLS) <b>tidak diterjemahkan</b> ke OneLake. Orang yang membaca data warehouse lewat shortcut bisa melihat data penuh.</p>
<aside class="soal"><p><b>Di soal ujian.</b> “OneLake security rules must apply to queries through the SQL analytics endpoint” mengarah ke user's identity mode. “Existing GRANT statements and RLS policies must keep working” mengarah ke delegated identity mode.</p></aside>`,
      ],
      cek: { q: "Role OneLake security dengan saringan baris sudah benar di notebook, tapi SQL analytics endpoint menampilkan semua baris ke Viewer. Apa yang kamu ubah?", opsi: [
        { t: "Mode akses endpoint diubah ke user's identity mode, supaya identitas Viewer diteruskan ke OneLake.", benar: true, kenapa: "Betul. Di delegated mode, endpoint memakai identitas pemilik dan tidak membaca role." },
        { t: "Viewer diberi Read all with Apache Spark, supaya aturan yang sama dipakai oleh mesin SQL juga.", kenapa: "ReadAll membuka jalur Spark lebih luas. Cara endpoint mengakses data tidak berubah." },
        { t: "Viewer dimasukkan ke DefaultReader, supaya role bawaan itu menyamakan aturan di kedua jalur.", kenapa: "DefaultReader membuka semua data. Saringan barisnya malah tidak membatasi lagi." },
      ] },
      latihan: ["fabric-12-28"],
    },
    {
      title: "Membuat role untuk kurir mitra",
      topik: "Membuat role OneLake security, virtual member, dan batasnya",
      cakup: ["1.15"],
      isi: [
        `<p>Mitra kurir perlu membaca berkas pengiriman di <code>lh_bronze</code>. Kamu menamai role-nya <code>kurir_reader</code> dan ditolak. Ternyata garis bawah tidak boleh.</p>
<p>Aturan nama role: hanya huruf dan angka, diawali huruf, paling panjang 128 karakter, unik, dan tidak membedakan huruf besar kecil. Jadi pakai <code>KurirReader</code>.</p>
<h3>Langkahnya</h3>
<ol>
<li>Buka lakehouse, pilih <b>Manage OneLake security</b>.</li>
<li>Di tab semua role, pilih <b>New</b>.</li>
<li>Isi nama, jenis Grant, dan izin (Read minimum; ReadWrite untuk menulis), lalu <b>Next</b>.</li>
<li>Pilih data: <b>All data</b> (semua tabel dan berkas, termasuk folder yang dibuat nanti) atau <b>Selected data</b> (yang kamu centang). Lalu <b>Next</b>.</li>
<li>Tambahkan anggota, lalu <b>Create</b>.</li>
</ol>
<p>Role berlaku begitu disimpan. Pastikan DefaultReader tidak sudah memberi anggotanya akses lebih luas.</p>
<h3>Anggota otomatis</h3>
<p>Selain mengetik nama, ada <b>Advanced configuration</b>: anggota ditentukan dari izin item yang dipunyai orang di workspace itu. Ini disebut virtual member. Pilihannya: <b>Read, Write, Reshare, Execute, ReadAll</b>. Kalau kamu mencentang beberapa, orang itu harus punya <b>semuanya</b>. Mencentang ReadAll dan Write berarti: hanya yang punya ReadAll <i>dan</i> Write. Contoh: kamu mencentang ReadAll dan Write. Sinta hanya punya ReadAll, jadi ia tidak masuk role. Dimas punya keduanya, jadi ia masuk. Anggota otomatis tidak bisa dibuang satu per satu; yang bisa kamu lakukan adalah melepas grup izin itu dari role.</p>
<h3>Izin ReadWrite</h3>
<p>Dipakai untuk memberi Viewer atau pemegang Read hak menulis pada tabel atau folder tertentu. Lewat notebook Spark, penjelajah berkas OneLake, atau API OneLake, ia bisa membuat, menghapus, mengganti nama folder atau tabel, mengunggah atau mengubah berkas, dan mengelola shortcut. Untuk Admin, Member, atau Contributor, ReadWrite tidak menambah apa pun karena mereka sudah bisa menulis. Role ber-ReadWrite <b>tidak bisa</b> memakai saringan baris atau kolom.</p>
<h3>Batas dan waktu tunggu</h3>
<div class="tw"><table class="t"><thead><tr><th>Hal</th><th>Angka</th></tr></thead><tbody>
<tr><td>Role per item</td><td>250, bisa diminta naik sampai 1.000 lewat Azure Support.</td></tr>
<tr><td>Anggota per role</td><td>500 pengguna atau grup.</td></tr>
<tr><td>Izin per role</td><td>500.</td></tr>
<tr><td>Perubahan definisi role</td><td>Sekitar 5 menit.</td></tr>
<tr><td>Perubahan anggota grup</td><td>Sekitar 1 jam, dan beberapa mesin menyimpan sementara sehingga bisa butuh 1 jam lagi.</td></tr>
</tbody></table></div>
<h3>Syarat lingkungan</h3>
<ul>
<li>Notebook Spark butuh environment versi 3.5 atau lebih baru dengan Fabric runtime 1.3.</li>
<li>Kalau role diberikan ke tamu dari luar (B2B guest), pengaturan kolaborasi luar di Microsoft Entra harus disetel sesuai petunjuk Microsoft.</li>
<li>Distribution list di role tidak bisa dibaca anggotanya oleh SQL analytics endpoint, jadi anggotanya dianggap bukan anggota di sana. Hal yang sama berlaku untuk Direct Lake lewat SQL.</li>
<li>Untuk tabel dengan saringan baris atau kolom, pakai lakehouse yang berskema, karena yang tidak berskema tidak bisa mempratinjau datanya.</li>
</ul>
<aside class="soal"><p><b>Di soal ujian.</b> “Members must have both ReadAll and Write” berarti dua kotak dicentang pada virtual member. “Viewers must be able to write to one folder by using a notebook” mengarah ke ReadWrite.</p></aside>`,
      ],
      cek: { q: "Di Advanced configuration kamu mencentang ReadAll dan Reshare. Siapa yang menjadi anggota otomatis role itu?", opsi: [
        { t: "Semua pengguna workspace yang punya salah satu dari dua izin itu pada item tersebut.", kenapa: "Beberapa kotak berarti syarat digabung dengan “dan”, bukan “atau”." },
        { t: "Hanya pengguna workspace yang punya ReadAll sekaligus Reshare pada item tersebut.", benar: true, kenapa: "Betul. Semua izin yang dicentang wajib dipunyai." },
        { t: "Semua pengguna di organisasi yang punya kedua izin itu pada item mana pun di Fabric.", kenapa: "Anggotanya diambil dari pengguna di workspace itu dengan izin pada item itu." },
      ] },
      latihan: ["fabric-12-29"],
    },
    {
      title: "Kurir boleh baca pengiriman, bukan retur",
      topik: "Folder-level access dan pewarisan",
      cakup: ["1.10","1.15"],
      isi: [
        `<p>Di <code>lh_bronze</code> ada <code>Files/shipments</code> dan <code>Files/returns</code>. Kurir hanya perlu berkas pengiriman. Berkas retur berisi alasan keluhan pelanggan.</p>
<p>Di role <code>KurirReader</code>, pilih Selected data, lalu centang hanya <code>Files/shipments</code>. Memberi akses per folder di OneLake seperti ini disebut <dfn>folder-level access</dfn>.</p>
<h3>Dua arah pengaruhnya</h3>
<p>Izin folder turun ke bawah dan membuka jalan ke atas.</p>
<pre class="file"><code>Files/
  shipments/          &lt;- role membaca di sini
    2026/
      12/
  returns/</code></pre>
<div class="tw"><table class="t"><thead><tr><th>Folder atau berkas</th><th>Kurir bisa?</th><th>Kenapa</th></tr></thead><tbody>
<tr><td>Files/shipments dan seluruh subfoldernya</td><td>Membaca</td><td>Izin diwariskan ke bawah.</td></tr>
<tr><td>Files (folder induk)</td><td>Lewat saja</td><td>Boleh melewati supaya bisa sampai ke shipments.</td></tr>
<tr><td>Files/returns</td><td>Tidak</td><td>Saudara sebelah tidak ikut.</td></tr>
<tr><td>Tables</td><td>Tidak</td><td>Cabang lain, tidak pernah diberi.</td></tr>
</tbody></table></div>
<p>Kalau kurir juga masih anggota DefaultReader, ia tetap melihat semuanya. Ingat, role digabung.</p>
<p>Contoh pembacaannya: kurir menjalankan notebook yang membaca <code>Files/shipments/2026/12</code>, dan berhasil. Baris berikutnya membaca <code>Files/returns</code>, dan gagal karena tidak ada izin. Kalau besok ada folder baru <code>Files/shipments/2027</code>, kurir langsung bisa membacanya tanpa kamu ubah apa pun. Sebaliknya, folder baru <code>Files/invoices</code> tetap tertutup.</p>
<h3>Tabel juga folder, tapi tidak semua folder adalah tabel</h3>
<p>Di OneLake, tabel Delta disimpan sebagai folder. Karena itu kamu mengamankan tabel dan skema dengan cara yang sama seperti folder. Supaya sebuah folder dianggap tabel (dan bisa diberi saringan baris atau kolom), syaratnya:</p>
<ul>
<li>Ada di dalam folder <code>Tables/</code> (di lakehouse berskema, juga di dalam folder skema yang benar).</li>
<li>Punya folder <code>_delta_log</code> berisi catatan transaksi.</li>
<li>Tidak berisi shortcut anak di dalamnya.</li>
</ul>
<p>Kalau saringan baris atau kolom dipasang pada folder yang tidak memenuhi syarat, OneLake menutup aksesnya. Tanpa saringan, folder itu diperlakukan sebagai folder biasa.</p>
<h3>Sisi metadata</h3>
<p>Izin Read membuka data dan keterangan tabelnya. Tanpa akses, datanya tidak pernah keluar. Tapi keterangan seperti nama kolom tidak dijamin tersembunyi total; pesan galat atau tampilan tertentu bisa menyebutnya. Jangan mengandalkan nama folder atau kolom sebagai rahasia.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Soal folder sering menguji dua hal: subfolder ikut terbuka, folder sebelah tidak. “Which folders can the user read?” Jawab: folder yang diberi izin beserta semua di bawahnya.</p></aside>`,
      ],
      cek: { q: "Role hanya memberi Read pada Files/shipments. Anggotanya punya peran Viewer dan tidak ada di DefaultReader. Folder mana yang bisa ia baca?", opsi: [
        { t: "Files/shipments saja, karena izin pada folder tidak ikut turun ke subfolder di bawahnya.", kenapa: "Izin diwariskan ke semua subfolder dan berkas di bawahnya." },
        { t: "Files/shipments dan Files/returns, karena keduanya berada di bawah induk yang sama.", kenapa: "Melewati folder induk tidak membuka saudara sebelahnya." },
        { t: "Files/shipments beserta semua subfolder dan berkas di dalamnya, tanpa folder sebelahnya.", benar: true, kenapa: "Betul. Induk hanya dilewati, tidak dibuka." },
      ] },
      latihan: ["fabric-12-30"],
    },
    {
      title: "Satu role, hanya baris Bandung, tanpa email",
      topik: "Row-level dan column-level security di OneLake",
      cakup: ["1.10","1.15"],
      isi: [
        `<p>Tim penjualan Bandung boleh melihat pelanggan Bandung saja, tanpa email. Harus berlaku di notebook, endpoint, dan laporan. Saatnya memakai saringan di dalam role OneLake security.</p>
<p>Di halaman detail role, pilih menu titik tiga di tabel <code>customers</code>. Untuk baris, pilih <b>Row security</b> lalu tulis aturannya:</p>
<pre class="sql"><code>SELECT * FROM dbo.customers WHERE city = 'Bandung'</code></pre>
<p>Untuk kolom, pilih <b>Column security</b> dan setel kolom <code>email</code> ke <b>Hide</b>. Minimal satu kolom harus tetap tersisa.</p>
<h3>Aturan sintaks saringan baris</h3>
<ul>
<li>Bentuknya selalu <code>SELECT * FROM skema.tabel WHERE ...</code>. Nama skema wajib kalau item mendukung skema, dan nama tabel harus persis sama; kalau tidak, tidak ada baris yang tampil. Nama dengan karakter khusus dibungkus kurung siku.</li>
<li>Paling banyak <b>1.000 karakter</b>.</li>
<li>Operator: <code>=</code>, <code>&lt;&gt;</code>, <code>&gt;</code>, <code>&gt;=</code>, <code>&lt;</code>, <code>&lt;=</code>, <code>IN</code>, <code>NOT</code>, <code>AND</code>, <code>OR</code>. Kata kunci: <code>TRUE</code>, <code>FALSE</code>, <code>BLANK</code>, <code>NULL</code> (dua yang terakhir dipakai dengan <code>IS</code>).</li>
<li>Perbandingan teks <b>tidak membedakan huruf besar kecil</b>.</li>
<li>Aturan <b>tidak bisa dinamis atau lintas tabel</b>. Tidak ada <code>USER_NAME()</code> atau daftar akses seperti di warehouse. Kalau tiap kota butuh saringan berbeda, buat role per kota.</li>
<li>Sintaks yang salah atau tidak cocok dengan tabel membuat tidak ada baris yang tampil, atau galat di SQL analytics endpoint.</li>
<li>Saringan hanya untuk tabel Delta (atau tabel Iceberg yang disajikan sebagai Delta). Pada jenis lain, seluruh tabel diblokir bagi anggota role.</li>
<li>Saran Microsoft: tulis sederhana, pakai kolom angka untuk urutan dan lebih besar/kecil, dan pakai <code>=</code> dengan nilai yang jelas.</li>
</ul>
<h3>SELECT * di tiga pintu</h3>
<p>Data aslinya tiga pelanggan: C01 Andi Bandung, C02 Budi Surabaya, C03 Citra Medan. Anggota role menjalankan <code>SELECT *</code>:</p>
<div class="tw"><table class="t"><thead><tr><th>Pintu</th><th>Hasil</th></tr></thead><tbody>
<tr><td>Notebook Spark</td><td>Berhasil: hanya baris Andi, tanpa kolom email.</td></tr>
<tr><td>SQL analytics endpoint (user's identity mode)</td><td>Galat karena email tersembunyi. Sebut kolomnya (<code>SELECT name, city</code>), dan yang keluar Andi, Bandung.</td></tr>
<tr><td>Semantic model</td><td>Galat untuk kolom yang tidak boleh diakses.</td></tr>
</tbody></table></div>
<p>Perbedaan ini sering jadi soal. Spark membuang kolom tersembunyi diam-diam. Endpoint dan semantic model menolak.</p>
<h3>Hal khusus di Spark</h3>
<ul>
<li>Baca tabel lewat namanya (<code>spark.read.table(...)</code> atau Spark SQL). Membaca langsung lewat alamat <code>abfss://</code> atau <code>DeltaTable.forPath</code> ke tabel yang dilindungi <b>diblokir</b> untuk orang yang bukan peran istimewa.</li>
<li>Anggota role yang tersaring tidak bisa membaca versi lama tabel (time travel). Menulis ke tabel yang dilindungi bisa tidak didukung.</li>
<li>Admin, Member, dan Contributor melihat data penuh di Spark.</li>
</ul>
<h3>Mesin di luar Fabric</h3>
<p>Mesin yang tidak diizinkan diperlakukan sebagai akses pengguna biasa. Kalau pengguna tidak boleh melihat semua baris atau kolom, kuerinya <b>diblokir</b>, bukan disaring.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Kalau soal butuh saringan yang sama untuk Spark dan SQL, jawabannya OneLake security, bukan security policy T-SQL. Kalau butuh saringan yang berubah menurut siapa yang login dari daftar di tabel lain, OneLake security tidak bisa; itu kemampuan T-SQL.</p></aside>`,
      ],
      cek: { q: "Role OneLake security menyembunyikan kolom email. Anggotanya menjalankan SELECT * dari notebook Spark. Apa yang terjadi?", opsi: [
        { t: "Kueri gagal dengan galat izin, sama seperti column-level security di warehouse dengan T-SQL.", kenapa: "Itu perilaku endpoint SQL dan T-SQL. Spark berbeda." },
        { t: "Kueri berhasil, semua kolom tampil, dan isi email disamarkan menjadi teks XXXX.", kenapa: "Menyamarkan isi adalah DDM, dan OneLake security tidak mendukungnya." },
        { t: "Kueri berhasil dan kolom email tidak ikut muncul pada hasilnya sama sekali.", benar: true, kenapa: "Betul. Di Spark, kolom tersembunyi dibuang dari hasil tanpa galat." },
      ] },
      latihan: ["fabric-12-31"],
    },
    {
      title: "Dua role, satu orang: ditambah atau dipotong?",
      topik: "Gabungan beberapa role OneLake security",
      cakup: ["1.15"],
      isi: [
        `<p>Sinta membantu dua tim. Ia masuk role <code>PenjualanBandung</code> dan role <code>PenjualanSurabaya</code>. Apakah ia melihat keduanya, atau tidak satu pun karena dua kota tidak mungkin sekaligus?</p>
<p>Ia melihat keduanya. OneLake menghitungnya dua tahap.</p>
<h3>Tahap 1: di dalam satu role, saringannya dipotong</h3>
<p>Sebuah role hanya memberi yang lolos tabel, baris, <i>dan</i> kolom role itu sekaligus. Kalau role membuka <code>customers</code>, tanpa email, hanya baris Bandung, maka anggotanya mendapat persis irisan itu.</p>
<h3>Tahap 2: antarrole, hasilnya digabung</h3>
<p>Akses dari semua role dijumlahkan. Makin banyak role, makin luas. Tidak ada role yang bisa mengurangi.</p>
<div class="tw"><table class="t"><thead><tr><th>Role yang Sinta punya</th><th>Yang ia lihat</th></tr></thead><tbody>
<tr><td>Role A membuka orders, Role B membuka products</td><td>Kedua tabel.</td></tr>
<tr><td>Role A: customers, city = Bandung. Role B: customers, city = Surabaya</td><td>Saringannya digabung dengan <b>OR</b>: Andi (Bandung) dan Budi (Surabaya). Citra (Medan) tidak.</td></tr>
<tr><td>Role A: customers dengan saringan Bandung. Role B: customers tanpa saringan</td><td>Semua pelanggan. Yang paling longgar menang.</td></tr>
</tbody></table></div>
<h3>Kolom: digabung, kecuali di SQL analytics endpoint</h3>
<p>Contoh: Role A menyembunyikan email. Role B membuka semua kolom.</p>
<div class="tw"><table class="t"><thead><tr><th>Pintu</th><th>Kolom email untuk anggota keduanya</th><th>Cara menggabung</th></tr></thead><tbody>
<tr><td>Spark dan mesin lain</td><td>Terlihat.</td><td>Union (digabung): cukup satu role yang membukanya.</td></tr>
<tr><td>SQL analytics endpoint</td><td>Tidak bisa dibaca.</td><td>Irisan: kalau satu role saja menyembunyikan, endpoint menutupnya.</td></tr>
</tbody></table></div>
<p>Jadi orang yang sama bisa melihat email di notebook tapi tidak di endpoint. Bukan salah sinkronisasi. Memang begitu aturannya.</p>
<h3>Kombinasi yang membuat kueri error</h3>
<p>Ini yang paling berbahaya. OneLake <b>tidak mendukung</b> gabungan dua role yang membuka kolom berbeda pada satu tabel kalau salah satunya juga memasang saringan baris. Halaman lain merumuskannya lebih pendek: satu role punya RLS dan role lain punya CLS tidak didukung. Contohnya:</p>
<div class="tw"><table class="t"><thead><tr><th>Role</th><th>Kolom yang dibuka</th><th>Saringan baris</th></tr></thead><tbody>
<tr><td>Role1</td><td>c1, c2</td><td>Ya, sebagian baris</td></tr>
<tr><td>Role2</td><td>c2, c3</td><td>Tidak</td></tr>
</tbody></table></div>
<p>Orang yang anggota keduanya menerima <b>galat</b> saat mengkueri tabel itu. Obatnya: taruh saringan baris dan kolom yang harus berlaku bersama di <b>satu role</b> yang sama.</p>
<p>Versi TokoKita: di role pertama Sinta mendapat kolom <code>customer_id</code> dan <code>name</code>, hanya baris Bandung. Di role kedua ia mendapat <code>name</code> dan <code>city</code>, semua baris. Ia menjalankan <code>SELECT name FROM dbo.customers</code> dan yang muncul galat, bukan daftar nama.</p>
<h3>Bertemu aturan lain</h3>
<ul>
<li>Peran workspace Admin, Member, atau Contributor mengalahkan role terbatas (selain pengecualian di endpoint).</li>
<li>DefaultReader hanyalah satu role lagi dalam gabungan itu, dan ia membuka semuanya.</li>
<li>Kalau semantic model juga punya aturan sendiri, Direct Lake on OneLake menggabungkan role OneLake dulu, baru memotongnya dengan role model.</li>
</ul>
<aside class="soal"><p><b>Di soal ujian.</b> Ingat tiga kata: <b>gabung</b> antarrole, <b>OR</b> untuk baris, <b>potong</b> untuk kolom di SQL analytics endpoint. Kalau soal menyebut galat setelah pengguna dimasukkan ke role kedua, curigai campuran RLS dan CLS dari role berbeda.</p></aside>`,
      ],
      cek: { q: "Dua role membuka tabel customers untuk Sinta: satu dengan saringan city = 'Bandung', satu dengan city = 'Surabaya'. Tidak ada saringan kolom. Apa yang ia lihat?", opsi: [
        { t: "Pelanggan dari Bandung dan Surabaya, karena saringan baris antarrole digabung dengan OR.", benar: true, kenapa: "Betul. Akses dari beberapa role bertambah, bukan saling memotong." },
        { t: "Tidak ada baris, karena tidak ada pelanggan yang kotanya Bandung sekaligus Surabaya.", kenapa: "Itu kalau saringannya digabung dengan AND. Antarrole memakai OR." },
        { t: "Galat kueri, karena dua role pada tabel yang sama dilarang memasang saringan baris.", kenapa: "Yang tidak didukung campuran saringan baris dan kolom dari role berbeda." },
      ] },
      latihan: ["fabric-12-33"],
    },
    {
      title: "Shortcut-nya kelihatan, isinya ditolak",
      topik: "Keamanan OneLake pada shortcut",
      cakup: ["1.15"],
      isi: [
        `<p>Di <code>lh_gold</code> ada shortcut ke tabel <code>customers</code> milik <code>lh_silver</code> (ingat <a href="#fabric-08">Bab 9</a>). Dimas melihat shortcut itu di daftar, lalu saat dibuka: ditolak. Kenapa bisa terlihat tapi tidak bisa dibaca?</p>
<p>Saat mendaftar isi folder, OneLake tidak memeriksa izin di tujuan. Pemeriksaan terjadi saat kamu <b>membuka</b>. Lalu kamu hanya melihat data yang memang diizinkan.</p>
<h3>Dua cara shortcut meminjam identitas</h3>
<div class="tw"><table class="t"><thead><tr><th>Cara</th><th>Siapa yang dipakai untuk membuka tujuan</th><th>Bawaan untuk</th></tr></thead><tbody>
<tr><td>Passthrough</td><td>Identitas pengguna yang sedang membaca.</td><td>Shortcut OneLake ke OneLake dalam satu organisasi.</td></tr>
<tr><td>Delegated</td><td>Koneksi atau kredensial yang disetel saat shortcut dibuat.</td><td>Shortcut ke luar (misalnya ADLS, Amazon S3, Dataverse) selalu begini. Antartenant juga. OneLake ke OneLake boleh memilih.</td></tr>
</tbody></table></div>
<p>Contoh: Dimas membuka shortcut <code>customers</code>. Pada passthrough, tujuan bertanya “apakah <b>Dimas</b> boleh?”. Kalau Dimas tidak punya role di <code>lh_silver</code>, ia ditolak. Pada delegated, tujuan bertanya “apakah <b>akun di koneksi</b> boleh?”. Dimas tidak perlu role di tujuan, tapi ia tetap dibatasi aturan di sisi shortcut.</p>
<h3>Izin efektif selalu irisan</h3>
<p>Aturan di tempat shortcut berada dan aturan di tujuan dihitung terpisah, lalu yang berlaku adalah <b>irisan</b>-nya. Kalau ada beberapa role, rumusnya: (gabungan role di sisi shortcut) diiris dengan (gabungan role di tujuan). Contoh pada delegated shortcut, sisi tujuan dibaca memakai identitas koneksinya:</p>
<div class="tw"><table class="t"><thead><tr><th>Di sisi shortcut</th><th>Di tujuan</th><th>Yang didapat</th></tr></thead><tbody>
<tr><td>Akses penuh</td><td>Akses penuh</td><td>Akses penuh</td></tr>
<tr><td>Akses penuh</td><td>Hanya kolom c1, c2</td><td>Kolom c1, c2</td></tr>
<tr><td>Hanya kolom c1</td><td>Hanya kolom c1, c2</td><td>Kolom c1</td></tr>
</tbody></table></div>
<p>Di delegated shortcut, saringan kolom bisa dipasang di kedua sisi, sedangkan saringan baris hanya di sisi tujuan.</p>
<h3>Aturan tambahan</h3>
<ul>
<li>Kamu tidak bisa memasang izin OneLake security langsung pada shortcut OneLake ke OneLake. Izin di folder yang memuatnya digabung dengan izin di tujuan.</li>
<li>Kalau item tujuan mendukung OneLake security, pengguna butuh role di sana. Kalau tidak mendukung, ia butuh ReadAll pada item tujuan.</li>
<li>Untuk shortcut ke luar, OneLake security dipasang di atas izin yang diberikan kredensial koneksi. Membuka shortcut luar lewat Spark atau API OneLake juga butuh izin Read pada item yang memuatnya.</li>
<li>Membuat shortcut butuh izin menulis di tempat shortcut dan izin membaca di tujuan.</li>
<li>Peran Admin, Member, dan Contributor tidak dibatasi role OneLake security pada data shortcut, tapi tetap harus punya akses di kedua sisi.</li>
</ul>
<h3>Mesin yang memakai identitas pemilik</h3>
<p>Ada pengecualian. Semantic model Direct Lake lewat SQL dan SQL analytics endpoint di delegated identity mode membuka tujuan memakai <b>identitas pemilik item</b>, bukan identitas pembaca. Kalau butuh identitas pengguna diteruskan sampai ujung, pakai Direct Lake on OneLake atau user's identity mode.</p>
<aside class="soal"><p><b>Di soal ujian.</b> “The user can see the shortcut but receives an access denied error” berarti izin di tujuan kurang. “Effective permission” pada shortcut selalu yang paling sempit dari dua sisi.</p></aside>`,
      ],
      cek: { q: "Dimas punya akses penuh di lakehouse tempat shortcut passthrough berada, tapi di tujuan ia hanya boleh kolom c1 dan c2. Apa yang bisa ia baca?", opsi: [
        { t: "Semua kolom, karena akses penuh di tempat shortcut ikut berlaku sampai ke data tujuan.", kenapa: "Izin di sisi shortcut tidak bisa menimpa batasan di tujuan." },
        { t: "Kolom c1 dan c2 saja, karena yang berlaku adalah irisan izin di kedua sisi.", benar: true, kenapa: "Betul. Yang paling sempit menentukan." },
        { t: "Tidak ada kolom sama sekali, karena dua sisi dengan izin berbeda dianggap bentrok.", kenapa: "Perbedaan izin tidak membuat bentrok. Ia diiris." },
      ] },
      latihan: ["fabric-12-35"],
    },
    {
      title: "Kenapa aturanku tidak berlaku?",
      topik: "Aturan mana berlaku di jalur mana",
      cakup: ["1.15","1.10","1.11","1.9"],
      isi: [
        `<p>Ini pertanyaan yang akan paling sering kamu dengar setelah semua aturan terpasang. Jawabannya hampir selalu soal <b>jalur</b>, <b>mode</b>, atau <b>peran</b>. Periksa tiga itu sebelum menyalahkan aturannya.</p>
<h3>Tabel jalur</h3>
<div class="tw"><table class="t"><thead><tr><th>Jalur baca</th><th>Aturan T-SQL (GRANT, CLS, security policy, DDM)</th><th>Role OneLake security</th><th>Izin yang dibutuhkan</th></tr></thead><tbody>
<tr><td>Notebook Spark atau API OneLake</td><td>Tidak berlaku.</td><td>Berlaku untuk Viewer dan pemegang Read.</td><td>ReadAll (lewat DefaultReader) atau role.</td></tr>
<tr><td>SQL analytics endpoint, delegated identity mode</td><td>Berlaku.</td><td>Tidak dipakai; data dibaca dengan identitas pemilik.</td><td>Read plus ReadData atau GRANT.</td></tr>
<tr><td>SQL analytics endpoint, user's identity mode</td><td>Pada tabel tidak berlaku; pada view, procedure, dan fungsi masih GRANT.</td><td>Berlaku, termasuk saringan baris untuk semua orang.</td><td>Read plus role.</td></tr>
<tr><td>Warehouse</td><td>Berlaku.</td><td>Tidak mendukung warehouse.</td><td>Read plus ReadData atau GRANT.</td></tr>
<tr><td>Eventhouse atau KQL database</td><td>Tidak berlaku.</td><td>Ditegakkan untuk data OneLake yang dibacanya.</td><td>Peran workspace dan peran akses KQL database sendiri.</td></tr>
</tbody></table></div>
<p>Peran workspace dan izin item tetap menentukan siapa bisa sampai ke pintu mana pun.</p>
<h3>Direct Lake, dua jenis</h3>
<div class="tw"><table class="t"><thead><tr><th>Jenis</th><th>Cara memeriksa izin</th><th>Kalau ada aturan SQL</th></tr></thead><tbody>
<tr><td>Direct Lake lewat SQL analytics endpoint</td><td>Lewat endpoint. Butuh Read pada item dan SELECT pada tabel.</td><td>Tabel atau kolom yang dibatasi CLS/izin objek: galat (halaman CLS warehouse menulis beralih ke DirectQuery, lihat section column-level security). Tabel dengan RLS atau view: beralih ke DirectQuery.</td></tr>
<tr><td>Direct Lake on OneLake</td><td>Lewat OneLake security. Kalau OneLake security tidak aktif, butuh Read dan ReadAll.</td><td>Tidak bisa beralih ke DirectQuery. Halaman Microsoft menulis: kalau ada tabel ber-RLS di SQL analytics endpoint, visual laporan gagal.</td></tr>
</tbody></table></div>
<p>Kalau model memakai koneksi dengan identitas tetap (bukan identitas tiap pembaca), yang diperiksa adalah identitas tetap itu. Pembaca tidak perlu akses ke lakehouse-nya. Contoh: model disambungkan memakai satu akun layanan. Bu Ratna membuka laporan, dan yang diperiksa di lakehouse adalah izin akun layanan itu, bukan izin Bu Ratna.</p>
<h3>Kasus yang sering menjebak</h3>
<ul>
<li><b>DENY di endpoint, Dimas tetap baca di notebook.</b> Izin T-SQL tidak membatasi Spark. Obat: OneLake security, atau cabut ReadAll.</li>
<li><b>Admin melihat tabel kosong.</b> Security policy berlaku untuk semua orang.</li>
<li><b>Admin melihat data asli walaupun dimask.</b> Admin, Member, Contributor memegang CONTROL.</li>
<li><b>Contributor tidak terkena role OneLake security.</b> Wajar. Kalau harus dibatasi, ubah perannya menjadi Viewer atau cukup share.</li>
<li><b>Role terbatas tidak bekerja.</b> Orangnya masih di DefaultReader atau masuk role lain yang lebih longgar.</li>
<li><b>Shortcut ke data ber-RLS macet di endpoint.</b> Endpoint masih delegated identity mode.</li>
<li><b>Data warehouse bocor lewat shortcut.</b> Aturan SQL warehouse tidak ikut ke OneLake.</li>
<li><b>Sudah dicabut tapi masih bisa.</b> Izin item butuh sampai dua jam, peran workspace berlaku saat login berikutnya, role OneLake butuh sekitar 5 menit.</li>
</ul>
<aside class="soal"><p><b>Di soal ujian.</b> Baca soal dengan urutan: (1) lewat apa ia membaca, (2) mode endpoint-nya apa, (3) apa perannya dan izin itemnya. Baru pilih aturan yang tepat.</p></aside>`,
      ],
      cek: { q: "Dimas, Contributor, dimasukkan ke role OneLake security yang hanya membuka tabel orders. Dari notebook ia masih membaca customers. Apa sebabnya?", opsi: [
        { t: "Role OneLake security baru berlaku setelah semantic model di-refresh oleh pemiliknya.", kenapa: "Role tidak bergantung pada refresh model untuk berlaku di notebook." },
        { t: "Peran Contributor sudah memberi akses baca dan tulis atas semua data, di luar role itu.", benar: true, kenapa: "Betul. Turunkan perannya, atau beri akses lewat share, kalau ia perlu dibatasi." },
        { t: "Endpoint SQL-nya masih delegated mode, sehingga Spark mengabaikan seluruh role.", kenapa: "Mode endpoint hanya mengatur endpoint, bukan notebook." },
      ] },
      latihan: ["fabric-12-36"],
    },
  ],
  perintah: [
    { kelompok: "Izin per objek (T-SQL)", bentuk: "GRANT SELECT ON OBJECT::dbo.products TO [akun];\nDENY SELECT ON OBJECT::dbo.customers TO [akun];\nREVOKE SELECT ON OBJECT::dbo.customers FROM [akun];", arti: "Memberi, melarang, dan mencabut pemberian atau larangan yang pernah dibuat." },
    { bentuk: "CREATE ROLE analis_penjualan;\nALTER ROLE analis_penjualan ADD MEMBER [akun];", arti: "Membuat kelompok, lalu memasukkan orang ke dalamnya. Izin cukup diberikan ke kelompoknya." },
    { bentuk: "GRANT EXECUTE ON OBJECT::dbo.usp_total_per_status TO [akun];", arti: "Boleh menjalankan stored procedure itu." },
    { bentuk: "SELECT * FROM sys.fn_my_permissions('dbo.orders', 'Object');", arti: "Daftar izinmu sendiri pada satu tabel." },
    { kelompok: "Per kolom", bentuk: "GRANT SELECT ON dbo.customers (customer_id, name, city) TO [akun];\nDENY SELECT ON dbo.customers (email) TO [akun];", arti: "Column-level security: hanya kolom tertentu yang boleh atau tidak boleh dibaca." },
    { kelompok: "Per baris", bentuk: "CREATE FUNCTION security.fn_filter_kota(@kota AS varchar(50))\nRETURNS TABLE WITH SCHEMABINDING AS\nRETURN SELECT 1 AS boleh … WHERE a.email = USER_NAME();", arti: "Fungsi penyaring. Baris terlihat kalau fungsi ini mengembalikan satu baris untuk pengguna itu." },
    { bentuk: "CREATE SECURITY POLICY security.filter_kota\nADD FILTER PREDICATE security.fn_filter_kota(city) ON dbo.order_city\nWITH (STATE = ON);", arti: "Memasang fungsi itu ke tabel, sehingga semua query ke tabel itu tersaring." },
    { kelompok: "Topeng data", bentuk: "ALTER TABLE dbo.customers ALTER COLUMN email ADD MASKED WITH (FUNCTION = 'email()');\nALTER TABLE dbo.customers ALTER COLUMN email DROP MASKED;", arti: "Memasang dan melepas topeng pada satu kolom." },
    { bentuk: "default()\nemail()\nrandom(1, 12)\npartial(1,\"XXXX\",0)", arti: "Empat bentuk topeng. Pada <code>partial</code>, angka di depan dan belakang adalah jumlah huruf yang tetap terlihat." },
    { bentuk: "GRANT UNMASK ON dbo.customers (email) TO [akun];", arti: "Mengizinkan seseorang melihat nilai aslinya, di sini hanya untuk satu kolom." },
  ],
  tsql: [],
  summary: [
    "Least privilege: pilih izin paling kecil yang cukup, dari login, workspace, item, sampai data.",
    "Conditional Access memeriksa syarat login; peran workspace menentukan kuasa setelah masuk.",
    "Viewer membaca lewat SQL, tidak lewat Spark; Contributor mengerjakan; Member menambah orang; Admin mengurus workspace.",
    "Orang di beberapa grup mendapat peran tertinggi, dan satu workspace menampung paling banyak 1.000 pengguna atau grup.",
    "Share memberi akses satu item; izin dari peran workspace tidak bisa dicabut dari halaman item.",
    "ReadData untuk T-SQL, ReadAll untuk Spark dan OneLake, dan keduanya terpisah.",
    "Penerima share warehouse mengakses dengan identitas pemilik item.",
    "DENY menang atas GRANT, kecuali GRANT kolom yang dijalankan sesudah DENY tabel. REVOKE hanya menghapus keduanya.",
    "SELECT * pada tabel dengan kolom terlarang di T-SQL menghasilkan galat.",
    "Security policy menyaring baris untuk semua orang, termasuk Admin.",
    "DDM menyamarkan tampilan, tidak mengubah data, dan tidak menahan orang yang menebak.",
    "OneLake security hanya memberi (Grant); role digabung, dan DefaultReader bisa membuka semuanya.",
    "Di SQL analytics endpoint, mode menentukan apakah izin SQL atau role OneLake yang berlaku.",
    "Izin T-SQL tidak membatasi Spark; periksa jalur, mode, dan peran sebelum menyalahkan aturan.",
  ],
  jebakan: [
    "Memberi peran workspace padahal orangnya hanya butuh satu item.",
    "Mengira GRANT mengurangi akses orang yang sudah punya ReadData.",
    "Mengira izin SQL (DENY, CLS, RLS) membatasi notebook Spark.",
    "Membuat role terbatas padahal DefaultReader masih mencakup orang itu.",
    "Mengira Admin dikecualikan dari security policy RLS.",
    "Mengira DDM sama dengan melarang membaca kolom.",
    "Mengira role OneLake security membatasi Admin, Member, atau Contributor di Spark.",
    "Menganggap Read sama dengan bisa membaca data.",
    "Memberi share warehouse langsung ke service principal.",
    "Menganggap CLS membuang kolom diam-diam di T-SQL.",
  ],
  lanjut: [
    { judul: "Secure Data Access in Microsoft Fabric", url: "https://learn.microsoft.com/en-us/training/modules/secure-data-access-in-fabric/", menit: 70 },
    { judul: "Secure a Microsoft Fabric data warehouse", url: "https://learn.microsoft.com/en-us/training/modules/secure-data-warehouse-in-microsoft-fabric/", menit: 74 },
    { judul: "Secure data in a data warehouse", url: "https://microsoftlearning.github.io/mslearn-fabric/Instructions/Labs/06d-secure-data-warehouse.html", ket: "Sekitar 45 menit, cukup kapasitas trial. Akun kedua dengan peran Viewer bersifat opsional." },
    { judul: "Secure data access in Microsoft Fabric", url: "https://microsoftlearning.github.io/mslearn-fabric/Instructions/Labs/19-secure-data-access.html", ket: "Sekitar 45 menit. Langkah untuk Viewer butuh dua akun." },
  ],
  sumber: [
    { judul: "Roles in workspaces", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/roles-workspaces" },
    { judul: "Give users access to workspaces", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/give-access-workspaces" },
    { judul: "Share items", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/share-items" },
    { judul: "Lakehouse sharing", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-sharing" },
    { judul: "Share your warehouse and manage permissions", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/share-warehouse-manage-permissions" },
    { judul: "SQL granular permissions", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/sql-granular-permissions" },
    { judul: "Column-level security", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/column-level-security" },
    { judul: "Row-level security", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/row-level-security" },
    { judul: "Dynamic data masking", url: "https://learn.microsoft.com/en-us/fabric/data-warehouse/dynamic-data-masking" },
    { judul: "OneLake security: get started", url: "https://learn.microsoft.com/en-us/fabric/onelake/security/get-started-security" },
    { judul: "OneLake security access control model", url: "https://learn.microsoft.com/en-us/fabric/onelake/security/data-access-control-model" },
    { judul: "Create and manage OneLake security roles", url: "https://learn.microsoft.com/en-us/fabric/onelake/security/create-manage-roles" },
    { judul: "OneLake security for SQL analytics endpoints", url: "https://learn.microsoft.com/en-us/fabric/onelake/security/sql-analytics-endpoint-onelake-security" },
    { judul: "OneLake shortcut security", url: "https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcut-security" },
    { judul: "Direct Lake security integration", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/direct-lake-security-integration" },
    { judul: "Conditional Access in Fabric", url: "https://learn.microsoft.com/en-us/fabric/security/security-conditional-access" },
  ],
  drills,
};
