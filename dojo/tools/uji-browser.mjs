// Uji tampilan di browser sungguhan: buka situs, lalu di konsol jalankan
//   const u = await import(new URL("tools/uji-browser.mjs", document.baseURI)); u.mulai(["sql-05", "py-02"]);
// Setiap bagian dibuka satu per satu. Yang diperiksa: isi yang bolong, halaman yang melebar melewati layar, tombol peraga, cek pemahaman,
// dan setiap contoh dijalankan lalu dicocokkan dengan rekamannya. Perkembangannya ada di window.__uji.
const tidur = (ms) => new Promise(r => setTimeout(r, ms));
const sampai = async (f, ms = 90000) => { const t = Date.now(); while (Date.now() - t < ms) { if (f()) return true; await tidur(60); } return false; };
const sel = (box) => [...box.querySelectorAll("tbody tr, table tr")].map(tr => [...tr.querySelectorAll("td")].map(td => td.textContent)).filter(r => r.length);
const pre = (box) => [...box.querySelectorAll("pre")].map(p => p.textContent.trim()).join("\n");

async function buka(id, n) {
  location.hash = `${id}/${n}`;
  return sampai(() => document.querySelector("main h1") && document.querySelector("main").dataset.uji !== `${id}/${n}` && document.title && location.hash === `#${id}/${n}`, 5000);
}

async function halaman(id, n, snaps, lebar) {
  const main = document.getElementById("main"), masalah = [];
  main.innerHTML = ""; await buka(id, n); await sampai(() => main.querySelector("h1")); await tidur(80);
  const catat = (x) => masalah.push(`${id}/${n}: ${x}`);
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth) catat(`halaman melebar ${document.documentElement.scrollWidth} px`);
  if (lebar) return masalah;
  const luar = main.cloneNode(true); luar.querySelectorAll("pre, code, textarea, table").forEach(x => x.remove());
  if (/undefined|\[object Object\]|NaN%/.test(luar.textContent)) catat("ada teks undefined / [object Object]");
  for (const box of main.querySelectorAll(".peraga:not(.banding)")) {
    const maju = box.querySelector('[data-d="1"]'); let k = 0;
    while (maju && !maju.disabled && k++ < 12) maju.click();
    if (box.querySelectorAll(".peraga-l:not([hidden])").length !== 1) catat("peraga menampilkan lebih dari satu langkah");
  }
  for (const box of main.querySelectorAll(".banding")) for (const b of box.querySelectorAll('[data-act="banding"]')) {
    b.click();
    if (box.querySelectorAll(".banding-l:not([hidden])").length !== 1) catat("pembanding menampilkan lebih dari satu panel");
  }
  const cek = main.querySelectorAll('[data-act="cek"]');
  if (cek.length) {
    cek.forEach(b => b.click());
    if (main.querySelectorAll('[data-act="cek"].right, [data-act="cek"].wrong').length !== 1) catat("cek tidak menandai pilihan");
  }
  for (const b of main.querySelectorAll('[data-act="ex"]')) {
    const key = b.dataset.key, out = document.getElementById("out-" + key), fb = document.getElementById("fb-" + key);
    const lama = { sel: sel(out), pre: pre(out), fb: fb.textContent };
    b.click();
    if (!await sampai(() => fb.textContent && !/Menjalankan/.test(fb.textContent))) { catat(`contoh ${key} tidak selesai`); continue; }
    const baru = { sel: sel(out), pre: pre(out), fb: fb.textContent };
    window.__uji.contoh++;
    const gagal = !/Selesai dalam/.test(baru.fb), sengaja = !!(snaps[key] && snaps[key].galat);
    if (gagal !== sengaja) catat(`contoh ${key} ${gagal ? "gagal: " + baru.fb.slice(0, 160) : "seharusnya gagal, tetapi berhasil"}`);
    else if (sengaja && snaps[key].galat.code && !baru.fb.includes(snaps[key].galat.code)) catat(`contoh ${key} gagal dengan kode lain: ${baru.fb.slice(0, 120)}`);
    else if (!gagal && lama.sel.length && JSON.stringify(lama.sel) !== JSON.stringify(baru.sel.slice(0, lama.sel.length))) catat(`contoh ${key} berbeda dari rekaman: ${JSON.stringify(lama.sel[0])} vs ${JSON.stringify(baru.sel[0])}`);
    else if (!gagal && lama.pre && lama.pre !== baru.pre) catat(`contoh ${key} mencetak hal lain: ${lama.pre.slice(0, 80)} vs ${baru.pre.slice(0, 80)}`);
  }
  return masalah;
}

export async function mulai(ids, { lebar = false } = {}) {
  const daftar = await (await fetch(new URL("../content/daftar.json", import.meta.url))).json();
  window.__uji = { selesai: false, halaman: 0, contoh: 0, masalah: [] };
  for (const L of daftar.filter(x => !ids || ids.includes(x.id))) {
    const snaps = await (await fetch(new URL(`../content/hasil/${L.id}.json`, import.meta.url))).json();
    for (let n = 1; n <= L.bagian.length; n++) {
      try { window.__uji.masalah.push(...await halaman(L.id, n, snaps, lebar)); }
      catch (e) { window.__uji.masalah.push(`${L.id}/${n}: ${e.message}`); }
      window.__uji.halaman++;
    }
  }
  window.__uji.selesai = true;
  return window.__uji;
}
