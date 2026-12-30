import { kunciKeranjang, type ItemKeranjang, type Toko } from "./data-toko";

export const PORSI_MAKSIMAL = 10000;

/**
 * Membaca keranjang tersimpan. Entri yang bentuknya salah atau menunjuk menu
 * yang sudah tidak ada dibuang, dan `rusak` memberi tahu pemanggilnya.
 */
export function muatKeranjang({
  id,
  katalog,
}: Pick<Toko, "id" | "katalog">): { isi: ItemKeranjang[]; rusak: boolean } {
  try {
    const teks = window.localStorage.getItem(kunciKeranjang(id));
    if (!teks) return { isi: [], rusak: false };
    const data: unknown = JSON.parse(teks);
    if (!Array.isArray(data)) return { isi: [], rusak: true };

    const isi: ItemKeranjang[] = [];
    for (const entri of data) {
      const item = (entri ?? {}) as Partial<ItemKeranjang>;
      const menu = katalog.find((m) => m.id === item.menuId);
      if (
        !menu ||
        typeof item.jumlahPorsi !== "number" ||
        !Number.isInteger(item.jumlahPorsi) ||
        item.jumlahPorsi < menu.minimalPorsi ||
        item.jumlahPorsi > PORSI_MAKSIMAL ||
        isi.some((ada) => ada.menuId === menu.id)
      ) {
        continue;
      }
      isi.push({
        menuId: menu.id,
        jumlahPorsi: item.jumlahPorsi,
        catatan: typeof item.catatan === "string" ? item.catatan : "",
      });
    }
    return { isi, rusak: isi.length !== data.length };
  } catch {
    return { isi: [], rusak: true };
  }
}
