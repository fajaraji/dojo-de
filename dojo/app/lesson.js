// Membuat HTML halaman bab: satu bagian per layar, contoh dengan hasilnya, cek pemahaman, latihan, dan rangkuman.
import { KLIK, PART, blocksOf, openingLabel, pagesOf, preparedOf, repeatedOpenings, shuffled } from "./bagian.js";
import { checkKlik, kunciKlik } from "./drills.js";
import { esc, resultHtml, smallTableHtml } from "./tabel.js";
import { highlight, sorotTeks } from "./sorot.js";
import { pgErrorHtml, pyErrorHtml } from "./galat.js";

const KIND = { sql: "Tulis SQL", fix: "Perbaiki query", build: "Bangun tabel", number: "Hitung angka", choice: "Pilihan ganda", explain: "Jelaskan", py: "Tulis Python", paste: "Jalankan di laptop",
  multi: "Pilih beberapa", yesno: "Ya atau tidak", order: "Urutkan langkah", match: "Pasangkan" };
const LANG = { sql: "SQL", py: "Python", shell: "Terminal (PowerShell)", file: "Isi berkas" };
const languageLabel = (ex, lang) => (lang === "file" ? `Berkas <code>${esc(ex.filename || "")}</code>` : lang === "shell" && ex.linux ? "Terminal Linux (bash)" : LANG[lang]);

const pyOut = (text) => `<pre class="pyout">${esc(text)}</pre>`;

/** Hasil contoh dari rekaman: keluaran Python, tabel SQL, atau error untuk contoh yang sengaja gagal. */
export function exampleResultHtml(snap, ex) {
  const py = ex.lang === "py";
  const printed = py && snap.out ? pyOut(snap.out) + (snap.lebih ? '<p class="meta">Keluaran dipotong. Klik Jalankan untuk melihat semuanya.</p>' : "") : "";
  if (snap.galat) return printed + (py ? pyErrorHtml({ error: snap.galat }) : pgErrorHtml({ error: snap.galat }, ex.sql));
  return py ? printed : resultHtml(snap);
}

function codeHtml(ex, fold) {
  const lang = ex.lang || "sql", css = { sql: "sql", py: "py", shell: "sh", file: "file" }[lang];
  const color = lang === "shell" ? "sh" : lang === "file" ? ({ py: "py", sql: "sql" }[(ex.filename || "").split(".").pop()] || "") : lang;
  const code = ex.lang ? ex.code : ex.sql, lines = code.split("\n"), n = fold.get(ex) || 0;
  const block = (text) => `<pre class="${css}"><code>${highlight(text, color)}</code></pre>`;
  if (!n) return `<div class="kode">${block(code)}</div>`;
  const opening = lines.slice(0, n).join("\n");
  return `<div class="kode"><details class="lipat"><summary><code>${esc(openingLabel(opening))}</code> <span>sama seperti contoh sebelumnya</span></summary>${block(opening)}</details>${block(lines.slice(n).join("\n"))}</div>`;
}

/** Baris "Sudah disiapkan" di atas kode. Persiapan yang sama cukup disebut sekali per halaman. */
function preparedHtml(ex, { lesson, seen }) {
  const p = preparedOf(ex, lesson);
  if (!p || seen.has(ex.setup)) return "";
  seen.add(ex.setup);
  const lang = ex.lang || "sql";
  return p.code
    ? `<details class="siap"><summary>Sudah disiapkan: ${p.label}</summary><pre class="${lang}"><code>${highlight(p.code, lang)}</code></pre></details>`
    : `<p class="siap">Sudah disiapkan: ${p.label}</p>`;
}

