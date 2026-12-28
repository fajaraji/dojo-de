// Uji tampilan di browser sungguhan: buka situs, lalu di konsol jalankan
//   const u = await import(new URL("tools/uji-browser.mjs", document.baseURI)); u.mulai(["sql-05", "py-02"]);
// Setiap bagian dibuka satu per satu. Yang diperiksa: isi yang bolong, halaman yang melebar melewati layar, tombol peraga, cek pemahaman,
// kode yang tampil sama dengan kode di materi, tombol Ubah, dan setiap contoh dijalankan lalu dicocokkan dengan rekamannya. Perkembangannya ada di window.__uji.
// Pilihan: {lebar: true} hanya memeriksa lebar halaman dan kata yang terpotong di tabel; {soal: true} hanya mengerjakan semua soal latihan dengan mengklik tombolnya
// (jawaban salah, petunjuk, solusi, jawaban benar). Progres di browser dikembalikan sesudahnya; muat ulang halaman setelah selesai.
import { loadLesson } from "../content/index.js";
import { KLIK, itemByKey, pagesOf } from "../app/bagian.js";

const tidur = (ms) => new Promise(r => setTimeout(r, ms));
const sampai = async (f, ms = 90000) => { const t = Date.now(); while (Date.now() - t < ms) { if (f()) return true; await tidur(60); } return false; };
const sel = (box) => [...box.querySelectorAll("tbody tr, table tr")].map(tr => [...tr.querySelectorAll("td")].map(td => td.textContent)).filter(r => r.length);
// keluaran stderr (peringatan dan log) tidak ikut direkam, jadi tidak dibandingkan
const pre = (box) => [...box.querySelectorAll("pre:not(.pyerr)")].map(p => p.textContent.trim()).join("\n");
const rapi = (teks) => teks.replace(/[ \t]+$/gm, ""); // spasi di ujung baris tidak terlihat pembaca

async function buka(id, n) {
  if (location.hash === `#${id}/${n}`) { location.hash = "mulai"; await sampai(() => document.querySelector("main h1"), 5000); document.getElementById("main").innerHTML = ""; }
  location.hash = `${id}/${n}`;
  return sampai(() => document.querySelector("main h1") && document.querySelector("main").dataset.uji !== `${id}/${n}` && document.title && location.hash === `#${id}/${n}`, 5000);
}

// Kata di dalam sel tabel yang terpotong di tengah karena kolomnya terlalu sempit, misalnya "Requireme" lalu "nts"
function kataTerpotong(main) {
  const potong = [];
  for (const kode of main.querySelectorAll("table.t code")) {
    const teks = document.createTreeWalker(kode, NodeFilter.SHOW_TEXT);
    while (teks.nextNode()) for (const m of teks.currentNode.data.matchAll(/[A-Za-z0-9]{2,}/g)) {
      const r = document.createRange(); r.setStart(teks.currentNode, m.index); r.setEnd(teks.currentNode, m.index + m[0].length);
      if (new Set([...r.getClientRects()].map(k => Math.round(k.top))).size > 1) potong.push(m[0]);
    }
  }
  return potong;
}

