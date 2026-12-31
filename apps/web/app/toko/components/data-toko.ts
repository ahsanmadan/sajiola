import { bacaAturan, type AturanUsaha } from "../../_usaha/aturan-usaha";
import { ID_USAHA, periksaSlug } from "../../_usaha/pengaturan-usaha";
import {
  bacaPreferensi,
  type PreferensiToko,
} from "../../_usaha/preferensi-toko";
import type { Halaman } from "../../_pelanggan/halaman";
import { halamanDariTema } from "../../_pelanggan/tema-awal";
import { paletWarna } from "../../_pelanggan/warna";

export type JenisLayananToko = "Langganan" | "Katering Acara" | "Keduanya";

export interface MenuKatalog {
  id: string;
  nama: string;
  kategori: string;
  layanan: JenisLayananToko;
  hargaPerPorsi: number;
  labelPorsi: string;
  minimalPorsi: number;
  /** Potongan foto berlatar transparan, atau foto biasa bila `foto` benar. */
  gambar: string | null;
  /** Foto unggahan pemilik: punya latar sendiri, jadi ditampilkan penuh. */
  foto?: true;
  /** Foto berikutnya, selalu foto biasa yang ditampilkan penuh. */
  fotoLain?: string[];
  pendamping?: string;
  altGambar: string;
  /** Fotonya mewakili toko dan layanannya di luar daftar menu. */
  wakil?: boolean;
  ringkasan: string;
  isiPaket: string[];
  /** Pemilik mematikan "Kenakan pajak" di menu ini. */
  bebasPajak?: true;
}

export interface ItemKeranjang {
  menuId: string;
  jumlahPorsi: number;
  catatan: string;
}

/** Satu usaha katering (tenant) beserta halaman tokonya. */
export interface Toko {
  /** Tetap walau alamat toko diganti. Dipakai sebagai kunci simpanan. */
  id: string;
  slug: string;
  /** Halaman sebelum pemilik menerbitkan susunannya sendiri. */
  halaman: Halaman;
  katalog: MenuKatalog[];
  /** Kosong berarti belum diatur. */
  wilayah: string;
  /** Salah bila semua layanan dimatikan pemilik, atau toko sedang tutup. */
  menerima: boolean;
  /** Pemilik menutup tokonya untuk sementara. */
  tutup: boolean;
  preferensi: PreferensiToko;
  aturan: AturanUsaha;
  /** Menu dan harganya contoh, bukan isian pemilik. */
  contoh: boolean;
}

/** Keranjang dipisah per toko, karena satu pesanan hanya milik satu usaha. */
export const kunciKeranjang = (idToko: string) =>
  `sajiola_keranjang_pelanggan_v2:${idToko}`;

export const alamatToko = (slug: string) => `/usaha/${slug}`;

const katalogAisyah: MenuKatalog[] = [
  {
    id: "kat-1",
    nama: "Paket Harian Ayam Panggang Madu",
    kategori: "Paket Harian",
    layanan: "Langganan",
    hargaPerPorsi: 28000,
    labelPorsi: "per porsi",
    minimalPorsi: 1,
    gambar: "/assets/beranda-cutouts/menu-piring-utama.png",
    fotoLain: ["/assets/toko/menu-ayam-madu.webp"],
    altGambar: "Sepiring nasi, ayam panggang, dan tumis sayur",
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
    gambar: "/assets/beranda-cutouts/event-chafing-dish.png",
    fotoLain: ["/assets/toko/menu-prasmanan.webp"],
    pendamping: "/assets/beranda-cutouts/event-serving-tongs.png",
    altGambar: "Pemanas saji prasmanan berisi lauk",
    wakil: true,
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
    gambar: "/assets/beranda-cutouts/subscription-meal-box-stack.png",
    fotoLain: ["/assets/toko/menu-meal-box.webp"],
    altGambar: "Tiga kotak makan dengan lauk berbeda",
    wakil: true,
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
    gambar: "/assets/menu-demo/ayam-goreng.png",
    fotoLain: ["/assets/toko/menu-ayam-kremes.webp"],
    pendamping: "/assets/beranda-cutouts/menu-sambal.png",
    altGambar: "Ayam goreng kremes dan semangkuk sambal",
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
    gambar: "/assets/beranda-cutouts/event-snack-platter.png",
    fotoLain: ["/assets/toko/menu-kue.webp"],
    altGambar: "Sepiring kue gurih dan kue manis",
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
    gambar: "/assets/beranda-cutouts/menu-sayur-asem.png",
    fotoLain: ["/assets/toko/menu-sayur-asem.webp"],
    pendamping: "/assets/beranda-cutouts/menu-sambal.png",
    altGambar: "Semangkuk sayur asem dan sambal",
    ringkasan: "Menu rumahan hangat siap santap tanpa repot memasak.",
    isiPaket: [
      "Pilihan lauk utama keluarga",
      "Sayur berkuah atau tumisan",
      "Sambal & pelengkap renyah",
      "Catatan pantangan/alergi dilayani",
    ],
  },
];

