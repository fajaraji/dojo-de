// Mencetak satu bab sebagai teks biasa, persis yang dilihat pembaca di layar (tanpa kunci jawaban).
// Dipakai untuk menguji materi: berikan teksnya kepada orang atau model yang belum mengenal topiknya, lalu minta menjawab setiap "Cek".
// Pemakaian: node dojo/tools/teks.mjs sql-05 [--kunci]
//            node dojo/tools/teks.mjs sql-05 --istilah   (nama istilah yang sudah dikenalkan bab-bab sebelumnya)
//            node dojo/tools/teks.mjs sql-05 --ringkas --halaman=6-11   (tanpa kode persiapan, hanya halaman 6 sampai 11)
//            node dojo/tools/teks.mjs sql-05 --jawaban   (huruf jawaban benar setiap "Cek", untuk mencocokkan hasil uji pembaca)
import fs from "node:fs";
import { LESSON_ORDER, loadLesson } from "../content/index.js";
import { blocksOf, openingLabel, pagesOf, preparedOf, repeatedOpenings, shuffled } from "../app/bagian.js";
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

// pembuka yang sama dengan contoh sebelumnya dilipat, seperti di halaman
let lipat = new Map(), bab = null, siap = new Set();
const kodeDari = (b) => {
  const kode = b.sql || b.code || "", n = lipat.get(b), baris = kode.split("\n"), p = preparedOf(b, bab);
  const awal = !p || siap.has(b.setup) ? "" : `[Sudah disiapkan: ${polos(p.label)}${p.code && !ada("--ringkas") ? `. Kodenya bisa dibuka:\n${p.code}\n` : ""}]\n`;
  if (p) siap.add(b.setup);
  return awal + (n ? `[dilipat, sama seperti contoh sebelumnya: ${openingLabel(baris.slice(0, n).join("\n"))}]\n${baris.slice(n).join("\n")}` : kode);
};

function blok(b, key, snaps) {
  if (typeof b === "string") return polos(b);
  const s = snaps[key];
  if (b.tabel) return `[Tabel${b.judul ? `: ${b.judul}` : ""}]\n${tabel(s, b.kolom, { titik: true })}`;
  if (b.langkah) return `[Peragaan: ${b.judul || ""}]\n` + b.langkah.map((l, i) => { const s = snaps[`${key}-${i}`]; return [`Langkah ${i + 1}.`, l.tabel ? "" : kodeDari(l), l.keluaran || (l.tabel ? tabel(s, l.kolom, { titik: true }) : hasil(s)), polos(l.t)].filter(Boolean).join("\n"); }).join("\n");
  if (b.banding) return `[Bandingkan: ${b.judul || ""}]\n` + b.banding.map((l, i) => { const s = snaps[`${key}-${i}`]; return [`(${l.nama})`, kodeDari(l), l.keluaran || (l.tabel ? tabel(s, l.kolom, { titik: true }) : hasil(s)), polos(l.t)].filter(Boolean).join("\n"); }).join("\n\n");
  const kode = kodeDari(b);
  return `${b.tebak ? `TEBAK DULU: ${polos(b.tebak)}\n` : ""}KODE${b.filename ? ` (berkas ${b.filename})` : ""}:\n${kode}\n${b.keluaran ? "KELUARAN:\n" + b.keluaran : hasil(s)}${b.note ? "\n" + polos(b.note) : ""}`;
}