async function halaman(id, n, snaps, lebar, L) {
  const main = document.getElementById("main"), masalah = [];
  main.innerHTML = ""; await buka(id, n); await sampai(() => main.querySelector("h1")); await tidur(80);
  const catat = (x) => masalah.push(`${id}/${n}: ${x}`);
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth) catat(`halaman melebar ${document.documentElement.scrollWidth} px`);
  const potong = kataTerpotong(main);
  if (potong.length) catat(`kata terpotong di tabel: ${potong.join(", ")}`);
  if (lebar) return masalah;
  const luar = main.cloneNode(true); luar.querySelectorAll("pre, code, textarea, table").forEach(x => x.remove());
  if (/undefined|\[object Object\]|NaN%/.test(luar.textContent)) catat("ada teks undefined / [object Object]");
  for (const box of main.querySelectorAll(".peraga:not(.banding)")) {
    const maju = box.querySelector('[data-d="1"]'); let k = 0;
    while (maju && !maju.disabled && k++ < 12) maju.click();
    if (box.querySelectorAll(".peraga-l:not([hidden])").length !== 1) catat("peraga menampilkan lebih dari satu langkah");
  }
  for (const box of main.querySelectorAll(".banding")) for (const b of box.querySelectorAll('[data-act="banding"]')) {
    b.click();
    if (box.querySelectorAll(".banding-l:not([hidden])").length !== 1) catat("pembanding menampilkan lebih dari satu panel");
  }
  const cek = main.querySelectorAll('[data-act="cek"]');
  if (cek.length) {
    cek.forEach(b => b.click());
    if (main.querySelectorAll('[data-act="cek"].right, [data-act="cek"].wrong').length !== 1) catat("cek tidak menandai pilihan");
  }
  for (const b of main.querySelectorAll('[data-act="ex"]')) {
    const key = b.dataset.key, kotak = document.getElementById("ex-" + key), blok = itemByKey(L, key).block, kode = blok.lang ? blok.code : blok.sql;
    if ([...kotak.querySelectorAll(".kode pre")].map(p => p.textContent).join("\n") !== kode) catat(`kode contoh ${key} tidak utuh di halaman`);
    const tombol = kotak.querySelector('[data-act="ubah"]');
    tombol.click();
    if ((document.getElementById("ed-" + key) || {}).value !== kode || !kotak.querySelector(".kode").hidden) catat(`tombol Ubah di contoh ${key} tidak membuka editor`);
    tombol.click();
    if (document.getElementById("ed-" + key) || kotak.querySelector(".kode").hidden) catat(`tombol Kembalikan di contoh ${key} tidak bekerja`);
    const out = document.getElementById("out-" + key), fb = document.getElementById("fb-" + key);
    const lama = { sel: sel(out), pre: pre(out), fb: fb.textContent };
    b.click();
    if (!await sampai(() => fb.textContent && !/Menjalankan/.test(fb.textContent))) { catat(`contoh ${key} tidak selesai`); continue; }
    const baru = { sel: sel(out), pre: pre(out), fb: fb.textContent };
    window.__uji.contoh++;
    const gagal = !/Selesai dalam/.test(baru.fb), sengaja = !!(snaps[key] && snaps[key].galat);
    if (gagal !== sengaja) catat(`contoh ${key} ${gagal ? "gagal: " + baru.fb.slice(0, 160) : "seharusnya gagal, tetapi berhasil"}`);
    else if (sengaja && snaps[key].galat.code && !baru.fb.includes(snaps[key].galat.code)) catat(`contoh ${key} gagal dengan kode lain: ${baru.fb.slice(0, 120)}`);
    else if (snaps[key] && snaps[key].ubah) continue; // hasilnya memang berubah setiap dijalankan (waktu eksekusi, contoh acak ANALYZE)
    else if (!gagal && lama.sel.length && JSON.stringify(lama.sel) !== JSON.stringify(baru.sel.slice(0, lama.sel.length))) catat(`contoh ${key} berbeda dari rekaman: ${JSON.stringify(lama.sel[0])} vs ${JSON.stringify(baru.sel[0])}`);
    else if (!gagal && lama.pre && rapi(lama.pre) !== rapi(baru.pre)) catat(`contoh ${key} mencetak hal lain: ${lama.pre.slice(0, 80)} vs ${baru.pre.slice(0, 80)}`);
  }
  return masalah;
}

/** Mengisi satu soal klik di layar. `nilai` memakai bentuk yang sama dengan kunci jawaban di materi. */
function isiKlik(d, nilai) {
  const kotak = document.getElementById("klik-" + d.id), tekan = (pilih) => { const b = kotak.querySelector(pilih); if (b) b.click(); return !!b; };
  if (d.kind === "choice") return tekan(`[data-i="${nilai}"]`);
  if (d.kind === "yesno") return nilai.every((v, r) => tekan(`[data-r="${r}"][data-v="${v}"]`));
  if (d.kind === "match") return nilai.every((v, r) => { const s = kotak.querySelector(`select[data-r="${r}"]`); if (!s) return false; s.value = String(v); s.dispatchEvent(new Event("change", { bubbles: true })); return s.value === String(v); });
  for (const b of [...kotak.querySelectorAll('[aria-pressed="true"]')].map(b => b.dataset.i)) tekan(`[data-i="${b}"]`); // kosongkan dulu
  return nilai.every(i => tekan(`[data-i="${i}"]`));
}
const jawabanSalah = (d) => d.kind === "choice" ? (d.answer + 1) % d.options.length : d.kind === "yesno" ? d.answer.map((x, i) => i ? x : !x) : d.kind === "match" ? d.answer.map((x, i) => i ? x : (x + 1) % d.choices.length)
  : d.kind === "order" ? [...d.answer].reverse() : [...d.answer.slice(1), d.options.findIndex((_, i) => !d.answer.includes(i))];

