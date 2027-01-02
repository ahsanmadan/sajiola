"use client";

import {
  Calendar03Icon,
  CalendarAdd01Icon,
  ChefHatIcon,
  DeliveryTruck01Icon,
  HourglassIcon,
  Notification03Icon,
  Settings01Icon,
  ShoppingBag01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useState, type ComponentProps } from "react";
import { toast } from "sonner";
import { pemformatWaktu } from "../../_usaha/format-waktu";
import {
  belumDibaca,
  kelompokkan,
  kelompokWaktu,
  potongKelompok,
  type JenisNotifikasi,
  type Notifikasi,
} from "../../_usaha/notifikasi";
import { DaftarKosong } from "../components/daftar-kosong";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import { tombolKepalaPutih } from "../langganan/bagian";
import { tandaiDibaca, useNotifikasi } from "./use-notifikasi";
import { RangkaDaftar } from "../components/rangka";
import { GarisTab } from "../components/segmen";
import { MuatLagi, useBertahap } from "../components/bertahap";

const rupa: Record<
  JenisNotifikasi,
  { ikon: ComponentProps<typeof HugeiconsIcon>["icon"]; warna: string }
> = {
  pesanan: { ikon: ShoppingBag01Icon, warna: "bg-[#e3f3e6] text-[#14532d]" },
  tandai: { ikon: DeliveryTruck01Icon, warna: "bg-[#fdf0d5] text-[#6b4700]" },
  jadwal: { ikon: CalendarAdd01Icon, warna: "bg-[#fdf0d5] text-[#6b4700]" },
  habis: { ikon: HourglassIcon, warna: "bg-[#fdf0d5] text-[#6b4700]" },
  dapur: { ikon: ChefHatIcon, warna: "bg-[#eceeec] text-[#3f463f]" },
  acara: { ikon: Calendar03Icon, warna: "bg-[#e6eef8] text-[#1e3f66]" },
};

const tab = ["Semua", "Belum dibaca", "Perlu tindakan"] as const;
type Tab = (typeof tab)[number];

const kosong: Record<Exclude<Tab, "Semua">, string> = {
  "Belum dibaca": "Semua notifikasi sudah dibaca.",
  "Perlu tindakan": "Tidak ada yang menunggu tindakanmu.",
};

function tulisWaktu(waktu: string, kini: Date) {
  const saat = new Date(waktu);
  const menit = Math.floor((kini.getTime() - saat.getTime()) / 60_000);
  if (menit < 1) return "Baru saja";
  if (menit < 60) return `${menit} menit lalu`;
  const kelompok = kelompokWaktu(waktu, kini);
  return pemformatWaktu(
    kelompok === "Hari ini" || kelompok === "Kemarin"
      ? { hour: "2-digit", minute: "2-digit" }
      : { day: "numeric", month: "short" },
  ).format(saat);
}

function tandai(id: string[], sudah: boolean) {
  const berhasil = tandaiDibaca(id, sudah);
  if (!berhasil) {
    toast.error("Belum tersimpan. Penyimpanan browser penuh atau diblokir.");
  }
  return berhasil;
}

