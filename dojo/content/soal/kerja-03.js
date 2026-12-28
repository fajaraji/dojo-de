// Soal bab kerja-03. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.

// Langkah menjalankan permintaan hapus pelanggan 579 (dipakai di halaman pembuktian dan soal).
export const SIAP_HAPUS = `update app.customers
set full_name = 'Dihapus', email = 'dihapus-579@invalid.example', phone = null,
    signup_date = date_trunc('month', signup_date)::date
where customer_id = 579;
update raw.customer_snapshot
set full_name = 'Dihapus', email = 'dihapus-579@invalid.example'
where customer_id = 579;
delete from raw.web_events where customer_id = 579;`;

export const drills = [
  {
    id: "kerja-03-01", kind: "choice",
    prompt: "Sebuah tabel hanya berisi <code>customer_id</code> dan daftar pesanan, tanpa nama. Tim yang sama bisa mencocokkan nomor itu ke tabel pelanggan. Data di tabel itu:",
    options: ["Masih data pribadi", "Bukan data pribadi lagi", "Data publik", "Data milik processor"],
    answer: 0,
    why: "Orangnya masih bisa dikenali dengan informasi tambahan yang tersedia. Data seperti ini paling jauh disebut pseudonim, dan aturan data pribadi tetap berlaku.",
    hint: "Bisakah seseorang dikenali dengan menggabungkannya?",
  },
  {
    id: "kerja-03-02", kind: "multi",
    prompt: "Menurut daftar <b>special category</b> di UK GDPR Article 9, mana yang termasuk? Pilih dua.",
    options: ["Informasi kesehatan", "Saldo rekening bank", "Keanggotaan serikat pekerja", "Alamat rumah"],
    answer: [0, 2],
    why: "Kesehatan dan keanggotaan serikat pekerja ada di daftar Article 9. Saldo rekening dan alamat tetap data pribadi yang perlu dijaga, tetapi tidak ada di daftar itu. UU PDP Indonesia berbeda: data keuangan pribadi termasuk data spesifik.",
    hint: "Data yang sensitif belum tentu ada di daftar Inggris.",
  },
  {
    id: "kerja-03-03", kind: "match",
    prompt: "TokoKita memakai layanan pengirim email. Pasangkan setiap pihak atau tindakan dengan perannya.",
    rows: ["TokoKita memutuskan siapa yang dikirimi dan untuk apa", "Layanan email mengirim sesuai perintah tertulis TokoKita", "Layanan email memakai daftar itu untuk iklannya sendiri", "TokoKita menyimpan data karyawannya sendiri"],
    choices: ["Controller", "Processor"],
    answer: [0, 1, 0, 0],
    why: "Yang menentukan tujuan dan cara adalah controller. Processor bertindak atas nama controller. Begitu layanan email menentukan tujuannya sendiri, ia diperlakukan sebagai controller untuk pemakaian itu.",
    hint: "Siapa yang menentukan untuk apa datanya dipakai?",
  },
  {
    id: "kerja-03-04", kind: "choice",
    prompt: "TokoKita memberikan alamat pelanggan ke kurir supaya barang yang sudah dipesan sampai. Dasar hukum yang paling pas:",
    options: ["Pelaksanaan kontrak", "Persetujuan", "Kepentingan vital", "Tugas untuk kepentingan umum"],
    answer: 0,
    why: "Pengiriman memang bagian dari pesanan yang dibuat pelanggan. Meminta persetujuan untuk hal yang wajib dilakukan menimbulkan masalah: kalau dicabut, pesanan tidak bisa dipenuhi.",
    hint: "Tanpa alamat, apakah janji kepada pelanggan bisa dipenuhi?",
  },
  {
    id: "kerja-03-05", kind: "sql",
    prompt: "Pelanggan <code>579</code> meminta salinan datanya. Tampilkan jumlah barisnya di tiga tempat sebagai dua kolom, <code>sumber</code> dan <code>baris</code>, dengan nilai sumber <code>orders</code>, <code>web_events</code>, dan <code>customer_snapshot</code>, diurutkan menurut <code>sumber</code>.",
    start: "select 'orders' as sumber, count(*) as baris\nfrom app.orders\nwhere customer_id = 579;",
    solution: `select 'orders' as sumber, count(*) as baris from app.orders where customer_id = 579
union all
select 'web_events', count(*) from raw.web_events where customer_id = 579
union all
select 'customer_snapshot', count(*) from raw.customer_snapshot where customer_id = 579
order by sumber;`,
    ordered: true,
    checkNames: true,
    why: "Data seseorang tersebar. customer_snapshot punya 10 baris, orders 4, dan web_events 9. Permintaan salinan yang hanya melihat tabel pelanggan akan tertinggal banyak.",
    hint: "Gabungkan tiga SELECT dengan UNION ALL.",
  },
  {
    id: "kerja-03-06", kind: "yesno",
    prompt: "Tentang permintaan salinan data (subject access request) di UK GDPR, nyatakan benar atau tidak.",
    statements: ["Jawaban diberikan dalam satu bulan, dan bisa diperpanjang dua bulan untuk permintaan yang rumit atau banyak.", "Permintaan harus memakai formulir resmi dan menyebut nomor pasal.", "Kalau ada keraguan yang wajar tentang identitas peminta, controller boleh meminta keterangan tambahan."],
    answer: [true, false, true],
    why: "Waktunya satu bulan menurut Article 12A, dengan perpanjangan dua bulan yang harus diberitahukan beserta alasannya. Pemastian identitas diperbolehkan oleh Article 12. Tidak ada kewajiban menyebut nomor pasal.",
    hint: "Ingat angka satu dan dua bulan.",
  },
  {
    id: "kerja-03-07", kind: "number",
    prompt: "Berapa pelanggan yang menjadi satu-satunya orang dengan gabungan <code>city_id</code> dan <code>signup_date</code> miliknya?",
    answerSql: "select count(*) from (select city_id, signup_date from app.customers group by 1, 2 having count(*) = 1) as tunggal;",
    why: "Ada 1375 gabungan yang hanya dimiliki satu orang, dari 1500 pelanggan. Menghapus nama saja tidak membuat mereka tidak dikenali.",
    hint: "GROUP BY dua kolom, lalu HAVING COUNT(*) = 1, lalu hitung kelompoknya.",
  },
  {
    id: "kerja-03-08", kind: "number",
    prompt: "Sebelum dihapus, berapa baris di <code>raw.customer_snapshot</code> yang menyimpan email pelanggan <code>579</code>?",
    answerSql: "select count(*) from raw.customer_snapshot where customer_id = 579 and email is not null;",
    why: "Ada 10 baris, satu untuk setiap potret bulanan. Salinan lama seperti ini sering terlewat saat menghapus.",
    hint: "Hitung baris di tabel potret untuk pelanggan itu.",
  },
  {
    id: "kerja-03-09", kind: "py",
    prompt: "Kebocoran diketahui pada waktu di variabel <code>tahu</code> (UTC). Cetak batas 72 jam sesudahnya dengan format <code>2025-11-03 16:40</code>.",
    setup: `from datetime import datetime, timezone
tahu = datetime(2025, 12, 23, 9, 15, tzinfo=timezone.utc)`,
    start: `print(tahu)`,
    solution: `from datetime import timedelta

batas = tahu + timedelta(hours=72)
print(batas.strftime("%Y-%m-%d %H:%M"))`,
    why: "Hasilnya 2025-12-26 09:15, sehari sesudah Natal. Jam dihitung terus, jadi siapkan orang yang bisa melapor pada hari libur.",
    hint: "Tambahkan timedelta(hours=72), lalu pakai strftime.",
  },
  {
    id: "kerja-03-10", kind: "order",
    prompt: "Susun urutan menangani permintaan hapus. Pilih empat.",
    options: ["Pastikan identitas peminta", "Cari datanya di semua tempat dan putuskan mana yang wajib disimpan", "Hapus atau samarkan, lalu buktikan dengan query", "Jawab peminta: apa yang dihapus, apa yang disimpan, dan kenapa", "Jalankan DELETE di tabel pelanggan sebelum memeriksa apa pun", "Diamkan sampai peminta bertanya lagi"],
    answer: [0, 1, 2, 3],
    why: "Identitas dulu, supaya data orang lain tidak terhapus. Lalu temukan dan putuskan, kerjakan dan buktikan, baru jawab.",
    hint: "Dua pilihan berbahaya.",
  },
  {
    id: "kerja-03-11", kind: "choice",
    prompt: "Kebocoran di TokoKita Indonesia terbukti mengenai email pelanggan. Menurut UU PDP Pasal 46, pemberitahuan tertulis dikirim kepada:",
    options: ["Pelanggan yang datanya terkena, dan lembaga", "Lembaga saja", "Pelanggan saja, kalau risikonya tinggi", "Polisi saja"],
    answer: 0,
    why: "Pasal 46 menyebut dua penerima, Subjek Data Pribadi dan lembaga, paling lambat 3 x 24 jam. Di UK GDPR pembagiannya berbeda: regulator kecuali risikonya tidak mungkin ada, dan orangnya kalau risikonya tinggi.",
    hint: "Aturan Indonesia menyebut dua pihak.",
  },
  {
    id: "kerja-03-12", kind: "multi",
    prompt: "Mana yang menurut UK GDPR Article 35(3) jelas membutuhkan DPIA? Pilih dua.",
    options: ["Penilaian otomatis besar-besaran yang menentukan siapa boleh berutang", "Mengganti warna grafik penjualan", "Mengolah data kesehatan dalam skala besar", "Menambah indeks pada tabel produk"],
    answer: [0, 2],
    why: "Profil otomatis yang berdampak hukum atau serupa, dan pengolahan data kategori khusus dalam skala besar, disebut langsung di Article 35(3).",
    hint: "Pikirkan dampaknya bagi orang.",
  },
  {
    id: "kerja-03-13", kind: "choice",
    prompt: "Kamu memakai data berlisensi Open Government Licence v3.0 dalam laporan klien. Apa yang wajib dilakukan?",
    options: ["Mencantumkan sumbernya", "Membayar biaya tahunan", "Menyembunyikan asal datanya", "Meminta izin tertulis setiap kali"],
    answer: 0,
    why: "Lisensi itu membolehkan menyalin, mengubah, dan memakai secara komersial, dengan syarat sumber dicantumkan. Data pribadi tidak tercakup.",
    hint: "Satu kalimat pengakuan.",
  },
  {
    id: "kerja-03-14", kind: "yesno",
    prompt: "Nyatakan benar atau tidak.",
    statements: ["Mengganti email dengan hash membuat data menjadi anonim.", "Data yang dipseudonimkan masih data pribadi.", "Kombinasi beberapa kolom biasa bisa menunjuk satu orang."],
    answer: [false, true, true],
    why: "Hash dari email masih bisa dicocokkan oleh orang yang punya daftar email, jadi itu pseudonim. Gabungan kota dan tanggal daftar saja sudah menunjuk satu orang pada sebagian besar pelanggan TokoKita.",
    hint: "Anonim berarti orangnya tidak bisa lagi dikenali.",
  },
  {
    id: "kerja-03-15", kind: "choice",
    prompt: "Model rekomendasi dilatih hanya dari <code>web_events</code>, yang hanya ada untuk 450 dari 1500 pelanggan. Risiko utamanya:",
    options: ["Hasilnya tidak mewakili pelanggan yang tidak tercatat", "Tabelnya terlalu kecil untuk disimpan", "Query-nya menjadi lebih lambat", "Nama kolomnya sulit dibaca"],
    answer: 0,
    why: "Data yang tidak mewakili semua kelompok menghasilkan keputusan yang condong ke kelompok yang tercatat. Periksa siapa yang hilang sebelum memakai model.",
    hint: "Siapa yang tidak ada di data latih?",
  },
  {
    id: "kerja-03-16", kind: "explain", level: "wawancara",
    prompt: "Pewawancara bertanya: \"A customer asks us to delete all their data. How would you handle it?\" (Artinya: Seorang pelanggan meminta semua datanya dihapus. Bagaimana kamu menanganinya?) Jawab dalam bahasa Inggris, 4 sampai 6 kalimat.",
    model: "First, I would make sure the request is logged and the person's identity is confirmed, and I would tell the data protection contact. Then I would find their data everywhere, including snapshots, logs, exports and backups. Some records, such as invoices we must keep by law, would stay, so erasure is not always total. I would delete or anonymise the rest, prove it with queries, and record what was done without storing the deleted details. Finally, the person gets a reply within one month that says what was removed, what was kept and why.",
    hint: "Identitas, cari, pengecualian, hapus, buktikan, jawab.",
  },
  {
    id: "kerja-03-17", kind: "explain", level: "wawancara",
    prompt: "Pewawancara bertanya: \"You notice a CSV with customer emails was shared to a public link. What do you do?\" (Artinya: Kamu melihat berkas CSV berisi email pelanggan dibagikan lewat tautan publik. Apa yang kamu lakukan?) Jawab dalam bahasa Inggris, 4 sampai 6 kalimat.",
    model: "I would remove the public link straight away and keep the access logs as evidence. Then I would tell my lead and the data protection officer immediately, because the 72-hour clock under UK GDPR starts when the organisation becomes aware. I would find out what was in the file, how many people are affected and whether anyone downloaded it. The data protection team decides whether to notify the regulator and the customers, and I give them facts, not guesses. Afterwards I would help fix the cause, for example by blocking public sharing.",
    hint: "Hentikan, simpan bukti, beri tahu, ukur, perbaiki.",
  },
  {
    id: "kerja-03-18", kind: "yesno",
    prompt: "Eko membeli botol minum di TokoKita dan memberi alamat emailnya saat membayar. Di sana ada kotak \"Jangan kirimi saya promo\", dan ia tidak mencentangnya. Menurut PECR regulation 22, apakah pernyataan ini benar?",
    statements: [
      "TokoKita boleh mengirim promo botol miliknya sendiri, asal setiap email memuat cara berhenti.",
      "TokoKita boleh memberikan alamat itu ke toko lain supaya mereka mengirim promo.",
      "Sesudah Eko menekan tombol berhenti, satu promo terakhir masih boleh dikirim.",
    ], answer: [true, false, false],
    why: "Kelonggaran soft opt-in hanya berlaku untuk barang serupa milik penjual sendiri, dan hanya selama orangnya belum menolak.",
    hint: "Tiga syarat: alamat didapat saat membeli, barang serupa milik sendiri, dan selalu bisa menolak.",
  },
];
