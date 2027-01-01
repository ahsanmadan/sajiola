"use client";

import { useEffect, useId, useRef } from "react";
import { hidupkan } from "./maskot-gerak";

export type Suasana = "diam" | "berpikir" | "bicara" | "senang";

/**
 * Gelembung Sajiola: matanya jadi tiga titik saat berpikir, badannya jadi balon obrolan
 * saat bicara. Badan kenyal dan reaksinya ada di maskot-gerak.ts, raut mukanya di globals.css.
 * Hanya hiasan: semua yang penting tetap punya tombolnya sendiri.
 */
export function Maskot({
  suasana = "diam",
  className = "",
}: {
  suasana?: Suasana;
  className?: string;
}) {
  const gambar = useRef<SVGSVGElement>(null);
  const warna = useId();

  const gerak = useRef<ReturnType<typeof hidupkan> | null>(null);

  useEffect(() => {
    if (!gambar.current) return;
    const hidup = hidupkan(gambar.current);
    gerak.current = hidup;
    return hidup.lepas;
  }, []);

  useEffect(() => gerak.current?.suasana(suasana), [suasana]);

  return (
    <svg
      aria-hidden="true"
      className={`maskot ${className}`}
      data-suasana={suasana}
      fill="none"
      ref={gambar}
      viewBox="10 10 180 180"
    >
      <defs>
        <linearGradient id={warna} x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#dcfa8c" />
          <stop offset="0.55" stopColor="#9fe64a" />
          <stop offset="1" stopColor="#4fae3e" />
        </linearGradient>
      </defs>
      <g className="maskot-percik" stroke="#9fe64a" strokeLinecap="round" strokeWidth="9">
        <path d="M100 6v-18M166 34l13-13M194 100h18M166 166l13 13M34 166l-13 13M6 100h-18M34 34l-13-13" />
      </g>
      <g className="maskot-raga">
        <g className="maskot-badan">
          <path
            className="maskot-kulit"
            d="M100 16C158 16 184 42 184 100C184 158 158 184 100 184C42 184 16 158 16 100C16 42 42 16 100 16Z"
            fill={`url(#${warna})`}
          />
          <path
            className="maskot-kilau"
            d="M44 66c6-14 16-22 32-26"
            stroke="#fff"
            strokeLinecap="round"
            strokeOpacity="0.75"
            strokeWidth="10"
          />
          <g className="maskot-wajah" fill="#0e2a18">
            <g className="maskot-pipi" fill="#ff8f7a">
              <ellipse cx="50" cy="126" rx="14" ry="9" />
              <ellipse cx="150" cy="126" rx="14" ry="9" />
            </g>
            <g className="maskot-terbuka">
              <rect className="maskot-mata" height="44" rx="11" width="22" x="63" y="76" />
              <rect className="maskot-mata maskot-kanan" height="44" rx="11" width="22" x="115" y="76" />
            </g>
            <g fill="none" stroke="#0e2a18" strokeLinecap="round" strokeWidth="9">
              <path className="maskot-tertawa" d="M59 103q15-24 30 0" />
              <path className="maskot-tertawa maskot-kanan" d="M111 103q15-24 30 0" />
              <path className="maskot-terpejam" d="M57 98q15 16 30 0M113 98q15 16 30 0" />
              <path
                className="maskot-pusing"
                d="M72 98a5 5 0 0 1 10 0a10 10 0 0 1-20 0a15 15 0 0 1 30 0"
                strokeWidth="6"
              />
              <path
                className="maskot-pusing"
                d="M124 98a5 5 0 0 1 10 0a10 10 0 0 1-20 0a15 15 0 0 1 30 0"
                strokeWidth="6"
              />
            </g>
            <path className="maskot-mulut" d="M84 134h32a16 17 0 0 1-32 0z" />
            <ellipse className="maskot-ternganga" cx="100" cy="144" rx="10" ry="12" />
          </g>
          <g className="maskot-titik" fill="#0e2a18">
            <circle cx="60" cy="100" r="13" />
            <circle cx="100" cy="100" r="13" />
            <circle cx="140" cy="100" r="13" />
          </g>
        </g>
      </g>
      <g className="maskot-hati" fill="#ff6f7d">
        <path d="M36 40c-26-18-21-38-8-38c5 0 8 3 8 8c0-5 3-8 8-8c13 0 18 20-8 38z" />
        <path d="M104 26c-26-18-21-38-8-38c5 0 8 3 8 8c0-5 3-8 8-8c13 0 18 20-8 38z" />
        <path d="M168 44c-26-18-21-38-8-38c5 0 8 3 8 8c0-5 3-8 8-8c13 0 18 20-8 38z" />
      </g>
      <g className="maskot-bintang" fill="#f5b62e">
        <circle cx="100" cy="12" r="11" />
        <circle cx="100" cy="12" r="11" />
        <circle cx="100" cy="12" r="11" />
      </g>
      <g
        className="maskot-dengkur"
        stroke="#35684a"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="9"
      >
        <path d="M146 24h24l-24 26h24" />
        <path d="M176-14h30l-30 32h30" />
      </g>
    </svg>
  );
}
