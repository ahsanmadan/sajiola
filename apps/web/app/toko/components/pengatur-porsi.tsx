"use client";

import { Minus, Plus } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { fokus } from "../../_pelanggan/gaya";
import { PORSI_MAKSIMAL } from "./simpanan";

const tombol = `grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-(--t-langganan-muda) text-(--t-tinta) hover:bg-(--t-langganan) active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 ${fokus}`;

/** Tombol kurang dan tambah, dengan angka yang juga bisa diketik. */
export function PengaturPorsi({
  id,
  nama,
  nilai,
  minimal,
  onUbah,
}: {
  id?: string;
  nama: string;
  nilai: number;
  minimal: number;
  onUbah: (nilai: number) => void;
}) {
  const [teks, setTeks] = useState(String(nilai));
  useEffect(() => setTeks(String(nilai)), [nilai]);

  function pakai() {
    const angka = Math.round(Number(teks)) || minimal;
    const jepit = Math.min(PORSI_MAKSIMAL, Math.max(minimal, angka));
    setTeks(String(jepit));
    if (jepit !== nilai) onUbah(jepit);
  }

  return (
    <div className="flex items-center gap-2">
      <button
        aria-label={`Kurangi porsi ${nama}`}
        className={tombol}
        disabled={nilai <= minimal}
        onClick={() => onUbah(nilai - 1)}
        type="button"
      >
        <Minus aria-hidden="true" size={18} weight="bold" />
      </button>
      <input
        aria-label={id ? undefined : `Jumlah porsi ${nama}`}
        className={`h-12 w-20 rounded-xl border-2 border-(--t-garis) text-center text-[1.125rem] font-semibold tabular-nums ${fokus}`}
        id={id}
        inputMode="numeric"
        onBlur={pakai}
        onChange={(e) => setTeks(e.target.value.replace(/\D/g, "").slice(0, 5))}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            pakai();
          }
        }}
        value={teks}
      />
      <button
        aria-label={`Tambah porsi ${nama}`}
        className={tombol}
        disabled={nilai >= PORSI_MAKSIMAL}
        onClick={() => onUbah(nilai + 1)}
        type="button"
      >
        <Plus aria-hidden="true" size={18} weight="bold" />
      </button>
    </div>
  );
}
