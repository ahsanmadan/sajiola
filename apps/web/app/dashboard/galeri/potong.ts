// Hitungan kotak potong. Semua nilai berupa bagian (0 sampai 1) dari gambar.
export interface Kotak {
  x: number;
  y: number;
  l: number;
  t: number;
}
export type Sudut = "kiri atas" | "kanan atas" | "kiri bawah" | "kanan bawah";

const KECIL = 0.08;
const batasi = (n: number, min: number, maks: number) => Math.min(Math.max(n, min), maks);

/** Kotak terbesar di tengah. `bentuk` adalah lebar dibagi tinggi, atau `null` bila bebas. */
export function kotakAwal(rasioGambar: number, bentuk: number | null): Kotak {
  if (bentuk === null) return { x: 0, y: 0, l: 1, t: 1 };
  const l = Math.min(1, bentuk / rasioGambar);
  const t = Math.min(1, rasioGambar / bentuk);
  return { x: (1 - l) / 2, y: (1 - t) / 2, l, t };
}

export const geserKotak = (k: Kotak, dx: number, dy: number): Kotak => ({
  ...k,
  x: batasi(k.x + dx, 0, 1 - k.l),
  y: batasi(k.y + dy, 0, 1 - k.t),
});

/** Sudut di seberangnya tetap di tempat. */
export function tarikSudut(
  k: Kotak,
  sudut: Sudut,
  dx: number,
  dy: number,
  rasioGambar: number,
  bentuk: number | null,
): Kotak {
  const kiri = sudut.startsWith("kiri");
  const atas = sudut.endsWith("atas");
  const ruangL = kiri ? k.x + k.l : 1 - k.x;
  const ruangT = atas ? k.y + k.t : 1 - k.y;
  let l = batasi(k.l + (kiri ? -dx : dx), Math.min(KECIL, ruangL), ruangL);
  let t = batasi(k.t + (atas ? -dy : dy), Math.min(KECIL, ruangT), ruangT);
  if (bentuk !== null) {
    // Tinggi mengikuti lebar, lalu dikecilkan bersama bila melewati tepi.
    const perL = rasioGambar / bentuk;
    l = Math.min(l, ruangT / perL);
    t = l * perL;
  }
  return {
    x: kiri ? k.x + k.l - l : k.x,
    y: atas ? k.y + k.t - t : k.y,
    l,
    t,
  };
}
