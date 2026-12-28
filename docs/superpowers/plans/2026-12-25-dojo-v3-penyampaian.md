# Dojo v3: penyampaian yang mudah dan tidak kaku

> Diganti rencana v4 (`2026-12-28-dojo-v4-kelengkapan.md`) pada 28 Desember 2026. Dua keputusan di sini terbukti keliru: berkas contoh dijadikan patokan tanpa diperiksa kelengkapannya, dan V11 tidak menambah topik yang belum ada dengan alasan sudah dibahas di materi lain yang belum selesai.

Tanggal: 25 Desember 2026. Dasar: permintaan pemilik kursus ("benerin lagi dojo-de … contoh penyampaian mudah banget dipahami dan gak kaku … iterasi terus sampai gak nemu bug, posisikan sebagai user … sesuai best practice serta job ready gak").

Patokan gaya: berkas contoh DP-700 milik pemilik kursus (tidak disimpan di repo). Isi teknis v2 sudah diperiksa ke dokumentasi resmi dan tetap dipakai; yang dirombak adalah cara menyampaikannya.

## Temuan saat membaca v2 sebagai pembaca baru

1. Bab dibuka dengan daftar tujuan berisi kode dan daftar istilah, sebelum ada masalah yang perlu diselesaikan.
2. Setiap bagian dimulai dari definisi, lalu contoh. Judulnya nama perintah ("COUNT(*), COUNT(kolom), dan NULL").
3. Angka contoh berasal dari 12.007 baris, jadi pembaca tidak bisa menghitungnya sendiri untuk memastikan ia paham.
4. Hasil contoh tersembunyi sampai tombol diklik.
5. Satu bab adalah satu halaman yang sangat panjang, dan 11–20 soal menumpuk di ujung.
6. Pilihan ganda yang salah hanya dibalas "baca lagi pertanyaannya".
7. Halaman depan tidak memberi peta belajar dan tidak bisa melanjutkan dari posisi terakhir.

## Pola baru

Aturannya ada di `dojo/STYLE.md`: satu kasus per bab, tabel kecil yang bisa dihitung dengan tangan, gagasan dulu baru istilah, hasil langsung terlihat, satu kesalahan nyata, dan satu pertanyaan situasi yang menjelaskan setiap pilihan. Bahan itu dipilih sesuai kebutuhan bagian, bukan urutan wajib.

Kasus bersama: delapan pesanan Sabtu, 21 September 2024 (`order_id` 104487–104494). Di dalamnya ada pesanan batal yang uangnya kembali, dua retur, satu pesanan yang dibayar dua kali, satu gratis ongkir, dan dua yang dibantu agen.

## Bentuk halaman baru

- Satu bagian per layar (`#sql-05/3`), bilah kemajuan bersegmen, pemilih bagian, tombol "Lanjut · judul berikutnya", dan pilihan "Baca utuh".
- Hasil contoh tampil tanpa klik, dari rekaman yang dibuat dan diperiksa alat; tombol "Jalankan" tetap menjalankan mesin sungguhan, dan kode contoh bisa diubah.
- Halaman terakhir bab: latihan campuran, lalu rangkuman (yang sekarang bisa kamu lakukan, istilah, padanan SQL Server).
- Halaman depan: peta delapan bagian dan tombol "Lanjutkan" ke posisi terakhir.
- Progres lama (`dojo2:progress`, id soal) tetap berlaku. Id soal tidak berubah.

## Format berkas

`content/<id>.js` berisi materi; `content/soal/<id>.js` berisi `drills` (dipindah apa adanya); `content/hasil/<id>.json` berisi rekaman hasil contoh (dibuat alat).

```js
sections: [{
  title: "…",                      // pertanyaan atau hasil, bukan nama perintah
  isi: [
    "<p>…</p>",                    // teks
    { tabel: "select …", judul, sorot, tambah, batang },  // tabel kecil dari database, 2–12 baris
    { sql: "…", note, setup, tebak },                     // contoh SQL
    { lang: "py" | "shell" | "file", code, note },        // contoh lain
    { langkah: [{ t, tabel }, …] },                       // peragaan langkah demi langkah
    { banding: [{ nama, sql, t }, …] },                   // beberapa query atas data yang sama
    { sql: "…", galat: "42803" },                         // contoh yang sengaja gagal
  ],
  cek: { q, opsi: [{ t, benar, kenapa }, …] },
  latihan: ["sql-05-05"],
}]
```

