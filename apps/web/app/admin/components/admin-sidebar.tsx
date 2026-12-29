"use client";

import {
  Container,
  Highlight,
  useSidebar,
} from "@animate-ui/react/primitives/sidebar";
import {
  Home01Icon,
  Notification03Icon,
  RepeatIcon,
  Settings01Icon,
  Shield01Icon,
  SidebarLeftIcon,
  Store01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Tooltip,
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger,
} from "@ui-sdk/react/tooltip";
import Image from "next/image";
import Link from "next/link";
import type { ComponentProps } from "react";

type NavIcon = ComponentProps<typeof HugeiconsIcon>["icon"];

const navItems = [
  { href: "/admin", label: "Ringkasan", icon: Home01Icon },
  { href: "/admin/pemilik", label: "Pemilik Katering", icon: Store01Icon },
  {
    href: "/admin/paket",
    label: "Paket & Harga Langganan",
    icon: RepeatIcon,
  },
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
  icon: NavIcon;
  active?: boolean;
}) {
  const { open } = useSidebar();

  return (
    <Link
      aria-current={active ? "page" : undefined}
      className={`group relative isolate flex h-[30px] items-center gap-3 overflow-hidden rounded-[0.75rem] px-3 py-0 text-[13px] no-underline transition-[width,height,padding,background-color,color] duration-100 ${focusRing} ${
        active
          ? "font-medium text-white"
          : "text-white/60 hover:bg-[#1a1a1a] hover:text-white"
      } group-data-[collapsible=icon]:p-2 group-data-[collapsible=icon]:size-9`}
      data-sidebar="menu-button"
      href={href}
      title={open ? undefined : label}
    >
      <HugeiconsIcon
        aria-hidden="true"
        className="relative shrink-0"
        color="currentColor"
        icon={Icon}
        size={17}
        strokeWidth={1.5}
      />
      <span className="relative truncate">{label}</span>
      {active ? (
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 rounded-[0.75rem] bg-gradient-to-b from-[#303030] to-[#202020] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_1px_2px_rgba(0,0,0,0.24)]"
        />
      ) : null}
    </Link>
  );
}

export function AdminSidebar({ current }: { current: string }) {
  const { open, toggleSidebar } = useSidebar();

  return (
    <>
      <header className="flex items-center justify-between bg-[#0a0a0a] px-4 py-3 md:hidden">
        <Link
          aria-label="Admin Sajiola"
          className={`inline-flex items-center gap-2 no-underline ${focusRing}`}
          href="/admin"
        >
          <Image
            alt=""
            className="block h-auto w-8"
            height={1024}
            src="/assets/sajiola-inisial-hijau-muda.png"
            width={1024}
          />
          <span className="text-[13px] font-medium text-white">
            Admin Sajiola
          </span>
        </Link>
        <Link
          aria-label="Pengaturan"
          className={`rounded-lg p-2 text-white/70 hover:bg-white/[0.08] hover:text-white ${focusRing}`}
          href="/admin/pengaturan"
        >
          <HugeiconsIcon
            aria-hidden="true"
            color="currentColor"
            icon={Settings01Icon}
            size={18}
            strokeWidth={1.5}
          />
        </Link>
      </header>

      <nav
        aria-label="Navigasi admin"
        className="flex gap-1 overflow-x-auto bg-[#0a0a0a] px-3 pb-3 md:hidden"
      >
        {[...navItems, { href: "/admin/pengaturan", label: "Pengaturan", icon: Settings01Icon }].map(
          (item) => {
            const aktif =
              item.href === "/admin"
                ? current === "/admin"
                : current.startsWith(item.href);
            return (
              <Link
                aria-current={aktif ? "page" : undefined}
                className={`flex h-[30px] shrink-0 items-center gap-2 rounded-[0.75rem] px-3 text-[13px] no-underline ${focusRing} ${
                  aktif
                    ? "bg-gradient-to-b from-[#303030] to-[#202020] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_1px_2px_rgba(0,0,0,0.24)]"
                    : "text-white/60 hover:bg-[#1a1a1a] hover:text-white"
                }`}
                href={item.href}
                key={item.href}
              >
                <HugeiconsIcon
                  aria-hidden="true"
                  color="currentColor"
                  icon={item.icon}
                  size={17}
                  strokeWidth={1.5}
                />
                {item.label}
              </Link>
            );
          },
        )}
      </nav>

      <Container
        className="sticky top-0 hidden h-dvh w-60 flex-col group-data-[collapsible=icon]:w-[3.75rem] md:flex"
        role="complementary"
      >
        <Highlight className="flex size-full flex-col">
          <div className="flex items-center justify-between px-5 pb-4 pt-5 group-data-[collapsible=icon]:px-3">
            {open ? (
              <Link
                aria-label="Admin Sajiola"
                className={`inline-flex items-center gap-2.5 no-underline ${focusRing}`}
                href="/admin"
              >
                <Image
                  alt=""
                  className="block h-auto w-[23px]"
                  height={1024}
                  src="/assets/sajiola-inisial-hijau-muda.png"
                  width={1024}
                />
                <span className="min-w-0">
                  <span className="block truncate text-[13px] leading-5 font-medium text-white">
                    Admin Sajiola
                  </span>
                  <span className="block truncate text-[11px] leading-4 text-white/60">
                    Admin platform
                  </span>
                </span>
              </Link>
            ) : (
              <Tooltip shortcut="mod+b">
                <TooltipTrigger
                  aria-controls="admin-nav"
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
                  aria-controls="admin-nav"
                  aria-expanded
                  aria-label="Sembunyikan navigasi"
                  className={`size-9 rounded-lg border-0 bg-transparent p-2 text-white/70 hover:bg-white/[0.08] hover:text-white ${focusRing}`}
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
            aria-label="Navigasi admin"
            className="flex flex-1 flex-col overflow-y-auto"
            id="admin-nav"
          >
            <ul className="flex flex-col gap-0.5 px-[14.725px] pt-2 group-data-[collapsible=icon]:px-3">
              {navItems.map((item) => {
                const aktif =
                  item.href === "/admin"
                    ? current === "/admin"
                    : current.startsWith(item.href);
                return (
                  <li className="relative" key={item.href}>
                    <NavLink
                      active={aktif}
                      href={item.href}
                      icon={item.icon}
                      label={item.label}
                    />
                  </li>
                );
              })}
              <li className="relative mt-2 group-data-[collapsible=icon]:hidden">
                <div className="flex h-[30px] items-center px-3 text-[11px] font-medium text-white/60">
                  Platform
                </div>
                <ul
                  aria-label="Subnavigasi platform"
                  className="mt-1 flex flex-col gap-0.5"
                >
                  <li>
                    <Link
                      className="flex h-[30px] items-center gap-4 rounded-[0.75rem] px-3 text-[12px] text-white/60 no-underline transition-colors duration-100 hover:bg-[#1a1a1a] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70"
                      href="/admin/pemilik?status=menunggu"
                    >
                      <HugeiconsIcon
                        aria-hidden="true"
                        className="shrink-0"
                        color="currentColor"
                        icon={Shield01Icon}
                        size={16}
                        strokeWidth={1.5}
                      />
                      Antrean verifikasi
                    </Link>
                  </li>
                </ul>
              </li>
            </ul>
          </nav>

          <div className="px-3 pt-3 pb-3">
            <div aria-hidden="true" className="mb-3 h-px bg-white/10" />
            <div className="relative">
              <NavLink
                active={current.startsWith("/admin/pengaturan")}
                href="/admin/pengaturan"
                icon={Settings01Icon}
                label="Pengaturan"
              />
            </div>
            {/* TBD: halaman notifikasi admin belum ada, tombol ini belum punya tujuan. */}
            <button
              aria-label="Notifikasi"
              className={`relative mt-0.5 flex items-center gap-3 overflow-hidden rounded-lg px-3 py-2 text-[13px] text-white/60 no-underline hover:bg-white/[0.08] hover:text-white ${focusRing} group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:p-2`}
              type="button"
            >
              <HugeiconsIcon
                aria-hidden="true"
                className="relative shrink-0"
                color="currentColor"
                icon={Notification03Icon}
                size={17}
                strokeWidth={1.5}
              />
              <span className="relative truncate">Notifikasi</span>
            </button>
            <div className="mt-2 flex items-center gap-3 rounded-lg px-3 py-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
              <span
                aria-hidden="true"
                className="grid size-7 shrink-0 place-items-center rounded-full bg-white/10 text-[11px] font-semibold text-white"
              >
                AS
              </span>
              <span
                className="min-w-0 group-data-[collapsible=icon]:hidden"
                data-sidebar="user-label"
              >
                <span className="block truncate text-[13px] text-white">
                  Admin Platform
                </span>
                <span className="block truncate text-[11px] text-white/70">
                  Sajiola
                </span>
              </span>
            </div>
          </div>
        </Highlight>
      </Container>
    </>
  );
}
