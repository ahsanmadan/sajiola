"use client";

import { Bag, CaretDown, MagnifyingGlass, User } from "@phosphor-icons/react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { fokus, gayaLatar, judul, tepi } from "../../_pelanggan/gaya";
import { HALUS } from "../../_pelanggan/gerak";
import type { Bagian } from "../../_pelanggan/halaman";
import { LogoToko } from "../../_pelanggan/kepala";
import { kategoriDari } from "../bagian/kategori";
import { useEtalase } from "../bagian/konteks";
import { alamatToko } from "./data-toko";
import { FotoMenu } from "./petak-menu";
import { ID_CARI } from "./saring-menu";

export const ID_KERANJANG = "tombol-keranjang";

const ikon =
  "relative grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-inherit transition-[background-color,scale] duration-200 hover:bg-current/12 active:scale-90";

/**
 * Kepala toko. Menempel di atas, menyingkir saat halaman digulir turun, dan
 * kembali saat digulir naik. `menimpa` membuatnya tembus di atas foto pembuka.
 */
export function KepalaEtalase({
  bagian,
  nama,
  menimpa,
  jumlahKeranjang,
  tampilkan,
  onKeranjang,
}: {
  bagian: Bagian<"kepala">;
  nama: string;
  /** Latar foto pembuka yang ditimpa, atau `null`. */
  menimpa: Bagian["latar"] | null;
  jumlahKeranjang: number;
  /** Bertambah setiap kali kepala harus terlihat lagi. */
  tampilkan: number;
  /** Kosong bila toko sedang tidak menerima pesanan. */
  onKeranjang?: () => void;
}) {
  const { toko, tersedia, saring, diEditor } = useEtalase();
  const kategori = kategoriDari(toko.katalog);
  const [buka, setBuka] = useState(false);
  const [sorot, setSorot] = useState(0);
  const [diAtas, setDiAtas] = useState(true);
  const [singkir, setSingkir] = useState(false);
  const pemicu = useRef<HTMLButtonElement>(null);
  const tunda = useRef<number>(undefined);
  const tahanSampai = useRef(0);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => {
    const lalu = scrollY.getPrevious() ?? 0;
    setDiAtas(y < 48);
    if (Math.abs(y - lalu) > 3 && performance.now() > tahanSampai.current) {
      setSingkir(!diEditor && y > lalu && y > 200);
    }
  });
  useEffect(() => {
    // Gulir halus menuju menu tidak boleh langsung menyembunyikannya lagi.
    tahanSampai.current = performance.now() + 1200;
    setSingkir(false);
  }, [tampilkan]);
  useEffect(() => () => window.clearTimeout(tunda.current), []);

  const tembus = menimpa !== null && diAtas && !buka;
  const latar = tembus ? menimpa : bagian.latar;
  const tengah = bagian.atur.susunan === "tengah";
  const adaPanel = kategori.length > 0;
  const terpilih = kategori[sorot] ?? kategori[0];

  function atur(nilai: boolean, jeda = 0) {
    window.clearTimeout(tunda.current);
    if (jeda) tunda.current = window.setTimeout(() => setBuka(nilai), jeda);
    else setBuka(nilai);
  }
  function keMenu(saringan: Parameters<typeof saring>[0]) {
    atur(false);
    saring({ kategori: null, layanan: null, ...saringan }, true);
  }
  function cari() {
    keMenu({});
    document.getElementById(ID_CARI)?.focus({ preventScroll: true });
  }

  return (
    <>
      <a
        className="sr-only rounded-full bg-white px-5 py-3 font-semibold text-(--t-tinta) focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-60"
        href="#isi"
      >
        Lompat ke isi
      </a>
      <header
        className={`sticky top-0 z-40 transition-[translate,background-color,color] duration-400 ease-[cubic-bezier(0.2,0.8,0.2,1)] focus-within:translate-y-0 ${singkir && !buka ? "-translate-y-full" : ""} ${tembus ? "bg-transparent" : ""} ${gayaLatar[latar].bidang.split(" ").filter((k) => !tembus || !k.startsWith("bg-")).join(" ")}`}
        data-atur={bagian.id}
        onBlur={(e) => {
          const tujuan = e.relatedTarget;
          if (buka && tujuan && !e.currentTarget.contains(tujuan)) atur(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape" && buka) {
            atur(false);
            pemicu.current?.focus();
          }
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") atur(false, 160);
        }}
      >
        <div
          className={`grid h-18 items-center gap-x-2 sm:gap-x-6 ${tengah ? "grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[1fr_auto_1fr]" : "grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[auto_1fr_auto]"} ${tepi}`}
        >
          <Link
            className={`flex min-h-11 min-w-0 items-center gap-2.5 rounded-md text-inherit no-underline ${gayaLatar[latar].fokus} ${tengah ? "md:order-2" : ""}`}
            href={alamatToko(toko.slug)}
          >
            <LogoToko
              diGelap={latar === "gelap"}
              logo={bagian.atur.logo || null}
              nama={nama}
            />
            <span
              className={`${judul} line-clamp-2 min-w-0 text-[1.125rem] leading-none break-words sm:text-[1.375rem]`}
            >
              {nama}
            </span>
          </Link>
          <nav
            aria-label="Utama"
            className={`flex items-center gap-1 max-md:contents ${tengah ? "md:order-1" : ""}`}
          >
            <button
              aria-controls="panel-menu"
              aria-expanded={buka}
              className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-3 font-semibold transition-colors hover:bg-current/12 max-md:hidden ${gayaLatar[latar].fokus}`}
              disabled={!adaPanel}
              onClick={(e) => {
                // Tetikus sudah membuka panel saat menyorot, jadi klik membawa ke menu.
                const { pointerType } = e.nativeEvent as globalThis.PointerEvent;
                if (pointerType === "mouse") keMenu({});
                else atur(!buka);
              }}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse" && adaPanel && !diEditor) atur(true, 90);
              }}
              ref={pemicu}
              type="button"
            >
              Menu
              <CaretDown
                aria-hidden="true"
                className={`transition-transform duration-300 ${buka ? "rotate-180" : ""}`}
                size={13}
                weight="bold"
              />
            </button>
            {/* Tepat setelah tombolnya supaya Tab langsung masuk ke panel. */}
            <AnimatePresence>
              {buka && terpilih ? (
                <motion.div
                  animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                  className={`absolute inset-x-0 top-full grid max-h-[calc(100dvh-5rem)] grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-stretch gap-[clamp(1.5rem,4vw,4rem)] overflow-y-auto border-t-2 border-(--t-langganan-muda) bg-white py-[clamp(1.5rem,2.6vw,2.5rem)] text-(--t-tinta) ${tepi}`}
                  exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
                  id="panel-menu"
                  initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
                  onPointerEnter={() => atur(true)}
                  transition={{ duration: 0.45, ease: HALUS }}
                >
                  <ul className="m-0 grid list-none content-center p-0">
                    {kategori.map((k, n) => (
                      <li key={k.nama}>
                        <button
                          className={`${judul} flex w-full cursor-pointer rounded-lg py-1.5 text-left text-[clamp(1.5rem,2.7vw,2.75rem)] leading-[1.1] ${fokus}`}
                          onClick={() => keMenu({ kategori: k.nama })}
                          onFocus={() => setSorot(n)}
                          onPointerEnter={() => setSorot(n)}
                          type="button"
                        >
                          <span
                            className={`min-w-0 break-words transition-[translate,opacity] duration-300 ${n === sorot ? "translate-x-3" : "opacity-65"}`}
                          >
                            {k.nama}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="relative min-h-[clamp(16rem,26vw,24rem)] overflow-clip rounded-3xl bg-(--t-langganan)">
                    <AnimatePresence initial={false}>
                      <motion.div
                        animate={{ clipPath: "circle(142% at 0% 50%)", scale: 1 }}
                        className="absolute inset-0 bg-(--t-langganan)"
                        exit={{ opacity: 0, transition: { delay: 0.5, duration: 0 } }}
                        initial={{ clipPath: "circle(0% at 0% 50%)", scale: 1.1 }}
                        key={terpilih.nama}
                        transition={{ duration: 0.6, ease: HALUS }}
                      >
                        <FotoMenu menu={terpilih.pertama} sizes="45vw" />
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
            {tersedia.length > 1
              ? tersedia.map((l) => (
                  <button
                    className={`inline-flex min-h-11 cursor-pointer items-center rounded-full px-3 font-semibold transition-colors hover:bg-current/12 max-lg:hidden ${gayaLatar[latar].fokus}`}
                    key={l}
                    onClick={() => keMenu({ layanan: l })}
                    onPointerEnter={() => atur(false, 90)}
                    type="button"
                  >
                    {l === "Langganan" ? l : "Acara"}
                  </button>
                ))
              : null}
          </nav>
          <div className="flex items-center justify-self-end sm:gap-1 md:order-3">
            <button
              aria-label="Cari menu"
              className={`${ikon} ${gayaLatar[latar].fokus}`}
              onClick={cari}
              type="button"
            >
              <MagnifyingGlass aria-hidden="true" size={22} weight="bold" />
            </button>
            <Link
              aria-label="Akun saya"
              className={`${ikon} ${gayaLatar[latar].fokus}`}
              href="/akun"
            >
              <User aria-hidden="true" size={22} weight="bold" />
            </Link>
            {onKeranjang ? (
              <button
                aria-label={
                  jumlahKeranjang > 0
                    ? `Keranjang, ${jumlahKeranjang} paket`
                    : "Keranjang, masih kosong"
                }
                className={`${ikon} ${gayaLatar[latar].fokus}`}
                id={ID_KERANJANG}
                onClick={onKeranjang}
                type="button"
              >
                <Bag aria-hidden="true" size={22} weight="bold" />
                {jumlahKeranjang > 0 ? (
                  <motion.span
                    animate={{ scale: 1 }}
                    aria-hidden="true"
                    className="absolute top-0.5 right-0 grid h-5 min-w-5 place-items-center rounded-full bg-(--t-acara) px-1 text-[0.75rem] leading-none font-bold text-(--t-tinta) tabular-nums"
                    initial={{ scale: 0 }}
                    key={`${jumlahKeranjang}-${tampilkan}`}
                    transition={{ type: "spring", stiffness: 500, damping: 14 }}
                  >
                    {jumlahKeranjang}
                  </motion.span>
                ) : null}
              </button>
            ) : null}
          </div>
        </div>
      </header>
    </>
  );
}
