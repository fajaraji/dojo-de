# Catatan sumber bab career-02 (CV, LinkedIn, dan GitHub untuk data engineer)

Diperiksa 27 Nov 2026 dengan WebFetch ke situs resmi pemilik informasi. Context7 tidak dipakai (kuota habis; pemilik kursus menyetujui situs resmi sebagai sumber). Angka TokoKita dihitung dengan `node tools/query.mjs` dan dengan menjalankan kode bab di Pyodide (Node). Saran penulis ditandai "saran" di bab dan tidak tercantum di tabel klaim.

## Klaim tentang CV (National Careers Service, pemerintah UK)

| Klaim (ringkas) | URL resmi | Status |
|---|---|---|
| Bagian CV: kontak, perkenalan, riwayat pendidikan, riwayat kerja, referensi | https://nationalcareers.service.gov.uk/careers-advice/cv-sections | cocok |
| Pendidikan boleh setelah perkenalan kalau baru mulai berkarier; riwayat kerja boleh didahulukan kalau pengalaman banyak | https://nationalcareers.service.gov.uk/careers-advice/cv-sections | cocok |
| Kontak: nama, telepon, email, tautan profil jejaring kerja | https://nationalcareers.service.gov.uk/careers-advice/cv-sections | cocok |
| Tidak mencantumkan umur, tanggal lahir, status pernikahan, kewarganegaraan | https://nationalcareers.service.gov.uk/careers-advice/cv-sections | cocok |
| Foto | https://nationalcareers.service.gov.uk/careers-advice/cv-sections | ditulis ulang: halaman tidak membahas foto, bab menulis "halaman itu tidak membahas foto" |
| Perkenalan: beberapa baris pendek tentang siapa kamu dan apa yang ingin dikerjakan | https://nationalcareers.service.gov.uk/careers-advice/cv-sections | cocok |
| Riwayat kerja: terbaru di atas; pemberi kerja, jabatan, tanggal, 2–3 baris per pekerjaan | https://nationalcareers.service.gov.uk/careers-advice/cv-sections | cocok (halaman menyebut metode STAR; istilah STAR tidak dipakai di bab ini karena diajarkan di career-03) |
| Referensi "available on request"; jangan menulis kontak orang lain | https://nationalcareers.service.gov.uk/careers-advice/cv-sections | cocok |
| Huruf Arial, Times New Roman, Calibri, ukuran 11 atau lebih; judul dan butir | https://nationalcareers.service.gov.uk/careers-advice/cv-sections | cocok |
| Sesuaikan CV dengan iklan; lamaran pertama boleh menonjolkan keahlian dari proyek | https://nationalcareers.service.gov.uk/careers-advice/cv-sections | cocok |
| Panjang CV (misalnya 2 halaman A4) | https://nationalcareers.service.gov.uk/careers-advice/cv-sections | dihapus sebagai fakta: halaman resmi tidak menyebut jumlah halaman (angka "2 sisi A4" hanya ditemukan di situs dewan kota/kampus, bukan NCS). Bab menulis "halaman itu tidak menyebut jumlah halaman" + saran ringkas |

## Klaim tentang bekerja di UK (gov.uk)

