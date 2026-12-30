/** Siapa yang boleh membuka toko. Privat berarti perlu kata sandi. */
export interface AksesToko {
  privat: boolean;
  sandi: string;
}

export const SANDI_MAKSIMAL = 100;

const kunciAkses = (idUsaha: string) => `sajiola_akses_toko_v1:${idUsaha}`;
const kunciBuka = (idUsaha: string) => `sajiola_buka_toko_v1:${idUsaha}`;

export function bacaAkses(data: unknown): AksesToko {
  const d = (data ?? {}) as Record<string, unknown>;
  return {
    privat: d.privat === true,
    sandi:
      typeof d.sandi === "string"
        ? d.sandi.trim().slice(0, SANDI_MAKSIMAL)
        : "",
  };
}

/** Sandi kosong tidak pernah membuka toko yang privat. */
export const bolehMasuk = (akses: AksesToko, sandi: string) =>
  !akses.privat || (akses.sandi !== "" && sandi.trim() === akses.sandi);

// shortcut: kunci ini hanya tampilan di browser, sandinya tersimpan apa adanya.
// Wajib diperiksa di server sebelum toko dipakai pelanggan sungguhan.
export function muatAkses(idUsaha: string): AksesToko {
  try {
    return bacaAkses(
      JSON.parse(window.localStorage.getItem(kunciAkses(idUsaha)) ?? "null"),
    );
  } catch {
    return bacaAkses(null);
  }
}

/** Mengembalikan `false` bila penyimpanan browser penuh atau diblokir. */
export function simpanAkses(idUsaha: string, akses: AksesToko): boolean {
  try {
    window.localStorage.setItem(
      kunciAkses(idUsaha),
      JSON.stringify(bacaAkses(akses)),
    );
    return true;
  } catch {
    return false;
  }
}

/** Benar bila toko privat dan sandinya belum dimasukkan di tab ini. */
export function tokoTerkunci(idUsaha: string): boolean {
  let sandi = "";
  try {
    sandi = window.sessionStorage.getItem(kunciBuka(idUsaha)) ?? "";
  } catch {
    // Penyimpanan diblokir: sandi diminta lagi.
  }
  return !bolehMasuk(muatAkses(idUsaha), sandi);
}

/** Mengingat sandi yang benar selama tab terbuka. `false` bila sandinya salah. */
export function bukaToko(idUsaha: string, sandi: string): boolean {
  if (!bolehMasuk(muatAkses(idUsaha), sandi)) return false;
  try {
    window.sessionStorage.setItem(kunciBuka(idUsaha), sandi.trim());
  } catch {
    // Tidak tersimpan: toko tetap terbuka sampai halaman dimuat ulang.
  }
  return true;
}
