"use client";

import { useEffect, useId, useRef } from "react";

export type Suasana = "diam" | "berpikir" | "bicara" | "senang";

/**
 * Gelembung Sajiola: matanya jadi tiga titik saat berpikir, badannya jadi balon obrolan
 * saat bicara. Geraknya ada di globals.css, di sini hanya arah pandangannya.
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

  useEffect(() => {
    let bingkai = 0;
    const lihat = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      cancelAnimationFrame(bingkai);
      bingkai = requestAnimationFrame(() => {
        const svg = gambar.current;
        if (!svg) return;
        const k = svg.getBoundingClientRect();
        const dx = event.clientX - (k.left + k.width / 2);
        const dy = event.clientY - (k.top + k.height / 2);
        const jarak = Math.hypot(dx, dy);
        const kuat = Math.min(1, jarak / 160) / (jarak || 1);
        svg.style.setProperty("--lihat-x", `${(dx * kuat * 10).toFixed(1)}px`);
        svg.style.setProperty("--lihat-y", `${(dy * kuat * 8).toFixed(1)}px`);
      });
    };
    window.addEventListener("pointermove", lihat, { passive: true });
    return () => {
      cancelAnimationFrame(bingkai);
      window.removeEventListener("pointermove", lihat);
    };
  }, []);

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
      <g className="maskot-badan">
        <path
          className="maskot-kulit"
          d="M100 16C158 16 184 42 184 100C184 158 158 184 100 184C42 184 16 158 16 100C16 42 42 16 100 16Z"
          fill={`url(#${warna})`}
        />
        <path
          d="M44 66c6-14 16-22 32-26"
          stroke="#fff"
          strokeLinecap="round"
          strokeOpacity="0.75"
          strokeWidth="10"
        />
        <g className="maskot-wajah" fill="#0e2a18">
          <g className="maskot-terbuka">
            <rect className="maskot-mata" height="44" rx="11" width="22" x="63" y="76" />
            <rect className="maskot-mata" height="44" rx="11" width="22" x="115" y="76" />
          </g>
          <g
            className="maskot-tertawa"
            fill="none"
            stroke="#0e2a18"
            strokeLinecap="round"
            strokeWidth="9"
          >
            <path d="M59 103q15-24 30 0" />
            <path d="M111 103q15-24 30 0" />
          </g>
          <path className="maskot-mulut" d="M84 134h32a16 17 0 0 1-32 0z" />
        </g>
        <g className="maskot-titik" fill="#0e2a18">
          <circle cx="60" cy="100" r="13" />
          <circle cx="100" cy="100" r="13" />
          <circle cx="140" cy="100" r="13" />
        </g>
      </g>
    </svg>
  );
}
