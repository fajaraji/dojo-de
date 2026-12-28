// Aturan penyampaian v3 (STYLE.md) yang bisa diperiksa tanpa manusia. Mengembalikan daftar masalah satu bab.
import { sqlFeatures } from "./sql-features.mjs";
import { pyFeatures } from "./py-features.mjs";
import { blocksOf, examplesOf, htmlOf, preparedOf } from "../../app/bagian.js";

const plain = (h) => String(h || "").replace(/<pre[\s\S]*?<\/pre>/g, " ").replace(/<[^>]+>/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/&[a-z]+;/g, " ").replace(/\s+/g, " ").trim();
const count = (t) => t.split(" ").filter(Boolean).length;
// pembuka yang langsung mendefinisikan istilah, misalnya "<b>Agregasi</b> adalah …"
const DEFINITION = /^\s*<p>\s*(<(b|strong|code|i|em)>)?[^<.?!]{1,60}(<\/\2>)?\s*(\([^)]*\)\s*)?(adalah|merupakan|berarti|yaitu|ialah)\b/i;
const STIFF = [/\bmari (kita )?/i, /\b(pada|di) (bagian|bab) ini,? (kita|kamu) akan\b/i, /\bbukan sekadar\b/i, /\bperlu (dicatat|diingat) bahwa\b/i, /\bpenting untuk (diingat|dicatat|dipahami)\b/i,
  /\bseperti (yang )?(telah|sudah) (kita |kami )?(bahas|dibahas|jelaskan|dijelaskan)\b/i, /\bkrusial\b/i, /\bsangat penting\b/i, /\bdengan demikian\b/i, /\boleh karena itu\b/i, /\btidak hanya\b[^.]{0,80}\b(tetapi|tapi) juga\b/i];

/** true kalau pilihan yang benar jelas paling panjang, sehingga bisa ditebak tanpa membaca materinya. */
export function longestIsRight(options, right) {
  const n = options.map(o => plain(o).length);
  return n[right] > 1.15 * Math.max(...n.filter((_, i) => i !== right));
}

/** Fitur yang terlihat di satu bagian: dari contoh kode, dan dari potongan kode di dalam teks. */
function shownIn(section) {
  const out = new Set();
  for (const ex of examplesOf(section)) for (const f of ex.lang === "py" ? pyFeatures(ex.code) : ex.lang ? [] : sqlFeatures(ex.sql)) out.add(f);
  const html = htmlOf(section) + " " + examplesOf(section).map(e => e.note || "").join(" ");
  for (const m of html.matchAll(/<(code|pre)[^>]*>([\s\S]*?)<\/\1>/g)) {
    const code = plain(m[2].replace(/<\/?code>/g, "")) || m[2];
    for (const f of sqlFeatures(code)) out.add(f);
    for (const f of pyFeatures(code)) out.add(f);
  }
  return out;
}

const drillFeatures = (d) => {
  if (d.kind === "py") return [d.start, d.solution, d.check].filter(Boolean).flatMap(c => [...pyFeatures(c)]);
  if (d.answerPy) return [...pyFeatures(d.answerPy)];
  if (d.kind === "paste") return [];
  return [d.start, d.solution, d.answerSql].filter(Boolean).flatMap(c => [...sqlFeatures(c)]);
};

const CODE_FIELDS = new Set(["sql", "code", "tabel", "setup", "start", "solution", "verify", "check", "answerSql", "answerPy", "pg", "tsql", "keluaran", "bentuk", "command", "sampleOutput", "expect"]);
/** Semua teks yang tampil di satu bab, tanpa kode. */
function* visibleTexts(value, field) {
  if (typeof value === "string") { if (!CODE_FIELDS.has(field)) yield value; }
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) yield* visibleTexts(v, k);
}

/**
 * "bab 9" harus berupa tautan ke bab yang ada. Nomornya sendiri tidak diperiksa: halaman menulis ulang nomor itu menurut urutan menu (nomorBab di app/bagian.js).
 * Tautan ke satu halaman bab (#id/4) harus menunjuk halaman yang ada.
 */
