"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { muatLangganan, tarikDariPesanan } from "../../_usaha/langganan";
import {
  belumDibaca,
  muatDibaca,
  simpanDibaca,
  susunNotifikasi,
  type Notifikasi,
} from "../../_usaha/notifikasi";
import { ID_USAHA } from "../../_usaha/pengaturan-usaha";
import { muatPesanan } from "../../_usaha/pesanan";

export const PERISTIWA = "sajiola:berubah";
/** Peristiwa `storage` tidak sampai ke tab yang mengubahnya, jadi dikabarkan sendiri. */
export const kabarkanPerubahan = () => window.dispatchEvent(new Event(PERISTIWA));

interface Isi {
  daftar: Notifikasi[];
  dibaca: Set<string>;
  kini: Date;
}

function muat(): Isi {
  const kini = new Date();
  const pesanan = muatPesanan(ID_USAHA);
  tarikDariPesanan(ID_USAHA, pesanan, kini);
  return {
    daftar: susunNotifikasi(pesanan, muatLangganan(ID_USAHA), kini),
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
    segarkan();
    window.addEventListener("storage", segarkan);
    window.addEventListener(PERISTIWA, segarkan);
    const jeda = window.setInterval(segarkan, 60_000);
    return () => {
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
