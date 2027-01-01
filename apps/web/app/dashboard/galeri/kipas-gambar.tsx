"use client";

import { motion } from "motion/react";
import type { CSSProperties, ReactNode } from "react";

// Warnanya sama dengan ilustrasi kosong lain di dashboard.
const lukisan = {
  piring: (
    <>
      <path d="M0 0h120v120H0z" fill="#5AB2AC" />
      <path d="M14 38v16a5 5 0 0 0 10 0V38M19 38v46" stroke="#fff" strokeLinecap="round" strokeWidth="3" />
      <ellipse cx="103" cy="47" fill="#fff" rx="5.5" ry="9" />
      <path d="M103 54v30" stroke="#fff" strokeLinecap="round" strokeWidth="3" />
      <circle cx="61" cy="62" fill="#399C97" r="33" />
      <circle cx="61" cy="59" fill="#fff" r="33" />
      <circle cx="61" cy="59" fill="#EEF1F0" r="25" />
      <circle cx="53" cy="51" fill="#F6D59A" r="12" />
      <path d="M46 50a8 8 0 0 1 7-7" stroke="#FCE9C4" strokeLinecap="round" strokeWidth="2.5" />
      <path d="M61 62c3-9 15-12 19-5s-3 16-12 16c-4 0-6 3-9 5a3 3 0 0 1-4-4c3-3 5-7 6-12z" fill="#DE6A5A" />
      <path d="M68 57c3-3 8-3 9 1" stroke="#EC856F" strokeLinecap="round" strokeWidth="3" />
      <circle cx="70" cy="45" fill="#399C97" r="5.5" />
      <circle cx="70" cy="45" fill="#CFE9E4" r="3.5" />
      <circle cx="46" cy="69" fill="#399C97" r="5.5" />
      <circle cx="46" cy="69" fill="#CFE9E4" r="3.5" />
    </>
  ),
  teh: (
    <>
      <path d="M0 0h120v120H0z" fill="#F6D59A" />
      <path d="M0 92h120v28H0z" fill="#ECC27A" />
      <path d="M68 40 78 14h10" stroke="#399C97" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5" />
      <path d="M37 32h46l-6 66a5 5 0 0 1-5 4H48a5 5 0 0 1-5-4z" fill="#fff" />
      <path d="M40 46h40l-4.7 50a3 3 0 0 1-3 2.700H47.700a3 3 0 0 1-3-2.700z" fill="#DE6A5A" />
      <path d="M40 46h40l-.9 9H40.900z" fill="#EC856F" />
      <rect fill="#F9C9BD" height="13" rx="3" transform="rotate(-12 53 66)" width="13" x="47" y="59" />
      <rect fill="#F9C9BD" height="12" rx="3" transform="rotate(16 67 76)" width="12" x="61" y="70" />
      <circle cx="39" cy="34" fill="#F2A93B" r="12" />
      <circle cx="39" cy="34" fill="#FCE3AE" r="9" />
      <path d="M39 25v18M30 34h18M33 28l12 12M45 28 33 40" stroke="#F2A93B" strokeWidth="1.6" />
    </>
  ),
  sup: (
    <>
      <path d="M0 0h120v120H0z" fill="#EC856F" />
      <path d="M0 88h120v32H0z" fill="#DE6A5A" />
      <path d="M46 18c-5 6 5 9 0 16M60 14c-5 6 5 9 0 16M74 18c-5 6 5 9 0 16" stroke="#fff" strokeLinecap="round" strokeOpacity=".75" strokeWidth="3.5" />
      <ellipse cx="60" cy="56" fill="#F6D59A" rx="36" ry="13" />
      <circle cx="45" cy="52" fill="#399C97" r="5" />
      <circle cx="58" cy="49" fill="#DE6A5A" r="5" />
      <circle cx="71" cy="53" fill="#5AB2AC" r="5.5" />
      <path d="M50 58c4-3 7 3 11 0s7 3 10 0" stroke="#ECC27A" strokeLinecap="round" strokeWidth="2.5" />
      <path d="M22 56h76c0 22-15 38-38 38S22 78 22 56z" fill="#fff" />
      <path d="M31 72c5 13 16 20 29 20" stroke="#E4E7EA" strokeLinecap="round" strokeWidth="4" />
      <rect fill="#E4E7EA" height="6" rx="3" width="30" x="45" y="94" />
    </>
  ),
  toko: (
    <>
      <path d="M0 0h120v120H0z" fill="#DCE8F5" />
      <path d="M0 98h120v22H0z" fill="#C2D5EA" />
      <path d="M26 52h68v46H26z" fill="#fff" />
      <path d="M33 62h28v22H33z" fill="#5AB2AC" />
      <path d="M33 62h13L33 76z" fill="#8CCBC6" />
      <path d="M36 84a8 6 0 0 1 16 0z" fill="#F6D59A" />
      <path d="M69 62h17v36H69z" fill="#336FB2" />
      <circle cx="73" cy="81" fill="#F6D59A" r="1.8" />
      <path d="M26 26h68l8 20H18z" fill="#DE6A5A" />
      <path d="M43 26h12l-2 20H37zM72 26h-7l2 20h13z" fill="#fff" />
      <path d="M18 46h19a9.5 9.5 0 0 1-19 0zM53 46h14a7 9.5 0 0 1-14 0zM80 46h22a11 9.5 0 0 1-22 0z" fill="#C9574A" />
      <path d="M37 46h16a8 9.5 0 0 1-16 0zM67 46h13a6.5 9.5 0 0 1-13 0z" fill="#E4E7EA" />
      <path d="M29 84h36v5H29z" fill="#ECC27A" />
    </>
  ),
  halaman: (
    <>
      <path d="M0 0h120v120H0z" fill="#5AB2AC" />
      <rect fill="#fff" height="88" rx="6" width="92" x="14" y="20" />
      <path d="M14 26a6 6 0 0 1 6-6h80a6 6 0 0 1 6 6v6H14z" fill="#336FB2" />
      <circle cx="22" cy="26" fill="#fff" r="2" />
      <circle cx="29" cy="26" fill="#fff" fillOpacity=".6" r="2" />
      <path d="M21 39h78v28H21z" fill="#F6D59A" />
      <rect fill="#336FB2" height="5" rx="2.5" width="28" x="27" y="46" />
      <rect fill="#fff" height="4" rx="2" width="20" x="27" y="55" />
      <path d="M68 53h24a12 11 0 0 1-24 0z" fill="#DE6A5A" />
      <path d="M71 53a9 6 0 0 1 18 0z" fill="#fff" />
      <path d="M21 73h23v18H21z" fill="#F9C9BD" />
      <path d="M48.5 73h23v18h-23z" fill="#CFE9E4" />
      <path d="M76 73h23v18H76z" fill="#DCE8F5" />
      <path d="M23 97h16M50.5 97h16M78 97h16" stroke="#D2D5D9" strokeLinecap="round" strokeWidth="3.5" />
    </>
  ),
  logo: (
    <>
      <path d="M0 0h120v120H0z" fill="#336FB2" />
      <circle cx="60" cy="60" fill="#fff" r="38" />
      <circle cx="60" cy="60" r="32" stroke="#F6D59A" strokeWidth="2.5" />
      <circle cx="60" cy="43" fill="#DE6A5A" r="3.5" />
      <path d="M39 66a21 20 0 0 1 42 0z" fill="#DE6A5A" />
      <path d="M46 62a14 13 0 0 1 9-10" stroke="#F9C9BD" strokeLinecap="round" strokeWidth="3" />
      <rect fill="#399C97" height="5" rx="2.5" width="50" x="35" y="68" />
      <path d="M52 80h16" stroke="#D2D5D9" strokeLinecap="round" strokeWidth="3" />
    </>
  ),
  warna: (
    <>
      <path d="M0 0h120v120H0z" fill="#F0F1F2" />
      <path d="M0 0h60v60H0z" fill="#F6D59A" />
      <path d="M60 0h60v60H60z" fill="#5AB2AC" />
      <path d="M0 60h60v60H0z" fill="#EC856F" />
      <path d="M60 60h60v60H60z" fill="#DCE8F5" />
      <circle cx="60" cy="60" fill="#fff" r="23" />
      <path d="m47 69 8-20h3l8 20M50.5 62h12" stroke="#336FB2" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5" />
      <circle cx="72" cy="65" r="4" stroke="#336FB2" strokeWidth="3.5" />
    </>
  ),
  rantang: (
    <>
      <path d="M0 0h120v120H0z" fill="#CFE9E4" />
      <path d="M0 94h120v26H0z" fill="#A9D6CF" />
      <path d="M34 92V34a10 10 0 0 1 10-10h32a10 10 0 0 1 10 10v58" stroke="#336FB2" strokeWidth="4" />
      <rect fill="#DE6A5A" height="7" rx="3.5" width="24" x="48" y="20" />
      <path d="M40 46a20 9 0 0 1 40 0z" fill="#ECC27A" />
      <circle cx="60" cy="36" fill="#DE6A5A" r="3" />
      <rect fill="#F6D59A" height="18" rx="4" width="44" x="38" y="46" />
      <rect fill="#EC856F" height="18" rx="4" width="44" x="38" y="65" />
      <rect fill="#399C97" height="18" rx="4" width="44" x="38" y="84" />
      <path d="M45 52v6M45 71v6M45 90v6" stroke="#fff" strokeLinecap="round" strokeOpacity=".7" strokeWidth="3" />
    </>
  ),
  pemandangan: (
    <>
      <path d="M0 0h120v120H0z" fill="#DCE8F5" />
      <circle cx="86" cy="34" fill="#F6D59A" r="13" />
      <path d="M18 34h20M26 42h22" stroke="#fff" strokeLinecap="round" strokeWidth="6" />
      <path d="M0 92 40 48l30 34 16-16 34 32v22H0z" fill="#5AB2AC" />
      <path d="m40 48 13 15-8 5-6-5-9 5-5-4z" fill="#fff" />
      <path d="M0 98c24-10 44-8 64 0s38 8 56 0v22H0z" fill="#399C97" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type NamaLukisan = keyof typeof lukisan;

/** Kartu gambar yang mengipas, dan menyebar saat induknya (`group/kipas`) disorot. */
export function KipasGambar({ isi, className }: { isi: NamaLukisan[]; className: string }) {
  const tengah = (isi.length - 1) / 2;
  return (
    <span aria-hidden="true" className={`relative aspect-square ${className}`}>
      {isi.map((nama, i) => {
        const n = i - tengah;
        return (
          <span
            className="absolute inset-0 translate-x-[calc(var(--n)*48%*var(--sebar))] translate-y-[calc(var(--n)*var(--n)*5%)] rotate-[calc(var(--n)*8deg*var(--sebar))] transition-[translate,rotate] duration-500 ease-[cubic-bezier(0.34,1.36,0.64,1)] [--sebar:1] group-hover/kipas:[--sebar:1.35] motion-reduce:transition-none"
            key={nama}
            style={{ "--n": n, zIndex: 10 - Math.abs(Math.round(n * 2)) } as CSSProperties}
          >
            <motion.span
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="block size-full rounded-[14%] bg-white p-[6%] shadow-[0_1px_2px_rgba(0,0,0,0.08),0_6px_18px_rgba(0,0,0,0.1)]"
              initial={{ opacity: 0, scale: 0.6, y: 34 }}
              transition={{ type: "spring", stiffness: 260, damping: 19, delay: 0.05 + i * 0.06 }}
            >
              <svg className="block size-full rounded-[10%]" fill="none" viewBox="0 0 120 120">
                {lukisan[nama]}
              </svg>
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}
