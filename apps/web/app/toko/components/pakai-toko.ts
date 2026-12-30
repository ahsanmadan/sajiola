"use client";

import { useEffect, useMemo, useState } from "react";
import {
  bacaHalaman,
  type Halaman,
} from "../../_pelanggan/halaman";
import {
  muatSimpanan,
  PESAN,
  TANDA_PRATINJAU,
  type AksiPratinjau,
} from "../../_pelanggan/simpanan-halaman";
import {
  ID_USAHA,
  muatPengaturanUsaha,
  pengaturanAwal,
} from "../../_usaha/pengaturan-usaha";
import { menuDescriptionText } from "../../dashboard/menu/menu-utils";
import type { Toko } from "./data-toko";
import {
  bacaMenuDashboard,
  KUNCI_MENU_DASHBOARD,
  terapkanLayanan,
} from "./menu-dashboard";

/** Isi toko milik dashboard, atau data contoh bila dashboard belum diisi. */
export function muatToko(contoh: Toko): Toko {
  if (contoh.id !== ID_USAHA) return contoh;
  const tersimpan = muatPengaturanUsaha();
  let menu: Toko["katalog"] | null = null;
  try {
    menu = bacaMenuDashboard(
      JSON.parse(window.localStorage.getItem(KUNCI_MENU_DASHBOARD) ?? "null"),
      menuDescriptionText,
    );
  } catch {
    // Simpanan menu rusak atau diblokir: menu contoh tetap tampil.
  }
  // Begitu pemilik mengisi menu, status layanan berlaku walau belum diubah.
  const pengaturan = tersimpan ?? (menu ? pengaturanAwal : null);
  return {
    ...contoh,
    ...terapkanLayanan(menu ?? contoh.katalog, pengaturan),
    slug: pengaturan?.slug ?? contoh.slug,
    wilayah: pengaturan?.wilayah ?? "",
    contoh: menu === null,
  };
}

/**
 * Toko beserta halaman yang sudah terbit. `siap` benar setelah simpanan di
 * browser dibaca. Perubahan dari tab dashboard langsung ikut tampil.
 */
export function useToko(contoh: Toko) {
  const [isi, setIsi] = useState({
    toko: contoh,
    halaman: contoh.halaman,
    siap: false,
  });
  useEffect(() => {
    const muat = () =>
      setIsi({
        toko: muatToko(contoh),
        halaman: muatSimpanan(contoh.id, contoh.halaman).terbit ?? contoh.halaman,
        siap: true,
      });
    muat();
    window.addEventListener("storage", muat);
    return () => window.removeEventListener("storage", muat);
  }, [contoh]);
  return isi;
}

/**
 * Di dalam bingkai editor: menampilkan draf yang dikirim editor dan mengirim
 * balik bagian yang diklik. Di luar bingkai mengembalikan `null`.
 */
export function usePratinjau() {
  const [draf, setDraf] = useState<Halaman | null>(null);
  const [sorot, setSorot] = useState<string | null>(null);
  const [aktif, setAktif] = useState(false);

  useEffect(() => {
    const induk = window.parent;
    if (
      induk === window ||
      !new URLSearchParams(window.location.search).has(TANDA_PRATINJAU)
    ) {
      return;
    }
    setAktif(true);
    const kirim = (pesan: object) =>
      induk.postMessage(pesan, window.location.origin);

    function terima(e: MessageEvent) {
      if (e.origin !== window.location.origin || e.source !== induk) return;
      const pesan = e.data as {
        jenis?: unknown;
        halaman?: unknown;
        id?: unknown;
      } | null;
      if (pesan?.jenis === PESAN.halaman) {
        const baru = bacaHalaman(pesan.halaman);
        if (baru) setDraf(baru);
      } else if (pesan?.jenis === PESAN.sorot) {
        const id = typeof pesan.id === "string" ? pesan.id : null;
        setSorot(id);
        // Ditunda sampai susunan yang dikirim bersamanya selesai digambar.
        if (id) {
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              document
                .querySelector(`[data-atur="${CSS.escape(id)}"]`)
                ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
            }),
          );
        }
      }
    }
    // Di pratinjau, klik berarti memilih bagian, bukan membuka tautan.
    function klik(e: MouseEvent) {
      const sasaran = e.target as Element | null;
      // Tombol milik editor sendiri tetap bekerja seperti biasa.
      if (sasaran?.closest("[data-alat]")) return;
      e.preventDefault();
      e.stopPropagation();
      const kena = sasaran?.closest<HTMLElement>("[data-atur]");
      if (kena) kirim({ jenis: PESAN.pilih, id: kena.dataset.atur });
    }
    window.addEventListener("message", terima);
    document.addEventListener("click", klik, true);
    kirim({ jenis: PESAN.siap });
    return () => {
      window.removeEventListener("message", terima);
      document.removeEventListener("click", klik, true);
    };
  }, []);

  return useMemo(
    () =>
      aktif
        ? {
            draf,
            sorot,
            onAksi: (aksi: AksiPratinjau) =>
              window.parent.postMessage(
                { jenis: PESAN.aksi, aksi, id: sorot },
                window.location.origin,
              ),
          }
        : null,
    [aktif, draf, sorot],
  );
}
