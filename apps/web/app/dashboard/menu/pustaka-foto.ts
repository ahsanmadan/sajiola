// Semua foto yang pernah diunggah untuk menu, supaya bisa dipakai lagi tanpa mengunggah ulang.
import type { MenuImage, MenuRecord } from "./menu-catalog";

export type BerkasFoto = { src: string; nama: string; dibuat: number };
export type FotoPustaka = BerkasFoto & {
  /** Nama menu yang memakai foto ini. */
  menu: string[];
};
export type UrutanFoto = "baru" | "lama" | "nama";

/** Unggahan digabung dengan foto yang sudah terpasang di menu. Foto yang sama hanya muncul sekali. */
export function gabungFoto(
  berkas: readonly BerkasFoto[],
  menus: readonly Pick<MenuRecord, "name" | "imageDataUrl" | "imageName" | "extraImages">[],
  terpasang: readonly MenuImage[] = [],
): FotoPustaka[] {
  const hasil = new Map<string, FotoPustaka>();
  for (const b of berkas) if (!hasil.has(b.src)) hasil.set(b.src, { ...b, menu: [] });
  for (const m of menus) {
    const foto = [
      ...(m.imageDataUrl ? [{ src: m.imageDataUrl, name: m.imageName ?? m.name }] : []),
      ...(m.extraImages ?? []),
    ];
    for (const f of foto) {
      const ada = hasil.get(f.src) ?? {
        src: f.src,
        nama: f.name,
        dibuat: 0,
        menu: [],
      };
      if (!ada.menu.includes(m.name)) ada.menu.push(m.name);
      hasil.set(f.src, ada);
    }
  }
  for (const f of terpasang) {
    if (!hasil.has(f.src)) hasil.set(f.src, { src: f.src, nama: f.name, dibuat: 0, menu: [] });
  }
  return [...hasil.values()];
}

/** Dicari dari nama foto dan nama menu yang memakainya. */
export function saringFoto(foto: readonly FotoPustaka[], cari: string, urutan: UrutanFoto) {
  const kata = cari.toLocaleLowerCase("id-ID").split(/\s+/).filter(Boolean);
  return foto
    .filter((f) => {
      const teks = [f.nama, ...f.menu].join(" ").toLocaleLowerCase("id-ID");
      return kata.every((k) => teks.includes(k));
    })
    .sort((a, b) =>
      urutan === "nama"
        ? a.nama.localeCompare(b.nama, "id-ID", { numeric: true })
        : urutan === "lama"
          ? a.dibuat - b.dibuat
          : b.dibuat - a.dibuat,
    );
}
