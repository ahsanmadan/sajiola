"use client";

import {
  Container,
  Highlight,
  useSidebar,
} from "@animate-ui/react/primitives/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger,
} from "@ui-sdk/react/tooltip";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowsClockwise,
  Bell,
  BowlFood,
  ChartLineUp,
  GearSix,
  Receipt,
  SidebarSimple,
  SquaresFour,
  Users,
} from "@phosphor-icons/react";

const navItems = [
  { href: "/dashboard", label: "Beranda", icon: SquaresFour },
  { href: "/dashboard/pesanan", label: "Pesanan", icon: Receipt },
  { href: "/dashboard/langganan", label: "Langganan", icon: ArrowsClockwise },
  { href: "/dashboard/menu", label: "Menu dan Porsi", icon: BowlFood },
  { href: "/dashboard/pelanggan", label: "Pelanggan", icon: Users },
  { href: "/dashboard/laporan", label: "Laporan", icon: ChartLineUp },
];

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70";

const keyCap =
  "flex h-5 min-w-5 items-center justify-center rounded-[5px] bg-[#2f2f2f] px-1 text-[10px] font-medium text-[#aaaaaa] uppercase";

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

function NavLink({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: typeof SquaresFour;
  active?: boolean;
}) {
  const { open } = useSidebar();

  return (
    <Link
      aria-current={active ? "page" : undefined}
      className={`relative isolate flex items-center gap-3 overflow-hidden rounded-lg px-3 py-2 text-sm no-underline transition-[width,height,padding] ${focusRing} ${
        active
          ? "font-medium text-white"
          : "text-white/60 hover:bg-white/[0.08] hover:text-white"
      } group-data-[collapsible=icon]:p-2 group-data-[collapsible=icon]:size-9`}
      data-sidebar="menu-button"
      href={href}
      title={open ? undefined : label}
    >
      <Icon aria-hidden="true" className="relative shrink-0" size={19} />
      <span className="relative truncate">{label}</span>
      {active ? (
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 rounded-lg bg-white/[0.12]"
        />
      ) : null}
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
      className={`flex h-[30px] items-center rounded-lg pr-3 pl-[43px] text-[13px] no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70 ${
        active
          ? "bg-white/[0.12] font-medium text-white"
          : "text-white/60 hover:bg-white/[0.08] hover:text-white"
      }`}
      href={href}
    >
      {label}
    </Link>
  );
}

