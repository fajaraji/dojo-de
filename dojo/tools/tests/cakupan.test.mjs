import test from "node:test";
import assert from "node:assert/strict";
import { CAKUPAN } from "../../content/cakupan.js";
import { alamatButir, alamatCakupan, halamanCakupan } from "../../app/rujukan.js";
import { daftarOf } from "../../app/bagian.js";
import { LESSON_ORDER, loadLesson, loadLessons } from "../../content/index.js";

const lessons = await loadLessons(), daftar = daftarOf(lessons);
const butir = CAKUPAN.flatMap(D => D.kelompok.flatMap(k => k.butir));
// selama masih ada bab kerangka, kelengkapan dilaporkan sebagai pekerjaan yang belum selesai, bukan sebagai kerusakan
const kerangka = (await Promise.all(LESSON_ORDER.map(loadLesson))).filter(L => L.draft).length;
const nanti = { todo: kerangka ? `${kerangka} bab masih kerangka` : false };

test("jumlah butir sama dengan daftar resminya", () => {
  assert.deepEqual(CAKUPAN[0].kelompok.map(k => k.butir.length), [30, 29]);
  assert.equal(new Set(butir.map(b => b[0])).size, butir.length, "nomor butir dobel");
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
