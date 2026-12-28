// Halaman utama: rute, navigasi, bab, soal, kamus data, ruang coba SQL, dan uji mandiri.
import { createEngine } from "./engine.js";
import { selfTest, selfTestPython } from "./selftest.js";
import { createPyEngine } from "./py-engine.js";
import { SCHEMA_DOC } from "../data/tokokita.js";
import { loadLesson } from "../content/index.js";
import { load, save } from "./store.js";
import { checkDrill, checkKlik, kunciKlik } from "./drills.js";
import { exampleResultHtml, klikHtml, kosongJawab, lessonHtml, teksTerjawab } from "./lesson.js";
import { KLIK, groupsOf, nomorBab, pagesOf, itemByKey } from "./bagian.js";
import { halamanCakupan, halamanIstilah, halamanPerintah } from "./rujukan.js";
import { esc, resultHtml, titikPutus, toSnapshot } from "./tabel.js";
import { homeHtml } from "./beranda.js";
import { pgErrorHtml as errorHtml, pyErrorHtml } from "./galat.js";
import { tombolEditor } from "./editor.js";

document.documentElement.dataset.jalan = "1"; // semua berkas aplikasi berhasil dimuat (lihat awal.js)
const $ = (id) => document.getElementById(id);

const statusEl = $("status");
const engine = createEngine({
  base: new URL("../vendor/pglite-0.5.16/", import.meta.url).href,
  dbUrl: new URL("../data/tokokita-db.tgz", import.meta.url).href,
  onStatus: (text, bad) => { statusEl.textContent = text; statusEl.classList.toggle("bad", !!bad); },
});
engine.ready().catch(() => {});
// mesin Python baru dinyalakan saat pertama kali ada kode Python yang dijalankan
const pyEngine = createPyEngine({
  base: new URL("../vendor/pyodide-314.0.7/", import.meta.url).href,
  onStatus: (text, bad) => { statusEl.textContent = text; statusEl.classList.toggle("bad", !!bad); },
});

const state = { progress: load("progress", {}), tries: load("tries", {}), drafts: load("drafts", {}), exam: load("exam", {}), baca: load("baca", {}), posisi: load("posisi", null),
  jawab: load("jawab", {}), ujian: load("ujian", {}) }; // jawab: pilihan sementara soal klik; ujian: simulasi yang sudah dinilai
let lessons = []; // daftar isi ringkas (content/daftar.json)
let lesson = null; // bab lengkap yang sedang dibuka
let current = "mulai", page = 1; // bab atau halaman yang terbuka, dan nomor bagiannya ("semua" = baca utuh)
const snaps = new Map(); // rekaman hasil contoh per bab
let draftTimer = null;
let examTimer = null;

/* ---------- penghitung waktu bab ujian ---------- */
function tickExam() {
  const clocks = document.querySelectorAll("#main .clock"); // di simulasi ada dua: di atas, dan di batang bawah layar
  const L = lesson;
  if (!clocks.length || !L || !L.exam) { clearInterval(examTimer); examTimer = null; return; }
  const total = L.exam.minutes * 60, start = state.exam[L.id];
  const left = start ? Math.max(0, total - Math.floor((Date.now() - start) / 1000)) : total;
  const mm = Math.floor(left / 60), ss = String(left % 60).padStart(2, "0");
  for (const clock of clocks) {
    clock.textContent = start && left === 0 ? "Waktu habis" : `${mm}:${ss}`;
    clock.classList.toggle("over", !!start && left === 0);
  }
}
function startExamClock() {
  clearInterval(examTimer);
  tickExam();
  examTimer = setInterval(tickExam, 1000);
}

/* ---------- tampilan hasil query ---------- */
const MAX_ROWS = 200;
const liveHtml = (result) => resultHtml(result && result.columns && result.columns.length ? toSnapshot(result, MAX_ROWS) : null, { live: true });
const lastTable = (r) => [...r.results].reverse().find(x => x.columns && x.columns.length) || r.results[r.results.length - 1];

// stderr (misalnya pesan logging tanpa stream=sys.stdout, atau peringatan) ditampilkan terpisah;
// penilaian soal tetap hanya memakai stdout
const stderrHtml = (r) => r.stderr && r.stderr.trim()
  ? `<p class="meta">Keluaran ke stderr (pesan log dan peringatan; tidak ikut dinilai):</p><pre class="pyout pyerr">${esc(r.stderr.replace(/\n+$/, ""))}</pre>`
  : "";
