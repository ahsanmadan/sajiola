"use client";

import { CalendarBlank, LockSimple, Pause, Play } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { formatTanggal, type LanggananAktif } from "./data-akun";

export function KartuLangganan({
  langganan,
  onToggleStatus,
  onToggleLewati,
}: {
  langganan: LanggananAktif;
  onToggleStatus: () => void;
  onToggleLewati: (jadwalId: string) => void;
}) {
  const rasio =
    langganan.totalPorsi > 0
      ? Math.min(1, Math.max(0, langganan.sisaPorsi / langganan.totalPorsi))
      : 0;
  const radius = 38;
  const keliling = 2 * Math.PI * radius;
  const offset = keliling * (1 - rasio);

  return (
    <section className="rounded-[20px] border border-[#e5e9e5] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative grid size-24 shrink-0 place-items-center">
            <svg
              aria-hidden="true"
              className="-rotate-90"
              height={92}
              viewBox="0 0 92 92"
              width={92}
            >
              <circle
                cx={46}
                cy={46}
                fill="none"
                r={radius}
                stroke="#e8ede8"
                strokeWidth={8}
              />
              <motion.circle
                animate={{ strokeDashoffset: offset }}
                cx={46}
                cy={46}
                fill="none"
                initial={{ strokeDashoffset: keliling }}
                r={radius}
                stroke={langganan.status === "Aktif" ? "#015f1d" : "#8a8a8a"}
                strokeDasharray={keliling}
                strokeLinecap="round"
                strokeWidth={8}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />
            </svg>
            <div className="absolute text-center">
              <p className="text-[16px] leading-5 font-bold text-[#101010]">
                {langganan.sisaPorsi}/{langganan.totalPorsi}
              </p>
              <p className="text-[11px] text-[#5d685f]">porsi</p>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex rounded-full px-2.5 py-0.5 text-[12px] font-medium ${
                  langganan.status === "Aktif"
                    ? "bg-[#cdf0cd] text-[#0f5f1f]"
                    : "bg-[#f2f2f2] text-[#4a4a4a]"
                }`}
              >
                {langganan.status}
              </span>
              <span className="text-[12px] text-[#5d685f]">
                {langganan.kode}
              </span>
            </div>
            <h2 className="mt-1.5 text-[16px] leading-6 font-semibold text-[#101010]">
              {langganan.namaPaket}
            </h2>
            <p className="mt-0.5 text-[13px] text-[#5d685f]">
              Jadwal rutin: {langganan.jadwalRutin}
            </p>
          </div>
        </div>

        <button
          className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015f1d] ${
            langganan.status === "Aktif"
              ? "border border-[#d8ded8] bg-white text-[#101010] hover:bg-[#f2f4f2]"
              : "bg-[#015f1d] text-white hover:bg-[#014d18]"
          }`}
          onClick={onToggleStatus}
          type="button"
        >
          {langganan.status === "Aktif" ? (
            <>
              <Pause aria-hidden="true" size={14} weight="fill" />
              Jeda langganan
            </>
          ) : (
            <>
              <Play aria-hidden="true" size={14} weight="fill" />
              Lanjutkan langganan
            </>
          )}
        </button>
      </div>

      <div className="mt-5 border-t border-[#eef1ee] pt-4">
        <p className="text-[13px] font-semibold text-[#101010]">
          Jadwal pengiriman mendatang
        </p>
        <p className="mt-0.5 text-[12px] text-[#5d685f]">
          Jadwal yang sudah melewati batas penguncian tetap berjalan.
        </p>

        <ul className="mt-3 space-y-2">
          {langganan.jadwalMendatang.map((jadwal) => (
            <li
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#f7f9f7] px-3.5 py-2.5"
              key={jadwal.id}
            >
              <div className="flex items-start gap-2.5">
                <CalendarBlank
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[#015f1d]"
                  size={17}
                />
                <div>
                  <p
                    className={`text-[13px] font-medium ${
                      jadwal.dilewati
                        ? "text-[#7c867e] line-through"
                        : "text-[#101010]"
                    }`}
                  >
                    {formatTanggal(jadwal.tanggal)} · {jadwal.jam} WIB
                  </p>
                  <p className="text-[12px] text-[#5d685f]">{jadwal.menu}</p>
                </div>
              </div>

              {jadwal.terkunci ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#e8ede8] px-2.5 py-1 text-[12px] font-medium text-[#465249]">
                  <LockSimple aria-hidden="true" size={12} weight="fill" />
                  Terkunci
                </span>
              ) : (
                <button
                  className={`h-8 rounded-full px-3.5 text-[12px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015f1d] ${
                    jadwal.dilewati
                      ? "bg-[#101010] text-white hover:bg-[#2a2a2a]"
                      : "border border-[#d8ded8] bg-white text-[#101010] hover:bg-[#f2f4f2]"
                  }`}
                  disabled={langganan.status === "Dijeda"}
                  onClick={() => onToggleLewati(jadwal.id)}
                  type="button"
                >
                  {jadwal.dilewati ? "Batalkan lewati" : "Lewati tanggal"}
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
