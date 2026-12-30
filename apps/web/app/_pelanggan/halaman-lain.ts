// Kontrak halaman tambahan toko (Tentang kami, Kontak, dan lainnya) antara
// dashboard pemilik, editor, dan halaman toko.
// shortcut: simpanan di browser ini saja, ganti dengan API tenant saat tersedia.
import { rapikanSlug } from "../_usaha/pengaturan-usaha";
import {
  bacaHalaman,
  buatBagian,
  type Bagian,
  type Halaman,
  type JenisBagian,
} from "./halaman";

type Isi = Bagian<JenisBagian>[];

interface Templat {
  id: string;
  label: string;
  /** Satu kalimat untuk daftar pilihan "Tambah halaman". */
  isi: string;
  /** Judul awal halaman. */
  judul: string;
  bagian: () => Isi;
}

/**
 * Tulisan contohnya memakai bawaan bagian, supaya `periksaHalaman` menahan
 * halaman yang belum diisi pemilik.
 */
export const templatHalaman = [
  {
    id: "tentang",
    label: "Tentang kami",
    isi: "Cerita dapur Anda, foto, dan alasan memesan.",
    judul: "Tentang kami",
    bagian: () => [
      buatBagian("spanduk", {
        atur: { susunan: "polos" },
        blok: [["judul", { teks: "Tentang kami" }], ["teks"]],
      }),
      buatBagian("foto"),
      buatBagian("keunggulan"),
    ],
  },
  {
    id: "cara-pesan",
    label: "Cara pesan",
    isi: "Langkah memesan dan wilayah antar.",
    judul: "Cara pesan",
    bagian: () => [
      buatBagian("cara"),
      buatBagian("wilayah"),
      buatBagian("tanya", { latar: "terang" }),
    ],
  },
  {
    id: "kontak",
    label: "Kontak",
    isi: "WhatsApp, alamat, dan jam buka.",
    judul: "Kontak",
    bagian: () => [buatBagian("kontak"), buatBagian("wilayah")],
  },
  {
    id: "tanya-jawab",
    label: "Tanya jawab",
    isi: "Jawaban untuk pertanyaan yang sering masuk.",
    judul: "Tanya jawab",
    bagian: () => [buatBagian("tanya"), buatBagian("kontak")],
  },
  {
    id: "kebijakan",
    label: "Kebijakan",
    isi: "Aturan pembatalan, pengiriman, atau privasi.",
    judul: "Kebijakan pemesanan",
    bagian: () => [
      buatBagian("tulisan", { atur: { judul: "Kebijakan pemesanan" } }),
    ],
  },
  {
    id: "kosong",
    label: "Halaman kosong",
    isi: "Susun sendiri dari awal.",
    judul: "Halaman baru",
    bagian: () => [],
  },
] as const satisfies readonly Templat[];
export type IdTemplat = (typeof templatHalaman)[number]["id"];

export interface HalamanLain {
  id: string;
  judul: string;
  /** Bagian akhir alamat: /usaha/{toko}/{slug} */
  slug: string;
  templat: IdTemplat;
  /** Pilihan pemilik. Yang belum pernah diterbitkan tetap tidak tampil. */
  terlihat: boolean;
  /** Keterangan singkat saat tautan halaman dibagikan. */
  deskripsi: string;
  /** Waktu perubahan terakhir dalam format ISO. */
  diperbarui: string;
  draf: Isi | null;
  terbit: Isi | null;
}

export const HALAMAN_MAKSIMAL = 20;
export const JUDUL_MAKSIMAL = 60;
export const DESKRIPSI_MAKSIMAL = 160;
const SLUG_MAKSIMAL = 60;

export const statusHalaman = (h: HalamanLain) =>
  h.terbit === null ? "Draf" : h.terlihat ? "Terlihat" : "Tersembunyi";
export type StatusHalaman = ReturnType<typeof statusHalaman>;

export const alamatHalaman = (slugToko: string, slug: string) =>
  `/usaha/${slugToko}/${slug}`;

