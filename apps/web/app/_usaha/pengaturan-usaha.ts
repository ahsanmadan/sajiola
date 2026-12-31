// Kontrak data antara dashboard pemilik dan halaman toko. Berkas ini sama persis
// di kedua sisi. Dashboard menulis, halaman toko hanya membaca.
// shortcut: simpanan di browser ini saja, ganti dengan API tenant saat tersedia.

/** Dashboard baru mengenal satu usaha. Id ini tetap walau slug diganti. */
export const ID_USAHA = "aisyah-food-healthy";
export const KUNCI_PENGATURAN_USAHA = "sajiola_pengaturan_usaha_v1";

export const pilihanStatusLayanan = ["Nonaktif", "Belum Siap", "Aktif"] as const;
export type StatusLayanan = (typeof pilihanStatusLayanan)[number];

export interface PengaturanUsaha {
  /** Bagian akhir alamat toko: /usaha/{slug} */
  slug: string;
  /** Kosong berarti belum diatur. */
  wilayah: string;
  statusLangganan: StatusLayanan;
  statusAcara: StatusLayanan;
}

export const pengaturanAwal: PengaturanUsaha = {
  slug: ID_USAHA,
  wilayah: "",
  statusLangganan: "Belum Siap",
  statusAcara: "Belum Siap",
};

export const WILAYAH_MAKSIMAL = 120;
const SLUG_MAKSIMAL = 40;
/** Alamat toko contoh yang sudah terpakai. */
const slugTerpakai = ["rantang-bunda", "pesta-rasa"];

/** Mengubah ketikan bebas menjadi bentuk alamat. */
export const rapikanSlug = (teks: string) =>
  teks
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Pesan kesalahan untuk slug yang sudah dirapikan, atau `null` bila boleh. */
export function periksaSlug(slug: string): string | null {
  if (slug.length < 3) return "Isi paling sedikit 3 huruf atau angka.";
  if (slug.length > SLUG_MAKSIMAL) return `Paling panjang ${SLUG_MAKSIMAL} huruf.`;
  if (slug !== rapikanSlug(slug)) return "Pakai huruf kecil, angka, dan tanda hubung.";
  if (slugTerpakai.includes(slug)) return "Alamat ini sudah dipakai toko lain.";
  return null;
}

/** Alamat gratis dari Sajiola untuk satu toko. */
export const domainGratis = (slug: string) => `${slug}.sajiola.id`;

/** /usaha/nama-toko/tentang ditulis nama-toko.sajiola.id/tentang. */
export const alamatPublik = (alamat: string) =>
  alamat.replace(/^\/usaha\/([^/]+)/, (_, slug: string) => domainGratis(slug));

const status = (nilai: unknown, cadangan: StatusLayanan): StatusLayanan =>
  pilihanStatusLayanan.find((s) => s === nilai) ?? cadangan;

/** `null` berarti belum pernah disimpan di browser ini. */
export function muatPengaturanUsaha(): PengaturanUsaha | null {
  try {
    const teks = window.localStorage.getItem(KUNCI_PENGATURAN_USAHA);
    if (!teks) return null;
    const data: unknown = JSON.parse(teks);
    if (typeof data !== "object" || data === null) return null;
    const d = data as Record<string, unknown>;
    return {
      slug:
        typeof d.slug === "string" && !periksaSlug(d.slug)
          ? d.slug
          : pengaturanAwal.slug,
      wilayah:
        typeof d.wilayah === "string"
          ? d.wilayah.trim().slice(0, WILAYAH_MAKSIMAL)
          : "",
      statusLangganan: status(d.statusLangganan, pengaturanAwal.statusLangganan),
      statusAcara: status(d.statusAcara, pengaturanAwal.statusAcara),
    };
  } catch {
    return null;
  }
}

/** Mengembalikan `false` bila penyimpanan browser penuh atau diblokir. */
export function simpanPengaturanUsaha(pengaturan: PengaturanUsaha): boolean {
  try {
    window.localStorage.setItem(
      KUNCI_PENGATURAN_USAHA,
      JSON.stringify(pengaturan),
    );
    return true;
  } catch {
    return false;
  }
}
