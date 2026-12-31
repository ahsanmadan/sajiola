// Kontrak aturan usaha antara dashboard pemilik, halaman toko, dan checkout.
// Dashboard menulis, sisi pelanggan hanya membaca. Terpisah dari
// `pengaturan-usaha.ts`, supaya menyimpan aturan di sini tidak ikut menyalakan
// atau mematikan layanan toko.
// shortcut: simpanan di browser ini saja, ganti dengan API tenant saat tersedia.

import { rapikanSlug } from "./pengaturan-usaha";

export const kunciAturan = (idUsaha: string) => `sajiola_aturan_usaha_v1:${idUsaha}`;

export const zonaWaktu = [
  { nilai: "WIB", label: "Jakarta (WIB)", iana: "Asia/Jakarta" },
  { nilai: "WITA", label: "Makassar (WITA)", iana: "Asia/Makassar" },
  { nilai: "WIT", label: "Jayapura (WIT)", iana: "Asia/Jayapura" },
] as const;
export type Zona = (typeof zonaWaktu)[number]["nilai"];

export const keadaanIsian = ["wajib", "opsional", "sembunyi"] as const;
export type KeadaanIsian = (typeof keadaanIsian)[number];
/** Isian checkout yang bisa diatur. Alamat kirim selalu wajib. */
export const isianCheckout = [
  "penerima",
  "patokan",
  "telepon",
  "pantangan",
  "dapur",
  "perusahaan",
] as const;
export type IsianCheckout = (typeof isianCheckout)[number];
export const pilihanKontak = ["whatsapp", "email", "keduanya"] as const;
export type KontakCheckout = (typeof pilihanKontak)[number];

export const pilihanPaket = ["dasar", "tumbuh", "ramai"] as const;
export type PaketSajiola = (typeof pilihanPaket)[number];

export interface AturanCheckout {
  kontak: KontakCheckout;
  /** Baru berlaku setelah login pelanggan tersedia. */
  wajibMasuk: boolean;
  isian: Record<IsianCheckout, KeadaanIsian>;
}

export interface AturanPajak {
  aktif: boolean;
  /** Persen, kelipatan 0,5. */
  tarif: number;
  /** Harga di menu sudah termasuk pajak. */
  termasuk: boolean;
  ongkir: boolean;
}

export interface AturanUsaha {
  kontak: { email: string; telepon: string; alamat: string };
  /** Ditulis di depan nomor pesanan baru. */
  awalanPesanan: string;
  terimaOtomatis: boolean;
  zona: Zona;
  /** Porsi yang sanggup dimasak dapur dalam sehari. `null` berarti tidak dibatasi. */
  kapasitas: number | null;
  /** Alamat toko sebelumnya, diteruskan ke alamat yang sekarang. */
  slugLama: string[];
  /** Domain milik sendiri yang menunggu server. */
  domain: string[];
  checkout: AturanCheckout;
  merek: { slogan: string; instagram: string; whatsapp: string; tiktok: string };
  pajak: AturanPajak;
  paket: PaketSajiola | null;
}

export const batasAturan = {
  email: 120,
  telepon: 24,
  alamat: 200,
  awalan: 8,
  slogan: 48,
  sosial: 30,
  domain: 100,
  kapasitas: 9999,
  tarif: 25,
} as const;

type Objek = Record<string, unknown>;
const objek = (nilai: unknown): Objek =>
  typeof nilai === "object" && nilai !== null && !Array.isArray(nilai)
    ? (nilai as Objek)
    : {};
const teks = (nilai: unknown, maks: number) =>
  typeof nilai === "string" ? nilai.trim().slice(0, maks) : "";
const salahSatu = <T extends string>(pilihan: readonly T[], nilai: unknown, cadangan: T): T =>
  pilihan.find((p) => p === nilai) ?? cadangan;

/** Huruf besar, angka, garis hubung, dan garis miring saja. */
export const rapikanAwalan = (nilai: string) =>
  nilai.toUpperCase().replace(/[^A-Z0-9/-]/g, "").slice(0, batasAturan.awalan);

