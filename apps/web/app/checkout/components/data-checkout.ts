export type OpsiPembayaran = "DP 50%" | "Lunas";

export interface MenuCheckout {
  id: string;
  nama: string;
  layanan: "Langganan" | "Katering Acara" | "Keduanya";
  hargaPerPorsi: number;
  labelPorsi: string;
  minimalPorsi: number;
}

export interface ItemKeranjangCheckout {
  menuId: string;
  jumlahPorsi: number;
  catatan: string;
}

export interface AlamatCheckout {
  id: string;
  label: string;
  penerima: string;
  noHp: string;
  alamatLengkap: string;
  patokan: string;
  latitude: string;
  longitude: string;
  utama: boolean;
}

export const KUNCI_KERANJANG = "sajiola_keranjang_pelanggan_v1";
export const KUNCI_AKUN = "sajiola_akun_pelanggan_v1";
export const ONGKIR_STANDAR = 25000;

export const opsiJamKirim = ["08:00", "09:30", "11:30", "14:00", "17:00"];

export const katalogCheckout: MenuCheckout[] = [
  {
    id: "kat-1",
    nama: "Paket Harian Ayam Panggang Madu",
    layanan: "Langganan",
    hargaPerPorsi: 28000,
    labelPorsi: "per porsi",
    minimalPorsi: 1,
  },
  {
    id: "kat-2",
    nama: "Prasmanan Nusantara Acara",
    layanan: "Katering Acara",
    hargaPerPorsi: 75000,
    labelPorsi: "per porsi",
    minimalPorsi: 30,
  },
  {
    id: "kat-3",
    nama: "Paket Meal Box Mingguan",
    layanan: "Langganan",
    hargaPerPorsi: 26000,
    labelPorsi: "per box",
    minimalPorsi: 5,
  },
  {
    id: "kat-4",
    nama: "Nasi Box Premium Ayam Kremes",
    layanan: "Keduanya",
    hargaPerPorsi: 35000,
    labelPorsi: "per box",
    minimalPorsi: 10,
  },
  {
    id: "kat-5",
    nama: "Paket Katering Box Rapat",
    layanan: "Katering Acara",
    hargaPerPorsi: 22000,
    labelPorsi: "per box",
    minimalPorsi: 15,
  },
  {
    id: "kat-6",
    nama: "Paket Keluarga Siap Santap",
    layanan: "Keduanya",
    hargaPerPorsi: 40000,
    labelPorsi: "per porsi",
    minimalPorsi: 4,
  },
];

export const keranjangContoh: ItemKeranjangCheckout[] = [
  {
    menuId: "kat-4",
    jumlahPorsi: 15,
    catatan: "Sambal dipisah",
  },
];

export const alamatDefault: AlamatCheckout[] = [
  {
    id: "alm-1",
    label: "Rumah",
    penerima: "Siti Rahma",
    noHp: "0812-3456-7890",
    alamatLengkap: "Jl. Kemang Raya No. 42, Jakarta Selatan",
    patokan: "Pagar hijau sebelah apotek",
    latitude: "-6.260718",
    longitude: "106.815345",
    utama: true,
  },
  {
    id: "alm-2",
    label: "Kantor",
    penerima: "Siti Rahma (Resepsionis Lt. 12)",
    noHp: "0812-3456-7890",
    alamatLengkap: "Graha Sudirman Lt. 12, Jakarta Pusat",
    patokan: "Titip di lobi selatan",
    latitude: "-6.218215",
    longitude: "106.814122",
    utama: false,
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

export function tanggalBesokIso(): string {
  const besok = new Date();
  besok.setDate(besok.getDate() + 2);
  return besok.toISOString().slice(0, 10);
}

export function tautanGoogleMaps(
  alamat: Pick<AlamatCheckout, "latitude" | "longitude" | "alamatLengkap">,
): string {
  const lat = Number(alamat.latitude);
  const lng = Number(alamat.longitude);
  if (
    alamat.latitude.trim() !== "" &&
    alamat.longitude.trim() !== "" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng)
  ) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(alamat.alamatLengkap)}`;
}
