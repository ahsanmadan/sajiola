import {
  Archivo_Black,
  Bricolage_Grotesque,
  Gabarito,
  Playfair_Display,
  Young_Serif,
} from "next/font/google";
import type { HurufToko } from "./halaman";

// Hanya huruf bawaan yang dimuat lebih awal. Sisanya diambil saat dipakai toko.
const gabarito = Gabarito({ subsets: ["latin"], weight: ["700", "900"] });
const archivo = Archivo_Black({ subsets: ["latin"], weight: "400", preload: false });
const young = Young_Serif({ subsets: ["latin"], weight: "400", preload: false });
const playfair = Playfair_Display({ subsets: ["latin"], weight: "700", preload: false });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], weight: "700", preload: false });

/** Huruf judul toko. Isi halaman selalu memakai huruf Sajiola agar mudah dibaca. */
export const hurufToko: Record<
  HurufToko,
  { nama: string; keluarga: string; tebal: number; rapat: string }
> = {
  membulat: { nama: "Membulat", keluarga: gabarito.style.fontFamily, tebal: 900, rapat: "-0.02em" },
  tegas: { nama: "Tegas", keluarga: archivo.style.fontFamily, tebal: 400, rapat: "-0.03em" },
  klasik: { nama: "Klasik", keluarga: young.style.fontFamily, tebal: 400, rapat: "-0.015em" },
  anggun: { nama: "Anggun", keluarga: playfair.style.fontFamily, tebal: 700, rapat: "-0.015em" },
  rapi: { nama: "Rapi", keluarga: bricolage.style.fontFamily, tebal: 700, rapat: "-0.03em" },
};
