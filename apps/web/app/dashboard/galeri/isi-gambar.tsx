"use client";

import { ImageNotFound01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { useState, type SyntheticEvent } from "react";
import { GambarToko } from "../../_pelanggan/gambar";
import { Tulang } from "../components/rangka";
import type { GambarGaleri } from "./galeri";

const alas = new Map<string, string | null>();

// Banyak gambar selesai dimuat hampir bersamaan. Hasilnya dipasang sekaligus, sekali per bingkai.
let antrean: (() => void)[] = [];
function antre(pasang: () => void) {
  if (antrean.length === 0) {
    requestAnimationFrame(() => {
      const siap = antrean;
      antrean = [];
      for (const f of siap) f();
    });
  }
  antrean.push(pasang);
}

/** Foto biasa dikenali dari kepala berkas WebP-nya, tanpa membuka isinya. */
const pastiPadat = async (kecil: Blob) => (await kecil.slice(12, 16).text()) === "VP8 ";

/** Alas lembut dari warna gambarnya sendiri, atau `null` bila gambarnya tidak tembus pandang. */
async function warnaAlas(gambar: HTMLImageElement | Blob) {
  if (gambar instanceof Blob && (await pastiPadat(gambar))) return null;
  const kanvas = document.createElement("canvas");
  kanvas.width = kanvas.height = 24;
  const kuas = kanvas.getContext("2d", { willReadFrequently: true });
  if (!kuas) return null;
  // Dari berkasnya, browser membacanya di latar belakang sehingga guliran tidak tersendat.
  const kecil = await createImageBitmap(gambar, { resizeWidth: 24, resizeHeight: 24 });
  kuas.drawImage(kecil, 0, 0);
  kecil.close();
  const titik = kuas.getImageData(0, 0, 24, 24).data;
  const jumlah = [0, 0, 0];
  let padat = 0;
  for (let i = 0; i < titik.length; i += 4) {
    if (titik[i + 3]! < 128) continue;
    padat += 1;
    for (let w = 0; w < 3; w += 1) jumlah[w]! += titik[i + w]!;
  }
  if (padat === 0 || padat > 24 * 24 * 0.94) return null;
  const rata = jumlah.map((x) => x / padat);
  // Logo putih tidak terlihat di atas alas terang.
  if (Math.min(...rata) > 215) return "#3f4641";
  return `rgb(${rata.map((x) => Math.round(255 - (255 - x) * 0.17)).join(" ")})`;
}

// Satu alamat per gambar selama halaman terbuka, supaya petaknya tidak berkedip saat berpindah.
const alamatKecil = new Map<string, string>();
function petak(g: GambarGaleri) {
  if (!g.kecil) return undefined;
  const ada = alamatKecil.get(g.src) ?? URL.createObjectURL(g.kecil);
  alamatKecil.set(g.src, ada);
  return ada;
}

/** Gambar yang memenuhi petaknya. Logo dan gambar tembus pandang tampil utuh di atas alasnya. */
export function IsiGambar({
  g,
  sizes,
  alt = "",
  className = "",
  penuh = false,
  onRasio,
}: {
  g: GambarGaleri;
  sizes: string;
  alt?: string;
  className?: string;
  /** Petaknya sudah seukuran gambar, dan yang dimuat ukuran aslinya. */
  penuh?: boolean;
  onRasio?: (rasio: number) => void;
}) {
  const [warna, setWarna] = useState(() => alas.get(g.src) ?? null);
  const kecil = petak(g);
  // Gambar yang pernah tampil tidak memakai kerangka lagi saat digulir kembali.
  const [tampil, setTampil] = useState(() => !penuh && kecil !== undefined && alas.has(g.src));
  const utuh = !penuh && (warna !== null || g.pakai.some((p) => p.tempat === "Merek"));
  const muat = utuh ? "object-contain p-[10%]" : "object-cover";

  async function dimuat({ currentTarget: e }: SyntheticEvent<HTMLImageElement>) {
    onRasio?.(e.naturalWidth / e.naturalHeight);
    if (!alas.has(g.src)) {
      try {
        alas.set(g.src, await warnaAlas(g.kecil ?? e));
      } catch {
        // Gambar dari situs lain tidak boleh dibaca warnanya.
        alas.set(g.src, null);
      }
    }
    antre(() => {
      setWarna(alas.get(g.src) ?? null);
      setTampil(true);
    });
  }

  if (g.hilang) {
    return (
      <span className="absolute inset-0 grid place-content-center justify-items-center gap-1 bg-[#f1f1f1] text-[11px] leading-4 text-muted">
        <HugeiconsIcon aria-hidden="true" icon={ImageNotFound01Icon} size={22} strokeWidth={1.5} />
        Gambar hilang
      </span>
    );
  }
  return (
    <span
      className="absolute inset-0 transition-colors duration-300 motion-reduce:transition-none"
      style={{ backgroundColor: warna ?? undefined }}
    >
      {tampil ? null : <Tulang className="absolute inset-0 rounded-none" />}
      {kecil ? (
        <Image
          alt={penuh ? "" : alt}
          className={`${className} ${muat} transition-[opacity,transform]! ${tampil ? "" : "opacity-0"}`}
          fill
          onLoad={dimuat}
          sizes={sizes}
          src={kecil}
          unoptimized
        />
      ) : null}
      {penuh || !kecil ? (
        // Di tampilan besar, ukuran aslinya menimpa versi kecil begitu selesai dimuat.
        <GambarToko
          alt={alt}
          className={`${className} ${muat} ${kecil || tampil ? "" : "opacity-0"}`}
          fill
          onLoad={dimuat}
          sizes={sizes}
          src={g.src}
        />
      ) : null}
    </span>
  );
}
