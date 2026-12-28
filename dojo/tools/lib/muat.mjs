// Memuat berkas bab untuk alat-alat pemeriksa. Kalau penulis lain sedang menyimpan sebuah bab, berkasnya bisa rusak beberapa detik:
// ditunggu dan dicoba lagi, lalu bab itu dilewati dengan peringatan. Bab yang sedang diperiksa sendiri tetap menggagalkan alat.
import { pathToFileURL } from "node:url";

const jeda = (ms) => new Promise(r => setTimeout(r, ms));

export async function muatBab(file, id, { wajib = false, coba = 5 } = {}) {
  for (let n = 0; ; n++) {
    try { return (await import(pathToFileURL(file).href + (n ? `?ulang=${n}` : ""))).default; }
    catch (e) {
      if (wajib) throw e;
      if (n + 1 >= coba) { console.warn(`Peringatan: ${id} tidak bisa dimuat (${e.message}). Bab itu dilewati, jadi isinya dianggap belum diajarkan.`); return { id, missing: true }; }
      await jeda(4000);
    }
  }
}
