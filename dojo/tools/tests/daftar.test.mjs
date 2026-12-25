import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { DAFTAR, daftarText } from "../build-daftar.mjs";

test("content/daftar.json sesuai dengan isi bab (kalau gagal: node dojo/tools/build-daftar.mjs)", async () => {
  assert.equal(fs.readFileSync(DAFTAR, "utf8").replace(/\r\n/g, "\n"), await daftarText());
});
