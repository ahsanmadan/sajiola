"use client";

import { Dialog } from "@base-ui/react/dialog";
import {
  Album02Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  ChartLineData01Icon,
  Home01Icon,
  MoreHorizontalCircle01Icon,
  Notification03Icon,
  RepeatIcon,
  RiceBowl01Icon,
  Settings01Icon,
  ShoppingBag01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { AgentikIcon } from "./agentik-icon";
import { gayaTombolIkon } from "./bagian-formulir";
import { TokoOnlineIcon } from "./toko-online-icon";

const utama: { href: string; label: string; icon: IconSvgElement }[] = [
  { href: "/dashboard", label: "Beranda", icon: Home01Icon },
  { href: "/dashboard/pesanan", label: "Pesanan", icon: ShoppingBag01Icon },
  { href: "/dashboard/langganan", label: "Langganan", icon: RepeatIcon },
  { href: "/dashboard/menu", label: "Menu", icon: RiceBowl01Icon },
];

const ikon = (icon: IconSvgElement) => (
  <HugeiconsIcon aria-hidden="true" color="currentColor" icon={icon} size={22} strokeWidth={1.5} />
);
const ubin = [
  { href: "/dashboard/pelanggan", label: "Pelanggan", gambar: ikon(UserGroupIcon) },
  { href: "/dashboard/galeri", label: "Galeri", gambar: ikon(Album02Icon) },
  { href: "/dashboard/laporan", label: "Laporan", gambar: ikon(ChartLineData01Icon) },
  {
    href: "/dashboard/toko-online",
    label: "Toko online",
    gambar: <TokoOnlineIcon aria-hidden="true" size={20} />,
  },
];
const baris = [
  {
    href: "/dashboard/agentik",
    label: "Agentik",
    gambar: <AgentikIcon aria-hidden="true" size={20} />,
  },
  { href: "/dashboard/notifikasi", label: "Notifikasi", gambar: ikon(Notification03Icon) },
  { href: "/dashboard/pengaturan", label: "Pengaturan", gambar: ikon(Settings01Icon) },
];

const di = (halaman: string, href: string) =>
  halaman === href || (href !== "/dashboard" && halaman.startsWith(`${href}/`));

const gerak = "transform 280ms cubic-bezier(0.2,0.8,0,1)";
const gayaTab =
  "flex h-full w-full min-w-0 cursor-pointer flex-col items-center gap-1.5 rounded-2xl border-0 bg-transparent p-0 pt-2.5 text-[11px] leading-[14px] font-medium tracking-[-0.01em] whitespace-nowrap no-underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white/70";
const warnaTab = (aktif: boolean) => (aktif ? "text-white" : "text-white/65");

/** Ikon naik ke bulatan hijau. Warnanya baru berganti setelah bulatannya sampai. */
function IkonTab({ aktif, icon }: { aktif: boolean; icon: IconSvgElement }) {
  return (
    <span
      className={`motion-reduce:transition-none! ${aktif ? "text-[#101010]" : ""}`}
      style={{
        transform: aktif ? "translateY(-15px)" : "none",
        transition: `${gerak}, color 0s ${aktif ? "90ms" : "0s"}`,
      }}
    >
      <span className="block transition-[scale] duration-100 group-active/tab:scale-85 motion-reduce:transition-none">
        {ikon(icon)}
      </span>
    </span>
  );
}

/** Bidang selebar satu tab yang meluncur ke tab aktif. */
function Peluncur({ aktif, children }: { aktif: number; children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-3 w-[calc((100%-1.5rem)/5)] motion-reduce:transition-none!"
      style={{ transform: `translateX(${aktif * 100}%)`, transition: gerak }}
    >
      {children}
    </span>
  );
}

/** Tepi atas bilah dengan lekukan di tengah (x 480), cukup panjang untuk digeser ke tab mana pun. */
const TEPI =
  "M0 0H446.06A8 8 0 0 1 454.05 7.53A26 26 0 0 0 505.95 7.53A8 8 0 0 1 513.94 0H960";

const fokus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function LencanaBelumDibaca({
  jumlah,
  className,
}: {
  jumlah: number;
  className: string;
}) {
  if (jumlah === 0) return null;
  return (
    <span
      className={`grid h-4 min-w-4 shrink-0 place-items-center rounded-full bg-[#cdee7f] px-1 text-[10px] leading-none font-semibold text-[#17231b] tabular-nums ${className}`}
    >
      <span aria-hidden="true">{jumlah > 9 ? "9+" : jumlah}</span>
      <span className="sr-only">{jumlah} notifikasi belum dibaca</span>
    </span>
  );
}

/** Navigasi utama di ponsel. Ruangnya (bilah 60px, jarak bawah 12px, bulatan
    menonjol 16px) ada di `--nav-ponsel`, diatur DashboardShell. */
export function NavPonsel({ current, jumlahBelum }: { current: string; jumlahBelum: number }) {
  const [buka, setBuka] = useState(false);
  const urutan = utama.findIndex(({ href }) => di(current, href));
  const halamanAktif = urutan === -1 ? utama.length : urutan;
  // Lembar yang terbuka langsung menandai tab Lainnya.
  const aktif = buka ? utama.length : halamanAktif;
  const tutup = () => setBuka(false);

  // Termasuk tombol kembali milik browser.
  useEffect(() => setBuka(false), [current]);

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-2.5 bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] isolate z-40 mx-auto h-15 max-w-[30rem] md:hidden"
    >
      {/* Bilahnya sendiri yang bergeser di balik potongan bulat ini, jadi lekukannya benar-benar tembus. */}
      <div className="absolute inset-0 -z-10 overflow-hidden rounded-2xl">
        <Peluncur aktif={aktif}>
          <svg
            className="absolute top-0 left-1/2 -ml-[480px] max-w-none"
            fill="none"
            height={60}
            viewBox="0 0 960 60"
            width={960}
          >
            <path d={`${TEPI}V60H0Z`} fill="#0a0a0a" />
            <path d={TEPI} stroke="#fff" strokeOpacity={0.14} />
          </svg>
        </Peluncur>
      </div>
      <Peluncur aktif={aktif}>
        <span className="absolute -top-4 left-1/2 -ml-[22px] size-11 rounded-full bg-maskot" />
      </Peluncur>
      <ul className="relative grid h-full grid-cols-5 px-3">
        {utama.map(({ href, label, icon }, i) => (
          <li className="group/tab min-w-0" key={href}>
            <Link
              aria-current={halamanAktif === i ? "page" : undefined}
              className={`${gayaTab} ${warnaTab(aktif === i)}`}
              href={href}
            >
              <IkonTab aktif={aktif === i} icon={icon} />
              {label}
            </Link>
          </li>
        ))}
        <li className="group/tab min-w-0">
          <Dialog.Root onOpenChange={setBuka} open={buka}>
            <Dialog.Trigger
              aria-current={halamanAktif === utama.length ? "true" : undefined}
              className={`${gayaTab} ${warnaTab(aktif === utama.length)}`}
            >
              <IkonTab aktif={aktif === utama.length} icon={MoreHorizontalCircle01Icon} />
              Lainnya
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-200 starting:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none" />
              <Dialog.Popup className="fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto overscroll-contain rounded-t-[26px] bg-white px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-ink outline-none transition-[translate] duration-[280ms] ease-[cubic-bezier(0.2,0.8,0,1)] starting:translate-y-full data-ending-style:translate-y-full data-ending-style:duration-200 motion-reduce:transition-none">
                <div className="flex items-center justify-between pl-2">
                  <Dialog.Title className="text-[17px] leading-6 font-semibold tracking-[-0.02em] text-ink">
                    Lainnya
                  </Dialog.Title>
                  <Dialog.Close aria-label="Tutup" className={`${gayaTombolIkon} max-md:size-11`}>
                    <HugeiconsIcon aria-hidden="true" icon={Cancel01Icon} size={18} strokeWidth={1.5} />
                  </Dialog.Close>
                </div>
                <ul className="mt-3 grid grid-cols-4">
                  {ubin.map(({ href, label, gambar }) => {
                    const sini = di(current, href);
                    return (
                      <li className="min-w-0" key={href}>
                        <Link
                          aria-current={sini ? "page" : undefined}
                          className={`group/ubin flex flex-col items-center gap-2 rounded-2xl py-2 text-center text-xs leading-4 text-ink no-underline ${sini ? "font-semibold" : "font-medium"} ${fokus}`}
                          href={href}
                          onClick={tutup}
                        >
                          <span
                            className={`grid size-14 place-items-center rounded-[20px] transition-[background-color,scale] duration-150 group-active/ubin:scale-94 motion-reduce:transition-none ${
                              sini ? "bg-[#101010] text-white" : "bg-[#f3f3f1] group-hover/ubin:bg-[#e9e9e6]"
                            }`}
                          >
                            {gambar}
                          </span>
                          {label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <ul className="mt-4 border-t border-line pt-2">
                  {baris.map(({ href, label, gambar }) => {
                    const sini = di(current, href);
                    return (
                      <li key={href}>
                        <Link
                          aria-current={sini ? "page" : undefined}
                          className={`flex h-13 items-center gap-3.5 rounded-2xl px-3 text-[15px] text-ink no-underline transition-colors hover:bg-[#f5f5f4] active:bg-[#ececea] motion-reduce:transition-none ${sini ? "bg-[#f3f3f1] font-semibold" : "font-medium"} ${fokus}`}
                          href={href}
                          onClick={tutup}
                        >
                          <span className="grid w-6 shrink-0 place-items-center">{gambar}</span>
                          <span className="flex-1">{label}</span>
                          {href === "/dashboard/notifikasi" ? (
                            <LencanaBelumDibaca className="h-5! min-w-5! text-[11px]!" jumlah={jumlahBelum} />
                          ) : null}
                          <HugeiconsIcon
                            aria-hidden="true"
                            className="shrink-0 text-muted"
                            icon={ArrowRight01Icon}
                            size={18}
                            strokeWidth={1.5}
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </Dialog.Popup>
            </Dialog.Portal>
          </Dialog.Root>
        </li>
      </ul>
    </nav>
  );
}