const stdoutHtml = (r) => (r.stdout && r.stdout.trim()
  ? `<pre class="pyout">${esc(r.stdout.replace(/\n+$/, ""))}</pre>`
  : (r.stderr && r.stderr.trim() ? "" : '<p class="meta">Kode berjalan tanpa mencetak apa pun. Pakai print() untuk menampilkan hasil.</p>')) + stderrHtml(r);

/** Tulisan "sedang berjalan"; kalau lebih dari 3 detik, muncul tombol untuk menghentikannya. */
function busy(fb, text, eng) {
  fb.innerHTML = `<div class="fb info">${text}</div>`;
  const line = fb.firstElementChild;
  const timer = setInterval(() => {
    if (!line.isConnected) { clearInterval(timer); return; }
    if (!eng.isRunning()) return; // mesin masih diunduh: belum ada yang bisa dihentikan
    clearInterval(timer);
    line.insertAdjacentHTML("beforeend", ' <button class="kecil">Hentikan</button>');
    line.lastElementChild.addEventListener("click", () => { line.textContent = "Menghentikan…"; eng.cancel(); });
  }, 3000);
}

async function runPyInto(key, code, setup = "") {
  const fb = $("fb-" + key), out = $("out-" + key);
  busy(fb, "Menjalankan Python…", pyEngine); out.innerHTML = "";
  const r = await pyEngine.run(code, { setup });
  if (!r.ok) { fb.innerHTML = pyErrorHtml(r); if ((r.stdout && r.stdout.trim()) || (r.stderr && r.stderr.trim())) out.innerHTML = stdoutHtml(r); return r; }
  fb.innerHTML = `<p class="meta">Selesai dalam ${r.ms} ms.${r.exitCode !== undefined ? ` Program berhenti lewat sys.exit dengan kode keluar ${esc(String(r.exitCode))}${String(r.exitCode) === "0" ? " (berhasil)" : " (selain 0 berarti gagal)"}.` : ""}</p>`;
  out.innerHTML = stdoutHtml(r);
  return r;
}

async function runInto(key, sql, setup = "") {
  const fb = $("fb-" + key), out = $("out-" + key);
  busy(fb, "Menjalankan…", engine); out.innerHTML = "";
  const r = await engine.run(sql, { setup });
  if (!r.ok) { fb.innerHTML = errorHtml(r, sql); return r; }
  fb.innerHTML = `<p class="meta">Selesai dalam ${r.ms} ms.</p>`;
  out.innerHTML = liveHtml(lastTable(r));
  return r;
}

/* ---------- contoh di dalam bab ---------- */
const exampleOf = (key) => itemByKey(lesson, key).block;
function runExample(key) {
  const ex = exampleOf(key), ed = $("ed-" + key);
  const code = ed ? ed.value : ex.lang ? ex.code : ex.sql;
  const guess = $("ex-" + key).querySelector(".tebak");
  if (guess && !guess.hidden) { guess.hidden = true; guess.nextElementSibling.hidden = false; }
  return ex.lang === "py" ? runPyInto(key, code, ex.setup || "") : runInto(key, code, ex.setup || "");
}
// "Ubah" mengganti tampilan kode menjadi editor; "Kembalikan" mengembalikannya
function editExample(key) {
  const box = $("ex-" + key), ex = exampleOf(key), pre = box.querySelector(".kode"), old = $("ed-" + key);
  const btn = box.querySelector('[data-act="ubah"]');
  if (old) {
    old.remove(); pre.hidden = false; btn.textContent = "Ubah";
    const snap = (snaps.get(current) || {})[key];
    $("fb-" + key).innerHTML = ""; $("out-" + key).innerHTML = snap ? exampleResultHtml(snap, ex) : "";
    return;
  }
  const code = ex.lang ? ex.code : ex.sql;
  const ed = document.createElement("textarea");
  ed.className = "ed" + (ex.lang === "py" ? " py" : ""); ed.id = "ed-" + key; ed.dataset.run = key; ed.dataset.contoh = "1"; ed.spellcheck = false;
  ed.setAttribute("aria-label", "Kode contoh yang bisa diubah (Ctrl+Enter menjalankan, Esc lalu Tab keluar)");
  ed.value = code; ed.rows = Math.min(24, code.split("\n").length + 1);
  pre.after(ed); pre.hidden = true; btn.textContent = "Kembalikan"; ed.focus();
}

