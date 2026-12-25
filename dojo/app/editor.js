// Tombol di editor kode: Tab menjorok, Enter mengikuti jorokan baris sebelumnya, Esc lalu Tab keluar dari editor.

/** Teks yang disisipkan saat Enter ditekan di posisi `awal`. Di Python, baris yang berakhir titik dua menambah satu tingkat. */
export function barisBaru(isi, awal, py) {
  const baris = isi.slice(isi.lastIndexOf("\n", awal - 1) + 1, awal);
  const jorok = /^[ \t]*/.exec(baris)[0];
  return "\n" + jorok + (py && /:\s*(#.*)?$/.test(baris) ? "    " : "");
}

// insertText menjaga Ctrl+Z tetap bekerja; setRangeText hanya cadangan
const sisipkan = (t, teks) => { if (!document.execCommand("insertText", false, teks)) t.setRangeText(teks, t.selectionStart, t.selectionEnd, "end"); };

/** Dipanggil untuk setiap keydown di textarea.ed, kecuali Ctrl+Enter. */
export function tombolEditor(e) {
  const t = e.target, py = t.classList.contains("py"), keluar = t.dataset.keluar;
  delete t.dataset.keluar;
  if (e.isComposing) return;
  if (e.key === "Escape") t.dataset.keluar = "1";
  else if (e.key === "Tab" && !e.shiftKey && !keluar) { e.preventDefault(); sisipkan(t, py ? "    " : "  "); }
  else if (e.key === "Enter" && !e.shiftKey && !e.altKey) {
    const teks = barisBaru(t.value, t.selectionStart, py);
    if (teks !== "\n") { e.preventDefault(); sisipkan(t, teks); }
  }
}
