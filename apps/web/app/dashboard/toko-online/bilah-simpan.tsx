"use client";

import { CheckIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AnimatePresence,
  motion,
  useAnimate,
  useReducedMotion,
} from "motion/react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  gayaKapsul,
  gayaKapsulLain,
  gayaKapsulUtama,
  ID_TEMPAT_BILAH,
} from "../components/kapsul-simpan";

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
    <div className="absolute inset-x-0 top-0 flex justify-center px-3">
      <AnimatePresence>
        {berubah || tersimpan ? (
          <motion.div
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -60, scale: 0.75, opacity: 0, transition: { duration: diam ? 0 : 0.25 } }}
            initial={{ y: -60, scale: 0.75, opacity: 0 }}
            transition={
              diam
                ? { duration: 0 }
                : { duration: 0.45, ease: [0.19, 0.91, 0.38, 1] }
            }
          >
            <div
              aria-label="Perubahan halaman"
              className={`${gayaKapsul} pointer-events-auto focus:outline-2 focus:outline-offset-2 focus:outline-[#101010]`}
              ref={kotak}
              role="region"
              tabIndex={-1}
            >
              {berubah ? (
                <>
                  <p className="mr-1.5 min-w-0 truncate text-[13px] font-medium">
                    Perubahan yang belum disimpan
                  </p>
                  <button
                    className={gayaKapsulLain}
                    onClick={onBuang}
                    type="button"
                  >
                    Buang
                  </button>
                  <button
                    className={gayaKapsulUtama}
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
                  className="-ml-2 flex h-7 items-center gap-2 pr-3 text-[13px] font-medium"
                  role="status"
                >
                  <span className="grid size-6 place-items-center rounded-full bg-[#5ed14c] text-[#101010]">
                    <HugeiconsIcon aria-hidden="true" icon={CheckIcon} size={14} strokeWidth={2.2} />
                  </span>
                  Perubahan disimpan
                </p>
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>,
    document.getElementById(ID_TEMPAT_BILAH) ?? document.body,
  );
}