## Daftar tiket

| Tiket | Isi | Model | Syarat lulus (semua dicek dengan menjalankan perintah) |
|---|---|---|---|
| V01 | Format v3: `app/bagian.js`, `app/tabel.js`, pindah `drills` ke `content/soal/` | orchestrator | 51 bab tetap lulus `check-content`; jumlah soal tetap 783 dan urutan id sama dengan commit `ff6a940` |
| V02 | Halaman bab per bagian, hasil langsung tampil, contoh bisa diubah, umpan balik tiap pilihan, baca utuh | orchestrator | Uji di browser: maju/mundur, tautan langsung, soal lama masih tercatat selesai, layar 375 px tanpa geser ke samping |
| V03 | Halaman depan (peta + lanjutkan) dan daftar bab yang bisa dilipat | orchestrator | Uji di browser: "Lanjutkan" membuka bagian terakhir setelah halaman dimuat ulang |
| V04 | Pemeriksa v3 + pembuat rekaman hasil + uji otomatis | orchestrator | `node --test tools/tests/` lulus; rekaman yang basi, `cek` tanpa penjelasan, dan soal yang memakai perintah sebelum bagiannya membuat pemeriksa gagal |
| V05 | `STYLE.md` dan `AUTHORING.md` v3 | orchestrator | Penasihat tidak menemukan aturan yang bertentangan |
| V06 | Empat bab percontohan: sql-05 (SQL), py-02 (Python), tools-02 (perintah laptop), cloud-02 (konsep dan layanan) | orchestrator | Lulus pemeriksa; pembaca baru (model murah, hanya diberi teks) menjawab benar semua `cek` dengan mengutip kalimat pendukungnya, tanpa menandai istilah yang belum dijelaskan |
| V07 | Bagian 1–2: 21 bab lain | sonnet, 2–3 bab per pekerja | Lulus pemeriksa; lulus uji pembaca baru; dibaca orchestrator |
| V08 | Bagian 3–4: 10 bab lain | sonnet | sama |
| V09 | Bagian 5–6: 10 bab lain | sonnet | sama |
| V10 | Bagian 7–8: 7 bab | sonnet | sama |
| V11 | Cek kesiapan kerja: bandingkan kurikulum dengan daftar materi DP-700 dan kebutuhan data engineer; tutup celah yang penting | sonnet + orchestrator | Daftar celah dengan keputusan per butir |
| V12 | Uji seluruh situs di browser sebagai pembaca, perbaiki, ulangi sampai satu putaran penuh tanpa temuan | orchestrator | Semua contoh jalan di browser; tidak ada galat di konsol; satu putaran tanpa temuan baru |
| V13 | Rilis dan periksa situs live | orchestrator | `#uji` lulus di situs live; tiga bab dibuka di situs live |

Aturan token: pekerja hanya menulis berkas materi (soal tidak ditulis ulang), paling banyak 3 pekerja sekaligus, dan Opus hanya untuk bab yang dua kali gagal di Sonnet.

## Tinjauan penasihat atas rencana (25 Des 2026)

Diterima:

- Tujuh langkah tetap akan menjadi cetakan baru yang kaku. Diganti menjadi bahan yang dipilih, satu kasus bersambung per bab, dan larangan membuka dua bagian berturut-turut dengan cara yang sama.
- Delapan pesanan pertama tidak punya keanehan yang menarik. Diganti delapan pesanan berurutan yang punya (usulan penasihat memakai nomor yang terpencar; dipilih yang berurutan supaya syaratnya pendek).
- Peran, bukan nama orang: `app.staff` tidak mencatat bagian setiap manajer.
- Blok pembanding (`banding`), contoh yang sengaja gagal (`galat`), dan satu permintaan berbahasa Inggris per bab.
- Bandingkan otomatis dengan versi lama (`tools/banding-versi.mjs`): fakta yang hilang dan angka baru tanpa bukti.
- Model pembaca wajib mengutip kalimat pendukung untuk setiap jawaban.
- Percontohan untuk bab perintah laptop (tools-02), dan percontohan sejenis untuk setiap pekerja.
- Empat penjelasan soal yang masih menyebut urutan pilihan (sql-13-02, tools-02-10, cloud-01-01, career-02-01) sudah dibetulkan.
- Bab cloud dan adv-01 didahulukan karena dekat dengan ujian DP-700. Celah yang ditutup di V11: latihan menangani pipeline yang gagal, dan soal KQL.

