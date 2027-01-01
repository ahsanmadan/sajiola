import { bacaHalaman, type Halaman } from "@/app/_pelanggan/halaman";
import { muatSimpanan, simpanHalaman } from "@/app/_pelanggan/simpanan-halaman";
import type { WarnaToko } from "@/app/_pelanggan/warna";
import { cariToko } from "@/app/toko/components/data-toko";
import { ID_USAHA } from "../../_usaha/pengaturan-usaha";

const contoh = cariToko(ID_USAHA)!.halaman;

/** Draf dan terbitan beranda toko. Hanya dipanggil di browser. */
export const muatToko = () => muatSimpanan(ID_USAHA, contoh);

const halamanTerbit = () => muatToko().terbit ?? contoh;

/** Nama di kepala toko yang sedang terbit. Hanya dipanggil di browser. */
export const namaToko = () => halamanTerbit().kepala.atur.nama ?? "Toko Anda";

/**
 * Memasang foto di spanduk beranda. Hanya drafnya yang berubah, jadi pelanggan
 * baru melihatnya sesudah diterbitkan. Hasilnya cara mengurungkan, atau `null`
 * bila beranda tidak punya spanduk atau penyimpanan gagal.
 */
export function pasangFotoSpanduk(foto: string): (() => boolean) | null {
  const simpanan = muatToko();
  const asal = simpanan.draf ?? simpanan.terbit ?? contoh;
  if (!asal.bagian.some((b) => b.jenis === "spanduk")) return null;
  const draf: Halaman = {
    ...asal,
    bagian: asal.bagian.map((b) =>
      b.jenis === "spanduk"
        ? {
            ...b,
            atur: {
              ...b.atur,
              foto,
              fotoPonsel: "",
              susunan: b.atur.susunan === "polos" ? "layar" : (b.atur.susunan ?? "layar"),
            },
          }
        : b,
    ),
  };
  return simpanHalaman(ID_USAHA, { ...simpanan, draf })
    ? () => simpanHalaman(ID_USAHA, { ...muatToko(), draf: simpanan.draf })
    : null;
}

/** Nama, logo, dan warna disimpan di tema toko, supaya editor dan Pengaturan sama. */
export interface IdentitasToko {
  nama: string;
  /** Alamat gambar, atau kosong bila memakai inisial. */
  logo: string;
  warna: WarnaToko;
}

export function muatIdentitas(): IdentitasToko {
  const { kepala, tema } = halamanTerbit();
  return {
    nama: kepala.atur.nama ?? "",
    logo: kepala.atur.logo ?? "",
    warna: tema.warna,
  };
}

/**
 * Toko yang terbit sudah diubah dari contohnya. Nama, logo, dan warna tidak
 * dihitung, karena bisa diganti dari Pengaturan tanpa membuka editor.
 */
export function tokoDiatur(): boolean {
  const { terbit } = muatSimpanan(ID_USAHA, contoh);
  const inti = (h: Halaman | null) =>
    h && JSON.stringify([h.pengumuman, h.bagian, h.tema.huruf, h.tema.gerak]);
  return terbit !== null && inti(terbit) !== inti(bacaHalaman(contoh));
}

/**
 * Mengubah toko yang terbit dan drafnya sekaligus. Perubahan lain di draf
 * tetap menunggu diterbitkan. `false` bila penyimpanan gagal.
 */
export function simpanIdentitas({
  warna,
  ...kepala
}: Partial<IdentitasToko>): boolean {
  const kini = muatIdentitas();
  const sama = (Object.keys(kepala) as (keyof typeof kepala)[]).every(
    (k) => kepala[k] === kini[k],
  );
  // Tanpa perubahan, toko yang belum terbit tidak ikut diterbitkan.
  if (sama && (!warna || JSON.stringify(warna) === JSON.stringify(kini.warna))) {
    return true;
  }
  const simpanan = muatSimpanan(ID_USAHA, contoh);
  const pasang = (h: Halaman): Halaman => ({
    ...h,
    tema: warna ? { ...h.tema, warna } : h.tema,
    kepala: { ...h.kepala, atur: { ...h.kepala.atur, ...kepala } },
  });
  return simpanHalaman(ID_USAHA, {
    draf: simpanan.draf && pasang(simpanan.draf),
    terbit: pasang(simpanan.terbit ?? contoh),
    diterbitkan: simpanan.diterbitkan ?? new Date().toISOString(),
  });
}
