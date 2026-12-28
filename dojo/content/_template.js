// Templat bab v4. Aturan gaya: STYLE.md. Bentuk dan langkah menulis: AUTHORING.md. Contoh jadi: sql-05.js.
// Soal ditulis di content/soal/<id>.js, lalu id bab ditambahkan ke LESSON_ORDER di content/index.js.
// import { drills } from "./soal/sql-00.js";
const drills = [
  // jenis: choice | multi | yesno | order | match | sql | fix | number | explain | build | py | paste
  { id: "sql-00-01", kind: "choice", prompt: "Pertanyaan konsep?", options: ["A", "B"], answer: 1, why: "Alasan jawaban.", hint: "Petunjuk." },
  { id: "sql-00-02", kind: "sql", prompt: "Tulis query …", start: "select ", solution: "select city_name from app.cities", ordered: false, why: "Alasan.", hint: "Petunjuk." },
  { id: "sql-00-03", kind: "fix", prompt: "Query ini salah. Perbaiki.", start: "select …", solution: "select …", why: "Alasan.", hint: "Petunjuk." },
  { id: "sql-00-04", kind: "number", prompt: "Berapa …?", answerSql: "select count(*) from app.cities", why: "Alasan.", hint: "Petunjuk." },
  { id: "sql-00-05", kind: "explain", prompt: "Jelaskan dengan kalimatmu sendiri …", model: "Contoh jawaban.", hint: "Petunjuk." },
];

export default {
  id: "sql-00",                 // sama dengan nama berkas
  part: "sql",                  // sql | model | capstone | lanjut | tools | python | pipeline | cloud | advanced | fabric | kerja | career
  title: "Judul bab",
  topik: "SELECT, FROM",        // nama perintah atau konsep
  lead: "Pekerjaan apa yang bisa kamu selesaikan setelah bab ini.",
  minutes: 60,
  goals: ["Mengambil kolom tertentu dari sebuah tabel."],
  terms: [{ term: "istilah", def: "Arti istilah dalam satu kalimat." }],
  introduces: ["SELECT", "FROM"], // nama dari tools/lib/sql-features.mjs atau py-features.mjs
  sections: [
    {
      title: "Pertanyaan yang ingin dijawab?",
      isi: [
        "<p>Kejadian di TokoKita.</p>",
        { tabel: "select city_id, city_name from app.cities order by city_id limit 5", judul: "Lima kota pertama", kolom: ["Nomor", "Kota"] },
        { sql: "select city_name from app.cities limit 5", note: "Baris mana yang penting dan kenapa." },
      ],
      cek: { q: "Situasi baru?", opsi: [
        { t: "Kesalahan yang sering terjadi", kenapa: "Akibatnya apa." },
        { t: "Jawaban yang tepat", benar: true, kenapa: "Kenapa ini cocok." },
      ] },
      latihan: ["sql-00-01"],
    },
  ],
  perintah: [{ kelompok: "Mengambil kolom", bentuk: "SELECT kolom FROM tabel", arti: "Mengambil satu kolom dari semua baris." }],
  tsql: [{ pg: "LIMIT 5", tsql: "SELECT TOP 5 …", note: "Perbedaan perilaku, kalau ada." }],
  summary: ["Poin penting 1", "Poin penting 2"],
  drills,
};
