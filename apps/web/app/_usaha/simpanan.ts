const terakhir = new Map<string, { teks: string | null; isi: unknown }>();

/**
 * Isi simpanan browser. Selama teksnya sama, objeknya dipakai ulang, karena satu
 * halaman membacanya beberapa kali. Jangan diubah di tempat, buat salinannya.
 */
export function bacaSimpanan(kunci: string): unknown {
  const teks = window.localStorage.getItem(kunci);
  const ada = terakhir.get(kunci);
  if (ada && ada.teks === teks) return ada.isi;
  const isi: unknown = JSON.parse(teks ?? "null");
  terakhir.set(kunci, { teks, isi });
  return isi;
}

/** Entri yang sudah lolos tidak diperiksa lagi selama objeknya sama. */
export function sekaliSah<T extends object>(periksa: (nilai: unknown) => nilai is T) {
  const lolos = new WeakSet<object>();
  return (nilai: unknown): nilai is T => {
    if (typeof nilai !== "object" || nilai === null) return false;
    if (lolos.has(nilai)) return true;
    const sah = periksa(nilai);
    if (sah) lolos.add(nilai);
    return sah;
  };
}
