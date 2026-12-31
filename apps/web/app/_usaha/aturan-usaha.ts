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

/** Wilayah antar beserta ongkirnya. */
export interface AreaKirim {
  id: string;
  nama: string;
  /** Kecamatan atau patokan yang termasuk, dibaca pelanggan. */
  cakupan: string;
  /** Rupiah sekali kirim. `null` berarti pemilik mengisinya di setiap pesanan. */
  tarif: number | null;
}

export interface AturanPengiriman {
  area: AreaKirim[];
  /** Alamat di luar semua area tetap boleh memesan. */
  luarArea: boolean;
  /** hh:mm, berurutan. Tidak pernah kosong. */
  jam: string[];
  catatan: string;
}

/** Rincian lokasi di daftar menu. Id dan namanya sama dengan di sana. */
export interface LokasiUsaha {
  id: string;
  nama: string;
  alamat: string;
  /** Pelanggan boleh mengambil pesanan di sini. */
  ambil: boolean;
  /** Jam pengambilan, hh:mm. */
  buka: string;
  tutup: string;
}

export interface HariLibur {
  /** yyyy-mm-dd */
  tanggal: string;
  nama: string;
}

export const jenisKebijakan = [
  { id: "pembatalan", label: "Pembatalan dan pengembalian dana" },
  { id: "pengiriman", label: "Pengiriman" },
  { id: "layanan", label: "Ketentuan layanan" },
  { id: "privasi", label: "Privasi" },
  { id: "hukum", label: "Pemberitahuan hukum" },
] as const;
export type IdKebijakan = (typeof jenisKebijakan)[number]["id"];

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
  pengiriman: AturanPengiriman;
  lokasi: LokasiUsaha[];
  /** Tanggal dapur tidak mengirim, berurutan. */
  libur: HariLibur[];
  kebijakan: Record<IdKebijakan, { isi: string; tampil: boolean }>;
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
  nama: 60,
  cakupan: 160,
  ongkir: 10_000_000,
  area: 30,
  jam: 12,
  catatan: 200,
  kebijakan: 10_000,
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

export const jamSah = (nilai: unknown): nilai is string =>
  typeof nilai === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(nilai);
const jamAwal = ["08:00", "09:30", "11:30", "14:00", "17:00"];

/** Bagian contoh yang belum diganti pemilik, misalnya [jumlah hari]. */
export const belumLengkap = (isi: string) => /\[[^\]\n]+\]/.test(isi);

/** Id pertama yang dipakai menang, supaya tidak ada yang kembar. */
const unik = <T>(daftar: T[], kunci: (t: T) => string) =>
  daftar.filter((t, i) => daftar.findIndex((l) => kunci(l) === kunci(t)) === i);

function bacaPengiriman(nilai: unknown): AturanPengiriman {
  const d = objek(nilai);
  const jam = daftarTeks(d.jam, jamSah).sort().slice(0, batasAturan.jam);
  return {
    area: unik(
      (Array.isArray(d.area) ? d.area : []).flatMap((a): AreaKirim[] => {
        const { id, nama, cakupan, tarif } = objek(a);
        if (typeof id !== "string" || !id || !teks(nama, batasAturan.nama)) return [];
        return [
          {
            id,
            nama: teks(nama, batasAturan.nama),
            cakupan: teks(cakupan, batasAturan.cakupan),
            tarif:
              typeof tarif === "number" &&
              Number.isSafeInteger(tarif) &&
              tarif >= 0 &&
              tarif <= batasAturan.ongkir
                ? tarif
                : null,
          },
        ];
      }),
      (a) => a.id,
    ).slice(0, batasAturan.area),
    luarArea: d.luarArea !== false,
    jam: jam.length > 0 ? jam : jamAwal,
    catatan: teks(d.catatan, batasAturan.catatan),
  };
}

function bacaLokasi(nilai: unknown): LokasiUsaha[] {
  return unik(
    (Array.isArray(nilai) ? nilai : []).flatMap((l): LokasiUsaha[] => {
      const { id, nama, alamat, ambil, buka, tutup } = objek(l);
      if (typeof id !== "string" || !id || !teks(nama, 100)) return [];
      const jam = jamSah(buka) && jamSah(tutup) && buka < tutup;
      const isi = teks(alamat, batasAturan.alamat);
      return [
        {
          id,
          nama: teks(nama, 100),
          alamat: isi,
          ambil: ambil === true && isi !== "",
          buka: jam ? buka : "08:00",
          tutup: jam ? tutup : "17:00",
        },
      ];
    }),
    (l) => l.id,
  );
}

const bacaLibur = (nilai: unknown): HariLibur[] =>
  unik(
    (Array.isArray(nilai) ? nilai : []).flatMap((l): HariLibur[] => {
      const { tanggal, nama } = objek(l);
      return typeof tanggal === "string" &&
        /^\d{4}-\d\d-\d\d$/.test(tanggal) &&
        !Number.isNaN(Date.parse(tanggal))
        ? [{ tanggal, nama: teks(nama, batasAturan.nama) }]
        : [];
    }),
    (l) => l.tanggal,
  ).sort((a, b) => a.tanggal.localeCompare(b.tanggal));

function bacaKebijakan(nilai: unknown): AturanUsaha["kebijakan"] {
  const d = objek(nilai);
  return Object.fromEntries(
    jenisKebijakan.map(({ id }) => {
      const k = objek(d[id]);
      const isi = teks(k.isi, batasAturan.kebijakan);
      return [id, { isi, tampil: k.tampil === true && isi !== "" && !belumLengkap(isi) }];
    }),
  ) as AturanUsaha["kebijakan"];
}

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
    pengiriman: bacaPengiriman(d.pengiriman),
    lokasi: bacaLokasi(d.lokasi),
    libur: bacaLibur(d.libur),
    kebijakan: bacaKebijakan(d.kebijakan),
  };
}

/** Kebijakan yang boleh dibaca pelanggan. */
export const kebijakanTampil = ({ kebijakan }: Pick<AturanUsaha, "kebijakan">) =>
  jenisKebijakan
    .filter(({ id }) => kebijakan[id].tampil)
    .map((k) => ({ ...k, isi: kebijakan[k.id].isi }));

export const alamatKebijakan = (slugToko: string, id: string) =>
  `/usaha/${slugToko}/kebijakan/${id}`;

/** Pilihan jam ambil, setiap satu jam selama lokasinya buka. */
export function jamAmbil({ buka, tutup }: Pick<LokasiUsaha, "buka" | "tutup">): string[] {
  const hasil: string[] = [];
  const menit = buka.slice(2);
  for (let jam = Number(buka.slice(0, 2)); jam < 24; jam++) {
    const pilihan = `${String(jam).padStart(2, "0")}${menit}`;
    if (pilihan > tutup) break;
    hasil.push(pilihan);
  }
  return hasil;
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
