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
export const daftarOf = (lessons) => lessons.map(L => ({ id: L.id, part: L.part, title: L.title, minutes: L.minutes, soal: L.drills.map(d => d.id), bagian: pagesOf(L).map(p => p.title) }));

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

export const PART = { sql: "Bagian 1–2 · SQL & modeling", model: "Bagian 1–2 · SQL & modeling", capstone: "Bagian 1–2 · SQL & modeling", tools: "Bagian 3 · Alat kerja",
  python: "Bagian 4 · Python", pipeline: "Bagian 5 · Pipeline", cloud: "Bagian 6 · Cloud & big data", advanced: "Bagian 7 · Topik lanjutan", career: "Bagian 8 · Karier" };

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
