# Cara menulis satu bab Dojo (v3)

Untuk penulis bab, termasuk agen. Semua path relatif ke `D:\de-practice\dojo\`. Aturan gaya ada di `STYLE.md` (wajib dibaca). Contoh jadi: `content/sql-05.js` (SQL), `content/py-02.js` (Python), `content/tools-02.js` (perintah di laptop), `content/cloud-02.js` (konsep dan layanan).

## Berkas

| Berkas | Isi | Siapa yang mengubah |
|---|---|---|
| `content/<id>.js` | materi bab | penulis |
| `content/soal/<id>.js` | soal (`drills`) | penulis, hanya untuk hal yang disebut di "Soal" |
| `content/hasil/<id>.json` | rekaman hasil contoh | alat, lewat `--rekam`; jangan diedit |
| `content/daftar.json` | judul bab, judul bagian, dan id soal untuk halaman depan | alat, lewat `node tools/build-daftar.mjs`; jalankan setiap kali judul, bagian, atau soal berubah |

## Bentuk bab

```js
import { drills } from "./soal/<id>.js";

export default {
  id, part, title,                 // title boleh tetap nama topik, dipakai di daftar bab
  topik: "COUNT, SUM, GROUP BY",   // nama perintah atau konsep di bab ini
  lead: "…",                       // 2–3 kalimat: pekerjaan apa yang akan bisa diselesaikan
  minutes, goals, terms, introduces, sections, tsql, summary, drills,
};
```

`goals` tampil di halaman terakhir dengan judul "Sekarang kamu bisa", jadi tulis sebagai kemampuan: "Membaca error 42803 dan memilih perbaikannya." `terms` dan `introduces` versi lama harus tetap ada semuanya, karena bab lain bergantung padanya.

## Isi bagian

```js
{
  title: "Berapa pesanan yang memakai voucher?",
  isi: [ …blok berurutan… ],
  cek: { q, opsi: [{ t, benar: true, kenapa }, { t, kenapa }] },
  latihan: ["sql-05-01"],          // id soal yang tampil di bawah bagian ini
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
| `{ judul, banding: [{ nama: "Di WHERE", sql, t: "<p>…</p>" }, …] }` | Pembanding 2–5 pilihan yang bisa diklik, untuk data yang sama. |
| `{ lang: "shell", code, note, keluaran }` | Perintah PowerShell untuk laptop pembaca. `keluaran` = contoh keluaran yang benar-benar pernah dicetak. Tambahkan `linux: true` untuk perintah bash yang dijalankan di codespace atau server Linux. |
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
- Nomor bab di teks selalu berupa tautan, misalnya `<a href="#sql-05">bab 5</a>`, dan nomornya sama dengan urutan bab di menu. Pemeriksa menolak nomor yang tidak bertautan atau tidak cocok. Untuk menunjuk satu halaman, tulis `#sql-05/4` (halaman ke-4 bab itu).
- Urutan pilihan di `cek` dan soal `choice` diacak saat tampil. Jangan menulis "pilihan pertama" atau "jawaban di atas".

## Soal

Soal lama sudah diperiksa. Jangan mengubah id, jenis, atau jawabannya. Yang boleh dan harus dilakukan:

- Pasang setiap soal di bagian yang mengajarkan bahannya, lewat `latihan`. Satu bagian 1–3 soal. Soal yang mencampur beberapa bagian (biasanya `level: "wawancara"`) tidak dipasang; ia tampil otomatis di halaman "Latihan campuran".
- Betulkan `hint` atau `prompt` yang menyebut judul bagian lama.
- Boleh menambah paling banyak 3 soal pemanasan untuk bagian yang belum punya soal. Id melanjutkan nomor terakhir. Setiap soal punya `hint` dan `why` (atau `model` untuk `explain`).

Jenis soal: `sql`, `fix` (perbaiki query, punya `start`), `build` (membuat tabel, punya `verify`), `number` (`answerSql` atau `answerPy`), `choice` (`options`, `answer`), `explain` (`model`), `py` (`solution`, boleh `check`), `paste` (`command`, `expect`, `sampleOutput`). Untuk `sql`, tulis `ordered: true` kalau urutan dinilai dan sebut urutannya di prompt. Untuk `py`, prompt menyebut persis apa yang dicetak.

Tiga hal yang harus dihindari. Dua yang pertama ditolak pemeriksa:

- Jawaban benar yang jauh lebih panjang daripada pilihan lain. Pembaca bisa menebaknya tanpa membaca. Pindahkan rinciannya ke `why` atau `kenapa`.
- Kode awal (`start`) yang sudah dinilai benar sebelum diubah pembaca.
- Soal `build` yang tetap lulus walau satu perintah penting dihapus. Buat `setup` dan `verify` yang membedakannya.

## Fakta dan angka

- Setiap angka tentang data berasal dari query: `node tools/query.mjs "select …"` atau `--file berkas.sql`. Kata "semua", "hanya", dan "tidak ada" harus didukung hitungan penuh.
- Isi teknis versi lama sudah diperiksa ke dokumentasi resmi. Pertahankan maknanya. Klaim baru tentang perilaku alat hanya boleh kalau terbukti dengan menjalankannya di sini, atau kamu membaca halaman resminya (bukan blog, bukan ingatan). Catat klaim baru dan URL-nya di `D:\de-practice\docs\riset\2026-11-27-sumber-<id>.md`.
- Arti kode yang tidak dijelaskan di kamus data ditulis "tidak diketahui dari data".
- "Hari ini" di cerita dan latihan adalah 31 Oktober 2025, tanggal data berhenti.

## Batas mesin latihan

- SQL: setiap query berjalan di transaksi yang dibatalkan. BEGIN, COMMIT, ROLLBACK, dan sejenisnya ditolak; contohnya hanya boleh berupa teks `<pre>`. Batas waktu 15 detik untuk query pembaca; waktu menjalankan `setup` tidak dihitung, dan batas untuk jawaban soal dilonggarkan mengikuti lama solusi rujukan di komputer pembaca.
- Python: Python 3.14, pandas 3.0, numpy, pyarrow 22, pytest 9. Data ada di `/data/app/<tabel>.csv` dan `/data/raw/<tabel>.csv`. Folder `/kerja` dikosongkan setiap kali kode dijalankan.
- Laptop pembaca: Windows 11 dengan PowerShell. Docker dan Java mungkin tidak terpasang, jadi beri tahu di awal bagian kalau dibutuhkan, dan buat bagian itu tetap bisa dipahami dengan membaca saja.
- Perintah yang dipakai di contoh dan soal harus ada di `introduces` bab ini atau bab sebelumnya. Nama fiturnya ada di `tools/lib/sql-features.mjs` dan `tools/lib/py-features.mjs`.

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
- `http://localhost:8765/wasm/#uji` menjalankan uji mandiri mesin SQL dan Python.

## Jangan

- Mengubah berkas selain `content/<id>.js`, `content/soal/<id>.js`, dan catatan sumbernya. Kebutuhan lain ditulis di laporan.
- Menjalankan git yang mengubah repo (commit, push, checkout, stash).