const ada = (x) => process.argv.includes(x);
for (const id of process.argv.slice(2).filter(x => !x.startsWith("--"))) {
  if (ada("--istilah")) {
    console.log(`Istilah yang sudah dikenalkan sebelum ${id}:`);
    for (const x of LESSON_ORDER.slice(0, LESSON_ORDER.indexOf(id))) { const terms = (await loadLesson(x)).terms; if (terms.length) console.log(`- ${x}: ${terms.map(t => polos(t.term)).join(", ")}`); }
    continue;
  }
  if (ada("--jawaban")) {
    const L = await loadLesson(id);
    console.log(id + ": " + L.sections.map((x, i) => x.cek ? `${i + 1}${"ABCDE"[shuffled(x.cek.opsi.length, x.cek.q).findIndex(k => x.cek.opsi[k].benar)]}` : "").filter(Boolean).join(" "));
    continue;
  }
  const L = await loadLesson(id), kunci = ada("--kunci");
  lipat = repeatedOpenings(L); bab = L;
  const snaps = JSON.parse(fs.readFileSync(new URL(`../content/hasil/${id}.json`, import.meta.url), "utf8"));
  const out = [`# ${polos(L.title)}`, polos(L.lead), "Setelah bab ini kamu bisa:\n" + L.goals.map(g => "- " + polos(g)).join("\n")];
  const [dari, sampai] = (process.argv.find(x => x.startsWith("--halaman=")) || "--halaman=1-999").slice(10).split("-").map(Number);
  pagesOf(L).filter(p => p.type !== "rangkuman").forEach((p, n) => {
    if (n + 1 < dari || n + 1 > (sampai || dari)) return;
    siap = new Set();
    out.push(`\n## Bagian ${n + 1}: ${polos(p.title)}`);
    const i = L.sections.findIndex(s => s.title === p.title), sec = L.sections[i];
    if (sec) {
      blocksOf(sec).forEach((b, k) => out.push(blok(b, `${i}-${k}`, snaps)));
      if (sec.cek) out.push(`CEK: ${polos(sec.cek.q)}\n` + shuffled(sec.cek.opsi.length, sec.cek.q).map((x, k) => { const o = sec.cek.opsi[x]; return `${"ABCDE"[k]}. ${polos(o.t)}${kunci ? `  [${o.benar ? "BENAR" : "salah"}] ${polos(o.kenapa)}` : ""}`; }).join("\n"));
    }
    for (const d of p.drills) out.push(`LATIHAN ${d.id} (${d.kind}): ${polos(d.prompt)}${d.options ? "\n" + shuffled(d.options.length, d.id).map((x, k) => `${"ABCDEFGH"[k]}. ${polos(d.options[x])}`).join("\n") : ""}${d.statements ? "\nYa atau Tidak:\n" + d.statements.map((s, k) => `${k + 1}. ${polos(s)}`).join("\n") : ""}${d.rows ? `\nPasangkan:\n${d.rows.map((s, k) => `${k + 1}. ${polos(s)}`).join("\n")}\nPilihannya: ${shuffled(d.choices.length, d.id).map(c => polos(d.choices[c])).join(" | ")}` : ""}${kunci && Array.isArray(d.answer) ? `\n[KUNCI: ${d.kind === "yesno" ? d.answer.map(x => x ? "Ya" : "Tidak").join(", ") : d.kind === "match" ? d.answer.map((x, k) => `${k + 1}=${polos(d.choices[x])}`).join("; ") : d.answer.map(x => polos(d.options[x])).join(d.kind === "order" ? " → " : "; ")}] ${polos(d.why)}` : ""}${d.start ? "\nKODE AWAL (sengaja belum benar):\n" + d.start : ""}${d.command ? "\nPERINTAH DI BAWAH SOAL:\n" + d.command : ""}`);
  });
  if (L.terms.length) out.push("\n## Istilah\n" + L.terms.map(t => `- ${polos(t.term)}: ${polos(t.def)}`).join("\n"));
  out.push("## Rangkuman\n" + L.summary.map(x => "- " + polos(x)).join("\n"));
  if (L.perintah && L.perintah.length) out.push("## Bentuk umum perintah\n" + L.perintah.map(p => `${p.kelompok ? `[${polos(p.kelompok)}]\n` : ""}- ${p.bentuk}: ${polos(p.arti)}`).join("\n"));
  if (L.tsql && L.tsql.length) out.push("## Padanan T-SQL\n" + L.tsql.map(t => `- ${polos(t.pg)} → ${polos(t.tsql)}: ${polos(t.note)}`).join("\n"));
  console.log(out.join("\n\n"));
}
