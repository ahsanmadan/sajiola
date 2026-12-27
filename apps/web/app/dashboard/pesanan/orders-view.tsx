"use client";

import {
  Add01Icon,
  Cancel01Icon,
  Search01Icon,
  ShoppingBag01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import { PesananNavigation } from "./pesanan-navigation";

const tampilanPesanan = [
  "Semua",
  "Belum dipenuhi",
  "Belum dibayar",
  "Terbuka",
  "Diarsipkan",
] as const;

type TampilanPesanan = (typeof tampilanPesanan)[number];

const filterButtonClassName =
  "h-7 cursor-not-allowed rounded-full border border-line bg-white px-2.5 text-xs leading-4 text-muted opacity-60";

export function OrdersView() {
  const [tampilan, setTampilan] = useState<TampilanPesanan>("Semua");
  const [pencarian, setPencarian] = useState("");

  const judulKosong = pencarian.trim()
    ? "Tidak ada pesanan yang cocok"
    : tampilan === "Semua"
      ? "Belum ada pesanan"
      : `Belum ada pesanan: ${tampilan.toLowerCase()}`;

  return (
    <div className="px-5 py-4 sm:px-6 sm:py-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <DashboardPageHeading
            icon={
              <HugeiconsIcon
                aria-hidden="true"
                color="currentColor"
                icon={ShoppingBag01Icon}
                size={20}
                strokeWidth={1.5}
              />
            }
            title="Pesanan"
          />
        </div>
        <Link
          className="inline-flex h-7 items-center justify-center gap-1 rounded-full border border-black bg-black px-2.5 text-xs leading-4 font-medium text-white no-underline transition-colors duration-150 ease-out hover:bg-[#303030] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
          href="/dashboard/pesanan/draf/baru"
          transitionTypes={["nav-forward"]}
        >
          <HugeiconsIcon aria-hidden="true" icon={Add01Icon} size={14} strokeWidth={1.5} />
          Buat draf pesanan
        </Link>
      </header>

      <PesananNavigation aktif="pesanan" />

      <section className="mt-5">
        <div className="overflow-x-auto border-b border-line">
          <div
            aria-label="Tampilan pesanan"
            className="flex min-w-max items-center gap-1 px-4 pt-3"
            role="group"
          >
            {tampilanPesanan.map((item) => (
              <button
                aria-pressed={tampilan === item}
                className={`h-7 border-b-2 px-2.5 text-xs leading-4 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent motion-reduce:transition-none ${
                  tampilan === item
                    ? "border-black text-ink"
                    : "border-transparent text-muted hover:text-ink"
                }`}
                key={item}
                onClick={() => setTampilan(item)}
                type="button"
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="border-b border-line py-3">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
            <label className="flex h-10 min-w-56 flex-1 items-center gap-2 rounded-full border border-line bg-white px-3 focus-within:border-[#8a8a8a]">
              <HugeiconsIcon
                aria-hidden="true"
                className="shrink-0 text-muted"
                icon={Search01Icon}
                size={17}
                strokeWidth={1.5}
              />
              <span className="sr-only">Cari pesanan</span>
              <input
                className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
                onChange={(event) => setPencarian(event.target.value)}
                placeholder="Cari pesanan"
                type="search"
                value={pencarian}
              />
              {pencarian ? (
                <button
                  aria-label="Hapus pencarian"
                  className="grid size-7 shrink-0 place-items-center rounded-md text-muted hover:bg-[#f2f3f2] hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
                  onClick={() => setPencarian("")}
                  type="button"
                >
                  <HugeiconsIcon aria-hidden="true" icon={Cancel01Icon} size={14} strokeWidth={1.5} />
                </button>
              ) : null}
            </label>

            <div
              className="flex flex-wrap items-center gap-2"
            >
              <button className={filterButtonClassName} disabled type="button">
                Status
              </button>
              <button className={filterButtonClassName} disabled type="button">
                Pembayaran
              </button>
              <button className={filterButtonClassName} disabled type="button">
                Pemenuhan
              </button>
              <button className={filterButtonClassName} disabled type="button">
                Filter lainnya
              </button>
              <button className={filterButtonClassName} disabled type="button">
                Simpan tampilan
              </button>
              <button className={filterButtonClassName} disabled type="button">
                Urutkan
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] border-separate border-spacing-0 text-left text-[13px]">
            <caption className="sr-only">Daftar pesanan Sajiola</caption>
            <thead>
              <tr className="bg-[#f3f4f3] text-muted">
                <th className="px-4 py-2.5 font-medium" scope="col">
                  Pesanan
                </th>
                <th className="px-4 py-2.5 font-medium" scope="col">
                  Tanggal
                </th>
                <th className="px-4 py-2.5 font-medium" scope="col">
                  Pelanggan
                </th>
                <th className="px-4 py-2.5 font-medium" scope="col">
                  Total
                </th>
                <th className="px-4 py-2.5 font-medium" scope="col">
                  Pembayaran
                </th>
                <th className="px-4 py-2.5 font-medium" scope="col">
                  Pemenuhan
                </th>
                <th className="px-4 py-2.5 font-medium" scope="col">
                  Item
                </th>
                <th className="px-4 py-2.5 font-medium" scope="col">
                  Pengantaran
                </th>
                <th className="px-4 py-2.5 font-medium" scope="col">
                  Tag
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border-t border-line px-4 py-12" colSpan={9}>
                  <div
                    aria-live="polite"
                    className="mx-auto flex max-w-md flex-col items-center text-center"
                  >
                    <Image
                      alt=""
                      className="size-[226px] max-w-full object-contain"
                      height={226}
                      src="/assets/sajiola-empty-pesanan.png"
                      width={226}
                    />
                    <h2 className="mt-4 text-base font-semibold text-ink">
                      {judulKosong}
                    </h2>
                    <p className="mt-1.5 text-sm leading-5 text-muted">
                      {pencarian.trim()
                        ? "Coba kata kunci lain."
                        : "Pesanan yang masuk akan muncul di daftar ini."}
                    </p>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
