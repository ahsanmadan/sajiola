"use client";

import { useEffect, useRef } from "react";

export type Suasana = "diam" | "berpikir" | "bicara" | "senang";

/**
 * Maskot yang sama dengan sajiola-maskot.png, digambar per bagian supaya bisa bergerak.
 * Geraknya ada di globals.css, di sini hanya arah pandangannya.
 */
export function Maskot({
  suasana = "diam",
  className = "",
}: {
  suasana?: Suasana;
  className?: string;
}) {
  const gambar = useRef<SVGSVGElement>(null);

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
        svg.style.setProperty("--lihat-x", `${(dx * kuat * 46).toFixed(1)}px`);
        svg.style.setProperty("--lihat-y", `${(dy * kuat * 30).toFixed(1)}px`);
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
      viewBox="190 326 874 622"
    >
      <g className="maskot-kepala">
        <rect fill="#006325" height="256" rx="98" width="196" x="203" y="545" />
        <rect fill="#006325" height="256" rx="98" width="196" x="855" y="545" />
        <rect className="maskot-telinga" fill="#9fe64a" height="198" rx="70" width="140" x="227" y="574" />
        <rect className="maskot-telinga" fill="#9fe64a" height="198" rx="70" width="140" x="886" y="574" />
        <path
          d="M627 339c190 0 348 132 348 322 0 184-138 274-348 274S279 845 279 661c0-190 158-322 348-322Z"
          fill="#006a28"
        />
        <path d="M627 371c130 0 236 58 276 129H351c40-71 146-129 276-129Z" fill="#9fe64a" />
        <path
          d="M627 408c150 0 262 60 300 150H327c38-90 150-150 300-150Z"
          fill="#004d1c"
        />
        <path
          d="M627 425c205 0 324 92 324 246 0 158-120 241-324 241S302 829 302 671c0-154 120-246 325-246Z"
          fill="#fbfbfb"
        />
        <path
          d="M627 499c170 0 254 54 254 172 0 124-92 180-254 180s-255-56-255-180c0-118 85-172 255-172Z"
          fill="#003f18"
        />
        <g className="maskot-wajah" fill="#fff">
          <rect className="maskot-mata" height="112" rx="34" width="68" x="459" y="605" />
          <rect
            className="maskot-mata maskot-mata-kanan"
            height="112"
            rx="34"
            width="68"
            x="731"
            y="605"
          />
          <path
            className="maskot-kedip"
            d="M802 645c-42 0-70 14-79 38 32-4 58 2 82 16"
            fill="none"
            stroke="#fff"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="21"
          />
          <path
            className="maskot-mulut"
            d="M588 712h78c10 0 16 6 16 15 0 30-24 53-55 53s-55-23-55-53c0-9 6-15 16-15Z"
          />
        </g>
        <path d="M954 778c-14 56-48 84-104 92" stroke="#003f18" strokeLinecap="round" strokeWidth="27" />
        <ellipse className="maskot-mik" cx="819" cy="872" fill="#003f18" rx="42" ry="37" />
      </g>
    </svg>
  );
}
