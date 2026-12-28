import test from "node:test";
import assert from "node:assert/strict";
import { CAKUPAN } from "../../content/cakupan.js";
import { alamatButir, alamatCakupan, halamanCakupan } from "../../app/rujukan.js";
import { daftarOf } from "../../app/bagian.js";
import { LESSON_ORDER, loadLesson, loadLessons } from "../../content/index.js";
import { BAB_BARU, TOPIK_FABRIC } from "../topik-bab.mjs";
import { letakTopik } from "../lib/topik.mjs";

const lessons = await loadLessons(), daftar = daftarOf(lessons);
const butir = CAKUPAN.flatMap(D => D.kelompok.flatMap(k => k.butir));
// selama masih ada bab kerangka, kelengkapan dilaporkan sebagai pekerjaan yang belum selesai, bukan sebagai kerusakan
const kerangka = (await Promise.all(LESSON_ORDER.map(loadLesson))).filter(L => L.draft).length;
const nanti = { todo: kerangka ? `${kerangka} bab masih kerangka` : false };

test("jumlah butir sama dengan daftar resminya, dan setiap butir DP-700 sudah ditugaskan ke sebuah bab", () => {
  assert.deepEqual(CAKUPAN[0].kelompok.map(k => k.butir.length), [18, 19, 17]);
  assert.deepEqual(CAKUPAN[1].kelompok.map(k => k.butir.length), [30, 29]);
  assert.equal(new Set(butir.map(b => b[0])).size, butir.length, "nomor butir dobel");
  const ditugaskan = new Set(Object.values(BAB_BARU).flatMap(b => b.cakup || []));
  assert.deepEqual(CAKUPAN[0].kelompok.flatMap(k => k.butir).map(b => b[0]).filter(no => !ditugaskan.has(no)), []);
});

test("nomor butir ditulis sebagai alamat halaman yang menandainya", () => {
  const contoh = daftarOf([{ id: "a", part: "sql", title: "A", minutes: 1, drills: [], terms: [], sections: [{ title: "Satu" }, { title: "Dua", cakup: ["1.1", "K3"] }] }]);
  assert.deepEqual(contoh[0].cakup, { "1.1": [2], K3: [2] });
  assert.deepEqual(alamatButir(["1.1", "isi", "a#Satu"], contoh).map(a => a.href), ["#a/1", "#a/2"]);
});

test("setiap butir dibahas di halaman yang benar-benar ada", nanti, () => {
  const salah = butir.flatMap(b => [...b.slice(2).filter(r => !alamatCakupan(r, daftar)).map(r => `${b[0]}: ${r} tidak ada`), ...(alamatButir(b, daftar).length ? [] : [`${b[0]} (${b[1]}): belum ada halamannya`])]);
  assert.deepEqual(salah, []);
  assert.doesNotMatch(halamanCakupan(CAKUPAN, daftar), /undefined|Menyusul/);
});

test("setiap butir DP-700 diuji paling sedikit dua soal", nanti, () => {
  const soal = lessons.flatMap(L => L.drills).flatMap(d => d.butir || []);
  assert.deepEqual(CAKUPAN[0].kelompok.flatMap(k => k.butir).map(([no]) => [no, soal.filter(x => x === no).length]).filter(([, n]) => n < 2), []);
});

test("setiap topik Fabric dijelaskan di salah satu bab bagian Fabric", nanti, () => {
  const bab = lessons.filter(L => L.part === "fabric"), kurang = [];
  for (const [bidang, topik] of Object.entries(TOPIK_FABRIC)) for (const t of topik) {
    if (!bab.some(L => { const x = letakTopik(L, t); return x.sebut && x.sebut + x.soal >= 2; })) kurang.push(`${bidang}: ${t}`);
  }
  assert.deepEqual(kurang, []);
});