/* ---------- progres ---------- */
const findDrill = (id) => lesson && lesson.drills.find(d => d.id === id);
const isPy = (key, d) => key === "coba-py" || !!(d && (d.kind === "py" || d.answerPy));
function updateMeter() {
  const all = lessons.flatMap(L => L.soal), done = all.filter(id => state.progress[id]).length;
  $("pbar").style.width = all.length ? (100 * done / all.length) + "%" : "0";
  $("ptext").textContent = `${done} dari ${all.length} latihan`;
}
function markDone(id) {
  if (!state.progress[id]) { state.progress[id] = true; save("progress", state.progress); updateMeter(); renderRail(); }
  const box = $("d-" + id);
  if (box && !box.classList.contains("done")) { box.classList.add("done"); box.querySelector(".dh").insertAdjacentHTML("beforeend", '<span class="tag ok">Selesai</span>'); }
  document.querySelectorAll(`[data-act="sol"][data-id="${id}"], [data-act="hint"][data-id="${id}"]`).forEach(b => { b.disabled = false; });
}
function bumpTry(id) {
  state.tries[id] = (state.tries[id] || 0) + 1; save("tries", state.tries);
  if (state.tries[id] >= 2) document.querySelectorAll(`[data-act="sol"][data-id="${id}"], [data-act="hint"][data-id="${id}"]`).forEach(b => { b.disabled = false; });
}
const urutan = () => lessons.map(L => L.id);
const fbSet = (id, cls, html) => { const el = $("fb-" + id); if (el) el.innerHTML = `<div class="fb ${cls}">${nomorBab(html, urutan())}</div>`; };

/* ---------- navigasi ---------- */
const TOOLS = [["perintah", "Semua perintah"], ["istilah", "Semua istilah"], ["cakupan", "Daftar cakupan"], ["kamus", "Kamus data TokoKita"], ["coba", "Ruang coba SQL"], ["coba-py", "Ruang coba Python"], ["uji", "Uji mesin"]];
const doneCount = (L) => L.soal.filter(id => state.progress[id]).length;
function renderRail() {
  const open = current === "mulai" || TOOLS.some(t => t[0] === current) ? (state.posisi || (lessons[0] && lessons[0].id) || "").split("/")[0] : current;
  let html = `<a href="#mulai" class="${current === "mulai" ? "on" : ""}">Halaman depan</a>`;
  for (const g of groupsOf(lessons)) { // hanya kelompok yang sedang dibuka yang terbentang
    const all = g.items.reduce((n, x) => n + x.L.soal.length, 0), done = g.items.reduce((n, x) => n + doneCount(x.L), 0);
    html += `<details class="grp"${g.items.some(x => x.L.id === open) ? " open" : ""}><summary><span>${esc(g.name)}</span><span class="ck">${Math.round(100 * done / all)}%</span></summary>${g.items.map(({ L, i }) => {
      const n = L.soal.length, d = doneCount(L);
      return `<a href="#${L.id}" class="${current === L.id ? "on" : ""}"${current === L.id ? ' aria-current="page"' : ""}><span class="n">${i + 1}</span><span class="tt">${esc(L.title)}</span><span class="ck">${d === n ? "✓" : d ? `${d}/${n}` : ""}</span></a>`;
    }).join("")}</details>`;
  }
  html += `<div class="alat"><b>Alat</b>${TOOLS.map(([id, t]) => `<a href="#${id}" class="${current === id ? "on" : ""}">${t}</a>`).join("")}</div>`;
  $("rail").innerHTML = html;
  const sel = $("mobsel");
  sel.innerHTML = `<option value="mulai">Halaman depan</option>` + groupsOf(lessons).map(g => `<optgroup label="${esc(g.name)}">${g.items.map(({ L, i }) => `<option value="${L.id}">${i + 1}. ${esc(L.title)}</option>`).join("")}</optgroup>`).join("") +
    `<optgroup label="Alat">${TOOLS.map(([id, t]) => `<option value="${id}">${t}</option>`).join("")}</optgroup>`;
  sel.value = current;
}

