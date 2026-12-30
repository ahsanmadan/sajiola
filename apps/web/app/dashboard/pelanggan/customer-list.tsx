"use client";

import Link from "next/link";
import { useState } from "react";
import { Popover as AnimatePopover } from "@animate-ui/react/primitives/radix-ui";
import {
  Add01Icon,
  Cancel01Icon,
  Layout3ColumnIcon,
  Search01Icon,
  UserGroupIcon,
  ViewIcon,
  ViewOffIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import { DashboardSelect } from "../components/dashboard-select";
import { useCustomerCatalog, type CustomerRecord } from "./customer-catalog";

const columnLabels = [
  ["email", "Email"],
  ["phone", "Telepon"],
  ["address", "Alamat utama"],
  ["source", "Sumber"],
] as const;
const popupMotion =
  "motion-safe:transition-[background-color,scale] motion-safe:duration-150 motion-safe:ease-out motion-safe:active:scale-[0.98]";

function customerName(customer: Pick<CustomerRecord, "firstName" | "lastName">) {
  return `${customer.firstName} ${customer.lastName}`.trim();
}

function addressText(customer: CustomerRecord) {
  const address = customer.primaryAddress;
  if (!address) return "—";
  return [
    address.address,
    address.apartment,
    address.city,
    address.province,
    address.postalCode,
    address.country,
  ]
    .filter(Boolean)
    .join(", ");
}

export function CustomerList() {
  const { customers, ready, storageWarning } = useCustomerCatalog();
  const [search, setSearch] = useState("");
  const [source, setSource] = useState<"Semua" | CustomerRecord["source"]>("Semua");
  const [columns, setColumns] = useState({ email: true, phone: true, address: true, source: true });
  const columnCount = 1 + Object.values(columns).filter(Boolean).length;
  const normalizedSearch = search.trim().toLocaleLowerCase("id-ID");
  const displayedCustomers = customers.filter((customer) =>
    (source === "Semua" || customer.source === source) && [
      customerName(customer),
      customer.email,
      customer.phone,
      addressText(customer),
      ...customer.tags,
    ]
      .join(" ")
      .toLocaleLowerCase("id-ID")
      .includes(normalizedSearch),
  );

  return (
    <div className="px-5 py-4 sm:px-6 sm:py-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <DashboardPageHeading
          icon={
            <HugeiconsIcon
              aria-hidden="true"
              color="currentColor"
              icon={UserGroupIcon}
              size={20}
              strokeWidth={1.5}
            />
          }
          title="Pelanggan"
        />
        <Link
          aria-label="Tambah pelanggan"
          className="inline-flex h-7 items-center gap-1 rounded-full bg-gradient-to-b from-[#303030] to-[#202020] px-3 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_1px_2px_rgba(0,0,0,0.24)] no-underline hover:from-[#383838] hover:to-[#252525] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          href="/dashboard/pelanggan/baru"
        >
          <HugeiconsIcon aria-hidden="true" icon={Add01Icon} size={14} strokeWidth={1.5} />
          Tambah pelanggan
        </Link>
      </header>

      {storageWarning ? (
        <p
          className="mt-3 rounded-lg border border-[#ead8a6] bg-[#fff9e9] px-3 py-2 text-sm text-[#634b00]"
          role="alert"
        >
          {storageWarning}
        </p>
      ) : null}

      <section aria-label="Daftar pelanggan" className="mt-4">
        <div className="relative z-20 flex h-9 items-center gap-2 rounded-full border border-line bg-white px-2">
          <DashboardSelect
            alignItemWithTrigger={false}
            appearance="menu-metadata"
            className="w-fit shrink-0"
            height={28}
            id="customer-filter-source"
            label="Filter sumber pelanggan"
            onChange={(value) => setSource(value as typeof source)}
            options={["Semua", "Manual", "Online"]}
            value={source}
          />
          <div className="flex h-full min-w-0 flex-1 items-center gap-2">
            <HugeiconsIcon aria-hidden="true" className="shrink-0 text-muted" color="currentColor" icon={Search01Icon} size={17} strokeWidth={1.5} />
            <input
              aria-label="Cari nama, email, telepon, alamat, atau tag"
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari dan filter"
              type="text"
              value={search}
            />
            {search ? (
              <button
                aria-label="Hapus pencarian pelanggan"
                className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-muted hover:bg-[#f2f3f2] hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
                onClick={() => setSearch("")}
                type="button"
              >
                <HugeiconsIcon aria-hidden="true" icon={Cancel01Icon} size={14} strokeWidth={1.5} />
              </button>
            ) : null}
          </div>
          <AnimatePopover.Root>
            <AnimatePopover.Trigger asChild>
              <button
                aria-label="Opsi tampilan"
                className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-ink hover:bg-[#f5f6f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                type="button"
              >
                <HugeiconsIcon aria-hidden="true" icon={Layout3ColumnIcon} size={18} strokeWidth={1.5} />
              </button>
            </AnimatePopover.Trigger>
            <AnimatePopover.Portal>
              <AnimatePopover.Content
                align="end"
                className="z-30 grid w-[min(256px,calc(100vw-2rem))] gap-1 rounded-xl border border-line bg-white p-2.5 shadow-lg"
                side="bottom"
                sideOffset={4}
              >
                <p className="px-1 text-xs font-medium text-muted">Kolom</p>
                {columnLabels.map(([key, label]) => (
                  <button
                    aria-pressed={columns[key]}
                    className={`flex h-8 cursor-pointer items-center justify-between rounded-lg px-2.5 text-left text-sm hover:bg-[#f2f2f2] focus-visible:outline-2 focus-visible:outline-accent ${popupMotion}`}
                    key={key}
                    onClick={() => setColumns((current) => ({ ...current, [key]: !current[key] }))}
                    type="button"
                  >
                    {label}
                    <HugeiconsIcon aria-hidden="true" icon={columns[key] ? ViewIcon : ViewOffIcon} size={16} strokeWidth={1.5} />
                  </button>
                ))}
              </AnimatePopover.Content>
            </AnimatePopover.Portal>
          </AnimatePopover.Root>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table
            aria-busy={!ready}
            className="w-full min-w-[760px] border-separate border-spacing-0 text-left text-[13px]"
          >
            <caption className="sr-only">Daftar pelanggan toko Sajiola</caption>
            <thead>
              <tr className="bg-[#f3f4f3] text-muted">
                <th className="rounded-l-lg px-3 py-2.5 font-medium last:rounded-r-lg" scope="col">
                  Pelanggan
                </th>
                {columnLabels.map(([key, label]) =>
                  columns[key] ? (
                    <th className="px-3 py-2.5 font-medium last:rounded-r-lg" key={key} scope="col">
                      {label}
                    </th>
                  ) : null,
                )}
              </tr>
            </thead>
            <tbody>
              {!ready ? (
                <tr>
                  <td className="h-36 border-b border-line text-center text-sm text-muted" colSpan={columnCount} role="status">
                    Memuat pelanggan…
                  </td>
                </tr>
              ) : displayedCustomers.length === 0 ? (
                <tr>
                  <td className="h-44 border-b border-line px-4 text-center" colSpan={columnCount}>
                    {customers.length === 0 ? (
                      <>
                        <p className="text-base font-medium text-ink">Belum ada pelanggan</p>
                        <p className="mt-1 text-sm text-muted">
                          Tambahkan pelanggan untuk menyimpannya di toko Sajiola ini.
                        </p>
                        <Link
                          className="mt-2 inline-block text-sm font-medium text-ink underline focus-visible:outline-2 focus-visible:outline-accent"
                          href="/dashboard/pelanggan/baru"
                        >
                          Tambahkan pelanggan
                        </Link>
                      </>
                    ) : (
                      <p className="text-sm text-muted">
                        Tidak ada pelanggan yang cocok. Ubah pencarian atau filter.
                      </p>
                    )}
                  </td>
                </tr>
              ) : (
                displayedCustomers.map((customer) => (
                  <tr className="transition-colors hover:bg-[#fafbfa] motion-reduce:transition-none" key={customer.id}>
                    <td className="border-b border-line px-3 py-3">
                      <Link
                        className="font-medium text-ink no-underline hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-accent"
                        href={`/dashboard/pelanggan/${customer.id}`}
                      >
                        {customerName(customer)}
                      </Link>
                      {customer.tags.length ? (
                        <p className="mt-1 max-w-64 truncate text-xs text-muted">{customer.tags.join(", ")}</p>
                      ) : null}
                    </td>
                    {columns.email ? (
                      <td className="border-b border-line px-3 py-3 text-ink">
                        {customer.email || "—"}
                      </td>
                    ) : null}
                    {columns.phone ? (
                      <td className="whitespace-nowrap border-b border-line px-3 py-3 text-ink">
                        {customer.phone ? `${customer.phoneCountryCode} ${customer.phone}` : "—"}
                      </td>
                    ) : null}
                    {columns.address ? (
                      <td className="max-w-72 border-b border-line px-3 py-3 text-ink">
                        <span className="block truncate">{addressText(customer)}</span>
                      </td>
                    ) : null}
                    {columns.source ? (
                      <td className="border-b border-line px-3 py-3">
                        <span className="inline-flex rounded-md bg-[#f0f1f0] px-2 py-1 text-xs text-ink">
                          {customer.source}
                        </span>
                      </td>
                    ) : null}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
