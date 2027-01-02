"use client";

import {
  Container,
  Highlight,
  useSidebar,
} from "@animate-ui/react/primitives/sidebar";
import {
  Album02Icon,
  ChartLineData01Icon,
  Home01Icon,
  Notification03Icon,
  RepeatIcon,
  RiceBowl01Icon,
  Settings01Icon,
  SidebarLeftIcon,
  ShoppingBag01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Eye, PencilSimple } from "@phosphor-icons/react";
import {
  Tooltip,
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger,
} from "@ui-sdk/react/tooltip";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useState, type ComponentProps } from "react";
import {
  muatPengaturanUsaha,
  pengaturanAwal,
} from "../../_usaha/pengaturan-usaha";
import { useNotifikasi } from "../notifikasi/use-notifikasi";
import { AgentikIcon } from "./agentik-icon";
import { TokoOnlineIcon } from "./toko-online-icon";

type NavIcon = ComponentProps<typeof HugeiconsIcon>["icon"];

const navItems = [
  { href: "/dashboard", label: "Beranda", icon: Home01Icon },
  { href: "/dashboard/pesanan", label: "Pesanan", icon: ShoppingBag01Icon },
  { href: "/dashboard/langganan", label: "Langganan", icon: RepeatIcon },
  { href: "/dashboard/menu", label: "Menu dan Porsi", icon: RiceBowl01Icon },
  { href: "/dashboard/galeri", label: "Galeri", icon: Album02Icon },
  { href: "/dashboard/pelanggan", label: "Pelanggan", icon: UserGroupIcon },
  { href: "/dashboard/laporan", label: "Laporan", icon: ChartLineData01Icon },
];

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70";

const keyCap =
  "flex h-5 min-w-5 items-center justify-center rounded-[5px] bg-[#2f2f2f] px-1 text-[10px] font-medium text-[#aaaaaa] uppercase";

// Satu tempo untuk semua bagian menu, sama dengan lebar menu itu sendiri.
const gerakMenu =
  "duration-[250ms] ease-[cubic-bezier(0.2,0.8,0,1)] motion-reduce:transition-none";
const labelMenu = `relative overflow-hidden whitespace-nowrap transition-opacity group-data-[collapsible=icon]:opacity-0 ${gerakMenu}`;
// Bagian yang hilang saat menciut: pudar dulu, baru disembunyikan.
const hanyaLebar = `transition-[opacity,display] transition-discrete starting:opacity-0 group-data-[collapsible=icon]:hidden group-data-[collapsible=icon]:opacity-0 ${gerakMenu}`;

function TooltipHint({
  label,
  sideOffset,
}: {
  label: string;
  sideOffset: number;
}) {
  return (
    <TooltipContent
      className="flex items-center gap-2 rounded-[10px] bg-[#0a0a0a] py-[5px] pr-[5px] pl-2 text-[13px] leading-5 font-[450] text-[#eeeeee] shadow-[0_0_0_1px_rgba(220,220,220,0.18),0_1px_2px_0_rgba(0,0,0,0.15),0_3px_6px_-5px_rgba(0,0,0,0.15),0_8px_24px_-8px_rgba(0,0,0,0.84)]"
      side="right"
      sideOffset={sideOffset}
    >
      <span>{label}</span>
      <span className="flex items-center gap-1">
        <TooltipShortcut className={keyCap} shortcut="mod" />
        <TooltipShortcut className={keyCap} shortcut="b" />
      </span>
    </TooltipContent>
  );
}

