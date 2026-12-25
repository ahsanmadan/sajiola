"use client";

import { Bell, CaretRight } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { useState } from "react";
import { Dialog } from "@/components/animate-ui/dialog";

const SPRING_HOVER = {
  type: "spring" as const,
  stiffness: 420,
  damping: 34,
  mass: 0.6,
};

type ItemKabar = {
  id: string;
  judul: string;
  isi: string;
  detail: string;
  waktu: string;
  baru: boolean;
};

const DAFTAR_KABAR: readonly ItemKabar[] = [
  {
    id: "k-1",
    judul: "Pesanan siap diantar",
    isi: "Klinik Bunda Padang · 35 porsi sudah siap diambil di Catering utama.",
    detail:
      "Silakan ambil pesanan di Catering utama (Jl. Dr. Sutomo No. 5, Padang). Pastikan jumlah dus dan kemasan sesuai sebelum berangkat ke Jl. Proklamasi No. 18, Padang.",
    waktu: "Hari ini 07.55",
    baru: true,
  },
  {
    id: "k-2",
    judul: "Kurir ditugaskan",
    isi: "Kamu ditugaskan mengantar ke Kantor Dinas Kesehatan, tiba 11.30.",
    detail:
      "Pemilik usaha menugaskan kamu untuk mengantar 120 porsi Katering Acara ke Kantor Dinas Kesehatan (Jl. Khatib Sulaiman No. 12, Padang). Catatan: titip satpam, sebut pesanan Sajiola.",
    waktu: "Hari ini 07.40",
    baru: true,
  },
  {
    id: "k-3",
    judul: "Pesanan dijadwalkan",
    isi: "Langganan Klinik Bunda Padang besok, tiba 08.30.",
    detail:
      "Pengantaran langganan harian 35 porsi untuk Klinik Bunda Padang sudah masuk ke jadwal besok. Cek detailnya di menu Jadwal.",
    waktu: "Kemarin 16.20",
    baru: false,
  },
  {
    id: "k-4",
    judul: "Pesanan terkirim",
    isi: "Pesanan sebelumnya sudah dikonfirmasi diterima pelanggan.",
    detail:
      "Laporan pengantaran sebelumnya sudah diterima oleh pemilik usaha. Terima kasih sudah mengantar tepat waktu.",
    waktu: "Kemarin 12.05",
    baru: false,
  },
];

export function KurirKabar({
  kabarDibaca,
  onTandaiDibaca,
}: {
  kabarDibaca: boolean;
  onTandaiDibaca: () => void;
}) {
  const [terpilih, setTerpilih] = useState<ItemKabar | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-1 flex-col gap-4 p-4 lg:py-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[#101010]">
          <Bell size={20} />
          <h1 className="text-base font-semibold tracking-[-0.02em] lg:text-lg">
            Kabar
          </h1>
        </div>
        {!kabarDibaca ? (
          <button
            className="rounded-full border border-[#e3e7e3] bg-white px-3 py-1 text-xs font-semibold text-[#234d35]"
            onClick={onTandaiDibaca}
            type="button"
          >
            Tandai dibaca
          </button>
        ) : null}
      </div>

      <section
        className="overflow-hidden rounded-[16px] border border-[#e3e7e3] bg-white"
        onMouseLeave={() => setHoverId(null)}
      >
        {DAFTAR_KABAR.map((item, idx) => (
          <button
            className={`relative isolate flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors active:bg-[#eef4f0] ${
              idx > 0 ? "border-t border-[#f0f2f0]" : ""
            }`}
            key={item.id}
            onClick={() => setTerpilih(item)}
            onMouseEnter={() => setHoverId(item.id)}
            type="button"
          >
            {hoverId === item.id ? (
              <motion.span
                aria-hidden="true"
                className="absolute inset-x-1.5 inset-y-1 -z-10 rounded-xl bg-black/[0.045]"
                layoutId="kabar-row-hover"
                transition={SPRING_HOVER}
              />
            ) : null}
            <span
              className={`mt-1.5 size-2 shrink-0 rounded-full ${
                item.baru && !kabarDibaca ? "bg-[#b42318]" : "bg-[#d7ded9]"
              }`}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <strong className="text-sm font-semibold text-[#101010]">
                  {item.judul}
                </strong>
                <span className="shrink-0 text-[11px] text-[#7a857d]">
                  {item.waktu}
                </span>
              </div>
              <p className="mt-0.5 text-xs leading-5 text-[#5d685f]">
                {item.isi}
              </p>
            </div>
            <CaretRight className="mt-1 shrink-0 text-[#8a948c]" size={15} />
          </button>
        ))}
      </section>

      <Dialog
        buka={Boolean(terpilih)}
        footer={
          <button
            className="h-9 rounded-full bg-[#101010] px-4 text-xs font-semibold text-white"
            onClick={() => setTerpilih(null)}
            type="button"
          >
            Tutup
          </button>
        }
        judul={terpilih?.judul ?? "Kabar"}
        onTutup={() => setTerpilih(null)}
      >
        {terpilih ? (
          <div className="flex flex-col gap-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#6a736c]">{terpilih.waktu}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  terpilih.baru && !kabarDibaca
                    ? "bg-[#fef2f1] text-[#b42318]"
                    : "bg-[#edf4ee] text-[#234d35]"
                }`}
              >
                {terpilih.baru && !kabarDibaca ? "Baru" : "Sudah dibaca"}
              </span>
            </div>
            <p className="text-sm font-medium text-[#101010]">{terpilih.isi}</p>
            <p className="leading-5 text-[#4a544c]">{terpilih.detail}</p>
          </div>
        ) : null}
      </Dialog>
    </div>
  );
}