| Klaim (ringkas) | URL resmi | Status |
|---|---|---|
| Mungkin perlu visa untuk datang ke UK untuk berkunjung, belajar, atau bekerja | https://www.gov.uk/check-uk-visa | ditulis ulang (awalnya menambah "periksa menurut kewarganegaraan", tidak dipastikan) |
| Skilled Worker visa: datang/tinggal di UK untuk pekerjaan yang memenuhi syarat dengan pemberi kerja yang disetujui Home Office; butuh certificate of sponsorship | https://www.gov.uk/skilled-worker-visa | cocok |
| Daftar jenis visa kerja (dibaca untuk konteks; bab hanya menyebut Skilled Worker) | https://www.gov.uk/browse/visas-immigration/work-visas | cocok |
| Pemberi kerja wajib memeriksa izin kerja pelamar di UK sebelum mempekerjakannya | https://www.gov.uk/check-job-applicant-right-to-work | cocok |
| Halaman-halaman di atas tidak membahas orang yang bekerja dari luar UK | https://www.gov.uk/check-job-applicant-right-to-work , https://www.gov.uk/skilled-worker-visa | cocok (dicek: tidak ada bagian tentang bekerja dari luar UK) |
| Status kerja menentukan hak dan kewajiban dalam hukum ketenagakerjaan; ada jenis worker, employee, self-employed and contractor, dll. | https://www.gov.uk/employment-status | cocok |
| Self-employed: menjalankan usaha sendiri dan bertanggung jawab atas untung rugi; tanda: mengirim invoice, membayar pajak sendiri, tanpa cuti berbayar | https://www.gov.uk/employment-status/selfemployed-contractor | cocok |
| Pajak penghasilan UK bagi orang yang tinggal di luar UK | https://www.gov.uk/tax-uk-income-live-abroad | dibaca, tidak dikutip: halaman tidak membahas penghasilan dari pekerjaan yang dilakukan di luar UK, jadi bab tidak membuat klaim pajak dan mengarahkan ke Direktorat Jenderal Pajak / konsultan |
| Selisih jam UK–Indonesia (GMT/BST) | https://www.gov.uk/when-do-the-clocks-change | dihapus: halaman tidak sempat diambil (batas pemakaian alat), bab hanya menyarankan menulis zona waktu (WIB) |

## Klaim tentang LinkedIn (linkedin.com/help)

