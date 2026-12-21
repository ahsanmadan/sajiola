export type JenisLayanan = "Langganan" | "Katering Acara" | "Keduanya";

export type KategoriMenu =
  | "Nasi Box"
  | "Prasmanan"
  | "Snack Box"
  | "Tumpeng"
  | "Paket Harian";

export interface MenuItem {
  id: string;
  kode: string;
  nama: string;
  kategori: KategoriMenu;
  layanan: JenisLayanan;
  hargaPerPorsi: number;
  kuotaHarian: number;
  minimalPorsi: number;
  aktif: boolean;
  deskripsi: string;
}

export const opsiJenisLayanan: JenisLayanan[] = [
  "Langganan",
  "Katering Acara",
  "Keduanya",
];

export const opsiKategoriMenu: KategoriMenu[] = [
  "Nasi Box",
  "Prasmanan",
  "Snack Box",
  "Tumpeng",
  "Paket Harian",
];

export const menuAwal: MenuItem[] = [
  {
    id: "mnu-1",
    kode: "MNU-001",
    nama: "Paket Harian Ayam Panggang Madu",
    kategori: "Paket Harian",
    layanan: "Langganan",
    hargaPerPorsi: 28000,
    kuotaHarian: 120,
    minimalPorsi: 1,
    aktif: true,
    deskripsi: "Nasi putih/merah, ayam panggang madu, tumis buncis, dan buah potong.",
  },
  {
    id: "mnu-2",
    kode: "MNU-002",
    nama: "Nasi Box Premium Rendang Sapi",
    kategori: "Nasi Box",
    layanan: "Katering Acara",
    hargaPerPorsi: 42000,
    kuotaHarian: 250,
    minimalPorsi: 25,
    aktif: true,
    deskripsi: "Nasi pandan wangi, rendang sapi, perkedel kentang, sayur kapau, sambal ijo.",
  },
  {
    id: "mnu-3",
    kode: "MNU-003",
    nama: "Nasi Box Reguler Ayam Kremes",
    kategori: "Nasi Box",
    layanan: "Keduanya",
    hargaPerPorsi: 30000,
    kuotaHarian: 200,
    minimalPorsi: 10,
    aktif: true,
    deskripsi: "Ayam goreng kremes, tahu tempe bacem, lalapan segar, sambal terasi.",
  },
  {
    id: "mnu-4",
    kode: "MNU-004",
    nama: "Prasmanan Gold Nusantara",
    kategori: "Prasmanan",
    layanan: "Katering Acara",
    hargaPerPorsi: 80000,
    kuotaHarian: 300,
    minimalPorsi: 50,
    aktif: true,
    deskripsi: "4 lauk utama, sup, salad, aneka dessert, dan peralatan pemanas lengkap.",
  },
  {
    id: "mnu-5",
    kode: "MNU-005",
    nama: "Snack Box Rapat Pagi",
    kategori: "Snack Box",
    layanan: "Keduanya",
    hargaPerPorsi: 18000,
    kuotaHarian: 300,
    minimalPorsi: 20,
    aktif: true,
    deskripsi: "3 kue pilihan (manis & gurih) serta air mineral 330 ml.",
  },
  {
    id: "mnu-6",
    kode: "MNU-006",
    nama: "Tumpeng Mini Syukuran",
    kategori: "Tumpeng",
    layanan: "Katering Acara",
    hargaPerPorsi: 35000,
    kuotaHarian: 80,
    minimalPorsi: 15,
    aktif: false,
    deskripsi: "Nasi kuning, ayam suwir, telur balado, orek tempe, urap sayur.",
  },
];

const pemformatRupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function formatRupiah(nominal: number): string {
  return pemformatRupiah.format(Number.isFinite(nominal) ? nominal : 0);
}

export function buatKodeMenu(daftarMenu: Pick<MenuItem, "kode">[]): string {
  const nomorTerbesar = daftarMenu.reduce((maks, item) => {
    const cocok = item.kode.match(/(\d+)$/);
    const nomor = cocok ? Number(cocok[1]) : 0;
    return Math.max(maks, nomor);
  }, 0);
  const urutan = String(nomorTerbesar + 1).padStart(3, "0");
  return `MNU-${urutan}`;
}