function exampleHtml(ex, key, ctx) {
  const { snaps, fold } = ctx, snap = snaps[key];
  const lang = ex.lang || "sql";
  const runnable = lang === "sql" || lang === "py";
  const bar = runnable
    ? `<button data-act="ubah" data-key="${key}">Ubah</button><button class="pri" data-act="ex" data-key="${key}">Jalankan</button>`
    : `<button data-act="copy" data-key="${key}">${lang === "file" ? "Salin isi berkas" : "Salin perintah"}</button>`;
  const head = `<div class="ex-h"><span class="kbd">${languageLabel(ex, lang)}</span><span class="ex-b">${bar}</span></div>`;
  let result = "";
  if (runnable && snap) result = exampleResultHtml(snap, ex);
  if (!runnable && ex.keluaran) result = `<p class="meta">Contoh keluaran:</p>${pyOut(ex.keluaran)}`;
  const body = `<div class="out" id="out-${key}">${result}</div>${ex.note ? `<p class="note">${ex.note}</p>` : ""}`;
  return `<div class="ex" id="ex-${key}">${head}${preparedHtml(ex, ctx)}${codeHtml(ex, fold)}
<div id="fb-${key}"></div>${ex.tebak
    ? `<div class="tebak"><p><b>Tebak dulu.</b> ${ex.tebak}</p><button data-act="tebak">Lihat hasilnya</button></div><div hidden>${body}</div>`
    : body}</div>`;
}

// isi satu langkah peragaan atau satu pilihan pembanding: teks, lalu tabel kecil atau kode dengan hasilnya
function panelHtml(l, key, ctx) {
  const { snaps, fold } = ctx;
  if (l.tabel) return l.t + smallTableHtml(l, snaps[key]);
  if (l.sql || l.lang) return `${preparedHtml(l, ctx)}${codeHtml(l, fold)}<div class="out">${snaps[key] ? exampleResultHtml(snaps[key], l) : ""}</div>${l.t}`;
  return l.t;
}

function compareHtml(block, key, ctx) {
  return `<div class="peraga banding">${block.judul ? `<div class="peraga-h"><b>${block.judul}</b></div>` : ""}
<div class="row" role="group" aria-label="Pilih yang ingin dilihat">${block.banding.map((l, i) => `<button data-act="banding" data-i="${i}" aria-pressed="${i === 0}">${l.nama}</button>`).join("")}</div>
${block.banding.map((l, i) => `<div class="banding-l"${i ? " hidden" : ""}>${panelHtml(l, `${key}-${i}`, ctx)}</div>`).join("")}</div>`;
}

function stepsHtml(block, key, ctx) {
  const n = block.langkah.length;
  return `<div class="peraga" data-at="0">
<div class="peraga-h"><b>${block.judul || "Langkah demi langkah"}</b><span class="kbd" data-hitung>Langkah 1 dari ${n}</span></div>
${block.langkah.map((l, i) => `<div class="peraga-l"${i ? " hidden" : ""}>${panelHtml(l, `${key}-${i}`, ctx)}</div>`).join("")}
<div class="row"><button data-act="langkah" data-d="-1" disabled>Mundur</button><button class="pri" data-act="langkah" data-d="1">Langkah berikutnya</button></div></div>`;
}

function blockHtml(b, key, ctx) {
  if (typeof b === "string") return sorotTeks(b);
  if (b.langkah) return stepsHtml(b, key, ctx);
  if (b.banding) return compareHtml(b, key, ctx);
  if (b.tabel) return smallTableHtml(b, ctx.snaps[key]);
  return exampleHtml(b, key, ctx);
}

function checkHtml(cek, si) {
  return `<section class="cek" aria-label="Cek pemahaman"><div class="cek-h">Cek pemahaman <span>tanpa nilai, boleh dicoba semua</span></div>
<div class="dq">${cek.q}</div>
<div class="opts">${shuffled(cek.opsi.length, cek.q).map(i => `<button class="opt" data-act="cek" data-s="${si}" data-i="${i}">${cek.opsi[i].t}</button>`).join("")}</div>
<div id="fb-cek-${si}" aria-live="polite"></div></section>`;
}

const polos = (h) => String(h).replace(/<[^>]+>/g, "");

/**
 * Bagian soal yang diklik pembaca: pilihan, urutan langkah, ya/tidak, atau pasangan. `jawab` = jawaban sementara.
 * `dinilai` = ujian sudah selesai: pilihan dikunci, yang benar ditandai, yang salah dipilih ditandai salah.
 */
