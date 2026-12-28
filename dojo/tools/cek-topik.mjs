// Memeriksa kelengkapan topik satu bab atau lebih, dan menunjukkan di halaman mana setiap topik dibahas.
// Pemakaian: node dojo/tools/cek-topik.mjs sql-15 [py-08 …]   setiap topik wajib beserta halamannya
//            node dojo/tools/cek-topik.mjs                     semua bab, hanya yang bermasalah
//            node dojo/tools/cek-topik.mjs --rekam [id …]      menambah topik bab itu (atau semua bab yang sudah tampil) ke topik-lama.json
// Merekam hanya menambah. Topik yang memang harus dibuang dihapus dari topik-lama.json dengan tangan, supaya tidak ada yang hilang tanpa disengaja.
import { LESSON_ORDER, loadLesson, loadLessons } from "../content/index.js";
import { wajibDi } from "./topik-bab.mjs";
import { letakTopik, periksaTopik, simpanTopikLama, topikKini, topikLama } from "./lib/topik.mjs";

const ids = process.argv.slice(2).filter(x => !x.startsWith("--"));
if (process.argv.includes("--rekam")) {
  const lama = topikLama(), gabung = (a = [], b = []) => [...new Set([...a, ...b])];
  for (const L of ids.length ? await Promise.all(ids.map(loadLesson)) : await loadLessons()) {
    const kini = topikKini(L), x = lama[L.id] || {};
    lama[L.id] = { istilah: gabung(x.istilah, kini.istilah), perintah: gabung(x.perintah, kini.perintah), bentuk: gabung(x.bentuk, kini.bentuk) };
  }
  simpanTopikLama(Object.fromEntries(LESSON_ORDER.filter(id => lama[id]).map(id => [id, lama[id]])));
  console.log(`topik-lama.json: ${Object.keys(lama).length} bab`);
}
let masalah = 0;
for (const L of ids.length ? await Promise.all(ids.map(loadLesson)) : await loadLessons()) {
  if (ids.length) for (const t of wajibDi(L.id)) {
    const x = letakTopik(L, t);
    console.log(`${String(x.sebut).padStart(3)}x  ${t}${x.halaman.length ? "  → halaman " + x.halaman.map(h => h.no).join(", ") : ""}${x.soal ? `; ${x.soal} soal` : ""}${x.sebut && !x.menonjol ? "  ← hanya lewat di kalimat biasa, periksa apakah benar dijelaskan" : ""}`);
  }
  for (const m of periksaTopik(L)) { console.log(`${L.id}: ${m}`); masalah++; }
}
console.log(masalah ? `\n${masalah} masalah kelengkapan.` : "Semua topik wajib ada.");
process.exit(masalah ? 1 : 0);
