"use client";

import { Switch } from "@animate-ui/react/primitives/base-ui/switch";
import { CaretRight, Info } from "@phosphor-icons/react";
import {
  forwardRef,
  type ComponentProps,
  type ComponentType,
  type ReactNode,
} from "react";

export const kartu =
  "rounded-[20px] shadow-[0_0_2px_rgba(0,0,0,0.24),0_2px_12px_rgba(0,0,0,0.02),0_4px_16px_rgba(0,0,0,0.02),0_4px_48px_rgba(0,0,0,0.02)]";

export const gayaIsian =
  "h-8 w-full rounded-[10px] border border-[#d8d8d8] bg-white px-3 text-[13px] leading-5 text-[#101010] outline-none transition-colors placeholder:text-[#606060] hover:border-[#b5b5b5] focus:border-[#111] focus:ring-2 focus:ring-[#111]/10 aria-invalid:border-[#a33535] max-md:h-10 max-md:text-base motion-reduce:transition-none";

/** Tinggi awalnya ditentukan pemakai lewat `min-h-*`. */
export const gayaTeksPanjang =
  "w-full resize-y rounded-[10px] border border-[#d8d8d8] bg-white px-3 py-2 text-[13px] leading-5 text-[#101010] outline-none transition-colors placeholder:text-[#606060] hover:border-[#b5b5b5] focus:border-[#111] focus:ring-2 focus:ring-[#111]/10 aria-invalid:border-[#a33535] max-md:text-base motion-reduce:transition-none";

type Ikon = ComponentType<{ className?: string; size?: number }>;

export function Bagian({
  judul,
  keterangan,
  aksi,
  info = false,
  children,
}: {
  judul: string;
  keterangan?: string;
  aksi?: ReactNode;
  info?: boolean;
  children: ReactNode;
}) {
  return (
    <section className="mt-8 first:mt-0">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="flex items-center gap-1.5 text-[15px] leading-5 font-semibold text-[#101010]">
            {judul}
            {info ? (
              <Info
                aria-hidden="true"
                className="text-[#4a4a4a]"
                size={14}
                weight="fill"
              />
            ) : null}
          </h2>
          {keterangan ? (
            <p className="mt-1 text-[13px] leading-5 text-[#4a4a4a]">
              {keterangan}
            </p>
          ) : null}
        </div>
        {aksi ? <div className="shrink-0">{aksi}</div> : null}
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export function Kartu({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`overflow-hidden ${kartu} bg-white ${className}`}>
      {children}
    </div>
  );
}

export function Baris({
  ikon: Ikon,
  judul,
  keterangan,
  kanan,
  panah = false,
  bawah,
  buka,
  onClick,
}: {
  ikon: Ikon;
  judul: string;
  keterangan?: string;
  kanan?: ReactNode;
  panah?: boolean;
  bawah?: ReactNode;
  /** Diisi bila baris ini membuka isian di bawahnya. Panahnya ikut berputar. */
  buka?: boolean;
  onClick?: () => void;
}) {
  const isi = (
    <>
      <div className="flex items-start gap-3">
        <Ikon
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-[#4a4a4a]"
          size={20}
        />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] leading-5 text-[#101010]">{judul}</p>
          {keterangan ? (
            <p className="text-[13px] leading-5 text-[#4a4a4a]">
              {keterangan}
            </p>
          ) : null}
        </div>
        {kanan ? <div className="shrink-0 pt-0.5">{kanan}</div> : null}
        {panah ? (
          <CaretRight
            aria-hidden="true"
            className={`mt-0.5 shrink-0 text-[#4a4a4a] transition-transform duration-200 motion-reduce:transition-none ${
              buka === undefined ? "" : buka ? "-rotate-90" : "rotate-90"
            }`}
            size={16}
          />
        ) : null}
      </div>
      {bawah ? <div className="mt-3 pl-8">{bawah}</div> : null}
    </>
  );

  if (onClick) {
    return (
      <button
        aria-expanded={buka}
        className="block w-full cursor-pointer px-4 py-[10px] text-left transition-colors hover:bg-[#fafafa] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#101010]"
        onClick={onClick}
        type="button"
      >
        {isi}
      </button>
    );
  }

  return <div className="px-4 py-[10px]">{isi}</div>;
}

export function Pemisah() {
  return <div aria-hidden="true" className="mx-4 h-px bg-[#f2f2f2]" />;
}

export function Lencana({
  children,
  hijau = false,
}: {
  children: ReactNode;
  hijau?: boolean;
}) {
  return (
    <span
      className={`shrink-0 rounded-lg px-2 py-1 text-[12px] leading-[18px] ${
        hijau
          ? "bg-[#cdf0cd] font-medium text-[#0f5f1f]"
          : "bg-[#f2f2f2] text-[#4a4a4a]"
      }`}
    >
      {children}
    </span>
  );
}

export const TombolPil = forwardRef<
  HTMLButtonElement,
  ComponentProps<"button"> & { gelap?: boolean; garis?: boolean }
>(function TombolPil(
  { children, gelap = false, garis = false, className = "", type = "button", ...props },
  ref,
) {
  return (
    <button
      {...props}
      className={`inline-flex h-7 cursor-pointer items-center justify-center gap-1 rounded-full px-3 max-md:h-10 max-md:px-4 text-[13px] leading-5 font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010] disabled:cursor-not-allowed disabled:border-transparent disabled:bg-[#e3e3e3] disabled:text-[#8a8a8a] ${
        gelap
          ? "bg-[#1a1a1a] text-white hover:bg-[#2e2e2e]"
          : garis
            ? "border border-[#d9d9d9] bg-white text-[#101010] hover:bg-[#f7f7f7]"
            : "bg-[#f1f1f1] text-[#101010] hover:bg-[#e7e7e7]"
      } ${className}`}
      ref={ref}
      type={type}
    >
      {children}
    </button>
  );
});

export function Banner({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-2 rounded-xl bg-[#e8f4fb] px-3 py-2.5 text-[13px] leading-5 text-[#101010]">
      <Info
        aria-hidden="true"
        className="mt-0.5 shrink-0 text-[#2b7bb9]"
        size={16}
        weight="fill"
      />
      <p className="min-w-0 flex-1">{children}</p>
    </div>
  );
}

export function Sakelar({
  label,
  aktif = true,
  checked,
  onChange,
}: {
  label: string;
  aktif?: boolean;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
}) {
  return (
    <Switch.Root
      aria-label={label}
      checked={checked}
      className="relative inline-flex h-6 w-10 cursor-pointer items-center rounded-full border-0 bg-[#d9d9d9] p-0 transition-colors data-[checked]:bg-[#1a1a1a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]"
      defaultChecked={checked === undefined ? aktif : undefined}
      onCheckedChange={(next) => onChange?.(next)}
    >
      <Switch.Thumb className="pointer-events-none block size-5 translate-x-0.5 rounded-full bg-white data-[checked]:translate-x-[18px]" />
    </Switch.Root>
  );
}

export function KotakAbu({ children }: { children: ReactNode }) {
  return (
    <div className="truncate rounded-lg bg-[#f2f2f2] px-3 py-2 text-[13px] leading-5 text-[#4a4a4a]">
      {children}
    </div>
  );
}

export function Catatan({
  children,
  className = "mt-2",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={`${className} text-[12px] leading-[18px] text-[#4a4a4a]`}>
      {children}
    </p>
  );
}