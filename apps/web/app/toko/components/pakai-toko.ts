"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { tokoTerkunci } from "../../_pelanggan/akses-toko";
import {
  bacaHalaman,
  type Halaman,
} from "../../_pelanggan/halaman";
import { muatHalamanLain, type HalamanLain } from "../../_pelanggan/halaman-lain";
import {
  LIHAT_SAJA,
  muatSimpanan,
  PESAN,
  PRATINJAU_KUNCI,
  TANDA_PRATINJAU,
  type AksiPratinjau,
} from "../../_pelanggan/simpanan-halaman";
import {
  ID_USAHA,
  muatPengaturanUsaha,
  pengaturanAwal,
} from "../../_usaha/pengaturan-usaha";
import { muatAturan } from "../../_usaha/aturan-usaha";
import { muatPreferensi, sedangTutup } from "../../_usaha/preferensi-toko";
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
  const preferensi = muatPreferensi(contoh.id);
  const tutup = sedangTutup(preferensi);
  const layanan = terapkanLayanan(menu ?? contoh.katalog, pengaturan);
  return {
    ...contoh,
    ...layanan,
    menerima: layanan.menerima && !tutup,
    tutup,
    preferensi,
    aturan: muatAturan(contoh.id),
    slug: pengaturan?.slug ?? contoh.slug,
    wilayah: pengaturan?.wilayah ?? "",
    contoh: menu === null,
  };
}

const bacaSemua = (contoh: Toko) => ({
  toko: muatToko(contoh),
  halaman: muatSimpanan(contoh.id, contoh.halaman).terbit ?? contoh.halaman,
  lain: contoh.id === ID_USAHA ? muatHalamanLain(contoh.id) : [],
  terkunci: tokoTerkunci(contoh.id),
  siap: true,
});

const PASANG = {};
let bersama: {
  saat: object;
  toko: Map<Toko, ReturnType<typeof bacaSemua>>;
} | null = null;

/**
 * Tiap pesanan di akun menautkan tokonya. Yang membaca pada saat yang sama,
 * yaitu saat dipasang atau oleh satu kabar simpanan, cukup membaca sekali.
 */
function bacaBersama(contoh: Toko, saat: object) {
  if (bersama?.saat !== saat) {
    bersama = { saat, toko: new Map() };
    if (saat === PASANG) queueMicrotask(() => (bersama = null));
  }
  let isi = bersama.toko.get(contoh);
  if (!isi) bersama.toko.set(contoh, (isi = bacaSemua(contoh)));
  return isi;
}

/**
 * Toko beserta halaman yang sudah terbit. `siap` benar setelah simpanan di
 * browser dibaca. Perubahan dari tab dashboard langsung ikut tampil.
 */
export function useToko(contoh: Toko) {
  const [isi, setIsi] = useState({
    toko: contoh,
    halaman: contoh.halaman,
    lain: [] as HalamanLain[],
    terkunci: false,
    siap: false,
  });
  useEffect(() => {
    const muat = (kabar: Event) => setIsi(bacaBersama(contoh, kabar));
    setIsi(bacaBersama(contoh, PASANG));
    window.addEventListener("storage", muat);
    return () => window.removeEventListener("storage", muat);
  }, [contoh]);
  /** Dipanggil setelah kata sandi yang benar dimasukkan. */
  const buka = useCallback(
    () => setIsi((lama) => ({ ...lama, terkunci: false })),
    [],
  );
  return { ...isi, buka };
}

/**
 * Di dalam bingkai editor: menampilkan draf yang dikirim editor dan mengirim
 * balik bagian yang diklik. Di luar bingkai mengembalikan `null`.
 */
export function usePratinjau() {
  const [draf, setDraf] = useState<Halaman | null>(null);
  const [sorot, setSorot] = useState<string | null>(null);
  const [mode, setMode] = useState<string | null>(null);

  useEffect(() => {
    const induk = window.parent;
    const tanda = new URLSearchParams(window.location.search).get(
      TANDA_PRATINJAU,
    );
    if (induk === window || tanda === null) return;
    const hanyaLihat = tanda === LIHAT_SAJA;
    setMode(tanda);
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
      if (hanyaLihat) {
        // Menu dan saringan bisa dicoba, tetapi tautan tidak meninggalkan toko.
        const tautan = sasaran?.closest("a[href]");
        if (tautan && !tautan.getAttribute("href")!.startsWith("#")) {
          e.preventDefault();
        }
        return;
      }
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
      mode !== null
        ? {
            draf,
            lihatSaja: mode === LIHAT_SAJA,
            kunci: mode === PRATINJAU_KUNCI,
            sorot,
            onAksi: (aksi: AksiPratinjau) =>
              window.parent.postMessage(
                { jenis: PESAN.aksi, aksi, id: sorot },
                window.location.origin,
              ),
          }
        : null,
    [mode, draf, sorot],
  );
}
