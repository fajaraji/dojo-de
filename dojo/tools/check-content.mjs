// Pemeriksa materi Dojo. Menjalankan semua contoh dan solusi di PostgreSQL (PGlite), lalu memeriksa
// urutan materi (tidak ada perintah/istilah sebelum diajarkan), kelengkapan soal, panjang teks, dan kata terlarang.
// Hasil contoh yang tampil di halaman (content/hasil/<id>.json) dicocokkan dengan hasil menjalankannya sekarang.
// Pemakaian: node dojo/tools/check-content.mjs [--dir <folder content>] [--lesson <id>[,<id>]] [--rekam] [--potongan 1/3]
//   --rekam      menulis ulang rekaman hasil contoh, lalu tetap memeriksa isinya
//   --potongan   memeriksa sebagian bab saja, supaya beberapa proses bisa jalan bersamaan
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { sqlFeatures, KNOWN_FEATURES } from "./lib/sql-features.mjs";
import { pyFeatures, isKnownPyFeature, localModules } from "./lib/py-features.mjs";
import { writeData, prepare, runCode } from "../app/py-core.js";
import { normalizeStdout } from "../app/drills.js";
import { compareResults } from "../app/checker.js";
import { blocksOf, examplesOf, htmlOf, itemsOf, pagesOf } from "../app/bagian.js";
import { toSnapshot } from "../app/tabel.js";
import { tracebackTail } from "../app/galat.js";
import { checkV3 } from "./lib/periksa-v3.mjs";
import { periksaTopik } from "./lib/topik.mjs";
import { muatBab } from "./lib/muat.mjs";
import { BAB_BARU } from "./topik-bab.mjs";
import { CAKUPAN } from "../content/cakupan.js";
import { TRACKED_TERMS } from "../content/terms.js";
import { PG_PARSERS } from "../app/pg-options.js";
import { PGlite } from "../vendor-npm/node_modules/@electric-sql/pglite/dist/index.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const dir = path.resolve(arg("--dir") || path.join(here, "../content"));
const wanted = arg("--lesson") ? arg("--lesson").split(",") : null;
const [slice, slices] = (arg("--potongan") || "1/1").split("/").map(Number);
const record = process.argv.includes("--rekam");

const { LESSON_ORDER, PREREQ = {} } = await import(pathToFileURL(path.join(dir, "index.js")).href);
const lessons = [];
for (const id of LESSON_ORDER) {
  const file = path.join(dir, id + ".js");
  if (!fs.existsSync(file)) { lessons.push({ id, missing: true }); continue; }
  lessons.push(await muatBab(file, id, { wajib: !wanted || wanted.includes(id) }));
}

const PAGE_COUNT = Object.fromEntries(lessons.filter(L => !L.missing).map(L => [L.id, pagesOf(L).length]));

/** nomor butir daftar resmi → isinya */
const BUTIR = new Map(CAKUPAN.flatMap(D => D.kelompok.flatMap(k => k.butir)).map(([no, isi]) => [no, isi]));
const problems = [], drafts = [];
const report = (id, msg) => problems.push(`${id}: ${msg}`);
const stripHtml = (h) => String(h || "").replace(/<pre[\s\S]*?<\/pre>/g, " ").replace(/<[^>]+>/g, " ").replace(/&[a-z]+;/g, " ");
const BANNED = [/\bcaveat\b/i, /\bmenyempit\b/i, /\bworth noting\b/i, /\u2014/];
const isV3 = (L) => (L.sections || []).some(x => x.isi);

// di bab mana setiap fitur SQL dan istilah diajarkan
const taughtAt = new Map(), definedAt = new Map();
lessons.forEach((L, i) => {
  if (L.missing) return;
  for (const f of L.introduces || []) if (!taughtAt.has(f)) taughtAt.set(f, i);
  for (const t of L.terms || []) if (!definedAt.has(t.term.toLowerCase())) definedAt.set(t.term.toLowerCase(), i);
});

