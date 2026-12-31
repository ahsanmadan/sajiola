"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Popover as AnimatePopover } from "@animate-ui/react/primitives/radix-ui";
import {
  Add01Icon,
  ArrowDown01Icon,
  ArrowUpDownIcon,
  ArrowUp01Icon,
  Cancel01Icon,
  ChevronDownIcon,
  Folder01Icon,
  HierarchyIcon,
  Layout3ColumnIcon,
  MoreHorizontalIcon,
  Search01Icon,
  ViewIcon,
  ViewOffIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  gayaMelayang,
  gayaTombolLain,
  gayaTombolUtama,
  KonfirmasiDiTempat,
} from "../components/bagian-formulir";
import { PanelSamping } from "../components/panel-samping";
import { DaftarKosong } from "../components/daftar-kosong";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import { DashboardSelect } from "../components/dashboard-select";
import { MenuNavigation } from "./menu-navigation";
import {
  useMenuCatalog,
  type MenuCollectionCondition,
  type MenuCollectionRecord,
} from "./menu-catalog";

type BulkAction = "edit" | "delete" | null;
type Columns = { image: boolean; count: boolean; conditions: boolean; channels: boolean };

const buttonMotion =
  "motion-safe:transition-[background-color,border-color,box-shadow,color,scale] motion-safe:duration-150 motion-safe:ease-out motion-safe:hover:scale-[1.015] motion-safe:active:scale-[0.98] disabled:scale-100";
const popupItemMotion =
  "motion-safe:transition-[background-color,color,scale] motion-safe:duration-150 motion-safe:ease-out motion-safe:active:scale-[0.98]";

function collectionMenuIds(
  collection: MenuCollectionRecord,
  menus: ReturnType<typeof useMenuCatalog>["menus"],
  categories: ReturnType<typeof useMenuCatalog>["categories"],
) {
  const ids = new Set(
    menus
      .filter((menu) =>
        menu.collections.some(
          (name) => name.toLocaleLowerCase("id-ID") === collection.title.toLocaleLowerCase("id-ID"),
        ),
      )
      .map((menu) => menu.id),
  );
  const conditions = collection.conditions.filter((condition) => condition.value.trim());
  const valueFor = (menu: (typeof menus)[number], condition: MenuCollectionCondition) =>
    condition.field === "name"
      ? menu.name
      : condition.field === "status"
        ? menu.status
        : condition.field === "service"
          ? menu.service
          : categories.find((category) => category.id === menu.categoryId)?.name ?? "";
  if (conditions.length) {
    for (const menu of menus) {
      const matches = conditions.map((condition) => {
        const actual = valueFor(menu, condition).toLocaleLowerCase("id-ID");
        const expected = condition.value.trim().toLocaleLowerCase("id-ID");
        return condition.operator === "contains" ? actual.includes(expected) : actual === expected;
      });
      if (collection.match === "all" ? matches.every(Boolean) : matches.some(Boolean)) {
        ids.add(menu.id);
      }
    }
  }
  return ids;
}

