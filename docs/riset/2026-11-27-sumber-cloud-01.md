# Catatan sumber bab cloud-01 (tiket C01)

Dicek 27 Nov 2026 dengan WebFetch ke situs dokumentasi resmi (Context7 tidak dipakai, sesuai persetujuan pemilik kursus). Angka TokoKita dihitung dengan `tools/query.mjs` dan Python di Pyodide (mesin Dojo).

## Klaim tentang alat dan layanan

| # | Klaim di bab (ringkas) | URL resmi | Status |
|---|---|---|---|
| 1 | Cloud computing = penyediaan layanan komputasi lewat internet (VM, penyimpanan, database, jaringan) | https://learn.microsoft.com/en-us/training/modules/describe-cloud-compute/3-what-cloud-compute | cocok |
| 2 | Model berbasis pemakaian: bayar sumber daya yang dipakai; tanpa biaya awal; pay-as-you-go | https://learn.microsoft.com/en-us/training/modules/describe-cloud-compute/6-describe-consumption-based-model | cocok |
| 3 | Model tanggung jawab bersama; penyewa selalu bertanggung jawab atas data, perangkat, akun dan identitas | https://learn.microsoft.com/en-us/training/modules/describe-cloud-compute/4-describe-shared-responsibility-model | cocok |
| 4 | IaaS: penyedia mengurus perangkat keras, jaringan, keamanan fisik; penyewa mengurus OS, jaringan, database | https://learn.microsoft.com/en-us/training/modules/describe-cloud-service-types/2-describe-infrastructure-service | cocok |
| 5 | PaaS: penyedia juga mengurus OS dan platform; penyewa mengurus kode, data, hak akses | https://learn.microsoft.com/en-us/training/modules/describe-cloud-service-types/3-describe-platform-service | cocok |
| 6 | SaaS: aplikasi jadi (misalnya email); penyewa mengurus data dan akses | https://learn.microsoft.com/en-us/training/modules/describe-cloud-service-types/4-describe-software-service | cocok |
| 7 | Azure SQL Database = PaaS yang mengurus pembaruan, patch, cadangan, pemantauan | https://learn.microsoft.com/en-us/azure/azure-sql/database/sql-database-paas-overview | cocok |
| 8 | Fabric = platform analitik yang disediakan sebagai SaaS; tidak perlu akun Azure; penyimpanannya dibangun di atas ADLS (Gen2) | https://learn.microsoft.com/en-us/fabric/fundamentals/microsoft-fabric-overview | cocok |
| 9 | Fabric Data Warehouse memisahkan komputasi dari penyimpanan dan menyimpan data dalam format Delta Lake | https://learn.microsoft.com/en-us/fabric/fundamentals/microsoft-fabric-overview | cocok |
| 10 | Azure punya lebih dari 70 region; region di dalam geografi = batas lokasi data; pertimbangan latency dan data residency; tidak semua layanan ada di setiap region | https://learn.microsoft.com/en-us/azure/reliability/regions-overview | cocok |
| 11 | Region bucket S3 dipilih saat dibuat dan tidak bisa diganti; bucket/objek privat secara bawaan; bucket berisi objek, key = nama unik | https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html | cocok. Kalimat "objek tidak keluar dari region" dihapus demi panjang teks |
| 12 | Blob Storage = penyimpanan objek; susunan akun/container/blob; alamat `https://akun.blob.core.windows.net/container/blob`; akses lewat HTTP/HTTPS | https://learn.microsoft.com/en-us/azure/storage/blobs/storage-blobs-introduction | cocok |
| 13 | Cloud Storage: objek tidak bisa diubah setelah diunggah, hanya diganti; "folder" hanya bagian nama objek | https://docs.cloud.google.com/storage/docs/objects | cocok |
| 14 | Hierarchical namespace: folder sungguhan; ganti nama/hapus folder satu operasi; tanpa itu setiap blob diproses; dianjurkan untuk semua beban kerja analitik; tidak bisa dikembalikan ke flat namespace | https://learn.microsoft.com/en-us/azure/storage/blobs/data-lake-storage-namespace | cocok |
| 15 | Komputasi bisa lebih dari 85% total biaya di banyak beban kerja | https://learn.microsoft.com/en-us/azure/storage/blobs/data-lake-storage-namespace | cocok |
| 16 | ADLS = kemampuan di atas Blob Storage, dinyalakan lewat hierarchical namespace; hak akses per folder/berkas (RBAC + ACL POSIX) | https://learn.microsoft.com/en-us/azure/storage/blobs/data-lake-storage-introduction | cocok. "Dulu disebut ADLS Gen2" ditulis ulang menjadi "di sebagian dokumentasi disebut ADLS Gen2" (halaman ini menyebut nama sekarang tanpa "Gen2") |
| 17 | Managed disk = penyimpanan blok virtual untuk VM, seperti disk fisik | https://learn.microsoft.com/en-us/azure/virtual-machines/managed-disks-overview | cocok |
| 18 | Tingkat akses hot/cool/cold/archive; makin dingin makin murah simpan, makin mahal akses; minimum 30/90/180 hari; archive dipulihkan sampai 15 jam; data keluar region ditagih per GB | https://learn.microsoft.com/en-us/azure/storage/blobs/access-tiers-overview | cocok |
| 19 | VM: tetap merawat OS (patch); ditagih per jam menurut ukuran dan OS, per menit untuk jam tidak penuh; penyimpanan ditagih terpisah | https://learn.microsoft.com/en-us/azure/virtual-machines/overview | cocok |
| 20 | Shutdown dari dalam OS = Stopped (masih ditagih); Deallocated tidak ditagih untuk komputasi; disk dan jaringan tetap ditagih | https://learn.microsoft.com/en-us/azure/virtual-machines/states-billing | cocok |
| 21 | Azure Functions = serverless; pemicu berkas di blob storage atau jadwal; Flex Consumption dianjurkan, bayar sesuai pemakaian | https://learn.microsoft.com/en-us/azure/azure-functions/functions-overview | cocok |
| 22 | Azure Batch mengelola kumpulan node (VM) dan membagi tugas; Batch gratis, bayar VM/penyimpanan/jaringan | https://learn.microsoft.com/en-us/azure/batch/batch-technical-overview | cocok |
| 23 | Microsoft Entra ID = layanan identitas dan akses berbasis cloud | https://learn.microsoft.com/en-us/entra/fundamentals/what-is-entra | cocok |
| 24 | Entra ID dulu bernama Azure Active Directory (Azure AD) | https://learn.microsoft.com/en-us/entra/fundamentals/new-name | cocok |
| 25 | GitHub Actions butuh identitas beban kerja untuk mengakses langganan Azure | https://learn.microsoft.com/en-us/entra/fundamentals/what-is-entra | cocok |
| 26 | RBAC: role assignment = security principal + role definition + scope; jenis principal; 4 tingkat scope; turunan ke bawah | https://learn.microsoft.com/en-us/azure/role-based-access-control/overview | cocok |
| 27 | Least privilege, cakupan sempit, beri peran ke grup | https://learn.microsoft.com/en-us/azure/role-based-access-control/best-practices | cocok |
| 28 | Storage Blob Data Reader = baca; Storage Blob Data Contributor = baca, tulis, hapus | https://learn.microsoft.com/en-us/azure/role-based-access-control/built-in-roles/storage | cocok |
| 29 | Service principal = identitas aplikasi; app registration bisa diberi rahasia atau sertifikat | https://learn.microsoft.com/en-us/entra/identity-platform/app-objects-and-service-principals | cocok. "Diganti berkala" dihapus (tidak ada di halaman) |
| 30 | Managed identity: tanpa mengelola kredensial, kredensial tidak bisa dilihat, tanpa biaya tambahan; jenis service principal khusus | https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview | cocok |
| 31 | Key Vault: menyimpan token, kata sandi, sertifikat, kunci API; connection string disimpan di Key Vault, bukan di kode; autentikasi Entra ID, otorisasi RBAC; akses bisa dicatat | https://learn.microsoft.com/en-us/azure/key-vault/general/overview | cocok |
| 32 | Peran workspace Fabric Admin/Member/Contributor/Viewer; Viewer baca lewat SQL, tidak mengubah; Contributor buat/ubah item dan jalankan pipeline, tidak menambah orang | https://learn.microsoft.com/en-us/fabric/fundamentals/roles-workspaces | cocok |
| 33 | DP-700 menguji hak akses tingkat workspace dan item | https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/dp-700 | cocok |
| 34 | SKU F2–F8192; CU = satuan daya; F2 = 2 CU, F64 = 64 CU; dibeli lewat Azure, ditagih per detik minimal satu menit, tanpa komitmen; harga per region | https://learn.microsoft.com/en-us/fabric/enterprise/licenses | cocok |
| 35 | Pause: konten tidak tersedia; resume melanjutkan tagihan; sisa pemakaian yang diratakan ditagih saat dijeda | https://learn.microsoft.com/en-us/fabric/enterprise/pause-resume | cocok |
| 36 | Smoothing: pemakaian CU diratakan ke waktu sesudahnya | https://learn.microsoft.com/en-us/fabric/enterprise/throttling | cocok |
| 37 | Penyimpanan Fabric ditagih per GB, tidak memakai CU, tetap ditagih saat kapasitas dijeda | https://learn.microsoft.com/en-us/fabric/onelake/onelake-consumption | cocok (bab tidak menyebut nama OneLake karena istilah itu milik cloud-02) |
| 38 | Data masuk ke Azure gratis, data keluar ditagih per GB, data antarregion ditagih | https://azure.microsoft.com/en-us/pricing/details/bandwidth/ | cocok (angka 100 GB gratis per bulan tidak dipakai di bab) |
| 39 | Budget mengirim notifikasi, tidak menghentikan sumber daya; data biaya 8–24 jam | https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-acm-create-budgets | cocok |
| 40 | Partisi membatasi data yang dibaca query, lebih cepat dan lebih murah; folder gaya Hive `kolom=nilai` | https://docs.aws.amazon.com/athena/latest/ug/partitions.html | cocok |
| 41 | BigQuery: partisi menekan biaya dengan mengurangi byte yang dibaca | https://docs.cloud.google.com/bigquery/docs/partitioned-tables | cocok |
| 42 | Format kolom (Parquet) menghemat ruang simpan dan mengurangi data yang dibaca | https://docs.aws.amazon.com/athena/latest/ug/columnar-storage.html | ditulis ulang: "layanan query yang menagih per data yang dibaca" diganti "layanan query SQL di AWS" karena halaman harga Athena tidak dicek |
| 43 | `pq.write_to_dataset(table, root_path, partition_cols=...)` membuat subfolder `kolom=nilai` | https://arrow.apache.org/docs/python/generated/pyarrow.parquet.write_to_dataset.html | cocok |
| 44 | `pq.read_table(..., filters=...)`: folder partisi yang tidak cocok tidak dibaca | https://arrow.apache.org/docs/python/generated/pyarrow.parquet.read_table.html | cocok |

## Angka TokoKita

| Angka | Cara menghitung | Hasil |
|---|---|---|
| Tanggal pesanan berbeda / di Okt 2025 | `select count(distinct order_ts::date), count(distinct order_ts::date) filter (where order_ts>='2025-10-01') from app.orders` | 670 / 31 |
| Pesanan Okt 2025, jumlah bulan | `select count(*) filter (where order_ts >= '2025-10-01'), count(distinct to_char(order_ts,'YYYY-MM')) from app.orders` | 590 / 22 |
| Ukuran CSV vs Parquet (orders, order_items, web_events) | kode contoh di bab, Pyodide | 915.881 vs 352.799 (39%); 664.438 vs 191.344 (29%); 1.136.007 vs 396.163 (35%) |
| Ukuran partisi per bulan | kode contoh di bab, Pyodide | total 505.808 byte; `bulan=2025-10` 24.363 byte |

Tarif di soal cloud-01-09 dan -10 adalah angka buatan, ditandai "bukan harga Azure" di soal.
