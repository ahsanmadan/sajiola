"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useSyncExternalStore } from "react";

/** Halaman yang isinya sedang tampil. */
let kiniDi = "";
/** `dari` kosong bila tidak perlu kerangka: tujuannya sudah tiba atau masih tersimpan. */
let pindah: { dari: string | null; ke: string } | null = null;

// Simpanan luar selalu digambar saat itu juga. Keadaan React biasa ikut menunggu
// server, karena Next memulai perpindahan di dalam transisi.
function langgani(kabari: () => void) {
  const mulai = (kabar: Event) => {
    const ke = new URL((kabar as CustomEvent<string>).detail, location.href).pathname;
    // Batal menunggu bila kembali ke halaman ini, misalnya hanya ganti tab.
    if (ke === kiniDi) pindah = pindah?.dari === null ? pindah : null;
    // Tombol kembali sudah mengganti alamatnya, dan halamannya masih tersimpan.
    else pindah = { dari: ke === location.pathname ? null : kiniDi, ke };
    kabari();
  };
  window.addEventListener("sajiola:pindah", mulai);
  return () => window.removeEventListener("sajiola:pindah", mulai);
}

/** Halaman yang dituju begitu ditekan, tanpa menunggu isinya. */
export function useHalaman() {
  const pathname = usePathname();
  const kini = useSyncExternalStore(langgani, () => pindah, () => null);
  const memuat = kini !== null && kini.dari === pathname;
  const halaman = memuat ? kini.ke : pathname;

  useLayoutEffect(() => {
    kiniDi = pathname;
    // Hasil hitungannya tetap sama, jadi tidak perlu mengabari siapa pun.
    if (!pindah || pindah.dari === pathname) return;
    pindah = pindah.ke === pathname ? { dari: null, ke: pathname } : null;
  }, [pathname]);

  return { halaman, memuat, baruDitekan: kini?.ke === halaman };
}
