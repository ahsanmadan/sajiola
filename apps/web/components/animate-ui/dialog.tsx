"use client";

import {
  Dialog as DialogUI,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@ui-sdk/react/dialog";
import { X } from "@phosphor-icons/react";
import type { ReactNode } from "react";

export function Dialog({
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
  return (
    <DialogUI
      onOpenChange={(terbuka) => {
        if (!terbuka) onTutup();
      }}
      open={buka}
    >
      <DialogBackdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none" />
      <DialogContent
        className={`z-50 max-h-[calc(100dvh-2rem)] origin-(--transform-origin) gap-0 overflow-y-auto rounded-[20px] border-0 bg-white shadow-[0_16px_48px_rgba(0,0,0,0.24)] transition-[opacity,scale] duration-200 ease-out focus:outline-none data-starting-style:scale-[0.98] data-starting-style:opacity-0 data-ending-style:scale-[0.98] data-ending-style:opacity-0 motion-reduce:transition-none ${
          lebar
            ? "w-[min(980px,calc(100vw-2rem))] p-6"
            : "w-[min(620px,calc(100vw-2rem))] p-5"
        }`}
        initialFocus="content"
      >
        <div className="flex items-start justify-between gap-4">
          <DialogTitle className="text-[16px] leading-6 font-semibold text-[#101010]">
            {judul}
          </DialogTitle>
          <DialogClose
            aria-label="Tutup"
            className="-mt-1 -mr-1 grid size-8 shrink-0 place-items-center rounded-full text-[#4a4a4a] transition-colors hover:bg-[#f2f2f2] hover:text-[#101010] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]"
          >
            <X aria-hidden="true" size={16} />
          </DialogClose>
        </div>
        <div className="mt-4">{children}</div>
        {footer ? (
          <div className="mt-5 flex justify-end gap-2">{footer}</div>
        ) : null}
      </DialogContent>
    </DialogUI>
  );
}
