"use client";

import {
  Bell,
  CaretRight,
  PencilSimple,
  Question,
  SignOut,
  User,
} from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { KurirAkun, PengaturanKurir } from "./kurir-data";

const SPRING_HOVER = {
  type: "spring" as const,
  stiffness: 420,
  damping: 34,
  mass: 0.6,
};

export function KurirProfil({
  kurir,
  pengaturan,
  onUbahTelepon,
  onToggleNotifikasi,
  onKeluar,
}: {
  kurir: KurirAkun;
  pengaturan: PengaturanKurir;
  onUbahTelepon: () => void;
  onToggleNotifikasi: () => void;
  onKeluar: () => void;
}) {
  const [hoverRow, setHoverRow] = useState<string | null>(null);
  const [panduanBuka, setPanduanBuka] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 p-4 lg:px-8 lg:py-6">
      <div className="flex items-center gap-2 text-[#101010]">
        <User size={20} />
        <h1 className="text-base font-semibold tracking-[-0.02em] lg:text-lg">
          Profil
        </h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-[380px_minmax(0,1fr)] lg:items-start lg:gap-5">
        <section className="overflow-hidden rounded-[16px] border border-[#e3e7e3] bg-white">
          <div className="flex items-center gap-3.5 bg-gradient-to-br from-[#153b2b] to-[#316448] p-5 text-white">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#cff2d5] text-lg font-semibold text-[#154228]">
              {kurir.inisial}
            </span>
            <div className="min-w-0">
              <strong className="block truncate text-base font-semibold">
                {kurir.nama}
              </strong>
            </div>
          </div>
          <div className="flex justify-between gap-3 px-4 py-3 text-xs">
            <span className="text-[#5d685f]">Email</span>
            <strong className="font-semibold text-[#101010]">
              {kurir.email}
            </strong>
          </div>
          <div className="mx-4 h-px bg-[#f0f2f0]" />
          <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
            <span className="text-[#5d685f]">Nomor HP</span>
            <button
              className="inline-flex items-center gap-1.5 font-semibold text-[#101010] hover:text-[#234d35]"
              onClick={onUbahTelepon}
              type="button"
            >
              <span>{kurir.telepon || "Belum diisi"}</span>
              <PencilSimple className="text-[#5d685f]" size={13} />
            </button>
          </div>
          <div className="mx-4 h-px bg-[#f0f2f0]" />
          <div className="flex justify-between gap-3 px-4 py-3 text-xs">
            <span className="text-[#5d685f]">Status akun</span>
            <span className="rounded-md bg-[#e4f2e8] px-2 py-0.5 text-[11px] font-semibold text-[#20583d]">
              {kurir.aktif ? "Aktif" : "Nonaktif"}
            </span>
          </div>
        </section>

        <div
          className="flex flex-col gap-4"
          onMouseLeave={() => setHoverRow(null)}
        >
          <section className="overflow-hidden rounded-[16px] border border-[#e3e7e3] bg-white">
            <div className="px-4 pt-3.5 pb-1 text-[11px] font-semibold text-[#5d685f]">
              Pengaturan
            </div>
            <div
              className="relative isolate flex items-center justify-between gap-3 px-4 py-3"
              onMouseEnter={() => setHoverRow("notif")}
            >
              {hoverRow === "notif" ? (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-x-1.5 inset-y-0.5 -z-10 rounded-xl bg-black/[0.04]"
                  layoutId="profil-row-hover"
                  transition={SPRING_HOVER}
                />
              ) : null}
              <div className="flex items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#ecf4ee] text-[#28593c]">
                  <Bell size={18} />
                </span>
                <strong className="text-xs font-semibold text-[#101010]">
                  Notifikasi tugas
                </strong>
              </div>
              <button
                aria-checked={pengaturan.notifikasiTugas}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                  pengaturan.notifikasiTugas ? "bg-[#234d35]" : "bg-[#d4dad5]"
                }`}
                onClick={onToggleNotifikasi}
                role="switch"
                type="button"
              >
                <span
                  className={`inline-block size-4 rounded-full bg-white shadow transition-transform ${
                    pengaturan.notifikasiTugas
                      ? "translate-x-6"
                      : "translate-x-1"
                  }`}
                />
              </button>
            </div>
            <div className="mx-4 h-px bg-[#f0f2f0]" />
            <button
              className="relative isolate flex w-full items-center gap-3 px-4 py-3 text-left text-[#b42318]"
              onClick={onKeluar}
              onMouseEnter={() => setHoverRow("keluar")}
              type="button"
            >
              {hoverRow === "keluar" ? (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-x-1.5 inset-y-0.5 -z-10 rounded-xl bg-[#b42318]/[0.06]"
                  layoutId="profil-row-hover"
                  transition={SPRING_HOVER}
                />
              ) : null}
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#fef2f1] text-[#b42318]">
                <SignOut size={18} />
              </span>
              <strong className="flex-1 text-xs font-semibold">Keluar</strong>
            </button>
          </section>

          <section className="overflow-hidden rounded-[16px] border border-[#e3e7e3] bg-white">
            <button
              aria-expanded={panduanBuka}
              className="relative isolate flex w-full cursor-pointer items-center gap-3 p-4 text-left"
              onClick={() => setPanduanBuka((v) => !v)}
              onMouseEnter={() => setHoverRow("panduan")}
              type="button"
            >
              {hoverRow === "panduan" ? (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-x-1.5 inset-y-1 -z-10 rounded-xl bg-black/[0.04]"
                  layoutId="profil-row-hover"
                  transition={SPRING_HOVER}
                />
              ) : null}
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#ecf4ee] text-[#28593c]">
                <Question size={18} />
              </span>
              <strong className="flex-1 text-xs font-semibold text-[#101010]">
                Panduan
              </strong>
              <motion.span
                animate={{ rotate: panduanBuka ? 90 : 0 }}
                className="inline-flex text-[#5d685f]"
                transition={{ duration: 0.22, ease: [0.2, 0.8, 0, 1] }}
              >
                <CaretRight size={15} />
              </motion.span>
            </button>
            <AnimatePresence initial={false}>
              {panduanBuka ? (
                <motion.div
                  animate={{ opacity: 1, height: "auto" }}
                  className="overflow-hidden"
                  exit={{ opacity: 0, height: 0 }}
                  initial={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.24, ease: [0.2, 0.8, 0, 1] }}
                >
                  <ul className="list-disc space-y-1 border-t border-[#f0f2f0] bg-[#f7f8f7] px-7 py-3 text-xs text-[#4a4a4a]">
                    <li>Cek isi makanan sebelum berangkat.</li>
                    <li>Catat nama penerima &amp; foto saat tiba.</li>
                    <li>Pilih Ada masalah jika tidak bisa antar.</li>
                  </ul>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </section>
        </div>
      </div>
    </div>
  );
}
