"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useRef } from "react";
import { Galeri, type ModePilih } from "./galeri-gambar";

/** Jendela untuk memilih gambar dari galeri usaha atau mengunggah yang baru. */
export function PilihGambar({ buka, ...pilih }: ModePilih & { buka: boolean }) {
  const popup = useRef<HTMLDivElement>(null);
  return (
    <Dialog.Root onOpenChange={(terbuka) => !terbuka && pilih.onTutup()} open={buka}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-200 starting:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup
          className="fixed inset-x-0 top-14 bottom-0 z-50 m-auto flex flex-col overflow-hidden rounded-t-[26px] bg-white text-ink shadow-[0_24px_80px_rgba(0,0,0,0.24)] outline-none transition-[translate,scale,opacity] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] starting:translate-y-10 starting:scale-[0.97] starting:opacity-0 data-ending-style:translate-y-6 data-ending-style:opacity-0 data-ending-style:duration-150 motion-reduce:transition-none md:inset-0 md:h-[min(720px,calc(100dvh-48px))] md:w-[min(960px,calc(100%-48px))] md:rounded-[26px]"
          // Fokus ke jendelanya, supaya papan ketik ponsel tidak langsung muncul.
          initialFocus={popup}
          ref={popup}
        >
          <Galeri pilih={pilih} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
