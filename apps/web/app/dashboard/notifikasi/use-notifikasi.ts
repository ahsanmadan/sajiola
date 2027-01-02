"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { kunciLangganan, muatLangganan, tarikDariPesanan } from "../../_usaha/langganan";
import {
  belumDibaca,
  muatDibaca,
  simpanDibaca,
  susunNotifikasi,
  type Notifikasi,
} from "../../_usaha/notifikasi";
import { ID_USAHA } from "../../_usaha/pengaturan-usaha";
import { kunciPesanan, muatPesanan } from "../../_usaha/pesanan";

export const PERISTIWA = "sajiola:berubah";
/** Peristiwa `storage` tidak sampai ke tab yang mengubahnya, jadi dikabarkan sendiri. */
export const kabarkanPerubahan = () => window.dispatchEvent(new Event(PERISTIWA));

interface Isi {
  daftar: Notifikasi[];
  dibaca: Set<string>;
  kini: Date;
}

/** Isi simpanan dan menitnya, karena sebagian notifikasi muncul menurut waktu. */
function tandaIsi(kini: Date): string | null {
  try {
    return [
      Math.floor(kini.getTime() / 60_000),
      window.localStorage.getItem(kunciPesanan(ID_USAHA)),
      window.localStorage.getItem(kunciLangganan(ID_USAHA)),
    ].join("\n");
  } catch {
    return null;
  }
}

let terakhir: { tanda: string; daftar: Notifikasi[] } | null = null;

/** Lencana di sidebar menghitung ini di tiap halaman, jadi hasilnya dipakai ulang. */
function daftarKini(kini: Date): Notifikasi[] {
  const sebelum = tandaIsi(kini);
  if (terakhir && terakhir.tanda === sebelum) return terakhir.daftar;
  const pesanan = muatPesanan(ID_USAHA);
  tarikDariPesanan(ID_USAHA, pesanan, kini);
  const daftar = susunNotifikasi(pesanan, muatLangganan(ID_USAHA), kini);
  // Dibaca lagi, karena menarik langganan bisa mengubah simpanannya.
  const tanda = tandaIsi(kini);
  terakhir = tanda === null ? null : { tanda, daftar };
  return daftar;
}

function muat(): Isi {
  const kini = new Date();
  return {
    daftar: daftarKini(kini),
    dibaca: muatDibaca(ID_USAHA),
    kini,
  };
}

/** `null` selama belum dibaca, karena simpanan hanya ada di browser. */
export function useNotifikasi() {
  const pathname = usePathname();
  const [isi, setIsi] = useState<Isi | null>(null);

  useEffect(() => {
    const segarkan = () => setIsi(muat());
    // Setelah isi halaman, supaya lencana tidak menahan yang sedang dibuka.
    const awal = window.setTimeout(segarkan);
    window.addEventListener("storage", segarkan);
    window.addEventListener(PERISTIWA, segarkan);
    const jeda = window.setInterval(segarkan, 60_000);
    return () => {
      window.clearTimeout(awal);
      window.removeEventListener("storage", segarkan);
      window.removeEventListener(PERISTIWA, segarkan);
      window.clearInterval(jeda);
    };
  }, [pathname]);

  return {
    isi,
    jumlahBelum: isi ? isi.daftar.filter((n) => belumDibaca(n, isi.dibaca)).length : 0,
  };
}

/** `false` bila belum tersimpan. */
export function tandaiDibaca(id: string[], sudah: boolean): boolean {
  // Dibaca ulang dulu, supaya tanda dari tab lain tidak tertimpa.
  const { daftar, dibaca } = muat();
  for (const i of id) {
    if (sudah) dibaca.add(i);
    else dibaca.delete(i);
  }
  const berhasil = simpanDibaca(ID_USAHA, dibaca, daftar);
  kabarkanPerubahan();
  return berhasil;
}
