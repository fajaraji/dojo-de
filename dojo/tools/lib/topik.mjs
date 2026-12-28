// Penjaga kelengkapan: topik yang wajib ada di sebuah bab tidak boleh hilang.
//   Topik wajib setiap bab ada di tools/topik-bab.mjs.
//   Bab yang sudah tampil juga dijaga oleh tools/topik-lama.json: rekaman istilah, perintah, dan bentuk perintah yang pernah ada (tools/cek-topik.mjs --rekam).
import fs from "node:fs";
import { wajibDi } from "../topik-bab.mjs";
import { blocksOf, examplesOf, panelsOf } from "../../app/bagian.js";

const LAMA = new URL("../topik-lama.json", import.meta.url);
export const topikLama = () => fs.existsSync(LAMA) ? JSON.parse(fs.readFileSync(LAMA, "utf8")) : {};
export const simpanTopikLama = (isi) => fs.writeFileSync(LAMA, "{\n" + Object.entries(isi).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n") + "\n}\n");

const polos = (h) => String(h ?? "").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");
const kode = (b) => [b.sql, b.code, b.note, b.keluaran].filter(Boolean).join("\n");

/** Penjelasan dan kode setiap halaman materi (bukan daftar istilah, rangkuman, tabel perintah, atau soal). */
export const isiHalaman = (L) => (L.sections || []).map(s => ({ title: s.title,
  teks: polos([s.title, ...blocksOf(s).flatMap(b => typeof b === "string" ? [b] : [b.judul, b.catatan, ...(b.tambah ? [b.tambah.judul, ...b.tambah.isi] : []), ...(b.kolom || []), ...(panelsOf(b) || []).flatMap(l => [l.nama, l.t])]), ...examplesOf(s).map(kode)].filter(Boolean).join("\n")) }));
/** Yang menonjol di setiap halaman: judul, istilah tebal, kode, dan isi tabel. Topik yang tidak ada di sini hanya lewat di kalimat biasa. */
const isiMenonjol = (L) => (L.sections || []).map(s => polos([s.title, s.topik, ...blocksOf(s).flatMap(b => typeof b === "string"
  ? [...b.matchAll(/<(b|strong|dfn|code|pre|td|th|h3|li)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m => m[2]) : [b.judul, ...(b.kolom || [])]), ...examplesOf(s).map(kode)].filter(Boolean).join("\n"))).join("\n");
const isiSoal = (L) => (L.drills || []).map(d => polos([d.prompt, d.why, d.model, d.start, d.solution, d.command, ...(d.options || []), ...(d.statements || []), ...(d.rows || []), ...(d.choices || [])].filter(Boolean).join("\n")));

/**
 * Pola satu bentuk topik. Kata pendek harus utuh, supaya "GIN" tidak ketemu di "ingin"; kata panjang boleh berakhiran ("rebalanc" cocok dengan "rebalancing").
 * Singkatan huruf besar sampai 5 huruf harus ditulis huruf besar, kecuali sebagai fungsi atau perintah di kode, misalnya least(.
 */
function pola(b) {
  const aman = b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
  const depan = /^[\p{L}\p{N}_]/u.test(b) ? "(?<![\\p{L}\\p{N}_])" : "", pendek = b.length <= 5 && /^[\p{L}\p{N}_]+$/u.test(b);
  const belakang = pendek ? "(?:s|-?nya)?(?![\\p{L}\\p{N}_])" : "";
  return /^[A-Z]{2,5}$/.test(b) ? new RegExp(`${depan}(?:${aman}${belakang}|${aman.toLowerCase()}(?=\\s*\\())`, "gu") : new RegExp(depan + aman + belakang, "giu");
}

/** Di halaman dan soal mana sebuah topik dibahas. `topik` boleh memuat beberapa bentuk yang sama artinya, dipisah tanda |. Topik "|" berarti tandanya sendiri. */
export function letakTopik(L, topik) {
  const bentuk = (topik === "|" ? [topik] : topik.split("|")).map(pola);
  const hitung = (t) => bentuk.reduce((n, b) => n + (t.match(b) || []).length, 0);
  const halaman = isiHalaman(L).map((h, i) => ({ no: i + 1, n: hitung(h.teks) })).filter(x => x.n);
  return { topik, halaman, sebut: halaman.reduce((n, h) => n + h.n, 0), soal: isiSoal(L).filter(t => hitung(t)).length, menonjol: hitung(isiMenonjol(L)) > 0 };
}

/** Masalah kelengkapan satu bab, sebagai kalimat. */
export function periksaTopik(L) {
  const out = [];
  for (const t of wajibDi(L.id)) {
    const x = letakTopik(L, t);
    if (!x.sebut) out.push(`topik wajib "${t}" belum dibahas di halaman mana pun`);
    else if (x.sebut + x.soal < 2) out.push(`topik wajib "${t}" hanya disebut sekali (halaman ${x.halaman[0].no}); jelaskan artinya, kapan dipakai, atau beri contohnya`);
  }
  const lama = topikLama()[L.id];
  if (lama) {
    const kini = topikKini(L), istilah = new Set(kini.istilah.map(x => x.toLowerCase())), bentuk = new Set(kini.bentuk), teks = isiHalaman(L).map(h => h.teks).join("\n").toLowerCase();
    for (const x of lama.istilah) if (!istilah.has(x.toLowerCase()) && !teks.includes(x.toLowerCase())) out.push(`istilah "${x}" pernah ada di bab ini, sekarang hilang`);
    for (const x of lama.perintah) if (!kini.perintah.includes(x)) out.push(`perintah "${x}" pernah diajarkan di bab ini, sekarang hilang`);
    for (const x of lama.bentuk) if (!bentuk.has(x)) out.push(`baris "${x}" pernah ada di tabel perintah, sekarang hilang`);
  }
  return out;
}

/** Topik satu bab seperti yang direkam ke topik-lama.json. */
export const topikKini = (L) => ({ istilah: (L.terms || []).map(t => t.term), perintah: [...(L.introduces || [])], bentuk: (L.perintah || []).map(p => p.bentuk) });

/** Istilah dari `nanti` ([istilah, id bab yang menjelaskannya]) yang sudah muncul di penjelasan bab ini. */
export function istilahDipakai(L, nanti) {
  const halaman = isiHalaman(L), out = [], pernah = new Set();
  for (const [term, di] of nanti) {
    const kunci = term.toLowerCase();
    if (pernah.has(kunci)) continue;
    pernah.add(kunci);
    const re = new RegExp(`(?<![\\p{L}\\p{N}_])${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}_])`, "iu");
    const no = halaman.flatMap((h, i) => re.test(h.teks) ? [i + 1] : []);
    if (no.length) out.push({ term, di, halaman: no });
  }
  return out;
}
