# Cara menulis satu bab Dojo (v4)

Untuk penulis bab, termasuk agen. Semua path relatif ke `D:\de-practice\dojo\`. Aturan gaya ada di `STYLE.md` (wajib dibaca). Contoh jadi: `content/sql-05.js` (SQL), `content/py-02.js` (Python), `content/tools-02.js` (perintah di laptop), `content/cloud-02.js` (konsep dan layanan).

## Berkas

| Berkas | Isi | Siapa yang mengubah |
|---|---|---|
| `content/<id>.js` | materi bab | penulis |
| `content/soal/<id>.js` | soal (`drills`) | penulis, hanya untuk hal yang disebut di "Soal" |
| `content/hasil/<id>.json` | rekaman hasil contoh | alat, lewat `--rekam`; jangan diedit |
| `content/daftar.json`, `content/rujukan.json` | daftar isi, semua perintah, semua istilah | alat, lewat `node tools/build-daftar.mjs`; dijalankan orchestrator |
| `tools/topik-bab.mjs` | topik wajib setiap bab baru | orchestrator |

## Bentuk bab

```js
import { drills } from "./soal/<id>.js";

export default {
  id, part, title,                 // title boleh tetap nama topik, dipakai di daftar bab
  topik: "COUNT, SUM, GROUP BY",   // nama perintah atau konsep di bab ini
  lead: "…",                       // 2–3 kalimat: pekerjaan apa yang akan bisa diselesaikan
  minutes, goals, terms, introduces, sections, perintah, tsql, summary, drills,
};
```

`goals` tampil di halaman terakhir dengan judul "Sekarang kamu bisa", jadi tulis sebagai kemampuan: "Membaca error 42803 dan memilih perbaikannya." Isi `terms` dan `introduces` yang sudah ada tidak boleh dikurangi, karena bab lain bergantung padanya. Bab yang masih `draft: true` tidak tampil di situs; hapus baris itu setelah bab selesai.

Isian yang boleh ditambahkan, dan tampil hanya kalau diisi:

| Isian | Tampil sebagai |
|---|---|
| `topik` di dalam satu bagian (`sections`) | Nama teknis di bawah judul halaman, karena judulnya berupa kejadian. Isi untuk setiap halaman yang mengajarkan perintah atau istilah: `topik: "GROUP BY, HAVING"` |
| `pembuka: "<p>…</p>"` | Pembuka halaman pertama yang lebih panjang daripada `lead`, misalnya cara memakai bab ujian |
| `jebakan: ["…"]` | "Yang sering tertukar" di halaman rangkuman |
| `lanjut: [{ judul, url, ket }]` | "Latihan langsung di Microsoft Learn" di halaman rangkuman |
| `sumber: [{ judul, url }]` | Daftar halaman resmi yang dipakai, terlipat di halaman rangkuman |

### Tabel bentuk umum perintah

`perintah` tampil di halaman terakhir dan di halaman "Semua perintah". Isinya setiap perintah, fungsi, method, opsi, atau pengaturan yang diajarkan bab itu, dalam bentuk umum:

```js
perintah: [
  { kelompok: "Mengubah isi tabel", bentuk: "UPDATE tabel SET kolom = nilai WHERE syarat", arti: "Mengganti nilai di baris yang memenuhi syarat. Tanpa WHERE, semua baris berubah." },
  { bentuk: "DELETE FROM tabel WHERE syarat", arti: "Menghapus baris yang memenuhi syarat." },
  { bentuk: "SELECT TOP (n) kolom FROM tabel", arti: "Bentuk LIMIT di SQL Server.", lain: true },
]
```

- `kelompok` = judul kecil di atas baris itu dan baris-baris sesudahnya. `lain: true` = bentuknya bukan bahasa utama bab (T-SQL di bab PostgreSQL, perintah terminal di bab Python), jadi tidak diperiksa fiturnya.
- Bentuk ditulis dengan nama contoh yang jelas (`tabel`, `kolom`, `syarat`, `df`), satu bentuk per baris tabel. Bentuk panjang boleh beberapa baris dengan `\n`.
- `arti` menyebut gunanya dan satu hal yang sering salah, bukan hanya terjemahan namanya.
- Di bab SQL dan Python, setiap isi `introduces` harus muncul di salah satu `bentuk`. Pemeriksa menolaknya kalau tidak.
- Bab yang memang tidak mengajarkan perintah mengisi `perintah: []`.

## Isi bagian

```js
{
  title: "Berapa pesanan yang memakai voucher?",
  isi: [ …blok berurutan… ],
  cek: { q, opsi: [{ t, benar: true, kenapa }, { t, kenapa }] },
  latihan: ["sql-05-01"],          // id soal yang tampil di bawah bagian ini
  cakup: ["1.8", "K10"],           // nomor butir daftar resmi yang benar-benar dijelaskan di bagian ini
}
```

Blok yang bisa dipakai di `isi`:

| Blok | Kegunaan |
|---|---|
| `"<p>…</p>"` | Teks HTML. Blok pertama selalu teks. |
| `{ tabel: "select …", judul, kolom: ["Nomor", …], sorot: [4], tambah: { judul: "Kenapa?", isi: ["…", …] }, batang: "nama_kolom", catatan }` | Tabel kecil (2–14 baris) dari database. Query-nya tidak tampil, jadi boleh memakai perintah apa pun. `sorot` = nomor baris mulai 1. `tambah` = kolom penjelasan, satu isi per baris. `batang` = kolom angka yang diberi batang pembanding. |
| `{ sql, note, tebak, setup }` | Contoh SQL. Hasilnya langsung tampil. `tebak` = pertanyaan sebelum hasil dibuka. `setup` = perintah yang dijalankan sebelum kodenya. Halaman menampilkannya sebagai baris "Sudah disiapkan: nama tabel", dan kodenya bisa dibuka kecuali kalau itu jawaban soal di bab yang sama. |
| `{ lang: "py", code, note, tebak, setup, siap }` | Contoh Python. Harus mencetak dengan `print()`. Kalau memakai `setup`, isi `siap` dengan sebutannya, misalnya `"fungsi <code>ambil(url)</code>"`. |
| `{ sql, galat: "42803" }` atau `{ lang: "py", code, galat: "KeyError" }` | Contoh yang sengaja gagal. Pesan error dan penjelasannya tampil otomatis. |
| `{ judul, langkah: [{ t: "<p>…</p>", tabel }, …] }` | Peragaan langkah demi langkah, 2–8 langkah. Setiap langkah boleh punya `tabel`, `sql`, atau `lang`/`code`. |
| `{ judul, banding: [{ nama: "Di WHERE", sql, t: "<p>…</p>" }, …] }` | Pembanding 2–6 pilihan yang bisa diklik, untuk data yang sama. |
| `{ lang: "shell", code, note, keluaran }` | Perintah PowerShell untuk laptop pembaca. `keluaran` = contoh keluaran yang benar-benar pernah dicetak, atau yang ditulis di dokumentasi resmi (sebut sumbernya di catatan sumber). Tambahkan `linux: true` untuk perintah bash yang dijalankan di codespace atau server Linux. |
| `{ lang: "file", filename, code, note }` | Isi berkas yang disimpan pembaca di laptop. |

HTML yang punya tampilan khusus:

- `<ol class="alur"><li>FROM <small>ambil baris</small></li>…</ol>`: kotak berurutan dengan panah.
- `<aside class="tips">`, `<aside class="jebak">` (jebakan), `<aside class="kerja">` (kebiasaan di tempat kerja), masing-masing berisi `<p>`. Paling banyak satu per bagian.
- `<details class="lanjut"><summary>Cocokkan hitunganmu</summary><p>…</p></details>`: jawaban yang dibuka sendiri, atau rincian untuk yang penasaran.
- `<blockquote class="tiket" lang="en"><b>Finance team, chat</b><p>…</p></blockquote>`: permintaan berbahasa Inggris.
- `<div class="tw"><table class="t"><tr><th>…`: tabel yang isinya bukan dari database, misalnya pilihan dan alasannya. Kode di dalam sel otomatis boleh pindah baris sesudah `_`, `.`, `/`, dan tanda sambung lain, jadi `<wbr>` tidak perlu ditulis sendiri.
- `<h3>` untuk memecah bagian. Dilarang `<h1>` dan `<h2>`.

Yang perlu diketahui tentang tampilannya:

- Keluaran contoh digambar tepat di bawah kode, dan `note` sesudahnya. Jadi `note` menyebut hasil "di atas", bukan "di bawah".
- Kalau beberapa contoh di satu bab dimulai dengan kode yang sama (misalnya `create table` yang diulang), pembukanya dilipat otomatis mulai contoh kedua. Tulis saja kodenya utuh.
- Rujukan ke bab lain selalu berupa tautan, misalnya `<a href="#sql-05">bab 5</a>`. Nomornya ditulis ulang otomatis menurut urutan menu saat halaman tampil, jadi angka yang kamu ketik tidak menentukan. Pemeriksa menolak "bab 5" tanpa tautan. Untuk menunjuk satu halaman, tulis `#sql-05/4` (halaman ke-4 bab itu).
- Urutan pilihan di `cek` dan soal `choice` diacak saat tampil. Jangan menulis "pilihan pertama" atau "jawaban di atas".

