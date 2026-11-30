// Bagian 7, bab 3: Infrastructure as Code dengan Terraform (tiket K03, rencana docs/superpowers/plans/2026-11-26-dojo-bagian-3-8.md).
// Fakta Terraform dicek ke developer.hashicorp.com/terraform; provider ke registry.terraform.io dan repo dokumentasi provider;
// lisensi ke berkas LICENSE resmi Terraform dan OpenTofu serta opentofu.org. Catatan sumber: docs/riset/2026-11-27-sumber-adv-03.md.
// Rencana JSON di soal Python adalah tiruan dengan bentuk sesuai halaman "JSON Output Format".

const PLAN_TIRUAN = `import json

rencana = {
    "format_version": "1.0",
    "resource_changes": [
        {"address": "azurerm_resource_group.data", "mode": "managed", "type": "azurerm_resource_group", "name": "data",
         "change": {"actions": ["no-op"], "before": {"name": "rg-tokokita-data"}, "after": {"name": "rg-tokokita-data"}}},
        {"address": "azurerm_storage_account.lake", "mode": "managed", "type": "azurerm_storage_account", "name": "lake",
         "change": {"actions": ["update"], "before": {"tags": {"tim": "data"}}, "after": {"tags": {"tim": "data", "biaya": "analitik"}}}},
        {"address": "docker_image.postgres", "mode": "managed", "type": "docker_image", "name": "postgres",
         "change": {"actions": ["no-op"], "before": {"name": "postgres:18.7"}, "after": {"name": "postgres:18.7"}}},
        {"address": "docker_container.postgres", "mode": "managed", "type": "docker_container", "name": "postgres",
         "change": {"actions": ["delete", "create"], "before": {"name": "tf-pg"}, "after": {"name": "tf-pg"}}},
        {"address": "local_file.readme", "mode": "managed", "type": "local_file", "name": "readme",
         "change": {"actions": ["create"], "before": None, "after": {"filename": "./keluaran/README.txt"}}},
        {"address": "local_file.konfigurasi", "mode": "managed", "type": "local_file", "name": "konfigurasi",
         "change": {"actions": ["create"], "before": None, "after": {"filename": "./keluaran/konfigurasi.txt"}}},
        {"address": "local_file.catatan_lama", "mode": "managed", "type": "local_file", "name": "catatan_lama",
         "change": {"actions": ["delete"], "before": {"filename": "./keluaran/catatan.txt"}, "after": None}},
    ],
}
with open("/kerja/plan.json", "w", encoding="utf-8") as f:
    json.dump(rencana, f)`;

const MAIN_LOCAL = `terraform {
  required_providers {
    local = {
      source  = "hashicorp/local"
      version = "~> 2.9"
    }
  }
}

provider "local" {}

variable "nama_toko" {
  type        = string
  description = "Nama toko yang ditulis ke berkas"
  default     = "TokoKita"
}

locals {
  folder_keluaran = "\${path.module}/keluaran"
}

resource "local_file" "halo" {
  filename = "\${local.folder_keluaran}/halo.txt"
  content  = "Halo dari Terraform untuk \${var.nama_toko}"
}

output "alamat_berkas" {
  value = local_file.halo.filename
}`;

const MAIN_DOCKER = `terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 4.7"
    }
  }
}

provider "docker" {}

variable "pg_password" {
  type        = string
  description = "Kata sandi pengguna postgres di container latihan"
  sensitive   = true
}

resource "docker_image" "postgres" {
  name         = "postgres:18.7"
  keep_locally = true
}

resource "docker_container" "postgres" {
  name  = "tf-pg"
  image = docker_image.postgres.image_id
  env   = ["POSTGRES_PASSWORD=\${var.pg_password}"]

  ports {
    internal = 5432
    external = 5433
  }
}`;

