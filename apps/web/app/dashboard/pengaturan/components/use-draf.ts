"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { muatAturan } from "../../../_usaha/aturan-usaha";
import {
  ID_USAHA,
  muatPengaturanUsaha,
  pengaturanAwal,
} from "../../../_usaha/pengaturan-usaha";
import { kabarkanPerubahan, PERISTIWA } from "../../notifikasi/use-notifikasi";
import { muatIdentitas } from "../../toko-online/data";

/**
 * Isian halaman pengaturan yang belum disimpan. `isi` bernilai `null` sampai
 * simpanan browser dibaca.
 */
export function useDraf<T>(muat: () => T) {
  const [awal, setAwal] = useState<T | null>(null);
  const [isi, setIsi] = useState<T | null>(null);

  useEffect(() => {
    const data = muat();
    setAwal(data);
    setIsi(data);
    // Hanya sekali saat halaman dibuka, supaya ketikan tidak tertimpa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    isi,
    ubah: (sebagian: Partial<T>) =>
      setIsi((lama) => lama && { ...lama, ...sebagian }),
    berubah: JSON.stringify(isi) !== JSON.stringify(awal),
    buang: () => setIsi(awal),
    /**
     * Menandai isian sekarang tersimpan, atau mengabarkan kegagalannya.
     * Dengan `baca`, yang tampil diganti dengan yang benar-benar tersimpan.
     */
    selesai(berhasil: boolean, baca?: () => T) {
      if (!berhasil) {
        toast.error("Belum tersimpan. Penyimpanan browser penuh atau diblokir.");
        return false;
      }
      const kini = baca ? baca() : isi;
      setAwal(kini);
      setIsi(kini);
      kabarkanPerubahan();
      return true;
    },
  };
}

const bacaUsaha = () => {
  const { email, telepon } = muatAturan(ID_USAHA).kontak;
  return {
    ...muatIdentitas(),
    slug: (muatPengaturanUsaha() ?? pengaturanAwal).slug,
    kontak: email || telepon,
  };
};

/** Nama, logo, dan alamat usaha yang tersimpan, ikut berubah setelah disimpan. */
export function useUsaha() {
  const [usaha, setUsaha] = useState<ReturnType<typeof bacaUsaha> | null>(null);
  useEffect(() => {
    const muat = () => setUsaha(bacaUsaha());
    muat();
    window.addEventListener("storage", muat);
    window.addEventListener(PERISTIWA, muat);
    return () => {
      window.removeEventListener("storage", muat);
      window.removeEventListener(PERISTIWA, muat);
    };
  }, []);
  return usaha;
}
