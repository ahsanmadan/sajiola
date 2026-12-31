"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRef, type ReactNode } from "react";
import { gayaTombolIkon } from "./bagian-formulir";

/** Panel dari kanan untuk isian panjang dan rincian. Di ponsel memenuhi layar. */
export function PanelSamping({
  buka,
  onTutup,
  judul,
  children,
  footer,
  lebar = false,
}: {
  buka: boolean;
  onTutup: () => void;
  judul: string;
  children: ReactNode;
  footer?: ReactNode;
  lebar?: boolean;
}) {
  const isi = useRef<HTMLDivElement>(null);
  return (
    <Dialog.Root
      onOpenChange={(terbuka) => {
        if (!terbuka) onTutup();
      }}
      open={buka}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/30 transition-opacity duration-200 starting:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup
          className={`fixed inset-y-0 right-0 z-50 flex w-full flex-col bg-white text-ink shadow-[0_0_48px_rgba(0,0,0,0.16)] outline-none transition-[translate,opacity] duration-[260ms] ease-[cubic-bezier(0.2,0.8,0,1)] starting:translate-x-8 starting:opacity-0 data-ending-style:translate-x-8 data-ending-style:opacity-0 motion-reduce:transition-none md:inset-y-2 md:right-2 md:rounded-[20px] ${
            lebar ? "md:w-[min(760px,calc(100vw-1rem))]" : "md:w-[440px]"
          }`}
          initialFocus={() =>
            isi.current?.querySelector<HTMLElement>(
              "input:not([type=hidden]):not(:disabled), textarea:not(:disabled), [data-slot=select-trigger]:not(:disabled)",
            ) ?? true
          }
        >
          <div className="flex min-h-14 shrink-0 items-center justify-between gap-3 border-b border-line py-2 pr-3 pl-5">
            <Dialog.Title className="min-w-0 text-[15px] leading-6 font-semibold text-ink">
              {judul}
            </Dialog.Title>
            <Dialog.Close aria-label="Tutup" className={gayaTombolIkon}>
              <HugeiconsIcon aria-hidden="true" icon={Cancel01Icon} size={16} strokeWidth={1.5} />
            </Dialog.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4" ref={isi}>
            {children}
          </div>
          {footer ? (
            <div className="flex shrink-0 justify-end gap-2 border-t border-line px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              {footer}
            </div>
          ) : null}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