/** Simulasi ujian: semua dijawab salah lalu dinilai, diulang, lalu semua dijawab benar. */
async function simulasi(id, soal, catat) {
  const main = document.getElementById("main"), nilai = () => (/Nilaimu (\d+)%/.exec(main.textContent) || [])[1];
  for (const [nama, isi, harus] of [["salah", jawabanSalah, (n) => n < 60], ["benar", (d) => d.answer, (n) => n === 100]]) {
    for (const d of soal) { window.__uji.soal++; if (!isiKlik(d, isi(d))) catat(`${d.id}: jawaban ${nama} tidak bisa diklik`); }
    main.querySelector('[data-act="ujian-selesai"]').click();
    if (!await sampai(() => nilai() !== undefined, 5000)) { catat("nilai simulasi tidak tampil"); return; }
    if (!harus(Number(nilai()))) catat(`semua dijawab ${nama}, tetapi nilainya ${nilai()}%`);
    if (main.querySelectorAll(".drill .fb").length !== soal.length) catat("pembahasan tidak tampil di semua soal");
    main.querySelector('[data-act="exam-reset"]').click();
    if (!await sampai(() => main.querySelector('[data-act="ujian-selesai"]') && !main.querySelector('[aria-pressed="true"]'), 5000)) catat("Ulang dari awal tidak mengosongkan jawaban");
  }
}

// Mengerjakan semua soal di satu halaman seperti pembaca: salah dulu, buka petunjuk dan solusi, lalu benar.
async function soalHalaman(id, n, soal, L) {
  const main = document.getElementById("main"), masalah = [];
  main.innerHTML = ""; await buka(id, n); await sampai(() => main.querySelector("h1")); await tidur(60);
  if (L.exam && L.exam.nilai) { await simulasi(id, soal, (x) => masalah.push(`${id}/${n}: ${x}`)); return masalah; }
  for (const d of soal) {
    const el = (awal) => document.getElementById(awal + d.id), catat = (x) => masalah.push(`${id}/${n} ${d.id}: ${x}`);
    const kotak = el("d-"), tombol = (act) => kotak.querySelector(`[data-act="${act}"]`), pesan = () => (el("fb-") || {}).textContent || "";
    if (!kotak) { catat("soal tidak tampil di halaman"); continue; }
    const klik = async (b) => { const sebelum = el("fb-").firstChild; b.click(); return sampai(() => el("fb-").firstChild !== sebelum && pesan() && !/^(Memeriksa|Menjalankan)/.test(pesan()), 60000); };
    const cek = async (nilai, kolom) => { kolom.value = nilai; kolom.dispatchEvent(new Event("input", { bubbles: true })); return klik(tombol("check")); };
    window.__uji.soal++;
    if (d.kind === "choice") {
      const opsi = [...kotak.querySelectorAll('[data-act="choice"]')];
      if (opsi.length !== d.options.length) catat("jumlah pilihan tidak sama");
      for (const b of opsi.filter(b => Number(b.dataset.i) !== d.answer)) { b.click(); if (!/^Belum tepat/.test(pesan())) catat("pilihan salah tidak ditandai salah"); }
      opsi.find(b => Number(b.dataset.i) === d.answer).click();
      if (!/^Benar/.test(pesan()) || kotak.querySelectorAll(".right").length !== 1 || kotak.querySelector(".wrong")) catat("pilihan benar tidak diterima");
      continue;
    }
    if (KLIK.has(d.kind)) {
      for (const [nama, isi] of [["kosong", null], ["salah", jawabanSalah(d)]]) {
        if (isi && !isiKlik(d, isi)) catat("jawaban salah tidak bisa diklik");
        await klik(tombol("check"));
        if (!/^Belum tepat/.test(pesan())) catat(`jawaban ${nama} tidak ditolak`);
      }
      tombol("hint").click(); if (!/^Petunjuk: ./.test(pesan())) catat("petunjuk tidak tampil");
      if (tombol("sol").disabled) catat("jawaban masih terkunci setelah dua kali cek");
      tombol("sol").click(); if (!/^Jawaban yang benar/.test(pesan()) || !el("fb-").querySelector("li")) catat("jawaban tidak tampil");
      if (!isiKlik(d, d.answer)) catat("jawaban benar tidak bisa diklik");
      await klik(tombol("check"));
      if (!/^Benar/.test(pesan()) || !kotak.classList.contains("done")) catat(`jawaban benar ditolak: ${pesan().slice(0, 120)}`);
      continue;
    }
    if (d.kind === "explain") {
      const kolom = el("note-");
      kolom.value = "pendek"; tombol("explain").click();
      if (!/Tulis jawabanmu dulu/.test(pesan())) catat("jawaban terlalu pendek tidak ditolak");
      kolom.value = "ini jawaban uji yang cukup panjang untuk dibandingkan dengan jawaban contoh"; tombol("explain").click();
      if (!/Jawaban contoh/.test(pesan()) || pesan().length < 80) catat("jawaban contoh tidak tampil");
      continue;
    }
    const kolom = d.kind === "number" ? el("num-") : d.kind === "paste" ? el("paste-") : el("ed-");
    if (d.start && kolom.value !== d.start) catat("kode awal tidak tampil");
    // dua kali salah: petunjuk dan solusi harus bisa dibuka sesudahnya
    for (const salah of d.kind === "number" ? ["abc", "-987654321"] : d.kind === "paste" ? ["", "bukan keluaran yang benar"] : [d.start || "", d.start || ""]) {
      if (!await cek(salah, kolom)) { catat("pemeriksaan jawaban salah tidak selesai"); break; }
      if (/^Benar/.test(pesan())) catat(`jawaban salah diterima: "${salah.slice(0, 40)}"`);
      if (/Solusi rujukan gagal|Kunci jawaban tidak bisa/.test(pesan())) catat(pesan().slice(0, 160));
    }
    if (tombol("hint").disabled) catat("petunjuk masih terkunci setelah dua kali cek");
    tombol("hint").click(); if (!/^Petunjuk: ./.test(pesan())) catat("petunjuk tidak tampil");
    if (tombol("sol").disabled) catat("solusi masih terkunci setelah dua kali cek");
    tombol("sol").click();
    const contoh = d.kind === "paste" ? d.sampleOutput : d.kind === "number" ? d.answerPy || d.answerSql : d.solution;
    if (!el("fb-").querySelector("pre") || el("fb-").querySelector("pre").textContent !== contoh) catat("solusi yang tampil tidak sama dengan materi");
    // jawaban benar; untuk soal angka, angkanya dibaca dari layar seperti pembaca
    let benar = contoh;
    if (d.kind === "number") {
      const hitung = el("ed-"); hitung.value = contoh; await klik(tombol("run"));
      const sel = el("out-").querySelector("td"), cetak = el("out-").querySelector("pre");
      benar = (sel || cetak || { textContent: "" }).textContent.trim();
      if (!benar) catat("hitungan soal tidak menampilkan angka");
    }
    if (!await cek(benar, kolom)) { catat("pemeriksaan jawaban benar tidak selesai"); continue; }
    if (!/^Benar/.test(pesan())) catat(`jawaban benar ditolak (${benar.slice(0, 40)}): ${pesan().slice(0, 160)}`);
    if (!kotak.classList.contains("done")) catat("soal tidak ditandai selesai");
    if (tombol("reset")) { tombol("reset").click(); if (kolom.value !== d.start) catat("Kembalikan kode awal tidak bekerja"); }
  }
  return masalah;
}

