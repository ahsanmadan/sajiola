// Kartu Beranda: yang harus diurus hari ini, lalu langkah awal yang belum beres.
// Semuanya dihitung dari data usaha. Yang disimpan hanya kartu yang ditutup.
import {
  geserTanggal,
  perluDicek,
  ringkasHari,
  tanggalIso,
  type DataLangganan,
} from "../../_usaha/langganan";
import { perluKeputusan, punyaAcara, sudahKeluar, type Pesanan } from "../../_usaha/pesanan";

export const idLangkah = [
  "menu",
  "kontak",
  "pengiriman",
  "layanan",
  "toko",
  "merek",
  "kapasitas",
  "pelanggan",
  "kebijakan",
  "langganan",
  "acara",
  "laporan",
] as const;
export type IdLangkah = (typeof idLangkah)[number];

export interface KeadaanUsaha {
  adaMenu: boolean;
  adaPelanggan: boolean;
  kontakLengkap: boolean;
  adaArea: boolean;
  langgananAktif: boolean;
  acaraAktif: boolean;
  tokoDiatur: boolean;
  adaLogo: boolean;
  adaKapasitas: boolean;
  adaKebijakan: boolean;
  adaLangganan: boolean;
  adaAcara: boolean;
}

export interface LangkahAwal {
  /** Belum beres dan tidak ditutup, sesuai urutan pengerjaannya. */
  tersisa: IdLangkah[];
  /** Belum beres tetapi kartunya ditutup pemilik. */
  ditutup: IdLangkah[];
  selesai: number;
  semua: number;
}

export function susunLangkah(
  k: KeadaanUsaha,
  tutup: ReadonlySet<string>,
): LangkahAwal {
  const beres: Partial<Record<IdLangkah, boolean>> = {
    menu: k.adaMenu,
    kontak: k.kontakLengkap,
    pengiriman: k.adaArea,
    layanan: k.langgananAktif || k.acaraAktif,
    toko: k.tokoDiatur,
    merek: k.adaLogo,
    kapasitas: k.adaKapasitas,
    pelanggan: k.adaPelanggan,
    kebijakan: k.adaKebijakan,
    // Hanya ditawarkan untuk layanan yang dijalankan usaha ini.
    ...(k.langgananAktif || k.adaLangganan ? { langganan: k.adaLangganan } : {}),
    ...(k.acaraAktif || k.adaAcara ? { acara: k.adaAcara } : {}),
  };
  const berlaku = idLangkah.filter((id) => id in beres);
  const belum: IdLangkah[] = berlaku.filter((id) => !beres[id]);
  // Ajakan, bukan langkah: baru berguna setelah ada yang bisa dilaporkan.
  if (k.adaLangganan || k.adaAcara) belum.push("laporan");
  return {
    tersisa: belum.filter((id) => !tutup.has(id)),
    ditutup: belum.filter((id) => tutup.has(id)),
    selesai: berlaku.filter((id) => beres[id]).length,
    semua: berlaku.length,
  };
}

export type IdTugas = "pesanan" | "kiriman" | "tandai" | "dicek";
export interface Tugas {
  id: IdTugas;
  judul: string;
  keterangan: string;
  href: string;
}

