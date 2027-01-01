"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Geist_Mono } from "next/font/google";
import Link from "next/link";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Analitik, Rentang } from "../../_usaha/analitik";
import { formatRupiah } from "../menu/menu-utils";
import { namaToko } from "../toko-online/data";
import { tulisRentang } from "./format";

const mono = Geist_Mono({ subsets: ["latin"], preload: false });

// Kertas maju per baris lalu berhenti sebentar, seperti mesin nota.
const TARIKAN = 11;
const maju = ["102%"];
const waktu = [0];
for (let i = 1; i <= TARIKAN; i++) {
  const letak = `${(102 * (1 - i / TARIKAN)).toFixed(2)}%`;
  maju.push(letak, letak);
  waktu.push((i - 0.4) / TARIKAN, i / TARIKAN);
}

// Tepi kertas bergerigi di atas dan di bawah.
const gerigi: CSSProperties = {
  maskImage:
    "conic-gradient(from 135deg at top, #0000, #000 1deg 89deg, #0000 90deg), conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg)",
  maskPosition: "50% 0, 50% 100%",
  maskSize: "10px 100%",
  maskComposite: "intersect",
};

const garis = "my-2.5 border-t border-dashed border-[#8b877d]";

function Baris({ nama, children }: { nama: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-3 py-[3px]">
      <dt>{nama}</dt>
      <dd className="ml-auto text-right">{children}</dd>
    </div>
  );
}

const Rupiah = ({ n }: { n: number }) => <span className="normal-case">{formatRupiah(n)}</span>;

/** Garis hiasan di kaki nota, polanya mengikuti angka di nota itu. */
function GarisKode({ dari }: { dari: string }) {
  const lebar = dari.replace(/\D/g, "").padEnd(24, "3142").slice(0, 24);
  return (
    <div aria-hidden="true" className="mt-3.5 flex h-9 justify-center gap-[2px]">
      {[...lebar].flatMap((n, i) => [
        <i className="bg-[#1c1b19]" key={i} style={{ width: 1 + (Number(n) % 4) }} />,
        <i className="w-px bg-[#1c1b19]" key={`${i}b`} style={{ marginRight: Number(n) % 3 }} />,
      ])}
    </div>
  );
}

/** Rincian nilai pesanan sebagai nota yang keluar dari mesin cetak. */
export function Nota({ rincian, rentang }: { rincian: Analitik["rincian"]; rentang: Rentang }) {
  const [ulang, setUlang] = useState(0);
  const [mencetak, setMencetak] = useState(false);
  const wadah = useRef<HTMLElement>(null);
  // Di ponsel notanya ada di bawah grafik, jadi baru dicetak saat terlihat.
  const terlihat = useInView(wadah, { once: true, amount: 0.3 });
  const diam = useReducedMotion();
  const periode = tulisRentang(rentang);

  return (
    <section
      aria-labelledby="judul-nota"
      className="relative isolate flex min-w-0 flex-col items-center justify-end overflow-hidden rounded-[20px] bg-[#ededeb] px-5 pt-6"
      ref={wadah}
    >
      <AnimatePresence initial={!diam} mode="wait">
        <motion.div
          animate={
            diam
              ? { y: 0 }
              : terlihat
                ? { y: maju, transition: { duration: 1.9, times: waktu, ease: "linear" } }
                : { y: "102%" }
          }
          className="-mb-2 w-full max-w-[300px] drop-shadow-[0_6px_14px_rgba(0,0,0,0.16)]"
          exit={
            diam
              ? { opacity: 0, transition: { duration: 0 } }
              : {
                  y: "-108%",
                  rotate: -5,
                  transition: { duration: 0.42, ease: [0.5, 0, 0.9, 0.5] },
                }
          }
          initial={diam ? false : { y: "102%" }}
          key={`${periode}-${ulang}`}
          onAnimationComplete={() => setMencetak(false)}
          onAnimationStart={() => setMencetak(!diam && terlihat)}
        >
          <div
            className={`${mono.className} bg-[linear-gradient(90deg,#f1eee6,#fbfaf6_14%,#fdfcf9_62%,#f0ede5)] px-4 pt-6 pb-7 text-xs leading-[18px] text-[#1c1b19] uppercase`}
            style={gerigi}
          >
            <p className="text-center text-[17px] leading-6 font-bold wrap-anywhere">
              {namaToko()}
            </p>
            <h2 className="mt-1.5 text-center font-medium" id="judul-nota">
              Rincian nilai pesanan
            </h2>
            <p className="text-center">{periode}</p>
            <dl>
              <div className={garis} />
              <Baris nama="Langganan"><Rupiah n={rincian.langganan} /></Baris>
              <Baris nama="Katering acara"><Rupiah n={rincian.acara} /></Baris>
              {rincian.keduanya > 0 ? (
                <Baris nama="Menu untuk keduanya"><Rupiah n={rincian.keduanya} /></Baris>
              ) : null}
              <Baris nama="Ongkir"><Rupiah n={rincian.ongkir} /></Baris>
              {rincian.pajak > 0 ? (
                <Baris nama="Pajak"><Rupiah n={rincian.pajak} /></Baris>
              ) : null}
              <div className="mt-2.5 border-y-[3px] border-double border-[#1c1b19] py-1.5 text-[15px] leading-6 font-bold">
                <Baris nama="Total"><Rupiah n={rincian.total} /></Baris>
              </div>
              <div className="h-2.5" />
              <Baris nama="Rata-rata pesanan">
                {rincian.rataRata === null ? "Belum ada" : <Rupiah n={rincian.rataRata} />}
              </Baris>
              <Baris nama="Menunggu konfirmasi">
                {rincian.menunggu.jumlah > 0 ? (
                  <Link
                    className="rounded-sm font-bold underline underline-offset-[3px] hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    href="/dashboard/pesanan"
                  >
                    {rincian.menunggu.jumlah} pesanan
                  </Link>
                ) : (
                  "Tidak ada"
                )}
              </Baris>
              <Baris nama="Ditolak">
                {rincian.ditolak.jumlah > 0 ? `${rincian.ditolak.jumlah} pesanan` : "Tidak ada"}
              </Baris>
            </dl>
            <div className={garis} />
            <p className="text-center text-balance">
              Dari pesanan yang diterima. Bukan uang masuk.
            </p>
            <GarisKode dari={`${rincian.total}${rentang.dari}${rentang.sampai}`} />
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 flex h-[68px] w-[calc(100%+16px)] max-w-[348px] shrink-0 items-center justify-between rounded-t-2xl bg-[linear-gradient(#3a3a3a,#1d1d1d_5px,#141414)] px-5 shadow-[0_-5px_12px_rgba(0,0,0,0.22)]">
        <span aria-hidden="true" className="flex items-center gap-2.5">
          <span
            className={`size-2 rounded-full transition-colors duration-200 ${
              mencetak
                ? "animate-pulse bg-[#92dd48] shadow-[0_0_8px_#92dd48] [animation-duration:0.34s]"
                : "bg-[#5a5a5a]"
            }`}
          />
          <span className={`${mono.className} text-[11px] text-[#a8a8a8]`}>
            {mencetak ? "Mencetak" : "Siap"}
          </span>
        </span>
        <button
          className="h-8 cursor-pointer rounded-lg bg-[#333] px-3 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_2px_0_#050505] transition-[translate,box-shadow,background-color] duration-100 hover:bg-[#404040] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:translate-y-0.5 active:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] max-md:h-10 motion-reduce:transition-none"
          onClick={() => setUlang((n) => n + 1)}
          type="button"
        >
          Cetak ulang
        </button>
      </div>
    </section>
  );
}
