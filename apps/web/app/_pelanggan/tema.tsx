import type { GerakToko, HurufToko } from "./halaman";
import { hurufToko } from "./huruf";
import { variabelWarna, type WarnaToko } from "./warna";

// Isi tetap utuh, hanya perpindahannya yang menjadi seketika.
const diam =
  "[data-gerak] *,[data-gerak] *::before,[data-gerak] *::after{transition-duration:.01ms!important;transition-delay:0s!important;animation:none!important}";

/**
 * Memasang warna dan huruf untuk seluruh halaman. Ditaruh di `:root` karena
 * panel geser dirender di luar pembungkus halaman. Isinya hex hasil hitungan
 * dan huruf dari daftar tetap, jadi tidak ada teks bebas yang masuk ke CSS.
 */
export function Tema({
  warna,
  huruf = "membulat",
  gerak = "hidup",
}: {
  warna: WarnaToko;
  huruf?: HurufToko;
  gerak?: GerakToko;
}) {
  const { keluarga, tebal, rapat } = hurufToko[huruf];
  const variabel = {
    ...variabelWarna(warna),
    "--t-judul": keluarga,
    "--t-judul-tebal": tebal,
    "--t-judul-rapat": rapat,
  };
  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `:root{${Object.entries(variabel)
          .map(([k, v]) => `${k}:${v}`)
          .join(";")}}${gerak === "tenang" ? diam : `@media (prefers-reduced-motion:reduce){${diam}}`}`,
      }}
    />
  );
}
