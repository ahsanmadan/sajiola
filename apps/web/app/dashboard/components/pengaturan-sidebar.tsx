"use client";

import {
  ArrowLeft01Icon,
  CreditCardIcon,
  FileSecurityIcon,
  Globe02Icon,
  Invoice01Icon,
  Location01Icon,
  Notification03Icon,
  PaintBoardIcon,
  Search01Icon,
  ShoppingCartCheckOut01Icon,
  Store01Icon,
  TaxesIcon,
  TruckDeliveryIcon,
  UserGroupIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  FlipButton,
  FlipButtonBack,
  FlipButtonFront,
} from "@/components/animate-ui/buttons/flip";
import Link from "next/link";
import { useHalaman } from "./perpindahan";
import { useState } from "react";
import { domainGratis } from "../../_usaha/pengaturan-usaha";
import { LogoUsaha } from "../pengaturan/components/logo-usaha";
import { useUsaha } from "../pengaturan/components/use-draf";
import { Tulang } from "./rangka";
import { useSorotMenu } from "./sorot-menu";

const menuPengaturan: {
  href: string;
  label: string;
  icon: IconSvgElement;
  /** Kata lain yang dipakai orang saat mencari. */
  cari?: string;
}[] = [
  {
    href: "/dashboard/pengaturan",
    label: "Umum",
    icon: Store01Icon,
    cari: "nama usaha kontak email telepon alamat wilayah nomor pesanan zona waktu batas jam kapasitas layanan",
  },
  {
    href: "/dashboard/pengaturan/merek",
    label: "Merek",
    icon: PaintBoardIcon,
    cari: "logo warna slogan media sosial instagram whatsapp tiktok",
  },
  {
    href: "/dashboard/pengaturan/domain",
    label: "Domain",
    icon: Globe02Icon,
    cari: "alamat toko dns website",
  },
  {
    href: "/dashboard/pengaturan/paket",
    label: "Paket dan tagihan",
    icon: Invoice01Icon,
    cari: "langganan sajiola harga",
  },
  { href: "/dashboard/pengaturan/pengguna", label: "Pengguna", icon: UserGroupIcon },
  {
    href: "/dashboard/pengaturan/pembayaran",
    label: "Pembayaran",
    icon: CreditCardIcon,
  },
  {
    href: "/dashboard/pengaturan/checkout",
    label: "Checkout",
    icon: ShoppingCartCheckOut01Icon,
    cari: "isian formulir pesan kontak wajib opsional",
  },
  {
    href: "/dashboard/pengaturan/pelanggan",
    label: "Akun pelanggan",
    icon: UserIcon,
  },
  {
    href: "/dashboard/pengaturan/pengiriman",
    label: "Pengiriman dan pengantaran",
    icon: TruckDeliveryIcon,
  },
  {
    href: "/dashboard/pengaturan/pajak",
    label: "Pajak",
    icon: TaxesIcon,
    cari: "tarif persen ppn",
  },
  { href: "/dashboard/pengaturan/lokasi", label: "Lokasi", icon: Location01Icon },
  {
    href: "/dashboard/pengaturan/notifikasi",
    label: "Notifikasi",
    icon: Notification03Icon,
  },
  {
    href: "/dashboard/pengaturan/kebijakan",
    label: "Kebijakan",
    icon: FileSecurityIcon,
  },
];

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70";

const flipCepat = { type: "spring", stiffness: 420, damping: 24 } as const;