export function klikHtml(d, jawab, dinilai = false) {
  const j = jawab ?? (d.kind === "choice" ? null : []), off = dinilai ? " disabled" : "";
  const warna = (dipilih, benar) => !dinilai ? "" : benar ? " right" : dipilih ? " wrong" : "";
  const tombol = (attr, dipilih, benar, isi, kelas = "opt") => `<button class="${kelas}${warna(dipilih, benar)}" data-act="pilih" data-id="${d.id}" ${attr} aria-pressed="${dipilih}"${off}>${isi}</button>`;
  if (d.kind === "choice" || d.kind === "multi") {
    const dipilih = (i) => d.kind === "choice" ? j === i : j.includes(i), benar = (i) => d.kind === "choice" ? d.answer === i : d.answer.includes(i);
    return `${d.kind === "multi" ? `<p class="kbd">Pilih ${d.answer.length} jawaban.</p>` : ""}<div class="opts">${shuffled(d.options.length, d.id).map((i, at) => tombol(`data-i="${i}"`, dipilih(i), benar(i), `${String.fromCharCode(65 + at)}. ${d.options[i]}`)).join("")}</div>`;
  }
  if (d.kind === "order") return `<p class="kbd">Klik ${d.answer.length} langkah menurut urutannya. Klik lagi untuk membatalkan.</p><div class="opts">${shuffled(d.options.length, d.id).map(i => {
    const at = j.indexOf(i);
    return tombol(`data-i="${i}"`, at >= 0, at >= 0 && d.answer[at] === i, `<span class="no">${at >= 0 ? at + 1 : ""}</span><span>${d.options[i]}</span>`, "opt urut");
  }).join("")}</div>`;
  if (d.kind === "yesno") return `<div class="baris">${d.statements.map((s, r) => `<div><div>${s}</div><div class="row" role="group" aria-label="Jawaban pernyataan ${r + 1}">${[true, false].map(v => tombol(`data-r="${r}" data-v="${v}"`, j[r] === v, d.answer[r] === v, v ? "Ya" : "Tidak", "yt")).join("")}</div></div>`).join("")}</div>`;
  return `<div class="baris">${d.rows.map((r, k) => `<label><span>${r}</span><select class="pasang${warna(true, j[k] === d.answer[k])}" data-pasang="${d.id}" data-r="${k}"${off}><option value="">Pilih…</option>${shuffled(d.choices.length, d.id).map(c => `<option value="${c}"${j[k] === c ? " selected" : ""}>${esc(polos(d.choices[c]))}</option>`).join("")}</select></label>`).join("")}</div>`;
}

const gistHtml = (d) => d.gist ? `<details class="gist"><summary>Inti soal dalam bahasa Indonesia</summary><p>${d.gist}</p></details>` : "";

