"use client";

import { animate, useReducedMotion } from "motion/react";
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import type { Metrik, Rentang } from "../../_usaha/analitik";
import { hariPendek, tanggalPendek, tulisHari, tulisRentang } from "./format";
import { kisi, papanTitik } from "./papan-titik";

const BAWAH = 30;
const warna = {
  kosong: "stroke-[#f0f0ee]",
  lalu: "stroke-[#c6c6c2]",
  kini: "stroke-[#101010]",
  sorot: "stroke-maskot",
};
type Jalur = keyof typeof warna;

export const judulTitik = (r: Rentang) =>
  r.dari === r.sampai ? tulisHari(r.dari) : tulisRentang(r);

/** Hari tertinggi, atau null selama semuanya masih nol. */
export function puncakSeri(seri: number[]) {
  const tertinggi = Math.max(...seri);
  return tertinggi > 0 ? seri.indexOf(tertinggi) : null;
}

/** Papan titik. Hitam periode ini, abu sebelumnya, hijau hari tertinggi atau yang sedang dibaca. */
export function Grafik({
  label,
  metrik,
  titik,
  titikSebelum,
  tulis,
  belumSelesai,
}: {
  label: string;
  metrik: Metrik;
  titik: Rentang[];
  titikSebelum: Rentang[];
  tulis: (n: number) => string;
  /** Titik terakhir masih berjalan. */
  belumSelesai: boolean;
}) {
  const wadah = useRef<HTMLDivElement>(null);
  const jalur = useRef<Partial<Record<Jalur, SVGPathElement | null>>>({});
  const layar = useRef({ seri: [] as number[], lalu: [] as number[], nyala: 0, kunci: "" });
  const [{ lebar, tinggi }, setUkuran] = useState({ lebar: 0, tinggi: 0 });
  const [dipilih, setDipilih] = useState<number | null>(null);
  const diam = useReducedMotion();

  const n = titik.length;
  const aktif = dipilih !== null && dipilih < n ? dipilih : null;
  const puncak = puncakSeri(metrik.seri);
  const terbesar = Math.max(...metrik.seri, ...metrik.seriSebelum);
  const kunci = `${titik[0]!.dari}-${n}`;
  const { petak, sela } = kisi(lebar, n);
  const x = (i: number) => (n > 1 ? (i * sela + 0.5) * petak : lebar / 2);

  useLayoutEffect(() => {
    const el = wadah.current!;
    // Kabar pertamanya datang setelah tata letak jadi, tanpa memaksanya dihitung dua kali.
    const pengamat = new ResizeObserver(() =>
      setUkuran({ lebar: el.clientWidth, tinggi: el.clientHeight }),
    );
    pengamat.observe(el);
    return () => pengamat.disconnect();
  }, []);

  const lukis = useEffectEvent(() => {
    const { seri, lalu, nyala } = layar.current;
    if (lebar === 0 || seri.length !== n) return;
    const isi = papanTitik({ seri, lalu, nyala, lebar, tinggi: tinggi - BAWAH, sorot: aktif ?? puncak });
    for (const k of Object.keys(isi) as Jalur[]) jalur.current[k]?.setAttribute("d", isi[k]);
  });
  useLayoutEffect(() => lukis(), [lebar, tinggi, aktif]);

  // Rentang baru menyala dari kiri. Metrik lain di rentang yang sama cukup naik turun.
  useEffect(() => {
    const s = layar.current;
    const bagi = (seri: number[]) => seri.map((v) => (terbesar > 0 ? v / terbesar : 0));
    const [seri, lalu] = [bagi(metrik.seri), bagi(metrik.seriSebelum)];
    const baru = s.kunci !== kunci;
    const dari = baru ? { seri, lalu, nyala: 0 } : { ...s };
    const ke = (a: number[], b: number[], u: number) => b.map((v, i) => a[i]! + (v - a[i]!) * u);
    const pindah = (u: number) => {
      layar.current = {
        seri: ke(dari.seri, seri, u),
        lalu: ke(dari.lalu, lalu, u),
        nyala: dari.nyala + (1 - dari.nyala) * u,
        kunci,
      };
      lukis();
    };
    if (diam) return pindah(1);
    pindah(0);
    const gerak = animate(0, 1, {
      duration: baru ? 1.1 : 0.5,
      ease: baru ? "linear" : [0.22, 1, 0.36, 1],
      onUpdate: pindah,
    });
    return () => gerak.stop();
  }, [metrik, terbesar, kunci, diam]);

  function geser(e: PointerEvent) {
    const v = e.clientX - e.currentTarget.getBoundingClientRect().left;
    setDipilih(Math.min(n - 1, Math.max(0, Math.round((v / petak - 0.5) / sela))));
  }
  function tekan(e: KeyboardEvent) {
    const dari = aktif ?? puncak ?? n - 1;
    const ke = {
      ArrowLeft: dari - 1,
      ArrowDown: dari - 1,
      ArrowRight: dari + 1,
      ArrowUp: dari + 1,
      Home: 0,
      End: n - 1,
    }[e.key];
    if (e.key === "Escape") setDipilih(null);
    if (ke === undefined) return;
    e.preventDefault();
    setDipilih(Math.min(n - 1, Math.max(0, ke)));
  }

  const dibaca = aktif ?? puncak ?? n - 1;
  const harian = titik[0]!.dari === titik[0]!.sampai;
  const langkah = Math.ceil(n / Math.max(2, Math.floor(lebar / 86)));
  const perHari = harian && n <= 7;
  const kananSaja = aktif !== null && x(aktif) < lebar / 2;

  return (
    <div
      aria-label={`${label} per ${harian ? "hari" : "periode"}`}
      aria-valuemax={n - 1}
      aria-valuemin={0}
      aria-valuenow={dibaca}
      aria-valuetext={`${judulTitik(titik[dibaca]!)}: ${tulis(metrik.seri[dibaca]!)}, sebelumnya ${tulis(metrik.seriSebelum[dibaca] ?? 0)}`}
      className="absolute inset-0 cursor-crosshair touch-pan-y rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      onBlur={() => setDipilih(null)}
      onKeyDown={tekan}
      onPointerDown={geser}
      onPointerLeave={() => setDipilih(null)}
      onPointerMove={geser}
      ref={wadah}
      role="slider"
      tabIndex={0}
    >
      {lebar > 0 ? (
        <svg aria-hidden="true" className="absolute inset-0 overflow-visible" height={tinggi} width={lebar}>
          <g fill="none" strokeLinecap="round" strokeWidth={petak * 0.66}>
            {(Object.keys(warna) as Jalur[]).map((k) => (
              <path
                className={warna[k]}
                key={k}
                ref={(el) => {
                  jalur.current[k] = el;
                }}
              />
            ))}
          </g>
          {titik.map((t, i) =>
            perHari || i % langkah === 0 ? (
              <text
                className={`text-xs tabular-nums ${i === aktif ? "fill-ink font-semibold" : "fill-[#5b5b5b]"}`}
                key={t.dari}
                textAnchor={n === 1 ? "middle" : i === 0 ? "start" : i === n - 1 ? "end" : "middle"}
                x={n > 1 && i === 0 ? 0 : n > 1 && i === n - 1 ? lebar : x(i)}
                y={tinggi - 6}
              >
                {perHari ? `${hariPendek(t.dari)} ${Number(t.dari.slice(8))}` : tanggalPendek(t.dari)}
              </text>
            ) : null,
          )}
        </svg>
      ) : null}
      {terbesar === 0 ? (
        <p className="pointer-events-none absolute inset-0 grid place-items-center pb-7 text-center text-[13px] leading-5 text-[#4a4a4a]">
          <span className="rounded-full bg-white px-3.5 py-1.5">Belum ada data di kedua periode ini.</span>
        </p>
      ) : null}
      {aktif !== null && terbesar > 0 ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 z-10 w-max rounded-xl bg-[#101010] px-3 py-2.5 text-[13px] leading-5 text-white shadow-[0_8px_24px_rgba(0,0,0,0.18)]"
          style={
            kananSaja
              ? { left: x(aktif) + 36, maxWidth: lebar - x(aktif) - 36 }
              : { right: lebar - x(aktif) + 36, maxWidth: x(aktif) - 36 }
          }
        >
          <p className="font-semibold tabular-nums">{tulis(metrik.seri[aktif]!)}</p>
          <p className="flex items-center gap-1.5 text-xs text-white/80">
            <span className="size-2 shrink-0 rounded-full bg-maskot" />
            <span>
              {judulTitik(titik[aktif]!)}
              {belumSelesai && aktif === n - 1 ? ", masih berjalan" : ""}
              {aktif === puncak ? ", paling tinggi" : ""}
            </span>
          </p>
          {titikSebelum[aktif] ? (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-white/70 tabular-nums">
              <span className="size-2 shrink-0 rounded-full bg-[#c6c6c2]" />
              <span>
                {tulis(metrik.seriSebelum[aktif]!)} pada {judulTitik(titikSebelum[aktif]!)}
              </span>
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