function LencanaBelumDibaca({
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

function NavLink({
  href,
  label,
  icon: Icon,
  active,
  transitionTypes,
}: {
  href: string;
  label: string;
  icon: NavIcon;
  active?: boolean;
  transitionTypes?: string[];
}) {
  const { open } = useSidebar();

  return (
    <Link
      aria-current={active ? "page" : undefined}
      className={`group relative isolate flex h-[30px] items-center gap-3 overflow-hidden rounded-[0.75rem] px-3 py-0 text-[13px] no-underline transition-[height,padding,background-color,color] ${gerakMenu} ${focusRing} ${
        active
          ? "bg-gradient-to-b from-[#303030] to-[#202020] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_1px_2px_rgba(0,0,0,0.24)]"
          : "text-white/60 hover:bg-[#1a1a1a] hover:text-white"
      } group-data-[collapsible=icon]:h-9 group-data-[collapsible=icon]:p-2`}
      data-sidebar="menu-button"
      href={href}
      title={open ? undefined : label}
      transitionTypes={transitionTypes}
    >
      <HugeiconsIcon
        aria-hidden="true"
        className="relative shrink-0"
        color="currentColor"
        icon={Icon}
        size={17}
        strokeWidth={1.5}
      />
      <span className={labelMenu}>{label}</span>
    </Link>
  );
}

function NavSubLink({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      aria-current={active ? "page" : undefined}
      className={`group flex h-[30px] items-center rounded-[0.75rem] pr-3 pl-[41px] text-[12px] no-underline transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70 ${
        active
          ? "bg-gradient-to-b from-[#303030] to-[#202020] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_1px_2px_rgba(0,0,0,0.24)]"
          : "text-white/60 hover:bg-[#1a1a1a] hover:text-white"
      }`}
      href={href}
    >
      {label}
    </Link>
  );
}

const halamanToko = [
  { href: "/dashboard/toko-online", label: "Toko online" },
  { href: "/dashboard/toko-online/halaman", label: "Halaman" },
  { href: "/dashboard/toko-online/preferensi", label: "Preferensi" },
];
const ikonToko =
  "grid size-6 place-items-center rounded-md text-white/70 hover:bg-white/10 hover:text-white";

/** Toko online beserta anaknya. Latar aktif bergeser di antara ketiganya. */
function SubTokoOnline({ current }: { current: string }) {
  const diam = useReducedMotion();
  const diToko = current.startsWith("/dashboard/toko-online");
  const [alamat, setAlamat] = useState(`/usaha/${pengaturanAwal.slug}`);

  useEffect(() => {
    setAlamat(`/usaha/${(muatPengaturanUsaha() ?? pengaturanAwal).slug}`);
  }, [current]);

  return (diToko ? halamanToko : halamanToko.slice(0, 1)).map(
    ({ href, label }, i) => {
      const aktif =
        i === 0 ? current === href : current === href || current.startsWith(`${href}/`);
      return (
        <li className="group/toko relative" key={href}>
          <Link
            aria-current={aktif ? "page" : undefined}
            className={`relative isolate flex h-[30px] items-center gap-4 rounded-[0.75rem] text-[12px] no-underline transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70 ${
              i === 0 ? "px-3" : "pr-3 pl-11"
            } ${aktif ? "font-medium text-white" : "text-white/60 hover:bg-[#1a1a1a] hover:text-white"}`}
            href={href}
          >
            {aktif ? (
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 -z-10 rounded-[0.75rem] bg-gradient-to-b from-[#303030] to-[#202020] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_1px_2px_rgba(0,0,0,0.24)]"
                layoutId="sidebar-toko-aktif"
                transition={
                  diam
                    ? { duration: 0 }
                    : { duration: 0.3, ease: [0.2, 0.8, 0, 1] }
                }
              />
            ) : null}
            {i === 0 ? (
              <TokoOnlineIcon aria-hidden="true" className="shrink-0" size={16} />
            ) : null}
            {label}
          </Link>
          {i === 0 ? (
            <span className="absolute top-[3px] right-1.5 flex gap-0.5 opacity-0 transition-opacity group-focus-within/toko:opacity-100 group-hover/toko:opacity-100 motion-reduce:transition-none [@media(hover:none)]:hidden">
              <Link
                aria-label="Atur tampilan toko"
                className={`${ikonToko} ${focusRing}`}
                href="/dashboard/toko-online/atur"
                title="Atur tampilan toko"
              >
                <PencilSimple aria-hidden="true" size={14} />
              </Link>
              <a
                aria-label="Lihat toko di tab baru"
                className={`${ikonToko} ${focusRing}`}
                href={alamat}
                rel="noreferrer"
                target="_blank"
                title="Lihat toko"
              >
                <Eye aria-hidden="true" size={14} />
              </a>
            </span>
          ) : null}
        </li>
      );
    },
  );
}

export function DashboardSidebar({ current }: { current: string }) {
  const { open, toggleSidebar } = useSidebar();
  const { jumlahBelum } = useNotifikasi();
  const [kursor, setKursor] = useState(false);
  const agentikAktif = current.startsWith("/dashboard/agentik");
  const tokoAktif = current.startsWith("/dashboard/toko-online");

  return (
    <>
      <header className="flex items-center justify-between bg-[#0a0a0a] px-4 py-3 md:hidden">
        <Link aria-label="Sajiola" className={`inline-flex ${focusRing}`} href="/dashboard">
          <Image
            alt=""
            className="block h-auto w-8"
            height={1024}
            src="/assets/sajiola-inisial-hijau-muda.png"
            width={1024}
          />
        </Link>
        <div className="flex">
          <Link
            className={`relative rounded-lg p-2 text-white/70 hover:bg-white/[0.08] hover:text-white ${focusRing}`}
            href="/dashboard/notifikasi"
          >
            <HugeiconsIcon
              aria-hidden="true"
              color="currentColor"
              icon={Notification03Icon}
              size={18}
              strokeWidth={1.5}
            />
            <span className="sr-only">Notifikasi</span>
            <LencanaBelumDibaca className="absolute top-0.5 right-0" jumlah={jumlahBelum} />
          </Link>
          <Link
            aria-label="Pengaturan"
            className={`rounded-lg p-2 text-white/70 hover:bg-white/[0.08] hover:text-white ${focusRing}`}
            href="/dashboard/pengaturan"
          >
            <HugeiconsIcon
              aria-hidden="true"
              color="currentColor"
              icon={Settings01Icon}
              size={18}
              strokeWidth={1.5}
            />
          </Link>
        </div>
      </header>

      <Container
        className="sticky top-0 hidden h-dvh w-60 flex-col group-data-[collapsible=icon]:w-[3.75rem] md:flex overflow-hidden whitespace-nowrap transition-[width] duration-[250ms] ease-[cubic-bezier(0.2,0.8,0,1)] motion-reduce:transition-none"
        role="complementary"
      >
        <Highlight
          animateOnHover={kursor}
          className="flex size-full flex-col"
          // Pengukurannya berat, dan di layar sentuh tidak pernah terlihat.
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") setKursor(true);
          }}
        >
          <div
            className={`flex items-center justify-between px-5 pb-4 pt-5 transition-[padding] group-data-[collapsible=icon]:px-3 ${gerakMenu}`}
          >
            {open ? (
              <Link
                aria-label="Sajiola"
                className={`inline-flex shrink-0 ${focusRing}`}
                href="/dashboard"
              >
                <Image
                  alt=""
                  className="block h-auto w-[23px]"
                  height={1024}
                  src="/assets/sajiola-inisial-hijau-muda.png"
                  width={1024}
                />
              </Link>
            ) : (
              <Tooltip shortcut="mod+b">
                <TooltipTrigger
                  aria-controls="dashboard-nav"
                  aria-expanded={false}
                  aria-label="Perluas navigasi"
                  className={`group/logo grid size-9 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 text-white/70 hover:bg-white/[0.08] hover:text-white ${focusRing}`}
                  onClick={toggleSidebar}
                  type="button"
                >
                  <Image
                    alt=""
                    className="col-start-1 row-start-1 block h-auto w-[23px] transition-opacity group-hover/logo:opacity-0 group-focus-visible/logo:opacity-0"
                    height={1024}
                    src="/assets/sajiola-inisial-hijau-muda.png"
                    width={1024}
                  />
                  <HugeiconsIcon
                    aria-hidden="true"
                    color="currentColor"
                    className="col-start-1 row-start-1 opacity-0 transition-opacity group-hover/logo:opacity-100 group-focus-visible/logo:opacity-100"
                    icon={SidebarLeftIcon}
                    size={18}
                    strokeWidth={1.5}
                  />
                </TooltipTrigger>
                <TooltipHint label="Perluas navigasi" sideOffset={16} />
              </Tooltip>
            )}
            {open ? (
              <Tooltip shortcut="mod+b">
                <TooltipTrigger
                  aria-controls="dashboard-nav"
                  aria-expanded
                  aria-label="Sembunyikan navigasi"
                  className={`size-9 shrink-0 rounded-lg border-0 bg-transparent p-2 text-white/70 hover:bg-white/[0.08] hover:text-white ${focusRing}`}
                  onClick={toggleSidebar}
                  type="button"
                >
                  <HugeiconsIcon
                    aria-hidden="true"
                    color="currentColor"
                    icon={SidebarLeftIcon}
                    size={18}
                    strokeWidth={1.5}
                  />
                </TooltipTrigger>
                <TooltipHint label="Sembunyikan navigasi" sideOffset={20} />
              </Tooltip>
            ) : null}
          </div>

          <nav
            aria-label="Navigasi dashboard"
            className="flex flex-1 flex-col overflow-x-hidden overflow-y-auto"
            id="dashboard-nav"
          >
            <ul
              className={`flex flex-col gap-0.5 px-[14.725px] pt-2 transition-[padding] group-data-[collapsible=icon]:px-3 ${gerakMenu}`}
            >
              {navItems.map((item) => {
                const inSection =
                  current === item.href ||
                  (item.href !== "/dashboard" &&
                    current.startsWith(`${item.href}/`));
                const hasSelectedSubnav =
                  (item.href === "/dashboard/pesanan" &&
                    current.startsWith(`${item.href}/draf`)) ||
                  (item.href === "/dashboard/menu" &&
                    (current === `${item.href}/kategori` ||
                      current.startsWith(`${item.href}/kategori/`) ||
                      current === `${item.href}/koleksi` ||
                      current.startsWith(`${item.href}/koleksi/`) ||
                      current === `${item.href}/inventaris`));
                return (
                  <li className="relative" key={item.href}>
                    <NavLink
                      active={inSection && (!open || !hasSelectedSubnav)}
                      href={item.href}
                      icon={item.icon}
                      label={item.label}
                      transitionTypes={
                        item.href === "/dashboard/pesanan" && inSection && current !== item.href
                          ? ["nav-back"]
                          : undefined
                      }
                    />
                    {item.href === "/dashboard/pesanan" && inSection ? (
                      <ul
                        aria-label="Subnavigasi pesanan"
                        className={`mt-1 flex flex-col gap-0.5 ${hanyaLebar}`}
                      >
                        <li>
                          <NavSubLink
                            active={current.startsWith(`${item.href}/draf`)}
                            href={`${item.href}/draf`}
                            label="Draf"
                          />
                        </li>
                      </ul>
                    ) : null}
                    {item.href === "/dashboard/menu" && inSection ? (
                      <ul
                        aria-label="Subnavigasi Menu dan Porsi"
                        className={`mt-1 flex flex-col gap-0.5 ${hanyaLebar}`}
                      >
                        <li>
                          <NavSubLink
                            active={
                              current === `${item.href}/kategori` ||
                              current.startsWith(`${item.href}/kategori/`)
                            }
                            href={`${item.href}/kategori`}
                            label="Kategori"
                          />
                        </li>
                        <li>
                          <NavSubLink
                            active={
                              current === `${item.href}/koleksi` ||
                              current.startsWith(`${item.href}/koleksi/`)
                            }
                            href={`${item.href}/koleksi`}
                            label="Koleksi"
                          />
                        </li>
                        <li>
                          <NavSubLink
                            active={current === `${item.href}/inventaris`}
                            href={`${item.href}/inventaris`}
                            label="Inventaris"
                          />
                        </li>
                      </ul>
                    ) : null}
                  </li>
                );
              })}
              <li className={`relative mt-2 ${hanyaLebar}`}>
                <div
                  className={`flex h-[30px] items-center px-3 text-[11px] font-medium ${
                    agentikAktif || tokoAktif
                      ? "text-white"
                      : "text-white/60"
                  }`}
                >
                  Saluran penjualan
                </div>
                <ul
                  aria-label="Subnavigasi saluran penjualan"
                  className="mt-1 flex flex-col gap-0.5"
                >
                  <SubTokoOnline current={current} />
                  <li>
                    <Link
                      aria-current={current === "/dashboard/agentik" ? "page" : undefined}
                      className={`flex h-[30px] items-center gap-4 rounded-[0.75rem] px-3 text-[12px] no-underline transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70 ${
                        agentikAktif
                          ? "bg-gradient-to-b from-[#303030] to-[#202020] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_1px_2px_rgba(0,0,0,0.24)]"
                          : "text-white/60 hover:bg-[#1a1a1a] hover:text-white"
                      }`}
                      href="/dashboard/agentik"
                    >
                      <AgentikIcon
                        aria-hidden="true"
                        className="shrink-0"
                        size={16}
                      />
                      Agentik
                    </Link>
                  </li>
                  {agentikAktif ? (
                    <li>
                      <Link
                        aria-current={
                          current === "/dashboard/agentik/basis-pengetahuan"
                            ? "page"
                            : undefined
                        }
                        className={`flex h-[30px] items-center rounded-[0.75rem] pr-3 pl-11 text-[12px] no-underline transition-colors duration-100 hover:bg-[#1a1a1a] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70 ${
                          current === "/dashboard/agentik/basis-pengetahuan"
                            ? "font-medium text-white"
                            : "text-white/60"
                        }`}
                        href="/dashboard/agentik/basis-pengetahuan"
                      >
                        Basis pengetahuan
                      </Link>
                    </li>
                  ) : null}
                </ul>
              </li>
            </ul>
          </nav>

          <div className="px-3 pt-3 pb-3">
            <div aria-hidden="true" className="mb-3 h-px bg-white/10" />
            <div className="relative">
              <NavLink
                active={current === "/dashboard/pengaturan"}
                href="/dashboard/pengaturan"
                icon={Settings01Icon}
                label="Pengaturan"
              />
            </div>
            <div className="relative mt-0.5">
              <NavLink
                active={current === "/dashboard/notifikasi"}
                href="/dashboard/notifikasi"
                icon={Notification03Icon}
                label="Notifikasi"
              />
              {/* Di luar tautan: isi tautan dipudarkan saat menu menciut. */}
              <LencanaBelumDibaca
                className="pointer-events-none absolute top-[7px] right-3 group-data-[collapsible=icon]:top-0.5 group-data-[collapsible=icon]:right-0"
                jumlah={jumlahBelum}
              />
            </div>
            <div className="mt-2 flex items-center gap-3 rounded-lg px-3 py-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
              {/* TBD: foto profil usaha belum ada, sementara memakai inisial. */}
              <span
                aria-hidden="true"
                className="grid size-7 shrink-0 place-items-center rounded-full bg-white/10 text-[11px] font-semibold text-white"
              >
                AF
              </span>
              <span
                className={`min-w-0 whitespace-nowrap ${hanyaLebar}`}
                data-sidebar="user-label"
              >
                  <span className="block truncate text-[13px] text-white">
                  Pemilik Usaha
                </span>
                  <span className="block truncate text-[11px] text-white/70">
                  Aisyah Food Healthy
                </span>
              </span>
            </div>
          </div>
        </Highlight>
      </Container>
    </>
  );
}