/** Nama akun tanpa @, spasi, atau alamat lengkapnya. */
export const rapikanAkun = (nilai: string) =>
  nilai
    .trim()
    .replace(/^https?:\/\/(www\.)?[^/]+\//i, "")
    .replace(/[?#/].*$/, "")
    .replace(/[^\w.]/g, "")
    .slice(0, batasAturan.sosial);

export const rapikanDomain = (nilai: string) =>
  nilai
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/[/?#].*$/, "")
    .replace(/\.$/, "");

const domainSah = (nilai: string) =>
  nilai.length <= batasAturan.domain &&
  /^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(nilai);

/** Pesan kesalahan untuk domain yang sudah dirapikan, atau `null` bila boleh. */
export function periksaDomain(domain: string, ada: string[]): string | null {
  if (!domainSah(domain)) return "Tulis seperti aisyahfood.com.";
  if (/(^|\.)(sajiola\.id|localhost)$/.test(domain)) return "Pakai domain milikmu sendiri.";
  return ada.includes(domain) ? "Domain ini sudah ada di daftar." : null;
}

export const emailSah = (nilai: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nilai);
export const teleponSah = (nilai: string) => /^[0-9+()\-\s]{8,24}$/.test(nilai);

const isianAwal: AturanCheckout["isian"] = {
  penerima: "wajib",
  patokan: "opsional",
  telepon: "wajib",
  pantangan: "opsional",
  dapur: "sembunyi",
  perusahaan: "sembunyi",
};

const daftarTeks = (nilai: unknown, sah: (t: string) => boolean) => [
  ...new Set(
    (Array.isArray(nilai) ? nilai : []).filter(
      (t): t is string => typeof t === "string" && sah(t),
    ),
  ),
];

/** Yang tidak dikenal dibuang, isian yang salah kembali ke bawaan. */
export function bacaAturan(nilai: unknown): AturanUsaha {
  const d = objek(nilai);
  const kontak = objek(d.kontak);
  const checkout = objek(d.checkout);
  const isian = objek(checkout.isian);
  const merek = objek(d.merek);
  const pajak = objek(d.pajak);
  const tarif = pajak.tarif;
  const kapasitas = d.kapasitas;
  return {
    kontak: {
      email: teks(kontak.email, batasAturan.email),
      telepon: teks(kontak.telepon, batasAturan.telepon),
      alamat: teks(kontak.alamat, batasAturan.alamat),
    },
    awalanPesanan:
      typeof d.awalanPesanan === "string" ? rapikanAwalan(d.awalanPesanan) : "AFH-",
    terimaOtomatis: d.terimaOtomatis === true,
    zona: zonaWaktu.find((z) => z.nilai === d.zona)?.nilai ?? "WIB",
    kapasitas:
      typeof kapasitas === "number" &&
      Number.isInteger(kapasitas) &&
      kapasitas > 0 &&
      kapasitas <= batasAturan.kapasitas
        ? kapasitas
        : null,
    slugLama: daftarTeks(d.slugLama, (t) => t !== "" && rapikanSlug(t) === t),
    domain: daftarTeks(d.domain, domainSah),
    checkout: {
      kontak: salahSatu(pilihanKontak, checkout.kontak, "whatsapp"),
      wajibMasuk: checkout.wajibMasuk === true,
      isian: Object.fromEntries(
        isianCheckout.map((k) => [k, salahSatu(keadaanIsian, isian[k], isianAwal[k])]),
      ) as AturanCheckout["isian"],
    },
    merek: {
      slogan: teks(merek.slogan, batasAturan.slogan),
      instagram: rapikanAkun(teks(merek.instagram, 200)),
      whatsapp: teks(merek.whatsapp, batasAturan.telepon),
      tiktok: rapikanAkun(teks(merek.tiktok, 200)),
    },
    pajak: {
      aktif: pajak.aktif === true,
      tarif:
        typeof tarif === "number" && tarif >= 0 && tarif <= batasAturan.tarif
          ? Math.round(tarif * 2) / 2
          : 0,
      termasuk: pajak.termasuk !== false,
      ongkir: pajak.ongkir === true,
    },
    paket: pilihanPaket.find((p) => p === d.paket) ?? null,
  };
}

export function muatAturan(idUsaha: string): AturanUsaha {
  try {
    return bacaAturan(
      JSON.parse(window.localStorage.getItem(kunciAturan(idUsaha)) ?? "null"),
    );
  } catch {
    return bacaAturan(null);
  }
}

/**
 * Menyimpan sebagian aturan. Sisanya dibaca ulang dulu, supaya isian dari
 * halaman atau tab lain tidak tertimpa. `false` bila penyimpanan gagal.
 */
export function simpanAturan(idUsaha: string, sebagian: Partial<AturanUsaha>): boolean {
  try {
    window.localStorage.setItem(
      kunciAturan(idUsaha),
      JSON.stringify(bacaAturan({ ...muatAturan(idUsaha), ...sebagian })),
    );
    return true;
  } catch {
    return false;
  }
}

/** Jam dinding di zona usaha, ditulis sebagai `Date` perangkat. */
export function kiniDiZona(zona: Zona, kini = new Date()): Date {
  const { iana } = zonaWaktu.find((z) => z.nilai === zona)!;
  return new Date(kini.toLocaleString("sv-SE", { timeZone: iana }).replace(" ", "T"));
}
