"use client";

import { motion, useMotionValue, useReducedMotion } from "motion/react";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { sumbu, type IdMetrik, type Metrik, type Rentang } from "../../_usaha/analitik";
import { tanggalPendek, tulisHari, tulisRentang } from "./format";
import { KarakterGrafik } from "./karakter-grafik";

// Di atas titik tertinggi ada tempat untuk karakternya.
const ATAS = 64;
const BAWAH = 28;
const KANAN = 20;

type Titik = [x: number, y: number];

/**
 * Potongan kurva antar titik yang tidak pernah melewati nilai di kedua ujungnya,
 * supaya garis di antara dua hari nol tidak turun ke bawah nol.
 */
function kemiringan(titik: Titik[]): number[] {
  const n = titik.length;
  const h = titik[1]![0] - titik[0]![0];
  const naik = titik.slice(1).map((t, i) => (t[1] - titik[i]![1]) / h);
  return titik.map((_, i) => {
    if (i === 0) return naik[0]!;
    if (i === n - 1) return naik[n - 2]!;
    const [a, b] = [naik[i - 1]!, naik[i]!];
    return a * b <= 0
      ? 0
      : Math.sign(a) * Math.min(2 * Math.abs(a), 2 * Math.abs(b), Math.abs(a + b) / 2);
  });
}

function kurva(titik: Titik[]): string[] {
  if (titik.length < 2) return [];
  const h = titik[1]![0] - titik[0]![0];
  const miring = kemiringan(titik);
  return titik.slice(1).map(([x, y], i) => {
    const [x0, y0] = titik[i]!;
    return `C${x0 + h / 3},${y0 + (h / 3) * miring[i]!} ${x - h / 3},${y - (h / 3) * miring[i + 1]!} ${x},${y}`;
  });
}

/** Tinggi garis di `x`. Titik kendalinya berjarak sama, jadi `x` sebanding dengan t. */
function tinggiKurva(titik: Titik[], x: number): number {
  if (titik.length < 2) return titik[0]![1];
  const h = titik[1]![0] - titik[0]![0];
  if (h <= 0) return titik[0]![1];
  const i = Math.min(titik.length - 2, Math.max(0, Math.floor((x - titik[0]![0]) / h)));
  const t = Math.min(1, Math.max(0, (x - titik[i]![0]) / h));
  const miring = kemiringan(titik);
  const [a, d] = [titik[i]![1], titik[i + 1]![1]];
  const b = a + (h / 3) * miring[i]!;
  const c = d - (h / 3) * miring[i + 1]!;
  const u = 1 - t;
  return u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t ** 3 * d;
}

const mulai = (t: Titik | undefined) => (t ? `M${t[0]},${t[1]}` : "");
export const judulTitik = (r: Rentang) =>
  r.dari === r.sampai ? tulisHari(r.dari) : tulisRentang(r);