/* ---------- halaman ---------- */
function pageDictionary() {
  return `<div class="eyebrow">Alat</div><h1>Kamus data TokoKita</h1>
<p class="lede">TokoKita adalah toko online fiktif. Skema <code>app</code> berisi tabel aplikasi toko; skema <code>raw</code> berisi data mentah dari berkas dan sistem lain. Klik nama tabel untuk melihat arti setiap kolom dan 5 baris contoh.</p>
${SCHEMA_DOC.map(d => `<details class="tbl" data-table="${d.table}"><summary>${d.table}</summary>
<p>${esc(d.description)}</p><p><b>Satu baris mewakili:</b> ${esc(d.grain.replace(/^1 baris = /, ""))}</p>
<div class="tw"><table class="t"><tr><th>Kolom</th><th>Tipe</th><th>Arti</th></tr>${d.columns.map(c => `<tr><td><code>${c.name}</code></td><td class="kbd">${c.type}</td><td>${esc(c.description)}</td></tr>`).join("")}</table></div>
<div class="out" data-sample></div></details>`).join("")}`;
}

function pagePlayground() {
  return `<div class="eyebrow">Alat</div><h1>Ruang coba SQL</h1>
<p class="lede">Tulis query apa saja di sini. Perubahan data (INSERT, UPDATE, DELETE) dibatalkan otomatis setelah query selesai, jadi data latihan selalu kembali seperti semula.</p>
<div class="box"><label class="kbd" for="ed-coba">Editor (Ctrl+Enter menjalankan, Esc lalu Tab keluar)</label>
<textarea class="ed" id="ed-coba" data-run="coba" data-draft="coba" spellcheck="false">${esc(state.drafts.coba ?? "select order_id, customer_id, order_ts, status\nfrom app.orders\nlimit 10;")}</textarea>
<div class="row"><button class="pri" data-act="run" data-target="coba">Jalankan</button></div>
<div id="fb-coba"></div><div class="out" id="out-coba"></div></div>`;
}

function pagePlaygroundPy() {
  return `<div class="eyebrow">Alat</div><h1>Ruang coba Python</h1>
<p class="lede">Tulis kode Python apa saja di sini. Data TokoKita tersedia sebagai berkas CSV di /data/app/ dan /data/raw/, misalnya /data/app/orders.csv. Mesin Python dinyalakan saat pertama kali kamu menjalankan kode.</p>
<div class="box"><label class="kbd" for="ed-coba-py">Editor (Ctrl+Enter menjalankan, Esc lalu Tab keluar)</label>
<textarea class="ed py" id="ed-coba-py" data-run="coba-py" data-draft="coba-py" spellcheck="false">${esc(state.drafts["coba-py"] ?? "import pandas as pd\n\norders = pd.read_csv('/data/app/orders.csv')\nprint(orders.head())")}</textarea>
<div class="row"><button class="pri" data-act="run" data-target="coba-py">Jalankan</button></div>
<div id="fb-coba-py"></div><div class="out" id="out-coba-py"></div></div>`;
}

function pageSelfTest() {
  return `<div class="eyebrow">Alat</div><h1>Uji mesin</h1>
<p class="lede">Halaman ini memeriksa apakah PostgreSQL dan Python berjalan dengan benar di browser ini. Tunggu sampai semua cek selesai.</p>
<ol class="tests" id="tests"><li>Menjalankan uji…</li></ol>`;
}
async function runSelfTest() {
  const res = [...await selfTest(engine), ...await selfTestPython(pyEngine)];
  const el = $("tests");
  if (!el) return;
  el.innerHTML = res.map(r => `<li><span class="${r.ok ? "ok" : "bad"}">${r.ok ? "LULUS" : "GAGAL"}</span> ${esc(r.name)} <span class="kbd">(${esc(r.detail)})</span></li>`).join("");
  el.dataset.done = res.every(r => r.ok) ? "lulus" : "gagal";
}

let rujukan = null; // content/rujukan.json: semua bentuk perintah dan istilah, dimuat saat halamannya dibuka
async function pageReference(id) {
  if (id === "cakupan") return nomorBab(halamanCakupan((await import("../content/cakupan.js")).CAKUPAN, lessons), urutan());
  if (!rujukan) {
    const r = await fetch(new URL("../content/rujukan.json", import.meta.url));
    if (!r.ok) throw new Error(`daftar rujukan: HTTP ${r.status}`);
    rujukan = await r.json();
  }
  return nomorBab(titikPutus((id === "perintah" ? halamanPerintah : halamanIstilah)(rujukan)), urutan());
}

