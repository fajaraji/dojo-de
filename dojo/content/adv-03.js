// Bagian 7, bab 3: Infrastructure as Code dengan Terraform. Kasusnya server database latihan yang harus dibuat ulang.
// Fakta Terraform berasal dari versi sebelumnya; daftar klaim dan URL: docs/riset/2026-11-27-sumber-adv-03.md.
// Keluaran perintah diambil dari sampleOutput soal. Rencana JSON di contoh Python adalah tiruan.
import { drills } from "./soal/adv-03.js";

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
  topik: "infrastructure as code, Terraform, provider, plan, apply, state, remote backend, modul",
  lead: "Server database latihan tim hilang, dan tidak ada yang ingat pengaturannya. Di bab ini kamu menulis pengaturan itu di berkas, sehingga server yang sama bisa dibuat ulang kapan saja.",
  minutes: 140,
  goals: [
    "Menjelaskan apa itu infrastructure as code dan kenapa lebih baik daripada mengeklik portal cloud.",
    "Memasang Terraform di Windows dari unduhan resmi dan memeriksanya dengan <code>terraform version</code>.",
    "Membaca dan menulis konfigurasi dasar: blok <code>terraform</code> dengan <code>required_providers</code>, <code>provider</code>, <code>resource</code>, <code>variable</code>, <code>locals</code>, dan <code>output</code>.",
    "Menjalankan alur <code>init</code>, <code>plan</code>, <code>apply</code>, dan <code>destroy</code> dengan provider lokal tanpa akun cloud, termasuk membuat container PostgreSQL.",
    "Menjelaskan isi state, kenapa <code>terraform.tfstate</code> tidak di-commit, dan gunanya remote backend.",
    "Memakai data source, count, dan for_each, mengimpor objek yang sudah ada, menangani drift, serta membaca Bicep yang setara.",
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
    { term: "data source", def: "Blok data di Terraform yang hanya membaca objek yang sudah ada, tanpa membuat, mengubah, atau menghapusnya." },
    { term: "drift", def: "Selisih antara keadaan nyata infrastruktur dan catatan atau berkas Terraform, biasanya karena ada yang mengubahnya di luar Terraform." },
    { term: "bicep", def: "Bahasa infrastructure as code buatan Microsoft untuk Azure, yang diterjemahkan menjadi ARM template." },
  ],
  introduces: [],
  sections: [
    {
      title: "Server latihan hilang. Dulu pengaturannya apa?",
      isi: [
        `<blockquote class="tiket" lang="en"><b>Data lead, chat</b><p>The practice database is gone and nobody remembers how it was set up. I want us to be able to rebuild it from the repo.</p></blockquote>
<p>Kata penentunya <i>rebuild it from the repo</i>: server itu harus bisa dibangun ulang dari isi repositori Git. Dulu seseorang menyalakannya dengan perintah yang diketik langsung di laptopnya, dan tidak menyimpannya di mana pun. Sekarang kamu harus mengingat hal-hal seperti ini:</p>
<div class="tw"><table class="t"><tr><th>Pengaturan</th><th>Di server latihan</th></tr>
<tr><td>Nama</td><td><code>tf-pg</code></td></tr>
<tr><td>Image database</td><td><code>postgres:18.7</code></td></tr>
<tr><td>Port di laptop</td><td>5433</td></tr>
<tr><td>Kata sandi</td><td>tidak boleh ditulis di repo</td></tr></table></div>
<p>Empat baris masih bisa diingat. Infrastruktur sungguhan punya jauh lebih banyak: penyimpanan untuk data lake, database, hak akses. Di cloud, pengaturan seperti itu biasanya diklik di portal. Lingkungan uji dan produksi lalu pelan-pelan berbeda, dan membuat ulang setelah terhapus butuh berhari-hari.</p>
<p>Jalan keluarnya <b>infrastructure as code</b> (IaC, infrastruktur sebagai kode): tulis infrastruktur di berkas teks, lalu biarkan sebuah alat yang membuatnya.</p>
<ul><li><b>Bisa diulang.</b> Berkas yang sama menghasilkan infrastruktur yang sama.</li>
<li><b>Bisa ditinjau.</b> Berkasnya disimpan di Git, jadi setiap perubahan lewat commit dan pull request, lengkap dengan alasan dan peninjaunya.</li>
<li><b>Tidak klik manual.</b> Yang dijalankan selalu isi berkas, bukan ingatan seseorang.</li></ul>
<p>Alat yang dipakai di bab ini <b>Terraform</b>, buatan HashiCorp. Konfigurasinya <i>declarative</i> (deklaratif): kamu menulis keadaan akhir yang diinginkan, dan Terraform menghitung sendiri langkah untuk mencapainya. Ia berbicara dengan setiap platform lewat API (antarmuka untuk program), memakai plugin yang disebut <b>provider</b>. Ada provider untuk Azure, AWS, Google Cloud, Docker, bahkan sistem berkas laptopmu. Provider diunduh dari <b>Terraform Registry</b> (<code>registry.terraform.io</code>), katalog publik provider dan modul.</p>
<details class="lanjut"><summary>Lisensinya dan OpenTofu</summary><p>Menurut berkas LICENSE resmi, Terraform 1.6.0 ke atas memakai <b>Business Source License 1.1</b> (BUSL), dengan pemberi lisensi IBM. Lisensi ini mengizinkan pemakaian di produksi, kecuali untuk menawarkan Terraform sebagai layanan atau produk yang bersaing dengan versi berbayar pemiliknya. Setiap versi berubah menjadi lisensi terbuka MPL 2.0 (Mozilla Public License 2.0) empat tahun setelah diterbitkan.</p>
<p><b>OpenTofu</b> adalah turunan (<i>fork</i>) Terraform di bawah Linux Foundation, berlisensi MPL 2.0. Menurut FAQ-nya, ia memakai provider Terraform yang sama dengan registry sendiri, dan bisa membaca state (catatan Terraform, dibahas di bab ini) dari Terraform sampai versi 1.5.x. Bahasa dan alur kerja di bab ini berlaku juga untuk OpenTofu.</p></details>`,
      ],
      cek: {
        q: "Rekanmu menulis semua pengaturan server di dokumen panduan, lengkap dengan tangkapan layar portal. Apa yang masih bisa salah?",
        opsi: [
          { t: "Server nyata bisa berbeda dari isi dokumen", benar: true, kenapa: "Tidak ada yang menjalankan dokumen itu. Satu pengaturan yang diubah di portal tanpa dicatat sudah membuatnya basi." },
          { t: "Dokumen tidak bisa disimpan di Git", kenapa: "Bisa. Persoalannya bukan tempat menyimpannya, melainkan isinya tidak pernah dijalankan." },
          { t: "Tidak ada, asalkan dokumennya rinci", kenapa: "Serinci apa pun, orang tetap harus mengeklik ulang satu per satu dan bisa melewatkan satu kotak." },
        ],
      },
      latihan: ["adv-03-16"],
    },
    {
      title: "Berkas pertama: apa isinya?",
      isi: [
        `<p>Sebelum membuat server, latihan dengan benda yang tidak bisa merusak apa pun: satu berkas teks di laptopmu. Pasang dulu Terraform. Halaman instal resminya untuk Windows hanya mencantumkan unduhan zip (386, AMD64, ARM64). <code>winget</code> tidak tercantum, dan paket Chocolatey tidak dikelola HashiCorp.</p>
<ol><li>Unduh zip AMD64 (laptop Intel atau AMD biasa). Saat bab ini ditulis, versi terbarunya 1.17.2.</li>
<li>Ekstrak ke satu folder dengan <code>Expand-Archive</code>, perintah PowerShell untuk membuka zip.</li>
<li>Tambahkan folder itu ke PATH pengguna lewat jendela Environment Variables, seperti di bab Terminal.</li>
<li>Buka PowerShell baru, lalu periksa versinya.</li></ol>`,
        { lang: "shell", code: `cd $HOME\\Downloads
Expand-Archive -Path terraform_1.17.2_windows_amd64.zip -DestinationPath $HOME\\tools\\terraform
Get-ChildItem $HOME\\tools\\terraform`, note: "Sesuaikan nama zip dengan yang kamu unduh. <code>Get-ChildItem</code> harus menampilkan <code>terraform.exe</code>." },
        { lang: "shell", code: `terraform version`, keluaran: "Terraform v1.17.2\non windows_amd64", note: "Jalankan di PowerShell yang baru dibuka, sesudah PATH diubah." },
        `<p>Sekarang buat folder <code>latihan-terraform</code> berisi <code>main.tf</code> di bawah. Berkas berakhiran <code>.tf</code> ditulis dalam bahasa yang dibangun di atas <b>HCL</b> (HashiCorp Configuration Language). Isinya <b>blok</b>: jenis blok, label berkutip kalau ada, lalu isi di antara <code>{</code> dan <code>}</code>. Di dalamnya ada argumen berbentuk <code>nama = nilai</code>. Komentar diawali <code>#</code>.</p>`,
        { lang: "file", filename: "main.tf", code: MAIN_LOCAL, note: "Ini isi berkas, bukan perintah. Provider <code>local</code> 2.9.1 adalah yang terbaru di registry saat bab ini ditulis." },
        `<p>Baca dari blok <code>resource</code>. Itu satu <b>resource Terraform</b>, yaitu satu objek yang dikelola: berkas <code>halo.txt</code>. Label pertama jenisnya (<code>local_file</code>), label kedua nama pilihanmu (<code>halo</code>), sehingga alamatnya <code>local_file.halo</code>. Nama itu hanya dipakai Terraform untuk mencatat. <code>filename</code> wajib ada, isinya diberikan lewat tepat satu dari <code>content</code>, <code>content_base64</code>, atau <code>source</code>, dan folder induk yang belum ada ikut dibuat. Panduan gaya resmi menyarankan nama berupa kata benda dengan garis bawah, misalnya <code>web_api</code>.</p>
<p>Blok di atasnya menyiapkan bahan:</p>
<ul><li><code>required_providers</code>: provider yang dibutuhkan. <code>source</code> berbentuk <code>namespace/jenis</code>, yaitu pembuat dan nama provider, misalnya <code>hashicorp/local</code>. Terraform mencarinya di <code>registry.terraform.io</code>, kecuali kamu menulis alamat lain di depannya. <code>~&gt; 2.9</code> berarti 2.9 atau lebih baru tetapi tetap 2.x.</li>
<li><code>provider "local" {}</code>: pengaturan provider. Dokumentasinya tidak mencantumkan pengaturan apa pun, jadi kosong.</li>
<li><code>variable</code>: masukan dari luar, dipanggil <code>var.nama_toko</code>. <code>default</code> adalah nilai bawaannya.</li>
<li><code>locals</code>: nama untuk nilai yang dipakai berulang, dipanggil <code>local.folder_keluaran</code> (tanpa s), hanya di modul (folder) tempat ditulis.</li>
<li><code>output</code>: nilai yang ditampilkan setelah berkas dibuat.</li></ul>
<p><code>\${ ... }</code> di dalam teks berkutip disebut <i>interpolation</i> (penyisipan). <code>path.module</code> adalah folder tempat berkas <code>.tf</code> itu berada. Atribut resource dibaca dengan <code>jenis.nama.atribut</code>, seperti <code>local_file.halo.filename</code>.</p>`,
      ],
      cek: {
        q: "Kamu mengganti label <code>\"halo\"</code> menjadi <code>\"sapaan\"</code> di blok resource, tanpa mengubah <code>filename</code>. Apa arti label itu?",
        opsi: [
          { t: "Nama catatan yang dipakai Terraform", benar: true, kenapa: "Berkas di laptop tetap <code>halo.txt</code>. Tetapi alamatnya berubah, jadi semua rujukan ke <code>local_file.halo</code> harus ikut diganti." },
          { t: "Nama berkas yang dibuat di laptop", kenapa: "Nama berkas diambil dari argumen <code>filename</code>, bukan dari label." },
          { t: "Jenis objek yang akan dikelola", kenapa: "Jenisnya adalah label pertama, <code>local_file</code>." },
        ],
      },
      latihan: ["adv-03-01", "adv-03-12"],
    },
    {
      title: "Apa yang akan dilakukan Terraform kalau dijalankan?",
      isi: [
        `<p>Berkasnya sudah ada, tetapi <code>halo.txt</code> belum. Terraform tidak langsung bertindak. Perintah pertama, <code>terraform init</code>, menyiapkan folder kerja: mengunduh provider ke subfolder tersembunyi <code>.terraform</code>, mengunduh modul, dan menyiapkan tempat catatannya. Perintah ini aman diulang dan tidak pernah menghapus konfigurasi atau catatan itu.</p>`,
        { lang: "shell", code: `cd $HOME\\latihan-terraform
terraform init`, keluaran: `Initializing the backend...
Initializing provider plugins...
- Finding hashicorp/local versions matching "~> 2.9"...
- Installing hashicorp/local v2.9.1...
- Installed hashicorp/local v2.9.1 (signed by HashiCorp)
Terraform has created a lock file .terraform.lock.hcl to record the provider
selections it made above. Include this file in your version control repository
so that Terraform can guarantee to make the same selections by default when
you run "terraform init" in the future.

Terraform has been successfully initialized!` },
        `<p>Versi provider yang terpilih dicatat di <code>.terraform.lock.hcl</code>. Berkas ini di-commit, supaya semua orang di tim memakai versi yang sama.</p>
<p>Lalu rapikan dan periksa. <code>terraform fmt</code> merapikan penulisan, <code>terraform validate</code> memeriksa apakah konfigurasinya sah. Panduan gaya resmi menyarankan keduanya sebelum commit.</p>`,
        { lang: "shell", code: `terraform fmt
terraform validate`, keluaran: "Success! The configuration is valid." },
        { lang: "shell", code: `terraform plan`, keluaran: `Terraform used the selected providers to generate the following execution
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
  + alamat_berkas = "./keluaran/halo.txt"` },
        `<p>Daftar ini disebut <b>rencana Terraform</b>. Baca baris <code>Plan:</code> lebih dulu: satu dibuat, tidak ada yang diubah atau dihapus. Di atasnya, setiap resource diberi tanda: <code>+</code> dibuat, <code>~</code> diubah, <code>-</code> dihapus, <code>-/+</code> dihapus lalu dibuat ulang. Nilai yang baru diketahui setelah dibuat, seperti <code>id</code>, ditulis <code>(known after apply)</code>. Di laptopmu tampil enam baris lagi yang diawali <code>content_</code>, yaitu sidik jari isi berkas. Di contoh ini baris itu dibuang supaya ringkas.</p>
<p><code>plan</code> membandingkan konfigurasi dengan catatan Terraform dan objek nyata, lalu berhenti. Sampai di sini belum ada folder <code>keluaran</code> di laptopmu.</p>`,
      ],
      cek: {
        q: "Rencana menunjukkan <code>Plan: 1 to add</code>. Kamu membuka folder proyek dan tidak menemukan <code>halo.txt</code>. Kenapa?",
        opsi: [
          { t: "Plan hanya melihat, belum membuat", benar: true, kenapa: "Perubahan nyata baru terjadi saat <code>apply</code>." },
          { t: "Berkasnya tersembunyi di .terraform", kenapa: "Folder <code>.terraform</code> berisi unduhan provider dan modul, bukan hasil konfigurasimu." },
          { t: "Init belum mengunduh provider", kenapa: "Kalau provider belum ada, <code>plan</code> tidak akan menghasilkan rencana seperti itu." },
        ],
      },
      latihan: ["adv-03-02", "adv-03-03", "adv-03-10"],
    },
    {
      title: "Berkasnya jadi. Lalu nama tokonya diganti",
      isi: [
        `<p>Rencananya sudah cocok, jadi jalankan. <code>terraform apply</code> membuat rencana baru, menampilkannya, lalu bertanya <code>Do you want to perform these actions?</code>. Hanya jawaban <code>yes</code> yang diterima.</p>`,
        { lang: "shell", code: `terraform apply
Get-Content keluaran\\halo.txt
terraform state list`, note: "Sesudah <code>yes</code>, muncul <code>Apply complete! Resources: 1 added, 0 changed, 0 destroyed.</code> dan output <code>alamat_berkas</code>. <code>halo.txt</code> berisi <code>Halo dari Terraform untuk TokoKita</code>, dan baris terakhir mencetak <code>local_file.halo</code>." },
        `<p>Di folder itu sekarang ada <code>terraform.tfstate</code>. Berkas JSON ini adalah <b>state Terraform</b>: catatan yang memetakan setiap resource ke objek nyatanya beserta nilai atributnya. Dari situ Terraform tahu <code>local_file.halo</code> sudah ada dan tidak perlu dibuat lagi. <code>terraform state list</code> membaca daftar alamatnya, dan <code>terraform output</code> membaca nilai output.</p>
<p>Sekarang ganti nama toko dari perintah. Opsi <code>-var="nama=nilai"</code> mengalahkan <code>default</code>.</p>`,
        { lang: "shell", code: `terraform plan -var="nama_toko=Toko Maju"`, keluaran: `  # local_file.halo must be replaced
-/+ resource "local_file" "halo" {
      ~ content              = "Halo dari Terraform untuk TokoKita" -> "Halo dari Terraform untuk Toko Maju" # forces replacement
      ~ id                   = "6fce8fa22d077bed1286c6d7ae0bf1d9f656949c" -> (known after apply)
        # (3 unchanged attributes hidden)
    }

Plan: 1 to add, 0 to change, 1 to destroy.` },
        `<p><code>must be replaced</code>: isi <code>local_file</code> tidak bisa diubah di tempat, jadi berkasnya dihapus lalu dibuat ulang. Satu penggantian dihitung 1 <i>add</i> dan 1 <i>destroy</i>.</p>
<aside class="jebak"><p><b>Penggantian berarti objek lama dihapus.</b> Untuk berkas sapaan itu sepele. Untuk database atau penyimpanan berisi data, datanya ikut hilang kecuali disimpan di tempat lain. Cari kata <i>replaced</i> di setiap rencana sebelum menjawab yes.</p></aside>
<p>Nilai variable juga bisa datang dari <code>terraform.tfvars</code> atau <code>*.auto.tfvars</code> (dibaca otomatis), opsi <code>-var-file</code>, atau variabel lingkungan berawalan <code>TF_VAR_</code>. Nilai dari perintah paling kuat, <code>default</code> paling lemah. Tanpa default dan tanpa nilai, Terraform akan menanyakannya.</p>
<p>Selesai latihan, bersihkan. <code>terraform destroy</code> (singkatan <code>terraform apply -destroy</code>) menghapus semua objek yang dikelola konfigurasi ini. Jangan jalankan dulu: soal rencana JSON di bagian terakhir masih memakai folder ini. Lakukan sesudah semua soal di folder ini selesai.</p>`,
        { lang: "shell", code: `terraform destroy`, note: "Terraform bertanya <code>Do you really want to destroy all resources?</code>, lalu menghapus <code>halo.txt</code> setelah kamu mengetik <code>yes</code>." },
        `<p>Ada opsi <code>-auto-approve</code> yang melewati pertanyaan konfirmasi, termasuk untuk penghapusan. Pakai hanya kalau rencananya sudah dibaca.</p>`,
      ],
      cek: {
        q: "Rencana untuk sebuah server database menulis <code>-/+</code> dan <code>must be replaced</code>. Kamu sedang terburu-buru. Apa langkahmu?",
        opsi: [
          { t: "Tahan apply, pastikan datanya aman dulu", benar: true, kenapa: "Server lama akan dihapus sebelum atau sesudah yang baru dibuat, dan isinya tidak ikut pindah sendiri." },
          { t: "Lanjutkan, karena hasil akhirnya server yang sama", kenapa: "Pengaturannya sama, isinya tidak. Penggantian menghapus objek lama." },
          { t: "Jalankan dengan -auto-approve supaya cepat", kenapa: "Opsi itu justru membuang kesempatan terakhir untuk membatalkan penghapusan." },
        ],
      },
      latihan: ["adv-03-04", "adv-03-05"],
    },
    {
      title: "Rekanmu mau ikut mengubah server yang sama",
      isi: [
        `<p>Kamu akan mendorong folder ini ke Git supaya rekanmu bisa memakainya. Tunggu dulu: tidak semua berkas boleh ikut. Menurut dokumentasi, state dan berkas rencana bisa berisi rahasia, seperti kata sandi awal database atau token API, dan state lokal disimpan sebagai teks biasa. Jadi state beserta cadangannya (<code>terraform.tfstate.*</code>) tidak di-commit, tidak diedit tangan (pakai perintah <code>terraform state</code>), dan tidak boleh hilang, karena tanpa state Terraform tidak tahu objek mana miliknya.</p>`,
        { lang: "file", filename: ".gitignore", code: `# folder unduhan provider dan modul
.terraform/

# state dan cadangannya
*.tfstate
*.tfstate.*

# rencana tersimpan dan hasil JSON-nya
tfplan
plan.json

# nilai variable yang berisi rahasia
rahasia.tfvars`, note: "Berkas rencana adalah hasil <code>plan -out</code>. <code>.terraform.lock.hcl</code> sengaja tidak tercantum, karena harus ikut di-commit." },
        `<h3>Satu catatan untuk seluruh tim</h3>
<p>Kalau rekanmu menjalankan Terraform dari laptopnya, ia tidak punya state-mu. Jalan keluarnya <b>remote backend</b>: state disimpan di satu tempat bersama, misalnya Amazon S3, Azure Blob Storage, Google Cloud Storage, atau HCP Terraform (layanan daring HashiCorp). Backend yang lengkap mendukung <b>state locking</b> (penguncian): selama satu orang menjalankan Terraform, orang lain tidak bisa menulis state yang sama.</p>`,
        { lang: "file", filename: "backend.tf", code: `terraform {
  backend "azurerm" {
    resource_group_name  = "rg-tokokita-tfstate"
    storage_account_name = "tokokitatfstate"
    container_name       = "tfstate"
    key                  = "data-platform.terraform.tfstate"
  }
}`, note: "Hanya dibaca. State disimpan sebagai objek <code>data-platform.terraform.tfstate</code> di container <code>tfstate</code>. Akun penyimpanan untuk state biasanya dibuat terpisah dari infrastruktur yang dikelolanya." },
        `<p>Tanpa blok <code>backend</code>, Terraform memakai backend <code>local</code>, yaitu berkas di laptop. Bloknya hanya boleh satu, ditulis di dalam blok <code>terraform</code>, dan tidak boleh memakai variable atau locals. <code>azurerm</code> mengunci memakai kemampuan bawaan Blob Storage. Di <code>backend "s3"</code> (argumennya <code>bucket</code>, <code>key</code>, <code>region</code>), penguncian dinyalakan dengan <code>use_lockfile = true</code>. Cara lama dengan tabel DynamoDB (database NoSQL di AWS) sudah usang.</p>
<h3>Kata sandi</h3>
<p>Kata sandi dan kunci akses tidak ditulis di berkas <code>.tf</code>, termasuk di blok backend: nilai yang ditulis di sana ikut tersimpan di folder <code>.terraform</code> dan berkas rencana. Pakai variabel lingkungan. Untuk <code>azurerm</code>, dokumentasi menyarankan masuk dengan Microsoft Entra ID atau OpenID Connect (masuk memakai identitas dari layanan lain).</p>
<p>Untuk kata sandi database, deklarasikan <code>variable</code> tanpa default dengan <code>sensitive = true</code>, lalu isi lewat <code>TF_VAR_nama</code>. Ketahui batasnya: <code>sensitive</code> hanya menyembunyikan nilai di keluaran perintah. Nilainya <b>tetap tersimpan di state</b>, berkas rencana menyimpannya sebagai teks biasa, dan <code>terraform show -json</code> menampilkannya apa adanya. Karena itu akses ke state dibatasi. Di Azure, kata sandi sungguhan biasanya disimpan di Key Vault (bab cloud).</p>`,
      ],
      cek: {
        q: "Rekanmu berkata, \"Kata sandinya sudah <code>sensitive = true</code>, jadi state boleh di-commit.\" Apa jawabanmu?",
        opsi: [
          { t: "Tidak, kata sandinya tetap ada di state", benar: true, kenapa: "<code>sensitive</code> mengatur apa yang tampil, bukan apa yang disimpan." },
          { t: "Boleh, karena nilainya sudah disamarkan", kenapa: "Yang disamarkan hanya tampilan di keluaran perintah. Berkas state memuat nilai aslinya." },
          { t: "Boleh, asalkan repositorinya privat", kenapa: "Semua yang bisa membaca repo ikut mendapat kata sandi, dan riwayat Git menyimpannya terus." },
        ],
      },
      latihan: ["adv-03-09", "adv-03-11"],
    },
    {
      title: "Sekarang servernya. Bisakah dibangun ulang dari satu berkas?",
      isi: [
        `<p>Kembali ke empat pengaturan di awal bab. Provider <code>kreuzwerker/docker</code> mengelola image dan container Docker, jadi server latihan bisa dibuat di laptop tanpa akun cloud. Docker Desktop dari bab Docker harus sedang berjalan. Kalau tidak ada Docker di laptopmu, baca saja: proyek akhir tidak memakai provider ini. Di Windows, provider ini otomatis menyambung ke Docker lewat alamat lokal <code>npipe:////./pipe/docker_engine</code>, sehingga blok <code>provider</code> boleh kosong.</p>`,
        { lang: "file", filename: "main.tf", code: MAIN_DOCKER, note: "Simpan di folder baru <code>latihan-terraform-pg</code>. Versi provider terbaru saat bab ini ditulis 4.7.0. Kata sandi tidak tertulis di berkas ini." },
        `<p>Cocokkan dengan tabel tadi: nama <code>tf-pg</code>, image <code>postgres:18.7</code>, port 5433, dan kata sandi dari luar. <code>keep_locally = true</code> berarti image tidak dihapus saat <code>destroy</code>. <code>env</code> berisi teks berbentuk <code>KUNCI=NILAI</code>. Blok <code>ports</code> sama dengan <code>-p 5433:5432</code>: <code>internal</code> di dalam container, <code>external</code> di laptop. Port 5433 dipakai supaya tidak bentrok dengan <code>latihan-pg</code> dari bab Docker.</p>
<p>Perhatikan <code>image = docker_image.postgres.image_id</code>. Container meminta nomor image dari resource lain, sehingga Terraform tahu image harus dibuat lebih dulu.</p>`,
        { lang: "shell", code: `cd $HOME\\latihan-terraform-pg
$env:TF_VAR_pg_password = "latihan123"
terraform init
terraform apply
docker exec tf-pg psql -U postgres -c "select version()"`, note: "<code>TF_VAR_pg_password</code> berlaku untuk jendela PowerShell ini saja. Di rencana, nilainya tampil sebagai <code>(sensitive value)</code>. Tunggu beberapa detik sesudah <code>apply</code>, karena PostgreSQL perlu waktu menyiapkan database. Baris terakhir menjawab dengan versi PostgreSQL 18." },
        `<p>Sekarang permintaan di awal bab terjawab. Kalau server ini terhapus, siapa pun yang punya repo cukup mengisi kata sandinya dan menjalankan <code>apply</code>. Yang kembali adalah servernya, bukan datanya: container ini tidak memakai volume, jadi isinya hilang saat dihapus. Untuk latihan itu tidak masalah.</p>`,
      ],
      cek: {
        q: "Kamu menghapus container dengan <code>destroy</code>, lalu menjalankan <code>apply</code> lagi. Tadinya ada tabel berisi data di dalamnya. Apa yang kamu dapat?",
        opsi: [
          { t: "Server dengan pengaturan sama, tanpa tabel", benar: true, kenapa: "Berkas <code>.tf</code> mencatat bentuk server, bukan isi database. Data perlu volume atau cadangan." },
          { t: "Server lengkap dengan tabel dan datanya", kenapa: "Tidak ada volume di konfigurasi, jadi data ikut terhapus bersama container." },
          { t: "Error, karena image ikut terhapus", kenapa: "<code>keep_locally = true</code> menjaga image tetap ada, dan kalaupun hilang ia bisa diunduh lagi." },
        ],
      },
      latihan: ["adv-03-07", "adv-03-08"],
    },
    {
      title: "Tim minta data lake juga, untuk uji dan produksi",
      isi: [
        `<p>Data lead puas, lalu meminta hal yang sama untuk penyimpanan di cloud. Di pekerjaan, provider yang dipakai biasanya milik cloud. Contoh ini memakai <code>azurerm</code>, provider untuk Azure, dan membuat <i>resource group</i> (wadah resource di Azure) dan akun penyimpanan dengan <b>hierarchical namespace</b> (bab cloud), sehingga akun itu menjadi Azure Data Lake Storage. Hanya untuk dibaca: menjalankannya butuh langganan Azure dan bisa menimbulkan biaya.</p>`,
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
}`, note: "Hanya dibaca. Nama <code>tokokitalake</code> contoh saja dan mungkin sudah dipakai orang lain. <code>tags</code> adalah label bebas berbentuk kunci dan nilai." },
        `<p>Polanya sama dengan server tadi: akun penyimpanan merujuk nama dan lokasi resource group. Yang perlu diingat:</p>
<ul><li><code>name</code> hanya huruf kecil dan angka, dan unik di seluruh Azure.</li>
<li><code>account_tier</code> <code>Standard</code> atau <code>Premium</code>. <code>account_replication_type</code> salah satu dari <code>LRS</code>, <code>GRS</code>, <code>RAGRS</code>, <code>ZRS</code>, <code>GZRS</code>, <code>RAGZRS</code>. Isinya menentukan di mana salinan datamu disimpan: <code>LRS</code> di satu lokasi, <code>ZRS</code> di beberapa zona dalam satu wilayah, <code>GRS</code> juga di wilayah kedua.</li>
<li><code>is_hns_enabled = true</code> menyalakan hierarchical namespace. Mengubahnya sesudah akun dibuat memaksa akun dibuat ulang.</li>
<li><code>provider "azurerm"</code> wajib berisi <code>features {}</code>. ID langganan diambil dari variabel lingkungan <code>ARM_SUBSCRIPTION_ID</code> atau dari Azure CLI (program <code>az</code>).</li></ul>
<p>Microsoft Fabric juga punya provider di registry, <code>microsoft/fabric</code>, dengan kode sumber di GitHub milik Microsoft. Salah satu resource-nya <code>fabric_lakehouse</code>, dengan argumen <code>display_name</code> dan <code>workspace_id</code>.</p>
<h3>Dua lingkungan tanpa menyalin kode</h3>
<p>Uji dan produksi butuh isi yang sama dengan nama berbeda. Menyalin seluruh berkas berarti dua salinan yang pelan-pelan berbeda lagi. Pakai <b>modul Terraform</b>: satu folder berisi resource yang dikelola bersama. Folder tempat kamu menjalankan Terraform disebut <i>root module</i>, dan modul yang dipanggilnya <i>child module</i>.</p>`,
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
}`, note: "Hanya dibaca. Folder <code>modules/data_lake</code> diandaikan berisi resource akun penyimpanan, <code>variable \"nama_akun\"</code>, dan <code>output \"nama_akun\"</code>. Ditulis sekali, dipakai dua kali." },
        `<p><code>source</code> bisa folder lokal, Terraform Registry, atau repo Git, dan <code>version</code> dipakai untuk modul dari registry. Argumen lain menjadi nilai variable modul, dan hasilnya dibaca dengan <code>module.nama_modul.nama_output</code>. Setelah menambah modul atau mengganti <code>source</code>, jalankan <code>terraform init</code> lagi.</p>`,
      ],
      cek: {
        q: "Akun penyimpanan untuk uji dan produksi harus sama persis, kecuali namanya. Cara mana yang paling awet?",
        opsi: [
          { t: "Satu modul, dipanggil dua kali", benar: true, kenapa: "Perbaikan ditulis sekali dan berlaku untuk keduanya, sementara nama diberikan sebagai masukan." },
          { t: "Dua salinan berkas yang diubah namanya", kenapa: "Perubahan berikutnya harus diingat di dua tempat, dan cepat atau lambat ada yang terlewat." },
          { t: "Buat uji dari kode, produksi lewat portal", kenapa: "Produksi kembali bergantung pada ingatan orang yang mengeklik." },
        ],
      },
    },
{
      title: "Berkas yang sudah ada: bisakah dibaca tanpa ikut dikelola?",
      topik: "data source",
      isi: [
        `<p>Tim lain menaruh berkas <code>daftar_kota.txt</code> di folder proyek. Konfigurasimu perlu isinya, tetapi berkas itu bukan milikmu dan tidak boleh ikut terhapus saat <code>destroy</code>.</p>
<p>Blok <b>data source</b> (<code>data</code>) hanya membaca sesuatu yang sudah ada. Ia tidak membuat, tidak mengubah, dan tidak menghapus. Bentuknya mirip resource, dan hasilnya dipanggil dengan <code>data.jenis.nama.atribut</code>.</p>`,
        { lang: "file", filename: "baca.tf", code: `data "local_file" "kota" {
  filename = "\${path.module}/daftar_kota.txt"
}

output "isi_daftar" {
  value = data.local_file.kota.content
}`, note: "Kalau berkasnya tidak ada, data source memberi error. Simpan berkas teksnya lebih dulu." },
        `<p>Di cloud, pola ini sering dipakai untuk merujuk sesuatu buatan tim lain, misalnya jaringan atau resource group yang sudah ada:</p>`,
        { lang: "file", filename: "main.tf", code: `data "azurerm_resource_group" "bersama" {
  name = "rg-tokokita-data"
}`, note: "Hanya dibaca. Sesudahnya lokasi grup itu bisa dipakai lewat <code>data.azurerm_resource_group.bersama.location</code>." },
        `<div class="tw"><table class="t"><tr><th></th><th><code>resource</code></th><th><code>data</code></th></tr>
<tr><td>Membuat dan mengubah</td><td>Ya</td><td>Tidak</td></tr>
<tr><td>Ikut terhapus saat destroy</td><td>Ya</td><td>Tidak</td></tr>
<tr><td>Dipakai untuk</td><td>Milik konfigurasi ini</td><td>Sudah ada, milik pihak lain</td></tr></table></div>`,
      ],
      cek: {
        q: "Penyimpanan bersama dibuat dan diurus tim platform. Pipeline-mu hanya perlu tahu alamatnya. Apa yang kamu tulis?",
        opsi: [
          { t: "Blok data yang membacanya", benar: true, kenapa: "Kamu hanya membaca, dan destroy-mu tidak bisa menghapus milik tim lain." },
          { t: "Blok resource dengan nama sama", kenapa: "Terraform akan mencoba membuatnya, atau menganggapnya milikmu." },
          { t: "Alamatnya diketik sebagai teks", kenapa: "Bisa, tetapi diam-diam basi kalau tim platform mengubahnya." },
        ],
      },
      latihan: ["adv-03-18"],
    },
    {
      title: "Satu berkas untuk tiap kota, tanpa menyalin blok tiga kali",
      topik: "count, for_each",
      isi: [
        `<p>Gudang di Bandung, Depok, dan Medan masing-masing butuh berkas pengaturan. Menyalin blok resource tiga kali bisa, tetapi kota keempat berarti salinan keempat.</p>
<p>Ada dua cara. <code>count</code> membuat sejumlah salinan bernomor mulai 0, dan nomornya dibaca dengan <code>count.index</code>. <code>for_each</code> membuat satu salinan per anggota <i>map</i> (pasangan kunci dan nilai) atau <i>set</i> (kumpulan teks tanpa urutan), dibaca dengan <code>each.key</code> dan <code>each.value</code>. List harus diubah dulu dengan <code>toset()</code>.</p>`,
        { lang: "file", filename: "kota.tf", code: `variable "kota" {
  type    = list(string)
  default = ["bandung", "depok", "medan"]
}

resource "local_file" "gudang" {
  for_each = toset(var.kota)
  filename = "\${path.module}/keluaran/\${each.key}.txt"
  content  = "Gudang \${each.key}"
}

output "berkas" {
  value = [for k, f in local_file.gudang : f.filename]
}`, note: "Alamat tiap salinan memakai kuncinya, misalnya <code>local_file.gudang[\"depok\"]</code>. Dengan <code>count = length(var.kota)</code> dan <code>var.kota[count.index]</code>, alamatnya menjadi <code>local_file.gudang[0]</code>, <code>[1]</code>, <code>[2]</code>." },
        `<p>Bedanya terasa saat Depok ditutup. Alamat adalah cara Terraform mengenali objek. Hitung sendiri alamat sebelum dan sesudahnya:</p>`,
        { lang: "py", code: `lama = ["bandung", "depok", "medan"]
baru = ["bandung", "medan"]

def alamat_count(kota):
    return {"gudang[" + str(i) + "]": k for i, k in enumerate(kota)}

def alamat_for_each(kota):
    return {"gudang[" + k + "]": k for k in kota}

for nama, buat in [("count", alamat_count), ("for_each", alamat_for_each)]:
    a = buat(lama)
    b = buat(baru)
    berubah = sorted(x for x in a if x in b and a[x] != b[x])
    hilang = sorted(x for x in a if x not in b)
    print(nama, "| isi berubah:", berubah, "| alamat hilang:", hilang)`, note: "Dengan count, nomor 1 sekarang berarti Medan, dan nomor 2 hilang: dua salinan tersentuh. Dengan for_each, hanya salinan Depok yang hilang." },
        `<p><b>Pakai</b> <code>count</code> untuk salinan yang persis sama, atau saklar ada dan tidak ada (<code>count = var.aktif ? 1 : 0</code>). <b>Pakai</b> <code>for_each</code> kalau tiap salinan punya identitas. Keduanya tidak boleh dipakai di blok yang sama.</p>`,
      ],
      cek: {
        q: "Tiga akun penyimpanan dibuat dengan <code>count</code> dari list nama. Nama pertama dibuang dari list. Apa risikonya?",
        opsi: [
          { t: "Akun yang lain ikut diubah atau dibuat ulang", benar: true, kenapa: "Nomor bergeser, sehingga alamat lama menunjuk nama yang berbeda." },
          { t: "Hanya akun pertama yang dihapus", kenapa: "Itu perilaku yang didapat dengan for_each, karena alamatnya memakai kunci." },
          { t: "Tidak ada yang berubah sama sekali", kenapa: "List berubah, jadi jumlah dan isi salinan ikut berubah." },
        ],
      },
      latihan: ["adv-03-19"],
    },
    {
      title: "Resource group sudah dibuat lewat portal. Haruskah dihapus dulu?",
      topik: "terraform import, blok import",
      isi: [
        `<p>Seseorang sudah membuat <code>rg-tokokita-data</code> dengan mengeklik portal. Kalau kamu menulis blok resource dengan nama itu dan menjalankan apply, Terraform mengira objek itu belum ada, karena tidak tercatat di state.</p>
<p><b>Import</b> mencatat objek yang sudah ada ke state, tanpa membuatnya ulang. Yang dibutuhkan: blok resource yang cocok, alamatnya, dan ID objek di platform. Cara dalam berkas memakai blok <code>import</code>, sehingga bisa ditinjau di rencana:</p>`,
        { lang: "file", filename: "import.tf", code: `import {
  to = azurerm_resource_group.data
  id = "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-tokokita-data"
}`, note: "Hanya dibaca. ID Azure berbentuk jalur seperti ini; angka nol diganti ID langgananmu. Jalankan plan, periksa, baru apply." },
        `<p>Cara lain lewat perintah, yang langsung mengubah state:</p>`,
        { lang: "shell", code: `terraform import azurerm_resource_group.data /subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-tokokita-data
terraform plan`, note: "Hanya dibaca. Sesudah import, plan yang baik tidak mengusulkan perubahan. Kalau masih ada, samakan konfigurasimu dengan keadaan nyata." },
        `<p>Kalau blok resource-nya belum ditulis, <code>terraform plan -generate-config-out=berkas.tf</code> bisa membuatkannya dari blok import. Periksa hasilnya sebelum dipakai. Satu objek nyata hanya boleh tercatat di satu alamat. Tidak semua jenis resource mendukung import, jadi baca bagian <i>Import</i> di dokumentasi providernya.</p>`,
      ],
      cek: {
        q: "Database produksi dibuat manual setahun lalu. Tim ingin mengelolanya dengan Terraform tanpa kehilangan data. Langkah mana yang tepat?",
        opsi: [
          { t: "Tulis resource, import, lalu periksa plan", benar: true, kenapa: "Objek yang ada dicatat ke state, dan plan menunjukkan selisih sebelum ada yang diubah." },
          { t: "Tulis resource lalu langsung apply", kenapa: "Terraform mencoba membuat objek baru dengan nama yang sama." },
          { t: "Hapus dulu, lalu buat lewat Terraform", kenapa: "Menghapus database berarti datanya ikut hilang." },
        ],
      },
      latihan: ["adv-03-20"],
    },
    {
      title: "Rekanmu mengubah pengaturan di portal. Apa yang terjadi besok?",
      topik: "drift, -refresh-only, ignore_changes",
      isi: [
        `<p>Saat ada gangguan tengah malam, seseorang menambah tag di portal. Konfigurasi dan kenyataan sekarang berbeda. Selisih seperti ini disebut <b>drift</b>.</p>
<p><code>terraform plan</code> membaca keadaan nyata, jadi ia akan mengusulkan mengembalikannya ke isi berkas. Kalau kamu hanya mau melihat apa yang berubah di luar Terraform, pakai mode <i>refresh only</i>:</p>`,
        { lang: "shell", code: `terraform plan -refresh-only
terraform apply -refresh-only`, note: "Hanya dibaca. Yang pertama menampilkan drift. Yang kedua mencatat keadaan nyata ke state, tanpa mengubah infrastruktur." },
        `<p>Sesudah <code>apply -refresh-only</code>, berkas <code>.tf</code> tetap isi lama. Plan biasa berikutnya masih ingin mengembalikannya. Jadi pilih salah satu:</p>
<div class="tw"><table class="t"><tr><th>Perubahan di portal itu</th><th>Tindakan</th></tr>
<tr><td>Benar dan mau dipertahankan</td><td>Tulis juga di berkas <code>.tf</code>, lewat pull request</td></tr>
<tr><td>Salah atau sementara</td><td>Jalankan <code>apply</code> biasa supaya kembali ke isi berkas</td></tr>
<tr><td>Memang diurus alat lain</td><td>Minta Terraform mengabaikannya dengan <code>ignore_changes</code></td></tr></table></div>`,
        { lang: "file", filename: "main.tf", code: `resource "azurerm_resource_group" "data" {
  name     = "rg-tokokita-data"
  location = "West Europe"

  lifecycle {
    ignore_changes = [tags]
  }
}`, note: "Hanya dibaca. Perubahan pada tags tidak lagi diusulkan untuk dikembalikan." },
      ],
      cek: {
        q: "Kamu menjalankan <code>apply -refresh-only</code> sesudah ada perubahan manual, lalu <code>plan</code> biasa. Apa yang tampak?",
        opsi: [
          { t: "Usulan mengembalikan ke isi berkas", benar: true, kenapa: "State sudah mengikuti kenyataan, tetapi berkas masih lama, dan berkas yang jadi tujuan." },
          { t: "Tidak ada perubahan apa pun", kenapa: "Itu terjadi kalau berkas .tf juga sudah disamakan." },
          { t: "Berkas .tf sudah diperbarui sendiri", kenapa: "Terraform tidak menulis ulang berkas konfigurasimu." },
        ],
      },
      latihan: ["adv-03-21"],
    },
    {
      title: "Kamu mengganti nama blok, dan rencana mau menghapus database",
      topik: "moved, prevent_destroy",
      isi: [
        `<p>Label <code>halo</code> diganti <code>sapaan</code>. Bagi Terraform, alamat lama hilang dan alamat baru muncul: hapus satu, buat satu. Untuk berkas sepele, untuk database bencana.</p>
<p>Blok <code>moved</code> memberi tahu bahwa itu objek yang sama. Terraform memindahkan catatannya di state tanpa menghapus apa pun:</p>`,
        { lang: "file", filename: "moved.tf", code: `moved {
  from = local_file.halo
  to   = local_file.sapaan
}`, note: "Label di blok resource juga harus sudah menjadi sapaan. Periksa plan: tidak boleh ada delete." },
        `<p>Untuk benda yang berharga, pasang pagar. <code>prevent_destroy</code> membuat Terraform menolak rencana yang akan menghapus objek itu:</p>`,
        { lang: "file", filename: "main.tf", code: `resource "azurerm_storage_account" "lake" {
  # argumen lain seperti sebelumnya

  lifecycle {
    prevent_destroy = true
  }
}`, note: "Hanya dibaca. Pagar ini tidak menolong kalau seluruh blok resource dihapus dari berkas, karena pengaturannya ikut hilang." },
        `<p>Argumen <code>lifecycle</code> lain yang sering muncul: <code>create_before_destroy</code>, yang membuat pengganti lebih dulu sebelum menghapus yang lama. Pagar di Terraform bukan cadangan data. Database tetap harus punya backup sendiri.</p>`,
      ],
      cek: {
        q: "Sebuah resource berisi data diganti labelnya saja. Apa yang kamu tambahkan sebelum apply?",
        opsi: [
          { t: "Blok moved dari alamat lama ke baru", benar: true, kenapa: "Catatan state dipindahkan, objeknya tidak disentuh." },
          { t: "Opsi -auto-approve", kenapa: "Itu hanya melewati konfirmasi. Penghapusannya tetap terjadi." },
          { t: "Blok data dengan label lama", kenapa: "Data hanya membaca, tidak mengubah catatan resource." },
        ],
      },
      latihan: ["adv-03-22"],
    },
    {
      title: "Kantormu hanya memakai Azure. Perlukah Terraform?",
      topik: "Bicep, what-if",
      isi: [
        `<p>Tim lain menulis infrastrukturnya dengan <b>Bicep</b>, bahasa IaC buatan Microsoft khusus Azure. Perintah Bicep menerjemahkannya menjadi <i>ARM template</i>, berkas JSON yang dimengerti Azure. Akun penyimpanan yang tadi kamu tulis dengan Terraform, di Bicep bentuknya begini:</p>`,
        { lang: "file", filename: "main.bicep", code: `param lokasi string = resourceGroup().location
param namaAkun string = 'tokokitalake'

resource lake 'Microsoft.Storage/storageAccounts@2025-06-01' = {
  name: namaAkun
  location: lokasi
  kind: 'StorageV2'
  sku: {
    name: 'Standard_LRS'
  }
  properties: {
    isHnsEnabled: true
  }
}

output idAkun string = lake.id`, note: "Hanya dibaca. <code>param</code> setara variable, <code>resource</code> memuat jenis dan versi API (antarmuka Azure), dan <code>output</code> sama gunanya. Resource group ditentukan saat perintah dijalankan." },
        `<p>Padanan data source adalah kata <code>existing</code>, yang merujuk objek tanpa membuatnya lagi:</p>`,
        { lang: "file", filename: "rujuk.bicep", code: `resource lama 'Microsoft.Storage/storageAccounts@2025-06-01' existing = {
  name: 'tokokitalake'
}`, note: "Hanya dibaca." },
        `<p>Rencananya disebut <b>what-if</b>: menampilkan perubahan tanpa mengubah apa pun.</p>`,
        { lang: "shell", code: `az deployment group what-if --resource-group rg-tokokita-data --template-file main.bicep
az deployment group create --resource-group rg-tokokita-data --template-file main.bicep`, note: "Hanya dibaca: butuh langganan Azure." },
        `<div class="tw"><table class="t"><tr><th></th><th>Terraform</th><th>Bicep</th></tr>
<tr><td>Platform</td><td>Banyak, lewat provider</td><td>Azure</td></tr>
<tr><td>Catatan state</td><td>Berkas state yang harus kamu jaga</td><td>Tidak ada; Azure sendiri sumber kebenarannya</td></tr>
<tr><td>Lihat rencana</td><td><code>plan</code></td><td><code>what-if</code></td></tr>
<tr><td>Terapkan</td><td><code>apply</code></td><td><code>deployment group create</code></td></tr></table></div>
<p>Kalau semua infrastrukturmu di Azure dan tim tidak mau mengurus state, Bicep masuk akal. Kalau ada beberapa cloud atau layanan lain, Terraform lebih cocok. Ikuti yang sudah dipakai tim: dua alat untuk benda yang sama membuat bingung.</p>`,
      ],
      cek: {
        q: "Apa yang tidak perlu kamu urus di Bicep, tetapi wajib di Terraform?",
        opsi: [
          { t: "Menyimpan dan mengunci berkas state", benar: true, kenapa: "Bicep tidak menyimpan state sendiri; Azure yang tahu keadaan resource." },
          { t: "Meninjau perubahan sebelum diterapkan", kenapa: "Keduanya perlu: what-if di Bicep, plan di Terraform." },
          { t: "Menyimpan berkas konfigurasi di Git", kenapa: "Konfigurasi Bicep maupun Terraform sama-sama disimpan di Git." },
        ],
      },
      latihan: ["adv-03-23"],
    },
    {
      title: "Bagaimana CI menangkap penghapusan sebelum terjadi?",
      isi: [
        `<p>Kamu tidak akan selalu membaca rencana sendiri. Di pipeline CI (bab GitHub Actions), rencana diperiksa otomatis sebelum <code>apply</code>. Simpan dengan <code>terraform plan -out=tfplan</code>, lalu ubah menjadi JSON dengan <code>terraform show -json tfplan</code>.</p>
<p>JSON itu punya kunci <code>resource_changes</code>: satu objek per resource, berisi antara lain <code>address</code>, <code>type</code>, <code>name</code>, dan <code>change</code>. Yang penting <code>change.actions</code>:</p>
<div class="tw"><table class="t"><tr><th><code>actions</code></th><th>Artinya</th></tr>
<tr><td><code>["no-op"]</code></td><td>Tidak berubah</td></tr>
<tr><td><code>["create"]</code></td><td>Dibuat</td></tr>
<tr><td><code>["read"]</code></td><td>Dibaca</td></tr>
<tr><td><code>["update"]</code></td><td>Diubah di tempat</td></tr>
<tr><td><code>["delete", "create"]</code> atau <code>["create", "delete"]</code></td><td>Diganti</td></tr>
<tr><td><code>["delete"]</code></td><td>Dihapus</td></tr></table></div>
<p>Penggantian sengaja ditulis sebagai dua aksi, sehingga cukup memeriksa apakah <code>"delete"</code> ada di list untuk menemukan semua penghapusan. Contoh ini memakai rencana tiruan yang sudah dipangkas:</p>`,
        { lang: "py", code: `import json

rencana = {
    "format_version": "1.0",
    "resource_changes": [
        {"address": "docker_image.postgres", "change": {"actions": ["no-op"]}},
        {"address": "docker_container.postgres", "change": {"actions": ["create"]}},
        {"address": "local_file.halo", "change": {"actions": ["delete", "create"]}},
    ],
}
with open("/kerja/plan.json", "w", encoding="utf-8") as f:
    json.dump(rencana, f)

with open("/kerja/plan.json", encoding="utf-8-sig") as f:
    plan = json.load(f)

for rc in plan["resource_changes"]:
    print(rc["address"], rc["change"]["actions"])
dibuat = [rc["address"] for rc in plan["resource_changes"] if "create" in rc["change"]["actions"]]
print("akan dibuat:", len(dibuat))`, note: "Dua resource dihitung \"akan dibuat\": container yang baru, dan berkas yang diganti. Image tidak berubah." },
        `<p>Di laptop ada satu jebakan. Di Windows PowerShell 5.1, operator <code>&gt;</code> menulis berkas dengan format teks UTF-16LE (UTF-16), yang gagal dibaca sebagai UTF-8. Pakai <code>Out-File -Encoding utf8</code>, yang menulis UTF-8 dengan BOM, lalu buka di Python dengan <code>encoding="utf-8-sig"</code> (bab Berkas). Pembacaan itu tetap jalan untuk UTF-8 tanpa BOM.</p>`,
        { lang: "file", filename: "hitung_plan.py", code: `import json

with open("plan.json", encoding="utf-8-sig") as f:
    plan = json.load(f)

for rc in plan["resource_changes"]:
    print(rc["address"], rc["change"]["actions"])
dibuat = [rc["address"] for rc in plan["resource_changes"] if "create" in rc["change"]["actions"]]
print("akan dibuat:", len(dibuat))`, note: "Versi laptop: simpan di folder <code>latihan-terraform</code>, lalu jalankan sesudah membuat <code>plan.json</code> (lihat soal)." },
      ],
      cek: {
        q: "Skrip CI menghentikan pipeline kalau <code>actions == [\"delete\"]</code>. Sebuah database akan diganti. Apa yang terjadi?",
        opsi: [
          { t: "Lolos, padahal database lama akan dihapus", benar: true, kenapa: "Penggantian berisi dua aksi, jadi tidak sama persis dengan <code>[\"delete\"]</code>. Periksa dengan <code>in</code>." },
          { t: "Berhenti, karena penggantian memuat delete", kenapa: "Itu benar kalau skripnya memakai <code>in</code>. Perbandingan <code>==</code> meminta list yang sama persis." },
          { t: "Lolos, dan database tetap aman", kenapa: "Skripnya memang meloloskan, tetapi rencana yang lolos itu tetap menghapus objek lama." },
        ],
      },
      latihan: ["adv-03-06", "adv-03-13", "adv-03-14"],
    },
  ],
  perintah: [
{ kelompok: "Alur dasar", bentuk: "terraform version", arti: "Memeriksa versi yang terpasang.", lain: true },
    { bentuk: "terraform init", arti: "Mengunduh provider dan modul, membuat .terraform.lock.hcl. Ulangi setelah menambah modul.", lain: true },
    { bentuk: "terraform fmt\nterraform validate", arti: "Merapikan lalu memeriksa sah tidaknya konfigurasi.", lain: true },
    { bentuk: "terraform plan -var=\"nama=nilai\" -out=tfplan", arti: "Melihat rencana tanpa mengubah apa pun, lalu menyimpannya.", lain: true },
    { bentuk: "terraform apply", arti: "Menjalankan perubahan setelah kamu mengetik yes. -auto-approve melewati konfirmasi.", lain: true },
    { bentuk: "terraform destroy", arti: "Menghapus semua objek yang dikelola konfigurasi ini.", lain: true },
    { bentuk: "terraform state list\nterraform output", arti: "Membaca daftar resource di state dan nilai output.", lain: true },
    { bentuk: "terraform show -json tfplan", arti: "Rencana dalam JSON; periksa resource_changes[].change.actions.", lain: true },
    { kelompok: "Menulis konfigurasi", bentuk: "terraform {\n  required_providers {\n    nama = { source = \"namespace/jenis\", version = \"~> 2.9\" }\n  }\n}", arti: "Provider yang dibutuhkan. ~> 2.9 berarti 2.9 ke atas tetapi tetap 2.x.", lain: true },
    { bentuk: "resource \"jenis\" \"nama\" { argumen = nilai }", arti: "Objek yang dikelola, alamatnya jenis.nama.", lain: true },
    { bentuk: "data \"jenis\" \"nama\" { argumen = nilai }", arti: "Membaca objek yang sudah ada; dipanggil data.jenis.nama.atribut.", lain: true },
    { bentuk: "variable \"nama\" {\n  type = string\n  sensitive = true\n}", arti: "Masukan, dipanggil var.nama. sensitive hanya menyembunyikan di keluaran, nilainya tetap ada di state.", lain: true },
    { bentuk: "locals { nama = ekspresi }\noutput \"nama\" { value = ekspresi }", arti: "Nilai bantu (local.nama) dan nilai yang ditampilkan.", lain: true },
    { bentuk: "count = 3", arti: "Salinan bernomor, count.index mulai 0. Membuang anggota di tengah menggeser nomor.", lain: true },
    { bentuk: "for_each = toset([\"a\", \"b\"])", arti: "Satu salinan per kunci, dibaca each.key dan each.value. List harus diubah dengan toset.", lain: true },
    { bentuk: "module \"nama\" {\n  source = \"./modules/x\"\n}", arti: "Memakai ulang sekumpulan resource; hasil dibaca module.nama.output.", lain: true },
    { bentuk: "backend \"azurerm\" { ... }", arti: "State bersama di dalam blok terraform. Tidak boleh memakai variable.", lain: true },
    { kelompok: "Mengelola yang sudah ada", bentuk: "import {\n  to = jenis.nama\n  id = \"id-objek\"\n}", arti: "Mencatat objek yang sudah ada ke state lewat rencana.", lain: true },
    { bentuk: "terraform import ALAMAT ID", arti: "Cara lewat perintah; langsung mengubah state.", lain: true },
    { bentuk: "terraform plan -generate-config-out=berkas.tf", arti: "Membuatkan blok resource dari blok import. Periksa hasilnya.", lain: true },
    { bentuk: "terraform plan -refresh-only\nterraform apply -refresh-only", arti: "Melihat drift, lalu mencatatnya ke state tanpa mengubah infrastruktur.", lain: true },
    { bentuk: "moved {\n  from = alamat_lama\n  to   = alamat_baru\n}", arti: "Mengganti nama tanpa hapus dan buat ulang.", lain: true },
    { bentuk: "lifecycle {\n  prevent_destroy = true\n  ignore_changes  = [tags]\n  create_before_destroy = true\n}", arti: "Menolak penghapusan, mengabaikan perubahan tertentu, atau membuat pengganti dulu.", lain: true },
    { kelompok: "Bicep (dibaca saja)", bentuk: "param nama string = 'nilai'\nresource simbol 'Jenis@versi' = { ... }\noutput nama string = simbol.id", arti: "Bentuk dasar Bicep. existing sebelum = merujuk tanpa membuat.", lain: true },
    { bentuk: "az deployment group what-if --resource-group rg --template-file main.bicep", arti: "Rencana perubahan tanpa mengubah apa pun.", lain: true },
    { bentuk: "az deployment group create --resource-group rg --template-file main.bicep", arti: "Menerapkan berkas Bicep.", lain: true },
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
  drills,
};