export function Grafik({
  id: idMetrik,
  label,
  metrik,
  titik,
  titikSebelum,
  tulis,
  tulisSumbu,
  belumSelesai,
}: {
  id: IdMetrik;
  label: string;
  metrik: Metrik;
  titik: Rentang[];
  titikSebelum: Rentang[];
  tulis: (n: number) => string;
  tulisSumbu: (n: number) => string;
  /** Titik terakhir masih berjalan, jadi garisnya putus-putus. */
  belumSelesai: boolean;
}) {
  const wadah = useRef<HTMLDivElement>(null);
  const [lebar, setLebar] = useState(0);
  const [aktif, setAktif] = useState<number | null>(null);
  const [lompat, setLompat] = useState(0);
  const tuju = useMotionValue(0);
  const diam = useReducedMotion();
  const id = useId();

  useLayoutEffect(() => {
    const el = wadah.current!;
    const ukur = () => setLebar(el.clientWidth);
    ukur();
    const pengamat = new ResizeObserver(ukur);
    pengamat.observe(el);
    return () => pengamat.disconnect();
  }, []);

  const tinggi = lebar < 560 ? 264 : 336;
  const terbesar = Math.max(...metrik.seri, ...metrik.seriSebelum);
  const garis = sumbu(terbesar);
  const kiri = Math.max(...garis.map((n) => tulisSumbu(n).length)) * 6.6 + 14;
  const alas = tinggi - BAWAH;
  const n = titik.length;
  const jarak = n > 1 ? (lebar - kiri - KANAN) / (n - 1) : 0;
  const x = (i: number) => (n > 1 ? kiri + i * jarak : (kiri + lebar - KANAN) / 2);
  const y = (nilai: number) => alas - (nilai / garis.at(-1)!) * (alas - ATAS);
  const letak = (seri: number[]) => seri.map((s, i): Titik => [x(i), y(s)]);

  const kini = letak(metrik.seri);
  const potongan = kurva(kini);
  const penuh = belumSelesai ? potongan.slice(0, -1) : potongan;
  const dKini = mulai(kini[0]) + penuh.join("");
  const dArea = `${mulai(kini[0])}${potongan.join("")}L${x(n - 1)},${alas}L${x(0)},${alas}Z`;
  const lalu = letak(metrik.seriSebelum);
  const dLalu = `${mulai(lalu[0])}${kurva(lalu).join("")}L${x(lalu.length - 1)},${alas}L${x(0)},${alas}Z`;
  const dAkhir = belumSelesai && n > 1 ? mulai(kini[n - 2]) + potongan.at(-1)! : "";

  const tertinggi = Math.max(...metrik.seri);
  const puncak = tertinggi > 0 ? metrik.seri.indexOf(tertinggi) : n - 1;
  const titikDi = (v: number) =>
    n > 1 && jarak > 0 ? Math.min(n - 1, Math.max(0, Math.round((v - kiri) / jarak))) : 0;
  const xIstirahat = x(puncak);
  // Tanpa kursor, karakternya kembali ke angka tertinggi.
  useEffect(() => {
    if (aktif === null && lebar > 0) tuju.set(xIstirahat);
  }, [aktif, lebar, tuju, xIstirahat]);

  const langkah = Math.ceil(n / Math.max(2, Math.floor((lebar - kiri) / 86)));
  const gerak = diam ? { duration: 0 } : { duration: 0.45, ease: [0.2, 0.8, 0, 1] as const };

  function geser(e: PointerEvent) {
    const v = e.clientX - e.currentTarget.getBoundingClientRect().left;
    setAktif(titikDi(v));
    tuju.set(Math.min(x(n - 1), Math.max(x(0), v)));
  }
  function tekan(e: KeyboardEvent) {
    const dari = aktif ?? puncak;
    const ke = {
      ArrowLeft: dari - 1,
      ArrowDown: dari - 1,
      ArrowRight: dari + 1,
      ArrowUp: dari + 1,
      Home: 0,
      End: n - 1,
    }[e.key];
    if (e.key === "Escape") setAktif(null);
    if (ke === undefined) return;
    e.preventDefault();
    const berikut = Math.min(n - 1, Math.max(0, ke));
    setAktif(berikut);
    tuju.set(x(berikut));
  }

  const dibaca = aktif ?? puncak;
  const kananSaja = aktif !== null && x(aktif) < lebar / 2;

  return (
    <div
      aria-label={`${label} per ${titik[0]!.dari === titik[0]!.sampai ? "hari" : "periode"}`}
      aria-valuemax={n - 1}
      aria-valuemin={0}
      aria-valuenow={dibaca}
      aria-valuetext={`${judulTitik(titik[dibaca]!)}: ${tulis(metrik.seri[dibaca]!)}, sebelumnya ${tulis(metrik.seriSebelum[dibaca] ?? 0)}`}
      className="relative cursor-crosshair touch-pan-y rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      onBlur={() => setAktif(null)}
      onClick={() => setLompat((k) => k + 1)}
      onKeyDown={tekan}
      onPointerDown={geser}
      onPointerLeave={() => setAktif(null)}
      onPointerMove={geser}
      ref={wadah}
      role="slider"
      style={{ height: tinggi }}
      tabIndex={0}
    >
      {lebar > 0 ? (
        <svg aria-hidden="true" className="block overflow-visible" height={tinggi} width={lebar}>
          <defs>
            <linearGradient id={`${id}-isi`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#2f7d4f" stopOpacity="0.2" />
              <stop offset="1" stopColor="#2f7d4f" stopOpacity="0" />
            </linearGradient>
            <clipPath id={`${id}-buka`}>
              <motion.rect
                animate={{ width: lebar }}
                height={tinggi + 20}
                initial={{ width: diam ? lebar : 0 }}
                key={`${titik[0]!.dari}-${n}`}
                transition={diam ? { duration: 0 } : { duration: 0.8, ease: [0.2, 0.8, 0, 1] }}
                y={-10}
              />
            </clipPath>
          </defs>
          {(terbesar > 0 ? garis : [0]).map((g) => (
            <g key={g}>
              <line stroke={g === 0 ? "#cdd4cd" : "#eceeec"} x1={kiri} x2={lebar - KANAN + 8} y1={y(g)} y2={y(g)} />
              <text className="fill-muted text-[11px] tabular-nums" textAnchor="end" x={kiri - 10} y={y(g) + 4}>
                {tulisSumbu(g)}
              </text>
            </g>
          ))}
          {titik.map((t, i) =>
            i % langkah === 0 ? (
              <text
                className="fill-muted text-[11px] tabular-nums"
                key={t.dari}
                textAnchor="middle"
                x={x(i)}
                y={tinggi - 6}
              >
                {tanggalPendek(t.dari)}
              </text>
            ) : null,
          )}
          <g clipPath={`url(#${id}-buka)`} fill="none" key={n} strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}>
            {n > 1 ? (
              <>
                <motion.path animate={{ d: dLalu }} fill="#e3e8e4" initial={false} transition={gerak} />
                <motion.path animate={{ d: dArea }} fill={`url(#${id}-isi)`} initial={false} transition={gerak} />
                <motion.path animate={{ d: dKini }} initial={false} stroke="#2f7d4f" transition={gerak} />
                {dAkhir ? (
                  <motion.path animate={{ d: dAkhir }} initial={false} stroke="#2f7d4f" strokeDasharray="1 6" transition={gerak} />
                ) : null}
              </>
            ) : (
              <>
                <circle cx={x(0)} cy={y(metrik.seriSebelum[0]!)} fill="#8b9a90" r={5} />
                <circle cx={x(0)} cy={y(metrik.seri[0]!)} fill="#2f7d4f" r={5} />
              </>
            )}
          </g>
          {aktif !== null && aktif < n ? (
            <g>
              <line stroke="#17231b" strokeOpacity="0.35" x1={x(aktif)} x2={x(aktif)} y1={ATAS} y2={alas} />
              <circle cx={x(aktif)} cy={y(metrik.seriSebelum[aktif] ?? 0)} fill="#8b9a90" r={4} stroke="#fff" strokeWidth={2} />
              <circle cx={x(aktif)} cy={y(metrik.seri[aktif]!)} fill="#2f7d4f" r={5} stroke="#fff" strokeWidth={2} />
            </g>
          ) : null}
        </svg>
      ) : null}
      {terbesar === 0 ? (
        <p className="pointer-events-none absolute inset-0 grid place-items-center pb-7 text-center text-[13px] leading-5 text-muted">
          Belum ada data di kedua periode ini.
        </p>
      ) : null}
      {lebar > 0 ? (
        <KarakterGrafik
          bentuk={dArea}
          lompat={lompat}
          metrik={idMetrik}
          puncak={puncak}
          seri={metrik.seri}
          tinggiDi={(v) => tinggiKurva(kini, v)}
          titikDi={titikDi}
          tuju={tuju}
        />
      ) : null}
      {aktif !== null && aktif < n && terbesar > 0 ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 z-10 w-max rounded-xl bg-[#101010] px-3 py-2.5 text-[13px] leading-5 text-white shadow-[0_8px_24px_rgba(0,0,0,0.18)]"
          style={
            kananSaja
              ? { left: x(aktif) + 42, maxWidth: lebar - x(aktif) - 42 }
              : { right: lebar - x(aktif) + 42, maxWidth: x(aktif) - 42 }
          }
        >
          <p className="font-semibold tabular-nums">{tulis(metrik.seri[aktif]!)}</p>
          <p className="flex items-center gap-1.5 text-xs text-white/80">
            <span className="h-0.5 w-2.5 rounded-full bg-[#7fc79b]" />
            {judulTitik(titik[aktif]!)}
            {belumSelesai && aktif === n - 1 ? ", masih berjalan" : ""}
            {aktif === puncak && tertinggi > 0 ? ", paling tinggi" : ""}
          </p>
          {titikSebelum[aktif] ? (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-white/70 tabular-nums">
              <span className="h-0.5 w-2.5 rounded-full bg-white/50" />
              {tulis(metrik.seriSebelum[aktif]!)} pada {judulTitik(titikSebelum[aktif]!)}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
