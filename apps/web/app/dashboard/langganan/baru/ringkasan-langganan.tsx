"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export function RingkasanLangganan({
  baris,
}: {
  baris: { label: string; nilai: string | null }[];
}) {
  const diam = useReducedMotion();

  return (
    <section>
      <h2 className="text-[13px] font-medium text-ink">Ringkasan</h2>
      <dl className="mt-2">
        {baris.map(({ label, nilai }) => (
          <div
            className="-mx-2 flex h-7 items-center justify-between gap-4 rounded-lg px-2 transition-colors hover:bg-[#f5f5f5] motion-reduce:transition-none"
            key={label}
          >
            <dt className="text-[13px] text-muted">{label}</dt>
            <dd className="relative min-w-0 text-right text-[13px] tabular-nums text-ink">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  animate={{ x: 0, opacity: 1 }}
                  className={`block ${nilai === null ? "text-muted" : ""}`}
                  exit={{ x: -6, opacity: 0 }}
                  initial={diam ? false : { x: 6, opacity: 0 }}
                  key={nilai ?? "belum-diisi"}
                  transition={{ duration: diam ? 0 : 0.15 }}
                >
                  {nilai ?? "Belum diisi"}
                </motion.span>
              </AnimatePresence>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
