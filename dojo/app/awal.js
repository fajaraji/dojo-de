// Dimuat sebelum app/main.js. Tepat saat situs berganti versi, peramban bisa mendapat sebagian berkas lama dan
// sebagian berkas baru, sehingga main.js gagal dimuat dan halaman berhenti di "Memuat halaman…".
// Kalau itu terjadi, halaman dimuat ulang sendiri (paling banyak dua kali), lalu pembaca diberi tahu.
(() => {
  const KUNCI = "dojo2:muat-ulang", JEDA = 4000;
  let sudah = false;
  const pesan = (teks) => { const m = document.getElementById("main"); if (m) m.innerHTML = `<p class="loading">${teks}</p>`; };
  const gagal = (e) => {
    if (e.target instanceof Element && e.target.tagName !== "SCRIPT") return; // huruf atau gambar yang gagal diunduh bukan masalah
    if (sudah || document.documentElement.dataset.jalan) return; // sekali saja, dan bukan untuk error sesudah aplikasi berjalan
    sudah = true;
    let coba = [];
    try { coba = JSON.parse(sessionStorage.getItem(KUNCI) || "[]").filter(t => Date.now() - t < 60000); } catch {}
    if (coba.length < 2) {
      try { sessionStorage.setItem(KUNCI, JSON.stringify([...coba, Date.now()])); } catch {}
      pesan("Situs sedang berganti versi. Halaman ini dimuat ulang sendiri dalam beberapa detik…");
      setTimeout(() => location.reload(), JEDA);
    } else pesan("Halaman gagal dimuat. Periksa koneksi internetmu, lalu tekan Ctrl + F5. Kemajuan belajarmu tetap tersimpan di peramban ini.");
  };
  // capture: berkas yang gagal diunduh memberi tahu di elemen <script>, bukan di window
  window.addEventListener("error", gagal, true);
})();