/** Pesan kesalahan untuk alamat halaman, atau `null` bila boleh dipakai. */
export function periksaAlamat(
  slug: string,
  lain: Pick<HalamanLain, "slug">[],
): string | null {
  if (!slug) return "Isi alamat halaman.";
  if (slug.length > SLUG_MAKSIMAL) return `Paling panjang ${SLUG_MAKSIMAL} huruf.`;
  if (slug !== rapikanSlug(slug)) return "Pakai huruf kecil, angka, dan tanda hubung.";
  if (lain.some((h) => h.slug === slug)) return "Alamat ini sudah dipakai halaman lain.";
  return null;
}

/** Alamat dari judul, diberi nomor bila sudah dipakai. */
export function alamatBebas(
  judul: string,
  lain: Pick<HalamanLain, "slug">[],
): string {
  const dasar =
    rapikanSlug(judul).slice(0, SLUG_MAKSIMAL - 4).replace(/-+$/, "") ||
    "halaman";
  let slug = dasar;
  for (let n = 2; lain.some((h) => h.slug === slug); n++) slug = `${dasar}-${n}`;
  return slug;
}

/** Halaman lengkap: tema, pengumuman, dan kepala selalu ikut beranda toko. */
export const susunHalaman = (beranda: Halaman, bagian: Isi): Halaman => ({
  ...beranda,
  tambahan: true,
  bagian,
});

// ---- Simpanan ----

export const kunciHalamanLain = (idUsaha: string) =>
  `sajiola_halaman_lain_v1:${idUsaha}`;

const bacaIsi = (nilai: unknown): Isi | null =>
  Array.isArray(nilai)
    ? bacaHalaman({ versi: 1, tambahan: true, bagian: nilai })!.bagian
    : null;

const potong = (nilai: unknown, maks: number) =>
  typeof nilai === "string" ? nilai.trim().slice(0, maks) : "";

function bacaSatu(nilai: unknown, lain: HalamanLain[]): HalamanLain | null {
  if (typeof nilai !== "object" || nilai === null) return null;
  const d = nilai as Record<string, unknown>;
  const { id, slug, diperbarui } = d;
  if (typeof id !== "string" || !/^[\w-]{1,64}$/.test(id)) return null;
  if (typeof slug !== "string" || periksaAlamat(slug, lain)) return null;
  if (lain.some((h) => h.id === id)) return null;
  return {
    id,
    slug,
    judul: potong(d.judul, JUDUL_MAKSIMAL) || "Tanpa judul",
    templat: templatHalaman.find((t) => t.id === d.templat)?.id ?? "kosong",
    terlihat: d.terlihat === true,
    deskripsi: potong(d.deskripsi, DESKRIPSI_MAKSIMAL),
    diperbarui:
      typeof diperbarui === "string" && Number.isFinite(Date.parse(diperbarui))
        ? diperbarui
        : new Date(0).toISOString(),
    draf: bacaIsi(d.draf),
    terbit: bacaIsi(d.terbit),
  };
}

/** Semua halaman tambahan, sesuai urutan dibuat. Entri rusak dilewati. */
export function muatHalamanLain(idUsaha: string): HalamanLain[] {
  try {
    const data: unknown = JSON.parse(
      window.localStorage.getItem(kunciHalamanLain(idUsaha)) ?? "[]",
    );
    const hasil: HalamanLain[] = [];
    for (const nilai of Array.isArray(data) ? data : []) {
      const halaman = bacaSatu(nilai, hasil);
      if (halaman) hasil.push(halaman);
    }
    return hasil;
  } catch {
    return [];
  }
}

/** `false` bila penyimpanan browser penuh atau diblokir. */
function simpan(idUsaha: string, semua: HalamanLain[]): boolean {
  try {
    window.localStorage.setItem(
      kunciHalamanLain(idUsaha),
      JSON.stringify(semua),
    );
    return true;
  } catch {
    return false;
  }
}

