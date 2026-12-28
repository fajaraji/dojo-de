// Memeriksa jawaban soal. `run(sql, { setup })` harus berbentuk sama dengan engine.run di browser.
import { compareResults } from "./checker.js";

const lastTable = (r) => [...(r.results || [])].reverse().find(x => x.columns && x.columns.length) || null;

/** Mengubah teks angka (format Indonesia atau Inggris) menjadi Number. NaN kalau bukan angka. */
export function parseNumber(text) {
  // tanda minus Unicode (−, U+2212) dan tanda pisah (–) dianggap minus biasa
  let s = String(text || "").replace(/rp/i, "").replace(/\s/g, "").replace(/^[−–]/, "-");
  if (!s || !/^-?[\d.,]+$/.test(s)) return NaN;
  const hasDot = s.includes("."), hasComma = s.includes(",");
  if (hasDot && hasComma) {
    // pemisah yang muncul terakhir adalah tanda desimal
    s = s.lastIndexOf(",") > s.lastIndexOf(".") ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  } else if (hasDot) {
    if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  } else if (hasComma) {
    s = /^-?\d{1,3}(,\d{3})+$/.test(s) ? s.replace(/,/g, "") : s.replace(",", ".");
  }
  return Number(s);
}

/** Merapikan keluaran program sebelum dibandingkan: spasi di akhir baris dan baris kosong di akhir dibuang. */
export function normalizeStdout(s) {
  return String(s || "").replace(/\r/g, "").split("\n").map(l => l.replace(/\s+$/, "")).join("\n").replace(/\n+$/, "");
}

// Solusi rujukan pasti selesai, jadi batasnya longgar. Batas untuk jawaban pembaca mengikuti lama solusi rujukan
// di komputer yang sama, supaya jawaban yang benar tidak dihentikan di laptop yang lambat.
const REF = { limitMs: 60000 };
const limitFor = (ms) => ({ limitMs: Math.min(60000, Math.max(15000, Math.round((ms || 0) * 6))) });

const firstDiff = (a, b) => {
  const x = a.split("\n"), y = b.split("\n");
  for (let i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i]) return { line: i + 1, got: x[i], want: y[i] };
  return null;
};

async function checkPy(runPy, drill, answer) {
  if (!runPy) return { ok: false, reason: "Mesin Python belum tersedia." };
  const tail = drill.check ? `\n${drill.check}` : "";
  const setup = drill.setup || "";
  const exp = await runPy(drill.solution + tail, { setup, ...REF });
  if (exp.stopped) return exp;
  if (!exp.ok) return { ok: false, reason: "Solusi rujukan gagal dijalankan: " + exp.error.message };
  const usr = await runPy(answer + tail, { setup, ...limitFor(exp.ms) });
  if (usr.stopped) return usr;
  if (!usr.ok) return { ok: false, error: usr.error, timedOut: !!usr.timedOut, stdout: usr.stdout };
  const got = normalizeStdout(usr.stdout), want = normalizeStdout(exp.stdout);
  if (got === want) return { ok: true };
  if (!got) return { ok: false, reason: "Kodemu tidak mencetak apa pun. Pakai print() untuk menampilkan hasilnya." };
  const d = firstDiff(got, want);
  return { ok: false, reason: d.got === undefined
    ? `Keluaranmu kurang baris: baris ke-${d.line} seharusnya berisi sesuatu.`
    : d.want === undefined
      ? `Keluaranmu punya baris lebih: baris ke-${d.line} ("${d.got}") tidak diharapkan.`
      : `Baris ke-${d.line} keluaranmu "${d.got}" belum sesuai dengan yang diharapkan.` };
}

function checkPaste(drill, answer) {
  const text = String(answer || "").trim();
  if (!text) return { ok: false, reason: "Tempel dulu keluaran perintahnya di kotak jawaban." };
  const ok = new RegExp(drill.expect, "im").test(text);
  return ok ? { ok: true } : { ok: false, reason: "Keluaran yang kamu tempel belum menunjukkan hasil yang diharapkan. Pastikan perintahnya dijalankan persis seperti di soal, tanpa error, lalu tempel seluruh keluarannya." };
}

/**
 * Soal yang dijawab dengan klik. Bentuk jawaban: nomor pilihan (choice), daftar nomor pilihan (multi, order),
 * true/false per pernyataan (yesno), nomor pasangan per baris (match).
 * Hasil: { ok, benar, dari, reason }. `benar` dari `dari` dipakai untuk nilai sebagian di simulasi ujian.
 */