async function snapsOf(id) {
  if (!snaps.has(id)) {
    try { const r = await fetch(new URL(`../content/hasil/${id}.json`, import.meta.url)); snaps.set(id, r.ok ? await r.json() : {}); }
    catch { return {}; } // jaringan putus: halaman tetap terbuka, hasil contoh muncul setelah tombol Jalankan diklik
  }
  return snaps.get(id);
}
const failHtml = (e) => `<h1>Materi belum bisa dimuat</h1><p class="lede">Biasanya karena koneksi internet terputus. Periksa koneksimu, lalu muat ulang halaman ini.</p><p class="meta">Pesan asli: ${esc(e.message)}</p>`;
let turn = 0;
async function show(hash) {
  const mine = ++turn;
  const [id, part] = (hash || "mulai").split("/");
  const i = lessons.findIndex(L => L.id === id);
  const main = $("main");
  let title = "";
  if (i >= 0) {
    let L, data;
    try { [L, data] = await Promise.all([loadLesson(id), snapsOf(id)]); }
    catch (e) { if (mine === turn) main.innerHTML = failHtml(e); return; }
    const n = pagesOf(L).length;
    const at = part === "semua" ? "semua" : part ? Number(part) : (state.baca[L.id] && state.baca[L.id].p) || 1;
    if (mine !== turn) return; // pengguna sudah pindah halaman lagi
    lesson = L; current = L.id;
    page = at === "semua" ? "semua" : Math.min(n, Math.max(1, Number.isInteger(at) ? at : 1));
    main.innerHTML = nomorBab(titikPutus(lessonHtml(L, { index: i, total: lessons.length, prev: lessons[i - 1], next: lessons[i + 1], at: page, state, snaps: data })), urutan());
    title = page === "semua" ? L.title : pagesOf(L)[page - 1].title;
    if (page !== "semua") {
      state.baca[L.id] = { selesai: [], ...state.baca[L.id], p: page };
      state.posisi = `${L.id}/${page}`;
      save("baca", state.baca); save("posisi", state.posisi);
    }
    if (L.exam) startExamClock();
  } else {
    current = TOOLS.some(t => t[0] === id) ? id : "mulai";
    if (["perintah", "istilah", "cakupan"].includes(current)) {
      let html;
      try { html = await pageReference(current); } catch (e) { html = failHtml(e); }
      if (mine !== turn) return;
      main.innerHTML = html;
    }
    else if (current === "kamus") main.innerHTML = titikPutus(pageDictionary());
    else if (current === "coba") main.innerHTML = pagePlayground();
    else if (current === "coba-py") main.innerHTML = pagePlaygroundPy();
    else if (current === "uji") { main.innerHTML = pageSelfTest(); runSelfTest(); }
    else main.innerHTML = homeHtml(lessons, state);
    title = (TOOLS.find(t => t[0] === current) || ["", ""])[1];
  }
  document.title = (title ? title + " · " : "") + "Dojo Data Engineer";
  renderRail();
  window.scrollTo(0, 0);
}

/** Menyaring tabel di halaman "Semua perintah" dan "Semua istilah" menurut kata yang diketik. */
function saring(kata) {
  const cari = kata.trim().toLowerCase(), main = $("main"), baris = [...main.querySelectorAll("[data-baris], table.bentuk tr:not(.kel)")].filter(tr => tr.querySelector("td"));
  let n = 0;
  for (const tr of baris) { tr.hidden = !!cari && !tr.textContent.toLowerCase().includes(cari); if (!tr.hidden) n++; }
  for (const s of main.querySelectorAll("[data-kelompok]")) s.hidden = !s.querySelector("tr:not([hidden]) td");
  for (const tr of main.querySelectorAll("tr.kel")) tr.hidden = !!cari;
  main.querySelector("[data-jumlah]").textContent = cari ? (n ? `${n} cocok` : "Tidak ada yang cocok. Coba kata yang lebih pendek.") : "";
}

