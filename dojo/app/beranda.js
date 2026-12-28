// Halaman depan: cerita singkat, tombol lanjutkan, dan peta belajar.
import { groupsOf } from "./bagian.js";
import { esc } from "./tabel.js";

// Yang bisa dikerjakan setelah setiap bagian. Kuncinya `part` bab pertama di kelompok itu.
const HASIL = {
  sql: "Menjawab pertanyaan toko dengan SQL, menemukan angka yang salah, lalu menyusun gudang data yang bisa dipercaya bagian keuangan.",
  lanjut: "Menulis query untuk laporan yang rumit, menjaga data tetap benar saat banyak orang menulis bersamaan, mempercepat tabel besar, dan memilih bentuk gudang data.",
  tools: "Bekerja di terminal, menyimpan perubahan dengan Git, dan menyalakan database sendiri di laptop.",
  python: "Membaca berkas, membersihkan data kotor dengan pandas, dan menulis kode yang punya uji otomatis.",
  pipeline: "Membuat proses harian yang mengambil, mengolah, dan memuat data, aman diulang, dan memberi tahu saat gagal.",
  cloud: "Memahami penyimpanan dan komputasi di cloud, menulis PySpark, menangani data yang mengalir terus dengan Kafka, dan mengenal Azure, AWS, Databricks, Snowflake, serta BigQuery.",
  advanced: "Memilih database selain tabel, infrastruktur yang ditulis sebagai kode, keamanan data, rilis tanpa mengganggu yang sudah jalan, data untuk AI, dan laporan Power BI.",
  kerja: "Menjaga layanan data tetap hidup, menerjemahkan permintaan menjadi produk data, dan mematuhi aturan data pribadi di Inggris dan Indonesia.",
  career: "Menyelesaikan satu proyek utuh untuk portofolio, lalu menyiapkan CV dan wawancara.",
};

export function homeHtml(lessons, state) {
  const baca = state.baca || {};
  let [id, part] = (state.posisi || "").split("/"), at = lessons.findIndex(L => L.id === id);
  if (at < 0) { // bab yang terakhir dibuka bisa sudah dihapus dari kursus: lanjut dari bab terjauh yang pernah dibuka
    at = lessons.findLastIndex(L => baca[L.id]);
    part = at < 0 ? 1 : baca[lessons[at].id].p;
  }
  const here = at >= 0 ? lessons[at] : null;
  const pages = here ? here.bagian : [];
  const no = Math.min(pages.length, Math.max(1, Number(part) || 1)); // bab bisa berubah jumlah bagiannya setelah diperbarui
  const next = here
    ? `<a class="maju besar" href="#${here.id}/${no}"><span>Lanjutkan · Bab ${at + 1}, bagian ${no} dari ${pages.length}</span>${esc(pages[no - 1])} →</a>`
    : `<a class="maju besar" href="#${lessons[0].id}/1"><span>Mulai dari bab 1</span>${esc(lessons[0].title)} →</a>`;
  return `<h1 tabindex="-1">Hari pertamamu di TokoKita</h1>
<div class="prose">
<p class="lede">TokoKita adalah toko online fiktif, dan kamu <b>data engineer</b> barunya: orang yang mengambil data dari berbagai sistem, merapikannya, dan memastikan angkanya bisa dipercaya. Direktur ingin tahu omzet bulan ini, bagian keuangan punya angka yang berbeda, dan gudang menunggu daftar pesanan yang harus dikirim.</p>
<p>Kursus ini mengajarkan cara menjawab semua itu, dari query pertama sampai proses data yang jalan sendiri setiap malam. Database PostgreSQL dan Python-nya benar-benar jalan di halaman ini, jadi setiap contoh bisa kamu ubah dan jalankan. Tidak perlu tahu apa pun tentang database sebelumnya.</p>
</div>
${next}
<h2>Cara memakainya</h2>
<ul class="prose">
<li>Satu bab dipecah menjadi beberapa bagian pendek. Selesaikan satu bagian, coba soalnya, lalu istirahat kalau perlu. Halaman ini ingat posisi terakhirmu.</li>
<li>Kalau ada tabel kecil, hitung dulu dengan tangan sebelum melihat kodenya. Itu cara tercepat untuk tahu kamu sudah paham atau belum.</li>
<li>Kalau jawabanmu salah, baca penjelasannya. Tombol solusi terbuka setelah dua kali mencoba.</li>
<li>Progres disimpan di browser ini saja. Kalau pindah laptop atau membersihkan data browser, progresnya mulai dari nol.</li>
</ul>
<h2>Peta belajar</h2>
<ol class="peta">${groupsOf(lessons).map(g => {
    const total = g.items.reduce((n, x) => n + x.L.soal.length, 0);
    const done = g.items.reduce((n, x) => n + x.L.soal.filter(s => state.progress[s]).length, 0);
    const todo = g.items.find(x => x.L.soal.some(s => !state.progress[s])) || g.items[0];
    const [no, name] = g.name.split(" · ");
    return `<li><div class="peta-n">${esc(no)}</div><div class="peta-i"><a href="#${todo.L.id}"><b>${esc(name)}</b></a><p>${HASIL[g.part] || ""}</p>
<div class="peta-m"><div class="bar"><i style="width:${(100 * done / total).toFixed(1)}%"></i></div><span>${g.items.length} bab · ${done} dari ${total} latihan</span></div></div></li>`;
  }).join("")}</ol>`;
}
