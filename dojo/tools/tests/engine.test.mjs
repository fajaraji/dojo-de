// Batas waktu, tombol Hentikan, dan nyala ulang di app/engine.js dan app/py-engine.js, dengan worker tiruan.
import test from "node:test";
import assert from "node:assert/strict";
import { createEngine } from "../../app/engine.js";
import { createPyEngine } from "../../app/py-engine.js";

const wait = (ms) => new Promise(r => setTimeout(r, ms));
let started = 0;
// kode tiruan: "cepat" langsung selesai, "macet" tidak pernah selesai; setup "lama" butuh 500 ms
globalThis.Worker = class {
  constructor() { started += 1; this.alive = true; }
  terminate() { this.alive = false; }
  async postMessage(m) {
    const send = (x) => { if (this.alive) this.onmessage({ data: { id: m.id, ...x } }); };
    if (m.type !== "run") { await wait(1); send({ ok: true }); return; }
    if (m.setup) { await wait(m.setup === "lama" ? 500 : 1); send({ mulai: true }); }
    if ((m.sql || m.code) !== "macet") { await wait(1); send({ ok: true, stdout: "", results: [], ms: 1 }); }
  }
};

for (const [name, create] of [["SQL", createEngine], ["Python", createPyEngine]]) {
  const engine = () => create({ base: "", dbUrl: "", timeoutMs: 200, setupTimeoutMs: 5000, initTimeoutMs: 5000 });
  test(`${name}: waktu persiapan tidak dihitung ke batas waktu pembaca`, async () => {
    assert.equal((await engine().run("cepat", { setup: "lama" })).ok, true);
  });
  test(`${name}: kode yang macet sesudah persiapan dihentikan, lalu mesin bisa dipakai lagi`, async () => {
    const e = engine(), before = started;
    const r = await e.run("macet", { setup: "sebentar" });
    assert.equal(r.timedOut, true);
    assert.equal(started - before, 2);
    assert.equal((await e.run("cepat")).ok, true);
  });
  test(`${name}: batas waktu bisa diatur per panggilan dan disebut di pesannya`, async () => {
    const t0 = Date.now();
    const r = await engine().run("macet", { limitMs: 1000 });
    assert.match(r.error.message, /lebih dari 1 detik/);
    assert.ok(Date.now() - t0 < 3000, "tanpa persiapan, batasnya batas pembaca, bukan batas persiapan");
  });
  test(`${name}: Hentikan mengakhiri kode yang sedang berjalan`, async () => {
    const e = create({ base: "", dbUrl: "", timeoutMs: 60000 });
    const job = e.run("macet");
    while (!e.isRunning()) await wait(5);
    e.cancel();
    const r = await job;
    assert.equal(r.stopped, true);
    assert.equal(e.isRunning(), false);
    assert.equal((await e.run("cepat")).ok, true);
  });
}
