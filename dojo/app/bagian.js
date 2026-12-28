// Susunan satu bab: bagian, isi bagian, contoh, dan halaman. Tidak memakai DOM, supaya dipakai halaman,
// pemeriksa materi, dan pembuat rekaman hasil dengan aturan yang sama.

/** Isi satu bagian sebagai urutan blok: teks HTML atau objek ({sql}, {lang, code}, {tabel}, {langkah}, {banding}). */
export const blocksOf = (section) => section.isi || [section.html, ...(section.examples || [])].filter(Boolean);

/** Isi peragaan langkah demi langkah atau pembanding; null untuk blok biasa. */
export const panelsOf = (block) => block.langkah || block.banding || null;

/** Semua blok bertipe objek di satu bab, dengan kunci tetap "bagian-blok" (peragaan dan pembanding: "bagian-blok-panel"). */
export function* itemsOf(lesson) {
  for (const [si, s] of (lesson.sections || []).entries()) {
    for (const [bi, b] of blocksOf(s).entries()) {
      if (typeof b === "string") continue;
      const panels = panelsOf(b);
      if (panels) for (const [li, l] of panels.entries()) { if (l.tabel || l.sql || l.lang) yield { key: `${si}-${bi}-${li}`, si, section: s, block: l, panel: true }; }
      else yield { key: `${si}-${bi}`, si, section: s, block: b };
    }
  }
}

/** Contoh kode saja (SQL, Python, shell, isi berkas), termasuk yang ada di dalam peragaan dan pembanding. */
export const examplesOf = (section) => blocksOf(section).flatMap(b => typeof b === "object" ? panelsOf(b) || [b] : []).filter(b => b.sql || b.lang);

/**
 * Baris pembuka yang sama persis dengan contoh sebelumnya di bab yang sama, misalnya CTE yang dipakai berulang: Map blok → jumlah baris.
 * Halaman melipatnya supaya bagian yang baru langsung terlihat. Potongannya selalu berakhir di penutup kurung atau titik koma.
 */
export function repeatedOpenings(lesson) {
  const seen = new Set(), fold = new Map();
  for (const { block } of itemsOf(lesson)) {
    if (block.tabel || (block.lang && block.lang !== "py")) continue;
    const lines = String(block.sql || block.code || "").split("\n"), ends = [];
    lines.forEach((x, i) => { if (i >= 5 && i < lines.length - 1 && (/^\)[,;]?$/.test(x) || /;$/.test(x))) ends.push(i + 1); });
    const text = (n) => lines.slice(0, n).join("\n").replace(/[,;]$/, "");
    const n = ends.filter(k => seen.has(text(k))).pop();
    if (n) fold.set(block, n);
    ends.forEach(k => seen.add(text(k)));
  }
  return fold;
}

/** Ringkasan satu baris untuk pembuka yang dilipat: nama-nama CTE-nya, atau baris pertamanya. */
export function openingLabel(code) {
  const names = [...code.matchAll(/^(?:with (?:recursive )?|\)?, ?)?(\w+)(?: \([^)]*\))? as (?:(?:not )?materialized )?\($/gim)].map(m => m[1]);
  return names.length ? `with ${names.join(", ")} as ( … )` : `${code.split("\n")[0]} …`;
}

const BUATAN = /create\s+(?:or\s+replace\s+)?(?:(?:temp|unlogged|materialized)\s+)?(table|view|role)\s+(?:if\s+not\s+exists\s+)?([\w.]+)/gi;
/** Tabel, view, dan role yang dibuat sepotong SQL, siap ditampilkan. */
const createdNames = (sql) => [...new Set([...String(sql || "").matchAll(BUATAN)].map(m => `${/role/i.test(m[1]) ? "role " : ""}<code>${m[2]}</code>`))];

/**
 * Yang dijalankan halaman sebelum sebuah contoh (`setup`), supaya pembaca tahu dari mana tabelnya. Sebutannya diambil dari `siap`,
 * atau dari nama yang dibuat. `code` kosong kalau terlalu panjang untuk dibaca, atau kalau isinya jawaban soal di bab yang sama.
 */
export function preparedOf(block, lesson) {
  if (!block.setup || block.tabel) return null;
  const names = createdNames(block.setup), code = block.setup.trim();
  const answers = lesson.drills.some(d => createdNames(d.solution).some(n => names.includes(n)));
  const schemas = [...new Set(names.map(n => /<code>(\w+)\./.exec(n)).filter(Boolean).map(m => `<code>${m[1]}</code>`))];
  return { label: block.siap || (names.length > 6 ? `semua isi skema ${schemas.join(", ")} dari langkah sebelumnya` : names.join(", ")), code: answers || code.split("\n").length > 45 ? "" : code };
}