Ditolak:

- Menunggu persetujuan pemilik kursus setelah percontohan. Pemilik sudah meminta pekerjaan berjalan sampai selesai tanpa berhenti di tengah.
- Larangan membuka bagian dengan definisi diturunkan menjadi peringatan saja. Tetap dijadikan syarat, karena itu sumber utama kekakuan di v2 dan mudah dipenuhi.

## Cek kesiapan kerja (V11, 25 Des 2026)

Kurikulum dibandingkan dengan daftar keterampilan resmi DP-700 (berlaku 19 Oktober 2026) dan pekerjaan harian data engineer.

| Celah | Keputusan |
|---|---|
| Menangani pipeline yang gagal dari pesan masuk sampai kabar balasan | Ditambah: adv-04 bagian 9 dan 10, tiga soal (isi ulang tanpa baris dobel, pemeriksaan volume, kabar dalam bahasa Inggris) |
| KQL hanya disebut sekilas | Ditambah: cloud-05 bagian 7, tiga soal. KQL dibaca langkah demi langkah dan dipasangkan dengan SQL yang bisa dijalankan |
| Memeriksa kode rekan (code review) | Ditambah: tools-02 bagian 9, dua soal dengan bug sungguhan (ongkir terhitung ganda, hari terakhir bulan hilang) |
| Pembaca mencoba membuka internet dari Python di browser | Pesan errornya dijelaskan dengan bahasa sehari-hari |
| Khusus Eventhouse dan Eventstream (native table lawan shortcut, query acceleration, membaca error ingest, optimasi) | Tidak ditambah. Sudah dibahas di materi persiapan DP-700 yang terpisah, dan terlalu khusus untuk kursus ini |
| DAX, alat baru di luar daftar, dan soal tambahan dalam jumlah besar | Tidak ditambah. Bab yang ada sudah menutup pekerjaan harian; latihan yang lebih banyak tidak menambah keterampilan baru |

## Status tiket (25 Des 2026)

| Tiket | Status | Bukti |
|---|---|---|
| V01 sampai V05 | lulus | Dirilis di commit `ad1d589` |
| V06 sampai V10 | lulus | 51 bab ditulis ulang (`ad1d589`, `c5cef17`); pembaca model kecil yang hanya melihat teks menjawab 403 dari 405 cek pemahaman dengan benar, dan temuannya diperbaiki |
| V11 | lulus | Tabel keputusan di atas |
| V12 | lulus | Di browser: 485 contoh dan 804 soal dijalankan, 500 halaman diperiksa pada lebar 375 px, jam ujian, batas 15 detik, tombol Hentikan (SQL dan Python), dan 60 tautan antarbab |
| V13 | lulus | Commit `2a8aa8e` tayang; di situs live `#uji` lulus 8 dari 8, dan 52 contoh di lima bab dijalankan tanpa masalah |
| V14 Temuan tinjauan akhir penasihat | lulus | Sepuluh temuan diperiksa ke berkas dan data, lalu diperbaiki (lihat di bawah) |
| V15 Jalur tanpa Docker di laptop | lulus, tetapi langkahnya belum dicoba di codespace sungguhan | tools-03 bagian 4, dan padanan bash di tools-04, pipe-03, pipe-04, adv-01, adv-02, career-01 |
| V16 Pembaca uji kedua untuk halaman yang baru ditulis | lulus | Dua puluh dua temuan diperbaiki (lihat "Putaran pembaca uji kedua"). Sesudahnya: 51 bab lulus `check-content`, 123 uji otomatis lulus, 501 halaman lolos di lebar 375 px, serta 121 contoh dan 192 soal di 12 bab yang berubah dijalankan di browser tanpa masalah |

## Tinjauan akhir penasihat (25 Des 2026)

Penasihat membaca enam bab dan menilai kursus "boleh dipakai mulai bab 1, tetapi jangan disebut siap kerja sebelum nomor 1 sampai 6 diperbaiki". Kesepuluh temuannya terbukti benar.