export function PengaturanSidebar({
  closing = false,
  animasiMasuk = false,
}: {
  closing?: boolean;
  animasiMasuk?: boolean;
}) {
  const { halaman: pathname } = useHalaman();
  const { sorotan, wadah } = useSorotMenu(pathname);
  const usaha = useUsaha();
  const [kata, setKata] = useState("");
  const dicari = kata.trim().toLowerCase();
  const cocok = menuPengaturan.filter((m) =>
    `${m.label} ${m.cari ?? ""}`.toLowerCase().includes(dicari),
  );
  // Baris masuk berurutan selang 10ms, hanya saat panel baru dibuka.
  const baris = (urutan: number) =>
    animasiMasuk && !closing
      ? {
          className: "pengaturan-baris",
          style: { animationDelay: `${100 + urutan * 10}ms` },
        }
      : {};

  return (
    <aside
      aria-label="Navigasi pengaturan"
      className={`w-full shrink-0 overflow-hidden border-b border-white/10 bg-[#0a0a0a] text-white md:sticky md:top-0 md:h-dvh md:w-60 md:border-b-0 md:border-l md:motion-reduce:animate-none ${
        closing
          ? "md:animate-[pengaturan-tutup_200ms_ease-in_forwards]"
          : animasiMasuk
            ? "md:animate-[pengaturan-lebar_250ms_cubic-bezier(0.2,0.8,0,1)]"
            : ""
      }`}
    >
      <div className="flex w-full flex-col md:h-full md:w-60">
        <h2 className="px-3 py-3 text-[13px] font-semibold">
          <FlipButton
            asChild
            from="top"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.25rem",
              perspective: "1000px",
            }}
          >
            <Link
              aria-label="Kembali ke Beranda"
              className={`group/header rounded-lg text-white no-underline ${focusRing}`}
              href="/dashboard"
            >
              <HugeiconsIcon
                aria-hidden="true"
                className="shrink-0 text-white/70 transition-colors group-hover/header:text-white"
                color="currentColor"
                icon={ArrowLeft01Icon}
                size={18}
                strokeWidth={1.5}
              />
              <span className="grid h-8 items-center [transform-style:preserve-3d]">
                <FlipButtonFront
                  className="px-1.5 text-[13px] font-semibold text-white"
                  transition={flipCepat}
                >
                  Pengaturan
                </FlipButtonFront>
                <FlipButtonBack
                  className="px-1.5 text-[13px] font-semibold text-white"
                  transition={flipCepat}
                >
                  Kembali
                </FlipButtonBack>
              </span>
            </Link>
          </FlipButton>
        </h2>

        <div {...baris(0)}>
          <div className="px-4 pb-3">
          <div className="relative">
            <HugeiconsIcon
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-white/50"
              color="currentColor"
              icon={Search01Icon}
              size={16}
              strokeWidth={1.5}
            />
            <input
              aria-label="Cari pengaturan"
              className={`h-9 w-full rounded-lg border border-white/10 bg-white/[0.06] pr-3 pl-9 text-[13px] text-white placeholder:text-white/50 focus-visible:border-white/40 focus-visible:outline-none ${focusRing}`}
              onChange={(e) => setKata(e.target.value)}
              placeholder="Cari pengaturan"
              type="search"
              value={kata}
            />
          </div>
        </div>

        </div>

        <div {...baris(1)}>
        <div className="flex items-center gap-2 pt-3 pr-4 pl-5">
          <span className="min-w-0">
            <span className="block truncate text-xs leading-[18px] font-medium tracking-[-0.06px] text-[#dcdcdc]">
              {usaha ? usaha.nama || "Nama usaha belum diisi" : <Tulang className="my-[3px] h-3 w-28 [--kilau:rgb(255_255_255_/_0.12)] [--tulang:rgb(255_255_255_/_0.14)]" />}
            </span>
            <span className="block truncate text-[13px] leading-5 font-[450] tracking-[-0.01em] text-[#a6a6a6]">
              {usaha ? domainGratis(usaha.slug) : <Tulang className="my-1 h-3 w-36 [--kilau:rgb(255_255_255_/_0.12)] [--tulang:rgb(255_255_255_/_0.14)]" />}
            </span>
          </span>
          {usaha ? (
            <LogoUsaha
              className="ml-auto size-7 rounded-lg bg-white text-[12px] text-[#101010]"
              logo={usaha.logo}
              nama={usaha.nama}
            />
          ) : (
            <Tulang className="ml-auto size-7 shrink-0 !rounded-lg [--kilau:rgb(255_255_255_/_0.12)] [--tulang:rgb(255_255_255_/_0.14)]" />
          )}
        </div>

        </div>

        <nav
          {...wadah}
          aria-label="Menu pengaturan"
          className="relative isolate flex-1 overflow-y-auto px-3.5 pt-3"
        >
          {sorotan}
          <ul className="flex flex-col gap-0.5 pb-3">
            {cocok.map((item, urutan) => {
              const aktif = pathname === item.href;
              const Icon = item.icon;
              return (
                <li key={item.href} {...baris(urutan + 2)}>
                  <Link
                    aria-current={aktif ? "page" : undefined}
                    className={`group/item relative isolate flex min-h-7 w-full items-center gap-1.5 rounded-[13px] px-1.5 py-1 text-left text-[13px] leading-5 tracking-[-0.01em] no-underline ${focusRing} ${
                      aktif
                        ? "font-medium text-[#fcfcfc]"
                        : "font-[450] text-[#dcdcdc] hover:text-[#fcfcfc]"
                    }`}
                    data-sorot=""
                    href={item.href}
                  >
                    {aktif ? (
                      <span
                        aria-hidden="true"
                        className="sorot-aktif absolute inset-0 -z-10 rounded-[13px] bg-[#222222]"
                      />
                    ) : null}
                    <HugeiconsIcon
                      aria-hidden="true"
                      className={`shrink-0 ${
                        aktif
                          ? "text-[#fcfcfc] opacity-100"
                          : "text-[#8c8c8c] opacity-90 group-hover/item:text-[#dcdcdc] group-hover/item:opacity-100 group-focus-visible/item:text-[#dcdcdc] group-focus-visible/item:opacity-100"
                      }`}
                      color="currentColor"
                      icon={Icon}
                      size={20}
                      strokeWidth={1.5}
                    />
                    <span className="min-w-0 flex-1">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {cocok.length === 0 ? (
            <p className="px-1.5 pb-3 text-[13px] leading-5 text-[#a6a6a6]" role="status">
              Tidak ada pengaturan bernama itu.
            </p>
          ) : null}
        </nav>

        {usaha?.kontak ? (
          <p className="truncate border-t border-white/10 px-5 py-4 text-xs leading-5 text-[#a6a6a6]">
            {usaha.kontak}
          </p>
        ) : null}
      </div>
    </aside>
  );
}