| Klaim (ringkas) | URL resmi | Status |
|---|---|---|
| Headline: teks di bawah nama di bagian perkenalan; tampil di hasil pencarian; biasanya dibuat dari jabatan terbaru; boleh berbeda dari jabatan; langkah mengubah | https://www.linkedin.com/help/linkedin/answer/2901 | cocok |
| Batas jumlah karakter headline | (tidak ada di halaman resmi) | dihapus: hanya ditemukan di artikel pihak ketiga dengan angka berbeda-beda |
| Featured: memamerkan contoh hasil kerja; isi: unggahan, artikel, tautan, media; langkah Add profile section → Recommended → Add Featured | https://www.linkedin.com/help/linkedin/answer/111587 | cocok |
| Open to Work: preferensi jabatan, jenis lokasi, lokasi, tanggal mulai, jenis pekerjaan; pilihan All LinkedIn Members (bingkai #OpenToWork) atau Recruiters only (pengguna LinkedIn Recruiter); kerahasiaan tidak dijamin penuh | https://www.linkedin.com/help/linkedin/answer/a507508/let-recruiters-know-you-re-open-to-opportunities?lang=en-us | cocok |
| "LinkedIn Recruiter adalah alat berbayar" | (tidak dicek) | dihapus |
| Kolom Credential ID / Credential URL di bagian Licenses & certifications | https://www.linkedin.com/help/linkedin/answer/a567169 | dihapus: halaman bantuan memberi 404 saat diambil; bab menyarankan menempel tautan Microsoft Learn di Featured (fitur tautan di Featured sudah dicek) |

## Klaim tentang GitHub (docs.github.com)

| Klaim (ringkas) | URL resmi | Status |
|---|---|---|
| Profile README tampil kalau: nama repo = nama akun, publik, README.md di folder utama, tidak kosong; langkah membuat; README awal berisi templat | https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme | cocok |
| Pin sampai enam repo dan gist sekaligus; Customize your pins → Save pins | https://docs.github.com/en/account-and-profile/how-tos/profile-customization/pinning-items-to-your-profile | cocok |
| README biasanya menjelaskan apa yang dikerjakan proyek, kenapa berguna, cara memulai, tempat bantuan, siapa pengurusnya; urutan pencarian .github → root → docs; daftar isi otomatis dari judul | https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes | cocok |
| Empat bagian README portofolio (Problem, Architecture, How to run, Results) | (saran penulis, sesuai tiket R02) | ditandai saran di bab |
| Push protection memblokir push berisi rahasia sebelum masuk repo; untuk akun pribadi aktif bawaan untuk repo publik; tidak semua jenis rahasia dikenali | https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection | cocok |
| Rahasia yang ter-commit: langkah pertama cabut/ganti; menulis ulang riwayat tidak cukup karena clone/fork menyimpan commit lama | https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository | cocok |
| Tanpa lisensi berlaku hak cipta bawaan: orang lain tidak boleh menyalin, membagikan, membuat karya turunan; berkas lisensi di folder utama (LICENSE.txt / .md / .rst); GitHub membuat choosealicense.com; GitHub bukan pengacara | https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository | cocok |

## Klaim tentang sertifikasi (learn.microsoft.com)

| Klaim (ringkas) | URL resmi | Status |
|---|---|---|
| DP-700 → Microsoft Certified: Fabric Data Engineer Associate | https://learn.microsoft.com/en-us/credentials/certifications/fabric-data-engineer-associate/ | cocok |
| Langkah berbagi: Profile → Credentials → Certifications → View certification details → Share; disarankan dibagikan di LinkedIn, media sosial karier, tanda tangan email | https://learn.microsoft.com/en-us/credentials/certifications/cred-share-validate | cocok |
| Supaya bisa diverifikasi, profil Learn harus publik; mode Private menyembunyikan nama dan pencapaian dan mencegah orang membuka profil | https://learn.microsoft.com/en-us/credentials/certifications/cred-share-validate | cocok |
| Kredensial terverifikasi bertanda Online Verifiable | https://learn.microsoft.com/en-us/credentials/certifications/cred-share-validate | cocok |
| Ujian bukan kredensial; ujian lulus tampil di transcript; transcript bisa dibagikan (Share link) atau disimpan PDF | https://learn.microsoft.com/en-us/credentials/certifications/cred-share-validate | cocok |
| Sertifikasi associate diperbarui tiap tahun gratis lewat asesmen daring; jendela kelayakan enam bulan; lulus → diperpanjang satu tahun | https://learn.microsoft.com/en-us/credentials/certifications/renew-your-microsoft-certification | ditulis ulang (awalnya "enam bulan sebelum kedaluwarsa"; halaman hanya menyebut "six-month eligibility window") |
| Badge Credly untuk sertifikasi Microsoft | (hanya jawaban komunitas Microsoft Q&A, saling bertentangan) | tidak dipakai |

## Angka TokoKita

| Angka di bab | Cara menghitung | Hasil |
|---|---|---|
| 12.007 pesanan, 28.495 baris pesanan, 22 bulan laporan keuangan | `select count(*)` dari `app.orders`, `app.order_items`, `raw.finance_monthly`; sama dengan keluaran contoh Python | cocok |
| Nilai bersih Rp 5.782.717.000 | `select sum(qty*unit_price-discount) from app.order_items` | cocok |
| Selisih keuangan −Rp 213.285.700 | `sum(gross_sales)` = 5.569.431.300 dikurangi 5.782.717.000 | cocok |
| Pecahan selisih +141.943.000, −353.685.100, −1.543.600, sisa 0 | dari bab capstone-a (dihitung di sana); dicek bahwa jumlahnya = −213.285.700 | cocok |
| 3 dimensi, 2 tabel fakta, 10 uji kualitas | struktur dan tabel uji di bab capstone-a | cocok |
| 747 pesanan cancelled, 6,2% | `count(*) ... group by status` dan `round(100.0*count(*) filter (where status='cancelled')/count(*),1)` | cocok |
| Nilai bersih pesanan completed Rp 5.244.095.600 (5.244,1 juta) | join `app.order_items` + `app.orders` where status='completed' | cocok |