export function checkKlik(d, jawab) {
  if (d.kind === "choice") return { ok: jawab === d.answer, benar: jawab === d.answer ? 1 : 0, dari: 1, reason: jawab === undefined || jawab === null ? "Pilih satu jawaban dulu." : "Pilihanmu belum tepat." };
  const j = jawab || [], dari = d.kind === "order" ? 1 : d.answer.length;
  if (d.kind === "yesno" || d.kind === "match") {
    const benar = d.answer.filter((x, i) => j[i] === x).length, isi = d.answer.filter((_, i) => j[i] !== undefined && j[i] !== null).length;
    if (isi < dari) return { ok: false, benar, dari, reason: `Masih ada ${dari - isi} baris yang belum kamu jawab.` };
    return { ok: benar === dari, benar, dari, reason: `${benar} dari ${dari} baris sudah tepat.` };
  }
  if (j.length !== d.answer.length) return { ok: false, benar: d.kind === "multi" ? Math.max(0, j.filter(i => d.answer.includes(i)).length - Math.max(0, j.length - dari)) : 0, dari, reason: `Soal ini meminta ${d.answer.length} ${d.kind === "multi" ? "pilihan" : "langkah"}, kamu memilih ${j.length}.` };
  if (d.kind === "multi") {
    const benar = j.filter(i => d.answer.includes(i)).length;
    return { ok: benar === dari, benar, dari, reason: `${benar} dari ${dari} pilihanmu tepat.` };
  }
  const salah = d.answer.findIndex((x, i) => j[i] !== x);
  return { ok: salah < 0, benar: salah < 0 ? 1 : 0, dari, reason: `Langkah ke-${salah + 1} belum tepat.` };
}

/** Jawaban yang benar sebagai HTML, untuk tombol solusi dan pembahasan ujian. */
export function kunciKlik(d) {
  if (d.kind === "choice") return `<ul><li>${d.options[d.answer]}</li></ul>`;
  if (d.kind === "multi") return `<ul>${d.answer.map(i => `<li>${d.options[i]}</li>`).join("")}</ul>`;
  if (d.kind === "order") return `<ol>${d.answer.map(i => `<li>${d.options[i]}</li>`).join("")}</ol>`;
  if (d.kind === "yesno") return `<ul>${d.statements.map((s, i) => `<li><b>${d.answer[i] ? "Ya" : "Tidak"}</b>: ${s}</li>`).join("")}</ul>`;
  return `<ul>${d.rows.map((r, i) => `<li>${r}: <b>${d.choices[d.answer[i]]}</b></li>`).join("")}</ul>`;
}

/**
 * Memeriksa satu jawaban.
 * Hasil: { ok: true } | { ok: false, reason?: string, error?: {message, code}, stopped?: true, expected?: any }
 */
export async function checkDrill(run, drill, answer, { runPy } = {}) {
  if (drill.kind === "py") return checkPy(runPy, drill, answer);
  if (drill.kind === "paste") return checkPaste(drill, answer);
  if (drill.kind === "number") {
    let expected;
    if (drill.answerPy) {
      // kunci jawaban dihitung dengan Python: angka yang dicetak kode answerPy
      const r = runPy ? await runPy(drill.answerPy, { setup: drill.setup || "", ...REF }) : { ok: false, error: { message: "mesin Python belum tersedia" } };
      if (r.stopped) return r;
      if (!r.ok) return { ok: false, reason: "Kunci jawaban tidak bisa dihitung: " + r.error.message };
      expected = Number(normalizeStdout(r.stdout));
    } else {
      const r = await run(drill.answerSql, { setup: drill.setup || "", ...REF });
      if (r.stopped) return r;
      if (!r.ok) return { ok: false, reason: "Kunci jawaban tidak bisa dihitung: " + r.error.message };
      expected = Number(lastTable(r).rows[0][0]);
    }
    const got = parseNumber(answer);
    if (Number.isNaN(got)) return { ok: false, reason: "Tulis jawabanmu dalam bentuk angka, misalnya 1250 atau 1.250." };
    const ok = Math.abs(got - expected) <= Math.max(0.01, Math.abs(expected) * 1e-6);
    return ok ? { ok: true, expected } : { ok: false, reason: got > expected ? "Angkamu terlalu besar." : "Angkamu terlalu kecil.", expected };
  }
  const build = drill.kind === "build";
  const tail = build ? `\n;\n${drill.verify}` : "";
  const setup = drill.setup || "";
  const exp = await run(drill.solution + tail, { setup, ...REF });
  if (exp.stopped) return exp;
  if (!exp.ok) return { ok: false, reason: "Solusi rujukan gagal dijalankan: " + exp.error.message };
  const usr = await run(answer + tail, { setup, ...limitFor(exp.ms) });
  if (usr.stopped) return usr;
  if (!usr.ok) return { ok: false, error: usr.error, timedOut: !!usr.timedOut };
  if (drill.checkNames) {
    const want = lastTable(exp).columns.map(c => c.name.toLowerCase());
    const got = (lastTable(usr) || { columns: [] }).columns.map(c => c.name.toLowerCase());
    if (want.join(",") !== got.join(",")) return { ok: false, reason: `Nama kolom hasilmu (${got.join(", ") || "tidak ada"}) belum sesuai. Soal ini meminta nama kolom: ${want.join(", ")}.` };
  }
  const cmp = compareResults(lastTable(usr), lastTable(exp), { ordered: !!drill.ordered });
  return cmp.ok ? { ok: true } : { ok: false, reason: (build ? "Hasil perintahmu belum sesuai. " : "") + cmp.reason };
}
