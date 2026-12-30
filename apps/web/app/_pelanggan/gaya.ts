import type { Latar } from "./halaman";

/** Huruf judul mengikuti pilihan toko, dipasang oleh `Tema`. */
export const judul =
  "font-(family-name:--t-judul) [font-weight:var(--t-judul-tebal)] tracking-(--t-judul-rapat) text-balance";

// Warna menandai layanan: pandan = Langganan, kunyit = Acara, hutan = keduanya.
export const tepi = "px-[clamp(1rem,4vw,4rem)]";

export const fokus =
  "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-(--t-tinta)";
export const fokusTerang =
  "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white";

// Warna hover naik dari bawah tombol. Memakai gradasi, bukan elemen tambahan,
// karena `after:` tombol di kartu dipakai untuk memperluas bidang kliknya.
const dasar =
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-[linear-gradient(to_top,var(--naik)_50%,var(--dasar)_50%)] bg-[length:100%_202%] bg-[position:0_0] px-6 text-[1rem] font-semibold no-underline transition-[background-position,color,scale] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] not-disabled:hover:bg-[position:0_100%] active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-45";

const gelap = `${dasar} [--dasar:var(--t-tinta)] text-white not-disabled:hover:text-(--t-tinta) ${fokus}`;
export const tombolGelap = `${gelap} [--naik:var(--t-acara)]`;
/** Untuk bidang berwarna, tempat warna Acara tidak akan terlihat. */
export const tombolGelapDiWarna = `${gelap} [--naik:white]`;
export const tombolTerang = `${dasar} [--dasar:white] [--naik:var(--t-acara)] text-(--t-tinta) ${fokusTerang}`;
export const tombolGaris = `${dasar} border-2 border-(--t-tinta) [--dasar:transparent] [--naik:var(--t-tinta)] text-(--t-tinta) hover:text-white ${fokus}`;
export const tombolTeks = `inline-flex min-h-11 min-w-11 cursor-pointer items-center rounded-md font-semibold text-(--t-tinta) underline decoration-2 underline-offset-4 hover:decoration-(--t-acara) ${fokus}`;

export const isian = `min-h-12 w-full rounded-xl border-2 border-(--t-garis) bg-white px-4 text-[1rem] text-(--t-tinta) placeholder:text-(--t-sekunder) aria-invalid:border-[#b3261e] ${fokus}`;

const tombolGarisTerang = `${dasar} border-2 border-white [--dasar:transparent] [--naik:white] text-white hover:text-(--t-tinta) ${fokusTerang}`;

/** Warna bidang tiap bagian, beserta tombol yang terbaca di atasnya. */
export const gayaLatar: Record<
  Latar,
  { bidang: string; penuh: string; garis: string; batas: string; fokus: string }
> = {
  terang: {
    bidang: "bg-white text-(--t-tinta)",
    penuh: tombolGelap,
    garis: tombolGaris,
    batas: "border-(--t-langganan)",
    fokus,
  },
  warna: {
    bidang: "bg-(--t-langganan) text-(--t-tinta)",
    penuh: tombolGelapDiWarna,
    garis: tombolGaris,
    batas: "border-(--t-tinta)",
    fokus,
  },
  kedua: {
    bidang: "bg-(--t-acara) text-(--t-tinta)",
    penuh: tombolGelapDiWarna,
    garis: tombolGaris,
    batas: "border-(--t-tinta)",
    fokus,
  },
  gelap: {
    bidang: "bg-(--t-tinta) text-white",
    penuh: tombolTerang,
    garis: tombolGarisTerang,
    batas: "border-white",
    fokus: fokusTerang,
  },
};
