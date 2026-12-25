// Membandingkan satu bab dengan versinya di commit lama: potongan kode, nama khusus, dan angka yang hilang dari teks,
// serta angka baru yang tidak punya bukti di hasil contoh, soal, atau versi lama. Dipakai saat bab ditulis ulang.
// Pemakaian: node dojo/tools/banding-versi.mjs <id bab> [commit]      (bawaan: ff6a940, versi v2)
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { blocksOf, examplesOf, htmlOf } from "../app/bagian.js";

const [id, commit = "ff6a940"] = process.argv.slice(2);
if (!id) { console.error("Pemakaian: node dojo/tools/banding-versi.mjs <id bab> [commit]"); process.exit(2); }
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const tmp = path.join(os.tmpdir(), `dojo-lama-${id}-${process.pid}.mjs`);
fs.writeFileSync(tmp, execFileSync("git", ["show", `${commit}:dojo/content/${id}.js`], { cwd: root, maxBuffer: 1 << 26 }));
const lama = (await import(pathToFileURL(tmp).href)).default;
fs.unlinkSync(tmp);
const baru = (await import(pathToFileURL(path.join(root, `dojo/content/${id}.js`)).href)).default;
const snapPath = path.join(root, `dojo/content/hasil/${id}.json`);
const snap = fs.existsSync(snapPath) ? fs.readFileSync(snapPath, "utf8") : "";

const decode = (h) => String(h || "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const plain = (h) => decode(String(h || "").replace(/<[^>]+>/g, " "));
/** Semua teks yang dibaca pembaca, tanpa soal. */
function prose(L) {
  const out = [L.lead, ...(L.goals || []), ...(L.summary || []), ...(L.terms || []).map(t => t.def), ...(L.tsql || []).flatMap(t => [t.pg, t.tsql, t.note])];
  for (const s of L.sections) {
    out.push(s.title, htmlOf(s), ...examplesOf(s).map(e => e.note));
    for (const b of blocksOf(s)) if (b.tabel) out.push(b.judul, b.catatan, ...(b.tambah ? b.tambah.isi : []));
    if (s.cek) out.push(s.cek.q, ...s.cek.opsi.flatMap(o => [o.t, o.kenapa]));
  }
  return out.filter(Boolean).join("\n");
}
const drillText = (L) => L.drills.map(d => JSON.stringify(d)).join("\n");
const codeOf = (L) => L.sections.flatMap(s => examplesOf(s).map(e => [e.code || e.sql, e.keluaran, e.setup].filter(Boolean).join("\n"))).join("\n");

const codes = (h) => new Set([...h.matchAll(/<code>([\s\S]*?)<\/code>/g)].map(m => decode(m[1].replace(/<[^>]+>/g, "")).trim()).filter(c => c.length > 1 && c.length < 90));
const names = (h) => new Set(plain(h).match(/\b(?:[A-Z]{2,}[\w-]*|[A-Z][a-z]+[A-Z]\w+|[A-Z]-[A-Z]\w+)\b/g) || []);
function numbers(text) {
  const out = new Map();
  for (const m of text.matchAll(/(?<![\w.,-])(\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:[.,]\d+)?)(?![\w]|[.,]\d)/g)) {
    const t = m[1];
    const v = /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t) ? Number(t.replace(/\./g, "").replace(",", ".")) : Number(t.replace(",", "."));
    if (v >= 10 || !Number.isInteger(v)) out.set(v, t);
  }
  return out;
}
const list = (xs) => xs.length ? xs.join("  |  ") : "(tidak ada)";

const L0 = prose(lama), L1 = prose(baru), rest1 = plain(L1) + "\n" + codeOf(baru) + "\n" + decode(drillText(baru));
const c1 = codes(L1), lostCode = [...codes(L0)].filter(c => !c1.has(c) && !rest1.toLowerCase().includes(c.toLowerCase()));
const lostNames = [...names(L0)].filter(n => !rest1.toLowerCase().includes(n.toLowerCase()));
const n0 = numbers(plain(L0)), n1 = numbers(plain(L1));
const rawNums = new Set([...(codeOf(baru) + "\n" + snap + "\n" + drillText(baru) + "\n" + codeOf(lama)).matchAll(/\d+(?:\.\d+)?/g)].map(m => Number(m[0])));
const known = new Set([...rawNums, ...n0.keys(), ...numbers(decode(drillText(baru))).keys(), ...numbers(plain(codeOf(lama))).keys()]);
console.log(`== ${id}: ${lama.sections.length} bagian lama → ${baru.sections.length} bagian baru; ${plain(L0).split(/\s+/).length} → ${plain(L1).split(/\s+/).length} kata`);
console.log("\nPotongan kode yang hilang dari teks:\n  " + list(lostCode));
console.log("\nNama khusus yang hilang:\n  " + list(lostNames));
console.log("\nAngka yang hilang:\n  " + list([...n0].filter(([v]) => !n1.has(v) && !rawNums.has(v)).map(([, t]) => t)));
console.log("\nAngka baru TANPA bukti (tidak ada di hasil contoh, kode, soal, atau versi lama; buktikan dengan query):\n  " + list([...n1].filter(([v]) => !known.has(v)).map(([, t]) => t)));