// mesin PostgreSQL dengan data TokoKita
const dbFile = path.join(here, "../data/tokokita-db.tgz");
const db = await PGlite.create({ loadDataDir: new Blob([fs.readFileSync(dbFile)]), parsers: PG_PARSERS });
// Di browser contoh dihentikan sesudah 15 detik, dan laptop pembaca bisa beberapa kali lebih lambat dari mesin ini.
const LAMBAT = 4000;
const terlaluLama = async (r, ulang) => r.ms > LAMBAT && (await ulang()).ms > LAMBAT;
const pesanLambat = (r) => `berjalan ${(r.ms / 1000).toFixed(1)} detik di mesin ini. Batas di browser 15 detik dan laptop pembaca bisa lebih lambat: percepat sampai di bawah ${LAMBAT / 1000} detik`;
async function runTx(setup, sql) {
  await db.exec("begin");
  try {
    if (setup) await db.exec(setup);
    const mulai = performance.now();
    const res = await db.exec(sql, { rowMode: "array" });
    const ms = performance.now() - mulai;
    const shaped = res.map(r => ({ columns: (r.fields || []).map(f => ({ name: f.name, typeId: f.dataTypeID })), rows: r.rows || [] }));
    return { ok: true, ms, last: [...shaped].reverse().find(r => r.columns.length) || null };
  } catch (e) {
    return { ok: false, error: e.message, code: e.code };
  } finally {
    try { await db.exec("rollback"); } catch { /* sudah selesai */ }
  }
}

// mesin Python (Pyodide versi Node), dinyalakan hanya kalau ada bab yang memakai Python
let pyInst = null;
async function pyBoot() {
  const { loadPyodide } = await import("../vendor-npm/node_modules/pyodide/pyodide.mjs");
  pyInst = await loadPyodide({ indexURL: path.join(here, "../vendor/pyodide-314.0.7/") + path.sep });
  writeData(pyInst);
}
async function runPy(code, { setup = "" } = {}) {
  if (!pyInst) await pyBoot();
  let prep = await prepare(pyInst, setup + "\n" + code);
  if (prep.restart) { await pyBoot(); prep = await prepare(pyInst, setup + "\n" + code); }
  return runCode(pyInst, code, setup);
}

// kode di bab beserta bahasanya: contoh (sql/py/shell) dan soal
const exampleCode = (ex) => ex.lang === "py" ? { lang: "py", code: ex.code } : (ex.lang === "shell" || ex.lang === "file") ? null : { lang: "sql", code: ex.sql };
function drillCodes(d) {
  if (d.kind === "py") return [d.start, d.solution, d.check].filter(Boolean).map(code => ({ lang: "py", code }));
  if (d.kind === "number" && d.answerPy) return [{ lang: "py", code: d.answerPy }];
  if (d.kind === "paste") return [];
  return [d.start, d.solution, d.answerSql].filter(Boolean).map(code => ({ lang: "sql", code }));
}