export function drillHtml(d, n, state, exam) {
  const done = state.progress[d.id];
  const tries = state.tries[d.id] || 0;
  // di bab ujian, petunjuk baru aktif setelah 2 kali cek (seperti tombol solusi)
  // soal "explain" tidak punya tombol cek, jadi petunjuknya tidak dikunci
  const hintBtn = exam && d.kind !== "explain"
    ? `<button data-act="hint" data-id="${d.id}" ${done || tries >= 2 ? "" : "disabled"} title="Aktif setelah 2 kali cek">Petunjuk</button>`
    : `<button data-act="hint" data-id="${d.id}">Petunjuk</button>`;
  const head = `<div class="dh"><span class="tag">Latihan ${n} · ${KIND[d.kind] || d.kind}</span>${d.level === "wawancara" ? '<span class="tag hot">Level wawancara</span>' : ""}${done ? '<span class="tag ok">Selesai</span>' : ""}</div>
<div class="dq">${sorotTeks(d.prompt)}</div>${gistHtml(d)}`;
  let body = "";
  if (KLIK.has(d.kind)) {
    body = `<div id="klik-${d.id}">${klikHtml(d, (state.jawab || {})[d.id])}</div>
<div class="row"><button class="pri" data-act="check" data-id="${d.id}">Cek jawaban</button>${hintBtn}
<button data-act="sol" data-id="${d.id}" ${done || tries >= 2 ? "" : "disabled"} title="Aktif setelah 2 kali cek">Lihat jawaban</button></div>`;
  } else if (d.kind === "paste") {
    body = `<div class="kbd">Jalankan perintah ini di terminal laptopmu (PowerShell):</div>
<pre class="sh"><code>${highlight(d.command, "sh")}</code></pre>
<div class="row"><button data-act="copy-cmd" data-id="${d.id}">Salin perintah</button></div>
<label class="kbd" for="paste-${d.id}">Tempel seluruh keluaran perintahnya di sini</label>
<textarea class="note" id="paste-${d.id}" data-draft="${d.id}" spellcheck="false">${esc(state.drafts[d.id] || "")}</textarea>
<div class="row"><button class="pri" data-act="check" data-id="${d.id}">Cek</button>${hintBtn}
<button data-act="sol" data-id="${d.id}" ${done || tries >= 2 ? "" : "disabled"} title="Aktif setelah 2 kali cek">Lihat contoh keluaran</button></div>`;
  } else if (["sql", "fix", "build", "py"].includes(d.kind)) {
    const value = state.drafts[d.id] ?? d.start ?? "";
    body = `<label class="kbd" for="ed-${d.id}">Editor (Ctrl+Enter menjalankan, Esc lalu Tab keluar)</label>
<textarea class="ed${d.kind === "py" ? " py" : ""}" id="ed-${d.id}" data-run="${d.id}" data-draft="${d.id}" spellcheck="false">${esc(value)}</textarea>
<div class="row"><button class="pri" data-act="check" data-id="${d.id}">Cek jawaban</button><button data-act="run" data-target="${d.id}">Jalankan saja</button>
${hintBtn}<button data-act="sol" data-id="${d.id}" ${done || tries >= 2 ? "" : "disabled"} title="Aktif setelah 2 kali cek">Lihat solusi</button>
${d.start ? `<button data-act="reset" data-id="${d.id}">Kembalikan kode awal</button>` : ""}</div>`;
  } else if (d.kind === "number") {
    body = `<div class="row"><label class="kbd" for="num-${d.id}">Jawabanmu</label><input class="numin" id="num-${d.id}" inputmode="decimal" placeholder="contoh: 1250">
<button class="pri" data-act="check" data-id="${d.id}">Cek</button>${hintBtn}
<button data-act="sol" data-id="${d.id}" ${done || tries >= 2 ? "" : "disabled"} title="Aktif setelah 2 kali cek">Lihat cara</button></div>
<details class="hitung"><summary>Buka tempat menghitung</summary>
<textarea class="ed${d.answerPy ? " py" : ""}" id="ed-${d.id}" data-run="${d.id}" data-draft="${d.id}" spellcheck="false" aria-label="Tempat menghitung">${esc(state.drafts[d.id] ?? "")}</textarea>
<div class="row"><button data-act="run" data-target="${d.id}">Jalankan</button></div></details>`;
  } else if (d.kind === "choice") {
    body = `<div class="opts">${shuffled(d.options.length, d.id).map((i, at) => `<button class="opt" data-act="choice" data-id="${d.id}" data-i="${i}">${String.fromCharCode(65 + at)}. ${d.options[i]}</button>`).join("")}</div>`;
  } else if (d.kind === "explain") {
    body = `<label class="kbd" for="note-${d.id}">Tulis jawabanmu dulu (tersimpan di browser ini)</label>
<textarea class="note" id="note-${d.id}" data-draft="${d.id}">${esc(state.drafts[d.id] || "")}</textarea>
<div class="row"><button class="pri" data-act="explain" data-id="${d.id}">Bandingkan dengan jawaban contoh</button>${hintBtn}</div>`;
  }
  return `<section class="box drill${done ? " done" : ""}" id="d-${d.id}">${head}${body}<div id="fb-${d.id}" aria-live="polite"></div><div class="out" id="out-${d.id}"></div></section>`;
}

// Penghitung waktu bab ujian (L.exam = { minutes }). Jam diperbarui oleh main.js.
// exam.nilai = simulasi: jawaban baru dinilai setelah tombol "Selesai" di bawah ditekan.
function examHtml(L) {
  return `<div class="callout exam"><b class="lab">Waktu ujian: ${L.exam.minutes} menit</b>
<p>${L.exam.nilai ? "Mulai penghitung waktu, lalu jawab semua soal. Jawabanmu disimpan, dan baru dinilai setelah kamu menekan tombol Selesai di bawah layar." : "Mulai penghitung waktu, lalu kerjakan semua soal tanpa membuka bab lain. Petunjuk dan solusi sebuah soal baru bisa dibuka setelah kamu menekan Cek dua kali di soal itu."}</p>
<div class="row"><span class="clock" id="exam-clock">${L.exam.minutes}:00</span><button class="pri" data-act="exam-start" data-id="${L.id}">Mulai</button><button data-act="exam-reset" data-id="${L.id}">Ulang dari awal</button></div></div>`;
}

