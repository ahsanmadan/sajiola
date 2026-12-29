import type { ReactNode } from "react";
import { LABEL_STATUS, type StatusPemilik } from "./lib";

const WARNA_STATUS: Record<StatusPemilik, string> = {
  menunggu: "bg-amber-100 text-amber-900",
  aktif: "bg-accent-soft text-accent-strong",
  ditangguhkan: "bg-orange-100 text-orange-900",
  ditolak: "bg-red-100 text-red-900",
};

export function BadgeStatus({ status }: { status: StatusPemilik }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${WARNA_STATUS[status]}`}
    >
      {LABEL_STATUS[status]}
    </span>
  );
}

export function Kartu({
  judul,
  keterangan,
  children,
}: {
  judul?: string;
  keterangan?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5">
      {judul ? <h2 className="text-base font-semibold">{judul}</h2> : null}
      {keterangan ? (
        <p className="mt-1 text-sm text-muted">{keterangan}</p>
      ) : null}
      <div className={judul || keterangan ? "mt-4" : undefined}>{children}</div>
    </section>
  );
}

export function PesanError({ pesan }: { pesan: string }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-900"
    >
      <p className="font-semibold">Tidak bisa memuat data admin.</p>
      <p className="mt-1">{pesan}</p>
    </div>
  );
}

export function Memuat({ label = "Memuat data…" }: { label?: string }) {
  return <p className="py-8 text-center text-sm text-muted">{label}</p>;
}

export const kelasInput =
  "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent-soft";

export const kelasLabel = "block text-sm font-medium text-ink";

export function Bidang({
  label,
  children,
  bantuan,
}: {
  label: string;
  children: ReactNode;
  bantuan?: string;
}) {
  return (
    <label className="block">
      <span className={kelasLabel}>{label}</span>
      <span className="mt-1 block">{children}</span>
      {bantuan ? (
        <span className="mt-1 block text-xs text-muted">{bantuan}</span>
      ) : null}
    </label>
  );
}

export function Tombol({
  children,
  onClick,
  type = "button",
  varian = "utama",
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  varian?: "utama" | "biasa" | "bahaya";
  disabled?: boolean;
}) {
  const gaya =
    varian === "utama"
      ? "bg-accent text-white hover:bg-accent-strong"
      : varian === "bahaya"
        ? "border border-red-300 bg-white text-red-800 hover:bg-red-50"
        : "border border-line bg-white text-ink hover:bg-[#f2f2f2]";
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-full px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${gaya}`}
    >
      {children}
    </button>
  );
}
