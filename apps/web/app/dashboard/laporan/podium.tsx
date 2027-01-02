"use client";

import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { motion, useInView, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useId, useRef, useState } from "react";
import type { Peringkat } from "../../_usaha/analitik";
import { gayaTombolUtama, tulisInisial } from "../components/bagian-formulir";
import { formatRupiah } from "../menu/menu-utils";
import { rupiahRingkas } from "./format";

/** Separuh tinggi satu baris: sebanyak itu baris keempat mengintip. */
const INTIP = 32;
/** Cukup untuk gerak masuk saat dibuka. Selebihnya baru digambar setelah diminta. */
const SIAP = 9;
const halus = [0.22, 1, 0.36, 1] as const;

// Urutan bacanya tetap 1, 2, 3. Yang pertama digeser ke tengah lewat `order`.
const anakTangga = [
  { letak: "order-2", tinggi: "h-[192px] bg-[#101010] text-white", sisi: 88, redup: "text-[#c9c9c9]" },
  { letak: "order-1", tinggi: "h-[168px] bg-[#ececea] text-ink", sisi: 66, redup: "text-[#4a4a4a]" },
  { letak: "order-3", tinggi: "h-[150px] bg-[#ececea] text-ink", sisi: 66, redup: "text-[#4a4a4a]" },
];

