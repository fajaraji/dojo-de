// Soal bab adv-03. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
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

export const drills = [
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
      prompt: "Buat folder <code>$HOME\\latihan-terraform</code> berisi <code>main.tf</code> dari bagian tentang <code>main.tf</code> pertama. Dari folder itu, jalankan perintah di bawah dan tempel keluarannya.",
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
local_file.halo: Creation complete after 0s [id=6fce8fa22d077bed1286c6d7ae0bf1d9f656949c]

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
      sampleOutput: `local_file.halo: Refreshing state... [id=6fce8fa22d077bed1286c6d7ae0bf1d9f656949c]

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
-/+ destroy and then create replacement

Terraform will perform the following actions:

  # local_file.halo must be replaced
-/+ resource "local_file" "halo" {
      ~ content              = "Halo dari Terraform untuk TokoKita" -> "Halo dari Terraform untuk Toko Maju" # forces replacement
      ~ id                   = "6fce8fa22d077bed1286c6d7ae0bf1d9f656949c" -> (known after apply)
        # (3 unchanged attributes hidden)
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
      prompt: "Pastikan Docker Desktop berjalan. Buat folder <code>$HOME\\latihan-terraform-pg</code> berisi <code>main.tf</code> dari bagian tentang server PostgreSQL. Dari folder itu, jalankan perintah di bawah (ketik <code>yes</code> saat ditanya; tunggu beberapa detik sebelum baris terakhir), lalu tempel keluarannya.",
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
        "Tidak ada yang berubah, hanya rencananya yang ditampilkan",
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
        "Disembunyikan di keluaran plan, tetapi tetap ada di state",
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
      options: ["<code>value = var.halo.filename</code>", "<code>value = local.halo.filename</code>", "<code>value = local_file.halo.filename</code>", "<code>value = resource.halo.filename</code>"],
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
    {
      id: "adv-03-18", kind: "choice",
      prompt: "Apa yang dilakukan blok <code>data</code> saat <code>terraform destroy</code>?",
      options: ["Tidak menghapus objek yang dibacanya", "Menghapus objeknya seperti resource", "Menghapus objek kalau tidak dipakai lagi", "Menyalin objek lalu menghapus aslinya"],
      answer: 0,
      why: "Data source hanya membaca. Terraform tidak membuat, mengubah, atau menghapus objek yang dirujuk blok data.",
      hint: "Data hanya punya satu jenis operasi.",
    },
    {
      id: "adv-03-19", kind: "py",
      prompt: "Dari list lama <code>[\"bandung\", \"depok\", \"medan\", \"surabaya\"]</code> kota <code>depok</code> dibuang. Dengan <code>count</code>, alamat memakai nomor urut. Cetak berapa nomor yang isinya berubah dan berapa nomor yang hilang, dua angka dipisah spasi.",
      start: `lama = ["bandung", "depok", "medan", "surabaya"]
baru = ["bandung", "medan", "surabaya"]

a = {k: k for k in lama}
b = {k: k for k in baru}
print(sum(1 for x in a if x in b and a[x] != b[x]), sum(1 for x in a if x not in b))`,
      solution: `lama = ["bandung", "depok", "medan", "surabaya"]
baru = ["bandung", "medan", "surabaya"]

a = {i: k for i, k in enumerate(lama)}
b = {i: k for i, k in enumerate(baru)}
print(sum(1 for x in a if x in b and a[x] != b[x]), sum(1 for x in a if x not in b))`,
      why: "Hasilnya 2 1: nomor 1 dan 2 berganti isi, nomor 3 hilang. Kode awal memakai nama sebagai alamat, yaitu perilaku for_each: tidak ada yang berubah, satu hilang.",
      hint: "Alamat count adalah nomor posisi. Pakai <code>enumerate</code>.",
    },
    {
      id: "adv-03-20", kind: "choice",
      prompt: "Apa yang dilakukan <code>terraform import</code>?",
      options: ["Mencatat objek yang sudah ada ke state", "Mengunduh provider dari registry", "Membuat salinan objek di platform", "Menghapus objek lalu membuatnya ulang"],
      answer: 0,
      why: "Import menghubungkan objek nyata dengan alamat resource di state, tanpa membuat atau menghapus objek. Mengunduh provider adalah tugas init.",
      hint: "Objeknya sudah ada; yang belum ada catatannya.",
    },
    {
      id: "adv-03-21", kind: "explain",
      prompt: "Jelaskan apa itu drift dan bagaimana kamu menanganinya kalau perubahan manual itu ternyata perlu dipertahankan.",
      model: "Drift adalah selisih antara infrastruktur nyata dan yang dicatat atau ditulis di Terraform, biasanya karena perubahan manual di portal. Saya melihatnya dengan plan -refresh-only atau plan biasa. Kalau perubahannya benar, saya menulisnya juga di berkas .tf lewat pull request sehingga plan berikutnya tidak mengusulkan apa pun; apply -refresh-only saja tidak cukup karena berkasnya masih lama.",
      hint: "Mana yang menjadi tujuan Terraform, state atau berkas?",
    },
    {
      id: "adv-03-22", kind: "choice",
      prompt: "Pengaturan mana yang membuat Terraform menolak rencana yang menghapus sebuah database?",
      options: ["prevent_destroy di blok lifecycle", "sensitive di blok variable", "ignore_changes di blok lifecycle", "keep_locally di blok image"],
      answer: 0,
      why: "prevent_destroy menolak rencana yang menghapus objek itu. ignore_changes hanya mengabaikan perubahan atribut, sensitive menyembunyikan nilai, keep_locally untuk image Docker.",
      hint: "Cari yang berbicara tentang penghapusan.",
    },
    {
      id: "adv-03-23", kind: "explain", level: "wawancara",
      prompt: "Pertanyaan wawancara: \"Kapan kamu memilih Bicep dan kapan Terraform?\"",
      model: "Bicep khusus Azure, tidak perlu mengelola berkas state karena Azure sendiri yang menjadi sumber keadaan, dan rencananya dilihat dengan what-if. Terraform bisa mengelola banyak platform lewat provider dengan satu cara kerja, tetapi state-nya harus disimpan, dikunci, dan dilindungi. Kalau semuanya di Azure dan tim kecil, Bicep masuk akal; kalau beberapa cloud atau layanan lain ikut, Terraform. Saya juga mengikuti alat yang sudah dipakai tim.",
      hint: "Bandingkan jangkauan platform dan urusan state.",
    },
  ];
