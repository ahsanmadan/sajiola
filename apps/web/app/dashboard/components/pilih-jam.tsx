"use client";

import { AnimateUIProvider } from "@animate-ui/react/provider";
import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
} from "@/components/animate-ui/select";
import { gayaBungkusSatuan, gayaIsianSatuan } from "./bagian-formulir";
import { bacaJam } from "./waktu";

const pilihan = Array.from({ length: 48 }, (_, i) => {
  const jam = `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`;
  return { label: jam, value: jam };
});

/** Pengganti isian jam bawaan browser. Bisa diketik atau dipilih, nilainya tetap "HH:MM". */
export function PilihJam({
  id,
  nilai,
  onUbah,
  invalid = false,
  describedBy,
  className = "",
}: {
  id: string;
  nilai: string;
  onUbah: (nilai: string) => void;
  invalid?: boolean;
  describedBy?: string;
  className?: string;
}) {
  // null berarti sedang tidak diketik, jadi yang tampil adalah nilai dari induknya.
  const [ketikan, setKetikan] = useState<string | null>(null);

  function selesai() {
    if (ketikan === null) return;
    const jam = ketikan.trim() ? bacaJam(ketikan) : "";
    if (jam !== null && jam !== nilai) onUbah(jam);
    setKetikan(null);
  }

  return (
    <div className={`${gayaBungkusSatuan} ${className}`}>
      <input
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        autoComplete="off"
        className={`${gayaIsianSatuan} md:text-[13px]`}
        id={id}
        inputMode="numeric"
        maxLength={5}
        onBlur={selesai}
        onChange={(e) => setKetikan(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") selesai();
        }}
        placeholder="Contoh 08:30"
        type="text"
        value={ketikan ?? nilai}
      />
      <AnimateUIProvider>
        <Select
          items={pilihan}
          onValueChange={(jam) => {
            if (typeof jam !== "string") return;
            setKetikan(null);
            onUbah(jam);
          }}
          value={pilihan.some((p) => p.value === nilai) ? nilai : null}
        >
          <SelectTrigger
            aria-label="Pilih jam"
            className="h-full! w-9! min-w-0! shrink-0 justify-center! rounded-none! border-0! bg-transparent px-0! hover:bg-[#f2f2f2] focus-visible:bg-[#f2f2f2]"
          >
            {null}
          </SelectTrigger>
          <SelectContent align="end" alignItemWithTrigger={false} className="max-h-64 w-28 min-w-28">
            <SelectGroup>
              {pilihan.map((p) => (
                <SelectItem key={p.value} value={p.value}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </AnimateUIProvider>
    </div>
  );
}
