// Menulis dua berkas yang dibaca halaman:
//   content/daftar.json   judul bab, judul bagian, dan id soal (dibaca saat halaman pertama dibuka)
//   content/rujukan.json  semua bentuk perintah dan semua istilah (dibaca saat halaman "Semua perintah" atau "Semua istilah" dibuka)
// Jalankan setiap kali judul, susunan bagian, soal, istilah, atau tabel perintah berubah: node dojo/tools/build-daftar.mjs
// tools/tests/daftar.test.mjs gagal kalau salah satu berkasnya ketinggalan.
import fs from "node:fs";
import { loadLessons } from "../content/index.js";
import { blocksOf, daftarOf } from "../app/bagian.js";

const baris = (xs) => "[\n" + xs.map(x => JSON.stringify(x)).join(",\n") + "\n]";
export const daftarText = async () => baris(daftarOf(await loadLessons())) + "\n";
/** Istilah ditulis huruf kecil di berkas bab; di daftar istilah dipakai tulisan yang paling sering muncul di halamannya (1nf menjadi 1NF). */
function tulisan(term, teks) {
  const hitung = new Map();
  for (const [x] of teks.matchAll(new RegExp(`(?<![\\p{L}\\p{N}])${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "giu"))) hitung.set(x, (hitung.get(x) || 0) + 1);
  const awal = term[0].toUpperCase() + term.slice(1);
  if (hitung.has(term) || term.includes(" ")) hitung.delete(awal); // huruf besar di awal kalimat bukan cara menulis istilahnya
  return [...hitung].sort((a, b) => b[1] - a[1] || (a[0] === term ? -1 : 1))[0]?.[0] || term;
}
export async function rujukanText() {
  const lessons = await loadLessons();
  const perintah = lessons.filter(L => L.perintah && L.perintah.length).map(L => ({ id: L.id, bab: L.title, baris: L.perintah }));
  const pernah = new Set(), istilah = [];
  for (const L of lessons) for (const t of L.terms || []) {
    const kunci = t.term.toLowerCase(), teks = L.sections.flatMap(blocksOf).filter(b => typeof b === "string").join(" ").replace(/<[^>]+>/g, " ");
    if (pernah.has(kunci)) continue; // istilah yang dijelaskan lagi di bab lain cukup sekali, dari bab pertama
    pernah.add(kunci); istilah.push({ term: tulisan(t.term, teks), def: t.def, id: L.id, bab: L.title });
  }
  istilah.sort((a, b) => a.term.localeCompare(b.term, "id", { sensitivity: "base" }));
  return `{"perintah": ${baris(perintah)},\n"istilah": ${baris(istilah)}}\n`;
}
export const DAFTAR = new URL("../content/daftar.json", import.meta.url);
export const RUJUKAN = new URL("../content/rujukan.json", import.meta.url);

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/").split("/").pop())) {
  for (const [nama, alamat, teks] of [["daftar.json", DAFTAR, await daftarText()], ["rujukan.json", RUJUKAN, await rujukanText()]]) {
    fs.writeFileSync(alamat, teks);
    console.log(`content/${nama}: ${teks.length} karakter`);
  }
}
