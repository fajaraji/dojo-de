// Rujukan maju: istilah yang dipakai sebuah bab padahal baru dijelaskan di bab sesudahnya.
// Pemakaian: node dojo/tools/cek-istilah.mjs [id …]   tanpa id = semua bab
// Hasilnya daftar untuk dibaca, bukan vonis: kata biasa seperti "batch" boleh dipakai dengan arti sehari-hari.
// Kalau memang istilahnya, jelaskan artinya di tempat itu, ganti dengan kata biasa, atau pindahkan.
import { fileURLToPath } from "node:url";
import { LESSON_ORDER } from "../content/index.js";
import { muatBab } from "./lib/muat.mjs";
import { istilahDipakai } from "./lib/topik.mjs";

const ids = process.argv.slice(2), berkas = (id) => fileURLToPath(new URL(`../content/${id}.js`, import.meta.url));
const lessons = (await Promise.all(LESSON_ORDER.map(id => muatBab(berkas(id), id, { wajib: ids.includes(id) })))).filter(L => !L.draft && !L.missing);
for (const [i, L] of lessons.entries()) {
  if (ids.length && !ids.includes(L.id)) continue;
  const kenal = new Set(lessons.slice(0, i + 1).flatMap(x => (x.terms || []).map(t => t.term.toLowerCase())));
  const nanti = lessons.slice(i + 1).flatMap(x => (x.terms || []).filter(t => !kenal.has(t.term.toLowerCase())).map(t => [t.term, x.id]));
  const pakai = istilahDipakai(L, nanti);
  if (pakai.length) console.log(`${L.id}: ${pakai.map(p => `${p.term} (halaman ${p.halaman.join(", ")}; dijelaskan di ${p.di})`).join(" · ")}`);
}