/* ---------- aksi ---------- */
/** Batang bawah simulasi ujian: jumlah soal terjawab, dan tombol Selesai kembali ke tulisan awalnya. */
function hitungTerjawab() {
  const el = $("terjawab"), b = document.querySelector('[data-act="ujian-selesai"]');
  if (el) el.textContent = teksTerjawab(lesson.drills, state.jawab);
  if (b) { delete b.dataset.yakin; b.textContent = "Selesai dan lihat nilai"; }
}
/** Tombol yang akibatnya tidak bisa dibatalkan: tekanan pertama menjelaskan akibatnya, tekanan kedua menjalankannya. */
function tanyaDulu(b, teks) {
  if (b.dataset.yakin) return false;
  b.dataset.yakin = "1"; b.textContent = teks;
  return true;
}
function gambarKlik(d) { const el = $("klik-" + d.id); if (el) el.innerHTML = klikHtml(d, state.jawab[d.id]); }
/** Menyimpan satu klik pembaca ke state.jawab. Untuk multi dan order, klik kedua membatalkan pilihan. */
function pilih(d, b) {
  if (d.kind === "choice") state.jawab[d.id] = Number(b.dataset.i);
  else if (d.kind === "yesno") { const j = [...(state.jawab[d.id] || [])]; j[Number(b.dataset.r)] = b.dataset.v === "true"; state.jawab[d.id] = j; }
  else { const j = state.jawab[d.id] || [], i = Number(b.dataset.i); state.jawab[d.id] = j.includes(i) ? j.filter(x => x !== i) : [...j, i]; }
  save("jawab", state.jawab);
  const lama = document.activeElement === b ? [...$("klik-" + d.id).querySelectorAll("button")].indexOf(b) : -1;
  gambarKlik(d); hitungTerjawab();
  if (lama >= 0) $("klik-" + d.id).querySelectorAll("button")[lama].focus({ preventScroll: true });
}
function cekKlik(d) {
  const r = checkKlik(d, state.jawab[d.id]);
  bumpTry(d.id);
  if (r.ok) { fbSet(d.id, "good", `<b>Benar.</b> ${d.why}`); markDone(d.id); }
  else fbSet(d.id, "bad", `<b>Belum tepat.</b> ${r.reason}${state.tries[d.id] >= 2 ? " Tombol lihat jawaban sekarang aktif." : ""}`);
}

async function onCheck(d) {
  if (KLIK.has(d.kind)) { cekKlik(d); return; }
  busy($("fb-" + d.id), "Memeriksa…", isPy(d.id, d) ? pyEngine : engine);
  let answer;
  if (d.kind === "number") answer = $("num-" + d.id).value;
  else if (d.kind === "paste") answer = $("paste-" + d.id).value;
  else answer = $("ed-" + d.id).value;
  const r = await checkDrill(engine.run, d, answer, { runPy: pyEngine.run });
  if (r.stopped) { fbSet(d.id, "info", esc(r.error.message)); return; } // dihentikan pembaca: bukan percobaan
  bumpTry(d.id);
  if (r.ok) { fbSet(d.id, "good", `<b>Benar.</b> ${d.why || ""}`); markDone(d.id); return; }
  if (r.error) {
    const er = { ok: false, error: r.error, timedOut: r.timedOut }, box = $("fb-" + d.id);
    if (box) box.innerHTML = d.kind === "py" ? pyErrorHtml(er) : errorHtml(er, answer); // kosong kalau pembaca sudah pindah halaman
    return;
  }
  fbSet(d.id, "bad", `<b>Belum tepat.</b> ${esc(r.reason)}${(state.tries[d.id] || 0) >= 2 ? " Tombol solusi sekarang aktif." : ""}`);
}

