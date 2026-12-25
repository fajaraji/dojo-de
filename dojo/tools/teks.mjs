// Mencetak satu bab sebagai teks biasa, persis yang dilihat pembaca di layar (tanpa kunci jawaban).
// Dipakai untuk menguji materi: berikan teksnya kepada orang atau model yang belum mengenal topiknya, lalu minta menjawab setiap "Cek".
// Pemakaian: node dojo/tools/teks.mjs sql-05 [--kunci]
import fs from "node:fs";
import { loadLesson } from "../content/index.js";
import { blocksOf, pagesOf, shuffled } from "../app/bagian.js";
import { readable } from "../app/tabel.js";

const polos = (h) => String(h ?? "")
  .replace(/<li[^>]*>/g, "\n- ").replace(/<\/t[dh]>/g, " | ").replace(/\s*<\/tr>\s*/g, "\n").replace(/<\/(p|ul|ol|table|details|summary|aside|blockquote|pre|h\d|div)>/g, "\n").replace(/<\/b><p>/g, ": ")
  .replace(/<br\s*\/?>/g, "\n").replace(/<[^>]+>/g, "")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
  .replace(/\n{3,}/g, "\n\n").trim();

// Tabel kecil di dalam teks memakai titik ribuan seperti di halaman; hasil contoh ditulis apa adanya.
const tabel = (snap, kolom, { max = 12, titik = false } = {}) => {
  if (!snap || !snap.k) return "(hasil tidak direkam)";
  const rows = snap.r.slice(0, max).map(r => r.map((v, i) => v === null ? "NULL" : titik && snap.a[i] && !/(^|_)(id|no|key|sk|bk|tahun|offset|partition)$/i.test(snap.k[i]) ? readable(v) : String(v)).join(" | "));
  return [(kolom || snap.k).join(" | "), ...rows].join("\n") + (snap.n > rows.length ? `\n(${snap.n} baris, ${rows.length} pertama ditampilkan)` : "");
};
const hasil = (snap) => {
  if (!snap) return "";
  if (snap.galat) return "ERROR (disengaja):\n" + (snap.galat.traceback || `${snap.galat.code || ""} ${snap.galat.message}`.trim());
  return "HASIL:\n" + (snap.k ? tabel(snap) : snap.stdout ?? snap.out ?? JSON.stringify(snap));
};

function blok(b, key, snaps) {
  if (typeof b === "string") return polos(b);
  const s = snaps[key];
  if (b.tabel) return `[Tabel: ${b.judul || ""}]\n${tabel(s, b.kolom)}`;
  if (b.langkah) return `[Peragaan: ${b.judul || ""}]\n` + b.langkah.map((l, i) => `Langkah ${i + 1}. ${polos(l.t)}${l.tabel ? "\n" + tabel(snaps[`${key}-${i}`], l.kolom) : ""}`).join("\n");
  if (b.banding) return `[Bandingkan: ${b.judul || ""}]\n` + b.banding.map((l, i) => { const s = snaps[`${key}-${i}`]; return [`(${l.nama})`, l.sql || l.code, l.keluaran || (l.tabel ? tabel(s, l.kolom) : hasil(s)), polos(l.t)].filter(Boolean).join("\n"); }).join("\n\n");
  const kode = b.sql || b.code || "";
  return `${b.tebak ? `TEBAK DULU: ${polos(b.tebak)}\n` : ""}KODE:\n${kode}\n${b.keluaran ? "KELUARAN:\n" + b.keluaran : hasil(s)}${b.note ? "\n" + polos(b.note) : ""}`;
}

for (const id of process.argv.slice(2).filter(x => !x.startsWith("--"))) {
  const L = await loadLesson(id), kunci = process.argv.includes("--kunci");
  const snaps = JSON.parse(fs.readFileSync(new URL(`../content/hasil/${id}.json`, import.meta.url), "utf8"));
  const out = [`# ${polos(L.title)}`, polos(L.lead), "Setelah bab ini kamu bisa:\n" + L.goals.map(g => "- " + polos(g)).join("\n")];
  pagesOf(L).forEach((p, n) => {
    out.push(`\n## Bagian ${n + 1}: ${polos(p.title)}`);
    const i = L.sections.findIndex(s => s.title === p.title), sec = L.sections[i];
    if (sec) {
      blocksOf(sec).forEach((b, k) => out.push(blok(b, `${i}-${k}`, snaps)));
      if (sec.cek) out.push(`CEK: ${polos(sec.cek.q)}\n` + shuffled(sec.cek.opsi.length, `${id}-cek-${i}`).map((x, k) => { const o = sec.cek.opsi[x]; return `${"ABCDE"[k]}. ${polos(o.t)}${kunci ? `  [${o.benar ? "BENAR" : "salah"}] ${polos(o.kenapa)}` : ""}`; }).join("\n"));
    }
    for (const d of p.drills) out.push(`LATIHAN ${d.id} (${d.kind}): ${polos(d.prompt)}${d.options ? "\n" + shuffled(d.options.length, d.id).map((x, k) => `${"ABCDE"[k]}. ${polos(d.options[x])}`).join("\n") : ""}${d.start ? "\nKODE AWAL:\n" + d.start : ""}`);
  });
  out.push("\n## Istilah\n" + L.terms.map(t => `- ${polos(t.term)}: ${polos(t.def)}`).join("\n"), "## Rangkuman\n" + L.summary.map(x => "- " + polos(x)).join("\n"));
  if (L.tsql && L.tsql.length) out.push("## Padanan T-SQL\n" + L.tsql.map(t => `- ${polos(t.pg)} → ${polos(t.tsql)}: ${polos(t.note)}`).join("\n"));
  console.log(out.join("\n\n"));
}
