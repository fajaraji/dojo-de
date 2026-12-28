// Soal bab cloud-01. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
    {
      id: "cloud-01-01", kind: "choice",
      prompt: "Tim TokoKita memakai Microsoft Fabric untuk gudang datanya. Masuk model layanan apa Fabric, dan apa yang tetap menjadi tanggung jawab tim?",
      options: [
        "IaaS; tim memasang dan memperbarui sendiri sistem operasi di server yang menjalankan Fabric",
        "PaaS; tim memasang sendiri mesin databasenya, lalu Microsoft yang mengurus isi data dan aksesnya",
        "SaaS; Microsoft mengurus infrastruktur dan aplikasinya, tim tetap memegang data, pengguna, dan hak akses",
        "SaaS; Microsoft bertanggung jawab atas semuanya, termasuk menentukan siapa di tim yang boleh melihat data",
      ],
      answer: 2,
      why: "Dokumentasi Fabric menyebutnya platform SaaS. Menurut model tanggung jawab bersama, di model apa pun penyewa tetap bertanggung jawab atas data serta akun dan identitas di lingkungannya. Jadi Microsoft tidak pernah bertanggung jawab atas siapa yang boleh membuka data: hak akses selalu urusan penyewa.",
      hint: "Ingat tiga hal yang selalu tanggung jawab penyewa.",
    },
    {
      id: "cloud-01-02", kind: "choice",
      prompt: "Kamu memasang PostgreSQL sendiri di sebuah mesin virtual Azure. Siapa yang bertanggung jawab memasang patch keamanan PostgreSQL dan sistem operasinya?",
      options: ["Microsoft, karena servernya ada di pusat data Microsoft", "Kamu, karena mesin virtual adalah IaaS", "Tidak ada; PostgreSQL di cloud diperbarui otomatis", "Microsoft untuk sistem operasi, kamu untuk PostgreSQL"],
      answer: 1,
      why: "Di IaaS, penyedia mengurus perangkat keras, jaringan fisik, dan keamanan fisik. Sistem operasi dan perangkat lunak yang kamu pasang di mesin virtual adalah tugasmu. Kalau tidak mau mengurusnya, pakai layanan database PaaS.",
      hint: "Siapa yang memasang PostgreSQL di mesin itu?",
    },
    {
      id: "cloud-01-03", kind: "choice",
      prompt: "Setiap malam, aplikasi kasir, aplikasi Android, dan sistem gudang TokoKita mengirim berkas CSV dan JSON yang nantinya dibaca beberapa mesin pengolah. Tempat penyimpanan apa yang paling cocok untuk berkas mentah itu?",
      options: [
        "Disk berukuran besar yang dipasang ke satu mesin virtual",
        "Penyimpanan objek, misalnya Azure Data Lake Storage",
        "Tabel di database aplikasi, satu kolom teks per berkas",
        "Laptop data engineer, lalu dibagikan lewat email",
      ],
      answer: 1,
      why: "Azure Data Lake Storage adalah Blob Storage dengan hierarchical namespace. Penyimpanan objek menyimpan berkas apa pun dalam jumlah besar dan bisa diakses lewat HTTPS oleh banyak mesin sekaligus. Hierarchical namespace menambahkan folder sungguhan yang dianjurkan untuk analitik. Disk hanya terpasang ke satu mesin, dan database bukan tempat untuk berkas mentah besar.",
      hint: "Berkasnya harus bisa dibaca beberapa mesin sekaligus.",
    },
    {
      id: "cloud-01-04", kind: "choice",
      prompt: "Pekerjaan pengolahan data menulis hasil ke folder sementara, lalu mengganti nama folder itu menjadi folder akhir. Kenapa langkah ganti nama ini jauh lebih cepat di Azure Data Lake Storage daripada di Blob Storage tanpa hierarchical namespace?",
      options: [
        "Karena Azure Data Lake Storage menaruh semua berkasnya di disk yang jauh lebih cepat daripada Blob Storage",
        "Karena tanpa hierarchical namespace, folder hanya awalan nama, jadi tiap objek disalin lalu dihapus",
        "Karena Azure Data Lake Storage tidak menyimpan metadata, sehingga tidak ada keterangan yang perlu diperbarui",
        "Tidak ada bedanya; keduanya sama cepat",
      ],
      answer: 1,
      why: "Dengan hierarchical namespace cukup satu operasi pada folder. Dokumentasi Azure menjelaskan bahwa penyimpanan objek biasa hanya meniru folder dengan garis miring di nama objek, sehingga operasi folder harus memproses setiap blob. Hierarchical namespace menjadikan ganti nama atau hapus folder satu operasi metadata.",
      hint: "Ingat contoh 670 objek pesanan dan folder raw/.",
    },
    {
      id: "cloud-01-05", kind: "choice",
      prompt: "Setelah selesai menjalankan skrip, kamu menekan Shut down di Windows yang berjalan di sebuah VM Azure. Bagaimana tagihan komputasinya?",
      options: [
        "Berhenti, karena sistem operasinya sudah mati dan tidak ada program yang jalan",
        "Tetap berjalan, karena VM berstatus Stopped dan masih menempati perangkat keras",
        "Berhenti, tetapi disk VM beserta seluruh isinya ikut terhapus saat mesin dimatikan",
        "Tagihan menjadi dua kali lipat sampai VM dinyalakan lagi",
      ],
      answer: 1,
      why: "Tagihan komputasi baru berhenti di status Stopped (deallocated). Menurut dokumentasi status VM Azure, mematikan VM dari dalam sistem operasinya menghasilkan status Stopped, yang masih ditagih. Status Deallocated melepas perangkat keras dan tidak ditagih untuk komputasi, walaupun disk dan jaringan tetap ditagih.",
      hint: "Bedakan Stopped dan Stopped (deallocated).",
    },
    {
      id: "cloud-01-06", kind: "choice",
      prompt: "Pipeline harian hanya perlu <b>membaca</b> berkas di container <code>raw</code> satu akun penyimpanan. Pemberian peran mana yang sesuai prinsip hak akses minimum?",
      options: [
        "Owner di tingkat subscription, supaya pipeline tidak pernah gagal karena izin",
        "Storage Blob Data Contributor di tingkat resource group",
        "Storage Blob Data Reader di container <code>raw</code>, diberikan ke managed identity pipeline",
        "Storage Blob Data Reader di tingkat management group",
      ],
      answer: 2,
      why: "Prinsip hak akses minimum: izin sekecil mungkin (hanya baca) di cakupan sesempit mungkin (satu container). Peran di cakupan luas berlaku juga untuk semua sumber daya di bawahnya, jadi kalau identitas pipeline dibobol, kerusakannya ikut meluas.",
      hint: "Dua hal yang dikecilkan: perannya dan cakupannya.",
    },
    {
      id: "cloud-01-07", kind: "choice",
      prompt: "Skrip Python di Azure Functions perlu kata sandi database pemasok yang berada di luar Azure. Cara mana yang paling aman?",
      options: [
        "Tulis kata sandinya di kode, lalu jadikan repo privat supaya orang luar tidak melihat",
        "Simpan di berkas .env lalu commit, karena repo hanya dibaca tim",
        "Simpan di Azure Key Vault, lalu izinkan managed identity Functions membacanya",
        "Kirim kata sandinya ke setiap anggota tim lewat chat supaya bisa dimasukkan saat dibutuhkan",
      ],
      answer: 2,
      why: "Key Vault menyimpan rahasia di satu tempat dengan akses yang diautentikasi Entra ID dan diotorisasi RBAC, sehingga rahasia tidak ada di kode atau repo. Managed identity membuat Functions bisa membaca rahasia itu tanpa menyimpan kredensial lain.",
      hint: "Rahasia tidak boleh ada di kode atau di riwayat Git.",
    },
    {
      id: "cloud-01-08", kind: "choice",
      prompt: "Tim menjeda (pause) kapasitas Fabric F8 setiap Jumat malam sampai Senin pagi. Apa yang masih ditagih selama akhir pekan?",
      options: [
        "Tidak ada sama sekali, karena seluruh layanan Fabric ikut berhenti",
        "Kapasitas F8 tetap ditagih penuh, hanya kontennya yang tidak bisa dipakai",
        "Penyimpanan data Fabric per GB; tagihan kapasitasnya berhenti",
        "Hanya laporan Power BI yang sempat dibuka pengguna selama akhir pekan",
      ],
      answer: 2,
      why: "Menurut dokumentasi Fabric, melanjutkan (resume) kapasitas juga melanjutkan tagihannya, dan data yang tersimpan tetap ditagih per GB selama kapasitas dijeda. Sisa pemakaian CU yang sudah diratakan (smoothing) ditagih saat penjedaan.",
      hint: "Penyimpanan dan komputasi ditagih terpisah.",
    },
    {
      id: "cloud-01-09", kind: "py",
      prompt: "Hitung perkiraan biaya bulanan dengan <b>tabel tarif buatan</b> di kode awal (angka contoh, bukan harga Azure). Pemakaian: 800 GB disimpan, VM menyala 10 jam per hari selama 22 hari kerja, 50 GB data keluar, 120 GB data masuk. Cetak lima baris dengan format <code>nama biaya</code>, urut: <code>penyimpanan</code>, <code>komputasi</code>, <code>keluar</code>, <code>masuk</code>, <code>total</code>. Biaya berupa bilangan bulat rupiah, misalnya <code>penyimpanan 320000</code>.",
      start: `tarif = {"simpan_per_gb": 400, "vm_per_jam": 3000, "keluar_per_gb": 1500, "masuk_per_gb": 0}

penyimpanan = 800 * tarif["simpan_per_gb"]
komputasi = 10 * tarif["vm_per_jam"]
keluar = 0
masuk = 120 * tarif["masuk_per_gb"]

print("penyimpanan", penyimpanan)
print("komputasi", komputasi)
print("keluar", keluar)
print("masuk", masuk)`,
      solution: `tarif = {"simpan_per_gb": 400, "vm_per_jam": 3000, "keluar_per_gb": 1500, "masuk_per_gb": 0}

penyimpanan = 800 * tarif["simpan_per_gb"]
komputasi = 10 * 22 * tarif["vm_per_jam"]
keluar = 50 * tarif["keluar_per_gb"]
masuk = 120 * tarif["masuk_per_gb"]

print("penyimpanan", penyimpanan)
print("komputasi", komputasi)
print("keluar", keluar)
print("masuk", masuk)
print("total", penyimpanan + komputasi + keluar + masuk)`,
      why: "Komputasi dihitung dari jam menyala: 10 × 22 = 220 jam × 3.000 = 660.000. Data keluar 50 × 1.500 = 75.000, data masuk 0 karena (seperti di Azure) data masuk gratis. Totalnya 1.055.000. Komputasi menjadi bagian terbesar, sesuai pola di banyak beban kerja.",
      hint: "Kode awal lupa mengalikan jumlah hari, belum menghitung data keluar, dan belum mencetak total.",
    },
    {
      id: "cloud-01-10", kind: "number",
      prompt: "Pakai tarif buatan yang sama (VM Rp 3.000 per jam). Seseorang lupa men-deallocate VM tadi, sehingga VM menyala 24 jam selama 30 hari, bukan 10 jam selama 22 hari kerja. Berapa rupiah <b>tambahan</b> biaya komputasi bulan itu?",
      answerPy: `print((24 * 30 - 10 * 22) * 3000)`,
      why: "24 × 30 = 720 jam, dibanding 220 jam yang dibutuhkan. Selisih 500 jam × 3.000 = 1.500.000 rupiah, lebih besar dari seluruh tagihan yang direncanakan. Karena itu anggaran dengan email peringatan dan jadwal mematikan mesin penting.",
      hint: "Hitung selisih jam, lalu kalikan tarif per jam.",
    },
    {
      id: "cloud-01-11", kind: "py",
      prompt: "Simpan <code>/data/raw/web_events.csv</code> sebagai <code>/kerja/web_events.parquet</code> (tanpa index). Cetak satu baris dengan format <code>CSV x byte, Parquet y byte, z%</code>, dengan z = ukuran Parquet dibagi ukuran CSV × 100, dibulatkan dengan <code>round()</code> ke bilangan bulat.",
      start: `import os
import pandas as pd

df = pd.read_csv("/data/raw/web_events.csv")
`,
      solution: `import os
import pandas as pd

df = pd.read_csv("/data/raw/web_events.csv")
df.to_parquet("/kerja/web_events.parquet", index=False)
csv = os.path.getsize("/data/raw/web_events.csv")
pq_ = os.path.getsize("/kerja/web_events.parquet")
print(f"CSV {csv} byte, Parquet {pq_} byte, {round(pq_ / csv * 100)}%")`,
      why: "<code>os.path.getsize</code> memberi ukuran berkas dalam byte. Di mesin Dojo hasilnya CSV 1136007 byte, Parquet 396163 byte, 35%. Berkas Parquet-nya sekitar dua pertiga lebih kecil, jadi biaya simpan per GB ikut turun.",
      hint: "Tulis dulu dengan <code>df.to_parquet(..., index=False)</code>, lalu ukur kedua berkas.",
    },
    {
      id: "cloud-01-12", kind: "py",
      prompt: "Kode awal menulis pesanan dengan partisi per bulan, tetapi membaca semua folder. Perbaiki supaya pembacaan hanya mengambil folder <code>bulan=2025-10</code> dengan argumen <code>filters</code>. Keluarannya satu baris: jumlah semua folder partisi yang tertulis dan jumlah baris yang dibaca, dipisah spasi.",
      start: `from pathlib import Path
import pandas as pd
import pyarrow as pa
import pyarrow.parquet as pq

o = pd.read_csv("/data/app/orders.csv")
o["bulan"] = o["order_ts"].str[:7]
pq.write_to_dataset(pa.Table.from_pandas(o, preserve_index=False), "/kerja/orders_part", partition_cols=["bulan"])

jumlah_folder = len(list(Path("/kerja/orders_part").iterdir()))
hasil = pq.read_table("/kerja/orders_part")
print(jumlah_folder, hasil.num_rows)`,
      solution: `from pathlib import Path
import pandas as pd
import pyarrow as pa
import pyarrow.parquet as pq

o = pd.read_csv("/data/app/orders.csv")
o["bulan"] = o["order_ts"].str[:7]
pq.write_to_dataset(pa.Table.from_pandas(o, preserve_index=False), "/kerja/orders_part", partition_cols=["bulan"])

jumlah_folder = len(list(Path("/kerja/orders_part").iterdir()))
hasil = pq.read_table("/kerja/orders_part", filters=[("bulan", "=", "2025-10")])
print(jumlah_folder, hasil.num_rows)`,
      why: "Hasilnya 22 590: ada 22 folder bulan, dan hanya 590 pesanan Oktober 2025 yang dibaca, bukan 12.007. Menurut dokumentasi pyarrow, folder partisi yang tidak cocok dengan filter tidak dibaca sama sekali. Athena dan BigQuery memakai prinsip yang sama untuk mengurangi data yang dibaca.",
      hint: "<code>filters</code> berisi list tuple <code>(kolom, operator, nilai)</code>.",
    },
    {
      id: "cloud-01-13", kind: "explain",
      prompt: "Jelaskan dengan kalimatmu sendiri apa arti pemisahan penyimpanan dan komputasi, dan dua keuntungannya bagi tim data TokoKita.",
      model: "Data disimpan sebagai berkas di penyimpanan objek, terpisah dari mesin yang mengolahnya. Mesin pengolah hanya dinyalakan saat ada pekerjaan. Keuntungan pertama: biaya. Penyimpanan dibayar per GB, dan komputasi, yang biasanya bagian terbesar, hanya dibayar saat menyala, jadi mesin bisa dimatikan di malam hari tanpa kehilangan data. Keuntungan kedua: fleksibel. Data yang terus bertambah tidak memaksa tim membeli mesin lebih besar, dan beberapa mesin seperti SQL, Python, dan Power BI bisa membaca berkas yang sama tanpa menyalinnya.",
      hint: "Pikirkan apa yang terjadi pada data saat mesin pengolahnya dimatikan.",
    },
    {
      id: "cloud-01-14", kind: "explain", level: "wawancara",
      prompt: "Pewawancara bertanya: \"Tagihan cloud tim data naik hampir dua kali lipat bulan ini. Apa yang kamu periksa, dan perubahan apa yang mungkin kamu usulkan?\"",
      model: "Pertama saya buka analisis biaya dan mengelompokkan tagihan per layanan dan per sumber daya, supaya tahu kenaikannya dari komputasi, penyimpanan, operasi, atau data keluar. Untuk komputasi, saya cari mesin yang menyala di luar jadwal, misalnya VM yang hanya dimatikan dari dalam sistem operasi sehingga belum deallocated, atau kapasitas yang tidak pernah dijeda. Untuk penyimpanan, saya cek data lama yang masih di tingkat hot dan bisa dipindah ke cool atau archive. Untuk data keluar, saya cek apakah ada mesin di region lain yang membaca data, atau ekspor ke luar cloud. Saya juga cek query yang membaca seluruh data karena berkasnya CSV atau tidak dipartisi. Usulan saya: matikan dan jadwalkan sumber daya yang menganggur, pindahkan komputasi ke region yang sama dengan data, simpan sebagai Parquet dengan partisi per tanggal, dan pasang anggaran dengan peringatan email. Saya juga akan menjelaskan bahwa anggaran hanya memberi peringatan, tidak menghentikan sumber daya.",
      hint: "Kelompokkan dulu menurut apa yang ditagih: penyimpanan, operasi, komputasi, data keluar.",
    },
    {
      id: "cloud-01-15", kind: "explain", level: "wawancara",
      prompt: "Pewawancara bertanya: \"Pipeline harian membaca berkas mentah dari Azure Data Lake Storage dan menulis hasilnya ke container lain. Bagaimana kamu mengatur identitas dan hak aksesnya?\"",
      model: "Pipeline tidak memakai akun pribadi siapa pun. Kalau pipeline berjalan di layanan Azure, saya beri managed identity, supaya tidak ada kata sandi atau kunci yang perlu disimpan. Identitas itu saya beri peran RBAC sesuai prinsip hak akses minimum: Storage Blob Data Reader hanya di container data mentah, dan Storage Blob Data Contributor hanya di container hasil, bukan Owner di subscription. Kalau pipeline butuh rahasia yang tidak bisa diganti identitas, misalnya kata sandi database di luar Azure, rahasia itu saya simpan di Key Vault dan hanya identitas pipeline yang boleh membacanya. Peran untuk manusia saya beri ke grup, bukan ke orang satu per satu, dan tidak ada rahasia di kode atau repo.",
      hint: "Jawab tiga hal: identitas apa, peran apa di cakupan mana, dan di mana rahasia disimpan.",
    },
    {
      id: "cloud-01-16", kind: "choice",
      prompt: "Tim data TokoKita memakai Azure untuk gudang datanya dan BigQuery milik Google untuk data iklan. Susunan ini disebut apa?",
      options: ["Multicloud", "Hybrid cloud", "Private cloud", "On-premises"],
      answer: 0,
      why: "Ada dua penyedia public cloud. Hybrid berarti server atau private cloud sendiri yang tersambung ke public cloud.",
      hint: "Hitung berapa penyedia public cloud yang dipakai.",
    },
    {
      id: "cloud-01-17", kind: "choice",
      prompt: "Syaratnya: data harus tetap bisa ditulis walaupun satu availability zone mati, tidak perlu salinan di region lain. Pilihan redundansi mana yang paling hemat di antara yang memenuhi?",
      options: ["LRS", "ZRS", "RA-GZRS", "GRS"],
      answer: 1,
      why: "ZRS menyalin secara sinkron ke beberapa zona dalam satu region. LRS hanya di satu pusat data. GRS memakai LRS di region utama, jadi satu zona mati bisa menghentikan tulisan sampai dialihkan. RA-GZRS memenuhi tetapi membayar region kedua yang tidak diminta.",
      hint: "Yang diminta tahan zona mati, bukan region mati.",
    },
    {
      id: "cloud-01-18", kind: "explain",
      prompt: "Direktur berkata, \"Data kita sudah GRS, jadi tidak perlu cadangan lagi.\" Jelaskan kenapa itu keliru.",
      model: "GRS menyimpan salinan di dua region, sehingga data selamat dari kerusakan perangkat atau bencana satu region. Tetapi setiap perubahan, termasuk penghapusan dan penulisan yang salah, diterapkan juga ke salinannya. Kalau skrip keliru menghapus folder, salinan di region kedua ikut kehilangan folder itu. Untuk mengembalikannya perlu cadangan atau versi lama yang disimpan terpisah.",
      hint: "Apa yang dilakukan penyimpanan terhadap salinan saat kamu menghapus berkas?",
    },
    {
      id: "cloud-01-19", kind: "choice",
      prompt: "Skrip pandas satu proses butuh memori lebih banyak daripada yang dimiliki VM-nya. Data masih akan muat di ukuran VM yang lebih besar. Langkah paling sederhana?",
      options: ["Scale up ke ukuran VM yang lebih besar", "Scale out dengan menambah dua VM", "Memindah VM ke availability zone lain", "Mengganti redundansi penyimpanan"],
      answer: 0,
      why: "Satu proses hanya memakai memori mesinnya sendiri, jadi VM tambahan tidak membantu tanpa menulis ulang skrip. Zona dan redundansi tidak menambah memori.",
      hint: "Program itu tidak bisa membagi pekerjaannya.",
    },
    {
      id: "cloud-01-20", kind: "choice",
      prompt: "Azure mengambil kembali Spot VM yang sedang mengolah data. Apa yang harus sudah disiapkan?",
      options: ["Pekerjaan bisa dilanjutkan dari hasil yang sudah disimpan", "Kontrak SLA yang lebih tinggi untuk Spot VM itu", "Peringatan anggaran supaya VM tidak diambil", "Ukuran VM yang dibuat lebih besar"],
      answer: 0,
      why: "Spot VM tidak punya SLA dan bisa diambil dengan pemberitahuan sekitar 30 detik. Yang melindungi pekerjaanmu adalah rancangan yang bisa diulang atau dilanjutkan. Anggaran dan ukuran VM tidak mencegah pengambilan.",
      hint: "Pemberitahuannya hanya sekitar 30 detik.",
    },
    {
      id: "cloud-01-21", kind: "number",
      prompt: "Tarif karangan: VM 0,25 per jam. VM dinyalakan 2 jam setiap hari selama 30 hari, lalu selalu dideallocate. Berapa biaya komputasinya sebulan?",
      answerPy: "print(2 * 30 * 0.25)",
      why: "60 jam menyala kali 0,25 sama dengan 15. Kalau VM itu hanya dimatikan dari dalam Windows, yang dihitung 720 jam, yaitu 180.",
      hint: "Hitung dulu jam menyala sebulan.",
    },
    {
      id: "cloud-01-22", kind: "choice",
      prompt: "Kamu ingin email sebelum uangnya benar-benar habis, berdasarkan perkiraan biaya sampai akhir bulan. Jenis peringatan anggaran mana?",
      options: ["Forecasted", "Actual", "Zone-redundant", "Deallocated"],
      answer: 0,
      why: "Forecasted menyala saat perkiraan biaya periode melewati ambang. Actual baru menyala setelah biayanya terjadi.",
      hint: "Yang dilihat perkiraan, bukan biaya yang sudah terjadi.",
    },
    {
      id: "cloud-01-23", kind: "choice",
      prompt: "Sebagian tim menulis tag proyek=Gudang, sebagian proyek=gudang. Apa risikonya saat tagihan dikelompokkan menurut tag?",
      options: ["Bisa terpecah menjadi dua kelompok", "Azure menolak tag yang kedua", "Kedua sumber daya berhenti ditagih", "Tag yang lama terhapus otomatis"],
      answer: 0,
      why: "Nilai tag membedakan huruf besar dan kecil, jadi laporan bisa memecah satu proyek menjadi dua. Nama tag tidak membedakannya, tetapi nilainya iya.",
      hint: "Perhatikan huruf besarnya.",
    },
  ];
