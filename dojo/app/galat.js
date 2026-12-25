// Menampilkan error PostgreSQL dan Python beserta penjelasannya dalam bahasa Indonesia.
// Tidak memakai DOM, supaya dipakai halaman (hasil langsung) dan rekaman contoh yang sengaja gagal.
import { esc } from "./tabel.js";
import { explainPgError, explainPyError } from "./hints.js";

export function pgErrorHtml(r, sql) {
  if (r.stopped) return `<div class="fb info">${esc(r.error.message)}</div>`;
  if (r.timedOut) return `<div class="fb bad"><b>Query dihentikan.</b> ${esc(r.error.message)}</div>`;
  const ex = explainPgError(r.error, sql);
  return `<div class="fb bad"><b>${esc(ex.judul)}.</b> ${esc(ex.isi).replace(/\n/g, "<br>")}<br><span class="kbd">Pesan asli PostgreSQL${r.error.code ? ` (kode ${esc(r.error.code)})` : ""}: ${esc(r.error.message)}</span></div>`;
}

/**
 * Traceback tanpa baris dari dalam mesin dan pustaka: yang tersisa tempat kejadian di kode pembaca dan nama errornya.
 * Setiap tempat diawali dua spasi dan File "…"; baris menjorok sesudahnya (kode dan tanda ^) milik tempat itu.
 */
export function tracebackTail(error) {
  if (!error.traceback) return error.message;
  const semua = error.traceback.trimEnd().split("\n");
  // error berantai mencetak beberapa traceback; yang sampai ke pembaca adalah yang terakhir
  const awal = semua.lastIndexOf("Traceback (most recent call last):");
  const sisa = []; let buang = false;
  for (const baris of semua.slice(Math.max(awal, 0))) {
    const berkas = /^  File "([^"]+)"/.exec(baris);
    if (berkas) buang = !/^(kodemu\.py|<exec>|\/kerja\/)/.test(berkas[1]);
    else if (!baris.startsWith(" ")) buang = false;
    if (!buang) sisa.push(baris);
  }
  // salah tulis (SyntaxError) tidak punya "in <module>", dan Python sungguhan mencetaknya tanpa baris Traceback
  if (sisa[0] && sisa[0].startsWith("Traceback") && !sisa.some(b => /^  File .*, in /.test(b)) && sisa.length > 2) sisa.shift();
  return sisa.slice(-14).join("\n");
}

export function pyErrorHtml(r) {
  if (r.stopped) return `<div class="fb info">${esc(r.error.message)}</div>`;
  if (r.timedOut) return `<div class="fb bad"><b>Kode dihentikan.</b> ${esc(r.error.message)}</div>`;
  const ex = explainPyError(r.error);
  return `<div class="fb bad"><b>${esc(ex.judul)}.</b> ${esc(ex.isi)}<br><span class="kbd">Pesan asli Python:</span><pre class="pyout">${esc(tracebackTail(r.error))}</pre></div>`;
}