export function checkChapterLinks(L, order, pageCount = {}) {
  const out = [];
  for (const text of visibleTexts(L)) for (const [found, , id, page] of text.matchAll(/(<a href=["']#([\w-]+)(?:\/(\d+))?["']>)?\bbab (\d+)/gi)) {
    if (page && pageCount[id] && Number(page) > pageCount[id]) out.push(`tautan ke ${id} halaman ${page}, padahal bab itu punya ${pageCount[id]} halaman`);
    if (!id) out.push(`"${found}" harus berupa tautan (misalnya <a href="#${order[0]}">bab 1</a>), supaya nomornya ikut urutan menu`);
    else if (!order.includes(id)) out.push(`tautan ke ${id}, padahal bab itu tidak ada`);
  }
  return out;
}

export function checkV3(L, order = [], pageCount = {}) {
  const out = [], drills = new Map(L.drills.map(d => [d.id, d])), placed = new Set();
  if (!L.lead) out.push("belum punya lead (kalimat pembuka bab)");
  if (!L.topik) out.push("belum punya topik (nama perintah atau konsep di bab ini)");
  out.push(...checkChapterLinks(L, order, pageCount));
  const own = new Set(L.introduces || []), seen = new Set();
  const all = [];
  L.sections.forEach((s, i) => {
    const at = `bagian ${i + 1} "${s.title}"`, blocks = blocksOf(s);
    const words = count(plain(htmlOf(s)));
    const batas = L.part === "fabric" ? 1100 : 700; // bagian Fabric memuat tabel batas angka dan nilai bawaan yang ditanyakan ujian
    if (words < 40 || words > batas) out.push(`${at}: ${words} kata (harus 40–${batas})`);
    if (typeof blocks[0] !== "string") out.push(`${at}: harus dibuka dengan teks, bukan contoh`);
    else if (DEFINITION.test(blocks[0])) out.push(`${at}: dibuka dengan definisi; buka dengan kejadian atau pertanyaan`);
    if (!s.cek) { if (!L.exam) out.push(`${at}: belum punya cek pemahaman`); }
    else {
      const o = s.cek.opsi || [];
      if (!s.cek.q || o.length < 2 || o.length > 4) out.push(`${at}: cek harus punya pertanyaan dan 2–4 pilihan`);
      if (o.filter(x => x.benar).length !== 1) out.push(`${at}: cek harus punya tepat satu pilihan benar`);
      if (o.some(x => count(plain(x.kenapa)) < 5)) out.push(`${at}: setiap pilihan cek harus punya penjelasan (kenapa)`);
    }
    for (const b of blocks) if (b.langkah && (b.langkah.length < 2 || b.langkah.length > 8 || b.langkah.some(l => !l.t))) out.push(`${at}: peragaan harus punya 2–8 langkah, masing-masing dengan teks`);
    for (const b of blocks) if (b.banding && (b.banding.length < 2 || b.banding.length > 6 || b.banding.some(l => !l.nama || !l.t))) out.push(`${at}: pembanding harus punya 2–6 pilihan, masing-masing dengan nama dan teks`);
    for (const ex of examplesOf(s)) { const p = preparedOf(ex, L); if (p && !p.label) out.push(`${at}: contoh memakai setup tanpa sebutan; isi siap dengan apa yang disiapkan`); }
    for (const f of shownIn(s)) seen.add(f);
    for (const id of s.latihan || []) {
      const d = drills.get(id);
      if (!d) { out.push(`${at}: soal ${id} tidak ada`); continue; }
      if (placed.has(id)) out.push(`${at}: soal ${id} dipasang dua kali`);
      placed.add(id);
      for (const f of new Set(drillFeatures(d))) if (own.has(f) && !seen.has(f)) out.push(`${at}: soal ${id} memakai ${f} yang baru muncul di bagian sesudahnya`);
    }
    all.push(s.title, plain(htmlOf(s)), ...examplesOf(s).map(e => plain(e.note)), ...blocks.filter(b => b.tabel).map(b => plain(b.catatan)));
    const words2 = [plain(htmlOf(s)), ...examplesOf(s).map(e => plain(e.note)), plain(s.cek && s.cek.q)].join(" \n ");
    for (const re of STIFF) { const m = re.exec(words2); if (m) out.push(`${at}: kalimat kaku "${m[0]}"`); }
  });
  const ceks = L.sections.map(s => s.cek).filter(c => c && c.opsi), choices = L.drills.filter(d => d.kind === "choice");
  const tebak = [["cek pemahaman", ceks.map(c => [c.opsi.map(o => o.t), c.opsi.findIndex(o => o.benar)])], ["soal pilihan ganda", choices.map(d => [d.options, d.answer])]];
  for (const [nama, daftar] of tebak) {
    const n = daftar.filter(([opsi, benar]) => longestIsRight(opsi, benar)).length;
    if (daftar.length >= 3 && n > daftar.length / 2) out.push(`jawaban benar jelas paling panjang di ${n} dari ${daftar.length} ${nama}, jadi bisa ditebak dari panjangnya. Pendekkan yang benar atau lengkapi yang salah, sampai paling banyak separuhnya`);
  }
  for (const f of own) if (!seen.has(f)) out.push(`${f} ada di introduces tetapi tidak diajarkan di bagian mana pun`);
  const text = all.join(" ").toLowerCase();
  for (const t of L.terms || []) if (!text.includes(t.term.toLowerCase())) out.push(`istilah "${t.term}" ada di daftar istilah tetapi tidak muncul di penjelasan`);
  return out;
}
