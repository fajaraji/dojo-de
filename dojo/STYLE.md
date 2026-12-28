# Panduan gaya tulis materi Dojo (v4)

Pembaca: orang yang baru masuk dunia data dan belum tahu istilah apa pun. Tujuan akhirnya siap kerja sebagai data engineer. Tulislah seperti teman yang jago menjelaskan di sebelah meja, bukan seperti buku manual.

Contoh jadi yang harus kamu baca sebelum menulis: `content/sql-05.js`.

## Lengkap dulu, lalu mudah

Pembaca memakai kursus ini untuk bekerja dan untuk ujian DP-700. Topik yang hilang merugikan mereka lebih besar daripada halaman yang panjang.

- Topik tidak pernah dibuang atau diringkas menjadi satu kalimat supaya bab lebih pendek. Kalau satu halaman terlalu panjang, tambah halaman. Kalau satu bab sudah sekitar 16 halaman, usulkan memecahnya menjadi dua bab.
- Mudah dibaca berarti dijelaskan pelan-pelan dari contoh kecil, bukan dikurangi isinya.
- Menyebut nama saja belum membahas. Untuk setiap topik, pembaca harus bisa menjawab: apa gunanya dengan kalimat biasa, bagaimana bentuk umumnya, seperti apa contohnya beserta hasilnya, kapan dipakai dan kapan memakai yang lain, dan apa yang salah kalau keliru memakainya. Untuk alat dan layanan, tambahkan: di menu atau berkas mana mengaturnya, nilai bawaannya, dan batasannya.
- Topik wajib bab baru ada di `tools/topik-bab.mjs`. Itu batas bawah. Tambahkan hal lain yang menurut dokumentasi resmi biasa dipakai bersama topik itu.

## Satu bab, satu kasus

Pilih satu kejadian di TokoKita dan ikuti dari bagian pertama sampai terakhir. Setiap bagian menjawab pertanyaan berikutnya yang wajar muncul dari kejadian itu. Pembaca harus merasa sedang menyelesaikan pekerjaan, dan perintah baru muncul karena dibutuhkan.

- Jumlah bagian mengikuti isinya: sebanyak yang dibutuhkan supaya setiap topik benar-benar dijelaskan.
- Satu bagian berisi satu gagasan utama dan bisa selesai dibaca dalam 3–6 menit (biasanya 150–550 kata). Gagasan kedua mendapat bagiannya sendiri.
- Judul bagian berupa pertanyaan atau kejadian: "Berapa pesanan yang memakai voucher?", bukan "COUNT(kolom) dan NULL". Nama teknisnya ditulis di `topik` bab.

## Isi satu bagian

Ini bahan yang tersedia, bukan urutan wajib. Pilih yang cocok, dan jangan membuka dua bagian berturut-turut dengan cara yang sama.

- **Pembuka** 1–3 kalimat: permintaan seseorang, angka yang aneh, pesan error, tabel yang janggal, tebakan yang ternyata salah, atau lanjutan langsung dari bagian sebelumnya. Definisi tidak pernah menjadi kalimat pertama.
- **Angka kecil dulu.** Tabel 3–9 baris yang bisa dihitung dengan tangan. Setelah cocok, baru jalankan untuk seluruh tabel.
- **Gagasan dulu, nama belakangan.** Tunjukkan hal yang terjadi, lalu sebut istilahnya: "Setiap kumpulan disebut **kelompok**."
- **Bacakan kodenya** dalam urutan yang masuk akal bagi manusia, bukan baris demi baris: "Ambil pesanan nomor 104487 sampai 104494, lalu hitung barisnya."
- **Tunjuk hasilnya.** Sebut baris atau angka mana yang penting dan kenapa.
- **Satu kesalahan nyata** dengan gejalanya dan cara membetulkannya. Kalau kesalahannya memunculkan error, pakai contoh yang sengaja gagal (`galat`).
- **Kaitan dengan pekerjaan**, kalau memang ada: kebiasaan tim data, pertanyaan wawancara, atau tiket kerja.
- **Bandingkan pilihannya** kalau ada beberapa cara untuk hal yang sama: tabel kecil berisi kapan memakai yang mana, dengan alasan yang bisa diperiksa.

Setiap bab punya paling sedikit satu permintaan berbahasa Inggris (`blockquote.tiket`), karena pembaca mengincar kerja jarak jauh untuk perusahaan UK. Jelaskan kata mana yang menentukan jawabannya.

## Bahasa

Sapa pembaca dengan "kamu". Kalimat pendek dengan pelaku yang jelas. Kata sehari-hari lebih baik daripada kata resmi: "membuang" bukan "mengeliminasi", "karena" bukan "dikarenakan".

| Kaku | Enak dibaca |
|---|---|
| `COUNT(*)` menghitung jumlah baris, apa pun isinya. `COUNT(kolom)` hanya menghitung baris yang kolom itu tidak NULL. | Tim pemasaran ingin tahu berapa pesanan yang memakai voucher. Kamu menulis `count(*)` dan menjawab 8. Mereka mengernyit, karena di tabelnya jelas terlihat cuma satu. |
| Kolom yang tidak dikelompokkan bisa punya banyak nilai berbeda di dalam satu kelompok, sehingga database tidak tahu nilai mana yang harus ditampilkan. | Coba isi sendiri baris untuk android. Jumlahnya 3. Lalu kolom `order_id` mau diisi yang mana: 104487, 104489, atau 104492? Satu kotak tidak bisa memuat tiga nilai. |
| HAVING menyaring kelompok berdasarkan hasil agregasi. | Tim pemasaran mau mengirim hadiah ke pelanggan yang memesan minimal 10 kali. Tinggal menyaring yang 10 ke atas dengan WHERE, kan? |

