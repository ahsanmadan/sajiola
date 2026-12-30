"use client";

import { Drawer } from "@animate-ui/react/primitives/base-ui/drawer";
import { X } from "@phosphor-icons/react";
import { useCallback, useSyncExternalStore, type ReactNode } from "react";
import { fokus, judul as gayaJudul } from "./gaya";

function usePakaiMedia(query: string) {
  const langganan = useCallback(
    (perbarui: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", perbarui);
      return () => media.removeEventListener("change", perbarui);
    },
    [query],
  );
  return useSyncExternalStore(
    langganan,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Panel geser: dari bawah di ponsel, dari kanan di tablet dan desktop. */
export function Lembar({
  buka,
  onTutup,
  judul,
  atas,
  children,
  kaki,
}: {
  buka: boolean;
  onTutup: () => void;
  judul: string;
  /** Bidang gambar di atas judul. */
  atas?: ReactNode;
  children: ReactNode;
  kaki?: ReactNode;
}) {
  const lebar = usePakaiMedia("(min-width: 768px)");

  return (
    <Drawer.Root
      onOpenChange={(terbuka) => {
        if (!terbuka) onTutup();
      }}
      open={buka}
      swipeDirection={lebar ? "right" : "down"}
    >
      <Drawer.Portal>
        <Drawer.Backdrop className="fixed inset-0 z-50 bg-(--t-tinta)/60" />
        <Drawer.Viewport className="fixed inset-0 z-50 flex items-end justify-center md:items-stretch md:justify-end">
          <Drawer.Popup className="relative flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-[1.75rem] bg-white text-(--t-tinta) outline-none md:h-full md:max-h-none md:w-[30rem] md:rounded-none">
            <Drawer.Close
              aria-label="Tutup"
              className={`absolute top-3 right-3 z-10 grid size-11 cursor-pointer place-items-center rounded-full bg-white text-(--t-tinta) hover:bg-(--t-samar) ${fokus}`}
            >
              <X aria-hidden="true" size={22} weight="bold" />
            </Drawer.Close>
            <Drawer.Content className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              {atas}
              <div className="px-5 pt-5 pb-6 sm:px-7">
                <Drawer.Title
                  className={`${gayaJudul} pr-12 text-[1.875rem] leading-[1.05]`}
                >
                  {judul}
                </Drawer.Title>
                {children}
              </div>
            </Drawer.Content>
            {kaki ? (
              <div className="border-t-2 border-(--t-langganan-muda) px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-7">
                {kaki}
              </div>
            ) : null}
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
