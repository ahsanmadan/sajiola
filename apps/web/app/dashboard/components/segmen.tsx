"use client";

import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { motion, useReducedMotion } from "motion/react";
import { useId } from "react";

/** Pilihan satu dari beberapa. Penandanya bergeser ke pilihan yang ditekan. */
export function Segmen<T extends string>({
  label,
  nilai,
  pilihan,
  onUbah,
  className = "",
}: {
  label: string;
  nilai: T;
  pilihan: readonly { nilai: T; label: string; ikon?: IconSvgElement }[];
  onUbah: (nilai: T) => void;
  className?: string;
}) {
  const id = useId();
  const diam = useReducedMotion();
  return (
    <div
      aria-label={label}
      className={`isolate inline-flex w-max max-w-full items-center rounded-full bg-[#eceeec] p-0.5 ${className}`}
      role="group"
    >
      {pilihan.map((p) => {
        const aktif = p.nilai === nilai;
        return (
          <button
            aria-pressed={aktif}
            className={`relative inline-flex h-7 min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-md:h-9 motion-reduce:transition-none ${aktif ? "text-ink" : "text-muted hover:text-ink"}`}
            key={p.nilai}
            onClick={() => onUbah(p.nilai)}
            type="button"
          >
            {aktif ? (
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 -z-10 rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.14)]"
                layoutId={id}
                transition={diam ? { duration: 0 } : { type: "spring", stiffness: 480, damping: 36 }}
              />
            ) : null}
            {p.ikon ? <HugeiconsIcon aria-hidden="true" icon={p.ikon} size={16} strokeWidth={1.5} /> : null}
            {p.label}
          </button>
        );
      })}
    </div>
  );
}