/** Soal klik yang belum disentuh, atau yang pilihannya sudah dikosongkan lagi. */
export const kosongJawab = (j) => j === undefined || j === null || (Array.isArray(j) && j.every(x => x === undefined || x === null));
export const teksTerjawab = (drills, jawab = {}) => `${drills.filter(d => !kosongJawab(jawab[d.id])).length} dari ${drills.length} terjawab`;

/** Nilai simulasi: jumlah poin, dan rinciannya per domain. Soal dengan beberapa baris diberi nilai sebagian. */
export function nilaiUjian(L, drills, jawab = {}) {
  const per = new Map(Object.keys(L.exam.domain || {}).map(k => [k, { dapat: 0, dari: 0 }]));
  let dapat = 0, kosong = 0;
  for (const d of drills) {
    const j = jawab[d.id], r = checkKlik(d, j), poin = r.benar / r.dari, k = String(d.domain);
    if (kosongJawab(j)) kosong++;
    dapat += poin;
    if (per.has(k)) { per.get(k).dapat += poin; per.get(k).dari++; }
  }
  return { persen: Math.round(100 * dapat / drills.length), dapat, dari: drills.length, kosong, per };
}

function nilaiHtml(L, drills, state) {
  const n = nilaiUjian(L, drills, state.jawab), angka = (x) => x.toLocaleString("id-ID", { maximumFractionDigits: 1 });
  return `<section class="box" id="nilai"><h2>Nilaimu ${n.persen}%</h2><p>${angka(n.dapat)} dari ${n.dari} poin${n.kosong ? `, ${n.kosong} soal tidak dijawab` : ""}. ${L.exam.ket || ""}</p>
<div class="tw"><table class="t"><tr><th>Bagian ujian</th><th class="num">Poin</th><th class="num">Persen</th></tr>${[...n.per].map(([k, x]) => `<tr><td>${L.exam.domain[k]}</td><td class="num">${angka(x.dapat)} dari ${x.dari}</td><td class="num">${x.dari ? Math.round(100 * x.dapat / x.dari) : 0}%</td></tr>`).join("")}</table></div>
<p class="meta">Pembahasan setiap soal ada di bawah. Mulai dari bagian yang persennya paling kecil.</p></section>`;
}

function simulasiHtml(L, drills, no, state) {
  const selesai = !!((state.ujian || {})[L.id]), jawab = state.jawab || {};
  let kasus = null;
  const soal = drills.map(d => {
    const K = d.kasus && L.exam.kasus[d.kasus], isiKasus = K && `<div class="prose">${K.html}</div>`;
    const buka = K && d.kasus !== kasus ? `<section class="kasus"><h2>${K.judul}</h2>${isiKasus}</section>` : "";
    // soal berikutnya dari studi kasus yang sama: ceritanya bisa dibuka di tempat, tanpa menggulir ke atas
    const ulang = K && !buka ? `<details class="gist ulang"><summary>Buka lagi studi kasus ${K.judul}</summary>${isiKasus}</details>` : "";
    kasus = d.kasus || null;
    const r = checkKlik(d, jawab[d.id]);
    return `${buka}<section class="box drill" id="d-${d.id}"><div class="dh"><span class="tag">Soal ${no.get(d.id)} · ${KIND[d.kind]}</span></div>${ulang}<div class="dq">${sorotTeks(d.prompt)}</div>${selesai ? gistHtml(d) : ""}
<div id="klik-${d.id}">${klikHtml(d, jawab[d.id], selesai)}</div>${selesai ? `<div class="fb ${r.ok ? "good" : "bad"}"><b>${r.ok ? "Benar." : "Belum tepat."}</b>${r.ok ? "" : ` Jawaban yang benar:${kunciKlik(d)}`} ${d.why}</div>` : ""}</section>`;
  }).join("");
  return `${examHtml(L)}${selesai ? nilaiHtml(L, drills, state) : ""}${soal}${selesai ? "" : `<div class="ujian-bar"><span class="clock">${L.exam.minutes}:00</span><span id="terjawab">${teksTerjawab(drills, jawab)}</span><button class="pri" data-act="ujian-selesai" data-id="${L.id}">Selesai dan lihat nilai</button></div>`}`;
}

