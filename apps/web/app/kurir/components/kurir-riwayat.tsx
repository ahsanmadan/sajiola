"use client";

import { CheckCircle, MagnifyingGlass } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { useState } from "react";
import { statusTugas, type TugasKurir } from "./kurir-data";

type FilterRiwayat = "semua" | "terkirim" | "gagal";
type PeriodeRiwayat = "semua" | "hari-ini" | "7-hari";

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

export function KurirRiwayat({
  semuaRiwayat,
  onBukaRincian,
  onKeBeranda,
}: {
  semuaRiwayat: TugasKurir[];
  onBukaRincian: (id: string) => void;
  onKeBeranda: () => void;
}) {
  const [filterRiwayat, setFilterRiwayat] = useState<FilterRiwayat>("semua");
  const [hoverFilter, setHoverFilter] = useState<FilterRiwayat | null>(null);
  const [periodeRiwayat, setPeriodeRiwayat] =
    useState<PeriodeRiwayat>("semua");
  const [hoverPeriode, setHoverPeriode] = useState<PeriodeRiwayat | null>(null);
  const [cariRiwayat, setCariRiwayat] = useState("");

  const tugasSelesai = semuaRiwayat.filter((t) => t.tahap === "selesai").length;
  const porsiGagal = semuaRiwayat.reduce(
    (acc, t) => acc + (t.tahap === "gagal" ? t.riwayat.gagal : 0),
    0,
  );
  const porsiTerkirim = semuaRiwayat.reduce(
    (acc, t) =>
      acc +
      (t.tahap === "selesai"
        ? t.porsi
        : Math.max(0, t.porsi - t.riwayat.gagal)),
    0,
  );

  const kata = cariRiwayat.trim().toLowerCase();
  const daftar = semuaRiwayat.filter((t) => {
    const cocokStatus =
      filterRiwayat === "terkirim"
        ? t.tahap === "selesai"
        : filterRiwayat === "gagal"
          ? t.tahap === "gagal"
          : true;
    const cocokPeriode =
      periodeRiwayat === "hari-ini"
        ? t.hariOffset === 0
        : periodeRiwayat === "7-hari"
          ? Math.abs(t.hariOffset) < 7
          : true;
    const cocokCari =
      !kata ||
      t.nama.toLowerCase().includes(kata) ||
      t.alamat.toLowerCase().includes(kata) ||
      t.jenis.toLowerCase().includes(kata);
    return cocokStatus && cocokPeriode && cocokCari;
  });

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col gap-4 p-4 lg:px-8 lg:py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[#101010]">
          <CheckCircle size={20} />
          <h1 className="text-base font-semibold tracking-[-0.02em] lg:text-lg">
            Riwayat
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="rounded-full border border-[#e3e7e3] bg-white px-3 py-1 font-medium text-[#4a4a4a]">
            <strong className="text-[#101010]">{tugasSelesai}</strong> selesai
          </span>
          <span className="rounded-full border border-[#e3e7e3] bg-white px-3 py-1 font-medium text-[#4a4a4a]">
            <strong className="text-[#0f5f1f]">{porsiTerkirim}</strong>{" "}
            terkirim
          </span>
          <span className="rounded-full border border-[#e3e7e3] bg-white px-3 py-1 font-medium text-[#4a4a4a]">
            <strong className="text-[#b42318]">{porsiGagal}</strong> gagal
          </span>
        </div>
      </div>

      <section className="flex flex-1 flex-col overflow-hidden rounded-[16px] border border-[#e3e7e3] bg-white">
        <div className="flex items-center border-b border-[#edf0ed] px-3 py-1.5">
          <div
            className="flex items-center gap-1"
            onMouseLeave={() => setHoverFilter(null)}
          >
            {(
              [
                ["semua", `Semua (${semuaRiwayat.length})`],
                ["terkirim", "Terkirim"],
                ["gagal", "Gagal"],
              ] as const
            ).map(([kunci, label]) => {
              const aktif = filterRiwayat === kunci;
              const disorot = hoverFilter === kunci && !aktif;
              return (
                <button
                  className={`relative isolate rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                    aktif
                      ? "text-white"
                      : "text-[#6a736c] hover:text-[#101010]"
                  }`}
                  key={kunci}
                  onClick={() => setFilterRiwayat(kunci)}
                  onMouseEnter={() => setHoverFilter(kunci)}
                  type="button"
                >
                  {disorot ? (
                    <motion.span
                      aria-hidden="true"
                      className="absolute inset-0 -z-20 rounded-full bg-black/[0.06]"
                      layoutId="riwayat-tab-hover"
                      transition={SPRING_HOVER}
                    />
                  ) : null}
                  {aktif ? (
                    <motion.span
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 rounded-full bg-gradient-to-b from-[#303030] to-[#1a1a1a] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_2px_6px_rgba(0,0,0,0.22)]"
                      layoutId="riwayat-tab-active"
                      transition={SPRING_ACTIVE}
                    />
                  ) : null}
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-[#edf0ed] bg-[#fafbfa] px-4 py-2.5">
          <label className="relative flex min-w-[200px] flex-1 items-center">
            <MagnifyingGlass
              className="pointer-events-none absolute left-3 text-[#6a736c]"
              size={14}
            />
            <input
              className="h-8 w-full rounded-lg border border-[#dce1dd] bg-white pr-3 pl-8 text-xs text-[#101010] outline-none placeholder:text-[#868f88] focus:border-[#234d35]"
              onChange={(e) => setCariRiwayat(e.target.value)}
              placeholder="Cari tujuan atau alamat..."
              type="search"
              value={cariRiwayat}
            />
          </label>
          <div
            className="flex items-center gap-0.5 rounded-full border border-[#dce1dd] bg-white p-0.5 text-[11px] font-semibold"
            onMouseLeave={() => setHoverPeriode(null)}
          >
            {(
              [
                ["semua", "Semua tanggal"],
                ["hari-ini", "Hari ini"],
                ["7-hari", "7 hari"],
              ] as const
            ).map(([val, lbl]) => {
              const aktif = periodeRiwayat === val;
              const disorot = hoverPeriode === val && !aktif;
              return (
                <button
                  className={`relative isolate rounded-full px-2.5 py-1 transition-colors ${
                    aktif ? "text-white" : "text-[#5d685f] hover:text-[#101010]"
                  }`}
                  key={val}
                  onClick={() => setPeriodeRiwayat(val)}
                  onMouseEnter={() => setHoverPeriode(val)}
                  type="button"
                >
                  {disorot ? (
                    <motion.span
                      aria-hidden="true"
                      className="absolute inset-0 -z-20 rounded-full bg-black/[0.06]"
                      layoutId="riwayat-periode-hover"
                      transition={SPRING_HOVER}
                    />
                  ) : null}
                  {aktif ? (
                    <motion.span
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 rounded-full bg-gradient-to-b from-[#303030] to-[#1a1a1a]"
                      layoutId="riwayat-periode-active"
                      transition={SPRING_ACTIVE}
                    />
                  ) : null}
                  <span className="relative z-10">{lbl}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="hidden grid-cols-[88px_minmax(0,1.4fr)_130px_90px_130px_minmax(0,1fr)] items-center gap-3 border-b border-[#edf0ed] bg-[#fafbfa] px-4 py-2.5 text-[11.5px] font-medium text-[#5d685f] sm:grid">
          <span>Waktu</span>
          <span>Tujuan</span>
          <span>Layanan</span>
          <span>Porsi</span>
          <span>Status</span>
          <span>Keterangan</span>
        </div>

        {!daftar.length ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-[#edf4ee] text-[#28593c]">
              <CheckCircle size={24} />
            </span>
            <h2 className="mt-3 text-sm font-semibold text-[#101010]">
              Belum ada riwayat
            </h2>
            <button
              className="mt-4 inline-flex h-9 items-center justify-center rounded-full bg-[#101010] px-5 text-xs font-semibold text-white"
              onClick={onKeBeranda}
              type="button"
            >
              Ke Beranda
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#f0f2f0]">
            {daftar.map((t) => {
              const gagal = t.tahap === "gagal";
              return (
                <button
                  className="grid w-full grid-cols-1 gap-1.5 px-4 py-3.5 text-left transition-colors hover:bg-[#fafbfa] sm:grid-cols-[88px_minmax(0,1.4fr)_130px_90px_130px_minmax(0,1fr)] sm:items-center sm:gap-3"
                  key={t.id}
                  onClick={() => onBukaRincian(t.id)}
                  type="button"
                >
                  <div className="flex items-center justify-between sm:block">
                    <span className="text-xs font-semibold text-[#234d35]">
                      {t.riwayat.waktu || t.jamTiba}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold sm:hidden ${
                        gagal
                          ? "bg-[#fef2f1] text-[#b42318]"
                          : "bg-[#cdf0cd] text-[#0f5f1f]"
                      }`}
                    >
                      {statusTugas(t)}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <strong className="block truncate text-sm font-semibold text-[#101010]">
                      {t.nama}
                    </strong>
                    <span className="block truncate text-xs text-[#5d685f]">
                      {t.alamat}
                    </span>
                  </div>

                  <span className="hidden text-xs text-[#4a4a4a] sm:block">
                    {t.jenis}
                  </span>

                  <span className="text-xs font-medium text-[#101010]">
                    {t.porsi} porsi
                  </span>

                  <div className="hidden sm:block">
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        gagal
                          ? "bg-[#fef2f1] text-[#b42318]"
                          : "bg-[#cdf0cd] text-[#0f5f1f]"
                      }`}
                    >
                      {statusTugas(t)}
                    </span>
                  </div>

                  <div className="min-w-0 text-xs text-[#4a4a4a]">
                    {gagal ? (
                      <span className="block truncate text-[#b42318]">
                        {t.riwayat.gagal} porsi · {t.riwayat.alasan}
                      </span>
                    ) : (
                      <span className="block truncate">
                        Penerima: <strong>{t.riwayat.penerima}</strong>
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