export function DashboardSidebar({ current }: { current: string }) {
  const { open, toggleSidebar } = useSidebar();

  return (
    <>
      <header className="flex items-center justify-between bg-[#0a0a0a] px-4 py-3 md:hidden">
        <Link aria-label="Sajiola" className={`inline-flex ${focusRing}`} href="/dashboard">
          <Image
            alt=""
            className="block h-auto w-9"
            height={70}
            src="/assets/sajiola-mark.png"
            width={68}
          />
        </Link>
        <Link
          aria-label="Pengaturan"
          className={`rounded-lg p-2 text-white/70 hover:bg-white/[0.08] hover:text-white ${focusRing}`}
          href="/dashboard/pengaturan"
        >
          <GearSix aria-hidden="true" size={20} />
        </Link>
      </header>

      <Container
        className="sticky top-0 hidden h-dvh w-[13.75rem] flex-col group-data-[collapsible=icon]:w-[3.75rem] md:flex"
        role="complementary"
      >
        <Highlight className="flex size-full flex-col">
          <div className="flex items-center justify-between px-5 pb-4 pt-5 group-data-[collapsible=icon]:px-3">
            {open ? (
              <Link
                aria-label="Sajiola"
                className={`inline-flex ${focusRing}`}
                href="/dashboard"
              >
                <Image
                  alt=""
                  className="block h-auto w-[25px]"
                  height={70}
                  src="/assets/sajiola-mark.png"
                  width={68}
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
                    className="col-start-1 row-start-1 block h-auto w-[25px] transition-opacity group-hover/logo:opacity-0 group-focus-visible/logo:opacity-0"
                    height={70}
                    src="/assets/sajiola-mark.png"
                    width={68}
                  />
                  <SidebarSimple
                    aria-hidden="true"
                    className="col-start-1 row-start-1 size-5 opacity-0 transition-opacity group-hover/logo:opacity-100 group-focus-visible/logo:opacity-100"
                    size={20}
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
                  className={`size-9 rounded-lg border-0 bg-transparent p-2 text-white/70 hover:bg-white/[0.08] hover:text-white ${focusRing}`}
                  onClick={toggleSidebar}
                  type="button"
                >
                  <SidebarSimple aria-hidden="true" className="size-5" size={20} />
                </TooltipTrigger>
                <TooltipHint label="Sembunyikan navigasi" sideOffset={20} />
              </Tooltip>
            ) : null}
          </div>

          <nav
            aria-label="Navigasi dashboard"
            className="flex flex-1 flex-col overflow-y-auto"
            id="dashboard-nav"
          >
            <ul className="flex flex-col gap-0.5 px-3 pt-2">
              {navItems.map((item) => {
                const inSection =
                  current === item.href ||
                  (item.href !== "/dashboard" &&
                    current.startsWith(`${item.href}/`));
                const hasSelectedSubnav =
                  (item.href === "/dashboard/pesanan" &&
                    current.startsWith(`${item.href}/draf`)) ||
                  (item.href === "/dashboard/menu" && inSection);
                return (
                  <li className="relative" key={item.href}>
                    <NavLink
                      active={inSection && (!open || !hasSelectedSubnav)}
                      href={item.href}
                      icon={item.icon}
                      label={item.label}
                    />
                    {item.href === "/dashboard/pesanan" && inSection ? (
                      <ul
                        aria-label="Subnavigasi pesanan"
                        className="mt-1 flex flex-col gap-0.5 group-data-[collapsible=icon]:hidden"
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
                        className="mt-1 flex flex-col gap-0.5 group-data-[collapsible=icon]:hidden"
                      >
                        <li>
                          <NavSubLink
                            active={
                              current === item.href ||
                              current.startsWith(`${item.href}/baru`) ||
                              (current.startsWith(`${item.href}/`) &&
                                !current.startsWith(`${item.href}/kategori`) &&
                                !current.startsWith(`${item.href}/inventaris`))
                            }
                            href={item.href}
                            label="Menu"
                          />
                        </li>
                        <li>
                          <NavSubLink
                            active={current === `${item.href}/kategori`}
                            href={`${item.href}/kategori`}
                            label="Kategori"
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
            </ul>
          </nav>

          <div className="px-3 pt-3 pb-3">
            <div aria-hidden="true" className="mb-3 h-px bg-white/10" />
            <div className="relative">
              <NavLink
                active={current === "/dashboard/pengaturan"}
                href="/dashboard/pengaturan"
                icon={GearSix}
                label="Pengaturan"
              />
            </div>
            {/* TBD: halaman notifikasi belum ada, tombol ini belum punya tujuan. */}
            <button
              aria-label="Notifikasi"
              className={`relative mt-0.5 flex items-center gap-3 overflow-hidden rounded-lg px-3 py-2 text-sm text-white/60 no-underline hover:bg-white/[0.08] hover:text-white ${focusRing} group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:p-2`}
              type="button"
            >
              <Bell aria-hidden="true" className="relative shrink-0" size={19} />
              <span className="relative truncate">Notifikasi</span>
            </button>
            <div className="mt-2 flex items-center gap-3 rounded-lg px-3 py-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
              {/* TBD: foto profil usaha belum ada, sementara memakai inisial. */}
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-full bg-white/10 text-xs font-semibold text-white"
              >
                AF
              </span>
              <span
                className="min-w-0 group-data-[collapsible=icon]:hidden"
                data-sidebar="user-label"
              >
                <span className="block truncate text-sm text-white">
                  Pemilik Usaha
                </span>
                <span className="block truncate text-xs text-white/70">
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