export default {
  id: "adv-03",
  part: "advanced",
  title: "Infrastructure as Code dengan Terraform",
  minutes: 75,
  goals: [
    "Menjelaskan apa itu infrastructure as code dan kenapa lebih baik daripada mengeklik portal cloud.",
    "Memasang Terraform di Windows dari unduhan resmi dan memeriksanya dengan <code>terraform version</code>.",
    "Membaca dan menulis konfigurasi dasar: blok <code>terraform</code> dengan <code>required_providers</code>, <code>provider</code>, <code>resource</code>, <code>variable</code>, <code>locals</code>, dan <code>output</code>.",
    "Menjalankan alur <code>init</code>, <code>plan</code>, <code>apply</code>, dan <code>destroy</code> dengan provider lokal tanpa akun cloud, termasuk membuat container PostgreSQL.",
    "Menjelaskan isi state, kenapa <code>terraform.tfstate</code> tidak di-commit, dan gunanya remote backend.",
    "Menjauhkan rahasia dari berkas konfigurasi, dan membaca rencana Terraform dalam bentuk JSON dengan Python.",
  ],
  terms: [
    { term: "infrastructure as code", def: "Cara mengelola infrastruktur (server, database, penyimpanan, jaringan, hak akses) dengan menuliskannya di berkas teks yang disimpan di Git, lalu dibuat oleh sebuah alat, bukan dengan mengeklik portal satu per satu. Sering disingkat IaC." },
    { term: "terraform", def: "Alat infrastructure as code buatan HashiCorp. Konfigurasinya ditulis di berkas berakhiran <code>.tf</code>, lalu Terraform membuat, mengubah, atau menghapus infrastruktur supaya sesuai dengan berkas itu." },
    { term: "provider", def: "Plugin Terraform yang tahu cara berbicara dengan satu platform lewat API-nya, misalnya Azure, Docker, atau sistem berkas lokal. Provider diunduh dari Terraform Registry saat <code>terraform init</code>." },
    { term: "resource terraform", def: "Satu objek infrastruktur yang dikelola Terraform, ditulis sebagai blok <code>resource \"jenis\" \"nama\"</code>, misalnya satu berkas, satu container, atau satu akun penyimpanan. Alamatnya <code>jenis.nama</code>." },
    { term: "state terraform", def: "Catatan Terraform tentang objek nyata yang ia kelola beserta nilai atributnya, disimpan sebagai JSON. Bawaannya berkas <code>terraform.tfstate</code> di folder kerja. Bisa berisi rahasia dalam teks biasa." },
    { term: "remote backend", def: "Tempat penyimpanan state di luar laptop, misalnya Azure Blob Storage atau Amazon S3, supaya satu state dipakai bersama tim dan bisa dikunci saat seseorang menjalankan Terraform." },
    { term: "modul terraform", def: "Kumpulan resource yang dikelola bersama dalam satu folder. Folder tempat kamu menjalankan Terraform adalah root module; modul yang dipanggil dari blok <code>module</code> disebut child module." },
    { term: "rencana terraform", def: "Hasil <code>terraform plan</code>: daftar perubahan (buat, ubah, ganti, hapus) yang akan dilakukan supaya infrastruktur nyata sesuai dengan konfigurasi. Rencana belum mengubah apa pun." },
  ],
  introduces: [],
  sections: [
    {
      title: "Kenapa infrastructure as code",
      html: `<p>Pipeline TokoKita butuh infrastruktur: akun penyimpanan untuk data lake, database, folder, dan hak akses. Semuanya bisa dibuat dengan mengeklik portal cloud. Masalahnya muncul belakangan: tidak ada yang ingat pengaturan apa yang dipilih, lingkungan uji dan produksi pelan-pelan berbeda, dan membuat ulang semuanya setelah terhapus butuh berhari-hari.</p>
<p><b>Infrastructure as code</b> (IaC, infrastruktur sebagai kode) adalah cara mengelola infrastruktur dengan menuliskannya di berkas teks, lalu membiarkan sebuah alat membuatnya. Tiga keuntungannya:</p>
<ul><li><b>Bisa diulang.</b> Berkas yang sama menghasilkan infrastruktur yang sama, misalnya untuk lingkungan uji dan produksi.</li>
<li><b>Bisa ditinjau.</b> Berkasnya disimpan di Git, jadi setiap perubahan lewat commit dan pull request, lengkap dengan alasan dan peninjaunya.</li>
<li><b>Tidak klik manual.</b> Yang dijalankan selalu isi berkas, bukan ingatan seseorang.</li></ul>
<p><b>Terraform</b> adalah salah satu alat IaC. Menurut dokumentasi HashiCorp, konfigurasi Terraform bersifat <i>declarative</i> (deklaratif): kamu menulis keadaan akhir yang diinginkan, dan Terraform menghitung sendiri langkah untuk mencapainya.</p>`,
      examples: [],
    },
    {
      title: "Terraform, provider, dan lisensinya",
      html: `<p>Terraform berbicara dengan setiap platform lewat API-nya, memakai plugin yang disebut <b>provider</b>. Ada provider untuk Azure, AWS, Google Cloud, Docker, bahkan sistem berkas laptopmu sendiri. Provider diunduh dari <b>Terraform Registry</b> (<code>registry.terraform.io</code>), katalog publik provider dan modul.</p>
<p>Soal lisensi, faktanya menurut berkas LICENSE resmi di repo Terraform: Terraform versi 1.6.0 ke atas memakai <b>Business Source License 1.1</b> (BUSL), dengan pemberi lisensi IBM. Lisensi ini mengizinkan pemakaian di produksi, kecuali untuk menawarkan Terraform sebagai layanan atau produk yang bersaing dengan versi berbayar pemiliknya. Setiap versi berubah menjadi lisensi terbuka MPL 2.0 (Mozilla Public License 2.0) empat tahun setelah diterbitkan.</p>
<p><b>OpenTofu</b> adalah turunan (<i>fork</i>) Terraform yang dikelola di bawah Linux Foundation. Kode sumbernya berlisensi MPL 2.0. Menurut FAQ OpenTofu, ia memakai provider Terraform yang sama tetapi dengan registry sendiri, dan bisa membaca state dari Terraform sampai versi 1.5.x. Bab ini memakai Terraform; bahasa dan alur kerjanya berlaku juga untuk OpenTofu.</p>`,
      examples: [],
    },
    {
      title: "Memasang Terraform di Windows",
      html: `<p>Halaman instal resmi Terraform untuk Windows hanya mencantumkan <b>unduhan biner</b>: berkas zip untuk arsitektur 386, AMD64, dan ARM64. <code>winget</code> tidak tercantum di sana. Tutorial resmi menyebut Chocolatey juga bisa dipakai, tetapi paket itu tidak dikelola HashiCorp. Bab ini memakai unduhan resmi.</p>
<p>Isi zip-nya satu program, <code>terraform.exe</code>. Langkahnya:</p>
<ol><li>Unduh zip AMD64 (laptop Intel/AMD biasa) dari halaman instal resmi. Saat bab ini ditulis, versi terbarunya 1.17.2.</li>
<li>Ekstrak ke satu folder, misalnya <code>$HOME\\tools\\terraform</code>, dengan <code>Expand-Archive</code>, perintah PowerShell untuk membuka zip.</li>
<li>Tambahkan folder itu ke PATH pengguna lewat jendela Environment Variables, seperti di bab Terminal.</li>
<li>Tutup lalu buka lagi PowerShell, kemudian jalankan <code>terraform version</code>.</li></ol>`,
      examples: [
        { lang: "shell", code: `cd $HOME\\Downloads
Expand-Archive -Path terraform_1.17.2_windows_amd64.zip -DestinationPath $HOME\\tools\\terraform
Get-ChildItem $HOME\\tools\\terraform`, note: "Sesuaikan nama zip dengan versi yang kamu unduh. <code>Get-ChildItem</code> harus menampilkan <code>terraform.exe</code>. Setelah folder ini masuk PATH dan PowerShell dibuka ulang, <code>terraform version</code> mencetak <code>Terraform v1.17.2</code> dan <code>on windows_amd64</code>." },
      ],
    },
    {
      title: "Bahasa konfigurasi: terraform, provider, resource",
      html: `<p>Konfigurasi ditulis di berkas berakhiran <code>.tf</code>. Bahasanya dibangun di atas bahasa umum bernama <b>HCL</b> (HashiCorp Configuration Language). Isinya <b>blok</b>: kata jenis blok, nol atau lebih label berkutip, lalu isi di antara <code>{</code> dan <code>}</code>. Di dalam blok ada <b>argumen</b> berbentuk <code>nama = nilai</code>. Komentar diawali <code>#</code>.</p>
<ul><li><b>Blok <code>terraform</code></b> dengan <code>required_providers</code>: provider yang dibutuhkan. <code>source</code> berbentuk <code>namespace/jenis</code> (<code>hashicorp/local</code>); kalau alamat registry tidak ditulis, yang dipakai <code>registry.terraform.io</code>. <code>version = "~> 2.9"</code> berarti 2.9 atau lebih baru, tetapi tetap 2.x: hanya angka paling kanan yang boleh naik.</li>
<li><b>Blok <code>provider</code></b>: pengaturan provider. Dokumentasi provider <code>local</code> tidak mencantumkan pengaturan apa pun, jadi bloknya dibiarkan kosong.</li>
<li><b>Blok <code>resource</code></b>: satu objek yang dikelola. Label pertama adalah jenis resource (<code>local_file</code>, sebuah berkas di laptop), label kedua nama pilihanmu (<code>halo</code>). Alamatnya <code>local_file.halo</code>. Nama itu hanya dipakai Terraform untuk mencatat resource, tidak mengubah objek nyatanya.</li></ul>
<p>Menurut dokumentasi provider <code>hashicorp/local</code>, <code>local_file</code> wajib punya <code>filename</code>, dan isinya diberikan lewat tepat satu dari <code>content</code>, <code>content_base64</code>, atau <code>source</code>. Folder induk yang belum ada ikut dibuat. Panduan gaya resmi menyarankan nama resource berupa kata benda yang memisah kata dengan garis bawah, misalnya <code>web_api</code>.</p>
<p>Buat folder <code>latihan-terraform</code> berisi berkas <code>main.tf</code> di bawah. Bagian <code>variable</code>, <code>locals</code>, dan <code>output</code> dijelaskan di bagian berikutnya.</p>`,
      examples: [
        { lang: "file", filename: "main.tf", code: MAIN_LOCAL, note: "Ini isi berkas <code>main.tf</code>, bukan perintah. Provider <code>local</code> versi 2.9.1 adalah yang terbaru di registry saat bab ini ditulis; batasan <code>~> 2.9</code> mengizinkan 2.9.1." },
      ],
    },
    {
      title: "variable, locals, dan output",
      html: `<ul><li><b><code>variable</code></b> adalah masukan dari luar. Argumennya antara lain <code>type</code>, <code>default</code> (nilai bawaan), <code>description</code>, dan <code>sensitive</code>. Nilainya dipakai dengan <code>var.nama_toko</code>.</li>
<li><b><code>locals</code></b> memberi nama pada ekspresi yang dipakai berulang. Dipanggil dengan bentuk tunggal <code>local.folder_keluaran</code> (tanpa s), dan hanya bisa dipakai di modul tempat ia ditulis.</li>
<li><b><code>output</code></b> adalah nilai yang ditampilkan setelah <code>apply</code>, dan bisa dibaca lagi dengan <code>terraform output</code>.</li></ul>
<p>Tanda <code>\${ ... }</code> di dalam teks berkutip adalah <i>interpolation</i> (penyisipan): ekspresi di dalamnya dihitung lalu hasilnya disisipkan ke teks. <code>path.module</code> adalah folder modul tempat ekspresi itu ditulis. Atribut resource dibaca dengan <code>jenis.nama.atribut</code>, misalnya <code>local_file.halo.filename</code>.</p>
<p>Nilai variable bisa diberikan dengan beberapa cara: opsi <code>-var="nama=nilai"</code> di perintah, berkas <code>terraform.tfvars</code> atau <code>*.auto.tfvars</code> yang dibaca otomatis, opsi <code>-var-file</code>, atau variabel lingkungan berawalan <code>TF_VAR_</code>. Nilai dari perintah paling kuat, <code>default</code> paling lemah. Kalau variable tidak punya default dan tidak diberi nilai, Terraform menanyakannya sebelum membuat rencana.</p>`,
      examples: [],
    },
    {
      title: "Alur kerja: init, plan, apply, destroy",
      html: `<ol><li><b><code>terraform init</code></b> menyiapkan folder kerja: mengunduh provider ke subfolder tersembunyi <code>.terraform</code>, mengunduh modul, dan menyiapkan tempat state. Versi provider yang terpilih dicatat di <code>.terraform.lock.hcl</code>; dokumentasi meminta berkas ini di-commit supaya semua orang memakai versi yang sama. Menurut dokumentasi, <code>init</code> aman dijalankan berulang kali dan tidak pernah menghapus konfigurasi atau state.</li>
<li><b><code>terraform plan</code></b> membandingkan konfigurasi dengan state dan objek nyata, lalu menampilkan <b>rencana</b>: <code>+</code> dibuat, <code>~</code> diubah, <code>-</code> dihapus, <code>-/+</code> dihapus lalu dibuat ulang (<i>replace</i>). Baris terakhirnya seperti <code>Plan: 1 to add, 0 to change, 0 to destroy.</code> Plan tidak mengubah apa pun.</li>
<li><b><code>terraform apply</code></b> membuat rencana baru, menampilkannya, lalu bertanya <code>Do you want to perform these actions?</code>. Hanya jawaban <code>yes</code> yang diterima. Opsi <code>-auto-approve</code> melewati pertanyaan itu, termasuk untuk penghapusan, jadi pakai hanya kalau rencananya sudah dibaca.</li>
<li><b><code>terraform destroy</code></b> menghapus semua objek yang dikelola konfigurasi itu. Perintah ini adalah singkatan dari <code>terraform apply -destroy</code>.</li></ol>
<p>Sebagian perubahan tidak bisa dilakukan di tempat. Isi <code>local_file</code>, misalnya, hanya bisa diganti dengan menghapus lalu membuat ulang berkasnya. Rencananya menulis <code>must be replaced</code>, dan satu penggantian dihitung sebagai 1 <i>add</i> dan 1 <i>destroy</i>. Penggantian berarti objek lama dihapus. Kalau objek itu database atau penyimpanan berisi data, datanya ikut hilang kecuali disimpan di tempat lain, jadi selalu baca rencana sebelum <code>apply</code>.</p>
<p>Dua perintah pembantu: <code>terraform fmt</code> merapikan penulisan berkas, dan <code>terraform validate</code> memeriksa apakah konfigurasi sah. Panduan gaya resmi menyarankan keduanya dijalankan sebelum commit.</p>`,
      examples: [
        { lang: "shell", code: `cd $HOME\\latihan-terraform
terraform init
terraform fmt
terraform validate
terraform plan
terraform apply
Get-Content keluaran\\halo.txt
terraform output`, note: "<code>validate</code> mencetak <code>Success! The configuration is valid.</code> <code>apply</code> menunggu kamu mengetik <code>yes</code>, lalu mencetak <code>Apply complete! Resources: 1 added, 0 changed, 0 destroyed.</code> beserta nilai output <code>alamat_berkas</code>. Berkas <code>keluaran\\halo.txt</code> sekarang ada dan berisi <code>Halo dari Terraform untuk TokoKita</code>." },
        { lang: "shell", code: `terraform plan -var="nama_toko=Toko Maju"
terraform destroy`, note: "Plan pertama menunjukkan <code>local_file.halo must be replaced</code> dan <code>Plan: 1 to add, 0 to change, 1 to destroy.</code>, karena isi berkas berubah. Belum ada yang berubah sampai kamu menjalankan <code>apply</code>. <code>destroy</code> bertanya <code>Do you really want to destroy all resources?</code>, lalu menghapus <code>halo.txt</code> setelah kamu mengetik <code>yes</code>." },
      ],
    },
    {
      title: "State: terraform.tfstate",
      html: `<p>Setelah <code>apply</code>, muncul berkas <code>terraform.tfstate</code>. Inilah <b>state</b>: catatan Terraform yang memetakan setiap resource di konfigurasi ke objek nyatanya, beserta nilai atributnya, dalam format JSON. Dari state, Terraform tahu bahwa <code>local_file.halo</code> sudah ada dan tidak perlu dibuat lagi. <code>terraform state list</code> menampilkan alamat resource yang tercatat.</p>
<p>Tiga aturan:</p>
<ul><li><b>Jangan diedit tangan.</b> Dokumentasi meminta perubahan state lewat perintah <code>terraform state</code>.</li>
<li><b>Jangan di-commit.</b> Menurut dokumentasi, state dan berkas rencana bisa berisi nilai rahasia, misalnya kata sandi awal database atau token API, dan state lokal disimpan sebagai teks biasa.</li>
<li><b>Jangan hilang.</b> Tanpa state, Terraform tidak tahu objek mana yang miliknya.</li></ul>
<p>Panduan gaya resmi menyebut yang tidak boleh di-commit: <code>terraform.tfstate</code> beserta cadangannya (<code>terraform.tfstate.*</code>), folder <code>.terraform</code>, berkas rencana hasil <code>plan -out</code>, dan berkas <code>.tfvars</code> yang berisi rahasia. Yang wajib di-commit: <code>.terraform.lock.hcl</code>.</p>`,
      examples: [
        { lang: "file", filename: ".gitignore", code: `# folder unduhan provider dan modul
.terraform/

# state dan cadangannya
*.tfstate
*.tfstate.*

# rencana tersimpan dan hasil JSON-nya
tfplan
plan.json

# nilai variable yang berisi rahasia
rahasia.tfvars`, note: "Ini isi berkas <code>.gitignore</code> di folder proyek Terraform. <code>.terraform.lock.hcl</code> sengaja tidak tercantum, karena harus ikut di-commit." },
      ],
    },
    {
      title: "Remote backend untuk kerja tim",
      html: `<p>Dengan state lokal, setiap anggota tim harus memegang state terbaru, dan tidak boleh ada dua orang yang menjalankan Terraform bersamaan. Jalan keluarnya <b>remote backend</b>: state disimpan di satu tempat bersama. Dokumentasi Terraform menyebut contoh tempatnya antara lain Amazon S3, Azure Blob Storage, Google Cloud Storage, dan HCP Terraform (layanan daring milik HashiCorp).</p>
<p>Backend yang lengkap mendukung <b>state locking</b> (penguncian state): selama satu orang menjalankan Terraform, orang lain tidak bisa menulis state yang sama. Backend <code>azurerm</code> mendukung penguncian memakai kemampuan bawaan Azure Blob Storage. Di backend <code>s3</code>, penguncian dinyalakan dengan <code>use_lockfile = true</code>; cara lama dengan tabel DynamoDB (database NoSQL di AWS) sudah ditandai usang.</p>
<p>Blok <code>backend</code> ditulis di dalam blok <code>terraform</code>, dan hanya boleh ada satu. Tanpa blok ini, Terraform memakai backend <code>local</code>, yaitu berkas di laptop. Blok <code>backend</code> tidak boleh memakai variable atau locals. Kata sandi atau kunci akses juga jangan ditulis di sini: dokumentasi memperingatkan bahwa nilai yang ditulis langsung ikut tersimpan di folder <code>.terraform</code> dan berkas rencana, dan menyarankan variabel lingkungan. Untuk Azure, dokumentasi backend <code>azurerm</code> menyarankan masuk dengan Microsoft Entra ID atau OpenID Connect (standar masuk memakai identitas dari layanan lain), bukan kunci akses akun penyimpanan.</p>`,
      examples: [
        { lang: "file", filename: "backend.tf", code: `terraform {
  backend "azurerm" {
    resource_group_name  = "rg-tokokita-tfstate"
    storage_account_name = "tokokitatfstate"
    container_name       = "tfstate"
    key                  = "data-platform.terraform.tfstate"
  }
}`, note: "Hanya dibaca, tidak dijalankan di bab ini. State proyek disimpan sebagai objek bernama <code>data-platform.terraform.tfstate</code> di container <code>tfstate</code>. Akun penyimpanan untuk state biasanya dibuat terpisah dari infrastruktur yang dikelolanya. Padanan AWS: <code>backend \"s3\"</code> dengan <code>bucket</code>, <code>key</code>, dan <code>region</code>." },
      ],
    },
    {
      title: "Rahasia tidak ditulis di berkas",
      html: `<p>Berkas <code>.tf</code> masuk Git, jadi kata sandi tidak boleh ditulis di sana. Pola yang dipakai: deklarasikan <code>variable</code> tanpa default dengan <code>sensitive = true</code>, lalu isi nilainya dari variabel lingkungan <code>TF_VAR_nama</code> di jendela PowerShell.</p>
<p>Perhatikan batasnya. Menurut dokumentasi, <code>sensitive = true</code> hanya menyembunyikan nilai di keluaran perintah. Nilainya <b>tetap tersimpan di state</b>, dan berkas rencana menyimpannya sebagai teks biasa. <code>terraform show -json</code> juga menampilkan nilai sensitif apa adanya. Karena itu state disimpan di backend yang aksesnya dibatasi. Di Azure, kata sandi sungguhan biasanya disimpan di Key Vault (bab cloud).</p>`,
      examples: [],
    },
    {
      title: "Praktik: PostgreSQL di Docker lewat Terraform",
      html: `<p>Provider <code>kreuzwerker/docker</code> mengelola image dan container Docker, jadi kamu bisa berlatih membuat database tanpa akun cloud. Pastikan Docker Desktop dari bab Docker sudah berjalan. Menurut dokumentasi provider ini, di Windows ia otomatis menyambung ke Docker lewat <code>npipe:////./pipe/docker_engine</code>, sehingga blok <code>provider</code> boleh kosong.</p>
<ul><li><code>docker_image</code>: image yang diunduh. <code>keep_locally = true</code> berarti image tidak dihapus saat <code>destroy</code>.</li>
<li><code>docker_container</code>: wajib punya <code>name</code> dan <code>image</code>. Di sini <code>image</code> diambil dari atribut <code>image_id</code> resource image, sehingga Terraform tahu image harus ada lebih dulu. <code>env</code> berisi teks berbentuk <code>KUNCI=NILAI</code>. Blok <code>ports</code> sama dengan <code>-p 5433:5432</code>: <code>internal</code> port di dalam container, <code>external</code> port di laptop. Port 5433 dipakai supaya tidak bentrok dengan container <code>latihan-pg</code> dari bab Docker.</li></ul>
<p>Container ini tidak memakai volume, jadi datanya hilang saat <code>destroy</code>. Untuk latihan itu tidak masalah.</p>`,
      examples: [
        { lang: "file", filename: "main.tf", code: MAIN_DOCKER, note: "Simpan di folder baru <code>latihan-terraform-pg</code>, terpisah dari latihan sebelumnya. Versi provider terbaru di registry saat bab ini ditulis adalah 4.7.0. Kata sandi tidak tertulis di berkas ini." },
        { lang: "shell", code: `cd $HOME\\latihan-terraform-pg
$env:TF_VAR_pg_password = "latihan123"
terraform init
terraform apply
docker exec tf-pg psql -U postgres -c "select version()"`, note: "<code>TF_VAR_pg_password</code> mengisi variable <code>pg_password</code> untuk jendela PowerShell ini saja. Di rencana, nilainya tampil sebagai <code>(sensitive value)</code>. Tunggu beberapa detik sesudah <code>apply</code> sebelum <code>docker exec</code>, karena PostgreSQL perlu waktu untuk menyiapkan database." },
      ],
    },
    {
      title: "Contoh Azure: akun penyimpanan untuk data lake",
      html: `<p>Di pekerjaan, provider yang dipakai adalah provider cloud. Contoh di bawah membuat resource group dan akun penyimpanan dengan <b>hierarchical namespace</b> (bab cloud), sehingga akun itu menjadi Azure Data Lake Storage. Contoh ini hanya untuk dibaca; menjalankannya butuh langganan Azure dan bisa menimbulkan biaya.</p>
<p>Argumen yang dicek di dokumentasi provider <code>hashicorp/azurerm</code>: <code>name</code> hanya boleh huruf kecil dan angka, dan harus unik di seluruh Azure; <code>account_tier</code> <code>Standard</code> atau <code>Premium</code>; <code>account_replication_type</code> salah satu dari <code>LRS</code>, <code>GRS</code>, <code>RAGRS</code>, <code>ZRS</code>, <code>GZRS</code>, <code>RAGZRS</code>; <code>is_hns_enabled = true</code> menyalakan hierarchical namespace. Mengubah <code>is_hns_enabled</code> setelah akun dibuat memaksa akun dibuat ulang. Blok <code>provider "azurerm"</code> wajib berisi <code>features {}</code>, dan ID langganan diambil dari variabel lingkungan <code>ARM_SUBSCRIPTION_ID</code> atau dari Azure CLI (program baris perintah <code>az</code> untuk Azure).</p>
<p>Microsoft Fabric juga punya provider di Terraform Registry: <code>microsoft/fabric</code>, dengan kode sumber di repo GitHub milik Microsoft. Salah satu resource-nya <code>fabric_lakehouse</code>, dengan argumen <code>display_name</code> dan <code>workspace_id</code>.</p>`,
      examples: [
        { lang: "file", filename: "main.tf", code: `terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 5.0"
    }
  }
}

provider "azurerm" {
  features {}
}

resource "azurerm_resource_group" "data" {
  name     = "rg-tokokita-data"
  location = "West Europe"
}

resource "azurerm_storage_account" "lake" {
  name                     = "tokokitalake"
  resource_group_name      = azurerm_resource_group.data.name
  location                 = azurerm_resource_group.data.location
  account_tier             = "Standard"
  account_replication_type = "LRS"
  account_kind             = "StorageV2"
  is_hns_enabled           = true

  tags = {
    tim = "data"
  }
}`, note: "Hanya dibaca. Nama akun <code>tokokitalake</code> contoh saja; karena harus unik di seluruh Azure, nama ini mungkin sudah dipakai orang lain. <code>location</code> mengikuti contoh di dokumentasi provider. <code>tags</code> adalah label bebas berbentuk pasangan kunci dan nilai." },
      ],
    },
    {
      title: "Modul",
      html: `<p><b>Modul</b> adalah kumpulan resource yang dikelola bersama, berupa satu folder berisi berkas <code>.tf</code>. Folder tempat kamu menjalankan Terraform adalah <i>root module</i>. Modul yang dipanggil dari blok <code>module</code> disebut <i>child module</i>. Modul dipakai untuk pola yang berulang: satu modul "data lake" yang berisi akun penyimpanan dan pengaturannya bisa dipanggil sekali untuk lingkungan uji dan sekali untuk produksi, dengan nilai masukan berbeda.</p>
<p>Blok <code>module</code> punya <code>source</code> (folder lokal, Terraform Registry, atau repo Git), <code>version</code> untuk modul dari registry, dan argumen yang menjadi nilai variable modul. Output modul dibaca dengan <code>module.nama_modul.nama_output</code>. Setelah menambah modul atau mengganti <code>source</code>-nya, jalankan <code>terraform init</code> lagi.</p>`,
      examples: [
        { lang: "file", filename: "main.tf", code: `module "lake_uji" {
  source    = "./modules/data_lake"
  nama_akun = "tokokitalakeuji"
}

module "lake_produksi" {
  source    = "./modules/data_lake"
  nama_akun = "tokokitalakeprod"
}

output "akun_uji" {
  value = module.lake_uji.nama_akun
}`, note: "Hanya dibaca. Folder <code>modules/data_lake</code> diandaikan berisi resource akun penyimpanan, <code>variable \"nama_akun\"</code>, dan <code>output \"nama_akun\"</code>. Kode modul ditulis sekali dan dipakai dua kali." },
      ],
    },
    {
      title: "Membaca rencana sebagai JSON",
      html: `<p>Di pipeline CI (bab GitHub Actions), rencana sering diperiksa otomatis sebelum <code>apply</code>, misalnya untuk menghentikan proses kalau ada resource yang akan dihapus. Caranya: simpan rencana dengan <code>terraform plan -out=tfplan</code>, lalu ubah menjadi JSON dengan <code>terraform show -json tfplan</code>.</p>
<p>Menurut halaman <i>JSON Output Format</i>, JSON rencana punya kunci <code>resource_changes</code>: list berisi satu objek per resource, dengan <code>address</code>, <code>type</code>, <code>name</code>, dan <code>change</code>. <code>change.actions</code> berisi salah satu dari: <code>["no-op"]</code> (tidak berubah), <code>["create"]</code>, <code>["read"]</code>, <code>["update"]</code>, <code>["delete", "create"]</code> atau <code>["create", "delete"]</code> (diganti), dan <code>["delete"]</code>. Dokumentasi sengaja menulis penggantian sebagai dua aksi, supaya cukup memeriksa apakah <code>"delete"</code> ada di list untuk menemukan semua penghapusan.</p>
<p>Di Windows PowerShell 5.1, operator <code>&gt;</code> menulis berkas sebagai UTF-16LE, yang tidak terbaca sebagai UTF-8. Pakai <code>Out-File -Encoding utf8</code>, yang di PowerShell 5.1 menulis UTF-8 dengan BOM, lalu buka di Python dengan <code>encoding="utf-8-sig"</code> (bab Berkas).</p>`,
      examples: [
        { lang: "py", code: `import json

rencana = {
    "format_version": "1.0",
    "resource_changes": [
        {"address": "local_file.halo", "mode": "managed", "type": "local_file", "name": "halo",
         "change": {"actions": ["create"], "before": None,
                    "after": {"filename": "./keluaran/halo.txt", "content": "Halo dari Terraform untuk TokoKita"}}},
    ],
}
with open("/kerja/plan.json", "w", encoding="utf-8") as f:
    json.dump(rencana, f)

with open("/kerja/plan.json", encoding="utf-8-sig") as f:
    plan = json.load(f)

for rc in plan["resource_changes"]:
    print(rc["address"], rc["change"]["actions"])
dibuat = [rc["address"] for rc in plan["resource_changes"] if "create" in rc["change"]["actions"]]
print("akan dibuat:", len(dibuat))`, note: "Rencana ini tiruan yang meniru bentuk keluaran <code>terraform show -json</code> untuk latihan <code>local_file.halo</code>, dipangkas ke kunci yang dipakai. <code>before</code> bernilai None karena resource belum ada. <code>utf-8-sig</code> tetap bisa membaca berkas UTF-8 tanpa BOM." },
        { lang: "file", filename: "hitung_plan.py", code: `import json

with open("plan.json", encoding="utf-8-sig") as f:
    plan = json.load(f)

for rc in plan["resource_changes"]:
    print(rc["address"], rc["change"]["actions"])
dibuat = [rc["address"] for rc in plan["resource_changes"] if "create" in rc["change"]["actions"]]
print("akan dibuat:", len(dibuat))`, note: "Versi laptop: simpan di folder <code>latihan-terraform</code>, lalu jalankan setelah membuat <code>plan.json</code> (lihat soal)." },
      ],
    },
  ],
  tsql: [],
  summary: [
    "Infrastructure as code: infrastruktur ditulis di berkas teks, disimpan di Git, ditinjau lewat pull request, dan dibuat oleh alat, bukan diklik manual.",
    "Terraform memakai provider dari Terraform Registry. Terraform 1.6.0 ke atas berlisensi BUSL 1.1; OpenTofu adalah fork berlisensi MPL 2.0 di bawah Linux Foundation.",
    "Di Windows, pasang dari zip resmi, tambahkan foldernya ke PATH, lalu periksa dengan <code>terraform version</code>.",
    "Blok utama: <code>terraform</code> + <code>required_providers</code>, <code>provider</code>, <code>resource</code> (alamat <code>jenis.nama</code>), <code>variable</code> (<code>var.x</code>), <code>locals</code> (<code>local.x</code>), <code>output</code>.",
    "Alur: <code>init</code> (unduh provider, buat <code>.terraform.lock.hcl</code>), <code>plan</code> (hanya melihat), <code>apply</code> (minta <code>yes</code>), <code>destroy</code>. Baca rencana, terutama kata replaced.",
    "<code>terraform.tfstate</code> mencatat objek nyata dan bisa berisi rahasia dalam teks biasa: jangan di-commit, jangan diedit tangan. Tim memakai remote backend dengan penguncian.",
    "Rahasia diisi lewat <code>TF_VAR_...</code> dan variable <code>sensitive</code>; nilainya tetap masuk state, jadi akses state harus dibatasi.",
    "<code>terraform show -json</code> memberi <code>resource_changes[].change.actions</code> yang bisa diperiksa otomatis, misalnya mencari <code>\"delete\"</code> sebelum <code>apply</code>.",
  ],
  drills: [
    {
      id: "adv-03-01", kind: "paste",
      prompt: "Setelah memasang Terraform dan menambahkan foldernya ke PATH, buka jendela PowerShell baru. Jalankan perintah di bawah dan tempel keluarannya.",
      command: "terraform version",
      expect: String.raw`^Terraform v\d+\.\d+\.\d+[\s\S]*^on windows_\w+`,
      sampleOutput: "Terraform v1.17.2\non windows_amd64",
      why: "Baris pertama adalah versi Terraform, baris kedua sistem operasi dan arsitekturnya. Keduanya membuktikan PowerShell menemukan terraform.exe di PATH.",
      hint: "Kalau muncul pesan bahwa terraform tidak dikenali, periksa bahwa folder yang ditambahkan ke PATH adalah folder yang berisi terraform.exe, lalu buka jendela PowerShell baru.",
    },
    {
      id: "adv-03-02", kind: "paste",
      prompt: "Buat folder <code>$HOME\\latihan-terraform</code> berisi <code>main.tf</code> dari bagian bahasa konfigurasi. Dari folder itu, jalankan perintah di bawah dan tempel keluarannya.",
      command: "cd $HOME\\latihan-terraform\nterraform init",
      expect: String.raw`(?=[\s\S]*hashicorp/local)(?=[\s\S]*Terraform has been successfully initialized)`,
      sampleOutput: `Initializing the backend...
Initializing provider plugins...
- Finding hashicorp/local versions matching "~> 2.9"...
- Installing hashicorp/local v2.9.1...
- Installed hashicorp/local v2.9.1 (signed by HashiCorp)
Terraform has created a lock file .terraform.lock.hcl to record the provider
selections it made above. Include this file in your version control repository
so that Terraform can guarantee to make the same selections by default when
you run "terraform init" in the future.

Terraform has been successfully initialized!`,
      why: "init mengunduh provider hashicorp/local ke folder .terraform dan mencatat versinya di .terraform.lock.hcl. Kalimat Terraform has been successfully initialized! menandakan folder siap untuk plan.",
      hint: "Kalau muncul error tentang berkas konfigurasi, pastikan nama berkasnya main.tf (bukan main.tf.txt) dan kamu menjalankan perintah dari folder yang berisi berkas itu.",
    },
    {
      id: "adv-03-03", kind: "paste",
      prompt: "Masih di folder yang sama, lihat rencananya. Tempel keluarannya.",
      command: "terraform plan",
      expect: String.raw`(?=[\s\S]*local_file\.halo)(?=[\s\S]*Plan: 1 to add, 0 to change, 0 to destroy)`,
      sampleOutput: `Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  + create

Terraform will perform the following actions:

  # local_file.halo will be created
  + resource "local_file" "halo" {
      + content              = "Halo dari Terraform untuk TokoKita"
      + directory_permission = "0777"
      + file_permission      = "0777"
      + filename             = "./keluaran/halo.txt"
      + id                   = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + alamat_berkas = "./keluaran/halo.txt"`,
      why: "Belum ada state, jadi semua resource di konfigurasi harus dibuat: satu local_file. Nilai yang baru diketahui setelah dibuat, seperti id, ditulis (known after apply). Folder keluaran belum dibuat karena plan tidak mengubah apa pun.",
      hint: "Kalau plan meminta init, jalankan terraform init dulu di folder yang sama.",
    },
    {
      id: "adv-03-04", kind: "paste",
      prompt: "Jalankan <code>apply</code>, ketik <code>yes</code> saat ditanya, lalu tampilkan isi berkas yang dibuat. Tempel seluruh keluarannya.",
      command: "terraform apply\nGet-Content keluaran\\halo.txt",
      expect: String.raw`(?=[\s\S]*Apply complete! Resources: 1 added, 0 changed, 0 destroyed)(?=[\s\S]*alamat_berkas = ".*halo\.txt")(?=[\s\S]*^Halo dari Terraform untuk TokoKita\s*$)`,
      sampleOutput: `Terraform will perform the following actions:

  # local_file.halo will be created
  + resource "local_file" "halo" {
      + content              = "Halo dari Terraform untuk TokoKita"
      + filename             = "./keluaran/halo.txt"
      + id                   = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.

Do you want to perform these actions?
  Terraform will perform the actions described above.
  Only 'yes' will be accepted to approve.

  Enter a value: yes

local_file.halo: Creating...
local_file.halo: Creation complete after 0s [id=4f6c1b2e9a7d3c8b5e0f1a2b3c4d5e6f7a8b9c0d]

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.

Outputs:

alamat_berkas = "./keluaran/halo.txt"
Halo dari Terraform untuk TokoKita`,
      why: "apply membuat rencana lagi, menunggu yes, lalu membuat berkas. Output alamat_berkas ditampilkan di akhir, dan Get-Content membuktikan berkasnya benar-benar ada dengan isi dari variable nama_toko. Sekarang ada terraform.tfstate di folder itu.",
      hint: "Jawaban selain yes (misalnya y) membatalkan apply. Jalankan lagi dan ketik yes lengkap.",
    },
    {
      id: "adv-03-05", kind: "paste",
      prompt: "Lihat isi state dan output tanpa mengubah apa pun. Tempel keluarannya.",
      command: "terraform state list\nterraform output",
      expect: String.raw`(?=[\s\S]*^local_file\.halo\s*$)(?=[\s\S]*^alamat_berkas = ".*halo\.txt"\s*$)`,
      sampleOutput: `local_file.halo
alamat_berkas = "./keluaran/halo.txt"`,
      why: "terraform state list menampilkan alamat resource yang tercatat di terraform.tfstate. terraform output membaca nilai output dari state yang sama. Keduanya tidak menghubungi provider dan tidak mengubah apa pun.",
      hint: "Kalau state list kosong, apply di soal sebelumnya belum berhasil atau kamu berada di folder lain.",
    },
    {
      id: "adv-03-06", kind: "paste",
      prompt: "Ganti nilai variable dari perintah, simpan rencananya, ubah menjadi JSON, lalu baca dengan <code>hitung_plan.py</code> (simpan dulu berkasnya dari bagian terakhir). Tempel seluruh keluarannya.",
      command: `terraform plan -var="nama_toko=Toko Maju" -out=tfplan
terraform show -json tfplan | Out-File -Encoding utf8 plan.json
python hitung_plan.py`,
      expect: String.raw`(?=[\s\S]*local_file\.halo must be replaced)(?=[\s\S]*Plan: 1 to add, 0 to change, 1 to destroy)(?=[\s\S]*^local_file\.halo \['delete', 'create'\]\s*$)(?=[\s\S]*^akan dibuat: 1\s*$)`,
      sampleOutput: `local_file.halo: Refreshing state... [id=4f6c1b2e9a7d3c8b5e0f1a2b3c4d5e6f7a8b9c0d]

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
-/+ destroy and then create replacement

Terraform will perform the following actions:

  # local_file.halo must be replaced
-/+ resource "local_file" "halo" {
      ~ content              = "Halo dari Terraform untuk TokoKita" -> "Halo dari Terraform untuk Toko Maju" # forces replacement
      ~ id                   = "4f6c1b2e9a7d3c8b5e0f1a2b3c4d5e6f7a8b9c0d" -> (known after apply)
        # (4 unchanged attributes hidden)
    }

Plan: 1 to add, 0 to change, 1 to destroy.

Saved the plan to: tfplan

To perform exactly these actions, run the following command to apply:
    terraform apply "tfplan"
local_file.halo ['delete', 'create']
akan dibuat: 1`,
      why: "Isi local_file tidak bisa diubah di tempat, jadi berkasnya dihapus lalu dibuat ulang: 1 to add dan 1 to destroy. Di JSON, penggantian itu tertulis sebagai actions ['delete', 'create'], dan karena list itu berisi create, hitung_plan.py menghitungnya sebagai satu resource yang akan dibuat. Rencana belum dijalankan; tfplan dan plan.json termasuk berkas yang tidak boleh di-commit.",
      hint: "Kalau Python gagal membaca plan.json dengan error encoding, periksa bahwa kamu memakai Out-File -Encoding utf8, bukan operator >, dan membuka berkas dengan encoding=\"utf-8-sig\".",
    },
    {
      id: "adv-03-07", kind: "paste",
      prompt: "Pastikan Docker Desktop berjalan. Buat folder <code>$HOME\\latihan-terraform-pg</code> berisi <code>main.tf</code> dari bagian praktik PostgreSQL. Dari folder itu, jalankan perintah di bawah (ketik <code>yes</code> saat ditanya; tunggu beberapa detik sebelum baris terakhir), lalu tempel keluarannya.",
      command: `cd $HOME\\latihan-terraform-pg
$env:TF_VAR_pg_password = "latihan123"
terraform init
terraform apply
docker exec tf-pg psql -U postgres -c "select version()"`,
      expect: String.raw`(?=[\s\S]*Apply complete! Resources: 2 added)(?=[\s\S]*PostgreSQL 18\.\d+)`,
      sampleOutput: `Terraform has been successfully initialized!

Plan: 2 to add, 0 to change, 0 to destroy.

Do you want to perform these actions?
  Terraform will perform the actions described above.
  Only 'yes' will be accepted to approve.

  Enter a value: yes

docker_image.postgres: Creating...
docker_image.postgres: Creation complete after 9s [id=sha256:3c1f0e6b8d2a...postgres:18.7]
docker_container.postgres: Creating...
docker_container.postgres: Creation complete after 1s [id=9e8d7c6b5a4f...]

Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
                                                   version
-------------------------------------------------------------------------------------------------------------
 PostgreSQL 18.7 (Debian 18.7-1.pgdg13+1) on x86_64-pc-linux-gnu, compiled by gcc (Debian 14.2.0-19) 14.2.0, 64-bit
(1 row)`,
      why: "Terraform membuat image dulu, baru container, karena container memakai docker_image.postgres.image_id. Kata sandi berasal dari TF_VAR_pg_password, bukan dari main.tf. Hasil select version() membuktikan PostgreSQL 18 di container tf-pg berjalan.",
      hint: "Kalau apply gagal menyambung ke Docker, buka Docker Desktop dan tunggu sampai siap. Kalau docker exec menolak sambungan, tunggu beberapa detik lalu ulangi baris terakhir saja.",
    },
    {
      id: "adv-03-08", kind: "paste",
      prompt: "Bersihkan latihan PostgreSQL. Dari jendela PowerShell yang sama (supaya <code>TF_VAR_pg_password</code> masih ada), jalankan perintah di bawah, ketik <code>yes</code>, lalu tempel keluarannya.",
      command: "terraform destroy",
      expect: String.raw`(?=[\s\S]*Plan: 0 to add, 0 to change, 2 to destroy)(?=[\s\S]*Destroy complete! Resources: 2 destroyed)`,
      sampleOutput: `Plan: 0 to add, 0 to change, 2 to destroy.

Do you really want to destroy all resources?
  Terraform will destroy all your managed infrastructure, as shown above.
  There is no undo. Only 'yes' will be accepted to confirm.

  Enter a value: yes

docker_container.postgres: Destroying... [id=9e8d7c6b5a4f...]
docker_container.postgres: Destruction complete after 1s
docker_image.postgres: Destroying... [id=sha256:3c1f0e6b8d2a...postgres:18.7]
docker_image.postgres: Destruction complete after 0s

Destroy complete! Resources: 2 destroyed.`,
      why: "destroy menghapus kedua resource dalam urutan terbalik: container dulu, baru image. Karena keep_locally = true, image postgres:18.7 dihapus dari state Terraform tetapi tetap ada di Docker, sehingga tidak perlu diunduh ulang.",
      hint: "Kalau Terraform menanyakan nilai pg_password, kamu memakai jendela PowerShell baru. Atur lagi $env:TF_VAR_pg_password, lalu ulangi.",
    },
    {
      id: "adv-03-09", kind: "choice",
      prompt: "Folder proyek Terraform berisi berkas-berkas di bawah. Mana yang <b>tidak boleh</b> di-commit ke Git?",
      options: ["<code>main.tf</code>", "<code>.terraform.lock.hcl</code>", "<code>terraform.tfstate</code>", "<code>variables.tf</code>"],
      answer: 2,
      why: "terraform.tfstate mencatat nilai atribut semua resource, termasuk rahasia, dalam teks biasa. Berkas .tf adalah kode yang memang ditinjau lewat Git, dan dokumentasi meminta .terraform.lock.hcl di-commit supaya semua orang memakai versi provider yang sama.",
      hint: "Berkas mana yang bisa berisi kata sandi dalam teks biasa?",
    },
    {
      id: "adv-03-10", kind: "choice",
      prompt: "Apa yang terjadi pada infrastruktur nyata saat kamu menjalankan <code>terraform plan</code>?",
      options: [
        "Semua perubahan langsung dibuat, lalu rencananya ditampilkan",
        "Tidak ada yang berubah; Terraform hanya menampilkan perubahan yang akan dilakukan",
        "Terraform menghapus resource yang tidak ada di konfigurasi",
        "Terraform mengunduh provider dan membuat .terraform.lock.hcl",
      ],
      answer: 1,
      why: "plan hanya membandingkan konfigurasi dengan state dan objek nyata, lalu menampilkan rencana. Perubahan baru terjadi saat apply. Mengunduh provider adalah tugas init.",
      hint: "Perintah mana yang meminta jawaban yes?",
    },
    {
      id: "adv-03-11", kind: "choice",
      prompt: "Variable <code>pg_password</code> diberi <code>sensitive = true</code> dan nilainya diisi lewat <code>TF_VAR_pg_password</code>. Mana pernyataan yang benar?",
      options: [
        "Nilainya tidak pernah disimpan di mana pun",
        "Nilainya disembunyikan di keluaran perintah, tetapi tetap tersimpan di state dan berkas rencana",
        "Nilainya dienkripsi otomatis di terraform.tfstate",
        "Terraform menolak menjalankan apply kalau ada variable sensitive",
      ],
      answer: 1,
      why: "Menurut dokumentasi, sensitive hanya mencegah nilai tampil di keluaran perintah. Nilainya tetap tersimpan di state, dan berkas rencana menyimpannya sebagai teks biasa. Karena itu state disimpan di backend yang aksesnya dibatasi.",
      hint: "Ingat apa yang tertulis di rencana: (sensitive value). Lalu pikirkan apa yang dicatat state setelah container dibuat.",
    },
    {
      id: "adv-03-12", kind: "choice",
      prompt: "Kamu ingin membuat output berisi nama berkas dari resource <code>resource \"local_file\" \"halo\"</code>. Mana penulisan <code>value</code> yang benar?",
      options: ["<code>value = var.halo.filename</code>", "<code>value = local.halo.filename</code>", "<code>value = local_file.halo.filename</code>", "<code>value = resource.halo</code>"],
      answer: 2,
      why: "Atribut resource dibaca dengan jenis.nama.atribut. var. dipakai untuk variable, local. untuk nilai di blok locals, dan module.nama.output untuk output modul.",
      hint: "Alamat resource terdiri dari dua label di blok resource-nya.",
    },
    {
      id: "adv-03-13", kind: "py",
      prompt: "Berkas <code>/kerja/plan.json</code> (sudah disiapkan) adalah rencana tiruan berbentuk keluaran <code>terraform show -json</code>. Baca dengan <code>json.load</code>, lalu cetak satu baris ringkasan seperti baris terakhir <code>terraform plan</code>: <code>Plan: A to add, B to change, C to destroy.</code> Aturannya: A = jumlah resource yang <code>actions</code>-nya berisi <code>\"create\"</code>, B = jumlah yang <code>actions</code>-nya persis <code>[\"update\"]</code>, C = jumlah yang <code>actions</code>-nya berisi <code>\"delete\"</code>.",
      setup: PLAN_TIRUAN,
      start: `import json

with open("/kerja/plan.json", encoding="utf-8-sig") as f:
    plan = json.load(f)

print(len(plan["resource_changes"]))`,
      solution: `import json

with open("/kerja/plan.json", encoding="utf-8-sig") as f:
    plan = json.load(f)

tambah = 0
ubah = 0
hapus = 0
for rc in plan["resource_changes"]:
    aksi = rc["change"]["actions"]
    if "create" in aksi:
        tambah = tambah + 1
    if aksi == ["update"]:
        ubah = ubah + 1
    if "delete" in aksi:
        hapus = hapus + 1
print(f"Plan: {tambah} to add, {ubah} to change, {hapus} to destroy.")`,
      why: "Hasilnya Plan: 3 to add, 1 to change, 2 to destroy. Ada 7 resource: 2 no-op tidak dihitung, local_file.readme dan local_file.konfigurasi dibuat, azurerm_storage_account.lake diubah, local_file.catatan_lama dihapus, dan docker_container.postgres diganti. Penggantian (['delete', 'create']) dihitung di add dan di destroy, sama seperti cara terraform plan menghitungnya.",
      hint: "Pakai dua if terpisah untuk create dan delete, bukan elif, karena satu penggantian harus masuk ke keduanya.",
    },
    {
      id: "adv-03-14", kind: "number",
      prompt: "Dari rencana tiruan yang sama di <code>/kerja/plan.json</code>, berapa resource yang <b>terdampak</b>, yaitu yang <code>actions</code>-nya bukan <code>[\"no-op\"]</code>?",
      setup: PLAN_TIRUAN,
      answerPy: `import json

with open("/kerja/plan.json", encoding="utf-8-sig") as f:
    plan = json.load(f)
print(len([rc for rc in plan["resource_changes"] if rc["change"]["actions"] != ["no-op"]]))`,
      why: "Dari 7 resource, 2 tidak berubah (azurerm_resource_group.data dan docker_image.postgres), jadi 5 terdampak. Resource no-op tetap muncul di resource_changes, jadi jumlah isi list itu bukan jumlah perubahan.",
      hint: "Hitung isi resource_changes yang actions-nya tidak sama dengan [\"no-op\"].",
    },
    {
      id: "adv-03-15", kind: "py", level: "wawancara",
      prompt: "Pertanyaan wawancara: \"Bagaimana kamu mencegah pipeline CI menghapus resource tanpa sengaja?\" Tulis pemeriksaan untuk <code>/kerja/plan.json</code> (rencana tiruan yang sama). Kalau ada resource yang <code>actions</code>-nya berisi <code>\"delete\"</code>, cetak <code>BERHENTI: N resource akan dihapus atau diganti</code>, lalu alamat (<code>address</code>) setiap resource itu satu per baris, urut abjad. Kalau tidak ada, cetak <code>AMAN</code>.",
      setup: PLAN_TIRUAN,
      start: `import json

with open("/kerja/plan.json", encoding="utf-8-sig") as f:
    plan = json.load(f)

hapus = [rc["address"] for rc in plan["resource_changes"] if rc["change"]["actions"] == ["delete"]]
if hapus:
    print(f"BERHENTI: {len(hapus)} resource akan dihapus atau diganti")
    for alamat in sorted(hapus):
        print(alamat)
else:
    print("AMAN")`,
      solution: `import json

with open("/kerja/plan.json", encoding="utf-8-sig") as f:
    plan = json.load(f)

hapus = [rc["address"] for rc in plan["resource_changes"] if "delete" in rc["change"]["actions"]]
if hapus:
    print(f"BERHENTI: {len(hapus)} resource akan dihapus atau diganti")
    for alamat in sorted(hapus):
        print(alamat)
else:
    print("AMAN")`,
      why: "Kode awal hanya menangkap ['delete'] dan melewatkan penggantian ['delete', 'create'], padahal penggantian container atau database juga membuang objek lamanya beserta datanya. Dokumentasi format JSON sengaja menulis penggantian sebagai dua aksi supaya pemeriksaan \"delete ada di list\" menangkap semuanya. Hasilnya BERHENTI: 2 resource akan dihapus atau diganti, lalu docker_container.postgres dan local_file.catatan_lama. Di CI sungguhan, skrip ini diakhiri sys.exit(1) supaya langkah apply tidak dijalankan, dan perubahan seperti ini harus disetujui manusia.",
      hint: "Jalankan kode awal dan bandingkan dengan isi rencana: resource mana yang terlewat? Ganti pembandingan == dengan operator in.",
    },
    {
      id: "adv-03-16", kind: "explain",
      prompt: "Rekanmu membuat akun penyimpanan dan hak akses untuk data lake dengan mengeklik portal Azure, dan bilang \"lebih cepat begini\". Jelaskan dengan kalimatmu sendiri apa untungnya menulisnya dengan Terraform.",
      model: "Mengeklik memang cepat untuk sekali buat, tetapi pengaturannya hanya ada di ingatan orang yang mengeklik. Dengan Terraform, infrastruktur ditulis di berkas yang disimpan di Git, jadi setiap perubahan terlihat di commit dan bisa ditinjau lewat pull request sebelum dijalankan. Berkas yang sama bisa dipakai untuk membuat lingkungan uji dan produksi yang sama persis, atau membuat ulang semuanya kalau terhapus. terraform plan juga menunjukkan apa yang akan berubah sebelum ada yang berubah, sehingga kesalahan seperti penghapusan tanpa sengaja tertangkap lebih awal.",
      hint: "Pikirkan tiga hal: mengulang, meninjau, dan tahu apa yang akan berubah sebelum terjadi.",
    },
    {
      id: "adv-03-17", kind: "explain", level: "wawancara",
      prompt: "Pertanyaan wawancara: \"Tim kami berempat. Selama ini masing-masing menjalankan Terraform dari laptop dengan state lokal, dan sekarang state di laptop mereka saling berbeda. Apa yang salah, dan bagaimana kamu membenahinya?\"",
      model: "State lokal hanya ada di satu laptop, jadi setiap orang punya catatan berbeda tentang infrastruktur yang sama, dan dua orang bisa menjalankan apply bersamaan lalu saling menimpa. Saya memindahkan state ke remote backend, misalnya backend azurerm di Azure Blob Storage atau s3 dengan use_lockfile, supaya hanya ada satu state bersama dan state dikunci selama seseorang menjalankan Terraform. Akses ke tempat state dibatasi karena state bisa berisi rahasia, dan terraform.tfstate dimasukkan ke .gitignore. Kredensial backend tidak ditulis di blok backend, tetapi diambil dari variabel lingkungan atau login Entra ID. Sesudah itu saya sarankan apply hanya dijalankan dari pipeline CI setelah rencananya ditinjau di pull request, bukan dari laptop masing-masing.",
      hint: "Ada dua masalah: state tidak sama di setiap laptop, dan tidak ada yang mencegah dua apply bersamaan.",
    },
  ],
};
