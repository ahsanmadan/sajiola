"use client";

import {
  ArrowLeft01Icon,
  CreditCardIcon,
  FileSecurityIcon,
  Location01Icon,
  Notification03Icon,
  Search01Icon,
  Store01Icon,
  TruckDeliveryIcon,
  UserGroupIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  FlipButton,
  FlipButtonBack,
  FlipButtonFront,
} from "@/components/animate-ui/buttons/flip";
import Link from "next/link";
import { usePathname } from "next/navigation";

const menuPengaturan = [
  { href: "/dashboard/pengaturan", label: "Umum", icon: Store01Icon },
  { href: "/dashboard/pengaturan/pengguna", label: "Pengguna", icon: UserGroupIcon },
  {
    href: "/dashboard/pengaturan/pembayaran",
    label: "Pembayaran",
    icon: CreditCardIcon,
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
  const pathname = usePathname();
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
              placeholder="Cari pengaturan"
              type="search"
            />
          </div>
        </div>

        </div>

        <div {...baris(1)}>
        <div className="flex items-center gap-2 pt-3 pr-4 pl-5">
          <span className="min-w-0">
            <span className="block truncate text-xs leading-[18px] font-medium tracking-[-0.06px] text-[#dcdcdc]">
              Aisyah Food Healthy
            </span>
            <span className="block truncate text-[13px] leading-5 font-[450] tracking-[-0.01em] text-[#a6a6a6]">
              Domain belum diatur
            </span>
          </span>
          <span
            aria-hidden="true"
            className="ml-auto grid size-7 shrink-0 place-items-center rounded-lg bg-[#e0457b] text-[11px] font-semibold text-white"
          >
            PU
          </span>
        </div>

        </div>

        {/* TBD: menu pengaturan lain belum ditentukan, sementara baru Umum. */}
        <nav
          aria-label="Menu pengaturan"
          className="flex-1 overflow-y-auto px-3.5 pt-3"
        >
          <ul className="flex flex-col gap-0.5 pb-3">
            {menuPengaturan.map((item, urutan) => {
              const aktif = pathname === item.href;
              const Icon = item.icon;
              return (
                <li key={item.href} {...baris(urutan + 2)}>
                  <Link
                    aria-current={aktif ? "page" : undefined}
                    className={`group/item flex min-h-7 w-full items-center gap-1.5 rounded-[13px] px-1.5 py-1 text-left text-[13px] leading-5 tracking-[-0.01em] no-underline transition-colors ${focusRing} ${
                      aktif
                        ? "bg-[#222222] font-medium text-[#fcfcfc]"
                        : "font-[450] text-[#dcdcdc] hover:bg-[#1a1a1a] hover:text-[#fcfcfc]"
                    }`}
                    href={item.href}
                  >
                    <HugeiconsIcon
                      aria-hidden="true"
                      className={`shrink-0 transition-[color,opacity] duration-150 ease-[cubic-bezier(0.25,0.1,0.25,1)] ${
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
        </nav>

        <div className="border-t border-white/10 px-4 py-4">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-8 shrink-0 place-items-center rounded-full bg-white/10 text-xs font-semibold text-white"
            >
              PU
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-semibold text-white">
                Ahsan Ramadan
              </span>
              <span className="block truncate text-xs text-white/60">
                ahsanramadan0@gmail.com
              </span>
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