## Soal

Soal lama sudah diperiksa. Jangan mengubah id, jenis, atau jawabannya. Yang boleh dan harus dilakukan:

- Pasang setiap soal di bagian yang mengajarkan bahannya, lewat `latihan`. Satu bagian 1–3 soal. Soal yang mencampur beberapa bagian (biasanya `level: "wawancara"`) tidak dipasang; ia tampil otomatis di halaman "Latihan campuran".
- Betulkan `hint` atau `prompt` yang menyebut judul bagian lama.
- Tambahkan soal untuk setiap bagian yang belum punya soal dan setiap topik yang baru dimasukkan. Id melanjutkan nomor terakhir. Setiap soal punya `hint` dan `why` (atau `model` untuk `explain`).
- Bab baru punya paling sedikit 14 soal: campuran jenis, setiap bagian punya minimal satu, dan minimal dua soal `level: "wawancara"` yang mencampur beberapa bagian.

Jenis soal: `sql`, `fix` (perbaiki query, punya `start`), `build` (membuat tabel, punya `verify`), `number` (`answerSql` atau `answerPy`), `choice` (`options`, `answer`), `explain` (`model`), `py` (`solution`, boleh `check`), `paste` (`command`, `expect`, `sampleOutput`). Untuk `sql`, tulis `ordered: true` kalau urutan dinilai dan sebut urutannya di prompt. Untuk `py`, prompt menyebut persis apa yang dicetak.

