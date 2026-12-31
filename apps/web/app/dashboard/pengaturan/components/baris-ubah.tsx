"use client";

import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { TombolPil } from "./potongan";

const halus = { duration: 0.3, ease: [0.22, 1, 0.36, 1] } as const;

/** Satu baris pengaturan yang isiannya terbuka di tempat. */
export function BarisUbah({
  ikon,
  label,
  nilai,
  baru,
  buka,
  redup,
  galat,
  onBuka,
  onSelesai,
  onBatal,
  children,
}: {
  ikon: IconSvgElement;
  label: string;
  /** Yang tampil saat baris tertutup. */
  nilai: string;
  /** Nilainya baru saja diganti dan belum disimpan. */
  baru: boolean;
  buka: boolean;
  /** Baris lain sedang diubah. */
  redup: boolean;
  galat: string | null;
  onBuka: () => void;
  onSelesai: () => void;
  onBatal: () => void;
  children: ReactNode;
}) {
  const wadah = useRef<HTMLDivElement>(null);
  const tombol = useRef<HTMLButtonElement>(null);
  const pernah = useRef(false);

  useEffect(() => {
    if (buka) {
      pernah.current = true;
      const isian = wadah.current?.querySelector<HTMLElement>(
        "input:checked, input:not([type=radio]), textarea",
      );
      isian?.focus();
      if (isian instanceof HTMLInputElement && isian.type !== "radio") isian.select();
    } else if (
      pernah.current &&
      (document.activeElement === document.body ||
        wadah.current?.contains(document.activeElement))
    ) {
      tombol.current?.focus();
    }
  }, [buka]);

  return (
    <div
      className={`relative flex gap-3.5 px-4 py-3 transition-opacity duration-250 not-first:border-t not-first:border-[#f0f0f0] focus-within:opacity-100 hover:opacity-100 motion-reduce:transition-none ${buka ? "items-start" : "items-center"} ${redup ? "opacity-45" : ""}`}
      onKeyDown={(e) => {
        const asal = e.target as HTMLElement;
        // Daftar jam digambar di luar baris. Escape di sana hanya menutup daftarnya.
        if (!buka || !e.currentTarget.contains(asal)) return;
        if (e.key === "Escape" && asal.getAttribute("aria-expanded") !== "true") {
          onBatal();
        } else if (e.key === "Enter" && asal instanceof HTMLInputElement) {
          e.preventDefault();
          onSelesai();
        }
      }}
    >
      <HugeiconsIcon
        aria-hidden="true"
        className={`shrink-0 text-[#4a4a4a] ${buka ? "max-md:my-2.5" : ""}`}
        icon={ikon}
        size={20}
        strokeWidth={1.5}
      />
      <div className="min-w-0 flex-1" ref={wadah}>
        <p
          className={`text-[13px] leading-5 text-[#101010] ${buka ? "max-md:flex max-md:min-h-10 max-md:items-center max-md:pr-24" : ""}`}
        >
          {label}
        </p>
        <AnimatePresence initial={false} mode="popLayout">
          {buka ? (
            <motion.div
              animate={{ height: "auto", opacity: 1 }}
              className="-mx-1 overflow-hidden px-1 max-md:-ml-9.5"
              exit={{ height: 0, opacity: 0 }}
              initial={{ height: 0, opacity: 0 }}
              key="isian"
              transition={halus}
            >
              <div className="pt-2 pb-1">
                {children}
                {galat ? (
                  <p className="mt-1.5 text-[12px] leading-[18px] text-[#8e1f0b]" role="alert">
                    {galat}
                  </p>
                ) : null}
              </div>
            </motion.div>
          ) : (
            <motion.p
              animate={{ opacity: 1 }}
              className="text-[13px] leading-5 text-[#616161] wrap-anywhere"
              exit={{ opacity: 0 }}
              initial={{ opacity: 0 }}
              key="nilai"
              transition={{ duration: 0.15 }}
            >
              <span className={`-mx-1 rounded-md px-1 ${baru ? "nilai-baru" : ""}`}>{nilai}</span>
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <TombolPil
        aria-expanded={buka}
        aria-label={buka ? `Selesai mengubah ${label}` : `Ubah ${label}`}
        // Di ponsel isiannya memakai lebar penuh, jadi tombolnya menumpang di sudut.
        className={`shrink-0 ${buka ? "max-md:absolute max-md:top-3 max-md:right-4" : ""}`}
        gelap={buka}
        onClick={buka ? onSelesai : onBuka}
        ref={tombol}
      >
        {buka ? "Selesai" : "Ubah"}
      </TombolPil>
    </div>
  );
}
