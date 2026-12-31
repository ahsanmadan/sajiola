"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const LAMA = 240;

/** Isian pendek yang terbuka tepat di bawah pemicunya, tanpa menutupi halaman. */
export function IsianDiTempat({
  buka,
  onTutup,
  judul,
  children,
  footer,
  className = "",
}: {
  buka: boolean;
  onTutup: () => void;
  judul: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  const wadah = useRef<HTMLDivElement>(null);
  const [tampil, setTampil] = useState(buka);
  if (buka && !tampil) setTampil(true);

  // Tetap digambar sampai gerak menutupnya selesai.
  useEffect(() => {
    if (buka) return;
    const jeda = window.setTimeout(() => setTampil(false), LAMA);
    return () => window.clearTimeout(jeda);
  }, [buka]);

  useEffect(() => {
    const isi = wadah.current;
    if (!buka || !isi) return;
    const pemicu = document.activeElement;
    isi
      .querySelector<HTMLElement>(
        "input:not([type=hidden]):not(:disabled), textarea:not(:disabled), button:not(:disabled)",
      )
      ?.focus();
    const jeda = window.setTimeout(() => isi.scrollIntoView({ block: "nearest" }), LAMA);
    return () => {
      window.clearTimeout(jeda);
      const kini = document.activeElement;
      if (
        (kini === document.body || isi.contains(kini)) &&
        pemicu instanceof HTMLElement &&
        pemicu.isConnected
      ) {
        pemicu.focus();
      }
    };
  }, [buka]);

  if (!buka && !tampil) return null;
  return (
    <div
      className={`grid transition-[grid-template-rows,opacity] duration-[240ms] ease-[cubic-bezier(0.2,0.8,0,1)] motion-reduce:transition-none ${
        buka ? "grid-rows-[1fr] starting:grid-rows-[0fr] starting:opacity-0" : "grid-rows-[0fr] opacity-0"
      }`}
      inert={!buka}
    >
      <div className="min-h-0 overflow-hidden">
        <div
          aria-label={judul}
          className={`bg-[#fafafa] p-4 ${className}`}
          onKeyDown={(e) => {
            const asal = e.target as HTMLElement;
            // Daftar pilihan dan kalender digambar di luar wadah. Escape di sana hanya menutup daftarnya.
            if (
              e.key !== "Escape" ||
              !e.currentTarget.contains(asal) ||
              asal.getAttribute("aria-expanded") === "true"
            ) {
              return;
            }
            e.stopPropagation();
            onTutup();
          }}
          ref={wadah}
          role="group"
        >
          {children}
          {footer ? <div className="mt-4 flex flex-wrap justify-end gap-2">{footer}</div> : null}
        </div>
      </div>
    </div>
  );
}