Jenis soal yang diklik, seperti di ujian sertifikasi:

| `kind` | Isi | `answer` |
|---|---|---|
| `multi` | `options`; jumlah yang harus dipilih tampil otomatis | daftar nomor pilihan yang benar, mulai 0: `[0, 3]` |
| `yesno` | `statements`: 2–4 pernyataan tentang satu situasi | `[true, false, true]` |
| `order` | `options`: langkah-langkah, termasuk 1–2 langkah pengecoh | nomor langkah menurut urutannya: `[2, 0, 4]` |
| `match` | `rows` dan `choices`; satu pilihan boleh dipakai lebih dari sekali | nomor pilihan untuk setiap baris: `[1, 0, 1]` |

Nomor butir daftar resmi (DP-700, standar pekerjaan UK, lowongan) ada di `content/cakupan.js`. Tandai bagian yang menjelaskannya dengan `cakup`, dan soal yang mengujinya dengan `butir: ["1.8"]`. Halaman "Daftar cakupan" dibuat dari tanda itu. Pemeriksa menolak bab Fabric yang butirnya belum ditandai di bagian maupun soal. Butir hanya ditandai kalau setelah membaca bagian itu pembaca bisa mengerjakan hal yang disebut butirnya.

Soal bergaya ujian DP-700 ditulis dalam bahasa Inggris di `prompt` (dan pilihannya), dengan `gist` berisi inti soalnya dalam bahasa Indonesia, dan `why` berbahasa Indonesia yang menjelaskan juga kenapa pilihan lain salah. Semua soal dikarang sendiri dari dokumentasi resmi. Soal bocoran ujian tidak boleh dipakai.

Tiga hal yang harus dihindari. Dua yang pertama ditolak pemeriksa:

- Jawaban benar yang jauh lebih panjang daripada pilihan lain. Pembaca bisa menebaknya tanpa membaca. Pindahkan rinciannya ke `why` atau `kenapa`.
- Kode awal (`start`) yang sudah dinilai benar sebelum diubah pembaca.
- Soal `build` yang tetap lulus walau satu perintah penting dihapus. Buat `setup` dan `verify` yang membedakannya.

## Fakta dan angka

