"use client";

import { startTransition, useCallback, useEffect, useRef, useState } from "react";
import { tombolPutih } from "../langganan/bagian";

/** Di layar HP separuhnya sudah melewati ujung layar, dan prosesornya lebih lambat. */
const langkahAwal = () =>
  typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches ? 25 : 50;
/** Sedikit saja tiap kali, supaya menggambarnya muat di antara dua bingkai guliran. */
const LANGKAH_LANJUT = 15;

/**
 * Jumlah baris per langkah riwayat browser, supaya tombol kembali mendarat di
 * posisi gulir semula. Kunjungan baru tetap mulai dari awal.
 */
const ingatan = new Map<string, number>();
const kunciIngatan = (kunci: string) => {
  // Belum ada di tipe TypeScript dan di browser lama. Tanpa ini, mulai dari awal.
  const { navigation } = globalThis as {
    navigation?: { currentEntry: { key: string } | null };
  };
  const langkah = navigation?.currentEntry?.key;
  return langkah ? `${langkah}:${kunci}` : null;
};

/**
 * Berapa baris yang digambar dari daftar panjang. Kembali ke awal saat `kunci`
 * berubah, misalnya karena pencarian atau saringannya diganti.
 */
export function useBertahap(kunci: string) {
  const [langkah] = useState(langkahAwal);
  const [keadaan, setKeadaan] = useState(() => ({
    kunci,
    banyak: ingatan.get(kunciIngatan(kunci) ?? "") ?? langkah,
  }));
  const banyak = keadaan.kunci === kunci ? keadaan.banyak : langkah;
  const tambah = useCallback(() => {
    const ingat = kunciIngatan(kunci);
    if (ingat) ingatan.set(ingat, banyak + LANGKAH_LANJUT);
    startTransition(() => setKeadaan({ kunci, banyak: banyak + LANGKAH_LANJUT }));
  }, [banyak, kunci]);
  return { banyak, tambah };
}

/** Taruh tepat setelah daftarnya. Baris berikutnya dimuat sebelum ujungnya terlihat. */
export function MuatLagi({
  banyak,
  semua,
  tambah,
}: ReturnType<typeof useBertahap> & { semua: number }) {
  const ujung = useRef<HTMLSpanElement>(null);
  const habis = banyak >= semua;

  useEffect(() => {
    if (habis || !ujung.current) return;
    const pengamat = new IntersectionObserver((kabar) => {
      // Beberapa kabar bisa datang sekaligus, yang terakhir keadaan sekarang.
      if (kabar.at(-1)?.isIntersecting) tambah();
    });
    pengamat.observe(ujung.current);
    return () => pengamat.disconnect();
  }, [habis, tambah]);

  if (habis) return null;
  return (
    <div className="relative flex justify-center py-4">
      {/* Menjulur ke atas, karena rootMargin tidak berlaku di dalam area yang bergulir. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-[900px] w-px"
        ref={ujung}
      />
      <button className={tombolPutih} onClick={tambah} type="button">
        Muat lagi ({banyak} dari {semua.toLocaleString("id-ID")})
      </button>
    </div>
  );
}
