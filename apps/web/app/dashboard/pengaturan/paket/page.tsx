"use client";

import {
  CreditCardIcon,
  Invoice01Icon,
  Invoice03Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import {
  muatAturan,
  simpanAturan,
  type PaketSajiola,
} from "../../../_usaha/aturan-usaha";
import { ID_USAHA } from "../../../_usaha/pengaturan-usaha";
import { muatPesanan } from "../../../_usaha/pesanan";
import { AngkaGulir, Geser, HalamanPengaturan } from "../components/kerangka";
import { Kartu, TombolPil } from "../components/potongan";
import { useDraf } from "../components/use-draf";
import { RangkaLayar } from "../../components/rangka";

const langkah = [50, 100, 200, 300, 450, 600, 900, 1200, 2000];
const HARI = 86_400_000;
const semuaFitur = [
  "Toko online dan checkout",
  "Menu dan stok bahan",
  "Alamat gratis sajiola.id",
  "Langganan dan jadwal kirim",
  "Domain sendiri",
  "Agentik di WhatsApp",
  "Beberapa lokasi",
  "Laporan gabungan",
];
// TBD: nama, isi, batas, dan harga paket belum diputuskan tim.
const daftarPaket: {
  id: PaketSajiola;
  nama: string;
  untuk: string;
  maks: number;
  fitur: number;
  lebar: number;
  warna: string;
}[] = [
  { id: "dasar", nama: "Dasar", untuk: "Untuk mulai menerima pesanan", maks: 200, fitur: 3, lebar: 2.5, warna: "#e6efe7" },
  { id: "tumbuh", nama: "Tumbuh", untuk: "Untuk dapur yang rutin tiap hari", maks: 900, fitur: 6, lebar: 4, warna: "#f8ebc8" },
  { id: "ramai", nama: "Ramai", untuk: "Untuk beberapa dapur sekaligus", maks: Infinity, fitur: 8, lebar: 1.5, warna: "#f8dcd2" },
];

function muat() {
  const batas = Date.now() - 30 * HARI;
  const sebulan = muatPesanan(ID_USAHA).filter(
    (p) => p.status !== "Ditolak" && Date.parse(p.dibuat) >= batas,
  ).length;
  return { paket: muatAturan(ID_USAHA).paket, sebulan };
}

export default function PengaturanPaket() {
  const { isi, selesai } = useDraf(muat);
  const [geser, setGeser] = useState<number | null>(null);

  // Sampai digeser, penggeser menunjuk pesanan toko yang sesungguhnya.
  const mulai = isi
    ? Math.max(0, langkah.findIndex((n) => n >= isi.sebulan))
    : 0;
  const posisi = geser ?? (isi && isi.sebulan > 2000 ? langkah.length - 1 : mulai);
  const jumlah = langkah[posisi]!;
  const cocok = daftarPaket.find((p) => jumlah <= p.maks)!;
  const teks = `${jumlah.toLocaleString("id-ID")}${jumlah >= 2000 ? "+" : ""}`;

  function pakai() {
    selesai(simpanAturan(ID_USAHA, { paket: cocok.id }), muat);
  }

  return (
    <HalamanPengaturan ikon={Invoice01Icon} judul="Paket dan tagihan" rangka={<RangkaLayar label="Memuat paket" />} siap={isi !== null}>
      {isi ? (
        <>
          <section className="mx-auto mt-5 mb-8.5 max-w-[720px] text-center">
            <h2 className="text-[20px] leading-7 font-medium text-balance text-ink">
              Berapa pesanan yang kamu layani sebulan?
            </h2>
            <p className="mt-1.5 mb-3 flex items-baseline justify-center gap-3 text-ink">
              <AngkaGulir className="text-[88px] leading-[100px] font-semibold tracking-[-0.04em] max-md:text-[64px] max-md:leading-[76px]">
                {teks}
              </AngkaGulir>
              <span className="text-[17px]">pesanan</span>
            </p>
            <Geser
              aria-label="Pesanan sebulan"
              aria-valuetext={`${teks} pesanan, paket ${cocok.nama}`}
              maks={langkah.length - 1}
              nilai={posisi}
              onUbah={setGeser}
            />
            <div aria-hidden="true" className="mt-2 flex gap-1 text-[13px]">
              {daftarPaket.map((p) => (
                <span
                  className={`border-t-2 pt-2 transition-colors duration-300 motion-reduce:transition-none ${p === cocok ? "border-ink font-semibold text-ink" : "border-line text-[#616161]"}`}
                  key={p.id}
                  style={{ flex: p.lebar }}
                >
                  {p.nama}
                </span>
              ))}
            </div>
            <p className="mt-4 text-[13px] leading-5 text-[#4a4a4a]">
              30 hari terakhir tokomu mencatat {isi.sebulan.toLocaleString("id-ID")} pesanan.
            </p>
          </section>

          <motion.section
            animate={{ backgroundColor: cocok.warna }}
            aria-label="Paket yang cocok"
            className="grid gap-x-10 gap-y-6 rounded-[28px] px-8.5 py-8 text-ink max-md:px-5 max-md:py-6 md:grid-cols-[1fr_1.15fr]"
            initial={false}
            transition={{ duration: 0.45 }}
          >
            <div className="flex flex-col items-start">
              <p className="text-[13px] text-[#4a4a4a]">Paket yang cocok</p>
              <div aria-live="polite">
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.div
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0 }}
                    initial={{ opacity: 0, y: 22, filter: "blur(4px)" }}
                    key={cocok.id}
                    transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <h2 className="text-[44px] leading-[52px] font-semibold tracking-[-0.03em] max-md:text-[36px] max-md:leading-[44px]">
                      {cocok.nama}
                    </h2>
                    <p className="text-[15px] leading-6">{cocok.untuk}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
              <p className="mt-5 text-[15px] font-medium">Harga belum ditetapkan</p>
              <TombolPil
                className="mt-4 h-9! px-4!"
                disabled={isi.paket === cocok.id}
                gelap
                onClick={pakai}
              >
                {isi.paket === cocok.id ? "Sedang dipakai" : "Pakai paket ini"}
              </TombolPil>
            </div>
            <ul className="grid list-none content-start gap-x-6 gap-y-3 p-0 text-[14px] leading-5 sm:grid-cols-2">
              {semuaFitur.map((f, i) => {
                const ada = i < cocok.fitur;
                return (
                  <li className={`flex items-center gap-2.5 ${ada ? "" : "text-[#59615b]"}`} key={f}>
                    <motion.span
                      animate={{ scale: ada ? 1 : 0.55 }}
                      aria-hidden="true"
                      className={`grid size-6 shrink-0 place-items-center rounded-full ${ada ? "bg-ink text-white" : "border border-current"}`}
                      initial={false}
                      transition={{ type: "spring", stiffness: 460, damping: 22, delay: ada ? i * 0.03 : 0 }}
                    >
                      {ada ? <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2.6} /> : null}
                    </motion.span>
                    {f}
                    {ada ? null : <span className="sr-only">, tidak termasuk</span>}
                  </li>
                );
              })}
            </ul>
          </motion.section>
          <p className="mt-4 text-[13px] leading-5 text-[#4a4a4a]">
            Nama paket, isi, dan batas di halaman ini masih contoh. Memilihnya tidak
            menagih apa pun.
          </p>

          <h2 className="mt-8 mb-3 text-[15px] leading-6 font-semibold text-ink">Tagihan</h2>
          <Kartu>
            {[
              {
                ikon: CreditCardIcon,
                judul: "Cara membayar",
                isi: "Belum diatur. Tersedia setelah pembayaran dan server siap.",
              },
              { ikon: Invoice03Icon, judul: "Riwayat", isi: "Belum ada tagihan" },
            ].map((b) => (
              <div
                className="flex items-center gap-3.5 px-4 py-3 text-[13px] leading-5 not-first:border-t not-first:border-[#f0f0f0]"
                key={b.judul}
              >
                <HugeiconsIcon
                  aria-hidden="true"
                  className="shrink-0 text-[#4a4a4a]"
                  icon={b.ikon}
                  size={20}
                  strokeWidth={1.5}
                />
                <div>
                  <p className="text-[#101010]">{b.judul}</p>
                  <p className="text-[#616161]">{b.isi}</p>
                </div>
              </div>
            ))}
          </Kartu>
        </>
      ) : null}
    </HalamanPengaturan>
  );
}