/** Tabel bentuk umum perintah di satu bab. Baris dengan `kelompok` diawali judul kecil. */
export const bentukHtml = (rows) => `<div class="tw"><table class="t bentuk"><tr><th>Bentuk</th><th>Gunanya</th></tr>${rows.map(r => `${r.kelompok ? `<tr class="kel"><th colspan="2">${r.kelompok}</th></tr>` : ""}<tr><td><code>${esc(r.bentuk)}</code></td><td>${r.arti}</td></tr>`).join("")}</table></div>`;

const tautanLuar = (x) => `<li><a href="${esc(x.url)}">${esc(x.judul)}</a>${x.menit ? `, sekitar ${x.menit} menit` : ""}${x.ket ? `. ${esc(x.ket)}` : ""}</li>`;

function summaryHtml(L) {
  return `<h2>Sekarang kamu bisa</h2><ul class="bisa">${L.goals.map(g => `<li>${g}</li>`).join("")}</ul>
<h2>Yang perlu diingat</h2><ul class="prose">${L.summary.map(s => `<li>${s}</li>`).join("")}</ul>
${L.jebakan && L.jebakan.length ? `<h2>Yang sering tertukar</h2><ul class="prose">${L.jebakan.map(s => `<li>${s}</li>`).join("")}</ul>` : ""}
${L.perintah && L.perintah.length ? `<h2>Bentuk umum perintah</h2><p class="prose">Nama tabel, kolom, dan variabel di sini hanya contoh. Ganti dengan milikmu.</p>${bentukHtml(L.perintah)}` : ""}
${L.tsql && L.tsql.length ? `<h2>Kalau pakai SQL Server</h2><p class="prose">Perintah di kiri adalah yang kamu pelajari di bab ini (PostgreSQL). Di kanan, bentuknya di SQL Server.</p><div class="tw"><table class="t padan"><tr><th>PostgreSQL</th><th>SQL Server</th><th>Catatan</th></tr>${L.tsql.map(t => `<tr><td><code>${esc(t.pg)}</code></td><td><code>${esc(t.tsql)}</code></td><td>${t.note}</td></tr>`).join("")}</table></div>` : ""}
${L.terms && L.terms.length ? `<h2>Istilah di bab ini</h2><dl class="terms">${L.terms.map(t => `<dt>${esc(t.term)}</dt><dd>${t.def}</dd>`).join("")}</dl>` : ""}
${L.lanjut && L.lanjut.length ? `<h2>Latihan langsung di Microsoft Learn</h2><ul class="prose">${L.lanjut.map(tautanLuar).join("")}</ul>` : ""}
${L.sumber && L.sumber.length ? `<details class="lanjut"><summary>Halaman resmi yang dipakai di bab ini (${L.sumber.length})</summary><ul>${L.sumber.map(tautanLuar).join("")}</ul></details>` : ""}`;
}

/** Nomor latihan mengikuti urutan tampil di seluruh bab, bukan urutan di berkas. */
function drillNumbers(pages) {
  const no = new Map();
  for (const p of pages) for (const d of p.drills) no.set(d.id, no.size + 1);
  return no;
}

function pageBody(L, page, no, state, shared) {
  const ctx = { ...shared, lesson: L, seen: new Set() };
  const drills = page.drills.map(d => drillHtml(d, no.get(d.id), state, !!L.exam)).join("");
  if (page.type === "rangkuman") return summaryHtml(L);
  if (page.type === "latihan" && L.exam && L.exam.nilai) return simulasiHtml(L, page.drills, no, state);
  if (page.type === "latihan") return `${L.exam ? examHtml(L) : `<p class="prose">Soal di halaman ini mencampur semua isi bab. Tombol "Lihat solusi" bisa ditekan setelah kamu mencoba menjawab soal itu dua kali. Kalau kamu membukanya, tutup lagi lalu ketik ulang jawabannya dari ingatan.</p>`}${drills}`;
  const s = L.sections[page.si];
  return `<div class="prose">${blocksOf(s).map((b, bi) => blockHtml(b, `${page.si}-${bi}`, ctx)).join("")}</div>
${s.cek ? checkHtml(s.cek, page.si) : ""}${drills ? `<h2 class="coba">Coba sendiri</h2>${drills}` : ""}`;
}

