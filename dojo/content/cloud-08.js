// Bagian 6, bab 8: Azure untuk data engineer.
// Fakta Azure dicek di learn.microsoft.com (28 Des 2026), sebagian lewat Context7; sumber per klaim: docs/riset/2026-12-28-sumber-cloud-08.md.
import { drills } from "./soal/cloud-08.js";

export default {
  id: "cloud-08",
  part: "cloud",
  title: "Azure untuk data engineer",
  topik: "subscription, Entra ID, RBAC, ADLS Gen2, Azure Data Factory, Synapse, Event Hubs, Key Vault, Azure DevOps, Monitor, Purview, SSIS, Fabric",
  lead: "Setiap malam ada satu berkas pesanan di server kantor yang harus sampai ke gudang data. Di bab ini kamu mengikuti berkas itu melewati layanan Azure satu per satu, dan di akhir bab kamu bisa menjelaskan jalur itu kepada orang lain.",
  minutes: 130,
  goals: [
    "Menyebut susunan akun Azure dari management group sampai resource, dan menaruh sesuatu di tingkat yang tepat.",
    "Memilih antara RBAC, ACL, dan SAS, serta memakai managed identity supaya tidak ada kata sandi di pipeline.",
    "Menyusun Azure Data Factory: linked service, dataset, pipeline, integration runtime, dan trigger yang cocok.",
    "Memilih distribusi tabel di Synapse dedicated SQL pool dan memeriksa ketimpangannya.",
    "Menyebut tugas Event Hubs, Stream Analytics, Key Vault, private endpoint, Azure DevOps, Monitor, Purview, dan SSIS.",
    "Menjelaskan arah perpindahan dari layanan Azure ke Microsoft Fabric menurut dokumentasi Microsoft.",
  ],
  terms: [
    { term: "subscription", def: "Wadah penagihan dan batas pengelolaan di Azure. Setiap resource berada di dalam satu subscription, dan tagihannya dihitung per subscription." },
    { term: "resource group", def: "Wadah di dalam subscription untuk resource yang umurnya sama. Menghapus resource group ikut menghapus isinya." },
    { term: "ACL", def: "Access control list: daftar izin baca, tulis, dan jalankan pada satu folder atau berkas di ADLS Gen2." },
    { term: "SAS", def: "Shared access signature: potongan teks di ujung alamat yang memberi izin terbatas pada data penyimpanan sampai waktu tertentu. Siapa pun yang memegangnya bisa memakainya." },
    { term: "access tier", def: "Tingkat penyimpanan blob (hot, cool, cold, archive). Makin dingin, makin murah disimpan dan makin mahal dibaca." },
    { term: "linked service", def: "Catatan sambungan di Azure Data Factory: ke mana menyambung dan dengan identitas apa." },
    { term: "dataset", def: "Penunjuk ke data tertentu di balik sebuah linked service, misalnya satu folder atau satu tabel." },
    { term: "integration runtime", def: "Komputasi yang menjalankan aktivitas Azure Data Factory: Azure IR, self-hosted IR, atau Azure-SSIS IR." },
    { term: "distribusi tabel", def: "Cara Synapse dedicated SQL pool membagi baris sebuah tabel ke 60 bagian: hash, round robin, atau replicated." },
    { term: "private endpoint", def: "Kartu jaringan dengan alamat IP pribadi di jaringan virtual-mu yang menjadi pintu masuk ke satu layanan Azure." },
  ],
  introduces: [],
  sections: [
    {
      title: "Berkas harian harus pindah ke Azure. Ditaruh di mana dulu?",
      topik: "account, subscription, resource group, resource",
      isi: [
        `<p>Permintaannya datang lewat tiket.</p>
<blockquote class="tiket" lang="en"><b>Move the daily orders file to Azure</b><p>Every night our office server writes one CSV with yesterday's orders. Please land it in Azure and load it into the warehouse, without anyone copying it by hand.</p></blockquote>
<p>Artinya: setiap malam server kantor menulis satu CSV berisi pesanan kemarin. Kamu diminta mengirimnya ke Azure dan memuatnya ke gudang, tanpa ada yang menyalin dengan tangan.</p>
<p>Isi berkasnya pesanan satu hari. Untuk Sabtu 21 September 2024 ada 19 pesanan, delapan di antaranya ini.</p>`,
        { tabel: "select order_id, order_ts, channel, status, shipping_fee from app.orders where order_id between 104487 and 104494 order by order_id", judul: "Sebagian isi berkas 21 September 2024" },
        `<p>Sebelum memindahkan apa pun, kamu butuh tempat untuk semua layanan yang akan dibuat. Azure menatanya bertingkat.</p>
<ol class="alur">
<li><b>Management group</b>: kumpulan beberapa subscription, dipakai perusahaan yang punya banyak.</li>
<li><b>Subscription</b>: wadah penagihan. Tagihan dan banyak batas pemakaian dihitung per subscription. Praktik yang dianjurkan Microsoft adalah memisahkan subscription untuk percobaan, uji, dan produksi.</li>
<li><b>Resource group</b>: kelompok di dalam subscription.</li>
<li><b>Resource</b>: satu benda yang dibuat, misalnya akun penyimpanan, Data Factory, atau database.</li>
</ol>
<p>Izin dan aturan yang dipasang di tingkat atas diwariskan ke bawah. Peran yang diberikan di subscription berlaku untuk semua resource group di dalamnya.</p>
<h3>Aturan praktis resource group</h3>
<p>Taruh di satu resource group benda yang dibuat dan dihapus bersama. Misalnya <code>rg-tokokita-data-dev</code> berisi penyimpanan, Data Factory, dan gudang versi uji. Kalau proyeknya selesai, sekali hapus resource group, semuanya ikut hilang. Lokasi resource group hanya menentukan di mana catatannya (metadata) disimpan; resource di dalamnya boleh berada di region lain, meskipun menaruhnya di region yang sama lebih sederhana.</p>
<aside class="jebak"><b>Jebakan:</b> mencampur penyimpanan produksi dengan server percobaan dalam satu resource group. Orang yang membersihkan percobaan bisa menghapus data produksi. Resource group bisa diberi kunci (<i>lock</i>) Delete atau Read-only supaya tidak terhapus tanpa sengaja.</aside>`,
      ],
      cek: {
        q: "Peran Reader diberikan kepada seorang analis di tingkat subscription. Apa akibatnya?",
        opsi: [
          { t: "Ia bisa melihat resource di semua resource group di subscription itu", benar: true, kenapa: "Peran diwariskan ke bawah, dari subscription ke resource group lalu ke resource." },
          { t: "Ia hanya melihat daftar subscription, tidak bisa membuka satu pun resource di dalamnya", kenapa: "Peran di satu tingkat juga berlaku untuk semua yang ada di bawahnya." },
          { t: "Ia hanya melihat resource group yang paling dulu dibuat di subscription itu", kenapa: "Tidak ada urutan seperti itu. Semua resource group di bawahnya ikut kena." },
        ],
      },
      latihan: ["cloud-08-01"],
    },
    {
      title: "Siapa yang boleh menyentuh berkas itu?",
      topik: "Microsoft Entra ID, managed identity, RBAC",
      isi: [
        `<p>Berkas pesanan berisi data pelanggan. Yang boleh membukanya hanya pipeline yang memindahkannya dan tim data. Di Azure, identitas orang dan program disimpan di <b>Microsoft Entra ID</b> (dulu bernama Azure Active Directory), sudah kamu temui di bab konsep cloud. Yang diberi izin disebut <i>security principal</i>: pengguna, grup, service principal (identitas untuk program), atau managed identity.</p>
<h3>Managed identity: identitas tanpa kata sandi</h3>
<p>Data Factory perlu menulis ke penyimpanan. Cara buruk: menyalin kunci akun penyimpanan ke dalam pipeline. Cara yang dianjurkan: nyalakan <b>managed identity</b> pada Data Factory. Azure mengurus kredensialnya, dan kamu tidak pernah melihatnya. Tidak ada biaya tambahan untuk fitur ini.</p>
<div class="tw"><table class="t"><tr><th></th><th>System-assigned</th><th>User-assigned</th></tr>
<tr><td>Umur</td><td>Ikut resource-nya, terhapus bersama</td><td>Berdiri sendiri</td></tr>
<tr><td>Dipakai bersama</td><td>Tidak, satu untuk satu resource</td><td>Bisa dipakai beberapa resource</td></tr></table></div>
<h3>RBAC: peran dan cakupan</h3>
<p><b>RBAC</b> (<i>role-based access control</i>) menjawab tiga hal: siapa, boleh apa (peran), dan di mana (cakupan). Cakupannya salah satu dari empat tingkat tadi: management group, subscription, resource group, atau satu resource. Untuk penyimpanan, peran yang membuka <i>isi</i> data adalah yang namanya diawali Storage Blob Data.</p>
<div class="tw"><table class="t"><tr><th>Peran</th><th>Boleh</th></tr>
<tr><td>Storage Blob Data Reader</td><td>membaca blob</td></tr>
<tr><td>Storage Blob Data Contributor</td><td>membaca, menulis, menghapus blob</td></tr>
<tr><td>Storage Blob Data Owner</td><td>seperti Contributor, ditambah mengatur izin ACL dan pemilik</td></tr></table></div>
<aside class="jebak"><b>Jebakan:</b> memberi peran <i>Contributor</i> biasa lalu heran kenapa pipeline tidak bisa membaca berkas. Contributor mengatur akunnya (membuat, mengubah pengaturan), tetapi tidak memberi akses data lewat identitas Entra. Data butuh peran Storage Blob Data. Tetapi ingat, peran pengelola yang boleh mengambil kunci akun tetap bisa membaca data lewat kunci itu.</aside>
<p>Berikan peran ke <i>grup</i>, bukan ke orang satu per satu, dan sesempit mungkin (<i>least privilege</i>, sudah kamu kenal). Jumlah penugasan peran per subscription dibatasi 4.000.</p>`,
      ],
      cek: {
        q: "Data Factory harus menulis berkas ke penyimpanan, tanpa menyimpan kata sandi. Apa yang kamu lakukan?",
        opsi: [
          { t: "Salin kunci akun penyimpanan ke pengaturan pipeline supaya bisa menulis", kenapa: "Kunci akun memberi kuasa penuh dan harus dijaga sendiri. Justru ini yang dihindari." },
          { t: "Beri managed identity peran Storage Blob Data Contributor", benar: true, kenapa: "Azure mengurus kredensialnya, dan perannya memberi akses tulis ke data." },
          { t: "Beri managed identity peran Contributor di akun itu", kenapa: "Contributor mengelola akun, bukan memberi akses data lewat identitas Entra." },
        ],
      },
      latihan: ["cloud-08-02"],
    },
    {
      title: "Bagaimana kalau timnya hanya boleh melihat satu folder?",
      topik: "RBAC, ACL",
      isi: [
        `<p>Peran RBAC di akun atau container berlaku untuk semua folder di dalamnya. Tim keuangan boleh melihat folder <code>keuangan/</code>, tetapi tidak boleh melihat <code>pesanan/</code>. Untuk itu ADLS Gen2 punya <b>ACL</b> (<i>access control list</i>): izin baca (<code>r</code>), tulis (<code>w</code>), dan jalankan (<code>x</code>) pada satu folder atau berkas, seperti izin berkas di bab Linux.</p>
<h3>Urutan pemeriksaan</h3>
<ol class="alur">
<li>Azure memeriksa peran RBAC lebih dulu.</li>
<li>Kalau peran itu sudah mengizinkan, ACL <i>tidak</i> diperiksa sama sekali.</li>
<li>Kalau peran tidak mengizinkan, barulah ACL dibaca.</li>
</ol>
<p>Akibatnya, ACL tidak bisa dipakai untuk mencabut akses yang sudah diberikan oleh peran. ACL hanya menambah. Untuk membatasi, jangan beri peran data di tingkat akun; beri ACL saja.</p>
<p>Untuk membaca satu berkas lewat ACL, orang itu butuh <code>x</code> pada setiap folder di jalurnya dan <code>r</code> pada berkasnya. Untuk melihat daftar isi folder, butuh <code>r</code> dan <code>x</code> pada folder itu. Contoh di bawah meniru urutan itu dengan Python.</p>`,
        {
          lang: "py",
          note: "Model sederhana: peran RBAC menang lebih dulu; kalau tidak ada peran, ACL dibaca folder demi folder.",
          code: `peran = {"ani": "Storage Blob Data Reader"}          # dipasang di seluruh container
acl = {                                                # izin per jalur
    "budi": {"/": "x", "/keuangan": "x", "/keuangan/okt.csv": "r"},
    "citra": {"/keuangan": "x", "/keuangan/okt.csv": "r"},
}

def boleh_baca(orang, jalur):
    if orang in peran:                                 # 1. peran sudah mengizinkan
        return "ya (RBAC, ACL tidak diperiksa)"
    izin = acl.get(orang, {})
    bagian = jalur.strip("/").split("/")
    folder = ["/"] + ["/" + "/".join(bagian[:i]) for i in range(1, len(bagian))]
    for f in folder:                                   # 2. butuh x di setiap folder
        if "x" not in izin.get(f, ""):
            return "tidak (kurang x di " + f + ")"
    return "ya (ACL)" if "r" in izin.get(jalur, "") else "tidak (kurang r)"

for orang in ["ani", "budi", "citra", "dodi"]:
    print(orang, "->", boleh_baca(orang, "/keuangan/okt.csv"))`,
          tebak: "Citra punya r pada berkas dan x pada /keuangan. Bisakah ia membaca?",
        },
        `<p>Citra gagal karena tidak punya <code>x</code> di akar. Itu kesalahan yang paling sering saat memberi ACL.</p>
<h3>Batas ACL</h3>
<p>Setiap folder atau berkas menampung paling banyak 32 entri ACL (efektifnya 28). Folder punya juga <i>default ACL</i> yang diturunkan ke isi baru. Karena batasnya kecil, masukkan orang ke grup Entra dan beri ACL ke grup.</p>
<aside class="jebak"><b>Jebakan:</b> kunci akun penyimpanan (Shared Key) melewati RBAC dan ACL sama sekali, karena pemegangnya dianggap pemilik penuh. SAS yang ditandatangani dengan kunci akun juga melewatinya.</aside>`,
      ],
      cek: {
        q: "Budi punya peran Storage Blob Data Reader di seluruh akun. Kamu memberi ACL yang menolak folder <code>pesanan</code>. Bisakah Budi membacanya?",
        opsi: [
          { t: "Bisa, karena peran sudah mengizinkan dan ACL tidak diperiksa", benar: true, kenapa: "ACL tidak bisa mencabut izin yang sudah diberikan peran." },
          { t: "Tidak, karena ACL pada folder lebih spesifik sehingga mengalahkan peran di akun", kenapa: "Urutannya kebalikan: peran diperiksa dulu, ACL hanya dipakai kalau peran tidak cukup." },
          { t: "Tergantung mana yang dipasang paling akhir", kenapa: "Waktu pemasangan tidak berpengaruh, karena yang menentukan adalah urutan pemeriksaan RBAC lalu ACL." },
        ],
      },
      latihan: ["cloud-08-03"],
    },
    {
      title: "Mitra luar perlu mengambil satu berkas. Beri apa?",
      topik: "SAS",
      isi: [
        `<p>Perusahaan kurir meminta daftar pesanan yang harus dikirim hari ini. Mereka tidak punya akun di Entra ID-mu. Pilihannya <b>SAS</b> (<i>shared access signature</i>): potongan teks di ujung alamat berkas yang memberi izin terbatas sampai waktu tertentu.</p>
<div class="tw"><table class="t"><tr><th>Jenis SAS</th><th>Ditandatangani dengan</th><th>Catatan</th></tr>
<tr><td>User delegation SAS</td><td>Identitas Microsoft Entra</td><td>yang dianjurkan; untuk Blob, Data Lake, File, dan Queue</td></tr>
<tr><td>Service SAS</td><td>Kunci akun</td><td>satu layanan penyimpanan</td></tr>
<tr><td>Account SAS</td><td>Kunci akun</td><td>bisa lintas layanan, kuasanya paling luas</td></tr></table></div>
<p>Token-nya berupa parameter di alamat. Contoh di bawah membaca tokennya (tanda tangannya palsu, hanya untuk dibaca).</p>`,
        {
          lang: "py",
          note: "Parameter penting: sp = izin, st = mulai, se = kedaluwarsa, sig = tanda tangan.",
          code: `from urllib.parse import urlsplit, parse_qs

alamat = ("https://tokokita.blob.core.windows.net/pesanan/2024-09-21.csv"
          "?sp=r&st=2024-09-21T00:00:00Z&se=2024-09-22T00:00:00Z"
          "&spr=https&sv=2022-11-02&sr=b&sig=CONTOH_BUKAN_ASLI")

q = {k: v[0] for k, v in parse_qs(urlsplit(alamat).query).items()}
for kunci, arti in [("sp", "izin"), ("st", "berlaku sejak"), ("se", "berlaku sampai"),
                    ("sr", "sumber (b = satu blob)"), ("spr", "protokol")]:
    print(f"{arti:25} {q[kunci]}")`,
          tebak: "Izin apa yang diberikan token ini, dan berapa lama?",
        },
        `<p>Token ini hanya membaca satu berkas selama satu hari. Azure tidak menyimpan daftar token SAS yang sudah dibuat, jadi siapa pun yang mendapat alamatnya bisa memakainya sampai habis waktu.</p>
<h3>Kalau bocor, bagaimana mencabutnya?</h3>
<ul><li>User delegation SAS: cabut <i>user delegation key</i>, kunci sementara dari Entra ID yang dipakai menandatanganinya. Semua SAS dari kunci itu langsung mati.</li>
<li>Service SAS: kaitkan ke <b>stored access policy</b>, aturan izin dan masa berlaku yang disimpan di container (paling banyak 5 per container). Mengubah atau menghapus aturan itu ikut mengubah SAS-nya.</li>
<li>Selain itu, hanya dengan mengganti kunci akun, yang mematikan juga SAS lain.</li></ul>
<aside class="tips"><b>Kebiasaan yang aman:</b> izin sekecil mungkin, waktu sependek mungkin, hanya HTTPS, dan untuk waktu mulai, kosongkan atau mundurkan setidaknya 15 menit supaya selisih jam antar komputer tidak membuat token ditolak (403).</aside>`,
      ],
      cek: {
        q: "Alamat berisi SAS tidak sengaja ditempel di ruang obrolan. Kenapa ini gawat?",
        opsi: [
          { t: "Siapa pun yang memegang alamat itu bisa memakainya sampai kedaluwarsa", benar: true, kenapa: "Token SAS tidak terikat pada orang tertentu dan Azure tidak mencatat siapa yang memegangnya." },
          { t: "Kunci akun penyimpanan ikut terbaca utuh di dalam alamat yang ditempel itu", kenapa: "Token hanya berisi tanda tangan, bukan kuncinya." },
          { t: "Azure akan menagih biaya tambahan untuk setiap orang baru yang membuka alamat itu", kenapa: "Yang ditagih adalah pemakaian penyimpanan, bukan jumlah orang pemegang alamat." },
        ],
      },
      latihan: ["cloud-08-04"],
    },
    {
      title: "Folder sungguhan dan biaya berkas lama",
      topik: "ADLS Gen2, hierarchical namespace, access tier, lifecycle",
      isi: [
        `<p>Berkas harian akan menumpuk bertahun-tahun di <b>ADLS Gen2</b> (Azure Data Lake Storage Gen2): akun penyimpanan Blob dengan <b>hierarchical namespace</b> dinyalakan, yaitu folder yang benar-benar ada (tanpa itu, folder hanyalah tanda <code>/</code> di dalam nama berkas). Hierarchical namespace dipilih untuk beban analitik. Akibatnya mengganti nama atau menghapus satu folder cukup satu operasi, sedangkan tanpa itu setiap blob di dalamnya harus diproses satu per satu. Setelah dinyalakan, pengaturan ini tidak bisa dimatikan lagi, jadi putuskan saat membuat akun.</p>
<p>Susunan folder yang umum untuk berkas harian:</p>
<pre>pesanan/
  raw/tahun=2024/bulan=09/hari=21/pesanan_2024-09-21.csv
  silver/…
  gold/…</pre>
<h3>Access tier: hangat ke beku</h3>
<p>Berkas September 2024 jarang dibuka lagi setahun kemudian. <b>Access tier</b> mengatur harga simpan dan harga baca.</p>
<div class="tw"><table class="t"><tr><th>Tier</th><th>Untuk data</th><th>Lama minimum</th><th>Bisa dibaca langsung?</th></tr>
<tr><td>Hot</td><td>sering dipakai</td><td>tidak ada</td><td>ya</td></tr>
<tr><td>Cool</td><td>jarang</td><td>30 hari</td><td>ya</td></tr>
<tr><td>Cold</td><td>lebih jarang</td><td>90 hari</td><td>ya</td></tr>
<tr><td>Archive</td><td>hampir tidak pernah</td><td>180 hari</td><td>tidak, harus dihidupkan dulu (<i>rehydrate</i>), bisa sampai 15 jam</td></tr></table></div>
<p>Kalau blob dihapus atau dipindah sebelum lama minimum, ada biaya sisa (early deletion). Tier archive hanya tersedia untuk akun dengan salinan cadangan LRS (di satu pusat data), GRS (juga di region kedua), atau RA-GRS (region kedua bisa dibaca). Ada juga pilihan smart tier yang memindahkan otomatis antara hot, cool, dan cold. Harga per GB tergantung region, jadi lihat halaman <a href="https://azure.microsoft.com/pricing/details/storage/data-lake/">harga Data Lake Storage</a>.</p>
<h3>Lifecycle: memindahkan sendiri menurut umur</h3>
<p><b>Lifecycle management</b> adalah aturan JSON di akun penyimpanan: kalau berkas sudah berumur sekian hari, pindahkan ke tier lain atau hapus. Aturan bisa dibatasi dengan awalan nama folder. Aturan baru bisa memakan sampai 24 jam sebelum jalan, dan tidak bisa menghidupkan kembali blob yang sudah di archive.</p>
<p>Anggap aturannya: lebih dari 30 hari ke cool, lebih dari 90 hari ke cold, lebih dari 365 hari ke archive. Berapa berkas harian TokoKita di setiap tier pada 31 Oktober 2025?</p>`,
        {
          sql: `with berkas as (
  select distinct order_ts::date as tanggal from app.orders
), umur as (
  select date '2025-10-31' - tanggal as hari from berkas
)
select case when hari > 365 then '4 archive'
            when hari > 90  then '3 cold'
            when hari > 30  then '2 cool'
            else '1 hot' end as tier,
       count(*) as jumlah_berkas
from umur
group by 1
order by 1;`,
          note: "Satu baris berkas mewakili satu tanggal pesanan.",
          tebak: "Tier mana yang menampung berkas paling banyak?",
        },
      ],
      cek: {
        q: "Berkas tahun lalu harus bisa dibuka dalam hitungan detik saat auditor datang. Tier mana yang jangan dipakai?",
        opsi: [
          { t: "Archive", benar: true, kenapa: "Archive harus dihidupkan dulu, dan itu bisa memakan berjam-jam." },
          { t: "Cool", kenapa: "Cool masih bisa dibaca langsung, hanya biaya bacanya lebih tinggi." },
          { t: "Cold", kenapa: "Cold juga masih bisa dibaca langsung." },
        ],
      },
      latihan: ["cloud-08-05", "cloud-08-06"],
    },
    {
      title: "Siapa yang menyalin berkas dari server kantor?",
      topik: "Azure Data Factory, pipeline, activity, linked service, dataset",
      isi: [
        `<p>Berkasnya ada di kantor, tujuannya di Azure. Yang menyusun dan menjalankan langkah pemindahannya adalah <b>Azure Data Factory</b> (ADF): kamu merangkai langkah di browser, lalu Azure mengerjakannya. Tiga benda yang paling dulu kamu buat:</p>
<ol class="alur">
<li><b>Linked service</b>: cara menyambung ke sebuah sumber, mirip connection string. Misalnya folder di server kantor dan akun ADLS Gen2.</li>
<li><b>Dataset</b>: data tertentu di balik sambungan itu, misalnya folder <code>raw/</code> berisi CSV.</li>
<li><b>Pipeline</b>: kumpulan <i>activity</i> (langkah). Activity salin data bernama <b>Copy</b>.</li>
</ol>
<p>Aktivitasnya ada tiga kelompok: memindahkan data (Copy), mengubah data (misalnya notebook atau data flow), dan mengatur alur (ForEach, If Condition, Lookup, dan lain-lain). Secara bawaan satu pipeline menampung sampai 120 aktivitas (batas lunak).</p>
<p>Di balik layar semuanya JSON. Ini linked service untuk akun penyimpanan.</p>`,
        { lang: "file", filename: "ls_datalake.json", code: `{
  "name": "ls_datalake",
  "properties": {
    "type": "AzureBlobFS",
    "typeProperties": { "url": "https://tokokita.dfs.core.windows.net" },
    "connectVia": { "referenceName": "AutoResolveIntegrationRuntime",
                    "type": "IntegrationRuntimeReference" }
  }
}`, note: "Tidak ada kata sandi: tanpa kredensial di JSON, Data Factory memakai managed identity-nya, yang harus sudah diberi peran Storage Blob Data Contributor." },
        `<p>Dataset-nya menunjuk folder di balik sambungan itu, dengan format berkasnya:</p>`,
        { lang: "file", filename: "ds_pesanan_raw.json", code: `{
  "name": "ds_pesanan_raw",
  "properties": {
    "linkedServiceName": { "referenceName": "ls_datalake",
                           "type": "LinkedServiceReference" },
    "type": "DelimitedText",
    "typeProperties": {
      "location": { "type": "AzureBlobFSLocation",
                    "fileSystem": "pesanan", "folderPath": "raw" },
      "columnDelimiter": ",",
      "firstRowAsHeader": true
    }
  }
}`, note: "Baca dari atas: nama, sambungan yang dipakai, format, lalu lokasi dan bentuk CSV-nya." },
        `<p>Setiap activity punya <b>policy</b>: batas waktu bawaan 12 jam, ulang (<i>retry</i>) bawaan 0 kali, jeda antar ulang 30 detik. Kalau berkas kadang terlambat, atur retry, jangan biarkan bawaan.</p>
<h3>Ketergantungan antar activity</h3>
<p>Activity kedua bisa bergantung pada yang pertama dengan empat syarat: <b>Succeeded</b>, <b>Failed</b>, <b>Skipped</b>, <b>Completed</b> (sukses atau gagal). Ini cara membuat cabang: Copy sukses lanjut ke muat gudang, Copy gagal lanjut ke kirim peringatan.</p>
<aside class="jebak"><b>Jebakan:</b> activity tanpa ketergantungan bisa berjalan bersamaan. Kalau urutan penting, sambungkan.</aside>`,
      ],
      cek: {
        q: "Pipeline harus mengirim peringatan hanya kalau Copy gagal. Syarat ketergantungan mana yang kamu pakai?",
        opsi: [
          { t: "Failed", benar: true, kenapa: "Activity berikutnya hanya jalan kalau yang sebelumnya berakhir gagal." },
          { t: "Completed, supaya peringatan ikut terkirim", kenapa: "Completed jalan baik saat sukses maupun gagal, jadi peringatan terkirim setiap malam." },
          { t: "Succeeded, karena pipeline harus berjalan", kenapa: "Ini kebalikannya: peringatan hanya terkirim saat Copy berhasil." },
        ],
      },
      latihan: ["cloud-08-07"],
    },
    {
      title: "Server kantor tidak bisa dijangkau dari cloud",
      topik: "integration runtime, Azure IR, self-hosted, Azure-SSIS",
      isi: [
        `<p>Folder di server kantor berada di balik firewall. Layanan di internet tidak bisa masuk. Di sinilah <b>integration runtime</b> (IR), yaitu komputasi yang benar-benar mengerjakan aktivitas ADF.</p>
<div class="tw"><table class="t"><tr><th>Jenis</th><th>Berjalan di</th><th>Dipakai untuk</th></tr>
<tr><td>Azure IR</td><td>komputasi Azure, diurus Microsoft</td><td>salin antar layanan cloud, dan mapping data flow</td></tr>
<tr><td>Self-hosted IR</td><td>komputer atau VM milikmu</td><td>mengambil data dari jaringan kantor atau jaringan privat</td></tr>
<tr><td>Azure-SSIS IR</td><td>kumpulan VM khusus di Azure</td><td>menjalankan paket SSIS lama</td></tr></table></div>
<h3>Self-hosted IR untuk server kantor</h3>
<ol class="alur">
<li>Buat self-hosted IR di ADF, lalu salin kunci pendaftarannya.</li>
<li>Pasang program IR di satu komputer Windows di kantor yang bisa membuka folder berkas itu, lalu daftarkan dengan kunci tadi.</li>
<li>Buat linked service folder dengan <code>connectVia</code> menunjuk IR itu.</li>
</ol>
<p>Komputer itu hanya membuat sambungan <i>keluar</i> lewat HTTPS, jadi tidak ada pintu masuk yang harus dibuka di firewall. Menurut dokumentasi, self-hosted IR saat ini hanya untuk Windows dan butuh Java Runtime Environment untuk beberapa format berkas. Kalau satu komputer jadi titik rawan, tambah komputer kedua pada IR yang sama; keduanya bekerja bersamaan.</p>
<p>Azure IR bawaan disebut <b>AutoResolveIntegrationRuntime</b>: untuk salin, ia mencoba memakai region tujuan data. Kalau data tidak boleh meninggalkan region tertentu, buat Azure IR dengan region yang dipatok.</p>
<aside class="jebak"><b>Jebakan:</b> menghubungkan server kantor dengan Azure IR. Azure IR tidak bisa masuk ke jaringan kantor, jadi aktivitasnya gagal menyambung.</aside>`,
      ],
      cek: {
        q: "Basis data pesanan lama ada di server di ruang server kantor, tanpa alamat publik. IR apa yang menyalinnya?",
        opsi: [
          { t: "Self-hosted IR di komputer dalam jaringan kantor", benar: true, kenapa: "Ia berada di jaringan yang sama dengan sumbernya dan hanya membuat sambungan keluar." },
          { t: "Azure IR dengan region terdekat", kenapa: "Region tidak membantu; Azure IR tetap berada di luar jaringan kantor." },
          { t: "Azure-SSIS IR", kenapa: "Itu untuk menjalankan paket SSIS, bukan pengganti akses ke jaringan kantor." },
        ],
      },
      latihan: ["cloud-08-08"],
    },
    {
      title: "Berkasnya perlu dirapikan dulu. Harus menulis kode?",
      topik: "mapping data flow, ELT",
      isi: [
        `<p>Berkas dari kantor kadang punya baris kosong, tanggal salah format, dan pesanan ganda. ADF punya <b>mapping data flow</b>: transformasi yang digambar di kanvas (sumber, saring, gabung, agregasi, tujuan) tanpa menulis kode. Di belakangnya Azure menjalankan cluster Apache Spark yang dikelola ADF, di Azure IR. Data flow dipanggil dari pipeline lewat activity Data Flow.</p>
<p>Ada mode <i>debug</i> dengan pratinjau data, supaya kamu melihat hasil tiap langkah sebelum dijalankan sungguhan. Cluster debug berjalan selama dinyalakan, jadi matikan setelah selesai supaya tidak terus ditagih.</p>
<h3>Kapan memakai data flow, kapan tidak</h3>
<ul><li>Pakai data flow kalau tim tidak menulis SQL atau Spark, atau transformasinya perlu jalan di luar gudang.</li>
<li>Kalau tujuannya gudang SQL dan timnya fasih SQL, biasanya lebih sederhana: salin mentah dulu, lalu ubah dengan SQL di gudang (pola ELT, muat dulu baru olah).</li></ul>
<p>Padanan data flow "buang duplikat lalu jumlahkan per hari" di SQL:</p>`,
        {
          sql: `with mentah as (
  select order_id, order_ts, shipping_fee from app.orders
  where order_ts >= date '2024-09-19' and order_ts < date '2024-09-24'
  union all
  select order_id, order_ts, shipping_fee from app.orders
  where order_id = 104490                      -- satu baris terkirim dua kali
), bersih as (
  select distinct order_id, order_ts, shipping_fee from mentah
)
select order_ts::date as tanggal,
       count(*) as pesanan,
       sum(shipping_fee) as total_ongkir
from bersih
group by 1
order by 1;`,
          note: "DISTINCT menghapus salinan yang persis sama.",
        },
      ],
      cek: {
        q: "Di mana mapping data flow dijalankan?",
        opsi: [
          { t: "Di cluster Spark yang dikelola Azure Data Factory", benar: true, kenapa: "Dokumentasinya menyebut data flow dijalankan sebagai Spark di komputasi yang dikelola ADF." },
          { t: "Di dalam database tujuan, diterjemahkan menjadi perintah SQL di sana", kenapa: "Data flow tidak diterjemahkan menjadi SQL di tujuan; ia memakai Spark." },
          { t: "Di komputer yang memasang self-hosted IR", kenapa: "Data flow dijalankan pada Azure IR." },
        ],
      },
      latihan: ["cloud-08-09"],
    },
    {
      title: "Kapan pipeline jalan sendiri?",
      topik: "schedule trigger, tumbling window trigger, storage event trigger",
      isi: [
        `<p>Pipeline yang sudah jadi masih diam sampai ada yang menyuruhnya jalan. Penyuruhnya bernama <b>trigger</b>, dan ada tiga jenis.</p>
<div class="tw"><table class="t"><tr><th>Jenis</th><th>Kapan jalan</th><th>Ciri</th></tr>
<tr><td>Schedule</td><td>jam dan hari tertentu</td><td>banyak trigger ke banyak pipeline; tidak mengisi waktu yang sudah lewat, tidak mengulang otomatis</td></tr>
<tr><td>Tumbling window</td><td>setiap potongan waktu tetap, berurutan tanpa tumpang tindih</td><td>punya status, bisa mengisi waktu lampau (<i>backfill</i>), mengulang, membatasi jumlah jalan bersamaan (1 sampai 50); satu trigger ke satu pipeline</td></tr>
<tr><td>Event (storage atau custom)</td><td>berkas dibuat atau dihapus, atau ada event buatan sendiri</td><td>lewat layanan Event Grid</td></tr></table></div>
<h3>Tumbling window trigger: satu run untuk satu potongan waktu</h3>
<p>Trigger ini memberi dua nilai ke pipeline, <code>windowStartTime</code> dan <code>windowEndTime</code>, sehingga query sumber mengambil hanya potongan itu. Kalau dimulai 19 September dengan lebar 1 hari, jendelanya begini.</p>`,
        {
          sql: `select j.mulai::date as window_start,
       (j.mulai + interval '1 day')::date as window_end,
       count(o.order_id) as pesanan
from generate_series(timestamp '2024-09-19', timestamp '2024-09-23', interval '1 day') as j(mulai)
left join app.orders o
  on o.order_ts >= j.mulai and o.order_ts < j.mulai + interval '1 day'
group by j.mulai
order by j.mulai;`,
          note: "Batas bawah ikut jendela, batas atas tidak (>= dan <), supaya tidak ada pesanan yang terhitung dua kali.",
          tebak: "Kalau pipeline ini baru dibuat tanggal 23, trigger mana yang bisa menjalankan jendela 19 sampai 22?",
        },
        `<p>Nilai bawaan yang perlu diingat: <i>retry</i> 0 kali (jeda minimum 30 detik kalau diisi), lebar jendela minimum 5 menit, waktu mulai dalam UTC. Frekuensi dan lebarnya tidak bisa diubah setelah dipublikasikan.</p>
<h3>Storage event trigger: jalan saat berkas tiba</h3>
<p>Kalau berkas bisa datang pukul 01.00 atau 03.00, menunggu jam tetap berisiko. <b>Storage event trigger</b> jalan begitu blob dibuat. Ia disaring dengan awalan jalur <code>/container/blobs/folder/</code> dan akhiran nama; tanda bintang di tengah tidak didukung. Berkas kosong diabaikan secara bawaan. Nama dan folder berkas dikirim sebagai <code>@triggerBody().fileName</code> dan <code>@triggerBody().folderPath</code>.</p>
<p>Peniru penyaringannya:</p>`,
        {
          lang: "py",
          code: `awalan = "/pesanan/blobs/raw/"
akhiran = ".csv"
bulan = "/pesanan/blobs/raw/tahun=2024/bulan=09/"
tiba = [(bulan + "hari=21/pesanan_2024-09-21.csv", 1520),
        (bulan + "hari=21/pesanan_2024-09-21.tmp", 900),
        ("/pesanan/blobs/silver/pesanan_2024-09-21.csv", 1520),
        (bulan + "hari=22/pesanan_2024-09-22.csv", 0)]

for jalur, byte in tiba:
    cocok = jalur.startswith(awalan) and jalur.endswith(akhiran) and byte > 0
    print(("JALAN " if cocok else "abai  ") + jalur + " (" + str(byte) + " byte)")`,
        },
        `<p>Syaratnya: penyedia layanan <code>Microsoft.EventGrid</code> terdaftar di subscription, akunnya ADLS Gen2 atau general-purpose v2, dan paling banyak 500 storage event trigger per akun. Kalau trigger event dihentikan lalu dijalankan lagi, ia bisa tetap memakai pola nama berkas yang lama, sehingga pipeline jalan untuk berkas yang tidak kamu maksud. Dokumentasi menyarankan menghapusnya dan membuat yang baru.</p>`,
      ],
      cek: {
        q: "Laporan harian selama sebulan lalu harus dibangun ulang otomatis per hari, dengan ulang saat gagal. Trigger mana?",
        opsi: [
          { t: "Tumbling window", benar: true, kenapa: "Ia menyimpan status per jendela, bisa mengisi waktu lampau, dan punya pengaturan retry." },
          { t: "Schedule trigger yang diatur jalan sekali sehari", kenapa: "Schedule trigger tidak mengisi waktu yang sudah lewat." },
          { t: "Storage event trigger pada folder laporan", kenapa: "Event hanya memicu saat berkas baru dibuat atau dihapus, bukan untuk tanggal yang sudah lewat." },
        ],
      },
      latihan: ["cloud-08-10", "cloud-08-11"],
    },
    {
      title: "Satu pipeline untuk tiga puluh tabel",
      topik: "metadata-driven pipeline, Lookup, ForEach",
      isi: [
        `<p>Setelah pesanan, tim meminta pelanggan, produk, pembayaran, dan puluhan tabel lain. Membuat satu pipeline per tabel melelahkan. Pola <b>metadata-driven pipeline</b>: daftar tabel disimpan sebagai data (tabel kendali), lalu satu pipeline membacanya.</p>
<ol class="alur">
<li>Activity <b>Lookup</b> membaca tabel kendali.</li>
<li>Activity <b>ForEach</b> mengulang untuk setiap baris, dengan <code>@item()</code> sebagai baris yang sedang dikerjakan.</li>
<li>Di dalamnya, satu activity Copy memakai dataset berparameter (nama tabel dan folder diisi dari baris itu).</li>
</ol>
<p>Menambah tabel baru cukup menambah satu baris. Peniru tabel kendali dan alamat tujuan yang dihasilkannya:</p>`,
        {
          sql: `select t.tabel, t.kolom_waktu,
       'raw/' || t.tabel || '/tanggal=2024-09-21/' || t.tabel || '.csv' as tujuan
from (values ('orders', 'order_ts'),
             ('payments', 'paid_ts'),
             ('returns', 'return_ts')) as t(tabel, kolom_waktu)
order by t.tabel;`,
          note: "Di ADF, baris seperti ini diambil Lookup dan dipakai lewat @item().tabel.",
        },
        `<pre>Lookup : @activity('AmbilDaftar').output.value
ForEach: items = hasil Lookup, isSequential = false, batchCount = 20
Copy   : sink folder = raw/@{item().tabel}/...</pre>
<h3>Batas yang sering menggigit</h3>
<ul><li>Lookup mengembalikan paling banyak 5.000 baris dan hasilnya paling besar 4 MB; kalau lebih besar, gagal. Secara bawaan <code>firstRowOnly</code> menyala, jadi matikan kalau kamu butuh semua baris.</li>
<li>ForEach paralel secara bawaan (<code>isSequential = false</code>), <code>batchCount</code> bawaan 20, paling banyak 50, dan paling banyak 100.000 item.</li>
<li>ForEach tidak bisa ditaruh di dalam ForEach, dan Set Variable di dalam ForEach paralel tidak aman.</li></ul>`,
      ],
      cek: {
        q: "Lookup hanya mengembalikan satu baris padahal tabel kendali punya 12. Apa penyebab paling mungkin?",
        opsi: [
          { t: "firstRowOnly masih menyala", benar: true, kenapa: "Nilai bawaannya menyala, sehingga hanya baris pertama yang keluar." },
          { t: "ForEach secara bawaan hanya mengambil satu item dari hasil Lookup", kenapa: "ForEach tidak memotong hasil Lookup." },
          { t: "Batas 5.000 baris sudah tercapai", kenapa: "Dua belas baris jauh di bawah batas itu." },
        ],
      },
      latihan: ["cloud-08-12", "cloud-08-13"],
    },
    {
      title: "Berkasnya sudah di data lake. Gudangnya yang mana?",
      topik: "Synapse, serverless SQL pool, dedicated SQL pool, COPY, PolyBase",
      isi: [
        `<p>Analis mau menanya data pesanan dengan SQL. Di Azure salah satu tempatnya <b>Azure Synapse Analytics</b>, layanan analitik yang menyatukan SQL, Spark, dan pipeline (mesin pipelinenya sama dengan ADF). Sisi SQL-nya punya dua model.</p>
<div class="tw"><table class="t"><tr><th></th><th>Serverless SQL pool</th><th>Dedicated SQL pool</th></tr>
<tr><td>Data disimpan di</td><td>berkas di data lake</td><td>tabel milik gudang</td></tr>
<tr><td>Kapan komputasi</td><td>selalu tersedia, tanpa disiapkan</td><td>kamu memesan ukuran (DWU, satuan kekuatan komputasi) dan menyalakannya</td></tr>
<tr><td>Ditagih</td><td>per data yang diproses query</td><td>selama menyala; saat di-<i>pause</i> hanya penyimpanan yang ditagih</td></tr>
<tr><td>Cocok untuk</td><td>melihat-lihat berkas, beban sesekali</td><td>beban tetap dan besar</td></tr></table></div>
<p>Serverless membaca Parquet, Delta, atau CSV langsung dengan <code>OPENROWSET</code>. Ia tidak menyimpan tabel dan tidak menjalankan INSERT atau UPDATE, tetapi boleh membuat view dan CETAS (menulis hasil query menjadi berkas baru).</p>
<pre>select top 10 *
from openrowset(
  bulk 'https://tokokita.dfs.core.windows.net/pesanan/raw/tahun=2024/bulan=09/hari=*/*.csv',
  format = 'csv', parser_version = '2.0', header_row = true
) as r;</pre>
<p>Contoh di atas ditulis dalam T-SQL dan tidak bisa dijalankan di halaman ini. Tanda <code>*</code> berarti nama apa pun, jadi ia membaca semua CSV dari semua hari di bulan September 2024. Karena serverless ditagih menurut data yang dibaca, format Parquet dan penyaringan folder membuatnya jauh lebih murah daripada membaca semua CSV.</p>
<h3>Memuat ke dedicated SQL pool</h3>
<p>Perintah <b>COPY</b> adalah cara yang dianjurkan. <b>PolyBase</b> (cara lama) butuh tiga objek dulu: sumber data eksternal, format berkas, dan tabel eksternal. Polanya: muat ke tabel sementara (<i>staging</i>), lalu pindahkan dengan INSERT…SELECT ke tabel akhir.</p>
<pre>copy into stg.pesanan
from 'https://tokokita.blob.core.windows.net/pesanan/raw/tahun=2024/bulan=09/hari=21/'
with (
  file_type = 'CSV',
  credential = (identity = 'Managed Identity'),
  fieldterminator = ',', firstrow = 2
);</pre>
<p><code>FIRSTROW = 2</code> melewati baris judul. Managed identity membutuhkan peran Storage Blob Data Contributor atau Owner.</p>
<p>Dokumentasi Synapse sekarang memberi catatan bahwa Fabric Data Warehouse adalah langkah berikutnya, dengan asisten migrasi dari dedicated SQL pool.</p>`,
      ],
      cek: {
        q: "Analis sesekali ingin membaca isi berkas Parquet di data lake tanpa memuatnya ke mana pun. Mana yang paling pas?",
        opsi: [
          { t: "Serverless SQL pool dengan OPENROWSET", benar: true, kenapa: "Selalu tersedia, ditagih menurut data yang diproses, dan membaca berkas di tempatnya." },
          { t: "Dedicated SQL pool yang dibiarkan menyala sepanjang hari", kenapa: "Kamu membayar komputasi sepanjang waktu untuk pemakaian sesekali." },
          { t: "Azure SQL Database", kenapa: "Itu database aplikasi, bukan alat untuk membaca berkas di data lake." },
        ],
      },
      latihan: ["cloud-08-14"],
    },
    {
      title: "Satu tabel dipecah menjadi 60 bagian. Dibagi menurut apa?",
      topik: "distribusi hash, round robin, replicated, skew",
      isi: [
        `<p>Dedicated SQL pool membagi setiap tabel menjadi <b>60 distribusi</b> yang dikerjakan paralel oleh beberapa <i>node</i> komputasi (komputer anggota gudang). Cara membaginya disebut <b>distribusi tabel</b>, dipilih saat tabel dibuat: distribusi hash, round robin, atau replicated.</p>
<div class="tw"><table class="t"><tr><th>Jenis</th><th>Cara membagi</th><th>Pakai untuk</th></tr>
<tr><td>Hash</td><td>nilai satu kolom (atau sampai 8) menentukan distribusinya</td><td>tabel fakta besar</td></tr>
<tr><td>Round robin</td><td>dibagi rata bergiliran, tanpa melihat isi barisnya (bawaan)</td><td>tabel sementara saat memuat</td></tr>
<tr><td>Replicated</td><td>salinan utuh di setiap node komputasi</td><td>dimensi kecil, sekitar di bawah 2 GB terkompresi</td></tr></table></div>
<pre>create table dbo.fact_pesanan (
  order_id int, customer_id int, order_ts datetime2, shipping_fee decimal(12,2)
)
with (clustered columnstore index, distribution = hash(order_id));

create table dbo.dim_channel (channel varchar(20))
with (distribution = replicate);</pre>
<h3>Memilih kolom hash</h3>
<p>Distribusi hash bagus untuk tabel fakta, sedangkan round robin memecah rata tanpa melihat isi, sehingga tidak ada kolom yang perlu dipilih, tetapi JOIN harus memindahkan baris.</p>
<ul><li>Banyak nilai berbeda dan sedikit kosong (NULL).</li>
<li>Dipakai di JOIN atau GROUP BY. Kalau dua tabel di-hash pada kolom yang dipakai JOIN, dengan tipe sama, barisnya sudah berdekatan dan tidak perlu dipindah antar node.</li>
<li>Jangan kolom tanggal, dan jangan kolom yang sering jadi saringan WHERE, karena pekerjaan menumpuk di sedikit distribusi.</li></ul>
<p>Dokumentasi menyarankan hash kalau tabelnya lebih dari 2 GB di disk atau sering diubah.</p>
<h3>Lihat ketimpangannya (skew)</h3>
<p>Ketimpangan (<i>skew</i>) berarti ada distribusi yang jauh lebih berisi, sehingga satu pekerja masih bekerja saat yang lain sudah selesai. Kita tiru pembagiannya dengan fungsi <code>hashtext</code> PostgreSQL. Fungsi hash Synapse berbeda, jadi angkanya tidak sama, tetapi polanya sama.</p>`,
        {
          sql: `with bagian as (
  select 'order_id' as kolom, abs(hashtext(order_id::text)) % 60 as d from app.orders
  union all
  select 'customer_id', abs(hashtext(customer_id::text)) % 60 from app.orders
  union all
  select 'tanggal', abs(hashtext(order_ts::date::text)) % 60 from app.orders
  union all
  select 'channel', abs(hashtext(channel)) % 60 from app.orders
  union all
  select 'status', abs(hashtext(status)) % 60 from app.orders
), isi as (
  select kolom, d, count(*) as baris from bagian group by kolom, d
)
select kolom,
       count(*) as distribusi_terisi,
       min(baris) as paling_sedikit,
       max(baris) as paling_banyak
from isi
group by kolom
order by paling_banyak;`,
          note: "12.007 pesanan dibagi ke 60 distribusi. Rata-rata ideal sekitar 200 baris per distribusi.",
          tebak: "Kolom channel hanya punya 3 nilai. Berapa distribusi yang bisa terisi?",
        },
        `<p><code>order_id</code> paling rata. <code>channel</code> hanya mengisi 3 distribusi dan <code>status</code> 5, sementara yang lain kosong. Menurut dokumentasi, selisih sampai sekitar 10% tidak terasa; lewat dari itu perlu dilihat. Di Synapse sungguhan, periksa dengan <code>DBCC PDW_SHOWSPACEUSED('dbo.fact_pesanan')</code>. Kolom distribusi tidak bisa diubah; satu-satunya jalan adalah membuat tabel baru dengan CTAS (CREATE TABLE AS SELECT) lalu menukar namanya dengan <code>RENAME OBJECT</code>.</p>
<h3>Tabel replicated punya ongkos tersembunyi</h3>
<p>Setelah dimuat atau diubah, salinannya dibangun ulang pada query pertama berikutnya, jadi query itu lebih lambat. Menambah atau mengurangi kapasitas juga memicunya; pause lalu resume tidak.</p>`,
      ],
      cek: {
        q: "Tabel fakta 500 juta baris sering di-JOIN lewat <code>customer_id</code>. Kolom distribusi mana yang paling masuk akal?",
        opsi: [
          { t: "customer_id, dengan tabel pasangannya di-hash juga", benar: true, kenapa: "Baris yang di-JOIN sudah berada di distribusi yang sama, asalkan nilai pelanggan tersebar cukup rata." },
          { t: "order_date, karena laporan penjualan hampir selalu disaring per tanggal", kenapa: "Saringan tanggal membuat hanya sedikit distribusi yang bekerja." },
          { t: "status, karena sering dipakai di laporan", kenapa: "Nilai berbeda sedikit sekali, jadi timpang berat." },
        ],
      },
      latihan: ["cloud-08-15", "cloud-08-16"],
    },
    {
      title: "Aplikasi menyimpan pesanan di mana?",
      topik: "Azure SQL Database",
      isi: [
        `<p>Gudang data bukan tempat aplikasi menyimpan pesanan satu per satu. Aplikasi memakai database transaksi (OLTP). Di Azure pilihan yang dikelola penuh adalah <b>Azure SQL Database</b>: mesin SQL Server sebagai layanan, dengan pencadangan otomatis dan kemampuan mengembalikan ke titik waktu (<i>point-in-time restore</i>).</p>
<h3>Yang dipilih saat membuat</h3>
<div class="tw"><table class="t"><tr><th>Pilihan</th><th>Isi</th></tr>
<tr><td>Bentuk</td><td>satu database, atau <i>elastic pool</i> (beberapa database berbagi sumber daya)</td></tr>
<tr><td>Cara ukur</td><td>vCore, yaitu jumlah inti prosesor virtual (General Purpose, Business Critical, Hyperscale sampai 128 TB) atau DTU (Basic, Standard, Premium)</td></tr>
<tr><td>Komputasi vCore</td><td>provisioned (selalu ada) atau serverless (menyesuaikan sendiri, ditagih per detik)</td></tr></table></div>
<p>Ada tawaran gratis bulanan yang mencakup 100.000 vCore detik komputasi serverless dan 32 GB penyimpanan; syaratnya cek di <a href="https://learn.microsoft.com/en-us/azure/azure-sql/database/sql-database-paas-overview">halaman resminya</a> karena bisa berubah. Harga lain lihat halaman harga Azure SQL Database.</p>
<h3>Kapan memakai yang mana</h3>
<ul><li><b>Azure SQL Database</b>: banyak baca-tulis kecil, transaksi, database aplikasi, atau gudang kecil.</li>
<li><b>Synapse dedicated SQL pool</b>: agregasi atas ratusan juta baris.</li>
<li><b>Serverless SQL pool</b>: menanya berkas di data lake.</li></ul>
<aside class="jebak"><b>Jebakan:</b> menjalankan laporan berat langsung di database aplikasi. Aplikasi ikut melambat. Salin datanya ke gudang lewat pipeline atau replikasi.</aside>`,
      ],
      cek: {
        q: "Aplikasi kasir menulis ribuan transaksi kecil sepanjang hari. Tempat mana yang dipilih?",
        opsi: [
          { t: "Azure SQL Database", benar: true, kenapa: "Ini beban transaksi: banyak tulisan kecil yang harus utuh." },
          { t: "Synapse dedicated SQL pool yang dipesan khusus", kenapa: "Dibuat untuk agregasi besar, bukan ribuan transaksi kecil." },
          { t: "Berkas CSV di data lake", kenapa: "Berkas tidak memberi transaksi per baris." },
        ],
      },
      latihan: ["cloud-08-17"],
    },
    {
      title: "Klik pengunjung datang terus menerus",
      topik: "Event Hubs, Stream Analytics, window",
      isi: [
        `<p>Selain berkas harian, situs TokoKita mengirim event setiap kali pengunjung membuka halaman atau membeli. Menunggu berkas besok sudah terlambat. Event ditampung di <b>Azure Event Hubs</b> dan dihitung oleh <b>Azure Stream Analytics</b>.</p>
<h3>Event Hubs, padanan Kafka</h3>
<div class="tw"><table class="t"><tr><th>Istilah Event Hubs</th><th>Di Kafka</th><th>Arti</th></tr>
<tr><td>Namespace</td><td>cluster</td><td>wadah beberapa event hub</td></tr>
<tr><td>Event hub</td><td>topic</td><td>aliran event</td></tr>
<tr><td>Partition</td><td>partition</td><td>jalur terurut; jumlah paralel konsumen dalam satu grup dibatasi jumlah partisi</td></tr>
<tr><td>Consumer group</td><td>consumer group</td><td>pembaca terpisah; bawaannya <code>$Default</code></td></tr></table></div>
<p>Pengirim memberi <i>partition key</i> (misalnya id pelanggan) supaya semua event dengan kunci yang sama masuk ke partisi yang sama; tanpa kunci, event dibagi bergiliran. Posisi baca (<i>checkpoint</i>) menjadi tanggung jawab konsumen kalau memakai AMQP. Protokol yang diterima: AMQP, Apache Kafka 1.0 ke atas, dan HTTPS (hanya mengirim). Satu kiriman paling besar 256 KB di tier Basic, 1 MB di Standard dan Premium, dan 20 MB di Dedicated. Penyimpanan event paling lama 7 hari di tier Standard dan 90 hari di Premium atau Dedicated. Jumlah partisi tidak bisa diubah setelah dibuat, kecuali di Premium dan Dedicated (hanya bertambah). Fitur <b>Capture</b> menyimpan salinan otomatis ke Blob atau ADLS (format bawaan Avro).</p>
<h3>Stream Analytics: SQL atas aliran</h3>
<p>Stream Analytics membaca dari Event Hubs atau IoT Hub (juga Blob/ADLS untuk data lama), menerima data referensi dari Blob atau SQL Database untuk digabungkan, lalu menulis ke Blob, SQL Database, Data Lake, Cosmos DB, Event Hubs, Power BI, dan lain-lain. Bahasanya SQL ditambah fungsi jendela waktu: tumbling, hopping, sliding, session, dan snapshot. Ditagih per <i>streaming unit</i> yang dipakai.</p>
<pre>select page, count(*) as jumlah, System.Timestamp() as akhir_jendela
from klik timestamp by event_ts
group by page, TumblingWindow(minute, 10)</pre>
<p>Tiruannya di PostgreSQL, memakai event 30 Oktober 2025 antara pukul 18 dan 22:</p>`,
        {
          sql: `select date_trunc('hour', event_ts) as awal_jendela,
       count(*) as event,
       count(*) filter (where event_type = 'view') as dilihat
from raw.web_events
where event_ts >= timestamp '2025-10-30 18:00' and event_ts < timestamp '2025-10-30 22:00'
group by 1
order by 1;`,
          note: "Contoh Stream Analytics di atas memakai jendela 10 menit; di sini satu jam, karena event latihannya sedikit. date_trunc memotong waktu ke awal jam, jadi jendelanya tumbling selebar satu jam. Hanya dua baris, karena pukul 19 dan 21 tidak ada event, dan jendela kosong tidak muncul.",
          tebak: "Rentangnya empat jam. Berapa baris yang muncul?",
        },
        `<ul><li><b>Tumbling</b>: potongan sama panjang, tidak tumpang tindih.</li>
<li><b>Hopping</b>: panjang tetap tetapi bergeser lebih pendek, jadi satu event bisa masuk beberapa jendela. Contoh <code>HoppingWindow(second, 10, 5)</code>.</li>
<li><b>Sliding</b>: hasil dihitung setiap isi jendela berubah.</li>
<li><b>Session</b>: jendela berakhir setelah jeda tanpa event. <code>SessionWindow(second, 5, 10)</code> berarti jeda 5 detik, panjang paling lama 10 detik.</li></ul>`,
      ],
      cek: {
        q: "Manajer ingin hitungan klik tiap 10 menit, tanpa tumpang tindih. Fungsi jendela mana?",
        opsi: [
          { t: "Tumbling window", benar: true, kenapa: "Potongan sama panjang dan tidak saling tumpang." },
          { t: "Hopping window dengan geseran 1 menit", kenapa: "Hopping tumpang tindih kalau geserannya lebih pendek daripada panjangnya." },
          { t: "Session window", kenapa: "Panjangnya mengikuti jeda aktivitas, bukan 10 menit tetap." },
        ],
      },
      latihan: ["cloud-08-18"],
    },
    {
      title: "Kata sandi disimpan di mana, dan datanya lewat mana?",
      topik: "Key Vault, private endpoint",
      isi: [
        `<p>Tidak semua sumber menerima identitas Entra. Server kantor memakai nama pengguna dan kata sandi. Jangan taruh di JSON pipeline; simpan di <b>Azure Key Vault</b>, brankas untuk <i>secret</i> (kata sandi, connection string), kunci enkripsi (penyandian data), dan sertifikat. Ada tier Standard dan Premium (Premium bisa melindungi kunci dengan perangkat keras khusus, HSM).</p>
<p>Alurnya: simpan kata sandi sebagai secret, beri managed identity Data Factory izin membaca secret, lalu linked service hanya menyimpan nama secret-nya. Ganti kata sandi cukup di Key Vault. Vault yang baru dibuat memakai Azure RBAC secara bawaan, asalkan alat pembuatnya memakai versi API 2026-02-01 atau sesudahnya (versi antarmuka Azure). Vault lama tetap memakai pengaturan lamanya, yang bisa berupa <i>access policy</i>: daftar izin yang disimpan di vault itu sendiri.</p>
<pre>"password": {
  "type": "AzureKeyVaultSecret",
  "store": { "referenceName": "ls_keyvault", "type": "LinkedServiceReference" },
  "secretName": "sandi-server-kantor"
}</pre>
<p>Simpan Key Vault terpisah untuk uji dan produksi dengan nama secret yang sama, supaya pipeline tidak perlu diubah saat dipindah.</p>
<h3>Private endpoint: pintu pribadi</h3>
<p>Secara bawaan banyak layanan punya alamat publik. <b>Private endpoint</b> membuat kartu jaringan dengan alamat IP pribadi di jaringan virtualmu (VNet) yang mengarah ke satu layanan, sehingga lalu lintasnya lewat jaringan pribadi. Dua hal yang sering terlewat:</p>
<ul><li>Nama host harus diarahkan ke alamat pribadi itu lewat DNS pribadi.</li>
<li>Membuat private endpoint <i>tidak</i> otomatis menutup akses publik. Itu pengaturan terpisah.</li></ul>
<p>Untuk penyimpanan, <code>blob</code> dan <code>dfs</code> butuh private endpoint masing-masing.</p>
<aside class="jebak"><b>Jebakan:</b> mengira data sudah aman karena ada private endpoint, padahal akses publik masih terbuka.</aside>`,
      ],
      cek: {
        q: "Setelah membuat private endpoint untuk akun penyimpanan, apa lagi yang perlu diperiksa?",
        opsi: [
          { t: "Apakah akses publik ke akun itu sudah dibatasi", benar: true, kenapa: "Private endpoint tidak menutup akses publik dengan sendirinya." },
          { t: "Apakah akses tier sudah diubah ke cool", kenapa: "Tier menentukan harga simpan dan baca, tidak ada kaitannya dengan jalur jaringan ke akun itu." },
          { t: "Apakah partisi Event Hubs sudah cukup", kenapa: "Partisi Event Hubs menyangkut aliran event, tidak berhubungan dengan siapa yang bisa mencapai akun penyimpanan." },
        ],
      },
      latihan: ["cloud-08-19"],
    },
    {
      title: "Bagaimana perubahan sampai ke produksi, dan bagaimana tahu gagal?",
      topik: "Azure DevOps, CI/CD, Azure Monitor, Log Analytics, KQL",
      isi: [
        `<p>Seorang rekan mengubah satu activity, dan besok paginya pipeline produksi gagal. Untuk mencegahnya, perubahan dikirim lewat alat tim bernama <b>Azure DevOps</b>: <b>Boards</b> (tiket), <b>Repos</b> (Git), <b>Pipelines</b> (CI/CD, menjalankan build dan deploy otomatis), <b>Test Plans</b>, dan <b>Artifacts</b> (paket). Pipeline di Azure DevOps berbeda dari pipeline ADF: yang satu mengirim kode, yang lain mengirim data.</p>
<h3>Jalur perubahan ADF</h3>
<ol class="alur">
<li>Hanya Data Factory versi <i>dev</i> yang dihubungkan ke Git (Azure Repos atau GitHub).</li>
<li>Kamu bekerja di branch sendiri, lalu pull request ke branch kolaborasi.</li>
<li>Publish menghasilkan template ARM (berkas JSON yang menggambarkan seluruh factory).</li>
<li>Azure Pipelines menerapkan template itu ke test lalu produksi, dengan parameter yang berbeda (alamat server, nama Key Vault).</li>
</ol>
<p>Saat deploy, trigger sebaiknya dihentikan lalu dinyalakan lagi. Nama IR dan jenisnya harus sama di semua lingkungan. ADF tidak mendukung publikasi sebagian (memilih satu perubahan saja).</p>
<h3>Monitor dan Log Analytics</h3>
<p>Kapan memakai Azure Monitor? Saat kamu butuh peringatan, grafik metrik, atau riwayat yang panjang. Data Factory menyimpan riwayat run hanya <b>45 hari</b>. Untuk lebih lama dan untuk peringatan, pasang <i>diagnostic settings</i> agar log dikirim ke <b>Log Analytics</b>, bagian dari <b>Azure Monitor</b> (layanan Azure untuk mengumpulkan metrik dan log dari semua resource, lalu memberi peringatan). Mode <i>resource-specific</i> menulis ke tabel <code>ADFPipelineRun</code>, <code>ADFActivityRun</code>, <code>ADFTriggerRun</code>, dan dianjurkan daripada satu tabel besar AzureDiagnostics. Log bisa terlambat sampai 15 menit. Query-nya memakai KQL, sudah kamu kenal di <a href="#cloud-02">bab 5</a>.</p>
<pre>ADFPipelineRun
| where Status == "Failed" and TimeGenerated > ago(1d)
| summarize gagal = count() by PipelineName</pre>
<p>Padanan SQL-nya, atas tabel tiruan berisi catatan run:</p>`,
        {
          setup: `create temp table pipeline_run(pipeline_name text, status text, start_ts timestamp);
insert into pipeline_run values
 ('pl_pesanan','Succeeded','2025-10-30 01:00'),
 ('pl_pesanan','Failed','2025-10-31 01:00'),
 ('pl_pesanan','Failed','2025-10-31 01:20'),
 ('pl_pelanggan','Succeeded','2025-10-31 02:00'),
 ('pl_produk','Failed','2025-10-31 03:00');`,
          sql: `select pipeline_name, count(*) as gagal
from pipeline_run
where status = 'Failed'
  and start_ts >= timestamp '2025-10-31 04:00' - interval '1 day'
group by pipeline_name
order by gagal desc, pipeline_name;`,
          note: "Waktu 'sekarang' dipatok 31 Okt 2025 pukul 04.00 supaya hasilnya tetap.",
        },
      ],
      cek: {
        q: "Kepala tim ingin laporan kegagalan pipeline setahun ke belakang. Apa yang harus dipasang dari sekarang?",
        opsi: [
          { t: "Diagnostic settings ke Log Analytics", benar: true, kenapa: "ADF sendiri hanya menyimpan 45 hari riwayat run." },
          { t: "Tumbling window trigger", kenapa: "Trigger mengatur kapan pipeline jalan, bukan berapa lama riwayat run disimpan." },
          { t: "Private endpoint", kenapa: "Private endpoint mengatur jalur jaringan, tidak menambah lama penyimpanan riwayat run." },
        ],
      },
      latihan: ["cloud-08-20"],
    },
    {
      title: "Data apa saja yang kita punya, dan dari mana asalnya?",
      topik: "Microsoft Purview, data map, lineage, klasifikasi",
      isi: [
        `<p>Setelah puluhan pipeline, orang baru bertanya: "Tabel <code>orders</code> ini dari mana, dan adakah kolom berisi nomor telepon?" Itu urusan <b>Microsoft Purview</b>. Microsoft Purview dipasang di tingkat organisasi, bukan per pipeline. Bagian <b>Data Map</b> memindai sumber data, mencatat metadata (nama tabel dan kolom), mengelompokkan isinya (misalnya "nomor telepon"), dan menampilkan <i>lineage</i>: jejak dari sumber lewat proses sampai laporan.</p>
<div class="tw"><table class="t"><tr><th>Kemampuan</th><th>Pertanyaan yang dijawab</th></tr>
<tr><td>Scan</td><td>Aset apa saja yang ada?</td></tr>
<tr><td>Klasifikasi</td><td>Kolom mana yang sensitif?</td></tr>
<tr><td>Lineage</td><td>Kalau kolom ini diubah, laporan mana yang kena?</td></tr></table></div>
<h3>Arah yang perlu kamu tahu</h3>
<p>Microsoft mengumumkan bahwa fitur <i>data governance</i> (tata kelola data: siapa pemilik data dan apa aturannya) Purview (Unified Catalog dan fitur klasik) akan dihentikan. Akun governance Purview baru tidak bisa dibuat lagi, sistemnya dalam mode pemeliharaan sampai <b>12 November 2027</b>, dan tata kelola data dipindahkan ke Fabric lewat OneLake catalog. Bagian Purview untuk keamanan dan kepatuhan (label sensitivitas, pencegahan kebocoran) tidak terkena. Jadi kalau pekerjaanmu baru dimulai, tanyakan dulu rencana tim soal katalog sebelum membangun di atas fitur lama.</p>
<p>Sumber: <a href="https://learn.microsoft.com/en-us/purview/data-map">dokumentasi Data Map</a> dan <a href="https://aka.ms/DG-Deprecation">pengumuman Microsoft</a>.</p>`,
      ],
      cek: {
        q: "Apa yang dijawab oleh lineage?",
        opsi: [
          { t: "Dari mana data berasal dan ke mana ia mengalir", benar: true, kenapa: "Lineage adalah jejak aliran data antar aset dan proses, dari sumber sampai laporan." },
          { t: "Berapa biaya penyimpanannya", kenapa: "Biaya penyimpanan dijawab laporan pemakaian dan tagihan, bukan jejak aliran data." },
          { t: "Siapa pemegang kata sandinya", kenapa: "Kata sandi disimpan sebagai secret di Key Vault, tidak dicatat oleh lineage." },
        ],
      },
      latihan: ["cloud-08-21"],
    },
    {
      title: "Sudah ada paket SSIS lama. Dibuang?",
      topik: "SSIS, Azure-SSIS",
      isi: [
        `<p>Banyak perusahaan memakai <b>SSIS</b> (SQL Server Integration Services): alat ETL lama bawaan SQL Server, dengan paket (<i>package</i>) yang digambar di Visual Studio dan dijalankan di server sendiri. TokoKita punya 40 paket yang berjalan tiap malam.</p>
<p>Ada tiga jalan.</p>
<div class="tw"><table class="t"><tr><th>Jalan</th><th>Kapan</th></tr>
<tr><td>Biarkan di server lama</td><td>belum ada alasan pindah</td></tr>
<tr><td>Pindah apa adanya ke <b>Azure-SSIS IR</b> (<i>lift and shift</i>)</td><td>ingin keluar dari server sendiri tanpa menulis ulang</td></tr>
<tr><td>Tulis ulang sebagai pipeline ADF atau Fabric</td><td>paketnya sedikit atau memang perlu dirombak</td></tr></table></div>
<h3>Azure-SSIS IR</h3>
<p>Ini kumpulan VM Azure yang dikelola penuh, khusus menjalankan paket SSIS. Kamu memilih ukuran node dan jumlahnya. Katalog paket (<b>SSISDB</b>) disimpan di Azure SQL Database atau SQL Managed Instance milikmu. Pipeline ADF menjalankan paket dengan activity Execute SSIS Package.</p>
<p>Biayanya berjalan selama IR menyala. Kalau paket hanya jalan tengah malam, jadwalkan start sebelum jalan dan stop sesudahnya, misalnya lewat pipeline atau Azure Automation. Menyalakannya biasanya butuh sekitar lima menit (di luar pemasangan tambahan), jadi beri jarak.</p>
<aside class="kerja"><b>Di tempat kerja:</b> memindahkan paket ke Azure-SSIS tidak memperbaiki rancangan lama. Paket yang membaca folder lokal server lama, misalnya, masih perlu diubah jalurnya.</aside>`,
      ],
      cek: {
        q: "Tim ingin keluar dari server SSIS lama bulan depan tanpa menulis ulang 40 paket. Apa pilihannya?",
        opsi: [
          { t: "Menjalankan paket di Azure-SSIS integration runtime", benar: true, kenapa: "Ia menjalankan paket SSIS yang sama di VM yang dikelola Azure." },
          { t: "Menulis ulang semua sebagai mapping data flow", kenapa: "Itu menulis ulang, yang justru tidak diinginkan." },
          { t: "Menyalin paket ke Event Hubs supaya dijalankan sebagai aliran event", kenapa: "Event Hubs menampung event, bukan menjalankan paket." },
        ],
      },
      latihan: ["cloud-08-22"],
    },
    {
      title: "Membangun baru: di Azure atau langsung di Fabric?",
      topik: "Fabric, migrasi dari Azure Data Factory dan Synapse",
      isi: [
        `<p>Dokumentasi Microsoft menyebut Fabric Data Factory sebagai "generasi berikutnya" Azure Data Factory, dan Fabric Data Warehouse sebagai langkah berikutnya untuk dedicated SQL pool. Fabric sudah kamu kenal di <a href="#cloud-02">bab 2</a>. Untuk pipeline ADF, ada panduan resmi beserta alat peningkatan di Fabric yang menandai setiap pipeline: Ready, Needs review, Coming soon, atau Not compatible.</p>
<div class="tw"><table class="t"><tr><th>Di Azure</th><th>Di Fabric</th></tr>
<tr><td>Linked service</td><td>Connection</td></tr>
<tr><td>Dataset</td><td>ditulis langsung di dalam activity</td></tr>
<tr><td>Self-hosted IR</td><td>On-premises data gateway</td></tr>
<tr><td>Mapping data flow</td><td>transformasi serupa di Dataflow Gen2</td></tr>
<tr><td>Trigger</td><td>jadwal per pipeline</td></tr>
<tr><td>Global parameter</td><td>Variable Library</td></tr>
<tr><td>Managed identity</td><td>Workspace identity</td></tr></table></div>
<p>Ada juga jalan tengah: <i>mount</i> Data Factory sebagai item di workspace Fabric, sehingga bisa dipantau dari sana tanpa memindahkan apa pun. Paket SSIS tetap bisa dijalankan lewat pipeline ADF yang dipanggil dari Fabric.</p>
<h3>Cara memutuskan</h3>
<ul><li>Proyek baru tanpa beban lama: pertimbangkan Fabric lebih dulu, lalu periksa apakah konektor dan fitur yang dibutuhkan sudah tersedia.</li>
<li>Sistem yang sudah jalan di ADF atau Synapse: tidak wajib pindah segera. Pakai panduan peningkatan untuk melihat mana yang siap.</li>
<li>Arah produk bisa berubah, jadi baca halaman <a href="https://learn.microsoft.com/en-us/fabric/data-factory/upgrade-planning-azure-data-factory">rencana peningkatan</a> yang terbaru saat memutuskan.</li></ul>`,
      ],
      cek: {
        q: "Di Fabric, apa yang menggantikan peran self-hosted integration runtime?",
        opsi: [
          { t: "On-premises data gateway", benar: true, kenapa: "Tabel padanan migrasi menyebutnya begitu." },
          { t: "Variable Library", kenapa: "Variable Library menggantikan global parameter, yaitu nilai bersama yang dipakai banyak pipeline." },
          { t: "Dataflow Gen2", kenapa: "Dataflow Gen2 menggantikan transformasi mapping data flow, bukan jalur ke server kantor." },
        ],
      },
      latihan: ["cloud-08-23"],
    },
  ],
  perintah: [],
  tsql: [],
  summary: [
    "Susunan Azure: management group, subscription, resource group, resource. Izin diwariskan ke bawah.",
    "Pakai managed identity dan peran Storage Blob Data; RBAC diperiksa lebih dulu daripada ACL.",
    "SAS memberi akses terbatas kepada siapa pun yang memegangnya; jaga pendek dan sempit.",
    "ADLS Gen2 = Blob dengan folder sungguhan; access tier dan lifecycle mengatur biaya berkas lama.",
    "ADF: linked service, dataset, pipeline, integration runtime, dan tiga jenis trigger.",
    "Di Synapse, kolom hash yang buruk membuat ketimpangan; order_id rata, channel tidak.",
    "Event Hubs menampung, Stream Analytics menghitung dengan jendela waktu.",
    "Key Vault untuk rahasia, private endpoint untuk jalur pribadi (akses publik tetap harus ditutup), Log Analytics untuk riwayat panjang.",
    "Arah Microsoft: ADF, Synapse, dan governance Purview menuju Fabric.",
  ],
  drills,
};
