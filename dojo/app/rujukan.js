// Halaman rujukan: semua bentuk perintah, semua istilah, dan daftar cakupan. Datanya dibuat tools/build-daftar.mjs.
import { esc } from "./tabel.js";
import { bentukHtml } from "./lesson.js";

const saring = (apa) => `<label class="saring">Cari ${apa} <input type="search" data-saring placeholder="ketik beberapa huruf"></label><p class="meta" data-jumlah aria-live="polite"></p>`;

/** rujukan.perintah: [{ id, bab, baris: [{ bentuk, arti }] }] */
export const halamanPerintah = (rujukan) => `<div class="eyebrow">Alat</div><h1 tabindex="-1">Semua perintah</h1>
<p class="lede">Bentuk umum setiap perintah yang diajarkan di kursus ini, menurut urutan bab. Klik judul babnya kalau ingin membaca penjelasan dan contohnya.</p>
${saring("perintah")}${rujukan.perintah.map(b => `<section data-kelompok><h2><a href="#${b.id}">${esc(b.bab)}</a></h2>${bentukHtml(b.baris)}</section>`).join("")}`;

/** rujukan.istilah: [{ term, def, id, bab }] sudah urut abjad */
export const halamanIstilah = (rujukan) => `<div class="eyebrow">Alat</div><h1 tabindex="-1">Semua istilah</h1>
<p class="lede">Arti setiap istilah yang pernah dijelaskan, menurut abjad. Tautannya menuju bab yang menjelaskan istilah itu.</p>
${saring("istilah")}<div class="tw"><table class="t istilah"><tr><th>Istilah</th><th>Arti</th><th>Bab</th></tr>${rujukan.istilah.map(t => `<tr data-baris><td><b>${esc(t.term)}</b></td><td>${t.def}</td><td><a href="#${t.id}">${esc(t.bab)}</a></td></tr>`).join("")}</table></div>`;

/** Alamat halaman sebuah rujukan cakupan: "id" (seluruh bab) atau "id#Judul halaman". null kalau tidak ada. */
export function alamatCakupan(ref, lessons) {
  const [id, ...sisa] = ref.split("#"), judul = sisa.join("#"), i = lessons.findIndex(L => L.id === id);
  if (i < 0) return null;
  if (!judul) return { href: `#${id}`, teks: `bab ${i + 1}`, title: lessons[i].title };
  const n = lessons[i].bagian.indexOf(judul) + 1;
  return n ? { href: `#${id}/${n}`, teks: `bab ${i + 1}, halaman ${n}`, title: judul } : null;
}

/** Semua alamat satu butir: yang ditulis di content/cakupan.js, lalu halaman yang menandai butir itu lewat `cakup`. */
export const alamatButir = ([no, , ...ref], lessons) => [...ref.map(r => alamatCakupan(r, lessons)).filter(Boolean),
  ...lessons.flatMap((L, i) => ((L.cakup || {})[no] || []).map(n => ({ href: `#${L.id}/${n}`, teks: `bab ${i + 1}, halaman ${n}`, title: L.bagian[n - 1] })))];

const belumLengkap = (daftar, lessons) => {
  const semua = daftar.flatMap(D => D.kelompok.flatMap(k => k.butir)), ada = semua.filter(b => alamatButir(b, lessons).length).length;
  return ada < semua.length ? `<p class="prose">Saat ini ${ada} dari ${semua.length} butir sudah dicocokkan dengan halamannya. Sisanya menyusul.</p>` : "";
};

export const halamanCakupan = (daftar, lessons) => `<div class="eyebrow">Alat</div><h1 tabindex="-1">Daftar cakupan</h1>
<p class="lede">Setiap butir dari daftar resmi, dan halaman yang membahasnya. Pakai halaman ini untuk memeriksa bagian mana yang belum kamu pelajari sebelum ujian atau wawancara.</p>
${belumLengkap(daftar, lessons)}${daftar.map(D => `<h2>${D.judul}</h2><p class="prose">${D.ket}</p>${D.kelompok.map(k => `<details class="tbl cakup"${D.buka ? " open" : ""}><summary>${k.nama}</summary><div class="tw"><table class="t"><tr><th>Yang harus dikuasai</th><th>Dibahas di</th></tr>${k.butir.map(b => {
  const t = alamatButir(b, lessons);
  return `<tr><td>${b[1]}</td><td>${t.length ? t.map(a => `<a href="${a.href}" title="${esc(a.title)}">${a.teks}</a>`).join("; ") : "Menyusul"}</td></tr>`;
}).join("")}</table></div></details>`).join("")}`).join("")}`;