/** Halaman bab. at: nomor halaman (mulai 1) atau "semua" untuk membaca seluruh bab sekaligus. */
export function lessonHtml(L, { index, total, prev, next, at, state, snaps = {} }) {
  const pages = pagesOf(L), no = drillNumbers(pages), all = at === "semua", ctx = { snaps, fold: repeatedOpenings(L) };
  const read = new Set((state.baca[L.id] && state.baca[L.id].selesai) || []);
  const p = all ? null : pages[at - 1];
  const nav = `<nav class="bagian-bab" aria-label="Bagian di bab ini">
<div class="segs">${pages.map((x, i) => `<a href="#${L.id}/${i + 1}" class="${!all && i === at - 1 ? "now" : ""}${read.has(i + 1) ? " done" : ""}" title="${esc(x.title)}" aria-label="Halaman ${i + 1}: ${esc(x.title)}"></a>`).join("")}</div>
<div class="bagian-b"><details class="pilih"><summary>${all ? "Seluruh bab" : `Bagian ${at} dari ${pages.length}`}</summary><ol>${pages.map((x, i) => `<li><a href="#${L.id}/${i + 1}"${!all && i === at - 1 ? ' aria-current="page"' : ""}>${esc(x.title)}</a>${read.has(i + 1) ? '<span class="cek-ok" aria-label="sudah dibaca">✓</span>' : ""}</li>`).join("")}</ol></details>
<a class="utuh" href="#${L.id}/${all ? 1 : "semua"}">${all ? "Baca per bagian" : "Baca utuh"}</a></div></nav>`;
  // nama teknis halaman, kalau ada: judulnya berupa kejadian, jadi topiknya ditulis di bawahnya supaya mudah dicari
  const topikHalaman = (x) => x.type === "bagian" && L.sections[x.si].topik ? `<p class="topik">${esc(L.sections[x.si].topik)}</p>` : "";
  const first = all || at === 1;
  const head = first
    ? `<div class="eyebrow">${esc(PART[L.part] || L.part)} · Bab ${index + 1} dari ${total} · sekitar ${L.minutes} menit</div>
<h1 tabindex="-1">${esc(L.title)}</h1>${L.topik ? `<p class="topik">${esc(L.topik)}</p>` : ""}${L.pembuka ? `<div class="prose pembuka">${L.pembuka}</div>` : L.lead ? `<p class="lede">${L.lead}</p>` : ""}${nav}${all ? "" : `<h2 class="judul-bagian">${esc(p.title)}</h2>${topikHalaman(p)}`}`
    : `<div class="eyebrow">Bab ${index + 1} · ${esc(L.title)}</div><h1 class="kecilan" tabindex="-1">${esc(p.title)}</h1>${topikHalaman(p)}${nav}`;
  const body = all
    ? pages.map((x, i) => `<section class="utuh-b"><h2 class="judul-bagian">${i + 1}. ${esc(x.title)}</h2>${topikHalaman(x)}${pageBody(L, x, no, state, ctx)}</section>`).join("")
    : pageBody(L, p, no, state, ctx);
  const last = all || at === pages.length;
  const back = all || at === 1
    ? (prev ? `<a href="#${prev.id}">← ${esc(prev.title)}</a>` : '<a href="#mulai">← Halaman depan</a>')
    : `<a href="#${L.id}/${at - 1}">← ${esc(pages[at - 2].title)}</a>`;
  const fwd = last
    ? (next ? `<a class="maju" data-act="lanjut" href="#${next.id}"><span>Bab berikutnya</span>${esc(next.title)} →</a>` : '<a class="maju" data-act="lanjut" href="#mulai">Kembali ke halaman depan →</a>')
    : `<a class="maju" data-act="lanjut" href="#${L.id}/${at + 1}"><span>Lanjut</span>${esc(pages[at].title)} →</a>`;
  return `${head}${body}<div class="pager">${back}${fwd}</div>`;
}
