"use client";

import Link from "next/link";
import { useState } from "react";
import { Add01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import { useCustomerCatalog, type CustomerRecord } from "./customer-catalog";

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
  const normalizedSearch = search.trim().toLocaleLowerCase("id-ID");
  const displayedCustomers = customers.filter((customer) =>
    [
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
        <div className="flex min-h-10 items-center rounded-full border border-line bg-white px-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <label className="sr-only" htmlFor="customer-search">
            Cari pelanggan
          </label>
          <input
            autoComplete="off"
            className="h-9 min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
            id="customer-search"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari nama, email, telepon, alamat, atau tag"
            type="search"
            value={search}
          />
        </div>

        <div className="mt-3 overflow-x-auto">
          <table
            aria-busy={!ready}
            className="w-full min-w-[760px] border-separate border-spacing-0 text-left text-[13px]"
          >
            <caption className="sr-only">Daftar pelanggan toko Sajiola</caption>
            <thead>
              <tr className="bg-[#f3f4f3] text-muted">
                <th className="rounded-l-lg px-3 py-2.5 font-medium" scope="col">
                  Pelanggan
                </th>
                <th className="px-3 py-2.5 font-medium" scope="col">
                  Email
                </th>
                <th className="px-3 py-2.5 font-medium" scope="col">
                  Telepon
                </th>
                <th className="px-3 py-2.5 font-medium" scope="col">
                  Alamat utama
                </th>
                <th className="rounded-r-lg px-3 py-2.5 font-medium" scope="col">
                  Sumber
                </th>
              </tr>
            </thead>
            <tbody>
              {!ready ? (
                <tr>
                  <td className="h-36 border-b border-line text-center text-sm text-muted" colSpan={5} role="status">
                    Memuat pelanggan…
                  </td>
                </tr>
              ) : displayedCustomers.length === 0 ? (
                <tr>
                  <td className="h-44 border-b border-line px-4 text-center" colSpan={5}>
                    {customers.length === 0 ? (
                      <>
                        <p className="text-base font-medium text-ink">Belum ada pelanggan</p>
                        <p className="mt-1 text-sm text-muted">
                          Tambahkan pelanggan untuk menyimpannya di toko Sajiola ini.
                        </p>
                      </>
                    ) : (
                      <p className="text-sm text-muted">
                        Tidak ada pelanggan yang cocok. Ubah pencarian.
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
                    <td className="border-b border-line px-3 py-3 text-ink">
                      {customer.email || "—"}
                    </td>
                    <td className="whitespace-nowrap border-b border-line px-3 py-3 text-ink">
                      {customer.phone ? `${customer.phoneCountryCode} ${customer.phone}` : "—"}
                    </td>
                    <td className="max-w-72 border-b border-line px-3 py-3 text-ink">
                      <span className="block truncate">{addressText(customer)}</span>
                    </td>
                    <td className="border-b border-line px-3 py-3">
                      <span className="inline-flex rounded-md bg-[#f0f1f0] px-2 py-1 text-xs text-ink">
                        {customer.source}
                      </span>
                    </td>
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
