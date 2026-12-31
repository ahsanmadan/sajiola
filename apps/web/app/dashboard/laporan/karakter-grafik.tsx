"use client";

import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { IdMetrik } from "../../_usaha/analitik";

const TINGGI = 60;
// Lebar mengikuti gambar aslinya pada tinggi 60 px.
const karakter = {
  nasi: 67, kotak: 66, telur: 69, cabai: 42, sendok: 51, teh: 47,
} as const;
type Nama = keyof typeof karakter;
const pemeran: Record<IdMetrik, Nama> = {
  nilai: "nasi",
  pesanan: "kotak",
  porsi: "sendok",
  pelanggan: "telur",
};

/** Berjalan di garis grafik, melompat di angka tertinggi, tidur di angka nol. */
export function KarakterGrafik({
  metrik,
  tuju,
  tinggiDi,
  titikDi,
  seri,
  puncak,
  lompat,
  bentuk,
}: {
  metrik: IdMetrik;
  /** Letak mendatar yang dikejar, dalam px. */
  tuju: MotionValue<number>;
  tinggiDi: (x: number) => number;
  titikDi: (x: number) => number;
  seri: number[];
  puncak: number;
  /** Bertambah setiap grafik ditekan. */
  lompat: number;
  /** Berubah bila bentuk garisnya berubah. */
  bentuk: string;
}) {
  const diam = useReducedMotion();
  const badan = useRef<HTMLDivElement>(null);
  const lompatLalu = useRef(lompat);
  const x = useSpring(tuju, { stiffness: 190, damping: 26, mass: 0.7 });
  const y = useMotionValue(tinggiDi(tuju.get()));
  const laju = useVelocity(x);
  const miring = useTransform(laju, [-900, 0, 900], [-13, 0, 13]);
  const hadap = useMotionValue(1);
  const [di, setDi] = useState(() => titikDi(tuju.get()));

  const ikuti = (v: number) => {
    y.set(tinggiDi(v));
    setDi(titikDi(v));
  };
  useMotionValueEvent(x, "change", ikuti);
  useMotionValueEvent(laju, "change", (v) => {
    if (Math.abs(v) > 40) hadap.set(v < 0 ? -1 : 1);
  });
  useMotionValueEvent(tuju, "change", (v) => {
    if (diam) x.jump(v);
  });

  const terbaru = useRef({ tinggiDi, titikDi });
  useEffect(() => {
    terbaru.current = { tinggiDi, titikDi };
  });
  useEffect(() => {
    const v = x.get();
    setDi(terbaru.current.titikDi(v));
    const gerak = animate(y, terbaru.current.tinggiDi(v), {
      duration: diam ? 0 : 0.45,
      ease: [0.2, 0.8, 0, 1],
    });
    return () => gerak.stop();
  }, [bentuk, diam, x, y]);

  const kosong = !seri[di];
  const tertinggi = di === puncak && !kosong;
  const tampil: Nama = kosong ? "teh" : tertinggi ? "cabai" : pemeran[metrik];

  useEffect(() => {
    const ditekan = lompat !== lompatLalu.current;
    lompatLalu.current = lompat;
    if (diam || (!tertinggi && !ditekan)) return;
    const gerak = badan.current!.animate(
      [
        { transform: "none" },
        { transform: "scale(1.1,.86)", offset: 0.16 },
        { transform: "translateY(-22px) scale(.95,1.07)", offset: 0.46 },
        { transform: "scale(1.08,.9)", offset: 0.76 },
        { transform: "none" },
      ],
      { duration: 620, easing: "ease-out" },
    );
    return () => gerak.cancel();
  }, [tertinggi, lompat, diam]);

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 size-0"
      style={{ x, y }}
    >
      <div className="origin-bottom" ref={badan}>
        <motion.div className="relative" style={{ rotate: kosong ? 0 : miring, scaleX: hadap }}>
          {[...new Set<Nama>([pemeran[metrik], "cabai", "teh"])].map((nama) => (
            // eslint-disable-next-line @next/next/no-img-element -- gambar kecil bertumpuk, tidak perlu dioptimalkan
            <img
              alt=""
              className={`absolute bottom-0 max-w-none -translate-x-1/2 transition-opacity duration-200 motion-reduce:transition-none ${nama === tampil ? "" : "opacity-0"}`}
              height={TINGGI}
              key={nama}
              src={`/assets/laporan/${nama}.webp`}
              width={karakter[nama]}
            />
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
}
