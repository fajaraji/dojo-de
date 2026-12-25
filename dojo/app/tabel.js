// Mengubah hasil query menjadi tabel HTML. Tidak memakai DOM, supaya dipakai halaman dan pembuat rekaman hasil.
export const esc = (s) => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/** Kode di dalam tabel: di layar sempit, baris pindah sesudah _ / \ . , ( atau = dan tidak di tengah kata. <wbr> menandai tempatnya, tidak terlihat. */
export const titikPutus = (html) => html.replace(/<table[\s\S]*?<\/table>/g, tabel => tabel.replace(/<code>[\s\S]*?<\/code>/g, kode =>
  kode.replace(/<[^>]*>|[_/\\](?=[A-Za-z0-9])|[.,(=](?=[A-Za-z])/g, m => m[0] === "<" ? m : m + "<wbr>")));

const DATE = 1082;
const NUMERIC_TYPES = new Set([20, 21, 23, 700, 701, 1700]);

/** Satu nilai menjadi teks. null tetap null supaya bisa diberi tampilan sendiri. */
export function cellText(v, typeId) {
  if (v === null || v === undefined) return null;
  if (v instanceof Date) { const iso = v.toISOString(); return typeId === DATE ? iso.slice(0, 10) : iso.slice(0, 19).replace("T", " "); }
  if (typeof v === "boolean") return v ? "true" : "false";
  if (typeof v === "object") return JSON.stringify(v); // jsonb/json
  return String(v);
}

/** Hasil mesin → bentuk ringkas yang bisa disimpan: k = nama kolom, a = kolom angka (1/0), r = baris teks, n = jumlah baris asli. */
export function toSnapshot(result, max) {
  const cols = result.columns;
  return { k: cols.map(c => c.name), a: cols.map(c => NUMERIC_TYPES.has(c.typeId) ? 1 : 0), n: result.rows.length,
    r: result.rows.slice(0, max).map(row => row.map((v, i) => cellText(v, cols[i].typeId))) };
}

/** Angka database ("15000.00") menjadi angka yang enak dibaca ("15.000"). Hanya untuk tabel kecil di dalam teks. */
export function readable(text) {
  if (!/^-?\d+(\.\d+)?$/.test(text)) return text;
  const [int, dec = ""] = text.replace("-", "").split(".");
  const d = dec.replace(/0+$/, "");
  return (text.startsWith("-") ? "−" : "") + int.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (d ? "," + d : "");
}

const td = (text, num, cls = "") => text === null ? `<td class="null ${cls}">NULL</td>` : `<td class="${num ? "num " : ""}${cls}">${esc(text)}</td>`;

/** Tabel hasil query apa adanya, seperti yang dicetak database. */
export function resultHtml(snap, { live = false } = {}) {
  if (!snap) return '<p class="meta">Perintah berhasil dijalankan dan tidak mengembalikan tabel.</p>';
  const more = snap.n - snap.r.length;
  const count = `${snap.n.toLocaleString("id-ID")} baris${more > 0 ? (live ? `, ${snap.r.length} pertama ditampilkan` : `, ${snap.r.length} pertama ditampilkan. Klik Jalankan untuk melihat ${snap.n > 200 ? "lebih banyak" : "semuanya"}`) : ""}`;
  return `<div class="tw"><table class="t"><tr>${snap.k.map((k, i) => `<th${snap.a[i] ? ' class="num"' : ""}>${esc(k)}</th>`).join("")}</tr>
${snap.r.map(r => `<tr>${r.map((v, i) => td(v, snap.a[i])).join("")}</tr>`).join("")}</table></div><p class="meta">${count}</p>`;
}

/**
 * Tabel kecil di dalam teks: angka diberi titik ribuan, baris tertentu bisa disorot (nomor baris mulai 1),
 * kolom keterangan bisa ditambah, dan satu kolom angka bisa diberi batang pembanding.
 */
export function smallTableHtml(block, snap) {
  if (!snap) return "";
  const hi = new Set(block.sorot || []);
  const bar = block.batang ? snap.k.indexOf(block.batang) : -1;
  const max = bar >= 0 ? Math.max(...snap.r.map(r => Math.abs(Number(r[bar])) || 0)) || 1 : 1;
  const names = block.kolom || snap.k;
  // kolom kode seperti order_id tidak diberi titik ribuan
  const isCode = (i) => /(^|_)(id|no|key|sk|bk|tahun|offset|partition)$/i.test(snap.k[i]);
  return `<figure class="kecil">${block.judul ? `<figcaption>${block.judul}</figcaption>` : ""}<div class="tw"><table class="t"><tr>${names.map((k, i) => `<th${snap.a[i] ? ' class="num"' : ""}>${esc(k)}</th>`).join("")}${block.tambah ? `<th>${block.tambah.judul}</th>` : ""}</tr>
${snap.r.map((r, ri) => `<tr${hi.has(ri + 1) ? ' class="hi"' : ""}>${r.map((v, i) => {
    if (v === null) return `<td class="null">${esc(block.kosong || "NULL")}</td>`;
    const text = snap.a[i] && !isCode(i) ? readable(v) : v;
    if (i === bar) return `<td class="num bar"><i style="width:${(100 * Math.abs(Number(v)) / max).toFixed(1)}%"></i><span>${esc(text)}</span></td>`;
    return td(text, snap.a[i]);
  }).join("")}${block.tambah ? `<td class="ket">${block.tambah.isi[ri] ?? ""}</td>` : ""}</tr>`).join("")}</table></div>${block.catatan ? `<p class="meta">${block.catatan}</p>` : ""}</figure>`;
}
