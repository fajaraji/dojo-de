import { test } from "node:test";
import assert from "node:assert/strict";
import { titikPutus } from "../../app/tabel.js";

const sel = (isi) => `<table class="t"><tr><td><code>${isi}</code></td></tr></table>`;

test("kode di dalam tabel boleh pindah baris sesudah tanda sambung, bukan di tengah kata", () => {
  assert.equal(titikPutus(sel("app.order_items")), sel("app.<wbr>order_<wbr>items"));
  assert.equal(titikPutus(sel("C:\\Windows")), sel("C:\\<wbr>Windows"));
  assert.equal(titikPutus(sel("Requirements")), sel("Requirements"));
});

test("angka, tag, dan tempat putus yang sudah ada tidak diubah", () => {
  for (const isi of ["numeric(12,2)", "15.862", '<span class="hk">a</span>', "a &lt; b", "Scripts\\<wbr>Activate"]) assert.equal(titikPutus(sel(isi)), sel(isi));
});

test("kode di luar tabel tidak diubah", () => {
  const html = "<p><code>app.orders</code></p>";
  assert.equal(titikPutus(html + sel("a_b") + html), html + sel("a_<wbr>b") + html);
});
