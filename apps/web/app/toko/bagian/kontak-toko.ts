/** Nomor untuk wa.me (62...), atau `null` bila bukan nomor yang masuk akal. */
export function nomorWa(teks: string): string | null {
  const angka = teks.replace(/\D/g, "");
  const nomor = angka.startsWith("0")
    ? `62${angka.slice(1)}`
    : angka.startsWith("8")
      ? `62${angka}`
      : angka;
  return /^[1-9]\d{8,14}$/.test(nomor) ? nomor : null;
}

/** Tautan `tel:`, atau `null` bila isinya bukan nomor. */
export function tautanTelepon(teks: string): string | null {
  const nomor = teks.replace(/[^\d+]/g, "");
  return /^\+?\d{5,15}$/.test(nomor) ? `tel:${nomor}` : null;
}

export const tautanEmail = (teks: string): string | null =>
  /^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(teks) ? `mailto:${teks}` : null;
