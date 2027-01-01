// Hitungan daftar bergulir: hanya baris di sekitar layar yang dihidupkan.

/** Baris yang disiapkan di atas dan di bawah layar. */
export const CADANGAN = 2;

/** Jeda sebelum daftar boleh berganti lagi, bila pergantian terakhir makan `lama` milidetik. */
export const jedaNapas = (lama: number) => (lama > 50 ? Math.min(300, lama / 2) : 0);

/** Baris pertama yang dihidupkan, dan baris pertama yang tidak lagi. */
export type Rentang = readonly [dari: number, sampai: number];

/** `atas`: jarak daftar dari tepi atas layar. `baris`: tinggi petak beserta celahnya. */
export function rentangTampak(
  atas: number,
  layar: number,
  baris: number,
  jumlahBaris: number,
): Rentang {
  const batasi = (n: number) => Math.min(jumlahBaris, Math.max(0, n));
  const dari = batasi(Math.floor(-atas / baris) - CADANGAN);
  const sampai = batasi(Math.ceil((layar - atas) / baris) + CADANGAN);
  return sampai > dari ? [dari, sampai] : [0, 0];
}
