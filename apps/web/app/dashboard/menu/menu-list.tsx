"use client";

import { RiceBowl01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { MagnifyingGlass, X } from "@phosphor-icons/react/ssr";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import { MenuNavigation } from "./menu-navigation";
import { useMenuCatalog } from "./menu-catalog";
import { formatRupiah } from "./menu-utils";

type StatusFilter = "Semua" | "Aktif" | "Nonaktif";

const statusFilters: StatusFilter[] = ["Semua", "Aktif", "Nonaktif"];

export function MenuList() {
  const { categories, clearNotice, menus, notice, ready, storageWarning } =
    useMenuCatalog();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("Semua");
  const searchRef = useRef<HTMLInputElement>(null);
  const categoryNames = new Map(
    categories.map((category) => [category.id, category.name]),
  );
  const normalizedQuery = query.trim().toLocaleLowerCase("id-ID");
  const visibleMenus = menus.filter((menu) => {
    const matchesSearch =
      !normalizedQuery ||
      `${menu.name} ${menu.description}`
        .toLocaleLowerCase("id-ID")
        .includes(normalizedQuery);
    const matchesStatus =
      status === "Semua" ||
      (status === "Aktif" ? menu.available : !menu.available);
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="px-5 py-8 sm:px-8 sm:py-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <DashboardPageHeading
          icon={
            <HugeiconsIcon
              aria-hidden="true"
              color="currentColor"
              icon={RiceBowl01Icon}
              size={20}
              strokeWidth={1.5}
            />
          }
          title="Menu"
        />
        <Link
          className="inline-flex h-7 items-center justify-center rounded-full bg-black px-3 py-1.5 text-xs leading-4 font-medium text-white no-underline transition-[background-color,box-shadow,transform] duration-[400ms] ease-[cubic-bezier(0.2,0.8,0,1)] hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
          href="/dashboard/menu/baru"
        >
          Tambah menu
        </Link>
      </header>

      <MenuNavigation aktif="menu" />

      {storageWarning ? (
        <p
          className="mt-4 rounded-lg border border-[#ead8a6] bg-[#fff9e9] px-3 py-2 text-sm text-[#634b00]"
          role="alert"
        >
          {storageWarning}
        </p>
      ) : null}
      {notice ? (
        <div
          className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-[#d8ded8] bg-[#f5f8f5] px-3 py-2 text-sm text-ink"
          role="status"
        >
          <span>{notice}</span>
          <button
            aria-label="Tutup pemberitahuan"
            className="grid size-7 shrink-0 place-items-center rounded-md text-muted hover:bg-white focus-visible:outline-2 focus-visible:outline-accent"
            onClick={clearNotice}
            type="button"
          >
            <X aria-hidden="true" size={15} />
          </button>
        </div>
      ) : null}

      <section
        aria-label="Daftar menu"
        aria-busy={!ready}
        className="mt-5 overflow-hidden rounded-xl border border-line bg-white"
      >
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-3 sm:p-4">
          <label className="flex h-9 min-w-52 flex-1 items-center gap-2 rounded-lg border border-line px-3 focus-within:border-[#8a8a8a]">
            <MagnifyingGlass aria-hidden="true" className="shrink-0 text-muted" size={16} />
            <span className="sr-only">Cari menu</span>
            <input
              className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari menu"
              ref={searchRef}
              type="text"
              value={query}
            />
            {query ? (
              <button
                aria-label="Hapus pencarian menu"
                className="grid size-6 shrink-0 place-items-center rounded-md text-muted hover:bg-[#f2f3f2] hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
                onClick={() => {
                  setQuery("");
                  searchRef.current?.focus();
                }}
                type="button"
              >
                <X aria-hidden="true" size={14} />
              </button>
            ) : null}
          </label>
          <div aria-label="Filter status menu" className="flex gap-1" role="group">
            {statusFilters.map((filter) => (
              <button
                aria-pressed={status === filter}
                className={`h-8 rounded-lg px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  status === filter
                    ? "bg-[#ededed] text-ink"
                    : "text-muted hover:bg-[#f5f6f5] hover:text-ink"
                }`}
                key={filter}
                onClick={() => setStatus(filter)}
                type="button"
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {!ready ? (
          <p className="px-4 py-10 text-center text-sm text-muted" role="status">
            Memuat menu…
          </p>
        ) : menus.length === 0 ? (
          <div className="grid justify-items-center gap-2 px-6 py-12 text-center">
            <h2 className="text-base font-semibold text-ink">Belum ada menu</h2>
            <p className="max-w-sm text-sm leading-5 text-muted">
              Tambahkan hidangan atau paket agar bisa dipakai saat menyusun draf pesanan.
            </p>
            <Link
              className="mt-2 inline-flex h-7 items-center justify-center rounded-full bg-black px-3 py-1.5 text-xs leading-4 font-medium text-white no-underline transition-[background-color,box-shadow,transform] duration-[400ms] ease-[cubic-bezier(0.2,0.8,0,1)] hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
              href="/dashboard/menu/baru"
            >
              Tambah menu
            </Link>
          </div>
        ) : visibleMenus.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-muted" role="status">
            Tidak ada menu yang cocok. Ubah pencarian atau status.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-separate border-spacing-0 text-left text-[13px]">
              <caption className="sr-only">Menu katering Sajiola</caption>
              <thead>
                <tr className="bg-[#f8f9f8] text-muted">
                  <th className="px-4 py-3 font-medium" scope="col">
                    Menu
                  </th>
                  <th className="px-4 py-3 font-medium" scope="col">
                    Layanan
                  </th>
                  <th className="px-4 py-3 font-medium" scope="col">
                    Kategori
                  </th>
                  <th className="px-4 py-3 font-medium" scope="col">
                    Harga
                  </th>
                  <th className="px-4 py-3 font-medium" scope="col">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleMenus.map((menu) => (
                  <tr key={menu.id}>
                    <td className="border-t border-line px-4 py-3">
                      <Link
                        className="flex min-w-0 items-center gap-3 font-medium text-ink no-underline hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-accent"
                        href={`/dashboard/menu/${menu.id}`}
                      >
                        {menu.imageDataUrl ? (
                          <Image
                            alt=""
                            className="size-11 shrink-0 rounded-lg bg-[#f5f6f5] object-cover"
                            height={44}
                            src={menu.imageDataUrl}
                            unoptimized
                            width={44}
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="grid size-11 shrink-0 place-items-center rounded-lg bg-[#f5f6f5] text-muted"
                          >
                            <HugeiconsIcon
                              color="currentColor"
                              icon={RiceBowl01Icon}
                              size={20}
                              strokeWidth={1.5}
                            />
                          </span>
                        )}
                        <span className="min-w-0">
                          <span className="block truncate">{menu.name}</span>
                          <span className="block truncate text-xs font-normal text-muted">
                            {menu.portionLabel}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className="border-t border-line px-4 py-3 text-ink">
                      {menu.service}
                    </td>
                    <td className="border-t border-line px-4 py-3 text-ink">
                      {categoryNames.get(menu.categoryId) || "Tanpa kategori"}
                    </td>
                    <td className="border-t border-line px-4 py-3 text-ink">
                      {formatRupiah(menu.price)}
                    </td>
                    <td className="border-t border-line px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                          menu.available ? "text-[#245a3b]" : "text-muted"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`size-1.5 rounded-full ${
                            menu.available ? "bg-[#3d7d55]" : "bg-[#929992]"
                          }`}
                        />
                        {menu.available ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