- Setiap angka tentang data berasal dari query: `node tools/query.mjs "select …"` atau `--file berkas.sql`. Kata "semua", "hanya", dan "tidak ada" harus didukung hitungan penuh.
- Isi teknis versi lama sudah diperiksa ke dokumentasi resmi. Pertahankan maknanya. Klaim baru tentang perilaku alat hanya boleh kalau terbukti dengan menjalankannya di sini, atau kamu membaca halaman resminya (bukan blog, bukan ingatan). Catat setiap klaim baru dan URL-nya di `D:\de-practice\docs\riset\2026-12-28-sumber-<id>.md`, satu baris per klaim: `- <klaim> → <URL>`.
- Dokumentasi dibaca lewat Context7 (`/microsoftdocs/fabric-docs` untuk Fabric; cari id lain dengan `resolve-library-id`). Kalau halamannya tidak ada di sana, buka situs dokumentasi resminya langsung. Kalau dua sumber resmi berbeda, pakai halaman yang lebih baru dan catat keduanya.
- Layanan cloud sering berubah. Status "preview" (belum resmi dirilis penuh), batas angka, dan nama menu hanya ditulis kalau kamu baru saja membacanya di dokumentasi resmi.
- Arti kode yang tidak dijelaskan di kamus data ditulis "tidak diketahui dari data".
- "Hari ini" di cerita dan latihan adalah 31 Oktober 2025, tanggal data berhenti.

## Batas mesin latihan

- SQL: setiap query berjalan di transaksi yang dibatalkan. BEGIN, COMMIT, ROLLBACK, dan sejenisnya ditolak; contohnya hanya boleh berupa teks `<pre>`. Batas waktu 15 detik untuk query pembaca; waktu menjalankan `setup` tidak dihitung, dan batas untuk jawaban soal dilonggarkan mengikuti lama solusi rujukan di komputer pembaca.
- Python: Python 3.14, pandas 3.0, numpy, pyarrow 22, pytest 9. Data ada di `/data/app/<tabel>.csv` dan `/data/raw/<tabel>.csv`. Folder `/kerja` dikosongkan setiap kali kode dijalankan.
- Laptop pembaca: Windows 11 dengan PowerShell. Docker dan Java mungkin tidak terpasang, jadi beri tahu di awal bagian kalau dibutuhkan, dan buat bagian itu tetap bisa dipahami dengan membaca saja.
- Perintah yang dipakai di contoh dan soal harus ada di `introduces` bab ini atau bab sebelumnya. Nama fiturnya ada di `tools/lib/sql-features.mjs` dan `tools/lib/py-features.mjs`.

## Alat yang tidak bisa dijalankan di sini

Fabric, Databricks, Snowflake, BigQuery, Airflow, dbt, Spark, Kafka, dan Docker tidak jalan di browser. Supaya pembaca tetap belajar dengan data nyata:

- Tampilkan kode atau konfigurasinya sebagai `{ lang: "file" }`, atau `<pre>` kalau pendek, lalu tunjukkan hasilnya dengan `{ tabel }`, `{ sql }`, atau `{ lang: "py" }` yang menghitung hal yang sama dari data TokoKita.
- Tulis sekali di awal bab, dengan kalimat biasa, bahwa kode itu dibaca di sini dan dijalankan di alat aslinya, serta cara mencobanya di layanan gratis resmi kalau ada.
- Hal-hal ini juga tidak bisa dijalankan di sini, tetapi topiknya tetap wajib dibahas sampai tuntas: dua sesi database yang berebut baris (lock, deadlock, lost update, tingkat isolasi), `VACUUM`, `CREATE INDEX CONCURRENTLY`, `pg_stat_statements`, `COPY` dari berkas, `SAVEPOINT`, thread dan multiprocessing di Python, serta driver `psycopg` dan `pyodbc`. Pakai peragaan langkah (`langkah`): satu langkah per waktu, dengan kolom "Sesi A" dan "Sesi B" atau tabel keadaan data sesudah setiap langkah. Untuk Python bicara dengan database, `sqlite3` bisa dijalankan dan bentuknya sama (DB-API).
- Jangan menulis keluaran karangan seolah pernah dijalankan. Contoh keluaran berasal dari dokumentasi resmi atau dari hitungan di sini.
- Nama menu, tombol, dan pengaturan ditulis persis seperti di dokumentasi, dalam bahasa Inggris, dengan artinya.

## Langkah menulis bab baru