| Temuan | Perbaikan |
|---|---|
| Aturan "syarat tabel kanan ditaruh di ON" tidak menyebut pengecualian `IS NULL` | Pengecualiannya ditulis di teks dan rangkuman sql-06 |
| Baris yang berlipat diajarkan dengan "bagi 2" | Diganti: jumlahkan setiap tabel sendiri-sendiri. Soal sql-06-10 diganti menjadi mencari pesanan yang punya lebih dari satu barang dan lebih dari satu pembayaran |
| Catatan di bawah contoh hanya membacakan angka | 458 catatan disaring, sekitar 19 ditulis ulang supaya menjelaskan alasannya |
| Kabar "sudah pulih" dikirim sebelum dashboard dibuka | adv-04 menambah langkah membangun ulang ringkasan dan membuka dashboard |
| Berkas terlambat dijawab dengan coba lagi lalu sukses | Diganti: tunggu sampai batas waktu, lalu gagal dan kirim alert |
| Titik desimal di hasil bisa dibaca sebagai titik ribuan | Dijelaskan di sql-01 |
| Contoh Python per channel memakai tiga list yang harus sejajar | Diganti list berisi dict; `zip()` diajarkan sendiri dulu |
| Review kode tidak menanyakan pesanan batal | Ditambahkan sebagai pertanyaan, dengan alasannya |
| Jadwal pukul 23:10 memuat hari yang belum selesai | Seluruh jadwal adv-04 dipindah ke sesudah tengah malam, dengan bukti pesanan pukul 23:15 dari datanya |
| Aturan huruf besar kecil di KQL terlalu umum | Dibedakan antara nama tabel atau kolom dan isi teks |

Dua usulan diterapkan dengan cara lain. Terjemahan istilah Inggris tidak dihapus, tetapi dimasukkan ke dalam kalimat, karena pemilik kursus meminta setiap istilah dijelaskan. Kalimat "di tempat kerja biasanya sesudah tengah malam" tidak ditulis karena tidak ada sumbernya; alasannya ditunjukkan dari data.

Peringatan penasihat yang tetap berlaku: pembaca uji adalah model kecil yang sudah mengenal SQL dan Python, jadi 403 dari 405 tidak membuktikan bahwa pemula paham.

Yang tidak bisa diuji di sini: perintah yang butuh Docker, Kafka, Airflow, Spark, Terraform, dbt, MongoDB, Redis, Fabric, atau GitHub Actions sungguhan. Bagian itu dicocokkan dengan dokumentasi resmi saja. Berkas `dojo/data/tokokita-sqlserver.sql`, contoh T-SQL, dan contoh KQL juga belum pernah dijalankan di mesin aslinya.

## Putaran pembaca uji kedua (25 Des 2026)

Pembaca baru (model kecil, hanya melihat teksnya) membaca empat potongan bab yang baru diubah. Yang terbukti benar dan diperbaiki:

- adv-04-09 adalah satu-satunya dari 804 soal yang butuh perintah yang belum diajarkan (`extract(epoch from …)`). Dicari dengan mencocokkan setiap jawaban ke materi sampai bab itu. Penjelasan dan contohnya ditambahkan di adv-04 bagian 8.
- Halaman syarat Docker menyebut syarat tanpa cara memeriksanya. Diganti tiga perintah, tabel arti hasilnya, dan apa yang dilakukan kalau tidak cocok. Ketiga perintah dicoba di Windows 11.
- sql-06-01 menuntut perkalian baris sebelum halaman yang menjelaskannya. Soalnya dipindah satu halaman, dan tempatnya diisi soal baru sql-06-13 (jumlah soal menjadi 805).
- Dua kalimat di sql-06 bisa dibaca dengan dua arti, dan beberapa langkah di adv-04 menyuruh membuka sesuatu tanpa menyebut tempatnya.
- Kata yang belum pernah dijelaskan di mana pun: dashboard, localhost, bug, script, deploy, feature branch. Dijelaskan saat pertama dipakai atau diganti kata biasa.
- Di layar 375 px, 38 halaman punya tabel yang memotong kata di tengah. Kode di dalam tabel sekarang pindah baris sesudah tanda sambung (`titikPutus` di `app/tabel.js`), dan `uji-browser.mjs` memeriksanya.

Yang tidak diikuti, karena pembaca hanya melihat potongan bab: istilah yang sudah dijelaskan di bab sebelumnya (`TypeError`, `transfer_va`), cara membuat repo (ada di tools-02), dan nomor bab yang tidak bisa ia cocokkan.

Putaran penuh terakhir, pada isi commit `2778cd1`: 491 contoh dan 805 soal dijalankan lewat tombolnya di 501 halaman, tanpa masalah.
