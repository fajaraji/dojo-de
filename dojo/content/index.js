// Urutan bab dan prasyarat. Bentuk setiap bab dijelaskan di dojo/content/_template.js (T04).
// Bab yang masih kerangka punya `draft: true`: tidak tampil di situs, tetapi daftar `introduces` dan `terms`-nya
// tetap dibaca pemeriksa materi, supaya urutan materi bisa diperiksa walau bab sebelumnya belum selesai ditulis.
export const LESSON_ORDER = [
  // Bagian 1: SQL dan modeling
  "sql-01", "sql-02", "sql-03", "sql-04", "sql-21", "sql-05", "sql-06", "model-01", "model-02",
  "sql-07", "sql-08", "sql-09", "sql-10", "sql-11", "sql-12", "sql-20", "model-03", "sql-13", "sql-14",
  "model-04", "model-05", "model-06", "model-07", "capstone-a",
  // Bagian 2: SQL dan modeling lanjutan
  "sql-15", "sql-16", "sql-17", "sql-18", "sql-19", "model-08", "model-09", "model-10",
  // Bagian 3: alat kerja
  "tools-01", "tools-02", "tools-03", "tools-04", "tools-05",
  // Bagian 4: Python
  "py-01", "py-02", "py-03", "py-04", "py-05", "py-06", "py-12", "py-07", "py-08", "py-09", "py-10", "py-11",
  // Bagian 5: pipeline
  "pipe-01", "pipe-02", "pipe-03", "pipe-04", "pipe-05", "pipe-06", "pipe-07", "pipe-08", "pipe-09",
  // Bagian 6: cloud dan big data
  "cloud-01", "cloud-02", "cloud-03", "cloud-04", "adv-01", "adv-07", "cloud-07", "cloud-05", "cloud-06", "cloud-08", "cloud-11", "cloud-09", "cloud-10",
  // Bagian 7: topik lanjutan
  "adv-02", "adv-03", "adv-04", "adv-05", "adv-06",
  // Bagian 8: Microsoft Fabric lengkap (DP-700)
  "fabric-00", "fabric-01", "fabric-02", "fabric-03", "fabric-04", "fabric-05", "bi-01", "fabric-06", "fabric-07", "fabric-08", "fabric-09", "fabric-10",
  "fabric-11", "fabric-12", "fabric-13", "fabric-14", "fabric-15", "fabric-16", "fabric-17", "fabric-18", "fabric-19",
  // Bagian 9: cara kerja di tim
  "kerja-01", "kerja-02", "kerja-03", "kerja-04",
  // Bagian 10: karier
  "career-01", "career-02", "career-03",
];

// PREREQ[id] = bab terakhir yang boleh dipakai sebagai dasar. Kalau tidak ada, dasarnya bab sebelumnya.
export const PREREQ = {};

/** Satu bab lengkap beserta soalnya. */
export const loadLesson = (id) => import(`./${id}.js`).then(m => m.default);

/** Semua bab sekaligus. Dipakai pemeriksa; halaman memakai content/daftar.json lalu memuat satu bab saat dibuka. */
export async function loadLessons() {
  return (await Promise.all(LESSON_ORDER.map(loadLesson))).filter(L => !L.draft);
}
