// Uji tampilan di browser sungguhan: buka situs, lalu di konsol jalankan
//   const u = await import(new URL("tools/uji-browser.mjs", document.baseURI)); u.mulai(["sql-05", "py-02"]);
// Setiap bagian dibuka satu per satu. Yang diperiksa: isi yang bolong, halaman yang melebar melewati layar, tombol peraga, cek pemahaman,
// kode yang tampil sama dengan kode di materi, tombol Ubah, dan setiap contoh dijalankan lalu dicocokkan dengan rekamannya. Perkembangannya ada di window.__uji.
// Pilihan: {lebar: true} hanya memeriksa lebar halaman dan kata yang terpotong di tabel; {soal: true} hanya mengerjakan semua soal latihan dengan mengklik tombolnya
// (jawaban salah, petunjuk, solusi, jawaban benar). Progres di browser dikembalikan sesudahnya; muat ulang halaman setelah selesai.
import { loadLesson } from "../content/index.js";
import { itemByKey, pagesOf } from "../app/bagian.js";

const tidur = (ms) => new Promise(r => setTimeout(r, ms));
const sampai = async (f, ms = 90000) => { const t = Date.now(); while (Date.now() - t < ms) { if (f()) return true; await tidur(60); } return false; };
const sel = (box) => [...box.querySelectorAll("tbody tr, table tr")].map(tr => [...tr.querySelectorAll("td")].map(td => td.textContent)).filter(r => r.length);
const pre = (box) => [...box.querySelectorAll("pre")].map(p => p.textContent.trim()).join("\n");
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

// Mengerjakan semua soal di satu halaman seperti pembaca: salah dulu, buka petunjuk dan solusi, lalu benar.
async function soalHalaman(id, n, soal) {
  const main = document.getElementById("main"), masalah = [];
  main.innerHTML = ""; await buka(id, n); await sampai(() => main.querySelector("h1")); await tidur(60);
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
  for (const L of daftar.filter(x => !ids || ids.includes(x.id))) {
    const materi = await loadLesson(L.id), halamanBab = pagesOf(materi), snaps = await (await fetch(new URL(`../content/hasil/${L.id}.json`, import.meta.url))).json();
    for (let n = 1; n <= L.bagian.length; n++) {
      if (soal && !(halamanBab[n - 1] && halamanBab[n - 1].drills.length)) continue;
      try { window.__uji.masalah.push(...await (soal ? soalHalaman(L.id, n, halamanBab[n - 1].drills) : halaman(L.id, n, snaps, lebar, materi))); }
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
