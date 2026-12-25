export type JenisLayananToko = "Langganan" | "Katering Acara" | "Keduanya";

export interface MenuKatalog {
  id: string;
  nama: string;
  kategori: string;
  layanan: JenisLayananToko;
  hargaPerPorsi: number;
  labelPorsi: string;
  minimalPorsi: number;
  gambar: string;
  altGambar: string;
  ringkasan: string;
  isiPaket: string[];
}

export interface ItemKeranjang {
  menuId: string;
  jumlahPorsi: number;
  catatan: string;
}

export const KUNCI_KERANJANG = "sajiola_keranjang_pelanggan_v1";

export const katalogAwal: MenuKatalog[] = [
  {
    id: "kat-1",
    nama: "Paket Harian Ayam Panggang Madu",
    kategori: "Paket Harian",
    layanan: "Langganan",
    hargaPerPorsi: 28000,
    labelPorsi: "per porsi",
    minimalPorsi: 1,
    gambar: "/assets/beranda-pexels/menu-meal-prep.jpg",
    altGambar: "Penyiapan paket makan harian katering",
    ringkasan: "Pilihan praktis untuk makan siang rutin kantor maupun rumah.",
    isiPaket: [
      "Nasi putih atau nasi merah",
      "Ayam panggang madu",
      "Tumis buncis wortel",
      "Buah potong segar",
    ],
  },
  {
    id: "kat-2",
    nama: "Prasmanan Nusantara Acara",
    kategori: "Prasmanan",
    layanan: "Katering Acara",
    hargaPerPorsi: 75000,
    labelPorsi: "per porsi",
    minimalPorsi: 30,
    gambar: "/assets/beranda-pexels/acara-buffet.jpg",
    altGambar: "Sajian prasmanan katering acara",
    ringkasan: "Sajian prasmanan hangat lengkap untuk rapat, syukuran, atau hajatan.",
    isiPaket: [
      "Nasi putih pandan & nasi goreng kampung",
      "2 pilihan lauk utama & 1 menu pendamping",
      "Sayur & sup hangat",
      "Kerupuk, sambal, buah & minuman",
    ],
  },
  {
    id: "kat-3",
    nama: "Paket Meal Box Mingguan",
    kategori: "Langganan",
    layanan: "Langganan",
    hargaPerPorsi: 26000,
    labelPorsi: "per box",
    minimalPorsi: 5,
    gambar: "/assets/beranda-pexels/langganan-packing.jpg",
    altGambar: "Pengemasan kotak makan langganan katering",
    ringkasan: "Menu berganti setiap hari dengan jadwal kirim fleksibel.",
    isiPaket: [
      "Lauk protein berganti tiap hari",
      "Sayuran tumis / rebus seimbang",
      "Kemasan food-grade rapat",
      "Bisa jeda atau lewati tanggal kirim",
    ],
  },
  {
    id: "kat-4",
    nama: "Nasi Box Premium Ayam Kremes",
    kategori: "Nasi Box",
    layanan: "Keduanya",
    hargaPerPorsi: 35000,
    labelPorsi: "per box",
    minimalPorsi: 10,
    gambar: "/assets/landing/atur-layanan.webp",
    altGambar: "Pemilik katering menata nasi box",
    ringkasan: "Cocok untuk kebutuhan acara kantor sekaligus langganan tim.",
    isiPaket: [
      "Nasi pulen hangat",
      "Ayam goreng kremes gurih",
      "Tahu & tempe bacem",
      "Lalapan segar & sambal terasi",
    ],
  },
  {
    id: "kat-5",
    nama: "Paket Katering Box Rapat",
    kategori: "Snack & Box",
    layanan: "Katering Acara",
    hargaPerPorsi: 22000,
    labelPorsi: "per box",
    minimalPorsi: 15,
    gambar: "/assets/landing/penyiapan-pesanan.webp",
    altGambar: "Proses penyiapan pesanan katering box",
    ringkasan: "Pilihan ringkas untuk seminar, workshop, dan rapat pagi.",
    isiPaket: [
      "2 kue gurih & 1 kue manis",
      "Puding cup / buah potong",
      "Air mineral botol 330 ml",
      "Sendok & tisu higienis",
    ],
  },
  {
    id: "kat-6",
    nama: "Paket Keluarga Siap Santap",
    kategori: "Paket Keluarga",
    layanan: "Keduanya",
    hargaPerPorsi: 40000,
    labelPorsi: "per porsi",
    minimalPorsi: 4,
    gambar: "/assets/landing/toko-online.webp",
    altGambar: "Pelanggan memegang kotak katering Sajiola",
    ringkasan: "Menu rumahan hangat siap santap tanpa repot memasak.",
    isiPaket: [
      "Pilihan lauk utama keluarga",
      "Sayur berkuah atau tumisan",
      "Sambal & pelengkap renyah",
      "Catatan pantangan/alergi dilayani",
    ],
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