document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const act = b.dataset.act, id = b.dataset.id;
  if (act === "run") {
    const t = b.dataset.target, d = findDrill(t);
    if (isPy(t, d)) runPyInto(t, $("ed-" + t).value, d && d.setup || "");
    else runInto(t, $("ed-" + t).value, d && d.setup || "");
  } else if (act === "ex") {
    runExample(b.dataset.key);
  } else if (act === "ubah") {
    editExample(b.dataset.key);
  } else if (act === "tebak") {
    b.parentElement.hidden = true; b.parentElement.nextElementSibling.hidden = false;
  } else if (act === "langkah") {
    const box = b.closest(".peraga"), steps = box.querySelectorAll(".peraga-l");
    const at = Math.min(steps.length - 1, Math.max(0, Number(box.dataset.at) + Number(b.dataset.d)));
    box.dataset.at = at;
    steps.forEach((x, k) => { x.hidden = k !== at; });
    box.querySelector("[data-hitung]").textContent = `Langkah ${at + 1} dari ${steps.length}`;
    box.querySelector('[data-d="-1"]').disabled = at === 0;
    box.querySelector('[data-d="1"]').disabled = at === steps.length - 1;
  } else if (act === "banding") {
    const box = b.closest(".banding");
    box.querySelectorAll('[data-act="banding"]').forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    box.querySelectorAll(".banding-l").forEach((x, k) => { x.hidden = k !== Number(b.dataset.i); });
  } else if (act === "lanjut") {
    const L = lesson;
    if (L && page !== "semua") {
      const r = state.baca[L.id] || { p: page, selesai: [] };
      if (!r.selesai.includes(page)) r.selesai.push(page);
      state.baca[L.id] = r; save("baca", state.baca);
    }
  } else if (act === "cek") {
    const o = lesson.sections[Number(b.dataset.s)].cek.opsi[Number(b.dataset.i)];
    b.parentElement.querySelectorAll(".opt").forEach(x => x.classList.remove("right", "wrong"));
    b.classList.add(o.benar ? "right" : "wrong");
    fbSet("cek-" + b.dataset.s, o.benar ? "good" : "bad", `<b>${o.benar ? "Tepat." : "Belum tepat."}</b> ${o.kenapa}`);
  } else if (act === "copy" || act === "copy-cmd") {
    let text, key;
    if (act === "copy") { key = b.dataset.key; text = exampleOf(key).code; }
    else { text = findDrill(id).command; key = id; }
    try { await navigator.clipboard.writeText(text); fbSet(key, "info", b.textContent.includes("berkas") ? "Isi berkas disalin. Tempel di editor teks, lalu simpan dengan nama berkas di atas." : "Perintah disalin. Tempel di terminal laptopmu."); }
    catch { fbSet(key, "info", "Browser tidak mengizinkan menyalin otomatis. Pilih teks perintahnya lalu tekan Ctrl+C."); }
  } else if (act === "exam-start") {
    if (!state.exam[id]) { state.exam[id] = Date.now(); save("exam", state.exam); }
    startExamClock();
  } else if (act === "exam-reset") {
    if (lesson.exam.nilai && !state.ujian[id] && lesson.drills.some(d => !kosongJawab(state.jawab[d.id])) && tanyaDulu(b, "Tekan lagi untuk menghapus semua jawaban")) return;
    delete state.exam[id]; save("exam", state.exam);
    if (lesson.exam.nilai) { // simulasi: jawaban dan nilainya ikut dikosongkan
      for (const d of lesson.drills) delete state.jawab[d.id];
      delete state.ujian[id]; save("jawab", state.jawab); save("ujian", state.ujian);
      show(location.hash.slice(1));
      return;
    }
    startExamClock();
  } else if (act === "ujian-selesai") {
    const kosong = lesson.drills.filter(d => kosongJawab(state.jawab[d.id])).length;
    if (kosong && tanyaDulu(b, `${kosong} soal masih kosong. Tekan lagi untuk selesai`)) return;
    state.ujian[id] = Date.now(); save("ujian", state.ujian);
    delete state.exam[id]; save("exam", state.exam);
    for (const d of lesson.drills) if (checkKlik(d, state.jawab[d.id]).ok) state.progress[d.id] = true;
    save("progress", state.progress); updateMeter();
    await show(location.hash.slice(1));
    const el = $("nilai"); if (el) el.scrollIntoView();
  } else if (act === "pilih") {
    pilih(findDrill(id), b);
  } else if (act === "check") {
    onCheck(findDrill(id));
  } else if (act === "hint") {
    fbSet(id, "info", `<b>Petunjuk:</b> ${findDrill(id).hint}`);
  } else if (act === "sol") {
    const d = findDrill(id);
    if (KLIK.has(d.kind)) { fbSet(id, "info", `<b>Jawaban yang benar:</b>${kunciKlik(d)}${d.why}`); return; }
    if (d.kind === "paste") { fbSet(id, "info", `<b>Contoh keluaran yang benar:</b><pre class="sh"><code>${esc(d.sampleOutput)}</code></pre>${d.why || ""}`); return; }
    const body = d.kind === "number" ? (d.answerPy || d.answerSql) : d.solution;
    fbSet(id, "info", `<b>Salah satu jawaban yang benar:</b><pre class="${d.kind === "py" || d.answerPy ? "py" : "sql"}"><code>${esc(body)}</code></pre>${d.why || ""}<br>Tutup, lalu ketik ulang jawabanmu sendiri tanpa melihat.`);
  } else if (act === "reset") {
    const d = findDrill(id); const ed = $("ed-" + id); ed.value = d.start || ""; delete state.drafts[id]; save("drafts", state.drafts);
  } else if (act === "choice") {
    const d = findDrill(id), i = Number(b.dataset.i);
    b.parentElement.querySelectorAll(".opt").forEach(o => o.classList.remove("right", "wrong"));
    if (i === d.answer) { b.classList.add("right"); fbSet(id, "good", `<b>Benar.</b> ${d.why}`); markDone(id); }
    else { b.classList.add("wrong"); bumpTry(id); fbSet(id, "bad", `<b>Belum tepat.</b> ${state.tries[id] >= 2 ? d.why : d.hint}`); }
  } else if (act === "explain") {
    const d = findDrill(id), text = ($("note-" + id).value || "").trim();
    if (text.split(/\s+/).length < 8) { fbSet(id, "bad", "Tulis jawabanmu dulu, minimal satu atau dua kalimat. Membandingkan setelah menulis jauh lebih bermanfaat daripada langsung membaca contoh."); return; }
    fbSet(id, "info", `<b>Jawaban contoh:</b><br>${d.model}<br><br>Bandingkan: apa yang sudah kamu sebut, apa yang terlewat? Perbaiki jawabanmu di kotak di atas.`);
    markDone(id);
  }
});
document.addEventListener("keydown", (e) => {
  const t = e.target;
  if (!t.matches || !t.matches("textarea.ed")) return;
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    e.preventDefault();
    const k = t.dataset.run, d = findDrill(k);
    if (t.dataset.contoh) runExample(k);
    else if (isPy(k, d)) runPyInto(k, t.value, d && d.setup || "");
    else runInto(k, t.value, d && d.setup || "");
  }
  else tombolEditor(e);
});
document.addEventListener("change", (e) => { // soal "pasangkan": satu pilihan per baris
  const id = e.target.dataset && e.target.dataset.pasang;
  if (!id) return;
  const j = [...(state.jawab[id] || [])];
  j[Number(e.target.dataset.r)] = e.target.value === "" ? null : Number(e.target.value);
  state.jawab[id] = j; save("jawab", state.jawab); hitungTerjawab();
});
document.addEventListener("input", (e) => {
  if (e.target.dataset && "saring" in e.target.dataset) { saring(e.target.value); return; }
  const key = e.target.dataset && e.target.dataset.draft;
  if (!key) return;
  state.drafts[key] = e.target.value;
  clearTimeout(draftTimer); draftTimer = setTimeout(() => save("drafts", state.drafts), 400);
});
document.addEventListener("toggle", async (e) => {
  const d = e.target;
  if (!d.matches || !d.matches("details.tbl") || !d.open) return;
  const box = d.querySelector("[data-sample]");
  if (box.dataset.loaded) return;
  box.dataset.loaded = "1";
  box.innerHTML = '<p class="meta">Mengambil 5 baris contoh…</p>';
  const r = await engine.run(`select * from ${d.dataset.table} limit 5`);
  box.innerHTML = r.ok ? liveHtml(lastTable(r)) : errorHtml(r, "");
}, true);
$("mobsel").addEventListener("change", (e) => { location.hash = e.target.value; });

try {
  const r = await fetch(new URL("../content/daftar.json", import.meta.url));
  if (!r.ok) throw new Error(`daftar bab: HTTP ${r.status}`);
  lessons = await r.json();
} catch (e) {
  $("main").innerHTML = failHtml(e);
  throw e;
}
updateMeter();
// pindah halaman baru didengarkan setelah materinya ada; alamat yang berubah selama memuat tetap terbaca di bawah
window.addEventListener("hashchange", async () => { await show(location.hash.slice(1)); const h = document.querySelector("main h1"); if (h) h.focus({ preventScroll: true }); });
show(location.hash.slice(1));