export async function mulai(ids, { lebar = false, soal = false } = {}) {
  const daftar = await (await fetch(new URL("../content/daftar.json", import.meta.url))).json();
  const simpanan = soal ? Object.entries(localStorage).filter(([k]) => k.startsWith("dojo2:")) : [];
  window.__uji = { selesai: false, halaman: 0, contoh: 0, soal: 0, masalah: [] };
  // Jawaban lama mengisi kotak soal lebih dulu, sehingga "jawaban kosong" tidak pernah kosong.
  if (simpanan.some(([k, v]) => k === "dojo2:jawab" && v !== "{}")) window.__uji.catatan = "Browser ini sudah menyimpan jawaban soal. Hapus kunci dojo2:* di localStorage dan muat ulang dulu, supaya soal yang sudah terisi tidak dilaporkan sebagai masalah.";
  for (const L of daftar.filter(x => !ids || ids.includes(x.id))) {
    // Bab yang gagal dimuat (misalnya komputer sempat tidur) dicatat sebagai masalah, lalu lanjut ke bab berikutnya.
    let materi, halamanBab, snaps;
    try {
      materi = await loadLesson(L.id); halamanBab = pagesOf(materi);
      snaps = await fetch(new URL(`../content/hasil/${L.id}.json`, import.meta.url)).then(r => { if (!r.ok) throw new Error(`content/hasil/${L.id}.json belum ada`); return r.json(); });
    } catch (e) { window.__uji.masalah.push(`${L.id}: gagal dimuat, bab ini belum diuji (${e.message})`); continue; }
    if (halamanBab.length !== L.bagian.length) window.__uji.masalah.push(`${L.id}: daftar.json berisi ${L.bagian.length} halaman, babnya ${halamanBab.length}. Jalankan tools/build-daftar.mjs.`);
    for (let n = 1; n <= halamanBab.length; n++) {
      if (soal && !(halamanBab[n - 1] && halamanBab[n - 1].drills.length)) continue;
      try { window.__uji.masalah.push(...await (soal ? soalHalaman(L.id, n, halamanBab[n - 1].drills, materi) : halaman(L.id, n, snaps, lebar, materi))); }
      catch (e) { window.__uji.masalah.push(`${L.id}/${n}: ${e.message}`); }
      window.__uji.halaman++;
    }
  }
  if (soal) { // jangan menimpa progres pembaca dengan jawaban uji
    await tidur(600);
    Object.keys(localStorage).filter(k => k.startsWith("dojo2:")).forEach(k => localStorage.removeItem(k));
    simpanan.forEach(([k, v]) => localStorage.setItem(k, v));
  }
  window.__uji.selesai = true;
  return window.__uji;
}
