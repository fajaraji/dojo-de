import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { DAFTAR, RUJUKAN, daftarText, rujukanText } from "../build-daftar.mjs";

const isi = (alamat) => fs.readFileSync(alamat, "utf8").replace(/\r\n/g, "\n");

test("content/daftar.json sesuai dengan isi bab (kalau gagal: node dojo/tools/build-daftar.mjs)", async () => {
  assert.equal(isi(DAFTAR), await daftarText());
});

test("content/rujukan.json sesuai dengan isi bab (kalau gagal: node dojo/tools/build-daftar.mjs)", async () => {
  assert.equal(isi(RUJUKAN), await rujukanText());
});
