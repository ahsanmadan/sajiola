"use client";

import {
  motion,
  useReducedMotionConfig,
  useScroll,
  useTransform,
  type Variants,
} from "motion/react";
import { useRef, useSyncExternalStore, type ReactNode } from "react";

export const HALUS = [0.2, 0.8, 0.2, 1] as const;

const tanpaLangganan = () => () => {};

/**
 * Benar bila gerak harus dikurangi. Server tidak tahu setelan perangkat, jadi
 * nilainya baru berlaku setelah hidrasi supaya HTML keduanya sama.
 */
export function useTenang(): boolean {
  const kurangi = useReducedMotionConfig();
  const diKlien = useSyncExternalStore(
    tanpaLangganan,
    () => true,
    () => false,
  );
  return diKlien && Boolean(kurangi);
}

const barisJudul: Variants = {
  turun: {},
  naik: { transition: { staggerChildren: 0.055 } },
};
const kataJudul: Variants = {
  turun: { y: "115%" },
  naik: { y: 0, transition: { duration: 0.75, ease: HALUS } },
};

/** Judul yang katanya naik satu per satu saat pertama kali terlihat. */
export function JudulNaik({
  teks,
  as = "h2",
  className,
  ...lain
}: {
  teks: string;
  as?: "h2" | "p";
  className?: string;
  id?: string;
  "data-atur"?: string;
}) {
  const Elemen = motion[as];
  return (
    // Yang diamati judulnya, karena katanya sendiri masih terpotong bingkai.
    <Elemen
      {...lain}
      className={className}
      initial="turun"
      variants={barisJudul}
      viewport={{ once: true, amount: 0.4 }}
      whileInView="naik"
    >
      {teks.split(/\s+/).map((kata, n) => (
        <span key={n}>
          {n > 0 ? " " : null}
          {/* Bingkai dilebihkan supaya ekor huruf g dan y tidak terpotong. */}
          <span className="-mx-[0.06em] -my-[0.18em] inline-block max-w-full overflow-clip px-[0.06em] py-[0.18em] align-bottom">
            <motion.span className="inline-block max-w-full" variants={kataJudul}>
              {kata}
            </motion.span>
          </span>
        </span>
      ))}
    </Elemen>
  );
}

/** Foto di dalam bingkai yang bergeser lebih lambat daripada halamannya. */
export function FotoLarut({
  children,
  pembuka = false,
}: {
  children: ReactNode;
  /** Benar untuk foto di layar pertama: mulai agak dekat lalu mundur. */
  pembuka?: boolean;
}) {
  const bingkai = useRef<HTMLDivElement>(null);
  const tenang = useTenang();
  const { scrollYProgress } = useScroll({
    target: bingkai,
    offset: pembuka ? ["start start", "end start"] : ["start end", "end start"],
  });
  const y = useTransform(
    scrollYProgress,
    [0, 1],
    pembuka ? ["0%", "16%"] : ["-7%", "7%"],
  );
  return (
    <div className="absolute inset-0 overflow-clip" ref={bingkai}>
      <motion.div
        className={`absolute inset-x-0 ${pembuka || tenang ? "inset-y-0" : "-inset-y-[8%]"}`}
        style={{ y: tenang ? 0 : y }}
      >
        {pembuka ? (
          <motion.div
            animate={{ scale: 1 }}
            className="absolute inset-0"
            initial={{ scale: 1.14 }}
            transition={{ duration: 1.8, ease: HALUS }}
          >
            {children}
          </motion.div>
        ) : (
          children
        )}
      </motion.div>
    </div>
  );
}