1. Baca `STYLE.md`, `content/sql-05.js`, satu contoh yang sejenis, dan topik wajibnya di `tools/topik-bab.mjs`.
2. Baca dokumentasi resmi untuk setiap topik, tulis catatan sumbernya.
3. Tentukan satu kasus TokoKita yang membutuhkan semua topik itu, lalu susun bagiannya dari yang paling dasar.
4. Tulis `content/<id>.js` dan `content/soal/<id>.js`, hapus `draft: true`.
5. `node tools/check-content.mjs --lesson <id> --rekam` sampai lulus, dan `node tools/cek-topik.mjs <id>`: topik yang hanya disebut sekali atau dua kali dibahas lebih dalam.
6. Baca ulang seluruh bab sebagai pembaca baru lewat `node tools/teks.mjs <id>`, betulkan, lalu ulangi langkah 5.

## Langkah melengkapi bab yang sudah ada

1. Bandingkan bab sekarang dengan versi lamanya (`git show ff6a940:dojo/content/<id>.js`), konsep demi konsep: penjelasan, bentuk perintah, contoh, jebakan, tabel perbandingan.
2. Setiap hal yang ada di versi lama tetapi tidak ada sekarang dikembalikan, di bagian yang cocok atau di bagian baru. Yang sudah ada sekarang tidak dikurangi.
3. Tambahkan hal dasar tentang topik bab itu yang wajar ditanyakan di pekerjaan tetapi tidak ada di versi mana pun.
4. Isi `perintah`, lalu jalankan pemeriksaan yang sama.

## Langkah menulis ulang satu bab

1. Baca `STYLE.md`, contoh bab yang sejenis, lalu bab lama (`content/<id>.js`) dan soalnya.
2. Tentukan kasus bab dan urutan bagiannya. Kumpulkan angkanya dengan `tools/query.mjs`.
3. Tulis ulang `content/<id>.js`. Bagian `tsql` dan `summary` boleh dipertahankan, dirapikan seperlunya.
4. `node tools/check-content.mjs --lesson <id> --rekam` sampai tertulis "Semua 1 bab lulus pemeriksaan."
5. `node tools/banding-versi.mjs <id>`: fakta penting, kode error, dan nama yang hilang dikembalikan ke teks; setiap "angka baru tanpa bukti" dibuktikan dengan query atau dihapus.
6. Baca ulang seluruh bab sebagai pembaca baru, betulkan, lalu ulangi langkah 4.

## Memeriksa sebagai pembaca

- `node tools/teks.mjs <id>` mencetak bab sebagai teks, persis yang tampil di layar, tanpa kunci. `--istilah` mencetak istilah yang sudah dikenalkan bab sebelumnya, `--kunci` menyertakan jawaban, dan `--jawaban` mencetak huruf jawaban benar setiap `cek`. Berikan teks tanpa kunci kepada orang atau model yang belum mengenal topiknya, minta ia menjawab setiap `cek` dari teks saja, lalu cocokkan.
- Di browser, buka `http://localhost:8765/wasm/`, lalu jalankan di konsol: `import(new URL("tools/uji-browser.mjs", document.baseURI)).then(u => u.mulai(["sql-05"]))`. Hasilnya ada di `window.__uji`. Semua contoh dijalankan dan dibandingkan dengan rekaman. `mulai(["sql-05"], { soal: true })` mengeklik setiap soal seperti pembaca: jawaban salah, petunjuk, solusi, jawaban benar. `mulai(null, …)` berarti semua bab.
- `node tools/cek-istilah.mjs <id>` mendaftar istilah yang dipakai bab ini padahal baru dijelaskan di bab sesudahnya. Jelaskan di tempatnya, ganti dengan kata biasa, atau hapus dari kalimat itu.
- `node tools/cek-topik.mjs <id>` menunjukkan di halaman mana setiap topik wajib dibahas dan berapa kali. Yang hanya disebut sekali hampir pasti belum dijelaskan.
- `http://localhost:8765/wasm/#uji` menjalankan uji mandiri mesin SQL dan Python.

## Jangan

- Mengubah berkas selain `content/<id>.js`, `content/soal/<id>.js`, `content/hasil/<id>.json` (lewat alat), dan catatan sumbernya. Kebutuhan lain ditulis di laporan.
- Menjalankan git yang mengubah repo (commit, push, checkout, stash).
