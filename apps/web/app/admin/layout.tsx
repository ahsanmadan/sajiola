"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const NAVIGASI = [
  { href: "/admin", label: "Ringkasan" },
  { href: "/admin/pemilik", label: "Pemilik Katering" },
  { href: "/admin/paket", label: "Paket & Harga Langganan" },
  { href: "/admin/pengaturan", label: "Pengaturan" },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="min-h-dvh bg-[#f6f7f6] text-ink">
      <header className="bg-accent-strong text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4 sm:px-6">
          <div>
            <p className="text-lg font-semibold leading-tight">Admin Sajiola</p>
            <p className="text-xs text-white/70">
              Dashboard admin platform — mengatur akun pemilik katering dan
              pengaturan Sajiola
            </p>
          </div>
          <nav
            aria-label="Navigasi admin"
            className="flex flex-wrap gap-1 text-sm"
          >
            {NAVIGASI.map((item) => {
              const aktif =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={aktif ? "page" : undefined}
                  className={`rounded-full px-3 py-1.5 no-underline transition-colors ${
                    aktif
                      ? "bg-white font-medium text-accent-strong"
                      : "text-white/85 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">{children}</main>
    </div>
  );
}
