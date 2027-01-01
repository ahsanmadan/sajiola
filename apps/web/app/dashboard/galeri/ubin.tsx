"use client";

import { Delete02Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { memo, useState } from "react";
import type { GambarGaleri } from "./galeri";
import { IsiGambar } from "./isi-gambar";
import { gayaFokus } from "./lihat-gambar";

/** Objeknya tetap sama selama galeri terbuka, supaya petak lain tidak ikut digambar ulang. */
export interface AksiUbin {
  tekan: (src: string) => void;
  tandai: (src: string) => void;
  hapus: (src: string) => void;
  rasio: (src: string, rasio: number) => void;
}

/** Pengenal pendek untuk elemen, karena alamat foto menu bisa ratusan ribu huruf. */
export const idUbin = (g: GambarGaleri) => g.kunci[0] ?? g.src.slice(-80);

interface SifatUbin {
  g: GambarGaleri;
  /** Letaknya di seluruh daftar, karena tidak semua petak sedang dihidupkan. */
  letak?: number;
  jumlah?: number;
  /** Urutan di antara yang dipilih, atau 0. */
  nomor: number;
  memilih: boolean;
  /** Di jendela pemilih gambar, untuk satu atau banyak gambar. */
  pemilih?: "satu" | "banyak";
  /** Hari sebelum terhapus selamanya, hanya di tempat sampah. */
  sisa?: number;
  aksi: AksiUbin;
}

const merek = (g: GambarGaleri) => g.pakai.some((p) => p.tempat === "Merek");

/** Galeri menyusun ulang objek gambarnya tiap ada perubahan, jadi yang dibandingkan isinya. */
const sama = (a: SifatUbin, b: SifatUbin) =>
  a.nomor === b.nomor &&
  a.letak === b.letak &&
  a.jumlah === b.jumlah &&
  a.memilih === b.memilih &&
  a.pemilih === b.pemilih &&
  a.sisa === b.sisa &&
  a.aksi === b.aksi &&
  (a.g === b.g ||
    (a.g.src === b.g.src &&
      a.g.nama === b.g.nama &&
      a.g.kecil === b.g.kecil &&
      a.g.hilang === b.g.hilang &&
      merek(a.g) === merek(b.g)));

const bulat =
  "absolute top-2 grid size-7 place-items-center rounded-full shadow-[0_1px_4px_rgba(0,0,0,0.2)] transition-[opacity,scale,background-color,color] duration-150 motion-reduce:transition-none";
const saatDisorot =
  "pointer-fine:scale-80 pointer-fine:opacity-0 starting:scale-80! starting:opacity-0! group-hover/ubin:scale-100 group-hover/ubin:opacity-100 focus-visible:scale-100 focus-visible:opacity-100";

/** Satu petak di daftar gambar. */
export const Ubin = memo(function Ubin({
  g,
  letak,
  jumlah,
  nomor,
  memilih,
  pemilih,
  sisa,
  aksi,
}: SifatUbin) {
  const terpilih = nomor > 0;
  // Tombolnya baru dipasang saat petaknya disorot atau difokus, supaya ribuan petak tetap ringan.
  const [siap, setSiap] = useState(
    () => pemilih !== undefined && window.matchMedia("(pointer: coarse)").matches,
  );
  const pasang = () => setSiap(true);
  return (
    <li
      aria-posinset={letak}
      aria-setsize={jumlah}
      className="group/ubin relative aspect-square min-w-0 contain-size contain-layout contain-style"
      data-ubin={idUbin(g)}
      onFocus={pasang}
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") pasang();
      }}
    >
      <button
        aria-label={g.nama}
        aria-pressed={memilih ? terpilih : undefined}
        className={`relative block size-full cursor-pointer overflow-hidden rounded-[14px] bg-[#f1f1f1] p-0 ${gayaFokus}`}
        onClick={() => aksi.tekan(g.src)}
        type="button"
      >
        <IsiGambar
          className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/ubin:scale-[1.035] motion-reduce:transition-none"
          g={g}
          onRasio={(r) => aksi.rasio(g.src, r)}
          sizes="200px"
        />
        <span
          className={`pointer-events-none absolute inset-0 rounded-[14px] transition-shadow duration-200 motion-reduce:transition-none ${
            terpilih ? "shadow-[inset_0_0_0_3px_#35684a,inset_0_0_0_5px_#fff]" : ""
          }`}
        />
        {sisa !== undefined ? (
          <span className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-white/95 px-2.5 py-0.5 text-xs leading-[18px] font-medium text-ink tabular-nums">
            {sisa} hari lagi
          </span>
        ) : siap ? (
          <span className="pointer-events-none absolute bottom-2 left-2 max-w-[calc(100%-16px)] translate-y-1.5 truncate rounded-full bg-white/95 px-2.5 py-0.5 text-xs leading-[18px] font-medium text-ink opacity-0 transition-[opacity,translate] duration-200 starting:translate-y-1.5! starting:opacity-0! group-hover/ubin:translate-y-0 group-hover/ubin:opacity-100 pointer-coarse:hidden motion-reduce:transition-none">
            {g.nama}
          </span>
        ) : null}
      </button>
      {terpilih || (memilih && !pemilih) || (pemilih && siap) ? (
        <span
          aria-hidden="true"
          className={`pointer-events-none ${bulat} left-2 text-xs font-semibold tabular-nums ${
            terpilih
              ? "bg-accent text-white"
              : `bg-white/95 text-[#8a8a8a] ${memilih && !pemilih ? "" : saatDisorot}`
          } ${!memilih || (pemilih && !terpilih) ? "pointer-coarse:hidden" : ""}`}
        >
          {terpilih && pemilih === "banyak" ? (
            nomor
          ) : (
            <HugeiconsIcon icon={Tick02Icon} size={15} strokeWidth={2} />
          )}
        </span>
      ) : siap && !pemilih ? (
        <button
          aria-label={`Pilih ${g.nama}`}
          className={`group/tanda absolute top-2 left-2 size-7 cursor-pointer rounded-full ${saatDisorot} pointer-coarse:hidden ${gayaFokus}`}
          onClick={() => aksi.tandai(g.src)}
          type="button"
        >
          <span
            aria-hidden="true"
            className="grid size-7 place-items-center rounded-full bg-white/95 text-[#8a8a8a] shadow-[0_1px_4px_rgba(0,0,0,0.2)] transition-colors group-hover/tanda:text-accent"
          >
            <HugeiconsIcon icon={Tick02Icon} size={15} strokeWidth={2} />
          </span>
        </button>
      ) : null}
      {!siap || (memilih && !pemilih) ? null : (
        <button
          aria-label={`Hapus ${g.nama}`}
          className={`${bulat} ${saatDisorot} right-2 cursor-pointer bg-white/95 text-[#8f2b2b] before:absolute before:-inset-2 hover:bg-[#b93434] hover:text-white ${gayaFokus} ${pemilih ? "" : "pointer-coarse:hidden"}`}
          onClick={() => aksi.hapus(g.src)}
          title="Hapus"
          type="button"
        >
          <HugeiconsIcon aria-hidden="true" icon={Delete02Icon} size={15} strokeWidth={1.6} />
        </button>
      )}
    </li>
  );
}, sama);
