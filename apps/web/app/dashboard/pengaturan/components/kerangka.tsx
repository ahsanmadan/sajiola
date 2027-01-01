"use client";

import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { DashboardPageHeading } from "../../components/dashboard-page-heading";
import { RangkaSetelan } from "../../components/rangka";

/** Kepala dan lebar halaman pengaturan yang memakai simpanan browser. */
export function HalamanPengaturan({
  judul,
  ikon,
  aksi,
  siap,
  sempit = false,
  rangka,
  children,
}: {
  judul: string;
  ikon: IconSvgElement;
  aksi?: ReactNode;
  /** Salah selama simpanan browser belum dibaca. */
  siap: boolean;
  sempit?: boolean;
  /** Kerangka saat memuat bila bentuk halamannya bukan kelompok kartu. */
  rangka?: ReactNode;
  children: ReactNode;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`masuk-halaman mx-auto w-full px-4 py-6 md:px-8 md:py-10 ${sempit ? "max-w-[784px]" : "max-w-[1112px]"}`}
      >
        <header className="kepala-lekat mb-6 flex min-h-8 flex-wrap items-center justify-between gap-x-6 gap-y-3 [--atas:1.5rem] md:[--atas:2.5rem]">
          <DashboardPageHeading
            icon={
              <HugeiconsIcon aria-hidden="true" icon={ikon} size={20} strokeWidth={1.5} />
            }
            title={judul}
          />
          {siap ? aksi : null}
        </header>
        <div className="-mt-3">
          {siap ? (
            children
          ) : (
            rangka ?? <RangkaSetelan label="Memuat pengaturan" />
          )}
        </div>
      </div>
    </MotionConfig>
  );
}

/** Angka yang bergulir per huruf. Hanya huruf yang berubah yang bergerak. */
export function AngkaGulir({ children, className = "" }: { children: string; className?: string }) {
  const huruf = [...children];
  return (
    <span className={`inline-flex tabular-nums ${className}`}>
      <span className="sr-only">{children}</span>
      {huruf.map((h, i) => (
        <span
          aria-hidden="true"
          className="angka-gulir"
          key={`${huruf.length - i}-${h}`}
          style={{ animationDelay: `${(huruf.length - i) * 18}ms` }}
        >
          {h}
        </span>
      ))}
    </span>
  );
}

/** Pilihan satu dari beberapa berupa keping. Panah papan ketik memindahkannya. */
export function Keping<T extends string>({
  label,
  nama,
  nilai,
  pilihan,
  onUbah,
}: {
  label: string;
  nama: string;
  nilai: T;
  pilihan: readonly { nilai: T; label: string }[];
  onUbah: (nilai: T) => void;
}) {
  return (
    <fieldset className="flex min-w-0 flex-wrap gap-1.5">
      <legend className="sr-only">{label}</legend>
      {pilihan.map((p) => (
        <label
          className="inline-flex h-8 cursor-pointer items-center rounded-full border border-[#d8d8d8] px-3.5 text-[13px] text-[#101010] transition-[background-color,color,scale] select-none not-has-checked:hover:bg-[#f2f2f2] active:scale-95 has-checked:border-[#101010] has-checked:bg-[#101010] has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent max-md:h-10 motion-reduce:transition-none"
          key={p.nilai}
        >
          <input
            checked={p.nilai === nilai}
            className="sr-only"
            name={nama}
            onChange={() => onUbah(p.nilai)}
            type="radio"
          />
          {p.label}
        </label>
      ))}
    </fieldset>
  );
}

/** Penggeser hitam dengan pegangan besar. */
export function Geser({
  nilai,
  min = 0,
  maks,
  langkah = 1,
  onUbah,
  ...lain
}: {
  id?: string;
  nilai: number;
  min?: number;
  maks: number;
  langkah?: number;
  disabled?: boolean;
  onUbah: (nilai: number) => void;
  "aria-label"?: string;
  "aria-valuetext": string;
}) {
  return (
    <input
      {...lain}
      className="geser"
      max={maks}
      min={min}
      onChange={(e) => onUbah(Number(e.target.value))}
      step={langkah}
      style={{ "--isi": `${((nilai - min) / (maks - min)) * 100}%` } as React.CSSProperties}
      type="range"
      value={nilai}
    />
  );
}
