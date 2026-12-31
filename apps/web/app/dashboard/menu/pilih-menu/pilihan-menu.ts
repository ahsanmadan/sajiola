import type { MenuCategory, MenuLocation, MenuRecord, MenuVariant } from "../menu-catalog";

export type ItemDraf = {
  id: string;
  brand: string;
  title: string;
  price: number;
  quantity: number;
  image?: string;
  taxable?: boolean;
  physical?: boolean;
  weight?: number;
  weightUnit?: MenuRecord["weightUnit"];
  menuId?: string;
  variantId?: string;
  inventoryTracked?: boolean;
  continueSellingWhenOutOfStock?: boolean;
  stockLimit?: number;
};

/** Jumlah yang dipilih tetapi belum masuk pesanan, menurut id ubin. */
export type PilihanMenu = Record<string, number>;

export type UbinMenu = {
  id: string;
  menu: MenuRecord;
  varian?: MenuVariant;
  kategori: string;
  harga: number;
  stok: number;
  diPesanan: number;
  /** Paling banyak yang masih bisa dipilih. Infinity bila stok tidak membatasi. */
  batas: number;
  /** Kosong bila bisa dipilih. */
  alasan: string;
  /** Baris tambahan di bawah harga, misalnya status menu. */
  keterangan?: string;
  teksCari: string;
};

export const JUMLAH_MAKS = 99_999;

const kecil = (teks: string) => teks.toLocaleLowerCase("id-ID");

const kategoriMenu = (menu: MenuRecord, categories: MenuCategory[]) =>
  categories.find((category) => category.id === menu.categoryId)?.name ?? menu.service;

const teksCariMenu = (menu: MenuRecord, kategori: string, varian?: MenuVariant) =>
  kecil(
    [
      kategori,
      menu.name,
      menu.id,
      menu.service,
      menu.sku,
      ...menu.barcodes.map((barcode) => barcode.value),
      ...(varian ? [varian] : menu.variants).map(({ label }) => label),
    ].join(" "),
  );

/** Satu ubin per menu yang hanya dipilih atau tidak, tanpa jumlah dan batas stok. */
export const ubinPilih = (menus: MenuRecord[], categories: MenuCategory[]): UbinMenu[] =>
  menus.map((menu) => {
    const kategori = kategoriMenu(menu, categories);
    return {
      id: menu.id,
      menu,
      kategori,
      harga: menu.price,
      stok: 0,
      diPesanan: 0,
      batas: 1,
      alasan: "",
      keterangan: menu.status === "Aktif" ? undefined : menu.status,
      teksCari: teksCariMenu(menu, kategori),
    };
  });

export function susunUbin({
  menus,
  categories,
  locations,
  locationId,
  deliveryArea,
  items,
}: {
  menus: MenuRecord[];
  categories: MenuCategory[];
  locations: MenuLocation[];
  locationId: string;
  deliveryArea: string;
  items: ItemDraf[];
}): UbinMenu[] {
  return menus
    .filter((menu) => menu.status !== "Draf")
    .flatMap((menu) => {
      const kategori = kategoriMenu(menu, categories);
      const adaDiArea =
        !menu.physical ||
        menu.deliveryAreas.length === 0 ||
        menu.deliveryAreas.some((area) => kecil(area) === kecil(deliveryArea));
      const dapurCocok = !menu.originLocationId || menu.originLocationId === locationId;
      const dibatasiStok = menu.inventoryTracked && !menu.continueSellingWhenOutOfStock;
      const daftarVarian: (MenuVariant | undefined)[] = menu.variants.length
        ? menu.variants
        : [undefined];
      return daftarVarian.map((varian) => {
        const id = varian ? `${menu.id}::${varian.id}` : menu.id;
        const stok = (varian ?? menu).stockByLocation[locationId] ?? 0;
        const diPesanan = items.find((item) => item.id === id)?.quantity ?? 0;
        const batas = dibatasiStok ? Math.max(0, stok - diPesanan) : Infinity;
        const alasan = !adaDiArea
          ? deliveryArea
            ? "Tidak tersedia di area ini"
            : "Pilih area pengantaran"
          : !dapurCocok
            ? `Dapur asal: ${locations.find((location) => location.id === menu.originLocationId)?.name ?? "lain"}`
            : batas > 0
              ? ""
              : stok > 0
                ? "Semua stok sudah di pesanan"
                : "Stok habis";
        return {
          id,
          menu,
          varian,
          kategori,
          harga: varian?.price ?? menu.price,
          stok,
          diPesanan,
          batas,
          alasan,
          teksCari: teksCariMenu(menu, kategori, varian),
        };
      });
    });
}

export function cariUbin(ubin: UbinMenu[], cari: string, kategori: string) {
  const kata = kecil(cari.trim());
  return ubin.filter(
    (satu) => (!kategori || satu.kategori === kategori) && satu.teksCari.includes(kata),
  );
}

export const potongJumlah = (jumlah: number, batas: number) =>
  Math.max(0, Math.min(jumlah, batas, JUMLAH_MAKS));

/** Membuang pilihan yang tidak lagi tersedia dan memotong yang melebihi stok. */
export function rapikanPilihan(pilihan: PilihanMenu, ubin: UbinMenu[]): PilihanMenu {
  return Object.fromEntries(
    ubin.flatMap(({ id, alasan, batas }) => {
      const jumlah = alasan ? 0 : potongJumlah(pilihan[id] ?? 0, batas);
      return jumlah > 0 ? [[id, jumlah]] : [];
    }),
  );
}

/** Menu yang sudah ada ditambah jumlahnya, sisanya menjadi baris baru di akhir. */
export function gabungkanPilihan(
  items: ItemDraf[],
  pilihan: PilihanMenu,
  ubin: UbinMenu[],
): { items: ItemDraf[]; idBaru: string[] } {
  const dipilih = rapikanPilihan(pilihan, ubin);
  const lama = new Set(items.map((item) => item.id));
  const baru = ubin.filter(({ id }) => dipilih[id] && !lama.has(id));
  return {
    items: [
      ...items.map((item) =>
        dipilih[item.id]
          ? {
              ...item,
              quantity: item.quantity + dipilih[item.id],
              stockLimit: ubin.find(({ id }) => id === item.id)?.stok,
            }
          : item,
      ),
      ...baru.map(({ id, menu, varian, kategori, harga, stok }) => ({
        id,
        menuId: menu.id,
        ...(varian ? { variantId: varian.id } : {}),
        brand: kategori,
        title: varian ? `${menu.name} · ${varian.label}` : menu.name,
        price: harga,
        quantity: dipilih[id],
        image: menu.imageDataUrl,
        taxable: menu.taxable,
        physical: menu.physical,
        weight: menu.weight,
        weightUnit: menu.weightUnit,
        inventoryTracked: menu.inventoryTracked,
        continueSellingWhenOutOfStock: menu.continueSellingWhenOutOfStock,
        stockLimit: stok,
      })),
    ],
    idBaru: baru.map(({ id }) => id),
  };
}
