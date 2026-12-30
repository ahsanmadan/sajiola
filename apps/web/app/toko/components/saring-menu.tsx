import { motion } from "motion/react";
import { fokus, isian } from "../../_pelanggan/gaya";
import type { Layanan } from "./data-toko";

export const ID_CARI = "cari-menu";

const label: Record<Layanan, string> = {
  Langganan: "Langganan",
  "Katering Acara": "Acara",
};

/** Tombol penyaring layanan. Tidak dipakai bila toko hanya punya satu layanan. */
export function SaringLayanan({
  tersedia,
  pilihan,
  onPilih,
}: {
  tersedia: Layanan[];
  pilihan: Layanan | null;
  onPilih: (layanan: Layanan | null) => void;
}) {
  return (
    <div aria-label="Saring layanan" className="flex flex-wrap gap-2" role="group">
      {[null, ...tersedia].map((l) => (
        <button
          aria-pressed={pilihan === l}
          className={`relative isolate min-h-12 cursor-pointer rounded-full border-2 border-(--t-tinta) bg-white px-5 font-semibold text-(--t-tinta) transition-colors duration-300 hover:bg-(--t-samar) aria-pressed:text-white ${fokus}`}
          key={l ?? "semua"}
          onClick={() => onPilih(l)}
          type="button"
        >
          {pilihan === l ? (
            <motion.span
              aria-hidden="true"
              className="absolute -inset-0.5 -z-1 rounded-full bg-(--t-tinta)"
              layoutId="saringan-aktif"
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
            />
          ) : null}
          {l ? label[l] : "Semua"}
        </button>
      ))}
    </div>
  );
}

export function CariMenu({
  kata,
  onUbah,
  className = "",
}: {
  kata: string;
  onUbah: (kata: string) => void;
  className?: string;
}) {
  return (
    <label className={`block font-semibold ${className}`}>
      Cari menu atau lauk
      <input
        className={`${isian} mt-2 font-normal`}
        id={ID_CARI}
        onChange={(e) => onUbah(e.target.value)}
        placeholder="Contoh: ayam"
        type="search"
        value={kata}
      />
    </label>
  );
}
