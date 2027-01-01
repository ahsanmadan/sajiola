"use client";

import { Popover } from "@base-ui/react/popover";
import { Add01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { gayaMelayang, gayaTombolIkon } from "../components/bagian-formulir";
import { NAMA_ALBUM_MAKSIMAL, type AlbumBuatan, type GambarGaleri, type IdAlbum } from "./galeri";

/** Daftar album dengan centang. Perubahannya langsung tersimpan. */
export function PilihAlbum({
  album,
  gambar,
  className,
  children,
  sisi = "bottom",
  onAtur,
  onBuat,
}: {
  album: readonly AlbumBuatan[];
  gambar: readonly GambarGaleri[];
  className: string;
  children: ReactNode;
  sisi?: "top" | "bottom";
  onAtur: (gambar: readonly GambarGaleri[], id: IdAlbum, masuk: boolean) => Promise<void>;
  onBuat: (nama: string) => IdAlbum | null;
}) {
  const [nama, setNama] = useState("");
  return (
    <Popover.Root>
      <Popover.Trigger className={className} type="button">
        {children}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner className="z-[60]" collisionPadding={12} side={sisi} sideOffset={10}>
          <Popover.Popup
            aria-label="Masukkan ke album"
            className={`${gayaMelayang} w-[260px] origin-(--transform-origin) p-1.5 transition-[scale,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] starting:scale-95 starting:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none`}
          >
            {album.length > 0 ? (
              <ul className="max-h-[232px] overflow-y-auto overscroll-contain">
                {album.map((a) => {
                  const masuk = gambar.length > 0 && gambar.every((g) => g.album.includes(a.id));
                  return (
                    <li key={a.id}>
                      <button
                        aria-pressed={masuk}
                        className="flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[13px] font-medium text-ink transition-colors hover:bg-[#f5f5f5] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent max-md:h-11 motion-reduce:transition-none"
                        onClick={() => void onAtur(gambar, a.id, !masuk)}
                        type="button"
                      >
                        <span
                          aria-hidden="true"
                          className={`grid size-[18px] shrink-0 place-items-center rounded-md border transition-colors motion-reduce:transition-none ${
                            masuk ? "border-accent bg-accent text-white" : "border-[#b9b9b9] bg-white"
                          }`}
                        >
                          {masuk ? (
                            <motion.span animate={{ scale: 1 }} initial={{ scale: 0.3 }}>
                              <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2.4} />
                            </motion.span>
                          ) : null}
                        </span>
                        <span className="truncate">{a.nama}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : null}
            <form
              className={`flex items-center gap-1.5 ${album.length > 0 ? "mt-1 border-t border-line pt-1.5" : ""}`}
              onSubmit={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!nama.trim()) return;
                const id = onBuat(nama);
                if (!id) return;
                setNama("");
                void onAtur(gambar, id, true);
              }}
            >
              <input
                aria-label="Nama album baru"
                autoComplete="off"
                className="h-9 w-full min-w-0 rounded-[10px] bg-transparent px-2.5 text-[13px] text-ink outline-none placeholder:text-[#606060] focus-visible:bg-[#f5f5f5] max-md:h-11 max-md:text-base"
                maxLength={NAMA_ALBUM_MAKSIMAL}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Album baru"
                value={nama}
              />
              <button
                aria-label="Buat album"
                className={`${gayaTombolIkon} size-8! disabled:cursor-not-allowed disabled:opacity-40`}
                disabled={!nama.trim()}
                type="submit"
              >
                <HugeiconsIcon aria-hidden="true" icon={Add01Icon} size={18} strokeWidth={1.6} />
              </button>
            </form>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