export function MenuCollections() {
  const { categories, collectionRecords, menus, ready, storageWarning } = useMenuCatalog();
  const shouldReduceMotion = useReducedMotion();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"Semua" | "Dengan menu" | "Tanpa menu">("Semua");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [columns, setColumns] = useState<Columns>({
    image: true,
    count: true,
    conditions: true,
    channels: true,
  });
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);
  const [bulkAction, setBulkAction] = useState<BulkAction>(null);
  const [viewOptionsOpen, setViewOptionsOpen] = useState(false);
  const [selectionCountOpen, setSelectionCountOpen] = useState(false);
  const [bulkActionsOpen, setBulkActionsOpen] = useState(false);
  const selectAllRef = useRef<HTMLInputElement>(null);
  const normalizedQuery = query.trim().toLocaleLowerCase("id-ID");
  const filteredCollections = useMemo(
    () =>
      [...collectionRecords]
        .filter((collection) => {
          if (!collection.title.toLocaleLowerCase("id-ID").includes(normalizedQuery)) return false;
          const hasMenus = collectionMenuIds(collection, menus, categories).size > 0;
          return filter === "Semua" || (filter === "Dengan menu" ? hasMenus : !hasMenus);
        })
        .sort((left, right) => {
          const comparison = left.title.localeCompare(right.title, "id-ID");
          return sortDirection === "asc" ? comparison : -comparison;
        }),
    [categories, collectionRecords, filter, menus, normalizedQuery, sortDirection],
  );
  const selectedCollections = useMemo(
    () => collectionRecords.filter((collection) => selectedIds.includes(collection.id)),
    [collectionRecords, selectedIds],
  );
  const displayedCollections = showSelectedOnly ? selectedCollections : filteredCollections;
  const allSelected =
    displayedCollections.length > 0 &&
    displayedCollections.every((collection) => selectedIds.includes(collection.id));
  const partiallySelected =
    displayedCollections.some((collection) => selectedIds.includes(collection.id)) && !allSelected;

  useEffect(() => {
    if (selectAllRef.current) selectAllRef.current.indeterminate = partiallySelected;
  }, [partiallySelected]);

  function toggleAll() {
    if (showSelectedOnly) {
      setSelectedIds([]);
      setShowSelectedOnly(false);
      return;
    }
    setSelectedIds((current) =>
      allSelected
        ? current.filter((id) => !displayedCollections.some((collection) => collection.id === id))
        : [...new Set([...current, ...displayedCollections.map((collection) => collection.id)])],
    );
  }

  function previewBulkAction(action: Exclude<BulkAction, null>) {
    setBulkAction(action);
  }

  function finishBulkPreview() {
    toast.warning(
      `${bulkAction === "delete" ? "Hapus" : "Edit massal"} koleksi belum mengubah data.`,
      { position: "top-center" },
    );
    setBulkAction(null);
  }

  return (
    <div className="px-5 py-4 sm:px-6 sm:pb-5">
      <header className="flex min-h-7 flex-wrap items-center justify-between gap-3">
        <DashboardPageHeading
          icon={
            <HugeiconsIcon
              aria-hidden="true"
              className="size-5"
              color="currentColor"
              icon={Folder01Icon}
              size={20}
              strokeWidth={1.5}
            />
          }
          title="Koleksi"
        />
        <Link
          aria-label="Tambah koleksi"
          className={`inline-flex h-7 items-center gap-1 rounded-full border border-black bg-black px-2.5 text-xs leading-4 font-medium text-white no-underline hover:bg-[#303030] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${buttonMotion}`}
          href="/dashboard/menu/koleksi/baru"
        >
          <HugeiconsIcon aria-hidden="true" icon={Add01Icon} size={14} strokeWidth={1.5} />
          Tambah koleksi
        </Link>
      </header>

      <MenuNavigation aktif="koleksi" />

      {storageWarning ? (
        <p
          className="mt-4 rounded-lg border border-[#ead8a6] bg-[#fff9e9] px-3 py-2 text-sm text-[#634b00]"
          role="alert"
        >
          {storageWarning}
        </p>
      ) : null}

      <section aria-busy={!ready} aria-label="Daftar koleksi" className="mt-4">
        <div className="relative z-20 flex h-9 items-center gap-2 rounded-full border border-line bg-white px-2">
          <DashboardSelect
            alignItemWithTrigger={false}
            appearance="menu-metadata"
            className="w-fit shrink-0"
            height={28}
            id="collection-filter-view"
            label="Filter koleksi"
            onChange={(value) => setFilter(value as typeof filter)}
            options={["Semua", "Dengan menu", "Tanpa menu"]}
            value={filter}
          />
          <div className="flex h-full min-w-0 flex-1 items-center gap-2">
            <HugeiconsIcon
              aria-hidden="true"
              className="shrink-0 text-muted"
              color="currentColor"
              icon={Search01Icon}
              size={17}
              strokeWidth={1.5}
            />
            <input
              aria-label="Cari dan filter koleksi"
              className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted max-md:text-base"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari dan filter"
              type="text"
              value={query}
            />
            {query ? (
              <button
                aria-label="Hapus pencarian koleksi"
                className={`grid size-7 shrink-0 place-items-center rounded-md text-muted hover:bg-[#f2f3f2] hover:text-ink focus-visible:outline-2 focus-visible:outline-accent ${buttonMotion}`}
                onClick={() => setQuery("")}
                type="button"
              >
                <HugeiconsIcon aria-hidden="true" icon={Cancel01Icon} size={14} strokeWidth={1.5} />
              </button>
            ) : null}
          </div>
          <AnimatePopover.Root open={viewOptionsOpen} onOpenChange={setViewOptionsOpen}>
            <AnimatePopover.Trigger asChild>
              <button
                aria-label="Opsi tampilan"
                className={`grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-ink hover:bg-[#f5f6f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${buttonMotion}`}
                type="button"
              >
                <HugeiconsIcon aria-hidden="true" icon={Layout3ColumnIcon} size={18} strokeWidth={1.5} />
              </button>
            </AnimatePopover.Trigger>
            <AnimatePopover.Portal>
              <AnimatePopover.Content
                align="end"
                className={`z-30 grid w-[min(256px,calc(100vw-2rem))] gap-1 p-2.5 ${gayaMelayang}`}
                side="bottom"
                sideOffset={4}
              >
                <div className="flex items-center justify-between gap-2 px-1 py-1.5">
                  <span className="flex items-center gap-2 text-sm">
                    <HugeiconsIcon aria-hidden="true" icon={ArrowUpDownIcon} size={16} strokeWidth={1.5} />
                    Urutkan judul
                  </span>
                  <button
                    aria-label={`Urutkan judul ${sortDirection === "asc" ? "menurun" : "menaik"}`}
                    className={`grid size-7 place-items-center rounded-md text-muted hover:bg-[#f2f2f2] hover:text-ink ${popupItemMotion}`}
                    onClick={() => setSortDirection((current) => (current === "asc" ? "desc" : "asc"))}
                    type="button"
                  >
                    <HugeiconsIcon aria-hidden="true" icon={ArrowUpDownIcon} size={16} strokeWidth={1.5} />
                  </button>
                </div>
                <p className="border-t border-line px-1 pt-2 text-xs font-medium text-muted">Kolom</p>
                {(
                  [
                    ["image", "Gambar"],
                    ["count", "Menu"],
                    ["conditions", "Kondisi"],
                    ["channels", "Saluran penjualan"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    aria-pressed={columns[key]}
                    className="flex h-8 max-md:h-10 items-center justify-between rounded-xl px-2.5 text-left text-sm hover:bg-[#f2f2f2] focus-visible:outline-2 focus-visible:outline-accent motion-safe:transition-[background-color,scale] motion-safe:duration-150 motion-safe:ease-out motion-safe:active:scale-[0.98]"
                    key={key}
                    onClick={() => setColumns((current) => ({ ...current, [key]: !current[key] }))}
                    type="button"
                  >
                    {label}
                    <HugeiconsIcon
                      aria-hidden="true"
                      icon={columns[key] ? ViewIcon : ViewOffIcon}
                      size={16}
                      strokeWidth={1.5}
                    />
                  </button>
                ))}
              </AnimatePopover.Content>
            </AnimatePopover.Portal>
          </AnimatePopover.Root>
        </div>

        <div className="relative z-10">
        <AnimatePresence onExitComplete={() => setBulkAction(null)}>
          {selectedCollections.length > 0 ? (
            <motion.div
              animate={shouldReduceMotion ? { opacity: 1 } : { clipPath: "inset(0 0 0% 0)", y: 0 }}
              aria-label="Pilihan koleksi"
              className={`absolute inset-x-0 -top-5 z-10 flex items-center gap-2 rounded-b-[20px] border border-t-0 border-line bg-[#f8f9f8] pt-8 pr-3 text-xs ${
                bulkAction === "delete" ? "min-h-[84px] pl-4" : "h-[84px] overflow-x-auto pl-14 whitespace-nowrap"
              }`}
              exit={shouldReduceMotion ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)", y: -12 }}
              initial={shouldReduceMotion ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)", y: -12 }}
              key="collection-selection-toolbar"
              role="group"
              transition={{ duration: 0.22, ease: [0.2, 0.8, 0, 1] }}
            >
              {bulkAction === "delete" ? (
                <KonfirmasiDiTempat
                  idPemicu="tindakan-koleksi-massal"
                  judul={`Hapus ${selectedCollections.length} koleksi?`}
                  keterangan="Masih pratinjau. Data koleksi belum berubah."
                  label="Hapus koleksi"
                  onBatal={() => setBulkAction(null)}
                  onSetuju={finishBulkPreview}
                />
              ) : (
                <>
                <AnimatePopover.Root open={selectionCountOpen} onOpenChange={setSelectionCountOpen}>
                  <AnimatePopover.Trigger asChild>
                    <button
                      aria-expanded={selectionCountOpen}
                      className={`flex h-7 cursor-pointer items-center gap-1 rounded-full bg-[#f0f0f0] px-2.5 font-medium text-ink hover:bg-[#e8e8e8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${buttonMotion}`}
                      type="button"
                    >
                      {showSelectedOnly
                        ? `Menampilkan ${selectedCollections.length} yang dipilih`
                        : `${selectedCollections.length} dipilih`}
                      <HugeiconsIcon aria-hidden="true" color="currentColor" icon={ChevronDownIcon} size={14} strokeWidth={1.5} />
                    </button>
                  </AnimatePopover.Trigger>
                  <AnimatePopover.Portal>
                    <AnimatePopover.Content
                      align="start"
                      className={`z-30 min-w-44 p-1.5 ${gayaMelayang}`}
                      side="bottom"
                      sideOffset={4}
                    >
                      <button
                        className={`flex h-7 max-md:h-10 w-full items-center rounded-xl px-2.5 text-left text-xs leading-4 text-ink hover:bg-[#f2f2f2] focus-visible:outline-2 focus-visible:outline-accent ${popupItemMotion}`}
                        onClick={() => {
                          setSelectedIds([]);
                          setShowSelectedOnly(false);
                          setSelectionCountOpen(false);
                        }}
                        type="button"
                      >
                        Batal pilih semua
                      </button>
                    </AnimatePopover.Content>
                  </AnimatePopover.Portal>
                </AnimatePopover.Root>
                <button
                  className={`inline-flex h-7 items-center rounded-full bg-[#f0f0f0] px-3 font-medium text-ink hover:bg-[#e8e8e8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${buttonMotion}`}
                  onClick={() => previewBulkAction("edit")}
                  type="button"
                >
                  Edit massal
                </button>
                <AnimatePopover.Root open={bulkActionsOpen} onOpenChange={setBulkActionsOpen}>
                  <AnimatePopover.Trigger asChild>
                    <button
                      aria-label="Tindakan lainnya"
                      aria-expanded={bulkActionsOpen}
                      id="tindakan-koleksi-massal"
                      className={`grid size-7 cursor-pointer place-items-center rounded-full bg-[#f0f0f0] text-ink hover:bg-[#e8e8e8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${buttonMotion}`}
                      title="Tindakan lainnya"
                      type="button"
                    >
                      <HugeiconsIcon aria-hidden="true" icon={MoreHorizontalIcon} size={16} strokeWidth={1.5} />
                    </button>
                  </AnimatePopover.Trigger>
                  <AnimatePopover.Portal>
                    <AnimatePopover.Content
                      align="start"
                      className={`z-30 min-w-44 p-1.5 ${gayaMelayang}`}
                      side="bottom"
                      sideOffset={4}
                    >
                      <button
                        className={`flex h-7 max-md:h-10 w-full items-center gap-2 rounded-xl px-2.5 text-left text-xs leading-4 text-[#b42318] hover:bg-[#fff2f0] focus-visible:outline-2 focus-visible:outline-accent ${popupItemMotion}`}
                        onClick={() => {
                          setBulkActionsOpen(false);
                          previewBulkAction("delete");
                        }}
                        type="button"
                      >
                        Hapus koleksi
                      </button>
                    </AnimatePopover.Content>
                  </AnimatePopover.Portal>
                </AnimatePopover.Root>
                <label className="ml-auto flex cursor-pointer select-none items-center gap-2 rounded-full px-2 py-1 text-xs text-ink hover:bg-white active:bg-[#eef0ee]">
                  <input
                    checked={showSelectedOnly}
                    className="peer sr-only"
                    onChange={(event) => setShowSelectedOnly(event.target.checked)}
                    role="switch"
                    type="checkbox"
                  />
                  <span
                    aria-hidden="true"
                    className="relative h-5 w-9 rounded-full bg-[#d7d7d7] transition-colors after:absolute after:left-0.5 after:top-0.5 after:size-4 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:bg-black peer-checked:after:translate-x-4 peer-focus-visible:ring-2 peer-focus-visible:ring-accent/40 motion-reduce:transition-none motion-reduce:after:transition-none"
                  />
                  <span>Tampilkan semua yang dipilih</span>
                </label>
                </>
              )}
            </motion.div>
          ) : null}
        </AnimatePresence>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[700px] border-separate border-spacing-0 text-left text-[13px]">
            <caption className="sr-only">Koleksi yang sudah dibuat</caption>
            <thead>
              <tr className="bg-[#f3f4f3] text-muted">
                <th className="w-10 rounded-l-lg px-3 py-2.5" scope="col">
                  <span className={`group relative z-20 grid size-8 shrink-0 grid-cols-1 grid-rows-1 place-items-center rounded-lg transition-colors hover:bg-[#f2f2f2] motion-reduce:transition-none ${bulkAction === "delete" ? "invisible" : ""}`}>
                    <input
                      aria-checked={partiallySelected ? "mixed" : allSelected}
                      aria-label={`Pilih semua ${displayedCollections.length} koleksi yang ditampilkan`}
                      checked={allSelected}
                      className="col-start-1 row-start-1 size-4 cursor-pointer place-self-center appearance-none rounded-sm border border-[#777] bg-white checked:border-[#1a1a1a] checked:bg-[#1a1a1a] indeterminate:border-[#1a1a1a] indeterminate:bg-[#1a1a1a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 forced-colors:appearance-auto"
                      disabled={displayedCollections.length === 0}
                      onChange={toggleAll}
                      ref={selectAllRef}
                      type="checkbox"
                    />
                    <svg
                      aria-hidden="true"
                      className="pointer-events-none col-start-1 row-start-1 size-3 self-center justify-self-center stroke-white forced-colors:hidden"
                      fill="none"
                      viewBox="0 0 14 14"
                    >
                      <path className="opacity-0 group-has-checked:opacity-100" d="M3 8L6 11L11 3.5" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
                      <path className="opacity-0 group-has-indeterminate:opacity-100" d="M3 7H11" strokeLinecap="round" strokeWidth={2} />
                    </svg>
                  </span>
                </th>
                {columns.image ? <th className="w-14 px-2 py-2.5 font-medium" scope="col"><span className="sr-only">Gambar</span></th> : null}
                <th
                  aria-sort={sortDirection === "asc" ? "ascending" : "descending"}
                  className="px-3 py-2.5 font-medium"
                  scope="col"
                >
                  <button
                    aria-label={`Urutkan tabel ini menurut Judul dalam urutan ${sortDirection === "asc" ? "kecil ke besar" : "besar ke kecil"}`}
                    className={`inline-flex cursor-pointer items-center gap-1 text-left hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${buttonMotion}`}
                    onClick={() => setSortDirection((current) => (current === "asc" ? "desc" : "asc"))}
                    type="button"
                  >
                    Judul
                    <HugeiconsIcon
                      aria-hidden="true"
                      icon={sortDirection === "asc" ? ArrowUp01Icon : ArrowDown01Icon}
                      size={14}
                      strokeWidth={1.5}
                    />
                  </button>
                </th>
                {columns.count ? <th className="w-24 px-3 py-2.5 text-right font-medium" scope="col">Menu</th> : null}
                {columns.conditions ? <th className="w-36 px-3 py-2.5 font-medium" scope="col">Kondisi</th> : null}
                {columns.channels ? <th className="w-40 rounded-r-lg px-3 py-2.5 text-right font-medium" scope="col">Saluran penjualan</th> : null}
              </tr>
            </thead>
            <tbody>
              {displayedCollections.map((collection) => {
                const checked = selectedIds.includes(collection.id);
                const count = collectionMenuIds(collection, menus, categories).size;
                return (
                  <tr
                    className={`transition-colors motion-reduce:transition-none ${
                      checked ? "bg-[#f1f2f1] hover:bg-[#ebedeb]" : "hover:bg-[#fafbfa]"
                    }`}
                    key={collection.id}
                  >
                    <td className="border-b border-line px-3 py-3">
                      <span className="group grid size-8 shrink-0 grid-cols-1 grid-rows-1 place-items-center rounded-lg transition-colors hover:bg-[#f2f2f2] motion-reduce:transition-none">
                        <input
                          aria-label={`Pilih ${collection.title}`}
                          checked={checked}
                          className="col-start-1 row-start-1 size-4 cursor-pointer place-self-center appearance-none rounded-sm border border-[#777] bg-white checked:border-[#1a1a1a] checked:bg-[#1a1a1a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent forced-colors:appearance-auto"
                          onChange={() => {
                            if (showSelectedOnly && selectedIds.length === 1 && checked) {
                              setSelectedIds([]);
                              setShowSelectedOnly(false);
                              return;
                            }
                            setSelectedIds((current) =>
                              checked
                                ? current.filter((id) => id !== collection.id)
                                : [...current, collection.id],
                            );
                          }}
                          type="checkbox"
                        />
                        <svg
                          aria-hidden="true"
                          className="pointer-events-none col-start-1 row-start-1 size-3 self-center justify-self-center stroke-white forced-colors:hidden"
                          fill="none"
                          viewBox="0 0 14 14"
                        >
                          <path className="opacity-0 group-has-checked:opacity-100" d="M3 8L6 11L11 3.5" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
                        </svg>
                      </span>
                    </td>
                    {columns.image ? (
                      <td className="border-b border-line px-2 py-2">
                        <div className="grid size-11 place-items-center overflow-hidden rounded-lg bg-[#f5f6f5]">
                          {collection.imageDataUrl ? (
                            <Image
                              alt=""
                              className="size-full rounded-lg object-cover"
                              height={44}
                              src={collection.imageDataUrl}
                              unoptimized
                              width={44}
                            />
                          ) : (
                            <HugeiconsIcon aria-hidden="true" color="currentColor" icon={HierarchyIcon} size={20} strokeWidth={1.5} />
                          )}
                        </div>
                      </td>
                    ) : null}
                    <th className="border-b border-line px-3 py-3 font-medium text-ink" scope="row">
                      <Link
                        className="font-medium text-ink no-underline hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-accent"
                        href={`/dashboard/menu/koleksi/${encodeURIComponent(collection.id)}`}
                      >
                        {collection.title}
                      </Link>
                    </th>
                    {columns.count ? <td className="border-b border-line px-3 py-3 text-right text-muted">{count}</td> : null}
                    {columns.conditions ? (
                      <td className="border-b border-line px-3 py-3 text-muted">
                        {collection.conditions.length
                          ? `${collection.conditions.length} kondisi`
                          : "Manual"}
                      </td>
                    ) : null}
                    {columns.channels ? (
                      <td className="border-b border-line px-3 py-3 text-right text-muted">{collection.channels.length}</td>
                    ) : null}
                  </tr>
                );
              })}
              {!ready ? (
                <tr>
                  <td
                    className="border-b border-line px-4 py-12 text-center text-sm text-muted"
                    colSpan={2 + Number(columns.image) + Number(columns.count) + Number(columns.conditions) + Number(columns.channels)}
                    role="status"
                  >
                    Memuat koleksi…
                  </td>
                </tr>
              ) : null}
              {ready && collectionRecords.length > 0 && displayedCollections.length === 0 ? (
                <tr>
                  <td
                    className="border-b border-line px-4 py-12 text-center text-sm text-muted"
                    colSpan={2 + Number(columns.image) + Number(columns.count) + Number(columns.conditions) + Number(columns.channels)}
                  >
                    Tidak ada koleksi yang cocok. Ubah pencarian atau filter.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        {ready && collectionRecords.length === 0 ? (
          <DaftarKosong
            aksi={{ label: "Tambah koleksi", href: "/dashboard/menu/koleksi/baru" }}
            gambar="/assets/sajiola-empty-koleksi.svg"
            judul="Belum ada koleksi"
            keterangan="Tambahkan koleksi untuk menata menu yang ingin ditonjolkan."
          />
        ) : null}
      </section>

      <PanelSamping
        buka={bulkAction === "edit"}
        footer={
          <>
            <button className={gayaTombolLain} onClick={() => setBulkAction(null)} type="button">
              Batal
            </button>
            <button className={gayaTombolUtama} onClick={finishBulkPreview} type="button">
              Simpan perubahan
            </button>
          </>
        }
        judul="Edit massal koleksi"
        onTutup={() => setBulkAction(null)}
      >
        <p className="mb-3 text-sm text-muted">
          Preview saja. Aksi massal koleksi belum mengubah data.
        </p>
        <ul className="rounded-lg border border-line px-3">
          {selectedCollections.map((collection) => (
            <li className="border-b border-line py-2 last:border-0" key={collection.id}>
              {collection.title}
            </li>
          ))}
        </ul>
      </PanelSamping>
    </div>
  );
}
