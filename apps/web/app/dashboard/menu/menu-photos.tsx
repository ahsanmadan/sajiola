"use client";

import { Add01Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { gayaTombolLain, gayaTombolUtama } from "../components/bagian-formulir";
import { PanelSamping } from "../components/panel-samping";
import { gayaIsian } from "../pengaturan/components/potongan";
import type { MenuImage } from "./menu-catalog";
import { ikonHapus } from "@/components/ui/sonner";

export const maxPhotos = 5;
const allowedTypes = new Set(["image/png", "image/jpeg", "image/webp"]);
const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/** Foto disimpan di browser (ruang terbatas), jadi selalu dikecilkan sebelum disimpan. */
async function shrink(file: File) {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  let result = "";
  for (const side of [1200, 960, 720, 540, 400]) {
    const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    result = canvas.toDataURL("image/webp", 0.8);
    if (result.length <= 200_000) break;
  }
  bitmap.close();
  return result;
}

export async function readPhotos(files: File[]) {
  const photos: MenuImage[] = [];
  let error = "";
  for (const file of files) {
    if (!allowedTypes.has(file.type) || file.size > 10 * 1024 * 1024) {
      error = "Gunakan PNG, JPG, atau WebP, maksimal 10 MB per foto.";
      continue;
    }
    try {
      const src = await shrink(file);
      if (src.length > 600_000) throw new Error("terlalu besar");
      photos.push({ src, name: file.name.replace(/\.[^.]+$/, "").slice(0, 120), alt: "" });
    } catch {
      error = "Foto tidak bisa dibaca. Pilih file lain.";
    }
  }
  return { photos, error };
}

export function MenuPhotos({
  photos,
  busy,
  onAdd,
  onChange,
}: {
  photos: MenuImage[];
  busy: number;
  onAdd: () => void;
  onChange: (photos: MenuImage[]) => void;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [size, setSize] = useState("");
  const open = openIndex === null ? undefined : photos[openIndex];
  const edit = (change: Partial<MenuImage>) =>
    onChange(photos.map((photo, index) => (index === openIndex ? { ...photo, ...change } : photo)));
  // Urungkan bisa ditekan setelah fotonya berubah lagi, jadi yang dipakai selalu susunan terbaru.
  const terkini = useRef({ photos, onChange });
  useEffect(() => {
    terkini.current = { photos, onChange };
  });
  const remove = (target: number) => {
    const foto = photos[target];
    onChange(photos.filter((_, index) => index !== target));
    setOpenIndex(null);
    toast("Foto dihapus.", {
      icon: ikonHapus,
      id: "hapus-foto-menu",
      action: {
        label: "Urungkan",
        onClick: () => {
          const kini = terkini.current;
          if (kini.photos.length >= maxPhotos) toast.error(`Maksimal ${maxPhotos} foto.`);
          else kini.onChange(kini.photos.toSpliced(target, 0, foto));
        },
      },
    });
  };

  return (
    <>
      <ul aria-label="Foto menu" className="mt-3 flex flex-wrap gap-2">
        {photos.map((photo, index) => (
          <li className="group/terpasang relative size-[82px]" key={`${index}-${photo.src.length}`}>
            <button
              aria-label={`Lihat foto ${photo.name}`}
              className={`size-full cursor-pointer overflow-hidden rounded-xl bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.07),0_2px_8px_rgba(0,0,0,0.08)] ${focusRing}`}
              onClick={() => {
                setSize("");
                setOpenIndex(index);
              }}
              type="button"
            >
              <Image alt={photo.alt || photo.name} className="size-full object-contain" height={82} src={photo.src} unoptimized width={82} />
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-xl bg-black/0 transition-colors duration-150 group-hover/terpasang:bg-black/45 motion-reduce:transition-none" />
            </button>
            <button
              aria-label={`Hapus foto ${photo.name}`}
              className={`absolute bottom-1 left-1 grid size-7 cursor-pointer place-items-center rounded-lg bg-black/55 text-white transition-opacity duration-150 hover:bg-black/80 motion-reduce:transition-none md:opacity-0 md:group-focus-within/terpasang:opacity-100 md:group-hover/terpasang:opacity-100 ${focusRing}`}
              onClick={() => remove(index)}
              type="button"
            >
              <HugeiconsIcon aria-hidden="true" icon={Delete02Icon} size={16} strokeWidth={1.5} />
            </button>
          </li>
        ))}
        {Array.from({ length: busy }, (_, index) => (
          <li className="grid size-[82px] place-items-center rounded-xl bg-[#ececec] text-[11px] text-muted motion-safe:animate-pulse" key={`busy-${index}`}>
            Memproses
          </li>
        ))}
        {photos.length + busy < maxPhotos ? (
          <li>
            <button
              aria-label="Tambah foto"
              className={`grid size-[82px] cursor-pointer place-items-center rounded-xl bg-[#f7f7f7] text-ink transition-colors duration-150 hover:bg-[#ececec] motion-reduce:transition-none ${focusRing}`}
              onClick={onAdd}
              type="button"
            >
              <HugeiconsIcon aria-hidden="true" icon={Add01Icon} size={18} strokeWidth={1.5} />
            </button>
          </li>
        ) : null}
      </ul>

      <PanelSamping
        buka={Boolean(open)}
        footer={
          <>
            {openIndex ? (
              <button
                className={`${gayaTombolLain} mr-auto`}
                onClick={() => {
                  onChange([photos[openIndex], ...photos.filter((_, index) => index !== openIndex)]);
                  setOpenIndex(0);
                }}
                type="button"
              >
                Jadikan foto utama
              </button>
            ) : null}
            <button
              className={`${gayaTombolLain} text-[#a33535]`}
              onClick={() => openIndex !== null && remove(openIndex)}
              type="button"
            >
              Hapus
            </button>
            <button
              className={gayaTombolUtama}
              onClick={() => setOpenIndex(null)}
              type="button"
            >
              Selesai
            </button>
          </>
        }
        judul={openIndex === null ? "Foto menu" : `Foto ${openIndex + 1} dari ${photos.length}`}
        onTutup={() => setOpenIndex(null)}
      >
        {open ? (
          <div className="grid gap-3">
            <Image
              alt={open.alt || open.name}
              className="mx-auto max-h-[45dvh] w-auto rounded-xl bg-[#f5f6f5] object-contain"
              height={480}
              onLoad={(event) => setSize(`${event.currentTarget.naturalWidth} × ${event.currentTarget.naturalHeight}`)}
              src={open.src}
              unoptimized
              width={480}
            />
            <label className="block text-[13px] font-medium text-ink">
              Nama
              <input className={`${gayaIsian} mt-1.5`} maxLength={120} onChange={(event) => edit({ name: event.target.value })} value={open.name} />
            </label>
            <label className="block text-[13px] font-medium text-ink">
              Teks alt
              <input className={`${gayaIsian} mt-1.5`} maxLength={200} onChange={(event) => edit({ alt: event.target.value })} placeholder="Jelaskan isi foto" value={open.alt} />
            </label>
            <p className="text-xs text-muted">
              {size ? `${size} · ` : ""}
              {Math.round((open.src.length * 0.75) / 1024)} KB
            </p>
          </div>
        ) : null}
      </PanelSamping>
    </>
  );
}
