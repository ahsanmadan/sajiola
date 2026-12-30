// Berkas ini murni (tanpa impor), supaya bisa dipakai dashboard, API, dan tes.

export interface WarnaToko {
  /** Tulisan dan tombol. */
  gelap: string;
  langganan: string;
  acara: string;
}

export const paletWarna: { nama: string; warna: WarnaToko }[] = [
  {
    nama: "Pandan",
    warna: { gelap: "#0b3a2a", langganan: "#cfe3a6", acara: "#f7c948" },
  },
  {
    nama: "Sambal",
    warna: { gelap: "#5c1420", langganan: "#f6c4b0", acara: "#f4a340" },
  },
  {
    nama: "Telang",
    warna: { gelap: "#12305c", langganan: "#bcd9f2", acara: "#ffd08a" },
  },
  {
    nama: "Rempah",
    warna: { gelap: "#43260f", langganan: "#ecd2a8", acara: "#f0954a" },
  },
  {
    nama: "Laut",
    warna: { gelap: "#0c3d45", langganan: "#a8dcd6", acara: "#ffb59a" },
  },
  {
    nama: "Arang",
    warna: { gelap: "#1f1f1f", langganan: "#e4e2dd", acara: "#f2c230" },
  },
];

/** Warna Sajiola sendiri, untuk halaman yang bukan milik satu toko. */
export const warnaSajiola = paletWarna[0]!.warna;

type Rgb = [number, number, number];
const PUTIH: Rgb = [255, 255, 255];
const HITAM: Rgb = [0, 0, 0];

const polaHex = /^#[0-9a-f]{6}$/i;
const keRgb = (hex: string): Rgb => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];
const keHex = (rgb: Rgb) =>
  `#${rgb.map((n) => n.toString(16).padStart(2, "0")).join("")}`;
const campur = (a: Rgb, b: Rgb, porsiB: number): Rgb =>
  a.map((n, i) => Math.round(n + (b[i]! - n) * porsiB)) as Rgb;

function luminans(rgb: Rgb) {
  const [r, g, b] = rgb.map((n) => {
    const c = n / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function kontrasRgb(a: Rgb, b: Rgb) {
  const [x, y] = [luminans(a), luminans(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Rasio kontras WCAG antara dua warna hex. */
export const kontras = (a: string, b: string) => kontrasRgb(keRgb(a), keRgb(b));

/** Menggeser warna ke arah `tujuan` sedikit demi sedikit sampai terbaca. */
function sampaiTerbaca(
  warna: Rgb,
  tujuan: Rgb,
  latar: Rgb[],
  minimal: number,
): Rgb {
  for (let porsi = 0; porsi < 1; porsi += 0.02) {
    const calon = campur(warna, tujuan, porsi);
    if (latar.every((l) => kontrasRgb(calon, l) >= minimal)) return calon;
  }
  return tujuan;
}

/**
 * Semua warna halaman toko, diturunkan dari tiga pilihan pemilik. Pilihan yang
 * sulit dibaca digelapkan atau dimudakan, jadi tulisan selalu minimal 4,5:1.
 */
export function turunkanWarna(warna: WarnaToko) {
  const tinta = sampaiTerbaca(keRgb(warna.gelap), HITAM, [PUTIH], 8);
  const langganan = sampaiTerbaca(keRgb(warna.langganan), PUTIH, [tinta], 5);
  const acara = sampaiTerbaca(keRgb(warna.acara), PUTIH, [tinta], 5);
  const samar = campur(langganan, PUTIH, 0.72);
  const terang = tinta.map((n) => Math.min(255, Math.round(n * 1.45 + 6)));
  return {
    tinta: keHex(tinta),
    "tinta-muda": keHex(sampaiTerbaca(terang as Rgb, HITAM, [PUTIH], 5)),
    sekunder: keHex(
      sampaiTerbaca(campur(tinta, PUTIH, 0.27), tinta, [PUTIH, samar], 5),
    ),
    garis: keHex(sampaiTerbaca(campur(tinta, PUTIH, 0.42), tinta, [PUTIH], 3.2)),
    langganan: keHex(langganan),
    "langganan-muda": keHex(campur(langganan, PUTIH, 0.42)),
    acara: keHex(acara),
    "acara-muda": keHex(campur(acara, PUTIH, 0.42)),
    samar: keHex(samar),
  };
}

/** Token sebagai variabel CSS, untuk atribut `style` atau `<style>`. */
export const variabelWarna = (warna: WarnaToko): Record<string, string> =>
  Object.fromEntries(
    Object.entries(turunkanWarna(warna)).map(([k, v]) => [`--t-${k}`, v]),
  );

/** Ketiga warna harus hex enam angka. Selain itu ditolak. */
export function warnaSah(nilai: unknown): nilai is WarnaToko {
  const w = nilai as Partial<WarnaToko> | null;
  return (
    typeof w === "object" &&
    w !== null &&
    [w.gelap, w.langganan, w.acara].every(
      (v) => typeof v === "string" && polaHex.test(v),
    )
  );
}

// Hanya aset situs ini, gambar di simpanan perangkat, atau gambar raster yang
// sudah diolah editor. SVG dan alamat luar ditolak.
// shortcut: tambahkan alamat penyimpanan berkas saat unggahan ke server tersedia.
const polaGambar =
  /^(\/assets\/[\w-]+(\/[\w-]+)*\.(png|jpe?g|webp)|idb:[\w-]{1,64}|data:image\/(png|jpeg|webp);base64,[a-z0-9+/]+=*)$/i;
const GAMBAR_MAKSIMAL = 2_000_000;

export const gambarSah = (nilai: unknown): nilai is string =>
  typeof nilai === "string" &&
  nilai.length <= GAMBAR_MAKSIMAL &&
  polaGambar.test(nilai);
