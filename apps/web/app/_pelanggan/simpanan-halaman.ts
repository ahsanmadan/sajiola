"use client";

import { kunciHalaman } from "../_usaha/ringkasan-toko";
import { bacaHalaman, type Halaman } from "./halaman";
import { dariTampilanLama, type IsiAwal } from "./tema-awal";

/** Pesan antara editor dan halaman toko di dalam bingkai pratinjau. */
export const PESAN = {
  siap: "sajiola:pratinjau-siap",
  halaman: "sajiola:halaman",
  sorot: "sajiola:sorot",
  pilih: "sajiola:pilih",
  aksi: "sajiola:aksi",
} as const;

/** Tombol cepat pada bagian terpilih di pratinjau. */
export const aksiPratinjau = [
  "naik",
  "turun",
  "gandakan",
  "sembunyi",
  "hapus",
  "tambah",
] as const;
export type AksiPratinjau = (typeof aksiPratinjau)[number];
export const TANDA_PRATINJAU = "pratinjau";
/** Nilai tanda untuk pratinjau tema: isinya bisa dicoba, bukan diatur. */
export const LIHAT_SAJA = "lihat";
/** Nilai tanda untuk melihat halaman kata sandi milik toko privat. */
export const PRATINJAU_KUNCI = "kunci";

export interface SimpananHalaman {
  /** Perubahan yang belum terlihat pelanggan. */
  draf: Halaman | null;
  terbit: Halaman | null;
  diterbitkan: string | null;
}

const isiAwal = (h: Halaman): IsiAwal => ({
  nama: h.kepala.atur.nama ?? "",
  judul:
    h.bagian[0]?.blok.find((b) => b.jenis === "judul")?.atur.teks ?? "",
});

// shortcut: simpanan di browser ini saja, ganti dengan API tenant (pemilik
// terautentikasi) agar perubahan terlihat oleh semua pelanggan.
export function muatSimpanan(idUsaha: string, awal: Halaman): SimpananHalaman {
  try {
    const teks = window.localStorage.getItem(kunciHalaman(idUsaha));
    if (teks) {
      const data = JSON.parse(teks) as Record<string, unknown> | null;
      return {
        draf: bacaHalaman(data?.draf),
        terbit: bacaHalaman(data?.terbit),
        diterbitkan:
          typeof data?.diterbitkan === "string" ? data.diterbitkan : null,
      };
    }
    const lama = window.localStorage.getItem(
      `sajiola_tampilan_toko_v1:${idUsaha}`,
    );
    if (lama) {
      const pindahan = dariTampilanLama(JSON.parse(lama), isiAwal(awal));
      return { draf: null, terbit: bacaHalaman(pindahan), diterbitkan: null };
    }
  } catch {
    // Simpanan rusak atau diblokir: halaman awal tetap tampil.
  }
  return { draf: null, terbit: null, diterbitkan: null };
}

/** Mengembalikan `false` bila penyimpanan browser penuh atau diblokir. */
export function simpanHalaman(
  idUsaha: string,
  simpanan: SimpananHalaman,
): boolean {
  try {
    window.localStorage.setItem(kunciHalaman(idUsaha), JSON.stringify(simpanan));
    return true;
  } catch {
    return false;
  }
}