const katalogBunda: MenuKatalog[] = [
  {
    id: "bunda-1",
    nama: "Rantang Lauk Harian",
    kategori: "Paket Harian",
    layanan: "Langganan",
    hargaPerPorsi: 24000,
    labelPorsi: "per porsi",
    minimalPorsi: 5,
    gambar: "/assets/beranda-cutouts/menu-piring-utama.png",
    fotoLain: ["/assets/toko/menu-ayam-madu.webp"],
    altGambar: "Sepiring nasi, ayam panggang, dan tumis sayur",
    ringkasan: "Satu lauk utama dan satu sayur, berganti setiap hari.",
    isiPaket: ["Nasi putih", "Satu lauk utama", "Satu sayur", "Sambal"],
  },
  {
    id: "bunda-2",
    nama: "Sayur Asem dan Lauk Kering",
    kategori: "Paket Harian",
    layanan: "Langganan",
    hargaPerPorsi: 21000,
    labelPorsi: "per porsi",
    minimalPorsi: 5,
    gambar: "/assets/beranda-cutouts/menu-sayur-asem.png",
    fotoLain: ["/assets/toko/menu-sayur-asem.webp"],
    altGambar: "Semangkuk sayur asem",
    ringkasan: "Kuah dikemas terpisah supaya nasinya tidak basah.",
    isiPaket: ["Nasi putih", "Sayur asem", "Tempe dan ikan asin", "Sambal"],
  },
  {
    id: "bunda-3",
    nama: "Ayam Kremes Mingguan",
    kategori: "Paket Mingguan",
    layanan: "Langganan",
    hargaPerPorsi: 27000,
    labelPorsi: "per box",
    minimalPorsi: 5,
    gambar: "/assets/menu-demo/ayam-goreng.png",
    fotoLain: ["/assets/toko/menu-ayam-kremes.webp"],
    altGambar: "Ayam goreng kremes",
    ringkasan: "Ayam goreng kremes dengan sayur yang berganti tiap hari.",
    isiPaket: ["Nasi putih", "Ayam goreng kremes", "Sayur harian", "Lalapan"],
  },
  {
    id: "bunda-4",
    nama: "Box Tim Kantor",
    kategori: "Paket Tim",
    layanan: "Langganan",
    hargaPerPorsi: 25000,
    labelPorsi: "per box",
    minimalPorsi: 10,
    gambar: "/assets/beranda-cutouts/subscription-meal-box-stack.png",
    fotoLain: ["/assets/toko/menu-meal-box.webp"],
    altGambar: "Tiga kotak makan dengan lauk berbeda",
    wakil: true,
    ringkasan: "Untuk tim yang makan siang bersama, satu alamat antar.",
    isiPaket: ["Nasi putih", "Dua pilihan lauk", "Sayur harian", "Buah potong"],
  },
];