/** Foto bulat, atau inisial bila belum ada fotonya. */
export function Wajah({
  nama,
  foto,
  sisi,
  gelap,
  className = "",
}: {
  nama: string;
  foto?: string;
  sisi: number;
  gelap?: boolean;
  className?: string;
}) {
  const ukuran = { width: sisi, height: sisi };
  return foto ? (
    <Image
      alt=""
      className={`shrink-0 rounded-full object-cover ${className}`}
      height={sisi}
      src={foto}
      style={ukuran}
      unoptimized={!foto.startsWith("/")}
      width={sisi}
    />
  ) : (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full font-semibold ${gelap ? "bg-[#101010] text-white" : "bg-[#e3e3e0] text-ink"} ${className}`}
      style={{ ...ukuran, fontSize: sisi * 0.34 }}
    >
      {tulisInisial(nama)}
    </span>
  );
}

/** Tiga teratas di podium. Yang keempat mengintip sampai sisanya dibuka. */
export function Podium({
  daftar,
  satuan,
  sebutan,
  foto,
}: {
  daftar: Peringkat[];
  satuan: (p: Peringkat) => string;
  /** Untuk pembaca layar, misalnya "menu". */
  sebutan: string;
  foto?: (p: Peringkat) => string | undefined;
}) {
  const [buka, setBuka] = useState(false);
  const [semua, setSemua] = useState(false);
  const wadah = useRef<HTMLDivElement>(null);
  const tombol = useRef<HTMLButtonElement>(null);
  const terlihat = useInView(wadah, { once: true, amount: 0.3 });
  const diam = useReducedMotion();
  const idSisa = useId();
  const sisa = daftar.slice(3);

  return (
    <div ref={wadah}>
      <ol className="flex h-[278px] items-end justify-center gap-2 overflow-hidden max-sm:gap-1.5">
        {daftar.slice(0, 3).map((p, i) => {
          const { letak, tinggi, sisi, redup } = anakTangga[i]!;
          // Yang ketiga naik lebih dulu, juaranya terakhir.
          const tunda = (2 - i) * 0.12;
          const tampil = diam || terlihat;
          return (
            <motion.li
              animate={tampil ? { y: 0 } : { y: "100%" }}
              className={`flex min-w-0 flex-1 flex-col items-center text-center ${letak} ${i === 0 ? "max-w-[240px] grow-[1.12]" : "max-w-[214px]"}`}
              initial={diam ? false : { y: "100%" }}
              key={p.id}
              transition={diam ? { duration: 0 } : { duration: 0.7, delay: tunda, ease: halus }}
            >
              <motion.span
                animate={tampil ? { scale: 1 } : { scale: 0.4 }}
                className="relative z-10 -mb-[22px]"
                initial={diam ? false : { scale: 0.4 }}
                transition={
                  diam ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 17, delay: tunda + 0.25 }
                }
              >
                <Wajah foto={foto?.(p)} gelap={i === 0} nama={p.nama} sisi={sisi} />
              </motion.span>
              <div className={`flex w-full flex-col items-center rounded-t-[14px] px-2 pt-7 max-sm:px-1.5 ${tinggi}`}>
                <span className="sr-only">Peringkat {i + 1}:</span>
                <span className="line-clamp-2 max-w-full text-[13px] leading-[17px] font-medium wrap-anywhere" title={p.nama}>
                  {p.nama}
                </span>
                <span aria-hidden="true" className="mt-0.5 text-[15px] leading-5 font-semibold whitespace-nowrap tabular-nums" title={formatRupiah(p.nilai)}>
                  {rupiahRingkas(p.nilai)}
                </span>
                <span className="sr-only">{formatRupiah(p.nilai)}</span>
                <span className={`text-[13px] leading-[18px] whitespace-nowrap tabular-nums ${redup}`}>{satuan(p)}</span>
                <span aria-hidden="true" className="mt-auto pb-2 text-[30px] leading-[34px] font-semibold tracking-[-0.05em]">
                  {i + 1}
                </span>
              </div>
            </motion.li>
          );
        })}
      </ol>

      {sisa.length > 0 ? (
        <>
          <motion.div
            animate={{ height: buka ? "auto" : INTIP }}
            className="relative overflow-hidden"
            id={idSisa}
            inert={!buka}
            initial={false}
            onAnimationComplete={() => {
              if (!buka) setSemua(false);
              // Setelah daftar panjang diringkas, tombolnya jangan hilang dari layar.
              if (document.activeElement === tombol.current) {
                tombol.current?.scrollIntoView({ block: "nearest" });
              }
            }}
            transition={diam ? { duration: 0 } : { duration: 0.5, ease: halus }}
          >
            <ol start={4}>
              {(semua ? sisa : sisa.slice(0, SIAP)).map((p, i) => (
                <li
                  className={`flex min-h-16 items-center gap-3 border-t border-[#ededed] py-2 text-sm leading-5 transition-[opacity,filter,translate] duration-300 motion-reduce:transition-none max-sm:gap-2.5 ${
                    buka ? "" : i === 0 ? "opacity-85 blur-[2.5px]" : "translate-y-4 opacity-0"
                  }`}
                  key={p.id}
                  style={{ transitionDelay: buka ? `${Math.min(i, 8) * 40}ms` : "0ms" }}
                >
                  <span className="min-w-4 text-[#4a4a4a] tabular-nums">{i + 4}</span>
                  <Wajah foto={foto?.(p)} nama={p.nama} sisi={38} />
                  <span className="min-w-0 flex-1 font-medium wrap-anywhere text-ink">{p.nama}</span>
                  <span className="shrink-0 text-right tabular-nums sm:flex sm:gap-3">
                    <span className="block font-semibold text-ink">{formatRupiah(p.nilai)}</span>
                    <span className="block min-w-[74px] text-[13px] text-[#4a4a4a]">{satuan(p)}</span>
                  </span>
                </li>
              ))}
            </ol>
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-linear-to-b from-white/0 from-40% to-white/90 transition-opacity duration-300 motion-reduce:transition-none ${buka ? "opacity-0" : ""}`}
            />
          </motion.div>
          <div
            className={`relative z-10 flex justify-center transition-[margin] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${buka ? "mt-3" : "-mt-8 max-md:-mt-9"}`}
          >
            <button
              aria-controls={idSisa}
              aria-expanded={buka}
              className={`${gayaTombolUtama} group/podium ring-3 ring-white focus-visible:outline-offset-4! scroll-mt-24 scroll-mb-6 gap-1.5 pr-2.5!`}
              onClick={() => {
                setSemua(true);
                setBuka(!buka);
              }}
              ref={tombol}
              type="button"
            >
              {buka ? "Ringkas" : `${sisa.length} lagi`}
              <span className="sr-only"> {buka ? `ke 3 ${sebutan} teratas` : sebutan}</span>
              <HugeiconsIcon
                aria-hidden="true"
                className={`transition-transform duration-300 motion-reduce:transition-none ${buka ? "rotate-180" : "group-hover/podium:translate-y-0.5"}`}
                icon={ArrowDown01Icon}
                size={18}
                strokeWidth={2}
              />
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}