Aturan tetap:

1. Setiap istilah, singkatan, dan kata Inggris dijelaskan dengan kalimat biasa saat pertama muncul di kursus. Istilah penting masuk `terms`.
2. Tidak ada rujukan maju: jangan memakai perintah atau istilah yang baru diajarkan di bab sesudahnya. "Nanti kamu akan belajar X" juga tidak perlu.
3. Perumpamaan boleh, asal dari kehidupan sehari-hari, pendek, dan benar-benar cocok. Jangan memaksakan satu per bagian.
4. Tanpa kalimat pengumuman ("Mari kita bahas", "Pada bagian ini kita akan"), tanpa "bukan sekadar X, tetapi Y", tanpa rentetan kalimat patah untuk efek dramatis, tanpa penutup berisi motivasi.
5. Tanpa tanda pisah panjang (em dash). Pakai titik, koma, atau titik dua. Cetak tebal hanya untuk istilah baru dan satu kata kunci. Kutipan hanya untuk ucapan atau judul.
6. Kata terlarang: caveat, menyempit, worth noting, krusial.
7. Benda mati tidak punya pikiran. Error atau query boleh "menolak" dan "menghitung", tetapi laporan tidak "ingin tahu".

## Kasus bersama: delapan pesanan, Sabtu 21 September 2024

`where order_id between 104487 and 104494`. Pembaca akan mengenalinya sejak bab 1. Pakai baris ini kalau cocok; kalau bab butuh hal lain, cari sepotong kecil data asli yang lain dengan `tools/query.mjs`.

| order_id | Pelanggan, kota | Channel, jam | Status | Barang + ongkir | Keunikan |
|---|---|---|---|---|---|
| 104487 | Eko Harahap, Banjarmasin | android 11.16 | completed | 111.800 + 12.000 | pesanan biasa |
| 104488 | Putri Wibowo, Depok | web 13.03 | returned | 314.500 + 9.000 | 3 matras yoga (194.700) dikembalikan karena rusak |
| 104489 | Oki Hidayat, Medan | android 13.16 | completed | 166.900 + 15.000 | membeli Buku Belajar SQL |
| 104490 | Wulan Kusuma, Denpasar | ios 14.57 | completed | 1.234.500 + 0 | voucher GRATISONGKIR, nilai terbesar, 3 macam barang |
| 104491 | Hendra Halim, Tangerang | web 16.02 | completed | 140.700 + 9.000 | dibayar dua kali: ewallet 50.900 lalu transfer_va 98.800; dibantu agen 20 |
| 104492 | Budi Ramadhan, Semarang | android 17.01 | cancelled | 147.900 + 9.000 | uang 156.900 dikembalikan, tidak pernah dikirim |
| 104493 | Tono Tanjung, Medan | web 17.41 | completed | 727.100 + 18.000 | satu-satunya yang mendapat potongan harga (27.400) |
| 104494 | Wulan Hakim, Surabaya | web 18.36 | returned | 217.800 + 12.000 | tali skipping (50.900) dikembalikan karena rusak; dibantu agen 22 |

Hitungan yang sudah diperiksa: ongkir 84.000 (rata-rata 10.500; tanpa yang gratis 12.000). Nilai barang 3.061.200 dalam 14 baris isi pesanan. Pembayaran 9 baris: masuk 2.988.300 (8 transaksi, 7 pesanan), dikembalikan 156.900. Android 3 pesanan, ios 1, web 4. JOIN ke pembayaran membuat total ongkir 93.000, JOIN ke isi pesanan membuatnya 132.000. Ada dua Wulan dan dua pesanan dari Medan. Hari itu total 19 pesanan.

Sebut orang dengan perannya: direktur, tim keuangan, tim pemasaran, tim gudang, layanan pelanggan, data engineer senior. Tabel `app.staff` tidak mencatat bagian setiap manajer, jadi jangan memberi mereka jabatan karangan.

## Cek pemahaman

Setiap bagian ditutup satu pertanyaan (`cek`) berupa situasi, dengan 2–4 pilihan.

- Pilihan salah adalah kesalahan yang benar-benar sering dibuat orang, bukan jawaban konyol.
- Setiap pilihan punya `kenapa` 1–2 kalimat yang menjelaskan akibatnya, termasuk pilihan yang salah.
- Pembaca harus berpikir, bukan mencari kalimat yang sama di atasnya. Panjang pilihan kira-kira seimbang.
- Pilihan diacak saat tampil, jadi jangan menulis "pilihan pertama" atau "jawaban di atas".

## Sebelum selesai, baca sebagai pembaca baru

Baca keras-keras dari atas. Di setiap kalimat tanyakan: kata ini sudah pernah dijelaskan? Aku tahu dari mana angka ini? Kalau aku belum pernah melihat perintah ini, apakah aku bisa menjelaskan hasilnya ke orang lain? Kalimat yang tersendat saat dibaca keras-keras, tulis ulang.