const katalogPesta: MenuKatalog[] = [
  {
    id: "pesta-1",
    nama: "Prasmanan Syukuran",
    kategori: "Prasmanan",
    layanan: "Katering Acara",
    hargaPerPorsi: 75000,
    labelPorsi: "per porsi",
    minimalPorsi: 50,
    gambar: "/assets/beranda-cutouts/event-chafing-dish.png",
    fotoLain: ["/assets/toko/menu-prasmanan.webp"],
    altGambar: "Pemanas saji prasmanan berisi lauk",
    ringkasan: "Meja prasmanan lengkap dengan pemanas saji dan alat makan.",
    isiPaket: ["Dua pilihan nasi", "Tiga lauk utama", "Sayur dan sup", "Buah"],
  },
  {
    id: "pesta-2",
    nama: "Kue Rapat Pagi",
    kategori: "Kue",
    layanan: "Katering Acara",
    hargaPerPorsi: 20000,
    labelPorsi: "per box",
    minimalPorsi: 20,
    gambar: "/assets/beranda-cutouts/event-snack-platter.png",
    fotoLain: ["/assets/toko/menu-kue.webp"],
    altGambar: "Sepiring kue gurih dan kue manis",
    wakil: true,
    ringkasan: "Kue gurih dan manis dalam kotak, siap dibagikan.",
    isiPaket: ["Dua kue gurih", "Satu kue manis", "Air mineral"],
  },
  {
    id: "pesta-3",
    nama: "Nasi Kotak Tamu",
    kategori: "Nasi Kotak",
    layanan: "Keduanya",
    hargaPerPorsi: 38000,
    labelPorsi: "per box",
    minimalPorsi: 20,
    gambar: "/assets/menu-demo/ayam-goreng.png",
    fotoLain: ["/assets/toko/menu-ayam-kremes.webp"],
    pendamping: "/assets/beranda-cutouts/menu-sambal.png",
    altGambar: "Ayam goreng kremes dan semangkuk sambal",
    ringkasan: "Nasi kotak untuk tamu, bisa juga dipesan rutin oleh kantor.",
    isiPaket: ["Nasi putih", "Ayam goreng kremes", "Lalapan dan sambal", "Buah"],
  },
  {
    id: "pesta-4",
    nama: "Es Teh Gentong",
    kategori: "Minuman",
    layanan: "Katering Acara",
    hargaPerPorsi: 6000,
    labelPorsi: "per gelas",
    minimalPorsi: 50,
    gambar: "/assets/beranda-cutouts/menu-es-teh.png",
    altGambar: "Segelas es teh",
    ringkasan: "Es teh dalam gentong, lengkap dengan gelas dan es batu.",
    isiPaket: ["Es teh manis atau tawar", "Gelas", "Es batu"],
  },
];

const warna = (nama: string) => paletWarna.find((p) => p.nama === nama)?.warna;
const contoh = (
  toko: Pick<Toko, "id" | "halaman" | "katalog"> & { wilayah?: string },
): Toko => ({
  wilayah: "",
  ...toko,
  slug: toko.id,
  menerima: true,
  tutup: false,
  preferensi: bacaPreferensi(null),
  aturan: bacaAturan({ awalanPesanan: "" }),
  contoh: true,
});

// Data contoh. Diganti data usaha dari server setelah API tenant tersedia.
export const daftarToko: Toko[] = [
  contoh({
    id: ID_USAHA,
    halaman: halamanDariTema("etalase", {
      nama: "Aisyah Food Healthy",
      judul: "Makan rutin, atau ada acara?",
    }),
    katalog: katalogAisyah,
  }),
  contoh({
    id: "rantang-bunda",
    halaman: halamanDariTema(
      "daftar",
      {
        nama: "Rantang Bunda",
        judul: "Masakan rumah untuk makan siang kantor",
        sambutan:
          "Dimasak pagi, diantar sebelum jam makan siang tiap hari kerja.",
      },
      warna("Telang"),
    ),
    katalog: katalogBunda,
  }),
  contoh({
    id: "pesta-rasa",
    halaman: halamanDariTema(
      "spanduk",
      {
        nama: "Pesta Rasa",
        judul: "Prasmanan dan kue untuk acara Anda",
        sambutan: "Untuk rapat, syukuran, sampai resepsi. Pesan mulai 20 porsi.",
      },
      warna("Sambal"),
    ),
    katalog: katalogPesta,
  }),
];

export const cariToko = (slug: string) =>
  daftarToko.find((t) => t.slug === slug);

/**
 * Alamat pilihan pemilik hanya tersimpan di browsernya. Alamat yang tidak
 * dikenal server dicocokkan di browser, dan ditolak di sana bila berbeda.
 */
export const tokoUntuk = (slug: string) =>
  cariToko(slug) ?? (periksaSlug(slug) ? undefined : cariToko(ID_USAHA));

export type Layanan = "Langganan" | "Katering Acara";

export const cocokLayanan = (
  layanan: JenisLayananToko,
  pilihan: Layanan | null,
) => pilihan === null || layanan === "Keduanya" || layanan === pilihan;

/** Layanan yang punya paling sedikit satu paket di katalog. */
export const layananTersedia = (katalog: MenuKatalog[]) =>
  (["Langganan", "Katering Acara"] as const).filter((l) =>
    katalog.some((m) => cocokLayanan(m.layanan, l)),
  );

const pemformatRupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function formatRupiah(nominal: number): string {
  return pemformatRupiah.format(Number.isFinite(nominal) ? nominal : 0);
}
