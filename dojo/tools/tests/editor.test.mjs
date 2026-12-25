import { test } from "node:test";
import assert from "node:assert/strict";
import { barisBaru } from "../../app/editor.js";

const enter = (isi, py) => barisBaru(isi, isi.length, py);

test("Enter mengikuti jorokan baris sebelumnya", () => {
  assert.equal(enter("select *", false), "\n");
  assert.equal(enter("select a,\n       b,", false), "\n       ");
  assert.equal(enter("for x in y:\n    print(x)", true), "\n    ");
});

test("di Python, baris yang berakhir titik dua menambah satu tingkat", () => {
  assert.equal(enter("for x in y:", true), "\n    ");
  assert.equal(enter("def f(x):  # catatan", true), "\n    ");
  assert.equal(enter("if a:\n    for b in c:", true), "\n        ");
  assert.equal(enter("kota = \"Jakarta:\"", true), "\n");
  assert.equal(enter("select 1:", false), "\n");
});

test("Enter di tengah teks hanya melihat baris tempat kursor berada", () => {
  const isi = "if a:\n    b = 1\nc = 2";
  assert.equal(barisBaru(isi, 5, true), "\n    ");
  assert.equal(barisBaru(isi, 0, true), "\n");
  assert.equal(barisBaru("\n    x", 0, true), "\n");
});
