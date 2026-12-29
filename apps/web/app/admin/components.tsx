"use client";

import { Cancel01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Info } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { LABEL_STATUS, type StatusPemilik } from "./lib";

// Pola visual mengikuti dashboard pemilik katering:
// kartu pengaturan (potongan.tsx), tabel pelanggan/pesanan, dan
// toolbar pencarian pil pada halaman pesanan.

export const kartuAdmin =
  "rounded-[20px] shadow-[0_0_2px_rgba(0,0,0,0.24),0_2px_12px_rgba(0,0,0,0.02),0_4px_16px_rgba(0,0,0,0.02),0_4px_48px_rgba(0,0,0,0.02)]";

export const gayaIsianAdmin =
  "h-8 w-full rounded-lg border border-[#d9d9d9] bg-white px-3 text-[13px] leading-5 text-[#101010] placeholder:text-[#8a8a8a] focus-visible:border-[#101010] focus-visible:outline-none";

export const gayaIsianAreaAdmin =
  "w-full rounded-lg border border-[#d9d9d9] bg-white px-3 py-2 text-[13px] leading-5 text-[#101010] placeholder:text-[#8a8a8a] focus-visible:border-[#101010] focus-visible:outline-none";

const WARNA_STATUS: Record<StatusPemilik, string> = {
  menunggu: "bg-[#fdf0d5] font-medium text-[#7a4d00]",
  aktif: "bg-[#cdf0cd] font-medium text-[#0f5f1f]",
  ditangguhkan: "bg-[#fde8d7] font-medium text-[#8a3c00]",
  ditolak: "bg-[#fbdede] font-medium text-[#8f1d1d]",
};

export function BadgeStatus({ status }: { status: StatusPemilik }) {
  return (
    <span
      className={`inline-flex shrink-0 rounded-lg px-2 py-1 text-[12px] leading-[18px] whitespace-nowrap ${WARNA_STATUS[status]}`}
    >
      {LABEL_STATUS[status]}
    </span>
  );
}

export function LencanaAdmin({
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

export function InisialUsaha({ nama }: { nama: string }) {
  const inisial = nama
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((kata) => kata[0]?.toUpperCase())
    .join("");
  return (
    <span
      aria-hidden="true"
      className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#f0f1f0] text-[11px] font-semibold text-[#4a4a4a]"
    >
      {inisial || "S"}
    </span>
  );
}

export function PencarianPil({
  id,
  label,
  placeholder,
  nilai,
  onChange,
}: {
  id: string;
  label: string;
  placeholder: string;
  nilai: string;
  onChange: (nilai: string) => void;
}) {
  return (
    <label className="flex h-10 min-w-56 flex-1 items-center gap-2 rounded-full border border-line bg-white px-3 focus-within:border-[#8a8a8a]">
      <HugeiconsIcon
        aria-hidden="true"
        className="shrink-0 text-muted"
        icon={Search01Icon}
        size={17}
        strokeWidth={1.5}
      />
      <span className="sr-only">{label}</span>
      <input
        autoComplete="off"
        className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
        id={id}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        type="search"
        value={nilai}
      />
      {nilai ? (
        <button
          aria-label="Hapus pencarian"
          className="grid size-7 shrink-0 place-items-center rounded-md text-muted hover:bg-[#f2f3f2] hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
          onClick={() => onChange("")}
          type="button"
        >
          <HugeiconsIcon
            aria-hidden="true"
            icon={Cancel01Icon}
            size={14}
            strokeWidth={1.5}
          />
        </button>
      ) : null}
    </label>
  );
}

export function TabTampilan<T extends string>({
  label,
  pilihan,
  aktif,
  onPilih,
}: {
  label: string;
  pilihan: readonly { nilai: T; label: string }[];
  aktif: T;
  onPilih: (nilai: T) => void;
}) {
  return (
    <div className="overflow-x-auto border-b border-line">
      <div
        aria-label={label}
        className="flex min-w-max items-center gap-1 px-4 pt-3"
        role="group"
      >
        {pilihan.map((item) => (
          <button
            aria-pressed={aktif === item.nilai}
            className={`h-7 border-b-2 px-2.5 text-xs leading-4 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent motion-reduce:transition-none ${
              aktif === item.nilai
                ? "border-black text-ink"
                : "border-transparent text-muted hover:text-ink"
            }`}
            key={item.nilai}
            onClick={() => onPilih(item.nilai)}
            type="button"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function PesanError({ pesan }: { pesan: string }) {
  return (
    <div className="px-5 py-4 sm:px-6 sm:py-5">
      <div
        className="flex items-start gap-2 rounded-xl bg-[#fbdede] px-3 py-2.5 text-[13px] leading-5 text-[#101010]"
        role="alert"
      >
        <Info
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-[#8f1d1d]"
          size={16}
          weight="fill"
        />
        <p className="min-w-0 flex-1">
          <span className="font-semibold">Tidak bisa memuat data admin.</span>{" "}
          {pesan}
        </p>
      </div>
    </div>
  );
}

export function KerangkaMemuat({ label = "Memuat data…" }: { label?: string }) {
  return (
    <div aria-busy="true" className="px-5 py-4 sm:px-6 sm:py-5" role="status">
      <span className="sr-only">{label}</span>
      <div className="h-5 w-44 animate-pulse rounded-md bg-[#f0f1f0]" />
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            className="h-24 animate-pulse rounded-[20px] bg-[#f7f8f7]"
            key={i}
          />
        ))}
      </div>
      <div className="mt-4 h-64 animate-pulse rounded-[20px] bg-[#f7f8f7]" />
    </div>
  );
}

export function KeadaanKosong({
  judul,
  keterangan,
  aksi,
}: {
  judul: string;
  keterangan: string;
  aksi?: ReactNode;
}) {
  return (
    <div
      aria-live="polite"
      className="mx-auto flex max-w-md flex-col items-center px-4 py-12 text-center"
    >
      <h2 className="text-base font-semibold text-ink">{judul}</h2>
      <p className="mt-1.5 text-sm leading-5 text-muted">{keterangan}</p>
      {aksi ? <div className="mt-4">{aksi}</div> : null}
    </div>
  );
}

export function BidangAdmin({
  label,
  bantuan,
  children,
}: {
  label: string;
  bantuan?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-[13px] leading-5 font-medium text-[#101010]">
        {label}
      </span>
      <span className="mt-1.5 block">{children}</span>
      {bantuan ? (
        <span className="mt-1 block text-[12px] leading-[18px] text-[#4a4a4a]">
          {bantuan}
        </span>
      ) : null}
    </label>
  );
}

export const tombolUtamaAdmin =
  "inline-flex h-7 items-center justify-center gap-1 rounded-full bg-gradient-to-b from-[#303030] to-[#202020] px-3 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_1px_2px_rgba(0,0,0,0.24)] no-underline hover:from-[#383838] hover:to-[#252525] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50";
