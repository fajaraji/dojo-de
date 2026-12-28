// Bagian Fabric, dibuat dari bab persiapan ujian DP-700 yang faktanya diperiksa ke dokumentasi resmi pada 28 Des 2026. Daftar halaman resminya ada di sumber.
import { drills } from "./soal/fabric-08.js";

export default {
  id: "fabric-08",
  part: "fabric",
  title: "Shortcut, mirroring, dan memilih tempat simpan",
  topik: "OneLake shortcut: internal dan external, Shortcut di folder Tables, folder Files, dan KQL database, Passthrough dan delegated identity, Membuat shortcut lewat portal, cloud connection, dan REST API, Baca, tulis, hapus, dan target yang berubah, Shortcut caching",
  lead: "Data TokoKita ada di mana-mana: database aplikasi di Azure, berkas kurir di penyimpanan mitra, foto di Amazon S3, dan sebagian di workspace tim lain. Menyalin semuanya terasa aman, sampai tagihannya datang dan salinannya basi.",
  pembuka: `<p>Data TokoKita ada di mana-mana: database aplikasi di Azure, berkas kurir di penyimpanan mitra, foto di Amazon S3, dan sebagian di workspace tim lain. Menyalin semuanya terasa aman, sampai tagihannya datang dan salinannya basi.</p>
<p>Di bab ini kamu belajar memutuskan: mana yang cukup ditunjuk, mana yang diikuti terus, dan mana yang memang harus disalin. Lalu memilih tempat menyimpannya, alat mengolahnya, dan setelan OneLake yang menjaga biaya serta keamanannya.</p>`,
  minutes: 90,
  goals: [
    "Membuat dan mengelola shortcut, dan tahu siapa yang diperiksa izinnya saat shortcut dibuka.",
    "Membedakan database, metadata, dan open mirroring, serta mana yang benar-benar menyalin data.",
    "Menyiapkan mirroring Azure SQL Database dan menulis berkas open mirroring dengan benar.",
    "Memilih shortcut, mirroring, atau Copy untuk sebuah permintaan.",
    "Memilih tempat simpan dan alat transformasi dari kebutuhan yang diceritakan orang.",
    "Mengatur diagnostics, lifecycle, soft delete, SAS, dan simpanan shortcut di workspace.",
  ],
  terms: [
    { term: "internal shortcut", def: "Shortcut yang targetnya juga ada di OneLake." },
    { term: "external shortcut", def: "Shortcut yang targetnya di luar OneLake, misalnya Amazon S3 atau ADLS Gen2." },
    { term: "passthrough", def: "Model shortcut yang meneruskan identitas pemakai ke target, sehingga izin pemakai itu sendiri yang diperiksa." },
    { term: "delegated identity", def: "Model shortcut yang mengakses target memakai satu identitas perantara yang sudah diatur, bukan identitas tiap pemakai." },
    { term: "shortcut caching", def: "Simpanan sementara berkas dari external shortcut tertentu supaya tidak diunduh berulang dari sumber." },
    { term: "shortcut transformations", def: "Fitur yang mengubah berkas di balik shortcut menjadi tabel Delta dan menjaganya sinkron." },
    { term: "database mirroring", def: "Mirroring yang benar-benar menyalin data sebuah database ke OneLake dan terus mengikuti perubahannya." },
    { term: "metadata mirroring", def: "Mirroring yang hanya menyalin daftar katalog, schema, dan tabel; datanya dibaca di tempat lewat shortcut." },
    { term: "open mirroring", def: "Mirroring yang perubahannya ditulis sendiri oleh aplikasi ke landing zone, lalu Fabric menggabungkannya." },
    { term: "replica", def: "Salinan data yang terus dijaga sama dengan sumbernya." },
    { term: "landing zone", def: "Folder di OneLake tempat aplikasi menaruh berkas perubahan untuk open mirroring." },
    { term: "decision guide", def: "Panduan resmi Microsoft berisi tabel dan skenario untuk memilih layanan." },
    { term: "Cosmos DB in Fabric", def: "Database NoSQL di Fabric untuk dokumen tanpa schema tetap dan data vektor; datanya otomatis muncul di OneLake." },
    { term: "materialized lake view", def: "Kueri yang hasilnya disimpan sebagai tabel Delta di lakehouse dan disegarkan Fabric sesuai urutan ketergantungan." },
    { term: "OneLake workspace settings", def: "Setelan OneLake pada sebuah workspace, di tab OneLake dalam Workspace settings." },
    { term: "OneLake diagnostics", def: "Pencatatan akses data OneLake sebagai berkas JSON ke sebuah lakehouse." },
    { term: "lifecycle policy", def: "Kumpulan aturan yang otomatis memindahkan berkas ke storage tier lain berdasarkan umur atau aksesnya." },
    { term: "storage tier", def: "Kelas penyimpanan (Hot, Cool, Cold) dengan biaya simpan dan biaya baca yang berbeda." },
    { term: "soft delete", def: "Penahanan berkas yang dihapus selama beberapa hari sehingga masih bisa dipulihkan." },
    { term: "SAS token", def: "Token akses sementara yang menempel di alamat berkas, berisi izin dan masa berlakunya." },
  ],
  introduces: [],
  sections: [
    {
      title: "Berkas kurir 500 GB, haruskah disalin dulu?",
      topik: "OneLake shortcut: internal dan external",
      cakup: ["2.6"],
      isi: [
        `<p>Senin pagi ada tiga permintaan sekaligus. Dimas butuh tabel <code>orders</code> milik lakehouse <code>lh_silver</code> di workspace-nya. Mitra kurir menaruh berkas pengiriman di penyimpanan Azure milik mereka. Foto bukti kirim ada di Amazon S3, penyimpanan berkas di cloud milik Amazon.</p>
<p>Cara paling gampang kelihatannya: salin semuanya ke lakehouse-mu. Coba hitung dulu. Berkas kurir saja 500 GB. Kalau disalin, ada 500 GB di sumber dan 500 GB lagi di tempatmu. Tiap malam kamu juga harus menyalin yang baru, dan salinanmu selalu tertinggal dari aslinya.</p>
<p>Ada jalan lain. Kamu membuat penunjuk di lakehouse. Penunjuk itu tampak seperti folder biasa. Saat dibuka, isinya dibaca langsung dari tempat asalnya. Penunjuk ini sudah kamu kenal namanya: shortcut.</p>
<ol class="alur"><li>Notebook membuka folder kurir</li><li>Shortcut di lh_bronze</li><li>Berkas asli di penyimpanan kurir</li></ol>
<p>Jadi tidak ada salinan kedua, tidak ada jadwal salin, dan yang kamu baca selalu isi yang sekarang.</p>
<h3>Dua istilah arah</h3>
<p>Dalam bahasa shortcut, tempat yang ditunjuk disebut <b>target</b>. Tempat shortcut itu muncul disebut <b>shortcut path</b>.</p>
<p>Kalau targetnya ada di OneLake juga, namanya <dfn>internal shortcut</dfn>. Contohnya permintaan Dimas. Kalau targetnya di luar OneLake, namanya <dfn>external shortcut</dfn>. Contohnya berkas kurir dan foto di S3.</p>
<h3>Daftar targetnya</h3>
<div class="tw"><table class="t"><thead><tr><th>Jenis</th><th>Targetnya bisa berupa</th></tr></thead><tbody>
<tr><td>internal shortcut</td><td>Lakehouse, Warehouse, KQL database, mirrored database, mirrored Azure Databricks catalog (daftar tabel Databricks yang dicerminkan ke Fabric), semantic model, dan SQL database.</td></tr>
<tr><td>external shortcut</td><td>Azure Data Lake Storage (ADLS) Gen2, Azure Blob Storage, Amazon S3, penyimpanan yang cara aksesnya meniru S3 (S3 compatible), Google Cloud Storage (GCS), Dataverse (database di balik aplikasi Dynamics 365 dan Power Apps), tabel berformat Iceberg, serta OneDrive dan SharePoint.</td></tr>
<tr><td>external shortcut lewat gateway</td><td>Penyimpanan di server kantor atau di jaringan tertutup, lewat on-premises data gateway.</td></tr>
</tbody></table></div>
<p>Internal shortcut boleh menunjuk ke folder di item yang sama, di item lain, bahkan di workspace lain. Jenis itemnya juga tidak harus sama. Contoh: shortcut di lakehouse menunjuk ke data di warehouse.</p>
<h3>Siapa yang bisa memakainya</h3>
<p>Buat mesin yang membaca, shortcut tidak terasa berbeda dari folder. Spark, SQL, KQL, Power BI, dan program dari luar Fabric yang memakai alamat OneLake bisa membacanya. Data yang berubah di sumber, termasuk kolom baru pada tabel, ikut terlihat tanpa kamu sentuh. Jedanya bisa bervariasi, tergantung sumber dan jaringan.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Frasa <i>without copying the data</i> (tanpa menyalin data) atau <i>the data must remain in the source</i> (data harus tetap di tempat asalnya) mengarah ke shortcut. Kalau soal meminta data <b>disimpan</b> di OneLake, shortcut bukan jawabannya.</p></aside>
<details class="lanjut"><summary>Siapa saja dan data apa yang dipakai di bagian Fabric</summary>
<p>TokoKita di bagian ini menjual kopi, teh, dan bahan minuman. Datanya sengaja kecil supaya setiap angka bisa kamu hitung sendiri, jadi berbeda dengan database TokoKita yang kamu query di bab-bab SQL. Kode di bagian ini dibaca, bukan dijalankan di halaman, karena butuh Fabric.</p>
<ul><li><b>Bu Ratna</b>: pemilik toko, bertanya soal angka penjualan.</li><li><b>Dimas</b>: analis yang membuat laporan.</li><li><b>Sinta</b>: mengurus aplikasi toko dan databasenya.</li><li><b>Bayu</b>: admin Fabric di kantor.</li></ul>
<div class="tw"><table class="t"><tr><th>order_id</th><th>customer_id</th><th>order_date</th><th>status</th><th class="num">total_amount</th></tr>
<tr><td>1001</td><td>C01</td><td>2026-11-02</td><td>paid</td><td class="num">170.000</td></tr><tr><td>1002</td><td>C02</td><td>2026-11-02</td><td>paid</td><td class="num">30.000</td></tr><tr><td>1003</td><td>C01</td><td>2026-11-03</td><td>cancelled</td><td class="num">45.000</td></tr><tr><td>1004</td><td>C03</td><td>2026-11-03</td><td>paid</td><td class="num">255.000</td></tr><tr><td>1005</td><td>C02</td><td>2026-11-03</td><td>pending</td><td class="num">85.000</td></tr></table></div>
<p>Pelanggan: C01 Andi (Bandung), C02 Budi (Surabaya), C03 Citra (Medan). Produk: K01 Kopi Gayo 85.000, K02 Teh Melati 30.000, K03 Gula Aren 45.000.</p></details>`,
      ],
      cek: { q: "Tim pemasaran butuh membaca folder kampanye yang ada di Amazon S3. Mereka tidak mau menyimpan salinan di Fabric. Apa yang kamu buat?", opsi: [
        { t: "Copy job yang memindahkan folder itu ke lakehouse setiap malam, lalu tim membaca hasilnya di sana.", kenapa: "Datanya memang jadi bisa dibaca, tapi ada salinan kedua di OneLake, dan isinya tertinggal sampai satu hari." },
        { t: "External shortcut di lakehouse yang menunjuk ke folder S3 itu.", benar: true, kenapa: "Betul. Targetnya di luar OneLake, jadi external shortcut, dan datanya dibaca di tempat." },
        { t: "Internal shortcut di lakehouse, karena pembacanya adalah pengguna Fabric.", kenapa: "Yang menentukan internal atau external adalah letak target, bukan siapa pembacanya. S3 ada di luar OneLake." },
      ] },
      latihan: ["fabric-08-10"],
    },
    {
      title: "Shortcut-nya ada, tapi tabelnya tidak muncul",
      topik: "Shortcut di folder Tables, folder Files, dan KQL database",
      cakup: ["2.6"],
      isi: [
        `<p>Kamu membuat shortcut ke tabel <code>orders</code>. Folder itu muncul, tapi Dimas tidak bisa memilihnya sebagai tabel di SQL. Berkas Parquet-nya terlihat jelas. Apa yang salah? Hampir selalu soal <b>di mana</b> shortcut itu ditaruh, atau <b>namanya</b>.</p>
<p>Shortcut bisa dibuat di dua jenis item: lakehouse dan KQL database. Di lakehouse ada dua folder utama, dan aturannya berbeda.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang dibandingkan</th><th>Folder Tables</th><th>Folder Files</th></tr></thead><tbody>
<tr><td>Letak shortcut</td><td>Hanya di tingkat paling atas. Di dalam subfolder tidak bisa.</td><td>Di tingkat mana saja, sedalam apa pun.</td></tr>
<tr><td>Dikenali jadi tabel?</td><td>Ya, kalau target berisi format tabel yang didukung, misalnya Delta. Daftar tabel dan kolomnya disinkronkan otomatis.</td><td>Tidak ada pengenalan tabel. Yang terlihat cuma folder dan berkas.</td></tr>
<tr><td>Isinya cocok</td><td>Data tabel, biasanya dari OneLake.</td><td>Data format apa saja, internal maupun external.</td></tr>
</tbody></table></div>
<p>Contoh: shortcut <code>Tables/orders</code> bisa. Shortcut <code>Tables/arsip/orders</code> tidak bisa, kecuali kasus schema di bawah ini.</p>
<h3>Dua pengecualian yang sering ditanyakan</h3>
<ul>
<li><b>Nama berisi spasi.</b> Delta tidak mendukung nama tabel berspasi. Shortcut bernama <code>order kurir</code> di Tables tidak dikenali sebagai tabel. Pakai <code>order_kurir</code>.</li>
<li><b>Lakehouse ber-schema.</b> Di lakehouse yang schema-nya diaktifkan (ingat lakehouse schema di <a href="#fabric-02">Bab 3</a>), kamu bisa membuat <b>schema shortcut</b>. Ia menunjuk ke folder induk berisi banyak tabel, dan semua tabelnya muncul di bawah satu schema. Schema shortcut tidak bisa dibuat di lakehouse tanpa schema.</li>
</ul>
<h3>Membaca shortcut</h3>
<p>Misal shortcut <code>orders</code> ada di folder Tables. Di notebook:</p>
<pre class="py"><code>df = spark.read.format("delta").load("Tables/orders")
df.filter("status = 'paid'").count()</code></pre>
<p>Baris pertama membaca folder shortcut sebagai tabel Delta. Baris kedua menghitung pesanan yang sudah dibayar. Dari lima pesanan TokoKita, hasilnya 3 (1001, 1002, dan 1004). Lewat SQL analytics endpoint, tabel yang sama bisa dikueri dengan T-SQL seperti tabel lain.</p>
<h3>Di KQL database</h3>
<p>Shortcut muncul di folder <b>Shortcuts</b> milik database. KQL memperlakukannya sebagai tabel yang datanya ada di luar, dan memanggilnya dengan fungsi <code>external_table()</code>:</p>
<pre class="kql"><code>external_table('orders')
| where status == "paid"
| count</code></pre>
<p>Baris pertama menunjuk shortcut bernama <code>orders</code>, bukan tabel biasa. Dua baris berikutnya menyaring dan menghitung, hasilnya juga 3. Menulis <code>orders</code> saja tanpa fungsi itu tidak menunjuk ke shortcut.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Menaruh shortcut ke berkas CSV di folder Tables lalu berharap muncul sebagai tabel. Pengenalan otomatis butuh format tabel seperti Delta. CSV mentah taruh di Files.</p></aside>`,
      ],
      cek: { q: "Kamu ingin shortcut ke folder berisi tabel Delta muncul sebagai tabel yang bisa dikueri. Lakehouse-mu tidak memakai schema. Di mana kamu membuatnya?", opsi: [
        { t: "Di folder Files pada subfolder per sumber data, supaya rapi dan tetap dikenali sebagai tabel.", kenapa: "Di Files memang bebas menaruhnya, tapi di sana tidak ada pengenalan tabel." },
        { t: "Di tingkat teratas folder Tables, dengan nama tanpa spasi.", benar: true, kenapa: "Betul. Di Tables, shortcut ke data Delta dikenali otomatis, asal letaknya di tingkat teratas dan namanya tanpa spasi." },
        { t: "Di subfolder di bawah folder Tables, supaya tabel dari satu sumber terkumpul jadi satu.", kenapa: "Subfolder di Tables tidak didukung untuk shortcut. Pengelompokan seperti itu dilakukan dengan schema di lakehouse ber-schema." },
      ] },
      latihan: ["fabric-08-01"],
    },
    {
      title: "Dimas bisa membuka shortcut, tapi Sari ditolak",
      topik: "Passthrough dan delegated identity",
      cakup: ["2.6"],
      isi: [
        `<p>Kamu membuat shortcut ke tabel gaji kurir di workspace lain. Dimas bisa membukanya. Sari, anak baru di tim yang sama dengan Dimas, mendapat pesan ditolak, padahal shortcut-nya sama persis. Kenapa bisa begitu?</p>
<p>Karena yang diperiksa di ujung target adalah <b>Sari sendiri</b>, bukan shortcut-nya. Sari belum punya izin baca di lakehouse asal. Saat shortcut dibuka, identitasnya diteruskan ke target, dan target menolaknya.</p>
<p>Cara meneruskan identitas pemakai seperti ini disebut <dfn>passthrough</dfn>. Ini bawaan untuk shortcut OneLake ke OneLake dalam satu tenant. Enaknya, pemilik data tetap memegang kendali, dan izin tidak perlu ditulis ulang di tempat lain.</p>
<h3>Cara sebaliknya</h3>
<p>Bayu ingin tim pemasaran membaca folder itu tanpa harus memberi tiap orang izin di lakehouse asal. Shortcut dibuat dengan satu akun tetap, misalnya service principal. Siapa pun yang membuka shortcut, target hanya melihat akun itu. Ini namanya <dfn>delegated identity</dfn>: hak akses "dititipkan" ke satu identitas perantara, bisa berupa akun organisasi, service principal, atau kunci akun.</p>
<div class="tw"><table class="t"><thead><tr><th>Jenis shortcut</th><th>Model</th></tr></thead><tbody>
<tr><td>OneLake ke OneLake, satu tenant</td><td>passthrough sebagai bawaan. Bisa memilih delegated identity saat membuat (preview per Desember 2026).</td></tr>
<tr><td>OneLake ke OneLake, beda tenant</td><td>Selalu delegated identity.</td></tr>
<tr><td>Ke luar Fabric (S3, GCS, ADLS, dan lainnya)</td><td>Selalu delegated identity.</td></tr>
</tbody></table></div>
<p>Catatan soal status: halaman cara membuat shortcut menandai delegated identity untuk satu tenant sebagai preview. Halaman keamanan shortcut tidak menyebut kata preview.</p>
<p>Mau berganti model? Tidak bisa diubah. <b>Hapus shortcut-nya, lalu buat ulang</b> dengan model yang baru.</p>
<h3>Izin yang berlaku</h3>
<div class="tw"><table class="t"><thead><tr><th>Kegiatan</th><th>Di lokasi shortcut</th><th>Di target</th></tr></thead><tbody>
<tr><td>Membuat shortcut</td><td>Izin Write pada item (atau izin baca-tulis pada data itu)</td><td>Izin Read. Untuk item yang tidak punya aturan akses per folder, ini izin baca seluruh data item.</td></tr>
<tr><td>Menghapus shortcut</td><td>Izin Write pada item (atau izin baca-tulis pada data itu)</td><td>Tidak perlu apa pun.</td></tr>
</tbody></table></div>
<p>Saat membaca atau menulis, yang berlaku adalah <b>izin yang paling ketat</b> dari kedua sisi. Contoh: Sari boleh baca-tulis di lakehouse-mu, tapi cuma boleh baca di target. Lewat shortcut ia hanya bisa membaca. Kebalikannya juga sama: baca-tulis di target tidak menolong kalau di lakehouse-mu ia cuma boleh baca.</p>
<h3>Satu jebakan: mesin yang tidak meneruskan identitas</h3>
<p>Ada dua jalur yang tidak meneruskan identitas pemakai ke target, walaupun shortcut-nya passthrough:</p>
<ul>
<li>Semantic model dengan <b>Direct Lake over SQL</b> (model laporan yang membaca lewat SQL analytics endpoint).</li>
<li>Mesin T-SQL yang diatur memakai <b>identitas delegasi</b>.</li>
</ul>
<p>Keduanya memakai identitas <b>pemilik item</b> yang memanggil. Jadi Sari bisa melihat datanya lewat laporan walau tidak punya izin di target, asalkan pemilik item punya. Bagaimana dengan OneLake security, yaitu aturan siapa boleh membaca tabel atau folder mana? Halaman keamanan shortcut menulis aturan itu tetap menyaring apa yang Sari lihat, sedangkan halaman SQL analytics endpoint menulis tidak. Kalau datanya sensitif, coba dulu dengan akun Sari. Kalau kamu butuh identitas Sari yang diperiksa, pakai <b>Direct Lake over OneLake</b>, atau SQL analytics endpoint yang diatur memakai identitas pengguna.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Frasa <i>each user's permissions on the source must apply</i> mengarah ke passthrough. Frasa <i>users don't have accounts in the external system</i> atau <i>without granting access to the source</i> mengarah ke delegated identity.</p></aside>`,
      ],
      cek: { q: "Shortcut passthrough di lakehouse-mu menunjuk ke lakehouse tim gudang. Sari boleh baca-tulis di lakehouse-mu dan hanya boleh baca di lakehouse gudang. Apa yang bisa Sari lakukan lewat shortcut itu?", opsi: [
        { t: "Membaca saja, karena izin yang paling ketat dari kedua sisi yang berlaku.", benar: true, kenapa: "Betul. Target hanya memberinya izin baca, jadi lewat shortcut pun ia tidak bisa menulis." },
        { t: "Membaca dan menulis, karena shortcut mengikuti izin di tempat shortcut itu berada.", kenapa: "Shortcut tidak menambah izin. Pada passthrough, target memeriksa identitas Sari sendiri." },
        { t: "Tidak bisa apa-apa, karena shortcut mensyaratkan izin yang sama persis di kedua sisi.", kenapa: "Tidak ada syarat izin harus sama. Yang berlaku adalah yang paling ketat, dan baca masih diizinkan." },
      ] },
      latihan: ["fabric-08-03"],
    },
    {
      title: "Membuat 30 shortcut tanpa klik 30 kali",
      topik: "Membuat shortcut lewat portal, cloud connection, dan REST API",
      cakup: ["2.6"],
      isi: [
        `<p>Satu shortcut enak dibuat lewat layar. Tapi kalau tiap toko cabang butuh satu shortcut, kamu akan klik sampai bosan. Ada dua jalan yang lebih cepat.</p>
<h3>Lewat portal Fabric</h3>
<ol>
<li>Buka lakehouse. Klik kanan folder di panel <b>Explorer</b>, lalu pilih <b>New shortcut</b> (di lakehouse ber-schema ada juga <b>New table shortcut</b> dan <b>New schema shortcut</b>). Di KQL database: <b>+</b>, <b>New</b>, <b>OneLake shortcut</b>.</li>
<li>Pilih sumbernya. Untuk data di Fabric pilih <b>Microsoft OneLake</b> di bawah <b>Internal sources</b>. Sumber lain ada di <b>External sources</b>.</li>
<li>Untuk sumber OneLake, ada pilihan <b>Connection method</b>: identitas tiap pemakai (bawaan) atau satu identitas titipan.</li>
<li>Pilih folder yang ditunjuk. Sekali jalan bisa sampai 50 subfolder untuk sumber OneLake.</li>
<li>Periksa namanya, ganti kalau perlu, lalu <b>Create</b>.</li>
</ol>
<h3>Sumber di luar: ada connection</h3>
<p>Untuk ADLS dan S3, alamat dan kunci aksesnya disimpan sebagai <b>cloud connection</b>, yaitu connection (catatan alamat plus cara masuk) yang berada di Fabric. Untuk membuat shortcut yang memakai connection tertentu, kamu harus <b>punya izin atas connection itu</b>.</p>
<p>Contoh: Bayu membuat connection ke S3 kurir. Kamu Contributor di workspace, tapi belum diberi izin atas connection-nya. Kamu tidak bisa membuat shortcut baru darinya sampai Bayu memberi izin.</p>
<p>“Cara masuk” tiap sumber beda:</p>
<ul>
<li><b>ADLS Gen2</b>: akun organisasi, kunci akun, Shared Access Signature (kunci sementara dengan izin terbatas), service principal, atau identitas milik workspace.</li>
<li><b>S3</b>: sepasang kunci pengguna AWS yang boleh membaca dan melihat daftar isi.</li>
<li><b>GCS</b>: kunci HMAC, sepasang kunci buatan Google.</li>
</ul>
<p>Dua jebakan ADLS. Akunnya harus punya peran di penyimpanan, misalnya <b>Storage Blob Data Reader</b>. Alamatnya harus yang <code>dfs</code>, contohnya <code>https://akun.dfs.core.windows.net</code>.</p>
<h3>Lewat REST API</h3>
<p>REST API adalah cara menyuruh Fabric lewat permintaan HTTP, jadi bisa dijalankan dari kode. Alamatnya:</p>
<pre class="file"><code>POST https://api.fabric.microsoft.com/v1/workspaces/{workspaceId}/items/{itemId}/shortcuts</code></pre>
<p>Isi permintaannya, untuk shortcut internal ke tabel <code>orders</code>:</p>
<pre class="file"><code>{
  "path": "Tables",
  "name": "orders",
  "target": {
    "oneLake": {
      "workspaceId": "11111111-1111-1111-1111-111111111111",
      "itemId": "22222222-2222-2222-2222-222222222222",
      "path": "Tables/orders"
    }
  }
}</code></pre>
<p><code>path</code> dan <code>name</code> menentukan di mana shortcut muncul: di folder Tables dengan nama <code>orders</code>. Bagian <code>target</code> harus berisi <b>tepat satu</b> jenis sumber. Di sini <code>oneLake</code>. Untuk sumber luar, namanya misalnya <code>adlsGen2</code> atau <code>amazonS3</code>, berisi <code>location</code>, <code>subpath</code>, dan <code>connectionId</code>.</p>
<p>Kalau shortcut dengan nama dan letak yang sama sudah ada, perilakunya diatur parameter <code>shortcutConflictPolicy</code>:</p>
<div class="tw"><table class="t"><thead><tr><th>Nilai</th><th>Yang terjadi</th></tr></thead><tbody>
<tr><td><code>Abort</code> (bawaan)</td><td>Pembuatan dibatalkan.</td></tr>
<tr><td><code>GenerateUniqueName</code></td><td>Dibuat dengan nama baru yang unik.</td></tr>
<tr><td><code>CreateOrOverwrite</code></td><td>Menimpa yang ada, atau membuat kalau belum ada.</td></tr>
<tr><td><code>OverwriteOnly</code></td><td>Menimpa shortcut yang sudah ada.</td></tr>
</tbody></table></div>
<p>Pemanggilnya perlu izin baca dan tulis pada item, dengan cakupan izin (scope) <code>OneLake.ReadWrite.All</code>. Pengguna biasa, service principal, dan managed identity didukung.</p>`,
      ],
      cek: { q: "Skrip kamu membuat ulang shortcut lewat REST API setiap rilis. Shortcut dengan nama itu sudah ada, dan kamu ingin yang lama diganti, atau dibuat kalau belum ada. Apa nilai yang dipakai?", opsi: [
        { t: "Abort, karena itu bawaan dan paling aman kalau skrip dijalankan berulang kali.", kenapa: "Abort membatalkan pembuatan kalau shortcut sudah ada, jadi yang lama tidak diganti." },
        { t: "GenerateUniqueName, supaya pembuatan tidak pernah gagal karena nama sudah terpakai.", kenapa: "Hasilnya shortcut kedua dengan nama lain. Kode yang mencari nama lama tetap membaca yang lama." },
        { t: "CreateOrOverwrite, sehingga skrip bisa dijalankan berulang kali.", benar: true, kenapa: "Betul. Yang ada ditimpa, yang belum ada dibuat." },
      ] },
      latihan: ["fabric-08-05"],
    },
    {
      title: "Satu tombol Delete, dan berkas kurir ikut lenyap",
      topik: "Baca, tulis, hapus, dan target yang berubah",
      cakup: ["2.6"],
      isi: [
        `<p>Kamu merapikan lakehouse. Ada folder <code>Files/kurir/2025</code> yang terasa tidak perlu, padahal <code>kurir</code> itu shortcut ke ADLS milik mitra. Kamu klik Delete. Besoknya mitra bertanya, ke mana data 2025 mereka?</p>
<p>Perbedaan satu tingkat folder ini penting sekali:</p>
<div class="tw"><table class="t"><thead><tr><th>Yang kamu hapus</th><th>Yang terjadi</th></tr></thead><tbody>
<tr><td>Shortcut-nya sendiri, <code>Files/kurir</code></td><td>Hanya penunjuknya yang hilang. Data di target utuh.</td></tr>
<tr><td>Folder atau berkas <b>di dalam</b> shortcut, <code>Files/kurir/2025</code></td><td>Kalau kamu punya izin hapus di target, yang di target ikut terhapus.</td></tr>
</tbody></table></div>
<p>Aturan singkatnya: shortcut tidak menghapus secara berantai. Menghapus penunjuk tidak menghapus isinya. Tapi begitu kamu masuk ke dalamnya, kamu sedang bekerja di data asli. Schema shortcut di folder Tables berlaku sama.</p>
<h3>Bisa menulis atau cuma baca?</h3>
<div class="tw"><table class="t"><thead><tr><th>Sumber</th><th>Menurut halaman resminya</th></tr></thead><tbody>
<tr><td>Amazon S3</td><td>Hanya baca, apa pun izinmu.</td></tr>
<tr><td>Google Cloud Storage</td><td>Hanya baca, apa pun izinmu.</td></tr>
<tr><td>Dataverse</td><td>Hanya baca, apa pun izinmu.</td></tr>
<tr><td>OneLake dan ADLS Gen2</td><td>Tulis dan hapus ikut sampai ke target kalau izinmu di kedua sisi cukup.</td></tr>
</tbody></table></div>
<p>Untuk Azure Blob, S3 compatible, serta OneDrive dan SharePoint, halaman resmi yang dicek tidak bilang apakah bisa ditulis atau cuma dibaca. Jangan hafalkan yang belum pasti.</p>
<h3>Target dipindah atau diganti nama</h3>
<p>Shortcut bekerja seperti pintasan di komputer: ia menyimpan alamat. Kalau target <b>dipindah, diganti nama, atau dihapus</b>, shortcut bisa putus. Contoh: tim gudang mengganti nama folder <code>stok</code> menjadi <code>stok_lama</code>. Shortcut-mu yang menunjuk <code>stok</code> tidak ikut menyesuaikan. Buat ulang shortcut ke alamat yang baru.</p>
<h3>Mengintip hubungan antar item</h3>
<p>Di dalam satu workspace, tombol <b>Lineage view</b> di pojok kanan atas penjelajah workspace menggambar hubungan shortcut antar item. Target di luar workspace itu tidak ikut digambar, dan silsilah untuk shortcut ke warehouse dan semantic model belum tersedia.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira menghapus berkas lewat folder shortcut hanya menghilangkannya dari lakehouse-mu. Tidak ada salinan lokal. Yang kamu lihat adalah berkas aslinya.</p></aside>`,
      ],
      cek: { q: "Shortcut Files/kurir menunjuk ke ADLS Gen2, dan akun yang dipakai boleh menghapus di sana. Kamu ingin lakehouse tidak lagi melihat folder kurir, tanpa mengubah data mitra. Apa yang kamu hapus?", opsi: [
        { t: "Semua subfolder di dalam Files/kurir, lalu membiarkan shortcut kosongnya tetap ada.", kenapa: "Ini menghapus data asli di ADLS mitra, karena subfolder itu berada di target." },
        { t: "Shortcut Files/kurir itu sendiri, bukan isinya.", benar: true, kenapa: "Betul. Menghapus penunjuk tidak menyentuh data di target." },
        { t: "Connection ADLS di Fabric, supaya shortcut dan isinya sekaligus hilang dari lakehouse.", kenapa: "Menghapus connection bukan cara melepas satu shortcut, dan shortcut lain yang memakai connection yang sama bisa ikut terganggu." },
      ] },
      latihan: ["fabric-08-06"],
    },
    {
      title: "Tagihan unduhan S3 melonjak, padahal berkasnya itu-itu saja",
      topik: "Shortcut caching",
      cakup: ["2.6","1.3"],
      isi: [
        `<p>Bayu menunjukkan tagihan Amazon. Biaya <i>egress</i>, yaitu biaya data keluar dari cloud mereka, naik tajam. Penyebabnya: tiap pagi lima orang membuka berkas promosi yang sama lewat shortcut. Berkas 200 MB itu diunduh lima kali, sekitar 1 GB sehari, padahal isinya tidak berubah.</p>
<p>Solusinya: OneLake menyimpan salinan sementara. Pembaca pertama mengunduh dari S3, pembaca berikutnya dilayani dari simpanan itu. Berarti berkas 200 MB itu cukup diunduh sekali. Besok dan lusanya tidak diunduh lagi, selama masih tersimpan dan isinya di S3 tidak berubah.</p>
<p>Fitur ini namanya <dfn>shortcut caching</dfn>. Letaknya di <b>Workspace settings</b>, tab <b>OneLake</b>. Nyalakan tombolnya, lalu pilih berapa lama berkas disimpan.</p>
<h3>Aturannya</h3>
<div class="tw"><table class="t"><thead><tr><th>Hal</th><th>Aturan</th></tr></thead><tbody>
<tr><td>Lama simpan</td><td>Antara 1 dan 28 hari.</td></tr>
<tr><td>Hitungan hari</td><td>Diulang dari awal setiap kali berkas itu diakses. Berkas yang tidak disentuh selama masa simpan dibuang.</td></tr>
<tr><td>Berkas berubah di sumber</td><td>Kalau sumber punya versi lebih baru, permintaan dilayani dari sumber dan simpanannya diperbarui. Kamu tidak akan membaca versi basi.</td></tr>
<tr><td>Ukuran</td><td>Satu berkas di atas 1 GB tidak disimpan.</td></tr>
<tr><td>Sumber yang didukung</td><td>GCS, S3, S3 compatible, dan shortcut lewat on-premises data gateway.</td></tr>
<tr><td>Mengosongkan</td><td>Tombol <b>Reset cache</b> di halaman yang sama membuang semua berkas simpanan shortcut di workspace itu.</td></tr>
</tbody></table></div>
<p>Contoh hitungan. Masa simpan 7 hari. Berkas <code>promo.parquet</code> dibuka tanggal 2, lalu dibuka lagi tanggal 8. Hitungan mulai lagi dari tanggal 8, jadi ia bertahan sampai sekitar tanggal 15. Kalau tidak ada yang membukanya lagi, ia dibuang.</p>
<h3>Yang tidak ditolong</h3>
<ul>
<li>ADLS Gen2, Azure Blob, Dataverse, serta shortcut internal tidak ada di daftar sumber yang didukung.</li>
<li>Berkas 3 GB tetap diunduh dari sumber setiap kali.</li>
<li>Berkas yang dibaca sekali lalu tidak pernah lagi: simpanan tidak sempat terpakai.</li>
</ul>
<aside class="soal"><p><b>Petunjuk di soal ujian:</b> <i>reduce egress costs</i> (mengurangi biaya data keluar) ditambah S3 atau GCS. Jawabannya menyalakan caching di workspace settings, bukan menyalin datanya.</p></aside>`,
      ],
      cek: { q: "Tim membaca berkas Parquet 1,5 GB di S3 lewat shortcut, berulang kali tiap hari. Kamu menyalakan shortcut caching 14 hari. Apa akibatnya untuk berkas itu?", opsi: [
        { t: "Berkas disimpan selama 14 hari sejak pertama dibaca, lalu dibuang walau masih sering dipakai.", kenapa: "Hitungan diulang tiap diakses, dan lagi pula berkas ini terlalu besar untuk disimpan." },
        { t: "Berkas disimpan, dan hitungan 14 hari diulang setiap kali ada yang membukanya.", kenapa: "Aturan pengulangan itu benar untuk berkas yang disimpan, tapi berkas ini melewati batas 1 GB." },
        { t: "Tidak disimpan, karena satu berkas di atas 1 GB tidak di-cache.", benar: true, kenapa: "Betul. Setiap pembacaan tetap mengambil dari S3." },
      ] },
      latihan: ["fabric-08-34"],
    },
    {
      title: "Berkas CSV baru tiap jam, tabelnya harus ikut sendiri",
      topik: "Shortcut transformations",
      cakup: ["2.6"],
      isi: [
        `<p>Mitra kurir menaruh berkas CSV baru tiap jam di folder mereka. Kamu ingin tabel Delta yang isinya selalu sama dengan folder itu, tanpa menulis notebook atau pipeline.</p>
<p>Shortcut biasa cuma menunjuk berkas. Yang ini lebih dari itu: Fabric membaca berkasnya, mengubahnya jadi tabel Delta, dan menjaganya tetap sinkron. Namanya <dfn>shortcut transformations</dfn>. Yang menjalankan pekerjaannya adalah mesin Spark di balik layar.</p>
<ol class="alur"><li>Berkas di sumber</li><li>Shortcut</li><li>Spark mengubah</li><li>Tabel Delta di Tables</li></ol>
<h3>Format yang didukung</h3>
<div class="tw"><table class="t"><thead><tr><th>Format</th><th>Status per Desember 2026</th><th>Catatan</th></tr></thead><tbody>
<tr><td>CSV (termasuk .txt, .tsv, .psv; boleh dipadatkan gzip atau bzip2)</td><td>Tersedia umum</td><td>Kamu memilih pemisah dan apakah baris pertama jadi nama kolom.</td></tr>
<tr><td>Parquet</td><td>Tersedia umum</td><td>Termasuk yang dipadatkan snappy, gzip, lz4, brotli, atau zstd.</td></tr>
<tr><td>JSON (.json, .jsonl, .ndjson)</td><td>Tersedia umum</td><td>Struktur bersarang diratakan sampai 5 tingkat. Lebih dalam dari itu harus diolah dulu. Array tetap array.</td></tr>
<tr><td>Excel (.xlsx, .xls)</td><td>(preview per Desember 2026)</td><td>Satu tabel gabungan dari semua sheet, atau satu tabel per sheet lewat schema shortcut.</td></tr>
</tbody></table></div>
<h3>Cara kerja sinkron</h3>
<p>Setelah muatan pertama, Fabric memeriksa target <b>setiap dua menit</b>. Berkas baru atau berubah ditambahkan atau menimpa barisnya. Berkas yang dihapus juga menghapus barisnya dari tabel. Pilihan <b>Include subfolders</b> (aktif sebagai bawaan untuk yang baru) membuat subfolder ikut diproses.</p>
<p>Contoh: folder berisi <code>a.csv</code> (100 baris) dan <code>b.csv</code> (50 baris). Tabelnya 150 baris. Seseorang menghapus <code>b.csv</code>, dan sekitar dua menit kemudian tabelnya tinggal 100 baris.</p>
<h3>Syarat dan batas</h3>
<ul>
<li>Hanya di <b>lakehouse</b>. Warehouse dan KQL database tidak bisa.</li>
<li>Butuh peran workspace <b>Contributor</b> atau lebih tinggi.</li>
<li>Semua berkas harus punya <b>schema yang sama persis</b>. Berkas dengan kolom tambahan bukan teman satu folder.</li>
<li>Tabel hasilnya <b>tidak bisa</b> di-<code>MERGE INTO</code> atau di-<code>DELETE</code> langsung. Ia milik proses sinkron, anggap untuk dibaca.</li>
<li>Untuk CSV, tipe rumit (MAP, LIST, STRUCT) dan data biner mentah tidak didukung.</li>
</ul>
<p>Memantaunya: klik kanan shortcut, pilih <b>Manage shortcut</b>. Di sana ada status, riwayat penyegaran dengan jumlah baris dan pesan kesalahan, serta berkas log. Menghapus transformasinya tidak menghapus berkas sumber.</p>
<p>Ada juga transformasi bertenaga AI untuk berkas teks bebas, misalnya meringkas atau menerjemahkan. Itu jalur terpisah dari yang di atas.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Soal dengan <i>automatically</i>, <i>files</i>, <i>Delta table</i>, dan <i>without building ETL pipelines</i> menunjuk ke shortcut transformations. Kalau berkasnya perlu dibersihkan dengan logika rumit, pakai notebook atau pipeline.</p></aside>`,
      ],
      cek: { q: "Folder kurir berisi berkas CSV dengan kolom yang sama. Kamu butuh tabel Delta yang menambah baris saat berkas masuk dan membuangnya saat berkas dihapus, tanpa menulis kode. Apa yang kamu pakai?", opsi: [
        { t: "Shortcut biasa di folder Tables, karena Fabric otomatis mengubah berkas CSV di sana menjadi tabel.", kenapa: "Pengenalan otomatis shortcut biasa butuh data yang sudah berformat tabel seperti Delta. CSV mentah tidak diubah." },
        { t: "Shortcut transformations di lakehouse.", benar: true, kenapa: "Betul. Berkas diubah jadi tabel Delta dan disinkronkan tiap dua menit, termasuk penghapusan." },
        { t: "Shortcut caching dengan masa simpan 28 hari, supaya berkas baru dan lama sama-sama terbaca.", kenapa: "Caching cuma menyimpan salinan sementara untuk menghemat biaya unduh. Ia tidak membuat tabel." },
      ] },
      latihan: ["fabric-08-08"],
    },
    {
      title: "Berapa banyak shortcut yang masih waras?",
      topik: "Batas shortcut",
      cakup: ["2.6"],
      isi: [
        `<p>Bayu bertanya, “Kalau tiap toko dan tiap hari kita bikin shortcut, mentoknya di mana?” Angka-angka ini yang sering muncul di soal. Baca sambil membayangkan satu lakehouse milik TokoKita.</p>
<div class="tw"><table class="t"><thead><tr><th>Batas</th><th>Nilainya</th><th>Artinya untukmu</th></tr></thead><tbody>
<tr><td>Jumlah shortcut per item</td><td>100.000</td><td>Satu lakehouse bisa menampung sampai seratus ribu penunjuk.</td></tr>
<tr><td>Connection unik per item</td><td>100</td><td>Ini untuk external shortcut. Internal shortcut tidak dihitung. 500 shortcut yang memakai satu connection S3 tetap dihitung satu connection.</td></tr>
<tr><td>Shortcut dalam satu path OneLake</td><td>10</td><td>Satu jalur alamat tidak boleh melewati lebih dari sepuluh shortcut.</td></tr>
<tr><td>Rantai shortcut ke shortcut</td><td>5</td><td>A menunjuk B yang menunjuk C, dan seterusnya, paling panjang lima sambungan langsung.</td></tr>
<tr><td>Karakter nama</td><td>Tanpa <code>%</code> dan <code>+</code></td><td>Berlaku juga untuk jalur induk dan jalur target.</td></tr>
<tr><td>Huruf</td><td>Tanpa huruf non-Latin</td><td>Nama berhuruf Jepang atau Arab tidak didukung.</td></tr>
</tbody></table></div>
<p>Coba satu soal hitung. Kamu punya 120 sumber S3, masing-masing dengan connection sendiri, untuk satu lakehouse. Berapa yang bisa kamu pakai? Paling banyak 100 connection unik. Jalan keluarnya: beberapa sumber berbagi connection (misalnya satu bucket yang sama), atau shortcut-nya dibagi ke dua lakehouse.</p>
<h3>Dua jeda kecil</h3>
<ul>
<li>Setelah dibuat, butuh sampai sekitar <b>satu menit</b> sampai Table API (antarmuka program untuk daftar tabel) mengenali shortcut baru.</li>
<li>Perubahan schema dan data di sumber muncul otomatis, tapi waktunya tergantung sumber, simpanan sementara, dan jaringan.</li>
</ul>
<aside class="jebak"><p><b>Yang sering salah.</b> Menukar batas 100 connection dengan batas 100.000 shortcut. Yang dibatasi 100 adalah connection yang berbeda-beda, bukan jumlah shortcut.</p></aside>`,
      ],
      cek: { q: "Satu lakehouse berisi 3.000 external shortcut ke satu akun S3, semuanya memakai satu connection. Seorang rekan bilang ini melanggar batas 100. Benarkah?", opsi: [
        { t: "Tidak, karena 100 adalah batas connection unik, dan jumlah shortcut boleh sampai 100.000 per item.", benar: true, kenapa: "Betul. Di sini connection-nya cuma satu." },
        { t: "Ya, karena satu item paling banyak memuat 100 external shortcut, apa pun connection-nya.", kenapa: "Angka 100 itu untuk sumber data atau connection yang berbeda, bukan jumlah shortcut." },
        { t: "Ya, karena satu path OneLake paling banyak memuat 10 shortcut sehingga 3.000 tidak mungkin.", kenapa: "Batas 10 berlaku untuk satu jalur alamat, bukan untuk seluruh item." },
      ] },
      latihan: ["fabric-08-09"],
    },
    {
      title: "Tiga hal bernama mirroring, tapi cuma sebagian yang menyalin",
      topik: "Database, metadata, dan open mirroring",
      cakup: ["2.7"],
      isi: [
        `<p>Sinta bertanya, “Kalau database aplikasi kita di-mirror, data kita pindah ke Fabric atau tidak?” Jawaban jujurnya: tergantung jenis mirroring-nya. Ketiganya sama-sama membuat data tampak di Fabric, tapi cara kerjanya beda jauh.</p>
<p>Ambil tiga sumber TokoKita:</p>
<ul>
<li>Database pesanan di Azure SQL. Fabric mengambil setiap perubahan dan menyimpannya sebagai tabel di OneLake. Datanya <b>benar-benar disalin</b>.</li>
<li>Tim analitik lain menyimpan data di Azure Databricks, layanan Spark milik Databricks di Azure, yang daftar tabelnya dikelola di Unity Catalog. Fabric hanya menyalin <b>daftar</b> tabelnya. Isinya tetap di tempat asal dan dibaca lewat shortcut.</li>
<li>Aplikasi gudang buatan sendiri tidak ada di daftar sumber. Programnya sendiri yang menulis berkas perubahan ke tempat yang disediakan Fabric.</li>
</ul>
<p>Tiga cara itu namanya <dfn>database mirroring</dfn>, <dfn>metadata mirroring</dfn>, dan <dfn>open mirroring</dfn>.</p>
<div class="tw"><table class="t"><thead><tr><th>Jenis</th><th>Yang dipindahkan ke OneLake</th><th>Siapa yang mengirim perubahan</th></tr></thead><tbody>
<tr><td>database mirroring</td><td>Data dan daftar tabelnya, sebagai tabel Delta.</td><td>Fabric mengambil sendiri dari sumber yang didukung.</td></tr>
<tr><td>metadata mirroring</td><td>Hanya keterangan: nama katalog, schema, dan tabel.</td><td>Tidak ada data yang dikirim. Dibaca di tempat lewat shortcut.</td></tr>
<tr><td>open mirroring</td><td>Data, sebagai tabel Delta.</td><td>Aplikasimu atau mitra yang menulis berkas perubahan.</td></tr>
</tbody></table></div>
<p>Hasil salinan data di database dan open mirroring sering disebut <dfn>replica</dfn>, artinya salinan yang terus dijaga sama dengan sumbernya.</p>
<p>Metadata mirroring tidak membuat salinan, jadi tidak ada yang perlu ditunggu untuk disalin. Kalau terasa lambat, sebabnya waktu membuka sumber lewat shortcut. Perubahan juga tidak selalu langsung kelihatan: di SQL analytics endpoint bisa menyusul dalam hitungan detik sampai beberapa menit. Contoh: tim Databricks menambah baris jam 9.00, Dimas mungkin baru melihatnya jam 9.02. Karena memakai shortcut, cara ini juga bisa dipakai berbagi data ke tenant lain.</p>
<aside class="soal"><p><b>Di soal ujian.</b> Baca kalimat soalnya teliti. <i>Without copying the data</i> atau <i>without moving data</i> mengarah ke metadata mirroring atau shortcut. <i>Replicate into OneLake</i> mengarah ke database mirroring. <i>Custom application that writes changes</i> mengarah ke open mirroring.</p></aside>`,
      ],
      cek: { q: "Data TokoKita yang dikelola di Azure Databricks Unity Catalog harus terlihat di Fabric tanpa satu baris pun dipindahkan. Apa yang terjadi kalau kamu membuat mirrored catalog dari Databricks?", opsi: [
        { t: "Fabric menyalin semua tabel ke OneLake secara terus-menerus, sama seperti mirroring Azure SQL Database.", kenapa: "Untuk Databricks, yang dicerminkan cuma struktur katalognya. Tidak ada data yang direplikasi." },
        { t: "Fabric menyalin daftar tabelnya, dan datanya dibaca di tempat lewat shortcut.", benar: true, kenapa: "Betul. Itulah metadata mirroring: yang disalin hanya nama katalog, schema, dan tabelnya." },
        { t: "Fabric menunggu aplikasi Databricks menulis berkas perubahan ke folder penampungan, baru tabelnya muncul.", kenapa: "Itu cara kerja open mirroring, yang dipakai untuk aplikasi yang menulis perubahannya sendiri." },
      ] },
      latihan: ["fabric-08-11"],
    },
    {
      title: "Database-ku masuk daftar atau tidak?",
      topik: "Sumber mirroring dan statusnya",
      cakup: ["2.7"],
      isi: [
        `<p>Sebelum menjanjikan apa pun ke Sinta, cek dulu sumbernya ada di daftar. Ini daftar resmi per Desember 2026, dengan jenis mirroring masing-masing.</p>
<div class="tw"><table class="t"><thead><tr><th>Sumber</th><th>Jenis</th><th>Status</th></tr></thead><tbody>
<tr><td>Azure SQL Database</td><td>database mirroring</td><td>Tersedia umum</td></tr>
<tr><td>Azure SQL Managed Instance</td><td>database mirroring</td><td>Tersedia umum</td></tr>
<tr><td>SQL Server</td><td>database mirroring</td><td>Tersedia umum</td></tr>
<tr><td>Azure Cosmos DB</td><td>database mirroring</td><td>Tersedia umum</td></tr>
<tr><td>Azure Database for PostgreSQL</td><td>database mirroring</td><td>Tersedia umum</td></tr>
<tr><td>Azure Database for MySQL</td><td>database mirroring</td><td>(preview per Desember 2026)</td></tr>
<tr><td>Oracle</td><td>database mirroring</td><td>Tersedia umum</td></tr>
<tr><td>SAP (lewat SAP Datasphere)</td><td>database mirroring</td><td>Tersedia umum</td></tr>
<tr><td>Snowflake</td><td>database dan metadata mirroring</td><td>Tersedia umum</td></tr>
<tr><td>Google BigQuery</td><td>database mirroring</td><td>Tersedia umum</td></tr>
<tr><td>SharePoint List</td><td>database dan metadata mirroring</td><td>(preview per Desember 2026)</td></tr>
<tr><td>Azure Databricks</td><td>metadata mirroring</td><td>Tersedia umum</td></tr>
<tr><td>Dremio catalog</td><td>metadata mirroring</td><td>Tersedia umum</td></tr>
<tr><td>Fabric SQL database</td><td>database mirroring, otomatis</td><td>Tersedia umum</td></tr>
<tr><td>Sumber apa pun yang menulis sendiri</td><td>open mirroring</td><td>Tersedia umum</td></tr>
</tbody></table></div>
<p>“Tersedia umum” di sini artinya halaman resmi tidak menandainya preview.</p>
<h3>Yang punya cerita khusus</h3>
<ul>
<li><b>Fabric SQL database.</b> Tidak ada yang perlu kamu pasang. Begitu database dibuat, semua tabel yang didukung langsung di-mirror ke OneLake, di workspace yang sama. Mirroring ini selalu menyala dan tidak bisa dimatikan, walau kamu bisa memilih tabelnya lewat <b>Configure Replication</b>.</li>
<li><b>Snowflake.</b> Tabel biasa (managed table) dan view disalin datanya; view disinkronkan tiap 12 jam. Tabel Iceberg hanya dirujuk lewat shortcut, dan kamu harus memberi connection ke penyimpanan tempatnya. External, transient, temporary, dan dynamic table tidak didukung. Biaya compute di sisi Snowflake tetap ada.</li>
<li><b>SAP.</b> SAP Datasphere lebih dulu mengambil data dan menaruhnya di ADLS Gen2. Mirroring membaca dari sana.</li>
<li><b>SharePoint List.</b> Data list disalin, sedangkan pustaka dokumennya diperlihatkan lewat shortcut tanpa disalin.</li>
<li><b>Databricks.</b> View dan metric view tidak muncul. External table yang bukan Delta tidak ditampilkan. Opsi otomatis mengikuti tabel baru menyala sebagai bawaan.</li>
</ul>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira semua sumber di daftar menyalin data. Databricks dan Dremio hanya membawa daftar tabelnya, dan Snowflake serta SharePoint List campuran.</p></aside>`,
      ],
      cek: { q: "Tim lama TokoKita memakai Azure Database for MySQL untuk aplikasi stok. Mereka minta mirroring untuk produksi. Apa yang perlu kamu sampaikan lebih dulu?", opsi: [
        { t: "MySQL tidak ada di daftar sumber mirroring sama sekali, sehingga harus memakai Copy job tiap malam.", kenapa: "MySQL ada di daftar. Yang perlu disampaikan adalah statusnya." },
        { t: "Mirroring MySQL sudah tersedia umum, jadi bisa dipakai untuk produksi tanpa catatan.", kenapa: "Per Desember 2026 halaman resmi masih menandainya preview." },
        { t: "Mirroring MySQL masih preview per Desember 2026, jadi timbang risikonya untuk produksi.", benar: true, kenapa: "Betul. Sumbernya didukung, tapi statusnya belum tersedia umum." },
      ] },
      latihan: ["fabric-08-12"],
    },
    {
      title: "Pesanan 1006 muncul 15 detik kemudian, lalu siapa yang bayar?",
      topik: "Hasil mirroring, biaya, retensi, dan berbagi",
      cakup: ["2.7"],
      isi: [
        `<p>Pesanan 1006 dibayar pukul 10.00. Tidak sampai semenit kemudian, barisnya sudah ada di Fabric. Perubahan bisa masuk <b>secepat 15 detik</b>. “Bisa” itu penting: kecepatannya tergantung lokasi sumber dan tujuan, banyaknya dan seringnya perubahan, jaringan, serta tenaga mesin gateway kalau ada. Sumber yang sedang sepi juga diperiksa lebih jarang supaya tidak terbebani.</p>
<h3>Apa yang kamu dapat</h3>
<ul>
<li>Item <b>mirrored database</b>, yang mengurus penyalinan dan mengubah data jadi Parquet di OneLake.</li>
<li><b>SQL analytics endpoint</b> yang otomatis. Sifatnya <b>hanya-baca</b>: kamu boleh membuat view, table-valued function, stored procedure, dan mengatur izin, tapi tidak bisa mengubah datanya.</li>
</ul>
<p>Karena tabelnya Delta di OneLake, Spark, notebook, SQL, dan Power BI dengan Direct Lake bisa memakainya. Contoh gabungan lintas item memakai nama tiga bagian:</p>
<pre class="sql"><code>SELECT o.order_id, c.city
FROM tokokita_db.dbo.orders AS o
JOIN wh_gold.dbo.dim_customer AS c
  ON c.customer_id = o.customer_id;</code></pre>
<p>Di sini <code>tokokita_db</code> adalah nama mirrored database. Bagian pertama nama tabel menunjuk itemnya.</p>
<p>Salah isi? Perbaiki di database asalnya. Mengubah salinan lewat SQL analytics endpoint tidak mungkin.</p>
<h3>Biayanya</h3>
<div class="tw"><table class="t"><thead><tr><th>Komponen</th><th>Kena biaya?</th></tr></thead><tbody>
<tr><td>Compute di Fabric untuk menyalin perubahan</td><td>Gratis, tidak memakan CU.</td></tr>
<tr><td>Penyimpanan salinan</td><td>Gratis sampai 1 TB per CU. Capacity F64 berarti 64 TB. Di atas itu dibayar.</td></tr>
<tr><td>Mengueri salinan (SQL, Power BI, Spark)</td><td>Ditagih seperti biasa.</td></tr>
<tr><td>Permintaan langsung ke OneLake atas data itu</td><td>Memakai capacity seperti biasa.</td></tr>
</tbody></table></div>
<p>Penawaran gratis ini untuk capacity F2 ke atas. F0 punya hitungan biaya sendiri. Capacity harus <b>menyala</b>: kalau dijeda atau dihapus, penyalinan berhenti, dan penyimpanan yang tadinya gratis ikut ditagih.</p>
<p>Capacity dinyalakan lagi, apakah mirroring langsung jalan? <b>Tidak.</b> Statusnya <b>Paused</b>, dan kamu harus membuka mirrored database lalu memilih <b>Resume replication</b>. Penyalinan lanjut dari titik berhenti. Kalau jedanya lama, bisa jadi data disalin ulang dari awal. Contoh: capacity dijeda Jumat malam, Senin dinyalakan, angka tetap angka Jumat sampai tombol itu ditekan.</p>
<h3>Berapa lama berkas lama disimpan</h3>
<p>Mirroring membersihkan sendiri berkas lama yang tidak lagi dipakai. Lama penyimpanannya, <b>bawaan 1 hari</b> untuk mirrored database yang dibuat lewat portal setelah pertengahan Juni 2025, dan <b>7 hari</b> untuk yang lebih lama. Mengubahnya di item itu: <b>Settings</b>, tab <b>Delta table management</b>, atau lewat API dengan <code>retentionInDays</code>. Lebih pendek menghemat ruang. Lebih panjang memberi ruang untuk melihat versi lama dengan time travel.</p>
<h3>Berbagi tanpa membuka workspace</h3>
<p>Kamu bisa membagikan mirrored database ke orang atau kelompok tanpa memberi mereka akses ke workspace dan item lainnya. Akses ke SQL analytics endpoint ikut diberikan. Untuk tim di tenant lain, ada berbagi data antar tenant yang membuat shortcut hanya-baca di sisi penerima.</p>`,
      ],
      cek: { q: "Kamu sudah mirror database pesanan. Tim gudang mengeluh, capacity dijeda tiap malam untuk hemat. Apa dampaknya?", opsi: [
        { t: "Penyalinan tetap jalan malam hari karena compute mirroring gratis dan tidak memakai capacity.", kenapa: "Gratis bukan berarti tidak butuh capacity. Capacity yang dijeda menghentikan penyalinan." },
        { t: "Penyalinan berhenti selama dijeda, dan penyimpanan salinan yang gratis ikut ditagih.", benar: true, kenapa: "Betul. Mirroring butuh capacity yang menyala." },
        { t: "Salinan dihapus saat capacity dijeda, lalu disalin ulang dari nol saat dinyalakan.", kenapa: "Jeda capacity tidak menghapus salinannya. Sesudah dinyalakan, kamu memilih Resume replication dan biasanya lanjut dari titik berhenti. Salin ulang dari awal hanya bisa terjadi kalau jedanya lama." },
      ] },
      latihan: ["fabric-08-13"],
    },
    {
      title: "Tombol Mirror database gagal. Apa yang lupa kamu siapkan?",
      topik: "Syarat dan batas mirroring Azure SQL Database",
      cakup: ["2.7"],
      isi: [
        `<p>Sinta sudah semangat. Ia klik <b>Mirror database</b> pada database pesanan, lalu gagal. Cek dua hal: apakah empat persiapan di bawah sudah lengkap, dan apakah database-nya kena salah satu penolakan sesudahnya.</p>
<h3>Siapkan dulu</h3>
<ol>
<li><b>Managed identity</b> (identitas otomatis milik sebuah layanan di Azure) pada logical server SQL, menyala dan menjadi identitas utama. Server inilah yang menulis ke OneLake. Versi user-assigned masih preview.</li>
<li><b>Izin untuk akun yang dipakai Fabric</b> di database: <code>SELECT</code>, <code>ALTER ANY EXTERNAL MIRROR</code>, <code>VIEW DATABASE PERFORMANCE STATE</code>, dan <code>VIEW DATABASE SECURITY STATE</code>. <code>CONTROL</code> atau peran <code>db_owner</code> juga mencakup <code>ALTER ANY EXTERNAL MIRROR</code>.</li>
<li><b>Peran workspace Admin atau Member</b> untuk membuat mirrored database. Contributor tidak cukup, karena tidak punya izin meneruskan akses yang diperlukan.</li>
<li>Dua <b>tenant setting</b> harus menyala, begitu kata tutorial resminya: service principal boleh memanggil API Fabric, dan <b>Users can access data stored in OneLake with apps external to Fabric</b>. Capacity juga harus menyala.</li>
</ol>
<p>Contoh perintah izin untuk akun <code>fabric_user</code>:</p>
<pre class="sql"><code>CREATE USER [fabric_user] FOR LOGIN [fabric_login];
GRANT SELECT, ALTER ANY EXTERNAL MIRROR,
      VIEW DATABASE PERFORMANCE STATE,
      VIEW DATABASE SECURITY STATE TO [fabric_user];</code></pre>
<p>Kalau database tertutup dari internet, pakai on-premises data gateway atau virtual network data gateway.</p>
<h3>Yang membuatnya ditolak</h3>
<ul>
<li>Database sudah memakai <b>CDC</b> (change data capture) atau <b>Azure Synapse Link</b>, atau sudah di-mirror di workspace lain.</li>
<li>Database memakai pengaturan penundaan penulisan log transaksi (<i>delayed transaction durability</i>).</li>
<li>Database bukan salinan utama yang bisa ditulis.</li>
<li>Model DTU Free, Basic, atau Standard di bawah 100 DTU. Semua tingkat model vCore didukung. (DTU dan vCore adalah dua cara membeli tenaga database di Azure.)</li>
<li>Database ada di tenant Entra yang berbeda dari Fabric.</li>
</ul>
<h3>Batas tabel dan kolom</h3>
<ul>
<li>Paling banyak <b>1.000 tabel</b>. Kalau memilih <b>Mirror all data</b>, yang diambil 1.000 pertama menurut urutan abjad nama schema lalu nama tabel.</li>
<li>Kolom <b>computed</b> (dihitung dari kolom lain) tidak ikut. Begitu juga tipe <code>image</code>, <code>text</code>/<code>ntext</code>, <code>xml</code>, <code>rowversion</code>/<code>timestamp</code>, <code>sql_variant</code>, tipe buatan sendiri, <code>geometry</code>, dan <code>geography</code>.</li>
<li>Tabel dengan kolom <code>json</code> atau <code>vector</code> tidak bisa di-mirror. Begitu juga tabel riwayat temporal dan ledger, Always Encrypted, in-memory, graph, dan external table.</li>
<li>Tabel tanpa primary key sudah boleh sejak April 2025. Nilai besar di atas 1 MB dipotong jadi 1 MB. Indeks clustered columnstore belum didukung.</li>
<li>Waktu presisi 7 digit (<code>datetime2(7)</code>) hanya tersimpan 6 digit, dan tidak boleh jadi primary key.</li>
</ul>
<h3>Yang tidak ikut terbawa</h3>
<p>Aturan siapa boleh melihat baris tertentu, izin per objek atau kolom, dan penyamaran isi kolom (data masking) di sumber <b>tidak diteruskan</b> ke salinan di OneLake. Atur ulang di Fabric.</p>
<h3>Perubahan struktur dan tombol Stop</h3>
<ul>
<li>Perubahan DDL pada tabel (misalnya menambah kolom) membuat tabel itu diambil ulang seluruhnya (snapshot ulang). Switch partition dan mengubah primary key tidak diizinkan.</li>
<li><b>Stop</b> mematikan mirroring sepenuhnya. <b>Start</b> menyalin ulang semua tabel dari nol.</li>
</ul>`,
      ],
      cek: { q: "Database aplikasi sudah memakai change data capture. Sinta ingin di-mirror tanpa mengubah apa pun. Apa yang terjadi?", opsi: [
        { t: "Mirroring tidak bisa dipakai selama CDC menyala pada database itu.", benar: true, kenapa: "Betul. CDC dan Azure Synapse Link adalah penghalang di Azure SQL Database." },
        { t: "Mirroring jalan, tapi hanya untuk tabel yang tidak diikuti change data capture tersebut.", kenapa: "Aturannya di tingkat database, bukan per tabel." },
        { t: "Mirroring jalan dan memakai CDC yang sudah ada sebagai sumber perubahan, sehingga lebih cepat.", kenapa: "Justru keberadaan CDC membuat database tidak bisa di-mirror." },
      ] },
      latihan: ["fabric-08-14"],
    },
    {
      title: "Aplikasi gudang buatan sendiri juga mau tabelnya ikut berubah",
      topik: "Open mirroring dan landing zone",
      cakup: ["2.7"],
      isi: [
        `<p>Aplikasi gudang TokoKita ditulis sendiri oleh tim kecil. Ia tidak ada di daftar sumber mirroring. Tapi programnya bisa menulis berkas. Itu sudah cukup.</p>
<p>Kamu membuat <b>mirrored database</b> jenis open mirroring di portal atau lewat API. Fabric memberi satu alamat folder di OneLake. Programmu menaruh berkas perubahan di sana. Fabric membacanya dan menerapkan insert, update, dan delete ke tabel Delta. Folder penampungan itu namanya <dfn>landing zone</dfn>.</p>
<ol class="alur"><li>Aplikasi gudang</li><li>Berkas di landing zone</li><li>Mirroring menggabungkan</li><li>Tabel Delta</li></ol>
<h3>Susunan folder</h3>
<p>Tiap tabel punya foldernya sendiri di bawah <code>Files/LandingZone/</code>. Kalau mau pakai schema, buat folder bernama <code>namaschema.schema</code> lalu folder tabel di dalamnya. Di tiap folder tabel ada berkas <code>_metadata.json</code>:</p>
<pre class="file"><code>{ "keyColumns": ["customer_id"] }</code></pre>
<p><code>keyColumns</code> memberi tahu kolom mana yang mengenali satu baris. Tanpa berkas atau tanpa isian ini, update dan delete <b>tidak bisa</b> dilakukan. Berkas ini boleh ditambahkan belakangan, tapi setelah ada, <code>keyColumns</code> <b>tidak bisa diubah</b>.</p>
<h3>Berkas data</h3>
<ul>
<li>Formatnya Parquet atau teks berdelimiter (nilai dipisah karakter tertentu), termasuk CSV. Boleh dipadatkan Snappy, GZIP, atau ZSTD.</li>
<li>Untuk teks berdelimiter, baris pertama harus nama kolom, dan <code>_metadata.json</code> menyebut <code>FileExtension</code> serta tipe tiap kolom. Parquet tidak perlu, karena tipenya sudah ada di berkas.</li>
<li>Nama berkas <b>20 digit berurutan tanpa lompat</b>: <code>00000000000000000001.parquet</code>, lalu <code>00000000000000000002.parquet</code>.</li>
</ul>
<p>Berkas berurutan itu perlu karena perubahan diterapkan sesuai urutan. Kalau sumbermu tidak bisa memberi nomor berurutan, ada pilihan <code>"fileDetectionStrategy": "LastUpdateTimeFileDetection"</code> yang membaca berkas berdasarkan waktunya.</p>
<h3>Kolom penanda perubahan</h3>
<p>Kolom bernama <code>__rowMarker__</code> (dua garis bawah di kiri dan kanan) mengatakan apa yang harus dilakukan pada baris itu. Posisinya <b>harus paling terakhir</b>.</p>
<div class="tw"><table class="t"><thead><tr><th>Nilai</th><th>Arti</th><th>Kalau kuncinya sudah ada di tujuan</th></tr></thead><tbody>
<tr><td>0</td><td>Insert</td><td>Tetap disisipkan, tanpa memeriksa kunci ganda.</td></tr>
<tr><td>1</td><td>Update</td><td>Baris dengan kunci itu diperbarui. Kalau belum ada, disisipkan.</td></tr>
<tr><td>2</td><td>Delete</td><td>Baris itu dihapus. Kalau tidak ada, tidak ada yang terjadi.</td></tr>
<tr><td>4</td><td>Upsert</td><td>Diperbarui, atau disisipkan kalau belum ada.</td></tr>
</tbody></table></div>
<p>Misal muatan awal berisi C01 Andi Bandung, C02 Budi Surabaya, C03 Citra Medan (tanpa <code>__rowMarker__</code>, dianggap insert semua). Berkasnya Parquet. Isi berkas kedua, ditulis sebagai teks supaya bisa dibaca:</p>
<pre class="file"><code>customer_id,name,city,__rowMarker__
C01,Andi,Depok,1
C03,Citra,Medan,2
C04,Dewi,Semarang,4</code></pre>
<p>Hasil akhir: C01 Andi Depok, C02 Budi Surabaya, C04 Dewi Semarang. C03 hilang. Jumlahnya tetap tiga baris. Perhatikan bahwa baris update harus berisi <b>semua</b> kolom, sedangkan baris delete cukup kolom kuncinya. Kalau kunci itu sendiri berubah, tulis delete untuk kunci lama lalu insert untuk kunci baru.</p>
<h3>Mengubah tabel</h3>
<ul>
<li>Menambah tabel: buat folder baru. Menghapus tabel: hapus foldernya.</li>
<li>Menambah kolom: taruh saja di berkas baru. Kolom yang hilang di berkas baru diisi NULL, bukan dihapus.</li>
<li>Mengganti nama atau tipe kolom, atau membuang kolom: hapus folder tabel dan buat ulang dengan semua datanya.</li>
<li>Berkas yang sudah diproses dipindahkan ke <code>_ProcessedFiles</code> atau <code>_FilesReadyToDelete</code>, lalu dibuang setelah tujuh hari. Berkas terakhir dibiarkan supaya nomor berikutnya ketahuan.</li>
</ul>`,
      ],
      cek: { q: "Tim gudang menulis berkas open mirroring untuk tabel tanpa _metadata.json. Mereka lalu mengirim baris dengan __rowMarker__ 2 untuk menghapus C03. Apa masalahnya?", opsi: [
        { t: "Angka 2 bukan nilai yang sah, karena delete ditandai 1 dan update ditandai 2.", kenapa: "Delete memang 2. Update yang 1." },
        { t: "Berkasnya ditolak karena format teks tidak boleh dipakai di landing zone, harus Parquet.", kenapa: "Teks berdelimiter seperti CSV didukung, asal aturannya dipenuhi." },
        { t: "Tanpa keyColumns, Fabric tidak tahu baris mana yang dimaksud, jadi delete tidak bisa.", benar: true, kenapa: "Betul. Tambahkan _metadata.json berisi keyColumns lebih dulu." },
      ] },
      latihan: ["fabric-08-18"],
    },
    {
      title: "Angka di Fabric masih kemarin, mirroring-nya macet?",
      topik: "Memantau mirroring",
      cakup: ["2.7"],
      isi: [
        `<p>Bu Ratna melihat total penjualan kemarin, padahal hari ini sudah ada pesanan. Sebelum panik, buka mirrored database dan lihat <b>Monitor replication</b>. Di sana ada status database, lalu daftar tabel dengan status, jumlah baris yang sudah disalin, dan kapan terakhir selesai.</p>
<div class="tw"><table class="t"><thead><tr><th>Status database</th><th>Artinya</th></tr></thead><tbody>
<tr><td>Running</td><td>Sedang menyalin muatan awal atau perubahan.</td></tr>
<tr><td>Running with warning</td><td>Jalan, dengan gangguan sementara.</td></tr>
<tr><td>Stopping atau Stopped</td><td>Penyalinan berhenti.</td></tr>
<tr><td>Failed</td><td>Kesalahan berat yang tidak bisa dipulihkan.</td></tr>
<tr><td>Paused</td><td>Muncul saat capacity Fabric dijeda lalu dinyalakan lagi. Penyalinan baru jalan setelah kamu memilih <b>Resume replication</b>.</td></tr>
</tbody></table></div>
<p>Tiap tabel punya status sendiri. Satu tabel bisa gagal sementara yang lain tetap jalan, jadi jangan hanya melihat status database. Contoh: database Running, tabel <code>orders</code> Failed. Laporan pesanan tertinggal, laporan lain normal.</p>
<p>Angka <b>Rows replicated</b> adalah jumlah kumulatif, termasuk semua insert, update, dan delete yang diterapkan. Jadi ia bisa jauh lebih besar dari jumlah baris di tabel.</p>
<h3>Cara lain</h3>
<ul>
<li><b>REST API atau SDK</b> untuk membaca status database dan tabel dari kode, misalnya untuk skrip pemeriksa.</li>
<li><b>Pemantauan tingkat workspace</b>: kalau diaktifkan, catatan operasi mirroring masuk ke tabel <code>MirroredDatabaseTableExecution</code> di KQL database pemantauan. Dari sana kamu bisa membaca jeda replikasi, kegagalan, dan perubahan tabel dengan KQL, lalu membuat dashboard.</li>
</ul>
<p>Kalau data tidak muncul-muncul: cek status tabelnya, cek capacity menyala, dan cek apakah ada perubahan struktur yang memicu pengambilan ulang.</p>`,
      ],
      cek: { q: "Database mirroring berstatus Running, tapi laporan pelanggan tertinggal. Apa yang kamu periksa berikutnya?", opsi: [
        { t: "Status dan waktu terakhir selesai untuk tabel pelanggan di daftar Monitor replication.", benar: true, kenapa: "Betul. Status database bisa baik walau satu tabel bermasalah." },
        { t: "Jumlah Rows replicated pada tabel pelanggan, karena angkanya harus sama dengan jumlah baris di sumber.", kenapa: "Angka itu kumulatif dari semua perubahan, jadi memang tidak sama dengan jumlah baris." },
        { t: "Tombol Stop lalu Start, supaya semua tabel disalin ulang dari awal dan pasti segar.", kenapa: "Itu menyalin ulang semua tabel. Periksa dulu mana yang bermasalah." },
      ] },
      latihan: ["fabric-08-19"],
    },
    {
      title: "Enam permintaan, tiga cara membawa data",
      topik: "Memilih shortcut, mirroring, atau Copy",
      cakup: ["2.7","2.6"],
      isi: [
        `<p>Sekarang latihan. Ada tiga cara membuat data muncul di Fabric: <b>shortcut</b> (tidak disalin), <b>mirroring</b> (disalin dan terus diikuti), dan <b>menyalin</b> dengan Copy job atau Pipeline (disalin menurut jadwal). Tanyakan dua hal. Boleh disalin atau tidak? Harus segar seberapa cepat?</p>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan</th><th>Pilih</th><th>Datanya disalin?</th></tr></thead><tbody>
<tr><td>Data sudah ada di OneLake atau penyimpanan berkas, cukup dibaca</td><td>shortcut</td><td>Tidak</td></tr>
<tr><td>Database operasional, harus ikut berubah hampir seketika</td><td>mirroring</td><td>Ya, terus-menerus (kecuali jenis metadata)</td></tr>
<tr><td>Cukup sesuai jadwal, sumber tidak didukung mirroring, atau perlu diubah saat dipindah</td><td>Copy job atau Pipeline</td><td>Ya, menurut jadwal</td></tr>
</tbody></table></div>
<p>Jawab dulu tiap kasus, lalu buka jawabannya.</p>
<p><b>1. Sinta:</b> “Database pesanan di Azure SQL. Dimas mau angka yang hampir sama dengan sekarang, tanpa mengganggu aplikasi.”</p>
<details><summary>Keputusan</summary><p>Database mirroring. Sumbernya didukung, perubahannya diikuti terus, dan kueri Dimas jalan di salinan, bukan di database aplikasi.</p></details>
<p><b>2. Bayu:</b> “Tim keuangan butuh tabel <code>fact_sales</code> di workspace mereka. Jangan ada salinan kedua.”</p>
<details><summary>Keputusan</summary><p>Internal shortcut ke tabel itu.</p></details>
<p><b>3. Kurir:</b> “Berkas harian 500 GB ada di ADLS kami, kalian cukup baca.”</p>
<details><summary>Keputusan</summary><p>External shortcut di folder Files. Kalau berkas itu harus jadi tabel dengan sendirinya, tambahkan shortcut transformations.</p></details>
<p><b>4. Bu Ratna:</b> “Aplikasi mitra hanya punya API web. Data boleh segar besok pagi.”</p>
<details><summary>Keputusan</summary><p>Menyalin dengan Pipeline atau Copy job, sesuai jadwal. Tidak ada database untuk di-mirror, dan API bukan penyimpanan yang bisa ditunjuk shortcut.</p></details>
<p><b>5. Tim analitik lain:</b> “Data kami di Databricks Unity Catalog. Kalian boleh baca, jangan disalin.”</p>
<details><summary>Keputusan</summary><p>Metadata mirroring (mirrored Azure Databricks catalog). Daftar tabel ikut, data dibaca lewat shortcut.</p></details>
<p><b>6. Tim gudang:</b> “Program kami sendiri, bisa menulis berkas. Ingin tabelnya ikut berubah hampir seketika.”</p>
<details><summary>Keputusan</summary><p>Open mirroring dengan landing zone.</p></details>
<aside class="soal"><p><b>Di soal ujian.</b> Kalau dua pilihan sama-sama mungkin, cari kata pembeda. “Tanpa menyalin” membuang Copy dan database mirroring. “Hampir real-time” membuang jadwal malam. “Sumber tidak didukung” mendorong ke open mirroring atau menyalin.</p></aside>`,
      ],
      cek: { q: "Sebuah aplikasi lama menyimpan datanya di berkas yang diekspor sekali sehari ke folder biasa di ADLS. Tim ingin berkas itu terbaca di Fabric tanpa disalin, dan isinya boleh sebanding dengan ekspor terakhir. Apa yang cocok?", opsi: [
        { t: "Database mirroring, supaya setiap perubahan di aplikasi lama ikut masuk ke OneLake.", kenapa: "Sumbernya cuma berkas di ADLS, bukan database yang didukung mirroring, dan datanya akan disalin." },
        { t: "External shortcut ke folder ADLS itu.", benar: true, kenapa: "Betul. Berkas dibaca di tempat, dan kesegarannya mengikuti ekspor harian." },
        { t: "Copy job terjadwal setiap malam ke lakehouse, lalu membaca salinannya di sana.", kenapa: "Ini bekerja, tapi membuat salinan kedua padahal diminta tidak disalin." },
      ] },
      latihan: ["fabric-08-20"],
    },
    {
      title: "Data baru datang. Taruh di mana?",
      topik: "Panduan resmi memilih tempat simpan",
      cakup: ["2.4"],
      isi: [
        `<p>Bayu datang dengan daftar data baru dan satu pertanyaan: “Yang ini ditaruh di mana?” Kalau kamu menebak dari kebiasaan, ujungnya sering salah tempat. Microsoft menyediakan panduan memilih, yang disebut <dfn>decision guide</dfn>. Isinya tabel kebutuhan dan pilihan, plus contoh skenario.</p>
<p>Ada lima tempat simpan yang sering dipertimbangkan:</p>
<div class="tw"><table class="t"><thead><tr><th>Kebutuhan utama</th><th>Tempat simpan</th><th>Terbaca di OneLake dalam format terbuka?</th></tr></thead><tbody>
<tr><td>Data event yang mengalir, sangat rinci, untuk analisis interaktif</td><td>Eventhouse</td><td>Harus dinyalakan sendiri (opt-in).</td></tr>
<tr><td>Database NoSQL (dokumen tanpa schema tetap)</td><td><dfn>Cosmos DB in Fabric</dfn></td><td>Ya, otomatis.</td></tr>
<tr><td>Transaksi aplikasi (OLTP) atau tabel ternormalisasi</td><td>SQL database</td><td>Ya, otomatis.</td></tr>
<tr><td>Data warehouse perusahaan, BI berbasis SQL, transaksi SQL penuh</td><td>Warehouse</td><td>Ya, otomatis.</td></tr>
<tr><td>Big data dan machine learning, data terstruktur sampai tidak terstruktur, rekayasa data</td><td>Lakehouse</td><td>Ya, otomatis.</td></tr>
</tbody></table></div>
<p>Untuk AI dengan data <b>vektor</b> (deretan angka yang mewakili arti sebuah teks atau gambar, dipakai pencarian “yang mirip”), pilihannya SQL database atau Cosmos DB in Fabric.</p>
<p>Kata “ternormalisasi” artinya data dipecah ke beberapa tabel agar tiap fakta disimpan sekali, lalu dihubungkan dengan kunci. Itu pola database aplikasi.</p>
<h3>Cosmos DB in Fabric sebentar saja</h3>
<p>Ini database NoSQL yang mesinnya sama dengan Azure Cosmos DB for NoSQL, tanpa schema tetap, cocok untuk data semi-structured dan model data yang sering berubah. Skalanya otomatis. Ia mendukung pencarian vektor, pencarian teks, dan gabungannya. Datanya otomatis muncul di OneLake sebagai Delta, jadi bisa digabung dengan data lain.</p>
<h3>Siapa yang memakainya</h3>
<div class="tw"><table class="t"><thead><tr><th>Tempat simpan</th><th>Biasanya dipakai</th><th>Keahlian dan bahasa</th></tr></thead><tbody>
<tr><td>Eventhouse</td><td>Pembuat aplikasi, ilmuwan data, data engineer</td><td>Tanpa kode, KQL, dan sebagian SQL</td></tr>
<tr><td>Cosmos DB in Fabric</td><td>Pembuat aplikasi dan AI</td><td>Konsep NoSQL, REST API, Python, C#, JavaScript, Java</td></tr>
<tr><td>SQL database</td><td>Pembuat aplikasi, pengembang dan admin database</td><td>T-SQL, SSMS, VS Code</td></tr>
<tr><td>Warehouse</td><td>Pengembang dan arsitek warehouse, data engineer</td><td>T-SQL, tanpa kode, star schema</td></tr>
<tr><td>Lakehouse</td><td>Data engineer, ilmuwan data</td><td>PySpark, Spark SQL, Scala, R, notebook</td></tr>
</tbody></table></div>
<h3>Opt-in di Eventhouse</h3>
<p>Semua penyimpanan di atas otomatis menyediakan datanya di OneLake, kecuali KQL database di Eventhouse. Di sana <b>OneLake availability</b> (<a href="#fabric-05">Bab 6</a>) harus kamu aktifkan sendiri. Kalau Spark tidak bisa melihat data klik, cek setelan itu dulu.</p>
<aside class="jebak"><p><b>Yang sering salah.</b> Mengira memilih satu tempat simpan berarti semua data harus di sana. Satu solusi boleh memakai beberapa, karena semuanya bertemu di OneLake.</p></aside>`,
      ],
      cek: { q: "Dimas ingin membaca data klik dari KQL database kqldb_web dengan notebook Spark, lewat OneLake, tetapi datanya tidak terlihat. Apa yang paling mungkin belum dikerjakan?", opsi: [
        { t: "Data klik harus disalin ke warehouse lebih dulu, karena Eventhouse tidak pernah bisa dibaca dari OneLake.", kenapa: "Bisa dibaca dari OneLake, asal diaktifkan." },
        { t: "OneLake availability di KQL database itu belum diaktifkan.", benar: true, kenapa: "Betul. Untuk Eventhouse, ini harus dinyalakan sendiri." },
        { t: "Capacity belum mendukung Delta, sehingga semua penyimpanan harus dinyalakan satu per satu.", kenapa: "Lakehouse, warehouse, dan SQL database sudah otomatis. Yang opt-in hanya Eventhouse." },
      ] },
      latihan: ["fabric-08-24"],
    },
    {
      title: "Lima permintaan dari TokoKita",
      topik: "Latihan memilih tempat simpan",
      cakup: ["2.4"],
      isi: [
        `<p>Sekarang giliranmu memutuskan. Untuk tiap permintaan, tentukan dulu tiga hal: siapa yang <b>menulis</b> datanya dan dengan bahasa apa, <b>bentuk</b> datanya, dan <b>seberapa cepat</b> jawabannya dibutuhkan.</p>
<p><b>Sinta:</b> “Aplikasi retur baru. Banyak orang menambah dan mengubah satu retur sekaligus. Retur harus selalu menunjuk pesanan yang benar-benar ada, dan database yang harus menolaknya kalau salah.”</p>
<details><summary>Keputusan</summary><p><b>SQL database.</b> Ini OLTP dengan banyak pemakai bersamaan, transaksi ACID penuh, dan <i>foreign key yang ditegakkan</i> (database menolak baris yang menunjuk data yang tidak ada). Panduan resmi memberi contoh persis ini. Warehouse mengenal foreign key hanya sebagai catatan NOT ENFORCED (<a href="#fabric-04">Bab 5</a>), jadi ia tidak menolak.</p></details>
<p><b>Dimas:</b> “Model penjualan. Tim saya cuma menguasai T-SQL. Saat memuat, fact table dan dimension table harus berubah bersama-sama, atau tidak sama sekali.”</p>
<details><summary>Keputusan</summary><p><b>Warehouse.</b> Dua petunjuk: T-SQL untuk menulis, dan transaksi beberapa tabel. Lakehouse tidak mendukung transaksi beberapa tabel.</p></details>
<p><b>Bayu:</b> “Klik situs dan posisi GPS truk masuk terus. Kami ingin membandingkan jam ini dengan jam kemarin dan menganalisis rute di peta.”</p>
<details><summary>Keputusan</summary><p><b>Eventhouse.</b> Data event berurutan waktu, analisis deret waktu dan geospasial (data yang punya lokasi), dan jawaban cepat.</p></details>
<p><b>Kamu sendiri:</b> “Foto produk, JSON mentah, dan CSV kurir. Saya mengolahnya dengan PySpark. Rekan lain hanya mau membaca dengan T-SQL.”</p>
<details><summary>Keputusan</summary><p><b>Lakehouse.</b> Segala bentuk data, ditulis dengan Spark, dan pembaca T-SQL cukup lewat SQL analytics endpoint tanpa izin mengubah data.</p></details>
<p><b>Bu Ratna:</b> “Asisten chat produk. Tiap produk punya keterangan yang bentuknya beda-beda, dan harus bisa mencari yang mirip artinya.”</p>
<details><summary>Keputusan</summary><p><b>Cosmos DB in Fabric.</b> Dokumen tanpa schema tetap, plus pencarian vektor untuk aplikasi AI.</p></details>
<h3>Perbandingan yang paling sering diuji: Lakehouse atau Warehouse</h3>
<div class="tw"><table class="t"><thead><tr><th>Pertanyaan</th><th>Lakehouse</th><th>Warehouse</th></tr></thead><tbody>
<tr><td>Cara mengembangkan</td><td>Spark (Python, Scala, Spark SQL, R)</td><td>T-SQL</td></tr>
<tr><td>Transaksi beberapa tabel</td><td>Tidak</td><td>Ya</td></tr>
<tr><td>Bentuk data</td><td>Terstruktur dan tidak, atau belum yakin</td><td>Terstruktur saja</td></tr>
<tr><td>T-SQL lewat jalur masing-masing</td><td>SQL analytics endpoint: hanya baca, plus view dan function</td><td>Baca, tulis, DDL, DML penuh</td></tr>
<tr><td>Cara memuat data</td><td>Spark, pipeline, dataflow, shortcut</td><td><code>COPY INTO</code>, <code>INSERT</code>, <code>CTAS</code>, pipeline, dataflow</td></tr>
</tbody></table></div>
<p>Contoh penerapan TokoKita: berkas mentah di <code>lh_bronze</code>, tabel bersih di <code>lh_silver</code>, fact dan dimension table di <code>wh_gold</code>, klik di <code>kqldb_web</code>. Warehouse bisa membaca tabel lakehouse dengan nama tiga bagian, jadi data tidak perlu disalin dulu.</p>
<p>Satu rincian kecil: collation (aturan membandingkan teks) bawaan SQL database adalah <code>SQL_Latin1_General_CP1_CI_AS</code>, yang tidak peka huruf besar-kecil. Warehouse bawaannya peka. Jadi <code>WHERE city = 'bandung'</code> bisa cocok di satu tempat dan tidak di tempat lain.</p>`,
      ],
      cek: { q: "Tim data berisi campuran pemakai PySpark dan analis T-SQL yang hanya membaca. Data beberapa terabyte berbentuk tabel dan berkas mentah. Apa pilihannya?", opsi: [
        { t: "Warehouse, karena analis T-SQL membutuhkan penyimpanan yang menerima T-SQL untuk membaca.", kenapa: "Membaca dengan T-SQL juga bisa lewat SQL analytics endpoint lakehouse. Warehouse tidak menampung berkas mentah." },
        { t: "Lakehouse, dengan analis membaca lewat SQL analytics endpoint.", benar: true, kenapa: "Betul. Ini persis skenario resmi tim campuran dengan pembaca T-SQL." },
        { t: "SQL database, karena tim T-SQL dan PySpark sama-sama bisa mengakses tabel ternormalisasi di sana.", kenapa: "SQL database dibuat untuk transaksi aplikasi, bukan beberapa terabyte data analitik mentah." },
      ] },
      latihan: ["fabric-08-21"],
    },
    {
      title: "Satu tugas, lima alat yang bisa mengerjakannya",
      topik: "Dataflow Gen2, notebook, T-SQL, KQL, dan alat penyalin",
      cakup: ["2.5"],
      isi: [
        `<p>Dimas, Sinta, dan kamu bisa membersihkan tabel pesanan yang sama dengan alat berbeda, dan hasilnya sama. Jadi pertanyaannya bukan “bisa atau tidak”, tapi “siapa yang merawatnya besok, dan datanya seperti apa”.</p>
<p>Mulai dari tabel resmi yang membandingkan alat pemindah dan pengubah data:</p>
<div class="tw"><table class="t"><thead><tr><th>Alat</th><th>Dipakai terutama untuk</th><th>Orang dan keahlian</th><th>Sumber</th><th>Seberapa berat ubahannya</th></tr></thead><tbody>
<tr><td>Copy activity (di Pipeline)</td><td>Memindahkan data, migrasi</td><td>Data engineer, data integrator. ETL, SQL, JSON. Tanpa atau sedikit kode</td><td>50+ connector</td><td>Ringan: ubah tipe, petakan kolom, gabung atau pecah berkas, ratakan struktur bersarang</td></tr>
<tr><td>Copy job</td><td>Memindahkan, incremental, replikasi</td><td>Analis bisnis, data integrator, data engineer. Tanpa atau sedikit kode</td><td>50+ connector</td><td>Ringan, sama seperti Copy activity</td></tr>
<tr><td>Dataflow Gen2</td><td>Memasukkan, mengubah, merapikan, memprofil data</td><td>Data engineer, integrator, analis. ETL, M, SQL. Power Query</td><td>150+ connector</td><td>Ringan sampai berat: 300+ fungsi transformasi</td></tr>
<tr><td>Eventstream</td><td>Memasukkan dan mengubah data event</td><td>Data engineer, ilmuwan data. SQL, JSON, sistem pesan. Kanvas tanpa kode</td><td>Database ber-CDC, Kafka, sistem pesan, aliran event</td><td>Ringan</td></tr>
<tr><td>Spark (notebook atau Spark job definition)</td><td>Memasukkan, mengubah, memproses, memprofil</td><td>Data engineer. Menulis kode Scala, Python, Spark SQL, R</td><td>Ratusan library</td><td>Bebas: ringan sampai berat</td></tr>
</tbody></table></div>
<p>Connector adalah penghubung siap pakai ke sebuah sumber. Jumlahnya bertambah terus, jadi ingat urutannya saja: Dataflow Gen2 punya lebih banyak daripada alat penyalin.</p>
<h3>Dua alat lain untuk mengubah</h3>
<ul>
<li><b>T-SQL</b> dipakai untuk data yang sudah ada di Warehouse (atau dibaca dari SQL analytics endpoint): join, agregasi, <code>MERGE</code>, stored procedure.</li>
<li><b>KQL</b> dipakai untuk data event di KQL database: filter waktu, <code>summarize</code>, pencarian teks.</li>
</ul>
<h3>Urutan bertanya</h3>
<ol>
<li>Datanya sudah di mana? Sudah di Warehouse dan timnya SQL: T-SQL. Event di KQL database: KQL.</li>
<li>Siapa yang merawat? Orang tanpa kode yang akrab Power Query: Dataflow Gen2.</li>
<li>Perlu logika rumit, library Python, atau data sangat besar dan beragam: notebook.</li>
<li>Cuma memindahkan: Copy job atau Copy activity. Event yang datang terus: Eventstream.</li>
</ol>`,
      ],
      cek: { q: "Analis yang terbiasa Power Query perlu menarik data dari puluhan sumber, membersihkan kolomnya, lalu memuat ke lakehouse tanpa menulis kode. Alat mana yang cocok?", opsi: [
        { t: "Copy activity di Pipeline, karena punya connector banyak dan bisa memetakan kolom serta mengubah tipe.", kenapa: "Copy activity hanya mengubah ringan. Pembersihan kolom seperti ini bukan bagiannya." },
        { t: "Notebook PySpark, karena Spark bisa membaca ratusan sumber lewat library dan membersihkan data bebas.", kenapa: "Bisa, tapi harus menulis kode, padahal diminta tanpa kode." },
        { t: "Dataflow Gen2, karena antarmukanya Power Query dengan ratusan fungsi.", benar: true, kenapa: "Betul. Sesuai keahlian dan kebutuhan tanpa kode." },
      ] },
      latihan: ["fabric-08-29"],
    },
    {
      title: "Total harian dihitung berulang-ulang, padahal datanya sama",
      topik: "Materialized lake view",
      cakup: ["2.5"],
      isi: [
        `<p>Lima orang membuka dashboard yang sama. Masing-masing memicu join dan penjumlahan jutaan baris dari nol. Kamu juga sudah punya notebook untuk menyiapkan silver dan gold, dan tiap kali urutannya harus kamu atur sendiri.</p>
<p>Bagaimana kalau kamu cukup menulis <b>hasil apa yang kamu mau</b> sebagai satu kueri, lalu Fabric yang menyimpan hasilnya sebagai tabel Delta dan menyegarkannya? Itu <dfn>materialized lake view</dfn>. Materialized artinya hasilnya benar-benar disimpan, bukan dihitung tiap kali dibaca. Ia ditulis dengan Spark SQL di lakehouse ber-schema.</p>
<p>Silver: pesanan yang sudah dibayar, dengan aturan mutu.</p>
<pre class="sql"><code>CREATE MATERIALIZED LAKE VIEW silver.paid_orders
(
  CONSTRAINT valid_amount CHECK (total_amount &gt; 0) ON MISMATCH DROP
)
AS SELECT order_id, customer_id, order_date, total_amount
FROM bronze.orders
WHERE status = 'paid'</code></pre>
<p>Gold: total per hari.</p>
<pre class="sql"><code>CREATE MATERIALIZED LAKE VIEW gold.daily_sales
AS SELECT order_date, SUM(total_amount) AS total
FROM silver.paid_orders
GROUP BY order_date</code></pre>
<p>Dari lima pesanan TokoKita, hasil gold-nya:</p>
<div class="tw"><table class="t"><thead><tr><th>order_date</th><th>total</th></tr></thead><tbody>
<tr><td>2026-11-02</td><td>200.000</td></tr>
<tr><td>2026-11-03</td><td>255.000</td></tr>
</tbody></table></div>
<p>Tanggal 2 adalah 1001 (170.000) ditambah 1002 (30.000). Tanggal 3 hanya 1004 (255.000), karena 1003 batal dan 1005 belum dibayar.</p>
<h3>Urutan diurus sendiri</h3>
<p>Fabric membaca bahwa <code>gold.daily_sales</code> memakai <code>silver.paid_orders</code>, lalu menyegarkan silver lebih dulu. Ketergantungan bisa dilihat dan dijadwalkan di menu <b>Materialized lake views</b>, <b>Manage</b>. Jangan mengatur urutannya dari notebook.</p>
<h3>Cara menyegarkan</h3>
<div class="tw"><table class="t"><thead><tr><th>Cara</th><th>Kapan terjadi</th></tr></thead><tbody>
<tr><td>Skip</td><td>Tidak ada perubahan di sumber.</td></tr>
<tr><td>Incremental</td><td>Hanya data baru atau berubah yang diproses.</td></tr>
<tr><td>Full</td><td>Dibangun ulang semua, karena pola kueri tidak didukung incremental, perubahannya tidak bisa diproses bertahap, atau datanya kecil sehingga lebih cepat dihitung ulang.</td></tr>
</tbody></table></div>
<p>Syarat incremental: <b>semua tabel sumber</b> menyalakan catatan perubahan baris Delta (disingkat CDF):</p>
<pre class="sql"><code>ALTER TABLE bronze.orders SET TBLPROPERTIES (delta.enableChangeDataFeed = true)</code></pre>
<p>“Semua sumber” termasuk view lain. <code>gold.daily_sales</code> membaca <code>silver.paid_orders</code>, jadi silver juga harus menyalakan CDF (tambahkan <code>TBLPROPERTIES (delta.enableChangeDataFeed = true)</code> saat membuatnya). Tanpa CDF, pilihannya cuma skip atau full.</p>
<p>Dengan CDF pun belum tentu incremental:</p>
<ul>
<li>Sumber cuma bertambah baris: bisa incremental.</li>
<li>Ada baris diubah atau dihapus: perlu petunjuk kunci unik (<code>REFRESH_HINT</code>, preview per Desember 2026). Tanpa itu, full.</li>
<li>Kueri memakai fungsi jendela, <code>DISTINCT</code>, atau <code>current_timestamp()</code>: full.</li>
<li><code>SUM</code>, <code>MIN</code>, <code>MAX</code>, <code>COUNT</code> aman. Agregat lain seperti <code>AVG</code> minta tabel sumber dipartisi menurut kolom yang dipakai di <code>GROUP BY</code>.</li>
</ul>
<p>Mau bangun ulang sekali saja? Jalankan <code>REFRESH MATERIALIZED LAKE VIEW gold.daily_sales FULL</code>.</p>
<h3>Aturan mutu</h3>
<p><code>CONSTRAINT ... CHECK</code> menulis syarat tiap baris. <code>ON MISMATCH DROP</code> membuang baris yang melanggar diam-diam. <code>FAIL</code> menghentikan penyegaran dengan pesan kesalahan, dan itulah bawaannya kalau tidak kamu tulis.</p>
<h3>Membaca berkas langsung</h3>
<p>Dengan <code>USING OneLake_Files</code>, materialized lake view bisa membaca berkas <b>CSV atau Parquet</b> dari folder OneLake (atau shortcut folder), sebagai lapisan bronze tanpa langkah salin. Jalur berkas tidak boleh berisi spasi.</p>
<h3>Kapan tidak cocok</h3>
<ul>
<li>Logika bukan SQL, misalnya model machine learning, panggilan API, atau Python rumit. Pakai notebook.</li>
<li>Streaming yang butuh hasil di bawah satu detik. Pakai Real-Time Intelligence.</li>
<li>Kueri yang jarang dipakai atau cuma sekali.</li>
</ul>
<p>Batas lain: tidak bisa di-<code>INSERT</code>, <code>UPDATE</code>, atau <code>DELETE</code>; tidak boleh memakai time travel, fungsi buatan sendiri, atau temp view; nama schema tidak boleh semua huruf besar. Bisa ditulis juga dengan PySpark (preview per Desember 2026), tapi selalu full.</p>`,
      ],
      cek: { q: "Materialized lake view gold-mu selalu dibangun ulang penuh. Tabel sumbernya hanya bertambah baris, dan kuerinya cuma SUM per tanggal. Apa yang paling mungkin kurang?", opsi: [
        { t: "Catatan perubahan baris Delta (CDF) belum dinyalakan di semua tabel sumber.", benar: true, kenapa: "Betul. Tanpa itu pilihannya hanya skip atau full." },
        { t: "Aturan CONSTRAINT dengan ON MISMATCH DROP belum ditulis, sehingga Fabric ragu memproses bertahap.", kenapa: "Aturan mutu tidak disyaratkan untuk incremental." },
        { t: "View-nya harus ditulis ulang dengan PySpark, karena Spark SQL selalu membangun ulang penuh.", kenapa: "Terbalik. Yang selalu full adalah yang ditulis dengan PySpark." },
      ] },
      latihan: ["fabric-08-27"],
    },
    {
      title: "Enam permintaan, pilih alatnya",
      topik: "Latihan memilih alat transformasi",
      cakup: ["2.5"],
      isi: [
        `<p>Baca permintaannya, putuskan, baru buka jawabannya. Perhatikan kata yang menunjuk ke <b>siapa</b> dan <b>di mana datanya</b>.</p>
<p><b>1. Dimas:</b> “Tabel fact dan dimension sudah di <code>wh_gold</code>. Saya mau prosedur yang memperbarui harga produk setiap malam.”</p>
<details><summary>Keputusan</summary><p><b>T-SQL</b> di Warehouse (stored procedure). Data sudah di sana, timnya SQL, dan ada transaksi.</p></details>
<p><b>2. Staf keuangan:</b> “Saya bisa Power Query di Excel. Saya mau menggabungkan berkas dari beberapa sistem tanpa kode.”</p>
<details><summary>Keputusan</summary><p><b>Dataflow Gen2.</b></p></details>
<p><b>3. Kamu:</b> “Teks ulasan pelanggan harus dibersihkan dengan library Python, lalu dinilai nadanya.”</p>
<details><summary>Keputusan</summary><p><b>Notebook.</b> Logikanya Python, di luar jangkauan SQL dan Power Query.</p></details>
<p><b>4. Bayu:</b> “Klik situs di KQL database. Hitung klik per menit untuk dashboard.”</p>
<details><summary>Keputusan</summary><p><b>KQL.</b> Datanya sudah di sana dan pertanyaannya berbasis waktu.</p></details>
<p><b>5. Sinta:</b> “Salin 40 tabel database ke lakehouse tiap jam, hanya baris baru.”</p>
<details><summary>Keputusan</summary><p><b>Copy job.</b> Tugasnya memindahkan dengan incremental, bukan mengubah. Kalau butuh hampir seketika, mirroring lebih pas.</p></details>
<p><b>6. Kamu:</b> “Bronze ke silver ke gold dengan SQL, ada aturan mutu, dan saya malas mengatur urutannya.”</p>
<details><summary>Keputusan</summary><p><b>Materialized lake view.</b></p></details>
<h3>Petunjuk kata di soal</h3>
<div class="tw"><table class="t"><thead><tr><th>Frasa di soal</th><th>Arah</th></tr></thead><tbody>
<tr><td><i>no code</i>, <i>Power Query</i>, <i>citizen developer</i></td><td>Dataflow Gen2</td></tr>
<tr><td><i>Python libraries</i>, <i>complex transformations</i>, <i>very large and unstructured</i></td><td>Notebook</td></tr>
<tr><td><i>multi-table transaction</i>, <i>stored procedure</i>, <i>T-SQL team</i></td><td>T-SQL di Warehouse</td></tr>
<tr><td><i>telemetry</i>, <i>time series</i>, <i>data in an eventhouse</i></td><td>KQL</td></tr>
<tr><td><i>copy only</i>, <i>minimize development effort</i></td><td>Copy job</td></tr>
<tr><td><i>declarative</i>, <i>dependencies</i>, <i>data quality rules</i> di lakehouse</td><td>materialized lake view</td></tr>
</tbody></table></div>`,
      ],
      cek: { q: "Tim data ingin menulis ubahan bronze ke gold dengan SQL saja, dengan aturan mutu per baris dan urutan penyegaran yang ditentukan otomatis. Data ada di lakehouse. Apa pilihannya?", opsi: [
        { t: "Stored procedure T-SQL di SQL analytics endpoint lakehouse yang menulis tabel silver dan gold.", kenapa: "SQL analytics endpoint hanya membaca. Ia tidak bisa menulis tabel." },
        { t: "Dataflow Gen2 dengan beberapa kueri, lalu dijadwalkan satu per satu sesuai urutan yang kamu tentukan.", kenapa: "Urutannya tetap kamu urus sendiri, dan tulisannya bukan SQL." },
        { t: "Materialized lake view dengan CONSTRAINT di lakehouse itu.", benar: true, kenapa: "Betul. SQL, aturan mutu, dan urutan otomatis." },
      ] },
      latihan: ["fabric-08-25"],
    },
    {
      title: "Tombolnya ada di mana, dan siapa yang boleh menekannya?",
      topik: "Tab OneLake di workspace settings dan setelan keamanan",
      cakup: ["1.3"],
      isi: [
        `<p>Bayu minta dua hal dalam satu pesan: hemat biaya penyimpanan, dan tahu siapa membaca data apa. Keduanya diatur di tempat yang sama, yaitu <b>Workspace settings</b> lalu tab <b>OneLake</b>. Sekelompok setelan di sana disebut <dfn>OneLake workspace settings</dfn>.</p>
<p>Ini peta isinya. Rinciannya dibahas satu per satu sesudah ini.</p>
<div class="tw"><table class="t"><thead><tr><th>Yang diatur</th><th>Gunanya</th></tr></thead><tbody>
<tr><td>Simpanan sementara untuk shortcut</td><td>Mengurangi biaya unduh dari luar. Sudah kamu lihat di bagian shortcut.</td></tr>
<tr><td>Pencatatan akses data ke lakehouse</td><td>Jejak siapa membuka atau mengubah apa.</td></tr>
<tr><td>Aturan otomatis memindahkan berkas ke penyimpanan lebih murah</td><td>Menekan biaya data lama.</td></tr>
<tr><td>Pemulihan berkas yang terhapus</td><td>Jaring pengaman kalau salah hapus.</td></tr>
<tr><td>Menerima kunci akses sementara</td><td>Membiarkan aplikasi masuk untuk waktu singkat.</td></tr>
</tbody></table></div>
<p>Pencatatan akses, aturan pemindahan berkas, dan pemulihan berkas sama-sama butuh peran <b>Admin</b> workspace.</p>
<h3>Setelan di tingkat tenant dan di luar tab</h3>
<p>Ada setelan yang dipegang Fabric administrator, di admin portal. Yang penting di sini:</p>
<ul>
<li><b>Users can access data stored in OneLake with apps external to Fabric.</b> Kalau menyala, aplikasi di luar Fabric (misalnya yang memakai API ADLS atau OneLake file explorer) bisa membaca data OneLake. Kalau dimatikan, aplikasi internal seperti Spark, rekayasa data, dan warehouse tetap bisa, tapi aplikasi luar tidak. Setelan ini <b>wajib menyala</b> kalau shortcut dipakai bersama aturan akses per tabel dan folder di dalam OneLake.</li>
</ul>
<p>Lalu tiga perlindungan lain:</p>
<ul>
<li><b>Enkripsi.</b> Data OneLake selalu disimpan dalam keadaan teracak (terenkripsi). Bawaannya, Microsoft yang memegang kuncinya. Kalau perusahaanmu ingin memegang kunci sendiri, pakai <b>customer-managed keys</b>, diatur per workspace:
<ol>
<li>Simpan kunci jenis RSA di Azure Key Vault (brankas kunci di Azure). Brankasnya harus menyalakan pengaman penghapusan, termasuk purge protection, supaya kuncinya tidak bisa hilang karena salah hapus.</li>
<li>Fabric administrator menyalakan tenant setting <b>Apply customer-managed keys</b>.</li>
<li>Admin workspace menyalakannya di <b>Workspace settings</b>, bagian <b>Encryption</b>.</li>
</ol>
Syaratnya: capacity F (trial tidak bisa), dan workspace itu hanya boleh berisi jenis item tertentu.</li>
<li><b>TLS</b> (cara mengacak data selagi dikirim lewat jaringan). Data yang berjalan di jaringan dienkripsi minimal TLS 1.2, dan TLS 1.3 dipakai kalau bisa. Sambungan masuk ke OneLake juga memaksa minimal 1.2.</li>
<li><b>Private link.</b> Membatasi jalur masuk ke OneLake lewat jaringan pribadi, bukan internet terbuka.</li>
</ul>
<aside class="soal"><p><b>Di soal ujian.</b> Perhatikan siapa yang boleh. “Semua aplikasi dari luar Fabric diblokir” adalah tenant setting, bukan setelan workspace. “Kunci enkripsi milik kami” adalah customer-managed keys per workspace.</p></aside>`,
      ],
      cek: { q: "Aplikasi internal perusahaan yang berjalan di luar Fabric tidak bisa membaca OneLake, sementara notebook di Fabric bisa. Setelan mana yang paling mungkin mati?", opsi: [
        { t: "Customer-managed keys untuk workspace, karena aplikasi luar tidak punya kunci enkripsinya.", kenapa: "Kunci itu mengatur enkripsi saat disimpan, bukan siapa yang boleh memanggil dari luar." },
        { t: "Tenant setting Users can access data stored in OneLake with apps external to Fabric.", benar: true, kenapa: "Betul. Mematikannya memblokir aplikasi luar tanpa mengganggu aplikasi internal." },
        { t: "Private link, karena tanpa private link aplikasi di luar Fabric tidak bisa terhubung ke OneLake sama sekali.", kenapa: "Private link membatasi jalur, bukan syarat untuk aplikasi luar. Tanpa private link jalur biasa tetap ada." },
      ] },
      latihan: ["fabric-08-30"],
    },
    {
      title: "Siapa yang membuka tabel gaji kemarin?",
      topik: "OneLake diagnostics",
      cakup: ["1.3"],
      isi: [
        `<p>Bu Ratna bertanya, “Ada yang membuka folder gaji kemarin malam?” Tanpa catatan, kamu cuma bisa menebak. Kalau pencatatan akses sudah menyala, tiap permintaan ke data ditulis sebagai baris JSON ke lakehouse pilihanmu. Namanya <dfn>OneLake diagnostics</dfn>.</p>
<h3>Cara menyalakannya</h3>
<ol>
<li>Siapkan lakehouse untuk menampung catatan.</li>
<li>Buka <b>Workspace settings</b>, tab <b>OneLake</b>.</li>
<li>Nyalakan <b>Add diagnostic events to a lakehouse</b>, lalu pilih lakehouse tadi.</li>
</ol>
<p>Catatan baru mengalir paling lama <b>1 jam</b> setelah dinyalakan.</p>
<div class="tw"><table class="t"><thead><tr><th>Syarat atau sifat</th><th>Aturannya</th></tr></thead><tbody>
<tr><td>Capacity</td><td>Lakehouse tujuan harus di capacity yang sama dengan workspace yang dicatat.</td></tr>
<tr><td>Siapa</td><td>Admin di workspace yang dicatat, dan Contributor di lakehouse tujuan.</td></tr>
<tr><td>Jaringan</td><td>Kalau workspace memakai private link masuk, lakehouse harus di jaringan pribadi yang sama.</td></tr>
<tr><td>Letak berkas</td><td><code>Files/DiagnosticLogs/OneLake/Workspaces/WorkspaceId/y=YYYY/m=MM/d=DD/h=HH/m=00/PT1H.json</code></td></tr>
<tr><td>Isi penting</td><td>Siapa (<code>executingUPN</code>), kapan, operasi apa (misalnya ReadFileOrGetBlob atau DeleteFile), sumber daya, lewat shortcut atau tidak, dan alamat IP.</td></tr>
<tr><td>Pindah capacity</td><td>Pencatatan otomatis mati. Pilih lakehouse baru di capacity yang baru.</td></tr>
<tr><td>Lakehouse tujuan dihapus</td><td>Pencatatan mati otomatis untuk semua workspace yang menunjuk ke sana.</td></tr>
</tbody></table></div>
<p>Akses lewat mesin Fabric dicatat sebagai pemberian akses sementara (<code>FabricWorkloadAccess</code>). Rincian apa yang dilakukan mesinnya ada di log mesin itu.</p>
<h3>Catatan yang tidak bisa dihapus</h3>
<p>Kamu bisa membuat catatan <b>immutable</b> (terkunci). Contoh: masa kunci 90 hari. Catatan tanggal 1 Januari tidak bisa diubah atau dihapus siapa pun sampai 90 hari lewat. Masa kuncinya diatur di workspace tempat lakehouse catatan berada, dan berlaku untuk semua catatan di situ.</p>
<p>Hati-hati, begitu diterapkan, masanya <b>tidak bisa diubah</b>. Ruang simpan terus bertambah, dan setelah masa kunci lewat, kamu sendiri yang harus membuang berkas lama.</p>
<h3>Menyembunyikan identitas</h3>
<p>Catatan berisi nama akun (<code>executingUPN</code>) dan alamat IP. Fabric administrator bisa mematikan tenant setting <b>Include end-user identifiers in OneLake diagnostic logs</b>, sehingga dua isian itu tidak ikut di catatan baru.</p>
<p>Diagnostics ini tidak cocok dengan perlindungan akses keluar antar workspace. Kalau keduanya dibutuhkan, lakehouse catatan harus ada di workspace yang sama.</p>`,
      ],
      cek: { q: "Workspace TokoKita-Prod dipindah ke capacity baru. Besoknya catatan akses berhenti bertambah. Apa yang kamu lakukan?", opsi: [
        { t: "Menunggu satu jam lagi, karena catatan memang selalu terlambat setelah capacity berpindah.", kenapa: "Satu jam adalah jeda saat pertama menyalakan. Pindah capacity mematikan pencatatan." },
        { t: "Memilih lakehouse tujuan di capacity baru dan menyalakan lagi pencatatannya.", benar: true, kenapa: "Betul. Pindah capacity mematikan diagnostics." },
        { t: "Membuat catatan immutable, supaya tidak terputus lagi saat capacity diganti di kemudian hari.", kenapa: "Immutable mencegah penghapusan berkas, bukan menjaga pencatatan tetap menyala." },
      ] },
      latihan: ["fabric-08-31"],
    },
    {
      title: "Data tiga tahun lalu masih disimpan di rak paling mahal",
      topik: "Storage tier dan lifecycle policy",
      cakup: ["1.3"],
      isi: [
        `<p>Pesanan dari 2023 hampir tidak pernah dibaca, tapi biaya simpannya sama dengan data kemarin. Penyimpanan punya beberapa “rak”: makin jarang dibaca, makin murah disimpan, tapi makin mahal tiap kali dibaca. Rak itu namanya <dfn>storage tier</dfn>.</p>
<div class="tw"><table class="t"><thead><tr><th>Tier</th><th>Biaya simpan</th><th>Biaya baca</th><th>Masa minimal</th><th>Cocok untuk</th></tr></thead><tbody>
<tr><td>Hot (bawaan)</td><td>Paling tinggi</td><td>Paling rendah</td><td>Tidak ada</td><td>Data yang sering dibaca</td></tr>
<tr><td>Cool</td><td>Lebih rendah</td><td>Lebih tinggi, plus biaya mengambil data</td><td>30 hari</td><td>Tabel historis, laporan lama</td></tr>
<tr><td>Cold</td><td>Paling rendah</td><td>Paling tinggi, plus biaya mengambil data</td><td>90 hari</td><td>Arsip untuk audit</td></tr>
</tbody></table></div>
<p>Ketiganya online dengan kecepatan yang sama. Kalau dipindah atau dihapus sebelum masa minimalnya, kamu tetap ditagih seperti bertahan penuh. Contoh: berkas di Cool dihapus setelah 21 hari, ditagih tambahan 9 hari.</p>
<p>Semua data baru mendarat di tier bawaan workspace, yang awalnya Hot. Mengubah tier bawaan dilakukan lewat API <b>Modify Default Tier</b>, dan semua berkas tanpa tier sendiri ikut pindah. Satu berkas bisa dipindah dengan Set Blob Tier, atau lewat Azure Storage Explorer.</p>
<h3>Memindahkan otomatis</h3>
<p>Memindahkan jutaan berkas satu per satu tidak mungkin. Kamu menulis aturan, lalu OneLake menjalankannya tiap hari. Kumpulan aturan itu namanya <dfn>lifecycle policy</dfn>. Letaknya di <b>Workspace settings</b>, <b>OneLake</b>, <b>Lifecycle management</b>, atau lewat API.</p>
<ul>
<li>Hanya <b>Admin</b> workspace yang bisa membuat, mengubah, atau menghapusnya.</li>
<li><b>Satu policy per workspace</b>, isinya paling banyak <b>10 rule</b> (aturan).</li>
<li>Tiap rule bisa dibatasi dengan sampai <b>10 prefix</b>, yaitu awalan alamat berkas. Contoh: <code>lh_bronze.Lakehouse/Files</code> berarti semua berkas di folder Files lakehouse itu. Prefix diawali nama item atau GUID-nya (nomor identitas panjang milik item), dan huruf besar-kecil diperhatikan. Tanpa prefix, rule kena ke semua berkas.</li>
<li>Aksi yang ada: <b>TierToCool</b>, <b>TierToCold</b>, dan <b>enableAutoTierToHotFromCool</b> (berkas Cool yang dibaca kembali naik ke Hot, sekali dalam 30 hari). Aksi terakhir hanya bisa dipasangkan dengan syarat berdasarkan akses.</li>
<li>Syarat dihitung dari hari sejak <b>diubah</b>, <b>dibuat</b>, atau <b>diakses</b> terakhir. Memakai syarat akses menyalakan pelacakan waktu akses, dan waktu akses semua berkas diset ke hari itu.</li>
<li>Kalau dua aksi cocok pada satu berkas, yang termurah dipakai. Cold lebih murah dari Cool.</li>
<li>Rule berjalan sehari sekali, dan yang baru dibuat bisa butuh sampai 24 jam.</li>
</ul>
<p>Contoh aturan TokoKita: berkas di <code>lh_bronze.Lakehouse/Files</code> yang tidak diubah 30 hari pindah ke Cool, yang 90 hari pindah ke Cold.</p>`,
      ],
      cek: { q: "Kamu ingin berkas yang tidak dibaca 60 hari masuk Cool, lalu otomatis balik ke Hot kalau dibuka lagi. Apa yang kamu tulis dalam rule?", opsi: [
        { t: "Syarat hari sejak diubah, dengan aksi TierToCool dan enableAutoTierToHotFromCool.", kenapa: "Aksi naik otomatis hanya bisa dipakai dengan syarat akses, bukan syarat waktu diubah." },
        { t: "Syarat hari sejak diakses, dengan aksi TierToCold dan enableAutoTierToHotFromCool sekaligus.", kenapa: "Aksi naik otomatis itu dari Cool, sementara berkasnya kamu taruh di Cold." },
        { t: "Syarat hari sejak diakses, dengan TierToCool dan enableAutoTierToHotFromCool.", benar: true, kenapa: "Betul. Keduanya cocok dan pelacakan akses akan menyala." },
      ] },
      latihan: ["fabric-08-32"],
    },
    {
      title: "Folder terhapus jam dua pagi, dan aplikasi luar minta akses sebentar",
      topik: "Soft delete dan OneLake SAS",
      cakup: ["1.3"],
      isi: [
        `<p>Pukul dua pagi, skrip pembersihan salah sasaran dan menghapus folder <code>Files/kurir_arsip</code>. Apakah datanya hilang selamanya? Belum tentu. Kalau berkas yang dihapus masih ditahan sementara sebelum dibuang benar-benar, kamu bisa mengambilnya kembali. Ini namanya <dfn>soft delete</dfn>.</p>
<ul>
<li>Menyala secara <b>bawaan</b> di setiap workspace dengan masa <b>7 hari</b>.</li>
<li>Diatur Admin workspace di <b>Workspace settings</b>, <b>OneLake</b>, <b>General</b>, tombol <b>Enable file-level soft delete</b>. Masanya 1 sampai 365 hari. Bisa juga lewat API.</li>
<li>Mengubah masa hanya berlaku untuk berkas yang dihapus <b>sesudahnya</b>. Kalau masa turun dari 28 ke 7 hari, yang dihapus kemarin masih bisa dipulihkan selama 28 hari.</li>
<li>Memulihkan butuh <b>izin tulis</b> pada berkasnya, lewat Azure Storage Explorer (pilih <b>Active and soft deleted blobs</b>, lalu <b>Undelete</b>), Azure PowerShell, atau REST API.</li>
<li>Data yang ditahan <b>tetap ditagih</b> seperti data aktif.</li>
<li>Menghapus item secara permanen masih menyisakan datanya selama masa soft delete. Menghapus workspace secara permanen <b>tidak</b>: datanya langsung hilang.</li>
</ul>
<h3>Akses sebentar untuk aplikasi luar</h3>
<p>Mitra kurir perlu mengunggah satu berkas, dan kamu tidak mau memberi mereka akun. Kamu bisa membuat token sementara yang menempel di alamat berkas, berisi izin dan batas waktunya. Token itu namanya <dfn>SAS token</dfn> (<i>shared access signature</i>), dan di OneLake dibuat atas nama identitas Entra.</p>
<div class="tw"><table class="t"><thead><tr><th>Hal</th><th>Aturan</th></tr></thead><tbody>
<tr><td>Masa berlaku</td><td>Paling lama <b>1 jam</b>. Meminta lebih lama akan gagal.</td></tr>
<tr><td>Cakupan</td><td>Hanya folder dan berkas di dalam item data. Tidak pernah melebihi izin orang yang membuatnya.</td></tr>
<tr><td>Tenant setting <b>Use short-lived user-delegated SAS tokens</b></td><td>Menyala secara bawaan. Kalau dimatikan, tidak ada yang bisa membuat kunci untuk menandatangani SAS.</td></tr>
<tr><td>Setelan workspace <b>Authenticate with OneLake user-delegated SAS tokens</b></td><td>Mati secara bawaan. Admin workspace (atau Fabric administrator untuk semua workspace) menyalakannya supaya workspace mau menerima SAS.</td></tr>
</tbody></table></div>
<p>Jadi ada dua pintu: satu mengizinkan pembuatan, satu mengizinkan penerimaan. Kalau SAS ditolak padahal tenant setting menyala, cek setelan workspace.</p>
<p>Kebiasaan baik: pakai HTTPS, beri izin sesedikit mungkin, mundurkan waktu mulai beberapa menit supaya jam komputer yang berbeda tidak bikin gagal, dan nyalakan pencatatan akses untuk memantaunya. Azure Storage Explorer tidak cocok dengan SAS OneLake, karena alat itu butuh izin tingkat container.</p>`,
      ],
      cek: { q: "Tenant setting SAS menyala, tetapi aplikasi mitra ditolak saat memakai SAS OneLake yang masih berlaku ke workspace TokoKita-Dev. Apa yang dicek pertama?", opsi: [
        { t: "Masa berlaku soft delete workspace, karena token SAS memakai berkas yang belum dihapus permanen.", kenapa: "Soft delete tidak ada hubungannya dengan penerimaan token." },
        { t: "Apakah SAS-nya berlaku 24 jam, karena masa di bawah 24 jam tidak diterima oleh OneLake.", kenapa: "Justru maksimalnya 1 jam, dan lebih lama ditolak." },
        { t: "Setelan workspace Authenticate with OneLake user-delegated SAS tokens, yang bawaannya mati.", benar: true, kenapa: "Betul. Tenant mengizinkan pembuatan, workspace harus mengizinkan penerimaan." },
      ] },
      latihan: ["fabric-08-33"],
    },
  ],
  perintah: [
    { kelompok: "Membaca shortcut", bentuk: "spark.read.format(\"delta\").load(\"Tables/orders\")", arti: "Di notebook, shortcut dibaca seperti tabel biasa." },
    { bentuk: "external_table('orders')", arti: "Di KQL, shortcut dibaca lewat fungsi ini." },
    { kelompok: "Membuat shortcut lewat REST API", bentuk: "POST …/v1/workspaces/{workspaceId}/items/{itemId}/shortcuts", arti: "Membuat satu shortcut. Isinya menyebut letak (<code>path</code>), nama (<code>name</code>), dan sumbernya (<code>target</code>)." },
    { kelompok: "Query lintas database (T-SQL)", bentuk: "SELECT … FROM tokokita_db.dbo.orders AS o JOIN wh_gold.dbo.dim_customer AS c ON …", arti: "Nama tiga bagian: database, schema, tabel. Dipakai untuk menggabungkan mirrored database dengan warehouse." },
    { kelompok: "Izin untuk mirroring Azure SQL", bentuk: "GRANT SELECT, ALTER ANY EXTERNAL MIRROR, VIEW DATABASE PERFORMANCE STATE, VIEW DATABASE SECURITY STATE TO [akun];", arti: "Empat izin yang dibutuhkan akun Fabric di database sumber." },
    { kelompok: "Open mirroring", bentuk: "{ \"keyColumns\": [\"customer_id\"] }", arti: "Isi <code>_metadata.json</code>. Menyebut kolom yang mengenali satu baris; tanpa ini, update dan delete tidak bisa." },
    { bentuk: "__rowMarker__", arti: "Kolom terakhir di berkas perubahan: 0 insert, 1 update, 2 delete, 4 upsert." },
    { kelompok: "Materialized lake view (Spark SQL)", bentuk: "CREATE MATERIALIZED LAKE VIEW silver.paid_orders\n(CONSTRAINT valid_amount CHECK (total_amount > 0) ON MISMATCH DROP)\nAS SELECT …", arti: "Menyimpan hasil query sebagai tabel Delta. Baris yang melanggar <code>CHECK</code> dibuang karena ada <code>ON MISMATCH DROP</code>." },
    { bentuk: "REFRESH MATERIALIZED LAKE VIEW gold.daily_sales FULL", arti: "Menghitung ulang seluruh isinya." },
    { bentuk: "ALTER TABLE bronze.orders SET TBLPROPERTIES (delta.enableChangeDataFeed = true)", arti: "Menyalakan catatan perubahan baris di tabel sumbernya." },
  ],
  tsql: [],
  summary: [
    "Shortcut menunjuk data tanpa menyalinnya; menghapus shortcut tidak menghapus target, tetapi menghapus berkas di dalamnya menghapus berkas asli kalau kamu berizin.",
    "Di folder Tables shortcut hanya di tingkat teratas dan tanpa spasi pada nama, sedangkan di Files bebas tetapi tidak dikenali sebagai tabel.",
    "Passthrough memeriksa identitas pemakai, delegated identity memakai satu identitas perantara; beda tenant dan sumber luar selalu delegated.",
    "Izin yang paling ketat dari lokasi shortcut dan target yang berlaku, dan membuat shortcut butuh Write di lokasinya serta Read di target.",
    "Shortcut caching menyimpan 1 sampai 28 hari, hanya untuk GCS, S3, S3 compatible, dan gateway, serta tidak untuk berkas di atas 1 GB.",
    "Batas penting: 100.000 shortcut per item, 100 connection unik per item, 10 shortcut per path, dan rantai 5.",
    "Shortcut transformations mengubah CSV, Parquet, dan JSON (Excel masih preview) menjadi tabel Delta yang disinkronkan tiap 2 menit.",
    "Database mirroring menyalin data, metadata mirroring hanya daftar tabel, dan open mirroring menerima berkas yang ditulis aplikasimu.",
    "Mirroring: compute replikasi gratis, penyimpanan gratis 1 TB per CU, kueri tetap ditagih, dan capacity harus menyala.",
    "Open mirroring butuh keyColumns untuk update dan delete, __rowMarker__ di kolom terakhir, dan nama berkas 20 digit berurutan.",
    "Lakehouse untuk Spark dan segala bentuk data, Warehouse untuk T-SQL dan transaksi banyak tabel, Eventhouse untuk event, SQL database untuk OLTP, Cosmos DB in Fabric untuk NoSQL.",
    "Dataflow Gen2 untuk tanpa kode, notebook untuk logika kode, T-SQL di Warehouse, KQL untuk data event, dan materialized lake view untuk ubahan SQL berantai.",
    "Soft delete bawaan 7 hari, SAS paling lama 1 jam, dan lifecycle policy satu per workspace dengan sampai 10 rule.",
  ],
  jebakan: [
    "Mengira semua jenis mirroring menyalin data; Azure Databricks hanya membawa daftar tabel.",
    "Mengira menghapus berkas lewat shortcut hanya menghapus salinan lokal; tidak ada salinan.",
    "Menukar batas 100 connection unik dengan batas jumlah shortcut.",
    "Berharap shortcut CSV di folder Tables otomatis menjadi tabel tanpa shortcut transformations.",
    "Mengira keamanan baris dan penyamaran kolom di Azure SQL ikut ke salinan mirroring.",
    "Menyalakan shortcut caching untuk ADLS atau internal shortcut, padahal tidak didukung.",
    "Mengira data Eventhouse otomatis terbaca di OneLake; harus diaktifkan.",
    "Menyalakan SAS di tenant tapi lupa setelan workspace yang bawaannya mati.",
  ],
  lanjut: [
    { judul: "Choose data stores in Microsoft Fabric", url: "https://learn.microsoft.com/en-us/training/modules/choose-data-store-fabric/", menit: 46 },
    { judul: "Discover and connect to data in OneLake", url: "https://microsoftlearning.github.io/mslearn-fabric/Instructions/Labs/25-discover-onelake.html", ket: "Butuh trial Fabric atau capacity." },
  ],
  sumber: [
    { judul: "OneLake shortcuts", url: "https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts" },
    { judul: "Secure and manage OneLake shortcuts", url: "https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcut-security" },
    { judul: "Create a same-tenant OneLake shortcut", url: "https://learn.microsoft.com/en-us/fabric/onelake/shortcuts/create-onelake-shortcut" },
    { judul: "Shortcut transformations", url: "https://learn.microsoft.com/en-us/fabric/onelake/shortcuts/transformations" },
    { judul: "Mirroring overview", url: "https://learn.microsoft.com/en-us/fabric/mirroring/overview" },
    { judul: "Open mirroring landing zone format", url: "https://learn.microsoft.com/en-us/fabric/mirroring/open-mirroring-landing-zone-format" },
    { judul: "Mirrored databases from Azure SQL Database: limitations", url: "https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-limitations" },
    { judul: "Tutorial: mirror Azure SQL Database", url: "https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-tutorial" },
    { judul: "Mirrored catalog from Azure Databricks", url: "https://learn.microsoft.com/en-us/fabric/mirroring/azure-databricks" },
    { judul: "Monitor mirrored database replication", url: "https://learn.microsoft.com/en-us/fabric/mirroring/monitor" },
    { judul: "Decision guide: choose a data store", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-data-store" },
    { judul: "Decision guide: warehouse or lakehouse", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-lakehouse-warehouse" },
    { judul: "Decision guide: copy activity, dataflow, Eventstream, or Spark", url: "https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-pipeline-dataflow-spark" },
    { judul: "Materialized lake views overview", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/materialized-lake-views/overview-materialized-lake-view" },
    { judul: "Refresh materialized lake views", url: "https://learn.microsoft.com/en-us/fabric/data-engineering/materialized-lake-views/refresh-materialized-lake-view" },
    { judul: "OneLake diagnostics", url: "https://learn.microsoft.com/en-us/fabric/onelake/onelake-diagnostics-overview" },
    { judul: "OneLake lifecycle management", url: "https://learn.microsoft.com/en-us/fabric/onelake/onelake-lifecycle-management" },
    { judul: "OneLake storage tiers", url: "https://learn.microsoft.com/en-us/fabric/onelake/onelake-storage-tiers" },
    { judul: "Configure file-level soft delete", url: "https://learn.microsoft.com/en-us/fabric/onelake/configure-soft-delete" },
    { judul: "OneLake SAS", url: "https://learn.microsoft.com/en-us/fabric/onelake/onelake-shared-access-signature-overview" },
    { judul: "Data security overview", url: "https://learn.microsoft.com/en-us/fabric/onelake/security/get-started-security" },
  ],
  drills,
};