// rekaman hasil contoh: baris yang ditampilkan dibatasi supaya halaman tetap ringan
const MAX_ROWS = 8, MAX_TABLE = 14, MAX_LINES = 30;
const shape = (r, max) => r.last ? toSnapshot(r.last, r.last.rows.length <= MAX_TABLE ? MAX_TABLE : max) : null;
function shapePy(r) {
  const lines = normalizeStdout(r.stdout).split("\n");
  return { out: lines.slice(0, MAX_LINES).join("\n"), ...(lines.length > MAX_LINES ? { lebih: 1 } : {}) };
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const snapFile = (id) => path.join(dir, "hasil", id + ".json");
const checkedIds = lessons.filter(L => wanted ? wanted.includes(L.id) : !L.draft).map(L => L.id).filter((_, k) => k % slices === slice - 1);

for (let i = 0; i < lessons.length; i++) {
  const L = lessons[i];
  if (!checkedIds.includes(L.id)) { if (L.draft && !wanted) drafts.push(L.id); continue; }
  if (L.missing) { report(L.id, `berkas ${L.id}.js belum ada`); continue; }

  // fitur SQL yang boleh dipakai: bab-bab sampai prasyarat, ditambah bab ini sendiri
  const base = PREREQ[L.id] ? LESSON_ORDER.indexOf(PREREQ[L.id]) : i - 1;
  const allowed = new Set(L.introduces || []);
  for (let j = 0; j <= base; j++) for (const f of lessons[j].introduces || []) allowed.add(f);
  for (const f of L.introduces || []) if (!KNOWN_FEATURES.has(f) && !isKnownPyFeature(f)) report(L.id, `daftar introduces berisi "${f}" yang tidak dikenal pemeriksa`);

  const codes = [];
  for (const s of L.sections || []) for (const ex of examplesOf(s)) { const c = exampleCode(ex); if (c) codes.push(c); }
  for (const d of L.drills || []) codes.push(...drillCodes(d));
  const flagged = new Set();
  // modul yang kodenya ditulis sendiri oleh bab ini ke /kerja boleh di-import tanpa diajarkan
  const ownMods = localModules([...codes.filter(c => c && c.lang === "py").map(c => c.code),
    ...(L.sections || []).flatMap(s => examplesOf(s).map(e => e.setup)), ...(L.drills || []).map(d => d.setup)]);
  for (const { lang, code } of codes.filter(c => c && c.code)) {
    for (const f of lang === "py" ? pyFeatures(code) : sqlFeatures(code)) {
      if (allowed.has(f) || flagged.has(f)) continue;
      if (f.startsWith("py:import ") && ownMods.has(f.slice(10))) continue;
      flagged.add(f);
      const at = taughtAt.get(f);
      report(L.id, `${f} dipakai sebelum diajarkan (${at === undefined ? "belum diajarkan di bab mana pun" : "diajarkan di " + lessons[at].id})`);
    }
  }

  // istilah yang dilacak tidak boleh muncul sebelum bab yang menjelaskannya
  const text = [L.title, ...(L.goals || []), ...(L.summary || []), L.lead, L.topik, ...(L.sections || []).flatMap(s => [s.title, stripHtml(htmlOf(s)), ...examplesOf(s).flatMap(e => [e.note, e.tebak]),
    ...blocksOf(s).filter(b => b.tabel).flatMap(b => [b.judul, b.catatan, b.tambah && b.tambah.judul, ...(b.tambah ? b.tambah.isi : [])]),
    ...(s.cek ? [s.cek.q, ...s.cek.opsi.flatMap(o => [o.t, o.kenapa])] : [])]),
    ...(L.drills || []).flatMap(d => [stripHtml(d.prompt), d.gist, d.hint, d.why, d.model, ...(d.options || []), ...(d.statements || []), ...(d.rows || []), ...(d.choices || [])]),
    ...(L.perintah || []).flatMap(p => [p.kelompok, stripHtml(p.arti)]),
    ...(L.tsql || []).map(t => stripHtml(t.note)), ...(L.terms || []).map(t => stripHtml(t.def))].filter(Boolean).join("\n");
  for (const t of TRACKED_TERMS) {
    if (!t.pattern.test(text)) continue;
    const at = definedAt.get(t.id);
    if (at === undefined) report(L.id, `istilah "${t.id}" dipakai tapi belum dijelaskan di bab mana pun`);
    else if (at > i) report(L.id, `istilah "${t.id}" dipakai sebelum dijelaskan (dijelaskan di ${lessons[at].id})`);
  }

  // panjang penjelasan dan kata terlarang
  const words = (L.sections || []).map(s => stripHtml(htmlOf(s))).join(" ").split(/\s+/).filter(Boolean).length;
  if (words < 700) report(L.id, `teks penjelasan ${words} kata (paling sedikit 700)`);
  if (words > (L.part === "fabric" ? 18000 : 9000)) report(L.id, `teks penjelasan ${words} kata: pecah menjadi dua bab, jangan ada topik yang dibuang`);
  for (const msg of periksaTopik(L)) report(L.id, msg);
  // butir daftar resmi: ditandai di bagian yang membahasnya (cakup) dan di soal yang mengujinya (butir)
  const dibahas = new Set(L.sections.flatMap(s => s.cakup || [])), diuji = new Set(L.drills.flatMap(d => d.butir || []));
  for (const no of new Set([...dibahas, ...diuji])) if (!BUTIR.has(no)) report(L.id, `nomor butir "${no}" tidak ada di content/cakupan.js`);
  for (const no of (BAB_BARU[L.id] || {}).cakup || []) {
    if (!dibahas.has(no)) report(L.id, `butir ${no} (${BUTIR.get(no)}) belum ditandai di bagian mana pun; tulis cakup: ["${no}"] di bagian yang membahasnya`);
    if (!diuji.has(no)) report(L.id, `butir ${no} (${BUTIR.get(no)}) belum punya soal; tulis butir: ["${no}"] di soal yang mengujinya`);
  }
  if (L.perintah === undefined) report(L.id, "belum punya perintah (tabel bentuk umum); isi [] kalau bab ini memang tidak mengajarkan perintah apa pun");
  const bahasa = { sql: sqlFeatures, model: sqlFeatures, lanjut: sqlFeatures, capstone: sqlFeatures, python: pyFeatures }[L.part];
  const diTabel = new Set();
  for (const p of L.perintah || []) {
    if (!p.bentuk || !p.arti) { report(L.id, `baris tabel perintah harus punya bentuk dan arti: ${JSON.stringify(p).slice(0, 80)}`); continue; }
    if (p.lain || !bahasa) continue; // lain: bentuk dalam bahasa lain, misalnya T-SQL atau perintah terminal
    for (const f of bahasa(p.bentuk)) {
      diTabel.add(f);
      if (allowed.has(f) || flagged.has(f) || (f.startsWith("py:import ") && ownMods.has(f.slice(10)))) continue;
      flagged.add(f);
      report(L.id, `tabel perintah memakai ${f} sebelum diajarkan`);
    }
  }
  if (bahasa && L.perintah && L.perintah.length) for (const f of L.introduces || []) if (!diTabel.has(f) && !["SUBQUERY", "POSISI KOLOM"].includes(f)) report(L.id, `${f} diajarkan di bab ini tetapi tidak ada di tabel perintah`);
  for (const re of BANNED) if (re.test(text)) report(L.id, `memakai kata terlarang ${re.source.replace(/\\b/g, "").replace("\\u2014", "tanda pisah panjang")}`);
  if (isV3(L)) for (const msg of checkV3(L, LESSON_ORDER, PAGE_COUNT)) report(L.id, msg);

  // contoh harus jalan dan menghasilkan tabel (SQL) atau keluaran (Python); contoh shell hanya ditampilkan.
  // Hasilnya dicocokkan dengan rekaman yang tampil di halaman.
  const old = fs.existsSync(snapFile(L.id)) ? JSON.parse(fs.readFileSync(snapFile(L.id), "utf8")) : {}, now = {};
  for (const { key, section: s, block: b, panel } of itemsOf(L)) {
    const at = `bagian "${s.title}"`;
    if (b.lang === "shell") { if (!b.code) report(L.id, `contoh shell di ${at} kosong`); continue; }
    if (b.lang === "file") { if (!b.code || !b.filename) report(L.id, `contoh file di ${at} harus punya code dan filename`); continue; }
    const once = async () => {
      if (b.lang === "py") {
        const r = await runPy(b.code, { setup: b.setup || "" });
        if (r.ok) return { ok: true, snap: shapePy(r) };
        return { ok: false, error: r.error.message, kind: (/^(\w+)/.exec(r.error.message) || [])[1], snap: { ...shapePy(r), galat: { message: r.error.message, traceback: tracebackTail(r.error) } } };
      }
      const r = await runTx(b.setup, b.tabel || b.sql);
      return r.ok ? { ok: true, ms: r.ms, snap: shape(r, MAX_ROWS) } : { ...r, kind: r.code, snap: { galat: { code: r.code, message: r.error } } };
    };
    const r = await once();
    if (await terlaluLama(r, once)) report(L.id, `${b.tabel ? "tabel" : "contoh"} di ${at} ${pesanLambat(r)}`);
    // contoh yang sengaja gagal: errornya harus persis yang disebut di "galat"
    if (b.galat && (r.ok || r.kind !== b.galat)) { report(L.id, `contoh di ${at} seharusnya gagal dengan ${b.galat}, tetapi ${r.ok ? "berhasil" : `gagal dengan ${r.kind}: ${r.error}`}`); continue; }
    if (!r.ok && !b.galat) { report(L.id, `${b.tabel ? "tabel" : "contoh"} di ${at} gagal: ${r.error}`); continue; }
    const empty = b.galat ? false : b.lang === "py" ? !r.snap.out : !r.snap || !r.snap.n;
    if (empty && !b.expectEmpty) report(L.id, `${b.tabel ? "tabel" : "contoh"} di ${at} ${b.lang === "py" ? "tidak mencetak apa pun" : "tidak menghasilkan baris"}`);
    if (b.tabel || (panel && b.lang !== "py" && !b.galat)) {
      if (r.snap && r.snap.n > MAX_TABLE) report(L.id, `tabel di ${at} berisi ${r.snap.n} baris (paling banyak ${MAX_TABLE})`);
      if (b.tambah && r.snap && b.tambah.isi.length !== r.snap.n) report(L.id, `tabel di ${at}: kolom tambahan berisi ${b.tambah.isi.length} nilai untuk ${r.snap.n} baris`);
      if (r.snap && (b.sorot || []).some(x => x < 1 || x > r.snap.n)) report(L.id, `tabel di ${at}: sorot menunjuk baris yang tidak ada`);
      if (b.batang && r.snap && !r.snap.k.includes(b.batang)) report(L.id, `tabel di ${at}: kolom batang "${b.batang}" tidak ada`);
      if (b.kolom && r.snap && b.kolom.length !== r.snap.k.length) report(L.id, `tabel di ${at}: ${b.kolom.length} judul kolom untuk ${r.snap.k.length} kolom`);
    }
    if (!r.snap) continue;
    if (record) {
      // dijalankan dua kali: hasil yang berubah-ubah (misalnya waktu eksekusi) ditandai supaya tidak dicocokkan
      const again = await once();
      // laporan pytest memuat lama waktu jalan ("3 passed in 0.04s"), yang kadang kebetulan sama dua kali
      // hasil yang memuat tanggal hari ini (now(), current_date) sama hari ini tetapi berbeda besok
      const hariIni = [new Date().toISOString().slice(0, 10), new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)];
      // waktu yang dibulatkan kadang sama dua kali: tanda lama dipertahankan kalau yang berbeda hanya angkanya
      const bentuk = s => JSON.stringify({ ...s, ubah: 1 }).replace(/\d+/g, "#");
      const dulu = !!old[key]?.ubah && bentuk(old[key]) === bentuk(r.snap);
      const berubah = dulu || again.ok !== r.ok || !same(again.snap, r.snap) || /\b(passed|failed) in \d+\.\d+s\b/.test(r.snap.out || "") || hariIni.some(h => JSON.stringify(r.snap).includes(h));
      now[key] = berubah ? { ...r.snap, ubah: 1 } : r.snap;
    } else if (!old[key]) report(L.id, `rekaman hasil di ${at} belum ada (jalankan dengan --rekam)`);
    else if (!old[key].ubah && !same(old[key], r.snap)) report(L.id, `rekaman hasil di ${at} sudah basi (jalankan dengan --rekam)`);
  }
  if (record) {
    fs.mkdirSync(path.join(dir, "hasil"), { recursive: true });
    fs.writeFileSync(snapFile(L.id), "{\n" + Object.entries(now).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n") + "\n}\n");
  }

  // soal
  const ids = new Set();
  for (const d of L.drills || []) {
    const tag = `${L.id} soal ${d.id}`;
    if (ids.has(d.id)) report(tag, "id soal dobel");
    ids.add(d.id);
    if (!d.hint) report(tag, "tidak punya hint");
    if (!d.why && !d.model) report(tag, "tidak punya penjelasan (why atau model)");
    if (["sql", "fix", "build"].includes(d.kind)) {
      if (!d.solution) { report(tag, "tidak punya solution"); continue; }
      const jalankanSolusi = () => runTx(d.setup, d.kind === "build" ? `${d.solution}\n;\n${d.verify || ""}` : d.solution);
      const sol = await jalankanSolusi();
      if (!sol.ok) { report(tag, `solusi gagal: ${sol.error}`); continue; }
      if (await terlaluLama(sol, jalankanSolusi)) report(tag, `solusi ${pesanLambat(sol)}`);
      if (!d.expectEmpty && (!sol.last || !sol.last.rows.length)) report(tag, "solusi tidak menghasilkan baris");
      if (d.kind === "build" && !d.verify) report(tag, "soal build tidak punya verify");
      if (d.kind === "fix" && !d.start) report(tag, "soal fix tidak punya query awal");
      if (d.start) {
        const st = await runTx(d.setup, d.kind === "build" ? `${d.start}\n;\n${d.verify || ""}` : d.start);
        const judul = (t) => t.columns.map(c => c.name.toLowerCase()).join(",");
        const judulBeda = d.checkNames && st.last && judul(st.last) !== judul(sol.last);
        if (st.ok && st.last && !judulBeda && compareResults(st.last, sol.last, { ordered: !!d.ordered }).ok) report(tag, "kode awal sudah dinilai benar sebelum diubah pembaca");
      }
    } else if (d.kind === "py") {
      if (!d.solution) { report(tag, "tidak punya solution"); continue; }
      const r = await runPy(d.solution + (d.check ? "\n" + d.check : ""), { setup: d.setup || "" });
      if (!r.ok) report(tag, `solusi Python gagal: ${r.error.message}`);
      else if (!normalizeStdout(r.stdout)) report(tag, "solusi Python tidak mencetak apa pun (penilaian membandingkan keluaran print)");
      if (d.start) {
        const st = await runPy(d.start + (d.check ? "\n" + d.check : ""), { setup: d.setup || "" });
        if (st.ok && r.ok && normalizeStdout(st.stdout) === normalizeStdout(r.stdout)) report(tag, "kode awal soal Python sudah memberi keluaran yang benar");
      }
    } else if (d.kind === "paste") {
      if (!d.command) report(tag, "soal paste tidak punya command");
      let re = null;
      try { re = new RegExp(d.expect, "im"); } catch (e) { report(tag, `pola expect tidak valid: ${e.message}`); }
      if (re && !d.sampleOutput) report(tag, "soal paste tidak punya sampleOutput untuk menguji pola");
      else if (re && !re.test(d.sampleOutput)) report(tag, "pola expect tidak cocok dengan sampleOutput");
    } else if (d.kind === "number" && d.answerPy) {
      const r = await runPy(d.answerPy, { setup: d.setup || "" });
      if (!r.ok) report(tag, `answerPy gagal: ${r.error.message}`);
      else if (!Number.isFinite(Number(normalizeStdout(r.stdout))) || !normalizeStdout(r.stdout)) report(tag, "answerPy harus mencetak tepat satu angka");
    } else if (d.kind === "number") {
      const r = await runTx(d.setup, d.answerSql || "");
      if (!r.ok) report(tag, `answerSql gagal: ${r.error}`);
      else if (!r.last || r.last.rows.length !== 1 || r.last.columns.length !== 1 || !Number.isFinite(Number(r.last.rows[0][0]))) report(tag, "answerSql harus menghasilkan tepat satu angka");
    } else if (d.kind === "choice") {
      if (!Array.isArray(d.options) || d.options.length < 2 || !(d.answer >= 0 && d.answer < d.options.length)) report(tag, "pilihan atau kunci jawaban tidak valid");
    } else if (d.kind === "multi" || d.kind === "order") {
      const a = d.answer || [], n = (d.options || []).length;
      if (n < 3 || a.length < 2 || new Set(a).size !== a.length || a.some(i => !(i >= 0 && i < n))) report(tag, "options atau answer (daftar nomor pilihan) tidak valid");
      else if (d.kind === "multi" && a.length === n) report(tag, "semua pilihan benar, jadi tidak menguji apa pun");
    } else if (d.kind === "yesno") {
      const n = (d.statements || []).length;
      if (n < 2 || !Array.isArray(d.answer) || d.answer.length !== n || d.answer.some(x => typeof x !== "boolean")) report(tag, "statements dan answer (true/false per pernyataan) tidak cocok");
    } else if (d.kind === "match") {
      const n = (d.rows || []).length, m = (d.choices || []).length;
      if (n < 2 || m < 2 || !Array.isArray(d.answer) || d.answer.length !== n || d.answer.some(i => !(i >= 0 && i < m))) report(tag, "rows, choices, dan answer tidak cocok");
    } else if (d.kind === "explain") {
      if (!d.model) report(tag, "soal explain tidak punya jawaban contoh (model)");
    } else report(tag, `jenis soal "${d.kind}" tidak dikenal`);
  }
}
await db.close();

const checked = checkedIds.length;
for (const p of problems) console.log(p);
if (drafts.length) console.log(`${drafts.length} bab masih kerangka (tidak tampil, tidak diperiksa).`);
console.log(problems.length ? `\n${problems.length} masalah di ${checked} bab.` : `Semua ${checked} bab lulus pemeriksaan.`);
process.exit(problems.length ? 1 : 0);
