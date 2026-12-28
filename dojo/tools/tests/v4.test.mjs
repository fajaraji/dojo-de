import test from "node:test";
import assert from "node:assert/strict";
import { checkKlik, kunciKlik } from "../../app/drills.js";
import { bentukHtml, klikHtml } from "../../app/lesson.js";
import { groupsOf, PART } from "../../app/bagian.js";
import { alamatCakupan, halamanIstilah, halamanPerintah } from "../../app/rujukan.js";
import { letakTopik, periksaTopik, topikLama } from "../lib/topik.mjs";
import { BAB_BARU, ID_BARU } from "../topik-bab.mjs";
import { LESSON_ORDER, loadLesson, loadLessons } from "../../content/index.js";

const SOAL = {
  choice: { id: "a", kind: "choice", options: ["x", "y"], answer: 1, prompt: "p", why: "w" },
  multi: { id: "b", kind: "multi", options: ["a", "b", "c", "d"], answer: [0, 2], prompt: "p", why: "w" },
  yesno: { id: "c", kind: "yesno", statements: ["s1", "s2"], answer: [true, false], prompt: "p", why: "w" },
  order: { id: "d", kind: "order", options: ["satu", "dua", "tiga", "empat"], answer: [2, 0, 1], prompt: "p", why: "w" },
  match: { id: "e", kind: "match", rows: ["r1", "r2"], choices: ["k<b>1</b>", "k2", "k3"], answer: [2, 0], prompt: "p", why: "w" },
};

test("soal klik: jawaban benar diterima, jawaban salah dan kosong ditolak dengan alasan", () => {
  for (const d of Object.values(SOAL)) {
    const r = checkKlik(d, d.answer);
    assert.equal(r.ok, true, d.kind); assert.equal(r.benar, r.dari, d.kind);
    const kosong = checkKlik(d, undefined);
    assert.equal(kosong.ok, false, d.kind); assert.equal(kosong.benar, 0, d.kind); assert.ok(kosong.reason.length > 10, d.kind);
  }
  assert.equal(checkKlik(SOAL.multi, [2, 0]).ok, true, "urutan pilihan tidak dinilai");
  assert.equal(checkKlik(SOAL.order, [0, 2, 1]).ok, false, "urutan langkah dinilai");
  assert.match(checkKlik(SOAL.order, [2, 1, 0]).reason, /Langkah ke-2/);
});

test("soal klik: nilai sebagian per baris, dan memilih semuanya tidak menguntungkan", () => {
  assert.deepEqual([checkKlik(SOAL.yesno, [true, true]).benar, checkKlik(SOAL.match, [2, 1]).benar, checkKlik(SOAL.multi, [0, 1]).benar], [1, 1, 1]);
  assert.equal(checkKlik(SOAL.multi, [0, 1, 2, 3]).benar, 0);
  assert.equal(checkKlik(SOAL.yesno, [true]).reason, "Masih ada 1 baris yang belum kamu jawab.");
});

test("tampilan soal klik: pilihan tertandai, dan setelah dinilai yang benar dan salah terlihat", () => {
  for (const d of Object.values(SOAL)) assert.doesNotMatch(klikHtml(d, undefined), /aria-pressed="true"|right|wrong/, d.kind);
  assert.equal(klikHtml(SOAL.multi, [0, 1]).split('aria-pressed="true"').length - 1, 2);
  assert.match(klikHtml(SOAL.order, [2, 0]), /<span class="no">2<\/span><span>satu/);
  assert.match(klikHtml(SOAL.match, [2, null]), /<option value="2" selected>k3/);
  assert.match(klikHtml(SOAL.match, []), />k1</, "tag HTML tidak boleh tampil di pilihan");
  assert.match(kunciKlik(SOAL.order), /<ol><li>tiga<\/li><li>satu<\/li><li>dua<\/li><\/ol>/);
  assert.match(kunciKlik(SOAL.yesno), /<b>Ya<\/b>: s1.*<b>Tidak<\/b>: s2/);
});

test("tabel bentuk umum perintah aman dari HTML dan punya judul kelompok", () => {
  const h = bentukHtml([{ kelompok: "Mengubah", bentuk: "UPDATE t SET a = 1 WHERE b < 2", arti: "Mengganti nilai." }, { bentuk: "DELETE FROM t", arti: "Menghapus." }]);
  assert.match(h, /colspan="2">Mengubah/); assert.match(h, /b &lt; 2/); assert.equal(h.split("<tr").length - 1, 4);
});

test("halaman rujukan bisa disaring dan menuju bab yang benar", () => {
  assert.match(halamanPerintah({ perintah: [{ id: "sql-01", bab: "Bab A", baris: [{ bentuk: "SELECT 1", arti: "x" }] }] }), /href="#sql-01"[\s\S]*SELECT 1/);
  assert.match(halamanIstilah({ istilah: [{ term: "grain", def: "arti", id: "sql-01", bab: "Bab A" }] }), /data-saring[\s\S]*data-baris[\s\S]*grain/);
  const daftar = [{ id: "sql-01", title: "A", bagian: ["Satu?", "Dua?"] }];
  assert.deepEqual(alamatCakupan("sql-01#Dua?", daftar), { href: "#sql-01/2", teks: "bab 1, halaman 2", title: "Dua?" });
  assert.equal(alamatCakupan("sql-01#Tiga?", daftar), null);
  assert.equal(alamatCakupan("sql-99", daftar), null);
});

