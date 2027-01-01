// Aturan galeri usaha: menggabungkan unggahan dengan tempat gambarnya dipakai.
import type { BerkasGambar, BerkasTersimpan } from "../../_pelanggan/gambar";

export const albumGaleri = ["Menu", "Toko online", "Merek", "Belum dipakai"] as const;
export type Album = (typeof albumGaleri)[number] | "Semua";

export interface Pemakaian {
  tempat: "Menu" | "Toko online" | "Merek";
  /** Nama menu, bagian toko, atau bagian merek. */
  nama: string;
  /** Nama gambar menurut pemakainya, untuk unggahan lama yang belum tercatat. */
  gambar?: string;
}
export type DaftarPakai = Map<string, Pemakaian[]>;

export interface GambarGaleri extends BerkasGambar {
  salinan: string[];
  /** Kosong bila gambarnya dipakai tetapi belum tercatat di galeri. */
  kunci: string[];
  pakai: Pemakaian[];
}

export const alamatGambar = (g: Pick<BerkasGambar, "src" | "salinan">) => [
  g.src,
  ...(g.salinan ?? []),
];

/** Semua gambar unggahan di dalam sebuah data. Gambar bawaan tema tidak ikut. */
export function cariGambar(nilai: unknown): string[] {
  if (typeof nilai === "string") {
    return /^(idb:|data:image\/)/.test(nilai) ? [nilai] : [];
  }
  return typeof nilai === "object" && nilai !== null
    ? Object.values(nilai).flatMap(cariGambar)
    : [];
}

export function catatPakai(daftar: DaftarPakai, src: string, pakai: Pemakaian) {
  const ada = daftar.get(src) ?? [];
  if (!ada.some((p) => p.tempat === pakai.tempat && p.nama === pakai.nama)) {
    daftar.set(src, [...ada, pakai]);
  }
}

/** Terbaru lebih dulu. Gambar yang sama hanya muncul sekali. */
export function gabungGaleri(
  berkas: readonly BerkasTersimpan[],
  pakai: DaftarPakai,
): GambarGaleri[] {
  const hasil: GambarGaleri[] = [];
  const indeks = new Map<string, GambarGaleri>();
  const tambah = (b: BerkasGambar, kunci?: string) => {
    const alamat = alamatGambar(b);
    let g = alamat.map((a) => indeks.get(a)).find(Boolean);
    if (!g) {
      g = { src: b.src, nama: b.nama, dibuat: b.dibuat, salinan: [], kunci: [], pakai: [] };
      hasil.push(g);
    }
    if (kunci) g.kunci.push(kunci);
    for (const a of alamat) {
      if (a !== g.src && !g.salinan.includes(a)) g.salinan.push(a);
      indeks.set(a, g);
    }
  };
  for (const b of berkas) tambah(b, b.kunci);
  for (const [src, [p]] of pakai) {
    if (!indeks.has(src)) tambah({ src, nama: p!.gambar ?? p!.nama, dibuat: 0 });
  }
  for (const g of hasil) {
    for (const p of alamatGambar(g).flatMap((a) => pakai.get(a) ?? [])) {
      if (!g.pakai.some((x) => x.tempat === p.tempat && x.nama === p.nama)) g.pakai.push(p);
    }
  }
  return hasil.sort((a, b) => b.dibuat - a.dibuat);
}

/** Dicari dari nama gambar dan tempatnya dipakai. */
export function saringGaleri(gambar: readonly GambarGaleri[], album: Album, cari = "") {
  const kata = cari.toLocaleLowerCase("id-ID").split(/\s+/).filter(Boolean);
  return gambar.filter((g) => {
    if (album === "Belum dipakai" && g.pakai.length > 0) return false;
    if (album !== "Semua" && album !== "Belum dipakai" && !g.pakai.some((p) => p.tempat === album)) {
      return false;
    }
    const teks = [g.nama, ...g.pakai.flatMap((p) => [p.tempat, p.nama])]
      .join(" ")
      .toLocaleLowerCase("id-ID");
    return kata.every((k) => teks.includes(k));
  });
}

export function tanggalUnggah(dibuat: number, kini = new Date()) {
  const awalHari = (t: Date) => new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime();
  const tanggal = new Date(dibuat);
  const selisih = Math.round((awalHari(kini) - awalHari(tanggal)) / 86_400_000);
  if (selisih === 0) return "hari ini";
  if (selisih === 1) return "kemarin";
  return tanggal.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}