function Baris({
  notifikasi: n,
  belum,
  kini,
}: {
  notifikasi: Notifikasi;
  belum: boolean;
  kini: Date;
}) {
  const { ikon, warna } = rupa[n.jenis];
  return (
    <div className="group/baris relative flex items-start gap-3 border-b border-line py-3 pr-1 transition-colors hover:bg-[#fafbfa] motion-reduce:transition-none sm:items-center sm:pr-3">
      {n.selesai ? (
        <span
          aria-hidden="true"
          className="grid size-7 shrink-0 place-items-center text-[#7b857c] max-md:h-10"
        >
          <HugeiconsIcon icon={Tick02Icon} size={16} strokeWidth={1.8} />
        </span>
      ) : (
        <button
          aria-label={`Tandai ${belum ? "dibaca" : "belum dibaca"}: ${n.judul}`}
          className="relative z-10 grid size-7 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-[#eceeec] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent max-md:h-10"
          onClick={() => tandai(n.id, belum)}
          title={belum ? "Tandai dibaca" : "Tandai belum dibaca"}
          type="button"
        >
          <span
            aria-hidden="true"
            className={`size-2 rounded-full transition-[background-color,box-shadow] motion-reduce:transition-none ${
              belum
                ? "bg-[#2f7d4f]"
                : "shadow-[inset_0_0_0_1.5px_#8b948c] md:opacity-0 md:group-focus-within/baris:opacity-100 md:group-hover/baris:opacity-100"
            }`}
          />
        </button>
      )}
      <span
        aria-hidden="true"
        className={`grid size-9 shrink-0 place-items-center rounded-full ${n.selesai ? "bg-[#f3f4f3] text-[#5d685f]" : warna}`}
      >
        <HugeiconsIcon icon={ikon} size={18} strokeWidth={1.5} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-x-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 text-[13px] leading-5">
          <h3 className={belum ? "font-semibold text-ink" : "font-normal text-ink"}>
            <Link
              className="text-inherit no-underline outline-none wrap-anywhere after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent"
              href={n.href}
              onClick={() => {
                if (belum) tandai(n.id, true);
              }}
            >
              {belum ? <span className="sr-only">Belum dibaca: </span> : null}
              {n.judul}
            </Link>
          </h3>
          <p className="text-muted wrap-anywhere">{n.isi}</p>
        </div>
        <div className="flex shrink-0 items-center justify-between gap-3 max-sm:mt-1.5">
          <time
            className="text-xs leading-5 text-muted tabular-nums sm:order-last sm:w-24 sm:text-right"
            dateTime={n.waktu}
            title={pemformatWaktu({ dateStyle: "full", timeStyle: "short" }).format(new Date(n.waktu))}
          >
            {tulisWaktu(n.waktu, kini)}
          </time>
          {n.aksi ? (
            <span
              aria-hidden="true"
              className="inline-flex h-7 items-center rounded-full border border-line bg-white px-3 text-xs font-medium text-ink group-hover/baris:border-[#101010] group-hover/baris:bg-[#101010] group-hover/baris:text-white"
            >
              {n.aksi}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function NotifikasiView() {
  const { isi, jumlahBelum } = useNotifikasi();
  const [pilihan, setPilihan] = useState<Tab>("Semua");
  const diam = useReducedMotion();

  const daftar = isi?.daftar ?? [];
  const banyak: Record<Tab, number> = {
    Semua: 0,
    "Belum dibaca": jumlahBelum,
    "Perlu tindakan": daftar.filter((n) => n.aksi).length,
  };
  const tampil = daftar.filter(
    (n) =>
      pilihan === "Semua" ||
      (pilihan === "Belum dibaca" ? belumDibaca(n, isi!.dibaca) : n.aksi !== null),
  );
  const bertahap = useBertahap(pilihan);
  // Dipotong setelah dikelompokkan, supaya jumlah di baris gabungan tetap utuh.
  const semuaKelompok = isi ? kelompokkan(tampil, isi.kini) : [];
  const semuaBaris = semuaKelompok.reduce((n, k) => n + k.isi.length, 0);
  const kelompok = potongKelompok(semuaKelompok, bertahap.banyak);

  function tandaiSemua() {
    const id = daftar
      .filter((n) => belumDibaca(n, isi!.dibaca))
      .flatMap((n) => n.id);
    if (!tandai(id, true)) return;
    toast.success("Semua ditandai dibaca.", {
      action: { label: "Urungkan", onClick: () => tandai(id, false) },
    });
  }

  return (
    <div className="px-5 py-4 sm:px-6 sm:pb-5">
      <header className="kepala-lekat flex min-h-7 flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <DashboardPageHeading
          icon={
            <HugeiconsIcon
              aria-hidden="true"
              color="currentColor"
              icon={Notification03Icon}
              size={20}
              strokeWidth={1.5}
            />
          }
          title="Notifikasi"
        />
        <div className="flex flex-wrap gap-2">
          {daftar.length > 0 ? (
            <button
              className={`${tombolKepalaPutih} disabled:cursor-not-allowed disabled:text-[#777] max-md:h-10 max-md:px-4`}
              disabled={jumlahBelum === 0}
              onClick={tandaiSemua}
              type="button"
            >
              Tandai semua dibaca
            </button>
          ) : null}
          <Link
            aria-label="Pengaturan notifikasi"
            className={`${tombolKepalaPutih} max-md:h-10 max-md:px-3`}
            href="/dashboard/pengaturan/notifikasi"
            title="Pengaturan notifikasi"
          >
            <HugeiconsIcon aria-hidden="true" icon={Settings01Icon} size={14} strokeWidth={1.5} />
          </Link>
        </div>
      </header>

      <div
        aria-label="Tampilan notifikasi"
        className="mt-4 flex gap-1 overflow-x-auto border-b border-line"
        role="group"
      >
        {tab.map((t) => (
          <button
            aria-pressed={pilihan === t}
            className={`relative inline-flex h-8 shrink-0 cursor-pointer items-center px-2.5 pb-0.5 text-xs leading-4 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent max-md:h-11 motion-reduce:transition-none ${
              pilihan === t
                ? "text-ink"
                : "text-muted hover:text-ink"
            }`}
            key={t}
            onClick={() => setPilihan(t)}
            type="button"
          >
            {t}
            {banyak[t] > 0 ? ` (${banyak[t]})` : ""}
            {pilihan === t ? <GarisTab id="tampilan-notifikasi" /> : null}
          </button>
        ))}
      </div>

      {!isi ? (
        <RangkaDaftar label="Memuat notifikasi" />
      ) : daftar.length === 0 ? (
        <DaftarKosong
          aksi={{ label: "Lihat pesanan", href: "/dashboard/pesanan" }}
          gambar="/assets/sajiola-empty-notifikasi.svg"
          judul="Belum ada kabar baru"
          keterangan="Pesanan masuk, jadwal yang sudah pasti, dan jatah yang hampir habis muncul di sini."
        />
      ) : kelompok.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted" role="status">
          {pilihan === "Semua" ? null : kosong[pilihan]}
        </p>
      ) : (
        kelompok.map(({ waktu, isi: baris }) => (
          <section className="mt-5" key={waktu}>
            <h2 className="border-b border-line pb-2 text-xs leading-5 font-medium text-muted">
              {waktu}
            </h2>
            <ul>
              <AnimatePresence initial={false}>
                {baris.map((n) => (
                  <motion.li
                    className="overflow-hidden"
                    exit={{ height: 0, opacity: 0 }}
                    key={n.id.join()}
                    transition={diam ? { duration: 0 } : { duration: 0.24, ease: [0.2, 0.8, 0, 1] }}
                  >
                    <Baris belum={belumDibaca(n, isi.dibaca)} kini={isi.kini} notifikasi={n} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </section>
        ))
      )}
      <MuatLagi {...bertahap} semua={semuaBaris} />
    </div>
  );
}