test("setiap bab baru punya tempat di menu dan nama kelompok", async () => {
  for (const id of ID_BARU) { assert.ok(LESSON_ORDER.includes(id), id); assert.ok(PART[BAB_BARU[id].part], id); }
  assert.equal(new Set(LESSON_ORDER).size, LESSON_ORDER.length);
  const nama = groupsOf(await Promise.all(LESSON_ORDER.map(loadLesson))).map(g => g.name);
  assert.deepEqual(nama, [...new Set(Object.values(PART))], "satu kelompok tidak boleh terpecah dua di menu");
});

test("penjaga topik menemukan topik yang hilang dan yang hanya disebut sekali", () => {
  const L = { id: "sql-16", sections: [{ title: "Satu", isi: ["<p>LATERAL dipakai di sini. LATERAL lagi. <code>x ~* 'a'</code></p>", { sql: "select distinct on (a) a from t" }] }], drills: [] };
  assert.deepEqual(letakTopik(L, "lateral").halaman, [{ no: 1, n: 2 }]);
  const semua = periksaTopik(L), m = semua.filter(x => x.startsWith("topik wajib")).join("\n");
  assert.match(m, /"QUALIFY" belum dibahas/); assert.match(m, /"DISTINCT ON" hanya disebut sekali \(halaman 1\)/); assert.doesNotMatch(m, /"LATERAL"/);
  // sql-16 sudah terbit, jadi bab contoh yang hampir kosong ini juga dilaporkan kehilangan perintah yang pernah diajarkan
  assert.ok(semua.includes('perintah "LATERAL" pernah diajarkan di bab ini, sekarang hilang'));
});

const kerangka = (await Promise.all(LESSON_ORDER.map(loadLesson))).filter(L => L.draft).length;
test("tidak ada topik yang hilang dari bab yang sudah tampil", { todo: kerangka ? `${kerangka} bab masih kerangka` : false }, async () => {
  const lessons = await loadLessons(), hilang = lessons.flatMap(L => periksaTopik(L).map(m => `${L.id}: ${m}`));
  assert.deepEqual(hilang, []);
  for (const id of Object.keys(topikLama())) assert.ok(lessons.some(L => L.id === id), `bab ${id} hilang`);
});

test("halaman memuat ulang sendiri kalau berkas aplikasi datang setengah lama setengah baru", async () => {
  const { readFile } = await import("node:fs/promises"), baca = (p) => readFile(new URL("../../" + p, import.meta.url), "utf8");
  const index = await baca("index.html"), awal = index.indexOf('src="app/awal.js"'), utama = index.indexOf('src="app/main.js"');
  assert.ok(awal > 0 && awal < utama, "awal.js harus dimuat sebelum main.js");
  assert.match(await baca("app/main.js"), /document\.documentElement\.dataset\.jalan = /, "main.js harus memberi tanda bahwa aplikasi sudah berjalan");
});

test("tautan ke bab lain: nomornya mengikuti menu, dan bab yang belum tampil tidak menjadi tautan mati", async () => {
  const { nomorBab } = await import("../../app/bagian.js"), { LESSON_ORDER } = await import("../../content/index.js");
  const ids = ["sql-01", "sql-05"];
  assert.equal(nomorBab('<a href="#sql-05">bab 99</a>, <a href="#sql-05/3">bab 99</a>', ids), '<a href="#sql-05">bab 2</a>, <a href="#sql-05/3">bab 2</a>');
  assert.equal(nomorBab('lihat <a href="#sql-17">bab tentang tabel sementara</a> dan <a href="#kamus">kamus</a>', ids), 'lihat bab tentang tabel sementara dan <a href="#kamus">kamus</a>');
  const semua = (x) => typeof x === "string" ? [x] : Array.isArray(x) ? x.flatMap(semua) : x && typeof x === "object" ? Object.values(x).flatMap(semua) : [];
  const { loadLessons } = await import("../../content/index.js"), lessons = await loadLessons(), byId = new Map(lessons.map(L => [L.id, L])), salah = [];
  for (const L of lessons) for (const t of semua(L)) for (const [, id, hal] of t.matchAll(/<a href="#((?:sql|model|capstone|tools|py|pipe|cloud|adv|bi|kerja|career)-\w+)(?:\/(\d+))?"/g)) {
    if (!LESSON_ORDER.includes(id)) salah.push(`${L.id}: bab ${id} tidak ada`);
    else if (hal && byId.has(id) && +hal > byId.get(id).sections.length + 2) salah.push(`${L.id}: ${id} tidak punya halaman ${hal}`);
  }
  assert.deepEqual(salah, []);
});
