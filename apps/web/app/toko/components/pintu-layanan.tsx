"use client";

import { motion } from "motion/react";
import { fokus, judul } from "../../_pelanggan/gaya";
import {
  cocokLayanan,
  formatRupiah,
  type Layanan,
  type MenuKatalog,
} from "./data-toko";
import { Hidangan } from "./petak-menu";

const pintu: {
  layanan: Layanan;
  nama: string;
  warna: string;
}[] = [
  {
    layanan: "Langganan",
    nama: "Langganan",
    warna: "bg-(--t-langganan)",
  },
  {
    layanan: "Katering Acara",
    nama: "Acara",
    warna: "bg-(--t-acara)",
  },
];

/** Dua pilihan layanan. Yang dipilih melebar dan menyaring menu di bawahnya. */
export function PintuLayanan({
  isi,
  katalog,
  pilihan,
  onPilih,
}: {
  /** Kalimat pemilik untuk tiap layanan. */
  isi: Record<Layanan, string>;
  katalog: MenuKatalog[];
  pilihan: Layanan | null;
  onPilih: (layanan: Layanan) => void;
}) {
  return (
    <div className="flex flex-col md:h-[clamp(20rem,min(44vw,58vh),36rem)] md:flex-row">
      {pintu.map((p, urutan) => {
        const paket = katalog.filter((m) => cocokLayanan(m.layanan, p.layanan));
        const wakil =
          paket.find((m) => m.wakil && m.layanan === p.layanan) ?? paket[0];
        if (!wakil) return null;
        return (
          <button
            aria-pressed={pilihan === p.layanan}
            className={`group relative h-56 w-full cursor-pointer overflow-hidden text-left text-(--t-tinta) transition-[flex-grow] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] focus-visible:-outline-offset-6 motion-reduce:transition-none sm:h-64 md:h-auto md:w-0 md:grow md:aria-pressed:grow-[1.5] ${p.warna} ${fokus}`}
            key={p.layanan}
            onClick={() => onPilih(p.layanan)}
            type="button"
          >
            <motion.span
              animate={{ y: 0 }}
              className="absolute -right-6 -bottom-6 block w-[min(56%,17rem)] md:-right-[9vw] lg:-right-[4vw] md:-bottom-8 md:w-[clamp(18rem,35vw,36rem)]"
              initial={{ y: "35%" }}
              transition={{
                type: "spring",
                stiffness: 90,
                damping: 15,
                delay: urutan * 0.1,
              }}
            >
              <span
                className={`block transition-transform duration-500 group-hover:scale-[1.04] group-aria-pressed:scale-[1.04] motion-reduce:transition-none ${pilihan && pilihan !== p.layanan ? "md:translate-x-[30%]" : ""}`}
              >
                <Hidangan
                  hias
                  menu={wakil}
                  sizes="(min-width: 768px) 40vw, 56vw"
                  tanpaPendamping
                  utama
                />
              </span>
            </motion.span>
            <span className="relative flex h-full flex-col px-[clamp(1rem,4vw,4rem)] py-[clamp(1.25rem,3vw,3rem)]">
              <span
                className={`${judul} text-[clamp(2.25rem,4.6vw,5rem)] leading-[0.95]`}
              >
                {p.nama}
              </span>
              <span className="mt-3 max-w-[56%] text-[1rem] leading-snug md:max-w-[13.5rem] md:text-[1.125rem]">
                {isi[p.layanan]}
              </span>
              <span className="mt-auto max-w-[45%] pb-3 max-sm:hidden">
                Mulai{" "}
                {formatRupiah(Math.min(...paket.map((m) => m.hargaPerPorsi)))}
              </span>
              <span className="inline-flex min-h-11 items-center self-start rounded-full bg-(--t-tinta) px-5 font-semibold text-white transition-colors group-hover:bg-(--t-tinta-muda) max-sm:mt-auto md:min-h-12 md:px-6">
                {pilihan === p.layanan
                  ? "Tampilkan semua"
                  : `Lihat ${paket.length} menu`}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
