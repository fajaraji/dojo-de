// Menulis content/daftar.json: daftar isi ringkas (judul bab, judul bagian, id soal) yang dibaca halaman saat pertama dibuka.
// Jalankan setiap kali judul, susunan bagian, atau soal berubah: node dojo/tools/build-daftar.mjs
// tools/tests/daftar.test.mjs gagal kalau berkasnya ketinggalan.
import fs from "node:fs";
import { loadLessons } from "../content/index.js";
import { daftarOf } from "../app/bagian.js";

export const daftarText = async () => "[\n" + daftarOf(await loadLessons()).map(x => JSON.stringify(x)).join(",\n") + "\n]\n";
export const DAFTAR = new URL("../content/daftar.json", import.meta.url);

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/").split("/").pop())) {
  const text = await daftarText();
  fs.writeFileSync(DAFTAR, text);
  console.log(`content/daftar.json: ${text.length} karakter`);
}
