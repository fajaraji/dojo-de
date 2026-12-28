import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { nomorBab, repeatedOpenings, openingLabel, blocksOf, examplesOf, itemByKey, itemsOf, pagesOf, preparedOf, shuffled } from "../../app/bagian.js";
import { readable, resultHtml, smallTableHtml, toSnapshot } from "../../app/tabel.js";
import { highlight } from "../../app/sorot.js";
import { pgErrorHtml, pyErrorHtml, tracebackTail } from "../../app/galat.js";
import { explainPyError } from "../../app/hints.js";
import { lessonHtml } from "../../app/lesson.js";
import { homeHtml } from "../../app/beranda.js";
import { daftarOf } from "../../app/bagian.js";
import { checkChapterLinks, checkV3 } from "../lib/periksa-v3.mjs";
import { loadLessons } from "../../content/index.js";

const teks = (n) => `<p>${"Tim gudang menunggu daftar pesanan hari ini. ".repeat(n)}</p>`;
const contoh = () => ({
  id: "x-01", part: "sql", title: "Uji", topik: "COUNT", lead: "Pembuka.", minutes: 5, goals: ["bisa"], terms: [], introduces: ["COUNT()"], summary: ["ingat"], tsql: [],
  sections: [
    { title: "Satu?", isi: [teks(10), { tabel: "select 1" }, { langkah: [{ t: "<p>a</p>" }, { t: "<p>b</p>", tabel: "select 2" }] }],
      cek: { q: "q?", opsi: [{ t: "a", kenapa: "karena ini satu dua tiga" }, { t: "b", benar: true, kenapa: "karena itu satu dua tiga" }] } },
    { title: "Dua?", isi: [teks(10), { sql: "select count(*) from app.orders" }, { banding: [{ nama: "A", sql: "select 1", t: "<p>a</p>" }, { nama: "B", t: "<p>b</p>" }] }],
      cek: { q: "q2?", opsi: [{ t: "a", kenapa: "karena ini satu dua tiga" }, { t: "b", benar: true, kenapa: "karena itu satu dua tiga" }] }, latihan: ["x-01-01"] },
  ],
  drills: [{ id: "x-01-01", kind: "sql", prompt: "p", solution: "select count(*) from app.orders" }, { id: "x-01-02", kind: "choice", prompt: "p", options: ["a", "b"], answer: 0, why: "w", hint: "h" }],
});

test("blok: bentuk lama (html + examples) dan bentuk baru (isi) dibaca dengan cara yang sama", () => {
  assert.deepEqual(blocksOf({ html: "<p>a</p>", examples: [{ sql: "select 1" }] }), ["<p>a</p>", { sql: "select 1" }]);
  assert.equal(blocksOf(contoh().sections[0]).length, 3);
});

test("kunci hasil contoh: bagian-blok, dan bagian-blok-panel untuk peragaan dan pembanding", () => {
  const L = contoh();
  assert.deepEqual([...itemsOf(L)].map(x => x.key), ["0-1", "0-2-1", "1-1", "1-2-0"]);
  assert.equal(itemByKey(L, "1-2-0").block.nama, "A");
  assert.equal(itemByKey(L, "9-9"), null);
  assert.equal(examplesOf(L.sections[1]).length, 2);
});

test("halaman bab: soal di bagiannya, sisanya di Latihan campuran, lalu Rangkuman", () => {
  const p = pagesOf(contoh());
  assert.deepEqual(p.map(x => x.title), ["Satu?", "Dua?", "Latihan campuran", "Rangkuman"]);
  assert.deepEqual(p.map(x => x.drills.map(d => d.id)), [[], ["x-01-01"], ["x-01-02"], []]);
  assert.deepEqual(pagesOf({ ...contoh(), exam: { minutes: 90 } }).map(x => x.title), ["Satu?", "Dua?", "Mulai ujian", "Rangkuman"]);
});

test("urutan pilihan diacak, lengkap, dan selalu sama untuk soal yang sama", () => {
  for (const n of [1, 2, 3, 4, 5]) assert.deepEqual([...shuffled(n, "kunci" + n)].sort(), Array.from({ length: n }, (_, i) => i));
  assert.deepEqual(shuffled(4, "sql-05-01"), shuffled(4, "sql-05-01"));
  const first = new Set(Array.from({ length: 40 }, (_, i) => shuffled(4, "soal-" + i)[0]));
  assert.equal(first.size, 4, "setiap pilihan pernah tampil paling atas");
});

