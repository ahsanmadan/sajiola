// Kontrak data antara dashboard pemilik dan editor toko. Berkas ini sama persis
// di kedua sisi. Hanya editor toko yang menulis simpanannya.
import { ID_USAHA } from "./pengaturan-usaha";

export const kunciHalaman = (idUsaha: string) =>
  `sajiola_toko_halaman_v1:${idUsaha}`;

export interface RingkasanToko {
  /** Ada perubahan yang disimpan tetapi belum diterbitkan. */
  adaDraf: boolean;
  /** Waktu terbit terakhir (ISO), atau `null` bila belum pernah. */
  diterbitkan: string | null;
}

export function muatRingkasanToko(): RingkasanToko {
  try {
    const data = JSON.parse(
      window.localStorage.getItem(kunciHalaman(ID_USAHA)) ?? "null",
    ) as { draf?: unknown; diterbitkan?: unknown } | null;
    const waktu = data?.diterbitkan;
    return {
      adaDraf: Boolean(data?.draf),
      diterbitkan:
        typeof waktu === "string" && Number.isFinite(Date.parse(waktu))
          ? waktu
          : null,
    };
  } catch {
    return { adaDraf: false, diterbitkan: null };
  }
}
