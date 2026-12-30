"use client";

import {
  Location01Icon,
  MinusSignIcon,
  Package01Icon,
  PlusSignIcon,
  RiceBowl01Icon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { DaftarKosong } from "../components/daftar-kosong";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import { DashboardSelect } from "../components/dashboard-select";
import {
  useMenuCatalog,
  type MenuRecord,
  type MenuVariant,
} from "./menu-catalog";
import { MenuNavigation } from "./menu-navigation";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const parseQuantity = (value: string) => {
  const parsed = Number(value);
  return value.trim() !== "" && Number.isSafeInteger(parsed) && parsed >= 0
    ? parsed
    : null;
};

function StepButton({
  icon,
  label,
  disabled,
  onClick,
}: {
  icon: IconSvgElement;
  label: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      aria-label={label}
      className={`grid size-8 shrink-0 cursor-pointer place-items-center text-ink hover:bg-[#f2f2f2] active:bg-[#e8e8e8] disabled:cursor-not-allowed disabled:opacity-40 ${focusRing}`}
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      <HugeiconsIcon aria-hidden="true" color="currentColor" icon={icon} size={14} strokeWidth={1.8} />
    </button>
  );
}

export function MenuInventory() {
  const { locations, menus, ready, storageWarning, updateStocks } = useMenuCatalog();
  const [locationId, setLocationId] = useState("");
  const [query, setQuery] = useState("");
  const [onlyEmpty, setOnlyEmpty] = useState(false);
  // Angka yang diketik disimpan per lokasi, jadi tidak hilang saat lokasi diganti.
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [shake, setShake] = useState(0);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (locations.length === 0) return;
    if (!locations.some((location) => location.id === locationId)) {
      setLocationId(
        locations.find((location) => location.isPrimary)?.id ?? locations[0].id,
      );
    }
  }, [locationId, locations]);

  const location = locations.find((item) => item.id === locationId);
  const rows = menus.flatMap<{ menu: MenuRecord; variant?: MenuVariant }>((menu) =>
    menu.variants.length
      ? menu.variants.map((variant) => ({ menu, variant }))
      : [{ menu, variant: undefined }],
  );
  const keyOf = (place: string, menuId: string, variantId = "") =>
    `${place}|${menuId}|${variantId}`;
  const changes = Object.entries(drafts).map(([key, value]) => {
    const [place, menuId, variantId] = key.split("|");
    return {
      locationId: place,
      menuId,
      variantId: variantId || undefined,
      quantity: parseQuantity(value),
    };
  });
  const dirty = changes.length > 0;
  const invalid = changes.some((change) => change.quantity === null);

  // Sama seperti form menu: selama ada yang belum disimpan, jangan pindah halaman.
  useEffect(() => {
    if (!dirty) return;
    const beforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    const click = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || link.pathname === window.location.pathname) return;
      event.preventDefault();
      setShake((current) => current + 1);
    };
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", click, true);
    };
  }, [dirty]);

  function setDraft(key: string, value: string, stored: number) {
    setSaved(false);
    setDrafts((current) => {
      const next = { ...current };
      if (parseQuantity(value) === stored) delete next[key];
      else next[key] = value;
      return next;
    });
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dirty || invalid) {
      if (invalid) setShake((current) => current + 1);
      return;
    }
    updateStocks(changes.map((change) => ({ ...change, quantity: change.quantity as number })));
    setDrafts({});
    setSaved(true);
  }

  const stored = rows
    .filter(({ menu }) => menu.inventoryTracked)
    .map(({ menu, variant }) => (variant ?? menu).stockByLocation[locationId] ?? 0);
  const summary = [
    { label: "Total porsi tersedia", value: stored.reduce((total, quantity) => total + quantity, 0), alert: false },
    { label: "Menu habis", value: stored.filter((quantity) => quantity === 0).length, alert: stored.includes(0) },
    { label: "Menu dilacak", value: stored.length, alert: false },
  ];

  const search = query.trim().toLocaleLowerCase("id-ID");
  const shown = rows.filter(
    ({ menu, variant }) =>
      `${menu.name} ${variant?.label ?? ""}`.toLocaleLowerCase("id-ID").includes(search) &&
      (!onlyEmpty ||
        (menu.inventoryTracked && ((variant ?? menu).stockByLocation[locationId] ?? 0) === 0)),
  );

  return (
    <div className="px-5 py-4 sm:px-6 sm:pb-5">
      <div className="pointer-events-none sticky top-2 z-50 h-0">
        <div
          aria-hidden={!dirty}
          className={`absolute top-0 left-1/2 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none ${
            dirty ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"
          }`}
          inert={!dirty}
          role={dirty ? "status" : undefined}
        >
          <div
            className={`flex items-center gap-3 rounded-full bg-[#101010] p-1 pl-3 text-white shadow-[0_12px_28px_rgba(0,0,0,0.24)] ${shake ? "menu-savebar-shake" : ""}`}
            key={shake}
          >
            <span className="min-w-0 truncate text-[13px] font-medium">
              {invalid ? "Isi angka 0 atau lebih" : `${changes.length} perubahan belum disimpan`}
            </span>
            <div className="flex shrink-0 items-center gap-1">
              <button
                className={`inline-flex h-7 cursor-pointer items-center rounded-full bg-[#303030] px-3 text-[13px] font-medium hover:bg-[#3a3a3a] ${focusRing}`}
                onClick={() => setDrafts({})}
                type="button"
              >
                Buang
              </button>
              <button
                className={`inline-flex h-7 cursor-pointer items-center rounded-full bg-white px-3 text-[13px] font-medium text-[#101010] hover:bg-[#ececec] disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
                disabled={invalid}
                form="inventory-form"
                type="submit"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      </div>

      <header className="flex min-h-7 flex-wrap items-center justify-between gap-3">
        <DashboardPageHeading
          icon={<HugeiconsIcon aria-hidden="true" color="currentColor" icon={Package01Icon} size={20} strokeWidth={1.5} />}
          title="Inventaris porsi"
        />
        <label className="flex items-center gap-2 text-xs font-medium text-ink">
          <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Location01Icon} size={16} strokeWidth={1.5} />
          <span className="sr-only">Lokasi inventaris</span>
          <DashboardSelect
            alignItemWithTrigger={false}
            className="min-w-40 max-md:!h-8"
            height={28}
            id="menu-inventory-location"
            label="Lokasi inventaris"
            onChange={setLocationId}
            options={locations.map((item) => ({ value: item.id, label: item.name }))}
            value={locationId}
          />
        </label>
      </header>
      <MenuNavigation aktif="inventaris" />

      {storageWarning ? (
        <p className="mt-4 rounded-lg border border-[#ead8a6] bg-[#fff9e9] px-3 py-2 text-sm text-[#634b00]" role="alert">
          {storageWarning}
        </p>
      ) : null}
      <p className="sr-only" role="status">{saved ? "Jumlah porsi tersimpan." : ""}</p>

      {!ready ? (
        <p className="px-4 py-10 text-center text-sm text-muted" role="status">
          Memuat inventaris…
        </p>
      ) : menus.length === 0 ? (
        <DaftarKosong
          aksi={{ label: "Tambah menu", href: "/dashboard/menu/baru" }}
          gambar="/assets/sajiola-empty-inventaris.svg"
          judul="Belum ada porsi untuk diatur"
          keterangan="Tambahkan menu dulu. Jumlah porsinya dimulai dari 0."
        />
      ) : !location ? (
        <p className="px-4 py-8 text-center text-sm text-muted" role="status">
          Belum ada lokasi aktif.
        </p>
      ) : (
        <section aria-label="Inventaris porsi menu">
          <dl className="mt-4 grid grid-cols-3 text-[13px]">
            {summary.map((item) => (
              <div className="border-l border-line px-3 first:border-l-0 first:pl-0" key={item.label}>
                <dt className="text-muted">{item.label}</dt>
                <dd className={`mt-1 text-xl font-semibold tabular-nums ${item.alert ? "text-[#c0392b]" : "text-ink"}`}>
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex h-10 items-center gap-2 rounded-full border border-line bg-white px-3">
            {[false, true].map((empty) => (
              <button
                aria-pressed={onlyEmpty === empty}
                className={`h-7 shrink-0 cursor-pointer rounded-full px-3 text-xs font-medium ${focusRing} ${
                  onlyEmpty === empty ? "bg-[#f0f0f0] text-ink" : "text-muted hover:bg-[#f5f6f5]"
                }`}
                key={String(empty)}
                onClick={() => setOnlyEmpty(empty)}
                type="button"
              >
                {empty ? "Habis" : "Semua"}
              </button>
            ))}
            <HugeiconsIcon aria-hidden="true" className="ml-1 shrink-0 text-muted" color="currentColor" icon={Search01Icon} size={17} strokeWidth={1.5} />
            <input
              aria-label="Cari menu"
              className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted max-md:text-base"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari menu"
              type="search"
              value={query}
            />
          </div>

          <form className="mt-3 overflow-x-auto" id="inventory-form" noValidate onSubmit={save}>
            <table className="w-full border-separate sm:min-w-[560px] border-spacing-0 text-left text-[13px]">
              <caption className="sr-only">Jumlah porsi yang tersedia di {location.name}</caption>
              <thead>
                <tr className="bg-[#f3f4f3] text-muted">
                  <th className="rounded-l-lg px-3 py-3 max-sm:px-2 font-medium" scope="col">Menu</th>
                  <th className="w-44 max-sm:hidden px-3 py-3 font-medium" scope="col">Status</th>
                  <th className="w-64 rounded-r-lg px-3 py-3 max-sm:w-px max-sm:px-2 max-sm:whitespace-nowrap font-medium" scope="col">Porsi tersedia</th>
                </tr>
              </thead>
              <tbody>
                {shown.map(({ menu, variant }) => {
                  const key = keyOf(locationId, menu.id, variant?.id);
                  const before = (variant ?? menu).stockByLocation[locationId] ?? 0;
                  const value = drafts[key] ?? String(before);
                  const quantity = parseQuantity(value);
                  const name = variant ? `${menu.name}, ${variant.label}` : menu.name;
                  return (
                    <tr className="hover:bg-[#fafafa]" key={key}>
                      <th className="border-b border-line px-3 py-2 max-sm:px-2 text-left font-medium text-ink" scope="row">
                        <span className="flex items-center gap-3">
                          {menu.imageDataUrl ? (
                            <Image alt="" className="size-11 shrink-0 rounded-lg bg-[#f5f6f5] object-cover" height={44} src={menu.imageDataUrl} unoptimized width={44} />
                          ) : (
                            <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-lg bg-[#f5f6f5] text-muted">
                              <HugeiconsIcon color="currentColor" icon={RiceBowl01Icon} size={20} strokeWidth={1.5} />
                            </span>
                          )}
                          <span className="min-w-0">
                            <Link className={`text-ink no-underline hover:underline ${focusRing}`} href={`/dashboard/menu/${menu.id}`}>
                              {menu.name}
                            </Link>
                            <span className="mt-0.5 block text-xs font-normal text-muted">
                              {variant ? `${menu.optionName}: ${variant.label}, ` : ""}
                              {menu.portionLabel}
                            </span>
                            <span className="mt-1 inline-flex rounded-md bg-[#f0f1f0] px-1.5 py-0.5 text-xs font-normal text-ink sm:hidden">
                              {menu.status}
                            </span>
                          </span>
                        </span>
                      </th>
                      <td className="border-b border-line px-3 py-2 max-sm:hidden">
                        <span className="inline-flex rounded-md bg-[#f0f1f0] px-2 py-1 text-xs text-ink">{menu.status}</span>
                      </td>
                      <td className="border-b border-line px-3 py-2 max-sm:px-2">
                        {menu.inventoryTracked ? (
                          <span className="flex items-center gap-3 max-sm:flex-col max-sm:items-start max-sm:gap-1">
                            <span className={`inline-flex items-center overflow-hidden rounded-lg border ${quantity === null ? "border-[#c0392b]" : "border-line"}`}>
                              <StepButton
                                disabled={quantity === null || quantity === 0}
                                icon={MinusSignIcon}
                                label={`Kurangi porsi ${name}`}
                                onClick={() => setDraft(key, String((quantity ?? 0) - 1), before)}
                              />
                              <input
                                aria-invalid={quantity === null}
                                aria-label={`Porsi tersedia untuk ${name}`}
                                className={`h-8 w-16 border-x border-line bg-white text-center text-sm max-md:text-base max-sm:w-12 tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-inset ${quantity === 0 ? "text-[#c0392b]" : "text-ink"}`}
                                inputMode="numeric"
                                onChange={(event) => setDraft(key, event.target.value, before)}
                                type="text"
                                value={value}
                              />
                              <StepButton
                                icon={PlusSignIcon}
                                label={`Tambah porsi ${name}`}
                                onClick={() => setDraft(key, String((quantity ?? 0) + 1), before)}
                              />
                            </span>
                            {key in drafts ? (
                              <span className="text-xs whitespace-nowrap text-muted">semula {before}</span>
                            ) : before === 0 ? (
                              <span className="text-xs font-medium text-[#c0392b]">Habis</span>
                            ) : null}
                          </span>
                        ) : (
                          <span className="text-muted">Tidak dilacak</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {shown.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-muted" role="status">
                Tidak ada menu yang cocok.
              </p>
            ) : null}
          </form>
        </section>
      )}
    </div>
  );
}
