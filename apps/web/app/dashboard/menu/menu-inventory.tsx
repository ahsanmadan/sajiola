"use client";

import { ArchiveIcon, Location01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState, type FormEvent } from "react";
import { DashboardSelect } from "../components/dashboard-select";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import Link from "next/link";
import { MenuNavigation } from "./menu-navigation";
import {
  type MenuVariant,
  useMenuCatalog,
  type MenuRecord,
} from "./menu-catalog";

function InventoryRow({
  menu,
  variant,
  locationId,
  quantity,
  onSave,
}: {
  menu: MenuRecord;
  variant?: MenuVariant;
  locationId: string;
  quantity: number;
  onSave: (menuId: string, locationId: string, quantity: number, variantId?: string) => void;
}) {
  const [value, setValue] = useState(String(quantity));
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed < 0) {
      setError("Masukkan bilangan porsi 0 atau lebih.");
      setSaved(false);
      return;
    }
    onSave(menu.id, locationId, parsed, variant?.id);
    setError("");
    setSaved(true);
  }

  const parsed = Number(value);
  const valid = value.trim() !== "" && Number.isSafeInteger(parsed) && parsed >= 0;
  const unchanged = valid && parsed === quantity;

  const stockId = `stock-${menu.id}-${variant?.id ?? "menu"}`;

  return (
    <tr>
      <th className="border-t border-line px-4 py-3 text-left font-medium text-ink" scope="row">
        <span className="block">{menu.name}</span>
        {variant ? (
          <span className="mt-0.5 block text-xs font-medium text-ink">
            {menu.optionName}: {variant.label}
          </span>
        ) : null}
        <span className="mt-0.5 block text-xs font-normal text-muted">
          {menu.portionLabel}
        </span>
      </th>
      <td className="border-t border-line px-4 py-3 text-sm text-muted">
        {menu.status}
      </td>
      <td className="border-t border-line px-4 py-3">
        {menu.inventoryTracked ? (
          <>
            <form className="flex items-center gap-2" noValidate onSubmit={submit}>
              <label className="sr-only" htmlFor={stockId}>
                Porsi tersedia untuk {menu.name}{variant ? `, ${variant.label}` : ""}
              </label>
              <input
                aria-describedby={error ? `${stockId}-error` : undefined}
                aria-invalid={Boolean(error)}
                className="h-9 w-24 rounded-lg border border-line px-2.5 text-right text-sm text-ink outline-none focus-visible:border-[#767d76] focus-visible:ring-2 focus-visible:ring-accent/20"
                id={stockId}
                inputMode="numeric"
                min="0"
                onChange={(event) => {
                  setValue(event.target.value);
                  setError("");
                  setSaved(false);
                }}
                step="1"
                type="number"
                value={value}
              />
              <button
                className="inline-flex h-8 items-center justify-center rounded-full border border-line bg-white px-3 text-xs font-medium text-ink hover:bg-[#f5f7f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
                disabled={unchanged}
                type="submit"
              >
                Simpan
              </button>
              {saved ? <span className="text-xs text-[#245a3b]" role="status">Tersimpan</span> : null}
            </form>
            {error ? <p className="mt-1 text-xs text-[#a33535]" id={`${stockId}-error`}>{error}</p> : null}
          </>
        ) : (
          <span className="text-sm text-muted">Tidak dilacak</span>
        )}
      </td>
    </tr>
  );
}

