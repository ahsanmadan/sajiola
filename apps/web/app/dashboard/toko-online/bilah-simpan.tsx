"use client";

import { Check } from "@phosphor-icons/react";
import {
  AnimatePresence,
  motion,
  useAnimate,
  useReducedMotion,
} from "motion/react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { fokus } from "./gaya";

const tombol = `inline-flex h-8 cursor-pointer items-center rounded-full px-3.5 text-[13px] leading-5 font-semibold transition-colors max-md:h-11 ${fokus} focus-visible:outline-white`;

/**
 * Muncul saat ada perubahan. Selama belum disimpan, tautan ke halaman lain
 * ditahan dan muat ulang ditanyakan dulu.
 */
// shortcut: tombol kembali bawaan browser tidak tertahan, karena App Router belum
// menyediakan penahan navigasi.
export function BilahSimpan({
  berubah,
  onBuang,
  onSimpan,
}: {
  berubah: boolean;
  onBuang: () => void;
  /** `false` bila belum tersimpan. */
  onSimpan: () => boolean;
}) {
  const [tersimpan, setTersimpan] = useState(false);
  const [kotak, gerakkan] = useAnimate<HTMLDivElement>();
  const diam = useReducedMotion();

  useEffect(() => {
    if (!tersimpan) return;
    const jeda = window.setTimeout(() => setTersimpan(false), 1400);
    return () => window.clearTimeout(jeda);
  }, [tersimpan]);

  useEffect(() => {
    if (!berubah) return;
    const tahanMuat = (e: BeforeUnloadEvent) => e.preventDefault();
    const tahanKlik = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const a = (e.target as Element).closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement) || a.target === "_blank") return;
      if (new URL(a.href).pathname === window.location.pathname) return;
      e.preventDefault();
      e.stopPropagation();
      kotak.current?.focus();
      if (!diam && kotak.current) {
        void gerakkan(
          kotak.current,
          { x: [0, -10, 10, -6, 6, 0] },
          { duration: 0.4 },
        );
      }
    };
    window.addEventListener("beforeunload", tahanMuat);
    // Di window, supaya lebih dulu dari penangan tautan Next.
    window.addEventListener("click", tahanKlik, true);
    return () => {
      window.removeEventListener("beforeunload", tahanMuat);
      window.removeEventListener("click", tahanKlik, true);
    };
  }, [berubah, diam, gerakkan, kotak]);

  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-3">
      <AnimatePresence>
        {berubah || tersimpan ? (
          <motion.div
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -80, opacity: 0 }}
            initial={{ y: -80, opacity: 0 }}
            transition={
              diam
                ? { duration: 0 }
                : { type: "spring", stiffness: 420, damping: 32 }
            }
          >
            <div
              aria-label="Perubahan halaman"
              className="pointer-events-auto flex min-h-12 flex-wrap items-center justify-center gap-2 rounded-full bg-[#1a1a1a] py-1.5 pr-2 pl-4 text-white shadow-[0_8px_32px_rgba(0,0,0,0.28)] focus:outline-2 focus:outline-offset-2 focus:outline-[#1a1a1a]"
              ref={kotak}
              role="region"
              tabIndex={-1}
            >
              {berubah ? (
                <>
                  <p className="mr-2 text-[13px] leading-5">
                    Perubahan belum disimpan
                  </p>
                  <button
                    className={`${tombol} bg-white/15 hover:bg-white/25`}
                    onClick={onBuang}
                    type="button"
                  >
                    Buang
                  </button>
                  <button
                    className={`${tombol} bg-white text-[#101010] hover:bg-[#e6e6e6]`}
                    onClick={() => {
                      if (onSimpan()) setTersimpan(true);
                    }}
                    type="button"
                  >
                    Simpan
                  </button>
                </>
              ) : (
                <p
                  className="flex items-center gap-2 py-1.5 pr-2 text-[13px] leading-5"
                  role="status"
                >
                  <Check aria-hidden="true" size={16} weight="bold" />
                  Tersimpan
                </p>
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>,
    document.body,
  );
}