/** Yang boleh dibuka pelanggan. */
export const halamanTampil = (semua: HalamanLain[]) =>
  semua.filter((h) => statusHalaman(h) === "Terlihat");

/** Halaman baru berupa draf. `null` bila sudah penuh atau gagal tersimpan. */
export function buatHalamanLain(
  idUsaha: string,
  templat: IdTemplat,
  judul?: string,
): HalamanLain | null {
  const semua = muatHalamanLain(idUsaha);
  if (semua.length >= HALAMAN_MAKSIMAL) return null;
  const asal: Templat = templatHalaman.find((t) => t.id === templat)!;
  const nama = potong(judul, JUDUL_MAKSIMAL) || asal.judul;
  const baru: HalamanLain = {
    id: crypto.randomUUID(),
    judul: nama,
    slug: alamatBebas(nama, semua),
    templat,
    terlihat: true,
    deskripsi: "",
    diperbarui: new Date().toISOString(),
    draf: asal.bagian(),
    terbit: null,
  };
  return simpan(idUsaha, [...semua, baru]) ? baru : null;
}

type Perubahan = Partial<
  Pick<
    HalamanLain,
    "judul" | "slug" | "terlihat" | "deskripsi" | "draf" | "terbit"
  >
>;

/**
 * Mengubah satu atau beberapa halaman. Simpanan dibaca ulang lebih dulu supaya
 * perubahan dari tab lain tidak tertimpa.
 */
export function ubahHalamanLain(
  idUsaha: string,
  ids: string[],
  perubahan: Perubahan,
): boolean {
  const semua = muatHalamanLain(idUsaha);
  if (!ids.every((id) => semua.some((h) => h.id === id))) return false;
  if (
    perubahan.slug !== undefined &&
    periksaAlamat(
      perubahan.slug,
      semua.filter((h) => !ids.includes(h.id)),
    )
  ) {
    return false;
  }
  const diperbarui = new Date().toISOString();
  return simpan(
    idUsaha,
    semua.map((h) =>
      ids.includes(h.id) ? { ...h, ...perubahan, diperbarui } : h,
    ),
  );
}

/** Salinannya berupa draf, supaya tidak langsung tampil dua kali di toko. */
export function duplikatHalamanLain(
  idUsaha: string,
  id: string,
): HalamanLain | null {
  const semua = muatHalamanLain(idUsaha);
  const asal = semua.find((h) => h.id === id);
  if (!asal || semua.length >= HALAMAN_MAKSIMAL) return null;
  const judul = `Salinan ${asal.judul}`.slice(0, JUDUL_MAKSIMAL).trim();
  const salinan: HalamanLain = {
    ...asal,
    id: crypto.randomUUID(),
    judul,
    slug: alamatBebas(judul, semua),
    diperbarui: new Date().toISOString(),
    draf: asal.draf ?? asal.terbit,
    terbit: null,
  };
  return simpan(idUsaha, [...semua, salinan]) ? salinan : null;
}

/** Mengembalikan yang dihapus untuk tombol Urungkan, atau `null` bila gagal. */
export function hapusHalamanLain(
  idUsaha: string,
  ids: string[],
): HalamanLain[] | null {
  const semua = muatHalamanLain(idUsaha);
  const sisa = semua.filter((h) => !ids.includes(h.id));
  return simpan(idUsaha, sisa)
    ? semua.filter((h) => ids.includes(h.id))
    : null;
}

/** Memasang lagi halaman yang baru dihapus. */
export function pulihkanHalamanLain(
  idUsaha: string,
  dihapus: HalamanLain[],
): boolean {
  const semua = muatHalamanLain(idUsaha);
  for (const h of dihapus) {
    if (semua.some((s) => s.id === h.id)) continue;
    // Alamatnya bisa sudah dipakai halaman lain sejak dihapus.
    semua.push(
      periksaAlamat(h.slug, semua)
        ? { ...h, slug: alamatBebas(h.judul, semua) }
        : h,
    );
  }
  return simpan(idUsaha, semua);
}
