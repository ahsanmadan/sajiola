"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRef } from "react";
import type { PorsiHari } from "../../_usaha/analitik";
import { alamatHarian } from "../langganan/bagian";
import { angka, hariPendek, tanggalPendek, tulisHari } from "./format";
import { Wajah } from "./podium";

const TINGGI = 177;
/** Batang paling pendek, supaya piringnya tetap punya alas. */
const TERENDAH = 30;

export const totalHari = (h: PorsiHari) => h.langganan + h.acara;

/** Porsi per hari, dengan menu terbanyak hari itu di puncak batangnya. */
export function BatangPorsi({
  hari,
  foto,
}: {
  hari: PorsiHari[];
  foto: (namaMenu: string) => string | undefined;
}) {
  const wadah = useRef<HTMLOListElement>(null);
  const terlihat = useInView(wadah, { once: true, amount: 0.4 });
  const diam = useReducedMotion();
  const tampil = diam || terlihat;
  const terbesar = Math.max(1, ...hari.map(totalHari));

  return (
    <>
      <ol className="group/daftar mt-auto grid min-h-[300px] grid-cols-7 items-end pt-4" ref={wadah}>
        {hari.map((h, i) => {
          const total = totalHari(h);
          const tunda = i * 0.07;
          return (
            <li className="min-w-0" key={h.tanggal}>
              <Link
                aria-label={`${tulisHari(h.tanggal)}: ${total} porsi, ${h.langganan} langganan dan ${h.acara} acara${h.menu ? `, terbanyak ${h.menu}` : ""}. Buka jadwal.`}
                className="group/hari relative flex flex-col items-center rounded-xl no-underline transition-opacity duration-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none md:group-has-[a:hover]/daftar:opacity-40 md:hover:opacity-100!"
                href={alamatHarian(h.tanggal)}
              >
                <span className={`text-base leading-5 tabular-nums ${total > 0 ? "font-semibold text-ink" : "text-[#767676]"}`}>
                  {angka(total)}
                </span>
                {total > 0 ? (
                  <>
                    <motion.span
                      animate={tampil ? { scale: 1 } : { scale: 0.3 }}
                      className="relative z-10 mt-[5px] -mb-5 max-sm:-mb-3.5"
                      initial={diam ? false : { scale: 0.3 }}
                      transition={
                        diam ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 17, delay: tunda + 0.15 }
                      }
                    >
                      <Wajah
                        className="max-sm:size-[38px]! max-sm:text-xs!"
                        foto={h.menu ? foto(h.menu) : undefined}
                        nama={h.menu ?? ""}
                        sisi={58}
                      />
                    </motion.span>
                    <motion.span
                      animate={{ height: tampil ? Math.max(TERENDAH, (total / terbesar) * TINGGI) : TERENDAH }}
                      className="flex w-[86%] max-w-28 flex-col gap-0.5 overflow-hidden rounded-t-[14px] max-sm:rounded-t-[10px]"
                      initial={false}
                      transition={
                        diam ? { duration: 0 } : { duration: 0.8, delay: tunda, ease: [0.22, 1, 0.36, 1] }
                      }
                    >
                      {h.acara > 0 ? <span className="bg-maskot" style={{ flexGrow: h.acara }} /> : null}
                      {h.langganan > 0 ? <span className="bg-[#101010]" style={{ flexGrow: h.langganan }} /> : null}
                    </motion.span>
                  </>
                ) : (
                  <span className="my-2 size-[58px] rounded-full border-2 border-dashed border-[#c4c4c0] max-sm:size-[38px]" />
                )}
                <span className="w-full border-t border-line pt-2.5 text-center text-[13px] leading-[18px] text-[#4a4a4a] max-sm:text-xs">
                  <span className="block font-medium whitespace-nowrap text-ink">
                    {i === 0 ? "Hari ini" : hariPendek(h.tanggal)}
                  </span>
                  <span className="whitespace-nowrap tabular-nums">{tanggalPendek(h.tanggal)}</span>
                </span>
                {total > 0 ? (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1 hidden w-max max-w-56 -translate-x-1/2 rounded-xl bg-[#101010] px-3 py-2 text-left text-[13px] leading-5 text-white shadow-[0_8px_24px_rgba(0,0,0,0.18)] md:group-hover/hari:block md:group-focus-visible/hari:block"
                  >
                    <span className="block font-semibold">{angka(total)} porsi</span>
                    <span className="block text-white/80">
                      {h.langganan} langganan, {h.acara} acara
                    </span>
                    {h.menu ? <span className="block text-white/80">Terbanyak {h.menu}</span> : null}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ol>
      <ul className="mt-4 flex flex-wrap gap-x-[18px] gap-y-1 text-[13px] leading-5 text-[#4a4a4a]">
        <li className="flex items-center gap-[7px]">
          <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-[#101010]" />
          Langganan, {angka(hari.reduce((n, h) => n + h.langganan, 0))} porsi
        </li>
        <li className="flex items-center gap-[7px]">
          <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-maskot" />
          Katering acara, {angka(hari.reduce((n, h) => n + h.acara, 0))} porsi
        </li>
      </ul>
    </>
  );
}