export function MenuInventory() {
  const { locations, menus, ready, storageWarning, updateStock } = useMenuCatalog();
  const [locationId, setLocationId] = useState("");

  useEffect(() => {
    if (locations.length === 0) return;
    if (!locations.some((location) => location.id === locationId)) {
      setLocationId(
        locations.find((location) => location.isPrimary)?.id ?? locations[0].id,
      );
    }
  }, [locationId, locations]);

  const location = locations.find((item) => item.id === locationId);

  return (
    <div className="px-5 py-8 sm:px-8 sm:py-10">
      <header>
        <DashboardPageHeading
          icon={
            <HugeiconsIcon
              aria-hidden="true"
              color="currentColor"
              icon={ArchiveIcon}
              size={20}
              strokeWidth={1.5}
            />
          }
          title="Inventaris porsi"
        />
      </header>
      <MenuNavigation aktif="inventaris" />

      {storageWarning ? (
        <p
          className="mt-4 rounded-lg border border-[#ead8a6] bg-[#fff9e9] px-3 py-2 text-sm text-[#634b00]"
          role="alert"
        >
          {storageWarning}
        </p>
      ) : null}

      <section
        aria-label="Inventaris porsi menu"
        aria-busy={!ready}
        className="mt-5 overflow-hidden rounded-xl border border-line bg-white"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
          <div>
            <h2 className="text-sm font-semibold text-ink">Porsi tersedia</h2>
            <p className="mt-0.5 text-xs text-muted">
              Jumlah porsi yang bisa disiapkan di lokasi terpilih.
            </p>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-ink">
            <HugeiconsIcon
              aria-hidden="true"
              color="currentColor"
              icon={Location01Icon}
              size={16}
              strokeWidth={1.5}
            />
            <span className="sr-only">Lokasi inventaris</span>
            <DashboardSelect
              className="h-9 min-w-40 rounded-lg border border-line bg-white px-2.5 text-sm text-ink outline-none focus-visible:border-[#767d76] focus-visible:ring-2 focus-visible:ring-accent/20"
              height={36}
              id="menu-inventory-location"
              onChange={setLocationId}
              label="Lokasi inventaris"
              options={locations.map((item) => ({
                value: item.id,
                label: item.name,
              }))}
              value={locationId}
            />
          </label>
        </div>

        {!ready ? (
          <p className="px-4 py-10 text-center text-sm text-muted" role="status">
            Memuat inventaris…
          </p>
        ) : menus.length === 0 ? (
          <div className="grid justify-items-center gap-2 px-6 py-10 text-center">
            <h3 className="text-sm font-semibold text-ink">Belum ada inventaris menu</h3>
            <p className="max-w-sm text-sm leading-5 text-muted">
              Tambahkan menu terlebih dahulu. Jumlah porsi awalnya akan dimulai dari 0.
            </p>
            <Link
              className="mt-1 text-sm font-medium text-ink underline focus-visible:outline-2 focus-visible:outline-accent"
              href="/dashboard/menu/baru"
            >
              Tambah menu
            </Link>
          </div>
        ) : !location ? (
          <p className="px-4 py-8 text-center text-sm text-muted" role="status">
            Belum ada lokasi aktif.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-separate border-spacing-0 text-[13px]">
              <caption className="sr-only">
                Jumlah porsi yang tersedia di {location.name}
              </caption>
              <thead>
                <tr className="bg-[#f8f9f8] text-muted">
                  <th className="px-4 py-3 text-left font-medium" scope="col">
                    Menu
                  </th>
                  <th className="px-4 py-3 text-left font-medium" scope="col">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left font-medium" scope="col">
                    Porsi tersedia
                  </th>
                </tr>
              </thead>
              <tbody>
                {menus.flatMap((menu) =>
                  menu.variants.length
                    ? menu.variants.map((variant) => (
                        <InventoryRow
                          key={`${menu.id}-${variant.id}-${locationId}`}
                          locationId={locationId}
                          menu={menu}
                          onSave={updateStock}
                          quantity={variant.stockByLocation[locationId] ?? 0}
                          variant={variant}
                        />
                      ))
                    : [
                        <InventoryRow
                          key={`${menu.id}-${locationId}`}
                          locationId={locationId}
                          menu={menu}
                          onSave={updateStock}
                          quantity={menu.stockByLocation[locationId] ?? 0}
                        />,
                      ],
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