test("contoh menyebut tabel yang disiapkan halaman, sekali per halaman, tanpa membuka jawaban soal", () => {
  const L = contoh(), setup = "create schema latihan;\ncreate table latihan.catatan (id int);\ncreate role tim_cs;";
  assert.deepEqual(preparedOf({ sql: "select 1", setup }, L), { label: "<code>latihan.catatan</code>, role <code>tim_cs</code>", code: setup });
  assert.equal(preparedOf({ sql: "select 1" }, L), null);
  assert.equal(preparedOf({ tabel: "select 1", setup }, L), null, "tabel kecil di dalam teks bukan contoh kode");
  assert.equal(preparedOf({ lang: "py", code: "print(1)", setup: "x = 1", siap: "variabel <code>x</code>" }, L).label, "variabel <code>x</code>");
  assert.equal(preparedOf({ sql: "select 1", setup: setup + "\n".repeat(60) + "select 1;" }, L).code, "", "persiapan panjang cukup disebut namanya");
  const banyak = Array.from({ length: 7 }, (_, i) => `create view ${i < 5 ? "stg" : "dw"}.t${i} as select 1;`).join("\n");
  assert.equal(preparedOf({ sql: "select 1", setup: banyak }, L).label, "semua isi skema <code>stg</code>, <code>dw</code> dari langkah sebelumnya");
  L.sections[1].isi = [teks(10), { sql: "select 1", setup }, { sql: "select 2", setup }];
  const halaman = (x) => lessonHtml(x, { index: 0, total: 1, at: 2, state: { progress: {}, tries: {}, drafts: {}, baca: {} } });
  assert.equal(halaman(L).split("Sudah disiapkan").length - 1, 1);
  assert.match(halaman(L), /<details class="siap">/);
  L.drills[0].solution = "create table latihan.catatan (id int primary key);";
  assert.equal(preparedOf({ sql: "select 1", setup }, L).code, "");
  assert.match(halaman(L), /<p class="siap">Sudah disiapkan: /);
});

test("rujukan \"bab N\" harus berupa tautan ke bab yang ada, dan nomornya ditulis ulang menurut menu", () => {
  const order = ["sql-01", "model-01", "sql-02"], L = (html) => ({ sections: [{ isi: [html, { sql: "-- bab 9" }] }] });
  assert.deepEqual(checkChapterLinks(L('<p>Lihat <a href="#sql-02">bab 3</a>.</p>'), order), []);
  assert.match(checkChapterLinks(L("<p>Seperti di bab 2.</p>"), order)[0], /harus berupa tautan/);
  assert.match(checkChapterLinks(L('<p><a href="#sql-99">bab 2</a></p>'), order)[0], /bab itu tidak ada/);
  assert.equal(nomorBab('<a href="#sql-02">bab 2</a>, <a href="#model-01/4">Bab 9</a>, <a href="#kamus">bab 7</a>', order), '<a href="#sql-02">bab 3</a>, <a href="#model-01/4">Bab 2</a>, <a href="#kamus">bab 7</a>');
});

test("tautan ke satu halaman bab (#id/nomor) harus menunjuk halaman yang ada", () => {
  const order = ["sql-01", "tools-03"], halamanBab = { "tools-03": 9 }, L = (html) => ({ sections: [{ isi: [html] }] });
  assert.deepEqual(checkChapterLinks(L('<p><a href="#tools-03/4">bab 2</a></p>'), order, halamanBab), []);
  assert.match(checkChapterLinks(L('<p><a href="#tools-03/12">bab 2</a></p>'), order, halamanBab)[0], /halaman 12, padahal bab itu punya 9 halaman/);
});

test("contoh terminal diberi label sesuai tempat menjalankannya", () => {
  const L = contoh();
  L.sections[0].isi.push({ lang: "shell", code: "Get-ChildItem" }, { lang: "shell", linux: true, code: "ls -la" });
  const html = lessonHtml(L, { index: 0, total: 1, at: 1, state: { progress: {}, tries: {}, drafts: {}, baca: {} } });
  assert.match(html, /Terminal \(PowerShell\)[\s\S]*Get-ChildItem[\s\S]*Terminal Linux \(bash\)[\s\S]*ls<\/span> -la/);
});

test("angka database menjadi angka yang enak dibaca", () => {
  assert.equal(readable("15000.00"), "15.000");
  assert.equal(readable("1234500"), "1.234.500");
  assert.equal(readable("373537.50"), "373.537,5");
  assert.equal(readable("-27400"), "−27.400");
  assert.equal(readable("0.00"), "0");
  assert.equal(readable("2024-09-21"), "2024-09-21");
});

