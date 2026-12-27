"use client";

import { CalendarBlank } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { useState } from "react";
import { statusTugas, type TugasKurir } from "./kurir-data";

const HARI_SINGKAT = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const HARI_LIBUR_OFFSET = 3;
const SPRING_HOVER = {
  type: "spring" as const,
  stiffness: 420,
  damping: 34,
  mass: 0.6,
};
const SPRING_ACTIVE = {
  type: "spring" as const,
  stiffness: 380,
  damping: 30,
  mass: 0.7,
};

export function KurirJadwal({
  hariDipilih,
  onPilihHari,
  tugasSaya,
  onBukaRincian,
}: {
  hariDipilih: number;
  onPilihHari: (hariOffset: number) => void;
  tugasSaya: (hariOffset: number) => TugasKurir[];
  onBukaRincian: (id: string) => void;
}) {
  const [hoverHari, setHoverHari] = useState<number | null>(null);
  const daftarHari = tugasSaya(hariDipilih);

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col gap-4 p-4 lg:px-8 lg:py-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[#101010]">
          <CalendarBlank size={20} />
          <h1 className="text-base font-semibold tracking-[-0.02em] lg:text-lg">
            Jadwal
          </h1>
        </div>
        <span className="rounded-full border border-[#e3e7e3] bg-white px-3 py-1 text-xs font-semibold text-[#234d35]">
          {daftarHari.length} tugas
        </span>
      </div>

      <section className="flex flex-1 flex-col overflow-hidden rounded-[16px] border border-[#e3e7e3] bg-white">
        <div
          className="grid grid-cols-7 gap-1.5 border-b border-[#edf0ed] p-3 lg:gap-2.5 lg:p-4"
          onMouseLeave={() => setHoverHari(null)}
        >
          {Array.from({ length: 7 }, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() + i);
            const ada = tugasSaya(i).length > 0;
            const libur = i === HARI_LIBUR_OFFSET;
            const dipilih = hariDipilih === i;
            const disorot = hoverHari === i && !dipilih;
            return (
              <button
                aria-pressed={dipilih}
                className={`relative isolate grid justify-items-center gap-0.5 rounded-xl border py-2 text-[11px] transition-colors ${
                  dipilih
                    ? "border-transparent text-[#d5e8dc]"
                    : "border-[#e3e7e3] bg-[#fafbfa] text-[#5d685f]"
                }`}
                key={i}
                onClick={() => onPilihHari(i)}
                onMouseEnter={() => setHoverHari(i)}
                type="button"
              >
                {disorot ? (
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-0 -z-20 rounded-xl bg-black/[0.06]"
                    layoutId="jadwal-hari-hover"
                    transition={SPRING_HOVER}
                  />
                ) : null}
                {dipilih ? (
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 rounded-xl bg-[#204b36] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_2px_6px_rgba(0,0,0,0.2)]"
                    layoutId="jadwal-hari-active"
                    transition={SPRING_ACTIVE}
                  />
                ) : null}
                <span className="relative z-10">{HARI_SINGKAT[d.getDay()]}</span>
                <strong
                  className={`relative z-10 text-sm font-semibold ${
                    dipilih ? "text-white" : "text-[#101010]"
                  }`}
                >
                  {d.getDate()}
                </strong>
                {libur ? (
                  <span
                    className={`relative z-10 text-[9px] font-bold ${
                      dipilih ? "text-[#ffd9d4]" : "text-[#b42318]"
                    }`}
                  >
                    Libur
                  </span>
                ) : ada ? (
                  <span
                    className={`relative z-10 size-1.5 rounded-full ${
                      dipilih ? "bg-[#7fd18b]" : "bg-[#35684a]"
                    }`}
                  />
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="hidden grid-cols-[100px_minmax(0,1.5fr)_140px_100px_130px] items-center gap-3 border-b border-[#edf0ed] bg-[#fafbfa] px-4 py-2.5 text-[11.5px] font-medium text-[#5d685f] sm:grid">
          <span>Jam tiba</span>
          <span>Tujuan</span>
          <span>Layanan</span>
          <span>Porsi</span>
          <span>Status</span>
        </div>

        {hariDipilih === HARI_LIBUR_OFFSET ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-1 px-6 py-16 text-center">
            <strong className="text-sm font-semibold text-[#101010]">
              Hari libur — catering tutup
            </strong>
            <span className="text-xs text-[#5d685f]">
              Tidak ada pengantaran. Buka lagi besok 06.00–18.00.
            </span>
          </div>
        ) : daftarHari.length ? (
          <div className="divide-y divide-[#f0f2f0]">
            {daftarHari.map((t) => (
              <button
                className="grid w-full grid-cols-1 gap-1 px-4 py-3.5 text-left transition-colors hover:bg-[#fafbfa] sm:grid-cols-[100px_minmax(0,1.5fr)_140px_100px_130px] sm:items-center sm:gap-3"
                key={t.id}
                onClick={() => onBukaRincian(t.id)}
                type="button"
              >
                <div className="flex items-center justify-between sm:block">
                  <span className="text-xs font-semibold text-[#234d35]">
                    Tiba {t.jamTiba}
                  </span>
                  <span className="rounded-md bg-[#f1f2f1] px-2 py-0.5 text-[11px] font-medium text-[#4a4a4a] sm:hidden">
                    {statusTugas(t)}
                  </span>
                </div>

                <div className="min-w-0">
                  <strong className="block truncate text-sm font-semibold text-[#101010]">
                    {t.nama}
                  </strong>
                  <span className="block truncate text-xs text-[#5d685f]">
                    {t.alamat} · Zona {t.zona}
                  </span>
                </div>

                <span className="hidden text-xs text-[#4a4a4a] sm:block">
                  {t.jenis}
                </span>

                <span className="text-xs font-medium text-[#101010]">
                  {t.porsi} porsi
                </span>

                <div className="hidden sm:block">
                  <span className="inline-block rounded-md bg-[#f1f2f1] px-2.5 py-0.5 text-[11px] font-medium text-[#4a4a4a]">
                    {statusTugas(t)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center text-xs text-[#5d685f]">
            Tidak ada tugas di tanggal ini
          </div>
        )}
      </section>
    </div>
  );
}
