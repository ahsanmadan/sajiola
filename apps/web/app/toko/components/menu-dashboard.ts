import type { MenuKatalog } from "./data-toko";
import type { PengaturanUsaha } from "../../_usaha/pengaturan-usaha";

/** Kunci simpanan katalog di `dashboard/menu/menu-catalog.tsx`. */
export const KUNCI_MENU_DASHBOARD = "sajiola-menu-catalog-v1";

const layanan = {
  Langganan: "Langganan",
  Acara: "Katering Acara",
  Keduanya: "Keduanya",
} as const;

type Data = Record<string, unknown>;
const objek = (nilai: unknown): Data | null =>
  typeof nilai === "object" && nilai !== null && !Array.isArray(nilai)
    ? (nilai as Data)
    : null;
const teks = (nilai: unknown) => (typeof nilai === "string" ? nilai.trim() : "");
const harga = (nilai: unknown) =>
  typeof nilai === "number" && Number.isSafeInteger(nilai) && nilai > 0
    ? nilai
    : null;
const polaFoto = /^data:image\/(png|jpeg|webp);base64,/i;
const maksFotoLain = 4;

/** Hanya `src` yang berupa foto raster sah. Nama berkas tidak ikut dibawa. */
const fotoTambahan = (nilai: unknown): string[] =>
  (Array.isArray(nilai) ? nilai : [])
    .map((f) => teks(objek(f)?.src))
    .filter((src) => polaFoto.test(src))
    .slice(0, maksFotoLain);

/**
 * Menu yang boleh dilihat pelanggan: hanya yang Aktif, dan hanya kolom di
 * bawah ini. Harga modal, stok, SKU, barcode, dan data kirim tidak ikut.
 * `null` berarti pemilik belum memasukkan menu apa pun di browser ini.
 */
export function bacaMenuDashboard(
  nilai: unknown,
  keTeks: (deskripsi: string) => string,
): MenuKatalog[] | null {
  const data = objek(nilai);
  if (!data || !Array.isArray(data.menus) || data.menus.length === 0) {
    return null;
  }
  const kategori = new Map(
    (Array.isArray(data.categories) ? data.categories : []).map((k) => [
      objek(k)?.id,
      teks(objek(k)?.name),
    ]),
  );

  return data.menus.flatMap((entri): MenuKatalog[] => {
    const m = objek(entri);
    const jenis = Object.hasOwn(layanan, String(m?.service))
      ? layanan[m?.service as keyof typeof layanan]
      : undefined;
    const id = teks(m?.id);
    const nama = teks(m?.name);
    const hargaMenu = harga(m?.price);
    if (!m || m.status !== "Aktif" || !jenis || !id || !nama || !hargaMenu) {
      return [];
    }
    const foto = teks(m.imageDataUrl);
    const lain = fotoTambahan(m.extraImages);
    // Bila foto utama tidak sah, foto lain pertama menggantikannya.
    const utama = polaFoto.test(foto) ? foto : (lain[0] ?? null);
    const fotoLain = polaFoto.test(foto) ? lain : lain.slice(1);
    const dasar: MenuKatalog = {
      id,
      nama,
      kategori: kategori.get(m.categoryId) ?? "",
      layanan: jenis,
      hargaPerPorsi: hargaMenu,
      labelPorsi: teks(m.portionLabel) || "per porsi",
      // Dashboard belum punya isian minimal porsi dan isi paket.
      minimalPorsi: 1,
      isiPaket: [],
      gambar: utama,
      foto: true,
      ...(fotoLain.length > 0 ? { fotoLain } : {}),
      altGambar: teks(m.imageAlt) || nama,
      ringkasan: keTeks(teks(m.description)),
      ...(m.taxable === false ? { bebasPajak: true as const } : {}),
    };
    // shortcut: tiap varian tampil sebagai menu sendiri, gabungkan menjadi satu
    // menu dengan pilihan varian saat checkout dibuat.
    const varian = (Array.isArray(m.variants) ? m.variants : []).flatMap(
      (v): MenuKatalog[] => {
        const isi = objek(v);
        const hargaVarian = harga(isi?.price);
        const label = teks(isi?.label);
        return isi && hargaVarian && label
          ? [
              {
                ...dasar,
                id: `${id}:${teks(isi.id)}`,
                nama: `${nama}, ${label}`,
                hargaPerPorsi: hargaVarian,
              },
            ]
          : [];
      },
    );
    return varian.length > 0 ? varian : [dasar];
  });
}

/**
 * Layanan yang tidak Aktif tidak ditawarkan. Bila tidak ada yang Aktif, menu
 * tetap bisa dilihat tetapi toko tidak menerima pesanan.
 */
export function terapkanLayanan(
  katalog: MenuKatalog[],
  pengaturan: PengaturanUsaha | null,
): { katalog: MenuKatalog[]; menerima: boolean } {
  if (!pengaturan) return { katalog, menerima: true };
  const langganan = pengaturan.statusLangganan === "Aktif";
  const acara = pengaturan.statusAcara === "Aktif";
  if (langganan === acara) return { katalog, menerima: langganan };
  const satu = langganan ? "Langganan" : "Katering Acara";
  return {
    katalog: katalog
      .filter((m) => m.layanan === satu || m.layanan === "Keduanya")
      .map((m) => ({ ...m, layanan: satu })),
    menerima: true,
  };
}