test("tabel kecil: nomor pesanan tanpa titik ribuan, baris disorot, NULL terlihat, kolom keterangan", () => {
  const snap = { k: ["order_id", "shipping_fee"], a: [1, 1], n: 2, r: [["104487", "12000.00"], ["104488", null]] };
  const h = smallTableHtml({ judul: "J", kolom: ["Nomor", "Ongkir"], sorot: [2], tambah: { judul: "Kenapa?", isi: ["a", "b"] } }, snap);
  assert.match(h, />104487</); assert.match(h, />12\.000</); assert.match(h, /<tr class="hi">.*104488/s); assert.match(h, /NULL/); assert.match(h, /Kenapa\?/);
  assert.equal(smallTableHtml({ judul: "J" }, undefined), "");
});

test("tabel hasil: jumlah baris dan pemotongan disebutkan", () => {
  const snap = toSnapshot({ columns: [{ name: "a", typeId: 23 }], rows: Array.from({ length: 20 }, (_, i) => [i]) }, 8);
  assert.equal(snap.n, 20); assert.equal(snap.r.length, 8);
  assert.match(resultHtml(snap), /20 baris, 8 pertama ditampilkan/);
  assert.match(resultHtml(null), /tidak mengembalikan tabel/);
});

test("pewarnaan kode tidak mengubah isi dan aman dari HTML", () => {
  const polos = (h) => h.replace(/<\/?span[^>]*>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  for (const [code, lang] of [["select '<b>' as x -- <i>\nfrom t where a <> 1", "sql"], ["print(f'{x}') # <a>\nfor i in range(3):\n    pass", "py"], ['docker run --name pg "a & b" # x', "sh"], ["a: <b>", ""]])
    assert.equal(polos(highlight(code, lang)), code);
  assert.match(highlight("select 1", "sql"), /class="hk">select</);
});

test("error yang disengaja menampilkan penjelasan dan pesan asli", () => {
  const h = pgErrorHtml({ error: { code: "42803", message: 'column "orders.order_id" must appear' } }, "select");
  assert.match(h, /42803/); assert.match(h, /&quot;orders\.order_id&quot;/);
  assert.match(pyErrorHtml({ error: { message: "KeyError: 'x'", traceback: "a\nb\nc\nd\nKeyError: 'x'" } }), /KeyError/);
});

test("pesan error Python hanya menunjuk kode pembaca, bukan isi mesin atau pustaka", () => {
  const mesin = `Traceback (most recent call last):
  File "/lib/python314.zip/_pyodide/_base.py", line 420, in run_async
    coroutine = eval(self.code, globals, locals)
`;
  assert.equal(tracebackTail({ traceback: `${mesin}  File "kodemu.py", line 2, in <module>\n    print(x[8])\n          ~^^^\nIndexError: list index out of range\n` }),
    'Traceback (most recent call last):\n  File "kodemu.py", line 2, in <module>\n    print(x[8])\n          ~^^^\nIndexError: list index out of range');
  assert.equal(tracebackTail({ traceback: `${mesin}  File "kodemu.py", line 3\n    print(1)\n    ^^^^^\nIndentationError: expected an indented block` }),
    '  File "kodemu.py", line 3\n    print(1)\n    ^^^^^\nIndentationError: expected an indented block');
  // error berantai dari pandas: hanya traceback terakhir, tanpa baris pustaka
  const berantai = `Traceback (most recent call last):\n  File "/lib/x/pandas/base.py", line 1, in get_loc\n    return 1\nKeyError: 'kota'\n\nThe above exception was the direct cause of the following exception:\n\n${mesin}  File "kodemu.py", line 3, in <module>\n  File "/lib/x/pandas/frame.py", line 9, in __getitem__\n    indexer = 1\nKeyError: 'kota'`;
  assert.equal(tracebackTail({ traceback: berantai }), `Traceback (most recent call last):\n  File "kodemu.py", line 3, in <module>\nKeyError: 'kota'`);
  assert.match(explainPyError({ message: "x", traceback: "Traceback\njson.decoder.JSONDecodeError: Expecting value" }).judul, /JSON/);
});

test("pemeriksa v3 meloloskan bab yang benar dan menunjuk setiap pelanggaran", () => {
  assert.deepEqual(checkV3(contoh()), []);
  const rusak = (ubah) => { const L = contoh(); ubah(L); return checkV3(L).join("\n"); };
  assert.match(rusak(L => { L.sections[0].isi[0] = "<p><b>Agregasi</b> adalah meringkas banyak baris.</p>" + teks(10); }), /dibuka dengan definisi/);
  assert.match(rusak(L => { delete L.sections[0].cek; }), /belum punya cek/);
  assert.match(rusak(L => { L.sections[0].cek.opsi[0].kenapa = "salah"; }), /harus punya penjelasan/);
  assert.match(rusak(L => { L.sections[0].cek.opsi[0].benar = true; }), /tepat satu pilihan benar/);
  assert.match(rusak(L => { L.sections[0].latihan = ["x-01-01"]; delete L.sections[1].latihan; }), /baru muncul di bagian sesudahnya/);
  assert.match(rusak(L => { L.sections[1].latihan.push("x-01-99"); }), /tidak ada/);
  assert.match(rusak(L => { L.introduces.push("SUM()"); }), /tidak diajarkan/);
  assert.match(rusak(L => { L.terms = [{ term: "grain", def: "d" }]; }), /tidak muncul di penjelasan/);
  assert.match(rusak(L => { L.sections[0].isi[0] += "<p>Mari kita mulai.</p>"; }), /kalimat kaku/);
  assert.match(rusak(L => { L.sections[0].isi.unshift({ sql: "select 1" }); }), /dibuka dengan teks/);
  assert.match(rusak(L => { delete L.lead; }), /belum punya lead/);
});

test("semua halaman semua bab bisa dibuat, tanpa isi yang bolong", async () => {
  const lessons = await loadLessons(), daftar = daftarOf(lessons);
  const state = { progress: {}, tries: {}, drafts: {}, exam: {}, baca: {}, posisi: null };
  const bolong = (h, di) => {
    const luar = h.replace(/<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>|<textarea[\s\S]*?<\/textarea>/g, "");
    const m = /.{0,40}(\bundefined\b|\[object Object\]|NaN%).{0,40}/.exec(luar);
    if (m) assert.fail(`${di}: ${m[0]}`);
    // setiap tag yang membungkus harus ditutup, supaya sisa halaman tidak ikut masuk ke dalamnya
    for (const tag of ["div", "p", "table", "details", "aside", "figure", "ul", "ol", "pre", "code", "button", "blockquote"]) {
      const buka = (h.match(new RegExp(`<${tag}[\\s>]`, "g")) || []).length, tutup = (h.match(new RegExp(`</${tag}>`, "g")) || []).length;
      assert.equal(buka, tutup, `${di}: <${tag}> dibuka ${buka} kali, ditutup ${tutup} kali`);
    }
  };
  for (const [i, L] of lessons.entries()) {
    const file = new URL(`../../content/hasil/${L.id}.json`, import.meta.url);
    const snaps = JSON.parse(fs.readFileSync(file, "utf8"));
    const n = pagesOf(L).length;
    for (const at of [...Array(n).keys()].map(x => x + 1).concat("semua"))
      bolong(lessonHtml(L, { index: i, total: lessons.length, prev: daftar[i - 1], next: daftar[i + 1], at, state, snaps }), `${L.id}/${at}`);
  }
  bolong(homeHtml(daftar, state), "halaman depan");
  bolong(homeHtml(daftar, { ...state, posisi: "sql-05/99" }), "halaman depan dengan posisi lama");
});

test("posisi terakhir di bab yang sudah dihapus: lanjut dari bab terjauh yang pernah dibuka", async () => {
  const daftar = daftarOf(await loadLessons());
  const baca = { "sql-01": { p: 2, selesai: [1, 2] }, "sql-03": { p: 4, selesai: [1] }, "bab-dihapus": { p: 5, selesai: [] } };
  const state = { posisi: "bab-dihapus/5", baca, progress: {} };
  assert.match(homeHtml(daftar, state), /href="#sql-03\/4"><span>Lanjutkan · Bab/);
  assert.match(homeHtml(daftar, { ...state, baca: { "bab-dihapus": baca["bab-dihapus"] } }), /Mulai dari bab 1/);
});

test("pembuka kode yang sama dengan contoh sebelumnya dilipat, contoh pertama tetap utuh", () => {
  const buka = "with papan as (\n  select order_id,\n         channel\n  from app.orders\n  where order_id < 100010\n  order by order_id\n)\n";
  const a = { sql: buka + "select * from papan;" }, b = { sql: buka + "select channel\nfrom papan;" };
  const c = { sql: buka.replace(/\)\n$/, "),\n") + "dua as (\n  select 1 as n\n)\nselect n from dua;" }, d = { sql: "select 1;" };
  const fold = repeatedOpenings({ sections: [{ isi: ["<p>x</p>", a, { banding: [{ nama: "A", ...b, t: "" }] }] }, { isi: [c, d] }] });
  assert.equal(fold.get(a), undefined);
  assert.equal(fold.get(c), 7);
  assert.equal(fold.size, 2);
  assert.equal(openingLabel(buka), "with papan as ( … )");
  assert.equal(openingLabel("with recursive pohon as (\n  select 1\n), jalur (a, b) as (\n  select 2\n)"), "with pohon, jalur as ( … )");
});