/** Kartu tugas hanya ada selama ada yang harus diurus, jadi tidak bisa ditutup. */
export function susunTugas(
  pesanan: Pesanan[],
  data: DataLangganan,
  kini: Date,
): Tugas[] {
  const hariIni = tanggalIso(kini);
  const hasil: Tugas[] = [];

  const ditinjau = pesanan.filter(perluKeputusan);
  if (ditinjau.length > 0) {
    const baru = ditinjau.filter((p) => p.status === "Menunggu konfirmasi").length;
    hasil.push({
      id: "pesanan",
      judul: `${ditinjau.length} pesanan perlu ditinjau`,
      keterangan:
        baru === ditinjau.length
          ? "Terima atau tolak supaya pelanggan segera mendapat kepastian."
          : baru === 0
            ? "Sudah diterima, tinggal mengisi ongkir atau DP-nya."
            : `${baru} menunggu jawaban, sisanya tinggal diisi ongkir atau DP.`,
      href:
        ditinjau.length === 1
          ? `/dashboard/pesanan?buka=${encodeURIComponent(ditinjau[0]!.id)}`
          : `/dashboard/pesanan${baru > 0 ? "?tampil=Menunggu+konfirmasi" : "?tampil=Diterima"}`,
    });
  }

  const langganan = ringkasHari(data, hariIni, kini).kiriman.filter(
    (k) => !k.jadwal.catatan,
  );
  const acara = pesanan.filter(
    (p) =>
      p.status === "Diterima" &&
      p.tanggal === hariIni &&
      punyaAcara(p) &&
      !sudahKeluar(p),
  );
  if (langganan.length + acara.length > 0) {
    const porsi =
      langganan.reduce((n, k) => n + k.jadwal.porsi, 0) +
      acara
        .flatMap((p) => p.paket)
        .filter((i) => i.layanan !== "Langganan")
        .reduce((n, i) => n + i.jumlahPorsi, 0);
    const jam = [...langganan.map((k) => k.jadwal.jam), ...acara.map((p) => p.jam)].sort()[0]!;
    hasil.push({
      id: "kiriman",
      judul: `${langganan.length + acara.length} pesanan untuk hari ini`,
      keterangan: `${porsi} porsi disiapkan, paling awal pukul ${jam.replace(":", ".")}.`,
      href:
        langganan.length > 0
          ? `/dashboard/langganan?tanggal=${hariIni}`
          : acara.length === 1
            ? `/dashboard/pesanan?buka=${encodeURIComponent(acara[0]!.id)}`
            : "/dashboard/pesanan",
    });
  }

  const dicek = perluDicek(data, kini);
  const lewat = dicek.flatMap((d) => (d.jenis === "belum ditandai" ? [d] : []));
  if (lewat.length > 0) {
    const kemarin = lewat.length === 1 && lewat[0]!.tanggal === geserTanggal(hariIni, -1);
    hasil.push({
      id: "tandai",
      judul: `${lewat.reduce((n, d) => n + d.jumlah, 0)} kiriman belum ditandai`,
      keterangan: `Tandai terkirim atau gagal untuk ${kemarin ? "kemarin" : lewat.length === 1 ? "tanggal yang lewat" : `${lewat.length} hari yang lewat`}.`,
      href: `/dashboard/langganan?tanggal=${lewat[0]!.tanggal}`,
    });
  }

  const jadwal = dicek.filter((d) => d.jenis === "jadwal").length;
  const habis = dicek.filter((d) => d.jenis === "hampir habis").length;
  if (jadwal + habis > 0) {
    hasil.push({
      id: "dicek",
      judul: `${jadwal + habis} langganan perlu dicek`,
      keterangan: `${[
        jadwal > 0 ? `${jadwal} belum punya hari kirim` : "",
        habis > 0 ? `${habis} jatahnya hampir habis` : "",
      ]
        .filter(Boolean)
        .join(" dan ")}.`,
      href: "/dashboard/langganan?tampil=dicek",
    });
  }
  return hasil;
}

/* Simpanan */

const kunciBeranda = (idUsaha: string) => `sajiola_beranda_v1:${idUsaha}`;

export function muatDitutup(idUsaha: string): Set<IdLangkah> {
  try {
    const data: unknown = JSON.parse(
      window.localStorage.getItem(kunciBeranda(idUsaha)) ?? "[]",
    );
    return new Set(Array.isArray(data) ? idLangkah.filter((id) => data.includes(id)) : []);
  } catch {
    return new Set();
  }
}

/** `false` bila penyimpanan browser penuh atau diblokir. */
export function simpanDitutup(idUsaha: string, ditutup: ReadonlySet<IdLangkah>): boolean {
  try {
    window.localStorage.setItem(kunciBeranda(idUsaha), JSON.stringify([...ditutup]));
    return true;
  } catch {
    return false;
  }
}