/** Mencari satu blok lewat kuncinya. */
export const itemByKey = (lesson, key) => { for (const it of itemsOf(lesson)) if (it.key === key) return it; return null; };

/** Teks HTML satu bagian (tanpa kode), termasuk teks di dalam peragaan dan pembanding. */
export const htmlOf = (section) => blocksOf(section).map(b => typeof b === "string" ? b : (panelsOf(b) || []).map(l => l.t).join("\n")).join("\n");

/**
 * Halaman satu bab, berurutan: setiap bagian, lalu soal yang belum ditempatkan, lalu rangkuman.
 * Bab ujian (exam) menaruh semua soal di satu halaman "Ujian".
 */
export function pagesOf(lesson) {
  const placed = new Set(lesson.exam ? [] : lesson.sections.flatMap(s => s.latihan || []));
  const byId = new Map(lesson.drills.map(d => [d.id, d]));
  const pages = lesson.sections.map((s, si) => ({ type: "bagian", si, title: s.title, drills: lesson.exam ? [] : (s.latihan || []).map(id => byId.get(id)).filter(Boolean) }));
  const rest = lesson.drills.filter(d => !placed.has(d.id));
  if (rest.length) pages.push({ type: "latihan", title: lesson.exam ? "Mulai ujian" : placed.size ? "Latihan campuran" : "Latihan", drills: rest });
  pages.push({ type: "rangkuman", title: "Rangkuman", drills: [] });
  return pages;
}

/**
 * Daftar isi ringkas untuk halaman depan, navigasi, dan hitungan progres, supaya halaman tidak perlu memuat semua bab.
 * Disimpan di content/daftar.json oleh tools/build-daftar.mjs.
 */
export const daftarOf = (lessons) => lessons.map(L => {
  const cakup = {}; // nomor butir daftar resmi (content/cakupan.js) → nomor halaman yang membahasnya
  (L.sections || []).forEach((s, i) => { for (const no of s.cakup || []) (cakup[no] ||= []).push(i + 1); });
  return { id: L.id, part: L.part, title: L.title, minutes: L.minutes, soal: L.drills.map(d => d.id), bagian: pagesOf(L).map(p => p.title), ...(Object.keys(cakup).length ? { cakup } : {}) };
});

/** Urutan tampil yang diacak tetap: hasilnya selalu sama untuk teks kunci yang sama. */
export function shuffled(n, seedText) {
  let h = 2166136261;
  for (const c of String(seedText)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9 | 0;
    const j = ((h ^ (h >>> 13)) >>> 0) % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

const SATU = "Bagian 1 · SQL dan modeling";
export const PART = { sql: SATU, model: SATU, capstone: SATU, lanjut: "Bagian 2 · SQL dan modeling lanjutan", tools: "Bagian 3 · Alat kerja",
  python: "Bagian 4 · Python", pipeline: "Bagian 5 · Pipeline", cloud: "Bagian 6 · Cloud dan big data", advanced: "Bagian 7 · Topik lanjutan",
  fabric: "Bagian 8 · Microsoft Fabric lengkap (DP-700)", kerja: "Bagian 9 · Cara kerja di tim", career: "Bagian 10 · Karier" };

const TAUTAN_BAB = /<a href=["']#((?:sql|model|capstone|tools|py|pipe|cloud|adv|fabric|bi|kerja|career)-[\w]+)(?:\/[\w]+)?["'][^>]*>([\s\S]*?)<\/a>/g;
/** Nomor di tautan "bab N" diambil dari urutan menu, jadi bab baru boleh disisipkan tanpa mengubah teks bab lain. Tautan ke bab yang belum tampil menjadi teks biasa. */
export const nomorBab = (html, ids) => String(html).replace(TAUTAN_BAB, (m, id, teks) => ids.includes(id) ? m : teks).replace(/(<a href=["']#([\w-]+)(?:\/\d+)?["']>bab )\d+/gi, (m, awal, id) => ids.includes(id) ? awal + (ids.indexOf(id) + 1) : m);

/** Soal bergaya ujian yang dijawab dengan klik, selain pilihan ganda biasa. */
export const KLIK = new Set(["multi", "yesno", "order", "match"]);

/** Bab dikelompokkan per bagian kursus, dengan urutan tetap. */
export function groupsOf(lessons) {
  const out = [];
  lessons.forEach((L, i) => {
    const name = PART[L.part] || L.part;
    if (!out.length || out[out.length - 1].name !== name) out.push({ name, part: L.part, items: [] });
    out[out.length - 1].items.push({ L, i });
  });
  return out;
}
